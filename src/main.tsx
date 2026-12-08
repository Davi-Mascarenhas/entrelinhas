import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import { isTauri } from '@tauri-apps/api/core'
import { protectDesktopSurface } from './native/desktopSurface'

if (isTauri()) protectDesktopSurface(document)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
