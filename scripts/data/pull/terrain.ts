/* The Maanmittauslaitos 2 m elevation model over the area, as a float32
   GeoTIFF in metres above sea level. Points are measured against it to get
   their height above ground. */

import { BOUNDS, SIDE } from '../area.ts'
import { download } from './fetch.ts'
import { MML_LICENCE, mmlAuth } from './mml.ts'

const SERVICE = 'https://avoin-karttakuva.maanmittauslaitos.fi/ortokuvat-ja-korkeusmallit/wcs/v2'
const COVERAGE = 'korkeusmalli_2m'

export const pullTerrain = async () => {
  const [minE, minN, maxE, maxN] = BOUNDS
  const url = new URL(SERVICE)
  url.search = `service=WCS&version=2.0.1&request=GetCoverage&CoverageID=${COVERAGE}&format=image/tiff&SUBSET=E(${minE},${maxE})&SUBSET=N(${minN},${maxN})`
  const file = 'terrain/elevation-2m.tif'
  const bytes = await download(file, url, { init: { headers: mmlAuth } })
  return { source: SERVICE, coverage: COVERAGE, ...MML_LICENCE, file, bytes, metresPerPixel: 2, pixels: SIDE / 2 }
}
