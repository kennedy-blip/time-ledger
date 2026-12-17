/**
 * chain.js — tamper-evident invoice hash chain.
 * Mirror of tools/time_ledger_core/invoice_chain.py.
 *
 * recordHash = SHA-256 hex (lowercase) of the canonical JSON of the record
 * map minus the recordHash field itself (prevHash included).
 * Genesis prevHash is 64 zeros.
 */

import { canonicalJson, validateIntegerOnly } from './canonical.js';
import { sha256Hex } from './sha256.js';

export const GENESIS_PREV_HASH = '0'.repeat(64);

/**
 * Storage-metadata fields excluded from the hashed payload alongside
 * recordHash itself. Vault records carry an IndexedDB key (id) and a kind
 * tag; the tamper-evident digest covers the chain fields exactly
 * (sequence, invoiceNumber, issuedAtSec, totalMinor, currency, prevHash).
 * Mirrored in tools/time_ledger_core/invoice_chain.py.
 */
export const NON_CHAIN_FIELDS = ['recordHash', 'id', 'kind'];

/**
 * SHA-256 hex digest of the canonical JSON payload of an audit record
 * (recordHash and storage metadata excluded from the payload).
 *
 * Synchronous by design: issuing an invoice freezes contents and appends the
 * audit record inside ONE IndexedDB transaction — an async digest would let
 * the transaction auto-commit mid-issue. The digest matches WebCrypto
 * SHA-256 exactly (tests verify against crypto.subtle).
 * @param {Record<string, unknown>} record
 * @returns {string}
 */
export function recordHash(record) {
  const payloadMap = {};
  for (const [k, v] of Object.entries(record)) {
    if (!NON_CHAIN_FIELDS.includes(k)) payloadMap[k] = v;
  }
  validateIntegerOnly(payloadMap);
  const payload = canonicalJson(payloadMap);
  return sha256Hex(payload);
}

/**
 * Build a full audit record: fields + prevHash + recordHash.
 * @param {Record<string, unknown>} recordFields
 * @param {string|null} prevHash null for the genesis record
 */
export function chainRecord(recordFields, prevHash) {
  const record = { ...recordFields, prevHash: prevHash ?? GENESIS_PREV_HASH };
  record.recordHash = recordHash(record);
  return record;
}

/**
 * Verify chain continuity and per-record digests.
 * @param {Array<Record<string, unknown>>} records
 * @returns {{valid:boolean, brokenAtIndex:number|null, count:number}}
 */
export function verifyChain(records) {
  let prev = GENESIS_PREV_HASH;
  for (let idx = 0; idx < records.length; idx++) {
    const rec = records[idx];
    if (rec.prevHash !== prev) return { valid: false, brokenAtIndex: idx, count: records.length };
    const expected = recordHash(rec);
    if (rec.recordHash !== expected) return { valid: false, brokenAtIndex: idx, count: records.length };
    prev = expected;
  }
  return { valid: true, brokenAtIndex: null, count: records.length };
}

/**
 * Convenience: compute the next record for a chain whose head is `prevRecord`
 * (or null for genesis).
 */
export function appendChain(prevRecord, recordFields) {
  return chainRecord(recordFields, prevRecord ? prevRecord.recordHash : null);
}
