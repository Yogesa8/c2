import OrderButtons from './components/OrderButtons'
import PageShell from './components/PageShell'
import PaintReveal from './components/PaintReveal'
import { GROUPS, GUIDE, HUB } from './data/content'

const link = 'inline-flex min-h-12 items-center font-bold underline underline-offset-4'

export default function GuidePage() {
  return (
    <PageShell h1={GUIDE.h1} color="#A8E0B4" intro={GUIDE.intro} trail={[{ path: '/', label: 'Home' }, { label: GUIDE.label }]}>
      <h2 className="mt-16 text-4xl">{GUIDE.needTitle}</h2>
      <ul className="mt-5 max-w-[42rem] list-disc space-y-2 pl-6 text-lg marker:text-pink">
        {GUIDE.need.map((n) => <li key={n}>{n}</li>)}
      </ul>
      <h2 className="mt-20 text-4xl md:text-5xl">{GUIDE.stepsTitle}</h2>
      <ol className="mt-10 max-w-[52rem] space-y-10">
        {GUIDE.steps.map((s, i) => (
          <li key={s.title} className="flex items-center gap-5 md:gap-10">
            <PaintReveal id={s.id} scrub decorative className="h-28 w-24 shrink-0 md:h-36 md:w-36" />
            <div>
              <h3 className="text-[1.7rem] md:text-3xl"><span className="mr-2 text-pink-deep">{i + 1}.</span>{s.title}</h3>
              <p className="mt-2 text-lg">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <h2 className="mt-20 text-4xl">{GUIDE.helpTitle}</h2>
      <div className="mt-6 max-w-[42rem] space-y-7">
        {GUIDE.help.map((h) => (
          <section key={h.title}>
            <h3 className="text-2xl">{h.title}</h3>
            <p className="mt-1 text-lg">{h.text}</p>
          </section>
        ))}
      </div>
      <p className="mt-12 max-w-[42rem] text-lg font-bold">{GUIDE.care}</p>
      <h2 className="mt-20 text-4xl">Pick something to paint</h2>
      <ul className="mt-4 flex flex-wrap gap-x-7">
        {[HUB, ...GROUPS].map((g) => (
          <li key={g.path}><a href={g.path} className={link}>{g.label}</a></li>
        ))}
      </ul>
      <OrderButtons label="Try the Paint Studio" href="/#paint" />
    </PageShell>
  )
}
