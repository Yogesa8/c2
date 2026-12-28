import OrderButtons from './components/OrderButtons'
import PageShell from './components/PageShell'
import PaintReveal from './components/PaintReveal'
import { GIFTS, GROUPS, GUIDE, HUB } from './data/content'

const link = 'inline-flex min-h-12 items-center font-bold underline underline-offset-4'

export default function GiftsPage() {
  return (
    <PageShell h1={GIFTS.h1} color="#F9B9D3" intro={GIFTS.intro} trail={[{ path: '/', label: 'Home' }, { label: GIFTS.label }]}>
      <h2 className="mt-20 text-4xl md:text-5xl">{GIFTS.themesTitle}</h2>
      <div className="mt-10 space-y-14">
        {GIFTS.themes.map((t, i) => (
          <section key={t.title} className={`flex flex-col gap-5 md:items-center md:gap-12 ${i % 2 ? 'md:flex-row-reverse' : 'md:flex-row'}`}>
            <div className="flex items-end gap-3 md:w-3/5">
              {t.ids.map((id) => (
                <PaintReveal key={id} id={id} scrub className="w-1/4 max-w-36" />
              ))}
            </div>
            <div className="md:w-2/5">
              <h3 className="text-3xl">{t.title}</h3>
              <p className="mt-2 text-lg">{t.text}</p>
            </div>
          </section>
        ))}
      </div>
      <h2 className="mt-24 text-4xl md:text-5xl">{GIFTS.planTitle}</h2>
      <ol className="mt-8 max-w-[42rem] space-y-7">
        {GIFTS.plan.map((s, i) => (
          <li key={s.title}>
            <h3 className="text-[1.7rem]"><span className="mr-2 text-pink-deep">{i + 1}.</span>{s.title}</h3>
            <p className="mt-1 text-lg">{s.text}</p>
          </li>
        ))}
      </ol>
      <h2 className="mt-20 text-4xl">Browse by group</h2>
      <ul className="mt-4 flex flex-wrap gap-x-7">
        {[...GROUPS, GUIDE].map((g) => (
          <li key={g.path}><a href={g.path} className={link}>{g.label}</a></li>
        ))}
      </ul>
      <OrderButtons label="See all 45 moulds" href={HUB.path} />
    </PageShell>
  )
}
