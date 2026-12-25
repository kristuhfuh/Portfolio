import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { initCMS } from './lib/cms.js'
import '@fontsource/geist-sans/latin-300.css'
import '@fontsource/geist-sans/latin-400.css'
import '@fontsource/geist-sans/latin-500.css'
import '@fontsource/geist-sans/latin-600.css'
import '@fontsource-variable/syne'
import './index.css'

const root = ReactDOM.createRoot(document.getElementById('root'))

const app = () => (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

// Returning visitors render straight away from the cached content, then pick up
// any newer content once Supabase answers. First-time visitors wait for it.
let hasCache = false
try { hasCache = Boolean(localStorage.getItem('cms_projects')) } catch { /* storage unavailable */ }
if (hasCache) root.render(app())
// A fresh element forces the tree to re-read the refreshed cache.
initCMS().then(() => root.render(app()))
