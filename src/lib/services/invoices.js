/**
 * invoices.js — drafts, issue, credit notes, numbering, freezing and the
 * tamper-evident hash chain.
 *
 * Issue runs in ONE transaction: allocate the next number from the sequence
 * record, freeze the invoice contents as canonical JSON, link included
 * entries (invoiceId is device-local, never synced), append an audit record
 * to the hash chain, and enqueue sync operations for changed directory and
 * entry data.
 */

import { txOps, withTransaction } from '../db/vault.js';
import { recordId } from './ids.js';
import { lineAmountMinor, computeTotals, formatFixedDecimal, MoneyRangeError } from '../money/money.js';
import { chainRecord, verifyChain, recordHash } from '../invoice/chain.js';
import { canonicalJson } from '../invoice/canonical.js';
import { formatInvoiceNumber } from '../invoice/numbering.js';
import { dayIndex, dateFromDayIndex, splitEntryAcrossLocalDays } from '../time/bucketing.js';
import { roundSeconds } from '../time/rounding.js';
import { resolveRate, currencyExponent } from './directory.js';

export const MAX_TAX_LINES = 2;
export const MAX_DISCOUNT_BPS = 10000;

export class InvoiceError extends Error {
  constructor(message, code = 'invalid') {
    super(message);
    this.name = 'InvoiceError';
    this.code = code;
  }
}

/**
 * Build invoice lines from billable, uninvoiced entries.
 * grouping: 'entry' | 'project' | 'project-day'
 */
export function buildLines(
  entries,
  rateCards,
  { grouping = 'entry', rounding = { rule: 'none', unitMinutes: 1, scope: 'per-entry' } } = {}
) {
  const lines = [];
  for (const entry of entries) {
    const segments = splitEntryAcrossLocalDays(entry.startUtcSec, entry.endUtcSec, entry.utcOffsetMinutes ?? 0);
    for (const seg of segments) {
      const seconds = seg.endSec - seg.startSec;
      const rateCard = resolveRate({ ...entry, startUtcSec: seg.startSec }, rateCards);
      const rate = rateCard ? rateCard.rateMinorPerHour : 0;
      let lineSeconds = seconds;
      if (rounding.rule !== 'none') {
        lineSeconds = roundSeconds(seconds, rounding.rule, Math.floor(Number(rounding.unitMinutes) || 1) * 60);
      }
      const amountMinor = lineAmountMinor(lineSeconds, rate);
      lines.push({
        entryId: entry.id,
        projectId: entry.projectId ?? null,
        clientId: entry.clientId ?? null,
        day: dateFromDayIndex(seg.dayIndex),
        startSec: seg.startSec,
        endSec: seg.endSec,
        seconds,
        billedSeconds: lineSeconds,
        rateMinorPerHour: rate,
        amountMinor,
        description: entry.description || '(no description)'
      });
    }
  }
  if (grouping === 'project' || grouping === 'project-day') {
    const buckets = new Map();
    for (const line of lines) {
      const key = grouping === 'project' ? `${line.projectId ?? ''}` : `${line.projectId ?? ''}\u0000${line.day}`;
      if (!buckets.has(key)) {
        buckets.set(key, {
          entryId: null,
          projectId: line.projectId,
          clientId: line.clientId,
          day: grouping === 'project-day' ? line.day : null,
          seconds: 0,
          billedSeconds: 0,
          rateMinorPerHour: line.rateMinorPerHour,
          amountMinor: 0,
          description: line.description
        });
      }
      const b = buckets.get(key);
      b.seconds += line.seconds;
      b.billedSeconds += line.billedSeconds;
      b.amountMinor += line.amountMinor;
    }
    return [...buckets.values()];
  }
  return lines;
}

/**
 * Create a draft invoice. Drafts have no number.
 * @param {{clientId: string, fromDay: string, toDay: string, currency: string,
 *          entries: Array<object>, rateCards: Array<object>, grouping: string,
 *          discountBps: number, taxBpsList: Array<number>, rounding: object,
 *          manualLines: Array<object>}} params
 */
