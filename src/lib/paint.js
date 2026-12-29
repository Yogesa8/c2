import { gsap, isTouch } from './gsap'
import { seeded } from './random'

const STEPS = 18
const edges = new Map()
const drawn = new WeakMap()

function edgeFor(seed) {
  if (!edges.has(seed)) {
    const rand = seeded(seed)
    edges.set(seed, {
      tilt: 14 + rand() * 16,
      fromRight: rand() > 0.6,
      // alternating long and short bristles make the front read as a brush, not a wipe
      noise: Array.from({ length: STEPS + 1 }, (_, i) => (i % 2 ? 1 : -1) * (2 + rand() * 7)),
    })
  }
  return edges.get(seed)
}

/** clip-path for a brush front that has crossed `p` (0 to 1) of the mould. */
export function brushClip(p, seed) {
  if (p >= 0.999) return 'none'
  if (p <= 0.001) return 'inset(0 100% 0 0)'
  const { tilt, fromRight, noise } = edgeFor(seed)
  const front = -26 + p * 152
  const at = (x) => (fromRight ? 100 - x : x).toFixed(1)
  const pts = noise.map((n, i) => {
    const y = (i / STEPS) * 100
    return `${at(front + (tilt * (50 - y)) / 50 + n)}% ${y.toFixed(1)}%`
  })
  return `polygon(${at(-60)}% 0%, ${pts.join(', ')}, ${at(-60)}% 100%)`
}

export function setPaint(layer, p) {
  // redrawing a mould is costly on phones, so the brush moves in small steps there
  const clip = brushClip(isTouch() ? Math.round(p * 40) / 40 : p, layer.dataset.paint)
  if (drawn.get(layer) === clip && layer.style.clipPath) return
  drawn.set(layer, clip)
  layer.style.clipPath = clip
}

/** Tween that paints every colour layer found in `targets` from white cast to full colour. */
export function paintTween(targets, vars = {}) {
  const layers = gsap.utils
    .toArray(targets)
    .flatMap((el) => (el.matches('[data-paint]') ? [el] : [...el.querySelectorAll('[data-paint]')]))
  const state = { p: 0 }
  const apply = () => layers.forEach((l) => setPaint(l, state.p))
  apply()
  return gsap.to(state, { p: 1, ease: 'none', duration: 1, ...vars, onUpdate: apply })
}
