import { Phone } from 'lucide-react'
import { useRef } from 'react'
import { InstagramIcon, WhatsAppIcon } from '../components/BrandIcons'
import ClayButton from '../components/ClayButton'
import PaintReveal from '../components/PaintReveal'
import { BRAND } from '../data/brand'
import { SITE_LINKS } from '../data/content'
import { gsap, MOTION_OK, scrubTime, useGSAP } from '../lib/gsap'
import { paintTween } from '../lib/paint'
import { HELLO } from '../lib/whatsapp'

const PARADE = ['elephant', 'yellow-bus', 'penguin', 'pineapple', 'tiger', 'ufo', 'cow', 'steam-engine', 'fox', 'watermelon', 'camel', 'pink-car', 'hippo', 'bull']

export default function Contact() {
  const root = useRef(null)
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const st = { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: scrubTime(0.9) }
        const row = root.current.querySelector('.parade')
        gsap.fromTo(
          row,
          { x: () => window.innerWidth * 0.5 },
          { x: () => Math.min(0, window.innerWidth - row.scrollWidth) * 0.6, ease: 'none', scrollTrigger: { ...st, invalidateOnRefresh: true } },
        )
        gsap.fromTo('.marcher', { rotation: -5 }, { rotation: 5, duration: 0.1, repeat: 7, yoyo: true, ease: 'sine.inOut', stagger: { each: 0.02 }, transformOrigin: '50% 100%', scrollTrigger: st })
        paintTween(row, { scrollTrigger: { ...st, end: 'bottom 110%' } })
      })
    },
    { scope: root },
  )

  return (
    <footer ref={root} id="contact" data-no-fab className="relative overflow-hidden bg-navy pt-16 text-white md:pt-24">
      <div className="wrap grid items-center gap-12 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="title">Say hello!</h2>
          <p className="mt-4 max-w-md text-lg">Tell us which moulds you like, ask a price, or just share what you made.</p>
          <div className="mt-9 flex flex-wrap gap-x-4 gap-y-6">
            <ClayButton tone="green" href={HELLO}><WhatsAppIcon size={22} /> WhatsApp us</ClayButton>
            <ClayButton tone="yellow" href={BRAND.tel}><Phone size={21} strokeWidth={2.6} aria-hidden="true" /> {BRAND.phone}</ClayButton>
            <ClayButton tone="pink" href={BRAND.instagram}><InstagramIcon size={22} /> {BRAND.handle}</ClayButton>
          </div>
          <p className="mt-9">
            <strong className="font-display text-xl">For Business Inquiries</strong>
            <br />
            (Only for genuine queries)
          </p>
        </div>
        <figure className="mx-auto w-fit -rotate-2 rounded-[1.6rem] bg-white p-5 text-center text-navy">
          <img src="/brand/instagram-qr.png" width="192" height="205" loading="lazy" alt="QR code for the @c2createncraft Instagram page" className="mx-auto" />
          <figcaption className="note mt-2">Scan &amp; Follow</figcaption>
          <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center font-bold underline underline-offset-4">
            or open Instagram here
          </a>
        </figure>
      </div>

      <div className="mt-16" aria-hidden="true">
        <div className="parade flex w-max items-end gap-6 px-6 motion-reduce:w-auto motion-reduce:flex-wrap md:gap-10">
          {PARADE.map((id) => (
            <div key={id} className="marcher w-24 shrink-0 md:w-32">
              <PaintReveal id={id} decorative />
            </div>
          ))}
        </div>
      </div>
      <div className="relative -mt-3 bg-[#5CC97C] px-5 pb-8 pt-7 text-center text-navy">
        <p className="font-display text-3xl font-extrabold md:text-4xl">Crafting Little Smiles</p>
        <p className="mt-1 font-bold">{BRAND.name}. {BRAND.tagline}.</p>
        <nav aria-label="More pages" className="mx-auto mt-1 flex max-w-4xl flex-wrap justify-center gap-x-4">
          {SITE_LINKS.map((l) => (
            <a key={l.path} href={l.path} className="inline-flex min-h-12 items-center px-1 font-bold underline underline-offset-4">{l.label}</a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
