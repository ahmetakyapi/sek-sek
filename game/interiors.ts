/**
 * Indoor back walls for part of a road (a metro station, a museum hall, a shopping arcade): painted behind the walked ground and the
 * decor, in front of the city view. A whole-level interior is `LevelDef.indoor`; this is for single parts of an outdoor road.
 *
 * Where the wall stands is read from the map, never from column numbers, so a road can still be edited: the room is given by its part,
 * `roofed` rooms cover the columns whose top row is solid, `hall` rooms cover everything between the part's outer full-height walls.
 * `under` rooms cover what lies below the longest roof slab hanging in the part's upper half (its columns, from the slab down).
 * `tide` rooms are cellars below the waterline: the columns of the part's tide water, from its highest row down.
 * `show` rooms run from the part's first outer wall to the end of its last spike pit (a circus tent before an open street).
 * In a hall a hanging shaft (at most `SHAFT_W` columns between two walls for `SHAFT_ROWS` rows) keeps the open sky.
 *
 * Each kind is one repeating panel, painted once into a cached canvas; a frame costs one drawImage per visible panel. Pale and low in
 * contrast on purpose: stones, spikes and people must read in front of it.
 *
 * New room: a painter in `PANEL` (PANEL_W x PANEL_H world px, seamless left to right, the ground line at y = 320) and a line in `ROOMS`.
 */
import { BREATH_L, BREATH_R, DOOR, EMPTY, SOLID, SPIKE_UP, TIDE, type World } from './sim'
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D
type Kind = 'arcade' | 'metro' | 'museum' | 'brickhall' | 'station' | 'vault' | 'minster' | 'attic' | 'path' | 'distillery' | 'castle' | 'falls' | 'nave' | 'temple' | 'dungeon' | 'bazaar' | 'bigtop'

const T = 16
export const PANEL_W = 320
export const PANEL_H = 384
const K = 2
/** a hall's wall goes on above the map's top row, as far as the camera can see */
const OVER = 40 * T
const SHAFT_W = 5
const SHAFT_ROWS = 6

interface Room {
  /** road part (0 = the first), or the square road */
  part: number | 'square'
  kind: Kind
  span: 'roofed' | 'hall' | 'under' | 'tide' | 'show'
  /** a shaft inside this hall is part of the room: no open sky */
  closed?: boolean
  /** the square's hall ends before the boss arena, which stays outdoors */
  arenaOut?: boolean
}

const ROOMS: Partial<Record<CityKey, readonly Room[]>> = {
  bruksel: [{ part: 1, kind: 'arcade', span: 'roofed' }],
  stokholm: [
    { part: 2, kind: 'metro', span: 'roofed' },
    { part: 3, kind: 'museum', span: 'hall' },
    { part: 'square', kind: 'brickhall', span: 'hall' },
  ],
  zurih: [
    { part: 0, kind: 'station', span: 'hall' },
    { part: 1, kind: 'vault', span: 'hall' },
    { part: 'square', kind: 'minster', span: 'hall', arenaOut: true },
  ],
  toronto: [
    { part: 0, kind: 'attic', span: 'roofed' },
    { part: 2, kind: 'path', span: 'roofed' },
    { part: 3, kind: 'distillery', span: 'roofed' },
    { part: 4, kind: 'castle', span: 'roofed' },
    // not a room: the Horseshoe Falls stand behind the whole square
    { part: 'square', kind: 'falls', span: 'hall' },
  ],
  lapaz: [{ part: 1, kind: 'nave', span: 'under' }],
  ulanbator: [{ part: 1, kind: 'temple', span: 'hall', closed: true }],
  manila: [
    { part: 1, kind: 'dungeon', span: 'tide' },
    { part: 2, kind: 'bazaar', span: 'roofed' },
  ],
  siemreap: [{ part: 5, kind: 'bigtop', span: 'show' }],
}

/** one stretch of wall: columns a..b, from row `top` down (-1: on above the map); `ends`: a pillar closes the left / right end */
export interface WallRun {
  a: number
  b: number
  top: number
  kind: Kind
  ends: readonly [boolean, boolean]
}

const wallish = (t: number) => t === SOLID || t === BREATH_L || t === BREATH_R

/** last row of the hanging shaft this column belongs to; -1: not in a shaft */
function shaftFoot(w: World, tx: number): number {
  if (w.raw(tx, 0) !== EMPTY) return -1
  let rows = 0
  let foot = -1
  for (let ty = 0; ty < w.rows; ty++) {
    const t = w.raw(tx, ty)
    let inside = t === BREATH_L || t === BREATH_R
    if (!inside && !wallish(t)) {
      let l = tx
      let r = tx
      while (tx - l <= SHAFT_W && !wallish(w.raw(l, ty)) && l > 0) l--
      while (r - tx <= SHAFT_W && !wallish(w.raw(r, ty)) && r < w.cols - 1) r++
      inside = r - l - 1 <= SHAFT_W && wallish(w.raw(l, ty)) && wallish(w.raw(r, ty))
    }
    if (inside) {
      rows++
      foot = ty
    }
  }
  return rows >= SHAFT_ROWS ? foot : -1
}

/** a hall's outer wall: reaches the map's top, is a full-height door, or hangs free for `SHAFT_ROWS` rows and more */
function hallEdge(w: World, tx: number): boolean {
  if (w.raw(tx, 0) === SOLID || w.raw(tx, 0) === DOOR) return true
  let run = 0
  for (let ty = 0; ty < w.rows; ty++) {
    if (w.raw(tx, ty) === SOLID) run++
    else if (run) return run > SHAFT_ROWS
  }
  return false
}

/** the longest horizontal slab in the upper half of columns from..to; null when it is shorter than a room */
function roofSlab(w: World, from: number, to: number): { a: number; b: number; top: number } | null {
  let best: { a: number; b: number; top: number } | null = null
  for (let ty = 0; ty < w.rows >> 1; ty++)
    for (let tx = from; tx <= to; tx++) {
      if (w.raw(tx, ty) !== SOLID) continue
      const a = tx
      while (tx < to && w.raw(tx + 1, ty) === SOLID) tx++
      if (tx - a >= 12 && (!best || tx - a >= best.b - best.a)) best = { a, b: tx, top: ty + 1 }
    }
  return best
}

/** the cellar under the tide's highest row, from its first column to its last */
function tideCellar(w: World, from: number, to: number): { a: number; b: number; top: number } | null {
  let [a, b, top] = [-1, -1, w.rows]
  for (let tx = from; tx <= to; tx++)
    for (let ty = 0; ty < w.rows; ty++) {
      if (w.raw(tx, ty) !== TIDE) continue
      if (a < 0) a = tx
      b = tx
      top = Math.min(top, ty)
      break
    }
  return a < 0 ? null : { a, b, top }
}

