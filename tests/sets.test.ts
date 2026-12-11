import { describe, expect, it } from 'vitest'
import { ACCESSORIES, HEROES, NO_KIT, earned, poolOf, walletOf, type Kit } from '../game/accessories'
import { HAIR_STYLES, LOOK_AXES, inVitrin, optionsFor } from '../game/looks'
import { OUTFIT_SETS, OUTFIT_SLOTS, bundleStatus, cleanOutfits, kitParts, mergeOutfits, outfitKit, outfitOwned, planBundleBuy, planSetBuy, setOutfit, setParts, setStatus, setsFor, toOutfit, wearSet, wearingSet, type OutfitSet } from '../game/sets'
import { vitrinFor } from '../lib/gorevler'
import { cleanIncoming, defaultSave, mergeSaves } from '../lib/storage'

const set = (id: string) => OUTFIT_SETS.find((s) => s.id === id)!

describe('Mağaza setleri', () => {
  it('kimlikler çakışmaz: aksesuarlar, setler ve her eksenin seçenekleri tekil', () => {
    expect(new Set(ACCESSORIES.map((a) => a.id)).size).toBe(ACCESSORIES.length)
    expect(new Set(OUTFIT_SETS.map((s) => s.id)).size).toBe(OUTFIT_SETS.length)
    for (const ax of LOOK_AXES) expect(new Set(ax.options.map((o) => o.id)).size).toBe(ax.options.length)
  })
  it('her setin yazılan her parçası yolcunun dolabında var; en az üç parça, en az biri ücretli; her yolcuya en az altı set', () => {
    for (const h of HEROES) {
      expect(setsFor(h).length).toBeGreaterThanOrEqual(6)
      for (const s of setsFor(h)) {
        const declared = (['head', 'face', 'back'] as const).filter((k) => s[k]).length + Object.keys(s.look ?? {}).length
        expect(setParts(h, s), `${s.id} (${h})`).toHaveLength(declared)
        expect(declared).toBeGreaterThanOrEqual(3)
        expect(setParts(h, s).some((p) => p.price > 0)).toBe(true)
      }
    }
    // yolcuya özgü set öbürünün dükkânında yok ve onun adına alınamaz
    expect(setsFor('memo').some((s) => s.id === 'hakkari')).toBe(false)
    expect(planSetBuy('memo', set('hakkari'), {}, 999)).toBeNull()
  })
  it('set fiyatı yalnız eksik parçaların toplamı; ücretsiz görünüm parçası eksik sayılmaz', () => {
    const s = set('salda')
    const full = setStatus('uktun', s, {})
    // turkuaz kıyafet rengi ücretsiz: eksik değil
    expect(full.missing.map((p) => p.id)).toEqual(['yuzucu', 'dalis', 'can', 'dalga'])
    expect(full.price).toBe(6 + 6 + 7 + 3)
    const some = setStatus('uktun', s, { 'uktun:yuzucu': true, 'uktun:op:dalga': true })
    expect(some.price).toBe(6 + 7)
    expect(some.missing).toHaveLength(2)
    // karakter ayrımından önce alınan düz kimlik de sayılır
    expect(setStatus('uktun', set('gezgin'), { fes: true }).missing.some((p) => p.id === 'fes')).toBe(false)
  })
  it('toplu alım cüzdanı doğru düşürür ve alınanları işaretler; para yetmezse hiçbir şey alınmaz', () => {
    const total = earned(40, 0, 0)
    const s = set('yaz')
    const owned0: Record<string, boolean> = { 'memo:gunes': true }
    const w0 = walletOf(total, owned0, 'memo')
    const st = setStatus('memo', s, owned0)
    const plan = planSetBuy('memo', s, owned0, w0)!
    expect(plan.spent).toBe(st.price)
    expect(walletOf(total, plan.owned, 'memo')).toBe(w0 - st.price)
    expect(setStatus('memo', s, plan.owned).complete).toBe(true)
    // yalnız bu yolcuya yazılır
    expect(setStatus('uktun', s, plan.owned).complete).toBe(false)
    // tek parça bile eksik kalacaksa alım yok
    expect(planSetBuy('memo', s, owned0, st.price - 1)).toBeNull()
    // hepsi zaten senin: alınacak bir şey yok
    expect(planSetBuy('memo', s, plan.owned, 999)).toBeNull()
  })
  it('Usta Mührü bekleyen parça varsa set parayla alınmaz', () => {
    const fake: OutfitSet = { id: 'deneme', name: 'Deneme', nameEn: 'Test', head: 'defne', face: 'gunes', back: 'heybe' }
    expect(setStatus('uktun', fake, {}).sealed).toHaveLength(1)
    expect(planSetBuy('uktun', fake, {}, 999)).toBeNull()
    expect(planSetBuy('uktun', fake, {}, 999, 10)).not.toBeNull()
  })
  it('denenen kombin de toplu alınır: kitParts yolcunun kendi görünümünü saymaz', () => {
    const k: Kit = { head: 'kova', face: 'dalis', back: 'yok', look: { hs: 'afro', oc: 'ozgun' } }
    expect(kitParts('uktun', k).map((p) => p.id)).toEqual(['kova', 'dalis', 'afro'])
    const st = bundleStatus('uktun', kitParts('uktun', k), {})
    expect(st.price).toBe(6 + 6 + 5)
    expect(planBundleBuy('uktun', kitParts('uktun', k), {}, 17)!.bought).toHaveLength(3)
  })
  it('seti giymek setin yuvalarını değiştirir, öbürlerini bırakır; görünüm eksen eksen ezilir', () => {
    const base: Kit = { head: 'fes', face: 'yok', back: 'gitar', look: { hc: 'mavi' } }
    const k = wearSet('uktun', set('disko'), base)
    expect(k.head).toBe('fes')
    expect(k.face).toBe('gunes')
    expect(k.back).toBe('gitar')
    expect(k.look).toMatchObject({ hc: 'ates', hs: 'afro', oc: 'safran', op: 'gokkusagi' })
    expect(wearingSet('uktun', set('disko'), k)).toBe(true)
    expect(wearingSet('uktun', set('disko'), base)).toBe(false)
  })
})

