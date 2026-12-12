import { describe, expect, it } from 'vitest'
import { FLIP_T, flipAt, hopAt, moveStyle } from '@/game/heroMoves'

/** Yolcuya özgü hareket üslubu (game/heroMoves.ts): yalnız çizim, saate bağlı ve sınırlı. */
describe('hareket üslubu', () => {
  it('takla tam bir tur döner, başta ve sonda toplanma yok', () => {
    const r: [number, number] = [0, 0]
    expect(flipAt(0, r)).toEqual([0, 0])
    const end = flipAt(FLIP_T, [0, 0])
    expect(end[0]).toBeCloseTo(Math.PI * 2)
    expect(end[1]).toBeLessThan(0.6)
    let prev = -1
    for (let e = 0; e <= FLIP_T; e += FLIP_T / 20) {
      const [a, k] = flipAt(e, r)
      expect(a).toBeGreaterThanOrEqual(prev)
      expect(k).toBeGreaterThanOrEqual(0)
      expect(k).toBeLessThanOrEqual(1)
      prev = a
    }
  })

  it('iniş sekmesi küçük ve kısa', () => {
    expect(hopAt(0)).toBe(0)
    expect(hopAt(0.5)).toBe(0)
    for (let t = 0; t < 0.5; t += 0.01) expect(Math.abs(hopAt(t))).toBeLessThanOrEqual(2.2)
  })

  it('Lina takla atar ve süzülür, Teo omuz atar, öbürleri düz', () => {
    expect(moveStyle('lina')).toMatchObject({ flip: true, dash: 'glide', hop: true })
    expect(moveStyle('teo').dash).toBe('shoulder')
    expect(moveStyle('teo').flip).toBeFalsy()
    for (const k of ['uktun', 'memo'] as const) expect(moveStyle(k)).toEqual({ stride: 1, bob: 1, land: 1 })
  })

  it('misafir yolcular iz bırakır: Defne baharat, Ayaz yay, Lale boya; takla ve özel dash yok', () => {
    expect(moveStyle('defne').trail).toBe('spice')
    expect(moveStyle('ayaz').trail).toBe('bow')
    expect(moveStyle('lale').trail).toBe('paint')
    for (const k of ['defne', 'ayaz', 'lale'] as const) {
      expect(moveStyle(k).flip).toBeFalsy()
      expect(moveStyle(k).dash).toBeUndefined()
      expect(moveStyle(k).stride).toBeGreaterThan(0.9)
      expect(moveStyle(k).stride).toBeLessThan(1.1)
    }
  })
})
