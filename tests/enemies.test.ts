import { describe, expect, it } from 'vitest'
import { CREATURE_NAMES, enemySpecies } from '../game/art'
import { ALL_LEVELS } from '../game/levels'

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
