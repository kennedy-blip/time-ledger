/**
 * timerEngine.js — the running timer.
 *
 * Timer state is an absolute startUtcMs in vaultState (kind: "activeTimer").
 * Elapsed time is always Date.now() − startUtcMs, so the timer survives
 * reloads, tab closure and device sleep without drift. Only one timer runs
 * at a time; switching is atomic (single transaction).
 */

import { txOps, withTransaction } from '../db/vault.js';
import { floorMsToSeconds } from '../time/duration.js';
import { currentUtcOffsetMinutes } from '../time/bucketing.js';
import { validateEntry, appendRevision } from './entries.js';
import { recordId } from './ids.js';

export const ACTIVE_TIMER_ID = 'activeTimer';

/** Read the active timer record (or null). */
export async function readActiveTimer() {
  return withTransaction(['vaultState'], 'readonly', async (tx) => {
    const vs = txOps(tx, 'vaultState');
    return vs.get(ACTIVE_TIMER_ID);
  });
}

/**
 * Start a timer. If one is already running it is stopped and logged first —
 * both halves run in ONE transaction. Starting with no client or project is
 * allowed and recorded as "Unassigned".
 */
export async function startTimer({ description = '', clientId = null, projectId = null } = {}) {
  const nowMs = Date.now();
  return withTransaction(['entries', 'vaultState', 'revisions'], 'readwrite', async (tx) => {
    const vs = txOps(tx, 'vaultState');
    const entries = txOps(tx, 'entries');
    const existing = await vs.get(ACTIVE_TIMER_ID);
    let stoppedEntry = null;
    if (existing && Number.isFinite(existing.startUtcMs)) {
      stoppedEntry = await stopTimerInTx(tx, existing, nowMs);
    }
    const record = {
      id: ACTIVE_TIMER_ID,
      kind: 'activeTimer',
      startUtcMs: nowMs,
      description: String(description ?? '').slice(0, 500),
      clientId: clientId ?? null,
      projectId: projectId ?? null,
      startedAtOffsetMinutes: currentUtcOffsetMinutes(nowMs)
    };
    await vs.put(record);
    return { timer: record, stoppedEntry };
  });
}

/**
 * Switch: stop the current timer and start a new one in a single transaction.
 * Alias semantics of startTimer for API clarity.
 */
export async function switchTimer({ description = '', clientId = null, projectId = null } = {}) {
  return startTimer({ description, clientId, projectId });
}

/** Stop the running timer and create its time entry in one transaction. */
export async function stopTimer() {
  const nowMs = Date.now();
  return withTransaction(['entries', 'vaultState', 'revisions'], 'readwrite', async (tx) => {
    const vs = txOps(tx, 'vaultState');
    const existing = await vs.get(ACTIVE_TIMER_ID);
    if (!existing) return null;
    return stopTimerInTx(tx, existing, nowMs);
  });
}

async function stopTimerInTx(tx, timerRecord, nowMs) {
  const vs = txOps(tx, 'vaultState');
  const entries = txOps(tx, 'entries');
  const startUtcSec = floorMsToSeconds(timerRecord.startUtcMs);
  const endUtcSec = floorMsToSeconds(nowMs);
  const fields = validateEntry(
    {
      description: timerRecord.description ?? '',
      startUtcSec,
      endUtcSec: Math.max(endUtcSec, startUtcSec + 1),
      utcOffsetMinutes: timerRecord.startedAtOffsetMinutes ?? currentUtcOffsetMinutes(nowMs),
      clientId: timerRecord.clientId ?? null,
      projectId: timerRecord.projectId ?? null,
      tags: [],
      billable: false,
      notes: '',
      confirmOver24h: true
    },
    { allowLong: true }
  );
  const record = {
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
  await entries.put(record);
  await vs.delete(ACTIVE_TIMER_ID);
  const identity = (await vs.get('identity')) ?? { id: 'identity', kind: 'setting', lamport: 0 };
  identity.lamport = Number(identity.lamport ?? 0) + 1;
  await vs.put(identity);
  await appendRevision(
    tx,
    'timer.stop',
    { entry: record },
    { entryId: record.id },
    identity.lamport,
    identity.deviceId ?? 'local'
  );
  return record;
}

/** Elapsed milliseconds for a timer record at wall time `nowMs`. */
export function elapsedMs(timerRecord, nowMs = Date.now()) {
  if (!timerRecord) return 0;
  return Math.max(0, nowMs - Number(timerRecord.startUtcMs));
}
