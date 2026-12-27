import { describe, expect, it } from 'vitest'
import { LEVELS } from '../game/levels'
import { World, restore, snapshot } from '../game/sim'
import { T, emptyInput, type Input } from '../game/types'
import { key, runMacro, solve } from '../scripts/solver'
import { step } from './helpers/world'

/** Nöbet Taşı (`é` A, `É` B; sim.ts GUARD_A): her zıplayış katı takımı değiştirir. */
const grid = (w: number, h: number, draw: (put: (x: number, y: number, c: string) => void) => void) => {
  const rows = Array.from({ length: h }, () => Array.from({ length: w }, () => ' '))
  draw((x, y, c) => {
    rows[y][x] = c
  })
  return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
}
const FLOOR = 12
/** düz zemin, 10. ve 12. sütunda havada bir A ve bir B taşı */
const flat = (extra: (put: (x: number, y: number, c: string) => void) => void = () => {}) =>
  new World(
    grid(40, 14, (put) => {
      for (let x = 0; x < 40; x++) for (let y = FLOOR; y < 14; y++) put(x, y, '#')
      put(10, 5, 'é')
      put(12, 5, 'É')
      put(3, FLOOR - 1, 'P')
      put(37, FLOOR - 1, 'E')
      extra(put)
    }),
  )
const jump = (w: World, inp: Partial<Input> = {}, secs = 0.9) => step(w, secs, { ...inp, jump: true }, true)

