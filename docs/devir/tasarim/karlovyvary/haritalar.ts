// Core drafts of the seven puzzles, painted by coordinates so the numbers in the design file and the maps cannot drift apart.
import { writeFileSync } from 'node:fs'

const DIR = '/tmp/claude-0/s/033278021990/scratchpad/tasarim/karlovyvary'

class Grid {
  g: string[][]
  constructor(public cols: number, rows = 24, ch = ' ') { this.g = Array.from({ length: rows }, () => Array(cols).fill(ch)) }
  fill(x0: number, y0: number, x1: number, y1: number, ch = '#') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.g[y][x] = ch; return this }
  put(x: number, y: number, s: string) { [...s].forEach((c, i) => { this.g[y][x + i] = c }); return this }
  col(x: number, y0: number, y1: number, ch: string) { return this.fill(x, y0, x, y1, ch) }
  rows() { return this.g.map((r) => r.join('')) }
}

/** P1 Mlýnská kolonáda: oculus bubble, chimney into a second bubble, glide to the gallery or on into the skylight */
export function p1() {
  const m = new Grid(58)
  m.fill(0, 20, 57, 23) // street
  m.fill(0, 11, 33, 12) // colonnade roof
  m.fill(18, 11, 20, 12, ' ') // oculus
  m.put(19, 18, 'ē')
  m.fill(0, 0, 0, 10) // left end
  m.fill(30, 0, 30, 8) // tower, left wall (door rows 9-10)
  m.fill(34, 5, 34, 19) // tower, right wall
  m.fill(31, 0, 50, 2) // ceiling over the gap
  m.put(36, 5, 'ē')
  m.put(40, 18, 'ē') // second chance from the street
  m.fill(47, 8, 53, 9) // gallery
  m.fill(54, 0, 57, 5)
  m.fill(54, 8, 57, 19)
  m.put(52, 1, 'C')
  m.put(3, 19, 'P')
  return m.rows()
}

/** P2 Vřídlo: the bubble does not feel steam; first jet only passes by (its pocket holds the stamp), the second must be entered without it */
export function p2() {
  const m = new Grid(37)
  m.fill(0, 20, 6, 23) // ledge
  m.fill(0, 0, 0, 19)
  m.put(7, 19, 'ē')
  m.fill(7, 22, 18, 23, '~')
  m.fill(9, 9, 17, 21, 'V') // the storm
  m.fill(1, 0, 24, 2)
  m.fill(4, 7, 18, 7) // slab with crystal teeth
  m.fill(8, 8, 18, 8, 'v')
  m.fill(13, 4, 15, 8, 'V') // gap in the teeth: the way to the stamp
  m.fill(16, 0, 24, 7)
  m.put(8, 6, '$')
  m.fill(19, 20, 36, 23)
  m.fill(25, 0, 25, 16) // shaft: steam between two falls
  m.col(26, 2, 19, ';')
  m.fill(27, 2, 29, 19, 'V')
  m.col(30, 2, 19, ';')
  m.fill(31, 4, 36, 23)
  m.put(2, 19, 'P')
  return m.rows()
}

/** P3 Diana: the cabin only goes down; the bubble that goes up hangs over its line */
export function p3(bx = 18, by = 14) {
  const m = new Grid(36)
  m.fill(0, 0, 12, 3)
  m.fill(0, 8, 6, 23)
  m.fill(2, 8, 4, 19, ' ') // way back up (chimney)
  m.fill(2, 20, 6, 21, ' ')
  m.fill(0, 22, 35, 23)
  m.fill(13, 0, 24, 9)
  m.fill(28, 3, 35, 9)
  m.fill(34, 10, 35, 21)
  m.col(33, 10, 21, ';') // warm fall: no climbing from the far wall
  m.put(7, 7, 'ÇÇÇ')
  m.put(21, 21, 'İ')
  m.put(bx, by, 'ē')
  m.put(5, 7, 'P')
  return m.rows()
}

/** P2 second version: nine columns of open geyser water before the steam, so a walker cannot reach it */
export function p2b() {
  const m = new Grid(40)
  m.fill(0, 20, 6, 23)
  m.fill(0, 0, 0, 19)
  m.put(7, 19, 'ē')
  m.fill(7, 22, 21, 23, '~')
  m.fill(16, 8, 20, 21, 'V')
  m.fill(1, 0, 27, 2)
  m.fill(4, 6, 21, 6)
  m.fill(8, 7, 21, 7, 'v')
  m.fill(16, 3, 18, 7, 'V')
  m.fill(19, 0, 27, 6)
  m.put(8, 5, '$')
  m.fill(22, 20, 39, 23)
  m.fill(28, 0, 28, 16)
  m.col(29, 2, 19, ';')
  m.fill(30, 2, 32, 19, 'V')
  m.col(33, 2, 19, ';')
  m.fill(34, 4, 39, 23)
  m.put(2, 19, 'P')
  return m.rows()
}

