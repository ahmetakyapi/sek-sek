import { describe, expect, it } from 'vitest'
import { CHALLENGES, ESCAPE_ROOMS, POWER_COURSES, RAGE_COURSES, challengeLevel, courseOpen, challengeMedals } from '../game/challenges'
import { CHALLENGE_TABS, MENU_COURSES, challengeGroup, challengeTargets, coursesIn, coursesOfTab, nextMedal, tierOrder } from '../lib/challengeGuide'

describe('Mücadele hedefleri', () => {
  it('yetenekler şehir kilidi istemez ve sonraki parkur kendi listesinde kalır', () => {
    expect(new Set(POWER_COURSES.map((c) => c.power))).toEqual(new Set(['step', 'echo']))
    for (const c of POWER_COURSES) {
      expect(courseOpen(c, new Set(), {})).toBe(true)
      expect(challengeGroup(c)).toBe(POWER_COURSES)
      const level = challengeLevel(c)
      expect(level.power).toBe(c.power)
      expect(level.map.length).toBe(24)
      expect(new Set(level.map.map((row) => row.length)).size).toBe(1)
      expect(level.map.join('').match(/[PE]/g)?.sort()).toEqual(['E', 'P'])
      expect(level.map.join('').match(/F/g)?.length).toBeGreaterThan(0)
    }
    expect(CHALLENGES.every((c) => !challengeLevel(c).power)).toBe(true)
  })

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
      if (tier === 'yetenek' || tier === 'oda') continue
      if (tier !== 'usta' && tier !== 'kesit' && tier !== 'akis') {
        expect(challengeTargets(list, new Set(list.map((c) => c.level)), {}).fresh).toEqual([])
      }
    }
    for (const list of [ESCAPE_ROOMS, RAGE_COURSES]) expect(challengeGroup(list[0])).toBe(list)
  })
  it('dört başlık her türü ve her parkuru tam bir kez taşır', () => {
    expect(CHALLENGE_TABS.flatMap((x) => [...x.kinds])).toEqual([...tierOrder])
    const ids = CHALLENGE_TABS.flatMap((x) => coursesOfTab(x.id)).map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toEqual(MENU_COURSES.map((c) => c.id))
    expect(ids.length).toBe(tierOrder.reduce((n, k) => n + coursesIn(k).length, 0))
  })
})
