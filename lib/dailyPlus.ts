/**
 * Günün Çeşitleri (Daily Variants, 21 Aralık 2026'dan): Günlük Meydan Okuma'nın yanında, aynı günden türeyen yedi ek koşu.
 * Hepsi yalnız tarihe bağlıdır (sunucu ve istemci aynı sonucu bulur; geçmiş günler kaymaz) ve serbest tekrardır:
 * sıralamalı klasik günlük tek haklı kalır (lib/extras.ts `dailyTaken`), çeşitlerin skoru yalnız o günün en iyisidir.
 *
 *  - Ayna (`ayna`, `gunluk-a:<gün>`): kanıtlanmış bir şehrin aynalanmış haritası (`MIRROR_PROVEN`), ham süre.
 *  - Boss Üçlüsü (`boss3`, `gunluk-r:<gün>`): üç boss arenası arka arkaya, süre ve düşüş birikir.
 *  - Çeşni (`cesni`, `gunluk-x:<gün>`): günün şehri + günün ek kuralı; isteğe bağlı, skor `TWIST_MULT` ile çarpılır.
 *  - Hasat (`hasat`, `gunluk-t:<gün>`): her şeyi toplayan öne geçer (toplananların süre indirimi iki kat).
 *  - Günün Parkurları (`sabah`, `ogle`, `gece`; `gunluk-p1..p3:<gün>`): o gün üretilen üç yeni harita (game/gunlukParkur.ts), ham süre.
 *
 * Skorlar `lib/antiCheat.ts` alt sınırıyla korunur; çeşit başına tablo anahtarı aşağıda.
 */
import { PARKUR_KINDS, PARKUR_NAME, parkurSehirleri, type ParkurKind } from '@/game/gunlukParkur'
import type { LevelDef } from '@/game/types'
import { PICKUP_SECONDS, chainPick, dailyBoss, dailyPoolSize, dailyRun, hash, pickupBonusMs, ruleFits, type DailyRule, type Pickups } from './extras'
import { poolOrder } from './poolOrder'

/** Çeşitlerin açıldığı ilk gün: önceki günlerde kart kilitli, sunucu satırı kabul etmez */
export const DAILY_PLUS_FROM = '2026-12-21'
export const plusOpen = (day: string) => !!day && day >= DAILY_PLUS_FROM

export type PlusMode = 'ayna' | 'boss3' | 'cesni' | 'hasat' | ParkurKind
export const PLUS_MODES: PlusMode[] = [...PARKUR_KINDS, 'ayna', 'boss3', 'cesni', 'hasat']
/** çeşit o gün üretilen bir parkur mu */
export const isParkur = (mode: PlusMode | null | undefined): mode is ParkurKind => (PARKUR_KINDS as readonly (string | null | undefined)[]).includes(mode)
/** skor tablosu anahtarının başı (`gunluk-a:2026-12-21`) */
export const PLUS_HEAD: Record<PlusMode, string> = { ayna: 'gunluk-a', boss3: 'gunluk-r', cesni: 'gunluk-x', hasat: 'gunluk-t', sabah: 'gunluk-p1', ogle: 'gunluk-p2', gece: 'gunluk-p3' }
export const plusKey = (mode: PlusMode, day: string) => `${PLUS_HEAD[mode]}:${day}`
/** tablo anahtarının başından çeşit; çeşit değilse null */
export const plusOfHead = (head: string): PlusMode | null => PLUS_MODES.find((m) => PLUS_HEAD[m] === head) ?? null

/**
 * Aynası çözücüyle baştan sona bitirilen şehirler (`npx tsx scripts/verify-mirror.ts <şehir>`;
 * 18 Aralık 2026: günlük havuzundaki 26 Çok Zor şehir, TASLAK yeni şehirler hariç; 19 Aralık 2026: Bergen, Montevideo, Salzburg, Şanghay, Taipei, Vancouver, Porto, Varanasi, Floransa, Oaxaca ile 36). SIRA DEĞİŞMEZ, yeni şehir yalnız sona eklenir ve `MIRROR_POOL` satırı yazılır.
 */
export const MIRROR_PROVEN: string[] = [
  'amasya', 'mugla', 'bayburt', 'agri', 'denizli', 'karabuk', 'aydin', 'elazig', 'sirnak', 'reykjavik', 'edinburgh', 'kopenhag', 'dubrovnik',
  'sevilla', 'krakov', 'neworleans', 'honolulu', 'quebec', 'cartagena', 'valparaiso', 'singapur', 'kathmandu', 'petra', 'hanoi', 'isfahan', 'dubai',
  'bergen', 'montevideo', 'salzburg', 'sanghay', 'taipei', 'vancouver', 'porto', 'varanasi', 'floransa', 'oaxaca',
]
/** `[gün, o günden önceki günlerin havuz boyu]`; son satır üst sınır. Yeni şehir: gelecek bir güne satır ekle (geçmiş seçim kaymasın) */
const MIRROR_POOL: [string, number][] = [['2026-12-21', 26], ['9999-12-31', 36]]
export const mirrorPoolSize = (day: string) => Math.min(MIRROR_PROVEN.length, (MIRROR_POOL.find(([d]) => day < d) ?? MIRROR_POOL[MIRROR_POOL.length - 1])[1])

/** Günün Aynası'nın şehri (`ALL_LEVELS` kimliği): ne dünkü ne de günün meydan okuma şehri; havuz boşsa null */
export function mirrorDaily(day: string, levels: LevelDef[]): string | null {
  const size = mirrorPoolSize(day)
  if (size < 2) return null
  const pool = MIRROR_PROVEN.slice(0, size)
  const i = chainPick('gunluk-a', day, size, (d) => pool.indexOf(dailyRun(d, levels).levelId))
  return pool[i]
}

