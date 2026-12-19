import { describe, expect, it } from 'vitest'
import { LEVELS } from '../game/levels'
import { FLOW, World } from '../game/sim'
import { emptyInput, type GameEvent, type Input } from '../game/types'

/** a 3-tile wide shaft with the player at the bottom: every jump press is a chimney hop */
const shaft = (): string[] => [...Array<string>(20).fill('#   #'), '# P #', '#####']
const flat = [...Array<string>(12).fill('                    '), '    P               ', '####################']
const mk = (map: string[]) => new World({ ...LEVELS[0], map })
const stepIn = (w: World, patch: Partial<Input> = {}) => w.step(1 / 120, { ...emptyInput(), ...patch })
const run = (w: World, secs: number, patch: Partial<Input> = {}) => {
  for (let i = 0; i < Math.round(secs * 120); i++) stepIn(w, patch)
}
const hop = (w: World) => {
  stepIn(w, { jump: true, jumpPressed: true })
  run(w, 0.2)
}
const flowEvents = (w: World) => w.events.filter((e): e is Extract<GameEvent, { type: 'flow' }> => e.type === 'flow')

describe('flow chain (parkour combo)', () => {
  it('grace time is a quarter second', () => {
    expect(FLOW.grace).toBe(0.25)
  })

  it('starts empty with a stable shape', () => {
    const w = mk(flat)
    expect(w.flow).toEqual({ n: 0, kind: '', t: 0 })
    expect(w.flowBest).toBe(0)
  })

  it('counts every chimney hop and raises the tier events at 3, 5 and 8', () => {
    const w = mk(shaft())
    for (let i = 0; i < 9; i++) hop(w)
    expect(w.flow.n).toBe(9)
    expect(w.flow.kind).toBe('chimney')
    expect(w.flowBest).toBe(9)
    const evs = flowEvents(w)
    expect(evs.map((e) => e.n)).toEqual([2, 3, 4, 5, 6, 7, 8, 9])
    expect(evs.filter((e) => e.tier === 1).map((e) => e.n)).toEqual([3, 4])
    expect(evs.filter((e) => e.tier === 2).map((e) => e.n)).toEqual([5, 6, 7])
    expect(evs.filter((e) => e.tier === 3).map((e) => e.n)).toEqual([8, 9])
  })

  it('does not count a plain ground jump, but a dash in the air adds a link of its own kind', () => {
    const w = mk(flat)
    run(w, 0.1)
    stepIn(w, { jump: true, jumpPressed: true })
    run(w, 0.1, { jump: true })
    expect(w.player.grounded).toBe(false)
    expect(w.flow.n).toBe(0)
    stepIn(w, { dashPressed: true, right: true })
    expect(w.flow).toMatchObject({ n: 1, kind: 'dash' })
  })

  it('keeps the chain through a short touch of the ground and ends it after the grace time', () => {
    const w = mk(flat)
    run(w, 0.1)
    Object.assign(w.flow, { n: 4, kind: 'wall' })
    expect(w.player.grounded).toBe(true)
    run(w, 0.2)
    expect(w.flow.n).toBe(4)
    expect(w.flow.t).toBeGreaterThan(0)
    run(w, 0.1)
    expect(w.flow).toEqual({ n: 0, kind: '', t: 0 })
  })

  it('resets the grace timer while airborne', () => {
    const w = mk(shaft())
    hop(w)
    hop(w)
    expect(w.player.grounded).toBe(false)
    expect(w.flow.t).toBe(0)
  })

  it('a death ends the chain but the best chain of the run stays', () => {
    const w = mk(shaft())
    for (let i = 0; i < 4; i++) hop(w)
    expect(w.flow.n).toBe(4)
    w.kill()
    expect(w.flow).toEqual({ n: 0, kind: '', t: 0 })
    expect(w.flowBest).toBe(4)
  })
})