export function composeDraft(params) {
  const discountBps = Math.floor(Number(params.discountBps ?? 0));
  if (discountBps < 0 || discountBps > MAX_DISCOUNT_BPS) {
    throw new InvoiceError(`discount must be between 0 and ${MAX_DISCOUNT_BPS} basis points`, 'discount');
  }
  const taxBpsList = (params.taxBpsList ?? []).map((b) => Math.floor(Number(b)));
  if (taxBpsList.length > MAX_TAX_LINES) throw new InvoiceError(`at most ${MAX_TAX_LINES} tax lines`, 'tax');
  for (const b of taxBpsList) {
    if (b < 0) throw new InvoiceError('tax bps must be non-negative', 'tax');
  }
  const timeLines = buildLines(params.entries ?? [], params.rateCards ?? [], {
    grouping: params.grouping ?? 'entry',
    rounding: params.rounding
  });
  const manualLines = (params.manualLines ?? []).map((m) => ({
    entryId: null,
    projectId: m.projectId ?? null,
    clientId: params.clientId,
    day: null,
    seconds: 0,
    billedSeconds: 0,
    rateMinorPerHour: 0,
    amountMinor: Math.floor(Number(m.amountMinor)),
    description: String(m.description ?? 'Manual line').slice(0, 500),
    manual: true,
    quantity: 1
  }));
  for (const m of manualLines) {
    if (!Number.isFinite(m.amountMinor)) throw new InvoiceError('manual line amount must be an integer', 'manual');
  }
  const lines = [...timeLines, ...manualLines];
  const negative = lines.some((l) => l.amountMinor < 0);
  if (negative && params.kind !== 'creditNote') {
    throw new InvoiceError('negative amounts are allowed only on credit notes', 'manual');
  }
  const totals = computeTotals(
    lines.map((l) => l.amountMinor),
    discountBps,
    taxBpsList
  );
  return {
    id: recordId('invoice'),
    kind: 'invoice',
    status: 'draft',
    number: null,
    invoiceKind: params.kind ?? 'invoice',
    clientId: params.clientId,
    currency: String(params.currency ?? 'USD').toUpperCase(),
    fromDay: params.fromDay,
    toDay: params.toDay,
    grouping: params.grouping ?? 'entry',
    rounding: params.rounding ?? { rule: 'none', unitMinutes: 1, scope: 'per-entry' },
    discountBps,
    taxBpsList,
    lines,
    totals,
    creditNoteFor: params.creditNoteFor ?? null,
    entryIds: (params.entries ?? []).map((e) => e.id),
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
    issuedAtMs: null,
    frozenJson: null
  };
}

/**
 * Issue a draft: allocate number, freeze, link entries, append hash-chain
 * audit record, enqueue sync ops — all in ONE transaction.
 */
export async function issueDraft(draftId, opts = {}) {
  return withTransaction(['invoices', 'entries', 'directory', 'vaultState', 'revisions'], 'readwrite', async (tx) => {
    const invoices = txOps(tx, 'invoices');
    const entries = txOps(tx, 'entries');
    const vs = txOps(tx, 'vaultState');
    const draft = await invoices.get(draftId);
    if (!draft || draft.kind !== 'invoice') throw new InvoiceError('draft not found', 'not-found');
    if (draft.status !== 'draft') throw new InvoiceError('only drafts can be issued', 'status');

    const sequenceId = 'sequence:invoice';
    let sequence = (await invoices.get(sequenceId)) ?? {
      id: sequenceId,
      kind: 'sequence',
      prefix: 'INV-',
      width: 4,
      counter: 0
    };
    sequence.counter = Number(sequence.counter ?? 0) + 1;
    const number = formatInvoiceNumber(sequence.prefix, sequence.counter, sequence.width);

    const issuedAtSec = Math.floor(Date.now() / 1000);
    const frozenContents = {
      number,
      invoiceKind: draft.invoiceKind,
      clientId: draft.clientId,
      currency: draft.currency,
      fromDay: draft.fromDay,
      toDay: draft.toDay,
      grouping: draft.grouping,
      roundingRule: draft.rounding?.rule ?? 'none',
      roundingUnitMinutes: draft.rounding?.unitMinutes ?? 1,
      roundingScope: draft.rounding?.scope ?? 'per-entry',
      discountBps: draft.discountBps,
      taxBpsList: draft.taxBpsList,
      lines: draft.lines.map((l) => ({
        entryId: l.entryId,
        projectId: l.projectId,
        day: l.day,
        seconds: l.seconds,
        billedSeconds: l.billedSeconds,
        rateMinorPerHour: l.rateMinorPerHour,
        amountMinor: l.amountMinor,
        description: l.description,
        manual: l.manual ? 1 : 0
      })),
      totals: draft.totals,
      creditNoteFor: draft.creditNoteFor,
      issuedAtSec
    };
    const frozenJson = canonicalJson(frozenContents);

    const auditRecords = await invoices.getAllByIndex('kind', 'audit');
    auditRecords.sort((a, b) => a.sequence - b.sequence);
    const prev = auditRecords.length > 0 ? auditRecords[auditRecords.length - 1] : null;
    const auditRecord = await chainRecord(
      {
        sequence: auditRecords.length + 1,
        invoiceNumber: number,
        issuedAtSec,
        totalMinor: draft.totals.totalMinor,
        currency: draft.currency
      },
      prev ? prev.recordHash : null
    );

    const issued = {
      ...draft,
      status: 'issued',
      number,
      frozenJson,
      issuedAtMs: Date.now(),
      updatedAtMs: Date.now(),
      auditSequence: auditRecord.sequence
    };
    await invoices.put(issued);
    await invoices.put(sequence);
    await invoices.put({
      id: `audit:${String(auditRecord.sequence).padStart(6, '0')}`,
      kind: 'audit',
      ...auditRecord
    });

    const changedEntries = [];
    for (const entryId of draft.entryIds ?? []) {
      const entry = await entries.get(entryId);
      if (!entry) continue;
      const after = { ...entry, invoiceId: draft.id, updatedAtMs: Date.now() };
      await entries.put(after);
      changedEntries.push(after);
    }

    // Enqueue sync operations for changed directory and entry data. Entry
    // payloads exclude invoiceId (device-local, not synced).
    const queueId = `queue-${recordId('op')}`;
    await vs.put({
      id: queueId,
      kind: 'queue',
      operationId: recordId('op'),
      type: 'invoice.issue',
      payload: {
        invoiceId: draft.id,
        number,
        entryIds: changedEntries.map((e) => e.id)
      },
      attempt: 0,
      nextAttemptAt: 0,
      createdAtMs: Date.now()
    });

    return { invoice: issued, auditRecord, sequence };
  });
}

