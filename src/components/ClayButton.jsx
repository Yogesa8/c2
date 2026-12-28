import { motion } from 'framer-motion'

const TONES = {
  pink: ['#D01062', '#8E0742', '#fff'],
  green: ['#0E7A38', '#07491F', '#fff'],
  yellow: ['#FFC928', '#C98F00', '#1B2A6B'],
  teal: ['#4FD0C8', '#148A83', '#1B2A6B'],
  purple: ['#7B2CBF', '#4E1580', '#fff'],
  white: ['#FFFFFF', '#C9CEE6', '#1B2A6B'],
}
const press = { rest: { y: -6 }, hover: { y: -9 }, down: { y: -1 } }

export default function ClayButton({ tone = 'pink', line, href, className = '', children, ...rest }) {
  const [top, slab, ink] = TONES[tone]
  const Tag = href ? motion.a : motion.button
  const link = href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  return (
    <Tag
      {...(href ? { href, ...link } : { type: 'button' })}
      className={`clay ${className}`}
      style={{ '--top': top, '--slab': line ?? slab, '--line': line ? `3px solid ${line}` : '0', '--ink': ink }}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="down"
      {...rest}
    >
      <motion.span variants={press} transition={{ type: 'spring', stiffness: 600, damping: 18 }}>
        {children}
      </motion.span>
    </Tag>
  )
}
