import { describe, expect, it } from 'vitest'
import { ECHO, FREEZE, MEMORY, SMALL, memoryGlow } from '../game/states'
import { LEVELS } from '../game/levels'
import { World, restore, snapshot } from '../game/sim'
import { T } from '../game/types'
import { key, solve } from '../scripts/solver'
import { step } from './helpers/world'

/** Hâl kapıları, yankı, kum saati ve hafıza taşları (game/states.ts) */
type Put = (x: number, y: number, c: string, w?: number, h?: number) => void
const H = 16
const FLOOR = 13
const level = (draw: (put: Put) => void, W = 40) => {
  const rows = Array.from({ length: H }, () => Array.from({ length: W }, () => ' '))
  const put: Put = (x, y, c, w = 1, h = 1) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) rows[y + j][x + i] = c
  }
  put(0, FLOOR, '#', W, H - FLOOR)
  put(3, FLOOR - 1, 'P')
  put(W - 2, FLOOR - 1, 'E')
  draw(put)
  return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
}
const world = (draw: (put: Put) => void, W?: number) => new World(level(draw, W))
const at = (w: World, tx: number, ty: number) => Object.assign(w.player, { x: tx * T + 2, y: (ty + 1) * T - w.player.h, vx: 0, vy: 0 })

describe('ters yerçekimi', () => {
  const room = (extra: (put: Put) => void = () => {}) =>
    world((put) => {
      put(0, 0, '#', 40, 3)
      put(8, FLOOR - 1, 'à')
      extra(put)
    })
  it('kapıdan geçen tavana düşer, tavanda yerdekiyle aynı hızda koşar ve aynı yükseklikte zıplar', () => {
    const w = room()
    step(w, 0.2)
    const flat = w.player.y
    let top = flat
    for (let i = 0; i < 100; i++) {
      step(w, 1 / 120, { jump: true }, i === 0)
      top = Math.min(top, w.player.y)
    }
    const apex = flat - top
    step(w, 1.9, { right: true })
    expect(w.player.inv).toBe(true)
    expect(w.player.grounded).toBe(true)
    expect(w.player.y).toBe(3 * T)
    expect(w.player.vx).toBeCloseTo(100, 0)
    step(w, 0.4)
    let low = 0
    for (let i = 0; i < 100; i++) {
      step(w, 1 / 120, { jump: true }, i === 0)
      low = Math.max(low, w.player.y)
    }
    expect(low - 3 * T).toBeCloseTo(apex, 3)
  })
  it('ters yürüyen açık göğe düşünce kaybolur, bayraktan düz doğar', () => {
    const w = world((put) => put(8, FLOOR - 1, 'à'))
    step(w, 3, { right: true })
    expect(w.deaths).toBe(1)
    step(w, 0.3)
    expect(w.player.inv).toBe(false)
  })
  it('tavandan sarkan diken ters yürüyeni öldürür; ikinci kapı düzeltir', () => {
    const w = room((put) => put(16, 3, 'v'))
    step(w, 2.6, { right: true })
    expect(w.deaths).toBe(1)
    const b = room((put) => put(18, 3, 'à'))
    step(b, 3, { right: true })
    expect(b.player.inv).toBe(false)
    expect(b.deaths).toBe(0)
  })
  it('ters gövde platforma, sandığa ve tek yönlü taşa takılmaz; adım olayları gerçek yerdedir', () => {
    const w = room((put) => {
      put(12, 6, '=', 6)
      put(14, FLOOR - 1, 'p')
    })
    step(w, 2, { right: true })
    expect(w.player.y).toBe(3 * T)
    w.events = []
    w.kill()
    const e = w.events.find((q) => q.type === 'death')
    expect(e && 'y' in e && e.y).toBeCloseTo(3 * T + 7, 0)
  })
})

