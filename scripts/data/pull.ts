/* Pulls every raw dataset of the Tampere showpiece into data/raw and writes a
   manifest of what was fetched, from where and under which licence. Files
   that are already there are kept: delete data/raw to fetch everything
   afresh. Run with pnpm data:pull. */

import { mkdir, writeFile } from 'node:fs/promises'
import { BOUNDS, CENTRE, RAW_DIR, SIDE } from './area.ts'
import { pullBuildings } from './pull/buildings.ts'
import { pullLaser } from './pull/laser.ts'
import { pullPhotos } from './pull/photos.ts'
import { pullTerrain } from './pull/terrain.ts'

for (const folder of ['laser', 'photos', 'terrain', 'buildings']) {
  await mkdir(new URL(folder, RAW_DIR), { recursive: true })
}

const step = async <T>(label: string, pull: () => Promise<T>) => {
  console.log(`${label}: pulling`)
  const result = await pull()
  console.log(`${label}: done`)
  return result
}

const manifest = {
  pulled: new Date().toISOString(),
  area: { crs: 'EPSG:3067', centre: CENTRE, side: SIDE, bounds: BOUNDS },
  buildings: await step('Buildings', pullBuildings),
  terrain: await step('Terrain', pullTerrain),
  photos: await step('Photos', pullPhotos),
  laser: await step('Laser', pullLaser),
}

await writeFile(new URL('manifest.json', RAW_DIR), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`Manifest written to ${new URL('manifest.json', RAW_DIR).pathname}`)