/** the wall runs of a level, left to right */
export function wallRuns(w: World, city: CityKey): WallRun[] {
  const out: WallRun[] = []
  const starts = [0, ...(w.level.parts ?? [])]
  const square = w.arrival ? Math.floor(w.arrival.x / T) : w.cols
  for (const room of ROOMS[city] ?? []) {
    let from = room.part === 'square' ? Math.max(0, square - 8) : starts[room.part]
    let to = room.part === 'square' ? w.cols - 1 : Math.min(starts[room.part + 1] ?? square, square) - 1
    if (from === undefined || from >= w.cols) continue
    const top = (tx: number) => w.raw(tx, 0)
    if (room.span === 'roofed') {
      // the roof may begin or end a little outside the part's own columns
      const next = (d: number) => (ROOMS[city] ?? []).some((q) => q.span === 'roofed' && q.part === (room.part as number) + d)
      if (!next(-1)) for (let k = 0; k < 8 && from > 0 && top(from) === SOLID && top(from - 1) === SOLID; k++) from--
      if (!next(1)) for (let k = 0; k < 8 && to < w.cols - 1 && top(to) === SOLID && top(to + 1) === SOLID; k++) to++
      for (let tx = from; tx <= to; tx++) {
        if (top(tx) !== SOLID) continue
        const a = tx
        while (tx < to && top(tx + 1) === SOLID) tx++
        if (tx - a >= 8) out.push({ a, b: tx, top: 0, kind: room.kind, ends: [true, true] })
      }
      continue
    }
    if (room.span === 'under' || room.span === 'tide') {
      const slab = room.span === 'tide' ? tideCellar(w, from, to) : roofSlab(w, from, to)
      if (slab) out.push({ ...slab, kind: room.kind, ends: [true, true] })
      continue
    }
    while (from < to && !hallEdge(w, from)) from++
    if (room.span === 'show') {
      const pit = (tx: number) => Array.from({ length: w.rows }, (_, ty) => w.raw(tx, ty)).includes(SPIKE_UP)
      while (to > from && !pit(to)) to--
      if (to - from >= 8) out.push({ a: from, b: to, top: -1, kind: room.kind, ends: [true, true] })
      continue
    }
    if (room.arenaOut && w.boss) to = Math.min(to, Math.floor(w.boss.min / T) - 4)
    else while (to > from && !hallEdge(w, to)) to--
    if (to - from < 8) continue
    const feet: number[] = []
    for (let tx = from; tx <= to; tx++) feet.push(room.closed ? -1 : shaftFoot(w, tx))
    for (let tx = from; tx <= to; tx++) {
      const a = tx
      const foot = feet[tx - from]
      while (tx < to && feet[tx + 1 - from] === foot) tx++
      out.push({ a, b: tx, top: foot < 0 ? -1 : foot + 1, kind: room.kind, ends: [foot < 0, foot < 0] })
    }
  }
  return out
}

// ------------------------------------------------------------------------------------------------------------- painters

const rect = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
const area = (c: Ctx, p: readonly number[], col: string) => {
  c.beginPath()
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  c.closePath()
  c.fillStyle = col
  c.fill()
}
/** window or doorway with a round head: x..x+w, springing line at y, foot at y + h */
const portal = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.beginPath()
  c.arc(x + w / 2, y, w / 2, Math.PI, 0)
  c.lineTo(x + w, y + h)
  c.lineTo(x, y + h)
  c.closePath()
  c.fillStyle = col
  c.fill()
}
const line = (c: Ctx, p: readonly number[], w: number, col: string) => {
  c.beginPath()
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  c.lineWidth = w
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.strokeStyle = col
  c.stroke()
}
/** soft pool of light: three flat rings */
const pool = (c: Ctx, x: number, y: number, rx: number, ry: number, rgb: string, a: number) => {
  for (const k of [1, 0.68, 0.38]) {
    c.beginPath()
    c.ellipse(x, y, rx * k, ry * k, 0, 0, Math.PI * 2)
    c.fillStyle = `rgba(${rgb},${a})`
    c.fill()
  }
}
/** position-derived 0..1 */
const dice = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return v - Math.floor(v)
}

