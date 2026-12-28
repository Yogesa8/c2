import { useRef } from 'react'
import { WhatsAppIcon } from '../components/BrandIcons'
import ClayButton from '../components/ClayButton'
import DinoMascot from '../components/DinoMascot'
import PaintPots from '../components/PaintPots'
import { BRAND } from '../data/brand'
import { LOOKS } from '../data/looks'
import { useAutoPaint } from '../hooks/useAutoPaint'
import { gsap, MOTION_OK, prefersReduced, useGSAP } from '../lib/gsap'
import { scrollToId } from '../lib/scroll'

const LINES = ['Colour it.', 'Make it', 'Yours!']
const NAVY = '#1B2A6B'

export default function Hero({ ready }) {
  const root = useRef(null)
  const dino = useRef(null)

  const applyLook = (i) => {
    const look = LOOKS[i]
    const pot = root.current.querySelector(`[data-pot="${i}"]`).getBoundingClientRect()
    dino.current.paint(
      { body: look.body, belly: look.belly, spots: look.accent, spikes: look.accent },
      { x: pot.left + pot.width / 2, y: pot.top },
    )
    dino.current.puddle(look.body)
    gsap.to('.hero-underline', { attr: { stroke: look.body }, duration: prefersReduced() ? 0 : 0.6, overwrite: true })
  }

  const { active, playing, interact, toggle } = useAutoPaint({
    count: LOOKS.length,
    section: root,
    ready,
    startPaused: prefersReduced(),
    onStep: applyLook,
  })

  const pickPot = (i) => {
    interact(i)
    applyLook(i)
  }
  const paintPart = (part, point) => {
    // nothing chosen yet: start with the first pot
    if (active === null) interact(0)
    else interact()
    dino.current.paint({ [part]: LOOKS[active ?? 0].body }, point, true)
  }

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline({ paused: !ready })
          .from('.hero-line > span', { yPercent: 115, duration: 0.5, stagger: 0.09, ease: 'power3.out' })
          .from('.hero-fade', { opacity: 0, duration: 0.3 }, 0.4)
          .from('.hero-dino', { scale: 0, transformOrigin: '50% 95%', duration: 0.55, ease: 'back.out(1.7)' }, 0.55)
      })
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  )

  return (
    <section ref={root} id="top" data-no-fab className="bg-cream pt-[76px]">
      <div className="mx-auto grid max-w-[80rem] grid-cols-1 gap-x-6 px-5 pb-12 pt-4 min-[900px]:min-h-[calc(100svh-76px)] min-[900px]:grid-cols-[45fr_55fr] min-[900px]:grid-rows-[1fr_auto_auto_1fr] min-[900px]:px-8 min-[900px]:py-6">
        <div className="text-center min-[900px]:col-start-1 min-[900px]:row-start-2 min-[900px]:text-left">
          <h1 className="text-[clamp(2.5rem,7vw,6rem)] font-bold leading-none text-navy">
            {LINES.map((line, i) => (
              <span key={line} className="hero-line block overflow-hidden pt-[0.06em]">
                <span className="relative inline-block">
                  {line}{' '}
                  {i === 2 && (
                    <svg viewBox="0 0 300 26" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-[0.02em] h-[0.17em] w-full overflow-visible" aria-hidden="true">
                      <path className="hero-underline" d="M8 16C70 6 130 8 176 12S260 16 292 9" fill="none" stroke={LOOKS[0].body} strokeWidth="13" strokeLinecap="round" />
                    </svg>
                  )}
                </span>
              </span>
            ))}
          </h1>
          <p className="hero-fade mt-2 text-xl font-bold min-[900px]:mt-6 min-[900px]:text-2xl">Small Hands Big Dreams</p>
        </div>

        <div className="mt-2 flex flex-col items-center justify-center min-[900px]:col-start-2 min-[900px]:row-span-4 min-[900px]:row-start-1 min-[900px]:mt-0">
          <div className="hero-dino w-[min(80vw,40svh,20rem)] sm:w-[min(62vw,42svh,28rem)] min-[900px]:w-[min(46vw,calc(100svh-260px),36rem)]">
            <DinoMascot ref={dino} onPart={paintPart} className="block w-full overflow-visible" />
          </div>
          <div className="hero-fade mt-5 min-[900px]:mt-7">
            <PaintPots looks={LOOKS} active={active} onPick={pickPot} playing={playing} onToggle={toggle} />
          </div>
        </div>

        <div className="hero-fade mt-9 flex flex-wrap justify-center gap-x-4 gap-y-5 min-[900px]:col-start-1 min-[900px]:row-start-3 min-[900px]:mt-11 min-[900px]:justify-start">
          <ClayButton tone="yellow" line={NAVY} onClick={() => scrollToId('moulds')}>Explore Moulds</ClayButton>
          <ClayButton tone="white" line={NAVY} href={BRAND.whatsapp}>
            <WhatsAppIcon size={22} className="text-green-deep" /> Order on WhatsApp
          </ClayButton>
        </div>
      </div>
    </section>
  )
}
