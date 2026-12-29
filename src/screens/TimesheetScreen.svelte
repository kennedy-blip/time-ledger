<script>
  /**
   * TimesheetScreen.svelte — weekly grid grouped by project with per-day,
   * per-row and per-week totals, the Billable Utilization Ring (computed
   * from entries), full keyboard navigation, editing, splitting and bulk
   * actions.
   * Day bucketing splits entries at local midnight deterministically.
   */
  import {
    ui,
    data,
    liveEntries,
    byKind,
    removeEntries,
    undoDelete,
    duplicateEntryList,
    splitEntryAt,
    bulkEditEntries,
    editEntry,
    toast,
    saveSetting
  } from '$lib/stores/state.svelte.js';
  import { plain } from '$lib/services/clone.js';
  import {
    dayIndex,
    dayOfWeek,
    weekStartIndex,
    dateFromDayIndex,
    splitEntryAcrossLocalDays
  } from '$lib/time/bucketing.js';
  import { formatDuration } from '$lib/time/duration.js';
  import { planSplit, splitMessage, suggestSplitPoint } from '$lib/time/split.js';
  import UtilizationRing from '$components/UtilizationRing.svelte';
  import EntryEditor from '$components/EntryEditor.svelte';

  const offsetMinutes = $derived(-new Date(ui.nowMs).getTimezoneOffset());
  const live = $derived(liveEntries(data.entries));

  // Week anchor: current week at boot, navigable with prev/next.
  let anchorDay = $state(null);
  const todayIndex = $derived(dayIndex(Math.floor(ui.nowMs / 1000), offsetMinutes));
  $effect(() => {
    if (anchorDay === null) anchorDay = weekStartIndex(todayIndex, ui.weekStart);
  });

  const weekDays = $derived(
    Array.from({ length: 7 }, (_, i) => {
      const idx = anchorDay + i;
      return { dayIndex: idx, date: dateFromDayIndex(idx), dow: dayOfWeek(idx) };
    })
  );

  const dowNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Rows: entries split across local days, grouped by project.
  const rows = $derived.by(() => {
    const byProject = new Map();
    for (const e of live) {
      const segs = splitEntryAcrossLocalDays(e.startUtcSec, e.endUtcSec, offsetMinutes);
      for (const seg of segs) {
        if (seg.dayIndex < anchorDay || seg.dayIndex > anchorDay + 6) continue;
        const pkey = e.projectId ?? '';
        if (!byProject.has(pkey)) {
          byProject.set(pkey, { projectId: e.projectId, perDay: Array(7).fill(0), entries: new Set() });
        }
        const row = byProject.get(pkey);
        row.perDay[seg.dayIndex - anchorDay] += seg.endSec - seg.startSec;
        row.entries.add(e.id);
      }
    }
    return [...byProject.values()].map((r) => ({
      ...r,
      total: r.perDay.reduce((a, b) => a + b, 0)
    }));
  });

  const dayTotals = $derived(
    Array.from({ length: 7 }, (_, i) => rows.reduce((a, r) => a + r.perDay[i], 0))
  );
  const weekTotal = $derived(dayTotals.reduce((a, b) => a + b, 0));
  const billableSeconds = $derived.by(() => {
    let s = 0;
    for (const e of live) {
      if (!e.billable) continue;
      for (const seg of splitEntryAcrossLocalDays(e.startUtcSec, e.endUtcSec, offsetMinutes)) {
        if (seg.dayIndex >= anchorDay && seg.dayIndex <= anchorDay + 6) s += seg.endSec - seg.startSec;
      }
    }
    return s;
  });

  // selection for bulk actions
  let selected = $state([]);
  let editing = $state(null);
  let showAdd = $state(false);
  let splitting = $state(null);
  let splitDate = $state('');
  let splitTime = $state('');
  let searchQuery = $state('');
  let searchResults = $state(null);
  let worker = $state(null);

  const projects = $derived(byKind(data.directory, 'project'));
  const projectNames = $derived(new Map(projects.map((p) => [p.id, p.name])));

  function prevWeek() {
    anchorDay -= 7;
  }
  function nextWeek() {
    anchorDay += 7;
  }
  function thisWeek() {
    anchorDay = weekStartIndex(todayIndex, ui.weekStart);
  }

  function toggleSelect(id) {
    if (selected.includes(id)) selected = selected.filter((s) => s !== id);
    else selected = [...selected, id];
  }

  async function runSearch() {
    if (!worker) {
      worker = new Worker(new URL('$lib/workers/search.worker.js', import.meta.url), { type: 'module' });
    }
    const entries = data.entries.filter((e) => e.kind === 'entry');
    const query = searchQuery;
    worker.onmessage = (ev) => {
      if (ev.data?.type === 'search') {
        searchResults = ev.data.result.results;
      }
    };
    worker.postMessage({ type: 'search', id: 1, payload: { query, entries: plain(entries), directory: plain(data.directory) } });
  }

  function onGridKeydown(e, dayOffset) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusCell(dayOffset + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusCell(dayOffset - 1);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const all = [...document.querySelectorAll('[data-grid-cell]')];
      const cur = all.indexOf(document.activeElement);
      const cols = 7;
      const next = cur + (e.key === 'ArrowDown' ? cols : -cols);
      if (all[next]) all[next].focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const first = live[0];
      if (first) editing = first;
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      if (selected.length > 0) doDeleteSelected();
    } else if (e.key === 'Escape') {
      selected = [];
    }
  }

  function focusCell(dayOffset) {
    const target = document.querySelector(`[data-grid-cell="${dayOffset}"]`);
    if (target) target.focus();
  }

  async function doDeleteSelected() {
    const ids = [...selected];
    if (ids.length === 0) return;
    await removeEntries(ids);
    selected = [];
    toast('Deleted — click Undo to restore', 'info', 9000);
    ui.undoAction = async () => {
      await undoDelete(ids);
      ui.undoAction = null;
    };
  }

  async function setWeekStart(v) {
    ui.weekStart = v;
    thisWeek();
    await saveSetting('weekStart', v);
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  // Open the split panel on the entry's suggested midpoint (local time).
  function openSplit(entry) {
    splitting = entry;
    const at = suggestSplitPoint(entry) ?? entry.startUtcSec;
    const d = new Date(at * 1000);
    splitDate = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    splitTime = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  // Local date/time input → epoch seconds, then the pure planner decides.
  const splitPlan = $derived.by(() => {
    if (!splitting) return null;
    if (splitting.invoiceId) return { ok: false, code: 'invoiced', message: splitMessage('invoiced') };
    if (!splitDate || !splitTime) {
      return { ok: false, code: 'bad-input', message: 'Choose a split date and time.' };
    }
    const atMs = new Date(`${splitDate}T${splitTime}:00`).getTime();
    if (!Number.isFinite(atMs)) {
      return { ok: false, code: 'bad-input', message: splitMessage('bad-input') };
    }
    return planSplit(splitting, Math.floor(atMs / 1000));
  });

  async function confirmSplit() {
    if (!splitting || !splitPlan?.ok) return;
    try {
      await splitEntryAt(splitting.id, splitPlan.atUtcSec);
      splitting = null;
    } catch (e) {
      toast(String(e?.message ?? e), 'warn');
    }
  }
</script>

<div class="col" style="gap: 0.9rem">
  <div class="row">
    <h2 style="margin: 0">Timesheet</h2>
    <div class="segmented" role="group" aria-label="Week start">
      <button aria-pressed={ui.weekStart === 0} onclick={() => setWeekStart(0)}>Sunday start</button>
      <button aria-pressed={ui.weekStart === 1} onclick={() => setWeekStart(1)}>Monday start</button>
    </div>
    <div class="spacer"></div>
    <button onclick={prevWeek} aria-label="Previous week">◀</button>
    <span class="tiny mono">{anchorDay !== null ? dateFromDayIndex(anchorDay) : ''}</span>
    <button onclick={nextWeek} aria-label="Next week">▶</button>
    <button class="ghost" onclick={thisWeek}>Today</button>
  </div>

  <div class="row" style="align-items: flex-start">
    <div class="panel" style="display: flex; gap: 1rem; align-items: center; margin: 0">
      <UtilizationRing billableSeconds={billableSeconds} targetHours={ui.targetHours} />
      <div class="col" style="gap: 0.35rem">
        <label for="ts-target">Weekly target (0–168 h)</label>
        <input id="ts-target" type="range" min="0" max="168" step="1" bind:value={ui.targetHours} style="width: 170px" />
        <span class="tiny mono">{(billableSeconds / 3600).toFixed(2)} billable hours this week</span>
      </div>
    </div>
    <div class="panel" style="margin: 0; flex: 1">
      <h3>Weekly total</h3>
      <div class="mono" style="font-size: 1.4rem">{formatDuration(weekTotal)}</div>
      <div class="tiny muted">Local-day splitting uses the browser offset {offsetMinutes >= 0 ? '+' : ''}{offsetMinutes} min at render time.</div>
    </div>
  </div>

  <div style="overflow: auto">
    <table class="timesheet-grid" role="grid" aria-label="Weekly timesheet">
      <thead>
        <tr>
          <th scope="col">Project</th>
          {#each weekDays as d, i (d.dayIndex)}
            <th scope="col">{dowNames[d.dow]} {d.date.slice(5)}</th>
          {/each}
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as row (row.projectId ?? 'none')}
          <tr>
            <th scope="row">{row.projectId ? (projectNames.get(row.projectId) ?? 'Project') : 'Unassigned'}</th>
            {#each row.perDay as seconds, i (i)}
              <td
                data-grid-cell={i}
                tabindex="0"
                role="gridcell"
                class="cell-selected={selected.length > 0}"
                onkeydown={(e) => onGridKeydown(e, i)}
                onclick={(e) => e.detail === 2 && (showAdd = true)}
              >
                {seconds > 0 ? formatDuration(seconds) : '·'}
              </td>
            {/each}
            <td class="mono">{formatDuration(row.total)}</td>
          </tr>
        {/each}
        {#if rows.length === 0}
          <tr><td colspan="8" class="muted" style="text-align: center; padding: 1.2em">No entries this week — the workspace starts empty.</td></tr>
        {/if}
        <tr class="total-row">
          <td>Day total</td>
          {#each dayTotals as t, i (i)}
            <td class="mono">{t > 0 ? formatDuration(t) : '·'}</td>
          {/each}
          <td class="mono">{formatDuration(weekTotal)}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="row">
    <button class="primary" onclick={() => (showAdd = true)}>Add manual entry</button>
    <button disabled={selected.length === 0} onclick={() => bulkEditEntries(selected, { type: 'setBillable', billable: true })}>Set billable</button>
    <button disabled={selected.length === 0} onclick={() => bulkEditEntries(selected, { type: 'setBillable', billable: false })}>Set non-billable</button>
    <button
      disabled={selected.length === 0}
      onclick={() => {
        const tag = prompt('Tag to add:');
        if (tag) bulkEditEntries(selected, { type: 'addTags', tags: [tag] });
      }}>Add tag</button
    >
    <button
      disabled={selected.length === 0}
      onclick={() => {
        const tag = prompt('Tag to remove:');
        if (tag) bulkEditEntries(selected, { type: 'removeTags', tags: [tag] });
      }}>Remove tag</button
    >
    <button disabled={selected.length === 0} onclick={() => duplicateEntryList(selected)}>Duplicate</button>
    <button class="danger" disabled={selected.length === 0} onclick={doDeleteSelected}>Delete</button>
  </div>

  <div class="panel">
    <h3>Entries in view</h3>
    <table class="data">
      <thead>
        <tr>
          <th></th>
          <th>Description</th>
          <th>Start</th>
          <th>Duration</th>
          <th>Tags</th>
          <th>Billable</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {#each live.filter((e) => e.endUtcSec > (anchorDay ?? 0) * 86400 - 86400 && e.startUtcSec < ((anchorDay ?? 0) + 7) * 86400) as e (e.id)}
          <tr class:selected={selected.includes(e.id)}>
            <td><input type="checkbox" checked={selected.includes(e.id)} onchange={() => toggleSelect(e.id)} aria-label="Select entry" /></td>
            <td>{e.description || 'Unassigned'}</td>
            <td class="mono">{new Date(e.startUtcSec * 1000).toISOString().slice(0, 16).replace('T', ' ')}</td>
            <td class="mono">{formatDuration(e.endUtcSec - e.startUtcSec)}</td>
            <td>{(e.tags ?? []).join(', ')}</td>
            <td>{e.billable ? 'yes' : 'no'}</td>
            <td>
              <button class="ghost tiny" onclick={() => (editing = e)}>Edit</button>
              <button class="ghost tiny" onclick={() => openSplit(e)}>Split</button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="panel">
    <h3>Search</h3>
    <div class="row">
      <input
        type="text"
        placeholder="client:Acme project:Website tag:billable billable:yes from:2024-01-01 to:2024-12-31 invoiced:no text:design"
        bind:value={searchQuery}
        style="flex: 1"
        aria-label="Search query"
      />
      <button class="primary" onclick={runSearch}>Search</button>
    </div>
    <p class="tiny muted">
      Deterministic syntax parsed in a Web Worker (never eval): client:, project:, tag:, billable:yes|no,
      from:YYYY-MM-DD, to:YYYY-MM-DD, invoiced:yes|no, text:.
    </p>
    {#if searchResults}
      <table class="data">
        <thead><tr><th>Description</th><th>Start (UTC)</th><th>Seconds</th><th>Invoiced</th></tr></thead>
        <tbody>
          {#each searchResults as e (e.id)}
            <tr>
              <td>{e.description}</td>
              <td class="mono">{new Date(e.startUtcSec * 1000).toISOString()}</td>
              <td class="mono">{e.endUtcSec - e.startUtcSec}</td>
              <td>{e.invoiceId ? 'yes' : 'no'}</td>
            </tr>
          {/each}
          {#if searchResults.length === 0}<tr><td colspan="4" class="muted">No matches.</td></tr>{/if}
        </tbody>
      </table>
    {/if}
  </div>

  {#if showAdd}
    <div class="panel">
      <h3>Manual entry</h3>
      <EntryEditor ondone={() => (showAdd = false)} />
    </div>
  {/if}

  {#if splitting}
    <div class="panel">
      <h3>Split entry</h3>
      <p class="tiny muted">
        {splitting.description || 'Unassigned'} ·
        <span class="mono">
          {new Date(splitting.startUtcSec * 1000).toISOString().slice(0, 16).replace('T', ' ')} →
          {new Date(splitting.endUtcSec * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC
        </span>
        · <span class="mono">{formatDuration(splitting.endUtcSec - splitting.startUtcSec)}</span>
      </p>
      <div class="grid-2">
        <div>
          <label for="sp-date">Split date</label>
          <input id="sp-date" type="date" bind:value={splitDate} />
        </div>
        <div>
          <label for="sp-time">Split time</label>
          <input id="sp-time" type="time" bind:value={splitTime} />
        </div>
      </div>
      <p class="tiny" aria-live="polite">
        {#if splitPlan?.ok}
          First <span class="mono">{formatDuration(splitPlan.firstSeconds)}</span> + second
          <span class="mono">{formatDuration(splitPlan.secondSeconds)}</span> =
          <span class="mono">{formatDuration(splitPlan.totalSeconds)}</span> (unchanged). Both halves keep the
          client, project, tags, billable flag and notes.
        {:else}
          <span style="color: var(--danger)">{splitPlan?.message ?? ''}</span>
        {/if}
      </p>
      <div class="row">
        <button class="primary" disabled={!splitPlan?.ok} onclick={confirmSplit}>Split entry</button>
        <button class="ghost" onclick={() => (splitting = null)}>Cancel split</button>
      </div>
    </div>
  {/if}

  {#if editing}
    <div class="panel">
      <h3>Edit entry</h3>
      <EntryEditor entry={editing} ondone={() => (editing = null)} />
      <div class="row" style="margin-top: 0.6rem">
        <button class="ghost" onclick={() => undoDelete([editing.id])}>Restore if deleted</button>
      </div>
    </div>
  {/if}
</div>
