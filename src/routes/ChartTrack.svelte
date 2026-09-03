<script lang="ts">
  import type { FeatureCollection } from 'geojson'
  import { chart } from '#lib/chart/chart.svelte.js'
  import { alternateTrack, voyageTrack } from '#lib/chart/track-data.js'

  const SOURCE = 'voyage-tracks'

  const data: FeatureCollection = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { kind: 'alternate' },
        geometry: { type: 'LineString', coordinates: alternateTrack },
      },
      { type: 'Feature', properties: { kind: 'voyage' }, geometry: { type: 'LineString', coordinates: voyageTrack } },
    ],
  }

  /* The voyage track is chart content, not DOM: two dashed line layers drawn into
     the map style, the alternate passage fainter under the main road. An effect is
     the right escape hatch here; there is no element to attach to. */
  $effect(() => {
    const map = chart.map
    if (!map) return
    const add = () => {
      if (map.getSource(SOURCE)) return
      map.addSource(SOURCE, { type: 'geojson', data })
      map.addLayer({
        id: 'voyage-alternate',
        type: 'line',
        source: SOURCE,
        filter: ['==', ['get', 'kind'], 'alternate'],
        paint: { 'line-color': '#1e211c', 'line-width': 1.25, 'line-opacity': 0.18, 'line-dasharray': [2, 4] },
      })
      map.addLayer({
        id: 'voyage-line',
        type: 'line',
        source: SOURCE,
        filter: ['==', ['get', 'kind'], 'voyage'],
        paint: { 'line-color': '#1e211c', 'line-width': 1.5, 'line-opacity': 0.45, 'line-dasharray': [5, 3] },
      })
    }
    if (map.isStyleLoaded()) add()
    else map.on('load', add)
    return () => {
      map.off('load', add)
      /* The map may already be torn down when the cleanup runs */
      try {
        if (map.getLayer('voyage-line')) map.removeLayer('voyage-line')
        if (map.getLayer('voyage-alternate')) map.removeLayer('voyage-alternate')
        if (map.getSource(SOURCE)) map.removeSource(SOURCE)
      } catch {
        /* removed with the map */
      }
    }
  })
</script>
