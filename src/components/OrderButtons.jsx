import { HELLO } from '../lib/whatsapp'
import { WhatsAppIcon } from './BrandIcons'
import ClayButton from './ClayButton'

export default function OrderButtons({ label = 'Explore Moulds', href = '/#moulds' }) {
  return (
    <div className="mt-14 flex flex-wrap gap-x-4 gap-y-5">
      <ClayButton tone="pink" href={href}>{label}</ClayButton>
      <ClayButton tone="green" href={HELLO}>
        <WhatsAppIcon size={22} /> Order on WhatsApp
      </ClayButton>
    </div>
  )
}
