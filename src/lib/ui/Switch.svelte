<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'

  interface Props extends Omit<HTMLInputAttributes, 'type' | 'role'> {
    label: string
    checked?: boolean
  }

  let { label, checked = $bindable(false), disabled = false, ...rest }: Props = $props()
</script>

<label class={['inline-flex items-center gap-2.5', disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer']}>
  <input type="checkbox" role="switch" bind:checked {disabled} {...rest} class="peer sr-only" />
  <span
    aria-hidden="true"
    class={[
      'relative inline-block h-[22px] w-10 shrink-0 transition-colors duration-100 chart-border',
      'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal',
      checked ? 'bg-water-deep' : 'bg-inset',
    ]}
  >
    <span
      class={[
        'absolute top-0.5 h-3.5 w-3.5 transition-all duration-100',
        checked ? 'left-5 bg-ink' : 'left-0.5 bg-ink-soft',
      ]}
    ></span>
  </span>
  <span class="text-body-sm text-ink">{label}</span>
</label>
