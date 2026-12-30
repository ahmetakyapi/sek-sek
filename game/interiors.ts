/**
 * Indoor back walls for part of a road (a metro station, a museum hall, a shopping arcade): painted behind the walked ground and the
 * decor, in front of the city view. A whole-level interior is `LevelDef.indoor`; this is for single parts of an outdoor road.
 *
 * Where the wall stands is read from the map, never from column numbers, so a road can still be edited: the room is given by its part,
 * `roofed` rooms cover the columns whose top row is solid, `hall` rooms cover everything between the part's outer full-height walls.
 * `under` rooms cover what lies below the longest roof slab hanging in the part's upper half (its columns, from the slab down).
 * `tide` rooms are cellars below the waterline: the columns of the part's tide water, from its highest row down.
 * `show` rooms run from the part's first outer wall to the end of its last spike pit (a circus tent before an open street).
 * `stage` rooms stand between the part's first and last upside-down gate (the puppet theatre).
 * `lid` rooms lie below the first level echo gate (the museum's glass-topped pool).
 * `well` rooms line every shaft under a memory-stone cover, and the tide tunnel between them.
 * In a hall a hanging shaft (at most `SHAFT_W` columns between two walls for `SHAFT_ROWS` rows) keeps the open sky.
 *
 * Each kind is one repeating panel, painted once into a cached canvas; a frame costs one drawImage per visible panel. Pale and low in
 * contrast on purpose: stones, spikes and people must read in front of it.
 *
 * New room: a painter in `PANEL` (PANEL_W x PANEL_H world px, seamless left to right, the ground line at y = 320) and a line in `ROOMS`.
 */
import { BREATH_L, BREATH_R, DOOR, ECHO_GATE, EMPTY, MEM_FAKE, MEM_REAL, SOLID, SPIKE_UP, TIDE, type World } from './sim'
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D
type Kind = 'beerpipe' | 'mirrorhall' | 'wellhouse' | 'rauzagate' | 'calle' | 'silvermine' | 'morisco' | 'operahouse' | 'mercado' | 'cloudforest' | 'laube' | 'zytglogge' | 'giltnave' | 'glassworks' | 'arcade' | 'metro' | 'museum' | 'brickhall' | 'station' | 'vault' | 'minster' | 'attic' | 'path' | 'distillery' | 'castle' | 'falls' | 'nave' | 'temple' | 'dungeon' | 'bazaar' | 'bigtop' | 'spina' | 'portico' | 'sgraffito' | 'baptistery' | 'campanile' | 'collider' | 'atelier' | 'cathedral' | 'globe' | 'puquio' | 'saltsalon' | 'lavacave' | 'belltower' | 'claypit' | 'afang' | 'poolhall' | 'concourse' | 'chapel' | 'orbit' | 'minibooks' | 'maiden' | 'toyhall' | 'clockshop' | 'durer' | 'deepwell' | 'flue' | 'carillon' | 'goldleaf' | 'ninjadera' | 'museum21' | 'glasspool' | 'mogaocave' | 'scrollcave' | 'apsaras' | 'courthall' | 'planetarium' | 'undercity' | 'icehall' | 'geodome' | 'hotpot' | 'watercastle' | 'batikshed' | 'bowlhall' | 'batucave' | 'cistern' | 'galleria' | 'longroom' | 'blackpool' | 'bathhouse' | 'puppetstage' | 'mercat' | 'silkhall' | 'fallas' | 'belfry'

const T = 16
const PANEL_W = 320
const PANEL_H = 384
const K = 2
/** a hall's wall goes on above the map's top row, as far as the camera can see */
const OVER = 40 * T
const SHAFT_W = 5
const SHAFT_ROWS = 6
const BLOCK_ROWS = 8

interface Room {
  /** road part (0 = the first), or the square road */
  part: number | 'square'
  kind: Kind
  span: 'roofed' | 'hall' | 'under' | 'tide' | 'show' | 'well' | 'lid' | 'stage'
  /** a shaft inside this hall is part of the room: no open sky */
  closed?: boolean
  /** the hall begins at the part's first column, wall or not (it opens out of the room before it) */
  porch?: boolean
  /** the hall begins at the ledge under the part's first flag: the street before it stays open */
  flagIn?: boolean
  /** how many walls at the part's end are yard walls: the hall ends at the wall before them */
  yard?: number
  /** the hall runs on to the part's last column: its far wall is the block the road climbs onto */
  deep?: boolean
  /** the hall ends with the part's last tall block that stands on the ground; the steps down from it are outdoors */
  block?: boolean
  /** first row of a hall that does not reach the sky (a tower with its top cut open) */
  crown?: number
  /** the square's hall ends before the boss arena, which stays outdoors */
  arenaOut?: boolean
}

const ROOMS: Partial<Record<CityKey, readonly Room[]>> = {
  brugge: [{ part: 3, kind: 'beerpipe', span: 'hall', closed: true, porch: true, deep: true }],
  guanajuato: [
    { part: 2, kind: 'calle', span: 'roofed' },
    { part: 3, kind: 'silvermine', span: 'roofed' },
    { part: 'square', kind: 'morisco', span: 'hall', closed: true, porch: true, arenaOut: true },
  ],
  agra: [
    { part: 4, kind: 'mirrorhall', span: 'roofed' },
    { part: 5, kind: 'wellhouse', span: 'roofed' },
    { part: 6, kind: 'rauzagate', span: 'roofed' },
  ],
  sanjose: [
    { part: 0, kind: 'operahouse', span: 'hall', closed: true, porch: true },
    { part: 1, kind: 'mercado', span: 'roofed' },
    // not a room: the trunks of the cloud forest stand behind the whole square
    { part: 'square', kind: 'cloudforest', span: 'hall', closed: true, arenaOut: true },
  ],
  valletta: [{ part: 4, kind: 'giltnave', span: 'roofed' }],
  karlovyvary: [{ part: 'square', kind: 'glassworks', span: 'hall', closed: true, arenaOut: true }],
  bern: [
    { part: 1, kind: 'laube', span: 'roofed' },
    { part: 'square', kind: 'zytglogge', span: 'hall', closed: true, arenaOut: true },
  ],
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
  pisa: [
    { part: 0, kind: 'spina', span: 'roofed' },
    { part: 1, kind: 'portico', span: 'roofed' },
    { part: 2, kind: 'sgraffito', span: 'hall', closed: true },
    { part: 4, kind: 'baptistery', span: 'hall', closed: true, yard: 1 },
    { part: 5, kind: 'campanile', span: 'hall', closed: true, yard: 2 },
  ],
  nazca: [{ part: 2, kind: 'puquio', span: 'well' }],
  baku: [
    { part: 1, kind: 'minibooks', span: 'roofed' },
    { part: 3, kind: 'maiden', span: 'hall', closed: true, crown: 4 },
  ],
  houston: [
    { part: 1, kind: 'poolhall', span: 'roofed' },
    { part: 2, kind: 'concourse', span: 'roofed' },
    { part: 4, kind: 'chapel', span: 'roofed' },
    // not a room: the Earth stands behind the whole square
    { part: 'square', kind: 'orbit', span: 'hall', closed: true },
  ],
  dunhuang: [
    { part: 4, kind: 'mogaocave', span: 'hall', closed: true, porch: true },
    { part: 5, kind: 'scrollcave', span: 'hall', closed: true, porch: true },
    { part: 6, kind: 'apsaras', span: 'roofed' },
  ],
  kanazawa: [
    { part: 2, kind: 'goldleaf', span: 'hall', closed: true, deep: true },
    { part: 6, kind: 'ninjadera', span: 'hall', closed: true },
    { part: 'square', kind: 'museum21', span: 'hall', closed: true, arenaOut: true },
    { part: 'square', kind: 'glasspool', span: 'lid' },
  ],
  sian: [
    { part: 1, kind: 'belltower', span: 'under' },
    { part: 4, kind: 'claypit', span: 'roofed' },
    { part: 5, kind: 'afang', span: 'hall', closed: true },
  ],
  uyuni: [
    { part: 1, kind: 'saltsalon', span: 'roofed' },
    { part: 5, kind: 'lavacave', span: 'roofed' },
  ],
  nurnberg: [
    { part: 1, kind: 'toyhall', span: 'show' },
    { part: 2, kind: 'clockshop', span: 'roofed' },
    // Durer House: the tall half under the roof, and the lower half up to the chimney
    { part: 4, kind: 'durer', span: 'roofed' },
    { part: 4, kind: 'durer', span: 'hall', closed: true, porch: true, crown: 5 },
    { part: 5, kind: 'deepwell', span: 'under' },
    { part: 6, kind: 'flue', span: 'roofed' },
    { part: 'square', kind: 'carillon', span: 'hall', closed: true, arenaOut: true },
  ],
  cenevre: [
    { part: 2, kind: 'atelier', span: 'roofed' },
    { part: 3, kind: 'cathedral', span: 'hall', closed: true, porch: true },
    { part: 5, kind: 'collider', span: 'under' },
    { part: 'square', kind: 'globe', span: 'hall', closed: true, arenaOut: true },
  ],
  napoli: [
    { part: 3, kind: 'cistern', span: 'hall', closed: true, porch: true, deep: true },
    // the last steps before the arena are outdoors again
    { part: 'square', kind: 'galleria', span: 'hall', closed: true, arenaOut: true, yard: 1 },
  ],
  dublin: [
    { part: 2, kind: 'longroom', span: 'hall', closed: true, porch: true, deep: true },
    { part: 'square', kind: 'blackpool', span: 'hall', closed: true, arenaOut: true },
  ],
  valensiya: [
    { part: 0, kind: 'mercat', span: 'hall', closed: true, flagIn: true, deep: true },
    { part: 1, kind: 'silkhall', span: 'hall', closed: true, porch: true, block: true },
    { part: 3, kind: 'fallas', span: 'hall', closed: true, porch: true, block: true },
    { part: 'square', kind: 'belfry', span: 'hall', closed: true, arenaOut: true, block: true },
  ],
  tiflis: [
    { part: 0, kind: 'bathhouse', span: 'roofed' },
    { part: 4, kind: 'puppetstage', span: 'stage' },
  ],
  losangeles: [
    { part: 3, kind: 'courthall', span: 'hall', closed: true, porch: true, deep: true },
    // the hill road after the dome is outdoors
    { part: 5, kind: 'planetarium', span: 'hall', closed: true, yard: 1 },
  ],
  montreal: [
    { part: 2, kind: 'undercity', span: 'hall', closed: true, porch: true, deep: true },
    { part: 5, kind: 'icehall', span: 'hall', closed: true, porch: true, deep: true },
    { part: 'square', kind: 'geodome', span: 'hall', closed: true, arenaOut: true },
  ],
  chongqing: [{ part: 4, kind: 'hotpot', span: 'hall', closed: true, porch: true, deep: true }],
  yogyakarta: [
    { part: 2, kind: 'watercastle', span: 'roofed' },
    { part: 3, kind: 'batikshed', span: 'hall', closed: true, porch: true, deep: true },
  ],
  kualalumpur: [
    { part: 2, kind: 'bowlhall', span: 'hall', closed: true, porch: true, deep: true },
    // the painted stairs stand outdoors, the cave is wherever the map has a roof
    { part: 5, kind: 'batucave', span: 'roofed' },
  ],
}

/** duvarı parça numarasına bağlı şehir: `levels.ts` kaydında `parts` yoksa duvar sessizce çizilmez (city-check bakar) */
export const needsParts = (city: CityKey) => !!ROOMS[city]?.some((r) => typeof r.part === 'number' && r.part > 0)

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

/** rows of solid ground standing on the map's bottom in this column */
function standing(w: World, tx: number): number {
  let rows = 0
  while (rows < w.rows && w.raw(tx, w.rows - 1 - rows) === SOLID) rows++
  return rows
}

