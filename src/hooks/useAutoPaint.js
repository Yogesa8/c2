import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'

const EVERY = 2.4
const IDLE = 5

/**
 * Steps through the paint pots. It waits while the section is off screen, the tab is
 * hidden or the visitor pressed pause, and backs off for 5s after any interaction.
 * onStep(index) runs once per automatic step.
 */
export function useAutoPaint({ count, section, ready, startPaused, onStep }) {
  const [active, setActive] = useState(null)
  const [playing, setPlaying] = useState(!startPaused)
  const [awake, setAwake] = useState(false)
  const timer = useRef(null)
  const current = useRef(-1)
  const step = useRef(onStep)
  useEffect(() => {
    step.current = onStep
  })

  const running = ready && playing && awake

  const schedule = useCallback(
    (delay) => {
      timer.current?.kill()
      timer.current = gsap.delayedCall(delay, function tick() {
        current.current = (current.current + 1) % count
        setActive(current.current)
        step.current(current.current)
        timer.current = gsap.delayedCall(EVERY, tick)
      })
    },
    [count],
  )

  useEffect(() => {
    let seen = false
    const update = () => setAwake(seen && !document.hidden)
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting
        update()
      },
      { threshold: 0.15 },
    )
    io.observe(section.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [section])

  useEffect(() => {
    if (!running) return
    // first splash follows the entrance, later ones keep the usual rhythm
    schedule(current.current < 0 ? 1.2 : EVERY)
    return () => timer.current?.kill()
  }, [running, schedule])

  /** Call on every interaction. Pass a pot index when a pot was chosen. */
  const interact = useCallback(
    (index) => {
      if (index !== undefined) {
        current.current = index
        setActive(index)
      }
      if (running) schedule(IDLE)
    },
    [running, schedule],
  )

  return { active, playing, interact, toggle: () => setPlaying((p) => !p) }
}
