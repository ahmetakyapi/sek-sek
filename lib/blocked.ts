'use client'

import { useSyncExternalStore } from 'react'

/**
 * Engellenen yolcular (App Store kuralı 1.2): adları bu cihazda tutulur, skor tablolarında ve Topluluk Haritaları'nda
 * görünmezler. Hesaba bağlı değil, sunucuya gitmez; iOS uygulamasında yerel depo yedeğiyle birlikte korunur.
 * Ad, büyük/küçük harf ve I/ı farkı gözetmeden eşleşir (sunucudaki ad kuralı gibi).
 */
const KEY = 'seksek:engel'
const EMPTY: string[] = []
const fold = (name: string) => name.toLocaleLowerCase('tr').replace(/ı/g, 'i')

let cache: string[] | null = null
const listeners = new Set<() => void>()

function read(): string[] {
  if (cache) return cache
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown
    cache = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    cache = []
  }
  return cache
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  // başka sekmede engellenen ad bu sekmede de gizlensin
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return
    cache = null
    fn()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', onStorage)
  }
}

/** engellenen adlar (sunucu çiziminde boş) */
export const useBlocked = () => useSyncExternalStore(subscribe, read, () => EMPTY)

export const isBlocked = (list: readonly string[], name: string) => list.some((n) => fold(n) === fold(name))

/** adı engeller ya da engeli kaldırır */
export function toggleBlock(name: string) {
  const list = read()
  const next = isBlocked(list, name) ? list.filter((n) => fold(n) !== fold(name)) : [...list, name]
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* depo kapalı: bu oturum boyunca geçerli */
  }
  for (const fn of listeners) fn()
}
