import { describe, expect, it } from 'vitest'
import { HEAD_LEAD, HIP_LAG, T_AF, T_ALL, TURN_A, TURN_F, newChain, restChain, sigmaAt, stepChain, type TurnChain } from '../game/turnChain'

/**
 * The spine-like turn: the head crosses the front before the chest, the chest before the hips, and everything settles.
 * The chest timeline is the one heroAnim runs (run turn: the front window is skipped; slow turn: it is shown).
 */
const NARROW = 0.38

interface Trace {
  cross: { head: number; chest: number; hips: number }
  end: TurnChain
  minSigma: number
  maxSigma: number
}

function simulate(hz: number, front: boolean, still = false, seconds = 0.7): Trace {
  const dt = 1 / hz
  const ch = newChain()
  restChain(ch, 1)
  const cross = { head: -1, chest: -1, hips: -1 }
  let minSigma = 9
  let maxSigma = -9
  const n = Math.round(seconds * hz)
  for (let i = 1; i <= n; i++) {
    const tt = i * dt
    // run turn: after the first phase the timeline jumps over the front window, as heroAnim does
    const turnT = front || tt < TURN_A ? tt : T_AF + (tt - TURN_A)
    const inFront = front && turnT >= TURN_A && turnT < T_AF
    const o = turnT < T_AF ? 1 : -1
    const yaw = inFront ? 0 : 1 - Math.abs(sigmaAt(front ? turnT : turnT - (turnT >= T_AF ? TURN_F : 0), 1, front))
    stepChain(ch, dt, o, yaw, inFront, front, turnT, NARROW, 0, still)
    if (cross.head < 0 && ch.sh <= 0) cross.head = tt
    if (cross.chest < 0 && ch.sc <= 0) cross.chest = tt
    if (cross.hips < 0 && ch.sp <= 0) cross.hips = tt
    minSigma = Math.min(minSigma, ch.sh, ch.sc, ch.sp)
    maxSigma = Math.max(maxSigma, ch.sh, ch.sc, ch.sp)
  }
  return { cross, end: ch, minSigma, maxSigma }
}

describe('turn chain: the head leads, the hips trail', () => {
  for (const hz of [30, 60, 144]) {
    for (const front of [false, true]) {
      it(`orders head < chest < hips at ${hz} Hz (${front ? 'slow turn with front view' : 'run turn'})`, () => {
        const { cross } = simulate(hz, front)
        expect(cross.head).toBeGreaterThan(0)
        expect(cross.head).toBeLessThan(cross.chest)
        expect(cross.chest).toBeLessThan(cross.hips)
        // the gaps are visible (at least a quarter of the configured lead / lag) but the turn stays one quick motion
        expect(cross.chest - cross.head).toBeGreaterThan(HEAD_LEAD * 0.25)
        expect(cross.hips - cross.chest).toBeGreaterThan(HIP_LAG * 0.25)
        expect(cross.hips).toBeLessThan(T_ALL + 0.12)
      })
    }
  }

  it('settles on the new direction: head, chest and hips all face it, mirrors and scales are back to 1', () => {
    for (const hz of [30, 60, 144]) {
      for (const front of [false, true]) {
        const { end } = simulate(hz, front)
        expect(end.sh).toBeCloseTo(-1, 2)
        expect(end.sc).toBeCloseTo(-1, 6)
        expect(end.sp).toBeCloseTo(-1, 2)
        expect(end.hy).toBeLessThan(0.02)
        expect(end.py).toBeLessThan(0.02)
        expect(end.hk).toBeCloseTo(1, 2)
        expect(end.pk).toBeCloseTo(1, 2)
        // facing left: nothing is mirrored against the (left-facing) chest
        expect(end.hm).toBe(false)
        expect(end.pm).toBe(false)
      }
    }
  })

  it('crossing times agree across frame rates (within one 30 Hz frame)', () => {
    const a = simulate(30, false).cross
    const b = simulate(60, false).cross
    const c = simulate(144, false).cross
    for (const k of ['head', 'chest', 'hips'] as const) {
      expect(Math.abs(a[k] - c[k])).toBeLessThan(1 / 30 + 1e-6)
      expect(Math.abs(b[k] - c[k])).toBeLessThan(1 / 60 + 1e-6)
    }
  })

  it('the azimuths never leave [-1, 1] (no overshoot through the front, so the mirror cannot flicker)', () => {
    for (const hz of [30, 60, 144]) {
      const t = simulate(hz, true)
      expect(t.minSigma).toBeGreaterThanOrEqual(-1 - 1e-9)
      expect(t.maxSigma).toBeLessThanOrEqual(1 + 1e-9)
    }
  })

  it('reduced motion keeps the same order with a smaller lead and lag', () => {
    const full = simulate(60, false).cross
    const still = simulate(60, false, true).cross
    expect(still.head).toBeLessThanOrEqual(still.chest)
    expect(still.chest).toBeLessThanOrEqual(still.hips)
    expect(still.chest - still.head).toBeLessThan(full.chest - full.head + 1e-9)
    expect(still.hips - still.chest).toBeLessThan(full.hips - full.chest + 1e-9)
  })

  it('the arm and tail springs follow the turn kick, the tail a beat after the arms, and both settle', () => {
    const dt = 1 / 60
    const ch = newChain()
    restChain(ch, 1)
    let tsp = 0.4
    let tsv = 0
    let firstArm = -1
    let firstTail = -1
    for (let i = 1; i <= 120; i++) {
      for (let k = 0; k < 3; k++) {
        tsv += (-15 * 15 * tsp - 2 * 0.38 * 15 * tsv) * (dt / 3)
        tsp += tsv * (dt / 3)
      }
      stepChain(ch, dt, 1, 0, false, true, 9, NARROW, tsp, false)
      if (firstArm < 0 && Math.abs(ch.aq) > 0.1) firstArm = i
      if (firstTail < 0 && Math.abs(ch.tq) > 0.1) firstTail = i
    }
    expect(firstArm).toBeGreaterThan(0)
    expect(firstTail).toBeGreaterThanOrEqual(firstArm)
    expect(Math.abs(ch.aq)).toBeLessThan(0.01)
    expect(Math.abs(ch.tq)).toBeLessThan(0.01)
  })

  it('a reversal in the middle of a turn stays finite and settles on the final direction', () => {
    const hz = 60
    const dt = 1 / hz
    const ch = newChain()
    restChain(ch, 1)
    // turn right-to-left for 0.07 s, then back (turn clock restarts from the same yaw, orientation unchanged)
    let turnT = 0
    for (let i = 0; i < 4; i++) {
      turnT += dt
      stepChain(ch, dt, 1, 1 - Math.abs(sigmaAt(turnT, 1)), false, true, turnT, NARROW, 0, false)
    }
    for (let i = 0; i < 60; i++) stepChain(ch, dt, 1, 0, false, true, 9, NARROW, 0, false)
    for (const v of [ch.sh, ch.sc, ch.sp, ch.hy, ch.py, ch.hk, ch.pk]) expect(Number.isFinite(v)).toBe(true)
    expect(ch.sh).toBeCloseTo(1, 2)
    expect(ch.sp).toBeCloseTo(1, 2)
  })
})
