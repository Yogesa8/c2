import confetti from 'canvas-confetti'
import { motion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Download, Eraser, ShoppingBag, Sparkles, Trash2, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import BrushCursor from '../components/BrushCursor'
import ClayButton from '../components/ClayButton'
import PaintJar from '../components/PaintJar'
import { JARS, PAINTS } from '../data/looks'
import { MOULD_BY_ID, MOULDS } from '../data/moulds'
import { STUDIO } from '../data/studio'
import { useKit } from '../hooks/useKit'
import { usePaintCanvas } from '../hooks/usePaintCanvas'
import { prefersReduced } from '../lib/gsap'

const NAVY = '#1B2A6B'
/** On touch the brush works this far above the finger, so the finger never hides the paint. */
const FINGER_GAP = 38

function Tool({ icon: Icon, label, ...rest }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.93 }}
      className={`flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-[3px] border-navy px-3 font-display text-lg font-bold disabled:opacity-45 ${rest['aria-pressed'] ? 'bg-navy text-white' : 'bg-white enabled:hover:bg-yellow'}`}
      {...rest}
    >
      <Icon size={21} strokeWidth={2.6} aria-hidden="true" /> {label}
    </motion.button>
  )
}

export default function PaintStudio({ mouldId, setMouldId }) {
  const stage = useRef(null)
  const canvas = useRef(null)
  const brush = useRef(null)
  const tray = useRef(null)
  const pointer = useRef(null)
  const [color, setColor] = useState(JARS.left[0][1])
  const [size, setSize] = useState(9)
  const [erase, setErase] = useState(false)
  const [message, setMessage] = useState('')
  const [added, setAdded] = useState(null)
  const { add, kit } = useKit()
  const paint = usePaintCanvas(canvas, mouldId)
  const mould = MOULD_BY_ID[mouldId]

  /** Where the brush waits when nobody is painting: the lower corner of the canvas. */
  const rest = useCallback((glide) => {
    const c = canvas.current
    const box = c.getBoundingClientRect()
    const home = stage.current.getBoundingClientRect()
    const x = box.left - home.left + box.width * 0.84
    const y = box.top - home.top + box.height * 0.97
    if (glide) brush.current.glideTo(x, y)
    else brush.current.moveTo(x, y)
  }, [])

  useEffect(() => {
    const ro = new ResizeObserver(() => rest(false))
    ro.observe(canvas.current)
    return () => ro.disconnect()
  }, [rest])

  useEffect(() => {
    const row = tray.current
    const btn = row.querySelector(`[data-id="${mouldId}"]`)
    row.scrollTo({ left: btn.offsetLeft - row.clientWidth / 2 + btn.clientWidth / 2, behavior: prefersReduced() ? 'auto' : 'smooth' })
  }, [mouldId])

  const locate = (ev) => {
    const y = ev.clientY - (ev.pointerType === 'touch' ? FINGER_GAP : 0)
    const box = canvas.current.getBoundingClientRect()
    return [(ev.clientX - box.left) / box.width, (y - box.top) / box.height]
  }
  const follow = (e) => {
    const home = stage.current.getBoundingClientRect()
    brush.current.moveTo(e.clientX - home.left, e.clientY - home.top - (e.pointerType === 'touch' ? FINGER_GAP : 0))
  }
  const down = (e) => {
    if (pointer.current !== null || e.button > 0) return
    pointer.current = e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
    setMessage('')
    follow(e)
    paint.begin(locate(e), { color, size: size / 100, erase })
  }
  const move = (e) => {
    if (pointer.current !== null && pointer.current !== e.pointerId) return
    follow(e)
    if (pointer.current === null) return
    const events = e.nativeEvent.getCoalescedEvents?.() ?? []
    for (const ev of events.length ? events : [e.nativeEvent]) paint.extend(locate(ev))
  }
  const up = (e) => {
    if (pointer.current !== e.pointerId) return
    pointer.current = null
    paint.end()
    if (e.pointerType === 'touch') rest(true)
  }

  const pickJar = (hex, jar) => {
    setColor(hex)
    setErase(false)
    const home = stage.current.getBoundingClientRect()
    const j = jar.getBoundingClientRect()
    brush.current.dip(j.left - home.left + j.width / 2, j.top - home.top + j.height * 0.24)
  }
  const jars = (side) => (
    <div role="group" aria-label={`Paint jars, ${side}`} className="flex flex-col items-center gap-3 md:gap-6">
      {JARS[side].map(([name, hex]) => (
        <PaintJar key={hex} name={name} hex={hex} side={side} selected={color === hex && !erase} onPick={pickJar} />
      ))}
    </div>
  )
  const slideTray = (dir) => () =>
    tray.current.scrollBy({ left: dir * tray.current.clientWidth * 0.8, behavior: prefersReduced() ? 'auto' : 'smooth' })

  const save = async () => {
    const blob = await paint.toBlob().catch(() => null)
    if (!blob) return setMessage('Your picture could not be saved. Please try again.')
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `my-${mouldId}.png`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
    setMessage('Saved! Look in your downloads.')
    confetti({ particleCount: 120, spread: 85, origin: { y: 0.65 }, colors: PAINTS, disableForReducedMotion: true })
  }

  const arrow = 'grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-navy bg-white hover:bg-yellow'
  return (
    <section id="paint" data-no-fab className="relative overflow-x-clip bg-[#DDF4F2] pb-28 pt-12 md:pb-36 md:pt-16">
      <div className="mx-auto w-full max-w-[56rem] px-3 sm:px-6">
        <h2 className="text-center text-[clamp(2.1rem,5.4vw,4rem)]">Pick a paint. Start brushing!</h2>

        <div className="mt-7 flex items-center gap-2">
          <button type="button" className={arrow} onClick={slideTray(-1)} aria-label="Earlier moulds"><ChevronLeft size={26} strokeWidth={3} /></button>
          <div ref={tray} role="group" aria-label="Choose a mould to paint" className="relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none]">
            {MOULDS.map((m) => (
              <button
                key={m.id}
                type="button"
                data-id={m.id}
                aria-label={m.name}
                aria-pressed={m.id === mouldId}
                onClick={() => setMouldId(m.id)}
                className={`size-16 shrink-0 rounded-2xl border-[3px] p-1 -outline-offset-4 ${m.id === mouldId ? 'border-navy bg-yellow' : 'border-transparent hover:bg-white/70'}`}
              >
                <img src={STUDIO[m.id].src} width={STUDIO[m.id].width} height={STUDIO[m.id].height} loading="lazy" decoding="async" alt={`Unpainted ${m.name} mould`} className="size-full object-contain" />
              </button>
            ))}
          </div>
          <button type="button" className={arrow} onClick={slideTray(1)} aria-label="More moulds"><ChevronRight size={26} strokeWidth={3} /></button>
        </div>

        <div ref={stage} className="relative mt-4 grid grid-cols-[3rem_minmax(0,1fr)_3rem] items-center justify-center gap-2 md:grid-cols-[4.5rem_minmax(0,35rem)_4.5rem] md:gap-8">
          {jars('left')}
          <canvas
            ref={canvas}
            role="img"
            aria-label={`White ${mould.name} mould to paint. Draw with a finger or mouse, or use the Surprise me button.`}
            className="paint-canvas aspect-square w-full"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onLostPointerCapture={up}
            onPointerLeave={() => pointer.current === null && rest(true)}
          />
          {jars('right')}
          <BrushCursor ref={brush} color={erase ? '#FFFFFF' : color} />
        </div>

        <div className="mx-auto mt-7 max-w-[40rem]">
          <label className="flex items-center gap-4 font-display text-xl font-bold">
            Brush size
            <input type="range" min="3" max="22" value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-12 min-w-0 flex-1 accent-navy" />
            <span className="grid size-12 shrink-0 place-items-center" aria-hidden="true">
              <span className="rounded-full border-2 border-navy" style={{ width: 8 + size * 1.8, height: 8 + size * 1.8, background: erase ? '#fff' : color }} />
            </span>
          </label>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tool icon={Eraser} label="Eraser" aria-pressed={erase} onClick={() => setErase((v) => !v)} />
            <Tool icon={Undo2} label="Undo" disabled={!paint.canUndo} onClick={paint.undo} />
            <Tool icon={Trash2} label="Clear" onClick={paint.clear} />
            <Tool icon={Sparkles} label="Surprise me" onClick={paint.surprise} />
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-x-4 gap-y-5">
            <ClayButton tone="yellow" line={NAVY} onClick={save}>
              <Download size={22} strokeWidth={2.8} aria-hidden="true" /> Save my art
            </ClayButton>
            <ClayButton
              tone="white"
              line={NAVY}
              onClick={() => {
                add(mouldId)
                setAdded(mouldId)
              }}
            >
              {added === mouldId ? <Check size={22} strokeWidth={3} aria-hidden="true" /> : <ShoppingBag size={22} strokeWidth={2.6} aria-hidden="true" />}
              Add this mould to My Kit
            </ClayButton>
          </div>
          <p role="status" className="mt-4 min-h-7 text-center font-bold">
            {paint.error
              ? 'That mould did not load. Check your connection and pick it again.'
              : message || (added === mouldId && kit[mouldId] ? `${mould.name} added. You have ${kit[mouldId]} in your kit.` : '')}
          </p>
        </div>
      </div>
    </section>
  )
}
