import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { FUNI, SWING, World, restore, snapshot } from '../game/sim'
import { solve } from '../scripts/solver'
import { T } from '../game/types'
import { step } from './helpers/world'

/** Mekanik testleri (füniküler ve sarkaç halat). Dosyalar süreye göre bölünmüştür: vitest dosyaları paralel koşar, çözücü testi olan yeni mekanik en kısa dosyaya ya da kendi dosyasına yazılır. */
describe('funicular (Ç İ; Valparaíso, Québec)', () => {
  // 45 degree line up to the right: cabin (2 cells) at column 4, row 12; the line end İ eight cells up and right; a stepped hill under the line
  const hill = (cabin = 'ÇÇ', endMark = true, chasm = false) => {
    const rows = Array.from({ length: 16 }, () => Array.from({ length: 40 }, () => ' '))
    const set = (x: number, y: number, c: string) => {
      rows[y][x] = c
    }
    for (let x = 0; x < 40; x++) for (let y = 14; y < 16; y++) if (!chasm || x < 6 || x > 12) set(x, y, '#')
    for (let x = 0; x <= 5; x++) set(x, 13, '#')
    // a walkable 1:1 stair hill, or (chasm) an open pit the cabin crosses
    if (!chasm) for (let k = 0; k <= 8; k++) for (let y = 13 - k; y < 14; y++) set(5 + k, y, '#')
    for (let x = 13; x <= 30; x++) for (let y = 5; y < 14; y++) set(x, y, '#')
    set(2, 12, 'P')
    set(24, 4, 'E')
    cabin.split('').forEach((c, i) => set(4 + i, 12, c))
    if (endMark) set(12, 4, 'İ')
    return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
  }
  const deckOf = (w: World) => w.platforms.find((q) => q.axis === 'n')!
  /** the player walks onto the cabin from the station floor and waits there */
  const board = (w: World) => {
    w.player.x = 4 * T + 8
    w.player.y = 13 * T - w.player.h
    step(w, 0.1)
  }
  it('line, direction and deck come from the map: İ on the diagonal, deck flush with the station floor', () => {
    const w = new World(hill())
    const c = deckOf(w)
    expect(w.hasFuni).toBe(true)
    expect(c.w).toBe(2 * T)
    expect(c.dir).toBe(1)
    expect(c.rise).toBe(-1)
    expect(c.run).toBe(8 * T)
    expect(c.y).toBe(13 * T)
    // a cabin with no İ on its diagonals is parked and inert
    const dead = new World(hill('ÇÇ', false))
    board(dead)
    step(dead, 3)
    expect(deckOf(dead).x).toBe(4 * T)
    expect(deckOf(dead).run).toBe(0)
  })
  it('boarding starts a count; the cabin leaves after FUNI.board, carries the rider up the line and rests at the end', () => {
    const w = new World(hill())
    board(w)
    expect(w.player.onPlatform).toBe(deckOf(w))
    expect(deckOf(w).vs).toBe(1)
    expect(w.events.some((e) => e.type === 'funiBell')).toBe(true)
    step(w, FUNI.board - 0.2)
    expect(deckOf(w).x).toBe(4 * T)
    step(w, 0.4)
    expect(deckOf(w).vs).toBe(2)
    expect(w.events.some((e) => e.type === 'funiGo')).toBe(true)
    step(w, (8 * T) / FUNI.speed + 0.3)
    const c = deckOf(w)
    expect(c.vs).toBe(3)
    expect(c.x).toBe(12 * T)
    expect(c.y).toBe(5 * T)
    expect(w.player.onPlatform).toBe(c)
    expect(w.player.y + w.player.h).toBeCloseTo(c.y, 3)
    expect(w.deaths).toBe(0)
  })
  it('stepping off during the count cancels it; an empty cabin returns home on its own', () => {
    const w = new World(hill())
    board(w)
    step(w, 0.3)
    w.player.x = 2 * T
    w.player.y = 13 * T - w.player.h
    step(w, 0.2)
    expect(deckOf(w).vs).toBe(0)
    expect(deckOf(w).x).toBe(4 * T)
    // ride to the top, walk off to the right, the cabin goes home after FUNI.lonely
    board(w)
    step(w, FUNI.board + (8 * T) / FUNI.speed + 0.5)
    expect(deckOf(w).vs).toBe(3)
    step(w, 0.5, { right: true })
    expect(w.player.onPlatform).toBe(null)
    step(w, FUNI.lonely + (8 * T) / FUNI.back + 0.5)
    expect(deckOf(w).vs).toBe(0)
    expect(deckOf(w).x).toBe(4 * T)
  })
  it('a rider who jumps takes part of the cabin speed; a ceiling never crushes the rider', () => {
    const w = new World(hill())
    board(w)
    step(w, FUNI.board + 0.8)
    expect(deckOf(w).vs).toBe(2)
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.vx).toBeGreaterThan(FUNI.speed * FUNI.carry * 0.9)
    // a roof tile in the path drops the rider off the deck instead of squeezing them
    const lid = hill()
    lid.map[8] = lid.map[8].slice(0, 8) + '######' + lid.map[8].slice(14)
    const c = new World(lid)
    board(c)
    step(c, FUNI.board + 3)
    expect(c.player.dead).toBe(false)
    expect(c.player.onPlatform === deckOf(c) && c.player.y + c.player.h > deckOf(c).y + 1).toBe(false)
  })
  it('the solver rides the funicular to the top; without İ the exit is out of reach', () => {
    const lv = hill('ÇÇ', true, true)
    expect(solve(lv, { exitOnly: true, budget: 6000 }).won).toBe(true)
    expect(solve(hill('ÇÇ', false, true), { exitOnly: true, budget: 3000 }).won).toBe(false)
    // boş makinede ~25 sn: genel 30 sn sınırı yükte rastgele düşürüyordu (28 Aralık 2026)
  }, 90_000)
  it('snapshot and restore keep the cabin state', () => {
    const w = new World(hill())
    board(w)
    step(w, FUNI.board + 1)
    const s = snapshot(w)
    const x = deckOf(w).x
    step(w, 1)
    expect(deckOf(w).x).not.toBe(x)
    restore(w, s)
    expect(deckOf(w).x).toBe(x)
    expect(deckOf(w).vs).toBe(2)
  })
})

