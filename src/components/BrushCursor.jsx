import { useImperativeHandle, useRef } from 'react'
import { gsap, prefersReduced } from '../lib/gsap'

/**
 * The brush. The tip of the bristles sits exactly on this element's 0,0 point.
 * ref.moveTo(x, y) is immediate; ref.glideTo rests it; ref.dip visits a jar and comes back.
 * All positions are px inside the nearest positioned parent.
 */
export default function BrushCursor({ ref, color }) {
  const el = useRef(null)
  const at = useRef({ x: 0, y: 0 })

  useImperativeHandle(ref, () => ({
    moveTo(x, y) {
      gsap.killTweensOf(el.current)
      at.current = { x, y }
      gsap.set(el.current, { x, y })
    },
    glideTo(x, y) {
      at.current = { x, y }
      gsap.to(el.current, { x, y, duration: prefersReduced() ? 0 : 0.25, ease: 'power2.out', overwrite: true })
    },
    dip(x, y) {
      if (prefersReduced()) return
      gsap
        .timeline()
        .to(el.current, { x, y, duration: 0.17, ease: 'power2.out', overwrite: true })
        .to(el.current, { ...at.current, duration: 0.19, ease: 'power2.inOut' })
    },
  }))

  return (
    <div ref={el} className="brush pointer-events-none absolute left-0 top-0 z-20 size-0" aria-hidden="true">
      <svg viewBox="0 0 60 200" className="absolute bottom-0 left-[-16px] h-28 w-8 origin-[50%_100%] rotate-[38deg] overflow-visible md:left-[-24px] md:h-40 md:w-12">
        <path d="M22 84L18 14Q18 3 30 3Q42 3 42 14L38 84Z" fill="#F7941D" stroke="#1B2A6B" strokeWidth="5" strokeLinejoin="round" />
        <rect x="15" y="82" width="30" height="40" rx="5" fill="#fff" stroke="#1B2A6B" strokeWidth="5" />
        <path d="M15 122C6 150 14 176 30 198C46 176 54 150 45 122Z" fill={color} stroke="#1B2A6B" strokeWidth="5" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
