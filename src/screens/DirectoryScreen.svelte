<script>
  /**
   * DirectoryScreen.svelte — clients, projects, rate cards and tags.
   * Rate cards resolve by the entry's local date; project cards override
   * client cards.
   */
  import { data, saveDirectory, removeDirectory, byKind, CURRENCIES } from '$lib/stores/state.svelte.js';

  let tab = $state('clients');

  // client form
  let cName = $state('');
  let cEmail = $state('');
  let cCurrency = $state('USD');
  let cRule = $state('none');
  let cUnit = $state(1);
  let editClientId = $state(null);

  // project form
  let pName = $state('');
  let pClientId = $state('');
  let pStatus = $state('active');
  let pTarget = $state('');
  let editProjectId = $state(null);

  // rate card form
  let rClientId = $state('');
  let rProjectId = $state('');
  let rFrom = $state(new Date().toISOString().slice(0, 10));
  let rRate = $state(10000);
  let editRateId = $state(null);

  let tagName = $state('');

  const clients = $derived(byKind(data.directory, 'client'));
  const projects = $derived(byKind(data.directory, 'project'));
  const rates = $derived(byKind(data.directory, 'rateCard'));
  const tags = $derived(byKind(data.directory, 'tag'));
  const currencyCodes = $derived(Object.keys(CURRENCIES).sort());

  async function saveClient() {
    await saveDirectory(
      'client',
      {
        name: cName,
        billingEmail: cEmail,
        currency: cCurrency,
        roundingPreset: { rule: cRule, unitMinutes: Number(cUnit), scope: 'per-entry' }
      },
      editClientId
    );
    cName = '';
    cEmail = '';
    editClientId = null;
  }

  async function saveProject() {
    await saveDirectory(
      'project',
      {
        name: pName,
        clientId: pClientId || null,
        status: pStatus,
        weeklyTargetHours: pTarget === '' ? null : Number(pTarget)
      },
      editProjectId
    );
    pName = '';
    editProjectId = null;
  }

  async function saveRate() {
    await saveDirectory(
      'rateCard',
      {
        clientId: rClientId || null,
        projectId: rProjectId || null,
        effectiveFrom: rFrom,
        rateMinorPerHour: Number(rRate)
      },
      editRateId
    );
    editRateId = null;
  }

  function editClient(c) {
    editClientId = c.id;
    cName = c.name;
    cEmail = c.billingEmail ?? '';
    cCurrency = c.currency ?? 'USD';
    cRule = c.roundingPreset?.rule ?? 'none';
    cUnit = c.roundingPreset?.unitMinutes ?? 1;
  }
  function editProject(p) {
    editProjectId = p.id;
    pName = p.name;
    pClientId = p.clientId ?? '';
    pStatus = p.status ?? 'active';
    pTarget = p.weeklyTargetHours ?? '';
  }
  function editRate(r) {
    editRateId = r.id;
    rClientId = r.clientId ?? '';
    rProjectId = r.projectId ?? '';
    rFrom = r.effectiveFrom;
    rRate = r.rateMinorPerHour;
  }
</script>

