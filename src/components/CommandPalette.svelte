<script>
  /**
   * CommandPalette.svelte — quick command palette (Professional preset).
   * Every command performs a real action.
   */
  import { ui, saveSetting, stopCurrentTimer, startNewTimer } from '$lib/stores/state.svelte.js';

  let query = $state('');
  let selected = $state(0);

  const commands = [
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
  ];

  const filtered = $derived(
    commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()))
  );

  async function run(cmd) {
    ui.paletteOpen = false;
    query = '';
    selected = 0;
    switch (cmd.id) {
      case 'start':
        await startNewTimer('', null, null);
        break;
      case 'stop':
        await stopCurrentTimer();
        break;
      case 'theme-obsidian':
      case 'theme-frost':
      case 'theme-amber':
      case 'theme-eco': {
        const theme = {
          'theme-obsidian': 'dark-obsidian',
          'theme-frost': 'daylight-frost',
          'theme-amber': 'darkroom-amber',
          'theme-eco': 'eco-glass'
        }[cmd.id];
        ui.theme = theme;
        await saveSetting('theme', theme);
        break;
      }
      case 'frame-mobile':
        ui.frame = 'mobile';
        await saveSetting('frame', 'mobile');
        break;
      case 'frame-desktop':
        ui.frame = 'desktop';
        await saveSetting('frame', 'desktop');
        break;
      default:
        ui.drawer = cmd.id;
    }
  }

  function onKeydown(e) {
    if (e.key === 'Escape') {
      ui.paletteOpen = false;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      selected = Math.min(selected + 1, filtered.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selected = Math.max(selected - 1, 0);
    } else if (e.key === 'Enter' && filtered[selected]) {
      e.preventDefault();
      run(filtered[selected]);
    }
  }
</script>

{#if ui.paletteOpen}
  <div class="palette-overlay" role="presentation" onclick={(e) => e.target === e.currentTarget && (ui.paletteOpen = false)}>
    <div class="palette" role="dialog" aria-modal="true" aria-label="Command palette">
      <input
        type="text"
        placeholder="Type a command…"
        bind:value={query}
        onkeydown={onKeydown}
        aria-label="Command query"
        autofocus
      />
      <ul role="listbox">
        {#each filtered as cmd, i (cmd.id)}
          <li
            role="option"
            aria-selected={i === selected}
            class:selected={i === selected}
            onclick={() => run(cmd)}
            onpointerenter={() => (selected = i)}
          >
            <span>{cmd.label}</span>
            <span class="spacer"></span>
            <span class="tiny muted">{cmd.hint}</span>
          </li>
        {/each}
      </ul>
    </div>
  </div>
{/if}
