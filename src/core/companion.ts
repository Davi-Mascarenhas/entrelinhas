import type { Preferences } from './types'

export const NOTE_LIMIT = 1200
export const forNote = (text: string) =>
  text
    .replace(/\0/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/^\n+|\n+$/g, '')
export const noteLength = (text: string) => [...forNote(text)].length

export type SharedAppearance = Pick<Preferences, 'theme' | 'fontFamily' | 'fontSize' | 'cursor'>
export const sharedFields = ['theme', 'fontFamily', 'fontSize', 'cursor'] as const
export function appearance(preferences: Preferences): SharedAppearance {
  return {
    theme: preferences.theme,
    fontFamily: preferences.fontFamily,
    fontSize: preferences.fontSize,
    cursor: preferences.cursor,
  }
}
export function validAppearance(value: unknown): Partial<SharedAppearance> {
  if (!value || typeof value !== 'object') return {}
  const input = value as Record<string, unknown>
  const output: Partial<SharedAppearance> = {}
  if (['light', 'dark', 'sepia', 'carmine', 'pride', 'tide'].includes(input.theme as string))
    output.theme = input.theme as SharedAppearance['theme']
  if (['serif', 'sans', 'mono'].includes(input.fontFamily as string))
    output.fontFamily = input.fontFamily as SharedAppearance['fontFamily']
  if (['block', 'thin', 'hidden'].includes(input.cursor as string))
    output.cursor = input.cursor as SharedAppearance['cursor']
  if (typeof input.fontSize === 'number' && input.fontSize >= 12 && input.fontSize <= 40)
    output.fontSize = Math.round(input.fontSize)
  return output
}
