<script>
  /**
   * ApkHubScreen.svelte — honest APK hub.
   *
   * Shows only real artifact URLs, real SHA-256 values and real CI artifacts.
   * With no verified APK bundled, the primary one-tap action downloads the
   * Bootstrap Package, labelled exactly "Bootstrap Package — install the CI
   * build for the native app" followed by "Not an installable APK."
   * Checksums are verified in the browser with WebCrypto SHA-256.
   */
  import { onMount } from 'svelte';
  import { toast } from '$lib/stores/state.svelte.js';
  import qrcode from 'qrcode-generator';

  let manifest = $state(null);
  let manifestError = $state(null);
  let verifyResult = $state(null);
  let qrSvg = $state('');

  onMount(async () => {
    try {
      const res = await fetch('/apk-hub-manifest.json');
      if (!res.ok) throw new Error(`manifest not found (HTTP ${res.status}) — run npm run apk-hub`);
      manifest = await res.json();
      buildQr();
    } catch (e) {
      manifestError = String(e?.message ?? e);
    }
  });

  function buildQr() {
    if (!manifest) return;
    // Encode a URL only because it resolves to a real bundled, same-origin
    // artifact. Never hard-code CI or deployment URLs.
    const url = `${location.origin}/apk-hub/${manifest.bootstrapPackage.filename}`;
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    qrSvg = qr.createSvgTag({ cellSize: 3, margin: 4, scalable: true });
  }

  async function verifyFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    const expected = manifest?.apk?.sha256 ?? manifest?.bootstrapPackage?.sha256;
    verifyResult = {
      file: file.name,
      hex,
      expected,
      match: hex === expected
    };
    toast(hex === expected ? 'Checksum matches the manifest' : 'Checksum does NOT match', hex === expected ? 'success' : 'warn');
  }

  function downloadBootstrap() {
    const a = document.createElement('a');
    a.href = `/apk-hub/${manifest.bootstrapPackage.filename}`;
    a.download = manifest.bootstrapPackage.filename;
    a.click();
  }
</script>

<div class="col" style="gap: 0.9rem">
  {#if manifestError}
    <div class="sim-banner" style="color: var(--danger); border-color: var(--danger)">
      APK hub manifest unavailable: {manifestError}
    </div>
  {:else if manifest}
    <div class="panel">
      <h3>Android build artifacts</h3>
      {#if manifest.apk}
        <div class="panel clean">
          <strong>Verified APK:</strong> <span class="mono">{manifest.apk.filename}</span>
          <span class="badge active">{manifest.apk.signing === 'debug' ? 'debug build' : 'signed release'}</span>
          <div class="tiny mono">SHA-256: {manifest.apk.sha256}</div>
          <div class="tiny muted">application ID verified by scripts/verify-apk.sh (apksigner verify): com.timeledger.app</div>
          <a class="primary" href="/apk-hub/{manifest.apk.filename}" download>Download verified APK</a>
        </div>
      {/if}
      <div class="panel clean">
        <strong>Bootstrap Package — install the CI build for the native app</strong>
        <div class="tiny" style="color: var(--warn)">Not an installable APK.</div>
        <div class="tiny mono">SHA-256: {manifest.bootstrapPackage.sha256}</div>
        <div class="tiny muted">Size: {manifest.bootstrapPackage.sizeBytes} bytes · schema {manifest.schemaVersion}</div>
        <button class="primary" onclick={downloadBootstrap}>Download Bootstrap Package</button>
      </div>
      <p class="tiny muted">
        Every value on this page is computed from the real artifact bytes at build time. No APK URL, signing
        state or checksum is invented. A supplied APK is accepted only when scripts/verify-apk.sh confirms
        apksigner verify and application ID com.timeledger.app.
      </p>
    </div>

    <div class="panel">
      <h3>Verify checksum</h3>
      <p class="tiny muted">Select an artifact file — its SHA-256 is computed in your browser with WebCrypto.</p>
      <input type="file" onchange={verifyFile} aria-label="Artifact to verify" />
      {#if verifyResult}
        <div class="panel clean">
          <div class="tiny mono">{verifyResult.file}</div>
          <div class="tiny mono">computed:  {verifyResult.hex}</div>
          <div class="tiny mono">manifest:  {verifyResult.expected ?? '(no artifact in manifest)'}</div>
          <div class={verifyResult.match ? 'chain-ok' : 'chain-broken'}>
            {verifyResult.match ? 'MATCH — bytes verified' : 'MISMATCH — this is not the bundled artifact'}
          </div>
        </div>
      {/if}
    </div>

    <div class="panel">
      <h3>QR code</h3>
      <div class="row" style="align-items: flex-start">
        <div class="panel clean" style="background: #fff; padding: 0.6rem">{@html qrSvg}</div>
        <p class="tiny muted" style="flex: 1">
          This QR encodes the URL of the real bundled Bootstrap Package on this origin (a same-origin artifact
          that resolves). It is generated by a pinned deterministic QR generator (qrcode-generator, MIT — see
          THIRD_PARTY_NOTICES.md). It is not a link to a CI or deployment URL.
        </p>
      </div>
    </div>
  {/if}
</div>
