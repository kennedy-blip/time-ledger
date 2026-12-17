import { describe, it, expect } from 'vitest';
import {
  compareLww,
  mergeLww,
  orSetAdd,
  orSetRemove,
  orSetMerge,
  orSetValue,
  emptyOrSet,
  emptyEntryState,
  applyEntryOp,
  mergeEntryStates,
  materializeEntry,
  advanceLamport,
  OperationLog
} from '../../src/lib/sync/crdt.js';
import { ClockSanityMonitor, DISCREPANCY_THRESHOLD_MS } from '../../src/lib/clock/clock.js';
import { parseQuery, runSearch } from '../../src/lib/workers/search.worker.js';

describe('CRDT merge semantics', () => {
  it('LWW orders by (lamport, deviceId) and is commutative/associative/idempotent', () => {
    const a = { value: 'A', lamport: 2, deviceId: 'dev-a' };
    const b = { value: 'B', lamport: 2, deviceId: 'dev-b' };
    expect(compareLww(a, b)).toBeLessThan(0);
    expect(mergeLww(a, b)).toBe(b);
    expect(mergeLww(b, a)).toBe(b);
    expect(mergeLww(mergeLww(a, b), b)).toEqual(mergeLww(a, mergeLww(b, b)));
    const c = { value: 'C', lamport: 3, deviceId: 'dev-a' };
    expect(mergeLww(mergeLww(a, b), c)).toEqual(mergeLww(a, mergeLww(b, c)));
  });

  it('OR-set removal is observed-remove with unique add tags', () => {
    let s = emptyOrSet();
    s = orSetAdd(s, 'urgent', 'add-1');
    expect(orSetValue(s)).toEqual(['urgent']);
    const removed = orSetRemove(s, 'urgent');
    expect(orSetValue(removed)).toEqual([]);
    // Concurrent add not observed by the remove survives the merge.
    const concurrentAdd = orSetAdd(emptyOrSet(), 'urgent', 'add-2');
    const merged = orSetMerge(removed, concurrentAdd);
    expect(orSetValue(merged)).toEqual(['urgent']);
  });

  it('merges entry states idempotently and flags invalid intervals without dropping', () => {
    let a = emptyEntryState();
    a = applyEntryOp(a, { kind: 'scalar', field: 'startUtcSec', value: 5000, lamport: 3, deviceId: 'A' });
    let b = emptyEntryState();
    b = applyEntryOp(b, { kind: 'scalar', field: 'endUtcSec', value: 4000, lamport: 3, deviceId: 'B' });
    const merged = mergeEntryStates(a, b);
    const mat = materializeEntry(merged);
    expect(mat.invalid).toBe(true);
    expect(mat.fields.startUtcSec).toBe(5000);
    expect(mat.fields.endUtcSec).toBe(4000);
    // idempotent
    expect(materializeEntry(mergeEntryStates(merged, merged))).toEqual(mat);
  });

  it('tombstones delete and explicit restore revives', () => {
    let s = emptyEntryState();
    s = applyEntryOp(s, { kind: 'delete', lamport: 5, deviceId: 'A' });
    expect(materializeEntry(s).deleted).toBe(true);
    s = applyEntryOp(s, { kind: 'restore', lamport: 6, deviceId: 'A' });
    expect(materializeEntry(s).deleted).toBe(false);
  });

  it('advances Lamport clocks to max(local, remote) + 1', () => {
    expect(advanceLamport(3, 7)).toBe(8);
    expect(advanceLamport(9, 7)).toBe(10);
  });

  it('deduplicates operations by operationId and orders deterministically', () => {
    const log = new OperationLog();
    const accepted = log.accept([
      { operationId: 'op-b', lamport: 1, deviceId: 'B' },
      { operationId: 'op-a', lamport: 1, deviceId: 'A' },
      { operationId: 'op-b', lamport: 1, deviceId: 'B' }
    ]);
    expect(accepted).toBe(2);
    expect(log.ordered().map((o) => o.operationId)).toEqual(['op-a', 'op-b']);
  });
});

