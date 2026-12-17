function b(l, s) {
  return Number(s) <= Number(l);
}
function I(l) {
  const s = l
      .filter((t) => !b(t.startSec, t.endSec))
      .map((t) => ({ id: String(t.id), startSec: Number(t.startSec), endSec: Number(t.endSec) }))
      .sort((t, e) => t.startSec - e.startSec || (t.id < e.id ? -1 : t.id > e.id ? 1 : 0)),
    u = [];
  for (let t = 0; t < s.length; t++) {
    const e = s[t];
    for (let a = t + 1; a < s.length; a++) {
      const o = s[a];
      if (o.startSec >= e.endSec) break;
      if (e.startSec < o.endSec && o.startSec < e.endSec) {
        const [f, r] = e.id <= o.id ? [e, o] : [o, e];
        u.push({ aId: f.id, bId: r.id, a: f, b: r });
      }
    }
  }
  return (u.sort((t, e) => (t.aId < e.aId ? -1 : t.aId > e.aId ? 1 : t.bId < e.bId ? -1 : t.bId > e.bId ? 1 : 0)), u);
}
function y(l) {
  return l
    .filter((s) => b(s.startSec, s.endSec))
    .map((s) => ({ id: String(s.id), startSec: Number(s.startSec), endSec: Number(s.endSec) }))
    .sort((s, u) => (s.id < u.id ? -1 : s.id > u.id ? 1 : 0));
}
function w(l, s, u, t) {
  const e = Number(t);
  if (!Number.isInteger(e) || e <= 0) throw new Error('thresholdSeconds must be >= 1');
  const a = Number(s),
    o = Number(u);
  if (o <= a) return [];
  const f = [];
  for (const c of l) {
    const i = Number(c.startSec),
      S = Number(c.endSec);
    S <= i || S <= a || i >= o || f.push([Math.max(i, a), Math.min(S, o)]);
  }
  f.sort((c, i) => c[0] - i[0]);
  const r = [];
  for (const [c, i] of f)
    r.length > 0 && c <= r[r.length - 1][1] ? i > r[r.length - 1][1] && (r[r.length - 1][1] = i) : r.push([c, i]);
  const n = [];
  let d = a;
  for (const [c, i] of r) (c - d >= e && n.push({ startSec: d, endSec: c, seconds: c - d }), (d = Math.max(d, i)));
  return (
    o - d >= e && n.push({ startSec: d, endSec: o, seconds: o - d }),
    n.sort((c, i) => c.startSec - i.startSec),
    n
  );
}
const M = ['none', 'up', 'nearest', 'down'],
  N = [1, 5, 6, 10, 15, 30];
