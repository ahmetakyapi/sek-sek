import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { FLAG_MOMENTS, flagMoment } from '../game/flagMoments'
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
})
