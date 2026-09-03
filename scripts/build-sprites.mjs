/* Copies the carta-polaris seamark sprite sheet into static/sprites/ with its
   few colored accents remapped to NDS tokens. The sheet is black ink line-art
   apart from buoy and illumination tints; every colored pixel is classified
   against the accent hues by RGB distance (anti-aliased fringes included) and
   replaced, alpha preserved. Output is committed; rerun with `pnpm sprites`.

   Run with --inspect to list the sheet's unique colors without writing. */

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { PNG } from 'pngjs'

const HOST = 'https://map.carta-polaris.fi/sprites'
const out = join(new URL('..', import.meta.url).pathname, 'static/sprites')
const inspect = process.argv.includes('--inspect')

/* NDS targets per accent family: signal red, marker gold, ok green */
const accents = [
  { name: 'red', hue: [0], target: [0xc8, 0x44, 0x2a] },
  { name: 'gold', hue: [45, 60], target: [0xc9, 0x9a, 0x3a] },
  { name: 'green', hue: [100, 180], target: [0x4e, 0x7a, 0x52] },
]

const toHue = (r, g, b) => {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  if (max === min) return null
  let h
  if (max === r) h = (g - b) / (max - min)
  else if (max === g) h = 2 + (b - r) / (max - min)
  else h = 4 + (r - g) / (max - min)
  return (((h * 60) % 360) + 360) % 360
}

/* Colored means saturated and not near-black: ink pixels stay untouched */
const classify = (r, g, b) => {
  const max = Math.max(r, g, b)
  const sat = max - Math.min(r, g, b)
  if (max < 60 || sat < 40) return null
  const hue = toHue(r, g, b)
  if (hue === null) return null
  let best = null
  for (const accent of accents) {
    for (const h of accent.hue) {
      const d = Math.min(Math.abs(hue - h), 360 - Math.abs(hue - h))
      if (!best || d < best.d) best = { accent, d }
    }
  }
  return best.d <= 60 ? best.accent : null
}

mkdirSync(out, { recursive: true })
for (const name of ['sprites', 'sprites@2x']) {
  const [json, png] = await Promise.all(
    [`${name}.json`, `${name}.png`].map(async (file) => {
      const res = await fetch(`${HOST}/${file}`)
      if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`)
      return Buffer.from(await res.arrayBuffer())
    }),
  )

  const image = PNG.sync.read(png)
  const seen = new Map()
  for (let i = 0; i < image.data.length; i += 4) {
    const [r, g, b, a] = image.data.subarray(i, i + 4)
    if (a === 0) continue
    const accent = classify(r, g, b)
    if (inspect) {
      const key = `#${Buffer.from([r, g, b]).toString('hex')} -> ${accent?.name ?? 'ink'}`
      seen.set(key, (seen.get(key) ?? 0) + 1)
    } else if (accent) {
      image.data.set(accent.target, i)
    }
  }

  if (inspect) {
    console.log(`${name}.png colors:`)
    for (const [key, count] of [...seen].sort((a, b) => b[1] - a[1])) console.log(`  ${key} x${count}`)
    continue
  }
  writeFileSync(join(out, `${name}.png`), PNG.sync.write(image))
  writeFileSync(join(out, `${name}.json`), json)
  console.log(`wrote ${name}.{png,json}`)
}