/** Boss Üçlüsü'nün boss sayısı */
export const GAUNTLET_SIZE = 3
/**
 * Günün Boss Üçlüsü (`levels` dizinleri, Türkiye arenaları): ilki Günün Boss'u, ikisi günün tohumundan; üçü de farklı ve
 * günün meydan okuma şehrinden değil. Sıra koşu sırasıdır.
 */
export function dailyGauntlet(day: string, levels: LevelDef[], dailyLevels: LevelDef[] = levels): number[] {
  const first = dailyBoss(day, levels, dailyLevels)
  const classic = dailyRun(day, dailyLevels).levelId
  const out = [first]
  for (let k = 0; out.length < GAUNTLET_SIZE; k++) {
    const c = hash(`gunluk-r:${day}:${k}`) % levels.length
    if (!out.includes(c) && levels[c].id !== classic) out.push(c)
  }
  return out
}

/** Çeşni'nin aday kuralları: yalnız görünümü ya da fiziği oynatan, tek can ve bayraksız olmayanlar (süre skoru anlamlı kalır) */
export const TWIST_RULES: DailyRule[] = ['karanlik', 'basasagi', 'aynaekran', 'turbo', 'ay', 'firtina', 'gorunmez', 'hayalet', 'dar', 'agir', 'kisadash', 'afyok', 'deprem', 'kaygan', 'coken', 'ters', 'kovala']
/** çeşidin adı (TR anahtar; İngilizcesi lib/ui.en.ts) */
export const PLUS_NAME: Record<PlusMode, string> = { ayna: 'Günün Aynası', boss3: 'Boss Üçlüsü', cesni: 'Günün Çeşnisi', hasat: 'Hasat', ...PARKUR_NAME }

/** Çeşni skor çarpanı: ek kural isteğe bağlıdır, karşılığında skor %15 iyileşir (süre küçüldükçe iyi) */
export const TWIST_MULT = 0.85
/** Hasat'ın toplanan başına süre indirimi: günlükteki PICKUP_SECONDS'ın iki katı */
export const HARVEST_MULT = 2
/** Hasat'ta düşüş başına eklenen saniye */
export const HARVEST_DEATH_S = 5

/** Çeşni'nin kuralı: günün şehrine uyan bir ek kural (`TWIST_RULES` günlüğün kural havuzundan ayrıktır, klasik kuralla çakışmaz). Şehir `dailyRun(gün).levelId` */
export function dailyTwist(day: string, levels: LevelDef[]): DailyRule {
  const run = dailyRun(day, levels)
  const city = levels.find((l) => l.id === run.levelId)!
  const pool = TWIST_RULES.filter((r) => ruleFits(r, city))
  return pool[(hash(`gunluk-x:${day}`) >>> 3) % pool.length]
}

/**
 * Hasat'ın şehri: günün Çok Zor şehirlerinden (günlük havuzu), ne dünkü ne de günün meydan okuma şehri. `levels`: `ALL_LEVELS`.
 */
export function harvestCity(day: string, all: LevelDef[]): string {
  const levels = poolOrder(all)
  const n = dailyPoolSize(day, levels.length)
  const hard = levels.slice(0, n).filter((l) => l.difficulty === 'Çok Zor')
  const pool = hard.length > 1 ? hard : levels.slice(0, n)
  const i = chainPick('gunluk-t', day, pool.length, (d) => pool.findIndex((l) => l.id === dailyRun(d, levels).levelId))
  return pool[i].id
}

/** Çeşni skoru (ms): günlük net skor × çarpan, tam sayı. `daily` = `dailyScore(kural, süre, düşüş, hatıra, gün, toplananlar)` */
export const twistScore = (daily: number) => Math.round(daily * TWIST_MULT)

/** Hasat skoru (ms): süre + düşüş cezası − iki katı toplanan indirimi (sıfırın altına inmez) */
export const harvestScore = (rawMs: number, deaths: number, p: Pickups) => Math.max(0, rawMs + deaths * HARVEST_DEATH_S * 1000 - HARVEST_MULT * pickupBonusMs(p))
/** Hasat'ta bir şeyin değeri (sn): HUD ve ipucu metni için */
export const harvestSeconds = { item: PICKUP_SECONDS.item * HARVEST_MULT, stamp: PICKUP_SECONDS.stamp * HARVEST_MULT, charm: PICKUP_SECONDS.charm * HARVEST_MULT }

/** bir çeşidin günkü içeriği: şehir kimlikleri (Boss Üçlüsü'nde üç arena, Türkiye arenaları) ve Çeşni'nin kuralı */
export function plusToday(mode: PlusMode, day: string, levels: LevelDef[], bossLevels: LevelDef[] = levels): { levelIds: string[]; rule?: DailyRule } {
  if (mode === 'boss3') return { levelIds: dailyGauntlet(day, bossLevels, levels).map((i) => bossLevels[i].id) }
  if (mode === 'cesni') return { levelIds: [dailyRun(day, levels).levelId], rule: dailyTwist(day, levels) }
  if (isParkur(mode)) return { levelIds: parkurSehirleri(mode, day).map((l) => l.id) }
  const id = mode === 'ayna' ? mirrorDaily(day, levels) : harvestCity(day, levels)
  return { levelIds: id ? [id] : [] }
}
