# C2 Create & Craft

Website for C2 Create & Craft: 45 paint-your-own moulds, a scroll adventure, an online
painting table and a kit that is ordered through WhatsApp.

## Run it

```bash
npm install
npm run dev        # development
npm run build      # production files in dist/
npm run preview    # serve the production build
npm run check:seo  # titles, tags, sitemap and structured data in dist/
npm run check      # interaction tests (keep `npm run preview` running on port 4173)
```

## Where things are

- `src/data/moulds.js`: names, categories, colours and playful lines
- `src/data/brand.js`: phone, WhatsApp and Instagram details
- `src/sections/`: one file per page section; `adventure/scenes.js` holds the scroll choreography
- `src/lib/paint.js`: the white-cast-to-painted reveal used everywhere
- `src/hooks/usePaintCanvas.js`: the canvas behind the Paint Studio
- `src/data/looks.js`: hero colour looks and the eight paint jars
- `src/sections/Showcase.jsx`: the centre-focused slider; edit `PICKS` to change its moulds
- `scripts/extract_assets.py`: cuts all artwork out of `mould.png`, `mould-white.png` and `card.png`

## Changing the artwork

Replace `mould.png` or `card.png` with a larger export of the same layout, then:

```bash
pip install pillow numpy scipy "rembg[cpu]"
npm run assets                                  # everything
python scripts/extract_assets.py rocket brand   # only some items
python scripts/extract_assets.py studio rocket  # unpainted Paint Studio casts
```

Look at `scripts/contact-sheet.png` and `contact-sheet-white.png` afterwards to check every cutout.

## Setting the domain (one step)

1. In `.env`, change `VITE_SITE_URL` to the real address, with `https://` and no slash at the end:

   ```
   VITE_SITE_URL=https://your-domain
   ```

2. Run `npm run build` and upload `dist/`.

Canonical links, Open Graph tags, structured data, `sitemap.xml` and `robots.txt` all follow
from that one value. If your host has its own environment settings, set `VITE_SITE_URL` there
instead; it wins over `.env`.

While the address is not a real `https://` domain, every page is marked `noindex` and the build
prints "Set VITE_SITE_URL before going live". The `noindex` goes away by itself afterwards,
except on pages marked `thin: true`.

## SEO

- `src/data/seo.js`: title, description and structured data for every page
- `src/data/content.js`: words, titles and links for the mould groups, return gifts and painting guide
- `src/data/ideas.js`: the painting idea shown for each mould
- `src/data/faq.js`: the questions on `/faq/`, also used for its structured data
- `scripts/prerender.mjs`: writes each page as finished HTML, plus the sitemap and robots.txt
- `npm run check:seo`: checks the built pages in `dist/`

`python scripts/extract_assets.py og` rebuilds the share pictures in `public/og/`.

`/unicorn-dinosaur-moulds/` is kept out of search because it has only two moulds. Remove `thin: true`
from its group in `content.js` once there are more.

When choosing hosting, let it serve `404.html` for unknown addresses. Do not redirect every
address to `index.html`; each page has its own file.

To add a page: create its component in `src/`, add it to both lists in `src/pages.js`, and add an
entry to `PAGES` in `src/data/seo.js`. Update that entry's `updated` date when its content changes.


 Kalakaram, ChocoCraft, MomJunction return gifts, Lattooland, Crossword, BigBasket, eHow painting tips, MomJunction plaster crafts