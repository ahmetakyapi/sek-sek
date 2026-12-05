import { CHALLENGES, type Challenge } from '@/game/challenges'
import { tournamentWeek } from './extras'
import { weekMonday, weekPick } from './gorevler'

/**
 * Kum Saati (4 Aralık 2026, Meydan Okuma ailesi): haftanın kesitleri arka arkaya, tek bir zaman bankasıyla. Koşu
 * `KUM_BANK` saniyeyle başlar; banka yalnız oynarken akar (mola saymaz), her biten kesit bankaya kesitin `par`ına bağlı
 * süre ekler. Kesitler bitince tur başa döner, her turda eklenen süre azalır (`KUM_GAIN`): kum er geç biter. Banka
 * sıfırlanınca koşu biter. Skor bitirilen kesit sayısı; eşitlikte bu kesitlerin toplam süresi (kısa olan önde).
 *
 * Haftanın kesitleri İstanbul saatiyle ISO haftasından (`weekPick`, Görevler'in dönem zinciri): herkes aynı sırayı görür,
 * art arda iki hafta ortak kesit yoktur. Skor `kumsaati:<hafta>` (sunucuda `kumCheck` doğrular, `kumEncode` tek sütuna yazar).
 * İlerlemeye, şehir ve mücadele rekorlarına dokunmaz. Saf mantık (DOM'suz, `tests/kumsaati.test.ts`); oyun akışı
 * `components/Game.tsx` `kumRef`, ekranlar `components/KumSaati.tsx`.
 */

/** başlangıç bankası (ms) */
export const KUM_BANK = 75_000
/** haftanın kesit sayısı (bir tur); havuzun yarısını geçemez (art arda iki hafta ortak kesit olmasın) */
export const KUM_SET = Math.min(9, Math.floor(CHALLENGES.length / 2))
/** tur başına bankaya eklenen pay: kesitin `par`ı × pay (son değer sonraki turların hepsinde) */
export const KUM_GAIN = [0.9, 0.7, 0.5, 0.3] as const
/** bir koşuda en çok bu kadar kesit: varılırsa "Kum Saati Tamam" (skorun tek sütuna yazımı da buna dayanır) */
export const KUM_MAX = 60
/** Modlar'da açılması için bitirilmiş mücadele sayısı */
export const KUM_UNLOCK = 3
/** tablo sütununda kesit sayısının basamağı (ms): toplam süre bundan kısa kalır */
const SLOT = 10_000_000

const byId = new Map(CHALLENGES.map((c) => [c.id, c]))

/** günün haftası (ISO, İstanbul): "2026-H49" */
export const kumWeek = (day: string) => tournamentWeek(day)
/** tablo anahtarı */
export const kumKey = (week: string) => `kumsaati:${week}`

/** haftanın kesitleri (bir turun sırası); bozuk hafta anahtarında boş */
export function kumOrder(week: string): string[] {
  const monday = weekMonday(week)
  if (!monday || KUM_SET < 1) return []
  return weekPick('kumsaati', monday, CHALLENGES.length, KUM_SET).map((i) => CHALLENGES[i].id)
}

/** `i`. kesit (0'dan): tur başa döner */
export const kumCourse = (ids: readonly string[], i: number): Challenge | undefined => byId.get(ids[i % ids.length])
/** `i`. kesitin turu (0 ilk tur) */
export const kumLap = (ids: readonly string[], i: number) => Math.floor(i / Math.max(1, ids.length))
/** `i`. kesit bitince bankaya eklenen süre (ms, tam saniye) */
export function kumBonusMs(ids: readonly string[], i: number): number {
  const c = kumCourse(ids, i)
  if (!c) return 0
  const gain = KUM_GAIN[Math.min(KUM_GAIN.length - 1, kumLap(ids, i))]
  return Math.ceil(c.par * gain) * 1000
}

/** süren koşu */
export interface KumRun {
  week: string
  ids: string[]
  /** biten kesit sayısı (sıradaki kesitin sırası) */
  i: number
  /** sıradaki kesit başlarken bankada kalan (ms) */
  bankMs: number
  /** biten kesitlerin toplam süresi (ms) */
  ms: number
  /** biten kesitlerin süreleri (ms) */
  splits: number[]
  deaths: number
}

export function startKum(week: string): KumRun | null {
  const ids = kumOrder(week)
  return ids.length ? { week, ids, i: 0, bankMs: KUM_BANK, ms: 0, splits: [], deaths: 0 } : null
}

/** kesitte geçen süreyle bankada kalan (ms; eksiye inmez) */
export const kumLeft = (r: KumRun, liveMs: number) => Math.max(0, r.bankMs - liveMs)
/** banka bitti mi */
export const kumOver = (r: KumRun, liveMs: number) => r.bankMs - liveMs <= 0

