/* The tuned transition set for papers on the chart. All motion comes from the camera
   and the chart anchor; these only fade sheets in and out, and every duration collapses
   to zero when the visitor prefers reduced motion. The css must never touch transform
   or position, both belong to the anchor. */

import { cubicOut } from 'svelte/easing'
import { prefersReducedMotion } from 'svelte/motion'
import type { TransitionConfig } from 'svelte/transition'

const ms = (duration: number) => (prefersReducedMotion.current ? 0 : duration)

/* The old paper fades out where it lies while the camera pulls away from it */
export const paperLift = (_node: Element): TransitionConfig => ({
  duration: ms(600),
  easing: cubicOut,
  css: (t) => `opacity: ${t}`,
})

/* The new paper is already waiting on the chart ahead; it only needs to appear */
export const paperLand = (_node: Element): TransitionConfig => ({
  duration: ms(250),
  easing: cubicOut,
  css: (t) => `opacity: ${t}`,
})
