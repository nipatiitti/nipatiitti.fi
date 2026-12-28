/* The spot where today shows through the past. It is a patch of ground, and
   this file decides which point of the screen it lies under: the mouse. Until
   a mouse has moved, and on screens without one, it wanders by itself so the
   trick is seen without anyone having to find it. */

/** Metres from the middle of the patch to its edge. */
export const SPOT_RADIUS = 230
/* Seconds into the visit before the spot first shows: the entrance has the stage until then */
const DELAY = 4
/* How quickly the spot catches up with where it is headed, per second */
const CATCH_UP = 4

export const createSpot = () => {
  /* CSS pixels from the top left. Starts where the wandering starts, so it never slides in from a corner */
  let x = innerWidth * 0.5
  let y = innerHeight * 0.36
  let presence = 0
  let mouse: { x: number; y: number } | undefined

  const follow = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') mouse = { x: event.clientX, y: event.clientY }
  }
  const leave = () => {
    mouse = undefined
  }
  addEventListener('pointermove', follow)
  document.documentElement.addEventListener('pointerleave', leave)

  return {
    /** Moves the spot on by a frame. Without `wandering` it only ever shows under a mouse. */
    advance(seconds: number, elapsed: number, wandering: boolean) {
      /* A slow loop over the upper part of the screen, clear of the text below */
      const target = mouse ?? {
        x: innerWidth * (0.5 + 0.27 * Math.sin(seconds * 0.21)),
        y: innerHeight * (0.36 + 0.17 * Math.sin(seconds * 0.33 + 1.1)),
      }
      const pull = Math.min(1, elapsed * CATCH_UP)
      x += (target.x - x) * pull
      y += (target.y - y) * pull
      const wanted = seconds > DELAY && (mouse || wandering) ? 1 : 0
      presence += (wanted - presence) * Math.min(1, elapsed * 2.5)
    },
    /** Where on the screen the spot is, in CSS pixels from the top left, and how present it is from 0 to 1. */
    get place() {
      return { x, y, presence }
    },
    dispose() {
      removeEventListener('pointermove', follow)
      document.documentElement.removeEventListener('pointerleave', leave)
    },
  }
}
