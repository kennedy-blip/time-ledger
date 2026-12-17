/**
 * nativeBridge.js — native document I/O bridge with real web fallbacks.
 *
 * On Android, Capacitor's DocumentIOPlugin (Kotlin) handles SAF open/save/
 * share and printing. On the web (and when the bridge is absent) every call
 * has a genuine fallback: file input, anchor download, navigator.share where
 * supported, and window.print for invoices. The frame preview grants no
 * native permissions.
 */

function hasPlugin() {
  return Boolean(globalThis.Capacitor?.Plugins?.DocumentIO);
}

export async function openDocument(accept = '.csv,.json,.ics,.zip') {
  if (hasPlugin()) {
    try {
      const res = await globalThis.Capacitor.Plugins.DocumentIO.openDocument({ accept });
      return { source: 'native', ...res };
    } catch (e) {
      return { source: 'native-error', error: String(e?.message ?? e) };
    }
  }
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return resolve({ source: 'web', cancelled: true });
      const text = await file.text();
      resolve({ source: 'web', name: file.name, text, size: file.size });
    };
    input.click();
  });
}

export async function saveDocument(filename, text, mime = 'text/plain') {
  if (hasPlugin()) {
    try {
      return {
        source: 'native',
        ...(await globalThis.Capacitor.Plugins.DocumentIO.saveDocument({ filename, content: text, mime }))
      };
    } catch (e) {
      return { source: 'native-error', error: String(e?.message ?? e) };
    }
  }
  const blob = new Blob([text], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
  return { source: 'web', name: filename };
}

export async function shareDocument(filename, text, mime = 'text/plain') {
  if (hasPlugin()) {
    try {
      return {
        source: 'native',
        ...(await globalThis.Capacitor.Plugins.DocumentIO.shareDocument({ filename, content: text, mime }))
      };
    } catch (e) {
      return { source: 'native-error', error: String(e?.message ?? e) };
    }
  }
  if (navigator.share) {
    try {
      const file = new File([text], filename, { type: mime });
      await navigator.share({ files: [file], title: filename });
      return { source: 'web-share', name: filename };
    } catch (e) {
      return { source: 'web-share-error', error: String(e?.message ?? e) };
    }
  }
  return saveDocument(filename, text, mime);
}

export async function printHtml(html) {
  if (hasPlugin()) {
    try {
      return { source: 'native', ...(await globalThis.Capacitor.Plugins.DocumentIO.printHtml({ html })) };
    } catch (e) {
      return { source: 'native-error', error: String(e?.message ?? e) };
    }
  }
  const win = window.open('', '_blank');
  if (!win) return { source: 'web-error', error: 'pop-up blocked' };
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 250);
  return { source: 'web-print' };
}

export function nativeStatus() {
  return hasPlugin()
    ? 'Native Android bridge present (DocumentIOPlugin)'
    : 'Web fallbacks active (no native bridge) — the frame preview grants no native permissions';
}
