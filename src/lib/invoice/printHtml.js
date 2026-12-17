/**
 * printHtml.js — escaped printable invoice HTML with @media print styles.
 * All text is HTML-escaped. Invoices are printed or saved as PDF through the
 * browser or system print dialog — the app never generates PDF files.
 */

import { formatFixedDecimal } from '../money/money.js';
import { currencyExponent } from '../services/directory.js';

/** Escape text for safe HTML interpolation. */
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Build the full printable document for an invoice record (draft or issued).
 * @param {object} invoice
 * @param {object|null} client
 * @param {{generatedAtSec?: number}} opts
 */
export function buildInvoiceHtml(invoice, client, opts = {}) {
  const exp = currencyExponent(invoice.currency);
  const money = (minor) => formatFixedDecimal(minor, exp);
  const lines = invoice.lines ?? [];
  const totals = invoice.totals ?? { subtotalMinor: 0, discountMinor: 0, taxes: [], totalMinor: 0 };
  const generatedAt = new Date((opts.generatedAtSec ?? Math.floor(Date.now() / 1000)) * 1000).toISOString();

  const lineRows = lines
    .map(
      (l) => `<tr>
      <td>${escapeHtml(l.description)}</td>
      <td>${escapeHtml(l.day ?? (l.entryId ? '—' : 'manual'))}</td>
      <td class="num">${l.billedSeconds ?? 0}</td>
      <td class="num">${money(l.rateMinorPerHour ?? 0)}</td>
      <td class="num">${money(l.amountMinor)}</td>
    </tr>`
    )
    .join('\n');

  const taxRows = (totals.taxes ?? [])
    .map(
      (t) =>
        `<tr><td colspan="4">Tax ${escapeHtml(String(t.bps))} bps (non-compounding)</td><td class="num">${money(t.amountMinor)}</td></tr>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(invoice.number ?? 'Invoice draft')} — TIME-LEDGER</title>
<style>
  body { font-family: system-ui, sans-serif; color: #1a2233; margin: 2.2rem; }
  h1 { font-size: 1.45rem; margin: 0 0 0.25rem; }
  .meta { color: #5a6779; font-size: 0.88rem; margin-bottom: 1.2rem; }
  table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
  th, td { border-bottom: 1px solid #d9dfec; padding: 0.45em 0.55em; text-align: left; font-size: 0.92rem; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .totals td { border: none; }
  .totals tr.grand td { font-weight: 700; border-top: 2px solid #1a2233; }
  .scope { margin-top: 1.6rem; font-size: 0.78rem; color: #5a6779; border-top: 1px solid #d9dfec; padding-top: 0.8rem; }
  @media print { body { margin: 0.6rem; } .no-print { display: none; } }
</style>
</head>
<body>
  <h1>${invoice.status === 'issued' ? 'INVOICE' : 'INVOICE DRAFT'} ${escapeHtml(invoice.number ?? '')}</h1>
  <div class="meta">
    ${invoice.status === 'issued' ? `Issued: ${escapeHtml(new Date(invoice.issuedAtMs ?? Date.now()).toISOString())}<br>` : 'Not issued — draft, no number allocated.<br>'}
    ${invoice.invoiceKind === 'creditNote' ? `Credit note for ${escapeHtml(invoice.creditNoteFor ?? '')}<br>` : ''}
    Period: ${escapeHtml(invoice.fromDay ?? '')} → ${escapeHtml(invoice.toDay ?? '')}<br>
    Currency: ${escapeHtml(invoice.currency)}<br>
    Client: ${escapeHtml(client?.name ?? invoice.clientId ?? 'Unassigned')}
    ${client?.billingEmail ? `<br>Billing: ${escapeHtml(client.billingEmail)}` : ''}
  </div>
  <table>
    <thead>
      <tr><th>Description</th><th>Day</th><th class="num">Seconds</th><th class="num">Rate/hour</th><th class="num">Amount</th></tr>
    </thead>
    <tbody>
      ${lineRows}
    </tbody>
    <tfoot class="totals">
      <tr><td colspan="4">Subtotal</td><td class="num">${money(totals.subtotalMinor)}</td></tr>
      <tr><td colspan="4">Discount (${escapeHtml(String(invoice.discountBps ?? 0))} bps)</td><td class="num">${money(totals.discountMinor)}</td></tr>
      ${taxRows}
      <tr class="grand"><td colspan="4">Total</td><td class="num">${money(totals.totalMinor)}</td></tr>
    </tfoot>
  </table>
  <div class="scope">
    Rounding rule recorded on issue: ${escapeHtml(invoice.rounding?.rule ?? 'none')} (unit ${escapeHtml(String(invoice.rounding?.unitMinutes ?? 1))} min, scope ${escapeHtml(invoice.rounding?.scope ?? 'per-entry')}).<br>
    TIME-LEDGER does not provide tax advice, tax-compliance verification, payment processing, accounting-ledger
    integration or multi-currency exchange conversion. This document is printed or saved as PDF through the
    browser or system print dialog; the app does not generate PDF files.<br>
    Generated locally by TIME-LEDGER at ${escapeHtml(generatedAt)}.
  </div>
</body>
</html>`;
}
