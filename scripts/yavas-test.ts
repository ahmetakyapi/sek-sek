/**
 * Slow test guard (18 Dec 2026: a daily-mode test took 21 s because of uncached work and nobody noticed). `degisen.ts` runs
 * vitest with a JSON report and hands it here: a single test slower than `LIMIT_MS` fails the run, unless it is a known solver
 * test (its name says it runs the solver: "çözücü" / "solver"; those search a state space on purpose).
 *
 * The limit scales with the machine's load (`limitMs`): with ten agents sharing ten cores a 2 s test takes 6 s of wall time,
 * which is not a regression. On CI (`CI` set) it only warns: the runner's speed is not ours to tune.
 *
 *   npx tsx scripts/yavas-test.ts rapor.json         (prints slow tests, exit 1 if any)
 *   YAVAS_SINIR=8000 …                                (base limit in ms; default 5000)
 */
import { readFileSync } from 'node:fs'
import { availableParallelism, loadavg } from 'node:os'
import { pathToFileURL } from 'node:url'

export const LIMIT_MS = 5000
/** tests allowed to be slow: they drive the level solver on purpose */
export const SOLVER_TEST = /çözücü|solver/i

/** base limit × max(1, load / cores): a loaded machine stretches every test's wall time alike */
export const limitMs = (base = Number(process.env.YAVAS_SINIR ?? LIMIT_MS), load = loadavg()[0], cpus = availableParallelism()) =>
  Math.round(base * Math.max(1, load / cpus))

interface Report {
  testResults: { name: string; assertionResults: { fullName: string; duration?: number | null; status: string }[] }[]
}
export interface Slow {
  file: string
  name: string
  ms: number
}

export function slowTests(report: Report, limit: number, root = ''): Slow[] {
  const out: Slow[] = []
  for (const f of report.testResults)
    for (const a of f.assertionResults) {
      const ms = a.duration ?? 0
      if (ms > limit && !SOLVER_TEST.test(a.fullName)) out.push({ file: f.name.replace(root, ''), name: a.fullName, ms })
    }
  return out.sort((x, y) => y.ms - x.ms)
}

/** prints the verdict; returns false when the run should fail */
export function guard(jsonPath: string, root = ''): boolean {
  let report: Report
  try {
    report = JSON.parse(readFileSync(jsonPath, 'utf8')) as Report
  } catch {
    return true // no report (vitest crashed before writing it): vitest's own exit code already tells
  }
  const limit = limitMs()
  const slow = slowTests(report, limit, root)
  if (!slow.length) return true
  const ci = !!process.env.CI
  console.log(`\n${ci ? 'uyarı' : 'FAIL'} yavaş test: ${slow.length} test ${(limit / 1000).toFixed(1)} sn sınırını aştı (çözücü testleri hariç; sınır yükle ölçeklenir, YAVAS_SINIR):`)
  for (const s of slow.slice(0, 10)) console.log(`  ${(s.ms / 1000).toFixed(1)} sn  ${s.file} › ${s.name}`)
  console.log('  Önbellek ya da daha küçük girdi kullan; gerçekten çözücü koşuyorsa test adında "çözücü" geçsin.')
  return ci
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exit(guard(process.argv[2] ?? '', process.cwd() + '/') ? 0 : 1)
