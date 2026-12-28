import PaintReveal from './PaintReveal'

/** A mould positioned on a scene. `at` holds desktop values, `m` holds phone values. */
export default function Actor({ id, name = id, at, m, cap = '11.5rem', className = '', ...rest }) {
  const vars = {
    '--w': at.w, '--x': at.x, '--y': at.y, '--b': at.b,
    '--mw': `min(${m.w}, ${cap})`, '--mx': m.x, '--my': m.y, '--mb': m.b,
  }
  return (
    <div data-actor={name} className={`actor ${className}`} style={vars}>
      <PaintReveal id={id} {...rest} />
    </div>
  )
}
