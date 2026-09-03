/* Light sector fans around lighthouses and sector lights, muted to the NDS
   accents. The tiles ship two arc generations: fixed-900m large arcs for
   overview zooms and small arcs for close-up; both fade across z13 -> 13.1
   and the two ramps MUST stay mirrored or the fans double-draw or vanish. */

import type { ExpressionSpecification, LayerSpecification } from 'maplibre-gl'
import { inkFaint, markerGold, ok, signal } from './palette'

/* vari: v = white sector (drawn gold, ink on paper cannot show white light),
   p = red, vi = green */
const sectorColor: ExpressionSpecification = [
  'match',
  ['get', 'vari'],
  'v',
  markerGold,
  'p',
  signal,
  'vi',
  ok,
  markerGold,
]

const isSectorLight: ExpressionSpecification = ['in', ['get', 'tl_symboli'], ['literal', ['1', '2', 'Y', 't']]]

const zoomFade = (stops: [number, number][]): ExpressionSpecification => [
  'interpolate',
  ['linear'],
  ['zoom'],
  ...stops.flat(),
]

const arcs = (suffix: '' | '-small'): LayerSpecification[] => {
  const sourceLayer = suffix ? 'valosektorit_arcs_small' : 'valosektorit_arcs'
  const minzoom = suffix ? 12 : 10
  const fade = (peak: number): ExpressionSpecification =>
    suffix
      ? zoomFade([
          [13, 0],
          [13.1, peak],
        ])
      : zoomFade([
          [10, 0],
          [11, peak * 0.3],
          [12, peak * 0.7],
          [13, peak],
          [13.1, 0],
        ])

  return [
    {
      id: `light-sector-radials${suffix}`,
      source: 'sea_charts',
      'source-layer': sourceLayer,
      type: 'line',
      minzoom,
      filter: ['all', isSectorLight, ['in', ['get', 'arc_type'], ['literal', ['radial_start', 'radial_end']]]],
      paint: {
        'line-color': inkFaint,
        'line-width': 1.5,
        'line-dasharray': [0.5, 1],
        'line-opacity': fade(1),
      },
    },
    {
      id: `light-sector-arcs${suffix}`,
      source: 'sea_charts',
      'source-layer': sourceLayer,
      type: 'line',
      minzoom,
      filter: ['all', isSectorLight, ['==', ['get', 'arc_type'], 'arc']],
      paint: {
        'line-color': sectorColor,
        'line-width': 5,
        'line-opacity': fade(0.8),
      },
    },
    {
      id: `light-sector-triangles${suffix}`,
      source: 'sea_charts',
      'source-layer': sourceLayer,
      type: 'fill',
      minzoom,
      filter: ['all', isSectorLight, ['==', ['get', 'arc_type'], 'triangle']],
      paint: {
        'fill-color': sectorColor,
        'fill-opacity': fade(suffix ? 0.55 : 0.4),
      },
    },
  ]
}

/* Illumination cone on lit leading beacons, rotated to the sector bisector */
const cones: LayerSpecification = {
  id: 'light-sector-cones',
  source: 'sea_charts',
  'source-layer': 'valosektorit_enriched',
  type: 'symbol',
  minzoom: 10,
  filter: ['all', ['==', ['get', 'tl_symboli'], 's'], ['==', ['get', 'tl_valaistu'], 'K']],
  layout: {
    'icon-image': [
      'match',
      ['get', 'vari'],
      'p',
      'symbols:illumination-red',
      'vi',
      'symbols:illumination-green',
      'symbols:illumination-white',
    ],
    'icon-size': 1,
    'icon-anchor': 'top',
    'icon-rotate': ['/', ['+', ['get', 'alkukulma'], ['get', 'loppukulma']], 2],
    'icon-allow-overlap': true,
    'icon-ignore-placement': false,
  },
  paint: {
    'icon-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 1],
  },
}

export const lightSectors: LayerSpecification[] = [...arcs(''), ...arcs('-small'), cones]