/** left end of the ledge under the first flag of columns from..to (`from` when there is no flag) */
function flagLedge(w: World, from: number, to: number): number {
  for (let tx = from; tx <= to; tx++) {
    const ty = w.level.map.findIndex((row) => row[tx] === 'F')
    if (ty < 0) continue
    while (tx > from && w.raw(tx - 1, ty + 1) === SOLID) tx--
    return tx
  }
  return from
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

/** top row of a covered well's lining in column tx: below its memory-stone cover, or from the tide's highest row; -1: open country */
function wellTop(w: World, tx: number): number {
  for (let ty = 0; ty < w.rows; ty++) {
    const t = w.raw(tx, ty)
    if (t === MEM_REAL || t === MEM_FAKE) return ty + 1
    if (t === TIDE) return ty
  }
  return -1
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
    if (room.span === 'lid') {
      const lid = (tx: number, ty: number) => w.raw(tx, ty) === ECHO_GATE && (w.raw(tx - 1, ty) === ECHO_GATE || w.raw(tx + 1, ty) === ECHO_GATE)
      for (let ty = 0; ty < w.rows; ty++) {
        let a = from
        while (a <= to && !lid(a, ty)) a++
        if (a > to) continue
        let b = a
        while (b < to && lid(b + 1, ty)) b++
        // the gate rests on the shelf beside the pool: the water stops at the shelf's wall
        while (b > a && w.raw(b, ty + 4) === SOLID) b--
        out.push({ a, b, top: ty + 1, kind: room.kind, ends: [false, false] })
        break
      }
      continue
    }
    if (room.span === 'stage') {
      const gate = (tx: number) => w.level.map.some((row) => row[tx] === 'à')
      while (from < to && !gate(from)) from++
      while (to > from && !gate(to)) to--
      if (to - from >= 8) out.push({ a: from, b: to, top: -1, kind: room.kind, ends: [true, true] })
      continue
    }
    if (room.span === 'well') {
      for (let tx = from; tx <= to; tx++) {
        const a = tx
        const y = wellTop(w, tx)
        while (tx < to && wellTop(w, tx + 1) === y) tx++
        if (y >= 0) out.push({ a, b: tx, top: y, kind: room.kind, ends: [false, false] })
      }
      continue
    }
    if (room.flagIn) from = flagLedge(w, from, to)
    else if (!room.porch) while (from < to && !hallEdge(w, from)) from++
    if (room.span === 'show') {
      const pit = (tx: number) => Array.from({ length: w.rows }, (_, ty) => w.raw(tx, ty)).includes(SPIKE_UP)
      while (to > from && !pit(to)) to--
      if (to - from >= 8) out.push({ a: from, b: to, top: -1, kind: room.kind, ends: [true, true] })
      continue
    }
    if (room.arenaOut && w.boss) to = Math.min(to, Math.floor(w.boss.min / T) - 4)
    if (room.block) while (to > from && standing(w, to) < BLOCK_ROWS) to--
    else if (!room.deep && !(room.arenaOut && w.boss)) while (to > from && !hallEdge(w, to)) to--
    for (let k = room.yard ?? 0; k > 0; k--) {
      while (to > from && hallEdge(w, to)) to--
      while (to > from && !hallEdge(w, to)) to--
    }
    if (to - from < 8) continue
    const feet: number[] = []
    for (let tx = from; tx <= to; tx++) feet.push(room.closed ? -1 : shaftFoot(w, tx))
    for (let tx = from; tx <= to; tx++) {
      const a = tx
      const foot = feet[tx - from]
      while (tx < to && feet[tx + 1 - from] === foot) tx++
      out.push({ a, b: tx, top: foot < 0 ? (room.crown ?? -1) : foot + 1, kind: room.kind, ends: [foot < 0, foot < 0] })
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
/** one scallop of an awning: straight sides from y, round foot */
const portalDown = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x + w, y)
  c.lineTo(x + w, y + h - w / 2)
  c.arc(x + w / 2, y + h - w / 2, w / 2, 0, Math.PI)
  c.closePath()
  c.fillStyle = col
  c.fill()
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

/** cusped Mughal arch: springing line at y, half width q, foot at y + h */
const mughal = (c: Ctx, x: number, y: number, q: number, h: number, col: string) => {
  c.beginPath()
  c.moveTo(x - q, y + h)
  c.lineTo(x - q, y)
  c.quadraticCurveTo(x - q, y - q * 0.8, x, y - q * 1.24)
  c.quadraticCurveTo(x + q, y - q * 0.8, x + q, y)
  c.lineTo(x + q, y + h)
  c.closePath()
  c.fillStyle = col
  c.fill()
}

const PANEL: Record<Kind, (c: Ctx) => void> = {
  // under the cobbles of Bruges: a brick service tunnel and the brewery's long beer pipe, with sight glasses, clamps and small lamps
  beerpipe: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#746468')
    for (let j = 0; j < 32; j++) for (let k = -1; k < 16; k++) {
      const v = k < 0 || k > 13 ? 0.5 : dice(k + 3, j)
      rect(c, k * 21.333 + (j % 2) * 10.667 + 0.6, j * 12 + 0.6, 20.1, 10.8, v < 0.36 ? '#7e6a6a' : v < 0.74 ? '#88726e' : '#927a72')
    }
    // vault ribs
    for (const x of [0, 160]) {
      rect(c, x + 66, 0, 28, 316, '#8e8684')
      rect(c, x + 66, 0, 3, 316, '#aaa09a')
      rect(c, x + 91, 0, 3, 316, '#665c64')
      for (let y = 14; y < 316; y += 26) rect(c, x + 66, y, 28, 1.4, '#6e646a')
    }
    // the pipe and its thinner return line
    for (const [y, h] of [[96, 26], [206, 26]] as const) {
      rect(c, 0, y, PANEL_W, h, '#7f8e92')
      rect(c, 0, y + 3, PANEL_W, 4, '#bccaca')
      rect(c, 0, y + h - 6, PANEL_W, 6, '#5c686e')
      rect(c, 0, y + h + 10, PANEL_W, 7, '#a07450')
      rect(c, 0, y + h + 11, PANEL_W, 1.6, '#d0a478')
      for (const x of [20, 140, 180, 300]) {
        rect(c, x - 5, y - 3, 10, h + 6, '#66747a')
        rect(c, x - 5, y - 3, 2, h + 6, '#a4b2b4')
        rect(c, x - 2, y + h + 3, 4, 17, '#565e66')
      }
      // sight glass: amber beer with a line of foam and bubbles
      const x = y < 150 ? 214 : 54
      rect(c, x, y + 3, 52, h - 6, '#4e5a60')
      rect(c, x + 3, y + 5, 46, h - 10, '#d09a48')
      rect(c, x + 3, y + 5, 46, 3.4, '#f4e6c4')
      for (let k = 0; k < 7; k++) rect(c, x + 7 + k * 6, y + 11 + dice(k, y) * 6, 1.8, 1.8, '#f0cc84')
    }
    for (const x of [40, 200]) {
      pool(c, x, 172, 34, 28, '255,214,140', 0.09)
      rect(c, x - 4, 160, 8, 3, '#565058')
      rect(c, x - 3, 163, 6, 9, '#f4d694')
    }
    rect(c, 0, 316, PANEL_W, 70, '#5a5058')
  },
  // the mirror palace after dusk: rosy plaster, niches with a lamp in each, faint sprays of mirror glass between them
  mirrorhall: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#7c6270')
    const spray = (x: number, y: number, r: number, a: string) => {
      for (let k = 0; k < 8; k++) {
        const u = Math.cos((k * Math.PI) / 4)
        const v = Math.sin((k * Math.PI) / 4)
        line(c, [x + u * r * 0.3, y + v * r * 0.3, x + u * r * 0.78, y + v * r * 0.78], 0.9, '#98807c')
        area(c, [x + u * r, y + v * r - 3, x + u * r + 3, y + v * r, x + u * r, y + v * r + 3, x + u * r - 3, y + v * r], k & 1 ? '#a89c9c' : '#a08c7c')
      }
      c.beginPath()
      c.arc(x, y, r * 0.2, 0, Math.PI * 2)
      c.fillStyle = a
      c.fill()
    }
    for (let k = 0; k < 8; k++) {
      spray(k * 40 + 20, 62, 13, '#b8acac')
      spray(k * 40 + 20, 102, 13, '#a89c9c')
    }
    for (const y of [38, 122, 214]) {
      rect(c, 0, y, PANEL_W, 5, '#988078')
      rect(c, 0, y, PANEL_W, 1.4, '#b89c84')
    }
    for (let i = 0; i < 4; i++) {
      const x = i * 80 + 40
      // upper lamp niches, three to a bay
      for (const d of [-24, 0, 24]) {
        mughal(c, x + d, 156, 9.6, 48, '#947a7c')
        mughal(c, x + d, 157, 7.6, 46, '#624c60')
        pool(c, x + d, 186, 13, 17, '255,206,130', 0.1)
        rect(c, x + d - 1.4, 192, 2.8, 11, '#c8b08c')
        area(c, [x + d - 1.5, 192, x + d, 185, x + d + 1.5, 192], '#f0cc88')
      }
      // the great arches below, one opening behind another
      mughal(c, x, 252, 32, 64, '#a48c84')
      mughal(c, x, 253, 28, 63, '#6a5266')
      mughal(c, x, 266, 20, 50, '#7e6674')
      mughal(c, x, 268, 17, 48, '#58445a')
      for (const d of [-22, -12, 12, 22]) {
        c.beginPath()
        c.arc(x + d, 252 - (Math.abs(d) < 20 ? 22 : 9), 3.4, 0, Math.PI * 2)
        c.fillStyle = '#a48c84'
        c.fill()
      }
      pool(c, x, 290, 22, 26, '255,206,130', 0.06)
    }
    for (let i = 0; i <= 4; i++) {
      const x = i * 80
      rect(c, x - 5, 219, 10, 97, '#907878')
      rect(c, x - 5, 219, 2.4, 97, '#ac9488')
      for (let y = 228; y < 310; y += 13) area(c, [x, y - 4, x + 2.8, y, x, y + 4, x - 2.8, y], '#b4a4a0')
      rect(c, x - 8, 310, 16, 6, '#ac9488')
    }
    rect(c, 0, 0, PANEL_W, 38, '#54424e')
    for (let k = 0; k < 16; k++) area(c, [k * 20 + 10, 8, k * 20 + 18, 19, k * 20 + 10, 30, k * 20 + 2, 19], '#66525c')
    rect(c, 0, 0, PANEL_W, 2, '#8c7474')
    rect(c, 0, 316, PANEL_W, 70, '#483848')
  },
  // the house of the water lift: cool lime-washed vaults, a wooden gear wheel with its row of pots, a bright door to the ox path
  wellhouse: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#8c9890')
    for (let j = 0; j < 20; j++) for (let k = 0; k < 12; k++) {
      const v = dice(k, j)
      if (v > 0.62) rect(c, k * 26.67 + (j % 2) * 9, 30 + j * 14.6, 16, 5, v > 0.82 ? '#98a49a' : '#828e88')
    }
    for (let i = 0; i < 2; i++) {
      const x = i * 160 + 80
      mughal(c, x, 128, 62, 188, '#a4b0a2')
      mughal(c, x, 130, 55, 186, '#707c7c')
      if (i) {
        // open door: haze, a neem tree and the path the oxen walked down
        mughal(c, x, 150, 42, 166, '#c0ccc0')
        area(c, [x - 42, 316, x - 42, 276, x + 42, 262, x + 42, 316], '#b0b498')
        for (const [dx, dy, q] of [[-14, 236, 13], [0, 222, 17], [15, 234, 14]] as const) {
          c.beginPath()
          c.arc(x + dx, dy, q, 0, Math.PI * 2)
          c.fillStyle = '#a0b498'
          c.fill()
        }
        line(c, [x, 238, x + 1, 270], 4, '#8c8878')
      } else {
        // the lifting wheel
        const gear = (gx: number, gy: number, r: number, n: number) => {
          for (let k = 0; k < n; k++) {
            const a = (k / n) * Math.PI * 2
            line(c, [gx + Math.cos(a) * r, gy + Math.sin(a) * r, gx + Math.cos(a) * (r + 6), gy + Math.sin(a) * (r + 6)], 3.4, '#8c7c6c')
          }
          c.beginPath()
          c.arc(gx, gy, r - 2, 0, Math.PI * 2)
          c.lineWidth = 6
          c.strokeStyle = '#988878'
          c.stroke()
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI + 0.3
            line(c, [gx - Math.cos(a) * r, gy - Math.sin(a) * r, gx + Math.cos(a) * r, gy + Math.sin(a) * r], 3, '#988878')
          }
          c.beginPath()
          c.arc(gx, gy, 5, 0, Math.PI * 2)
          c.fillStyle = '#a89884'
          c.fill()
        }
        gear(x, 194, 32, 18)
        line(c, [x - 32, 196, x - 32, 316], 1.6, '#a89884')
        line(c, [x + 32, 196, x + 32, 316], 1.6, '#a89884')
        for (let k = 0; k < 4; k++) for (const s of [-1, 1]) area(c, [x + s * 32 - 6, 216 + k * 25, x + s * 32 + 6, 216 + k * 25, x + s * 32 + 4, 229 + k * 25, x + s * 32 - 4, 229 + k * 25], '#a08474')
      }
      rect(c, x + 72, 0, 16, 316, '#98a498')
      rect(c, x + 72, 0, 3, 316, '#b4beb0')
      rect(c, x + 84, 0, 4, 316, '#7c8884')
    }
    rect(c, 0, 0, 8, 316, '#98a498')
    rect(c, 4, 0, 4, 316, '#7c8884')
    rect(c, 0, 0, PANEL_W, 26, '#66726e')
    rect(c, 0, 22, PANEL_W, 5, '#a4b0a2')
    rect(c, 0, 0, PANEL_W, 2, '#8c9890')
    rect(c, 0, 308, PANEL_W, 8, '#a4b0a2')
    rect(c, 0, 316, PANEL_W, 70, '#525e5c')
  },
  // inside the great gate: a net of white ribs across the vault, bands of script-free geometry, one tall arch full of white daylight
  rauzagate: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#aca0ac')
    // ribbed net vault
    for (let j = 0; j < 4; j++) for (let k = -2; k < 8; k++) {
      const x = k * 40 + (j % 2) * 20
      const y = 8 + j * 27
      area(c, [x + 20, y, x + 40, y + 27, x + 20, y + 54, x, y + 27], (j + k) % 2 ? '#b4a8b2' : '#a498a6')
    }
    for (let k = -4; k < 12; k++) {
      line(c, [k * 40, 8, k * 40 + 80, 116], 2, '#c8bcc0')
      line(c, [k * 40 + 80, 8, k * 40, 116], 2, '#c8bcc0')
    }
    // chevron band
    rect(c, 0, 116, PANEL_W, 18, '#bcb0b6')
    for (let k = 0; k < 20; k++) line(c, [k * 16, 130, k * 16 + 8, 120, k * 16 + 16, 130], 2.4, '#8c8090')
    for (const y of [114, 134]) rect(c, 0, y, PANEL_W, 2, '#d4c8c8')
    for (let i = 0; i < 2; i++) {
      const x = i * 160 + 80
      rect(c, x - 58, 144, 116, 172, '#b8acb4')
      rect(c, x - 58, 144, 116, 2, '#d4c8c8')
      for (const s of [-1, 1]) rect(c, x + s * 55 - 1, 146, 2, 170, '#cfc3c6')
      mughal(c, x, 210, 44, 106, '#d0c4c8')
      if (i) {
        mughal(c, x, 212, 39, 104, '#908494')
        mughal(c, x, 226, 27, 90, '#a89ca8')
        for (let j = 0; j < 7; j++) for (let k = -2; k < 3; k++) area(c, [x + k * 9 + (j % 2) * 4.5, 226 + j * 11, x + k * 9 + 3 + (j % 2) * 4.5, 231 + j * 11, x + k * 9 + (j % 2) * 4.5, 236 + j * 11, x + k * 9 - 3 + (j % 2) * 4.5, 231 + j * 11], '#8c8090')
      } else {
        mughal(c, x, 212, 39, 104, '#d0c8cc')
        mughal(c, x, 216, 32, 100, '#dcd6d2')
        pool(c, x, 262, 40, 52, '255,252,240', 0.16)
      }
      // flowers in the shoulders of the arch
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
        c.beginPath()
        c.arc(x + s * 42 + Math.cos(k * 1.047) * 4, 164 + Math.sin(k * 1.047) * 4, 2.6, 0, Math.PI * 2)
        c.fillStyle = k % 2 ? '#a08890' : '#90a09c'
        c.fill()
      }
      rect(c, x + 70, 138, 20, 178, '#a498a6')
      rect(c, x + 70, 138, 3, 178, '#c4b8be')
      for (let y = 152; y < 306; y += 20) area(c, [x + 80, y - 7, x + 85, y, x + 80, y + 7, x + 75, y], '#c8bcc0')
    }
    rect(c, 0, 138, 10, 178, '#a498a6')
    for (let y = 152; y < 306; y += 20) area(c, [0, y - 7, 5, y, 0, y + 7], '#c8bcc0')
    for (let y = 152; y < 306; y += 20) area(c, [PANEL_W, y - 7, PANEL_W - 5, y, PANEL_W, y + 7], '#c8bcc0')
    rect(c, 0, 0, PANEL_W, 8, '#8c8090')
    rect(c, 0, 308, PANEL_W, 8, '#c4b8be')
    rect(c, 0, 316, PANEL_W, 70, '#766a7c')
  },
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
  // a Mogao cave, lamp-dim: rows of tiny painted niches, a tall niche with halo rings round an empty lotus seat, cloud bands
  mogaocave: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#625060')
    for (let j = 0; j < 9; j++)
      for (let k = 0; k < 20; k++) {
        const x = k * 16 + 4
        const y = 8 + j * 16
        rect(c, x, y + 3, 8, 8, ['#745c60', '#605c70', '#5e6468'][(k + j) % 3])
        pool(c, x + 4, y + 3.4, 3.8, 3.6, '180,150,120', 0.09)
      }
    rect(c, 0, 156, PANEL_W, 10, '#5c5468')
    for (let k = 0; k < 20; k++) pool(c, k * 16 + 8, 161, 6, 3, '176,166,160', 0.1)
    for (const x of [0, 160]) {
      portal(c, x + 34, 218, 92, 102, '#7c6264')
      portal(c, x + 41, 221, 78, 99, '#52424e')
      for (const [r, col] of [[31, '#8a6a5c'], [27, '#5c6c70'], [23, '#8a6a5c'], [18, '#6c5054']] as const) {
        c.beginPath()
        c.arc(x + 80, 248, r, 0, Math.PI * 2)
        c.fillStyle = col
        c.fill()
      }
      // empty lotus seat
      rect(c, x + 58, 300, 44, 20, '#7c605a')
      for (let q = 0; q < 5; q++) portal(c, x + 57 + q * 9.4, 297, 8.4, 6, '#846862')
      // cloud scrolls between the niches
      for (const [dx, y, w] of [[-20, 186, 40], [-14, 206, 28], [-22, 272, 44]] as const) {
        if (x + dx < 0) line(c, [x + dx + PANEL_W, y, PANEL_W + 2, y - 3], 5, '#6a6c70')
        line(c, [x + dx, y, x + dx + w * 0.3, y - 4, x + dx + w * 0.7, y - 4, x + dx + w, y], 5, '#6a6c70')
      }
    }
    pool(c, 80, 262, 70, 60, '255,206,140', 0.05)
    pool(c, 240, 262, 70, 60, '255,206,140', 0.05)
    rect(c, 0, 320, PANEL_W, 64, '#54424c')
  },
  // the Library Cave: racks to the ceiling, quiet round ends of scrolls and cloth bundles, a reading lamp's glow
  scrollcave: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#565e6c')
    for (let j = 0; j < 10; j++)
      for (let k = 0; k < 4; k++) {
        const x = k * 80
        const y = j * 32
        rect(c, x + 5, y + 4, 75, 28, '#48505f')
        if (dice(k + j * 4, 21) > 0.62) {
          rect(c, x + 14, y + 16, 56, 16, dice(k + j * 4, 22) > 0.5 ? '#5c6c74' : '#6c5c64')
          for (const q of [24, 54]) rect(c, x + q, y + 16, 2.4, 16, '#8a7c74')
        } else
          for (let q = 0; q < 7; q++) {
            if (dice(q + j * 7 + k * 70, 23) < 0.2) continue
            pool(c, x + 13 + q * 10, y + 27, 4.6, 4.6, '188,176,158', 0.17)
          }
        rect(c, x, y, 5, 32, '#646c78')
        rect(c, x, y, 80, 4, '#6a727e')
        rect(c, x, y, 80, 0.8, '#8a929a')
      }
    pool(c, 160, 236, 90, 74, '255,214,150', 0.06)
    rect(c, 0, 320, PANEL_W, 64, '#444c5c')
  },
  // hall of the apsaras: a faded blue-grey wall; stylised flyers (a sweep of cloth, a hair knot, long ribbons, no face) drift between clouds and petals
  apsaras: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#7c84a8')
    rect(c, 0, 150, PANEL_W, 5, '#6c7498')
    rect(c, 0, 150, PANEL_W, 1, '#a8b0c8')
    const curve = (p: readonly number[], w: number, col: string) => {
      c.beginPath()
      c.moveTo(p[0], p[1])
      for (let q = 2; q < p.length; q += 6) c.bezierCurveTo(p[q], p[q + 1], p[q + 2], p[q + 3], p[q + 4], p[q + 5])
      c.lineWidth = w
      c.lineCap = 'round'
      c.strokeStyle = col
      c.stroke()
    }
    for (const [x, y, s, robe] of [[72, 208, 1, '#a08c90'], [232, 250, -1, '#7c9ca4'], [226, 84, 1, '#a08c90']] as const) {
      c.save()
      c.translate(x, y)
      c.scale(s, 1)
      // two ribbons stream back from the shoulders in the same slow wave
      curve([10, -6, 0, -26, -16, -26, -30, -18, -44, -10, -56, -14, -74, -28], 2.4, '#94a0b8')
      curve([6, 0, -8, 18, -24, 22, -40, 16, -54, 10, -64, 16, -82, 6], 2.4, '#a09c9c')
      area(c, [12, -6, 4, 3, -14, 9, -34, 8, -50, 14, -38, 2, -18, -3, 0, -9], robe)
      curve([8, -4, 18, 2, 24, -2, 30, -8], 2.6, '#c0b0a8')
      pool(c, 14, -10, 9, 9, '214,204,176', 0.1)
      pool(c, 14, -10, 4, 4.4, '206,190,180', 0.7)
      pool(c, 13, -15, 2.2, 2.2, '92,84,116', 0.7)
      c.restore()
    }
    for (const [x, y] of [[20, 270], [128, 176], [160, 286], [300, 186], [110, 60], [30, 110], [292, 120]] as const) for (const [a, b, r] of [[-9, 2, 6], [0, -1, 8], [9, 2, 6]] as const) pool(c, x + a, y + b, r, r * 0.7, '168,178,204', 0.22)
    for (let k = 0; k < 22; k++) pool(c, 4 + dice(k, 31) * 312, 164 + dice(k, 32) * 146, 1.8, 1.2, '214,196,180', 0.4)
    rect(c, 0, 316, PANEL_W, 68, '#646c92')
    rect(c, 0, 316, PANEL_W, 1.4, '#a8b0c8')
  },
  // Higashi Chaya: a gold-beater's teahouse: ochre-red walls, papered screens in lattice frames, squares of leaf drying on a rail
  goldleaf: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a4705a')
    for (const top of [-20, 108, 236]) {
      rect(c, 0, top, PANEL_W, 7, '#6c4240')
      rect(c, 0, top, PANEL_W, 1.2, '#b87c5c')
      for (let i = 0; i < 4; i++) {
        const x = i * 80
        if ((i + (top === 108 ? 1 : 0)) % 2) {
          // papered screen, lamp glow behind it
          rect(c, x + 8, top + 18, 64, 98, '#704644')
          rect(c, x + 11, top + 21, 58, 92, '#d4b48c')
          pool(c, x + 40, top + 62, 26, 34, '255,232,176', 0.16)
          for (const q of [22.6, 34.2, 45.8, 57.4]) rect(c, x + q, top + 21, 1, 92, '#947060')
          for (const q of [39, 58, 77, 96]) rect(c, x + 11, top + q, 58, 1, '#947060')
        } else {
          // rail with leaf squares, a shelf of tools
          rect(c, x + 6, top + 26, 68, 1.6, '#6c4240')
          for (let q = 0; q < 4; q++) {
            const y = top + 28 + (q % 2) * 2
            rect(c, x + 9 + q * 17, y, 12, 14, '#c89c4c')
            area(c, [x + 9 + q * 17, y, x + 18 + q * 17, y, x + 9 + q * 17, y + 10], '#dcb868')
          }
          rect(c, x + 10, top + 82, 60, 3, '#6c4240')
          for (const [q, w, h, col] of [[14, 11, 8, '#88584c'], [28, 7, 12, '#b48c60'], [39, 13, 6, '#c8a064'], [56, 9, 10, '#88584c']] as const) rect(c, x + q, top + 82 - h, w, h, col)
        }
        rect(c, x - 3, top + 7, 6, 122, '#7c4c46')
        rect(c, x - 3, top + 7, 1, 122, '#b07860')
      }
      rect(c, PANEL_W - 3, top + 7, 3, 122, '#7c4c46')
    }
    rect(c, 0, 318, PANEL_W, 66, '#6c4240')
  },
  // Myoryu-ji: smoked timber frames, dim plaster, narrow ladders of light through slats, trap hatches and a stair that stops at the ceiling
  ninjadera: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#8c746a')
    for (const top of [0, 128, 256]) {
      for (let i = 0; i < 4; i++) {
        const x = i * 80
        const kind = (i * 3 + top / 128) % 4
        rect(c, x + 4, top + 8, 72, 120, i % 2 ? '#93796e' : '#8a7068')
        if (kind === 0) {
          // slatted window: cool snow light
          rect(c, x + 18, top + 28, 44, 40, '#5c4644')
          rect(c, x + 21, top + 31, 38, 34, '#b4c4c8')
          for (let q = 0; q < 6; q++) rect(c, x + 24 + q * 6, top + 31, 2.4, 34, '#5c4644')
          area(c, [x + 21, top + 68, x + 59, top + 68, x + 72, top + 128, x + 30, top + 128], 'rgba(220,234,238,0.1)')
        } else if (kind === 1) {
          // blind stair: chest of drawers climbing to the beam
          for (let q = 0; q < 5; q++) {
            rect(c, x + 10 + q * 12, top + 108 - q * 18, 60 - q * 12, 18, '#6e524c')
            rect(c, x + 10 + q * 12, top + 108 - q * 18, 60 - q * 12, 1.4, '#a88474')
            rect(c, x + 14 + q * 12, top + 116 - q * 18, 5, 1.6, '#b8945c')
          }
        } else if (kind === 2) {
          // hanging scroll, a branch in one stroke
          rect(c, x + 28, top + 24, 24, 74, '#c4b094')
          rect(c, x + 26, top + 22, 28, 3, '#5c4644')
          rect(c, x + 26, top + 97, 28, 3, '#5c4644')
          line(c, [x + 34, top + 88, x + 40, top + 66, x + 37, top + 50, x + 45, top + 36], 1.6, '#7c6c68')
          for (const [a, b] of [[44, 48], [35, 60], [46, 40]]) pool(c, x + a, top + b, 2.4, 2.4, '190,92,84', 0.4)
        } else {
          // paper lamp in a niche
          rect(c, x + 24, top + 40, 32, 52, '#6e5652')
          pool(c, x + 40, top + 68, 26, 28, '255,214,140', 0.12)
          rect(c, x + 33, top + 54, 14, 26, '#e4c48c')
          for (const q of [54, 66, 78]) rect(c, x + 33, top + q, 14, 1.2, '#8c6858')
        }
        rect(c, x - 4, top + 8, 8, 120, '#5e4644')
        rect(c, x - 4, top + 8, 1.2, 120, '#94746a')
      }
      rect(c, PANEL_W - 4, top + 8, 4, 120, '#5e4644')
      rect(c, 0, top, PANEL_W, 8, '#5e4644')
      rect(c, 0, top, PANEL_W, 1.2, '#94746a')
    }
    rect(c, 0, 320, PANEL_W, 64, '#4c383c')
  },
  // 21st Century Museum: a round white building of glass; slim columns, the snowy garden beyond, a soft grid of daylight overhead
  museum21: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#ccd8dc')
    for (let y = 8; y < 132; y += 30) for (let x = 6; x < PANEL_W; x += 40) rect(c, x, y, 28, 20, '#dce6e6')
    rect(c, 0, 136, PANEL_W, 8, '#e4ecea')
    rect(c, 0, 143, PANEL_W, 1.4, '#a8bac4')
    rect(c, 0, 146, PANEL_W, 162, '#b4ccd4')
    // garden outside: drifts, round bare trees, a low hedge
    for (const [x, y, r] of [[34, 226, 24], [118, 236, 18], [196, 222, 26], [286, 234, 20]] as const) {
      rect(c, x - 1.4, y, 2.8, 70, '#8ca4ac')
      pool(c, x, y, r, r, '142,170,176', 0.26)
    }
    c.beginPath()
    c.moveTo(0, 282)
    for (let x = 0; x <= PANEL_W; x += 20) c.lineTo(x, 280 + Math.sin((x / PANEL_W) * Math.PI * 4) * 6)
    c.lineTo(PANEL_W, 310)
    c.lineTo(0, 310)
    c.closePath()
    c.fillStyle = '#dfeaec'
    c.fill()
    for (let x = 0; x < PANEL_W; x += 64) {
      rect(c, x, 146, 1.6, 162, '#d8e4e6')
      area(c, [x + 14, 308, x + 30, 308, x + 58, 146, x + 46, 146], 'rgba(255,255,255,0.1)')
    }
    for (const x of [32, 192]) {
      rect(c, x, 144, 5, 168, '#eef4f0')
      rect(c, x + 3.4, 144, 1.6, 168, '#b0c0c8')
    }
    rect(c, 0, 306, PANEL_W, 78, '#a8b8c0')
    rect(c, 0, 306, PANEL_W, 2, '#eef4f0')
  },
  // the museum's pool seen from under its glass: pale tiles, a net of light, shafts from the surface, a steel ladder
  glasspool: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#7cc0d0')
    rect(c, 0, 176, PANEL_W, 40, '#98d4dc')
    rect(c, 0, 272, PANEL_W, 112, '#68acc4')
    for (let x = 0; x < PANEL_W; x += 16) rect(c, x, 0, 0.8, PANEL_H, 'rgba(224,248,250,0.34)')
    for (let y = 0; y < PANEL_H; y += 16) rect(c, 0, y, PANEL_W, 0.8, 'rgba(224,248,250,0.34)')
    for (let x = 0; x < PANEL_W; x += 40) area(c, [x + 4, 176, x + 18, 176, x + 32, 320, x + 8, 320], 'rgba(236,255,252,0.13)')
    // net of light, denser near the surface
    for (let j = 0; j < 7; j++) {
      const y = 182 + j * (12 + j * 2.4)
      const p: number[] = []
      for (let x = 0; x <= PANEL_W; x += 5) p.push(x, y + Math.sin((x / PANEL_W) * Math.PI * 2 * (12 - j) + j * 1.7) * (3 + j * 0.4))
      line(c, p, 1.7 - j * 0.14, `rgba(244,255,252,${0.6 - j * 0.07})`)
    }
    for (let x = 24; x < PANEL_W; x += 80) {
      for (const q of [0, 12]) rect(c, x + q, 176, 2, 82, '#e0ecec')
      for (let y = 188; y < 256; y += 12) rect(c, x, y, 14, 1.8, '#e0ecec')
    }
    for (let k = 0; k < 26; k++) pool(c, dice(k, 11) * PANEL_W, 200 + dice(k, 12) * 110, 1 + dice(k, 13) * 1.4, 1 + dice(k, 13) * 1.4, '244,255,255', 0.3)
  },
  // Baku's museum of miniature books: warm plaster, glass cases with thumb-sized books on stands, a frieze of pomegranates, small lamps
  minibooks: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c4ae94')
    for (let y = 0; y < 320; y += 128) {
      rect(c, 0, y, PANEL_W, 5, '#a08468')
      rect(c, 0, y, PANEL_W, 1.2, '#e0ccac')
      for (let x = 10; x < PANEL_W; x += 20) {
        c.beginPath()
        c.arc(x, y + 12, 3, 0, Math.PI * 2)
        c.fillStyle = '#b08874'
        c.fill()
        area(c, [x - 1.4, y + 9.6, x, y + 7, x + 1.4, y + 9.6], '#b08874')
        line(c, [x + 5, y + 12, x + 10, y + 10, x + 15, y + 12], 0.8, '#a8967c')
      }
    }
    for (const top of [22, 150, 278 - 40]) {
      for (let i = 0; i < 4; i++) {
        const x = i * 80 + (top === 150 ? 40 : 0)
        const u = x % PANEL_W
        // case: pale back, two glass shelves, books the size of a thumb
        for (const s of [u, u - PANEL_W]) {
          if (s + 74 < 0) continue
          rect(c, s + 8, top, 64, 74, '#9c7c60')
          rect(c, s + 11, top + 3, 58, 68, '#d8ccb0')
          pool(c, s + 40, top + 14, 26, 11, '255,244,208', 0.16)
          for (let r = 0; r < 3; r++) {
            const y = top + 24 + r * 22
            rect(c, s + 11, y, 58, 1.2, '#a4bcb8')
            for (let k = 0; k < 6; k++) {
              const q = s + 15 + k * 9
              const col = ['#a86c5c', '#6c9094', '#b89458', '#80789c', '#849870'][Math.floor(dice(i * 7 + r, k + top) * 5)]
              if (dice(k + r * 5, i + top) < 0.32) {
                // open on a tiny stand
                area(c, [q, y - 1, q - 0.6, y - 6, q + 3, y - 5], '#f0e4c8')
                area(c, [q + 6, y - 1, q + 6.6, y - 6, q + 3, y - 5], '#e0d0b0')
              } else {
                rect(c, q + 1, y - 7, 4.4, 7, col)
                rect(c, q + 1.8, y - 5.4, 2.8, 0.7, '#e0c484')
              }
            }
          }
          line(c, [s + 16, top + 58, s + 34, top + 10], 1.2, 'rgba(255,255,255,0.22)')
        }
      }
    }
    rect(c, 0, 314, PANEL_W, 70, '#947458')
    rect(c, 0, 314, PANEL_W, 1.6, '#c8a47c')
  },
  // inside Maiden Tower: round courses of grey limestone bowed by the wall's curve, deep slit windows with a blade of light, a clay pipe niche
  maiden: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#84766f')
    for (let j = 0; j < 32; j++) {
      const y = j * 12
      if (j % 2) rect(c, 0, y, PANEL_W, 12, '#8a7c74')
      rect(c, 0, y, PANEL_W, 0.9, '#6e6262')
      for (let k = 0; k < 8; k++) {
        const x = k * 40 + (j % 2) * 20
        rect(c, x, y, 0.9, 12, '#6e6262')
        if (dice(k, j) > 0.72) rect(c, x + 1, y + 1, 38, 10.6, dice(j, k) > 0.5 ? '#92847a' : '#7c6e6a')
      }
    }
    for (const [x, y] of [[46, 74], [206, 74], [126, 170], [286, 170], [46, 266], [206, 266]] as const) {
      const n = (d: number, col: string) => portal(c, x - d, y - 14, d * 2, 34, col)
      n(13, '#6a5e60')
      n(9, '#a08e7c')
      n(3.4, '#bcdce0')
      area(c, [x - 3, y - 12, x + 3, y - 12, x + 44, y + 74, x + 10, y + 74], 'rgba(255,240,206,0.09)')
      if (x + 44 > PANEL_W) area(c, [x - 3 - PANEL_W, y - 12, x + 3 - PANEL_W, y - 12, x + 44 - PANEL_W, y + 74, x + 10 - PANEL_W, y + 74], 'rgba(255,240,206,0.09)')
    }
    for (const [x, y] of [[126, 82], [286, 82], [46, 178], [206, 178], [126, 274], [286, 274]] as const) {
      portal(c, x - 9, y - 8, 18, 22, '#665a5e')
      pool(c, x, y + 6, 13, 13, '255,206,130', 0.12)
      area(c, [x - 5, y + 14, x - 6, y + 6, x - 2, y + 2, x + 2, y + 2, x + 6, y + 6, x + 5, y + 14], '#a4705a')
      rect(c, x - 3, y, 6, 2.4, '#b88468')
    }
    rect(c, 0, 318, PANEL_W, 66, '#5c5258')
  },
  // Houston's training pool: a high white hall on steel trusses; from y = 150 down the pool itself seen through its long window, light shafts,
  // mock-up station modules on stands
  poolhall: (c) => {
    rect(c, 0, 0, PANEL_W, 152, '#a4bcc6')
    for (let x = 0; x < PANEL_W; x += 40) {
      rect(c, x + 0.6, 62, 38.8, 70, '#acc4cc')
      rect(c, x + 5, 74, 30, 26, '#c4d4d2')
      rect(c, x + 5, 86, 30, 1, '#a4bcc6')
    }
    for (const y of [34, 58]) rect(c, 0, y, PANEL_W, 4, '#7c98a8')
    for (let x = 0; x < PANEL_W; x += 32) line(c, [x, 58, x + 16, 38, x + 32, 58], 2, '#7c98a8')
    for (const x of [40, 120, 200, 280]) {
      rect(c, x - 13, 62, 26, 4, '#e8f0e4')
      area(c, [x - 13, 66, x + 13, 66, x + 30, 150, x - 30, 150], 'rgba(255,255,236,0.1)')
    }
    // yellow gantry rail
    rect(c, 0, 132, PANEL_W, 5, '#c8b070')
    rect(c, 0, 146, PANEL_W, 8, '#d0dcda')
    // under water
    rect(c, 0, 154, PANEL_W, 230, '#6ca4b8')
    rect(c, 0, 230, PANEL_W, 154, '#5c94ac')
    for (let x = 0; x <= PANEL_W; x += 20) rect(c, x, 154, 0.8, 166, 'rgba(210,240,244,0.2)')
    for (let y = 172; y < 320; y += 18) rect(c, 0, y, PANEL_W, 0.8, 'rgba(210,240,244,0.2)')
    for (const [a, b] of [[20, 60], [110, 160], [190, 214], [262, 300]] as const) area(c, [a, 154, b, 154, b + 14, 320, a - 22 > 0 ? a - 22 : 0, 320], 'rgba(226,250,246,0.1)')
    // station mock-up: two drums, a node with a round hatch, handrails, a solar wing
    const drum = (x: number, y: number, w: number, h: number) => {
      rect(c, x, y, w, h, '#a8bcc4')
      rect(c, x, y, w, h * 0.3, '#c4d2d2')
      rect(c, x, y + h * 0.78, w, h * 0.22, '#84a0b0')
      for (let q = 10; q < w; q += 16) rect(c, x + q, y, 1.6, h, '#84a0b0')
      rect(c, x + 4, y + h * 0.42, w - 8, 1.8, '#d0b46c')
    }
    drum(26, 236, 86, 42)
    drum(146, 236, 74, 42)
    rect(c, 110, 230, 38, 54, '#b8c8cc')
    rect(c, 110, 230, 38, 8, '#d0dcda')
    pool(c, 129, 258, 13, 13, '70,104,128', 0.36)
    pool(c, 129, 258, 6, 6, '200,232,236', 0.22)
    rect(c, 220, 254, 20, 4, '#84a0b0')
    rect(c, 238, 238, 60, 34, '#5c80a0')
    for (let q = 0; q < 5; q++) rect(c, 238 + q * 12, 238, 1.2, 34, '#b8a878')
    rect(c, 238, 254, 60, 1.6, '#b8a878')
    for (const x of [48, 92, 166, 204]) line(c, [x, 278, x - 7, 320], 3, '#7894a4')
    for (const [x, y, q] of [[70, 200, 3], [76, 190, 2], [226, 206, 2.6], [233, 192, 1.8], [310, 180, 2.2]] as const) pool(c, x, y, q, q, '236,252,252', 0.24)
    rect(c, 0, 318, PANEL_W, 66, '#6c8a9c')
  },
  // Houston's downtown tunnels: polished stone bays with brass strips, lit shop windows, a light ribbon under a coffered ceiling
  concourse: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#9c8a8c')
    // ceiling zone
    rect(c, 0, 128, PANEL_W, 40, '#8c7a80')
    for (let x = 0; x < PANEL_W; x += 40) {
      rect(c, x + 4, 148, 32, 12, '#7c6a74')
      rect(c, x + 9, 151, 22, 5, '#f0dcb0')
      pool(c, x + 20, 156, 17, 9, '255,232,184', 0.09)
    }
    rect(c, 0, 166, PANEL_W, 3, '#c49c60')
    for (let k = 0; k < 4; k++) {
      const x = k * 80
      rect(c, x, 169, 80, 151, k % 2 ? '#a49294' : '#a08c90')
      if (k % 2) {
        // shop window: warm light, simple shelves
        rect(c, x + 8, 206, 64, 90, '#7c6870')
        rect(c, x + 11, 209, 58, 84, '#d4b48c')
        rect(c, x + 11, 209, 58, 26, '#e0c49a')
        for (const y of [240, 262]) rect(c, x + 15, y, 50, 3, '#8c7070')
        for (let q = 0; q < 6; q++) {
          rect(c, x + 17 + q * 8, 240 - 7 - (q % 3) * 3, 5, 7 + (q % 3) * 3, ['#a87468', '#7c94a0', '#b89c5c'][q % 3])
          rect(c, x + 18 + q * 8, 262 - 9 + (q % 2) * 3, 5.4, 9 - (q % 2) * 3, ['#8ca094', '#b89c5c', '#a87468'][q % 3])
        }
        rect(c, x + 39, 209, 1.6, 84, '#8c7070')
        // folded awning
        for (let q = 0; q < 8; q++) rect(c, x + 6 + q * 8.5, 198, 8.5, 9, q % 2 ? '#d8c8b8' : k === 1 ? '#7c94a0' : '#b0786c')
      } else {
        // stone bay with a route picture made of plain coloured lines
        for (const y of [204, 250]) rect(c, x + 6, y, 68, 0.9, '#84727a')
        rect(c, x + 14, 212, 52, 30, '#5c6078')
        for (const [p, col] of [[[18, 234, 30, 234, 40, 220, 62, 220], '#d0905c'], [[18, 220, 32, 220, 46, 236, 62, 236], '#8cb4bc'], [[48, 216, 48, 238], '#d8c070']] as const) line(c, p.map((v, i) => (i % 2 ? v : v + x)), 1.6, col)
      }
      // pilaster with a brass strip
      rect(c, x - 5, 169, 10, 151, '#b4a0a0')
      rect(c, x - 0.8, 169, 1.8, 151, '#c49c60')
      if (!k) {
        rect(c, PANEL_W - 5, 169, 5, 151, '#b4a0a0')
        rect(c, PANEL_W - 0.8, 169, 0.8, 151, '#c49c60')
      }
    }
    rect(c, 0, 300, PANEL_W, 20, '#8c7880')
    rect(c, 0, 300, PANEL_W, 2, '#c49c60')
    rect(c, 0, 320, PANEL_W, 64, '#786870')
  },
  // the chapel: eight quiet plaster walls, large plain dark panels with nothing painted on them, daylight falling from one opening above
  chapel: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#62546a')
    rect(c, 0, 0, PANEL_W, 104, '#544858')
    for (const [x, w, col] of [[0, 92, '#6c5e74'], [92, 68, '#625468'], [160, 92, '#6c5e74'], [252, 68, '#625468']] as const) {
      rect(c, x, 104, w, 216, col)
      rect(c, x, 104, 1.4, 216, 'rgba(236,214,226,0.16)')
      rect(c, x + w - 3, 104, 3, 216, 'rgba(30,20,40,0.14)')
    }
    for (const [x, w] of [[14, 64], [105, 42], [174, 64], [265, 42]] as const) {
      rect(c, x - 1, 129, w + 5, 92, 'rgba(36,24,46,0.24)')
      rect(c, x, 126, w, 92, '#3e3044')
      rect(c, x + 4, 130, w - 8, 84, '#43344a')
      rect(c, x, 126, w, 1.2, 'rgba(230,206,220,0.2)')
    }
    // the baffled skylight and what it lets down
    for (const x of [46, 206]) {
      area(c, [x - 40, 104, x + 40, 104, x + 30, 113, x - 30, 113], '#d8ccd0')
      rect(c, x - 26, 113, 52, 4, '#8a7c90')
      area(c, [x - 40, 104, x + 40, 104, x + 74, 320, x - 46, 320], 'rgba(244,228,226,0.055)')
      area(c, [x - 24, 113, x + 24, 113, x + 44, 320, x - 34, 320], 'rgba(244,228,226,0.055)')
    }
    // plain benches
    for (const x of [30, 190]) {
      rect(c, x, 208, 56, 4, '#4a3a4c')
      for (const q of [4, 48]) rect(c, x + q, 212, 4, 12, '#4a3a4c')
    }
    rect(c, 0, 224, PANEL_W, 160, '#4a3e52')
    rect(c, 0, 224, PANEL_W, 1.4, '#80708a')
    for (let y = 244; y < 320; y += 20) rect(c, 0, y, PANEL_W, 0.9, 'rgba(236,214,226,0.08)')
  },
  // behind the orbital girder: night, small stars, a far solar wing, the Earth's edge with cloud bands and one brown coast
  orbit: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#1c2248')
    rect(c, 0, 96, PANEL_W, 80, '#222a54')
    rect(c, 0, 150, PANEL_W, 60, '#2a3664')
    for (let k = 0; k < 74; k++) {
      const y = dice(k, 7) * 196
      pool(c, dice(k, 3) * PANEL_W, y, dice(k, 9) < 0.12 ? 1.5 : 0.7, dice(k, 9) < 0.12 ? 1.5 : 0.7, '255,246,226', 0.2 + dice(k, 5) * 0.16)
    }
    // far station: a boom with four wings
    line(c, [66, 74, 188, 60], 2, '#6c7c9c')
    for (const x of [78, 104, 148, 174]) {
      const y = 74 - (x - 66) * 0.115
      area(c, [x - 8, y - 32, x + 8, y - 34, x + 8, y - 5, x - 8, y - 3], '#8a7450')
      area(c, [x - 8, y + 5, x + 8, y + 3, x + 8, y + 32, x - 8, y + 34], '#8a7450')
      for (const q of [-24, -15, 14, 23]) line(c, [x - 8, y + q, x + 8, y + q - 1.6], 0.7, '#5c5058')
    }
    rect(c, 117, 58, 20, 11, '#8c9cb4')
    rect(c, 117, 58, 20, 3, '#b4c0cc')
    // the limb: thin air in three blues, then sea
    for (const [y, col] of [[206, 'rgba(110,170,224,0.16)'], [212, 'rgba(120,186,232,0.24)'], [218, 'rgba(150,210,240,0.4)']] as const) rect(c, 0, y, PANEL_W, PANEL_H - y, col)
    rect(c, 0, 223, PANEL_W, 161, '#3f78a8')
    rect(c, 0, 223, PANEL_W, 2, '#bfe4f0')
    rect(c, 0, 262, PANEL_W, 122, '#386c9c')
    rect(c, 0, 296, PANEL_W, 88, '#305e8c')
    // a coast seen at a slant: thin overlapping lobes, green at the shore, dry inland, shoals of lighter water round it
    for (const [x, y, w, h] of [[150, 246, 74, 9], [214, 252, 44, 8], [110, 252, 40, 7]] as const) pool(c, x, y, w, h, '120,190,200', 0.13)
    for (const [k, col] of [[1, '#6c8c74'], [0.72, '#8c9474']] as const)
      for (const [x, y, w, h] of [[128, 243, 42, 5], [160, 241, 50, 6.4], [196, 244, 38, 6], [222, 249, 22, 5], [104, 247, 20, 3.4], [212, 256, 10, 4], [176, 249, 24, 4]] as const) {
        c.beginPath()
        c.ellipse(x, y - (1 - k) * 3, w * k, h * k, 0.03, 0, Math.PI * 2)
        c.fillStyle = col
        c.fill()
      }
    // one slow storm spiral, far down
    for (let q = 0; q < 26; q++) {
      const t = q * 0.42
      pool(c, 60 + Math.cos(t) * (3 + q * 1.25), 276 + Math.sin(t) * (1 + q * 0.36), 5 + q * 0.32, 1.5 + q * 0.06, '238,244,246', 0.15)
    }
    // cloud bands
    for (const [x, y, w, h] of [[24, 236, 30, 1.8], [150, 233, 26, 1.4], [290, 240, 34, 2.4], [262, 246, 20, 1.8], [140, 268, 30, 2.6], [172, 273, 38, 3], [276, 270, 28, 3], [120, 300, 38, 4], [236, 292, 46, 4.4], [264, 300, 30, 3.4]] as const) {
      for (const s of [0, PANEL_W, -PANEL_W]) pool(c, x + s, y, w, h, '236,242,244', 0.22)
    }
  },
  // Xi'an's Bell Tower from inside: lacquered columns, a painted beam, lattice screens letting the evening in, the great bell in the half dark
  belltower: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#6e3434')
    for (let k = 0; k < 4; k++) {
      const x = k * 80
      // lattice screen between two columns
      rect(c, x + 16, 160, 56, 132, '#83443a')
      rect(c, x + 20, 164, 48, 84, '#d8a06c')
      for (let q = 0; q <= 6; q++) rect(c, x + 19.4 + q * 8, 164, 1.3, 84, '#7a3c36')
      for (let q = 0; q <= 10; q++) rect(c, x + 20, 164 + q * 8.3, 48, 1.3, '#7a3c36')
      for (const [px, py] of [[36, 189], [52, 189], [44, 214], [36, 231], [52, 231]]) rect(c, x + px, py, 8, 8.3, '#8e4a3c')
      rect(c, x + 20, 254, 48, 32, '#7a3a36')
      rect(c, x + 24, 258, 40, 24, '#8c483e')
      // painted beam: blue and green bands, gold ends
      rect(c, x, 128, 80, 24, '#4e6874')
      rect(c, x, 128, 80, 2, '#c09a5c')
      rect(c, x, 150, 80, 2, '#c09a5c')
      area(c, [x + 14, 131, x + 32, 140, x + 14, 149], '#5a8468')
      area(c, [x + 74, 131, x + 56, 140, x + 74, 149], '#5a8468')
      pool(c, x + 44, 140, 9, 6, '216,166,96', 0.24)
      // column
      rect(c, x, 0, 13, 320, '#8c3e38')
      rect(c, x, 0, 3, 320, '#b06050')
      rect(c, x + 10, 0, 3, 320, '#5c2a32')
      rect(c, x - 1, 300, 15, 20, '#a08e80')
      for (const y of [122, 154]) rect(c, x - 2, y, 17, 5, '#c09a5c')
      // bracket set above the beam
      for (const [dx, y, w] of [[20, 118, 40], [26, 108, 28], [32, 98, 16]] as const) {
        rect(c, x + dx, y, w, 7, y === 108 ? '#5a8468' : '#4e6874')
        rect(c, x + dx, y, w, 1.2, '#9ab0a0')
      }
    }
    // the great bell, in the bay the stairs leave open
    {
      const x = 58
      rect(c, x - 2, 152, 4, 20, '#54343a')
      area(c, [x - 24, 172, x + 24, 172, x + 32, 236, x + 38, 262, x - 38, 262, x - 32, 236], '#5c6c64')
      area(c, [x - 24, 172, x - 10, 172, x - 16, 262, x - 38, 262, x - 32, 236], '#7e9484')
      for (const y of [188, 214, 240]) rect(c, x - 30, y, 60, 2.4, '#465650')
      for (let q = -2; q < 3; q++) for (const y of [198, 206]) pool(c, x + q * 10, y, 2, 2, '200,214,176', 0.3)
      pool(c, x, 228, 7, 7, '206,190,130', 0.18)
    }
    rect(c, 0, 292, PANEL_W, 5, '#8c483e')
    rect(c, 0, 318, PANEL_W, 66, '#542830')
  },
  // Pit One: rammed loess walls between the corridors, timber props and roof beams, ranks of clay soldiers fading into the dust
  claypit: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a07452')
    for (let y = 0; y < 320; y += 9) rect(c, 0, y, PANEL_W, 1.2, (y / 9) % 3 ? 'rgba(92,56,44,0.16)' : 'rgba(92,56,44,0.3)')
    // roof beams
    for (let k = 0; k < 10; k++) {
      pool(c, k * 32 + 16, 150, 10, 9, '96,58,46', 0.5)
      pool(c, k * 32 + 14, 148, 5, 4.4, '196,146,100', 0.2)
    }
    rect(c, 0, 158, PANEL_W, 8, '#7c5040')
    rect(c, 0, 158, PANEL_W, 1.6, '#b88860')
    // three ranks, the far ones paler and smaller; only calm shapes, no eyes
    const man = (x: number, y: number, q: number, col: string, lit: string, dark: string) => {
      for (const s of [0, -PANEL_W, PANEL_W]) {
        const o = x + s
        if (o < -20 || o > PANEL_W + 20) continue
        area(c, [o - 7 * q, y - 34 * q, o + 7 * q, y - 34 * q, o + 9.4 * q, y - 13 * q, o + 5 * q, y - 11 * q, o + 5 * q, y, o - 5 * q, y, o - 5 * q, y - 11 * q, o - 9.4 * q, y - 13 * q], col)
        area(c, [o + 2 * q, y - 34 * q, o + 7 * q, y - 34 * q, o + 9.4 * q, y - 13 * q, o + 5 * q, y - 11 * q, o + 5 * q, y, o + 1.4 * q, y], dark)
        for (let j = 0; j < 3; j++) rect(c, o - 6 * q, y - (30 - j * 5) * q, 12 * q, 0.8 * q, dark)
        c.beginPath()
        c.ellipse(o, y - 40 * q, 4.6 * q, 5.6 * q, 0, 0, Math.PI * 2)
        c.fillStyle = lit
        c.fill()
        area(c, [o - 4.6 * q, y - 42.6 * q, o - 3 * q, y - 46 * q, o, y - 47 * q, o + 0.6 * q, y - 50 * q, o + 3.6 * q, y - 50 * q, o + 3.4 * q, y - 46 * q, o + 4.6 * q, y - 42.6 * q], dark)
      }
    }
    for (let k = 0; k < 16; k++) man(k * 20 + 10, 262, 0.92, '#ac8260', '#b98f6b', '#9f7456')
    rect(c, 0, 212, PANEL_W, 50, 'rgba(170,124,88,0.3)')
    rect(c, 0, 258, PANEL_W, 8, '#94684c')
    for (let k = 0; k < 11; k++) man(k * (PANEL_W / 11) + 6, 288, 1.18, '#b88256', '#c4946a', '#96684c')
    rect(c, 0, 226, PANEL_W, 62, 'rgba(160,112,78,0.26)')
    rect(c, 0, 284, PANEL_W, 7, '#885c46')
    for (let k = 0; k < 8; k++) man(k * 40 + 20, 318, 1.5, '#ac7048', '#c48e64', '#7e503c')
    // timber props between the corridors
    for (const x of [0, 160]) {
      rect(c, x - 6, 158, 12, 162, '#7c5040')
      rect(c, x - 6, 158, 3, 162, '#a87858')
      if (!x) rect(c, PANEL_W - 6, 158, 6, 162, '#7c5040')
      rect(c, x - 13, 166, 26, 6, '#8c5e48')
      if (!x) rect(c, PANEL_W - 13, 166, 13, 6, '#8c5e48')
    }
    area(c, [40, 166, 92, 166, 150, 318, 60, 318], 'rgba(255,220,160,0.06)')
    area(c, [210, 166, 250, 166, 306, 318, 226, 318], 'rgba(255,220,160,0.06)')
    rect(c, 0, 316, PANEL_W, 68, '#5c3a34')
  },
  // Afang, the First Emperor's palace of legend: tall black columns with bronze bands, dark silk with a water pattern, bronze lamps
  afang: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#4a4250')
    for (let j = 0; j < 18; j++) for (let k = 0; k < 5; k++) {
      const x = k * 64 + (j % 2) * 32
      for (const s of [0, -PANEL_W]) {
        rect(c, x + s + 0.6, j * 18 + 0.6, 62.8, 16.8, ['#4e4654', '#524a5a', '#474050'][Math.floor(dice(k, j) * 3)])
        rect(c, x + s + 0.6, j * 18 + 0.6, 62.8, 0.9, 'rgba(210,190,200,0.12)')
      }
    }
    // silk hangings: madder red, wave lines
    for (const x of [58, 218]) {
      rect(c, x - 4, 34, 52, 4, '#a87c4c')
      rect(c, x, 38, 44, 176, '#7c3a40')
      rect(c, x, 38, 4, 176, '#92484a')
      rect(c, x + 37, 38, 7, 176, '#643038')
      for (let k = 0; k < 7; k++) {
        const y = 56 + k * 20
        line(c, [x + 6, y, x + 12, y - 5, x + 19, y, x + 26, y + 5, x + 33, y, x + 38, y - 4], 1.4, '#b08450')
      }
      rect(c, x, 196, 44, 4, '#b08450')
      for (let k = 0; k < 8; k++) rect(c, x + 2 + k * 5.4, 214, 1.4, 7, '#b08450')
    }
    // bronze lamps with three flames on a branching stem
    for (const x of [138, 298]) {
      pool(c, x, 224, 46, 52, '255,190,110', 0.055)
      line(c, [x, 316, x, 232], 3, '#8e6644')
      line(c, [x - 15, 244, x - 12, 256, x, 260, x + 12, 256, x + 15, 244], 2.4, '#8e6644')
      area(c, [x - 13, 318, x - 6, 308, x + 6, 308, x + 13, 318], '#8e6644')
      for (const [dx, y] of [[-15, 242], [0, 230], [15, 242]] as const) {
        rect(c, x + dx - 5, y, 10, 3, '#b48856')
        area(c, [x + dx - 2.2, y, x + dx, y - 8, x + dx + 2.2, y], '#f4c078')
      }
    }
    // columns with bronze thunder bands
    for (const x of [8, 168]) {
      rect(c, x, 0, 26, 320, '#39323f')
      rect(c, x, 0, 5, 320, '#5e5464')
      rect(c, x + 20, 0, 6, 320, '#2c2634')
      for (const y of [24, 150, 276]) {
        rect(c, x - 2, y, 30, 16, '#8a6444')
        rect(c, x - 2, y, 30, 1.6, '#c89c64')
        rect(c, x - 2, y + 14.4, 30, 1.6, '#644634')
        for (let k = 0; k < 3; k++) line(c, [x + 1 + k * 9, y + 11, x + 7 + k * 9, y + 11, x + 7 + k * 9, y + 5, x + 3 + k * 9, y + 5, x + 3 + k * 9, y + 8], 1.1, '#d0a468')
      }
      rect(c, x - 5, 306, 36, 14, '#5e5464')
    }
    rect(c, 0, 312, PANEL_W, 5, '#8a6444')
    rect(c, 0, 318, PANEL_W, 66, '#352e40')
  },
  // Uyuni's salt hotel. Its floor is at y = 160: above it the salon (cut salt courses, round-headed windows on the salar, woven hangings, salt
  // columns, a warm lamp), below it the block cellar where the salt is stored
  saltsalon: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c0b0bc')
    for (let j = 0; j < 32; j++) for (let k = 0; k < 10; k++) {
      const x = k * 32 + (j % 2) * 16
      const col = j < 14 ? ['#c8bac4', '#cec0c8', '#c2b4c0'][Math.floor(dice(k, j) * 3)] : ['#9e90a4', '#a698aa', '#978a9e'][Math.floor(dice(k, j) * 3)]
      for (const s of [0, -PANEL_W]) {
        rect(c, x + s, j * 12, 32, 12, j < 14 ? '#b0a0b0' : '#887a92')
        rect(c, x + s + 0.8, j * 12 + 0.8, 30.6, 10.6, col)
        rect(c, x + s + 0.8, j * 12 + 0.8, 30.6, 1, 'rgba(255,248,246,0.3)')
        // the dark year lines the lake leaves in every block
        rect(c, x + s + 1.4, j * 12 + 5 + dice(k, j + 50) * 3, 29, 0.8, 'rgba(124,100,124,0.25)')
      }
    }
    for (const x of [44, 204]) {
      // window: far salt, pale sky
      portal(c, x - 5, 82, 56, 48, '#e0d4d8')
      portal(c, x, 82, 46, 43, '#b4c8dc')
      rect(c, x, 108, 46, 17, '#e4e0e8')
      area(c, [x + 6, 108, x + 18, 101, x + 30, 104, x + 40, 108], '#a8a0bc')
      rect(c, x + 22, 60, 2, 65, '#e0d4d8')
      rect(c, x - 8, 125, 62, 4, '#e8dee0')
      // woven cushions on a salt bench
      rect(c, x - 16, 146, 78, 14, '#d8ccd2')
      rect(c, x - 16, 146, 78, 1.6, '#f0e6e6')
      for (let k = 0; k < 3; k++) {
        rect(c, x - 10 + k * 24, 138, 19, 9, ['#a85868', '#5c8c9c', '#b89458'][k])
        rect(c, x - 10 + k * 24, 141, 19, 1.4, '#dcc49c')
        rect(c, x - 10 + k * 24, 144, 19, 1, '#dcc49c')
      }
    }
    // woven hangings between the windows
    for (const [x, a, b] of [[124, '#a85868', '#c49c60'], [284, '#5c8494', '#c49c60']] as const) {
      line(c, [x - 17, 52, x + 17, 52], 2.4, '#86685c')
      rect(c, x - 14, 53, 28, 76, a)
      for (const [y, h, col] of [[57, 3, b], [62, 1.2, '#dcccb8'], [120, 3, b], [115, 1.2, '#dcccb8']] as const) rect(c, x - 14, y, 28, h, col)
      for (let k = 0; k < 3; k++) {
        const y = 76 + k * 14.5
        area(c, [x - 9, y, x, y - 6.4, x + 9, y, x, y + 6.4], b)
        area(c, [x - 4.6, y, x, y - 3.2, x + 4.6, y, x, y + 3.2], '#e0d0bc')
      }
      for (let k = 0; k < 7; k++) rect(c, x - 13 + k * 4.1, 129, 1.2, 5, '#dcccb8')
    }
    // salt columns and lamps
    for (const x of [6, 166]) {
      rect(c, x, 20, 16, 140, '#d8ccd4')
      rect(c, x, 20, 3, 140, '#ece2e6')
      rect(c, x + 12, 20, 4, 140, '#b4a4b8')
      for (let y = 36; y < 160; y += 16) rect(c, x, y, 16, 0.9, '#b0a0b0')
      rect(c, x - 4, 20, 24, 7, '#e0d4d8')
    }
    for (const x of [90, 250]) {
      line(c, [x, 0, x, 40], 1, '#86685c')
      pool(c, x, 46, 34, 26, '255,216,160', 0.08)
      area(c, [x - 7, 48, x - 3.4, 40, x + 3.4, 40, x + 7, 48], '#c49c60')
      rect(c, x - 5.6, 48, 11.2, 2, '#fff0cc')
    }
    // skirting, then the cellar: niches with salt sacks
    rect(c, 0, 158, PANEL_W, 9, '#d4c6ce')
    rect(c, 0, 158, PANEL_W, 1.4, '#ece2e6')
    rect(c, 0, 167, PANEL_W, 5, 'rgba(80,60,96,0.26)')
    for (const x of [30, 137, 244]) {
      portal(c, x - 3, 248, 52, 56, '#b0a2b2')
      portal(c, x, 248, 46, 56, '#74687e')
      for (const [dx, dy] of [[12, 296], [33, 296], [23, 285]] as const) {
        pool(c, x + dx, dy, 10, 7, '206,192,190', 0.36)
        rect(c, x + dx - 2, dy - 9, 4, 3, '#a89a9c')
      }
      rect(c, x - 3, 303, 52, 3, '#c0b2bc')
    }
    rect(c, 0, 320, PANEL_W, 64, '#8a7c90')
  },
  // Tunupa's cave: folded lava flows in ochre and brick red, rounded dripstones from above and below, openings glowing with evening light
  lavacave: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#74403c')
    const wave = (y: number, x: number, k: number) => y + Math.sin((x / PANEL_W) * Math.PI * 4 + k * 1.7) * 8 + Math.sin((x / PANEL_W) * Math.PI * 10 + k) * 3
    const tones = ['#7e4840', '#8a5042', '#784240', '#945c46', '#7c443e', '#864e44']
    for (let k = 0; k < 15; k++) {
      const p: number[] = []
      for (let x = 0; x <= PANEL_W; x += 8) p.push(x, wave(k * 26, x, k))
      line(c, p, 1.5, 'rgba(232,170,110,0.26)')
      area(c, [...p, PANEL_W, wave(k * 26, PANEL_W, k) + 60, 0, wave(k * 26, 0, k) + 60], tones[k % 6])
      line(c, p.map((v, i) => (i % 2 ? v + 1 : v)), 1.2, 'rgba(232,170,110,0.22)')
    }
    // openings to the evening
    for (const [x, y, rx, ry] of [[86, 128, 34, 24], [246, 214, 28, 34]] as const) {
      pool(c, x, y, rx * 1.9, ry * 1.8, '255,190,120', 0.06)
      c.beginPath()
      c.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2)
      c.fillStyle = '#a8684e'
      c.fill()
      c.beginPath()
      c.ellipse(x + 2, y + 2, rx * 0.9, ry * 0.88, 0.2, 0, Math.PI * 2)
      c.fillStyle = '#c88c70'
      c.fill()
      c.save()
      c.clip()
      rect(c, x - rx, y + ry * 0.36, rx * 2 + 6, ry, '#d8b8b0')
      area(c, [x - rx, y + ry * 0.4, x - 6, y + 2, x + 10, y + 6, x + rx, y + ry * 0.4], '#9a6468')
      c.restore()
    }
    // dripstones: blunt, pale at the lit side; columns where two have met
    const drip = (x: number, y: number, w: number, h: number) => {
      for (const s of [0, x > PANEL_W / 2 ? -PANEL_W : PANEL_W])
        for (const [k, col] of [[1, '#643640'], [0.76, '#90584a'], [0.3, '#b8805e']] as const) {
          const q = w * k
          const ox = x + s - (1 - k) * w * 0.4
          c.beginPath()
          c.moveTo(ox - q, y)
          c.quadraticCurveTo(ox - q * 0.5, y + h * 0.5, ox - q * 0.34, y + h * 0.9)
          c.quadraticCurveTo(ox, y + h * 1.06, ox + q * 0.34, y + h * 0.9)
          c.quadraticCurveTo(ox + q * 0.5, y + h * 0.5, ox + q, y)
          c.closePath()
          c.fillStyle = col
          c.fill()
        }
    }
    for (const [x, w, h] of [[24, 13, 92], [48, 8, 54], [140, 11, 70], [162, 15, 116], [188, 8, 60], [286, 12, 84], [308, 7, 46]] as const) drip(x, 0, w, h)
    for (const [x, w, h] of [[30, 15, -70], [58, 9, -40], [150, 11, -52], [176, 16, -86], [204, 9, -44], [292, 13, -60]] as const) drip(x, 322, w, h)
    rect(c, 0, 318, PANEL_W, 66, '#5a3038')
    rect(c, 0, 318, PANEL_W, 1.8, '#a86a4c')
  },
  // the spiral well from inside: rounded river stones laid dry in curving ledges, huarango lintels over the channel mouths, light on the water
  puquio: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#9c8a74')
    for (let j = 0; j < 27; j++) for (let k = 0; k < 20; k++) {
      const x = k * 16 + (j % 2) * 8
      const y = 7 + j * 14.4 + Math.sin((x / PANEL_W) * Math.PI * 4) * 4
      const w = 7.4 + dice(k, j) * 1.2
      for (const s of [0, -PANEL_W]) {
        pool(c, x + s, y + 1.4, w, 6.9, '84,70,64', 0.34)
        c.beginPath()
        c.ellipse(x + s, y, w, 6.4, 0, 0, Math.PI * 2)
        c.fillStyle = ['#a99a82', '#a18f79', '#b3a38a', '#9a8c7a'][Math.floor(dice(k, j + 40) * 4)]
        c.fill()
        pool(c, x + s - 2, y - 2.4, w * 0.5, 1.9, '236,220,184', 0.24)
      }
    }
    // the ledges of the spiral: a lit lip and a soft shadow below it
    for (const y0 of [66, 150, 234]) {
      const lip = (dy: number) => {
        const p: number[] = []
        for (let x = 0; x <= PANEL_W; x += 10) p.push(x, y0 + dy + Math.sin((x / PANEL_W) * Math.PI * 2) * 7)
        return p
      }
      line(c, lip(7), 9, 'rgba(74,60,60,0.24)')
      line(c, lip(0), 7, '#bcae92')
      line(c, lip(-2.6), 1.6, 'rgba(250,236,200,0.6)')
    }
    // channel mouths under timber lintels
    for (const x of [70, 230]) {
      rect(c, x - 30, 262, 60, 58, '#7c7064')
      rect(c, x - 25, 268, 50, 52, '#4c4e50')
      rect(c, x - 22, 276, 44, 44, '#3c4448')
      for (const y of [256, 262]) {
        rect(c, x - 36, y, 72, 6, '#86684e')
        rect(c, x - 36, y, 72, 1.6, '#ae8c68')
      }
      pool(c, x, 316, 22, 9, '110,196,190', 0.3)
      for (const s of [-1, 1]) line(c, [x + s * 32, 270, x + s * 34, 290, x + s * 31, 306], 1.6, '#76805c')
    }
    for (let k = 0; k < 9; k++) line(c, [10 + k * 35, 302 - (k % 3) * 12, 20 + k * 35, 298 - (k % 3) * 12, 30 + k * 35, 303 - (k % 3) * 12], 1.4, 'rgba(190,236,220,0.26)')
    rect(c, 0, 316, PANEL_W, 68, '#6c6458')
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
  // Lungarno: the thorny Gothic loggia of Santa Maria della Spina, pointed arches open to the river and its ochre houses
  spina: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#cac6c4')
    for (let y = 8; y < PANEL_H; y += 22) rect(c, 0, y, PANEL_W, 5, 'rgba(150,150,164,0.24)')
    const lancet = (x: number, w: number, tip: number, spring: number, foot: number, col: string) => {
      c.beginPath()
      c.moveTo(x, foot)
      c.lineTo(x, spring)
      c.quadraticCurveTo(x + w * 0.06, tip + (spring - tip) * 0.35, x + w / 2, tip)
      c.quadraticCurveTo(x + w * 0.94, tip + (spring - tip) * 0.35, x + w, spring)
      c.lineTo(x + w, foot)
      c.closePath()
      c.fillStyle = col
      c.fill()
    }
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      // blind gable with a rose
      area(c, [x + 6, 124, x + 40, 58, x + 74, 124], '#dedad4')
      area(c, [x + 14, 121, x + 40, 70, x + 66, 121], '#b9b4b6')
      for (const [r, col] of [[13, '#e4e0d8'], [10, '#a8b4c0']] as const) {
        c.beginPath()
        c.arc(x + 40, 102, r, 0, Math.PI * 2)
        c.fillStyle = col
        c.fill()
      }
      for (let k = 0; k < 6; k++) line(c, [x + 40, 102, x + 40 + Math.cos(k * 1.0472) * 10, 102 + Math.sin(k * 1.0472) * 10], 1.4, '#e4e0d8')
      // open arch: evening air, far bank, river
      lancet(x + 9, 62, 142, 196, 316, '#e2ded8')
      lancet(x + 13, 54, 149, 198, 316, '#e4d0b0')
      for (let k = 0; k < 4; k++) {
        const hx = x + 13 + k * 13.5
        const h = 34 + dice(i, k) * 16
        rect(c, hx, 274 - h, 13.5, h, ['#d8b48c', '#dcc09c', '#d0a688', '#d8bc94'][(i + k) % 4])
        rect(c, hx, 272 - h, 13.5, 3, '#c49078')
        for (const y of [262, 250]) for (const d of [3, 8]) rect(c, hx + d, y - 4, 2.6, 5, '#a89088')
      }
      rect(c, x + 13, 274, 54, 42, '#a4b0a2')
      for (const y of [282, 291, 303]) rect(c, x + 18 + dice(i, y) * 16, y, 22, 1, '#c4ccb8')
      // tracery: slim mullion and two little lancets' heads
      rect(c, x + 38.6, 190, 2.8, 126, '#d8d4ce')
      line(c, [x + 13, 206, x + 26, 184, x + 40, 206, x + 54, 184, x + 67, 206], 2.6, '#d8d4ce')
      c.beginPath()
      c.arc(x + 40, 178, 8, 0, Math.PI * 2)
      c.lineWidth = 2.4
      c.strokeStyle = '#d8d4ce'
      c.stroke()
      rect(c, x + 13, 296, 54, 3, '#e4e0d8')
      for (let k = 0; k < 6; k++) rect(c, x + 16 + k * 9.6, 299, 2.4, 17, '#d8d4ce')
    }
    for (let i = 0; i <= 4; i++) {
      const x = i * 80
      rect(c, x - 6, 132, 12, 184, '#d6d2cc')
      rect(c, x - 6, 132, 2, 184, '#ece8e0')
      rect(c, x + 3.6, 132, 2.4, 184, '#aeaab0')
      area(c, [x - 6, 132, x, 92, x + 6, 132], '#e4e0d8')
    }
    rect(c, 0, 128, PANEL_W, 4, '#e4e0d8')
    rect(c, 0, 316, PANEL_W, 70, '#a4a0a4')
  },
  // Borgo Stretto: warm plastered portico, brick arches over shuttered shops and a lit window
  portico: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#d0ac84')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      rect(c, x, 0, 80, 200, i % 2 ? '#d2ae86' : '#cca680')
      for (const y of [28, 104]) {
        rect(c, x + 26, y - 3, 28, 50, '#e0c49c')
        rect(c, x + 30, y, 20, 42, '#a08c80')
        for (const s of [18, 51]) {
          rect(c, x + s, y, 11, 42, '#8c9c80')
          for (let k = 4; k < 40; k += 5) rect(c, x + s + 1, y + k, 9, 1, '#788a70')
        }
        rect(c, x + 22, y + 44, 36, 3.6, '#e0c49c')
      }
      portal(c, x + 5, 236, 70, 82, '#b88468')
      for (let k = 0; k < 15; k++) {
        const a = Math.PI + ((k + 0.5) * Math.PI) / 15
        line(c, [x + 40 + Math.cos(a) * 30, 236 + Math.sin(a) * 30, x + 40 + Math.cos(a) * 34, 236 + Math.sin(a) * 34], 0.9, '#d8a888')
      }
      portal(c, x + 13, 238, 54, 80, i % 2 ? '#94786a' : '#8e7468')
      if (i % 2) {
        rect(c, x + 19, 248, 42, 46, '#e0c08a')
        for (const y of [262, 277]) {
          rect(c, x + 19, y, 42, 2, '#a07c60')
          for (let k = 0; k < 9; k++) rect(c, x + 21 + k * 4.4, y - 9 + (k % 3), 3.2, 9 - (k % 3), ['#a87468', '#8c9480', '#b89a70'][(k + i) % 3])
        }
        pool(c, x + 40, 270, 30, 34, '255,226,160', 0.1)
      } else {
        for (let y = 246; y < 316; y += 6) rect(c, x + 17, y, 46, 1, '#a88c7c')
      }
    }
    rect(c, 0, 158, PANEL_W, 6, '#e0c49c')
    rect(c, 0, 164, PANEL_W, 1.6, '#a88468')
    for (let i = 0; i <= 4; i++) {
      const x = i * 80
      rect(c, x - 6, 232, 12, 86, '#dcc4a0')
      rect(c, x - 6, 232, 2, 86, '#f0dcb8')
      rect(c, x + 3.4, 232, 2.6, 86, '#b49878')
      rect(c, x - 9, 226, 18, 7, '#e8d0a8')
    }
    rect(c, 0, 316, PANEL_W, 70, '#a88468')
  },
  // Piazza dei Cavalieri: Vasari's scratched plaster front, pale figures of leaf and scroll on grey, tall windows, busts in round niches
  sgraffito: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b8aca4')
    for (const y0 of [12, 112, 212]) {
      rect(c, 0, y0 - 12, PANEL_W, 5, '#dccfb8')
      rect(c, 0, y0 - 7, PANEL_W, 1.4, '#94888a')
      // running scroll frieze
      for (let x = 0; x < PANEL_W; x += 20) {
        c.beginPath()
        c.arc(x + 10, y0 + 2, 5, Math.PI * 0.1, Math.PI * 1.7)
        c.lineWidth = 1.8
        c.strokeStyle = '#d8ccb8'
        c.stroke()
        line(c, [x + 14.6, y0 + 4, x + 20, y0 + 6, x + 25 > PANEL_W ? PANEL_W : x + 25, y0 + 2], 1.3, '#d8ccb8')
      }
      for (let i = 0; i < 4; i++) {
        const x = i * 80
        rect(c, x + 24, y0 + 16, 32, 66, '#dccfb8')
        rect(c, x + 28, y0 + 22, 24, 56, '#8e98a0')
        rect(c, x + 39, y0 + 22, 2, 56, '#c8bcac')
        rect(c, x + 28, y0 + 44, 24, 2, '#c8bcac')
        area(c, [x + 21, y0 + 17, x + 40, y0 + 9, x + 59, y0 + 17], '#e6dac2')
        // scratched candelabrum between the windows
        line(c, [x, y0 + 78, x, y0 + 22], 1.6, '#d8ccb8')
        for (const k of [30, 46, 62]) for (const s of [-1, 1]) {
          if (x === 0 && s < 0) continue
          line(c, [x, y0 + k + 8, x + s * 7, y0 + k + 3, x + s * 9, y0 + k - 4], 1.5, '#d8ccb8')
          for (const [dx, dy] of [[9, -5], [5, 1]] as const) {
            c.beginPath()
            c.ellipse(x + s * dx, y0 + k + dy, 2, 3.4, s * 0.5, 0, Math.PI * 2)
            c.fillStyle = '#d8ccb8'
            c.fill()
          }
        }
      }
      for (const k of [30, 46, 62]) line(c, [PANEL_W, y0 + k + 8, PANEL_W - 7, y0 + k + 3, PANEL_W - 9, y0 + k - 4], 1.5, '#d8ccb8')
    }
    rect(c, 0, 304, PANEL_W, 12, '#dccfb8')
    rect(c, 0, 316, PANEL_W, 70, '#948884')
  },
  // Pisa's Baptistery: tall pale columns under wide striped arches, an upper gallery of small arches, light falling from the dome
  baptistery: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c8c0b4')
    for (let y = 0; y < PANEL_H; y += 24) rect(c, 0, y, PANEL_W, 5, 'rgba(120,146,140,0.3)')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      portal(c, x + 28, 44, 24, 48, '#e0d8c8')
      portal(c, x + 31, 45, 18, 44, '#a8b4bc')
      rect(c, x + 39.2, 36, 1.6, 53, '#e0d8c8')
      for (let k = 0; k < 4; k++) {
        portal(c, x + 3 + k * 20, 134, 14, 30, '#a59c9c')
        rect(c, x + 18 + k * 20, 130, 3.4, 34, '#e4dccc')
        rect(c, x + 17 + k * 20, 128, 5.4, 2.6, '#eee6d6')
      }
      // striped arch: rings of alternating voussoirs
      portal(c, x + 5, 232, 70, 90, '#dcd4c4')
      for (let k = 0; k < 11; k++) {
        const a = Math.PI + ((k + 0.5) * Math.PI) / 11
        if (k % 2) continue
        const [ca, sa] = [Math.cos(a), Math.sin(a)]
        line(c, [x + 40 + ca * 28, 232 + sa * 28, x + 40 + ca * 34, 232 + sa * 34], 5.4, '#9aaca4')
      }
      portal(c, x + 14, 232, 52, 90, '#a8a09e')
      portal(c, x + 19, 238, 42, 84, '#b4aca8')
      rect(c, x + 14, 262, 52, 1.4, '#c4bcb2')
    }
    for (let i = 0; i <= 4; i++) {
      const x = i * 80
      rect(c, x - 7, 226, 14, 96, '#d8d0c0')
      rect(c, x - 7, 226, 2.4, 96, '#eee6d6')
      rect(c, x + 4, 226, 3, 96, '#b0a8a0')
      rect(c, x - 10, 218, 20, 8, '#e6decc')
      rect(c, x - 9, 308, 18, 8, '#e0d8c8')
    }
    for (const y of [116, 168]) {
      rect(c, 0, y, PANEL_W, 6, '#e0d8c8')
      rect(c, 0, y + 6, PANEL_W, 1.6, '#a09894')
    }
    for (const x of [70, 230]) area(c, [x, 0, x + 34, 0, x + 84, 316, x + 14, 316], 'rgba(255,236,190,0.08)')
    rect(c, 0, 316, PANEL_W, 70, '#a29a92')
  },
  // Inside the Leaning Tower: a bare warm cylinder of stone, a slit window per storey, the stair's shadow winding up, every course a little out of true
  campanile: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c4ac8e')
    for (let y = 0, j = 0; y < PANEL_H; y += 16, j++) for (let k = 0; k < 8; k++) {
      const x = k * 40 + (j % 2) * 20
      const w = Math.min(40, PANEL_W - x)
      const d = dice(k, j)
      if (d < 0.3) rect(c, x, y, w, 16, 'rgba(232,212,176,0.3)')
      else if (d > 0.76) rect(c, x, y, w, 16, 'rgba(136,108,92,0.14)')
      rect(c, x, y, 0.8, 16, 'rgba(120,92,78,0.26)')
      rect(c, x, y, w, 0.8, 'rgba(120,92,78,0.26)')
    }
    // the stair: a slanted band seen through the wall's shadow, one turn per panel
    for (const y0 of [70, 198]) {
      area(c, [0, y0 + 64, 160, y0, 160, y0 + 12, 0, y0 + 76], '#dcc6a4')
      area(c, [0, y0 + 76, 160, y0 + 12, 160, y0 + 20, 0, y0 + 84], '#96806c')
      area(c, [160, y0, 320, y0 + 64, 320, y0 + 76, 160, y0 + 12], '#d0b896')
      area(c, [160, y0 + 12, 320, y0 + 76, 320, y0 + 84, 160, y0 + 20], '#8e7866')
      for (let k = 0; k < 16; k++) rect(c, k * 20 + 9, y0 + 64 - (k < 8 ? k * 8 + 4 : (15 - k) * 8 + 4) - 9, 1.2, 9, '#8a7260')
    }
    for (const [x, y] of [[80, 30], [240, 42], [80, 172], [240, 160], [160, 262]] as const) {
      pool(c, x, y + 8, 24, 30, '255,232,180', 0.08)
      portal(c, x - 9, y - 6, 18, 34, '#e2cca8')
      portal(c, x - 4, y - 4, 8, 30, '#dfe6e2')
      rect(c, x - 11, y + 28, 22, 3, '#e8d4b0')
    }
    rect(c, 0, 316, PANEL_W, 70, '#96806c')
  },
  // The collider tunnel: a grey concrete vault, one endless pale blue magnet line on orange jacks, cable trays, round lamps
  collider: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#8a96a2')
    for (let i = 0; i < 4; i++) {
      rect(c, i * 80, 0, 80, PANEL_H, i % 2 ? '#8f9ba6' : '#86929e')
      rect(c, i * 80, 0, 2, PANEL_H, '#a4b0b8')
      rect(c, i * 80 + 2, 0, 1.2, PANEL_H, '#707c8a')
    }
    for (const [y, col] of [[96, '#c4946c'], [108, '#a4b0b8'], [116, '#6e8cac']] as const) {
      rect(c, 0, y, PANEL_W, 5, col)
      rect(c, 0, y + 5, PANEL_W, 1.2, '#66727e')
    }
    for (let x = 20; x < PANEL_W; x += 40) rect(c, x, 90, 3, 36, '#76828e')
    for (let x = 40; x < PANEL_W; x += 80) {
      pool(c, x, 74, 40, 46, '224,242,255', 0.09)
      rect(c, x - 15, 62, 30, 5, '#e4eef0')
      rect(c, x - 17, 60, 34, 2.4, '#707c8a')
    }
    // magnets: two per panel with a silver bellows between them
    rect(c, 0, 218, PANEL_W, 46, '#b4bec6')
    for (let x = 0; x < PANEL_W; x += 5) rect(c, x, 218, 1.2, 46, '#94a0aa')
    for (const x of [10, 170]) {
      rect(c, x, 208, 140, 66, '#6e92bc')
      rect(c, x, 208, 140, 8, '#a2c0dc')
      rect(c, x, 262, 140, 12, '#56779e')
      for (const k of [0, 44, 88, 133]) {
        rect(c, x + k, 206, 7, 70, '#cc9870')
        rect(c, x + k, 206, 1.8, 70, '#e4bc98')
      }
      rect(c, x + 58, 232, 24, 14, '#d8dedc')
      for (const y of [236, 240]) rect(c, x + 61, y, 18, 1.2, '#7a8a9a')
      for (const k of [20, 110]) {
        area(c, [x + k, 276, x + k + 14, 276, x + k + 20, 316, x + k - 6, 316], '#7a8692')
        rect(c, x + k, 276, 3, 34, '#a4b0b8')
      }
    }
    rect(c, 0, 316, PANEL_W, 70, '#74808a')
    rect(c, 0, 310, PANEL_W, 3, '#d0b878')
  },
  // Saint-Pierre: cool grey nave, clustered shafts, pointed arches, tall stained lancets, a bell in the open loft
  cathedral: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a2a4a8')
    for (let y = 0, j = 0; y < PANEL_H; y += 18, j++) for (let k = 0; k < 8; k++) {
      const x = k * 40 + (j % 2) * 20
      const w = Math.min(40, PANEL_W - x)
      const d = dice(k + 3, j)
      if (d < 0.32) rect(c, x, y, w, 18, 'rgba(202,204,202,0.24)')
      rect(c, x, y, 0.8, 18, 'rgba(98,102,116,0.28)')
      rect(c, x, y, w, 0.8, 'rgba(98,102,116,0.28)')
    }
    const lancet = (x: number, w: number, tip: number, spring: number, foot: number, col: string) => {
      c.beginPath()
      c.moveTo(x, foot)
      c.lineTo(x, spring)
      c.quadraticCurveTo(x + w * 0.08, tip + (spring - tip) * 0.35, x + w / 2, tip)
      c.quadraticCurveTo(x + w * 0.92, tip + (spring - tip) * 0.35, x + w, spring)
      c.lineTo(x + w, foot)
      c.closePath()
      c.fillStyle = col
      c.fill()
    }
    const GLASS = ['#7c96b8', '#b88488', '#c4ac7c', '#86a894']
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      if (i % 2) {
        // stained lancets
        for (const lx of [x + 17, x + 43]) {
          lancet(lx - 3, 26, 50, 78, 186, '#c4c6c4')
          lancet(lx, 20, 56, 80, 183, '#6c7488')
          c.save()
          lancet(lx + 1.4, 17.2, 59, 81, 181.6, '#7c96b8')
          c.clip()
          for (let k = 0; k < 9; k++) for (const s of [0, 1]) {
            const g = GLASS[(k * 2 + s + i + (lx > x + 30 ? 1 : 0)) % 4]
            area(c, [lx + s * 10, 60 + k * 14, lx + 10 + s * 10, 60 + k * 14, lx + 10 + s * 10, 72.6 + k * 14, lx + s * 10, 72.6 + k * 14], g)
          }
          for (const y of [94, 126, 158]) {
            c.beginPath()
            c.arc(lx + 10, y, 6, 0, Math.PI * 2)
            c.fillStyle = '#e0cca0'
            c.fill()
            c.beginPath()
            c.arc(lx + 10, y, 3.6, 0, Math.PI * 2)
            c.fillStyle = '#b88488'
            c.fill()
          }
          c.restore()
        }
        area(c, [x + 14, 186, x + 66, 186, x + 34, 316, x - 24, 316], 'rgba(244,214,170,0.07)')
      } else {
        // bell loft: dark louvred opening, a bronze bell
        lancet(x + 14, 52, 46, 92, 186, '#c4c6c4')
        lancet(x + 18, 44, 53, 94, 182, '#7e8492')
        rect(c, x + 18, 100, 44, 4, '#94806c')
        rect(c, x + 38.6, 104, 2.8, 8, '#6c6664')
        area(c, [x + 34, 112, x + 46, 112, x + 49, 134, x + 55, 144, x + 25, 144, x + 31, 134], '#b49460')
        area(c, [x + 34, 112, x + 38, 112, x + 36, 134, x + 32, 144, x + 25, 144, x + 31, 134], '#d0b480')
        rect(c, x + 25, 142, 30, 2.4, '#94764c')
        c.beginPath()
        c.arc(x + 40, 147, 3, 0, Math.PI * 2)
        c.fillStyle = '#6c6664'
        c.fill()
      }
      lancet(x + 8, 64, 204, 246, 316, '#bcbebe')
      lancet(x + 13, 54, 212, 248, 316, '#888c98')
    }
    for (let i = 0; i <= 4; i++) {
      const x = i * 80
      for (const [d, w, col] of [[-7, 14, '#b4b6b6'], [-4.5, 3, '#d0d2ce'], [1.5, 3, '#c0c2c0'], [5, 2, '#888c98']] as const) rect(c, x + d, 0, w, 316, col)
      rect(c, x - 9, 226, 18, 6, '#cccec8')
      rect(c, x - 9, 306, 18, 10, '#c0c2be')
    }
    rect(c, 0, 192, PANEL_W, 5, '#c4c6c2')
    rect(c, 0, 197, PANEL_W, 1.4, '#82869a')
    rect(c, 0, 316, PANEL_W, 70, '#82868e')
  },
  // The Globe of Science and Innovation: great laminated ribs curving up into the dark, thin slats between them, a blue ring of light
  globe: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#8a705e')
    for (let y = 0; y < PANEL_H; y += 12) {
      rect(c, 0, y, PANEL_W, 8, y % 24 ? '#94785f' : '#8f745e')
      rect(c, 0, y, PANEL_W, 1, '#ac8c6c')
    }
    // crossed ribs, two families leaning against each other; both wrap at the panel's edge
    for (const [s, col, lit] of [[-1, '#a07c5a', '#c09a72'], [1, '#b48c64', '#d8b084']] as const)
      for (let k = -2; k < 6; k++) {
        const x = k * 80
        const rib = (o: number, w: number, k2: string) => {
          c.beginPath()
          c.moveTo(x + o, PANEL_H)
          c.bezierCurveTo(x + o + s * 14, 270, x + o + s * 46, 120, x + o + s * 80, 0)
          c.lineWidth = w
          c.lineCap = 'butt'
          c.strokeStyle = k2
          c.stroke()
        }
        rib(1.6, 9, 'rgba(64,44,44,0.28)')
        rib(0, 8, col)
        rib(-2.6, 1.8, lit)
      }
    for (const y of [84, 188]) {
      rect(c, 0, y, PANEL_W, 7, '#bc966c')
      rect(c, 0, y, PANEL_W, 1.6, '#e0bc90')
      rect(c, 0, y + 7, PANEL_W, 2, '#6c5450')
    }
    for (let x = 0; x < PANEL_W; x += 40) for (const y of [87.5, 191.5]) {
      c.beginPath()
      c.arc(x + 20, y, 1.4, 0, Math.PI * 2)
      c.fillStyle = '#7c8894'
      c.fill()
    }
    // the ring of light over the exhibition floor
    rect(c, 0, 226, PANEL_W, 14, 'rgba(130,190,220,0.12)')
    rect(c, 0, 230, PANEL_W, 5, '#a4c4d0')
    rect(c, 0, 230, PANEL_W, 1.4, '#def0f0')
    rect(c, 0, 296, PANEL_W, 20, '#7c6456')
    rect(c, 0, 296, PANEL_W, 1.6, '#b89470')
    rect(c, 0, 316, PANEL_W, 70, '#6c5850')
  },
  // Toy Museum: shelves as tall as houses, toys far bigger than the traveller, tall snowy windows between the cases
  toyhall: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b8a898')
    for (let x = 0; x < PANEL_W; x += 32) rect(c, x, 0, 16, PANEL_H, '#beae9e')
    const disc = (x: number, y: number, rx: number, ry: number, col: string) => {
      c.beginPath()
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
      c.fillStyle = col
      c.fill()
    }
    // two windows with evening snow
    for (const x of [6, 166]) {
      rect(c, x, 40, 44, 118, '#d0c2ae')
      rect(c, x + 4, 44, 36, 110, '#8c9cbc')
      rect(c, x + 4, 116, 36, 38, '#a4b0c8')
      for (let k = 0; k < 12; k++) disc(x + 7 + dice(k, x) * 30, 50 + dice(k, x + 1) * 98, 1.1, 1.1, '#dce4f0')
      rect(c, x + 21, 44, 2, 110, '#d0c2ae')
      for (const y of [80, 116]) rect(c, x + 4, y, 36, 2, '#d0c2ae')
      rect(c, x - 2, 158, 48, 4, '#dccebc')
    }
    // glass cases, two shelves each
    for (const x of [56, 216]) {
      rect(c, x, 20, 104, 296, '#94806f')
      rect(c, x + 4, 24, 96, 288, '#a8988a')
      rect(c, x, 20, 104, 3, '#cdb9a2')
      rect(c, x, 20, 2, 296, '#c0ab95')
      for (const y of [112, 204, 306]) {
        rect(c, x + 4, y, 96, 6, '#8c7868')
        rect(c, x + 4, y, 96, 1.4, '#ccb8a0')
      }
    }
    // case one: a teddy, a striped top and a ball, a doll's house
    for (const [dx, dy, rx, ry] of [[-13, -36, 6, 6], [13, -36, 6, 6], [0, -28, 15, 14], [0, -7, 17, 14], [-18, -9, 6, 11], [18, -9, 6, 11]] as const) disc(92 + dx, 100 + dy, rx, ry, '#b0906e')
    disc(92, 76, 7, 5.4, '#c8ac8a')
    for (const x of [86, 98, 92]) disc(x, x === 92 ? 74 : 69, 1.5, 1.5, '#6c5850')
    disc(134, 98, 14, 14, '#a88080')
    rect(c, 121, 95, 26, 5, '#d0bca4')
    area(c, [64, 172, 112, 172, 92, 200, 84, 200], '#8898a8')
    area(c, [68, 164, 108, 164, 112, 172, 64, 172], '#c0a47c')
    rect(c, 86, 148, 4, 16, '#9c7c68')
    area(c, [116, 204, 126, 158, 130, 158, 140, 204], '#a07874')
    for (const y of [170, 182, 194]) rect(c, 122, y, 12, 2.4, '#d0bca4')
    area(c, [62, 248, 108, 218, 154, 248], '#9c7874')
    rect(c, 68, 248, 80, 58, '#c4b09a')
    for (const x of [76, 100, 124]) for (const y of [256, 282]) {
      rect(c, x, y, 16, 17, '#a08c80')
      rect(c, x + 1.6, y + 1.6, 12.8, 13.8, '#d8bf94')
      rect(c, x + 7.4, y + 1.6, 1.2, 13.8, '#a08c80')
    }
    // case two: a drum, a jack-in-the-box, a wooden soldier and bricks
    rect(c, 228, 70, 36, 42, '#a07c78')
    for (let k = 0; k < 4; k++) line(c, [230 + k * 9, 74, 234.5 + k * 9, 108, 239 + k * 9, 74].map((v, i) => (i % 2 ? v : Math.min(264, v))), 1.2, '#d0bca4')
    rect(c, 226, 66, 40, 6, '#c4ac88')
    rect(c, 226, 107, 40, 5, '#c4ac88')
    rect(c, 280, 82, 30, 30, '#8898a8')
    rect(c, 283, 85, 24, 24, '#98a8b4')
    line(c, [295, 82, 289, 76, 301, 71, 290, 66, 295, 60], 2.4, '#b8a48c')
    disc(295, 50, 9, 9, '#ccb094')
    area(c, [285, 46, 295, 26, 305, 46], '#a07c78')
    for (const [x, w, y, h, col] of [[232, 28, 176, 28, '#a07c78'], [262, 28, 176, 28, '#8898a8'], [247, 28, 148, 28, '#c0a47c']] as const) {
      rect(c, x, y, w - 1, h, col)
      rect(c, x, y, w - 1, 2, '#ccbaa4')
    }
    disc(261, 162, 7, 7, '#d0bca4')
    rect(c, 300, 150, 12, 54, '#a89078')
    rect(c, 250, 236, 28, 32, '#a07470')
    rect(c, 252, 268, 10, 38, '#98a0a8')
    rect(c, 266, 268, 10, 38, '#98a0a8')
    rect(c, 254, 220, 20, 17, '#ccb094')
    rect(c, 252, 206, 24, 16, '#74707e')
    rect(c, 263, 238, 2, 28, '#d0b888')
    for (const x of [243, 279]) rect(c, x, 238, 6, 26, '#a07470')
    for (const x of [259, 268]) disc(x, 227, 1.3, 1.3, '#6c5850')
    for (const x of [56, 216]) area(c, [x + 12, 24, x + 36, 24, x + 14, 306, x + 4, 306, x + 4, 120], 'rgba(255,248,232,0.1)')
    rect(c, 0, 316, PANEL_W, 70, '#86746a')
  },
  // The watchmaker's cellar workshop: stone vault, one giant coiled mainspring, a row of pendulum clocks, tools over a bench
  clockshop: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#8c8290')
    for (let j = 0; j < 22; j++) for (let k = -1; k < 11; k++) {
      const x = k * 32 + (j % 2) * 16
      rect(c, x + 0.6, j * 16 + 0.6, 30.8, 14.8, dice(k, j) < 0.5 || k < 0 || k > 8 ? '#928896' : '#978e9a')
    }
    // the mainspring in its brass barrel, one to a panel, and its little wheel
    c.lineCap = 'round'
    const spring = (x: number, y: number, r: number) => {
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fillStyle = '#b89c70'
      c.fill()
      c.beginPath()
      c.arc(x, y, r * 0.9, 0, Math.PI * 2)
      c.fillStyle = '#776d7c'
      c.fill()
      for (const [w, col] of [[r * 0.075, '#a8acb8'], [r * 0.025, '#d0d2d4']] as const) {
        c.beginPath()
        for (let k = 0; k <= 200; k++) {
          const a = (k / 200) * Math.PI * 10
          const q = r * (0.14 + (k / 200) * 0.72)
          c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q)
        }
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      }
      c.beginPath()
      c.arc(x, y, r * 0.13, 0, Math.PI * 2)
      c.fillStyle = '#c8ac7c'
      c.fill()
    }
    spring(84, 200, 56)
    spring(250, 74, 40)
    // wall clocks with pendulums
    for (const [x, y, k] of [[176, 146, 1], [222, 158, 0.86], [272, 146, 1]] as const) {
      const w = 28 * k
      area(c, [x - w / 2 - 3, y, x, y - 17 * k, x + w / 2 + 3, y], '#705a58')
      rect(c, x - w / 2, y, w, 66 * k, '#7c6460')
      rect(c, x - w / 2, y, 1.6, 66 * k, '#a48874')
      rect(c, x - w / 2 + 4, y + w + 2, w - 8, 66 * k - w - 6, '#5e5260')
      c.beginPath()
      c.arc(x, y + w / 2, w * 0.4, 0, Math.PI * 2)
      c.fillStyle = '#d8cebc'
      c.fill()
      line(c, [x, y + w / 2, x + 3, y + w / 2 - 6], 1.2, '#5e5260')
      line(c, [x, y + w / 2, x - 6, y + w / 2 + 2], 1, '#5e5260')
      const s = x === 222 ? -5 : 5
      line(c, [x, y + w + 2, x + s, y + 58 * k], 1.1, '#c8ac7c')
      c.beginPath()
      c.arc(x + s, y + 58 * k, 4, 0, Math.PI * 2)
      c.fillStyle = '#c8ac7c'
      c.fill()
    }
    // tool rack and bench
    rect(c, 150, 244, 156, 3, '#a48874')
    for (let k = 0; k < 9; k++) {
      const x = 158 + k * 17
      rect(c, x, 247, 1.8, 14 + dice(k, 9) * 6, '#a8acb8')
      rect(c, x - 1, 246, 3.8, 6, '#7c6460')
    }
    rect(c, 0, 280, PANEL_W, 7, '#86706a')
    rect(c, 0, 280, PANEL_W, 1.6, '#b89c88')
    rect(c, 0, 287, PANEL_W, 29, '#6c5e66')
    for (let x = 10; x < PANEL_W; x += 40) {
      rect(c, x, 292, 28, 14, '#786870')
      rect(c, x + 12, 298, 4, 1.8, '#c8ac7c')
    }
    rect(c, 0, 316, PANEL_W, 70, '#645864')
  },
  // Durer House: plaster and dark beams, bull's-eye glass in the windows, prints drying on lines, brushes in a jug
  durer: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c0aa8e')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      rect(c, x, 0, 80, PANEL_H, i % 2 ? '#c4ae92' : '#bca68a')
    }
    for (const y of [4, 84, 148, 212]) {
      rect(c, 0, y, PANEL_W, 6, '#8e7060')
      rect(c, 0, y, PANEL_W, 1.4, '#b09078')
    }
    for (let x = 0; x < PANEL_W; x += 80) {
      rect(c, x, 0, 6, 316, '#8e7060')
      rect(c, x, 0, 1.4, 316, '#b09078')
      if (x % 160) line(c, [x + 8, 82, x + 26, 14], 5, '#957766')
    }
    // bull's-eye windows
    const pane = (x: number, y: number, w: number, h: number) => {
      rect(c, x, y, w, h, '#927462')
      rect(c, x + 2.4, y + 2.4, w - 4.8, h - 4.8, '#a4a894')
      for (let v = y + 7; v < y + h - 4; v += 8) for (let u = x + 7; u < x + w - 4; u += 8) {
        c.beginPath()
        c.arc(u, v, 3.5, 0, Math.PI * 2)
        c.fillStyle = '#ccc8a4'
        c.fill()
        c.beginPath()
        c.arc(u, v, 1.2, 0, Math.PI * 2)
        c.fillStyle = '#b4b498'
        c.fill()
      }
    }
    pane(106, 28, 30, 46)
    pane(262, 28, 30, 46)
    pane(24, 226, 38, 54)
    pane(184, 226, 38, 54)
    // prints on a line: a hare, a rhinoceros, the square of numbers
    for (const [x, y] of [[86, 100], [246, 100], [6, 164]] as const) line(c, [x, y, x + 37, y + 3, x + 74, y], 0.8, '#8e7060')
    const sheet = (x: number, y: number, w: number, h: number) => {
      rect(c, x, y, w, h, '#ded0b0')
      rect(c, x + 2, y + 2, w - 4, h - 4, '#d2c2a2')
      rect(c, x + w / 2 - 1, y - 2, 2, 4, '#8e7060')
    }
    const ink = '#a08a78'
    const blot = (x: number, y: number, rx: number, ry: number, a = 0) => {
      c.beginPath()
      c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2)
      c.fillStyle = ink
      c.fill()
    }
    sheet(96, 103, 24, 32)
    blot(107, 124, 7, 5)
    blot(113, 117, 3.8, 3.2)
    blot(111, 110, 1.3, 5, -0.2)
    blot(114.6, 110, 1.3, 5, 0.2)
    sheet(128, 103, 24, 32)
    for (let k = 0; k < 16; k++) if ((k + (k >> 2)) % 2) rect(c, 131 + (k % 4) * 4.6, 107 + (k >> 2) * 4.6, 4, 4, ink)
    rect(c, 131, 129, 18, 1.4, ink)
    sheet(254, 103, 40, 28)
    blot(272, 117, 11, 6.4)
    blot(284, 119, 5, 4)
    area(c, [286, 117, 291, 111, 289, 120], ink)
    for (const x of [264, 269, 276, 280]) rect(c, x, 121, 2.6, 6, ink)
    sheet(16, 167, 22, 30)
    line(c, [27, 172, 27, 190], 1, ink)
    for (const s of [-1, 1]) area(c, [27, 184, 27 + s * 7, 174, 27 + s * 3, 188], ink)
    sheet(46, 167, 26, 30)
    for (let k = 0; k < 5; k++) line(c, [50, 172 + k * 5, 68, 172 + k * 5], 1, ink)
    // desk with a jug of brushes, a chest
    for (const x of [92, 252]) {
      rect(c, x, 276, 56, 5, '#86685a')
      rect(c, x, 276, 56, 1.4, '#b09078')
      for (const k of [4, 47]) rect(c, x + k, 281, 5, 35, '#86685a')
      for (const k of [0, 1, 2]) line(c, [x + 15, 268, x + 11 + k * 4, 254 - k], 1.2, '#a88a70')
      rect(c, x + 10, 264, 10, 12, '#98a09c')
      area(c, [x + 28, 276, x + 32, 262, x + 50, 262, x + 46, 276], '#ded0b0')
    }
    rect(c, 0, 316, PANEL_W, 70, '#8a7262')
  },
  // Kaiserburg's Deep Well: rough courses of castle rock going down in rings, a rope, candles in niches, darker towards the bottom
  deepwell: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#7c7078')
    for (let j = 0; j < 24; j++) for (let k = -1; k < 11; k++) {
      const x = k * 32 + (j % 2) * 16
      const v = k < 0 || k > 8 ? 0.4 : dice(k + 5, j)
      rect(c, x + 0.7, j * 16 + 0.7, 30.6, 14.6, v < 0.34 ? '#857880' : v < 0.7 ? '#8a7e84' : '#90848a')
      rect(c, x + 0.7, j * 16 + 0.7, 30.6, 1.2, '#9c9094')
    }
    for (const y of [150, 262]) {
      rect(c, 0, y, PANEL_W, 9, '#988a88')
      rect(c, 0, y, PANEL_W, 1.8, '#b4a49c')
      rect(c, 0, y + 9, PANEL_W, 3, '#665c68')
    }
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      // barred niche with a candle
      portal(c, x + 28, 196, 26, 40, '#6a606c')
      pool(c, x + 41, 214, 24, 26, '255,212,140', 0.1)
      rect(c, x + 38, 216, 6, 20, '#d8c8ac')
      area(c, [x + 38.6, 215, x + 41, 206, x + 43.4, 215], '#f4d08c')
      line(c, [x + 104, 0, x + 104, 300], 1.8, '#a8947c')
      for (let y = 4; y < 300; y += 9) rect(c, x + 103.2, y, 1.8, 2.4, '#c4ae90')
    }
    for (const y of [280, 298, 316]) rect(c, 0, y, PANEL_W, PANEL_H - y, 'rgba(56,44,62,0.2)')
    rect(c, 0, 316, PANEL_W, 70, '#5e5660')
  },
  // inside a market chimney: warm sooty brick, darker towards the hearth
  flue: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#6c5658')
    for (let j = 0; j < 48; j++) for (let k = -1; k < 21; k++) {
      const v = k < 0 || k > 18 ? 0.5 : dice(k, j + 3)
      rect(c, k * 16 + (j % 2) * 8 + 0.5, j * 8 + 0.5, 15, 7, v < 0.4 ? '#80666a' : v < 0.8 ? '#8a6e6c' : '#947874')
    }
    for (let x = 0; x < PANEL_W; x += 40) area(c, [x + 4, PANEL_H, x + 14, 130 + dice(x, 2) * 60, x + 28, PANEL_H], 'rgba(48,34,48,0.14)')
  },
  // The Frauenkirche's Mannleinlaufen: the emperor under his canopy, seven electors on the ring before him, the blue moon ball above, all in
  // pale painted wood and stone
  carillon: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b0989a')
    for (let j = 0; j < 20; j++) for (let k = -1; k < 11; k++) rect(c, k * 32 + (j % 2) * 16 + 0.6, j * 16 + 0.6, 30.8, 14.8, k < 0 || k > 8 || dice(k, j) < 0.5 ? '#b69ea0' : '#baa4a4')
    // stepped gable tracery
    for (let i = 0; i < 8; i++) {
      const x = i * 40
      portal(c, x + 8, 26, 24, 52, '#a08a90')
      portal(c, x + 11, 28, 18, 48, i % 2 ? '#8c9cb4' : '#94a4b8')
      rect(c, x + 19, 18, 2, 58, '#c8b4b0')
      rect(c, x + 2, 0, 3, 88, '#c8b4b0')
      rect(c, x + 2, 0, 1, 88, '#dcccc4')
    }
    rect(c, 0, 86, PANEL_W, 7, '#ccb8b2')
    rect(c, 0, 86, PANEL_W, 1.6, '#e4d6cc')
    rect(c, 0, 93, PANEL_W, 2.4, '#8e7a84')
    // blue dial with a gilded ring, the moon ball over it
    const disc = (x: number, y: number, r: number, col: string) => {
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fillStyle = col
      c.fill()
    }
    for (const x of [160]) {
      disc(x, 150, 47, '#c8ac78')
      disc(x, 150, 42, '#7c90b4')
      disc(x, 150, 27, '#8ca0be')
      for (let k = 0; k < 24; k++) {
        const a = (k * Math.PI) / 12
        line(c, [x + Math.cos(a) * 32, 150 + Math.sin(a) * 32, x + Math.cos(a) * 38, 150 + Math.sin(a) * 38], k % 6 ? 1.2 : 2.4, '#dcc898')
      }
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8
        area(c, [x + Math.cos(a - 0.12) * 12, 150 + Math.sin(a - 0.12) * 12, x + Math.cos(a) * 23, 150 + Math.sin(a) * 23, x + Math.cos(a + 0.12) * 12, 150 + Math.sin(a + 0.12) * 12], '#ccb488')
      }
      disc(x, 150, 13, '#ccb488')
      line(c, [x, 150, x + 15, 128], 3, '#eadcb4')
    }
    // side bays: trumpeters under gables
    for (const x of [40, 280]) {
      area(c, [x - 26, 124, x, 98, x + 26, 124], '#c8b4b0')
      portal(c, x - 20, 142, 40, 58, '#98848e')
      const s = x < 160 ? 1 : -1
      area(c, [x - 9, 200, x - 6, 164, x + 6, 164, x + 9, 200], '#a88084')
      disc(x, 157, 6, '#d0b4a0')
      rect(c, x - 7, 148, 14, 4, '#c8ac78')
      line(c, [x + s * 4, 160, x + s * 18, 152], 2, '#d8bc84')
      rect(c, x - 24, 200, 48, 4, '#d4c2b8')
    }
    // the walk: rail, electors in alternating robes, all looking to the emperor's side
    rect(c, 0, 210, PANEL_W, 5, '#ccb8b2')
    rect(c, 0, 210, PANEL_W, 1.4, '#e4d6cc')
    rect(c, 0, 215, PANEL_W, 65, '#9a8690')
    for (let k = 0; k < 8; k++) {
      const x = 20 + k * 40
      portal(c, x - 15, 234, 30, 46, '#8c7a88')
      area(c, [x - 9, 280, x - 6, 248, x + 6, 248, x + 9, 280], ['#ac7c80', '#7c94a8', '#a89c74', '#84a090'][k % 4])
      rect(c, x - 6.6, 248, 13.2, 3, '#dcd0c4')
      disc(x, 242, 5, '#d0b4a0')
      area(c, [x - 6, 239, x - 6, 234, x - 3, 237, x, 233, x + 3, 237, x + 6, 234, x + 6, 239], '#d0b47c')
      rect(c, x + 6, 256, 5, 1.6, '#d0b47c')
    }
    rect(c, 0, 280, PANEL_W, 8, '#ccb8b2')
    rect(c, 0, 280, PANEL_W, 1.8, '#e4d6cc')
    for (let x = 0; x < PANEL_W; x += 20) {
      rect(c, x, 288, 20, 28, x % 40 ? '#a4909a' : '#ac989e')
      rect(c, x + 9, 293, 2, 18, '#c0aeac')
    }
    rect(c, 0, 316, PANEL_W, 70, '#84747e')
  },
  // The watchmakers' attic workshop: a north-lit row of tall windows over the lake, long benches, big brass wheels idling on the wall
  atelier: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b4a08a')
    for (let x = 0; x < PANEL_W; x += 20) {
      rect(c, x, 0, 20, PANEL_H, dice(x, 4) < 0.5 ? '#b09c86' : '#b8a48e')
      rect(c, x, 0, 0.9, PANEL_H, '#988470')
    }
    const wheel = (x: number, y: number, r: number, n: number, col: string, dark: string) => {
      const ring = (q: number, k: string) => {
        c.beginPath()
        c.arc(x, y, q, 0, Math.PI * 2)
        c.fillStyle = k
        c.fill()
      }
      for (let k = 0; k < n; k++) {
        const a = (k * Math.PI * 2) / n
        line(c, [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, x + Math.cos(a) * r * 1.09, y + Math.sin(a) * r * 1.09], (r * 3.1) / n, col)
      }
      ring(r, col)
      ring(r * 0.78, dark)
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5 + r
        line(c, [x, y, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], r * 0.11, col)
      }
      ring(r * 0.2, col)
      ring(r * 0.09, '#b0686c')
    }
    wheel(60, 66, 40, 30, '#c8aa70', '#a48e76')
    wheel(122, 104, 25, 20, '#b8bcb8', '#a08c78')
    wheel(222, 60, 34, 26, '#c8aa70', '#a48e76')
    wheel(276, 98, 22, 18, '#ccae78', '#a08c78')
    rect(c, 0, 146, PANEL_W, 7, '#947c66')
    rect(c, 0, 146, PANEL_W, 1.6, '#d0bca0')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      rect(c, x + 8, 164, 64, 90, '#d4c4a8')
      rect(c, x + 12, 168, 56, 82, '#b8d2dc')
      area(c, [x + 12, 222, x + 26, 208, x + 38, 216, x + 52, 204, x + 68, 218, x + 68, 226, x + 12, 226], '#a0b4c6')
      rect(c, x + 12, 226, 56, 24, '#94bccc')
      rect(c, x + 39, 168, 2, 82, '#d4c4a8')
      for (const y of [194, 221]) rect(c, x + 12, y, 56, 1.8, '#d4c4a8')
      rect(c, x + 5, 254, 70, 4, '#dccab0')
    }
    // bench with lamps and glass domes
    rect(c, 0, 274, PANEL_W, 7, '#a07c5e')
    rect(c, 0, 274, PANEL_W, 1.6, '#cca884')
    rect(c, 0, 281, PANEL_W, 35, '#7e6654')
    for (let x = 14; x < PANEL_W; x += 40) {
      rect(c, x, 286, 26, 10, '#8c7260')
      rect(c, x + 11, 290, 4, 1.8, '#d0b078')
    }
    for (const x of [40, 200]) {
      line(c, [x, 274, x + 3, 262, x - 6, 255], 1.6, '#66706e')
      area(c, [x - 13, 258, x - 4, 251, x - 2, 256, x - 9, 262], '#6c8e92')
      portal(c, x + 60, 265, 14, 9, 'rgba(236,244,240,0.6)')
      rect(c, x + 58, 272, 18, 2, '#c8aa70')
    }
    rect(c, 0, 316, PANEL_W, 70, '#7e6856')
  },
  // Los Angeles, the purple and gold hall: lamps on a truss, two tiers of a soft crowd, a gold ribbon, courtside boards over a gleaming floor
  courthall: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#4e4470')
    for (const y of [22, 52]) {
      rect(c, 0, y, PANEL_W, 3, '#6c6290')
      rect(c, 0, y, PANEL_W, 1, '#8478a4')
    }
    for (let x = 0; x < PANEL_W; x += 20) line(c, [x, 53, x + 10, 25, x + 20, 53], 1.4, '#645a88')
    for (let i = 0; i < 4; i++) {
      const x = i * 80 + 40
      area(c, [x - 5, 66, x + 5, 66, x + 38, 210, x - 38, 210], 'rgba(255,232,170,0.07)')
      area(c, [x - 4, 66, x + 4, 66, x + 20, 210, x - 20, 210], 'rgba(255,232,170,0.07)')
      rect(c, x - 9, 56, 18, 9, '#3c3458')
      rect(c, x - 7, 63, 14, 3.4, '#ecd8a4')
      // plain long banners, no names
      const b = i % 2 ? '#a4884c' : '#6a5298'
      area(c, [x + 24, 58, x + 48, 58, x + 48, 100, x + 36, 108, x + 24, 100], b)
      rect(c, x + 27, 64, 18, 2, i % 2 ? '#6a5298' : '#b89c5c')
      rect(c, x + 27, 92, 18, 2, i % 2 ? '#6a5298' : '#b89c5c')
    }
    const crowd = (y: number, rows: number, dark: string) => {
      rect(c, 0, y, PANEL_W, rows * 13 + 4, dark)
      for (let j = 0; j < rows; j++) for (let k = 0; k < 32; k++) {
        const x = k * 10 + 2 + (j % 2) * 2
        const v = dice(k, j + y)
        c.beginPath()
        c.ellipse(x + 2, y + 14 + j * 13, 4, 6, 0, Math.PI, 0)
        c.fillStyle = v < 0.4 ? '#5e5280' : v < 0.7 ? '#665878' : '#70626e'
        c.fill()
        c.beginPath()
        c.arc(x + 2, y + 5.6 + j * 13 - (v > 0.86 ? 1.6 : 0), 2.5, 0, Math.PI * 2)
        c.fillStyle = ['#746680', '#6a5e78', '#7c6e80'][Math.floor(v * 17) % 3]
        c.fill()
      }
    }
    crowd(118, 4, '#483e66')
    rect(c, 0, 174, PANEL_W, 13, '#3e3560')
    for (let x = 4; x < PANEL_W; x += 40) {
      rect(c, x, 178, 22, 5, '#b89a58')
      rect(c, x + 26, 178, 8, 5, '#7a64a8')
    }
    rect(c, 0, 187, PANEL_W, 2, '#8478a4')
    crowd(190, 5, '#52466e')
    rect(c, 0, 258, PANEL_W, 4, '#a08c64')
    rect(c, 0, 258, PANEL_W, 1.2, '#cdb680')
    rect(c, 0, 262, PANEL_W, 54, '#5e4c86')
    for (let x = 0; x < PANEL_W; x += 80) {
      rect(c, x + 3, 268, 74, 40, '#665490')
      rect(c, x + 3, 268, 74, 1.4, '#8874ac')
      for (const k of [18, 40, 62]) area(c, [x + k - 6, 288, x + k, 280, x + k + 6, 288, x + k, 296], k === 40 ? '#a08a5c' : '#74629c')
    }
    // the walked ground is deep purple: the wall stays paler and dustier than it
    rect(c, 0, 0, PANEL_W, 316, 'rgba(204,184,192,0.42)')
    rect(c, 0, 316, PANEL_W, 70, '#a48c80')
    for (let i = 0; i < 4; i++) area(c, [i * 80 + 26, 316, i * 80 + 54, 316, i * 80 + 48, 372, i * 80 + 32, 372], 'rgba(255,232,180,0.1)')
  },
  // Griffith: the planetarium's dome of constellations, a bronze rail of planets, warm lamps in a coffered dado
  planetarium: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#333a62')
    for (let i = 0; i < 5; i++) rect(c, 0, 40 + i * 34, PANEL_W, 230, 'rgba(118,104,146,0.09)')
    c.beginPath()
    for (let x = 0; x <= PANEL_W; x += 8) c.lineTo(x, 104 + Math.sin((x / PANEL_W) * Math.PI * 2) * 26)
    for (let x = PANEL_W; x >= 0; x -= 8) c.lineTo(x, 146 + Math.sin((x / PANEL_W) * Math.PI * 2 + 0.4) * 24)
    c.closePath()
    c.fillStyle = 'rgba(156,150,196,0.12)'
    c.fill()
    for (let k = 0; k < 90; k++) {
      c.beginPath()
      c.arc(4 + dice(k, 1) * 312, 6 + dice(k, 2) * 216, 0.5 + dice(k, 3) * 0.8, 0, Math.PI * 2)
      c.fillStyle = k % 5 ? 'rgba(206,212,236,0.55)' : 'rgba(244,226,180,0.7)'
      c.fill()
    }
    const figure = (p: readonly number[]) => {
      line(c, p, 0.9, 'rgba(176,184,220,0.42)')
      for (let q = 0; q < p.length; q += 2) {
        c.beginPath()
        c.arc(p[q], p[q + 1], 1.9, 0, Math.PI * 2)
        c.fillStyle = '#d2cfe0'
        c.fill()
      }
    }
    figure([22, 62, 42, 54, 60, 62, 78, 72, 82, 90, 110, 88, 108, 68, 78, 72])
    figure([150, 160, 162, 130, 184, 128, 196, 158, 176, 172, 150, 160])
    figure([222, 38, 240, 58, 258, 40, 276, 62, 298, 46])
    figure([232, 176, 250, 150, 272, 160, 290, 140])
    rect(c, 0, 230, PANEL_W, 6, '#86745e')
    rect(c, 0, 230, PANEL_W, 1.6, '#bca078')
    for (const [x, r, col] of [[36, 6, '#a88e74'], [92, 9, '#b48a6a'], [156, 11, '#7c94a8'], [220, 13, '#b89c78'], [284, 8, '#9c8898']] as const) {
      rect(c, x - 0.6, 236, 1.2, 8, '#86745e')
      c.beginPath()
      c.arc(x, 244 + r, r, 0, Math.PI * 2)
      c.fillStyle = col
      c.fill()
      if (r === 13) line(c, [x - 21, 262, x + 21, 252], 2, '#cbb490')
    }
    rect(c, 0, 278, PANEL_W, 38, '#5e5468')
    rect(c, 0, 278, PANEL_W, 1.6, '#96846e')
    for (let x = 0; x < PANEL_W; x += 40) {
      rect(c, x + 5, 284, 30, 26, '#6a5f72')
      pool(c, x + 20, 297, 9, 9, '255,218,150', 0.12)
    }
    rect(c, 0, 316, PANEL_W, 70, '#4a4258')
  },
  // Montreal, the city under the city: a tiled station with big rounds of colour, a mezzanine rail, lit shop windows
  undercity: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b8b2b0')
    for (let x = 0; x < PANEL_W; x += 40) {
      rect(c, x, 0, 40, 72, x % 80 ? '#aea8a8' : '#b4aeac')
      rect(c, x + 6, 58, 28, 5, '#efe6cc')
      pool(c, x + 20, 66, 20, 18, '255,244,210', 0.07)
    }
    rect(c, 0, 70, PANEL_W, 5, '#989498')
    for (let y = 75; y < 196; y += 11) for (let k = -1; k < 15; k++) {
      const v = k < 0 || k > 12 ? 0.5 : dice(k, y)
      rect(c, k * 22.857 + ((y / 11) % 2 > 1 ? 11.4 : 0) + 0.5, y + 0.5, 21.9, 10, v < 0.4 ? '#c4bcb4' : v < 0.8 ? '#cac2ba' : '#bfb6b0')
    }
    for (const [x, col, inner] of [[40, '#c08a6c', '#ccae88'], [120, '#8ca89c', '#bcc4b0'], [200, '#c2a468', '#d4c298'], [280, '#8c9cb8', '#b4bcc8']] as const) {
      for (const [r, q] of [[27, col], [19, '#cac2ba'], [12, inner]] as const) {
        c.beginPath()
        c.arc(x, 132, r, 0, Math.PI * 2)
        c.fillStyle = q
        c.fill()
      }
    }
    rect(c, 0, 196, PANEL_W, 8, '#96929c')
    rect(c, 0, 196, PANEL_W, 1.6, '#d8d2cc')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      rect(c, x + 7, 214, 66, 100, '#8c868e')
      rect(c, x + 10, 226, 60, 72, '#dccca8')
      rect(c, x + 10, 217, 60, 7, ['#b88470', '#7c98a4', '#a89864', '#84a08c'][i])
      rect(c, x + 39, 226, 2, 72, '#8c868e')
      for (const y of [256, 282]) {
        rect(c, x + 10, y, 60, 1.6, '#ac9c88')
        for (let k = 0; k < 5; k++) {
          const h = 7 + dice(i * 5 + k, y) * 9
          rect(c, x + 14 + k * 11.4, y - h, 7.4, h, ['#b09c8c', '#a4a09c', '#bca888'][(k + i) % 3])
        }
      }
      area(c, [x + 12, 228, x + 26, 228, x + 12, 262], 'rgba(255,252,240,0.22)')
    }
    rect(c, 0, 316, PANEL_W, 70, '#8a848c')
  },
  // Montreal, the great hockey hall: lamps over cold air, tiers of scarves, clear boards with the plain stripe
  icehall: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#667690')
    for (let x = 0; x < PANEL_W; x += 32) line(c, [x, 46, x + 16, 16, x + 32, 46], 1.6, '#7c8ca4')
    rect(c, 0, 14, PANEL_W, 3, '#8c9ab0')
    rect(c, 0, 45, PANEL_W, 3, '#8c9ab0')
    for (let i = 0; i < 4; i++) {
      const x = i * 80 + 40
      area(c, [x - 8, 56, x + 8, 56, x + 36, 220, x - 36, 220], 'rgba(232,246,255,0.08)')
      rect(c, x - 14, 49, 28, 7, '#e4ecec')
      area(c, [x + 26, 50, x + 50, 50, x + 50, 88, x + 26, 88], i % 2 ? '#8a94ac' : '#a47880')
      rect(c, x + 26, 60, 24, 4, '#d0d4d8')
      rect(c, x + 26, 74, 24, 4, '#d0d4d8')
    }
    for (let j = 0; j < 9; j++) {
      const y = 102 + j * 15
      rect(c, 0, y, PANEL_W, 15, j % 2 ? '#707e96' : '#74829a')
      rect(c, 0, y, PANEL_W, 1, '#8896ac')
      for (let k = 0; k < 32; k++) {
        const x = k * 10 + 4 + (j % 2) * 2
        const v = dice(k, j + 40)
        if (v < 0.1) continue
        c.beginPath()
        c.ellipse(x, y + 15, 4, 6, 0, Math.PI, 0)
        c.fillStyle = v < 0.42 ? '#7c788c' : v < 0.7 ? '#7888a2' : '#848ea0'
        c.fill()
        c.beginPath()
        c.arc(x, y + 6.4, 2.6, 0, Math.PI * 2)
        c.fillStyle = v < 0.55 ? '#8e8a98' : '#868898'
        c.fill()
        if (v > 0.6) rect(c, x - 3, y + 8.6, 6, 1.8, '#9a9ca8')
      }
    }
    // the glass and its boards
    rect(c, 0, 237, PANEL_W, 37, 'rgba(200,224,236,0.5)')
    for (let x = 0; x < PANEL_W; x += 40) {
      rect(c, x, 233, 2.4, 41, '#c2ccd4')
      area(c, [x + 8, 239, x + 18, 239, x + 10, 272, x + 4, 272], 'rgba(255,255,255,0.22)')
    }
    rect(c, 0, 274, PANEL_W, 42, '#d2dae0')
    rect(c, 0, 274, PANEL_W, 4, '#a8707c')
    rect(c, 0, 306, PANEL_W, 5, '#c4b078')
    for (let x = 0; x < PANEL_W; x += 80) rect(c, x, 278, 1.2, 38, '#a8b4c0')
    rect(c, 0, 316, PANEL_W, 70, '#a4bccc')
  },
  // Montreal, inside the lace sphere: triangles of steel tube against a pale winter sky, an island of firs below
  geodome: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b4cad8')
    for (let i = 1; i < 5; i++) rect(c, 0, i * 60, PANEL_W, 320, 'rgba(248,236,226,0.12)')
    pool(c, 160, 90, 90, 70, '255,248,226', 0.08)
    area(c, [0, 276, 40, 250, 90, 264, 150, 238, 210, 262, 264, 246, 320, 276, 320, 316, 0, 316], '#a0b4c2')
    for (let k = 0; k < 20; k++) {
      const h = 18 + dice(k, 4) * 18
      area(c, [k * 16 + 1, 316, k * 16 + 8, 316 - h, k * 16 + 15, 316], k % 2 ? '#7c98a0' : '#88a2a8')
    }
    const S = 40
    const H = 34.9
    for (let j = 0; j < 9; j++) {
      const y = j * H
      const o = (j % 2) * (S / 2)
      for (let k = -1; k < 9; k++) {
        const x = k * S + o
        for (const p of [[x, y, x + S, y], [x, y, x + S / 2, y + H], [x + S, y, x + S / 2, y + H]] as const) {
          line(c, p, 2.6, '#8c9cae')
          line(c, [p[0] - 0.5, p[1] - 0.5, p[2] - 0.5, p[3] - 0.5], 0.9, '#d8e4ec')
        }
        for (const q of [0, S]) {
          c.beginPath()
          c.arc(x + q, y, 3, 0, Math.PI * 2)
          c.fillStyle = '#9cacbc'
          c.fill()
        }
      }
    }
    rect(c, 0, 316, PANEL_W, 70, '#8496a6')
  },
  // Chongqing, the hotpot kitchen: smoke-dark beams, copper hoods, shelves of chilli jars, a tiled wall
  hotpot: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#8a6458')
    for (let x = 0; x < PANEL_W; x += 40) {
      rect(c, x, 0, 40, 206, x % 80 ? '#86605a' : '#8e685c')
      rect(c, x, 0, 5, 206, '#70504c')
      rect(c, x, 0, 1.2, 206, '#a88070')
    }
    for (const y of [34, 118]) {
      rect(c, 0, y, PANEL_W, 8, '#6a4a48')
      rect(c, 0, y, PANEL_W, 1.6, '#a07c6c')
    }
    // strings of chillies and garlic under the beam
    for (let k = 0; k < 16; k++) {
      const x = k * 20 + 14
      for (let q = 0; q < 6; q++) {
        if (k % 4 === 3) {
          c.beginPath()
          c.arc(x, 48 + q * 6, 3, 0, Math.PI * 2)
          c.fillStyle = '#c4b098'
          c.fill()
        } else area(c, [x - 4, 44 + q * 6, x + 4, 44 + q * 6, x + (q % 2 ? 3 : -3), 53 + q * 6], q % 2 ? '#a45448' : '#944a44')
      }
    }
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      // copper hood with its flue
      rect(c, x + 34, 126, 16, 40, '#a07458')
      area(c, [x + 26, 166, x + 58, 166, x + 78, 200, x + 6, 200], '#b0825e')
      area(c, [x + 26, 166, x + 38, 166, x + 26, 200, x + 6, 200], '#c89c74')
      rect(c, x + 6, 198, 72, 5, '#8c6450')
      pool(c, x + 42, 226, 34, 22, '255,190,120', 0.08)
      // jars
      for (const y of [160, 194]) {
        rect(c, x + 92, y, 62, 3, '#6a4a48')
        for (let k = 0; k < 5; k++) {
          const h = 14 + dice(k + i * 7, y) * 6
          rect(c, x + 95 + k * 12, y - h, 9, h, ['#a45c4c', '#90785c', '#7c8470', '#b08c5c', '#8c5a50'][(k + i + y) % 5])
          rect(c, x + 95 + k * 12, y - h, 9, 3, '#c0a888')
        }
      }
    }
    rect(c, 0, 206, PANEL_W, 110, '#b0a494')
    for (let y = 206; y < 316; y += 11) for (let k = 0; k < 20; k++) rect(c, k * 16 + 0.5, y + 0.5, 15, 10, (k + (y - 206) / 11) % 7 === 3 ? '#84988c' : dice(k, y) < 0.5 ? '#b8ac9a' : '#b2a696')
    rect(c, 0, 206, PANEL_W, 4, '#7c5c50')
    for (let x = 20; x < PANEL_W; x += 40) {
      line(c, [x, 210, x, 224], 1.2, '#7c5c50')
      c.beginPath()
      c.arc(x, 232, x % 80 === 20 ? 9 : 6, 0, Math.PI * 2)
      c.fillStyle = x % 80 === 20 ? '#8c7468' : '#a88c6c'
      c.fill()
    }
    rect(c, 0, 316, PANEL_W, 70, '#6e5450')
  },
  // Yogyakarta, the water castle's passage: rose plaster vaults, a ring of stairs in the middle, light from round wells
  watercastle: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a4847c')
    for (let k = 0; k < 26; k++) {
      const x = dice(k, 1) * 280
      const y = dice(k, 2) * 290
      c.beginPath()
      c.ellipse(x + 20, y, 8 + dice(k, 3) * 12, 4 + dice(k, 4) * 6, 0, 0, Math.PI * 2)
      c.fillStyle = k % 2 ? '#ac8e84' : '#987a76'
      c.fill()
    }
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      c.beginPath()
      c.arc(x + 40, 44, 15, 0, Math.PI * 2)
      c.fillStyle = '#c4b8a4'
      c.fill()
      area(c, [x + 26, 48, x + 54, 48, x + 74, 316, x + 14, 316], 'rgba(255,238,200,0.07)')
      portal(c, x + 8, 134, 64, 182, '#8a6c6c')
      portal(c, x + 14, 138, 52, 178, '#785e66')
      portal(c, x + 21, 168, 38, 148, '#6a545e')
      // a far doorway with daylight
      portal(c, x + 32, 236, 16, 76, i % 2 ? '#b8a890' : '#9cb0a4')
      line(c, [x + 8, 134, x + 72, 134], 3, '#b89a8c')
    }
    for (const x of [0, 80, 160, 240, PANEL_W]) {
      rect(c, x - 7, 128, 14, 188, '#b09086')
      rect(c, x - 7, 128, 2, 188, '#ccb0a0')
      rect(c, x - 10, 124, 20, 7, '#c0a294')
    }
    for (let s = 0; s < 6; s++) rect(c, 0, 292 + s * 4, PANEL_W, 1, s % 2 ? 'rgba(130,190,184,0.16)' : 'rgba(180,226,214,0.16)')
    rect(c, 0, 316, PANEL_W, 70, '#6e7e80')
  },
  // Yogyakarta, the batik yard: open timber roof, long cloths drying in indigo and brown, a rack of copper stamps
  batikshed: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#b09a80')
    for (let x = 0; x < PANEL_W; x += 16) {
      rect(c, x, 0, 16, 60, x % 32 ? '#94765e' : '#9c7e64')
      rect(c, x, 0, 1, 60, '#80644f')
    }
    for (let j = 0; j < 17; j++) for (let k = -1; k < 11; k++) rect(c, k * 32 + (j % 2) * 16 + 0.5, 60 + j * 16, 31, 15.4, (k + j) % 3 ? '#b6a088' : '#ac967c')
    rect(c, 0, 56, PANEL_W, 8, '#7c5e4c')
    rect(c, 0, 56, PANEL_W, 1.6, '#b08e70')
    rect(c, 0, 76, PANEL_W, 3, '#9c7a5c')
    const CL = [['#6a7898', '#b8bcb8'], ['#94705c', '#ccb08c'], ['#7c8c7c', '#c4c8a8'], ['#8a6470', '#c8a8a0']] as const
    for (let i = 0; i < 4; i++) {
      const x = i * 80 + 8
      const [body, mark] = CL[i]
      const h = 118 + (i % 2) * 20
      rect(c, x, 78, 64, h, body)
      for (let k = 0; k < 3; k++) rect(c, x + 12 + k * 20, 78, 5, h, 'rgba(40,30,50,0.08)')
      rect(c, x, 78 + h - 12, 64, 3, mark)
      rect(c, x, 78 + h - 6, 64, 1.4, mark)
      for (let v = 0; v < 6; v++) for (let u = 0; u < 4; u++) {
        const X = x + 9 + u * 15.4
        const Y = 90 + v * 16
        c.fillStyle = mark
        if (i === 0) for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]] as const) {
          c.beginPath()
          c.arc(X + dx, Y + dy, 1.7, 0, Math.PI * 2)
          c.fill()
        } else if (i === 1) line(c, [X - 5, Y + 5, X, Y, X - 2, Y - 3, X + 5, Y - 6], 1.5, mark)
        else if (i === 2) area(c, [X - 5, Y, X, Y - 5, X + 5, Y, X, Y + 5], mark)
        else {
          c.beginPath()
          c.ellipse(X, Y, 2, 5, 0.7, 0, Math.PI * 2)
          c.ellipse(X, Y, 2, 5, -0.7, 0, Math.PI * 2)
          c.fill()
        }
      }
    }
    // shelf of stamps and folded cloth, vats on the floor
    rect(c, 0, 250, PANEL_W, 4, '#7c5e4c')
    for (let k = 0; k < 10; k++) {
      const x = k * 32 + 6
      if (k % 3 === 2) for (let q = 0; q < 3; q++) rect(c, x, 245 - q * 5, 20, 4.4, ['#8a9098', '#a88468', '#b8a88c'][q])
      else {
        rect(c, x + 2, 240, 16, 10, '#b08458')
        line(c, [x + 5, 240, x + 5, 233, x + 15, 233, x + 15, 240], 2, '#8c684c')
      }
    }
    for (const x of [48, 128, 208, 288]) {
      area(c, [x - 20, 288, x + 20, 288, x + 15, 316, x - 15, 316], '#8c7060')
      c.beginPath()
      c.ellipse(x, 288, 20, 4, 0, 0, Math.PI * 2)
      c.fillStyle = (x - 48) % 160 ? '#94644c' : '#5c6c8c'
      c.fill()
    }
    rect(c, 0, 316, PANEL_W, 70, '#80685a')
  },
  // Kuala Lumpur, the bowling hall: soft neon arcs, lane masks of pins, ball racks along the bench
  bowlhall: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#4c4870')
    for (let x = 0; x < PANEL_W; x += 40) {
      rect(c, x, 0, 40, 60, x % 80 ? '#464268' : '#4a466c')
      rect(c, x + 14, 52, 12, 3, '#c8c0cc')
    }
    rect(c, 0, 58, PANEL_W, 4, '#6c6890')
    for (let i = 0; i < 2; i++) {
      const x = i * 160 + 80
      for (const [r, col] of [[66, '#a8708e'], [57, '#6c98a8'], [48, '#a89470']] as const) for (const [w, a] of [[8, 0.16], [2.6, 1]] as const) {
        c.beginPath()
        c.arc(x, 146, r, Math.PI, 0)
        c.lineWidth = w
        c.strokeStyle = col
        c.globalAlpha = a
        c.stroke()
        c.globalAlpha = 1
      }
    }
    for (let k = 0; k < 16; k++) {
      c.beginPath()
      c.arc(k * 20 + 6, 72 + dice(k, 2) * 18, 1.4, 0, Math.PI * 2)
      c.fillStyle = '#8c86a8'
      c.fill()
    }
    rect(c, 0, 146, PANEL_W, 4, '#807aa0')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      rect(c, x + 5, 156, 70, 66, '#3c3860')
      pool(c, x + 40, 200, 30, 20, '255,236,190', 0.08)
      for (let k = 0; k < 4; k++) {
        const px = x + 16 + k * 16
        c.fillStyle = '#c4bcc0'
        c.beginPath()
        c.ellipse(px, 211, 4.6, 9, 0, 0, Math.PI * 2)
        c.ellipse(px, 197, 2.8, 5, 0, 0, Math.PI * 2)
        c.fill()
        rect(c, px - 2.4, 200, 4.8, 1.8, '#a4687c')
      }
      rect(c, x + 5, 220, 70, 3, '#8c7060')
      area(c, [x + 9, 223, x + 71, 223, x + 77, 262, x + 3, 262], '#a08470')
      for (const q of [0.25, 0.5, 0.75]) line(c, [x + 9 + 62 * q, 224, x + 3 + 74 * q, 261], 0.8, '#8c7060')
    }
    rect(c, 0, 262, PANEL_W, 54, '#585480')
    rect(c, 0, 262, PANEL_W, 2, '#8c86a8')
    for (let i = 0; i < 2; i++) {
      rect(c, i * 160 + 20, 296, 80, 4, '#807aa0')
      for (let k = 0; k < 6; k++) {
        c.beginPath()
        c.arc(i * 160 + 28 + k * 13, 289, 6, 0, Math.PI * 2)
        c.fillStyle = ['#7c98b0', '#a88470', '#84a084', '#a07c98'][(k + i) % 4]
        c.fill()
      }
    }
    rect(c, 0, 316, PANEL_W, 70, '#5e5268')
  },
  // Kuala Lumpur, Batu: a tall limestone cave, folded curtains of stone, light from the open top, strings of small lamps
  batucave: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#7c7480')
    pool(c, 160, 40, 130, 90, '255,240,206', 0.1)
    for (let k = 0; k < 16; k++) {
      const x = k * 20
      const h = 60 + dice(k, 3) * 130
      const w = 16 + dice(k, 5) * 8
      const col = k % 3 ? '#887e88' : '#726a78'
      for (const o of [0, PANEL_W]) if (x + w > PANEL_W || !o) {
        area(c, [x - o, 0, x + w - o, 0, x + w * 0.8 - o, h * 0.6, x + w * 0.5 - o, h, x + w * 0.2 - o, h * 0.6], col)
        area(c, [x - o, 0, x + w * 0.3 - o, 0, x + w * 0.36 - o, h * 0.6, x + w * 0.5 - o, h, x + w * 0.2 - o, h * 0.6], 'rgba(226,206,196,0.18)')
      }
    }
    for (let k = 0; k < 16; k++) {
      const x = k * 20 + 2
      const h = 24 + dice(k, 8) * 62
      area(c, [x, 316, x + 5, 316 - h * 0.7, x + 8, 316 - h, x + 12, 316 - h * 0.7, x + 17, 316], k % 2 ? '#6c6472' : '#847a84')
      area(c, [x, 316, x + 5, 316 - h * 0.7, x + 8, 316 - h, x + 8, 316], 'rgba(226,206,196,0.12)')
    }
    for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) {
      const u = k / 8.99
      c.beginPath()
      c.arc(i * 80 + u * 80, 196 + Math.sin(u * Math.PI) * 16, 1.9, 0, Math.PI * 2)
      c.fillStyle = ['#d8bc88', '#b88c94', '#8cacb0', '#a8b088'][k % 4]
      c.fill()
    }
    rect(c, 0, 316, PANEL_W, 70, '#5e5866')
  },
  // Naples underground: cisterns cut in yellow tuff, pick marks in level rows, tall flask-shaped chambers, a well shaft's light, ripples on the rock
  cistern: (c) => {
    // the tuff in lamp shadow: browner and darker than the lit strata in front of it
    rect(c, 0, 0, PANEL_W, PANEL_H, '#6c5650')
    for (let j = 0; j < 14; j++) for (let k = -1; k < 6; k++) {
      const v = k < 0 || k > 3 ? 0.5 : dice(k, j)
      rect(c, k * 64 + (j % 2) * 32 + 0.6, j * 28 + 0.6, 62.8, 26.8, v < 0.4 ? '#725c55' : v < 0.7 ? '#765f57' : '#705a54')
    }
    // the quarrymen's strokes
    for (let j = 0; j < 29; j++) for (let k = 0; k < 20; k++) if (dice(k, j + 40) < 0.4) line(c, [k * 16 + 3, j * 13 + 8, k * 16 + 9, j * 13 + 3], 0.9, 'rgba(64,44,48,0.24)')
    const flask = (x: number, w: number, top: number, col: string) => {
      c.beginPath()
      c.moveTo(x - w * 0.16, top)
      c.bezierCurveTo(x - w * 0.2, top + 60, x - w * 0.5, top + 84, x - w * 0.5, PANEL_H)
      c.lineTo(x + w * 0.5, PANEL_H)
      c.bezierCurveTo(x + w * 0.5, top + 84, x + w * 0.2, top + 60, x + w * 0.16, top)
      c.closePath()
      c.fillStyle = col
      c.fill()
    }
    for (const [x, w, top, lit] of [[80, 104, 74, 1], [240, 92, 104, 0]] as const) {
      flask(x, w + 8, top - 5, '#8c7466')
      flask(x + 1, w, top, '#54444a')
      flask(x + 3, w * 0.76, top + 20, '#4c3e46')
      if (lit) {
        // daylight falling down the well
        area(c, [x - 7, top + 6, x + 9, top + 6, x + 24, PANEL_H, x - 18, PANEL_H], 'rgba(236,222,170,0.1)')
        area(c, [x - 3, top + 6, x + 5, top + 6, x + 12, PANEL_H, x - 8, PANEL_H], 'rgba(240,228,184,0.1)')
      }
      // the water's light trembling on the rock
      for (let k = 0; k < 9; k++) {
        const u = x - w * 0.34 + dice(k, w) * w * 0.5
        const y = 214 + k * 10
        c.beginPath()
        c.moveTo(u, y)
        c.quadraticCurveTo(u + 6, y - 3, u + 12, y)
        c.quadraticCurveTo(u + 17, y + 2.4, u + 22, y)
        c.lineWidth = 1.2
        c.strokeStyle = 'rgba(158,196,190,0.2)'
        c.stroke()
      }
    }
    // oil lamps in cut niches, climbing holes beside them
    for (const x of [6, 160]) {
      portal(c, x - 1, 212, 17, 20, '#8c7466')
      portal(c, x + 1, 214, 13, 17, '#4e3e44')
      pool(c, x + 7.5, 222, 22, 20, '255,214,140', 0.07)
      area(c, [x + 3, 227, x + 12, 227, x + 10, 230.6, x + 5, 230.6], '#a47a58')
      area(c, [x + 6, 226.6, x + 7.6, 220, x + 9.2, 226.6], '#ecca88')
      for (let y = 60; y < 200; y += 20) rect(c, x + 5 + ((y / 20) % 2) * 6, y, 5, 4, '#54444a')
    }
  },
  // Galleria Umberto: iron ribs and pale glass down to a tall frieze, shop fronts in wide arches between pilasters below it
  galleria: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c4b29c')
    rect(c, 0, 0, PANEL_W, 210, '#aac4ca')
    // the glass vault: panes a little warmer and cooler in turn, slender ribs bending inwards
    for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) rect(c, i * 20 + 0.7, j * 18 + 0.7, 18.6, 16.6, dice(i, j) < 0.5 ? '#bcd2d4' : dice(i, j + 9) < 0.3 ? '#c8d4c8' : '#b6cdd2')
    for (let i = 0; i <= 4; i++) {
      const x = i * 80
      for (const [w, col] of [[4.6, '#7c8c92'], [2.4, '#98a6a8']] as const) {
        c.beginPath()
        c.moveTo(x, 210)
        c.lineTo(x, 0)
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      }
      // each bay closes in a fan of glass over the frieze
      if (i < 4) for (const [ry, w, col] of [[92, 3.2, '#7c8c92'], [92, 1.4, '#a2b0b2'], [54, 1.6, '#8c9ca0'], [22, 1.6, '#8c9ca0']] as const) {
        c.beginPath()
        c.ellipse(x + 40, 204, 40 * (ry / 92), ry, 0, Math.PI, 0)
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      }
      if (i < 4) for (const a of [0.2, 0.35, 0.5, 0.65, 0.8]) line(c, [x + 40 - Math.cos(a * Math.PI) * 9.6, 204 - Math.sin(a * Math.PI) * 22, x + 40 - Math.cos(a * Math.PI) * 40, 204 - Math.sin(a * Math.PI) * 92], 1.2, '#8c9ca0')
    }
    rect(c, 0, 202, PANEL_W, 10, '#d2c0a6')
    rect(c, 0, 202, PANEL_W, 1.8, '#e8dac0')
    rect(c, 0, 212, PANEL_W, 2.4, '#a08c7a')
    for (let x = 2; x < PANEL_W; x += 8) rect(c, x, 207, 4, 3, '#b8a48e')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      // shop front: a wide arch, warm lamps behind the glass, a plain awning
      portal(c, x + 13, 246, 54, 70, '#d2c0a6')
      portal(c, x + 16, 248, 48, 68, i % 2 ? '#9c8c80' : '#948a84')
      pool(c, x + 40, 262, 20, 16, '255,226,166', 0.1)
      for (const k of [28, 40, 52]) rect(c, x + k - 0.6, 252, 1.2, 64, '#b4a08c')
      rect(c, x + 16, 284, 48, 1.6, '#b4a08c')
      area(c, [x + 14, 268, x + 66, 268, x + 70, 277, x + 10, 277], i % 2 ? '#a88078' : '#8c9c8c')
      rect(c, x + 14, 268, 52, 1.2, 'rgba(255,240,214,0.3)')
    }
    // pilasters with small capitals
    for (const x of [0, 80, 160, 240, PANEL_W]) {
      rect(c, x - 7, 214, 14, 102, '#ccb99f')
      rect(c, x - 7, 214, 2, 102, '#e0ceb4')
      rect(c, x + 4.6, 214, 2.4, 102, '#ac9984')
      rect(c, x - 10, 216, 20, 5, '#dccab0')
      rect(c, x - 10, 304, 20, 12, '#b8a48e')
    }
    rect(c, 0, 316, PANEL_W, 70, '#a09080')
  },
  // Trinity's Long Room, dusk side: ribs of the oak barrel vault, two tiers of alcoves packed with spines, a gallery rail, busts on plinths.
  // Darker and greyer than the shelf ground in front of it.
  longroom: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#6c5c58')
    // vault: planks along the room, darker towards the crown
    for (let j = 0; j < 9; j++) rect(c, 0, j * 11, PANEL_W, 10.2, ['#54484a', '#584a4c', '#5c4e4e', '#605150', '#645452', '#685856', '#6c5a56', '#705e58', '#74625a'][j])
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      for (const [w, col] of [[6, '#584a48'], [3.4, '#86725e']] as const) {
        c.beginPath()
        c.ellipse(x + 40, 104, 40, 88, 0, Math.PI, 0)
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      }
    }
    rect(c, 0, 99, PANEL_W, 6, '#86725e')
    rect(c, 0, 99, PANEL_W, 1.4, '#a08a72')
    const SPINE = ['#705a54', '#665a54', '#5c5c5c', '#6e5250', '#76685a', '#5a5650']
    const shelves = (x: number, y: number, h: number, seed: number) => {
      portal(c, x + 13, y + 24, 54, h - 24, '#84705e')
      c.save()
      portal(c, x + 16, y + 26, 48, h - 26, '#4c4244')
      c.clip()
      for (let r = 0; r < h / 18; r++) {
        const foot = y + h - 3 - r * 18
        for (let bx = x + 17, k = 0; bx < x + 63; k++) {
          const w = 2.4 + dice(k + seed, r) * 2.6
          const bh = 9.6 + dice(k + seed, r + 7) * 4.6
          rect(c, bx, foot - bh, w, bh, SPINE[Math.floor(dice(k, r + seed) * 6)])
          if (k % 3 === 0) rect(c, bx, foot - bh * 0.72, w, 1, 'rgba(200,170,120,0.3)')
          bx += w + 0.5
        }
        rect(c, x + 16, foot, 48, 2.2, '#7c6858')
      }
      // dust over the spines: only the shelves one can stand on show their colours
      rect(c, x + 16, y, 48, h, 'rgba(100,84,82,0.52)')
      c.restore()
    }
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      shelves(x, 108, 78, i * 13)
      shelves(x, 206, 110, i * 13 + 50)
    }
    // gallery floor and its rail
    rect(c, 0, 190, PANEL_W, 10, '#7c6858')
    rect(c, 0, 190, PANEL_W, 1.6, '#a08a72')
    rect(c, 0, 200, PANEL_W, 2.6, '#4c4042')
    rect(c, 0, 172, PANEL_W, 2.4, '#8a7662')
    for (let x = 4; x < PANEL_W; x += 8) rect(c, x, 174, 1.8, 16, '#7a6656')
    for (const x of [0, 80, 160, 240, PANEL_W]) {
      for (const [y, h] of [[105, 85], [202, 114]] as const) {
        rect(c, x - 9, y, 18, h, '#7a6658')
        rect(c, x - 9, y, 2, h, '#9a846c')
        rect(c, x + 6.4, y, 2.6, h, '#5c4c4a')
        rect(c, x - 11, y + 2, 22, 5, '#8c7762')
      }
      // a pale bust, turned away into shadow
      rect(c, x - 8, 276, 16, 40, '#847466')
      rect(c, x - 10, 273, 20, 4, '#988672')
      area(c, [x - 8, 273, x - 6, 263, x - 2.4, 259, x + 2.4, 259, x + 6, 263, x + 8, 273], '#a89c90')
      c.beginPath()
      c.ellipse(x, 252, 4.8, 6.6, 0, 0, Math.PI * 2)
      c.fillStyle = '#b0a498'
      c.fill()
      c.beginPath()
      c.ellipse(x + 1.8, 253, 3, 5.4, 0, 0, Math.PI * 2)
      c.fillStyle = '#968a84'
      c.fill()
    }
    rect(c, 0, 316, PANEL_W, 70, '#54484a')
  },
  // Dublin's Black Pool under the castle: low arches of dark calp, wet courses, candle brackets, water as black as ink at the back
  blackpool: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#4c525e')
    for (let j = 0; j < 24; j++) for (let k = -1; k < 11; k++) {
      const v = k < 0 || k > 8 ? 0.4 : dice(k + 2, j)
      rect(c, k * 32 + (j % 2) * 16 + 0.7, j * 14 + 0.7, 30.6, 12.6, v < 0.35 ? '#525864' : v < 0.7 ? '#575d68' : '#4f5561')
      rect(c, k * 32 + (j % 2) * 16 + 0.7, j * 14 + 0.7, 30.6, 1, 'rgba(160,168,176,0.12)')
    }
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      for (const [top, w, col] of [[108, 124, '#6c727c'], [116, 110, '#3c424e'], [126, 92, '#343a46']] as const) {
        c.beginPath()
        c.moveTo(x + 80 - w / 2, 316)
        c.lineTo(x + 80 - w / 2, top + 62)
        c.ellipse(x + 80, top + 62, w / 2, 62, 0, Math.PI, 0)
        c.lineTo(x + 80 + w / 2, 316)
        c.closePath()
        c.fillStyle = col
        c.fill()
      }
      // arch stones
      for (let k = 1; k < 10; k++) {
        const a = Math.PI + (k / 10) * Math.PI
        line(c, [x + 80 + Math.cos(a) * 55, 171 + Math.sin(a) * 55, x + 80 + Math.cos(a) * 61, 171 + Math.sin(a) * 61], 1, '#4c525e')
      }
      // the pool far in, a candle's streak on it
      rect(c, x + 34, 276, 92, 40, '#262c3a')
      rect(c, x + 34, 276, 92, 1.4, '#5c6a78')
      for (let k = 0; k < 7; k++) rect(c, x + 66 + dice(k, i) * 12, 281 + k * 5, 14 - k, 1.2, 'rgba(236,196,130,0.2)')
      // iron bracket with two candles on the pier
      const X = x
      for (const o of X ? [0] : [0, PANEL_W]) {
        pool(c, X + o, 196, 40, 40, '255,204,130', 0.06)
        line(c, [X + o - 9, 208, X + o + 9, 208], 1.8, '#2c303c')
        line(c, [X + o, 208, X + o, 220], 1.8, '#2c303c')
        for (const d of [-6, 6]) {
          rect(c, X + o + d - 2, 198, 4, 10, '#c0b49c')
          area(c, [X + o + d - 1.6, 197.4, X + o + d, 190, X + o + d + 1.6, 197.4], '#ecc480')
        }
        rect(c, X + o - 15, 238, 30, 5, '#666c76')
      }
    }
    // damp and moss near the floor
    for (const y of [262, 282, 300]) rect(c, 0, y, PANEL_W, PANEL_H - y, 'rgba(34,48,52,0.14)')
    rect(c, 0, 316, PANEL_W, 70, '#3a404c')
  },
  // the sulphur baths from inside: a frieze of turquoise and cobalt tile, brick domes with star vents, marble basins, slow steam
  // St John's: a low painted barrel vault, gilt-carved piers, a side chapel with a lamp in every bay, cool blue-violet shade behind
  giltnave: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#786c8c')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      // vault field: painted medallions between ribs
      rect(c, x, 0, 80, 70, i % 2 ? '#847494' : '#7c7090')
      c.beginPath()
      c.ellipse(x + 40, 34, 25, 17, 0, 0, Math.PI * 2)
      c.fillStyle = '#b09c80'
      c.fill()
      c.beginPath()
      c.ellipse(x + 40, 34, 22, 14, 0, 0, Math.PI * 2)
      c.fillStyle = i % 2 ? '#7c8ca4' : '#948094'
      c.fill()
      for (const [dx, dy, q] of [[-9, 4, 5], [2, 6, 6], [10, 3, 4.6]] as const) {
        c.beginPath()
        c.arc(x + 40 + dx, 32 + dy, q, 0, Math.PI * 2)
        c.fillStyle = i % 2 ? '#a4b0bc' : '#b49ca4'
        c.fill()
      }
      rect(c, x, 70, 80, 9, '#b09c80')
      rect(c, x, 70, 80, 1.8, '#d0bc94')
      for (let k = 0; k < 10; k++) rect(c, x + 2 + k * 8, 74, 4, 3, '#8c7c74')
      // chapel arch with a dim gilt altar
      portal(c, x + 8, 100, 64, 216, '#ac987c')
      portal(c, x + 12, 104, 56, 212, '#64587c')
      portal(c, x + 24, 146, 32, 120, '#8c7c78')
      portal(c, x + 27, 150, 26, 112, i % 2 ? '#6c7890' : '#7c5c78')
      // a painted scene: pale hills under a round sun
      c.beginPath()
      c.arc(x + 40, 178, 7, 0, Math.PI * 2)
      c.fillStyle = '#b0a088'
      c.fill()
      c.beginPath()
      c.ellipse(x + 40, 262, 13, i % 2 ? 44 : 56, 0, Math.PI, Math.PI * 2)
      c.fillStyle = i % 2 ? '#7c8898' : '#8c7084'
      c.fill()
      rect(c, x + 20, 262, 40, 6, '#a8947c')
      rect(c, x + 23, 268, 34, 48, i % 2 ? '#8c5468' : '#5c6c90')
      for (const d of [27, 37, 47]) rect(c, x + d, 272, 5, 40, '#8c7c84')
      line(c, [x + 40, 104, x + 40, 126], 1, '#b8a484')
      pool(c, x + 40, 131, 20, 18, '255,222,160', 0.12)
      rect(c, x + 37, 126, 6, 8, '#ecd49c')
      // carved gilt pier: a running scroll on a violet ground
      rect(c, x - 8, 79, 16, 237, '#a08c74')
      rect(c, x - 8, 79, 2.4, 237, '#c8b088')
      rect(c, x + 5.6, 79, 2.4, 237, '#806c68')
      for (let k = 0; k < 9; k++) {
        c.beginPath()
        c.arc(x + (k % 2 ? 1 : -1), 94 + k * 25, 3.6, 0, Math.PI * 2)
        c.fillStyle = '#c4ac84'
        c.fill()
        line(c, [x - 3, 103 + k * 25, x + 3, 109 + k * 25], 1.4, '#c4ac84')
      }
    }
    // the right edge carries the left half of the wrapped pier
    rect(c, PANEL_W - 8, 79, 8, 237, '#a08c74')
    rect(c, PANEL_W - 8, 79, 2.4, 237, '#c8b088')
    for (let k = 0; k < 9; k++) {
      c.beginPath()
      c.arc(PANEL_W + (k % 2 ? 1 : -1), 94 + k * 25, 3.6, 0, Math.PI * 2)
      c.fillStyle = '#c4ac84'
      c.fill()
      line(c, [PANEL_W - 3, 103 + k * 25, PANEL_W + 3, 109 + k * 25], 1.4, '#c4ac84')
    }
    // floor of inlaid marble slabs
    rect(c, 0, 316, PANEL_W, 70, '#5c5070')
    for (let k = 0; k < 8; k++) rect(c, k * 40 + 3, 322, 34, 58, k % 2 ? '#6c5c78' : '#64607c')
  },
  // the underground street: the old river's rubble vaults in sage stone, a second row of arches behind, wall lanterns, a kerb and drain
  calle: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#7c8674')
    for (let j = 0; j < 22; j++) for (let k = -1; k < 13; k++) {
      const w = dice(k < 0 ? 12 : k, j)
      rect(c, k * 26.67 + (j % 2) * 13 + 0.6, j * 15 + 0.6, 25.2, 13.6, w < 0.34 ? '#828c78' : w < 0.7 ? '#787f70' : '#88907c')
    }
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      // the vault: voussoirs, the dark street beyond and one more arch in its haze
      portal(c, x + 12, 150, 116, 166, '#98a088')
      portal(c, x + 19, 152, 102, 164, '#5c6260')
      for (let k = 0; k < 15; k++) {
        const a = Math.PI + (k / 14) * Math.PI
        line(c, [x + 70 + Math.cos(a) * 51, 151 + Math.sin(a) * 51, x + 70 + Math.cos(a) * 58, 150 + Math.sin(a) * 58], 0.9, '#7c8674')
      }
      portal(c, x + 31, 176, 78, 140, '#747a72')
      portal(c, x + 36, 178, 68, 138, '#50545a')
      portal(c, x + 48, 208, 44, 108, '#686c6c')
      portal(c, x + 51, 210, 38, 106, '#7c7c74')
      pool(c, x + 70, 250, 34, 40, '255,220,160', 0.08)
      area(c, [x + 40, 316, x + 62, 262, x + 78, 262, x + 100, 316], '#8c8878')
      for (const y of [272, 286, 302]) rect(c, x + 69, y, 2.4, 7 + (y - 272) * 0.14, '#aca48c')
      // pier with a bracket lantern
      rect(c, x + 134, 0, 20, 316, '#8c9680')
      rect(c, x + 134, 0, 3, 316, '#a4ac90')
      rect(c, x + 150, 0, 4, 316, '#6c7468')
      for (let y = 20; y < 316; y += 24) rect(c, x + 134, y, 20, 1, '#6c7468')
      rect(c, x + 130, 146, 28, 6, '#a4ac90')
      line(c, [x + 144, 182, x + 144, 194], 1.6, '#4c4c54')
      pool(c, x + 144, 204, 16, 22, '255,220,150', 0.12)
      area(c, [x + 138, 194, x + 150, 194, x + 148, 210, x + 140, 210], '#e4cc94')
      area(c, [x + 136, 194, x + 144, 187, x + 152, 194], '#4c4c54')
    }
    rect(c, 0, 306, PANEL_W, 10, '#949c84')
    rect(c, 0, 306, PANEL_W, 2, '#b0b498')
    rect(c, 0, 0, PANEL_W, 26, '#5c6458')
    for (let x = 0; x < PANEL_W; x += 32) rect(c, x + 1, 5, 30, 14, '#686f62')
    rect(c, 0, 0, PANEL_W, 2, '#848c78')
    rect(c, 0, 24, PANEL_W, 5, '#98a088')
    rect(c, 0, 316, PANEL_W, 70, '#484e4a')
  },
  // the Valenciana mine: hewn violet rock with threads of silver, timber sets every few steps, rails, candle niches
  silvermine: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#605a70')
    for (let j = 0; j < 13; j++) for (let k = -1; k < 8; k++) {
      const h = dice((k + 8) % 8, j)
      const g = dice(j, (k + 8) % 8)
      const x = k * 40 + (j % 2) * 20
      const y = j * 26
      area(c, [x + 2, y + 4 + h * 5, x + 14 + g * 8, y + 1, x + 38, y + 3 + g * 5, x + 39, y + 20 + h * 4, x + 22, y + 25, x + 3, y + 21], h < 0.36 ? '#686278' : h < 0.7 ? '#5a546a' : '#706a7e')
      if (h > 0.78) area(c, [x + 6, y + 5, x + 16, y + 2, x + 30, y + 5, x + 18, y + 8], '#7e788c')
    }
    // the vein: broken pale threads that meet at both ends of the panel
    for (const [o, a, w] of [[96, 13, 2.6], [104, 9, 1.4], [212, 16, 2.2], [219, 12, 1.2]] as const) {
      const p: number[] = []
      for (let x = 0; x <= PANEL_W; x += 10) p.push(x, o + Math.sin((x / PANEL_W) * Math.PI * 4) * a + Math.sin((x / PANEL_W) * Math.PI * 14) * 3)
      line(c, p, w, '#9494a8')
    }
    for (let k = 0; k < 26; k++) {
      const x = 6 + k * 12.2
      const y = (k % 2 ? 96 : 212) + Math.sin((x / PANEL_W) * Math.PI * 4) * 14 + dice(k, 5) * 10 - 5
      area(c, [x - 2.4, y, x, y - 3, x + 2.4, y, x, y + 3], k % 3 ? '#a8a8bc' : '#c4c4d0')
    }
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      // side gallery fading into the dark
      portal(c, x + 34, 236, 62, 80, '#484258')
      portal(c, x + 44, 246, 42, 70, '#3e384c')
      line(c, [x + 32, 316, x + 36, 232], 5, '#806458')
      line(c, [x + 98, 316, x + 94, 232], 5, '#806458')
      line(c, [x + 28, 230, x + 102, 230], 6, '#94745f')
      // candle niche
      portal(c, x + 112, 176, 18, 22, '#4c465c')
      pool(c, x + 121, 180, 26, 26, '255,206,130', 0.13)
      rect(c, x + 119, 184, 4, 14, '#d8ccb4')
      area(c, [x + 119.4, 184, x + 121, 176, x + 122.6, 184], '#f0c884')
      // timber set
      rect(c, x + 142, 24, 13, 292, '#7c6058')
      rect(c, x + 142, 24, 3, 292, '#987868')
      rect(c, x + 152, 24, 3, 292, '#60484c')
      for (const y of [80, 170, 262]) rect(c, x + 143, y, 11, 1, '#60484c')
      line(c, [x + 122, 34, x + 146, 62], 6, '#7c6058')
      line(c, [x + 175, 34, x + 151, 62], 6, '#7c6058')
      if (!i) line(c, [-145, 34, -169, 62], 6, '#7c6058')
      else line(c, [15, 34, -9, 62], 6, '#7c6058')
    }
    for (let x = 0; x < PANEL_W; x += 20) rect(c, x + 5, 309, 10, 6, '#6c5450')
    rect(c, 0, 306, PANEL_W, 3, '#8c8898')
    rect(c, 0, 0, PANEL_W, 34, '#54424a')
    for (let x = 0; x < PANEL_W; x += 40) rect(c, x + 2, 5, 36, 20, '#604c52')
    rect(c, 0, 0, PANEL_W, 2, '#80685f')
    rect(c, 0, 28, PANEL_W, 6, '#94745f')
    rect(c, 0, 316, PANEL_W, 70, '#3c3648')
  },
  // the Juárez Theatre's hall: horseshoe arches in peacock green, rose and dull gold, a star-lattice frieze, pierced brass lamps
  morisco: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#5c8480')
    const shoe = (x: number, y: number, r: number, h: number, col: string) => {
      c.fillStyle = col
      c.beginPath()
      c.arc(x, y, r, Math.PI * 0.88, Math.PI * 0.12)
      c.lineTo(x + r * 0.86, y + h)
      c.lineTo(x - r * 0.86, y + h)
      c.closePath()
      c.fill()
    }
    // eight-pointed stars set in a frieze
    const star = (x: number, y: number, r: number, col: string) => {
      const p: number[] = []
      for (let k = 0; k < 16; k++) p.push(x + Math.cos((k * Math.PI) / 8) * r * (k % 2 ? 0.68 : 1), y + Math.sin((k * Math.PI) / 8) * r * (k % 2 ? 0.68 : 1))
      area(c, p, col)
    }
    rect(c, 0, 34, PANEL_W, 40, '#4c7074')
    for (let k = 0; k < 10; k++) {
      star(k * 32 + 16, 54, 14, '#b8a070')
      star(k * 32 + 16, 54, 10.4, '#8c6068')
      star(k * 32 + 16, 54, 5, '#c4ac7c')
      area(c, [k * 32 - 5, 54, k * 32, 49, k * 32 + 5, 54, k * 32, 59], '#b8a070')
    }
    area(c, [PANEL_W - 5, 54, PANEL_W, 49, PANEL_W, 59], '#b8a070')
    for (const y of [32, 74, 184]) rect(c, 0, y, PANEL_W, 3, '#c0a878')
    for (let i = 0; i < 4; i++) {
      const x = i * 80 + 40
      // upper gallery: a pair of small arches behind a pierced rail
      for (const d of [-17, 17]) {
        shoe(x + d, 116, 15, 52, '#a89070')
        shoe(x + d, 117, 12, 51, '#7c5460')
        shoe(x + d, 119, 7, 49, '#5c4454')
      }
      rect(c, x - 36, 152, 72, 32, '#6c908a')
      for (let k = 0; k < 6; k++) star(x - 30 + k * 12, 168, 5.6, '#4c7074')
      rect(c, x - 36, 150, 72, 3, '#c0a878')
      // lower arch: striped voussoirs, a rose curtain drawn aside
      shoe(x, 238, 33, 78, '#c0a878')
      for (let k = 0; k < 13; k++) {
        const a = Math.PI * 0.9 + (k / 12) * Math.PI * 1.2
        line(c, [x + Math.cos(a) * 28, 238 + Math.sin(a) * 28, x + Math.cos(a) * 32, 238 + Math.sin(a) * 32], 4, k % 2 ? '#8c6068' : '#d0bc90')
      }
      shoe(x, 238, 26, 78, '#50444c')
      shoe(x, 246, 18, 70, '#64505a')
      for (const s of [-1, 1]) area(c, [x + s * 24, 224, x + s * 4, 216, x + s * 12, 262, x + s * 21, 316, x + s * 23, 316], '#945464')
      // pierced lamp
      line(c, [x + 40, 77, x + 40, 104], 1, '#8c7858')
      pool(c, x + 40, 118, 26, 26, '255,214,140', 0.11)
      area(c, [x + 40, 102, x + 48, 114, x + 40, 130, x + 32, 114], '#c4a464')
      area(c, [x + 40, 107, x + 44.6, 114, x + 40, 124, x + 35.4, 114], '#ecd49c')
      if (i === 3) {
        // the seam's lamp: its other half
        pool(c, 0, 118, 26, 26, '255,214,140', 0.11)
        line(c, [0, 77, 0, 104], 1, '#8c7858')
        area(c, [0, 102, 8, 114, 0, 130, -8, 114], '#c4a464')
        area(c, [0, 107, 4.6, 114, 0, 124, -4.6, 114], '#ecd49c')
      }
    }
    for (let i = 0; i <= 4; i++) {
      const x = i * 80
      rect(c, x - 4, 187, 8, 129, '#a89070')
      rect(c, x - 4, 187, 2, 129, '#c8b48c')
      for (let y = 196; y < 310; y += 16) area(c, [x, y, x + 3, y + 5, x, y + 10, x - 3, y + 5], '#8c6068')
      rect(c, x - 7, 230, 14, 5, '#c0a878')
      rect(c, x - 7, 308, 14, 8, '#c0a878')
    }
    rect(c, 0, 0, PANEL_W, 32, '#3c545c')
    for (let x = 0; x < PANEL_W; x += 20) star(x + 10, 16, 8, '#4c686c')
    rect(c, 0, 0, PANEL_W, 2, '#6c8c88')
    rect(c, 0, 28, PANEL_W, 4, '#c0a878')
    rect(c, 0, 316, PANEL_W, 70, '#38444c')
  },
  // the National Theatre: tiers of gilt boxes with dusky red curtains between slim columns, a painted frieze, rows of seats below
  operahouse: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a48480')
    rect(c, 0, 30, PANEL_W, 34, '#b4988a')
    for (let i = 0; i < 8; i++) {
      // coffee sprigs along the frieze
      line(c, [i * 40 + 6, 48, i * 40 + 20, 44, i * 40 + 34, 48], 1.4, '#94907c')
      for (const d of [10, 20, 30]) {
        area(c, [i * 40 + d - 5, 46, i * 40 + d, 41, i * 40 + d + 5, 46, i * 40 + d, 49], '#8c9880')
        rect(c, i * 40 + d - 1, 50, 2.4, 2.4, '#b0706c')
      }
    }
    for (const y of [28, 64]) rect(c, 0, y, PANEL_W, 3, '#cbb08c')
    for (let j = 0; j < 3; j++) {
      const y = 78 + j * 76
      for (let i = 0; i < 4; i++) {
        const x = i * 80
        portal(c, x + 14, y + 22, 52, 34, '#8c5c64')
        portal(c, x + 18, y + 24, 44, 32, '#6c4858')
        pool(c, x + 40, y + 38, 18, 14, '255,214,150', 0.09)
        // drawn curtains
        for (const s of [-1, 1]) {
          area(c, [x + 40 + s * 22, y + 8, x + 40 + s * 4, y + 6, x + 40 + s * 12, y + 26, x + 40 + s * 18, y + 56, x + 40 + s * 22, y + 56], '#945058')
          line(c, [x + 40 + s * 14, y + 14, x + 40 + s * 19, y + 34], 1, '#a86c6c')
        }
        // bowed parapet with a gilt garland
        area(c, [x + 8, y + 50, x + 72, y + 50, x + 68, y + 68, x + 12, y + 68], '#b89c88')
        rect(c, x + 6, y + 48, 68, 3, '#cbb08c')
        rect(c, x + 12, y + 66, 56, 2, '#8c7070')
        for (let k = 0; k < 3; k++) {
          c.beginPath()
          c.arc(x + 24 + k * 16, y + 53, 6, 0.2, Math.PI - 0.2)
          c.lineWidth = 1.3
          c.strokeStyle = '#cbb08c'
          c.stroke()
        }
      }
      rect(c, 0, y + 70, PANEL_W, 4, '#c0a48c')
      rect(c, 0, y + 74, PANEL_W, 2, '#846868')
    }
    for (let i = 0; i <= 4; i++) {
      const x = i * 80
      rect(c, x - 5, 66, 10, 250, '#bca28e')
      rect(c, x - 5, 66, 2.4, 250, '#d0b89c')
      rect(c, x + 3, 66, 2, 250, '#947878')
      for (const y of [72, 146, 222]) rect(c, x - 7, y, 14, 3, '#cbb08c')
    }
    // backs of the stalls
    for (let k = 0; k < 16; k++) {
      portal(c, k * 20 + 2, 302, 16, 18, '#80484f')
      rect(c, k * 20 + 5, 298, 10, 1.4, '#a06c6c')
    }
    rect(c, 0, 0, PANEL_W, 28, '#785c62')
    rect(c, 0, 0, PANEL_W, 2, '#98807c')
    for (let x = 0; x < PANEL_W; x += 16) rect(c, x + 3, 9, 10, 10, '#8c7070')
    rect(c, 0, 24, PANEL_W, 4, '#cbb08c')
    rect(c, 0, 316, PANEL_W, 70, '#64444f')
  },
  // Mercado Central: narrow stalls under wooden beams, shelves of jars, strings of garlic and gourds, faded number boards
  mercado: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#988470')
    for (let x = 0; x < PANEL_W; x += 10) rect(c, x, 30, 0.8, 286, '#8c7866')
    const WALL = ['#7c9088', '#a08c70', '#98807c', '#84908c']
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      rect(c, x + 6, 108, 68, 208, WALL[i])
      rect(c, x + 6, 90, 68, 16, '#6c7c74')
      rect(c, x + 12, 95, 34, 5, '#b8ac90')
      rect(c, x + 56, 94, 10, 8, '#b09070')
      // striped awning
      for (let k = 0; k < 8; k++) portalDown(c, x + 4 + k * 9, 106, 9, 22, (k + i) % 2 ? '#b0a48c' : ['#a4685c', '#5c8474', '#a8845c', '#746c88'][i])
      // shelves
      for (let q = 0; q < 3; q++) {
        rect(c, x + 10, 164 + q * 32, 60, 3, '#6c5850')
        for (let k = 0; k < 6; k++) {
          const v = dice(i * 7 + k, q)
          const h = 10 + v * 10
          rect(c, x + 13 + k * 9.6, 164 + q * 32 - h, 6.6, h, ['#a87c64', '#849478', '#b09c70', '#8c7c90', '#9c6c60'][(i + k + q * 2) % 5])
          rect(c, x + 13 + k * 9.6, 164 + q * 32 - h, 6.6, 2, '#b8a890')
        }
      }
      // counter with heaped baskets
      rect(c, x + 6, 262, 68, 54, '#7c6458')
      rect(c, x + 4, 258, 72, 5, '#a88c70')
      for (let k = 0; k < 3; k++) {
        area(c, [x + 9 + k * 22, 270, x + 29 + k * 22, 270, x + 26 + k * 22, 284, x + 12 + k * 22, 284], '#a08864')
        for (let d = 0; d < 4; d++) {
          c.beginPath()
          c.arc(x + 12.4 + k * 22 + d * 4.4, 269, 3, 0, Math.PI * 2)
          c.fillStyle = ['#b0885c', '#a4685c', '#8c9868'][(k + i) % 3]
          c.fill()
        }
      }
      // garlands under the beam, a shaded lamp
      line(c, [x + 26, 40, x + 26, 78], 1, '#6c5850')
      for (let k = 0; k < 5; k++) {
        c.beginPath()
        c.ellipse(x + 26 + (k % 2 ? 2.4 : -2.4), 54 + k * 6, 3.6, 4, 0, 0, Math.PI * 2)
        c.fillStyle = i % 2 ? '#a46458' : '#b8ac94'
        c.fill()
      }
      line(c, [x + 58, 40, x + 58, 62], 1, '#6c5850')
      pool(c, x + 58, 78, 22, 18, '255,220,150', 0.12)
      area(c, [x + 49, 70, x + 55, 61, x + 61, 61, x + 67, 70], '#5c7870')
      rect(c, x + 54, 70, 8, 3, '#e4c890')
    }
    for (let i = 0; i <= 4; i++) {
      rect(c, i * 80 - 4, 30, 8, 286, '#6c5850')
      rect(c, i * 80 - 4, 30, 2, 286, '#8c7464')
      line(c, [i * 80 - 18, 34, i * 80, 54, i * 80 + 18, 34], 4, '#6c5850')
    }
    rect(c, 0, 0, PANEL_W, 40, '#5c4c48')
    for (let x = 0; x < PANEL_W; x += 20) rect(c, x + 4, 6, 12, 26, '#665450')
    rect(c, 0, 0, PANEL_W, 2, '#80685c')
    rect(c, 0, 36, PANEL_W, 4, '#80685c')
    rect(c, 0, 316, PANEL_W, 70, '#54443f')
  },
  // the cloud forest: pale trunks in drifting mist, moss sleeves, bromeliads, lianas; the canopy closes the top
  cloudforest: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#94b0a4')
    const blob = (x: number, y: number, rx: number, ry: number, col: string) => {
      c.fillStyle = col
      for (const d of [-PANEL_W, 0, PANEL_W]) {
        if (x + d + rx < 0 || x + d - rx > PANEL_W) continue
        c.beginPath()
        c.ellipse(x + d, y, rx, ry, 0, 0, Math.PI * 2)
        c.fill()
      }
    }
    for (const [x, w] of [[18, 7], [62, 5], [104, 8], [148, 5], [196, 7], [238, 5], [284, 8]] as const) rect(c, x, 0, w, 320, '#88a49a')
    for (const [x, y, w] of [[60, 120, 90], [210, 170, 100], [120, 230, 110], [290, 90, 80], [20, 260, 90]] as const) for (const k of [1, 0.7, 0.44]) blob(x, y, w * k, 15 * k, 'rgba(214,228,216,0.2)')
    for (const [x, w, s] of [[44, 17, 1], [134, 22, -1], [222, 16, 1], [296, 19, -1]] as const) {
      area(c, [x - w * 0.5, 0, x + w * 0.5, 0, x + w * 0.44 + s * 3, 200, x + w * 0.9, 316, x + w * 1.4, 322, x - w * 1.4, 322, x - w * 0.86, 316, x - w * 0.5 + s * 3, 200], '#6c7c70')
      area(c, [x - w * 0.5, 0, x - w * 0.2, 0, x - w * 0.24 + s * 3, 200, x - w * 0.5, 316, x - w * 0.86, 316, x - w * 0.5 + s * 3, 200], '#84947c')
      // root net of a strangler fig, moss, bromeliads
      line(c, [x - w * 0.3, 60, x + w * 0.3, 110, x - w * 0.2, 170, x + w * 0.5, 240, x + w * 0.3, 316], 2.4, '#5c6c64')
      line(c, [x + w * 0.4, 40, x - w * 0.3, 100, x + w * 0.2, 190, x - w * 0.5, 300], 2, '#7c8c78')
      for (const y of [78, 158, 236]) {
        blob(x + s * 2, y, w * 0.6, 7, '#7c9c74')
        for (const d of [-9, -4, 4, 9]) line(c, [x + s * w * 0.5, y + 2, x + s * w * 0.5 + d, y - 9 + Math.abs(d) * 0.6], 2.2, '#749880')
        blob(x + s * w * 0.5, y - 4, 2.4, 3.4, '#b0787c')
      }
    }
    for (const [x, h] of [[8, 180], [82, 130], [98, 210], [176, 160], [188, 110], [262, 200], [272, 140]] as const) {
      line(c, [x, 0, x + 4, h * 0.5, x, h], 1.6, '#6c8470')
      for (let k = 2; k < 9; k++) blob(x + (k % 2 ? 4 : -2), (h * k) / 9, 3.4, 1.8, '#7ca080')
    }
    // ferns along the floor
    for (let i = 0; i < 10; i++) for (const d of [-14, -8, 0, 8, 14]) line(c, [i * 32 + 16, 318, i * 32 + 16 + d * 0.6, 304 + Math.abs(d) * 0.3, i * 32 + 16 + d, 302 + Math.abs(d) * 0.7], 2.6, i % 2 ? '#5c8068' : '#68907a')
    for (let i = 0; i < 22; i++) blob(i * 14.6 + 4, 26 + dice(i, 3) * 12, 17, 12, i % 3 ? '#4f7060' : '#5c806a')
    rect(c, 0, 0, PANEL_W, 28, '#486658')
    rect(c, 0, 316, PANEL_W, 70, '#40544c')
  },
  // the crystal works: sooty brick piers, tall factory windows, glowing furnace mouths kept low and dim, racks of pale goblets
  glassworks: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#7c6c74')
    for (let j = 0; j < 40; j++) for (let k = -1; k < 14; k++) rect(c, k * 24 + (j % 2) * 12 + 0.5, j * 10 + 0.5, 23, 9, k < 0 || k > 11 || dice(k, j) < 0.5 ? '#80707a' : '#847278')
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      // steel window, morning haze behind
      portal(c, x + 14, 80, 92, 84, '#94847c')
      portal(c, x + 18, 83, 84, 79, '#a4aeb0')
      for (const d of [39, 60, 81]) rect(c, x + d - 0.8, d === 60 ? 42 : 48, 1.6, d === 60 ? 120 : 114, '#847c80')
      for (const y of [84, 110, 136]) rect(c, x + 18, y, 84, 1.6, '#847c80')
      rect(c, x + 10, 162, 100, 5, '#a08c84')
      // furnace: a round shoulder of brick with two dim mouths
      c.beginPath()
      c.ellipse(x + 60, 252, 54, 46, 0, Math.PI, Math.PI * 2)
      c.fillStyle = '#8c6c68'
      c.fill()
      rect(c, x + 6, 250, 108, 66, '#8c6c68')
      rect(c, x + 6, 250, 108, 3, '#a4847c')
      for (const d of [32, 88]) {
        pool(c, x + d, 276, 26, 22, '255,190,120', 0.1)
        portal(c, x + d - 13, 262, 26, 32, '#6c5058')
        portal(c, x + d - 10, 266, 20, 26, '#c89068')
        portal(c, x + d - 6, 274, 12, 18, '#dcb084')
        rect(c, x + d - 16, 294, 32, 3, '#a4847c')
      }
      rect(c, x + 54, 167, 12, 42, '#7c6468')
      rect(c, x + 52, 204, 16, 4, '#a4847c')
      // rack of goblets, faint colour
      rect(c, x + 120, 176, 34, 140, '#6c5c64')
      for (let q = 0; q < 5; q++) {
        rect(c, x + 118, 201 + q * 27, 38, 3, '#94807c')
        for (let k = 0; k < 3; k++) {
          const gx = x + 126 + k * 11
          const col = ['#84a0a8', '#a4808c', '#b09c7c', '#84a08c', '#9484a4'][(q + k * 2 + i) % 5]
          c.beginPath()
          c.moveTo(gx - 4, 184 + q * 27)
          c.lineTo(gx + 4, 184 + q * 27)
          c.lineTo(gx + 2.6, 191 + q * 27)
          c.lineTo(gx, 193 + q * 27)
          c.lineTo(gx - 2.6, 191 + q * 27)
          c.closePath()
          c.fillStyle = col
          c.fill()
          rect(c, gx - 0.6, 192 + q * 27, 1.2, 8, '#a8a4a8')
          rect(c, gx - 3, 199.6 + q * 27, 6, 1.4, '#a8a4a8')
        }
      }
      // pier and overhead beam lamp
      rect(c, x - 6, 0, 12, 316, '#846a68')
      rect(c, x - 6, 0, 2.4, 316, '#a48880')
      rect(c, x + 4, 0, 2, 316, '#685458')
      line(c, [x + 137, 30, x + 137, 92], 1.2, '#5c5058')
      pool(c, x + 137, 104, 28, 24, '255,226,170', 0.1)
      c.beginPath()
      c.ellipse(x + 137, 102, 12, 9, 0, Math.PI, Math.PI * 2)
      c.fillStyle = '#5c7078'
      c.fill()
      rect(c, x + 131, 102, 12, 3, '#ecd49c')
    }
    rect(c, PANEL_W - 6, 0, 6, 316, '#846a68')
    rect(c, PANEL_W - 6, 0, 2.4, 316, '#a48880')
    // lattice girder over the piers: a hall taller than the panel goes on above it as dark roof space
    for (let x = 0; x < PANEL_W; x += 20) line(c, [x, 21, x + 10, 9, x + 20, 21], 2, '#948080')
    rect(c, 0, 0, PANEL_W, 10, '#6c5c60')
    rect(c, 0, 0, PANEL_W, 2, '#948080')
    rect(c, 0, 20, PANEL_W, 11, '#6c5c60')
    rect(c, 0, 20, PANEL_W, 2, '#948080')
    rect(c, 0, 316, PANEL_W, 70, '#5c4c58')
  },
  // the arcades of Bern: groined vaults on square piers, shop windows and signs between them, cellar vaults with barrels below
  laube: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a4a894')
    for (let j = 0; j < 24; j++) for (let k = -1; k < 10; k++) rect(c, k * 32 + (j % 2) * 16 + 0.6, j * 16 + 0.6, 30.8, 14.8, k < 0 || k > 8 || dice(k, j) < 0.5 ? '#a9ad99' : '#9fa38f')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      // vault: a lit rib, the bay behind it
      portal(c, x + 5, 62, 70, 146, '#c0c4ac')
      portal(c, x + 9, 64, 62, 144, '#8e9384')
      line(c, [x + 9, 66, x + 40, 34, x + 71, 66], 2, '#b0b49e')
      const shop = i % 2
      portal(c, x + 17, 100, 46, 82, shop ? '#74806e' : '#867468')
      if (shop) {
        rect(c, x + 21, 104, 38, 52, '#ccb888')
        for (const y of [120, 138]) rect(c, x + 21, y, 38, 2, '#947c60')
        for (let k = 0; k < 5; k++) {
          rect(c, x + 24 + k * 7, 110 + (k % 2) * 2, 4, 10 - (k % 2) * 2, ['#a47c6c', '#7c948c', '#b49c64', '#8c7c94', '#a47c6c'][k])
          rect(c, x + 24 + k * 7, 129, 4.6, 9, ['#8c9c7c', '#b49c64', '#a47c6c', '#7c948c', '#b49c64'][k])
        }
        rect(c, x + 39, 104, 2, 52, '#74806e')
        rect(c, x + 19, 156, 42, 26, '#949c84')
      } else {
        portal(c, x + 21, 106, 38, 76, '#9c8470')
        rect(c, x + 39, 88, 2, 94, '#80685c')
        for (const d of [24, 43]) rect(c, x + d, 114, 13, 24, '#c4b48c')
      }
      // hanging sign and lamp
      line(c, [x + 40, 34, x + 40, 58], 1.2, '#7c7c70')
      pool(c, x + 40, 66, 22, 18, '255,226,160', 0.09)
      rect(c, x + 36, 58, 8, 11, '#ecd8a0')
      rect(c, x + 34.6, 56.6, 10.8, 2, '#7c7c70')
      // pier
      rect(c, x - 5, 40, 10, 168, '#b4b8a2')
      rect(c, x - 5, 40, 2, 168, '#ccd0b8')
      rect(c, x + 3.4, 40, 1.6, 168, '#8c9082')
      rect(c, x - 8, 56, 16, 5, '#ccd0b8')
    }
    rect(c, PANEL_W - 5, 40, 5, 168, '#b4b8a2')
    rect(c, PANEL_W - 5, 40, 2, 168, '#ccd0b8')
    rect(c, PANEL_W - 8, 56, 8, 5, '#ccd0b8')
    rect(c, 0, 206, PANEL_W, 8, '#b8bca6')
    rect(c, 0, 206, PANEL_W, 1.6, '#d4d8c0')
    // cellar below: low barrels in low arches
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      portal(c, x + 8, 262, 64, 58, '#b4b8a2')
      portal(c, x + 12, 264, 56, 56, '#807c78')
      for (const [dx, dy, q] of [[26, 304, 12], [54, 304, 12], [40, 284, 11]] as const) {
        c.beginPath()
        c.arc(x + dx, dy, q, 0, Math.PI * 2)
        c.fillStyle = '#94745e'
        c.fill()
        c.beginPath()
        c.arc(x + dx, dy, q - 2.6, 0, Math.PI * 2)
        c.fillStyle = '#a8886c'
        c.fill()
        line(c, [x + dx, dy - q + 3, x + dx, dy + q - 3], 1, '#8c6c58')
        rect(c, x + dx - 1.4, dy + 2, 2.8, 2.8, '#6c5450')
      }
    }
    rect(c, 0, 318, PANEL_W, 68, '#7c8074')
  },
  // inside the clock tower: timber frame, big pale wheels and pinions, rope drums, the back of the lit dial
  zytglogge: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#686478')
    for (let j = 0; j < 24; j++) for (let k = -1; k < 10; k++) rect(c, k * 32 + (j % 2) * 16 + 0.6, j * 16 + 0.6, 30.8, 14.8, k < 0 || k > 8 || dice(k, j) < 0.5 ? '#6c687c' : '#706c80')
    const wheel = (x: number, y: number, r: number, n: number, col: string, spoke: number) => {
      c.beginPath()
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2
        const w = Math.PI / n
        for (const [d, q] of [[-0.9, 0.94], [-0.5, 1.07], [0.3, 1.07], [0.7, 0.94]] as const) c.lineTo(x + Math.cos(a + d * w) * r * q, y + Math.sin(a + d * w) * r * q)
      }
      c.closePath()
      c.moveTo(x + r * 0.76, y)
      c.arc(x, y, r * 0.76, 0, Math.PI * 2, true)
      c.fillStyle = col
      c.fill('evenodd')
      for (let k = 0; k < spoke; k++) {
        const a = (k / spoke) * Math.PI * 2 + 0.4
        line(c, [x, y, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], r * 0.09, col)
      }
      c.beginPath()
      c.arc(x, y, r * 0.18, 0, Math.PI * 2)
      c.fill()
      line(c, [x + Math.cos(3.3) * r * 0.88, y + Math.sin(3.3) * r * 0.88, x + Math.cos(3.8) * r * 0.88, y + Math.sin(3.8) * r * 0.88, x + Math.cos(4.4) * r * 0.88, y + Math.sin(4.4) * r * 0.88], 1.6, 'rgba(255,236,190,0.26)')
    }
    // the dial from behind: daylight through milky glass
    pool(c, 160, 120, 84, 84, '255,236,190', 0.06)
    c.beginPath()
    c.arc(160, 120, 56, 0, Math.PI * 2)
    c.fillStyle = '#8c7c78'
    c.fill()
    c.beginPath()
    c.arc(160, 120, 51, 0, Math.PI * 2)
    c.fillStyle = '#b0a894'
    c.fill()
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6
      line(c, [160 + Math.cos(a) * 39, 120 + Math.sin(a) * 39, 160 + Math.cos(a) * 46, 120 + Math.sin(a) * 46], k % 3 ? 2 : 4, '#8c8078')
    }
    line(c, [160, 120, 150, 86], 4, '#7c706c')
    line(c, [160, 120, 184, 130], 4, '#7c706c')
    wheel(160, 120, 20, 14, '#8c7868', 4)
    wheel(62, 84, 40, 26, '#847468', 6)
    wheel(262, 92, 44, 28, '#847468', 6)
    wheel(100, 30, 18, 12, '#94806c', 4)
    wheel(222, 34, 16, 12, '#94806c', 4)
    // timber frame
    for (const x of [0, 104, 212, PANEL_W]) {
      rect(c, x - 5, 0, 10, 316, '#7c6c68')
      rect(c, x - 5, 0, 2, 316, '#9c8878')
      rect(c, x + 3.4, 0, 1.6, 316, '#605660')
    }
    for (const y of [176, 252]) {
      rect(c, 0, y, PANEL_W, 9, '#7c6c68')
      rect(c, 0, y, PANEL_W, 1.8, '#a49080')
      rect(c, 0, y + 7.6, PANEL_W, 1.4, '#605660')
    }
    for (const [x, x2] of [[5, 40], [99, 64], [109, 144], [207, 172], [217, 252], [315, 280]] as const) line(c, [x, 214, x2, 184], 5, '#746468')
    // head beam on knee braces: a hall taller than the panel goes on above it as dark roof space
    for (const [x, x2] of [[4, 26], [100, 78], [108, 130], [208, 186], [216, 238], [316, 294]] as const) line(c, [x, 36, x2, 10], 5, '#746468')
    rect(c, 0, 0, PANEL_W, 13, '#7c6c68')
    rect(c, 0, 0, PANEL_W, 2.4, '#a49080')
    rect(c, 0, 11.4, PANEL_W, 1.6, '#605660')
    for (const x of [0, 104, 212, PANEL_W]) rect(c, x - 1.6, 5, 3.2, 3.2, '#a49080')
    // rope drums and stone weights, a smaller train below
    for (const x of [52, 160, 266]) {
      rect(c, x - 22, 192, 44, 20, '#94806c')
      for (let k = 0; k < 8; k++) rect(c, x - 20 + k * 5, 192, 2, 20, '#a8947c')
      rect(c, x - 26, 189, 5, 26, '#847468')
      rect(c, x + 21, 189, 5, 26, '#847468')
      line(c, [x + 8, 212, x + 8, 270], 1.2, '#a8947c')
      rect(c, x + 1, 270, 14, 26, '#8c8a90')
      rect(c, x + 1, 270, 4, 26, '#a09ca0')
    }
    wheel(26, 286, 20, 16, '#7c7070', 4)
    wheel(132, 288, 17, 14, '#7c7070', 4)
    wheel(238, 286, 20, 16, '#7c7070', 4)
    rect(c, 0, 316, PANEL_W, 70, '#544e60')
  },
  bathhouse: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#a07c70')
    for (let j = 0; j < 40; j++) for (let k = -1; k < 14; k++) rect(c, k * 24 + (j % 2) * 12 + 0.5, j * 8 + 0.5, 23, 7, k < 0 || k > 11 || dice(k, j) < 0.5 ? '#a68276' : '#ab887a')
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      // dome with its vents, light standing in the steam
      portal(c, x + 14, 92, 132, 30, '#b89484')
      portal(c, x + 20, 96, 120, 26, '#8c6c68')
      for (const [dx, dy] of [[80, 48], [56, 60], [104, 60], [40, 82], [80, 78], [120, 82]] as const) {
        c.beginPath()
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2
          const q = k % 2 ? 2.4 : 5
          c.lineTo(x + dx + Math.cos(a) * q, dy + Math.sin(a) * q)
        }
        c.closePath()
        c.fillStyle = '#dcc8a8'
        c.fill()
      }
      area(c, [x + 72, 50, x + 88, 50, x + 116, 316, x + 44, 316], 'rgba(255,238,208,0.07)')
    }
    // tile frieze: lozenges and eight-pointed stars, washed out
    rect(c, 0, 122, PANEL_W, 46, '#86a09c')
    rect(c, 0, 122, PANEL_W, 2, '#c4b096')
    rect(c, 0, 166, PANEL_W, 2, '#c4b096')
    for (let k = 0; k < 10; k++) {
      const x = k * 32 + 16
      area(c, [x - 14, 145, x, 127, x + 14, 145, x, 163], k % 2 ? '#6c8a94' : '#769898')
      area(c, [x - 8, 145, x, 135, x + 8, 145, x, 155], '#b4b49c')
      area(c, [x - 3.6, 145, x, 140.4, x + 3.6, 145, x, 149.6], '#a47c64')
      for (const o of k ? [0] : [0, PANEL_W]) area(c, [k * 32 + o - 5, 145, k * 32 + o, 138, k * 32 + o + 5, 145, k * 32 + o, 152], '#a8b8a8')
    }
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      portal(c, x + 14, 212, 52, 104, '#bc9886')
      portal(c, x + 18, 215, 44, 101, '#86686a')
      if (i % 2) {
        // marble basin under a brass spout
        rect(c, x + 36, 244, 8, 4, '#b49468')
        rect(c, x + 39, 248, 2, 22, 'rgba(200,224,220,0.5)')
        area(c, [x + 24, 270, x + 56, 270, x + 50, 286, x + 30, 286], '#c0b0a4')
        rect(c, x + 22, 267, 36, 4, '#d4c6b6')
        rect(c, x + 36, 286, 8, 30, '#ac9c94')
      } else {
        // low bench, folded sheets
        rect(c, x + 20, 292, 40, 5, '#c0b0a4')
        rect(c, x + 24, 297, 32, 19, '#a08c88')
        for (let k = 0; k < 3; k++) rect(c, x + 30, 288 - k * 4, 18, 3.6, ['#ccbca8', '#a8b4ac', '#ccbca8'][k])
      }
    }
    for (const [x, y, q] of [[40, 226, 1], [118, 188, 0.8], [196, 246, 1.1], [272, 200, 0.9]] as const) for (const [dx, dy, r] of [[-16, 6, 14], [0, 0, 19], [17, 5, 14]] as const) {
      c.beginPath()
      c.arc(x + dx * q, y + dy * q, r * q, 0, Math.PI * 2)
      c.fillStyle = 'rgba(244,230,214,0.09)'
      c.fill()
    }
    rect(c, 0, 316, PANEL_W, 70, '#7c5e60')
  },
  // Valencia's Central Market: iron ribs and pale glass, a coloured dome in every bay, tall bordered windows, stalls as quiet silhouettes
  mercat: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#c2c8bc')
    for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) rect(c, i * 20 + 0.6, j * 16 + 0.6, 18.8, 14.8, dice(i, j + 3) < 0.5 ? '#bacece' : '#b0c6c8')
    // the dome: eight slices of coloured glass, an orange at the crown ring
    const SLICE = ['#c4c4a4', '#a8c0b4', '#ccb898', '#a4bcc4', '#c4b49c', '#a4bcc4', '#ccb898', '#a8c0b4', '#c4c4a4']
    const rib = (u: number, k: number): [number, number] => [160 + Math.cos(Math.PI * (1 - u)) * 104 * k, 132 - Math.sin(Math.PI * u) * 112 * k]
    for (let k = 0; k < 9; k++) {
      const p: number[] = []
      for (let q = 0; q <= 6; q++) p.push(...rib((k + q / 6) / 9, 1))
      area(c, [...p, ...rib((k + 1) / 9, 0.2), ...rib(k / 9, 0.2)], SLICE[k])
    }
    for (const k of [0.46, 0.74]) line(c, Array.from({ length: 25 }, (_, q) => rib(q / 24, k)).flat(), 1.4, '#96a8a6')
    for (let k = 0; k <= 9; k++) line(c, [...rib(k / 9, 0.2), ...rib(k / 9, 1)], 1.5, '#90a2a0')
    line(c, Array.from({ length: 25 }, (_, q) => rib(q / 24, 1)).flat(), 4, '#8a9c9a')
    line(c, Array.from({ length: 25 }, (_, q) => rib(q / 24, 1)).flat(), 1.4, '#b4c2bc')
    portal(c, 139, 132, 42, 2, '#a8b4a8')
    pool(c, 160, 122, 9, 9, '214,166,104', 0.34)
    // side bays: small fans under a lattice girder
    for (const x of [0, PANEL_W]) for (const q of [22, 40]) {
      c.beginPath()
      c.ellipse(x, 132, q, q * 1.5, 0, Math.PI, 0)
      c.lineWidth = 1.5
      c.strokeStyle = '#90a2a0'
      c.stroke()
    }
    rect(c, 0, 131, PANEL_W, 13, '#9cacaa')
    rect(c, 0, 131, PANEL_W, 2, '#bccac4')
    for (let k = 0; k < 20; k++) line(c, [k * 16, 142, k * 16 + 8, 134, k * 16 + 16, 142], 1.1, '#84969a')
    rect(c, 0, 142, PANEL_W, 2.4, '#84969a')
    for (let i = 0; i < 4; i++) {
      const x = i * 80
      // window in three lights with a tile border
      portal(c, x + 14, 176, 52, 42, '#a8b4aa')
      portal(c, x + 18, 178, 44, 38, '#b8cccc')
      for (const k of [32, 47]) rect(c, x + k, 158, 1.5, 58, '#a0b0aa')
      rect(c, x + 18, 184, 44, 1.5, '#a0b0aa')
      rect(c, x + 12, 218, 56, 4, '#b0a894')
      for (let k = 0; k < 7; k++) area(c, [x + 12 + k * 8, 220, x + 16 + k * 8, 218, x + 20 + k * 8, 220, x + 16 + k * 8, 222], i % 2 ? '#a4b8b8' : '#c0ac88')
      // stall: scalloped awning, hanging strings, piled fruit, counter; one soft tone each
      const cloth = ['#b4a090', '#9cb0a4', '#b8ac8c', '#9cacb4'][i]
      rect(c, x + 12, 246, 56, 50, '#a4a89c')
      for (let k = 0; k < 5; k++) for (let q = 0; q < 3; q++) rect(c, x + 18 + k * 11, 252 + q * 6, 3, 4.6, k % 2 ? '#b0a490' : '#948f88')
      for (let r = 0; r < 3; r++) for (let k = 0; k < 7 - r; k++) {
        c.beginPath()
        c.arc(x + 19 + k * 7 + r * 3.5, 291 - r * 5.6, 3.7, 0, Math.PI * 2)
        c.fillStyle = [['#b8a07c', '#bca684'], ['#a0ac84', '#a6b08c'], ['#b8947c', '#bc9c84'], ['#b4a880', '#baae8a']][i][(k + r) % 2]
        c.fill()
      }
      rect(c, x + 9, 294, 62, 22, '#a09c90')
      rect(c, x + 9, 294, 62, 2.4, '#bcb8a8')
      for (let k = 0; k < 6; k++) rect(c, x + 14 + k * 10, 300, 1, 14, '#908c84')
      for (let k = 0; k < 7; k++) portalDown(c, x + 6 + k * 9.72, 236, 9.72, 12, k % 2 ? '#c4c4b4' : cloth)
      rect(c, x + 6, 234, 68, 2.4, '#c8c8ba')
    }
    // slim iron columns with leafy brackets
    for (const x of [0, 80, 160, 240, PANEL_W]) {
      rect(c, x - 3.4, 144, 6.8, 172, '#92a29e')
      rect(c, x - 3.4, 144, 1.4, 172, '#b4c2bc')
      for (const s of [-1, 1]) line(c, [x + s * 3, 168, x + s * 9, 156, x + s * 17, 146], 2, '#92a29e')
      rect(c, x - 6, 172, 12, 3, '#a8b6b0')
      rect(c, x - 6, 306, 12, 10, '#84948f')
    }
    rect(c, 0, 316, PANEL_W, 70, '#8c948c')
  },
  // the Silk Exchange: slim twisted columns rising into a star vault, dusk blue between its ribs; cooler and darker than the honey stone in front
  silkhall: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#6e6a7c')
    rect(c, 0, 0, PANEL_W, 150, '#5e6480')
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      for (const [dx, dy] of [[24, 40], [58, 18], [80, 64], [104, 30], [136, 48], [80, 104], [44, 92], [116, 90]] as const) {
        c.beginPath()
        c.arc(x + dx, dy, 1.3, 0, Math.PI * 2)
        c.fillStyle = '#8c8ca0'
        c.fill()
      }
      // the vault springs from each column; its ribs cross in a star with bosses
      const X = (u: number) => x + u
      const rib = (p: readonly number[]) => {
        for (const [w, col] of [[4, '#565672'], [2.2, '#8a8494']] as const) {
          c.beginPath()
          c.moveTo(p[0], p[1])
          c.quadraticCurveTo(p[2], p[3], p[4], p[5])
          c.lineWidth = w
          c.strokeStyle = col
          c.stroke()
        }
      }
      for (const s of [-1, 1]) {
        const at = (u: number) => X(80 + s * u)
        rib([at(80), 152, at(74), 40, at(0), 10])
        rib([at(80), 152, at(62), 62, at(0), 58])
        rib([at(80), 152, at(76), 60, at(40), 26])
        rib([at(40), 26, at(24), 30, at(0), 58])
        rib([at(40), 26, at(20), 12, at(0), 10])
      }
      for (const [bx, by, q] of [[80, 58, 5], [80, 10, 4], [40, 26, 4], [120, 26, 4]] as const) for (const [k, col] of [[1, '#8a8494'], [0.55, '#a49a98']] as const) {
        c.beginPath()
        c.arc(X(bx), by, q * k, 0, Math.PI * 2)
        c.fillStyle = col
        c.fill()
      }
      // wall: coursed stone, a carved door or a traceried window, a running inscription band
      for (let j = 0; j < 11; j++) for (let k = 0; k < 5; k++) rect(c, X(k * 32) + 0.6, 152 + j * 15 + 0.6, 30.8, 13.8, dice(k + i * 5, j) < 0.5 ? '#74707f' : '#706c7d')
      rect(c, X(0), 166, 160, 9, '#827c88')
      rect(c, X(0), 166, 160, 1.2, '#968e94')
      for (let k = 0; k < 20; k++) rect(c, X(k * 8 + 2), 169, k % 3 ? 4 : 2.4, 3.4, '#6a667a')
      portal(c, X(48), 220, 64, 96, '#868090')
      portal(c, X(53), 222, 54, 94, '#5e5a70')
      if (i) {
        for (const k of [71, 87]) rect(c, X(k), 206, 2, 110, '#868090')
        for (const [bx, by] of [[80, 208], [66, 222], [94, 222]] as const) {
          c.beginPath()
          c.arc(X(bx), by, 7, 0, Math.PI * 2)
          c.lineWidth = 2
          c.strokeStyle = '#868090'
          c.stroke()
        }
        area(c, [X(54), 232, X(106), 232, X(116), 316, X(28), 316], 'rgba(230,206,180,0.06)')
      } else {
        // bolts of silk on a long table inside
        rect(c, X(56), 290, 48, 3, '#827684')
        for (const [bx, col] of [[58, '#7c6474'], [72, '#7c7868'], [87, '#647484']] as const) {
          rect(c, X(bx), 280, 13, 10, col)
          rect(c, X(bx), 280, 13, 1.6, 'rgba(230,210,196,0.2)')
        }
      }
    }
    // the twisted columns: narrow, their turns drawn as slanting bands
    for (const x of [0, 160, PANEL_W]) {
      rect(c, x - 8, 152, 16, 164, '#7e7886')
      for (let y = 154; y < 306; y += 13) {
        area(c, [x - 8, y + 11, x + 8, y, x + 8, y + 5, x - 8, y + 16], '#989096')
        area(c, [x - 8, y + 16, x + 8, y + 5, x + 8, y + 7, x - 8, y + 18], '#686478')
      }
      area(c, [x - 8, 160, x - 14, 146, x + 14, 146, x + 8, 160], '#8e8690')
      rect(c, x - 14, 145, 28, 2, '#a49a9e')
      rect(c, x - 13, 306, 26, 10, '#827c88')
    }
    rect(c, 0, 316, PANEL_W, 70, '#5c586a')
  },
  // a Fallas workshop: slate-blue shed wall, pale timber scaffold, half-made papier-mache figures without faces, shelves of paint pots
  fallas: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#6c7280')
    for (let x = 0; x < PANEL_W; x += 20) {
      rect(c, x + 0.6, 0, 18.8, PANEL_H, dice(x, 2) < 0.5 ? '#707684' : '#6a707e')
      rect(c, x + 0.6, 0, 1, PANEL_H, 'rgba(200,204,208,0.1)')
    }
    // skylights and roof trusses
    for (let i = 0; i < 4; i++) {
      area(c, [i * 80 + 16, 24, i * 80 + 64, 24, i * 80 + 60, 62, i * 80 + 20, 62], '#8c98a4')
      rect(c, i * 80 + 39, 24, 2, 38, '#6c7280')
      area(c, [i * 80 + 20, 62, i * 80 + 60, 62, i * 80 + 96 - 10, 316, i * 80 - 6, 316], 'rgba(226,226,214,0.035)')
      line(c, [i * 80, 82, i * 80 + 40, 6, i * 80 + 80, 82], 3.4, '#7e726e')
    }
    rect(c, 0, 80, PANEL_W, 6, '#867a74')
    rect(c, 0, 80, PANEL_W, 1.4, '#a09286')
    // a figure still in bare paper: strips, no paint; the seams of its mould show
    const lump = (x: number, y: number, rx: number, ry: number, rot = 0) => {
      for (const [dx, dy, k, col] of [[0, 0, 1, '#7c7a80'], [-0.08, -0.08, 0.88, '#928e90'], [-0.3, -0.34, 0.42, '#a09a98']] as const) {
        c.beginPath()
        c.ellipse(x + dx * rx, y + dy * ry, rx * k, ry * k, rot, 0, Math.PI * 2)
        c.fillStyle = col
        c.fill()
      }
    }
    // a lady in festival dress: wide skirt, narrow bodice, coiled side buns and a tall comb; one arm is still a wire frame
    const skirt = (k: number, dx: number, col: string) => {
      c.beginPath()
      c.moveTo(74 + dx - 10 * k, 250)
      c.quadraticCurveTo(74 + dx - 46 * k, 262, 74 + dx - 50 * k, 316)
      c.lineTo(74 + dx + 50 * k, 316)
      c.quadraticCurveTo(74 + dx + 46 * k, 262, 74 + dx + 10 * k, 250)
      c.closePath()
      c.fillStyle = col
      c.fill()
    }
    skirt(1, 0, '#7c7a80')
    skirt(0.84, -5, '#8e8a8c')
    skirt(0.3, -20, '#9a9494')
    for (const s of [-1, 0, 1]) line(c, [74 + s * 7, 254, 74 + s * 24, 280, 74 + s * 30, 314], 0.9, 'rgba(92,88,100,0.5)')
    area(c, [62, 222, 86, 222, 90, 232, 83, 252, 65, 252, 58, 232], '#868288')
    area(c, [62, 222, 73, 222, 72, 252, 65, 252, 58, 232], '#969194')
    rect(c, 70, 212, 8, 12, '#827e84')
    area(c, [62, 184, 60, 164, 67, 168, 74, 160, 81, 168, 88, 164, 86, 184], '#868288')
    for (const s of [-1, 1]) lump(74 + s * 16, 200, 6.4, 7)
    lump(74, 199, 14, 16)
    line(c, [60, 230, 48, 242, 54, 256], 6.4, '#8a868a')
    line(c, [89, 228, 106, 236, 118, 218], 1.6, '#54586a')
    line(c, [88, 236, 108, 244, 124, 221], 1.6, '#54586a')
    for (const [ax, ay] of [[96, 232], [104, 236], [112, 228]] as const) line(c, [ax, ay, ax + 2, ay + 8], 1.2, '#54586a')
    // a great fish on a trestle
    lump(232, 262, 42, 21)
    area(c, [270, 262, 294, 240, 288, 262, 294, 284], '#868288')
    for (let k = 0; k < 4; k++) line(c, [212 + k * 14, 248, 218 + k * 14, 262, 212 + k * 14, 276], 0.9, 'rgba(92,88,100,0.5)')
    for (const x of [206, 258]) line(c, [x - 9, 316, x, 282, x + 9, 316], 3, '#7e726e')
    rect(c, 196, 280, 74, 3.6, '#8c7e76')
    // scaffold: posts, decks, braces
    for (const x of [18, 142, 178, 306]) {
      rect(c, x - 2.4, 116, 4.8, 200, '#7e726e')
      rect(c, x - 2.4, 116, 1.2, 200, '#9c8e84')
    }
    for (const [a, b, y] of [[10, 150, 142], [170, 314, 200]] as const) {
      rect(c, a, y, b - a, 5, '#8c7e76')
      rect(c, a, y, b - a, 1.2, '#a69688')
      for (let x = a + 14; x < b; x += 22) rect(c, x, y + 1, 0.8, 4, '#6a605e')
    }
    line(c, [18, 200, 48, 147], 2.4, '#7a6e6a')
    line(c, [142, 200, 112, 147], 2.4, '#7a6e6a')
    line(c, [178, 250, 202, 205], 2.4, '#7a6e6a')
    line(c, [306, 250, 282, 205], 2.4, '#7a6e6a')
    // shelves of pots, washed-out lids; a rack of brushes
    for (const y of [122, 148, 174]) {
      rect(c, 196, y, 92, 3, '#8c7e76')
      for (let k = 0; k < 8; k++) if (dice(k, y) > 0.16) {
        const h = 9 + dice(k, y + 1) * 5
        rect(c, 199 + k * 11, y - h, 8.4, h, '#8a8a90')
        rect(c, 199 + k * 11, y - h, 8.4, 3, ['#94747a', '#94886c', '#6c8890', '#7c8c78', '#8a7890'][(k + y) % 5])
      }
    }
    for (let k = 0; k < 6; k++) {
      line(c, [30 + k * 8, 104, 30 + k * 8, 122 + (k % 3) * 3], 1.4, '#94867a')
      rect(c, 28.4 + k * 8, 122 + (k % 3) * 3, 3.2, 6, ['#94747a', '#6c8890', '#94886c'][k % 3])
    }
    rect(c, 26, 102, 48, 2.4, '#867a74')
    rect(c, 0, 316, PANEL_W, 70, '#545866')
  },
  // the Miguelete's bell room: thick octagon walls in worn ashlar, deep pointed openings, a beam frame with sleeping bells, a rope or two
  belfry: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#6e6a74')
    for (let j = 0; j < 24; j++) for (let k = -1; k < 9; k++) {
      const v = k < 0 || k > 6 ? 0.5 : dice(k + 1, j)
      rect(c, k * 40 + (j % 2) * 20 + 0.6, j * 16 + 0.6, 38.8, 14.8, v < 0.35 ? '#74707a' : v < 0.7 ? '#787480' : '#706c77')
    }
    for (let i = 0; i < 2; i++) {
      const x = i * 160
      const lancet = (w: number, tip: number, foot: number, col: string) => {
        c.beginPath()
        c.moveTo(x + 80 - w, foot)
        c.lineTo(x + 80 - w, tip + 50)
        c.quadraticCurveTo(x + 80 - w * 0.86, tip + 16, x + 80, tip)
        c.quadraticCurveTo(x + 80 + w * 0.86, tip + 16, x + 80 + w, tip + 50)
        c.lineTo(x + 80 + w, foot)
        c.closePath()
        c.fillStyle = col
        c.fill()
      }
      // deep splayed niche: stone, shade, and louvres where the light is
      for (const [tip, foot] of [[20, 128], [164, 288]] as const) {
        lancet(38, tip, foot, '#8a848c')
        lancet(33, tip + 6, foot, '#5e5a68')
        lancet(25, tip + 14, foot, i ? '#7e8494' : '#64606e')
        if (i) for (let y = tip + 34; y < foot; y += 11) area(c, [x + 55, y, x + 105, y, x + 105, y + 3, x + 55, y + 6], '#666470')
        rect(c, x + 38, foot, 84, 6, '#8a848c')
        rect(c, x + 38, foot, 84, 1.4, '#a49e9e')
      }
      if (!i) for (const [y, q] of [[44, 1], [196, 1.15]] as const) {
        // a bell at rest, dark bronze only a little warmer than its niche
        rect(c, x + 52, y - 4, 56, 5, '#746864')
        c.beginPath()
        c.moveTo(x + 80 - 9 * q, y + 4)
        c.quadraticCurveTo(x + 80 - 11 * q, y + 34 * q, x + 80 - 20 * q, y + 44 * q)
        c.lineTo(x + 80 + 20 * q, y + 44 * q)
        c.quadraticCurveTo(x + 80 + 11 * q, y + 34 * q, x + 80 + 9 * q, y + 4)
        c.quadraticCurveTo(x + 80, y - 2, x + 80 - 9 * q, y + 4)
        c.closePath()
        c.fillStyle = '#7c7068'
        c.fill()
        area(c, [x + 80 - 7 * q, y + 8, x + 80 - 3 * q, y + 8, x + 80 - 8 * q, y + 40 * q, x + 80 - 15 * q, y + 40 * q], '#8e8076')
        rect(c, x + 80 - 19 * q, y + 39 * q, 38 * q, 1.4, '#645a5a')
      }
    }
    // corner shafts of the octagon and the string course
    for (const y of [140, 304]) {
      rect(c, 0, y, PANEL_W, 8, '#827c84')
      rect(c, 0, y, PANEL_W, 1.6, '#9c9698')
      rect(c, 0, y + 8, PANEL_W, 2.4, '#5c5864')
    }
    for (const x of [0, 160, PANEL_W]) {
      rect(c, x - 9, 0, 18, 316, '#7e7882')
      rect(c, x - 9, 0, 2.4, 316, '#9a9496')
      rect(c, x + 5.6, 0, 3.4, 316, '#625e6a')
      for (const y of [136, 300]) rect(c, x - 12, y, 24, 5, '#8c868c')
    }
    for (const x of [28, 188]) {
      line(c, [x, 0, x + 1, 160, x, 262], 1.6, '#8c7e70')
      rect(c, x - 2, 250, 4, 14, '#80605e')
    }
    rect(c, 0, 316, PANEL_W, 70, '#5a5662')
  },
  // the little puppet theatre: drawn wine curtain in soft folds, a gilt pelmet, a painted hill town behind, warm footlights
  puppetstage: (c) => {
    rect(c, 0, 0, PANEL_W, PANEL_H, '#4e3442')
    for (let k = 0; k < 20; k++) {
      const x = k * 16
      rect(c, x, 0, 16, 200, k % 2 ? '#6a3c48' : '#643844')
      rect(c, x + 2, 0, 3, 200, 'rgba(236,190,160,0.12)')
      rect(c, x + 11, 0, 5, 200, 'rgba(40,18,36,0.2)')
    }
    // two spotlight pools, crossing
    for (const x of [80, 240]) {
      area(c, [x - 10, 0, x + 10, 0, x + 62, 200, x - 62, 200], 'rgba(255,222,160,0.07)')
      area(c, [x - 5, 0, x + 5, 0, x + 38, 200, x - 38, 200], 'rgba(255,222,160,0.06)')
      pool(c, x, 116, 56, 30, '255,220,160', 0.05)
    }
    // pelmet: scalloped, with a gilt braid and tassels
    for (let k = 0; k < 8; k++) {
      const x = k * 40
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x + 40, 0)
      c.lineTo(x + 40, 14)
      c.quadraticCurveTo(x + 20, 38, x, 14)
      c.closePath()
      c.fillStyle = k % 2 ? '#7a4450' : '#74404c'
      c.fill()
      c.beginPath()
      c.moveTo(x, 14)
      c.quadraticCurveTo(x + 20, 38, x + 40, 14)
      c.lineWidth = 1.8
      c.strokeStyle = '#a88860'
      c.stroke()
      for (const o of k ? [0] : [0, PANEL_W]) {
        rect(c, x + o - 1.4, 13, 2.8, 9, '#b0906a')
        c.beginPath()
        c.arc(x + o, 13, 2.4, 0, Math.PI * 2)
        c.fillStyle = '#bc9c74'
        c.fill()
      }
    }
    // stage boards and their footlights
    rect(c, 0, 134, PANEL_W, 5, '#8c6a54')
    rect(c, 0, 134, PANEL_W, 1.4, '#b49070')
    rect(c, 0, 139, PANEL_W, PANEL_H - 139, '#543a40')
    for (let x = 0; x < PANEL_W; x += 20) {
      pool(c, x + 10, 130, 9, 9, '255,220,150', 0.07)
      portal(c, x + 6.6, 131, 6.8, 3.4, '#b89868')
    }
  },
}

