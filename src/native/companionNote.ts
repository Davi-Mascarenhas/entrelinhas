import type { JSONContent } from '@tiptap/core'
import { hasFormatting, textFromDocument } from '../core/notes'
import { forNote } from '../core/companion'
import { serializeHtml } from '../editor/serialization'

export function prepareCompanionNote(json: JSONContent, html: string) {
  if (!hasFormatting(json))
    return { text: forNote(textFromDocument(json)), format: 'txt' as const, images: false }
  const container = document.createElement('div')
  container.innerHTML = html
  const images = container.querySelectorAll('img')
  const hadImages = images.length > 0
  for (const image of images)
    image.replaceWith(document.createTextNode(image.getAttribute('alt') ?? ''))
  return {
    text: forNote(serializeHtml(container.innerHTML).content),
    format: 'md' as const,
    images: hadImages,
  }
}
