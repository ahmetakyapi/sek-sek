/**
 * Toplanabilir her şey (hatıralar C, gizli pul $, nazar boncuğu !, anahtar K) her yaştan oyuncu için adil mi:
 *  1. Zayıf oyuncu (zıplama %5, koşu %8 düşük) alabiliyor mu: kıl payı atlayış, 3 karodan geniş boşluk yakalanır.
 *  2. Aldığı yerden çıkışa varabiliyor mu: gizli köşe kapan olmasın (cebe düşen, oradan çıkamayan oyuncu).
 *     Alındığı anın durumu (o anki düğme ve anahtar hâliyle) çözücüden gelir.
 * Görünürlük çizimin işidir: sahte duvar (%) karanlık bir tünel ağzı, ardındaki cep mağara olarak çizilir (terrainDraw).
 *
 *   node scripts/kos.mjs scripts/verify-items.ts [şehir]
 *   node scripts/kos.mjs scripts/verify-items.ts <şehir> --bayrak   (uzun şehir: bütün harita tek aramada 20-40 dakikada bitmiyorsa;
 *     zayıf oyuncu bayraktan bayrağa yürür, her eşya kendi aralığından aranır, alındığı yerden sıradaki bayrağa varılır.
 *     Bayraktan çıkışa yolu `verify-respawn` kanıtlar, ikisi birlikte aynı iddiadır.
 *     ESYA='C0,!' yalnız bu eşyalar: süreye sığmayan şehir bölünüp yan yana koşar)
 */
// Avrupa Defteri de doğrulanır (ALL_LEVELS: Türkiye + Avrupa)
import { ALL_LEVELS as LEVELS } from '../game/levels'
import { PHYS, World } from '../game/sim'
import { T, type LevelDef } from '../game/types'
import { solve } from './solver'
import { asWeak, walk, type Leg } from './verify-parca'

const phys = PHYS as unknown as Record<string, number>
const base = { ...phys }
let failed = false
const only = process.argv[2]
const at = (b: { x: number; y: number }) => `@${Math.floor(b.x / T)},${Math.floor(b.y / T)}`

/** `--bayrak`: eşya, iki yanındaki bayrakların arasından aranır */
function byFlags(level: LevelDef): string[] {
  const w = new World(level)
  const before = w.warp ? w.checkpoints.filter((c) => c.x < w.warp!.x).length : w.checkpoints.length
  const legs: Leg[] = []
  const way = walk(level, before, null, false, (leg) => legs.push(leg))
  if (way.stuck) return [way.stuck]
  const items: [string, { x: number; y: number }, (v: World) => boolean][] = w.pickups.map((p, i) => ['C' + p.index, p, (v) => v.pickups[i].taken])
  if (w.stampBox) items.push(['$', w.stampBox, (v) => v.stampTaken])
  if (w.charmBox) items.push(['!', w.charmBox, (v) => v.charmTaken])
  if (w.keyBox) items.push(['K', w.keyBox, (v) => v.hasKey])
  const problems: string[] = []
  const pick = process.env.ESYA?.split(',')
  if (pick?.some((id) => !items.some((i) => i[0] === id))) return [`ESYA=${pick.join()}: bu şehirde yok (${items.map((i) => i[0]).join()})`]
  for (const [id, box, taken] of items) {
    if (pick && !pick.includes(id)) continue
    const t0 = Date.now()
    // önce eşyayı içine alan aralık, sonra yakın aralıklar
    const near = (l: Leg) => Math.max(0, Math.min(l.start.player.x, l.aim.x) - box.x, box.x - Math.max(l.start.player.x, l.aim.x))
    let got = false
    let out = false
    for (const leg of [...legs].sort((a, b) => near(a) - near(b)).slice(0, 3)) {
      const r = solve(level, { exitOnly: true, grabs: true, budget: 9000, start: leg.start, goal: { x: box.x, y: box.y, reached: taken } })
      const snaps = r.grabs.get(id) ?? []
      got ||= snaps.length > 0
      out = snaps.some((s) => {
        const on = solve(level, { segment: { extra: 0 }, budget: 9000, start: s })
        return on.won || on.arrivals.length > 0
      })
      if (out) break
    }
    if (!out) problems.push(`${id} ${at(box)} ${got ? 'alınca bayrağa varılamıyor (kapan)' : 'zayıf oyuncu alamıyor'}`)
    console.log(`  ${out ? 'ok' : 'YOK'} ${id} ${at(box)} · ${Date.now() - t0} ms`)
  }
  return problems
}

for (const level of LEVELS.filter((l) => !only || l.id === only)) {
  const t0 = Date.now()
  if (process.argv.includes('--bayrak')) {
    const problems = asWeak(() => byFlags(level))
    if (problems.length) failed = true
    console.log(`${problems.length ? 'FAIL' : 'OK  '} ${level.name.padEnd(10)} ${problems.length ? problems.join(' · ') : `${process.env.ESYA ?? 'hepsi'} alınır, sıradaki bayrağa varılır`} · ${Date.now() - t0} ms`)
    continue
  }
  Object.assign(phys, { jumpV: base.jumpV * 0.95, wallJumpVY: base.wallJumpVY * 0.95, run: base.run * 0.92, dashSpeed: base.dashSpeed * 0.92 })
  const problems: string[] = []
  try {
    const r = solve(level, { budget: Number(process.env.BUDGET ?? 20000), grabs: true })
    const w = r.world
    const items: [string, { x: number; y: number }][] = [...w.pickups.map((p) => ['C' + p.index, p] as [string, { x: number; y: number }])]
    if (w.stampBox) items.push(['$', w.stampBox])
    if (w.charmBox) items.push(['!', w.charmBox])
    if (w.keyBox) items.push(['K', w.keyBox])
    for (const [id, box] of items) {
      const snaps = r.grabs.get(id)
      if (!snaps?.length) {
        problems.push(`${id} ${at(box)} zayıf oyuncu alamıyor`)
        continue
      }
      // anahtar kapısının ardı da çıkış yoludur: anahtarla birlikte aranır
      if (!snaps.some((s) => solve(level, { exitOnly: true, budget: 9000, start: s }).won)) problems.push(`${id} ${at(box)} alınca çıkışa varılamıyor (kapan)`)
    }
  } finally {
    Object.assign(phys, base)
  }
  if (problems.length) failed = true
  console.log(`${problems.length ? 'FAIL' : 'OK  '} ${level.name.padEnd(10)} ${problems.length ? problems.join(' · ') : 'hepsi alınır, hepsinden çıkılır'} · ${Date.now() - t0} ms`)
}
process.exit(failed ? 1 : 0)
