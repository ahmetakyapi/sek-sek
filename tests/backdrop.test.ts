import { describe, expect, it } from 'vitest'
import { backdropHaze, backdropGlide, backdropPan, backdropShot, backdropStarts } from '@/game/paintings'
import { CITY } from '@/game/art'
import { calmLayer, journeyLight, moodOf } from '@/game/atmosphere'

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

describe('yol ışığı', () => {
  const at = (id: 'atina' | 'oslo', t: number) => journeyLight(moodOf(CITY[id]), CITY[id].sky[0], t)
  it('şehrin başı pusla açılır, sonu akşama iner; ortada resim olduğu gibi kalır', () => {
    expect(at('atina', 0).op).toBe('source-over')
    expect(at('atina', 0.25)).toEqual({ op: 'multiply', stops: Array(3).fill('rgba(255,255,255,1.000)') })
    const end = at('atina', 1).stops[0].match(/\d+/g)!.map(Number)
    expect(end[2]).toBeGreaterThan(end[0])
    expect(at('atina', 2)).toEqual(at('atina', 1))
  })
  it('gece geçen şehirde sonda hava kararmaz, şafak söker', () => {
    const night = journeyLight(moodOf(CITY.atina), '#0b1030', 1)
    expect(night.op).toBe('source-over')
  })
})

describe('manzaranın sahneleri', () => {
  it('her parça resmin başka yerini gösterir, kadraj resmin dışına taşmaz, son parça sağ uçtadır', () => {
    for (const [natural, span] of [[816, 1.36], [1600, 1.36], [816, 3.2]])
      for (let n = 1; n <= 9; n++) {
        const shots = Array.from({ length: n }, (_, i) => backdropShot(i, n, natural, span))
        for (const [x, y, w, h] of shots) {
          expect(Math.min(x, y)).toBeGreaterThanOrEqual(0)
          expect(Math.max(x + w, y + h)).toBeLessThanOrEqual(1.000001)
        }
        for (let i = 1; i < n; i++) expect(Math.abs(shots[i][0] - shots[i - 1][0]) + Math.abs(shots[i][2] - shots[i - 1][2])).toBeGreaterThan(0.05)
        if (n > 1) expect(shots[n - 1][0] + shots[n - 1][2]).toBeCloseTo(1)
      }
  })
  it('kadraj yenisine kayar: uçlar tam, arası resmin içinde ve tek yönde, başı sonu yavaş', () => {
    const a = backdropShot(0, 5), b = backdropShot(1, 5)
    const at = (k: number) => backdropGlide(a, b, k)
    expect(at(0)).toEqual(a)
    at(1).forEach((v, i) => expect(v).toBeCloseTo(b[i], 6))
    let last = a[0]
    for (let k = 0.05; k <= 1; k += 0.05) {
      const [x, y, w, h] = at(k)
      expect(Math.min(x, y) >= 0 && x + w <= 1.0001 && y + h <= 1.0001).toBe(true)
      expect(x).toBeGreaterThanOrEqual(last)
      last = x
    }
    expect(at(0.1)[0] - a[0]).toBeLessThan((b[0] - a[0]) * 0.02)
  })
  it('sahne yol parçasında değişir, meydan yolu kendi sahnesidir; kaydı olmayan haritada da sınırlar vardır', () => {
    expect(backdropStarts(600, [90, 180], 480)).toEqual([90, 180, 480])
    expect(backdropStarts(600, [90, 470], 480)).toEqual([90, 480])
    expect(backdropStarts(400, undefined, null).length).toBeGreaterThan(3)
    expect(backdropStarts(60, undefined, null)).toEqual([])
  })
  it('kadrajın payından taşmaz ve kameranın onda birinden hızlı kaymaz', () => {
    const slack = [200, 60] as const
    let last = backdropPan(0, 0, 900, slack, 4)
    expect(last).toEqual([0, 60])
    for (let x = 10; x <= 1200; x += 10) {
      const p = backdropPan(x, x, 900, slack, 4)
      expect(p[0] - last[0]).toBeLessThanOrEqual(4.0001)
      expect(last[1] - p[1]).toBeLessThanOrEqual(4.0001)
      expect(p[0]).toBeLessThanOrEqual(200)
      expect(p[1]).toBeGreaterThanOrEqual(0)
      last = p
    }
  })
})
