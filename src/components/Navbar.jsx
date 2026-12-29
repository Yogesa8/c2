import { AnimatePresence, motion } from 'framer-motion'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { BRAND, NAV } from '../data/brand'
import { useDialog } from '../hooks/useDialog'
import { useKit } from '../hooks/useKit'
import { gsap, scrubTime, useGSAP } from '../lib/gsap'
import { scrollToId } from '../lib/scroll'
import { HELLO } from '../lib/whatsapp'
import { WhatsAppIcon } from './BrandIcons'
import PaintReveal from './PaintReveal'

const go = (id, after) => (e) => {
  e.preventDefault()
  after?.()
  scrollToId(id)
}

function MobileMenu({ onClose }) {
  const ref = useDialog(onClose)
  const bands = ['#EC1C74', '#FFC928', '#1FB5AD', '#F7941D']
  return (
    <motion.div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabIndex={-1}
      className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-cream lg:hidden"
      initial={{ y: '-100%' }}
      animate={{ y: 0 }}
      exit={{ y: '-100%' }}
      transition={{ type: 'spring', stiffness: 260, damping: 32 }}
    >
      <div className="flex shrink-0 items-center justify-between px-4 py-2">
        <img src="/brand/logo.webp" alt="" width="60" height="60" className="size-15" />
        <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-12 place-items-center rounded-full bg-navy text-white">
          <X size={26} strokeWidth={3} />
        </button>
      </div>
      <nav aria-label="Mobile" className="flex flex-1 flex-col">
        {NAV.map((n, i) => (
          <motion.a
            key={n.id}
            href={`#${n.id}`}
            onClick={go(n.id, onClose)}
            className="relative flex min-h-20 flex-1 items-center overflow-hidden px-6 font-display text-[2.1rem] font-extrabold text-navy"
            style={{ background: bands[i] }}
            initial={{ x: i % 2 ? '60%' : '-60%' }}
            animate={{ x: 0 }}
            transition={{ delay: 0.05 + i * 0.05, type: 'spring', stiffness: 240, damping: 26 }}
          >
            <span className={i === 0 ? 'text-white' : ''}>{n.label}</span>
            <span className="absolute right-5 top-1/2 w-20 -translate-y-1/2">
              <PaintReveal id={['rocket', 'octopus', 'dinosaur', 'puppy'][i]} progress={1} decorative />
            </span>
          </motion.a>
        ))}
      </nav>
      <a href={HELLO} target="_blank" rel="noopener noreferrer" className="flex min-h-16 shrink-0 items-center justify-center gap-3 bg-green-deep px-4 font-display text-xl font-bold text-white">
        <WhatsAppIcon /> {BRAND.phone}
      </a>
    </motion.div>
  )
}

export default function Navbar() {
  const [menu, setMenu] = useState(false)
  const { count, setOpen } = useKit()
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.fromTo('.nav-progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: scrubTime(0.2) } })
    },
    { scope: root },
  )

  return (
    <>
      <header ref={root} className="fixed inset-x-0 top-0 z-50 bg-cream">
        <div className="mx-auto flex h-[70px] max-w-[80rem] items-center justify-between gap-3 px-4 lg:px-8">
          <a href="#top" onClick={go('top')} aria-label={`${BRAND.name}, back to top`} className="flex min-h-12 items-center gap-3">
            <img src="/brand/logo.webp" alt="" width="60" height="60" className="size-15" />
            <span className="hidden font-display text-xl font-extrabold leading-none sm:block">{BRAND.name}</span>
          </a>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <motion.a
                key={n.id}
                href={`#${n.id}`}
                onClick={go(n.id)}
                className="relative flex min-h-12 items-center px-4 font-display text-lg font-bold"
                initial="off"
                whileHover="on"
                whileFocus="on"
              >
                {n.label}
                <motion.svg viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-x-4 bottom-1 h-2 w-[calc(100%-2rem)]" aria-hidden="true">
                  <motion.path
                    d="M2 6Q25 1 50 5T98 4"
                    fill="none"
                    stroke={n.color}
                    strokeWidth="5"
                    strokeLinecap="round"
                    variants={{ off: { pathLength: 0, opacity: 0 }, on: { pathLength: 1, opacity: 1 } }}
                    transition={{ duration: 0.25 }}
                  />
                </motion.svg>
              </motion.a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Open My Kit, ${count} ${count === 1 ? 'mould' : 'moulds'}`}
              className="relative flex h-12 items-center gap-2 rounded-full bg-yellow px-4 font-display text-lg font-bold"
              whileHover={{ rotate: -2 }}
              whileTap={{ scale: 0.94 }}
            >
              <ShoppingBag size={22} strokeWidth={2.6} aria-hidden="true" />
              My Kit
              <motion.span
                key={count}
                initial={{ scale: 1.6 }}
                animate={{ scale: 1 }}
                className="grid h-7 min-w-7 place-items-center rounded-full bg-navy px-1.5 text-base leading-none text-white"
              >
                {count}
              </motion.span>
            </motion.button>
            <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu} aria-controls="mobile-menu" className="grid size-12 place-items-center rounded-full bg-navy text-white lg:hidden">
              <Menu size={26} strokeWidth={3} />
            </button>
          </div>
        </div>
        <div className="nav-progress h-1.5 origin-left will-change-transform rounded-r-full bg-[linear-gradient(90deg,#EC1C74,#F7941D,#FFC928,#17A34A,#2E9BE6,#7B2CBF)]" aria-hidden="true" />
      </header>
      <AnimatePresence>{menu && <MobileMenu key="menu" onClose={() => setMenu(false)} />}</AnimatePresence>
    </>
  )
}
