<script>
  /**
   * EntryEditor.svelte — manual entry form: local start/end date-times or
   * start + duration. Entries longer than 24 hours require explicit
   * confirmation. All validation mirrors the vault rules.
   */
  import { data, addManualEntry, editEntry, byKind, validateEntry, toast } from '$lib/stores/state.svelte.js';

  let { entry = null, ondone = null } = $props();

  const isEdit = $derived(Boolean(entry));

  let description = $state(entry?.description ?? '');
  let startDate = $state('');
  let startTime = $state('');
  let endDate = $state('');
  let endTime = $state('');
  let useDuration = $state(false);
  let durationMinutes = $state(30);
  let clientId = $state(entry?.clientId ?? '');
  let projectId = $state(entry?.projectId ?? '');
  let tagsText = $state((entry?.tags ?? []).join(', '));
  let billable = $state(Boolean(entry?.billable));
  let notes = $state(entry?.notes ?? '');
  let confirmLong = $state(false);
  let error = $state('');

  const clients = $derived(byKind(data.directory, 'client'));
  const projects = $derived(byKind(data.directory, 'project'));

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function initDates() {
    const base = entry ? new Date(entry.startUtcSec * 1000) : new Date();
    const end = entry ? new Date(entry.endUtcSec * 1000) : new Date(base.getTime() + 30 * 60000);
    startDate = `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(base.getDate())}`;
    startTime = `${pad(base.getHours())}:${pad(base.getMinutes())}`;
    endDate = `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`;
    endTime = `${pad(end.getHours())}:${pad(end.getMinutes())}`;
  }
  initDates();

  function localToUtcSec(date, time) {
    return Math.floor(new Date(`${date}T${time}:00`).getTime() / 1000);
  }

  async function submit() {
    error = '';
    try {
      const startUtcSec = localToUtcSec(startDate, startTime);
      let endUtcSec;
      if (useDuration) {
        endUtcSec = startUtcSec + Math.floor(Number(durationMinutes) * 60);
      } else {
        endUtcSec = localToUtcSec(endDate, endTime);
      }
      const payload = {
        description,
        startUtcSec,
        endUtcSec,
        utcOffsetMinutes: -new Date().getTimezoneOffset(),
        clientId: clientId || null,
        projectId: projectId || null,
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        billable,
        notes,
        confirmOver24h: confirmLong
      };
      validateEntry(payload);
      if (isEdit) await editEntry(entry.id, payload);
      else await addManualEntry(payload);
      ondone?.();
    } catch (e) {
      error = String(e?.message ?? e);
    }
  }
</script>

<div class="col">
  {#if error}<div class="sim-banner" role="alert" style="color: var(--danger); border-color: var(--danger)">{error}</div>{/if}
  <div>
    <label for="ed-desc">Description (≤ 500 characters)</label>
    <input id="ed-desc" type="text" maxlength="500" bind:value={description} />
  </div>
  <div class="grid-2">
    <div>
      <label for="ed-sd">Start date</label>
      <input id="ed-sd" type="date" bind:value={startDate} />
    </div>
    <div>
      <label for="ed-st">Start time</label>
      <input id="ed-st" type="time" bind:value={startTime} />
    </div>
  </div>
  <label class="row tiny" style="gap: 0.4em">
    <input type="checkbox" bind:checked={useDuration} />
    Use a duration instead of an end time
  </label>
  {#if useDuration}
    <div>
      <label for="ed-dur">Duration (minutes)</label>
      <input id="ed-dur" type="number" min="1" max="100000" bind:value={durationMinutes} />
    </div>
  {:else}
    <div class="grid-2">
      <div>
        <label for="ed-ed">End date</label>
        <input id="ed-ed" type="date" bind:value={endDate} />
      </div>
      <div>
        <label for="ed-et">End time</label>
        <input id="ed-et" type="time" bind:value={endTime} />
      </div>
    </div>
  {/if}
  <div class="grid-2">
    <div>
      <label for="ed-client">Client</label>
      <select id="ed-client" bind:value={clientId}>
        <option value="">Unassigned</option>
        {#each clients as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
      </select>
    </div>
    <div>
      <label for="ed-project">Project</label>
      <select id="ed-project" bind:value={projectId}>
        <option value="">Unassigned</option>
        {#each projects as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
      </select>
    </div>
  </div>
  <div>
    <label for="ed-tags">Tags (comma separated, ≤ 20)</label>
    <input id="ed-tags" type="text" bind:value={tagsText} />
  </div>
  <label class="row tiny" style="gap: 0.4em">
    <input type="checkbox" bind:checked={billable} />
    Billable
  </label>
  <div>
    <label for="ed-notes">Notes (≤ 5,000 characters, stored as plain text)</label>
    <textarea id="ed-notes" maxlength="5000" bind:value={notes}></textarea>
  </div>
  <label class="row tiny" style="gap: 0.4em">
    <input type="checkbox" bind:checked={confirmLong} />
    Confirm entries longer than 24 hours
  </label>
  <div class="row">
    <button class="primary" onclick={submit}>{isEdit ? 'Save changes' : 'Add entry'}</button>
    <button class="ghost" onclick={() => ondone?.()}>Cancel</button>
  </div>
</div>