describe('küçülme', () => {
  const den = (extra: (put: Put) => void = () => {}) =>
    world((put) => {
      put(8, FLOOR - 1, 'ò')
      put(14, 0, '#', 4, FLOOR - 1)
      put(14, FLOOR - 1, 'ó', 4)
      extra(put)
    })
  it('büyük yolcu fare deliğinde durur, küçülen geçer; delikte büyüyemez', () => {
    const w = den()
    w.player.gateLock = 0
    at(w, 10, FLOOR - 1)
    step(w, 1, { right: true })
    expect(w.player.x + w.player.w).toBeCloseTo(14 * T, 0)
    const s = den((put) => put(15, FLOOR - 1, 'ò'))
    at(s, 5, FLOOR - 1)
    step(s, 0.8, { right: true })
    expect([s.player.small, s.player.w, s.player.h]).toEqual([true, SMALL.w, SMALL.h])
  })
  it('küçük yolcu yaprak köprüde yürür, büyük düşer; küçük plakayı bastıramaz', () => {
    const leaf = (small: boolean) => {
      const w = world((put) => {
        put(10, 8, 'Ó', 6)
        put(20, FLOOR - 1, '_')
      })
      if (small) Object.assign(w.player, { small, w: SMALL.w, h: SMALL.h })
      at(w, 12, 6)
      step(w, 1)
      const y = w.player.y + w.player.h
      at(w, 20, FLOOR - 1)
      step(w, 0.2)
      return [y, w.switchOn]
    }
    expect(leaf(true)).toEqual([8 * T, false])
    expect(leaf(false)).toEqual([FLOOR * T, true])
  })
  it('bayrak boyu saklar: küçük alınan bayraktan küçük doğulur', () => {
    const w = world((put) => {
      put(6, FLOOR - 1, 'ò')
      put(12, FLOOR - 2, 'F')
    })
    step(w, 1.8, { right: true })
    expect(w.checkpointIndex).toBe(0)
    w.kill()
    step(w, 1)
    expect([w.player.small, w.player.h]).toEqual([true, SMALL.h])
    expect(w.player.y + w.player.h).toBe(FLOOR * T)
  })
})

describe('mıknatıs', () => {
  const lab = (pole: 1 | -1 | 0, draw: (put: Put) => void) => {
    const w = world(draw)
    w.player.pole = pole
    at(w, 10, FLOOR - 1)
    return w
  }
  it('zıt kutuplu tavan taşı çeker ve tutar, aynı kutup kaldırmaz; aşağı basan bırakır', () => {
    const ceil = (put: Put) => put(8, FLOOR - 6, 'Ì', 8)
    const w = lab(1, ceil)
    step(w, 1)
    expect(w.player.y).toBe((FLOOR - 5) * T)
    step(w, 0.2, { right: true })
    expect(w.player.y).toBe((FLOOR - 5) * T)
    step(w, 0.3, { down: true })
    expect(w.player.y).toBeGreaterThan((FLOOR - 5) * T + 8)
    const same = lab(-1, ceil)
    step(same, 0.5)
    expect(same.player.grounded).toBe(true)
  })
  it('aynı kutuplu zemin havada tutar; araya taş girince etki kesilir', () => {
    const w = lab(1, (put) => put(8, FLOOR, 'ì', 6))
    step(w, 3)
    const feet = w.player.y + w.player.h
    expect(feet).toBeLessThan((FLOOR - 4) * T)
    expect(feet).toBeGreaterThan((FLOOR - 8) * T)
    const shut = lab(1, (put) => {
      put(8, FLOOR + 1, 'ì', 6)
    })
    step(shut, 0.5)
    expect(shut.player.grounded).toBe(true)
  })
  it('kutup kapısı renk verir', () => {
    const w = world((put) => {
      put(6, FLOOR - 1, 'í')
      put(12, FLOOR - 1, 'Í')
    })
    step(w, 0.8, { right: true })
    expect(w.player.pole).toBe(1)
    step(w, 1, { right: true })
    expect(w.player.pole).toBe(-1)
  })
})

