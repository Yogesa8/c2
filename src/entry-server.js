import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { LOADERS } from './pages'

export { headFor, IS_LIVE, NOT_FOUND, PAGES, robots, SITE_URL, sitemap } from './data/seo'

export { SOURCES } from './pages'

export async function render(page) {
  const { default: Page } = await LOADERS[page.view]()
  return renderToString(createElement(Page, { page }))
}
