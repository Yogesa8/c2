import { motion } from 'framer-motion'
import { Brush, Check, X } from 'lucide-react'
import { useState } from 'react'
import { useDialog } from '../hooks/useDialog'
import { useKit } from '../hooks/useKit'
import { askPrice } from '../lib/whatsapp'
import { WhatsAppIcon } from './BrandIcons'
import ClayButton from './ClayButton'
import PaintReveal from './PaintReveal'
import QtyStepper from './QtyStepper'
import { Splat } from './Shapes'

export default function MouldModal({ mould, onClose, onPaint }) {
  const ref = useDialog(onClose)
  const { add, kit, setOpen } = useKit()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const inKit = kit[mould.id] ?? 0

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto p-4" data-lenis-prevent>
      <motion.div className="fixed inset-0 bg-navy/60" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mould-title"
        tabIndex={-1}
        className="relative my-auto grid w-full max-w-3xl overflow-hidden rounded-[2rem] bg-cream md:grid-cols-2"
        initial={{ scale: 0.85, y: 40, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 30, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 340, damping: 26 }}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 grid size-12 place-items-center rounded-full bg-navy text-white">
          <X size={24} strokeWidth={3} />
        </button>
        <div className="relative grid min-h-56 place-items-center overflow-hidden bg-paper p-6 md:min-h-96">
          <motion.div className="absolute size-[120%] max-w-none" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.08, type: 'spring', stiffness: 160, damping: 16 }}>
            <Splat seed={mould.id} color={mould.accentColor} className="size-full opacity-60" />
          </motion.div>
          <PaintReveal id={mould.id} progress={1} eager className="relative h-44 w-full max-w-64 md:h-64" />
        </div>
        <div className="flex flex-col gap-4 p-6 md:p-8 md:pt-16">
          <div>
            <h2 id="mould-title" className="pr-12 text-4xl">{mould.name}</h2>
            <p className="note mt-2">{mould.line}</p>
          </div>
          <a href={askPrice(mould)} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-2 self-start font-bold text-green-deep underline decoration-2 underline-offset-4">
            <WhatsAppIcon size={20} /> Ask price on WhatsApp
          </a>
          <QtyStepper value={qty} onChange={setQty} label={mould.name} />
          <ClayButton
            tone="pink"
            className="mt-2"
            onClick={() => {
              add(mould.id, qty)
              setAdded(true)
            }}
          >
            {added && <Check size={22} strokeWidth={3} />} {added ? 'Add more to Kit' : 'Add to Kit'}
          </ClayButton>
          <button type="button" onClick={() => onPaint(mould.id)} className="flex min-h-12 items-center gap-2 self-start font-bold text-purple underline decoration-2 underline-offset-4">
            <Brush size={20} /> Try painting it here
          </button>
          <p role="status" className="min-h-12">
            {added && (
              <button
                type="button"
                className="min-h-12 text-left font-bold underline underline-offset-4"
                onClick={() => {
                  onClose()
                  setOpen(true)
                }}
              >
                {inKit} in your kit. Open My Kit
              </button>
            )}
          </p>
        </div>
      </motion.div>
    </div>
  )
}
