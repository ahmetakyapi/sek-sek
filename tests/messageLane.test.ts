import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { FLAG_MOMENTS, flagMoment } from '../game/flagMoments'
import { ALL_LEVELS } from '../game/levels'
import type { CityKey } from '../game/types'
import { LANE_MS, LANE_ORDER, laneMs, pickLane } from '../lib/messageLane'

const css = readFileSync('app/globals.css', 'utf8')
const game = readFileSync('components/Game.tsx', 'utf8')
const touch = readFileSync('components/TouchControls.module.css', 'utf8')

describe('in-play message lane', () => {
  it('shows exactly one message, highest priority first', () => {
    expect(pickLane({})).toBeNull()
    expect(pickLane({ quip: true, flag: true })).toBe('flag')
    expect(pickLane({ flag: true, item: true, reset: true })).toBe('reset')
    expect(LANE_ORDER[0]).toBe('reset')
  })

  it('keeps checkpoint and item lines short, grows only the ones that must be read', () => {
    expect(laneMs('flag', 'x'.repeat(200))).toBe(LANE_MS.flag)
    expect(LANE_MS.flag).toBeLessThanOrEqual(2200)
    expect(laneMs('note', 'x'.repeat(200))).toBe(5200)
  })

  it('places the lane at the top edge, never in the action area (css rule)', () => {
    const lane = css.match(/\.msg-lane \{[^}]*\}/)![0]
    expect(lane).toMatch(/top: calc\(var\(--safe-top\) \+ \d+px\)/)
    expect(css).toMatch(/@media \(max-height: 500px\) \{\s*\.msg-lane \{ top: calc\(var\(--safe-top\) \+ \d+px\); \}/)
    const pill = css.match(/\.msg-pill \{[^}]*\}/)![0]
    expect(pill).toMatch(/rgb\(12 20 43 \/ 0\.\d+\)/) // translucent
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.msg-pill \{ animation-name: msg-pill-still/)
  })

  it('Game.tsx renders every in-play message through the lane, not as separate absolute cards', () => {
    expect(game).toContain("className=\"msg-lane")
    expect(game).not.toMatch(/top-\[24%\]|toast-strip/)
  })

  it('touch catch zones reach at least 70% of the height', () => {
    for (const m of touch.matchAll(/\.(zone|jumpZone) \{[^}]*height: (\d+)%/g)) expect(Number(m[2])).toBeGreaterThanOrEqual(70)
  })
})

describe('flag lines', () => {
  it('each line is said once, in the order of the parts, however many flags the city has', () => {
    const lines = FLAG_MOMENTS.napoli
    for (const flags of [3, lines.length, lines.length + 1, 17]) {
      const said = Array.from({ length: flags }, (_, i) => flagMoment('napoli', i, flags)).filter((m) => m !== null)
      expect(said, `${flags}`).toEqual(lines.slice(0, Math.min(flags, lines.length)))
    }
  })

  it('a line is said at the first flag of its own part, also when the parts hold uneven numbers of flags', () => {
    const said = (city: CityKey, cols: number[], place: { parts: number[]; gate: number }) =>
      cols.map((_, i) => flagMoment(city, i, cols.length, { cols, ...place })).map((m, i) => (m ? `${i}:${FLAG_MOMENTS[city].indexOf(m)}` : '')).filter(Boolean)
    // Agra: kendi parçalarından sayılır; Yogyakarta: ilk parçanın iki cümlesi var, sırası elle yazılı
    const agra = ALL_LEVELS.find((l) => l.id === 'agra')!
    const all = (c: string) => agra.map.flatMap((r) => [...r].flatMap((k, x) => (k === c ? [x] : []))).sort((a, b) => a - b)
    const flags = all('F')
    const starts = agra.parts!
    for (const s of said('agra', flags, { parts: starts, gate: all('@')[0] })) {
      const [i, line] = s.split(':').map(Number)
      if (flags[i] < all('@')[0]) expect(line, s).toBe(starts.filter((x) => x <= flags[i]).length)
    }
    expect(said('yogyakarta', [29, 41, 73, 115, 135, 149, 206, 229, 263, 288, 317, 332, 383, 425, 453], { parts: [72, 134, 205, 262, 316], gate: 374 }))
      .toEqual(['0:0', '1:1', '2:2', '5:3', '6:4', '8:5', '10:6'])
  })
})
