/**
 * Şehrin çözücü süresi: tests/antiCheat.test.ts SOLVER tablosu ve madalyalar (game/medals.ts) bu süreye dayanır.
 *
 *   node scripts/kos.mjs scripts/solver-time.ts <şehir ...>          varsayılan: PARÇA TOPLAMI. Her parça ayakta durarak başlar, bir sonraki
 *                                                        parçaya varınca biter (`parca.ts` sınır kuralı); süreler toplanır. Tam
 *                                                        harita çözümü uzun şehirlerde (Oaxaca, Floransa) yakınsamaz, parça saniyeler sürer.
 *   node scripts/kos.mjs scripts/solver-time.ts --en-iyi <şehir ...>  parça kipinde her bayraktan bayrağa EN KISA yol (A*; dakikalar sürer, süre ilk bulunan yoldan çok kısadır)
 *   node scripts/kos.mjs scripts/solver-time.ts --tam <şehir ...>     eski kip: bütün haritayı çıkışa dek çöz, yolu baştan oynat
 *
 * Varsayılan süre, eski kipte olduğu gibi ilk bulunan yolun süresidir (SOLVER_TIME değerleri böyle ölçülmüştü); `--en-iyi` en kısa yoldur.
 * Parça kipinde son satır `<şehir> <yol parçaları toplamı> (meydan yolu dahil <toplam>)`; medals.ts / antiCheat için yol parçaları
 * toplamı (kapıdan öncesi) ile meydan yolunun süresi ayrı ayrı görünür, hangisini kullanacağın şehrin kaydındaki yoruma bağlıdır.
 * Parça sınırında oyuncu durarak başlar (hız 0, anahtar yok, düğme kapalı): bir önceki parçadan taşınan ivme sayılmaz; her şehir
 * için aynı kural, bu yüzden toplam tam haritadaki süreden birkaç sn farklı olabilir (BUDGET: çözücü açılım sınırı).
 */
// Avrupa Defteri de doğrulanır (ALL_LEVELS: Türkiye + Avrupa)
import { ALL_LEVELS as LEVELS } from '../game/levels'
import { World } from '../game/sim'
import { runMacro, solve } from './solver'
import { checkParts, partsOf } from './verify-parca'

const args = process.argv.slice(2)
const full = args.includes('--tam')
for (const id of args.filter((a) => !a.startsWith('--'))) {
  const level = LEVELS.find((l) => l.id === id)
  if (!level) {
    console.log(`bilinmeyen şehir: ${id}`)
    continue
  }
  if (!full) {
    const ranges = await partsOf(level)
    let road = 0
    let square = 0
    const res = checkParts(level, ranges, 0, false, args.includes('--en-iyi'))
    for (const p of res) {
      const r = p.part
      if (!p.ok) {
        console.log(`FAIL ${id} parça ${r.n}/${ranges.length} aşılamadı (${p.note})`)
        continue
      }
      console.log(`  parça ${r.n}/${ranges.length}${r.square ? ' (meydan)' : ''}: ${p.time.toFixed(1)} sn`)
      if (r.square) square += p.time
      else road += p.time
    }
    if (res.every((p) => p.ok)) console.log(`${id} ${road.toFixed(1)} (meydan yolu dahil ${(road + square).toFixed(1)})`)
    continue
  }
  const r = solve(level, { exitOnly: true, trace: true, budget: Number(process.env.BUDGET ?? 60000) })
  if (!r.won) {
    console.log(`FAIL ${id} çıkışa varılamadı`)
    continue
  }
  const w = new World(level)
  w.enemies.length = 0
  w.turrets.length = 0
  for (const m of r.path) runMacro(w, m, () => (w.events.length = 0))
  console.log(`${id} ${w.time.toFixed(1)}`)
}
