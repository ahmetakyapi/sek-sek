import { describe, expect, it } from 'vitest'
import { backdropHaze } from '@/game/paintings'
import { CITY } from '@/game/art'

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
  it('sıcak taşa serin pus, serin taşa ılık pus çalar', () => {
    const warm = backdropHaze([128, 128, 128], rgb('#c4784e')).tint
    const cool = backdropHaze([128, 128, 128], rgb('#6a7c9a')).tint
    expect(warm[2]).toBeGreaterThan(warm[0])
    expect(cool[0]).toBeGreaterThan(cool[2])
  })
  it('her şehirde manzara bir ölçüde geri çekilir, hiçbirinde boğulmaz', () => {
    for (const s of Object.values(CITY)) {
      const h = backdropHaze([128, 110, 100], rgb(s.tile))
      expect(h.air).toBeGreaterThanOrEqual(0.16)
      expect(h.air).toBeLessThanOrEqual(0.32)
      expect(h.fade).toBeLessThanOrEqual(0.52)
    }
  })
})
