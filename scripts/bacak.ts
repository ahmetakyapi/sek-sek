/**
 * Tek bacak: yolcu verilen bayraktan (0 = başlangıç) taze doğar, sıradaki bayrağa varabiliyor mu. `verify-parca` bacakları baştan zincirler;
 * bu araç yalnız istenenleri çözer, dosya başına bir süreçle yan yana koşar (parçayı yazarken hızlı deneme; kanıt yine `verify-parca`).
 *
 *   BUDGET=1500 node scripts/kos.mjs scripts/bacak.ts <şehir> <bayrak> [--zayif]
 */
import { ALL_LEVELS } from '../game/levels'
import { PHYS, snapshot } from '../game/sim'
import { T } from '../game/types'
import { bornAt } from './dogus'
import { solve } from './solver'

const [id, stage] = process.argv.slice(2)
const base = ALL_LEVELS.find((l) => l.id === id)
if (!base || stage === undefined) throw new Error('kullanım: bacak.ts <şehir> <bayrak> [--zayif]')
const weak = process.argv.includes('--zayif')
const n = Number(stage)
const w = bornAt(base, n)
const t0 = Date.now()
// zayıf oyuncu (`verify-parca` ile aynı oranlar); süreç tek bacak çözdüğü için geri alınmaz
if (weak) Object.assign(PHYS, { jumpV: PHYS.jumpV * 0.95, wallJumpVY: PHYS.wallJumpVY * 0.95, run: PHYS.run * 0.92, dashSpeed: PHYS.dashSpeed * 0.92 })
const r = solve(base, { segment: { extra: 0 }, budget: Number(process.env.BUDGET ?? 1500), start: snapshot(w) })
const first = [...r.arrivals].sort((a, b) => a.snap.time - b.snap.time)[0]
console.log(`${first || r.won ? 'OK  ' : 'FAIL'} ${id}${weak ? ' zayıf' : ''} bayrak ${n} @${Math.floor(w.player.x / T)} → ${r.won ? 'çıkış' : first ? `bayrak ${first.index + 1} · ${(first.snap.time - w.time).toFixed(1)} sn` : 'yok'} · uzak @${Math.floor(r.far.x / T)},${Math.floor(r.far.y / T)} · açılım ${r.expanded} · ${Date.now() - t0} ms`)
