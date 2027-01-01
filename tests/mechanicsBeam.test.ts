import { describe, expect, it } from 'vitest'
import { LEVELS } from '../game/levels'
import { World } from '../game/sim'
import { solve, key as stateKey } from '../scripts/solver'
import { SEESAW, BEAM, World as BeamWorld, snapshot as beamSnapshot, restore as beamRestore } from '../game/sim'
import { T, emptyInput } from '../game/types'
import { step } from './helpers/world'

/** Mekanik testleri (ışın, ayna, tahterevalli ve çözücünün durum anahtarları). Dosyalar süreye göre bölünmüştür: vitest dosyaları paralel koşar, çözücü testi olan yeni mekanik en kısa dosyaya ya da kendi dosyasına yazılır. */
/** a map built from rows of characters (every row padded to the width) */
const grid = (w: number, h: number, draw: (put: (x: number, y: number, c: string) => void) => void) => {
  const rows = Array.from({ length: h }, () => Array.from({ length: w }, () => ' '))
  draw((x, y, c) => {
    rows[y][x] = c
  })
  return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
}

describe('light beam (Ş Ğ lamp, ñ Ñ mirror, Ü receiver, Ä gate)', () => {
  // lamp at (1,10) shoots right along row 10; the mirror at (10,10) starts as "\" (the beam goes down into the floor);
  // turned to "/" it sends the beam up column 10 to the receiver at (10,3); the gate column at x = 20 closes the way
  const map = (mirror = 'Ñ') =>
    grid(40, 16, (put) => {
      for (let x = 0; x < 40; x++) for (let y = 11; y < 16; y++) put(x, y, '#')
      for (let y = 0; y <= 10; y++) put(20, y, 'Ä')
      put(1, 10, 'Ş')
      put(10, 10, mirror)
      put(10, 3, 'Ü')
      put(3, 10, 'P')
      put(33, 10, 'E')
    })
  /** the player is placed on top of the mirror from above (a landing) */
  const landOnMirror = (w: BeamWorld) => {
    const m = w.mirrors[0]
    w.player.x = m.tx * T + (T - w.player.w) / 2
    w.player.y = m.ty * T - w.player.h - 24
    w.player.vx = 0
    w.player.vy = 0
    w.player.grounded = false
    step(w, 0.5)
  }

  it('the beam is traced once: lamp mouth, mirror centre, end at the opaque floor; nothing is lit', () => {
    const w = new World(map())
    expect(w.hasBeam).toBe(true)
    expect(w.beams).toEqual([[2 * T, 10 * T + 8, 10 * T + 8, 10 * T + 8, 10 * T + 8, 11 * T]])
    expect(w.lit).toEqual([false])
    expect(w.isSolid(20, 5)).toBe(true)
  })

  it('the tip of the mirror turns it once; stepping onto a cracked stone beside it that then breaks does not turn it again', () => {
    const turns = (x: number, walk: -1 | 0 | 1, extra?: [number, number, string]) => {
      const l = map()
      if (extra) l.map[extra[1]] = l.map[extra[1]].slice(0, extra[0]) + extra[2] + l.map[extra[1]].slice(extra[0] + 1)
      const w = new World(l)
      Object.assign(w.player, { x, y: 10 * T - w.player.h - 24, vx: 0, vy: 0, grounded: false })
      let n = 0
      let last = w.mirrors[0].slash
      for (let i = 0; i < 120 * 5; i++) {
        const go = walk !== 0 && i > 90 && (walk > 0 ? w.player.x + w.player.w / 2 < 10 * T + 4 : w.player.x + w.player.w / 2 > 10 * T + 3)
        w.step(1 / 120, { ...emptyInput(), right: go && walk > 0, left: go && walk < 0 })
        if (w.mirrors[0].slash !== last) [n, last] = [n + 1, w.mirrors[0].slash]
      }
      return n
    }
    const w = new World(map()).player.w
    // the body's middle hangs over the empty side; then it walks inwards to the centre
    expect(turns(10 * T - w / 2 - 2, 0)).toBe(1)
    expect(turns(10 * T - w / 2 - 2, 1)).toBe(1)
    // from the centre onto the cracked stone: it breaks under the middle while the other foot is still on the mirror
    expect(turns(10 * T + T / 2 - w / 2, -1, [9, 10, 'X'])).toBe(1)
    // middle on a plank: the plank carries it
    expect(turns(10 * T - w / 2 - 2, 0, [9, 10, '='])).toBe(0)
  })

  it('landing on the mirror turns it: the beam climbs to the receiver and the gate opens (and stays so)', () => {
    const w = new World(map())
    landOnMirror(w)
    expect(w.mirrors[0].slash).toBe(true)
    expect(w.beams[0]).toEqual([2 * T, 10 * T + 8, 10 * T + 8, 10 * T + 8, 10 * T + 8, 3 * T + T])
    expect(w.lit).toEqual([true])
    expect(w.gateOpen).toEqual([true])
    expect(w.isSolid(20, 5)).toBe(false)
    // walking away does not turn it back
    step(w, 1, { right: true })
    expect(w.lit).toEqual([true])
    // the sound cues were issued
    const w2 = new World(map())
    const seen: string[] = []
    const m = w2.mirrors[0]
    w2.player.x = m.tx * T + (T - w2.player.w) / 2
    w2.player.y = m.ty * T - w2.player.h - 24
    for (let i = 0; i < 60; i++) {
      w2.step(1 / 120, emptyInput())
      for (const e of w2.events) seen.push(e.type)
      w2.events = []
    }
    expect(seen).toContain('beamTurn')
    expect(seen).toContain('beamOn')
  })

  it('every new landing turns it again (jump in place: back and forth); the gate follows', () => {
    const w = new World(map())
    landOnMirror(w)
    expect(w.lit).toEqual([true])
    step(w, 0.3, { jump: true }, true)
    step(w, 0.8)
    expect(w.mirrors[0].slash).toBe(false)
    expect(w.lit).toEqual([false])
    expect(w.isSolid(20, 5)).toBe(true)
  })

  it('a gate closes only when nobody stands in it (no one is crushed), then it closes', () => {
    const w = new World(map())
    landOnMirror(w)
    // stand in the open gate column, then cut the beam
    w.player.x = 20 * T + 2
    w.player.y = 8 * T
    w.player.vy = 0
    w.turnMirror(0)
    step(w, 0.2)
    expect(w.lit).toEqual([false])
    expect(w.gateOpen).toEqual([true])
    expect(w.player.dead).toBe(false)
    step(w, 1.5, { right: true })
    expect(w.player.x).toBeGreaterThan(21 * T)
    expect(w.gateOpen).toEqual([false])
    expect(w.isSolid(20, 5)).toBe(true)
  })

  it('a flag saves the mirror state: dying returns to it; with no flag the written state returns', () => {
    const w = new World(map())
    landOnMirror(w)
    w.respawn()
    expect(w.mirrors[0].slash).toBe(false)
    expect(w.lit).toEqual([false])
    expect(w.isSolid(20, 5)).toBe(true)
    // snapshot and restore (the solver relies on it)
    landOnMirror(w)
    const snap = beamSnapshot(w)
    w.turnMirror(0)
    expect(w.lit).toEqual([false])
    beamRestore(w, snap)
    expect(w.mirrors[0].slash).toBe(true)
    expect(w.lit).toEqual([true])
    expect(w.gateOpen).toEqual([true])
  })

  it('all four reflections and the opaque stop: "/" and "\\" bend a beam from either side', () => {
    const at = (lamp: string, mirror: string) => {
      const w = new World(
        grid(12, 12, (put) => {
          put(lamp === 'Ş' ? 1 : 10, 5, lamp)
          put(5, 5, mirror)
          put(3, 11, 'P')
        }),
      )
      const path = w.beams[0]
      return [path[path.length - 2] - 5 * T - 8, Math.sign(path[path.length - 1] - (5 * T + 8))]
    }
    expect(at('Ş', 'ñ')).toEqual([0, -1])
    expect(at('Ş', 'Ñ')).toEqual([0, 1])
    expect(at('Ğ', 'ñ')).toEqual([0, 1])
    expect(at('Ğ', 'Ñ')).toEqual([0, -1])
  })

  it('a ring of mirrors cannot loop the tracer forever (the path is capped)', () => {
    const w = new World(
      grid(12, 12, (put) => {
        put(2, 2, 'Ş')
        put(4, 2, 'Ñ')
        put(4, 6, 'ñ')
        put(1, 6, 'Ñ')
        put(1, 2, 'ñ')
        put(3, 11, 'P')
      }),
    )
    expect(w.beams[0].length / 2).toBeLessThanOrEqual(BEAM.maxLen + 3)
  })

  it('the solver needs the mirror: with it the level is won, with a plain block instead it is not', () => {
    expect(solve(map(), { exitOnly: true, budget: 20000 }).won).toBe(true)
    expect(solve(map('#'), { exitOnly: true, budget: 3000 }).won).toBe(false)
    // boş makinede ~25 sn: genel 30 sn sınırı yükte rastgele düşürüyordu (28 Aralık 2026)
  }, 90_000)
})

