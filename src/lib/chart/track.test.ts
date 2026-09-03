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
    expect(fleetFix(0, 12)).toEqual({ lng: first[0], lat: first[1], zoom: FLEET_ZOOM })
  })

  it('keeps the newest vessel short of home port', () => {
    const newest = fleetFix(11, 12)
    expect(newest).toEqual({ ...pointAlong(0.92), zoom: FLEET_ZOOM })
    expect([newest.lng, newest.lat]).not.toEqual(last)
  })

  it('handles a fleet of one', () => {
    expect(fleetFix(0, 1)).toEqual({ lng: first[0], lat: first[1], zoom: FLEET_ZOOM })
  })
})
