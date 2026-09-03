<script lang="ts">
  import { ChartRule, Tag } from '#lib/ui'
  import LanguageBar from './LanguageBar.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()

  /* The rig: top languages by bytes, falling back to GitHub's primary language */
  const stack = $derived.by(() => {
    const ranked = Object.entries(data.languages)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2)
      .map(([name]) => name)
    return ranked.length > 0 ? ranked : data.language ? [data.language] : []
  })
</script>

<article class="space-y-6">
  <header class="space-y-5">
    <p class="flex flex-wrap items-baseline gap-x-3 gap-y-1 archive-caption">
      <span class="text-signal">Fleet</span>
      <span class="text-ink-soft">Case study</span>
      <span class="text-ink-soft">{data.year}</span>
      {#if data.topics[0]}<span class="text-marker-gold">{data.topics[0]}</span>{/if}
    </p>
    <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <h2 class="text-h1">{data.title}</h2>
      <span class="flex flex-wrap gap-3">
        <a
          href={data.githubUrl}
          class="bg-inset px-5 py-2.5 archive-label text-ink transition-colors duration-100 chart-border hover:text-signal"
        >
          Open repo <span aria-hidden="true">&#8599;</span>
        </a>
        {#if data.homepage}
          <a
            href={data.homepage}
            class="bg-inset px-5 py-2.5 archive-label text-ink transition-colors duration-100 chart-border hover:text-signal"
          >
            Visit <span aria-hidden="true">&#8599;</span>
          </a>
        {/if}
      </span>
    </div>
    <dl class="grid grid-cols-2 chart-border sm:grid-cols-4">
      <div class="px-4 py-3">
        <dt class="archive-caption text-ink-faint">Stack</dt>
        <dd class="mt-1 flex flex-wrap gap-x-3 archive-label text-ink">
          {#each stack as rig (rig)}<span>{rig}</span>{:else}<span class="text-ink-soft">Unrigged</span>{/each}
        </dd>
      </div>
      <div class="border-l border-ink px-4 py-3">
        <dt class="archive-caption text-ink-faint">Season</dt>
        <dd class="mt-1 archive-label text-ink">{data.year}</dd>
      </div>
      <div class="border-t border-ink px-4 py-3 sm:border-t-0 sm:border-l">
        <dt class="archive-caption text-ink-faint">Status</dt>
        {#if data.inService}
          <dd class="mt-1 archive-label text-ok">In service</dd>
        {:else}
          <dd class="mt-1 archive-label text-ink-soft">Laid up</dd>
        {/if}
      </div>
      <div class="border-t border-l border-ink px-4 py-3 sm:border-t-0">
        <dt class="archive-caption text-ink-faint">Tonnage</dt>
        <dd class="mt-1 archive-label text-ink">{data.stars} stars</dd>
      </div>
    </dl>
    <LanguageBar languages={data.languages} />
    <ChartRule />
  </header>

  {#if data.description}
    <p class="text-body-sm text-ink-soft">{data.description}</p>
  {/if}

  {#if data.topics.length > 0}
    <div class="flex flex-wrap gap-2">
      {#each data.topics as topic (topic)}
        <Tag>{topic}</Tag>
      {/each}
    </div>
  {/if}

  {#if data.readmeHtml}
    <!-- GitHub renders and sanitizes this HTML through its own pipeline -->
    <div class="readme prose max-w-none">
      {@html data.readmeHtml}
    </div>
  {:else}
    <p class="text-body-sm text-ink-soft">This vessel sails without papers. The code on GitHub tells its story.</p>
  {/if}
</article>

<style>
  /* Restyle GitHub's rendered README to NDS paper */
  .readme {
    --tw-prose-body: var(--color-ink);
    --tw-prose-headings: var(--color-ink);
    --tw-prose-lead: var(--color-ink-soft);
    --tw-prose-links: var(--color-signal);
    --tw-prose-bold: var(--color-ink);
    --tw-prose-counters: var(--color-ink-soft);
    --tw-prose-bullets: var(--color-ink-soft);
    --tw-prose-hr: var(--color-hairline);
    --tw-prose-quotes: var(--color-ink-soft);
    --tw-prose-quote-borders: var(--color-hairline);
    --tw-prose-captions: var(--color-ink-faint);
    --tw-prose-code: var(--color-ink);
    --tw-prose-pre-code: var(--color-ink);
    --tw-prose-pre-bg: var(--color-inset);
    --tw-prose-th-borders: var(--color-ink);
    --tw-prose-td-borders: var(--color-hairline);
  }
  .readme :global(pre) {
    overflow-x: auto;
    border: 1.5px solid var(--color-ink);
    border-radius: 0;
  }
  .readme :global(code),
  .readme :global(img) {
    border-radius: 0;
  }
  /* GitHub embeds an octicon anchor link in every heading; it has no place on paper */
  .readme :global(a.anchor) {
    display: none;
  }
</style>
