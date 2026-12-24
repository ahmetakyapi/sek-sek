/**
 * Ground look similarity audit: compares every city's own ground identity (stone kind, surface cover, palette) and lists the closest pairs.
 *   node scripts/kos.mjs scripts/audit-looks.ts [--top=20] [--max=<distance>]
 * Distance is 0 for two cities with the same stone kind and cover and the same palette; a different stone kind or cover adds a fixed step,
 * so only same-material pairs with near palettes come out on top. Exit code 1 when a pair is closer than --max (default 0, off).
 */
import { ALL_LEVELS } from '../game/levels'
import { groundLook } from '../game/terrainDraw'
import { similarPairs } from '../game/groundLooks'

const arg = (n: string, d: number) => Number((process.argv.find((a) => a.startsWith(`--${n}=`)) ?? `=${d}`).split('=')[1])
const top = arg('top', 20)
const max = arg('max', 0)
const cities = [...new Set(ALL_LEVELS.map((l) => l.city))]
const pairs = similarPairs(cities.map((c) => ({ city: c, ...groundLook(c) })))
for (const p of pairs.slice(0, top)) console.log(`${p.d.toFixed(1).padStart(6)}  ${p.a.padEnd(14)} ${p.b.padEnd(14)} ${p.matA}/${p.capA}  ${p.matB}/${p.capB}`)
console.log(`${cities.length} cities, ${pairs.length} pairs`)
if (max > 0 && pairs[0] && pairs[0].d < max) process.exit(1)