describe('yankı', () => {
  const hall = () =>
    world((put) => {
      put(8, FLOOR - 1, 'á')
      put(20, 0, '#', 1, FLOOR - 3)
      put(20, FLOOR - 3, 'Á', 1, 3)
    })
  it('kapı plakaya basıldığı kadar, gecikmeyle açılır', () => {
    const w = hall()
    at(w, 8, FLOOR - 1)
    step(w, 1)
    at(w, 12, FLOOR - 1)
    step(w, ECHO.delay - 1.1)
    expect(w.echoGates[0].open).toBe(false)
    step(w, 0.3)
    expect(w.echoGates[0].open).toBe(true)
    step(w, 1)
    expect(w.echoGates[0].open).toBe(false)
  })
  it('içinde biri varken kapanmaz; doğunca yankı susar', () => {
    const w = hall()
    at(w, 8, FLOOR - 1)
    step(w, 0.5)
    at(w, 12, FLOOR - 1)
    step(w, ECHO.delay - 0.3)
    at(w, 20, FLOOR - 1)
    step(w, 2)
    expect(w.echoGates[0].open).toBe(true)
    at(w, 8, FLOOR - 1)
    step(w, 0.5)
    w.kill()
    step(w, 0.8)
    expect(w.echoPlates[0].log.length).toBe(1)
    step(w, ECHO.delay)
    expect(w.echoGates[0].open).toBe(false)
  })
  it('çözücü önce bekleyip sonra koşar', () => {
    const r = solve(level((put) => {
      put(8, FLOOR - 1, 'á')
      put(20, 0, '#', 1, FLOOR - 3)
      put(20, FLOOR - 3, 'Á', 1, 3)
    }), { exitOnly: true, budget: 4000 })
    expect(r.won).toBe(true)
  })
})

describe('kum saati', () => {
  it('dünya durur, yolcu yürür; süre dolunca saat kaldığı yerden işler', () => {
    const w = world((put) => {
      put(5, FLOOR - 1, 'ô')
      put(20, FLOOR - 4, 'M', 3)
    })
    step(w, 0.5, { right: true })
    expect(w.freeze).toBeGreaterThan(0)
    const [clock, x, px] = [w.clock, w.platforms[0].x, w.player.x]
    step(w, 1, { right: true })
    expect([w.clock, w.platforms[0].x]).toEqual([clock, x])
    expect(w.player.x).toBeGreaterThan(px + 80)
    step(w, FREEZE.time)
    expect(w.clock).toBeGreaterThan(clock)
    expect(w.hourglasses[0].active).toBe(false)
  })
})

describe('hafıza taşları', () => {
  it('gerçek taş taşır ve yanık kalır, sahte taş boşluktur ve hatırlanır', () => {
    const w = world((put) => {
      put(10, 8, 'ê', 2)
      put(14, 8, 'Ê', 2)
    })
    at(w, 10, 7)
    step(w, 0.3)
    expect(w.player.y + w.player.h).toBe(8 * T)
    at(w, 14, 6)
    step(w, 1)
    expect(w.player.y + w.player.h).toBe(FLOOR * T)
    expect(w.memSeen.size).toBeGreaterThanOrEqual(2)
    expect([memoryGlow(0.6), memoryGlow(MEMORY.show + 0.1), memoryGlow(MEMORY.cycle + 0.6)]).toEqual([1, 0, 1])
  })
})

