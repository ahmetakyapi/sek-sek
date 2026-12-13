import { describe, expect, it } from 'vitest'
import { BOOK_ENDINGS_EN } from '../game/content.en'
import { EUROPE, EUROPE_PLAN, WORLD_BOOKS, bookById, type WorldBook } from '../game/levels'
import { BOOK_ENDINGS } from '../game/story'
import { ACHIEVEMENTS, freshAchievements, isEarned } from '../lib/achievements'
import { POSTCARD_BOOKS, bookComplete, bookEndingDue, bookEndingOpen, bookReady, bookSummary, postcardEarned, postcardId, postcardProgress } from '../lib/bookEnding'
import { clearProgress, cleanIncoming, cloudPart, defaultSave, mergeSaves, type Save } from '../lib/storage'
import { UI_EN } from '../lib/ui.en'

const save = (p: Partial<Save>): Save => ({ ...defaultSave(), ...p })
const run = (items: [boolean, boolean, boolean], timeMs = 90000) => ({ timeMs, deaths: 0, items })
const all = run([true, true, true])
/** Avrupa'nın ilk üç şehrinden kurulan küçük defter: planı `n` şehir, oynanırı `m` şehir */
const mini = (n: number, m: number): WorldBook => ({ ...bookById('avrupa'), plan: EUROPE_PLAN.slice(0, n), levels: EUROPE.slice(0, m) })

describe('defter sonu', () => {
  it('plandaki şehir "Yakında" iken defter bitmiş sayılmaz', () => {
    const best = { atina: all, roma: all, paris: all }
    expect(bookReady(mini(3, 2))).toBe(false)
    expect(bookComplete(mini(3, 2), best)).toBe(false)
    expect(bookReady(mini(3, 3))).toBe(true)
    expect(bookComplete(mini(3, 3), best)).toBe(true)
    expect(bookComplete(mini(3, 3), { atina: all, roma: all })).toBe(false)
    // boş plan hiç bitmez
    expect(bookComplete(mini(0, 0), {})).toBe(false)
  })

  it('sahne bir kez açılır; görülünce düğme kalır', () => {
    const b = mini(2, 2)
    const best = { atina: all, roma: all }
    expect(bookEndingDue(b, save({ best }))).toBe(true)
    expect(bookEndingDue(b, save({ best, bookEndings: { avrupa: true } }))).toBe(false)
    expect(bookEndingOpen(b, save({ best: {} }))).toBe(false)
    expect(bookEndingOpen(b, save({ best }))).toBe(true)
    expect(bookEndingOpen(b, save({ best: {}, bookEndings: { avrupa: true } }))).toBe(true)
  })

  it('toplamlar planın şehirlerinden: hatıra, en çok hatıra, süre (eskimiş rekor süreye katılmaz)', () => {
    const b = mini(3, 3)
    const s = bookSummary(b, { atina: run([true, false, true], 60000), roma: { ...run([true, true, true], 70000), stale: true }, istanbul: all })
    expect(s).toEqual({ cities: 2, total: 3, keeps: 5, keepsMax: 9, timeMs: 60000 })
  })

  it('her defterin son sözü TR + EN; yolcu ve son şehir yer tutucuları; düzyazıda tire yok', () => {
    for (const b of WORLD_BOOKS) {
      for (const page of [BOOK_ENDINGS[b.id], BOOK_ENDINGS_EN[b.id]]) {
        expect(page.title.length).toBeGreaterThan(5)
        for (const k of ['{name}', '{city}']) expect(page.text).toContain(k)
        expect(page.text).not.toMatch(/[—–]| - /)
      }
    }
  })
})

describe('Kartpostal başarımı', () => {
  it('şehri olan her defter için bir başarım; adı ve açıklaması İngilizcede de var', () => {
    expect(POSTCARD_BOOKS.length).toBeGreaterThan(0)
    for (const b of WORLD_BOOKS) {
      const a = ACHIEVEMENTS.find((x) => x.id === postcardId(b.id))
      expect(!!a).toBe(b.levels.length > 0)
      if (!a) continue
      expect(a.name).toBe(`${b.region} Kartpostalı`)
      expect(UI_EN[a.name]).toBeTruthy()
      expect(UI_EN[a.text]).toBeTruthy()
    }
    expect(ACHIEVEMENTS.find((a) => a.id === 'postcard-avrupa')?.name).toBe('Avrupa Kartpostalı')
  })

  it('kazanılmış başarım deftere şehir eklenince düşmez (save.ach kalıcıdır)', () => {
    const a = ACHIEVEMENTS.find((x) => x.id === postcardId('asya'))!
    expect(isEarned(a, save({}))).toBe(false)
    expect(isEarned(a, save({ ach: { [a.id]: true } }))).toBe(true)
    expect(freshAchievements(save({ ach: { [a.id]: true } })).some((x) => x.id === a.id)).toBe(false)
  })

  it('ilerleme planın bütün hatıralarına göre: "Yakında" şehir varken kazanılmaz', () => {
    const half = mini(3, 2)
    const best = { atina: all, roma: all }
    expect(postcardProgress(half, best)).toEqual([6, 9])
    expect(postcardEarned(half, best)).toBe(false)
    const full = mini(3, 3)
    expect(postcardEarned(full, best)).toBe(false)
    expect(postcardEarned(full, { ...best, paris: run([true, true, false]) })).toBe(false)
    expect(postcardEarned(full, { ...best, paris: all })).toBe(true)
  })

  it('Avrupa: oynanır her şehrin hatıraları tamken bile kartpostal ancak plan eksiksizse kazanılır', () => {
    const eu = bookById('avrupa')
    const a = ACHIEVEMENTS.find((x) => x.id === postcardId('avrupa'))!
    const best = Object.fromEntries(eu.levels.map((l) => [l.id, all]))
    const s = save({ best })
    expect(a.progress(s)).toEqual([eu.levels.length * 3, eu.plan.length * 3])
    expect(isEarned(a, s)).toBe(bookReady(eu))
    expect(freshAchievements(s).some((x) => x.id === a.id)).toBe(bookReady(eu))
    // bir hatıra eksikse hiçbir durumda kazanılmaz
    const missing = save({ best: { ...best, [eu.levels[0].id]: run([true, true, false]) } })
    expect(isEarned(a, missing)).toBe(false)
    // Türkiye hatıraları sayılmaz
    expect(a.progress(save({ best: { istanbul: all } }))[0]).toBe(0)
  })
})

describe('defter sonu kaydı', () => {
  it('bulutla birleşir, buluta gider, bozuk değer düşer, ilerleme silinince gider', () => {
    const m = mergeSaves(save({ bookEndings: { avrupa: true } }), save({ bookEndings: { asya: true } }))
    expect(m.bookEndings).toEqual({ avrupa: true, asya: true })
    expect(mergeSaves(save({}), save({})).bookEndings).toBeUndefined()
    expect(mergeSaves(save({}), save({ bookEndings: { amerika: true } })).bookEndings).toEqual({ amerika: true })
    expect(cloudPart(save({ bookEndings: { avrupa: true } })).bookEndings).toEqual({ avrupa: true })
    expect(cleanIncoming({ bookEndings: { avrupa: true, afrika: true, asya: 'evet' } }).bookEndings).toEqual({ avrupa: true })
    expect(cleanIncoming({ bookEndings: 'x' }).bookEndings).toBeUndefined()
    expect(clearProgress(save({ bookEndings: { avrupa: true } })).bookEndings).toBeUndefined()
  })
})
