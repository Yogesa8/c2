import { AnimatePresence, motion } from 'framer-motion'
import { Trash2, X } from 'lucide-react'
import { MOULD_BY_ID } from '../data/moulds'
import { useDialog } from '../hooks/useDialog'
import { useKit } from '../hooks/useKit'
import { scrollToId } from '../lib/scroll'
import { orderLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './BrandIcons'
import ClayButton from './ClayButton'
import PaintReveal from './PaintReveal'
import QtyStepper from './QtyStepper'

function Drawer({ onClose }) {
  const ref = useDialog(onClose)
  const { kit, setQty, count } = useKit()
  const items = Object.keys(kit)

  return (
    <div className="fixed inset-0 z-[80]">
      <motion.div className="absolute inset-0 bg-navy/55" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="kit-title"
        tabIndex={-1}
        data-lenis-prevent
        className="absolute inset-y-0 right-0 flex w-full max-w-[27rem] flex-col bg-cream"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 34 }}
      >
        <div className="flex items-center justify-between bg-yellow px-5 py-4">
          <h2 id="kit-title" className="text-3xl">My Kit</h2>
          <button type="button" onClick={onClose} aria-label="Close My Kit" className="grid size-12 place-items-center rounded-full bg-navy text-white">
            <X size={24} strokeWidth={3} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <PaintReveal id="teddy-bear" decorative className="w-40" />
            <p className="font-display text-2xl font-bold">Your kit is empty</p>
            <p>Pick a mould you love and tap “Add to Kit”.</p>
            <ClayButton
              tone="teal"
              onClick={() => {
                onClose()
                scrollToId('moulds')
              }}
            >
              Explore Moulds
            </ClayButton>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto overscroll-contain px-5 py-3">
              <AnimatePresence initial={false}>
                {items.map((id) => {
                  const m = MOULD_BY_ID[id]
                  return (
                    <motion.li key={id} layout exit={{ opacity: 0, x: 80 }} className="flex items-center gap-3 border-b-2 border-dashed border-navy/15 py-3">
                      <PaintReveal id={id} progress={1} decorative className="size-18 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-lg font-bold leading-tight">{m.name}</p>
                        <QtyStepper value={kit[id]} onChange={(n) => setQty(id, n)} label={m.name} />
                      </div>
                      <button type="button" onClick={() => setQty(id, 0)} aria-label={`Remove ${m.name}`} className="grid size-12 shrink-0 place-items-center rounded-full text-pink-deep hover:bg-pink/10">
                        <Trash2 size={22} />
                      </button>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
            <div className="bg-paper px-5 pb-6 pt-4">
              <p className="mb-4 flex justify-between font-display text-lg font-bold">
                <span>{count} {count === 1 ? 'mould' : 'moulds'}</span>
                <span>Ask price on WhatsApp</span>
              </p>
              <ClayButton tone="green" href={orderLink(kit)} className="w-full">
                <WhatsAppIcon /> Send order on WhatsApp
              </ClayButton>
              <p className="mt-3 text-center text-base">Opens WhatsApp with your list ready to send.</p>
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}

export default function KitDrawer() {
  const { open, setOpen } = useKit()
  return <AnimatePresence>{open && <Drawer key="kit" onClose={() => setOpen(false)} />}</AnimatePresence>
}
