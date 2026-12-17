<script>
  /**
   * GooeyDock.svelte — inline SVG gooey filter dock. Every button performs a
   * real action. Magnification uses svelte/motion springs (snapped when the
   * user prefers reduced motion).
   */
  import { spring } from 'svelte/motion';
  import { ui, saveSetting } from '$lib/stores/state.svelte.js';

  const items = [
    { id: null, label: 'Timer', icon: 'M12 6v6l4 2' },
    { id: 'timesheet', label: 'Timesheet', icon: 'M4 6h16M4 12h16M4 18h10' },
    { id: 'directory', label: 'Directory', icon: 'M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8' },
    { id: 'invoices', label: 'Invoices', icon: 'M7 7h10v12H7zM9 7V5h6v2M9 12h6M9 16h4' },
    { id: 'audit', label: 'Audit', icon: 'M12 9v4M12 17h.01M10.3 4.3 2.6 18a1.8 1.8 0 0 0 1.6 2.7h15.6A1.8 1.8 0 0 0 21.4 18L13.7 4.3a1.8 1.8 0 0 0-3.4 0' },
    { id: 'export', label: 'Export', icon: 'M12 3v12M7 10l5 5 5-5M5 21h14' },
    { id: 'settings', label: 'Settings', icon: 'M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1' }
  ];

  /** @type {Record<string, ReturnType<typeof spring<number>>>} */
  const scales = {};
  for (const item of items) {
    scales[item.id ?? 'timer'] = spring(1, { stiffness: 0.35, damping: 0.55 });
  }

  function magnify(id, value) {
    const key = id ?? 'timer';
    if (ui.reducedMotion || ui.motionIntensity === 0) {
      scales[key].set(value, { instant: true });
    } else {
      const factor = ui.motionIntensity / 100;
      scales[key].set(value, {
        stiffness: 0.18 + 0.5 * factor,
        damping: 0.4 + 0.35 * factor
      });
    }
  }

  function activate(id) {
    ui.drawer = ui.drawer === id ? null : id;
    if (id === null) ui.drawer = null;
  }
</script>

<div class="dock-region">
  <svg width="0" height="0" aria-hidden="true" style="position: absolute">
    <filter id="gooey">
      <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
      <feColorMatrix
        in="blur"
        mode="matrix"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -9"
        result="goo"
      />
      <feBlend in="SourceGraphic" in2="goo" />
    </filter>
  </svg>
  <nav class="dock" style="filter: url(#gooey)" aria-label="Main navigation">
    {#each items as item (item.id ?? 'timer')}
      {@const key = item.id ?? 'timer'}
      <button
        class:active={ui.drawer === item.id || (item.id === null && ui.drawer === null)}
        style="transform: scale({$scales[key]})"
        onpointerenter={() => magnify(item.id, 1.16)}
        onpointerleave={() => magnify(item.id, 1)}
        onfocus={() => magnify(item.id, 1.12)}
        onblur={() => magnify(item.id, 1)}
        onclick={() => activate(item.id)}
        aria-label={item.label}
        aria-current={ui.drawer === item.id ? 'page' : undefined}
      >
        <svg class="dock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d={item.icon} />
        </svg>
        <span>{item.label}</span>
      </button>
    {/each}
  </nav>
</div>
