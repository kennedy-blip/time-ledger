<script>
  /**
   * SyncScreen.svelte — optional encrypted sync configuration (off by
   * default, no preset provider) and the SIMULATOR ACTIVE two-replica merge
   * lab. Invoices are device-local in 1.0.0 — stated plainly here.
   */
  import { ui, data, toast, reload } from '$lib/stores/state.svelte.js';
  import {
    SyncSession,
    flushQueue,
    pullOperations,
    validateEndpoint,
    SyncConfigError
  } from '$lib/sync/syncClient.js';
  import {
    emptyEntryState,
    applyEntryOp,
    mergeEntryStates,
    materializeEntry,
    advanceLamport,
    orSetAdd,
    orSetRemove,
    orSetValue,
    emptyOrSet,
    compareLww
  } from '$lib/sync/crdt.js';
  import { canonicalJson } from '$lib/invoice/canonical.js';

  // --- configuration (never sends anything until enabled AND flushed) ---
  let endpoint = $state('');
  let workspaceId = $state('');
  let passphrase = $state('');
  let token = $state('');
  let rememberToken = $state(false);
  let enabled = $state(false);
  let lastResult = $state('not configured');
  let handoff = $state(null);
  const session = new SyncSession();

  async function doConfigure() {
    try {
      validateEndpoint(endpoint);
      const h = await session.configure({
        endpoint,
        workspaceId,
        passphrase,
        token,
        rememberToken
      });
      handoff = JSON.stringify(h, null, 2);
      lastResult = session.lastResult;
      toast('Sync configured. It stays OFF until you enable it.', 'success');
    } catch (e) {
      toast(e instanceof SyncConfigError ? e.message : String(e?.message ?? e), 'warn');
    }
  }

  function doEnable() {
    try {
      if (!endpoint) throw new SyncConfigError('configure sync first');
      if (rememberToken && !confirm('The bearer token will be stored in this browser profile (IndexedDB vaultState). It is NOT encrypted at rest by the app. Continue?')) return;
      session.enable();
      enabled = true;
      lastResult = session.lastResult;
    } catch (e) {
      toast(String(e?.message ?? e), 'warn');
    }
  }

  function doDisable() {
    session.disable();
    enabled = false;
    lastResult = session.lastResult;
  }

  async function doFlush() {
    const res = await flushQueue(session);
    lastResult = session.lastResult;
    toast(res.ok ? `Synced ${res.sent} operation(s)` : `Not synced: ${res.reason}`, res.ok ? 'success' : 'warn');
    await reload();
  }

  async function doPull() {
    const res = await pullOperations(session, 0, 100);
    toast(res.ok ? `Pulled ${res.operations.length} operation(s)` : `Pull failed: ${res.reason}`, res.ok ? 'success' : 'warn');
  }

  // --- two-replica merge lab (SIMULATOR ACTIVE) ---
  let replicaA = $state(null);
  let replicaB = $state(null);
  let log = $state([]);
  let scenario = $state('concurrent-edit');

  function freshReplicas() {
    const base = emptyEntryState();
    const seeded = applyEntryOp(base, {
      kind: 'scalar',
      field: 'description',
      value: 'Base entry',
      lamport: 1,
      deviceId: 'A'
    });
    replicaA = structuredClone(seeded);
    replicaB = structuredClone(seeded);
    log = ['Replicas reset from a shared base (Lamport 1).'];
  }
  freshReplicas();

  function applyScenario() {
    if (scenario === 'concurrent-edit') {
      replicaA = applyEntryOp(replicaA, {
        kind: 'scalar',
        field: 'description',
        value: 'Edited on A',
        lamport: 2,
        deviceId: 'A'
      });
      replicaB = applyEntryOp(replicaB, {
        kind: 'scalar',
        field: 'description',
        value: 'Edited on B',
        lamport: 2,
        deviceId: 'B'
      });
      log = [...log, 'Both replicas edited description at Lamport 2 (device tie-break decides).'];
    } else if (scenario === 'tag-add-remove') {
      replicaA = applyEntryOp(replicaA, { kind: 'tag-add', tag: 'urgent', addId: 'add-1' });
      replicaB = applyEntryOp(replicaB, { kind: 'tag-remove', tag: 'urgent' });
      log = [...log, 'A added tag "urgent" (add-1); B removed it concurrently (OR-set observed-remove).'];
    } else if (scenario === 'invalid-interval') {
      replicaA = applyEntryOp(replicaA, {
        kind: 'scalar',
        field: 'startUtcSec',
        value: 5000,
        lamport: 3,
        deviceId: 'A'
      });
      replicaB = applyEntryOp(replicaB, {
        kind: 'scalar',
        field: 'endUtcSec',
        value: 4000,
        lamport: 3,
        deviceId: 'B'
      });
      log = [...log, 'Merge will produce end < start — the entry must be flagged invalid, never dropped.'];
    }
  }

  function merge() {
    replicaA = mergeEntryStates(replicaA, replicaB);
    replicaB = mergeEntryStates(replicaB, replicaA);
    const mat = materializeEntry(replicaA);
    const hashA = canonicalJson({ fields: mat.fields, tags: mat.tags, deleted: mat.deleted, invalid: mat.invalid });
    const matB = materializeEntry(replicaB);
    const hashB = canonicalJson({ fields: matB.fields, tags: matB.tags, deleted: matB.deleted, invalid: matB.invalid });
    log = [
      ...log,
      `Merged in one direction. Canonical hash A: ${hashA.slice(0, 24)}… — identical: ${hashA === hashB}${mat.invalid ? ' — INVALID INTERVAL FLAGGED' : ''}`
    ];
  }

  function mergeReverse() {
    replicaB = mergeEntryStates(replicaB, replicaA);
    replicaA = mergeEntryStates(replicaA, replicaB);
    log = [...log, 'Merged in the reverse order — result must be identical (commutative, associative, idempotent).'];
  }

  const stateA = $derived(replicaA ? materializeEntry(replicaA) : null);
  const stateB = $derived(replicaB ? materializeEntry(replicaB) : null);
