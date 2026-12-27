/**
 * City report card: every measurable number of every city in one table, newest city first, with the outliers marked.
 * No solver, a few seconds: it says where to look, not whether a city is good (that is read from the sheets of `autoplay.ts`).
 *
 *   npx tsx scripts/report-card.ts                 (all cities, the ones with marks first)
 *   npx tsx scripts/report-card.ts kanazawa dublin (only these)
 *   npx tsx scripts/report-card.ts --yaz [--kanit=<file>]   (refreshes the city, mechanic, enemy and screen lists of docs/progress.md:
 *                                             names and measures are rewritten, the hand-written score, proof and note stay;
 *                                             --kanit: lines "id<TAB>proof" put into the proof column)
 *
 * Columns: size, flags (longest gap), calm (longest stretch without anything to do), enemies and arrow traps, timing tiles and kinds,
 * looks (ground coverings used), signs + people, boss moves, solver and boss time, the most similar other city.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { similar } from './similarity'
import { BOSS_TIME, SOLVER_TIME } from '../game/medals'
import { challengeOf } from '../game/challenge'
import { BOSSES } from '../game/boss'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS } from '../game/levels'
import { World, type EnemyKind } from '../game/sim'
import { BOSS_TIPS, MECH_TIPS } from '../game/tips'
import type { LevelDef } from '../game/types'
import { poolOrder } from '../lib/poolOrder'

const args = process.argv.slice(2)
const write = args.includes('--yaz')
const proofFile = args.find((a) => a.startsWith('--kanit='))?.slice('--kanit='.length)
const only = args.filter((a) => !a.startsWith('--'))

/** newest first: the pool order puts late cities last, books before them, Türkiye at the start */
export function newestFirst(): LevelDef[] {
  return [...poolOrder(ALL_LEVELS)].reverse()
}

export interface Card {
  id: string
  name: string
  book: string
  difficulty: string
  cols: number
  flags: number
  gap: number
  calm: number
  enemies: number
  enemyKinds: number
  arrows: number
  timing: number
  kinds: number
  tiles: number
  signs: number
  people: number
  moves: number
  solver: number
  boss: number
  twin: string
  marks: string[]
}

const bookOf = (id: string) => (LEVELS.some((l) => l.id === id) ? 'Türkiye' : ['Avrupa', 'Amerika', 'Asya'][WORLD_BOOKS.findIndex((b) => b.levels.some((l) => l.id === id))])

export function cardOf(l: LevelDef, twin: string): Card {
  const w = new World(l)
  const all = l.map.join('')
  const door = w.warp ? w.warp.x / 16 : Infinity
  const cps = w.checkpoints.map((c) => c.x / 16).sort((a, b) => a - b)
  const legs = w.warp && w.arrival ? [[w.start.x / 16, ...cps.filter((x) => x < door), door], [w.arrival.x / 16, ...cps.filter((x) => x > w.arrival!.x / 16), w.exit.x / 16]] : [[w.start.x / 16, ...cps, w.exit.x / 16]]
  const gap = Math.max(...legs.flatMap((m) => m.slice(1).map((x, i) => x - m[i])))
  const c = challengeOf(l.map)
  const count = (s: string) => [...all].filter((x) => s.includes(x)).length
  const card: Card = {
    id: l.id, name: l.name, book: bookOf(l.id), difficulty: l.difficulty, cols: l.map[0].length, flags: cps.length, gap: Math.round(gap), calm: c.calm,
    enemies: w.enemies.length, enemyKinds: new Set(w.enemies.map((e) => e.kind)).size, arrows: w.turrets.length, timing: c.timing, kinds: c.kinds,
    tiles: new Set(all).size, signs: count('?'), people: count('n'), moves: new Set(BOSSES[l.id as keyof typeof BOSSES]?.moves ?? []).size,
    solver: SOLVER_TIME[l.id as keyof typeof SOLVER_TIME] ?? 0, boss: BOSS_TIME[l.id as keyof typeof BOSS_TIME] ?? 0, twin, marks: [],
  }
  if (card.gap > 75) card.marks.push('bayrak')
  if (card.calm > 40) card.marks.push('düz yol')
  if (!card.enemies && !card.arrows) card.marks.push('düşmansız')
  if (card.boss > 45) card.marks.push('uzun boss')
  if (card.moves < 2) card.marks.push('tek hamle')
  if (card.people < 3) card.marks.push('az kişi')
  return card
}

const cities = newestFirst().filter((l) => !only.length || only.includes(l.id))
const twins = new Map<string, string>()
for (const m of similar(cities, ALL_LEVELS, 8)) {
  const old = twins.get(m.a)
  if (!old || Number(old.split(' ')[1]) < m.structure) twins.set(m.a, `${m.b} ${m.structure}`)
}
const cards = cities.map((l) => cardOf(l, twins.get(l.id) ?? '-'))
const row = (c: Card) => [c.id, c.name, c.book, c.difficulty, c.cols, `${c.flags}/${c.gap}`, c.calm, `${c.enemies}(${c.enemyKinds})+${c.arrows}`, `${c.timing}/${c.kinds}`, c.tiles, `${c.signs}+${c.people}`, c.moves, c.solver, c.boss, c.twin, c.marks.join(', ') || '-']
const head = ['id', 'şehir', 'defter', 'zorluk', 'sütun', 'bayrak/ara', 'düz', 'düşman(tür)+ok', 'zaman/tür', 'karo', 'tabela+kişi', 'hamle', 'çözücü', 'boss sn', 'ikiz', 'işaret']
/**
 * The four lists of docs/progress.md. Each table stands between two markers and is keyed by the id in backticks: the name and
 * the measured column are rewritten, what a person wrote (score, proof, note) stays with its row.
 */
