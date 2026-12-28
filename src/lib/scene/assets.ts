/* Fetches what the build wrote to static/scene and hands it over in the shape
   the renderer uploads. See format.ts for what each file holds. */

import { asset } from '$app/paths'
import { HEIGHT_STEP } from './format.ts'

export interface SceneAssets {
  /** The old photo and the new one, flipped so their first row is the south edge, as textures are. */
  past: ImageBitmap
  present: ImageBitmap
  /** Terrain heights in metres above the terrain base. */
  terrain: Float32Array
  /** The packed points and wall corners. */
  points: ArrayBuffer
  walls: ArrayBuffer
}

/* A phone shows the scene on far fewer pixels than the photos hold: it gets them at half size, a quarter of the memory */
const SMALL_SCREEN = 1700
const SMALL_PHOTO = 2048

const fetchOk = async (path: string) => {
  const response = await fetch(path)
  if (!response.ok) throw new Error(`${response.status} for ${path}`)
  return response
}

const photo = async (path: string) => {
  const blob = await (await fetchOk(path)).blob()
  const small = Math.max(screen.width, screen.height) * devicePixelRatio < SMALL_SCREEN
  return createImageBitmap(blob, {
    imageOrientation: 'flipY',
    ...(small && { resizeWidth: SMALL_PHOTO, resizeHeight: SMALL_PHOTO, resizeQuality: 'high' }),
  })
}

const bytes = async (path: string) => (await fetchOk(path)).arrayBuffer()

export const loadScene = async (): Promise<SceneAssets> => {
  const [past, present, terrain, points, walls] = await Promise.all([
    photo(asset('scene/past.webp')),
    photo(asset('scene/present.webp')),
    bytes(asset('scene/terrain.bin')),
    bytes(asset('scene/points.bin')),
    bytes(asset('scene/walls.bin')),
  ])
  return {
    past,
    present,
    terrain: Float32Array.from(new Uint16Array(terrain), (value) => value * HEIGHT_STEP),
    points,
    walls,
  }
}
