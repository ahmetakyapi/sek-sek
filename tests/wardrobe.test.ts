import { describe, expect, it } from 'vitest'
import { HEROES, NO_KIT, kitKey } from '../game/accessories'
import { outfitOwned } from '../game/sets'
import { COLOR_PRESETS, CUSTOM_COLOR_PRICE, CUSTOM_KEY, lookKey } from '../game/looks'
import { SHOP_CATEGORIES, applyPreset, categoryOf, customLocksNeeded, customLocksPrice, festiveItems, foldTr, hexToHsl, hslToHex, isNewSince, isYilbasi, landingTab, matchesQuery, normalizeHex, offerIndex, presetStatus, presetsFor, searchCloset, suggestOutfit, tabsOf, type ShopTab } from '../lib/wardrobe'

describe('Mağazada hızlı deneme', () => {
  it('ilk günden itibaren her yolcuda gerçekten farklı ve giyilebilir bir öneri verir, yüzü ve önceki seçimi korur', () => {
    for (const hero of HEROES) {
      const worn = { ...NO_KIT, look: { sk: 'bugday', rs: 'normal', oc: 'mor' } }
      const first = suggestOutfit(hero, worn, worn, {}, 0, () => 0)
      const second = suggestOutfit(hero, worn, first, {}, 0, () => 0)
      expect(new Set([worn, first, second].map(kitKey)).size).toBe(3)
      expect(second.look?.sk).toBe('bugday')
      expect(worn.look.oc).toBe('mor')
      expect(outfitOwned(hero, second, {})).toBe(true)
    }
  })

  it('havuzu ortak yolcuların sahipliğini ayırır, eski ortak parçaları ve mühür kilidini tanır', () => {
    const owned = { 'uktun:fiyonk': true, gozluk: true, 'memo:fener': true }
    const draw = (seals: number) => suggestOutfit('lina', NO_KIT, NO_KIT, owned, seals, () => .99)
    expect(draw(0)).toMatchObject({ head: 'yok', face: 'gozluk', back: 'yok' })
    expect(draw(10).head).toBe('defne')
    expect(outfitOwned('lina', draw(10), owned, 10)).toBe(true)
  })

  it('aynı adlı kıyafet ve saç renklerinin indirimleri karışmaz', () => {
    const deals = [{ kind: 'look' as const, axis: 'hc' as const, id: 'lila', price: 3, sale: 2 }]
    expect(offerIndex(deals, 'lila', 'hc')).toBe(0)
    expect(offerIndex(deals, 'lila', 'oc')).toBe(-1)
    expect(offerIndex(deals, 'lila')).toBe(-1)
  })
})

describe('Mağaza gezintisi', () => {
  it('her sekme tam bir kategoride; son bakılan sekme hatırlanır, yoksa ilki açılır', () => {
    const all: ShopTab[] = SHOP_CATEGORIES.flatMap((c) => tabsOf(c, true))
    expect(new Set(all).size).toBe(all.length)
    for (const c of SHOP_CATEGORIES) for (const t of tabsOf(c, true)) expect(categoryOf(t)).toBe(c)
    expect(tabsOf('gorunum', false)).toContain('colors')
    expect(landingTab('kilik', false, 'scarf')).toBe('scarf')
    expect(landingTab('kilik', false, 'hair')).toBe('head')
    // sezon dışında Yılbaşı sekmesi yok, sezonda Öne Çıkan'ın en üstünde
    expect(tabsOf('featured', false)).not.toContain('yilbasi')
    expect(tabsOf('featured', true)[0]).toBe('yilbasi')
    expect(landingTab('featured', true)).toBe('yilbasi')
    expect(landingTab('featured', true, 'setler')).toBe('setler')
  })
})

describe('Yılbaşı tarih aralığı', () => {
  it('20 Aralık - 6 Ocak (uçlar dahil, yıl sınırını aşar)', () => {
    for (const d of ['2026-12-20', '2026-12-31', '2027-01-01', '2027-01-06', '2026-01-03']) expect(isYilbasi(d)).toBe(true)
    for (const d of ['2026-12-19', '2027-01-07', '2026-06-15', '2026-11-30', 'bozuk', '']) expect(isYilbasi(d)).toBe(false)
  })
  it('"Yeni" rozeti yayın gününden 14 gün sürer', () => {
    expect(isNewSince('2026-12-19', '2026-12-19')).toBe(true)
    expect(isNewSince('2026-12-19', '2027-01-02')).toBe(true)
    expect(isNewSince('2026-12-19', '2027-01-03')).toBe(false)
    expect(isNewSince('2026-12-19', '2026-12-18')).toBe(false)
    expect(isNewSince(undefined, '2026-12-19')).toBe(false)
  })
  it('Yılbaşı renk kombinleri koleksiyonda toplanır', () => {
    const f = festiveItems('uktun')
    expect(f.presets.length).toBeGreaterThanOrEqual(3)
    for (const p of f.presets) expect(p.season).toBe('yilbasi')
  })
})

