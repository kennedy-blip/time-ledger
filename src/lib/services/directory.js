/**
 * directory.js — clients, projects, rate cards and tags.
 *
 * Rate resolution: on the entry's LOCAL date, choose the rate card with the
 * latest effective-from UTC date not after that date; project-level cards
 * override client-level cards. Amounts are integers in minor units per hour.
 */

import { txOps, withTransaction } from '../db/vault.js';
import { recordId } from './ids.js';
import { dayIndex, dateFromDayIndex } from '../time/bucketing.js';
import { appendRevision } from './entries.js';

/** Bundled ISO 4217 subset: code -> minor-unit exponent (see THIRD_PARTY_NOTICES.md). */
export const CURRENCIES = {
  USD: 2,
  EUR: 2,
  GBP: 2,
  KES: 2,
  JPY: 0,
  KRW: 0,
  XOF: 0,
  XAF: 0,
  XPF: 0,
  CAD: 2,
  AUD: 2,
  CHF: 2,
  CNY: 2,
  INR: 2,
  NGN: 2,
  ZAR: 2,
  SGD: 2,
  HKD: 2,
  NZD: 2,
  SEK: 2,
  NOK: 2,
  DKK: 2,
  PLN: 2,
  CZK: 2,
  HUF: 2,
  RON: 2,
  BRL: 2,
  MXN: 2,
  ARS: 2,
  CLP: 0,
  COP: 2,
  IDR: 2,
  MYR: 2,
  PHP: 2,
  THB: 2,
  TWD: 2,
  AED: 2,
  SAR: 2,
  ILS: 2,
  TRY: 2,
  EGP: 2,
  MAD: 2,
  TZS: 2,
  UGX: 0,
  RWF: 0,
  GHS: 2,
  PKR: 2,
  BDT: 2,
  VND: 0,
  UAH: 2,
  RUB: 2
};

export function currencyExponent(code) {
  const exp = CURRENCIES[String(code ?? '').toUpperCase()];
  return exp === undefined ? 2 : exp;
}

export function isValidCurrency(code) {
  return Object.prototype.hasOwnProperty.call(CURRENCIES, String(code ?? '').toUpperCase());
}

async function nextLamport(tx) {
  const vs = txOps(tx, 'vaultState');
  const identity = (await vs.get('identity')) ?? { id: 'identity', kind: 'setting', lamport: 0 };
  identity.lamport = Number(identity.lamport ?? 0) + 1;
  await vs.put(identity);
  return identity;
}

/**
 * Create or update a directory record.
 * @param {'client'|'project'|'rateCard'|'tag'} kind
 */
export async function saveDirectoryRecord(kind, fields, existingId = null, opts = {}) {
  return withTransaction(['directory', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const dir = txOps(tx, 'directory');
    const nowMs = Date.now();
    const before = existingId ? await dir.get(existingId) : null;
    const record = {
      id: existingId ?? recordId(kind),
      kind,
      ...fields,
      updatedAtMs: nowMs,
      createdAtMs: before?.createdAtMs ?? nowMs,
      deletedAt: before?.deletedAt ?? null
    };
    if (kind === 'client') {
      record.name = String(fields.name ?? '').slice(0, 200);
      if (!record.name) throw new Error('client name is required');
      record.billingEmail = String(fields.billingEmail ?? '').slice(0, 320);
      record.currency = String(fields.currency ?? 'USD').toUpperCase();
      if (!isValidCurrency(record.currency)) throw new Error('unknown ISO 4217 currency code');
      record.roundingPreset = fields.roundingPreset ?? { rule: 'none', unitMinutes: 1, scope: 'per-entry' };
    } else if (kind === 'project') {
      record.name = String(fields.name ?? '').slice(0, 200);
      if (!record.name) throw new Error('project name is required');
      record.clientId = fields.clientId ?? null;
      record.status = fields.status === 'archived' ? 'archived' : 'active';
      record.weeklyTargetHours = fields.weeklyTargetHours ?? null;
    } else if (kind === 'rateCard') {
      record.clientId = fields.clientId ?? null;
      record.projectId = fields.projectId ?? null;
      record.effectiveFrom = String(fields.effectiveFrom ?? '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(record.effectiveFrom)) throw new Error('effectiveFrom must be YYYY-MM-DD');
      record.rateMinorPerHour = Math.floor(Number(fields.rateMinorPerHour));
      if (!Number.isFinite(record.rateMinorPerHour) || record.rateMinorPerHour < 0) {
        throw new Error('rateMinorPerHour must be a non-negative integer');
      }
      if (!record.clientId && !record.projectId) throw new Error('rate card needs a client or project');
    } else if (kind === 'tag') {
      record.name = String(fields.name ?? '')
        .trim()
        .slice(0, 60);
      if (!record.name) throw new Error('tag name is required');
    } else {
      throw new Error(`unknown directory kind ${kind}`);
    }
    await dir.put(record);
    const identity = await nextLamport(tx);
    await appendRevision(
      tx,
      before ? 'directory.update' : 'directory.create',
      { before, after: record },
      { before: record, after: before },
      identity.lamport,
      identity.deviceId ?? opts.deviceId ?? 'local'
    );
    return record;
  });
}

export async function deleteDirectoryRecord(id, opts = {}) {
  return withTransaction(['directory', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    const dir = txOps(tx, 'directory');
    const before = await dir.get(id);
    if (!before) return null;
    const after = { ...before, deletedAt: Date.now(), updatedAtMs: Date.now() };
    await dir.put(after);
    const identity = await nextLamport(tx);
    await appendRevision(
      tx,
      'directory.delete',
      { before, after },
      { before: after, after: before },
      identity.lamport,
      identity.deviceId ?? opts.deviceId ?? 'local'
    );
    return after;
  });
}

/** Live directory records by kind. */
export function byKind(records, kind) {
  return records.filter((r) => r.kind === kind && !r.deletedAt);
}

/**
 * Resolve the hourly rate (minor units) for an entry.
 * @param {object} entry {clientId, projectId, startUtcSec, utcOffsetMinutes}
 * @param {Array<object>} rateCards
 */
export function resolveRate(entry, rateCards) {
  const localDay = dateFromDayIndex(dayIndex(entry.startUtcSec, entry.utcOffsetMinutes ?? 0));
  const live = rateCards.filter((r) => r.kind === 'rateCard' && !r.deletedAt);
  const projectCards = live.filter((r) => r.projectId && r.projectId === entry.projectId);
  const clientCards = live.filter(
    (r) => r.clientId && r.clientId === entry.clientId && (!r.projectId || r.projectId === entry.projectId)
  );
  const pick = (cards) =>
    cards
      .filter((r) => r.effectiveFrom <= localDay)
      .sort((a, b) =>
        a.effectiveFrom < b.effectiveFrom ? 1 : a.effectiveFrom > b.effectiveFrom ? -1 : a.id < b.id ? 1 : -1
      )[0];
  return pick(projectCards) ?? pick(clientCards) ?? null;
}
