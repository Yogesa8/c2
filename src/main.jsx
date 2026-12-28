import '@fontsource/baloo-2/latin-700.css'
import '@fontsource/baloo-2/latin-800.css'
import '@fontsource/caveat-brush/latin-400.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-700.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Ready from './components/Ready'
import { pageFor } from './data/seo'
import './index.css'
import { LOADERS } from './pages'

const page = pageFor(window.location.pathname)
const { default: Page } = await LOADERS[page.view]()
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Ready>
      <Page page={page} />
    </Ready>
  </StrictMode>,
)
