// CI'nın şehir denetimine hangi şehirlerin gireceğini seçer (GitHub Actions dakikası kıt: tam tarama yalnız elle).
// Kullanım: npx tsx scripts/ci-cities.ts <taban-ref>      → değişen dosyalardan şehir listesi (boşlukla, tek satır)
//           npx tsx scripts/ci-cities.ts --hepsi          → bütün şehirler
// Kural: şehre ait dosyası (cities/finales/stories) değişen şehir girer; ortak motor dosyası değiştiyse her defterden
// hızlı bir nöbetçi şehir eklenir. Tam tarama yerelde `bash scripts/verify-all.sh` ile yapılır, CI yalnız emniyet ağıdır.
import { execFileSync } from 'node:child_process'
import { ALL_LEVELS } from '../game/levels'

const ids = ALL_LEVELS.map((l) => l.id)
const arg = process.argv[2]
if (!arg) {
  console.error('taban ref ya da --hepsi ver')
  process.exit(2)
}
if (arg === '--hepsi') {
  console.log(ids.join(' '))
  process.exit(0)
}

/** her defterden çözücüsü kısa süren birer şehir: motor değişikliği her kitapta en az bir kez oynanır */
const SENTINELS = ['istanbul', 'edirne', 'atina', 'meksiko', 'seul']
/** bunlar değişirse fizik/boss/çözücü bütün şehirleri etkiler */
const ENGINE = [
  /^game\/(sim|boss|heroMoves|heroTurn|levels|types|features|extensions|assists|challenges|medals)\.ts$/,
  /^scripts\/(verify-levels|verify-respawn|bossbot|verify-chase|solver[^/]*)\.ts$/,
  /^scripts\/lib\//,
]
const files = execFileSync('git', ['diff', '--name-only', `${arg}...HEAD`], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)

const picked = new Set<string>()
for (const f of files) {
  const m = f.match(/^game\/(cities|finales|stories)\/([a-z]+)\.ts$/)
  if (m && ids.includes(m[2])) picked.add(m[2])
}
if (files.some((f) => ENGINE.some((re) => re.test(f)))) for (const s of SENTINELS) if (ids.includes(s)) picked.add(s)
console.log([...picked].join(' '))
