/**
 * Bir mekaniğin karosunu taşıyan şehirleri listeler (son hâliyle: ana yol, ek parçalar, meydan yolu ve arena dahil).
 * Fizikte tek bir mekaniği değiştirince bütün 81 şehri değil, yalnız ona dokunanları doğrulamak için:
 *   npx tsx scripts/sehir-bul.ts W A Z        → derin su, gelgit, donan su içeren şehirler (boşlukla ayrılmış id'ler)
 *   bash scripts/verify-all.sh $(npx tsx scripts/sehir-bul.ts 4)   → uçuş tüyü olan şehirlerde tam zincir
 *   npx tsx scripts/sehir-bul.ts --say W     → şehir başına karo sayısı
 * Türkiye ve yurt dışı defterleri birlikte taranır (ALL_LEVELS). Karolar `.claude/rules/bolumler.md` lejantındadır. Hiçbir karo verilmezse kullanım yazar, çıkış kodu 1.
 */
import { ALL_LEVELS } from '../game/levels'

const args = process.argv.slice(2)
const say = args.includes('--say')
const tiles = args.filter((a) => a !== '--say').join('')
if (!tiles) {
  console.error('kullanım: npx tsx scripts/sehir-bul.ts [--say] <karo> [karo ...]   (ör. W A Z, 4, 9)')
  process.exit(1)
}
const hits = ALL_LEVELS.map((l) => {
  let n = 0
  for (const row of l.map) for (const ch of row) if (tiles.includes(ch)) n++
  return { id: l.id, n }
}).filter((h) => h.n > 0)
console.log(say ? hits.map((h) => `${h.id} ${h.n}`).join('\n') : hits.map((h) => h.id).join(' '))
