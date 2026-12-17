import { describe, it, expect } from 'vitest';
import {
  validateOperation,
  validateBatch,
  normalizeLimit,
  normalizeCursor,
  RelayStoreMirror,
  isValidWorkspaceId,
  isValidOperationId,
  MAX_OPERATION_BYTES,
  MAX_BATCH
} from '../../src/lib/sync/relayProtocol.js';
import { computeBackoffMs, parseRetryAfterMs, BASE_DELAY_MS, MAX_DELAY_MS } from '../../src/lib/sync/backoff.js';
import { validateEndpoint, SyncConfigError } from '../../src/lib/sync/syncClient.js';

const WS = '0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0';
const OP1 = '0a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9';
const OP2 = '1a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9';

describe('relay protocol validation', () => {
  it('validates ids', () => {
    expect(isValidWorkspaceId(WS)).toBe(true);
    expect(isValidWorkspaceId(WS.toUpperCase())).toBe(false);
    expect(isValidOperationId(OP1)).toBe(true);
    expect(isValidOperationId(OP1.toUpperCase())).toBe(false);
  });

  it('validates envelope shape and limits', () => {
    expect(validateOperation({ operationId: OP1, payload: 'x', kdfVersion: 1, createdAtMs: 0 }).valid).toBe(true);
    expect(validateOperation({ operationId: OP1, payload: 42, kdfVersion: 1, createdAtMs: 0 }).error).toBe(
      'payload must be a string'
    );
    expect(validateOperation({ operationId: OP1, payload: 'x', kdfVersion: 0, createdAtMs: 0 }).error).toBe(
      'kdfVersion must be an integer >= 1'
    );
    const big = { operationId: OP1, payload: 'A'.repeat(270000), kdfVersion: 1, createdAtMs: 0 };
    expect(validateOperation(big).error).toContain(String(MAX_OPERATION_BYTES));
  });

  it('validates batches (shape, workspace, 500 cap)', () => {
    expect(validateBatch(WS, { operations: [] }).valid).toBe(true);
    expect(validateBatch('NOPE', { operations: [] }).error).toContain('workspaceId');
    expect(validateBatch(WS, { ops: [] }).error).toBe('body must contain an operations array');
    const tooMany = Array.from({ length: MAX_BATCH + 1 }, () => ({
      operationId: OP1,
      payload: 'x',
      kdfVersion: 1,
      createdAtMs: 0
    }));
    expect(validateBatch(WS, { operations: tooMany }).error).toContain('500');
    expect(
      validateBatch(WS, { operations: [{ operationId: 'ABC', payload: 'x', kdfVersion: 1, createdAtMs: 0 }] }).error
    ).toContain('lowercase UUID');
  });

  it('normalizes limits and cursors', () => {
    expect(normalizeLimit(null)).toBe(100);
    expect(normalizeLimit(5)).toBe(5);
    expect(normalizeLimit('42')).toBe(42);
    expect(normalizeLimit(600)).toBe(500);
    expect(normalizeLimit(0)).toBe(100);
    expect(normalizeLimit(-5)).toBe(100);
    expect(normalizeLimit('abc')).toBe(100);
    expect(normalizeLimit(3.5)).toBe(100);
    expect(normalizeLimit('')).toBe(100);
    expect(normalizeLimit('7')).toBe(7);
    expect(normalizeCursor('abc')).toBe(0);
    expect(normalizeCursor(-5)).toBe(0);
    expect(normalizeCursor('7')).toBe(7);
  });

  it('dedups by operationId and paginates with integer cursors', () => {
    const store = new RelayStoreMirror();
    const statuses = store.append([
      { operationId: OP1, payload: 'p1', kdfVersion: 1, createdAtMs: 1 },
      { operationId: OP2, payload: 'p2', kdfVersion: 1, createdAtMs: 2 },
      { operationId: OP1, payload: 'p1', kdfVersion: 1, createdAtMs: 1 },
      { operationId: '2a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9', payload: 'p3', kdfVersion: 1, createdAtMs: 3 }
    ]);
    expect(statuses.map((s) => s.status)).toEqual(['stored', 'stored', 'duplicate', 'stored']);
    const p1 = store.page(0, 2);
    expect(p1.operations.map((o) => o.sequence)).toEqual([1, 2]);
    expect(p1.nextCursor).toBe(2);
    expect(p1.hasMore).toBe(true);
    const p2 = store.page(2, 2);
    expect(p2.operations.map((o) => o.sequence)).toEqual([3]);
    expect(p2.hasMore).toBe(false);
    expect(store.page(3, 100).operations).toEqual([]);
  });
});

describe('backoff policy', () => {
  const mid = () => 0.75; // deterministic jitter

  it('doubles from base and caps at 15 minutes', () => {
    expect(computeBackoffMs(1, null, mid)).toBe(BASE_DELAY_MS + BASE_DELAY_MS * 0.5 * 0.75 - BASE_DELAY_MS * 0.5);
    const d1 = computeBackoffMs(1, null, () => 0);
    const d2 = computeBackoffMs(2, null, () => 0);
    const d3 = computeBackoffMs(3, null, () => 0);
    expect(d2).toBeGreaterThan(d1);
    expect(d3).toBeGreaterThan(d2);
    expect(computeBackoffMs(40, null, () => 0)).toBeLessThanOrEqual(MAX_DELAY_MS);
    expect(computeBackoffMs(40, null, () => 1)).toBeLessThanOrEqual(MAX_DELAY_MS);
  });

  it('jitter stays within [0.5x, 1.0x] of the computed delay', () => {
    for (let attempt = 1; attempt <= 8; attempt++) {
      const raw = Math.min(BASE_DELAY_MS * 2 ** (attempt - 1), MAX_DELAY_MS);
      for (const r of [0, 0.25, 0.5, 0.999]) {
        const delay = computeBackoffMs(attempt, null, () => r);
        expect(delay).toBeGreaterThanOrEqual(Math.floor(raw * 0.5) - 1);
        expect(delay).toBeLessThanOrEqual(raw);
      }
    }
  });

  it('honors Retry-After, still capped at 15 minutes', () => {
    expect(computeBackoffMs(1, 5000, mid)).toBe(5000);
    expect(computeBackoffMs(1, 20 * 60 * 1000, mid)).toBe(MAX_DELAY_MS);
    expect(parseRetryAfterMs('3')).toBe(3000);
    expect(parseRetryAfterMs('garbage')).toBeNull();
    expect(parseRetryAfterMs('')).toBeNull();
  });
});

describe('endpoint policy', () => {
  it('requires https except loopback', () => {
    expect(validateEndpoint('https://relay.example')).toBe('https://relay.example');
    expect(validateEndpoint('http://localhost:8787')).toBe('http://localhost:8787');
    expect(validateEndpoint('http://127.0.0.1:8787')).toBe('http://127.0.0.1:8787');
    expect(() => validateEndpoint('http://relay.example')).toThrow(SyncConfigError);
    expect(() => validateEndpoint('')).toThrow(SyncConfigError);
  });
});
