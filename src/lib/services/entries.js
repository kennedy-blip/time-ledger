/**
 * entries.js — time entry CRUD, validation, bulk actions and undo revisions.
 *
 * Entries are stored as whole UTC seconds (sub-second floored) plus the
 * utcOffsetMinutes in effect when the entry was created. All mutations write
 * a revision record (kind: "op") carrying inverse payloads for undo/redo and
 * sync.
 */

import { openVault, txOps, withTransaction, STORE_NAMES } from '../db/vault.js';
import { recordId } from './ids.js';
import { floorMsToSeconds } from '../time/duration.js';
import { currentUtcOffsetMinutes } from '../time/bucketing.js';
import { planSplit, splitMessage } from '../time/split.js';

export const MAX_DESCRIPTION = 500;
export const MAX_NOTES = 5000;
export const MAX_TAGS = 20;
export const MAX_ENTRY_SECONDS = 86400;
export const MIN_ENTRY_SECONDS = 1;

export class EntryValidationError extends Error {
  constructor(message, code = 'invalid') {
    super(message);
    this.name = 'EntryValidationError';
    this.code = code;
  }
}

/**
 * Validate and normalize a manual entry payload.
 * @param {{description?: string, startUtcSec: number, endUtcSec: number, utcOffsetMinutes?: number,
 *          clientId?: string|null, projectId?: string|null, tags?: string[], billable?: boolean,
 *          notes?: string, confirmOver24h?: boolean}} raw
 */
export function validateEntry(raw, { allowLong = true } = {}) {
  const description = String(raw.description ?? '').slice(0, MAX_DESCRIPTION);
  if (String(raw.description ?? '').length > MAX_DESCRIPTION) {
    throw new EntryValidationError(`description exceeds ${MAX_DESCRIPTION} characters`, 'description');
  }
  const startUtcSec = Math.floor(Number(raw.startUtcSec));
  const endUtcSec = Math.floor(Number(raw.endUtcSec));
  if (!Number.isFinite(startUtcSec) || !Number.isFinite(endUtcSec)) {
    throw new EntryValidationError('start and end must be epoch seconds', 'range');
  }
  if (endUtcSec <= startUtcSec) {
    throw new EntryValidationError('end must be after start', 'range');
  }
  const durationSec = endUtcSec - startUtcSec;
  if (durationSec < MIN_ENTRY_SECONDS) {
    throw new EntryValidationError('minimum duration is 1 second', 'range');
  }
  if (allowLong && durationSec > MAX_ENTRY_SECONDS && !raw.confirmOver24h) {
    throw new EntryValidationError('entries longer than 24 hours require explicit confirmation', 'confirm');
  }
  const tags = (raw.tags ?? []).map((t) => String(t).trim()).filter((t) => t.length > 0);
  if (tags.length > MAX_TAGS) {
    throw new EntryValidationError(`at most ${MAX_TAGS} tags`, 'tags');
  }
  const notes = String(raw.notes ?? '');
  if (notes.length > MAX_NOTES) {
    throw new EntryValidationError(`notes exceed ${MAX_NOTES} characters`, 'notes');
  }
  return {
    description,
    startUtcSec,
    endUtcSec,
    utcOffsetMinutes: Math.floor(Number(raw.utcOffsetMinutes ?? currentUtcOffsetMinutes())),
    clientId: raw.clientId ?? null,
    projectId: raw.projectId ?? null,
    tags,
    billable: Boolean(raw.billable),
    notes
  };
}

function newEntryRecord(fields, nowMs) {
  return {
    id: recordId('entry'),
    kind: 'entry',
    ...fields,
    invoiceId: null,
    deletedAt: null,
    createdAtMs: nowMs,
    updatedAtMs: nowMs,
    clockChanged: false,
    crdtState: null
  };
}

/** Append a revision record inside an open transaction. */
export async function appendRevision(tx, type, payload, inverse, lamport, deviceId) {
  const ops = txOps(tx, 'revisions');
  const revision = {
    operationId: recordId('op'),
    kind: 'op',
    type,
    payload,
    inverse,
    lamport: Number(lamport),
    deviceId,
    atMs: Date.now()
  };
  await ops.put(revision);
  return revision;
}

