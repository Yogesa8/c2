import { useRef } from 'react'
import { WaveTop } from '../components/Shapes'
import { gsap, MOTION_OK, scrubTime, useGSAP } from '../lib/gsap'

const RAINBOW = ['#EC1C74', '#F7941D', '#FFC928', '#17A34A', '#2E9BE6', '#7B2CBF']
const INKS = ['#D01062', '#C95F00', '#1668B0', '#0E7A38', '#0C7A74', '#7B2CBF']

export default function ThankYou() {
  const root = useRef(null)
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.fromTo(
          '.thanks-stripe',
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            stagger: 0.06,
            ease: 'none',
            scrollTrigger: { trigger: '.thanks-art', start: 'top 85%', end: 'bottom 85%', scrub: scrubTime(0.8) },
          },
        )
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative bg-paper pt-16 md:pt-20">
      <WaveTop color="#FFF4D6" seed="thanks" />
      <div className="wrap text-center">
        <h2 className="text-[clamp(3.6rem,13vw,9rem)] leading-[0.9] tracking-[-0.02em]" aria-label="Thank You!">
          <span aria-hidden="true">
            {[...'Thank You!'].map((ch, i) => (
              <span key={i} style={{ color: INKS[i % INKS.length] }}>{ch}</span>
            ))}
          </span>
        </h2>
        <p className="mt-4 font-display text-2xl font-bold leading-tight md:text-4xl">For being a part of our creative journey!</p>
        <p className="mt-3 text-lg md:text-xl">Your support means the world to us!</p>
        <p className="note mt-6 text-pink-deep">Little moments of creativity create big happiness!</p>
      </div>
      <div className="thanks-art relative mx-auto mt-6 max-w-[47rem] px-3">
        <img
          src="/brand/kids-painting.webp"
          width="1268"
          height="464"
          loading="lazy"
          decoding="async"
          alt="A boy and a girl smiling while they paint a star and a kitten mould at a table full of paint pots"
          className="relative w-full"
        />
        <svg viewBox="0 0 1000 170" preserveAspectRatio="none" className="relative left-1/2 -mb-4 -mt-3 h-[clamp(84px,15vw,150px)] w-[100vw] max-w-none -translate-x-1/2" aria-hidden="true">
          {RAINBOW.map((c, i) => (
            <path key={c} className="thanks-stripe" pathLength="1" strokeDasharray="1" d={`M-10 ${20 + i * 24}Q250 ${2 + i * 24} 500 ${20 + i * 24}T1010 ${18 + i * 24}`} stroke={c} strokeWidth="27" fill="none" />
          ))}
        </svg>
      </div>
    </section>
  )
}
