/**
 * Part-by-part check of a city (seconds per part, see `parca.ts` for the boundary convention): the solver walks the flag-to-flag chain
 * from the level start (each solve starts at the respawn of the flag the last one arrived at, with its state) up to the end of the
 * requested part, twice: full physics and the weak player (jump 5% lower, run 8% slower, same as verify-prelude / verify-items).
 * Use it while writing a city, part by part, before the single full `verify-all` run.
 *
 *   node scripts/kos.mjs scripts/verify-parca.ts <city> [n | hepsi]      (default: every part; prints one OK/FAIL line per part)
 *   node scripts/kos.mjs scripts/verify-parca.ts --sure <city>            (also print the solver time of each part and their sum)
 *   IZ=1      print every leg as it is solved (a long run shows where it is; the summary comes only at the end)
 *   BUDGET=n  solver expansions per flag-to-flag solve (default 9000)
 *
 * Checking part n re-walks parts 1..n-1 first (their flags carry the puzzle state part n needs); a failing part stops the walk, the
 * parts after it are reported as not checkable.
 */
import { pathToFileURL } from 'node:url'
import { ALL_LEVELS as LEVELS } from '../game/levels'
import { PHYS, World, restore, snapshot, type Snapshot } from '../game/sim'
import { T, type LevelDef } from '../game/types'
import { partStages, type PartStages } from './parca'
import { stageOfIndex } from './respawn-kapanis'
import { solve } from './solver'
import { partStartsOf } from './tasarim-denetim'

const phys = PHYS as unknown as Record<string, number>
const full = { ...phys }
const budget = Number(process.env.BUDGET ?? 9000)

export interface PartResult {
  part: PartStages
  ok: boolean
  weakOk: boolean
  /** summed flag-to-flag solver time (sn) of the full-physics chain; Infinity when it does not arrive */
  time: number
  ms: number
  note: string
}

/** the level's parts with flag stages (`partStartsOf` columns + the road flags left of the gate) */
export async function partsOf(level: LevelDef): Promise<PartStages[]> {
  const starts = await partStartsOf(level)
  const w = new World(level)
  const gateCol = Math.max(...level.map.map((r) => r.indexOf('@')))
  const hasGate = gateCol > 0 && starts[starts.length - 1] === gateCol
  const flagCols = w.checkpoints.filter((c) => !w.warp || c.x < w.warp.x).map((c) => Math.floor(c.x / T))
  return partStages(starts, flagCols, hasGate)
}

interface Segment {
  from: number
  to: number
  time: number
}
interface Walk {
  segments: Segment[]
  /** why the walk stopped early (a flag-to-flag solve found no way on), empty when it reached the stop stage or the exit */
  stuck: string
  /** stage the walk stopped at */
  stage: number
}

/** one solved leg of the walk, for tools that look at the way itself (parca-lab): stage it left, state it left with, the flag (or gate, exit) it reached */
export interface Leg {
  from: number
  start: Snapshot
  aim: { x: number; y: number }
}

/**
 * Walk the flag-to-flag chain from the level start to `stop` (a stage; null = the exit): every solve starts from the respawn at the
 * flag the previous solve arrived at, with the state it arrived with (switch, mirrors, key…), exactly what a player who died there gets.
 * (Starting a part from a made-up flag state would drop puzzle state earlier parts set up; Floransa's tower mirror opens the gate behind it.)
 */
export function walk(level: LevelDef, before: number, stop: number | null, fast: boolean, visit?: (leg: Leg) => void): Walk {
  const segments: Segment[] = []
  let cur = snapshot(new World(level))
  let stage = 0
  for (;;) {
    // first path found: pass / fail and which flag comes next
    const w0 = new World(level)
    const t0 = Date.now()
    let r = solve(level, { segment: { extra: 0 }, budget, start: cur })
    if (process.env.IZ) console.log(`  iz · bayrak ${stage} → ${r.won ? 'çıkış' : r.arrivals.map((x) => stageOfIndex(x.index, before)).join(',') || 'yok'} · uzak @${Math.floor(r.far.x / T)},${Math.floor(r.far.y / T)} · ${Date.now() - t0} ms`)
    if (r.won) {
      const t = fast ? solve(level, { segment: { extra: 0 }, budget, start: cur, order: 'time', speed: 285 }) : r
      segments.push({ from: stage, to: before + 2, time: Math.min(r.best, t.won ? t.best : Infinity) - cur.time })
      visit?.({ from: stage, start: cur, aim: w0.exit })
      return { segments, stuck: '', stage: before + 2 }
    }
    let next = r.arrivals.filter((a) => stageOfIndex(a.index, before) > stage).sort((a, b) => stageOfIndex(a.index, before) - stageOfIndex(b.index, before))[0]
    // fast (gold time): shortest-time A* search to that same flag; the first-found arrival stays when the search finds nothing sooner
    if (fast && next) {
      const aim = next.index < 0 ? w0.warp! : w0.checkpoints.find((c) => c.index === next!.index)!
      const t = solve(level, { segment: { extra: 0 }, budget, start: cur, order: 'time', speed: 285, aimAt: { x: aim.x, y: aim.y } })
      const best = t.arrivals.filter((a) => a.index === next!.index).sort((a, b) => a.snap.time - b.snap.time)[0]
      if (best && best.snap.time <= next.snap.time) next = best
    }
    if (!next) return { segments, stuck: `takılır @${Math.floor(r.far.x / T)},${Math.floor(r.far.y / T)} (bayrak ${stage}'den sonra)`, stage }
    segments.push({ from: stage, to: stageOfIndex(next.index, before), time: next.snap.time - cur.time })
    visit?.({ from: stage, start: cur, aim: next.index < 0 ? w0.warp! : w0.checkpoints.find((c) => c.index === next!.index)! })
    stage = stageOfIndex(next.index, before)
    if (stop !== null && stage >= stop) return { segments, stuck: '', stage }
    const w = new World(level)
    w.boss = null
    restore(w, next.snap)
    w.respawn()
    cur = snapshot(w)
  }
}

