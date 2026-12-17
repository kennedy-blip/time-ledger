<script>
  /**
   * Drawer.svelte — overlay drawer with Depth Push on the underlying work
   * surface (scale 0.94, radius 28px, blur 8px) driven by svelte/motion
   * springs. Focus trap, Escape-to-close, touch swipe-to-close.
   */
  import { Spring } from 'svelte/motion';
  import { tick } from 'svelte';
  import { ui } from '$lib/stores/state.svelte.js';

  let { title, wide = false, side = 'right', onclose, children } = $props();

  const target = 1;
  const push = new Spring(0, { stiffness: 0.22, damping: 0.6 });

  $effect(() => {
    if (ui.reducedMotion || ui.motionIntensity === 0) {
      push.set(target, { instant: true });
    } else {
      const f = ui.motionIntensity / 100;
      push.set(target, { stiffness: 0.14 + 0.35 * f, damping: 0.45 + 0.3 * f });
    }
  });

  let panel = $state(null);
  let touchStartX = 0;

  function close() {
    onclose?.();
    ui.drawer = null;
  }

  function onKeydown(e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'Tab' && panel) {
      const focusables = panel.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  async function autofocus() {
    await tick();
    const first = panel?.querySelector('input, button, select, textarea');
    first?.focus?.();
  }

  $effect(() => {
    autofocus();
    // expose depth-push metrics for the motion tests
    ui.depthPush = { scale: 0.94, radius: 28, blur: 8, value: push.current };
    return () => {
      ui.depthPush = null;
    };
  });

  function onTouchStart(e) {
    touchStartX = e.touches[0].clientX;
  }
  function onTouchEnd(e) {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (side === 'right' && dx > 90) close();
    if (side === 'left' && dx < -90) close();
  }
</script>

<div
  class="drawer"
  class:wide
  class:left={side === 'left'}
  role="dialog"
  aria-modal="true"
  aria-label={title}
  bind:this={panel}
  onkeydown={onKeydown}
  ontouchstart={onTouchStart}
  ontouchend={onTouchEnd}
  style="opacity: {Math.min(1, push.current * 1.4)}; transform: translateX({(1 - push.current) * (side === 'right' ? 40 : -40)}px);"
  tabindex="-1"
>
  <div class="drawer-header">
    <h2>{title}</h2>
    <div class="row">
      <button class="ghost" onclick={close} aria-label="Close drawer">✕</button>
    </div>
  </div>
  <div class="drawer-body">
    {@render children()}
  </div>
</div>

<style>
  .drawer:focus {
    outline: none;
  }
</style>
