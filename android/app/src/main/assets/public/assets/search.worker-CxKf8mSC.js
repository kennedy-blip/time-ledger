function i(r) {
  const e = { client: null, project: null, tag: null, billable: null, from: null, to: null, invoiced: null, text: [] },
    o = String(r ?? '').match(/(?:[^\s"]+|"[^"]*")+/g) ?? [];
  for (const n of o) {
    const t = n.startsWith('"') && n.endsWith('"') ? n.slice(1, -1) : n,
      s = t.indexOf(':');
    if (s > 0) {
      const l = t.slice(0, s).toLowerCase(),
        a = t.slice(s + 1).replace(/^"|"$/g, '');
      switch (l) {
        case 'client':
          e.client = a.toLowerCase();
          break;
        case 'project':
          e.project = a.toLowerCase();
          break;
        case 'tag':
          e.tag = a.toLowerCase();
          break;
        case 'billable':
          a === 'yes' ? (e.billable = !0) : a === 'no' && (e.billable = !1);
          break;
        case 'invoiced':
          a === 'yes' ? (e.invoiced = !0) : a === 'no' && (e.invoiced = !1);
          break;
        case 'from':
          /^\d{4}-\d{2}-\d{2}$/.test(a) && (e.from = a);
          break;
        case 'to':
          /^\d{4}-\d{2}-\d{2}$/.test(a) && (e.to = a);
          break;
        case 'text':
          a && e.text.push(a.toLowerCase());
          break;
        default:
          e.text.push(t.toLowerCase());
      }
    } else e.text.push(t.toLowerCase());
  }
  return e;
}
function c(r, e, o = []) {
  const n = new Map(o.map((t) => [t.id, String(t.name ?? '').toLowerCase()]));
  return r.filter((t) => {
    if (
      t.deletedAt ||
      (e.client !== null && !(n.get(t.clientId) ?? 'unassigned').toLowerCase().includes(e.client)) ||
      (e.project !== null && !(n.get(t.projectId) ?? 'unassigned').toLowerCase().includes(e.project)) ||
      (e.tag !== null && !(t.tags ?? []).map((l) => String(l).toLowerCase()).includes(e.tag)) ||
      (e.billable !== null && !!t.billable !== e.billable) ||
      (e.invoiced !== null && !!t.invoiceId !== e.invoiced)
    )
      return !1;
    if (e.from !== null) {
      const s = Date.parse(`${e.from}T00:00:00Z`) / 1e3;
      if (t.endUtcSec <= s) return !1;
    }
    if (e.to !== null) {
      const s = Date.parse(`${e.to}T00:00:00Z`) / 1e3;
      if (t.startUtcSec >= s) return !1;
    }
    for (const s of e.text) if (!`${t.description ?? ''} ${t.notes ?? ''}`.toLowerCase().includes(s)) return !1;
    return !0;
  });
}
typeof self < 'u' &&
  typeof self.postMessage == 'function' &&
  (self.onmessage = (r) => {
    const { type: e, id: o, payload: n } = r.data ?? {};
    try {
      if (e === 'search') {
        const t = i(n.query),
          s = c(n.entries ?? [], t, n.directory ?? []);
        self.postMessage({ type: e, id: o, result: { parsed: t, results: s } });
      } else
        e === 'parse'
          ? self.postMessage({ type: e, id: o, result: { parsed: i(n.query) } })
          : self.postMessage({ type: e, id: o, error: `unknown search type ${e}` });
    } catch (t) {
      self.postMessage({ type: e, id: o, error: String(t?.message ?? t) });
    }
  });
