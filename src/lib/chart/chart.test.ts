import { describe, expect, it } from 'vitest'
import { anchorTransform, scrollForCamera, sheetScale } from './chart.svelte'

const viewport = { width: 1200, height: 800 }

describe('sheetScale', () => {
  it('doubles per zoom level in and halves per zoom level out', () => {
    expect(sheetScale(14, 13, 0)).toBe(2)
    expect(sheetScale(12, 13, 0)).toBe(0.5)
  })

  it('never shrinks below the scale floor', () => {
    expect(sheetScale(6, 13)).toBe(0.15)
  })
})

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
})

describe('scrollForCamera', () => {
  it('reads zero with the camera at rest on the fix', () => {
    expect(scrollForCamera(viewport.height / 2, viewport.height, 1)).toBe(0)
  })

  it('grows pixel for pixel as the camera pans south over the paper', () => {
    /* panBy [0, 300] moves the projected fix 300px up the viewport */
    expect(scrollForCamera(viewport.height / 2 - 300, viewport.height, 1)).toBe(300)
  })

  it('clamps at zero when the camera sits north of the paper', () => {
    expect(scrollForCamera(viewport.height / 2 + 200, viewport.height, 1)).toBe(0)
  })

  it('reads a zoom around the viewport center as scrolling into the paper', () => {
    /* Zooming in one level from rest doubles the sheet and pushes its top above
       the viewport; the scrollbar lands half a viewport into the paper */
    expect(scrollForCamera(viewport.height / 2, viewport.height, 2)).toBe(viewport.height / 2)
  })
})
