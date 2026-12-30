import { HEROES, forHero, type AccessoryId, type Hero } from '@/game/accessories'
import { LOOK_AXES, inVitrin, lookKey, optionsFor, type Axis } from '@/game/looks'
import { ALL_LEVELS, FIRST_BOOK, LEVELS } from '@/game/levels'
import { draftCity } from './draft'
import { poolOrder, poolRows } from './poolOrder'
import { POWER_RULES, RAGE_PROVEN, REWARD_SCARVES, dayNum, hash, istanbulDay, mondayOf, ruleFits, shiftDay, tournamentIds, tournamentKey, tournamentWeek, weekMonday, type DailyRule } from './extras'

/**
 * Sürekli içerik: Günlük Görevler, Haftalık Görevler + Haftalık Sandık, Günün Vitrini, Sezon Yolu ve Haftanın Etkinliği.
 * Hepsi saf işlev ve yalnız tarihe bağlıdır (gün İstanbul saatiyle `istanbulDay`): sunucu ve istemci aynı sonucu bulur,
 * yayın gerekmeden her gün, hafta ve ay kendiliğinden yenilenir. Testleri tests/quests.test.ts.
 *
 * Kayıt iki alan: `gorev` (bugünün ve bu haftanın görev sayaçları; yeni gün/hafta kazanır, aynı dönemde büyük olan) ve
 * `odul` (dönem anahtarı → bit maskesi; birleşme VEYA). Para ve sezon puanı saklanmaz, `odul`dan hesaplanır: bulutla
 * birleşince alınmış ödül iki kez sayılmaz, cihazlar arasında kaybolmaz.
 *   `g:<gün>`        bit 0-2 günün görevleri, bit 3 günün üçü birden (bonus)
 *   `h:<pazartesi>`  bit 0-3 haftanın görevleri, bit 4 Haftalık Sandık
 *   `e:<pazartesi>`  bit 0-2 Haftanın Etkinliği'nin bitirilen şehirleri
 *   `v:<gün>:<yolcu>` bit 0-1 Günün Vitrini'nden indirimle alınanlar
 *   `t:<gün>`        bit 0 Yolcu Takvimi'nin günün damgası (o gün bir koşu bitti; ödülü art arda günlerden hesaplanır)
 *   `s:<pazartesi>`  bit 0 Haftanın Şehri bitirildi, bit 1 orada altın madalya (5 Aralık 2026)
 */

/* ── tarih ────────────────────────────────────────────────────────────────── */

// gün sırası, haftanın pazartesisi ve ISO haftanın pazartesisi lib/extras.ts'te (Haftalık Turnuva da kullanır)
export { mondayOf, weekMonday }
/** haftanın sırası (pazartesi başlar) */
const weekNum = (day: string) => Math.floor((dayNum(day) + 3) / 7)
/** haftanın ayı: perşembesinin ayı (ISO haftası gibi; hafta iki aya bölünmez) */
export const weekMonth = (monday: string) => shiftDay(monday, 3).slice(0, 7)

/**
 * Dönem dizisi: her dönem `k` farklı öğe seçer ve bir önceki dönemin hiçbirini almaz (art arda iki gün aynı görev gelmez).
 * Zincir sabit bir çapadan ilerler (Günün Üçlüsü'nün `chainPick` kalıbı): her çağrıda aynı sonuç, önbellekli. n ≥ 2k olmalı.
 */
// çapa oyunun ilk gününden önce: oyunun bütün tarihleri tek zincirdedir (çapadan önceki gün zinciri kendinden başlatır)
const ANCHOR = dayNum('2026-01-01')
const WEEK_ANCHOR = weekNum('2026-01-01')
const seqCache = new Map<string, number[][]>()
function periodPick(kind: string, idx: number, n: number, k: number, anchor: number, sizeAt: (i: number) => number = () => n): number[] {
  const start = Math.min(idx, anchor)
  const key = `${kind}:${n}:${k}:${start}`
  const seq = seqCache.get(key) ?? []
  let prev = seq.length ? seq[seq.length - 1] : []
  for (let i = start + seq.length; i <= idx; i++) {
    // özeti en küçük `k` öğe (eşitlikte sırası küçük olan). Her öğenin özeti bir kez alınır: sıralayan eski biçim zincirin her
    // gününde özeti yeniden alıyordu, Mağaza her geçen gün biraz daha geç açılıyordu (29 Aralık 2026)
    const size = Math.min(n, sizeAt(i))
    const marks: number[] = []
    for (let x = 0; x < size; x++) marks.push(hash(`${kind}:${i}:${x}`))
    const pick: number[] = []
    while (pick.length < k) {
      let best = -1
      for (let x = 0; x < size; x++) if ((best < 0 || marks[x] < marks[best]) && !prev.includes(x) && !pick.includes(x)) best = x
      if (best < 0) break
      pick.push(best)
    }
    seq.push(pick)
    prev = pick
  }
  seqCache.set(key, seq)
  return seq[idx - start]
}
/** haftalık dönem dizisi (`monday` haftanın pazartesisi): Kum Saati gibi haftalık seçimler aynı zinciri kullanır */
export const weekPick = (kind: string, monday: string, n: number, k: number) => periodPick(kind, weekNum(monday), n, k, WEEK_ANCHOR)

/* ── görevler ─────────────────────────────────────────────────────────────── */

/** Görevin ölçtüğü koşu: oyunun gerçekten tuttuğu sayılar (Game.tsx finish); Sakin Gezi ve Rahat Mod rapor edilmez */
type RunKind = 'sehir' | 'mucadele' | 'boss' | 'gunluk' | 'kural' | 'etkinlik' | 'kumsaati'
export interface RunReport {
  kind: RunKind
  /** şehir (Haftanın Etkinliği'nde hangi şehrin bittiği) */
  levelId?: string
  deaths: number
  dashes: number
  stomps: number
  jumps: number
  /** toplanan hatıra (şehir koşusunda) */
  items: number
  /** madalya: 0 yok, 1 bronz, 2 gümüş, 3 altın (şehir ve mücadele) */
  medal: 0 | 1 | 2 | 3
  /** Rahat Mod'da koşuldu: görev saymaz */
  relaxed: boolean
  /** Kum Saati'nde bitirilen kesit sayısı (koşu bitince bir kez bildirilir) */
  segments?: number
  /** kurallı koşunun kuralı (Günlük, Kurallı Koşu, Etkinlik) */
  rule?: DailyRule
}

export interface TaskDef {
  id: string
  /** Title Case Türkçe anahtar, {n} hedef (İngilizcesi lib/ui.en.ts) */
  text: string
  target: number
  /** bu koşu sayaca ne kadar ekler (`day`: koşunun İstanbul günü; tarihe bağlı görevler için, ör. Haftanın Şehri) */
  count: (r: RunReport, day?: string) => number
}

