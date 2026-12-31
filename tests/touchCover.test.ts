import { describe, expect, it } from 'vitest'
import { touchCovers } from '../game/touchCover'
import { mk } from './helpers/world'

const T = 16
const row = (s: string) => s.padEnd(40)
const w = mk([...Array<string>(6).fill(row('')), row(''), row('  P     C      ^'), '#'.repeat(40)])
const view = { camX: 0, camY: 0, viewW: 40 * T, viewH: 9 * T }
const at = (tx: number, ty: number) => ({ x: (tx + 0.5) / 40, y: (ty + 0.5) / 9, r: 1.2 / 40 })

describe('saydamlaşan dokunmatik düğme', () => {
  it('arkasında diken ya da alınmamış hatıra varken görünür kılar, düz zeminde durur', () => {
    expect(touchCovers(w, view, at(15, 7))).toBe(true)
    expect(touchCovers(w, view, at(8, 7))).toBe(true)
    expect(touchCovers(w, view, at(25, 7))).toBe(false)
    w.pickups[0].taken = true
    expect(touchCovers(w, view, at(8, 7))).toBe(false)
  })

  it('hafıza ve ritim taşında, uçan okta da saydamlaşır', () => {
    const q = mk([...Array<string>(6).fill(row('')), row('        ê     {'), row('  P'), '#'.repeat(40)])
    expect(touchCovers(q, view, at(8, 6))).toBe(true)
    expect(touchCovers(q, view, at(14, 6))).toBe(true)
    expect(touchCovers(q, view, at(25, 6))).toBe(false)
    q.projectiles.push({ x: 25 * T, y: 6 * T, w: 8, h: 4, vx: -50 })
    expect(touchCovers(q, view, at(25, 6))).toBe(true)
  })
})