<div class="col" style="gap: 0.9rem">
  <div class="segmented" role="tablist" aria-label="Directory sections">
    <button role="tab" aria-pressed={tab === 'clients'} onclick={() => (tab = 'clients')}>Clients</button>
    <button role="tab" aria-pressed={tab === 'projects'} onclick={() => (tab = 'projects')}>Projects</button>
    <button role="tab" aria-pressed={tab === 'rates'} onclick={() => (tab = 'rates')}>Rate cards</button>
    <button role="tab" aria-pressed={tab === 'tags'} onclick={() => (tab = 'tags')}>Tags</button>
  </div>

  {#if tab === 'clients'}
    <div class="panel">
      <h3>{editClientId ? 'Edit client' : 'New client'}</h3>
      <div class="grid-2">
        <div><label for="dc-n">Name</label><input id="dc-n" type="text" bind:value={cName} /></div>
        <div><label for="dc-e">Billing email (optional)</label><input id="dc-e" type="email" bind:value={cEmail} /></div>
        <div>
          <label for="dc-c">Currency (ISO 4217)</label>
          <select id="dc-c" bind:value={cCurrency}>
            {#each currencyCodes as code (code)}<option value={code}>{code} (exponent {CURRENCIES[code]})</option>{/each}
          </select>
        </div>
        <div class="grid-2">
          <div>
            <label for="dc-r">Default rounding rule</label>
            <select id="dc-r" bind:value={cRule}>
              <option value="none">None</option><option value="up">Up</option>
              <option value="nearest">Nearest</option><option value="down">Down</option>
            </select>
          </div>
          <div>
            <label for="dc-u">Unit (minutes)</label>
            <select id="dc-u" bind:value={cUnit}>
              {#each [1, 5, 6, 10, 15, 30] as u (u)}<option value={u}>{u}</option>{/each}
            </select>
          </div>
        </div>
      </div>
      <div class="row" style="margin-top: 0.6rem">
        <button class="primary" onclick={saveClient}>{editClientId ? 'Save' : 'Add client'}</button>
        {#if editClientId}<button class="ghost" onclick={() => { editClientId = null; cName = ''; }}>Cancel</button>{/if}
      </div>
    </div>
    <table class="data">
      <thead><tr><th>Name</th><th>Email</th><th>Currency</th><th>Rounding</th><th></th></tr></thead>
      <tbody>
        {#each clients as c (c.id)}
          <tr>
            <td>{c.name}</td><td>{c.billingEmail || '—'}</td><td>{c.currency}</td>
            <td class="tiny">{c.roundingPreset?.rule ?? 'none'} / {c.roundingPreset?.unitMinutes ?? 1}m</td>
            <td>
              <button class="ghost tiny" onclick={() => editClient(c)}>Edit</button>
              <button class="ghost tiny danger" onclick={() => removeDirectory(c.id)}>Delete</button>
            </td>
          </tr>
        {/each}
        {#if clients.length === 0}<tr><td colspan="5" class="muted">No clients yet.</td></tr>{/if}
      </tbody>
    </table>
  {/if}

  {#if tab === 'projects'}
    <div class="panel">
      <h3>{editProjectId ? 'Edit project' : 'New project'}</h3>
      <div class="grid-2">
        <div><label for="dp-n">Name</label><input id="dp-n" type="text" bind:value={pName} /></div>
        <div>
          <label for="dp-c">Client</label>
          <select id="dp-c" bind:value={pClientId}>
            <option value="">None</option>
            {#each clients as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
          </select>
        </div>
        <div>
          <label for="dp-s">Status</label>
          <select id="dp-s" bind:value={pStatus}><option value="active">Active</option><option value="archived">Archived</option></select>
        </div>
        <div><label for="dp-t">Weekly target hours (optional)</label><input id="dp-t" type="number" min="0" max="168" bind:value={pTarget} /></div>
      </div>
      <div class="row" style="margin-top: 0.6rem">
        <button class="primary" onclick={saveProject}>{editProjectId ? 'Save' : 'Add project'}</button>
      </div>
    </div>
    <table class="data">
      <thead><tr><th>Name</th><th>Client</th><th>Status</th><th>Target</th><th></th></tr></thead>
      <tbody>
        {#each projects as p (p.id)}
          <tr>
            <td>{p.name}</td>
            <td>{clients.find((c) => c.id === p.clientId)?.name ?? '—'}</td>
            <td>{p.status}</td>
            <td>{p.weeklyTargetHours ?? '—'}</td>
            <td>
              <button class="ghost tiny" onclick={() => editProject(p)}>Edit</button>
              <button class="ghost tiny danger" onclick={() => removeDirectory(p.id)}>Delete</button>
            </td>
          </tr>
        {/each}
        {#if projects.length === 0}<tr><td colspan="5" class="muted">No projects yet.</td></tr>{/if}
      </tbody>
    </table>
  {/if}

  {#if tab === 'rates'}
    <div class="panel">
      <h3>{editRateId ? 'Edit rate card' : 'New rate card'}</h3>
      <div class="grid-2">
        <div>
          <label for="dr-c">Client</label>
          <select id="dr-c" bind:value={rClientId}>
            <option value="">None</option>
            {#each clients as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
          </select>
        </div>
        <div>
          <label for="dr-p">Project (overrides client)</label>
          <select id="dr-p" bind:value={rProjectId}>
            <option value="">None</option>
            {#each projects as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
          </select>
        </div>
        <div><label for="dr-f">Effective from (UTC date)</label><input id="dr-f" type="date" bind:value={rFrom} /></div>
        <div><label for="dr-r">Rate (minor units per hour)</label><input id="dr-r" type="number" min="0" bind:value={rRate} /></div>
      </div>
      <div class="row" style="margin-top: 0.6rem">
        <button class="primary" onclick={saveRate}>{editRateId ? 'Save' : 'Add rate card'}</button>
      </div>
      <p class="tiny muted">A rate is resolved on the entry's local date: the latest effective-from not after that date wins; project-level cards override client-level cards.</p>
    </div>
    <table class="data">
      <thead><tr><th>Scope</th><th>From</th><th>Rate/hour</th><th></th></tr></thead>
      <tbody>
        {#each rates as r (r.id)}
          <tr>
            <td>{r.projectId ? `Project: ${projects.find((p) => p.id === r.projectId)?.name ?? r.projectId}` : `Client: ${clients.find((c) => c.id === r.clientId)?.name ?? r.clientId}`}</td>
            <td class="mono">{r.effectiveFrom}</td>
            <td class="mono">{r.rateMinorPerHour}</td>
            <td>
              <button class="ghost tiny" onclick={() => editRate(r)}>Edit</button>
              <button class="ghost tiny danger" onclick={() => removeDirectory(r.id)}>Delete</button>
            </td>
          </tr>
        {/each}
        {#if rates.length === 0}<tr><td colspan="4" class="muted">No rate cards yet.</td></tr>{/if}
      </tbody>
    </table>
  {/if}

  {#if tab === 'tags'}
    <div class="panel">
      <h3>New tag</h3>
      <div class="row">
        <input type="text" bind:value={tagName} placeholder="Tag name" aria-label="Tag name" />
        <button
          class="primary"
          onclick={async () => {
            if (tagName.trim()) {
              await saveDirectory('tag', { name: tagName.trim() });
              tagName = '';
            }
          }}>Add tag</button
        >
      </div>
    </div>
    <div class="row">
      {#each tags as t (t.id)}
        <span class="tag">{t.name} <button class="ghost tiny" onclick={() => removeDirectory(t.id)} aria-label="Delete tag">✕</button></span>
      {/each}
      {#if tags.length === 0}<span class="muted tiny">No tags yet.</span>{/if}
    </div>
  {/if}
</div>
