import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { harvestCity } from '../lib/dailyPlus'
import { dailyRun, shiftDay, tournamentCities } from '../lib/extras'
import { cityOfWeek } from '../lib/gorevler'
import { poolOrder, poolRows } from '../lib/poolOrder'
import { joinMonday, joinPool } from '../scripts/pool-join'

describe('seçim havuzu: yeni şehir yayındaki günü kaydırmaz', () => {
  it('tablo bütün şehirleri sayar; sonradan eklenenler sırada en sondadır', () => {
    const order = poolOrder(ALL_LEVELS)
    expect(order).toHaveLength(ALL_LEVELS.length)
    expect(new Set(order).size).toBe(ALL_LEVELS.length)
    expect(poolRows('9999-12-31').at(-1)).toEqual(['9999-12-31', ALL_LEVELS.length])
    expect(poolOrder(LEVELS)).toEqual(LEVELS)
  })

  it('21 Aralık 2026 haftasının seçimleri yayındakiyle aynıdır (skorlar o şehirlere yazıldı)', () => {
    expect(cityOfWeek('2026-12-21')).toBe('rio')
    expect(tournamentCities('2026-12-21')).toEqual(['krakov', 'cartagena', 'singapur'])
    expect(Array.from({ length: 7 }, (_, i) => harvestCity(shiftDay('2026-12-21', i), ALL_LEVELS))).toEqual(['denizli', 'mugla', 'bayburt', 'elazig', 'sirnak', 'karabuk', 'aydin'])
    expect(Array.from({ length: 7 }, (_, i) => dailyRun(shiftDay('2026-12-21', i), ALL_LEVELS).levelId)).toEqual(['isfahan', 'hanoi', 'petra', 'kathmandu', 'singapur', 'vancouver', 'oaxaca'])
  })

  it('iskelet: şehir en az üç gün sonraki pazartesiden girer, ilerideki satıra eklenir', () => {
    expect(joinMonday('2026-12-21')).toBe('2026-12-28')
    expect(joinMonday('2026-12-26')).toBe('2027-01-04')
    const src = readFileSync('lib/poolOrder.ts', 'utf8')
    expect(joinPool(src, 'lyon', '2026-12-21')).toMatch(/\['2026-12-28', \[.*'siemreap',.*, 'lyon'\]\],/)
    expect(joinPool(src, 'lyon', '2027-02-01')).toContain("\n  ['2027-02-08', ['lyon']],\n]\n")
    expect(joinPool(src, 'osaka', '2027-02-01')).toBe(src)
  })
})
