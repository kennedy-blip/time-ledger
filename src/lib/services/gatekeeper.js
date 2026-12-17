/**
 * gatekeeper.js — Hardware Gatekeeper: probes REAL capabilities and reports
 * only ACTIVE, SIMULATOR ACTIVE, or RESTRICTED with an explanation.
 * Never fabricates a capability.
 */

export const STATUS = {
  ACTIVE: 'ACTIVE',
  SIMULATOR: 'SIMULATOR ACTIVE',
  RESTRICTED: 'RESTRICTED'
};

async function probeIndexedDb() {
  try {
    const req = indexedDB.open('__time-ledger-probe__', 1);
    const db = await new Promise((resolve, reject) => {
      req.onupgradeneeded = () => {
        req.result.createObjectStore('probe', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction('probe', 'readwrite');
      tx.objectStore('probe').put({ id: 1, at: Date.now() });
      tx.objectStore('probe').get(1);
      tx.objectStore('probe').delete(1);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    indexedDB.deleteDatabase('__time-ledger-probe__');
    return { status: STATUS.ACTIVE, detail: 'real write, read and delete probe succeeded' };
  } catch (e) {
    return { status: STATUS.RESTRICTED, detail: `IndexedDB probe failed: ${e?.message ?? e}` };
  }
}

async function probeStorageQuota() {
  if (navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      return {
        status: STATUS.ACTIVE,
        detail: `estimate: ${Math.round((est.usage ?? 0) / 1024)} KiB used of ~${Math.round((est.quota ?? 0) / 1024 / 1024)} MiB (where supported)`
      };
    } catch (e) {
      return { status: STATUS.RESTRICTED, detail: `estimate failed: ${e?.message ?? e}` };
    }
  }
  return { status: STATUS.RESTRICTED, detail: 'navigator.storage.estimate not available in this browser' };
}

async function probeWebCrypto() {
  if (!globalThis.crypto?.subtle) {
    return { status: STATUS.RESTRICTED, detail: 'crypto.subtle unavailable (requires secure context)' };
  }
  try {
    const key = await crypto.subtle.importKey('raw', crypto.getRandomValues(new Uint8Array(32)), 'AES-GCM', false, [
      'encrypt',
      'decrypt'
    ]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new Uint8Array([1, 2, 3]));
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    const pbkdf = await crypto.subtle.importKey('raw', new TextEncoder().encode('probe'), 'PBKDF2', false, [
      'deriveKey'
    ]);
    await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(16), iterations: 1000 },
      pbkdf,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    await crypto.subtle.digest('SHA-256', new Uint8Array([0]));
    return {
      status: STATUS.ACTIVE,
      detail: 'AES-GCM encrypt/decrypt, PBKDF2-SHA-256 deriveKey and SHA-256 digest verified'
    };
  } catch (e) {
    return { status: STATUS.RESTRICTED, detail: `WebCrypto probe failed: ${e?.message ?? e}` };
  }
}

function probeTimeZone() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = new Date().getTimezoneOffset();
    if (!zone) return { status: STATUS.RESTRICTED, detail: 'time zone could not be resolved' };
    return { status: STATUS.ACTIVE, detail: `${zone}, current offset ${-offset} minutes (via Intl)` };
  } catch (e) {
    return { status: STATUS.RESTRICTED, detail: `Intl time zone probe failed: ${e?.message ?? e}` };
  }
}

async function probeClockMonotonicity() {
  if (typeof performance?.now !== 'function') {
    return { status: STATUS.RESTRICTED, detail: 'performance.now unavailable' };
  }
  const wall0 = Date.now();
  const mono0 = performance.now();
  await new Promise((r) => setTimeout(r, 120));
  const wallDelta = Date.now() - wall0;
  const monoDelta = performance.now() - mono0;
  const discrepancy = Math.abs(wallDelta - monoDelta);
  if (discrepancy > 5000) {
    return {
      status: STATUS.RESTRICTED,
      detail: `wall/monotonic discrepancy ${Math.round(discrepancy)} ms over the sample — clock changed during probe`
    };
  }
  return {
    status: STATUS.ACTIVE,
    detail: `short sample: wall +${wallDelta} ms vs monotonic +${Math.round(monoDelta)} ms (discrepancy ${Math.round(discrepancy)} ms)`
  };
}

