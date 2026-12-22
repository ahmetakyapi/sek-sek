import { ALL_LEVELS } from './levels'
import { MASTER_COURSES } from './puzzles'
import { POWER_COURSES } from './powerCourses'
import { RAGE_COURSES } from './rageCourses'
import { ESCAPE_ROOMS } from './rooms'
import type { LevelDef } from './types'

/**
 * Mücadele haritaları: Zor ve Çok Zor şehirlerin ana yolundan kesilmiş en sıkı bayrak aralıkları. Kısa, bayraksız,
 * hatırasız; tek iş baştan sona en hızlı varmak. Harita şehrin haritasından her açılışta yeniden kesilir, yani şehir
 * yenilenince mücadele de onunla yenilenir. Kesit: `from` sıradaki bayraktan (0: başlangıç) `to` sıradaki bayrağa.
 * Kanıt: `npx tsx scripts/verify-challenges.ts` (çözücü çıkışa varmalı) ve tests/extras.test.ts.
 */
export interface Challenge {
  id: string
  /** şehrin bölüm kimliği */
  level: string
  name: string
  from: number
  to: number
  /** çözücünün süresi (sn, verify-challenges yazdırır): ilk bulunan yolun süresi, en hızlısı değil; madalyaya dayanak olmaz */
  par: number
  /**
   * altın süre (sn, 26 Kasım 2026): en hızlı makro yolunun süresi × 1,15, yukarı yuvarlanır (`npx tsx scripts/fast-time.ts <id>`
   * `öneri` yazdırır). Ölçülmüş bir usta koşusu × 1,08 bundan sıkıysa o kalır (`par`ın 0,6'sından küçük elle değer şüphelidir).
   * Hile önleme alt sınırının en az 1,3 katı (tests/courses.test.ts). Yoksa `par`dan tahmin (`goldOf`); gümüş ve bronz altından türer.
   */
  gold?: number
  /** elle çizilmiş harita (Öfke Parkurları, game/rageCourses.ts): varsa şehirden kesilmez, `level` yalnız görünüşü verir */
  map?: string[]
  /** Yalnız Yetenek Parkurlarında kullanılabilir. */
  power?: LevelDef['power']
  /**
   * zorluk kademesi: yoksa kesit ya da Usta Parkuru; 'efsane' Efsane Parkurları (game/puzzles/efsane.ts), 'kabus' Kâbus Parkurları
   * (game/puzzles/kabus*.ts), 'evren' Evren Parkurları (game/puzzles/evren-*.ts: Gün ve Gölge evrenleri arasında),
   * 'akis' Akış Parkurları (game/puzzles/akis.ts: duvar, baca, dash, halat ve uçurtma hamleleri tek zincirde; görünüş şehri bitince açılır)
   */
  tier?: 'efsane' | 'kabus' | 'evren' | 'akis'
  /**
   * Akış Parkurları (`tier: 'akis'`, game/puzzles/akis.ts): hedef akış zinciri, yani yolun tek uzun zincir olarak oynanınca
   * yapılan havadaki hamle sayısı (World.flow). Madalya süreyle verilir; zincir kartta hedef olarak görünür.
   * Ölçüm: `npx tsx scripts/flow-measure.ts <id>` (çözücünün yolunun zinciri; hedef bundan büyük olmamalı).
   */
  chain?: number
  /** Günün Parkuru (`game/gunlukParkur.ts`): hangi parkur, hangi gün; listelerde durmaz, bitişi Günün Çeşitleri'ne yazılır */
  daily?: { kind: 'sabah' | 'ogle' | 'gece'; day: string }
}

