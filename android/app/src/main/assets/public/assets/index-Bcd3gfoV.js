(function () {
  const t = document.createElement('link').relList;
  if (t && t.supports && t.supports('modulepreload')) return;
  for (const a of document.querySelectorAll('link[rel="modulepreload"]')) n(a);
  new MutationObserver((a) => {
    for (const i of a)
      if (i.type === 'childList')
        for (const s of i.addedNodes) s.tagName === 'LINK' && s.rel === 'modulepreload' && n(s);
  }).observe(document, { childList: !0, subtree: !0 });
  function r(a) {
    const i = {};
    return (
      a.integrity && (i.integrity = a.integrity),
      a.referrerPolicy && (i.referrerPolicy = a.referrerPolicy),
      a.crossOrigin === 'use-credentials'
        ? (i.credentials = 'include')
        : a.crossOrigin === 'anonymous'
          ? (i.credentials = 'omit')
          : (i.credentials = 'same-origin'),
      i
    );
  }
  function n(a) {
    if (a.ep) return;
    a.ep = !0;
    const i = r(a);
    fetch(a.href, i);
  }
})();
const Ss = !1;
var Ua = Array.isArray,
  kc = Array.prototype.indexOf,
  Mn = Array.prototype.includes,
  ja = Array.from,
  Ji = Object.defineProperty,
  Yr = Object.getOwnPropertyDescriptor,
  xc = Object.getOwnPropertyDescriptors,
  Ic = Object.prototype,
  Ac = Array.prototype,
  ks = Object.getPrototypeOf,
  Mo = Object.isExtensible;
const Zr = () => {};
function Mc(e) {
  for (var t = 0; t < e.length; t++) e[t]();
}
function Ec() {
  var e,
    t,
    r = new Promise((n, a) => {
      ((e = n), (t = a));
    });
  return { promise: r, resolve: e, reject: t };
}
function Tc(e, t) {
  if (Array.isArray(e)) return e;
  if (!(Symbol.iterator in Object(e))) {
    const n = Math.min(t, e.length);
    return Array.from({ length: n }, (a, i) => e[i]);
  }
  const r = [];
  for (const n of e) if ((r.push(n), r.length === t)) break;
  return r;
}
const Je = 2,
  tn = 4,
  Xi = 8,
  Dc = 1 << 24,
  cr = 16,
  Kt = 32,
  qt = 64,
  xs = 128,
  wa = 256,
  Bt = 512,
  Jt = 1024,
  wt = 2048,
  zt = 4096,
  Pt = 8192,
  St = 16384,
  jr = 32768,
  Fn = 1 << 25,
  rn = 65536,
  Sa = 1 << 17,
  $c = 1 << 18,
  Xn = 1 << 19,
  bt = 1 << 25,
  Cc = 1 << 20,
  bn = 1 << 21,
  yn = 1 << 22,
  Qt = 1 << 23,
  Nc = 1 << 27,
  Zt = 1 << 26,
  vn = Symbol('$state'),
  Is = Symbol('component'),
  As = Symbol('attributes'),
  yi = Symbol('class'),
  wi = Symbol('style'),
  Si = Symbol('text'),
  va = Symbol('form reset');
const Rc = 1,
  Pc = 2,
  Ms = 4,
  Oc = 8,
  Bc = 16,
  Uc = 1,
  Es = {},
  Ot = Symbol('uninitialized'),
  Ts = 'http://www.w3.org/1999/xhtml',
  jc = 'http://www.w3.org/2000/svg',
  Lc = 'http://www.w3.org/1998/Math/MathML';
function Fc() {
  console.warn('https://svelte.dev/e/derived_inert');
}
function Hc() {
  console.warn('https://svelte.dev/e/select_multiple_invalid_value');
}
function qc() {
  console.warn('https://svelte.dev/e/svelte_boundary_reset_noop');
}
function Ds(e) {
  return e === this.v;
}
function $s(e, t) {
  return e != e ? t == t : e !== t || (e !== null && typeof e == 'object') || typeof e == 'function';
}
function Cs(e) {
  return !$s(e, this.v);
}
function Vc(e) {
  throw new Error('https://svelte.dev/e/lifecycle_outside_component');
}
function Wc(e, t, r) {
  throw new Error('https://svelte.dev/e/each_key_duplicate');
}
function Kc(e) {
  throw new Error('https://svelte.dev/e/effect_in_teardown');
}
function Gc() {
  throw new Error('https://svelte.dev/e/effect_in_unowned_derived');
}
function zc(e) {
  throw new Error('https://svelte.dev/e/effect_orphan');
}
function Yc() {
  throw new Error('https://svelte.dev/e/effect_update_depth_exceeded');
}
function Ns() {
  throw new Error('https://svelte.dev/e/invalid_bundler_config');
}
function Jc() {
  throw new Error('https://svelte.dev/e/state_descriptors_fixed');
}
function Xc() {
  throw new Error('https://svelte.dev/e/state_prototype_fixed');
}
function Qc() {
  throw new Error('https://svelte.dev/e/state_unsafe_mutation');
}
function Zc() {
  throw new Error('https://svelte.dev/e/svelte_boundary_reset_onerror');
}
let wn = !1,
  eu = !1,
  Qi = !1,
  Jr = [];
function Rs() {
  var e = Jr;
  ((Jr = []), Mc(e));
}
function Hn(e) {
  if (Jr.length === 0 && !Un) {
    var t = Jr;
    queueMicrotask(() => {
      t === Jr && Rs();
    });
  }
  Jr.push(e);
}
function tu() {
  for (; Jr.length > 0;) Rs();
}
const ru = -7169;
function Ft(e, t) {
  e.f = (e.f & ru) | t;
}
function Qn(e) {
  (e.f & Bt) !== 0 || e.edges === null ? Ft(e, Jt) : Ft(e, zt);
}
let Ut = null;
function ka(e) {
  Ut = e;
}
function gt(e, t = !1, r) {
  Ut = { p: Ut, i: !1, c: null, e: null, s: e, x: null, r: it, l: null };
}
function _t(e) {
  var t = Ut,
    r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r) Qs(n);
  }
  return ((t.i = !0), (Ut = t.p), Zi(e));
}
function Zi(e = {}) {
  return (Ji(e, Is, { value: !0 }), e);
}
function Ps() {
  return !0;
}
let Os = null;
function nu(e, t, r, n) {
  var a = t.map(eo);
  {
    n(a);
    return;
  }
}
function au(e) {
  for (; e.merged !== null;) e = e.merged;
  return e;
}
function eo(e) {
  var t = Je | wt;
  return (
    it !== null && (it.f |= Xn),
    {
      ctx: Ut,
      deps: null,
      dv: null,
      edges: null,
      effects: null,
      equals: Ds,
      f: t,
      fn: e,
      reactions: null,
      rv: 0,
      v: Ot,
      wv: 0,
      parent: it,
      ac: null
    }
  );
}
function $e(e) {
  const t = eo(e);
  return (ll(t), t);
}
function iu(e) {
  const t = eo(e);
  return ((t.equals = Cs), t);
}
function ou(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var r = 0; r < t.length; r += 1) ur(t[r]);
  }
}
function to(e) {
  var t = it,
    r = e.parent;
  if (!Ir && r !== null && e.v !== Ot && (r.f & (St | Pt)) !== 0) return (Fc(), Qn(e), e.v);
  Hr(r);
  try {
    return (ou(e), hl(e));
  } finally {
    Hr(t);
  }
}
function xa(e) {
  var t = e;
  if (io(t)) {
    var r = kt?.records,
      n = r?.get(t),
      a = n === void 0 ? null : vl(t);
    if (n !== void 0 && Ti(n.deps, n.dv, a)) {
      if (an(a)) return;
      (r.delete(t), _l(t, n));
    } else to(t);
  }
}
function su(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & Nc) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = Zr), oo(t), no(t));
}
function Bs(e) {
  if (e.effects !== null) for (const t of e.effects) t.teardown && t.fn !== null && Vn(t);
}
let nn = null,
  sn = null,
  ct = null,
  na = null,
  ht = null;
function ki(e) {
  ht = e;
}
function Ia(e) {
  var t = (ht = { reverted_values: new Map(ht?.reverted_values), derived_cache: new Map(), parent: ht });
  for (const [r, n] of e ?? []) t.reverted_values.set(r, n);
  return t;
}
function Us(e) {
  for (var t = ht; t !== null; t = t.parent) (t.reverted_values.delete(e), t.derived_cache.clear());
}
let nt = null,
  xr = null,
  kt = null,
  xi = null;
var lu = new Set();
let Un = !1,
  jn = null,
  pa = null;
var Eo = 0,
  Gr = null,
  ri = 0;
let cu = 1,
  ni = null,
  uu = 0;
const Ii = [],
  Aa = [];
function du(e) {
  for (let t = Aa.length - 1; t >= 0; t--) e.wv >= Aa[t] && Ii[t].push(e);
}
class br {
  id = cu++;
  started = !1;
  linked = !0;
  prev = null;
  next = null;
  async_deriveds = new Map();
  current = new Map();
  previous = new Map();
  records = null;
  folded = [];
  #r = null;
  #s = null;
  #e = new Map();
  #n = [];
  #a = null;
  #i = new Map();
  #t = [];
  #o = new Set();
  #l = new Set();
  is_fork = !1;
  merged = null;
  merge_requests = new Set();
  #I = !1;
  #u = !1;
  constructor() {
    (sn === null ? (nn = sn = this) : ((sn.next = this), (this.prev = sn)), (sn = this));
  }
  #b() {
    return !1;
  }
  #d(t) {
    if (this.#o.has(t)) return !0;
    if (this.#l.has(t)) return !1;
    if ((t.f & bt) !== 0) return !0;
    for (var r = this.folded.length - 1; r >= 0; r--) {
      var n = this.folded[r];
      if (n.#o.has(t)) return !0;
      if (n.#l.has(t)) return !1;
    }
    return !1;
  }
  is_skipped(t) {
    for (var r = t; r !== null; r = r.parent) if (this.#d(r)) return !0;
    return !1;
  }
  is_blocked_by(t, r = null) {
    return !1;
  }
  is_boundary_ready(t) {
    return !0;
  }
  skip_effect(t) {
    (this.#o.add(t), this.#l.delete(t));
  }
  unskip_effect(t) {
    ((this.#o.delete(t) || (!this.#l.has(t) && ((t.f & bt) !== 0 || wn))) && this.revalidate_branch(t), this.#l.add(t));
  }
  get has_skipped_branches() {
    return this.#o.size > 0;
  }
  unskip_new_effect(t) {
    this.#l.add(t);
  }
  revalidate_branch(t) {
    for (var r = t.first; r !== null; r = r.next) {
      var n = r.f;
      (n & (St | Pt)) === 0 &&
        !this.#d(r) &&
        ((n & (Kt | qt | Sa)) === 0 && r.fn !== null && this.schedule(r, zt), this.revalidate_branch(r));
    }
  }
  #p(t) {
    var r = [];
    for (const s of this.#t)
      if (!((s.f & (St | Pt)) !== 0 || (s.f & (wt | zt)) === 0)) {
        for (var n = s, a = !1; n.parent !== null;) {
          n = n.parent;
          var i = n.f;
          if ((i & (qt | Kt)) !== 0) {
            if (n.wv === t) {
              a = !0;
              break;
            }
            n.wv = t;
          }
        }
        a || r.push(n);
      }
    return ((this.#t = []), r);
  }
  #f() {
    for (var t = this; t !== null;) t = t.#y();
  }
  #y() {
    if (((ct = na = this), this.#n.length > 0)) {
      for (const I of this.#n) {
        var t = this.#e.get(I) ?? 0;
        t <= 1 ? this.#e.delete(I) : this.#e.set(I, t - 1);
      }
      this.#n.length = 0;
    }
    if ((ht?.derived_cache.clear(), (this.started = !0), (ni = this.id), this.#i.size > 0)) {
      for (const [I, $] of this.#i) this.#_(I, $);
      this.#i.clear();
    }
    this.activate();
    for (var r = (jn = []), n = [], a = (pa = []); this.#t.length > 0;) {
      Eo++ > 1e3 && (this.#v(), hu());
      var i = ++uu,
        s = this.#p(i);
      (Ii.push(s), Aa.push(i));
      try {
        for (let I = 0; I < s.length; I++) {
          var l = s[I];
          (l.f & St) === 0 && this.#m(l, r, n, i);
        }
      } catch (I) {
        const $ = this.#b();
        if ($) (this.#c(n), this.#c(r), this.#c(this.#t), this.#c(a));
        else {
          for (const E of this.#t) Ft(E, Jt);
          for (const E of a) Ft(E, Jt);
        }
        this.#t = [];
        for (const E of s) js(E);
        throw ($ || this.discard(), I);
      } finally {
        (Ii.pop(), Aa.pop());
      }
      if (this.#t.length > 0) {
        for (const I of n) this.#t.push(I);
        for (const I of r) this.#t.push(I);
        ((n.length = 0), (r.length = 0));
      }
    }
    if (((ct = null), a.length > 0)) {
      var c = br.ensure();
      for (const I of a) (I.f & Jt) === 0 && c.schedule(I, zt);
    }
    if (((jn = null), (pa = null), this.merge_requests.size > 0)) {
      const I = Array.from(this.merge_requests, au)
        .filter(($) => $ !== this && $.linked && !$.is_fork)
        .sort(($, E) => $.id - E.id);
      if ((this.merge_requests.clear(), I.length > 0)) {
        (this.#c(n), this.#c(r));
        for (var d = this, f = I.length; f--;) {
          var v = I[f];
          v !== d && (v.#S(d), (d = v));
        }
        return d;
      }
    }
    const p = this.#w();
    if (p) return (this.#c(n), this.#c(r), p.#S(this), p);
    (this.#x(!0), this.#k(this.#r));
    var m = aa,
      x = pn;
    try {
      aa = !0;
      var D = To(n);
      To(r, D);
    } finally {
      ((aa = m), (pn = x));
    }
    this.#a?.resolve();
    var _ = ct;
    if ((this.#e.size === 0 && (this.#t.length === 0 || _ !== null) && this.#v(), _ !== null && ht !== null))
      for (const [I, $] of ht.reverted_values) _.previous.get(I)?.wv !== $.wv && ht.reverted_values.delete(I);
    return _;
  }
  #h(t) {}
  #m(t, r, n, a) {
    t.wv = a - 1;
    for (var i = t.first; i !== null;) {
      var s = i.f,
        l = (s & (Kt | qt)) !== 0,
        c = l && i.wv < a,
        d = c || (s & (Pt | Sa)) !== 0 || this.#d(i);
      if (!d && i.fn !== null) {
        l ? (s & qt) !== 0 && (i.wv = a - 1) : (s & tn) !== 0 ? r.push(i) : (s & Cc) !== 0 ? n.push(i) : io(i) && Vn(i);
        var f = i.first;
        if (f !== null) {
          i = f;
          continue;
        }
      }
      for (; i !== null;) {
        var v = i.next;
        if (v !== null) {
          i = v;
          break;
        }
        i = i.parent;
      }
    }
  }
  #w() {
    for (var t = this.prev; t !== null; t = t.prev) if (!t.is_fork && this.#A(t)) return t;
    return null;
  }
  #A(t) {
    for (const r of this.current.keys()) if (t.current.has(r)) return !0;
    return !1;
  }
  #S(t) {
    for (const n of t.merge_requests) this.merge_requests.add(n);
    t.merge_requests.clear();
    for (const [n, a] of t.current) {
      if (!this.previous.has(n)) {
        const i = t.previous.get(n);
        i && this.previous.set(n, i);
      }
      this.current.set(n, a);
    }
    for (const [n, a] of t.records ?? [])
      (n.f & cr) === 0 && (this.records?.get(n), (this.records ??= new Map()).set(n, a), t.records?.delete(n));
    if (t.#n.length > 0) {
      for (const n of t.#n) this.#n.push(n);
      t.#n.length = 0;
    }
    if (t.#i.size > 0) {
      for (const [n, a] of t.#i) this.#g(n, a);
      t.#i.clear();
    }
    const r = () => t.discard();
    (this.oncommit(r), this.ondiscard(r), (t.merged = this), t.#v());
  }
  #g(t, r) {
    (r === wt || this.#i.get(t) !== wt) && this.#i.set(t, r);
  }
  #c(t) {
    for (var r = 0; r < t.length; r += 1) {
      var n = t[r],
        a = n.f & (wt | zt);
      a !== 0 && (this.#g(n, n.dv === null ? zt : a), Ft(n, Jt));
    }
  }
  capture(t, r, n, a = !1, i = null) {
    var s = this.previous.get(t),
      l = gu(this, t);
    (s === void 0 &&
      ((s = l?.previous.get(t)),
      s === void 0 &&
        (t.v !== Ot || (t.f & (Je | yn)) === 0) &&
        (s = { v: t.v, wv: t.wv, e: (t.f & Qt) !== 0, assigned: (t.f & Zt) !== 0 }),
      s !== void 0 && this.previous.set(t, s)),
      Ir ? Us(t) : s !== void 0 && (ht?.reverted_values.set(t, s), ht?.derived_cache.clear()));
    var c = { v: r, wv: n ? t.wv : cl(), e: a, assigned: (t.f & Je) !== 0, async: (t.f & yn) !== 0 };
    (this.current.set(t, c),
      aa && (pn ??= new Set()).add(t),
      nt?.set(t, c),
      n && ao(),
      xr?.delete(t),
      !this.is_fork && l !== null && l.previous.set(t, c),
      !this.is_fork && !n && l === null && _u(t, c),
      n || ((Gr = null), (ri = 0), this.mark(t, wt, i), (Gr = null)));
  }
  deactivate() {
    ct = na = nt = xr = kt = null;
  }
  flush() {
    var t = Ia(this.previous);
    try {
      (this.#f(), wn && lu.size > 0);
    } finally {
      ((Eo = 0), (xi = null), (jn = null), (pa = null), (ht = t.parent), this.deactivate());
    }
  }
  discard() {
    (this.#k(this.#s), this.#v(), this.#a?.resolve());
  }
  #M() {}
  commit_writes() {}
  increment(t) {}
  decrement(t) {}
  oncommit(t) {
    (this.#r ??= new Map()).set(t, Or?.size ? Or : null);
  }
  ondiscard(t) {
    (this.#s ??= new Map()).set(t, Or?.size ? Or : null);
  }
  #k(t) {
    t === null ||
      t.size === 0 ||
      (En(() => {
        for (const [n, a] of t) {
          if (a === null) {
            n(this);
            continue;
          }
          var r = Ia();
          for (const [i, s] of a) r.reverted_values.has(i) && r.reverted_values.set(i, s);
          try {
            n(this);
          } finally {
            ht = r.parent;
          }
        }
      }),
      t.clear());
  }
  settled() {
    return (this.#a ??= Ec()).promise;
  }
  static ensure() {
    if (ct === null) {
      const t = (ct = new br());
      na === null &&
        !Un &&
        Hn(() => {
          t.started || t.flush();
        });
    }
    return ct;
  }
  activate() {
    ((ct = this), (kt = this), ni !== this.id && (ni = null));
    {
      nt = xr = null;
      return;
    }
  }
  with_view(t) {
    return kt === this ? t() : bu(() => (this.activate(), t()));
  }
  get_record(t) {
    var r = this.records?.get(t);
    return r;
  }
  mark(t, r, n = null) {
    var a = t.reactions;
    if (a !== null) {
      var i = a.length;
      if (((ri += i), ri > 1e5 && Gr === null && (Gr = new Set()), Gr !== null)) {
        if (Gr.has(t)) return;
        Gr.add(t);
      }
      for (var s = 0; s < i; s++) {
        var l = a[s],
          c = l.f,
          d = (c & wt) === 0;
        if ((c & Je) !== 0) {
          d && Ft(l, r);
          var f = l;
          (xr?.delete(f), this.mark(f, zt, n));
        } else if (d) {
          var v = l;
          ((c & cr) !== 0 && kr !== null && (Ft(v, r), kr.add(v)),
            n !== null ? (Ft(v, r), n.push(v)) : this.schedule(v, r));
        }
      }
    }
  }
  schedule(t, r) {
    if (((xi = t), na === this || (!this.started && !this.is_fork && t === Xe))) {
      this.#_(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && kt === null) {
      this.#_(t, r);
      return;
    }
    ((t.f & bn) === 0 && (r = zt), this.#g(t, r));
  }
  #_(t, r) {
    ((t.f & wt) === 0 && Ft(t, r), this.#t.push(t));
  }
  #x(t = !1) {
    var r = this.records;
    if (r !== null) {
      this.records = null;
      for (const [a, i] of r)
        if ((a.f & (Je | St)) === 0) {
          var n = !1;
          (t && !n && _l(a, i), Ku(a));
        }
    }
  }
  #E() {}
  #v() {
    if (this.linked) {
      var t = this.prev,
        r = this.next;
      (t === null ? (nn = r) : (t.next = r), r === null ? (sn = t) : (r.prev = t), (this.linked = !1), this.#x());
    }
  }
}
let fu = null;
function vu(e) {
  return pu(e);
}
function pu(e) {
  var t = Un,
    r = kt !== ct ? kt : null;
  Un = !0;
  try {
    for (var n; ;) {
      if ((tu(), ct === null)) return n;
      ct.flush();
    }
  } finally {
    ((Un = t), (kt = r));
  }
}
function hu() {
  try {
    Yc();
  } catch (e) {
    Fa(e, xi);
  }
}
var aa = !1,
  pn = null;
let kr = null,
  Or = null;
function mu(e) {
  if ((e.f & (tn | jr)) !== tn) return !1;
  for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return (t.defer_effect(e), !0);
  return !1;
}
function To(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var n = 0; n < r;) {
    var a = e[n++];
    if ((a.f & (St | Pt)) === 0 && !ct?.is_skipped(a) && !mu(a) && io(a)) {
      kr = new Set();
      var i = qn;
      if (
        (Vn(a),
        a.edges === null && a.first === null && a.nodes === null && a.teardown === null && a.ac === null && Wa(a),
        kr?.size > 0)
      ) {
        var s = ht;
        t !== null && Ia(t);
        var l = Or;
        Or = new Map(t);
        try {
          for (const d of kr) {
            if ((d.f & (St | Pt)) !== 0 || ct?.is_skipped(d)) continue;
            const f = [d];
            let v = d.parent;
            for (; v !== null;) (kr.has(v) && (kr.delete(v), f.push(v)), (v = v.parent));
            for (let p = f.length - 1; p >= 0; p--) {
              const m = f[p];
              (m.f & (St | Pt)) !== 0 || ct?.is_skipped(m) || Vn(m);
            }
          }
        } finally {
          ((Or = l), kr?.clear(), (ht = s));
        }
      }
      if (qn !== i && ct !== null && pn !== null)
        for (const d of pn) {
          var c = ct.current.get(d);
          c !== void 0 && c.wv > i && (t ??= new Map()).set(d, c);
        }
    }
    pn?.clear();
  }
  return ((kr = null), t);
}
function gu(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t));) r = r.next;
  return r;
}
function _u(e, t) {
  (ao(), (e.v = t.v), (e.wv = t.wv), (e.f = t.e ? e.f | Qt : e.f & ~Qt), (e.f & Je) !== 0 && ((e.f |= Zt), Qn(e)));
}
function bu(e) {
  var t = nt,
    r = xr,
    n = kt;
  nt = xr = kt = null;
  try {
    return e();
  } finally {
    ((nt = t), (xr = r), (kt = n));
  }
}
function js(e, t) {
  Ft(e, Jt);
  for (var r = e.first; r !== null;) (js(r), (r = r.next));
}
function Ma(e, t) {
  var r = { f: 0, v: e, reactions: null, equals: Ds, rv: 0, wv: 0 };
  return r;
}
function O(e, t) {
  const r = Ma(e);
  return (ll(r), r);
}
function Ls(e, t = !1, r = !0) {
  const n = Ma(e);
  return (t || (n.equals = Cs), n);
}
function ha(e) {
  Xe !== null &&
    (!lr || (Xe.f & Sa) !== 0) &&
    Ps() &&
    (Xe.f & (Je | cr | yn | Sa)) !== 0 &&
    (mr === null || !mr.has(e)) &&
    Qc();
}
function w(e, t, r = !1) {
  return (ha(e), Nr(e, t, r));
}
function Nr(e, t, r = !1) {
  let n = r ? st(t) : t;
  return Ai(e, n, pa);
}
function Ai(e, t, r = null) {
  var n = e.equals(t) && (e.f & Qt) === 0,
    a = nt?.get(e);
  if (!n || (a !== void 0 && (a.e || !e.equals.call(a, t)))) {
    var i = br.ensure();
    ((e.f & (Je | wt | Zt)) === (Je | wt) && to(e),
      i.capture(e, t, n, !1, r),
      it !== null && (it.f & Jt) !== 0 && (it.f & (Kt | qt)) === 0 && (Gt === null ? Lu([e]) : Gt.push(e)));
  } else Ir && Us(e);
  return t;
}
function Do(e) {
  Nr(e, e.v + 1);
}
function ai(e) {
  return (nt?.get(e) ?? e).v;
}
function $o(e) {
  var t = Ir && e.wv <= Ga ? ht?.reverted_values.get(e) : void 0;
  return (t ?? nt?.get(e) ?? e).v;
}
function st(e) {
  if (typeof e != 'object' || e === null || vn in e || Is in e) return e;
  const t = ks(e);
  if (t !== Ic && t !== Ac) return e;
  var r = new Map(),
    n = Ua(e),
    a = O(0),
    i = en,
    s = (c) => {
      if (en === i) return c();
      var d = Xe,
        f = en;
      (yr(null), Oo(i));
      var v = c();
      return (yr(d), Oo(f), v);
    };
  n && r.set('length', O(e.length));
  var l = (c, d) =>
    s(() => {
      var f = d?.writable ? d.value : Ot,
        v = O(f);
      try {
        v.v = st(f);
      } catch {}
      return v;
    });
  return new Proxy(e, {
    defineProperty(c, d, f) {
      ((!('value' in f) || f.configurable === !1 || f.enumerable === !1 || f.writable === !1) && Jc(), ha(a));
      var v = r.get(d);
      return (
        v === void 0
          ? s(() => {
              var p = O(f.value);
              return (r.set(d, p), p);
            })
          : Nr(v, f.value, !0),
        !0
      );
    },
    deleteProperty(c, d) {
      ha(a);
      var f = r.get(d);
      return (f === void 0 && d in c && ((f = l(d, Yr(c, d))), r.set(d, f)), f !== void 0 && (Nr(f, Ot), Do(a)), !0);
    },
    get(c, d, f) {
      if (d === vn) return e;
      var v = r.get(d),
        p = d in c;
      if (
        (v === void 0 &&
          (!p || Yr(c, d)?.writable) &&
          ((v = s(() => {
            var x = st(p ? c[d] : Ot),
              D = O(x);
            return D;
          })),
          r.set(d, v)),
        v !== void 0)
      ) {
        var m = o(v);
        return m === Ot ? void 0 : m;
      }
      return Reflect.get(c, d, f);
    },
    getOwnPropertyDescriptor(c, d) {
      this.has?.(c, d);
      var f = Reflect.getOwnPropertyDescriptor(c, d),
        v = r.get(d);
      if (v !== void 0) {
        var p = o(v);
        if (p === Ot) return;
        if (f && 'value' in f) f.value = p;
        else return { enumerable: !0, configurable: !0, value: p, writable: !0 };
      }
      return f;
    },
    has(c, d) {
      if (d === vn) return !0;
      var f = r.get(d),
        v = f === void 0 && Reflect.has(c, d);
      if (f !== void 0 || ((it !== null || Xe !== null) && (!v || Yr(c, d)?.writable))) {
        f === void 0 &&
          ((f = s(() => {
            var m = v ? st(c[d]) : Ot,
              x = O(m);
            return x;
          })),
          r.set(d, f));
        var p = o(f);
        return p !== Ot;
      }
      return v;
    },
    set(c, d, f, v) {
      ha(a);
      var p = r.get(d),
        m = d in c;
      if (n && d === 'length')
        for (var x = f; x < ai(p); x += 1) {
          var D = r.get(x + '');
          (D === void 0 && x in c && ((D = l(x + '', Yr(c, x))), r.set(x + '', D)), D !== void 0 && Nr(D, Ot));
        }
      var _ = Yr(c, d);
      if (p === void 0) (!m || _?.writable) && ((p = l(d, _)), Nr(p, st(f)), r.set(d, p));
      else {
        m = ai(p) !== Ot;
        var I = s(() => st(f));
        Nr(p, I);
      }
      if ((_?.set && _.set.call(v, f), !m)) {
        if (n && typeof d == 'string') {
          var $ = r.get('length'),
            E = Number(d);
          Number.isInteger(E) && E >= ai($) && Nr($, E + 1);
        }
        Do(a);
      }
      return !0;
    },
    ownKeys(c) {
      o(a);
      var d = Reflect.ownKeys(c).filter((p) => {
        var m = r.get(p);
        return m === void 0 || $o(m) !== Ot;
      });
      for (var [f, v] of r) $o(v) !== Ot && !(f in c) && d.push(f);
      return d;
    },
    setPrototypeOf() {
      Xc();
    }
  });
}
function Co(e) {
  try {
    if (e !== null && typeof e == 'object' && vn in e) return e[vn];
  } catch {}
  return e;
}
function ro(e, t) {
  return Object.is(Co(e), Co(t));
}
var No,
  Fs = Ns,
  Hs = Ns;
function yu() {
  if (No === void 0) {
    No = window;
    var e = Element.prototype,
      t = Node.prototype,
      r = Text.prototype;
    ((Fs = Yr(t, 'firstChild').get),
      (Hs = Yr(t, 'nextSibling').get),
      Mo(e) && ((e[yi] = void 0), (e[As] = null), (e[wi] = void 0), (e.__e = void 0)),
      Mo(r) && (r[Si] = void 0));
  }
}
function Sn() {
  return document.createTextNode('');
}
function sr(e) {
  return Fs.call(e);
}
function Zn(e) {
  return Hs.call(e);
}
function h(e, t) {
  return sr(e);
}
function Tt(e, t = !1) {
  {
    var r = sr(e);
    return ku(r) && Ys(r) === '' ? Zn(r) : r;
  }
}
function M(e, t = !1) {
  return sr(e);
}
function u(e, t = 1, r = !1) {
  let n = e;
  for (; t--;) n = Zn(n);
  return n;
}
function wu(e) {
  e.textContent = '';
}
function qs() {
  if (Or === null) return !1;
  var e = it.f;
  return (e & jr) !== 0;
}
function Vs(e, t, r) {
  return t == null || t === Ts
    ? r
      ? document.createElement(e, { is: r })
      : document.createElement(e)
    : r
      ? document.createElementNS(t, e, { is: r })
      : document.createElementNS(t, e);
}
function Ea() {
  return document.createDocumentFragment();
}
function Su(e = '') {
  return document.createComment(e);
}
function Ws(e, t, r = '') {
  if (t.startsWith('xlink:')) {
    e.setAttributeNS('http://www.w3.org/1999/xlink', t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function ku(e) {
  return e instanceof Comment;
}
function Ks(e) {
  return e.nodeName;
}
function Ta(e) {
  return e.lastChild;
}
function Gs(e) {
  return e.parentNode;
}
function Lr(e, t) {
  return e.appendChild(t);
}
function kn(e, t) {
  e.before(t);
}
function zs(e) {
  e.remove();
}
function xu(e, t) {
  return e.removeChild(t);
}
function Iu(e, t) {
  e.nodeValue = t;
}
function Ys(e) {
  return e.nodeValue;
}
function Au(e, t) {
  e.value = t ?? '';
}
function Mu(e, t) {
  e.checked = t;
}
function Eu(e, t) {
  return e.getAttribute(t);
}
function La(e, t) {
  e.removeAttribute(t);
}
function Tu(e, t) {
  return e.hasAttribute(t);
}
function Mi(e, t) {
  e.innerHTML = t;
}
function Js(e, t) {
  return document.importNode(e, t);
}
function Xs(e, t, r, n) {
  e.addEventListener(t, r, n);
}
function Du(e, t, r, n) {
  e.removeEventListener(t, r, n);
}
function $u(e, t) {
  e.style.cssText = t;
}
function Cu(e, t, r) {
  e.classList.toggle(t, r);
}
function Nu(e) {
  var t = it;
  if (t === null) return e;
  if ((t.f & jr) === 0 && (t.f & tn) === 0) throw e;
  Fa(e, t);
}
function Fa(e, t) {
  if (e === Es) throw e;
  if (!(t !== null && (t.f & St) !== 0)) {
    for (; t !== null;) {
      if ((t.f & xs) !== 0 && (t.f & (St | Fn)) === 0) {
        if ((t.f & jr) === 0) throw e;
        try {
          t.b.error(e);
          return;
        } catch (r) {
          e = r;
        }
      }
      t = t.parent;
    }
    throw e;
  }
}
function Ru(e) {
  (it === null && (Xe === null && zc(), Gc()), Ir && Kc());
}
function Pu(e, t) {
  var r = t.last;
  r === null ? (t.last = t.first = e) : ((r.next = e), (e.prev = r), (t.last = e));
}
function Wr(e, t) {
  var r = it;
  r !== null && (r.f & Pt) !== 0 && (e |= Pt);
  var n = {
      ctx: Ut,
      deps: null,
      dv: null,
      edges: null,
      nodes: null,
      f: e | wt | Bt,
      first: null,
      fn: t,
      last: null,
      next: null,
      parent: r,
      b: r && r.b,
      prev: null,
      teardown: null,
      wv: 0,
      ac: null,
      r: Os
    },
    a = n;
  if ((e & tn) !== 0) jn !== null ? jn.push(n) : br.ensure().schedule(n, wt);
  else if (t !== null) {
    try {
      Vn(n);
    } catch (s) {
      throw (ur(n), s);
    }
    a.edges === null &&
      a.teardown === null &&
      a.nodes === null &&
      a.first === a.last &&
      (a.f & Xn) === 0 &&
      ((a = a.first), (e & cr) !== 0 && (e & rn) !== 0 && a !== null && (a.f |= rn));
  }
  if (a !== null && ((a.parent = r), r !== null && Pu(a, r), Xe !== null && (Xe.f & Je) !== 0 && (e & qt) === 0)) {
    var i = Xe;
    (i.effects ??= []).push(a);
  }
  return n;
}
function Ou() {
  return Xe !== null && !lr;
}
function Ha(e) {
  const t = Wr(Xi, null);
  return (Ft(t, Jt), (t.teardown = e), t);
}
function Fr(e) {
  Ru();
  var t = it.f,
    r = !Xe && (t & Kt) !== 0 && Ut !== null && !Ut.i;
  if (r) {
    var n = Ut;
    (n.e ??= []).push(e);
  } else return Qs(e);
}
function Qs(e) {
  return Wr(tn, e);
}
function Bu(e) {
  br.ensure();
  const t = Wr(qt | Xn, e);
  return (r = {}) =>
    new Promise((n) => {
      r.outro
        ? xn(t, () => {
            (ur(t), n(void 0));
          })
        : (ur(t), n(void 0));
    });
}
function Zs(e) {
  return Wr(tn, e);
}
function qa(e, t = 0) {
  return Wr(Xi | t, e);
}
function ee(e, t = [], r = [], n = []) {
  nu(n, t, r, (a) => {
    Wr(Xi, () => {
      e(...a.map(o));
    });
  });
}
function Va(e, t = 0) {
  var r = Wr(cr | t, e);
  return r;
}
function Br(e) {
  return Wr(Kt | Xn, e);
}
function el(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = Ir,
      n = Ga,
      a = ht,
      i = Xe;
    (Po(!0), yr(null));
    try {
      t.call(null);
    } catch (s) {
      Fa(s, e.parent);
    } finally {
      (Po(r, n), ki(a), yr(i));
    }
  }
}
function no(e, t = !1, r = null) {
  var n = r === null ? e.first : r.next;
  for (r === null && (e.first = e.last = null); n !== null;) {
    var a = n.next;
    ((n.f & qt) !== 0 ? (r !== null && Wa(n), tl(n)) : ur(n, t), (n = a));
  }
}
function Uu(e) {
  for (var t = e.first; t !== null;) {
    var r = t.next;
    ((t.f & qt) !== 0 ? (Wa(t), tl(t)) : (t.f & Kt) === 0 && ur(t), (t = r));
  }
}
function tl(e) {
  ((e.parent = e.prev = e.next = null), du(e));
}
function ur(e, t = !0) {
  var r = !1;
  ((t || (e.f & $c) !== 0) && e.nodes !== null && e.nodes.end !== null && (rl(e.nodes.start, e.nodes.end), (r = !0)),
    (e.f |= Fn),
    no(e, t && !r),
    oo(e));
  var n = e.nodes && e.nodes.t;
  if (n !== null) for (const i of n) i.stop();
  (el(e), (e.f ^= Fn), (e.f |= St));
  var a = e.parent;
  (a !== null && a.first !== null && Wa(e),
    (e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null));
}
function rl(e, t) {
  for (; e !== null;) {
    var r = e === t ? null : Zn(e);
    (zs(e), (e = r));
  }
}
function Wa(e) {
  var t = e.parent,
    r = e.prev,
    n = e.next;
  (r !== null && (r.next = n),
    n !== null && (n.prev = r),
    t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r)));
}
function xn(e, t, r = !0) {
  var n = [];
  ((e.f |= wa), nl(e, n, !0));
  var a = () => {
      (r && ur(e), t && t());
    },
    i = n.length;
  if (i > 0) {
    var s = ht,
      l = () => {
        if (!--i) {
          var d = ht;
          try {
            (s && (s.derived_cache.clear(), ki(s)), a());
          } finally {
            s && ki(d);
          }
        }
      };
    for (var c of n) c.out(l);
  } else a();
}
function nl(e, t, r) {
  if ((e.f & Pt) === 0) {
    e.f ^= Pt;
    var n = e.nodes && e.nodes.t;
    if (n !== null) for (const l of n) (l.is_global || r) && t.push(l);
    for (var a = e.first; a !== null;) {
      var i = a.next;
      if ((a.f & (qt | bt)) === 0) {
        var s = (a.f & rn) !== 0 || ((a.f & Kt) !== 0 && (e.f & cr) !== 0);
        nl(a, t, s ? r : !1);
      }
      a = i;
    }
  }
}
function Ur(e) {
  if ((e.f & (wa | Pt)) !== 0) {
    var t = (e.f & bt) === 0;
    (t && (e.f &= ~wa), al(e, !0, t));
  }
}
function al(e, t, r) {
  e.f &= ~Pt;
  var n = wn;
  ((e.f & Jt) === 0 || n) && br.ensure().schedule(e, zt);
  for (var a = e.first; a !== null;) {
    var i = a.next,
      s = (a.f & rn) !== 0 || (a.f & Kt) !== 0;
    ((a.f & (wa | qt | bt)) === 0 && al(a, s ? t : !1, r), (a = i));
  }
  var l = e.nodes && e.nodes.t;
  if (r && l !== null) for (const c of l) (c.is_global || t) && c.in();
}
function il(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null;) {
      var a = r === n ? null : Zn(r);
      (Lr(t, r), (r = a));
    }
}
let Ro = !1;
function ju() {
  Ro ||
    ((Ro = !0),
    Xs(
      document,
      'reset',
      (e) => {
        Promise.resolve().then(() => {
          if (!e.defaultPrevented) for (const t of e.target.elements) t[va]?.();
        });
      },
      { capture: !0 }
    ));
}
function ol(e) {
  var t = Xe,
    r = it;
  (yr(null), Hr(null));
  try {
    return e();
  } finally {
    (yr(t), Hr(r));
  }
}
function Ka(e, t, r, n = r) {
  e.addEventListener(t, () => ol(r));
  const a = e[va];
  (a
    ? (e[va] = () => {
        (a(), n(!0));
      })
    : (e[va] = () => n(!0)),
    ju());
}
let Ir = !1,
  Ga = 0;
function Po(e, t = qn) {
  ((Ir = e), (Ga = t));
}
let sl = { v: void 0, wv: 0, e: !1, assigned: !1 },
  Xe = null,
  ii = null,
  lr = !1;
function yr(e) {
  Xe = e;
}
let it = null;
function Hr(e) {
  it = e;
}
let mr = null;
function ll(e) {
  Xe !== null && ((Xe.f & bn) !== 0 || (Xe.f & Je) !== 0) && (mr ??= new Set()).add(e);
}
let mt = null,
  Vt = 0,
  hn = null,
  Gt = null;
function Lu(e) {
  Gt = e;
}
let qn = 1,
  Xr = 0,
  en = Xr;
function Oo(e) {
  en = e;
}
let gr = 0,
  mn = null,
  Ei = 0;
function ao() {
  gr !== 0 && (mn?.clear(), Ei++);
}
function Fu() {
  ((gr = 0), (mn = null));
}
function cl(e = !1) {
  return (e || ao(), ++qn);
}
function ul(e) {
  return nt === null ? (xa(e), e.wv) : (e.f & Je) !== 0 ? e.wv : (nt.get(e) ?? e).wv;
}
function Ti(e, t, r = null) {
  if (e !== null) {
    gr !== 0 && nt !== null && ((gr += t.length), gr > 1e5 && (mn ??= new Map()));
    for (var n = 0; n < t.length; n++) {
      var a = ul(e[n]);
      if (an(r)) return !0;
      if (a !== t[n]) return !1;
    }
  }
  return !0;
}
function dl(e, t, r = null, n = null) {
  if (e !== null)
    for (var a = 0; a < e.length; a++) {
      if (an(r)) return !1;
      var i = e[a];
      if ((i.f & Je) === 0) {
        if (ul(i) > t) return !0;
        continue;
      }
      var s = i;
      if ((nt === null ? xa(i) : (s = i), an(r))) return !1;
      if (s.wv > t) {
        var l = s === i ? (i.f & Zt) !== 0 : !('dv' in s);
        if (l) return !0;
        if (n === null) n = new Set();
        else if (n.has(s)) continue;
        if (dl(s.deps, t, r, n)) return !0;
        n.add(s);
      }
    }
  return !1;
}
function fl(e) {
  return ((e.f & (cr | yn)) !== 0 && kt?.get_record(e)) || e;
}
function vl(e) {
  var t = (e.f & Je) !== 0 ? e.parent : e;
  return an(t) ? null : t;
}
function an(e) {
  return e !== null && (e.f & St) !== 0;
}
function io(e) {
  var t = e.f;
  if ((t & (wt | zt)) === 0) return !1;
  if ((t & (wt | Zt)) === wt) return !0;
  var r = vl(e);
  if ((t & Zt) !== 0) {
    if (dl(e.deps, e.wv, r)) return !0;
  } else {
    var n = fl(e),
      a = n.deps,
      i = n.dv;
    if (i === null) return !0;
    if (nt === null) {
      var s = gr !== 0,
        l = Ei;
      if (s && ((gr += i.length), gr > 1e5 && ((mn ??= new Map()), (t & Bt) === 0 && mn.get(e) === null))) return !1;
      if (!Ti(a, i, r)) return !0;
      s && (t & (Bt | Je)) === Je && l === Ei && !an(r) && mn?.set(e, null);
    } else if (!Ti(a, i, r)) return !0;
  }
  return (an(r) || ((t & Bt) !== 0 && Ft(e, Jt)), !1);
}
function pl(e, t, r) {
  var n = e.reactions;
  if (n !== null && !(mr !== null && mr.has(e)))
    for (var a = r === void 0 ? wt : zt, i = 0; i < n.length; i++) {
      var s = n[i];
      if ((s.f & Je) !== 0) {
        var l = s;
        if (((r ??= new Set()), r.has(l))) continue;
        (r.add(l), pl(l, t, r));
      } else t === s && br.ensure().schedule(t, a);
    }
}
let cn = null;
function Hu(e) {
  return (e & yn) === 0 && (e & (cr | jr)) !== (cr | jr) ? !1 : kt !== null && kt === ct;
}
function hl(e) {
  var t = mt,
    r = Vt,
    n = hn,
    a = Gt,
    i = Xe,
    s = ii,
    l = mr,
    c = Ut,
    d = lr,
    f = en,
    v = e.f;
  ((mt = null),
    (Vt = 0),
    (hn = null),
    (Gt = null),
    (Xe = (v & (Kt | qt)) === 0 ? e : null),
    (mr = null),
    (ii = e),
    ka(e.ctx),
    (lr = !1),
    (en = ++Xr));
  var p = cn;
  cn = null;
  try {
    e.f |= bn;
    var m = e.fn,
      x = m();
    if (
      ((e.f |= jr),
      Bo(e, v, x, !1),
      Ps() && Gt !== null && !lr && (mt !== null || Vt > 0) && (e.f & (Je | zt | wt)) === 0)
    )
      for (var D = 0; D < Gt.length; D++) pl(Gt[D], e);
    return (i !== null && i !== e && Gt !== null && (a === null ? (a = Gt) : a.push(...Gt)), x);
  } catch (I) {
    var _ = I;
    try {
      _ = Nu(I);
    } finally {
      Bo(e, v, _, _ === I);
    }
    return _;
  } finally {
    if ((cn?.signal, s !== null && s !== e)) {
      if ((Xr++, s.deps !== null)) for (let I = 0; I < r; I += 1) s.deps[I].rv = Xr;
      if (t !== null) for (const I of t) I.rv = Xr;
    }
    ((e.f ^= bn),
      (mt = t),
      (Vt = r),
      (hn = n),
      (Gt = a),
      (Xe = i),
      (ii = s),
      (mr = l),
      ka(c),
      (lr = d),
      (en = f),
      (cn = p));
  }
}
function Bo(e, t, r, n) {
  var a = e.deps,
    i = Vt + (mt === null ? 0 : mt.length),
    s = e.dv;
  if ((e.f & St) === 0) {
    if ((t & Je) !== 0 && Ir) {
      for (var l = 0, c = 0; c < i; c++) {
        var d = c < Vt ? a[c] : mt[c - Vt];
        l = Math.max(l, xl(d));
      }
      sl = { v: r, wv: l, e: n, assigned: (t & Zt) !== 0 };
      return;
    }
    if (
      ((t & Je) !== 0 && nt === null && nn !== null && nn.next !== null && gl(e, t),
      mt === null && nt === null && s !== null && i === a?.length && e.edges === a && (t & (cr | yn)) === 0)
    ) {
      for (var f = 0; f < i; f++) s[f] = a[f].wv;
      (s.length !== i && (s.length = i), (t & Je) !== 0 && ml(e, r, n));
      return;
    }
    qu(e, t, i, r, n);
  }
}
function ml(e, t, r) {
  var n = e.f & ~Zt;
  ((r || (n & Qt) !== 0 || !e.equals(t)) && ((e.v = t), (e.wv = cl(!0)), (n = r ? n | Qt : n & ~Qt)), (e.f = n), Qn(e));
}
function qu(e, t, r, n, a) {
  var i = Hu(t);
  if (nt !== null && (t & Je) !== 0) {
    var s = nt.get(e);
    s !== void 0 && s.wv !== e.wv && (i = !0);
  }
  var l = e.deps,
    c = l;
  (mt !== null || Vt !== l?.length) && (c = Vt === 0 ? mt : l.slice(0, Vt).concat(mt ?? []));
  for (var d = !i && nt === null && e.dv !== null ? e.dv : [], f = 0; f < r; f++) {
    var v = c[f];
    ((d[f] = Vu(v)), nt !== null && (t & Je) !== 0 && (d[f] !== v.wv || (v.f & (Je | Jt)) === Je) && (i = !0));
  }
  (d.length !== r && (d.length = r), !i && nt !== null && (t & Je) !== 0 && gl(e, t));
  var p = i || bl(e),
    m = Ou() && (e.f & Bt) !== 0,
    x = e.edges;
  if (i && x !== null) {
    if (mt !== null) {
      e.edges = x = x.slice();
      for (v of mt) Mn.call(x, v) || (x.push(v), m && (v.reactions ??= []).push(e));
    }
  } else if (!p && x === l) {
    if (x !== null) for (f = Vt; f < x.length; f++) Da(e, x[f]);
    if (m && mt !== null) for (v of mt) (v.reactions ??= []).push(e);
    e.edges = c;
  } else {
    var D = new Set(c);
    if (p) for (var _ = nn; _ !== null; _ = _.next) for (v of _.records?.get(e)?.deps ?? []) D.add(v);
    var I = p ? Array.from(D) : c;
    for (v of x ?? []) D.delete(v) || Da(e, v);
    if (m) for (v of D) (v.reactions ??= []).push(e);
    e.edges = I;
  }
  if (i) {
    var $ = kt;
    ($.records ??= new Map()).set(
      e,
      (t & Je) !== 0 ? { deps: c, dv: d, v: n, e: a, wv: Wu(e), ac: cn } : { deps: c, dv: d, ac: cn }
    );
  } else ((e.deps = c), (e.dv = d), (t & Je) !== 0 && (ml(e, n, a), kt?.records?.delete(e)));
}
function gl(e, t) {
  var r = e.dv;
  if (!(r === null || r.length === 0 || (t & Zt) !== 0))
    for (var n, a = nn; a !== null; a = a.next)
      a !== kt &&
        !a.records?.has(e) &&
        ((n ??= { deps: e.deps, dv: r.slice(), v: e.v, wv: e.wv, e: (t & Qt) !== 0 }),
        (a.records ??= new Map()).set(e, n));
}
function Vu(e) {
  if (nt === null) return e.wv;
  if ((e.f & Je) !== 0) {
    var t = xr,
      r = t.get(e);
    return r !== void 0 ? r.wv : (hn?.get(e) ?? -1);
  }
  return (nt.get(e) ?? e).wv;
}
function Wu(e, t, r, n) {
  return e.wv;
}
function _l(e, t) {
  if (((e.deps = t.deps), (e.dv = (e.f & Je) !== 0 ? t.dv.slice() : t.dv), (e.f & Je) !== 0)) {
    var r = e;
    ((r.v = t.v), (r.wv = t.wv), (r.f = (t.e ? r.f | Qt : r.f & ~Qt) & ~Zt), Qn(r));
  }
  ((e.ac = t.ac ?? null), (t.ac = null));
}
function bl(e) {
  for (var t = nn; t !== null; t = t.next) if (t.records?.has(e)) return !0;
  return !1;
}
function Ku(e) {
  var t = e.edges,
    r = e.deps;
  if (!(t === r || bl(e))) {
    for (var n of t) (r === null || !Mn.call(r, n)) && Da(e, n);
    e.edges = r;
  }
}
function yl(e, t) {
  var r = (e.reactions ??= []);
  Mn.call(r, t) || r.push(t);
}
function Da(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = kc.call(r, e);
    if (n !== -1) {
      var a = r.length - 1;
      a === 0 ? (r = t.reactions = null) : ((r[n] = r[a]), r.pop());
    }
  }
  if (r === null && (t.f & Je) !== 0 && (mt === null || !Mn.call(mt, t))) {
    var i = t;
    ((i.f & Bt) !== 0 && ((i.f ^= Bt), xr?.delete(i)), i.v !== Ot && Qn(i), su(i), oo(i));
  }
}
function oo(e) {
  var t = e.edges;
  if (t !== null) for (var r = 0; r < t.length; r++) Da(e, t[r]);
}
function Vn(e) {
  var t = e.f;
  if ((t & St) === 0) {
    Ft(e, Jt);
    var r = it;
    it = e;
    try {
      if (((t & (cr | Dc)) !== 0 ? Uu(e) : no(e), el(e), (e.f & St) !== 0)) return;
      var n = hl(e);
      ((e.teardown = typeof n == 'function' ? n : null), (t & (Kt | qt)) === 0 && (e.wv = qn));
      var a;
      Ss && eu && (e.f & wt) !== 0 && e.edges;
    } finally {
      it = r;
    }
  }
}
async function wl() {
  (await Promise.resolve(), vu());
}
function o(e) {
  var t = e.f,
    r = (t & Je) !== 0,
    n = !1,
    a = null;
  if (Xe !== null && !lr) {
    var i = it !== null && (it.f & St) !== 0;
    if (!i && (mr === null || !mr.has(e))) {
      n = r && (e.f & Bt) === 0 && (Xe.f & Bt) !== 0;
      var s = Xe.deps;
      if ((Xe.f & bn) !== 0)
        e.rv < Xr &&
          ((e.rv = Xr), mt === null && s !== null && s[Vt] === e ? Vt++ : mt === null ? (mt = [e]) : mt.push(e));
      else {
        a = Xe;
        var l = Xe.edges;
        ((l === null || !Mn.call(l, e)) && (Xe.edges = l === null ? [e] : [...l, e]), yl(e, Xe));
      }
    }
  }
  if (Ir) {
    var c = kl(e);
    if (c !== void 0) {
      if (c.e) throw c.v;
      return c.v;
    }
  }
  var d;
  if (r) {
    var f = e,
      v = (f.f & jr) === 0;
    if ((n && (f.f |= Bt), (t & Bt) === 0 && !v && gr === 0)) {
      gr = 1;
      try {
        nt === null ? xa(f) : (d = f);
      } finally {
        Fu();
      }
    } else nt === null ? xa(f) : (d = f);
    if (d !== void 0 && (f.f & Bt) === 0 && Xe !== null && !lr && (Xe.f & bn) !== 0) {
      var p = (hn ??= new Map()).get(f);
      hn.set(f, p === void 0 || p === d.wv ? d.wv : -1);
    }
    n && !v && (Bs(f), Sl(f));
  } else nt !== null && (d = nt.get(e));
  if ((a !== null && Gu(a, e, d === void 0 ? e.wv : d.wv), d !== void 0 && d !== e)) {
    if (d.e) throw d.v;
    return d.v;
  }
  if ((e.f & Qt) !== 0) throw e.v;
  return e.v;
}
function Gu(e, t, r) {
  var n = fl(e),
    a = n.deps;
  n.dv !== null && (a === null || !Mn.call(a, t)) && ((n.deps = a === null ? [t] : [...a, t]), n.dv.push(r));
}
function Sl(e) {
  if (((e.f |= Bt), e.edges !== null))
    for (const t of e.edges) (yl(t, e), (t.f & Je) !== 0 && (t.f & Bt) === 0 && (Bs(t), Sl(t)));
}
function kl(e) {
  var t = e.wv > Ga ? void 0 : ht?.reverted_values.get(e);
  if ((e.f & Je) === 0) return t;
  var r = e,
    n = (ht ?? Ia()).derived_cache,
    a = n.get(r);
  if (a !== void 0) return a;
  var i = t ?? nt?.get(r),
    s = i === void 0 ? (r.f & Zt) !== 0 : i.assigned,
    l = i === void 0 && !s ? r.dv : null,
    c = r.deps ?? [],
    d = s || l !== null,
    f = l?.length ?? c.length;
  i ??= { v: r.v, wv: r.wv, e: (r.f & Qt) !== 0, assigned: (r.f & Zt) !== 0 };
  for (var v = 0; d && v < f; v++) {
    var p = xl(c[v]);
    d = l === null ? p <= i.wv : p === l[v];
  }
  return (
    d ? (a = i) : (to(r), (a = sl), i.wv < a.wv && !i.e && !a.e && r.equals.call(i, a.v) && (a.wv = i.wv)),
    n.set(r, a),
    a
  );
}
function xl(e) {
  return (kl(e) ?? nt?.get(e) ?? e).wv;
}
function En(e) {
  var t = lr;
  try {
    return ((lr = !0), e());
  } finally {
    lr = t;
  }
}
const zu = ['touchstart', 'touchmove'];
function Yu(e) {
  return zu.includes(e);
}
const Rn = Symbol('events'),
  ma = Symbol('propagation stopped at'),
  Il = new Set(),
  Di = new Set();
function Ju(e, t, r, n = {}) {
  function a(...i) {
    var s = i[0];
    if ((n.capture || $i.call(t, s), n.capture || s[ma] !== t)) return ol(() => r?.call(this, s));
  }
  return (Xs(t, e, a, n), a);
}
function Pn(e, t, r, n, a) {
  var i = { capture: n, passive: a },
    s = Ju(e, t, r, i);
  (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) &&
    Ha(() => {
      Du(t, e, s, i);
    });
}
function F(e, t, r) {
  (t[Rn] ??= {})[e] = r;
}
function Dt(e) {
  for (var t = 0; t < e.length; t++) Il.add(e[t]);
  for (var r of Di) r(e);
}
const ia = new Map();
function Xu(e) {
  var t = new Set(),
    r = (n) => {
      for (var a = 0; a < n.length; a++) {
        var i = n[a];
        if (!t.has(i)) {
          t.add(i);
          var s = Yu(i);
          for (const d of [e, document]) {
            var l = ia.get(d);
            l === void 0 && ((l = new Map()), ia.set(d, l));
            var c = l.get(i);
            c === void 0 ? (d.addEventListener(i, $i, { passive: s }), l.set(i, 1)) : l.set(i, c + 1);
          }
        }
      }
    };
  return (
    r(ja(Il)),
    Di.add(r),
    () => {
      for (var n of t)
        for (const s of [e, document]) {
          var a = ia.get(s),
            i = a.get(n);
          --i == 0 ? (s.removeEventListener(n, $i), a.delete(n), a.size === 0 && ia.delete(s)) : a.set(n, i);
        }
      Di.delete(r);
    }
  );
}
let oi = null,
  si = !1;
function $i(e) {
  var t = this,
    r = e.cancelBubble;
  if (!(r && e[ma] === t)) {
    r || delete e[ma];
    var n = t.ownerDocument,
      a = e.type,
      i = e.composedPath?.() || [],
      s = i[0] || e.target;
    ((oi = e),
      si ||
        ((si = !0),
        setTimeout(() => {
          ((si = !1), (oi = null));
        })));
    var l = 0,
      c = oi === e && e[Rn];
    if (c) {
      var d = i.indexOf(c);
      if (d !== -1 && (t === document || t === window)) {
        e[Rn] = t;
        return;
      }
      var f = i.indexOf(t);
      if (f === -1) return;
      d <= f && (l = d);
    }
    if (((s = i[l] || e.target), s !== t)) {
      Ji(e, 'currentTarget', {
        configurable: !0,
        get() {
          return s || n;
        }
      });
      var v = Xe,
        p = it;
      (yr(null), Hr(null));
      try {
        for (var m, x = []; s !== null && s !== t;) {
          try {
            var D = s[Rn]?.[a];
            D != null && (!s.disabled || e.target === s) && D.call(s, e);
          } catch (_) {
            m ? x.push(_) : (m = _);
          }
          if (e.cancelBubble) {
            r || (e[ma] = t);
            break;
          }
          (l++, (s = l < i.length ? i[l] : null));
        }
        if (m) {
          for (let _ of x)
            queueMicrotask(() => {
              throw _;
            });
          throw m;
        }
      } finally {
        ((s = null), (e[Rn] = t), delete e.currentTarget, yr(v), Hr(p));
      }
    }
  }
}
const Qu =
  globalThis?.window?.trustedTypes &&
  globalThis.window.trustedTypes.createPolicy('svelte-trusted-html', { createHTML: (e) => e });
function Zu(e) {
  return Qu?.createHTML(e) ?? e;
}
function Al(e) {
  var t = Vs('template');
  return (Mi(t, Zu(e.replaceAll('<!>', '<!---->'))), t.content);
}
function In(e, t) {
  var r = it;
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
function U(e, t) {
  var r = (t & Uc) !== 0,
    n,
    a = !e.startsWith('<!>');
  return () => {
    n === void 0 && ((n = Al(a ? e : '<!>' + e)), r || (n = sr(n)));
    var i = Js(n, !0);
    if (r) {
      var s = sr(i),
        l = Ta(i);
      In(s, l);
    } else In(i, i);
    return i;
  };
}
function ed(e, t, r = 'svg') {
  var n = !e.startsWith('<!>'),
    a = `<${r}>${n ? e : '<!>' + e}</${r}>`,
    i;
  return () => {
    if (!i) {
      var s = Al(a),
        l = sr(s);
      i = sr(l);
    }
    var c = Js(i, !0);
    return (In(c, c), c);
  };
}
function td(e, t) {
  return ed(e, t, 'svg');
}
function so() {
  var e = Ea(),
    t = Su(''),
    r = Sn();
  return (Lr(e, t), Lr(e, r), In(t, r), e);
}
function R(e, t) {
  e !== null && kn(e, t);
}
var rd = rn | Xn;
class nd {
  parent;
  is_pending = !1;
  transform_error;
  #r;
  #s = null;
  #e;
  #n;
  #a;
  #i = null;
  #t = null;
  #o = null;
  #l = null;
  local_pending_count = 0;
  #I = !1;
  #u = [];
  effect_pending = null;
  effect_pending_subscriber = null;
  constructor(t, r, n, a) {
    ((this.#r = t),
      (this.#e = r),
      (this.#n = (i) => {
        var s = it;
        ((s.b = this), (s.f |= xs), n(i));
      }),
      (this.parent = it.b),
      (this.transform_error = a ?? this.parent?.transform_error ?? ((i) => i)),
      (this.#a = Va(() => {
        this.#h();
      }, rd)));
  }
  #b() {
    try {
      this.#i = Br(() => this.#n(this.#r));
    } catch (t) {
      this.error(t);
    }
  }
  #d(t) {
    const r = this.#e.failed,
      { reset: n, invoke_onerror: a } = this.#p(t);
    (Hn(a),
      r &&
        (this.#o = Br(() => {
          r(
            this.#r,
            () => t,
            () => n
          );
        })));
  }
  #p(t) {
    var r = !1,
      n = !1;
    const a = () => {
      if (!this.#f()) {
        if (r) {
          qc();
          return;
        }
        ((r = !0),
          n && Zc(),
          this.#o !== null &&
            xn(this.#o, () => {
              this.#o = null;
            }),
          this.#m(() => {
            this.#h();
          }));
      }
    };
    return {
      reset: a,
      invoke_onerror: () => {
        if (!this.#f())
          try {
            ((n = !0), this.#e.onerror?.(t, a), (n = !1));
          } catch (s) {
            Fa(s, this.#a && this.#a.parent);
          }
      }
    };
  }
  #f() {
    return (this.#a.f & (St | Fn)) !== 0;
  }
  #y() {
    this.#e.pending;
  }
  #h() {
    try {
      ((this.local_pending_count = 0),
        (this.#i = Br(() => {
          this.#n(this.#r);
        })));
      const n = wn ? this.#e.pending : void 0;
      var t = br.ensure(),
        r;
      n && this.is_ready(t);
    } catch (n) {
      this.error(n);
    }
  }
  defer_effect(t) {
    this.#u.push(t);
  }
  #m(t) {
    var r = it,
      n = Xe,
      a = Ut;
    (Hr(this.#a), yr(this.#a), ka(this.#a.ctx));
    try {
      return br.ensure().with_view(t);
    } finally {
      (Hr(r), yr(n), ka(a));
    }
  }
  is_ready(t) {
    return t.is_boundary_ready(this.#i);
  }
  reveal() {
    ((this.is_pending = !1),
      this.#t &&
        xn(this.#t, () => {
          this.#t = null;
        }),
      this.#l && (kn(this.#r, this.#l), (this.#l = null)));
  }
  queue_effects(t) {
    for (const r of this.#u) (Ft(r, wt), t.push(r));
    this.#u.length = 0;
  }
  update_effect_pending(t) {}
  error(t) {
    throw t;
  }
  #w(t) {}
}
function A(e, t) {
  var r = t == null ? '' : typeof t == 'object' ? `${t}` : t;
  r !== (e[Si] ??= Ys(e)) && ((e[Si] = r), Iu(e, `${r}`));
}
function ad(e, t) {
  return id(e, t);
}
function id(e, t) {
  return od(e, t);
}
function od(
  e,
  { target: t, anchor: r, props: n = {}, events: a, context: i, intro: s = !0, transformError: l, renderer: c }
) {
  var d = void 0,
    f = Bu(() => {
      var v = r ?? Lr(t, Sn());
      new nd(
        v,
        { pending: () => {} },
        (m) => {
          gt({});
          var x = Ut;
          (i && (x.c = i), a && (n.$$events = a), (d = e(m, n) || Zi()), _t());
        },
        l
      );
      var p = c ? null : Xu(t);
      return () => {
        if ((p?.(), v !== r)) {
          var m = Gs(v);
          m && xu(m, v);
        }
      };
    });
  return (sd.set(d, f), d);
}
let sd = new WeakMap();
class Ml {
  anchor;
  #r = new Map();
  #s = new Map();
  #e = new Map();
  #n = new Set();
  #a = !0;
  #i = null;
  constructor(t, r = !0) {
    ((this.anchor = t), (this.#a = r), (this.#i = Os));
  }
  #t = (t) => {
    if (this.#r.has(t)) {
      var r = this.#r.get(t),
        n = this.#s.get(r);
      if (n) (Ur(n), this.#n.delete(r));
      else {
        var a = this.#e.get(r);
        a &&
          (this.#s.set(r, a.effect),
          this.#e.delete(r),
          zs(Ta(a.fragment)),
          kn(this.anchor, a.fragment),
          (n = a.effect),
          (n.f &= ~bt),
          Ur(n));
      }
      this.#o(t);
      for (const [i, s] of this.#s) {
        if (i === r || this.#n.has(i)) continue;
        const l = () => {
          if (Array.from(this.#r.values()).includes(i)) {
            var d = Ea();
            (il(s, d), (s.f |= bt), Ur(s), Lr(d, Sn()), this.#e.set(i, { effect: s, fragment: d }));
          } else ur(s);
          (this.#n.delete(i), this.#s.delete(i));
        };
        this.#a || !n ? (this.#n.add(i), xn(s, l, !1)) : l();
      }
    }
  };
  #o = (t) => {
    for (const n of this.#r.keys()) (n === t || !n.linked) && this.#r.delete(n);
    const r = Array.from(this.#r.values());
    for (const [n, a] of this.#e) r.includes(n) || (ur(a.effect), this.#e.delete(n));
  };
  ensure(t, r) {
    var n = ct,
      a = qs();
    if (r && !this.#s.has(t) && !this.#e.has(t))
      if (a) {
        var i = Ea(),
          s = Sn();
        Lr(i, s);
        var l = Br(() => r(s));
        ((l.f |= bt), n.unskip_new_effect(l), this.#e.set(t, { effect: l, fragment: i }));
      } else
        this.#s.set(
          t,
          Br(() => r(this.anchor))
        );
    if ((this.#r.set(n, t), a || wn)) {
      for (const [d, f] of this.#s) d === t ? n.unskip_effect(f) : n.skip_effect(f);
      for (const [d, f] of this.#e) d === t ? n.unskip_effect(f.effect) : n.skip_effect(f.effect);
      (n.oncommit(this.#t), n.ondiscard(this.#o));
    } else if ((this.#t(n), n !== null && n.has_skipped_branches)) {
      var c = this.#s.get(t);
      c !== void 0 && n.unskip_effect(c);
    }
  }
}
function ve(e, t, r = !1) {
  var n = new Ml(e),
    a = r ? rn : 0;
  function i(s, l) {
    n.ensure(s, l);
  }
  Va(() => {
    var s = !1;
    (t((l, c = 0) => {
      ((s = !0), i(c, l));
    }),
      s || i(-1, null));
  }, a);
}
function El(e) {
  var t,
    r,
    n = '';
  if (typeof e == 'string' || typeof e == 'number') n += e;
  else if (typeof e == 'object')
    if (Array.isArray(e)) {
      var a = e.length;
      for (t = 0; t < a; t++) e[t] && (r = El(e[t])) && (n && (n += ' '), (n += r));
    } else for (r in e) e[r] && (n && (n += ' '), (n += r));
  return n;
}
function ld() {
  for (var e, t, r = 0, n = '', a = arguments.length; r < a; r++)
    (e = arguments[r]) && (t = El(e)) && (n && (n += ' '), (n += t));
  return n;
}
function lo(e) {
  return typeof e == 'object' ? ld(e) : (e ?? '');
}
const Uo = [
  ...` 	
\r\f \v\uFEFF`
];
function cd(e, t, r) {
  var n = e == null ? '' : '' + e;
  if ((t && (n = n ? n + ' ' + t : t), r)) {
    for (var a of Object.keys(r))
      if (r[a]) n = n ? n + ' ' + a : a;
      else if (n.length)
        for (var i = a.length, s = 0; (s = n.indexOf(a, s)) >= 0;) {
          var l = s + i;
          (s === 0 || Uo.includes(n[s - 1])) && (l === n.length || Uo.includes(n[l]))
            ? (n = (s === 0 ? '' : n.substring(0, s)) + n.substring(l + 1))
            : (s = l);
        }
  }
  return n === '' ? null : n;
}
function ud(e, t) {
  return e == null ? null : String(e);
}
function $a(e, t) {
  return t;
}
function dd(e, t, r) {
  for (var n = [], a = t.length, i, s = 0; s < a; s++) {
    let f = t[s];
    xn(
      f,
      () => {
        if (i) {
          if ((i.pending.delete(f), i.done.add(f), i.pending.size === 0)) {
            var v = e.outrogroups;
            (Ci(e, ja(i.done)), v.delete(i), v.size === 0 && (e.outrogroups = null));
          }
        } else n.push(f);
      },
      !1
    );
  }
  if (n.length === a) {
    var l = r !== null && e.pending.size === 0;
    if (l) {
      var c = r,
        d = Gs(c);
      (wu(d), Lr(d, c), e.items.clear());
    }
    Ci(e, t, !l);
  } else {
    i = { pending: new Set(t), done: new Set(n) };
    for (const f of n) i.pending.delete(f);
    (e.outrogroups ??= new Set()).add(i);
  }
}
function Tl(e) {
  var t = new Set();
  for (const r of e.pending.values()) for (const n of r) t.add(e.items.get(n).e);
  return t;
}
function Ci(e, t, r = !0) {
  for (var n = e.pending.size > 0 ? Tl(e) : void 0, a = 0; a < t.length; a++) {
    var i = t[a];
    if (n?.has(i)) {
      i.f |= bt;
      const s = Ea();
      (il(i, s), Ur(i), i !== e.effect.last && (rr(e, i.prev, i.next), rr(e, e.effect.last, i), rr(e, i, null)));
    } else ur(t[a], r);
  }
}
function fd(e, t) {
  if (e.outrogroups !== null) {
    for (const r of e.outrogroups) if (r.pending.has(t) || r.done.has(t)) return !0;
  }
  return !1;
}
var jo = new WeakMap(),
  Lo = {};
function Fo() {
  var e = jo.get(Lo);
  if (e) return e;
  var t = Sn();
  return (jo.set(Lo, t), t);
}
function He(e, t, r, n, a, i = null) {
  var s = e,
    l = new Map(),
    c = (t & Ms) !== 0;
  if (c) {
    var d = e;
    s = Lr(d, Sn());
  }
  var f = null,
    v = iu(() => {
      var E = r();
      return Ua(E) ? E : E == null ? [] : ja(E);
    }),
    p = new Map(),
    m = 0;
  function x(E) {
    if (($.effect.f & St) === 0 && ($.pending.delete(E), m !== 1)) {
      var H = o(v);
      (($.fallback = f),
        vd($, H, s, t, n),
        f !== null &&
          (H.length === 0
            ? (f.f & bt) === 0
              ? Ur(f)
              : ((f.f ^= bt), On(f, null, s))
            : xn(f, () => {
                f = null;
              })),
        _());
    }
  }
  function D(E) {
    ($.pending.delete(E), ($.effect.f & St) === 0 && _());
  }
  function _() {
    for (var E, H = $.effect.last; H !== null;) {
      var P = H.prev;
      if ((H.f & Kt) !== 0 && H !== f) {
        if ((H.f & bt) === 0) break;
        ((E ??= Tl($)), !E.has(H) && !fd($, H) && ur(H));
      }
      H = P;
    }
  }
  var I = Va(() => {
      for (var E = ++m === 1, H = o(v), P = H.length, Y = new Set(), y = ct, k = qs() || wn, g = 0; g < P; g += 1) {
        var b = H[g],
          S = n(b, g),
          T = E ? null : l.get(S);
        (T
          ? (T.v && Ai(T.v, b), T.i && Ai(T.i, g), k && y.unskip_effect(T.e))
          : ((T = pd(l, E ? s : Fo(), b, S, g, a, t, r)),
            E || (T.e.f |= bt),
            k && y.unskip_new_effect(T.e),
            l.set(S, T)),
          Y.add(S));
      }
      if (
        (P === 0 &&
          i &&
          !f &&
          (E ? (f = Br(() => i(s))) : ((f = Br(() => i(Fo()))), (f.f |= bt), k && y.unskip_new_effect(f))),
        k && f !== null && (P === 0 ? y.unskip_effect(f) : y.skip_effect(f)),
        P > Y.size && Wc(),
        !E || k)
      ) {
        if ((p.set(y, Y), k)) {
          if (l.size !== Y.size) for (const [ae, te] of l) Y.has(ae) || y.skip_effect(te.e);
          (y.oncommit(x), y.ondiscard(D));
        } else if ((x(y), y !== null && y.has_skipped_branches)) {
          for (const ae of Y) {
            var G = l.get(ae);
            G !== void 0 && y.unskip_effect(G.e);
          }
          P === 0 && f !== null && y.unskip_effect(f);
        }
      }
      o(v);
    }),
    $ = { effect: I, flags: t, items: l, pending: p, outrogroups: null, fallback: f };
}
function Dn(e) {
  for (; e !== null && (e.f & Kt) === 0;) e = e.next;
  return e;
}
function vd(e, t, r, n, a) {
  var i = (n & Oc) !== 0,
    s = t.length,
    l = e.items,
    c = Dn(e.effect.first),
    d,
    f = null,
    v,
    p = [],
    m = [],
    x,
    D,
    _,
    I;
  if (i)
    for (I = 0; I < s; I += 1)
      ((x = t[I]),
        (D = a(x, I)),
        (_ = l.get(D).e),
        (_.f & bt) === 0 && (_.nodes?.a?.measure(), (v ??= new Set()).add(_)));
  for (I = 0; I < s; I += 1) {
    if (((x = t[I]), (D = a(x, I)), (_ = l.get(D).e), e.outrogroups !== null))
      for (const S of e.outrogroups) (S.pending.delete(_), S.done.delete(_));
    if (((_.f & Pt) !== 0 && (Ur(_), i && (_.nodes?.a?.unfix(), (v ??= new Set()).delete(_))), (_.f & bt) !== 0))
      if (((_.f ^= bt), i && _.nodes?.a?.unfix(), _ === c)) (On(_, null, r), Ur(_));
      else {
        var $ = f ? f.next : c;
        (_ === e.effect.last && (e.effect.last = _.prev),
          _.prev && (_.prev.next = _.next),
          _.next && (_.next.prev = _.prev),
          rr(e, f, _),
          rr(e, _, $),
          On(_, $, r),
          Ur(_),
          (f = _),
          (p = []),
          (m = []),
          (c = Dn(f.next)));
        continue;
      }
    if (_ !== c) {
      if (d !== void 0 && d.has(_)) {
        if (p.length < m.length) {
          var E = m[0],
            H;
          f = E.prev;
          var P = p[0],
            Y = p[p.length - 1];
          for (H = 0; H < p.length; H += 1) On(p[H], E, r);
          for (H = 0; H < m.length; H += 1) d.delete(m[H]);
          (rr(e, P.prev, Y.next), rr(e, f, P), rr(e, Y, E), (c = E), (f = Y), (I -= 1), (p = []), (m = []));
        } else
          (d.delete(_),
            On(_, c, r),
            rr(e, _.prev, _.next),
            rr(e, _, f === null ? e.effect.first : f.next),
            rr(e, f, _),
            (f = _));
        continue;
      }
      for (p = [], m = []; c !== null && c !== _;) ((d ??= new Set()).add(c), m.push(c), (c = Dn(c.next)));
      if (c === null) continue;
    }
    ((_.f & bt) === 0 && p.push(_), (f = _), (c = Dn(_.next)));
  }
  if (e.outrogroups !== null) {
    for (const S of e.outrogroups) S.pending.size === 0 && (Ci(e, ja(S.done)), e.outrogroups?.delete(S));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (c !== null || d !== void 0) {
    var y = [];
    if (d !== void 0) for (_ of d) (_.f & Pt) === 0 && y.push(_);
    for (; c !== null;) ((c.f & (Pt | bt)) === 0 && c !== e.fallback && y.push(c), (c = Dn(c.next)));
    var k = y.length;
    if (k > 0) {
      var g = (n & Ms) !== 0 && s === 0 ? r : null;
      if (i) {
        for (I = 0; I < k; I += 1) {
          var b = y[I].nodes?.a;
          (b?.measure(), b?.capture_size());
        }
        for (I = 0; I < k; I += 1) y[I].nodes?.a?.set_position();
        for (I = 0; I < k; I += 1) y[I].nodes?.a?.set_transform();
      }
      dd(e, y, g);
    }
  }
  i &&
    Hn(() => {
      if (v !== void 0) for (_ of v) _.nodes?.a?.apply();
    });
}
function pd(e, t, r, n, a, i, s, l) {
  var c = (s & Rc) !== 0 ? ((s & Bc) === 0 ? Ls(r, !1, !1) : Ma(r)) : null,
    d = (s & Pc) !== 0 ? Ma(a) : null;
  return {
    v: c,
    i: d,
    e: Br(
      () => (
        i(t, c ?? r, d ?? a, l),
        () => {
          e.delete(n);
        }
      )
    )
  };
}
function On(e, t, r) {
  if (e.nodes)
    for (var n = e.nodes.start, a = e.nodes.end, i = t && (t.f & bt) === 0 ? t.nodes.start : r; n !== null;) {
      var s = Zn(n);
      if ((kn(i, n), n === a)) return;
      n = s;
    }
}
function rr(e, t, r) {
  (t === null ? (e.effect.first = r) : (t.next = r), r === null ? (e.effect.last = t) : (r.prev = t));
}
function hd(e, t, r = !1, n = !1, a = !1, i = !1, s) {
  var l = e,
    c = '';
  if (r) var d = e;
  ee(() => {
    var f = it;
    if (c !== (c = t() ?? '')) {
      if (r) {
        ((f.nodes = null), Mi(d, c), c !== '' && In(sr(d), Ta(d)));
        return;
      }
      if ((f.nodes !== null && (rl(f.nodes.start, f.nodes.end), (f.nodes = null)), c !== '')) {
        var v = n ? jc : a ? Lc : void 0,
          p = Vs(n ? 'svg' : a ? 'math' : 'template', v);
        Mi(p, c);
        var m = n || a ? p : p.content;
        if ((In(sr(m), Ta(m)), n || a)) for (; sr(m);) kn(l, sr(m));
        else kn(l, m);
      }
    }
  });
}
function md(e, t, ...r) {
  var n = new Ml(e);
  Va(() => {
    const a = t() ?? null;
    n.ensure(a, a && ((i) => a(i, ...r)));
  }, rn);
}
const gd = () => performance.now(),
  ir = { tick: (e) => requestAnimationFrame(e), now: () => gd(), tasks: new Set() };
function Dl() {
  const e = ir.now();
  (ir.tasks.forEach((t) => {
    t.c(e) || (ir.tasks.delete(t), t.f());
  }),
    ir.tasks.size !== 0 && ir.tick(Dl));
}
function _d(e) {
  let t;
  return (
    ir.tasks.size === 0 && ir.tick(Dl),
    {
      promise: new Promise((r) => {
        ir.tasks.add((t = { c: e, f: r }));
      }),
      abort() {
        ir.tasks.delete(t);
      }
    }
  );
}
function Ht(e, t, r, n, a, i) {
  var s = e[yi];
  if (s !== r || s === void 0 || Qi) {
    var l = cd(r, n, i);
    (l == null ? La(e, 'class') : (e.className = l), (e[yi] = r));
  } else if (i && a !== i)
    for (var c in i) {
      var d = !!i[c];
      (a == null || d !== !!a[c]) && Cu(e, c, d);
    }
  return i;
}
function co(e, t, r, n) {
  var a = e[wi];
  if (a !== t || Qi) {
    var i = ud(t);
    (i == null ? La(e, 'style') : $u(e, i), (e[wi] = t));
  }
  return n;
}
function bd(e, t) {
  t ? Tu(e, 'selected') || Ws(e, 'selected', '') : La(e, 'selected');
}
function yd(e, t) {
  var r = e.__defaultValue,
    n = e.multiple,
    a = n ? (r ?? []) : null;
  if (!(n && !Ua(a))) {
    e.selectedIndex;
    for (var i of e.options) {
      var s = gn(i);
      bd(i, n ? a.includes(s) : ro(s, r));
    }
  }
}
function $l(e, t, r = !1) {
  if (e.multiple) {
    if (t == null) return;
    if (!Ua(t)) return Hc();
    for (var n of e.options) n.selected = t.includes(gn(n));
    return;
  }
  for (n of e.options) {
    var a = gn(n);
    if (ro(a, t)) {
      n.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function Mt(e) {
  var t = new MutationObserver((r) => {
    r.every(wd) || ('__defaultValue' in e && yd(e), '__value' in e && $l(e, e.__value));
  });
  (t.observe(e, { childList: !0, subtree: !0, attributes: !0, attributeFilter: ['value'] }),
    Ha(() => {
      t.disconnect();
    }));
}
function Et(e, t, r = t) {
  var n = new WeakSet(),
    a = !0;
  (Ka(e, 'change', (i) => {
    var s = i ? '[selected]' : ':checked',
      l;
    if (e.multiple) l = [].map.call(e.querySelectorAll(s), gn);
    else {
      var c = e.querySelector(s) ?? e.querySelector('option:not([disabled])');
      l = c && gn(c);
    }
    (r(l), (e.__value = l), ct !== null && n.add(ct));
  }),
    Zs(() => {
      var i = t();
      if (!(e === document.activeElement && n.has(kt))) {
        if (($l(e, i, a), a && i === void 0)) {
          var s = e.querySelector(':checked');
          s !== null && ((i = gn(s)), r(i));
        }
        ((e.__value = i), (a = !1));
      }
    }));
}
function gn(e) {
  return '__value' in e ? e.__value : e.value;
}
function wd(e) {
  if (e.target.closest('selectedcontent') !== null) return !0;
  if (e.type === 'childList') {
    var t = [...e.addedNodes, ...e.removedNodes];
    return t.length > 0 && t.every((r) => r.nodeName === 'SELECTEDCONTENT');
  }
  return !1;
}
const Sd = Symbol('is custom element'),
  kd = Symbol('is html');
function xd(e, t) {
  var r = uo(e);
  r.value === (r.value = t ?? void 0) || (typeof t == 'string' && e.value === t) || Au(e, t);
}
function Cl(e, t) {
  var r = uo(e);
  r.checked !== (r.checked = t ?? void 0) && Mu(e, t);
}
function at(e, t, r, n) {
  var a = uo(e),
    i = a[t];
  i !== (a[t] = r) && (r == null ? La(e, t) : typeof r != 'string' && Id(e).has(t) ? (e[t] = r) : Ws(e, t, r));
}
function uo(e) {
  return (e[As] ??= { [Sd]: Ks(e).includes('-'), [kd]: e.namespaceURI === Ts });
}
var Ho = new Map();
function Id(e) {
  var t = Eu(e, 'is'),
    r = t || Ks(e),
    n = Ho.get(r);
  if (n) return n;
  ((n = new Set()),
    (!customElements || !(t || r.includes('-')) || customElements.get(t || r.toLowerCase())) && Ho.set(r, n));
  for (var a, i = e, s = Element.prototype; s !== i;) {
    a = xc(i);
    for (var l in a) a[l].set && l !== 'innerHTML' && l !== 'textContent' && l !== 'innerText' && n.add(l);
    i = ks(i);
  }
  return n;
}
function Le(e, t, r = t) {
  var n = new WeakSet();
  (Ka(e, 'input', async (a) => {
    var i = a ? e.defaultValue : e.value;
    if (((i = ci(e) ? ui(i) : i), r(i), ct !== null && n.add(ct), await wl(), i !== (i = t()))) {
      var s = e.selectionStart,
        l = e.selectionEnd,
        c = e.value.length;
      if (((e.value = i ?? ''), l !== null)) {
        var d = e.value.length;
        s === l && l === c && d > c
          ? ((e.selectionStart = d), (e.selectionEnd = d))
          : ((e.selectionStart = s), (e.selectionEnd = Math.min(l, d)));
      }
    }
  }),
    En(t) == null && e.value && (r(ci(e) ? ui(e.value) : e.value), ct !== null && n.add(ct)),
    qa(() => {
      var a = t();
      (e === document.activeElement && n.has(kt)) ||
        (ci(e) && a === ui(e.value)) ||
        (e.type === 'date' && !a && !e.value) ||
        (a !== e.value && (e.value = a ?? ''));
    }));
}
const li = new Set();
function qo(e, t, r, n, a = n) {
  var i = r.getAttribute('type') === 'checkbox',
    s = e;
  if (t !== null) for (var l of t) s = s[l] ??= [];
  (s.push(r),
    Ka(
      r,
      'change',
      () => {
        var c = r.__value;
        (i && (c = Ad(s, c, r.checked)), a(c));
      },
      () => a(i ? [] : null)
    ),
    qa(() => {
      var c = n();
      i ? ((c = c || []), (r.checked = c.includes(r.__value))) : (r.checked = ro(r.__value, c));
    }),
    Ha(() => {
      var c = s.indexOf(r);
      c !== -1 && s.splice(c, 1);
    }),
    li.has(s) ||
      (li.add(s),
      Hn(() => {
        (s.sort((c, d) => (c.compareDocumentPosition(d) === 4 ? -1 : 1)), li.delete(s));
      })),
    Hn(() => {}));
}
function _n(e, t, r = t) {
  (Ka(e, 'change', (n) => {
    var a = n ? e.defaultChecked : e.checked;
    r(a);
  }),
    En(t) == null && r(e.checked),
    qa(() => {
      var n = t();
      e.checked = !!n;
    }));
}
function Ad(e, t, r) {
  for (var n = new Set(), a = 0; a < e.length; a += 1) e[a].checked && n.add(e[a].__value);
  return (r || n.delete(t), Array.from(n));
}
function ci(e) {
  var t = e.type;
  return t === 'number' || t === 'range';
}
function ui(e) {
  return e === '' ? null : +e;
}
function di(e, t) {
  return e === t || e?.[vn] === t;
}
function Nl(e = Zi(), t, r, n) {
  var a = Ut.r,
    i = it;
  return (
    Zs(() => {
      var s, l;
      return (
        qa(() => {
          ((s = l),
            (l = []),
            En(() => {
              di(r(...l), e) || (t(e, ...l), s && di(r(...s), e) && t(null, ...s));
            }));
        }),
        () => {
          let c = i;
          for (; c !== a && c.parent !== null && c.parent.f & Fn;) c = c.parent;
          const d = () => {
              l && di(r(...l), e) && t(null, ...l);
            },
            f = c.teardown;
          c.teardown = () => {
            (d(), f?.());
          };
        }
      );
    }),
    e
  );
}
function Rl(e, t, r) {
  if (e == null) return (t(void 0), Zr);
  const n = En(() => e.subscribe(t, r));
  return n.unsubscribe ? () => n.unsubscribe() : n;
}
const ln = [];
function Md(e, t = Zr) {
  let r = null;
  const n = new Set();
  function a(l) {
    if ($s(e, l) && ((e = l), r)) {
      const c = !ln.length;
      for (const d of n) (d[1](), ln.push(d, e));
      if (c) {
        for (let d = 0; d < ln.length; d += 2) ln[d][0](ln[d + 1]);
        ln.length = 0;
      }
    }
  }
  function i(l) {
    a(l(e));
  }
  function s(l, c = Zr) {
    const d = [l, c];
    return (
      n.add(d),
      n.size === 1 && (r = t(a, i) || Zr),
      l(e),
      () => {
        (n.delete(d), n.size === 0 && r && (r(), (r = null)));
      }
    );
  }
  return { set: a, update: i, subscribe: s };
}
function Ed(e) {
  let t;
  return (Rl(e, (r) => (t = r))(), t);
}
let Ni = Symbol('unmounted');
function fo(e, t, r) {
  const n = (r[t] ??= { store: null, source: Ls(void 0), unsubscribe: Zr });
  if (n.store !== e && !(Ni in r))
    if ((n.unsubscribe(), (n.store = e ?? null), e == null)) ((n.source.v = void 0), (n.unsubscribe = Zr));
    else {
      var a = !0;
      ((n.unsubscribe = Rl(e, (i) => {
        a ? (n.source.v = i) : w(n.source, i);
      })),
        (a = !1));
    }
  return e && Ni in r ? Ed(e) : o(n.source);
}
function vo() {
  const e = {};
  function t() {
    Ha(() => {
      for (var r in e) e[r].unsubscribe();
      Ji(e, Ni, { enumerable: !1, value: !0 });
    });
  }
  return [e, t];
}
function An(e, t, r, n) {
  var a = n,
    i = !0,
    s = () => (i && ((i = !1), (a = n)), a),
    l;
  ((l = e[t]), l === void 0 && n !== void 0 && (l = s()));
  var c;
  return (
    (c = () => {
      var d = e[t];
      return d === void 0 ? s() : ((i = !0), d);
    }),
    c
  );
}
function ea(e) {
  (Ut === null && Vc(),
    Fr(() => {
      const t = En(e);
      if (typeof t == 'function') return t;
    }));
}
yu();
const Td = '5';
typeof window < 'u' && ((globalThis.__svelte ??= {}).v ??= new Set()).add(Td);
const po = 'time-ledger-vault',
  Pl = 1,
  Wn = ['directory', 'entries', 'invoices', 'revisions', 'vaultState'];
let Rr = null;
function za(e = indexedDB) {
  return (
    Rr ||
    ((Rr = new Promise((t, r) => {
      const n = e.open(po, Pl);
      ((n.onupgradeneeded = () => {
        const a = n.result;
        Ol(a, n.transaction);
      }),
        (n.onsuccess = () => t(n.result)),
        (n.onerror = () => {
          ((Rr = null), r(n.error));
        }),
        (n.onblocked = () => r(new Error('vault open blocked by another connection'))));
    })),
    Rr)
  );
}
function Ol(e, t = null) {
  if (!e.objectStoreNames.contains('directory')) {
    const r = e.createObjectStore('directory', { keyPath: 'id' });
    (r.createIndex('kind', 'kind', { unique: !1 }),
      r.createIndex('kind,clientId', ['kind', 'clientId'], { unique: !1 }));
  }
  if (!e.objectStoreNames.contains('entries')) {
    const r = e.createObjectStore('entries', { keyPath: 'id' });
    (r.createIndex('startUtcSec', 'startUtcSec', { unique: !1 }),
      r.createIndex('projectId', 'projectId', { unique: !1 }),
      r.createIndex('invoiceId', 'invoiceId', { unique: !1 }),
      r.createIndex('kind', 'kind', { unique: !1 }));
  }
  if (!e.objectStoreNames.contains('invoices')) {
    const r = e.createObjectStore('invoices', { keyPath: 'id' });
    (r.createIndex('kind', 'kind', { unique: !1 }), r.createIndex('number', 'number', { unique: !1 }));
  }
  if (
    (e.objectStoreNames.contains('revisions') ||
      e.createObjectStore('revisions', { keyPath: 'operationId' }).createIndex('lamport', 'lamport', { unique: !1 }),
    !e.objectStoreNames.contains('vaultState'))
  ) {
    const r = e.createObjectStore('vaultState', { keyPath: 'id' });
    (r.createIndex('kind', 'kind', { unique: !1 }), r.createIndex('nextAttemptAt', 'nextAttemptAt', { unique: !1 }));
  }
}
async function ho() {
  Rr && ((await Rr).close(), (Rr = null));
}
async function tt(e, t, r, n = indexedDB) {
  const a = await za(n);
  return new Promise((i, s) => {
    let l;
    try {
      l = a.transaction(e, t);
    } catch (f) {
      s(f);
      return;
    }
    let c,
      d = !1;
    ((l.oncomplete = () => {
      d || ((d = !0), i(c));
    }),
      (l.onerror = () => {
        d || ((d = !0), s(l.error ?? new Error('transaction failed')));
      }),
      (l.onabort = () => {
        d || ((d = !0), s(l.error ?? new Error('transaction aborted')));
      }),
      Promise.resolve(r(l))
        .then((f) => {
          c = f;
        })
        .catch((f) => {
          if (!d) {
            d = !0;
            try {
              l.abort();
            } catch {}
            s(f);
          }
        }));
  });
}
function $r(e) {
  return new Promise((t, r) => {
    ((e.onsuccess = () => t(e.result)), (e.onerror = () => r(e.error)));
  });
}
function We(e, t) {
  const r = e.objectStore(t);
  return {
    get: (n) => $r(r.get(n)),
    getAll: () => $r(r.getAll()),
    getAllByIndex: (n, a) => $r(r.index(n).getAll(a)),
    put: (n) => $r(r.put(n)),
    delete: (n) => $r(r.delete(n)),
    count: () => $r(r.count()),
    clear: () => $r(r.clear())
  };
}
async function Dd(e, t = indexedDB) {
  return tt([e], 'readonly', (r) => We(r, e).getAll(), t);
}
async function $d(e, t, r = indexedDB) {
  return tt([e], 'readonly', (n) => We(n, e).get(t), r);
}
async function Cd(e, t, r = indexedDB) {
  return tt([e], 'readwrite', (n) => We(n, e).put(t), r);
}
async function Nd(e, t, r = indexedDB) {
  return tt([e], 'readwrite', (n) => We(n, e).delete(t), r);
}
async function Bl(e = indexedDB) {
  return [...(await za(e)).objectStoreNames].sort();
}
async function Ul(e = indexedDB) {
  return (
    await ho(),
    new Promise((t, r) => {
      const n = e.deleteDatabase(po);
      ((n.onsuccess = () => t(!0)),
        (n.onerror = () => r(n.error)),
        (n.onblocked = () => r(new Error('delete blocked'))));
    })
  );
}
async function Ri(e = indexedDB) {
  return tt(
    Wn,
    'readonly',
    async (t) => {
      const r = {};
      for (const n of Wn) r[n] = await We(t, n).getAll();
      return r;
    },
    e
  );
}
const Rd = Object.freeze(
  Object.defineProperty(
    {
      __proto__: null,
      DB_NAME: po,
      DB_VERSION: Pl,
      STORE_NAMES: Wn,
      closeVault: ho,
      deleteRecord: Nd,
      deleteVault: Ul,
      dumpWorkspace: Ri,
      getAll: Dd,
      getRecord: $d,
      listStoreNames: Bl,
      migrate: Ol,
      openVault: za,
      putRecord: Cd,
      req: $r,
      txOps: We,
      withTransaction: tt
    },
    Symbol.toStringTag,
    { value: 'Module' }
  )
);
function Ca() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  ((e[6] = (e[6] & 15) | 64), (e[8] = (e[8] & 63) | 128));
  const t = [...e].map((r) => r.toString(16).padStart(2, '0')).join('');
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20)}`;
}
function qr(e) {
  return `${e}-${Ca()}`;
}
function Vo(e) {
  return Math.floor(Number(e) / 1e3);
}
function ar(e) {
  const t = Math.max(0, Math.floor(Number(e))),
    r = Math.floor(t / 3600),
    n = Math.floor((t % 3600) / 60),
    a = t % 60;
  return `${String(r).padStart(2, '0')}:${String(n).padStart(2, '0')}:${String(a).padStart(2, '0')}`;
}
const Na = 86400;
function Pd(e, t) {
  return Number(e) + Number(t) * 60;
}
function Kn(e, t) {
  return Math.floor(Pd(e, t) / Na);
}
function jl(e) {
  return (((Number(e) + 4) % 7) + 7) % 7;
}
function Wo(e, t) {
  const r = jl(e);
  return Number(e) - ((((r - Number(t)) % 7) + 7) % 7);
}
function Ra(e) {
  const t = Number(e) * Na * 1e3;
  return new Date(t).toISOString().slice(0, 10);
}
function Pi(e, t, r) {
  const n = Number(e),
    a = Number(t);
  if (a <= n) return [];
  const i = Number(r),
    s = Kn(n, i),
    l = Kn(a - 1, i),
    c = [];
  for (let d = s; d <= l; d++) {
    const f = d * Na,
      v = Math.max(n, f - i * 60),
      p = Math.min(a, f + Na - i * 60);
    p > v && c.push({ startSec: v, endSec: p, dayIndex: d });
  }
  return c;
}
function mo(e = Date.now()) {
  const t = new Date(e),
    r = new Date(t.getTime() + t.getTimezoneOffset() * 6e4),
    n = new Date(e);
  return Math.round((n.getTime() - r.getTime()) / 6e4);
}
const fi = 500,
  Ko = 5e3,
  Oi = 20,
  Od = 86400,
  Bd = 1;
class nr extends Error {
  constructor(t, r = 'invalid') {
    (super(t), (this.name = 'EntryValidationError'), (this.code = r));
  }
}
function Ya(e, { allowLong: t = !0 } = {}) {
  const r = String(e.description ?? '').slice(0, fi);
  if (String(e.description ?? '').length > fi) throw new nr(`description exceeds ${fi} characters`, 'description');
  const n = Math.floor(Number(e.startUtcSec)),
    a = Math.floor(Number(e.endUtcSec));
  if (!Number.isFinite(n) || !Number.isFinite(a)) throw new nr('start and end must be epoch seconds', 'range');
  if (a <= n) throw new nr('end must be after start', 'range');
  const i = a - n;
  if (i < Bd) throw new nr('minimum duration is 1 second', 'range');
  if (t && i > Od && !e.confirmOver24h)
    throw new nr('entries longer than 24 hours require explicit confirmation', 'confirm');
  const s = (e.tags ?? []).map((c) => String(c).trim()).filter((c) => c.length > 0);
  if (s.length > Oi) throw new nr(`at most ${Oi} tags`, 'tags');
  const l = String(e.notes ?? '');
  if (l.length > Ko) throw new nr(`notes exceed ${Ko} characters`, 'notes');
  return {
    description: r,
    startUtcSec: n,
    endUtcSec: a,
    utcOffsetMinutes: Math.floor(Number(e.utcOffsetMinutes ?? mo())),
    clientId: e.clientId ?? null,
    projectId: e.projectId ?? null,
    tags: s,
    billable: !!e.billable,
    notes: l
  };
}
function Ud(e, t) {
  return {
    id: qr('entry'),
    kind: 'entry',
    ...e,
    invoiceId: null,
    deletedAt: null,
    createdAtMs: t,
    updatedAtMs: t,
    clockChanged: !1,
    crdtState: null
  };
}
async function wr(e, t, r, n, a, i) {
  const s = We(e, 'revisions'),
    l = {
      operationId: qr('op'),
      kind: 'op',
      type: t,
      payload: r,
      inverse: n,
      lamport: Number(a),
      deviceId: i,
      atMs: Date.now()
    };
  return (await s.put(l), l);
}
async function on(e) {
  const t = We(e, 'vaultState'),
    r = (await t.get('identity')) ?? { id: 'identity', kind: 'setting', lamport: 0 };
  return ((r.lamport = Number(r.lamport ?? 0) + 1), await t.put(r), r.lamport);
}
async function Ll(e, t = {}) {
  const r = Ya(e, t),
    n = Date.now();
  return tt(['entries', 'revisions', 'vaultState'], 'readwrite', async (a) => {
    const i = We(a, 'entries'),
      s = Ud(r, n),
      l = await on(a);
    return (await i.put(s), await wr(a, 'entry.create', { after: s }, { id: s.id }, l, t.deviceId ?? 'local'), s);
  });
}
async function jd(e, t, r = {}) {
  return tt(['entries', 'revisions', 'vaultState'], 'readwrite', async (n) => {
    const a = We(n, 'entries'),
      i = await a.get(e);
    if (!i) throw new nr('entry not found', 'not-found');
    const s = { ...i, ...t, id: i.id, kind: 'entry' },
      l = Ya({ ...s, confirmOver24h: !0 }, r),
      c = { ...i, ...l, updatedAtMs: Date.now() },
      d = await on(n);
    return (
      await a.put(c),
      await wr(n, 'entry.update', { before: i, after: c }, { before: c, after: i }, d, r.deviceId ?? 'local'),
      c
    );
  });
}
async function Ld(e, t = {}) {
  const r = Date.now();
  return tt(['entries', 'revisions', 'vaultState'], 'readwrite', async (n) => {
    const a = We(n, 'entries'),
      i = [];
    for (const l of e) {
      const c = await a.get(l);
      if (!c) continue;
      const d = { ...c, deletedAt: r, updatedAtMs: r };
      (i.push(c), await a.put(d));
    }
    const s = await on(n);
    return (
      await wr(n, 'entry.delete', { ids: e, deletedAt: r }, { restore: i }, s, t.deviceId ?? 'local'),
      { deleted: i.length }
    );
  });
}
async function Fd(e, t = {}) {
  return tt(['entries', 'revisions', 'vaultState'], 'readwrite', async (r) => {
    const n = We(r, 'entries'),
      a = [];
    for (const s of e) {
      const l = await n.get(s);
      if (!l) continue;
      const c = { ...l, deletedAt: null, updatedAtMs: Date.now() };
      (await n.put(c), a.push(c));
    }
    const i = await on(r);
    return (await wr(r, 'entry.restore', { ids: e }, { ids: e }, i, t.deviceId ?? 'local'), { restored: a.length });
  });
}
async function Hd(e, t = {}) {
  const r = Date.now();
  return tt(['entries', 'revisions', 'vaultState'], 'readwrite', async (n) => {
    const a = We(n, 'entries'),
      i = [];
    for (const l of e) {
      const c = await a.get(l);
      if (!c || c.deletedAt) continue;
      const d = { ...c, id: qr('entry'), createdAtMs: r, updatedAtMs: r, invoiceId: null };
      (await a.put(d), i.push(d));
    }
    const s = await on(n);
    return (
      await wr(
        n,
        'entry.duplicate',
        { created: i.map((l) => l.id) },
        { ids: i.map((l) => l.id) },
        s,
        t.deviceId ?? 'local'
      ),
      i
    );
  });
}
async function qd(e, t, r = {}) {
  return tt(['entries', 'revisions', 'vaultState'], 'readwrite', async (n) => {
    const a = We(n, 'entries'),
      i = [];
    for (const l of e) {
      const c = await a.get(l);
      if (!c || c.deletedAt) continue;
      let d = { ...c, updatedAtMs: Date.now() };
      switch (t.type) {
        case 'assignProject':
          ((d.projectId = t.projectId ?? null), t.clientId !== void 0 && (d.clientId = t.clientId));
          break;
        case 'setBillable':
          d.billable = !!t.billable;
          break;
        case 'addTags': {
          const f = new Set(c.tags ?? []);
          for (const v of t.tags ?? []) f.add(String(v));
          d.tags = [...f].slice(0, Oi);
          break;
        }
        case 'removeTags': {
          const f = new Set(t.tags ?? []);
          d.tags = (c.tags ?? []).filter((v) => !f.has(v));
          break;
        }
        case 'delete':
          d.deletedAt = Date.now();
          break;
        default:
          throw new nr(`unknown bulk action ${t.type}`, 'action');
      }
      (await a.put(d), i.push({ before: c, after: d }));
    }
    const s = await on(n);
    return (
      await wr(n, 'entry.bulk', { action: t, ids: e }, { restore: i.map((l) => l.before) }, s, r.deviceId ?? 'local'),
      i
    );
  });
}
async function Vd(e, t, r = {}) {
  return tt(['entries', 'revisions', 'vaultState'], 'readwrite', async (n) => {
    const a = We(n, 'entries'),
      i = await a.get(e);
    if (!i) throw new nr('entry not found', 'not-found');
    const s = { ...i, startUtcSec: Number(t), updatedAtMs: Date.now() };
    if (s.endUtcSec <= s.startUtcSec) throw new nr('trim would make the interval invalid', 'range');
    await a.put(s);
    const l = await on(n);
    return (await wr(n, 'entry.trim', { before: i, after: s }, { before: s, after: i }, l, r.deviceId ?? 'local'), s);
  });
}
function Kr(e) {
  return e
    .filter((t) => t.kind === 'entry' && !t.deletedAt)
    .sort((t, r) => t.startUtcSec - r.startUtcSec || (t.id < r.id ? -1 : 1));
}
const Pa = 'activeTimer';
async function Wd({ description: e = '', clientId: t = null, projectId: r = null } = {}) {
  const n = Date.now();
  return tt(['entries', 'vaultState', 'revisions'], 'readwrite', async (a) => {
    const i = We(a, 'vaultState');
    We(a, 'entries');
    const s = await i.get(Pa);
    let l = null;
    s && Number.isFinite(s.startUtcMs) && (l = await Fl(a, s, n));
    const c = {
      id: Pa,
      kind: 'activeTimer',
      startUtcMs: n,
      description: String(e ?? '').slice(0, 500),
      clientId: t ?? null,
      projectId: r ?? null,
      startedAtOffsetMinutes: mo(n)
    };
    return (await i.put(c), { timer: c, stoppedEntry: l });
  });
}
async function Kd() {
  const e = Date.now();
  return tt(['entries', 'vaultState', 'revisions'], 'readwrite', async (t) => {
    const n = await We(t, 'vaultState').get(Pa);
    return n ? Fl(t, n, e) : null;
  });
}
async function Fl(e, t, r) {
  const n = We(e, 'vaultState'),
    a = We(e, 'entries'),
    i = Vo(t.startUtcMs),
    s = Vo(r),
    l = Ya(
      {
        description: t.description ?? '',
        startUtcSec: i,
        endUtcSec: Math.max(s, i + 1),
        utcOffsetMinutes: t.startedAtOffsetMinutes ?? mo(r),
        clientId: t.clientId ?? null,
        projectId: t.projectId ?? null,
        tags: [],
        billable: !1,
        notes: '',
        confirmOver24h: !0
      },
      { allowLong: !0 }
    ),
    c = {
      id: qr('entry'),
      kind: 'entry',
      ...l,
      invoiceId: null,
      deletedAt: null,
      createdAtMs: r,
      updatedAtMs: r,
      clockChanged: !1,
      crdtState: null
    };
  (await a.put(c), await n.delete(Pa));
  const d = (await n.get('identity')) ?? { id: 'identity', kind: 'setting', lamport: 0 };
  return (
    (d.lamport = Number(d.lamport ?? 0) + 1),
    await n.put(d),
    await wr(e, 'timer.stop', { entry: c }, { entryId: c.id }, d.lamport, d.deviceId ?? 'local'),
    c
  );
}
function Gd(e, t = Date.now()) {
  return e ? Math.max(0, t - Number(e.startUtcMs)) : 0;
}
const Oa = {
  USD: 2,
  EUR: 2,
  GBP: 2,
  KES: 2,
  JPY: 0,
  KRW: 0,
  XOF: 0,
  XAF: 0,
  XPF: 0,
  CAD: 2,
  AUD: 2,
  CHF: 2,
  CNY: 2,
  INR: 2,
  NGN: 2,
  ZAR: 2,
  SGD: 2,
  HKD: 2,
  NZD: 2,
  SEK: 2,
  NOK: 2,
  DKK: 2,
  PLN: 2,
  CZK: 2,
  HUF: 2,
  RON: 2,
  BRL: 2,
  MXN: 2,
  ARS: 2,
  CLP: 0,
  COP: 2,
  IDR: 2,
  MYR: 2,
  PHP: 2,
  THB: 2,
  TWD: 2,
  AED: 2,
  SAR: 2,
  ILS: 2,
  TRY: 2,
  EGP: 2,
  MAD: 2,
  TZS: 2,
  UGX: 0,
  RWF: 0,
  GHS: 2,
  PKR: 2,
  BDT: 2,
  VND: 0,
  UAH: 2,
  RUB: 2
};
function ga(e) {
  const t = Oa[String(e ?? '').toUpperCase()];
  return t === void 0 ? 2 : t;
}
function zd(e) {
  return Object.prototype.hasOwnProperty.call(Oa, String(e ?? '').toUpperCase());
}
async function Hl(e) {
  const t = We(e, 'vaultState'),
    r = (await t.get('identity')) ?? { id: 'identity', kind: 'setting', lamport: 0 };
  return ((r.lamport = Number(r.lamport ?? 0) + 1), await t.put(r), r);
}
async function Bi(e, t, r = null, n = {}) {
  return tt(['directory', 'revisions', 'vaultState'], 'readwrite', async (a) => {
    const i = We(a, 'directory'),
      s = Date.now(),
      l = r ? await i.get(r) : null,
      c = {
        id: r ?? qr(e),
        kind: e,
        ...t,
        updatedAtMs: s,
        createdAtMs: l?.createdAtMs ?? s,
        deletedAt: l?.deletedAt ?? null
      };
    if (e === 'client') {
      if (((c.name = String(t.name ?? '').slice(0, 200)), !c.name)) throw new Error('client name is required');
      if (
        ((c.billingEmail = String(t.billingEmail ?? '').slice(0, 320)),
        (c.currency = String(t.currency ?? 'USD').toUpperCase()),
        !zd(c.currency))
      )
        throw new Error('unknown ISO 4217 currency code');
      c.roundingPreset = t.roundingPreset ?? { rule: 'none', unitMinutes: 1, scope: 'per-entry' };
    } else if (e === 'project') {
      if (((c.name = String(t.name ?? '').slice(0, 200)), !c.name)) throw new Error('project name is required');
      ((c.clientId = t.clientId ?? null),
        (c.status = t.status === 'archived' ? 'archived' : 'active'),
        (c.weeklyTargetHours = t.weeklyTargetHours ?? null));
    } else if (e === 'rateCard') {
      if (
        ((c.clientId = t.clientId ?? null),
        (c.projectId = t.projectId ?? null),
        (c.effectiveFrom = String(t.effectiveFrom ?? '').slice(0, 10)),
        !/^\d{4}-\d{2}-\d{2}$/.test(c.effectiveFrom))
      )
        throw new Error('effectiveFrom must be YYYY-MM-DD');
      if (
        ((c.rateMinorPerHour = Math.floor(Number(t.rateMinorPerHour))),
        !Number.isFinite(c.rateMinorPerHour) || c.rateMinorPerHour < 0)
      )
        throw new Error('rateMinorPerHour must be a non-negative integer');
      if (!c.clientId && !c.projectId) throw new Error('rate card needs a client or project');
    } else if (e === 'tag') {
      if (
        ((c.name = String(t.name ?? '')
          .trim()
          .slice(0, 60)),
        !c.name)
      )
        throw new Error('tag name is required');
    } else throw new Error(`unknown directory kind ${e}`);
    await i.put(c);
    const d = await Hl(a);
    return (
      await wr(
        a,
        l ? 'directory.update' : 'directory.create',
        { before: l, after: c },
        { before: c, after: l },
        d.lamport,
        d.deviceId ?? n.deviceId ?? 'local'
      ),
      c
    );
  });
}
async function Yd(e, t = {}) {
  return tt(['directory', 'revisions', 'vaultState'], 'readwrite', async (r) => {
    const n = We(r, 'directory'),
      a = await n.get(e);
    if (!a) return null;
    const i = { ...a, deletedAt: Date.now(), updatedAtMs: Date.now() };
    await n.put(i);
    const s = await Hl(r);
    return (
      await wr(
        r,
        'directory.delete',
        { before: a, after: i },
        { before: i, after: a },
        s.lamport,
        s.deviceId ?? t.deviceId ?? 'local'
      ),
      i
    );
  });
}
function Xt(e, t) {
  return e.filter((r) => r.kind === t && !r.deletedAt);
}
function ql(e, t) {
  const r = Ra(Kn(e.startUtcSec, e.utcOffsetMinutes ?? 0)),
    n = t.filter((l) => l.kind === 'rateCard' && !l.deletedAt),
    a = n.filter((l) => l.projectId && l.projectId === e.projectId),
    i = n.filter((l) => l.clientId && l.clientId === e.clientId && (!l.projectId || l.projectId === e.projectId)),
    s = (l) =>
      l
        .filter((c) => c.effectiveFrom <= r)
        .sort((c, d) =>
          c.effectiveFrom < d.effectiveFrom ? 1 : c.effectiveFrom > d.effectiveFrom ? -1 : c.id < d.id ? 1 : -1
        )[0];
  return s(a) ?? s(i) ?? null;
}
const Go = Number.MAX_SAFE_INTEGER;
class Vl extends Error {
  constructor(t) {
    (super(t), (this.name = 'MoneyRangeError'));
  }
}
function un(e, t = 'amount') {
  const r = typeof e == 'bigint' ? e : BigInt(Math.trunc(Number(e))),
    n = BigInt(Go);
  if (r > n || r < -n) throw new Vl(`${t} ${r} exceeds the safe range |x| <= ${Go} minor units`);
  return Number(r);
}
function Wl(e, t) {
  const r = Number(e),
    n = Number(t);
  if (!Number.isInteger(r) || r < 0) throw new Error('seconds must be >= 0');
  if (!Number.isInteger(n) || n < 0) throw new Error('rate_minor_per_hour must be >= 0');
  const a = (BigInt(r) * BigInt(n) + 1800n) / 3600n;
  return un(a, 'line amount');
}
function zo(e, t) {
  const r = BigInt(Math.trunc(Number(e))),
    n = Number(t);
  if (!Number.isInteger(n) || n < 0) throw new Error('bps must be >= 0');
  const a = BigInt(n);
  let i;
  return (r >= 0n ? (i = (r * a + 5000n) / 10000n) : (i = -((-r * a + 5000n) / 10000n)), un(i, 'rounded amount'));
}
function Jd(e, t, r) {
  const n = e.map((f) => un(BigInt(Math.trunc(Number(f))), 'line amount'));
  let a = 0n;
  for (const f of n) a += BigInt(f);
  un(a, 'subtotal');
  let i = zo(Number(a), t);
  const s = Number(a);
  s >= 0 ? i > s && (i = s) : i < s && (i = s);
  const l = s - i,
    c = [];
  for (const f of r) {
    const v = zo(l, f);
    (c.push({ bps: Number(f), amountMinor: v }), un(BigInt(v), 'tax'));
  }
  const d = l + c.reduce((f, v) => f + v.amountMinor, 0);
  return (un(BigInt(d), 'total'), { subtotalMinor: s, discountMinor: i, taxableBaseMinor: l, taxes: c, totalMinor: d });
}
function _a(e, t) {
  const r = Math.trunc(Number(e)),
    n = Number(t);
  if (!Number.isInteger(n) || n < 0) throw new Error('exponent must be >= 0');
  const a = r < 0 ? '-' : '';
  let i = String(Math.abs(r));
  if (n === 0) return a + i;
  i.length <= n && (i = i.padStart(n + 1, '0'));
  const s = i.slice(0, i.length - n),
    l = i.slice(i.length - n);
  return `${a}${s}.${l}`;
}
function Gn(e) {
  return Ui(e);
}
function Ui(e) {
  if (e === null) return 'null';
  if (e === !0) return 'true';
  if (e === !1) return 'false';
  if (typeof e == 'number') {
    if (!Number.isInteger(e)) throw new Error('canonical JSON requires integer numbers only');
    return String(e);
  }
  if (typeof e == 'bigint') return String(e);
  if (typeof e == 'string') return Yo(e);
  if (Array.isArray(e)) return '[' + e.map(Ui).join(',') + ']';
  if (typeof e == 'object')
    return (
      '{' +
      Object.keys(e)
        .sort()
        .map((n) => Yo(n) + ':' + Ui(e[n]))
        .join(',') +
      '}'
    );
  throw new Error(`unsupported type for canonical JSON: ${typeof e}`);
}
function Yo(e) {
  let t = '"';
  for (let r = 0; r < e.length; r++) {
    const n = e.charCodeAt(r),
      a = e[r];
    a === '"'
      ? (t += '\\"')
      : a === '\\'
        ? (t += '\\\\')
        : n >= 32 && n <= 126
          ? (t += a)
          : (t += '\\u' + n.toString(16).padStart(4, '0'));
  }
  return t + '"';
}
function ji(e, t = '$') {
  if (typeof e == 'number' && !Number.isInteger(e)) throw new Error(`non-integer number at ${t}`);
  if (Array.isArray(e)) e.forEach((r, n) => ji(r, `${t}[${n}]`));
  else if (e && typeof e == 'object') for (const [r, n] of Object.entries(e)) ji(n, `${t}.${r}`);
}
const Xd = new Uint32Array([
  1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401,
  607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628,
  770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711,
  113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037,
  2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616,
  659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424,
  2428436474, 2756734187, 3204031479, 3329325298
]);
function fr(e, t) {
  return (e >>> t) | (e << (32 - t));
}
function Qd(e) {
  const t = e.length,
    r = Math.floor((t * 8) / 4294967296),
    n = (t * 8) >>> 0,
    a = new Uint8Array((((t + 9) >> 6) + 1) << 6);
  (a.set(e), (a[t] = 128));
  const i = new DataView(a.buffer);
  (i.setUint32(a.length - 8, r), i.setUint32(a.length - 4, n));
  let s = 1779033703,
    l = 3144134277,
    c = 1013904242,
    d = 2773480762,
    f = 1359893119,
    v = 2600822924,
    p = 528734635,
    m = 1541459225;
  const x = new Uint32Array(64);
  for (let I = 0; I < a.length; I += 64) {
    for (let b = 0; b < 16; b++) x[b] = i.getUint32(I + b * 4);
    for (let b = 16; b < 64; b++) {
      const S = fr(x[b - 15], 7) ^ fr(x[b - 15], 18) ^ (x[b - 15] >>> 3),
        T = fr(x[b - 2], 17) ^ fr(x[b - 2], 19) ^ (x[b - 2] >>> 10);
      x[b] = (x[b - 16] + S + x[b - 7] + T) >>> 0;
    }
    let $ = s,
      E = l,
      H = c,
      P = d,
      Y = f,
      y = v,
      k = p,
      g = m;
    for (let b = 0; b < 64; b++) {
      const S = fr(Y, 6) ^ fr(Y, 11) ^ fr(Y, 25),
        T = (Y & y) ^ (~Y & k),
        G = (g + S + T + Xd[b] + x[b]) >>> 0,
        ae = fr($, 2) ^ fr($, 13) ^ fr($, 22),
        te = ($ & E) ^ ($ & H) ^ (E & H),
        W = (ae + te) >>> 0;
      ((g = k), (k = y), (y = Y), (Y = (P + G) >>> 0), (P = H), (H = E), (E = $), ($ = (G + W) >>> 0));
    }
    ((s = (s + $) >>> 0),
      (l = (l + E) >>> 0),
      (c = (c + H) >>> 0),
      (d = (d + P) >>> 0),
      (f = (f + Y) >>> 0),
      (v = (v + y) >>> 0),
      (p = (p + k) >>> 0),
      (m = (m + g) >>> 0));
  }
  const D = new Uint8Array(32),
    _ = new DataView(D.buffer);
  return (
    _.setUint32(0, s),
    _.setUint32(4, l),
    _.setUint32(8, c),
    _.setUint32(12, d),
    _.setUint32(16, f),
    _.setUint32(20, v),
    _.setUint32(24, p),
    _.setUint32(28, m),
    D
  );
}
function Zd(e) {
  const t = new TextEncoder().encode(String(e));
  return [...Qd(t)].map((r) => r.toString(16).padStart(2, '0')).join('');
}
const Kl = '0'.repeat(64),
  ef = ['recordHash', 'id', 'kind'];
function Gl(e) {
  const t = {};
  for (const [n, a] of Object.entries(e)) ef.includes(n) || (t[n] = a);
  ji(t);
  const r = Gn(t);
  return Zd(r);
}
function tf(e, t) {
  const r = { ...e, prevHash: t ?? Kl };
  return ((r.recordHash = Gl(r)), r);
}
function zl(e) {
  let t = Kl;
  for (let r = 0; r < e.length; r++) {
    const n = e[r];
    if (n.prevHash !== t) return { valid: !1, brokenAtIndex: r, count: e.length };
    const a = Gl(n);
    if (n.recordHash !== a) return { valid: !1, brokenAtIndex: r, count: e.length };
    t = a;
  }
  return { valid: !0, brokenAtIndex: null, count: e.length };
}
const Jo = 4,
  Xo = 8;
function rf(e, t, r) {
  const n = Number(t),
    a = Number(r);
  if (!Number.isInteger(n) || n < 1) throw new Error('counter must be an integer >= 1');
  if (!Number.isInteger(a) || a < Jo || a > Xo) throw new Error(`width must be an integer between ${Jo} and ${Xo}`);
  if (!/^[A-Za-z0-9._-]*$/.test(e ?? ''))
    throw new Error('prefix may only contain letters, digits, dot, underscore and dash');
  return `${e}${String(n).padStart(a, '0')}`;
}
function nf(e, t, r) {
  const n = Number(e);
  if (!Number.isInteger(n) || n < 0) throw new Error('roundSeconds expects a non-negative integer');
  const a = Number(r);
  if (!Number.isInteger(a) || a <= 0) throw new Error('unitSeconds must be a positive integer');
  switch (t) {
    case 'none':
      return n;
    case 'up':
      return Math.ceil(n / a) * a;
    case 'nearest':
      return Math.floor((n + Math.floor(a / 2)) / a) * a;
    case 'down':
      return Math.floor(n / a) * a;
    default:
      throw new Error(`unknown rounding rule: ${t}`);
  }
}
const Li = 2,
  Fi = 1e4;
class pr extends Error {
  constructor(t, r = 'invalid') {
    (super(t), (this.name = 'InvoiceError'), (this.code = r));
  }
}
function Yl(e, t, { grouping: r = 'entry', rounding: n = { rule: 'none', unitMinutes: 1, scope: 'per-entry' } } = {}) {
  const a = [];
  for (const i of e) {
    const s = Pi(i.startUtcSec, i.endUtcSec, i.utcOffsetMinutes ?? 0);
    for (const l of s) {
      const c = l.endSec - l.startSec,
        d = ql({ ...i, startUtcSec: l.startSec }, t),
        f = d ? d.rateMinorPerHour : 0;
      let v = c;
      n.rule !== 'none' && (v = nf(c, n.rule, Math.floor(Number(n.unitMinutes) || 1) * 60));
      const p = Wl(v, f);
      a.push({
        entryId: i.id,
        projectId: i.projectId ?? null,
        clientId: i.clientId ?? null,
        day: Ra(l.dayIndex),
        startSec: l.startSec,
        endSec: l.endSec,
        seconds: c,
        billedSeconds: v,
        rateMinorPerHour: f,
        amountMinor: p,
        description: i.description || '(no description)'
      });
    }
  }
  if (r === 'project' || r === 'project-day') {
    const i = new Map();
    for (const s of a) {
      const l = r === 'project' ? `${s.projectId ?? ''}` : `${s.projectId ?? ''}\0${s.day}`;
      i.has(l) ||
        i.set(l, {
          entryId: null,
          projectId: s.projectId,
          clientId: s.clientId,
          day: r === 'project-day' ? s.day : null,
          seconds: 0,
          billedSeconds: 0,
          rateMinorPerHour: s.rateMinorPerHour,
          amountMinor: 0,
          description: s.description
        });
      const c = i.get(l);
      ((c.seconds += s.seconds), (c.billedSeconds += s.billedSeconds), (c.amountMinor += s.amountMinor));
    }
    return [...i.values()];
  }
  return a;
}
function go(e) {
  const t = Math.floor(Number(e.discountBps ?? 0));
  if (t < 0 || t > Fi) throw new pr(`discount must be between 0 and ${Fi} basis points`, 'discount');
  const r = (e.taxBpsList ?? []).map((c) => Math.floor(Number(c)));
  if (r.length > Li) throw new pr(`at most ${Li} tax lines`, 'tax');
  for (const c of r) if (c < 0) throw new pr('tax bps must be non-negative', 'tax');
  const n = Yl(e.entries ?? [], e.rateCards ?? [], { grouping: e.grouping ?? 'entry', rounding: e.rounding }),
    a = (e.manualLines ?? []).map((c) => ({
      entryId: null,
      projectId: c.projectId ?? null,
      clientId: e.clientId,
      day: null,
      seconds: 0,
      billedSeconds: 0,
      rateMinorPerHour: 0,
      amountMinor: Math.floor(Number(c.amountMinor)),
      description: String(c.description ?? 'Manual line').slice(0, 500),
      manual: !0,
      quantity: 1
    }));
  for (const c of a)
    if (!Number.isFinite(c.amountMinor)) throw new pr('manual line amount must be an integer', 'manual');
  const i = [...n, ...a];
  if (i.some((c) => c.amountMinor < 0) && e.kind !== 'creditNote')
    throw new pr('negative amounts are allowed only on credit notes', 'manual');
  const l = Jd(
    i.map((c) => c.amountMinor),
    t,
    r
  );
  return {
    id: qr('invoice'),
    kind: 'invoice',
    status: 'draft',
    number: null,
    invoiceKind: e.kind ?? 'invoice',
    clientId: e.clientId,
    currency: String(e.currency ?? 'USD').toUpperCase(),
    fromDay: e.fromDay,
    toDay: e.toDay,
    grouping: e.grouping ?? 'entry',
    rounding: e.rounding ?? { rule: 'none', unitMinutes: 1, scope: 'per-entry' },
    discountBps: t,
    taxBpsList: r,
    lines: i,
    totals: l,
    creditNoteFor: e.creditNoteFor ?? null,
    entryIds: (e.entries ?? []).map((c) => c.id),
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
    issuedAtMs: null,
    frozenJson: null
  };
}
async function Jl(e, t = {}) {
  return tt(['invoices', 'entries', 'directory', 'vaultState', 'revisions'], 'readwrite', async (r) => {
    const n = We(r, 'invoices'),
      a = We(r, 'entries'),
      i = We(r, 'vaultState'),
      s = await n.get(e);
    if (!s || s.kind !== 'invoice') throw new pr('draft not found', 'not-found');
    if (s.status !== 'draft') throw new pr('only drafts can be issued', 'status');
    const l = 'sequence:invoice';
    let c = (await n.get(l)) ?? { id: l, kind: 'sequence', prefix: 'INV-', width: 4, counter: 0 };
    c.counter = Number(c.counter ?? 0) + 1;
    const d = rf(c.prefix, c.counter, c.width),
      f = Math.floor(Date.now() / 1e3),
      v = {
        number: d,
        invoiceKind: s.invoiceKind,
        clientId: s.clientId,
        currency: s.currency,
        fromDay: s.fromDay,
        toDay: s.toDay,
        grouping: s.grouping,
        roundingRule: s.rounding?.rule ?? 'none',
        roundingUnitMinutes: s.rounding?.unitMinutes ?? 1,
        roundingScope: s.rounding?.scope ?? 'per-entry',
        discountBps: s.discountBps,
        taxBpsList: s.taxBpsList,
        lines: s.lines.map((E) => ({
          entryId: E.entryId,
          projectId: E.projectId,
          day: E.day,
          seconds: E.seconds,
          billedSeconds: E.billedSeconds,
          rateMinorPerHour: E.rateMinorPerHour,
          amountMinor: E.amountMinor,
          description: E.description,
          manual: E.manual ? 1 : 0
        })),
        totals: s.totals,
        creditNoteFor: s.creditNoteFor,
        issuedAtSec: f
      },
      p = Gn(v),
      m = await n.getAllByIndex('kind', 'audit');
    m.sort((E, H) => E.sequence - H.sequence);
    const x = m.length > 0 ? m[m.length - 1] : null,
      D = await tf(
        {
          sequence: m.length + 1,
          invoiceNumber: d,
          issuedAtSec: f,
          totalMinor: s.totals.totalMinor,
          currency: s.currency
        },
        x ? x.recordHash : null
      ),
      _ = {
        ...s,
        status: 'issued',
        number: d,
        frozenJson: p,
        issuedAtMs: Date.now(),
        updatedAtMs: Date.now(),
        auditSequence: D.sequence
      };
    (await n.put(_),
      await n.put(c),
      await n.put({ id: `audit:${String(D.sequence).padStart(6, '0')}`, kind: 'audit', ...D }));
    const I = [];
    for (const E of s.entryIds ?? []) {
      const H = await a.get(E);
      if (!H) continue;
      const P = { ...H, invoiceId: s.id, updatedAtMs: Date.now() };
      (await a.put(P), I.push(P));
    }
    const $ = `queue-${qr('op')}`;
    return (
      await i.put({
        id: $,
        kind: 'queue',
        operationId: qr('op'),
        type: 'invoice.issue',
        payload: { invoiceId: s.id, number: d, entryIds: I.map((E) => E.id) },
        attempt: 0,
        nextAttemptAt: 0,
        createdAtMs: Date.now()
      }),
      { invoice: _, auditRecord: D, sequence: c }
    );
  });
}
function Xl(e, t, r, n = []) {
  if (!e || e.status !== 'issued') throw new pr('credit notes reference issued invoices only', 'status');
  return go({
    kind: 'creditNote',
    creditNoteFor: e.number,
    clientId: e.clientId,
    currency: e.currency,
    fromDay: e.fromDay,
    toDay: e.toDay,
    grouping: e.grouping,
    rounding: e.rounding,
    discountBps: e.discountBps,
    taxBpsList: e.taxBpsList,
    entries: [],
    rateCards: [],
    manualLines: [
      ...e.lines.map((a) => ({
        amountMinor: -Math.abs(a.amountMinor),
        description: `Credit for ${a.description}`,
        projectId: a.projectId
      })),
      ...n
    ]
  });
}
async function Ql(e) {
  return tt(['invoices'], 'readwrite', async (t) => {
    const r = We(t, 'invoices'),
      n = await r.get(e);
    if (!n) return !1;
    if (n.status !== 'draft') throw new pr('issued invoices are immutable and cannot be deleted', 'status');
    return (await r.delete(e), !0);
  });
}
async function Zl() {
  return tt(['invoices'], 'readonly', async (e) => {
    const r = await We(e, 'invoices').getAllByIndex('kind', 'audit');
    return (r.sort((n, a) => n.sequence - a.sequence), zl(r));
  });
}
const af = Object.freeze(
  Object.defineProperty(
    {
      __proto__: null,
      InvoiceError: pr,
      MAX_DISCOUNT_BPS: Fi,
      MAX_TAX_LINES: Li,
      MoneyRangeError: Vl,
      buildLines: Yl,
      composeCreditNote: Xl,
      composeDraft: go,
      deleteInvoiceDraft: Ql,
      issueDraft: Jl,
      verifyInvoiceChain: Zl
    },
    Symbol.toStringTag,
    { value: 'Module' }
  )
);
function ec(e, t) {
  return Number(t) <= Number(e);
}
function of(e) {
  const t = e
      .filter((n) => !ec(n.startSec, n.endSec))
      .map((n) => ({ id: String(n.id), startSec: Number(n.startSec), endSec: Number(n.endSec) }))
      .sort((n, a) => n.startSec - a.startSec || (n.id < a.id ? -1 : n.id > a.id ? 1 : 0)),
    r = [];
  for (let n = 0; n < t.length; n++) {
    const a = t[n];
    for (let i = n + 1; i < t.length; i++) {
      const s = t[i];
      if (s.startSec >= a.endSec) break;
      if (a.startSec < s.endSec && s.startSec < a.endSec) {
        const [l, c] = a.id <= s.id ? [a, s] : [s, a];
        r.push({ aId: l.id, bId: c.id, a: l, b: c });
      }
    }
  }
  return (r.sort((n, a) => (n.aId < a.aId ? -1 : n.aId > a.aId ? 1 : n.bId < a.bId ? -1 : n.bId > a.bId ? 1 : 0)), r);
}
function sf(e) {
  return e
    .filter((t) => ec(t.startSec, t.endSec))
    .map((t) => ({ id: String(t.id), startSec: Number(t.startSec), endSec: Number(t.endSec) }))
    .sort((t, r) => (t.id < r.id ? -1 : t.id > r.id ? 1 : 0));
}
const lf = 4e3,
  cf = 5e3;
class uf {
  constructor(t = {}) {
    ((this._now = t.now ?? (() => Date.now())),
      (this._monotonic = t.monotonic ?? (() => performance.now())),
      (this._onEvent = t.onEvent ?? (() => {})),
      (this._timer = null),
      (this._last = null),
      (this.events = []));
  }
  sample() {
    const t = this._now(),
      r = this._monotonic();
    if (this._last !== null) {
      const n = t - this._last.wall,
        a = r - this._last.mono,
        i = Math.abs(n - a);
      let s = null;
      if ((n < 0 ? (s = 'backward-jump') : i > cf && (s = 'discrepancy'), s)) {
        const l = {
          kind: s,
          atWallMs: t,
          wallDeltaMs: Math.round(n),
          monoDeltaMs: Math.round(a),
          discrepancyMs: Math.round(i)
        };
        (this.events.push(l), this._onEvent(l));
      }
    }
    return ((this._last = { wall: t, mono: r }), { wall: t, mono: r });
  }
  start(t = lf) {
    this._timer === null && (this.sample(), (this._timer = setInterval(() => this.sample(), t)));
  }
  stop() {
    this._timer !== null && (clearInterval(this._timer), (this._timer = null));
  }
  hasEventBefore(t) {
    return this.events.some((r) => r.atWallMs <= t);
  }
  reset() {
    ((this.events = []), (this._last = null));
  }
}
const C = st({
    booted: !1,
    bootError: null,
    drawer: null,
    role: 'standard',
    preset: 'guided',
    theme: 'dark-obsidian',
    frame: 'desktop',
    motionIntensity: 100,
    shaderIntensity: 70,
    reducedMotion: !1,
    weekStart: 1,
    targetHours: 40,
    toasts: [],
    paletteOpen: !1,
    shortcutsOpen: !1,
    focusPinned: !1,
    nowMs: Date.now(),
    hardwareReport: null,
    probing: !1,
    apkManifest: null,
    parityReport: null,
    sourceAudit: null,
    diagnostics: [],
    lastTimings: {}
  }),
  le = st({
    entries: [],
    directory: [],
    invoices: [],
    audit: [],
    queue: [],
    activeTimer: null,
    settings: {},
    searchQuery: '',
    searchResults: null,
    weekAnchorDayIndex: null
  }),
  ba = new uf({
    onEvent: (e) => {
      C.diagnostics.push({ type: 'clock', ...e, at: Date.now() });
    }
  });
function Ne(e, t = 'info', r = 4200) {
  const n = Ca();
  (C.toasts.push({ id: n, message: e, kind: t }),
    setTimeout(() => {
      const a = C.toasts.findIndex((i) => i.id === n);
      a >= 0 && C.toasts.splice(a, 1);
    }, r));
}
function tc(e = le.activeTimer, t = C.nowMs) {
  return Gd(e, t);
}
async function df() {
  try {
    (await za(), await ff(), await xt(), (C.booted = !0), ba.start());
  } catch (e) {
    C.bootError = String(e?.message ?? e);
  }
}
async function ff() {
  (await tt(['vaultState'], 'readwrite', async (e) => {
    const t = We(e, 'vaultState');
    let r = await t.get('identity');
    r || ((r = { id: 'identity', kind: 'setting', workspaceId: Ca(), deviceId: Ca(), lamport: 0 }), await t.put(r));
    const n = {
      theme: 'dark-obsidian',
      role: 'standard',
      frame: 'desktop',
      weekStart: 1,
      targetHours: 40,
      motionIntensity: 100,
      shaderIntensity: 70
    };
    for (const [a, i] of Object.entries(n)) {
      const s = `setting:${a}`;
      (await t.get(s)) || (await t.put({ id: s, kind: 'setting', key: a, value: i }));
    }
  }),
    await vf());
}
async function vf() {
  const e = await tt(['vaultState'], 'readonly', (t) => We(t, 'vaultState').getAll());
  for (const t of e) t.kind === 'setting' && t.key && (le.settings[t.key] = t.value);
  ((C.theme = le.settings.theme ?? 'dark-obsidian'),
    (C.role = le.settings.role ?? 'standard'),
    (C.frame = le.settings.frame ?? 'desktop'),
    (C.weekStart = Number(le.settings.weekStart ?? 1)),
    (C.targetHours = Number(le.settings.targetHours ?? 40)),
    (C.motionIntensity = Number(le.settings.motionIntensity ?? 100)),
    (C.shaderIntensity = Number(le.settings.shaderIntensity ?? 70)));
}
async function or(e, t) {
  (await tt(['vaultState'], 'readwrite', async (r) => {
    await We(r, 'vaultState').put({ id: `setting:${e}`, kind: 'setting', key: e, value: t });
  }),
    (le.settings[e] = t));
}
async function xt() {
  const e = performance.now(),
    [t, r, n, a] = await Promise.all([
      tt(['entries'], 'readonly', (i) => We(i, 'entries').getAll()),
      tt(['directory'], 'readonly', (i) => We(i, 'directory').getAll()),
      tt(['invoices'], 'readonly', (i) => We(i, 'invoices').getAll()),
      tt(['vaultState'], 'readonly', (i) => We(i, 'vaultState').getAll())
    ]);
  ((le.entries = t),
    (le.directory = r),
    (le.invoices = n.filter((i) => i.kind === 'invoice')),
    (le.audit = n.filter((i) => i.kind === 'audit').sort((i, s) => i.sequence - s.sequence)),
    (le.queue = a.filter((i) => i.kind === 'queue')),
    (le.activeTimer = a.find((i) => i.kind === 'activeTimer') ?? null),
    (C.lastTimings.reloadMs = Math.round(performance.now() - e)));
}
async function _o(e, t, r) {
  const n = await Wd({ description: e, clientId: t, projectId: r });
  return (n.stoppedEntry && Ne('Previous timer stopped and logged', 'info'), await xt(), n);
}
async function bo() {
  const e = await Kd();
  return (await xt(), e && Ne('Timer logged as entry', 'success'), e);
}
async function yo(e) {
  const t = await Ll(e);
  return (await xt(), Ne('Entry added', 'success'), t);
}
async function pf(e, t) {
  const r = await jd(e, t);
  return (await xt(), Ne('Entry updated', 'success'), r);
}
async function hf(e) {
  const t = await Ld(e);
  return (await xt(), Ne(`${t.deleted} entr${t.deleted === 1 ? 'y' : 'ies'} deleted`, 'info', 8e3), t);
}
async function Qo(e) {
  const t = await Fd(e);
  return (await xt(), Ne(`${t.restored} restored`, 'success'), t);
}
async function mf(e) {
  const t = await Hd(e);
  return (await xt(), Ne(`${t.length} duplicated`, 'success'), t);
}
async function oa(e, t) {
  const r = await qd(e, t);
  return (await xt(), Ne(`${r.length} updated`, 'success'), r);
}
async function sa(e, t, r = null) {
  const n = await Bi(e, t, r);
  return (await xt(), Ne('Saved', 'success'), n);
}
async function la(e) {
  (await Yd(e), await xt(), Ne('Deleted', 'info'));
}
async function gf(e) {
  const t = le.directory,
    r = go({ ...e, rateCards: t });
  return (
    await tt(['invoices'], 'readwrite', async (n) => {
      await We(n, 'invoices').put(r);
    }),
    await xt(),
    r
  );
}
async function _f(e) {
  const t = await Jl(e);
  return (await xt(), Ne(`Invoice ${t.invoice.number} issued`, 'success'), t);
}
async function bf(e, t = []) {
  const r = Xl(e, le.entries, le.directory, t);
  return (
    await tt(['invoices'], 'readwrite', async (n) => {
      await We(n, 'invoices').put(r);
    }),
    await xt(),
    Ne('Credit note draft created', 'success'),
    r
  );
}
async function yf() {
  return Zl();
}
async function wf(e, t) {
  const r = await Vd(e, t);
  return (await xt(), Ne('Trim applied (reversible via revisions)', 'success'), r);
}
function Sf(e) {
  return ql(e, le.directory);
}
typeof setInterval == 'function' &&
  setInterval(() => {
    C.nowMs = Date.now();
  }, 1e3);
function Zo(e) {
  return Object.prototype.toString.call(e) === '[object Date]';
}
function Hi(e, t, r, n) {
  if (typeof r == 'number' || Zo(r)) {
    const a = n - r,
      i = (r - t) / (e.dt || 1 / 60),
      s = e.opts.stiffness * a,
      l = e.opts.damping * i,
      c = (s - l) * e.inv_mass,
      d = (i + c) * e.dt;
    return Math.abs(d) < e.opts.precision && Math.abs(a) < e.opts.precision
      ? n
      : ((e.settled = !1), Zo(r) ? new Date(r.getTime() + d) : r + d);
  } else {
    if (Array.isArray(r)) return r.map((a, i) => Hi(e, t[i], r[i], n[i]));
    if (typeof r == 'object') {
      const a = {};
      for (const i in r) a[i] = Hi(e, t[i], r[i], n[i]);
      return a;
    } else throw new Error(`Cannot spring ${typeof r} values`);
  }
}
function wo(e, t = {}) {
  const r = Md(e),
    { stiffness: n = 0.15, damping: a = 0.8, precision: i = 0.01 } = t;
  let s,
    l,
    c,
    d = e,
    f = e,
    v = 1,
    p = 0,
    m = !1;
  function x(_, I = {}) {
    f = _;
    const $ = (c = {});
    return e == null || I.hard || (D.stiffness >= 1 && D.damping >= 1)
      ? ((m = !0), (s = ir.now()), (d = _), r.set((e = f)), Promise.resolve())
      : (I.soft && ((p = 1 / ((I.soft === !0 ? 0.5 : +I.soft) * 60)), (v = 0)),
        (m = !1),
        l ||
          ((s = ir.now()),
          (l = _d((E) => {
            if (m) return ((m = !1), (l = null), !1);
            v = Math.min(v + p, 1);
            const H = Math.min(E - s, 1e3 / 30),
              P = { inv_mass: v, opts: D, settled: !0, dt: (H * 60) / 1e3 },
              Y = Hi(P, d, e, f);
            return ((s = E), (d = e), r.set((e = Y)), P.settled && (l = null), !P.settled);
          }))),
        new Promise((E) => {
          l.promise.then(() => {
            $ === c && E();
          });
        }));
  }
  const D = { set: x, update: (_, I) => x(_(f, e), I), subscribe: r.subscribe, stiffness: n, damping: a, precision: i };
  return D;
}
var kf = U(
    '<span class="timer-elapsed" aria-live="off"> </span> <span class="tiny muted" style="min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"> </span>',
    1
  ),
  xf = U(
    '<input class="desc" type="text" placeholder="What are you working on?" maxlength="500" aria-label="Timer description"/>'
  ),
  es = U('<option> </option>'),
  If = U(
    '<div class="timer-bar"><!> <select aria-label="Client (optional)"><option>Unassigned</option><!></select> <select aria-label="Project (optional)"><option>Unassigned</option><!></select> <button class="primary timer-start"> </button></div>'
  );
function Af(e, t) {
  gt(t, !0);
  let r = O(''),
    n = O(''),
    a = O('');
  const i = $e(() => Xt(le.directory, 'client')),
    s = $e(() => Xt(le.directory, 'project'));
  async function l() {
    le.activeTimer ? await bo() : (await _o(o(r), o(n) || null, o(a) || null), w(r, ''));
  }
  function c(P) {
    P.key === 'Enter' && (P.preventDefault(), l());
  }
  var d = If(),
    f = h(d);
  {
    var v = (P) => {
        var Y = kf(),
          y = Tt(Y),
          k = M(y, !0),
          g = u(y, 2),
          b = M(g, !0);
        (ee(
          (S) => {
            (A(k, S), A(b, le.activeTimer.description || 'Unassigned'));
          },
          [() => ar(tc() / 1e3)]
        ),
          R(P, Y));
      },
      p = (P) => {
        var Y = xf();
        (F('keydown', Y, c),
          Le(
            Y,
            () => o(r),
            (y) => w(r, y)
          ),
          R(P, Y));
      };
    ve(f, (P) => {
      le.activeTimer ? P(v) : P(p, -1);
    });
  }
  var m = u(f, 2),
    x = h(m);
  x.value = x.__value = '';
  var D = u(x);
  (He(
    D,
    17,
    () => o(i),
    (P) => P.id,
    (P, Y) => {
      var y = es(),
        k = M(y, !0),
        g = {};
      (ee(() => {
        (A(k, o(Y).name), g !== (g = o(Y).id) && (y.value = (y.__value = g) ?? ''));
      }),
        R(P, y));
    }
  ),
    Mt(m));
  var _ = u(m, 2),
    I = h(_);
  I.value = I.__value = '';
  var $ = u(I);
  (He(
    $,
    17,
    () => o(s),
    (P) => P.id,
    (P, Y) => {
      var y = es(),
        k = M(y, !0),
        g = {};
      (ee(() => {
        (A(k, o(Y).name), g !== (g = o(Y).id) && (y.value = (y.__value = g) ?? ''));
      }),
        R(P, y));
    }
  ),
    Mt(_));
  var E = u(_, 2),
    H = M(E, !0);
  (ee(() => {
    (at(E, 'aria-label', le.activeTimer ? 'Stop timer' : 'Start timer'), A(H, le.activeTimer ? 'Stop' : 'Start'));
  }),
    Et(
      m,
      () => o(n),
      (P) => w(n, P)
    ),
    Et(
      _,
      () => o(a),
      (P) => w(a, P)
    ),
    F('click', E, l),
    R(e, d),
    _t());
}
Dt(['keydown', 'click']);
var Mf = U(
    '<button><svg class="dock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path></path></svg> <span> </span></button>'
  ),
  Ef = U(
    '<div class="dock-region"><svg width="0" height="0" aria-hidden="true" style="position: absolute"><filter id="gooey"><feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur"></feGaussianBlur><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -9" result="goo"></feColorMatrix><feBlend in="SourceGraphic" in2="goo"></feBlend></filter></svg> <nav class="dock" style="filter: url(#gooey)" aria-label="Main navigation"></nav></div>'
  );
function Tf(e, t) {
  gt(t, !0);
  const r = () => fo(s, '$scales', n),
    [n, a] = vo(),
    i = [
      { id: null, label: 'Timer', icon: 'M12 6v6l4 2' },
      { id: 'timesheet', label: 'Timesheet', icon: 'M4 6h16M4 12h16M4 18h10' },
      { id: 'directory', label: 'Directory', icon: 'M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8' },
      { id: 'invoices', label: 'Invoices', icon: 'M7 7h10v12H7zM9 7V5h6v2M9 12h6M9 16h4' },
      {
        id: 'audit',
        label: 'Audit',
        icon: 'M12 9v4M12 17h.01M10.3 4.3 2.6 18a1.8 1.8 0 0 0 1.6 2.7h15.6A1.8 1.8 0 0 0 21.4 18L13.7 4.3a1.8 1.8 0 0 0-3.4 0'
      },
      { id: 'export', label: 'Export', icon: 'M12 3v12M7 10l5 5 5-5M5 21h14' },
      {
        id: 'settings',
        label: 'Settings',
        icon: 'M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1'
      }
    ],
    s = {};
  for (const v of i) s[v.id ?? 'timer'] = wo(1, { stiffness: 0.35, damping: 0.55 });
  function l(v, p) {
    const m = v ?? 'timer';
    if (C.reducedMotion || C.motionIntensity === 0) s[m].set(p, { instant: !0 });
    else {
      const x = C.motionIntensity / 100;
      s[m].set(p, { stiffness: 0.18 + 0.5 * x, damping: 0.4 + 0.35 * x });
    }
  }
  function c(v) {
    ((C.drawer = C.drawer === v ? null : v), v === null && (C.drawer = null));
  }
  var d = Ef(),
    f = u(h(d), 2);
  (He(
    f,
    21,
    () => i,
    (v) => v.id ?? 'timer',
    (v, p) => {
      const m = $e(() => o(p).id ?? 'timer');
      var x = Mf();
      let D;
      var _ = h(x),
        I = M(_),
        $ = u(_, 2),
        E = M($, !0);
      (ee(() => {
        (co(x, `transform: scale(${r()[o(m)] ?? ''})`),
          at(x, 'aria-label', o(p).label),
          at(x, 'aria-current', C.drawer === o(p).id ? 'page' : void 0),
          (D = Ht(x, 1, '', null, D, { active: C.drawer === o(p).id || (o(p).id === null && C.drawer === null) })),
          at(I, 'd', o(p).icon),
          A(E, o(p).label));
      }),
        Pn('pointerenter', x, () => l(o(p).id, 1.16)),
        Pn('pointerleave', x, () => l(o(p).id, 1)),
        Pn('focus', x, () => l(o(p).id, 1.12)),
        Pn('blur', x, () => l(o(p).id, 1)),
        F('click', x, () => c(o(p).id)),
        R(v, x));
    }
  ),
    R(e, d),
    _t(),
    a());
}
Dt(['click']);
var Df = U(
  '<div role="dialog" aria-modal="true" tabindex="-1"><div class="drawer-header"><h2> </h2> <div class="row"><button class="ghost" aria-label="Close drawer">✕</button></div></div> <div class="drawer-body"><!></div></div>'
);
function er(e, t) {
  gt(t, !0);
  const r = () => fo(c, '$push', n),
    [n, a] = vo();
  let i = An(t, 'wide', 3, !1),
    s = An(t, 'side', 3, 'right');
  const l = 1,
    c = wo(0, { stiffness: 0.22, damping: 0.6 });
  Fr(() => {
    if (C.reducedMotion || C.motionIntensity === 0) c.set(l, { instant: !0 });
    else {
      const g = C.motionIntensity / 100;
      c.set(l, { stiffness: 0.14 + 0.35 * g, damping: 0.45 + 0.3 * g });
    }
  });
  let d = O(null),
    f = 0;
  function v() {
    (t.onclose?.(), (C.drawer = null));
  }
  function p(g) {
    if (g.key === 'Escape') {
      (g.stopPropagation(), v());
      return;
    }
    if (g.key === 'Tab' && o(d)) {
      const b = o(d).querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (b.length === 0) return;
      const S = b[0],
        T = b[b.length - 1];
      g.shiftKey && document.activeElement === S
        ? (g.preventDefault(), T.focus())
        : !g.shiftKey && document.activeElement === T && (g.preventDefault(), S.focus());
    }
  }
  async function m() {
    (await wl(), o(d)?.querySelector('input, button, select, textarea')?.focus?.());
  }
  Fr(
    () => (
      m(),
      (C.depthPush = { scale: 0.94, radius: 28, blur: 8, value: r() }),
      () => {
        C.depthPush = null;
      }
    )
  );
  function x(g) {
    f = g.touches[0].clientX;
  }
  function D(g) {
    const b = g.changedTouches[0].clientX - f;
    (s() === 'right' && b > 90 && v(), s() === 'left' && b < -90 && v());
  }
  var _ = Df();
  let I;
  var $ = h(_),
    E = h($),
    H = M(E, !0),
    P = u(E, 2),
    Y = M(P),
    y = u($, 2),
    k = h(y);
  (md(k, () => t.children),
    Nl(
      _,
      (g) => w(d, g),
      () => o(d)
    ),
    ee(
      (g) => {
        ((I = Ht(_, 1, 'drawer svelte-ledzjv', null, I, { wide: i(), left: s() === 'left' })),
          at(_, 'aria-label', t.title),
          co(_, `opacity: ${g ?? ''}; transform: translateX(${(1 - r()) * (s() === 'right' ? 40 : -40)}px);`),
          A(H, t.title));
      },
      [() => Math.min(1, r() * 1.4)]
    ),
    F('keydown', _, p),
    F('touchstart', _, x),
    F('touchend', _, D),
    F('click', Y, v),
    R(e, _),
    _t(),
    a());
}
Dt(['keydown', 'touchstart', 'touchend', 'click']);
var $f = td(
  '<svg class="util-ring" viewBox="0 0 132 132" role="img"><circle cx="66" cy="66" fill="none" stroke="rgba(128,140,160,0.25)" stroke-width="11"></circle><circle cx="66" cy="66" fill="none" stroke="var(--accent)" stroke-width="11" stroke-linecap="round" transform="rotate(-90 66 66)"></circle><text class="value" x="66" y="62" text-anchor="middle"> </text><text x="66" y="82" text-anchor="middle" fill="var(--ink-dim)" font-size="11"> </text></svg>'
);
function Cf(e, t) {
  gt(t, !0);
  let r = An(t, 'billableSeconds', 3, 0),
    n = An(t, 'targetHours', 3, 40);
  const a = $e(() => Math.max(0, Math.min(168, Number(n()))) * 3600),
    i = $e(() => (o(a) <= 0 ? 0 : Math.max(0, Math.min(1, r() / o(a))))),
    s = $e(() => Math.round(o(i) * 100)),
    l = 54,
    c = $e(() => 2 * Math.PI * l),
    d = $e(() => (r() / 3600).toFixed(1));
  var f = $f(),
    v = h(f);
  at(v, 'r', l);
  var p = u(v);
  at(p, 'r', l);
  var m = u(p),
    x = M(m),
    D = u(m),
    _ = M(D);
  (ee(() => {
    (at(f, 'aria-label', `Billable utilization ${o(s) ?? ''}% of target`),
      at(p, 'stroke-dasharray', `${o(c) * o(i)} ${o(c) ?? ''}`),
      A(x, `${o(d) ?? ''}h`),
      A(_, `of ${n() ?? ''}h target`));
  }),
    R(e, f),
    _t());
}
var Nf = U('<div class="sim-banner" role="alert" style="color: var(--danger); border-color: var(--danger)"> </div>'),
  Rf = U(
    '<div><label for="ed-dur">Duration (minutes)</label> <input id="ed-dur" type="number" min="1" max="100000"/></div>'
  ),
  Pf = U(
    '<div class="grid-2"><div><label for="ed-ed">End date</label> <input id="ed-ed" type="date"/></div> <div><label for="ed-et">End time</label> <input id="ed-et" type="time"/></div></div>'
  ),
  ts = U('<option> </option>'),
  Of = U(
    '<div class="col"><!> <div><label for="ed-desc">Description (≤ 500 characters)</label> <input id="ed-desc" type="text" maxlength="500"/></div> <div class="grid-2"><div><label for="ed-sd">Start date</label> <input id="ed-sd" type="date"/></div> <div><label for="ed-st">Start time</label> <input id="ed-st" type="time"/></div></div> <label class="row tiny" style="gap: 0.4em"><input type="checkbox"/> Use a duration instead of an end time</label> <!> <div class="grid-2"><div><label for="ed-client">Client</label> <select id="ed-client"><option>Unassigned</option><!></select></div> <div><label for="ed-project">Project</label> <select id="ed-project"><option>Unassigned</option><!></select></div></div> <div><label for="ed-tags">Tags (comma separated, ≤ 20)</label> <input id="ed-tags" type="text"/></div> <label class="row tiny" style="gap: 0.4em"><input type="checkbox"/> Billable</label> <div><label for="ed-notes">Notes (≤ 5,000 characters, stored as plain text)</label> <textarea id="ed-notes" maxlength="5000"></textarea></div> <label class="row tiny" style="gap: 0.4em"><input type="checkbox"/> Confirm entries longer than 24 hours</label> <div class="row"><button class="primary"> </button> <button class="ghost">Cancel</button></div></div>'
  );
function rs(e, t) {
  gt(t, !0);
  let r = An(t, 'entry', 3, null),
    n = An(t, 'ondone', 3, null);
  const a = $e(() => !!r());
  let i = O(st(r()?.description ?? '')),
    s = O(''),
    l = O(''),
    c = O(''),
    d = O(''),
    f = O(!1),
    v = O(30),
    p = O(st(r()?.clientId ?? '')),
    m = O(st(r()?.projectId ?? '')),
    x = O(st((r()?.tags ?? []).join(', '))),
    D = O(st(!!r()?.billable)),
    _ = O(st(r()?.notes ?? '')),
    I = O(!1),
    $ = O('');
  const E = $e(() => Xt(le.directory, 'client')),
    H = $e(() => Xt(le.directory, 'project'));
  function P(J) {
    return String(J).padStart(2, '0');
  }
  function Y() {
    const J = r() ? new Date(r().startUtcSec * 1e3) : new Date(),
      we = r() ? new Date(r().endUtcSec * 1e3) : new Date(J.getTime() + 30 * 6e4);
    (w(s, `${J.getFullYear()}-${P(J.getMonth() + 1)}-${P(J.getDate())}`),
      w(l, `${P(J.getHours())}:${P(J.getMinutes())}`),
      w(c, `${we.getFullYear()}-${P(we.getMonth() + 1)}-${P(we.getDate())}`),
      w(d, `${P(we.getHours())}:${P(we.getMinutes())}`));
  }
  Y();
  function y(J, we) {
    return Math.floor(new Date(`${J}T${we}:00`).getTime() / 1e3);
  }
  async function k() {
    w($, '');
    try {
      const J = y(o(s), o(l));
      let we;
      o(f) ? (we = J + Math.floor(Number(o(v)) * 60)) : (we = y(o(c), o(d)));
      const Oe = {
        description: o(i),
        startUtcSec: J,
        endUtcSec: we,
        utcOffsetMinutes: -new Date().getTimezoneOffset(),
        clientId: o(p) || null,
        projectId: o(m) || null,
        tags: o(x)
          .split(',')
          .map((qe) => qe.trim())
          .filter(Boolean),
        billable: o(D),
        notes: o(_),
        confirmOver24h: o(I)
      };
      (Ya(Oe), o(a) ? await pf(r().id, Oe) : await yo(Oe), n()?.());
    } catch (J) {
      w($, String(J?.message ?? J), !0);
    }
  }
  var g = Of(),
    b = h(g);
  {
    var S = (J) => {
      var we = Nf(),
        Oe = M(we, !0);
      (ee(() => A(Oe, o($))), R(J, we));
    };
    ve(b, (J) => {
      o($) && J(S);
    });
  }
  var T = u(b, 2),
    G = u(h(T), 2),
    ae = u(T, 2),
    te = h(ae),
    W = u(h(te), 2),
    j = u(te, 2),
    re = u(h(j), 2),
    Z = u(ae, 2),
    ke = h(Z),
    Ae = u(Z, 2);
  {
    var Re = (J) => {
        var we = Rf(),
          Oe = u(h(we), 2);
        (Le(
          Oe,
          () => o(v),
          (qe) => w(v, qe)
        ),
          R(J, we));
      },
      ge = (J) => {
        var we = Pf(),
          Oe = h(we),
          qe = u(h(Oe), 2),
          Ke = u(Oe, 2),
          Ze = u(h(Ke), 2);
        (Le(
          qe,
          () => o(c),
          (X) => w(c, X)
        ),
          Le(
            Ze,
            () => o(d),
            (X) => w(d, X)
          ),
          R(J, we));
      };
    ve(Ae, (J) => {
      o(f) ? J(Re) : J(ge, -1);
    });
  }
  var Te = u(Ae, 2),
    De = h(Te),
    Pe = u(h(De), 2),
    Ge = h(Pe);
  Ge.value = Ge.__value = '';
  var ze = u(Ge);
  (He(
    ze,
    17,
    () => o(E),
    (J) => J.id,
    (J, we) => {
      var Oe = ts(),
        qe = M(Oe, !0),
        Ke = {};
      (ee(() => {
        (A(qe, o(we).name), Ke !== (Ke = o(we).id) && (Oe.value = (Oe.__value = Ke) ?? ''));
      }),
        R(J, Oe));
    }
  ),
    Mt(Pe));
  var pe = u(De, 2),
    B = u(h(pe), 2),
    Q = h(B);
  Q.value = Q.__value = '';
  var Ie = u(Q);
  (He(
    Ie,
    17,
    () => o(H),
    (J) => J.id,
    (J, we) => {
      var Oe = ts(),
        qe = M(Oe, !0),
        Ke = {};
      (ee(() => {
        (A(qe, o(we).name), Ke !== (Ke = o(we).id) && (Oe.value = (Oe.__value = Ke) ?? ''));
      }),
        R(J, Oe));
    }
  ),
    Mt(B));
  var N = u(Te, 2),
    q = u(h(N), 2),
    z = u(N, 2),
    he = h(z),
    de = u(z, 2),
    ce = u(h(de), 2),
    L = u(de, 2),
    me = h(L),
    xe = u(L, 2),
    _e = h(xe),
    ue = M(_e, !0),
    be = u(_e, 2);
  (ee(() => A(ue, o(a) ? 'Save changes' : 'Add entry')),
    Le(
      G,
      () => o(i),
      (J) => w(i, J)
    ),
    Le(
      W,
      () => o(s),
      (J) => w(s, J)
    ),
    Le(
      re,
      () => o(l),
      (J) => w(l, J)
    ),
    _n(
      ke,
      () => o(f),
      (J) => w(f, J)
    ),
    Et(
      Pe,
      () => o(p),
      (J) => w(p, J)
    ),
    Et(
      B,
      () => o(m),
      (J) => w(m, J)
    ),
    Le(
      q,
      () => o(x),
      (J) => w(x, J)
    ),
    _n(
      he,
      () => o(D),
      (J) => w(D, J)
    ),
    Le(
      ce,
      () => o(_),
      (J) => w(_, J)
    ),
    _n(
      me,
      () => o(I),
      (J) => w(I, J)
    ),
    F('click', _e, k),
    F('click', be, () => n()?.()),
    R(e, g),
    _t());
}
Dt(['click']);
var Bf = U('<th scope="col"> </th>'),
  Uf = U('<td tabindex="0" role="gridcell"> </td>'),
  jf = U('<tr><th scope="row"> </th><!><td class="mono"> </td></tr>'),
  Lf = U(
    '<tr><td colspan="8" class="muted" style="text-align: center; padding: 1.2em">No entries this week — the workspace starts empty.</td></tr>'
  ),
  Ff = U('<td class="mono"> </td>'),
  Hf = U(
    '<tr><td><input type="checkbox" aria-label="Select entry"/></td><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td><td> </td><td><button class="ghost tiny">Edit</button></td></tr>'
  ),
  qf = U('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'),
  Vf = U('<tr><td colspan="4" class="muted">No matches.</td></tr>'),
  Wf = U(
    '<table class="data"><thead><tr><th>Description</th><th>Start (UTC)</th><th>Seconds</th><th>Invoiced</th></tr></thead><tbody><!><!></tbody></table>'
  ),
  Kf = U('<div class="panel"><h3>Manual entry</h3> <!></div>'),
  Gf = U(
    '<div class="panel"><h3>Edit entry</h3> <!> <div class="row" style="margin-top: 0.6rem"><button class="ghost">Restore if deleted</button></div></div>'
  ),
  zf =
    U(`<div class="col" style="gap: 0.9rem"><div class="row"><h2 style="margin: 0">Timesheet</h2> <div class="segmented" role="group" aria-label="Week start"><button>Sunday start</button> <button>Monday start</button></div> <div class="spacer"></div> <button aria-label="Previous week">◀</button> <span class="tiny mono"> </span> <button aria-label="Next week">▶</button> <button class="ghost">Today</button></div> <div class="row" style="align-items: flex-start"><div class="panel" style="display: flex; gap: 1rem; align-items: center; margin: 0"><!> <div class="col" style="gap: 0.35rem"><label for="ts-target">Weekly target (0–168 h)</label> <input id="ts-target" type="range" min="0" max="168" step="1" style="width: 170px"/> <span class="tiny mono"> </span></div></div> <div class="panel" style="margin: 0; flex: 1"><h3>Weekly total</h3> <div class="mono" style="font-size: 1.4rem"> </div> <div class="tiny muted"> </div></div></div> <div style="overflow: auto"><table class="timesheet-grid" role="grid" aria-label="Weekly timesheet"><thead><tr><th scope="col">Project</th><!><th scope="col">Total</th></tr></thead><tbody><!><!><tr class="total-row"><td>Day total</td><!><td class="mono"> </td></tr></tbody></table></div> <div class="row"><button class="primary">Add manual entry</button> <button>Set billable</button> <button>Set non-billable</button> <button>Add tag</button> <button>Remove tag</button> <button>Duplicate</button> <button class="danger">Delete</button></div> <div class="panel"><h3>Entries in view</h3> <table class="data"><thead><tr><th></th><th>Description</th><th>Start</th><th>Duration</th><th>Tags</th><th>Billable</th><th></th></tr></thead><tbody></tbody></table></div> <div class="panel"><h3>Search</h3> <div class="row"><input type="text" placeholder="client:Acme project:Website tag:billable billable:yes from:2024-01-01 to:2024-12-31 invoiced:no text:design" style="flex: 1" aria-label="Search query"/> <button class="primary">Search</button></div> <p class="tiny muted">Deterministic syntax parsed in a Web Worker (never eval): client:, project:, tag:, billable:yes|no,
      from:YYYY-MM-DD, to:YYYY-MM-DD, invoiced:yes|no, text:.</p> <!></div> <!> <!></div>`);
function Yf(e, t) {
  gt(t, !0);
  const r = $e(() => -new Date(C.nowMs).getTimezoneOffset()),
    n = $e(() => Kr(le.entries));
  let a = O(null);
  const i = $e(() => Kn(Math.floor(C.nowMs / 1e3), o(r)));
  Fr(() => {
    o(a) === null && w(a, Wo(o(i), C.weekStart), !0);
  });
  const s = $e(() =>
      Array.from({ length: 7 }, (V, oe) => {
        const ye = o(a) + oe;
        return { dayIndex: ye, date: Ra(ye), dow: jl(ye) };
      })
    ),
    l = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    c = $e(() => {
      const V = new Map();
      for (const oe of o(n)) {
        const ye = Pi(oe.startUtcSec, oe.endUtcSec, o(r));
        for (const Ve of ye) {
          if (Ve.dayIndex < o(a) || Ve.dayIndex > o(a) + 6) continue;
          const rt = oe.projectId ?? '';
          V.has(rt) || V.set(rt, { projectId: oe.projectId, perDay: Array(7).fill(0), entries: new Set() });
          const $t = V.get(rt);
          (($t.perDay[Ve.dayIndex - o(a)] += Ve.endSec - Ve.startSec), $t.entries.add(oe.id));
        }
      }
      return [...V.values()].map((oe) => ({ ...oe, total: oe.perDay.reduce((ye, Ve) => ye + Ve, 0) }));
    }),
    d = $e(() => Array.from({ length: 7 }, (V, oe) => o(c).reduce((ye, Ve) => ye + Ve.perDay[oe], 0))),
    f = $e(() => o(d).reduce((V, oe) => V + oe, 0)),
    v = $e(() => {
      let V = 0;
      for (const oe of o(n))
        if (oe.billable)
          for (const ye of Pi(oe.startUtcSec, oe.endUtcSec, o(r)))
            ye.dayIndex >= o(a) && ye.dayIndex <= o(a) + 6 && (V += ye.endSec - ye.startSec);
      return V;
    });
  let p = O(st([])),
    m = O(null),
    x = O(!1),
    D = O(''),
    _ = O(null),
    I = O(null);
  const $ = $e(() => Xt(le.directory, 'project')),
    E = $e(() => new Map(o($).map((V) => [V.id, V.name])));
  function H() {
    w(a, o(a) - 7);
  }
  function P() {
    w(a, o(a) + 7);
  }
  function Y() {
    w(a, Wo(o(i), C.weekStart), !0);
  }
  function y(V) {
    o(p).includes(V)
      ? w(
          p,
          o(p).filter((oe) => oe !== V),
          !0
        )
      : w(p, [...o(p), V], !0);
  }
  async function k() {
    o(I) || w(I, new Worker(new URL('/assets/search.worker-CxKf8mSC.js', import.meta.url), { type: 'module' }), !0);
    const V = le.entries.filter((ye) => ye.kind === 'entry'),
      oe = o(D);
    ((o(I).onmessage = (ye) => {
      ye.data?.type === 'search' && w(_, ye.data.result.results, !0);
    }),
      o(I).postMessage({ type: 'search', id: 1, payload: { query: oe, entries: V, directory: le.directory } }));
  }
  function g(V, oe) {
    if (V.key === 'ArrowRight') (V.preventDefault(), b(oe + 1));
    else if (V.key === 'ArrowLeft') (V.preventDefault(), b(oe - 1));
    else if (V.key === 'ArrowDown' || V.key === 'ArrowUp') {
      V.preventDefault();
      const ye = [...document.querySelectorAll('[data-grid-cell]')],
        Ve = ye.indexOf(document.activeElement),
        rt = 7,
        $t = Ve + (V.key === 'ArrowDown' ? rt : -rt);
      ye[$t] && ye[$t].focus();
    } else if (V.key === 'Enter') {
      V.preventDefault();
      const ye = o(n)[0];
      ye && w(m, ye, !0);
    } else
      V.key === 'Delete' || V.key === 'Backspace'
        ? (V.preventDefault(), o(p).length > 0 && S())
        : V.key === 'Escape' && w(p, [], !0);
  }
  function b(V) {
    const oe = document.querySelector(`[data-grid-cell="${V}"]`);
    oe && oe.focus();
  }
  async function S() {
    const V = [...o(p)];
    V.length !== 0 &&
      (await hf(V),
      w(p, [], !0),
      Ne('Deleted — click Undo to restore', 'info', 9e3),
      (C.undoAction = async () => {
        (await Qo(V), (C.undoAction = null));
      }));
  }
  async function T(V) {
    ((C.weekStart = V), Y(), await or('weekStart', V));
  }
  var G = zf(),
    ae = h(G),
    te = u(h(ae), 2),
    W = h(te),
    j = u(W, 2),
    re = u(te, 4),
    Z = u(re, 2),
    ke = M(Z, !0),
    Ae = u(Z, 2),
    Re = u(Ae, 2),
    ge = u(ae, 2),
    Te = h(ge),
    De = h(Te);
  Cf(De, {
    get billableSeconds() {
      return o(v);
    },
    get targetHours() {
      return C.targetHours;
    }
  });
  var Pe = u(De, 2),
    Ge = u(h(Pe), 2),
    ze = u(Ge, 2),
    pe = M(ze),
    B = u(Te, 2),
    Q = u(h(B), 2),
    Ie = M(Q, !0),
    N = u(Q, 2),
    q = M(N),
    z = u(ge, 2),
    he = h(z),
    de = h(he),
    ce = h(de),
    L = u(h(ce));
  He(
    L,
    19,
    () => o(s),
    (V) => V.dayIndex,
    (V, oe) => {
      var ye = Bf(),
        Ve = M(ye);
      (ee((rt) => A(Ve, `${l[o(oe).dow] ?? ''} ${rt ?? ''}`), [() => o(oe).date.slice(5)]), R(V, ye));
    }
  );
  var me = u(de),
    xe = h(me);
  He(
    xe,
    17,
    () => o(c),
    (V) => V.projectId ?? 'none',
    (V, oe) => {
      var ye = jf(),
        Ve = h(ye),
        rt = M(Ve, !0),
        $t = u(Ve);
      He(
        $t,
        17,
        () => o(oe).perDay,
        $a,
        (vt, pt, jt) => {
          var dt = Uf();
          at(dt, 'data-grid-cell', jt);
          var Ar = M(dt, !0);
          (ee(
            (dr) => {
              (Ht(dt, 1, `cell-selected=${o(p).length > 0}`), A(Ar, dr));
            },
            [() => (o(pt) > 0 ? ar(o(pt)) : '·')]
          ),
            F('keydown', dt, (dr) => g(dr, jt)),
            F('click', dt, (dr) => dr.detail === 2 && w(x, !0)),
            R(vt, dt));
        }
      );
      var Nt = u($t),
        Be = M(Nt, !0);
      (ee(
        (vt, pt) => {
          (A(rt, vt), A(Be, pt));
        },
        [() => (o(oe).projectId ? (o(E).get(o(oe).projectId) ?? 'Project') : 'Unassigned'), () => ar(o(oe).total)]
      ),
        R(V, ye));
    }
  );
  var _e = u(xe);
  {
    var ue = (V) => {
      var oe = Lf();
      R(V, oe);
    };
    ve(_e, (V) => {
      o(c).length === 0 && V(ue);
    });
  }
  var be = u(_e),
    J = u(h(be));
  He(
    J,
    17,
    () => o(d),
    $a,
    (V, oe) => {
      var ye = Ff(),
        Ve = M(ye, !0);
      (ee((rt) => A(Ve, rt), [() => (o(oe) > 0 ? ar(o(oe)) : '·')]), R(V, ye));
    }
  );
  var we = u(J),
    Oe = M(we, !0),
    qe = u(z, 2),
    Ke = h(qe),
    Ze = u(Ke, 2),
    X = u(Ze, 2),
    Ee = u(X, 2),
    se = u(Ee, 2),
    Me = u(se, 2),
    ne = u(Me, 2),
    K = u(qe, 2),
    ie = u(h(K), 2),
    je = u(h(ie));
  He(
    je,
    21,
    () => o(n).filter((V) => V.endUtcSec > (o(a) ?? 0) * 86400 - 86400 && V.startUtcSec < ((o(a) ?? 0) + 7) * 86400),
    (V) => V.id,
    (V, oe) => {
      var ye = Hf();
      let Ve;
      var rt = h(ye),
        $t = h(rt),
        Nt = u(rt),
        Be = M(Nt, !0),
        vt = u(Nt),
        pt = M(vt, !0),
        jt = u(vt),
        dt = M(jt, !0),
        Ar = u(jt),
        dr = M(Ar, !0),
        ra = u(Ar),
        Za = M(ra, !0),
        ei = u(ra),
        ti = M(ei);
      (ee(
        (_c, bc, yc, wc, Sc) => {
          ((Ve = Ht(ye, 1, '', null, Ve, { selected: _c })),
            Cl($t, bc),
            A(Be, o(oe).description || 'Unassigned'),
            A(pt, yc),
            A(dt, wc),
            A(dr, Sc),
            A(Za, o(oe).billable ? 'yes' : 'no'));
        },
        [
          () => o(p).includes(o(oe).id),
          () => o(p).includes(o(oe).id),
          () => new Date(o(oe).startUtcSec * 1e3).toISOString().slice(0, 16).replace('T', ' '),
          () => ar(o(oe).endUtcSec - o(oe).startUtcSec),
          () => (o(oe).tags ?? []).join(', ')
        ]
      ),
        F('change', $t, () => y(o(oe).id)),
        F('click', ti, () => w(m, o(oe), !0)),
        R(V, ye));
    }
  );
  var Ue = u(K, 2),
    fe = u(h(Ue), 2),
    Se = h(fe),
    Ce = u(Se, 2),
    Qe = u(fe, 4);
  {
    var Fe = (V) => {
      var oe = Wf(),
        ye = u(h(oe)),
        Ve = h(ye);
      He(
        Ve,
        17,
        () => o(_),
        (Nt) => Nt.id,
        (Nt, Be) => {
          var vt = qf(),
            pt = h(vt),
            jt = M(pt, !0),
            dt = u(pt),
            Ar = M(dt, !0),
            dr = u(dt),
            ra = M(dr, !0),
            Za = u(dr),
            ei = M(Za, !0);
          (ee(
            (ti) => {
              (A(jt, o(Be).description),
                A(Ar, ti),
                A(ra, o(Be).endUtcSec - o(Be).startUtcSec),
                A(ei, o(Be).invoiceId ? 'yes' : 'no'));
            },
            [() => new Date(o(Be).startUtcSec * 1e3).toISOString()]
          ),
            R(Nt, vt));
        }
      );
      var rt = u(Ve);
      {
        var $t = (Nt) => {
          var Be = Vf();
          R(Nt, Be);
        };
        ve(rt, (Nt) => {
          o(_).length === 0 && Nt($t);
        });
      }
      R(V, oe);
    };
    ve(Qe, (V) => {
      o(_) && V(Fe);
    });
  }
  var Ye = u(Ue, 2);
  {
    var lt = (V) => {
      var oe = Kf(),
        ye = u(h(oe), 2);
      (rs(ye, { ondone: () => w(x, !1) }), R(V, oe));
    };
    ve(Ye, (V) => {
      o(x) && V(lt);
    });
  }
  var et = u(Ye, 2);
  {
    var It = (V) => {
      var oe = Gf(),
        ye = u(h(oe), 2);
      rs(ye, {
        get entry() {
          return o(m);
        },
        ondone: () => w(m, null)
      });
      var Ve = u(ye, 2),
        rt = M(Ve);
      (F('click', rt, () => Qo([o(m).id])), R(V, oe));
    };
    ve(et, (V) => {
      o(m) && V(It);
    });
  }
  (ee(
    (V, oe, ye, Ve) => {
      (at(W, 'aria-pressed', C.weekStart === 0),
        at(j, 'aria-pressed', C.weekStart === 1),
        A(ke, V),
        A(pe, `${oe ?? ''} billable hours this week`),
        A(Ie, ye),
        A(q, `Local-day splitting uses the browser offset ${o(r) >= 0 ? '+' : ''}${o(r) ?? ''} min at render time.`),
        A(Oe, Ve),
        (Ze.disabled = o(p).length === 0),
        (X.disabled = o(p).length === 0),
        (Ee.disabled = o(p).length === 0),
        (se.disabled = o(p).length === 0),
        (Me.disabled = o(p).length === 0),
        (ne.disabled = o(p).length === 0));
    },
    [() => (o(a) !== null ? Ra(o(a)) : ''), () => (o(v) / 3600).toFixed(2), () => ar(o(f)), () => ar(o(f))]
  ),
    F('click', W, () => T(0)),
    F('click', j, () => T(1)),
    F('click', re, H),
    F('click', Ae, P),
    F('click', Re, Y),
    Le(
      Ge,
      () => C.targetHours,
      (V) => (C.targetHours = V)
    ),
    F('click', Ke, () => w(x, !0)),
    F('click', Ze, () => oa(o(p), { type: 'setBillable', billable: !0 })),
    F('click', X, () => oa(o(p), { type: 'setBillable', billable: !1 })),
    F('click', Ee, () => {
      const V = prompt('Tag to add:');
      V && oa(o(p), { type: 'addTags', tags: [V] });
    }),
    F('click', se, () => {
      const V = prompt('Tag to remove:');
      V && oa(o(p), { type: 'removeTags', tags: [V] });
    }),
    F('click', Me, () => mf(o(p))),
    F('click', ne, S),
    Le(
      Se,
      () => o(D),
      (V) => w(D, V)
    ),
    F('click', Ce, k),
    R(e, G),
    _t());
}
Dt(['click', 'keydown', 'change']);
var $n = U('<option> </option>'),
  Jf = U('<button class="ghost">Cancel</button>'),
  Xf = U(
    '<tr><td> </td><td> </td><td> </td><td class="tiny"> </td><td><button class="ghost tiny">Edit</button> <button class="ghost tiny danger">Delete</button></td></tr>'
  ),
  Qf = U('<tr><td colspan="5" class="muted">No clients yet.</td></tr>'),
  Zf = U(
    '<div class="panel"><h3> </h3> <div class="grid-2"><div><label for="dc-n">Name</label><input id="dc-n" type="text"/></div> <div><label for="dc-e">Billing email (optional)</label><input id="dc-e" type="email"/></div> <div><label for="dc-c">Currency (ISO 4217)</label> <select id="dc-c"></select></div> <div class="grid-2"><div><label for="dc-r">Default rounding rule</label> <select id="dc-r"><option>None</option><option>Up</option><option>Nearest</option><option>Down</option></select></div> <div><label for="dc-u">Unit (minutes)</label> <select id="dc-u"></select></div></div></div> <div class="row" style="margin-top: 0.6rem"><button class="primary"> </button> <!></div></div> <table class="data"><thead><tr><th>Name</th><th>Email</th><th>Currency</th><th>Rounding</th><th></th></tr></thead><tbody><!><!></tbody></table>',
    1
  ),
  ev = U(
    '<tr><td> </td><td> </td><td> </td><td> </td><td><button class="ghost tiny">Edit</button> <button class="ghost tiny danger">Delete</button></td></tr>'
  ),
  tv = U('<tr><td colspan="5" class="muted">No projects yet.</td></tr>'),
  rv = U(
    '<div class="panel"><h3> </h3> <div class="grid-2"><div><label for="dp-n">Name</label><input id="dp-n" type="text"/></div> <div><label for="dp-c">Client</label> <select id="dp-c"><option>None</option><!></select></div> <div><label for="dp-s">Status</label> <select id="dp-s"><option>Active</option><option>Archived</option></select></div> <div><label for="dp-t">Weekly target hours (optional)</label><input id="dp-t" type="number" min="0" max="168"/></div></div> <div class="row" style="margin-top: 0.6rem"><button class="primary"> </button></div></div> <table class="data"><thead><tr><th>Name</th><th>Client</th><th>Status</th><th>Target</th><th></th></tr></thead><tbody><!><!></tbody></table>',
    1
  ),
  nv = U(
    '<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td><button class="ghost tiny">Edit</button> <button class="ghost tiny danger">Delete</button></td></tr>'
  ),
  av = U('<tr><td colspan="4" class="muted">No rate cards yet.</td></tr>'),
  iv = U(
    `<div class="panel"><h3> </h3> <div class="grid-2"><div><label for="dr-c">Client</label> <select id="dr-c"><option>None</option><!></select></div> <div><label for="dr-p">Project (overrides client)</label> <select id="dr-p"><option>None</option><!></select></div> <div><label for="dr-f">Effective from (UTC date)</label><input id="dr-f" type="date"/></div> <div><label for="dr-r">Rate (minor units per hour)</label><input id="dr-r" type="number" min="0"/></div></div> <div class="row" style="margin-top: 0.6rem"><button class="primary"> </button></div> <p class="tiny muted">A rate is resolved on the entry's local date: the latest effective-from not after that date wins; project-level cards override client-level cards.</p></div> <table class="data"><thead><tr><th>Scope</th><th>From</th><th>Rate/hour</th><th></th></tr></thead><tbody><!><!></tbody></table>`,
    1
  ),
  ov = U('<span class="tag"> <button class="ghost tiny" aria-label="Delete tag">✕</button></span>'),
  sv = U('<span class="muted tiny">No tags yet.</span>'),
  lv = U(
    '<div class="panel"><h3>New tag</h3> <div class="row"><input type="text" placeholder="Tag name" aria-label="Tag name"/> <button class="primary">Add tag</button></div></div> <div class="row"><!> <!></div>',
    1
  ),
  cv = U(
    '<div class="col" style="gap: 0.9rem"><div class="segmented" role="tablist" aria-label="Directory sections"><button role="tab">Clients</button> <button role="tab">Projects</button> <button role="tab">Rate cards</button> <button role="tab">Tags</button></div> <!> <!> <!> <!></div>'
  );
function uv(e, t) {
  gt(t, !0);
  let r = O('clients'),
    n = O(''),
    a = O(''),
    i = O('USD'),
    s = O('none'),
    l = O(1),
    c = O(null),
    d = O(''),
    f = O(''),
    v = O('active'),
    p = O(''),
    m = O(null),
    x = O(''),
    D = O(''),
    _ = O(st(new Date().toISOString().slice(0, 10))),
    I = O(1e4),
    $ = O(null),
    E = O('');
  const H = $e(() => Xt(le.directory, 'client')),
    P = $e(() => Xt(le.directory, 'project')),
    Y = $e(() => Xt(le.directory, 'rateCard')),
    y = $e(() => Xt(le.directory, 'tag')),
    k = $e(() => Object.keys(Oa).sort());
  async function g() {
    (await sa(
      'client',
      {
        name: o(n),
        billingEmail: o(a),
        currency: o(i),
        roundingPreset: { rule: o(s), unitMinutes: Number(o(l)), scope: 'per-entry' }
      },
      o(c)
    ),
      w(n, ''),
      w(a, ''),
      w(c, null));
  }
  async function b() {
    (await sa(
      'project',
      { name: o(d), clientId: o(f) || null, status: o(v), weeklyTargetHours: o(p) === '' ? null : Number(o(p)) },
      o(m)
    ),
      w(d, ''),
      w(m, null));
  }
  async function S() {
    (await sa(
      'rateCard',
      { clientId: o(x) || null, projectId: o(D) || null, effectiveFrom: o(_), rateMinorPerHour: Number(o(I)) },
      o($)
    ),
      w($, null));
  }
  function T(pe) {
    (w(c, pe.id, !0),
      w(n, pe.name, !0),
      w(a, pe.billingEmail ?? '', !0),
      w(i, pe.currency ?? 'USD', !0),
      w(s, pe.roundingPreset?.rule ?? 'none', !0),
      w(l, pe.roundingPreset?.unitMinutes ?? 1, !0));
  }
  function G(pe) {
    (w(m, pe.id, !0),
      w(d, pe.name, !0),
      w(f, pe.clientId ?? '', !0),
      w(v, pe.status ?? 'active', !0),
      w(p, pe.weeklyTargetHours ?? '', !0));
  }
  function ae(pe) {
    (w($, pe.id, !0),
      w(x, pe.clientId ?? '', !0),
      w(D, pe.projectId ?? '', !0),
      w(_, pe.effectiveFrom, !0),
      w(I, pe.rateMinorPerHour, !0));
  }
  var te = cv(),
    W = h(te),
    j = h(W),
    re = u(j, 2),
    Z = u(re, 2),
    ke = u(Z, 2),
    Ae = u(W, 2);
  {
    var Re = (pe) => {
      var B = Zf(),
        Q = Tt(B),
        Ie = h(Q),
        N = M(Ie, !0),
        q = u(Ie, 2),
        z = h(q),
        he = u(h(z)),
        de = u(z, 2),
        ce = u(h(de)),
        L = u(de, 2),
        me = u(h(L), 2);
      (He(
        me,
        20,
        () => o(k),
        (fe) => fe,
        (fe, Se) => {
          var Ce = $n(),
            Qe = M(Ce),
            Fe = {};
          (ee(() => {
            (A(Qe, `${Se ?? ''} (exponent ${Oa[Se] ?? ''})`), Fe !== (Fe = Se) && (Ce.value = (Ce.__value = Fe) ?? ''));
          }),
            R(fe, Ce));
        }
      ),
        Mt(me));
      var xe = u(L, 2),
        _e = h(xe),
        ue = u(h(_e), 2),
        be = h(ue);
      be.value = be.__value = 'none';
      var J = u(be);
      J.value = J.__value = 'up';
      var we = u(J);
      we.value = we.__value = 'nearest';
      var Oe = u(we);
      ((Oe.value = Oe.__value = 'down'), Mt(ue));
      var qe = u(_e, 2),
        Ke = u(h(qe), 2);
      (He(
        Ke,
        20,
        () => [1, 5, 6, 10, 15, 30],
        (fe) => fe,
        (fe, Se) => {
          var Ce = $n(),
            Qe = M(Ce, !0),
            Fe = {};
          (ee(() => {
            (A(Qe, Se), Fe !== (Fe = Se) && (Ce.value = (Ce.__value = Fe) ?? ''));
          }),
            R(fe, Ce));
        }
      ),
        Mt(Ke));
      var Ze = u(q, 2),
        X = h(Ze),
        Ee = M(X, !0),
        se = u(X, 2);
      {
        var Me = (fe) => {
          var Se = Jf();
          (F('click', Se, () => {
            (w(c, null), w(n, ''));
          }),
            R(fe, Se));
        };
        ve(se, (fe) => {
          o(c) && fe(Me);
        });
      }
      var ne = u(Q, 2),
        K = u(h(ne)),
        ie = h(K);
      He(
        ie,
        17,
        () => o(H),
        (fe) => fe.id,
        (fe, Se) => {
          var Ce = Xf(),
            Qe = h(Ce),
            Fe = M(Qe, !0),
            Ye = u(Qe),
            lt = M(Ye, !0),
            et = u(Ye),
            It = M(et, !0),
            V = u(et),
            oe = M(V),
            ye = u(V),
            Ve = h(ye),
            rt = u(Ve, 2);
          (ee(() => {
            (A(Fe, o(Se).name),
              A(lt, o(Se).billingEmail || '—'),
              A(It, o(Se).currency),
              A(
                oe,
                `${o(Se).roundingPreset?.rule ?? 'none' ?? ''} / ${o(Se).roundingPreset?.unitMinutes ?? 1 ?? ''}m`
              ));
          }),
            F('click', Ve, () => T(o(Se))),
            F('click', rt, () => la(o(Se).id)),
            R(fe, Ce));
        }
      );
      var je = u(ie);
      {
        var Ue = (fe) => {
          var Se = Qf();
          R(fe, Se);
        };
        ve(je, (fe) => {
          o(H).length === 0 && fe(Ue);
        });
      }
      (ee(() => {
        (A(N, o(c) ? 'Edit client' : 'New client'), A(Ee, o(c) ? 'Save' : 'Add client'));
      }),
        Le(
          he,
          () => o(n),
          (fe) => w(n, fe)
        ),
        Le(
          ce,
          () => o(a),
          (fe) => w(a, fe)
        ),
        Et(
          me,
          () => o(i),
          (fe) => w(i, fe)
        ),
        Et(
          ue,
          () => o(s),
          (fe) => w(s, fe)
        ),
        Et(
          Ke,
          () => o(l),
          (fe) => w(l, fe)
        ),
        F('click', X, g),
        R(pe, B));
    };
    ve(Ae, (pe) => {
      o(r) === 'clients' && pe(Re);
    });
  }
  var ge = u(Ae, 2);
  {
    var Te = (pe) => {
      var B = rv(),
        Q = Tt(B),
        Ie = h(Q),
        N = M(Ie, !0),
        q = u(Ie, 2),
        z = h(q),
        he = u(h(z)),
        de = u(z, 2),
        ce = u(h(de), 2),
        L = h(ce);
      L.value = L.__value = '';
      var me = u(L);
      (He(
        me,
        17,
        () => o(H),
        (ne) => ne.id,
        (ne, K) => {
          var ie = $n(),
            je = M(ie, !0),
            Ue = {};
          (ee(() => {
            (A(je, o(K).name), Ue !== (Ue = o(K).id) && (ie.value = (ie.__value = Ue) ?? ''));
          }),
            R(ne, ie));
        }
      ),
        Mt(ce));
      var xe = u(de, 2),
        _e = u(h(xe), 2),
        ue = h(_e);
      ue.value = ue.__value = 'active';
      var be = u(ue);
      ((be.value = be.__value = 'archived'), Mt(_e));
      var J = u(xe, 2),
        we = u(h(J)),
        Oe = u(q, 2),
        qe = h(Oe),
        Ke = M(qe, !0),
        Ze = u(Q, 2),
        X = u(h(Ze)),
        Ee = h(X);
      He(
        Ee,
        17,
        () => o(P),
        (ne) => ne.id,
        (ne, K) => {
          var ie = ev(),
            je = h(ie),
            Ue = M(je, !0),
            fe = u(je),
            Se = M(fe, !0),
            Ce = u(fe),
            Qe = M(Ce, !0),
            Fe = u(Ce),
            Ye = M(Fe, !0),
            lt = u(Fe),
            et = h(lt),
            It = u(et, 2);
          (ee(
            (V) => {
              (A(Ue, o(K).name), A(Se, V), A(Qe, o(K).status), A(Ye, o(K).weeklyTargetHours ?? '—'));
            },
            [() => o(H).find((V) => V.id === o(K).clientId)?.name ?? '—']
          ),
            F('click', et, () => G(o(K))),
            F('click', It, () => la(o(K).id)),
            R(ne, ie));
        }
      );
      var se = u(Ee);
      {
        var Me = (ne) => {
          var K = tv();
          R(ne, K);
        };
        ve(se, (ne) => {
          o(P).length === 0 && ne(Me);
        });
      }
      (ee(() => {
        (A(N, o(m) ? 'Edit project' : 'New project'), A(Ke, o(m) ? 'Save' : 'Add project'));
      }),
        Le(
          he,
          () => o(d),
          (ne) => w(d, ne)
        ),
        Et(
          ce,
          () => o(f),
          (ne) => w(f, ne)
        ),
        Et(
          _e,
          () => o(v),
          (ne) => w(v, ne)
        ),
        Le(
          we,
          () => o(p),
          (ne) => w(p, ne)
        ),
        F('click', qe, b),
        R(pe, B));
    };
    ve(ge, (pe) => {
      o(r) === 'projects' && pe(Te);
    });
  }
  var De = u(ge, 2);
  {
    var Pe = (pe) => {
      var B = iv(),
        Q = Tt(B),
        Ie = h(Q),
        N = M(Ie, !0),
        q = u(Ie, 2),
        z = h(q),
        he = u(h(z), 2),
        de = h(he);
      de.value = de.__value = '';
      var ce = u(de);
      (He(
        ce,
        17,
        () => o(H),
        (ne) => ne.id,
        (ne, K) => {
          var ie = $n(),
            je = M(ie, !0),
            Ue = {};
          (ee(() => {
            (A(je, o(K).name), Ue !== (Ue = o(K).id) && (ie.value = (ie.__value = Ue) ?? ''));
          }),
            R(ne, ie));
        }
      ),
        Mt(he));
      var L = u(z, 2),
        me = u(h(L), 2),
        xe = h(me);
      xe.value = xe.__value = '';
      var _e = u(xe);
      (He(
        _e,
        17,
        () => o(P),
        (ne) => ne.id,
        (ne, K) => {
          var ie = $n(),
            je = M(ie, !0),
            Ue = {};
          (ee(() => {
            (A(je, o(K).name), Ue !== (Ue = o(K).id) && (ie.value = (ie.__value = Ue) ?? ''));
          }),
            R(ne, ie));
        }
      ),
        Mt(me));
      var ue = u(L, 2),
        be = u(h(ue)),
        J = u(ue, 2),
        we = u(h(J)),
        Oe = u(q, 2),
        qe = h(Oe),
        Ke = M(qe, !0),
        Ze = u(Q, 2),
        X = u(h(Ze)),
        Ee = h(X);
      He(
        Ee,
        17,
        () => o(Y),
        (ne) => ne.id,
        (ne, K) => {
          var ie = nv(),
            je = h(ie),
            Ue = M(je, !0),
            fe = u(je),
            Se = M(fe, !0),
            Ce = u(fe),
            Qe = M(Ce, !0),
            Fe = u(Ce),
            Ye = h(Fe),
            lt = u(Ye, 2);
          (ee(
            (et) => {
              (A(Ue, et), A(Se, o(K).effectiveFrom), A(Qe, o(K).rateMinorPerHour));
            },
            [
              () =>
                o(K).projectId
                  ? `Project: ${o(P).find((et) => et.id === o(K).projectId)?.name ?? o(K).projectId}`
                  : `Client: ${o(H).find((et) => et.id === o(K).clientId)?.name ?? o(K).clientId}`
            ]
          ),
            F('click', Ye, () => ae(o(K))),
            F('click', lt, () => la(o(K).id)),
            R(ne, ie));
        }
      );
      var se = u(Ee);
      {
        var Me = (ne) => {
          var K = av();
          R(ne, K);
        };
        ve(se, (ne) => {
          o(Y).length === 0 && ne(Me);
        });
      }
      (ee(() => {
        (A(N, o($) ? 'Edit rate card' : 'New rate card'), A(Ke, o($) ? 'Save' : 'Add rate card'));
      }),
        Et(
          he,
          () => o(x),
          (ne) => w(x, ne)
        ),
        Et(
          me,
          () => o(D),
          (ne) => w(D, ne)
        ),
        Le(
          be,
          () => o(_),
          (ne) => w(_, ne)
        ),
        Le(
          we,
          () => o(I),
          (ne) => w(I, ne)
        ),
        F('click', qe, S),
        R(pe, B));
    };
    ve(De, (pe) => {
      o(r) === 'rates' && pe(Pe);
    });
  }
  var Ge = u(De, 2);
  {
    var ze = (pe) => {
      var B = lv(),
        Q = Tt(B),
        Ie = u(h(Q), 2),
        N = h(Ie),
        q = u(N, 2),
        z = u(Q, 2),
        he = h(z);
      He(
        he,
        17,
        () => o(y),
        (L) => L.id,
        (L, me) => {
          var xe = ov(),
            _e = h(xe),
            ue = u(_e);
          (ee(() => A(_e, `${o(me).name ?? ''} `)), F('click', ue, () => la(o(me).id)), R(L, xe));
        }
      );
      var de = u(he, 2);
      {
        var ce = (L) => {
          var me = sv();
          R(L, me);
        };
        ve(de, (L) => {
          o(y).length === 0 && L(ce);
        });
      }
      (Le(
        N,
        () => o(E),
        (L) => w(E, L)
      ),
        F('click', q, async () => {
          o(E).trim() && (await sa('tag', { name: o(E).trim() }), w(E, ''));
        }),
        R(pe, B));
    };
    ve(Ge, (pe) => {
      o(r) === 'tags' && pe(ze);
    });
  }
  (ee(() => {
    (at(j, 'aria-pressed', o(r) === 'clients'),
      at(re, 'aria-pressed', o(r) === 'projects'),
      at(Z, 'aria-pressed', o(r) === 'rates'),
      at(ke, 'aria-pressed', o(r) === 'tags'));
  }),
    F('click', j, () => w(r, 'clients')),
    F('click', re, () => w(r, 'projects')),
    F('click', Z, () => w(r, 'rates')),
    F('click', ke, () => w(r, 'tags')),
    R(e, te),
    _t());
}
Dt(['click']);
function Ct(e) {
  return String(e ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
function dv(e, t, r = {}) {
  const n = ga(e.currency),
    a = (f) => _a(f, n),
    i = e.lines ?? [],
    s = e.totals ?? { subtotalMinor: 0, discountMinor: 0, taxes: [], totalMinor: 0 },
    l = new Date((r.generatedAtSec ?? Math.floor(Date.now() / 1e3)) * 1e3).toISOString(),
    c = i.map(
      (f) => `<tr>
      <td>${Ct(f.description)}</td>
      <td>${Ct(f.day ?? (f.entryId ? '—' : 'manual'))}</td>
      <td class="num">${f.billedSeconds ?? 0}</td>
      <td class="num">${a(f.rateMinorPerHour ?? 0)}</td>
      <td class="num">${a(f.amountMinor)}</td>
    </tr>`
    ).join(`
`),
    d = (s.taxes ?? []).map(
      (f) =>
        `<tr><td colspan="4">Tax ${Ct(String(f.bps))} bps (non-compounding)</td><td class="num">${a(f.amountMinor)}</td></tr>`
    ).join(`
`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${Ct(e.number ?? 'Invoice draft')} — TIME-LEDGER</title>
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
  <h1>${e.status === 'issued' ? 'INVOICE' : 'INVOICE DRAFT'} ${Ct(e.number ?? '')}</h1>
  <div class="meta">
    ${e.status === 'issued' ? `Issued: ${Ct(new Date(e.issuedAtMs ?? Date.now()).toISOString())}<br>` : 'Not issued — draft, no number allocated.<br>'}
    ${e.invoiceKind === 'creditNote' ? `Credit note for ${Ct(e.creditNoteFor ?? '')}<br>` : ''}
    Period: ${Ct(e.fromDay ?? '')} → ${Ct(e.toDay ?? '')}<br>
    Currency: ${Ct(e.currency)}<br>
    Client: ${Ct(t?.name ?? e.clientId ?? 'Unassigned')}
    ${t?.billingEmail ? `<br>Billing: ${Ct(t.billingEmail)}` : ''}
  </div>
  <table>
    <thead>
      <tr><th>Description</th><th>Day</th><th class="num">Seconds</th><th class="num">Rate/hour</th><th class="num">Amount</th></tr>
    </thead>
    <tbody>
      ${c}
    </tbody>
    <tfoot class="totals">
      <tr><td colspan="4">Subtotal</td><td class="num">${a(s.subtotalMinor)}</td></tr>
      <tr><td colspan="4">Discount (${Ct(String(e.discountBps ?? 0))} bps)</td><td class="num">${a(s.discountMinor)}</td></tr>
      ${d}
      <tr class="grand"><td colspan="4">Total</td><td class="num">${a(s.totalMinor)}</td></tr>
    </tfoot>
  </table>
  <div class="scope">
    Rounding rule recorded on issue: ${Ct(e.rounding?.rule ?? 'none')} (unit ${Ct(String(e.rounding?.unitMinutes ?? 1))} min, scope ${Ct(e.rounding?.scope ?? 'per-entry')}).<br>
    TIME-LEDGER does not provide tax advice, tax-compliance verification, payment processing, accounting-ledger
    integration or multi-currency exchange conversion. This document is printed or saved as PDF through the
    browser or system print dialog; the app does not generate PDF files.<br>
    Generated locally by TIME-LEDGER at ${Ct(l)}.
  </div>
</body>
</html>`;
}
const fv = ['=', '+', '-', '@', '	', '\r'];
function vv(e) {
  return fv.some((t) => e.startsWith(t));
}
function ns(e) {
  if (e == null) return '';
  let t = String(e);
  return (vv(t) && (t = "'" + t), /[",\r\n]/.test(t) ? '"' + t.replaceAll('"', '""') + '"' : t);
}
function So(e, t = null) {
  const r = [];
  t && r.push(t.map(ns).join(','));
  for (const n of e) r.push(n.map(ns).join(','));
  return (
    r.join(`\r
`) +
    `\r
`
  );
}
function pv(e) {
  const t = [],
    r = [];
  let n = String(e);
  n.startsWith('\uFEFF') && (n = n.slice(1));
  let a = [],
    i = [],
    s = !1,
    l = !1,
    c = 0,
    d = 1,
    f = 1;
  const v = n.length;
  for (; c < v;) {
    const p = n[c];
    if (s) {
      if (p === '"') {
        if (c + 1 < v && n[c + 1] === '"') {
          (i.push('"'), (c += 2));
          continue;
        }
        ((s = !1), (c += 1));
        continue;
      }
      (i.push(p), (c += 1));
      continue;
    }
    if (p === '"') {
      (i.length > 0 && r.push({ row: d, column: f, message: 'quote in unquoted field' }), (s = !0), (l = !0), (c += 1));
      continue;
    }
    if (p === ',') {
      (a.push(i.join('')), (i = []), (l = !1), (f += 1), (c += 1));
      continue;
    }
    if (
      p === '\r' ||
      p ===
        `
`
    ) {
      (p === '\r' &&
      c + 1 < v &&
      n[c + 1] ===
        `
`
        ? (c += 2)
        : (c += 1),
        a.push(i.join('')),
        (i = []),
        (l = !1),
        a.length === 1 && a[0] === '' && c >= v ? (a = []) : t.push(a),
        (a = []),
        (f = 1),
        (d += 1));
      continue;
    }
    (l && (r.push({ row: d, column: f, message: 'text after closing quote' }), (l = !1)), i.push(p), (c += 1));
  }
  return (
    s && r.push({ row: d, column: f, message: 'unterminated quoted field' }),
    (i.length > 0 || a.length > 0) && (a.push(i.join('')), t.push(a)),
    { rows: t, errors: r }
  );
}
var as = U('<option> </option>'),
  hv = U('<li> </li>'),
  mv = U('<ul class="tiny"></ul>'),
  gv = U(
    '<div class="panel"><h3>Create draft from billable, uninvoiced time</h3> <div class="grid-2"><div><label for="iv-c">Client</label> <select id="iv-c"><option>Any (unassigned allowed)</option><!></select></div> <div><label for="iv-g">Line grouping</label> <select id="iv-g"><option>Per entry (per local day segment)</option><option>Per project</option><option>Per project per local day</option></select></div> <div><label for="iv-f">From (local day)</label><input id="iv-f" type="date"/></div> <div><label for="iv-t">To (local day)</label><input id="iv-t" type="date"/></div> <div><label for="iv-d">Discount (basis points, 0–10000)</label><input id="iv-d" type="number" min="0" max="10000"/></div> <div><label for="iv-t1">Tax line 1 (bps)</label> <input id="iv-t1" type="number" min="0" max="10000"/> <label for="iv-t2" style="margin-top: 0.4rem">Tax line 2 (bps)</label> <input id="iv-t2" type="number" min="0" max="10000"/></div> <div><label for="iv-rr">Rounding rule recorded on issue</label> <select id="iv-rr"><option>None</option><option>Up</option><option>Nearest</option><option>Down</option></select></div> <div><label for="iv-ru">Rounding unit (minutes)</label> <select id="iv-ru"></select> <label for="iv-rs" style="margin-top: 0.4rem">Scope</label> <select id="iv-rs"><option>Per entry</option><option>Per project per local day</option></select></div></div> <h3 style="margin-top: 0.9rem">Manual line (fixed amount, quantity 1)</h3> <div class="row"><input type="text" placeholder="Fee or expense description" style="flex: 2" aria-label="Manual line description"/> <input type="number" placeholder="Amount (minor units)" aria-label="Manual line amount"/> <button>Add line</button></div> <!> <div class="panel clean" style="margin-top: 0.8rem"><strong> </strong> <span class="tiny muted">Negative amounts are allowed only on credit notes. Each tax applies independently to the discounted subtotal (non-compounding). The app does not calculate tax rules, jurisdictions or exemptions.</span></div> <button class="primary">Create draft</button></div>'
  ),
  _v = U(
    '<tr><td> </td><td class="mono tiny"> </td><td class="num"> </td><td class="num"> </td><td class="num"> </td></tr>'
  ),
  bv = U('<tr><td colspan="4"> </td><td class="num"> </td></tr>'),
  yv = U(
    '<div class="panel"><div class="row"><strong>Draft</strong> <span class="tag"> </span> <span class="tiny muted"> </span> <div class="spacer"></div> <strong class="mono"> </strong> <button class="primary">Issue</button> <button class="danger">Delete draft</button></div> <table class="data"><thead><tr><th>Description</th><th>Day</th><th class="num">Seconds</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody></tbody><tfoot><tr><td colspan="4">Subtotal</td><td class="num"> </td></tr><tr><td colspan="4">Discount</td><td class="num"> </td></tr><!><tr><td colspan="4"><strong>Total</strong></td><td class="num"><strong> </strong></td></tr></tfoot></table> <p class="tiny muted">Drafts have no number. Deleting a draft never frees a number. Issued invoices are immutable — corrections use credit notes.</p></div>'
  ),
  wv = U('<div class="panel muted">No drafts. Create one from billable time.</div>'),
  is = U('<!> <!>', 1),
  Sv = U('<span class="tag"> </span>'),
  kv = U(
    `<div class="panel"><div class="row"><strong class="mono"> </strong> <span class="badge active">issued</span> <!> <div class="spacer"></div> <strong class="mono"> </strong> <button>Print / Save as PDF</button> <button>CSV</button> <button>JSON</button> <button class="ghost">Credit note</button></div> <p class="tiny muted">Frozen contents are stored as canonical JSON with a tamper-evident hash chain. Printing uses the browser or Android print dialog; the browser's "Save as PDF" is the PDF path — the app does not generate PDF files.</p></div>`
  ),
  xv = U('<div class="panel muted">No issued invoices.</div>'),
  Iv = U('<p> </p>'),
  Av = U(
    '<tr><td> </td><td class="mono"> </td><td class="mono tiny"> </td><td class="num"> </td><td class="mono tiny"> </td></tr>'
  ),
  Mv = U('<tr><td colspan="5" class="muted">No issued invoices yet — the chain starts with the first issue.</td></tr>'),
  Ev = U(
    '<div class="panel"><h3>Invoice hash chain</h3> <!> <button>Verify chain now</button> <table class="data" style="margin-top: 0.7rem"><thead><tr><th>#</th><th>Invoice</th><th>Issued</th><th class="num">Total</th><th>Hash</th></tr></thead><tbody><!><!></tbody></table></div>'
  ),
  Tv = U(
    '<div class="col" style="gap: 0.9rem"><div class="segmented" role="tablist" aria-label="Invoice sections"><button role="tab"> </button> <button role="tab"> </button> <button role="tab">New draft</button> <button role="tab">Audit chain</button></div> <!> <!> <!> <!></div>'
  );
function Dv(e, t) {
  gt(t, !0);
  const r = $e(() => Xt(le.directory, 'client'));
  let n = O('drafts'),
    a = O(''),
    i = O(st(new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10))),
    s = O(st(new Date().toISOString().slice(0, 10))),
    l = O('entry'),
    c = O(0),
    d = O(0),
    f = O(0),
    v = O('none'),
    p = O(1),
    m = O('per-entry'),
    x = O(''),
    D = O(0),
    _ = O(st([])),
    I = O(null),
    $ = O(null),
    E = O(null);
  const H = $e(() => Kr(le.entries)),
    P = $e(() => {
      const N = Date.parse(`${o(i)}T00:00:00Z`) / 1e3,
        q = Date.parse(`${o(s)}T23:59:59Z`) / 1e3;
      return o(H).filter(
        (z) => z.billable && !z.invoiceId && (!o(a) || z.clientId === o(a)) && z.startUtcSec >= N && z.startUtcSec <= q
      );
    }),
    Y = $e(() => le.invoices.filter((N) => N.status === 'draft')),
    y = $e(() => le.invoices.filter((N) => N.status === 'issued'));
  function k(N, q) {
    return _a(q, ga(N.currency));
  }
  async function g() {
    try {
      const N = o(r).find((q) => q.id === o(a));
      (w(
        I,
        await gf({
          clientId: o(a) || 'unassigned',
          currency: N?.currency ?? 'USD',
          fromDay: o(i),
          toDay: o(s),
          entries: o(P),
          grouping: o(l),
          discountBps: Number(o(c)),
          taxBpsList: [Number(o(d)), Number(o(f))].filter((q) => q > 0),
          rounding: { rule: o(v), unitMinutes: Number(o(p)), scope: o(m) },
          manualLines: o(_)
        }),
        !0
      ),
        w(_, [], !0),
        Ne('Draft created — review the line breakdown before issue', 'success'),
        w(n, 'drafts'));
    } catch (N) {
      Ne(String(N?.message ?? N), 'warn');
    }
  }
  async function b(N) {
    try {
      const q = await _f(N);
      (w(I, null), Ne(`Issued ${q.invoice.number} — immutable, appended to hash chain`, 'success'));
    } catch (q) {
      Ne(String(q?.message ?? q), 'warn');
    }
  }
  async function S(N) {
    try {
      (await bf(N), w(n, 'drafts'));
    } catch (q) {
      Ne(String(q?.message ?? q), 'warn');
    }
  }
  async function T() {
    w($, await yf(), !0);
  }
  function G(N) {
    w(E, N, !0);
    const q = dv(N, o(r).find((he) => he.id === N.clientId) ?? null),
      z = window.open('', '_blank');
    z
      ? (z.document.write(q), z.document.close(), z.focus(), setTimeout(() => z.print(), 250))
      : Ne('Pop-up blocked — use Export → print view instead', 'warn');
  }
  function ae(N) {
    const q = ga(N.currency),
      z = N.lines.map((de) => [
        de.description,
        de.day ?? '',
        de.billedSeconds ?? 0,
        de.rateMinorPerHour ?? 0,
        _a(de.amountMinor, q)
      ]),
      he = So(z, ['description', 'day', 'billedSeconds', 'rateMinorPerHour', 'amount']);
    W(he, `${N.number ?? 'invoice-draft'}.csv`, 'text/csv');
  }
  function te(N) {
    W(JSON.stringify(N.frozenJson ?? N, null, 2), `${N.number ?? 'invoice-draft'}.json`, 'application/json');
  }
  function W(N, q, z) {
    const he = new Blob([N], { type: z }),
      de = document.createElement('a');
    ((de.href = URL.createObjectURL(he)), (de.download = q), de.click(), URL.revokeObjectURL(de.href));
  }
  var j = Tv(),
    re = h(j),
    Z = h(re),
    ke = M(Z),
    Ae = u(Z, 2),
    Re = M(Ae),
    ge = u(Ae, 2),
    Te = u(ge, 2),
    De = u(re, 2);
  {
    var Pe = (N) => {
      var q = gv(),
        z = u(h(q), 2),
        he = h(z),
        de = u(h(he), 2),
        ce = h(de);
      ce.value = ce.__value = '';
      var L = u(ce);
      (He(
        L,
        17,
        () => o(r),
        (Be) => Be.id,
        (Be, vt) => {
          var pt = as(),
            jt = M(pt),
            dt = {};
          (ee(() => {
            (A(jt, `${o(vt).name ?? ''} — ${o(vt).currency ?? ''}`),
              dt !== (dt = o(vt).id) && (pt.value = (pt.__value = dt) ?? ''));
          }),
            R(Be, pt));
        }
      ),
        Mt(de));
      var me = u(he, 2),
        xe = u(h(me), 2),
        _e = h(xe);
      _e.value = _e.__value = 'entry';
      var ue = u(_e);
      ue.value = ue.__value = 'project';
      var be = u(ue);
      ((be.value = be.__value = 'project-day'), Mt(xe));
      var J = u(me, 2),
        we = u(h(J)),
        Oe = u(J, 2),
        qe = u(h(Oe)),
        Ke = u(Oe, 2),
        Ze = u(h(Ke)),
        X = u(Ke, 2),
        Ee = u(h(X), 2),
        se = u(Ee, 4),
        Me = u(X, 2),
        ne = u(h(Me), 2),
        K = h(ne);
      K.value = K.__value = 'none';
      var ie = u(K);
      ie.value = ie.__value = 'up';
      var je = u(ie);
      je.value = je.__value = 'nearest';
      var Ue = u(je);
      ((Ue.value = Ue.__value = 'down'), Mt(ne));
      var fe = u(Me, 2),
        Se = u(h(fe), 2);
      (He(
        Se,
        20,
        () => [1, 5, 6, 10, 15, 30],
        (Be) => Be,
        (Be, vt) => {
          var pt = as(),
            jt = M(pt, !0),
            dt = {};
          (ee(() => {
            (A(jt, vt), dt !== (dt = vt) && (pt.value = (pt.__value = dt) ?? ''));
          }),
            R(Be, pt));
        }
      ),
        Mt(Se));
      var Ce = u(Se, 4),
        Qe = h(Ce);
      Qe.value = Qe.__value = 'per-entry';
      var Fe = u(Qe);
      ((Fe.value = Fe.__value = 'per-project-day'), Mt(Ce));
      var Ye = u(z, 4),
        lt = h(Ye),
        et = u(lt, 2),
        It = u(et, 2),
        V = u(Ye, 2);
      {
        var oe = (Be) => {
          var vt = mv();
          (He(
            vt,
            21,
            () => o(_),
            $a,
            (pt, jt) => {
              var dt = hv(),
                Ar = M(dt);
              (ee(() => A(Ar, `${o(jt).description ?? ''} — ${o(jt).amountMinor ?? ''} minor units`)), R(pt, dt));
            }
          ),
            R(Be, vt));
        };
        ve(V, (Be) => {
          o(_).length > 0 && Be(oe);
        });
      }
      var ye = u(V, 2),
        Ve = h(ye),
        rt = M(Ve, !0),
        $t = u(Ve),
        Nt = u(ye, 2);
      (ee(() => {
        (A(rt, o(P).length), A($t, ` billable uninvoiced entr${o(P).length === 1 ? 'y' : 'ies'} match. `));
      }),
        Et(
          de,
          () => o(a),
          (Be) => w(a, Be)
        ),
        Et(
          xe,
          () => o(l),
          (Be) => w(l, Be)
        ),
        Le(
          we,
          () => o(i),
          (Be) => w(i, Be)
        ),
        Le(
          qe,
          () => o(s),
          (Be) => w(s, Be)
        ),
        Le(
          Ze,
          () => o(c),
          (Be) => w(c, Be)
        ),
        Le(
          Ee,
          () => o(d),
          (Be) => w(d, Be)
        ),
        Le(
          se,
          () => o(f),
          (Be) => w(f, Be)
        ),
        Et(
          ne,
          () => o(v),
          (Be) => w(v, Be)
        ),
        Et(
          Se,
          () => o(p),
          (Be) => w(p, Be)
        ),
        Et(
          Ce,
          () => o(m),
          (Be) => w(m, Be)
        ),
        Le(
          lt,
          () => o(x),
          (Be) => w(x, Be)
        ),
        Le(
          et,
          () => o(D),
          (Be) => w(D, Be)
        ),
        F('click', It, () => {
          (w(_, [...o(_), { description: o(x) || 'Manual line', amountMinor: Number(o(D)) }], !0), w(x, ''), w(D, 0));
        }),
        F('click', Nt, g),
        R(N, q));
    };
    ve(De, (N) => {
      o(n) === 'new' && N(Pe);
    });
  }
  var Ge = u(De, 2);
  {
    var ze = (N) => {
      var q = is(),
        z = Tt(q);
      He(
        z,
        17,
        () => o(Y),
        (ce) => ce.id,
        (ce, L) => {
          var me = yv(),
            xe = h(me),
            _e = u(h(xe), 2),
            ue = M(_e, !0),
            be = u(_e, 2),
            J = M(be),
            we = u(be, 4),
            Oe = M(we),
            qe = u(we, 2),
            Ke = u(qe, 2),
            Ze = u(xe, 2),
            X = u(h(Ze));
          He(
            X,
            21,
            () => o(L).lines,
            $a,
            (Fe, Ye) => {
              var lt = _v(),
                et = h(lt),
                It = M(et, !0),
                V = u(et),
                oe = M(V, !0),
                ye = u(V),
                Ve = M(ye, !0),
                rt = u(ye),
                $t = M(rt, !0),
                Nt = u(rt),
                Be = M(Nt, !0);
              (ee(
                (vt) => {
                  (A(It, o(Ye).description),
                    A(oe, o(Ye).day ?? 'manual'),
                    A(Ve, o(Ye).billedSeconds ?? 0),
                    A($t, o(Ye).rateMinorPerHour ?? 0),
                    A(Be, vt));
                },
                [() => k(o(L), o(Ye).amountMinor)]
              ),
                R(Fe, lt));
            }
          );
          var Ee = u(X),
            se = h(Ee),
            Me = u(h(se)),
            ne = M(Me, !0),
            K = u(se),
            ie = u(h(K)),
            je = M(ie, !0),
            Ue = u(K);
          He(
            Ue,
            17,
            () => o(L).totals.taxes,
            (Fe) => Fe.bps,
            (Fe, Ye) => {
              var lt = bv(),
                et = h(lt),
                It = M(et),
                V = u(et),
                oe = M(V, !0);
              (ee(
                (ye) => {
                  (A(It, `Tax ${o(Ye).bps ?? ''} bps`), A(oe, ye));
                },
                [() => k(o(L), o(Ye).amountMinor)]
              ),
                R(Fe, lt));
            }
          );
          var fe = u(Ue),
            Se = u(h(fe)),
            Ce = h(Se),
            Qe = M(Ce, !0);
          (ee(
            (Fe, Ye, lt, et) => {
              (A(ue, o(L).invoiceKind === 'creditNote' ? `Credit note for ${o(L).creditNoteFor}` : 'Invoice'),
                A(J, `${o(L).fromDay ?? ''} → ${o(L).toDay ?? ''}`),
                A(Oe, `${Fe ?? ''} ${o(L).currency ?? ''}`),
                A(ne, Ye),
                A(je, lt),
                A(Qe, et));
            },
            [
              () => k(o(L), o(L).totals.totalMinor),
              () => k(o(L), o(L).totals.subtotalMinor),
              () => k(o(L), o(L).totals.discountMinor),
              () => k(o(L), o(L).totals.totalMinor)
            ]
          ),
            F('click', qe, () => b(o(L).id)),
            F('click', Ke, async () => {
              try {
                (await Ql(o(L).id), await xt(), Ne('Draft deleted — no number was allocated or freed', 'info'));
              } catch (Fe) {
                Ne(String(Fe?.message ?? Fe), 'warn');
              }
            }),
            R(ce, me));
        }
      );
      var he = u(z, 2);
      {
        var de = (ce) => {
          var L = wv();
          R(ce, L);
        };
        ve(he, (ce) => {
          o(Y).length === 0 && ce(de);
        });
      }
      R(N, q);
    };
    ve(Ge, (N) => {
      o(n) === 'drafts' && N(ze);
    });
  }
  var pe = u(Ge, 2);
  {
    var B = (N) => {
      var q = is(),
        z = Tt(q);
      He(
        z,
        17,
        () => o(y),
        (ce) => ce.id,
        (ce, L) => {
          var me = kv(),
            xe = h(me),
            _e = h(xe),
            ue = M(_e, !0),
            be = u(_e, 4);
          {
            var J = (Ee) => {
              var se = Sv(),
                Me = M(se);
              (ee(() => A(Me, `credit note for ${o(L).creditNoteFor ?? ''}`)), R(Ee, se));
            };
            ve(be, (Ee) => {
              o(L).invoiceKind === 'creditNote' && Ee(J);
            });
          }
          var we = u(be, 4),
            Oe = M(we),
            qe = u(we, 2),
            Ke = u(qe, 2),
            Ze = u(Ke, 2),
            X = u(Ze, 2);
          (ee(
            (Ee) => {
              (A(ue, o(L).number), A(Oe, `${Ee ?? ''} ${o(L).currency ?? ''}`));
            },
            [() => k(o(L), o(L).totals.totalMinor)]
          ),
            F('click', qe, () => G(o(L))),
            F('click', Ke, () => ae(o(L))),
            F('click', Ze, () => te(o(L))),
            F('click', X, () => S(o(L))),
            R(ce, me));
        }
      );
      var he = u(z, 2);
      {
        var de = (ce) => {
          var L = xv();
          R(ce, L);
        };
        ve(he, (ce) => {
          o(y).length === 0 && ce(de);
        });
      }
      R(N, q);
    };
    ve(pe, (N) => {
      o(n) === 'issued' && N(B);
    });
  }
  var Q = u(pe, 2);
  {
    var Ie = (N) => {
      var q = Ev(),
        z = u(h(q), 2);
      {
        var he = (ue) => {
          var be = Iv(),
            J = M(be, !0);
          (ee(() => {
            (Ht(be, 1, lo(o($).valid ? 'chain-ok' : 'chain-broken')),
              A(
                J,
                o($).valid
                  ? `Chain valid — ${o($).count} record(s) verified locally.`
                  : `Chain BROKEN at record index ${o($).brokenAtIndex}.`
              ));
          }),
            R(ue, be));
        };
        ve(z, (ue) => {
          o($) && ue(he);
        });
      }
      var de = u(z, 2),
        ce = u(de, 2),
        L = u(h(ce)),
        me = h(L);
      He(
        me,
        17,
        () => le.audit,
        (ue) => ue.id,
        (ue, be) => {
          var J = Av(),
            we = h(J),
            Oe = M(we, !0),
            qe = u(we),
            Ke = M(qe, !0),
            Ze = u(qe),
            X = M(Ze, !0),
            Ee = u(Ze),
            se = M(Ee),
            Me = u(Ee),
            ne = M(Me);
          (ee(
            (K, ie, je) => {
              (A(Oe, o(be).sequence),
                A(Ke, o(be).invoiceNumber),
                A(X, K),
                A(se, `${ie ?? ''} ${o(be).currency ?? ''}`),
                at(Me, 'title', o(be).recordHash),
                A(ne, `${je ?? ''}…`));
            },
            [
              () => new Date(o(be).issuedAtSec * 1e3).toISOString().slice(0, 19),
              () => _a(o(be).totalMinor, ga(o(be).currency)),
              () => o(be).recordHash?.slice(0, 16)
            ]
          ),
            R(ue, J));
        }
      );
      var xe = u(me);
      {
        var _e = (ue) => {
          var be = Mv();
          R(ue, be);
        };
        ve(xe, (ue) => {
          le.audit.length === 0 && ue(_e);
        });
      }
      (F('click', de, T), R(N, q));
    };
    ve(Q, (N) => {
      o(n) === 'chain' && N(Ie);
    });
  }
  (ee(() => {
    (at(Z, 'aria-pressed', o(n) === 'drafts'),
      A(ke, `Drafts (${o(Y).length ?? ''})`),
      at(Ae, 'aria-pressed', o(n) === 'issued'),
      A(Re, `Issued (${o(y).length ?? ''})`),
      at(ge, 'aria-pressed', o(n) === 'new'),
      at(Te, 'aria-pressed', o(n) === 'chain'));
  }),
    F('click', Z, () => w(n, 'drafts')),
    F('click', Ae, () => w(n, 'issued')),
    F('click', ge, () => w(n, 'new')),
    F('click', Te, () => {
      (w(n, 'chain'), T());
    }),
    R(e, j),
    _t());
}
Dt(['click']);
var $v = U('<div class="panel muted">Computing rounding matrix…</div>'),
  Cv = U('<div class="panel muted">No entries — add time first (the workspace starts empty).</div>'),
  Nv = U(
    '<tr><td> </td><td> </td><td class="tiny"> </td><td class="num"> </td><td class="num"> </td><td class="num"> </td><td class="num tiny"> </td></tr>'
  ),
  Rv = U('<tr><td> </td><td class="num"> </td><td class="num"> </td><td class="num"> </td><td class="num"> </td></tr>'),
  Pv = U(
    '<div style="overflow: auto"><table class="data"><thead><tr><th>Rule</th><th>Unit</th><th>Scope</th><th class="num">Raw seconds</th><th class="num">Rounded seconds</th><th class="num">Δ seconds</th><th class="num">Δ vs raw</th></tr></thead><tbody></tbody></table></div> <div class="panel"><h3>Per-line detail (per-entry, 15 min, nearest — vs raw)</h3> <table class="data"><thead><tr><th>Entry</th><th class="num">Raw</th><th class="num">Rounded</th><th class="num">Amount at rate (rounded)</th><th class="num">Amount at rate (raw)</th></tr></thead><tbody></tbody></table></div>',
    1
  ),
  Ov =
    U(`<div class="col" style="gap: 0.9rem"><div class="sim-banner">Rounding is an invoice-generation setting. Raw durations are never modified — this lab compares what
    each rule would produce. The chosen rule is recorded on each issued invoice.</div> <div class="row"><label for="rl-rule">Rule</label> <select id="rl-rule"><option>All rules</option><option>None</option><option>Up</option><option>Nearest</option><option>Down</option></select> <button>Recompute</button> <div class="spacer"></div> <span class="tiny muted">Raw total: <span class="mono"> </span></span></div> <!></div>`);
function Bv(e, t) {
  gt(t, !0);
  let r = O(null),
    n = O(st([])),
    a = O(!1),
    i = O('all');
  const s = $e(() => Kr(le.entries));
  async function l() {
    o(r) ||
      (w(r, new Worker(new URL('/assets/aggregation.worker-B1v-VeC9.js', import.meta.url), { type: 'module' }), !0),
      (o(r).onmessage = (T) => {
        T.data?.type === 'roundingMatrix' && (w(n, T.data.result.matrix, !0), w(a, !0));
      }));
    const S = o(s).map((T) => ({
      id: T.id,
      projectId: T.projectId,
      startSec: T.startUtcSec,
      endSec: T.endUtcSec,
      localDay: Kn(T.startUtcSec, T.utcOffsetMinutes ?? 0)
    }));
    o(r).postMessage({ type: 'roundingMatrix', id: 1, payload: { entries: S } });
  }
  (ea(() => (l(), () => o(r) && o(r).terminate())),
    Fr(() => {
      (o(s).length, o(r) && l());
    }));
  function c(S, T) {
    const G = Sf(S);
    return Wl(T, G ? G.rateMinorPerHour : 0);
  }
  function d() {
    return o(s).reduce((S, T) => S + Math.max(0, T.endUtcSec - T.startUtcSec), 0);
  }
  const f = $e(() => o(n).filter((S) => o(i) === 'all' || S.rule === o(i)));
  var v = Ov(),
    p = u(h(v), 2),
    m = u(h(p), 2),
    x = h(m);
  x.value = x.__value = 'all';
  var D = u(x);
  D.value = D.__value = 'none';
  var _ = u(D);
  _.value = _.__value = 'up';
  var I = u(_);
  I.value = I.__value = 'nearest';
  var $ = u(I);
  (($.value = $.__value = 'down'), Mt(m));
  var E = u(m, 2),
    H = u(E, 4),
    P = u(h(H)),
    Y = M(P, !0),
    y = u(p, 2);
  {
    var k = (S) => {
        var T = $v();
        R(S, T);
      },
      g = (S) => {
        var T = Cv();
        R(S, T);
      },
      b = (S) => {
        var T = Pv(),
          G = Tt(T),
          ae = h(G),
          te = u(h(ae));
        He(
          te,
          21,
          () => o(f),
          (Z) => `${Z.rule}-${Z.unitMinutes}-${Z.scope}`,
          (Z, ke) => {
            var Ae = Nv(),
              Re = h(Ae),
              ge = M(Re, !0),
              Te = u(Re),
              De = M(Te),
              Pe = u(Te),
              Ge = M(Pe, !0),
              ze = u(Pe),
              pe = M(ze, !0),
              B = u(ze),
              Q = M(B, !0),
              Ie = u(B),
              N = M(Ie),
              q = u(Ie),
              z = M(q, !0);
            (ee(
              (he) => {
                (A(ge, o(ke).rule),
                  A(De, `${o(ke).unitMinutes ?? ''} min`),
                  A(Ge, o(ke).scope === 'per-entry' ? 'per entry' : 'per project per local day'),
                  A(pe, o(ke).totalRawSeconds),
                  A(Q, o(ke).totalRoundedSeconds),
                  A(
                    N,
                    `${o(ke).totalRoundedSeconds - o(ke).totalRawSeconds >= 0 ? '+' : ''}${o(ke).totalRoundedSeconds - o(ke).totalRawSeconds}`
                  ),
                  A(z, he));
              },
              [
                () =>
                  o(ke).totalRawSeconds === 0
                    ? '0%'
                    : (((o(ke).totalRoundedSeconds - o(ke).totalRawSeconds) / o(ke).totalRawSeconds) * 100).toFixed(1) +
                      '%'
              ]
            ),
              R(Z, Ae));
          }
        );
        var W = u(G, 2),
          j = u(h(W), 2),
          re = u(h(j));
        (He(
          re,
          21,
          () => o(s),
          (Z) => Z.id,
          (Z, ke) => {
            const Ae = $e(() =>
                o(n).find((Pe) => Pe.rule === 'nearest' && Pe.unitMinutes === 15 && Pe.scope === 'per-entry')
              ),
              Re = $e(() => o(Ae)?.lines.find((Pe) => Pe.id === o(ke).id));
            var ge = so(),
              Te = Tt(ge);
            {
              var De = (Pe) => {
                var Ge = Rv(),
                  ze = h(Ge),
                  pe = M(ze, !0),
                  B = u(ze),
                  Q = M(B, !0),
                  Ie = u(B),
                  N = M(Ie, !0),
                  q = u(Ie),
                  z = M(q, !0),
                  he = u(q),
                  de = M(he, !0);
                (ee(
                  (ce, L) => {
                    (A(pe, o(ke).description || 'Unassigned'),
                      A(Q, o(Re).rawSeconds),
                      A(N, o(Re).roundedSeconds),
                      A(z, ce),
                      A(de, L));
                  },
                  [() => c(o(ke), o(Re).roundedSeconds), () => c(o(ke), o(Re).rawSeconds)]
                ),
                  R(Pe, Ge));
              };
              ve(Te, (Pe) => {
                o(Re) && Pe(De);
              });
            }
            R(Z, ge);
          }
        ),
          R(S, T));
      };
    ve(y, (S) => {
      o(a) ? (o(s).length === 0 ? S(g, 1) : S(b, -1)) : S(k);
    });
  }
  (ee((S) => A(Y, S), [() => ar(d())]),
    Et(
      m,
      () => o(i),
      (S) => w(i, S)
    ),
    F('click', E, l),
    R(e, v),
    _t());
}
Dt(['click']);
var Uv = U(
    '<tr><td> </td><td> </td><td class="num"> </td><td class="num"> </td><td><button class="ghost tiny">Preview fix</button></td></tr>'
  ),
  jv = U('<tr><td colspan="5" class="muted">No overlaps.</td></tr>'),
  Lv = U(
    '<div class="panel"><h3>Proposed fix (preview)</h3> <p> </p> <div class="row"><button class="primary">Apply (creates reversible operation)</button> <button class="ghost">Cancel</button></div></div>'
  ),
  Fv = U('<div class="row tiny mono"> </div>'),
  Hv = U('<div class="muted tiny">None.</div>'),
  qv = U('<tr><td class="mono tiny"> </td><td class="mono tiny"> </td><td class="num"> </td></tr>'),
  Vv = U('<tr><td colspan="3" class="muted">No gaps at this threshold.</td></tr>'),
  Wv = U(
    '<div class="col" style="gap: 0.9rem"><div class="row"><label for="au-th">Gap threshold (1–240 min)</label> <input id="au-th" type="number" min="1" max="240" style="width: 90px"/> <label class="row tiny" style="gap: 0.35em"><input type="checkbox"/> Workday window</label> <input type="time" aria-label="Window start"/> <span class="muted">→</span> <input type="time" aria-label="Window end"/> <button class="primary">Recompute</button></div> <div class="panel"><h3> </h3> <p class="tiny muted">Half-open [start, end): adjacency is not an overlap. Pairs are ordered by entry ID.</p> <table class="data"><thead><tr><th>Entry A</th><th>Entry B</th><th class="num">A seconds</th><th class="num">B seconds</th><th></th></tr></thead><tbody><!><!></tbody></table></div> <!> <div class="panel"><h3> </h3> <p class="tiny muted">Entries whose merged state has end ≤ start are flagged here — never silently dropped.</p> <!> <!></div> <div class="panel"><h3> </h3> <table class="data"><thead><tr><th>From (UTC)</th><th>To (UTC)</th><th class="num">Length</th></tr></thead><tbody><!><!></tbody></table></div></div>'
  );
function Kv(e, t) {
  gt(t, !0);
  let r = O(null),
    n = O(st([])),
    a = O(st([])),
    i = O(st([])),
    s = O(30),
    l = O('09:00'),
    c = O('17:00'),
    d = O(!0),
    f = O(null);
  const v = $e(() => Kr(le.entries));
  function p(N, q) {
    return new Promise((z) => {
      o(r) ||
        w(r, new Worker(new URL('/assets/aggregation.worker-B1v-VeC9.js', import.meta.url), { type: 'module' }), !0);
      const he = Math.random().toString(36).slice(2),
        de = (ce) => {
          ce.data?.id === he &&
            (o(r).removeEventListener('message', de), ce.data.error ? z({ error: ce.data.error }) : z(ce.data.result));
        };
      (o(r).addEventListener('message', de), o(r).postMessage({ type: N, id: he, payload: q }));
    });
  }
  async function m() {
    const N = o(v).map((ue) => ({ id: ue.id, startSec: ue.startUtcSec, endSec: ue.endUtcSec })),
      q = await p('overlaps', { entries: N });
    (w(n, q.overlaps ?? [], !0), w(a, q.invalid ?? [], !0));
    const z = Math.floor(Date.now() / 864e5) * 86400,
      [he, de] = o(l).split(':').map(Number),
      [ce, L] = o(c).split(':').map(Number),
      me = o(d) ? z + he * 3600 + de * 60 : z,
      xe = o(d) ? z + ce * 3600 + L * 60 : z + 86400,
      _e = await p('gaps', {
        entries: N,
        windowStartSec: me,
        windowEndSec: xe,
        thresholdSec: Math.floor(Number(o(s))) * 60
      });
    w(i, _e.gaps ?? [], !0);
  }
  ea(() => (m(), () => o(r) && o(r).terminate()));
  const x = $e(() => new Map(le.directory.map((N) => [N.id, N.name ?? N.id])));
  function D(N) {
    w(
      f,
      {
        pair: N,
        fix: { kind: 'trim', previewText: `Trim ${N.bId} to start at ${N.a.endSec} (was ${N.b.startSec})` },
        trimEntryId: N.bId,
        toStartSec: N.a.endSec
      },
      !0
    );
  }
  async function _() {
    if (
      o(f) &&
      confirm(`Apply fix? ${o(f).fix.previewText}
This creates a reversible operation.`)
    )
      try {
        (await wf(o(f).trimEntryId, o(f).toStartSec), w(f, null), await m());
      } catch (N) {
        Ne(String(N?.message ?? N), 'warn');
      }
  }
  var I = Wv(),
    $ = h(I),
    E = u(h($), 2),
    H = u(E, 2),
    P = h(H),
    Y = u(H, 2),
    y = u(Y, 4),
    k = u(y, 2),
    g = u($, 2),
    b = h(g),
    S = M(b),
    T = u(b, 4),
    G = u(h(T)),
    ae = h(G);
  He(
    ae,
    17,
    () => o(n),
    (N) => `${N.aId}-${N.bId}`,
    (N, q) => {
      var z = Uv(),
        he = h(z),
        de = M(he, !0),
        ce = u(he),
        L = M(ce, !0),
        me = u(ce),
        xe = M(me, !0),
        _e = u(me),
        ue = M(_e, !0),
        be = u(_e),
        J = M(be);
      (ee(
        (we, Oe) => {
          (A(de, we), A(L, Oe), A(xe, o(q).a.endSec - o(q).a.startSec), A(ue, o(q).b.endSec - o(q).b.startSec));
        },
        [() => o(x).get(o(q).aId) ?? o(q).aId, () => o(x).get(o(q).bId) ?? o(q).bId]
      ),
        F('click', J, () => D(o(q))),
        R(N, z));
    }
  );
  var te = u(ae);
  {
    var W = (N) => {
      var q = jv();
      R(N, q);
    };
    ve(te, (N) => {
      o(n).length === 0 && N(W);
    });
  }
  var j = u(g, 2);
  {
    var re = (N) => {
      var q = Lv(),
        z = u(h(q), 2),
        he = M(z, !0),
        de = u(z, 2),
        ce = h(de),
        L = u(ce, 2);
      (ee(() => A(he, o(f).fix.previewText)), F('click', ce, _), F('click', L, () => w(f, null)), R(N, q));
    };
    ve(j, (N) => {
      o(f) && N(re);
    });
  }
  var Z = u(j, 2),
    ke = h(Z),
    Ae = M(ke),
    Re = u(ke, 4);
  He(
    Re,
    17,
    () => o(a),
    (N) => N.id,
    (N, q) => {
      var z = Fv(),
        he = M(z);
      (ee(() =>
        A(
          he,
          `${o(q).id ?? ''}: start ${o(q).startSec ?? ''}, end ${o(q).endSec ?? ''} (${o(q).endSec <= o(q).startSec ? 'invalid' : ''})`
        )
      ),
        R(N, z));
    }
  );
  var ge = u(Re, 2);
  {
    var Te = (N) => {
      var q = Hv();
      R(N, q);
    };
    ve(ge, (N) => {
      o(a).length === 0 && N(Te);
    });
  }
  var De = u(Z, 2),
    Pe = h(De),
    Ge = M(Pe),
    ze = u(Pe, 2),
    pe = u(h(ze)),
    B = h(pe);
  He(
    B,
    17,
    () => o(i),
    (N) => `${N.startSec}`,
    (N, q) => {
      var z = qv(),
        he = h(z),
        de = M(he, !0),
        ce = u(he),
        L = M(ce, !0),
        me = u(ce),
        xe = M(me, !0);
      (ee(
        (_e, ue, be) => {
          (A(de, _e), A(L, ue), A(xe, be));
        },
        [
          () => new Date(o(q).startSec * 1e3).toISOString().slice(11, 19),
          () => new Date(o(q).endSec * 1e3).toISOString().slice(11, 19),
          () => ar(o(q).seconds)
        ]
      ),
        R(N, z));
    }
  );
  var Q = u(B);
  {
    var Ie = (N) => {
      var q = Vv();
      R(N, q);
    };
    ve(Q, (N) => {
      o(i).length === 0 && N(Ie);
    });
  }
  (ee(() => {
    ((Y.disabled = !o(d)),
      (y.disabled = !o(d)),
      A(S, `Overlapping pairs (${o(n).length ?? ''})`),
      A(Ae, `Invalid intervals (${o(a).length ?? ''})`),
      A(Ge, `Gaps ≥ ${o(s) ?? ''} min (${o(i).length ?? ''})`));
  }),
    Le(
      E,
      () => o(s),
      (N) => w(s, N)
    ),
    _n(
      P,
      () => o(d),
      (N) => w(d, N)
    ),
    Le(
      Y,
      () => o(l),
      (N) => w(l, N)
    ),
    Le(
      y,
      () => o(c),
      (N) => w(c, N)
    ),
    F('click', k, m),
    R(e, I),
    _t());
}
Dt(['click']);
var Gv = U('<button class="primary">Start focus session</button>'),
  zv = U('<button class="danger">Stop</button>'),
  Yv = U(
    '<div class="panel" style="margin-top: 0.9rem"><strong> </strong> <div class="row" style="justify-content: center; margin-top: 0.5rem"><button class="primary">Log as time entry</button> <button class="ghost">Discard</button></div></div>'
  ),
  Jv =
    U(`<div class="col" style="gap: 0.9rem"><div class="sim-banner">Alerts are in-app only (visual state plus optional sound). Background alerts when the app is hidden are
    not included in version 1.0.0.</div> <div class="grid-2"><div><label for="fs-w">Work duration (1–120 min)</label><input id="fs-w" type="number" min="1" max="120"/></div> <div><label for="fs-b">Break duration (1–120 min)</label><input id="fs-b" type="number" min="1" max="120"/></div> <div><label for="fs-c">Cycle count</label><input id="fs-c" type="number" min="1" max="12"/></div> <div><label for="fs-l">Long break (optional, 1–120 min)</label><input id="fs-l" type="number" min="1" max="120"/></div></div> <div class="row"><label class="row tiny" style="gap: 0.35em"><input type="checkbox"/> Alert sound</label> <button class="ghost">Test sound</button></div> <div class="panel" style="text-align: center; padding: 1.4rem"><div class="mono" style="font-size: 2.4rem"> </div> <div class="tiny muted"> </div> <progress max="1" style="width: 100%; margin-top: 0.6rem"></progress> <div class="row" style="justify-content: center; margin-top: 0.8rem"><!></div> <!></div></div>`);
function Xv(e, t) {
  gt(t, !0);
  let r = O(25),
    n = O(5),
    a = O(4),
    i = O(15),
    s = O(!1),
    l = O('idle'),
    c = O(0),
    d = O(0),
    f = O(null),
    v = O(null);
  function p() {
    if (o(s))
      try {
        const B = new (window.AudioContext || window.webkitAudioContext)(),
          Q = B.createOscillator(),
          Ie = B.createGain();
        ((Q.frequency.value = 880),
          (Ie.gain.value = 0.12),
          Q.connect(Ie).connect(B.destination),
          Q.start(),
          Q.frequency.exponentialRampToValueAtTime(440, B.currentTime + 0.6),
          Ie.gain.exponentialRampToValueAtTime(1e-4, B.currentTime + 0.8),
          Q.stop(B.currentTime + 0.85));
      } catch {}
  }
  function m() {
    (w(c, 1), x());
  }
  function x() {
    (w(l, 'work'), w(d, Math.floor(Number(o(r))) * 60), _());
  }
  function D(B) {
    (w(l, B ? 'longBreak' : 'break', !0), w(d, Math.floor(Number(o(B ? i : n))) * 60), _());
  }
  function _() {
    (o(f) && clearInterval(o(f)),
      w(
        f,
        setInterval(() => {
          if ((w(d, o(d) - 1), o(d) <= 0))
            if ((clearInterval(o(f)), w(f, null), p(), o(l) === 'work')) {
              (w(v, { minutes: Number(o(r)), endedAt: Date.now() }, !0),
                Ne(`Focus block ${o(c)} complete — log it as a time entry?`, 'success', 12e3),
                (C.focusPinned = !0));
              const B = o(c) >= Number(o(a));
              (D(!!B), w(c, o(c) + 1));
            } else x();
        }, 1e3),
        !0
      ));
  }
  function I() {
    (o(f) && clearInterval(o(f)), w(f, null), w(l, 'idle'));
  }
  async function $() {
    if (!o(v)) return;
    const B = Math.floor(o(v).endedAt / 1e3),
      Q = B - o(v).minutes * 60;
    (await yo({
      description: 'Focus session',
      startUtcSec: Q,
      endUtcSec: B,
      billable: !1,
      tags: ['focus'],
      confirmOver24h: !0
    }),
      w(v, null),
      (C.focusPinned = !1));
  }
  const E = $e(() => {
    const B =
      o(l) === 'work'
        ? Math.floor(Number(o(r))) * 60
        : o(l) === 'longBreak'
          ? Math.floor(Number(o(i))) * 60
          : Math.floor(Number(o(n))) * 60;
    return B > 0 ? Math.max(0, Math.min(1, 1 - o(d) / B)) : 0;
  });
  var H = Jv(),
    P = u(h(H), 2),
    Y = h(P),
    y = u(h(Y)),
    k = u(Y, 2),
    g = u(h(k)),
    b = u(k, 2),
    S = u(h(b)),
    T = u(b, 2),
    G = u(h(T)),
    ae = u(P, 2),
    te = h(ae),
    W = h(te),
    j = u(te, 2),
    re = u(ae, 2),
    Z = h(re),
    ke = M(Z),
    Ae = u(Z, 2),
    Re = M(Ae),
    ge = u(Ae, 2),
    Te = u(ge, 2),
    De = h(Te);
  {
    var Pe = (B) => {
        var Q = Gv();
        (F('click', Q, m), R(B, Q));
      },
      Ge = (B) => {
        var Q = zv();
        (F('click', Q, I), R(B, Q));
      };
    ve(De, (B) => {
      o(l) === 'idle' ? B(Pe) : B(Ge, -1);
    });
  }
  var ze = u(Te, 2);
  {
    var pe = (B) => {
      var Q = Yv(),
        Ie = h(Q),
        N = M(Ie),
        q = u(Ie, 2),
        z = h(q),
        he = u(z, 2);
      (ee(() => A(N, `Completed work block: ${o(v).minutes ?? ''} minutes.`)),
        F('click', z, $),
        F('click', he, () => w(v, null)),
        R(B, Q));
    };
    ve(ze, (B) => {
      o(v) && B(pe);
    });
  }
  (ee(
    (B, Q) => {
      (A(ke, `${B ?? ''}:${Q ?? ''}`),
        A(Re, `${(o(l) === 'idle' ? 'Idle' : o(l)) ?? ''} — cycle ${o(c) ?? ''} / ${o(a) ?? ''}`),
        xd(ge, o(E)));
    },
    [() => Math.floor(o(d) / 60), () => String(o(d) % 60).padStart(2, '0')]
  ),
    Le(
      y,
      () => o(r),
      (B) => w(r, B)
    ),
    Le(
      g,
      () => o(n),
      (B) => w(n, B)
    ),
    Le(
      S,
      () => o(a),
      (B) => w(a, B)
    ),
    Le(
      G,
      () => o(i),
      (B) => w(i, B)
    ),
    _n(
      W,
      () => o(s),
      (B) => w(s, B)
    ),
    F('click', j, p),
    R(e, H),
    _t());
}
Dt(['click']);
const Qv = '-//TIME-LEDGER//EN',
  Zv = '2.0';
function os(e) {
  let t = '';
  for (const r of String(e))
    r === '\\'
      ? (t += '\\\\')
      : r === ';'
        ? (t += '\\;')
        : r === ','
          ? (t += '\\,')
          : r === '\r' ||
              r ===
                `
`
            ? (t += '\\n')
            : (t += r);
  return t;
}
function ep(e) {
  const t = new TextEncoder().encode(e);
  if (t.length <= 75) return [e];
  const r = [];
  let n = 75,
    a = 0,
    i = !0;
  for (; a < t.length;) {
    let s = Math.min(a + n, t.length);
    for (; s > a && s < t.length && (t[s] & 192) === 128;) s -= 1;
    const l = new TextDecoder().decode(t.slice(a, s));
    (r.push(i ? l : ' ' + l), (i = !1), (a = s), (n = 74));
  }
  return r;
}
function vi(e) {
  const t = new Date(Number(e) * 1e3),
    r = (n) => String(n).padStart(2, '0');
  return `${t.getUTCFullYear()}${r(t.getUTCMonth() + 1)}${r(t.getUTCDate())}T${r(t.getUTCHours())}${r(t.getUTCMinutes())}${r(t.getUTCSeconds())}Z`;
}
function rc(e) {
  const t = ['BEGIN:VCALENDAR', `VERSION:${Zv}`, `PRODID:${Qv}`, 'CALSCALE:GREGORIAN'];
  for (const n of e) {
    const a = `${n.id}@time-ledger.local`,
      i = os(n.summary || n.description || '(no description)'),
      s = os(n.description || '');
    (t.push('BEGIN:VEVENT'),
      t.push(`UID:${a}`),
      t.push(`DTSTAMP:${vi(n.dtstampSec ?? n.startSec)}`),
      t.push(`DTSTART:${vi(n.startSec)}`),
      t.push(`DTEND:${vi(n.endSec)}`),
      t.push(`SUMMARY:${i}`),
      t.push(`DESCRIPTION:${s}`),
      t.push('END:VEVENT'));
  }
  t.push('END:VCALENDAR');
  const r = [];
  for (const n of t) r.push(...ep(n));
  return (
    r.join(`\r
`) +
    `\r
`
  );
}
function tp(e) {
  const t = Kr(e);
  return So(
    t.map((r) => [
      new Date(r.startUtcSec * 1e3).toISOString(),
      new Date(r.endUtcSec * 1e3).toISOString(),
      r.description ?? '',
      r.clientId ?? '',
      r.projectId ?? '',
      (r.tags ?? []).join(';'),
      r.billable ? 'yes' : 'no'
    ]),
    ['start', 'end', 'description', 'clientId', 'projectId', 'tags', 'billable']
  );
}
function rp(e) {
  const t = Kr(e);
  return rc(
    t.map((r) => ({
      id: r.id,
      startSec: r.startUtcSec,
      endSec: r.endUtcSec,
      description: r.description ?? '',
      summary: r.description ?? '',
      dtstampSec: r.startUtcSec
    }))
  );
}
function np(e) {
  return JSON.stringify({ format: 'time-ledger-workspace', version: 1, ...e }, null, 2);
}
const Ba = 10 * 1024 * 1024;
function ap(e) {
  if (e.length > Ba) throw new Error(`import exceeds the ${Ba / 1024 / 1024} MB limit`);
  const { rows: t, errors: r } = pv(e),
    n = [...r.map((l) => ({ row: l.row, message: l.message }))],
    a = [];
  let i = 0;
  t.forEach((l, c) => {
    if (c === 0 && l[0]?.toLowerCase() === 'start') return;
    const [d, f, v, p, m, x, D] = l,
      _ = Date.parse(d),
      I = Date.parse(f);
    if (!Number.isFinite(_) || !Number.isFinite(I)) {
      (n.push({ row: c + 1, message: `unparseable start/end: ${d} / ${f}` }), (i += 1));
      return;
    }
    if (!/[Zz]|[+-]\d{2}:\d{2}$/.test(d) || !/[Zz]|[+-]\d{2}:\d{2}$/.test(f)) {
      (n.push({ row: c + 1, message: 'start/end must be ISO 8601 with explicit offset' }), (i += 1));
      return;
    }
    const $ = Math.floor(_ / 1e3),
      E = Math.floor(I / 1e3);
    if (E <= $) {
      (n.push({ row: c + 1, message: 'end must be after start' }), (i += 1));
      return;
    }
    a.push({
      description: v ?? '',
      startUtcSec: $,
      endUtcSec: E,
      clientName: p ?? '',
      projectName: m ?? '',
      tags: (x ?? '')
        .split(/[;,]/)
        .map((H) => H.trim())
        .filter(Boolean),
      billable: (D ?? '').toLowerCase() === 'yes'
    });
  });
  const s = [];
  for (let l = 0; l < a.length; l++)
    for (let c = l + 1; c < a.length; c++) {
      const d = a[l],
        f = a[c];
      d.startUtcSec < f.endUtcSec && f.startUtcSec < d.endUtcSec && s.push([l + 1, c + 1]);
    }
  return { rows: a, rowCount: a.length, skipped: i, errors: n, overlaps: s };
}
function ca(e, t, r) {
  const n = new Blob([e], { type: r }),
    a = document.createElement('a');
  ((a.href = URL.createObjectURL(n)), (a.download = t), a.click(), URL.revokeObjectURL(a.href));
}
var ft = Uint8Array,
  Wt = Uint16Array,
  ko = Int32Array,
  Ja = new ft([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0, 0, 0, 0]),
  Xa = new ft([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 0, 0]),
  qi = new ft([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]),
  nc = function (e, t) {
    for (var r = new Wt(31), n = 0; n < 31; ++n) r[n] = t += 1 << e[n - 1];
    for (var a = new ko(r[30]), n = 1; n < 30; ++n) for (var i = r[n]; i < r[n + 1]; ++i) a[i] = ((i - r[n]) << 5) | n;
    return { b: r, r: a };
  },
  ac = nc(Ja, 2),
  ic = ac.b,
  Vi = ac.r;
((ic[28] = 258), (Vi[258] = 28));
var oc = nc(Xa, 0),
  ip = oc.b,
  ss = oc.r,
  Wi = new Wt(32768);
for (var ut = 0; ut < 32768; ++ut) {
  var Mr = ((ut & 43690) >> 1) | ((ut & 21845) << 1);
  ((Mr = ((Mr & 52428) >> 2) | ((Mr & 13107) << 2)),
    (Mr = ((Mr & 61680) >> 4) | ((Mr & 3855) << 4)),
    (Wi[ut] = (((Mr & 65280) >> 8) | ((Mr & 255) << 8)) >> 1));
}
var _r = function (e, t, r) {
    for (var n = e.length, a = 0, i = new Wt(t); a < n; ++a) e[a] && ++i[e[a] - 1];
    var s = new Wt(t);
    for (a = 1; a < t; ++a) s[a] = (s[a - 1] + i[a - 1]) << 1;
    var l;
    if (r) {
      l = new Wt(1 << t);
      var c = 15 - t;
      for (a = 0; a < n; ++a)
        if (e[a])
          for (var d = (a << 4) | e[a], f = t - e[a], v = s[e[a] - 1]++ << f, p = v | ((1 << f) - 1); v <= p; ++v)
            l[Wi[v] >> c] = d;
    } else for (l = new Wt(n), a = 0; a < n; ++a) e[a] && (l[a] = Wi[s[e[a] - 1]++] >> (15 - e[a]));
    return l;
  },
  Vr = new ft(288);
for (var ut = 0; ut < 144; ++ut) Vr[ut] = 8;
for (var ut = 144; ut < 256; ++ut) Vr[ut] = 9;
for (var ut = 256; ut < 280; ++ut) Vr[ut] = 7;
for (var ut = 280; ut < 288; ++ut) Vr[ut] = 8;
var zn = new ft(32);
for (var ut = 0; ut < 32; ++ut) zn[ut] = 5;
var op = _r(Vr, 9, 0),
  sp = _r(Vr, 9, 1),
  lp = _r(zn, 5, 0),
  cp = _r(zn, 5, 1),
  pi = function (e) {
    for (var t = e[0], r = 1; r < e.length; ++r) e[r] > t && (t = e[r]);
    return t;
  },
  tr = function (e, t, r) {
    var n = (t / 8) | 0;
    return ((e[n] | (e[n + 1] << 8)) >> (t & 7)) & r;
  },
  hi = function (e, t) {
    var r = (t / 8) | 0;
    return (e[r] | (e[r + 1] << 8) | (e[r + 2] << 16)) >> (t & 7);
  },
  xo = function (e) {
    return ((e + 7) / 8) | 0;
  },
  ta = function (e, t, r) {
    return ((t == null || t < 0) && (t = 0), (r == null || r > e.length) && (r = e.length), new ft(e.subarray(t, r)));
  },
  up = [
    'unexpected EOF',
    'invalid block type',
    'invalid length/literal',
    'invalid distance',
    'stream finished',
    'no stream handler',
    ,
    'no callback',
    'invalid UTF-8 data',
    'invalid extra field',
    'date not in range 1980-2099',
    'filename too long',
    'stream finishing',
    'invalid zip data',
    'comment too long'
  ],
  At = function (e, t, r) {
    var n = new Error(t || up[e]);
    if (((n.code = e), Error.captureStackTrace && Error.captureStackTrace(n, At), !r)) throw n;
    return n;
  },
  dp = function (e, t, r, n) {
    var a = e.length,
      i = n ? n.length : 0,
      s = a * 8,
      l = !r,
      c = t.i,
      d = l || c != 2,
      f = t.f || 0,
      v = t.p || 0,
      p = t.b || 0,
      m = t.l,
      x = t.d,
      D = t.m,
      _ = t.n;
    if (!a || (f && !m)) return l ? new ft(0) : r.subarray(0, t.b || 0);
    l && (r = new ft(a * 3));
    var I = function (Q) {
      var Ie = r.length;
      if (Q > Ie) {
        var N = new ft(Math.max(Ie * 2, Q));
        (N.set(r), (r = N));
      }
    };
    do {
      if (!m) {
        f = tr(e, v, 1);
        var $ = tr(e, v + 1, 3);
        if (((v += 3), $))
          if ($ == 1) ((m = sp), (x = cp), (D = 9), (_ = 5));
          else if ($ == 2) {
            var Y = tr(e, v, 31) + 257,
              y = tr(e, v + 10, 15) + 4,
              k = Y + tr(e, v + 5, 31) + 1;
            v += 14;
            for (var g = new ft(k), b = new ft(19), S = 0; S < y; ++S) b[qi[S]] = tr(e, v + S * 3, 7);
            v += y * 3;
            for (var T = pi(b), G = (1 << T) - 1, ae = _r(b, T, 1), S = 0; S < k;) {
              var te = ae[tr(e, v, G)];
              v += te & 15;
              var E = te >> 4;
              if (E < 16) g[S++] = E;
              else {
                var W = 0,
                  j = 0;
                for (
                  E == 16
                    ? ((j = 3 + tr(e, v, 3)), (v += 2), (W = g[S - 1]))
                    : E == 17
                      ? ((j = 3 + tr(e, v, 7)), (v += 3))
                      : E == 18 && ((j = 11 + tr(e, v, 127)), (v += 7));
                  j--;
                )
                  g[S++] = W;
              }
            }
            var re = g.subarray(0, Y),
              Z = g.subarray(Y);
            ((D = pi(re)), (_ = pi(Z)), (m = _r(re, D, 1)), (x = _r(Z, _, 1)));
          } else At(1);
        else {
          var E = xo(v) + 4,
            H = e[E - 4] | (e[E - 3] << 8),
            P = E + H;
          if (P > a) {
            At(0);
            break;
          }
          (d && I(p + H),
            r.set(e.subarray(E, Math.min(P, E + r.length - p)), p),
            (t.b = p += H),
            (t.p = v = P * 8),
            (t.f = f));
          continue;
        }
        if (v > s) {
          At(0);
          break;
        }
      }
      d && I(p + 131072);
      for (var ke = (1 << D) - 1, Ae = (1 << _) - 1, Re = v; ; Re = v) {
        var W = m[hi(e, v) & ke],
          ge = W >> 4;
        if (((v += W & 15), v > s)) {
          At(0);
          break;
        }
        if ((W || At(2), ge < 256)) r[p++] = ge;
        else if (ge == 256) {
          ((Re = v), (m = null));
          break;
        } else {
          var Te = ge - 254;
          if (ge > 264) {
            var S = ge - 257,
              De = Ja[S];
            ((Te = tr(e, v, (1 << De) - 1) + ic[S]), (v += De));
          }
          var Pe = x[hi(e, v) & Ae],
            Ge = Pe >> 4;
          (Pe || At(3), (v += Pe & 15));
          var Z = ip[Ge];
          if (Ge > 3) {
            var De = Xa[Ge];
            ((Z += hi(e, v) & ((1 << De) - 1)), (v += De));
          }
          if (v > s) {
            At(0);
            break;
          }
          d && I(p + 131072);
          var ze = p + Te;
          if (p < Z) {
            var pe = i - Z,
              B = Math.min(Z, ze);
            for (pe + p < 0 && At(3); p < B; ++p) r[p] = n[pe + p];
          }
          for (; p < ze; ++p) r[p] = r[p - Z];
        }
      }
      ((t.l = m), (t.p = Re), (t.b = p), (t.f = f), m && ((f = 1), (t.m = D), (t.d = x), (t.n = _)));
    } while (!f && (d || p < r.length));
    return p != r.length && l ? ta(r, 0, p) : r.subarray(0, p);
  },
  Sr = function (e, t, r) {
    r <<= t & 7;
    var n = (t / 8) | 0;
    ((e[n] |= r), (e[n + 1] |= r >> 8));
  },
  Cn = function (e, t, r) {
    r <<= t & 7;
    var n = (t / 8) | 0;
    ((e[n] |= r), (e[n + 1] |= r >> 8), (e[n + 2] |= r >> 16));
  },
  mi = function (e, t) {
    for (var r = [], n = 0; n < e.length; ++n) e[n] && r.push({ s: n, f: e[n] });
    var a = r.length,
      i = r.slice();
    if (a <= 1) {
      var s = a && r[0].s,
        l = new ft(s + 1);
      return ((l[s] = 1), { t: l, l: 1 });
    }
    (r.sort(function (Y, y) {
      return Y.f - y.f;
    }),
      r.push({ s: -1, f: 25001 }));
    var c = r[0],
      d = r[1],
      f = 0,
      v = 1,
      p = 2;
    for (r[0] = { s: -1, f: c.f + d.f, l: c, r: d }; v != a - 1;)
      ((c = r[r[f].f < r[p].f ? f++ : p++]),
        (d = r[f != v && r[f].f < r[p].f ? f++ : p++]),
        (r[v++] = { s: -1, f: c.f + d.f, l: c, r: d }));
    for (var m = i[0].s, n = 1; n < a; ++n) i[n].s > m && (m = i[n].s);
    var x = new Wt(m + 1),
      D = Ki(r[v - 1], x, 0);
    if (D > t) {
      var n = 0,
        _ = 0,
        I = D - t,
        $ = 1 << I;
      for (
        i.sort(function (y, k) {
          return x[k.s] - x[y.s] || y.f - k.f;
        });
        n < a;
        ++n
      ) {
        var E = i[n].s;
        if (x[E] > t) ((_ += $ - (1 << (D - x[E]))), (x[E] = t));
        else break;
      }
      for (_ >>= I; _ > 0;) {
        var H = i[n].s;
        x[H] < t ? (_ -= 1 << (t - x[H]++ - 1)) : ++n;
      }
      for (; n >= 0 && _; --n) {
        var P = i[n].s;
        x[P] == t && (--x[P], ++_);
      }
      D = t;
    }
    return { t: new ft(x), l: D };
  },
  Ki = function (e, t, r) {
    return e.s == -1 ? Math.max(Ki(e.l, t, r + 1), Ki(e.r, t, r + 1)) : (t[e.s] = r);
  },
  ls = function (e) {
    for (var t = e.length; t && !e[--t];);
    for (
      var r = new Wt(++t),
        n = 0,
        a = e[0],
        i = 1,
        s = function (c) {
          r[n++] = c;
        },
        l = 1;
      l <= t;
      ++l
    )
      if (e[l] == a && l != t) ++i;
      else {
        if (!a && i > 2) {
          for (; i > 138; i -= 138) s(32754);
          i > 2 && (s(i > 10 ? ((i - 11) << 5) | 28690 : ((i - 3) << 5) | 12305), (i = 0));
        } else if (i > 3) {
          for (s(a), --i; i > 6; i -= 6) s(8304);
          i > 2 && (s(((i - 3) << 5) | 8208), (i = 0));
        }
        for (; i--;) s(a);
        ((i = 1), (a = e[l]));
      }
    return { c: r.subarray(0, n), n: t };
  },
  Nn = function (e, t) {
    for (var r = 0, n = 0; n < t.length; ++n) r += e[n] * t[n];
    return r;
  },
  sc = function (e, t, r) {
    var n = r.length,
      a = xo(t + 2);
    ((e[a] = n), (e[a + 1] = n >> 8), (e[a + 2] = e[a] ^ 255), (e[a + 3] = e[a + 1] ^ 255));
    for (var i = 0; i < n; ++i) e[a + i + 4] = r[i];
    return (a + 4 + n) * 8;
  },
  cs = function (e, t, r, n, a, i, s, l, c, d, f) {
    (Sr(t, f++, r), ++a[256]);
    for (
      var v = mi(a, 15),
        p = v.t,
        m = v.l,
        x = mi(i, 15),
        D = x.t,
        _ = x.l,
        I = ls(p),
        $ = I.c,
        E = I.n,
        H = ls(D),
        P = H.c,
        Y = H.n,
        y = new Wt(19),
        k = 0;
      k < $.length;
      ++k
    )
      ++y[$[k] & 31];
    for (var k = 0; k < P.length; ++k) ++y[P[k] & 31];
    for (var g = mi(y, 7), b = g.t, S = g.l, T = 19; T > 4 && !b[qi[T - 1]]; --T);
    var G = (d + 5) << 3,
      ae = Nn(a, Vr) + Nn(i, zn) + s,
      te = Nn(a, p) + Nn(i, D) + s + 14 + 3 * T + Nn(y, b) + 2 * y[16] + 3 * y[17] + 7 * y[18];
    if (c >= 0 && G <= ae && G <= te) return sc(t, f, e.subarray(c, c + d));
    var W, j, re, Z;
    if ((Sr(t, f, 1 + (te < ae)), (f += 2), te < ae)) {
      ((W = _r(p, m, 0)), (j = p), (re = _r(D, _, 0)), (Z = D));
      var ke = _r(b, S, 0);
      (Sr(t, f, E - 257), Sr(t, f + 5, Y - 1), Sr(t, f + 10, T - 4), (f += 14));
      for (var k = 0; k < T; ++k) Sr(t, f + 3 * k, b[qi[k]]);
      f += 3 * T;
      for (var Ae = [$, P], Re = 0; Re < 2; ++Re)
        for (var ge = Ae[Re], k = 0; k < ge.length; ++k) {
          var Te = ge[k] & 31;
          (Sr(t, f, ke[Te]), (f += b[Te]), Te > 15 && (Sr(t, f, (ge[k] >> 5) & 127), (f += ge[k] >> 12)));
        }
    } else ((W = op), (j = Vr), (re = lp), (Z = zn));
    for (var k = 0; k < l; ++k) {
      var De = n[k];
      if (De > 255) {
        var Te = (De >> 18) & 31;
        (Cn(t, f, W[Te + 257]), (f += j[Te + 257]), Te > 7 && (Sr(t, f, (De >> 23) & 31), (f += Ja[Te])));
        var Pe = De & 31;
        (Cn(t, f, re[Pe]), (f += Z[Pe]), Pe > 3 && (Cn(t, f, (De >> 5) & 8191), (f += Xa[Pe])));
      } else (Cn(t, f, W[De]), (f += j[De]));
    }
    return (Cn(t, f, W[256]), f + j[256]);
  },
  fp = new ko([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]),
  vp = new ft(0),
  pp = function (e, t, r, n, a, i) {
    var s = i.z == null ? e.length : i.z,
      l = new ft(n + s + 5 * (1 + Math.ceil(s / 7e3)) + a),
      c = l.subarray(n, l.length - a),
      d = i.l,
      f = (i.r || 0) & 7,
      v = i.w || 0;
    if (t) {
      f && (c[0] = i.r >> 3);
      for (
        var p = fp[t - 1],
          m = p >> 13,
          x = p & 8191,
          D = (1 << r) - 1,
          _ = i.p || new Wt(32768),
          I = i.h || new Wt(D + 1),
          $ = Math.ceil(r / 3),
          E = 2 * $,
          H = function (z) {
            return (e[z] ^ (e[z + 1] << $) ^ (e[z + 2] << E)) & D;
          },
          P = new ko(25e3),
          Y = new Wt(288),
          y = new Wt(32),
          k = 0,
          g = 0,
          b = i.i || 0,
          S = 0,
          T = v;
        b + 2 < s;
        ++b
      ) {
        var G = H(b),
          ae = b & 32767,
          te = I[G];
        if (((_[ae] = te), (I[G] = ae), v <= b)) {
          var W = s - b;
          if ((k > 7e3 || S > 24576) && (W > 423 || !d)) {
            ((f = cs(e, c, 0, P, Y, y, g, S, T, b - T, f)), (S = k = g = 0), (T = b));
            for (var j = 0; j < 286; ++j) Y[j] = 0;
            for (var j = 0; j < 30; ++j) y[j] = 0;
          }
          var re = 2,
            Z = 0,
            ke = x,
            Ae = (ae - te) & 32767;
          if (W > 2 && G == H(b - Ae))
            for (
              var Re = Math.min(m, W) - 1, ge = Math.min(32767, b), Te = Math.min(258, W);
              Ae <= ge && --ke && ae != te;
            ) {
              if (e[b + re] == e[b + re - Ae]) {
                for (var De = 0; De < Te && e[b + De] == e[b + De - Ae]; ++De);
                if (De > re) {
                  if (((re = De), (Z = Ae), De > Re)) break;
                  for (var Pe = Math.min(Ae, De - 2), Ge = 0, j = 0; j < Pe; ++j) {
                    var ze = (b - Ae + j) & 32767,
                      pe = _[ze],
                      B = (ze - pe) & 32767;
                    B > Ge && ((Ge = B), (te = ze));
                  }
                }
              }
              ((ae = te), (te = _[ae]), (Ae += (ae - te) & 32767));
            }
          if (Z) {
            P[S++] = 268435456 | (Vi[re] << 18) | ss[Z];
            var Q = Vi[re] & 31,
              Ie = ss[Z] & 31;
            ((g += Ja[Q] + Xa[Ie]), ++Y[257 + Q], ++y[Ie], (v = b + re), ++k);
          } else ((P[S++] = e[b]), ++Y[e[b]]);
        }
      }
      for (b = Math.max(b, v); b < s; ++b) ((P[S++] = e[b]), ++Y[e[b]]);
      ((f = cs(e, c, d, P, Y, y, g, S, T, b - T, f)),
        d || ((i.r = (f & 7) | (c[(f / 8) | 0] << 3)), (f -= 7), (i.h = I), (i.p = _), (i.i = b)));
    } else {
      for (var N = Math.max(s, v + d), b = v; b < N; b += 65535) {
        var q = b + 65535;
        (q >= s && ((c[(f / 8) | 0] = d), (q = s)), (f = sc(c, f + 1, e.subarray(b, q))));
      }
      i.i = s;
    }
    return ta(l, 0, n + xo(f) + a);
  },
  hp = (function () {
    for (var e = new Int32Array(256), t = 0; t < 256; ++t) {
      for (var r = t, n = 9; --n;) r = (r & 1 && -306674912) ^ (r >>> 1);
      e[t] = r;
    }
    return e;
  })(),
  mp = function () {
    var e = -1;
    return {
      p: function (t) {
        for (var r = e, n = 0; n < t.length; ++n) r = hp[(r & 255) ^ t[n]] ^ (r >>> 8);
        e = r;
      },
      d: function () {
        return ~e;
      }
    };
  },
  gp = function (e, t, r, n, a) {
    if (!a && ((a = { l: 1 }), t.dictionary)) {
      var i = t.dictionary.subarray(-32768),
        s = new ft(i.length + e.length);
      (s.set(i), s.set(e, i.length), (e = s), (a.w = i.length));
    }
    return pp(
      e,
      t.level == null ? 6 : t.level,
      t.mem == null ? (a.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20) : 12 + t.mem,
      r,
      n,
      a
    );
  },
  Io = function (e, t) {
    var r = {};
    for (var n in e) r[n] = e[n];
    for (var n in t) r[n] = t[n];
    return r;
  },
  hr = function (e, t) {
    return e[t] | (e[t + 1] << 8);
  },
  Yt = function (e, t) {
    return (e[t] | (e[t + 1] << 8) | (e[t + 2] << 16) | (e[t + 3] << 24)) >>> 0;
  },
  Ln = function (e, t) {
    return Yt(e, t) + Yt(e, t + 4) * 4294967296;
  },
  yt = function (e, t, r) {
    for (; r; ++t) ((e[t] = r), (r >>>= 8));
  },
  Pr = function (e, t, r) {
    for (; r; ++t) ((r -= e[t] = r % 256), (r /= 256));
  };
function _p(e, t) {
  return gp(e, t || {}, 0, 0);
}
function bp(e, t) {
  return dp(e, { i: 2 }, t && t.out, t && t.dictionary);
}
var lc = function (e, t, r, n) {
    for (var a in e) {
      var i = e[a],
        s = t + a,
        l = n;
      (Array.isArray(i) && ((l = Io(n, i[1])), (i = i[0])),
        ArrayBuffer.isView(i) ? (r[s] = [i, l]) : ((r[(s += '/')] = [new ft(0), l]), lc(i, s, r, n)));
    }
  },
  us = typeof TextEncoder < 'u' && new TextEncoder(),
  Gi = typeof TextDecoder < 'u' && new TextDecoder(),
  yp = 0;
try {
  (Gi.decode(vp, { stream: !0 }), (yp = 1));
} catch {}
var wp = function (e) {
  for (var t = '', r = 0; ;) {
    var n = e[r++],
      a = (n > 127) + (n > 223) + (n > 239);
    if (r + a > e.length) return { s: t, r: ta(e, r - 1) };
    a
      ? a == 3
        ? ((n = (((n & 15) << 18) | ((e[r++] & 63) << 12) | ((e[r++] & 63) << 6) | (e[r++] & 63)) - 65536),
          (t += String.fromCharCode(55296 | (n >> 10), 56320 | (n & 1023))))
        : a & 1
          ? (t += String.fromCharCode(((n & 31) << 6) | (e[r++] & 63)))
          : (t += String.fromCharCode(((n & 15) << 12) | ((e[r++] & 63) << 6) | (e[r++] & 63)))
      : (t += String.fromCharCode(n));
  }
};
function vr(e, t) {
  var r;
  if (us) return us.encode(e);
  for (
    var n = e.length,
      a = new ft(e.length + (e.length >> 1)),
      i = 0,
      s = function (d) {
        a[i++] = d;
      },
      r = 0;
    r < n;
    ++r
  ) {
    if (i + 5 > a.length) {
      var l = new ft(i + 8 + ((n - r) << 1));
      (l.set(a), (a = l));
    }
    var c = e.charCodeAt(r);
    c < 128 || t
      ? s(c)
      : c < 2048
        ? (s(192 | (c >> 6)), s(128 | (c & 63)))
        : c > 55295 && c < 57344
          ? ((c = (65536 + ((c & 1023) << 10)) | (e.charCodeAt(++r) & 1023)),
            s(240 | (c >> 18)),
            s(128 | ((c >> 12) & 63)),
            s(128 | ((c >> 6) & 63)),
            s(128 | (c & 63)))
          : (s(224 | (c >> 12)), s(128 | ((c >> 6) & 63)), s(128 | (c & 63)));
  }
  return ta(a, 0, i);
}
function dn(e, t) {
  if (t) {
    for (var r = '', n = 0; n < e.length; n += 16384) r += String.fromCharCode.apply(null, e.subarray(n, n + 16384));
    return r;
  } else {
    if (Gi) return Gi.decode(e);
    var a = wp(e),
      i = a.s,
      r = a.r;
    return (r.length && At(8), i);
  }
}
var Sp = function (e, t) {
    return t + 30 + hr(e, t + 26) + hr(e, t + 28);
  },
  kp = function (e, t, r) {
    return t ? dn(e) : r ? r(e) : dn(e, !0);
  },
  xp = function (e) {
    return new Date(
      (e >> 25) + 1980,
      ((e >> 21) & 15) - 1,
      (e >> 16) & 31,
      (e >> 11) & 31,
      (e >> 5) & 63,
      (e & 31) << 1
    );
  },
  Ip = function (e, t, r) {
    var n = hr(e, t + 28),
      a = hr(e, t + 30),
      i = kp(e.subarray(t + 46, t + 46 + n), hr(e, t + 8) & 2048, r),
      s = t + 46 + n,
      l = Ap(e, s, a, Yt(e, t + 20), Yt(e, t + 24), Yt(e, t + 42)),
      c = l[0],
      d = l[1],
      f = l[2];
    return [hr(e, t + 10), xp(Yt(e, t + 12)), c, d, i, s + a + hr(e, t + 32), Yt(e, t + 38), f];
  },
  Ap = function (e, t, r, n, a, i) {
    var s = n == 4294967295,
      l = a == 4294967295,
      c = i == 4294967295,
      d = t + r,
      f = s + l + c;
    if (f) {
      for (; t + 4 < d; t += 4 + hr(e, t + 2))
        if (hr(e, t) == 1)
          return [s ? Ln(e, t + 4 + 8 * l) : n, l ? Ln(e, t + 4) : a, c ? Ln(e, t + 4 + 8 * (l + s)) : i, 1];
    }
    return [n, a, i, 0];
  },
  cc = function (e) {
    var t = 0;
    if (e)
      for (var r in e) {
        var n = e[r].length;
        t += n + 4;
      }
    return (t > 65535 && At(9), t);
  },
  zi = function (e, t, r) {
    return Math.max(e, t, r) > 4294967295 ? (r < 0 ? 20 : 28) : 0;
  },
  ds = function (e, t, r, n, a, i, s, l) {
    var c = n.length,
      d = l && l.length,
      f = r.extra,
      v = r.size;
    (f && f[1] && At(9),
      yt(e, t, s >= 0 ? 33639248 : 67324752),
      (t += 4),
      s >= 0 && ((e[t++] = 20), (e[t++] = r.os)),
      (e[t] = 20),
      (t += 2),
      (e[t++] = (r.flag << 1) | (i < 0 && 8)),
      (e[t++] = a && 8),
      (e[t++] = r.compression),
      (e[t++] = r.compression >> 8));
    var p = new Date(r.mtime == null ? Date.now() : r.mtime),
      m = p.getFullYear() - 1980;
    if (
      ((m < 0 || m > 119) && At(10),
      yt(
        e,
        t,
        (m << 25) |
          ((p.getMonth() + 1) << 21) |
          (p.getDate() << 16) |
          (p.getHours() << 11) |
          (p.getMinutes() << 5) |
          (p.getSeconds() >> 1)
      ),
      (t += 4),
      i >= 0)
    ) {
      var x = zi(v, i, s);
      if (x) {
        var D = new ft(x - 4);
        ((f = Io(f || {}, { 1: D })),
          Pr(D, 0, v),
          Pr(D, 8, i),
          s >= 0 && (Pr(D, 16, s), (s = 4294967295)),
          (v = i = 4294967295));
      }
      (yt(e, t, r.crc), yt(e, t + 4, i), yt(e, t + 8, v));
    }
    (yt(e, t + 12, c),
      yt(e, t + 14, cc(f)),
      (t += 16),
      s >= 0 && (yt(e, t, d), yt(e, t + 6, r.attrs), yt(e, t + 10, s), (t += 14)),
      e.set(n, t),
      (t += c));
    for (var _ in f) {
      var I = f[_],
        $ = I.length;
      (yt(e, t, +_), yt(e, t + 2, $), e.set(I, t + 4), (t += 4 + $));
    }
    return (d && (e.set(l, t), (t += d)), t);
  },
  Mp = function (e, t) {
    return e > 65535 || t > 4294967295 ? 98 : 22;
  },
  Ep = function (e, t, r, n, a, i) {
    ((n > 65535 || i > 4294967295) &&
      (yt(e, t, 101075792),
      (e[t + 4] = 44),
      (e[t + 12] = e[t + 14] = 45),
      Pr(e, t + 24, n),
      Pr(e, t + 32, n),
      Pr(e, t + 40, a),
      Pr(e, t + 48, i),
      yt(e, t + 56, 117853008),
      Pr(e, t + 64, t + r),
      (e[t + 72] = 1),
      (n = 65535),
      (a = i = 4294967295),
      (t += 76)),
      yt(e, t, 101010256),
      yt(e, t + 8, n),
      yt(e, t + 10, n),
      yt(e, t + 12, a),
      yt(e, t + 16, i));
  };
function fs(e, t) {
  t || (t = {});
  var r = Object.create(null),
    n = [];
  lc(e, '', r, t);
  var a = 0,
    i = 0;
  for (var s in r) {
    var l = r[s],
      c = l[0],
      d = l[1],
      f = d.level == 0 ? 0 : 8,
      v = vr(s),
      p = v.length,
      m = d.comment,
      x = m && vr(m),
      D = x ? x.length : 0,
      _ = cc(d.extra);
    (p > 65535 && At(11), D > 65535 && At(15));
    var I = f ? _p(c, d) : c,
      $ = I.length,
      E = mp();
    (E.p(c),
      n.push(
        Io(d, {
          size: c.length,
          crc: E.d(),
          c: I,
          f: v,
          m: x,
          u: p != s.length || (x && m.length != D),
          o: a,
          compression: f
        })
      ));
    var H = 30 + p + _ + zi(c.length, $, -1) + $;
    ((i += H + 46 + p + _ + zi(c.length, $, a) + D), (a += H));
  }
  for (var P = new ft(i + Mp(n.length, a)), Y = a, y = i - a, k = 0; k < n.length; ++k) {
    var v = n[k];
    (P.set(v.c, ds(P, v.o, v, v.f, v.u, v.c.length, -1)), (a = ds(P, a, v, v.f, v.u, v.c.length, v.o, v.m)));
  }
  return (Ep(P, a, 0, n.length, y, Y), P);
}
function Tp(e, t) {
  for (var r = Object.create(null), n = e.length, a = n - 22; Yt(e, a) != 101010256; --a)
    (a < 0 || n - a > 65558) && At(13);
  var i = hr(e, a + 8),
    s = Yt(e, a + 16);
  if (Yt(e, a - 20) == 117853008) {
    var l = Ln(e, a - 12);
    Yt(e, l) == 101075792 && ((i = Yt(e, l + 32)), (s = Ln(e, l + 48)));
  }
  if (!i) return r;
  for (var c = t, d = 0; d < i; ++d) {
    var f = Ip(e, s, c),
      v = f[0];
    f[1];
    var p = f[2],
      m = f[3],
      x = f[4],
      D = f[5];
    f[6];
    var _ = f[7],
      I = Sp(e, _);
    ((s = D),
      (s > n || I + p > n || (v == 8 && m > p * 1032)) && At(13),
      v
        ? v == 8
          ? (r[x] = bp(e.subarray(I, I + p), { out: new ft(m) }))
          : At(14, 'unknown compression type ' + v)
        : (r[x] = ta(e, I, I + p)));
  }
  return r;
}
const Qa = 1,
  uc = 6e5,
  Dp = 16,
  dc = 12;
async function Ao(e, t) {
  const r = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(e)), 'PBKDF2', !1, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: t, iterations: uc },
    r,
    { name: 'AES-GCM', length: 256 },
    !1,
    ['encrypt', 'decrypt']
  );
}
function fc(e, t, r = Qa) {
  return new TextEncoder().encode(Gn({ workspaceId: String(e), operationId: String(t), kdfVersion: Number(r) }));
}
async function $p(e, t, r, n, a, i) {
  const s = crypto.getRandomValues(new Uint8Array(dc)),
    l = fc(t, r),
    c = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: s, additionalData: l },
      e,
      new TextEncoder().encode(String(n))
    );
  return {
    operationId: String(r),
    workspaceId: String(t),
    kdfVersion: Qa,
    createdAtMs: Number(i),
    iv: Qr(s),
    payload: Qr(new Uint8Array(c))
  };
}
async function Cp(e, t) {
  const r = fn(t.iv),
    n = fc(t.workspaceId, t.operationId, t.kdfVersion),
    a = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r, additionalData: n }, e, fn(t.payload));
  return new TextDecoder().decode(a);
}
function Qr(e) {
  let t = '';
  for (const r of e) t += String.fromCharCode(r);
  return btoa(t);
}
function fn(e) {
  const t = atob(e),
    r = new Uint8Array(t.length);
  for (let n = 0; n < t.length; n++) r[n] = t.charCodeAt(n);
  return r;
}
function Np({ endpoint: e, workspaceId: t, salt: r, kdfVersion: n = Qa }) {
  return {
    format: 'time-ledger-sync-handoff',
    version: 1,
    endpoint: String(e),
    workspaceId: String(t),
    kdf: { name: 'PBKDF2-SHA-256', iterations: uc, salt: Qr(r), kdfVersion: Number(n) }
  };
}
const vc = 1,
  Rp = new Set([
    'manifest.json',
    'workspace.json',
    'entries.csv',
    'invoices.json',
    'audit-chain.json',
    'calendar.ics',
    'encrypted.bin'
  ]);
class Lt extends Error {
  constructor(t, r = 'invalid') {
    (super(t), (this.name = 'BackupError'), (this.code = r));
  }
}
async function pc(e) {
  const t = await crypto.subtle.digest('SHA-256', e);
  return [...new Uint8Array(t)].map((r) => r.toString(16).padStart(2, '0')).join('');
}
async function Pp(e, { passphrase: t = null } = {}) {
  const r = (e.entries ?? []).filter((m) => m.kind === 'entry'),
    n = So(
      r.map((m) => [
        new Date(m.startUtcSec * 1e3).toISOString(),
        new Date(m.endUtcSec * 1e3).toISOString(),
        m.description ?? '',
        m.clientId ?? '',
        m.projectId ?? '',
        (m.tags ?? []).join(';'),
        m.billable ? 'yes' : 'no'
      ]),
      ['start', 'end', 'description', 'clientId', 'projectId', 'tags', 'billable']
    ),
    a = (e.invoices ?? []).filter((m) => m.kind === 'invoice'),
    i = (e.invoices ?? []).filter((m) => m.kind === 'audit').sort((m, x) => m.sequence - x.sequence),
    s = rc(
      r.map((m) => ({
        id: m.id,
        startSec: m.startUtcSec,
        endSec: m.endUtcSec,
        description: m.description ?? '',
        dtstampSec: m.startUtcSec
      }))
    ),
    l = JSON.stringify(e, null, 2),
    c = JSON.stringify(a, null, 2),
    d = JSON.stringify(i, null, 2),
    f = {
      'workspace.json': vr(l),
      'entries.csv': vr(n),
      'invoices.json': vr(c),
      'audit-chain.json': vr(d),
      'calendar.ics': vr(s)
    },
    v = {};
  for (const [m, x] of Object.entries(f)) v[m] = await pc(x);
  const p = { format: 'time-ledger-backup', schemaVersion: vc, createdAtMs: Date.now(), encrypted: !!t, files: v };
  if (t) {
    const m = crypto.getRandomValues(new Uint8Array(Dp)),
      x = await Ao(t, m),
      D = JSON.stringify(Object.fromEntries(Object.entries(f).map(([H, P]) => [H, Qr(P)]))),
      _ = crypto.getRandomValues(new Uint8Array(dc)),
      I = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: _ }, x, new TextEncoder().encode(D)),
      $ = { kdfVersion: Qa, salt: Qr(m), iv: Qr(_), ciphertext: Qr(new Uint8Array(I)) },
      E = vr(JSON.stringify($));
    return fs({ 'manifest.json': vr(JSON.stringify(p, null, 2)), 'encrypted.bin': E }, { level: 6 });
  }
  return fs({ 'manifest.json': vr(JSON.stringify(p, null, 2)), ...f }, { level: 6 });
}
function Op(e) {
  return typeof e != 'string' || e.length === 0 || e.includes('\\') || e.startsWith('/') || e.split('/').includes('..')
    ? !1
    : Rp.has(e);
}
async function vs(e, t = null) {
  let r;
  try {
    r = Tp(e);
  } catch (c) {
    throw new Lt(`not a readable ZIP: ${c?.message ?? c}`, 'zip');
  }
  for (const c of Object.keys(r)) if (!Op(c)) throw new Lt(`unsafe or unexpected entry in backup: ${c}`, 'path');
  const n = r['manifest.json'];
  if (!n) throw new Lt('manifest.json missing', 'manifest');
  const a = JSON.parse(dn(n));
  if (a.format !== 'time-ledger-backup') throw new Lt('unknown backup format', 'manifest');
  if (a.schemaVersion !== vc) throw new Lt(`unsupported schema version ${a.schemaVersion}`, 'manifest');
  if (a.encrypted) {
    if (!t) throw new Lt('backup is encrypted — passphrase required', 'passphrase');
    const c = r['encrypted.bin'];
    if (!c) throw new Lt('encrypted.bin missing', 'manifest');
    const d = JSON.parse(dn(c)),
      f = await Ao(t, fn(d.salt));
    let v;
    try {
      const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fn(d.iv) }, f, fn(d.ciphertext));
      v = JSON.parse(new TextDecoder().decode(p));
    } catch {
      throw new Lt('wrong passphrase — the backup is unrecoverable without it', 'passphrase');
    }
    for (const [p, m] of Object.entries(v)) r[p] = fn(m);
    delete r['encrypted.bin'];
  }
  for (const [c, d] of Object.entries(a.files ?? {})) {
    const f = r[c];
    if (!f) throw new Lt(`missing file ${c}`, 'digest');
    if ((await pc(f)) !== d) throw new Lt(`digest mismatch for ${c}`, 'digest');
  }
  const i = JSON.parse(dn(r['workspace.json'])),
    s = JSON.parse(dn(r['audit-chain.json'] ?? '[]')),
    l = await zl(s);
  if (!l.valid) throw new Lt(`invoice hash chain is broken at record ${l.brokenAtIndex} — restore refused`, 'chain');
  return {
    manifest: a,
    dump: i,
    chain: s,
    counts: {
      entries: (i.entries ?? []).filter((c) => c.kind === 'entry').length,
      directory: (i.directory ?? []).length,
      invoices: (i.invoices ?? []).filter((c) => c.kind === 'invoice').length
    }
  };
}
async function Bp(e, t, r) {
  const { withTransaction: n, txOps: a, STORE_NAMES: i } = r;
  try {
    return (
      await n(i, 'readwrite', async (s) => {
        for (const l of i) {
          const c = a(s, l);
          t === 'replace' && (await c.clear());
          for (const d of e[l] ?? []) await c.put(d);
        }
      }),
      { ok: !0 }
    );
  } catch (s) {
    throw s?.name === 'QuotaExceededError' || String(s?.message ?? '').includes('quota')
      ? new Lt('storage quota exceeded — workspace unchanged (transaction rolled back)', 'quota')
      : s;
  }
}
var Up = U('<li> </li>'),
  jp = U('<ul class="tiny"></ul>'),
  Lp = U('<div class="tiny warn" style="color: var(--warn)"> </div>'),
  Fp = U(
    '<div class="panel clean"><strong>Preview:</strong> <!> <!> <div class="row" style="margin-top: 0.5rem"><button class="primary"> </button> <button class="ghost">Cancel</button></div></div>'
  ),
  Hp = U(
    '<div class="sim-banner" style="color: var(--danger); border-color: var(--danger)">A lost passphrase makes this backup unrecoverable. The app cannot recover it.</div>'
  ),
  qp = U(
    '<div class="panel clean"><strong>Restore preview:</strong> <div class="row" style="margin-top: 0.5rem"><label class="row tiny" style="gap: 0.3em"><input type="radio"/> Merge (overwrite matching ids)</label> <label class="row tiny" style="gap: 0.3em"><input type="radio"/> Replace workspace</label> <button class="primary">Apply restore</button></div></div>'
  ),
  Vp =
    U(`<div class="col" style="gap: 0.9rem"><div class="panel"><h3>Export</h3> <div class="row"><button class="primary">Entries CSV</button> <button>Workspace JSON</button> <button>Calendar ICS</button></div> <p class="tiny muted">CSV is RFC 4180 with injection protection: text cells beginning with =, +, -, @, tab or CR are prefixed
      with a single quote (this affects literal negative numbers too). ICS is RFC 5545 with 75-octet folding.
      Invoices export CSV/JSON and a printable HTML view from the Invoices screen. No XLSX, ODS or
      app-generated PDF — invoices are printed or saved as PDF through the browser or system print dialog.
      No import from or export to other time-tracking, accounting or payroll products in version 1.0.0.</p></div> <div class="panel"><h3>Import CSV time entries</h3> <input type="file" accept=".csv,text/csv" aria-label="Import CSV"/> <p class="tiny muted">Columns: start, end (ISO 8601 with explicit offset), description, client, project, tags, billable. 10 MB limit. Overlaps are reported, not rejected.</p> <!></div> <div class="panel"><h3>Backup ZIP</h3> <div class="grid-2"><div><label for="bk-p">Passphrase (optional — encryption uses AES-256-GCM + PBKDF2)</label> <input id="bk-p" type="password"/></div> <div><label for="bk-p2">Confirm passphrase</label> <input id="bk-p2" type="password"/></div></div> <!> <button class="primary">Create backup ZIP</button> <p class="tiny muted">Contents: workspace JSON, entries CSV, invoices JSON, audit hash chain, ICS calendar, and a manifest with
      real SHA-256 digests for every file plus a schema version.</p></div> <div class="panel"><h3>Restore backup</h3> <input type="file" accept=".zip" aria-label="Restore ZIP"/> <div class="row" style="margin-top: 0.5rem"><input type="password" placeholder="Passphrase (if encrypted)" aria-label="Restore passphrase"/> <button>Verify & preview</button></div> <!> <p class="tiny muted">Restore rejects absolute paths, "..", backslashes and unexpected entries; verifies every digest and the
      invoice hash chain (a broken chain refuses the restore); and applies atomically in one IndexedDB
      transaction. QuotaExceededError rolls back without corrupting the workspace.</p></div></div>`);
function Wp(e, t) {
  gt(t, !0);
  const r = [];
  let n = O(null),
    a = O(''),
    i = O(''),
    s = O(''),
    l = O(null),
    c = O(null),
    d = O(''),
    f = O('merge');
  async function v() {
    (ca(tp(le.entries), 'time-ledger-entries.csv', 'text/csv'),
      Ne('Entries CSV exported (RFC 4180, injection-protected)', 'success'));
  }
  async function p() {
    const B = await Ri();
    (ca(np(B), 'time-ledger-workspace.json', 'application/json'), Ne('Workspace JSON exported', 'success'));
  }
  function m() {
    (ca(rp(le.entries), 'time-ledger-calendar.ics', 'text/calendar'),
      Ne('Calendar ICS exported (RFC 5545)', 'success'));
  }
  function x(B) {
    const Q = B.target.files?.[0];
    if (!Q) return;
    if (Q.size > Ba) {
      Ne(`Import exceeds the ${Ba / 1024 / 1024} MB limit`, 'warn');
      return;
    }
    const Ie = new FileReader();
    ((Ie.onload = () => {
      w(a, String(Ie.result ?? ''), !0);
      try {
        w(n, ap(o(a)), !0);
      } catch (N) {
        Ne(String(N?.message ?? N), 'warn');
      }
    }),
      Ie.readAsText(Q));
  }
  async function D() {
    if (!o(n)) return;
    let B = 0;
    for (const Q of o(n).rows) {
      let Ie = null,
        N = null;
      (Q.clientName &&
        (Ie =
          le.directory.find((z) => z.kind === 'client' && z.name === Q.clientName && !z.deletedAt)?.id ??
          (await Bi('client', { name: Q.clientName, currency: 'USD' })).id),
        Q.projectName &&
          (N =
            le.directory.find((z) => z.kind === 'project' && z.name === Q.projectName && !z.deletedAt)?.id ??
            (await Bi('project', { name: Q.projectName, clientId: Ie })).id),
        await Ll({
          description: Q.description,
          startUtcSec: Q.startUtcSec,
          endUtcSec: Q.endUtcSec,
          clientId: Ie,
          projectId: N,
          tags: Q.tags,
          billable: Q.billable,
          confirmOver24h: !0
        }),
        (B += 1));
    }
    (await xt(), w(n, null), Ne(`Imported ${B} entries (overlaps were reported, not rejected)`, 'success'));
  }
  async function _() {
    if (o(i) && o(i) !== o(s)) {
      Ne('Passphrases do not match', 'warn');
      return;
    }
    if (!(o(i) && !confirm('WARNING: a lost passphrase makes this backup UNRECOVERABLE. Continue?')))
      try {
        const B = await Ri(),
          Q = await Pp(B, { passphrase: o(i) || null });
        (ca(new Blob([Q], { type: 'application/zip' }), `time-ledger-backup-${Date.now()}.zip`, 'application/zip'),
          Ne(`Backup ZIP created (${Q.length} bytes) with real SHA-256 manifest`, 'success'));
      } catch (B) {
        Ne(String(B?.message ?? B), 'warn');
      }
  }
  function I(B) {
    const Q = B.target.files?.[0];
    Q && (w(c, Q, !0), w(l, null), $());
  }
  async function $() {
    if (o(c))
      try {
        const B = new Uint8Array(await o(c).arrayBuffer());
        (w(l, await vs(B, o(d) || null), !0), Ne('Backup verified — digests and hash chain OK', 'success'));
      } catch (B) {
        (w(l, null), Ne(B instanceof Lt ? B.message : String(B?.message ?? B), 'warn'));
      }
  }
  async function E() {
    if (!(!o(c) || !o(l)) && confirm(`Apply restore in ${o(f).toUpperCase()} mode? This runs in a single transaction.`))
      try {
        const B = new Uint8Array(await o(c).arrayBuffer()),
          Q = await vs(B, o(d) || null);
        (await Bp(Q.dump, o(f), Rd), await xt(), Ne('Restore complete', 'success'), w(l, null), w(c, null));
      } catch (B) {
        Ne(B instanceof Lt ? B.message : String(B?.message ?? B), 'warn');
      }
  }
  var H = Vp(),
    P = h(H),
    Y = u(h(P), 2),
    y = h(Y),
    k = u(y, 2),
    g = u(k, 2),
    b = u(P, 2),
    S = u(h(b), 2),
    T = u(S, 4);
  {
    var G = (B) => {
      var Q = Fp(),
        Ie = u(h(Q)),
        N = u(Ie);
      {
        var q = (xe) => {
          var _e = jp();
          (He(
            _e,
            21,
            () => o(n).errors.slice(0, 8),
            (ue) => ue.row + ue.message,
            (ue, be) => {
              var J = Up(),
                we = M(J);
              (ee(() => A(we, `Row ${o(be).row ?? ''}: ${o(be).message ?? ''}`)), R(ue, J));
            }
          ),
            R(xe, _e));
        };
        ve(N, (xe) => {
          o(n).errors.length > 0 && xe(q);
        });
      }
      var z = u(N, 2);
      {
        var he = (xe) => {
          var _e = Lp(),
            ue = M(_e);
          (ee(
            (be) => A(ue, `Overlapping row pairs: ${be ?? ''}`),
            [
              () =>
                o(n)
                  .overlaps.slice(0, 8)
                  .map((be) => be.join('↔'))
                  .join(', ')
            ]
          ),
            R(xe, _e));
        };
        ve(z, (xe) => {
          o(n).overlaps.length > 0 && xe(he);
        });
      }
      var de = u(z, 2),
        ce = h(de),
        L = M(ce),
        me = u(ce, 2);
      (ee(() => {
        (A(
          Ie,
          ` ${o(n).rows.length ?? ''} valid rows, ${o(n).skipped ?? ''} skipped, ${o(n).errors.length ?? ''} errors,
        ${o(n).overlaps.length ?? ''} overlapping pairs. `
        ),
          A(L, `Import ${o(n).rows.length ?? ''} rows`));
      }),
        F('click', ce, D),
        F('click', me, () => w(n, null)),
        R(B, Q));
    };
    ve(T, (B) => {
      o(n) && B(G);
    });
  }
  var ae = u(b, 2),
    te = u(h(ae), 2),
    W = h(te),
    j = u(h(W), 2),
    re = u(W, 2),
    Z = u(h(re), 2),
    ke = u(te, 2);
  {
    var Ae = (B) => {
      var Q = Hp();
      R(B, Q);
    };
    ve(ke, (B) => {
      o(i) && B(Ae);
    });
  }
  var Re = u(ke, 2),
    ge = u(ae, 2),
    Te = u(h(ge), 2),
    De = u(Te, 2),
    Pe = h(De),
    Ge = u(Pe, 2),
    ze = u(De, 2);
  {
    var pe = (B) => {
      var Q = qp(),
        Ie = u(h(Q)),
        N = u(Ie),
        q = h(N),
        z = h(q);
      z.value = z.__value = 'merge';
      var he = u(q, 2),
        de = h(he);
      de.value = de.__value = 'replace';
      var ce = u(he, 2);
      (ee(() =>
        A(
          Ie,
          ` ${o(l).counts.entries ?? ''} entries, ${o(l).counts.directory ?? ''} directory records,
        ${o(l).counts.invoices ?? ''} invoices. Digests verified. Invoice hash chain verified. `
        )
      ),
        qo(
          r,
          [],
          z,
          () => o(f),
          (L) => w(f, L)
        ),
        qo(
          r,
          [],
          de,
          () => o(f),
          (L) => w(f, L)
        ),
        F('click', ce, E),
        R(B, Q));
    };
    ve(ze, (B) => {
      o(l) && B(pe);
    });
  }
  (F('click', y, v),
    F('click', k, p),
    F('click', g, m),
    F('change', S, x),
    Le(
      j,
      () => o(i),
      (B) => w(i, B)
    ),
    Le(
      Z,
      () => o(s),
      (B) => w(s, B)
    ),
    F('click', Re, _),
    F('change', Te, I),
    Le(
      Pe,
      () => o(d),
      (B) => w(d, B)
    ),
    F('click', Ge, $),
    R(e, H),
    _t());
}
Dt(['click', 'change']);
const Kp = 2e3,
  ua = 900 * 1e3;
function gi(e, t = null, r = Math.random) {
  const n = Math.max(1, Math.floor(Number(e)));
  let a = Kp * Math.pow(2, n - 1);
  a > ua && (a = ua);
  let s = a * (0.5 + 0.5 * r());
  return (t != null && Number.isFinite(Number(t)) && (s = Math.max(0, Number(t))), s > ua && (s = ua), Math.round(s));
}
function Gp(e) {
  if (e == null || e === '') return null;
  const t = String(e).trim();
  return /^\d+$/.test(t) ? Number(t) * 1e3 : null;
}
const ps = 256 * 1024,
  hs = 500,
  _i = 100,
  zp = 500,
  Yp = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
  Jp = /^[a-f0-9-]{36}$/;
function Xp(e) {
  return typeof e == 'string' && Jp.test(e);
}
function Qp(e) {
  return typeof e == 'string' && Yp.test(e);
}
function Zp(e) {
  return e === null || typeof e != 'object'
    ? { valid: !1, error: 'operation must be an object' }
    : Qp(e.operationId)
      ? typeof e.payload != 'string'
        ? { valid: !1, error: 'payload must be a string' }
        : !Number.isInteger(e.kdfVersion) || e.kdfVersion < 1
          ? { valid: !1, error: 'kdfVersion must be an integer >= 1' }
          : !Number.isInteger(e.createdAtMs) || e.createdAtMs < 0
            ? { valid: !1, error: 'createdAtMs must be an integer >= 0' }
            : new TextEncoder().encode(JSON.stringify(e)).length > ps
              ? { valid: !1, error: `operation exceeds ${ps} bytes` }
              : { valid: !0, error: null }
      : { valid: !1, error: 'operationId must be a lowercase UUID' };
}
function eh(e, t) {
  if (!Xp(e)) return { valid: !1, error: 'workspaceId must match ^[a-f0-9-]{36}$', operations: [] };
  if (t === null || typeof t != 'object' || !Array.isArray(t.operations))
    return { valid: !1, error: 'body must contain an operations array', operations: [] };
  const r = t.operations;
  if (r.length > hs) return { valid: !1, error: `batch exceeds ${hs} operations`, operations: [] };
  for (const n of r) {
    const a = Zp(n);
    if (!a.valid) return { valid: !1, error: a.error, operations: [] };
  }
  return { valid: !0, error: null, operations: r };
}
function th(e) {
  if (e == null || e === '') return _i;
  const t = hc(e);
  return t === null || t < 1 ? _i : Math.min(t, zp);
}
function rh(e) {
  if (e == null || e === '') return 0;
  const t = hc(e);
  return t === null || t < 0 ? 0 : t;
}
function hc(e) {
  if (typeof e == 'number') return Number.isInteger(e) ? e : null;
  const t = String(e).trim();
  return /^[+-]?\d+$/.test(t) ? Number(t) : null;
}
class Yn extends Error {
  constructor(t) {
    (super(t), (this.name = 'SyncConfigError'));
  }
}
const nh = /^(http:\/\/)(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i;
function mc(e) {
  const t = String(e ?? '').trim();
  if (!t) throw new Yn('endpoint is required');
  if (nh.test(t)) return t;
  if (!/^https:\/\//i.test(t)) throw new Yn('endpoint must use https:// (loopback http:// is allowed for development)');
  return t;
}
class ah {
  constructor() {
    ((this.enabled = !1),
      (this.endpoint = null),
      (this.workspaceId = null),
      (this.passphrase = null),
      (this.token = null),
      (this.rememberToken = !1),
      (this.key = null),
      (this.lastResult = 'not configured'),
      (this.lastAttemptAt = null),
      (this.consecutiveFailures = 0),
      (this.nextAttemptAt = 0),
      (this.salt = null));
  }
  async configure({ endpoint: t, workspaceId: r, passphrase: n, token: a, rememberToken: i = !1 }) {
    return (
      (this.endpoint = mc(t)),
      (this.workspaceId = String(r ?? '')),
      (this.passphrase = String(n ?? '')),
      (this.token = String(a ?? '')),
      (this.rememberToken = !!i),
      (this.salt = crypto.getRandomValues(new Uint8Array(16))),
      (this.key = await Ao(this.passphrase, this.salt)),
      (this.lastResult = 'configured (not yet run)'),
      this.handoff()
    );
  }
  handoff() {
    return Np({ endpoint: this.endpoint, workspaceId: this.workspaceId, salt: this.salt ?? new Uint8Array(16) });
  }
  enable() {
    if (!this.endpoint) throw new Yn('configure sync first');
    this.enabled = !0;
  }
  disable() {
    ((this.enabled = !1), (this.lastResult = 'disabled'));
  }
}
async function ih(e, t = fetch) {
  if (!e.enabled) return { ok: !1, reason: 'sync is not enabled', sent: 0, results: [] };
  const r = await tt(['vaultState'], 'readonly', (d) => We(d, 'vaultState').getAllByIndex('kind', 'queue'));
  if (r.length === 0) return { ok: !0, sent: 0, results: [], confirmation: 'nothing queued' };
  if (Date.now() < e.nextAttemptAt) return { ok: !1, reason: 'backing off', sent: 0, retryAtMs: e.nextAttemptAt };
  const n = [];
  for (const d of r) {
    const f = await $p(
      e.key,
      e.workspaceId,
      d.operationId,
      JSON.stringify(d.payload),
      void 0,
      d.createdAtMs ?? Date.now()
    );
    n.push(f);
  }
  const a = eh(e.workspaceId, { operations: n });
  if (!a.valid) return { ok: !1, reason: a.error, sent: 0 };
  e.lastAttemptAt = Date.now();
  let i;
  try {
    i = await t(`${e.endpoint.replace(/\/$/, '')}/v1/workspaces/${e.workspaceId}/operations`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${e.token ?? ''}` },
      body: JSON.stringify({ operations: n })
    });
  } catch (d) {
    return (
      (e.consecutiveFailures += 1),
      (e.nextAttemptAt = Date.now() + gi(e.consecutiveFailures, null)),
      (e.lastResult = `network error: ${d?.message ?? d}`),
      { ok: !1, reason: e.lastResult, sent: 0, retryAtMs: e.nextAttemptAt }
    );
  }
  if (i.status === 401 || i.status === 403)
    return (
      (e.consecutiveFailures += 1),
      (e.nextAttemptAt = Date.now() + gi(e.consecutiveFailures, null)),
      (e.lastResult = `authentication failed (${i.status})`),
      { ok: !1, reason: e.lastResult, sent: 0 }
    );
  if (!i.ok) {
    e.consecutiveFailures += 1;
    const d = Gp(i.headers?.get?.('retry-after'));
    return (
      (e.nextAttemptAt = Date.now() + gi(e.consecutiveFailures, d)),
      (e.lastResult = `server error (${i.status})`),
      { ok: !1, reason: e.lastResult, sent: 0, retryAtMs: e.nextAttemptAt }
    );
  }
  let s;
  try {
    s = await i.json();
  } catch {
    return ((e.lastResult = 'server returned no confirmation body'), { ok: !1, reason: e.lastResult, sent: 0 });
  }
  const l = s?.results ?? [],
    c = l.filter((d) => d.status === 'stored' || d.status === 'duplicate');
  return c.length !== n.length
    ? ((e.lastResult = 'incomplete confirmation from server'),
      { ok: !1, reason: e.lastResult, sent: c.length, results: l })
    : (await tt(['vaultState'], 'readwrite', async (d) => {
        const f = We(d, 'vaultState');
        for (const v of r) await f.delete(v.id);
      }),
      (e.consecutiveFailures = 0),
      (e.nextAttemptAt = 0),
      (e.lastResult = `confirmed: ${c.length} operation(s) at ${new Date().toISOString()}`),
      { ok: !0, sent: c.length, results: l, confirmation: e.lastResult });
}
async function oh(e, t = 0, r = 100, n = fetch) {
  if (!e.enabled) return { ok: !1, reason: 'sync is not enabled', operations: [] };
  const a = `${e.endpoint.replace(/\/$/, '')}/v1/workspaces/${e.workspaceId}/operations?after=${rh(t)}&limit=${th(r)}`,
    i = await n(a, { headers: { authorization: `Bearer ${e.token ?? ''}` } });
  if (!i.ok) return ((e.lastResult = `pull failed (${i.status})`), { ok: !1, reason: e.lastResult, operations: [] });
  const s = await i.json(),
    l = [];
  for (const c of s.operations ?? [])
    try {
      const d = await Cp(e.key, c.envelope);
      l.push({ sequence: c.sequence, operationId: c.operationId, payload: JSON.parse(d) });
    } catch {
      l.push({ sequence: c.sequence, operationId: c.operationId, payload: null, decryptError: !0 });
    }
  return { ok: !0, operations: l, nextCursor: s.nextCursor ?? t };
}
function sh(e, t) {
  return e.lamport !== t.lamport
    ? e.lamport - t.lamport
    : e.deviceId === t.deviceId
      ? 0
      : e.deviceId < t.deviceId
        ? -1
        : 1;
}
function ya(e, t) {
  return e == null ? t : t == null || sh(e, t) >= 0 ? e : t;
}
function lh(e, t, r) {
  return { adds: { ...e.adds, [r]: t }, removes: [...e.removes] };
}
function ch(e, t) {
  const r = new Set(e.removes);
  for (const [n, a] of Object.entries(e.adds)) a === t && r.add(n);
  return { adds: { ...e.adds }, removes: [...r] };
}
function Yi(e) {
  const t = new Set(e.removes),
    r = new Set();
  for (const [n, a] of Object.entries(e.adds)) t.has(n) || r.add(a);
  return [...r].sort();
}
function uh(e, t) {
  const r = { ...e.adds, ...t.adds },
    n = new Set([...e.removes, ...t.removes]);
  return { adds: r, removes: [...n] };
}
function dh() {
  return { adds: {}, removes: [] };
}
function fh() {
  return {
    description: null,
    startUtcSec: null,
    endUtcSec: null,
    utcOffsetMinutes: null,
    projectId: null,
    clientId: null,
    billable: null,
    notes: null,
    tags: dh(),
    tombstone: null
  };
}
function zr(e, t) {
  const r = { ...e, tags: { adds: { ...e.tags.adds }, removes: [...e.tags.removes] } };
  switch (t.kind) {
    case 'scalar': {
      const n = { value: t.value, lamport: t.lamport, deviceId: t.deviceId };
      r[t.field] = ya(r[t.field], n);
      break;
    }
    case 'tag-add': {
      r.tags = lh(r.tags, t.tag, t.addId);
      break;
    }
    case 'tag-remove': {
      r.tags = ch(r.tags, t.tag);
      break;
    }
    case 'delete': {
      r.tombstone = ya(r.tombstone, { value: !0, lamport: t.lamport, deviceId: t.deviceId });
      break;
    }
    case 'restore': {
      r.tombstone = ya(r.tombstone, { value: !1, lamport: t.lamport, deviceId: t.deviceId });
      break;
    }
    default:
      throw new Error(`unknown entry op kind: ${t.kind}`);
  }
  return r;
}
function da(e, t) {
  const r = {};
  for (const n of [
    'description',
    'startUtcSec',
    'endUtcSec',
    'utcOffsetMinutes',
    'projectId',
    'clientId',
    'billable',
    'notes',
    'tombstone'
  ])
    r[n] = ya(e[n] ?? null, t[n] ?? null);
  return ((r.tags = uh(e.tags, t.tags)), r);
}
function fa(e) {
  const t = (i) => (i ? i.value : null),
    r = {
      description: t(e.description),
      startUtcSec: t(e.startUtcSec),
      endUtcSec: t(e.endUtcSec),
      utcOffsetMinutes: t(e.utcOffsetMinutes),
      projectId: t(e.projectId),
      clientId: t(e.clientId),
      billable: t(e.billable),
      notes: t(e.notes)
    },
    n = t(e.tombstone) === !0,
    a = r.startUtcSec !== null && r.endUtcSec !== null && Number(r.endUtcSec) <= Number(r.startUtcSec);
  return { fields: r, tags: Yi(e.tags), deleted: n, invalid: a };
}
var vh = U('<button class="primary">Enable sync</button>'),
  ph = U(
    '<button class="danger">Disable sync</button> <button class="primary">Push queued operations</button> <button>Pull after cursor 0</button>',
    1
  ),
  hh = U(
    '<details><summary class="tiny">Sync handoff JSON (endpoint, workspaceId, KDF salt and version — never the passphrase or token)</summary> <pre class="log-list"> </pre></details>'
  ),
  ms = U('<div class="badge restricted">invalid interval</div>'),
  gs = U('<div class="tiny mono"> </div> <div class="tiny mono"> </div> <div class="tiny mono"> </div> <!>', 1),
  mh =
    U(`<div class="col" style="gap: 0.9rem"><div class="panel"><h3>Sync status</h3> <p><strong>Invoices are device-local in version 1.0.0.</strong> Use one billing device, or export invoices as
      files to move them. The active timer, invoice numbering sequences, the invoice hash chain and the
      invoiceId link on entries never sync. Sync is optional and <strong>off by default</strong> — the app makes
      zero network requests until you explicitly configure and enable it. No preset provider, URL, account or
      token exists.</p> <div class="grid-2"><div><label for="sy-e">Relay endpoint (https:// required; loopback http:// allowed)</label> <input id="sy-e" type="text" placeholder="https://relay.example.com"/></div> <div><label for="sy-w">Workspace ID (lowercase UUID)</label> <input id="sy-w" type="text" placeholder="0f1e2d3c-…"/></div> <div><label for="sy-p">Encryption passphrase (never sent to the server)</label> <input id="sy-p" type="password"/></div> <div><label for="sy-t">Bearer token (memory by default)</label> <input id="sy-t" type="password"/></div></div> <label class="row tiny" style="gap: 0.35em; margin-top: 0.5rem"><input type="checkbox"/> Remember token on this device (stored in the browser profile's IndexedDB vault, NOT encrypted at rest
      by the app — anyone with access to this profile can read it)</label> <div class="row" style="margin-top: 0.6rem"><button>Configure</button> <!></div> <p class="tiny muted"> </p> <!></div> <div class="panel"><h3>Two-replica merge lab <span class="badge sim">SIMULATOR ACTIVE</span></h3> <p class="tiny muted">Two in-memory replicas running the real CRDT engine. This lab never touches the real vault and never
      claims a server connection.</p> <div class="row"><select aria-label="Scenario"><option>Concurrent edits to the same entry</option><option>Concurrent tag add and remove</option><option>Merge producing an invalid interval</option></select> <button>Run scenario</button> <button class="primary">Merge (A ← B)</button> <button>Merge (B ← A)</button> <button class="ghost">Reset</button></div> <div class="grid-2" style="margin-top: 0.7rem"><div class="panel clean"><strong>Replica A</strong> <!></div> <div class="panel clean"><strong>Replica B</strong> <!></div></div> <div class="log-list"> </div></div></div>`);
function gh(e, t) {
  gt(t, !0);
  let r = O(''),
    n = O(''),
    a = O(''),
    i = O(''),
    s = O(!1),
    l = O(!1),
    c = O('not configured'),
    d = O(null);
  const f = new ah();
  async function v() {
    try {
      mc(o(r));
      const X = await f.configure({
        endpoint: o(r),
        workspaceId: o(n),
        passphrase: o(a),
        token: o(i),
        rememberToken: o(s)
      });
      (w(d, JSON.stringify(X, null, 2), !0),
        w(c, f.lastResult, !0),
        Ne('Sync configured. It stays OFF until you enable it.', 'success'));
    } catch (X) {
      Ne(X instanceof Yn ? X.message : String(X?.message ?? X), 'warn');
    }
  }
  function p() {
    try {
      if (!o(r)) throw new Yn('configure sync first');
      if (
        o(s) &&
        !confirm(
          'The bearer token will be stored in this browser profile (IndexedDB vaultState). It is NOT encrypted at rest by the app. Continue?'
        )
      )
        return;
      (f.enable(), w(l, !0), w(c, f.lastResult, !0));
    } catch (X) {
      Ne(String(X?.message ?? X), 'warn');
    }
  }
  function m() {
    (f.disable(), w(l, !1), w(c, f.lastResult, !0));
  }
  async function x() {
    const X = await ih(f);
    (w(c, f.lastResult, !0),
      Ne(X.ok ? `Synced ${X.sent} operation(s)` : `Not synced: ${X.reason}`, X.ok ? 'success' : 'warn'),
      await xt());
  }
  async function D() {
    const X = await oh(f, 0, 100);
    Ne(X.ok ? `Pulled ${X.operations.length} operation(s)` : `Pull failed: ${X.reason}`, X.ok ? 'success' : 'warn');
  }
  let _ = O(null),
    I = O(null),
    $ = O(st([])),
    E = O('concurrent-edit');
  function H() {
    const X = fh(),
      Ee = zr(X, { kind: 'scalar', field: 'description', value: 'Base entry', lamport: 1, deviceId: 'A' });
    (w(_, structuredClone(Ee), !0),
      w(I, structuredClone(Ee), !0),
      w($, ['Replicas reset from a shared base (Lamport 1).'], !0));
  }
  H();
  function P() {
    o(E) === 'concurrent-edit'
      ? (w(_, zr(o(_), { kind: 'scalar', field: 'description', value: 'Edited on A', lamport: 2, deviceId: 'A' }), !0),
        w(I, zr(o(I), { kind: 'scalar', field: 'description', value: 'Edited on B', lamport: 2, deviceId: 'B' }), !0),
        w($, [...o($), 'Both replicas edited description at Lamport 2 (device tie-break decides).'], !0))
      : o(E) === 'tag-add-remove'
        ? (w(_, zr(o(_), { kind: 'tag-add', tag: 'urgent', addId: 'add-1' }), !0),
          w(I, zr(o(I), { kind: 'tag-remove', tag: 'urgent' }), !0),
          w($, [...o($), 'A added tag "urgent" (add-1); B removed it concurrently (OR-set observed-remove).'], !0))
        : o(E) === 'invalid-interval' &&
          (w(_, zr(o(_), { kind: 'scalar', field: 'startUtcSec', value: 5e3, lamport: 3, deviceId: 'A' }), !0),
          w(I, zr(o(I), { kind: 'scalar', field: 'endUtcSec', value: 4e3, lamport: 3, deviceId: 'B' }), !0),
          w($, [...o($), 'Merge will produce end < start — the entry must be flagged invalid, never dropped.'], !0));
  }
  function Y() {
    (w(_, da(o(_), o(I)), !0), w(I, da(o(I), o(_)), !0));
    const X = fa(o(_)),
      Ee = Gn({ fields: X.fields, tags: X.tags, deleted: X.deleted, invalid: X.invalid }),
      se = fa(o(I)),
      Me = Gn({ fields: se.fields, tags: se.tags, deleted: se.deleted, invalid: se.invalid });
    w(
      $,
      [
        ...o($),
        `Merged in one direction. Canonical hash A: ${Ee.slice(0, 24)}… — identical: ${Ee === Me}${X.invalid ? ' — INVALID INTERVAL FLAGGED' : ''}`
      ],
      !0
    );
  }
  function y() {
    (w(I, da(o(I), o(_)), !0),
      w(_, da(o(_), o(I)), !0),
      w(
        $,
        [...o($), 'Merged in the reverse order — result must be identical (commutative, associative, idempotent).'],
        !0
      ));
  }
  const k = $e(() => (o(_) ? fa(o(_)) : null)),
    g = $e(() => (o(I) ? fa(o(I)) : null));
  var b = mh(),
    S = h(b),
    T = u(h(S), 4),
    G = h(T),
    ae = u(h(G), 2),
    te = u(G, 2),
    W = u(h(te), 2),
    j = u(te, 2),
    re = u(h(j), 2),
    Z = u(j, 2),
    ke = u(h(Z), 2),
    Ae = u(T, 2),
    Re = h(Ae),
    ge = u(Ae, 2),
    Te = h(ge),
    De = u(Te, 2);
  {
    var Pe = (X) => {
        var Ee = vh();
        (F('click', Ee, p), R(X, Ee));
      },
      Ge = (X) => {
        var Ee = ph(),
          se = Tt(Ee),
          Me = u(se, 2),
          ne = u(Me, 2);
        (F('click', se, m), F('click', Me, x), F('click', ne, D), R(X, Ee));
      };
    ve(De, (X) => {
      o(l) ? X(Ge, -1) : X(Pe);
    });
  }
  var ze = u(ge, 2),
    pe = M(ze),
    B = u(ze, 2);
  {
    var Q = (X) => {
      var Ee = hh(),
        se = u(h(Ee), 2),
        Me = M(se, !0);
      (ee(() => A(Me, o(d))), R(X, Ee));
    };
    ve(B, (X) => {
      o(d) && X(Q);
    });
  }
  var Ie = u(S, 2),
    N = u(h(Ie), 4),
    q = h(N),
    z = h(q);
  z.value = z.__value = 'concurrent-edit';
  var he = u(z);
  he.value = he.__value = 'tag-add-remove';
  var de = u(he);
  ((de.value = de.__value = 'invalid-interval'), Mt(q));
  var ce = u(q, 2),
    L = u(ce, 2),
    me = u(L, 2),
    xe = u(me, 2),
    _e = u(N, 2),
    ue = h(_e),
    be = u(h(ue), 2);
  {
    var J = (X) => {
      var Ee = gs(),
        se = Tt(Ee),
        Me = M(se),
        ne = u(se, 2),
        K = M(ne),
        ie = u(ne, 2),
        je = M(ie),
        Ue = u(ie, 2);
      {
        var fe = (Se) => {
          var Ce = ms();
          R(Se, Ce);
        };
        ve(Ue, (Se) => {
          o(k).invalid && Se(fe);
        });
      }
      (ee(
        (Se) => {
          (A(Me, `description: ${o(k).fields.description ?? '—' ?? ''}`),
            A(K, `tags: ${Se ?? ''}`),
            A(je, `[${o(k).fields.startUtcSec ?? '?' ?? ''}, ${o(k).fields.endUtcSec ?? '?' ?? ''})`));
        },
        [() => Yi(o(_).tags).join(', ') || '—']
      ),
        R(X, Ee));
    };
    ve(be, (X) => {
      o(k) && X(J);
    });
  }
  var we = u(ue, 2),
    Oe = u(h(we), 2);
  {
    var qe = (X) => {
      var Ee = gs(),
        se = Tt(Ee),
        Me = M(se),
        ne = u(se, 2),
        K = M(ne),
        ie = u(ne, 2),
        je = M(ie),
        Ue = u(ie, 2);
      {
        var fe = (Se) => {
          var Ce = ms();
          R(Se, Ce);
        };
        ve(Ue, (Se) => {
          o(g).invalid && Se(fe);
        });
      }
      (ee(
        (Se) => {
          (A(Me, `description: ${o(g).fields.description ?? '—' ?? ''}`),
            A(K, `tags: ${Se ?? ''}`),
            A(je, `[${o(g).fields.startUtcSec ?? '?' ?? ''}, ${o(g).fields.endUtcSec ?? '?' ?? ''})`));
        },
        [() => Yi(o(I).tags).join(', ') || '—']
      ),
        R(X, Ee));
    };
    ve(Oe, (X) => {
      o(g) && X(qe);
    });
  }
  var Ke = u(_e, 2),
    Ze = M(Ke, !0);
  (ee(
    (X) => {
      (A(
        pe,
        `Status: ${o(c) ?? ''}. Queue depth: ${le.queue.length ?? ''}.
      The server can observe workspaceId, operationId, payload sizes and timing — but never sees entry
      descriptions, clients, rates or amounts (AES-256-GCM; PBKDF2-SHA-256, 600,000 iterations, kdfVersion 1).
      Queued operations are never discarded after authentication, network, decryption or server errors.`
      ),
        A(Ze, X));
    },
    [
      () =>
        o($).join(`
`)
    ]
  ),
    Le(
      ae,
      () => o(r),
      (X) => w(r, X)
    ),
    Le(
      W,
      () => o(n),
      (X) => w(n, X)
    ),
    Le(
      re,
      () => o(a),
      (X) => w(a, X)
    ),
    Le(
      ke,
      () => o(i),
      (X) => w(i, X)
    ),
    _n(
      Re,
      () => o(s),
      (X) => w(s, X)
    ),
    F('click', Te, v),
    Et(
      q,
      () => o(E),
      (X) => w(E, X)
    ),
    F('click', ce, P),
    F('click', L, Y),
    F('click', me, y),
    F('click', xe, H),
    R(e, b),
    _t());
}
Dt(['click']);
var _s = U('<button> </button>'),
  _h = U(
    '<label class="row" style="align-items: flex-start; gap: 0.55em; margin-bottom: 0.55em"><input type="radio"/> <span><strong> </strong><br/> <span class="tiny muted"> </span></span></label>'
  ),
  bh =
    U(`<div class="col" style="gap: 0.9rem"><div class="panel"><h3>Theme</h3> <div class="row"></div> <p class="tiny muted">Darkroom Amber/Red uses a visual red anchor approximating 615–625 nm appearance — not a measured
      display wavelength. Eco-Glass caps decorative underlay and specular rendering at 60 FPS.</p></div> <div class="panel"><h3>Local presentation roles</h3> <!> <p class="tiny muted">All features are free. Switching roles is immediate and never loses work. These are local presentation
      roles — not authentication and not a security boundary.</p></div> <div class="panel"><h3>Assist presets</h3> <div class="row"></div> <p class="tiny muted"> </p></div> <div class="panel"><h3>Motion and appearance</h3> <label for="st-m">Motion intensity (drives real spring stiffness and damping)</label> <input id="st-m" type="range" min="0" max="100"/> <span class="tiny mono"> </span> <br/> <label for="st-s" style="margin-top: 0.55em">Shader intensity (WebGL2 underlay)</label> <input id="st-s" type="range" min="0" max="100"/> <span class="tiny mono"> </span> <br/> <label for="st-t" style="margin-top: 0.55em">Weekly utilization target (0–168 h)</label> <input id="st-t" type="range" min="0" max="168"/> <span class="tiny mono"> </span> <p class="tiny muted"> </p></div> <div class="panel"><h3>Scope — what TIME-LEDGER does not do</h3> <div class="scope-note">TIME-LEDGER does not provide tax advice, tax-compliance verification, payment processing,
      accounting-ledger integration, multi-currency exchange conversion, automatic background tracking,
      operating-system idle detection, two-way calendar sync, or app-generated PDF files. Invoices are printed
      or saved as PDF through the browser or system print dialog. Export/import of other time-tracking,
      accounting or payroll products, XLSX, ODS and app-generated PDF are not included in version 1.0.0.
      There are no subscriptions, paywalls, required accounts, payment processors or default cloud
      connections. Every feature is free.</div></div> <div class="panel"><h3>Help</h3> <p class="tiny"><strong>Start fast:</strong> type a description and press <span class="kbd">Start</span> (or Enter) — under 10
      seconds, no sign-in, no onboarding. <strong>Timer survival:</strong> timers use absolute timestamps and
      survive reloads and sleep. <strong>Search:</strong> <span class="mono">client: project: tag: billable:yes from: to: invoiced: text:</span>. <strong>Shortcuts:</strong> <span class="kbd">Ctrl/Cmd+K</span> command palette, <span class="kbd">Esc</span> close drawers. <strong>Roles and presets</strong> are presentation only.
      The app works in airplane mode after its first load. IndexedDB data is stored by the browser or app
      profile and is not encrypted at rest by the app. The app cannot verify the true time and relies on the
      device clock (see Clock Sanity in Admin).</p> <p class="tiny muted">Clock Sanity: a backward wall-clock jump or a discrepancy greater than 5 seconds between Date.now and
      performance.now is recorded as a diagnostic; entries created after an event carry a "clock changed"
      marker. Focus-session background alerts are not included in 1.0.0.</p></div></div>`);
function yh(e, t) {
  gt(t, !0);
  const r = [
      { id: 'dark-obsidian', name: 'Dark Obsidian' },
      { id: 'daylight-frost', name: 'Daylight Frost' },
      { id: 'darkroom-amber', name: 'Darkroom Amber/Red' },
      { id: 'eco-glass', name: 'Eco-Glass' }
    ],
    n = [
      {
        id: 'standard',
        name: 'Standard',
        desc: 'Timer, manual entries, search, timesheet, directory basics, CSV/ICS export.'
      },
      {
        id: 'pro',
        name: 'Pro',
        desc: 'Rounding Lab, Overlap Auditor, Focus Sessions, invoices with credit notes, rate cards, invoice audit chain, JSON export, backup and restore.'
      },
      {
        id: 'admin',
        name: 'Admin',
        desc: 'Sync configuration, Admin Inspector, Hardware Gatekeeper, simulators, Clock Sanity log, vault reset, APK hub checksum verification.'
      }
    ],
    a = [
      {
        id: 'guided',
        name: 'Guided',
        desc: 'Start a timer → log the entry → review the timesheet → create a draft invoice → print.'
      },
      {
        id: 'professional',
        name: 'Professional',
        desc: 'Compact keyboard-first timesheet with shortcut overlay and command palette.'
      },
      {
        id: 'billing',
        name: 'Billing Desk',
        desc: 'Opens invoices, rate cards, the rounding preview and the print/export panel.'
      },
      {
        id: 'focus',
        name: 'Focus Assist',
        desc: 'Opens Focus Sessions with the timer bar pinned and the next-break countdown visible.'
      },
      {
        id: 'audit',
        name: 'Audit Assist',
        desc: 'Opens the Overlap Auditor, Gap Finder, Clock Sanity log and invoice chain verification.'
      }
    ];
  async function i(W) {
    ((C.theme = W), await or('theme', W));
  }
  async function s(W) {
    ((C.role = W),
      await or('role', W),
      Ne(`Role: ${W} (local presentation role — not authentication or a security boundary)`, 'info'));
  }
  async function l(W) {
    switch (((C.preset = W), W)) {
      case 'guided':
        C.drawer = null;
        break;
      case 'professional':
        ((C.drawer = 'timesheet'), (C.shortcutsOpen = !0));
        break;
      case 'billing':
        C.drawer = 'invoices';
        break;
      case 'focus':
        ((C.drawer = 'focus'), (C.focusPinned = !0));
        break;
      case 'audit':
        C.drawer = 'audit';
        break;
    }
    Ne(`Preset applied: ${W}`, 'success');
  }
  async function c() {
    (await or('motionIntensity', Number(C.motionIntensity)),
      (C.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches));
  }
  async function d() {
    await or('shaderIntensity', Number(C.shaderIntensity));
  }
  async function f() {
    await or('targetHours', Number(C.targetHours));
  }
  var v = bh(),
    p = h(v),
    m = u(h(p), 2);
  He(
    m,
    21,
    () => r,
    (W) => W.id,
    (W, j) => {
      var re = _s(),
        Z = M(re, !0);
      (ee(() => {
        (at(re, 'aria-pressed', C.theme === o(j).id), A(Z, o(j).name));
      }),
        F('click', re, () => i(o(j).id)),
        R(W, re));
    }
  );
  var x = u(p, 2),
    D = u(h(x), 2);
  He(
    D,
    17,
    () => n,
    (W) => W.id,
    (W, j) => {
      var re = _h(),
        Z = h(re),
        ke = u(Z, 2),
        Ae = h(ke),
        Re = M(Ae, !0),
        ge = u(Ae, 3),
        Te = M(ge, !0);
      (ee(() => {
        (Cl(Z, C.role === o(j).id), A(Re, o(j).name), A(Te, o(j).desc));
      }),
        F('change', Z, () => s(o(j).id)),
        R(W, re));
    }
  );
  var _ = u(x, 2),
    I = u(h(_), 2);
  He(
    I,
    21,
    () => a,
    (W) => W.id,
    (W, j) => {
      var re = _s();
      let Z;
      var ke = M(re, !0);
      (ee(() => {
        (at(re, 'title', o(j).desc), (Z = Ht(re, 1, '', null, Z, { primary: C.preset === o(j).id })), A(ke, o(j).name));
      }),
        F('click', re, () => l(o(j).id)),
        R(W, re));
    }
  );
  var $ = u(I, 2),
    E = M($, !0),
    H = u(_, 2),
    P = u(h(H), 4),
    Y = u(P, 2),
    y = M(Y),
    k = u(Y, 6),
    g = u(k, 2),
    b = M(g),
    S = u(g, 6),
    T = u(S, 2),
    G = M(T),
    ae = u(T, 2),
    te = M(ae);
  (ee(
    (W) => {
      (A(E, W),
        A(y, `${C.motionIntensity ?? ''}%`),
        A(b, `${C.shaderIntensity ?? ''}%`),
        A(G, `${C.targetHours ?? ''} h`),
        A(
          te,
          `prefers-reduced-motion is respected: transitions snap immediately to targets
      (currently ${C.reducedMotion ? 'reduced motion detected' : 'full motion'}).`
        ));
    },
    [() => a.find((W) => W.id === C.preset)?.desc ?? '']
  ),
    F('change', P, c),
    Le(
      P,
      () => C.motionIntensity,
      (W) => (C.motionIntensity = W)
    ),
    F('change', k, d),
    Le(
      k,
      () => C.shaderIntensity,
      (W) => (C.shaderIntensity = W)
    ),
    F('change', S, f),
    Le(
      S,
      () => C.targetHours,
      (W) => (C.targetHours = W)
    ),
    R(e, v),
    _t());
}
Dt(['click', 'change']);
const wh = 'modulepreload',
  Sh = function (e) {
    return '/' + e;
  },
  bs = {},
  kh = function (t, r, n) {
    let a = Promise.resolve();
    if (r && r.length > 0) {
      let c = function (d) {
        return Promise.all(
          d.map((f) =>
            Promise.resolve(f).then(
              (v) => ({ status: 'fulfilled', value: v }),
              (v) => ({ status: 'rejected', reason: v })
            )
          )
        );
      };
      document.getElementsByTagName('link');
      const s = document.querySelector('meta[property=csp-nonce]'),
        l = s?.nonce || s?.getAttribute('nonce');
      a = c(
        r.map((d) => {
          if (((d = Sh(d)), d in bs)) return;
          bs[d] = !0;
          const f = d.endsWith('.css'),
            v = f ? '[rel="stylesheet"]' : '';
          if (document.querySelector(`link[href="${d}"]${v}`)) return;
          const p = document.createElement('link');
          if (
            ((p.rel = f ? 'stylesheet' : wh),
            f || (p.as = 'script'),
            (p.crossOrigin = ''),
            (p.href = d),
            l && p.setAttribute('nonce', l),
            document.head.appendChild(p),
            f)
          )
            return new Promise((m, x) => {
              (p.addEventListener('load', m),
                p.addEventListener('error', () => x(new Error(`Unable to preload CSS for ${d}`))));
            });
        })
      );
    }
    function i(s) {
      const l = new Event('vite:preloadError', { cancelable: !0 });
      if (((l.payload = s), window.dispatchEvent(l), !l.defaultPrevented)) throw s;
    }
    return a.then((s) => {
      for (const l of s || []) l.status === 'rejected' && i(l.reason);
      return t().catch(i);
    });
  },
  ot = { ACTIVE: 'ACTIVE', SIMULATOR: 'SIMULATOR ACTIVE', RESTRICTED: 'RESTRICTED' };
async function xh() {
  try {
    const e = indexedDB.open('__time-ledger-probe__', 1),
      t = await new Promise((r, n) => {
        ((e.onupgradeneeded = () => {
          e.result.createObjectStore('probe', { keyPath: 'id' });
        }),
          (e.onsuccess = () => r(e.result)),
          (e.onerror = () => n(e.error)));
      });
    return (
      await new Promise((r, n) => {
        const a = t.transaction('probe', 'readwrite');
        (a.objectStore('probe').put({ id: 1, at: Date.now() }),
          a.objectStore('probe').get(1),
          a.objectStore('probe').delete(1),
          (a.oncomplete = r),
          (a.onerror = () => n(a.error)));
      }),
      t.close(),
      indexedDB.deleteDatabase('__time-ledger-probe__'),
      { status: ot.ACTIVE, detail: 'real write, read and delete probe succeeded' }
    );
  } catch (e) {
    return { status: ot.RESTRICTED, detail: `IndexedDB probe failed: ${e?.message ?? e}` };
  }
}
async function Ih() {
  if (navigator.storage?.estimate)
    try {
      const e = await navigator.storage.estimate();
      return {
        status: ot.ACTIVE,
        detail: `estimate: ${Math.round((e.usage ?? 0) / 1024)} KiB used of ~${Math.round((e.quota ?? 0) / 1024 / 1024)} MiB (where supported)`
      };
    } catch (e) {
      return { status: ot.RESTRICTED, detail: `estimate failed: ${e?.message ?? e}` };
    }
  return { status: ot.RESTRICTED, detail: 'navigator.storage.estimate not available in this browser' };
}
async function Ah() {
  if (!globalThis.crypto?.subtle)
    return { status: ot.RESTRICTED, detail: 'crypto.subtle unavailable (requires secure context)' };
  try {
    const e = await crypto.subtle.importKey('raw', crypto.getRandomValues(new Uint8Array(32)), 'AES-GCM', !1, [
        'encrypt',
        'decrypt'
      ]),
      t = crypto.getRandomValues(new Uint8Array(12)),
      r = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: t }, e, new Uint8Array([1, 2, 3]));
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv: t }, e, r);
    const n = await crypto.subtle.importKey('raw', new TextEncoder().encode('probe'), 'PBKDF2', !1, ['deriveKey']);
    return (
      await crypto.subtle.deriveKey(
        { name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(16), iterations: 1e3 },
        n,
        { name: 'AES-GCM', length: 256 },
        !1,
        ['encrypt']
      ),
      await crypto.subtle.digest('SHA-256', new Uint8Array([0])),
      { status: ot.ACTIVE, detail: 'AES-GCM encrypt/decrypt, PBKDF2-SHA-256 deriveKey and SHA-256 digest verified' }
    );
  } catch (e) {
    return { status: ot.RESTRICTED, detail: `WebCrypto probe failed: ${e?.message ?? e}` };
  }
}
function Mh() {
  try {
    const e = Intl.DateTimeFormat().resolvedOptions().timeZone,
      t = new Date().getTimezoneOffset();
    return e
      ? { status: ot.ACTIVE, detail: `${e}, current offset ${-t} minutes (via Intl)` }
      : { status: ot.RESTRICTED, detail: 'time zone could not be resolved' };
  } catch (e) {
    return { status: ot.RESTRICTED, detail: `Intl time zone probe failed: ${e?.message ?? e}` };
  }
}
async function Eh() {
  if (typeof performance?.now != 'function') return { status: ot.RESTRICTED, detail: 'performance.now unavailable' };
  const e = Date.now(),
    t = performance.now();
  await new Promise((i) => setTimeout(i, 120));
  const r = Date.now() - e,
    n = performance.now() - t,
    a = Math.abs(r - n);
  return a > 5e3
    ? {
        status: ot.RESTRICTED,
        detail: `wall/monotonic discrepancy ${Math.round(a)} ms over the sample — clock changed during probe`
      }
    : {
        status: ot.ACTIVE,
        detail: `short sample: wall +${r} ms vs monotonic +${Math.round(n)} ms (discrepancy ${Math.round(a)} ms)`
      };
}
function Th() {
  return typeof Worker > 'u'
    ? { status: ot.RESTRICTED, detail: 'Web Workers unavailable' }
    : { status: ot.ACTIVE, detail: 'module workers available (aggregation + search workers run)' };
}
function Dh() {
  try {
    return document.createElement('canvas').getContext('webgl2')
      ? { status: ot.ACTIVE, detail: 'WebGL2 context created (liquid underlay); CSS fallback separate' }
      : {
          status: ot.RESTRICTED,
          detail: 'WebGL2 unavailable — the CSS fallback underlay is active (it is not WebGL2)'
        };
  } catch (e) {
    return { status: ot.RESTRICTED, detail: `WebGL2 probe failed: ${e?.message ?? e}` };
  }
}
function $h() {
  const e = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!e) return { status: ot.RESTRICTED, detail: 'Web Audio unavailable — focus alert is visual-only' };
  try {
    return (
      new e().close(),
      { status: ot.ACTIVE, detail: 'AudioContext created — focus alert sound can be tested in Focus Sessions' }
    );
  } catch (t) {
    return { status: ot.RESTRICTED, detail: `Web Audio probe failed: ${t?.message ?? t}` };
  }
}
function Ch() {
  return 'Notification' in window
    ? {
        status: ot.ACTIVE,
        detail: `Notification API present (permission: ${Notification.permission}) — informational only; never requested automatically`
      }
    : {
        status: ot.RESTRICTED,
        detail: 'Notification API unavailable (informational only — never requested automatically)'
      };
}
function Nh() {
  return 'serviceWorker' in navigator
    ? {
        status: ot.ACTIVE,
        detail: `service worker API available (state: ${navigator.serviceWorker.controller ? 'controlling' : 'not yet controlling'})`
      }
    : { status: ot.RESTRICTED, detail: 'service workers unavailable — offline app-shell caching is off' };
}
function Rh() {
  const e = globalThis.Capacitor;
  return e?.isNativePlatform?.()
    ? { status: ot.ACTIVE, detail: `Capacitor native platform detected (${e.getPlatform?.() ?? 'unknown'})` }
    : {
        status: ot.SIMULATOR,
        detail:
          'no native bridge present — web fallbacks are active (file input, anchor download, navigator.share where supported, window.print). The frame preview grants no native permissions.'
      };
}
async function Ph() {
  const e = [
    { id: 'indexeddb', name: 'IndexedDB', ...(await xh()) },
    { id: 'storage', name: 'Storage quota estimate', ...(await Ih()) },
    { id: 'webcrypto', name: 'WebCrypto (AES-GCM, PBKDF2, SHA-256)', ...(await Ah()) },
    { id: 'timezone', name: 'Time zone support', ...Mh() },
    { id: 'clock', name: 'Clock monotonicity', ...(await Eh()) },
    { id: 'workers', name: 'Web Workers', ...Th() },
    { id: 'webgl2', name: 'WebGL2', ...Dh() },
    { id: 'webaudio', name: 'Web Audio', ...$h() },
    { id: 'notifications', name: 'Notification API', ...Ch() },
    { id: 'sw', name: 'Service-worker state', ...Nh() },
    { id: 'native', name: 'Capacitor / native Android bridge', ...Rh() }
  ];
  return { ranAt: new Date().toISOString(), results: e };
}
const Oh = {
    svelte: { files: 20, lines: 3506, bytes: 134134, lineShare: 0.253, byteShare: 0.2761 },
    javascript: { files: 54, lines: 7277, bytes: 251354, lineShare: 0.5252, byteShare: 0.5174 },
    python: { files: 15, lines: 1773, bytes: 66761, lineShare: 0.128, byteShare: 0.1374 },
    kotlin: { files: 4, lines: 364, bytes: 13828, lineShare: 0.0263, byteShare: 0.0285 },
    glsl: { files: 2, lines: 81, bytes: 2090, lineShare: 0.0058, byteShare: 0.0043 },
    css: { files: 1, lines: 855, bytes: 17637, lineShare: 0.0617, byteShare: 0.0363 }
  },
  Bh = { share: 0, verdict: 'PASS — 0.0% TypeScript' },
  bi = { actual: Oh, typeScript: Bh },
  Uh = { vectorsRun: 125, passed: 125, failed: 0 },
  jh = { vectorsRun: 125, passed: 125, failed: 0 },
  Er = { python: Uh, javascript: jh };
var Lh = U(
    '<tr><td> </td><td class="num"> </td><td class="num"> </td><td class="num"> </td><td class="num"> </td></tr>'
  ),
  Fh = U('<tr><td> </td><td><span> </span></td><td class="tiny"> </td></tr>'),
  Hh = U(
    '<table class="data"><thead><tr><th>Capability</th><th>Status</th><th>Explanation</th></tr></thead><tbody></tbody></table>'
  ),
  qh = U('<tr><td> </td><td class="mono tiny"> </td><td class="num"> </td><td> </td></tr>'),
  Vh = U('<div class="chain-ok tiny">Saved to vault.</div>'),
  Wh = U(
    '<table class="data" style="margin-top: 0.5rem"><thead><tr><th>Description</th><th>Start (UTC)</th><th class="num">Seconds</th><th>Billable</th></tr></thead><tbody></tbody></table> <!>',
    1
  ),
  Kh = U('<div> </div>'),
  Gh = U('<div class="log-list"></div>'),
  zh = U('<div class="tiny muted">No clock events recorded this session.</div>'),
  Yh =
    U(`<div class="col" style="gap: 0.9rem"><div class="panel"><h3>Build source audit</h3> <p class="tiny">TypeScript: <strong class="chain-ok"> </strong> </p> <table class="data"><thead><tr><th>Language</th><th class="num">Files</th><th class="num">Lines</th><th class="num">Line share</th><th class="num">Byte share</th></tr></thead><tbody></tbody></table></div> <div class="panel"><h3>Golden-vector parity</h3> <p class="tiny"> <br/> </p> <p class="tiny muted">Counts come from src/generated/parity-report.json written by the real runners — never invented.</p></div> <div class="panel"><h3>Vault</h3> <p class="tiny"> <span class="mono"> </span><br/> <br/> Audit chain: <strong> </strong></p> <div class="row"><button>Re-verify chain</button> <button>Storage estimate</button></div></div> <div class="panel"><h3>Local session measurements</h3> <p class="tiny mono"> </p> <p class="tiny muted">Labelled as local session measurements — no remote telemetry exists.</p> <div class="row"><button>Clear diagnostic counters</button></div></div> <div class="panel"><h3>Overlap / invalid / clock metrics</h3> <p class="tiny"> <br/> </p></div> <div class="panel"><h3>Hardware Gatekeeper</h3> <div class="row"><button class="primary"> </button></div> <!></div> <div class="panel"><h3>Synthetic Week Generator <span class="badge sim">SIMULATOR ACTIVE</span></h3> <p class="tiny muted">Creates a deterministic in-memory week of entries from a fixed seed. Nothing is stored unless you click
      Save to Vault.</p> <div class="row"><label for="ad-seed">Seed</label> <input id="ad-seed" type="number" style="width: 100px"/> <button>Generate</button> <button class="primary">Save to Vault</button></div> <!></div> <div class="panel"><h3>Clock Sanity log</h3> <p class="tiny muted">Wall-clock (Date.now) vs monotonic (performance.now) deltas sampled every 4 s. A backward jump or a
      discrepancy &gt; 5 s records a diagnostic; entries created after an event carry a "clock changed" marker.
      The app cannot verify true time and relies on the device clock.</p> <!></div> <div class="panel"><h3 style="color: var(--danger)">Vault Reset</h3> <p class="tiny">Requires typing the workspace name and an export reminder. Deletes all local data including entries,
      invoices and the hash chain. There is no cloud copy.</p> <button class="danger">Reset vault…</button></div></div>`);
function Jh(e, t) {
  gt(t, !0);
  let r = O(null),
    n = O(!1),
    a = O(st([])),
    i = O(null),
    s = O(st({ reloads: 0, errors: 0 })),
    l = O(null),
    c = O(77);
  async function d() {
    (w(n, !0), w(r, await Ph(), !0), (C.hardwareReport = o(r)), w(a, await Bl(), !0), w(n, !1));
  }
  d();
  const f = $e(() => Kr(le.entries)),
    v = $e(() => of(o(f)).length),
    p = $e(() => sf(le.entries.filter((K) => K.kind === 'entry')).length),
    m = $e(() => le.invoices.filter((K) => K.status === 'draft').length),
    x = $e(() => le.invoices.filter((K) => K.status === 'issued').length);
  async function D() {
    const { verifyInvoiceChain: K } = await kh(
        async () => {
          const { verifyInvoiceChain: je } = await Promise.resolve().then(() => af);
          return { verifyInvoiceChain: je };
        },
        void 0
      ),
      ie = await K();
    w(
      i,
      ie.count === 0
        ? 'not yet issued'
        : ie.valid
          ? `valid (${ie.count} records)`
          : `broken at record index ${ie.brokenAtIndex}`,
      !0
    );
  }
  D();
  function _(K) {
    return function () {
      ((K |= 0), (K = (K + 1831565813) | 0));
      let ie = Math.imul(K ^ (K >>> 15), 1 | K);
      return ((ie = (ie + Math.imul(ie ^ (ie >>> 7), 61 | ie)) ^ ie), ((ie ^ (ie >>> 14)) >>> 0) / 4294967296);
    };
  }
  function I() {
    const K = _(Number(o(c)) || 1),
      ie = 86400,
      je = Math.floor(Date.now() / 1e3),
      Ue = Math.floor((je - 3 * ie) / ie) * ie,
      fe = [];
    for (let Se = 0; Se < 5; Se++) {
      let Ce = Ue + Se * ie + 32400;
      const Qe = 2 + Math.floor(K() * 3);
      for (let Fe = 0; Fe < Qe; Fe++) {
        const Ye = 1800 + Math.floor(K() * 5400);
        (fe.push({
          id: `synthetic-${Se}-${Fe}`,
          kind: 'entry',
          description: `Synthetic block ${Se + 1}.${Fe + 1}`,
          startUtcSec: Ce,
          endUtcSec: Ce + Ye,
          utcOffsetMinutes: -new Date().getTimezoneOffset(),
          clientId: null,
          projectId: null,
          tags: ['synthetic'],
          billable: K() > 0.4,
          notes: '',
          invoiceId: null,
          deletedAt: null
        }),
          (Ce += Ye + 600 + Math.floor(K() * 1800)));
      }
    }
    w(l, { seed: Number(o(c)), entries: fe, saved: !1 }, !0);
  }
  async function $() {
    if (o(l) && confirm('Save the Synthetic Week into the vault? This adds real entries.')) {
      for (const K of o(l).entries)
        await yo({
          description: K.description,
          startUtcSec: K.startUtcSec,
          endUtcSec: K.endUtcSec,
          clientId: null,
          projectId: null,
          tags: K.tags,
          billable: K.billable,
          notes: `Synthetic Week seed ${o(l).seed} (SIMULATOR ACTIVE)`,
          confirmOver24h: !0
        });
      ((o(l).saved = !0), Ne('Synthetic Week saved to vault', 'success'));
    }
  }
  async function E() {
    const K = prompt(`Vault Reset requires typing the workspace name to confirm.
Export a backup first — this deletes ALL local data.

Type the workspace name to continue:`);
    if (K !== null && confirm(`Final confirmation: delete ALL TIME-LEDGER data for "${K}"?`))
      try {
        (await ho(), await Ul(), Ne('Vault deleted. Reload to start with an empty workspace.', 'warn', 1e4));
      } catch (ie) {
        Ne(String(ie?.message ?? ie), 'warn');
      }
  }
  function H() {
    (ba.reset(),
      (C.diagnostics = []),
      w(s, { reloads: 0, errors: 0 }, !0),
      Ne('Local diagnostics cleared (no remote telemetry exists)', 'info'));
  }
  var P = Yh(),
    Y = h(P),
    y = u(h(Y), 2),
    k = u(h(y)),
    g = M(k, !0),
    b = u(k),
    S = u(y, 2),
    T = u(h(S));
  He(
    T,
    21,
    () => Object.entries(bi.actual),
    ([K, ie]) => K,
    (K, ie) => {
      var je = $e(() => Tc(o(ie), 2));
      let Ue = () => o(je)[0],
        fe = () => o(je)[1];
      var Se = Lh(),
        Ce = h(Se),
        Qe = M(Ce, !0),
        Fe = u(Ce),
        Ye = M(Fe, !0),
        lt = u(Fe),
        et = M(lt, !0),
        It = u(lt),
        V = M(It),
        oe = u(It),
        ye = M(oe);
      (ee(
        (Ve, rt) => {
          (A(Qe, Ue()), A(Ye, fe().files), A(et, fe().lines), A(V, `${Ve ?? ''}%`), A(ye, `${rt ?? ''}%`));
        },
        [() => (fe().lineShare * 100).toFixed(1), () => (fe().byteShare * 100).toFixed(1)]
      ),
        R(K, Se));
    }
  );
  var G = u(Y, 2),
    ae = u(h(G), 2),
    te = h(ae),
    W = u(te, 2),
    j = u(G, 2),
    re = u(h(j), 2),
    Z = h(re),
    ke = u(Z),
    Ae = M(ke, !0),
    Re = u(ke, 2),
    ge = u(Re, 3),
    Te = M(ge, !0),
    De = u(re, 2),
    Pe = h(De),
    Ge = u(Pe, 2),
    ze = u(j, 2),
    pe = u(h(ze), 2),
    B = M(pe),
    Q = u(pe, 4),
    Ie = M(Q),
    N = u(ze, 2),
    q = u(h(N), 2),
    z = h(q),
    he = u(z, 2),
    de = u(N, 2),
    ce = u(h(de), 2),
    L = h(ce),
    me = M(L, !0),
    xe = u(ce, 2);
  {
    var _e = (K) => {
      var ie = Hh(),
        je = u(h(ie));
      (He(
        je,
        21,
        () => o(r).results,
        (Ue) => Ue.id,
        (Ue, fe) => {
          var Se = Fh(),
            Ce = h(Se),
            Qe = M(Ce, !0),
            Fe = u(Ce),
            Ye = h(Fe),
            lt = M(Ye, !0),
            et = u(Fe),
            It = M(et, !0);
          (ee(() => {
            (A(Qe, o(fe).name),
              Ht(
                Ye,
                1,
                `badge ${o(fe).status === 'ACTIVE' ? 'active' : o(fe).status === 'SIMULATOR ACTIVE' ? 'sim' : 'restricted'}`
              ),
              A(lt, o(fe).status),
              A(It, o(fe).detail));
          }),
            R(Ue, Se));
        }
      ),
        R(K, ie));
    };
    ve(xe, (K) => {
      o(r) && K(_e);
    });
  }
  var ue = u(de, 2),
    be = u(h(ue), 4),
    J = u(h(be), 2),
    we = u(J, 2),
    Oe = u(we, 2),
    qe = u(be, 2);
  {
    var Ke = (K) => {
      var ie = Wh(),
        je = Tt(ie),
        Ue = u(h(je));
      He(
        Ue,
        21,
        () => o(l).entries,
        (Ce) => Ce.id,
        (Ce, Qe) => {
          var Fe = qh(),
            Ye = h(Fe),
            lt = M(Ye, !0),
            et = u(Ye),
            It = M(et, !0),
            V = u(et),
            oe = M(V, !0),
            ye = u(V),
            Ve = M(ye, !0);
          (ee(
            (rt) => {
              (A(lt, o(Qe).description),
                A(It, rt),
                A(oe, o(Qe).endUtcSec - o(Qe).startUtcSec),
                A(Ve, o(Qe).billable ? 'yes' : 'no'));
            },
            [() => new Date(o(Qe).startUtcSec * 1e3).toISOString().slice(0, 19)]
          ),
            R(Ce, Fe));
        }
      );
      var fe = u(je, 2);
      {
        var Se = (Ce) => {
          var Qe = Vh();
          R(Ce, Qe);
        };
        ve(fe, (Ce) => {
          o(l).saved && Ce(Se);
        });
      }
      R(K, ie);
    };
    ve(qe, (K) => {
      o(l) && K(Ke);
    });
  }
  var Ze = u(ue, 2),
    X = u(h(Ze), 4);
  {
    var Ee = (K) => {
        var ie = Gh();
        (He(
          ie,
          21,
          () => ba.events,
          (je) => je.atWallMs,
          (je, Ue) => {
            var fe = Kh(),
              Se = M(fe);
            (ee(
              (Ce) =>
                A(
                  Se,
                  `${Ce ?? ''} — ${o(Ue).kind ?? ''} (wall Δ ${o(Ue).wallDeltaMs ?? ''} ms, mono Δ ${o(Ue).monoDeltaMs ?? ''} ms, discrepancy ${o(Ue).discrepancyMs ?? ''} ms)`
                ),
              [() => new Date(o(Ue).atWallMs).toISOString()]
            ),
              R(je, fe));
          }
        ),
          R(K, ie));
      },
      se = (K) => {
        var ie = zh();
        R(K, ie);
      };
    ve(X, (K) => {
      ba.events.length > 0 ? K(Ee) : K(se, -1);
    });
  }
  var Me = u(Ze, 2),
    ne = u(h(Me), 4);
  (ee(
    (K, ie, je) => {
      (A(g, bi.typeScript.verdict),
        A(
          b,
          ` (share ${K ?? ''}%) — computed by scripts/audit-source.mjs at build time;
      build and CI fail if it is not zero.`
        ),
        A(
          te,
          `JavaScript: ${Er.javascript?.status ?? `${Er.javascript?.passed} passed / ${Er.javascript?.failed} failed of ${Er.javascript?.vectorsRun} vectors run` ?? ''} `
        ),
        A(
          W,
          ` Python: ${Er.python?.status ?? `${Er.python?.passed} passed / ${Er.python?.failed} failed of ${Er.python?.vectorsRun} vectors run` ?? ''}`
        ),
        A(Z, `Object stores (${Wn.length ?? ''}, must equal 5): `),
        A(Ae, ie),
        A(
          Re,
          ` Entries: ${le.entries.length ?? ''} · Directory: ${le.directory.length ?? ''} · Invoices: ${o(m) ?? ''} draft / ${o(x) ?? ''} issued`
        ),
        Ht(ge, 1, je),
        A(Te, o(i) ?? 'checking…'),
        A(
          B,
          `timesheet aggregation: local measurement (aggregation worker) · invoice computation: local measurement ·
      last reload: ${C.lastTimings.reloadMs ?? '—' ?? ''} ms`
        ),
        A(
          z,
          `Overlap count: ${o(v) ?? ''} · Invalid-interval count: ${o(p) ?? ''} · Clock Sanity events: ${C.diagnostics.length ?? ''}`
        ),
        A(
          he,
          ` Sync queue depth: ${le.queue.length ?? ''} · Next retry: ${le.queue.length > 0 ? 'see Sync screen' : '—'} ·
      Last sync result: ${le.settings.syncLastResult ?? 'not configured' ?? ''}`
        ),
        (L.disabled = o(n)),
        A(me, o(n) ? 'Probing…' : 'One-tap capability retest'),
        (Oe.disabled = !o(l) || o(l).saved));
    },
    [
      () => bi.typeScript.share.toFixed(1),
      () => (o(a).length > 0 ? o(a).join(', ') : Wn.join(', ')),
      () => lo(o(i)?.startsWith('valid') ? 'chain-ok' : o(i)?.startsWith('broken') ? 'chain-broken' : '')
    ]
  ),
    F('click', Pe, D),
    F('click', Ge, async () => {
      const K = await navigator.storage?.estimate?.();
      Ne(
        K
          ? `~${Math.round((K.usage ?? 0) / 1024)} KiB used of ~${Math.round((K.quota ?? 0) / 1024 / 1024)} MiB`
          : 'Storage estimate unavailable',
        'info'
      );
    }),
    F('click', Ie, H),
    F('click', L, d),
    Le(
      J,
      () => o(c),
      (K) => w(c, K)
    ),
    F('click', we, I),
    F('click', Oe, $),
    F('click', ne, E),
    R(e, P),
    _t());
}
Dt(['click']);
const Tn = function (e, t) {
  let a = e;
  const i = Bn[t];
  let s = null,
    l = 0,
    c = null;
  const d = [],
    f = {},
    v = function (y, k) {
      ((l = a * 4 + 17),
        (s = (function (g) {
          const b = new Array(g);
          for (let S = 0; S < g; S += 1) {
            b[S] = new Array(g);
            for (let T = 0; T < g; T += 1) b[S][T] = null;
          }
          return b;
        })(l)),
        p(0, 0),
        p(l - 7, 0),
        p(0, l - 7),
        D(),
        x(),
        I(y, k),
        a >= 7 && _(y),
        c == null && (c = H(a, i, d)),
        $(c, k));
    },
    p = function (y, k) {
      for (let g = -1; g <= 7; g += 1)
        if (!(y + g <= -1 || l <= y + g))
          for (let b = -1; b <= 7; b += 1)
            k + b <= -1 ||
              l <= k + b ||
              ((0 <= g && g <= 6 && (b == 0 || b == 6)) ||
              (0 <= b && b <= 6 && (g == 0 || g == 6)) ||
              (2 <= g && g <= 4 && 2 <= b && b <= 4)
                ? (s[y + g][k + b] = !0)
                : (s[y + g][k + b] = !1));
    },
    m = function () {
      let y = 0,
        k = 0;
      for (let g = 0; g < 8; g += 1) {
        v(!0, g);
        const b = Dr.getLostPoint(f);
        (g == 0 || y > b) && ((y = b), (k = g));
      }
      return k;
    },
    x = function () {
      for (let y = 8; y < l - 8; y += 1) s[y][6] == null && (s[y][6] = y % 2 == 0);
      for (let y = 8; y < l - 8; y += 1) s[6][y] == null && (s[6][y] = y % 2 == 0);
    },
    D = function () {
      const y = Dr.getPatternPosition(a);
      for (let k = 0; k < y.length; k += 1)
        for (let g = 0; g < y.length; g += 1) {
          const b = y[k],
            S = y[g];
          if (s[b][S] == null)
            for (let T = -2; T <= 2; T += 1)
              for (let G = -2; G <= 2; G += 1)
                T == -2 || T == 2 || G == -2 || G == 2 || (T == 0 && G == 0)
                  ? (s[b + T][S + G] = !0)
                  : (s[b + T][S + G] = !1);
        }
    },
    _ = function (y) {
      const k = Dr.getBCHTypeNumber(a);
      for (let g = 0; g < 18; g += 1) {
        const b = !y && ((k >> g) & 1) == 1;
        s[Math.floor(g / 3)][(g % 3) + l - 8 - 3] = b;
      }
      for (let g = 0; g < 18; g += 1) {
        const b = !y && ((k >> g) & 1) == 1;
        s[(g % 3) + l - 8 - 3][Math.floor(g / 3)] = b;
      }
    },
    I = function (y, k) {
      const g = (i << 3) | k,
        b = Dr.getBCHTypeInfo(g);
      for (let S = 0; S < 15; S += 1) {
        const T = !y && ((b >> S) & 1) == 1;
        S < 6 ? (s[S][8] = T) : S < 8 ? (s[S + 1][8] = T) : (s[l - 15 + S][8] = T);
      }
      for (let S = 0; S < 15; S += 1) {
        const T = !y && ((b >> S) & 1) == 1;
        S < 8 ? (s[8][l - S - 1] = T) : S < 9 ? (s[8][15 - S - 1 + 1] = T) : (s[8][15 - S - 1] = T);
      }
      s[l - 8][8] = !y;
    },
    $ = function (y, k) {
      let g = -1,
        b = l - 1,
        S = 7,
        T = 0;
      const G = Dr.getMaskFunction(k);
      for (let ae = l - 1; ae > 0; ae -= 2)
        for (ae == 6 && (ae -= 1); ;) {
          for (let te = 0; te < 2; te += 1)
            if (s[b][ae - te] == null) {
              let W = !1;
              (T < y.length && (W = ((y[T] >>> S) & 1) == 1),
                G(b, ae - te) && (W = !W),
                (s[b][ae - te] = W),
                (S -= 1),
                S == -1 && ((T += 1), (S = 7)));
            }
          if (((b += g), b < 0 || l <= b)) {
            ((b -= g), (g = -g));
            break;
          }
        }
    },
    E = function (y, k) {
      let g = 0,
        b = 0,
        S = 0;
      const T = new Array(k.length),
        G = new Array(k.length);
      for (let j = 0; j < k.length; j += 1) {
        const re = k[j].dataCount,
          Z = k[j].totalCount - re;
        ((b = Math.max(b, re)), (S = Math.max(S, Z)), (T[j] = new Array(re)));
        for (let ge = 0; ge < T[j].length; ge += 1) T[j][ge] = 255 & y.getBuffer()[ge + g];
        g += re;
        const ke = Dr.getErrorCorrectPolynomial(Z),
          Re = Jn(T[j], ke.getLength() - 1).mod(ke);
        G[j] = new Array(ke.getLength() - 1);
        for (let ge = 0; ge < G[j].length; ge += 1) {
          const Te = ge + Re.getLength() - G[j].length;
          G[j][ge] = Te >= 0 ? Re.getAt(Te) : 0;
        }
      }
      let ae = 0;
      for (let j = 0; j < k.length; j += 1) ae += k[j].totalCount;
      const te = new Array(ae);
      let W = 0;
      for (let j = 0; j < b; j += 1)
        for (let re = 0; re < k.length; re += 1) j < T[re].length && ((te[W] = T[re][j]), (W += 1));
      for (let j = 0; j < S; j += 1)
        for (let re = 0; re < k.length; re += 1) j < G[re].length && ((te[W] = G[re][j]), (W += 1));
      return te;
    },
    H = function (y, k, g) {
      const b = ys.getRSBlocks(y, k),
        S = ws();
      for (let G = 0; G < g.length; G += 1) {
        const ae = g[G];
        (S.put(ae.getMode(), 4), S.put(ae.getLength(), Dr.getLengthInBits(ae.getMode(), y)), ae.write(S));
      }
      let T = 0;
      for (let G = 0; G < b.length; G += 1) T += b[G].dataCount;
      if (S.getLengthInBits() > T * 8) throw 'code length overflow. (' + S.getLengthInBits() + '>' + T * 8 + ')';
      for (S.getLengthInBits() + 4 <= T * 8 && S.put(0, 4); S.getLengthInBits() % 8 != 0;) S.putBit(!1);
      for (; !(S.getLengthInBits() >= T * 8 || (S.put(236, 8), S.getLengthInBits() >= T * 8));) S.put(17, 8);
      return E(S, b);
    };
  ((f.addData = function (y, k) {
    k = k || 'Byte';
    let g = null;
    switch (k) {
      case 'Numeric':
        g = Xh(y);
        break;
      case 'Alphanumeric':
        g = Qh(y);
        break;
      case 'Byte':
        g = Zh(y);
        break;
      case 'Kanji':
        g = e0(y);
        break;
      default:
        throw 'mode:' + k;
    }
    (d.push(g), (c = null));
  }),
    (f.isDark = function (y, k) {
      if (y < 0 || l <= y || k < 0 || l <= k) throw y + ',' + k;
      return s[y][k];
    }),
    (f.getModuleCount = function () {
      return l;
    }),
    (f.make = function () {
      if (a < 1) {
        let y = 1;
        for (; y < 40; y++) {
          const k = ys.getRSBlocks(y, i),
            g = ws();
          for (let S = 0; S < d.length; S++) {
            const T = d[S];
            (g.put(T.getMode(), 4), g.put(T.getLength(), Dr.getLengthInBits(T.getMode(), y)), T.write(g));
          }
          let b = 0;
          for (let S = 0; S < k.length; S++) b += k[S].dataCount;
          if (g.getLengthInBits() <= b * 8) break;
        }
        a = y;
      }
      v(!1, m());
    }),
    (f.createTableTag = function (y, k) {
      ((y = y || 2), (k = typeof k > 'u' ? y * 4 : k));
      let g = '';
      ((g += '<table style="'),
        (g += ' border-width: 0px; border-style: none;'),
        (g += ' border-collapse: collapse;'),
        (g += ' padding: 0px; margin: ' + k + 'px;'),
        (g += '">'),
        (g += '<tbody>'));
      for (let b = 0; b < f.getModuleCount(); b += 1) {
        g += '<tr>';
        for (let S = 0; S < f.getModuleCount(); S += 1)
          ((g += '<td style="'),
            (g += ' border-width: 0px; border-style: none;'),
            (g += ' border-collapse: collapse;'),
            (g += ' padding: 0px; margin: 0px;'),
            (g += ' width: ' + y + 'px;'),
            (g += ' height: ' + y + 'px;'),
            (g += ' background-color: '),
            (g += f.isDark(b, S) ? '#000000' : '#ffffff'),
            (g += ';'),
            (g += '"/>'));
        g += '</tr>';
      }
      return ((g += '</tbody>'), (g += '</table>'), g);
    }),
    (f.createSvgTag = function (y, k, g, b) {
      let S = {};
      (typeof arguments[0] == 'object' &&
        ((S = arguments[0]), (y = S.cellSize), (k = S.margin), (g = S.alt), (b = S.title)),
        (y = y || 2),
        (k = typeof k > 'u' ? y * 4 : k),
        (g = typeof g == 'string' ? { text: g } : g || {}),
        (g.text = g.text || null),
        (g.id = g.text ? g.id || 'qrcode-description' : null),
        (b = typeof b == 'string' ? { text: b } : b || {}),
        (b.text = b.text || null),
        (b.id = b.text ? b.id || 'qrcode-title' : null));
      const T = f.getModuleCount() * y + k * 2;
      let G,
        ae,
        te,
        W,
        j = '',
        re;
      for (
        re = 'l' + y + ',0 0,' + y + ' -' + y + ',0 0,-' + y + 'z ',
          j += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',
          j += S.scalable ? '' : ' width="' + T + 'px" height="' + T + 'px"',
          j += ' viewBox="0 0 ' + T + ' ' + T + '" ',
          j += ' preserveAspectRatio="xMinYMin meet"',
          j += b.text || g.text ? ' role="img" aria-labelledby="' + P([b.id, g.id].join(' ').trim()) + '"' : '',
          j += '>',
          j += b.text ? '<title id="' + P(b.id) + '">' + P(b.text) + '</title>' : '',
          j += g.text ? '<description id="' + P(g.id) + '">' + P(g.text) + '</description>' : '',
          j += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',
          j += '<path d="',
          te = 0;
        te < f.getModuleCount();
        te += 1
      )
        for (W = te * y + k, G = 0; G < f.getModuleCount(); G += 1)
          f.isDark(te, G) && ((ae = G * y + k), (j += 'M' + ae + ',' + W + re));
      return ((j += '" stroke="transparent" fill="black"/>'), (j += '</svg>'), j);
    }),
    (f.createDataURL = function (y, k) {
      ((y = y || 2), (k = typeof k > 'u' ? y * 4 : k));
      const g = f.getModuleCount() * y + k * 2,
        b = k,
        S = g - k;
      return a0(g, g, function (T, G) {
        if (b <= T && T < S && b <= G && G < S) {
          const ae = Math.floor((T - b) / y),
            te = Math.floor((G - b) / y);
          return f.isDark(te, ae) ? 0 : 1;
        } else return 1;
      });
    }),
    (f.createImgTag = function (y, k, g) {
      ((y = y || 2), (k = typeof k > 'u' ? y * 4 : k));
      const b = f.getModuleCount() * y + k * 2;
      let S = '';
      return (
        (S += '<img'),
        (S += ' src="'),
        (S += f.createDataURL(y, k)),
        (S += '"'),
        (S += ' width="'),
        (S += b),
        (S += '"'),
        (S += ' height="'),
        (S += b),
        (S += '"'),
        g && ((S += ' alt="'), (S += P(g)), (S += '"')),
        (S += '/>'),
        S
      );
    }));
  const P = function (y) {
      let k = '';
      for (let g = 0; g < y.length; g += 1) {
        const b = y.charAt(g);
        switch (b) {
          case '<':
            k += '&lt;';
            break;
          case '>':
            k += '&gt;';
            break;
          case '&':
            k += '&amp;';
            break;
          case '"':
            k += '&quot;';
            break;
          default:
            k += b;
            break;
        }
      }
      return k;
    },
    Y = function (y) {
      y = typeof y > 'u' ? 2 : y;
      const g = f.getModuleCount() * 1 + y * 2,
        b = y,
        S = g - y;
      let T, G, ae, te, W;
      const j = { '██': '█', '█ ': '▀', ' █': '▄', '  ': ' ' },
        re = { '██': '▀', '█ ': '▀', ' █': ' ', '  ': ' ' };
      let Z = '';
      for (T = 0; T < g; T += 2) {
        for (ae = Math.floor((T - b) / 1), te = Math.floor((T + 1 - b) / 1), G = 0; G < g; G += 1)
          ((W = '█'),
            b <= G && G < S && b <= T && T < S && f.isDark(ae, Math.floor((G - b) / 1)) && (W = ' '),
            b <= G && G < S && b <= T + 1 && T + 1 < S && f.isDark(te, Math.floor((G - b) / 1))
              ? (W += ' ')
              : (W += '█'),
            (Z += y < 1 && T + 1 >= S ? re[W] : j[W]));
        Z += `
`;
      }
      return g % 2 && y > 0 ? Z.substring(0, Z.length - g - 1) + Array(g + 1).join('▀') : Z.substring(0, Z.length - 1);
    };
  return (
    (f.createASCII = function (y, k) {
      if (((y = y || 1), y < 2)) return Y(k);
      ((y -= 1), (k = typeof k > 'u' ? y * 2 : k));
      const g = f.getModuleCount() * y + k * 2,
        b = k,
        S = g - k;
      let T, G, ae, te;
      const W = Array(y + 1).join('██'),
        j = Array(y + 1).join('  ');
      let re = '',
        Z = '';
      for (T = 0; T < g; T += 1) {
        for (ae = Math.floor((T - b) / y), Z = '', G = 0; G < g; G += 1)
          ((te = 1),
            b <= G && G < S && b <= T && T < S && f.isDark(ae, Math.floor((G - b) / y)) && (te = 0),
            (Z += te ? W : j));
        for (ae = 0; ae < y; ae += 1)
          re +=
            Z +
            `
`;
      }
      return re.substring(0, re.length - 1);
    }),
    (f.renderTo2dContext = function (y, k) {
      k = k || 2;
      const g = f.getModuleCount();
      for (let b = 0; b < g; b++)
        for (let S = 0; S < g; S++)
          ((y.fillStyle = f.isDark(b, S) ? 'black' : 'white'), y.fillRect(S * k, b * k, k, k));
    }),
    f
  );
};
Tn.stringToBytes = function (e) {
  const t = [];
  for (let r = 0; r < e.length; r += 1) {
    const n = e.charCodeAt(r);
    t.push(n & 255);
  }
  return t;
};
Tn.createStringToBytes = function (e, t) {
  const r = (function () {
      const a = r0(e),
        i = function () {
          const c = a.read();
          if (c == -1) throw 'eof';
          return c;
        };
      let s = 0;
      const l = {};
      for (;;) {
        const c = a.read();
        if (c == -1) break;
        const d = i(),
          f = i(),
          v = i(),
          p = String.fromCharCode((c << 8) | d),
          m = (f << 8) | v;
        ((l[p] = m), (s += 1));
      }
      if (s != t) throw s + ' != ' + t;
      return l;
    })(),
    n = 63;
  return function (a) {
    const i = [];
    for (let s = 0; s < a.length; s += 1) {
      const l = a.charCodeAt(s);
      if (l < 128) i.push(l);
      else {
        const c = r[a.charAt(s)];
        typeof c == 'number' ? ((c & 255) == c ? i.push(c) : (i.push(c >>> 8), i.push(c & 255))) : i.push(n);
      }
    }
    return i;
  };
};
const Rt = { MODE_NUMBER: 1, MODE_ALPHA_NUM: 2, MODE_8BIT_BYTE: 4, MODE_KANJI: 8 },
  Bn = { L: 1, M: 0, Q: 3, H: 2 },
  Tr = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7
  },
  Dr = (function () {
    const e = [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
      ],
      t = 1335,
      r = 7973,
      n = 21522,
      a = {},
      i = function (s) {
        let l = 0;
        for (; s != 0;) ((l += 1), (s >>>= 1));
        return l;
      };
    return (
      (a.getBCHTypeInfo = function (s) {
        let l = s << 10;
        for (; i(l) - i(t) >= 0;) l ^= t << (i(l) - i(t));
        return ((s << 10) | l) ^ n;
      }),
      (a.getBCHTypeNumber = function (s) {
        let l = s << 12;
        for (; i(l) - i(r) >= 0;) l ^= r << (i(l) - i(r));
        return (s << 12) | l;
      }),
      (a.getPatternPosition = function (s) {
        return e[s - 1];
      }),
      (a.getMaskFunction = function (s) {
        switch (s) {
          case Tr.PATTERN000:
            return function (l, c) {
              return (l + c) % 2 == 0;
            };
          case Tr.PATTERN001:
            return function (l, c) {
              return l % 2 == 0;
            };
          case Tr.PATTERN010:
            return function (l, c) {
              return c % 3 == 0;
            };
          case Tr.PATTERN011:
            return function (l, c) {
              return (l + c) % 3 == 0;
            };
          case Tr.PATTERN100:
            return function (l, c) {
              return (Math.floor(l / 2) + Math.floor(c / 3)) % 2 == 0;
            };
          case Tr.PATTERN101:
            return function (l, c) {
              return ((l * c) % 2) + ((l * c) % 3) == 0;
            };
          case Tr.PATTERN110:
            return function (l, c) {
              return (((l * c) % 2) + ((l * c) % 3)) % 2 == 0;
            };
          case Tr.PATTERN111:
            return function (l, c) {
              return (((l * c) % 3) + ((l + c) % 2)) % 2 == 0;
            };
          default:
            throw 'bad maskPattern:' + s;
        }
      }),
      (a.getErrorCorrectPolynomial = function (s) {
        let l = Jn([1], 0);
        for (let c = 0; c < s; c += 1) l = l.multiply(Jn([1, Cr.gexp(c)], 0));
        return l;
      }),
      (a.getLengthInBits = function (s, l) {
        if (1 <= l && l < 10)
          switch (s) {
            case Rt.MODE_NUMBER:
              return 10;
            case Rt.MODE_ALPHA_NUM:
              return 9;
            case Rt.MODE_8BIT_BYTE:
              return 8;
            case Rt.MODE_KANJI:
              return 8;
            default:
              throw 'mode:' + s;
          }
        else if (l < 27)
          switch (s) {
            case Rt.MODE_NUMBER:
              return 12;
            case Rt.MODE_ALPHA_NUM:
              return 11;
            case Rt.MODE_8BIT_BYTE:
              return 16;
            case Rt.MODE_KANJI:
              return 10;
            default:
              throw 'mode:' + s;
          }
        else if (l < 41)
          switch (s) {
            case Rt.MODE_NUMBER:
              return 14;
            case Rt.MODE_ALPHA_NUM:
              return 13;
            case Rt.MODE_8BIT_BYTE:
              return 16;
            case Rt.MODE_KANJI:
              return 12;
            default:
              throw 'mode:' + s;
          }
        else throw 'type:' + l;
      }),
      (a.getLostPoint = function (s) {
        const l = s.getModuleCount();
        let c = 0;
        for (let v = 0; v < l; v += 1)
          for (let p = 0; p < l; p += 1) {
            let m = 0;
            const x = s.isDark(v, p);
            for (let D = -1; D <= 1; D += 1)
              if (!(v + D < 0 || l <= v + D))
                for (let _ = -1; _ <= 1; _ += 1)
                  p + _ < 0 || l <= p + _ || (D == 0 && _ == 0) || (x == s.isDark(v + D, p + _) && (m += 1));
            m > 5 && (c += 3 + m - 5);
          }
        for (let v = 0; v < l - 1; v += 1)
          for (let p = 0; p < l - 1; p += 1) {
            let m = 0;
            (s.isDark(v, p) && (m += 1),
              s.isDark(v + 1, p) && (m += 1),
              s.isDark(v, p + 1) && (m += 1),
              s.isDark(v + 1, p + 1) && (m += 1),
              (m == 0 || m == 4) && (c += 3));
          }
        for (let v = 0; v < l; v += 1)
          for (let p = 0; p < l - 6; p += 1)
            s.isDark(v, p) &&
              !s.isDark(v, p + 1) &&
              s.isDark(v, p + 2) &&
              s.isDark(v, p + 3) &&
              s.isDark(v, p + 4) &&
              !s.isDark(v, p + 5) &&
              s.isDark(v, p + 6) &&
              (c += 40);
        for (let v = 0; v < l; v += 1)
          for (let p = 0; p < l - 6; p += 1)
            s.isDark(p, v) &&
              !s.isDark(p + 1, v) &&
              s.isDark(p + 2, v) &&
              s.isDark(p + 3, v) &&
              s.isDark(p + 4, v) &&
              !s.isDark(p + 5, v) &&
              s.isDark(p + 6, v) &&
              (c += 40);
        let d = 0;
        for (let v = 0; v < l; v += 1) for (let p = 0; p < l; p += 1) s.isDark(p, v) && (d += 1);
        const f = Math.abs((100 * d) / l / l - 50) / 5;
        return ((c += f * 10), c);
      }),
      a
    );
  })(),
  Cr = (function () {
    const e = new Array(256),
      t = new Array(256);
    for (let n = 0; n < 8; n += 1) e[n] = 1 << n;
    for (let n = 8; n < 256; n += 1) e[n] = e[n - 4] ^ e[n - 5] ^ e[n - 6] ^ e[n - 8];
    for (let n = 0; n < 255; n += 1) t[e[n]] = n;
    const r = {};
    return (
      (r.glog = function (n) {
        if (n < 1) throw 'glog(' + n + ')';
        return t[n];
      }),
      (r.gexp = function (n) {
        for (; n < 0;) n += 255;
        for (; n >= 256;) n -= 255;
        return e[n];
      }),
      r
    );
  })(),
  Jn = function (e, t) {
    if (typeof e.length > 'u') throw e.length + '/' + t;
    const r = (function () {
        let a = 0;
        for (; a < e.length && e[a] == 0;) a += 1;
        const i = new Array(e.length - a + t);
        for (let s = 0; s < e.length - a; s += 1) i[s] = e[s + a];
        return i;
      })(),
      n = {};
    return (
      (n.getAt = function (a) {
        return r[a];
      }),
      (n.getLength = function () {
        return r.length;
      }),
      (n.multiply = function (a) {
        const i = new Array(n.getLength() + a.getLength() - 1);
        for (let s = 0; s < n.getLength(); s += 1)
          for (let l = 0; l < a.getLength(); l += 1) i[s + l] ^= Cr.gexp(Cr.glog(n.getAt(s)) + Cr.glog(a.getAt(l)));
        return Jn(i, 0);
      }),
      (n.mod = function (a) {
        if (n.getLength() - a.getLength() < 0) return n;
        const i = Cr.glog(n.getAt(0)) - Cr.glog(a.getAt(0)),
          s = new Array(n.getLength());
        for (let l = 0; l < n.getLength(); l += 1) s[l] = n.getAt(l);
        for (let l = 0; l < a.getLength(); l += 1) s[l] ^= Cr.gexp(Cr.glog(a.getAt(l)) + i);
        return Jn(s, 0).mod(a);
      }),
      n
    );
  },
  ys = (function () {
    const e = [
        [1, 26, 19],
        [1, 26, 16],
        [1, 26, 13],
        [1, 26, 9],
        [1, 44, 34],
        [1, 44, 28],
        [1, 44, 22],
        [1, 44, 16],
        [1, 70, 55],
        [1, 70, 44],
        [2, 35, 17],
        [2, 35, 13],
        [1, 100, 80],
        [2, 50, 32],
        [2, 50, 24],
        [4, 25, 9],
        [1, 134, 108],
        [2, 67, 43],
        [2, 33, 15, 2, 34, 16],
        [2, 33, 11, 2, 34, 12],
        [2, 86, 68],
        [4, 43, 27],
        [4, 43, 19],
        [4, 43, 15],
        [2, 98, 78],
        [4, 49, 31],
        [2, 32, 14, 4, 33, 15],
        [4, 39, 13, 1, 40, 14],
        [2, 121, 97],
        [2, 60, 38, 2, 61, 39],
        [4, 40, 18, 2, 41, 19],
        [4, 40, 14, 2, 41, 15],
        [2, 146, 116],
        [3, 58, 36, 2, 59, 37],
        [4, 36, 16, 4, 37, 17],
        [4, 36, 12, 4, 37, 13],
        [2, 86, 68, 2, 87, 69],
        [4, 69, 43, 1, 70, 44],
        [6, 43, 19, 2, 44, 20],
        [6, 43, 15, 2, 44, 16],
        [4, 101, 81],
        [1, 80, 50, 4, 81, 51],
        [4, 50, 22, 4, 51, 23],
        [3, 36, 12, 8, 37, 13],
        [2, 116, 92, 2, 117, 93],
        [6, 58, 36, 2, 59, 37],
        [4, 46, 20, 6, 47, 21],
        [7, 42, 14, 4, 43, 15],
        [4, 133, 107],
        [8, 59, 37, 1, 60, 38],
        [8, 44, 20, 4, 45, 21],
        [12, 33, 11, 4, 34, 12],
        [3, 145, 115, 1, 146, 116],
        [4, 64, 40, 5, 65, 41],
        [11, 36, 16, 5, 37, 17],
        [11, 36, 12, 5, 37, 13],
        [5, 109, 87, 1, 110, 88],
        [5, 65, 41, 5, 66, 42],
        [5, 54, 24, 7, 55, 25],
        [11, 36, 12, 7, 37, 13],
        [5, 122, 98, 1, 123, 99],
        [7, 73, 45, 3, 74, 46],
        [15, 43, 19, 2, 44, 20],
        [3, 45, 15, 13, 46, 16],
        [1, 135, 107, 5, 136, 108],
        [10, 74, 46, 1, 75, 47],
        [1, 50, 22, 15, 51, 23],
        [2, 42, 14, 17, 43, 15],
        [5, 150, 120, 1, 151, 121],
        [9, 69, 43, 4, 70, 44],
        [17, 50, 22, 1, 51, 23],
        [2, 42, 14, 19, 43, 15],
        [3, 141, 113, 4, 142, 114],
        [3, 70, 44, 11, 71, 45],
        [17, 47, 21, 4, 48, 22],
        [9, 39, 13, 16, 40, 14],
        [3, 135, 107, 5, 136, 108],
        [3, 67, 41, 13, 68, 42],
        [15, 54, 24, 5, 55, 25],
        [15, 43, 15, 10, 44, 16],
        [4, 144, 116, 4, 145, 117],
        [17, 68, 42],
        [17, 50, 22, 6, 51, 23],
        [19, 46, 16, 6, 47, 17],
        [2, 139, 111, 7, 140, 112],
        [17, 74, 46],
        [7, 54, 24, 16, 55, 25],
        [34, 37, 13],
        [4, 151, 121, 5, 152, 122],
        [4, 75, 47, 14, 76, 48],
        [11, 54, 24, 14, 55, 25],
        [16, 45, 15, 14, 46, 16],
        [6, 147, 117, 4, 148, 118],
        [6, 73, 45, 14, 74, 46],
        [11, 54, 24, 16, 55, 25],
        [30, 46, 16, 2, 47, 17],
        [8, 132, 106, 4, 133, 107],
        [8, 75, 47, 13, 76, 48],
        [7, 54, 24, 22, 55, 25],
        [22, 45, 15, 13, 46, 16],
        [10, 142, 114, 2, 143, 115],
        [19, 74, 46, 4, 75, 47],
        [28, 50, 22, 6, 51, 23],
        [33, 46, 16, 4, 47, 17],
        [8, 152, 122, 4, 153, 123],
        [22, 73, 45, 3, 74, 46],
        [8, 53, 23, 26, 54, 24],
        [12, 45, 15, 28, 46, 16],
        [3, 147, 117, 10, 148, 118],
        [3, 73, 45, 23, 74, 46],
        [4, 54, 24, 31, 55, 25],
        [11, 45, 15, 31, 46, 16],
        [7, 146, 116, 7, 147, 117],
        [21, 73, 45, 7, 74, 46],
        [1, 53, 23, 37, 54, 24],
        [19, 45, 15, 26, 46, 16],
        [5, 145, 115, 10, 146, 116],
        [19, 75, 47, 10, 76, 48],
        [15, 54, 24, 25, 55, 25],
        [23, 45, 15, 25, 46, 16],
        [13, 145, 115, 3, 146, 116],
        [2, 74, 46, 29, 75, 47],
        [42, 54, 24, 1, 55, 25],
        [23, 45, 15, 28, 46, 16],
        [17, 145, 115],
        [10, 74, 46, 23, 75, 47],
        [10, 54, 24, 35, 55, 25],
        [19, 45, 15, 35, 46, 16],
        [17, 145, 115, 1, 146, 116],
        [14, 74, 46, 21, 75, 47],
        [29, 54, 24, 19, 55, 25],
        [11, 45, 15, 46, 46, 16],
        [13, 145, 115, 6, 146, 116],
        [14, 74, 46, 23, 75, 47],
        [44, 54, 24, 7, 55, 25],
        [59, 46, 16, 1, 47, 17],
        [12, 151, 121, 7, 152, 122],
        [12, 75, 47, 26, 76, 48],
        [39, 54, 24, 14, 55, 25],
        [22, 45, 15, 41, 46, 16],
        [6, 151, 121, 14, 152, 122],
        [6, 75, 47, 34, 76, 48],
        [46, 54, 24, 10, 55, 25],
        [2, 45, 15, 64, 46, 16],
        [17, 152, 122, 4, 153, 123],
        [29, 74, 46, 14, 75, 47],
        [49, 54, 24, 10, 55, 25],
        [24, 45, 15, 46, 46, 16],
        [4, 152, 122, 18, 153, 123],
        [13, 74, 46, 32, 75, 47],
        [48, 54, 24, 14, 55, 25],
        [42, 45, 15, 32, 46, 16],
        [20, 147, 117, 4, 148, 118],
        [40, 75, 47, 7, 76, 48],
        [43, 54, 24, 22, 55, 25],
        [10, 45, 15, 67, 46, 16],
        [19, 148, 118, 6, 149, 119],
        [18, 75, 47, 31, 76, 48],
        [34, 54, 24, 34, 55, 25],
        [20, 45, 15, 61, 46, 16]
      ],
      t = function (a, i) {
        const s = {};
        return ((s.totalCount = a), (s.dataCount = i), s);
      },
      r = {},
      n = function (a, i) {
        switch (i) {
          case Bn.L:
            return e[(a - 1) * 4 + 0];
          case Bn.M:
            return e[(a - 1) * 4 + 1];
          case Bn.Q:
            return e[(a - 1) * 4 + 2];
          case Bn.H:
            return e[(a - 1) * 4 + 3];
          default:
            return;
        }
      };
    return (
      (r.getRSBlocks = function (a, i) {
        const s = n(a, i);
        if (typeof s > 'u') throw 'bad rs block @ typeNumber:' + a + '/errorCorrectionLevel:' + i;
        const l = s.length / 3,
          c = [];
        for (let d = 0; d < l; d += 1) {
          const f = s[d * 3 + 0],
            v = s[d * 3 + 1],
            p = s[d * 3 + 2];
          for (let m = 0; m < f; m += 1) c.push(t(v, p));
        }
        return c;
      }),
      r
    );
  })(),
  ws = function () {
    const e = [];
    let t = 0;
    const r = {};
    return (
      (r.getBuffer = function () {
        return e;
      }),
      (r.getAt = function (n) {
        const a = Math.floor(n / 8);
        return ((e[a] >>> (7 - (n % 8))) & 1) == 1;
      }),
      (r.put = function (n, a) {
        for (let i = 0; i < a; i += 1) r.putBit(((n >>> (a - i - 1)) & 1) == 1);
      }),
      (r.getLengthInBits = function () {
        return t;
      }),
      (r.putBit = function (n) {
        const a = Math.floor(t / 8);
        (e.length <= a && e.push(0), n && (e[a] |= 128 >>> (t % 8)), (t += 1));
      }),
      r
    );
  },
  Xh = function (e) {
    const t = Rt.MODE_NUMBER,
      r = e,
      n = {};
    ((n.getMode = function () {
      return t;
    }),
      (n.getLength = function (s) {
        return r.length;
      }),
      (n.write = function (s) {
        const l = r;
        let c = 0;
        for (; c + 2 < l.length;) (s.put(a(l.substring(c, c + 3)), 10), (c += 3));
        c < l.length &&
          (l.length - c == 1
            ? s.put(a(l.substring(c, c + 1)), 4)
            : l.length - c == 2 && s.put(a(l.substring(c, c + 2)), 7));
      }));
    const a = function (s) {
        let l = 0;
        for (let c = 0; c < s.length; c += 1) l = l * 10 + i(s.charAt(c));
        return l;
      },
      i = function (s) {
        if ('0' <= s && s <= '9') return s.charCodeAt(0) - 48;
        throw 'illegal char :' + s;
      };
    return n;
  },
  Qh = function (e) {
    const t = Rt.MODE_ALPHA_NUM,
      r = e,
      n = {};
    ((n.getMode = function () {
      return t;
    }),
      (n.getLength = function (i) {
        return r.length;
      }),
      (n.write = function (i) {
        const s = r;
        let l = 0;
        for (; l + 1 < s.length;) (i.put(a(s.charAt(l)) * 45 + a(s.charAt(l + 1)), 11), (l += 2));
        l < s.length && i.put(a(s.charAt(l)), 6);
      }));
    const a = function (i) {
      if ('0' <= i && i <= '9') return i.charCodeAt(0) - 48;
      if ('A' <= i && i <= 'Z') return i.charCodeAt(0) - 65 + 10;
      switch (i) {
        case ' ':
          return 36;
        case '$':
          return 37;
        case '%':
          return 38;
        case '*':
          return 39;
        case '+':
          return 40;
        case '-':
          return 41;
        case '.':
          return 42;
        case '/':
          return 43;
        case ':':
          return 44;
        default:
          throw 'illegal char :' + i;
      }
    };
    return n;
  },
  Zh = function (e) {
    const t = Rt.MODE_8BIT_BYTE,
      r = Tn.stringToBytes(e),
      n = {};
    return (
      (n.getMode = function () {
        return t;
      }),
      (n.getLength = function (a) {
        return r.length;
      }),
      (n.write = function (a) {
        for (let i = 0; i < r.length; i += 1) a.put(r[i], 8);
      }),
      n
    );
  },
  e0 = function (e) {
    const t = Rt.MODE_KANJI,
      r = Tn.stringToBytes;
    (function (i, s) {
      const l = r(i);
      if (l.length != 2 || ((l[0] << 8) | l[1]) != s) throw 'sjis not supported.';
    })('友', 38726);
    const n = r(e),
      a = {};
    return (
      (a.getMode = function () {
        return t;
      }),
      (a.getLength = function (i) {
        return ~~(n.length / 2);
      }),
      (a.write = function (i) {
        const s = n;
        let l = 0;
        for (; l + 1 < s.length;) {
          let c = ((255 & s[l]) << 8) | (255 & s[l + 1]);
          if (33088 <= c && c <= 40956) c -= 33088;
          else if (57408 <= c && c <= 60351) c -= 49472;
          else throw 'illegal char at ' + (l + 1) + '/' + c;
          ((c = ((c >>> 8) & 255) * 192 + (c & 255)), i.put(c, 13), (l += 2));
        }
        if (l < s.length) throw 'illegal char at ' + (l + 1);
      }),
      a
    );
  },
  gc = function () {
    const e = [],
      t = {};
    return (
      (t.writeByte = function (r) {
        e.push(r & 255);
      }),
      (t.writeShort = function (r) {
        (t.writeByte(r), t.writeByte(r >>> 8));
      }),
      (t.writeBytes = function (r, n, a) {
        ((n = n || 0), (a = a || r.length));
        for (let i = 0; i < a; i += 1) t.writeByte(r[i + n]);
      }),
      (t.writeString = function (r) {
        for (let n = 0; n < r.length; n += 1) t.writeByte(r.charCodeAt(n));
      }),
      (t.toByteArray = function () {
        return e;
      }),
      (t.toString = function () {
        let r = '';
        r += '[';
        for (let n = 0; n < e.length; n += 1) (n > 0 && (r += ','), (r += e[n]));
        return ((r += ']'), r);
      }),
      t
    );
  },
  t0 = function () {
    let e = 0,
      t = 0,
      r = 0,
      n = '';
    const a = {},
      i = function (l) {
        n += String.fromCharCode(s(l & 63));
      },
      s = function (l) {
        if (l < 0) throw 'n:' + l;
        if (l < 26) return 65 + l;
        if (l < 52) return 97 + (l - 26);
        if (l < 62) return 48 + (l - 52);
        if (l == 62) return 43;
        if (l == 63) return 47;
        throw 'n:' + l;
      };
    return (
      (a.writeByte = function (l) {
        for (e = (e << 8) | (l & 255), t += 8, r += 1; t >= 6;) (i(e >>> (t - 6)), (t -= 6));
      }),
      (a.flush = function () {
        if ((t > 0 && (i(e << (6 - t)), (e = 0), (t = 0)), r % 3 != 0)) {
          const l = 3 - (r % 3);
          for (let c = 0; c < l; c += 1) n += '=';
        }
      }),
      (a.toString = function () {
        return n;
      }),
      a
    );
  },
  r0 = function (e) {
    const t = e;
    let r = 0,
      n = 0,
      a = 0;
    const i = {};
    i.read = function () {
      for (; a < 8;) {
        if (r >= t.length) {
          if (a == 0) return -1;
          throw 'unexpected end of file./' + a;
        }
        const c = t.charAt(r);
        if (((r += 1), c == '=')) return ((a = 0), -1);
        if (c.match(/^\s$/)) continue;
        ((n = (n << 6) | s(c.charCodeAt(0))), (a += 6));
      }
      const l = (n >>> (a - 8)) & 255;
      return ((a -= 8), l);
    };
    const s = function (l) {
      if (65 <= l && l <= 90) return l - 65;
      if (97 <= l && l <= 122) return l - 97 + 26;
      if (48 <= l && l <= 57) return l - 48 + 52;
      if (l == 43) return 62;
      if (l == 47) return 63;
      throw 'c:' + l;
    };
    return i;
  },
  n0 = function (e, t) {
    const r = e,
      n = t,
      a = new Array(e * t),
      i = {};
    ((i.setPixel = function (d, f, v) {
      a[f * r + d] = v;
    }),
      (i.write = function (d) {
        (d.writeString('GIF87a'),
          d.writeShort(r),
          d.writeShort(n),
          d.writeByte(128),
          d.writeByte(0),
          d.writeByte(0),
          d.writeByte(0),
          d.writeByte(0),
          d.writeByte(0),
          d.writeByte(255),
          d.writeByte(255),
          d.writeByte(255),
          d.writeString(','),
          d.writeShort(0),
          d.writeShort(0),
          d.writeShort(r),
          d.writeShort(n),
          d.writeByte(0));
        const f = 2,
          v = l(f);
        d.writeByte(f);
        let p = 0;
        for (; v.length - p > 255;) (d.writeByte(255), d.writeBytes(v, p, 255), (p += 255));
        (d.writeByte(v.length - p), d.writeBytes(v, p, v.length - p), d.writeByte(0), d.writeString(';'));
      }));
    const s = function (d) {
        const f = d;
        let v = 0,
          p = 0;
        const m = {};
        return (
          (m.write = function (x, D) {
            if (x >>> D) throw 'length over';
            for (; v + D >= 8;) (f.writeByte(255 & ((x << v) | p)), (D -= 8 - v), (x >>>= 8 - v), (p = 0), (v = 0));
            ((p = (x << v) | p), (v = v + D));
          }),
          (m.flush = function () {
            v > 0 && f.writeByte(p);
          }),
          m
        );
      },
      l = function (d) {
        const f = 1 << d,
          v = (1 << d) + 1;
        let p = d + 1;
        const m = c();
        for (let $ = 0; $ < f; $ += 1) m.add(String.fromCharCode($));
        (m.add(String.fromCharCode(f)), m.add(String.fromCharCode(v)));
        const x = gc(),
          D = s(x);
        D.write(f, p);
        let _ = 0,
          I = String.fromCharCode(a[_]);
        for (_ += 1; _ < a.length;) {
          const $ = String.fromCharCode(a[_]);
          ((_ += 1),
            m.contains(I + $)
              ? (I = I + $)
              : (D.write(m.indexOf(I), p), m.size() < 4095 && (m.size() == 1 << p && (p += 1), m.add(I + $)), (I = $)));
        }
        return (D.write(m.indexOf(I), p), D.write(v, p), D.flush(), x.toByteArray());
      },
      c = function () {
        const d = {};
        let f = 0;
        const v = {};
        return (
          (v.add = function (p) {
            if (v.contains(p)) throw 'dup key:' + p;
            ((d[p] = f), (f += 1));
          }),
          (v.size = function () {
            return f;
          }),
          (v.indexOf = function (p) {
            return d[p];
          }),
          (v.contains = function (p) {
            return typeof d[p] < 'u';
          }),
          v
        );
      };
    return i;
  },
  a0 = function (e, t, r) {
    const n = n0(e, t);
    for (let l = 0; l < t; l += 1) for (let c = 0; c < e; c += 1) n.setPixel(c, l, r(c, l));
    const a = gc();
    n.write(a);
    const i = t0(),
      s = a.toByteArray();
    for (let l = 0; l < s.length; l += 1) i.writeByte(s[l]);
    return (i.flush(), 'data:image/gif;base64,' + i);
  };
Tn.stringToBytes;
var i0 = U('<div class="sim-banner" style="color: var(--danger); border-color: var(--danger)"> </div>'),
  o0 = U(
    '<div class="panel clean"><strong>Verified APK:</strong> <span class="mono"> </span> <span class="badge active"> </span> <div class="tiny mono"> </div> <div class="tiny muted">application ID verified by scripts/verify-apk.sh (apksigner verify): com.timeledger.app</div> <a class="primary" download="">Download verified APK</a></div>'
  ),
  s0 = U(
    '<div class="panel clean"><div class="tiny mono"> </div> <div class="tiny mono"> </div> <div class="tiny mono"> </div> <div> </div></div>'
  ),
  l0 = U(
    `<div class="panel"><h3>Android build artifacts</h3> <!> <div class="panel clean"><strong>Bootstrap Package — install the CI build for the native app</strong> <div class="tiny" style="color: var(--warn)">Not an installable APK.</div> <div class="tiny mono"> </div> <div class="tiny muted"> </div> <button class="primary">Download Bootstrap Package</button></div> <p class="tiny muted">Every value on this page is computed from the real artifact bytes at build time. No APK URL, signing
        state or checksum is invented. A supplied APK is accepted only when scripts/verify-apk.sh confirms
        apksigner verify and application ID com.timeledger.app.</p></div> <div class="panel"><h3>Verify checksum</h3> <p class="tiny muted">Select an artifact file — its SHA-256 is computed in your browser with WebCrypto.</p> <input type="file" aria-label="Artifact to verify"/> <!></div> <div class="panel"><h3>QR code</h3> <div class="row" style="align-items: flex-start"><div class="panel clean" style="background: #fff; padding: 0.6rem"></div> <p class="tiny muted" style="flex: 1">This QR encodes the URL of the real bundled Bootstrap Package on this origin (a same-origin artifact
          that resolves). It is generated by a pinned deterministic QR generator (qrcode-generator, MIT — see
          THIRD_PARTY_NOTICES.md). It is not a link to a CI or deployment URL.</p></div></div>`,
    1
  ),
  c0 = U('<div class="col" style="gap: 0.9rem"><!></div>');
function u0(e, t) {
  gt(t, !0);
  let r = O(null),
    n = O(null),
    a = O(null),
    i = O('');
  ea(async () => {
    try {
      const m = await fetch('/apk-hub-manifest.json');
      if (!m.ok) throw new Error(`manifest not found (HTTP ${m.status}) — run npm run apk-hub`);
      (w(r, await m.json(), !0), s());
    } catch (m) {
      w(n, String(m?.message ?? m), !0);
    }
  });
  function s() {
    if (!o(r)) return;
    const m = `${location.origin}/apk-hub/${o(r).bootstrapPackage.filename}`,
      x = Tn(0, 'M');
    (x.addData(m), x.make(), w(i, x.createSvgTag({ cellSize: 3, margin: 4, scalable: !0 }), !0));
  }
  async function l(m) {
    const x = m.target.files?.[0];
    if (!x) return;
    const D = new Uint8Array(await x.arrayBuffer()),
      _ = await crypto.subtle.digest('SHA-256', D),
      I = [...new Uint8Array(_)].map((E) => E.toString(16).padStart(2, '0')).join(''),
      $ = o(r)?.apk?.sha256 ?? o(r)?.bootstrapPackage?.sha256;
    (w(a, { file: x.name, hex: I, expected: $, match: I === $ }, !0),
      Ne(I === $ ? 'Checksum matches the manifest' : 'Checksum does NOT match', I === $ ? 'success' : 'warn'));
  }
  function c() {
    const m = document.createElement('a');
    ((m.href = `/apk-hub/${o(r).bootstrapPackage.filename}`), (m.download = o(r).bootstrapPackage.filename), m.click());
  }
  var d = c0(),
    f = h(d);
  {
    var v = (m) => {
        var x = i0(),
          D = M(x);
        (ee(() => A(D, `APK hub manifest unavailable: ${o(n) ?? ''}`)), R(m, x));
      },
      p = (m) => {
        var x = l0(),
          D = Tt(x),
          _ = u(h(D), 2);
        {
          var I = (te) => {
            var W = o0(),
              j = u(h(W), 2),
              re = M(j, !0),
              Z = u(j, 2),
              ke = M(Z, !0),
              Ae = u(Z, 2),
              Re = M(Ae),
              ge = u(Ae, 4);
            (ee(() => {
              (A(re, o(r).apk.filename),
                A(ke, o(r).apk.signing === 'debug' ? 'debug build' : 'signed release'),
                A(Re, `SHA-256: ${o(r).apk.sha256 ?? ''}`),
                at(ge, 'href', `/apk-hub/${o(r).apk.filename ?? ''}`));
            }),
              R(te, W));
          };
          ve(_, (te) => {
            o(r).apk && te(I);
          });
        }
        var $ = u(_, 2),
          E = u(h($), 4),
          H = M(E),
          P = u(E, 2),
          Y = M(P),
          y = u(P, 2),
          k = u(D, 2),
          g = u(h(k), 4),
          b = u(g, 2);
        {
          var S = (te) => {
            var W = s0(),
              j = h(W),
              re = M(j, !0),
              Z = u(j, 2),
              ke = M(Z),
              Ae = u(Z, 2),
              Re = M(Ae),
              ge = u(Ae, 2),
              Te = M(ge, !0);
            (ee(() => {
              (A(re, o(a).file),
                A(ke, `computed:  ${o(a).hex ?? ''}`),
                A(Re, `manifest:  ${o(a).expected ?? '(no artifact in manifest)' ?? ''}`),
                Ht(ge, 1, lo(o(a).match ? 'chain-ok' : 'chain-broken')),
                A(Te, o(a).match ? 'MATCH — bytes verified' : 'MISMATCH — this is not the bundled artifact'));
            }),
              R(te, W));
          };
          ve(b, (te) => {
            o(a) && te(S);
          });
        }
        var T = u(k, 2),
          G = u(h(T), 2),
          ae = h(G);
        (hd(ae, () => o(i), !0),
          ee(() => {
            (A(H, `SHA-256: ${o(r).bootstrapPackage.sha256 ?? ''}`),
              A(Y, `Size: ${o(r).bootstrapPackage.sizeBytes ?? ''} bytes · schema ${o(r).schemaVersion ?? ''}`));
          }),
          F('click', y, c),
          F('change', g, l),
          R(m, x));
      };
    ve(f, (m) => {
      o(n) ? m(v) : o(r) && m(p, 1);
    });
  }
  (R(e, d), _t());
}
Dt(['click', 'change']);
var d0 = U(`<div class="panel"><strong>Timer running</strong> <span class="mono tiny"> </span>. Elapsed time is always
          Date.now() − startUtcMs: it survives reloads, tab closure and device sleep without drift.</div>`),
  f0 = U('<span class="badge sim">clock changed</span>'),
  v0 = U('<tr><td> </td><td class="mono tiny"> </td><td class="num"> </td><td><!></td></tr>'),
  p0 = U(
    '<div class="panel"><h3>Recent entries</h3> <table class="data"><thead><tr><th>Description</th><th>Start (UTC)</th><th class="num">Seconds</th><th></th></tr></thead><tbody></tbody></table></div>'
  ),
  h0 = U('<div class="toasts"><div class="toast warn"> <button class="ghost">Switch role</button></div></div>'),
  m0 =
    U(`<div class="app-shell"><header class="chrome"><!> <div class="segmented no-print" role="group" aria-label="Frame preview mode"><button>Desktop</button> <button>Mobile APK Frame Preview</button></div></header> <main><div class="home-hero"><div class="home-start"><input type="text" placeholder="What are you working on? (start within 10 seconds — no sign-in)" maxlength="500" aria-label="Description"/> <button class="primary big-start"> </button></div> <!> <div class="grid-3"><div class="panel"><h3>This week</h3> <div class="mono" style="font-size: 1.35rem"> </div> <div class="tiny muted"> </div></div> <div class="panel"><h3>Workspace</h3> <div class="tiny mono"> </div> <div class="tiny muted">starts empty — no sample data is ever inserted</div></div> <div class="panel"><h3>Roles & presets</h3> <div class="row"><span class="tag"> </span> <span class="tag"> </span> <span class="tag"> </span></div> <div class="tiny muted">switch in Settings — immediate, never loses work</div></div></div> <div class="scope-note">TIME-LEDGER does not provide tax advice, tax-compliance verification, payment processing,
        accounting-ledger integration, multi-currency exchange conversion, automatic background tracking,
        operating-system idle detection, two-way calendar sync, or app-generated PDF files. Invoices are
        printed or saved as PDF through the browser or system print dialog. Every feature is free — no
        subscriptions, paywalls, required accounts or default cloud connections. The app works in airplane
        mode after its first load.</div> <!></div></main> <!> <!></div>`);
function g0(e, t) {
  gt(t, !0);
  const r = () => fo(i, '$push', n),
    [n, a] = vo(),
    i = wo(0, { stiffness: 0.25, damping: 0.62 });
  Fr(() => {
    const L = C.drawer !== null ? 1 : 0;
    if (C.reducedMotion || C.motionIntensity === 0) i.set(L, { instant: !0 });
    else {
      const me = C.motionIntensity / 100;
      i.set(L, { stiffness: 0.16 + 0.3 * me, damping: 0.5 + 0.25 * me });
    }
  });
  const s = $e(() => `transform: scale(${1 - 0.06 * r()}); border-radius: ${28 * r()}px; filter: blur(${8 * r()}px);`),
    l = $e(() => Kr(le.entries)),
    c = $e(() => {
      const me = Math.floor(C.nowMs / 1e3) - 7 * 86400;
      return o(l)
        .filter((xe) => xe.endUtcSec > me)
        .reduce((xe, _e) => xe + Math.max(0, _e.endUtcSec - _e.startUtcSec), 0);
    });
  let d = O(''),
    f = O(!1);
  async function v() {
    le.activeTimer ? await bo() : (await _o(o(d), null, null), w(d, ''), w(f, !0));
  }
  async function p(L) {
    ((C.frame = L), await or('frame', L));
  }
  const m = {
      timesheet: 'Timesheet',
      directory: 'Directory',
      invoices: 'Invoices',
      rounding: 'Rounding Lab',
      audit: 'Overlap Auditor & Gap Finder',
      focus: 'Focus Sessions',
      export: 'Export, Import & Backup',
      sync: 'Sync & Merge Lab',
      settings: 'Settings & Help',
      admin: 'Admin Inspector',
      apk: 'APK Hub'
    },
    x = {
      standard: new Set(['timesheet', 'directory', 'export', 'settings']),
      pro: new Set(['timesheet', 'directory', 'invoices', 'rounding', 'audit', 'focus', 'export', 'settings']),
      admin: new Set([
        'timesheet',
        'directory',
        'invoices',
        'rounding',
        'audit',
        'focus',
        'export',
        'sync',
        'settings',
        'admin',
        'apk'
      ])
    };
  function D(L) {
    return L === null ? !0 : (x[C.role]?.has(L) ?? !0);
  }
  var _ = m0(),
    I = h(_),
    $ = h(I);
  Af($, {});
  var E = u($, 2),
    H = h(E),
    P = u(H, 2),
    Y = u(I, 2);
  let y;
  var k = h(Y),
    g = h(k),
    b = h(g),
    S = u(b, 2),
    T = M(S, !0),
    G = u(g, 2);
  {
    var ae = (L) => {
      var me = d0(),
        xe = u(h(me)),
        _e = u(xe),
        ue = M(_e, !0);
      (ee(
        (be) => {
          (A(
            xe,
            ` since ${be ?? ''} —
          recorded as "${(le.activeTimer.description || 'Unassigned') ?? ''}" with absolute timestamp `
          ),
            A(ue, le.activeTimer.startUtcMs));
        },
        [() => new Date(le.activeTimer.startUtcMs).toLocaleTimeString()]
      ),
        R(L, me));
    };
    ve(G, (L) => {
      le.activeTimer && L(ae);
    });
  }
  var te = u(G, 2),
    W = h(te),
    j = u(h(W), 2),
    re = M(j, !0),
    Z = u(j, 2),
    ke = M(Z),
    Ae = u(W, 2),
    Re = u(h(Ae), 2),
    ge = M(Re),
    Te = u(Ae, 2),
    De = u(h(Te), 2),
    Pe = h(De),
    Ge = M(Pe),
    ze = u(Pe, 2),
    pe = M(ze),
    B = u(ze, 2),
    Q = M(B),
    Ie = u(te, 4);
  {
    var N = (L) => {
      var me = p0(),
        xe = u(h(me), 2),
        _e = u(h(xe));
      (He(
        _e,
        21,
        () => o(l).slice(-6).reverse(),
        (ue) => ue.id,
        (ue, be) => {
          var J = v0(),
            we = h(J),
            Oe = M(we, !0),
            qe = u(we),
            Ke = M(qe, !0),
            Ze = u(qe),
            X = M(Ze, !0),
            Ee = u(Ze),
            se = h(Ee);
          {
            var Me = (ne) => {
              var K = f0();
              R(ne, K);
            };
            ve(se, (ne) => {
              o(be).clockChanged && ne(Me);
            });
          }
          (ee(
            (ne) => {
              (A(Oe, o(be).description || 'Unassigned'), A(Ke, ne), A(X, o(be).endUtcSec - o(be).startUtcSec));
            },
            [() => new Date(o(be).startUtcSec * 1e3).toISOString().slice(0, 19)]
          ),
            R(ue, J));
        }
      ),
        R(L, me));
    };
    ve(Ie, (L) => {
      o(l).length > 0 && L(N);
    });
  }
  var q = u(Y, 2);
  Tf(q, {});
  var z = u(q, 2);
  {
    var he = (L) => {
        var me = so(),
          xe = Tt(me);
        {
          var _e = (se) => {
              er(se, {
                get title() {
                  return m.timesheet;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  Yf(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            ue = (se) => {
              er(se, {
                get title() {
                  return m.directory;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  uv(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            be = (se) => {
              er(se, {
                get title() {
                  return m.invoices;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  Dv(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            J = (se) => {
              er(se, {
                get title() {
                  return m.rounding;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  Bv(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            we = (se) => {
              er(se, {
                get title() {
                  return m.audit;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  Kv(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            Oe = (se) => {
              er(se, {
                get title() {
                  return m.focus;
                },
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  Xv(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            qe = (se) => {
              er(se, {
                get title() {
                  return m.export;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  Wp(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            Ke = (se) => {
              er(se, {
                get title() {
                  return m.sync;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  gh(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            Ze = (se) => {
              er(se, {
                get title() {
                  return m.settings;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  yh(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            X = (se) => {
              er(se, {
                get title() {
                  return m.admin;
                },
                wide: !0,
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  Jh(Me, {});
                },
                $$slots: { default: !0 }
              });
            },
            Ee = (se) => {
              er(se, {
                get title() {
                  return m.apk;
                },
                onclose: () => (C.drawer = null),
                children: (Me, ne) => {
                  u0(Me, {});
                },
                $$slots: { default: !0 }
              });
            };
          ve(xe, (se) => {
            C.drawer === 'timesheet'
              ? se(_e)
              : C.drawer === 'directory'
                ? se(ue, 1)
                : C.drawer === 'invoices'
                  ? se(be, 2)
                  : C.drawer === 'rounding'
                    ? se(J, 3)
                    : C.drawer === 'audit'
                      ? se(we, 4)
                      : C.drawer === 'focus'
                        ? se(Oe, 5)
                        : C.drawer === 'export'
                          ? se(qe, 6)
                          : C.drawer === 'sync'
                            ? se(Ke, 7)
                            : C.drawer === 'settings'
                              ? se(Ze, 8)
                              : C.drawer === 'admin'
                                ? se(X, 9)
                                : C.drawer === 'apk' && se(Ee, 10);
          });
        }
        R(L, me);
      },
      de = $e(() => C.drawer !== null && D(C.drawer)),
      ce = (L) => {
        var me = h0(),
          xe = h(me),
          _e = h(xe),
          ue = u(_e);
        (ee(() =>
          A(
            _e,
            `"${C.drawer ?? ''}" is available in the ${C.drawer === 'sync' || C.drawer === 'admin' || C.drawer === 'apk' ? 'Admin' : 'Pro'} presentation role —
        switch roles in Settings (all features are free). `
          )
        ),
          F('click', ue, async () => {
            ((C.role = C.drawer === 'sync' || C.drawer === 'admin' || C.drawer === 'apk' ? 'admin' : 'pro'),
              await or('role', C.role));
          }),
          R(L, me));
      };
    ve(z, (L) => {
      o(de) ? L(he) : C.drawer !== null && L(ce, 1);
    });
  }
  (ee(
    (L, me, xe, _e) => {
      (at(H, 'aria-pressed', C.frame === 'desktop'),
        at(P, 'aria-pressed', C.frame === 'mobile'),
        (y = Ht(Y, 1, 'work-surface', null, y, { 'depth-pushed': C.drawer !== null })),
        co(Y, o(s)),
        A(T, L),
        A(re, me),
        A(ke, `tracked across ${o(l).length ?? ''} entries`),
        A(
          ge,
          `${xe ?? ''} clients ·
            ${_e ?? ''} projects ·
            ${le.invoices.length ?? ''} invoices`
        ),
        A(Ge, `role: ${C.role ?? ''}`),
        A(pe, `preset: ${C.preset ?? ''}`),
        A(Q, `theme: ${C.theme ?? ''}`));
    },
    [
      () => (le.activeTimer ? `Stop · ${ar(tc() / 1e3)}` : 'Start'),
      () => ar(o(c)),
      () => Xt(le.directory, 'client').length,
      () => Xt(le.directory, 'project').length
    ]
  ),
    F('click', H, () => p('desktop')),
    F('click', P, () => p('mobile')),
    F('keydown', b, (L) => L.key === 'Enter' && v()),
    Le(
      b,
      () => o(d),
      (L) => w(d, L)
    ),
    F('click', S, v),
    R(e, _),
    _t(),
    a());
}
Dt(['click', 'keydown']);
const _0 = `#version 300 es
// liquid-underlay.vert.glsl — full-screen quad for the liquid underlay.
precision highp float;

layout(location = 0) in vec2 a_position;

out vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`,
  b0 = `#version 300 es
// liquid-underlay.frag.glsl — animated liquid gradient underlay (WebGL2).
// Decorative only: never blocks timing or editing; falls back to CSS.
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform float u_intensity;   // 0..1 shader intensity slider (real value)
uniform vec2 u_resolution;
uniform vec2 u_pointer;      // pointer specular tracking, optional
uniform vec3 u_accentA;
uniform vec3 u_accentB;

// Value-noise gradient field (cheap, deterministic).
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(17.0, 9.0);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  float t = u_time * 0.045;
  float field = fbm(p * 2.2 + vec2(t, -t * 0.7));
  float field2 = fbm(p * 3.6 - vec2(t * 0.6, t * 0.4) + field);

  vec3 col = mix(u_accentA, u_accentB, smoothstep(0.25, 0.85, field2));
  col *= 0.22 + 0.55 * field;

  // Pointer specular highlight (soft, decorative).
  vec2 ptr = u_pointer;
  float d = distance(vec2(uv.x * aspect, uv.y), ptr);
  float specular = exp(-d * 5.5) * 0.35 * u_intensity;
  col += vec3(specular);

  col *= 0.35 + 0.75 * u_intensity;

  // Vertical depth shading toward the middle band where content sits.
  col *= 1.0 - 0.35 * smoothstep(0.2, 0.75, abs(uv.y - 0.5) * 2.0);

  outColor = vec4(col, 1.0);
}
`;
function y0(e) {
  let t = null;
  try {
    t = e.getContext('webgl2', { alpha: !1, antialias: !1, powerPreference: 'low-power' });
  } catch {
    t = null;
  }
  if (!t) return null;
  const r = (E, H) => {
      const P = t.createShader(E);
      return (
        t.shaderSource(P, H),
        t.compileShader(P),
        t.getShaderParameter(P, t.COMPILE_STATUS) ? P : (t.deleteShader(P), null)
      );
    },
    n = r(t.VERTEX_SHADER, _0),
    a = r(t.FRAGMENT_SHADER, b0);
  if (!n || !a) return null;
  const i = t.createProgram();
  if ((t.attachShader(i, n), t.attachShader(i, a), t.linkProgram(i), !t.getProgramParameter(i, t.LINK_STATUS)))
    return null;
  t.useProgram(i);
  const s = t.createBuffer();
  (t.bindBuffer(t.ARRAY_BUFFER, s),
    t.bufferData(t.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), t.STATIC_DRAW));
  const l = t.getAttribLocation(i, 'a_position');
  (t.enableVertexAttribArray(l), t.vertexAttribPointer(l, 2, t.FLOAT, !1, 0, 0));
  const c = {
      time: t.getUniformLocation(i, 'u_time'),
      intensity: t.getUniformLocation(i, 'u_intensity'),
      resolution: t.getUniformLocation(i, 'u_resolution'),
      pointer: t.getUniformLocation(i, 'u_pointer'),
      accentA: t.getUniformLocation(i, 'u_accentA'),
      accentB: t.getUniformLocation(i, 'u_accentB')
    },
    d = {
      'dark-obsidian': [
        [0.12, 0.16, 0.32],
        [0.24, 0.18, 0.5]
      ],
      'daylight-frost': [
        [0.55, 0.68, 0.88],
        [0.72, 0.8, 0.95]
      ],
      'darkroom-amber': [
        [0.32, 0.06, 0.05],
        [0.62, 0.16, 0.06]
      ],
      'eco-glass': [
        [0.05, 0.22, 0.16],
        [0.1, 0.42, 0.3]
      ]
    };
  let f = 0,
    v = !1,
    p = 0.7,
    m = [0.5, 0.5],
    x = d['dark-obsidian'],
    D = 0,
    _ = 0;
  const I = performance.now();
  function $(E) {
    if (v) {
      if (D > 0 && E - _ < 1e3 / D - 1) {
        f = requestAnimationFrame($);
        return;
      }
      ((_ = E),
        t.viewport(0, 0, e.width, e.height),
        t.uniform1f(c.time, (E - I) / 1e3),
        t.uniform1f(c.intensity, p),
        t.uniform2f(c.resolution, e.width, e.height),
        t.uniform2f(c.pointer, m[0], m[1]),
        t.uniform3fv(c.accentA, x[0]),
        t.uniform3fv(c.accentB, x[1]),
        t.drawArrays(t.TRIANGLES, 0, 3),
        (f = requestAnimationFrame($)));
    }
  }
  return {
    kind: 'webgl2',
    setTheme(E) {
      x = d[E] ?? d['dark-obsidian'];
    },
    setIntensity(E) {
      p = Math.max(0, Math.min(1, Number(E)));
    },
    setPointer(E, H) {
      m = [Math.max(0, Math.min(1, E)), Math.max(0, Math.min(1, H))];
    },
    setFpsCap(E) {
      D = Number(E) || 0;
    },
    resize() {
      const E = Math.min(window.devicePixelRatio || 1, 1.75);
      ((e.width = Math.max(1, Math.floor(e.clientWidth * E))),
        (e.height = Math.max(1, Math.floor(e.clientHeight * E))));
    },
    start() {
      v || ((v = !0), this.resize(), (f = requestAnimationFrame($)));
    },
    stop() {
      ((v = !1), cancelAnimationFrame(f));
    }
  };
}
var w0 = U('<canvas></canvas>'),
  S0 = U('<div class="css-underlay"></div>'),
  k0 = U(
    '<div class="underlay" aria-hidden="true"><!></div> <div class="grain" aria-hidden="true"><svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><filter id="grain-turb"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"></feTurbulence></filter><rect width="100%" height="100%" filter="url(#grain-turb)"></rect></svg></div>',
    1
  );
function x0(e, t) {
  gt(t, !0);
  let r = O(null),
    n = O(null),
    a = O('css-fallback');
  (ea(() => {
    const f = y0(o(r));
    if (f) {
      (w(n, f, !0), w(a, 'webgl2'), o(n).start());
      const v = () => o(n) && o(n).resize();
      window.addEventListener('resize', v);
      const p = (m) => {
        o(n) && o(n).setPointer(m.clientX / window.innerWidth, 1 - m.clientY / window.innerHeight);
      };
      return (
        window.addEventListener('pointermove', p, { passive: !0 }),
        () => {
          (window.removeEventListener('resize', v), window.removeEventListener('pointermove', p), o(n) && o(n).stop());
        }
      );
    }
  }),
    Fr(() => {
      o(n) &&
        (o(n).setTheme(C.theme),
        o(n).setIntensity(C.shaderIntensity / 100),
        o(n).setFpsCap(C.theme === 'eco-glass' ? 60 : 0));
    }));
  var i = k0(),
    s = Tt(i),
    l = h(s);
  {
    var c = (f) => {
        var v = w0();
        (Nl(
          v,
          (p) => w(r, p),
          () => o(r)
        ),
          R(f, v));
      },
      d = (f) => {
        var v = S0();
        R(f, v);
      };
    ve(l, (f) => {
      o(a) === 'webgl2' ? f(c) : f(d, -1);
    });
  }
  (ee(() => at(s, 'data-renderer', o(a))), R(e, i), _t());
}
var I0 = U('<li role="option"><span> </span> <span class="spacer"></span> <span class="tiny muted"> </span></li>'),
  A0 = U(
    '<div class="palette-overlay" role="presentation"><div class="palette" role="dialog" aria-modal="true" aria-label="Command palette"><input type="text" placeholder="Type a command…" aria-label="Command query"/> <ul role="listbox"></ul></div></div>'
  );
function M0(e, t) {
  gt(t, !0);
  let r = O(''),
    n = O(0);
  const a = [
      { id: 'start', label: 'Start timer', hint: 'Begin a new timer' },
      { id: 'stop', label: 'Stop timer', hint: 'Log the running timer' },
      { id: 'timesheet', label: 'Open timesheet', hint: 'Weekly grid' },
      { id: 'directory', label: 'Open directory', hint: 'Clients and projects' },
      { id: 'invoices', label: 'Open invoices', hint: 'Drafts and issued' },
      { id: 'rounding', label: 'Open Rounding Lab', hint: 'Compare rounding rules' },
      { id: 'audit', label: 'Open Overlap Auditor', hint: 'Overlaps and gaps' },
      { id: 'export', label: 'Open export', hint: 'CSV, JSON, ICS' },
      { id: 'admin', label: 'Open Admin Inspector', hint: 'Local diagnostics' },
      { id: 'theme-obsidian', label: 'Theme: Dark Obsidian', hint: '' },
      { id: 'theme-frost', label: 'Theme: Daylight Frost', hint: '' },
      { id: 'theme-amber', label: 'Theme: Darkroom Amber/Red', hint: '' },
      { id: 'theme-eco', label: 'Theme: Eco-Glass', hint: '' },
      { id: 'frame-mobile', label: 'Frame: Mobile APK Frame Preview', hint: 'Preview only' },
      { id: 'frame-desktop', label: 'Frame: Desktop', hint: '' }
    ],
    i = $e(() => a.filter((v) => v.label.toLowerCase().includes(o(r).trim().toLowerCase())));
  async function s(v) {
    switch (((C.paletteOpen = !1), w(r, ''), w(n, 0), v.id)) {
      case 'start':
        await _o('', null, null);
        break;
      case 'stop':
        await bo();
        break;
      case 'theme-obsidian':
      case 'theme-frost':
      case 'theme-amber':
      case 'theme-eco': {
        const p = {
          'theme-obsidian': 'dark-obsidian',
          'theme-frost': 'daylight-frost',
          'theme-amber': 'darkroom-amber',
          'theme-eco': 'eco-glass'
        }[v.id];
        ((C.theme = p), await or('theme', p));
        break;
      }
      case 'frame-mobile':
        ((C.frame = 'mobile'), await or('frame', 'mobile'));
        break;
      case 'frame-desktop':
        ((C.frame = 'desktop'), await or('frame', 'desktop'));
        break;
      default:
        C.drawer = v.id;
    }
  }
  function l(v) {
    v.key === 'Escape'
      ? (C.paletteOpen = !1)
      : v.key === 'ArrowDown'
        ? (v.preventDefault(), w(n, Math.min(o(n) + 1, o(i).length - 1), !0))
        : v.key === 'ArrowUp'
          ? (v.preventDefault(), w(n, Math.max(o(n) - 1, 0), !0))
          : v.key === 'Enter' && o(i)[o(n)] && (v.preventDefault(), s(o(i)[o(n)]));
  }
  var c = so(),
    d = Tt(c);
  {
    var f = (v) => {
      var p = A0(),
        m = h(p),
        x = h(m),
        D = u(x, 2);
      (He(
        D,
        23,
        () => o(i),
        (_) => _.id,
        (_, I, $) => {
          var E = I0();
          let H;
          var P = h(E),
            Y = M(P, !0),
            y = u(P, 4),
            k = M(y, !0);
          (ee(() => {
            (at(E, 'aria-selected', o($) === o(n)),
              (H = Ht(E, 1, '', null, H, { selected: o($) === o(n) })),
              A(Y, o(I).label),
              A(k, o(I).hint));
          }),
            F('click', E, () => s(o(I))),
            Pn('pointerenter', E, () => w(n, o($), !0)),
            R(_, E));
        }
      ),
        F('click', p, (_) => _.target === _.currentTarget && (C.paletteOpen = !1)),
        F('keydown', x, l),
        Le(
          x,
          () => o(r),
          (_) => w(r, _)
        ),
        R(v, p));
    };
    ve(d, (v) => {
      C.paletteOpen && v(f);
    });
  }
  (R(e, c), _t());
}
Dt(['click', 'keydown']);
var E0 = U(
    '<div class="frame-preview-tag">Mobile APK Frame Preview — live responsive app, not an installed APK; no native permissions implied.</div>'
  ),
  T0 = U('<div class="toasts"><div class="toast warn"> </div></div>'),
  D0 = U('<div class="toasts"><div class="toast">Opening the vault…</div></div>'),
  $0 = U('<div> </div>'),
  C0 = U('<div class="toast"><button class="ghost">Undo delete</button></div>'),
  N0 = U(
    '<div class="palette-overlay" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts"><div class="palette"><div style="padding: 1rem"><h2>Keyboard shortcuts</h2> <p class="tiny"><span class="kbd">Enter</span> in description starts the timer · <span class="kbd">Ctrl/Cmd</span>+<span class="kbd">K</span> command palette · <span class="kbd">Esc</span> closes drawers and overlays · <span class="kbd">←</span><span class="kbd">→</span><span class="kbd">↑</span><span class="kbd">↓</span> navigate the timesheet grid · <span class="kbd">Enter</span> edits a cell · <span class="kbd">Delete</span> removes selected entries (undoable) · <span class="kbd">Tab</span> is trapped inside open drawers.</p> <button class="primary">Close</button></div></div></div>'
  ),
  R0 = U(
    '<div><!> <div><div class="phone-status" aria-hidden="true"><span>TIME-LEDGER</span> <span> </span></div> <div class="phone-viewport"><!> <!> <!></div> <div class="phone-nav" aria-hidden="true"><div class="bar"></div></div></div></div> <!> <div class="toasts" aria-live="polite"><!> <!></div> <!>',
    1
  );
function P0(e, t) {
  (gt(t, !0),
    Fr(() => {
      ((document.documentElement.dataset.theme = C.theme),
        (document.documentElement.dataset.motionIntensity = String(C.motionIntensity)),
        (document.documentElement.dataset.reducedMotion = C.reducedMotion ? 'reduce' : 'no-preference'));
    }),
    ea(async () => {
      (await df(),
        (C.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches),
        window.addEventListener('keydown', (g) => {
          (g.ctrlKey || g.metaKey) &&
            g.key.toLowerCase() === 'k' &&
            (g.preventDefault(), (C.paletteOpen = !C.paletteOpen));
        }));
    }));
  var r = R0(),
    n = Tt(r);
  let a;
  var i = h(n);
  {
    var s = (g) => {
      var b = E0();
      R(g, b);
    };
    ve(i, (g) => {
      C.frame === 'mobile' && g(s);
    });
  }
  var l = u(i, 2);
  let c;
  var d = h(l),
    f = u(h(d), 2),
    v = M(f, !0),
    p = u(d, 2),
    m = h(p);
  x0(m, {});
  var x = u(m, 2);
  {
    var D = (g) => {
        var b = T0(),
          S = h(b),
          T = M(S);
        (ee(() => A(T, `Vault failed to open: ${C.bootError ?? ''}`)), R(g, b));
      },
      _ = (g) => {
        var b = D0();
        R(g, b);
      };
    ve(x, (g) => {
      C.bootError ? g(D) : C.booted || g(_, 1);
    });
  }
  var I = u(x, 2);
  g0(I, {});
  var $ = u(n, 2);
  M0($, {});
  var E = u($, 2),
    H = h(E);
  He(
    H,
    17,
    () => C.toasts,
    (g) => g.id,
    (g, b) => {
      var S = $0(),
        T = M(S, !0);
      (ee(() => {
        (Ht(S, 1, `toast ${o(b).kind ?? ''}`), A(T, o(b).message));
      }),
        R(g, S));
    }
  );
  var P = u(H, 2);
  {
    var Y = (g) => {
      var b = C0(),
        S = M(b);
      (F('click', S, () => C.undoAction?.()), R(g, b));
    };
    ve(P, (g) => {
      C.undoAction && g(Y);
    });
  }
  var y = u(E, 2);
  {
    var k = (g) => {
      var b = N0(),
        S = h(b),
        T = h(S),
        G = u(h(T), 4);
      (F('click', b, () => (C.shortcutsOpen = !1)),
        F('click', S, (ae) => ae.stopPropagation()),
        F('click', G, () => (C.shortcutsOpen = !1)),
        R(g, b));
    };
    ve(y, (g) => {
      C.shortcutsOpen && g(k);
    });
  }
  (ee(
    (g) => {
      ((a = Ht(n, 1, 'frame-stage', null, a, { 'frame-mobile': C.frame === 'mobile' })),
        (c = Ht(l, 1, 'phone-frame', null, c, { plain: C.frame === 'desktop' })),
        A(v, g));
    },
    [() => new Date(C.nowMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })]
  ),
    R(e, r),
    _t());
}
Dt(['click']);
ad(P0, { target: document.getElementById('app') });
'serviceWorker' in navigator &&
  location.protocol === 'https:' &&
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