/** wall tone above the panel, and the pillar's body / lit edge / shaded edge */
const TONE: Record<Kind, readonly [string, string, string, string]> = {
  mercat: ['#b4c8c8', '#92a29e', '#c4d0c8', '#72827f'],
  silkhall: ['#5e6480', '#7e7684', '#a8a0a4', '#5c5668'],
  fallas: ['#6c7280', '#7c6c66', '#a0907e', '#544a50'],
  belfry: ['#6e6a74', '#7c7680', '#a09a9c', '#565260'],
  cistern: ['#6c5650','#806a5e', '#a88e78', '#4e3e42'],
  galleria: ['#b6cdd2', '#c0aa92', '#dccab0', '#94806e'],
  longroom: ['#6c5c58', '#76625a', '#a08a74', '#4c4042'],
  blackpool: ['#4c525e', '#5a5f6a', '#868a90', '#343844'],
  giltnave: ['#786c8c', '#a08c74', '#d4bc8c', '#5c5070'],
  calle: ['#5c6458', '#8c9680', '#b0b498', '#484e4a'],
  silvermine: ['#54424a', '#7c6058', '#a08470', '#3c3648'],
  morisco: ['#3c545c', '#a89070', '#d0bc90', '#38444c'],
  mirrorhall: ['#54424e', '#907878', '#b89c84', '#483848'],
  wellhouse: ['#66726e', '#98a498', '#b4beb0', '#525e5c'],
  rauzagate: ['#8c8090', '#a498a6', '#d4c8c8', '#766a7c'],
  operahouse: ['#785c62', '#bca28e', '#d8c0a4', '#64444f'],
  mercado: ['#5c4c48', '#6c5850', '#a08870', '#54443f'],
  cloudforest: ['#486658', '#6c7c70', '#94a48c', '#40544c'],
  glassworks: ['#64545e', '#846a68', '#b89484', '#5c4c58'],
  laube: ['#a4a894', '#98a08a', '#c4c8b0', '#747c6e'],
  zytglogge: ['#5a566a', '#7c6c68', '#b0987c', '#504a5c'],
  bathhouse: ['#a07c70', '#9c7468', '#c4a08c', '#745258'],
  puppetstage: ['#4e3442', '#7c5a4c', '#b89470', '#4e3438'],
  courthall: ['#837592', '#8c7a9e', '#c0ac94', '#6c5e80'],
  planetarium: ['#333a62', '#5e5468', '#96846e', '#3c364c'],
  undercity: ['#b4aeac', '#aaa4a4', '#d8d2cc', '#888290'],
  icehall: ['#667690', '#8c9ab0', '#c2ccd4', '#5c6c84'],
  geodome: ['#b4cad8', '#a4b4c2', '#d8e4ec', '#8496a6'],
  hotpot: ['#8a6458', '#70504c', '#a88070', '#523a3c'],
  watercastle: ['#a4847c', '#b09086', '#ccb0a0', '#86686a'],
  batikshed: ['#987a62', '#7c5e4c', '#b08e70', '#604840'],
  bowlhall: ['#4a466c', '#585480', '#8c86a8', '#3c3860'],
  batucave: ['#7c7480', '#887e88', '#b0a4a4', '#625a68'],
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
  spina: ['#cac6c4', '#d6d2cc', '#ece8e0', '#aeaab0'],
  portico: ['#d0ac84', '#dcc4a0', '#f0dcb8', '#b49878'],
  sgraffito: ['#b8aca4', '#d0c4b2', '#e6dac2', '#94888a'],
  baptistery: ['#c8c0b4', '#d4ccbc', '#eee6d6', '#a09894'],
  campanile: ['#c4ac8e', '#ccb492', '#e6d0aa', '#96806c'],
  collider: ['#8a96a2', '#949fa9', '#b8c2c8', '#6c7884'],
  cathedral: ['#a2a4a8', '#b4b6b6', '#d0d2ce', '#82869a'],
  globe: ['#8a705e', '#a07c5a', '#d8b084', '#5c4844'],
  toyhall: ['#bbab9b', '#94806f', '#cdb9a2', '#74645a'],
  clockshop: ['#8c8290', '#80727c', '#a89ca0', '#645864'],
  durer: ['#c0aa8e', '#8e7060', '#b8987e', '#6c5448'],
  beerpipe: ['#746468', '#827478', '#a89c98', '#5c5058'],
  deepwell: ['#7c7078', '#877a80', '#a89a98', '#645a66'],
  flue: ['#6c5658', '#7c6262', '#a08480', '#54424a'],
  carillon: ['#b49c9e', '#c4b0ac', '#e0d2ca', '#94808a'],
  atelier: ['#b4a08a', '#a08870', '#ccb494', '#7c6654'],
  puquio: ['#a4917c', '#94846e', '#c4b496', '#6c6458'],
  mogaocave: ['#5c4850', '#54424c', '#94746c', '#382c3a'],
  scrollcave: ['#4c5866', '#444e5e', '#7c8c94', '#2c3244'],
  apsaras: ['#7880a4', '#6c7498', '#a8b0c8', '#444c74'],
  goldleaf: ['#94644c', '#7c4840', '#b87c5c', '#502c30'],
  ninjadera: ['#6c5450', '#5c4442', '#94746a', '#3c2a30'],
  museum21: ['#ccd8dc', '#d8e0e0', '#f4f8f4', '#a8b8c0'],
  glasspool: ['#6cb4c8', '#8cc8d4', '#c4ecec', '#4c94b0'],
  minibooks: ['#c0a890', '#c8b498', '#e8d8bc', '#947c6c'],
  maiden: ['#7c7070', '#8c7e78', '#b8a898', '#5c5258'],
  poolhall: ['#94b0bc', '#a4bec8', '#d0e0e0', '#6c8a9c'],
  concourse: ['#9c8a8c', '#a89698', '#d0bcb0', '#786870'],
  chapel: ['#544858', '#5c4e60', '#80708a', '#40364a'],
  orbit: ['#1c2248', '#5c6884', '#a4b0c0', '#343e60'],
  belltower: ['#6e3434', '#8c3e38', '#c8785a', '#542830'],
  claypit: ['#8e6448', '#7c5040', '#b88860', '#5c3a34'],
  afang: ['#4a4250', '#54485a', '#8e7058', '#352e40'],
  saltsalon: ['#c0b0bc', '#ccbec8', '#e8dee2', '#9a8a9c'],
  lavacave: ['#6c3c3c', '#7c463e', '#a86a4c', '#4c2834'],
}