/** Add a credit note draft referencing an issued invoice. */
export function composeCreditNote(issuedInvoice, entries, rateCards, extraLines = []) {
  if (!issuedInvoice || issuedInvoice.status !== 'issued') {
    throw new InvoiceError('credit notes reference issued invoices only', 'status');
  }
  return composeDraft({
    kind: 'creditNote',
    creditNoteFor: issuedInvoice.number,
    clientId: issuedInvoice.clientId,
    currency: issuedInvoice.currency,
    fromDay: issuedInvoice.fromDay,
    toDay: issuedInvoice.toDay,
    grouping: issuedInvoice.grouping,
    // copy into plain objects: callers may pass Svelte $state proxies, and
    // IndexedDB cannot structured-clone a Proxy
    rounding: issuedInvoice.rounding
      ? {
          rule: issuedInvoice.rounding.rule,
          unitMinutes: issuedInvoice.rounding.unitMinutes,
          scope: issuedInvoice.rounding.scope
        }
      : { rule: 'none', unitMinutes: 1, scope: 'entry' },
    discountBps: issuedInvoice.discountBps,
    taxBpsList: Array.from(issuedInvoice.taxBpsList ?? []),
    entries: [],
    rateCards: [],
    manualLines: [
      ...issuedInvoice.lines.map((l) => ({
        amountMinor: -Math.abs(l.amountMinor),
        description: `Credit for ${l.description}`,
        projectId: l.projectId
      })),
      ...extraLines
    ]
  });
}

/**
 * Delete a draft. Drafts have no number, so no number is freed or reused.
 * Issued invoices can never be deleted (they are immutable).
 */
export async function deleteInvoiceDraft(draftId) {
  return withTransaction(['invoices'], 'readwrite', async (tx) => {
    const invoices = txOps(tx, 'invoices');
    const draft = await invoices.get(draftId);
    if (!draft) return false;
    if (draft.status !== 'draft')
      throw new InvoiceError('issued invoices are immutable and cannot be deleted', 'status');
    await invoices.delete(draftId);
    return true;
  });
}

/** Verify the full audit chain inside the vault. */
export async function verifyInvoiceChain() {
  return withTransaction(['invoices'], 'readonly', async (tx) => {
    const invoices = txOps(tx, 'invoices');
    const records = await invoices.getAllByIndex('kind', 'audit');
    records.sort((a, b) => a.sequence - b.sequence);
    return verifyChain(records);
  });
}

export { MoneyRangeError };
