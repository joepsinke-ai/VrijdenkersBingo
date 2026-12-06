import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import '@fontsource-variable/source-serif-4/wght.css'
import '@fontsource-variable/source-serif-4/wght-italic.css'
import '@fontsource-variable/figtree'
import './index.css'
import App from './App.tsx'
import { WeergaveProvider } from './lib/weergave'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <WeergaveProvider>
        <App />
      </WeergaveProvider>
    </MotionConfig>
  </StrictMode>,
)