const city = (r: RunReport) => r.kind === 'sehir'
/** ilk defterin şehirleri. İkinci defter 31. şehirde açılır, yurt dışı defterlerinin ilk şehri herkese açıktır: görev ikisini de sayar,
 *  yeni oyuncu da günün bonusunu ve sandığı alabilir */
const FIRST = new Set(LEVELS.slice(0, FIRST_BOOK).map((l) => l.id))
const beyondFirst = (r: RunReport) => city(r) && !!r.levelId && !FIRST.has(r.levelId)
const kum = (r: RunReport) => (r.kind === 'kumsaati' ? (r.segments ?? 0) : 0)
/** Güç kuralıyla (Kanatlı, Hızlı Koşu, Süzülüş) biten kurallı koşu */
const power = (r: RunReport) => (r.kind === 'gunluk' || r.kind === 'kural' || r.kind === 'etkinlik') && !!r.rule && (POWER_RULES as DailyRule[]).includes(r.rule)
/** koşu, o günün haftasının Haftanın Şehri'nde biten şehir koşusu mu */
const weekCityRun = (r: RunReport, day?: string) => city(r) && !!day && !!r.levelId && r.levelId === cityOfWeek(mondayOf(day))
/** Günlük görev havuzu: yalnız oyunun ölçtüğü şeyler. Havuz yalnız sona eklenerek büyür (sıra değişirse seçim kayar). */
export const DAILY_TASKS: TaskDef[] = [
  { id: 'sehir', text: '{n} Şehir Bitir', target: 2, count: (r) => Number(city(r)) },
  { id: 'temiz', text: 'Bir Şehri Hiç Düşmeden Bitir', target: 1, count: (r) => Number(city(r) && r.deaths === 0) },
  { id: 'bas', text: '{n} Düşmana Bas', target: 5, count: (r) => r.stomps },
  { id: 'bronz', text: 'Bir Mücadelede Bronz Madalya Al', target: 1, count: (r) => Number(r.kind === 'mucadele' && r.medal >= 1) },
  { id: 'hatira', text: '{n} Hatıra Topla', target: 3, count: (r) => (city(r) ? r.items : 0) },
  { id: 'dashsiz', text: 'Bir Şehri Dash Atmadan Bitir', target: 1, count: (r) => Number(city(r) && r.dashes === 0) },
  { id: 'meydan', text: 'Günlük Meydan Okuma’yı Bitir', target: 1, count: (r) => Number(r.kind === 'gunluk') },
  { id: 'mucadele', text: '{n} Mücadele Bitir', target: 2, count: (r) => Number(r.kind === 'mucadele') },
  { id: 'kural', text: 'Kurallı Koşu ya da Sinir Bozucu Bitir', target: 1, count: (r) => Number(r.kind === 'kural' || r.kind === 'etkinlik') },
  { id: 'boss', text: 'Bir Boss Yen', target: 1, count: (r) => Number(city(r) || r.kind === 'boss') },
  { id: 'zipla', text: '{n} Kez Zıpla', target: 150, count: (r) => r.jumps },
  { id: 'gumus', text: 'Bir Şehirde Gümüş Madalya Al', target: 1, count: (r) => Number(city(r) && r.medal >= 2) },
  // 4 Aralık 2026: Kum Saati ve ikinci defter
  { id: 'kum', text: 'Kum Saati’nde {n} Kesit Bitir', target: 3, count: kum },
  { id: 'defter2', text: 'İkinci Defterden ya da Yurt Dışından Bir Şehir Bitir', target: 1, count: (r) => Number(beyondFirst(r)) },
  { id: 'temizm', text: 'Bir Mücadeleyi Hiç Düşmeden Bitir', target: 1, count: (r) => Number(r.kind === 'mucadele' && r.deaths === 0) },
  // 5 Aralık 2026: güç kuralları (seçime 7 Aralık'tan girer: DAILY_GROWTH)
  { id: 'guc', text: 'Güç Kuralıyla Bir Koşu Bitir', target: 1, count: (r) => Number(power(r)) },
  // 5 Aralık 2026: Haftanın Şehri ve ölçülen sayılar (seçime 8 Aralık'tan girer: DAILY_GROWTH)
  // Haftanın Şehri yeni oyuncuda kilitli olabilir: ikinci seçenek herkese açık (26 Aralık 2026)
  { id: 'haftasehir', text: 'Haftanın Şehrini ya da Günlük Meydan Okuma’yı Bitir', target: 1, count: (r, day) => Number(weekCityRun(r, day) || r.kind === 'gunluk') },
  { id: 'altin', text: 'Bir Şehirde Altın Madalya Al', target: 1, count: (r) => Number(city(r) && r.medal === 3) },
  { id: 'uchatira', text: 'Bir Şehirde Üç Hatırayı da Topla', target: 1, count: (r) => Number(city(r) && r.items >= 3) },
  { id: 'dash', text: '{n} Kez Dash At', target: 40, count: (r) => r.dashes },
  // seçime 21 Aralık'tan girer (DAILY_GROWTH); 29 Aralık 2026'ya dek akış zinciri görevinin yeriydi
  { id: 'gumusm', text: 'Bir Mücadelede Gümüş Madalya Al', target: 1, count: (r) => Number(r.kind === 'mucadele' && r.medal >= 2) },
]
/** Haftalık görev havuzu: günlüğün büyüğü */
export const WEEKLY_TASKS: TaskDef[] = [
  { id: 'sehir', text: '{n} Şehir Bitir', target: 8, count: (r) => Number(city(r)) },
  { id: 'altin', text: '{n} Altın Madalya Al', target: 3, count: (r) => Number((city(r) || r.kind === 'mucadele') && r.medal === 3) },
  { id: 'bas', text: '{n} Düşmana Bas', target: 40, count: (r) => r.stomps },
  { id: 'mucadele', text: '{n} Mücadele Bitir', target: 5, count: (r) => Number(r.kind === 'mucadele') },
  { id: 'hatira', text: '{n} Hatıra Topla', target: 15, count: (r) => (city(r) ? r.items : 0) },
  { id: 'boss', text: '{n} Boss Yen', target: 3, count: (r) => Number(city(r) || r.kind === 'boss') },
  { id: 'etkinlik', text: 'Haftanın Etkinliği’nde {n} Koşu Bitir', target: 2, count: (r) => Number(r.kind === 'etkinlik') },
  { id: 'meydan', text: '{n} Günlük Meydan Okuma Bitir', target: 3, count: (r) => Number(r.kind === 'gunluk') },
  { id: 'temiz', text: '{n} Şehri Hiç Düşmeden Bitir', target: 2, count: (r) => Number(city(r) && r.deaths === 0) },
  // 4 Aralık 2026: Kum Saati ve ikinci defter
  { id: 'kumtek', text: 'Kum Saati’nde Tek Koşuda {n} Kesit Bitir', target: 6, count: (r) => (kum(r) >= 6 ? 6 : 0) },
  { id: 'kum', text: 'Kum Saati’nde {n} Kesit Bitir', target: 20, count: kum },
  { id: 'defter2', text: 'İkinci Defterden ya da Yurt Dışından {n} Şehir Bitir', target: 4, count: (r) => Number(beyondFirst(r)) },
  // 5 Aralık 2026: güç kuralları (seçime 7 Aralık haftasından girer: WEEKLY_GROWTH)
  { id: 'guc', text: 'Güç Kurallarıyla {n} Koşu Bitir', target: 3, count: (r) => Number(power(r)) },
  // 5 Aralık 2026: Haftanın Şehri ve ölçülen sayılar (seçime 14 Aralık haftasından girer: WEEKLY_GROWTH)
  { id: 'haftasehir', text: 'Haftanın Şehrinde ya da Bir Mücadelede Altın Madalya Al', target: 1, count: (r, day) => Number((weekCityRun(r, day) || r.kind === 'mucadele') && r.medal === 3) },
  { id: 'uchatira', text: '{n} Şehirde Üç Hatırayı da Topla', target: 3, count: (r) => Number(city(r) && r.items >= 3) },
  { id: 'dash', text: '{n} Kez Dash At', target: 250, count: (r) => r.dashes },
  { id: 'zipla', text: '{n} Kez Zıpla', target: 900, count: (r) => r.jumps },
  // seçime 21 Aralık haftasından girer (WEEKLY_GROWTH); 29 Aralık 2026'ya dek akış zinciri görevinin yeriydi
  { id: 'gumusm', text: '{n} Mücadelede Gümüş Madalya Al', target: 3, count: (r) => Number(r.kind === 'mucadele' && r.medal >= 2) },
]
/** görev satırına dokununca açılan yer: görevin yapılacağı ekran (her görev kimliği burada yazar, `tests/quests.test.ts`) */
export type TaskPlace = 'yeni' | 'altinsiz' | 'eksik' | 'mucadele' | 'gunluk' | 'kural' | 'kum' | 'dunya' | 'etkinlik'
const TASK_PLACE: Record<string, TaskPlace> = {
  sehir: 'yeni', temiz: 'yeni', bas: 'yeni', dashsiz: 'yeni', boss: 'yeni', zipla: 'yeni', dash: 'yeni',
  gumus: 'altinsiz', altin: 'altinsiz', hatira: 'eksik', uchatira: 'eksik',
  bronz: 'mucadele', mucadele: 'mucadele', temizm: 'mucadele', gumusm: 'mucadele',
  meydan: 'gunluk', haftasehir: 'gunluk', kural: 'kural', guc: 'kural', kum: 'kum', kumtek: 'kum', defter2: 'dunya', etkinlik: 'etkinlik',
}
/** haftalık `haftasehir` altın madalya ister ve Günlük'ü saymaz: tek hakkı boşa harcatmasın diye Mücadeleler'e gider */
export const taskPlace = (id: string, weekly: boolean): TaskPlace | undefined => (weekly && id === 'haftasehir' ? 'mucadele' : TASK_PLACE[id])
export const DAILY_COUNT = 3
export const WEEKLY_COUNT = 4
/**
 * Havuz büyümesi: `[gün, o günden önceki havuz boyu]`, tarih sırasıyla. Sona eklenen görev yalnız yazılan günden (ya da o günün
 * haftasından) sonra seçime girer; geçmiş ve bugünkü seçim kaymaz, sayaçlar ve `g:`/`h:` bitleri aynı görevi gösterir.
 * Havuza görev ekleyince buraya yeni bir satır yaz (gün yarından ya da gelecek pazartesiden). Son satırın günü henüz gelmediyse
 * yeni satır gerekmez: o güne dek eski boy, o günden sonra havuzun tamamı (5 Aralık'ın güç görevleri 7 Aralık satırına bağlı).
 * 5 Aralık 2026 (Haftanın Şehri görevleri): günlükler 8 Aralık'tan, haftalıklar 14 Aralık haftasından.
 */
