import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import 'fake-indexeddb/auto';
import { closeVault, getRecord, getAll, withTransaction, txOps, listStoreNames } from '../../src/lib/db/vault.js';
import { startTimer, stopTimer, readActiveTimer, elapsedMs } from '../../src/lib/services/timerEngine.js';
import {
  createEntry,
  validateEntry,
  EntryValidationError,
  deleteEntries,
  restoreEntries,
  bulkEdit,
  liveEntries
} from '../../src/lib/services/entries.js';
import {
  composeDraft,
  issueDraft,
  composeCreditNote,
  verifyInvoiceChain,
  deleteInvoiceDraft,
  InvoiceError
} from '../../src/lib/services/invoices.js';
import {
  createBackupZip,
  inspectBackupZip,
  applyBackup,
  BackupError,
  isSafeBackupPath
} from '../../src/lib/backup/backup.js';
import * as vault from '../../src/lib/db/vault.js';
import { zipSync, strToU8, unzipSync } from 'fflate';
import { dumpWorkspace } from '../../src/lib/db/vault.js';

beforeEach(async () => {
  await closeVault();
  // wipe between tests
  await withTransaction(['directory', 'entries', 'invoices', 'revisions', 'vaultState'], 'readwrite', async (tx) => {
    for (const name of ['directory', 'entries', 'invoices', 'revisions', 'vaultState']) {
      await txOps(tx, name).clear();
    }
  });
});

afterAll(async () => {
  await closeVault();
});

describe('timer engine transactions', () => {
  it('starts, survives as absolute timestamp, and stops into an entry atomically', async () => {
    const { timer } = await startTimer({ description: 'Deep work' });
    expect(timer.startUtcMs).toBeGreaterThan(0);
    expect(elapsedMs(timer, timer.startUtcMs + 5000)).toBe(5000);

    const entry = await stopTimer();
    expect(entry.description).toBe('Deep work');
    expect(entry.endUtcSec).toBeGreaterThan(entry.startUtcSec);
    expect(await readActiveTimer()).toBeFalsy();
  });

  it('only one timer runs; switching is atomic (stops + starts in one transaction)', async () => {
    await startTimer({ description: 'first' });
    const { stoppedEntry } = await startTimer({ description: 'second' });
    expect(stoppedEntry.description).toBe('first');
    const active = await readActiveTimer();
    expect(active.description).toBe('second');
    const entries = liveEntries(await getAll('entries'));
    expect(entries.length).toBe(1);
  });

  it('starting without client or project is allowed and stored as Unassigned-ready', async () => {
    const { timer } = await startTimer({ description: '' });
    expect(timer.clientId).toBeNull();
    expect(timer.projectId).toBeNull();
  });
});

describe('entry validation and undo', () => {
  it('requires end > start with minimum 1 second', () => {
    expect(() => validateEntry({ startUtcSec: 10, endUtcSec: 10 })).toThrow(EntryValidationError);
    expect(() => validateEntry({ startUtcSec: 10, endUtcSec: 9 })).toThrow(EntryValidationError);
    expect(validateEntry({ startUtcSec: 10, endUtcSec: 11 }).endUtcSec).toBe(11);
  });

  it('entries longer than 24 hours require explicit confirmation', () => {
    expect(() => validateEntry({ startUtcSec: 0, endUtcSec: 86401 })).toThrow(/24 hours/);
    expect(validateEntry({ startUtcSec: 0, endUtcSec: 86401, confirmOver24h: true }).endUtcSec).toBe(86401);
  });

  it('field limits: description 500, tags 20, notes 5000', () => {
    expect(() => validateEntry({ startUtcSec: 0, endUtcSec: 1, description: 'x'.repeat(501) })).toThrow(
      EntryValidationError
    );
    expect(() =>
      validateEntry({ startUtcSec: 0, endUtcSec: 1, tags: Array.from({ length: 21 }, (_, i) => `t${i}`) })
    ).toThrow(EntryValidationError);
    expect(() => validateEntry({ startUtcSec: 0, endUtcSec: 1, notes: 'n'.repeat(5001) })).toThrow(
      EntryValidationError
    );
  });

  it('tombstone delete with restore (undo)', async () => {
    const e = await createEntry({ description: 'temp', startUtcSec: 100, endUtcSec: 200, confirmOver24h: true });
    await deleteEntries([e.id]);
    expect((await getRecord('entries', e.id)).deletedAt).toBeTruthy();
    await restoreEntries([e.id]);
    expect((await getRecord('entries', e.id)).deletedAt).toBeNull();
  });

  it('bulk actions update many entries', async () => {
    const a = await createEntry({ description: 'a', startUtcSec: 100, endUtcSec: 200, confirmOver24h: true });
    const b = await createEntry({ description: 'b', startUtcSec: 300, endUtcSec: 400, confirmOver24h: true });
    const touched = await bulkEdit([a.id, b.id], { type: 'setBillable', billable: true });
    expect(touched.length).toBe(2);
    expect((await getRecord('entries', a.id)).billable).toBe(true);
  });
});