function m(l, s, u) {
  const t = Number(l);
  if (!Number.isInteger(t) || t < 0) throw new Error('roundSeconds expects a non-negative integer');
  const e = Number(u);
  if (!Number.isInteger(e) || e <= 0) throw new Error('unitSeconds must be a positive integer');
  switch (s) {
    case 'none':
      return t;
    case 'up':
      return Math.ceil(t / e) * e;
    case 'nearest':
      return Math.floor((t + Math.floor(e / 2)) / e) * e;
    case 'down':
      return Math.floor(t / e) * e;
    default:
      throw new Error(`unknown rounding rule: ${s}`);
  }
}
function j(l, s, u, t = 'per-entry') {
  const e = l.map((r) => ({ ...r }));
  let a = 0;
  const o = [];
  if (t === 'per-entry')
    for (const r of e) {
      let n = Number(r.endSec) - Number(r.startSec);
      (n < 0 && (n = 0), (a += n));
      const d = m(n, s, u);
      o.push({
        id: String(r.id),
        projectId: r.projectId ?? null,
        localDay: r.localDay ?? null,
        rawSeconds: n,
        roundedSeconds: d
      });
    }
  else if (t === 'per-project-day') {
    const r = new Map();
    for (const n of e) {
      let d = Number(n.endSec) - Number(n.startSec);
      d < 0 && (d = 0);
      const c = `${n.projectId ?? ''}\0${n.localDay ?? ''}`;
      r.has(c) || r.set(c, { projectId: n.projectId ?? null, localDay: n.localDay ?? null, rawSeconds: 0, ids: [] });
      const i = r.get(c);
      ((i.rawSeconds += d), i.ids.push(String(n.id)), (a += d));
    }
    for (const n of r.values()) {
      const d = m(n.rawSeconds, s, u);
      o.push({
        id: [...n.ids].sort().join(','),
        projectId: n.projectId,
        localDay: n.localDay,
        rawSeconds: n.rawSeconds,
        roundedSeconds: d
      });
    }
  } else throw new Error(`unknown rounding scope: ${t}`);
  const f = o.reduce((r, n) => r + n.roundedSeconds, 0);
  return { lines: o, totalRawSeconds: a, totalRoundedSeconds: f };
}
const g = 86400;
function x(l, s) {
  return Number(l) + Number(s) * 60;
}
function h(l, s) {
  return Math.floor(x(l, s) / g);
}
function D(l, s, u) {
  const t = Number(l),
    e = Number(s);
  if (e <= t) return [];
  const a = Number(u),
    o = h(t, a),
    f = h(e - 1, a),
    r = [];
  for (let n = o; n <= f; n++) {
    const d = n * g,
      c = Math.max(t, d - a * 60),
      i = Math.min(e, d + g - a * 60);
    i > c && r.push({ startSec: c, endSec: i, dayIndex: n });
  }
  return r;
}
typeof self < 'u' &&
  typeof self.postMessage == 'function' &&
  (self.onmessage = (l) => {
    const { type: s, id: u, payload: t } = l.data ?? {};
    try {
      switch (s) {
        case 'overlaps': {
          const e = t.entries ?? [],
            a = I(e),
            o = y(e);
          self.postMessage({ type: s, id: u, result: { overlaps: a, invalid: o } });
          break;
        }
        case 'gaps': {
          const e = t.entries ?? [],
            a = w(e, t.windowStartSec, t.windowEndSec, t.thresholdSec);
          self.postMessage({ type: s, id: u, result: { gaps: a } });
          break;
        }
        case 'roundingMatrix': {
          const e = t.entries ?? [],
            a = [];
          for (const o of M)
            for (const f of N)
              for (const r of ['per-entry', 'per-project-day']) {
                const n = j(e, o, f * 60, r);
                a.push({ rule: o, unitMinutes: f, scope: r, ...n });
              }
          self.postMessage({ type: s, id: u, result: { matrix: a } });
          break;
        }
        case 'timesheetAgg': {
          const e = t.entries ?? [],
            a = t.offsetMinutes ?? 0,
            o = new Map(),
            f = new Map();
          let r = 0;
          for (const n of e) {
            const d = D(n.startUtcSec, n.endUtcSec, a);
            for (const c of d) {
              const i = c.endSec - c.startSec;
              ((r += i), o.set(c.dayIndex, (o.get(c.dayIndex) ?? 0) + i));
              const S = n.projectId ?? '';
              f.has(S) || f.set(S, { projectId: n.projectId ?? null, totalSeconds: 0, perDay: new Map() });
              const p = f.get(S);
              ((p.totalSeconds += i), p.perDay.set(c.dayIndex, (p.perDay.get(c.dayIndex) ?? 0) + i));
            }
          }
          self.postMessage({
            type: s,
            id: u,
            result: {
              total: r,
              perDay: [...o.entries()],
              perProject: [...f.entries()].map(([n, d]) => ({
                projectId: d.projectId,
                totalSeconds: d.totalSeconds,
                perDay: [...d.perDay.entries()]
              }))
            }
          });
          break;
        }
        case 'dayIndex': {
          self.postMessage({ type: s, id: u, result: { dayIndex: h(t.utcSeconds, t.offsetMinutes) } });
          break;
        }
        default:
          self.postMessage({ type: s, id: u, error: `unknown aggregation type ${s}` });
      }
    } catch (e) {
      self.postMessage({ type: s, id: u, error: String(e?.message ?? e) });
    }
  });
