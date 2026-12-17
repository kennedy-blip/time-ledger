import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import 'fake-indexeddb/auto';
import {
  openVault,
  closeVault,
  listStoreNames,
  STORE_NAMES,
  withTransaction,
  txOps,
  getAll,
  putRecord,
  getRecord,
  deleteRecord
} from '../../src/lib/db/vault.js';

describe('five-store vault', () => {
  afterAll(async () => {
    await closeVault();
  });

  it('exposes exactly the five object stores, sorted', async () => {
    const names = await listStoreNames();
    expect(names).toEqual(['directory', 'entries', 'invoices', 'revisions', 'vaultState']);
    expect(names.length).toBe(5);
    expect(STORE_NAMES.length).toBe(5);
  });

  it('creates the documented indexes', async () => {
    const db = await openVault();
    expect([...db.transaction('directory').objectStore('directory').indexNames]).toContain('kind');
    expect([...db.transaction('directory').objectStore('directory').indexNames]).toContain('kind,clientId');
    const entries = db.transaction('entries').objectStore('entries');
    for (const idx of ['startUtcSec', 'projectId', 'invoiceId', 'kind']) {
      expect([...entries.indexNames]).toContain(idx);
    }
    const invoices = db.transaction('invoices').objectStore('invoices');
    expect([...invoices.indexNames]).toEqual(expect.arrayContaining(['kind', 'number']));
    const revisions = db.transaction('revisions').objectStore('revisions');
    expect([...revisions.indexNames]).toContain('lamport');
    const vs = db.transaction('vaultState').objectStore('vaultState');
    expect([...vs.indexNames]).toEqual(expect.arrayContaining(['kind', 'nextAttemptAt']));
  });

  it('CRUD works in every store and never adds a sixth store', async () => {
    await putRecord('directory', { id: 'client-1', kind: 'client', name: 'Acme' });
    await putRecord('entries', { id: 'entry-1', kind: 'entry', startUtcSec: 0, endUtcSec: 10 });
    await putRecord('invoices', { id: 'inv-1', kind: 'invoice', status: 'draft' });
    await putRecord('revisions', { operationId: 'op-1', kind: 'op', lamport: 1 });
    await putRecord('vaultState', { id: 'identity', kind: 'setting' });

    expect((await getRecord('directory', 'client-1')).name).toBe('Acme');
    expect((await getAll('entries')).length).toBe(1);
    await deleteRecord('directory', 'client-1');
    expect(await getRecord('directory', 'client-1')).toBeUndefined();
    expect((await listStoreNames()).length).toBe(5);
  });

  it('multi-store transactions see consistent writes', async () => {
    await withTransaction(['entries', 'vaultState'], 'readwrite', async (tx) => {
      await txOps(tx, 'entries').put({ id: 'tx-entry', kind: 'entry', startUtcSec: 5, endUtcSec: 6 });
      await txOps(tx, 'vaultState').put({ id: 'tx-state', kind: 'queue', nextAttemptAt: 0 });
    });
    expect(await getRecord('entries', 'tx-entry')).toBeTruthy();
    expect(await getRecord('vaultState', 'tx-state')).toBeTruthy();
  });

  it('a failed write inside a transaction leaves no partial state', async () => {
    await expect(
      withTransaction(['entries', 'vaultState'], 'readwrite', async (tx) => {
        await txOps(tx, 'entries').put({ id: 'rollback-entry', kind: 'entry', startUtcSec: 0, endUtcSec: 1 });
        await txOps(tx, 'vaultState').put({ id: 'rollback-state', kind: 'setting' });
        throw new Error('forced failure');
      })
    ).rejects.toThrow('forced failure');
    expect(await getRecord('entries', 'rollback-entry')).toBeUndefined();
    expect(await getRecord('vaultState', 'rollback-state')).toBeUndefined();
  });

  it('migration is idempotent and never creates a sixth store', async () => {
    await closeVault();
    const names = await listStoreNames();
    expect(names.length).toBe(5);
  });
});
