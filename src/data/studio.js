import { MOULDS } from './moulds'
import sizes from './studioSizes.json'

/** Real unpainted casts, cut from mould-white.png, used only in the Paint Studio. */
export const STUDIO = Object.fromEntries(
  MOULDS.map(({ id }) => [id, { src: `/studio/${id}.webp`, width: sizes[id][0], height: sizes[id][1] }]),
)
