import { describe, expect, it } from 'vitest'
import { fillPolygon, yearByte } from './footprints.ts'

type Ring = [number, number][]

/** Ray casting, written apart from the scanline fill it checks. */
const inside = (rings: Ring[], x: number, y: number) => {
  let crossings = 0
  for (const ring of rings) {
    for (let index = 0; index < ring.length; index++) {
      const [x1, y1] = ring[index]
      const [x2, y2] = ring[(index + 1) % ring.length]
      if (y1 > y !== y2 > y && x < x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)) crossings++
    }
  }
  return crossings % 2 === 1
}

/** A wobbly ring around a centre. Off-grid coordinates keep cell centres clear of the edges. */
const ring = (random: () => number, cx: number, cy: number, radius: number): Ring => {
  const corners = 3 + Math.floor(random() * 9)
  return Array.from({ length: corners }, (_, corner) => {
    const angle = (corner / corners) * Math.PI * 2
    const reach = radius * (0.35 + random() * 0.65)
    return [cx + Math.cos(angle) * reach + 0.013, cy + Math.sin(angle) * reach + 0.017]
  })
}

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

describe('fillPolygon', () => {
  it('fills exactly the cells whose centre is inside, for any shape, hole or overhang past the grid', () => {
    const random = seeded(7)
    const size = 48
    for (let shape = 0; shape < 300; shape++) {
      /* Centres range past the grid, so shapes get cut by every edge */
      const cx = random() * size * 1.4 - size * 0.2
      const cy = random() * size * 1.4 - size * 0.2
      const radius = 2 + random() * 30
      const polygon = [ring(random, cx, cy, radius)]
      if (random() < 0.5) polygon.push(ring(random, cx, cy, radius * 0.3))

      const grid = new Uint8Array(size * size)
      fillPolygon(grid, size, polygon, 9)
      const expected = Uint8Array.from(grid, (_, index) =>
        inside(polygon, (index % size) + 0.5, Math.floor(index / size) + 0.5) ? 9 : 0,
      )
      expect(grid, `shape ${shape}`).toEqual(expected)
    }
  })
})

describe('yearByte', () => {
  it('counts years from 1800 and calls anything impossible unknown', () => {
    expect(yearByte('1946-05-01Z')).toBe(146)
    expect(yearByte('2023-11-30Z')).toBe(223)
    expect(yearByte('1065-01-01Z')).toBe(1)
    expect(yearByte('2100-01-01Z')).toBe(1)
    expect(yearByte(null)).toBe(1)
  })
})
