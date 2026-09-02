<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    active?: boolean
    onclick?: () => void
    children: Snippet
  }

  let { active = false, onclick, children }: Props = $props()

  let classes = $derived([
    'inline-block border px-3 py-1.5 font-label text-label tracking-[0.06em] uppercase',
    active ? 'border-ink bg-ink text-land' : 'border-hairline bg-inset text-ink-soft',
  ])
</script>

{#if onclick}
  <button type="button" {onclick} class={[classes, 'cursor-pointer']}>{@render children()}</button>
{:else}
  <span class={classes}>{@render children()}</span>
{/if}