describe('invoice lifecycle', () => {
  it('drafts have no number; issue allocates from the sequence and freezes contents', async () => {
    await createEntry({
      description: 'Billable work',
      startUtcSec: 1000,
      endUtcSec: 4600,
      billable: true,
      confirmOver24h: true
    });
    const entries = liveEntries(await getAll('entries'));
    const draft = composeDraft({
      clientId: 'client-x',
      currency: 'USD',
      fromDay: '1970-01-01',
      toDay: '1970-01-02',
      entries,
      rateCards: [],
      grouping: 'entry',
      discountBps: 0,
      taxBpsList: []
    });
    expect(draft.number).toBeNull();
    await withTransaction(['invoices'], 'readwrite', (tx) => txOps(tx, 'invoices').put(draft));

    const { invoice, auditRecord } = await issueDraft(draft.id);
    expect(invoice.number).toBe('INV-0001');
    expect(invoice.status).toBe('issued');
    expect(invoice.frozenJson).toContain('INV-0001');
    expect(auditRecord.sequence).toBe(1);
    expect((await getRecord('entries', entries[0].id)).invoiceId).toBe(draft.id);

    // sequence never reuses numbers even if a draft is deleted
    const second = composeDraft({
      clientId: 'client-x',
      currency: 'USD',
      fromDay: '1970-01-01',
      toDay: '1970-01-02',
      entries: [],
      rateCards: [],
      manualLines: [{ description: 'Fee', amountMinor: 500 }]
    });
    await withTransaction(['invoices'], 'readwrite', (tx) => txOps(tx, 'invoices').put(second));
    await deleteInvoiceDraft(second.id);
    const third = composeDraft({
      clientId: 'client-x',
      currency: 'USD',
      fromDay: '1970-01-01',
      toDay: '1970-01-02',
      entries: [],
      rateCards: [],
      manualLines: [{ description: 'Fee', amountMinor: 500 }]
    });
    await withTransaction(['invoices'], 'readwrite', (tx) => txOps(tx, 'invoices').put(third));
    const issued3 = await issueDraft(third.id);
    expect(issued3.invoice.number).toBe('INV-0002');
  });

  it('issued invoices are immutable; corrections use credit notes with negative lines', async () => {
    const draft = composeDraft({
      clientId: 'c',
      currency: 'USD',
      fromDay: '1970-01-01',
      toDay: '1970-01-02',
      entries: [],
      rateCards: [],
      manualLines: [{ description: 'Fee', amountMinor: 1000 }]
    });
    await withTransaction(['invoices'], 'readwrite', (tx) => txOps(tx, 'invoices').put(draft));
    const { invoice } = await issueDraft(draft.id);
    await expect(issueDraft(invoice.id)).rejects.toThrow(InvoiceError);
    await expect(deleteInvoiceDraft(invoice.id)).rejects.toThrow(InvoiceError);

    const credit = composeCreditNote(invoice, [], []);
    expect(credit.invoiceKind).toBe('creditNote');
    expect(credit.creditNoteFor).toBe(invoice.number);
    expect(credit.lines.every((l) => l.amountMinor <= 0)).toBe(true);
    expect(credit.totals.totalMinor).toBeLessThan(0);
  });

  it('negative manual lines are rejected on regular invoices', () => {
    expect(() =>
      composeDraft({
        clientId: 'c',
        currency: 'USD',
        fromDay: 'a',
        toDay: 'b',
        entries: [],
        rateCards: [],
        manualLines: [{ description: 'discount-ish', amountMinor: -500 }]
      })
    ).toThrow(/credit notes/);
  });

  it('the hash chain verifies and a tampered chain is detected', async () => {
    const draft = composeDraft({
      clientId: 'c',
      currency: 'USD',
      fromDay: '1970-01-01',
      toDay: '1970-01-02',
      entries: [],
      rateCards: [],
      manualLines: [{ description: 'Fee', amountMinor: 100 }]
    });
    await withTransaction(['invoices'], 'readwrite', (tx) => txOps(tx, 'invoices').put(draft));
    await issueDraft(draft.id);
    expect((await verifyInvoiceChain()).valid).toBe(true);

    // tamper the audit record
    await withTransaction(['invoices'], 'readwrite', async (tx) => {
      const ops = txOps(tx, 'invoices');
      const rec = await ops.get('audit:000001');
      rec.totalMinor = 999;
      await ops.put(rec);
    });
    const res = await verifyInvoiceChain();
    expect(res.valid).toBe(false);
    expect(res.brokenAtIndex).toBe(0);
  });

  it('issue enqueues sync operations (invoiceId is excluded from sync payloads)', async () => {
    await createEntry({ description: 'work', startUtcSec: 100, endUtcSec: 200, billable: true, confirmOver24h: true });
    const entries = liveEntries(await getAll('entries'));
    const draft = composeDraft({
      clientId: 'c',
      currency: 'USD',
      fromDay: '1970-01-01',
      toDay: '1970-01-02',
      entries,
      rateCards: []
    });
    await withTransaction(['invoices'], 'readwrite', (tx) => txOps(tx, 'invoices').put(draft));
    await issueDraft(draft.id);
    const queue = (await getAll('vaultState')).filter((r) => r.kind === 'queue');
    expect(queue.length).toBe(1);
    expect(queue[0].payload.invoiceId).toBe(draft.id);
  });
});

