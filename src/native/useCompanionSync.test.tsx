import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { defaultPreferences } from '../core/preferences'
import type { Preferences } from '../core/types'
import { backend } from './api'
import { useCompanionSync } from './useCompanionSync'

vi.mock('@tauri-apps/api/event', () => ({ listen: vi.fn().mockResolvedValue(() => {}) }))

beforeEach(() => vi.restoreAllMocks())
it('aplica o arquivo sem eco e publica somente o campo alterado aqui', async () => {
  const status = vi.spyOn(backend, 'companionStatus').mockResolvedValue({
    available: true,
    installedVersion: '0.2.3',
    state: 'ok',
    syncEnabled: true,
    fields: { theme: 'sepia', fontFamily: 'serif', fontSize: 19, cursor: 'block' },
  })
  const update = vi.spyOn(backend, 'companionUpdate').mockResolvedValue({
    available: true,
    installedVersion: '0.2.3',
    state: 'ok',
    syncEnabled: true,
    fields: { theme: 'sepia', fontFamily: 'serif', fontSize: 20, cursor: 'block' },
  })
  const notify = vi.fn()
  const { result } = renderHook(() => {
    const [preferences, setPreferences] = useState<Preferences>({ ...defaultPreferences })
    return {
      preferences,
      setPreferences,
      sync: useCompanionSync('linux', true, preferences, setPreferences, notify),
    }
  })
  await waitFor(() => expect(result.current.preferences.theme).toBe('sepia'))
  expect(status).toHaveBeenCalled()
  expect(update.mock.calls.filter(([fields]) => Object.keys(fields).length)).toHaveLength(0)
  act(() => result.current.setPreferences((p) => ({ ...p, fontSize: 20 })))
  await waitFor(() =>
    expect(
      update.mock.calls.some(
        ([fields]) => fields.fontSize === 20 && Object.keys(fields).length === 1,
      ),
    ).toBe(true),
  )
})

it('mantém a aparência em memória quando o arquivo se torna inválido', async () => {
  const ok = {
    available: true,
    installedVersion: '0.2.3',
    state: 'ok' as const,
    syncEnabled: true,
    fields: { theme: 'sepia' },
  }
  vi.spyOn(backend, 'companionStatus')
    .mockResolvedValueOnce(ok)
    .mockResolvedValueOnce({ ...ok, state: 'invalid', syncEnabled: false, fields: {} })
  vi.spyOn(backend, 'companionUpdate').mockResolvedValue(ok)
  const notify = vi.fn()
  const { result } = renderHook(() => {
    const [preferences, setPreferences] = useState<Preferences>({ ...defaultPreferences })
    return {
      preferences,
      sync: useCompanionSync('linux', true, preferences, setPreferences, notify),
    }
  })
  await waitFor(() => expect(result.current.preferences.theme).toBe('sepia'))
  await act(async () => {
    await result.current.sync.refresh()
  })
  expect(result.current.preferences.theme).toBe('sepia')
  expect(result.current.sync.status?.state).toBe('invalid')
  expect(result.current.sync.status?.syncEnabled).toBe(true)
})
