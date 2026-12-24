import { describe, expect, it } from 'vitest'
import { CHALLENGES } from '../game/challenges'
import { shiftDay, tournamentWeek } from '../lib/extras'
import { mondayOf } from '../lib/gorevler'
import {
  KUM_BANK,
  KUM_GAIN,
  KUM_MAX,
  KUM_SET,
  betterKum,
  cleanKum,
  isKumRecord,
  kumBonusMs,
  kumCheck,
  kumCourse,
  kumDecode,
  kumDone,
  kumEncode,
  kumLeft,
  kumMark,
  kumNext,
  kumOrder,
  kumOver,
  kumWeek,
  mergeKum,
  startKum,
  type KumRun,
} from '../lib/kumsaati'
import { cleanIncoming, clearProgress, defaultSave, mergeSaves, normalizeSave } from '../lib/storage'

const WEEK = '2026-H49'
const weeks = Array.from({ length: 40 }, (_, i) => tournamentWeek(shiftDay('2026-11-02', i * 7)))

describe('Kum Saati: haftanın sırası', () => {
  it('herkes aynı sırayı görür: hafta deterministik, kesitler farklı ve CHALLENGES içinden', () => {
    const a = kumOrder(WEEK)
    for (const w of weeks) kumOrder(w)
    expect(kumOrder(WEEK)).toEqual(a)
    expect(a).toHaveLength(KUM_SET)
    expect(new Set(a).size).toBe(KUM_SET)
    for (const id of a) expect(CHALLENGES.some((c) => c.id === id)).toBe(true)
    // haftanın her günü aynı hafta
    for (let i = 0; i < 7; i++) expect(kumWeek(shiftDay('2026-11-30', i))).toBe(WEEK)
    expect(kumWeek(mondayOf('2026-12-07'))).toBe('2026-H50')
  })

  it('art arda iki hafta ortak kesit yok; bozuk hafta boş', () => {
    for (let i = 1; i < weeks.length; i++) {
      const prev = new Set(kumOrder(weeks[i - 1]))
      expect(kumOrder(weeks[i]).some((id) => prev.has(id))).toBe(false)
    }
    expect(kumOrder('2026-H99')).toEqual([])
    expect(kumOrder('kötü')).toEqual([])
    expect(startKum('kötü')).toBeNull()
  })

  it('tur başa döner, her turda eklenen süre azalır; pay `par`dan, tam saniye', () => {
    const ids = kumOrder(WEEK)
    expect(kumCourse(ids, ids.length)!.id).toBe(ids[0])
    const c = kumCourse(ids, 0)!
    expect(kumBonusMs(ids, 0)).toBe(Math.ceil(c.par * KUM_GAIN[0]) * 1000)
    expect(kumBonusMs(ids, ids.length)).toBe(Math.ceil(c.par * KUM_GAIN[1]) * 1000)
    expect(kumBonusMs(ids, ids.length * 10)).toBe(Math.ceil(c.par * KUM_GAIN[KUM_GAIN.length - 1]) * 1000)
    for (let i = 1; i < KUM_GAIN.length; i++) expect(KUM_GAIN[i]).toBeLessThan(KUM_GAIN[i - 1])
  })
})

describe('Kum Saati: koşu', () => {
  it('banka oynarken akar; kesit bitince süresi düşer, payı eklenir', () => {
    const r = startKum(WEEK)!
    expect(r.bankMs).toBe(KUM_BANK)
    expect(kumLeft(r, 20_000)).toBe(KUM_BANK - 20_000)
    expect(kumOver(r, KUM_BANK - 1)).toBe(false)
    expect(kumOver(r, KUM_BANK)).toBe(true)
    expect(kumLeft(r, KUM_BANK + 5000)).toBe(0)
    const n = kumNext(r, 15_000, 2)!
    expect(n).toMatchObject({ i: 1, ms: 15_000, deaths: 2, splits: [15_000] })
    expect(n.bankMs).toBe(KUM_BANK - 15_000 + kumBonusMs(r.ids, 0))
    // bankadan uzun süren kesit sayılmaz
    expect(kumNext(r, KUM_BANK, 0)).toBeNull()
    expect(kumMark(r)).toBeNull()
    expect(kumMark(n)).toEqual({ week: WEEK, n: 1, ms: 15_000 })
  })

  it('kum er geç biter: altın temposunda bile sonsuz sürmez (en çok kesitte koşu tamam)', () => {
    // her kesit altın süresinin 0,9'u kadar sürse de son turlarda banka erir
    let r: KumRun | null = startKum(WEEK)
    let last = r!
    while (r && !kumDone(r)) {
      const c = kumCourse(r.ids, r.i)!
      last = r
      r = kumNext(r, (c.gold ?? c.par) * 900, 0)
    }
    expect(r === null || kumDone(r)).toBe(true)
    expect((r ?? last).i).toBeLessThanOrEqual(KUM_MAX)
    // çözücü temposunda (par) koşan ilk turu bitiremeden kumu tüketir değil: en az birkaç kesit gider
    let p: KumRun | null = startKum(WEEK)
    let n = 0
    while (p && !kumDone(p)) {
      p = kumNext(p, kumCourse(p.ids, p.i)!.par * 1400, 1)
      if (p) n = p.i
    }
    expect(n).toBeGreaterThanOrEqual(3)
    expect(n).toBeLessThan(KUM_MAX)
  })
})

