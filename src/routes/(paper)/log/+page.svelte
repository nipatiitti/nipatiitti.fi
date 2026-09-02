<script lang="ts">
  import PaperHeading from '../PaperHeading.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<article class="space-y-6">
  <PaperHeading kicker={data.kicker} title={data.title} />
  <div class="space-y-5">
    {#each data.entries as entry (entry.title)}
      <div class="space-y-1">
        <div class="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 class="text-h3">{entry.title}</h3>
          <span class="archive-caption text-ink-soft">{entry.date}</span>
        </div>
        <p class="text-body-sm text-ink-soft">{entry.blurb}</p>
      </div>
    {/each}
  </div>
</article>
