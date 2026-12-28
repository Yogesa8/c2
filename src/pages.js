/** Page components by the `view` set in data/seo.js. Each one is its own download. */
export const LOADERS = {
  home: () => import('./App.jsx'),
  hub: () => import('./HubPage.jsx'),
  group: () => import('./GroupPage.jsx'),
  gifts: () => import('./GiftsPage.jsx'),
  guide: () => import('./GuidePage.jsx'),
  faq: () => import('./FaqPage.jsx'),
  missing: () => import('./NotFoundPage.jsx'),
}
/** The same files by name, so the build can preload the right scripts for each page. */
export const SOURCES = {
  home: 'src/App.jsx', hub: 'src/HubPage.jsx', group: 'src/GroupPage.jsx', gifts: 'src/GiftsPage.jsx',
  guide: 'src/GuidePage.jsx', faq: 'src/FaqPage.jsx', missing: 'src/NotFoundPage.jsx',
}
