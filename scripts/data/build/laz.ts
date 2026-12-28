/* Reads a LAZ file point by point. Only the fields every LAS point format
   shares are decoded: position, intensity and class. */

import { readFile } from 'node:fs/promises'
import { createLazPerf } from 'laz-perf'

export interface LaserPoint {
  e: number
  n: number
  /** Metres above sea level. */
  z: number
  intensity: number
  classification: number
}

const lazPerf = await createLazPerf()

export const eachPoint = async (file: URL, visit: (point: LaserPoint) => void) => {
  const laz = await readFile(file)
  const [scaleX, scaleY, scaleZ] = [131, 139, 147].map((at) => laz.readDoubleLE(at))
  const [offsetX, offsetY, offsetZ] = [155, 163, 171].map((at) => laz.readDoubleLE(at))

  const filePointer = lazPerf._malloc(laz.length)
  lazPerf.HEAPU8.set(laz, filePointer)
  const reader = new lazPerf.LASZip()
  reader.open(filePointer, laz.length)
  const pointPointer = lazPerf._malloc(reader.getPointLength())
  const point: LaserPoint = { e: 0, n: 0, z: 0, intensity: 0, classification: 0 }
  try {
    let view = new DataView(lazPerf.HEAPU8.buffer)
    for (let index = 0, count = reader.getCount(); index < count; index++) {
      reader.getPoint(pointPointer)
      /* Decoding can grow the WASM memory, which replaces its buffer */
      if (view.buffer !== lazPerf.HEAPU8.buffer) view = new DataView(lazPerf.HEAPU8.buffer)
      point.e = view.getInt32(pointPointer, true) * scaleX + offsetX
      point.n = view.getInt32(pointPointer + 4, true) * scaleY + offsetY
      point.z = view.getInt32(pointPointer + 8, true) * scaleZ + offsetZ
      point.intensity = view.getUint16(pointPointer + 12, true)
      point.classification = view.getUint8(pointPointer + 15) & 0x1f
      visit(point)
    }
  } finally {
    reader.delete()
    lazPerf._free(pointPointer)
    lazPerf._free(filePointer)
  }
}