const DAILY_GROWTH: [string, number][] = [['2026-12-07', 12], ['2026-12-08', 16], ['2026-12-21', 20]]
const WEEKLY_GROWTH: [string, number][] = [['2026-12-07', 9], ['2026-12-14', 13], ['2026-12-21', 17]]
const poolAt = (growth: [string, number][], i: number, num: (day: string) => number) => growth.find(([day]) => i < num(day))?.[1] ?? Infinity

/** günün üç görevi (havuz sırası); art arda iki günde ortak görev yok */
export const dailyTasks = (day: string): TaskDef[] =>
  periodPick('gorev-g', dayNum(day), DAILY_TASKS.length, DAILY_COUNT, ANCHOR, (i) => poolAt(DAILY_GROWTH, i, dayNum)).map((i) => DAILY_TASKS[i])
/** haftanın dört görevi (`day` haftanın herhangi bir günü) */
export const weeklyTasks = (day: string): TaskDef[] =>
  periodPick('gorev-h', weekNum(day), WEEKLY_TASKS.length, WEEKLY_COUNT, WEEK_ANCHOR, (i) => poolAt(WEEKLY_GROWTH, i, weekNum)).map((i) => WEEKLY_TASKS[i])

/** Ödüller (Mağaza parçası) ve sezon puanı. Bir ay her gün oynayan ~200 parça kazanır: dolabın yarısı (game/accessories.ts closetPrice ~450). */
export const COINS = { task: 1, dayBonus: 1, weekTask: 3, chest: 8, eventCity: 2, weekCity: 3, weekCityGold: 3 }
export const POINTS = { task: 10, dayBonus: 15, weekTask: 25, chest: 40, eventCity: 15, weekCity: 20, weekCityGold: 20 }

/* ── kayıt ────────────────────────────────────────────────────────────────── */

/** bugünün ve bu haftanın sayaçları (slot sırasıyla); ödül değil, yalnız ilerleme */
export interface TaskProgress {
  day: string
  d: number[]
  week: string
  w: number[]
}
/** dönem anahtarı → bit maskesi (yukarıdaki biçimler) */
export type Rewards = Record<string, number>

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
const KEY_RE = new RegExp(`^([ghets]:\\d{4}-\\d{2}-\\d{2}|v:\\d{4}-\\d{2}-\\d{2}:(${HEROES.join('|')}))$`)
const bits = (n: number) => {
  let c = 0
  for (let x = n; x; x &= x - 1) c++
  return c
}

