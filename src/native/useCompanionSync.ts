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
) {
  const [status, setStatus] = useState<CompanionStatus | null>(null)
  const [ready, setReady] = useState(false)
  const preferencesRef = useRef(preferences)
  preferencesRef.current = preferences
  const known = useRef<SharedAppearance | null>(null)
  const pending = useRef<Partial<SharedAppearance>>({})
  const register = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inFlight = useRef<Promise<void> | null>(null)
  const enabled = useRef(false)
  const readSequence = useRef(0)
  const accept = useCallback(
    (next: CompanionStatus) => {
      if (next.state === 'invalid' && next.available) {
        setStatus((previous) =>
          previous
            ? {
                ...previous,
                state: 'invalid',
                available: true,
                installedVersion: next.installedVersion,
              }
            : next,
        )
        return
      }
      setStatus(next)
      enabled.current = next.available && next.syncEnabled && next.state === 'ok'
      register.current = enabled.current && next.registered === false
      if (!enabled.current) {
        pending.current = {}
        known.current = appearance(preferencesRef.current)
        return
      }
      const incoming = validAppearance(next.fields)
      const current = appearance(preferencesRef.current)
      const merged = { ...current }
      const changes: Partial<SharedAppearance> = {}
      for (const key of sharedFields) {
        const value = incoming[key]
        if (pending.current[key] !== undefined || value === undefined || current[key] === value)
          continue
        Object.assign(merged, { [key]: value })
        Object.assign(changes, { [key]: value })
      }
      known.current = merged
      if (Object.keys(changes).length || !preferencesRef.current.companionOffered)
        setPreferences((previous) => ({ ...previous, ...changes, companionOffered: true }))
    },
    [setPreferences],
  )

  const cancelTimer = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])

  const publish = useCallback(
    async function writePending(): Promise<void> {
      if (inFlight.current) return inFlight.current
      if (!enabled.current || (!register.current && !Object.keys(pending.current).length)) return
      const changes = { ...pending.current }
      const operation = (async () => {
        try {
          const next = await backend.companionUpdate(changes)
          readSequence.current++
          for (const key of sharedFields) {
            if (pending.current[key] === changes[key]) delete pending.current[key]
          }
          accept(next)
        } finally {
          inFlight.current = null
          if (enabled.current && (register.current || Object.keys(pending.current).length)) {
            cancelTimer()
            timer.current = setTimeout(() => void writePending().catch(() => {}), 1000)
          }
        }
      })()
      inFlight.current = operation
      return operation
    },
    [accept, cancelTimer],
  )

  const refresh = useCallback(
    async (redetect = true) => {
      if (platform !== 'linux') return
      const sequence = ++readSequence.current
      try {
        const next = await backend.companionStatus(redetect)
        if (sequence !== readSequence.current) return
        accept(next)
        if (register.current && next.state === 'ok' && !inFlight.current)
          void publish().catch(() => {})
      } catch {
        // A próxima abertura das configurações repete a detecção.
      } finally {
        setReady(true)
      }
    },
    [platform, accept, publish],
  )

  useEffect(() => {
    if (!loaded || platform !== 'linux') return
    let cancelled = false
    let unlisten: (() => void) | undefined
    const start = async () => {
      try {
        unlisten = await listen('entrelinhas://sync-changed', () => void refresh(false))
      } finally {
        if (cancelled) unlisten?.()
        else await refresh()
      }
    }
    void start().catch(() => {})
    return () => {
      cancelled = true
      unlisten?.()
      cancelTimer()
    }
  }, [loaded, platform, refresh, cancelTimer])

  useEffect(() => {
    if (!ready || !enabled.current || platform !== 'linux' || !known.current) return
    const current = appearance(preferences)
    let changed = false
    for (const key of sharedFields) {
      if (current[key] !== known.current[key]) {
        Object.assign(pending.current, { [key]: current[key] })
        Object.assign(known.current, { [key]: current[key] })
        changed = true
      }
    }
    if (changed) {
      cancelTimer()
      timer.current = setTimeout(() => void publish().catch(() => {}), 150)
    }
  }, [preferences, ready, platform, publish, cancelTimer])

  const setSync = useCallback(
    async (value: boolean, imported?: Partial<SharedAppearance>) => {
      if (platform !== 'linux') return
      cancelTimer()
      await inFlight.current?.catch(() => {})
      const appearanceNow = { ...appearance(preferencesRef.current), ...imported }
      const next = await backend.companionUpdate(
        value
          ? { ...appearanceNow, syncEnabled: true }
          : { ...pending.current, syncEnabled: false },
        true,
      )
      readSequence.current++
      pending.current = {}
      accept(next)
    },
    [platform, accept, cancelTimer],
  )
  const importNow = useCallback(async () => {
    const fields = validAppearance(await backend.companionImport())
    if (Object.keys(fields).length) setPreferences((previous) => ({ ...previous, ...fields }))
    return fields
  }, [setPreferences])
  const flush = useCallback(async () => {
    cancelTimer()
    await inFlight.current?.catch(() => {})
    for (
      let attempt = 0;
      enabled.current && (register.current || Object.keys(pending.current).length);
      attempt++
    ) {
      cancelTimer()
      try {
        await publish()
      } catch (error) {
        if (attempt >= 4) throw error
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }
    }
  }, [publish, cancelTimer])
  return { status, ready, refresh, setSync, importNow, flush }
}
