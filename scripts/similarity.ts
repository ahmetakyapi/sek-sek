/**
 * Layout similarity: finds stretches of a city's map that repeat another city's geometry (18 Dec 2026: a city agent copied
 * Kathmandu's blocks into Dubrovnik's square road; nothing caught it). Runs in about a second; `city-quick.ts` runs it as
 * the "benzerlik" step.
 *
 *   npx tsx scripts/similarity.ts dubrovnik petra        (no id: every city against every other, slow-ish summary)
 *   npx tsx scripts/similarity.ts --esik 8 dubrovnik     (report stretches with 8+ structure changes; default 10)
 *
 * Method: each map column becomes a signature of its structure only (ground, one-way, spikes, water, crumbling stone,
 * moving platforms, ropes, arrows and every mechanic tile keep their class; items, people, signs, flags, decoration and enemies
 * are blanked). Two cities share a stretch when, at one column offset, their signatures are equal column by column (one
 * differing column is tolerated: a moved spike or stone). A stretch is scored by its structure changes: columns that differ
 * from the column before them (plain floor to plain floor does not count). A long water pool or a plain overhang repeats one
 * column and scores about 1; a copied part with chimneys, arrows and spikes scores one point per wall edge.
 *
 * Severity, decided on the 136 verified cities (tools report, 18 Dec 2026: the highest pair is Şırnak/Hakkari with 15, a
 * 90-column stretch; a pasted 160-column Kathmandu part scores 47, a 60-column one 12-19): 10-19 = UYARI (look at it: a shared
 * idiom is fine, a pasted block is not), 20+ = FAIL (a copied part; rule 11: the same layout never appears in two cities).
 * A city is not compared with itself: repeating an idea inside a city (teach, then test) is design.
 */
import { pathToFileURL } from 'node:url'
import { ALL_LEVELS } from '../game/levels'
import type { LevelDef } from '../game/types'

const KEEP = new Map<string, string>()
for (const c of '#Ii') KEEP.set(c, '#')
for (const c of '^v') KEEP.set(c, '^')
for (const c of '~WAZ') KEEP.set(c, '~')
for (const c of 'MN|:') KEEP.set(c, 'M')
for (const c of 'LRöÖ`ü') KEEP.set(c, 'L')
for (const c of '<>') KEEP.set(c, '>')
/** structural tiles that keep their own character */
const OWN = '=XSOBHJY[]_KD%*{}()-/,çşığÇİ0123456789pâûÛ'
export function norm(ch: string): string {
  return KEEP.get(ch) ?? (OWN.includes(ch) ? ch : ' ')
}

/** column signatures of a map (structure only) */
export function columns(map: string[]): string[] {
  const W = Math.max(...map.map((r) => r.length))
  const out: string[] = []
  for (let x = 0; x < W; x++) out.push(map.map((r) => norm(r[x] ?? ' ')).join(''))
  return out
}

