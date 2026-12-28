import { useEffect, useMemo, useRef, useState } from 'react'
import { STUDIO } from '../data/studio'
import { PAINTS } from '../data/looks'

const UNDO_STEPS = 30
const FIT = 0.94

const makeCanvas = (size) => {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  return c
}
const images = new Map()
const loadImage = (src) => {
  if (!images.has(src)) {
    const job = new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => {
        images.delete(src)
        reject(new Error(`Could not load ${src}`))
      }
      img.src = src
    })
    images.set(src, job)
  }
  return images.get(src)
}

/* ---- Paint actions. Coordinates and sizes are fractions of the canvas, so a painting
        survives a resize or a screen rotation. ---- */

/** Draws point i of a stroke: a quadratic curve between the midpoints around point i-1. */
function segment(ctx, op, i, size) {
  const p = op.points
  const w = op.size * size
  ctx.globalCompositeOperation = op.erase ? 'destination-out' : 'source-over'
  ctx.strokeStyle = op.color
  ctx.lineWidth = w
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const at = (q) => [q[0] * size, q[1] * size]
  const mid = (a, b) => [((a[0] + b[0]) / 2) * size, ((a[1] + b[1]) / 2) * size]
  ctx.beginPath()
  if (i === 0) {
    const [x, y] = at(p[0])
    ctx.moveTo(x, y)
    ctx.lineTo(x + 0.01, y)
  } else {
    ctx.moveTo(...(i === 1 ? at(p[0]) : mid(p[i - 2], p[i - 1])))
    ctx.quadraticCurveTo(...at(p[i - 1]), ...mid(p[i - 1], p[i]))
  }
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
}
function strokeEnd(ctx, op, size) {
  const n = op.points.length
  if (n < 2) return
  const [a, b] = [op.points[n - 2], op.points[n - 1]]
  ctx.globalCompositeOperation = op.erase ? 'destination-out' : 'source-over'
  ctx.beginPath()
  ctx.moveTo(((a[0] + b[0]) / 2) * size, ((a[1] + b[1]) / 2) * size)
  ctx.lineTo(b[0] * size, b[1] * size)
  ctx.stroke()
  ctx.globalCompositeOperation = 'source-over'
}
function drawOp(ctx, op, size) {
  if (op.type === 'clear') ctx.clearRect(0, 0, size, size)
  else if (op.type === 'dabs') {
    op.dabs.forEach(([x, y, r, turn, color]) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.ellipse(x * size, y * size, r * size, r * 0.72 * size, turn, 0, Math.PI * 2)
      ctx.fill()
    })
  } else {
    op.points.forEach((_, i) => segment(ctx, op, i, size))
    strokeEnd(ctx, op, size)
  }
}

