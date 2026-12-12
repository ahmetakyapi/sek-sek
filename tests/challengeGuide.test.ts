import { describe, expect, it } from 'vitest'
import { CHALLENGES, ESCAPE_ROOMS, RAGE_COURSES, challengeMedals, courseStars } from '../game/challenges'
import { challengeGroup, challengeTargets, coursesIn, nextMedal, tierOrder } from '../lib/challengeGuide'

describe('Mücadele hedefleri', () => {
  it('madalya sınırında bir üst hedefi seçer, 1 ms farkı kaybetmez', () => {
    const m = [10, 15, 22]
    expect(nextMedal(m, 22001)).toEqual({ index: 2, gap: 1 })
    expect(nextMedal(m, 22000)).toEqual({ index: 1, gap: 7000 })
    expect(nextMedal(m, 15000)).toEqual({ index: 0, gap: 5000 })
    expect(nextMedal(m, 10000)).toBeNull()
  })

  it('kilitli, hiç koşulmamış ve altın parkurları madalya sırasına katmaz, ana sırayı bozmaz', () => {
    const [a, b, c, d, e, f] = CHALLENGES
    const list = [a, b, c, d, e, f]
    const finished = new Set([a.level, b.level, c.level, d.level, e.level])
    const best = {
      [a.id]: challengeMedals(a)[1] * 1000 + 2100,
      [b.id]: challengeMedals(b)[0] * 1000 + 250,
      [c.id]: challengeMedals(c)[2] * 1000 + 250,
      [d.id]: challengeMedals(d)[0] * 1000,
      [f.id]: challengeMedals(f)[0] * 1000 + 1,
    }
    const targets = challengeTargets(list, finished, best)
    expect(targets.all).toEqual([a, b, c, d, e, f])
    expect(targets.fresh).toEqual([e])
    expect(targets.medals).toEqual([b, c, a])
  })

  it('sıradaki parkur, kilit ve zorluk sırasıyla tutarlıdır', () => {
    for (const tier of tierOrder) {
      const list = coursesIn(tier)
      expect(challengeGroup(list[0])).toBe(list)
      const stars = list.map((c) => courseStars(c, list))
      expect(stars).toEqual([...stars].sort())
      if (tier !== 'usta' && tier !== 'kesit') {
        expect(challengeTargets(list, new Set(list.map((c) => c.level)), {}).fresh).toEqual([])
      }
    }
    for (const list of [ESCAPE_ROOMS, RAGE_COURSES]) expect(challengeGroup(list[0])).toBe(list)
  })
})
