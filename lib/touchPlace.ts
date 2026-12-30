import { useSyncExternalStore } from 'react'

/**
 * Dokunmatik düğmelerin yeri ve boyu (30 Aralık 2026: elle oynayan taze oyuncu dash düğmesini taşımak istedi, yalnız klavye
 * tuşlarını buldu). Yer ekranın oranıyla, dik ve yatay ayrı saklanır; hesaba değil cihaza aittir, bulut kaydına girmez.
 */
export type TouchKind = 'jump' | 'dash'
/** varsayılan yerden kayma (ekran eninin ve boyunun oranı) ve boy çarpanı */
export interface Spot { x: number; y: number; s: number }
export type Place = Record<TouchKind, Spot>
export type Side = 'dik' | 'yatay'

export const HOME: Spot = { x: 0, y: 0, s: 1 }
export const SIZE = { min: 0.75, max: 1.4, step: 0.05 }
const KEY = 'seksek:dugmeler'

const inside = (v: unknown, lo: number, hi: number, usual: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : usual)
const spot = (v: unknown): Spot => {
  const o = (v ?? {}) as Partial<Spot>
  return { x: inside(o.x, -0.5, 0.5, 0), y: inside(o.y, -0.75, 0.2, 0), s: inside(o.s, SIZE.min, SIZE.max, 1) }
}
/** saklanan metinden güvenli yerleşim: bozuk ya da eksik kayıt varsayılana düşer, düğme ekrandan çıkmaz */
export function readPlace(raw: string | null, side: Side): Place {
  let all: Partial<Record<Side, Partial<Place>>> = {}
  try {
    all = (JSON.parse(raw ?? '{}') ?? {}) as typeof all
  } catch {
    // bozuk kayıt: varsayılan yerler
  }
  return { jump: spot(all[side]?.jump), dash: spot(all[side]?.dash) }
}

const wide = () => window.matchMedia('(orientation: landscape)')
export const sideNow = (): Side => (wide().matches ? 'yatay' : 'dik')

const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  const mq = wide()
  listeners.add(fn)
  mq.addEventListener('change', fn)
  return () => {
    listeners.delete(fn)
    mq.removeEventListener('change', fn)
  }
}
const read = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
let last = { id: '', place: { jump: HOME, dash: HOME } as Place }
/** aynı kayıt hep aynı nesneyi verir (useSyncExternalStore sonsuz döngüye girmez) */
const now = (): Place => {
  const side = sideNow()
  const raw = read()
  const id = `${side}:${raw}`
  if (last.id !== id) last = { id, place: readPlace(raw, side) }
  return last.place
}
const atHome: Place = { jump: HOME, dash: HOME }
export const usePlace = (): Place => useSyncExternalStore(subscribe, now, () => atHome)

/** null: o yönün yerleşimi varsayılana döner */
export function savePlace(place: Place | null) {
  const side = sideNow()
  const other: Side = side === 'dik' ? 'yatay' : 'dik'
  try {
    const raw = read()
    localStorage.setItem(KEY, JSON.stringify({ [other]: readPlace(raw, other), [side]: place ?? undefined }))
  } catch {
    // yer dolu ya da depolama kapalı: düğmeler eski yerinde kalır
  }
  for (const fn of listeners) fn()
}

export const spotStyle = (s: Spot) => ({ translate: `${s.x * 100}vw ${s.y * 100}dvh`, scale: String(s.s) })

/** iki düğmenin daireleri üst üste biniyor mu (parmak arada kalınca hangisine bastığı belli olsun) */
export const collide = (a: { x: number; y: number; r: number }, b: { x: number; y: number; r: number }) => Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * 0.94
