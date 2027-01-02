/**
 * Günün Parkurları (21 Aralık 2026, kullanıcı: "günlük oynanacak otomatik haritalar, hemen bitmesin"). Her gün üç yeni harita:
 * Sabah (kısa), Öğle (orta), Gece (uzun ve en zor). Harita elle çizilmez: şehirlerin ana yolundan kesilmiş, her biri tek başına
 * çözücüyle kanıtlanmış parçalar (`dailyParts.ts`) günün tohumuyla seçilir ve uç uca eklenir. Aralarda bayrak vardır, bitişteki
 * zemin sıradaki parçanın başlangıcıyla aynı hizaya getirilir; böylece kanıtlı parçaların dizisi de kanıtlıdır.
 *
 * Yalnız güne bağlıdır: sunucu ile istemci aynı haritayı kurar. Parça havuzunda SIRA DEĞİŞMEZ; yeni parça yalnız sona eklenir ve
 * `PARCA_POOL`a gelecek bir gün için satır yazılır (geçmiş günlerin haritası kaymasın). Havuzu yazan betik: `scripts/daily-parts.ts`.
 */
import type { Challenge } from './challenges'
import { GUNLUK_PARCALAR } from './dailyParts'
import { ALL_LEVELS } from './levels'

export interface Parca {
  /** kesildiği şehir ve ana yoldaki sırası: `istanbul-2` */
  id: string
  city: string
  /** zorluk: 1 ısınma, 2 zor, 3 çok zor */
  tier: 1 | 2 | 3
  /** çözücünün süresi (sn) */
  sec: number
  /** başlangıçta ve bitişte basılan satır (gövdenin alt karosu) */
  a: number
  b: number
  rows: string[]
}

export type ParkurKind = 'sabah' | 'ogle' | 'gece'
export const PARKUR_KINDS: ParkurKind[] = ['sabah', 'ogle', 'gece']
/** parkurun parçaları: sırayla zorluk kademeleri */
export const PARKUR_PLAN: Record<ParkurKind, (1 | 2 | 3)[]> = { sabah: [1, 2, 2], ogle: [2, 2, 3, 2], gece: [2, 3, 2, 3, 3] }
export const PARKUR_NAME: Record<ParkurKind, string> = { sabah: 'Sabah Parkuru', ogle: 'Öğle Parkuru', gece: 'Gece Parkuru' }
/** sekme ve kart için kısa ad */
export const PARKUR_SHORT: Record<ParkurKind, string> = { sabah: 'Sabah', ogle: 'Öğle', gece: 'Gece' }

/** `[gün, o günden önceki günlerin havuz boyu]`; son satır üst sınır */
const PARCA_POOL: [string, number][] = [['9999-12-31', GUNLUK_PARCALAR.length]]
const poolOf = (day: string) => GUNLUK_PARCALAR.slice(0, (PARCA_POOL.find(([d]) => day < d) ?? PARCA_POOL[PARCA_POOL.length - 1])[1])

/** gün numarası (UTC): ardışık günler ardışık sayı */
const dayNo = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000)

/** 0..n-1'in tohuma bağlı karışımı (mulberry32 + Fisher-Yates) */
function shuffled(n: number, seed: number): number[] {
  let s = seed >>> 0
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** günde bir kademeden kaç parça harcanır */
const NEED = [1, 2, 3].map((t) => PARKUR_KINDS.reduce((n, k) => n + PARKUR_PLAN[k].filter((x) => x === t).length, 0))

/**
 * Günün parçaları: her kademenin havuzu bir deste gibi karılır ve günde sırayla dağıtılır; deste bitmeden hiçbir parça yinelenmez,
 * bir günün üç parkurunda da aynı parça iki kez çıkmaz.
 */
export function parkurParcalari(day: string): Record<ParkurKind, Parca[]> {
  const pool = poolOf(day)
  const no = dayNo(day)
  const hands = [1, 2, 3].map((t, i) => {
    const own = pool.filter((p) => p.tier === t)
    const perDeck = Math.floor(own.length / NEED[i])
    const deck = shuffled(own.length, Math.imul(Math.floor(no / perDeck) + 1, 7919) + t * 104729)
    const at = (no % perDeck) * NEED[i]
    return deck.slice(at, at + NEED[i]).map((k) => own[k])
  })
  const out = {} as Record<ParkurKind, Parca[]>
  for (const k of PARKUR_KINDS) out[k] = PARKUR_PLAN[k].map((t) => hands[t - 1].shift()!)
  return out
}

/** başta ve sonda düz zemin (karo) */
const LEAD = 5
const TAIL = 6

/** Parçaları uç uca ekler: her birinin girişi bir öncekinin çıkışıyla aynı satıra gelir, üstü ve altı kendi sınırıyla uzar */
export function dik(parts: readonly Parca[]): string[] {
  const off: number[] = []
  let floor = 0
  for (const p of parts) {
    off.push(floor - p.a)
    floor += p.b - p.a
  }
  const top = Math.min(...off)
  const height = Math.max(...parts.map((p, i) => p.rows.length + off[i])) - top
  const rows = Array.from({ length: height }, () => '')
  const flat = (y: number, n: number, mark?: string) => {
    for (let r = 0; r < height; r++) rows[r] += r > y ? '#'.repeat(n) : r === y && mark ? mark : ' '.repeat(n)
  }
  flat(-top, LEAD, ' P'.padEnd(LEAD))
  parts.forEach((p, i) => {
    const y0 = off[i] - top
    // altı toprakla dolar, ama dipsiz çukur dipsiz kalır: zemine dönüşürse düşen yürüyüp sınavı atlar
    const under = p.rows[p.rows.length - 1].replace(/[^ ]/g, '#')
    for (let r = 0; r < height; r++) {
      const src = r - y0
      if (src < 0) rows[r] += p.rows[0].replace(/[^#{}]/g, ' ')
      else if (src >= p.rows.length) rows[r] += under
      else {
        // uçurtma uzun yana uçar: önüne parça eklenince geriye dönüyordu, solundaki hat sonu onu parçanın içinde ileri uçurur
        const row = p.rows[src].replace(/ ü/g, '|ü')
        rows[r] += i > 0 && src === p.a ? `F${row.slice(1)}` : row
      }
    }
  })
  flat(floor - top, TAIL, '   E'.padEnd(TAIL))
  return rows
}

const cache = new Map<string, Challenge>()

/** Günün parkuru, mücadele biçiminde (oyun `challengeLevel` ile kurar). Görünüş ilk parçanın şehrinden gelir. */
export function gunlukParkur(kind: ParkurKind, day: string): Challenge {
  const key = `${kind}:${day}`
  const hit = cache.get(key)
  if (hit) return hit
  const parts = parkurParcalari(day)[kind]
  const par = Math.round(parts.reduce((s, p) => s + p.sec, 0) + parts.length)
  const c: Challenge = { id: `gunluk-${kind}-${day}`, daily: { kind, day }, level: parts[0].city, name: PARKUR_NAME[kind], from: 0, to: 0, par, gold: Math.ceil(par * 1.15), map: dik(parts) }
  if (cache.size > 40) cache.clear()
  cache.set(key, c)
  return c
}

/** parkurun geçtiği şehirler (kartta görünür), yinelenmeden */
export const parkurSehirleri = (kind: ParkurKind, day: string) => [...new Set(parkurParcalari(day)[kind].map((p) => p.city))].map((id) => ALL_LEVELS.find((l) => l.id === id)!)
