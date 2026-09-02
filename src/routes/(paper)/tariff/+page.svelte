<script lang="ts">
  import PaperHeading from '../PaperHeading.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<article class="space-y-6">
  <PaperHeading kicker={data.kicker} title={data.title} />
  <p class="text-body-sm text-ink-soft">
    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Published rates arrive with the first paying voyage.
  </p>
  <ul class="divide-y divide-hairline">
    {#each data.lines as line (line.service)}
      <li class="flex items-baseline justify-between gap-4 py-2.5">
        <span class="text-body-sm text-ink">{line.service}</span>
        <span class="archive-caption text-ink-soft">{line.rate}</span>
      </li>
    {/each}
  </ul>
</article>
