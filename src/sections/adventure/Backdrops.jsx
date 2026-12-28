import { seeded } from '../../lib/random'

const rand = seeded('stars')
const STARS = Array.from({ length: 46 }, () => ({
  x: rand() * 100,
  y: rand() * 100,
  s: 5 + rand() * 15,
  c: ['#FFC928', '#FFFFFF', '#F78FB3', '#7FD6CF'][Math.floor(rand() * 4)],
})).filter((s) => s.x > 48 || s.y > 34)

export function Space() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      {STARS.map((s, i) =>
        s.s > 15 ? (
          <svg key={i} viewBox="0 0 24 24" className="absolute" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s * 1.5 }}>
            <path d="M12 2L15 9L22 9.6L16.6 14.4L18.4 21.5L12 17.6L5.6 21.5L7.4 14.4L2 9.6L9 9Z" fill={s.c} stroke={s.c} strokeWidth="2" strokeLinejoin="round" />
          </svg>
        ) : (
          <span key={i} className="absolute rounded-full" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s * 0.6, height: s.s * 0.6, background: s.c }} />
        ),
      )}
    </div>
  )
}

function Cloud({ className, style }) {
  return (
    <svg viewBox="0 0 220 110" className={`absolute ${className}`} style={style} aria-hidden="true">
      <path d="M44 100C8 102 4 62 36 58C32 22 82 12 98 38C116 4 172 14 168 54C214 50 218 100 178 100Z" fill="#fff" />
      <path d="M52 88C90 94 140 94 176 86" stroke="#D5EDFB" strokeWidth="7" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function Sky() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="absolute -right-[4%] top-[9%] w-[34%] min-[900px]:right-[7%] min-[900px]:top-[13%] min-[900px]:w-[min(17vw,30vh)]">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M95 6Q100 0 105 6L108 34Q100 40 92 34Z" fill="#F7941D" transform={`rotate(${i * 30} 100 100)`} />
        ))}
        <circle cx="100" cy="100" r="56" fill="#FFC928" />
      </svg>
      <Cloud className="cloud-far w-[34%] min-[900px]:w-[17%]" style={{ left: '46%', top: '24%' }} />
      <Cloud className="cloud-far w-[30%] min-[900px]:w-[14%]" style={{ left: '8%', top: '82%' }} />
      <Cloud className="cloud-near w-[52%] min-[900px]:w-[27%]" style={{ left: '62%', top: '72%' }} />
      <Cloud className="cloud-near w-[46%] min-[900px]:w-[23%]" style={{ left: '28%', top: '88%' }} />
    </div>
  )
}

export function Road() {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
      <path d="M0 470Q180 380 400 460T860 430T1440 450V900H0Z" fill="#A9DB7C" />
      <path d="M0 482H1440V500H0Z" fill="#8A5A34" />
      {Array.from({ length: 37 }, (_, i) => (
        <rect key={i} x={i * 40 + 6} y="484" width="16" height="22" rx="3" fill="#6B4426" />
      ))}
      <path d="M0 476H1440" stroke="#7D88AD" strokeWidth="8" />
      <path d="M0 545Q300 520 700 545T1440 535V900H0Z" fill="#6CC04A" />
      <path d="M0 612Q400 604 760 612T1440 608V900H0Z" fill="#5D6688" />
      <path d="M0 612Q400 604 760 612T1440 608" stroke="#FFFBF0" strokeWidth="10" fill="none" />
      <path d="M20 722H1440" stroke="#FFC928" strokeWidth="11" strokeDasharray="70 48" strokeLinecap="round" />
    </svg>
  )
}

const Frond = ({ fill, vein, transform }) => (
  <g transform={transform}>
    <path d="M0 0C-70 -70 -80 -210 0 -330C80 -210 70 -70 0 0Z" fill={fill} />
    <path d="M0 -8V-290M0 -70L-38 -118M0 -70L38 -118M0 -140L-40 -192M0 -140L40 -192M0 -205L-27 -245M0 -205L27 -245" stroke={vein} strokeWidth="7" fill="none" strokeLinecap="round" />
  </g>
)

export function Jungle() {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" aria-hidden="true">
      {[700, 860, 1010, 1180, 1340].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 16} 900L${x - 7} ${330 + (i % 3) * 60}H${x + 9}L${x + 20} 900Z`} fill="#6FB96A" />
          {[-75, -38, 0, 38, 75].map((r) => (
            <Frond key={r} fill="#62B864" vein="#8BD68C" transform={`translate(${x} ${340 + (i % 3) * 60}) rotate(${r}) scale(.55)`} />
          ))}
        </g>
      ))}
      <path d="M0 640Q180 560 380 630T800 600T1180 620T1440 580V900H0Z" fill="#3FAE59" />
    </svg>
  )
}

const FRONT = Array.from({ length: 17 }, (_, i) => ({
  x: i * 92 - 16,
  r: ((i * 47) % 56) - 28,
  s: 0.62 + ((i * 31) % 10) / 40,
  dark: i % 2 === 0,
}))
export function JungleFront() {
  return (
    <svg viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" className="jungle-front absolute inset-x-0 bottom-0 h-[25%] w-full overflow-visible" aria-hidden="true">
      {FRONT.map((l) => (
        <Frond key={l.x} fill={l.dark ? '#0E7A38' : '#17A34A'} vein={l.dark ? '#17A34A' : '#5CC97C'} transform={`translate(${l.x} 330) rotate(${l.r}) scale(${l.s})`} />
      ))}
      <path d="M0 236Q200 200 420 236T900 226T1440 232V302H0Z" fill="#0E7A38" />
    </svg>
  )
}

export function Garden() {
  const tree = (x, y, s, c) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-16 0L-10 -120H12L18 0Z" fill="#8A5A34" />
      <path d="M0 -300C70 -320 120 -260 104 -210C150 -170 110 -100 56 -108C20 -84 -30 -84 -58 -108C-116 -100 -146 -170 -102 -212C-116 -266 -64 -318 0 -300Z" fill={c} />
      {[[-50, -210], [10, -250], [52, -190], [-10, -160], [-70, -150], [80, -150]].map(([a, b]) => (
        <circle key={a} cx={a} cy={b} r="13" fill="#EC1C74" />
      ))}
    </g>
  )
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" aria-hidden="true">
      {tree(720, 610, 0.9, '#5CB85F')}
      {tree(960, 620, 1.25, '#3FAE59')}
      {tree(1230, 610, 1.05, '#5CB85F')}
      <path d="M0 640Q260 560 560 610T1080 590T1440 620V900H0Z" fill="#8BD07A" />
      <path d="M0 740Q320 690 720 735T1440 715V900H0Z" fill="#6CC04A" />
    </svg>
  )
}
