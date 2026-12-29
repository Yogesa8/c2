import { paintTween } from '../../lib/paint'

/** Timeline length of one world. */
export const LENGTH = 10

export const WORLDS = [
  { id: 'space', backdrop: 'Space', title: 'Blast off!', link: 'See Space moulds', category: 'Space', bg: '#1B2A6B', wave: '#1B2A6B', ink: '#FFFFFF', tone: 'yellow' },
  { id: 'sky', backdrop: 'Sky', title: 'Up in the sky', link: 'See things that fly and drive', category: 'Vehicles', bg: '#8FD3FA', wave: '#8FD3FA', ink: '#1B2A6B', tone: 'white' },
  { id: 'road', backdrop: 'Road', title: 'Beep beep!', link: 'See Vehicle moulds', category: 'Vehicles', bg: '#FFDD7A', wave: '#FFDD7A', ink: '#1B2A6B', tone: 'pink' },
  { id: 'jungle', backdrop: 'Jungle', title: 'Who is hiding?', link: 'See Animal moulds', category: 'Animals', bg: '#8BD68C', wave: '#8BD68C', ink: '#1B2A6B', tone: 'yellow', front: true },
  { id: 'garden', backdrop: 'Garden', title: 'Catch the fruit!', link: 'See Fruit moulds', category: 'Fruits', bg: '#FFD9E6', wave: '#FFD9E6', ink: '#1B2A6B', tone: 'teal' },
]

const a = (id, at, m, cap) => ({ id, at, m, cap })
/** Some scenes begin while the previous world is still leaving, so phones start here, not at 0. */
export const LEAD = 1.7
export const ACTORS = {
  space: [
    a('earth', { x: '55%', y: '58%', w: 'min(17vw, 32vh)' }, { x: '56%', y: '68%', w: '36%' }),
    a('ufo', { x: '16%', y: '58%', w: 'min(17vw, 32vh)' }, { x: '5%', y: '70%', w: '38%' }),
    a('astronaut', { x: '45%', y: '20%', w: 'min(14vw, 27vh)' }, { x: '8%', y: '40%', w: '31%' }),
    a('rocket', { x: '77%', y: '17%', w: 'min(15vw, 29vh)' }, { x: '58%', y: '32%', w: '30%' }),
  ],
  sky: [a('airplane', { x: '12%', y: '44%', w: 'min(21vw, 38vh)' }, { x: '20%', y: '36%', w: '56%' }, '17rem')],
  road: [
    a('steam-engine', { x: '46%', b: '47.5%', w: 'min(12vw, 21vh)' }, { x: '14%', b: '51.5%', w: '27%' }),
    a('blue-train', { x: '59%', b: '47.5%', w: 'min(8.5vw, 15.5vh)' }, { x: '46%', b: '51.5%', w: '19%' }),
    a('yellow-bus', { x: '6%', b: '24%', w: 'min(17vw, 29vh)' }, { x: '4%', b: '29%', w: '38%' }),
    a('red-jeep', { x: '36%', b: '24%', w: 'min(16vw, 27vh)' }, { x: '52%', b: '29%', w: '36%' }),
    a('pink-car', { x: '66%', b: '24%', w: 'min(13vw, 23vh)' }, { x: '30%', b: '29%', w: '30%' }),
    a('teal-car', { x: '4%', b: '4%', w: 'min(17vw, 29vh)' }, { x: '4%', b: '8%', w: '38%' }),
    a('blue-race-car', { x: '28%', b: '4%', w: 'min(18vw, 31vh)' }, { x: '30%', b: '8%', w: '40%' }),
    a('orange-racer', { x: '52%', b: '4%', w: 'min(18vw, 31vh)' }, { x: '50%', b: '8%', w: '40%' }),
    a('red-racer', { x: '76%', b: '4%', w: 'min(18vw, 31vh)' }, { x: '55%', b: '8%', w: '40%' }),
  ],
  jungle: [
    // back row first so the front row overlaps it on phones
    a('elephant', { x: '51%', b: '16%', w: 'min(13vw, 26vh)' }, { x: '6%', b: '37%', w: '31%' }),
    a('fox', { x: '67%', b: '14%', w: 'min(11vw, 22vh)' }, { x: '69%', b: '38%', w: '26%' }),
    a('dinosaur', { x: '78%', b: '26%', w: 'min(17vw, 34vh)' }, { x: '34%', b: '33%', w: '36%' }),
    a('lion', { x: '6%', b: '15%', w: 'min(12vw, 24vh)' }, { x: '3%', b: '14%', w: '27%' }),
    a('tiger', { x: '22%', b: '17%', w: 'min(10.5vw, 21vh)' }, { x: '37%', b: '15%', w: '24%' }),
    a('monkey', { x: '37%', b: '15%', w: 'min(11.5vw, 23vh)' }, { x: '69%', b: '14%', w: '27%' }),
  ],
  garden: [
    a('pineapple', { x: '5%', b: '9%', w: 'min(11vw, 21vh)' }, { x: '3%', b: '26%', w: '24%' }),
    a('apple', { x: '18%', b: '18%', w: 'min(11vw, 21vh)' }, { x: '37%', b: '30%', w: '25%' }),
    a('grapes', { x: '31%', b: '8%', w: 'min(11vw, 21vh)' }, { x: '70%', b: '27%', w: '25%' }),
    a('watermelon', { x: '43%', b: '20%', w: 'min(14vw, 26vh)' }, { x: '8%', b: '14%', w: '34%' }),
    a('strawberry', { x: '58%', b: '8%', w: 'min(10vw, 20vh)' }, { x: '47%', b: '15%', w: '22%' }),
    a('pear', { x: '69%', b: '20%', w: 'min(9.5vw, 19vh)' }, { x: '74%', b: '12%', w: '21%' }),
    a('orange', { x: '77%', b: '7%', w: 'min(10.5vw, 20vh)' }, { x: '24%', b: '2%', w: '24%' }),
    a('orange-slice', { x: '88%', b: '19%', w: 'min(10vw, 19vh)' }, { x: '56%', b: '2%', w: '24%' }),
  ],
}

