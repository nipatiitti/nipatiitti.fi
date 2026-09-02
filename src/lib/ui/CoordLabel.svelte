<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    fix?: string
    children: Snippet
  }

  let { fix = 'FIX', children }: Props = $props()
</script>

<div class="archive-label text-ink-soft"><span class="text-signal">{fix}</span> {@render children()}</div>
