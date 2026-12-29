import { useEffect, useImperativeHandle, useRef } from 'react'
import { gsap, isTouch, prefersReduced, useGSAP } from '../lib/gsap'

const NS = 'http://www.w3.org/2000/svg'
const NAVY = '#1B2A6B'

// Each part is a list of simple shapes. A thick navy copy underneath becomes one clean
// outline around the whole part, so the shapes can overlap freely.
const SPIKE = 'M-24 10L0 -36L24 10Z'
const PARTS = {
  spikes: [
    ['path', { d: SPIKE, transform: 'translate(222 62) rotate(4)' }],
    ['path', { d: SPIKE, transform: 'translate(284 84) rotate(36)' }],
    ['path', { d: SPIKE, transform: 'translate(326 134) rotate(64)' }],
    ['path', { d: SPIKE, transform: 'translate(332 194) rotate(88)' }],
    ['path', { d: SPIKE, transform: 'translate(334 262) rotate(62) scale(.92)' }],
    ['path', { d: SPIKE, transform: 'translate(372 318) rotate(18) scale(.76)' }],
  ],
  body: [
    ['path', { d: 'M296 414C392 432 470 384 464 288C462 262 430 262 426 288C421 328 384 340 326 318Z' }],
    ['ellipse', { cx: 248, cy: 338, rx: 108, ry: 98 }],
    ['rect', { x: 166, y: 386, width: 72, height: 70, rx: 28 }],
    ['rect', { x: 266, y: 386, width: 72, height: 70, rx: 28 }],
    ['ellipse', { cx: 210, cy: 166, rx: 126, ry: 110 }],
    ['ellipse', { cx: 132, cy: 204, rx: 88, ry: 62 }],
    ['ellipse', { cx: 140, cy: 316, rx: 36, ry: 20, transform: 'rotate(24 140 316)' }],
  ],
  belly: [['ellipse', { cx: 220, cy: 352, rx: 66, ry: 70 }]],
  spots: [
    ['circle', { cx: 292, cy: 122, r: 15 }],
    ['circle', { cx: 306, cy: 164, r: 10 }],
    ['circle', { cx: 264, cy: 92, r: 9 }],
    ['circle', { cx: 324, cy: 332, r: 14 }],
    ['circle', { cx: 322, cy: 372, r: 9 }],
  ],
}
const ORDER = ['spikes', 'body', 'belly', 'spots']
const DELAY = { body: 0, belly: 0.15, spots: 0.25, spikes: 0.25 }
const LABEL = { body: 'body', belly: 'belly', spikes: 'spikes', spots: 'spots' }
const CENTRE = { body: [230, 250], belly: [220, 352], spikes: [330, 160], spots: [300, 140] }

const shapes = (part, extra) => PARTS[part].map(([Tag, props], i) => <Tag key={i} {...props} {...extra} />)
const svgEl = (tag, attrs) => {
  const el = document.createElementNS(NS, tag)
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
  return el
}

const EYES = [[144, 134], [220, 128]]
/** Where a pupil sits when nobody is moving the mouse, and how far it can travel inside the eye. */
const REST = [-5, 5]
const LOOK_X = 8.5
const LOOK_Y = 10

let uid = 0

/**
 * ref.paint(colours, clientPoint) spreads each given colour over its part from a point on
 * screen. New colour always grows over the old one, so the dinosaur never turns white again.
 */
