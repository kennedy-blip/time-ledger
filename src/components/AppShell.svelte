<script>
  /**
   * AppShell.svelte — the live application shell: timer chrome (≤ 8% of
   * viewport with the dock), work surface with Depth Push, gooey dock and
   * every drawer. This exact component renders in both Desktop and Mobile
   * APK Frame Preview modes — toggling preserves all state because nothing
   * remounts.
   */
  import { Spring } from 'svelte/motion';
  import { ui, data, liveEntries, byKind, boot, startNewTimer, stopCurrentTimer, saveSetting, elapsed, toast, undoDelete } from '$lib/stores/state.svelte.js';
  import { formatDuration } from '$lib/time/duration.js';
  import TimerBar from './TimerBar.svelte';
  import GooeyDock from './GooeyDock.svelte';
  import Drawer from './Drawer.svelte';
  import TimesheetScreen from '$screens/TimesheetScreen.svelte';
  import DirectoryScreen from '$screens/DirectoryScreen.svelte';
  import InvoicesScreen from '$screens/InvoicesScreen.svelte';
  import RoundingLabScreen from '$screens/RoundingLabScreen.svelte';
  import AuditScreen from '$screens/AuditScreen.svelte';
  import FocusScreen from '$screens/FocusScreen.svelte';
  import ExportScreen from '$screens/ExportScreen.svelte';
  import SyncScreen from '$screens/SyncScreen.svelte';
  import SettingsScreen from '$screens/SettingsScreen.svelte';
  import AdminScreen from '$screens/AdminScreen.svelte';
  import ApkHubScreen from '$screens/ApkHubScreen.svelte';

  // Depth Push target: 1 when a drawer is open, 0 when closed.
  // Spring class (not the store) — its set() supports { instant: true }.
  const push = new Spring(0, { stiffness: 0.25, damping: 0.62 });
  $effect(() => {
    const open = ui.drawer !== null ? 1 : 0;
    if (ui.reducedMotion || ui.motionIntensity === 0) {
      push.set(open, { instant: true });
    } else {
      const f = ui.motionIntensity / 100;
      push.set(open, { stiffness: 0.16 + 0.3 * f, damping: 0.5 + 0.25 * f });
    }
  });

  const depthStyle = $derived(
    `transform: scale(${1 - 0.06 * push.current}); border-radius: ${28 * push.current}px; filter: blur(${8 * push.current}px);`
  );

  const live = $derived(liveEntries(data.entries));
  const weekSeconds = $derived.by(() => {
    const nowSec = Math.floor(ui.nowMs / 1000);
    const weekAgo = nowSec - 7 * 86400;
    return live
      .filter((e) => e.endUtcSec > weekAgo)
      .reduce((a, e) => a + Math.max(0, e.endUtcSec - e.startUtcSec), 0);
  });

  let heroDescription = $state('');
  let heroStarted = $state(false);

  async function heroToggle() {
    if (data.activeTimer) {
      await stopCurrentTimer();
    } else {
      await startNewTimer(heroDescription, null, null);
      heroDescription = '';
      heroStarted = true;
    }
  }

  async function setFrame(frame) {
    ui.frame = frame;
    await saveSetting('frame', frame);
  }

  const drawerTitles = {
    timesheet: 'Timesheet',
    directory: 'Directory',
    invoices: 'Invoices',
    rounding: 'Rounding Lab',
    audit: 'Overlap Auditor & Gap Finder',
    focus: 'Focus Sessions',
    export: 'Export, Import & Backup',
    sync: 'Sync & Merge Lab',
    settings: 'Settings & Help',
    admin: 'Admin Inspector',
    apk: 'APK Hub'
  };

  // role-gated drawer set (local presentation roles, not security)
  const roleDrawer = {
    standard: new Set(['timesheet', 'directory', 'export', 'settings']),
    pro: new Set(['timesheet', 'directory', 'invoices', 'rounding', 'audit', 'focus', 'export', 'settings']),
    admin: new Set(['timesheet', 'directory', 'invoices', 'rounding', 'audit', 'focus', 'export', 'sync', 'settings', 'admin', 'apk'])
  };

  function drawerAllowed(id) {
    if (id === null) return true;
    return roleDrawer[ui.role]?.has(id) ?? true;
  }
</script>

