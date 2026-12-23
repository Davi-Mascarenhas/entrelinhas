import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { backend } from '../native/api'
import { setLanguage } from '../i18n'
import { CompanionApp } from './CompanionApp'

beforeEach(() => {
  vi.spyOn(backend, 'openLink').mockResolvedValue()
})

afterEach(() => {
  cleanup()
  setLanguage('pt-BR')
  vi.restoreAllMocks()
})

it('exibe a sugestão no Linux e só abre o GitHub após o clique', async () => {
  render(<CompanionApp platform="linux" />)
  expect(screen.getByText('Quer fixar notas na área de trabalho?')).toBeInTheDocument()
  expect(backend.openLink).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Conhecer o À Margem' }))
  await waitFor(() => expect(backend.openLink).toHaveBeenCalledOnce())
  expect(backend.openLink).toHaveBeenCalledWith('https://github.com/Davi-Mascarenhas/a-margem')
  await waitFor(() => expect(screen.getByRole('button')).toBeEnabled())
})

it.each(['windows', 'macos', 'unknown', ''])('não exibe a sugestão em %s', (platform) => {
  const { container } = render(<CompanionApp platform={platform} />)
  expect(container).toBeEmptyDOMElement()
  expect(backend.openLink).not.toHaveBeenCalled()
})

it('informa falhas e permite tentar novamente', async () => {
  vi.mocked(backend.openLink).mockRejectedValueOnce({
    message: 'Não foi possível abrir o link no navegador padrão.',
  })
  render(<CompanionApp platform="linux" />)
  fireEvent.click(screen.getByRole('button'))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Não foi possível abrir o link no navegador padrão.',
  )
  fireEvent.click(screen.getByRole('button'))
  await waitFor(() => expect(screen.getByRole('button')).toBeEnabled())
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(backend.openLink).toHaveBeenCalledTimes(2)
})

it('usa o idioma da interface sem alterar o nome do aplicativo', () => {
  setLanguage('en')
  render(<CompanionApp platform="linux" />)
  expect(screen.getByText('Want to pin notes to your desktop?')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Explore À Margem' })).toBeInTheDocument()
})
