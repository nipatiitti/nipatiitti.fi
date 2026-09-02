<script lang="ts">
  import SignalFlag from './SignalFlag.svelte'
  import { flagFor } from './signal-flags'

  interface Props {
    text: string
    size?: string
    decorative?: boolean
  }

  let { text, size = '1em', decorative = false }: Props = $props()

  const uid = $props.id()
  const tipId = `${uid}-tip`

  let decoded = $derived([...text.toUpperCase()].map((char) => ({ char, flag: flagFor(char) })))
  let phonetic = $derived(
    decoded
      .map(({ flag }) => flag?.name)
      .filter(Boolean)
      .join(' '),
  )
</script>

<!-- ICS flag sequence with a decode popup on hover and keyboard focus.
     The popup escapes upward, so keep sequences clear of clipping overflow-hidden ancestors.
     Set decorative when adjacent visible text already spells the word. -->
<!-- The image is intentionally focusable so keyboard users can open the decode popup -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<span
  class="group relative inline-flex items-center gap-[0.2em]"
  role={decorative ? undefined : 'img'}
  aria-label={decorative ? undefined : text}
  aria-hidden={decorative || undefined}
  aria-describedby={decorative ? undefined : tipId}
  tabindex={decorative ? undefined : 0}
  onkeydown={(e) => {
    if (e.key === 'Escape') e.currentTarget.blur()
  }}
>
  {#each decoded as { char, flag }, i (i)}
    {#if flag}
      <SignalFlag {char} {size} />
    {:else if char === ' '}
      <span class="w-[0.4em]"></span>
    {/if}
  {/each}
  <span
    id={tipId}
    role="tooltip"
    class="absolute bottom-full left-1/2 z-10 mb-2 hidden w-max -translate-x-1/2 flex-col gap-0.5 bg-inset px-3 py-2 text-center shadow-card chart-border group-hover:flex group-focus-visible:flex"
  >
    <span class="archive-label text-ink">{text}</span>
    <span class="archive-caption text-ink-soft">{phonetic}</span>
  </span>
</span>
