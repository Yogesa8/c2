import { motion } from 'framer-motion'

export default function PaintJar({ name, hex, side, selected, onPick }) {
  const lean = side === 'left' ? 13 : -13
  return (
    <motion.button
      type="button"
      data-jar={hex}
      aria-label={`${name} paint`}
      aria-pressed={selected}
      onClick={(e) => onPick(hex, e.currentTarget)}
      className="block w-12 origin-bottom md:w-18"
      initial={false}
      animate={{ rotate: selected ? lean : 0, scale: selected ? 1.1 : 1 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
    >
      <svg viewBox="0 0 72 84" className="block w-full" aria-hidden="true">
        <rect x="6" y="20" width="60" height="60" rx="14" fill="#fff" stroke="#1B2A6B" strokeWidth="4" />
        <path d="M10 40Q22 33 34 40T62 39V66Q62 76 52 76H20Q10 76 10 66Z" fill={hex} />
        <ellipse cx="36" cy="18" rx="28" ry="11" fill={hex} stroke="#1B2A6B" strokeWidth="4" />
        <path d="M18 50V62" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
      </svg>
    </motion.button>
  )
}
