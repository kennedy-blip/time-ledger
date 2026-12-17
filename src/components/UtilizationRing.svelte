<script>
  /**
   * UtilizationRing.svelte — billable hours against the weekly target
   * (0–168 h, user-set). Computed from entries; never stored.
   */
  let { billableSeconds = 0, targetHours = 40 } = $props();

  const targetSeconds = $derived(Math.max(0, Math.min(168, Number(targetHours))) * 3600);
  const fraction = $derived(
    targetSeconds <= 0 ? 0 : Math.max(0, Math.min(1, billableSeconds / targetSeconds))
  );
  const pct = $derived(Math.round(fraction * 100));
  const r = 54;
  const circumference = $derived(2 * Math.PI * r);
  const hours = $derived((billableSeconds / 3600).toFixed(1));
</script>

<svg class="util-ring" viewBox="0 0 132 132" role="img" aria-label="Billable utilization {pct}% of target">
  <circle cx="66" cy="66" r={r} fill="none" stroke="rgba(128,140,160,0.25)" stroke-width="11" />
  <circle
    cx="66"
    cy="66"
    r={r}
    fill="none"
    stroke="var(--accent)"
    stroke-width="11"
    stroke-linecap="round"
    stroke-dasharray="{circumference * fraction} {circumference}"
    transform="rotate(-90 66 66)"
  />
  <text class="value" x="66" y="62" text-anchor="middle">{hours}h</text>
  <text x="66" y="82" text-anchor="middle" fill="var(--ink-dim)" font-size="11">of {targetHours}h target</text>
</svg>
