<script>
  /**
   * ExportScreen.svelte — CSV / JSON / ICS export, CSV import with preview,
   * and backup ZIP create/restore. Format honesty: no XLSX, ODS or
   * app-generated PDF in version 1.0.0.
   */
  import {
    data,
    dumpWorkspace,
    toast,
    reload
  } from '$lib/stores/state.svelte.js';
  import {
    entriesToCsv,
    entriesToIcs,
    workspaceToJson,
    parseEntriesCsv,
    downloadText,
    IMPORT_LIMIT_BYTES
  } from '$lib/services/exporter.js';
  import { createBackupZip, inspectBackupZip, applyBackup, BackupError } from '$lib/backup/backup.js';
  import * as vault from '$lib/db/vault.js';
  import { createEntry } from '$lib/services/entries.js';
  import { saveDirectoryRecord } from '$lib/services/directory.js';

  let importPreview = $state(null);
  let importText = $state('');
  let backupPass = $state('');
  let backupPassConfirm = $state('');
  let restorePreview = $state(null);
  let restoreFile = $state(null);
  let restorePass = $state('');
  let restoreMode = $state('merge');

  async function exportCsv() {
    downloadText(entriesToCsv(data.entries), 'time-ledger-entries.csv', 'text/csv');
    toast('Entries CSV exported (RFC 4180, injection-protected)', 'success');
  }

  async function exportJson() {
    const dump = await dumpWorkspace();
    downloadText(workspaceToJson(dump), 'time-ledger-workspace.json', 'application/json');
    toast('Workspace JSON exported', 'success');
  }

  function exportIcs() {
    downloadText(entriesToIcs(data.entries), 'time-ledger-calendar.ics', 'text/calendar');
    toast('Calendar ICS exported (RFC 5545)', 'success');
  }

  function onImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > IMPORT_LIMIT_BYTES) {
      toast(`Import exceeds the ${IMPORT_LIMIT_BYTES / 1024 / 1024} MB limit`, 'warn');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      importText = String(reader.result ?? '');
      try {
        importPreview = parseEntriesCsv(importText);
      } catch (err) {
        toast(String(err?.message ?? err), 'warn');
      }
    };
    reader.readAsText(file);
  }

  async function applyImport() {
    if (!importPreview) return;
    let created = 0;
    for (const row of importPreview.rows) {
      let clientId = null;
      let projectId = null;
      if (row.clientName) {
        const existing = data.directory.find((d) => d.kind === 'client' && d.name === row.clientName && !d.deletedAt);
        clientId = existing?.id ?? (await saveDirectoryRecord('client', { name: row.clientName, currency: 'USD' })).id;
      }
      if (row.projectName) {
        const existing = data.directory.find((d) => d.kind === 'project' && d.name === row.projectName && !d.deletedAt);
        projectId = existing?.id ?? (await saveDirectoryRecord('project', { name: row.projectName, clientId })).id;
      }
      await createEntry({
        description: row.description,
        startUtcSec: row.startUtcSec,
        endUtcSec: row.endUtcSec,
        clientId,
        projectId,
        tags: row.tags,
        billable: row.billable,
        confirmOver24h: true
      });
      created += 1;
    }
    await reload();
    importPreview = null;
    toast(`Imported ${created} entries (overlaps were reported, not rejected)`, 'success');
  }

  async function createBackup() {
    if (backupPass && backupPass !== backupPassConfirm) {
      toast('Passphrases do not match', 'warn');
      return;
    }
    if (backupPass && !confirm('WARNING: a lost passphrase makes this backup UNRECOVERABLE. Continue?')) return;
    try {
      const dump = await dumpWorkspace();
      const zip = await createBackupZip(dump, { passphrase: backupPass || null });
      downloadText(new Blob([zip], { type: 'application/zip' }), `time-ledger-backup-${Date.now()}.zip`, 'application/zip');
      toast(`Backup ZIP created (${zip.length} bytes) with real SHA-256 manifest`, 'success');
    } catch (e) {
      toast(String(e?.message ?? e), 'warn');
    }
  }

  function onRestoreFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    restoreFile = file;
    restorePreview = null;
    previewRestore();
  }

  async function previewRestore() {
    if (!restoreFile) return;
    try {
      const buf = new Uint8Array(await restoreFile.arrayBuffer());
      restorePreview = await inspectBackupZip(buf, restorePass || null);
      toast('Backup verified — digests and hash chain OK', 'success');
    } catch (err) {
      restorePreview = null;
      toast(err instanceof BackupError ? err.message : String(err?.message ?? err), 'warn');
    }
  }

  async function doRestore() {
    if (!restoreFile || !restorePreview) return;
    if (!confirm(`Apply restore in ${restoreMode.toUpperCase()} mode? This runs in a single transaction.`)) return;
    try {
      const buf = new Uint8Array(await restoreFile.arrayBuffer());
      const verified = await inspectBackupZip(buf, restorePass || null);
      await applyBackup(verified.dump, restoreMode, vault);
      await reload();
      toast('Restore complete', 'success');
      restorePreview = null;
      restoreFile = null;
    } catch (err) {
      toast(err instanceof BackupError ? err.message : String(err?.message ?? err), 'warn');
    }
  }
