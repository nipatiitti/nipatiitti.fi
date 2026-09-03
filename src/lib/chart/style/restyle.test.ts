/* Guards the NDS restyle against upstream drift: if a re-copied basemap.json
   introduces a color that basemapPalette does not cover, or a chart layer is
   authored outside the palette, these tests fail before the map ever renders
   a foreign hue. */

import { describe, expect, it } from 'vitest'
import type { StyleSpecification } from 'maplibre-gl'
import basemap from './basemap.json?raw'
import { fairwayAreas, fairwayLabels, fairwayLines } from './fairways'
import { lightSectors } from './light-sectors'
import * as palette from './palette'
import { applyNdsRestyle } from './restyle'
import { coastAndContours, depthAreas, seamarks } from './sea-layers'
import { soundings } from './soundings'

const { basemapPalette, ...tokens } = palette
const allowed = new Set([...Object.values(tokens), 'transparent', 'hsla(360, 100%, 100%, 0)'])

const isColor = (value: string) => /^(#|hsla?\(|rgba?\(|transparent$)/.test(value)

const collectColors = (value: unknown, found: Set<string>) => {
  if (typeof value === 'string' && isColor(value)) found.add(value)
  else if (Array.isArray(value)) value.forEach((entry) => collectColors(entry, found))
  else if (value && typeof value === 'object') Object.values(value).forEach((entry) => collectColors(entry, found))
}

describe('applyNdsRestyle', () => {
  it('leaves only NDS palette colors in the basemap', () => {
    const style = applyNdsRestyle(JSON.parse(basemap) as StyleSpecification)
    const found = new Set<string>()
    for (const layer of style.layers) {
      collectColors('paint' in layer ? layer.paint : undefined, found)
      collectColors('layout' in layer ? layer.layout : undefined, found)
    }
    expect([...found].filter((color) => !allowed.has(color))).toEqual([])
  })

  it('hides the bridge-only cycleway fragments', () => {
    const style = applyNdsRestyle(JSON.parse(basemap) as StyleSpecification)
    const cycleways = style.layers.filter((layer) => layer.id.startsWith('kavely- ja pyoratie, paallystamaton'))
    expect(cycleways.length).toBeGreaterThan(0)
    for (const layer of cycleways) expect(layer.layout?.visibility).toBe('none')
  })
})

describe('nautical layers', () => {
  it('are authored inside the NDS palette', () => {
    const found = new Set<string>()
    collectColors(
      [
        ...depthAreas,
        ...fairwayAreas,
        ...coastAndContours,
        ...fairwayLines,
        ...lightSectors,
        fairwayLabels,
        soundings,
        ...seamarks,
      ],
      found,
    )
    expect([...found].filter((color) => !allowed.has(color))).toEqual([])
  })
})
