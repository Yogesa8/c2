import OrderButtons from './components/OrderButtons'
import PageShell from './components/PageShell'
import PaintReveal from './components/PaintReveal'
import { FAQ_PAGE, GIFTS, GUIDE, HUB } from './data/content'
import { FAQ } from './data/faq'

export default function FaqPage() {
  return (
    <PageShell h1="Questions and answers" trail={[{ path: '/', label: 'Home' }, { label: FAQ_PAGE.label }]}>
      <div className="mt-12 grid gap-x-12 lg:grid-cols-[1fr_16rem]">
        <div className="max-w-[42rem] space-y-10">
          {FAQ.map(({ q, a }) => (
            <section key={q}>
              <h2 className="text-[1.7rem] md:text-3xl">{q}</h2>
              <p className="mt-2 text-lg">{a}</p>
            </section>
          ))}
          <ul className="flex flex-wrap gap-x-7">
            {[HUB, GIFTS, GUIDE].map((g) => (
              <li key={g.path}><a href={g.path} className="inline-flex min-h-12 items-center font-bold underline underline-offset-4">{g.label}</a></li>
            ))}
          </ul>
        </div>
        <div className="hidden flex-col items-center gap-10 lg:flex" aria-hidden="true">
          {['koala', 'rocket', 'watermelon'].map((id) => (
            <PaintReveal key={id} id={id} progress={1} decorative className="w-44" />
          ))}
        </div>
      </div>
      <OrderButtons />
    </PageShell>
  )
}
