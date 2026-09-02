<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    kicker?: string
    title?: string
    subtitle?: string
    children?: Snippet
  }

  let { kicker, title, subtitle, children }: Props = $props()
</script>

<!-- At most one Cartouche per view -->
<div
  class="relative m-1.5 bg-inset px-10 pt-[26px] pb-7 text-center chart-border"
  style="box-shadow:0 0 0 4px var(--color-inset), 0 0 0 5px var(--color-ink)"
>
  <span aria-hidden="true" class="absolute -top-0.5 -left-0.5 h-2.5 w-2.5 border-r-[1.5px] border-b-[1.5px] border-ink"
  ></span>
  <span aria-hidden="true" class="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 border-b-[1.5px] border-l-[1.5px] border-ink"
  ></span>
  <span
    aria-hidden="true"
    class="absolute -bottom-0.5 -left-0.5 h-2.5 w-2.5 border-t-[1.5px] border-r-[1.5px] border-ink"
  ></span>
  <span
    aria-hidden="true"
    class="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 border-t-[1.5px] border-l-[1.5px] border-ink"
  ></span>
  {#if kicker}<div class="mb-2 font-label text-caption tracking-[0.2em] text-ink-soft uppercase">{kicker}</div>{/if}
  {#if title}<div class="font-display text-[32px] leading-[1.1]">{title}</div>{/if}
  {#if subtitle}<div class="mt-2.5 inline-block border-t border-hairline pt-2.5 archive-caption text-ink-soft">
      {subtitle}
    </div>{/if}
  {#if children}{@render children()}{/if}
</div>
