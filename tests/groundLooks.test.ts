import { describe, expect, it } from 'vitest'
import { ALL_LEVELS } from '../game/levels'
import { groundLook } from '../game/terrainDraw'
import { lookDistance, similarPairs } from '../game/groundLooks'

describe('ground looks', () => {
  const cities = [...new Set(ALL_LEVELS.map((l) => l.city))]

  it('no two cities share a near-identical stone, cover and palette', () => {
    const pairs = similarPairs(cities.map((c) => ({ city: c, ...groundLook(c) })))
    const close = pairs.filter((p) => p.d < 17).map((p) => `${p.a}/${p.b} ${p.d.toFixed(1)}`)
    expect(close).toEqual([])
  })

  it('distance is symmetric and zero for identical looks', () => {
    const a = { city: 'a', ...groundLook('istanbul') }
    const b = { city: 'b', ...groundLook('edirne') }
    expect(lookDistance(a, a)).toBe(0)
    expect(lookDistance(a, b)).toBeCloseTo(lookDistance(b, a))
  })

  it('part starts of hand-varied roads rise and stay inside the map', () => {
    for (const id of ['dubrovnik', 'sevilla', 'krakov', 'isfahan', 'dubai']) {
      const l = ALL_LEVELS.find((x) => x.id === id)!
      const p = l.parts!
      expect(p.length, id).toBeGreaterThanOrEqual(2)
      p.forEach((x, i) => {
        expect(x, id).toBeGreaterThan(i ? p[i - 1] : 0)
        expect(x, id).toBeLessThan(l.map[0].length)
      })
    }
  })
})
