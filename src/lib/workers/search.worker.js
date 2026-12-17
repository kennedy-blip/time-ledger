/**
 * search.worker.js — deterministic query syntax executed off the main
 * thread. Parsed with a hand-written tokenizer; NEVER eval.
 *
 * Syntax:  client:Name  project:Name  tag:tag  billable:yes|no
 *          from:YYYY-MM-DD  to:YYYY-MM-DD  invoiced:yes|no  text:words
 * Bare words are treated as text terms.
 */

/**
 * @param {string} query
 * @returns {{client: string|null, project: string|null, tag: string|null,
 *            billable: boolean|null, from: string|null, to: string|null,
 *            invoiced: boolean|null, text: string[]}}
 */
export function parseQuery(query) {
  const out = {
    client: null,
    project: null,
    tag: null,
    billable: null,
    from: null,
    to: null,
    invoiced: null,
    text: []
  };
  const tokens = String(query ?? '').match(/(?:[^\s"]+|"[^"]*")+/g) ?? [];
  for (const raw of tokens) {
    const token = raw.startsWith('"') && raw.endsWith('"') ? raw.slice(1, -1) : raw;
    const idx = token.indexOf(':');
    if (idx > 0) {
      const key = token.slice(0, idx).toLowerCase();
      const value = token.slice(idx + 1).replace(/^"|"$/g, '');
      switch (key) {
        case 'client':
          out.client = value.toLowerCase();
          break;
        case 'project':
          out.project = value.toLowerCase();
          break;
        case 'tag':
          out.tag = value.toLowerCase();
          break;
        case 'billable':
          if (value === 'yes') out.billable = true;
          else if (value === 'no') out.billable = false;
          break;
        case 'invoiced':
          if (value === 'yes') out.invoiced = true;
          else if (value === 'no') out.invoiced = false;
          break;
        case 'from':
          if (/^\d{4}-\d{2}-\d{2}$/.test(value)) out.from = value;
          break;
        case 'to':
          if (/^\d{4}-\d{2}-\d{2}$/.test(value)) out.to = value;
          break;
        case 'text':
          if (value) out.text.push(value.toLowerCase());
          break;
        default:
          out.text.push(token.toLowerCase());
      }
    } else {
      out.text.push(token.toLowerCase());
    }
  }
  return out;
}

/**
 * @param {Array<object>} entries
 * @param {ReturnType<typeof parseQuery>} q
 * @param {Array<object>} directory for name resolution
 */
export function runSearch(entries, q, directory = []) {
  const nameOf = new Map(directory.map((d) => [d.id, String(d.name ?? '').toLowerCase()]));
  return entries.filter((e) => {
    if (e.deletedAt) return false;
    if (q.client !== null) {
      const name = (nameOf.get(e.clientId) ?? 'unassigned').toLowerCase();
      if (!name.includes(q.client)) return false;
    }
    if (q.project !== null) {
      const name = (nameOf.get(e.projectId) ?? 'unassigned').toLowerCase();
      if (!name.includes(q.project)) return false;
    }
    if (q.tag !== null) {
      const tags = (e.tags ?? []).map((t) => String(t).toLowerCase());
      if (!tags.includes(q.tag)) return false;
    }
    if (q.billable !== null && Boolean(e.billable) !== q.billable) return false;
    if (q.invoiced !== null && Boolean(e.invoiceId) !== q.invoiced) return false;
    if (q.from !== null) {
      const fromSec = Date.parse(`${q.from}T00:00:00Z`) / 1000;
      if (e.endUtcSec <= fromSec) return false;
    }
    if (q.to !== null) {
      const toSec = Date.parse(`${q.to}T00:00:00Z`) / 1000;
      if (e.startUtcSec >= toSec) return false;
    }
    for (const term of q.text) {
      const haystack = `${e.description ?? ''} ${e.notes ?? ''}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });
}

if (typeof self !== 'undefined' && typeof self.postMessage === 'function') {
  self.onmessage = (event) => {
    const { type, id, payload } = event.data ?? {};
    try {
      if (type === 'search') {
        const q = parseQuery(payload.query);
        const results = runSearch(payload.entries ?? [], q, payload.directory ?? []);
        self.postMessage({ type, id, result: { parsed: q, results } });
      } else if (type === 'parse') {
        self.postMessage({ type, id, result: { parsed: parseQuery(payload.query) } });
      } else {
        self.postMessage({ type, id, error: `unknown search type ${type}` });
      }
    } catch (e) {
      self.postMessage({ type, id, error: String(e?.message ?? e) });
    }
  };
}
