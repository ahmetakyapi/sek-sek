import { describe, expect, it } from 'vitest'
import { ILLER } from '../scripts/provinces'
import { LEVELS } from '../game/levels'
import { CHALLENGES } from '../game/challenges'
import { draftCity } from '../lib/draft'
import { KUPA_MAX, KUPA_NEED, KUPA_SILVER, REGIONS, REGION_IDS, betterKupa, cleanKupa, isKupaRecord, kupaCities, kupaDone, kupaLegs, kupaMark, kupaMedal, kupaNext, kupaTally, mergeKupa, regionOf, startKupa, type KupaMark } from '../lib/regionCup'

describe('Bölge Kupası: bölgeler', () => {
  it('81 ilin her biri tam bir bölgede; yedi bölge, resmî il sayılarıyla', () => {
    const all = REGIONS.flatMap((r) => r.cities)
    expect(all).toHaveLength(81)
    expect(new Set(all).size).toBe(81)
    expect([...all].sort()).toEqual(ILLER.map((i) => i.id).sort())
    expect(Object.fromEntries(REGIONS.map((r) => [r.id, r.cities.length]))).toEqual({ marmara: 11, ege: 8, akdeniz: 8, ic: 13, karadeniz: 18, dogu: 14, guneydogu: 9 })
    expect(regionOf('istanbul')).toBe('marmara')
    expect(regionOf('hakkari')).toBe('dogu')
    expect(regionOf('kilis')).toBe('guneydogu')
    expect(regionOf('yok')).toBeNull()
  })

  it('oyundaki her şehrin bölgesi var', () => {
    for (const l of LEVELS) expect(regionOf(l.id), l.id).not.toBeNull()
  })
})

describe('Bölge Kupası: ayaklar', () => {
  const city = (id: string, kesit?: string) => ({ id, kesit })

  it('bölgede iki şehirden azı varsa kupa yok', () => {
    expect(kupaLegs([])).toEqual([])
    expect(kupaLegs([city('a')])).toEqual([])
    expect(kupaLegs([city('a'), city('b')])).toHaveLength(KUPA_NEED)
  })

  it('çift sıra boss, tek sıra kesit (kesiti yoksa boss); en çok beş ayak, uçlar dahil', () => {
    const legs = kupaLegs([city('a', 'a-1'), city('b', 'b-1'), city('c'), city('d')])
    expect(legs).toEqual([
      { kind: 'boss', level: 'a' },
      { kind: 'kesit', level: 'b', id: 'b-1' },
      { kind: 'boss', level: 'c' },
      { kind: 'boss', level: 'd' },
    ])
    const many = kupaLegs(Array.from({ length: 13 }, (_, i) => city(`s${i}`)))
    expect(many).toHaveLength(KUPA_MAX)
    expect(many[0].level).toBe('s0')
    expect(many[KUPA_MAX - 1].level).toBe('s12')
    expect(new Set(many.map((l) => l.level)).size).toBe(KUPA_MAX)
  })

  it('oyunun gerçek bölgelerinde: TASLAK şehir girmez, kesit o şehrin kesitidir', () => {
    for (const r of REGIONS) {
      const legs = kupaLegs(kupaCities(r.id, LEVELS, () => true, (id) => CHALLENGES.find((c) => c.level === id)?.id))
      expect(kupaCities(r.id, LEVELS, () => false, () => undefined)).toEqual([])
      for (const leg of legs) {
        const lv = LEVELS.find((l) => l.id === leg.level)!
        expect(draftCity(lv)).toBe(false)
        expect(regionOf(leg.level)).toBe(r.id)
        if (leg.kind === 'kesit') expect(CHALLENGES.find((c) => c.id === leg.id)?.level).toBe(leg.level)
      }
    }
  })
})

