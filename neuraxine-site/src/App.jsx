import { Suspense, lazy, useEffect, useLayoutEffect } from 'react'
import { initSmoothScroll, gsap, ScrollTrigger } from './lib/smooth'
import { store } from './store'
import Nav from './components/Nav'
import NewYearBanner from './components/NewYearBanner'
import NewYearCelebration from './components/NewYearCelebration'
import Cursor from './components/Cursor'
import WhatsAppFab from './components/WhatsAppFab'
import Hero from './sections/Hero'
import Journey from './sections/Journey'
import Demos from './sections/Demos'
import MoreServices from './sections/MoreServices'
import Industries from './sections/Industries'
import Faq from './sections/Faq'
import Band from './components/Band'
import ScrollProgress from './components/ScrollProgress'
import Roi from './sections/Roi'
import Process from './sections/Process'
import Stack from './sections/Stack'
import Builds from './sections/Builds'
import Contact from './sections/Contact'

const Scene = lazy(() => import('./three/Scene'))

export default function App() {
  useLayoutEffect(() => {
    const kill = initSmoothScroll()
    window.scrollTo(0, 0)
    return kill
  }, [])

  useEffect(() => {
    gsap.to(store, { intro: 1, duration: store.reducedMotion ? 0.01 : 1.6, ease: 'expo.out' })
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [])

  return (
    <>
      <div className="stage" aria-hidden="true">
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </div>
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <ScrollProgress />
      <NewYearBanner />
      <NewYearCelebration />
      <Nav />
      <WhatsAppFab show />
      <main className="is-loaded">
        <Hero />
        <Journey />
        <Demos />
        <Band />
        <MoreServices />
        <Industries />
        <Roi />
        <Process />
        <Stack />
        <Builds />
        <Faq />
        <Contact />
      </main>
    </>
  )
}
