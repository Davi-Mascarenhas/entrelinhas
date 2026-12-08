import { Editor } from '@tiptap/core'
import { editorExtensions } from '../editor/extensions'
import { blockedBrowserReload, protectDesktopSurface } from './desktopSurface'
it('bloqueia menu do navegador e recarga, inclusive a partir de campos editáveis', () => {
  const dispose = protectDesktopSurface(document)
  const input = document.createElement('input')
  document.body.append(input)
  const context = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
  input.dispatchEvent(context)
  expect(context.defaultPrevented).toBe(true)
  for (const options of [
    { key: 'F5' },
    { key: 'r', ctrlKey: true },
    { key: 'R', ctrlKey: true, shiftKey: true },
    { key: 'r', metaKey: true },
  ]) {
    const event = new KeyboardEvent('keydown', { ...options, bubbles: true, cancelable: true })
    input.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(blockedBrowserReload(event)).toBe(true)
  }
  const copy = new KeyboardEvent('keydown', {
    key: 'c',
    ctrlKey: true,
    bubbles: true,
    cancelable: true,
  })
  input.dispatchEvent(copy)
  expect(copy.defaultPrevented).toBe(false)
  const altGr = new KeyboardEvent('keydown', {
    key: 'r',
    ctrlKey: true,
    altKey: true,
    bubbles: true,
    cancelable: true,
  })
  input.dispatchEvent(altGr)
  expect(altGr.defaultPrevented).toBe(false)
  dispose()
  input.remove()
  const restored = new MouseEvent('contextmenu', { cancelable: true })
  document.dispatchEvent(restored)
  expect(restored.defaultPrevented).toBe(false)
})

it('preserva o atalho do editor para alinhar à direita antes de impedir a recarga do navegador', () => {
  const dispose = protectDesktopSurface(document)
  const editor = new Editor({ extensions: editorExtensions(false), content: '<p>Texto</p>' })
  document.body.append(editor.view.dom)
  editor.commands.setTextSelection({ from: 1, to: 6 })
  const event = new KeyboardEvent('keydown', {
    key: 'R',
    code: 'KeyR',
    keyCode: 82,
    ctrlKey: true,
    shiftKey: true,
    bubbles: true,
    cancelable: true,
  })
  editor.view.dom.dispatchEvent(event)
  expect(editor.isActive({ textAlign: 'right' })).toBe(true)
  expect(event.defaultPrevented).toBe(true)
  editor.destroy()
  dispose()
})
