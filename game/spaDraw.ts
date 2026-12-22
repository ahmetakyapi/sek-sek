/**
 * Inside of a whole-level interior (`LevelDef.indoor`, the thermal hotel): plastered wall, glazed tile dado, arched windows,
 * lamps, the long breakfast buffet and the dishes on the tables, towels and steam over the pool. Painted language: outline in the
 * fill's own dark tone, light from the upper left. Goes into the back buffer; every still piece is painted once (`still`), only
 * steam follows the clock. Quieter than the play layer on purpose: hot trays (spikes), rhythm frames and trolleys stay readable.
 */
import type { Ctx } from './art'
import { ONEWAY, SPIKE_UP, SWIM, type World } from './sim'
import { T } from './types'

/** pixels per world pixel of the cached pieces (the back buffer holds at most two) */
const K = 3
const TAU = Math.PI * 2
/** the counter and the tiles share one line: seven rows above the bottom of the map */
const dado = (w: World) => (w.rows - 7) * T

const cache = new Map<string, HTMLCanvasElement>()
/** GPU sıfırlanınca hazır parçaların içi silinir: `recover` hepsini bırakır */
export const dropSpaCache = () => cache.clear()

/** a still piece, painted on first use; (x, y) is its upper left corner in world pixels */
function still(b: Ctx, key: string, x: number, y: number, w: number, h: number, paint: (g: Ctx) => void) {
  let cv = cache.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = w * K
    cv.height = h * K
    const g = cv.getContext('2d')!
    g.scale(K, K)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    paint(g)
    cache.set(key, cv)
  }
  const smooth = b.imageSmoothingEnabled
  b.imageSmoothingEnabled = true
  b.drawImage(cv, x, y, w, h)
  b.imageSmoothingEnabled = smooth
}

function box(g: Ctx, x: number, y: number, w: number, h: number, r: number, col: string, edge?: string) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fillStyle = col
  g.fill()
  if (!edge) return
  g.strokeStyle = edge
  g.lineWidth = 0.5
  g.stroke()
}

function oval(g: Ctx, x: number, y: number, rx: number, ry: number, col: string, edge?: string) {
  g.beginPath()
  g.ellipse(x, y, rx, ry, 0, 0, TAU)
  g.fillStyle = col
  g.fill()
  if (!edge) return
  g.strokeStyle = edge
  g.lineWidth = 0.5
  g.stroke()
}

function line(g: Ctx, pts: number[], w: number, col: string) {
  g.beginPath()
  g.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
  g.strokeStyle = col
  g.lineWidth = w
  g.stroke()
}

const plate = (g: Ctx, x: number, rx: number) => {
  oval(g, x, -0.9, rx, 0.9, '#f4f2ee', '#9aa0aa')
}

/** a pan of eggs or tomato: dark rim, food on top, handle to the right */
function pan(g: Ctx, food: string, edge: string) {
  line(g, [12.6, -2.6, 15.6, -3.4], 1.3, '#3a3440')
  g.beginPath()
  g.moveTo(1, -4)
  g.quadraticCurveTo(1.6, -0.2, 4, -0.2)
  g.lineTo(10, -0.2)
  g.quadraticCurveTo(12.4, -0.2, 13, -4)
  g.closePath()
  g.fillStyle = '#4a4350'
  g.fill()
  line(g, [2.2, -2.8, 3.6, -1], 0.6, 'rgba(255,240,220,0.35)')
  oval(g, 7, -4.1, 6, 1.5, food, edge)
}

