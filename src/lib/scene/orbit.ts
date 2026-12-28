/* How the camera moves: a slow turn around the centre that a drag takes over
   and that picks up again once the visitor lets go. */

const START_BEARING = 205
const START_TILT = 60
const TILT_RANGE = [42, 72]
const SECONDS_PER_TURN = 160
/* Seconds of stillness after a drag before the turn resumes */
const REST = 3
const DEGREES_PER_PIXEL = 0.25

export const createOrbit = (canvas: HTMLCanvasElement, onChange: () => void) => {
  let bearing = START_BEARING
  let tilt = START_TILT
  /* Eases between 0 and 1, so the turn never starts or stops with a jolt */
  let speed = 0
  let dragging = false
  let released = -Infinity
  let last = { x: 0, y: 0 }

  const press = (event: PointerEvent) => {
    dragging = true
    last = { x: event.clientX, y: event.clientY }
    canvas.setPointerCapture(event.pointerId)
  }
  const drag = (event: PointerEvent) => {
    if (!dragging) return
    bearing = (bearing - (event.clientX - last.x) * DEGREES_PER_PIXEL + 360) % 360
    /* A finger moving up or down scrolls the page instead: only a mouse tilts */
    if (event.pointerType === 'mouse') {
      tilt = Math.min(TILT_RANGE[1], Math.max(TILT_RANGE[0], tilt - (event.clientY - last.y) * DEGREES_PER_PIXEL * 0.5))
    }
    last = { x: event.clientX, y: event.clientY }
    onChange()
  }
  const release = () => {
    if (!dragging) return
    dragging = false
    released = performance.now() / 1000
  }

  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('pointermove', drag)
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)

  return {
    get bearing() {
      return bearing
    },
    get tilt() {
      return tilt
    },
    /** Moves the turn on by a frame. Returns whether the camera moved. */
    advance(seconds: number, elapsed: number, turning: boolean) {
      const wanted = turning && !dragging && seconds - released > REST ? 1 : 0
      speed += (wanted - speed) * Math.min(1, elapsed * 1.5)
      if (speed < 0.001) return false
      bearing = (bearing + (speed * elapsed * 360) / SECONDS_PER_TURN) % 360
      return true
    },
    dispose() {
      canvas.removeEventListener('pointerdown', press)
      canvas.removeEventListener('pointermove', drag)
      canvas.removeEventListener('pointerup', release)
      canvas.removeEventListener('pointercancel', release)
    },
  }
}
