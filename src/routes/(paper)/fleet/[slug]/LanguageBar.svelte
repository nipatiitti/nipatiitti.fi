<script lang="ts">
  interface Props {
    /** Bytes per language, straight from GitHub */
    languages: Record<string, number>
  }

  let { languages }: Props = $props()

  /* Muted chart palette cycled by share rank; the tail lumps into Other */
  const palette = [
    'var(--color-flag-navy)',
    'var(--color-signal)',
    'var(--color-marker-gold)',
    'var(--color-ok)',
    'var(--color-engraving)',
    'var(--color-water-deep)',
  ]

  const segments = $derived.by(() => {
    const ranked = Object.entries(languages).sort(([, a], [, b]) => b - a)
    const total = ranked.reduce((sum, [, bytes]) => sum + bytes, 0)
    if (total === 0) return []
    const named = ranked.slice(0, palette.length)
    const rest = ranked.slice(palette.length).reduce((sum, [, bytes]) => sum + bytes, 0)
    const all = rest > 0 ? [...named, ['Other', rest] as const] : named
    return all.map(([name, bytes], index) => ({
      name,
      share: (bytes / total) * 100,
      color: index < palette.length ? palette[index] : 'var(--color-hairline)',
    }))
  })
</script>

<!-- The cargo manifest by language, like GitHub's breakdown bar in chart colors.
     The legend carries the information; the bar itself is decoration. -->
{#if segments.length > 0}
  <div class="space-y-2">
    <div class="flex h-2.5 w-full overflow-hidden chart-border" aria-hidden="true">
      {#each segments as segment (segment.name)}
        <div style:width="{segment.share}%" style:background={segment.color}></div>
      {/each}
    </div>
    <ul class="flex flex-wrap gap-x-4 gap-y-1">
      {#each segments as segment (segment.name)}
        <li class="flex items-center gap-1.5 archive-caption text-ink-soft">
          <span class="size-2 shrink-0" style:background={segment.color} aria-hidden="true"></span>
          {segment.name}
          {segment.share.toFixed(1)}%
        </li>
      {/each}
    </ul>
  </div>
{/if}
