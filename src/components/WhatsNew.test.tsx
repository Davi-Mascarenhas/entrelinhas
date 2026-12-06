import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { WhatsNew } from './WhatsNew'
import { releaseNewsFor } from '../core/releaseNews'

afterEach(cleanup)
it('acumula páginas em ordem, informa a versão e executa uma ação em cada uma', () => {
  const onTry = vi.fn(),
    onClose = vi.fn()
  render(
    <WhatsNew
      version="2.4.5"
      pages={releaseNewsFor('2.4.5', '2.4.3')}
      onTry={onTry}
      onClose={onClose}
    />,
  )
  for (const [index, action] of ['window', 'table', 'zen', 'about'].entries()) {
    expect(screen.getByText(`Etapa ${index + 1} de 4`)).toBeInTheDocument()
    fireEvent.click(document.querySelector(`[data-news-action=${action}]`)!)
    expect(onTry).toHaveBeenLastCalledWith(action)
    if (index < 3) fireEvent.click(document.querySelector('[data-news-next]')!)
  }
  expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'Novidades da versão 2.4.5')
  expect(screen.queryByRole('note')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Começar a escrever' }))
  expect(onClose).toHaveBeenCalledOnce()
})
it('avisa sobre RC, permite voltar, ignorar e fechar com Esc', () => {
  const close = vi.fn()
  render(
    <WhatsNew
      version="2.4.5-rc.1"
      pages={releaseNewsFor('2.4.5-rc.1', '2.4.3')}
      onTry={vi.fn()}
      onClose={close}
    />,
  )
  expect(screen.getByRole('note')).toHaveTextContent('Bugs podem ser encontrados')
  fireEvent.click(document.querySelector('[data-news-next]')!)
  fireEvent.click(screen.getByRole('button', { name: 'Voltar' }))
  expect(screen.getByText('Etapa 1 de 4')).toBeInTheDocument()
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
  fireEvent.click(screen.getByRole('button', { name: 'Ignorar novidades' }))
  expect(close).toHaveBeenCalledTimes(2)
})