function createStudio(canvas, report) {
  const view = canvas.getContext('2d')
  const paintings = new Map()
  let id = null
  let size = 0
  let art = null // { white, detail } for the current mould and size
  let live = null
  let drawn = 0
  let dirty = null
  let frame = 0
  let request = 0

  const painting = () => {
    if (!paintings.has(id)) paintings.set(id, { base: makeCanvas(size), paint: makeCanvas(size), ops: [], blank: true })
    return paintings.get(id)
  }
  const scratch = { canvas: null }

  function buildArt(img) {
    const { width, height } = STUDIO[id]
    const k = (size * FIT) / Math.max(width, height)
    const box = [(size - width * k) / 2, (size - height * k) / 2, width * k, height * k]
    const detail = makeCanvas(size)
    const d = detail.getContext('2d')
    d.imageSmoothingQuality = 'high'
    d.drawImage(img, ...box)
    const white = makeCanvas(size)
    const w = white.getContext('2d')
    w.drawImage(detail, 0, 0)
    w.globalCompositeOperation = 'source-in'
    w.fillStyle = '#fff'
    w.fillRect(0, 0, size, size)
    const back = makeCanvas(size)
    const b = back.getContext('2d')
    b.shadowColor = 'rgba(27,42,107,.3)'
    b.shadowBlur = size * 0.022
    b.shadowOffsetY = size * 0.012
    b.drawImage(white, 0, 0)
    return { white, detail, back }
  }

  /** Bottom to top: white cast, paint clipped to the mould, then its lines and relief. */
  function compose(ctx, area) {
    const [x, y, w, h] = area
    const t = scratch.canvas.getContext('2d')
    t.globalCompositeOperation = 'source-over'
    t.clearRect(x, y, w, h)
    t.drawImage(painting().paint, x, y, w, h, x, y, w, h)
    t.globalCompositeOperation = 'destination-in'
    t.save()
    t.beginPath()
    t.rect(x, y, w, h)
    t.clip()
    t.drawImage(art.white, 0, 0)
    t.restore()
    ctx.drawImage(art.back, x, y, w, h, x, y, w, h)
    ctx.drawImage(scratch.canvas, x, y, w, h, x, y, w, h)
    ctx.globalCompositeOperation = 'multiply'
    ctx.drawImage(art.detail, x, y, w, h, x, y, w, h)
    ctx.globalCompositeOperation = 'source-over'
  }

  const touch = (x0, y0, x1, y1) => {
    dirty = dirty
      ? [Math.min(dirty[0], x0), Math.min(dirty[1], y0), Math.max(dirty[2], x1), Math.max(dirty[3], y1)]
      : [x0, y0, x1, y1]
  }

  function drawNewSegments() {
    if (!live) return
    const ctx = painting().paint.getContext('2d')
    for (; drawn < live.points.length; drawn++) {
      segment(ctx, live, drawn, size)
      const pad = (live.size * size) / 2 + 3
      live.points.slice(Math.max(0, drawn - 2), drawn + 1).forEach(([x, y]) => touch(x * size - pad, y * size - pad, x * size + pad, y * size + pad))
    }
  }
  function render() {
    frame = 0
    if (!art) return
    drawNewSegments()
    if (!dirty) return
    const x = Math.max(0, Math.floor(dirty[0]))
    const y = Math.max(0, Math.floor(dirty[1]))
    const w = Math.min(size, Math.ceil(dirty[2])) - x
    const h = Math.min(size, Math.ceil(dirty[3])) - y
    dirty = null
    if (w <= 0 || h <= 0) return
    view.clearRect(x, y, w, h)
    compose(view, [x, y, w, h])
  }
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(render)
  }
  const redraw = () => {
    touch(0, 0, size, size)
    queue()
  }

  function rebuild(p) {
    const ctx = p.paint.getContext('2d')
    ctx.clearRect(0, 0, size, size)
    ctx.drawImage(p.base, 0, 0)
    p.ops.forEach((op) => drawOp(ctx, op, size))
  }
  function commit(op) {
    const p = painting()
    p.ops.push(op)
    // actions too old to undo are flattened into the base picture
    if (p.ops.length > UNDO_STEPS) drawOp(p.base.getContext('2d'), p.ops.shift(), size)
    report(p.ops.length)
  }
  function finish() {
    if (!live) return
    drawNewSegments()
    strokeEnd(painting().paint.getContext('2d'), live, size)
    const last = live.points.at(-1)
    const pad = live.size * size
    touch(last[0] * size - pad * 2, last[1] * size - pad * 2, last[0] * size + pad * 2, last[1] * size + pad * 2)
    const op = live
    live = null
    commit(op)
    queue()
  }
  function act(op) {
    if (!art) return
    finish()
    drawOp(painting().paint.getContext('2d'), op, size)
    commit(op)
    redraw()
  }

  return {
    async show(nextId) {
      finish()
      const mine = ++request
      const img = await loadImage(STUDIO[nextId].src)
      if (mine !== request) return
      id = nextId
      art = buildArt(img)
      report(painting().ops.length)
      redraw()
    },
    resize(next) {
      if (next === size || next < 10) return
      finish()
      size = next
      canvas.width = next
      canvas.height = next
      scratch.canvas = makeCanvas(next)
      paintings.forEach((p) => {
        const base = makeCanvas(next)
        base.getContext('2d').drawImage(p.base, 0, 0, next, next)
        p.base = base
        p.paint = makeCanvas(next)
        rebuild(p)
      })
      if (id) {
        const current = id
        art = null
        this.show(current).catch(() => {})
      }
    },
    begin(point, brush) {
      if (!art) return
      finish()
      live = { type: 'stroke', points: [point], ...brush }
      drawn = 0
      queue()
    },
    extend(point) {
      if (!live) return
      live.points.push(point)
      queue()
    },
    end: finish,
    undo() {
      finish()
      const p = painting()
      if (!art || !p.ops.pop()) return
      rebuild(p)
      report(p.ops.length)
      redraw()
    },
    clear: () => act({ type: 'clear' }),
    surprise() {
      const dabs = []
      // a jittered grid covers everything; loose dabs on top make it messy again
      for (let y = 0; y < 9; y++)
        for (let x = 0; x < 9; x++) dabs.push([(x + Math.random()) / 9, (y + Math.random()) / 9, 0.12 + Math.random() * 0.05])
      dabs.sort(() => Math.random() - 0.5)
      for (let i = 0; i < 40; i++) dabs.push([Math.random(), Math.random(), 0.025 + Math.random() * 0.03])
      act({ type: 'dabs', dabs: dabs.map((d) => [...d, Math.random() * 3, PAINTS[Math.floor(Math.random() * PAINTS.length)]]) })
    },
    async toBlob() {
      finish()
      const logo = await loadImage('/brand/logo.webp')
      const out = makeCanvas(1200)
      const ctx = out.getContext('2d')
      ctx.fillStyle = '#FFFBF0'
      ctx.fillRect(0, 0, 1200, 1200)
      const flat = makeCanvas(size)
      compose(flat.getContext('2d'), [0, 0, size, size])
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(flat, 80, 40, 1040, 1040)
      ctx.drawImage(logo, 1030, 1030, 140, 140)
      return new Promise((resolve) => out.toBlob(resolve, 'image/png'))
    },
    destroy() {
      request++
      cancelAnimationFrame(frame)
      frame = 0
    },
  }
}

export function usePaintCanvas(canvasRef, mouldId) {
  const studio = useRef(null)
  const [canUndo, setCanUndo] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const s = createStudio(canvas, (n) => setCanUndo(n > 0))
    studio.current = s
    const fit = () => s.resize(Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(canvas)
    return () => {
      ro.disconnect()
      s.destroy()
    }
  }, [canvasRef])

  useEffect(() => {
    studio.current.show(mouldId).then(() => setError(false), () => setError(true))
  }, [mouldId])

  const actions = useMemo(() => {
    const call = (name) => (...args) => studio.current[name](...args)
    return Object.fromEntries(['begin', 'extend', 'end', 'undo', 'clear', 'surprise', 'toBlob'].map((n) => [n, call(n)]))
  }, [])
  return { ...actions, canUndo, error }
}