<div class="app-shell">
  <header class="chrome">
    <TimerBar />
    <div class="segmented no-print" role="group" aria-label="Frame preview mode">
      <button aria-pressed={ui.frame === 'desktop'} onclick={() => setFrame('desktop')}>Desktop</button>
      <button aria-pressed={ui.frame === 'mobile'} onclick={() => setFrame('mobile')}>Mobile APK Frame Preview</button>
    </div>
  </header>

  <main class="work-surface" class:depth-pushed={ui.drawer !== null} style={depthStyle}>
    <div class="home-hero">
      <div class="home-start">
        <input
          type="text"
          placeholder="What are you working on? (start within 10 seconds — no sign-in)"
          maxlength="500"
          bind:value={heroDescription}
          onkeydown={(e) => e.key === 'Enter' && heroToggle()}
          aria-label="Description"
        />
        <button class="primary big-start" onclick={heroToggle}>
          {data.activeTimer ? `Stop · ${formatDuration(elapsed() / 1000)}` : 'Start'}
        </button>
      </div>

      {#if data.activeTimer}
        <div class="panel">
          <strong>Timer running</strong> since {new Date(data.activeTimer.startUtcMs).toLocaleTimeString()} —
          recorded as "{data.activeTimer.description || 'Unassigned'}" with absolute timestamp
          <span class="mono tiny">{data.activeTimer.startUtcMs}</span>. Elapsed time is always
          Date.now() − startUtcMs: it survives reloads, tab closure and device sleep without drift.
        </div>
      {/if}

      <div class="grid-3">
        <div class="panel">
          <h3>This week</h3>
          <div class="mono" style="font-size: 1.35rem">{formatDuration(weekSeconds)}</div>
          <div class="tiny muted">tracked across {live.length} entries</div>
        </div>
        <div class="panel">
          <h3>Workspace</h3>
          <div class="tiny mono">
            {byKind(data.directory, 'client').length} clients ·
            {byKind(data.directory, 'project').length} projects ·
            {data.invoices.length} invoices
          </div>
          <div class="tiny muted">starts empty — no sample data is ever inserted</div>
        </div>
        <div class="panel">
          <h3>Roles & presets</h3>
          <div class="row">
            <span class="tag">role: {ui.role}</span>
            <span class="tag">preset: {ui.preset}</span>
            <span class="tag">theme: {ui.theme}</span>
          </div>
          <div class="tiny muted">switch in Settings — immediate, never loses work</div>
        </div>
      </div>

      <div class="scope-note">
        TIME-LEDGER does not provide tax advice, tax-compliance verification, payment processing,
        accounting-ledger integration, multi-currency exchange conversion, automatic background tracking,
        operating-system idle detection, two-way calendar sync, or app-generated PDF files. Invoices are
        printed or saved as PDF through the browser or system print dialog. Every feature is free — no
        subscriptions, paywalls or required accounts. Your workspace data never leaves the device unless
        you enable sync or export: the only outbound report is the disclosed Home Beacon page-load
        heartbeat to the operator's Supabase project. The app works in airplane mode after its first
        load (the beacon heartbeat simply fails silently offline).
      </div>

      {#if live.length > 0}
        <div class="panel">
          <h3>Recent entries</h3>
          <table class="data">
            <thead><tr><th>Description</th><th>Start (UTC)</th><th class="num">Seconds</th><th></th></tr></thead>
            <tbody>
              {#each live.slice(-6).reverse() as e (e.id)}
                <tr>
                  <td>{e.description || 'Unassigned'}</td>
                  <td class="mono tiny">{new Date(e.startUtcSec * 1000).toISOString().slice(0, 19)}</td>
                  <td class="num">{e.endUtcSec - e.startUtcSec}</td>
                  <td>{#if e.clockChanged}<span class="badge sim">clock changed</span>{/if}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </div>
  </main>

  <GooeyDock />

  {#if ui.drawer !== null && drawerAllowed(ui.drawer)}
    {#if ui.drawer === 'timesheet'}
      <Drawer title={drawerTitles.timesheet} wide onclose={() => (ui.drawer = null)}><TimesheetScreen /></Drawer>
    {:else if ui.drawer === 'directory'}
      <Drawer title={drawerTitles.directory} wide onclose={() => (ui.drawer = null)}><DirectoryScreen /></Drawer>
    {:else if ui.drawer === 'invoices'}
      <Drawer title={drawerTitles.invoices} wide onclose={() => (ui.drawer = null)}><InvoicesScreen /></Drawer>
    {:else if ui.drawer === 'rounding'}
      <Drawer title={drawerTitles.rounding} wide onclose={() => (ui.drawer = null)}><RoundingLabScreen /></Drawer>
    {:else if ui.drawer === 'audit'}
      <Drawer title={drawerTitles.audit} wide onclose={() => (ui.drawer = null)}><AuditScreen /></Drawer>
    {:else if ui.drawer === 'focus'}
      <Drawer title={drawerTitles.focus} onclose={() => (ui.drawer = null)}><FocusScreen /></Drawer>
    {:else if ui.drawer === 'export'}
      <Drawer title={drawerTitles.export} wide onclose={() => (ui.drawer = null)}><ExportScreen /></Drawer>
    {:else if ui.drawer === 'sync'}
      <Drawer title={drawerTitles.sync} wide onclose={() => (ui.drawer = null)}><SyncScreen /></Drawer>
    {:else if ui.drawer === 'settings'}
      <Drawer title={drawerTitles.settings} wide onclose={() => (ui.drawer = null)}><SettingsScreen /></Drawer>
    {:else if ui.drawer === 'admin'}
      <Drawer title={drawerTitles.admin} wide onclose={() => (ui.drawer = null)}><AdminScreen /></Drawer>
    {:else if ui.drawer === 'apk'}
      <Drawer title={drawerTitles.apk} onclose={() => (ui.drawer = null)}><ApkHubScreen /></Drawer>
    {/if}
  {:else if ui.drawer !== null}
    <div class="toasts">
      <div class="toast warn">
        "{ui.drawer}" is available in the {ui.drawer === 'sync' || ui.drawer === 'admin' || ui.drawer === 'apk' ? 'Admin' : 'Pro'} presentation role —
        switch roles in Settings (all features are free).
        <button class="ghost" onclick={async () => { ui.role = ui.drawer === 'sync' || ui.drawer === 'admin' || ui.drawer === 'apk' ? 'admin' : 'pro'; await saveSetting('role', ui.role); }}>Switch role</button>
      </div>
    </div>
  {/if}
</div>
