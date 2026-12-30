/**
 * Design lint: static map checks that used to be found by trial and error, after a slow solver run (18 Dec 2026 city wave).
 * Runs in milliseconds, before the solver. `city-quick.ts` runs it as the "tasarım" step.
 *
 *   npx tsx scripts/design-lint.ts kathmandu petra      (no id: every city)
 *   npx tsx scripts/design-lint.ts --uyari petra         (also print warnings when there is no error)
 *
 * HATA (exit 1) — the same invariants `tests/sim.test.ts` and `audit-clearance` hold, reported with the fix:
 *   bayrak-havada   flag (F) with nothing to stand on below
 *   kisi-havada     person (n) with nothing but air below (standing on water in a boat is fine)
 *   bayrak-duvarda  flag with a solid tile on both sides (a pocket cut into a wall or a chimney wall)
 *   bayrak-tavan    solid tile right above a flag (no head room: the respawned body is 2 tiles tall)
 *   bayrak-aralik   flags more than 75 tiles apart (start, gate and arrival count)
 *   ok-hatti        an arrow trap's line reaches a flag, sign, person or the start
 *   ok-karsilikli   two arrow traps face each other on one row with an open line between them
 *   catlak-diken    crumbling stone (X) right above a spike: the gap reads as a 1-tile corridor (build the trench 2 deep)
 *   can-sirasi      a clue board without 3-4 bells or without a gate, or bells and gates without a board (game/chimes.ts)
 * UYARI (exit 0) — solver cost and readability, thresholds from the verified cities (max seen per part):
 *   bayrak-yakin    two flags closer than 12 tiles on the same side of the square door (tests/sim.test.ts enforces it in
 *                   every book; `scripts/thin-flags.ts` thins them)
 *   bayrak-baca     flag inside a narrow shaft (walls within 4 tiles on both sides): respawn starts mid-chimney
 *   alcak-cukur     open spike pit 3+ wide in a corridor whose ceiling is at most 3 tiles above the rim: no room for the jump arc
 *   cozucu-*        per part: more than 2 swing ropes, a swing rope and a moving platform (M) in the same part, more than
 *                   4 M, 10 N, 7 hammers or 8 climbing ropes; more than 2 crates in the city. These make the solver's state
 *                   space explode (Copenhagen: key on a crumbling island next to two swings took the solver to 100 s).
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chimeProblem } from '../game/chimes'
import { MARVEL_CHARS, marvelProblem } from '../game/marvels'
import { HARIKA_CHARS, harikaProblem } from '../game/wonders'
import { SPOR_CHARS, sporProblem } from '../game/sports'
import { ALL_LEVELS, chunk } from '../game/levels'
import { EMPTY, ONEWAY, World } from '../game/sim'
import type { LevelDef } from '../game/types'
import { ROOT } from './runner'

export interface Finding {
  level: 'hata' | 'uyari'
  rule: string
  x: number
  y: number
  msg: string
}

/** per part limits: the largest count a verified city has in one part (scratchpad measurement, 18 Dec 2026) */
export const LIMITS = { swing: 2, M: 4, N: 10, Y: 7, rope: 8, crates: 2 }

/** column where each road part starts (+ the square road after the gate); from game/cities/<id>.ts when it exists */
export async function partStartsOf(l: LevelDef): Promise<number[]> {
  const W = l.map[0].length
  let starts = [0, ...(l.parts ?? [])]
  const file = join(ROOT, 'game/cities', `${l.id}.ts`)
  if (existsSync(file)) {
    const { road } = (await import(pathToFileURL(file).href)) as { road: { chunks: string[][] } }
    starts = [0]
    for (const c of road.chunks.slice(0, -1)) starts.push(starts[starts.length - 1] + chunk(c)[0].length)
  }
  const gate = Math.max(...l.map.map((r) => r.indexOf('@')))
  if (gate > 0) starts.push(gate)
  return [...new Set(starts)].filter((x) => x < W).sort((a, b) => a - b)
}

/** objects of one character inside [x0, x1): vertical runs (ropes) or horizontal runs (platforms) count once */
function objects(map: string[], x0: number, x1: number, ch: string, vertical: boolean): number[] {
  const at: number[] = []
  for (let y = 0; y < map.length; y++)
    for (let x = x0; x < x1; x++) {
      if (map[y][x] !== ch) continue
      const prev = vertical ? (y > 0 ? map[y - 1][x] : '') : x > x0 ? map[y][x - 1] : ''
      if (prev !== ch) at.push(x)
    }
  return at
}

