/**
 * Boss Kulesi (30 Kasım 2026): yenilmiş boss'larla kat kat tırmanılır. Her katta başka bir boss; kat yükseldikçe boss
 * hızlanır (%5), üç katta bir kademesi artar, 10. kattan sonra bir canı fazladır. Üç hak: düşen bir hak yer, haklar bitince
 * kule biter. Skor çıkılan kat (eşitlikte kısa süre). Kat sırası haftanın tohumundan gelir: o hafta herkes aynı kuleyi
 * tırmanır. İlerlemeye, şehir rekoruna ve deftere dokunmaz. Saf mantık (`tests/tower.test.ts`).
 */

/** kulede kaç hak */
export const TOWER_LIVES = 3
/** kulenin tepesi (buraya çıkan kuleyi bitirmiş olur) */
export const TOWER_TOP = 30

export interface TowerBoost {
  tier: 1 | 2 | 3
  speed: number
  hp?: number
}

/** `floor` (0'dan) katının güçlendirmesi: kademe 1 + kat/3 (en çok 3), hız +%5 kat başına (en çok +%50), 10. kattan sonra +1 can */
export function towerBoost(floor: number): TowerBoost {
  const tier = Math.min(3, 1 + Math.floor(floor / 3)) as 1 | 2 | 3
  const speed = Math.round(Math.min(1.5, 1 + 0.05 * floor) * 100) / 100
  return floor >= 10 ? { tier, speed, hp: 1 } : { tier, speed }
}

/** metin tohumdan 32 bitlik sayı (FNV-1a) */
export function seedOf(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/**
 * Kat sırası: yenilmiş boss'ların (LEVELS dizini) tohumla karışık dizilişi, biterse yeniden karılıp sürer; aynı boss art
 * arda gelmez. Aynı tohum ve aynı liste hep aynı kuleyi verir.
 */
export function towerOrder(beaten: number[], seed: number, floors = TOWER_TOP): number[] {
  if (!beaten.length) return []
  let s = seed >>> 0 || 1
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
  const out: number[] = []
  while (out.length < floors) {
    const deck = [...beaten]
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    // deste başı bir öncekinin sonuyla aynıysa sona at (tek boss'ta kaçınılmaz)
    if (deck.length > 1 && deck[0] === out[out.length - 1]) deck.push(deck.shift()!)
    out.push(...deck)
  }
  return out.slice(0, floors)
}

export interface TowerMark {
  /** çıkılan kat sayısı */
  floors: number
  timeMs: number
}

/** iki rekordan iyisi: çok kat, eşitse kısa süre */
export function betterTower(a?: TowerMark | null, b?: TowerMark | null): TowerMark | null {
  if (!a) return b ?? null
  if (!b) return a
  if (a.floors !== b.floors) return a.floors > b.floors ? a : b
  return a.timeMs <= b.timeMs ? a : b
}

/** buluttan gelen kaydı temizler: bozuk ya da olanaksız değer düşer */
export function cleanTower(v: unknown): TowerMark | null {
  if (!v || typeof v !== 'object') return null
  const { floors, timeMs } = v as Record<string, unknown>
  if (typeof floors !== 'number' || typeof timeMs !== 'number') return null
  if (!Number.isInteger(floors) || floors < 1 || floors > TOWER_TOP || !(timeMs > 0) || timeMs > 6 * 3600_000) return null
  return { floors, timeMs: Math.round(timeMs) }
}
