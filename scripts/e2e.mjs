// Interaction checks: node scripts/e2e.mjs [group,group]   (needs `npm run preview` running)
// Every group gets its own browser.
import puppeteer from 'puppeteer-core'
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const SITE = process.env.SITE ?? 'http://localhost:4173'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let failed = 0
const check = (group, name, ok, info = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${group}: ${name}${ok ? '' : `  ${JSON.stringify(info)}`}`)
}

async function open(width, height, { reduced = false, touch = width < 900 } = {}) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
  const page = await browser.newPage()
  page.problems = []
  page.on('console', (m) => ['error', 'warn'].includes(m.type()) && page.problems.push(m.text()))
  page.on('pageerror', (e) => page.problems.push(e.message))
  await page.setViewport({ width, height, isMobile: touch, hasTouch: touch })
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await page.evaluateOnNewDocument(() => sessionStorage.setItem('c2-intro-seen', '1'))
  await page.goto(SITE, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await wait(700)
  page.byText = (sel, text) =>
    page.evaluateHandle((s, t) => [...document.querySelectorAll(s)].find((e) => (e.getAttribute('aria-label') ?? e.textContent).trim().startsWith(t)), sel, text)
  page.press = async (sel, text) => page.evaluate((el) => el.click(), await page.byText(sel, text))
  page.jump = async (sel) => {
    await page.evaluate((s) => window.scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }), sel)
    await wait(900)
  }
  return page
}
const paintedPixels = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('canvas')
    // read from a copy: reading the live canvas makes Chrome switch how it draws it
    const copy = document.createElement('canvas')
    copy.width = c.width
    copy.height = c.height
    const ctx = copy.getContext('2d')
    ctx.drawImage(c, 0, 0)
    const d = ctx.getImageData(0, 0, c.width, c.height).data
    let inside = 0
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 70) inside++
    return inside
  })

const groups = {
  async shop(g) {
    const page = await open(1440, 900)
    await page.jump('#moulds')
    const counts = {}
    let slowest = 0
    for (const f of ['Space', 'Vehicles', 'Animals', 'Fantasy', 'Fruits', 'All']) {
      await page.press('#moulds [aria-pressed]', f)
      const goal = { Space: 4, Vehicles: 10, Animals: 21, Fantasy: 2, Fruits: 8, All: 45 }[f]
      const t0 = Date.now()
      do {
        await wait(100)
        counts[f] = await page.$$eval('#moulds .tile', (t) => t.length)
      } while (counts[f] !== goal && Date.now() - t0 < 4000)
      slowest = Math.max(slowest, Date.now() - t0)
    }
    check(g, 'filters show 4/10/21/2/8/45', JSON.stringify(Object.values(counts)) === '[4,10,21,2,8,45]', counts)
    console.log(`      slowest filter change ${slowest}ms`)

    const tile = await page.byText('.tile button', 'Earth')
    await tile.focus()
    await page.keyboard.press('Enter')
    await wait(600)
    const inside = () => page.evaluate(() => !!document.activeElement.closest('[role=dialog]'))
    let trapped = true
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab')
      trapped &&= await inside()
    }
    check(g, 'modal opens by keyboard and traps focus', trapped)
    await page.press('[role=dialog] button', 'One more')
    await wait(100)
    await page.press('[role=dialog] button', 'Add to Kit')
    await wait(200)
    await page.keyboard.press('Escape')
    await wait(700)
    check(g, 'Escape closes modal and focus returns to the tile', await page.evaluate(() => !document.querySelector('[role=dialog]') && document.activeElement.getAttribute('aria-label') === 'Earth, see details'))
    await page.press('.tile button', 'Yellow Bus')
    await wait(500)
    await page.press('[role=dialog] button', 'Add to Kit')
    await wait(200)
    await page.keyboard.press('Escape')
    await wait(600)
    await page.reload({ waitUntil: 'load' })
    await wait(600)
    check(g, 'kit survives a reload', (await page.evaluate(() => localStorage.getItem('c2-my-kit'))) === '{"earth":2,"yellow-bus":1}')
    await page.press('header button', 'Open My Kit')
    await wait(600)
    const href = await page.$eval('[role=dialog] a[href*="wa.me"]', (a) => a.href)
    const url = new URL(href)
    const text = url.searchParams.get('text')
    check(g, 'WhatsApp order link', url.origin + url.pathname === 'https://wa.me/918572009779' && text.includes('- Earth x 2') && text.includes('- Yellow Bus x 1') && text.includes('Total moulds: 3'), href)
    await page.press('[role=dialog] button', 'Remove Earth')
    await page.press('[role=dialog] button', 'Remove Yellow Bus')
    await wait(500)
    check(g, 'empty kit message', await page.evaluate(() => document.querySelector('[role=dialog]').textContent.includes('Your kit is empty')))
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async hero(g) {
    const page = await open(1440, 900)
    const pot = () => page.evaluate(() => [...document.querySelectorAll('[data-pot]')].findIndex((p) => p.getAttribute('aria-pressed') === 'true'))
    await page.evaluate(() => {
      window.bare = 0
      const seen = new Set()
      const watch = () => {
        document.querySelectorAll('[data-layers]').forEach((h) => {
          const solid = h.firstChild && !h.firstChild.querySelector('[clip-path]')
          if (solid) seen.add(h)
          else if (seen.has(h)) window.bare++
        })
        requestAnimationFrame(watch)
      }
      watch()
    })
    const order = []
    for (let i = 0; i < 90; i++) {
      const p = await pot()
      if (p !== -1 && order.at(-1) !== p) order.push(p)
      await wait(150)
    }
    check(g, 'pots run in order and loop', order.length >= 5 && order.every((p, i) => i === 0 || p === (order[i - 1] + 1) % 5), order)
    check(g, 'dinosaur never goes back to white', (await page.evaluate(() => window.bare)) === 0)
    const fill = (part) => page.evaluate((n) => document.querySelector(`[data-layers="${n}"]`).lastChild.querySelector('[fill]').getAttribute('fill'), part)
    await page.click('[data-pot="4"]')
    await wait(1200)
    check(g, 'pot applies its full look', (await fill('body')) === '#7B2CBF' && (await fill('belly')) === '#E6D3F7' && (await fill('spots')) === '#FFC928' && (await fill('spikes')) === '#FFC928')
    check(g, 'underline matches the pot', (await page.$eval('.hero-underline', (e) => getComputedStyle(e).stroke)) === 'rgb(123, 44, 191)', await page.$eval('.hero-underline', (e) => e.getAttribute('stroke')))
    await page.evaluate(() => document.querySelector('[data-part="belly"]').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 1000, clientY: 500 })))
    await wait(1100)
    check(g, 'tapping the belly paints only the belly', (await fill('belly')) === '#7B2CBF' && (await fill('spots')) === '#FFC928')
    await wait(2700)
    check(g, 'loop waits after interaction', (await pot()) === 4, await pot())
    await wait(2000)
    check(g, 'loop resumes after 5s', (await pot()) === 0, await pot())
    await page.press('#top button', 'Pause')
    const held = await pot()
    await wait(3000)
    check(g, 'pause button stops the loop', (await pot()) === held)
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async slider(g) {
    const page = await open(1440, 900)
    const state = () =>
      page.evaluate(() => {
        const all = [...document.querySelectorAll('[data-slide]')].map((e) => {
          const r = e.getBoundingClientRect()
          const cs = getComputedStyle(e)
          return { i: +e.dataset.slide, on: e.dataset.active === 'true', mid: r.left + r.width / 2, top: r.top, bottom: r.bottom, scale: r.width / e.offsetWidth, o: +cs.opacity, f: cs.filter, z: +cs.zIndex }
        })
        const s = document.querySelector('.show-stage').getBoundingClientRect()
        return { all, seen: all.filter((x) => x.o > 0.1).sort((a, b) => a.mid - b.mid), on: all.find((x) => x.on), stage: [s.top, s.bottom] }
      })
    const near = (a, b, t = 0.02) => Math.abs(a - b) < t
    await page.jump('#showcase')
    await page.mouse.move(720, 400)
    await wait(900)
    let s = await state()
    check(g, 'desktop shows 5 with the right sizes', s.seen.length === 5 && [0.6, 0.75, 1.2, 0.75, 0.6].every((v, i) => near(s.seen[i].scale, v)), s.seen)
    check(g, 'active is dead centre, coloured, on top', near(s.on.mid, 720, 1) && s.on.f === 'grayscale(0)' && s.on.o === 1 && s.seen.every((x) => x.on || (x.z < s.on.z && x.f === 'grayscale(0.85)' && near(x.o, 0.5))), s.on)
    check(g, 'centre mould is not cut off', s.on.top >= s.stage[0] - 1 && s.on.bottom <= s.stage[1] + 1, [s.on, s.stage])
    const before = s.on.i
    await wait(3600)
    check(g, 'hover pauses autoplay', (await state()).on.i === before)

    // watch every frame through more than two full loops, both directions
    await page.evaluate(() => {
      window.worst = 0
      window.fewest = 9
      const last = new Map()
      const f = () => {
        let n = 0
        document.querySelectorAll('[data-slide]').forEach((e) => {
          const r = e.getBoundingClientRect()
          const o = +getComputedStyle(e).opacity
          const p = last.get(e)
          const now = performance.now()
          if (o > 0.4) n++
          if (p && o > 0.12 && p.o > 0.12) window.worst = Math.max(window.worst, Math.abs(r.left + r.width / 2 - p.x) / Math.max(16, now - p.t))
          last.set(e, { x: r.left + r.width / 2, o, t: now })
        })
        window.fewest = Math.min(window.fewest, n)
        requestAnimationFrame(f)
      }
      f()
    })
    for (let i = 0; i < 9; i++) {
      await page.press('#showcase button', 'Next')
      await wait(680)
    }
    for (let i = 0; i < 10; i++) {
      await page.press('#showcase button', 'Previous')
      await wait(680)
    }
    const run = await page.evaluate(() => [window.worst, window.fewest])
    check(g, 'looping never jumps or leaves a gap', run[0] < 1.6 && run[1] >= 4, run)
    await page.press('#showcase button', 'Next')
    await wait(300)
    const mid = (await state()).on
    check(g, 'grows and gains colour together', mid.scale > 0.8 && mid.scale < 1.15 && mid.o > 0.55 && mid.o < 0.97, mid)
    await wait(500)

    s = await state()
    const side = s.seen[4]
    await page.mouse.click(side.mid, (side.top + side.bottom) / 2)
    await wait(800)
    check(g, 'clicking a side mould centres it', (await state()).on.i % 7 === side.i % 7)
    await page.press('#showcase button', 'Show Octopus')
    await wait(800)
    s = await state()
    check(g, 'dots choose a mould', s.on.i % 7 === 6 && near(s.on.mid, 720, 1), s.on)
    await page.mouse.move(720, 420)
    await page.mouse.down()
    await page.mouse.move(420, 420, { steps: 8 })
    await page.mouse.up()
    await wait(800)
    s = await state()
    check(g, 'mouse drag moves on', s.on.i % 7 === 0 && near(s.on.mid, 720, 1), s.on)
    await page.mouse.move(720, 40)
    await page.evaluate(() => document.activeElement.blur())
    await wait(3500)
    check(g, 'autoplay moves every 3s', (await state()).on.i % 7 === 1, (await state()).on)
    for (const [w, h] of [[768, 1024], [360, 740]]) {
      await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true })
      await wait(600)
      await page.jump('#showcase')
      s = await state()
      const shown = s.seen.length
      check(g, `${w}px: centred, sides visible, no overflow`, shown >= 3 && shown <= 4 && near(s.on.mid, w / 2, 1) && (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), [shown, s.on])
    }
    const y = await page.evaluate(() => document.querySelector('.show-stage').getBoundingClientRect().top + 120)
    const was = (await state()).on.i
    const cdp = await page.createCDPSession()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 260, y }] })
    for (let x = 240; x >= 80; x -= 20) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await wait(900)
    check(g, 'swipe works on a phone', (await state()).on.i !== was)
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async painting(g) {
    const page = await open(1440, 1000)
    const dir = mkdtempSync(join(tmpdir(), 'c2-'))
    const cdp = await page.createCDPSession()
    await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir })
    await page.jump('.paint-canvas')
    await wait(600)
    const box = await (await page.$('canvas')).boundingBox()
    const at = (x, y) => [box.x + box.width * x, box.y + box.height * y]
    const drag = async (h = 0.45) => {
      await page.mouse.move(...at(0.05, h))
      await page.mouse.down()
      await page.mouse.move(...at(0.95, h), { steps: 14 })
      await page.mouse.up()
      await wait(150)
    }
    check(g, 'rocket is ready as a white cast', (await paintedPixels(page)) === 0 && (await page.$eval('#paint [aria-pressed=true][data-id]', (e) => e.dataset.id)) === 'rocket')
    await drag()
    const one = await paintedPixels(page)
    check(g, 'brush paints', one > 1500, one)
    const spill = await page.evaluate(() => {
      const c = document.querySelector('canvas')
      const t = document.createElement('canvas')
      t.width = c.width
      t.height = c.height
      const x = t.getContext('2d')
      x.drawImage(c, 0, 0)
      return x.getImageData(c.width * 0.08, c.height * 0.45, 1, 1).data[3]
    })
    check(g, 'paint stays inside the mould', spill < 20, spill)
    await page.mouse.move(...at(0.4, 0.3))
    const tip = await page.$eval('.brush', (e) => e.getBoundingClientRect().toJSON())
    const want = at(0.4, 0.3)
    check(g, 'brush tip is exactly at the pointer', Math.abs(tip.x - want[0]) < 1 && Math.abs(tip.y - want[1]) < 1, [tip, want])
    await page.press('#paint button', 'Eraser')
    await drag()
    check(g, 'eraser removes paint', (await paintedPixels(page)) < one * 0.05)
    await page.press('#paint button', 'Undo')
    await wait(150)
    check(g, 'undo brings it back exactly', (await paintedPixels(page)) === one, [one, await paintedPixels(page)])
    await page.press('#paint button', 'Clear')
    await wait(150)
    const cleared = await paintedPixels(page)
    await page.press('#paint button', 'Undo')
    await wait(150)
    check(g, 'clear works and can be undone', cleared === 0 && (await paintedPixels(page)) === one)
    await page.press('#paint [data-jar]', 'Blue')
    await drag(0.6)
    check(g, 'painting works straight after choosing a jar', (await paintedPixels(page)) > one * 1.3)
    const two = await paintedPixels(page)
    await page.press('#paint [data-id]', 'Octopus')
    const t0 = Date.now()
    let other = -1
    while (other !== 0 && Date.now() - t0 < 5000) {
      await wait(50)
      other = await paintedPixels(page)
    }
    console.log(`      switching mould took ${Date.now() - t0}ms`)
    await page.press('#paint [data-id]', 'Rocket')
    await wait(700)
    check(g, 'each mould keeps its own painting', other === 0 && (await paintedPixels(page)) === two, [other, two])
    for (let i = 0; i < 24; i++) await drag(0.2 + i * 0.025)
    let undone = 0
    while (await page.evaluate(() => ![...document.querySelectorAll('#paint button')].find((b) => b.textContent.trim() === 'Undo').disabled) && undone < 60) {
      await page.press('#paint button', 'Undo')
      undone++
    }
    await wait(200)
    check(g, 'at least 20 undo steps, back to white', undone >= 20 && (await paintedPixels(page)) === 0, undone)
    await page.press('#paint button', 'Surprise me')
    await wait(300)
    const full = await paintedPixels(page)
    await page.press('#paint button', 'Undo')
    await wait(150)
    check(g, 'surprise me fills the mould and is one undo step', full > 30000 && (await paintedPixels(page)) === 0, full)
    await page.press('#paint button', 'Surprise me')
    await page.press('#paint button', 'Save my art')
    const file = join(dir, 'my-rocket.png')
    for (let i = 0; i < 50 && !existsSync(file); i++) await wait(200)
    check(g, 'PNG is downloaded', existsSync(file) && readFileSync(file).subarray(1, 4).toString() === 'PNG' && statSync(file).size > 50000, readdirSync(dir))
    if (process.env.ART && existsSync(file)) copyFileSync(file, process.env.ART)
    await page.press('#paint button', 'Add this mould')
    await wait(200)
    check(g, 'mould goes into My Kit', (await page.evaluate(() => localStorage.getItem('c2-my-kit'))) === '{"rocket":1}')
    await page.setViewport({ width: 900, height: 1000 })
    await wait(700)
    check(g, 'painting survives a resize', (await paintedPixels(page)) > 10000)
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async tablet(g) {
    const page = await open(768, 1024)
    await page.jump('.paint-canvas')
    const box = await (await page.$('canvas')).boundingBox()
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5, { steps: 10 })
    await page.mouse.up()
    await wait(200)
    check(g, 'mouse painting works at 768px', (await paintedPixels(page)) > 1500)
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async phone(g) {
    const page = await open(360, 740)
    const fold = await page.evaluate(() => ['h1', '.hero-dino', '[data-pot="4"]'].map((q) => Math.round(document.querySelector(q).getBoundingClientRect().bottom)))
    check(g, 'headline, dinosaur and pots fit the first screen', fold.every((b) => b <= 740), fold)
    await page.jump('.paint-canvas')
    const y0 = await page.evaluate(() => scrollY)
    const box = await (await page.$('canvas')).boundingBox()
    const cdp = await page.createCDPSession()
    const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: box.x + box.width / 2, y }] })
    await touch('touchStart', box.y + box.height * 0.8)
    for (let i = 1; i <= 10; i++) {
      await touch('touchMove', box.y + box.height * (0.8 - i * 0.06))
      await wait(16)
    }
    await touch('touchEnd')
    await wait(400)
    check(g, 'touch painting works', (await paintedPixels(page)) > 400, await paintedPixels(page))
    check(g, 'page does not scroll while painting', Math.abs((await page.evaluate(() => scrollY)) - y0) < 1)

    await page.press('header button', 'Open menu')
    await wait(600)
    await page.press('#mobile-menu a', 'Contact')
    await wait(2600)
    check(g, 'menu link reaches Contact', await page.evaluate(() => !document.querySelector('#mobile-menu') && Math.abs(document.querySelector('#contact').getBoundingClientRect().top - 76) < 90), await page.evaluate(() => document.querySelector('#contact').getBoundingClientRect().top))

    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a[href], button')]
        .filter((e) => e.offsetParent && !e.className.includes?.('sr-only'))
        .map((e) => [e.getAttribute('aria-label') ?? e.textContent, Math.round(e.offsetWidth), Math.round(e.offsetHeight)])
        .filter(([, w, h]) => w < 48 || h < 48))
    check(g, 'touch targets are at least 48px', !small.length, small)
    const tiny = await page.evaluate(() =>
      [...document.querySelectorAll('main p, main span, main button, footer p, footer a')]
        .filter((e) => e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 16)
        .map((e) => e.textContent.slice(0, 30)))
    check(g, 'no text under 16px', !tiny.length, tiny)
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async floating(g) {
    const page = await open(360, 740)
    const hits = []
    let seen = 0
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < total; y += 260) {
      await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y)
      await wait(420)
      const r = await page.evaluate(() => {
        const fab = document.querySelector('a[aria-label="Chat with us on WhatsApp"]')
        if (!fab) return null
        const f = fab.getBoundingClientRect()
        return [...document.querySelectorAll('main a, main button, footer a')]
          .filter((e) => {
            const b = e.getBoundingClientRect()
            return b.width && b.left < f.right && b.right > f.left && b.top < f.bottom && b.bottom > f.top
          })
          .map((e) => e.textContent)
      })
      if (r) seen++
      if (r?.length) hits.push([y, r])
    }
    check(g, `WhatsApp button appears (${seen} stops) and never covers a control`, seen > 0 && !hits.length, hits)
    return page
  },

  async calm(g) {
    const page = await open(1440, 900, { reduced: true })
    check(g, 'reduced motion: nothing is pinned', await page.evaluate(() => !document.querySelector('.pin-spacer')))
    check(g, 'reduced motion: every mould is in full colour', await page.evaluate(() => [...document.querySelectorAll('[data-paint]')].every((e) => getComputedStyle(e).clipPath === 'none')))
    check(g, 'reduced motion: no intro', await page.evaluate(() => !document.querySelector('.pre-logo')))
    check(g, 'reduced motion: no sideways overflow', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    check(g, 'reduced motion: colour show starts paused', await page.evaluate(() => !!document.querySelector('[aria-label="Play the colour show"]') && !document.querySelector('[data-pot][aria-pressed=true]')))
    await page.click('[data-pot="2"]')
    await wait(60)
    check(g, 'reduced motion: colours change at once', await page.evaluate(() => document.querySelector('[data-layers=body]').children.length === 1 && !document.querySelector('[data-layers=body] [clip-path]')))
    check(g, 'images have alt and size', await page.evaluate(() => [...document.images].every((i) => i.hasAttribute('alt') && i.hasAttribute('width') && i.hasAttribute('height'))))
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async faq(g) {
    const page = await open(360, 740)
    await page.jump('#contact')
    await page.evaluate(() => window.scrollTo(0, 1e7))
    await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.press('footer a', 'Questions and answers')])
    await wait(900)
    check(g, 'footer link opens the FAQ page', new URL(page.url()).pathname === '/faq/' && (await page.$$eval('main h2', (h) => h.length)) === 8)
    check(g, 'fits a phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const small = await page.evaluate(() => [...document.querySelectorAll('a[href], button')].filter((e) => e.offsetParent && !e.className.includes?.('sr-only') && (e.offsetWidth < 48 || e.offsetHeight < 48)).map((e) => e.textContent))
    check(g, 'touch targets are at least 48px', !small.length, small)
    await page.press('header button', 'Open menu')
    await wait(600)
    await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.press('#mobile-menu a', 'Moulds')])
    await wait(3500)
    const top = await page.evaluate(() => document.querySelector('#moulds').getBoundingClientRect().top)
    check(g, 'menu returns to the mould collection on the home page', new URL(page.url()).pathname === '/' && Math.abs(top - 76) < 90, top)
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async pages(g) {
    const page = await open(360, 740)
    const paths = await page.$$eval('footer nav a', (a) => a.map((e) => e.getAttribute('href')))
    check(g, 'footer lists every page', paths.length === 9, paths)
    for (const path of [...paths, '/no-such-page']) {
      for (const width of [360, 1440]) {
        await page.setViewport({ width, height: 800, isMobile: width < 900, hasTouch: width < 900 })
        await page.goto(SITE + path, { waitUntil: 'load' })
        await wait(400)
        const r = await page.evaluate(() => ({
          wide: document.documentElement.scrollWidth - innerWidth,
          h1: document.querySelector('h1')?.textContent,
          h1Right: Math.round(document.querySelector('h1 span').getBoundingClientRect().right),
          small: [...document.querySelectorAll('a[href], button')].filter((e) => e.offsetParent && !e.className.includes?.('sr-only') && (e.offsetWidth < 48 || e.offsetHeight < 48)).map((e) => e.textContent),
          tiny: [...document.querySelectorAll('main p, main li, main a')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length,
        }))
        const ok = r.wide <= 0 && r.h1 && r.h1Right <= width && !r.small.length && !r.tiny
        if (!ok || width === 1440) check(g, `${path} fits and is easy to tap`, ok, r)
      }
    }
    check(g, 'unknown address shows the not-found page', (await page.$eval('h1', (e) => e.textContent)).includes('wandered off'))
    await page.goto(`${SITE}/animal-painting-moulds/`, { waitUntil: 'load' })
    await wait(500)
    await page.press('main button', 'Choose Tiger')
    await wait(500)
    await page.press('[role=dialog] button', 'Add to Kit')
    await wait(200)
    check(g, 'group page adds to My Kit', (await page.evaluate(() => localStorage.getItem('c2-my-kit'))) === '{"tiger":1}')
    await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.press('[role=dialog] button', 'Try painting')])
    await wait(3000)
    const at = await page.evaluate(() => [document.querySelector('#paint [data-id][aria-pressed=true]').dataset.id, Math.round(document.querySelector('#paint').getBoundingClientRect().top)])
    check(g, 'try painting opens that mould in the Paint Studio', at[0] === 'tiger' && Math.abs(at[1] - 76) < 60, at)
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },

  async journey(g) {
    const page = await open(1440, 900)
    await page.press('.adv-stage button', 'See Fruit moulds')
    await wait(2800)
    check(g, 'world link opens its category', await page.evaluate(() => document.querySelectorAll('#moulds .tile').length === 8 && Math.abs(document.querySelector('#moulds').getBoundingClientRect().top - 76) < 60), await page.evaluate(() => document.querySelector('#moulds').getBoundingClientRect().top))
    await page.setViewport({ width: 600, height: 900 })
    await wait(900)
    const phone = await page.evaluate(() => document.querySelectorAll('.pin-spacer').length)
    await page.setViewport({ width: 1440, height: 900 })
    await wait(900)
    const desk = await page.evaluate(() => document.querySelectorAll('.pin-spacer').length)
    check(g, 'pin is removed on phones and restored on desktop', phone === 0 && desk === 1, { phone, desk })
    check(g, 'no console problems', !page.problems.length, page.problems)
    return page
  },
}

// Longest groups first, four browsers at a time: more than that can run a laptop out of memory
const wanted = process.argv[2]?.split(',')
const queue = ['slider', 'hero', 'floating', 'pages', 'painting', 'shop', 'faq', 'phone', 'journey', 'calm', 'tablet'].filter((n) => !wanted || wanted.includes(n))
async function worker() {
  for (let name = queue.shift(); name; name = queue.shift()) {
    try {
      const page = await groups[name](name)
      await page.browser().close()
    } catch (e) {
      check(name, 'finished', false, e.message)
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker()])
console.log(failed ? `${failed} failed` : 'All checks passed')
process.exit(failed ? 1 : 0)