describe('Clock Sanity Monitor', () => {
  it('records backward wall-clock jumps', () => {
    let wall = 1000000;
    let mono = 5000;
    const events = [];
    const monitor = new ClockSanityMonitor({
      now: () => wall,
      monotonic: () => mono,
      onEvent: (e) => events.push(e)
    });
    monitor.sample();
    wall -= 30000; // clock set back
    mono += 4000;
    monitor.sample();
    expect(events.length).toBe(1);
    expect(events[0].kind).toBe('backward-jump');
  });

  it('records discrepancies greater than 5 seconds', () => {
    let wall = 1000000;
    let mono = 5000;
    const events = [];
    const monitor = new ClockSanityMonitor({
      now: () => wall,
      monotonic: () => mono,
      onEvent: (e) => events.push(e)
    });
    monitor.sample();
    // wall jumps ahead far beyond the monotonic delta: |10000 - 4000| > 5000
    wall += 10000;
    mono += 4000;
    monitor.sample();
    expect(events[0].kind).toBe('discrepancy');
    expect(events[0].discrepancyMs).toBeGreaterThan(DISCREPANCY_THRESHOLD_MS);
    expect(monitor.hasEventBefore(wall + 1)).toBe(true);
  });

  it('stays quiet when wall and monotonic agree', () => {
    let t = 0;
    const events = [];
    const monitor = new ClockSanityMonitor({
      now: () => t,
      monotonic: () => t,
      onEvent: (e) => events.push(e)
    });
    monitor.sample();
    t += 4000;
    monitor.sample();
    expect(events).toEqual([]);
  });
});

describe('search worker query syntax (deterministic, no eval)', () => {
  it('parses every documented token', () => {
    const q = parseQuery(
      'client:Acme project:Website tag:billable billable:yes from:2024-01-01 to:2024-12-31 invoiced:no text:design notes'
    );
    expect(q.client).toBe('acme');
    expect(q.project).toBe('website');
    expect(q.tag).toBe('billable');
    expect(q.billable).toBe(true);
    expect(q.from).toBe('2024-01-01');
    expect(q.to).toBe('2024-12-31');
    expect(q.invoiced).toBe(false);
    expect(q.text).toEqual(['design', 'notes']);
  });

  it('filters entries deterministically', () => {
    const entries = [
      {
        id: '1',
        kind: 'entry',
        description: 'Design review',
        startUtcSec: Date.parse('2024-06-01T10:00:00Z') / 1000,
        endUtcSec: Date.parse('2024-06-01T11:00:00Z') / 1000,
        clientId: 'c1',
        projectId: null,
        tags: ['billable'],
        billable: true,
        invoiceId: null,
        deletedAt: null,
        notes: ''
      },
      {
        id: '2',
        kind: 'entry',
        description: 'Coding',
        startUtcSec: Date.parse('2024-06-02T10:00:00Z') / 1000,
        endUtcSec: Date.parse('2024-06-02T11:00:00Z') / 1000,
        clientId: null,
        projectId: 'p1',
        tags: [],
        billable: false,
        invoiceId: 'inv-1',
        deletedAt: null,
        notes: ''
      }
    ];
    const directory = [
      { id: 'c1', kind: 'client', name: 'Acme' },
      { id: 'p1', kind: 'project', name: 'Website' }
    ];
    expect(runSearch(entries, parseQuery('client:acme'), directory).map((e) => e.id)).toEqual(['1']);
    expect(runSearch(entries, parseQuery('billable:no'), directory).map((e) => e.id)).toEqual(['2']);
    expect(runSearch(entries, parseQuery('invoiced:yes'), directory).map((e) => e.id)).toEqual(['2']);
    expect(runSearch(entries, parseQuery('text:design'), directory).map((e) => e.id)).toEqual(['1']);
    expect(runSearch(entries, parseQuery('from:2024-06-02 to:2024-06-03'), directory).map((e) => e.id)).toEqual(['2']);
    expect(runSearch(entries, parseQuery('project:website'), directory).map((e) => e.id)).toEqual(['2']);
    expect(runSearch(entries, parseQuery('tag:billable'), directory).map((e) => e.id)).toEqual(['1']);
  });

  it('is injection-safe: never eval', () => {
    const q = parseQuery('text:__proto__ constructor eval(1) <script>');
    expect(q.text).toContain('eval(1)');
    // parsing produces plain strings only
    expect(typeof q.client).toBe('object');
  });
});
