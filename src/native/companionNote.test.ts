import { expect, it } from 'vitest'
import { prepareCompanionNote } from './companionNote'

it('envia texto simples como txt e Markdown com imagem convertida em texto alternativo', () => {
  expect(
    prepareCompanionNote(
      { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Olá' }] }] },
      '<p>Olá</p>',
    ),
  ).toEqual({ text: 'Olá', format: 'txt', images: false })
  const rich = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'Título', marks: [{ type: 'bold' }] }] },
      { type: 'image', attrs: { alt: 'Foto' } },
    ],
  }
  const sent = prepareCompanionNote(
    rich,
    '<p><strong>Título</strong></p><img src="entrelinhas-asset:private" alt="Foto">',
  )
  expect(sent.format).toBe('md')
  expect(sent.images).toBe(true)
  expect(sent.text).toContain('**Título**')
  expect(sent.text).toContain('Foto')
  expect(sent.text).not.toContain('entrelinhas-asset:')
})
