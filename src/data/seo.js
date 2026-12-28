import { BRAND } from './brand'
import { FAQ_PAGE, GIFTS, GROUPS, GUIDE, HUB } from './content'
import { FAQ } from './faq'
import { MOULD_BY_ID, MOULDS } from './moulds'

/** The only place that reads the site address. It comes from VITE_SITE_URL in .env. */
function readSiteUrl() {
  const raw = import.meta.env.VITE_SITE_URL
  let url
  try {
    url = new URL(raw)
  } catch {
    throw new Error(`VITE_SITE_URL must be a full address such as https://your-domain. Got: ${raw}`)
  }
  return url
}
const site = readSiteUrl()
export const SITE_URL = site.href.replace(/\/+$/, '')
/** Search engines are kept out until a real https address is set. */
export const IS_LIVE = site.protocol === 'https:' && !/localhost|^127\.|^\[::1\]/.test(site.hostname)

export const absolute = (path) => `${SITE_URL}${path}`

/** Pages with their own share picture in public/og/ (python scripts/extract_assets.py og). */
const OWN_OG = new Set(['animals', 'vehicles', 'space', 'fruits', 'fantasy', 'gifts', 'guide'])

const ORG_ID = absolute('/#organization')
const SITE_ID = absolute('/#website')
const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: BRAND.name,
  slogan: BRAND.tagline,
  url: absolute('/'),
  logo: absolute('/brand/logo.webp'),
  telephone: BRAND.phone,
  sameAs: [BRAND.instagram],
  contactPoint: { '@type': 'ContactPoint', telephone: BRAND.phone, contactType: 'customer service' },
}
const website = { '@type': 'WebSite', '@id': SITE_ID, name: BRAND.name, url: absolute('/'), inLanguage: 'en-IN', publisher: { '@id': ORG_ID } }
const webPage = (page, type = 'WebPage') => ({
  '@type': type,
  '@id': absolute(`${page.path}#webpage`),
  url: absolute(page.path),
  name: page.title,
  description: page.description,
  inLanguage: 'en-IN',
  isPartOf: { '@id': SITE_ID },
})

const crumbs = (...trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ label: 'Home', path: '/' }, ...trail].map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.label, item: absolute(t.path) })),
})
// No Product markup: that needs a price, offer or review, and none are published
const mouldList = (moulds, name) => ({
  '@type': 'ItemList',
  name,
  numberOfItems: moulds.length,
  itemListElement: moulds.map((m, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: { '@type': 'Thing', name: `${m.name} mould`, description: m.line, image: absolute(m.image) },
  })),
})
const pick = (ids) => ids.map((id) => MOULD_BY_ID[id])
const images = (moulds) => moulds.map((m) => m.image)
const WRITTEN = '2026-12-28'

/**
 * One entry per page. `view` picks the component in src/pages.js. Set `thin: true` to keep a
 * page out of search and the sitemap even after the site is live. Paths end in a slash,
 * matching the folders in dist/.
 */
export const PAGES = [
  {
    key: 'home',
    view: 'home',
    path: '/',
    title: 'DIY Painting Moulds for Kids | C2 Create & Craft',
    description: 'Paint-your-own moulds for kids: 45 rockets, animals, cars, fruits and more. Try painting online, build your kit and order on WhatsApp.',
    updated: WRITTEN,
    images: images(MOULDS),
    schema: (page) => [{ ...webPage(page), about: { '@id': ORG_ID } }, mouldList(MOULDS, 'Paint-your-own moulds')],
  },
  {
    ...HUB,
    view: 'hub',
    updated: WRITTEN,
    images: images(MOULDS),
    schema: (page) => [webPage(page, 'CollectionPage'), mouldList(MOULDS, HUB.h1), crumbs(HUB)],
  },
  ...GROUPS.map((g) => ({
    ...g,
    view: 'group',
    updated: WRITTEN,
    images: images(pick(g.ids)),
    schema: (page) => [webPage(page, 'CollectionPage'), mouldList(pick(g.ids), g.h1), crumbs(HUB, g)],
  })),
  {
    ...GIFTS,
    view: 'gifts',
    updated: WRITTEN,
    images: [],
    schema: (page) => [webPage(page), crumbs(GIFTS)],
  },
  {
    ...GUIDE,
    view: 'guide',
    updated: WRITTEN,
    images: [],
    schema: (page) => [
      webPage(page),
      {
        '@type': 'Article',
        headline: GUIDE.h1,
        description: page.description,
        image: absolute(ogImage(page)),
        datePublished: WRITTEN,
        dateModified: page.updated,
        author: { '@id': ORG_ID },
        publisher: { '@id': ORG_ID },
        mainEntityOfPage: { '@id': absolute(`${page.path}#webpage`) },
      },
      crumbs(GUIDE),
    ],
  },
  {
    ...FAQ_PAGE,
    view: 'faq',
    updated: WRITTEN,
    images: [],
    schema: (page) => [
      {
        ...webPage(page, 'FAQPage'),
        mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      crumbs(FAQ_PAGE),
    ],
  },
]

/** Written to dist/404.html, which hosts show for addresses that do not exist. */
export const NOT_FOUND = {
  key: 'missing',
  view: 'missing',
  path: null,
  thin: true,
  title: 'Page not found | C2 Create & Craft',
  description: 'This page does not exist. Go back to the C2 Create & Craft home page to see all 45 paint-your-own moulds for kids.',
  schema: () => [],
}

export function pageFor(pathname) {
  const path = `${pathname.replace(/(index\.html)?\/*$/, '')}/`
  return PAGES.find((p) => p.path === path) ?? NOT_FOUND
}

function ogImage(page) {
  return OWN_OG.has(page.key) ? `/og/${page.key}.jpg` : '/og-image.jpg'
}

export const isIndexed = (page) => IS_LIVE && !page.thin

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Everything a page needs inside <head>. Used by the dev server and by the build. */
export function headFor(page) {
  const url = page.path && absolute(page.path)
  const meta = (attr, name, content) => `<meta ${attr}="${name}" content="${esc(content)}" />`
  const graph = { '@context': 'https://schema.org', '@graph': [organization, website, ...page.schema(page)] }
  return [
    `<title>${esc(page.title)}</title>`,
    meta('name', 'description', page.description),
    meta('name', 'robots', isIndexed(page) ? 'index, follow, max-image-preview:large' : 'noindex, follow'),
    url && `<link rel="canonical" href="${esc(url)}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', BRAND.name),
    meta('property', 'og:locale', 'en_IN'),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    url && meta('property', 'og:url', url),
    meta('property', 'og:image', absolute(ogImage(page))),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', 'C2 Create & Craft logo with painted moulds'),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n    ')
}

export function sitemap() {
  // thin pages stay out; before launch the file still lists pages so it can be checked
  const urls = PAGES.filter((p) => !p.thin).map((p) => {
    const images = p.images.map((src) => `\n    <image:image><image:loc>${esc(absolute(src))}</image:loc></image:image>`).join('')
    return `  <url>\n    <loc>${esc(absolute(p.path))}</loc>\n    <lastmod>${p.updated}</lastmod>${images}\n  </url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`
}

/** Crawling stays allowed before launch too: a blocked crawler could never see the noindex. */
export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${absolute('/sitemap.xml')}\n`
