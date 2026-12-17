/**
 * backup.js — workspace ZIP backup/restore (fflate, MIT).
 *
 * Backup contents: workspace JSON, entries CSV, invoices JSON, the audit
 * hash chain, ICS calendar, and a manifest with real SHA-256 digests for
 * every file plus a schema version. Optional passphrase encryption uses
 * WebCrypto AES-GCM with PBKDF2 (a lost passphrase makes that backup
 * unrecoverable — warned in the UI).
 *
 * Restore: rejects absolute paths, '..', backslashes and unexpected
 * entries; verifies every digest and the invoice hash chain (a broken chain
 * refuses the restore); shows a merge-or-replace preview; applies in one
 * IndexedDB transaction. Handles QuotaExceededError without corrupting the
 * workspace.
 */

import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate';
import { writeCsv } from '../csv/csv.js';
import { buildIcs } from '../ics/ics.js';
import { verifyChain } from '../invoice/chain.js';
import {
  deriveKey,
  encryptPayload,
  decryptPayload,
  bytesToBase64,
  base64ToBytes,
  KDF_VERSION,
  SALT_BYTES,
  IV_BYTES
} from '../sync/crypto.js';

export const BACKUP_SCHEMA_VERSION = 1;
export const MAX_RESTORE_FILE_BYTES = 32 * 1024 * 1024;

const ALLOWED_FILES = new Set([
  'manifest.json',
  'workspace.json',
  'entries.csv',
  'invoices.json',
  'audit-chain.json',
  'calendar.ics',
  'encrypted.bin'
]);

export class BackupError extends Error {
  constructor(message, code = 'invalid') {
    super(message);
    this.name = 'BackupError';
    this.code = code;
  }
}

async function sha256Hex(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Build a backup ZIP (optionally passphrase-encrypted).
 * @param {object} dump {directory, entries, invoices, revisions, vaultState}
 */
export async function createBackupZip(dump, { passphrase = null } = {}) {
  const entries = (dump.entries ?? []).filter((e) => e.kind === 'entry');
  const entriesCsv = writeCsv(
    entries.map((e) => [
      new Date(e.startUtcSec * 1000).toISOString(),
      new Date(e.endUtcSec * 1000).toISOString(),
      e.description ?? '',
      e.clientId ?? '',
      e.projectId ?? '',
      (e.tags ?? []).join(';'),
      e.billable ? 'yes' : 'no'
    ]),
    ['start', 'end', 'description', 'clientId', 'projectId', 'tags', 'billable']
  );
  const invoices = (dump.invoices ?? []).filter((i) => i.kind === 'invoice');
  const audit = (dump.invoices ?? []).filter((i) => i.kind === 'audit').sort((a, b) => a.sequence - b.sequence);
  const ics = buildIcs(
    entries.map((e) => ({
      id: e.id,
      startSec: e.startUtcSec,
      endSec: e.endUtcSec,
      description: e.description ?? '',
      dtstampSec: e.startUtcSec
    }))
  );
  const workspaceJson = JSON.stringify(dump, null, 2);
  const invoicesJson = JSON.stringify(invoices, null, 2);
  const chainJson = JSON.stringify(audit, null, 2);

  const files = {
    'workspace.json': strToU8(workspaceJson),
    'entries.csv': strToU8(entriesCsv),
    'invoices.json': strToU8(invoicesJson),
    'audit-chain.json': strToU8(chainJson),
    'calendar.ics': strToU8(ics)
  };

  const digests = {};
  for (const [name, bytes] of Object.entries(files)) {
    digests[name] = await sha256Hex(bytes);
  }

  const manifest = {
    format: 'time-ledger-backup',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    createdAtMs: Date.now(),
    encrypted: Boolean(passphrase),
    files: digests
  };

  if (passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const key = await deriveKey(passphrase, salt);
    // Encrypt the concatenation of all files as one JSON envelope.
    const envelopePayload = JSON.stringify(
      Object.fromEntries(Object.entries(files).map(([k, v]) => [k, bytesToBase64(v)]))
    );
    const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(envelopePayload)
    );
    const blob = {
      kdfVersion: KDF_VERSION,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(ciphertext))
    };
    const encryptedBytes = strToU8(JSON.stringify(blob));
    return zipSync(
      {
        'manifest.json': strToU8(JSON.stringify(manifest, null, 2)),
        'encrypted.bin': encryptedBytes
      },
      { level: 6 }
    );
  }

  return zipSync(
    {
      'manifest.json': strToU8(JSON.stringify(manifest, null, 2)),
      ...files
    },
    { level: 6 }
  );
}

