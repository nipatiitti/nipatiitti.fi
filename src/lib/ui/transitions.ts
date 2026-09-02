/* The tuned transition set for papers on the chart. Every duration collapses to zero
   when the visitor prefers reduced motion, so usage sites never hand-roll parameters. */

import { cubicOut } from 'svelte/easing'
import { prefersReducedMotion } from 'svelte/motion'
import type { TransitionConfig } from 'svelte/transition'

const ms = (duration: number) => (prefersReducedMotion.current ? 0 : duration)

/* The old paper lifts off the chart and out of the flow so the next one takes its place */
export const paperLift = (_node: Element): TransitionConfig => ({
  duration: ms(200),
  easing: cubicOut,
  css: (t, u) => `position: absolute; inset: 0; opacity: ${t}; transform: translateY(${u * -12}px)`,
})

/* The new paper settles onto the chart as the camera arrives */
export const paperLand = (_node: Element): TransitionConfig => ({
  delay: ms(450),
  duration: ms(300),
  easing: cubicOut,
  css: (t, u) => `opacity: ${t}; transform: translateY(${u * 16}px)`,
})
