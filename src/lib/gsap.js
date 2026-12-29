import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
// Keep in step with the .adv-stage media query in index.css
export const PINNED = '(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)'
export const UNPINNED =
  '(max-width: 899.98px) and (prefers-reduced-motion: no-preference), (max-height: 559.98px) and (prefers-reduced-motion: no-preference)'

export const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Phones and tablets: a finger is the main pointer. */
const TOUCH = typeof window !== 'undefined' && window.matchMedia('(hover: none) and (pointer: coarse)').matches
export const isTouch = () => TOUCH
/** Scrub time for scroll scenes. Under a finger a long delay feels like lag, so touch gets less. */
export const scrubTime = (seconds) => (isTouch() ? Math.min(seconds, 0.35) : seconds)

export { gsap, ScrollTrigger, useGSAP }
