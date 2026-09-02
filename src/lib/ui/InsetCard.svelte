<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    caption?: string
    captionRight?: string
    hoverable?: boolean
    children: Snippet
  }

  let { caption, captionRight, hoverable = false, children }: Props = $props()
</script>

<div
  class={['bg-inset shadow-card transition-shadow duration-100 chart-border', hoverable && 'hover:shadow-card-hover']}
>
  {#if caption || captionRight}
    <div class="flex justify-between border-b border-ink px-3.5 py-[7px] archive-caption text-ink-soft">
      <span>{caption}</span>
      {#if captionRight}<span class="text-signal">{captionRight}</span>{/if}
    </div>
  {/if}
  <div class="px-[22px] pt-5 pb-6">{@render children()}</div>
</div>
