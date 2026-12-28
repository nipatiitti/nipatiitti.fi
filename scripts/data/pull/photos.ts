/* City of Tampere aerial photos over the area, from the city's raster
   service. The service draws at most a few megapixels a request, so each
   photo comes as a grid of lossless tiles on the ETRS-TM35FIN grid. The old
   photo is the ground of the scene and the new one shows through it. */

import { BOUNDS, SIDE } from '../area.ts'
import { download } from './fetch.ts'

const SERVICE = 'https://georaster.tampere.fi/geoserver/ows'

/** Photos to pull. Layer names are the service's own. */
const PHOTOS = [
  { year: 1946, layer: 'georaster:1946m_kanta_tre_EPSG_3067' },
  { year: 2025, layer: 'georaster:tampere_2025_3878' },
]

export const PHOTO_METRES_PER_PIXEL = 0.25
/** Tiles along one side of a photo. Tile x counts from the west edge and y from the south edge. */
export const PHOTO_TILES = 4
export const PHOTO_TILE_PIXELS = SIDE / PHOTO_TILES / PHOTO_METRES_PER_PIXEL

export const photoTile = (year: number, x: number, y: number) => `photos/${year}/${x}-${y}.png`

export const pullPhotos = async () => {
  const [minE, minN] = BOUNDS
  const tileMetres = SIDE / PHOTO_TILES
  const photos = []
  for (const photo of PHOTOS) {
    let bytes = 0
    for (let x = 0; x < PHOTO_TILES; x++) {
      /* A column at a time: quick enough, and gentle on the city's server */
      const sizes = await Promise.all(
        Array.from({ length: PHOTO_TILES }, (_, y) => {
          const west = minE + x * tileMetres
          const south = minN + y * tileMetres
          const url = new URL(SERVICE)
          url.search = `service=WMS&version=1.3.0&request=GetMap&layers=${photo.layer}&styles=&crs=EPSG:3067&bbox=${west},${south},${west + tileMetres},${south + tileMetres}&width=${PHOTO_TILE_PIXELS}&height=${PHOTO_TILE_PIXELS}&format=image/png`
          return download(photoTile(photo.year, x, y), url, { type: 'image/png' })
        }),
      )
      bytes += sizes.reduce((sum, size) => sum + size, 0)
    }
    photos.push({ ...photo, folder: `photos/${photo.year}`, bytes })
  }
  return {
    source: SERVICE,
    holder: 'City of Tampere',
    licence: 'CC BY 4.0',
    metresPerPixel: PHOTO_METRES_PER_PIXEL,
    tiles: PHOTO_TILES,
    tilePixels: PHOTO_TILE_PIXELS,
    photos,
  }
}
