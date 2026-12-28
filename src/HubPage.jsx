import OrderButtons from './components/OrderButtons'
import PageShell from './components/PageShell'
import PaintReveal from './components/PaintReveal'
import { Brushed } from './components/Shapes'
import { GIFTS, GROUPS, GUIDE, HUB } from './data/content'
import { MOULD_BY_ID } from './data/moulds'

const link = 'inline-flex min-h-12 items-center font-bold underline underline-offset-4'

export default function HubPage() {
  return (
    <PageShell h1={HUB.h1} intro={HUB.intro} trail={[{ path: '/', label: 'Home' }, { label: HUB.label }]}>
      {GROUPS.map((g) => (
        <section key={g.key} className="mt-20">
          <h2 className="text-4xl md:text-5xl"><Brushed color={g.color} seed={g.key}>{g.label}</Brushed></h2>
          <ul className="mt-8 grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-7">
            {g.ids.map((id) => (
              <li key={id} className="text-center">
                <PaintReveal id={id} scrub className="mx-auto h-24 w-full max-w-36 sm:h-32" />
                <span className="mt-2 block font-display text-lg font-bold leading-tight">{MOULD_BY_ID[id].name}</span>
              </li>
            ))}
          </ul>
          <a href={g.path} className={`${link} mt-4`}>{g.label}: painting ideas and ordering</a>
        </section>
      ))}
      <p className="mt-20 max-w-[42rem] text-lg">
        Planning a birthday? See our <a href={GIFTS.path} className={link}>return gift ideas</a>. Painting for the first time? Read{' '}
        <a href={GUIDE.path} className={link}>how to paint a mould</a>.
      </p>
      <OrderButtons label="Build your kit" />
    </PageShell>
  )
}
