/**
 * vault.js — the TIME-LEDGER workspace vault: exactly ONE IndexedDB database
 * with exactly FIVE object stores:
 *
 *   directory  — clients, projects, rate cards, tags (kind field)
 *   entries    — time entries (kind: "entry")
 *   invoices   — invoices (kind: "invoice"), counters (kind: "sequence"),
 *                hash-chain audit records (kind: "audit")
 *   revisions  — CRDT operation records (kind: "op") for undo/redo and sync
 *   vaultState — typed settings, active timer, diagnostics, sync queue
 *
 * No sixth store. No second database. No localStorage for workspace data.
 * Schema upgrades are explicit and tested (see tests/integration/vault.test.js).
 */

export const DB_NAME = 'time-ledger-vault';
export const DB_VERSION = 1;
export const STORE_NAMES = ['directory', 'entries', 'invoices', 'revisions', 'vaultState'];

/**
 * @typedef {IDBDatabase} VaultDb
 */

/** @type {Promise<VaultDb>|null} */
let dbPromise = null;

/**
 * Open (and migrate) the vault. createObjectStore only runs inside
 * onupgradeneeded; upgrades are explicit and never add a sixth store.
 * @param {IDBFactory} factory
 * @returns {Promise<IDBDatabase>}
 */
export function openVault(factory = indexedDB) {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = factory.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      migrate(db, req.transaction);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
    req.onblocked = () => reject(new Error('vault open blocked by another connection'));
  });
  return dbPromise;
}

/**
 * Explicit schema migration. v1 creates the five stores and their indexes.
 * Never creates a sixth store.
 * @param {IDBDatabase} db
 * @param {IDBTransaction|null} upgradeTx
 */
export function migrate(db, upgradeTx = null) {
  if (!db.objectStoreNames.contains('directory')) {
    const directory = db.createObjectStore('directory', { keyPath: 'id' });
    directory.createIndex('kind', 'kind', { unique: false });
    directory.createIndex('kind,clientId', ['kind', 'clientId'], { unique: false });
  }
  if (!db.objectStoreNames.contains('entries')) {
    const entries = db.createObjectStore('entries', { keyPath: 'id' });
    entries.createIndex('startUtcSec', 'startUtcSec', { unique: false });
    entries.createIndex('projectId', 'projectId', { unique: false });
    entries.createIndex('invoiceId', 'invoiceId', { unique: false });
    entries.createIndex('kind', 'kind', { unique: false });
  }
  if (!db.objectStoreNames.contains('invoices')) {
    const invoices = db.createObjectStore('invoices', { keyPath: 'id' });
    invoices.createIndex('kind', 'kind', { unique: false });
    invoices.createIndex('number', 'number', { unique: false });
  }
  if (!db.objectStoreNames.contains('revisions')) {
    const revisions = db.createObjectStore('revisions', { keyPath: 'operationId' });
    revisions.createIndex('lamport', 'lamport', { unique: false });
  }
  if (!db.objectStoreNames.contains('vaultState')) {
    const vaultState = db.createObjectStore('vaultState', { keyPath: 'id' });
    vaultState.createIndex('kind', 'kind', { unique: false });
    vaultState.createIndex('nextAttemptAt', 'nextAttemptAt', { unique: false });
  }
}

/** Close the cached connection (used by tests and vault reset). */
export async function closeVault() {
  if (dbPromise) {
    const db = await dbPromise;
    db.close();
    dbPromise = null;
  }
}

/**
 * Run fn inside one transaction spanning the given stores. The transaction
 * auto-commits when fn's returned promise settles (or synchronously).
 * @template T
 * @param {string[]} storeNames
 * @param {'readonly'|'readwrite'} mode
 * @param {(tx: IDBTransaction) => Promise<T>|T} fn
 * @returns {Promise<T>}
 */
export async function withTransaction(storeNames, mode, fn, factory = indexedDB) {
  const db = await openVault(factory);
  return new Promise((resolve, reject) => {
    let tx;
    try {
      tx = db.transaction(storeNames, mode);
    } catch (e) {
      reject(e);
      return;
    }
    let result;
    let settled = false;
    tx.oncomplete = () => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };
    tx.onerror = () => {
      if (!settled) {
        settled = true;
        reject(tx.error ?? new Error('transaction failed'));
      }
    };
    tx.onabort = () => {
      if (!settled) {
        settled = true;
        reject(tx.error ?? new Error('transaction aborted'));
      }
    };
    Promise.resolve(fn(tx))
      .then((value) => {
        result = value;
        // If fn made no requests after settling, the tx commits on its own.
      })
      .catch((err) => {
        if (!settled) {
          settled = true;
          try {
            tx.abort();
          } catch {
            /* already aborting */
          }
          reject(err);
        }
      });
  });
}

/** promisify an IDBRequest */
export function req(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Low-level record operations bound to a transaction.
 */
export function txOps(tx, storeName) {
  const store = tx.objectStore(storeName);
  return {
    get: (id) => req(store.get(id)),
    getAll: () => req(store.getAll()),
    getAllByIndex: (indexName, query) => req(store.index(indexName).getAll(query)),
    put: (record) => req(store.put(record)),
    delete: (id) => req(store.delete(id)),
    count: () => req(store.count()),
    clear: () => req(store.clear())
  };
}

/**
 * Read-only helpers outside a transaction (each opens its own).
 */
export async function getAll(storeName, factory = indexedDB) {
  return withTransaction([storeName], 'readonly', (tx) => txOps(tx, storeName).getAll(), factory);
}

export async function getRecord(storeName, id, factory = indexedDB) {
  return withTransaction([storeName], 'readonly', (tx) => txOps(tx, storeName).get(id), factory);
}

export async function putRecord(storeName, record, factory = indexedDB) {
  return withTransaction([storeName], 'readwrite', (tx) => txOps(tx, storeName).put(record), factory);
}

export async function deleteRecord(storeName, id, factory = indexedDB) {
  return withTransaction([storeName], 'readwrite', (tx) => txOps(tx, storeName).delete(id), factory);
}

/**
 * Count object stores — used by the Admin Inspector and the five-store test.
 */
export async function listStoreNames(factory = indexedDB) {
  const db = await openVault(factory);
  return [...db.objectStoreNames].sort();
}

/**
 * Delete the entire database (Vault Reset). Requires explicit user action.
 */
export async function deleteVault(factory = indexedDB) {
  await closeVault();
  return new Promise((resolve, reject) => {
    const r = factory.deleteDatabase(DB_NAME);
    r.onsuccess = () => resolve(true);
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(new Error('delete blocked'));
  });
}

/**
 * Full dump of the workspace (used by backup and workspace JSON export).
 */
export async function dumpWorkspace(factory = indexedDB) {
  return withTransaction(
    STORE_NAMES,
    'readonly',
    async (tx) => {
      const out = {};
      for (const name of STORE_NAMES) out[name] = await txOps(tx, name).getAll();
      return out;
    },
    factory
  );
}