const PANEL: Record<Kind, (c: Ctx) => void> = {
  // Royal Galleries: glass barrel vault on pale iron ribs, an upper floor of tall windows, shopfronts glowing below between pilasters
  arcade: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c4b09e')
    rect(c, 0, 0, PANEL_W, 128, '#a9bcc6')
    for (let y = 8; y < 128; y += 15) rect(c, 0, y, PANEL_W, 0.8, 'rgba(236,244,244,0.4)')
    for (let x = 0; x <= PANEL_W; x += 16) line(c, [x, 128, x, 0], x % 80 ? 0.7 : 2.2, x % 80 ? 'rgba(236,244,244,0.4)' : '#8d9ca6')
    pool(c, 160, 40, 150, 60, '255,244,214', 0.06)
    rect(c, 0, 124, PANEL_W, 8, '#d3c1ae')
    rect(c, 0, 124, PANEL_W, 1.4, '#e6d8c6')
    rect(c, 0, 131, PANEL_W, 2, '#a4907f')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      for (const wx of [18, 44]) {
        portal(c, x + wx, 152, 18, 40, '#b39e8c')
        portal(c, x + wx + 2, 153, 14, 38, '#93a0a6')
        rect(c, x + wx + 8.4, 146, 1.2, 45, '#c4b09e')
        rect(c, x + wx + 2, 170, 14, 1.2, '#c4b09e')
      }
      rect(c, x, 204, 80, 7, '#d3c1ae')
      rect(c, x, 210, 80, 1.6, '#a4907f')
      // shopfront: dark-stained frame, warm glass, shelves of boxes only hinted at
      portal(c, x + 14, 238, 52, 84, '#94796a')
      portal(c, x + 17, 239, 46, 62, '#dcc294')
      pool(c, x + 40, 256, 20, 22, '255,236,184', 0.12)
      for (const y of [262, 282]) rect(c, x + 17, y, 46, 1.4, '#ae9070')
      for (let k = 0; k < 6; k++) {
        const h = 5 + dice(i, k) * 6
        rect(c, x + 20 + k * 7, 262 - h, 5, h, ['#b39478', '#a88f84', '#bca47c'][k % 3])
        rect(c, x + 20 + k * 7, 282 - h * 0.8, 5, h * 0.8, ['#a88f84', '#bca47c', '#b39478'][k % 3])
      }
      rect(c, x + 39.2, 216, 1.6, 84, '#94796a')
      line(c, [x + 40, 132, x + 40, 214], 0.7, '#8b7c70')
      pool(c, x + 40, 218, 12, 12, '255,240,196', 0.16)
      c.beginPath()
      c.arc(x + 40, 218, 4, 0, Math.PI * 2)
      c.fillStyle = '#efdfb6'
      c.fill()
    }
    // pilasters over the string courses; the first one is cut by the seam and closes on the far side
    for (const x of [0, 80, 160, 240, PANEL_W]) {
      rect(c, x - 6, 133, 12, 190, '#cfbcaa')
      rect(c, x - 6, 133, 2, 190, '#e2d4c4')
      rect(c, x + 4, 133, 2, 190, '#a99684')
    }
    rect(c, 0, 316, PANEL_W, 70, '#9c8878')
  },
  // T-Centralen, Blue Line: hewn rock washed in white, big navy leaves climbing it, a lamp strip under the roof
  metro: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a3b1c8')
    for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) {
      // blunt chisel faces; the last column repeats the first one's seed so the panel closes
      const x = i * 40 + (j % 2) * 20
      const y = j * 44
      const d = dice(i, j) * 9
      const face = [x + 3, y + 5, x + 21 + d, y - 1, x + 39, y + 8, x + 35, y + 38, x + 15 - d * 0.4, y + 44, x + 1, y + 33]
      for (const o of [0, -PANEL_W]) area(c, face.map((v, q) => (q % 2 ? v : v + o)), dice(j, i) < 0.5 ? '#abb9ce' : '#9ba9c1')
    }
    const VINE = 'rgba(74,102,158,0.5)'
    const leaf = (x: number, y: number, a: number, s: number) => {
      for (const o of [0, PANEL_W, -PANEL_W]) {
        c.save()
        c.translate(x + o, y)
        c.rotate(a)
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(s * 0.5, -s * 0.46, s, 0)
        c.quadraticCurveTo(s * 0.5, s * 0.46, 0, 0)
        c.fillStyle = VINE
        c.fill()
        c.restore()
      }
    }
    for (let i = 0; i < 4; i++) {
      const x0 = i * 80 + 30
      const p: number[] = []
      for (let k = 0; k <= 32; k++) p.push(x0 + Math.sin(k * 0.55 + i * 1.7) * 9, 322 - k * 10)
      line(c, p, 1.8, VINE)
      for (let k = 1; k < 32; k += 2) leaf(p[k * 2], p[k * 2 + 1], (k % 4 === 1 ? -0.45 : Math.PI + 0.45), 15 + dice(i, k) * 6)
    }
    rect(c, 0, 226, PANEL_W, 2, '#7f8fac')
    for (let x = 12; x < PANEL_W; x += 80) {
      pool(c, x + 24, 236, 44, 18, '250,246,226', 0.09)
      rect(c, x, 227, 48, 3, '#e9e8d8')
    }
    // platform edge line and dado
    rect(c, 0, 308, PANEL_W, 78, '#8393b0')
    rect(c, 0, 307, PANEL_W, 1.6, '#c2cde0')
  },
  // Vasa museum: a dim, tall timber hall: board wall, roof trusses, a gallery rail, three spotlights crossing the dusk
  museum: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#776b69')
    for (let x = 0; x < PANEL_W; x += 16) {
      if (x % 32) rect(c, x, 0, 16, PANEL_H, '#7c706d')
      rect(c, x, 0, 0.8, PANEL_H, '#685c5c')
    }
    for (let x = 0; x < PANEL_W; x += 80) {
      rect(c, x + 34, 0, 9, PANEL_H, '#897b74')
      rect(c, x + 34, 0, 1.8, PANEL_H, '#a08f82')
      rect(c, x + 41.6, 0, 1.4, PANEL_H, '#635656')
      line(c, [x + 38, 62, x + 8, 22], 4, '#82756f')
      line(c, [x + 38, 62, x + 68, 22], 4, '#82756f')
    }
    rect(c, 0, 14, PANEL_W, 9, '#897b74')
    rect(c, 0, 14, PANEL_W, 1.6, '#a08f82')
    // gallery with a rail
    rect(c, 0, 196, PANEL_W, 6, '#897b74')
    rect(c, 0, 196, PANEL_W, 1.2, '#a59484')
    rect(c, 0, 178, PANEL_W, 1.8, '#8e8078')
    for (let x = 4; x < PANEL_W; x += 10) rect(c, x, 179, 1.2, 17, '#867973')
    // spots: flat translucent cones from lamps on the truss
    for (const [x, d] of [[54, 34], [160, -26], [262, 22]] as const) {
      for (const k of [1, 0.6]) area(c, [x - 2, 24, x + 2, 24, x + d + 40 * k, 318, x + d - 40 * k, 318], 'rgba(255,228,176,0.07)')
      rect(c, x - 4, 20, 8, 6, '#564b4c')
      rect(c, x - 2.4, 25, 4.8, 1.6, '#f2dca8')
    }
    rect(c, 0, 306, PANEL_W, 80, '#655959')
    rect(c, 0, 305, PANEL_W, 1.4, '#988a80')
  },
  // The Blue Hall (which is brick): a deep arcade below, a marble balustrade, tall dusk windows high up
  brickhall: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#ad8e88')
    for (let y = 0, j = 0; y < PANEL_H; y += 8, j++) {
      rect(c, 0, y, PANEL_W, 0.8, 'rgba(214,190,180,0.32)')
      for (let x = (j % 2) * 10; x < PANEL_W; x += 20) {
        if (dice(x, j) < 0.3) rect(c, x, y + 0.8, 20, 7.2, dice(j, x) < 0.5 ? 'rgba(150,112,108,0.28)' : 'rgba(204,170,158,0.3)')
        rect(c, x, y, 0.8, 8, 'rgba(214,190,180,0.26)')
      }
    }
    for (let x = 0; x < PANEL_W; x += 80) {
      portal(c, x + 28, 72, 24, 70, '#c2a69c')
      portal(c, x + 31, 73, 18, 66, '#8c9cbc')
      rect(c, x + 39.4, 64, 1.2, 75, '#c2a69c')
      for (const y of [92, 112]) rect(c, x + 31, y, 18, 1.2, '#c2a69c')
      portal(c, x + 12, 256, 56, 66, '#c9b0a4')
      portal(c, x + 16, 257, 48, 66, '#8d767c')
      portal(c, x + 23, 262, 34, 62, '#9c8587')
      pool(c, x + 40, 272, 13, 13, '255,226,170', 0.1)
      rect(c, x - 5, 250, 10, 74, '#cdb8ac')
      rect(c, x - 7, 247, 14, 4, '#dccabe')
    }
    rect(c, PANEL_W - 5, 250, 5, 74, '#cdb8ac')
    rect(c, PANEL_W - 7, 247, 7, 4, '#dccabe')
    // balustrade
    rect(c, 0, 208, PANEL_W, 5, '#d8c8bc')
    rect(c, 0, 176, PANEL_W, 3.4, '#d8c8bc')
    for (let x = 4; x < PANEL_W; x += 8) {
      rect(c, x, 179, 2.6, 29, '#c8b4a8')
      rect(c, x - 0.6, 191, 3.8, 6, '#c8b4a8')
    }
    rect(c, 0, 213, PANEL_W, 2, '#8f7472')
  },
  // Zurich main station: iron and glass roof, a long stone wall of round arches, dusty shafts of noon light
  station: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c2c0b2')
    rect(c, 0, 0, PANEL_W, 104, '#b4ccd0')
    for (let x = 0; x < PANEL_W; x += 20) rect(c, x, 0, 0.8, 104, 'rgba(246,250,244,0.5)')
    for (const y of [24, 48, 72]) rect(c, 0, y, PANEL_W, 0.8, 'rgba(246,250,244,0.5)')
    for (const x of [0, 160]) {
      // latticed iron truss: two arcs and struts
      for (const q of [0, 14]) {
        c.beginPath()
        c.ellipse(x + 80, 108, 80 - q * 0.4, 92 - q, 0, Math.PI, Math.PI * 2)
        c.lineWidth = 2.2
        c.strokeStyle = '#8c9ca2'
        c.stroke()
      }
      for (let k = 1; k < 12; k++) {
        const a = Math.PI + (k * Math.PI) / 12
        line(c, [x + 80 + Math.cos(a) * 80, 108 + Math.sin(a) * 92, x + 80 + Math.cos(a + 0.13) * 74, 108 + Math.sin(a + 0.13) * 78], 1, '#8c9ca2')
      }
    }
    rect(c, 0, 104, PANEL_W, 7, '#d8d6c6')
    rect(c, 0, 111, PANEL_W, 1.6, '#a2a094')
    for (let x = 0; x < PANEL_W; x += 80) {
      portal(c, x + 12, 170, 56, 152, '#d2d0c0')
      portal(c, x + 16, 171, 48, 151, '#a6b2b2')
      portal(c, x + 20, 174, 40, 70, '#c4d4d2')
      for (const k of [30, 40, 50]) rect(c, x + k - 0.5, 154, 1.2, 90, '#a6b2b2')
      for (const y of [186, 208, 228]) rect(c, x + 20, y, 40, 1.2, '#a6b2b2')
      rect(c, x + 16, 244, 48, 3, '#d2d0c0')
      rect(c, x - 6, 112, 12, 210, '#cecbbb')
      rect(c, x - 6, 112, 1.8, 210, '#e2dfd0')
      rect(c, x + 4.2, 112, 1.8, 210, '#a8a598')
      rect(c, x - 8, 158, 16, 4, '#dedbcb')
    }
    rect(c, PANEL_W - 6, 112, 6, 210, '#cecbbb')
    rect(c, PANEL_W - 6, 112, 1.8, 210, '#e2dfd0')
    rect(c, PANEL_W - 8, 158, 8, 4, '#dedbcb')
    // departures board with blank flaps
    rect(c, 92, 118, 56, 24, '#7e8a92')
    for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) rect(c, 95 + k * 8.6, 121 + j * 5, 7.4, 3.4, k === 5 ? '#d8c078' : '#95a0a6')
    for (const x of [40, 210]) for (const k of [0, 14]) area(c, [x + k, 0, x + 26 + k, 0, x + 92 - k, 320, x + 38 + k, 320], 'rgba(255,246,210,0.1)')
    rect(c, 0, 316, PANEL_W, 70, '#98968c')
  },
  // Bahnhofstrasse vault: brushed bronze-grey plates, a wall of deposit boxes, dim amber lamps
  vault: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#8e8078')
    for (let x = 0; x < PANEL_W; x += 80) {
      rect(c, x, 0, 80, PANEL_H, x % 160 ? '#928479' : '#8c7e75')
      rect(c, x, 0, 5, PANEL_H, '#a4958a')
      rect(c, x + 5, 0, 1.4, PANEL_H, '#74685f')
      for (let y = 10; y < PANEL_H; y += 26) {
        c.beginPath()
        c.arc(x + 2.5, y, 1.2, 0, Math.PI * 2)
        c.fillStyle = '#c4a878'
        c.fill()
      }
    }
    for (let y = 60; y < 300; y += 14) for (let x = 0; x < PANEL_W; x += 80) for (let k = 0; k < 4; k++) {
      const bx = x + 10 + k * 17
      rect(c, bx, y, 15, 12, dice(x + k, y) < 0.5 ? '#9c8e82' : '#978a80')
      rect(c, bx, y, 15, 0.9, '#ad9f92')
      rect(c, bx, y + 11, 15, 1, '#7c6f66')
      rect(c, bx + 6.4, y + 5, 2.4, 2.4, '#bca47c')
    }
    rect(c, 0, 50, PANEL_W, 6, '#a4958a')
    rect(c, 0, 56, PANEL_W, 1.4, '#74685f')
    for (const x of [44, 124, 204, 284]) {
      pool(c, x, 72, 36, 44, '255,214,140', 0.08)
      rect(c, x - 7, 44, 14, 6, '#e2cc98')
    }
    rect(c, 0, 304, PANEL_W, 82, '#73675f')
    rect(c, 0, 303, PANEL_W, 1.4, '#a4958a')
  },
  // Grossmünster: thick Romanesque piers and round arches, a dwarf gallery, windows of sliced agate throwing faint colour
  minster: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#aaa998')
    for (let y = 0, j = 0; y < PANEL_H; y += 16, j++) {
      rect(c, 0, y, PANEL_W, 0.8, 'rgba(126,126,112,0.35)')
      for (let x = (j % 2) * 20; x < PANEL_W; x += 40) {
        rect(c, x, y, 0.8, 16, 'rgba(126,126,112,0.3)')
        if (dice(x, j) < 0.35) rect(c, x + 0.8, y + 0.8, 39.2, 15.2, 'rgba(196,196,176,0.28)')
      }
    }
    const AGATE = ['#b0787c', '#b89a78', '#8a7a9c', '#a8847c']
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      portal(c, x + 24, 62, 32, 84, '#c6c5b2')
      portal(c, x + 28, 63, 24, 80, '#8f8a96')
      // agate: a few warped bands
      for (let k = 0; k < 5; k++) for (const [y, h] of [[78, 13], [104, 15], [130, 11]] as const) {
        c.beginPath()
        c.ellipse(x + 40 + (dice(i, k) - 0.5) * 2, y, 11 - k * 2, h - k * 2.5, 0.3 * (dice(i, y) - 0.5), 0, Math.PI * 2)
        c.fillStyle = k === 4 ? '#d8c8b4' : AGATE[(i + k) % 4]
        c.fill()
      }
      pool(c, x + 58, 262, 20, 40, ['216,140,140', '222,190,136', '166,146,196', '216,160,140'][i], 0.07)
      // dwarf gallery
      for (let k = 0; k < 4; k++) {
        portal(c, x + 5 + k * 20, 182, 11, 20, '#8f8e82')
        rect(c, x + 17 + k * 20, 180, 2.4, 22, '#c6c5b2')
      }
      portal(c, x + 10, 262, 60, 60, '#c2c1ae')
      portal(c, x + 15, 263, 50, 60, '#94938a')
      portal(c, x + 22, 268, 36, 56, '#a09f94')
      rect(c, x - 8, 236, 16, 86, '#bcbba8')
      rect(c, x - 8, 236, 2, 86, '#d2d1bc')
      rect(c, x + 6, 236, 2, 86, '#96958a')
      rect(c, x - 10, 230, 20, 6, '#cecdb8')
    }
    rect(c, PANEL_W - 8, 236, 8, 86, '#bcbba8')
    rect(c, PANEL_W - 8, 236, 2, 86, '#d2d1bc')
    rect(c, PANEL_W - 10, 230, 10, 6, '#cecdb8')
    for (const y of [160, 206]) {
      rect(c, 0, y, PANEL_W, 4, '#c6c5b2')
      rect(c, 0, y + 4, PANEL_W, 1.4, '#8f8e82')
    }
    rect(c, 0, 316, PANEL_W, 70, '#87867a')
  },
  // Kensington attic: bare boards and slanted rafters, a round window, vintage coats on a rail
  attic: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b49c8c')
    for (let y = 0; y < PANEL_H; y += 12) {
      rect(c, 0, y, PANEL_W, 12, dice(y, 3) < 0.5 ? '#b8a090' : '#b09888')
      rect(c, 0, y, PANEL_W, 0.9, '#9a8276')
      rect(c, dice(y, 5) * 300, y, 0.9, 12, '#9a8276')
    }
    for (let x = 0; x < PANEL_W; x += 80) {
      rect(c, x + 34, 0, 8, PANEL_H, '#a48878')
      rect(c, x + 34, 0, 1.6, PANEL_H, '#c4aa98')
      line(c, [x + 38, 116, x + 4, 70], 5, '#a48878')
      line(c, [x + 38, 116, x + 72, 70], 5, '#a48878')
    }
    for (const x of [78, 238]) {
      c.beginPath()
      c.arc(x, 100, 15, 0, Math.PI * 2)
      c.fillStyle = '#c4aa98'
      c.fill()
      c.beginPath()
      c.arc(x, 100, 12, 0, Math.PI * 2)
      c.fillStyle = '#e2c69a'
      c.fill()
      rect(c, x - 0.7, 88, 1.4, 24, '#c4aa98')
      rect(c, x - 12, 99.3, 24, 1.4, '#c4aa98')
      area(c, [x - 10, 110, x + 12, 104, x + 62, 200, x + 14, 200], 'rgba(255,232,180,0.13)')
    }
    for (const x0 of [0, 160]) {
      rect(c, x0 + 90, 238, 62, 1.6, '#8c766e')
      for (let k = 0; k < 6; k++) {
        const x = x0 + 93 + k * 9.6
        area(c, [x, 244, x + 4, 240, x + 8, 244, x + 9, 278 + dice(k, x0) * 12, x - 1, 278 + dice(k, x0) * 12], ['#8aa6a0', '#b88c80', '#9c8aa8', '#c4a878', '#94a08a', '#b89aa0'][k])
      }
    }
    rect(c, 0, 316, PANEL_W, 70, '#94807a')
  },
  // PATH: cream travertine, a lit cove, glazed shopfronts, plain coloured direction squares
  path: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#d0c2aa')
    for (let y = 0, j = 0; y < PANEL_H; y += 20, j++) for (let x = 0; x < PANEL_W; x += 40) {
      rect(c, x, y, 40, 20, dice(x, j) < 0.5 ? '#d4c6ae' : '#ccbea6')
      rect(c, x, y, 40, 0.7, '#beb099')
      rect(c, x + (j % 2) * 20, y, 0.7, 20, '#beb099')
    }
    for (const y of [64, 244]) {
      rect(c, 0, y, PANEL_W, 5, '#f6eccc')
      pool(c, 80, y + 6, 78, 16, '255,244,208', 0.1)
      pool(c, 240, y + 6, 78, 16, '255,244,208', 0.1)
      rect(c, 0, y + 5, PANEL_W, 1.4, '#a89a86')
    }
    const SQ = ['#c47a70', '#d0a070', '#7c98b4', '#d4bc78']
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      for (const g of [90, 262]) {
        const h = g === 90 ? 92 : 54
        rect(c, x + 12, g, 60, h, '#a89a8c')
        rect(c, x + 14, g + 2, 56, h - 2, i % 2 ? '#c8ccc0' : '#dccda4')
        rect(c, x + 41, g + 2, 1.6, h - 2, '#a89a8c')
        for (let k = 0; k < 4; k++) rect(c, x + 18 + k * 13, g + h - 14 - dice(i, k) * 8, 8, 14 + dice(i, k) * 8, ['#b49a8c', '#a4a89c', '#bca888'][k % 3])
        area(c, [x + 18, g + 2, x + 26, g + 2, x + 18, g + 30, x + 14, g + 30], 'rgba(255,255,250,0.22)')
      }
      rect(c, x + 72, 206, 14, 14, '#8f8478')
      rect(c, x + 73.4, 207.4, 11.2, 11.2, SQ[i])
    }
    rect(c, 0, 206, 6, 14, '#8f8478')
    rect(c, 0, 207.4, 4.6, 11.2, SQ[3])
    rect(c, 0, 316, PANEL_W, 70, '#ab9d8a')
  },
  // Distillery: pale-washed dark brick, arched windows full of amber, riveted beams, copper pipes
  distillery: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#93706c')
    for (let y = 0, j = 0; y < PANEL_H; y += 8, j++) {
      rect(c, 0, y, PANEL_W, 0.8, 'rgba(120,86,84,0.55)')
      for (let x = (j % 2) * 10; x < PANEL_W; x += 20) {
        rect(c, x, y, 0.8, 8, 'rgba(120,86,84,0.45)')
        if (dice(x, j) < 0.25) rect(c, x + 0.8, y + 0.8, 19.2, 7.2, 'rgba(170,132,122,0.35)')
      }
    }
    for (let x = 0; x < PANEL_W; x += 80) {
      for (const y of [96, 252]) {
        portal(c, x + 20, y, 40, 54, '#a88880')
        portal(c, x + 23, y + 1, 34, 50, '#d0a878')
        pool(c, x + 40, y + 20, 26, 32, '255,220,150', 0.08)
        for (const k of [32, 40, 48]) rect(c, x + k - 0.6, y - 16, 1.2, 67, '#8a6864')
        for (const q of [8, 24, 38]) rect(c, x + 23, y + q, 34, 1.2, '#8a6864')
      }
      rect(c, x - 4, 0, 8, PANEL_H, '#7c6668')
      rect(c, x - 4, 0, 1.6, PANEL_H, '#988082')
    }
    rect(c, PANEL_W - 4, 0, 4, PANEL_H, '#7c6668')
    rect(c, PANEL_W - 4, 0, 1.6, PANEL_H, '#988082')
    for (const y of [40, 186]) {
      rect(c, 0, y, PANEL_W, 11, '#7c6668')
      rect(c, 0, y, PANEL_W, 1.6, '#988082')
      for (let x = 6; x < PANEL_W; x += 13) {
        c.beginPath()
        c.arc(x, y + 6, 1.1, 0, Math.PI * 2)
        c.fillStyle = '#a89290'
        c.fill()
      }
    }
    for (const y of [168, 226]) {
      rect(c, 0, y, PANEL_W, 6, '#b8866a')
      rect(c, 0, y + 1, PANEL_W, 1.4, '#d8ac8c')
      for (let x = 30; x < PANEL_W; x += 80) rect(c, x, y - 1, 5, 8, '#a47458')
    }
    rect(c, 0, 316, PANEL_W, 70, '#745a5a')
  },
  // Niagara, Horseshoe Falls at dusk: a wide curtain of pale green water under a dark brink, mist rising, a faint rainbow
  falls: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b8a4b0')
    for (let y = 0; y < 90; y += 6) rect(c, 0, y, PANEL_W, 6, `rgba(244,200,170,${(y / 90) * 0.5})`)
    const brink = (x: number) => 92 + Math.cos((x / PANEL_W) * Math.PI * 2) * 13
    // wooded far bank with small lamps
    for (let x = 0; x < PANEL_W; x += 4) {
      const h = 8 + dice(x, 1) * 7
      rect(c, x, brink(x) - h - 5, 4.4, h + 8, dice(x, 2) < 0.5 ? '#8a7c8c' : '#94848e')
      if (dice(x, 4) < 0.12) rect(c, x + 1, brink(x) - 7, 1.6, 1.6, '#f0d4a0')
    }
    for (let x = 0; x < PANEL_W; x += 2) {
      const y = brink(x)
      const d = dice(Math.floor(x / 6), 7)
      rect(c, x, y, 2.4, 236, d < 0.34 ? '#a6c4c4' : d < 0.7 ? '#b4d0cc' : '#9ab8bc')
      rect(c, x, y, 2.4, 7, '#86b4ac')
      rect(c, x, y + 7, 2.4, 1.6, '#d4e6de')
    }
    // falling threads, and the rock ribs that split the curtain
    for (let k = 0; k < 90; k++) {
      const x = dice(k, 11) * (PANEL_W - 2)
      const y = brink(x) + 12 + dice(k, 12) * 120
      rect(c, x, y, 0.8 + dice(k, 13), 20 + dice(k, 14) * 50, dice(k, 15) < 0.7 ? 'rgba(240,248,242,0.4)' : 'rgba(110,146,158,0.25)')
    }
    for (const x of [58, 196, 268]) area(c, [x, brink(x) + 40, x + 7, brink(x) + 32, x + 13, brink(x) + 46, x + 11, 330, x - 3, 330], 'rgba(116,126,140,0.45)')
    // rainbow: three thin bows in the mist
    for (const [q, col] of [[0, 'rgba(232,150,140,0.3)'], [5, 'rgba(240,220,150,0.3)'], [10, 'rgba(150,196,220,0.3)']] as const) {
      c.beginPath()
      c.arc(160, 330, 128 - q, Math.PI, Math.PI * 2)
      c.lineWidth = 5
      c.strokeStyle = col
      c.stroke()
    }
    // mist: overlapping puffs, wrapped over the seam, thicker toward the ground
    for (let k = 0; k < 60; k++) {
      const x = dice(k, 21) * PANEL_W
      const y = 250 + dice(k, 22) * 110
      const q = 16 + dice(k, 23) * 22
      for (const o of [0, PANEL_W, -PANEL_W]) {
        c.beginPath()
        c.ellipse(x + o, y, q * 1.5, q, 0, 0, Math.PI * 2)
        c.fillStyle = 'rgba(214,218,222,0.16)'
        c.fill()
      }
    }
    rect(c, 0, 300, PANEL_W, 84, 'rgba(150,160,176,0.4)')
  },
  // San Francisco, La Paz: gilt altarpiece in two storeys between carved stone piers, candle rows, a pool of warm light
  nave: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#8a6a60')
    for (let y = 0, j = 0; y < PANEL_H; y += 18, j++) {
      rect(c, 0, y, PANEL_W, 0.9, 'rgba(92,64,62,0.45)')
      for (let x = (j % 2) * 20; x < PANEL_W; x += 40) rect(c, x, y, 0.9, 18, 'rgba(92,64,62,0.4)')
    }
    const G = ['#a8824e', '#c8a466', '#7c5840']
    for (const x of [40, 200]) {
      // the altarpiece: twisted columns, niches with flowers and candles, a scallop crown
      rect(c, x - 6, 176, 92, 146, '#745048')
      for (const [y, h] of [[180, 62], [250, 60]] as const) {
        for (const q of [0, 26, 52, 78]) {
          rect(c, x + q - 3, y, 7, h, G[0])
          rect(c, x + q - 3, y, 1.8, h, G[1])
          for (let k = 3; k < h; k += 7) line(c, [x + q - 3, y + k + 3, x + q + 4, y + k], 1.1, G[2])
        }
        for (const q of [6, 32, 58]) {
          portal(c, x + q, y + 18, 15, h - 24, '#5c3e42')
          portal(c, x + q + 1.6, y + 19, 11.8, h - 27, '#6c4a48')
          pool(c, x + q + 7.5, y + 38, 9, 13, '255,206,120', 0.1)
          rect(c, x + q + 5.6, y + 38, 1.6, 9, '#e0cba4')
          rect(c, x + q + 9, y + 41, 1.6, 6, '#e0cba4')
          pool(c, x + q + 6.4, y + 36, 1.3, 2.2, '255,232,160', 0.5)
        }
        rect(c, x - 9, y - 6, 98, 6, G[0])
        rect(c, x - 9, y - 6, 98, 1.6, G[1])
        for (let k = 0; k < 14; k++) pool(c, x - 5 + k * 7, y - 1.4, 1.5, 1.5, '232,196,120', 0.24)
      }
      portal(c, x + 12, 174, 56, 2, G[0])
      for (let k = 1; k < 8; k++) {
        const a = Math.PI + (k * Math.PI) / 8
        line(c, [x + 40, 174, x + 40 + Math.cos(a) * 27, 174 + Math.sin(a) * 27], 1.5, k % 2 ? G[1] : G[2])
      }
      pool(c, x + 40, 236, 76, 92, '255,196,110', 0.05)
    }
    // carved piers: grapes and a pine cone on every capital
    for (const x of [0, 160]) for (const o of x ? [0] : [0, PANEL_W]) {
      rect(c, x + o - 13, 0, 26, PANEL_H, '#a07a68')
      rect(c, x + o - 13, 0, 4, PANEL_H, '#c09a80')
      rect(c, x + o + 8, 0, 5, PANEL_H, '#7c5a54')
      for (let y = 196; y < 316; y += 13) {
        pool(c, x + o - 1, y, 3.4, 4.4, '204,166,128', 0.2)
        line(c, [x + o - 6, y + 6, x + o - 1, y + 9, x + o + 5, y + 6], 1.1, '#7c5a54')
      }
      rect(c, x + o - 17, 172, 34, 5, '#c09a80')
      rect(c, x + o - 16, 177, 32, 9, '#a07a68')
      for (let k = 0; k < 5; k++) pool(c, x + o - 11 + k * 5.4, 181, 2.3, 3, '204,166,128', 0.24)
    }
    rect(c, 0, 314, PANEL_W, 70, '#6a4c4c')
    rect(c, 0, 314, PANEL_W, 1.6, '#a07a68')
  },
  // Gandan, Ulan Batur: red lacquer columns with gold collars, blue silk ribbons, a wooden gallery, a row of prayer wheels; at the back the
  // tall gilded standing figure, in calm half light
  // Phare's tent at night: striped cloth falling from the mast, bunting, two soft spotlights, rows of dark heads round the ring
  bigtop: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#6e3a48')
    for (let k = 0; k < 10; k++) {
      const x = k * 32
      if (k % 2) rect(c, x, 0, 32, PANEL_H, '#805650')
      rect(c, x, 0, 2.4, PANEL_H, 'rgba(255,220,170,0.1)')
      rect(c, x + 24, 0, 8, PANEL_H, 'rgba(40,16,34,0.16)')
    }
    // guy ropes and bunting
    for (const y of [60, 168]) {
      for (const s of [0, 160]) {
        line(c, [s, y, s + 40, y + 12, s + 80, y + 16, s + 120, y + 12, s + 160, y], 1.4, '#4a2838')
        for (let k = 0; k < 9; k++) {
          const u = (k + 0.5) / 9
          const by = y + 16 * (1 - Math.pow(u * 2 - 1, 2))
          area(c, [s + u * 160 - 5, by, s + u * 160 + 5, by, s + u * 160, by + 11], ['#b88a4e', '#5e8486', '#a85a5a'][k % 3])
        }
      }
    }
    // spotlights
    for (const [x, d] of [[70, 34], [250, -34]] as const) {
      area(c, [x - 5, 0, x + 5, 0, x + d + 44, 322, x + d - 44, 322], 'rgba(255,224,150,0.09)')
      area(c, [x - 3, 0, x + 3, 0, x + d + 26, 322, x + d - 26, 322], 'rgba(255,232,170,0.09)')
      pool(c, x + d, 306, 46, 9, '255,226,150', 0.1)
    }
    // mast with gilded bands
    rect(c, 154, 0, 12, 322, '#8a5a44')
    rect(c, 154, 0, 3, 322, '#b48460')
    for (const y of [40, 130, 220]) rect(c, 152, y, 16, 5, '#c49a62')
    // audience: three rows of heads, no faces
    for (const [y, r, col] of [[262, 6.6, '#5c3040'], [280, 7.6, '#4e2838'], [300, 8.6, '#402030']] as const) {
      for (let k = 0; k < 16; k++) {
        const x = 10 + k * 20 + (y % 3) * 4
        const q = y - 1 - dice(k, y) * 5
        c.beginPath()
        c.arc(x, q, r, 0, Math.PI * 2)
        c.fillStyle = col
        c.fill()
        rect(c, x - r * 1.2, q + r * 0.7, r * 2.4, 22, col)
      }
    }
    rect(c, 0, 306, PANEL_W, 14, '#8a5a44')
    rect(c, 0, 306, PANEL_W, 2, '#c49a62')
    for (let x = 8; x < PANEL_W; x += 16) pool(c, x, 313, 2.4, 2.4, '236,196,120', 0.3)
    rect(c, 0, 320, PANEL_W, 64, '#4a2838')
  },
  // the fort's cellar: wet volcanic blocks, two low arches with bars, green water light from below
  dungeon: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#3c4a4a')
    for (let y = 0, k = 0; y < PANEL_H; y += 22, k++)
      for (let q = 0; q < 8; q++) {
        const x = q * 40 + (k % 2) * 20
        const col = ['#445452', '#3a4848', '#4c5c56'][Math.floor(dice(q, k) * 3)]
        for (const s of [0, -PANEL_W]) {
          rect(c, x + s + 1, y + 1, 38, 20, col)
          rect(c, x + s + 1, y + 1, 38, 1.4, 'rgba(180,206,190,0.14)')
        }
      }
    for (const x of [44, 204]) {
      portal(c, x - 5, 250, 82, 90, '#5a6a62')
      portal(c, x, 250, 72, 90, '#1e2c30')
      for (let k = 1; k < 5; k++) line(c, [x + k * 14.4, 218 + Math.abs(k - 2.5) * 6, x + k * 14.4, 330], 2.2, '#58605e')
      line(c, [x + 3, 272, x + 69, 272], 2.2, '#58605e')
      pool(c, x + 36, 318, 40, 34, '90,190,170', 0.1)
    }
    // tide marks and moss hanging from the joints
    rect(c, 0, 196, PANEL_W, 2, 'rgba(120,170,120,0.4)')
    rect(c, 0, 201, PANEL_W, 1, 'rgba(120,170,120,0.25)')
    for (let k = 0; k < 26; k++) {
      const x = 4 + k * 12
      area(c, [x, 198, x + 9, 198, x + 4 + dice(k, 2) * 3, 203 + dice(k, 5) * 16], '#4e6a50')
    }
    // iron rings
    for (const x of [18, 160, 304]) {
      c.beginPath()
      c.arc(x, 246, 6, 0, Math.PI * 2)
      c.lineWidth = 2
      c.strokeStyle = '#7a7060'
      c.stroke()
      rect(c, x - 2, 237, 4, 5, '#8a7e6a')
    }
    // light nets thrown up by the water
    for (let k = 0; k < 9; k++) {
      const x = 10 + k * 35
      line(c, [x, 300 - (k % 3) * 14, x + 9, 295 - (k % 3) * 14, x + 18, 301 - (k % 3) * 14, x + 27, 296 - (k % 3) * 14], 1.6, 'rgba(130,220,190,0.2)')
    }
    rect(c, 0, 314, PANEL_W, 70, '#2a3838')
  },
  // Binondo's covered passage: timber posts and beams, shuttered shopfronts, paper lanterns, a dragon-dance head on the wall
  bazaar: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a08068')
    for (let x = 0; x < PANEL_W; x += 16) rect(c, x, 0, 1, PANEL_H, 'rgba(84,50,44,0.24)')
    for (const y of [40, 150]) {
      rect(c, 0, y, PANEL_W, 12, '#7c5a4a')
      rect(c, 0, y, PANEL_W, 2.4, '#b08a6c')
      for (let x = 10; x < PANEL_W; x += 32) rect(c, x, y + 12, 8, 7, '#6c4c40')
    }
    // upper storey: louvred shutters, one leaf ajar
    for (const x of [30, 110, 190, 270]) {
      rect(c, x - 3, 72, 46, 56, '#c0a080')
      rect(c, x, 75, 40, 50, '#6a5048')
      for (const q of [0, 21]) {
        rect(c, x + q, 75, 19, 50, '#7a8c7c')
        for (let y = 79; y < 122; y += 4.6) rect(c, x + q + 2, y, 15, 1.4, '#5e7066')
      }
    }
    // ground floor: open shop bays with shelves of jars and cloth
    for (const [x, w] of [[14, 124], [174, 124]] as const) {
      rect(c, x, 196, w, 124, '#6c4e44')
      rect(c, x + 4, 200, w - 8, 120, '#825f4e')
      for (const y of [236, 268, 298]) {
        rect(c, x + 4, y, w - 8, 3, '#5c4038')
        for (let k = 0; k < 9; k++) {
          const q = x + 12 + k * 12.4
          const col = ['#b86a54', '#7a9a8a', '#c8a064', '#9a7c90'][Math.floor(dice(k, y) * 4)]
          if (dice(k, y + 1) < 0.5) {
            c.beginPath()
            c.ellipse(q, y - 6, 4.4, 6, 0, 0, Math.PI * 2)
            c.fillStyle = col
            c.fill()
            rect(c, q - 2.4, y - 14, 4.8, 3, col)
          } else for (let j = 0; j < 3; j++) rect(c, q - 5, y - 4.6 - j * 4.6, 10, 4, j % 2 ? '#c8b090' : col)
        }
      }
      area(c, [x - 6, 184, x + w + 6, 184, x + w + 10, 198, x - 10, 198], '#a85a4a')
      for (let k = 0; k < 9; k += 2) area(c, [x + k * 14, 184, x + 14 + k * 14, 184, x + 14 + k * 14, 198, x + k * 14, 198], '#c8a878')
    }
    // posts
    for (const x of [156, 316]) for (const s of [0, -PANEL_W]) {
      rect(c, x + s - 6, 0, 12, 322, '#7c5a4a')
      rect(c, x + s - 6, 0, 3, 322, '#a47e64')
      rect(c, x + s - 8, 300, 16, 20, '#8e8478')
    }
    // dragon-dance head: crest, brows, a wide laughing mouth
    {
      const [x, y] = [156, 286]
      area(c, [x - 20, y - 6, x - 28, y - 20, x - 13, y - 17, x - 8, y - 30, x, y - 20, x + 8, y - 30, x + 13, y - 17, x + 28, y - 20, x + 20, y - 6], '#c89a54')
      c.beginPath()
      c.ellipse(x, y, 21, 16, 0, 0, Math.PI * 2)
      c.fillStyle = '#aa5a4c'
      c.fill()
      for (const s of [-1, 1]) {
        c.beginPath()
        c.arc(x + s * 9, y - 4, 5, 0, Math.PI * 2)
        c.fillStyle = '#ecdcc0'
        c.fill()
        c.beginPath()
        c.arc(x + s * 8.4, y - 3.4, 2.2, 0, Math.PI * 2)
        c.fillStyle = '#4a3030'
        c.fill()
        line(c, [x + s * 3, y - 12.6, x + s * 13, y - 11.4], 3, '#7a9a8a')
      }
      area(c, [x - 15, y + 5, x + 15, y + 5, x + 9, y + 15, x - 9, y + 15], '#5a302e')
      for (let k = -10; k < 11; k += 5) rect(c, x + k - 1.6, y + 5, 3.4, 3.4, '#ecdcc0')
      for (let k = -14; k < 15; k += 7) line(c, [x + k, y + 15, x + k * 1.2, y + 25], 3, k % 2 ? '#c89a54' : '#d8c4a0')
    }
    // lantern string with soft pools
    rect(c, 0, 254, PANEL_W, 3, '#6c4c40')
    for (const x of [44, 108, 204, 268]) {
      line(c, [x, 256, x, 262], 1, '#5c4038')
      pool(c, x, 269, 22, 18, '255,190,110', 0.1)
      c.beginPath()
      c.ellipse(x, 269, 8, 7, 0, 0, Math.PI * 2)
      c.fillStyle = '#c8604c'
      c.fill()
      c.beginPath()
      c.ellipse(x - 2, 268, 3.4, 5, 0, 0, Math.PI * 2)
      c.fillStyle = '#e09a74'
      c.fill()
    }
    rect(c, 0, 314, PANEL_W, 70, '#6a4c42')
    rect(c, 0, 314, PANEL_W, 1.6, '#b08a6c')
  },
  temple: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#7a4a46')
    for (let x = 0; x < PANEL_W; x += 20) rect(c, x, 0, 1, PANEL_H, 'rgba(76,38,44,0.4)')
    // gallery with small windows
    for (const y of [92, 196]) {
      rect(c, 0, y, PANEL_W, 30, '#8c584a')
      for (let x = 4; x < PANEL_W; x += 16) {
        rect(c, x, y + 5, 10, 16, '#64403e')
        rect(c, x + 4.4, y + 5, 1.2, 16, '#8c584a')
        rect(c, x, y + 12, 10, 1.2, '#8c584a')
      }
      rect(c, 0, y - 4, PANEL_W, 5, '#4a7a64')
      rect(c, 0, y + 1, PANEL_W, 1.8, '#b48a4e')
      rect(c, 0, y + 27, PANEL_W, 3.6, '#a8683e')
      for (let x = 5; x < PANEL_W; x += 10) pool(c, x, y - 1.6, 1.8, 1.4, '206,176,104', 0.3)
    }
    // the standing figure: robes in long folds, a halo; no detail in the face
    {
      const x = 40
      pool(c, x, 74, 44, 44, '236,190,104', 0.12)
      area(c, [x - 15, 98, x + 15, 98, x + 21, 150, x + 25, 300, x - 25, 300, x - 21, 150], '#b88c4c')
      area(c, [x - 15, 98, x - 5, 98, x - 8, 190, x - 14, 300, x - 25, 300, x - 21, 150], '#d2aa64')
      area(c, [x + 9, 98, x + 15, 98, x + 21, 150, x + 25, 300, x + 14, 300], '#906640')
      for (const k of [-12, -5, 3, 10]) line(c, [x + k * 0.7, 120, x + k * 1.2, 210, x + k * 1.5, 298], 1.2, 'rgba(116,78,50,0.6)')
      line(c, [x - 15, 104, x - 24, 136, x - 13, 156], 7, '#c89e5a')
      line(c, [x + 15, 104, x + 24, 136, x + 12, 148], 7, '#a07644')
      line(c, [x - 16, 112, x - 2, 132, x + 14, 150], 3, '#5a86b4')
      c.beginPath()
      c.ellipse(x, 80, 11, 14, 0, 0, Math.PI * 2)
      c.fillStyle = '#c89e5a'
      c.fill()
      c.beginPath()
      c.ellipse(x - 3, 77, 6.4, 9, 0, 0, Math.PI * 2)
      c.fillStyle = '#dcb874'
      c.fill()
      area(c, [x - 12, 70, x - 14, 56, x - 6, 62, x, 48, x + 6, 62, x + 14, 56, x + 12, 70], '#d8b064')
      rect(c, x - 32, 298, 64, 24, '#8c5a40')
      rect(c, x - 32, 298, 64, 3, '#c89e5a')
    }
    // columns
    for (const x of [100, 172, 244, 308]) {
      rect(c, x - 7, 0, 14, 322, '#96483e')
      rect(c, x - 7, 0, 3.4, 322, '#b4685a')
      rect(c, x + 4, 0, 3, 322, '#6e3434')
      for (const y of [84, 188, 300]) {
        rect(c, x - 9, y, 18, 8, '#b48a4e')
        rect(c, x - 9, y, 18, 2, '#d4b070')
        rect(c, x - 9, y + 3.4, 18, 1.6, '#4a7a9c')
      }
      // silk ribbons
      for (const [q, h, col] of [[-3, 66, '#5a8cb8'], [2.4, 52, '#7caacc']] as const) {
        area(c, [x + q - 2, 100, x + q + 3, 100, x + q + 5, 100 + h, x + q + 1, 96 + h, x + q - 1, 102 + h], col)
      }
    }
    // prayer wheels in their rail
    rect(c, 72, 252, 232, 4, '#8a5a44')
    rect(c, 72, 291, 232, 5, '#8a5a44')
    for (const x of [118, 136, 154, 190, 208, 226, 262, 280]) {
      rect(c, x - 1, 254, 2, 40, '#6a4440')
      rect(c, x - 6, 262, 12, 24, '#b08848')
      rect(c, x - 6, 262, 3.4, 24, '#d8b672')
      rect(c, x + 3.4, 262, 2.6, 24, '#86603c')
      rect(c, x - 6, 266, 12, 1.4, '#9c4a3e')
      rect(c, x - 6, 280, 12, 1.4, '#9c4a3e')
      pool(c, x, 274, 2.4, 2.4, '132,92,58', 0.3)
    }
    pool(c, 40, 170, 74, 140, '255,200,110', 0.05)
    rect(c, 0, 314, PANEL_W, 70, '#5e3a3a')
    rect(c, 0, 314, PANEL_W, 1.6, '#a8683e')
  },
  // Casa Loma: carved oak panelling, faded tapestries, tall leaded windows with a little stained glass
  castle: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a49a8c')
    for (let y = 0, j = 0; y < 170; y += 17, j++) {
      rect(c, 0, y, PANEL_W, 0.8, '#90867a')
      for (let x = (j % 2) * 20; x < PANEL_W; x += 40) rect(c, x, y, 0.8, 17, '#90867a')
    }
    for (let x = 0; x < PANEL_W; x += 160) {
      area(c, [x + 20, 160, x + 20, 72, x + 44, 42, x + 68, 72, x + 68, 160], '#bab09e')
      area(c, [x + 24, 158, x + 24, 74, x + 44, 49, x + 64, 74, x + 64, 158], '#8892a4')
      for (let j = 0; j < 7; j++) for (let k = 0; k < 4; k++) area(c, [x + 24 + k * 10, 82 + j * 11, x + 29 + k * 10, 76.5 + j * 11, x + 34 + k * 10, 82 + j * 11, x + 29 + k * 10, 87.5 + j * 11], ['#a87c80', '#8a9ab0', '#b09c78', '#84a090'][(j * 2 + k) % 4])
      rect(c, x + 43, 50, 2, 108, '#bab09e')
      // tapestry: a heraldic tree, no letters
      rect(c, x + 96, 44, 46, 3, '#8c7258')
      rect(c, x + 99, 47, 40, 98, '#a07a76')
      rect(c, x + 102, 50, 34, 90, '#ac8a80')
      line(c, [x + 119, 128, x + 119, 84], 2.4, '#8c7466')
      for (const [q, y] of [[-8, 92], [8, 92], [0, 78], [-10, 106], [10, 106]] as const) {
        c.beginPath()
        c.arc(x + 119 + q, y, 7, 0, Math.PI * 2)
        c.fillStyle = '#94967c'
        c.fill()
      }
      for (let k = 0; k < 8; k++) rect(c, x + 100 + k * 5, 145, 2.4, 5, '#c0a474')
    }
    // oak dado in two tiers
    rect(c, 0, 170, PANEL_W, 216, '#94785f')
    rect(c, 0, 168, PANEL_W, 5, '#b0917a')
    rect(c, 0, 173, PANEL_W, 1.4, '#765e4c')
    for (let x = 0; x < PANEL_W; x += 40) for (const [y, h] of [[182, 56], [246, 62]] as const) {
      rect(c, x + 5, y, 30, h, '#876c56')
      rect(c, x + 7, y + 2, 28, h - 2, '#9c8067')
      rect(c, x + 7, y + 2, 28, 1.2, '#b0917a')
      area(c, [x + 21, y + 10, x + 29, y + h / 2, x + 21, y + h - 10, x + 13, y + h / 2], '#92765e')
    }
    rect(c, 0, 316, PANEL_W, 70, '#7a6352')
  },
}

