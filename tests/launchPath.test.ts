import { describe, expect, it } from 'vitest'
import { World } from '../game/sim'
import { launchPath } from '../game/launchPath'
import { ALL_LEVELS, LEVELS } from '../game/levels'

const HOLD = { left: false, right: true, up: false, down: false, jump: true, jumpPressed: false, dashPressed: false }

/** n. bambunun üstüne bırakır (at: 0 sol uç, 1 sağ uç), gerilince zıplatır; yolun tahminini ve gerçek uçuşu verir */
function shoot(level: (typeof LEVELS)[number], n: number, at: number) {
  const w = new World(level)
  w.enemies.length = 0
  const pl = w.platforms.filter((q) => q.axis === 'k')[n]
  const p = w.player
  Object.assign(p, { x: pl.x - p.w / 2 + 1 + (pl.w - 2) * at, y: pl.y - p.h, vx: 0, vy: 0, grounded: true, onPlatform: pl })
  for (let i = 0; i < 240 && !((pl.bt ?? 0) > 0.1); i++) w.step(1 / 120, { ...HOLD, right: false, jump: false })
  const path = launchPath(w, pl, 1, true)
  const real: [number, number][] = []
  for (let i = 0; i < 270; i++) {
    w.step(1 / 120, { ...HOLD, jumpPressed: i === 0 })
    if (p.dead || p.inv || p.grounded || p.wallDir) break
    real.push([p.x + p.w / 2, p.y + p.h / 2])
  }
  return { w, path, real }
}

describe('bambunun noktalı yolu', () => {
  const pisa = ALL_LEVELS.find((l) => l.id === 'pisa')!

  // Honolulu rüzgârlıdır, Isfahan'da atış duvara değer (oradan sonrası duvarda kaymaktır)
  it('gerçek atışla aynı yerden geçer', () => {
    for (const [id, n, at, far] of [['pisa', 1, 0, 1], ['pisa', 1, 0.5, 1], ['pisa', 1, 1, 1], ['honolulu', 0, 0.5, 5], ['isfahan', 0, 0.5, 5]] as const) {
      const { path, real } = shoot(ALL_LEVELS.find((l) => l.id === id)!, n, at)
      expect(real.length).toBeGreaterThan(60)
      // ilk adım kalkıştır; ondan sonra iki yol ayrılmaz (rüzgâr uçuşta değişir, birkaç piksel)
      const off = Math.max(...real.slice(1).map(([x, y], i) => Math.min(...path.points.slice(Math.max(0, i - 3), i + 5).map(([a, b]) => Math.hypot(a - x, b - y)))))
      expect(off, `${id} duruş ${at}`).toBeLessThan(far)
    }
  })

  it('Çardak’ta tam gerilen atış hiçbir duruşta dikene çarpmaz (elle oynanan Pisa)', () => {
    for (const at of [0, 0.25, 0.5, 0.75, 1]) {
      const { w, path } = shoot(pisa, 1, at)
      expect([w.player.dead, path.hit], `duruş ${at}`).toEqual([false, false])
      expect(w.player.inv, `duruş ${at} kapıya varır`).toBe(true)
    }
  })

  it('dikene değecek atışı önceden gösterir', () => {
    const map = pisa.map.map((r, y) => (y === 3 ? r.slice(0, 332) + 'vvvvvv' + r.slice(338) : r))
    const { w, path } = shoot({ ...pisa, map }, 1, 0.5)
    expect([w.player.dead, path.hit]).toEqual([true, true])
    expect(Math.abs(path.points.at(-1)![0] - (w.player.x + w.player.w / 2))).toBeLessThan(6)
  })
})
