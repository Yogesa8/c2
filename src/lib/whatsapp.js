import { BRAND } from '../data/brand'
import { MOULD_BY_ID } from '../data/moulds'

export const waLink = (text) => `${BRAND.whatsapp}?text=${encodeURIComponent(text)}`

export const HELLO = waLink('Hi C2 Create & Craft! I would like to know more about your moulds.')

export const askPrice = (mould) =>
  waLink(`Hi C2 Create & Craft! What is the price of the ${mould.name} mould?`)

export function orderLink(kit) {
  const entries = Object.entries(kit).filter(([id]) => MOULD_BY_ID[id])
  const lines = entries.map(([id, qty]) => `- ${MOULD_BY_ID[id].name} x ${qty}`)
  const total = entries.reduce((n, [, qty]) => n + qty, 0)
  return waLink(
    [
      'Hi C2 Create & Craft! I would like to order these moulds:',
      '',
      ...lines,
      '',
      `Total moulds: ${total}`,
      'Please share the price. Thank you!',
    ].join('\n'),
  )
}
