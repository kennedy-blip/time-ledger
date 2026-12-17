<script>
  /**
   * Underlay.svelte — WebGL2 liquid underlay with honest CSS fallback.
   * The fallback is labelled "CSS fallback", never "WebGL2".
   */
  import { onMount } from 'svelte';
  import { createLiquidUnderlay } from '$lib/shaders/shader.js';
  import { ui } from '$lib/stores/state.svelte.js';

  let canvas = $state(null);
  /** @type {null | ReturnType<typeof createLiquidUnderlay>} */
  let runner = $state(null);
  let rendererKind = $state('css-fallback');

  onMount(() => {
    const glRunner = createLiquidUnderlay(canvas);
    if (glRunner) {
      runner = glRunner;
      rendererKind = 'webgl2';
      runner.start();
      const onResize = () => runner && runner.resize();
      window.addEventListener('resize', onResize);
      const onPointer = (e) => {
        if (!runner) return;
        runner.setPointer(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
      };
      window.addEventListener('pointermove', onPointer, { passive: true });
      return () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointermove', onPointer);
        runner && runner.stop();
      };
    }
    return undefined;
  });

  $effect(() => {
    if (!runner) return;
    runner.setTheme(ui.theme);
    runner.setIntensity(ui.shaderIntensity / 100);
    runner.setFpsCap(ui.theme === 'eco-glass' ? 60 : 0);
  });
</script>

<div class="underlay" data-renderer={rendererKind} aria-hidden="true">
  {#if rendererKind === 'webgl2'}
    <canvas bind:this={canvas}></canvas>
  {:else}
    <div class="css-underlay"></div>
  {/if}
</div>

<div class="grain" aria-hidden="true">
  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <filter id="grain-turb">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grain-turb)"></rect>
  </svg>
</div>
