<script lang="ts">
  import { flagFor, flagWidth, outlinePath, type FlagColor } from './signal-flags'

  interface Props {
    char: string
    size?: string
  }

  let { char, size = '1em' }: Props = $props()

  const uid = $props.id()

  const fills: Record<FlagColor, string> = {
    navy: 'var(--color-flag-navy)',
    red: 'var(--color-signal)',
    gold: 'var(--color-marker-gold)',
    ink: 'var(--color-ink)',
    paper: 'var(--color-inset)',
  }

  let flag = $derived(flagFor(char))
</script>

<!-- One muted ICS flag, purely visual. Meaning comes from SignalFlags or adjacent text. -->
{#if flag}
  {@const width = flagWidth[flag.kind]}
  {@const outline = outlinePath[flag.kind]}
  <svg
    viewBox="0 0 {width} 60"
    style="height:{size}; aspect-ratio:{width} / 60"
    class="shrink-0 overflow-visible"
    aria-hidden="true"
  >
    <defs>
      <clipPath id="{uid}-clip"><path d={outline} /></clipPath>
    </defs>
    <g clip-path="url(#{uid}-clip)">
      {#each flag.shapes as shape (shape)}
        {#if shape.kind === 'rect'}
          <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} fill={fills[shape.color]} />
        {:else if shape.kind === 'circle'}
          <circle cx={shape.cx} cy={shape.cy} r={shape.r} fill={fills[shape.color]} />
        {:else if shape.kind === 'polygon'}
          <polygon points={shape.points} fill={fills[shape.color]} />
        {:else}
          <line
            x1={shape.x1}
            y1={shape.y1}
            x2={shape.x2}
            y2={shape.y2}
            stroke={fills[shape.color]}
            stroke-width={shape.width}
          />
        {/if}
      {/each}
    </g>
    <path d={outline} fill="none" stroke="var(--color-ink)" stroke-width="1" vector-effect="non-scaling-stroke" />
  </svg>
{/if}
