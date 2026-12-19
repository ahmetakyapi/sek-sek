/**
 * Yeni ya da değişen şehrin **hızlı** denetimi (18 Aralık 2026, kullanıcı: "şehir eklemek ve testler hızlı olsun"): çözücüye girmeden,
 * saniyeler içinde yakalanan her şeyi paralel koşar ve şehir × adım tablosu yazar. Ağır doğrulamadan (verify-all.sh) ÖNCE koş:
 * metin sayısı, TASLAK kalıntısı, zorluk ölçütü (baca, zamanlama, düz yol), meydan yolu, baş payı, toplananların erişimi,
 * tasarım denetimi (bayrak, ok hattı, dikenli çukur, çözücü yoğunluğu: `tasarim-denetim.ts`) ve başka şehirle ortak yerleşim
 * (`benzerlik.ts`). Uyarılar (geçen adımın "uyarı" satırları) tablonun altında listelenir; yalnız hata adımı düşürür.
 *
 *   npx tsx scripts/sehir-hizli.ts edinburgh honolulu     (şehir verilmezse değişen şehirler: `degisen.ts` kuralı)
 *   npx tsx scripts/sehir-hizli.ts --ayrinti petra        (FAIL olan adımın günlüğünü de yazar)
 *   JOBS=2 npx tsx scripts/sehir-hizli.ts …                (süreç sayısı; varsayılan boştaki çekirdek, `scripts/kosucu.ts`)
 *   npx tsx scripts/sehir-hizli.ts oaxaca --parca 3        (yukarıdaki adımlar + yalnız 3. parça çözücüyle: tam ve zayıf oyuncu, ~saniyeler)
 *   npx tsx scripts/sehir-hizli.ts oaxaca --parca          (bütün parçalar tek tek; `verify-parca.ts`, sınır kuralı `parca.ts`)
 */
import { ALL_LEVELS } from '../game/levels'
import { changedFiles, citiesFor, dataOnlyFiles, defaultBase } from './degisen'
import { mark, runJobs, type Job } from './kosucu'

const args = process.argv.slice(2)
// --parca [n | hepsi]: also solve one part (or every part) of the city on its own; the number belongs to the flag, not a city id
const pi = args.indexOf('--parca')
const partArg = pi >= 0 && /^(\d+|hepsi)$/.test(args[pi + 1] ?? '') ? args[pi + 1] : 'hepsi'
if (pi >= 0 && partArg === args[pi + 1]) args.splice(pi + 1, 1)
const withPart = pi >= 0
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
  ['audit-reach', 'erişim'],
  ['tasarim-denetim', 'tasarım'],
  ['benzerlik', 'benzerlik'],
]
const jobs: Job[] = cities.flatMap((c) => [...STEPS.map(([script, label]) => ({ group: c, label, script, args: [c] })), ...(withPart ? [{ group: c, label: 'parça', script: 'verify-parca', args: [c, partArg] }] : [])])
const t0 = Date.now()
// her adım saniyeler sürer; 3 dk'yı geçen adım takılmıştır (makine aşırı yüklü ya da sonsuz döngü)
const res = await runJobs(jobs, { minJobs: 2, timeoutSec: Number(process.env.ADIM_SURE ?? (withPart ? 600 : 180)) })
let bad = 0
const warnings: string[] = []
for (const c of cities) {
  const rows = res.filter((r) => r.group === c)
  console.log(`${c.padEnd(12)} ${rows.map((r) => `${r.label} ${mark(r.status)}`).join(' · ')}`)
  for (const r of rows) {
    const lines = r.log.trim().split('\n')
    if (r.script === 'verify-parca' && r.status === 'ok') for (const l of lines) console.log('    ' + l)
    if (r.status !== 'ok') {
      bad++
      console.log(`  ✗ ${r.label}:\n${(verbose ? lines : lines.slice(-8)).map((l) => '    ' + l).join('\n')}`)
    } else for (const l of lines.filter((x) => /^\s*uyarı\s/.test(x))) warnings.push(`${c} · ${r.label}: ${l.trim().replace(/^uyarı\s+/, '')}`)
  }
}
if (warnings.length) {
  console.log(`\nuyarılar (${warnings.length}; düşürmez, bak ve gerekiyorsa düzelt):`)
  for (const w of verbose ? warnings : warnings.slice(0, 12)) console.log(`  ${w}`)
  if (!verbose && warnings.length > 12) console.log(`  … ${warnings.length - 12} tane daha (--ayrinti)`)
}
console.log(`${bad ? `${bad} adım başarısız` : 'TEMİZ'} · ${((Date.now() - t0) / 1000).toFixed(1)} sn`)
process.exit(bad ? 1 : 0)
