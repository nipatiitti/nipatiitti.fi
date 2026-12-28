/* The contract between the data build (scripts/data/build.ts) and the
   renderer: what the files in static/scene hold and how to read them.

   Everything is in metres on the ETRS-TM35FIN grid, measured from the centre
   of the scene: x east, y north. Heights are metres above the terrain base.

   past.webp     the old aerial photo in gray, north up, covering the square
   present.webp  the new aerial photo in colour, the same way
   terrain.bin   TERRAIN_CELLS squared uint16 heights in HEIGHT_STEP units,
                 row by row from the south-west corner
   points.bin    one record per laser point, shuffled so that any leading
                 part of the file is an even sample of the whole
   walls.bin     four records per stretch of building wall: both ends at the
                 ground, then both ends at the top

   The build also writes scene.json, a SceneManifest, beside this file, so
   pages and the renderer import it instead of fetching it. */

/** Side of the square the photo and the terrain cover. */
export const SCENE_SIDE = 1600
/** Points are kept inside this radius, which is also where the scene has fully faded out. */
export const SCENE_RADIUS = SCENE_SIDE / 2
export const TERRAIN_CELLS = 400
/** Metres per unit of every stored height. */
export const HEIGHT_STEP = 0.01

/* Points and wall corners share one record: uint16 x and y across the square,
   a uint16 height in HEIGHT_STEP units, the year byte and one more byte.
   For a point the height is its own above the ground and the last byte is how
   strongly it reflected. For a wall corner the height is how far the wall top
   is above the ground there, and the last byte is 0 at the ground and 255 at
   the top. */
export const RECORD_BYTES = 8
export const RECORD_OFFSET = { position: 0, height: 4, year: 6, last: 7 }
export const WALL_CORNERS = 4

/* The year byte says what a point belongs to. Building years are counted from
   YEAR_BASE, so 146 is a building completed in 1946. */
export const YEAR_BASE = 1800
export const NOT_A_BUILDING = 0
export const BUILDING_OF_UNKNOWN_YEAR = 1

export interface SceneManifest {
  /** Metres above sea level (N2000) of height zero. */
  terrainBase: number
  points: number
  /** Stretches of wall, of WALL_CORNERS records each. */
  walls: number
  /** The year the old photo was taken. Buildings up to it are the past. */
  pastYear: number
  /** The year the new photo was taken. */
  presentYear: number
  /** ISO date of the laser scan. */
  scanned: string
}
