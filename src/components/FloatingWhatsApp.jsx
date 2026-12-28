import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { HELLO } from '../lib/whatsapp'
import { WhatsAppIcon } from './BrandIcons'

/**
 * Steps aside whenever a [data-no-fab] area reaches the bottom corner, so it never
 * sits on top of tiles, paint tools or other buttons. "narrow" areas only matter
 * when the screen has no free margin beside the content.
 */
export default function FloatingWhatsApp() {
  const [clear, setClear] = useState(false)

  useEffect(() => {
    const busy = new Set()
    const wide = window.matchMedia('(min-width: 1400px)')
    const update = () =>
      setClear(![...busy].some((el) => el.dataset.noFab !== 'narrow' || !wide.matches))
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? busy.add(e.target) : busy.delete(e.target)))
        update()
      },
      { rootMargin: '-80% 0px 0px 0px' },
    )
    document.querySelectorAll('[data-no-fab]').forEach((el) => io.observe(el))
    wide.addEventListener('change', update)
    return () => {
      io.disconnect()
      wide.removeEventListener('change', update)
    }
  }, [])

  return (
    <AnimatePresence>
      {clear && (
        <motion.a
          href={HELLO}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className="fixed bottom-4 right-4 z-40 grid size-15 place-items-center rounded-full border-4 border-white bg-green-deep text-white"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          whileHover={{ rotate: 12 }}
          whileTap={{ scale: 0.9 }}
        >
          <WhatsAppIcon size={30} />
        </motion.a>
      )}
    </AnimatePresence>
  )
}
