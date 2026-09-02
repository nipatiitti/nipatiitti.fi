<script lang="ts">
  import { Tag } from '#lib/ui'
  import PaperHeading from '../PaperHeading.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<article class="space-y-6">
  <PaperHeading kicker={data.kicker} title={data.title} />
  <p class="text-body-sm text-ink-soft">
    Lorem ipsum dolor sit amet, consectetur adipiscing elit. This page will tell how the vessel is built, from keel to
    masthead, with the full drawings on display.
  </p>
  <div class="space-y-2">
    <span class="archive-caption text-ink-soft">Timbers</span>
    <div class="flex flex-wrap gap-2">
      {#each data.timbers as timber (timber)}
        <Tag>{timber}</Tag>
      {/each}
    </div>
  </div>
</article>
