<script>
  /**
   * InvoicesScreen.svelte — create drafts from billable uninvoiced time,
   * review line breakdown, issue (immutable + hash chain), credit notes,
   * print view and exports. Drafts have no number; numbers allocate on issue
   * and are never reused.
   */
  import {
    ui,
    data,
    liveEntries,
    byKind,
    createDraft,
    issueDraftInvoice,
    createCreditNote,
    checkChain,
    toast,
    reload
  } from '$lib/stores/state.svelte.js';
  import { deleteInvoiceDraft } from '$lib/services/invoices.js';
  import { formatFixedDecimal } from '$lib/money/money.js';
  import { currencyExponent } from '$lib/services/directory.js';
  import { buildInvoiceHtml } from '$lib/invoice/printHtml.js';
  import { writeCsv } from '$lib/csv/csv.js';

  const clients = $derived(byKind(data.directory, 'client'));

  let tab = $state('drafts');
  let clientId = $state('');
  let fromDay = $state(new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10));
  let toDay = $state(new Date().toISOString().slice(0, 10));
  let grouping = $state('entry');
  let discountBps = $state(0);
  let tax1 = $state(0);
  let tax2 = $state(0);
  let roundingRule = $state('none');
  let roundingUnit = $state(1);
  let roundingScope = $state('per-entry');
  let manualDesc = $state('');
  let manualAmount = $state(0);
  let manualLines = $state([]);
  let preview = $state(null);
  let chainState = $state(null);
  let printTarget = $state(null);

  const live = $derived(liveEntries(data.entries));

  const candidateEntries = $derived.by(() => {
    const fromSec = Date.parse(`${fromDay}T00:00:00Z`) / 1000;
    const toSec = Date.parse(`${toDay}T23:59:59Z`) / 1000;
    return live.filter(
      (e) =>
        e.billable &&
        !e.invoiceId &&
        (!clientId || e.clientId === clientId) &&
        e.startUtcSec >= fromSec &&
        e.startUtcSec <= toSec
    );
  });

  const drafts = $derived(data.invoices.filter((i) => i.status === 'draft'));
  const issued = $derived(data.invoices.filter((i) => i.status === 'issued'));

  function money(invoice, minor) {
    return formatFixedDecimal(minor, currencyExponent(invoice.currency));
  }

  async function doPreviewDraft() {
    try {
      const client = clients.find((c) => c.id === clientId);
      preview = await createDraft({
        clientId: clientId || 'unassigned',
        currency: client?.currency ?? 'USD',
        fromDay,
        toDay,
        entries: candidateEntries,
        grouping,
        discountBps: Number(discountBps),
        taxBpsList: [Number(tax1), Number(tax2)].filter((b) => b > 0),
        rounding: { rule: roundingRule, unitMinutes: Number(roundingUnit), scope: roundingScope },
        manualLines
      });
      manualLines = [];
      toast('Draft created — review the line breakdown before issue', 'success');
      tab = 'drafts';
    } catch (e) {
      toast(String(e?.message ?? e), 'warn');
    }
  }

  async function doIssue(draftId) {
    try {
      const res = await issueDraftInvoice(draftId);
      preview = null;
      toast(`Issued ${res.invoice.number} — immutable, appended to hash chain`, 'success');
    } catch (e) {
      toast(String(e?.message ?? e), 'warn');
    }
  }

  async function doCreditNote(inv) {
    try {
      await createCreditNote(inv);
      tab = 'drafts';
    } catch (e) {
      toast(String(e?.message ?? e), 'warn');
    }
  }

  async function doVerifyChain() {
    chainState = await checkChain();
  }

  function doPrint(inv) {
    printTarget = inv;
    const html = buildInvoiceHtml(inv, clients.find((c) => c.id === inv.clientId) ?? null);
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 250);
    } else {
      toast('Pop-up blocked — use Export → print view instead', 'warn');
    }
  }

  function exportInvoiceCsv(inv) {
    const exp = currencyExponent(inv.currency);
    const rows = inv.lines.map((l) => [
      l.description,
      l.day ?? '',
      l.billedSeconds ?? 0,
      l.rateMinorPerHour ?? 0,
      formatFixedDecimal(l.amountMinor, exp)
    ]);
    const csv = writeCsv(rows, ['description', 'day', 'billedSeconds', 'rateMinorPerHour', 'amount']);
    downloadText(csv, `${inv.number ?? 'invoice-draft'}.csv`, 'text/csv');
  }

  function exportInvoiceJson(inv) {
    downloadText(JSON.stringify(inv.frozenJson ?? inv, null, 2), `${inv.number ?? 'invoice-draft'}.json`, 'application/json');
  }

  function downloadText(text, filename, mime) {
    const blob = new Blob([text], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }
</script>

<div class="col" style="gap: 0.9rem">
  <div class="segmented" role="tablist" aria-label="Invoice sections">
    <button role="tab" aria-pressed={tab === 'drafts'} onclick={() => (tab = 'drafts')}>Drafts ({drafts.length})</button>
    <button role="tab" aria-pressed={tab === 'issued'} onclick={() => (tab = 'issued')}>Issued ({issued.length})</button>
    <button role="tab" aria-pressed={tab === 'new'} onclick={() => (tab = 'new')}>New draft</button>
    <button role="tab" aria-pressed={tab === 'chain'} onclick={() => { tab = 'chain'; doVerifyChain(); }}>Audit chain</button>
  </div>

  {#if tab === 'new'}
    <div class="panel">
      <h3>Create draft from billable, uninvoiced time</h3>
      <div class="grid-2">
        <div>
          <label for="iv-c">Client</label>
          <select id="iv-c" bind:value={clientId}>
            <option value="">Any (unassigned allowed)</option>
            {#each clients as c (c.id)}<option value={c.id}>{c.name} — {c.currency}</option>{/each}
          </select>
        </div>
        <div>
          <label for="iv-g">Line grouping</label>
          <select id="iv-g" bind:value={grouping}>
            <option value="entry">Per entry (per local day segment)</option>
            <option value="project">Per project</option>
            <option value="project-day">Per project per local day</option>
          </select>
        </div>
        <div><label for="iv-f">From (local day)</label><input id="iv-f" type="date" bind:value={fromDay} /></div>
        <div><label for="iv-t">To (local day)</label><input id="iv-t" type="date" bind:value={toDay} /></div>
        <div><label for="iv-d">Discount (basis points, 0–10000)</label><input id="iv-d" type="number" min="0" max="10000" bind:value={discountBps} /></div>
        <div>
          <label for="iv-t1">Tax line 1 (bps)</label>
          <input id="iv-t1" type="number" min="0" max="10000" bind:value={tax1} />
          <label for="iv-t2" style="margin-top: 0.4rem">Tax line 2 (bps)</label>
          <input id="iv-t2" type="number" min="0" max="10000" bind:value={tax2} />
        </div>
        <div>
          <label for="iv-rr">Rounding rule recorded on issue</label>
          <select id="iv-rr" bind:value={roundingRule}>
            <option value="none">None</option><option value="up">Up</option>
            <option value="nearest">Nearest</option><option value="down">Down</option>
          </select>
        </div>
        <div>
          <label for="iv-ru">Rounding unit (minutes)</label>
          <select id="iv-ru" bind:value={roundingUnit}>
            {#each [1, 5, 6, 10, 15, 30] as u (u)}<option value={u}>{u}</option>{/each}
          </select>
          <label for="iv-rs" style="margin-top: 0.4rem">Scope</label>
          <select id="iv-rs" bind:value={roundingScope}>
            <option value="per-entry">Per entry</option>
            <option value="per-project-day">Per project per local day</option>
          </select>
        </div>
      </div>

      <h3 style="margin-top: 0.9rem">Manual line (fixed amount, quantity 1)</h3>
      <div class="row">
        <input type="text" placeholder="Fee or expense description" bind:value={manualDesc} style="flex: 2" aria-label="Manual line description" />
        <input type="number" placeholder="Amount (minor units)" bind:value={manualAmount} aria-label="Manual line amount" />
        <button
          onclick={() => {
            manualLines = [...manualLines, { description: manualDesc || 'Manual line', amountMinor: Number(manualAmount) }];
            manualDesc = '';
            manualAmount = 0;
          }}>Add line</button
        >
      </div>
      {#if manualLines.length > 0}
        <ul class="tiny">
          {#each manualLines as m, i (i)}
            <li>{m.description} — {m.amountMinor} minor units</li>
          {/each}
        </ul>
      {/if}

      <div class="panel clean" style="margin-top: 0.8rem">
        <strong>{candidateEntries.length}</strong> billable uninvoiced entr{candidateEntries.length === 1 ? 'y' : 'ies'} match.
        <span class="tiny muted">Negative amounts are allowed only on credit notes. Each tax applies independently to the discounted subtotal (non-compounding). The app does not calculate tax rules, jurisdictions or exemptions.</span>
      </div>
      <button class="primary" onclick={doPreviewDraft}>Create draft</button>
    </div>
  {/if}

  {#if tab === 'drafts'}
    {#each drafts as d (d.id)}
      <div class="panel">
        <div class="row">
          <strong>Draft</strong>
          <span class="tag">{d.invoiceKind === 'creditNote' ? `Credit note for ${d.creditNoteFor}` : 'Invoice'}</span>
          <span class="tiny muted">{d.fromDay} → {d.toDay}</span>
          <div class="spacer"></div>
          <strong class="mono">{money(d, d.totals.totalMinor)} {d.currency}</strong>
          <button class="primary" onclick={() => doIssue(d.id)}>Issue</button>
          <button
            class="danger"
            onclick={async () => {
              try {
                await deleteInvoiceDraft(d.id);
                await reload();
                toast('Draft deleted — no number was allocated or freed', 'info');
              } catch (e) {
                toast(String(e?.message ?? e), 'warn');
              }
            }}>Delete draft</button>
        </div>
        <table class="data">
          <thead><tr><th>Description</th><th>Day</th><th class="num">Seconds</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead>
          <tbody>
            {#each d.lines as l, i (i)}
              <tr>
                <td>{l.description}</td>
                <td class="mono tiny">{l.day ?? 'manual'}</td>
                <td class="num">{l.billedSeconds ?? 0}</td>
                <td class="num">{l.rateMinorPerHour ?? 0}</td>
                <td class="num">{money(d, l.amountMinor)}</td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr><td colspan="4">Subtotal</td><td class="num">{money(d, d.totals.subtotalMinor)}</td></tr>
            <tr><td colspan="4">Discount</td><td class="num">{money(d, d.totals.discountMinor)}</td></tr>
            {#each d.totals.taxes as t (t.bps)}
              <tr><td colspan="4">Tax {t.bps} bps</td><td class="num">{money(d, t.amountMinor)}</td></tr>
            {/each}
            <tr><td colspan="4"><strong>Total</strong></td><td class="num"><strong>{money(d, d.totals.totalMinor)}</strong></td></tr>
          </tfoot>
        </table>
        <p class="tiny muted">Drafts have no number. Deleting a draft never frees a number. Issued invoices are immutable — corrections use credit notes.</p>
      </div>
    {/each}
    {#if drafts.length === 0}<div class="panel muted">No drafts. Create one from billable time.</div>{/if}
  {/if}

  {#if tab === 'issued'}
    {#each issued as inv (inv.id)}
      <div class="panel">
        <div class="row">
          <strong class="mono">{inv.number}</strong>
          <span class="badge active">issued</span>
          {#if inv.invoiceKind === 'creditNote'}<span class="tag">credit note for {inv.creditNoteFor}</span>{/if}
          <div class="spacer"></div>
          <strong class="mono">{money(inv, inv.totals.totalMinor)} {inv.currency}</strong>
          <button onclick={() => doPrint(inv)}>Print / Save as PDF</button>
          <button onclick={() => exportInvoiceCsv(inv)}>CSV</button>
          <button onclick={() => exportInvoiceJson(inv)}>JSON</button>
          <button class="ghost" onclick={() => doCreditNote(inv)}>Credit note</button>
        </div>
        <p class="tiny muted">Frozen contents are stored as canonical JSON with a tamper-evident hash chain. Printing uses the browser or Android print dialog; the browser's "Save as PDF" is the PDF path — the app does not generate PDF files.</p>
      </div>
    {/each}
    {#if issued.length === 0}<div class="panel muted">No issued invoices.</div>{/if}
  {/if}

  {#if tab === 'chain'}
    <div class="panel">
      <h3>Invoice hash chain</h3>
      {#if chainState}
        <p class={chainState.valid ? 'chain-ok' : 'chain-broken'}>
          {chainState.valid
            ? `Chain valid — ${chainState.count} record(s) verified locally.`
            : `Chain BROKEN at record index ${chainState.brokenAtIndex}.`}
        </p>
      {/if}
      <button onclick={doVerifyChain}>Verify chain now</button>
      <table class="data" style="margin-top: 0.7rem">
        <thead><tr><th>#</th><th>Invoice</th><th>Issued</th><th class="num">Total</th><th>Hash</th></tr></thead>
        <tbody>
          {#each data.audit as r (r.id)}
            <tr>
              <td>{r.sequence}</td>
              <td class="mono">{r.invoiceNumber}</td>
              <td class="mono tiny">{new Date(r.issuedAtSec * 1000).toISOString().slice(0, 19)}</td>
              <td class="num">{formatFixedDecimal(r.totalMinor, currencyExponent(r.currency))} {r.currency}</td>
              <td class="mono tiny" title={r.recordHash}>{r.recordHash?.slice(0, 16)}…</td>
            </tr>
          {/each}
          {#if data.audit.length === 0}<tr><td colspan="5" class="muted">No issued invoices yet — the chain starts with the first issue.</td></tr>{/if}
        </tbody>
      </table>
    </div>
  {/if}
</div>