</script>

<div class="col" style="gap: 0.9rem">
  <div class="panel">
    <h3>Export</h3>
    <div class="row">
      <button class="primary" onclick={exportCsv}>Entries CSV</button>
      <button onclick={exportJson}>Workspace JSON</button>
      <button onclick={exportIcs}>Calendar ICS</button>
    </div>
    <p class="tiny muted">
      CSV is RFC 4180 with injection protection: text cells beginning with =, +, -, @, tab or CR are prefixed
      with a single quote (this affects literal negative numbers too). ICS is RFC 5545 with 75-octet folding.
      Invoices export CSV/JSON and a printable HTML view from the Invoices screen. No XLSX, ODS or
      app-generated PDF — invoices are printed or saved as PDF through the browser or system print dialog.
      No import from or export to other time-tracking, accounting or payroll products in version 1.0.0.
    </p>
  </div>

  <div class="panel">
    <h3>Import CSV time entries</h3>
    <input type="file" accept=".csv,text/csv" onchange={onImportFile} aria-label="Import CSV" />
    <p class="tiny muted">Columns: start, end (ISO 8601 with explicit offset), description, client, project, tags, billable. 10 MB limit. Overlaps are reported, not rejected.</p>
    {#if importPreview}
      <div class="panel clean">
        <strong>Preview:</strong>
        {importPreview.rows.length} valid rows, {importPreview.skipped} skipped, {importPreview.errors.length} errors,
        {importPreview.overlaps.length} overlapping pairs.
        {#if importPreview.errors.length > 0}
          <ul class="tiny">
            {#each importPreview.errors.slice(0, 8) as err (err.row + err.message)}
              <li>Row {err.row}: {err.message}</li>
            {/each}
          </ul>
        {/if}
        {#if importPreview.overlaps.length > 0}
          <div class="tiny warn" style="color: var(--warn)">
            Overlapping row pairs: {importPreview.overlaps.slice(0, 8).map((p) => p.join('↔')).join(', ')}
          </div>
        {/if}
        <div class="row" style="margin-top: 0.5rem">
          <button class="primary" onclick={applyImport}>Import {importPreview.rows.length} rows</button>
          <button class="ghost" onclick={() => (importPreview = null)}>Cancel</button>
        </div>
      </div>
    {/if}
  </div>

  <div class="panel">
    <h3>Backup ZIP</h3>
    <div class="grid-2">
      <div>
        <label for="bk-p">Passphrase (optional — encryption uses AES-256-GCM + PBKDF2)</label>
        <input id="bk-p" type="password" bind:value={backupPass} />
      </div>
      <div>
        <label for="bk-p2">Confirm passphrase</label>
        <input id="bk-p2" type="password" bind:value={backupPassConfirm} />
      </div>
    </div>
    {#if backupPass}
      <div class="sim-banner" style="color: var(--danger); border-color: var(--danger)">
        A lost passphrase makes this backup unrecoverable. The app cannot recover it.
      </div>
    {/if}
    <button class="primary" onclick={createBackup}>Create backup ZIP</button>
    <p class="tiny muted">
      Contents: workspace JSON, entries CSV, invoices JSON, audit hash chain, ICS calendar, and a manifest with
      real SHA-256 digests for every file plus a schema version.
    </p>
  </div>

  <div class="panel">
    <h3>Restore backup</h3>
    <input type="file" accept=".zip" onchange={onRestoreFile} aria-label="Restore ZIP" />
    <div class="row" style="margin-top: 0.5rem">
      <input type="password" placeholder="Passphrase (if encrypted)" bind:value={restorePass} aria-label="Restore passphrase" />
      <button onclick={previewRestore}>Verify & preview</button>
    </div>
    {#if restorePreview}
      <div class="panel clean">
        <strong>Restore preview:</strong>
        {restorePreview.counts.entries} entries, {restorePreview.counts.directory} directory records,
        {restorePreview.counts.invoices} invoices. Digests verified. Invoice hash chain verified.
        <div class="row" style="margin-top: 0.5rem">
          <label class="row tiny" style="gap: 0.3em">
            <input type="radio" bind:group={restoreMode} value="merge" /> Merge (overwrite matching ids)
          </label>
          <label class="row tiny" style="gap: 0.3em">
            <input type="radio" bind:group={restoreMode} value="replace" /> Replace workspace
          </label>
          <button class="primary" onclick={doRestore}>Apply restore</button>
        </div>
      </div>
    {/if}
    <p class="tiny muted">
      Restore rejects absolute paths, "..", backslashes and unexpected entries; verifies every digest and the
      invoice hash chain (a broken chain refuses the restore); and applies atomically in one IndexedDB
      transaction. QuotaExceededError rolls back without corrupting the workspace.
    </p>
  </div>
</div>