/** wall tone above the panel, and the pillar's body / lit edge / shaded edge */
const TONE: Record<Kind, readonly [string, string, string, string]> = {
  arcade: ['#a9bcc6', '#cfbcaa', '#e6dac8', '#a08d7c'],
  metro: ['#a3b1c8', '#94a3bd', '#bcc8da', '#77879f'],
  museum: ['#776b69', '#897b74', '#a59484', '#5e5252'],
  brickhall: ['#ad8e88', '#c2a89e', '#dccabe', '#8f7472'],
  station: ['#b4ccd0', '#cecbbb', '#e2dfd0', '#a2a094'],
  vault: ['#8e8078', '#a4958a', '#bcad9e', '#73675f'],
  minster: ['#aaa998', '#bcbba8', '#d2d1bc', '#8f8e82'],
  attic: ['#b49c8c', '#a48878', '#c4aa98', '#8c766e'],
  path: ['#d0c2aa', '#c2b49c', '#e8dcc4', '#a89a86'],
  distillery: ['#93706c', '#7c6668', '#988082', '#644e50'],
  castle: ['#a49a8c', '#b0a694', '#ccc2ae', '#857b6e'],
  nave: ['#8a6a60', '#a8806a', '#cca684', '#74544e'],
  temple: ['#7a4a46', '#96483e', '#c08258', '#5e302e'],
  bigtop: ['#6e3a48', '#8a5a44', '#c49a62', '#4a2838'],
  dungeon: ['#3c4a4a', '#465654', '#64786e', '#263434'],
  bazaar: ['#a08068', '#7c5a4a', '#b89070', '#5c4038'],
  falls: ['#b8a4b0', '#7c7884', '#a09aa4', '#5c5866'],
}

