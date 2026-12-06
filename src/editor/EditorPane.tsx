import { tr, useLanguage } from '../i18n'
import { useEffect, useRef } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import type { Editor } from '@tiptap/core'
import type { Note, Preferences } from '../core/types'
import { editorExtensions } from './extensions'
import { MentionMenu } from './MentionMenu'
import type { RegisteredDocument } from '../core/types'
import { SlashMenu } from './SlashMenu'
import { TableControls } from './TableControls'
import { Caret } from './Caret'
import { LinkPreview } from './LinkPreview'
import { useEditorZoom } from './useEditorZoom'
import type { SlashRange } from './slash'

interface Props {
  documents: RegisteredDocument[]
  onOpenDocument: (path: string) => void
  note: Note
  active: boolean
  preferences: Preferences
  onReady: (id: string, editor: Editor | null) => void
  onChange: (id: string) => void
  onTyping: () => void
  onImages: (files: File[], editor: Editor) => void
  onChooseImage: (editor: Editor, range: SlashRange) => void
  onInsertLink: (editor: Editor, range: SlashRange) => void
  onStats: (text: string) => void
  onSelection: (rect: DOMRect | null) => void
  onNotice: (message: string) => void
  onZoom: (zoom: number) => void
}

export function EditorPane(props: Props) {
  const language = useLanguage()
  const scroll = useRef<HTMLDivElement>(null)
  const current = useRef(props)
  current.current = props
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const editor = useEditor({
    extensions: editorExtensions(),
    content: props.note.content,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-label': 'Área de escrita',
        'aria-multiline': 'true',
        lang: props.preferences.language,
      },
      handleDOMEvents: {
        click: (_view, event) => {
          const node = (event.target as Element).closest?.('[data-document-path]')
          if (!node) return false
          event.preventDefault()
          current.current.onOpenDocument(node.getAttribute('data-document-path')!)
          return true
        },
        keydown: (_view, event) => {
          if (event.key !== 'Enter') return false
          const path = (event.target as Element)
            .closest?.('[data-document-path]')
            ?.getAttribute('data-document-path')
          if (!path) return false
          event.preventDefault()
          current.current.onOpenDocument(path)
          return true
        },
        beforeinput: () => {
          current.current.onTyping()
          return false
        },
        compositionstart: () => {
          current.current.onTyping()
          return false
        },
      },
      handlePaste: (view, event) => {
        const files = [...(event.clipboardData?.files ?? [])].filter((file) =>
          file.type.startsWith('image/'),
        )
        if (!files.length) return false
        event.preventDefault()
        if (current.current.active && view.editable)
          current.current.onImages(files, currentEditor()!)
        return true
      },
      handleDrop: (_view, event) => {
        const files = [...(event.dataTransfer?.files ?? [])].filter((file) =>
          file.type.startsWith('image/'),
        )
        if (!files.length) return false
        event.preventDefault()
        const target = currentEditor()!
        const position = target.view.posAtCoords({ left: event.clientX, top: event.clientY })
        if (position) target.commands.setTextSelection(position.pos)
        current.current.onImages(files, target)
        return true
      },
    },
    onUpdate: ({ editor: updated }) => {
      current.current.onChange(current.current.note.id)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => current.current.onStats(updated.getText()), 180)
    },
    onSelectionUpdate: ({ editor: updated }) => {
      const selection = window.getSelection()
      current.current.onSelection(
        !updated.state.selection.empty && selection?.rangeCount
          ? selection.getRangeAt(0).getBoundingClientRect()
          : null,
      )
    },
  })
  const editorRef = useRef<Editor | null>(null)
  editorRef.current = editor
  useEditorZoom(scroll, editor, props.active, props.preferences.zoom, props.onZoom)
  function currentEditor() {
    return editorRef.current
  }
  useEffect(() => {
    if (!editor) return
    props.onReady(props.note.id, editor)
    return () => {
      props.onReady(props.note.id, null)
      if (timer.current) clearTimeout(timer.current)
    }
  }, [editor, props.note.id, props.onReady])
  useEffect(() => {
    if (props.active && editor) {
      requestAnimationFrame(() => editor.commands.focus())
      props.onStats(editor.getText())
    }
  }, [props.active, editor]) // O conteúdo e o histórico continuam vivos ao trocar de aba.
  useEffect(() => {
    editor?.view.dom.setAttribute('spellcheck', String(props.preferences.spellcheck))
  }, [editor, props.preferences.spellcheck])
  useEffect(() => {
    if (!editor) return
    editor.view.dom.setAttribute('lang', language)
    editor.view.dom.setAttribute('aria-label', tr('Área de escrita'))
    editor.view.dispatch(
      editor.state.tr.setMeta('language', language).setMeta('addToHistory', false),
    )
  }, [editor, language])
  return (
    <div
      ref={scroll}
      className={`editor-scroll ${props.active ? '' : 'inactive'}`}
      data-cursor={props.preferences.cursor}
    >
      <div className="writing-paper">
        <EditorContent editor={editor} />
      </div>
      {editor && props.active && (
        <SlashMenu
          editor={editor}
          onImage={(range) => props.onChooseImage(editor, range)}
          onLink={(range) => props.onInsertLink(editor, range)}
        />
      )}
      {editor && props.active && (
        <MentionMenu
          editor={editor}
          documents={props.documents}
          projectId={props.note.projectId}
          currentPath={props.note.path}
        />
      )}
      {editor && props.active && (
        <Caret editor={editor} enabled={props.preferences.cursor === 'block'} />
      )}
      {editor && props.active && <TableControls editor={editor} />}
      {editor && props.active && <LinkPreview editor={editor} onNotice={props.onNotice} />}
    </div>
  )
}