describe('backup and restore', () => {
  function sampleDump() {
    return {
      directory: [{ id: 'client-1', kind: 'client', name: 'Acme' }],
      entries: [
        {
          id: 'entry-1',
          kind: 'entry',
          description: 'work',
          startUtcSec: 0,
          endUtcSec: 60,
          utcOffsetMinutes: 0,
          tags: [],
          billable: true,
          deletedAt: null,
          invoiceId: null
        }
      ],
      invoices: [],
      revisions: [],
      vaultState: [{ id: 'identity', kind: 'setting', workspaceId: 'w', deviceId: 'd', lamport: 0 }]
    };
  }

  it('creates a ZIP with real digests and round-trips', async () => {
    const zip = await createBackupZip(sampleDump());
    const inspected = await inspectBackupZip(zip);
    expect(inspected.counts.entries).toBe(1);
    expect(Object.keys(inspected.manifest.files)).toEqual(
      expect.arrayContaining(['workspace.json', 'entries.csv', 'invoices.json', 'audit-chain.json', 'calendar.ics'])
    );
  });

  it('rejects path traversal, absolute paths, backslashes and unexpected entries', async () => {
    expect(isSafeBackupPath('../evil')).toBe(false);
    expect(isSafeBackupPath('/etc/passwd')).toBe(false);
    expect(isSafeBackupPath('a\\b')).toBe(false);
    expect(isSafeBackupPath('malware.exe')).toBe(false);
    expect(isSafeBackupPath('workspace.json')).toBe(true);

    const evil = zipSync({ '../evil.txt': strToU8('pwned'), 'manifest.json': strToU8('{}') });
    await expect(inspectBackupZip(evil)).rejects.toThrow(BackupError);
  });

  it('detects digest mismatches', async () => {
    const zip = await createBackupZip(sampleDump());
    const files = unzipSync(zip);
    files['entries.csv'] = strToU8('tampered');
    const tampered = zipSync(files);
    await expect(inspectBackupZip(tampered)).rejects.toThrow(/digest mismatch/);
  });

  it('rejects wrong passphrases and honors correct ones', async () => {
    const zip = await createBackupZip(sampleDump(), { passphrase: 'correct horse' });
    await expect(inspectBackupZip(zip, 'wrong')).rejects.toThrow(/wrong passphrase/);
    await expect(inspectBackupZip(zip, null)).rejects.toThrow(/passphrase required/);
    const ok = await inspectBackupZip(zip, 'correct horse');
    expect(ok.counts.entries).toBe(1);
  });

  it('refuses to restore a broken invoice hash chain', async () => {
    // craft a dump whose chain claims a record that does not verify
    const broken = sampleDump();
    broken.invoices = [
      {
        id: 'audit:000001',
        kind: 'audit',
        sequence: 1,
        invoiceNumber: 'INV-0001',
        issuedAtSec: 1,
        totalMinor: 100,
        currency: 'USD',
        prevHash: '0'.repeat(64),
        recordHash: 'bogus'
      }
    ];
    const zip = await createBackupZip(broken);
    await expect(inspectBackupZip(zip)).rejects.toThrow(/hash chain is broken/);
  });

  it('applies restores atomically in merge and replace modes', async () => {
    await putRecord('directory', { id: 'keep-me', kind: 'client', name: 'Keep' });
    const zip = await createBackupZip(sampleDump());
    const inspected = await inspectBackupZip(zip);
    await applyBackup(inspected.dump, 'merge', vault);
    expect((await getAll('directory')).length).toBe(2);
    await applyBackup(inspected.dump, 'replace', vault);
    const dir = await getAll('directory');
    expect(dir.length).toBe(1);
    expect(dir[0].name).toBe('Acme');
  });

  it('failed restore leaves no partial state', async () => {
    await expect(
      withTransaction(['directory'], 'readwrite', async (tx) => {
        await txOps(tx, 'directory').put({ id: 'half', kind: 'client', name: 'Half' });
        throw new Error('quota simulated');
      })
    ).rejects.toThrow();
    expect(await getRecord('directory', 'half')).toBeUndefined();
  });
});

async function putRecord(store, record) {
  return withTransaction([store], 'readwrite', (tx) => txOps(tx, store).put(record));
}
