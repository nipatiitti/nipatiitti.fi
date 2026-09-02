<script lang="ts">
  import * as maplibregl from 'maplibre-gl'
  import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
  import 'maplibre-gl/dist/maplibre-gl.css'
  import { afterNavigate } from '$app/navigation'
  import { page } from '$app/state'
  import { untrack } from 'svelte'

  /* MapLibre v6 is ESM only; bundlers need to be told where its worker chunk lives */
  maplibregl.setWorkerUrl(workerUrl)

  interface ChartLocation {
    href: string
    label: string
    lng: number
    lat: number
    zoom: number
    nav: boolean
  }

  interface Props {
    locations: ChartLocation[]
    interactive?: boolean
  }

  let { locations, interactive = false }: Props = $props()

  let map = $state.raw<maplibregl.Map | undefined>(undefined)
  let flying = false
  let lastY = 0
  let ticking = false

  const fixFor = (pathname: string) => locations.find((location) => location.href === pathname) ?? locations[0]

  /* Scroll owns the camera on paper pages: pan in pixel lockstep so each page stays static on the chart */
  const onscroll = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => {
      ticking = false
      const delta = window.scrollY - lastY
      lastY = window.scrollY
      if (!map || flying || interactive || delta === 0) return
      map.panBy([0, delta], { animate: false })
    })
  }

  /* The navigation tap: every route change flies the camera to the new fix.
     MapLibre skips the animation on its own under prefers-reduced-motion. */
  afterNavigate(() => {
    if (!map) return
    lastY = window.scrollY
    const fix = fixFor(page.url.pathname)
    flying = true
    map.flyTo({ center: [fix.lng, fix.lat], zoom: fix.zoom, speed: 0.9 })
    map.once('moveend', () => {
      flying = false
      lastY = window.scrollY
    })
  })

  /* Direct gestures only where the layout allows them (the chart table at /) */
  $effect(() => {
    if (!map) return
    const handlers = [
      map.dragPan,
      map.scrollZoom,
      map.doubleClickZoom,
      map.touchZoomRotate,
      map.keyboard,
      map.dragRotate,
    ]
    for (const handler of handlers) {
      if (interactive) handler.enable()
      else handler.disable()
    }
  })

  /* Markers are pointer conveniences duplicating the header nav, so they are hidden from
     the accessibility tree and the tab order */
  const markerFor = (chart: maplibregl.Map, location: ChartLocation) => {
    const el = document.createElement('a')
    el.href = location.href
    el.textContent = location.label
    el.className =
      'block bg-inset px-2 py-1 archive-caption text-ink shadow-card chart-border transition-colors duration-100 hover:text-signal'
    el.setAttribute('aria-hidden', 'true')
    el.tabIndex = -1
    return new maplibregl.Marker({ element: el }).setLngLat([location.lng, location.lat]).addTo(chart)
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
      const chart = new maplibregl.Map({
        container,
        style: 'https://tiles.openfreemap.org/styles/positron',
        center: [fix.lng, fix.lat],
        zoom: fix.zoom,
        minZoom: 5,
        maxZoom: 16,
      })
      const markers = untrack(() => locations.filter((location) => location.nav)).map((location) =>
        markerFor(chart, location),
      )
      map = chart
      return () => {
        map = undefined
        for (const marker of markers) marker.remove()
        chart.remove()
      }
    }}
  ></div>
</div>
