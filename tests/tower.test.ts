import { describe, expect, it } from 'vitest'
import { TOWER_TOP, betterTower, cleanTower, seedOf, towerBoost, towerOrder } from '../lib/tower'
import { LEVELS, rushArena } from '../game/levels'
import { BOSSES } from '../game/boss'

describe('Boss Kulesi', () => {
  it('güçlendirme kat kat artar: kademe üç katta bir, hız %5, 10. kattan sonra bir can', () => {
    expect(towerBoost(0)).toEqual({ tier: 1, speed: 1 })
    expect(towerBoost(2)).toEqual({ tier: 1, speed: 1.1 })
    expect(towerBoost(3)).toEqual({ tier: 2, speed: 1.15 })
    expect(towerBoost(6).tier).toBe(3)
    expect(towerBoost(9).hp).toBeUndefined()
    expect(towerBoost(10)).toEqual({ tier: 3, speed: 1.5, hp: 1 })
    expect(towerBoost(29).speed).toBe(1.5)
    for (let f = 1; f < TOWER_TOP; f++) expect(towerBoost(f).speed).toBeGreaterThanOrEqual(towerBoost(f - 1).speed)
  })

  it('kat sırası tohuma bağlı, yenilen boss’lardan, art arda aynı boss gelmez', () => {
    const beaten = [0, 3, 5, 8, 11]
    const a = towerOrder(beaten, seedOf('2026-W48'))
    expect(a).toEqual(towerOrder(beaten, seedOf('2026-W48')))
    expect(a).not.toEqual(towerOrder(beaten, seedOf('2026-W49')))
    expect(a.length).toBe(TOWER_TOP)
    for (const i of a) expect(beaten).toContain(i)
    for (let i = 1; i < a.length; i++) expect(a[i]).not.toBe(a[i - 1])
    // her deste bütün boss'ları bir kez dolaşır
    expect(new Set(a.slice(0, beaten.length)).size).toBe(beaten.length)
    expect(towerOrder([], 1)).toEqual([])
    expect(towerOrder([7], 1, 3)).toEqual([7, 7, 7])
  })

  it('rekor: çok kat kazanır, eşitlikte kısa süre; bozuk kayıt düşer', () => {
    expect(betterTower({ floors: 5, timeMs: 9000 }, { floors: 4, timeMs: 1000 })).toEqual({ floors: 5, timeMs: 9000 })
    expect(betterTower({ floors: 5, timeMs: 9000 }, { floors: 5, timeMs: 8000 })).toEqual({ floors: 5, timeMs: 8000 })
    expect(betterTower(null, { floors: 1, timeMs: 1 })).toEqual({ floors: 1, timeMs: 1 })
    expect(cleanTower({ floors: 3, timeMs: 61234.4 })).toEqual({ floors: 3, timeMs: 61234 })
    for (const bad of [null, 5, { floors: 0, timeMs: 1 }, { floors: 2.5, timeMs: 1 }, { floors: TOWER_TOP + 1, timeMs: 1 }, { floors: 2, timeMs: -1 }, { floors: '2', timeMs: 1 }]) expect(cleanTower(bad)).toBeNull()
  })

  it('kule arenası boss’u güçlendirir; kademe hiçbir zaman şehrinkinden düşmez', () => {
    const l = LEVELS.find((x) => x.id === 'istanbul')!
    const a = { ...rushArena(l), bossBoost: towerBoost(4) }
    expect(a.bossBoost).toEqual({ tier: 2, speed: 1.2 })
    expect(BOSSES[l.city].tier).toBe(1)
  })
})
