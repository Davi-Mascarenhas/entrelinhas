const blockedReloads = new WeakSet<KeyboardEvent>()

export const blockedBrowserReload = (event: KeyboardEvent) => blockedReloads.has(event)

// A janela do editor não deve oferecer comandos do navegador que descartem o rascunho.
export function protectDesktopSurface(target: Document) {
  const context = (event: MouseEvent) => event.preventDefault()
  const keyboard = (event: KeyboardEvent) => {
    if (
      event.key === 'F5' ||
      (!event.altKey && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'r')
    ) {
      if (!event.defaultPrevented) blockedReloads.add(event)
      event.preventDefault()
    }
  }
  target.addEventListener('contextmenu', context)
  target.addEventListener('keydown', keyboard)
  return () => {
    target.removeEventListener('contextmenu', context)
    target.removeEventListener('keydown', keyboard)
  }
}
