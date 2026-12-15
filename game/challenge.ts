/**
 * Zorlu bölüm kuralı (15 Aralık 2026, kullanıcı: "yeni bölümler ekledikçe artık hep challenge işler olsun: zamanlamalı
 * atlamalar, üst üste tam zamanında zıplama, daha kafa yoran bölümler; bu artık zorunlu"). Bu listeye giren her şehir
 * (`scripts/new-city.ts` yeni şehri kendisi ekler) Zor ya da Çok Zor etiketlidir, haritasında en az `ZORLU_MIN.chimneys`
 * duvar sekmesi bacası (baca sekmesi, `CHIMNEY` sim.ts) ve en az `ZORLU_MIN.timing` zamanlama nesnesi vardır.
 * Denetim: `scripts/city-check.ts` ve `tests/sim.test.ts`. Adil kalır: zayıf oyuncu botu yine geçer (`audit-difficulty`).
 */
export const ZORLU: readonly string[] = [
  'chicago',
  'hongkong',
]

export const ZORLU_MIN = { chimneys: 3, timing: 12 }

/** zamanlama isteyen karolar: hareketli platform, çatlak taş, ok, ritim ve renk blokları, araç, köprü, dişli, vals, bambu, uçurtma, tokmak, horon */
const TIMING = new Set([...'MNX><[]_-/,çşığü`YHJ'])
const SOLID = new Set([...'#iI'])

export interface ChallengeCount {
  /** en az 4 karo yüksek, içi 1-3 karo geniş, iki yanı duvar olan dikey geçit */
  chimneys: number
  timing: number
}

/** Haritadaki bacaları ve zamanlama karolarını sayar (saf; harita satırları eşit boyda olmayabilir) */
export function challengeOf(map: string[]): ChallengeCount {
  const at = (r: number, c: number) => map[r]?.[c] ?? ' '
  // satır satır "duvar | 1-3 boşluk | duvar" aralıkları; aynı sütunlarda art arda en az 4 satır sürenler baca
  const runs = new Map<string, number>()
  let chimneys = 0
  for (let r = 0; r < map.length; r++) {
    const row = map[r]
    const seen = new Set<string>()
    for (let c = 0; c < row.length; c++) {
      if (!SOLID.has(at(r, c)) || SOLID.has(at(r, c + 1))) continue
      let w = 0
      while (w < 4 && !SOLID.has(at(r, c + 1 + w))) w++
      if (w < 1 || w > 3 || !SOLID.has(at(r, c + 1 + w))) continue
      const key = `${c}:${w}`
      seen.add(key)
      const n = (runs.get(key) ?? 0) + 1
      runs.set(key, n)
      if (n === 4) chimneys++
    }
    for (const k of [...runs.keys()]) if (!seen.has(k)) runs.delete(k)
  }
  let timing = 0
  for (const row of map) for (const ch of row) if (TIMING.has(ch)) timing++
  return { chimneys, timing }
}
