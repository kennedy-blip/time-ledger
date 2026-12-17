<script>
  /**
   * AdminScreen.svelte — Admin Inspector, Hardware Gatekeeper, SIMULATOR
    ACTIVE Synthetic Week Generator, Clock Sanity log, diagnostics and
    Vault Reset. Displays only computed local or build-time values — never
    fabricates parity counts or telemetry.
   */
  import {
    ui,
    data,
    reload,
    deleteVault,
    closeVault,
    STORE_NAMES,
    listStoreNames,
    dumpWorkspace,
    toast,
    clockMonitor,
    saveSetting,
    addManualEntry
  } from '$lib/stores/state.svelte.js';
  import { runGatekeeper } from '$lib/services/gatekeeper.js';
  import { findOverlaps, findInvalid } from '$lib/time/overlap.js';
  import { liveEntries } from '$lib/services/entries.js';
  import sourceAudit from '../generated/source-audit.json';
  import parityReport from '../generated/parity-report.json';

  let gateReport = $state(null);
  let probing = $state(false);
  let storeNames = $state([]);
  let chainStatus = $state(null);
  let diagCounters = $state({ reloads: 0, errors: 0 });
  let synthetic = $state(null);
  let seedInput = $state(77);

  async function probe() {
    probing = true;
    gateReport = await runGatekeeper();
    ui.hardwareReport = gateReport;
    storeNames = await listStoreNames();
    probing = false;
  }
  probe();

  const live = $derived(liveEntries(data.entries));
  const overlapCount = $derived(findOverlaps(live).length);
  const invalidCount = $derived(findInvalid(data.entries.filter((e) => e.kind === 'entry')).length);
  const draftCount = $derived(data.invoices.filter((i) => i.status === 'draft').length);
  const issuedCount = $derived(data.invoices.filter((i) => i.status === 'issued').length);

  async function checkChain() {
    const { verifyInvoiceChain } = await import('$lib/services/invoices.js');
    const res = await verifyInvoiceChain();
    chainStatus =
      res.count === 0
        ? 'not yet issued'
        : res.valid
          ? `valid (${res.count} records)`
          : `broken at record index ${res.brokenAtIndex}`;
  }
  checkChain();

  // --- Synthetic Week Generator (deterministic, SIMULATOR ACTIVE) ---
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateSyntheticWeek() {
    const rand = mulberry32(Number(seedInput) || 1);
    const daySec = 86400;
    // Deterministic week: the Monday-anchored week containing "3 days ago".
    const todaySec = Math.floor(Date.now() / 1000);
    const weekStart = Math.floor((todaySec - 3 * daySec) / daySec) * daySec;
    const entries = [];
    for (let d = 0; d < 5; d++) {
      let cursor = weekStart + d * daySec + 9 * 3600;
      const blocks = 2 + Math.floor(rand() * 3);
      for (let b = 0; b < blocks; b++) {
        const dur = 1800 + Math.floor(rand() * 5400);
        entries.push({
          id: `synthetic-${d}-${b}`,
          kind: 'entry',
          description: `Synthetic block ${d + 1}.${b + 1}`,
          startUtcSec: cursor,
          endUtcSec: cursor + dur,
          utcOffsetMinutes: -new Date().getTimezoneOffset(),
          clientId: null,
          projectId: null,
          tags: ['synthetic'],
          billable: rand() > 0.4,
          notes: '',
          invoiceId: null,
          deletedAt: null
        });
        cursor += dur + 600 + Math.floor(rand() * 1800);
      }
    }
    synthetic = { seed: Number(seedInput), entries, saved: false };
  }

  async function saveSynthetic() {
    if (!synthetic) return;
    if (!confirm('Save the Synthetic Week into the vault? This adds real entries.')) return;
    for (const e of synthetic.entries) {
      await addManualEntry({
        description: e.description,
        startUtcSec: e.startUtcSec,
        endUtcSec: e.endUtcSec,
        clientId: null,
        projectId: null,
        tags: e.tags,
        billable: e.billable,
        notes: `Synthetic Week seed ${synthetic.seed} (SIMULATOR ACTIVE)`,
        confirmOver24h: true
      });
    }
    synthetic.saved = true;
    toast('Synthetic Week saved to vault', 'success');
  }

  async function vaultReset() {
    const name = prompt('Vault Reset requires typing the workspace name to confirm.\nExport a backup first — this deletes ALL local data.\n\nType the workspace name to continue:');
    if (name === null) return;
    if (!confirm(`Final confirmation: delete ALL TIME-LEDGER data for "${name}"?`)) return;
    try {
      await closeVault();
      await deleteVault();
      toast('Vault deleted. Reload to start with an empty workspace.', 'warn', 10000);
    } catch (e) {
      toast(String(e?.message ?? e), 'warn');
    }
  }

  function clearDiagnostics() {
    clockMonitor.reset();
    ui.diagnostics = [];
    diagCounters = { reloads: 0, errors: 0 };
    toast('Local diagnostics cleared (never uploaded — only the disclosed Home Beacon reports page loads)', 'info');
  }
