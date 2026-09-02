<script lang="ts">
  import { page } from '$app/state'
  import { chart, chartAnchor } from '#lib/chart/chart.svelte.js'
  import { formatFix, navLocations } from './locations'

  /* The page the visitor is on stands as a real paper, so its cover sheet retires */
  const covers = $derived(navLocations.filter((location) => location.href !== page.url.pathname))
</script>

<!-- Cover sheets lying on the chart at every nav fix. They scale with the camera down
     to the sheet floor, and the real paper grows out of them on navigation. Each one
     duplicates the header nav, so they stay out of the accessibility tree. -->
{#if chart.map}
  {#each covers as location (location.href)}
    <div
      class="fixed top-0 left-0 w-full will-change-transform"
      aria-hidden="true"
      {@attach chartAnchor(location, 0.4)}
    >
      <a
        href={location.href}
        tabindex="-1"
        data-sveltekit-preload-data="hover"
        class="group pointer-events-auto mx-auto mt-28 flex aspect-[3/4] w-64 flex-col items-center justify-center gap-3 bg-land shadow-card"
      >
        <span class="archive-label text-[1.75rem] text-ink transition-colors duration-100 group-hover:text-signal">
          {location.label}
        </span>
        <span class="archive-label text-[0.75rem] text-ink-soft">{formatFix(location)}</span>
      </a>
    </div>
  {/each}
{/if}
