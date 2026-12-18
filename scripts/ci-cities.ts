// CI'nın şehir denetimine hangi şehirlerin gireceğini seçer (GitHub Actions dakikası kıt: tam tarama yalnız elle).
// Kullanım: npx tsx scripts/ci-cities.ts <taban-ref>      → değişen dosyalardan şehir listesi (boşlukla, tek satır)
//           npx tsx scripts/ci-cities.ts --hepsi          → bütün şehirler
// Kural `scripts/degisen.ts`te (yerel `npm run test:degisen` ile aynı): şehre ait dosyası (cities/finales/stories) değişen şehir
// girer; ortak motor dosyası değiştiyse her defterden hızlı bir nöbetçi şehir eklenir. Tam tarama yerelde `bash scripts/verify-all.sh` ile yapılır, CI yalnız emniyet ağıdır.
import { ALL_LEVELS } from '../game/levels'
import { changedFiles, citiesFor, dataOnlyFiles } from './degisen'

const ids = ALL_LEVELS.map((l) => l.id)
const arg = process.argv[2]
if (!arg) {
  console.error('taban ref ya da --hepsi ver')
  process.exit(2)
}
const files = arg === '--hepsi' ? [] : changedFiles(arg)
// yalnız şehir verisi olan kayıt farkı (yeni şehrin levels.ts/boss.ts satırları) motor değişikliği sayılmaz: nöbetçi şehir eklenmez
console.log((arg === '--hepsi' ? ids : citiesFor(files, ids, dataOnlyFiles(arg, files))).join(' '))
