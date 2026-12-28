/* Building walls: the register's footprints stood up to the height the laser
   found the roof at. The scan sees roofs and almost no walls, so without
   these a building is a patch of points floating in the air. Each stretch of
   outline becomes one flat wall, level along its top. */

import { SCENE_RADIUS, WALL_CORNERS } from '../../../src/lib/scene/format.ts'
import type { Building } from './footprints.ts'
import { packRecords, type SceneRecord } from './record.ts'
import type { Terrain } from './terrain.ts'

/* A building needs this many points before its roof height can be trusted */
const MIN_POINTS = 6
/* The wall top sits where this share of the roof's points are below it: near the eaves, under the ridge */
const EAVES_SHARE = 0.25
const MIN_HEIGHT = 2.5
/* Shorter stretches than this are kinks in the outline, not walls */
const MIN_LENGTH = 0.4

export const buildWalls = (terrain: Terrain, buildings: Building[], roofs: number[][]) => {
  const corners: SceneRecord[] = []
  buildings.forEach(({ year, rings }, number) => {
    const heights = roofs[number]
    if (heights.length < MIN_POINTS) return
    /* Metres above the terrain base, the same along the whole building */
    const top = heights.sort((a, b) => a - b)[Math.floor(heights.length * EAVES_SHARE)]

    for (const ring of rings) {
      ring.forEach(([x1, y1], index) => {
        const [x2, y2] = ring[(index + 1) % ring.length]
        if (Math.hypot(x2 - x1, y2 - y1) < MIN_LENGTH) return
        if (Math.hypot(x1, y1) > SCENE_RADIUS || Math.hypot(x2, y2) > SCENE_RADIUS) return
        const rise1 = top - terrain.heightAt(x1, y1)
        const rise2 = top - terrain.heightAt(x2, y2)
        if (Math.min(rise1, rise2) < MIN_HEIGHT) return
        corners.push(
          { x: x1, y: y1, height: rise1, year, last: 0 },
          { x: x2, y: y2, height: rise2, year, last: 0 },
          { x: x1, y: y1, height: rise1, year, last: 255 },
          { x: x2, y: y2, height: rise2, year, last: 255 },
        )
      })
    }
  })
  return { bytes: packRecords(corners), count: corners.length / WALL_CORNERS }
}
