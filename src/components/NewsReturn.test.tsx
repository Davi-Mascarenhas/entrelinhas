import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Modal } from './ui'
import { WhatsNew } from './WhatsNew'
import { releaseNewsFor } from '../core/releaseNews'
afterEach(cleanup)
it('substitui o X por Voltar e encaminha seta, Esc e clique fora', () => {
  const back = vi.fn()
  render(
    <Modal title="Configurações" onClose={back} returnToNews>
      <p>Aparência</p>
    </Modal>,
  )
  expect(screen.queryByRole('button', { name: 'Fechar painel' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Voltar às novidades' }))
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
  fireEvent.mouseDown(document.querySelector('.modal-backdrop')!)
  expect(back).toHaveBeenCalledTimes(3)
})
it('mantém a página exata quando a apresentação é suspensa nas configurações', () => {
  const props = {
    version: '2.4.6-rc.3',
    pages: releaseNewsFor('2.4.6-rc.3', '2.4.5'),
    onTry: vi.fn(),
    onClose: vi.fn(),
  }
  const view = render(<WhatsNew {...props} />)
  fireEvent.click(document.querySelector('[data-news-next]')!)
  fireEvent.click(document.querySelector('[data-news-next]')!)
  expect(screen.getByText('Etapa 3 de 4')).toBeInTheDocument()
  view.rerender(<WhatsNew {...props} suspended />)
  expect(screen.queryByRole('dialog')).toBeNull()
  view.rerender(<WhatsNew {...props} />)
  expect(screen.getByText('Etapa 3 de 4')).toBeInTheDocument()
  expect(screen.getByText('Experimente e volte às novidades.')).toBeInTheDocument()
})