async function nextLamport(tx) {
  const vs = txOps(tx, 'vaultState');
  const identity = (await vs.get('identity')) ?? { id: 'identity', kind: 'setting', lamport: 0 };
  identity.lamport = Number(identity.lamport ?? 0) + 1;
  await vs.put(identity);
  return identity.lamport;
}

/**
 * Create a manual entry in one transaction (entries + revisions).
 */
export async function createEntry(raw, opts = {}) {
  const fields = validateEntry(raw, opts);
  const nowMs = Date.now();
  return withTransaction(['entries', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const entries = txOps(tx, 'entries');
    const record = newEntryRecord(fields, nowMs);
    const lamport = await nextLamport(tx);
    await entries.put(record);
    await appendRevision(tx, 'entry.create', { after: record }, { id: record.id }, lamport, opts.deviceId ?? 'local');
    return record;
  });
}

/**
 * Update an existing entry. Partial patch over validated fields.
 */
export async function updateEntry(id, patch, opts = {}) {
  return withTransaction(['entries', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const entries = txOps(tx, 'entries');
    const before = await entries.get(id);
    if (!before) throw new EntryValidationError('entry not found', 'not-found');
    const merged = { ...before, ...patch, id: before.id, kind: 'entry' };
    const fields = validateEntry(
      {
        ...merged,
        confirmOver24h: true
      },
      opts
    );
    const after = {
      ...before,
      ...fields,
      updatedAtMs: Date.now()
    };
    const lamport = await nextLamport(tx);
    await entries.put(after);
    await appendRevision(
      tx,
      'entry.update',
      { before, after },
      { before: after, after: before },
      lamport,
      opts.deviceId ?? 'local'
    );
    return after;
  });
}

/**
 * Tombstone delete (recoverable) with undo.
 */
export async function deleteEntries(ids, opts = {}) {
  const nowMs = Date.now();
  return withTransaction(['entries', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const entries = txOps(tx, 'entries');
    const beforeList = [];
    for (const id of ids) {
      const record = await entries.get(id);
      if (!record) continue;
      const after = { ...record, deletedAt: nowMs, updatedAtMs: nowMs };
      beforeList.push(record);
      await entries.put(after);
    }
    const lamport = await nextLamport(tx);
    await appendRevision(
      tx,
      'entry.delete',
      { ids, deletedAt: nowMs },
      { restore: beforeList },
      lamport,
      opts.deviceId ?? 'local'
    );
    return { deleted: beforeList.length };
  });
}

/** Undo a tombstone delete (explicit restore). */
export async function restoreEntries(ids, opts = {}) {
  return withTransaction(['entries', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const entries = txOps(tx, 'entries');
    const restored = [];
    for (const id of ids) {
      const record = await entries.get(id);
      if (!record) continue;
      const after = { ...record, deletedAt: null, updatedAtMs: Date.now() };
      await entries.put(after);
      restored.push(after);
    }
    const lamport = await nextLamport(tx);
    await appendRevision(tx, 'entry.restore', { ids }, { ids }, lamport, opts.deviceId ?? 'local');
    return { restored: restored.length };
  });
}

/**
 * Duplicate entries (new ids, same payload, offset refreshed to now).
 */
export async function duplicateEntries(ids, opts = {}) {
  const nowMs = Date.now();
  return withTransaction(['entries', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const entries = txOps(tx, 'entries');
    const created = [];
    for (const id of ids) {
      const record = await entries.get(id);
      if (!record || record.deletedAt) continue;
      const copy = {
        ...record,
        id: recordId('entry'),
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
        invoiceId: null
      };
      await entries.put(copy);
      created.push(copy);
    }
    const lamport = await nextLamport(tx);
    await appendRevision(
      tx,
      'entry.duplicate',
      { created: created.map((c) => c.id) },
      { ids: created.map((c) => c.id) },
      lamport,
      opts.deviceId ?? 'local'
    );
    return created;
  });
}

/**
 * Split one entry into two at `atUtcSec` in a single transaction.
 *
 * The halves keep every field of the original (description, client, project,
 * tags, billable, notes, utcOffsetMinutes); only the ids and timestamps differ.
 * Durations are conserved exactly — `first + second === original`.
 *
 * Two ordinary revision records are written (`entry.update` for the shortened
 * first half and `entry.create` for the second), so undo/redo and CRDT sync
 * need no new operation type. Entries already frozen on an issued invoice are
 * refused: splitting them would silently change invoiced amounts.
 */
