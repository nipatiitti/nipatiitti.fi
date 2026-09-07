<script lang="ts">
  import '@fontsource/im-fell-english/400.css'
  import '@fontsource/im-fell-english/400-italic.css'
  import '@fontsource/gudea/400.css'
  import '@fontsource/gudea/400-italic.css'
  import '@fontsource/gudea/700.css'
  import '@fontsource/special-elite/400.css'
  import './layout.css'
  import favicon from '#lib/assets/favicon.svg'
  import { page } from '$app/state'
  import ChartMap from '#lib/chart/ChartMap.svelte'
  import { chart, chartAnchor, sheetScale } from '#lib/chart/chart.svelte.js'
  import { paperLand, paperLift } from '#lib/ui'
  import ChartMiniatures from './ChartMiniatures.svelte'
  import ChartTrack from './ChartTrack.svelte'
  import FleetSheets from './FleetSheets.svelte'
  import SiteHeader from './SiteHeader.svelte'
  import { locationFor, locations } from './locations'

  let { children, data } = $props()

  /* Registry pages plus the data-driven fleet stops loaded by the layout load */
  const allLocations = $derived([...locations, ...data.fleet])

  /* The layout owns the document title; pages stay chrome-free.
     Nav pages get the site suffix, the rest carry their full name as their label. */
  let title = $derived.by(() => {
    const location = locationFor(page.url.pathname, data.fleet)
    return location.nav ? `${location.label} | Nipatiitti` : location.label
  })

  /* Once the map lives, the paper leaves the flow and is glued to the chart by the
     anchor; a spacer keeps the document's scroll height so scrolling stays native.
     The spacer tracks the sheet's projected height, so zooming out shortens the
     scroll range with the paper and zooming in lengthens it.
     Without a map (SSR, no JS, first paint) the static flow layout stands untouched. */
  const anchored = $derived(chart.map !== undefined)
  let paperHeight = $state(0)
  const fix = $derived(locationFor(page.url.pathname, data.fleet))
  const spacerHeight = $derived(paperHeight * sheetScale(chart.zoom ?? fix.zoom, fix.zoom))
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <title>{title}</title>
</svelte:head>

<ChartMap locations={allLocations} />
<ChartTrack />

<!-- The content plane floats over the chart; only papers and chrome catch the pointer -->
<div class="pointer-events-none relative z-10 min-h-dvh">
  <SiteHeader />
  <ChartMiniatures />
  <FleetSheets fleet={data.fleet} />
  {#key page.url.pathname}
    <div
      class={['will-change-transform', anchored && 'fixed top-0 left-0 w-full']}
      {@attach chartAnchor(fix)}
      in:paperLand
      out:paperLift
      bind:clientHeight={paperHeight}
    >
      {@render children()}
    </div>
  {/key}
  {#if anchored}
    <div style:height="{spacerHeight}px" aria-hidden="true"></div>
  {/if}
  <footer
    class="pointer-events-auto fixed bottom-0 left-0 z-20 flex items-baseline gap-x-4 bg-land/85 px-3 py-1.5 backdrop-blur-sm"
  >
    <span class="archive-caption text-ink-faint">Charted in Tampere</span>
    <a href="/design" class="archive-caption text-ink-soft transition-colors duration-100 hover:text-signal">
      Design system
    </a>
  </footer>
</div>
