<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'

  interface Props extends HTMLButtonAttributes {
    variant?: 'primary' | 'ghost' | 'signal'
    size?: 'sm' | 'md' | 'lg'
    /** Renders the button as a link */
    href?: string
    children: Snippet
  }

  let { variant = 'primary', size = 'md', type = 'button', href, class: className, children, ...rest }: Props = $props()

  const sizes = {
    sm: 'px-[18px] py-[9px]',
    md: 'px-7 py-3.5 text-[12px]',
    lg: 'px-[34px] py-[17px] text-[12px]',
  }
  const variants = {
    primary: 'bg-ink text-land hover:border-signal hover:bg-signal hover:text-inset',
    ghost: 'bg-inset text-ink hover:border-signal hover:text-signal',
    signal: 'border-signal bg-signal text-inset hover:border-signal-hover hover:bg-signal-hover',
  }
  const classes = $derived([
    'inline-block cursor-pointer archive-label transition-colors duration-100 chart-border',
    'disabled:cursor-not-allowed disabled:border-ink-faint disabled:bg-ink-faint disabled:text-inset disabled:opacity-45',
    sizes[size],
    variants[variant],
    className,
  ])
</script>

{#if href}
  <a {href} class={classes}>{@render children()}</a>
{:else}
  <button {type} {...rest} class={classes}>
    {@render children()}
  </button>
{/if}
