import { describe, expect, it } from 'vitest'
import { cardCovers, cardLoad, touchCovers } from '../game/touchCover'
import { platePoints } from '../game/boss'
import { ALL_LEVELS } from '../game/levels'
import { World } from '../game/sim'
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

  it('üst kart yalnız bulmaca taşının üstünde saydamlaşır, dikende durur', () => {
    const q = mk([...Array<string>(6).fill(row('')), row('        ê     ^'), row('  P'), '#'.repeat(40)])
    const card = (tx: number) => ({ x0: tx / 40, x1: (tx + 1) / 40, y0: 6 / 9, y1: 6.9 / 9 })
    expect(cardCovers(q, view, card(8))).toBe(true)
    expect(cardCovers(q, view, card(14))).toBe(false)
  })

  it('ipucu kartı yer seçerken diken boş yerden, bulmaca taşı dikenden ağırdır', () => {
    const q = mk([...Array<string>(6).fill(row('')), row('        ê     ^'), row('  P'), '#'.repeat(40)])
    const load = (tx: number) => cardLoad(q, view, { x0: tx / 40, x1: (tx + 1) / 40, y0: 6 / 9, y1: 6.9 / 9 })
    expect(load(25)).toBe(0)
    expect(load(14)).toBeGreaterThan(0)
    expect(load(8)).toBeGreaterThan(load(14))
  })

  it('ipucu kartı halatın ucundan, kanat halkasından ve tekneden kaçar (elle oynanan Oaxaca, Montevideo, Tokyo)', () => {
    const rows = Array<string>(12).fill(row(''))
    for (let y = 1; y < 6; y++) rows[y] = row('        ö')
    rows[5] = row('        ö             9')
    const q = mk([...rows, row('  P'), '#'.repeat(40)])
    const load = (tx: number, ty: number) => cardLoad(q, { camX: 0, camY: 0, viewW: 40 * T, viewH: 14 * T }, { x0: tx / 40, x1: (tx + 1) / 40, y0: ty / 14, y1: (ty + 0.9) / 14 })
    expect(load(8, 5)).toBeGreaterThan(10)
    expect(load(10, 5)).toBeGreaterThan(10)
    expect(load(22, 5)).toBeGreaterThan(10)
    expect(load(30, 5)).toBe(0)
    const b = mk([...Array<string>(6).fill(row('')), row('     ---'), '####' + 'W'.repeat(32) + '####', row('  P'), '#'.repeat(40)])
    const at = (tx: number) => cardLoad(b, { camX: 0, camY: 0, viewW: 40 * T, viewH: 10 * T }, { x0: tx / 40, x1: (tx + 1) / 40, y0: 0.6, y1: 0.69 })
    expect(at(6)).toBeGreaterThan(10)
    expect(at(20)).toBe(0)
  })

  it('dövüşte boss ve kalkan plakası düğmenin altında kalmaz (elle oynanan Cartagena)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'cartagena')!)
    const b = w.boss!
    Object.assign(b, { state: 'warn', move: 'shield', hidden: false })
    const cam = { camX: b.min - 2 * T, camY: b.floor - 200, viewW: 480, viewH: 270 }
    const disc = (x: number, y: number) => ({ x: (x - cam.camX) / 480, y: (y - cam.camY) / 270, r: 16 / 480 })
    const plate = platePoints(b)[0]
    expect(touchCovers(w, cam, disc(plate, b.floor - 4))).toBe(true)
    expect(touchCovers(w, cam, disc(b.x + b.w / 2, b.y + b.h / 2))).toBe(true)
    b.state = 'sleep'
    expect(touchCovers(w, cam, disc(plate, b.floor - 4))).toBe(false)
  })
})
