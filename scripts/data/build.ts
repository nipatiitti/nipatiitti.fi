/* Builds the scene the landing page draws from the raw data in data/raw:
   the two ground photos, the terrain grid, the packed points and the walls,
   as described in src/lib/scene/format.ts. Run with pnpm data:build, after
   pnpm data:pull. */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import type { SceneManifest } from '../../src/lib/scene/format.ts'
import { RAW_DIR, SCENE_DIR } from './area.ts'
import { buildFootprints } from './build/footprints.ts'
import { buildPhotos, PAST_YEAR, PRESENT_YEAR } from './build/photo.ts'
import { buildPoints } from './build/points.ts'
import { buildTerrain } from './build/terrain.ts'
import { buildWalls } from './build/walls.ts'

await mkdir(SCENE_DIR, { recursive: true })

const raw = JSON.parse(await readFile(new URL('manifest.json', RAW_DIR), 'utf8')) as {
  laser: { files: { scanned: string }[] }
}

const terrain = await buildTerrain()
await writeFile(new URL('terrain.bin', SCENE_DIR), new Uint8Array(terrain.heights.buffer))

const photos = await buildPhotos()

const { buildings, buildingAt } = await buildFootprints()
const points = await buildPoints(terrain, buildings, buildingAt)
await writeFile(new URL('points.bin', SCENE_DIR), points.bytes)

const walls = buildWalls(terrain, buildings, points.roofs)
await writeFile(new URL('walls.bin', SCENE_DIR), walls.bytes)

const manifest: SceneManifest = {
  terrainBase: terrain.base,
  points: points.count,
  walls: walls.count,
  pastYear: PAST_YEAR,
  presentYear: PRESENT_YEAR,
  scanned: raw.laser.files[0].scanned,
}
await writeFile(new URL('../../src/lib/scene/scene.json', import.meta.url), `${JSON.stringify(manifest, null, 2)}\n`)

const megabytes = (bytes: number) => `${(bytes / 1e6).toFixed(2)} MB`
console.log(`Points   ${points.count} (${points.onBuildings} on buildings), ${megabytes(points.bytes.length)}`)
console.log(`Walls    ${walls.count} stretches, ${megabytes(walls.bytes.length)}`)
console.log(`Photos   ${megabytes(photos.past)} old, ${megabytes(photos.present)} new`)
console.log(`Terrain  ${megabytes(terrain.heights.byteLength)}`)
