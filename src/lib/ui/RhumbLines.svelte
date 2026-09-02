<script lang="ts">
  interface Props {
    x?: string
    y?: string
    size?: number
    opacity?: number
  }

  let { x = '78%', y = '30%', size = 340, opacity = 0.35 }: Props = $props()

  // Rhumb lines through the center, every 22.5 degrees, long enough to always reach the card edges
  const rhumbs = Array.from({ length: 8 }, (_, i) => i * 22.5)
  // Degree ticks on the outer ring, every 10 degrees, emphasized every 30
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10)
  // Star points, every 45 degrees, cardinal points longer than intercardinal
  const star = Array.from({ length: 8 }, (_, i) => i * 45)

  const REACH = 4000

  let r = $derived(size / 2)
</script>

<!-- Decorative compass rose with full bleed rhumb lines. The parent needs position:relative and overflow:hidden. One per view. -->
<svg class="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" style="opacity:{opacity}">
  <svg {x} {y} width="1" height="1" overflow="visible">
    {#each rhumbs as angle (angle)}
      <line
        y1={-REACH}
        y2={REACH}
        transform="rotate({angle})"
        stroke="var(--color-ink)"
        stroke-width={angle % 90 === 0 ? 1 : 0.55}
      />
    {/each}

    <circle {r} fill="none" stroke="var(--color-ink)" stroke-width="1" />
    {#each ticks as angle (angle)}
      <line
        y1={-r}
        y2={-r + (angle % 30 === 0 ? 11 : 6)}
        transform="rotate({angle})"
        stroke="var(--color-ink)"
        stroke-width={angle % 30 === 0 ? 1 : 0.6}
      />
    {/each}
    <circle r={r * 0.62} fill="none" stroke="var(--color-ink)" stroke-width="0.8" stroke-dasharray="3 5" />

    {#each star as angle (angle)}
      {@const cardinal = angle % 90 === 0}
      {@const length = cardinal ? r * 0.52 : r * 0.34}
      {@const width = cardinal ? r * 0.07 : r * 0.05}
      {@const color = angle === 0 ? 'var(--color-signal)' : cardinal ? 'var(--color-ink)' : 'var(--color-engraving)'}
      <g transform="rotate({angle})">
        <polygon points="0,{-length} {width},0 0,0" fill={color} />
        <polygon points="0,{-length} {-width},0 0,0" fill="var(--color-inset)" stroke={color} stroke-width="0.7" />
      </g>
    {/each}

    <circle r={r * 0.035} fill="var(--color-ink)" />
    <text
      y={-r * 0.52 - 10}
      text-anchor="middle"
      font-size="13"
      fill="var(--color-signal)"
      font-family="var(--font-label)">N</text
    >
  </svg>
</svg>
