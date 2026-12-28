import { useCallback, useEffect, useMemo, useState } from 'react'
import { MOULD_BY_ID } from '../data/moulds'
import { KitContext, MAX_QTY } from '../lib/kitContext'

const KEY = 'c2-my-kit'
const clamp = (n) => Math.max(0, Math.min(MAX_QTY, Math.round(n)))

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return Object.fromEntries(
      Object.entries(raw).filter(([id, n]) => MOULD_BY_ID[id] && Number.isFinite(n) && clamp(n) > 0),
    )
  } catch {
    return {}
  }
}

export default function KitProvider({ children }) {
  const [kit, setKit] = useState(load)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(kit))
    } catch {
      /* private browsing: the kit still works until the tab closes */
    }
  }, [kit])

  const setQty = useCallback((id, qty) => {
    setKit((k) => {
      const next = { ...k, [id]: clamp(qty) }
      if (!next[id]) delete next[id]
      return next
    })
  }, [])

  const add = useCallback((id, qty = 1) => {
    setKit((k) => ({ ...k, [id]: clamp((k[id] ?? 0) + qty) }))
  }, [])

  const value = useMemo(
    () => ({ kit, add, setQty, open, setOpen, count: Object.values(kit).reduce((a, b) => a + b, 0) }),
    [kit, add, setQty, open],
  )
  return <KitContext value={value}>{children}</KitContext>
}