describe('swinging rope (ö Ö; Kopenhag, Cartagena)', () => {
  // a rope of seven stacked cells hung from a ceiling at column 17; platforms on both sides with a 14-tile pit
  const map = (rope = 'ö', ropeOn = true) => {
    const rows = Array.from({ length: 16 }, () => Array.from({ length: 40 }, () => ' '))
    for (let x = 13; x <= 21; x++) rows[2][x] = '#'
    if (ropeOn) for (let y = 3; y <= 9; y++) rows[y][17] = rope
    for (let x = 0; x <= 11; x++) for (let y = 11; y < 16; y++) rows[y][x] = '#'
    for (let x = 25; x <= 39; x++) for (let y = 11; y < 16; y++) rows[y][x] = '#'
    rows[10][3] = 'P'
    rows[10][33] = 'E'
    return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
  }
  /** puts the player in the air at the handle and lets the grab happen */
  const hold = (w: World) => {
    const s = w.swings[0]
    w.player.x = s.hx - w.player.w / 2
    w.player.y = s.hy - 4
    w.player.vx = 0
    w.player.vy = 0
    w.player.grounded = false
    step(w, 1 / 120)
  }
  it('length, period and phase come from the map; the angle derives from the clock only', () => {
    const w = new World(map())
    expect(w.hasSwing).toBe(true)
    const s = w.swings[0]
    expect(s.len).toBe(6 * T)
    expect(s.omega).toBeCloseTo(Math.sqrt(SWING.grav / (6 * T)), 6)
    expect(s.x).toBe(17 * T + T / 2)
    expect(s.hx).toBeCloseTo(s.x, 3)
    step(w, Math.PI / 2 / s.omega)
    expect(w.swings[0].ang).toBeCloseTo(SWING.amp, 1)
    // the opposite phase starts the other way
    const o = new World(map('Ö'))
    step(o, Math.PI / 2 / o.swings[0].omega)
    expect(o.swings[0].ang).toBeCloseTo(-SWING.amp, 1)
    // two worlds at the same clock agree exactly (deterministic)
    const a = new World(map())
    const b = new World(map())
    step(a, 1.37)
    step(b, 1.37)
    expect(a.swings[0].hx).toBe(b.swings[0].hx)
  })
  it('grab area is generous: the handle is grabbed from reachX sideways, not from beyond it', () => {
    const near = new World(map())
    const s = near.swings[0]
    near.player.x = s.hx + SWING.reachX - 3 - near.player.w / 2
    near.player.y = s.hy - 6
    step(near, 1 / 120)
    expect(near.player.hang).toBe(4)
    expect(near.events.some((e) => e.type === 'swingGrab')).toBe(true)
    const far = new World(map())
    far.player.x = far.swings[0].hx + SWING.reachX + 20
    far.player.y = far.swings[0].hy - 6
    step(far, 1 / 120)
    expect(far.player.hang).toBe(0)
  })
  it('the rider hangs below the handle and swings with it; jump releases with the rope tangential velocity plus the boost', () => {
    const w = new World(map())
    step(w, 0.45)
    hold(w)
    expect(w.player.hang).toBe(4)
    step(w, 0.5)
    const s = w.swings[0]
    expect(w.player.x + w.player.w / 2).toBeCloseTo(s.hx, 3)
    expect(w.player.y).toBeCloseTo(s.hy + SWING.hang, 3)
    const vx = w.swings[0].vx
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.hang).toBe(0)
    // one step later the rope has turned a hair; vx is the tangential value of that step
    expect(Math.abs(w.player.vx - vx)).toBeLessThan(6)
    expect(Math.abs(w.player.vy - (w.swings[0].vy - SWING.boost))).toBeLessThan(25)
    expect(w.player.fling).toBeGreaterThan(0)
  })
  it('the rope just let go of never catches the rider again on the way out (Nazca, played by hand: four regrabs in a row)', () => {
    for (let k = 0; k < 24; k++) {
      const w = new World(map())
      hold(w)
      step(w, 0.4 + k * 0.1)
      if (w.player.hang !== 4) continue
      step(w, 1 / 120, { jump: true }, true)
      expect(w.player.hang).toBe(0)
      for (let i = 0; i < 60; i++) {
        step(w, 1 / 120)
        expect(w.player.hang, `let go at ${k}, step ${i}`).toBe(0)
      }
    }
  })
  it('down lets go without the boost; dash lets go without speed', () => {
    const w = new World(map())
    hold(w)
    step(w, 0.3, { down: true })
    expect(w.player.hang).toBe(0)
    expect(w.player.vy).toBeGreaterThan(-SWING.boost * 0.6)
    const d = new World(map())
    hold(d)
    expect(d.player.hang).toBe(4)
  })
  it('a rope swung into rock lets the rider slip off instead of carrying them in', () => {
    const lv = map()
    for (let y = 5; y <= 9; y++) lv.map[y] = lv.map[y].slice(0, 22) + '####' + lv.map[y].slice(26)
    const w = new World(lv)
    hold(w)
    step(w, 4)
    expect(w.player.dead).toBe(false)
  })
  it('every city rope hangs its rider above the floors it swings over (Porto 21 Dec 2026: a 9-cell rope dipped below the ledges and could not be grabbed)', () => {
    // a floor the handle passes over must lie below the hanging body at the rope's lowest point; a floor above the handle's
    // highest point is a wall the rope swings into (the rider slips off there), not a floor
    for (const lv of ALL_LEVELS) {
      if (!lv.map.some((r) => /[öÖ]/.test(r))) continue
      const w = new World(lv)
      for (const s of w.swings) {
        const feet = s.y + s.len + SWING.hang + w.player.h
        const high = s.y + s.len * Math.cos(SWING.amp)
        const span = s.len * Math.sin(SWING.amp)
        for (let x = s.x - span; x <= s.x + span; x += 4) {
          const tx = Math.floor(x / T)
          let ty = Math.floor(s.y / T) + 1
          while (ty < w.rows && !w.isSolid(tx, ty)) ty++
          if (ty >= w.rows || ty * T < high) continue
          expect(ty * T - feet, `${lv.id} rope at column ${Math.floor(s.x / T)} over column ${tx}`).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })
  it('the solver crosses the 14-tile pit by rope; with no rope the pit is impassable', () => {
    expect(solve(map(), { exitOnly: true, budget: 20000 }).won).toBe(true)
    expect(solve(map('ö', false), { exitOnly: true, budget: 3000 }).won).toBe(false)
  })
})

describe('funicular and rope: documented map examples', () => {
  it('the funicular example in levels.md is solved (2-cell cabin, k = 4, a pit below the line)', () => {
    const rows = Array.from({ length: 16 }, () => Array.from({ length: 24 }, () => ' '))
    const put = (x: number, y: number, c: string) => {
      rows[y][x] = c
    }
    for (let x = 0; x <= 3; x++) put(x, 9, '#')
    for (let x = 7; x < 24; x++) for (let y = 5; y < 16; y++) put(x, y, '#')
    put(2, 8, 'Ç')
    put(3, 8, 'Ç')
    put(6, 4, 'İ')
    put(0, 8, 'P')
    put(20, 4, 'E')
    const lv = { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
    expect(solve(lv, { exitOnly: true, budget: 6000 }).won).toBe(true)
  })
})

it('no city has a funicular cabin that never leaves (its end `İ` must lie on the diagonal; Valparaíso, played by hand)', () => {
  const parked = ALL_LEVELS.filter((l) => l.map.some((r) => r.includes('Ç')))
    .flatMap((l) => new World(l).platforms.filter((p) => p.axis === 'n' && !p.run).map((p) => `${l.id} ${p.x / T},${p.y / T}`))
  expect(parked).toEqual([])
})
