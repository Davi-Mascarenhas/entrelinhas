import { describe, expect, it } from 'vitest'
import { version } from '../../package.json'
import { defaultPreferences, readPreferences } from './preferences'
import {
  compareReleaseVersions,
  createNewsDemo,
  releaseCatalog,
  previewCatalog,
  releaseNewsFor,
  shouldShowReleaseNews,
} from './releaseNews'

describe('novidades acumuladas por versão', () => {
  it('inclui as versões puladas em ordem e exclui as já vistas e futuras', () => {
    expect(releaseNewsFor('2.4.5', '2.4.3').map((page) => page.release)).toEqual([
      '2.4.4',
      '2.4.4',
      '2.4.4',
      '2.4.5',
    ])
    expect(releaseNewsFor('2.4.5', '2.4.4').map((page) => page.action)).toEqual(['about'])
    expect(releaseNewsFor('2.4.4', '2.4.3')).toHaveLength(3)
    expect(releaseNewsFor('2.4.5', '2.4.5')).toEqual([])
    expect(releaseNewsFor('2.4.5', '2.4.6')).toEqual([])
  })
  it('migra sem histórico e reabre apenas a última versão manualmente', () => {
    expect(releaseNewsFor('2.4.5')).toHaveLength(4)
    expect(releaseNewsFor('2.4.5', '', true).map((page) => page.release)).toEqual(['2.4.5'])
    if (!version.includes('-')) {
      expect(releaseCatalog.some((release) => release.version === version)).toBe(true)
    }
    expect(
      (version.includes('-') ? previewCatalog : releaseCatalog).some(
        (release) => release.version === version,
      ),
    ).toBe(true)
  })
  it('não repete na mesma versão, nem após instalar do zero ou fazer downgrade', () => {
    const existing = { ...defaultPreferences, onboardingCompleted: true }
    expect(shouldShowReleaseNews(existing, '2.4.5')).toBe(true)
    expect(shouldShowReleaseNews({ ...existing, lastSeenRelease: '2.4.5' }, '2.4.5')).toBe(false)
    expect(shouldShowReleaseNews(defaultPreferences, '2.4.5')).toBe(false)
    expect(shouldShowReleaseNews({ ...existing, lastSeenRelease: '2.4.6' }, '2.4.5')).toBe(false)
  })
  it('distingue RC, beta e estável, incluindo índices numéricos', () => {
    expect(compareReleaseVersions('2.4.5', '2.4.5-rc.1')).toBe(1)
    expect(compareReleaseVersions('2.4.5-rc.10', '2.4.5-rc.2')).toBe(1)
    expect(compareReleaseVersions('2.4.5-beta.1', '2.4.5-rc.1')).toBe(-1)
    expect(compareReleaseVersions('2.4.5+build.1', '2.4.5')).toBe(0)
    expect(releaseNewsFor('2.4.6-rc.3', '2.4.6-rc.2').at(-1)?.release).toBe('2.4.6-rc.3')
    expect(releaseNewsFor('2.4.6', '2.4.6-rc.3')).toHaveLength(3)
    expect(releaseNewsFor('2.4.5-rc.1', '2.4.5-rc.1')).toHaveLength(0)
  })
  it('persiste o marco sem perder preferências anteriores e rejeita valores inválidos', () => {
    expect(
      readPreferences({ theme: 'sepia', fontSize: 23, lastSeenRelease: '2.4.5-rc.1' }),
    ).toMatchObject({ theme: 'sepia', fontSize: 23, lastSeenRelease: '2.4.5-rc.1' })
    expect(readPreferences({ lastSeenRelease: 245 }).lastSeenRelease).toBe('')
    expect(readPreferences({ lastSeenRelease: '<bad>' }).lastSeenRelease).toBe('')
  })
  it('cria demonstrações independentes e sem caminho em disco', () => {
    const table = createNewsDemo('table'),
      zen = createNewsDemo('zen')
    expect(table.id).not.toBe(zen.id)
    expect(table.path).toBeNull()
    expect(table.projectId).toBeNull()
    expect(table.dirty).toBe(true)
    expect(table.content.content?.[0].type).toBe('table')
    expect(zen.content.content?.[0].type).toBe('paragraph')
    table.content.content!.push({ type: 'paragraph' })
    expect(createNewsDemo('table').content.content).toHaveLength(2)
  })
})

