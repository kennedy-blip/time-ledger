<script>
  /**
   * TimerBar.svelte — permanent top chrome: description, client/project
   * selectors and the running clock. Starting with no client or project is
   * allowed and recorded as "Unassigned".
   */
  import { ui, data, startNewTimer, stopCurrentTimer, elapsed, byKind } from '$lib/stores/state.svelte.js';
  import { formatDuration } from '$lib/time/duration.js';

  let description = $state('');
  let clientId = $state('');
  let projectId = $state('');

  const clients = $derived(byKind(data.directory, 'client'));
  const projects = $derived(byKind(data.directory, 'project'));

  async function toggle() {
    if (data.activeTimer) {
      await stopCurrentTimer();
    } else {
      await startNewTimer(description, clientId || null, projectId || null);
      description = '';
    }
  }

  function onKeydown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      toggle();
    }
  }
</script>

<div class="timer-bar">
  {#if data.activeTimer}
    <span class="timer-elapsed" aria-live="off">{formatDuration(elapsed() / 1000)}</span>
    <span class="tiny muted" style="min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
      {data.activeTimer.description || 'Unassigned'}
    </span>
  {:else}
    <input
      class="desc"
      type="text"
      placeholder="What are you working on?"
      maxlength="500"
      bind:value={description}
      onkeydown={onKeydown}
      aria-label="Timer description"
    />
  {/if}
  <select bind:value={clientId} aria-label="Client (optional)">
    <option value="">Unassigned</option>
    {#each clients as c (c.id)}
      <option value={c.id}>{c.name}</option>
    {/each}
  </select>
  <select bind:value={projectId} aria-label="Project (optional)">
    <option value="">Unassigned</option>
    {#each projects as p (p.id)}
      <option value={p.id}>{p.name}</option>
    {/each}
  </select>
  <button
    class="primary timer-start"
    onclick={toggle}
    aria-label={data.activeTimer ? 'Stop timer' : 'Start timer'}
  >
    {data.activeTimer ? 'Stop' : 'Start'}
  </button>
</div>
