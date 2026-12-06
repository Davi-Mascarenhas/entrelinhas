import { useEffect, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { EllipsisVertical } from 'lucide-react'
import { Select } from '../components/Select'
import { tr, useLanguage } from '../i18n'

export function TableControls({ editor }: { editor: Editor }) {
  useLanguage()
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null)
  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!editor.isActive('table')) return setPosition(null)
        const point = editor.view.domAtPos(editor.state.selection.from)
        const element = point.node instanceof Element ? point.node : point.node.parentElement
        const cell = element?.closest('td, th')
        const wrapper = cell?.closest('.tableWrapper')
        const viewport = editor.view.dom.closest('.editor-scroll')
        if (!cell || !wrapper || !viewport) return setPosition(null)
        const row = cell.getBoundingClientRect()
        const table = wrapper.getBoundingClientRect()
        const clip = viewport.getBoundingClientRect()
        const top = Math.max(row.top, table.top, clip.top)
        if (
          Math.min(row.bottom, table.bottom, clip.bottom) - top < 28 ||
          row.right <= Math.max(table.left, clip.left) ||
          row.left >= Math.min(table.right, clip.right)
        )
          return setPosition(null)
        setPosition({ left: Math.max(clip.left + 3, table.left - 30), top })
      })
    }
    editor.on('transaction', update)
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    observer.observe(editor.view.dom)
    update()
    return () => {
      cancelAnimationFrame(frame)
      editor.off('transaction', update)
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
      observer.disconnect()
    }
  }, [editor])
  if (!position) return null
  const actions = [
    ['addRowBefore', 'Adicionar linha acima'],
    ['addRowAfter', 'Adicionar linha abaixo'],
    ['addColumnBefore', 'Adicionar coluna à esquerda'],
    ['addColumnAfter', 'Adicionar coluna à direita'],
    ['toggleHeaderRow', 'Alternar cabeçalho da tabela'],
    ['deleteRow', 'Remover linha'],
    ['deleteColumn', 'Remover coluna'],
    ['deleteTable', 'Remover tabela'],
  ] as const
  return (
    <div className="table-controls" style={position}>
      <Select
        label={tr('Editar tabela')}
        value=""
        icon={<EllipsisVertical size={17} />}
        options={actions.map(([value, label]) => ({
          value,
          label: tr(label),
          disabled: !editor.can()[value](),
        }))}
        onChange={(value) => {
          const action = actions.find(([name]) => name === value)?.[0]
          if (action) editor.chain().focus()[action]().run()
        }}
      />
    </div>
  )
}
