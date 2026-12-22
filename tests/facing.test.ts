import { describe, expect, it } from 'vitest'
import { TURN_SEC, facingOf } from '../game/facing'
import { BOSS_SHAPE, CREATURE_SHAPE, HEAD_SHAPE, SCARF_SHAPE, TORSO_SHAPE, newYawCtx, warpUnit } from '../game/yawWarp'

describe('hacimli dönüş eğrileri', () => {
  const shapes = { baş: HEAD_SHAPE, gövde: TORSO_SHAPE, atkı: SCARF_SHAPE, düşman: CREATURE_SHAPE, boss: BOSS_SHAPE }
  it.each(Object.entries(shapes))('%s: soldan sağa sıra bozulmaz, dış hat yerinde kalır', (_n, s) => {
    let last = -Infinity
    for (let u = -1.6; u <= 1.6; u += 0.02) {
      const v = warpUnit(s, u)
      expect(v).toBeGreaterThan(last)
      last = v
    }
    expect(warpUnit(s, -1)).toBe(-1)
    expect(warpUnit(s, 1)).toBeCloseTo(1, 9)
  })
  it('tam önde yüz ortadadır: iki göz ve fermuar aynalanınca yer değiştirmez', () => {
    expect(warpUnit(HEAD_SHAPE, 0.24)).toBeCloseTo(-warpUnit(HEAD_SHAPE, 0.72), 9)
    expect(warpUnit(TORSO_SHAPE, 0.5)).toBeCloseTo(0, 9)
  })
  it('yaw 0 çizimi değiştirmez, dönüşüm altında da', () => {
    const calls: number[][] = []
    const real = { save() {}, restore() {}, translate() {}, scale() {}, rotate() {}, moveTo: (x: number, y: number) => calls.push([x, y]) }
    const c = newYawCtx().begin(real as unknown as CanvasRenderingContext2D, HEAD_SHAPE, 0, 0, 10, 0)
    c.save()
    c.translate(3, 4)
    c.rotate(0.7)
    c.scale(2, 0.5)
    c.moveTo(1.5, -2)
    c.restore()
    c.moveTo(-6, 5)
    expect(calls[0][0]).toBeCloseTo(1.5, 9)
    expect(calls[0][1]).toBeCloseTo(-2, 9)
    expect(calls[1]).toEqual([-6, 5])
  })
})

describe('canlıların dönüş saati', () => {
  const sec = TURN_SEC.enemy
  it('ilk görünüşte dönmez; dönüşün yarısında yeni yöne geçer ve biter', () => {
    const e = {}
    expect(facingOf(e, 1, 5, sec)).toMatchObject({ dir: 1, yaw: 0 })
    expect(facingOf(e, -1, 6, sec)).toMatchObject({ dir: 1, yaw: 0 })
    expect(facingOf(e, -1, 6 + sec * 0.4, sec).dir).toBe(1)
    const mid = facingOf(e, -1, 6 + sec * 0.5, sec)
    expect(mid.dir).toBe(-1)
    expect(mid.yaw).toBeCloseTo(1, 6)
    expect(facingOf(e, -1, 6 + sec, sec)).toMatchObject({ dir: -1, yaw: 0 })
  })
  it('yarıda geri dönünce açı sıçramaz', () => {
    const e = {}
    facingOf(e, 1, 0, sec)
    facingOf(e, -1, 1, sec)
    const a = { ...facingOf(e, -1, 1 + sec * 0.3, sec) }
    const b = { ...facingOf(e, 1, 1 + sec * 0.3, sec) }
    expect(b.dir).toBe(a.dir)
    expect(b.yaw).toBeCloseTo(a.yaw, 6)
  })
})
