/* Building footprints with completion dates from the City of Tampere building
   register, as GeoJSON in ETRS-TM35FIN. They tell which points belong to a
   building and how old it is. */

import { writeFile } from 'node:fs/promises'
import { BOUNDS, RAW_DIR } from '../area.ts'
import { fetchOk } from './fetch.ts'

const SERVICE = 'https://geodata.tampere.fi/geoserver/ows'
const LAYER = 'julkinen:RAKENNUKSET_MAANP_ALUE_MVIEW'

interface FeatureCollection {
  numberMatched: number
  numberReturned: number
  features: { properties: { VALMISTUMISPVM: string | null } }[]
}

export const pullBuildings = async () => {
  const url = new URL(SERVICE)
  url.search = `service=WFS&version=2.0.0&request=GetFeature&typeNames=${LAYER}&outputFormat=application/json&srsName=EPSG:3067&bbox=${BOUNDS.join(',')},urn:ogc:def:crs:EPSG::3067`
  const text = await (await fetchOk(url)).text()
  const collection = JSON.parse(text) as FeatureCollection
  /* The service pages long answers: a short page would silently drop buildings */
  if (collection.numberReturned !== collection.numberMatched) {
    throw new Error(`Buildings: got ${collection.numberReturned} of ${collection.numberMatched}`)
  }

  const file = 'buildings/buildings.geojson'
  await writeFile(new URL(file, RAW_DIR), text)
  const dated = collection.features.filter((feature) => feature.properties.VALMISTUMISPVM).length
  return {
    source: SERVICE,
    layer: LAYER,
    holder: 'City of Tampere',
    licence: 'CC BY 4.0',
    file,
    bytes: Buffer.byteLength(text),
    buildings: collection.features.length,
    withCompletionDate: dated,
  }
}
