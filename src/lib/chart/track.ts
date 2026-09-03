/* The voyage track from Naantali to Tampere. Projects are vessels laid along it,
   oldest at the Naantali end, so every project's fix derives from its position in
   the fleet: pure math over the polyline, no stored coordinates. */

import type { ChartFix } from './chart.svelte.js'
import { voyageTrack, type TrackPoint } from './track-data'

/** Zoom for a project paper's fix; close enough that neighbours stay in view. */
export const FLEET_ZOOM = 13

/* Planar distance in degree space with latitude correction; the track spans one
   degree of latitude, so this is accurate enough for spacing sheets. */
const distance = ([ax, ay]: TrackPoint, [bx, by]: TrackPoint) => {
  const kx = Math.cos((((ay + by) / 2) * Math.PI) / 180)
  return Math.hypot((bx - ax) * kx, by - ay)
}

const cumulative = voyageTrack.reduce<number[]>((sums, point, i) => {
  sums.push(i === 0 ? 0 : sums[i - 1] + distance(voyageTrack[i - 1], point))
  return sums
}, [])

const total = cumulative[cumulative.length - 1]

/** The point a fraction `t` (0 = Naantali, 1 = Tampere) along the voyage track. */
export const pointAlong = (t: number): Pick<ChartFix, 'lng' | 'lat'> => {
  const target = Math.min(Math.max(t, 0), 1) * total
  let i = cumulative.findIndex((sum) => sum >= target)
  if (i <= 0) i = target <= 0 ? 1 : cumulative.length - 1
  const [ax, ay] = voyageTrack[i - 1]
  const [bx, by] = voyageTrack[i]
  const segment = cumulative[i] - cumulative[i - 1]
  const local = segment === 0 ? 0 : (target - cumulative[i - 1]) / segment
  return { lng: ax + (bx - ax) * local, lat: ay + (by - ay) * local }
}

/** The fix for project `index` of `count`, oldest first. The last stretch of the
    road stays clear so the newest vessel never crowds the home port hero. */
export const fleetFix = (index: number, count: number): ChartFix => ({
  ...pointAlong((index / Math.max(count - 1, 1)) * 0.92),
  zoom: FLEET_ZOOM,
})
