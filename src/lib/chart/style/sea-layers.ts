/* The nautical base of the chart over the sea_charts PMTiles archive:
   depth tints in the 1940-chart grey-greens, the engraved ink coastline and
   contours, and the seamark symbols (their colors live in the recolored
   sprite sheet under static/sprites). Filters ported from carta-polaris
   (VectorMap.svelte); see its vector-infos.md for the attribute dictionary. */

import type { LayerSpecification } from 'maplibre-gl'
import { ink, inkFaint, inkSoft, water, waterDeep, waterDrying } from './palette'

/* Symbol code groups of the turvalaitteet source layer (see carta-polaris
   vector-infos.md for the full attribute dictionary) */
const buoys = ['Q', 'G', 'H', 'J', 'I', 'K', 'O', 'P', 'R', 'M', 'N', 'L', 'W']
const noBase = ['s', 'u', 'w', 'v']
const sectorLights = ['1', '2', 'Y', 't']
const edgeMarks = ['A', 'B', 'C', 'D', 'F', 'E', '5', '6', '7', '8', '9', '0']
const skipSymbols = ['questionmark']

/* Depth tints, deepest darkest: the sea shoals toward paper */
export const depthAreas: LayerSpecification[] = [
  {
    id: 'depth-areas-deep',
    source: 'sea_charts',
    'source-layer': 'depth_areas',
    type: 'fill',
    filter: ['>=', ['to-number', ['get', 'DRVAL1']], 10],
    paint: {
      'fill-color': waterDeep,
      'fill-opacity': 1,
    },
  },
  {
    id: 'depth-areas-mid',
    source: 'sea_charts',
    'source-layer': 'depth_areas',
    type: 'fill',
    filter: ['all', ['<', ['to-number', ['get', 'DRVAL1']], 10], ['>', ['to-number', ['get', 'DRVAL1']], 1]],
    paint: {
      'fill-color': water,
      'fill-opacity': 1,
    },
  },
  {
    id: 'depth-areas-drying',
    source: 'sea_charts',
    'source-layer': 'depth_areas',
    type: 'fill',
    filter: ['<=', ['to-number', ['get', 'DRVAL1']], 1],
    paint: {
      'fill-color': waterDrying,
      'fill-opacity': 1,
    },
  },
]

/* The engraved coastline and the ink contour hierarchy (depth is carried by
   dash pattern and width, never by hue, as on the reference charts) */
export const coastAndContours: LayerSpecification[] = [
  {
    id: 'vesisto_alue_reuna',
    type: 'line',
    source: 'taustakartta',
    'source-layer': 'vesisto_alue',
    paint: {
      'line-color': ink,
      'line-width': 0.8,
      'line-opacity': 0.85,
    },
  },
  {
    id: 'depth-contours-3m',
    source: 'sea_charts',
    'source-layer': 'depth_contours',
    type: 'line',
    filter: ['==', ['get', 'VALDCO'], 3],
    paint: {
      'line-color': inkSoft,
      'line-width': 1.2,
      'line-dasharray': [1, 2],
      'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 0.3, 12, 1],
    },
  },
  {
    id: 'depth-contours-6m',
    source: 'sea_charts',
    'source-layer': 'depth_contours',
    type: 'line',
    filter: ['==', ['get', 'VALDCO'], 6],
    paint: {
      'line-color': inkSoft,
      'line-width': 1.2,
      'line-dasharray': [6, 1.5],
      'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 0.3, 12, 1],
    },
  },
  {
    id: 'depth-contours-other',
    source: 'sea_charts',
    'source-layer': 'depth_contours',
    type: 'line',
    filter: ['in', ['get', 'VALDCO'], ['literal', [10, 15, 20, 30, 40, 50, 100]]],
    paint: {
      'line-color': inkFaint,
      'line-width': 1,
      'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 0.3, 12, 1],
    },
  },
]

