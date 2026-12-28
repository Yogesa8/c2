// Checks the finished HTML: node scripts/seo-check.mjs [outDir]
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const out = process.argv[2] ?? 'dist'
let failed = 0
const check = (where, name, ok, info = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${where}: ${name}${ok ? '' : `  ${JSON.stringify(info)}`}`)
}
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1])

const sitemap = readFileSync(join(out, 'sitemap.xml'), 'utf8')
const robots = readFileSync(join(out, 'robots.txt'), 'utf8')
const base = robots.match(/Sitemap: (.*)\/sitemap\.xml/)[1]
const live = base.startsWith('https:')
const listed = all(sitemap, /<loc>(.*?)<\/loc>/g)
const files = readdirSync(out, { recursive: true }).map(String).filter((f) => f.endsWith('.html')).map((f) => f.replaceAll('\\', '/'))
const titles = new Set()
const descriptions = new Set()
console.log(`      site address ${base}, ${live ? 'live' : 'not live'}`)

for (const file of files) {
  const html = readFileSync(join(out, file), 'utf8')
  const path = `/${file.replace(/index\.html$/, '')}`
  const url = base + path
  const head = html.slice(0, html.indexOf('</head>'))
  const body = html.slice(html.indexOf('<body'))
  const meta = (k) => head.match(new RegExp(`(?:name|property)="${k}" content="([^"]*)"`))?.[1]
  const title = plain(all(html, /<title>(.*?)<\/title>/g).join('|'))
  const description = plain(meta('description') ?? '')
  check(path, `title is unique and fits (${title.length})`, title.length >= 25 && title.length <= 65 && !titles.has(title), title)
  check(path, `description is unique and fits (${description.length})`, description.length >= 70 && description.length <= 160 && !descriptions.has(description), description)
  titles.add(title)
  descriptions.add(description)
  if (file === '404.html') check(path, 'has no canonical', !/canonical|og:url/.test(head))
  else check(path, 'canonical and og:url match the page', head.includes(`rel="canonical" href="${url}"`) && meta('og:url') === url)
  check(path, 'og image is a full address and exists', meta('og:image').startsWith(`${base}/og`) && existsSync(join(out, meta('og:image').slice(base.length))))
  const robotsTag = meta('robots')
  check(path, 'robots tag matches the site state', live ? robotsTag.startsWith(listed.includes(url) ? 'index' : 'noindex') : robotsTag.startsWith('noindex'), robotsTag)
  check(path, 'one h1', (body.match(/<h1[ >]/g) ?? []).length === 1)
  const imgs = body.match(/<img [^>]*>/g) ?? []
  check(path, `${imgs.length} images have alt and size`, imgs.every((i) => /alt=/.test(i) && /width=/.test(i) && /height=/.test(i)))
  const words = plain(body.match(/<main[\s\S]*<\/main>/)?.[0].replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/>/g, '> ') ?? '').split(/\s+/).length
  if (listed.includes(url)) check(path, `has real content (${words} words)`, words > 150)
  const linkedFrom = files.filter((f) => f !== file && readFileSync(join(out, f), 'utf8').includes(`href="${path}"`)).length
  if (file !== '404.html') check(path, `linked from ${linkedFrom} other pages`, linkedFrom >= 2)
  const levels = all(body, /<h([1-6])[ >]/g).map(Number)
  check(path, 'headings never skip a level', levels.every((l, i) => i === 0 || l <= levels[i - 1] + 1), levels.join(''))
  const data = JSON.parse(all(html, /<script type="application\/ld\+json">(.*?)<\/script>/gs)[0])
  const strings = JSON.stringify(data)
  check(path, 'structured data uses only this site address', all(strings, /"(https?:\/\/[^"]*)"/g).every((u) => u.startsWith(base) || u.startsWith('https://schema.org') || u === 'https://www.instagram.com/c2createncraft'))
  check(path, 'no invented price, rating or address', !/price|offers|review|rating|PostalAddress/i.test(strings.replace(/ask for prices|Please ask us for the price/gi, '')))
  const faq = data['@graph'].find((n) => n['@type'] === 'FAQPage')
  if (faq) check(path, 'every marked-up answer is on the page', faq.mainEntity.every((q) => plain(body).includes(q.name) && plain(body).includes(q.acceptedAnswer.text)))
  const links = [...new Set(all(body, /href="(\/[^"#]*)/g))]
  check(path, 'internal links lead somewhere', links.every((l) => existsSync(join(out, l))), links)
  if (live) check(path, 'no localhost left', !html.includes('localhost'))
}
check('sitemap', 'lists real pages on this address', listed.length > 0 && listed.every((u) => u.startsWith(base) && files.includes(`${u.slice(base.length + 1)}index.html`)), listed)
check('sitemap', 'images exist', all(sitemap, /<image:loc>(.*?)</g).every((u) => existsSync(join(out, u.slice(base.length)))))
check('robots', 'allows crawling', /Allow: \//.test(robots) && !/Disallow/.test(robots))
console.log(failed ? `${failed} failed` : 'All SEO checks passed')
process.exit(failed ? 1 : 0)
