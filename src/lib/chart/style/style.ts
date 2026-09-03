/* The chart's MapLibre style: the Maanmittauslaitos taustakartta basemap
   (committed verbatim in basemap.json, shared with carta-polaris) mapped onto
   the NDS palette by applyNdsRestyle, under the nautical layers. Glyphs and
   sprites are this site's own committed assets under static/, built by
   `pnpm glyphs` and `pnpm sprites`; MapLibre needs them as absolute URLs, so
   this module is client-only (location.origin). */

import { PUBLIC_MML_API_KEY } from '$app/env/public'
import type { StyleSpecification, VectorSourceSpecification } from 'maplibre-gl'
import basemap from './basemap.json?raw'
import { fairwayAreas, fairwayLabels, fairwayLines } from './fairways'
import { lightSectors } from './light-sectors'
import { applyNdsRestyle } from './restyle'
import { coastAndContours, depthAreas, seamarks } from './sea-layers'
import { soundings } from './soundings'

/* The static tile host in front of the map-tiles R2 bucket, shared with
   carta-polaris. Its CORS allowlist must carry this site's origins. */
const TILE_HOST = 'https://map.carta-polaris.fi'

export const chartStyle = (): StyleSpecification => {
  const style = applyNdsRestyle(JSON.parse(basemap.replaceAll('{API_KEY}', PUBLIC_MML_API_KEY)) as StyleSpecification)
  style.glyphs = `${location.origin}/glyphs/{fontstack}/{range}.pbf`
  style.sprite = [{ id: 'symbols', url: `${location.origin}/sprites/sprites` }]
  style.sources.sea_charts = {
    type: 'vector',
    url: `pmtiles://${TILE_HOST}/tiles/sea_charts.pmtiles`,
    attribution: '© Maanmittauslaitos © Väylävirasto © Traficom',
  } satisfies VectorSourceSpecification
  style.layers.push(
    ...depthAreas,
    ...fairwayAreas,
    ...coastAndContours,
    ...fairwayLines,
    ...lightSectors,
    fairwayLabels,
    soundings,
    ...seamarks,
  )
  return style
}
