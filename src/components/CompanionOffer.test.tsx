import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { CompanionOffer } from './CompanionOffer'

it('oferece as três escolhas e só conclui a selecionada', async () => {
  const choose = vi.fn().mockResolvedValue(undefined)
  render(<CompanionOffer onChoose={choose} />)
  fireEvent.click(screen.getByRole('button', { name: 'Apenas importar aparência agora' }))
  await waitFor(() => expect(choose).toHaveBeenCalledWith('import'))
  expect(choose).toHaveBeenCalledTimes(1)
})
