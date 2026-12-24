import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { CompanionOffer } from './CompanionOffer'

it('oferece as três escolhas e só conclui a selecionada', async () => {
  const choose = vi.fn().mockResolvedValue(true)
  render(<CompanionOffer onChoose={choose} />)
  fireEvent.click(screen.getByRole('button', { name: 'Apenas importar aparência agora' }))
  await waitFor(() => expect(choose).toHaveBeenCalledWith('import'))
  expect(choose).toHaveBeenCalledTimes(1)
})

it('espera a escolha explícita antes de sincronizar com a aparência atual', async () => {
  const choose = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true)
  render(<CompanionOffer onChoose={choose} />)
  fireEvent.click(screen.getByRole('button', { name: 'Importar e sincronizar' }))
  const current = await screen.findByRole('button', { name: 'Sincronizar com a aparência atual' })
  expect(choose.mock.calls).toEqual([['sync']])
  fireEvent.click(current)
  await waitFor(() => expect(choose.mock.calls).toEqual([['sync'], ['current']]))
})