/** P4 Teplá: the wheel in the window turns the basin over; empty it before the flight */
export function p4() {
  const m = new Grid(42)
  m.fill(0, 17, 13, 23)
  m.fill(0, 0, 21, 5)
  m.fill(0, 6, 0, 16)
  m.put(4, 14, 'Ý')
  m.put(8, 16, 'ē')
  m.col(13, 7, 16, ';')
  m.fill(14, 9, 16, 23)
  m.put(16, 6, 'Ý')
  m.fill(17, 11, 34, 19, 'ù')
  m.fill(17, 20, 41, 23)
  m.fill(22, 0, 23, 13) // hanging wall
  m.fill(24, 19, 34, 19, '^')
  m.fill(35, 11, 41, 23)
  m.put(19, 19, 'C')
  m.put(2, 16, 'P')
  return m.rows()
}

/** P5 Pupp: crystal curtains; let the crystal pop the bubble */
export function p5() {
  const m = new Grid(50)
  m.fill(0, 0, 49, 8)
  m.fill(0, 20, 49, 23)
  m.fill(0, 9, 0, 19)
  m.put(6, 19, 'ē')
  m.col(11, 9, 19, 'v') // single: let it burst
  m.put(17, 19, 'ē')
  m.fill(22, 9, 23, 19, 'v') // double: burst, then dash
  m.put(28, 19, 'ē')
  m.fill(27, 4, 29, 8, ' ') // up to the box in the gods
  m.fill(27, 3, 32, 5, ' ')
  m.put(31, 5, 'C')
  m.col(34, 9, 19, 'v')
  m.put(38, 19, 'ē')
  m.fill(42, 9, 43, 19, 'v')
  m.put(2, 19, 'P')
  return m.rows()
}

/** P5 second half: chandelier flue, two crystal rings */
export function p5b() { // rejected idea, kept for the record of trial 2
  const m = new Grid(16)
  m.fill(0, 20, 15, 23)
  m.fill(5, 0, 5, 17)
  m.fill(9, 5, 15, 19)
  m.fill(6, 3, 8, 17, 'V') // steam bath: throws a walker into the crystal
  m.put(7, 19, 'ē')
  m.put(6, 14, 'vvv')
  m.put(7, 11, 'ē')
  m.put(6, 8, 'vvv')
  m.put(2, 19, 'P')
  return m.rows()
}

/** P6 wafer oven: break the lid, stop time while it is open, come back up through it */
export function p6() {
  const m = new Grid(32)
  m.fill(0, 20, 31, 23)
  m.fill(2, 0, 2, 17) // bellows chimney, left wall
  m.col(3, 11, 17, 'û')
  m.col(7, 11, 17, 'Û')
  m.fill(8, 11, 25, 19)
  m.fill(8, 18, 12, 19, ' ') // siphon: a walker gets back, a bubble cannot sink
  m.fill(10, 13, 23, 16, ' ') // cellar
  m.fill(10, 17, 12, 17, ' ')
  m.put(14, 11, 'XXX')
  m.fill(14, 12, 16, 12, ' ')
  m.put(22, 16, 'ē')
  m.put(15, 8, 'ô')
  m.fill(19, 3, 25, 3) // way out, eight rows above the wafer
  m.fill(25, 3, 31, 23)
  m.put(0, 19, 'P')
  return m.rows()
}

/** Square: Moser glassworks, three goblets in one breath */
export function meydan() {
  const m = new Grid(40)
  m.fill(0, 20, 39, 23)
  m.fill(0, 0, 0, 19)
  m.fill(1, 0, 9, 9)
  m.fill(10, 0, 10, 17)
  m.fill(11, 0, 23, 1)
  m.col(11, 2, 15, ';') // cooling water: no climbing
  m.col(23, 2, 15, ';')
  m.fill(11, 16, 23, 17) // hall floor
  m.fill(16, 16, 18, 17, ' ') // the only way up and down
  m.fill(22, 18, 23, 19)
  m.fill(24, 0, 27, 19)
  m.put(21, 19, 'ē')
  m.put(14, 12, 'ß')
  m.put(20, 6, 'ß')
  m.put(19, 18, 'ß')
  m.put(3, 16, 'øøøø')
  m.put(19, 20, 'ŠŠ')
  m.fill(19, 21, 31, 22, ' ')
  m.fill(28, 12, 39, 19, ' ')
  m.fill(28, 0, 39, 11)
  m.fill(28, 20, 31, 20, ' ')
  m.put(31, 21, '#')
  m.put(31, 22, '#')
  m.put(13, 8, '!')
  m.put(2, 19, 'P')
  return m.rows()
}

export const ALL: Record<string, string[]> = { p1: p1(), p2: p2b(), p2eski: p2(), p3: p3(), p4: p4(), p5: p5(), p5b: p5b(), p6: p6(), meydan: meydan() }
export function writeAll() { for (const [k, v] of Object.entries(ALL)) writeFileSync(`${DIR}/${k}.txt`, v.join('\n') + '\n') }
