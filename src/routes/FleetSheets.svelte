<script lang="ts">
  import { page } from '$app/state'
  import { chart, chartAnchor } from '#lib/chart/chart.svelte.js'
  import { formatFix, type FleetStop } from './locations'

  let { fleet }: { fleet: FleetStop[] } = $props()

  /* The project the visitor is reading stands as a real paper, so its sheet retires */
  const sheets = $derived(fleet.filter((location) => location.href !== page.url.pathname))
</script>

<!-- The fleet on the chart: one small cover sheet per project, moored beside the
     voyage track at its berth, oldest at Naantali. Each reads like a miniature
     register card: caption strip, name, rig. The card centers on the anchor pin
     (the fix) and the berth displaces it with the translate property, leaving
     transform to the anchor; being pre-scale pixels, the berth rides the same
     scale floor as the card, so the fleet flanks the road at every zoom. The
     register paper is the accessible path, so like the page miniatures these
     stay out of the accessibility tree. -->
{#if chart.map}
  {#each sheets as sheet (sheet.href)}
    <div class="fixed top-0 left-0 w-full will-change-transform" aria-hidden="true" {@attach chartAnchor(sheet, 0.2)}>
      <a
        href={sheet.href}
        tabindex="-1"
        data-sveltekit-preload-data="hover"
        style:translate="calc({sheet.berth.dx}px - 50%) calc({sheet.berth.dy}px - 50%)"
        class="group pointer-events-auto absolute top-[50dvh] left-1/2 flex aspect-[3/4] w-44 flex-col bg-inset shadow-card chart-border"
      >
        <span
          class="flex items-baseline justify-between border-b border-ink px-2.5 py-1.5 archive-caption text-[0.5625rem] text-ink-soft"
        >
          <span>{sheet.year}</span>
          {#if sheet.stars > 0}<span class="text-signal">{sheet.stars} &#9733;</span>{/if}
        </span>
        <span class="flex flex-1 flex-col items-center justify-center gap-2 px-3 text-center">
          <span
            class="archive-label text-[0.8125rem] break-words text-ink transition-colors duration-100 group-hover:text-signal"
          >
            {sheet.label}
          </span>
          <span class="archive-caption text-[0.5rem] text-ink-faint">{formatFix(sheet)}</span>
        </span>
        {#if sheet.language}
          <span
            class="border-t border-hairline px-2.5 py-1.5 text-center archive-caption text-[0.5625rem] text-ink-faint"
          >
            {sheet.language}
          </span>
        {/if}
      </a>
    </div>
  {/each}
{/if}
