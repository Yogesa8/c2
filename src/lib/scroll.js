import Lenis from 'lenis'
import { gsap, isTouch, prefersReduced, ScrollTrigger } from './gsap'

let lenis = null

export function startSmoothScroll() {
  // Phones and tablets already scroll smoothly by themselves. Lenis would hold up every swipe
  // until the page's scripts have answered, which is what makes a slower phone stutter.
  if (prefersReduced() || isTouch()) return () => {}
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.85 })
  const tick = (time) => lenis.raf(time * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    lenis = null
  }
}

const glide = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

export function scrollToY(y, immediate = false) {
  // long jumps get more time, so the sections in between do not flash past
  const screens = Math.abs(y - window.scrollY) / window.innerHeight
  const duration = Math.min(2.2, 1.1 + screens * 0.12)
  if (lenis) lenis.scrollTo(y, { immediate, duration, easing: glide, force: true })
  else if (immediate || prefersReduced()) window.scrollTo(0, y)
  else glideTo(y, duration)
}

/** The same glide without Lenis. A touch hands control straight back to the finger. */
function glideTo(y, duration) {
  const at = { y: window.scrollY }
  const stop = () => {
    tween.kill()
    window.removeEventListener('touchstart', stop)
    window.removeEventListener('wheel', stop)
  }
  const tween = gsap.to(at, { y, duration, ease: glide, onUpdate: () => window.scrollTo(0, at.y), onComplete: stop })
  window.addEventListener('touchstart', stop, { passive: true })
  window.addEventListener('wheel', stop, { passive: true })
}

let locks = 0
let pending = null

/** Jump to a section. If a dialog is still open, wait until it has closed. */
export function scrollToId(id) {
  if (locks > 0) {
    pending = id
    return
  }
  const el = document.getElementById(id)
  if (!el) {
    // the section lives on the home page
    window.location.href = id === 'top' ? '/' : `/#${id}`
    return
  }
  const nav = 76
  scrollToY(id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - nav)
  // keyboard and screen reader users continue from the section they jumped to
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

export function lockScroll() {
  locks += 1
  lenis?.stop()
  const bar = window.innerWidth - document.documentElement.clientWidth
  document.body.style.overflow = 'hidden'
  if (bar > 0) document.body.style.paddingRight = `${bar}px`
  return () => {
    locks -= 1
    if (locks > 0) return
    document.body.style.overflow = ''
    document.body.style.paddingRight = ''
    lenis?.start()
    if (pending) scrollToId(pending)
    pending = null
  }
}