/** the weak player for the length of one call: jump 5% lower, run and dash 8% slower (same as verify-prelude / verify-items) */
export function asWeak<R>(run: () => R): R {
  Object.assign(phys, { jumpV: full.jumpV * 0.95, wallJumpVY: full.wallJumpVY * 0.95, run: full.run * 0.92, dashSpeed: full.dashSpeed * 0.92 })
  try {
    return run()
  } finally {
    Object.assign(phys, full)
  }
}

/** parts `only` (0 = all): full physics walk and the weak player's walk, each summed per part */
export function checkParts(level: LevelDef, parts: PartStages[], only = 0, withWeak = true, fast = false): PartResult[] {
  const w = new World(level)
  const before = w.warp ? w.checkpoints.filter((c) => c.x < w.warp!.x).length : w.checkpoints.length
  const last = only ? parts.find((p) => p.n === only)! : parts[parts.length - 1]
  const run = (): Walk => walk(level, before, last.endStage, fast)
  const t0 = Date.now()
  const a = run()
  const b = withWeak ? asWeak(run) : a
  const ms = Date.now() - t0
  const sum = (wk: Walk, p: PartStages) => {
    const own = wk.segments.filter((s) => s.from >= p.startStage && (p.endStage === null || s.from < p.endStage))
    // done: the walk went past every solve this part needs (reached its end stage, or ran to the exit)
    const done = p.endStage === null ? wk.stage === before + 2 : wk.stage >= p.endStage
    return { done, time: own.reduce((t, s) => t + s.time, 0), stuck: !done && wk.stage >= p.startStage ? wk.stuck : '' }
  }
  return parts
    .filter((p) => !only || p.n === only)
    .map((p) => {
      const x = sum(a, p)
      const y = sum(b, p)
      return { part: p, ok: x.done, weakOk: y.done, time: x.done ? x.time : Infinity, ms, note: [x.done ? '' : `tam ${x.stuck || 'önceki parça geçilemedi'}`, y.done ? '' : `zayıf ${y.stuck || 'önceki parça geçilemedi'}`].filter(Boolean).join(' · ') }
    })
}

async function main() {
  const args = process.argv.slice(2)
  const showTime = args.includes('--sure')
  const rest = args.filter((a) => !a.startsWith('--'))
  const level = LEVELS.find((l) => l.id === rest[0])
  if (!level) throw new Error(`şehir yok: ${rest[0]}`)
  const parts = await partsOf(level)
  const pick = rest[1] && rest[1] !== 'hepsi' ? Number(rest[1]) : 0
  if (pick && !parts.some((r) => r.n === pick)) throw new Error(`parça ${pick} yok (1-${parts.length})`)
  let bad = 0
  let sum = 0
  const t0 = Date.now()
  for (const p of checkParts(level, parts, pick)) {
    const r = p.part
    const good = p.ok && p.weakOk
    if (!good) bad++
    if (p.ok && !r.square) sum += p.time
    console.log(`${good ? 'OK  ' : 'FAIL'} ${level.name.padEnd(9)} parça ${r.n}/${parts.length}${r.square ? ' (meydan)' : ''} · sütun ${r.from}→${parts[r.n]?.from ?? 'çıkış'} · tam: ${p.ok ? 'geçer' : 'takılır'} · zayıf: ${p.weakOk ? 'geçer' : 'takılır'}${showTime && p.ok ? ` · ${p.time.toFixed(1)} sn` : ''}`)
    if (!good) console.log('  - ' + p.note)
  }
  if (showTime) console.log(`${level.id} yol parçaları toplamı ${sum.toFixed(1)} sn`)
  console.log(`${bad ? `${bad} parça başarısız` : 'TEMİZ'} · ${Date.now() - t0} ms`)
  process.exit(bad ? 1 : 0)
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) void main()
