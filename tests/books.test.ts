import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS, bookOpen, bookPlace, nextInBook, plateOf } from '@/game/levels'
import { COUNTRY_FLAG } from '@/game/render'
import { LEVELS_EN } from '@/game/content.en'
import { BOSS_TIME, SOLVER_TIME } from '@/game/medals'
import { localize, makeT } from '@/lib/i18n'
import { loadEnglish } from '@/lib/english'
import sitemap from '@/app/sitemap'

await loadEnglish()

/** Yurt dışı defterleri (`WORLD_BOOKS`): Türkiye sayımına girmez, sırayla açılır, bölüm sonu başka deftere geçmez. */
describe('yurt dışı defterleri', () => {
  it('her defter şehri kendi defterinde, planında ve ALL_LEVELS içinde; Türkiye listesinde değil', () => {
    for (const b of WORLD_BOOKS) {
      for (const l of b.levels) {
        expect(l.book).toBe(b.id)
        expect(l.country).toBeTruthy()
        // bayrak noktasında ülkenin bayrağı (yoksa Türk bayrağı çizilirdi: 13 Aralık 2026'ya dek 16 ülkede öyleydi)
        expect(COUNTRY_FLAG[l.country as string], l.country).toBeTypeOf('function')
        expect(b.plan.some((p) => p.id === l.id)).toBe(true)
        expect(ALL_LEVELS).toContain(l)
        expect(LEVELS).not.toContain(l)
      }
      // oynanır şehirler planın sırasıyla gelir (defter ekranı planı sırayla gösterir)
      const order = b.levels.map((l) => b.plan.findIndex((p) => p.id === l.id))
      expect(order).toEqual([...order].sort((x, y) => x - y))
      expect(new Set(b.plan.map((p) => p.id)).size).toBe(b.plan.length)
    }
    expect(LEVELS.every((l) => !l.book)).toBe(true)
    expect(ALL_LEVELS.length).toBe(LEVELS.length + WORLD_BOOKS.reduce((a, b) => a + b.levels.length, 0))
  })

  it('kimlikler bütün defterlerde tek', () => {
    const ids = [...LEVELS.map((l) => l.id), ...WORLD_BOOKS.flatMap((b) => b.plan.map((p) => p.id))]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('defterin ilki açık, sonraki öncekini bitirince açılır', () => {
    for (const b of WORLD_BOOKS) {
      if (!b.levels.length) continue
      expect(bookOpen(b.levels[0].id, {})).toBe(true)
      if (b.levels.length > 1) {
        expect(bookOpen(b.levels[1].id, {})).toBe(false)
        expect(bookOpen(b.levels[1].id, { [b.levels[0].id]: {} })).toBe(true)
      }
    }
    // Türkiye şehri defterle açılmaz
    expect(bookOpen(LEVELS[0].id, {})).toBe(false)
  })

  it('bölüm sonu defterin içinde kalır: son şehirden sonra null', () => {
    for (const b of WORLD_BOOKS) {
      b.levels.forEach((l, i) => {
        const n = nextInBook(l.id)
        if (i + 1 < b.levels.length) expect(ALL_LEVELS[n!]).toBe(b.levels[i + 1])
        else expect(n).toBeNull()
        expect(bookPlace(l.id)).toEqual({ book: b, index: i })
      })
    }
    expect(nextInBook(LEVELS[0].id)).toBeNull()
    expect(bookPlace(LEVELS[0].id)).toBeNull()
  })

  it('plaka: Türkiye il kodu, defterde şerit + ülke kısaltması', () => {
    expect(plateOf(LEVELS[0]).strip).toBeUndefined()
    for (const b of WORLD_BOOKS)
      for (const l of b.levels) {
        const p = plateOf(l)
        expect(p.strip).toBe(b.strip)
        expect(p.book).toBe(b.id)
        expect(p.text).toMatch(/^[A-Z]{2}$/)
      }
  })

  it('her şehrin tanıtım sayfası site haritasında (yurt dışı defterleri dahil; 13 Aralık 2026 öncesi yalnız Türkiye vardı)', () => {
    const urls = new Set(sitemap().map((u) => u.url.replace(/^https?:\/\/[^/]+/, '')))
    for (const l of ALL_LEVELS) expect(urls.has(`/city/${l.id}`)).toBe(true)
  })
})

describe('defter şehirlerinin adları tutarlı', () => {
  const places = WORLD_BOOKS.flatMap((b) => b.plan)
  // the owner's rule (29 Dec 2026): city names are English in both languages; these are the Turkish spellings that must not come back
  const OLD = ['Atina', 'Prag', 'Viyana', 'Barselona', 'Lizbon', 'Londra', 'Venedik', 'Budapeşte', 'Kopenhag', 'Sevilla', 'Krakov', 'Floransa', 'Stokholm', 'Brüksel', 'Zürih', 'Nürnberg', 'Cenevre', 'Napoli', 'Valensiya', 'Selanik', 'Brugge', 'Meksiko', 'Kito', 'Seul', 'Pekin', 'Semerkant', 'Katmandu', 'İsfahan', 'Şanghay', 'Ulan Batur', 'Bakü', 'Şian', 'Tiflis', 'Şiraz']
  const trTexts = (l: (typeof ALL_LEVELS)[number]) =>
    [l.name, l.nickname, l.subtitle, l.intro, l.note, l.item, ...l.hints, ...l.npcs.map((n) => n.text), ...l.facts.flatMap((f) => [f.title, f.text]), l.secret?.title, l.secret?.text].filter(Boolean).join('\n')
  const enTexts = (id: string) => {
    const e = LEVELS_EN[id]
    return e ? [e.name, e.nickname, e.subtitle, e.intro, e.note, e.item, ...e.hints, ...e.npcs.map((n) => n.text), ...e.facts.flatMap((f) => [f.title, f.text]), e.secret?.title, e.secret?.text].filter(Boolean).join('\n') : ''
  }

  it('plan, bölüm kaydı ve İngilizce kayıt aynı adı ve ülkeyi taşır', () => {
    for (const b of WORLD_BOOKS) {
      for (const l of b.levels) {
        const p = b.plan.find((x) => x.id === l.id)!
        expect(l.name, l.id).toBe(p.name)
        expect(l.country, l.id).toBe(p.country)
        expect(localize(l, 'en').name, l.id).toBe(p.nameEn)
      }
    }
  })

  it('şehir adı iki dilde de İngilizce yazılır', () => {
    expect(places.filter((p) => p.name !== p.nameEn).map((p) => p.id)).toEqual([])
    const bad: string[] = []
    const old = new RegExp(`(?<!\\p{L})(${OLD.join('|')})(?!\\p{L}| Cumhuriyeti)`, 'gu')
    for (const l of ALL_LEVELS) for (const m of `${trTexts(l)}\n${enTexts(l.id)}`.matchAll(old)) bad.push(`${l.id}: ${m[0]}`)
    expect(bad).toEqual([])
  })
})

describe('İngilizcede sayı ve ad uyumu', () => {
  it('1 iken ad tekil, öbür sayılarda ve kesirde çoğul', async () => {
    await loadEnglish()
    const t = makeT('en')
    expect(t('{n} hatıra', { n: 1 })).toBe('1 keepsake')
    expect(t('{n} şehir', { n: 1 })).toBe('1 city')
    expect(t('{n} şehir', { n: 21 })).toBe('21 cities')
    expect(t('{n}/{m} şehir bitti', { n: 0, m: 1 })).toBe('0/1 cities done')
  })
})

describe('dünya defterlerinin madalyaları', () => {
  it('altın çözücünün en az %25 üstünde, zor şehirde payı daha bol; Türkiye eski formülle kalır', () => {
    for (const l of ALL_LEVELS) {
      const s = SOLVER_TIME[l.id]
      const b = BOSS_TIME[l.id]
      if (s === undefined || b === undefined) continue
      const [gold, silver, bronze] = l.medals
      expect(gold < silver && silver < bronze, l.id).toBe(true)
      if (!l.book) expect(gold, l.id).toBeLessThanOrEqual(Math.ceil((s * 1.2 + b) / 5) * 5)
      else expect(gold, l.id).toBeGreaterThanOrEqual(s * (l.difficulty === 'Çok Zor' ? 1.35 : 1.25) + b)
    }
  })
})
