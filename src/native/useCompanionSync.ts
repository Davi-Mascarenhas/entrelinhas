import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { listen } from '@tauri-apps/api/event'
import { appearance, sharedFields, validAppearance, type SharedAppearance } from '../core/companion'
import type { Preferences } from '../core/types'
import { backend, type CompanionStatus } from './api'

export function useCompanionSync(
  platform: string,
  loaded: boolean,
  preferences: Preferences,
  setPreferences: Dispatch<SetStateAction<Preferences>>,
  notify: (message: string) => void,
) {
  const [status, setStatus] = useState<CompanionStatus | null>(null)
  const [ready, setReady] = useState(false)
  const preferencesRef = useRef(preferences)
  preferencesRef.current = preferences
  const known = useRef<SharedAppearance | null>(null)
  const pending = useRef<Partial<SharedAppearance>>({})
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const retry = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inFlight = useRef<Promise<void> | null>(null)
  const enabled = useRef(false)
  const publish = useCallback(async () => {
    timer.current = null
    const changes = pending.current
    pending.current = {}
    if (!Object.keys(changes).length || !enabled.current) return
    const operation = backend
      .companionUpdate(changes)
      .then(setStatus)
      .catch(() => {
        pending.current = { ...changes, ...pending.current }
        retry.current = setTimeout(() => void publish(), 1000)
      })
      .then(() => {})
    inFlight.current = operation
    await operation
    inFlight.current = null
  }, [])
  const refresh = useCallback(async () => {
    if (platform !== 'linux') return
    try {
      const next = await backend.companionStatus()
      if (next.state === 'newer') {
        enabled.current = false
        setStatus(next)
        notify('O arquivo de sincronização é de uma versão mais nova.')
        setReady(true)
        return
      }
      if (next.state === 'invalid') {
        setStatus((previous) =>
          previous
            ? {
                ...previous,
                state: 'invalid',
                available: next.available,
                installedVersion: next.installedVersion,
              }
            : next,
        )
        setReady(true)
        return
      }
      setStatus(next)
      enabled.current = next.available && next.syncEnabled
      if (!enabled.current) {
        known.current = appearance(preferencesRef.current)
        pending.current = {}
        setReady(true)
        return
      }
      const incoming = validAppearance(next.fields)
      const current = appearance(preferencesRef.current)
      const merged = { ...current }
      for (const key of sharedFields) {
        if (pending.current[key] !== undefined) continue
        const value = incoming[key]
        if (value !== undefined) Object.assign(merged, { [key]: value })
      }
      known.current = merged
      setPreferences((previous) => ({ ...previous, ...merged }))
      setReady(true)
      if (next.state === 'ok' && next.syncEnabled) {
        // O registro permite ao À Margem confirmar que este lado acompanha o arquivo.
        void backend.companionUpdate({}).catch(() => {})
      }
    } catch {
      setReady(true)
    }
  }, [platform, setPreferences, notify])
  useEffect(() => {
    if (!loaded || platform !== 'linux') return
    void refresh()
    let cancelled = false
    let unlisten: (() => void) | undefined
    void listen('entrelinhas://sync-changed', () => void refresh()).then((stop) => {
      if (cancelled) stop()
      else unlisten = stop
    })
    return () => {
      cancelled = true
      unlisten?.()
      if (timer.current) clearTimeout(timer.current)
      if (retry.current) clearTimeout(retry.current)
    }
  }, [loaded, platform, refresh])
  useEffect(() => {
    if (!ready || !enabled.current || platform !== 'linux' || !known.current) return
    const current = appearance(preferences)
    for (const key of sharedFields) {
      if (current[key] !== known.current[key]) {
        Object.assign(pending.current, { [key]: current[key] })
        Object.assign(known.current, { [key]: current[key] })
      }
    }
    if (Object.keys(pending.current).length) {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => void publish(), 150)
    }
  }, [preferences, ready, platform, publish])
  const setSync = useCallback(
    async (value: boolean, imported?: Partial<SharedAppearance>) => {
      if (platform !== 'linux') return
      const appearanceNow = { ...appearance(preferencesRef.current), ...imported }
      const next = await backend.companionUpdate(
        value ? { ...appearanceNow, syncEnabled: true } : { syncEnabled: false },
        true,
      )
      enabled.current = value
      known.current = appearanceNow
      pending.current = {}
      setStatus(next)
      if (value && imported) setPreferences((previous) => ({ ...previous, ...imported }))
    },
    [platform, setPreferences],
  )
  const importNow = useCallback(async () => {
    const fields = validAppearance(await backend.companionImport())
    if (Object.keys(fields).length) setPreferences((previous) => ({ ...previous, ...fields }))
    return fields
  }, [setPreferences])
  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current)
    if (retry.current) clearTimeout(retry.current)
    if (inFlight.current) await inFlight.current
    for (let attempt = 0; Object.keys(pending.current).length; attempt++) {
      if (attempt >= 5) throw new Error('A sincronização não terminou; tente fechar novamente.')
      const changes = pending.current
      pending.current = {}
      try {
        setStatus(await backend.companionUpdate(changes))
      } catch {
        pending.current = { ...changes, ...pending.current }
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }
    }
  }, [])
  return { status, ready, refresh, setSync, importNow, flush }
}
