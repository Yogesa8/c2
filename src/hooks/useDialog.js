import { useEffect, useRef } from 'react'
import { lockScroll } from '../lib/scroll'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Focus trap, Escape to close, scroll lock and focus restore for any dialog element. */
export function useDialog(onClose) {
  const ref = useRef(null)
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const node = ref.current
    const opener = document.activeElement
    const unlock = lockScroll()
    ;(node.querySelector('[data-autofocus]') ?? node).focus({ preventScroll: true })

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close.current()
      }
      if (e.key !== 'Tab') return
      const items = [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!items.length) return e.preventDefault()
      const first = items[0]
      const last = items[items.length - 1]
      const outside = !node.contains(document.activeElement) || document.activeElement === node
      if (e.shiftKey && (outside || document.activeElement === first)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (outside || document.activeElement === last)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus({ preventScroll: true })
      unlock()
    }
  }, [])

  return ref
}
