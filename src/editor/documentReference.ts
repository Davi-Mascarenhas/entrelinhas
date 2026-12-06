import { Node, mergeAttributes } from '@tiptap/core'
import type { RegisteredDocument } from '../core/types'

export function referenceCandidates(
  documents: RegisteredDocument[],
  projectId: string | null,
  currentPath: string | null,
  query: string,
) {
  const normalize = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase()
  const needle = normalize(query)
  return documents
    .filter((doc) => doc.path !== currentPath && normalize(doc.title).includes(needle))
    .sort(
      (a, b) =>
        Number(b.projectId === projectId && !!projectId) -
          Number(a.projectId === projectId && !!projectId) || b.updatedAt - a.updatedAt,
    )
}

export const DocumentReference = Node.create({
  name: 'documentReference',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return {
      path: { default: '', parseHTML: (el) => el.getAttribute('data-document-path') },
      label: { default: '', parseHTML: (el) => el.textContent?.replace(/^@/, '') },
    }
  },
  parseHTML() {
    return [{ tag: 'span[data-document-path]' }]
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-document-path': node.attrs.path,
        class: 'document-reference',
        role: 'link',
        tabindex: '0',
        title: node.attrs.path,
      }),
      `@${node.attrs.label}`,
    ]
  },
  renderText({ node }) {
    return `@${node.attrs.label}`
  },
})