it('separa cada RC da estável e preserva notas exatas das prévias', () => {
  expect(releaseNewsFor('2.4.6-rc.3', '2.4.6-rc.2').map((p) => p.release)).toEqual([
    '2.4.6-rc.3',
    '2.4.6-rc.3',
  ])
  expect(releaseNewsFor('2.4.6-rc.3', '', true)).toHaveLength(2)
  expect(releaseNewsFor('2.4.6-rc.1', '', true)[0].title).toBe(
    'Seis atmosferas para suas palavras.',
  )
  expect(releaseNewsFor('2.4.6-rc.2', '', true)[0].title).toBe('Seis atmosferas, com mais cor.')
  const stable = releaseNewsFor('2.4.6', '2.4.6-rc.3')
  expect(stable).toHaveLength(3)
  expect(stable[0].description).not.toContain('prévia')
  expect(stable[0].release).toBe('2.4.6')
  expect(releaseNewsFor('2.4.6-rc.3', '2.4.5').every((p) => p.release.includes('-rc.'))).toBe(true)
})

it('apresenta a síntese estável desde 2.4.5 ou qualquer RC, sem textos de prévia', () => {
  for (const since of ['2.4.5', '2.4.6-rc.1', '2.4.6-rc.2', '2.4.6-rc.3']) {
    const pages = releaseNewsFor('2.4.6', since)
    expect(pages).toHaveLength(3)
    expect(pages.every((p) => p.release === '2.4.6')).toBe(true)
    expect(pages.map((p) => p.description).join(' ')).not.toMatch(/prévia|\bRC\b|beta/)
    expect(pages.every((p) => p.image?.includes('/news/stable-2.4.6-'))).toBe(true)
  }
  expect(releaseNewsFor('2.4.6', '', true)).toHaveLength(3)
})

it('mostra a nova identidade em todas as plataformas e o À Margem exclusivamente no Linux', () => {
  const preview = '2.4.11-rc.1'
  const pages = releaseNewsFor(preview, '2.4.10', false, 'linux')
  expect(pages.map((p) => p.title)).toEqual([
    'Uma nova identidade para suas palavras.',
    'Ideias também na área de trabalho.',
  ])
  for (const platform of ['windows', '', 'macos']) {
    expect(releaseNewsFor(preview, '2.4.10', false, platform)).toHaveLength(1)
    expect(releaseNewsFor(preview, '', true, platform).map((p) => p.title)).toEqual([
      'Uma nova identidade para suas palavras.',
    ])
  }
  expect(releaseNewsFor(preview, '', true, 'linux')).toEqual(pages)
  expect(
    shouldShowReleaseNews(
      { ...defaultPreferences, onboardingCompleted: true, lastSeenRelease: '2.4.10' },
      preview,
      'linux',
    ),
  ).toBe(true)
  expect(
    shouldShowReleaseNews(
      { ...defaultPreferences, onboardingCompleted: true, lastSeenRelease: preview },
      preview,
      'linux',
    ),
  ).toBe(false)
  const stable = releaseNewsFor('2.4.11', preview, false, 'linux')
  expect(stable).toHaveLength(2)
  expect(stable.every((page) => page.release === '2.4.11')).toBe(true)
  expect(stable.map((page) => page.description).join(' ')).not.toMatch(/prévia|\bRC\b|beta/)
  expect(releaseNewsFor('2.4.11', preview, false, 'windows')).toHaveLength(1)
})
it('separa a integração Linux da animação comum na 2.4.12-rc.1', () => {
  expect(releaseNewsFor('2.4.12-rc.1', '', true, 'linux')).toHaveLength(2)
  expect(releaseNewsFor('2.4.12-rc.1', '', true, 'windows')).toHaveLength(1)
  expect(releaseNewsFor('2.4.12-rc.1', '', true, 'windows')[0].title).toBe(
    'Navegação que acompanha seu ritmo.',
  )
})
