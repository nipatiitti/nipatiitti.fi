<script lang="ts">
  import * as maplibregl from 'maplibre-gl'
  import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
  import 'maplibre-gl/dist/maplibre-gl.css'
  import { Protocol } from 'pmtiles'
  import { afterNavigate } from '$app/navigation'
  import { page } from '$app/state'
  import { untrack } from 'svelte'
  import { chart, scrollForCamera, sheetScale, type ChartFix } from './chart.svelte'
  import { chartStyle } from './style/style'

  /* MapLibre v6 is ESM only; bundlers need to be told where its worker chunk lives */
  maplibregl.setWorkerUrl(workerUrl)
  /* The sea_charts source is one static PMTiles archive read by range requests */
  maplibregl.addProtocol('pmtiles', new Protocol().tile)

  interface ChartStop extends ChartFix {
    href: string
  }

  interface Props {
    locations: ChartStop[]
  }

  let { locations }: Props = $props()

  let flying = false
  let lastY = 0
  let ticking = false

  const fixFor = (pathname: string) => locations.find((location) => location.href === pathname) ?? locations[0]

  /* Scroll drives the camera on paper pages; the camera drives the papers, so the
     document reads natively while every sheet stays static on the chart */
  const onscroll = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => {
      ticking = false
      const delta = window.scrollY - lastY
      lastY = window.scrollY
      if (!chart.map || flying || delta === 0) return
      chart.map.panBy([0, delta], { animate: false })
    })
  }

  /* The camera drives the scrollbar back: after any move that scroll did not
     cause (a drag, a zoom), the scroll position is set to read the camera out
     again, so scrolling to the top always reveals the paper's top. Scroll-driven
     pans land exactly on the expected value, so for them this is a no-op. */
  const syncScroll = () => {
    const map = chart.map
    if (!map || flying) return
    const fix = fixFor(page.url.pathname)
    const scale = sheetScale(map.getZoom(), fix.zoom)
    const expected = scrollForCamera(map.project([fix.lng, fix.lat]).y, map.getContainer().clientHeight, scale)
    if (Math.abs(expected - window.scrollY) < 1) return
    window.scrollTo(0, expected)
    /* lastY must be what the browser actually applied (it rounds and clamps), so
       the scroll handler sees a delta of exactly zero. A leftover fraction would
       panBy, and MapLibre's easeTo stops every handler, killing a live drag. */
    lastY = window.scrollY
  }

  /* The navigation tap: every route change flies the camera to the new fix.
     MapLibre skips the animation on its own under prefers-reduced-motion. */
  afterNavigate(() => {
    if (!chart.map) return
    lastY = window.scrollY
    const fix = fixFor(page.url.pathname)
    flying = true
    chart.map.flyTo({ center: [fix.lng, fix.lat], zoom: fix.zoom, speed: 1.4 })
    chart.map.once('moveend', () => {
      flying = false
      lastY = window.scrollY
    })
  })

  /* Every gesture is live everywhere. The split on paper pages comes free from
     the layering: papers sit above the map, so a wheel over a paper scrolls the
     document (camera in lockstep), while a wheel over the exposed chart reaches
     the map and zooms it, which is how you sail from paper to paper. */
  $effect(() => {
    const map = chart.map
    if (!map) return
    for (const handler of [map.dragPan, map.doubleClickZoom, map.touchZoomRotate, map.scrollZoom]) handler.enable()
  })

  /* Trackpad pinch arrives as a ctrl wheel, which browsers otherwise turn into
     page zoom; over a paper hand it to the camera so pinching while reading
     zooms the chart. Over the exposed chart MapLibre has already consumed it. */
  const onwheel = (event: WheelEvent) => {
    if (event.defaultPrevented || !event.ctrlKey || !chart.map) return
    event.preventDefault()
    chart.map.zoomTo(chart.map.getZoom() - event.deltaY * 0.01, { duration: 0 })
  }
</script>

<svelte:window {onscroll} />

<!-- The chart behind every page. Pages never touch this; navigation and scroll drive it.
     MapLibre forces position: relative on its container, so the fixed frame is a wrapper. -->
<div class="fixed inset-0" aria-hidden="true">
  <div
    class="h-full w-full"
    {@attach (container) => {
      const fix = untrack(() => fixFor(page.url.pathname))
      const map = new maplibregl.Map({
        container,
        style: chartStyle(),
        center: [fix.lng, fix.lat],
        zoom: fix.zoom,
        minZoom: 5,
        maxZoom: 16,
        /* Papers are flat sheets: the chart stays north-up and unpitched */
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        maxPitch: 0,
        keyboard: false,
      })
      map.touchZoomRotate.disableRotation()
      /* The container is aria-hidden; a focusable canvas inside it would trap tabbing */
      map.getCanvas().tabIndex = -1
      /* The wheel handler above needs to beat the browser's page zoom */
      window.addEventListener('wheel', onwheel, { passive: false })
      /* If the visitor scrolled before the map finished booting, catch the camera up */
      lastY = window.scrollY
      if (lastY) map.panBy([0, lastY], { animate: false })
      map.on('move', syncScroll)
      /* Mirror the zoom into reactive state so the layout can scale the scroll spacer */
      const syncZoom = () => (chart.zoom = map.getZoom())
      map.on('zoom', syncZoom)
      syncZoom()
      chart.map = map
      return () => {
        window.removeEventListener('wheel', onwheel)
        chart.map = undefined
        chart.zoom = undefined
        map.remove()
      }
    }}
  ></div>
</div>
