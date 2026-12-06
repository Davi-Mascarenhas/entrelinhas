import { Editor } from '@tiptap/core'
import { editorExtensions } from './extensions'

it.each(['p', 'h1', 'h2'])(
  'restaura a mensagem no %s ao apagar de verdade, desfazer e refazer',
  (tag) => {
    const editor = new Editor({ extensions: editorExtensions(), content: `<${tag}></${tag}>` })
    const prompt = () => editor.view.dom.querySelector('.writing-placeholder')
    try {
      expect(prompt()).not.toBeNull()
      for (let cycle = 0; cycle < 3; cycle++) {
        editor.commands.insertContent('Escrever')
        expect(prompt()).toBeNull()
        editor.commands.selectAll()
        editor.commands.deleteSelection()
        expect(prompt()).not.toBeNull()
        expect(editor.getText()).toBe('')
        expect(editor.getHTML()).not.toContain('Comece')
      }
      editor.commands.insertContent('Outra ideia')
      editor.commands.undo()
      expect(prompt()).not.toBeNull()
      editor.commands.redo()
      expect(prompt()).toBeNull()
    } finally {
      editor.destroy()
    }
  },
)
it('não mostra a mensagem sobre imagens', () => {
  const editor = new Editor({
    extensions: editorExtensions(),
    content: '<img src="data:image/png;base64,AA==">',
  })
  expect(editor.view.dom.querySelector('.writing-placeholder')).toBeNull()
  editor.destroy()
})
