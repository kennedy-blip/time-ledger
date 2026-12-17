<script>
  /**
   * App.svelte — frame preview wrapper, global overlays and boot.
   *
   * Mobile APK Frame Preview renders the SAME live app inside a scaled phone
   * frame with safe-area insets, a status region and a navigation region.
   * Toggling preserves the running timer, typed description, selected week,
   * open drawer and active role because the shell never remounts.
   */
  import { onMount } from 'svelte';
  import { ui, boot, toast } from '$lib/stores/state.svelte.js';
  import AppShell from '$components/AppShell.svelte';
  import Underlay from '$components/Underlay.svelte';
  import CommandPalette from '$components/CommandPalette.svelte';

  // Apply the theme to the document root so the [data-theme] custom-property
  // blocks in app.css actually take effect (and persist across reloads).
  $effect(() => {
    document.documentElement.dataset.theme = ui.theme;
    document.documentElement.dataset.motionIntensity = String(ui.motionIntensity);
    document.documentElement.dataset.reducedMotion = ui.reducedMotion ? 'reduce' : 'no-preference';
  });

  onMount(async () => {
    await boot();
    ui.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ui.paletteOpen = !ui.paletteOpen;
      }
    });
  });
</script>

<div class="frame-stage" class:frame-mobile={ui.frame === 'mobile'}>
  {#if ui.frame === 'mobile'}
    <div class="frame-preview-tag">
      Mobile APK Frame Preview — live responsive app, not an installed APK; no native permissions implied.
    </div>
  {/if}

  <div class="phone-frame" class:plain={ui.frame === 'desktop'}>
    <div class="phone-status" aria-hidden="true">
      <span>TIME-LEDGER</span>
      <span>{new Date(ui.nowMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
    </div>
    <div class="phone-viewport">
      <Underlay />
      {#if ui.bootError}
        <div class="toasts">
          <div class="toast warn">Vault failed to open: {ui.bootError}</div>
        </div>
      {:else if !ui.booted}
        <div class="toasts">
          <div class="toast">Opening the vault…</div>
        </div>
      {/if}
      <AppShell />
    </div>
    <div class="phone-nav" aria-hidden="true"><div class="bar"></div></div>
  </div>
</div>

<CommandPalette />

<div class="toasts" aria-live="polite">
  {#each ui.toasts as t (t.id)}
    <div class="toast {t.kind}">{t.message}</div>
  {/each}
  {#if ui.undoAction}
    <div class="toast">
      <button class="ghost" onclick={() => ui.undoAction?.()}>Undo delete</button>
    </div>
  {/if}
</div>

{#if ui.shortcutsOpen}
  <div class="palette-overlay" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" onclick={() => (ui.shortcutsOpen = false)}>
    <div class="palette" onclick={(e) => e.stopPropagation()}>
      <div style="padding: 1rem">
        <h2>Keyboard shortcuts</h2>
        <p class="tiny">
          <span class="kbd">Enter</span> in description starts the timer ·
          <span class="kbd">Ctrl/Cmd</span>+<span class="kbd">K</span> command palette ·
          <span class="kbd">Esc</span> closes drawers and overlays ·
          <span class="kbd">←</span><span class="kbd">→</span><span class="kbd">↑</span><span class="kbd">↓</span> navigate the timesheet grid ·
          <span class="kbd">Enter</span> edits a cell ·
          <span class="kbd">Delete</span> removes selected entries (undoable) ·
          <span class="kbd">Tab</span> is trapped inside open drawers.
        </p>
        <button class="primary" onclick={() => (ui.shortcutsOpen = false)}>Close</button>
      </div>
    </div>
  </div>
{/if}
