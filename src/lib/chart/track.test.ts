import { describe, expect, it } from 'vitest'
import { FLEET_ZOOM, fleetFix, pointAlong } from './track'
import { voyageTrack } from './track-data'

const first = voyageTrack[0]
const last = voyageTrack[voyageTrack.length - 1]

describe('pointAlong', () => {
  it('starts at Naantali and ends at Tampere', () => {
    expect(pointAlong(0)).toEqual({ lng: first[0], lat: first[1] })
    expect(pointAlong(1)).toEqual({ lng: last[0], lat: last[1] })
  })

  it('clamps t outside the track', () => {
    expect(pointAlong(-1)).toEqual(pointAlong(0))
    expect(pointAlong(2)).toEqual(pointAlong(1))
  })

  it('advances monotonically northeast overall', () => {
    /* The road wiggles, but each quarter ends farther along than it began */
    const stops = [0, 0.25, 0.5, 0.75, 1].map(pointAlong)
    for (let i = 1; i < stops.length; i++) {
      expect(stops[i].lat).toBeGreaterThan(stops[i - 1].lat - 0.1)
      expect(stops[i]).not.toEqual(stops[i - 1])
    }
  })

  it('stays inside the track bounding box', () => {
    const lngs = voyageTrack.map(([lng]) => lng)
    const lats = voyageTrack.map(([, lat]) => lat)
    for (const t of [0.1, 0.33, 0.66, 0.9]) {
      const point = pointAlong(t)
      expect(point.lng).toBeGreaterThanOrEqual(Math.min(...lngs))
      expect(point.lng).toBeLessThanOrEqual(Math.max(...lngs))
      expect(point.lat).toBeGreaterThanOrEqual(Math.min(...lats))
      expect(point.lat).toBeLessThanOrEqual(Math.max(...lats))
    }
  })
})

describe('fleetFix', () => {
  it('lays the oldest vessel at Naantali harbor', () => {
    expect(fleetFix(0, 12)).toMatchObject({ lng: first[0], lat: first[1], zoom: FLEET_ZOOM })
  })

  it('keeps the newest vessel short of home port', () => {
    const newest = fleetFix(11, 12)
    expect(newest).toMatchObject({ ...pointAlong(0.92), zoom: FLEET_ZOOM })
    expect([newest.lng, newest.lat]).not.toEqual(last)
  })

  it('handles a fleet of one', () => {
    expect(fleetFix(0, 1)).toMatchObject({ lng: first[0], lat: first[1], zoom: FLEET_ZOOM })
  })
})

describe('fleet berths', () => {
  /* The road's local screen heading, sampled numerically with a step far
     shorter than any track segment so it stays on the same one */
  const screenHeading = (t: number) => {
    const a = pointAlong(t)
    const b = pointAlong(t + 0.000001)
    const x = (b.lng - a.lng) * Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180)
    const y = a.lat - b.lat
    const length = Math.hypot(x, y)
    return { x: x / length, y: y / length }
  }

  const trackFraction = (index: number, count: number) => (index / Math.max(count - 1, 1)) * 0.92

  it('moors every vessel across the road, clear of the line', () => {
    for (let index = 0; index < 12; index++) {
      const { berth } = fleetFix(index, 12)
      const heading = screenHeading(trackFraction(index, 12))
      const reach = Math.hypot(berth.dx, berth.dy)
      const along = heading.x * berth.dx + heading.y * berth.dy
      /* Perpendicular to the road, reaching between the sheet's half-width
         and its half-diagonal plus clearance */
      expect(Math.abs(along)).toBeLessThan(reach * 0.05)
      expect(reach).toBeGreaterThanOrEqual(88 + 24)
      expect(reach).toBeLessThanOrEqual(Math.hypot(88, 117.5) + 24)
    }
  })

  it('alternates banks so neighbours never share a side', () => {
    const bank = (index: number) => {
      const { berth } = fleetFix(index, 12)
      const heading = screenHeading(trackFraction(index, 12))
      return Math.sign(heading.x * berth.dy - heading.y * berth.dx)
    }
    for (let index = 0; index < 11; index++) {
      expect(bank(index)).toBe(-bank(index + 1))
    }
  })
})