/** breakfast dishes in buffet order; origin: left end of the 16 px slot, on the surface they stand on */
const DISHES: ((g: Ctx) => void)[] = [
  // chafing dish: fried eggs with sausage, lid open behind
  (g) => {
    g.beginPath()
    g.moveTo(2, -10.4)
    g.quadraticCurveTo(8, -17, 14, -10.4)
    g.closePath()
    g.fillStyle = '#c4cbd4'
    g.fill()
    g.strokeStyle = '#7c8490'
    g.lineWidth = 0.5
    g.stroke()
    oval(g, 8, -14.6, 1, 0.7, '#8a929c')
    line(g, [4.6, -11.6, 7, -13], 0.7, '#f0f3f6')
    line(g, [14, -10, 14.4, -5.6], 0.7, '#8a929c')
    oval(g, 8, -6.8, 6.6, 1.6, '#fff7ea', '#a89a88')
    for (const x of [4.4, 8.2, 11.6]) oval(g, x, -7.1, 1.1, 0.7, '#f2ac2a')
    for (const x of [6.3, 10]) oval(g, x, -6.5, 0.9, 0.55, '#b4442f')
    box(g, 1, -6, 14, 5.6, 1.2, '#aab2bc', '#6c7480')
    line(g, [2.2, -5, 13.6, -5], 0.8, '#e6eaef')
  },
  // menemen
  (g) => {
    pan(g, '#e2603a', '#8a3020')
    for (const [x, y] of [[4.4, -4.4], [8.6, -3.8]]) oval(g, x, y, 1.3, 0.5, '#f4cb62')
    oval(g, 6.6, -4.5, 0.7, 0.35, '#5a9a40')
    oval(g, 10.4, -4.3, 0.6, 0.35, '#5a9a40')
  },
  // tower of simit
  (g) => {
    plate(g, 8, 7)
    for (let r = 0; r < 4; r++) {
      const x = 8 + (r % 2 ? 0.9 : -0.7)
      const y = -2.9 - r * 2.7
      oval(g, x, y, 5.4, 1.9, '#b8783e', '#6e421e')
      oval(g, x, y - 0.4, 2, 0.6, '#7c4c24')
      line(g, [x - 4, y - 0.8, x - 2, y - 1.5], 0.6, '#e2ac68')
      for (const d of [-3.4, -1, 2.4, 4]) oval(g, x + d, y - 0.7 + Math.abs(d) * 0.14, 0.3, 0.22, '#f6e8c4')
    }
  },
  // samovar
  (g) => {
    box(g, 3.6, -2, 8.8, 1.8, 0.7, '#8e6828', '#5a3e14')
    g.beginPath()
    g.moveTo(5, -2)
    g.quadraticCurveTo(2.4, -8.6, 4.8, -13)
    g.lineTo(11.2, -13)
    g.quadraticCurveTo(13.6, -8.6, 11, -2)
    g.closePath()
    g.fillStyle = '#cba352'
    g.fill()
    g.strokeStyle = '#6e4e18'
    g.lineWidth = 0.6
    g.stroke()
    line(g, [5.4, -11.6, 4.8, -8, 5.8, -3.6], 1.1, '#f4dc98')
    line(g, [10.8, -11.4, 11.4, -8, 10.6, -3.4], 0.9, 'rgba(110,74,24,0.4)')
    box(g, 5.8, -15, 4.4, 2.2, 0.8, '#ab7e34', '#6e4e18')
    oval(g, 8, -15.9, 2, 1.2, '#f2f0ea', '#8e8676')
    line(g, [11.8, -5.4, 14.2, -5.4, 14.2, -4], 0.9, '#8e6828')
  },
  // tulip tea glasses on saucers
  (g) => {
    for (const x of [3, 8, 13]) {
      oval(g, x, -0.8, 2.2, 0.65, '#f4f2ee', '#9aa0aa')
      g.beginPath()
      g.moveTo(x - 1.6, -6.6)
      g.quadraticCurveTo(x - 0.5, -4, x - 1.4, -1.2)
      g.lineTo(x + 1.4, -1.2)
      g.quadraticCurveTo(x + 0.5, -4, x + 1.6, -6.6)
      g.closePath()
      g.fillStyle = '#c8542a'
      g.fill()
      g.strokeStyle = 'rgba(120,52,30,0.7)'
      g.lineWidth = 0.4
      g.stroke()
      oval(g, x, -6.6, 1.6, 0.4, '#f6e8cc')
      line(g, [x - 0.9, -5.6, x - 0.6, -4.4], 0.4, 'rgba(255,240,215,0.8)')
    }
  },
  // rolled kaymak and honeycomb
  (g) => {
    plate(g, 8, 7.4)
    for (const y of [-2.5, -4.6]) {
      box(g, 1.8 + (y < -3 ? 0.9 : 0), y - 1.2, 7, 2.4, 1.2, '#fff9ec', '#c8b898')
      oval(g, 8 + (y < -3 ? 0.9 : 0), y, 0.7, 0.9, '#efe2c8')
    }
    box(g, 10.2, -5.8, 4.4, 4.6, 0.9, '#e8a840', '#94601a')
    for (const [x, y] of [[11.5, -4.6], [13.3, -4.6], [12.4, -3.2]]) oval(g, x, y, 0.6, 0.6, '#fbd77e')
    line(g, [11, -1.2, 11.4, -0.5, 13.6, -0.6], 0.8, '#f0b850')
  },
  // wheel of cheese with a slice taken out
  (g) => {
    plate(g, 8, 7)
    box(g, 2, -6.4, 12, 5.4, 1, '#ecc968', '#9a7628')
    oval(g, 8, -6.4, 6, 1.7, '#f8e29a', '#9a7628')
    g.beginPath()
    g.moveTo(8, -6.4)
    g.lineTo(13.6, -5.8)
    g.lineTo(10.6, -4.9)
    g.lineTo(10.6, -1.2)
    g.lineTo(8, -3)
    g.closePath()
    g.fillStyle = '#fdf0c0'
    g.fill()
    for (const [x, y, r] of [[4.2, -3.6, 0.7], [6.2, -2.4, 0.5], [9.4, -3.8, 0.45]]) oval(g, x, y, r, r * 0.8, '#cfa448')
  },
  // olives, tomatoes and cucumber
  (g) => {
    for (const [x, y] of [[3, -4.6], [4.8, -5], [6.4, -4.5]]) oval(g, x, y, 1, 0.8, '#38303e')
    oval(g, 5.6, -4.1, 0.9, 0.7, '#66783a')
    g.beginPath()
    g.arc(4.7, -4, 3.7, 0, Math.PI)
    g.closePath()
    g.fillStyle = '#faf8f4'
    g.fill()
    g.strokeStyle = '#a4a0a0'
    g.lineWidth = 0.5
    g.stroke()
    line(g, [2, -2.6, 7.4, -2.6], 0.5, '#5a90a8')
    oval(g, 10.6, -2.1, 1.9, 1.9, '#d84634', '#8a2620')
    oval(g, 10, -2.8, 0.5, 0.4, '#f6a890')
    line(g, [10, -3.9, 11.2, -4.1], 0.5, '#4a8a34')
    for (const x of [13, 14.6]) oval(g, x, -1.7, 1.2, 1.5, '#d4ecb8', '#5e9a44')
  },
  // cocoa milk cartons, no brand
  (g) => {
    for (const x of [1.2, 6, 10.8]) {
      line(g, [x + 2.8, -8.6, x + 3.6, -11.8], 0.6, '#f6f2ec')
      box(g, x, -8.8, 4, 8.6, 0.6, '#85532f', '#4e2c16')
      line(g, [x + 0.7, -8, x + 0.7, -1], 0.6, '#b98558')
      box(g, x + 0.4, -6, 3.3, 2.6, 0.5, '#f0c85e')
      oval(g, x + 2, -4.7, 0.8, 0.8, '#fff4dc')
    }
  },
  // baby biscuits, no brand
  (g) => {
    box(g, 1, -8, 7.6, 7.8, 0.9, '#f0d25c', '#97761e')
    box(g, 2.2, -6.2, 5.2, 2.7, 0.8, '#e6835a')
    oval(g, 4.8, -4.9, 1.4, 0.8, '#fdf0d0')
    line(g, [1.8, -7.3, 7.6, -7.3], 0.5, '#fdeeb0')
    oval(g, 12.4, -0.8, 3.4, 0.8, '#f4f2ee', '#9aa0aa')
    for (const [x, y] of [[11, -2], [13.6, -2], [12.4, -3.4]]) box(g, x - 1.5, y - 0.7, 3, 1.5, 0.6, '#e4b872', '#9c6e34')
  },
  // jug of orange juice and a glass
  (g) => {
    line(g, [8.8, -8.4, 11, -8, 10.8, -4.4, 8.8, -3.6], 0.9, '#b4d2da')
    box(g, 2, -10.8, 7, 10.6, 1.4, '#e2f0f2', '#8eb0ba')
    box(g, 2.6, -8.8, 5.8, 8, 1.1, '#f0a03c')
    oval(g, 5.5, -8.8, 2.9, 0.6, '#fbc878')
    line(g, [3.5, -7.8, 3.5, -2.4], 0.6, 'rgba(255,246,222,0.8)')
    box(g, 11.8, -5.2, 3.2, 5, 0.6, '#e2f0f2', '#8eb0ba')
    box(g, 12.2, -4.2, 2.4, 3.7, 0.4, '#f0a03c')
  },
  // Turkish delight
  (g) => {
    box(g, 1, -1.5, 14, 1.3, 0.6, '#c49c5e', '#76542a')
    const cube = (x: number, y: number, c: string) => {
      box(g, x, y - 2.8, 3.1, 2.8, 0.7, c, 'rgba(150,96,112,0.65)')
      line(g, [x + 0.7, y - 2.2, x + 2.1, y - 2.2], 0.5, 'rgba(255,255,255,0.8)')
    }
    for (const [x, c] of [[2, '#eeb0c2'], [6, '#faf4ee'], [10, '#d8e0a8']] as const) cube(x, -1.5, c)
    cube(4, -4.2, '#faf4ee')
    cube(8, -4.2, '#eeb0c2')
  },
  // stack of plates, fork and knife
  (g) => {
    for (let r = 0; r < 5; r++) oval(g, 6.4, -1 - r * 1.7, 5, 1, r % 2 ? '#e8ecef' : '#faf9f6', '#a4aab4')
    oval(g, 6.4, -8, 3, 0.5, '#dfe5ea')
    line(g, [13, -0.6, 13, -8.6], 0.7, '#9ea6b0')
    line(g, [12.2, -8.8, 12.2, -6.6, 13.8, -6.6, 13.8, -8.8], 0.4, '#9ea6b0')
    line(g, [15.2, -0.6, 15.2, -8.4], 0.9, '#b8c0ca')
  },
  // eggs with sausage in a pan
  (g) => {
    pan(g, '#fff6e6', '#a89a88')
    for (const x of [5, 9]) oval(g, x, -4.3, 1.2, 0.6, '#f2ac2a')
    for (const [x, y] of [[3, -3.9], [7, -3.6], [11, -4.1]]) oval(g, x, y, 0.8, 0.45, '#b4442f')
  },
]
/** along the wall every slot is a different dish; the chafing dish comes back halfway */
const BUFFET = [0, 1, 2, 3, 4, 5, 6, 0, 8, 9, 7, 10, 11, 12]
const SAMOVAR = 3
/** what stands on the walkable tables, by column */
const TABLE = [13, 5, 2, 4, 1, 6, 8, 9, 7]

