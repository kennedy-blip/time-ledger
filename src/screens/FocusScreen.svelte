<script>
  /**
   * FocusScreen.svelte — work/break cycles with in-app-only alerts
   * (visual state plus an optional Web Audio sound the user can test).
   * Background alerts when the app is hidden are NOT included in 1.0.0 —
   * stated here and in Help.
   */
  import { ui, data, addManualEntry, startNewTimer, toast } from '$lib/stores/state.svelte.js';

  let workMinutes = $state(25);
  let breakMinutes = $state(5);
  let cycles = $state(4);
  let longBreakMinutes = $state(15);
  let soundEnabled = $state(false);

  let phase = $state('idle'); // idle | work | break | longBreak
  let cycle = $state(0);
  let remainingSec = $state(0);
  let timer = $state(null);
  let lastCompleted = $state(null);

  function chime() {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.12;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      osc.stop(ctx.currentTime + 0.85);
    } catch {
      /* audio unavailable — visual alert only */
    }
  }

  function start() {
    cycle = 1;
    beginWork();
  }

  function beginWork() {
    phase = 'work';
    remainingSec = Math.floor(Number(workMinutes)) * 60;
    run();
  }

  function beginBreak(long) {
    phase = long ? 'longBreak' : 'break';
    remainingSec = Math.floor(Number(long ? longBreakMinutes : breakMinutes)) * 60;
    run();
  }

  function run() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      remainingSec -= 1;
      if (remainingSec <= 0) {
        clearInterval(timer);
        timer = null;
        chime();
        if (phase === 'work') {
          lastCompleted = {
            minutes: Number(workMinutes),
            endedAt: Date.now()
          };
          toast(`Focus block ${cycle} complete — log it as a time entry?`, 'success', 12000);
          ui.focusPinned = true;
          const isLast = cycle >= Number(cycles);
          if (isLast) beginBreak(true);
          else beginBreak(false);
          cycle += 1;
        } else {
          beginWork();
        }
      }
    }, 1000);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    phase = 'idle';
  }

  async function logCompleted() {
    if (!lastCompleted) return;
    const endSec = Math.floor(lastCompleted.endedAt / 1000);
    const startSec = endSec - lastCompleted.minutes * 60;
    await addManualEntry({
      description: 'Focus session',
      startUtcSec: startSec,
      endUtcSec: endSec,
      billable: false,
      tags: ['focus'],
      confirmOver24h: true
    });
    lastCompleted = null;
    ui.focusPinned = false;
  }

  const progress = $derived.by(() => {
    const total =
      phase === 'work'
        ? Math.floor(Number(workMinutes)) * 60
        : phase === 'longBreak'
          ? Math.floor(Number(longBreakMinutes)) * 60
          : Math.floor(Number(breakMinutes)) * 60;
    return total > 0 ? Math.max(0, Math.min(1, 1 - remainingSec / total)) : 0;
  });
</script>

<div class="col" style="gap: 0.9rem">
  <div class="sim-banner">
    Alerts are in-app only (visual state plus optional sound). Background alerts when the app is hidden are
    not included in version 1.0.0.
  </div>

  <div class="grid-2">
    <div><label for="fs-w">Work duration (1–120 min)</label><input id="fs-w" type="number" min="1" max="120" bind:value={workMinutes} /></div>
    <div><label for="fs-b">Break duration (1–120 min)</label><input id="fs-b" type="number" min="1" max="120" bind:value={breakMinutes} /></div>
    <div><label for="fs-c">Cycle count</label><input id="fs-c" type="number" min="1" max="12" bind:value={cycles} /></div>
    <div><label for="fs-l">Long break (optional, 1–120 min)</label><input id="fs-l" type="number" min="1" max="120" bind:value={longBreakMinutes} /></div>
  </div>

  <div class="row">
    <label class="row tiny" style="gap: 0.35em">
      <input type="checkbox" bind:checked={soundEnabled} />
      Alert sound
    </label>
    <button class="ghost" onclick={chime}>Test sound</button>
  </div>

  <div class="panel" style="text-align: center; padding: 1.4rem">
    <div class="mono" style="font-size: 2.4rem">{Math.floor(remainingSec / 60)}:{String(remainingSec % 60).padStart(2, '0')}</div>
    <div class="tiny muted">{phase === 'idle' ? 'Idle' : phase} — cycle {cycle} / {cycles}</div>
    <progress value={progress} max="1" style="width: 100%; margin-top: 0.6rem"></progress>
    <div class="row" style="justify-content: center; margin-top: 0.8rem">
      {#if phase === 'idle'}
        <button class="primary" onclick={start}>Start focus session</button>
      {:else}
        <button class="danger" onclick={stop}>Stop</button>
      {/if}
    </div>
    {#if lastCompleted}
      <div class="panel" style="margin-top: 0.9rem">
        <strong>Completed work block: {lastCompleted.minutes} minutes.</strong>
        <div class="row" style="justify-content: center; margin-top: 0.5rem">
          <button class="primary" onclick={logCompleted}>Log as time entry</button>
          <button class="ghost" onclick={() => (lastCompleted = null)}>Discard</button>
        </div>
      </div>
    {/if}
  </div>
</div>