/** kesit bitti: süresi düşer, kesitin payı eklenir. Kesit bankadan uzun sürdüyse (aynı karede) sayılmaz: null */
export function kumNext(r: KumRun, courseMs: number, deaths: number): KumRun | null {
  const ms = Math.max(0, Math.round(courseMs))
  if (ms >= r.bankMs) return null
  return { ...r, i: r.i + 1, ms: r.ms + ms, bankMs: r.bankMs - ms + kumBonusMs(r.ids, r.i), splits: [...r.splits, ms], deaths: r.deaths + deaths }
}
/** en çok kesite varıldı: koşu kum bitmeden tamam */
export const kumDone = (r: KumRun) => r.i >= KUM_MAX

/* ── rekor ─────────────────────────────────────────────────────────────────── */

/** cihazdaki iz: yalnız bu haftanın en iyisi (kesit sayısı, o kesitlerin toplam süresi) */
export interface KumMark {
  week: string
  n: number
  ms: number
}
export const kumMark = (r: KumRun): KumMark | null => (r.i > 0 ? { week: r.week, n: r.i, ms: r.ms } : null)

/** iki skordan iyisi (aynı hafta): çok kesit, eşitse kısa süre */
export function betterKum(a: KumMark | null | undefined, b: KumMark | null | undefined): KumMark | null {
  if (!a) return b ?? null
  if (!b) return a
  if (a.n !== b.n) return a.n > b.n ? a : b
  return a.ms <= b.ms ? a : b
}
/** bu haftanın yeni rekoru mu (eski başka haftadansa her skor rekordur) */
export const isKumRecord = (mark: KumMark, old: KumMark | null | undefined) => !old || old.week !== mark.week || mark.n > old.n || (mark.n === old.n && mark.ms < old.ms)

/** iki cihazın izi: yeni hafta kazanır, aynı haftada iyisi */
export function mergeKum(a: KumMark | null | undefined, b: KumMark | null | undefined): KumMark | null {
  if (!a || !b) return a ?? b ?? null
  if (a.week !== b.week) return a.week > b.week ? a : b
  return betterKum(a, b)
}

/** buluttan gelen iz: bozuk tip ve olanaksız değer düşer */
export function cleanKum(x: unknown): KumMark | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null
  const { week, n, ms } = x as Record<string, unknown>
  if (typeof week !== 'string' || !/^\d{4}-H\d{2}$/.test(week)) return null
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > KUM_MAX) return null
  if (typeof ms !== 'number' || !Number.isInteger(ms) || ms <= 0 || ms >= SLOT) return null
  return { week, n, ms }
}

/* ── sunucu ────────────────────────────────────────────────────────────────── */

/**
 * Skor tablosu "en kısa süre önde" tutar (`least(time_ms)`): kesit sayısı ve toplam süre tek sayıya yazılır, büyük kesit
 * sayısı küçük sayı olur. Sıra, rekor ve "sıran" sorguları bu yüzden değişmeden çalışır; okurken `kumDecode`.
 */
export const kumEncode = (n: number, ms: number) => (KUM_MAX - n) * SLOT + ms
export const kumDecode = (v: number) => ({ n: KUM_MAX - Math.floor(v / SLOT), ms: v % SLOT })

/**
 * İstemcinin bildirdiği koşu fiziğe ve kum saatine sığıyor mu (sunucu; `minMs` kesitin hile önleme alt sınırı, ms).
 * Toplam süre ilk `n` kesitin alt sınırları toplamından kısa olamaz; `n`. kesit bitmeden banka bitmemiş olmalı: toplam
 * süre başlangıç bankası ile önceki kesitlerin paylarının toplamını geçemez. Sorun yoksa null, varsa kısa neden.
 */
export function kumCheck(week: string, n: unknown, ms: unknown, minMs: (c: Challenge) => number): string | null {
  const ids = kumOrder(week)
  if (!ids.length) return 'Geçersiz hafta'
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > KUM_MAX) return 'Geçersiz kesit sayısı'
  if (typeof ms !== 'number' || !Number.isInteger(ms) || ms <= 0 || ms >= SLOT) return 'Geçersiz süre'
  let floor = 0
  let bank = KUM_BANK
  for (let i = 0; i < n; i++) {
    floor += minMs(kumCourse(ids, i)!)
    if (i < n - 1) bank += kumBonusMs(ids, i)
  }
  if (ms < floor) return 'Bu süre kesitlerin en kısa yolundan bile hızlı'
  if (ms >= bank) return 'Bu süre kum saatine sığmıyor'
  return null
}