const dish = (b: Ctx, i: number, x: number, y: number) =>
  still(b, `d${i}`, x - 1, y - 18, 18, 19, (g) => {
    g.translate(1, 18)
    DISHES[i](g)
  })

/** glazed dado: 4x4 tiles in slightly different turquoise, a soft four-petal flower on each, thin grout */
function tiles(g: Ctx) {
  const tone = ['#3a8f98', '#378a94', '#3f949c', '#3b8d95']
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const x = i * T
      const y = j * T
      g.fillStyle = '#2c747e'
      g.fillRect(x, y, T, T)
      box(g, x + 0.3, y + 0.3, 15.4, 15.4, 1, tone[(i * 3 + j * 2 + i * j) % 4])
      line(g, [x + 1.4, y + 1.1, x + 14, y + 1.1], 0.5, 'rgba(236,252,250,0.26)')
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2
        g.beginPath()
        g.ellipse(x + 8 + Math.cos(a) * 2.5, y + 8 + Math.sin(a) * 2.5, 2.1, 1.1, a, 0, TAU)
        g.fillStyle = 'rgba(232,244,238,0.5)'
        g.fill()
      }
      oval(g, x + 8, y + 8, 0.9, 0.9, 'rgba(226,150,96,0.65)')
      // quarter rosettes meet at the corners
      for (const [cx, cy] of [[0, 0], [T, 0], [0, T], [T, T]]) {
        g.beginPath()
        g.moveTo(x + cx, y + cy)
        g.arc(x + cx, y + cy, 2.6, Math.atan2(8 - cy, 8 - cx) - Math.PI / 4, Math.atan2(8 - cy, 8 - cx) + Math.PI / 4)
        g.closePath()
        g.fillStyle = 'rgba(28,84,104,0.45)'
        g.fill()
      }
    }
}