</script>

<div class="col" style="gap: 0.9rem">
  <div class="panel">
    <h3>Sync status</h3>
    <p>
      <strong>Invoices are device-local in version 1.0.0.</strong> Use one billing device, or export invoices as
      files to move them. The active timer, invoice numbering sequences, the invoice hash chain and the
      invoiceId link on entries never sync. Sync is optional and <strong>off by default</strong> — the app makes
      zero sync network requests until you explicitly configure and enable it (the disclosed Home Beacon page-load heartbeat is separate and never carries workspace data). No preset provider, URL, account or
      token exists.
    </p>
    <div class="grid-2">
      <div>
        <label for="sy-e">Relay endpoint (https:// required; loopback http:// allowed)</label>
        <input id="sy-e" type="text" bind:value={endpoint} placeholder="https://relay.example.com" />
      </div>
      <div>
        <label for="sy-w">Workspace ID (lowercase UUID)</label>
        <input id="sy-w" type="text" bind:value={workspaceId} placeholder="0f1e2d3c-…" />
      </div>
      <div>
        <label for="sy-p">Encryption passphrase (never sent to the server)</label>
        <input id="sy-p" type="password" bind:value={passphrase} />
      </div>
      <div>
        <label for="sy-t">Bearer token (memory by default)</label>
        <input id="sy-t" type="password" bind:value={token} />
      </div>
    </div>
    <label class="row tiny" style="gap: 0.35em; margin-top: 0.5rem">
      <input type="checkbox" bind:checked={rememberToken} />
      Remember token on this device (stored in the browser profile's IndexedDB vault, NOT encrypted at rest
      by the app — anyone with access to this profile can read it)
    </label>
    <div class="row" style="margin-top: 0.6rem">
      <button onclick={doConfigure}>Configure</button>
      {#if !enabled}
        <button class="primary" onclick={doEnable}>Enable sync</button>
      {:else}
        <button class="danger" onclick={doDisable}>Disable sync</button>
        <button class="primary" onclick={doFlush}>Push queued operations</button>
        <button onclick={doPull}>Pull after cursor 0</button>
      {/if}
    </div>
    <p class="tiny muted">
      Status: {lastResult}. Queue depth: {data.queue.length}.
      The server can observe workspaceId, operationId, payload sizes and timing — but never sees entry
      descriptions, clients, rates or amounts (AES-256-GCM; PBKDF2-SHA-256, 600,000 iterations, kdfVersion 1).
      Queued operations are never discarded after authentication, network, decryption or server errors.
    </p>
    {#if handoff}
      <details>
        <summary class="tiny">Sync handoff JSON (endpoint, workspaceId, KDF salt and version — never the passphrase or token)</summary>
        <pre class="log-list">{handoff}</pre>
      </details>
    {/if}
  </div>

  <div class="panel">
    <h3>Two-replica merge lab <span class="badge sim">SIMULATOR ACTIVE</span></h3>
    <p class="tiny muted">
      Two in-memory replicas running the real CRDT engine. This lab never touches the real vault and never
      claims a server connection.
    </p>
    <div class="row">
      <select bind:value={scenario} aria-label="Scenario">
        <option value="concurrent-edit">Concurrent edits to the same entry</option>
        <option value="tag-add-remove">Concurrent tag add and remove</option>
        <option value="invalid-interval">Merge producing an invalid interval</option>
      </select>
      <button onclick={applyScenario}>Run scenario</button>
      <button class="primary" onclick={merge}>Merge (A ← B)</button>
      <button onclick={mergeReverse}>Merge (B ← A)</button>
      <button class="ghost" onclick={freshReplicas}>Reset</button>
    </div>
    <div class="grid-2" style="margin-top: 0.7rem">
      <div class="panel clean">
        <strong>Replica A</strong>
        {#if stateA}
          <div class="tiny mono">description: {stateA.fields.description ?? '—'}</div>
          <div class="tiny mono">tags: {orSetValue(replicaA.tags).join(', ') || '—'}</div>
          <div class="tiny mono">[{stateA.fields.startUtcSec ?? '?'}, {stateA.fields.endUtcSec ?? '?'})</div>
          {#if stateA.invalid}<div class="badge restricted">invalid interval</div>{/if}
        {/if}
      </div>
      <div class="panel clean">
        <strong>Replica B</strong>
        {#if stateB}
          <div class="tiny mono">description: {stateB.fields.description ?? '—'}</div>
          <div class="tiny mono">tags: {orSetValue(replicaB.tags).join(', ') || '—'}</div>
          <div class="tiny mono">[{stateB.fields.startUtcSec ?? '?'}, {stateB.fields.endUtcSec ?? '?'})</div>
          {#if stateB.invalid}<div class="badge restricted">invalid interval</div>{/if}
        {/if}
      </div>
    </div>
    <div class="log-list">{log.join('\n')}</div>
  </div>
</div>