/** Draws a level's indoor walls into the back buffer, already moved to world space. One instance per renderer. */
export class IndoorWalls {
  private runs = new WeakMap<World, WallRun[]>()
  private panels = new Map<Kind, HTMLCanvasElement>()

  runsOf(w: World, city: CityKey): readonly WallRun[] {
    let r = this.runs.get(w)
    if (!r) this.runs.set(w, (r = wallRuns(w, city)))
    return r
  }

  /** the canvases are gone after a GPU reset */
  clear() {
    this.panels.clear()
  }

  /** one painter per room picture of the city, for the renderer's warm-up */
  warmers(w: World, city: CityKey) {
    return [...new Set(this.runsOf(w, city).map((r) => r.kind))].map((kind) => () => void this.panel(kind))
  }

  private panel(kind: Kind) {
    let cv = this.panels.get(kind)
    if (!cv) {
      cv = document.createElement('canvas')
      cv.width = PANEL_W * K
      cv.height = PANEL_H * K
      const c = cv.getContext('2d')!
      c.scale(K, K)
      PANEL[kind](c)
      this.panels.set(kind, cv)
    }
    return cv
  }

  /**
   * Clips to the city view around the walls, for what belongs outdoors but is painted after them (dusk sky, falling snow).
   * `k`: target pixels per world px, `W` x `H`: the target's size. The caller saves and restores.
   */
  clipOutside(c: Ctx, w: World, city: CityKey, cx: number, cy: number, k: number, W: number, H: number) {
    const seen = this.runsOf(w, city).filter((r) => (r.b + 1) * T > cx && r.a * T < cx + W / k)
    if (!seen.length) return
    c.beginPath()
    c.rect(0, 0, W, H)
    for (const r of seen) {
      const y = r.top < 0 ? -OVER : r.top * T
      c.rect((r.a * T - cx) * k, (y - cy) * k, (r.b + 1 - r.a) * T * k, (w.rows * T - y) * k)
    }
    c.clip('evenodd')
  }

