<script lang="ts">
  import * as maplibregl from 'maplibre-gl'
  import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
  import 'maplibre-gl/dist/maplibre-gl.css'
  import { Protocol } from 'pmtiles'
  import { untrack } from 'svelte'
  import { mapStyle } from './style'

  /* MapLibre v6 is ESM only; bundlers need to be told where its worker chunk lives */
  maplibregl.setWorkerUrl(workerUrl)
  /* The sea_charts source is one static PMTiles archive read by range requests */
  maplibregl.addProtocol('pmtiles', new Protocol().tile)

  interface Props {
    /** Initial center as [lng, lat]. Tampere by default. */
    center?: [number, number]
    /** Initial zoom level. */
    zoom?: number
  }

  let { center = [23.76, 61.5], zoom = 10 }: Props = $props()
</script>

<div
  class="h-full w-full"
  {@attach (container) => {
    /* Untracked: the props only seed the camera, so changing them must not rebuild the map */
    const map = untrack(() => new maplibregl.Map({ container, style: mapStyle(), center, zoom }))
    return () => map.remove()
  }}
></div>
