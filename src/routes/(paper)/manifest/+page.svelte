<script lang="ts">
  import { Tag } from '#lib/ui'
  import PaperHeading from '../PaperHeading.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
</script>

<article class="space-y-6">
  <PaperHeading kicker={data.kicker} title={data.title} />
  <p class="text-body-sm text-ink-soft">
    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras venenatis euismod malesuada. Nullam ac erat ante.
    Integer in mauris eu nibh euismod gravida.
  </p>
  <p class="text-body-sm text-ink-soft">
    Duis ac tellus et risus vulputate vehicula. Donec lobortis risus a elit. Etiam tempor, felis vitae luctus porttitor,
    augue elit commodo magna.
  </p>
  <div class="space-y-2">
    <span class="archive-caption text-ink-soft">Cargo aboard</span>
    <div class="flex flex-wrap gap-2">
      {#each data.cargo as item (item)}
        <Tag>{item}</Tag>
      {/each}
    </div>
  </div>
</article>
