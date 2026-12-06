import { describe, expect, it } from 'vitest'
import { readPreferences } from './preferences'
import { themeColorScheme } from './themes'

describe('temas e aparência nativa', () => {
  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
    ['sepia', 'dark'],
    ['carmine', 'dark'],
    ['pride', 'dark'],
    ['tide', 'light'],
  ] as const)('restaura %s e usa diálogos %s', (theme, scheme) => {
    const restored = readPreferences(JSON.parse(JSON.stringify({ theme, fontSize: 23 })))
    expect(restored).toMatchObject({
      theme,
      themeChosen: true,
      onboardingCompleted: true,
      fontSize: 23,
    })
    expect(themeColorScheme(restored.theme)).toBe(scheme)
  })
  it('descarta temas desconhecidos sem repetir a apresentação de instalações existentes', () => {
    expect(readPreferences({ theme: 'unknown', onboardingCompleted: true })).toMatchObject({
      theme: 'light',
      onboardingCompleted: true,
    })
  })
})