export default function DinoMascot({ ref, onPart, className = '' }) {
  const svg = useRef(null)
  const puddle = useRef(null)

  const toLocal = (point) => new DOMPoint(point.x, point.y).matrixTransform(svg.current.getScreenCTM().inverse())

  useImperativeHandle(ref, () => ({
    paint(colours, point, together = false) {
      const from = point ? toLocal(point) : null
      const instant = prefersReduced()
      Object.entries(colours).forEach(([part, colour]) => {
        const host = svg.current.querySelector(`[data-layers="${part}"]`)
        const [x, y] = from ? [from.x, from.y] : CENTRE[part]
        const id = `dino-clip-${++uid}`
        const clip = svgEl('clipPath', { id })
        const circle = svgEl('circle', { cx: x, cy: y, r: 0 })
        clip.append(circle)
        const coat = svgEl('g', { fill: colour, 'clip-path': `url(#${id})` })
        PARTS[part].forEach(([tag, attrs]) => coat.append(svgEl(tag, attrs)))
        const layer = svgEl('g', {})
        layer.append(clip, coat)
        host.append(layer)
        // far enough to reach every corner of the drawing from this point
        const reach = Math.max(...[[0, 0], [480, 0], [0, 480], [480, 480]].map(([a, b]) => Math.hypot(a - x, b - y)))
        const settle = () => {
          while (host.firstChild && host.firstChild !== layer) host.firstChild.remove()
          coat.removeAttribute('clip-path')
        }
        if (instant) return settle()
        const delay = together ? 0 : DELAY[part]
        gsap.to(circle, { attr: { r: reach }, duration: 1 - delay, delay, ease: 'power1.inOut', onComplete: settle })
      })
    },
    puddle(colour) {
      gsap.to(puddle.current, { attr: { fill: colour }, duration: prefersReduced() ? 0 : 0.6, overwrite: true })
    },
  }))

  useEffect(() => {
    const node = svg.current
    return () => {
      gsap.killTweensOf(node.querySelectorAll('circle'))
      node.querySelectorAll('[data-layers]').forEach((h) => h.replaceChildren())
    }
  }, [])

  useGSAP(
    () => {
      if (prefersReduced()) return
      const blink = gsap.timeline({ repeat: -1, repeatDelay: 3.8, delay: 4 }).to('.dino-eye', {
        scaleY: 0.08, transformOrigin: '50% 55%', duration: 0.1, yoyo: true, repeat: 1, ease: 'power1.in',
      })
      // no blinking while the dinosaur is off screen
      const io = new IntersectionObserver(([e]) => blink.paused(!e.isIntersecting))
      io.observe(svg.current)
      return () => io.disconnect()
    },
    { scope: svg },
  )

  // The pupils follow the mouse and settle back when it leaves the window
  useGSAP(
    () => {
      if (prefersReduced() || isTouch()) return
      const pupils = gsap.utils.toArray('.dino-pupil')
      const moves = pupils.map((el, i) => ({
        eye: EYES[i],
        x: gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power2.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power2.out' }),
      }))
      const look = (e) => {
        if (e.pointerType === 'touch') return
        const box = svg.current.getBoundingClientRect()
        if (box.bottom < 0 || !box.width) return
        const p = toLocal({ x: e.clientX, y: e.clientY })
        moves.forEach(({ eye, x, y }) => {
          const dx = p.x - eye[0]
          const dy = p.y - eye[1]
          const far = Math.hypot(dx, dy) || 1
          const pull = Math.min(1, far / 140)
          x((dx / far) * pull * LOOK_X - REST[0])
          y((dy / far) * pull * LOOK_Y - REST[1])
        })
      }
      const rest = (e) => e.pointerType !== 'touch' && moves.forEach(({ x, y }) => (x(0), y(0)))
      window.addEventListener('pointermove', look, { passive: true })
      document.documentElement.addEventListener('pointerleave', rest)
      return () => {
        window.removeEventListener('pointermove', look)
        document.documentElement.removeEventListener('pointerleave', rest)
      }
    },
    { scope: svg },
  )

  const tap = (part) => (e) => onPart(part, { x: e.clientX, y: e.clientY })
  const key = (part) => (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    onPart(part, null)
  }

  return (
    <svg ref={svg} viewBox="0 0 480 480" className={className} role="group" aria-label="A white cartoon dinosaur to paint">
      <path ref={puddle} d="M62 452C78 424 140 436 190 430C260 420 330 428 392 434C440 438 462 456 430 468C380 484 300 474 240 476C170 480 40 484 62 452Z" fill="#EFE8D6" />
      {ORDER.map((part) => (
        <g
          key={part}
          data-part={part}
          role="button"
          tabIndex={0}
          aria-label={`Paint the ${LABEL[part]}`}
          className="dino-part cursor-pointer"
          onClick={tap(part)}
          onKeyDown={key(part)}
        >
          <g className="dino-line" fill={NAVY} stroke={NAVY} strokeWidth="10" strokeLinejoin="round">{shapes(part)}</g>
          <g fill="#fff">{shapes(part)}</g>
          <g data-layers={part} />
        </g>
      ))}
      <g pointerEvents="none" fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 232Q128 268 188 238" />
        <path d="M188 238Q194 232 194 224" />
        <path d="M112 332Q118 318 130 320M108 316Q116 306 128 310" />
        <path d="M186 452V440M204 454V440M288 452V440M306 454V440" />
        <path d="M66 186V192M92 180V186" strokeWidth="9" />
      </g>
      {EYES.map(([x, y]) => (
        <g key={x} className="dino-eye" pointerEvents="none">
          <ellipse cx={x} cy={y} rx="29" ry="36" fill="#fff" stroke={NAVY} strokeWidth="5" />
          <g className="dino-pupil">
            <ellipse cx={x + REST[0]} cy={y + REST[1]} rx="17" ry="22" fill={NAVY} />
            <circle cx={x - 11} cy={y - 5} r="7" fill="#fff" />
          </g>
        </g>
      ))}
    </svg>
  )
}