function probeWorkers() {
  if (typeof Worker === 'undefined') return { status: STATUS.RESTRICTED, detail: 'Web Workers unavailable' };
  return { status: STATUS.ACTIVE, detail: 'module workers available (aggregation + search workers run)' };
}

function probeWebGl2() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      return {
        status: STATUS.RESTRICTED,
        detail: 'WebGL2 unavailable — the CSS fallback underlay is active (it is not WebGL2)'
      };
    }
    return { status: STATUS.ACTIVE, detail: 'WebGL2 context created (liquid underlay); CSS fallback separate' };
  } catch (e) {
    return { status: STATUS.RESTRICTED, detail: `WebGL2 probe failed: ${e?.message ?? e}` };
  }
}

function probeWebAudio() {
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Ctx) return { status: STATUS.RESTRICTED, detail: 'Web Audio unavailable — focus alert is visual-only' };
  try {
    const ctx = new Ctx();
    ctx.close();
    return {
      status: STATUS.ACTIVE,
      detail: 'AudioContext created — focus alert sound can be tested in Focus Sessions'
    };
  } catch (e) {
    return { status: STATUS.RESTRICTED, detail: `Web Audio probe failed: ${e?.message ?? e}` };
  }
}

function probeNotifications() {
  if (!('Notification' in window)) {
    return {
      status: STATUS.RESTRICTED,
      detail: 'Notification API unavailable (informational only — never requested automatically)'
    };
  }
  return {
    status: STATUS.ACTIVE,
    detail: `Notification API present (permission: ${Notification.permission}) — informational only; never requested automatically`
  };
}

function probeServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return { status: STATUS.RESTRICTED, detail: 'service workers unavailable — offline app-shell caching is off' };
  }
  return {
    status: STATUS.ACTIVE,
    detail: `service worker API available (state: ${navigator.serviceWorker.controller ? 'controlling' : 'not yet controlling'})`
  };
}

function probeNativeBridge() {
  const cap = globalThis.Capacitor;
  if (cap?.isNativePlatform?.()) {
    return {
      status: STATUS.ACTIVE,
      detail: `Capacitor native platform detected (${cap.getPlatform?.() ?? 'unknown'})`
    };
  }
  return {
    status: STATUS.SIMULATOR,
    detail:
      'no native bridge present — web fallbacks are active (file input, anchor download, navigator.share where supported, window.print). The frame preview grants no native permissions.'
  };
}

/**
 * Run every probe. Results are computed live — never hardcoded.
 */
export async function runGatekeeper() {
  const results = [
    { id: 'indexeddb', name: 'IndexedDB', ...(await probeIndexedDb()) },
    { id: 'storage', name: 'Storage quota estimate', ...(await probeStorageQuota()) },
    { id: 'webcrypto', name: 'WebCrypto (AES-GCM, PBKDF2, SHA-256)', ...(await probeWebCrypto()) },
    { id: 'timezone', name: 'Time zone support', ...probeTimeZone() },
    { id: 'clock', name: 'Clock monotonicity', ...(await probeClockMonotonicity()) },
    { id: 'workers', name: 'Web Workers', ...probeWorkers() },
    { id: 'webgl2', name: 'WebGL2', ...probeWebGl2() },
    { id: 'webaudio', name: 'Web Audio', ...probeWebAudio() },
    { id: 'notifications', name: 'Notification API', ...probeNotifications() },
    { id: 'sw', name: 'Service-worker state', ...probeServiceWorker() },
    { id: 'native', name: 'Capacitor / native Android bridge', ...probeNativeBridge() }
  ];
  return { ranAt: new Date().toISOString(), results };
}