/** iki cihazın sayaçları: yeni gün (hafta) kazanır, aynı dönemde her slotun büyüğü */
export function mergeProgress(a: TaskProgress | null | undefined, b: TaskProgress | null | undefined, today = istanbulDay(new Date())): TaskProgress | null {
  if (!a || !b) return a ?? b ?? null
  // saati ileri alınmış cihazın kaydı gelecek tarih taşır: kazanırsa o güne dek her birleşmede bugünün görevleri silinirdi
  const past = (p: TaskProgress) => p.day <= shiftDay(today, 1)
  if (past(a) !== past(b)) return past(a) ? a : b
  const pick = (x: string, xs: number[], y: string, ys: number[]): [string, number[]] =>
    x === y ? [x, Array.from({ length: Math.max(xs.length, ys.length) }, (_, i) => Math.max(xs[i] ?? 0, ys[i] ?? 0))] : x > y ? [x, xs] : [y, ys]
  const [day, d] = pick(a.day, a.d, b.day, b.d)
  const [week, w] = pick(a.week, a.w, b.week, b.w)
  return { day, d, week, w }
}

/** iki cihazın ödülleri: anahtar başına VEYA (alınan hiçbir ödül kaybolmaz, iki kez de sayılmaz) */
export function mergeRewards(a: Rewards | null | undefined, b: Rewards | null | undefined): Rewards | undefined {
  if (!a || !b) return (a ?? b) || undefined
  const out: Rewards = { ...b }
  for (const [k, v] of Object.entries(a)) out[k] = (out[k] ?? 0) | v
  return out
}

/** buluttan gelen sayaçlar: bozuk tip ve uydurma sayı düşer */
export function cleanProgress(x: unknown): TaskProgress | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null
  const r = x as Record<string, unknown>
  const nums = (v: unknown, n: number) => (Array.isArray(v) ? v.slice(0, n).map((k) => (typeof k === 'number' && Number.isInteger(k) && k >= 0 ? Math.min(k, 100000) : 0)) : [])
  const day = typeof r.day === 'string' && DAY_RE.test(r.day) ? r.day : ''
  const week = typeof r.week === 'string' && DAY_RE.test(r.week) ? r.week : ''
  return { day, d: nums(r.d, DAILY_COUNT), week, w: nums(r.w, WEEKLY_COUNT) }
}

/** buluttan gelen ödüller: yalnız bilinen anahtar biçimleri ve 0-31 arası tam sayılar */
export function cleanRewards(x: unknown): Rewards | undefined {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined
  const out: Rewards = {}
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) if (KEY_RE.test(k) && typeof v === 'number' && Number.isInteger(v) && v > 0 && v < 32) out[k] = v
  return Object.keys(out).length ? out : undefined
}

/* ── koşu sonu ────────────────────────────────────────────────────────────── */

/** koşu sonunda biten şey: bildirim için (metin anahtarı + hedef, parça, sezon puanı) */
export interface TaskDone {
  text: string
  n: number
  coins: number
  points: number
}

/**
 * Bir koşunun görevlere etkisi (saf): sayaçlar ilerler, hedefe varan görev `odul`a yazılır; günün üçü bitince bonus, haftanın
 * dördü bitince sandık, etkinlik şehri bitince işareti. Değişiklik yoksa aynı nesneler döner (yazım gerekmez).
 */
export function applyRun(prog: TaskProgress | null | undefined, odul: Rewards | null | undefined, r: RunReport, day: string): { gorev: TaskProgress | null | undefined; odul: Rewards | null | undefined; done: TaskDone[] } {
  if (r.relaxed) return { gorev: prog, odul, done: [] }
  const monday = mondayOf(day)
  const done: TaskDone[] = []
  const out: Rewards = { ...(odul ?? {}) }
  let changedOdul = false
  const step = (key: string, defs: TaskDef[], counts: number[], coins: number, points: number, bonusBit: number, bonus: TaskDone) => {
    const next = defs.map((_, i) => counts[i] ?? 0)
    let mask = out[key] ?? 0
    defs.forEach((def, i) => {
      if (mask & (1 << i)) return
      next[i] = Math.min(def.target, next[i] + Math.max(0, def.count(r, day)))
      if (next[i] >= def.target) {
        mask |= 1 << i
        done.push({ text: def.text, n: def.target, coins, points })
      }
    })
    if ((mask & ((1 << defs.length) - 1)) === (1 << defs.length) - 1 && !(mask & (1 << bonusBit))) {
      mask |= 1 << bonusBit
      done.push(bonus)
    }
    if (mask !== (out[key] ?? 0)) ((out[key] = mask), (changedOdul = true))
    return next
  }
  const d = step(`g:${day}`, dailyTasks(day), prog?.day === day ? prog.d : [], COINS.task, POINTS.task, DAILY_COUNT, { text: 'Günün Görevleri Tamam', n: DAILY_COUNT, coins: COINS.dayBonus, points: POINTS.dayBonus })
  const w = step(`h:${monday}`, weeklyTasks(day), prog?.week === monday ? prog.w : [], COINS.weekTask, POINTS.weekTask, WEEKLY_COUNT, { text: 'Haftalık Sandık Açıldı', n: WEEKLY_COUNT, coins: COINS.chest, points: POINTS.chest })
  if (r.kind === 'etkinlik' && r.levelId) {
    const at = eventFor(monday).cities.indexOf(r.levelId)
    const key = `e:${monday}`
    if (at >= 0 && !((out[key] ?? 0) & (1 << at))) {
      out[key] = (out[key] ?? 0) | (1 << at)
      changedOdul = true
      done.push({ text: 'Etkinlik Şehri Bitti', n: 1, coins: COINS.eventCity, points: POINTS.eventCity })
    }
  }
  // Haftanın Şehri: o hafta herkesin öne çıkan şehri; bitirmek ve altın madalya birer kez ödül
  if (weekCityRun(r, day)) {
    const key = `s:${monday}`
    const was = out[key] ?? 0
    let mask = was | 1
    if (!(was & 1)) done.push({ text: 'Haftanın Şehri Bitti', n: 1, coins: COINS.weekCity, points: POINTS.weekCity })
    if (r.medal === 3 && !(was & 2)) {
      mask |= 2
      done.push({ text: 'Haftanın Şehrinde Altın', n: 1, coins: COINS.weekCityGold, points: POINTS.weekCityGold })
    }
    if (mask !== was) ((out[key] = mask), (changedOdul = true))
  }
  // Yolcu Takvimi: günün ilk biten koşusu damga basar; ödülü art arda damgalı günlerden (takvimin kaçıncı günü)
  const tk = `t:${day}`
  if (!((out[tk] ?? 0) & 1)) {
    out[tk] = (out[tk] ?? 0) | 1
    changedOdul = true
    const k = takvimDay(out, day)
    done.push({ text: k === TAKVIM_DAYS ? 'Yolcu Takvimi: Büyük Ödül' : 'Yolcu Takvimi: {n}. Gün', n: k, coins: TAKVIM_COINS[k - 1], points: 0 })
  }
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i])
  const progChanged = !prog || prog.day !== day || prog.week !== monday || !same(prog.d, d) || !same(prog.w, w)
  return { gorev: progChanged ? { day, d, week: monday, w } : prog, odul: changedOdul ? out : odul, done }
}

