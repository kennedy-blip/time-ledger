/**
 * syncClient.js — optional encrypted sync (off by default).
 *
 * - No remote calls at startup or before explicit configuration and enablement.
 * - https:// endpoints only (loopback excepted for development).
 * - AES-256-GCM per payload; PBKDF2-SHA-256, 600,000 iterations, kdfVersion 1.
 * - The bearer token lives in memory by default ("remember on this device"
 *   discloses storage location and limits).
 * - Persisted exponential backoff: base 2 s, doubling, cap 15 min, jitter in
 *   [0.5x, 1.0x]; Retry-After honored (still capped). Queued operations are
 *   never discarded after errors. Never report success without a real remote
 *   confirmation.
 */

import { txOps, withTransaction } from '../db/vault.js';
import { computeBackoffMs, parseRetryAfterMs } from './backoff.js';
import { deriveKey, encryptPayload, decryptPayload, buildHandoff, KDF_VERSION, bytesToBase64 } from './crypto.js';
import { validateBatch, normalizeLimit, normalizeCursor } from './relayProtocol.js';

export class SyncConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'SyncConfigError';
  }
}

const LOOPBACK = /^(http:\/\/)(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i;

/** Validate an endpoint: https:// required except loopback development. */
export function validateEndpoint(endpoint) {
  const e = String(endpoint ?? '').trim();
  if (!e) throw new SyncConfigError('endpoint is required');
  if (LOOPBACK.test(e)) return e;
  if (!/^https:\/\//i.test(e)) {
    throw new SyncConfigError('endpoint must use https:// (loopback http:// is allowed for development)');
  }
  return e;
}

/**
 * In-memory bearer token unless "remember on this device" is enabled — in
 * which case it is stored in vaultState and that fact is disclosed in the UI.
 */
export class SyncSession {
  constructor() {
    this.enabled = false;
    this.endpoint = null;
    this.workspaceId = null;
    this.passphrase = null; // never logged or sent
    this.token = null; // memory by default
    this.rememberToken = false;
    this.key = null;
    this.lastResult = 'not configured';
    this.lastAttemptAt = null;
    this.consecutiveFailures = 0;
    this.nextAttemptAt = 0;
    this.salt = null;
  }

  async configure({ endpoint, workspaceId, passphrase, token, rememberToken = false }) {
    this.endpoint = validateEndpoint(endpoint);
    this.workspaceId = String(workspaceId ?? '');
    this.passphrase = String(passphrase ?? '');
    this.token = String(token ?? '');
    this.rememberToken = Boolean(rememberToken);
    this.salt = crypto.getRandomValues(new Uint8Array(16));
    this.key = await deriveKey(this.passphrase, this.salt);
    this.lastResult = 'configured (not yet run)';
    return this.handoff();
  }

  handoff() {
    return buildHandoff({
      endpoint: this.endpoint,
      workspaceId: this.workspaceId,
      salt: this.salt ?? new Uint8Array(16)
    });
  }

  enable() {
    if (!this.endpoint) throw new SyncConfigError('configure sync first');
    this.enabled = true;
  }

  disable() {
    this.enabled = false;
    this.lastResult = 'disabled';
  }
}

/**
 * Flush the queue: encrypt each queued op and POST to the relay with the
 * retry/backoff policy. Never discards queued operations on error.
 */
export async function flushQueue(session, fetchImpl = fetch) {
  if (!session.enabled) {
    return { ok: false, reason: 'sync is not enabled', sent: 0, results: [] };
  }
  const queued = await withTransaction(['vaultState'], 'readonly', (tx) =>
    txOps(tx, 'vaultState').getAllByIndex('kind', 'queue')
  );
  if (queued.length === 0) {
    return { ok: true, sent: 0, results: [], confirmation: 'nothing queued' };
  }
  if (Date.now() < session.nextAttemptAt) {
    return { ok: false, reason: 'backing off', sent: 0, retryAtMs: session.nextAttemptAt };
  }

  const envelopes = [];
  for (const item of queued) {
    const envelope = await encryptPayload(
      session.key,
      session.workspaceId,
      item.operationId,
      JSON.stringify(item.payload),
      undefined,
      item.createdAtMs ?? Date.now()
    );
    envelopes.push(envelope);
  }

  const check = validateBatch(session.workspaceId, { operations: envelopes });
  if (!check.valid) {
    // Local validation failure: fix the queue rather than sending.
    return { ok: false, reason: check.error, sent: 0 };
  }

  session.lastAttemptAt = Date.now();
  let response;
  try {
    response = await fetchImpl(
      `${session.endpoint.replace(/\/$/, '')}/v1/workspaces/${session.workspaceId}/operations`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${session.token ?? ''}`
        },
        body: JSON.stringify({ operations: envelopes })
      }
    );
  } catch (e) {
    session.consecutiveFailures += 1;
    session.nextAttemptAt = Date.now() + computeBackoffMs(session.consecutiveFailures, null);
    session.lastResult = `network error: ${e?.message ?? e}`;
    // Queued operations are kept.
    return { ok: false, reason: session.lastResult, sent: 0, retryAtMs: session.nextAttemptAt };
  }

  if (response.status === 401 || response.status === 403) {
    session.consecutiveFailures += 1;
    session.nextAttemptAt = Date.now() + computeBackoffMs(session.consecutiveFailures, null);
    session.lastResult = `authentication failed (${response.status})`;
    return { ok: false, reason: session.lastResult, sent: 0 };
  }

  if (!response.ok) {
    session.consecutiveFailures += 1;
    const retryAfter = parseRetryAfterMs(response.headers?.get?.('retry-after'));
    session.nextAttemptAt = Date.now() + computeBackoffMs(session.consecutiveFailures, retryAfter);
    session.lastResult = `server error (${response.status})`;
    return { ok: false, reason: session.lastResult, sent: 0, retryAtMs: session.nextAttemptAt };
  }

  // Real remote confirmation required before success is reported.
  let body;
  try {
    body = await response.json();
  } catch {
    session.lastResult = 'server returned no confirmation body';
    return { ok: false, reason: session.lastResult, sent: 0 };
  }
  const results = body?.results ?? [];
  const confirmed = results.filter((r) => r.status === 'stored' || r.status === 'duplicate');
  if (confirmed.length !== envelopes.length) {
    session.lastResult = 'incomplete confirmation from server';
    return { ok: false, reason: session.lastResult, sent: confirmed.length, results };
  }

  // Only now may queued operations be acknowledged (they live on the relay).
  await withTransaction(['vaultState'], 'readwrite', async (tx) => {
    const vs = txOps(tx, 'vaultState');
    for (const item of queued) await vs.delete(item.id);
  });
  session.consecutiveFailures = 0;
  session.nextAttemptAt = 0;
  session.lastResult = `confirmed: ${confirmed.length} operation(s) at ${new Date().toISOString()}`;
  return { ok: true, sent: confirmed.length, results, confirmation: session.lastResult };
}

/**
 * Fetch remote operations after a cursor (pull side). Decrypts payloads
 * with the session key; failures never touch the queue.
 */
export async function pullOperations(session, after = 0, limit = 100, fetchImpl = fetch) {
  if (!session.enabled) return { ok: false, reason: 'sync is not enabled', operations: [] };
  const url = `${session.endpoint.replace(/\/$/, '')}/v1/workspaces/${session.workspaceId}/operations?after=${normalizeCursor(after)}&limit=${normalizeLimit(limit)}`;
  const response = await fetchImpl(url, {
    headers: { authorization: `Bearer ${session.token ?? ''}` }
  });
  if (!response.ok) {
    session.lastResult = `pull failed (${response.status})`;
    return { ok: false, reason: session.lastResult, operations: [] };
  }
  const body = await response.json();
  const operations = [];
  for (const item of body.operations ?? []) {
    try {
      const plaintext = await decryptPayload(session.key, item.envelope);
      operations.push({ sequence: item.sequence, operationId: item.operationId, payload: JSON.parse(plaintext) });
    } catch {
      // decryption failure is reported, not hidden
      operations.push({ sequence: item.sequence, operationId: item.operationId, payload: null, decryptError: true });
    }
  }
  return { ok: true, operations, nextCursor: body.nextCursor ?? after };
}
