/* Runs the scene on a canvas: loads it, sizes it, and decides what every
   frame shows. The renderer draws, the orbit moves the camera, and this file
   is the clock between them. */

import { loadScene } from './assets.ts'
import { groundAt, type View, viewProjection } from './camera.ts'
import { createOrbit } from './orbit.ts'
import { readPalette } from './palette.ts'
import { createRenderer, heightAt } from './renderer.ts'
import manifest from './scene.json'
import { createSpot, SPOT_RADIUS } from './spot.ts'

/* Phones with dense screens gain nothing past this, and pay for it in every frame */
const MAX_PIXEL_RATIO = 2
/* The entrance: the city of the old photo is built once, oldest first, and then stands.
   The last buildings need a dozen years past their own to finish rising */
const ENTRANCE = { from: 1850, to: manifest.pastYear + 14, seconds: 6, delay: 0.4 }
const REVEAL_SECONDS = 1.6

/* A tall screen looks closer and from a wider angle, and lifts the centre clear of the text below */
const framing = (aspect: number) => {
  const tall = aspect < 0.85
  const fieldOfView = tall ? 46 : 34
  const metresAcross = tall ? 600 : Math.min(1500, 660 * Math.max(1, aspect))
  const distance = metresAcross / (2 * Math.tan((fieldOfView * Math.PI) / 360) * aspect)
  return { fieldOfView, distance, lift: tall ? 0.4 : 0.22 }
}

const easeInOut = (t: number) => t * t * (3 - 2 * t)

/** Starts the scene. Resolves to a function that stops it, or undefined where WebGL 2 is missing. */
export const startStage = async (canvas: HTMLCanvasElement) => {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return undefined

  const assets = await loadScene()
  const renderer = createRenderer(gl, assets, readPalette(canvas))
  const target: View['target'] = [0, 0, heightAt(assets.terrain, 0, 0)]
  const stillness = matchMedia('(prefers-reduced-motion: reduce)')

  let due = true
  const request = () => {
    due = true
  }
  const orbit = createOrbit(canvas, request)

  let pixelRatio = 1
  const resize = () => {
    pixelRatio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO)
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio))
    request()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  const spot = createSpot()
  /* The ground under the spot, kept from the last frame where the view met the ground */
  let patch: [number, number] = [0, 0]
  stillness.addEventListener('change', request)
  /* A visitor who asked for stillness gets no wandering spot, but a mouse still moves one */
  addEventListener('pointermove', request)

  const started = performance.now() / 1000
  let previous = started
  let handle = 0
  const frame = (now: number) => {
    handle = requestAnimationFrame(frame)
    if (document.hidden) return
    const seconds = now / 1000
    const elapsed = Math.min(0.1, seconds - previous)
    previous = seconds
    const still = stillness.matches
    const since = seconds - started

    if (orbit.advance(seconds, elapsed, !still)) request()
    spot.advance(since, elapsed, !still)
    /* The twinkle, the entrance and the wandering spot all play on their own: unless stillness was asked for, every frame is due */
    if (!still) request()
    if (!due) return
    due = false

    const aspect = canvas.width / canvas.height
    const { fieldOfView, distance, lift } = framing(aspect)
    const progress = still ? 1 : Math.min(1, Math.max(0, (since - ENTRANCE.delay) / ENTRANCE.seconds))
    const view: View = { bearing: orbit.bearing, tilt: orbit.tilt, distance, target, fieldOfView, aspect, lift }

    /* The spot lies on the ground under its place on screen. The ground is first taken as level with the middle,
       then as high as it really is where that view landed */
    const { x, y, presence } = spot.place
    const box = canvas.getBoundingClientRect()
    const across = ((x - box.left) / box.width) * 2 - 1
    const upward = 1 - ((y - box.top) / box.height) * 2
    const level = groundAt(view, across, upward, target[2])
    patch = (level && groundAt(view, across, upward, heightAt(assets.terrain, ...level))) ?? patch

    renderer.draw({
      viewProjection: viewProjection(view),
      pixelsPerMetre: canvas.height / 2 / Math.tan((fieldOfView * Math.PI) / 360),
      pixelRatio,
      seconds: since,
      bearing: (orbit.bearing * Math.PI) / 180,
      year: ENTRANCE.from + (ENTRANCE.to - ENTRANCE.from) * easeInOut(progress),
      reveal: still ? 1 : Math.min(1, since / REVEAL_SECONDS),
      twinkle: !still,
      spot: [...patch, SPOT_RADIUS, presence],
    })
  }
  handle = requestAnimationFrame(frame)
  canvas.dataset.ready = ''

  return () => {
    cancelAnimationFrame(handle)
    observer.disconnect()
    orbit.dispose()
    spot.dispose()
    removeEventListener('pointermove', request)
    stillness.removeEventListener('change', request)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