export class SpaRoom {
  private world: World | null = null
  /** first open row under the ceiling per column; -1: open sky */
  private top = new Int16Array(0)
  /** buffet halls: ceilinged columns above hot trays (spikes), at least six wide */
  private halls: [number, number][] = []

  /** is this column inside the building */
  inside(w: World, tx: number) {
    this.measure(w)
    return this.top[tx] >= 0
  }

  private measure(w: World) {
    if (this.world === w) return
    this.world = w
    const top = (this.top = new Int16Array(w.cols).fill(-1))
    this.halls = []
    let start = -1
    for (let tx = 0; tx <= w.cols; tx++) {
      let hot = false
      if (tx < w.cols && w.isSolid(tx, 0)) {
        let r = 1
        while (r < w.rows && w.isSolid(tx, r)) r++
        if (r < w.rows - 4) top[tx] = r
        if (top[tx] >= 0) for (let ty = r; ty < w.rows && !hot; ty++) hot = w.raw(tx, ty) === SPIKE_UP
      }
      if (hot && start < 0) start = tx
      if (!hot && start >= 0) {
        if (tx - start >= 6) this.halls.push([start, tx - 1])
        start = -1
      }
    }
  }

  /** `font`: the game's title typeface, for the buffet sign */
  draw(b: Ctx, w: World, cx: number, viewW: number, font: string) {
    this.measure(w)
    const top = this.top
    const x0 = Math.max(0, Math.floor(cx / T) - 1)
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + viewW) / T) + 1)
    const wy = dado(w)
    const bottom = w.rows * T
    // plaster to the very bottom of the map: ground, benches and water are drawn in front
    for (let tx = x0; tx <= x1; tx++) {
      if (top[tx] < 0) continue
      b.fillStyle = '#eadcc0'
      b.fillRect(tx * T, top[tx] * T, T, bottom - top[tx] * T)
    }
    // brush marks after the whole wall, or the next column would cut them
    for (let tx = Math.max(1, x0 - 1); tx <= x1; tx++) {
      if (top[tx - 1] < 0 || top[tx] < 0 || top[tx + 1] < 0) continue
      if (tx % 4 === 1) oval(b, tx * T + 6, top[tx] * T + 22 + ((tx * 7) % 5) * 9, 15, 5, 'rgba(255,248,226,0.3)')
      if (tx % 5 === 2) oval(b, tx * T + 9, top[tx] * T + 38 + ((tx * 5) % 4) * 8, 12, 4, 'rgba(176,140,96,0.09)')
    }
    for (let tx = x0; tx <= x1; tx++) {
      if (top[tx] < 0) continue
      const y0 = top[tx] * T
      const y = Math.max(y0 + 4, wy)
      for (let yy = y; yy < bottom; yy += T) this.tile(b, tx, yy, Math.min(T, bottom - yy))
      still(b, 'rail', tx * T, y - 1.5, T, 5, (g) => {
        g.fillStyle = 'rgba(30,60,70,0.22)'
        g.fillRect(0, 3.4, T, 1.6)
        g.fillStyle = '#a07a44'
        g.fillRect(0, 0, T, 3.4)
        g.fillStyle = '#dcb878'
        g.fillRect(0, 0.3, T, 1.3)
      })
      still(b, 'cornice', tx * T, y0, T, 8, (g) => {
        g.fillStyle = 'rgba(120,88,60,0.16)'
        g.fillRect(0, 5, T, 3)
        g.fillStyle = '#8a6a48'
        g.fillRect(0, 0, T, 3.4)
        g.fillStyle = '#cda668'
        g.fillRect(0, 3.4, T, 1.2)
      })
    }
    for (const [a, z] of this.halls) if (z >= x0 - 2 && a <= x1 + 2) this.buffet(b, w, a, z, Math.max(a, x0 - 1), Math.min(z, x1 + 1), font)
    const hall = (tx: number) => this.halls.some(([a, z]) => tx >= a && tx <= z)
    for (let tx = x0; tx <= x1; tx++) {
      if (top[tx] < 0) continue
      const y0 = top[tx] * T
      if (tx % 7 === 1)
        still(b, 'lamp', tx * T - 5, y0 + 3, 26, 22, (g) => {
          oval(g, 13, 14, 12.4, 7.4, 'rgba(255,232,170,0.13)')
          oval(g, 13, 13.4, 8, 4.8, 'rgba(255,232,170,0.18)')
          line(g, [13, 0, 13, 7], 0.8, '#5a4a3a')
          g.beginPath()
          g.moveTo(8.4, 11.6)
          g.quadraticCurveTo(9.4, 6.6, 13, 6.6)
          g.quadraticCurveTo(16.6, 6.6, 17.6, 11.6)
          g.closePath()
          g.fillStyle = '#dda548'
          g.fill()
          g.strokeStyle = '#7e5618'
          g.lineWidth = 0.6
          g.stroke()
          line(g, [10.2, 10.2, 11.2, 8], 0.8, '#f8dc98')
          oval(g, 13, 11.8, 3.4, 1.2, '#fff0c0')
        })
      const tall = Math.min(wy - (y0 + T + 2) - T, 3 * T)
      if (tx % 9 === 3 && top[tx + 1] >= 0 && !hall(tx) && !hall(tx + 1) && tall >= T * 2) this.window(b, tx * T + 4, y0 + T, tall + 4, w.clock * 5 + tx * 13)
      this.tables(b, w, tx)
      this.pool(b, w, tx)
    }
  }

  private tile(b: Ctx, tx: number, y: number, h: number) {
    let cv = cache.get('tiles')
    if (!cv) {
      cv = document.createElement('canvas')
      cv.width = cv.height = 4 * T * K
      const g = cv.getContext('2d')!
      g.scale(K, K)
      g.lineCap = 'round'
      tiles(g)
      cache.set('tiles', cv)
    }
    const row = Math.floor(y / T) & 3
    b.drawImage(cv, (tx & 3) * T * K, row * T * K, T * K, h * K, tx * T, y, T, h)
  }

  /** arched window: pale morning outside, a cloud of steam drifting by */
  private window(b: Ctx, x: number, y: number, h: number, drift: number) {
    const W = 24
    const arch = (g: Ctx, i: number) => {
      g.beginPath()
      g.moveTo(i, h - i)
      g.lineTo(i, 11)
      g.quadraticCurveTo(i + 0.4, i, W / 2, i)
      g.quadraticCurveTo(W - i - 0.4, i, W - i, 11)
      g.lineTo(W - i, h - i)
      g.closePath()
    }
    still(b, `glass${h}`, x, y, W, h, (g) => {
      arch(g, 0.4)
      g.fillStyle = '#8a6a48'
      g.fill()
      g.strokeStyle = '#5a4028'
      g.lineWidth = 0.6
      g.stroke()
      arch(g, 2.4)
      g.fillStyle = '#bcdde8'
      g.fill()
      g.save()
      g.clip()
      oval(g, 5, h - 3, 12, 8, '#a4c8bc')
      oval(g, 20, h - 2, 10, 7, '#94bcae')
      g.fillStyle = 'rgba(255,252,236,0.35)'
      g.fillRect(3, 0, 5, h)
      g.restore()
    })
    const u = drift % (W + 14)
    b.save()
    b.beginPath()
    b.rect(x + 2.4, y + 12, W - 4.8, h - 15)
    b.clip()
    oval(b, x - 5 + u, y + h - 13, 5, 2.4, 'rgba(255,255,255,0.7)')
    oval(b, x - 1 + u, y + h - 15, 3.6, 2.2, 'rgba(255,255,255,0.6)')
    b.restore()
    still(b, `bars${h}`, x, y, W, h, (g) => {
      line(g, [W / 2, 2.4, W / 2, h - 2.4], 1.2, '#8a6a48')
      line(g, [2.4, h * 0.52, W - 2.4, h * 0.52], 1.2, '#8a6a48')
    })
  }

  /** one-way boards are set tables, except the grille over the pool */
  private tables(b: Ctx, w: World, tx: number) {
    for (let ty = this.top[tx]; ty < w.rows; ty++) {
      if (w.raw(tx, ty) !== ONEWAY || w.isSolid(tx, ty - 1) || w.tile(tx, ty + 1) === SWIM) continue
      const i = TABLE[tx % 9]
      still(b, `t${i}`, tx * T, ty * T - 14, T, 14, (g) => {
        box(g, 0.6, 12.2, T - 1.2, 1.7, 0.7, '#cfd4db', '#868e9a')
        g.translate(2, 12.4)
        g.scale(0.76, 0.76)
        DISHES[i](g)
      })
    }
  }

  /** striped towels on the wall and steam over the hot pool */
  private pool(b: Ctx, w: World, tx: number) {
    for (let ty = this.top[tx]; ty < w.rows; ty++) {
      if (w.tile(tx, ty) !== SWIM || w.tile(tx, ty - 1) === SWIM) continue
      if (tx % 4 === 0) {
        const n = Math.floor(tx / 4) % 3
        still(b, `towel${n}`, tx * T + 3, dado(w) - 12, 10, 14, (g) => {
          line(g, [1, 1.4, 9, 1.4], 1.1, '#8a6a48')
          box(g, 2, 1.2, 6, 11, 1, '#fff9f0', '#b4a08e')
          const col = ['#e88ca6', '#7abcca', '#ecc05a'][n]
          g.fillStyle = col
          g.fillRect(2.3, 4, 5.4, 2)
          g.fillRect(2.3, 9.4, 5.4, 1)
          line(g, [6.6, 2.4, 6.6, 11], 0.6, 'rgba(120,90,80,0.18)')
        })
      }
      for (let k = 0; k < 2; k++) {
        const m = (w.clock * 0.35 + tx * 0.37 + k * 0.5) % 1
        oval(b, tx * T + 4 + k * 7 + Math.sin(w.clock * 1.4 + tx + k) * 2, ty * T - 2 - m * 16, 2.6 + m * 2.6, 1.6 + m * 1.4, `rgba(255,255,255,${(0.34 * (1 - m)).toFixed(3)})`)
      }
      return
    }
  }

  /** the long marble counter with every breakfast dish, and its hanging sign */
  private buffet(b: Ctx, w: World, a: number, z: number, from: number, to: number, font: string) {
    const cy = dado(w)
    for (let tx = from; tx <= to; tx++) {
      const x = tx * T
      const k = tx - a
      still(b, `counter${k % 4}`, x, cy - 3, T, 18, (g) => {
        // the front is faint: this is backdrop, nobody stands on it
        g.fillStyle = 'rgba(170,130,92,0.72)'
        g.fillRect(0, 3, T, 13)
        g.fillStyle = 'rgba(70,40,30,0.2)'
        g.fillRect(0, 3, T, 2)
        g.fillStyle = 'rgba(40,30,40,0.14)'
        g.fillRect(0, 16, T, 2)
        box(g, 1.4, 6.2, 13.2, 7.6, 1.2, 'rgba(146,106,72,0.6)', 'rgba(104,72,46,0.5)')
        line(g, [2.6, 7.2, 13, 7.2], 0.5, 'rgba(240,206,156,0.45)')
        g.fillStyle = '#efeae2'
        g.fillRect(0, 0, T, 3.2)
        g.fillStyle = '#ffffff'
        g.fillRect(0, 0, T, 0.9)
        g.fillStyle = '#c9c0b6'
        g.fillRect(0, 2.7, T, 0.6)
        line(g, [2 + (k % 4) * 2.4, 1.3, 5 + (k % 4) * 2, 2.3], 0.4, 'rgba(150,140,140,0.5)')
      })
      if (tx === a || tx === z) continue
      const i = BUFFET[(k - 1) % BUFFET.length]
      dish(b, i, x, cy - 3)
      if (i !== SAMOVAR) continue
      for (let s = 0; s < 2; s++) {
        const m = (w.clock * 0.5 + s * 0.5) % 1
        oval(b, x + 8 + Math.sin(w.clock * 1.6 + s * 2) * 1.2, cy - 21 - m * 10, 1.4 + m * 2, 1.1 + m * 1.2, `rgba(255,255,255,${(0.5 * (1 - m)).toFixed(3)})`)
      }
    }
    const mid = Math.floor((a + z) / 2)
    if (mid < from - 3 || mid > to + 3 || this.top[mid] < 0) return
    const text = 'AÇIK BÜFE'
    b.font = `700 7px ${font}`
    const bw = b.measureText(text).width + 11
    const bx = mid * T + T / 2 - bw / 2
    const ceiling = this.top[mid] * T + 4
    // a little above the counter, so the phone HUD never covers it
    const by = Math.max(ceiling + 18, cy - 46)
    b.lineCap = 'round'
    for (const x of [bx + 5, bx + bw - 5]) line(b, [x, ceiling, x, by], 0.8, '#6e5640')
    box(b, bx - 1, by - 1, bw + 2, 13, 2.8, '#5a3a20')
    box(b, bx, by, bw, 11, 2, '#2f5a4a')
    line(b, [bx + 2.4, by + 1.1, bx + bw - 2.4, by + 1.1], 0.7, '#5a8a76')
    b.textAlign = 'center'
    b.textBaseline = 'middle'
    b.fillStyle = '#f8e8b8'
    b.fillText(text, bx + bw / 2, by + 6)
  }
}
