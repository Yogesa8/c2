import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import KitDrawer from './components/KitDrawer'
import KitProvider from './components/KitProvider'
import Navbar from './components/Navbar'
import Preloader from './components/Preloader'
import { prefersReduced, ScrollTrigger } from './lib/gsap'
import { scrollToId, startSmoothScroll } from './lib/scroll'
import Adventure from './sections/Adventure'
import Collection from './sections/Collection'
import Contact from './sections/Contact'
import Hero from './sections/Hero'
import HowItWorks from './sections/HowItWorks'
import PaintStudio from './sections/PaintStudio'
import Showcase from './sections/Showcase'
import ThankYou from './sections/ThankYou'
import WhyKids from './sections/WhyKids'

const SEEN = 'c2-intro-seen'
function introNeeded() {
  if (prefersReduced()) return false
  try {
    return !sessionStorage.getItem(SEEN)
  } catch {
    return false
  }
}

export default function App() {
  const [intro, setIntro] = useState(introNeeded)
  const [filter, setFilter] = useState('All')
  const [canvasMould, setCanvasMould] = useState('rocket')

  useEffect(() => startSmoothScroll(), [])

  useEffect(() => {
    // measure again once late images and fonts have settled
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    if (document.readyState === 'complete') refresh()
    else window.addEventListener('load', refresh, { once: true })
    return () => window.removeEventListener('load', refresh)
  }, [])

  const introDone = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN, '1')
    } catch {
      /* the intro simply plays again next time */
    }
    setIntro(false)
  }, [])

  const showCategory = useCallback((category) => {
    setFilter(category)
    scrollToId('moulds')
  }, [])

  const paintMould = useCallback((id) => {
    setCanvasMould(id)
    scrollToId('paint')
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <KitProvider>
        <a href="#moulds" className="sr-only z-[90] rounded-xl bg-navy px-5 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Skip to moulds
        </a>
        {intro && <Preloader onDone={introDone} />}
        <Navbar />
        <main>
          <Hero ready={!intro} />
          <Showcase />
          <Adventure onPick={showCategory} />
          <PaintStudio mouldId={canvasMould} setMouldId={setCanvasMould} />
          <HowItWorks />
          <Collection filter={filter} setFilter={setFilter} onPaint={paintMould} />
          <WhyKids />
          <ThankYou />
        </main>
        <Contact />
        <FloatingWhatsApp />
        <KitDrawer />
      </KitProvider>
    </MotionConfig>
  )
}
