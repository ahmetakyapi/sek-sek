import type { LevelDef } from '@/game/types'

/**
 * Seçim havuzunun sırası: Günlük Meydan Okuma, Hasat, Haftanın Şehri ve Turnuva 2.0 şehri `ALL_LEVELS`in başından
 * `n` tanesinden seçer. Defter dizisine araya giren şehir sırayı kaydırır, metni dolan TASLAK şehir de havuzu büyütürdü;
 * ikisi de yayındaki günün şehrini değiştirir, yazılmış skorlar başka şehrin olurdu. Bu yüzden 21 Aralık 2026'dan sonra
 * eklenen her şehir burada, havuza girdiği **pazartesiyle** durur ve seçim sırasında en sona geçer: o günden önceki seçim
 * hiç değişmez. `scripts/new-city.ts` satırı kendisi yazar (`joinDay`).
 */
const JOINS: [string, string[]][] = [
  ['2026-12-28', ['stokholm', 'bruksel', 'zurih', 'kito', 'toronto', 'lapaz', 'osaka', 'ulanbator', 'manila', 'siemreap', 'pisa', 'nurnberg', 'cenevre', 'houston', 'uyuni', 'nazca', 'baku', 'sian', 'kanazawa', 'dunhuang', 'napoli', 'dublin', 'valensiya', 'losangeles', 'panama', 'montreal', 'chongqing', 'yogyakarta', 'tiflis', 'kualalumpur']],
  ['2027-01-04', ['oslo', 'valletta', 'bern', 'karlovyvary', 'guanajuato', 'ushuaia', 'sanjose', 'agra', 'harbin', 'chiangmai', 'selanik', 'mostar', 'brugge', 'merida', 'bogota', 'albuquerque', 'paro', 'siraz', 'mumbai', 'nara']],
]
/** tablodan önceki şehir sayısı (Türkiye 81 + defterler 55) */
const BASE = 136

const cache = new WeakMap<LevelDef[], LevelDef[]>()
/** `levels`in seçim sırası: önce tabloda olmayanlar (kendi sırasıyla), sonra tablodakiler katılış sırasıyla */
export function poolOrder(levels: LevelDef[]): LevelDef[] {
  const hit = cache.get(levels)
  if (hit) return hit
  const late = JOINS.flatMap(([, ids]) => ids)
  const lateSet = new Set(late)
  const out = [...levels.filter((l) => !lateSet.has(l.id)), ...late.flatMap((id) => levels.filter((l) => l.id === id))]
  cache.set(levels, out)
  return out
}

/** `[gün, o günden önceki havuz boyu]` satırları; sonuncusu üst sınır (`end`: çağıranın takvimine uyan en uzak gün) */
export function poolRows(end: string): [string, number][] {
  let n = BASE
  const rows = JOINS.map(([day, ids]): [string, number] => {
    const row: [string, number] = [day, n]
    n += ids.length
    return row
  })
  return [...rows, [end, n]]
}
