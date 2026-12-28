// Last build step: turns every page in src/data/seo.js into finished HTML, then writes
// sitemap.xml and robots.txt. Usage: node scripts/prerender.mjs [outDir]
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const out = resolve(process.argv[2] ?? 'dist')
const ssr = resolve('dist-ssr')
const app = await import(pathToFileURL(join(ssr, 'entry-server.js')))
const template = readFileSync(join(out, 'index.html'), 'utf8')
const manifest = JSON.parse(readFileSync(join(out, '.vite', 'manifest.json'), 'utf8'))

/** The page's own script and everything it needs, so the browser fetches them together. */
function preloads(source) {
  const files = new Set()
  const walk = (id) => {
    const chunk = manifest[id]
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return
    files.add(chunk.file)
    chunk.imports?.forEach(walk)
  }
  walk(source)
  return [...files].map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`).join('\n    ')
}

const BOOT = `<style>.booting #root{visibility:hidden}</style>
    <script>(function(c){c.add('booting');setTimeout(function(){c.remove('booting')},8000)})(document.documentElement.classList)</script>`

for (const page of [...app.PAGES, app.NOT_FOUND]) {
  const html = template.replace('<!--seo-->', () => [app.headFor(page), preloads(app.SOURCES[page.view]), BOOT].join('\n    '))
  const body = await app.render(page)
  const file = page.path ? join(out, page.path, 'index.html') : join(out, '404.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`))
  console.log(`prerendered ${page.path ?? '/404.html'}${page.thin ? ' (kept out of search)' : ''}`)
}
writeFileSync(join(out, 'sitemap.xml'), app.sitemap())
writeFileSync(join(out, 'robots.txt'), app.robots())
rmSync(join(out, '.vite'), { recursive: true })
rmSync(ssr, { recursive: true })

if (!app.IS_LIVE) {
  console.warn(`\n\x1b[33m⚠ Set VITE_SITE_URL before going live\x1b[0m (now ${app.SITE_URL}). Every page is marked noindex.\n`)
}
