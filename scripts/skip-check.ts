/**
 * "Çözerek geçilir, kaçarak geçilmez" kuralının sınaması: şehrin kendi mekaniği haritadan kalkınca bayraktan bayrağa yol hâlâ
 * bulunuyorsa o kesit mekaniğe dokunmadan geçiliyordur. Aralıklar mücadele kesicisiyle (`challengeLevel`) tek tek açılır.
 * "kaçılıyor" karar değil bulgudur: mekaniğin yalnız ödül yolunda durduğu ya da başka bir bulmacanın taşıdığı kesit bilerek öyledir.
 * "tutuyor" yalnız `BUDGET` (varsayılan 3000) durum içindir; "bütçe" yazan kesitte arama bitmemiştir.
 *
 *   node scripts/run.mjs scripts/skip-check.ts <şehir> [aralık …]   (aralık: çıkılan bayrağın sırası, 0 = başlangıç)
 *   KARO=xy  listede olmayan şehirde kaldırılacak karolar
 */
import { ALL_LEVELS } from '../game/levels'
import { challengeLevel } from '../game/challenges'
import { solve } from './solver'

/** şehir → kaldırılınca yolu zorlaştıran karolar (kapı ve engel yazılmaz) ve yerine konan karo */
const TOOL: Record<string, [string, string]> = {
  selanik: ['ū', ' '], bogota: ['ġ', ' '], albuquerque: ['őŐ', ' '], nara: ['ń', ' '], mostar: ['ť', '#'], brugge: ['ļ', ' '],
  merida: ['Źź', ' '], paro: ['ĵĴ', ' '], siraz: ['řŘ', ' '], mumbai: ['ďĎ', ' '],
}
const [id, ...only] = process.argv.slice(2)
const level = ALL_LEVELS.find((l) => l.id === id)
const [chars, put] = process.env.KARO ? [process.env.KARO, ' '] : TOOL[id] ?? ['', '']
if (!level || !chars) {
  console.error(`şehir ya da karosu bilinmiyor: ${id}`)
  process.exit(2)
}
const budget = Number(process.env.BUDGET ?? 3000)
const door = Math.min(...level.map.map((r) => (r.includes('@') ? r.indexOf('@') : Infinity)))
const flags = level.map.reduce((n, r) => n + [...r.slice(0, door)].filter((c) => c === 'F').length, 0)
for (let from = 0; from <= flags; from++) {
  if (only.length && !only.includes(String(from))) continue
  const cut = challengeLevel({ id: 'x', level: id, name: '', from, to: from + 1, par: 1 })
  if (!cut.map.some((r) => [...r].some((c) => chars.includes(c)))) continue
  const map = cut.map.map((r) => [...r].map((c) => (chars.includes(c) ? put : c)).join(''))
  const r = solve({ ...cut, map }, { exitOnly: true, budget })
  console.log(`${id} ${from}→${from + 1} ${r.won ? `kaçılıyor (${r.best.toFixed(1)} sn)` : r.expanded >= budget ? 'tutuyor (bütçe)' : 'tutuyor'} durum:${r.expanded} ${(r.ms / 1000).toFixed(0)} sn`)
}
