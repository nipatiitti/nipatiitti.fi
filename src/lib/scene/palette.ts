/* The scene takes its colours from the design tokens, so the points and the
   interface can never drift apart. The canvas carries them as custom
   properties, and a 2D canvas turns whatever CSS colour they hold into numbers. */

export type Rgb = [number, number, number]

export interface Palette {
  page: Rgb
  past: Rgb
  present: Rgb
}

export const readPalette = (canvas: HTMLCanvasElement): Palette => {
  const style = getComputedStyle(canvas)
  const context = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('No 2D canvas to read colours with')
  const read = (name: string): Rgb => {
    context.fillStyle = style.getPropertyValue(name)
    context.fillRect(0, 0, 1, 1)
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
    return [red / 255, green / 255, blue / 255]
  }
  return {
    page: read('--scene-page'),
    past: read('--scene-past'),
    present: read('--scene-present'),
  }
}
