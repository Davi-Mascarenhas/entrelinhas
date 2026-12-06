import { Editor } from '@tiptap/core'
import { referenceCandidates } from './documentReference'
import { editorExtensions } from './extensions'
import { parseDocument, serializeHtml } from './serialization'
import { readPreferences } from '../core/preferences'
it('prioriza documentos do projeto e inclui recentes de fora dele, sem repetir o atual', () => {
  const docs = [
    { path: '/atual.md', title: 'Atual', projectId: 'p', updatedAt: 4 },
    { path: '/recente.md', title: 'Capítulo recente', projectId: null, updatedAt: 3 },
    { path: '/projeto.md', title: 'Capítulo projeto', projectId: 'p', updatedAt: 1 },
  ]
  expect(referenceCandidates(docs, 'p', '/atual.md', 'capitulo').map((d) => d.path)).toEqual([
    '/projeto.md',
    '/recente.md',
  ])
})
it('preserva citações em Markdown e texto simples, sem executar conteúdo do nome', () => {
  const editor = new Editor({ extensions: editorExtensions(false) })
  editor.commands.insertContent({
    type: 'documentReference',
    attrs: { path: '/tmp/Arquivo com espaço.md', label: '<script> & história' },
  })
  const saved = serializeHtml(editor.getHTML()).content
  const content = parseDocument(saved, 'md')
  expect(JSON.stringify(content)).toContain('/tmp/Arquivo com espaço.md')
  expect(JSON.stringify(content)).toContain('<script> & história')
  expect(editor.getText()).toContain('@<script> & história')
  editor.destroy()
})
it('migra e valida as três opções de controle de tamanho', () => {
  expect(readPreferences({}).fontSizeControl).toBe('number')
  for (const value of ['number', 'buttons', 'both'])
    expect(readPreferences({ fontSizeControl: value }).fontSizeControl).toBe(value)
  expect(readPreferences({ fontSizeControl: 'invalid' }).fontSizeControl).toBe('number')
})