/**
 * Validate a candidate path inside a backup ZIP.
 * Rejects absolute paths, '..', backslashes and unexpected entries.
 */
export function isSafeBackupPath(path) {
  if (typeof path !== 'string' || path.length === 0) return false;
  if (path.includes('\\')) return false;
  if (path.startsWith('/')) return false;
  if (path.split('/').includes('..')) return false;
  return ALLOWED_FILES.has(path);
}

/**
 * Parse and verify a backup ZIP without applying it (restore preview).
 * @param {Uint8Array} zipBytes
 * @param {string|null} passphrase
 */
export async function inspectBackupZip(zipBytes, passphrase = null) {
  let files;
  try {
    files = unzipSync(zipBytes);
  } catch (e) {
    throw new BackupError(`not a readable ZIP: ${e?.message ?? e}`, 'zip');
  }
  for (const name of Object.keys(files)) {
    if (!isSafeBackupPath(name)) {
      throw new BackupError(`unsafe or unexpected entry in backup: ${name}`, 'path');
    }
  }
  const manifestRaw = files['manifest.json'];
  if (!manifestRaw) throw new BackupError('manifest.json missing', 'manifest');
  const manifest = JSON.parse(strFromU8(manifestRaw));
  if (manifest.format !== 'time-ledger-backup') throw new BackupError('unknown backup format', 'manifest');
  if (manifest.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new BackupError(`unsupported schema version ${manifest.schemaVersion}`, 'manifest');
  }

  if (manifest.encrypted) {
    if (!passphrase) throw new BackupError('backup is encrypted — passphrase required', 'passphrase');
    const blobRaw = files['encrypted.bin'];
    if (!blobRaw) throw new BackupError('encrypted.bin missing', 'manifest');
    const blob = JSON.parse(strFromU8(blobRaw));
    const key = await deriveKey(passphrase, base64ToBytes(blob.salt));
    let envelopePayload;
    try {
      const plaintext = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: base64ToBytes(blob.iv) },
        key,
        base64ToBytes(blob.ciphertext)
      );
      envelopePayload = JSON.parse(new TextDecoder().decode(plaintext));
    } catch {
      throw new BackupError('wrong passphrase — the backup is unrecoverable without it', 'passphrase');
    }
    for (const [name, b64] of Object.entries(envelopePayload)) {
      files[name] = base64ToBytes(b64);
    }
    delete files['encrypted.bin'];
  }

  // Verify every digest.
  for (const [name, expected] of Object.entries(manifest.files ?? {})) {
    const bytes = files[name];
    if (!bytes) throw new BackupError(`missing file ${name}`, 'digest');
    const actual = await sha256Hex(bytes);
    if (actual !== expected) throw new BackupError(`digest mismatch for ${name}`, 'digest');
  }

  const dump = JSON.parse(strFromU8(files['workspace.json']));
  const chain = JSON.parse(strFromU8(files['audit-chain.json'] ?? '[]'));
  const chainRes = await verifyChain(chain);
  if (!chainRes.valid) {
    throw new BackupError(
      `invoice hash chain is broken at record ${chainRes.brokenAtIndex} — restore refused`,
      'chain'
    );
  }

  return {
    manifest,
    dump,
    chain,
    counts: {
      entries: (dump.entries ?? []).filter((e) => e.kind === 'entry').length,
      directory: (dump.directory ?? []).length,
      invoices: (dump.invoices ?? []).filter((i) => i.kind === 'invoice').length
    }
  };
}

/**
 * Apply a verified backup in ONE transaction: 'merge' overwrites matching ids
 * and adds new ones; 'replace' clears the five stores first.
 */
export async function applyBackup(dump, mode, vault) {
  const { withTransaction, txOps, STORE_NAMES } = vault;
  try {
    await withTransaction(STORE_NAMES, 'readwrite', async (tx) => {
      for (const storeName of STORE_NAMES) {
        const ops = txOps(tx, storeName);
        if (mode === 'replace') await ops.clear();
        for (const record of dump[storeName] ?? []) {
          await ops.put(record);
        }
      }
    });
    return { ok: true };
  } catch (e) {
    if (e?.name === 'QuotaExceededError' || String(e?.message ?? '').includes('quota')) {
      throw new BackupError('storage quota exceeded — workspace unchanged (transaction rolled back)', 'quota');
    }
    throw e;
  }
}
