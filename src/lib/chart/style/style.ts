/* The chart's MapLibre style: the Maanmittauslaitos taustakartta basemap
   (committed verbatim in basemap.json, shared with carta-polaris) under the
   curated sea_charts nautical layers. This module only assembles sources and
   layers; the NDS restyle happens on top of it as its own task. */

import { PUBLIC_MML_API_KEY } from '$app/env/public'
import type { StyleSpecification, VectorSourceSpecification } from 'maplibre-gl'
import basemap from './basemap.json?raw'
import { seaLayers } from './sea-layers'

/* The static tile host in front of the map-tiles R2 bucket, shared with
   carta-polaris. Its CORS allowlist must carry this site's origins. */
const TILE_HOST = 'https://map.carta-polaris.fi'

export const chartStyle = (): StyleSpecification => {
  const style = JSON.parse(basemap.replaceAll('{API_KEY}', PUBLIC_MML_API_KEY)) as StyleSpecification
  style.sprite = [{ id: 'symbols', url: `${TILE_HOST}/sprites/sprites` }]
  style.sources.sea_charts = {
    type: 'vector',
    url: `pmtiles://${TILE_HOST}/tiles/sea_charts.pmtiles`,
    attribution: '© Maanmittauslaitos © Väylävirasto © Traficom',
  } satisfies VectorSourceSpecification
  style.layers.push(...seaLayers)
  return style
}
