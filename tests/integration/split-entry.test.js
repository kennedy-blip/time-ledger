import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { closeVault, withTransaction, txOps, dumpWorkspace } from '../../src/lib/db/vault.js';
import { createEntry, splitEntry, liveEntries, EntryValidationError } from '../../src/lib/services/entries.js';

const H = 3600;

beforeEach(async () => {
  await closeVault();
  await withTransaction(['directory', 'entries', 'invoices', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    for (const name of ['directory', 'entries', 'invoices', 'revisions', 'vaultState']) {
      await txOps(tx, name).clear();
    }
  });
});

async function revisions() {
  return withTransaction(['revisions'], 'readonly', (tx) => txOps(tx, 'revisions').getAll());
}

describe('splitEntry (vault transaction)', () => {
  it('writes two live halves that add up to the original block', async () => {
    const start = 1_700_000_000;
    const entry = await createEntry({
      description: 'Client call',
      startUtcSec: start,
      endUtcSec: start + 4 * H,
      tags: ['call', 'acme'],
      billable: true,
      notes: 'kept on both halves'
    });

    const res = await splitEntry(entry.id, start + 2 * H);
    expect(res.firstSeconds).toBe(2 * H);
    expect(res.secondSeconds).toBe(2 * H);

    const dump = await dumpWorkspace();
    const live = liveEntries(dump.entries);
    expect(live).toHaveLength(2);
    expect(live[0].startUtcSec).toBe(start);
    expect(live[0].endUtcSec).toBe(start + 2 * H);
    expect(live[1].startUtcSec).toBe(start + 2 * H);
    expect(live[1].endUtcSec).toBe(start + 4 * H);
    expect(live[0].endUtcSec).toBe(live[1].startUtcSec); // half-open, no gap, no overlap

    // every payload field survives on both halves; only identity/times differ
    for (const half of live) {
      expect(half.description).toBe('Client call');
      expect(half.tags).toEqual(['call', 'acme']);
      expect(half.billable).toBe(true);
      expect(half.notes).toBe('kept on both halves');
      expect(half.utcOffsetMinutes).toBe(entry.utcOffsetMinutes);
      expect(half.deletedAt).toBeNull();
      expect(half.invoiceId).toBeNull();
      expect(half.kind).toBe('entry');
    }
    expect(live[0].id).toBe(entry.id); // the first half keeps the original id
    expect(live[1].id).not.toBe(entry.id);
    expect(new Set(live.map((e) => e.id)).size).toBe(2);
  });

  it('records ordinary reversible revisions and one lamport bump', async () => {
    const start = 1_700_000_000;
    const entry = await createEntry({
      description: 'Revisions',
      startUtcSec: start,
      endUtcSec: start + 120
    });
    const before = await revisions();
    const split = await splitEntry(entry.id, start + 60);
    const after = await revisions();

    expect(after).toHaveLength(before.length + 2);
    const beforeIds = new Set(before.map((r) => r.operationId));
    const added = after.filter((r) => !beforeIds.has(r.operationId));
    expect(added.map((r) => r.type).sort()).toEqual(['entry.create', 'entry.update']);
    // no new operation type for sync/CRDT to learn
    for (const record of added) {
      expect(record.kind).toBe('op');
      expect(record.type.startsWith('entry.')).toBe(true);
    }
    const update = added.find((r) => r.type === 'entry.update');
    const create = added.find((r) => r.type === 'entry.create');
    expect(update.payload.before.endUtcSec).toBe(start + 120);
    expect(update.payload.after.endUtcSec).toBe(start + 60);
    expect(update.inverse.before.endUtcSec).toBe(start + 60); // inverts back
    expect(update.inverse.after.endUtcSec).toBe(start + 120);
    expect(create.payload.after.id).toBe(split.second.id);
    expect(create.inverse.id).toBe(split.second.id);
    expect(update.lamport).toBe(create.lamport);
  });

  it('refuses entries already frozen on an issued invoice', async () => {
    const start = 1_700_000_000;
    const entry = await createEntry({
      description: 'Invoiced',
      startUtcSec: start,
      endUtcSec: start + 3600
    });
    await withTransaction(['entries'], 'readwrite', async (tx) => {
      await txOps(tx, 'entries').put({ ...entry, invoiceId: 'invoice_frozen' });
    });
    await expect(splitEntry(entry.id, start + 1800)).rejects.toThrow(/credit note/);
    await expect(splitEntry(entry.id, start + 1800)).rejects.toBeInstanceOf(EntryValidationError);

    const dump = await dumpWorkspace();
    expect(liveEntries(dump.entries)).toHaveLength(1);
    expect(liveEntries(dump.entries)[0].endUtcSec).toBe(start + 3600);
  });

  it('refuses boundaries, missing ids and deleted entries without touching storage', async () => {
    const start = 1_700_000_000;
    const entry = await createEntry({
      description: 'Guards',
      startUtcSec: start,
      endUtcSec: start + 100
    });
    await expect(splitEntry(entry.id, start)).rejects.toThrow(/strictly inside/);
    await expect(splitEntry(entry.id, start + 100)).rejects.toThrow(/strictly inside/);
    await expect(splitEntry('entry_missing', start + 10)).rejects.toThrow(/not found/);

    await withTransaction(['entries'], 'readwrite', async (tx) => {
      const ops = txOps(tx, 'entries');
      const record = await ops.get(entry.id);
      await ops.put({ ...record, deletedAt: Date.now() });
    });
    await expect(splitEntry(entry.id, start + 50)).rejects.toThrow(/not found/);

    const dump = await dumpWorkspace();
    expect(dump.entries.filter((e) => e.kind === 'entry')).toHaveLength(1);
    // a failed split leaves no revision behind
    expect((await revisions()).filter((r) => r.type === 'entry.create')).toHaveLength(1);
  });

  it('can split the same entry repeatedly, conserving the original total', async () => {
    const start = 1_700_000_000;
    const total = 8 * H;
    const entry = await createEntry({
      description: 'Deep split',
      startUtcSec: start,
      endUtcSec: start + total
    });
    const a = await splitEntry(entry.id, start + 2 * H);
    const b = await splitEntry(a.second.id, start + 6 * H);

    const live = liveEntries((await dumpWorkspace()).entries);
    expect(live).toHaveLength(3);
    expect(live.map((e) => e.endUtcSec - e.startUtcSec)).toEqual([2 * H, 4 * H, 2 * H]);
    expect(live.reduce((sum, e) => sum + (e.endUtcSec - e.startUtcSec), 0)).toBe(total);
    expect(b.second.endUtcSec).toBe(start + total);
  });
});
