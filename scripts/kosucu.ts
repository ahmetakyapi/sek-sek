/**
 * Shared job runner for the city checks (`verify-all.sh`, `sehir-hizli.ts`, `degisen.ts`). One job = one (city, step) pair, run as
 * `node --import tsx scripts/<step>.ts <city>` (one process, no npx layer, so a timeout really kills it).
 *
 * Machine-aware (18 Dec 2026: ten city agents in parallel pushed the load to 35 on 10 cores and runs timed out):
 *  - the default worker count comes from the free cores (`cpus - loadavg`), at least 1, at most cpus - 1;
 *  - `JOBS=n` caps it explicitly (every agent that shares the machine should pass a small number, e.g. `JOBS=2`);
 *  - before each new job a worker waits while the 1-minute load is above the core count (`YUK=0` turns this gate off),
 *    so several agents starting at once back off instead of piling up; the gate never holds the pool below `minJobs`
 *    (1 for solver steps, 2 for the seconds-long `sehir-hizli` steps);
 *  - each job has a timeout (`ADIM_SURE` seconds, 0 = none) and ends as TIMEOUT, not as a silent hang.
 *
 * CLI (used by verify-all.sh):
 *   npx tsx scripts/kosucu.ts is-sayisi                          → prints the default worker count for this moment
 *   npx tsx scripts/kosucu.ts adimlar --out DIR --adimlar LEVELS:verify-levels,BOSS:bossbot city...
 *        → runs city × step, writes DIR/<city>.log (one block per step, ending with "<KEY> <exit code>"), prints one line per city
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { availableParallelism, loadavg } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CPUS = availableParallelism()

/** default worker count: free cores now (cpus minus 1-minute load), clamped to [1, cpus - 1]; `JOBS` overrides */
export function defaultJobs(env: Record<string, string | undefined> = process.env, cpus = CPUS, load = loadavg()[0]): number {
  const fixed = Number(env.JOBS)
  if (Number.isInteger(fixed) && fixed > 0) return fixed
  return Math.max(1, Math.min(cpus - 1, Math.floor(cpus - load)))
}

/** true while the machine is busier than its cores: a worker then waits before starting another job */
export const overloaded = (env: Record<string, string | undefined> = process.env, cpus = CPUS, load = loadavg()[0]) => env.YUK !== '0' && load > cpus

