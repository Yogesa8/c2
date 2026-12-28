import { useLayoutEffect } from 'react'

/** The prerendered copy stays hidden until the live page is ready, so the entrance looks the same. */
export default function Ready({ children }) {
  useLayoutEffect(() => document.documentElement.classList.remove('booting'), [])
  return children
}
