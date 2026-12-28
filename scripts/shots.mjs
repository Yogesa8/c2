// Visual check: node scripts/shots.mjs <outDir> [width ...]   (needs `npm run preview` running)
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const URL_ = process.env.SITE ?? 'http://localhost:4173'
const [out, ...only] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const SIZES = [[360, 740], [768, 1024], [1024, 768], [1440, 900]].filter(([w]) => !only.length || only.includes(String(w)))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

await Promise.all(SIZES.map(async ([width, height]) => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] })
  try {
    const page = await browser.newPage()
    const problems = []
    page.on('console', (m) => ['error', 'warn'].includes(m.type()) && problems.push(m.text()))
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`))
    const touch = width < 1000
    await page.setViewport({ width, height, isMobile: touch, hasTouch: touch })
    await page.goto(URL_, { waitUntil: 'load' })
    await wait(600)
    await page.screenshot({ path: `${out}/${width}-00-intro.jpg`, type: 'jpeg', quality: 70 })
    await wait(5200)
    const shot = async (name, y) => {
      await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y)
      await wait(1300)
      await page.screenshot({ path: `${out}/${width}-${name}.jpg`, type: 'jpeg', quality: 70 })
    }
    await shot('01-hero', 0)
    await shot('02-showcase', (await page.evaluate(() => document.querySelector('#showcase').getBoundingClientRect().top + scrollY)) - 70)
    const top = (sel, i = 0) => page.evaluate((s, n) => document.querySelectorAll(s)[n].getBoundingClientRect().top + scrollY, sel, i)
    const start = await top('.adv-stage')
    if (width >= 900) {
      const total = height * 6.5
      for (const [w, name] of ['space', 'sky', 'road', 'jungle', 'garden'].entries())
        for (const [k, t] of [3, 6.2].entries())
          await shot(`1${w}${k}-${name}`, start + ((w * 10 + t) / 50.8) * total)
    } else {
      for (let w = 0; w < 5; w++) await shot(`1${w}-world`, (await top('.adv-world', w)) - 90)
    }
    for (const [i, id] of ['how', 'moulds', 'paint'].entries()) await shot(`2${i}-${id}`, (await top(`#${id}`)) - 70)
    await shot('21b-moulds', (await top('#moulds')) + height * 0.8)
    await shot('20b-how', (await top('#how')) + height * 0.45)
    const paintTop = await top('#paint')
    const h = await page.evaluate(() => document.querySelector('#paint').offsetHeight)
    for (let i = 0; i < 4; i++) await shot(`3${i}-after-paint`, paintTop + h - 100 + i * height * 0.85)
    await shot('40-end', 1e7)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    console.log(width, 'overflow px:', overflow, 'problems:', problems.length ? problems : 'none')
  } finally {
    await browser.close()
  }
}))