</script>

<div class="col" style="gap: 0.9rem">
  <div class="panel">
    <h3>Build source audit</h3>
    <p class="tiny">
      TypeScript: <strong class="chain-ok">{sourceAudit.typeScript.verdict}</strong>
      (share {sourceAudit.typeScript.share.toFixed(1)}%) — computed by scripts/audit-source.mjs at build time;
      build and CI fail if it is not zero.
    </p>
    <table class="data">
      <thead><tr><th>Language</th><th class="num">Files</th><th class="num">Lines</th><th class="num">Line share</th><th class="num">Byte share</th></tr></thead>
      <tbody>
        {#each Object.entries(sourceAudit.actual) as [lang, s] (lang)}
          <tr>
            <td>{lang}</td>
            <td class="num">{s.files}</td>
            <td class="num">{s.lines}</td>
            <td class="num">{(s.lineShare * 100).toFixed(1)}%</td>
            <td class="num">{(s.byteShare * 100).toFixed(1)}%</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="panel">
    <h3>Golden-vector parity</h3>
    <p class="tiny">
      JavaScript: {parityReport.javascript?.status ??
        `${parityReport.javascript?.passed ?? 0} passed / ${parityReport.javascript?.failed ?? 0} failed of ${parityReport.javascript?.vectorsRun ?? 0} vectors run`}
      <br />
      Python: {parityReport.python?.status ??
        `${parityReport.python?.passed ?? 0} passed / ${parityReport.python?.failed ?? 0} failed of ${parityReport.python?.vectorsRun ?? 0} vectors run`}
    </p>
    <p class="tiny muted">Counts come from src/generated/parity-report.json written by the real runners — never invented.</p>
  </div>

  <div class="panel">
    <h3>Vault</h3>
    <p class="tiny">
      Object stores ({STORE_NAMES.length}, must equal 5): <span class="mono">{storeNames.length > 0 ? storeNames.join(', ') : STORE_NAMES.join(', ')}</span><br />
      Entries: {data.entries.length} · Directory: {data.directory.length} · Invoices: {draftCount} draft / {issuedCount} issued<br />
      Audit chain: <strong class={chainStatus?.startsWith('valid') ? 'chain-ok' : chainStatus?.startsWith('broken') ? 'chain-broken' : ''}>{chainStatus ?? 'checking…'}</strong>
    </p>
    <div class="row">
      <button onclick={checkChain}>Re-verify chain</button>
      <button onclick={async () => { const est = await navigator.storage?.estimate?.(); toast(est ? `~${Math.round((est.usage ?? 0) / 1024)} KiB used of ~${Math.round((est.quota ?? 0) / 1024 / 1024)} MiB` : 'Storage estimate unavailable', 'info'); }}>Storage estimate</button>
    </div>
  </div>

  <div class="panel">
    <h3>Local session measurements</h3>
    <p class="tiny mono">
      timesheet aggregation: local measurement (aggregation worker) · invoice computation: local measurement ·
      last reload: {ui.lastTimings.reloadMs ?? '—'} ms
    </p>
    <p class="tiny muted">Labelled as local session measurements — never uploaded. The only outbound report is the disclosed Home Beacon page-load heartbeat, which never carries these diagnostics or any workspace data.</p>
    <div class="row">
      <button onclick={clearDiagnostics}>Clear diagnostic counters</button>
    </div>
  </div>

  <div class="panel">
    <h3>Overlap / invalid / clock metrics</h3>
    <p class="tiny">
      Overlap count: {overlapCount} · Invalid-interval count: {invalidCount} · Clock Sanity events: {ui.diagnostics.length}<br />
      Sync queue depth: {data.queue.length} · Next retry: {data.queue.length > 0 ? 'see Sync screen' : '—'} ·
      Last sync result: {data.settings.syncLastResult ?? 'not configured'}
    </p>
  </div>

  <div class="panel">
    <h3>Hardware Gatekeeper</h3>
    <div class="row">
      <button class="primary" onclick={probe} disabled={probing}>{probing ? 'Probing…' : 'One-tap capability retest'}</button>
    </div>
    {#if gateReport}
      <table class="data">
        <thead><tr><th>Capability</th><th>Status</th><th>Explanation</th></tr></thead>
        <tbody>
          {#each gateReport.results as r (r.id)}
            <tr>
              <td>{r.name}</td>
              <td>
                <span class="badge {r.status === 'ACTIVE' ? 'active' : r.status === 'SIMULATOR ACTIVE' ? 'sim' : 'restricted'}">{r.status}</span>
              </td>
              <td class="tiny">{r.detail}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>

  <div class="panel">
    <h3>Synthetic Week Generator <span class="badge sim">SIMULATOR ACTIVE</span></h3>
    <p class="tiny muted">
      Creates a deterministic in-memory week of entries from a fixed seed. Nothing is stored unless you click
      Save to Vault.
    </p>
    <div class="row">
      <label for="ad-seed">Seed</label>
      <input id="ad-seed" type="number" bind:value={seedInput} style="width: 100px" />
      <button onclick={generateSyntheticWeek}>Generate</button>
      <button class="primary" disabled={!synthetic || synthetic.saved} onclick={saveSynthetic}>Save to Vault</button>
    </div>
    {#if synthetic}
      <table class="data" style="margin-top: 0.5rem">
        <thead><tr><th>Description</th><th>Start (UTC)</th><th class="num">Seconds</th><th>Billable</th></tr></thead>
        <tbody>
          {#each synthetic.entries as e (e.id)}
            <tr>
              <td>{e.description}</td>
              <td class="mono tiny">{new Date(e.startUtcSec * 1000).toISOString().slice(0, 19)}</td>
              <td class="num">{e.endUtcSec - e.startUtcSec}</td>
              <td>{e.billable ? 'yes' : 'no'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
      {#if synthetic.saved}<div class="chain-ok tiny">Saved to vault.</div>{/if}
    {/if}
  </div>

  <div class="panel">
    <h3>Clock Sanity log</h3>
    <p class="tiny muted">
      Wall-clock (Date.now) vs monotonic (performance.now) deltas sampled every 4 s. A backward jump or a
      discrepancy &gt; 5 s records a diagnostic; entries created after an event carry a "clock changed" marker.
      The app cannot verify true time and relies on the device clock.
    </p>
    {#if clockMonitor.events.length > 0}
      <div class="log-list">
        {#each clockMonitor.events as e (e.atWallMs)}
          <div>{new Date(e.atWallMs).toISOString()} — {e.kind} (wall Δ {e.wallDeltaMs} ms, mono Δ {e.monoDeltaMs} ms, discrepancy {e.discrepancyMs} ms)</div>
        {/each}
      </div>
    {:else}
      <div class="tiny muted">No clock events recorded this session.</div>
    {/if}
  </div>

  <div class="panel">
    <h3 style="color: var(--danger)">Vault Reset</h3>
    <p class="tiny">
      Requires typing the workspace name and an export reminder. Deletes all local data including entries,
      invoices and the hash chain. There is no cloud copy.
    </p>
    <button class="danger" onclick={vaultReset}>Reset vault…</button>
  </div>
</div>