/* Seamark symbols: sprite icons carry the ink and the accent colors */
export const seamarks: LayerSpecification[] = [
  {
    id: 'navigation-aids-turvalaitteet-stick',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 10,
    filter: ['!', ['in', ['get', 'symboli'], ['literal', [...buoys, ...sectorLights, ...edgeMarks, ...skipSymbols]]]],
    layout: {
      'icon-image': [
        'match',
        ['get', 'symboli'],
        ['a', 'b'],
        'symbols:port',
        ['c', 'd'],
        'symbols:starboard',
        ['e', 'f'],
        'symbols:north',
        ['g', 'h'],
        'symbols:south',
        ['i', 'j'],
        'symbols:west',
        ['k', 'l'],
        'symbols:east',
        ['p'],
        'symbols:safewater',
        ['q', 'r'],
        'symbols:special-mark',
        ['n'],
        'symbols:danger',
        's',
        'symbols:leading-beacon',
        'u',
        'symbols:radar-mark',
        'w',
        'symbols:kummeli',
        'v',
        'symbols:beacon-tower',
        ['get', 'symboli'],
      ],
      'icon-size': 1,
      'icon-anchor': 'bottom',
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
      /* Sticks fan out -30..+30 degrees by feature id so clustered marks stay
         readable; never-rotated codes are the baseless marks */
      'icon-rotate': [
        'case',
        ['in', ['get', 'symboli'], ['literal', [...noBase]]],
        0,
        ['-', ['*', 15, ['%', ['get', 'id'], 5]], 30],
      ],
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 1],
    },
  },
  {
    id: 'navigation-aids-sector-lights',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 9,
    filter: ['in', ['get', 'symboli'], ['literal', sectorLights]],
    layout: {
      'icon-image': [
        'match',
        ['get', 'symboli'],
        ['2', 'Y'],
        'symbols:sector-light',
        't',
        'symbols:help-sector',
        '1',
        'symbols:lighthouse',
        ['get', 'symboli'],
      ],
      'icon-size': 1,
      'icon-anchor': 'center',
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 10, 1],
    },
  },
  {
    id: 'navigation-aids-turvalaitteet-illumination',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 10,
    filter: [
      'all',
      ['==', ['get', 'valaistu'], 'K'],
      ['!', ['in', ['get', 'symboli'], ['literal', [...sectorLights, 's', ...skipSymbols]]]],
    ],
    layout: {
      'icon-image': [
        'match',
        ['get', 'symboli'],
        ['a', 'b', 'G', '5'],
        'symbols:illumination-red',
        ['d', 'c', 'I', 'J'],
        'symbols:illumination-green',
        'symbols:illumination-white',
      ],
      'icon-size': 1,
      'icon-anchor': 'top',
      'icon-rotate': 45,
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 1],
    },
  },
  {
    id: 'navigation-aids-turvalaitteet-buoy-stick',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 9,
    filter: ['in', ['get', 'symboli'], ['literal', buoys]],
    layout: {
      'icon-image': [
        'match',
        ['get', 'symboli'],
        ['G', 'H'],
        'symbols:port',
        ['I', 'J'],
        'symbols:starboard',
        ['K', 'L'],
        'symbols:north',
        ['M', 'N'],
        'symbols:south',
        ['O', 'P'],
        'symbols:west',
        ['Q', 'R'],
        'symbols:east',
        'W',
        'symbols:special-mark',
        ['get', 'symboli'],
      ],
      'icon-size': 1,
      'icon-anchor': 'bottom',
      'icon-offset': [0, -2],
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
      'icon-rotate': ['-', ['*', 15, ['%', ['get', 'id'], 5]], 30],
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 10, 1],
    },
  },
  {
    id: 'navigation-aids-turvalaitteet-buoy-middle',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 9,
    filter: ['in', ['get', 'symboli'], ['literal', buoys]],
    layout: {
      'icon-image': 'symbols:buoy_1',
      'icon-size': 1,
      'icon-anchor': 'bottom',
      'icon-offset': [0.5, 0],
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
      'icon-rotate': ['-', ['*', 15, ['%', ['get', 'id'], 5]], 30],
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 10, 1],
    },
  },
  {
    id: 'navigation-aids-turvalaitteet-buoy-bottom',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 9,
    filter: ['in', ['get', 'symboli'], ['literal', buoys]],
    layout: {
      'icon-image': 'symbols:buoy_base',
      'icon-size': 1,
      'icon-anchor': 'bottom',
      'icon-offset': [0, 3],
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 10, 1],
    },
  },
  {
    id: 'navigation-aids-edge-marks-stick',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 9,
    filter: ['in', ['get', 'symboli'], ['literal', edgeMarks]],
    layout: {
      'icon-image': [
        'match',
        ['get', 'symboli'],
        ['8', '7'],
        'symbols:starboard',
        ['5', '6'],
        'symbols:port',
        ['9', '0'],
        'symbols:north',
        ['A', 'B'],
        'symbols:south',
        ['C', 'D'],
        'symbols:west',
        ['F', 'E'],
        'symbols:east',
        ['get', 'symboli'],
      ],
      'icon-size': 1,
      'icon-anchor': 'bottom',
      'icon-offset': [0.5, -6],
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 10, 1],
    },
  },
  {
    id: 'navigation-aids-edge-marks-base',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 9,
    filter: ['in', ['get', 'symboli'], ['literal', edgeMarks]],
    layout: {
      'icon-image': 'symbols:leading-beacon',
      'icon-size': 1,
      'icon-anchor': 'bottom',
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 10, 1],
    },
  },
  {
    id: 'maasto-piste',
    type: 'symbol',
    source: 'sea_charts',
    'source-layer': 'vesikivi',
    filter: ['in', ['get', 'kohdeluokka'], ['literal', [38511, 38512, 38513, 38100]]],
    minzoom: 11,
    layout: {
      'icon-image': [
        'match',
        ['get', 'kohdeluokka'],
        38511,
        'symbols:under-rock',
        38512,
        'symbols:awash-rock',
        38513,
        'symbols:above-rock',
        38100,
        'symbols:reeds',
        ['to-string', ['get', 'kohdeluokka']],
      ],
      'icon-size': 1,
      'icon-allow-overlap': false,
      'icon-ignore-placement': false,
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 11.5, 0, 13, 1],
    },
  },
  /* Last so the mark foundations draw over every stick bottom */
  {
    id: 'navigation-aids-turvalaitteet-base',
    source: 'sea_charts',
    'source-layer': 'turvalaitteet',
    type: 'symbol',
    minzoom: 10,
    filter: [
      '!',
      ['in', ['get', 'symboli'], ['literal', [...noBase, ...buoys, ...sectorLights, ...edgeMarks, ...skipSymbols]]],
    ],
    layout: {
      'icon-image': 'symbols:base',
      'icon-size': 1,
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
    },
    paint: {
      'icon-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 1],
    },
  },
]
