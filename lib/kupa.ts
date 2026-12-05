/**
 * Bölge Kupası (5 Aralık 2026): Türkiye'nin yedi coğrafi bölgesi için kupa koşusu. Bir bölgenin bitirilmiş (ve TASLAK
 * olmayan) şehirlerinden en çok `KUPA_MAX` ayak arka arkaya koşulur: ayaklar sırayla boss arenası ve (şehrin varsa)
 * mücadele kesiti. Tek toplam süre; düşüş koşuyu bitirmez ama madalyayı düşürür (Altın düşüşsüz, Gümüş en çok
 * `KUPA_SILVER` düşüş, Bronz bitirmek). Rekor bölge başına (çok ayak, sonra iyi madalya, sonra kısa süre), bulutla birleşir.
 * Ayaklar oyuncunun bitirdiği şehirlere göre değiştiği için sunucu sıralaması yoktur (Boss Kulesi ve Parkur Zinciri gibi).
 * İlerlemeye, şehir, boss ve mücadele rekorlarına dokunmaz. Saf mantık (DOM'suz, `tests/kupa.test.ts`); oyun akışı
 * `components/Game.tsx` `kupaRef`, ekranlar `components/Kupa.tsx`.
 */

import type { LevelDef } from '@/game/types'
import { draftCity } from './draft'

export type RegionId = 'marmara' | 'ege' | 'akdeniz' | 'ic' | 'karadeniz' | 'dogu' | 'guneydogu'

export interface Region {
  id: RegionId
  /** Türkçe ad (arayüz `t()` ile çevirir) */
  name: string
  /** bölgenin rengi (kart şeridi, harita noktası) */
  tone: string
  /** il kimlikleri (`scripts/iller.ts` ve `LEVELS` kimlikleriyle aynı), plaka sırasıyla */
  cities: readonly string[]
}

/** Yedi coğrafi bölge ve 81 il (resmî bölge ayrımı); henüz TASLAK olan şehirler de yazılıdır, seçime `draftCity` ile girmez */
export const REGIONS: readonly Region[] = [
  { id: 'marmara', name: 'Marmara', tone: '#8f9bff', cities: ['balikesir', 'bilecik', 'bursa', 'canakkale', 'edirne', 'istanbul', 'kirklareli', 'kocaeli', 'sakarya', 'tekirdag', 'yalova'] },
  { id: 'ege', name: 'Ege', tone: '#5ad6c6', cities: ['afyon', 'aydin', 'denizli', 'izmir', 'kutahya', 'manisa', 'mugla', 'usak'] },
  { id: 'akdeniz', name: 'Akdeniz', tone: '#ff9a7a', cities: ['adana', 'antalya', 'burdur', 'hatay', 'isparta', 'mersin', 'kahramanmaras', 'osmaniye'] },
  { id: 'ic', name: 'İç Anadolu', tone: '#ffcc66', cities: ['ankara', 'cankiri', 'eskisehir', 'kayseri', 'kirsehir', 'konya', 'nevsehir', 'nigde', 'sivas', 'yozgat', 'aksaray', 'karaman', 'kirikkale'] },
  { id: 'karadeniz', name: 'Karadeniz', tone: '#8fe3a6', cities: ['amasya', 'artvin', 'bolu', 'corum', 'giresun', 'gumushane', 'kastamonu', 'ordu', 'rize', 'samsun', 'sinop', 'tokat', 'trabzon', 'zonguldak', 'bayburt', 'bartin', 'karabuk', 'duzce'] },
  { id: 'dogu', name: 'Doğu Anadolu', tone: '#c9a7ff', cities: ['agri', 'bingol', 'bitlis', 'elazig', 'erzincan', 'erzurum', 'hakkari', 'kars', 'malatya', 'mus', 'tunceli', 'van', 'ardahan', 'igdir'] },
  { id: 'guneydogu', name: 'Güneydoğu Anadolu', tone: '#ffb36b', cities: ['adiyaman', 'diyarbakir', 'gaziantep', 'mardin', 'siirt', 'sanliurfa', 'batman', 'sirnak', 'kilis'] },
]
export const REGION_IDS: readonly RegionId[] = REGIONS.map((r) => r.id)
export const regionById = (id: RegionId) => REGIONS.find((r) => r.id === id)!