describe('seesaw (ï Ï pivot, ë plank)', () => {
  // pivot at (14,13) with two plank cells on each side; "Ï": the right half starts low, the left half high (surface one row up)
  const parts = (pivot = 'Ï') => (put: (x: number, y: number, c: string) => void) => {
    for (let x = 0; x < 44; x++) for (let y = 17; y < 18; y++) put(x, y, '#')
    for (const x of [12, 13, 15, 16]) put(x, 13, 'ë')
    put(14, 13, pivot)
    put(3, 16, 'P')
    put(40, 16, 'E')
  }
  const open = () => grid(44, 18, parts())
  /** the player drops from `rows` tiles above the high half's surface onto the plank column x */
  const dropOn = (w: BeamWorld, x: number, from: number) => {
    w.player.x = x * T + 2
    w.player.y = from
    w.player.vx = 0
    w.player.vy = 0
    w.player.grounded = false
  }

  it('the written state: the pivot is solid, the low half is a one-way platform in the written row, the high half one row up', () => {
    const w = new World(open())
    expect(w.hasSeesaw).toBe(true)
    expect(w.seesaws[0].state).toBe(1)
    expect(w.isSolid(14, 13)).toBe(true)
    expect(w.tile(15, 13)).toBe(2)
    expect(w.tile(15, 12)).toBe(0)
    expect(w.tile(12, 12)).toBe(2)
    expect(w.tile(12, 13)).toBe(0)
  })

  it('a hard landing (a drop of about 3 tiles) tips it at once and throws the lander toward the far end', () => {
    const w = new World(open())
    dropOn(w, 12, 12 * T - 6 * T)
    let tipped = false
    for (let i = 0; i < 240 && !tipped; i++) {
      w.step(1 / 120, emptyInput())
      tipped = w.events.some((e) => e.type === 'seesaw' && e.hard)
      w.events = []
    }
    expect(tipped).toBe(true)
    expect(w.seesaws[0].state).toBe(0)
    expect(w.player.vx).toBeCloseTo(SEESAW.launchX, 0)
    expect(w.player.vy).toBeLessThan(-250)
    // the far half rose one tile, the near half sank
    expect(w.tile(15, 12)).toBe(2)
    expect(w.tile(12, 13)).toBe(2)
  })

  it('a soft landing does not tip at once: standing there creaks for 0.6 s, then it tips and the weight sinks a tile', () => {
    const w = new World(open())
    // stand on the left (high) half, surface at row 12
    w.player.x = 12 * T + 2
    w.player.y = 12 * T - w.player.h
    step(w, 0.3)
    expect(w.seesaws[0].state).toBe(1)
    expect(w.player.grounded).toBe(true)
    step(w, 0.5)
    expect(w.seesaws[0].state).toBe(0)
    step(w, 0.4)
    expect(w.player.grounded).toBe(true)
    expect(w.player.y + w.player.h).toBeCloseTo(13 * T, 0)
    // leaving before the 0.6 s are up cancels it
    const v = new World(open())
    v.player.x = 12 * T + 2
    v.player.y = 12 * T - v.player.h
    step(v, 0.4)
    v.player.x = 9 * T
    v.player.y = 12 * T
    step(v, 1)
    expect(v.seesaws[0].state).toBe(1)
  })

  it('the thrown lander lands on the far half without tipping it back (the first landing there is safe)', () => {
    const w = new World(open())
    dropOn(w, 12, 12 * T - 6 * T)
    for (let i = 0; i < 240 && w.seesaws[0].state === 1; i++) w.step(1 / 120, emptyInput())
    // fly until the first touchdown (no input): it is on the far half, which stays high until the soft creak ends
    for (let i = 0; i < 400 && !w.player.grounded; i++) w.step(1 / 120, emptyInput())
    step(w, 0.1)
    expect(w.player.grounded).toBe(true)
    expect(w.player.x).toBeGreaterThan(15 * T - 6)
    expect(w.seesaws[0].state).toBe(0)
  })

  it('a drop of two tiles onto the high half is soft (it does not tip at once); three tiles is hard', () => {
    const soft = new World(open())
    dropOn(soft, 12, 12 * T - 2 * T - soft.player.h)
    step(soft, 0.45)
    expect(soft.player.grounded).toBe(true)
    expect(soft.seesaws[0].state).toBe(1)
    const hard = new World(open())
    dropOn(hard, 12, 12 * T - 3 * T - hard.player.h)
    step(hard, 0.5)
    expect(hard.seesaws[0].state).toBe(0)
  })

  it('whoever stands on the far half is thrown up; a crate there is only lifted, and a crate on the low half blocks the soft tip', () => {
    // the player stands on the low half (right); a crate falls from above onto the high half (left)
    const lv = grid(44, 18, (put) => {
      parts()(put)
      put(12, 5, 'p')
    })
    const w = new World(lv)
    w.player.x = 16 * T + 2
    w.player.y = 13 * T - w.player.h
    let popped = false
    for (let i = 0; i < 400; i++) {
      w.step(1 / 120, emptyInput())
      if (w.player.vy < -200 && !w.player.grounded) popped = true
      w.events = []
    }
    expect(popped).toBe(true)
    expect(w.seesaws[0].state).toBe(0)
    // a crate on the low half: the player standing on the high half does not tip it softly
    const lv2 = grid(44, 18, (put) => {
      parts()(put)
      put(16, 12, 'p')
    })
    const v = new World(lv2)
    v.player.x = 12 * T + 2
    v.player.y = 12 * T - v.player.h
    // it must never tip, not even briefly (a flip and flip back would also end in state 1)
    let tipped = false
    for (let i = 0; i < 180; i++) {
      v.step(1 / 120, emptyInput())
      if (v.seesaws[0].state !== 1 || v.seesaws[0].creak > 0) tipped = true
    }
    expect(tipped).toBe(false)
    expect(v.crates[0].y + v.crates[0].h).toBeCloseTo(13 * T, 0)
  })

  it('no one is lifted into a ceiling: the tip waits', () => {
    const lv = grid(44, 18, (put) => {
      parts()(put)
      for (let x = 15; x <= 16; x++) put(x, 11, '#')
    })
    const w = new World(lv)
    // standing on the low right half under a ceiling that leaves no room for a one-tile lift
    w.player.x = 15 * T + 2
    w.player.y = 13 * T - w.player.h
    dropOn(w, 12, 12 * T - 6 * T)
    step(w, 0.1)
    expect(w.seesaws[0].state).toBe(1)
  })

  it('a flag saves the state, a respawn returns to it; snapshot and restore keep it (the solver relies on it)', () => {
    const w = new World(open())
    dropOn(w, 12, 12 * T - 6 * T)
    for (let i = 0; i < 240 && w.seesaws[0].state === 1; i++) w.step(1 / 120, emptyInput())
    expect(w.seesaws[0].state).toBe(0)
    const snap = beamSnapshot(w)
    w.respawn()
    expect(w.seesaws[0].state).toBe(1)
    beamRestore(w, snap)
    expect(w.seesaws[0].state).toBe(0)
  })

  it('the solver crosses an 11-tile pit by dropping onto the plank; with no seesaw it cannot', () => {
    const lv = (see: boolean) =>
      grid(44, 18, (put) => {
        for (let x = 0; x <= 10; x++) for (let y = 9; y < 18; y++) put(x, y, '#')
        for (let x = 22; x < 44; x++) for (let y = 11; y < 18; y++) put(x, y, '#')
        for (let x = 11; x < 22; x++) for (let y = 16; y < 18; y++) put(x, y, '~')
        if (see) {
          put(14, 13, 'Ï')
          for (const x of [12, 13, 15, 16]) put(x, 13, 'ë')
        }
        put(2, 8, 'P')
        put(30, 10, 'E')
      })
    expect(solve(lv(true), { exitOnly: true, budget: 30000 }).won).toBe(true)
    expect(solve(lv(false), { exitOnly: true, budget: 30000 }).won).toBe(false)
  })
})