/** a column every city has: empty air over a plain floor, or a solid wall from some row down to the bottom */
export function plain(sig: string): boolean {
  const t = sig.replace(/#+$/, '')
  return /^ *$/.test(t) || /^#*$/.test(sig.replace(/^ +/, ''))
}

export interface Match {
  a: string
  ax: number
  b: string
  bx: number
  /** columns spanned (a side) */
  span: number
  /** structure changes inside the span (see `similar`) */
  structure: number
}

/** stretches where a's columns equal b's at one offset (one mismatching column tolerated), with >= min structure columns */
export function shared(
  a: { id: string; cols: string[] },
  b: { id: string; cols: string[] },
  min: number,
  counts: (cols: string[], x: number) => boolean = (cols, x) => !plain(cols[x]),
): Match[] {
  const index = new Map<string, number[]>()
  b.cols.forEach((s, x) => {
    if (plain(s)) return
    const list = index.get(s)
    if (list) list.push(x)
    else index.set(s, [x])
  })
  const seen = new Set<string>()
  const out: Match[] = []
  a.cols.forEach((s, ax) => {
    if (plain(s)) return
    for (const bx of index.get(s) ?? []) {
      const off = bx - ax
      const key = `${off}:${ax}`
      if (seen.has(key)) continue
      // walk back to the start of the stretch, then forward to its end
      let x0 = ax
      let miss = 0
      while (x0 > 0 && x0 + off > 0) {
        if (a.cols[x0 - 1] === b.cols[x0 - 1 + off]) x0--
        else if (miss < 1 && x0 > 1 && x0 + off > 1 && a.cols[x0 - 2] === b.cols[x0 - 2 + off]) {
          x0 -= 2
          miss++
        } else break
      }
      let x1 = x0
      let structure = 0
      miss = 0
      for (let x = x0; x < a.cols.length && x + off < b.cols.length; x++) {
        if (a.cols[x] === b.cols[x + off]) {
          seen.add(`${off}:${x}`)
          if (counts(a.cols, x)) structure++
          x1 = x
        } else if (miss < 1 && a.cols[x + 1] === b.cols[x + 1 + off]) miss++
        else break
      }
      if (structure >= min) out.push({ a: a.id, ax: x0, b: b.id, bx: x0 + off, span: x1 - x0 + 1, structure })
    }
  })
  return out
}

/** structure columns at which a shared stretch is an error rather than a warning */
export const FAIL_AT = 20

/** a signature is distinctive when at most this many cities contain it: long water pools, plain overhangs and other idioms
 * appear in dozens of cities and never make two maps look copied */
export function similar(targets: LevelDef[], all: LevelDef[], min = 10): Match[] {
  const cols = new Map(all.map((l) => [l.id, columns(l.map)]))
  // a column counts when the structure changes there: a long water pool or a plain overhang repeats one column and scores ~1
  const turn = (c: string[], x: number) => x > 0 && c[x] !== c[x - 1] && !(plain(c[x]) && plain(c[x - 1]))
  const out: Match[] = []
  const done = new Set<string>()
  for (const t of targets)
    for (const o of all) {
      if (o.id === t.id || done.has(`${o.id}|${t.id}`)) continue
      done.add(`${t.id}|${o.id}`)
      // a near-periodic stretch matches at several offsets: keep the best one per overlapping range
      const found = shared({ id: t.id, cols: cols.get(t.id)! }, { id: o.id, cols: cols.get(o.id)! }, min, turn).sort((x, y) => y.structure - x.structure)
      const kept: Match[] = []
      for (const m of found) if (!kept.some((k) => m.ax < k.ax + k.span && k.ax < m.ax + m.span)) kept.push(m)
      out.push(...kept)
    }
  return out.sort((x, y) => y.structure - x.structure)
}

function main() {
  const args = process.argv.slice(2)
  const at = args.indexOf('--esik')
  const min = at >= 0 ? Number(args[at + 1]) : 10
  const want = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--esik')
  for (const id of want) if (!ALL_LEVELS.some((l) => l.id === id)) console.log(`FAIL ${id}: şehir yok`)
  const targets = want.length ? ALL_LEVELS.filter((l) => want.includes(l.id)) : ALL_LEVELS
  const found = similar(targets, ALL_LEVELS, min)
  let fails = 0
  for (const t of targets) {
    const mine = found.filter((m) => m.a === t.id || m.b === t.id)
    const bad = mine.filter((m) => m.structure >= FAIL_AT)
    fails += bad.length
    if (!mine.length) {
      if (want.length) console.log(`OK   ${t.id.padEnd(12)} başka şehirle ortak yerleşim yok (eşik ${min} yapı değişimi)`)
      continue
    }
    console.log(`${bad.length ? 'FAIL' : 'OK  '} ${t.id.padEnd(12)} ${mine.length} ortak parça (${bad.length} kopya, ${FAIL_AT}+ yapı değişimi)`)
    for (const m of mine.slice(0, 8)) {
      const [me, mx, other, ox] = m.a === t.id ? [m.a, m.ax, m.b, m.bx] : [m.b, m.bx, m.a, m.ax]
      console.log(`  ${m.structure >= FAIL_AT ? 'kopya' : 'uyarı'} ${me} ${mx}-${mx + m.span - 1} = ${other} ${ox}-${ox + m.span - 1} (${m.structure} yapı değişimi)`)
    }
  }
  if (fails) console.log(`\nKopya parça: harita başka bir şehrin dizilimini tekrar ediyor (CLAUDE.md 11. madde). Parçayı o şehrin fikrinden değil kendi yerinden yeniden kur.`)
  process.exit(fails ? 1 : 0)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main()