describe('Bölge Kupası: koşu, madalya, rekor', () => {
  const legs = kupaLegs([{ id: 'a' }, { id: 'b' }, { id: 'c' }])

  it('ayaklar süre ve düşüş toplar; hepsi bitince kupa tamam', () => {
    let r = startKupa('ege', legs)
    expect(kupaDone(r)).toBe(false)
    expect(kupaMark(r)).toBeNull()
    r = kupaNext(r, 30000.4, 0)
    r = kupaNext(r, 20000, 2)
    expect(kupaDone(r)).toBe(false)
    r = kupaNext(r, 10000, 1)
    expect(kupaDone(r)).toBe(true)
    expect(r.splits).toEqual([30000, 20000, 10000])
    expect(kupaMark(r)).toEqual({ ms: 60000, deaths: 3, n: 3, medal: 2 })
  })

  it('madalya düşüşten: düşüşsüz Altın, en çok üç düşüş Gümüş, fazlası Bronz', () => {
    expect(kupaMedal(0)).toBe(3)
    expect(kupaMedal(1)).toBe(2)
    expect(kupaMedal(KUPA_SILVER)).toBe(2)
    expect(kupaMedal(KUPA_SILVER + 1)).toBe(1)
  })

  it('iyisi: çok ayak, sonra madalya, sonra süre; eşit rekor yeni sayılmaz', () => {
    const a: KupaMark = { ms: 90000, deaths: 0, n: 3, medal: 3 }
    const b: KupaMark = { ms: 60000, deaths: 2, n: 3, medal: 2 }
    const c: KupaMark = { ms: 200000, deaths: 9, n: 4, medal: 1 }
    expect(betterKupa(a, b)).toBe(a)
    expect(betterKupa(b, c)).toBe(c)
    expect(betterKupa({ ...a, ms: 80000 }, a)?.ms).toBe(80000)
    expect(isKupaRecord(a, null)).toBe(true)
    expect(isKupaRecord({ ...a }, a)).toBe(false)
    expect(isKupaRecord(b, a)).toBe(false)
  })

  it('birleşme bölge başına en iyiyi korur, hiçbir bölge kaybolmaz', () => {
    const m = mergeKupa({ ege: { ms: 50000, deaths: 1, n: 2, medal: 2 } }, { ege: { ms: 70000, deaths: 0, n: 2, medal: 3 }, dogu: { ms: 1000, deaths: 5, n: 2, medal: 1 } })
    expect(m.ege?.medal).toBe(3)
    expect(m.dogu?.n).toBe(2)
    expect(mergeKupa(null, undefined)).toEqual({})
  })

  it('buluttan gelen bozuk değer düşer, madalya düşüşten yeniden hesaplanır', () => {
    expect(cleanKupa(null)).toBeUndefined()
    const c = cleanKupa({ ege: { ms: 50000, deaths: 0, n: 3, medal: 1 }, marmara: { ms: -1, deaths: 0, n: 2 }, akdeniz: { ms: 1000, deaths: 0, n: 99 }, uzay: { ms: 1, deaths: 0, n: 1 } })
    expect(c).toEqual({ ege: { ms: 50000, deaths: 0, n: 3, medal: 3 } })
  })

  it('kayıt: bulutla birleşir, bozuk gelen temizlenir, ilerleme silinince boşalır', async () => {
    const { clearProgress, cleanIncoming, defaultSave, mergeSaves } = await import('../lib/storage')
    const local = { ...defaultSave(), kupa: { ege: { ms: 70_000, deaths: 0, n: 3, medal: 3 as const } } }
    const cloud = { ...defaultSave(), kupa: { ege: { ms: 50_000, deaths: 1, n: 3, medal: 2 as const }, ic: { ms: 9_000, deaths: 4, n: 2, medal: 1 as const } } }
    const m = mergeSaves(local, cloud).kupa
    expect(m?.ege?.ms).toBe(70_000)
    expect(m?.ic?.n).toBe(2)
    expect(cleanIncoming({ kupa: { ege: { ms: 'x' } } }).kupa).toEqual({})
    expect(clearProgress(local).kupa).toBeUndefined()
  })

  it('Türkiye Kupası özeti madalyaları sayar', () => {
    expect(kupaTally(undefined)).toEqual({ gold: 0, silver: 0, bronze: 0, regions: 0 })
    expect(kupaTally({ ege: { ms: 1, deaths: 0, n: 2, medal: 3 }, ic: { ms: 1, deaths: 9, n: 2, medal: 1 } })).toEqual({ gold: 1, silver: 0, bronze: 1, regions: 2 })
    expect(REGION_IDS).toHaveLength(7)
  })
})
