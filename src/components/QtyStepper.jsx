import { Minus, Plus } from 'lucide-react'
import { MAX_QTY } from '../lib/kitContext'

export default function QtyStepper({ value, onChange, min = 1, label }) {
  const btn =
    'grid size-12 place-items-center rounded-full bg-paper text-navy transition-colors hover:bg-yellow disabled:opacity-40 disabled:hover:bg-paper'
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="flex items-center gap-1">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`One less ${label}`}>
        <Minus size={20} strokeWidth={3} />
      </button>
      <span className="min-w-10 text-center font-display text-2xl font-bold" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label={`One more ${label}`}>
        <Plus size={20} strokeWidth={3} />
      </button>
    </div>
  )
}
