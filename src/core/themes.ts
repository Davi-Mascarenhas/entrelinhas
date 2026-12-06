import type { Theme } from './types'

export const themeIds: readonly Theme[] = ['light', 'dark', 'sepia', 'carmine', 'pride', 'tide']

export function themeColorScheme(theme: Theme): 'light' | 'dark' {
  return theme === 'light' || theme === 'tide' ? 'light' : 'dark'
}
