import { Extension, isNodeEmpty } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { tr } from '../i18n'

// Usa o documento da transação atual. O cache do placeholder genérico pode
// observar editor.isEmpty da transação anterior ao apagar o último caractere.
export const WritingPlaceholder = Extension.create({
  name: 'writingPlaceholder',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('writingPlaceholder'),
        props: {
          decorations(state) {
            if (!isNodeEmpty(state.doc)) return DecorationSet.empty
            let first: Decoration | undefined
            state.doc.descendants((node, pos) => {
              if (first) return false
              if (node.isTextblock) {
                first = Decoration.node(pos, pos + node.nodeSize, {
                  class: 'writing-placeholder',
                  'data-writing-placeholder': tr('Comece a escrever…'),
                })
                return false
              }
            })
            return DecorationSet.create(state.doc, first ? [first] : [])
          },
        },
      }),
    ]
  },
})
