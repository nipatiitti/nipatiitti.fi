import { describe, expect, it } from 'vitest'
import { anchorTransform } from './chart.svelte'

const viewport = { width: 1200, height: 800 }

describe('anchorTransform', () => {
  it('is the identity when the camera rests on the fix', () => {
    const { dx, dy, scale } = anchorTransform({
      projected: { x: 600, y: 400 },
      viewport,
      zoom: 13,
      fixZoom: 13,
      minScale: 0.15,
    })
    expect(dx).toBe(0)
    expect(dy).toBe(0)
    expect(scale).toBe(1)
  })

  it('translates exactly with the projected fix', () => {
    const { dx, dy } = anchorTransform({
      projected: { x: 480, y: 640 },
      viewport,
      zoom: 13,
      fixZoom: 13,
      minScale: 0.15,
    })
    expect(dx).toBe(-120)
    expect(dy).toBe(240)
  })

  it('doubles per zoom level in and halves per zoom level out', () => {
    const at = (zoom: number) =>
      anchorTransform({ projected: { x: 600, y: 400 }, viewport, zoom, fixZoom: 13, minScale: 0 }).scale
    expect(at(14)).toBe(2)
    expect(at(12)).toBe(0.5)
  })

  it('never shrinks below the scale floor', () => {
    const { scale } = anchorTransform({
      projected: { x: 600, y: 400 },
      viewport,
      zoom: 6,
      fixZoom: 13,
      minScale: 0.15,
    })
    expect(scale).toBe(0.15)
  })
})
