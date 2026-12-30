import { tournamentFor, tournamentIds } from '../lib/extras'
import { HEROES } from '../game/accessories'
import { describe, expect, it } from 'vitest'
import { walletOf } from '../game/accessories'
import { FIRST_BOOK, LEVELS, ALL_LEVELS } from '../game/levels'
import { REWARD_SCARVES, ruleFits, scarfFor, shiftDay, tournamentWeek } from '../lib/extras'
import { draftCity } from '../lib/quiz'
import {
  COINS,
  PEAK_SCARF,
  WEEK_CITY_SCARF,
  WEEK_CITY_WEEKS,
  DAILY_COUNT,
  DAILY_TASKS,
  EVENT_RULES,
  POINTS,
  SCARF_TIER,
  SEASON_TIERS,
  taskPlace,
  TAKVIM_COINS,
  TAKVIM_DAYS,
  TAKVIM_SCARF,
  TIER_STEP,
  WEEKLY_TASKS,
  WEEKLY_COUNT,
  applyRun,
  cleanEvent,
  cleanProgress,
  cleanRewards,
  cityOfIsoWeek,
  cityOfWeek,
  dailyTasks,
  dealRefund,
  eventFor,
  eventOfWeek,
  eventTotal,
  markEvent,
  mergeEvent,
  mergeProgress,
  mergeRewards,
  mondayOf,
  monthCityKey,
  monthCityKeys,
  rewardCoins,
  rewardScarves,
  seasonBoardKeys,
  seasonBoardPoints,
  seasonOf,
  seasonPoints,
  takvimBoard,
  takvimDays,
  taskBoard,
  tierOf,
  tierReward,
  vitrinFor,
  weekMonday,
  weekMonth,
  weekCityBoard,
  weekCityKey,
  weekScarf,
  weeklyTasks,
  type RunReport,
} from '../lib/quests'
import { cleanIncoming, clearProgress, defaultSave, mergeSaves, normalizeSave } from '../lib/storage'

const run = (over: Partial<RunReport> = {}): RunReport => ({ kind: 'sehir', deaths: 0, dashes: 0, stomps: 0, jumps: 0, items: 0, medal: 0, relaxed: false, ...over })
/** bütün görevleri bitiren koşu: her sayaçta bol */
const huge = (kind: RunReport['kind']) => run({ kind, stomps: 999, jumps: 999, items: 3, medal: 3, levelId: 'istanbul', segments: 99 })
/** ikinci defterden bir şehir koşusu */
const huge2 = () => run({ kind: 'sehir', stomps: 999, jumps: 999, items: 3, medal: 3, levelId: LEVELS[FIRST_BOOK].id })
const DAYS = Array.from({ length: 120 }, (_, i) => shiftDay('2026-11-01', i))

describe('görev seçimi', () => {
  it('deterministik: aynı gün hep aynı üç görev, aynı hafta aynı dört görev (önbellek sonucu değiştirmez)', () => {
    const a = dailyTasks('2026-12-03').map((t) => t.id)
    for (const d of DAYS) dailyTasks(d)
    expect(dailyTasks('2026-12-03').map((t) => t.id)).toEqual(a)
    expect(a).toHaveLength(DAILY_COUNT)
    expect(new Set(a).size).toBe(DAILY_COUNT)
    // haftanın her günü aynı haftalık görevleri verir
    const w = weeklyTasks('2026-11-30').map((t) => t.id)
    for (let i = 0; i < 7; i++) expect(weeklyTasks(shiftDay('2026-11-30', i)).map((t) => t.id)).toEqual(w)
    expect(new Set(w).size).toBe(WEEKLY_COUNT)
  })

  it('art arda iki günde ortak görev yok; art arda iki haftada da', () => {
    for (const d of DAYS) {
      const today = new Set(dailyTasks(d).map((t) => t.id))
      expect(dailyTasks(shiftDay(d, 1)).some((t) => today.has(t.id))).toBe(false)
    }
    for (let m = mondayOf(DAYS[0]); m < DAYS[DAYS.length - 1]; m = shiftDay(m, 7)) {
      const now = new Set(weeklyTasks(m).map((t) => t.id))
      expect(weeklyTasks(shiftDay(m, 7)).some((t) => now.has(t.id))).toBe(false)
    }
    // havuzun hepsi zamanla gelir
    const seen = new Set(DAYS.flatMap((d) => dailyTasks(d).map((t) => t.id)))
    expect(seen.size).toBe(DAILY_TASKS.length)
  })

  it('hafta: pazartesi başlar, ayı perşembesinden; ISO anahtarından pazartesi bulunur', () => {
    expect(mondayOf('2026-12-03')).toBe('2026-11-30')
    expect(mondayOf('2026-11-30')).toBe('2026-11-30')
    expect(mondayOf('2026-12-06')).toBe('2026-11-30')
    expect(weekMonth('2026-11-30')).toBe('2026-12')
    expect(weekMonth('2026-12-28')).toBe('2026-12')
    expect(weekMonday(tournamentWeek('2026-12-03'))).toBe('2026-11-30')
    expect(weekMonday('2027-H01')).toBe(mondayOf('2027-01-04'))
    expect(weekMonday('2026-H99')).toBeNull()
    expect(weekMonday('kötü')).toBeNull()
  })
})