describe('solver state keys for the light beam and the seesaw', () => {
  it('a turned mirror, an open gate group, a tipped seesaw and a creaking plank are different solver states at the same spot', () => {
    const beam = new World(
      grid(40, 16, (put) => {
        for (let x = 0; x < 40; x++) for (let y = 11; y < 16; y++) put(x, y, '#')
        put(1, 10, 'Ş')
        put(10, 10, 'Ñ')
        put(10, 3, 'Ü')
        put(20, 10, 'Ä')
        put(3, 10, 'P')
      }),
    )
    const k0 = stateKey(beamSnapshot(beam), beam)
    beam.turnMirror(0)
    expect(stateKey(beamSnapshot(beam), beam)).not.toBe(k0)
    // far away mirrors are folded (a player 33 columns away does not see their state)
    beam.player.x = 38 * T
    const far1 = stateKey(beamSnapshot(beam), beam)
    beam.turnMirror(0)
    expect(stateKey(beamSnapshot(beam), beam).split('|b')[0]).toBe(far1.split('|b')[0])
    const see = new World(
      grid(44, 18, (put) => {
        for (let x = 0; x < 44; x++) put(x, 17, '#')
        for (const x of [12, 13, 15, 16]) put(x, 13, 'ë')
        put(14, 13, 'Ï')
        put(3, 16, 'P')
      }),
    )
    const s0 = stateKey(beamSnapshot(see), see)
    see.seesaws[0].creak = 0.3
    const s1 = stateKey(beamSnapshot(see), see)
    expect(s1).not.toBe(s0)
    see.seesaws[0].creak = 0
    see.seesaws[0].state = 0
    expect(stateKey(beamSnapshot(see), see)).not.toBe(s0)
    // no beam and no seesaw: the keys of other cities are unchanged (no extra part)
    const plain = new World(grid(20, 16, (put) => { for (let x = 0; x < 20; x++) put(x, 14, '#'); put(2, 13, 'P') }))
    expect(stateKey(beamSnapshot(plain), plain)).not.toMatch(/\|b|\|e/)
  })
})
