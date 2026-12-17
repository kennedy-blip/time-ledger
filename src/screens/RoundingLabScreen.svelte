<script>
  /**
   * RoundingLabScreen.svelte — shows the same entries under every rounding
   * rule side by side with total seconds, total amounts and the difference
   * from raw durations. Raw durations are never modified.
   */
  import { onMount } from 'svelte';
  import { data, liveEntries, rateFor, byKind } from '$lib/stores/state.svelte.js';
  import { plain } from '$lib/services/clone.js';
  import { formatDuration } from '$lib/time/duration.js';
  import { lineAmountMinor, formatFixedDecimal } from '$lib/money/money.js';
  import { dayIndex } from '$lib/time/bucketing.js';

  let worker = $state(null);
  let matrix = $state([]);
  let ready = $state(false);
  let ruleFilter = $state('all');

  const live = $derived(liveEntries(data.entries));

  async function compute() {
    if (!worker) {
      worker = new Worker(new URL('$lib/workers/aggregation.worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = (ev) => {
        if (ev.data?.type === 'roundingMatrix') {
          matrix = ev.data.result.matrix;
          ready = true;
        }
      };
    }
    const entries = live.map((e) => ({
      id: e.id,
      projectId: e.projectId,
      startSec: e.startUtcSec,
      endSec: e.endUtcSec,
      localDay: dayIndex(e.startUtcSec, e.utcOffsetMinutes ?? 0)
    }));
    worker.postMessage({ type: 'roundingMatrix', id: 1, payload: { entries: plain(entries) } });
  }

  onMount(() => {
    compute();
    return () => worker && worker.terminate();
  });

  $effect(() => {
    // recompute when entry set changes
    void live.length;
    if (worker) compute();
  });

  function amountFor(entry, seconds) {
    const rateCard = rateFor(entry);
    return lineAmountMinor(seconds, rateCard ? rateCard.rateMinorPerHour : 0);
  }

  function rawTotal() {
    return live.reduce((a, e) => a + Math.max(0, e.endUtcSec - e.startUtcSec), 0);
  }

  const shown = $derived(
    matrix.filter((m) => ruleFilter === 'all' || m.rule === ruleFilter)
  );
</script>

<div class="col" style="gap: 0.9rem">
  <div class="sim-banner">
    Rounding is an invoice-generation setting. Raw durations are never modified — this lab compares what
    each rule would produce. The chosen rule is recorded on each issued invoice.
  </div>

  <div class="row">
    <label for="rl-rule">Rule</label>
    <select id="rl-rule" bind:value={ruleFilter}>
      <option value="all">All rules</option>
      <option value="none">None</option>
      <option value="up">Up</option>
      <option value="nearest">Nearest</option>
      <option value="down">Down</option>
    </select>
    <button onclick={compute}>Recompute</button>
    <div class="spacer"></div>
    <span class="tiny muted">Raw total: <span class="mono">{formatDuration(rawTotal())}</span></span>
  </div>

  {#if !ready}
    <div class="panel muted">Computing rounding matrix…</div>
  {:else if live.length === 0}
    <div class="panel muted">No entries — add time first (the workspace starts empty).</div>
  {:else}
    <div style="overflow: auto">
      <table class="data">
        <thead>
          <tr>
            <th>Rule</th>
            <th>Unit</th>
            <th>Scope</th>
            <th class="num">Raw seconds</th>
            <th class="num">Rounded seconds</th>
            <th class="num">Δ seconds</th>
            <th class="num">Δ vs raw</th>
          </tr>
        </thead>
        <tbody>
          {#each shown as m (`${m.rule}-${m.unitMinutes}-${m.scope}`)}
            <tr>
              <td>{m.rule}</td>
              <td>{m.unitMinutes} min</td>
              <td class="tiny">{m.scope === 'per-entry' ? 'per entry' : 'per project per local day'}</td>
              <td class="num">{m.totalRawSeconds}</td>
              <td class="num">{m.totalRoundedSeconds}</td>
              <td class="num">{m.totalRoundedSeconds - m.totalRawSeconds >= 0 ? '+' : ''}{m.totalRoundedSeconds - m.totalRawSeconds}</td>
              <td class="num tiny">{m.totalRawSeconds === 0 ? '0%' : (((m.totalRoundedSeconds - m.totalRawSeconds) / m.totalRawSeconds) * 100).toFixed(1) + '%'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="panel">
      <h3>Per-line detail (per-entry, 15 min, nearest — vs raw)</h3>
      <table class="data">
        <thead><tr><th>Entry</th><th class="num">Raw</th><th class="num">Rounded</th><th class="num">Amount at rate (rounded)</th><th class="num">Amount at rate (raw)</th></tr></thead>
        <tbody>
          {#each live as e (e.id)}
            {@const nearest = matrix.find((m) => m.rule === 'nearest' && m.unitMinutes === 15 && m.scope === 'per-entry')}
            {@const line = nearest?.lines.find((l) => l.id === e.id)}
            {#if line}
              <tr>
                <td>{e.description || 'Unassigned'}</td>
                <td class="num">{line.rawSeconds}</td>
                <td class="num">{line.roundedSeconds}</td>
                <td class="num">{amountFor(e, line.roundedSeconds)}</td>
                <td class="num">{amountFor(e, line.rawSeconds)}</td>
              </tr>
            {/if}
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>
