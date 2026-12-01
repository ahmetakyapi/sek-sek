import type { Challenge } from '@/game/challenges'

/**
 * Parkur Zinciri (1 Aralık 2026): bir kademenin (Usta, Efsane, Kâbus) açık parkurları sabit sırayla arka arkaya koşulur.
 * Tek toplam süre, zincir boyunca beş can: her düşüş bir can yer (parkurda bayraklardan sürülür), can biterse zincir kopar.
 * Bitince toplam süre, kalan can ve parkur parkur ara süreler; kademe başına yerel rekor. Açık parkur kümesi oyuncudan
 * oyuncuya değiştiği için sunucu sıralaması yoktur. İlerlemeye, şehir ve mücadele rekorlarına dokunmaz.
 * Saf mantık (DOM'suz, `tests/chain.test.ts`); oyun akışı `components/Game.tsx` `chainRef`.
 */

export type ChainTier = 'usta' | 'efsane' | 'kabus'
export const CHAIN_TIERS: readonly ChainTier[] = ['usta', 'efsane', 'kabus']
/** zincir boyunca can */
export const CHAIN_LIVES = 5
/** buluttan gelen rekorun üst sınırları (olanaksız değer düşer) */
const MAX_MS = 6 * 3600_000
const MAX_COURSES = 60

/** parkurun kademesi: yalnız elle çizilmiş Usta Parkurları (`map` dolu) zincire girer; kesit ve Öfke Parkuru girmez */
export function tierOfCourse(c: Challenge): ChainTier | null {
  if (c.tier === 'efsane' || c.tier === 'kabus') return c.tier
  return c.map && c.id.startsWith('usta-') ? 'usta' : null
}

/** kademenin bütün parkurları, listedeki (sabit) sırayla */
export const tierCourses = (tier: ChainTier, courses: readonly Challenge[]) => courses.filter((c) => tierOfCourse(c) === tier)

/** zincirin parkurları: kademenin açık parkurları, sabit sırayla (açıklık çağırandan gelir: `courseOpen`) */
export const chainCourses = (tier: ChainTier, courses: readonly Challenge[], open: (c: Challenge) => boolean) => tierCourses(tier, courses).filter(open)

/** süren zincir */
export interface ChainRun {
  tier: ChainTier
  /** parkur kimlikleri, koşulacak sırayla */
  ids: string[]
  /** sıradaki (koşulan) parkur */
  i: number
  /** biten parkurların toplam süresi */
  ms: number
  lives: number
  deaths: number
  /** biten parkurların süreleri (ms), sırayla */
  splits: number[]
}

export function startChain(tier: ChainTier, ids: string[]): ChainRun {
  return { tier, ids: [...ids], i: 0, ms: 0, lives: CHAIN_LIVES, deaths: 0, splits: [] }
}

/** bir düşüş: bir can gider (en az 0) */
export const chainDeath = (r: ChainRun): ChainRun => ({ ...r, lives: Math.max(0, r.lives - 1), deaths: r.deaths + 1 })

/** sıradaki parkur bitti: süresi toplanır ve ara süre olur */
export function chainNext(r: ChainRun, courseMs: number): ChainRun {
  const ms = Math.max(0, Math.round(courseMs))
  return { ...r, i: r.i + 1, ms: r.ms + ms, splits: [...r.splits, ms] }
}

/** can bitti: zincir koptu */
export const chainBroken = (r: ChainRun) => r.lives <= 0
/** bütün parkurlar bitti (can kalmışken) */
export const chainDone = (r: ChainRun) => !chainBroken(r) && r.i >= r.ids.length

/** kademenin rekoru: biten zincirin süresi, kalan can ve kaç parkurdan oluştuğu */
export interface ChainMark {
  ms: number
  lives: number
  /** zincirdeki parkur sayısı (açık parkur arttıkça zincir uzar) */
  n: number
}
export type ChainMarks = Partial<Record<ChainTier, ChainMark>>

/** biten zincirden rekor adayı (kopmuş ya da bitmemiş zincir rekor olmaz) */
export const chainMark = (r: ChainRun): ChainMark | null => (chainDone(r) && r.ids.length > 0 ? { ms: r.ms, lives: r.lives, n: r.ids.length } : null)

/** iki rekordan iyisi: uzun zincir, eşitse kısa süre, o da eşitse çok can */
export function betterChain(a?: ChainMark | null, b?: ChainMark | null): ChainMark | null {
  if (!a) return b ?? null
  if (!b) return a
  if (a.n !== b.n) return a.n > b.n ? a : b
  if (a.ms !== b.ms) return a.ms < b.ms ? a : b
  return a.lives >= b.lives ? a : b
}

/** yeni rekor mu (eskisinden kesin iyi) */
export const isChainRecord = (mark: ChainMark, old?: ChainMark | null) => !old || (betterChain(mark, old) === mark && (mark.n !== old.n || mark.ms !== old.ms || mark.lives !== old.lives))

/** iki kaydın rekorları: kademe başına en iyisi korunur */
export function mergeChains(a?: ChainMarks | null, b?: ChainMarks | null): ChainMarks {
  const out: ChainMarks = {}
  for (const k of CHAIN_TIERS) {
    const m = betterChain(a?.[k], b?.[k])
    if (m) out[k] = m
  }
  return out
}

function cleanMark(v: unknown): ChainMark | null {
  if (!v || typeof v !== 'object') return null
  const { ms, lives, n } = v as Record<string, unknown>
  if (typeof ms !== 'number' || typeof lives !== 'number' || typeof n !== 'number') return null
  if (!(ms > 0) || ms > MAX_MS || !Number.isInteger(lives) || lives < 1 || lives > CHAIN_LIVES || !Number.isInteger(n) || n < 1 || n > MAX_COURSES) return null
  return { ms: Math.round(ms), lives, n }
}

/** buluttan gelen rekorları temizler: bilinmeyen kademe ve bozuk değer düşer */
export function cleanChains(v: unknown): ChainMarks | undefined {
  if (!v || typeof v !== 'object') return undefined
  const out: ChainMarks = {}
  for (const k of CHAIN_TIERS) {
    const m = cleanMark((v as Record<string, unknown>)[k])
    if (m) out[k] = m
  }
  return out
}
