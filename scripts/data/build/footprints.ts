/* Building footprints drawn into a grid, so asking which building a laser
   point belongs to is one lookup. Each cell holds the number of the building
   over it. */

import { readFile } from 'node:fs/promises'
import { BUILDING_OF_UNKNOWN_YEAR, SCENE_SIDE, YEAR_BASE } from '../../../src/lib/scene/format.ts'
import { CENTRE, RAW_DIR } from '../area.ts'

const CELL = 0.5
const CELLS = SCENE_SIDE / CELL
/* Roofs overhang the walls the register draws: a footprint grows by this many cells */
const EAVES = 2
const NOTHING = 0

type Ring = [number, number][]
type Polygon = Ring[]

interface Feature {
  geometry: { type: 'Polygon'; coordinates: Polygon } | { type: 'MultiPolygon'; coordinates: Polygon[] }
  properties: { VALMISTUMISPVM: string | null }
}

export interface Building {
  /** The year byte, as the scene stores it. */
  year: number
  /** Outlines and courtyards, in metres from the scene centre. */
  rings: Ring[]
}

/** The year byte for a completion date. The register holds a few impossible years, which count as unknown. */
export const yearByte = (completed: string | null) => {
  const year = Number(completed?.slice(0, 4))
  return year > YEAR_BASE + BUILDING_OF_UNKNOWN_YEAR && year <= YEAR_BASE + 255
    ? year - YEAR_BASE
    : BUILDING_OF_UNKNOWN_YEAR
}

/** Fills every cell whose centre is inside the polygon, holes left out, by the even-odd rule. Coordinates are in cells. */
export const fillPolygon = (grid: Uint8Array | Uint16Array, size: number, polygon: Polygon, value: number) => {
  const edges = polygon.flatMap((ring) => ring.map((from, index) => [from, ring[(index + 1) % ring.length]] as const))
  const ys = edges.flatMap(([from, to]) => [from[1], to[1]])
  const firstRow = Math.max(0, Math.ceil(Math.min(...ys) - 0.5))
  const lastRow = Math.min(size - 1, Math.floor(Math.max(...ys) - 0.5))
  for (let row = firstRow; row <= lastRow; row++) {
    const y = row + 0.5
    const crossings = edges
      .filter(([from, to]) => from[1] <= y !== to[1] <= y)
      .map(([from, to]) => from[0] + ((y - from[1]) / (to[1] - from[1])) * (to[0] - from[0]))
      .sort((a, b) => a - b)
    for (let pair = 0; pair + 1 < crossings.length; pair += 2) {
      const first = Math.max(0, Math.ceil(crossings[pair] - 0.5))
      const last = Math.min(size - 1, Math.ceil(crossings[pair + 1] - 0.5) - 1)
      for (let column = first; column <= last; column++) grid[row * size + column] = value
    }
  }
}

/** Spreads every filled cell one step into its empty neighbours. */
const grow = (grid: Uint16Array, size: number) => {
  const grown = grid.slice()
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const index = row * size + column
      if (grid[index] !== NOTHING) continue
      grown[index] =
        (column > 0 && grid[index - 1]) ||
        (column < size - 1 && grid[index + 1]) ||
        (row > 0 && grid[index - size]) ||
        (row < size - 1 && grid[index + size]) ||
        NOTHING
    }
  }
  return grown
}

export const buildFootprints = async () => {
  const text = await readFile(new URL('buildings/buildings.geojson', RAW_DIR), 'utf8')
  const { features } = JSON.parse(text) as { features: Feature[] }

  const buildings: Building[] = features.map(({ geometry, properties }) => ({
    year: yearByte(properties.VALMISTUMISPVM),
    rings: (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates)
      .flat()
      .map((ring) => ring.map(([e, n]): [number, number] => [e - CENTRE.e, n - CENTRE.n])),
  }))

  /* Cells hold the building's number plus one, so zero can mean no building */
  let grid = new Uint16Array(CELLS * CELLS)
  const toCells = ([x, y]: [number, number]): [number, number] => [
    (x + SCENE_SIDE / 2) / CELL,
    (y + SCENE_SIDE / 2) / CELL,
  ]
  buildings.forEach((building, number) => {
    fillPolygon(
      grid,
      CELLS,
      building.rings.map((ring) => ring.map(toCells)),
      number + 1,
    )
  })
  for (let step = 0; step < EAVES; step++) grid = grow(grid, CELLS)

  /** The number of the building over a place given in metres from the scene centre, or undefined. */
  const buildingAt = (x: number, y: number) => {
    const column = Math.floor((x + SCENE_SIDE / 2) / CELL)
    const row = Math.floor((y + SCENE_SIDE / 2) / CELL)
    if (column < 0 || column >= CELLS || row < 0 || row >= CELLS) return undefined
    const cell = grid[row * CELLS + column]
    return cell === NOTHING ? undefined : cell - 1
  }

  return { buildings, buildingAt }
}
