import { useRef } from 'react'
import { MOULD_BY_ID } from '../data/moulds'
import { gsap, MOTION_OK, scrubTime, useGSAP } from '../lib/gsap'
import { brushClip, paintTween } from '../lib/paint'

/**
 * A mould that starts as a white cast and gets painted.
 * - progress: fixed value from 0 (white) to 1 (painted)
 * - scrub: the mould paints itself as it scrolls up the screen
 * - otherwise a parent timeline drives it with paintTween(element)
 */
export default function PaintReveal({
  id,
  progress = 0,
  scrub = false,
  eager = false,
  decorative = false,
  className = '',
}) {
  const mould = MOULD_BY_ID[id]
  const root = useRef(null)

  useGSAP(
    () => {
      if (!scrub) return
      gsap.matchMedia().add(MOTION_OK, () => {
        paintTween(root.current, {
          scrollTrigger: { trigger: root.current, start: 'top 88%', end: 'top 40%', scrub: scrubTime(0.8) },
        })
      })
    },
    { scope: root, dependencies: [scrub, id] },
  )

  const img = {
    width: mould.width,
    height: mould.height,
    loading: eager ? 'eager' : 'lazy',
    decoding: 'async',
    draggable: false,
  }
  return (
    <span ref={root} className={`relative block ${className}`}>
      <img {...img} src={mould.cast} alt="" className="block h-full w-full object-contain" />
      <img
        {...img}
        src={mould.image}
        alt={decorative ? '' : `Painted ${mould.name} mould`}
        data-paint={id}
        style={{ clipPath: brushClip(progress, id) }}
        className="absolute inset-0 block h-full w-full object-contain"
      />
    </span>
  )
}