const W = () => window.innerWidth
const H = () => window.innerHeight
/** Distance that puts an element's left edge at a fraction of the screen width. */
const toX = (frac) => (_, el) => frac * W() - el.offsetLeft
const actor = (q, id) => q(`[data-actor="${id}"]`)
/** The painted picture inside an actor, for spins and wobbles separate from travel. */
const body = (q, id) => q(`[data-actor="${id}"] > span`)

function space(tl, q, t, phone) {
  const rocket = actor(q, 'rocket')
  // different eases on x and y bend the flight into a curve
  tl.fromTo(rocket, { x: () => (phone ? -0.42 : -0.52) * W() }, { x: 0, duration: 6, ease: 'power2.in' }, t)
    .fromTo(rocket, { y: () => (phone ? 0.42 : 0.62) * H() }, { y: 0, duration: 6, ease: 'power2.out' }, t)
    .fromTo(body(q, 'rocket'), { rotation: 0 }, { rotation: 38, duration: 6, ease: 'power1.in' }, t)
    .to(rocket, { x: () => 0.3 * W(), y: () => -0.55 * H(), duration: 3, ease: 'power1.in' }, t + 6.6)
    .fromTo(body(q, 'earth'), { rotation: -60 }, { rotation: 100, duration: 10 }, t)
    .fromTo(actor(q, 'astronaut'), { y: 26, rotation: -14 }, { y: -34, rotation: 14, duration: 2.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, t)
    .fromTo(actor(q, 'ufo'), { x: () => -0.12 * W() }, { x: () => (phone ? 0.02 : 0.1) * W(), duration: 10 }, t)
    .fromTo(body(q, 'ufo'), { rotation: -9 }, { rotation: 9, duration: 1.25, yoyo: true, repeat: 7, ease: 'sine.inOut' }, t)
    .add(paintTween(rocket, { duration: 3 }), t + 0.4)
    .add(paintTween(actor(q, 'astronaut'), { duration: 2 }), t + 1.6)
    .add(paintTween(actor(q, 'earth'), { duration: 2 }), t + 2.8)
    .add(paintTween(actor(q, 'ufo'), { duration: 2 }), t + 4)
}

function sky(tl, q, t, phone) {
  const flyers = [...actor(q, 'airplane'), ...q('.sky-banner')]
  const span = phone ? 1.05 : 1
  tl.fromTo(flyers, { x: () => span * W() }, { x: () => (phone ? -1.9 : -1.15) * W(), duration: 11.4 }, t - 1.6)
    .fromTo(flyers, { y: 26 }, { y: -26, duration: 1.9, yoyo: true, repeat: 5, ease: 'sine.inOut' }, t - 1.6)
    .fromTo(q('.cloud-near'), { x: () => 0.14 * W() }, { x: () => -0.22 * W(), duration: 11 }, t - 1.6)
    .fromTo(q('.cloud-far'), { x: () => 0.05 * W() }, { x: () => -0.08 * W(), duration: 11 }, t - 1.6)
    .add(paintTween(actor(q, 'airplane'), { duration: 2.6 }), t + 0.8)
}

function road(tl, q, t, phone) {
  const spread = phone ? 2 : 1
  const drive = (id, from, to, at, duration, paintAt = at + duration * 0.25) => {
    tl.fromTo(actor(q, id), { x: toX(from) }, { x: toX(to), duration }, t + at)
      .fromTo(body(q, id), { y: 0 }, { y: -5, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: Math.ceil(duration / 0.5) }, t + at)
      .add(paintTween(actor(q, id), { duration: duration * 0.28 }), t + paintAt)
  }
  drive('steam-engine', 1.02, phone ? -0.55 : -0.3, -1, 11)
  drive('blue-train', phone ? 1.33 : 1.15, phone ? -0.24 : -0.17, -1, 11)
  drive('yellow-bus', 1.02, -0.35 * spread, -1.2, 9)
  drive('red-jeep', 1 + 0.27 * spread, -0.1 * spread, -1.2, 11, 2)
  drive('pink-car', 1 + 0.55 * spread, 0.2, -1.2, 11, 4)
  drive('teal-car', phone ? -0.45 : -0.25, 1.05, -1.2, 5.6)
  drive('blue-race-car', 1.05, phone ? -0.6 : -0.3, 3.2, 3.8)
  drive('orange-racer', 1.05, phone ? -0.6 : -0.3, 4.5, 3.8)
  drive('red-racer', 1.05, phone ? -0.6 : -0.3, 5.8, 3.8)
}

function jungle(tl, q, t, phone) {
  ;['lion', 'monkey', 'tiger', 'fox', 'elephant'].forEach((id, i) => {
    const at = t + (phone ? 0 : -0.9) + i * 0.9
    tl.fromTo(actor(q, id), { yPercent: 135 }, { yPercent: 0, duration: 1.5, ease: 'back.out(1.7)' }, at)
      .fromTo(body(q, id), { rotation: i % 2 ? 9 : -9 }, { rotation: 0, duration: 1.5, ease: 'back.out(3)' }, at)
      .add(paintTween(actor(q, id), { duration: 1.3 }), at + 0.7)
  })
  const dino = actor(q, 'dinosaur')
  const at = t + 2.6
  tl.fromTo(dino, { x: () => (phone ? 0.8 : 0.45) * W() }, { x: 0, duration: 3 }, at)
    .fromTo(dino, { y: 0 }, { y: -30, duration: 0.375, yoyo: true, repeat: 7, ease: 'sine.out' }, at)
    .fromTo(body(q, 'dinosaur'), { rotation: -7 }, { rotation: 7, duration: 0.75, yoyo: true, repeat: 3, ease: 'sine.inOut' }, at)
    .to(body(q, 'dinosaur'), { rotation: 0, duration: 0.3 }, at + 3)
    .add(paintTween(dino, { duration: 1.8 }), at + 1.2)
}

function garden(tl, q, t, phone) {
  const order = ['apple', 'pineapple', 'pear', 'grapes', 'orange', 'watermelon', 'orange-slice', 'strawberry']
  order.forEach((id, i) => {
    const at = t + (phone ? -1 : -1.5) + i * 0.7
    const fall = 2.8
    // bounce.out touches the ground at these fractions of the fall
    const hits = [0.364, 0.727, 0.909]
    tl.fromTo(actor(q, id), { y: () => -1.15 * H() }, { y: 0, duration: fall, ease: 'bounce.out' }, at)
    hits.forEach((h, n) => {
      const s = [0.26, 0.13, 0.06][n]
      tl.to(body(q, id), { scaleX: 1 + s, scaleY: 1 - s, transformOrigin: '50% 95%', duration: 0.1, yoyo: true, repeat: 1, ease: 'sine.out' }, at + fall * h - 0.04)
    })
    tl.add(paintTween(actor(q, id), { duration: 1.4 }), at + fall * 0.36)
  })
}

export const scenes = { space, sky, road, jungle, garden }