  draw(b: Ctx, w: World, city: CityKey, cx: number, vw: number) {
    for (const r of this.runsOf(w, city)) {
      const x0 = r.a * T
      const x1 = (r.b + 1) * T
      if (x1 <= cx || x0 >= cx + vw) continue
      const [over, body, lit, dark] = TONE[r.kind]
      const cv = this.panel(r.kind)
      const y0 = Math.max(0, r.top) * T
      const from = Math.max(x0, Math.floor(cx) - 1)
      const to = Math.min(x1, Math.ceil(cx + vw) + 1)
      const smooth = b.imageSmoothingEnabled
      b.imageSmoothingEnabled = true
      // panels stand on the world's grid, so neighbouring runs of one room continue the same picture
      for (let x = from; x < to; ) {
        const u = x % PANEL_W
        const n = Math.min(PANEL_W - u, to - x)
        b.drawImage(cv, u * K, y0 * K, n * K, (PANEL_H - y0) * K, x, y0, n, PANEL_H - y0)
        x += n
      }
      b.imageSmoothingEnabled = smooth
      if (r.top < 0) rect(b, from, -OVER, to - from, OVER + 0.5, over)
      const top = r.top < 0 ? -OVER : y0
      for (const [on, x] of [[r.ends[0], x0], [r.ends[1], x1 - 9]] as const) {
        if (!on || x > cx + vw || x + 9 < cx) continue
        rect(b, x, top, 9, PANEL_H - top, body)
        rect(b, x, top, 1.6, PANEL_H - top, lit)
        rect(b, x + 7.4, top, 1.6, PANEL_H - top, dark)
      }
    }
  }
}
