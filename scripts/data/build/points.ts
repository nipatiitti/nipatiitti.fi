/* The scene's points: every laser return that stands above the ground inside
   the scene circle. The ground itself is left to the photo. A point over a
   building footprint carries that building's year. */

import { readdir } from 'node:fs/promises'
import { NOT_A_BUILDING, SCENE_RADIUS } from '../../../src/lib/scene/format.ts'
import { CENTRE, RAW_DIR } from '../area.ts'
import type { Building } from './footprints.ts'
import { eachPoint } from './laz.ts'
import { packRecords, type SceneRecord } from './record.ts'
import type { Terrain } from './terrain.ts'

/* LAS classes: ground, and the two the scanner's own software marks as errors */
const GROUND = 2
const LOW_NOISE = 7
const HIGH_NOISE = 18
/* Cars, fences and scrub sit under this. A roof or a crown starts above it */
const MIN_HEIGHT = 2
/* Above this is a bird or a cloud: nothing in the centre is taller */
const MAX_HEIGHT = 120
/* Intensity is scaled so that this share of the points lands below full brightness */
const BRIGHT_SHARE = 0.98

/** A small seeded generator, so two builds of the same data shuffle alike. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const buildPoints = async (
  terrain: Terrain,
  buildings: Building[],
  buildingAt: (x: number, y: number) => number | undefined,
) => {
  const kept: (SceneRecord & { intensity: number })[] = []
  /* For every building, how high above the terrain base each of its points is: the walls are measured from these */
  const roofs = buildings.map((): number[] => [])

  const files = (await readdir(new URL('laser/', RAW_DIR))).filter((name) => name.endsWith('.laz')).sort()
  for (const name of files) {
    await eachPoint(new URL(`laser/${name}`, RAW_DIR), ({ e, n, z, intensity, classification }) => {
      const x = e - CENTRE.e
      const y = n - CENTRE.n
      if (x * x + y * y > SCENE_RADIUS * SCENE_RADIUS) return
      if (classification === GROUND || classification === LOW_NOISE || classification === HIGH_NOISE) return
      const aboveBase = z - terrain.base
      const height = aboveBase - terrain.heightAt(x, y)
      if (height < MIN_HEIGHT || height > MAX_HEIGHT) return
      const building = buildingAt(x, y)
      if (building !== undefined) roofs[building].push(aboveBase)
      kept.push({
        x,
        y,
        height,
        intensity,
        year: building === undefined ? NOT_A_BUILDING : buildings[building].year,
        last: 0,
      })
    })
  }

  const brightest = kept.map((point) => point.intensity).sort((a, b) => a - b)[Math.floor(kept.length * BRIGHT_SHARE)]
  for (const point of kept) point.last = Math.round(Math.min(1, point.intensity / brightest) * 255)

  /* Fisher-Yates: any leading part of the file is then an even sample of the scene */
  const random = seeded(1946)
  for (let index = kept.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    ;[kept[index], kept[other]] = [kept[other], kept[index]]
  }

  return {
    bytes: packRecords(kept),
    count: kept.length,
    onBuildings: kept.filter((point) => point.year !== NOT_A_BUILDING).length,
    roofs,
  }
}