export type Status = 'ok' | 'fail' | 'timeout'
export interface Job {
  /** what the job belongs to (a city id) */
  group: string
  /** short label printed in tables (LEVELS, metin…) */
  label: string
  /** script under scripts/ without extension, e.g. verify-levels */
  script: string
  args: string[]
}
export interface Result extends Job {
  status: Status
  code: number | null
  sec: number
  log: string
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** a log line `FAIL ...` (or `... FAIL: ...`) counts as failure even with exit code 0: bossbot reports with lines */
export const failedLog = (log: string) => /^FAIL|\bFAIL\b:/m.test(log)

function runOne(job: Job, timeoutSec: number): Promise<Result> {
  return new Promise((done) => {
    const t0 = Date.now()
    // detached: own process group, so a timeout can kill the step together with anything it spawned
    const p = spawn(process.execPath, ['--import', 'tsx', `scripts/${job.script}.ts`, ...job.args], { cwd: ROOT, detached: true })
    let log = ''
    let timedOut = false
    p.stdout.on('data', (d) => (log += d))
    p.stderr.on('data', (d) => (log += d))
    const kill = (sig: NodeJS.Signals) => {
      try {
        process.kill(-p.pid!, sig)
      } catch {
        /* already gone */
      }
    }
    const timer =
      timeoutSec > 0
        ? setTimeout(() => {
            timedOut = true
            kill('SIGTERM')
            setTimeout(() => kill('SIGKILL'), 3000).unref()
          }, timeoutSec * 1000)
        : null
    p.on('close', (code) => {
      if (timer) clearTimeout(timer)
      const sec = (Date.now() - t0) / 1000
      if (timedOut) log += `\nTIMEOUT ${job.label}: ${timeoutSec} sn sınırı aşıldı (ADIM_SURE)\n`
      const status: Status = timedOut ? 'timeout' : code === 0 && !failedLog(log) ? 'ok' : 'fail'
      done({ ...job, status, code, sec, log })
    })
  })
}

export interface RunOptions {
  jobs?: number
  /** the load gate never holds the pool below this many running jobs (cheap steps: 2; solver steps: 1) */
  minJobs?: number
  /** seconds per job; 0 = no limit */
  timeoutSec?: number
  onDone?: (r: Result) => void
}

/** runs the jobs with a bounded, load-aware worker pool; results come back in job order */
export async function runJobs(list: Job[], o: RunOptions = {}): Promise<Result[]> {
  const floor = Math.max(1, o.minJobs ?? 1)
  const n = Math.max(1, Math.min(list.length, Math.max(floor, o.jobs ?? defaultJobs())))
  const out: Result[] = new Array(list.length)
  let next = 0
  let running = 0
  const worker = async () => {
    for (;;) {
      // back off while the machine is overloaded, but never starve: one job always runs
      while (running >= floor && overloaded()) await sleep(2000)
      const i = next++
      if (i >= list.length) return
      running++
      out[i] = await runOne(list[i], o.timeoutSec ?? 0)
      running--
      o.onDone?.(out[i])
    }
  }
  await Promise.all(Array.from({ length: n }, worker))
  return out
}

export const mark = (s: Status) => (s === 'ok' ? '✓' : s === 'timeout' ? '⏱ TIMEOUT' : '✗')

async function cli() {
  const args = process.argv.slice(2)
  if (args[0] === 'is-sayisi') {
    console.log(defaultJobs())
    return
  }
  if (args[0] !== 'adimlar') {
    console.error('kullanım: kosucu.ts is-sayisi | adimlar --out DIR --adimlar KEY:script,... şehir...')
    process.exit(2)
  }
  const opt = (f: string) => {
    const i = args.indexOf(f)
    return i >= 0 ? args[i + 1] : undefined
  }
  const out = opt('--out')
  const steps = (opt('--adimlar') ?? '').split(',').filter(Boolean).map((s) => s.split(':') as [string, string])
  const cities = args.slice(1).filter((a, i, all) => !a.startsWith('--') && !['--out', '--adimlar'].includes(all[i - 1]))
  if (!out || !steps.length || !cities.length) {
    console.error('--out, --adimlar ve en az bir şehir gerekli')
    process.exit(2)
  }
  const timeoutSec = Number(process.env.ADIM_SURE ?? 1200)
  const jobs = defaultJobs()
  console.log(`▸ ${cities.length} şehir × ${steps.map((s) => s[0]).join(' ')} · ${jobs} süreç · adım sınırı ${timeoutSec ? `${timeoutSec} sn` : 'yok'}`)
  const list: Job[] = cities.flatMap((c) => steps.map(([label, script]) => ({ group: c, label, script, args: [c] })))
  // her şehir bütün adımları bitince hemen yazılır (21 Aralık 2026: 126 şehirlik tarama 2 saatlik süre sınırında kesildi, sonuçlar
  // yalnız sonda yazıldığından hiçbiri kalmadı); satırlar bitiş sırasıyla gelir
  const done = new Map<string, Result[]>()
  let bad = 0
  const report = (c: string, rows: Result[]) => {
    // the OUT dir may have been removed during a long run (temp cleanup); recreate it so results are not lost
    mkdirSync(out, { recursive: true })
    rows.sort((a, b) => steps.findIndex((s) => s[0] === a.label) - steps.findIndex((s) => s[0] === b.label))
    writeFileSync(join(out, `${c}.log`), rows.map((r) => `${r.log.trimEnd()}\n${r.label} ${r.status === 'timeout' ? 'TIMEOUT' : r.code}\n`).join(''))
    if (rows.some((r) => r.status !== 'ok')) bad++
    console.log(`${c.padEnd(11)} ${rows.map((r) => `${r.label} ${mark(r.status)}`).join(' ')}  (${Math.max(...rows.map((r) => r.sec)).toFixed(0)} sn)`)
  }
  await runJobs(list, {
    jobs,
    timeoutSec,
    onDone: (r) => {
      const rows = [...(done.get(r.group) ?? []), r]
      done.set(r.group, rows)
      if (rows.length === steps.length) report(r.group, rows)
    },
  })
  process.exit(bad ? 1 : 0)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) void cli()