export const CHALLENGES: Challenge[] = [
  { id: 'corum-leblebi-2', level: 'corum', name: 'Kavurma Ocağı', from: 3, to: 4, par: 14.7, gold: 12 },
  { id: 'sinop-kale-2', level: 'sinop', name: 'Kale Burcu', from: 2, to: 4, par: 12.5, gold: 10 },
  { id: 'ordu-boztepe-2', level: 'ordu', name: 'Boztepe İnişi', from: 4, to: 5, par: 18.3, gold: 14 },
  { id: 'trabzon-sumela', level: 'trabzon', name: 'Sümela Yolu', from: 5, to: 6, par: 16.5, gold: 9 },
  { id: 'sivas-divrigi-2', level: 'sivas', name: 'Divriği Kapısı', from: 1, to: 3, par: 16.2, gold: 16 },
  { id: 'van-akdamar', level: 'van', name: 'Akdamar Kıyısı', from: 3, to: 4, par: 10.3, gold: 8 },
  { id: 'erzurum-palandoken', level: 'erzurum', name: 'Palandöken', from: 1, to: 2, par: 13.5, gold: 8 },
  { id: 'ardahan-cildir-2', level: 'ardahan', name: 'Çıldır Buzu', from: 2, to: 4, par: 25.5, gold: 26 },
  { id: 'amasya-kaya-2', level: 'amasya', name: 'Kral Kaya Mezarları', from: 4, to: 5, par: 24.1, gold: 17 },
  { id: 'mugla-koy-2', level: 'mugla', name: 'Koy Rüzgârı', from: 4, to: 5, par: 11.4, gold: 8 },
  { id: 'bayburt-coruh', level: 'bayburt', name: 'Çoruh Boğazı', from: 1, to: 2, par: 12.8, gold: 9 },
  { id: 'artvin-karagol', level: 'artvin', name: 'Karagöl Patikası', from: 3, to: 4, par: 13.1, gold: 9 },
  { id: 'kars-ani', level: 'kars', name: 'Ani Surları', from: 1, to: 2, par: 11.3, gold: 8 },
  { id: 'bitlis-nemrut', level: 'bitlis', name: 'Nemrut Krater Gölü', from: 3, to: 4, par: 10.3, gold: 8 },
  { id: 'agri-ishakpasa', level: 'agri', name: 'İshak Paşa Yamacı', from: 3, to: 4, par: 10.9, gold: 10 },
  { id: 'tokat-ballica', level: 'tokat', name: 'Ballıca Mağarası', from: 1, to: 2, par: 13.3, gold: 7 },
  { id: 'denizli-pamukkale', level: 'denizli', name: 'Pamukkale Havuzları', from: 1, to: 2, par: 13.3, gold: 9 },
  { id: 'zonguldak-galeri', level: 'zonguldak', name: 'Maden Galerisi', from: 2, to: 3, par: 16.3, gold: 10 },
]

/** Kesitte yalnız yol kalır: toplananlar, konuşanlar, öteki bayraklar ve final işaretleri boşalır */
const STRIP = /[PEFC$!n?@&QGK]/g
/** elle çizilmiş parkurda kalkanlar: hatıra, pul, nazar */
const NO_ITEMS = /[C$!]/g

/** Bütün mücadeleler: şehirden kesilenler, Usta/Efsane/Kâbus, Öfke Parkurları ve Kaçış Odaları (kimlikle arama, skor ve hile önleme bunu kullanır) */
export const ALL_CHALLENGES: Challenge[] = [...CHALLENGES, ...MASTER_COURSES, ...RAGE_COURSES, ...ESCAPE_ROOMS, ...POWER_COURSES]
export { ESCAPE_ROOMS, MASTER_COURSES, RAGE_COURSES, POWER_COURSES }

/** altın süre: `gold` (fast-time) varsa o, yoksa çözücünün süresinden (kesit ve Usta Parkuru ×0,85; uzun Öfke Parkuru kendi süresi) */
export const goldOf = (c: Challenge) => c.gold ?? Math.ceil(c.par * (c.map && !c.id.startsWith('usta-') && !c.tier ? 1 : 0.85))

/** Efsane Parkurunu açmak için bitirilmesi gereken Usta Parkuru sayısı */
export const LEGEND_UNLOCK = 3

/** Kâbus Parkurunu açmak için bitirilmesi gereken Efsane Parkuru sayısı */
export const NIGHTMARE_UNLOCK = 3

/**
 * parkur açık mı: görünüş şehri bitmiş olmalı; Efsane ve Evren Parkuru ayrıca en az LEGEND_UNLOCK Usta Parkuru, Kâbus Parkuru en az
 * NIGHTMARE_UNLOCK Efsane Parkuru ister (saf)
 */
export function courseOpen(c: Challenge, finished: Set<string>, best: Record<string, number | undefined>): boolean {
  if (c.power) return true
  if (!finished.has(c.level)) return false
  if (c.tier === 'efsane' || c.tier === 'evren') return MASTER_COURSES.filter((m) => !m.tier && best[m.id]).length >= LEGEND_UNLOCK
  if (c.tier === 'kabus') return MASTER_COURSES.filter((m) => m.tier === 'efsane' && best[m.id]).length >= NIGHTMARE_UNLOCK
  return true
}