/** bugünün ve bu haftanın görev durumu (ekran için): her görev sayacı ve bitip bitmediği */
export function taskBoard(prog: TaskProgress | null | undefined, odul: Rewards | null | undefined, day: string) {
  const monday = mondayOf(day)
  const g = odul?.[`g:${day}`] ?? 0
  const h = odul?.[`h:${monday}`] ?? 0
  const row = (defs: TaskDef[], counts: number[], mask: number) => defs.map((def, i) => ({ def, have: mask & (1 << i) ? def.target : Math.min(def.target, counts[i] ?? 0), done: !!(mask & (1 << i)) }))
  return {
    daily: row(dailyTasks(day), prog?.day === day ? prog.d : [], g),
    dayBonus: !!(g & (1 << DAILY_COUNT)),
    weekly: row(weeklyTasks(day), prog?.week === monday ? prog.w : [], h),
    chest: !!(h & (1 << WEEKLY_COUNT)),
    monday,
  }
}

/* ── Haftalık Sandık ──────────────────────────────────────────────────────── */

const WEEK_SCARVES = REWARD_SCARVES.filter((s) => s.id.startsWith('hafta-'))
/** sandığın dönen ödülü: haftanın atkısı (art arda iki hafta aynı atkı gelmez) */
export const weekScarf = (monday: string) => WEEK_SCARVES[periodPick('sandik', weekNum(monday), WEEK_SCARVES.length, 1, WEEK_ANCHOR)[0]]

/* ── Sezon Yolu ───────────────────────────────────────────────────────────── */

/** her ay İstanbul saatiyle yeni sezon; adı ve teması aydan (her yıl aynı ay aynı tema) */
const SEASONS: { name: string; text: string }[] = [
  { name: 'Kar Sezonu', text: 'Dağlar beyaz, yollar kaygan: yılın ilk sayfası.' },
  { name: 'Lodos Sezonu', text: 'Deniz kabarır, rüzgâr tersten eser.' },
  { name: 'Cemre Sezonu', text: 'Cemre toprağa düştü, yollar ısınıyor.' },
  { name: 'Lale Sezonu', text: 'Bahçeler lale açtı, defter renklendi.' },
  { name: 'Hıdrellez Sezonu', text: 'Dilekler gül dalına, yolcular yola.' },
  { name: 'Kiraz Sezonu', text: 'Dallar kiraz dolu, günler uzun.' },
  { name: 'Deniz Sezonu', text: 'Kıyılar kalabalık, dalgalar serin.' },
  { name: 'Yayla Sezonu', text: 'Sis çekildi, yaylada çay demlendi.' },
  { name: 'Bağbozumu Sezonu', text: 'Üzümler toplandı, bağlar şenlikte.' },
  { name: 'Nar Sezonu', text: 'Narlar çatladı, yaprak kızardı.' },
  { name: 'Hazan Sezonu', text: 'Dökülen yapraklar yolu altın rengine boyadı.' },
  { name: 'Ayaz Sezonu', text: 'Gece ayaz, sabah kırağı: yıl bitiyor.' },
]
export const SEASON_TIERS = 25
export const TIER_STEP = 40
/** sezona özel atkının basamağı */
export const SCARF_TIER = 15
export const seasonOf = (month: string) => SEASONS[Number(month.slice(5, 7)) - 1] ?? SEASONS[0]
export const seasonScarf = (month: string) => REWARD_SCARVES.find((s) => s.id === `sezon-${month.slice(5, 7)}`)!
/** basamağın ödülü: atkı basamağı atkı, her beşinci 5 parça, son basamak 10, ötekiler 1 */
export const tierReward = (k: number): { coins: number; scarf: boolean } => (k === SCARF_TIER ? { coins: 0, scarf: true } : { coins: k === SEASON_TIERS ? 10 : k % 5 === 0 ? 5 : 1, scarf: false })

/** ödül anahtarının ayı ve sezon puanı: günlükler gününün ayına, haftalıklar perşembesinin ayına sayılır */
function keyMonthPoints(key: string, mask: number): [string, number] | null {
  const [kind, when] = key.split(':')
  if (kind === 'g') return [when.slice(0, 7), bits(mask & 7) * POINTS.task + (mask & 8 ? POINTS.dayBonus : 0)]
  if (kind === 'h') return [weekMonth(when), bits(mask & 15) * POINTS.weekTask + (mask & 16 ? POINTS.chest : 0)]
  if (kind === 'e') return [weekMonth(when), bits(mask & 7) * POINTS.eventCity]
  if (kind === 's') return [weekMonth(when), (mask & 1 ? POINTS.weekCity : 0) + (mask & 2 ? POINTS.weekCityGold : 0)]
  return null
}
/** ay ay sezon puanı */
export function seasonPoints(odul: Rewards | null | undefined): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(odul ?? {})) {
    const mp = keyMonthPoints(k, v)
    if (mp && mp[1]) out[mp[0]] = (out[mp[0]] ?? 0) + mp[1]
  }
  return out
}
/** puandan ulaşılan basamak (0-25) */
export const tierOf = (points: number) => Math.min(SEASON_TIERS, Math.floor(points / TIER_STEP))

/* ── para ve atkılar ──────────────────────────────────────────────────────── */

/** görevlerden, sandıktan, etkinlikten ve sezon basamaklarından kazanılan parça (iki yolcuya da tam; kayıttan hesaplanır) */
export function rewardCoins(odul: Rewards | null | undefined): number {
  let sum = 0
  for (const [k, v] of Object.entries(odul ?? {})) {
    const kind = k[0]
    if (kind === 'g') sum += bits(v & 7) * COINS.task + (v & 8 ? COINS.dayBonus : 0)
    else if (kind === 'h') sum += bits(v & 15) * COINS.weekTask + (v & 16 ? COINS.chest : 0)
    else if (kind === 'e') sum += bits(v & 7) * COINS.eventCity
    else if (kind === 's') sum += (v & 1 ? COINS.weekCity : 0) + (v & 2 ? COINS.weekCityGold : 0)
  }
  for (const pts of Object.values(seasonPoints(odul))) for (let k = 1; k <= tierOf(pts); k++) sum += tierReward(k).coins
  for (const k of Object.values(takvimDays(odul))) sum += TAKVIM_COINS[k - 1]
  return sum
}