describe('kayıt', () => {
  it('görüntü bütün hâlleri geri getirir ve çözücü anahtarı onları ayırır', () => {
    const w = world((put) => {
      put(8, FLOOR - 1, 'á')
      put(12, FLOOR - 1, 'Á')
      put(30, FLOOR - 1, 'ô')
    })
    at(w, 8, FLOOR - 1)
    step(w, 0.4)
    const s = snapshot(w)
    const keys = new Set([key(s, w)])
    for (const part of [{ inv: true }, { small: true }, { pole: 1 as const }, { pole: -1 as const }]) keys.add(key({ ...s, player: { ...s.player, ...part } }, w))
    keys.add(key({ ...s, freeze: 2 }, w))
    keys.add(key({ ...s, echoLogs: [[[0, false]]] }, w))
    expect(keys.size).toBe(7)
    const run = () => {
      step(w, 2.5, { left: true })
      return JSON.stringify(snapshot(w))
    }
    const a = run()
    restore(w, s)
    expect(run()).toBe(a)
  })
})

describe("co-op'ta hâller", () => {
  const run = (w: World, n: number, right = false) => {
    const rest = { left: false, right: false, up: false, down: false, jump: false, jumpPressed: false, dashPressed: false }
    const x = w.partner!.x
    for (let i = 0; i < n; i++) {
      w.step(1 / 120, rest)
      w.stepPartner(1 / 120, { ...rest, right })
    }
    return w.partner!.x - x
  }
  it('küçük yolcu fare deliğindeyken kurtarılan ve ipin getirdiği eş de küçüktür, taşa gömülmez', () => {
    for (const way of ['kurtar', 'ip'] as const) {
      const hole = world((put) => (put(8, 0, '#', 20, FLOOR - 1), put(8, FLOOR - 1, 'ó', 20)))
      hole.enableCoop()
      at(hole, 6, FLOOR - 1)
      Object.assign(hole.partner!, { x: 7 * T })
      run(hole, 30)
      Object.assign(hole.player, { small: true, w: SMALL.w, h: SMALL.h })
      if (way === 'ip') {
        at(hole, 14, FLOOR - 1)
        hole.joinAt(hole.partner!, hole.player)
      } else {
        // balon düşenin son sağlam yerinde, deliğin ağzında belirir; kurtaran içeriden uzanır
        hole.rescue = true
        Object.assign(hole.partner!, { dead: true, deadTimer: 5 })
        at(hole, 8, FLOOR - 1)
        run(hole, 1)
      }
      expect(hole.partner!.dead).toBe(false)
      expect(hole.partner!.small).toBe(true)
      expect(run(hole, 40, true)).toBeGreaterThan(8)
    }
  })
  it('boyalı yolcunun yanına gelen eş aynı renktedir (boyalı taşta geride kalmaz)', () => {
    const w = world(() => {})
    w.enableCoop()
    w.player.paint = 5
    w.bringPartner()
    expect(w.partner!.paint).toBe(5)
  })
  it('tavanda koşanın yanına gelen eş de tavandadır', () => {
    const w = world((put) => put(0, 0, '#', 40, 3))
    w.enableCoop()
    Object.assign(w.player, { x: 10 * T, y: 3 * T, inv: true, pole: 1 })
    w.joinAt(w.partner!, w.player)
    expect(w.partner).toMatchObject({ inv: true, pole: 1, y: 3 * T })
    run(w, 40, true)
    expect(w.partner!.grounded).toBe(true)
    expect(w.partner!.y).toBe(3 * T)
  })
  it('kum saatini ikinci oyuncu da çevirir', () => {
    const w = world((put) => put(20, FLOOR - 1, 'ô'))
    w.enableCoop()
    Object.assign(w.partner!, { x: 20 * T + 2, y: FLOOR * T - w.partner!.h })
    step(w, 1 / 60)
    expect(w.freeze).toBeGreaterThan(0)
  })
  it('fare deliğinin üstündeki sandık yolcu küçülünce düşmez', () => {
    const w = world((put) => (put(18, FLOOR, 'ó', 3), put(19, FLOOR - 1, 'p')))
    expect(w.crates.length).toBe(1)
    step(w, 0.5)
    const y = w.crates[0].y
    Object.assign(w.player, { small: true, w: SMALL.w, h: SMALL.h })
    step(w, 0.5)
    expect(w.crates[0].y).toBe(y)
  })
})