/** mekanik aileleri: bir parkurda kaç farklısı birleşiyor (zorluk puanı için) */
const MECH_GROUPS = ['{}', 'Y', 'MN', 'O', 'LR', 'X', '*', 'T', '4', '123', '56', 'KD', '78', '9', '0()', 'V', ';', 'AZ', 'W~', 'SB', 'HJ', 'iI', '<>', 'efhcuxj', '[]_', 'p']

/**
 * Elle çizilmiş parkurun ham zorluk puanı (saf, haritadan): tehlike yoğunluğu (diken, ok, tokmak, düşman / sütun), birleşen
 * mekanik ailesi sayısı, uzunluk ve altın süre. Yalnız aynı kademedeki parkurları sıralamak için anlamlıdır.
 */
export function courseScore(c: Challenge): number {
  if (!c.map) return 0
  const all = c.map.join('')
  const cols = c.map[0].length
  const hazards = (all.match(/[\^v<>Yefhcuxj]/g) ?? []).length
  const mechs = MECH_GROUPS.filter((g) => [...g].some((ch) => all.includes(ch))).length
  return (hazards / cols) * 100 + mechs * 3 + cols / 30 + goldOf(c) / 5
}

/**
 * Kademe içinde zorluk derecesi (1 Isınma, 2 Zor, 3 Acımasız): kademenin elle çizilmiş parkurları puana göre sıralanıp üçe
 * bölünür. Kesitte (şehrin zorluğu var) ve tek parkurlu kademede 0.
 */
export function courseStars(c: Challenge, pool: readonly Challenge[]): 0 | 1 | 2 | 3 {
  if (!c.map) return 0
  const same = pool.filter((o) => o.map && (o.tier ?? '') === (c.tier ?? '')).sort((a, b) => courseScore(a) - courseScore(b) || a.id.localeCompare(b.id))
  if (same.length < 2) return 0
  const i = same.findIndex((o) => o.id === c.id)
  return i < 0 ? 0 : ((Math.floor((i * 3) / same.length) + 1) as 1 | 2 | 3)
}

/** madalyalar (altın, gümüş, bronz; sn): gümüş altının 1,5 katı, bronz 2,2 katı */
export function challengeMedals(c: Challenge): [number, number, number] {
  const g = goldOf(c)
  return [g, Math.ceil(g * 1.5), Math.ceil(g * 2.2)]
}

export function challengeLevel(c: Challenge): LevelDef {
  const l = ALL_LEVELS.find((x) => x.id === c.level)!
  const medals = challengeMedals(c)
  // mücadelede hatıra, pul ve nazar toplanmaz (1 Aralık 2026, kullanıcı): elle çizilmiş parkurdan da kalkar, iş yalnız yoldur
  if (c.map) return { ...l, power: c.power, id: `mucadele-${c.id}`, name: c.name, map: c.map.map((r) => r.replace(NO_ITEMS, ' ')), medals, hints: [], npcs: [], finaleAt: undefined, wind: undefined }
  const door = Math.min(...l.map.map((r) => (r.includes('@') ? r.indexOf('@') : Infinity)))
  const flags: [number, number][] = []
  for (let x = 0; x < door; x++)
    for (let y = 0; y < l.map.length; y++) if (l.map[y][x] === 'F' || (flags.length === 0 && l.map[y][x] === 'P')) flags.push([x, y])
  // ilk eleman başlangıç (P) olmalı; P bayraklardan sağdaysa sırayı düzelt
  flags.sort((a, b) => a[0] - b[0])
  const start = flags[c.from]
  const end = flags[c.to] ?? [door, l.map.findIndex((r) => r[door] === '@')]
  const x0 = Math.max(0, start[0] - 2)
  const x1 = end[0] + 3
  const map = l.map.map((r, y) => {
    const row = r.slice(x0, x1).padEnd(x1 - x0, ' ').replace(STRIP, ' ').split('')
    if (y === start[1]) row[start[0] - x0] = 'P'
    if (y === end[1]) row[end[0] - x0] = 'E'
    return row.join('')
  })
  return { ...l, id: `mucadele-${c.id}`, name: c.name, map, medals, hints: [], npcs: [], finaleAt: undefined }
}
