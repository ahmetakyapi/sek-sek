import { expect, it } from 'vitest'
import { CHIP_MAX, mainTones, stepChips, throwChips, type Chip } from '../game/debris'

const fly = (hz: number) => {
  const list: Chip[] = [{ stuff: 'stone', x: 0, y: 0, vx: 60, vy: -120, rot: 0, spin: 4, size: 3, life: 1, floor: 30, color: '#fff', edge: '#000', k: 0.5 }]
  for (let i = 0; i < hz * 0.3; i++) stepChips(list, 1 / hz)
  return list[0]
}

it('pieces follow the same path at 60 and 240 Hz and never sink below the floor', () => {
  expect(Math.abs(fly(60).x - fly(240).x)).toBeLessThan(0.5)
  expect(Math.abs(fly(60).y - fly(240).y)).toBeLessThan(2)
  const list: Chip[] = []
  throwChips(list, 'metal', 0, 0, 20, 150, 20, [['#fff', '#000']])
  for (let i = 0; i < 200; i++) {
    stepChips(list, 1 / 60)
    for (const q of list) expect(q.y).toBeLessThanOrEqual(q.floor + 0.001)
  }
  expect(list).toHaveLength(0)
  for (let i = 0; i < 20; i++) throwChips(list, 'fur', 0, 0, 20, 150, 20, [['#fff', '#000']])
  expect(list).toHaveLength(CHIP_MAX)
})

it('main colours skip ink and see-through edges and do not repeat themselves', () => {
  const px = [...Array(6).fill([200, 60, 40, 255]), ...Array(4).fill([204, 62, 44, 255]), ...Array(5).fill([60, 120, 200, 255]), ...Array(20).fill([10, 8, 12, 255]), ...Array(20).fill([250, 250, 250, 40])].flat()
  const tones = mainTones(px)
  expect(tones.map(([c]) => c)).toHaveLength(2)
  expect(tones[1][0]).toBe('rgb(60,120,200)')
})
