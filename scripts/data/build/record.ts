/* Writes the eight byte record that points and wall corners share. See
   src/lib/scene/format.ts for what each field means. */

import { HEIGHT_STEP, RECORD_BYTES, RECORD_OFFSET, SCENE_SIDE } from '../../../src/lib/scene/format.ts'

export interface SceneRecord {
  /** Metres from the scene centre. */
  x: number
  y: number
  /** Metres. */
  height: number
  year: number
  /** 0 to 255. */
  last: number
}

const across = (metres: number) => Math.round(Math.min(1, Math.max(0, (metres + SCENE_SIDE / 2) / SCENE_SIDE)) * 65535)

export const packRecords = (records: SceneRecord[]) => {
  const bytes = Buffer.alloc(records.length * RECORD_BYTES)
  records.forEach((record, index) => {
    const at = index * RECORD_BYTES
    bytes.writeUInt16LE(across(record.x), at + RECORD_OFFSET.position)
    bytes.writeUInt16LE(across(record.y), at + RECORD_OFFSET.position + 2)
    bytes.writeUInt16LE(
      Math.min(65535, Math.max(0, Math.round(record.height / HEIGHT_STEP))),
      at + RECORD_OFFSET.height,
    )
    bytes.writeUInt8(record.year, at + RECORD_OFFSET.year)
    bytes.writeUInt8(record.last, at + RECORD_OFFSET.last)
  })
  return bytes
}
