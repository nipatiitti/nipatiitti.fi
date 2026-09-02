<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'

  interface Props extends Omit<HTMLInputAttributes, 'type'> {
    label: string
    checked?: boolean
  }

  let { label, checked = $bindable(false), disabled = false, ...rest }: Props = $props()
</script>

<label class={['inline-flex items-center gap-2.5', disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer']}>
  <input type="checkbox" bind:checked {disabled} {...rest} class="peer sr-only" />
  <span
    aria-hidden="true"
    class={[
      'inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center text-[12px] leading-none text-land chart-border',
      'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal',
      checked ? 'bg-ink' : 'bg-inset',
    ]}>{checked ? '✕' : ''}</span
  >
  <span class="text-body-sm text-ink">{label}</span>
</label>
