import { describe, expect, it } from 'vitest'
import { forNote, noteLength, NOTE_LIMIT, validAppearance } from './companion'

describe('nota do À Margem', () => {
  it('conta pontos de código após a mesma normalização dos dois aplicativos', () => {
    expect(noteLength('é'.repeat(NOTE_LIMIT))).toBe(NOTE_LIMIT)
    expect(noteLength('é'.repeat(NOTE_LIMIT + 1))).toBe(NOTE_LIMIT + 1)
    expect(noteLength('😀')).toBe(1)
    expect(noteLength('e\u0301')).toBe(2)
    expect(noteLength('\n\r\na\r\n')).toBe(1)
    expect(noteLength(' a ')).toBe(3)
    expect(forNote('\0\r\na\r\nb\r')).toBe('a\nb')
  })
  it('ignora só campos inválidos da aparência', () => {
    expect(
      validAppearance({ theme: 'sepia', fontFamily: 'bad', fontSize: 200, cursor: 'hidden' }),
    ).toEqual({ theme: 'sepia', fontSize: 40, cursor: 'hidden' })
  })
})
