/* The scene's ground: the 2 m elevation model cut to the scene square and
   averaged down to the terrain grid. The renderer reads the same grid, so a
   height measured against it here lands exactly on the drawn ground there. */

import { fromFile } from 'geotiff'
import { HEIGHT_STEP, SCENE_SIDE, TERRAIN_CELLS } from '../../../src/lib/scene/format.ts'
import { RAW_DIR, SIDE } from '../area.ts'

const SOURCE_CELL = 2

export interface Terrain {
  /** Metres above sea level of stored height zero. */
  base: number
  /** Heights in HEIGHT_STEP units above the base, row by row from the south-west corner. */
  heights: Uint16Array
  /** Metres above the base at a place given in metres from the scene centre. */
  heightAt: (x: number, y: number) => number
}

export const buildTerrain = async (): Promise<Terrain> => {
  const image = await (await fromFile(new URL('terrain/elevation-2m.tif', RAW_DIR).pathname)).getImage()
  const sourceSize = SIDE / SOURCE_CELL
  if (image.getWidth() !== sourceSize || image.getHeight() !== sourceSize) {
    throw new Error(`Terrain is ${image.getWidth()} by ${image.getHeight()}, expected ${sourceSize} squared`)
  }
  const [source] = (await image.readRasters()) as unknown as [Float32Array]

  /* The raw square is larger than the scene and row 0 is its north edge */
  const margin = (SIDE - SCENE_SIDE) / 2 / SOURCE_CELL
  const factor = SCENE_SIDE / TERRAIN_CELLS / SOURCE_CELL
  const metres = new Float32Array(TERRAIN_CELLS * TERRAIN_CELLS)
  for (let row = 0; row < TERRAIN_CELLS; row++) {
    for (let column = 0; column < TERRAIN_CELLS; column++) {
      let sum = 0
      for (let dy = 0; dy < factor; dy++) {
        const sourceRow = sourceSize - 1 - margin - (row * factor + dy)
        for (let dx = 0; dx < factor; dx++) sum += source[sourceRow * sourceSize + margin + column * factor + dx]
      }
      metres[row * TERRAIN_CELLS + column] = sum / (factor * factor)
    }
  }

  const base = Math.floor(metres.reduce((lowest, value) => Math.min(lowest, value), Infinity))
  const heights = Uint16Array.from(metres, (value) => Math.round((value - base) / HEIGHT_STEP))

  /* The same reading a GPU makes of the grid as a texture: bilinear between cell centres, clamped at the edges */
  const cell = SCENE_SIDE / TERRAIN_CELLS
  const at = (column: number, row: number) => {
    const c = Math.min(TERRAIN_CELLS - 1, Math.max(0, column))
    const r = Math.min(TERRAIN_CELLS - 1, Math.max(0, row))
    return heights[r * TERRAIN_CELLS + c] * HEIGHT_STEP
  }
  const heightAt = (x: number, y: number) => {
    const u = (x + SCENE_SIDE / 2) / cell - 0.5
    const v = (y + SCENE_SIDE / 2) / cell - 0.5
    const column = Math.floor(u)
    const row = Math.floor(v)
    const fu = u - column
    const fv = v - row
    const south = at(column, row) * (1 - fu) + at(column + 1, row) * fu
    const north = at(column, row + 1) * (1 - fu) + at(column + 1, row + 1) * fu
    return south * (1 - fv) + north * fv
  }

  return { base, heights, heightAt }
}
