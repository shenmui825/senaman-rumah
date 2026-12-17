import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource-variable/inter'
import './styles/index.css'
import './lib/sound' // listens for the first tap, which lets sound play
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'

// All data lives on the device, so ask the browser not to clear it when space runs low.
navigator.storage?.persist?.().catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
