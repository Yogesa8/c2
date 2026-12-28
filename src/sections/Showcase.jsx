import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { MOULD_BY_ID } from '../data/moulds'
import { prefersReduced } from '../lib/gsap'

const PICKS = ['rocket', 'unicorn', 'yellow-bus', 'lion', 'strawberry', 'dinosaur', 'octopus'].map((id) => MOULD_BY_ID[id])
const M = PICKS.length
// Every mould exists twice, so the far side always has a hidden copy ready to slide in
const SLIDES = [...PICKS, ...PICKS]
const N = SLIDES.length
const AUTOPLAY = 3000
const EASE = ['transform', 'filter', 'opacity'].map((p) => `${p} 600ms ease-in-out`).join(',')

const mix = (stops, d) => {
  const i = Math.min(Math.floor(d), stops.length - 2)
  const t = Math.min(d - i, 1)
  return stops[i] + (stops[i + 1] - stops[i]) * t
}
const SCALE = [1.2, 0.75, 0.6, 0.5]
const GREY = [0, 85, 85, 85]

/** How far out each neighbour sits, in px, and how many are visible on each side. */
function geometry(stage) {
  const w = stage.offsetWidth
  const slide = stage.querySelector('[data-slide]').offsetWidth
  if (w < 640) return { x: [0, w * 0.5, w * 0.95, w * 1.3], fade: [1, 0.5, 0, 0] }
  if (w < 1024) return { x: [0, slide * 1.32, slide * 2.2, slide * 2.8], fade: [1, 0.5, 0, 0] }
  return { x: [0, slide * 1.28, slide * 2.24, slide * 2.9], fade: [1, 0.5, 0.5, 0] }
}

export default function Showcase() {
  const stage = useRef(null)
  const track = useRef({ pos: 0, slots: SLIDES.map((_, i) => (i > N / 2 ? i - N : i)) })
  const drag = useRef(null)
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const [awake, setAwake] = useState(false)
  const active = ((index % M) + M) % M

  const place = useCallback((pos, animate) => {
    const t = track.current
    const els = stage.current.querySelectorAll('[data-slide]')
    const { x, fade } = geometry(stage.current)
    const paint = (el, offset, smooth) => {
      const d = Math.min(Math.abs(offset), 3)
      el.style.transition = smooth ? EASE : 'none'
      el.style.transform = `translate(-50%, -50%) translateX(${(Math.sign(offset) * mix(x, d)).toFixed(1)}px) scale(${mix(SCALE, d).toFixed(3)})`
      el.style.filter = `grayscale(${mix(GREY, d).toFixed(0)}%)`
      el.style.opacity = mix(fade, d).toFixed(3)
      el.style.zIndex = 30 - Math.round(d) * 10
      el.style.pointerEvents = mix(fade, d) > 0.2 ? '' : 'none'
    }
    // Hidden slides hop to the side they will enter from. Nobody can see them do it.
    let hopped = false
    els.forEach((el, i) => {
      const best = i + N * Math.round((pos - i) / N)
      if (best === t.slots[i] || Math.abs(t.slots[i] - t.pos) < 2.99) return
      t.slots[i] = best
      paint(el, best - t.pos, false)
      hopped = true
    })
    if (hopped) void stage.current.offsetWidth
    els.forEach((el, i) => paint(el, t.slots[i] - pos, animate))
    t.pos = pos
  }, [])

  const goTo = useCallback(
    (next) => {
      place(next, !prefersReduced())
      setIndex(next)
    },
    [place],
  )
  const settled = useRef(0)
  useEffect(() => {
    settled.current = index
  }, [index])

  useEffect(() => {
    const ro = new ResizeObserver(() => place(settled.current, false))
    ro.observe(stage.current)
    return () => ro.disconnect()
  }, [place])

  useEffect(() => {
    let seen = false
    const update = () => setAwake(seen && !document.hidden)
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting
        update()
      },
      { threshold: 0.4 },
    )
    io.observe(stage.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (!awake || held || prefersReduced()) return
    const id = setTimeout(() => goTo(index + 1), AUTOPLAY)
    return () => clearTimeout(id)
  }, [awake, held, index, goTo])

  const toMould = (i) => {
    let step = (((i - index) % M) + M) % M
    if (step > M / 2) step -= M
    if (step) goTo(index + step)
  }

  const down = (e) => {
    if (e.button > 0 || drag.current) return
    drag.current = { id: e.pointerId, x: e.clientX, moved: false, step: geometry(stage.current).x[1], from: index, t: e.timeStamp }
    setHeld(true)
  }
  const move = (e) => {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < 6) return
      d.moved = true
      stage.current.setPointerCapture(e.pointerId)
    }
    d.pos = d.from - Math.max(-2, Math.min(2, dx / d.step))
    place(d.pos, false)
  }
  const up = (e) => {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    drag.current = null
    setHeld(e.pointerType === 'mouse' && e.type !== 'pointercancel')
    if (!d.moved) {
      const slide = e.type === 'pointerup' && e.target.closest('[data-slide]')
      if (slide) toMould(Number(slide.dataset.slide) % M)
      return
    }
    const dx = e.clientX - d.x
    const flick = Math.abs(dx) > 30 && e.timeStamp - d.t < 300
    let target = Math.round(d.pos)
    if (flick && target === d.from) target -= Math.sign(dx)
    goTo(target)
  }

  const arrow = 'grid size-13 shrink-0 place-items-center rounded-full border-[3px] border-navy bg-white text-navy transition-colors hover:bg-yellow'
  return (
    <section
      id="showcase"
      data-no-fab
      aria-roledescription="carousel"
      aria-label="Our moulds"
      className="relative overflow-x-clip bg-cream pb-32 pt-14 md:pb-44 md:pt-20"
      onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <h2 className="px-5 text-center text-[clamp(2rem,4.4vw,3.4rem)]">Meet the moulds</h2>
      <div
        ref={stage}
        className="show-stage relative mt-4 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && !drag.current && setHeld(false)}
      >
        {SLIDES.map((m, i) => {
          const on = ((index % N) + N) % N === i
          return (
            <div key={i} data-slide={i} data-active={on} aria-hidden={!on} className="show-slide">
              <div className="show-art">
                <span className="show-shadow" />
                <img src={m.image} width={m.width} height={m.height} alt={on ? `Painted ${m.name} mould` : ''} draggable={false} decoding="async" className="relative size-full object-contain" />
              </div>
              <p className="show-name">{m.name}</p>
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex justify-center gap-5">
        <button type="button" className={arrow} aria-label="Previous mould" onClick={() => goTo(index - 1)}>
          <ChevronLeft size={28} strokeWidth={3} aria-hidden="true" />
        </button>
        <button type="button" className={arrow} aria-label="Next mould" onClick={() => goTo(index + 1)}>
          <ChevronRight size={28} strokeWidth={3} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2 flex justify-center">
        {PICKS.map((m, i) => (
          <button key={m.id} type="button" aria-label={`Show ${m.name}`} aria-current={i === active} onClick={() => toMould(i)} className="grid size-12 place-items-center">
            <span className={`h-3.5 rounded-full border-2 border-navy transition-all duration-300 ${i === active ? 'w-8 bg-pink' : 'w-3.5 bg-white'}`} />
          </button>
        ))}
      </div>
    </section>
  )
}
