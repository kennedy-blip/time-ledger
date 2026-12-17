/**
 * relayProtocol.js — mirror of services/sync-server/app/protocol.py.
 *
 * Envelope validation, deduplication, ordering and cursor pagination as
 * implemented by the optional Python relay. Both implementations must pass
 * tests/fixtures/parity/sync-golden-vectors.json exactly.
 *
 * Envelope shape (per operation):
 *   {
 *     operationId: lowercase UUID,
 *     workspaceId: ^[a-f0-9-]{36}$ (validated at batch level),
 *     payload: opaque string (ciphertext, base64),
 *     kdfVersion: integer,
 *     createdAtMs: integer >= 0
 *   }
 * Limits: per-operation serialized size <= 256 KiB, batch <= 500 operations,
 * GET limit default 100, max 500. Cursors are integer sequence numbers
 * starting at 1, increasing monotonically.
 */

export const MAX_OPERATION_BYTES = 256 * 1024;
export const MAX_BATCH = 500;
export const DEFAULT_LIMIT = 100;
export const MAX_LIMIT = 500;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const WORKSPACE_RE = /^[a-f0-9-]{36}$/;

/**
 * @param {string} workspaceId
 * @returns {boolean}
 */
export function isValidWorkspaceId(workspaceId) {
  return typeof workspaceId === 'string' && WORKSPACE_RE.test(workspaceId);
}

/**
 * @param {string} operationId
 * @returns {boolean}
 */
export function isValidOperationId(operationId) {
  return typeof operationId === 'string' && UUID_RE.test(operationId);
}

/**
 * Validate one operation envelope.
 * @param {unknown} op
 * @returns {{valid: boolean, error: string|null}}
 */
export function validateOperation(op) {
  if (op === null || typeof op !== 'object') return { valid: false, error: 'operation must be an object' };
  if (!isValidOperationId(op.operationId)) return { valid: false, error: 'operationId must be a lowercase UUID' };
  if (typeof op.payload !== 'string') return { valid: false, error: 'payload must be a string' };
  if (!Number.isInteger(op.kdfVersion) || op.kdfVersion < 1)
    return { valid: false, error: 'kdfVersion must be an integer >= 1' };
  if (!Number.isInteger(op.createdAtMs) || op.createdAtMs < 0)
    return { valid: false, error: 'createdAtMs must be an integer >= 0' };
  const size = new TextEncoder().encode(JSON.stringify(op)).length;
  if (size > MAX_OPERATION_BYTES) return { valid: false, error: `operation exceeds ${MAX_OPERATION_BYTES} bytes` };
  return { valid: true, error: null };
}

/**
 * Validate a POST batch.
 * @param {string} workspaceId
 * @param {unknown} body
 * @returns {{valid: boolean, error: string|null, operations: Array<object>}}
 */
export function validateBatch(workspaceId, body) {
  if (!isValidWorkspaceId(workspaceId)) {
    return { valid: false, error: 'workspaceId must match ^[a-f0-9-]{36}$', operations: [] };
  }
  if (body === null || typeof body !== 'object' || !Array.isArray(body.operations)) {
    return { valid: false, error: 'body must contain an operations array', operations: [] };
  }
  const operations = body.operations;
  if (operations.length > MAX_BATCH) {
    return { valid: false, error: `batch exceeds ${MAX_BATCH} operations`, operations: [] };
  }
  for (const op of operations) {
    const res = validateOperation(op);
    if (!res.valid) return { valid: false, error: res.error, operations: [] };
  }
  return { valid: true, error: null, operations };
}

/**
 * Clamp and validate a pagination limit. Accepts integers or integer-spelling
 * strings ("42"); everything else falls back to the default.
 * @param {unknown} raw
 */
export function normalizeLimit(raw) {
  if (raw === undefined || raw === null || raw === '') return DEFAULT_LIMIT;
  const n = toInteger(raw);
  if (n === null) return DEFAULT_LIMIT;
  if (n < 1) return DEFAULT_LIMIT;
  return Math.min(n, MAX_LIMIT);
}

/**
 * Clamp and validate a cursor.
 * @param {unknown} raw
 */
export function normalizeCursor(raw) {
  if (raw === undefined || raw === null || raw === '') return 0;
  const n = toInteger(raw);
  if (n === null) return 0;
  if (n < 0) return 0;
  return n;
}

function toInteger(raw) {
  if (typeof raw === 'number') return Number.isInteger(raw) ? raw : null;
  const s = String(raw).trim();
  if (!/^[+-]?\d+$/.test(s)) return null;
  return Number(s);
}

/**
 * In-memory mirror of the relay store: dedup by operationId, integer
 * cursors starting at 1 and increasing monotonically.
 */
export class RelayStoreMirror {
  constructor() {
    /** @type {Map<string, {sequence: number, operationId: string, envelope: object}>} */
    this.byOperationId = new Map();
    /** @type {Array<{sequence: number, operationId: string, envelope: object}>} */
    this.ordered = [];
    this.nextSequence = 1;
  }

  /**
   * @param {Array<object>} operations
   * @returns {Array<{operationId: string, status: 'stored'|'duplicate'}>}
   */
  append(operations) {
    const results = [];
    for (const op of operations) {
      const existing = this.byOperationId.get(op.operationId);
      if (existing) {
        results.push({ operationId: op.operationId, status: 'duplicate' });
        continue;
      }
      const record = { sequence: this.nextSequence++, operationId: op.operationId, envelope: op };
      this.byOperationId.set(op.operationId, record);
      this.ordered.push(record);
      results.push({ operationId: op.operationId, status: 'stored' });
    }
    return results;
  }

  /**
   * @param {number} after cursor; records with sequence > after
   * @param {number} limit
   */
  page(after, limit) {
    const cursor = normalizeCursor(after);
    const lim = normalizeLimit(limit);
    const items = this.ordered
      .filter((r) => r.sequence > cursor)
      .slice(0, lim)
      .map((r) => ({ sequence: r.sequence, operationId: r.operationId, envelope: r.envelope }));
    const nextCursor = items.length > 0 ? items[items.length - 1].sequence : cursor;
    return { operations: items, nextCursor, hasMore: this.ordered.some((r) => r.sequence > nextCursor) };
  }
}
