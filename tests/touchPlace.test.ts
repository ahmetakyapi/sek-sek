import { describe, expect, it } from 'vitest'
import { HOME, SIZE, collide, readPlace } from '../lib/touchPlace'

describe('dokunmatik düğmelerin yeri', () => {
  it('dik ve yatay ayrı okunur, bozuk kayıt varsayılana düşer', () => {
    const raw = JSON.stringify({ dik: { jump: { x: -0.1, y: -0.2, s: 1.2 } } })
    expect(readPlace(raw, 'dik').jump).toEqual({ x: -0.1, y: -0.2, s: 1.2 })
    expect(readPlace(raw, 'dik').dash).toEqual(HOME)
    expect(readPlace(raw, 'yatay').jump).toEqual(HOME)
    for (const bad of [null, '', '{', 'null', '[]', '{"dik":5}']) expect(readPlace(bad, 'dik')).toEqual({ jump: HOME, dash: HOME })
  })
  it('sınır dışı değer düğmeyi ekrandan çıkaramaz', () => {
    const far = readPlace(JSON.stringify({ dik: { dash: { x: 9, y: -9, s: 40 } } }), 'dik').dash
    expect(far).toEqual({ x: 0.5, y: -0.75, s: SIZE.max })
  })
  it('üst üste binen düğmeler ayırt edilir', () => {
    expect(collide({ x: 0, y: 0, r: 40 }, { x: 50, y: 0, r: 40 })).toBe(true)
    expect(collide({ x: 0, y: 0, r: 40 }, { x: 90, y: 0, r: 40 })).toBe(false)
  })
})
