<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'

  interface Props extends HTMLInputAttributes {
    label?: string
    hint?: string
    value?: string
  }

  let { label, hint, value = $bindable(''), ...rest }: Props = $props()
</script>

<label class="block">
  {#if label}<span class="mb-1.5 block archive-label text-ink-soft">{label}</span>{/if}
  <input bind:value {...rest} class="w-full bg-inset px-3.5 py-[11px] font-body text-[15px] text-ink chart-border" />
  {#if hint}<span class="mt-1 block font-label text-caption tracking-[0.06em] text-ink-faint">{hint}</span>{/if}
</label>