const REGION_OF: Record<string, RegionId> = Object.fromEntries(REGIONS.flatMap((r) => r.cities.map((c) => [c, r.id])))
/** şehrin bölgesi (bilinmeyen kimlikte null) */
export const regionOf = (cityId: string): RegionId | null => REGION_OF[cityId] ?? null

/** kupada en çok ayak */
export const KUPA_MAX = 5
/** kupanın açılması için bölgede bitirilmiş şehir */
export const KUPA_NEED = 2
/** Gümüş madalyada en çok düşüş */
export const KUPA_SILVER = 3

export type KupaLeg = { kind: 'boss'; level: string } | { kind: 'kesit'; level: string; id: string }

export interface KupaCity {
  id: string
  /** şehrin mücadele kesiti (varsa ilki) */
  kesit?: string
}

/**
 * Bölgenin kupaya girebilen şehirleri, oyun sırasıyla: bitirilmiş (`done`) ve metni TASLAK olmayan (`draftCity`).
 * `kesitOf` şehrin mücadele kesitini verir (CHALLENGES'tan ilki; çağıran verir, bu dosya oyun verisi yüklemez).
 */
export function kupaCities(region: RegionId, levels: readonly LevelDef[], done: (id: string) => boolean, kesitOf: (id: string) => string | undefined): KupaCity[] {
  const ids = new Set(regionById(region).cities)
  return levels.filter((l) => ids.has(l.id) && done(l.id) && !draftCity(l)).map((l) => ({ id: l.id, kesit: kesitOf(l.id) }))
}

/** sıralı listeden en çok `max` öğe, uçlar dahil eşit aralıkla (bölgenin her yanından) */
function spread<T>(xs: readonly T[], max: number): T[] {
  if (xs.length <= max) return [...xs]
  return Array.from({ length: max }, (_, k) => xs[Math.round((k * (xs.length - 1)) / (max - 1))])
}

/**
 * Kupanın ayakları: bölgenin bitirilmiş, TASLAK olmayan şehirleri (çağıran süzer, oyun sırasıyla verir) içinden en çok
 * `KUPA_MAX` şehir, eşit aralıkla. Çift sıradaki ayak boss arenası, tek sıradaki ayak şehrin kesiti (kesiti yoksa boss).
 * Bölgede `KUPA_NEED`den az şehir varsa kupa yoktur (boş dizi).
 */
export function kupaLegs(cities: readonly KupaCity[]): KupaLeg[] {
  if (cities.length < KUPA_NEED) return []
  return spread(cities, KUPA_MAX).map((c, i): KupaLeg => (i % 2 === 1 && c.kesit ? { kind: 'kesit', level: c.id, id: c.kesit } : { kind: 'boss', level: c.id }))
}

/** süren kupa */
export interface KupaRun {
  region: RegionId
  legs: KupaLeg[]
  /** sıradaki (koşulan) ayak */
  i: number
  /** biten ayakların toplam süresi */
  ms: number
  deaths: number
  /** biten ayakların süreleri (ms), sırayla */
  splits: number[]
}

export const startKupa = (region: RegionId, legs: KupaLeg[]): KupaRun => ({ region, legs: [...legs], i: 0, ms: 0, deaths: 0, splits: [] })

/** sıradaki ayak bitti: süresi ve düşüşü toplanır */
export function kupaNext(r: KupaRun, legMs: number, legDeaths: number): KupaRun {
  const ms = Math.max(0, Math.round(legMs))
  return { ...r, i: r.i + 1, ms: r.ms + ms, deaths: r.deaths + Math.max(0, Math.round(legDeaths)), splits: [...r.splits, ms] }
}

export const kupaDone = (r: KupaRun) => r.legs.length > 0 && r.i >= r.legs.length

