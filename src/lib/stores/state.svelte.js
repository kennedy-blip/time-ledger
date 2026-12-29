/**
 * state.svelte.js — reactive application state (Svelte 5 runes).
 *
 * Workspace data lives only in the IndexedDB vault; this module holds the
 * in-memory mirror loaded from it. No localStorage is used for workspace
 * data. UI preferences (theme, role, frame mode, motion) are typed settings
 * stored in vaultState (kind: "setting").
 */

import {
  openVault,
  txOps,
  withTransaction,
  dumpWorkspace,
  deleteVault,
  closeVault,
  STORE_NAMES,
  listStoreNames
} from '../db/vault.js';
import {
  createEntry,
  updateEntry,
  deleteEntries,
  restoreEntries,
  duplicateEntries,
  splitEntry,
  bulkEdit,
  liveEntries,
  validateEntry
} from '../services/entries.js';
import { startTimer, stopTimer, readActiveTimer, elapsedMs } from '../services/timerEngine.js';
import {
  saveDirectoryRecord,
  deleteDirectoryRecord,
  byKind,
  resolveRate,
  currencyExponent,
  CURRENCIES
} from '../services/directory.js';
import { composeDraft, issueDraft, composeCreditNote, verifyInvoiceChain } from '../services/invoices.js';
import { findOverlaps, findInvalid, findGaps, proposeTrimFix } from '../time/overlap.js';
import { applyTrimFix } from '../services/entries.js';
import { ClockSanityMonitor } from '../clock/clock.js';
import { formatDuration } from '../time/duration.js';
import { uuidv4 } from '../services/ids.js';

// ---------------------------------------------------------------- UI state

export const ui = $state({
  booted: false,
  bootError: null,
  drawer: null, // 'timesheet' | 'directory' | 'invoices' | 'rounding' | 'audit' | 'focus' | 'export' | 'sync' | 'settings' | 'admin' | 'apk'
  role: 'standard', // 'standard' | 'pro' | 'admin' (local presentation roles)
  preset: 'guided',
  theme: 'dark-obsidian',
  frame: 'desktop', // 'desktop' | 'mobile'
  motionIntensity: 100,
  shaderIntensity: 70,
  reducedMotion: false,
  weekStart: 1, // 0 = Sunday, 1 = Monday
  targetHours: 40,
  toasts: [],
  paletteOpen: false,
  shortcutsOpen: false,
  focusPinned: false,
  nowMs: Date.now(),
  hardwareReport: null,
  probing: false,
  apkManifest: null,
  parityReport: null,
  sourceAudit: null,
  diagnostics: [],
  lastTimings: {}
});

// --------------------------------------------------------------- data state

export const data = $state({
  entries: [],
  directory: [],
  invoices: [],
  audit: [],
  queue: [],
  activeTimer: null,
  settings: {},
  searchQuery: '',
  searchResults: null,
  weekAnchorDayIndex: null
});

export const clockMonitor = new ClockSanityMonitor({
  onEvent: (e) => {
    ui.diagnostics.push({ type: 'clock', ...e, at: Date.now() });
  }
});

// ---------------------------------------------------------------- utilities

export function toast(message, kind = 'info', ms = 4200) {
  const id = uuidv4();
  ui.toasts.push({ id, message, kind });
  setTimeout(() => {
    const i = ui.toasts.findIndex((t) => t.id === id);
    if (i >= 0) ui.toasts.splice(i, 1);
  }, ms);
}

export function elapsed(timer = data.activeTimer, now = ui.nowMs) {
  return elapsedMs(timer, now);
}

// ------------------------------------------------------------------- boot

export async function boot() {
  try {
    await openVault();
    await ensureSettings();
    await reload();
    ui.booted = true;
    clockMonitor.start();
  } catch (e) {
    ui.bootError = String(e?.message ?? e);
  }
}

async function ensureSettings() {
  await withTransaction(['vaultState'], 'readwrite', async (tx) => {
    const vs = txOps(tx, 'vaultState');
    let identity = await vs.get('identity');
    if (!identity) {
      identity = { id: 'identity', kind: 'setting', workspaceId: uuidv4(), deviceId: uuidv4(), lamport: 0 };
      await vs.put(identity);
    }
    const defaults = {
      theme: 'dark-obsidian',
      role: 'standard',
      frame: 'desktop',
      weekStart: 1,
      targetHours: 40,
      motionIntensity: 100,
      shaderIntensity: 70
    };
    for (const [key, value] of Object.entries(defaults)) {
      const id = `setting:${key}`;
      const existing = await vs.get(id);
      if (!existing) await vs.put({ id, kind: 'setting', key, value });
    }
  });
  await applySettings();
}

export async function applySettings() {
  const all = await withTransaction(['vaultState'], 'readonly', (tx) => txOps(tx, 'vaultState').getAll());
  for (const record of all) {
    if (record.kind === 'setting' && record.key) {
      data.settings[record.key] = record.value;
    }
  }
  ui.theme = data.settings.theme ?? 'dark-obsidian';
  ui.role = data.settings.role ?? 'standard';
  ui.frame = data.settings.frame ?? 'desktop';
  ui.weekStart = Number(data.settings.weekStart ?? 1);
  ui.targetHours = Number(data.settings.targetHours ?? 40);
  ui.motionIntensity = Number(data.settings.motionIntensity ?? 100);
  ui.shaderIntensity = Number(data.settings.shaderIntensity ?? 70);
}

export async function saveSetting(key, value) {
  await withTransaction(['vaultState'], 'readwrite', async (tx) => {
    await txOps(tx, 'vaultState').put({ id: `setting:${key}`, kind: 'setting', key, value });
  });
  data.settings[key] = value;
}

