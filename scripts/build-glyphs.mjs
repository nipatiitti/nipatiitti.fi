/* Generates the MapLibre glyph PBFs for the chart's text layers into
   static/glyphs/. The map cannot use webfonts: MapLibre renders text from
   pre-rasterized SDF glyphs, so the NDS fonts are converted from the
   Fontsource woff2 files (latin subset covers Finnish ä/ö/å) to TTF and fed
   through glyphore. Output is committed; rerun with `pnpm glyphs` only when a
   font package updates. */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { convert } from 'fontverter'

const fonts = [
  '@fontsource/im-fell-english/files/im-fell-english-latin-400-normal.woff2',
  '@fontsource/gudea/files/gudea-latin-400-normal.woff2',
  '@fontsource/special-elite/files/special-elite-latin-400-normal.woff2',
]

const root = new URL('..', import.meta.url).pathname
const out = join(root, 'static/glyphs')
const tmp = mkdtempSync(join(tmpdir(), 'nds-glyphs-'))

try {
  for (const font of fonts) {
    const woff2 = readFileSync(join(root, 'node_modules', font))
    const ttf = await convert(woff2, 'sfnt')
    writeFileSync(join(tmp, font.split('/').at(-1).replace('.woff2', '.ttf')), ttf)
  }
  rmSync(out, { recursive: true, force: true })
  execFileSync('pnpm', ['exec', 'glyphore', 'build', tmp, '-o', out], { stdio: 'inherit' })
  console.log('fontstacks:', readdirSync(out).join(' | '))
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