export async function splitEntry(id, atUtcSec, opts = {}) {
  const nowMs = Date.now();
  return withTransaction(['entries', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const entries = txOps(tx, 'entries');
    const before = await entries.get(id);
    if (!before || before.kind !== 'entry' || before.deletedAt) {
      throw new EntryValidationError('entry not found', 'not-found');
    }
    if (before.invoiceId) {
      throw new EntryValidationError(splitMessage('invoiced'), 'invoiced');
    }
    const plan = planSplit(before, atUtcSec);
    if (!plan.ok) throw new EntryValidationError(plan.message, plan.code);

    const first = { ...before, endUtcSec: plan.atUtcSec, updatedAtMs: nowMs };
    const second = {
      ...before,
      id: recordId('entry'),
      startUtcSec: plan.atUtcSec,
      createdAtMs: nowMs,
      updatedAtMs: nowMs,
      invoiceId: null,
      crdtState: null
    };
    const lamport = await nextLamport(tx);
    await entries.put(first);
    await entries.put(second);
    await appendRevision(
      tx,
      'entry.update',
      { before, after: first },
      { before: first, after: before },
      lamport,
      opts.deviceId ?? 'local'
    );
    await appendRevision(tx, 'entry.create', { after: second }, { id: second.id }, lamport, opts.deviceId ?? 'local');
    return {
      first,
      second,
      atUtcSec: plan.atUtcSec,
      firstSeconds: plan.firstSeconds,
      secondSeconds: plan.secondSeconds,
      totalSeconds: plan.totalSeconds
    };
  });
}

/**
 * Bulk actions: assign project, set billable, add/remove tags, delete.
 */
export async function bulkEdit(ids, action, opts = {}) {
  return withTransaction(['entries', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const entries = txOps(tx, 'entries');
    const touched = [];
    for (const id of ids) {
      const record = await entries.get(id);
      if (!record || record.deletedAt) continue;
      let after = { ...record, updatedAtMs: Date.now() };
      switch (action.type) {
        case 'assignProject':
          after.projectId = action.projectId ?? null;
          if (action.clientId !== undefined) after.clientId = action.clientId;
          break;
        case 'setBillable':
          after.billable = Boolean(action.billable);
          break;
        case 'addTags': {
          const tags = new Set(record.tags ?? []);
          for (const t of action.tags ?? []) tags.add(String(t));
          after.tags = [...tags].slice(0, MAX_TAGS);
          break;
        }
        case 'removeTags': {
          const remove = new Set(action.tags ?? []);
          after.tags = (record.tags ?? []).filter((t) => !remove.has(t));
          break;
        }
        case 'delete':
          after.deletedAt = Date.now();
          break;
        default:
          throw new EntryValidationError(`unknown bulk action ${action.type}`, 'action');
      }
      await entries.put(after);
      touched.push({ before: record, after });
    }
    const lamport = await nextLamport(tx);
    await appendRevision(
      tx,
      'entry.bulk',
      { action, ids },
      { restore: touched.map((t) => t.before) },
      lamport,
      opts.deviceId ?? 'local'
    );
    return touched;
  });
}

/**
 * Apply a reversible overlap fix (trim). Recorded as a reversible operation.
 */
export async function applyTrimFix(entryId, newStartSec, opts = {}) {
  return withTransaction(['entries', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const entries = txOps(tx, 'entries');
    const before = await entries.get(entryId);
    if (!before) throw new EntryValidationError('entry not found', 'not-found');
    const after = { ...before, startUtcSec: Number(newStartSec), updatedAtMs: Date.now() };
    if (after.endUtcSec <= after.startUtcSec) {
      throw new EntryValidationError('trim would make the interval invalid', 'range');
    }
    await entries.put(after);
    const lamport = await nextLamport(tx);
    await appendRevision(
      tx,
      'entry.trim',
      { before, after },
      { before: after, after: before },
      lamport,
      opts.deviceId ?? 'local'
    );
    return after;
  });
}

/** Live (non-deleted) entries sorted by start. */
export function liveEntries(all) {
  return all
    .filter((e) => e.kind === 'entry' && !e.deletedAt)
    .sort((a, b) => a.startUtcSec - b.startUtcSec || (a.id < b.id ? -1 : 1));
}
