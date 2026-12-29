import { useRef } from 'react'
import Actor from '../components/Actor'
import ClayButton from '../components/ClayButton'
import { WaveTop } from '../components/Shapes'
import { gsap, PINNED, scrubTime, ScrollTrigger, UNPINNED, useGSAP } from '../lib/gsap'
import { scrollToId, scrollToY } from '../lib/scroll'
import { ACTORS, LEAD, LENGTH, scenes, WORLDS } from './adventure/scenes'
import * as Backdrops from './adventure/Backdrops'

const RISE = 2.6

export default function Adventure({ onPick }) {
  const root = useRef(null)
  const ride = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const worlds = gsap.utils.toArray('.adv-world')
      const inWorld = (el) => (name) => el.querySelectorAll(name)

      // Moving moulds get their own layer while their scene is near the screen (see index.css)
      const near = { start: 'top bottom+=300', end: 'bottom top-=300', toggleClass: 'adv-live' }
      mm.add(UNPINNED, () => worlds.forEach((el) => ScrollTrigger.create({ trigger: el, ...near })))

      // Desktop: one pinned, scrubbed journey from space down to the garden
      mm.add(PINNED, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: '.adv-stage',
            start: 'top top',
            end: () => `+=${window.innerHeight * 9}`,
            pin: true,
            scrub: scrubTime(1),
            anticipatePin: 1,
            refreshPriority: 1,
            toggleClass: 'adv-live',
            invalidateOnRefresh: true,
          },
        })
        worlds.forEach((el, i) => {
          const t = i * LENGTH
          if (i) tl.fromTo(el, { yPercent: 114 }, { yPercent: 0, duration: RISE, ease: 'sine.inOut' }, t - RISE)
          scenes[WORLDS[i].id](tl, inWorld(el), t, false)
        })
        tl.to({}, { duration: 0.8 })
        ride.current = tl
        return () => {
          ride.current = null
        }
      })

      // Phones and short screens: five separate scenes that simply play as they pass
      mm.add(UNPINNED, () => {
        worlds.forEach((el, i) => {
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 45%', scrub: scrubTime(0.8), invalidateOnRefresh: true },
          })
          scenes[WORLDS[i].id](tl, inWorld(el), i ? LEAD : 0, true)
        })
      })
    },
    { scope: root },
  )

  // Tabbing to a link in a world that has not arrived yet brings that world on stage
  const reveal = (i) => (e) => {
    const tl = ride.current
    if (!tl || !e.target.matches(':focus-visible')) return
    const { start, end } = tl.scrollTrigger
    scrollToY(start + ((i * LENGTH + 2.5) / tl.duration()) * (end - start), true)
  }

  return (
    <section ref={root} aria-label="Scroll adventure" className="relative">
      <div className="adv-stage relative">
        {WORLDS.map((w, i) => {
          const Backdrop = Backdrops[w.backdrop]
          return (
            <div key={w.id} className="adv-world" style={{ background: w.bg, zIndex: i + 1 }}>
              <WaveTop color={w.wave} seed={w.id} />
              <div className="adv-scene absolute inset-0 overflow-clip">
                <Backdrop />
                {ACTORS[w.id].map((a) => (
                  <Actor key={a.id} {...a} />
                ))}
                {w.id === 'sky' && (
                  <div className="sky-banner absolute left-[calc(20%+min(56vw,17rem))] top-[calc(36%+min(11vw,3.4rem))] flex items-center min-[900px]:left-[calc(12%+min(21vw,38vh))] min-[900px]:top-[calc(44%+min(4.5vw,8vh))]">
                    <span className="h-1 w-8 bg-navy min-[900px]:w-16" />
                    <span className="block bg-pink-deep py-3 pl-5 pr-12 font-display text-[1.35rem] font-extrabold leading-none text-white [clip-path:polygon(0_0,100%_0,calc(100%-26px)_50%,100%_100%,0_100%)] min-[900px]:py-5 min-[900px]:pr-20 min-[900px]:text-[clamp(1.8rem,3.4vw,3.2rem)]">
                      <span className="whitespace-nowrap">Small Hands Big Dreams</span>
                    </span>
                  </div>
                )}
                {w.front && <Backdrops.JungleFront />}
              </div>
              <div className="absolute left-0 top-0 z-20 w-full px-6 pt-10 min-[900px]:px-[6vw] min-[900px]:pt-[calc(70px+7vh)]" onFocus={reveal(i)}>
                <h2 className="title" style={{ color: w.ink }}>{w.title}</h2>
                <div data-no-fab="narrow" className="mt-6 w-fit">
                  <ClayButton tone={w.tone} onClick={() => onPick(w.category)}>{w.link}</ClayButton>
                </div>
              </div>
              {i === 0 && (
                <button type="button" onClick={() => scrollToId('how')} className="absolute bottom-5 left-[6vw] z-20 hidden min-h-12 px-2 font-bold text-white underline underline-offset-4 min-[900px]:block">
                  Skip the ride
                </button>
              )}
            </div>
          )
        })}
      </div>
      <div className="relative z-10">
        <WaveTop color="#DDF4F2" seed="land" />
      </div>
    </section>
  )
}