describe('nöbet taşı', () => {
  it('başta A katı, B çerçeve; yerden her zıplayış ikisini değiştirir, yürümek ve dash değiştirmez', () => {
    const w = flat()
    step(w, 0.2)
    expect([w.isSolid(10, 5), w.isSolid(12, 5)]).toEqual([true, false])
    step(w, 0.3, { right: true })
    w.step(1 / 120, { ...emptyInput(), right: true, dashPressed: true })
    step(w, 0.5)
    expect(w.guardB).toBe(false)
    w.events = []
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    // değişim zıplamanın ilk adımındadır ve yakındaki oyuncuya duyurulur
    expect([w.isSolid(10, 5), w.isSolid(12, 5)]).toEqual([false, true])
    expect(w.events.some((e) => e.type === 'guardFlip' && e.b)).toBe(true)
    step(w, 1)
    jump(w)
    expect([w.isSolid(10, 5), w.isSolid(12, 5)]).toEqual([true, false])
  })

  it('duvar sekmesi, baca sekmesi, kanat zıplayışı ve halattan zıplayış da sayar', () => {
    const wall = flat((put) => {
      for (let y = 0; y < FLOOR; y++) put(20, y, '#')
    })
    Object.assign(wall.player, { x: 20 * T - wall.player.w, y: 6 * T, vy: 40 })
    const count = (w: World, secs: number, inp: Partial<Input>) => {
      let n = 0
      for (let i = 0; i < secs * 120; i++) {
        const was = w.guardB
        w.step(1 / 120, { ...emptyInput(), ...inp, jumpPressed: !!inp.jump && i === 0 })
        if (w.guardB !== was) n++
      }
      return n
    }
    expect(count(wall, 0.2, { jump: true })).toBe(1)
    const shaft = flat((put) => {
      for (let y = 0; y < FLOOR - 2; y++) for (const x of [20, 24]) put(x, y, '#')
    })
    Object.assign(shaft.player, { x: 21 * T + 12, y: 5 * T, vy: 40 })
    expect(count(shaft, 0.1, { jump: true })).toBe(1)
    expect(shaft.player.hop).toBe(1)
    const wing = flat()
    Object.assign(wing.player, { x: 24 * T, y: 4 * T, vy: 40, wing: true })
    expect(count(wing, 0.1, { jump: true })).toBe(1)
    const rope = flat((put) => {
      for (let y = 2; y < 9; y++) put(20, y, 'L')
    })
    Object.assign(rope.player, { x: 20 * T + 2, y: 5 * T, vy: 40 })
    step(rope, 0.1)
    expect(rope.player.hang).toBe(1)
    expect(count(rope, 0.1, { jump: true })).toBe(1)
  })

  it('kulaç, yay ve bambu fırlatması saymaz', () => {
    const pool = flat((put) => {
      for (let x = 20; x < 28; x++) for (let y = 7; y < FLOOR; y++) put(x, y, 'W')
    })
    Object.assign(pool.player, { x: 23 * T, y: 9 * T })
    for (let i = 0; i < 3; i++) jump(pool, {}, 0.3)
    expect(pool.guardB).toBe(false)
    const spring = flat((put) => put(20, FLOOR - 1, 'S'))
    Object.assign(spring.player, { x: 20 * T + 2, y: 7 * T })
    let sprung = false
    for (let i = 0; i < 100; i++) {
      spring.step(1 / 120, emptyInput())
      sprung ||= spring.player.vy < -200
    }
    expect(sprung).toBe(true)
    expect(spring.guardB).toBe(false)
    const bamboo = flat((put) => put(20, FLOOR - 1, 'ı'))
    const raft = bamboo.platforms[0]
    Object.assign(bamboo.player, { x: raft.x + raft.w / 2 - 6, y: raft.y - bamboo.player.h - 2 })
    step(bamboo, 0.5)
    expect(bamboo.player.onPlatform?.axis).toBe('k')
    jump(bamboo, {}, 0.1)
    expect(bamboo.player.vy).toBeLessThan(-100)
    expect(bamboo.guardB).toBe(false)
  })

  it('üstünden zıplanan taş ayağın altından çerçeveye döner: yerinde zıplayan aynı taşa inemez', () => {
    const w = flat()
    Object.assign(w.player, { x: 10 * T + 2, y: 5 * T - w.player.h })
    step(w, 0.1)
    expect(w.player.grounded).toBe(true)
    jump(w, {}, 1.4)
    expect(w.player.y + w.player.h).toBeCloseTo(FLOOR * T, 0)
  })

  it('katılaşan taş gövdenin (oyuncu ya da sandık) içindeyse çıkana dek boştur, sonra katılaşır', () => {
    const w = flat((put) => {
      for (let x = 19; x <= 21; x++) for (let y = FLOOR - 1; y < FLOOR; y++) put(x, y, 'É')
    })
    Object.assign(w.player, { x: 20 * T + 2, y: FLOOR * T - w.player.h })
    step(w, 0.1)
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    expect(w.guardB).toBe(true)
    expect(w.isSolid(20, FLOOR - 1)).toBe(false)
    expect(w.isSolid(21, FLOOR - 1)).toBe(true)
    step(w, 0.25, { jump: true })
    expect(w.player.dead).toBe(false)
    expect(w.isSolid(20, FLOOR - 1)).toBe(true)
    const crate = flat((put) => {
      put(20, FLOOR - 1, 'p')
    })
    // sandığın karesindeki taş: harita tek karakter taşır, taş sonradan konur
    crate.set(20, FLOOR - 1, 37)
    step(crate, 0.1)
    jump(crate, {}, 0.1)
    expect(crate.guardB).toBe(true)
    expect(crate.isSolid(20, FLOOR - 1)).toBe(false)
  })

  it('tepeye dayanan sütun: haritanın üstünde, sütunun içinde zıplayan gövde katılaşan taşta sıkışmaz', () => {
    const w = flat((put) => {
      for (let y = 0; y < 6; y++) put(24, y, 'É')
    })
    Object.assign(w.player, { x: 24 * T + 3, y: -30, vy: 0, wing: true })
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    expect(w.guardB).toBe(true)
    expect(w.isSolid(24, -1)).toBe(false)
    step(w, 0.6, { right: true })
    expect(w.player.x).toBeGreaterThan(25 * T)
    expect(w.isSolid(24, -1)).toBe(true)
  })

  it('co-op: eşin zıplayışı da değiştirir; o an öbür oyuncunun içinde katılaşan taş onu sıkıştırmaz', () => {
    const w = flat((put) => put(20, FLOOR - 1, 'É'))
    Object.assign(w.player, { x: 20 * T + 2, y: FLOOR * T - w.player.h })
    w.partner = { ...w.player, dashDir: [1, 0], x: 6 * T }
    for (let i = 0; i < 12; i++) {
      w.step(1 / 120, emptyInput())
      w.stepPartner(1 / 120, emptyInput())
    }
    w.stepPartner(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    expect(w.guardB).toBe(true)
    const x = w.player.x
    for (let i = 0; i < 24; i++) w.step(1 / 120, { ...emptyInput(), right: true })
    expect(w.player.x).toBeGreaterThan(x + 8)
  })

  it('co-op: oyuncu zıpladığı karede içeride yürüyen eş yana fırlamaz', () => {
    for (const dir of ['left', 'right'] as const)
      for (const dx of [-6, 2, 8]) {
        const w = flat((put) => put(20, FLOOR - 1, 'É'))
        Object.assign(w.player, { x: 6 * T })
        w.partner = { ...w.player, dashDir: [1, 0], x: 20 * T + dx, y: FLOOR * T - w.player.h }
        for (let i = 0; i < 12; i++) {
          w.step(1 / 120, emptyInput())
          w.stepPartner(1 / 120, emptyInput())
        }
        const x = w.partner.x
        w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
        w.stepPartner(1 / 120, { ...emptyInput(), [dir]: true })
        expect(w.guardB).toBe(true)
        expect(Math.abs(w.partner.x - x), `${dir} ${dx}`).toBeLessThan(2)
      }
  })

  it('tepeye dayanan katı sütun göğe dek katıdır, çerçeveyken değildir', () => {
    const w = flat((put) => {
      for (let y = 0; y < FLOOR; y++) put(30, y, 'É')
    })
    expect(w.isSolid(30, -2)).toBe(false)
    w.guardB = true
    expect(w.tile(30, -2)).toBe(1)
  })

  it('doğunca A katı başlar; anlık görüntü katı takımı ve bekleyen taşı taşır', () => {
    const w = flat((put) => put(3, FLOOR - 1, 'P'))
    step(w, 0.1)
    jump(w)
    expect(w.guardB).toBe(true)
    const s = snapshot(w)
    w.respawn()
    expect(w.guardB).toBe(false)
    restore(w, s)
    expect(w.guardB).toBe(true)
  })

  /** öldüren suyun üstünde, aralarında dörder karo boşluk olan taş adacıkları: birini atlamak dash'le de olmaz (9 karo) */
  const pit = (stones: string) =>
    grid(stones.length * 5 + 19, 14, (put) => {
      const end = 10 + stones.length * 5 + 4
      for (let x = 0; x < end + 5; x++) {
        const land = x < 10 || x >= end
        for (let y = land ? 8 : FLOOR; y < 14; y++) put(x, y, land ? '#' : '~')
      }
      ;[...stones].forEach((s, i) => put(14 + i * 5, 8, s))
      put(2, 7, 'P')
      put(end + 3, 7, 'E')
    })

  it('çözücü pariteyi çözer: A-B dizisi kıyıda bir fazladan zıplayış ister, B-A dizisi istemez; A-A dizisi geçilmez', () => {
    /** çözüm yolunda ilk taşa varmadan önce kıyıda yapılan zıplayış sayısı */
    const hops = (stones: string) => {
      const level = pit(stones)
      const r = solve(level, { exitOnly: true, trace: true, budget: 2000 })
      expect(r.won, stones).toBe(true)
      const w = new World(level)
      let n = 0
      let was = false
      let done = false
      for (const m of r.path)
        runMacro(w, m, () => {
          if (w.guardB !== was && !done) n++
          was = w.guardB
          if (w.player.x > 13 * T) done = true
        })
      return n
    }
    expect(hops('éÉ') % 2).toBe(0)
    expect(hops('Éé') % 2).toBe(1)
    // aynı takımdan iki taş: birinden zıplayınca öbürü çerçevedir (arama bütün durumları tüketir, bütçeye takılmaz)
    const stuck = solve(pit('éé'), { exitOnly: true, moves: 'dash', budget: 2000 })
    expect(stuck.won).toBe(false)
    expect(stuck.expanded).toBeLessThan(2000)
  }, 60000)

  it('çözücünün anahtarı: yakındaki nöbet taşında tek bit; uzakta ve mekaniksiz haritada boş', () => {
    const w = flat()
    const a = key(snapshot(w), w)
    w.guardB = true
    const b = key(snapshot(w), w)
    expect(a).toMatch(/\|qA$/)
    expect(b).toBe(a.replace(/A$/, 'B'))
    w.player.x = 38 * T
    expect(key(snapshot(w), w)).not.toMatch(/\|q/)
    const plain = new World(grid(20, 14, (put) => put(2, 5, 'P')))
    expect(key(snapshot(plain), plain)).not.toMatch(/\|q|\|t/)
  })
})
