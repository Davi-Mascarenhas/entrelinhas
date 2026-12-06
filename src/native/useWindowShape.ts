import { useEffect } from 'react'
import { isTauri } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'

// Curvas contínuas com tangência plana, em vez de arcos de círculo.
export function windowOutline(width: number, height: number, square: boolean) {
  if (square) return 'none'
  const r = Math.min(22, width / 2, height / 2)
  return `path('M ${r} 0 H ${width - r} C ${width} 0 ${width} 0 ${width} ${r} V ${height - r} C ${width} ${height} ${width} ${height} ${width - r} ${height} H ${r} C 0 ${height} 0 ${height} 0 ${height - r} V ${r} C 0 0 0 0 ${r} 0 Z')`
}

export function useWindowShape() {
  useEffect(() => {
    if (!isTauri()) return
    const root = document.documentElement
    const native = getCurrentWindow()
    let disposed = false
    let revision = 0
    const update = async () => {
      const current = ++revision
      try {
        const [maximized, fullscreen] = await Promise.all([
          native.isMaximized(),
          native.isFullscreen(),
        ])
        if (disposed || current !== revision) return
        root.dataset.windowShape = maximized || fullscreen ? 'square' : 'rounded'
        document.body.style.clipPath = windowOutline(
          innerWidth,
          innerHeight,
          maximized || fullscreen,
        )
      } catch (error) {
        console.error('Não foi possível atualizar o contorno da janela', error)
      }
    }
    const listener = native.onResized(update)
    window.addEventListener('resize', update)
    void update()
    return () => {
      disposed = true
      void listener.then((unlisten) => unlisten())
      window.removeEventListener('resize', update)
      delete root.dataset.windowShape
      document.body.style.removeProperty('clip-path')
    }
  }, [])
}