/** Sezon Yolu'nun son basamağına (25) ilk kez varana açılan atkı (lib/extras.ts REWARD_SCARVES; renk atkısı, yeni çizim yok) */
export const PEAK_SCARF = 'sezon-zirve'
/** Aralık sezonunda bu basamaklara varana açılan yılbaşı atkıları (lib/extras.ts REWARD_SCARVES, `season: 'yilbasi'`) */
const YILBASI_SCARVES = [{ id: 'yilbasi-ladin', tier: 10 }, { id: 'yilbasi-kirmizi', tier: 20 }] as const
/** Haftanın Şehri'ni bu kadar ayrı haftada bitirene açılan atkı */
export const WEEK_CITY_SCARF = 'pusula'
export const WEEK_CITY_WEEKS = 4

/** açılmış ödül atkıları: sezonun 15. basamağına varılan ayların atkısı, açılan sandıkların haftalık atkısı ve süreklilik atkıları */
export function rewardScarves(odul: Rewards | null | undefined): Set<string> {
  const out = new Set<string>()
  for (const [month, pts] of Object.entries(seasonPoints(odul))) {
    if (tierOf(pts) >= SCARF_TIER) out.add(seasonScarf(month).id)
    if (tierOf(pts) >= SEASON_TIERS) out.add(PEAK_SCARF)
    if (month.endsWith('-12')) for (const y of YILBASI_SCARVES) if (tierOf(pts) >= y.tier) out.add(y.id)
  }
  for (const [k, v] of Object.entries(odul ?? {})) if (k.startsWith('h:') && v & 16) out.add(weekScarf(k.slice(2)).id)
  if (Object.values(takvimDays(odul)).includes(TAKVIM_DAYS)) out.add(TAKVIM_SCARF)
  if (weekCityWeeks(odul) >= WEEK_CITY_WEEKS) out.add(WEEK_CITY_SCARF)
  return out
}

/* ── Yolcu Takvimi ────────────────────────────────────────────────────────── */

/**
 * Günlük giriş takvimi: bir gün oyunu açıp bir koşu bitirmek (görevlerin saydığı her koşu; Sakin Gezi ve Rahat Mod saymaz)
 * o güne damga basar (`t:<gün>`). Art arda damgalı günler takvimde ilerler, yedinci gün büyük ödül, sonra takvim başa
 * döner; bir gün boş kalırsa birinci günden başlanır. Damganın kaçıncı gün olduğu saklanmaz, damgalı günlerden hesaplanır:
 * iki cihazın damgaları birleşince ödül iki kez sayılmaz, kaybolmaz.
 */
export const TAKVIM_DAYS = 7
/** takvim günlerinin parça ödülü (7. gün büyük ödül) */
export const TAKVIM_COINS = [1, 1, 1, 2, 2, 2, 5] as const
/** ilk yedi günü tamamlayana açılan ödül atkısı (lib/extras.ts REWARD_SCARVES; renk atkısı, yeni çizim yok) */
export const TAKVIM_SCARF = 'takvim-yolcu'

/** damgalı her günün takvimdeki sırası (1-7): art arda günler ilerler, boş gün başa döndürür */
export function takvimDays(odul: Rewards | null | undefined): Record<string, number> {
  const days = Object.keys(odul ?? {})
    .filter((k) => k.startsWith('t:') && (odul![k] & 1) === 1)
    .map((k) => k.slice(2))
    .sort()
  const out: Record<string, number> = {}
  let prev = ''
  let k = 0
  for (const d of days) {
    k = prev && shiftDay(prev, 1) === d ? (k % TAKVIM_DAYS) + 1 : 1
    out[d] = k
    prev = d
  }
  return out
}
/** damgalı günün takvimdeki sırası (yalnız ona dek olan günlere bakar; damgasızsa 0) */
function takvimDay(odul: Rewards, day: string): number {
  if (!((odul[`t:${day}`] ?? 0) & 1)) return 0
  let run = 1
  while (run < 400 && ((odul[`t:${shiftDay(day, -run)}`] ?? 0) & 1)) run++
  return ((run - 1) % TAKVIM_DAYS) + 1
}
/** takvimin bugünkü durumu (ekran için): bugün damgalı mı, bugün (ya da sıradaki koşu) takvimin kaçıncı günü */
export function takvimBoard(odul: Rewards | null | undefined, today: string): { stamped: boolean; day: number } {
  const o = odul ?? {}
  if ((o[`t:${today}`] ?? 0) & 1) return { stamped: true, day: takvimDay(o, today) }
  const y = takvimDay(o, shiftDay(today, -1))
  return { stamped: false, day: (y % TAKVIM_DAYS) + 1 }
}

/* ── Günün Vitrini ────────────────────────────────────────────────────────── */

/** vitrinde indirim oranı */
const DEAL_OFF = 0.35
export type Deal = { kind: 'acc'; id: AccessoryId; price: number; sale: number } | { kind: 'look'; axis: Axis; id: string; price: number; sale: number }
const sale = (price: number) => Math.max(1, Math.round(price * (1 - DEAL_OFF)))

/** yolcunun bugünkü vitrini: bir aksesuar ve bir ücretli görünüm seçeneği (her gün döner, fiyatlar Mağaza'dan türer) */
export function vitrinFor(day: string, hero: Hero): Deal[] {
  // ucuz öğede indirim bir parçaya bile varmaz: vitrine aksesuarın en az 5, görünümün en az 3 parçalıkları çıkar
  // sonradan eklenen öğe geçmiş günlerin havuzunu kaydırmaz (`inVitrin`): dealRefund eski günleri yeniden hesaplar
  const accs = forHero(hero).filter((a) => a.seals === undefined && a.price >= 5 && inVitrin(a, hero, day))
  const looks = LOOK_AXES.flatMap((a) => optionsFor(hero, a.id).filter((o) => o.price >= 3 && inVitrin(o, hero, day)).map((o) => ({ axis: a.id, o })))
  // art arda iki gün aynı öğe gelmez
  const a = accs[periodPick(`vitrin-a-${hero}`, dayNum(day), accs.length, 1, ANCHOR)[0]]
  const l = looks[periodPick(`vitrin-l-${hero}`, dayNum(day), looks.length, 1, ANCHOR)[0]]
  return [
    { kind: 'acc', id: a.id, price: a.price, sale: sale(a.price) },
    { kind: 'look', axis: l.axis, id: l.o.id, price: l.o.price, sale: sale(l.o.price) },
  ]
}
/** sahiplik anahtarı (owned) */
export const dealKey = (d: Deal, hero: Hero) => (d.kind === 'acc' ? `${hero}:${d.id}` : lookKey(hero, d.axis, d.id))
/**
 * Vitrin indirimi cüzdana geri yazılır: `walletOf` sahip olunan her şeyin tam fiyatını düşer, indirimle alınanın farkı burada
 * eklenir (yolcu başına). Fiyatı sonradan değişen öğede bugünkü fiyat sayılır.
 */
