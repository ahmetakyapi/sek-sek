/**
 * Yeni ya da değişen şehrin **hızlı** denetimi (18 Aralık 2026, kullanıcı: "şehir eklemek ve testler hızlı olsun"): çözücüye girmeden,
 * saniyeler içinde yakalanan her şeyi paralel koşar ve şehir × adım tablosu yazar. Ağır doğrulamadan (verify-all.sh) ÖNCE koş:
 * metin sayısı, TASLAK kalıntısı, zorluk ölçütü (baca, zamanlama, düz yol), meydan yolu, baş payı.
 *
 *   npx tsx scripts/sehir-hizli.ts edinburgh honolulu     (şehir verilmezse değişen şehirler: `degisen.ts` kuralı)
 *   npx tsx scripts/sehir-hizli.ts --ayrinti petra        (FAIL olan adımın günlüğünü de yazar)
 */
import { spawn } from 'node:child_process'
import { cpus } from 'node:os'
import { fileURLToPath } from 'node:url'
import { ALL_LEVELS } from '../game/levels'
import { changedFiles, citiesFor, dataOnlyFiles, defaultBase } from './degisen'

const args = process.argv.slice(2)
const verbose = args.includes('--ayrinti')
const ids = ALL_LEVELS.map((l) => l.id)
let cities = args.filter((a) => !a.startsWith('--'))
if (!cities.length) {
  const base = defaultBase()
  const files = changedFiles(base)
  cities = citiesFor(files, ids, dataOnlyFiles(base, files))
}
if (!cities.length) {
  console.log('denetlenecek şehir yok (şehir kimliği ver)')
  process.exit(0)
}
const STEPS: [string, string][] = [
  ['city-check', 'ölçüt'],
  ['check-text', 'metin'],
  ['verify-prelude', 'meydan'],
  ['audit-clearance', 'baş payı'],
]
interface Job { c: string; script: string; label: string }
const jobs: Job[] = cities.flatMap((c) => STEPS.map(([script, label]) => ({ c, script, label })))
const res = new Map<string, { label: string; ok: boolean; sec: number; log: string }[]>()
const run = (j: Job) =>
  new Promise<void>((done) => {
    const t0 = Date.now()
    const p = spawn('npx', ['tsx', `scripts/${j.script}.ts`, j.c], { cwd: fileURLToPath(new URL('..', import.meta.url)) })
    let log = ''
    p.stdout.on('data', (d) => (log += d))
    p.stderr.on('data', (d) => (log += d))
    p.on('close', (code) => {
      const ok = code === 0 && !/^FAIL|\bFAIL\b:/m.test(log)
      res.set(j.c, [...(res.get(j.c) ?? []), { label: j.label, ok, sec: (Date.now() - t0) / 1000, log }])
      done()
    })
  })
const queue = [...jobs]
const worker = async () => {
  for (let j = queue.shift(); j; j = queue.shift()) await run(j)
}
const t0 = Date.now()
await Promise.all(Array.from({ length: Math.max(2, Math.min(jobs.length, cpus().length)) }, worker))
let bad = 0
for (const c of cities) {
  const rows = (res.get(c) ?? []).sort((a, b) => STEPS.findIndex((s) => s[1] === a.label) - STEPS.findIndex((s) => s[1] === b.label))
  console.log(`${c.padEnd(12)} ${rows.map((r) => `${r.label} ${r.ok ? '✓' : '✗'}`).join(' · ')}`)
  for (const r of rows.filter((x) => !x.ok)) {
    bad++
    const tail = r.log.trim().split('\n')
    console.log(`  ✗ ${r.label}:\n${(verbose ? tail : tail.slice(-8)).map((l) => '    ' + l).join('\n')}`)
  }
}
console.log(`${bad ? `${bad} adım başarısız` : 'TEMİZ'} · ${((Date.now() - t0) / 1000).toFixed(1)} sn`)
process.exit(bad ? 1 : 0)
