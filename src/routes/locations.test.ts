import { describe, expect, it } from 'vitest'
import { locationFor, locations, navLocations } from './locations'

describe('locations', () => {
  it('has unique rooted hrefs and labels', () => {
    const hrefs = locations.map((location) => location.href)
    expect(new Set(hrefs).size).toBe(hrefs.length)
    for (const location of locations) {
      expect(location.href).toMatch(/^\//)
      expect(location.label.length).toBeGreaterThan(0)
    }
  })

  it('keeps every fix on the chart', () => {
    for (const location of locations) {
      expect(Math.abs(location.lat)).toBeLessThanOrEqual(90)
      expect(Math.abs(location.lng)).toBeLessThanOrEqual(180)
      expect(location.zoom).toBeGreaterThanOrEqual(3)
      expect(location.zoom).toBeLessThanOrEqual(18)
    }
  })

  it('exposes the seven nav pages in order', () => {
    expect(navLocations.map((location) => location.href)).toEqual([
      '/log',
      '/manifest',
      '/fleet',
      '/tariff',
      '/muster',
      '/shipyard',
      '/hail',
    ])
  })

  it('falls back to the home fix for unknown paths', () => {
    expect(locationFor('/nowhere').href).toBe('/')
  })

  it('resolves data-driven stops from extras', () => {
    const stop = { href: '/fleet/boat', label: 'boat', lng: 22.5, lat: 60.7, zoom: 13, nav: false }
    expect(locationFor('/fleet/boat', [stop])).toBe(stop)
    expect(locationFor('/fleet/ghost', [stop]).href).toBe('/')
  })
})
