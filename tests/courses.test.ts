import { describe, expect, it } from 'vitest'
import { ALL_CHALLENGES, LEGEND_UNLOCK, MASTER_COURSES, challengeLevel, courseOpen, courseScore, courseStars, goldOf } from '../game/challenges'
import { ALL_LEVELS } from '../game/levels'
import { minTimeMs } from '../lib/antiCheat'

describe('Usta ve Efsane Parkurları', () => {
  it('kimlikler tekil, haritalar düzgün', () => {
    const ids = ALL_CHALLENGES.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const c of MASTER_COURSES) {
      expect(ALL_LEVELS.some((l) => l.id === c.level), c.id).toBe(true)
      expect(c.map, c.id).toBeDefined()
      const map = c.map!
      expect(map.length, c.id).toBe(24)
      expect(new Set(map.map((r) => r.length)).size, c.id).toBe(1)
      const all = map.join('')
      expect(all.split('P').length - 1, c.id).toBe(1)
      expect(all.includes('E'), c.id).toBe(true)
      // parkurda toplanan, konuşan ya da final işareti yok
      expect(/[C$!n?@&QG]/.test(all), c.id).toBe(false)
      expect(c.id.startsWith(c.tier ? `${c.tier}-` : 'usta-'), c.id).toBe(true)
      expect(c.par).toBeGreaterThan(5)
      expect(goldOf(c)).toBe(c.gold ?? Math.ceil(c.par * 0.85))
    }
  })

  it('altın süre hile önleme alt sınırının en az 1,3 katı (dürüst altın koşusu reddedilmez)', () => {
    for (const c of ALL_CHALLENGES) expect(goldOf(c) * 1000, c.id).toBeGreaterThanOrEqual(minTimeMs(challengeLevel(c)) * 1.3)
  })

  it('Efsane Parkuru şehir + üç Usta Parkuruyla açılır', () => {
    const usta = MASTER_COURSES.filter((c) => !c.tier)
    const legend = MASTER_COURSES.find((c) => c.tier === 'efsane')
    if (!legend) return
    const cities = new Set(MASTER_COURSES.map((c) => c.level))
    expect(courseOpen(usta[0], cities, {})).toBe(true)
    expect(courseOpen(usta[0], new Set(), {})).toBe(false)
    expect(courseOpen(legend, cities, {})).toBe(false)
    const best = Object.fromEntries(usta.slice(0, LEGEND_UNLOCK).map((c) => [c.id, 20000]))
    expect(courseOpen(legend, cities, best)).toBe(true)
    expect(courseOpen(legend, new Set(), best)).toBe(false)
  })
})

describe('Ustalık Parkurları (game/puzzles/ustalik.ts)', () => {
  it('her parkur kendi mekaniğini işler; Efsane listesi Usta listesinden sonra gelir', () => {
    const want: Record<string, string> = {
      'usta-islak-ayder': 'i',
      'usta-bant-seka': '78',
      'usta-kapi-kapalicarsi': '123',
      'usta-kanat-kuscenneti': '94',
      'efsane-izmir-alsancak': '78iX',
      'efsane-bitlis-nemrut': 'L9W4',
    }
    for (const [id, chars] of Object.entries(want)) {
      const c = MASTER_COURSES.find((m) => m.id === id)
      expect(c, id).toBeDefined()
      const all = c!.map!.join('')
      for (const ch of chars) expect(all.includes(ch), `${id} ${ch}`).toBe(true)
      expect(c!.tier === 'efsane', id).toBe(id.startsWith('efsane-'))
    }
    const idx = (id: string) => MASTER_COURSES.findIndex((m) => m.id === id)
    expect(idx('efsane-izmir-alsancak')).toBeGreaterThan(idx('usta-kanat-kuscenneti'))
    // ışınlanma kapısı çiftleri tam iki
    const gates = MASTER_COURSES.find((m) => m.id === 'usta-kapi-kapalicarsi')!.map!.join('')
    for (const d of '123') expect(gates.split(d).length - 1, d).toBe(2)
  })
})

describe('kademe içi zorluk derecesi', () => {
  it('her elle çizilmiş kademe Isınma, Zor, Acımasız olarak üçe bölünür; puanı yüksek olan daha zor', () => {
    for (const tier of [undefined, 'efsane', 'kabus', 'evren'] as const) {
      const pool = MASTER_COURSES.filter((c) => c.tier === tier)
      if (pool.length < 3) continue
      const sorted = [...pool].sort((a, b) => courseScore(a) - courseScore(b) || a.id.localeCompare(b.id))
      const stars = sorted.map((c) => courseStars(c, MASTER_COURSES))
      expect(stars[0]).toBe(1)
      expect(stars[stars.length - 1]).toBe(3)
      for (let i = 1; i < stars.length; i++) expect(stars[i]).toBeGreaterThanOrEqual(stars[i - 1])
    }
    // kesitte derece yok (şehrin zorluk etiketi var)
    expect(courseStars({ id: 'x', level: 'van', name: 'x', from: 1, to: 2, par: 10 }, MASTER_COURSES)).toBe(0)
  })
})
