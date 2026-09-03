/* Maps the verbatim MML taustakartta basemap onto the NDS palette. The
   basemap stays an untouched upstream copy; this transform is the whole
   difference between it and the aged-chart look. */

import type { LayerSpecification, StyleSpecification } from 'maplibre-gl'
import { basemapPalette, land } from './palette'

const swapColors = (value: unknown): unknown => {
  if (typeof value === 'string') return basemapPalette[value] ?? value
  if (Array.isArray(value)) return value.map(swapColors)
  return value
}

const recolor = <T extends object>(block: T): T =>
  Object.fromEntries(Object.entries(block).map(([key, value]) => [key, swapColors(value)])) as T

export const applyNdsRestyle = (style: StyleSpecification): StyleSpecification => {
  style.layers = style.layers.map((layer) => {
    /* The blocks are only set where the layer has them: MapLibre's style
       validator rejects a present key holding undefined */
    const restyled = { ...layer } as LayerSpecification
    if ('paint' in restyled && restyled.paint) restyled.paint = recolor(restyled.paint)
    if ('layout' in restyled && restyled.layout) restyled.layout = recolor(restyled.layout)

    /* Upstream bug: unpaved cycleways render only on bridges, leaving
       stray fragments. Hide every variant. */
    if (layer.id.startsWith('kavely- ja pyoratie, paallystamaton')) {
      restyled.layout = { ...restyled.layout, visibility: 'none' }
    }

    /* Road names: the utilitarian body face, haloed to survive ink roads */
    if (layer.id === 'tienimet') {
      restyled.layout = { ...restyled.layout, 'text-font': ['Gudea Regular'] }
      restyled.paint = { ...restyled.paint, 'text-halo-color': land, 'text-halo-width': 1 }
    }

    return restyled
  })
  return style
}
