import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

const root = createRoot(document.getElementById('root')!)
root.render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const base = new URL(import.meta.env.BASE_URL, window.location.origin)
    const swUrl = new URL('sw.js', base)
    navigator.serviceWorker.register(swUrl, { scope: base.pathname })
      .catch((e) => console.warn('SW registration failed', e))
  })
}
