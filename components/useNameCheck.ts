'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { validName } from '@/lib/playerName'

type Result = 'free' | 'taken' | 'blocked' | 'offline'

/** Her deneme ayrı. Önceki ada dönülse bile eski yanıt yeni sorguyu onaylamaz. */
export function useNameCheck(name: string) {
  const [attempt, setAttempt] = useState(0)
  const request = useMemo(() => ({ name, attempt }), [name, attempt])
  const [answer, setAnswer] = useState<{ request: typeof request; result: Result }>()
  useEffect(() => {
    if (!name || !validName(name)) return
    const ctl = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    const id = setTimeout(async () => {
      timer = setTimeout(() => {
        ctl.abort()
        setAnswer({ request, result: 'offline' })
      }, 8000)
      try {
        const r = await fetch(`/api/players?name=${encodeURIComponent(name)}`, { signal: ctl.signal, cache: 'no-store', redirect: 'error' })
        if (!r.ok) throw new Error()
        const j: { available?: boolean; reason?: string } = await r.json()
        if (typeof j.available !== 'boolean') throw new Error()
        if (!ctl.signal.aborted) setAnswer({ request, result: j.available ? 'free' : j.reason ? 'blocked' : 'taken' })
      } catch {
        if (!ctl.signal.aborted) setAnswer({ request, result: 'offline' })
      } finally {
        clearTimeout(timer)
      }
    }, 350)
    return () => {
      clearTimeout(id)
      clearTimeout(timer)
      ctl.abort()
    }
  }, [name, request])

  return {
    state: !name ? 'idle' : !validName(name) ? 'invalid' : answer?.request === request ? answer.result : 'checking',
    retry: () => setAttempt((n) => n + 1),
    taken: () => setAnswer({ request, result: 'taken' }),
  } as const
}

/** Form kapanınca bekleyen yanıt yeni ekrana veya yeni oturuma uygulanmaz. */
export function useAccountRequest() {
  const active = useRef<AbortController | null>(null)
  const [busy, setBusy] = useState(false)
  useLayoutEffect(() => () => {
    active.current?.abort()
    active.current = null
  }, [])

  const send = async (url: '/api/players' | '/api/players/login', method: 'POST' | 'PATCH', body: object) => {
    if (active.current) return
    const ctl = new AbortController()
    active.current = ctl
    setBusy(true)
    const timer = setTimeout(() => ctl.abort(), 12000)
    try {
      const res = await fetch(url, {
        method,
        redirect: 'error',
        signal: ctl.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json() as { id?: string; name?: string; token?: string; error?: string }
      if (active.current === ctl) return ctl.signal.aborted || !data ? null : { res, data }
    } catch {
      if (active.current === ctl) return null
    } finally {
      clearTimeout(timer)
      if (active.current === ctl) {
        active.current = null
        setBusy(false)
      }
    }
  }
  return { busy, send }
}
