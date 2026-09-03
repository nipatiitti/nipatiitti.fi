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

const segmentAt = (t: number) => {
  const target = Math.min(Math.max(t, 0), 1) * total
  let i = cumulative.findIndex((sum) => sum >= target)
  if (i <= 0) i = target <= 0 ? 1 : cumulative.length - 1
  const segment = cumulative[i] - cumulative[i - 1]
  return {
    a: voyageTrack[i - 1],
    b: voyageTrack[i],
    local: segment === 0 ? 0 : (target - cumulative[i - 1]) / segment,
  }
}

/** The point a fraction `t` (0 = Naantali, 1 = Tampere) along the voyage track. */
export const pointAlong = (t: number): Pick<ChartFix, 'lng' | 'lat'> => {
  const {
    a: [ax, ay],
    b: [bx, by],
    local,
  } = segmentAt(t)
  return { lng: ax + (bx - ax) * local, lat: ay + (by - ay) * local }
}

/* Unit heading of the road at fraction t in screen space (x east, y south) */
const headingAlong = (t: number) => {
  const {
    a: [ax, ay],
    b: [bx, by],
  } = segmentAt(t)
  const x = (bx - ax) * Math.cos((((ay + by) / 2) * Math.PI) / 180)
  const y = ay - by
  const length = Math.hypot(x, y) || 1
  return { x: x / length, y: y / length }
}

/** Screen offset from a vessel's fix to its cover sheet, in pre-anchor-scale
    pixels, so the fleet moors beside the road instead of riding on it. */
export interface FleetBerth {
  dx: number
  dy: number
}

/* The cover sheet footprint at rest scale (w-44, aspect 3/4) and the water
   kept between the road and the sheet's nearest edge */
const SHEET = { width: 176, height: 235 }
const CLEARANCE = 24

/** The fix and berth for project `index` of `count`, oldest first. Vessels moor
    on alternating banks, offset across the local road heading by the sheet's
    half-extent in that direction, so the near edge clears the line at any
    bearing. The last stretch of the road stays clear so the newest vessel
    never crowds the home port hero. */
export const fleetFix = (index: number, count: number): ChartFix & { berth: FleetBerth } => {
  const t = (index / Math.max(count - 1, 1)) * 0.92
  const heading = headingAlong(t)
  const side = index % 2 ? -1 : 1
  const across = { x: -heading.y * side, y: heading.x * side }
  const reach = CLEARANCE + (Math.abs(across.x) * SHEET.width + Math.abs(across.y) * SHEET.height) / 2
  return {
    ...pointAlong(t),
    zoom: FLEET_ZOOM,
    berth: { dx: across.x * reach, dy: across.y * reach },
  }
}
