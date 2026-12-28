import { brushMark, splat, wave } from '../lib/shapes'

export function Splat({ seed = 1, color, className = '' }) {
  const { d, drops } = splat(seed)
  return (
    <svg viewBox="0 0 200 200" className={className} fill={color} aria-hidden="true">
      <path d={d} />
      {drops.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </svg>
  )
}

/** Text sitting on a broad brush mark, like the headings on the thank-you card. */
export function Brushed({ color, seed = 1, className = '', children }) {
  return (
    <span className={`relative inline-block isolate px-[0.55em] py-[0.12em] ${className}`}>
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 -z-10 h-full w-full" fill={color} aria-hidden="true">
        <path d={brushMark(seed)} />
      </svg>
      {children}
    </span>
  )
}

/** Wavy top edge that sits just above the section it belongs to. */
export function WaveTop({ color, seed = 1 }) {
  return (
    <svg
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] z-10 h-[clamp(36px,6vw,84px)] w-full"
      fill={color}
      aria-hidden="true"
    >
      <path d={wave(seed)} />
    </svg>
  )
}
