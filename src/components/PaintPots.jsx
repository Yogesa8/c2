import { motion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'

const SPRING = { type: 'spring', stiffness: 420, damping: 22 }

export default function PaintPots({ looks, active, onPick, playing, onToggle }) {
  return (
    <div className="flex items-end justify-center gap-1.5 sm:gap-3">
      <div role="group" aria-label="Paint the dinosaur" className="flex items-end gap-1.5 sm:gap-3">
        {looks.map((look, i) => (
          <motion.button
            key={look.name}
            type="button"
            data-pot={i}
            aria-label={`${look.name} paint`}
            aria-pressed={active === i}
            onClick={() => onPick(i)}
            className="block w-12 origin-bottom sm:w-16"
            initial={false}
            animate={active === i ? { y: -10, scale: 1.12 } : { y: 0, scale: 1 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING}
          >
            <svg viewBox="0 0 64 68" className="block w-full" aria-hidden="true">
              <path d="M9 20H55L51 58Q50 64 44 64H20Q14 64 13 58Z" fill="#fff" stroke="#1B2A6B" strokeWidth="4" strokeLinejoin="round" />
              <path d="M12 36H52L50 56Q49.500 61 44 61H20Q14.500 61 14 56Z" fill={look.body} />
              <ellipse cx="32" cy="17" rx="27" ry="12" fill={look.body} stroke="#1B2A6B" strokeWidth="4" />
            </svg>
          </motion.button>
        ))}
      </div>
      <motion.button
        type="button"
        onClick={onToggle}
        aria-label={playing ? 'Pause the colour show' : 'Play the colour show'}
        whileTap={{ scale: 0.9 }}
        className="grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-navy bg-white text-navy"
      >
        {playing ? <Pause size={22} fill="currentColor" aria-hidden="true" /> : <Play size={22} fill="currentColor" aria-hidden="true" />}
      </motion.button>
    </div>
  )
}
