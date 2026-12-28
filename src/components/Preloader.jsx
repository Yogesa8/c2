import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'

const STRIPES = ['#EC1C74', '#F7941D', '#FFC928', '#17A34A', '#2E9BE6', '#7B2CBF']

export default function Preloader({ onDone }) {
  const root = useRef(null)
  const finish = useRef(onDone)

  useGSAP(
    () => {
      gsap
        .timeline({ onComplete: () => finish.current() })
        .fromTo('.pre-stripe', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.65, stagger: 0.02, ease: 'power2.inOut' })
        .fromTo('.pre-brush', { x: 0 }, { x: 560, duration: 0.7, ease: 'power2.inOut' }, 0)
        .fromTo('.pre-brush', { y: 0 }, { y: -46, duration: 0.35, yoyo: true, repeat: 1, ease: 'sine.out' }, 0)
        .fromTo('.pre-logo', { scale: 0, rotation: -18 }, { scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(2)' }, 0.4)
        .to(root.current, { yPercent: -100, duration: 0.35, ease: 'power2.in' }, 1.1)
    },
    { scope: root },
  )

  return (
    <div ref={root} className="fixed inset-0 z-[100] grid place-items-center bg-cream" role="status" aria-label="Loading C2 Create and Craft">
      <div className="relative w-[min(86vw,620px)]">
        <svg viewBox="0 0 640 260" className="w-full overflow-visible" aria-hidden="true">
          {STRIPES.map((c, i) => (
            <path key={c} className="pre-stripe" pathLength="1" strokeDasharray="1" strokeDashoffset="1" d={`M30 ${150 + i * 15}Q320 ${58 + i * 15} 600 ${150 + i * 15}`} stroke={c} strokeWidth="17" fill="none" />
          ))}
          <g className="pre-brush">
            <g transform="translate(30 188) rotate(24)">
              <path d="M-15 0Q-20 -34 0 -52Q20 -34 15 0Q0 9 -15 0Z" transform="rotate(180)" fill="#7B2CBF" />
              <rect x="-15" y="-32" width="30" height="34" rx="5" fill="#AEB7D6" />
              <path d="M-12 -30L-7 -165Q0 -176 7 -165L12 -30Z" fill="#F7941D" />
            </g>
          </g>
        </svg>
        <img src="/brand/logo.webp" alt="" width="500" height="500" className="pre-logo absolute left-1/2 top-1/2 -ml-20 -mt-20 size-40" />
      </div>
    </div>
  )
}
