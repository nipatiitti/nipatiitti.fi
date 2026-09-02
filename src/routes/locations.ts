/* Every route's fix on the chart. The camera flies here on navigation and the
   header nav renders from the entries flagged nav. Placeholder coordinates are
   real Finnish waters so the flights read well until the final chart lands. */

import type { ChartFix } from '#lib/chart/chart.svelte.js'

export interface ChartLocation extends ChartFix {
  href: string
  label: string
  nav: boolean
}

export const locations: ChartLocation[] = [
  { href: '/', label: 'Nipatiitti', lng: 23.7608, lat: 61.4981, zoom: 11.5, nav: false },
  { href: '/log', label: 'Log', lng: 24.9761, lat: 60.1052, zoom: 12.5, nav: true },
  { href: '/manifest', label: 'Manifest', lng: 22.17, lat: 60.36, zoom: 11.5, nav: true },
  { href: '/tariff', label: 'Tariff', lng: 19.9348, lat: 60.0971, zoom: 13, nav: true },
  { href: '/muster', label: 'Muster', lng: 22.9683, lat: 59.8221, zoom: 13, nav: true },
  { href: '/shipyard', label: 'Shipyard', lng: 22.1725, lat: 60.4477, zoom: 13.5, nav: true },
  { href: '/hail', label: 'Hail', lng: 21.3705, lat: 59.7791, zoom: 13, nav: true },
  { href: '/design', label: 'Nipatiitti Design System', lng: 24.9884, lat: 60.1454, zoom: 14, nav: false },
]

export const navLocations = locations.filter((location) => location.nav)

export const locationFor = (pathname: string): ChartLocation =>
  locations.find((location) => location.href === pathname) ?? locations[0]

const coordinate = (value: number, positive: string, negative: string) => {
  const abs = Math.abs(value)
  let degrees = Math.floor(abs)
  let minutes = Math.round((abs - degrees) * 60)
  if (minutes === 60) {
    degrees += 1
    minutes = 0
  }
  return `${degrees}°${String(minutes).padStart(2, '0')}′${value < 0 ? negative : positive}`
}

/** A fix as it would read on the chart, e.g. 60°06′N 24°59′E */
export const formatFix = (fix: ChartFix): string => `${coordinate(fix.lat, 'N', 'S')} ${coordinate(fix.lng, 'E', 'W')}`
