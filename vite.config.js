import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** `npm run dev` gets the same titles and tags as the build, which adds them in prerender.mjs. */
const devSeo = {
  name: 'dev-seo',
  apply: 'serve',
  async transformIndexHtml(html, ctx) {
    if (!ctx.server) return html
    const seo = await ctx.server.ssrLoadModule('/src/data/seo.js')
    const page = seo.pageFor(new URL(ctx.originalUrl ?? '/', seo.SITE_URL).pathname)
    return html.replace('<!--seo-->', () => seo.headFor(page))
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devSeo],
  build: { manifest: true, target: 'es2022' },
})
