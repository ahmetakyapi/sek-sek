import { describe, expect, it } from 'vitest'
import { CREATURE_NAMES, enemySpecies } from '../game/art'
import { ALL_LEVELS } from '../game/levels'
import { DASH_WAKE } from '../game/sim'
import { emptyInput } from '../game/types'
import { mk } from './helpers/world'

describe('düşman türleri', () => {
  it('bir şehirde yürüyen, sıçrayan ve toslayan aynı hayvan değildir: oyuncu davranışı hayvanından tanır', () => {
    const same: string[] = []
    for (const l of ALL_LEVELS) {
      const kinds = ([['e', 'ground'], ['h', 'hopper'], ['c', 'charger']] as const).filter(([ch]) => l.map.some((r) => r.includes(ch))).map(([, k]) => enemySpecies(k, l.city))
      if (new Set(kinds).size < kinds.length) same.push(`${l.id}: ${kinds}`)
      for (const k of kinds) if (!CREATURE_NAMES[k]) same.push(`${l.id}: ${k} adsız`)
    }
    expect(same).toEqual([])
  })
})

describe('düşmana dash', () => {
  /** dash atıp bitiren (ya da yalnız yürüyen) yolcunun hemen önüne düşman konur, `bekle` sn sonra */
  const touch = (dash: boolean, bekle: number) => {
    const w = mk([' '.repeat(40), ' '.repeat(40), ` P${' '.repeat(35)}e  `, '#'.repeat(40)])
    w.started = true
    const step = (dashPressed = false) => w.step(1 / 120, { ...emptyInput(), right: true, dashPressed })
    for (let i = 0; i < 30; i++) step()
    if (dash) {
      step(true)
      expect(w.player.dashTime).toBeGreaterThan(0)
      while (w.player.dashTime > 0) step()
    }
    for (let i = 0; i < Math.round(bekle * 120); i++) step()
    const e = w.enemies[0]
    Object.assign(e, { x: w.player.x + w.player.w - 2 })
    step()
    return [w.player.dead, e.alive]
  }
  it('dash düşmanın dibinde bitse de ezer; payı geçince ya da yürürken yandan değen ölür (elle oynanan Şian)', () => {
    expect(touch(true, 0)).toEqual([false, false])
    expect(touch(true, DASH_WAKE + 0.05)).toEqual([true, true])
    expect(touch(false, 0)).toEqual([true, true])
  })
})