export function dealRefund(odul: Rewards | null | undefined, hero: Hero): number {
  let sum = 0
  for (const [k, v] of Object.entries(odul ?? {})) {
    if (!k.startsWith('v:') || !k.endsWith(`:${hero}`)) continue
    const deals = vitrinFor(k.slice(2, 12), hero)
    deals.forEach((d, i) => {
      if (v & (1 << i)) sum += d.price - d.sale
    })
  }
  return sum
}

/* ── Haftanın Etkinliği ───────────────────────────────────────────────────── */

/**
 * Her hafta bir Sinir Bozucu ya da güç kuralı (5 Aralık 2026) ve onun kanıtlandığı üç şehir (`ruleFits`: SLIPPERY_OK, HEAVY_OK… listeleri). Tek can ve
 * bayraksız kurallar etkinliğe girmez (üç şehirde fazla cezalı). Şehirler RAGE_PROVEN'dan, haftanın tohumuyla sıralanıp ilk üçü:
 * yeni bir şehir kanıt listesine eklenince yalnız sırası ilk üçe giren hafta değişir. Skor `etkinlik:<hafta>:<şehir>`.
 */
export const EVENT_RULES: DailyRule[] = [
  'kaygan', 'ters', 'coken', 'karanlik', 'basasagi', 'aynaekran', 'turbo', 'ay', 'firtina', 'gorunmez', 'hayalet', 'dar', 'kovala', 'agir', 'kisadash', 'afyok', 'deprem', ...POWER_RULES,
  // 5 Aralık 2026: Kaos ve günlük kurallardan cezalılar (Dash'siz yalnız NO_DASH_OK şehirlerinde: ruleFits)
  'kaos', 'hiz', 'ceza', 'hatira', 'dashsiz',
]
/**
 * Etkinlik havuzunun büyümesi (`DAILY_GROWTH` kalıbı): güç kuralları 7 Aralık 2026 haftasından, 5 Aralık'ın beş kuralı 14 Aralık
 * haftasından seçime girer; geçmiş haftalar kaymaz.
 */
const EVENT_GROWTH: [string, number][] = [['2026-12-07', 17], ['2026-12-14', 20]]
export interface WeekEvent {
  monday: string
  /** ISO hafta anahtarı (skor tablosu): "2026-H49" */
  week: string
  rule: DailyRule
  cities: [string, string, string]
}
const eventCache = new Map<string, WeekEvent>()
/** 81 il sürümünün 20 şehri (5 Aralık 2026): RAGE_PROVEN'a eklense de etkinlik havuzuna `LATE_CITY_FROM` haftasından önce girmez,
 *  yoksa geçmiş ve bugünkü haftanın şehirleri kayar (`tests/quests.test.ts` geçmiş haftaları sabitler). */