function writeTables(list: Card[]) {
  const file = 'docs/progress.md'
  let text = readFileSync(file, 'utf8')
  const proofs = new Map(proofFile ? readFileSync(proofFile, 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t') as [string, string]) : [])
  const fill = (key: string, title: string, rows: { id: string; name: string; size: string }[]) => {
    const [from, to] = [`<!-- ${key}:basla -->`, `<!-- ${key}:bitti -->`]
    const [before, rest] = text.split(from)
    const [old, after] = rest.split(to)
    const kept = new Map<string, string[]>()
    for (const line of old.split('\n')) {
      const cells = line.split('|').map((c) => c.trim())
      const id = /`([^`]+)`/.exec(cells[2] ?? '')?.[1]
      if (id) kept.set(id, cells.slice(3, 6))
    }
    const body = rows.map((r, i) => {
      const [score = '-', proof = '-', note = '-'] = kept.get(r.id) ?? []
      return `| ${i + 1} | ${r.name} \`${r.id}\` | ${score} | ${proofs.get(r.id) ?? proof} | ${note} | ${r.size} |`
    })
    text = `${before}${from}\n| # | ${title} | Puan | Kanıt | Zayıf yan ve yapılan | Ölçü |\n|---|---|---|---|---|---|\n${body.join('\n')}\n${to}${after}`
  }
  fill('sehirler', 'Şehir', list.map((c) => ({
    id: c.id, name: `${c.name} (${c.book}, ${c.difficulty})`,
    size: `${c.cols} sütun · bayrak ${c.flags} (en uzun ara ${c.gap}) · düz ${c.calm} · düşman ${c.enemies}, ok ${c.arrows} · zamanlama ${c.timing}/${c.kinds} tür · çözücü ${c.solver} sn · boss ${c.boss} sn${c.marks.length ? ` · **${c.marks.join(', ')}**` : ''}`,
  })))
  const maps = ALL_LEVELS.map((l) => l.map.join(''))
  fill('mekanikler', 'Mekanik', MECH_TIPS.map((m) => ({ id: m.id, name: m.title, size: `karo ${[...m.chars].join(' ')} · ${maps.filter((x) => [...m.chars].some((c) => x.includes(c))).length} şehirde` })))
  const worlds = ALL_LEVELS.map((l) => new World(l))
  const foe = (id: string, name: string, n: (w: World) => number) => ({ id, name, size: `${worlds.filter((w) => n(w)).length} şehirde, ${worlds.reduce((a, w) => a + n(w), 0)} tane` })
  const moves = ALL_LEVELS.map((l) => BOSSES[l.id as keyof typeof BOSSES]?.moves ?? [])
  fill('dusmanlar', 'Düşman, tuzak, boss hamlesi', [
    ...(Object.entries(FOES) as [EnemyKind, string][]).map(([kind, name]) => foe(kind, name, (w) => w.enemies.filter((e) => e.kind === kind).length)),
    foe('ok', 'Ok tuzağı', (w) => w.turrets.length),
    ...Object.entries(BOSS_TIPS).map(([id, t]) => ({ id: `boss:${id}`, name: `Boss: ${t.title}`, size: `${moves.filter((m) => m.includes(id as (typeof m)[number])).length} boss` })),
  ])
  // ekranlar menü denetiminin listesinden okunur: orada olmayan ekran denetlenmiyor demektir
  const menus = readFileSync('scripts/audit-menus.cjs', 'utf8')
  const screens = [...menus.slice(menus.indexOf('const SCREENS = {'), menus.indexOf('\n}\n', menus.indexOf('const SCREENS = {'))).matchAll(/^ {2}'?([\w-]+)'?: \[/gm)].map((m) => m[1])
  fill('ekranlar', 'Ekran', screens.map((id) => ({ id, name: id.replaceAll('-', ' '), size: '-' })))
  writeFileSync(file, text)
  console.log(`${file}: ${list.length} şehir, ${MECH_TIPS.length} mekanik, ${screens.length} ekran`)
}

const FOES: Record<EnemyKind, string> = {
  ground: 'Yürüyen', fly: 'Uçan', hopper: 'Zıplayan', charger: 'Toslayan', bat: 'Yarasa', spiky: 'Dikenli', magpie: 'Saksağan', shark: 'Köpekbalığı',
  piranha: 'Piranha', aunt: 'Havuz teyzesi',
}

if (write) {
  writeTables(cards)
} else {
  console.log(head.join('\t'))
  for (const c of cards) console.log(row(c).join('\t'))
}
