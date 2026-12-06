import { tr } from '../i18n'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import {
  Type,
  AArrowUp,
  AArrowDown,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  Quote,
  Code2,
  Link,
  ImagePlus,
  Minus,
  Highlighter,
  Table2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Redo2,
} from 'lucide-react'
import { ColorPicker } from './ColorPicker'
import { IconButton } from './ui'
import { Select } from './Select'
import type { Preferences } from '../core/types'
export function Formatting({
  editor,
  insertImage,
  insertLink,
  compact = false,
  fontSizeControl = 'number',
  defaultFontSize = 19,
}: {
  editor: Editor
  insertImage: () => void
  insertLink: () => void
  compact?: boolean
  fontSizeControl?: Preferences['fontSizeControl']
  defaultFontSize?: number
}) {
  const [, update] = useState(0)
  const bar = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const element = bar.current!
    const align = () => {
      const scrollbar = element.offsetHeight - element.clientHeight
      element.style.setProperty('--toolbar-scrollbar-half', `${scrollbar / 2}px`)
    }
    const observer = new ResizeObserver(align)
    observer.observe(element, { box: 'border-box' })
    align()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const refresh = () => update((value) => value + 1)
    editor.on('transaction', refresh)
    return () => {
      editor.off('transaction', refresh)
    }
  }, [editor])
  const size = parseFloat(editor.getAttributes('textStyle').fontSize) || defaultFontSize
  const [sizeInput, setSizeInput] = useState(String(size))
  useEffect(() => setSizeInput(String(size)), [size])
  const sizeTools = useRef<HTMLDivElement>(null)
  const sizeState = useRef({ size, editor })
  sizeState.current = { size, editor }
  const changeSize = (value: number) =>
    editor
      .chain()
      .focus()
      .setFontSize(`${Math.max(8, Math.min(96, Math.round(value)))}px`)
      .run()
  useEffect(() => {
    const element = sizeTools.current
    if (!element || fontSizeControl === 'buttons') return
    const wheel = (event: WheelEvent) => {
      if (!event.deltaY) return
      event.preventDefault()
      const { size, editor } = sizeState.current
      editor
        .chain()
        .focus()
        .setFontSize(`${Math.max(8, Math.min(96, size + (event.deltaY < 0 ? 1 : -1)))}px`)
        .run()
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [fontSizeControl, compact])
  const alignment = editor.isActive({ textAlign: 'center' })
    ? 'center'
    : editor.isActive({ textAlign: 'right' })
      ? 'right'
      : 'left'
  const AlignmentIcon =
    alignment === 'left' ? AlignLeft : alignment === 'center' ? AlignCenter : AlignRight
  const tools = [
    {
      label: tr('Negrito (Ctrl+B)'),
      icon: Bold,
      active: editor.isActive('bold'),
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: tr('Itálico (Ctrl+I)'),
      icon: Italic,
      active: editor.isActive('italic'),
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: tr('Sublinhado (Ctrl+U)'),
      icon: Underline,
      active: editor.isActive('underline'),
      run: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      label: tr('Tachado'),
      icon: Strikethrough,
      active: editor.isActive('strike'),
      run: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      label: tr('Destaque'),
      icon: Highlighter,
      active: editor.isActive('highlight'),
      run: () =>
        editor
          .chain()
          .focus()
          .toggleHighlight({
            color: '#d4b66a66',
          })
          .run(),
    },
  ]
  return (
    <div
      ref={bar}
      className={`formatting ${compact ? 'compact' : ''}`}
      role="toolbar"
      aria-label={tr('Formatação')}
      onMouseDown={(event) => {
        if (
          event.currentTarget.contains(event.target as Node) &&
          (event.target as HTMLElement).closest('button')
        )
          event.preventDefault()
      }}
    >
      <Select
        label={tr('Estilo do parágrafo')}
        icon={<Type size={16} />}
        value={
          editor.isActive('heading', {
            level: 1,
          })
            ? '1'
            : editor.isActive('heading', {
                  level: 2,
                })
              ? '2'
              : editor.isActive('heading', {
                    level: 3,
                  })
                ? '3'
                : 'p'
        }
        onChange={(value) => {
          const level = Number(value) as 1 | 2 | 3
          if (value === 'p') editor.chain().focus().setParagraph().run()
          else
            editor
              .chain()
              .focus()
              .toggleHeading({
                level,
              })
              .run()
        }}
        options={[
          {
            value: 'p',
            label: tr('Texto'),
          },
          {
            value: '1',
            label: tr('Título 1'),
          },
          {
            value: '2',
            label: tr('Título 2'),
          },
          {
            value: '3',
            label: tr('Título 3'),
          },
        ]}
      />
      <span className="tool-divider" />
      {tools.map((tool) => (
        <IconButton
          key={tool.label}
          label={tool.label}
          aria-pressed={tool.active}
          onClick={tool.run}
        >
          <tool.icon size={16} />
        </IconButton>
      ))}
      {!compact && (
        <>
          <ColorPicker
            label={tr('Cor do texto')}
            value={editor.getAttributes('textStyle').color || '#61755b'}
            textTool
            onChange={(color) => {
              editor.chain().setColor(color).run()
            }}
            onClear={() => {
              editor.chain().unsetColor().run()
            }}
            onDone={() => {
              editor.commands.focus()
            }}
          />
          <div className="font-size-tools" ref={sizeTools}>
            {fontSizeControl !== 'number' && (
              <IconButton
                label={tr('Diminuir tamanho do texto')}
                onClick={() => changeSize(size - 1)}
              >
                <AArrowDown size={16} />
              </IconButton>
            )}
            {fontSizeControl !== 'buttons' && (
              <input
                aria-label={tr('Tamanho do texto selecionado')}
                type="number"
                min={8}
                max={96}
                value={sizeInput}
                onChange={(event) => {
                  const value = event.target.value
                  setSizeInput(value)
                  const n = Number(value)
                  if (n >= 8 && n <= 96) editor.chain().setFontSize(`${n}px`).run()
                }}
                onBlur={() => setSizeInput(String(size))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    editor.commands.focus()
                  }
                }}
              />
            )}
            {fontSizeControl !== 'number' && (
              <IconButton
                label={tr('Aumentar tamanho do texto')}
                onClick={() => changeSize(size + 1)}
              >
                <AArrowUp size={16} />
              </IconButton>
            )}
            <IconButton
              label={tr('Restaurar tamanho do texto')}
              onClick={() => editor.chain().focus().unsetFontSize().run()}
            >
              <Type size={13} />
            </IconButton>
          </div>
          <span className="tool-divider" />
          <Select
            label={tr('Listas')}
            icon={<List size={16} />}
            value={
              editor.isActive('bulletList')
                ? 'bullet'
                : editor.isActive('orderedList')
                  ? 'number'
                  : editor.isActive('taskList')
                    ? 'tasks'
                    : ''
            }
            onChange={(value) => {
              if (value === 'bullet') editor.chain().focus().toggleBulletList().run()
              if (value === 'number') editor.chain().focus().toggleOrderedList().run()
              if (value === 'tasks') editor.chain().focus().toggleTaskList().run()
              if (!value) {
                if (editor.isActive('bulletList')) editor.chain().focus().toggleBulletList().run()
                else if (editor.isActive('orderedList'))
                  editor.chain().focus().toggleOrderedList().run()
                else if (editor.isActive('taskList')) editor.chain().focus().toggleTaskList().run()
              }
            }}
            options={[
              { value: '', label: tr('Texto') },
              { value: 'bullet', label: tr('Lista com marcadores') },
              { value: 'number', label: tr('Lista numerada') },
              { value: 'tasks', label: tr('Checklist') },
            ]}
          />
          <IconButton
            label={tr('Citação')}
            aria-pressed={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Quote size={16} />
          </IconButton>
          <IconButton
            label={tr('Bloco de código')}
            aria-pressed={editor.isActive('codeBlock')}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          >
            <Code2 size={16} />
          </IconButton>
          <IconButton
            label={`${tr('Alinhamento')}: ${tr(alignment === 'left' ? 'Alinhar à esquerda' : alignment === 'center' ? 'Centralizar' : 'Alinhar à direita')}`}
            onClick={() =>
              editor
                .chain()
                .focus()
                .setTextAlign(
                  alignment === 'left' ? 'center' : alignment === 'center' ? 'right' : 'left',
                )
                .run()
            }
          >
            <AlignmentIcon size={16} />
          </IconButton>
          <IconButton
            label={tr('Inserir separador')}
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
          >
            <Minus size={16} />
          </IconButton>
        </>
      )}
      <IconButton label={tr('Inserir link')} onClick={insertLink}>
        <Link size={16} />
      </IconButton>
      {!compact && (
        <>
          <IconButton label={tr('Inserir imagem')} onClick={insertImage}>
            <ImagePlus size={16} />
          </IconButton>
          <IconButton
            label={tr('Inserir tabela')}
            onClick={() =>
              editor
                .chain()
                .focus()
                .insertTable({
                  rows: 3,
                  cols: 3,
                  withHeaderRow: true,
                })
                .run()
            }
          >
            <Table2 size={16} />
          </IconButton>
          {editor.isActive('table') && (
            <Select
              label={tr('Editar tabela')}
              icon={<Table2 size={16} />}
              value=""
              onChange={(value) => {
                const commands = editor.chain().focus()
                if (value === 'row') commands.addRowAfter().run()
                if (value === 'column') commands.addColumnAfter().run()
                if (value === 'delete-row') commands.deleteRow().run()
                if (value === 'delete-column') commands.deleteColumn().run()
                if (value === 'delete') commands.deleteTable().run()
              }}
              options={[
                {
                  value: '',
                  label: tr('Tabela'),
                },
                {
                  value: 'row',
                  label: tr('Adicionar linha'),
                },
                {
                  value: 'column',
                  label: tr('Adicionar coluna'),
                },
                {
                  value: 'delete-row',
                  label: tr('Remover linha'),
                },
                {
                  value: 'delete-column',
                  label: tr('Remover coluna'),
                },
                {
                  value: 'delete',
                  label: tr('Remover tabela'),
                },
              ]}
            />
          )}
          <span className="tool-divider" />
          <IconButton
            label={tr('Desfazer (Ctrl+Z)')}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 size={16} />
          </IconButton>
          <IconButton
            label={tr('Refazer (Ctrl+Shift+Z)')}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 size={16} />
          </IconButton>
        </>
      )}
    </div>
  )
}
