<script>
  /**
   * AuditScreen.svelte — Overlap Auditor and Gap Finder.
   * Intervals are half-open [start, end). Proposed fixes are previews;
   * applying one requires confirmation and creates a reversible operation.
   */
  import { onMount } from 'svelte';
  import { data, liveEntries, computedAudit, applyAuditTrim, toast, reload } from '$lib/stores/state.svelte.js';
  import { plain } from '$lib/services/clone.js';
  import { formatDuration } from '$lib/time/duration.js';

  let worker = $state(null);
  let overlaps = $state([]);
  let invalid = $state([]);
  let gaps = $state([]);
  let thresholdMinutes = $state(30);
  let windowStart = $state('09:00');
  let windowEnd = $state('17:00');
  let useWindow = $state(true);
  let fixPreview = $state(null);

  const live = $derived(liveEntries(data.entries));

  function workerCall(type, payload) {
    return new Promise((resolve) => {
      if (!worker) {
        worker = new Worker(new URL('$lib/workers/aggregation.worker.js', import.meta.url), { type: 'module' });
      }
      const id = Math.random().toString(36).slice(2);
      const handler = (ev) => {
        if (ev.data?.id === id) {
          worker.removeEventListener('message', handler);
          if (ev.data.error) resolve({ error: ev.data.error });
          else resolve(ev.data.result);
        }
      };
      worker.addEventListener('message', handler);
      worker.postMessage({ type, id, payload: plain(payload) });
    });
  }

  async function compute() {
    const entries = live.map((e) => ({ id: e.id, startSec: e.startUtcSec, endSec: e.endUtcSec }));
    const overlapRes = await workerCall('overlaps', { entries });
    overlaps = overlapRes.overlaps ?? [];
    invalid = overlapRes.invalid ?? [];

    // Gap window: today's workday window (or full day when disabled).
    const dayStart = Math.floor(Date.now() / 86400000) * 86400;
    const [sh, sm] = windowStart.split(':').map(Number);
    const [eh, em] = windowEnd.split(':').map(Number);
    const ws = useWindow ? dayStart + sh * 3600 + sm * 60 : dayStart;
    const we = useWindow ? dayStart + eh * 3600 + em * 60 : dayStart + 86400;
    const gapRes = await workerCall('gaps', {
      entries,
      windowStartSec: ws,
      windowEndSec: we,
      thresholdSec: Math.floor(Number(thresholdMinutes)) * 60
    });
    gaps = gapRes.gaps ?? [];
  }

  onMount(() => {
    compute();
    return () => worker && worker.terminate();
  });

  const names = $derived(new Map(data.directory.map((d) => [d.id, d.name ?? d.id])));

  function previewFix(pair) {
    fixPreview = {
      pair,
      fix: {
        kind: 'trim',
        previewText: `Trim ${pair.bId} to start at ${pair.a.endSec} (was ${pair.b.startSec})`
      },
      trimEntryId: pair.bId,
      toStartSec: pair.a.endSec
    };
  }

  async function applyFix() {
    if (!fixPreview) return;
    if (!confirm(`Apply fix? ${fixPreview.fix.previewText}\nThis creates a reversible operation.`)) return;
    try {
      await applyAuditTrim(fixPreview.trimEntryId, fixPreview.toStartSec);
      fixPreview = null;
      await compute();
    } catch (e) {
      toast(String(e?.message ?? e), 'warn');
    }
  }
</script>

<div class="col" style="gap: 0.9rem">
  <div class="row">
    <label for="au-th">Gap threshold (1–240 min)</label>
    <input id="au-th" type="number" min="1" max="240" bind:value={thresholdMinutes} style="width: 90px" />
    <label class="row tiny" style="gap: 0.35em">
      <input type="checkbox" bind:checked={useWindow} />
      Workday window
    </label>
    <input type="time" bind:value={windowStart} aria-label="Window start" disabled={!useWindow} />
    <span class="muted">→</span>
    <input type="time" bind:value={windowEnd} aria-label="Window end" disabled={!useWindow} />
    <button class="primary" onclick={compute}>Recompute</button>
  </div>

  <div class="panel">
    <h3>Overlapping pairs ({overlaps.length})</h3>
    <p class="tiny muted">Half-open [start, end): adjacency is not an overlap. Pairs are ordered by entry ID.</p>
    <table class="data">
      <thead><tr><th>Entry A</th><th>Entry B</th><th class="num">A seconds</th><th class="num">B seconds</th><th></th></tr></thead>
      <tbody>
        {#each overlaps as pair (`${pair.aId}-${pair.bId}`)}
          <tr>
            <td>{names.get(pair.aId) ?? pair.aId}</td>
            <td>{names.get(pair.bId) ?? pair.bId}</td>
            <td class="num">{pair.a.endSec - pair.a.startSec}</td>
            <td class="num">{pair.b.endSec - pair.b.startSec}</td>
            <td><button class="ghost tiny" onclick={() => previewFix(pair)}>Preview fix</button></td>
          </tr>
        {/each}
        {#if overlaps.length === 0}<tr><td colspan="5" class="muted">No overlaps.</td></tr>{/if}
      </tbody>
    </table>
  </div>

  {#if fixPreview}
    <div class="panel">
      <h3>Proposed fix (preview)</h3>
      <p>{fixPreview.fix.previewText}</p>
      <div class="row">
        <button class="primary" onclick={applyFix}>Apply (creates reversible operation)</button>
        <button class="ghost" onclick={() => (fixPreview = null)}>Cancel</button>
      </div>
    </div>
  {/if}

  <div class="panel">
    <h3>Invalid intervals ({invalid.length})</h3>
    <p class="tiny muted">Entries whose merged state has end ≤ start are flagged here — never silently dropped.</p>
    {#each invalid as inv (inv.id)}
      <div class="row tiny mono">{inv.id}: start {inv.startSec}, end {inv.endSec} ({inv.endSec <= inv.startSec ? 'invalid' : ''})</div>
    {/each}
    {#if invalid.length === 0}<div class="muted tiny">None.</div>{/if}
  </div>

  <div class="panel">
    <h3>Gaps ≥ {thresholdMinutes} min ({gaps.length})</h3>
    <table class="data">
      <thead><tr><th>From (UTC)</th><th>To (UTC)</th><th class="num">Length</th></tr></thead>
      <tbody>
        {#each gaps as g (`${g.startSec}`)}
          <tr>
            <td class="mono tiny">{new Date(g.startSec * 1000).toISOString().slice(11, 19)}</td>
            <td class="mono tiny">{new Date(g.endSec * 1000).toISOString().slice(11, 19)}</td>
            <td class="num">{formatDuration(g.seconds)}</td>
          </tr>
        {/each}
        {#if gaps.length === 0}<tr><td colspan="3" class="muted">No gaps at this threshold.</td></tr>{/if}
      </tbody>
    </table>
  </div>
</div>
