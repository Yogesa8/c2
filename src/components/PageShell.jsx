import { MotionConfig } from 'framer-motion'
import { useEffect } from 'react'
import { startSmoothScroll } from '../lib/scroll'
import Contact from '../sections/Contact'
import KitDrawer from './KitDrawer'
import KitProvider from './KitProvider'
import Navbar from './Navbar'
import { Brushed } from './Shapes'

/** Frame shared by every page except the home page. `trail` is a list of { path, label }. */
export default function PageShell({ h1, color = '#FFC928', trail, intro = [], children }) {
  useEffect(() => startSmoothScroll(), [])
  return (
    <MotionConfig reducedMotion="user">
      <KitProvider>
        <a href="#content" className="sr-only z-[90] rounded-xl bg-navy px-5 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Skip to content
        </a>
        <Navbar />
        <main id="top" className="overflow-x-clip bg-cream pb-24 pt-24 md:pb-32 md:pt-28">
          <div className="wrap">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center">
                {trail.map((t, i) => (
                  <li key={t.label} className="flex items-center">
                    {i > 0 && <span className="px-1" aria-hidden="true">/</span>}
                    {t.path ? (
                      <a href={t.path} className="inline-flex min-h-12 min-w-12 items-center font-bold underline underline-offset-4">{t.label}</a>
                    ) : (
                      <span className="px-1" aria-current="page">{t.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
            <div id="content">
              <h1 className="mt-6 text-[clamp(2.2rem,4.6vw,3.6rem)] md:whitespace-nowrap">
                <Brushed color={color} seed={h1}>{h1}</Brushed>
              </h1>
              {intro.map((p) => (
                <p key={p} className="mt-6 max-w-[42rem] text-lg">{p}</p>
              ))}
              {children}
            </div>
          </div>
        </main>
        <Contact />
        <KitDrawer />
      </KitProvider>
    </MotionConfig>
  )
}
