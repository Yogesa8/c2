import { seeded } from './random'

const f = (n) => n.toFixed(1)

/** Closed smooth curve through points. */
function smooth(pts) {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const start = mid(pts[pts.length - 1], pts[0])
  return pts.reduce((d, p, i) => {
    const m = mid(p, pts[(i + 1) % pts.length])
    return `${d}Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`
  }, `M${f(start[0])} ${f(start[1])}`) + 'Z'
}

/** Paint splat in a 200x200 box: uneven arms plus flung droplets. */
export function splat(seed) {
  const rand = seeded(`splat${seed}`)
  const arms = 9 + Math.floor(rand() * 3)
  const pts = []
  const drops = []
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * Math.PI * 2
    const step = (Math.PI * 2) / arms
    const reach = 68 + rand() * 28
    const at = (ang, r) => [100 + Math.cos(ang) * r, 100 + Math.sin(ang) * r]
    pts.push(at(a - step * 0.3, 54), at(a - step * 0.12, reach), at(a + step * 0.12, reach), at(a + step * 0.3, 54))
    if (rand() > 0.55) {
      const [x, y] = at(a + step * 0.5, 80 + rand() * 12)
      drops.push([f(x), f(y), f(3 + rand() * 5)])
    }
  }
  return { d: smooth(pts), drops }
}

/** Broad brush mark in a 400x100 box with ragged, dry-bristle ends. */
export function brushMark(seed) {
  const rand = seeded(`mark${seed}`)
  const top = []
  const bottom = []
  for (let i = 0; i <= 10; i++) {
    top.push([20 + i * 36, 9 + rand() * 9])
    bottom.unshift([20 + i * 36, 84 + rand() * 9])
  }
  const right = []
  const left = []
  for (let i = 1; i < 9; i++) {
    right.push([(i % 2 ? 398 : 376) - rand() * 12, 14 + i * 8.5])
    left.unshift([(i % 2 ? 2 : 22) + rand() * 12, 14 + i * 8.5])
  }
  return 'M' + [...top, ...right, ...bottom, ...left].map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z'
}

/** Hand-cut wavy edge in a 1440x90 box, filled below the line. */
export function wave(seed) {
  const rand = seeded(`wave${seed}`)
  const n = 6
  const w = 1440 / n
  let d = `M0 ${f(30 + rand() * 25)}`
  for (let i = 0; i < n; i++) {
    const y = i % 2 ? 58 + rand() * 18 : 14 + rand() * 18
    const end = 28 + rand() * 30
    d += `Q${f(w * (i + 0.5))} ${f(y + (i % 2 ? 22 : -14))} ${f(w * (i + 1))} ${f(end)}`
  }
  return `${d}V91H0Z`
}
