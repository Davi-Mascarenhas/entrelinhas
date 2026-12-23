import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { defaultPreferences } from '../core/preferences'
import { backend } from '../native/api'
import { Settings } from './Settings'

const props = {
  preferences: defaultPreferences,
  onChange: vi.fn(),
  onClose: vi.fn(),
  onWhatsNew: vi.fn(),
  updates: {
    phase: 'idle' as const,
    info: null,
    message: '',
    progress: null,
    requesting: false,
    check: vi.fn(),
    apply: vi.fn(),
    waitForStable: vi.fn(),
  },
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('mantém a recomendação discreta, somente em Sobre no Linux', () => {
  vi.spyOn(backend, 'openLink').mockResolvedValue()
  render(<Settings {...props} platform="linux" />)
  expect(screen.queryByRole('region', { name: 'À Margem' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Sobre' }))
  expect(screen.getByRole('region', { name: 'À Margem' })).toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Atualizações' })).toBeInTheDocument()
  expect(backend.openLink).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Aparência' }))
  expect(screen.queryByRole('region', { name: 'À Margem' })).not.toBeInTheDocument()
})

it.each(['windows', ''])('mantém Sobre sem divulgação na plataforma %s', (platform) => {
  render(<Settings {...props} platform={platform} initialSection="about" />)
  expect(screen.queryByRole('region', { name: 'À Margem' })).not.toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'Atualizações' })).toBeInTheDocument()
})