// ------------------------------------------------------------------- reload

export async function reload() {
  const start = performance.now();
  const [entries, directory, invoices, vaultState] = await Promise.all([
    withTransaction(['entries'], 'readonly', (tx) => txOps(tx, 'entries').getAll()),
    withTransaction(['directory'], 'readonly', (tx) => txOps(tx, 'directory').getAll()),
    withTransaction(['invoices'], 'readonly', (tx) => txOps(tx, 'invoices').getAll()),
    withTransaction(['vaultState'], 'readonly', (tx) => txOps(tx, 'vaultState').getAll())
  ]);
  data.entries = entries;
  data.directory = directory;
  data.invoices = invoices.filter((i) => i.kind === 'invoice');
  data.audit = invoices.filter((i) => i.kind === 'audit').sort((a, b) => a.sequence - b.sequence);
  data.queue = vaultState.filter((v) => v.kind === 'queue');
  data.activeTimer = vaultState.find((v) => v.kind === 'activeTimer') ?? null;
  ui.lastTimings.reloadMs = Math.round(performance.now() - start);
}

// ------------------------------------------------------------------- timer

export async function startNewTimer(description, clientId, projectId) {
  const result = await startTimer({ description, clientId, projectId });
  if (result.stoppedEntry) toast('Previous timer stopped and logged', 'info');
  await reload();
  return result;
}

export async function stopCurrentTimer() {
  const entry = await stopTimer();
  await reload();
  if (entry) toast('Timer logged as entry', 'success');
  return entry;
}

// ------------------------------------------------------------------ entries

export async function addManualEntry(raw) {
  const record = await createEntry(raw);
  await reload();
  toast('Entry added', 'success');
  return record;
}

export async function editEntry(id, patch) {
  const record = await updateEntry(id, patch);
  await reload();
  toast('Entry updated', 'success');
  return record;
}

export async function removeEntries(ids) {
  const res = await deleteEntries(ids);
  await reload();
  toast(`${res.deleted} entr${res.deleted === 1 ? 'y' : 'ies'} deleted`, 'info', 8000);
  return res;
}

export async function undoDelete(ids) {
  const res = await restoreEntries(ids);
  await reload();
  toast(`${res.restored} restored`, 'success');
  return res;
}

export async function duplicateEntryList(ids) {
  const created = await duplicateEntries(ids);
  await reload();
  toast(`${created.length} duplicated`, 'success');
  return created;
}

export async function splitEntryAt(id, atUtcSec) {
  const res = await splitEntry(id, atUtcSec);
  await reload();
  toast(`Entry split — ${formatDuration(res.firstSeconds)} + ${formatDuration(res.secondSeconds)}`, 'success');
  return res;
}

export async function bulkEditEntries(ids, action) {
  const touched = await bulkEdit(ids, action);
  await reload();
  toast(`${touched.length} updated`, 'success');
  return touched;
}

// ---------------------------------------------------------------- directory

export async function saveDirectory(kind, fields, id = null) {
  const record = await saveDirectoryRecord(kind, fields, id);
  await reload();
  toast('Saved', 'success');
  return record;
}

export async function removeDirectory(id) {
  await deleteDirectoryRecord(id);
  await reload();
  toast('Deleted', 'info');
}

// ----------------------------------------------------------------- invoices

export async function createDraft(params) {
  const rateCards = data.directory;
  const draft = composeDraft({ ...params, rateCards });
  await withTransaction(['invoices'], 'readwrite', async (tx) => {
    await txOps(tx, 'invoices').put(draft);
  });
  await reload();
  // screen-level toast covers this; the service layer stays silent
  return draft;
}

export async function issueDraftInvoice(draftId) {
  const res = await issueDraft(draftId);
  await reload();
  // screen-level toast reports the number; no duplicate here
  return res;
}

export async function createCreditNote(issuedInvoice, extraLines = []) {
  const draft = composeCreditNote(issuedInvoice, data.entries, data.directory, extraLines);
  await withTransaction(['invoices'], 'readwrite', async (tx) => {
    await txOps(tx, 'invoices').put(draft);
  });
  await reload();
  toast('Credit note draft created', 'success');
  return draft;
}

export async function checkChain() {
  return verifyInvoiceChain();
}

// -------------------------------------------------------------------- audit

export function computedAudit() {
  const live = liveEntries(data.entries);
  const overlaps = findOverlaps(live);
  const invalid = findInvalid(data.entries.filter((e) => e.kind === 'entry'));
  return { overlaps, invalid };
}

export function computedGaps(windowStartSec, windowEndSec, thresholdMinutes) {
  const live = liveEntries(data.entries);
  return findGaps(live, windowStartSec, windowEndSec, Math.floor(Number(thresholdMinutes)) * 60);
}

export async function applyAuditTrim(entryId, newStartSec) {
  const res = await applyTrimFix(entryId, newStartSec);
  await reload();
  toast('Trim applied (reversible via revisions)', 'success');
  return res;
}

export function proposeFix(pair) {
  return proposeTrimFix(pair);
}

// ------------------------------------------------------------------- misc

export function rateFor(entry) {
  return resolveRate(entry, data.directory);
}

export function currentOffsetMinutes() {
  const d = new Date(ui.nowMs);
  return -d.getTimezoneOffset();
}

export {
  STORE_NAMES,
  listStoreNames,
  dumpWorkspace,
  deleteVault,
  closeVault,
  currencyExponent,
  CURRENCIES,
  byKind,
  validateEntry,
  liveEntries
};

// 1-second tick for elapsed time display.
if (typeof setInterval === 'function') {
  setInterval(() => {
    ui.nowMs = Date.now();
  }, 1000);
}
