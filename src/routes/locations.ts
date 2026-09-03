/* Every route's fix on the chart. The camera flies here on navigation and the
   header nav renders from the entries flagged nav. Each paper is anchored at a
   real Finnish maritime landmark, named beside its fix. */

import type { ChartFix } from '#lib/chart/chart.svelte.js'
import { pointAlong, type FleetBerth } from '#lib/chart/track.js'

export interface ChartLocation extends ChartFix {
  href: string
  label: string
  nav: boolean
}

/** A fleet project's stop on the voyage track, loaded by the root layout load. */
export interface FleetStop extends ChartLocation {
  year: string
  language: string | null
  stars: number
  berth: FleetBerth
}

export const locations: ChartLocation[] = [
  /* Home port lies on the voyage track amid the newest vessels, so the fleet
     sails through the opening view around the hero */
  { href: '/', label: 'Nipatiitti', ...pointAlong(0.9), zoom: 11, nav: false },
  /* Utö church, the outermost parish of the archipelago */
  { href: '/log', label: 'Log', lng: 21.368874, lat: 59.780766, zoom: 12.5, nav: true },
  /* The Insinööri Pettersson wreck on Airisto */
  { href: '/manifest', label: 'Manifest', lng: 21.8897003, lat: 60.2499992, zoom: 11.5, nav: true },
  /* The fleet register lies mid voyage track, halfway between Naantali and Tampere */
  { href: '/fleet', label: 'Fleet', ...pointAlong(0.5), zoom: 11, nav: true },
  /* Hanko pilot station, where passage fees have always been settled */
  { href: '/tariff', label: 'Tariff', lng: 22.910103, lat: 59.809885, zoom: 13, nav: true },
  /* Isokari lighthouse */
  { href: '/muster', label: 'Muster', lng: 21.013096, lat: 60.717511, zoom: 13, nav: true },
  /* Viapori dry dock on Suomenlinna */
  { href: '/shipyard', label: 'Shipyard', lng: 24.983001, lat: 60.145511, zoom: 13.5, nav: true },
  /* The Suomenleijona lighthouse, alone in the open Baltic */
  { href: '/hail', label: 'Hail', lng: 20.813, lat: 59.473, zoom: 13, nav: true },
  { href: '/design', label: 'Nipatiitti Design System', lng: 24.9884, lat: 60.1454, zoom: 14, nav: false },
]

export const navLocations = locations.filter((location) => location.nav)

/** Resolve a pathname to its fix; `extras` carries data-driven stops like the fleet. */
export const locationFor = (pathname: string, extras: ChartLocation[] = []): ChartLocation =>
  locations.find((location) => location.href === pathname) ??
  extras.find((location) => location.href === pathname) ??
  locations[0]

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
