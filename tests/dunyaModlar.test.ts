import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS, cityOpenAt } from '../game/levels'
import { WORLD_DAILY_FROM, dailyBoss, dailyPoolSize, dailyRun, ruleFits, shiftDay } from '../lib/extras'
import { cityOfWeek } from '../lib/gorevler'
import { minScoreMs } from '../lib/antiCheat'

/** Günlük Meydan Okuma ve Haftanın Şehri yurt dışı defter şehirlerini de seçer (12 Aralık 2026) */
describe('dünya şehirleri günlükte ve Haftanın Şehri’nde', () => {
  const WORLD = new Set(WORLD_BOOKS.flatMap((b) => b.levels.map((l) => l.id)))

  it('geçiş gününden önceki her gün: şehir, kural ve boss eski Türkiye havuzuyla aynı (skor anahtarı kaymaz)', () => {
    for (let i = 1; i <= 400; i++) {
      const day = shiftDay(WORLD_DAILY_FROM, -i)
      expect(dailyRun(day, ALL_LEVELS)).toEqual(dailyRun(day, LEVELS))
      expect(dailyBoss(day, LEVELS, ALL_LEVELS)).toBe(dailyBoss(day, LEVELS))
      expect(dailyPoolSize(day, ALL_LEVELS.length)).toBe(LEVELS.length)
    }
  })

  it('geçişten sonra defter şehirleri de gelir: art arda aynı şehir yok, kural şehre uyar, boss Türkiye arenası', () => {
    expect(dailyPoolSize(WORLD_DAILY_FROM, ALL_LEVELS.length)).toBeGreaterThan(LEVELS.length)
    expect(dailyPoolSize('2099-01-01', ALL_LEVELS.length)).toBe(ALL_LEVELS.length)
    let prev = ''
    const world = new Set<string>()
    for (let i = 0; i < 365; i++) {
      const day = shiftDay(WORLD_DAILY_FROM, i)
      const r = dailyRun(day, ALL_LEVELS)
      const l = ALL_LEVELS.find((x) => x.id === r.levelId)!
      expect(l).toBeTruthy()
      expect(r.levelId).not.toBe(prev)
      expect(ruleFits(r.rule, l)).toBe(true)
      if (WORLD.has(r.levelId)) world.add(r.levelId)
      // sunucunun alt sınırı da aynı şehirden
      expect(minScoreMs(`gunluk:${day}`)).toBeGreaterThan(0)
      const b = dailyBoss(day, LEVELS, ALL_LEVELS)
      expect(b).toBeGreaterThanOrEqual(0)
      expect(b).toBeLessThan(LEVELS.length)
      expect(LEVELS[b].id).not.toBe(r.levelId)
      prev = r.levelId
    }
    // günlük artık hep Çok Zor (18 Aralık 2026): yurt dışından yalnız Çok Zor şehirler gelir
    expect(world.size).toBeGreaterThanOrEqual(7)
  })

  it('Haftanın Şehri: 21 Aralık 2026 haftasından önce yalnız Türkiye, sonra defter şehirleri de', () => {
    const turkey = new Set(LEVELS.map((l) => l.id))
    for (let m = '2026-01-05'; m < '2026-12-21'; m = shiftDay(m, 7)) expect(turkey.has(cityOfWeek(m))).toBe(true)
    // bilinen haftalar (havuz büyüdükten sonra da sabit)
    expect(cityOfWeek('2026-12-07')).toBe('canakkale')
    expect(cityOfWeek('2027-03-29')).toBe('nigde')
    expect(cityOfWeek('2027-04-19')).toBe('viyana')
    const seen = new Set<string>()
    for (let i = 0; i < 104; i++) {
      const c = cityOfWeek(shiftDay('2026-12-21', 7 * i))
      if (WORLD.has(c)) seen.add(c)
    }
    expect(seen.size).toBeGreaterThanOrEqual(5)
  })

  it('şehir açıklığı: Türkiye kayıttaki sıraya, defter şehri bir öncekinin bitişine bakar', () => {
    const eu = WORLD_BOOKS[0].levels
    const at = (id: string) => ALL_LEVELS.findIndex((l) => l.id === id)
    expect(cityOpenAt(0, 0, {})).toBe(true)
    expect(cityOpenAt(5, 4, {})).toBe(false)
    expect(cityOpenAt(-1, 80, {})).toBe(false)
    expect(cityOpenAt(at(eu[0].id), 0, {})).toBe(true)
    expect(cityOpenAt(at(eu[1].id), 80, {})).toBe(false)
    expect(cityOpenAt(at(eu[1].id), 0, { [eu[0].id]: 60_000 })).toBe(true)
  })
})
