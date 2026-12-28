/* The ETRS-TM35FIN map sheet division (JHS 197). Maanmittauslaitos hands out
   laser data by 1:5000 sheet, a 3 km square named like M4212G1. The name nests
   every larger sheet: M4 is 192 by 96 km, each following digit a quarter of the
   last (1 south-west, 2 north-west, 3 south-east, 4 north-east), the letter a
   6 km square counted column by column from the south-west, and the final
   digit a quarter again. */

import type { Bounds } from '../area.ts'

const SHEET = 3000
const ROWS = 'KLMNPQRSTUVWX'
const LETTERS = 'ABCDEFGH'
const SOUTH = 6_570_000
const WEST = -460_000

const quarter = (east: boolean, north: boolean) => 1 + (east ? 2 : 0) + (north ? 1 : 0)

/** Name of the 1:5000 sheet whose south-west corner is at (e, n). */
const sheetNameAt = (e: number, n: number) => {
  const row = Math.floor((n - SOUTH) / 96_000)
  const column = Math.floor((e - WEST) / 192_000)
  let name = `${ROWS[row]}${column}`
  let x = e - (WEST + column * 192_000)
  let y = n - (SOUTH + row * 96_000)
  for (const [width, height] of [
    [96_000, 48_000],
    [48_000, 24_000],
    [24_000, 12_000],
  ]) {
    name += quarter(x >= width, y >= height)
    x %= width
    y %= height
  }
  name += LETTERS[Math.floor(x / 6000) * 2 + Math.floor(y / 6000)]
  return name + quarter(x % 6000 >= SHEET, y % 6000 >= SHEET)
}

export interface Sheet {
  name: string
  bounds: Bounds
}

/** Every 1:5000 sheet that overlaps the bounds. Sheet edges sit at E 2000 and N 0, modulo 3000. */
export const sheetsCovering = ([minE, minN, maxE, maxN]: Bounds): Sheet[] => {
  const sheets: Sheet[] = []
  const firstE = Math.floor((minE - 2000) / SHEET) * SHEET + 2000
  const firstN = Math.floor(minN / SHEET) * SHEET
  for (let e = firstE; e < maxE; e += SHEET) {
    for (let n = firstN; n < maxN; n += SHEET) {
      sheets.push({ name: sheetNameAt(e, n), bounds: [e, n, e + SHEET, n + SHEET] })
    }
  }
  return sheets
}
