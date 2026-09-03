/* Fairways from the sea_charts archive, drawn as the ink dash hierarchy
   under the voyage track (the track is ink w1.5 dash [5,3] at 0.45 and is
   added on top at runtime by ChartTrack). Class codes (vaylaluokkakoodi):
   1-2 commercial, 3 commercial shallow, 4 boating main, 5-6 boat routes. */

import type { LayerSpecification } from 'maplibre-gl'
import { ink, inkFaint, inset, water } from './palette'

/* Dredged navigation areas read as white against the grey-green sea, the
   1940-chart convention. The tiles carry vaylaalueet only from z13 up and
   strip its attributes, so the areas render unfiltered where they exist. */
export const fairwayAreas: LayerSpecification[] = [
  {
    id: 'fairway-areas-fill',
    source: 'sea_charts',
    'source-layer': 'vaylaalueet',
    type: 'fill',
    minzoom: 13,
    paint: {
      'fill-color': inset,
      'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14, 0.45],
    },
  },
  {
    id: 'fairway-areas-border',
    source: 'sea_charts',
    'source-layer': 'vaylaalueet',
    type: 'line',
    minzoom: 13,
    paint: {
      'line-color': inkFaint,
      'line-width': 0.8,
      'line-dasharray': [4, 2],
      'line-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14, 0.45],
    },
  },
]

const fairwayLine = (
  id: string,
  classes: number[],
  paint: Record<string, unknown>,
  ramp: [number, number],
): LayerSpecification =>
  ({
    id,
    source: 'sea_charts',
    'source-layer': 'vaylat',
    type: 'line',
    filter: ['in', ['get', 'vaylaluokkakoodi'], ['literal', classes]],
    paint: {
      'line-color': ink,
      ...paint,
      'line-opacity': ['interpolate', ['linear'], ['zoom'], ramp[0], 0, ramp[0] + 1, ramp[1]],
    },
  }) as LayerSpecification

export const fairwayLines: LayerSpecification[] = [
  fairwayLine('fairway-lines-main', [1, 2], { 'line-width': 1.6 }, [8.5, 0.7]),
  fairwayLine('fairway-lines-normal', [3], { 'line-width': 1.2 }, [9, 0.6]),
  fairwayLine('fairway-lines-small-craft', [4], { 'line-width': 0.9, 'line-dasharray': [8, 3] }, [9.5, 0.55]),
  fairwayLine('fairway-lines-boat-route', [5, 6], { 'line-width': 0.8, 'line-dasharray': [3, 3] }, [10, 0.5]),
]

/* Swept depth along the channel, typewritten over the chart like the 1940
   annotations; Finnish decimal comma by convention */
export const fairwayLabels: LayerSpecification = {
  id: 'fairway-labels',
  source: 'sea_charts',
  'source-layer': 'navigointilinjat',
  type: 'symbol',
  minzoom: 12,
  filter: ['has', 'haraussyvyys'],
  layout: {
    'text-field': [
      'concat',
      ['to-string', ['floor', ['to-number', ['get', 'haraussyvyys']]]],
      ',',
      ['to-string', ['round', ['%', ['*', ['to-number', ['get', 'haraussyvyys']], 10], 10]]],
    ],
    'text-font': ['Special Elite Regular'],
    'text-size': 11,
    'symbol-placement': 'line-center',
    'symbol-spacing': 750,
    'symbol-avoid-edges': true,
    'text-rotation-alignment': 'map',
    'text-pitch-alignment': 'viewport',
  },
  paint: {
    'text-color': ink,
    'text-halo-color': water,
    'text-halo-width': 1.2,
  },
}
