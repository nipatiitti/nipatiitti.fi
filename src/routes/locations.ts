/* Every route's fix on the chart. The camera flies here on navigation and the
   header nav renders from the entries flagged nav. Placeholder coordinates are
   real Finnish waters so the flights read well until the final chart lands. */

export interface ChartLocation {
  href: string
  label: string
  lng: number
  lat: number
  zoom: number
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