/** 3 Altın (düşüşsüz), 2 Gümüş (en çok `KUPA_SILVER` düşüş), 1 Bronz (bitirmek) */
export type KupaMedal = 1 | 2 | 3
export const kupaMedal = (deaths: number): KupaMedal => (deaths <= 0 ? 3 : deaths <= KUPA_SILVER ? 2 : 1)
export const MEDAL_NAME: Record<KupaMedal, string> = { 3: 'Altın Kupa', 2: 'Gümüş Kupa', 1: 'Bronz Kupa' }

/** bölgenin rekoru */
export interface KupaMark {
  ms: number
  deaths: number
  /** kupadaki ayak sayısı (bölgede şehir bittikçe kupa büyür) */
  n: number
  medal: KupaMedal
}
export type KupaMarks = Partial<Record<RegionId, KupaMark>>

/** biten kupadan rekor adayı */
export const kupaMark = (r: KupaRun): KupaMark | null => (kupaDone(r) ? { ms: r.ms, deaths: r.deaths, n: r.legs.length, medal: kupaMedal(r.deaths) } : null)

/** iki rekordan iyisi: çok ayak, eşitse iyi madalya, o da eşitse kısa süre */
export function betterKupa(a?: KupaMark | null, b?: KupaMark | null): KupaMark | null {
  if (!a) return b ?? null
  if (!b) return a
  if (a.n !== b.n) return a.n > b.n ? a : b
  if (a.medal !== b.medal) return a.medal > b.medal ? a : b
  return a.ms <= b.ms ? a : b
}

/** yeni rekor mu (eskisinden kesin iyi) */
export const isKupaRecord = (mark: KupaMark, old?: KupaMark | null) => !old || (betterKupa(mark, old) === mark && (mark.n !== old.n || mark.medal !== old.medal || mark.ms !== old.ms))

/** iki kaydın kupaları: bölge başına en iyisi korunur */
export function mergeKupa(a?: KupaMarks | null, b?: KupaMarks | null): KupaMarks {
  const out: KupaMarks = {}
  for (const k of REGION_IDS) {
    const m = betterKupa(a?.[k], b?.[k])
    if (m) out[k] = m
  }
  return out
}

/** buluttan gelen rekorun üst sınırları (olanaksız değer düşer) */
const MAX_MS = 3 * 3600_000
const MAX_DEATHS = 9999

function cleanMark(v: unknown): KupaMark | null {
  if (!v || typeof v !== 'object') return null
  const { ms, deaths, n } = v as Record<string, unknown>
  if (typeof ms !== 'number' || typeof deaths !== 'number' || typeof n !== 'number') return null
  if (!(ms > 0) || ms > MAX_MS || !Number.isInteger(deaths) || deaths < 0 || deaths > MAX_DEATHS || !Number.isInteger(n) || n < 1 || n > KUPA_MAX) return null
  // madalya düşüşten türer: buluttan gelen değere güvenilmez
  return { ms: Math.round(ms), deaths, n, medal: kupaMedal(deaths) }
}

/** buluttan gelen kupaları temizler: bilinmeyen bölge ve bozuk değer düşer */
export function cleanKupa(v: unknown): KupaMarks | undefined {
  if (!v || typeof v !== 'object') return undefined
  const out: KupaMarks = {}
  for (const k of REGION_IDS) {
    const m = cleanMark((v as Record<string, unknown>)[k])
    if (m) out[k] = m
  }
  return out
}

/** Türkiye Kupası özeti: kaç bölgede hangi madalya (Modlar kutucuğu ve kurulum başlığı) */
export function kupaTally(marks?: KupaMarks | null): { gold: number; silver: number; bronze: number; regions: number } {
  const ms = REGION_IDS.map((k) => marks?.[k]).filter((m): m is KupaMark => !!m)
  return { gold: ms.filter((m) => m.medal === 3).length, silver: ms.filter((m) => m.medal === 2).length, bronze: ms.filter((m) => m.medal === 1).length, regions: ms.length }
}