describe('kayıtlı kombinler', () => {
  it('yuvaya yazılır, silinir; öbür yolcuya ve yuvalara dokunmaz', () => {
    const k: Kit = { head: 'fes', face: 'gunes', back: 'yok', look: { hs: 'afro' } }
    let o = setOutfit(undefined, 'uktun', 1, toOutfit(k))
    expect(o.uktun).toHaveLength(OUTFIT_SLOTS)
    expect(o.uktun![0]).toBeNull()
    expect(outfitKit('uktun', o.uktun![1]!)).toMatchObject({ head: 'fes', face: 'gunes', back: 'yok' })
    o = setOutfit(o, 'memo', 0, toOutfit(NO_KIT))
    o = setOutfit(o, 'uktun', 1, null)
    expect(o.uktun![1]).toBeNull()
    expect(o.memo![0]).toEqual({ head: 'yok', face: 'yok', back: 'yok' })
  })
  it('giymek için kombindeki her şey alınmış olmalı', () => {
    const k: Kit = { head: 'fes', face: 'yok', back: 'yok', look: { hs: 'afro' } }
    expect(outfitOwned('uktun', k, { 'uktun:fes': true })).toBe(false)
    expect(outfitOwned('uktun', k, { 'uktun:fes': true, 'uktun:hs:afro': true })).toBe(true)
  })
  it('buluttan gelen bozuk kayıt temizlenir; birleşmede bu cihazın listesi önce gelir ve kayıt kaybolmaz', () => {
    const dirty = cleanOutfits({ uktun: [{ head: 'fes', face: 'kanat', back: 1, look: { hs: 'yok-boyle' } }, 'x'], memo: 'bozuk', kedi: [] })!
    expect(dirty.uktun![0]).toEqual({ head: 'fes', face: 'yok', back: 'yok' })
    expect(dirty.uktun![1]).toBeNull()
    expect(dirty.memo).toBeUndefined()
    const local = setOutfit(undefined, 'uktun', 0, toOutfit({ ...NO_KIT, head: 'bere' }))
    const cloud = setOutfit(setOutfit(undefined, 'uktun', 2, toOutfit({ ...NO_KIT, head: 'fes' })), 'memo', 0, toOutfit({ ...NO_KIT, back: 'gitar' }))
    const m = mergeOutfits(local, cloud)!
    expect(m.uktun![0]!.head).toBe('bere')
    expect(m.memo![0]!.back).toBe('gitar')
    // kayıt yolu: mergeSaves ve cleanIncoming alanı taşır
    const s = mergeSaves({ ...defaultSave(), outfits: local }, { ...defaultSave(), outfits: cloud })
    expect(s.outfits?.memo?.[0]?.back).toBe('gitar')
    expect(cleanIncoming({ outfits: { uktun: [{ head: 'fes', face: 'yok', back: 'yok' }] } }).outfits?.uktun?.[0]?.head).toBe('fes')
  })
})

describe('5 Aralık genişlemesi', () => {
  it('yeni saç stilleri iki yolcuya da açık ve çizim tablosunda var', () => {
    for (const id of ['afro', 'uzunduz', 'yuksekat', 'orgutac', 'kazitopuz', 'kivirciat', 'daginikuzun', 'bob', 'kazima', 'ciftopuz', 'dalgali', 'yantarama', 'dalgakisa'])
      for (const h of HEROES) {
        expect(optionsFor(h, 'hs').some((o) => o.id === id), `${id} ${h}`).toBe(true)
        expect(HAIR_STYLES[id]).toBeDefined()
      }
  })
  it('geçmiş günlerin vitrini yeni öğelerle kaymaz (dealRefund eski günleri yeniden hesaplar)', () => {
    for (const h of HEROES)
      for (const day of ['2026-11-20', '2026-12-01', '2026-12-04']) {
        for (const d of vitrinFor(day, h)) {
          const x = d.kind === 'acc' ? ACCESSORIES.find((a) => a.id === d.id)! : optionsFor(h, d.axis).find((o) => o.id === d.id)!
          expect(inVitrin(x, h, day)).toBe(true)
          expect(x.since === undefined || ('wasFor' in x && x.wasFor === poolOf(h))).toBe(true)
        }
      }
    // genişleme gününden sonra yeni öğeler havuza girer
    expect(inVitrin({ since: '2026-12-05' }, 'uktun', '2026-12-05')).toBe(true)
    expect(inVitrin({ since: '2026-12-05', wasFor: 'uktun' }, 'memo', '2026-12-04')).toBe(false)
  })
})
