<script lang="ts">
  import PaperHeading from '../PaperHeading.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<article class="space-y-6">
  <PaperHeading kicker={data.kicker} title={data.title} />
  <p class="text-body-sm text-ink-soft">
    Every visitor may sign the muster roll. Signing opens once the auth rigging is up.
  </p>
  <ul class="divide-y divide-hairline">
    {#each data.signatures as signature (signature.name)}
      <li class="flex items-baseline justify-between gap-4 py-2.5">
        <span class="font-display text-body italic">{signature.name}</span>
        <span class="archive-caption text-ink-soft">{signature.date}</span>
      </li>
    {/each}
  </ul>
</article>
