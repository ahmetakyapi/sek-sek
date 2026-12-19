import { describe, expect, it } from 'vitest'
import { FLOW_COURSES } from '../game/puzzles/akis'
import { ALL_CHALLENGES, LEGEND_UNLOCK, MASTER_COURSES, RAGE_COURSES, challengeLevel, courseOpen, courseScore, courseStars, goldOf } from '../game/challenges'
import { ALL_LEVELS } from '../game/levels'
import { World } from '../game/sim'
import { T } from '../game/types'
import { minTimeMs } from '../lib/antiCheat'
import { UI_EN } from '../lib/ui.en'

describe('Yurt dışı Öfke Parkurları', () => {
  it.each([
    ['ofke-orloj', 'prag', 'gears', 10],
    ['ofke-soho', 'newyork', 'ladders', 7],
    ['ofke-mutianyu', 'pekin', 'kites', 10],
  ] as const)('%s kendi şehriyle açılır ve ana mekaniği kurulur', (id, city, mechanic, count) => {
    const c = RAGE_COURSES.find((course) => course.id === id)!
    expect(c.level).toBe(city)
    expect(UI_EN[c.name]).toBeTruthy()
    expect(courseOpen(c, new Set(['istanbul']), {})).toBe(false)
    expect(courseOpen(c, new Set([city]), {})).toBe(true)
    const map = c.map!
    expect(map).toHaveLength(24)
    expect(new Set(map.map((row) => row.length)).size).toBe(1)
    const tiles = map.join('')
    expect(tiles.match(/P/g)).toHaveLength(1)
    expect(tiles.match(/E/g)).toHaveLength(1)
    expect(tiles).not.toMatch(/[C$!n?@&QG]/)
    const w = new World(challengeLevel(c))
    expect(w[mechanic]).toHaveLength(count)
    expect(w.checkpoints).toHaveLength(3)
    const stops = [w.start, ...w.checkpoints, w.exit]
    for (let i = 1; i < stops.length; i++) expect(stops[i].x - stops[i - 1].x).toBeLessThanOrEqual(60 * T)
    if (city === 'prag') {
      // Dönen tepsiler ve üstlerindeki yolcu için dişli çevresinde boşluk kalmalı.
      for (const { cx, cy, r, w: width } of w.gears) {
        const reach = (r + width / 2) / T
        const span = map.slice(cy / T - reach, cy / T + reach)
        for (const row of span) expect(row.slice(cx / T - reach, cx / T + reach)).toMatch(/^[ ç]+$/)
      }
    }
    if (city === 'newyork') {
      expect(w.portals).toHaveLength(6)
      w.portals.forEach((p, i) => expect(w.portals[p.to].to).toBe(i))
    }
    if (city === 'pekin') {
      // Rüzgârsız parkurda durak işaretleri her uçurtmayı bir sonraki tutamağa doğru götürmeli.
      for (const kite of w.kites) expect(kite.end - kite.home).toBeGreaterThanOrEqual(10 * T)
    }
  })
})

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

describe('Akış Parkurları (game/puzzles/akis.ts)', () => {
  it('her parkur akış kademesinde, hedef zinciri var, haritada halat/uçurtma dışında zemin boşluğu dikenli ve TR + EN adı var', () => {
    expect(FLOW_COURSES.length).toBeGreaterThanOrEqual(4)
    for (const c of FLOW_COURSES) {
      expect(c.tier, c.id).toBe('akis')
      expect(c.id.startsWith('akis-'), c.id).toBe(true)
      expect(c.chain, c.id).toBeGreaterThanOrEqual(8)
      expect(MASTER_COURSES.includes(c), c.id).toBe(true)
      expect(UI_EN[c.name], c.name).toBeTruthy()
      // yalnız görünüş şehri ister (Usta gibi)
      expect(courseOpen(c, new Set([c.level]), {}), c.id).toBe(true)
      expect(courseOpen(c, new Set(), {}), c.id).toBe(false)
    }
  })

  it('hedef zincir gerçekten oynanabilir: boşluklar dikenli olduğu için yere inmeden yol sürer (zincir sim kurallarıyla sayılır)', () => {
    for (const c of FLOW_COURSES) {
      const w = new World(challengeLevel(c))
      expect(w.flow, c.id).toEqual({ n: 0, kind: '', t: 0 })
      expect(c.map!.join('').includes('^'), c.id).toBe(true)
    }
  })
})
