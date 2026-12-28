/* The two ground photos: each aerial photo stitched from its raw tiles, cut
   to the scene square and sized so a GPU takes it whole. The old one becomes
   a single gray channel, the new one keeps its colour. */

import sharp from 'sharp'
import { SCENE_SIDE } from '../../../src/lib/scene/format.ts'
import { RAW_DIR, SCENE_DIR, SIDE } from '../area.ts'
import { PHOTO_METRES_PER_PIXEL, PHOTO_TILE_PIXELS, PHOTO_TILES, photoTile } from '../pull/photos.ts'

export const PAST_YEAR = 1946
export const PRESENT_YEAR = 2025
const PIXELS = 4096

/** The scene square of a photo as raw RGB, row 0 at the north edge. */
const stitch = async (year: number) => {
  const inset = (SIDE - SCENE_SIDE) / 2 / PHOTO_METRES_PER_PIXEL
  const size = SCENE_SIDE / PHOTO_METRES_PER_PIXEL
  const pieces = []
  for (let x = 0; x < PHOTO_TILES; x++) {
    for (let y = 0; y < PHOTO_TILES; y++) {
      /* Where the tile sits in the scene square, in pixels from its north-west corner */
      const left = x * PHOTO_TILE_PIXELS - inset
      const top = (PHOTO_TILES - 1 - y) * PHOTO_TILE_PIXELS - inset
      const from = { left: Math.max(0, -left), top: Math.max(0, -top) }
      const width = Math.min(PHOTO_TILE_PIXELS, size - left) - from.left
      const height = Math.min(PHOTO_TILE_PIXELS, size - top) - from.top
      if (width <= 0 || height <= 0) continue
      const input = await sharp(new URL(photoTile(year, x, y), RAW_DIR).pathname)
        .removeAlpha()
        .extract({ ...from, width, height })
        .png({ compressionLevel: 1 })
        .toBuffer()
      pieces.push({ input, left: Math.max(0, left), top: Math.max(0, top) })
    }
  }
  /* Composited in one pass and handed on as raw pixels: sharp resizes before it composites, so the two cannot share a pipeline */
  const { data, info } = await sharp({ create: { width: size, height: size, channels: 3, background: '#000' } })
    .composite(pieces)
    .raw()
    .toBuffer({ resolveWithObject: true })
  return sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
}

export const buildPhotos = async () => {
  const past = await (await stitch(PAST_YEAR))
    .resize(PIXELS, PIXELS, { kernel: 'lanczos3' })
    .grayscale()
    .webp({ quality: 72, effort: 6 })
    .toFile(new URL('past.webp', SCENE_DIR).pathname)
  const present = await (await stitch(PRESENT_YEAR))
    .resize(PIXELS, PIXELS, { kernel: 'lanczos3' })
    .webp({ quality: 68, effort: 6 })
    .toFile(new URL('present.webp', SCENE_DIR).pathname)
  return { past: past.size, present: present.size }
}