const LATE_CITIES = new Set(['sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
const LATE_CITY_FROM = '2026-12-14'
export function eventFor(monday: string): WeekEvent {
  const hit = eventCache.get(monday)
  if (hit) return hit
  const rule = EVENT_RULES[periodPick('etkinlik', weekNum(monday), EVENT_RULES.length, 1, WEEK_ANCHOR, (i) => poolAt(EVENT_GROWTH, i, weekNum))[0]]
  const pool = RAGE_PROVEN.filter((id) => monday >= LATE_CITY_FROM || !LATE_CITIES.has(id))
    .map((id) => LEVELS.find((l) => l.id === id))
    .filter((l) => !!l && ruleFits(rule, l))
  const cities = pool
    .map((l) => l!.id)
    .sort((a, b) => hash(`etkinlik:${monday}:${a}`) - hash(`etkinlik:${monday}:${b}`) || (a < b ? -1 : 1))
    .slice(0, 3) as [string, string, string]
  const ev = { monday, week: tournamentWeek(monday), rule, cities }
  eventCache.set(monday, ev)
  return ev
}
export const eventKey = (week: string, city: string) => `etkinlik:${week}:${city}`
/** ISO hafta anahtarından etkinlik (sunucu); bozuk anahtarda null */
export const eventOfWeek = (week: string) => {
  const m = weekMonday(week)
  return m ? eventFor(m) : null
}

/** cihazdaki etkinlik izi: yalnız bu haftanın en iyi skorları (Haftalık Turnuva'nın `TournamentMark` kalıbı) */
export interface EventMark {
  week: string
  best: Record<string, number>
}
export function markEvent(m: EventMark | null | undefined, week: string, cityId: string, scoreMs: number): { mark: EventMark; best: boolean } {
  const cur = m?.week === week ? m.best : {}
  const best = cur[cityId] === undefined || scoreMs < cur[cityId]
  return { mark: { week, best: best ? { ...cur, [cityId]: scoreMs } : cur }, best }
}
/** üç şehrin hepsi bitince toplam skor */
export function eventTotal(m: EventMark | null | undefined, ev: WeekEvent): number | null {
  if (m?.week !== ev.week) return null
  return ev.cities.every((c) => m.best[c] !== undefined) ? ev.cities.reduce((a, c) => a + m.best[c], 0) : null
}
/** iki cihazın izi: yeni hafta kazanır, aynı haftada şehir başına en iyisi */
export function mergeEvent(a: EventMark | null | undefined, b: EventMark | null | undefined): EventMark | null {
  if (!a || !b) return a ?? b ?? null
  if (a.week !== b.week) return a.week > b.week ? a : b
  const best = { ...b.best }
  for (const [k, v] of Object.entries(a.best)) best[k] = Math.min(v, best[k] ?? v)
  return { week: a.week, best }
}
export function cleanEvent(x: unknown): EventMark | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null
  const r = x as Record<string, unknown>
  if (typeof r.week !== 'string' || !/^\d{4}-H\d{2}$/.test(r.week) || !r.best || typeof r.best !== 'object') return null
  const best: Record<string, number> = {}
  for (const [k, v] of Object.entries(r.best as Record<string, unknown>)) if (LEVELS.some((l) => l.id === k) && typeof v === 'number' && Number.isInteger(v) && v > 0 && v < 3 * 3_600_000) best[k] = v
  return { week: r.week, best }
}

/* ── Haftanın Şehri ve Ayın Gezgini (5 Aralık 2026) ───────────────────────── */

/**
 * Haftanın Şehri: her hafta herkes için aynı, öne çıkan bir şehir (dönem zinciri: art arda iki hafta aynı şehir gelmez).
 * Havuz şehir sırasıyla büyür (`CITY_GROWTH`, `[pazartesi, o haftadan önceki havuz boyu]`; son satırın boyu üst sınırdır):
 * yeni şehirler `lib/poolOrder.ts` tablosundaki pazartesiden girer, geçmiş ve bu haftanın şehri kaymaz. Metni TASLAK olan şehir seçilmez: zincirde sıradaki
 * TASLAK olmayan şehre geçilir (yalnız TASLAK varken ve yalnız o hafta etkilenir). Havuz `poolOrder` sırasındadır (Türkiye,
 * sonra yurt dışı defterleri): Avrupa Defteri'nin 12 şehri 21 Aralık 2026 haftasından girer. Defter şehri kilitliyse Oyna kilitli.
 * Ödülü `odul['s:<pazartesi>']`; sıralaması sunucuda şehir koşusundan türer (`weekCityKey`), istemci ayrı skor göndermez.
 */
const CITY_GROWTH: [string, number][] = [['2026-12-14', 61], ['2026-12-21', 81], ...poolRows('9999-12-27')]
const CITY_ORDER = poolOrder(ALL_LEVELS)
const cityPoolAt = (i: number) => {
  const row = CITY_GROWTH.find(([day]) => i < weekNum(day)) ?? CITY_GROWTH[CITY_GROWTH.length - 1]
  return Math.min(ALL_LEVELS.length, row[1])
}
const weekCityCache = new Map<string, string>()
export function cityOfWeek(monday: string): string {
  const hit = weekCityCache.get(monday)
  if (hit) return hit
  const i = weekNum(monday)
  const size = cityPoolAt(i)
  // zincirin seçtiği şehir; TASLAK ise o haftanın sırasıyla ilk TASLAK olmayan (önceki haftanın şehri hariç)
  const [pick] = periodPick('haftasehir', i, CITY_GROWTH[CITY_GROWTH.length - 1][1], 1, WEEK_ANCHOR, cityPoolAt)
  let id = CITY_ORDER[pick]?.id
  if (!id || draftCity(CITY_ORDER[pick])) {
    // önceki hafta yalnız bu yedek yolda sorulur (havuzun TASLAK'sız ilk haftalarında özyineleme biter)
    const prev = i > WEEK_ANCHOR ? cityOfWeek(shiftDay(monday, -7)) : ''
    const alt = CITY_ORDER.slice(0, size)
      .filter((l) => !draftCity(l) && l.id !== prev)
      .sort((a, b) => hash(`haftasehir:${monday}:${a.id}`) - hash(`haftasehir:${monday}:${b.id}`) || (a.id < b.id ? -1 : 1))
    id = alt[0]?.id ?? LEVELS[0].id
  }
  weekCityCache.set(monday, id)
  return id
}
/** ISO hafta anahtarından Haftanın Şehri (sunucu); bozuk anahtarda null */
export const cityOfIsoWeek = (week: string) => {
  const m = weekMonday(week)
  return m ? cityOfWeek(m) : null
}
/** Haftanın Şehri tablosu: `haftasehir:<hafta>:<şehir>` (satır sunucuda şehir koşusundan yazılır) */
export const weekCityKey = (week: string, city: string) => `haftasehir:${week}:${city}`
/** Haftanın Şehri'nin bitirildiği ayrı hafta sayısı (`s:` anahtarları) */
const weekCityWeeks = (odul: Rewards | null | undefined) => Object.entries(odul ?? {}).filter(([k, v]) => k.startsWith('s:') && v & 1).length
/** bu haftanın Haftanın Şehri durumu (ekran için) */
export function weekCityBoard(odul: Rewards | null | undefined, day: string) {
  const monday = mondayOf(day)
  const mask = odul?.[`s:${monday}`] ?? 0
  return { monday, week: tournamentWeek(monday), city: cityOfWeek(monday), done: !!(mask & 1), gold: !!(mask & 2), weeks: weekCityWeeks(odul) }
}

/**
 * Ayın Gezgini: ayda en çok farklı şehir bitiren. Sunucu, doğrulanmış her şehir koşusunda `ayin:<YYYY-AA>:<şehir>` satırını
 * yazar (oyuncu + şehir + ay başına tek satır, en iyi süre); sıralama bu satırların sayısından (eşitse puan toplamı, sonra süre).
 */
export const monthCityKey = (month: string, city: string) => `ayin:${month}:${city}`
export const monthCityKeys = (month: string) => LEVELS.map((l) => monthCityKey(month, l.id))

/* ── Sezon Sıralaması (sunucu) ────────────────────────────────────────────── */

/**
 * Sezon Sıralaması yalnız sunucuda zaten doğrulanmış satırlardan hesaplanır (istemcinin bildirdiği puana güvenilmez): ayın
 * günlerinin `gunluk:`, `gunluk-m:`, `gunluk-b:` satırları ile ayın haftalarının (perşembesi o ayda) `turnuva:` ve `etkinlik:`
 * satırları; 5 Aralık 2026'dan Haftanın Şehri satırı da (`haftasehir:`, haftalık satır puanı). Satır başına puan aşağıda; bir haftanın
 * üç turnuva (ya da üç etkinlik) satırı birden varsa `full` eklenir.
 */
export const SEASON_BOARD = { gunluk: 30, mini: 15, boss: 15, week: 20, full: 30 }
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/
export const monthOk = (month: string) => MONTH_RE.test(month)
/** ayın sıralamaya giren tablo anahtarları */
export function seasonBoardKeys(month: string): string[] {
  const keys: string[] = []
  for (let d = `${month}-01`; d.slice(0, 7) === month; d = shiftDay(d, 1)) keys.push(`gunluk:${d}`, `gunluk-m:${d}`, `gunluk-b:${d}`)
  for (let m = mondayOf(`${month}-01`); m <= `${month}-31`; m = shiftDay(m, 7)) {
    if (weekMonth(m) !== month) continue
    const week = tournamentWeek(m)
    keys.push(...tournamentIds(week).map((id) => tournamentKey(week, id)), ...eventFor(m).cities.map((c) => eventKey(week, c)), weekCityKey(week, cityOfWeek(m)))
  }
  return keys
}
/** bir oyuncunun satır anahtarlarından sezon puanı (SQL'deki hesabın aynısı; test ve belge için) */
export function seasonBoardPoints(levels: string[]): number {
  let sum = 0
  const weeks = new Map<string, number>()
  for (const k of levels) {
    const [kind, per] = k.split(':')
    sum += kind === 'gunluk' ? SEASON_BOARD.gunluk : kind === 'gunluk-m' ? SEASON_BOARD.mini : kind === 'gunluk-b' ? SEASON_BOARD.boss : SEASON_BOARD.week
    if (kind === 'turnuva' || kind === 'etkinlik') weeks.set(`${kind}:${per}`, (weeks.get(`${kind}:${per}`) ?? 0) + 1)
  }
  for (const n of weeks.values()) if (n >= 3) sum += SEASON_BOARD.full
  return sum
}