describe('koşu sonu ve ödül', () => {
  it('sayaç ilerler, hedefe varınca ödül anahtarına yazılır; aynı görev iki kez ödül vermez', () => {
    const day = '2026-12-03'
    let gorev = null as ReturnType<typeof applyRun>['gorev']
    let odul = undefined as ReturnType<typeof applyRun>['odul']
    const first = applyRun(gorev, odul, huge('sehir'), day)
    gorev = first.gorev
    odul = first.odul
    const tasks = dailyTasks(day)
    const board = taskBoard(gorev, odul, day)
    // şehir koşusunun bitirdiği günlükler işaretlendi, bitmeyenin sayacı hedefi aşmaz
    for (const row of board.daily) expect(row.have).toBeLessThanOrEqual(row.def.target)
    const doneNow = first.done.length
    expect(doneNow).toBeGreaterThan(0)
    // aynı koşu yeniden: bitmiş görev yeniden sayılmaz
    const again = applyRun(gorev, odul, huge('sehir'), day)
    expect(again.done.every((d) => !first.done.some((f) => f.text === d.text && f.n === d.n && f.coins === d.coins))).toBe(true)
    // her türden koşu: günün bütün görevleri biter, bonus bir kez
    let g = again.gorev
    let o = again.odul
    for (const k of ['gunluk', 'mucadele', 'kural', 'boss', 'etkinlik', 'kumsaati', 'sehir', 'sehir', 'ikinci'] as const) {
      const r = applyRun(g, o, k === 'ikinci' ? huge2() : huge(k), day)
      g = r.gorev
      o = r.odul
    }
    const after = taskBoard(g, o, day)
    expect(after.daily.every((r) => r.done)).toBe(true)
    expect(after.dayBonus).toBe(true)
    expect(o![`g:${day}`]).toBe(0b1111)
    expect(tasks).toHaveLength(3)
  })

  it('Rahat Mod koşusu hiçbir şey saymaz; boş koşu kaydı değiştirmez', () => {
    const r = applyRun(null, undefined, { ...huge('sehir'), relaxed: true }, '2026-12-03')
    expect(r.done).toEqual([])
    expect(r.gorev).toBeNull()
    const base = applyRun(null, undefined, run({ kind: 'boss' }), '2026-12-03')
    const same = applyRun(base.gorev, base.odul, run({ kind: 'kural', deaths: 3, dashes: 9 }), '2026-12-03')
    // kural koşusu günün görevlerine dokunmuyorsa nesneler aynı kalır (yazım gerekmez)
    if (!dailyTasks('2026-12-03').some((t) => t.count(run({ kind: 'kural', deaths: 3, dashes: 9 })) > 0) && !weeklyTasks('2026-12-03').some((t) => t.count(run({ kind: 'kural', deaths: 3, dashes: 9 })) > 0)) expect(same.gorev).toBe(base.gorev)
  })

  it('yeni gün sayaçları sıfırlar, hafta sürer; haftanın dördü bitince sandık açılır', () => {
    const d1 = '2026-11-30'
    let g = null as ReturnType<typeof applyRun>['gorev']
    let o = undefined as ReturnType<typeof applyRun>['odul']
    for (let i = 0; i < 7; i++) {
      const day = shiftDay(d1, i)
      for (const k of ['gunluk', 'mucadele', 'kural', 'boss', 'etkinlik', 'kumsaati', 'sehir', 'sehir', 'sehir', 'sehir', 'ikinci'] as const) {
        const r = applyRun(g, o, k === 'ikinci' ? huge2() : huge(k), day)
        g = r.gorev
        o = r.odul
      }
      expect(g!.day).toBe(day)
      expect(g!.week).toBe(d1)
    }
    expect(taskBoard(g, o, '2026-12-06').chest).toBe(true)
    expect(o![`h:${d1}`]).toBe(0b11111)
    // yeni hafta: sayaçlar baştan
    const next = applyRun(g, o, run({ kind: 'mucadele' }), '2026-12-07')
    expect(next.gorev!.week).toBe('2026-12-07')
    expect(next.gorev!.w.every((x) => x <= 1)).toBe(true)
  })

  it('para ve sezon puanı yalnız ödül anahtarlarından; sezon basamağı ve atkısı', () => {
    const o = { 'g:2026-12-03': 0b1111, 'h:2026-11-30': 0b11111, 'e:2026-11-30': 0b111 }
    const pts = 3 * POINTS.task + POINTS.dayBonus + 4 * POINTS.weekTask + POINTS.chest + 3 * POINTS.eventCity
    expect(seasonPoints(o)).toEqual({ '2026-12': pts })
    const tier = tierOf(pts)
    let tierCoins = 0
    for (let k = 1; k <= tier; k++) tierCoins += tierReward(k).coins
    expect(rewardCoins(o)).toBe(3 * COINS.task + COINS.dayBonus + 4 * COINS.weekTask + COINS.chest + 3 * COINS.eventCity + tierCoins)
    expect(rewardScarves(o).has(weekScarf('2026-11-30').id)).toBe(true)
    expect(rewardScarves(o).has('sezon-12')).toBe(tier >= SCARF_TIER)
    // sezon atkısı: 15. basamağa varılan ay
    const many: Record<string, number> = {}
    for (let i = 0; i < 31; i++) many[`g:${shiftDay('2026-12-01', i)}`] = 0b1111
    expect(tierOf(seasonPoints(many)['2026-12'])).toBeGreaterThanOrEqual(SCARF_TIER)
    expect(rewardScarves(many).has('sezon-12')).toBe(true)
    expect(tierOf(1e9)).toBe(SEASON_TIERS)
    expect(tierOf(TIER_STEP - 1)).toBe(0)
    expect(tierReward(SCARF_TIER)).toEqual({ coins: 0, scarf: true })
    expect(scarfFor('sezon-12').name).toBe('Ayaz Mavisi')
    expect(REWARD_SCARVES.every((s) => /^#[0-9a-f]{6}$/i.test(s.color) && /^#[0-9a-f]{6}$/i.test(s.shade))).toBe(true)
  })

  it('sezon sınırı: ayın son günü bir sezona, ertesi gün yenisine; hafta iki aya bölünmez', () => {
    const p = seasonPoints({ 'g:2026-12-31': 1, 'g:2027-01-01': 1, 'h:2026-12-28': 1 })
    expect(p['2026-12']).toBe(POINTS.task + POINTS.weekTask)
    expect(p['2027-01']).toBe(POINTS.task)
    expect(seasonOf('2026-12').name).toBe('Ayaz Sezonu')
    expect(seasonOf('2027-01').name).toBe('Kar Sezonu')
    expect(seasonOf('2027-04').name).toBe('Lale Sezonu')
  })
})

describe('kayıt: birleşme ve temizleme', () => {
  it('ödüller VEYA ile birleşir: iki cihazda alınan ödül kaybolmaz, iki kez sayılmaz', () => {
    const a = { 'g:2026-12-03': 0b0011, 'h:2026-11-30': 0b00001 }
    const b = { 'g:2026-12-03': 0b0110, 'g:2026-12-02': 0b1111 }
    const m = mergeRewards(a, b)!
    expect(m).toEqual({ 'g:2026-12-03': 0b0111, 'h:2026-11-30': 1, 'g:2026-12-02': 0b1111 })
    expect(rewardCoins(m)).toBe(rewardCoins(mergeRewards(m, m)))
    expect(rewardCoins(m)).toBeLessThan(rewardCoins(a) + rewardCoins(b))
    expect(mergeRewards(undefined, a)).toEqual(a)
  })

  it('sayaçlar: yeni gün kazanır, aynı günde slot başına büyüğü', () => {
    const x = { day: '2026-12-03', d: [1, 0, 2], week: '2026-11-30', w: [3, 0, 0, 1] }
    const y = { day: '2026-12-03', d: [0, 1, 1], week: '2026-11-23', w: [9, 9, 9, 9] }
    expect(mergeProgress(x, y)).toEqual({ day: '2026-12-03', d: [1, 1, 2], week: '2026-11-30', w: [3, 0, 0, 1] })
    expect(mergeProgress(null, x)).toBe(x)
    // saati ileri alınmış cihazın kaydı bugünün görevlerini silmez
    const ahead = { ...x, day: '2027-05-01', week: '2027-04-26' }
    expect(mergeProgress(ahead, x, x.day)).toBe(x)
    expect(mergeProgress(x, ahead, x.day)).toBe(x)
  })

  it('etkinlik izi: yeni hafta kazanır, aynı haftada şehir başına en iyisi; toplam üçü bitince', () => {
    const ev = eventFor('2026-11-30')
    let m = markEvent(null, ev.week, ev.cities[0], 90000).mark
    m = markEvent(m, ev.week, ev.cities[1], 80000).mark
    expect(eventTotal(m, ev)).toBeNull()
    const other = markEvent(null, ev.week, ev.cities[2], 70000).mark
    const both = mergeEvent(m, markEvent(other, ev.week, ev.cities[0], 85000).mark)!
    expect(both.best[ev.cities[0]]).toBe(85000)
    expect(eventTotal(both, ev)).toBe(85000 + 80000 + 70000)
    expect(markEvent(both, ev.week, ev.cities[0], 99000).best).toBe(false)
    expect(mergeEvent({ week: '2026-H01', best: {} }, both)).toBe(both)
  })

  it('buluttan gelen bozuk veri düşer', () => {
    expect(cleanRewards({ 'g:2026-12-03': 15, 'g:kötü': 1, 'x:2026-12-03': 1, 'h:2026-11-30': 99, 'v:2026-12-03:uktun': 3, 'v:2026-12-03:ayla': 1, __proto__: 1 })).toEqual({ 'g:2026-12-03': 15, 'v:2026-12-03:uktun': 3 })
    expect(cleanRewards('metin')).toBeUndefined()
    expect(cleanProgress({ day: '2026-12-03', d: [1, -4, 'x', 9, 9], week: 5, w: null })).toEqual({ day: '2026-12-03', d: [1, 0, 0], week: '', w: [] })
    expect(cleanProgress([1])).toBeNull()
    expect(cleanEvent({ week: '2026-H49', best: { istanbul: 60000, yok: 5, ankara: -1 } })).toEqual({ week: '2026-H49', best: { istanbul: 60000 } })
    expect(cleanEvent({ week: 'x', best: {} })).toBeNull()
  })

  it('storage: eski kayıt açılır, bulutla birleşir, temizlenir', () => {
    const old = normalizeSave({ unlocked: 2 } as never)
    expect(old.odul).toBeUndefined()
    expect(rewardCoins(old.odul)).toBe(0)
    const a = { ...defaultSave(), odul: { 'g:2026-12-03': 1 }, gorev: { day: '2026-12-03', d: [1, 0, 0], week: '2026-11-30', w: [0, 0, 0, 0] } }
    const b = { ...defaultSave(), odul: { 'g:2026-12-03': 2, 'h:2026-11-30': 16 }, etkinlik: { week: '2026-H49', best: { istanbul: 1000 } } }
    const m = mergeSaves(a, b)
    expect(m.odul).toEqual({ 'g:2026-12-03': 3, 'h:2026-11-30': 16 })
    expect(m.gorev).toEqual(a.gorev)
    expect(m.etkinlik).toEqual(b.etkinlik)
    const c = clearProgress(m)
    expect(c.odul).toBeUndefined()
    expect(c.gorev).toBeUndefined()
    expect(c.etkinlik).toBeUndefined()
    const inc = cleanIncoming({ odul: { 'g:2026-12-03': 'çok' }, gorev: 'x', etkinlik: 5 } as Record<string, unknown>)
    expect(inc.odul).toBeUndefined()
    expect(inc.gorev).toBeNull()
    expect(inc.etkinlik).toBeNull()
  })
})

describe('yeni görevler (4 Aralık 2026)', () => {
  it('havuzlar yalnız sona eklendi; Kum Saati ve ikinci defter görevleri yalnız ölçülen sayılardan', () => {
    expect(DAILY_TASKS.slice(0, 12).map((t) => t.id)).toEqual(['sehir', 'temiz', 'bas', 'bronz', 'hatira', 'dashsiz', 'meydan', 'mucadele', 'kural', 'boss', 'zipla', 'gumus'])
    expect(WEEKLY_TASKS.slice(0, 9).map((t) => t.id)).toEqual(['sehir', 'altin', 'bas', 'mucadele', 'hatira', 'boss', 'etkinlik', 'meydan', 'temiz'])
    const d = (id: string) => DAILY_TASKS.find((t) => t.id === id)!
    const w = (id: string) => WEEKLY_TASKS.find((t) => t.id === id)!
    expect(d('kum').count(run({ kind: 'kumsaati', segments: 4 }))).toBe(4)
    expect(d('kum').count(run({ kind: 'mucadele' }))).toBe(0)
    expect(d('defter2').count(run({ levelId: LEVELS[FIRST_BOOK].id }))).toBe(1)
    expect(d('defter2').count(run({ levelId: LEVELS[0].id }))).toBe(0)
    // ikinci defteri kapalı yeni oyuncu yurt dışından bitirir
    expect(d('defter2').count(run({ levelId: 'atina' }))).toBe(1)
    expect(d('defter2').count(run({ kind: 'kural', levelId: LEVELS[FIRST_BOOK].id }))).toBe(0)
    expect(d('temizm').count(run({ kind: 'mucadele', deaths: 1 }))).toBe(0)
    expect(w('kumtek').count(run({ kind: 'kumsaati', segments: 5 }))).toBe(0)
    expect(w('kumtek').count(run({ kind: 'kumsaati', segments: 9 }))).toBe(6)
    // yeni görevler de zamanla gelir
    const seen = new Set(DAYS.flatMap((x) => dailyTasks(x).map((t) => t.id)))
    for (const id of ['kum', 'defter2', 'temizm']) expect(seen.has(id)).toBe(true)
  })

  it('büyüyen havuz geçmişi kaydırmaz: yeni görevler 7 Aralık 2026 öncesine girmez', () => {
    const old = new Set(DAILY_TASKS.slice(0, 12).map((t) => t.id))
    const oldW = new Set(WEEKLY_TASKS.slice(0, 9).map((t) => t.id))
    for (const x of DAYS.filter((x) => x < '2026-12-07')) {
      for (const t of dailyTasks(x)) expect(old.has(t.id)).toBe(true)
      for (const t of weeklyTasks(x)) expect(oldW.has(t.id)).toBe(true)
    }
    // geçiş gününde de art arda iki gün ortak görev yok
    const a = new Set(dailyTasks('2026-12-06').map((t) => t.id))
    expect(dailyTasks('2026-12-07').some((t) => a.has(t.id))).toBe(false)
    const seenW = new Set(DAYS.filter((x) => x >= '2026-12-07').flatMap((x) => weeklyTasks(x).map((t) => t.id)))
    for (const id of ['kumtek', 'kum', 'defter2']) expect(seenW.has(id)).toBe(true)
  })

  it('güç kuralı görevleri: yalnız Kanatlı, Hızlı Koşu, Süzülüş ile biten kurallı koşu sayılır; bugünün seçimi kaymaz', () => {
    const d = DAILY_TASKS.find((t) => t.id === 'guc')!
    const w = WEEKLY_TASKS.find((t) => t.id === 'guc')!
    expect(d.count(run({ kind: 'kural', rule: 'kanatli' }))).toBe(1)
    expect(d.count(run({ kind: 'gunluk', rule: 'suzulus' }))).toBe(1)
    expect(w.count(run({ kind: 'etkinlik', rule: 'hizlikosu' }))).toBe(1)
    expect(d.count(run({ kind: 'kural', rule: 'kaygan' }))).toBe(0)
    expect(d.count(run({ kind: 'sehir', rule: 'kanatli' }))).toBe(0)
    expect(d.count(run({ kind: 'kural' }))).toBe(0)
    // 4 Aralık 2026'nın (bugün) görevleri eski havuzdan, sabit
    expect(dailyTasks('2026-12-04').map((t) => t.id)).toEqual(['mucadele', 'meydan', 'dashsiz'])
    expect(weeklyTasks('2026-12-04').map((t) => t.id)).toEqual(['meydan', 'etkinlik', 'bas', 'altin'])
  })
})

describe('Yolcu Takvimi', () => {
  it('günün ilk biten koşusu damga basar; aynı gün ikinci koşu basmaz, Rahat Mod basmaz', () => {
    const day = '2026-12-03'
    const a = applyRun(null, undefined, run({ kind: 'boss' }), day)
    expect(a.odul![`t:${day}`]).toBe(1)
    expect(a.done.some((x) => x.text === 'Yolcu Takvimi: {n}. Gün' && x.n === 1 && x.coins === TAKVIM_COINS[0])).toBe(true)
    const b = applyRun(a.gorev, a.odul, run({ kind: 'boss' }), day)
    expect(b.done.some((x) => x.text.startsWith('Yolcu Takvimi'))).toBe(false)
    expect(applyRun(null, undefined, { ...run(), relaxed: true }, day).odul).toBeUndefined()
  })

  it('art arda günler ilerler, yedinci gün büyük ödül ve atkı, sonra başa döner; boş gün sıfırlar', () => {
    let o: Record<string, number> | undefined
    let g = null as ReturnType<typeof applyRun>['gorev']
    const got: number[] = []
    for (let i = 0; i < 9; i++) {
      const r = applyRun(g, o, run({ kind: 'boss' }), shiftDay('2026-12-01', i))
      g = r.gorev
      o = r.odul ?? undefined
      got.push(r.done.find((x) => x.text.startsWith('Yolcu Takvimi'))!.n)
    }
    expect(got).toEqual([1, 2, 3, 4, 5, 6, 7, 1, 2])
    expect(rewardScarves(o).has(TAKVIM_SCARF)).toBe(true)
    expect(scarfFor(TAKVIM_SCARF).id).toBe(TAKVIM_SCARF)
    // bir gün boş: takvim başa döner
    const gap = applyRun(g, o, run({ kind: 'boss' }), '2026-12-11')
    expect(gap.done.find((x) => x.text.startsWith('Yolcu Takvimi'))!.n).toBe(1)
    expect(takvimDays(gap.odul)['2026-12-11']).toBe(1)
    // para damgalı günlerden hesaplanır: 1-7, 1, 2, (boş) 1
    const coins = (odul: Record<string, number>) => Object.values(takvimDays(odul)).reduce((s, k) => s + TAKVIM_COINS[k - 1], 0)
    expect(coins(gap.odul!)).toBe(TAKVIM_COINS.reduce((s, c) => s + c, 0) + TAKVIM_COINS[0] + TAKVIM_COINS[1] + TAKVIM_COINS[0])
    expect(TAKVIM_COINS).toHaveLength(TAKVIM_DAYS)
  })

  it('takvim ekranı: bugün damgalı mı, sıradaki gün; damgalar VEYA ile birleşir, temizlenir', () => {
    const o = { 't:2026-12-01': 1, 't:2026-12-02': 1 }
    expect(takvimBoard(o, '2026-12-03')).toEqual({ stamped: false, day: 3 })
    expect(takvimBoard(o, '2026-12-02')).toEqual({ stamped: true, day: 2 })
    expect(takvimBoard(o, '2026-12-05')).toEqual({ stamped: false, day: 1 })
    expect(takvimBoard(undefined, '2026-12-05')).toEqual({ stamped: false, day: 1 })
    // iki cihaz: biri 1'inde, öbürü 2'sinde damgaladı; birleşince art arda iki gün
    const m = mergeRewards({ 't:2026-12-01': 1 }, { 't:2026-12-02': 1 })!
    expect(takvimDays(m)).toEqual({ '2026-12-01': 1, '2026-12-02': 2 })
    expect(rewardCoins(m)).toBe(rewardCoins(mergeRewards(m, m)))
    expect(cleanRewards({ 't:2026-12-01': 1, 't:kötü': 1 })).toEqual({ 't:2026-12-01': 1 })
  })
})

describe('Günün Vitrini', () => {
  it('her yolcuya günde bir aksesuar ve bir görünüm, indirimli; art arda iki gün aynı öğe yok', () => {
    for (const hero of ['uktun', 'memo'] as const) {
      for (const d of DAYS.slice(0, 40)) {
        const v = vitrinFor(d, hero)
        expect(v.map((x) => x.kind)).toEqual(['acc', 'look'])
        for (const x of v) expect(x.sale).toBeLessThan(x.price)
        const n = vitrinFor(shiftDay(d, 1), hero)
        expect(n[0].id).not.toBe(v[0].id)
        expect(n[1].id).not.toBe(v[1].id)
      }
      expect(vitrinFor('2026-12-03', hero)).toEqual(vitrinFor('2026-12-03', hero))
    }
  })

  // dealRefund geçmiş günleri yeniden hesaplar: seçim değişirse eski indirimlerin farkı cüzdandan silinir ya da yanlış yazılır
  it('geçmiş günün vitrini hiç değişmez', () => {
    const ids = (d: string) => (['uktun', 'memo', 'lina'] as const).map((h) => vitrinFor(d, h).map((x) => x.id).join('+'))
    expect(ids('2026-12-03')).toEqual(['yildizgoz+ciftopuz', 'kovboy+cini', 'sepet+pembe'])
    expect(ids('2026-12-29')).toEqual(['gozluk+daginikuzun', 'ressam+kavak', 'kelebek+gozkirp'])
  })

  it('indirim cüzdana yolcu başına geri yazılır: alınan öğe indirimli fiyatına gelir', () => {
    const day = '2026-12-03'
    const [deal] = vitrinFor(day, 'uktun')
    const owned = { [`uktun:${deal.kind === 'acc' ? deal.id : ''}`]: true }
    // indirim izi buluttan her yolcuda döner (yalnız ilk ikisi dönüyordu: fark öbür cihazda geri alınıyordu)
    for (const h of HEROES) expect(cleanRewards({ [`v:${day}:${h}`]: 1 })).toEqual({ [`v:${day}:${h}`]: 1 })
    const odul = { [`v:${day}:uktun`]: 1 }
    expect(dealRefund(odul, 'uktun')).toBe(deal.price - deal.sale)
    expect(dealRefund(odul, 'memo')).toBe(0)
    const earned = 100
    expect(walletOf(earned + dealRefund(odul, 'uktun'), owned, 'uktun')).toBe(earned - deal.sale)
  })
})

describe('Haftanın Etkinliği', () => {
  it('kural Sinir Bozucu havuzundan, art arda iki hafta aynı kural yok; üç şehir farklı ve kuralın kanıtlandığı şehirlerden', () => {
    let prev = ''
    for (let m = '2026-11-02'; m < '2027-06-01'; m = shiftDay(m, 7)) {
      const ev = eventFor(m)
      expect(EVENT_RULES).toContain(ev.rule)
      expect(ev.rule).not.toBe(prev)
      prev = ev.rule
      expect(new Set(ev.cities).size).toBe(3)
      for (const c of ev.cities) expect(ruleFits(ev.rule, LEVELS.find((l) => l.id === c)!)).toBe(true)
      expect(ev.week).toBe(tournamentWeek(m))
      expect(eventOfWeek(ev.week)).toEqual(ev)
    }
    expect(eventOfWeek('2026-H77')).toBeNull()
  })
  it('güç kuralları etkinliğe 7 Aralık 2026 haftasından girer: geçmiş haftaların kuralı aynı kalır', () => {
    // bilinen geçmiş haftalar (havuz büyümeden önceki seçim)
    expect(eventFor('2026-11-23').rule).toBe('firtina')
    expect(eventFor('2026-11-30').rule).toBe('agir')
    const old = EVENT_RULES.slice(0, 17)
    for (let m = '2026-01-05'; m < '2026-12-07'; m = shiftDay(m, 7)) expect(old).toContain(eventFor(m).rule)
    const later = new Set<string>()
    for (let m = '2026-12-07'; m < '2027-12-06'; m = shiftDay(m, 7)) later.add(eventFor(m).rule)
    for (const r of ['kanatli', 'hizlikosu', 'suzulus']) expect(later.has(r)).toBe(true)
  })
})

describe('Sezon Sıralaması (saf karşılığı)', () => {
  it('ayın günleri ve perşembesi o ayda olan haftalar; tam hafta bonusu', () => {
    const keys = seasonBoardKeys('2026-12')
    expect(keys.filter((k) => k.startsWith('gunluk:'))).toHaveLength(31)
    expect(keys.some((k) => k.includes('2026-11-30'))).toBe(false)
    const weeks = new Set(keys.filter((k) => k.startsWith('turnuva:')).map((k) => k.split(':')[1]))
    expect([...weeks]).toEqual(['2026-H49', '2026-H50', '2026-H51', '2026-H52', '2026-H53'])
    // Turnuva 2.0 haftaları (21 Aralıktan) şehir kimlikleriyle sayılır, eski haftalar mücadele kimlikleriyle
    for (const w of ['2026-H52', '2026-H53']) for (const id of tournamentIds(w)) expect(keys).toContain(`turnuva:${w}:${id}`)
    for (const id of tournamentFor('2026-H50')) expect(keys).toContain(`turnuva:2026-H50:${id}`)
    expect(seasonBoardPoints(tournamentIds('2026-H52').map((id) => `turnuva:2026-H52:${id}`))).toBe(3 * 20 + 30)
    const ev = eventFor('2026-11-30')
    expect(seasonBoardPoints(['gunluk:2026-12-03', 'gunluk-m:2026-12-03'])).toBe(45)
    expect(seasonBoardPoints(ev.cities.map((c) => `etkinlik:${ev.week}:${c}`))).toBe(3 * 20 + 30)
    expect(seasonBoardPoints(ev.cities.slice(0, 2).map((c) => `etkinlik:${ev.week}:${c}`))).toBe(40)
  })
})

describe('Haftanın Şehri ve yeni görevler (5 Aralık 2026)', () => {
  const WEEKS = Array.from({ length: 160 }, (_, i) => shiftDay('2026-11-02', 7 * i))
  it('haftanın şehri: herkese aynı, art arda iki hafta aynı şehir yok, TASLAK şehir hiç seçilmez; ISO anahtarından bulunur', () => {
    let prev = ''
    for (const m of WEEKS) {
      const c = cityOfWeek(m)
      const l = ALL_LEVELS.find((x) => x.id === c)!
      expect(l).toBeTruthy()
      expect(draftCity(l)).toBe(false)
      expect(c).not.toBe(prev)
      prev = c
      expect(cityOfIsoWeek(tournamentWeek(m))).toBe(c)
      // haftanın her günü aynı şehir
      expect(weekCityBoard(undefined, shiftDay(m, 6)).city).toBe(c)
    }
    expect(cityOfIsoWeek('2026-H99')).toBeNull()
    // bilinen haftalar sabit (havuz büyüse de geçmiş ve bu hafta kaymaz)
    expect(cityOfWeek('2026-11-30')).toBe('kutahya')
    expect(cityOfWeek('2026-12-07')).toBe('canakkale')
    // 4 Ocak 2027 haftasından önce yalnız 81 il sürümünden önceki 61 şehir
    const old = new Set(LEVELS.slice(0, 61).map((l) => l.id))
    for (const m of WEEKS.filter((x) => x < '2026-12-14')) expect(old.has(cityOfWeek(m))).toBe(true)
    expect(weekCityKey('2026-H49', 'kutahya')).toBe('haftasehir:2026-H49:kutahya')
    expect(monthCityKey('2026-12', 'izmir')).toBe('ayin:2026-12:izmir')
    expect(monthCityKeys('2026-12')).toHaveLength(LEVELS.length)
  })

  it('haftanın şehri ödülü: bitirmek ve altın birer kez; para ve sezon puanı s: anahtarından; dört haftada atkı', () => {
    const day = '2026-12-09'
    const monday = mondayOf(day)
    const c = cityOfWeek(monday)
    const other = LEVELS.find((l) => l.id !== c)!.id
    // başka şehir ve kurallı koşu sayılmaz
    expect(applyRun(null, undefined, run({ levelId: other, medal: 3 }), day).odul?.[`s:${monday}`]).toBeUndefined()
    expect(applyRun(null, undefined, run({ kind: 'kural', levelId: c, medal: 3 }), day).odul?.[`s:${monday}`]).toBeUndefined()
    const a = applyRun(null, undefined, run({ levelId: c, medal: 2 }), day)
    expect(a.odul![`s:${monday}`]).toBe(1)
    expect(a.done.some((x) => x.text === 'Haftanın Şehri Bitti' && x.coins === COINS.weekCity)).toBe(true)
    const b = applyRun(a.gorev, a.odul, run({ levelId: c, medal: 3 }), day)
    expect(b.odul![`s:${monday}`]).toBe(3)
    expect(b.done.map((x) => x.text)).toContain('Haftanın Şehrinde Altın')
    expect(b.done.map((x) => x.text)).not.toContain('Haftanın Şehri Bitti')
    // aynı hafta yeniden: ödül yok
    expect(applyRun(b.gorev, b.odul, run({ levelId: c, medal: 3 }), day).done.some((x) => x.text.startsWith('Haftanın Şehri'))).toBe(false)
    expect(weekCityBoard(b.odul, day)).toMatchObject({ city: c, done: true, gold: true, weeks: 1 })
    expect(seasonPoints({ [`s:${monday}`]: 3 })).toEqual({ [weekMonth(monday)]: POINTS.weekCity + POINTS.weekCityGold })
    expect(rewardCoins({ [`s:${monday}`]: 3 })).toBe(COINS.weekCity + COINS.weekCityGold + (tierOf(POINTS.weekCity + POINTS.weekCityGold) >= 1 ? 1 : 0))
    expect(cleanRewards({ [`s:${monday}`]: 3, 's:kötü': 1 })).toEqual({ [`s:${monday}`]: 3 })
    // dört ayrı hafta: Pusula Kırmızısı
    const four: Record<string, number> = {}
    for (let i = 0; i < WEEK_CITY_WEEKS; i++) four[`s:${shiftDay('2026-11-30', 7 * i)}`] = 1
    expect(rewardScarves(four).has(WEEK_CITY_SCARF)).toBe(true)
    delete four['s:2026-11-30']
    expect(rewardScarves(four).has(WEEK_CITY_SCARF)).toBe(false)
    expect(scarfFor(WEEK_CITY_SCARF).id).toBe(WEEK_CITY_SCARF)
  })

  it('Sezon Yolu zirvesi: 25. basamağa varan ay Zirve Altını açar', () => {
    const many: Record<string, number> = {}
    for (let i = 0; i < 31; i++) many[`g:${shiftDay('2026-12-01', i)}`] = 0b1111
    for (const m of ['2026-11-30', '2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28']) many[`h:${m}`] = 0b11111
    expect(tierOf(seasonPoints(many)['2026-12'])).toBe(SEASON_TIERS)
    expect(rewardScarves(many).has(PEAK_SCARF)).toBe(true)
    expect(rewardScarves({ 'g:2026-12-01': 0b1111 }).has(PEAK_SCARF)).toBe(false)
    expect(scarfFor(PEAK_SCARF).id).toBe(PEAK_SCARF)
  })

  it('yeni görevler yalnız sona eklendi ve büyüme satırından önce seçilmez; bugünün seçimi sabit', () => {
    expect(DAILY_TASKS.slice(12, 16).map((t) => t.id)).toEqual(['kum', 'defter2', 'temizm', 'guc'])
    expect(WEEKLY_TASKS.slice(9, 13).map((t) => t.id)).toEqual(['kumtek', 'kum', 'defter2', 'guc'])
    const newD = new Set(DAILY_TASKS.slice(16).map((t) => t.id))
    const newW = new Set(WEEKLY_TASKS.slice(13).map((t) => t.id))
    expect([...newD]).toEqual(['haftasehir', 'altin', 'uchatira', 'dash', 'gumusm'])
    expect([...newW]).toEqual(['haftasehir', 'uchatira', 'dash', 'zipla', 'gumusm'])
    for (let d = '2026-01-01'; d < '2026-12-08'; d = shiftDay(d, 1)) for (const t of dailyTasks(d)) expect(newD.has(t.id)).toBe(false)
    for (let d = '2026-01-05'; d < '2026-12-14'; d = shiftDay(d, 7)) for (const t of weeklyTasks(d)) expect(newW.has(t.id)).toBe(false)
    // akış görevleri 21 Aralık'tan önce seçilmez
    for (let d = '2026-12-08'; d < '2026-12-21'; d = shiftDay(d, 1)) for (const t of dailyTasks(d)) expect(t.id).not.toBe('gumusm')
    for (let d = '2026-12-14'; d < '2026-12-21'; d = shiftDay(d, 7)) for (const t of weeklyTasks(d)) expect(t.id).not.toBe('gumusm')
    // 5 Aralık 2026 (bugün) sabit
    expect(dailyTasks('2026-12-05').map((t) => t.id)).toEqual(['bas', 'bronz', 'hatira'])
    expect(weeklyTasks('2026-12-05').map((t) => t.id)).toEqual(['meydan', 'etkinlik', 'bas', 'altin'])
    // geçiş günlerinde de art arda ortak görev yok, sonra hepsi gelir
    const a = new Set(dailyTasks('2026-12-07').map((t) => t.id))
    expect(dailyTasks('2026-12-08').some((t) => a.has(t.id))).toBe(false)
    const seenD = new Set(Array.from({ length: 120 }, (_, i) => shiftDay('2026-12-08', i)).flatMap((x) => dailyTasks(x).map((t) => t.id)))
    for (const id of newD) expect(seenD.has(id)).toBe(true)
    const seenW = new Set(WEEKS.filter((m) => m >= '2026-12-14').flatMap((m) => weeklyTasks(m).map((t) => t.id)))
    for (const id of newW) expect(seenW.has(id)).toBe(true)
  })

  it('yeni görevler yalnız ölçülen sayılardan: haftanın şehri o günün haftasına bağlı', () => {
    const d = (id: string) => DAILY_TASKS.find((t) => t.id === id)!
    const w = (id: string) => WEEKLY_TASKS.find((t) => t.id === id)!
    const day = '2026-12-09'
    const c = cityOfWeek(mondayOf(day))
    expect(d('haftasehir').count(run({ levelId: c }), day)).toBe(1)
    expect(d('haftasehir').count(run({ levelId: c }), shiftDay(day, 7))).toBe(cityOfWeek(shiftDay(mondayOf(day), 7)) === c ? 1 : 0)
    expect(d('haftasehir').count(run({ levelId: c }))).toBe(0)
    expect(d('haftasehir').count(run({ kind: 'kural', levelId: c }), day)).toBe(0)
    // Haftanın Şehri kilitliyse günlük ya da mücadele altını da sayar
    expect(d('haftasehir').count(run({ kind: 'gunluk', levelId: 'istanbul' }), day)).toBe(1)
    expect(w('haftasehir').count(run({ kind: 'mucadele', medal: 3 }), day)).toBe(1)
    expect(w('haftasehir').count(run({ levelId: c, medal: 2 }), day)).toBe(0)
    expect(w('haftasehir').count(run({ levelId: c, medal: 3 }), day)).toBe(1)
    expect(d('altin').count(run({ medal: 3 }))).toBe(1)
    expect(d('altin').count(run({ kind: 'mucadele', medal: 3 }))).toBe(0)
    expect(d('uchatira').count(run({ items: 3 }))).toBe(1)
    expect(d('uchatira').count(run({ items: 2 }))).toBe(0)
    expect(w('dash').count(run({ kind: 'mucadele', dashes: 12 }))).toBe(12)
    expect(w('zipla').count(run({ kind: 'boss', jumps: 30 }))).toBe(30)
  })

  it('etkinliğin yeni kuralları 14 Aralık 2026 haftasından girer; Haftanın Şehri satırı sezon anahtarlarında', () => {
    const fresh = EVENT_RULES.slice(20)
    expect(fresh).toEqual(['kaos', 'hiz', 'ceza', 'hatira', 'dashsiz'])
    for (let m = '2026-01-05'; m < '2026-12-14'; m = shiftDay(m, 7)) expect(fresh).not.toContain(eventFor(m).rule)
    const later = new Set<string>()
    for (let m = '2026-12-14'; m < '2028-12-04'; m = shiftDay(m, 7)) {
      const ev = eventFor(m)
      later.add(ev.rule)
      expect(new Set(ev.cities).size).toBe(3)
    }
    for (const r of fresh) expect(later.has(r)).toBe(true)
    const keys = seasonBoardKeys('2026-12')
    const wk = keys.filter((k) => k.startsWith('haftasehir:'))
    expect(wk).toHaveLength(5)
    expect(wk[0]).toBe(weekCityKey('2026-H49', cityOfWeek('2026-11-30')))
    expect(seasonBoardPoints([wk[0]])).toBe(20)
  })
})

describe('görev satırı', () => {
  it('her görev, yapılacağı ekrana götürür', () => {
    const lost = [...DAILY_TASKS.filter((x) => !taskPlace(x.id, false)), ...WEEKLY_TASKS.filter((x) => !taskPlace(x.id, true))].map((x) => x.id)
    expect(lost).toEqual([])
    // haftalık altın görevi Günlük'ü saymaz: oyuncuyu tek hakkına göndermez
    expect(taskPlace('haftasehir', true)).toBe('mucadele')
  })
})
