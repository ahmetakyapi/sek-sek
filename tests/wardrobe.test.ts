import { describe, expect, it } from 'vitest'
import { HEROES, NO_KIT, kitKey } from '../game/accessories'
import { outfitOwned } from '../game/sets'
import { offerIndex, suggestOutfit } from '../lib/wardrobe'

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
