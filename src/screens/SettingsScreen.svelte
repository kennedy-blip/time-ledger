<script>
  /**
   * SettingsScreen.svelte — themes, local presentation roles, assist
   * presets, motion and shader intensity sliders (all real values), week
   * start, utilization target, scope honesty notes and Help.
   */
  import { ui, saveSetting, toast } from '$lib/stores/state.svelte.js';

  const themes = [
    { id: 'dark-obsidian', name: 'Dark Obsidian' },
    { id: 'daylight-frost', name: 'Daylight Frost' },
    { id: 'darkroom-amber', name: 'Darkroom Amber/Red' },
    { id: 'eco-glass', name: 'Eco-Glass' }
  ];

  const roles = [
    { id: 'standard', name: 'Standard', desc: 'Timer, manual entries, search, timesheet, directory basics, CSV/ICS export.' },
    { id: 'pro', name: 'Pro', desc: 'Rounding Lab, Overlap Auditor, Focus Sessions, invoices with credit notes, rate cards, invoice audit chain, JSON export, backup and restore.' },
    { id: 'admin', name: 'Admin', desc: 'Sync configuration, Admin Inspector, Hardware Gatekeeper, simulators, Clock Sanity log, vault reset, APK hub checksum verification.' }
  ];

  const presets = [
    { id: 'guided', name: 'Guided', desc: 'Start a timer → log the entry → review the timesheet → create a draft invoice → print.' },
    { id: 'professional', name: 'Professional', desc: 'Compact keyboard-first timesheet with shortcut overlay and command palette.' },
    { id: 'billing', name: 'Billing Desk', desc: 'Opens invoices, rate cards, the rounding preview and the print/export panel.' },
    { id: 'focus', name: 'Focus Assist', desc: 'Opens Focus Sessions with the timer bar pinned and the next-break countdown visible.' },
    { id: 'audit', name: 'Audit Assist', desc: 'Opens the Overlap Auditor, Gap Finder, Clock Sanity log and invoice chain verification.' }
  ];

  async function setTheme(id) {
    ui.theme = id;
    await saveSetting('theme', id);
  }

  async function setRole(id) {
    ui.role = id;
    await saveSetting('role', id);
    toast(`Role: ${id} (local presentation role — not authentication or a security boundary)`, 'info');
  }

  async function setPreset(id) {
    ui.preset = id;
    switch (id) {
      case 'guided':
        ui.drawer = null;
        break;
      case 'professional':
        ui.drawer = 'timesheet';
        ui.shortcutsOpen = true;
        break;
      case 'billing':
        ui.drawer = 'invoices';
        break;
      case 'focus':
        ui.drawer = 'focus';
        ui.focusPinned = true;
        break;
      case 'audit':
        ui.drawer = 'audit';
        break;
    }
    toast(`Preset applied: ${id}`, 'success');
  }

  async function setMotion() {
    await saveSetting('motionIntensity', Number(ui.motionIntensity));
    ui.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  async function setShader() {
    await saveSetting('shaderIntensity', Number(ui.shaderIntensity));
  }

  async function setTarget() {
    await saveSetting('targetHours', Number(ui.targetHours));
  }
</script>

<div class="col" style="gap: 0.9rem">
  <div class="panel">
    <h3>Theme</h3>
    <div class="row">
      {#each themes as t (t.id)}
        <button aria-pressed={ui.theme === t.id} onclick={() => setTheme(t.id)}>{t.name}</button>
      {/each}
    </div>
    <p class="tiny muted">
      Darkroom Amber/Red uses a visual red anchor approximating 615–625 nm appearance — not a measured
      display wavelength. Eco-Glass caps decorative underlay and specular rendering at 60 FPS.
    </p>
  </div>

  <div class="panel">
    <h3>Local presentation roles</h3>
    {#each roles as r (r.id)}
      <label class="row" style="align-items: flex-start; gap: 0.55em; margin-bottom: 0.55em">
        <input type="radio" checked={ui.role === r.id} onchange={() => setRole(r.id)} />
        <span>
          <strong>{r.name}</strong><br />
          <span class="tiny muted">{r.desc}</span>
        </span>
      </label>
    {/each}
    <p class="tiny muted">
      All features are free. Switching roles is immediate and never loses work. These are local presentation
      roles — not authentication and not a security boundary.
    </p>
  </div>

  <div class="panel">
    <h3>Assist presets</h3>
    <div class="row">
      {#each presets as p (p.id)}
        <button class:primary={ui.preset === p.id} onclick={() => setPreset(p.id)} title={p.desc}>{p.name}</button>
      {/each}
    </div>
    <p class="tiny muted">{presets.find((p) => p.id === ui.preset)?.desc ?? ''}</p>
  </div>

  <div class="panel">
    <h3>Motion and appearance</h3>
    <label for="st-m">Motion intensity (drives real spring stiffness and damping)</label>
    <input id="st-m" type="range" min="0" max="100" bind:value={ui.motionIntensity} onchange={setMotion} />
    <span class="tiny mono">{ui.motionIntensity}%</span>
    <br />
    <label for="st-s" style="margin-top: 0.55em">Shader intensity (WebGL2 underlay)</label>
    <input id="st-s" type="range" min="0" max="100" bind:value={ui.shaderIntensity} onchange={setShader} />
    <span class="tiny mono">{ui.shaderIntensity}%</span>
    <br />
    <label for="st-t" style="margin-top: 0.55em">Weekly utilization target (0–168 h)</label>
    <input id="st-t" type="range" min="0" max="168" bind:value={ui.targetHours} onchange={setTarget} />
    <span class="tiny mono">{ui.targetHours} h</span>
    <p class="tiny muted">
      prefers-reduced-motion is respected: transitions snap immediately to targets
      (currently {ui.reducedMotion ? 'reduced motion detected' : 'full motion'}).
    </p>
  </div>

  <div class="panel">
    <h3>Scope — what TIME-LEDGER does not do</h3>
    <div class="scope-note">
      TIME-LEDGER does not provide tax advice, tax-compliance verification, payment processing,
      accounting-ledger integration, multi-currency exchange conversion, automatic background tracking,
      operating-system idle detection, two-way calendar sync, or app-generated PDF files. Invoices are printed
      or saved as PDF through the browser or system print dialog. Export/import of other time-tracking,
      accounting or payroll products, XLSX, ODS and app-generated PDF are not included in version 1.0.0.
      There are no subscriptions, paywalls, required accounts, payment processors or default cloud
      connections. Every feature is free.
    </div>
  </div>

  <div class="panel">
    <h3>Help</h3>
    <p class="tiny">
      <strong>Start fast:</strong> type a description and press <span class="kbd">Start</span> (or Enter) — under 10
      seconds, no sign-in, no onboarding. <strong>Timer survival:</strong> timers use absolute timestamps and
      survive reloads and sleep. <strong>Search:</strong>
      <span class="mono">client: project: tag: billable:yes from: to: invoiced: text:</span>.
      <strong>Shortcuts:</strong> <span class="kbd">Ctrl/Cmd+K</span> command palette,
      <span class="kbd">Esc</span> close drawers. <strong>Roles and presets</strong> are presentation only.
      The app works in airplane mode after its first load (the disclosed Home Beacon heartbeat fails silently offline). IndexedDB data is stored by the browser or app
      profile and is not encrypted at rest by the app. The app cannot verify the true time and relies on the
      device clock (see Clock Sanity in Admin).
    </p>
    <p class="tiny muted">
      Clock Sanity: a backward wall-clock jump or a discrepancy greater than 5 seconds between Date.now and
      performance.now is recorded as a diagnostic; entries created after an event carry a "clock changed"
      marker. Focus-session background alerts are not included in 1.0.0.
    </p>
  </div>
</div>
