<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    tone?: 'neutral' | 'signal' | 'gold' | 'ok'
    children: Snippet
  }

  let { tone = 'neutral', children }: Props = $props()

  const tones = {
    neutral: 'bg-water text-ink',
    signal: 'bg-signal text-inset',
    gold: 'bg-marker-gold text-ink',
    ok: 'bg-ok text-inset',
  }
</script>

<span class={['inline-block px-2.5 py-1 font-label text-caption tracking-[0.18em] uppercase', tones[tone]]}
  >{@render children()}</span
>