export function lint(l: LevelDef, starts: number[] = [0]): Finding[] {
  const out: Finding[] = []
  const w = new World(l)
  const map = l.map
  const ch = (x: number, y: number) => map[y]?.[x] ?? ' '
  const solid = (x: number, y: number) => w.isSolid(x, y)
  const add = (level: Finding['level'], rule: string, x: number, y: number, msg: string) => out.push({ level, rule, x, y, msg })

  // bell puzzles
  const bells = chimeProblem(map)
  if (bells) {
    const y = map.findIndex((r) => /[øßŠ]/.test(r))
    add('hata', 'can-sirasi', map[y].search(/[øßŠ]/), y, bells)
  }

  // spor sınavı: tabelasız parça, eksik ya da kapısız sınav
  const spor = sporProblem(map)
  if (spor) {
    const at = (r: string) => [...r].findIndex((c) => SPOR_CHARS.includes(c))
    const y = map.findIndex((r) => at(r) >= 0)
    add('hata', 'spor-sinavi', at(map[y]), y, spor)
  }
  const harika = harikaProblem(map)
  if (harika) {
    const at = (r: string) => [...r].findIndex((c) => HARIKA_CHARS.includes(c))
    const y = map.findIndex((r) => at(r) >= 0)
    add('hata', 'harika', at(map[y]), y, harika)
  }
  const marvel = marvelProblem(map)
  if (marvel) {
    const at = (r: string) => [...r].findIndex((c) => MARVEL_CHARS.includes(c))
    const y = map.findIndex((r) => at(r) >= 0)
    add('hata', 'marvel', at(map[y]), y, marvel)
  }

  // flags
  for (let y = 0; y < map.length; y++)
    for (let x = 0; x < map[y].length; x++) {
      if (ch(x, y) === 'n' && !solid(x, y + 1) && w.tile(x, y + 1) === EMPTY) add('hata', 'kisi-havada', x, y, 'şehir insanı boşluğun üstünde duruyor: zemini olan bir sütuna al')
      if (ch(x, y) !== 'F') continue
      if (!solid(x, y + 1) && w.tile(x, y + 1) !== ONEWAY) add('hata', 'bayrak-havada', x, y, 'bayrağın altında basılacak zemin yok: bir satır aşağı al ya da altına zemin koy')
      if (solid(x - 1, y) && solid(x + 1, y)) add('hata', 'bayrak-duvarda', x, y, 'bayrak iki yanı katı bir oyukta (duvarın içi): bayrağı duvarın dışına, açık zemine al')
      else if (solid(x, y - 1)) add('hata', 'bayrak-tavan', x, y, 'bayrağın hemen üstü katı: doğan gövde 2 karo, tavanı bir satır yükselt ya da bayrağı kaydır')
      else {
        const near = (dir: number) => [1, 2, 3, 4].some((d) => solid(x + dir * d, y) && solid(x + dir * d, y - 1) && solid(x + dir * d, y - 2))
        if (near(-1) && near(1)) add('uyari', 'bayrak-baca', x, y, 'bayrak dar bir bacanın içinde: doğan oyuncu bacanın ortasında başlar, bayrağı bacanın girişinden önceye al')
      }
    }
  const cps = w.checkpoints.map((c) => c.x / 16)
  if (w.warp && w.arrival) {
    const door = w.warp.x / 16
    const land = w.arrival.x / 16
    const legs = [
      [w.start.x / 16, ...cps.filter((x) => x < door), door],
      [land, ...cps.filter((x) => x > land), w.exit.x / 16],
    ]
    for (const marks of legs)
      for (let i = 1; i < marks.length; i++)
        if (marks[i] - marks[i - 1] > 75) add('hata', 'bayrak-aralik', Math.round(marks[i - 1]), 0, `${Math.round(marks[i - 1])}→${Math.round(marks[i])}: bayraklar arası ${Math.round(marks[i] - marks[i - 1])} karo (en çok 75)`)
  }
  // meydan kapısının iki yanı ayrı yoldur (kapıdan hemen önceki bayrak ile varış bayrağı kasıtlı); tests/sim.test.ts aynısını bekler
  const door = w.warp ? w.warp.x / 16 : Infinity
  for (let i = 1; i < cps.length; i++)
    if (cps[i] - cps[i - 1] < 12 && (cps[i - 1] > door || cps[i] < door)) add('uyari', 'bayrak-yakin', cps[i], 0, `${cps[i - 1]} ve ${cps[i]}: iki bayrak ${cps[i] - cps[i - 1]} karo arayla (en az 12)`)

  // arrow traps
  for (const t of w.turrets) {
    let x = t.tx + t.dir
    for (; x >= 0 && x < w.cols && !solid(x, t.ty); x += t.dir)
      if ('?nPF&'.includes(ch(x, t.ty))) add('hata', 'ok-hatti', t.tx, t.ty, `ok ${x},${t.ty} üstündeki '${ch(x, t.ty)}' karosuna dek uçar: araya oku durduran bir taş koy ya da onu kaydır`)
    // the arrow stops at the first solid tile; a trap is solid too, so the facing trap is the tile it stops at
    // (any two traps with an open line between them on one row, whichever way they point: rule of 18 Dec 2026)
    let r = t.tx + 1
    while (r < w.cols && !solid(r, t.ty)) r++
    if (w.turrets.some((o) => o.ty === t.ty && o.tx === r))
      add('hata', 'ok-karsilikli', t.tx, t.ty, `${t.tx} ile ${r} aynı satırda araları açık: birini iki satır kaydır`)
  }

  // a wooden lid (`=`) across the mouth of a climbed shaft: it lets you through from below but reads as a ceiling (user, 22 Dec 2026)
  for (let y = 1; y < map.length - 1; y++)
    for (let x = 1; x < map[y].length; x++) {
      if (ch(x, y) !== '=' || ch(x - 1, y) === '=') continue
      let r = x
      while (ch(r, y) === '=') r++
      if (r - x > 4 || !solid(x - 1, y) || !solid(r, y)) continue
      let deep = 0
      const shaft = (ty: number) => {
        if (ty >= map.length || !solid(x - 1, ty) || !solid(r, ty)) return false
        for (let cx = x; cx < r; cx++) if (solid(cx, ty) || ch(cx, ty) === '=') return false
        return true
      }
      while (shaft(y + 1 + deep)) deep++
      if (deep >= 3) add('hata', 'baca-kapak', x, y, `${deep} karo derin bacanın ağzı ${r - x} karoluk tahtayla kapalı: alttan geçilir ama yol kapalı görünür; tahtayı kaldır`)
    }

  // spikes
  for (let y = 1; y < map.length; y++) {
    // crumbling stone right on top of a spike run that is open at one end: the spike row reads as a 1-tile walkable corridor
    // (audit-clearance fails it). A closed pocket (crumbling floor over a buried spike pit) is fine.
    for (let x = 0; x < map[y].length; ) {
      if (!(ch(x, y) === '^' && ch(x, y - 1) === 'X')) {
        x++
        continue
      }
      let x1 = x
      while (ch(x1 + 1, y) === '^' && ch(x1 + 1, y - 1) === 'X') x1++
      if (x1 > x && (!solid(x - 1, y) || !solid(x1 + 1, y)))
        add('hata', 'catlak-diken', x, y - 1, `${x}-${x1}: çatlak taşın hemen altı ucu açık diken sırası (1 karoluk koridor): hendeği 2 karo derin kur (çatlak taş, boş satır, en dipte diken)`)
      x = x1 + 1
    }
    for (let x = 0; x < map[y].length; ) {
      if (ch(x, y) !== '^' || solid(x, y - 1)) {
        x++
        continue
      }
      let x1 = x
      while (ch(x1 + 1, y) === '^' && !solid(x1 + 1, y - 1)) x1++
      const width = x1 - x + 1
      // rim: the standing surface just left of the pit. A low corridor has a ceiling over the whole span (both rims and every
      // pit column) within 4 tiles of the standing row; stepping stones over a pit leave open sky between them and do not count.
      let rim = y
      while (rim > 0 && solid(x - 1, rim - 1)) rim--
      const stand = rim - 1
      const room = (cx: number) => {
        let k = 0
        while (k < 6 && stand - k >= 0 && !solid(cx, stand - k)) k++
        return k
      }
      let head = 0
      for (let cx = x - 1; cx <= x1 + 1; cx++) head = Math.max(head, room(cx))
      // only an open pit: anything between the rim and the spikes (crumbling stones, tide, blocks) is a bridge to read
      let open = true
      for (let cx = x; cx <= x1 && open; cx++) for (let cy = rim; cy < y; cy++) if (ch(cx, cy) !== ' ') open = false
      // ters yerçekimi kapısının (`à`) ardı tavandan yürünür: altta uzun diken orada kuraldır (levels.md), çukur atlanmaz
      const flipped = Array.from({ length: 10 }, (_, k) => ch(x - 5 + k, stand)).includes('à')
      if (width >= 3 && stand >= 4 && head <= 3 && open && !flipped && solid(x - 1, y)) add('uyari', 'alcak-cukur', x, y, `${width} karo dikenli çukur ${head} karo yüksek bir koridorda: alçak tavanda zıplama kısalır, çukur en çok 2 karo; tavanı yükselt ya da çukuru daralt`)
      x = x1 + 1
    }
  }

  // solver cost per part
  const W = map[0].length
  const bounds = [...starts, W]
  const gate = Math.max(...map.map((r) => r.indexOf('@')))
  for (let i = 0; i < bounds.length - 1; i++) {
    const [a, b] = [bounds[i], bounds[i + 1]]
    const part = a === gate ? 'meydan yolu' : `${i + 1}. parça`
    const swings = [...objects(map, a, b, 'ö', true), ...objects(map, a, b, 'Ö', true)]
    const M = objects(map, a, b, 'M', false)
    const count = (n: number, max: number, what: string) => {
      if (n > max) add('uyari', 'cozucu-yogun', a, 0, `${part} (${a}-${b - 1}): ${n} ${what} (doğrulanmış şehirlerde parça başına en çok ${max}); çözücü yavaşlar, sadeleştir`)
    }
    count(swings.length, LIMITS.swing, 'sarkaç halat')
    count(M.length, LIMITS.M, 'yatay platform (M)')
    count(objects(map, a, b, 'N', true).length, LIMITS.N, 'dikey platform (N)')
    count(objects(map, a, b, 'Y', true).length, LIMITS.Y, 'tokmak (Y)')
    count(objects(map, a, b, 'L', true).length, LIMITS.rope, 'tırmanma halatı (L)')
    if (swings.length && M.length) add('uyari', 'cozucu-sarkac-M', a, 0, `${part} (${a}-${b - 1}): sarkaç halat ve yatay platform (M) aynı parçada: iki saatli durum çarpılır, çözücü patlar; birini başka parçaya al`)
  }
  const crates = map.reduce((n, r) => n + [...r].filter((c) => c === 'p').length, 0)
  if (crates > LIMITS.crates) add('uyari', 'cozucu-sandik', 0, 0, `${crates} itilen sandık (şehir başına en çok ${LIMITS.crates}): çözücü sandık yerini durum sayar`)
  return out
}

async function main() {
  const args = process.argv.slice(2)
  const want = args.filter((a) => !a.startsWith('--'))
  const showWarn = args.includes('--uyari')
  const list = want.length ? ALL_LEVELS.filter((l) => want.includes(l.id)) : ALL_LEVELS
  for (const id of want) if (!ALL_LEVELS.some((l) => l.id === id)) console.log(`FAIL ${id}: şehir yok`)
  let errors = 0
  for (const l of list) {
    const f = lint(l, await partStartsOf(l))
    const e = f.filter((x) => x.level === 'hata')
    const u = f.filter((x) => x.level === 'uyari')
    errors += e.length
    console.log(`${e.length ? 'FAIL' : 'OK  '} ${l.id.padEnd(12)} ${e.length} hata · ${u.length} uyarı`)
    for (const x of e) console.log(`  hata  ${x.rule.padEnd(15)} ${x.x},${x.y}  ${x.msg}`)
    if (showWarn || want.length) for (const x of u) console.log(`  uyarı ${x.rule.padEnd(15)} ${x.x},${x.y}  ${x.msg}`)
  }
  process.exit(errors ? 1 : 0)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) void main()
