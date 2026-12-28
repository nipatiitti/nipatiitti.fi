/* The map's MapLibre style: the Maanmittauslaitos taustakartta basemap, committed
   verbatim in basemap.json, plus the nautical archive registered as a source
   that has no layers yet. */

import type { StyleSpecification, VectorSourceSpecification } from 'maplibre-gl'
import { PUBLIC_MML_API_KEY } from '$app/env/public'
import basemap from './basemap.json?raw'

/* The static tile host in front of the map-tiles R2 bucket, shared with
   carta-polaris. Its CORS allowlist must carry this site's origins. */
const TILE_HOST = 'https://map.carta-polaris.fi'

export const mapStyle = (): StyleSpecification => {
  const style = JSON.parse(basemap.replaceAll('{API_KEY}', PUBLIC_MML_API_KEY)) as StyleSpecification
  style.sources.sea_charts = {
    type: 'vector',
    url: `pmtiles://${TILE_HOST}/tiles/sea_charts.pmtiles`,
    attribution: '© Maanmittauslaitos © Väylävirasto © Traficom',
  } satisfies VectorSourceSpecification
  return style
}
