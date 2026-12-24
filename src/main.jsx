import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { initCMS } from './lib/cms.js'
import '@fontsource/geist-sans/latin-300.css'
import '@fontsource/geist-sans/latin-400.css'
import '@fontsource/geist-sans/latin-500.css'
import '@fontsource/geist-sans/latin-600.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource-variable/syne'
import './index.css'
import './styles/workspace.css'
import './styles/case-canvas.css'
import './styles/canvas.css'

const root = ReactDOM.createRoot(document.getElementById('root'))

// Wait for Supabase data before first render so all browsers see the latest content
initCMS().then(() => {
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  )
})
