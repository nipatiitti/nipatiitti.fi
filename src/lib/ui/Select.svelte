<script lang="ts">
  import type { HTMLSelectAttributes } from 'svelte/elements'

  interface Props extends HTMLSelectAttributes {
    label?: string
    options?: string[]
    value?: string
  }

  let { label, options = [], value = $bindable(''), ...rest }: Props = $props()
</script>

<label class="block">
  {#if label}<span class="mb-1.5 block archive-label text-ink-soft">{label}</span>{/if}
  <div class="relative">
    <select
      bind:value
      {...rest}
      class="w-full cursor-pointer appearance-none bg-inset px-3.5 py-[11px] pr-9 font-body text-[15px] text-ink chart-border"
    >
      {#each options as option (option)}<option value={option}>{option}</option>{/each}
    </select>
    <span
      aria-hidden="true"
      class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 font-label text-label text-ink-soft"
      >▾</span
    >
  </div>
</label>
