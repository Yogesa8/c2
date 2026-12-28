import { AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import ClayButton from './components/ClayButton'
import MouldModal from './components/MouldModal'
import OrderButtons from './components/OrderButtons'
import PageShell from './components/PageShell'
import PaintReveal from './components/PaintReveal'
import { GIFTS, GROUPS, GUIDE, HUB } from './data/content'
import { IDEAS } from './data/ideas'
import { MOULD_BY_ID } from './data/moulds'

const link = 'inline-flex min-h-12 items-center font-bold underline underline-offset-4'

export default function GroupPage({ page }) {
  const group = GROUPS.find((g) => g.key === page.key)
  const [selected, setSelected] = useState(null)
  return (
    <PageShell h1={group.h1} color={group.color} intro={group.intro} trail={[{ path: '/', label: 'Home' }, HUB, { label: group.label }]}>
      <ul className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2">
        {group.ids.map((id) => {
          const m = MOULD_BY_ID[id]
          return (
            <li key={id} className="flex items-center gap-5 sm:gap-7">
              <PaintReveal id={id} scrub className="h-32 w-28 shrink-0 sm:h-44 sm:w-44" />
              <div>
                <h2 className="text-[1.7rem] md:text-3xl">{m.name}</h2>
                <p className="note mt-1 text-pink-deep">{m.line}</p>
                <p className="mt-2">{IDEAS[id]}</p>
                <ClayButton tone="yellow" className="mt-5" aria-label={`Choose ${m.name}`} onClick={() => setSelected(m)}>Choose this one</ClayButton>
              </div>
            </li>
          )
        })}
      </ul>
      <h2 className="mt-24 text-4xl">Keep exploring</h2>
      <ul className="mt-4 flex flex-wrap gap-x-7">
        {[...GROUPS.filter((g) => g !== group), GIFTS, GUIDE].map((g) => (
          <li key={g.path}><a href={g.path} className={link}>{g.label}</a></li>
        ))}
      </ul>
      <OrderButtons label="See all 45 moulds" href={HUB.path} />
      <AnimatePresence>
        {selected && (
          <MouldModal
            key={selected.id}
            mould={selected}
            onClose={() => setSelected(null)}
            onPaint={(id) => {
              window.location.href = `/?mould=${id}#paint`
            }}
          />
        )}
      </AnimatePresence>
    </PageShell>
  )
}
