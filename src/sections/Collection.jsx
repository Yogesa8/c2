import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import MouldModal from '../components/MouldModal'
import PaintReveal from '../components/PaintReveal'
import { Splat, WaveTop } from '../components/Shapes'
import { CATEGORIES, MOULDS } from '../data/moulds'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../lib/gsap'
import { paintTween, setPaint } from '../lib/paint'

const FILTERS = ['All', ...CATEGORIES]
const FILTER_INK = { All: '#1B2A6B', Space: '#1668B0', Vehicles: '#D01062', Animals: '#A64B00', Fantasy: '#7B2CBF', Fruits: '#0E7A38' }
// A few favourites get more room so the wall has rhythm instead of one repeated tile
const SIZE = {
  rocket: 'big', dinosaur: 'big', octopus: 'big', 'lion-face': 'big', pineapple: 'big',
  airplane: 'wide', 'yellow-bus': 'wide', 'orange-racer': 'wide', watermelon: 'wide', unicorn: 'big', cow: 'big',
}
const SPAN = { big: 'col-span-2 row-span-2', wide: 'col-span-2' }

const wiggle = { rest: { rotate: 0, scale: 1 }, hover: { rotate: [0, -7, 6, -4, 0], scale: 1.06, transition: { duration: 0.55 } }, down: { scale: 0.93 } }
const burst = { rest: { scale: 0, rotate: -50 }, hover: { scale: 1, rotate: 0 }, down: { scale: 1.15, rotate: 0 } }

function Tile({ mould, onOpen, painted }) {
  return (
    <motion.li
      layout
      className={`tile ${SPAN[SIZE[mould.id]] ?? ''}`}
      initial={painted ? { opacity: 0, scale: 0.6 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
    >
      <motion.button
        type="button"
        onClick={() => onOpen(mould)}
        aria-label={`${mould.name}, see details`}
        className="relative flex size-full flex-col items-center justify-end gap-1 p-2"
        initial="rest"
        animate="rest"
        whileHover="hover"
        whileFocus="hover"
        whileTap="down"
      >
        <motion.span variants={burst} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="absolute inset-x-0 bottom-6 top-0 grid place-items-center">
          <Splat seed={mould.id} color={mould.accentColor} className="h-full w-full max-w-72 opacity-70" />
        </motion.span>
        <motion.span variants={wiggle} className="relative flex min-h-0 w-full flex-1 items-center justify-center">
          <PaintReveal id={mould.id} progress={painted ? 1 : 0} decorative className="h-full w-full max-w-64" />
        </motion.span>
        <span className="relative font-display text-lg font-bold leading-tight">{mould.name}</span>
      </motion.button>
    </motion.li>
  )
}

export default function Collection({ filter, setFilter, onPaint }) {
  const root = useRef(null)
  const [selected, setSelected] = useState(null)
  // Once someone starts filtering, everything is shown in full colour
  const [painted, setPainted] = useState(false)
  const shown = filter === 'All' ? MOULDS : MOULDS.filter((m) => m.category === filter)

  if (filter !== 'All' && !painted) setPainted(true)

  useGSAP(
    () => {
      if (painted) {
        root.current.querySelectorAll('.tile [data-paint]').forEach((el) => setPaint(el, 1))
        return
      }
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray('.tile').forEach((el, i) => {
          paintTween(el, { duration: 0.9, delay: (i % 4) * 0.09, ease: 'power1.inOut', scrollTrigger: { trigger: el, start: 'top 82%', once: true } })
        })
      })
    },
    { scope: root, dependencies: [painted], revertOnUpdate: true },
  )

  // The page height changes with the filter, so later scroll scenes must re-measure
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 650)
    return () => clearTimeout(id)
  }, [filter])

  return (
    <section ref={root} id="moulds" data-no-fab="narrow" className="relative bg-paper pb-28 pt-16 md:pb-40 md:pt-24">
      <WaveTop color="#FFF4D6" seed="moulds" />
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="title">Pick a mould, any mould</h2>
          <p className="max-w-xs text-lg">{MOULDS.length} little casts, all waiting for paint. Tap one to see it up close.</p>
        </div>

        <div role="group" aria-label="Filter moulds" className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((name) => {
            const on = filter === name
            return (
              <motion.button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(name)}
                whileTap={{ scale: 0.93 }}
                className={`relative min-h-12 rounded-full px-5 font-display text-lg font-bold transition-colors ${on ? 'text-white' : 'bg-white hover:bg-yellow'}`}
              >
                {on && (
                  <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full" style={{ background: FILTER_INK[name] }} transition={{ type: 'spring', stiffness: 420, damping: 32 }} />
                )}
                <span className="relative">{name}</span>
              </motion.button>
            )
          })}
        </div>
        <p role="status" className="sr-only">{shown.length} moulds shown</p>

        <ul className="relative mt-8 grid auto-rows-[10.5rem] grid-flow-dense grid-cols-2 gap-3 sm:grid-cols-4 lg:auto-rows-[11rem] lg:grid-cols-6 lg:gap-4">
          {/* tiles leave at once: animating dozens out together froze slower phones */}
          {shown.map((m) => (
            <Tile key={m.id} mould={m} onOpen={setSelected} painted={painted} />
          ))}
        </ul>
      </div>
      <AnimatePresence>
        {selected && (
          <MouldModal
            key={selected.id}
            mould={selected}
            onClose={() => setSelected(null)}
            onPaint={(id) => {
              setSelected(null)
              onPaint(id)
            }}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
