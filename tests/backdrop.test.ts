import { describe, expect, it } from 'vitest'
import { backdropHaze } from '@/game/paintings'
import { CITY } from '@/game/art'
import { calmLayer } from '@/game/atmosphere'

const rgb = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

describe('manzara ile zemin ayrımı', () => {
  it('manzara zeminin taş rengine yaklaştıkça pus güçlenir', () => {
    const tile = rgb(CITY.roma.tile)
    const same = backdropHaze(tile, tile)
    const far = backdropHaze([60, 90, 160], tile)
    expect(same.air).toBeGreaterThan(far.air)
    expect(same.fade).toBeGreaterThan(far.fade)
  })
  it('gri taşın karşısında manzara rengini korur (Edinburgh)', () => {
    expect(backdropHaze([128, 110, 90], [110, 110, 114]).fade).toBeLessThan(0.25)
  })
  it('sıcak taşa serin pus, serin taşa ılık pus çalar', () => {
    const warm = backdropHaze([128, 128, 128], rgb('#c4784e')).tint
    const cool = backdropHaze([128, 128, 128], rgb('#6a7c9a')).tint
    expect(warm[2]).toBeGreaterThan(warm[0])
    expect(cool[0]).toBeGreaterThan(cool[2])
  })
  it('taşla aynı renkteki manzara taştan uzağa itilir (Denizli: beyaz taş, beyaz traverten)', () => {
    const tile = rgb(CITY.denizli.tile)
    const { tint, air } = backdropHaze([211, 210, 199], tile)
    expect(tile[0] - (211 * (1 - air) + tint[0] * air)).toBeGreaterThan(40)
  })
  it('pusun yönü zemin hizasındaki koyu örtüyle birlikte seçilir (Samsun: açık pus örtünün altında taşa geri dönüyordu)', () => {
    const tile = rgb(CITY.samsun.tile)
    const { tint } = backdropHaze(tile, tile)
    expect(tint[0]).toBeLessThan(140)
  })
  it('her şehirde manzara bir ölçüde geri çekilir, hiçbirinde boğulmaz', () => {
    for (const s of Object.values(CITY)) {
      const h = backdropHaze([128, 110, 100], rgb(s.tile))
      expect(h.air).toBeGreaterThanOrEqual(0.16)
      expect(h.air).toBeLessThanOrEqual(0.32)
      expect(h.fade).toBeLessThanOrEqual(0.52)
    }
  })
  it('çizim katmanı: sakin katman değişmez, bağıran katman kısılır ama rengini yitirmez, yakın katmanın bütçesi en dar', () => {
    expect(calmLayer(50, 40, 1)).toEqual([1, 1])
    const [petra, wave] = calmLayer(138, 60, 1)
    expect(petra * 138).toBeLessThan(95)
    expect(petra * 138).toBeGreaterThan(70)
    expect(wave).toBeLessThan(1)
    expect(calmLayer(100, 40, 1)[0]).toBeLessThan(calmLayer(100, 40, 0)[0])
  })
})
