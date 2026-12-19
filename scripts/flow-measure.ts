/**
 * Flow chain measure: replays the solver's fastest macro path of a challenge and prints the longest flow chain it makes
 * (World.flowBest) and the chain kinds in order. The solver stops to walk and wait between macros, so this is a lower bound
 * of what a hand-played run chains: a course's `chain` target must not exceed it by much.
 * Usage: npx tsx scripts/flow-measure.ts [challenge-id ...]   (BUDGET, SPEED as in fast-time.ts)
 */
import { ALL_CHALLENGES, challengeLevel } from '../game/challenges'
import { World } from '../game/sim'
import { holdPlates, runMacro, solve } from './solver'

const budget = Number(process.env.BUDGET ?? 60000)
const speed = Number(process.env.SPEED ?? 285)
const ids = process.argv.slice(2)
let failed = false
for (const c of ALL_CHALLENGES.filter((c) => (ids.length ? ids.includes(c.id) : !!c.chain))) {
  const level = challengeLevel(c)
  const r = solve(level, { exitOnly: true, trace: true, order: 'time', speed, budget, revisit: 1 })
  if (!r.won) {
    failed = true
    console.log(`FAIL ${c.id} unsolved`)
    continue
  }
  const w = new World(level)
  w.enemies.length = 0
  w.turrets.length = 0
  w.boss = null
  w.boss2 = null
  const kinds: string[] = []
  for (const m of r.path) {
    holdPlates(w)
    runMacro(w, m, () => (w.events.length = 0))
    // chain length reached at the end of each macro: a drop marks a landing
    kinds.push(String(w.flow.n))
  }
  const chain = c.chain ?? 0
  const ok = !chain || w.flowBest >= chain
  if (!ok) failed = true
  console.log(`${ok ? 'OK  ' : 'LOW '} ${c.id} best:${w.flowBest} target:${chain || '-'} time:${w.time.toFixed(1)} per-macro:${kinds.join(',')}`)
}
process.exit(failed ? 1 : 0)
