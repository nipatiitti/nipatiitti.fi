/* The camera-anchor layer. One shared map instance plus the projection math that
   glues DOM sheets to chart coordinates, so papers move and scale with the camera. */

import type { Map as MapLibreMap } from 'maplibre-gl'
import type { Attachment } from 'svelte/attachments'

/** A point on the chart plus the zoom the camera holds when resting on it */
export interface ChartFix {
  lng: number
  lat: number
  zoom: number
}

class ChartState {
  /* Assigned only by ChartMap in the browser, so SSR never sees a map
     and no state can leak between requests */
  map = $state.raw<MapLibreMap | undefined>(undefined)
}

export const chart = new ChartState()

/* Below this scale distant sheets stop shrinking and ride the chart like labels,
   so they stay legible landmarks instead of vanishing sub-pixel */
export const SHEET_MIN_SCALE = 0.15

export interface AnchorInput {
  projected: { x: number; y: number }
  viewport: { width: number; height: number }
  zoom: number
  fixZoom: number
  minScale: number
}

/* Contract: with the camera resting exactly on the fix at its zoom, the transform is
   identity, so an anchored element sits pixel-identical to its static layout position.
   The anchor pin is the viewport center, which is where the fix projects at rest. */
export const anchorTransform = ({ projected, viewport, zoom, fixZoom, minScale }: AnchorInput) => ({
  dx: projected.x - viewport.width / 2,
  dy: projected.y - viewport.height / 2,
  scale: Math.max(2 ** (zoom - fixZoom), minScale),
})

/* Anchors an element to a fix. The element must be a viewport-width block whose
   static position is its rest position (fixed top-0 left-0 w-full once the map lives). */
export const chartAnchor =
  (fix: ChartFix, minScale: number = SHEET_MIN_SCALE): Attachment<HTMLElement> =>
  (element) => {
    const map = chart.map
    if (!map) return

    const update = () => {
      const container = map.getContainer()
      const viewport = { width: container.clientWidth, height: container.clientHeight }
      const { dx, dy, scale } = anchorTransform({
        projected: map.project([fix.lng, fix.lat]),
        viewport,
        zoom: map.getZoom(),
        fixZoom: fix.zoom,
        minScale,
      })
      element.style.transformOrigin = `${viewport.width / 2}px ${viewport.height / 2}px`
      element.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`
    }

    update()
    map.on('move', update)
    map.on('resize', update)

    return () => {
      const release = () => {
        map.off('move', update)
        map.off('resize', update)
      }
      /* A paper leaving through a keyed transition loses its effects while its DOM
         lingers; keep it glued to the chart until it actually leaves the document */
      const watch = () => {
        if (element.isConnected && chart.map === map) requestAnimationFrame(watch)
        else release()
      }
      watch()
    }
  }