/** how long the stands of the ice hall stay up after a goal (s) */
const CHEER = 2.8
const STAND = { top: 102, row: 15, rows: 9, slice: 20, lift: 5 }

/** a wave runs through the painted tiers: slices of the picture hop, and a few red and cream scarves go up over the heads */
function riseStands(b: Ctx, cv: HTMLCanvasElement, from: number, to: number, age: number) {
  const env = Math.min(1, age / 0.25, (CHEER - age) / 0.7)
  for (let j = 0; j < STAND.rows; j++) {
    const y = STAND.top + j * STAND.row
    for (let i = Math.floor(from / STAND.slice); i * STAND.slice < to; i++) {
      const hop = Math.max(0, Math.sin(age * 9 - i * 0.55 + j * 0.5)) * STAND.lift * env
      if (hop < 0.3) continue
      const x = Math.max(from, i * STAND.slice)
      const n = Math.min(to, (i + 1) * STAND.slice) - x
      // the posts of the glass reach into the last tier and stay put
      const h = j === STAND.rows - 1 ? 11 : STAND.row
      b.drawImage(cv, (x % PANEL_W) * K, y * K, n * K, h * K, x, y - hop, n, h)
      if (dice(i, j + 7) > 0.4 || n < 15) continue
      const sy = y + 2 - hop * 1.4
      b.beginPath()
      b.moveTo(x + 3, sy + 2.4)
      b.quadraticCurveTo(x + 8.5, sy - 2.6, x + 14, sy + 2.4)
      b.lineWidth = 2
      b.strokeStyle = dice(i, j + 9) < 0.55 ? '#d8564c' : '#ece0d0'
      b.stroke()
    }
  }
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

  /** the canvases are gone after a GPU reset, and of no use in the next city */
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
   * Clips to the city view around the walls, for what belongs outdoors but is painted after them (dusk sky).
   * `k`: target pixels per world px, `W` x `H`: the target's size. The caller saves and restores.
   */
  clipOutside(c: Ctx, w: World, city: CityKey, cx: number, cy: number, k: number, W: number, H: number) {
    const seen = this.runsOf(w, city).filter((r) => (r.b + 1) * T > cx && r.a * T < cx + W / k)
    if (!seen.length) return
    // one clip per wall: runs may overlap (Durer House), and an even-odd clip over all of them would open the overlap again
    for (const r of seen) {
      c.beginPath()
      c.rect(0, 0, W, H)
      const y = r.top < 0 ? -OVER : r.top * T
      c.rect((r.a * T - cx) * k, (y - cy) * k, (r.b + 1 - r.a) * T * k, (w.rows * T - y) * k)
      c.clip('evenodd')
    }
  }

  /** world px from a point to the nearest indoor wall, 0 inside; what drifts outdoors (snow) fades by it instead of being cut at the edge */
  shelter(w: World, city: CityKey, x: number, y: number): number {
    let near = Infinity
    for (const r of this.runsOf(w, city)) {
      const dx = Math.max(r.a * T - x, x - (r.b + 1) * T, 0)
      if (dx < near) near = Math.min(near, Math.hypot(dx, r.top < 0 ? 0 : Math.max(r.top * T - y, 0)))
    }
    return near
  }

  /** `cheer`: seconds since the last hockey goal (the stands of the ice hall rise, `CHEER`) */
  draw(b: Ctx, w: World, city: CityKey, cx: number, vw: number, cheer = Infinity) {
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
      if (r.kind === 'icehall' && cheer < CHEER) riseStands(b, cv, from, to, cheer)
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