describe('Kum Saati: rekor ve kayıt', () => {
  it('çok kesit önde, eşitse kısa süre; yeni hafta kazanır', () => {
    const a = { week: WEEK, n: 5, ms: 90_000 }
    const b = { week: WEEK, n: 5, ms: 80_000 }
    const c = { week: WEEK, n: 6, ms: 200_000 }
    expect(betterKum(a, b)).toBe(b)
    expect(betterKum(b, c)).toBe(c)
    expect(isKumRecord(b, a)).toBe(true)
    expect(isKumRecord(a, b)).toBe(false)
    expect(isKumRecord(a, a)).toBe(false)
    expect(isKumRecord(a, { week: '2026-H48', n: 30, ms: 1 })).toBe(true)
    expect(mergeKum(a, c)).toBe(c)
    expect(mergeKum({ week: '2026-H48', n: 30, ms: 1 }, a)).toBe(a)
    expect(mergeKum(null, a)).toBe(a)
  })

  it('buluttan gelen bozuk iz düşer; storage birleşir ve temizlenir', () => {
    expect(cleanKum({ week: WEEK, n: 3, ms: 50_000 })).toEqual({ week: WEEK, n: 3, ms: 50_000 })
    expect(cleanKum({ week: 'x', n: 3, ms: 50_000 })).toBeNull()
    expect(cleanKum({ week: WEEK, n: 0, ms: 50_000 })).toBeNull()
    expect(cleanKum({ week: WEEK, n: KUM_MAX + 1, ms: 50_000 })).toBeNull()
    expect(cleanKum({ week: WEEK, n: 2, ms: 1.5 })).toBeNull()
    expect(cleanKum([1])).toBeNull()
    expect(normalizeSave({ unlocked: 1 } as never).kumsaati).toBeUndefined()
    const m = mergeSaves({ ...defaultSave(), kumsaati: { week: WEEK, n: 4, ms: 70_000 } }, { ...defaultSave(), kumsaati: { week: WEEK, n: 6, ms: 99_000 } })
    expect(m.kumsaati).toEqual({ week: WEEK, n: 6, ms: 99_000 })
    expect(clearProgress(m).kumsaati).toBeUndefined()
    expect(cleanIncoming({ kumsaati: { week: WEEK, n: 'çok' } } as Record<string, unknown>).kumsaati).toBeNull()
  })
})

describe('Kum Saati: sunucu', () => {
  it('tek sayıya yazım: çok kesit küçük sayı, eşitse kısa süre küçük; geri okunur', () => {
    expect(kumEncode(6, 200_000)).toBeLessThan(kumEncode(5, 10_000))
    expect(kumEncode(5, 80_000)).toBeLessThan(kumEncode(5, 90_000))
    expect(kumDecode(kumEncode(7, 123_456))).toEqual({ n: 7, ms: 123_456 })
    expect(kumEncode(1, 9_999_999)).toBeLessThan(2 ** 31)
  })

  it('doğrulama: alt sınırdan hızlı, bankaya sığmayan ve uydurma sayı reddedilir', () => {
    const ids = kumOrder(WEEK)
    const floor = (n: number) => Array.from({ length: n }, (_, i) => 1000 * (i + 1)).reduce((a, b) => a + b, 0)
    const minMs = (c: { id: string }) => 1000 * ((kumOrderIndex(ids, c.id) % ids.length) + 1)
    expect(kumCheck(WEEK, 3, floor(3), minMs)).toBeNull()
    expect(kumCheck(WEEK, 3, floor(3) - 1, minMs)).toMatch(/hızlı/)
    // üç kesit: banka + ilk iki kesitin payı kadar sürebilir, fazlası sığmaz
    const cap = KUM_BANK + kumBonusMs(ids, 0) + kumBonusMs(ids, 1)
    expect(kumCheck(WEEK, 3, cap - 1, minMs)).toBeNull()
    expect(kumCheck(WEEK, 3, cap, minMs)).toMatch(/sığmıyor/)
    expect(kumCheck(WEEK, 0, 10_000, minMs)).toMatch(/kesit/)
    expect(kumCheck(WEEK, KUM_MAX + 1, 10_000, minMs)).toMatch(/kesit/)
    expect(kumCheck(WEEK, 2.5, 10_000, minMs)).toMatch(/kesit/)
    expect(kumCheck(WEEK, 2, 'x', minMs)).toMatch(/süre/)
    expect(kumCheck('2026-H99', 2, 10_000, minMs)).toMatch(/hafta/)
  })
})

/** kesitin bir turdaki sırası */
const kumOrderIndex = (ids: string[], id: string) => ids.indexOf(id)
