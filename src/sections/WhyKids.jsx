import { motion } from 'framer-motion'
import { useRef } from 'react'
import PaintReveal from '../components/PaintReveal'
import { Brushed, Splat, WaveTop } from '../components/Shapes'
import { gsap, MOTION_OK, scrubTime, useGSAP } from '../lib/gsap'

function Tub({ color, label, tilt }) {
  return (
    <motion.div className="tub relative w-[30%] max-w-32" style={{ rotate: tilt }} whileHover={{ y: -10, rotate: 0 }}>
      <svg viewBox="0 0 120 130" className="w-full" aria-hidden="true">
        <path d="M12 34H108L101 118Q100 127 90 127H30Q20 127 19 118Z" fill={color} />
        <path d="M12 34H108L106 54Q92 48 86 66T66 60T46 72T28 56T14 54Z" fill="#fff" opacity=".35" />
        <rect x="6" y="18" width="108" height="20" rx="9" fill="#fff" />
        <ellipse cx="60" cy="19" rx="47" ry="9" fill={color} />
      </svg>
      <span className="absolute inset-x-0 bottom-[16%] text-center font-display text-lg font-bold text-navy sm:text-2xl">{label}</span>
    </motion.div>
  )
}

function Bubble({ children, color, className }) {
  return (
    <p className={`bubble relative w-fit rounded-[1.6rem] px-5 py-3 font-display text-xl font-bold leading-tight text-navy sm:text-2xl ${className}`} style={{ background: color }}>
      {children}
      <svg viewBox="0 0 30 24" className="absolute -bottom-4 left-8 w-7" fill={color} aria-hidden="true">
        <path d="M2 0H28Q16 10 4 23Q8 10 2 0Z" />
      </svg>
    </p>
  )
}

export default function WhyKids() {
  const root = useRef(null)
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from('.gift-peek', {
          yPercent: 75,
          stagger: 0.1,
          ease: 'back.out(1.6)',
          scrollTrigger: { trigger: '.gift', start: 'top 75%', end: 'top 35%', scrub: scrubTime(0.8) },
        })
        gsap.from('.bubble', {
          scale: 0,
          transformOrigin: '15% 110%',
          stagger: 0.18,
          duration: 0.5,
          ease: 'back.out(1.8)',
          scrollTrigger: { trigger: '.artists', start: 'top 65%' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="relative bg-cream pb-28 pt-20 md:pb-40 md:pt-28">
      <WaveTop color="#FFFBF0" seed="why" />
      <div className="wrap">
        <h2 className="title">Why kids love it</h2>

        <div className="mt-14 grid gap-x-10 gap-y-20 md:grid-cols-12">
          <div className="md:col-span-7">
            <h3 className="text-4xl md:text-5xl">
              <Brushed color="#F9B9D3" seed="diy">Creative DIY Kits</Brushed>
            </h3>
            <div className="mt-8 flex items-end gap-4 sm:gap-6">
              <Tub color="#F78FB3" label="Art" tilt={-4} />
              <Tub color="#FFC928" label="Craft" tilt={3} />
              <Tub color="#7FD6CF" label="Fun" tilt={-2} />
            </div>
          </div>

          <div className="gift md:col-span-5 md:pt-16">
            <div className="relative mx-auto max-w-sm">
              <div className="flex justify-center overflow-hidden px-6">
                {['koala', 'rabbit', 'teddy-bear'].map((id) => (
                  <div key={id} className={"gift-peek w-[36%] shrink-0 self-end"}>
                    <PaintReveal id={id} scrub decorative />
                  </div>
                ))}
              </div>
              <div className="relative -mt-7 rounded-b-3xl rounded-t-lg bg-yellow px-6 pb-7 pt-9 text-center">
                <span className="absolute inset-x-[-10px] top-0 h-5 rounded-md bg-orange" aria-hidden="true" />
                <h3 className="text-4xl">Unique Gift Ideas</h3>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {['For Kids', 'For All Ages'].map((t, i) => (
                    <span key={t} className={`rounded-l-full rounded-r-lg bg-white py-1.5 pl-6 pr-4 font-bold ${i ? 'rotate-2' : '-rotate-2'}`}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="relative md:col-span-6">
            <div className="relative mx-auto aspect-[10/8] max-w-[30rem]">
              <svg viewBox="0 0 500 400" className="absolute inset-0 size-full" aria-hidden="true">
                <path d="M250 18C400 10 488 100 482 208C477 300 400 300 372 286C330 266 300 300 322 338C340 372 290 390 230 384C100 372 14 300 18 196C22 90 120 24 250 18Z" fill="#E9C99B" />
                <circle cx="396" cy="338" r="15" fill="#FFFBF0" opacity="0" />
              </svg>
              <h3 className="absolute left-[14%] top-[12%] w-[70%] text-[clamp(1.9rem,5vw,3rem)]">Colorful Creations</h3>
              {[
                ['Learn', '#7FC4F5', '8%', '46%'],
                ['Make', '#8FD6A3', '35%', '58%'],
                ['Enjoy', '#FFB45E', '63%', '40%'],
              ].map(([t, c, left, top]) => (
                <span key={t} className="absolute grid w-[29%] place-items-center" style={{ left, top }}>
                  <Splat seed={t} color={c} className="w-full" />
                  <span className="absolute font-display text-[clamp(1.15rem,3vw,1.6rem)] font-bold">{t}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="artists md:col-span-6 md:pt-10">
            <h3 className="text-4xl md:text-5xl">
              <Brushed color="#D9BDF3" seed="artists">Happy Little Artists</Brushed>
            </h3>
            <div className="mt-8 grid grid-cols-2 items-end gap-4">
              <div>
                <Bubble color="#FFE08A" className="mb-6">Bright Minds</Bubble>
                <PaintReveal id="monkey" scrub decorative className="w-32 sm:w-40" />
              </div>
              <div>
                <Bubble color="#BFE9E5" className="mb-6">Beautiful Creations</Bubble>
                <PaintReveal id="puppy" scrub decorative className="w-28 sm:w-36" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