describe('Mağaza araması', () => {
  it('Türkçe büyük/küçük harf ve aksan duyarsızdır', () => {
    expect(foldTr('İSTANBUL ŞAPKA')).toBe('istanbul sapka')
    expect(foldTr('Iğdır')).toBe('igdir')
    expect(matchesQuery('LACİVERT', 'Lacivert & Bej', 'Navy & Beige')).toBe(true)
    expect(matchesQuery('lacivert bej', 'Lacivert & Bej', 'Navy & Beige')).toBe(true)
    expect(matchesQuery('navy', 'Lacivert & Bej', 'Navy & Beige')).toBe(true)
    expect(matchesQuery('kirmizi', 'Kırmızı', 'Red')).toBe(true)
    expect(matchesQuery('mor', 'Lacivert', 'Navy')).toBe(false)
    expect(matchesQuery('   ', 'Lacivert')).toBe(false)
  })
  it('aksesuar, görünüm, set ve hazır kombin adlarında bulur; boş sorgu sonuç vermez', () => {
    expect(searchCloset('uktun', '')).toEqual([])
    const navy = searchCloset('uktun', 'LACİVERT')
    expect(navy.some((h) => h.kind === 'preset' && h.id === 'lacivert-bej')).toBe(true)
    expect(navy.some((h) => h.kind === 'look' && h.axis === 'oc')).toBe(true)
    expect(searchCloset('uktun', 'zzzzqq')).toEqual([])
    expect(searchCloset('uktun', 'a', 5).length).toBeLessThanOrEqual(5)
  })
})

describe('Özel renk kilidi ve hazır kombinler', () => {
  const look = { oc: '#12ab34', bc: 'bej' }
  it('serbest renk kilidi eksen başına bir kez ve CUSTOM_COLOR_PRICE', () => {
    expect(customLocksNeeded('uktun', look as never, {})).toEqual(['oc'])
    expect(customLocksNeeded('uktun', look as never, { [lookKey('uktun', 'oc', CUSTOM_KEY)]: true })).toEqual([])
    // yolcuya özgü: Memo'nun kilidi Uktun'a geçmez
    expect(customLocksNeeded('uktun', look as never, { [lookKey('memo', 'oc', CUSTOM_KEY)]: true })).toEqual(['oc'])
    const both = { oc: '#12ab34', bc: '#ffffff' } as never
    expect(customLocksPrice(customLocksNeeded('uktun', both, {}))).toBe(2 * CUSTOM_COLOR_PRICE)
    expect(customLocksNeeded('uktun', { oc: 'lacivert' } as never, {})).toEqual([])
  })
  it('hazır kombin ayrı satılmaz: eksik fiyatı seçeneklerin toplamıdır', () => {
    for (const p of COLOR_PRESETS) {
      const free = presetStatus('uktun', p, {})
      const all = Object.fromEntries(['oc', 'bc', 'op'].map((ax) => [lookKey('uktun', ax as never, (p as never)[ax]), true]))
      expect(presetStatus('uktun', p, all).complete).toBe(true)
      expect(free.price).toBeGreaterThanOrEqual(0)
      expect(free.complete).toBe(free.missing === 0)
    }
    const p = COLOR_PRESETS[0]
    const look = applyPreset('uktun', undefined, p)
    expect(look?.oc).toBe(p.oc)
    expect(look?.bc).toBe(p.bc)
    expect(presetsFor('memo').every((x) => !x.for || x.for === 'memo')).toBe(true)
  })
  it('renk dönüşümleri gidiş-dönüşte kararlı, hex girişi doğrulanır', () => {
    expect(normalizeHex('ABC')).toBe('#aabbcc')
    expect(normalizeHex(' #AABBCC ')).toBe('#aabbcc')
    expect(normalizeHex('#12345')).toBeNull()
    expect(normalizeHex('zzzzzz')).toBeNull()
    for (const c of ['#ff0000', '#00ff00', '#3a2e5c', '#ffffff', '#000000', '#808080']) {
      const [h, s, l] = hexToHsl(c)
      const back = hslToHex(h, s, l)
      const d = [1, 3, 5].map((i) => Math.abs(parseInt(c.slice(i, i + 2), 16) - parseInt(back.slice(i, i + 2), 16)))
      expect(Math.max(...d)).toBeLessThanOrEqual(3)
    }
    expect(hslToHex(0, 100, 50)).toBe('#ff0000')
  })
})
