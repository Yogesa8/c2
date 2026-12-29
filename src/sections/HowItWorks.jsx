import { useRef } from 'react'
import PaintReveal from '../components/PaintReveal'
import { Brushed, Splat, WaveTop } from '../components/Shapes'
import { gsap, MOTION_OK, ScrollTrigger, scrubTime, useGSAP } from '../lib/gsap'
import { setPaint } from '../lib/paint'

const HERO_ID = 'turtle'
const STEPS = [
  { n: 1, title: 'Pick your mould', text: 'Rockets, animals, cars, fruits. Choose the one that makes you smile.', color: '#FFC928' },
  { n: 2, title: 'Paint it your way', text: 'Green lion? Rainbow bus? There is no wrong colour.', color: '#F78FB3' },
  { n: 3, title: 'Show it off!', text: 'Put it on a shelf, gift it, or send us a photo on Instagram.', color: '#7FD6CF' },
]
const WIDE = '(min-width: 900px)'
// The mould stops at 0, 0.5 and 1 along each path
const PATHS = {
  wide: { box: [1000, 300], d: 'M165 150C250 20 300 20 350 140S430 280 500 150S600 10 670 130S760 270 835 150' },
  tall: { box: [100, 900], d: 'M50 150C68 200 68 250 50 300S32 400 50 450S68 550 50 600S32 700 50 750' },
}

export default function HowItWorks() {
  const root = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const build = (kind) => () => {
        const area = root.current.querySelector('.how-lane')
        const path = root.current.querySelector(`.how-path-${kind}`)
        const mover = root.current.querySelector('.how-mover')
        const layer = mover.querySelector('[data-paint]')
        const [bw, bh] = PATHS[kind].box
        const length = path.getTotalLength()
        const place = (p) => {
          const pt = path.getPointAtLength(length * p)
          const rest = Math.min(Math.abs(p), Math.abs(p - 0.5), Math.abs(p - 1))
          gsap.set(mover, {
            x: (pt.x / bw) * area.offsetWidth,
            y: (pt.y / bh) * area.offsetHeight,
            rotation: Math.sin(p * Math.PI * 8) * Math.min(rest * 90, 12),
          })
          path.style.strokeDashoffset = 1 - p
        }
        const travel = { p: 0 }
        const paint = { p: 0 }
        const move = () => place(travel.p)
        const colour = () => setPaint(layer, paint.p)
        gsap.set(mover, { xPercent: -50, yPercent: -50 })
        move()
        colour()
        gsap
          .timeline({
            scrollTrigger: {
              trigger: area,
              start: kind === 'wide' ? 'top 85%' : 'top 55%',
              end: kind === 'wide' ? 'bottom 55%' : 'bottom 75%',
              scrub: scrubTime(0.9),
              onRefresh: move,
            },
          })
          .to(travel, { p: 0.5, duration: 1, ease: 'power1.inOut', onUpdate: move })
          .to(paint, { p: 1, duration: 0.8, ease: 'none', onUpdate: colour })
          .to(travel, { p: 1, duration: 1, ease: 'power1.inOut', onUpdate: move })
          .fromTo('.how-cheer', { scale: 0, rotation: -60 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2)' })
        const ro = new ResizeObserver(move)
        ro.observe(area)
        return () => {
          ro.disconnect()
          path.style.strokeDashoffset = ''
          setPaint(layer, 1)
        }
      }
      mm.add(`${MOTION_OK} and ${WIDE}`, build('wide'))
      mm.add(`${MOTION_OK} and (max-width: 899.98px)`, build('tall'))
      ScrollTrigger.sort()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="how" data-no-fab="narrow" className="relative bg-cream py-24 md:py-32">
      <WaveTop color="#FFFBF0" seed="how-top" />
      <div className="wrap">
        <h2 className="title text-center">
          <Brushed color="#FFC928" seed="how">How It Works</Brushed>
        </h2>
        <div className="how-area relative mt-14 min-[900px]:mt-10">
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-[300px] w-full min-[900px]:block" aria-hidden="true">
            <path className="how-path-wide" d={PATHS.wide.d} pathLength="1" strokeDasharray="1" fill="none" stroke="#EC1C74" strokeWidth="14" strokeLinecap="round" vectorEffect="none" />
          </svg>
          <svg viewBox="0 0 100 900" preserveAspectRatio="none" className="pointer-events-none absolute inset-y-0 left-0 h-full w-[38%] min-[900px]:hidden" aria-hidden="true">
            <path className="how-path-tall" d={PATHS.tall.d} pathLength="1" strokeDasharray="1" fill="none" stroke="#EC1C74" strokeWidth="8" strokeLinecap="round" />
          </svg>
          <ol className="relative grid min-[900px]:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n} className="grid min-h-[17rem] grid-cols-[38%_1fr] items-center min-[900px]:min-h-0 min-[900px]:grid-cols-1 min-[900px]:text-center">
                <div className="grid place-items-center min-[900px]:h-[300px]">
                  <Splat seed={`step${s.n}`} color={s.color} className={`w-[125%] max-w-44 min-[900px]:w-64 min-[900px]:max-w-none ${i === 2 ? 'how-cheer' : ''}`} />
                </div>
                <div className="pl-5 min-[900px]:px-6 min-[900px]:pt-4">
                  <h3 className="text-[1.7rem] md:text-4xl">
                    <span className="mr-2 text-pink-deep">{s.n}.</span>
                    {s.title}
                  </h3>
                  <p className="mt-2 min-[900px]:mx-auto min-[900px]:max-w-72">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="how-lane pointer-events-none absolute inset-y-0 left-0 w-[38%] min-[900px]:h-[300px] min-[900px]:w-full">
            <div className="how-mover will-change-transform absolute left-0 top-0 w-28 motion-reduce:left-[50%] motion-reduce:top-[3%] motion-reduce:-ml-14 min-[900px]:w-44 min-[900px]:motion-reduce:left-[16.5%] min-[900px]:motion-reduce:top-[18%] min-[900px]:motion-reduce:-ml-22">
              <PaintReveal id={HERO_ID} decorative />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
