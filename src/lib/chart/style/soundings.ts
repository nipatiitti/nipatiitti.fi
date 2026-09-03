/* Depth soundings: the scattered ink numbers that give a chart its texture.
   The text-field is the chart convention ported from carta-polaris: integer
   metres at full size, the decimal digit at half scale, suppressed when the
   fraction is zero. Collision padding keeps them sparse. */

import type { LayerSpecification } from 'maplibre-gl'
import { ink } from './palette'

export const soundings: LayerSpecification = {
  id: 'soundings',
  source: 'sea_charts',
  'source-layer': 'soundings',
  type: 'symbol',
  minzoom: 11,
  layout: {
    'text-field': [
      'format',
      ['to-string', ['floor', ['get', 'DEPTH']]],
      {},
      [
        'case',
        ['!=', ['%', ['*', ['get', 'DEPTH'], 10], 10], 0],
        ['to-string', ['round', ['%', ['*', ['get', 'DEPTH'], 10], 10]]],
        '',
      ],
      { 'font-scale': 0.5 },
    ],
    'text-font': ['IM FELL English Regular'],
    'text-size': ['interpolate', ['linear'], ['zoom'], 11, 7, 14, 13, 16, 16],
    'text-variable-anchor': ['center', 'top', 'bottom', 'left', 'right'],
    'text-radial-offset': 0.5,
    'text-justify': 'auto',
    'text-padding': 8,
    'symbol-spacing': 100,
  },
  paint: {
    'text-color': ink,
    'text-opacity': ['interpolate', ['linear'], ['zoom'], 11.5, 0, 12.5, 0.55, 13.5, 0.9],
  },
}
