/**
 * Vector street scenery for the newer world cities: the first townsperson's stall (`s`), the lamp (`l`), the tree or indoor stand-in (`t`)
 * and the landmark object (`z`), chosen by road part so every part carries its own things.
 *
 * Each painter draws once into a cached canvas (`render.ts` sceneProp) in world pixels: (0, 0) is the middle of the ground tile's top edge,
 * y goes up to -SCENE_UP, x stays within +-SCENE_W / 2. No clock and no randomness here: the picture never changes. Light from the upper left,
 * thin outline in the fill's own dark tone. A lamp's flame sits at y = -35: the renderer puts the glow there.
 *
 * New city: add one entry to `SCENES`; parts without their own object fall back to `z[0]` / `t[0]`. The square road uses the last entry of `z` and `t`.
 */
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D
type Paint = (c: Ctx) => void

export const SCENE_W = 112
export const SCENE_UP = 84
export const SCENE_DOWN = 4

interface CityScenes {
  s: Paint
  l: Paint
  /** by road part (0 = the first); the item after the last part is the square road */
  t: readonly (Paint | undefined)[]
  z: readonly (Paint | undefined)[]
}

const mixHex = (hex: string, to: readonly [number, number, number], k: number) => {
  const n = parseInt(hex.slice(1), 16)
  const f = (v: number, i: number) => Math.round(v + (to[i] - v) * k)
  return `rgb(${f(n >> 16, 0)},${f((n >> 8) & 255, 1)},${f(n & 255, 2)})`
}
const deep = (hex: string) => mixHex(hex, [38, 20, 44], 0.62)
const cool = (hex: string) => mixHex(hex, [44, 30, 70], 0.26)
const warm = (hex: string) => mixHex(hex, [255, 244, 214], 0.42)

/** closed polygon: fill plus thin own-dark outline */
function poly(c: Ctx, p: readonly number[], fill: string, w = 0.7) {
  c.beginPath()
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  c.closePath()
  if (w) {
    c.strokeStyle = deep(fill)
    c.lineWidth = w * 2
    c.stroke()
  }
  c.fillStyle = fill
  c.fill()
}

/** box with a lit left edge and top, a cool right side */
function box(c: Ctx, x: number, y: number, w: number, h: number, fill: string, ink = 0.7) {
  poly(c, [x, y, x + w, y, x + w, y + h, x, y + h], fill, ink)
  c.fillStyle = cool(fill)
  c.fillRect(x + w * 0.72, y, w * 0.28, h)
  c.fillStyle = warm(fill)
  c.fillRect(x, y, Math.min(1, w * 0.2), h)
  if (h > 2.4) c.fillRect(x, y, w, 0.6)
}

/** ellipse with the same three-step volume */
function orb(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, ink = 0.7) {
  const e = (dx: number, dy: number, k: number, col: string) => {
    c.beginPath()
    c.ellipse(x + dx, y + dy, rx * k, ry * k, 0, 0, Math.PI * 2)
    c.fillStyle = col
    c.fill()
  }
  if (ink) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    c.strokeStyle = deep(fill)
    c.lineWidth = ink * 2
    c.stroke()
  }
  e(0, 0, 1, cool(fill))
  e(-rx * 0.1, -ry * 0.12, 0.86, fill)
  if (rx > 1.6) e(-rx * 0.36, -ry * 0.42, 0.34, warm(fill))
}

function flat(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}

function dot(c: Ctx, x: number, y: number, r: number, col: string) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = col
  c.fill()
}

/** polyline with its own-dark edge (posts, cables, stems) */
function rod(c: Ctx, p: readonly number[], w: number, col: string, ink = true) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (const [lw, s] of ink ? [[w + 1.2, deep(col)], [w, col]] as const : [[w, col]] as const) {
    c.beginPath()
    c.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.lineWidth = lw
    c.strokeStyle = s
    c.stroke()
  }
}

/** half-round top standing on y */
function arch(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, ink = 0.7) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, Math.PI, Math.PI * 2)
  c.closePath()
  if (ink) {
    c.strokeStyle = deep(fill)
    c.lineWidth = ink * 2
    c.stroke()
  }
  c.fillStyle = fill
  c.fill()
}

/** striped awning with a scalloped hem, left x to right x, top y */
function awning(c: Ctx, x: number, y: number, w: number, h: number, a: string, b: string, n = 6) {
  poly(c, [x + 2, y, x + w - 2, y, x + w, y + h, x, y + h], a)
  const s = w / n
  for (let i = 0; i < n; i++) {
    const col = i % 2 ? b : a
    if (i % 2) poly(c, [x + 2 + ((w - 4) * i) / n, y, x + 2 + ((w - 4) * (i + 1)) / n, y, x + s * (i + 1), y + h, x + s * i, y + h], col, 0)
    c.beginPath()
    c.arc(x + s * (i + 0.5), y + h, s / 2, 0, Math.PI)
    c.fillStyle = col
    c.fill()
  }
  flat(c, x + 2, y, w - 4, 0.8, 'rgba(255,255,240,0.5)')
}

function wheel(c: Ctx, x: number, r: number, col: string) {
  orb(c, x, -r, r, r, col)
  dot(c, x, -r, r * 0.68, deep(col))
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 4 + 0.3
    rod(c, [x - Math.cos(a) * r * 0.7, -r - Math.sin(a) * r * 0.7, x + Math.cos(a) * r * 0.7, -r + Math.sin(a) * r * 0.7], 0.6, col, false)
  }
  dot(c, x, -r, r * 0.24, warm(col))
}

function flowers(c: Ctx, x: number, y: number, w: number, cols: readonly string[], leaf = '#4e8a44') {
  const n = Math.max(3, Math.round(w / 2.2))
  for (let i = 0; i < n; i++) orb(c, x + (w * (i + 0.5)) / n, y + (i % 2) * 0.8, 1.9, 1.5, leaf, i % 2 ? 0 : 0.4)
  for (let i = 0; i < n; i++) {
    dot(c, x + (w * (i + 0.5)) / n, y - 1.6 - (i % 3) * 0.7, 1.15, cols[i % cols.length])
    dot(c, x + (w * (i + 0.5)) / n - 0.3, y - 1.9 - (i % 3) * 0.7, 0.4, 'rgba(255,255,240,0.7)')
  }
}

/** broadleaf crown of overlapping puffs */
function crown(c: Ctx, puffs: readonly (readonly [number, number, number])[], col: string) {
  for (const [x, y, r] of puffs) {
    c.beginPath()
    c.arc(x, y, r + 0.8, 0, Math.PI * 2)
    c.fillStyle = deep(col)
    c.fill()
  }
  for (const [x, y, r] of puffs) dot(c, x, y, r, cool(col))
  for (const [x, y, r] of puffs) dot(c, x - r * 0.14, y - r * 0.18, r * 0.84, col)
  for (const [x, y, r] of puffs) dot(c, x - r * 0.38, y - r * 0.44, r * 0.32, warm(col))
}

/** four-sided glazed lantern head around the flame at y = -35 */
function lanternHead(c: Ctx, iron: string, glass = '#ffd98a') {
  poly(c, [-3, -39.6, 3, -39.6, 2.2, -31, -2.2, -31], glass)
  flat(c, -1.8, -39, 1.4, 7.4, '#fff4c8')
  rod(c, [-3, -39.6, -2.2, -31], 0.6, iron, false)
  rod(c, [3, -39.6, 2.2, -31], 0.6, iron, false)
  rod(c, [0.4, -39.6, 0.3, -31], 0.45, iron, false)
  poly(c, [-4.2, -39.6, 0, -44, 4.2, -39.6], iron, 0.4)
  dot(c, 0, -45, 1, iron)
  box(c, -2.6, -31.4, 5.2, 1.4, iron, 0.3)
}

function ironPost(c: Ctx, iron: string) {
  box(c, -3, -2.4, 6, 2.4, iron, 0.4)
  box(c, -2, -5, 4, 2.8, iron, 0.3)
  rod(c, [0, -5, 0, -30], 1.5, iron, false)
  flat(c, -0.6, -30, 0.5, 25, 'rgba(255,240,210,0.35)')
  box(c, -1.6, -17, 3.2, 1.4, iron, 0.3)
}

// ---------------------------------------------------------------------------------------------------------------- Brussels

const waffle = (c: Ctx, x: number, y: number, w: number, h: number) => {
  box(c, x, y, w, h, '#dc9a48', 0.5)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) flat(c, x + 0.9 + (i * (w - 1.2)) / 3, y + 0.8 + (j * (h - 1)) / 2, (w - 3) / 3, (h - 2.4) / 2, '#a86226')
}

const bruksel: CityScenes = {
  // waffle cart: cream body on red wheels, gilded trim, hot iron, a tower of waffles, a big waffle on the roof
  s: (c) => {
    wheel(c, -12, 5, '#c23a34')
    wheel(c, 12, 5, '#c23a34')
    box(c, -18, -19, 36, 13, '#f0dfb8')
    box(c, -18, -11, 36, 2, '#d8a83c', 0.3)
    for (const x of [-13, -1, 11]) dot(c, x, -14.8, 1.5, '#c23a34')
    box(c, -20, -21.6, 40, 2.8, '#8a5232')
    for (const x of [-18, 17]) rod(c, [x, -21, x, -38], 1.2, '#d8a83c')
    box(c, -14, -25.4, 11, 4, '#4a4a56')
    poly(c, [-14, -25.4, -12.4, -31, -1.6, -31, -3, -25.4], '#6a6a78')
    waffle(c, -12.6, -30.2, 9, 4)
    for (let i = 0; i < 3; i++) waffle(c, 3, -24.6 - i * 2.8, 9, 3)
    orb(c, 7.4, -33.4, 2.8, 1.8, '#fff8ec', 0.4)
    dot(c, 7.6, -35.4, 1.1, '#e23a38')
    awning(c, -22, -44, 44, 6, '#d6443a', '#fff3da', 8)
    c.save()
    c.translate(0, -50)
    c.rotate(-0.12)
    waffle(c, -7, -5, 14, 9)
    c.restore()
  },
  l: (c) => {
    ironPost(c, '#26343c')
    rod(c, [-3.6, -27, 0, -30, 3.6, -27], 0.8, '#d8a83c', false)
    lanternHead(c, '#26343c')
  },
  t: [
    // clipped lime tree in an iron-bound tub
    (c) => {
      box(c, -6, -8, 12, 8, '#5c6a78')
      box(c, -7, -9, 14, 2, '#7a8896', 0.4)
      rod(c, [0, -8, 0, -22], 1.8, '#6a4a34')
      crown(c, [[-6, -26, 6], [6, -26, 6], [0, -24, 6], [-4, -33, 6], [4, -33, 6], [0, -38, 5]], '#5c9a4e')
    },
    // bay laurel ball in a brass-ringed marble urn (indoors)
    (c) => {
      poly(c, [-5, -9, 5, -9, 3, 0, -3, 0], '#ecd8cc')
      box(c, -6, -11, 12, 2.4, '#d8a83c', 0.4)
      rod(c, [0, -11, 0, -20], 1.4, '#6a4a34')
      crown(c, [[-3.4, -23, 5], [3.4, -23, 5], [0, -28, 5.4]], '#3e7a4a')
    },
    // clipped cone and ball of the garden terrace
    (c) => {
      for (let i = 0; i < 6; i++) crown(c, [[-(6 - i), -5 - i * 5.4, 4.6 - i * 0.55], [6 - i, -5 - i * 5.4, 4.6 - i * 0.55], [0, -5 - i * 5.4, 5 - i * 0.6]], '#4e8e48')
      crown(c, [[16, -6, 6]], '#5ca050')
    },
  ],
  z: [
    // guild banners over a barrel of begonias
    (c) => {
      for (const [x, col, em] of [[-13, '#2f5c9a', '#f0c24a'], [13, '#b8342e', '#fff0cc']] as const) {
        rod(c, [x, 0, x, -46], 1.3, '#7a5a3a')
        dot(c, x, -47.4, 1.8, '#e6b23c')
        rod(c, [x - 7, -43, x + 7, -43], 0.9, '#7a5a3a')
        poly(c, [x - 6.4, -42.6, x + 6.4, -42.6, x + 6.4, -22, x, -17, x - 6.4, -22], col)
        flat(c, x - 6.4, -40.6, 12.8, 1.2, em)
        orb(c, x, -32, 3.4, 3.4, em, 0.4)
        poly(c, [x - 1.6, -32, x, -34.4, x + 1.6, -32, x, -29.6], col, 0)
      }
      poly(c, [-7, -10, 7, -10, 5.6, 0, -5.6, 0], '#8a5a3a')
      flat(c, -6.6, -7.4, 13.2, 1.1, '#3e3440')
      flat(c, -6, -2.8, 12, 1.1, '#3e3440')
      flowers(c, -8.4, -11, 16.8, ['#e2513e', '#f4b43c', '#f07a92', '#fff0e2'])
    },
    // chocolate shop window between marble pilasters under a round lamp
    (c) => {
      box(c, -27, -50, 54, 50, '#5a3426')
      box(c, -22, -40, 44, 30, '#f8dca0', 0.5)
      flat(c, -22, -40, 44, 4, '#d8a86a')
      flat(c, -22, -26, 44, 1.4, '#7a4a32')
      for (const [x, y, w, h, col, rib] of [[-20, -17, 9, 7, '#7a2c3a', '#f0c24a'], [-9, -15, 7, 5, '#4a2a1e', '#f0c24a'], [0, -19, 8, 9, '#2e5a62', '#fff0cc'], [10, -16, 10, 6, '#7a4a2a', '#e25a5a']] as const) {
        box(c, x, y, w, h, col, 0.4)
        flat(c, x + w / 2 - 0.6, y, 1.2, h, rib)
        dot(c, x + w / 2, y - 0.4, 1.2, rib)
      }
      for (let i = 0; i < 7; i++) orb(c, -18 + i * 6, -28, 2.2, 1.7, i % 2 ? '#5a2e1c' : '#8a4e2c', 0.4)
      rod(c, [0, -40, 0, -10], 0.8, '#5a3426', false)
      box(c, -29, -10, 58, 10, '#6e4230')
      for (const x of [-23, -7, 9]) box(c, x, -8, 13, 6, '#8a5a40', 0.3)
      for (const s of [-1, 1]) {
        box(c, s * 30 - 4, -56, 8, 56, '#eccabc')
        box(c, s * 30 - 5.4, -60, 10.8, 5, '#f8e2d4', 0.5)
      }
      poly(c, [-35, -60, -28, -68, 28, -68, 35, -60], '#eccabc')
      orb(c, 0, -64, 5, 5, '#fff0b8')
      flat(c, -0.6, -73, 1.2, 5, '#4a3a34')
    },
    // tiered garden fountain in a tulip bed
    (c) => {
      for (let i = 0; i < 12; i++) {
        const x = -30 + i * 5.4
        rod(c, [x, 0, x, -6 - (i % 3)], 0.8, '#4e8a44', false)
        const col = ['#e2443a', '#f6c23e', '#f28aa0', '#fff2dc'][i % 4]
        poly(c, [x - 1.8, -9.4 - (i % 3), x - 0.8, -8.2 - (i % 3), x, -10 - (i % 3), x + 0.8, -8.2 - (i % 3), x + 1.8, -9.4 - (i % 3), x + 1.2, -5.6 - (i % 3), x - 1.2, -5.6 - (i % 3)], col, 0.4)
      }
      poly(c, [-20, -10, 20, -10, 16, 0, -16, 0], '#c2bca8')
      box(c, -22, -12, 44, 3, '#dcd6c0')
      flat(c, -20, -12, 40, 1.2, '#9ad4e2')
      box(c, -3, -28, 6, 16, '#cfc8b2')
      poly(c, [-11, -29, 11, -29, 5, -24, -5, -24], '#dcd6c0')
      box(c, -1.6, -36, 3.2, 7, '#cfc8b2', 0.4)
      orb(c, 0, -38, 3, 3, '#8ab0a0')
      for (const s of [-1, 1]) for (const [a, h] of [[10, -29], [18, -12]] as const) rod(c, [s * 1.4, h - 8, s * a * 0.6, h - 10, s * a, h], 1, 'rgba(206,240,248,0.85)', false)
    },
    // a mural painter's scaffold: a half-finished panel, blank balloon, paint pots, a ladder
    (c) => {
      box(c, -24, -56, 48, 42, '#2c3a72')
      flat(c, -22, -54, 21, 38, '#f6cc62')
      flat(c, 1, -54, 21, 18, '#8ed2d6')
      flat(c, 1, -34, 21, 18, '#f4ecd8')
      for (let k = 0; k < 6; k++) rod(c, [-20, -50 + k * 5, -12 + (k % 2) * 4, -51 + k * 5], 0.8, '#fff4cc', false)
      poly(c, [-17, -16, -17, -27, -12, -33, -5, -33, -3, -26, -3, -16], '#b84a5c', 0.5)
      dot(c, -9.4, -36, 4.2, '#b84a5c')
      dot(c, -7.8, -36.6, 1, '#fff4e0')
      orb(c, 12, -46, 7, 4.6, '#fffaf0', 0.5)
      poly(c, [8, -43, 5, -38, 11, -42], '#fffaf0', 0)
      rod(c, [4, -20, 9, -29, 14, -24, 20, -31], 0.7, '#8a94b8', false)
      for (const x of [-27, 27]) rod(c, [x, 0, x, -60], 1.4, '#9a7a52')
      box(c, -30, -14, 60, 2.6, '#a8804e')
      for (const [x, col] of [[-16, '#e2513e'], [-9, '#3a78c0'], [16, '#f4b43c']] as const) {
        box(c, x, -19, 5, 5, '#c8ccd4', 0.4)
        flat(c, x, -19.6, 5, 1.6, col)
      }
      rod(c, [20, 0, 24, -22], 1, '#c89a60')
      rod(c, [27, 0, 31, -22], 1, '#c89a60')
      for (let k = 1; k < 5; k++) rod(c, [20 + k * 0.8, -k * 4.4, 27 + k * 0.8, -k * 4.4], 0.8, '#c89a60', false)
    },
    // flea-market corner: gramophone on a chest, tall clock, stacked frames, a rug
    (c) => {
      poly(c, [-30, 0, 30, 0, 27, -2.4, -27, -2.4], '#a83e3a')
      for (let x = -24; x < 26; x += 6) dot(c, x, -1.2, 0.9, '#f0c868')
      box(c, -26, -38, 11, 36, '#7a4a2e')
      arch(c, -20.5, -38, 6, 6, '#8a5838')
      orb(c, -20.5, -33, 3.8, 3.8, '#fff2d2', 0.5)
      rod(c, [-20.5, -33, -20.5, -35.6], 0.6, '#3a2a2a', false)
      rod(c, [-20.5, -33, -18.8, -32], 0.6, '#3a2a2a', false)
      flat(c, -23, -26, 5, 17, '#3a2420')
      rod(c, [-20.5, -26, -20.5, -14], 0.5, '#e6b23c', false)
      orb(c, -20.5, -13, 1.7, 1.7, '#e6b23c', 0.3)
      box(c, -10, -15, 24, 13, '#94603a')
      arch(c, 2, -15, 12, 4, '#a87044')
      for (const x of [-6, 9]) flat(c, x, -18, 1.8, 16, '#4a3a3e')
      dot(c, 2, -10, 1.7, '#e6b23c')
      box(c, -4, -23, 12, 5, '#6a3c26')
      poly(c, [4, -24, 6, -33, 17, -43, 21, -34, 18, -26, 8, -30, 6, -24], '#e0a838')
      orb(c, 17.4, -34.6, 5, 8.6, '#f0c050')
      orb(c, 18.4, -34.4, 2.8, 5.6, '#a86a20', 0.3)
      for (const [x, y, w, h, col] of [[18, -20, 14, 18, '#c89a40'], [22, -15, 13, 13, '#7a5a3a']] as const) {
        box(c, x, y, w, h, col, 0.5)
        flat(c, x + 2, y + 2, w - 4, h - 4, '#6a98a4')
        poly(c, [x + 2, y + h - 2, x + w * 0.4, y + h * 0.45, x + w * 0.7, y + h - 2], '#4e7a52', 0)
      }
    },
    // model of the nine spheres on a steel plinth with a small rail
    (c) => {
      const P: readonly (readonly [number, number, number])[] = [[0, -14, 5], [-16, -24, 4.6], [16, -24, 4.6], [-5, -31, 4.2], [0, -36, 5.8], [6, -42, 4.2], [-16, -48, 4.8], [16, -48, 4.8], [0, -58, 5.2]]
      box(c, -13, -7, 26, 7, '#8494a6')
      box(c, -15, -9, 30, 2.4, '#b0bece', 0.5)
      for (const [a, b] of [[0, 1], [0, 2], [1, 6], [2, 7], [6, 8], [7, 8], [0, 4], [4, 8], [1, 4], [2, 4], [6, 4], [7, 4], [0, 3], [3, 6], [5, 7], [5, 8]] as const) rod(c, [P[a][0], P[a][1], P[b][0], P[b][1]], 1.7, '#9eb0c2')
      for (const [x, y, r] of P) {
        orb(c, x, y, r, r, '#b2c6d6')
        dot(c, x - r * 0.4, y - r * 0.46, r * 0.2, '#ffffff')
      }
      for (const x of [-26, 26]) rod(c, [x, 0, x, -11], 1.2, '#7a8898')
      rod(c, [-26, -10, -15, -6], 0.7, '#c23a34', false)
      rod(c, [26, -10, 15, -6], 0.7, '#c23a34', false)
    },
    // royal greenhouse bay: white iron arch and glass, a palm and camellias
    (c) => {
      arch(c, 0, -30, 34, 38, '#cfe6e0', 0.8)
      flat(c, -34, -30, 68, 28, 'rgba(207,230,224,0.92)')
      rod(c, [2, -4, 0, -20, 3, -40], 2.6, '#8a6a48')
      for (const [x, y] of [[-20, -44], [-15, -54], [-2, -60], [14, -57], [23, -46], [20, -36], [-16, -36]] as const) {
        c.beginPath()
        c.moveTo(3, -41)
        c.quadraticCurveTo((x + 3) / 2, y - 5, x, y + 4)
        c.quadraticCurveTo((x + 3) / 2, y + 1.6, 3, -38.6)
        c.fillStyle = x < 0 ? '#5aa05a' : '#3e8450'
        c.fill()
      }
      for (const [x, w] of [[-24, 13], [12, 14]] as const) {
        crown(c, [[x + 2, -9, 4.6], [x + w - 3, -9, 4.6], [x + w / 2, -13, 5]], '#3a7448')
        for (const [dx, dy] of [[1, -11], [5, -15], [9, -11], [6, -8]] as const) orb(c, x + dx, dy, 1.6, 1.4, '#ee6a86', 0.3)
        box(c, x - 1, -5, w + 1, 5, '#c87850', 0.5)
      }
      for (const r of [34, 23, 11.6]) {
        c.beginPath()
        c.ellipse(0, -30, r, 38, 0, Math.PI, Math.PI * 2)
        c.strokeStyle = '#f8fbf4'
        c.lineWidth = r === 34 ? 2 : 1
        c.stroke()
      }
      for (const x of [-34, -23, -11.6, 0, 11.6, 23, 34]) rod(c, [x, Math.abs(x) === 34 ? 0 : -24, x, Math.abs(x) === 34 ? -30 : x === 0 ? -67 : -30], Math.abs(x) === 34 ? 2 : 0.9, '#f8fbf4', Math.abs(x) === 34)
      rod(c, [-34, -30, 34, -30], 1.2, '#f8fbf4', false)
      dot(c, 0, -70, 2, '#e6b23c')
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Quito

const top = (c: Ctx, x: number, y: number, r: number, col: string, band: string) => {
  poly(c, [x - r, y - r * 0.8, x + r, y - r * 0.8, x + r * 0.5, y + r * 0.4, x, y + r * 1.2, x - r * 0.5, y + r * 0.4], col, 0.5)
  flat(c, x - r * 0.8, y - r * 0.35, r * 1.6, r * 0.34, band)
  flat(c, x - r * 0.2, y - r * 1.4, r * 0.4, r * 0.6, deep(col))
}

const cacao = (c: Ctx, x: number, y: number, col: string) => {
  orb(c, x, y, 3.4, 2, col, 0.5)
  rod(c, [x - 2.6, y, x + 2.6, y], 0.35, deep(col), false)
}

const kito: CityScenes = {
  // spinning-top and cacao stall: bright painted tops, cacao pods, burlap sack, a woven red cloth roof
  s: (c) => {
    box(c, -19, -15, 38, 15, '#8a5632')
    for (const x of [-15, -3, 9]) box(c, x, -11, 9, 8, '#a86c40', 0.3)
    poly(c, [-22, -18, 22, -18, 20, -14, -20, -14], '#c23c38')
    for (let x = -18; x < 20; x += 5) poly(c, [x, -16, x + 1.6, -17.4, x + 3.2, -16, x + 1.6, -14.8], '#f4c440', 0)
    top(c, -14, -22.6, 3.4, '#3a78b8', '#f6e6c0')
    top(c, -5.6, -22.6, 3.4, '#e2a02e', '#b8342e')
    top(c, 2, -22, 2.8, '#c8423a', '#f6e6c0')
    cacao(c, 10, -20, '#d8822e')
    cacao(c, 15.6, -20, '#a8482c')
    cacao(c, 12.8, -23, '#e8b03a')
    for (const x of [-20, 20]) rod(c, [x, 0, x, -42], 1.4, '#6a4228')
    awning(c, -25, -47, 50, 6, '#c23c38', '#f4c440', 10)
    for (const [x, y] of [[-12, -34], [0, -32], [12, -34]] as const) {
      rod(c, [x, -40, x, y - 3], 0.4, '#e8d8b0', false)
      top(c, x, y, 2.6, x ? '#4e9a62' : '#7a4a9a', '#f6e6c0')
    }
    orb(c, 27, -6, 6, 6, '#c8a878')
    orb(c, 27, -11.4, 4.4, 1.8, '#6a3a24', 0.4)
  },
  // colonial street lantern on an indigo-shadowed iron post with a scroll
  l: (c) => {
    ironPost(c, '#2c2a38')
    rod(c, [0, -24, 4, -25.6, 5.4, -23, 3.4, -21.6], 0.9, '#2c2a38', false)
    orb(c, 5, -20, 2.2, 1.6, '#4e8a44', 0.4)
    for (const [x, y] of [[3.8, -21.4], [5.4, -22], [6.6, -20.6]] as const) dot(c, x, y, 1.1, '#e23e34')
    lanternHead(c, '#2c2a38')
  },
  t: [
    // jacaranda
    (c) => {
      rod(c, [0, 0, -1, -12, -6, -22], 2.4, '#6a5048')
      rod(c, [-1, -12, 5, -22], 1.8, '#6a5048')
      crown(c, [[-9, -26, 7], [8, -26, 7], [0, -25, 7], [-5, -34, 7.4], [6, -34, 6.6], [0, -40, 5.4]], '#9a72cc')
      for (const [x, y] of [[-12, -1], [-7, -0.6], [6, -0.8], [11, -0.6]] as const) dot(c, x, y, 1, '#b08ade')
    },
    undefined,
    // the Basilica's iguana gargoyle on a corbel block
    (c) => {
      box(c, -10, -10, 20, 10, '#8a90a0')
      box(c, -12, -13, 24, 3.4, '#a8aebc', 0.5)
      rod(c, [-6, -15, -13, -14, -17, -19, -15, -23], 1.8, '#9aa2b0')
      orb(c, -1, -17.6, 8, 4.4, '#9aa2b0')
      for (let i = 0; i < 6; i++) poly(c, [-7 + i * 2.8, -21, -5.6 + i * 2.8, -25.4, -4 + i * 2.8, -21], '#aeb6c2', 0.4)
      for (const x of [-5, 4]) rod(c, [x, -15, x + 1.4, -13], 1.8, '#8a92a2')
      poly(c, [5, -24, 11, -27, 19, -23.6, 18.4, -20.6, 9, -19], '#a4acb8')
      rod(c, [11, -21.6, 18.6, -21.4], 0.5, '#4a4e5e', false)
      dot(c, 11, -24, 1.1, '#3a3e4e')
      orb(c, 9, -18, 2.4, 2, '#8a92a2', 0.3)
    },
    undefined,
    // frailejones: woolly trunks, silver rosettes, yellow daisies
    (c) => {
      for (const [x, h, r] of [[-11, 11, 8], [3, 20, 10], [15, 7, 7]] as const) {
        box(c, x - 2.6, -h, 5.2, h, '#6a5442')
        for (let y = 2; y < h; y += 3) flat(c, x - 2.6, -y, 5.2, 0.7, '#a08a68')
        for (let k = 0; k < 9; k++) {
          const a = Math.PI + (k * Math.PI) / 8
          poly(c, [x - 1.6, -h, x + Math.cos(a) * r, -h - 1 + Math.sin(a) * r * 0.86, x + 1.6, -h], k % 2 ? '#b8c8a0' : '#96ac88', 0.4)
        }
        rod(c, [x, -h - 2, x + 2, -h - r * 1.1], 0.7, '#8a9a6a', false)
        dot(c, x + 2, -h - r * 1.15, 2, '#f4c838')
        dot(c, x + 2, -h - r * 1.15, 0.8, '#a86a20')
      }
      for (let i = 0; i < 9; i++) rod(c, [-24 + i * 6, 0, -25 + i * 6 + (i % 2) * 2, -5 - (i % 3)], 0.7, '#d8b85c', false)
    },
  ],
  z: [
    // roof terrace of La Ronda: washing line, a guitar against a clay chimney, geranium pots
    (c) => {
      box(c, -22, -24, 12, 24, '#f4ecdc')
      box(c, -24, -27, 16, 3.4, '#c4643e')
      poly(c, [-20, -27, -12, -27, -13, -33, -19, -33], '#b8583a')
      rod(c, [22, 0, 22, -32], 1.4, '#7a5236')
      c.beginPath()
      c.moveTo(-10, -25)
      c.quadraticCurveTo(6, -20, 22, -30)
      c.strokeStyle = '#4a3a3a'
      c.lineWidth = 0.6
      c.stroke()
      for (const [x, y, w, h, col] of [[-6, -23.4, 7, 9, '#3a5ca8'], [3, -23.4, 8, 11, '#fff6e2'], [13, -25.6, 6, 8, '#e2a02e']] as const) box(c, x, y, w, h, col, 0.4)
      orb(c, -4, -5, 5, 5, '#d08a42')
      orb(c, -4, -11, 3.6, 3.6, '#d08a42')
      dot(c, -4, -8, 1.8, '#3a201a')
      rod(c, [-4, -12, -6.4, -26], 1.3, '#5a3020')
      for (const x of [6, 14]) {
        poly(c, [x - 3.4, -6, x + 3.4, -6, x + 2.4, 0, x - 2.4, 0], '#c4643e', 0.5)
        flowers(c, x - 4, -7, 8, ['#e23e34', '#f07a6a'])
      }
    },
    // the square's stone fountain with pigeons on the rim
    (c) => {
      c.scale(0.76, 0.76)
      poly(c, [-24, -9, 24, -9, 20, 0, -20, 0], '#b09a7e')
      box(c, -26, -11.4, 52, 3, '#ccb694')
      flat(c, -24, -11.4, 48, 1.1, '#8accd8')
      box(c, -3.4, -27, 6.8, 16, '#bca688')
      poly(c, [-13, -30, 13, -30, 6, -25, -6, -25], '#ccb694')
      box(c, -2, -39, 4, 9, '#bca688', 0.5)
      orb(c, 0, -41, 3.4, 3.4, '#d8c4a0')
      for (const s of [-1, 1]) {
        rod(c, [s * 1.6, -38, s * 7, -39, s * 11, -30], 0.9, 'rgba(210,242,248,0.85)', false)
        rod(c, [s * 12, -29, s * 18, -28, s * 20, -12], 0.9, 'rgba(210,242,248,0.85)', false)
      }
      for (const [x, d] of [[-20, 1], [20, -1]] as const) {
        orb(c, x, -14.6, 3.4, 2.4, '#98a2b6', 0.5)
        orb(c, x + d * 3, -17.4, 1.6, 1.5, '#6a8a8e', 0.4)
        poly(c, [x + d * 4.4, -17.6, x + d * 6, -17, x + d * 4.4, -16.6], '#e8b04a', 0)
      }
    },
    undefined,
    // kite stand on El Panecillo: diamond kites in Quito's colours, tails, reels
    (c) => {
      for (const x of [-18, 18]) rod(c, [x, 0, x, -30], 1.4, '#7a5236')
      rod(c, [-22, -29, 22, -29], 1.3, '#7a5236')
      const kite = (x: number, y: number, r: number, a: string, b: string, lean: number) => {
        c.save()
        c.translate(x, y)
        c.rotate(lean)
        poly(c, [0, -r * 1.2, r * 0.86, 0, 0, r * 1.3, -r * 0.86, 0], a)
        poly(c, [0, -r * 1.2, r * 0.86, 0, 0, 0], b, 0)
        poly(c, [0, 0, 0, r * 1.3, -r * 0.86, 0], b, 0)
        rod(c, [0, r * 1.3, 2, r * 1.9, -1, r * 2.4, 1.4, r * 3], 0.6, '#fff0d0', false)
        for (const [dx, k] of [[2, 1.9], [-1, 2.4], [1.4, 3]] as const) poly(c, [dx - 1.6, r * k - 1, dx + 1.6, r * k + 1, dx + 1.6, r * k - 1, dx - 1.6, r * k + 1], a, 0)
        c.restore()
      }
      kite(-11, -24, 7, '#e23e34', '#f4c440', 0.1)
      kite(3, -26, 7.6, '#3a6cc0', '#fff0d0', -0.12)
      kite(13, -44, 9, '#f4b02e', '#d8443c', 0.5)
      box(c, -24, -5, 12, 5, '#9a6a40')
      for (const x of [-21, -15]) orb(c, x, -7, 2.4, 2.4, '#f0e0b8', 0.4)
    },
    undefined,
    // the Middle of the World monument: stepped stone tower with a brass globe
    (c) => {
      box(c, -26, -5, 52, 5, '#cdbd9a')
      flat(c, -1.6, -5, 3.2, 5, '#f4c830')
      box(c, -19, -10, 38, 5, '#d8c8a4')
      poly(c, [-13, -10, 13, -10, 8, -48, -8, -48], '#cab890')
      poly(c, [4, -10, 13, -10, 8, -48, 3, -48], '#a08c70', 0)
      for (let y = -15; y > -46; y -= 5.4) flat(c, -14.3 - y * 0.13, y, (14.3 + y * 0.13) * 2, 0.6, 'rgba(90,70,60,0.35)')
      flat(c, -2.4, -40, 4.8, 24, '#6a5a50')
      box(c, -10, -51, 20, 3.4, '#e2d4b0')
      orb(c, 0, -58, 7, 7, '#d8a63a')
      c.strokeStyle = '#8a5c18'
      c.lineWidth = 0.6
      for (const r of [2.4, 5]) {
        c.beginPath()
        c.ellipse(0, -58, r, 7, 0, 0, Math.PI * 2)
        c.stroke()
      }
      flat(c, -7, -58.6, 14, 1.2, '#fff0b0')
    },
    // fumarole vents on Pichincha: sulphur chimneys, steam
    (c) => {
      for (const [x, h, w] of [[-14, 15, 10], [3, 24, 13], [18, 11, 9]] as const) {
        poly(c, [x - w, 0, x - w * 0.5, -h * 0.6, x - w * 0.34, -h, x + w * 0.34, -h, x + w * 0.56, -h * 0.5, x + w, 0], '#5a4a50')
        poly(c, [x - w * 0.34, -h, x + w * 0.34, -h, x + w * 0.4, -h * 0.76, x, -h * 0.6, x - w * 0.42, -h * 0.72], '#e2c84c', 0)
        orb(c, x, -h, w * 0.3, 1.4, '#ff9a3c', 0.4)
        for (let k = 0; k < 5; k++) dot(c, x + Math.sin(k * 1.7) * 3, -h - 5 - k * 6, 2.8 + k * 1, `rgba(246,240,232,${(0.5 - k * 0.09).toFixed(2)})`)
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Osaka

/** hanging paper lantern: ribs, black rims, warm core */
const chochin = (c: Ctx, x: number, y: number, rx: number, ry: number, col: string) => {
  orb(c, x, y, rx, ry, col, 0.5)
  c.fillStyle = 'rgba(255,220,130,0.55)'
  c.beginPath()
  c.ellipse(x - rx * 0.1, y, rx * 0.55, ry * 0.7, 0, 0, Math.PI * 2)
  c.fill()
  for (let k = -1; k < 2; k++) flat(c, x - rx * 0.86, y + k * ry * 0.45, rx * 1.72, 0.4, 'rgba(90,20,30,0.45)')
  box(c, x - rx * 0.5, y - ry - 1.2, rx, 1.6, '#2a2030', 0)
  box(c, x - rx * 0.5, y + ry - 0.4, rx, 1.6, '#2a2030', 0)
}

/** a neon tube: wide soft halo, colour, white core */
const neon = (c: Ctx, p: readonly number[], col: string, w = 1.5) => {
  for (const [lw, a] of [[w * 4, 0.16], [w * 2.2, 0.28], [w, 1]] as const) {
    c.globalAlpha = a
    rod(c, p, lw, col, false)
  }
  c.globalAlpha = 1
  rod(c, p, w * 0.36, '#fff6f0', false)
}

const pine = (c: Ctx) => {
  rod(c, [2, 0, -2, -10, 4, -20, -1, -32], 3, '#5a4038')
  rod(c, [0, -14, -10, -19], 1.6, '#5a4038')
  rod(c, [3, -22, 11, -26], 1.5, '#5a4038')
  for (const [x, y, w] of [[-12, -21, 10], [12, -28, 10], [-2, -36, 12], [0, -26, 7]] as const) crown(c, [[x - w * 0.5, y, w * 0.38], [x + w * 0.5, y, w * 0.38], [x, y - 2, w * 0.5]], '#3e8060')
}

const osaka: CityScenes = {
  // takoyaki stall: red counter, iron griddle full of balls, noren, a jolly octopus sign of our own, lanterns
  s: (c) => {
    box(c, -21, -16, 42, 16, '#b8362e')
    flat(c, -21, -9, 42, 1.6, '#f4d49a')
    orb(c, 0, -8, 5, 5, '#fff2d8', 0.5)
    orb(c, 0, -8.6, 2.6, 2.4, '#c8743a', 0.4)
    box(c, -23, -19, 46, 3.4, '#8a5432')
    box(c, -17, -22.6, 24, 4, '#3a3a48')
    for (let i = 0; i < 6; i++) orb(c, -14.4 + i * 3.8, -23.4, 1.8, 1.6, i % 3 ? '#d8904a' : '#8a4a22', 0.4)
    for (let k = 0; k < 3; k++) dot(c, -12 + k * 8, -28 - k, 2.6, 'rgba(255,250,240,0.3)')
    poly(c, [11, -20, 20, -20, 18.4, -17, 12.6, -17], '#f6e6c4', 0.4)
    for (const x of [13.6, 17.4]) orb(c, x, -21, 1.7, 1.5, '#c87a3a', 0.4)
    for (const x of [-21, 21]) rod(c, [x, -18, x, -44], 1.5, '#5a3426')
    box(c, -25, -48, 50, 4, '#5a3426')
    for (let i = 0; i < 5; i++) {
      box(c, -20 + i * 8.2, -44, 7.2, 9, i % 2 ? '#2e4a94' : '#d8443a', 0.4)
      orb(c, -16.4 + i * 8.2, -39.6, 1.8, 1.8, '#fff2d8', 0)
    }
    for (const x of [-28, 28]) chochin(c, x, -36, 4, 5.4, '#e8432e')
    // octopus sign
    for (let k = 0; k < 5; k++) rod(c, [-7 + k * 3.5, -53, -10 + k * 5, -49.6, -12 + k * 6, -51], 2, '#e8503a')
    orb(c, 0, -60, 9, 8, '#ee5a40')
    box(c, -8.6, -65.6, 17.2, 2.6, '#fff6e0', 0.3)
    poly(c, [8, -65, 12, -68, 11.4, -62.6], '#fff6e0', 0.3)
    for (const x of [-3, 3.4]) {
      dot(c, x, -59.6, 1.9, '#fffaf0')
      dot(c, x + 0.4, -59.4, 1, '#2a1824')
    }
    orb(c, 0.4, -55.6, 2, 1.6, '#f8a07a', 0.4)
  },
  // wooden post with a tall paper lantern
  l: (c) => {
    box(c, -4, -3, 8, 3, '#8088a4')
    rod(c, [0, -3, 0, -44], 1.7, '#5a3a34')
    poly(c, [-7, -44, 0, -48.6, 7, -44], '#3a3450')
    chochin(c, 0, -35, 5.4, 7, '#f0583a')
  },
  t: [
    // canal willow
    (c) => {
      rod(c, [0, 0, 1, -14, -2, -28], 3, '#54423e')
      crown(c, [[-7, -33, 6.6], [7, -33, 6.6], [0, -37, 7.4]], '#4e9a70')
      for (let i = 0; i < 11; i++) {
        const x = -13 + i * 2.6
        rod(c, [x, -32, x * 1.12, -22, x * 1.16, -12 - ((i * 5) % 7)], 1.1, i % 2 ? '#5caa78' : '#3e8462', false)
      }
    },
    // stacked fish crates on ice under a price strip (covered market)
    (c) => {
      for (const [x, y, w, col] of [[-17, -8, 17, '#4a8ab8'], [1, -8, 17, '#d8a86a'], [-10, -16, 18, '#d8a86a']] as const) {
        box(c, x, y, w, 8, col)
        flat(c, x + 1, y - 1, w - 2, 2.6, '#e6f6fc')
        for (let k = 0; k < 3; k++) {
          orb(c, x + 3.6 + k * 4.8, y - 2, 2.6, 1.2, k % 2 ? '#e87a5a' : '#9ab8d0', 0.4)
          poly(c, [x + 6 + k * 4.8, y - 2, x + 7.6 + k * 4.8, y - 3.4, x + 7.6 + k * 4.8, y - 0.6], k % 2 ? '#e87a5a' : '#9ab8d0', 0)
        }
      }
      rod(c, [-20, 0, -20, -34], 1.2, '#7a5236')
      rod(c, [19, 0, 19, -34], 1.2, '#7a5236')
      for (let i = 0; i < 4; i++) {
        box(c, -18 + i * 9.4, -35, 8, 11, i % 2 ? '#fff4d8' : '#f6c848', 0.4)
        for (let k = 0; k < 3; k++) flat(c, -15.6 + i * 9.4, -33 + k * 3, 3.4 - (k % 2), 1.2, '#c8342e')
      }
    },
    // beckoning cat on a brass-studded box
    (c) => {
      box(c, -11, -9, 22, 9, '#a83a34')
      for (const x of [-8, 0, 8]) dot(c, x, -4.6, 1.2, '#f0c24a')
      orb(c, 0, -17, 8, 8.6, '#fff6e6')
      orb(c, 0, -28, 8, 6.8, '#fff6e6')
      for (const s of [-1, 1]) {
        poly(c, [s * 7, -31, s * 6.4, -38, s * 1.8, -34], '#fff6e6', 0.6)
        poly(c, [s * 5.8, -32.6, s * 5.6, -36, s * 3.2, -34], '#e8605a', 0)
        rod(c, [s * 4.6, -28.6, s * 3, -29.6, s * 1.6, -28.6], 0.7, '#3a2430', false)
      }
      dot(c, 0, -26.4, 0.9, '#e8605a')
      flat(c, -6, -22.8, 12, 1.8, '#c8342e')
      dot(c, 0, -21, 1.8, '#f0c24a')
      rod(c, [7.4, -18, 11, -26, 9.4, -33], 3.6, '#fff6e6')
      orb(c, -2, -14, 5, 3.6, '#f0c24a', 0.5)
    },
    pine,
    // sky-garden maple in a steel planter
    (c) => {
      box(c, -9, -7, 18, 7, '#7a98a4')
      rod(c, [0, -7, -1, -18, -5, -24], 1.8, '#6a4840')
      rod(c, [-1, -16, 5, -24], 1.4, '#6a4840')
      crown(c, [[-7, -27, 6], [7, -27, 6], [0, -28, 6.4], [0, -35, 6]], '#e0713e')
    },
    // riverside bamboo tied with wish strips
    (c) => {
      for (const [x, h, l] of [[-7, 44, -3], [0, 54, 2], [7, 40, 5]] as const) {
        rod(c, [x, 0, x + l * 0.4, -h * 0.5, x + l, -h], 1.8, '#6aa854')
        for (let k = 1; k < 6; k++) flat(c, x + (l * k) / 6 - 1.3, (-h * k) / 6, 2.6, 0.8, '#3e6e3a')
        for (let k = 3; k < 7; k++) {
          const y = (-h * k) / 6.6
          const s = k % 2 ? 1 : -1
          for (const d of [0, 3]) poly(c, [x + l * 0.7, y, x + l * 0.7 + s * 7, y + 1 + d, x + l * 0.7 + s * 3, y + 2.4 + d], '#7cbc62', 0)
          flat(c, x + l * 0.7 + s * 5, y + 3, 2, 7, ['#f05a6a', '#f6c84a', '#5ac0e0', '#fff4e0'][k % 4])
        }
      }
    },
    pine,
  ],
  z: [
    // our own giant signs: a lantern-bellied pufferfish over a neon wave board
    (c) => {
      for (const x of [-16, 16]) rod(c, [x, 0, x, -26], 1.8, '#4a4868')
      box(c, -26, -30, 52, 14, '#2a2650')
      neon(c, [-22, -21, -16, -26, -10, -21, -4, -26, 2, -21, 8, -26, 14, -21, 20, -26], '#4ae0f0')
      for (let x = -24; x < 26; x += 4) dot(c, x, -18, 0.8, x % 8 ? '#ffd86a' : '#ff6a8a')
      for (let k = 0; k < 13; k++) {
        const a = Math.PI * (k / 6.5)
        poly(c, [Math.cos(a - 0.13) * 14, -48 + Math.sin(a - 0.13) * 13, Math.cos(a) * 19, -48 + Math.sin(a) * 18, Math.cos(a + 0.13) * 14, -48 + Math.sin(a + 0.13) * 13], '#e8c88a', 0.4)
      }
      poly(c, [-14, -48, -25, -56, -22, -48, -25, -40], '#e09a4a')
      orb(c, 0, -48, 15, 14, '#e8a84e')
      orb(c, 1, -42.6, 11, 7.6, '#fff0cc', 0)
      for (const [x, y] of [[-6, -57], [0, -59], [-10, -52], [6, -57]] as const) dot(c, x, y, 1.5, '#a85e24')
      for (const x of [-1, 8]) {
        dot(c, x, -51, 3.2, '#fffaf0')
        dot(c, x + 0.8, -50.8, 1.6, '#2a1824')
      }
      orb(c, 5, -44, 2.4, 1.7, '#d8604a', 0.5)
    },
    // fishmonger's counter: whole tuna on ice, scale, bunting
    (c) => {
      // narrow enough for the three-tile pillar tops of the market
      c.scale(0.74, 0.74)
      box(c, -30, -15, 60, 15, '#5a7896')
      for (let x = -27; x < 28; x += 9) box(c, x, -12, 7, 9, '#7a9ab4', 0.3)
      flat(c, -31, -18, 62, 4, '#eaf8fc')
      for (let i = 0; i < 12; i++) dot(c, -29 + i * 5.2, -18, 1.6, i % 2 ? '#ffffff' : '#c8e4f0')
      c.beginPath()
      c.moveTo(-25, -22)
      c.quadraticCurveTo(-6, -33, 15, -22)
      c.lineTo(22, -28)
      c.lineTo(20.6, -21)
      c.lineTo(22, -15.6)
      c.lineTo(14, -20)
      c.quadraticCurveTo(-6, -12, -25, -22)
      c.fillStyle = '#3e5e8c'
      c.strokeStyle = '#1e2c4e'
      c.lineWidth = 1.2
      c.stroke()
      c.fill()
      poly(c, [-22, -21, -6, -16, 10, -19.4, -4, -20.6], '#dce8ee', 0)
      dot(c, -19, -23, 1.3, '#fffaf0')
      dot(c, -19, -23, 0.7, '#1e1a2a')
      poly(c, [-6, -28, 0, -33, 3, -27], '#f0c040', 0.4)
      for (const x of [-31, 31]) rod(c, [x, 0, x, -48], 1.5, '#7a5236')
      awning(c, -36, -53, 72, 6, '#2e5a9a', '#fff4dc', 12)
      for (const x of [-20, 0, 20]) {
        rod(c, [x, -46, x, -42], 0.5, '#3a2a30', false)
        arch(c, x, -39, 4, 3.4, '#4a5a6a', 0.4)
        orb(c, x, -38, 2.2, 2, '#ffe6a0', 0)
      }
    },
    // Shinsekai: lattice tower sign crowned with a round lamp, skewers in a jar
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 14, 0, s * 6, -34, s * 3, -58], 1.6, '#c2a04a')
      for (let k = 0; k < 6; k++) {
        const y = -6 - k * 8.4
        const w = 13 - k * 1.7
        rod(c, [-w, y, w, y], 0.9, '#c2a04a', false)
        rod(c, [-w, y, w - 1.6, y - 8], 0.6, '#a07c36', false)
        rod(c, [w, y, -w + 1.6, y - 8], 0.6, '#a07c36', false)
      }
      box(c, -10, -46, 20, 8, '#3a3470')
      neon(c, [-7, -42, 7, -42], '#ff7a4a', 1.2)
      box(c, -6, -62, 12, 4, '#4a4488')
      orb(c, 0, -67, 5, 5, '#ffcf6a')
      box(c, 17, -9, 10, 9, '#c84a3a')
      for (const [x, l] of [[18.6, -2], [21, 0], [23.6, 2], [26, 3]] as const) {
        rod(c, [x, -9, x + l, -21], 0.6, '#e8cc94', false)
        for (const k of [0, 1, 2]) orb(c, x + l * (0.6 + k * 0.14), -15.6 - k * 2.6, 1.5, 1.3, '#c8803a', 0.3)
      }
    },
    // samurai-era castle yard: gold finial fish on a stone block, crest curtain
    (c) => {
      for (const x of [-26, 26]) rod(c, [x, 0, x, -36], 1.7, '#4a3638')
      box(c, -30, -39, 60, 3, '#4a3638')
      for (let i = 0; i < 4; i++) {
        box(c, -25.6 + i * 12.9, -36, 12.4, 22, i % 2 ? '#fff4e0' : '#7a3a7a', 0.4)
        for (let k = 0; k < 5; k++) dot(c, -19.4 + i * 12.9 + Math.cos(k * 1.257 - 1.57) * 2.6, -26 + Math.sin(k * 1.257 - 1.57) * 2.6, 1.5, i % 2 ? '#7a3a7a' : '#f6dc9a')
      }
      box(c, -13, -9, 26, 9, '#a8a49c')
      c.beginPath()
      c.moveTo(-10, -9)
      c.quadraticCurveTo(-10, -20, 0, -21)
      c.quadraticCurveTo(8, -24, 6, -38)
      c.quadraticCurveTo(15, -30, 12, -18)
      c.quadraticCurveTo(9, -9, 2, -9)
      c.closePath()
      c.strokeStyle = '#6a4208'
      c.lineWidth = 1.3
      c.stroke()
      c.fillStyle = '#eab63e'
      c.fill()
      for (const [x, y] of [[-2, -15], [3, -17], [7, -21], [1, -12], [7, -15], [9, -26]] as const) {
        c.beginPath()
        c.arc(x, y, 2.2, 0.3, 2.6)
        c.strokeStyle = '#a8701a'
        c.lineWidth = 0.7
        c.stroke()
      }
      poly(c, [6, -38, 0, -43, 8, -42, 13, -45, 11, -37], '#f6d468', 0.5)
      dot(c, -6.4, -14.6, 1.5, '#fffaf0')
      dot(c, -6.6, -14.4, 0.8, '#2a1824')
    },
    // Umeda: scale model of the joined towers with their ring in the sky
    (c) => {
      box(c, -24, -5, 48, 5, '#6a8894')
      for (const x of [-20, 8]) {
        box(c, x, -52, 12, 47, '#5a98a8')
        for (let y = -50; y < -8; y += 4) flat(c, x + 1.4, y, 9, 2, y % 12 ? '#a8e0e4' : '#ffd08a')
      }
      box(c, -22, -60, 44, 9, '#7ab0ba')
      orb(c, 0, -55.6, 7, 3.4, '#2a3e60', 0.5)
      rod(c, [-9, -18, 9, -34], 1.8, '#d8ecee')
      rod(c, [9, -14, -9, -28], 1.8, '#d8ecee')
      for (const x of [-20, 20]) rod(c, [x, -60, x, -67], 0.7, '#c8dce0', false)
      dot(c, -20, -67.6, 1.1, '#ff5a5a')
      dot(c, 20, -67.6, 1.1, '#ff5a5a')
    },
    // festival boat prow stacked with lanterns
    (c) => {
      c.beginPath()
      c.moveTo(-32, -13)
      c.quadraticCurveTo(-22, 0, -10, 0)
      c.lineTo(20, 0)
      c.quadraticCurveTo(30, -3, 36, -19)
      c.lineTo(28, -13)
      c.closePath()
      c.strokeStyle = '#3a1a1c'
      c.lineWidth = 1.4
      c.stroke()
      c.fillStyle = '#8a4032'
      c.fill()
      flat(c, -29, -11.6, 58, 1.8, '#f0c24a')
      for (const x of [-20, 20]) rod(c, [x, -13, x, -54], 1.3, '#5a3426')
      for (let r = 0; r < 3; r++) {
        rod(c, [-22, -53 + r * 13, 22, -53 + r * 13], 0.8, '#5a3426', false)
        for (let i = 0; i < 5; i++) chochin(c, -16 + i * 8, -47 + r * 13, 3.2, 4.2, (i + r) % 2 ? '#fff0c8' : '#ee4a34')
      }
      poly(c, [-24, -55, 0, -64, 24, -55], '#c8382e')
      dot(c, 0, -65, 1.8, '#f0c24a')
    },
    // Sumiyoshi: big taiko on its frame and a stone lantern
    (c) => {
      box(c, -24, -4, 34, 4, '#5a3426')
      for (const x of [-21, 5]) rod(c, [x, -4, x, -36], 2, '#c23a2e')
      rod(c, [-25, -36, 9, -36], 2.2, '#c23a2e')
      orb(c, -8, -19, 13, 13, '#9a4a2c')
      orb(c, -8, -19, 10.4, 10.4, '#f6e6c8', 0.5)
      for (let k = 0; k < 14; k++) dot(c, -8 + Math.cos(k * 0.449) * 11.7, -19 + Math.sin(k * 0.449) * 11.7, 0.8, '#f0c24a')
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 - 0.6
        orb(c, -8 + Math.cos(a) * 3.6, -19 + Math.sin(a) * 3.6, 2.6, 2.2, '#3a3458', 0)
      }
      box(c, 18, -4, 14, 4, '#a8a4a0')
      box(c, 22, -17, 6, 13, '#b4b0a8')
      box(c, 18, -20, 14, 3.4, '#a8a4a0', 0.5)
      box(c, 20, -28, 10, 8, '#b4b0a8', 0.5)
      flat(c, 23, -26.4, 4, 5, '#ffcf7a')
      poly(c, [15, -28, 25, -34, 35, -28], '#989490')
      orb(c, 25, -36, 1.8, 2, '#a8a4a0', 0.4)
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Stockholm

const snowTop = (c: Ctx, x: number, y: number, w: number) => {
  c.beginPath()
  c.moveTo(x - 1, y + 1.4)
  c.quadraticCurveTo(x, y - 2, x + w * 0.4, y - 1.8)
  c.quadraticCurveTo(x + w, y - 2.4, x + w + 1, y + 1.4)
  c.quadraticCurveTo(x + w * 0.7, y + 0.6, x + w * 0.5, y + 1.8)
  c.quadraticCurveTo(x + w * 0.2, y + 0.4, x - 1, y + 1.4)
  c.fillStyle = '#f4f9fe'
  c.fill()
}

const spruce = (c: Ctx) => {
  rod(c, [0, 0, 0, -8], 2.4, '#5a4238')
  for (let k = 0; k < 5; k++) {
    const y = -6 - k * 8
    const w = 13 - k * 2.3
    poly(c, [-w, y, 0, y - 13, w, y, w * 0.4, y - 1.6, 0, y + 0.8, -w * 0.4, y - 1.6], '#38645a')
    poly(c, [0, y - 13, w, y, w * 0.4, y - 1.6], '#264a48', 0)
    poly(c, [-w * 0.78, y - 2.6, 0, y - 13, w * 0.3, y - 8.6, -w * 0.1, y - 6.4], '#f0f6fc', 0)
  }
}

const birch = (c: Ctx) => {
  for (const [x, h, l] of [[-3, 42, -5], [5, 34, 5]] as const) {
    rod(c, [x, 0, x + l * 0.3, -h * 0.5, x + l, -h], 2.6, '#eeeae4')
    for (let k = 1; k < 8; k++) flat(c, x + (l * k) / 9 - 1.2, (-h * k) / 8, k % 2 ? 1.8 : 1.2, 0.9, '#3a3440')
    for (const [dx, dy] of [[-9, -6], [8, -8], [-6, 5], [7, 4]] as const) rod(c, [x + l * 0.8, -h * 0.82, x + l + dx, -h + dy], 0.7, '#8a7a78', false)
  }
  for (const [x, y] of [[-16, -45], [-10, -50], [-2, -46], [3, -42], [14, -41], [10, -36], [-14, -38]] as const) for (const k of [0, 2, 4]) dot(c, x + k * 0.8, y + k, 0.9, '#c88a4a')
}

const stokholm: CityScenes = {
  // cinnamon-bun cart: falu-red box with white corners, glass case of buns, coffee pot, blue and yellow awning
  s: (c) => {
    wheel(c, -12, 4.6, '#e0b040')
    wheel(c, 12, 4.6, '#e0b040')
    box(c, -19, -18, 38, 12, '#a83a2e')
    for (const x of [-19, 16.6]) flat(c, x, -18, 2.4, 12, '#fff6e6')
    flat(c, -19, -12.6, 38, 0.6, '#7a241e')
    box(c, -21, -20.6, 42, 3, '#fff0d6')
    box(c, -17, -32, 22, 11, '#cfe6ee', 0.5)
    for (let i = 0; i < 4; i++) for (const y of [-23, -28]) {
      orb(c, -14 + i * 5.2, y, 2.3, 1.9, '#dc9a4c', 0.4)
      rod(c, [-15 + i * 5.2, y, -13.8 + i * 5.2, y - 0.9, -13 + i * 5.2, y + 0.3], 0.5, '#7a3a18', false)
    }
    poly(c, [9, -21, 17, -21, 16, -29, 10, -29], '#3a78b0')
    rod(c, [16, -27, 19.4, -26, 17, -23], 0.9, '#3a78b0')
    poly(c, [10, -29, 16, -29, 13, -32], '#3a78b0', 0.4)
    for (const x of [-20, 20]) rod(c, [x, -20, x, -42], 1.2, '#fff0d6')
    awning(c, -24, -47, 48, 6, '#2c62a8', '#f6c93c', 8)
    // the bun sign
    orb(c, 0, -54, 7, 6, '#e2a050')
    const p: number[] = []
    for (let k = 0; k < 22; k++) p.push(Math.cos(k * 0.55) * (5.8 - k * 0.24), -54 + Math.sin(k * 0.55) * (5 - k * 0.21))
    rod(c, p, 0.9, '#7a3a18', false)
  },
  // wrought-iron post with a crown finial, a cap of snow
  l: (c) => {
    ironPost(c, '#24323e')
    lanternHead(c, '#24323e')
    snowTop(c, -3.4, -41.4, 6.8)
    for (const x of [-1.6, 0, 1.6]) dot(c, x, -46.6 - (x ? 0 : 0.8), 0.8, '#f0c23e')
  },
  t: [
    // clipped tree in a barrel by the bakery
    (c) => {
      poly(c, [-6, -9, 6, -9, 5, 0, -5, 0], '#8a5a3a')
      for (const y of [-7, -3]) flat(c, -5.8, y, 11.6, 1, '#3a3440')
      rod(c, [0, -9, 0, -16], 1.6, '#5a4238')
      crown(c, [[-4, -20, 5.4], [4, -20, 5.4], [0, -27, 5.6]], '#4a7e62')
      snowTop(c, -4, -31.6, 8)
    },
    // lock-side mooring post, coiled rope, lifebuoy
    (c) => {
      box(c, -14, -13, 7, 13, '#3a4a58')
      box(c, -16, -15, 11, 3, '#4e6272', 0.5)
      rod(c, [10, 0, 10, -28], 1.7, '#d8dce0')
      c.beginPath()
      c.arc(10, -21, 6, 0, Math.PI * 2)
      c.strokeStyle = '#6a2420'
      c.lineWidth = 4.4
      c.stroke()
      c.strokeStyle = '#ec5a3e'
      c.lineWidth = 3.2
      c.stroke()
      c.setLineDash([3.2, 6.2])
      c.strokeStyle = '#fff6ea'
      c.stroke()
      c.setLineDash([])
      for (let k = 0; k < 3; k++) orb(c, -1, -1.6 - k * 2, 5 - k * 0.8, 1.6, '#d8b878', 0.4)
    },
    // platform bench under a blank blue route board
    (c) => {
      for (const x of [-15, 15]) rod(c, [x, 0, x, -36], 1.5, '#5a6a86')
      box(c, -19, -38, 38, 9, '#22468e')
      rod(c, [-14, -33.6, 14, -33.6], 1, '#f0f6fc', false)
      for (const x of [-14, -5, 4, 14]) dot(c, x, -33.6, 1.7, '#f6c93c')
      box(c, -13, -9, 26, 2.8, '#e0a860')
      box(c, -13, -18, 26, 2.4, '#e0a860', 0.5)
      for (const x of [-11, 9.6]) box(c, x, -16, 1.6, 16, '#3a4a68', 0.3)
    },
    // the ship's gun on its oak carriage, shot pile
    (c) => {
      poly(c, [-16, -4, 6, -4, 6, -9, -2, -11, -14, -13], '#7a4e32')
      wheel(c, -11, 4, '#5e3a26')
      wheel(c, 2, 4, '#5e3a26')
      c.save()
      c.translate(-6, -14)
      c.rotate(-0.1)
      poly(c, [-9, -4, 4, -3.4, 20, -2.6, 20, 2.6, 4, 3.4, -9, 4], '#4c545e')
      for (const x of [-8, 2, 12]) box(c, x, -4.4, 2, 8.8, '#6a747e', 0.3)
      box(c, 19, -3.4, 2.6, 6.8, '#6a747e', 0.4)
      orb(c, -11, 0, 2, 2, '#6a747e', 0.4)
      c.restore()
      for (const [x, y] of [[20, -2.6], [25, -2.6], [30, -2.6], [22.5, -7], [27.5, -7], [25, -11]] as const) orb(c, x, y, 2.5, 2.5, '#444a56', 0.4)
    },
    spruce,
    birch,
    // laurel wreath urn on a marble plinth (banquet hall)
    (c) => {
      box(c, -7, -11, 14, 11, '#e6dccc')
      box(c, -8.6, -13, 17.2, 2.6, '#f4ece0', 0.5)
      poly(c, [-4, -22, 4, -22, 2.4, -13, -2.4, -13], '#d8a840')
      flowers(c, -8, -24, 16, ['#fff6ea', '#f6c93c', '#8ab4e4'])
      crown(c, [[-4, -30, 4], [4, -30, 4], [0, -34, 4.4]], '#4a7e56')
      for (const [x, y] of [[-4, -31], [2, -33], [5, -29], [-1, -36]] as const) dot(c, x, y, 1.3, '#fff6ea')
    },
  ],
  z: [
    // hanging iron guild signs over a cellar door, sled and barrel
    (c) => {
      box(c, -20, -34, 22, 34, '#d8a24a')
      arch(c, -9, -21, 7, 8, '#4a5a54')
      flat(c, -16, -21, 14, 21, '#4a6a5e')
      for (const y of [-17, -10, -3]) flat(c, -16, y, 14, 0.8, '#26382e')
      dot(c, -4.6, -11, 1, '#f0c23e')
      flat(c, -21, -36, 24, 3, '#7a4a34')
      snowTop(c, -21, -36, 24)
      rod(c, [2, -31, 17, -31], 1, '#26303a')
      rod(c, [2, -25, 6, -29.6, 10, -31], 0.7, '#26303a', false)
      c.beginPath()
      c.arc(15, -23, 4.6, 0.7, 5.4)
      c.strokeStyle = '#26303a'
      c.lineWidth = 3
      c.stroke()
      c.strokeStyle = '#f0c23e'
      c.lineWidth = 1.9
      c.stroke()
      rod(c, [14, -31, 14, -28], 0.6, '#26303a', false)
      box(c, 9, -5, 20, 2, '#a83a2e')
      rod(c, [6, -1, 26, -1, 31, -6], 1.1, '#c8ccd4')
      for (const x of [12, 24]) rod(c, [x, -4, x, -1], 0.9, '#c8ccd4', false)
    },
    // Slussen: lock-gate wheel, red and white marker, the lift's little cabin
    (c) => {
      for (const x of [-22, -2]) rod(c, [x, 0, x, -62], 1.6, '#56656e')
      for (let y = -4; y > -58; y -= 9) {
        rod(c, [-22, y, -2, y - 9], 0.7, '#7a8a92', false)
        rod(c, [-2, y, -22, y - 9], 0.7, '#7a8a92', false)
      }
      box(c, -20, -44, 16, 15, '#2e6a58')
      flat(c, -18, -42, 12, 7, '#ffe0a0')
      flat(c, -12.6, -42, 1.2, 7, '#2e6a58')
      box(c, -26, -66, 28, 5, '#6a7a84')
      wheel(c, 16, 11, '#d8443a')
      box(c, 13, -4, 6, 4, '#56656e', 0.4)
    },
    // T-Centralen: a slab of white rock painted with navy vines
    (c) => {
      poly(c, [-28, 0, -30, -22, -22, -44, -4, -54, 14, -50, 27, -34, 30, 0], '#eef4fa')
      poly(c, [12, 0, 16, -30, 14, -50, 27, -34, 30, 0], '#c4d4ea', 0)
      const V = '#264c9c'
      rod(c, [-20, 0, -16, -14, -20, -26, -10, -38, -6, -50], 1.7, V, false)
      rod(c, [6, 0, 4, -14, 12, -24, 8, -36, 14, -46], 1.7, V, false)
      for (const [x, y, s] of [[-16, -13, 1], [-19, -25, -1], [-13, -34, 1], [-8, -44, 1], [4, -13, -1], [11, -23, 1], [9, -34, -1], [13, -43, 1], [-18, -5, -1]] as const) {
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + s * 3, y - 6, x + s * 9, y - 5)
        c.quadraticCurveTo(x + s * 6, y + 1, x, y)
        c.fillStyle = V
        c.fill()
      }
    },
    // Vasa's carved stern: gilded lions and windows on oak
    (c) => {
      poly(c, [-20, 0, -26, -26, -22, -58, 22, -58, 26, -26, 20, 0], '#6a4430')
      for (let y = -6; y > -26; y -= 6) flat(c, -23, y, 46, 0.7, '#3e2418')
      for (const y of [-28, -44]) box(c, -26, y, 52, 2.6, '#d8a63c', 0.4)
      for (let i = 0; i < 4; i++) {
        box(c, -20 + i * 10.6, -41, 7.6, 11, '#2e4a5e', 0.4)
        rod(c, [-16.2 + i * 10.6, -41, -16.2 + i * 10.6, -30], 0.6, '#d8a63c', false)
        rod(c, [-20 + i * 10.6, -35.6, -12.4 + i * 10.6, -35.6], 0.6, '#d8a63c', false)
      }
      for (const s of [-1, 1]) {
        orb(c, s * 9, -51, 5, 4.6, '#eabc50', 0.6)
        orb(c, s * 8, -51, 2.6, 2.6, '#c8902e', 0.3)
        rod(c, [s * 13, -48, s * 17, -47, s * 19, -53], 1.3, '#eabc50')
      }
      box(c, -4, -56, 8, 9, '#3a68b0', 0.4)
      for (const [x, y] of [[-1.8, -53.6], [1.8, -53.6], [0, -50]] as const) dot(c, x, y, 1.2, '#f6d468')
      poly(c, [-24, -58, 0, -66, 24, -58], '#d8a63c')
      for (const x of [-14, 0, 14]) {
        box(c, x - 4, -19, 8, 8, '#241614', 0.4)
        box(c, x - 4, -24.4, 8, 5, '#c23a32', 0.4)
      }
    },
    // Skansen: a small red windmill in the snow
    (c) => {
      poly(c, [-11, 0, -7, -34, 7, -34, 11, 0], '#a83a2e')
      for (const x of [-6, 0, 6]) rod(c, [x * 1.4, 0, x * 0.9, -34], 0.4, '#7a241e', false)
      poly(c, [-9, -34, 0, -46, 9, -34], '#4e4650')
      snowTop(c, -5, -42, 9)
      flat(c, -3, -11, 6, 11, '#fff2dc')
      flat(c, -2, -10, 4, 10, '#4a3430')
      box(c, -2.4, -25, 4.8, 5, '#fff2dc', 0.3)
      flat(c, -1.6, -24.2, 3.2, 3.4, '#ffcf7a')
      c.save()
      c.translate(0, -35)
      c.rotate(0.42)
      for (let k = 0; k < 4; k++) {
        c.rotate(Math.PI / 2)
        rod(c, [0, 0, 0, -25], 1, '#e6d6bc')
        poly(c, [0.6, -7, 5, -7, 5, -25, 0.6, -25], '#f6ecd8', 0.4)
        for (let y = -11; y > -24; y -= 4) flat(c, 0.6, y, 4.4, 0.6, '#a8906e')
      }
      c.restore()
      orb(c, 0, -35, 2, 2, '#d8a63c', 0.4)
      c.beginPath()
      c.ellipse(0, 0, 18, 3, 0, Math.PI, Math.PI * 2)
      c.fillStyle = '#f2f8fe'
      c.fill()
    },
    // archipelago jetty: red boathouse, white corners, upturned skiff
    (c) => {
      box(c, -28, -25, 32, 25, '#ac3c30')
      for (let x = -25; x < 3; x += 4) flat(c, x, -25, 0.5, 25, '#7a241e')
      poly(c, [-32, -24, -12, -42, 8, -24], '#4a4854')
      poly(c, [-28, -25, -12, -39, 4, -25], '#b8463a', 0)
      for (const x of [-28, 1.8]) flat(c, x, -25, 2.2, 25, '#fff4e4')
      rod(c, [-31, -24, -12, -41, 7, -24], 1.5, '#fff4e4', false)
      box(c, -20, -17, 15, 17, '#fff4e4', 0.4)
      box(c, -18.4, -15.4, 11.8, 15.4, '#4a5e72', 0.3)
      c.beginPath()
      c.moveTo(8, 0)
      c.quadraticCurveTo(12, -11, 24, -11)
      c.quadraticCurveTo(34, -10, 37, 0)
      c.closePath()
      c.strokeStyle = '#3a4a56'
      c.lineWidth = 1.3
      c.stroke()
      c.fillStyle = '#e8f0f0'
      c.fill()
      flat(c, 9, -2.6, 27.4, 1.6, '#3a78b0')
      rod(c, [12, 0, 34, -15], 1.1, '#c89a60')
    },
    // the Blue Hall's organ front: gilt pipes on a brick base
    (c) => {
      box(c, -26, -14, 52, 14, '#a24e3e')
      for (let y = -11; y < 0; y += 4) flat(c, -26, y, 52, 0.5, '#6a2a28')
      box(c, -28, -17, 56, 3.4, '#f0e6d6', 0.5)
      for (let i = 0; i < 11; i++) {
        const x = -25 + i * 4.6
        const h = 24 + 22 * Math.abs(Math.cos((i / 10) * Math.PI))
        box(c, x, -17 - h, 3.8, h, '#d8ac4a', 0.5)
        arch(c, x + 1.9, -17 - h, 1.9, 2, '#f0d07a', 0.3)
        poly(c, [x + 0.8, -23, x + 3, -23, x + 2.4, -26, x + 1.4, -26], '#5a3a18', 0)
      }
      box(c, -28, -29, 56, 2, '#8a5030', 0.4)
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Zurich

/** two short curls of steam */
const steam = (c: Ctx, x: number, y: number) => {
  for (const k of [0, 4]) rod(c, [x + k, y, x + k + 1.4, y - 3, x + k - 0.4, y - 6, x + k + 1, y - 9], 0.9, 'rgba(255,253,244,0.7)', false)
}

const zurih: CityScenes = {
  // fondue hut: shingled timber stall, a big red caquelon on the counter, forks and bread, a wheel of cheese, blue-white bunting
  s: (c) => {
    box(c, -20, -17, 40, 17, '#8a5c3a')
    for (const x of [-12, -4, 4, 12]) flat(c, x, -16, 0.6, 16, '#5a3824')
    poly(c, [-3, -6, 0, -3, 3, -6, 0, -11], '#c8342e', 0.4)
    box(c, -22, -20, 44, 3.2, '#d8b07a')
    for (const x of [-20, 19]) rod(c, [x, -20, x, -44], 1.5, '#7a4e30')
    flat(c, -19, -43, 38, 11, 'rgba(70,40,30,0.55)')
    poly(c, [-14, -29, 0, -29, -1.6, -21, -12.4, -21], '#d83a34')
    orb(c, -7, -29, 7.4, 1.9, '#ffd870', 0.5)
    rod(c, [0, -27, 4.4, -28.4], 1.4, '#a82a2a')
    rod(c, [-5, -30, -1, -38], 0.7, '#c8ccd4')
    box(c, -7.4, -32.6, 3.6, 3, '#d89a54', 0.4)
    steam(c, -11, -32)
    orb(c, 12, -23.6, 6, 3.6, '#f0c050')
    poly(c, [12, -23.6, 18, -25.6, 18.4, -22], '#fff0b0', 0.4)
    for (const [x, y] of [[9, -24.6], [11, -22]] as const) dot(c, x, y, 0.8, '#c8902c')
    poly(c, [-25, -43, -16, -55, 16, -55, 25, -43], '#7a5a52')
    for (let k = 0; k < 3; k++) flat(c, -23 + k * 3, -46 - k * 3, 46 - k * 6, 0.7, '#4e3838')
    flat(c, -16, -55.4, 32, 1.4, '#c8a88c')
    for (let k = 0; k < 8; k++) poly(c, [-22 + k * 5.6, -42.4, -17 + k * 5.6, -42.4, -19.5 + k * 5.6, -37.4], k % 2 ? '#fdfaf2' : '#2f6cb4', 0.3)
  },
  l: (c) => {
    ironPost(c, '#2c4048')
    lanternHead(c, '#2c4048', '#ffe2a0')
    rod(c, [-3.4, -29, -7, -26.6, -5, -24.4], 0.8, '#d8b04a', false)
    rod(c, [3.4, -29, 7, -26.6, 5, -24.4], 0.8, '#d8b04a', false)
  },
  t: [
    undefined,
    // vault trolley: deposit boxes, a tray of gold bars
    (c) => {
      for (const x of [-11, 11]) orb(c, x, -2, 2, 2, '#4a4650', 0.4)
      box(c, -15, -6, 30, 2.4, '#8a8c94')
      for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) {
        box(c, -14 + k * 8, -11.4 - j * 5.4, 7.4, 5, j % 2 ? '#a89a8a' : '#8f8a88', 0.4)
        dot(c, -10.3 + k * 8, -9 - j * 5.4, 0.8, '#f0c250')
      }
      for (const [x, y] of [[4, -6], [9.4, -6], [6.7, -9]] as const) poly(c, [x, y, x + 1, y - 2.8, x + 4, y - 2.8, x + 5, y], '#f2bc3c', 0.4)
      rod(c, [15, -5, 18, -22, 15.4, -23], 1.2, '#c8ccd0')
    },
    // old lime tree with a round bench
    (c) => {
      rod(c, [0, 0, -0.6, -16, -4, -26], 4, '#6a5444')
      rod(c, [-0.4, -15, 6, -26], 2.4, '#6a5444')
      crown(c, [[-13, -28, 8], [13, -28, 8], [-7, -38, 9], [8, -38, 9], [0, -30, 9], [0, -46, 8]], '#8aa850')
      for (const [x, y] of [[-10, -32], [4, -44], [12, -33], [-2, -36]] as const) dot(c, x, y, 1, '#f2e68a')
      box(c, -13, -7, 26, 2, '#b8804a', 0.5)
      for (const x of [-11, 9.6]) box(c, x, -5, 1.6, 5, '#4a4a54', 0.3)
    },
    // stack of dyed cloth bales with the weavers' ribbon
    (c) => {
      for (const [x, y, col] of [[-15, 0, '#3f70ac'], [1, 0, '#c8574a'], [-7, -10, '#e2d2a8']] as const) {
        box(c, x, y - 10, 14, 10, col)
        for (const k of [4, 9]) flat(c, x + k, y - 10, 1, 10, '#7a5a3a')
        orb(c, x + 7, y - 5, 1.8, 1.8, '#f4e8c8', 0.3)
      }
      rod(c, [-2, -20, 2, -27, 6, -20], 0.9, '#7a5a3a')
    },
    // potted cypress of the terrace
    (c) => {
      poly(c, [-6, -8, 6, -8, 4.4, 0, -4.4, 0], '#c88a5c')
      box(c, -7, -10, 14, 2.4, '#e0a878', 0.4)
      crown(c, [[0, -13, 5], [0, -20, 4.8], [0, -27, 4], [0, -33, 3], [0, -38, 2]], '#3f7a5a')
    },
    // snowy spruce
    (c) => {
      rod(c, [0, 0, 0, -8], 2.6, '#5a4238')
      for (let k = 0; k < 5; k++) {
        const y = -5 - k * 9
        const h = 15 - k * 2.5
        poly(c, [-h, y, 0, y - 15, h, y, h * 0.4, y + 1.6, -h * 0.4, y + 1.6], k % 2 ? '#3f6e62' : '#365f58')
        poly(c, [-h * 0.62, y - 5, 0, y - 15, h * 0.4, y - 8.6, h * 0.1, y - 7, -h * 0.2, y - 8.4], '#f4f9fc', 0)
      }
    },
  ],
  z: [
    // station hall: a bright winged figure of our own design on a plinth, trunks at its feet
    (c) => {
      box(c, -10, -7, 20, 7, '#9aa4aa')
      const fig = '#3e78c8'
      for (const [sd, col] of [[-1, '#f2c83e'], [1, '#f0a03a']] as const) {
        poly(c, [sd * 4, -44, sd * 17, -63, sd * 24, -52, sd * 20, -38, sd * 9, -33], col)
        for (const [x, y, k] of [[13, -53, '#e0483e'], [18, -47, '#3aa08a'], [12, -42, '#fff4d8']] as const) orb(c, sd * x, y, 2.4, 2.4, k, 0.3)
      }
      poly(c, [-6, -7, -8, -22, -5, -38, 5, -38, 8, -22, 6, -7], fig)
      orb(c, 0, -29, 8.6, 9.6, fig)
      poly(c, [-8, -27, 8, -27, 6.8, -20, -6.8, -20], '#f0e05a', 0.4)
      for (const x of [-4.4, 0, 4.4]) dot(c, x, -23.6, 1.3, '#d8443e')
      orb(c, 0, -49, 5, 5.4, '#d85a9a')
      rod(c, [-7, -36, -14, -30, -12, -23], 2.6, fig)
      rod(c, [7, -36, 13, -42, 12, -50], 2.6, fig)
      dot(c, 12, -51, 2, '#f2c83e')
      box(c, 14, -9, 13, 9, '#8a5436')
      box(c, 16, -15, 10, 6, '#3f6a86')
      for (const x of [16, 24]) flat(c, x, -9, 1.2, 9, '#e0b050')
    },
    // round vault door on its hinge, open a hand's width
    (c) => {
      box(c, -28, -54, 56, 54, '#8c8680')
      orb(c, 0, -28, 23, 23, '#c8c2b8')
      orb(c, 0, -28, 17, 17, '#a49c94')
      for (let k = 0; k < 12; k++) dot(c, Math.cos(k * 0.524) * 20, -28 + Math.sin(k * 0.524) * 20, 1.3, '#f0c050')
      for (let k = 0; k < 4; k++) rod(c, [Math.cos(k * 0.785) * 10, -28 + Math.sin(k * 0.785) * 10, -Math.cos(k * 0.785) * 10, -28 - Math.sin(k * 0.785) * 10], 1.6, '#e0ac40')
      orb(c, 0, -28, 4, 4, '#f0c050')
    },
    // Lindenhof: a woman in armour with a lance above the fountain basin, two giant chess pieces
    (c) => {
      // small enough for the low wall that hangs over the first one
      c.save()
      c.scale(0.7, 0.7)
      poly(c, [-22, -10, 22, -10, 18, 0, -18, 0], '#b4ac96')
      box(c, -24, -12, 48, 3, '#d8d0b8')
      flat(c, -22, -12, 44, 1.2, '#8ed0d8')
      box(c, -4, -36, 8, 24, '#c8c0a8')
      for (const sd of [-1, 1]) rod(c, [sd * 3, -24, sd * 9, -23, sd * 11, -12], 0.9, 'rgba(206,240,246,0.9)', false)
      box(c, -6, -38, 12, 2.6, '#d8d0b8', 0.4)
      poly(c, [-4.6, -38, -3, -50, 3, -50, 4.6, -38], '#4a78b8')
      orb(c, 0, -51, 4, 4.6, '#b4bec8')
      orb(c, 0, -58, 2.8, 3, '#e8bc94', 0.4)
      arch(c, 0, -58.6, 3.4, 3.6, '#b4bec8', 0.5)
      rod(c, [7, -38, 7, -72], 1, '#8a5c38')
      poly(c, [5.4, -71, 7, -78, 8.6, -71], '#d0d8de', 0.4)
      poly(c, [7, -69, 18, -66, 7, -61], '#2f6cb4', 0.4)
      rod(c, [3, -52, 7, -50], 1.8, '#b4bec8')
      for (const [x, col] of [[-36, '#f4ecd8'], [36, '#4a4458']] as const) {
        box(c, x - 6, -4, 12, 4, col)
        poly(c, [x - 4.6, -4, x - 2.6, -17, x + 2.6, -17, x + 4.6, -4], col)
        orb(c, x, -18, 4, 1.4, col, 0.4)
        orb(c, x, -22, 3.4, 3.6, col, 0.5)
      }
      c.restore()
    },
    // guild hall sign: the weavers' iron scale in a carved frame
    (c) => {
      for (const x of [-20, 20]) {
        box(c, x - 3, -48, 6, 48, '#8a6a4a')
        orb(c, x, -50, 3.6, 3.6, '#e8bc4a')
      }
      box(c, -24, -56, 48, 5, '#a8825a')
      rod(c, [0, -51, 0, -44], 1.6, '#4a4452')
      rod(c, [-13, -42, 0, -45, 13, -40], 1.8, '#4a4452')
      for (const [x, y, col] of [[-13, -42, '#c8574a'], [13, -40, '#3f70ac']] as const) {
        rod(c, [x - 5, y + 14, x, y, x + 5, y + 14], 0.6, '#4a4452', false)
        poly(c, [x - 6.4, y + 14, x + 6.4, y + 14, x + 4, y + 18, x - 4, y + 18], '#b88a4a')
        box(c, x - 4, y + 8, 8, 6, col, 0.4)
      }
      flowers(c, -14, -3, 28, ['#e0504a', '#fff2e0', '#f0a8b8'])
    },
    // lecture terrace: a blackboard of chalk curves, a brass projector, a stack of books
    (c) => {
      for (const x of [-26, 26]) rod(c, [x, 0, x * 0.92, -56], 1.6, '#a87848')
      box(c, -28, -54, 56, 36, '#9a6c42')
      flat(c, -26, -52, 52, 32, '#35564e')
      rod(c, [-21, -26, -21, -47], 0.7, '#e8f0e4', false)
      rod(c, [-23, -28, 0, -28], 0.7, '#e8f0e4', false)
      rod(c, [-20, -30, -14, -33, -8, -39, -3, -47], 0.9, '#f8dc8a', false)
      rod(c, [6, -28, 14, -46, 22, -28, 6, -28], 0.8, '#e8f0e4', false)
      rod(c, [2, -42, 10, -37], 0.8, '#ffe89a', false)
      for (const [k, col] of [[0, '#e88a7a'], [1, '#f2d472'], [2, '#8ad0c8']] as const) rod(c, [18, -37 + k, 24, -34 + k * 2.4], 0.7, col, false)
      for (const [y, col] of [[-3, '#b8443a'], [-6, '#3f70ac'], [-9, '#e0b050']] as const) box(c, 10 - y * 0.2, y, 13, 3, col, 0.4)
      box(c, -20, -8, 10, 8, '#d0a040')
      poly(c, [-10, -7, -5, -9, -5, -1, -10, -2.4], '#f0c868', 0.4)
    },
    // Uetliberg: yellow trail signs and a planet model on its boulder
    (c) => {
      rod(c, [-14, 0, -14, -46], 1.8, '#8a929a')
      for (const [y, d, w] of [[-44, 1, 24], [-37, -1, 20], [-30, 1, 18]] as const) {
        const a = -14 - d * 3
        poly(c, [a, y, a + d * w, y, a + d * (w + 4), y + 2.6, a + d * w, y + 5.2, a, y + 5.2], '#f4c832', 0.5)
        rod(c, [a + d * 4, y + 2.6, a + d * (w - 3), y + 2.6], 0.8, '#3a3640', false)
      }
      poly(c, [8, 0, 10, -9, 18, -13, 27, -10, 31, 0], '#7c8898')
      poly(c, [11, -9, 18, -13, 26, -10, 21, -8.4], '#f6fafc', 0)
      rod(c, [19, -12, 19, -20], 1.2, '#5a626c')
      orb(c, 19, -26, 6.4, 6.4, '#e0a45c')
      rod(c, [9.4, -23.4, 19, -25.6, 28.6, -29.4], 1.4, '#f4e2b4')
      for (const x of [-22, -4, 30]) orb(c, x, -0.6, 5, 2, '#f4f8fc', 0)
    },
    // Sechselaeuten square: the tall pyre with a straw snowman's hat on the pole, guild pennants
    (c) => {
      for (let j = 0; j < 5; j++) for (let k = 0; k < 6 - j; k++) {
        const x = -25 + j * 4.6 + k * 9.2
        orb(c, x + 2, -4 - j * 7.4, 4.4, 3.6, ['#a8744a', '#8c5c3a', '#b8855a'][(j + k) % 3])
        dot(c, x + 2, -4 - j * 7.4, 1.7, '#e0b888')
      }
      rod(c, [0, -38, 0, -66], 2, '#6a4a34')
      box(c, -5, -74, 10, 8, '#3c3a52', 0.5)
      flat(c, -5, -69, 10, 1.6, '#c83a36')
      box(c, -8, -66.6, 16, 1.8, '#3c3a52', 0.4)
      for (const sd of [-1, 1]) {
        rod(c, [sd * 34, 0, sd * 34, -48], 1.2, '#8a6a4a')
        poly(c, [sd * 34, -47, sd * 20, -44, sd * 34, -34], '#2f6cb4', 0.4)
        poly(c, [sd * 34, -40.6, sd * 27, -39.6, sd * 34, -34], '#fdfaf2', 0)
      }
      for (const [x, y] of [[-14, -40], [12, -46], [20, -34], [-22, -30]] as const) dot(c, x, y, 0.9, '#ffb84a')
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Toronto

const leafMark = (c: Ctx, x: number, y: number, q: number, col: string) => {
  const p: number[] = []
  for (const [a, b] of [[0, -10], [2.4, -5.6], [5, -7], [4.4, -3], [9, -3.4], [7.6, -0.6], [9, 0.8], [4, 3.4], [4.4, 5.2], [0.6, 4.4], [0.5, 8.6], [-0.5, 8.6], [-0.6, 4.4], [-4.4, 5.2], [-4, 3.4], [-9, 0.8], [-7.6, -0.6], [-9, -3.4], [-4.4, -3], [-5, -7], [-2.4, -5.6]] as const) p.push(x + a * q, y + b * q)
  poly(c, p, col, 0.4)
}

const drum = (c: Ctx, x: number, y: number, col = '#a8703e') => {
  orb(c, x, y, 7, 7, col)
  dot(c, x, y, 5.2, '#c8925a')
  for (const k of [-2.4, 0, 2.4]) flat(c, x + k - 0.25, y - 4.6, 0.5, 9.2, '#8a5a32')
  dot(c, x, y + 1.4, 1, '#4a2e20')
}

const toronto: CityScenes = {
  // butter-tart stand: turquoise clapboard counter, trays of tarts under a glass bell, coffee cups, mustard and cream awning
  s: (c) => {
    box(c, -20, -18, 40, 18, '#3e9a96')
    for (const y of [-14, -10, -6]) flat(c, -20, y, 40, 0.6, '#266464')
    leafMark(c, 0, -8, 0.62, '#fff2dc')
    box(c, -22, -21, 44, 3.2, '#f4e2c0')
    for (const [x, y] of [[-15, -23], [-9, -23], [-12, -26.6]] as const) {
      poly(c, [x - 3, y - 1, x + 3, y - 1, x + 2, y + 2, x - 2, y + 2], '#e0a050', 0.4)
      orb(c, x, y - 1.2, 2.8, 1.1, '#b8601e', 0.3)
    }
    box(c, 0, -22.4, 16, 1.6, '#d8dce0', 0.4)
    for (let k = 0; k < 4; k++) orb(c, 2.4 + k * 3.8, -24, 1.9, 1.5, '#d8842e', 0.3)
    arch(c, 8, -22.6, 8.6, 9, 'rgba(214,238,242,0.42)', 0.5)
    dot(c, 8, -32.4, 1.1, '#c8ccd2')
    for (const x of [-20, 19]) rod(c, [x, -21, x, -44], 1.3, '#fff2dc')
    awning(c, -24, -49, 48, 6, '#e0a030', '#fff2dc', 8)
    // the tart sign
    poly(c, [-9, -57, 9, -57, 6, -50.4, -6, -50.4], '#e0a050')
    for (let k = 0; k < 7; k++) orb(c, -8.4 + k * 2.8, -57.4, 1.8, 1.6, '#f2c684', 0.3)
    orb(c, 0, -58.6, 7, 2, '#c86a22', 0.4)
  },
  l: (c) => {
    ironPost(c, '#3a3444')
    lanternHead(c, '#3a3444', '#ffd48a')
    poly(c, [2, -28, 12, -28, 12, -15, 7, -17.4, 2, -15], '#c8382e', 0.4)
    leafMark(c, 7, -22.4, 0.34, '#fff6ea')
  },
  t: [
    // young maple in its iron ring, leaves on the ground
    (c) => {
      rod(c, [0, 0, 0, -18, -5, -28], 2.6, '#5e4440')
      rod(c, [0, -17, 6, -27], 1.8, '#5e4440')
      crown(c, [[-9, -27, 7], [9, -27, 7], [-5, -36, 7.6], [6, -36, 7], [0, -29, 8], [0, -43, 6]], '#d8543a')
      for (const [x, y] of [[-8, -30], [5, -39], [10, -27], [-3, -42]] as const) dot(c, x, y, 1.4, '#f2a43e')
      for (const [x, col] of [[-14, '#d8543a'], [-7, '#f0a83c'], [9, '#c8403a'], [15, '#ee8a3a']] as const) orb(c, x, -0.8, 1.8, 0.8, col, 0.3)
    },
    // roadworks: striped barrier, cones, a warning lamp
    (c) => {
      for (const x of [-15, 15]) rod(c, [x - 4, 0, x, -20, x + 4, 0], 1.2, '#d8d4cc')
      box(c, -20, -21, 40, 6.4, '#f8f2e6', 0.5)
      for (let k = 0; k < 5; k++) poly(c, [-19 + k * 8, -15, -15.4 + k * 8, -20.6, -11.6 + k * 8, -20.6, -15.2 + k * 8, -15], '#ee7a2c', 0)
      for (const x of [-15, 15]) orb(c, x, -23.4, 2.2, 2.2, '#ffc84a')
      for (const x of [-4, 6]) {
        box(c, x - 4.6, -1.8, 9.2, 1.8, '#c8541e', 0.4)
        poly(c, [x - 3.2, -1.8, x - 0.8, -12, x + 0.8, -12, x + 3.2, -1.8], '#ee7a2c', 0.5)
        poly(c, [x - 2.1, -6.4, x - 1.5, -9, x + 1.5, -9, x + 2.1, -6.4], '#fff6ea', 0)
      }
    },
    // food-court corner: tray table, noodle bowl, paper cup, potted fig
    (c) => {
      box(c, -16, -13, 20, 2, '#e0cda8', 0.5)
      rod(c, [-6, -11, -6, 0], 1.6, '#7c7884')
      box(c, -11, -1.6, 10, 1.6, '#7c7884', 0.4)
      poly(c, [-14, -17, -6, -17, -7.4, -13, -12.6, -13], '#c8403a', 0.4)
      orb(c, -10, -17, 4, 1.2, '#f4d890', 0.3)
      poly(c, [-3, -19.6, 1, -19.6, 0.4, -13, -2.4, -13], '#fff6ea', 0.4)
      flat(c, -2.7, -17.4, 3.4, 2, '#3f8a86')
      poly(c, [9, -9, 19, -9, 17.4, 0, 10.6, 0], '#e8e2d4')
      rod(c, [14, -9, 14, -20], 1.2, '#6a4a3a')
      crown(c, [[10.6, -21, 4.6], [17.4, -21, 4.6], [14, -27, 5]], '#4a8a5c')
    },
    // oak casks
    (c) => {
      drum(c, -8, -7)
      drum(c, 8, -7, '#94603a')
      drum(c, 0, -19)
    },
    // clipped box and a suit of armour's shield
    (c) => {
      box(c, -8, -8, 16, 8, '#a49e90')
      box(c, -9, -10, 18, 2.4, '#c8c2ae', 0.4)
      for (let k = 0; k < 4; k++) crown(c, [[0, -13 - k * 7, 6.4 - k * 1.2]], '#4e7a4a')
      dot(c, 0, -40, 1.6, '#d8b04a')
    },
    // harbour gull post with a life ring
    (c) => {
      for (const x of [-9, 9]) rod(c, [x, 0, x, -18], 3, '#8a7a72')
      rod(c, [-9, -13, 0, -9, 9, -13], 1.1, '#d8c8a4')
      orb(c, 0, -20, 7.4, 7.4, '#e8503e')
      dot(c, 0, -20, 3.8, '#8a94a8')
      for (const a of [0.4, 2, 3.5, 5.1]) dot(c, Math.cos(a) * 5.6, -20 + Math.sin(a) * 5.6, 1.4, '#fff6ea')
    },
    // dwarf cedar on a wet rock
    (c) => {
      poly(c, [-15, 0, -11, -8, -2, -11, 9, -8, 14, 0], '#4a5a62')
      poly(c, [-11, -8, -2, -11, 9, -8, 3, -6.6, -6, -6], '#6aa878', 0)
      rod(c, [0, -9, 3, -18, -3, -27], 2.2, '#6a5048')
      crown(c, [[-9, -26, 5], [-2, -30, 5.6], [7, -24, 5], [3, -34, 4.4]], '#3f7a68')
    },
  ],
  z: [
    // Kensington: an old car turned flower bed
    (c) => {
      for (const x of [-18, 18]) wheel(c, x, 6, '#5a5460')
      poly(c, [-31, -8, -30, -17, -16, -19, 25, -19, 31, -15, 31, -7, -31, -7], '#4a9ea8')
      poly(c, [-15, -19, -9, -31, 11, -31, 18, -19], '#4a9ea8')
      poly(c, [-12, -20, -7.6, -29, 0, -29, 0, -20], '#cfe6e4', 0.4)
      poly(c, [2, -20, 2, -29, 9.6, -29, 14.6, -20], '#cfe6e4', 0.4)
      flat(c, -30, -13, 60, 1.2, '#f2e2b4')
      for (const [x, y, k] of [[-22, -13.4, 0], [-4, -11, 1], [8, -14, 2], [24, -12, 0]] as const) {
        const col = ['#f0a8c0', '#f4d04a', '#fff4e0'][k]
        for (let q = 0; q < 5; q++) dot(c, x + Math.cos(q * 1.257) * 1.9, y + Math.sin(q * 1.257) * 1.9, 1.3, col)
        dot(c, x, y, 1, '#c85a3a')
      }
      orb(c, 29, -12, 1.8, 1.8, '#fff0b0', 0.4)
      flowers(c, -29, -19, 13, ['#e0503e', '#f4b43c', '#c878c0'])
      flowers(c, -10, -32, 21, ['#f4b43c', '#e0503e', '#fff2e0', '#c878c0'])
      flowers(c, 18, -20, 11, ['#c878c0', '#f4b43c', '#e0503e'])
      rod(c, [0, -34, -2, -46], 1.2, '#6a5040')
      crown(c, [[-5, -47, 5], [3, -48, 5], [-1, -54, 4.6]], '#6a9a4a')
    },
    // Queen Street: tram shelter with its lit map, a news box
    (c) => {
      for (const x of [-26, 22]) rod(c, [x, 0, x, -42], 1.7, '#4a4a58')
      flat(c, -25, -40, 46, 34, 'rgba(190,222,228,0.34)')
      box(c, -29, -46, 56, 4.4, '#c8322e')
      flat(c, -29, -42.2, 56, 0.9, '#fff2e0')
      box(c, 4, -37, 14, 21, '#fff0cc', 0.5)
      rod(c, [7, -33, 7, -26, 14, -26, 14, -20], 1.1, '#c8322e', false)
      rod(c, [6, -22, 10, -29, 16, -31], 0.9, '#3a78b0', false)
      box(c, -20, -12, 20, 2, '#b8804e', 0.4)
      for (const x of [-18, -3.4]) box(c, x, -10, 1.6, 10, '#4a4a58', 0.3)
      box(c, 32, -19, 11, 15, '#e0a030')
      flat(c, 33.6, -17, 7.6, 6, '#fff6e2')
      for (const x of [33, 40.6]) flat(c, x, -4, 1.2, 4, '#4a4a58')
    },
    // PATH: a wayfinding totem with four coloured squares and arrows, a noodle counter
    (c) => {
      box(c, -34, -58, 15, 58, '#4a4650')
      for (const [y, col, d] of [[-55, '#d8382e', 0], [-43, '#ee8a2c', 1], [-31, '#3a78c0', 2], [-19, '#f2c63a', 3]] as const) {
        box(c, -31.5, y, 10, 10, col, 0.4)
        const x = -26.5
        const q = y + 5
        const [ax, ay] = [[0, 1], [-1, 0], [0, -1], [1, 0]][d]
        rod(c, [x - ax * 3, q - ay * 3, x + ax * 3, q + ay * 3], 1.3, '#fffaf0', false)
        rod(c, [x + ax * 0.4 - ay * 2.4, q + ay * 0.4 - ax * 2.4, x + ax * 3, q + ay * 3, x + ax * 0.4 + ay * 2.4, q + ay * 0.4 + ax * 2.4], 1.3, '#fffaf0', false)
      }
      box(c, -12, -17, 46, 17, '#d8c4a0')
      for (let k = 0; k < 6; k++) flat(c, -11 + k * 7.6, -15, 5.6, 13, k % 2 ? '#c8443a' : '#e8d8b8')
      box(c, -14, -20, 50, 3.2, '#f8ecd2')
      box(c, -12, -48, 46, 10, '#b8342e')
      orb(c, 11, -43, 5, 2.6, '#fff0d0', 0.4)
      rod(c, [7, -46.6, 15, -44], 0.8, '#7a3a24', false)
      for (const x of [-11, 32]) rod(c, [x, -20, x, -38], 1.2, '#8a7a6a')
      for (const x of [-4, 10, 24]) {
        poly(c, [x - 4, -24, x + 4, -24, x + 2.6, -20, x - 2.6, -20], '#3f8a86', 0.4)
        orb(c, x, -24, 4, 1, '#f4d890', 0.3)
        steam(c, x - 2, -26)
      }
    },
    // distillery: a copper pot still with its swan neck, coil and dial
    (c) => {
      box(c, -22, -9, 34, 9, '#7a3c38')
      for (const y of [-6, -3]) flat(c, -22, y, 34, 0.6, '#4e2226')
      orb(c, -5, -21, 16, 13, '#d07a42')
      poly(c, [-10, -32, -7, -46, -3, -46, 0, -32], '#d07a42')
      rod(c, [-5, -46, -5, -56, 6, -60, 20, -52, 24, -40], 4.4, '#d88a50')
      rod(c, [-6, -46, -6, -55.6, 5, -59.6], 0.9, '#ffdcaa', false)
      flat(c, -20, -20.6, 30, 1.4, '#8a4626')
      for (let k = 0; k < 7; k++) dot(c, -18 + k * 4.4, -19.8, 0.7, '#ffd8a0')
      box(c, 17, -40, 16, 40, '#a8764a')
      for (const y of [-34, -20, -6]) flat(c, 17, y, 16, 1.5, '#4a3a3e')
      orb(c, -5, -26, 3.8, 3.8, '#fff2d4')
      rod(c, [-5, -26, -3, -28], 0.7, '#c8382e', false)
      steam(c, -16, -36)
    },
    // Casa Loma: a suit of armour in a pointed niche of stained glass
    (c) => {
      box(c, -23, -46, 46, 46, '#9a9484')
      poly(c, [-23, -46, 0, -72, 23, -46], '#9a9484')
      poly(c, [-17, -4, -17, -44, 0, -63, 17, -44, 17, -4], '#4a4a78')
      const tint = ['#b84a58', '#d8a040', '#4a88a8', '#5a9a70', '#8a5a9a']
      for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) poly(c, [-15 + k * 7.6, -34 + j * 8, -11.6 + k * 7.6, -38 + j * 8, -8.4 + k * 7.6, -34 + j * 8, -11.6 + k * 7.6, -30 + j * 8], tint[(j * 3 + k) % 5], 0.3)
      poly(c, [-6, -44, 0, -56, 6, -44, 0, -40], '#e0b04a', 0.4)
      const ST = '#b4bcc6'
      for (const x of [-4, 2]) box(c, x, -14, 3, 13, ST, 0.4)
      poly(c, [-6.6, -31, 7.6, -31, 5, -14, -4, -14], ST)
      orb(c, 0.5, -35, 4, 4.6, ST)
      flat(c, -1.6, -36, 5.4, 1.2, '#2a2a38')
      rod(c, [0.5, -39, -3, -44, -6, -41], 1.8, '#b8383e')
      for (const x of [-7.4, 8.4]) orb(c, x, -29, 2.8, 2.8, ST, 0.5)
      rod(c, [11, 0, 11, -44], 1.2, '#7a5236')
      poly(c, [9, -43, 11, -52, 13, -43], '#d8e0e6', 0.4)
    },
    // the tower: a coin telescope on the rail and a steel model under its red light
    (c) => {
      for (const x of [-34, -17, 0, 17, 34]) rod(c, [x, 0, x, -12], 1.3, '#9aa4b0')
      for (const y of [-12, -6.6]) rod(c, [-34, y, 34, y], 0.9, '#c8d0d8', false)
      rod(c, [-19, 0, -19, -20], 2.6, '#5a6a7c')
      orb(c, -19, -25, 6.4, 5.4, '#4a7ca8')
      poly(c, [-14, -28.6, -5, -31, -5, -24, -14, -22.6], '#4a7ca8')
      orb(c, -5, -27.5, 1.6, 3.6, '#cfe6ee', 0.4)
      poly(c, [11, 0, 15.4, -48, 18.6, -48, 23, 0], '#c8ccd2')
      poly(c, [9, -53, 12, -48, 22, -48, 25, -53], '#fbfaf4')
      box(c, 8, -57, 18, 4, '#6a7488', 0.5)
      poly(c, [15.8, -57, 16.4, -69, 17.6, -69, 18.2, -57], '#dcdfe2', 0.4)
      rod(c, [17, -69, 17, -80], 0.9, '#dcdfe2')
      dot(c, 17, -80.6, 1.5, '#f0483a')
    },
    // Niagara lookout: rail and coin viewer, three locked bins, blue raincoats on a rack
    (c) => {
      for (const [x, col, lean] of [[-26, '#6a7c88', 0], [-12, '#5a7a68', 0.1], [2, '#6a7c88', 0]] as const) {
        c.save()
        c.translate(x, 0)
        c.rotate(lean)
        poly(c, [-6, -17, 6, -17, 5, 0, -5, 0], col)
        for (const k of [-3, 0, 3]) flat(c, k - 0.3, -15, 0.7, 13, 'rgba(30,40,50,0.35)')
        poly(c, [-7, -17, -5.4, -21, 5.4, -21, 7, -17], '#8f9ca8')
        rod(c, [-2, -21, -1.6, -23, 1.6, -23, 2, -21], 0.9, '#4a5460', false)
        c.restore()
      }
      poly(c, [-10, -18.6, -9, -23.4, -5, -21.6, -4, -18.4], '#f0dcb0', 0.4)
      for (const x of [16, 38]) rod(c, [x, 0, x, -38], 1.3, '#8a7a6e')
      rod(c, [14, -38, 40, -38], 1.3, '#8a7a6e')
      for (const x of [18, 25, 32]) {
        poly(c, [x + 0.4, -36, x + 5, -36, x + 6.4, -15, x - 1, -15], '#4a8ed0')
        orb(c, x + 2.7, -35, 2.4, 2, '#6aa8e0', 0.4)
        flat(c, x + 2.4, -33, 0.6, 17, '#cfe6f6')
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- La Paz

const AGUAYO = ['#ec4a86', '#f49a3a', '#6a3c9c', '#38a894', '#f4d04a'] as const

/** striped woven cloth in a box, with small lozenges down the middle stripe */
function aguayo(c: Ctx, x: number, y: number, w: number, h: number) {
  poly(c, [x, y, x + w, y, x + w, y + h, x, y + h], AGUAYO[0], 0.5)
  const s = h / 7
  for (let k = 0; k < 7; k++) flat(c, x, y + k * s, w, s + 0.1, ['#ec4a86', '#f49a3a', '#6a3c9c', '#2a2040', '#6a3c9c', '#38a894', '#ec4a86'][k])
  for (let k = 2; k < w - 1; k += 4) poly(c, [x + k - 1.5, y + h / 2, x + k, y + h / 2 - s * 0.7, x + k + 1.5, y + h / 2, x + k, y + h / 2 + s * 0.7], '#f4d04a', 0)
  flat(c, x, y, w, 0.6, 'rgba(255,250,230,0.5)')
}

/** a brown bowler with its ribbon, brim centred on (x, y) */
function bowler(c: Ctx, x: number, y: number, k: number, col: string) {
  arch(c, x, y, 4.4 * k, 5.4 * k, col, 0.5)
  flat(c, x - 4.2 * k, y - 1.7 * k, 8.4 * k, 1.5 * k, '#2c2030')
  orb(c, x, y, 7 * k, 1.5 * k, col, 0.5)
}

const fern = (c: Ctx, x: number, y: number, k: number, col = '#5cab4e') => {
  for (const [dx, h] of [[-11, 7], [-7, 12], [-2.4, 15], [2.6, 15], [7.4, 12], [11, 7]] as const) {
    rod(c, [x, y, x + dx * 0.5 * k, y - h * 0.8 * k, x + dx * k, y - h * k], 1, col)
    for (const u of [0.4, 0.62, 0.84]) for (const s of [-1, 1]) rod(c, [x + dx * u * k * 0.9, y - h * u * k, x + dx * u * k * 0.9 + s * 2.2 * k, y - h * u * k - 1.4 * k], 0.8, col, false)
  }
}

const lapaz: CityScenes = {
  // herb seller of the Witches' Market: striped aguayo counter, sheaves of herbs, baskets of dried flowers, colour beads, incense
  s: (c) => {
    box(c, -21, -17, 42, 17, '#7a4030')
    aguayo(c, -21, -16, 42, 12)
    for (let k = 0; k < 14; k++) flat(c, -20.4 + k * 3, -4, 0.8, 2.6, AGUAYO[k % 5])
    box(c, -23, -20, 46, 3, '#a8643c')
    for (const [x, col, dt] of [[-16, '#d8a852', '#e86aa0'], [-5, '#c88c40', '#f4d04a'], [6, '#d8a852', '#8a6ac0']] as const) {
      poly(c, [x - 5, -24, x + 5, -24, x + 3.6, -20, x - 3.6, -20], col, 0.5)
      for (let k = 0; k < 5; k++) dot(c, x - 3.6 + k * 1.8, -24.8 - (k % 2), 1.4, dt)
    }
    poly(c, [13, -23, 20, -23, 18.6, -20, 14.4, -20], '#c86a3a', 0.4)
    steam(c, 16, -25)
    for (const x of [-21, 20]) rod(c, [x, -20, x, -44], 1.4, '#8a5638')
    rod(c, [-21, -41, 20, -41], 0.8, '#5a3424')
    for (const [x, col] of [[-15, '#7a9a4a'], [-8, '#a8a04c'], [-1, '#5a8a4e'], [12, '#8aa652']] as const) {
      poly(c, [x - 0.8, -40, x + 0.8, -40, x + 3.2, -31, x, -29.4, x - 3.2, -31], col, 0.4)
      flat(c, x - 1.6, -38, 3.2, 1.1, '#ec4a86')
    }
    for (let k = 0; k < 4; k++) dot(c, 6 + Math.sin(k) * 0.4, -39 + k * 2.6, 1.3, AGUAYO[k])
    awning(c, -25, -50, 50, 6, '#ec4a86', '#f8c04a', 9)
    for (let k = 0; k < 9; k += 3) poly(c, [-22 + k * 5.4, -50, -18.6 + k * 5.4, -50, -19.4 + k * 5.4, -44, -23.6 + k * 5.4, -44], '#6a3c9c', 0)
  },
  // iron colonial lamp with a geranium ring
  l: (c) => {
    ironPost(c, '#3c2a3e')
    lanternHead(c, '#3c2a3e', '#ffcf8a')
    rod(c, [-6, -26, 6, -26], 0.9, '#3c2a3e')
    for (const x of [-6, 6]) {
      poly(c, [x - 2.8, -26, x + 2.8, -26, x + 2, -22, x - 2, -22], '#c8643c', 0.4)
      flowers(c, x - 3.4, -26.6, 6.8, ['#ec4a62', '#f47a9a'])
    }
  },
  t: [
    // geraniums in tins on steps of a wooden stand
    (c) => {
      for (const [x, y, w] of [[-14, -5, 28], [-9, -13, 18], [-4, -21, 8]] as const) box(c, x, y, w, 2, '#8a5638', 0.4)
      for (const x of [-12, 11]) rod(c, [x, 0, x * 0.3, -22], 1, '#6a4030')
      for (const [x, y, col] of [[-10, -5, '#3a78b8'], [0, -5, '#e0a83a'], [10, -5, '#38a08c'], [-5, -13, '#c8443a'], [5, -13, '#7a5ab0'], [0, -21, '#e0a83a']] as const) {
        box(c, x - 2.8, y - 5, 5.6, 5, col, 0.4)
        flowers(c, x - 4, y - 6, 8, ['#ec3e62', '#f68aa8', '#ffe0e4'])
      }
    },
    // tall candle stand: iron rings of lit candles
    (c) => {
      box(c, -7, -2, 14, 2, '#5a4640', 0.4)
      rod(c, [0, -2, 0, -33], 1.4, '#5a4640')
      for (const [y, r, n] of [[-14, 12, 7], [-23, 8.4, 5], [-32, 4.4, 3]] as const) {
        orb(c, 0, y, r, 1.4, '#c8923a', 0.4)
        for (let k = 0; k < n; k++) {
          const x = -r + 1.4 + (k * (r * 2 - 2.8)) / (n - 1)
          flat(c, x - 0.8, y - 5, 1.6, 5, '#fff2d8')
          dot(c, x, y - 7, 2.4, 'rgba(255,214,120,0.35)')
          orb(c, x, y - 6.6, 0.9, 1.5, '#ffd05a', 0)
        }
      }
    },
    // station planter: white steel trough, ichu grass and pink kantuta bells
    (c) => {
      box(c, -13, -8, 26, 8, '#eef2f8')
      flat(c, -13, -5, 26, 1.6, '#e0333c')
      for (let k = 0; k < 9; k++) rod(c, [-10 + k * 2.5, -8, -12 + k * 3, -20 - (k % 3) * 4], 0.8, k % 2 ? '#d8bc5a' : '#a8a44a', false)
      for (const [x, y] of [[-7, -17], [1, -21], [8, -16]] as const) {
        rod(c, [x * 0.6, -8, x, y], 0.8, '#4e8a44', false)
        poly(c, [x - 1, y, x + 1, y, x + 2, y + 5.4, x - 2, y + 5.4], '#ec3e72', 0.4)
        flat(c, x - 1.8, y + 4.4, 3.6, 1.2, '#f8d04a')
      }
    },
    // stacked market bundles tied in aguayo, a tray of oranges on top
    (c) => {
      for (const [x, y, w, h, col] of [[-8, -7, 8, 7, '#2f6cc0'], [8, -7, 8, 7, '#ec7a3a'], [0, -19, 9, 6.4, '#ec4a86']] as const) {
        orb(c, x, y, w, h, col)
        rod(c, [x - w * 0.8, y - 2, x, y + 1, x + w * 0.8, y - 2], 0.9, '#f8d04a', false)
        rod(c, [x - 1.6, y - h - 1.4, x, y - h + 0.6, x + 1.8, y - h - 1.6], 1.3, col)
      }
      poly(c, [-9, -28, 9, -28, 7, -25, -7, -25], '#b87a44', 0.4)
      for (let k = 0; k < 5; k++) orb(c, -6 + k * 3, -29.4 - (k % 2), 1.9, 1.9, '#f49a2e', 0.3)
    },
    // two cacti between pale stones
    (c) => {
      const G = '#6a9a62'
      rod(c, [0, 0, 0, -31], 6, G)
      rod(c, [0, -11, -9, -12, -9, -22], 4, G)
      rod(c, [0, -15, 8.6, -16, 8.6, -27], 4, G)
      for (const x of [-1.6, 1.2]) rod(c, [x, -2, x, -31], 0.5, '#a8cc88', false)
      for (let y = -4; y > -32; y -= 4) for (const x of [-3.4, 3.2]) flat(c, x, y, 1.1, 0.6, '#fff2d0')
      orb(c, 0, -35, 2.4, 1.9, '#f47a9a', 0.4)
      orb(c, 8.6, -29.6, 1.6, 1.3, '#f8d04a', 0.4)
      poly(c, [-18, 0, -15, -6, -8, -5, -6, 0], '#d8bc90', 0.5)
      poly(c, [7, 0, 9, -4, 15, -5, 18, 0], '#e4cca0', 0.5)
    },
    // tree fern dripping over the road
    (c) => {
      rod(c, [0, 0, 1, -14, -1, -26], 3.4, '#5a4434')
      for (let y = -3; y > -25; y -= 3.4) flat(c, -1.8, y, 3.4, 0.8, '#8a6a4a')
      for (const [dx, dy] of [[-19, 6], [-15, -3], [-8, -11], [2, -14], [11, -10], [17, -2], [20, 7]] as const) {
        rod(c, [-1, -26, -1 + dx * 0.55, -31 + dy * 0.6, -1 + dx, -26 + dy], 1.5, '#4f9a48')
        for (const u of [0.45, 0.65, 0.85]) rod(c, [-1 + dx * u, -29 + dy * u * 0.8, -1 + dx * u + 1.4, -25 + dy * u * 0.8], 0.9, '#7ac05a', false)
      }
      fern(c, 13, 0, 0.5)
    },
    // terrace agave in a whitewashed pot
    (c) => {
      poly(c, [-8, -10, 8, -10, 6, 0, -6, 0], '#f2e6ee')
      flat(c, -7.6, -7, 15.2, 1.6, '#ec4a86')
      for (const [dx, h] of [[-15, 17], [-9, 25], [0, 30], [9, 25], [15, 17]] as const) poly(c, [-2.2 + dx * 0.16, -10, dx, -h, 2.2 + dx * 0.16, -10], '#5aa090', 0.5)
      for (const [dx, h] of [[-9, 25], [0, 30]] as const) rod(c, [dx * 0.16 - 0.8, -11, dx * 0.9, -h + 3], 0.6, '#bce4cc', false)
    },
  ],
  z: [
    // hat maker's window under a carved balcony of geraniums
    (c) => {
      box(c, -26, -40, 52, 40, '#e8b08a')
      poly(c, [-22, -40, -12, -40, -16, -30, -24, -26], '#d08a68', 0)
      box(c, -21, -29, 42, 21, '#5a3040', 0.5)
      flat(c, -20, -28, 40, 19, '#f6cf94')
      flat(c, -20, -18.6, 40, 1.4, '#8a5638')
      for (const [x, y, col] of [[-13, -19.6, '#6a4030'], [0, -19.6, '#2e2834'], [13, -19.6, '#9a7050'], [-7, -9.4, '#2e2834'], [7, -9.4, '#6a4030']] as const) bowler(c, x, y, 0.82, col)
      box(c, -29, -44, 58, 4, '#8a4e34')
      for (let k = 0; k < 11; k++) {
        rod(c, [-26 + k * 5.2, -44, -26 + k * 5.2, -54], 1.5, '#a8643c')
        dot(c, -26 + k * 5.2, -49, 1.5, '#a8643c')
      }
      box(c, -29, -56.6, 58, 2.8, '#8a4e34', 0.5)
      flowers(c, -28, -58, 56, ['#ec3e62', '#f68aa8', '#ec3e62', '#fff0e8'])
      // hanging sign: a bowler
      rod(c, [26, -36, 37, -36], 1, '#3c2a3e')
      rod(c, [35, -36, 35, -33], 0.6, '#3c2a3e')
      orb(c, 35, -26.6, 7.4, 6.6, '#f8e8c8', 0.5)
      bowler(c, 35, -24.4, 0.66, '#4a3038')
    },
    // San Francisco: a carved doorway: puma and parrot reliefs, grapes, pine cones, a sun rosette
    (c) => {
      const S = '#d0a67c'
      for (const s of [-1, 1]) {
        box(c, s * 21 - 6, -46, 12, 46, S)
        for (let k = 0; k < 6; k++) orb(c, s * 21, -5 - k * 7, 4.2, 3, k % 2 ? '#e0bc92' : '#c0946c', 0.4)
        box(c, s * 21 - 8, -50, 16, 4.4, '#e4c298', 0.5)
        orb(c, s * 21, -54.6, 3.2, 4.4, '#c89a64', 0.5)
        for (const [dx, dy] of [[-1.2, -53], [1.2, -53], [0, -55], [0, -57]] as const) dot(c, s * 21 + dx, dy, 0.7, '#f0d4a0')
      }
      box(c, -15, -40, 30, 40, S)
      poly(c, [-10, 0, -10, -22, -6, -30, 0, -33, 6, -30, 10, -22, 10, 0], '#5a3238')
      for (const x of [-9, 0.6]) box(c, x, -21, 8.4, 21, '#7e4a32', 0.4)
      for (let y = -18; y < -2; y += 5) for (const x of [-7, -3.4, 2.8, 6.4]) dot(c, x, y, 0.8, '#f0c464')
      poly(c, [-15, -40, 0, -62, 15, -40], '#dcb68c')
      orb(c, 0, -46, 6, 6, '#f0cc84', 0.5)
      for (let k = 0; k < 10; k++) rod(c, [Math.cos(k * 0.628) * 3.4, -46 + Math.sin(k * 0.628) * 3.4, Math.cos(k * 0.628) * 5.4, -46 + Math.sin(k * 0.628) * 5.4], 0.8, '#a8703e', false)
      dot(c, 0, -46, 2, '#a8703e')
      // puma left, parrot right, in low relief
      rod(c, [-13, -32, -9.4, -35, -6.6, -35], 2.2, '#a87850', false)
      dot(c, -6.4, -36, 1.6, '#a87850')
      rod(c, [12.6, -30, 10, -35, 8.4, -36], 2.2, '#8a9a5c', false)
      dot(c, 8.4, -36.6, 1.5, '#8a9a5c')
    },
    // Mi Teleferico: a stopped cabin on its rail, half red half white, a turnstile
    (c) => {
      box(c, -38, -3, 76, 3, '#c8d2e0', 0.5)
      for (const x of [-34, 34]) rod(c, [x, -3, x, -66], 2.2, '#eef2f8')
      box(c, -38, -70, 76, 4.4, '#eef2f8')
      flat(c, -37, -67.4, 74, 1.1, '#e0333c')
      rod(c, [-6, -66, -6, -52], 1.6, '#7a889c')
      for (const x of [-10, -2]) orb(c, x, -65, 2, 2, '#9aa8bc', 0.4)
      const S = (y: number, h: number, i: number, col: string) => {
        c.beginPath()
        c.roundRect(-24 + i, y, 36 - i * 2, h, 9 - i)
        c.strokeStyle = deep(col.startsWith('rgba') ? '#7ab0cc' : col)
        c.lineWidth = 1.2
        c.stroke()
        c.fillStyle = col
        c.fill()
      }
      S(-52, 47, 0, '#e0333c')
      S(-47, 30, 2.4, 'rgba(216,240,250,0.95)')
      flat(c, -7, -47, 1.6, 40, '#a8242c')
      poly(c, [-20, -44, -14, -44, -18, -20, -21, -20], 'rgba(255,255,255,0.6)', 0)
      flat(c, -22, -12, 32, 2.2, '#fff2e4')
      box(c, 21, -19, 6, 16, '#8a98ac')
      for (const a of [-0.4, 0.5, 1.4]) rod(c, [21, -15, 21 - Math.cos(a) * 7, -15 + Math.sin(a) * 7], 1.1, '#e8eef6')
      dot(c, 24, -17, 1.3, '#4cc07a')
    },
    // El Alto: a cholet doorway with mirrored lozenges, a roof hoop and a hat sign
    (c) => {
      box(c, -27, -52, 54, 52, '#2e9c84')
      poly(c, [-27, -52, -18, -52, -18, -60, -8, -60, -8, -67, 8, -67, 8, -60, 18, -60, 18, -52, 27, -52], '#f2b43a')
      orb(c, 0, -60, 4, 4, '#e8503e', 0.5)
      for (const x of [-17, 17]) {
        poly(c, [x - 9, -35, x, -48, x + 9, -35, x, -22], '#f07a2e', 0.5)
        poly(c, [x - 6, -35, x, -44, x + 6, -35, x, -26], '#8ad4ea', 0.4)
        poly(c, [x - 6, -35, x, -44, x, -26], '#dcf6fa', 0)
      }
      poly(c, [-7, 0, -7, -34, 0, -44, 7, -34, 7, 0], '#c83c7c')
      poly(c, [-4.6, 0, -4.6, -32, 0, -39, 4.6, -32, 4.6, 0], '#3c2a50', 0.4)
      flat(c, -4, -31, 2.6, 30, '#6a8ac0')
      for (const y of [-18, -11, -4]) for (const x of [-23, -16, 12, 19]) poly(c, [x, y, x + 2.4, y - 3, x + 4.8, y, x + 2.4, y + 3], y === -11 ? '#f2b43a' : '#e8503e', 0.3)
      flat(c, -27, -20.6, 18, 1.4, '#f2b43a')
      flat(c, 9, -20.6, 18, 1.4, '#f2b43a')
      rod(c, [-36, 0, -36, -44], 1.4, '#4a4458')
      c.beginPath()
      c.arc(-36, -52, 8, 0, Math.PI * 2)
      c.lineWidth = 2.6
      c.strokeStyle = '#7a2016'
      c.stroke()
      c.lineWidth = 1.4
      c.strokeStyle = '#f07a2e'
      c.stroke()
      for (const x of [-41, -36, -31]) rod(c, [x, -46, x + 1, -39], 0.6, '#fff2e0', false)
    },
    // Valle de la Luna: a cluster of fluted clay spires with a condor's perch
    (c) => {
      for (const [x, w, h, col] of [[-26, 11, 34, '#d8ba8c'], [22, 13, 44, '#d2b080'], [-9, 14, 62, '#e8cfa0'], [9, 10, 50, '#dec294']] as const) {
        poly(c, [x - w, 0, x - w * 0.62, -h * 0.5, x - w * 0.26, -h * 0.92, x, -h, x + w * 0.3, -h * 0.9, x + w * 0.6, -h * 0.46, x + w, 0], col)
        poly(c, [x + w * 0.1, -h * 0.94, x + w * 0.3, -h * 0.9, x + w * 0.6, -h * 0.46, x + w, 0, x + w * 0.3, 0], '#a88660', 0)
        for (const u of [-0.5, -0.1, 0.34]) rod(c, [x + w * u * 0.3, -h * 0.84, x + w * u, -2], 0.8, '#8e6c50', false)
        for (const y of [0.3, 0.55]) rod(c, [x - w * (0.84 - y * 0.6), -h * y, x + w * (0.7 - y * 0.6), -h * y + 1], 0.7, 'rgba(255,244,212,0.6)', false)
      }
      flat(c, -34, -1.4, 68, 1.4, '#c8a878')
    },
    // Yungas: a mossy milestone heap with flowers, a road mirror, a waterfall thread
    (c) => {
      poly(c, [-30, 0, -26, -22, -14, -40, 0, -44, 6, -26, 12, 0], '#54665a')
      poly(c, [-26, -22, -14, -40, 0, -44, -4, -36, -14, -28, -18, -16], '#7cb05c', 0)
      flat(c, -8, -38, 3.4, 38, 'rgba(206,238,240,0.85)')
      flat(c, -4, -30, 1.4, 30, 'rgba(240,252,250,0.8)')
      fern(c, -20, -12, 0.7)
      fern(c, 4, -4, 0.7, '#4a9a52')
      flowers(c, -30, -1, 18, ['#ec4a86', '#f8d04a', '#fff0e8'])
      rod(c, [24, 0, 24, -34], 1.6, '#d8d0c4')
      orb(c, 24, -42, 9, 8, '#e8503e')
      orb(c, 24, -42, 7, 6.2, '#cfe6e2', 0.3)
      poly(c, [18.6, -40, 24, -45, 30, -39, 24, -37.4], '#6aa06a', 0)
    },
    // Killi Killi: white arches over the lights of the valley, a coin telescope
    (c) => {
      for (const x of [-26, 0, 26]) box(c, x - 3.4, -44, 6.8, 44, '#f2e8f2')
      for (const x of [-13, 13]) {
        c.beginPath()
        c.moveTo(x - 13, -34)
        c.lineTo(x - 13, -50)
        c.lineTo(x + 13, -50)
        c.lineTo(x + 13, -34)
        c.lineTo(x + 9.6, -34)
        c.arc(x, -34, 9.6, 0, Math.PI, true)
        c.closePath()
        c.fillStyle = '#f2e8f2'
        c.fill()
      }
      box(c, -34, -54, 68, 5, '#fffaf6')
      for (let k = 0; k < 8; k++) box(c, -31 + k * 8.4, -58, 3.4, 4, '#f2e8f2', 0.4)
      box(c, -30, -12, 60, 2.4, '#fffaf6', 0.5)
      for (let k = 0; k < 9; k++) rod(c, [-27 + k * 6.7, -10, -27 + k * 6.7, 0], 1.4, '#dccce0')
      rod(c, [13, -12, 13, -19], 1.6, '#4a5a7c')
      rod(c, [8, -20, 19, -24], 4, '#4a7ab0')
      rod(c, [-28, -31, -13, -26, 0, -31, 13, -26, 28, -31], 0.6, '#4a3050', false)
      for (const [x, y] of [[-20, -28.6], [-13, -26], [-6, -28.6], [6, -28.6], [20, -28.6]] as const) {
        dot(c, x, y + 1.6, 2.6, 'rgba(255,214,130,0.4)')
        dot(c, x, y + 1.6, 1.3, '#ffe6a0')
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Ulaanbaatar

const SILK = '#2c78d0'

/** blue silk scarves tied at (x, y), blown to the right */
function khadag(c: Ctx, x: number, y: number, len: number, col = SILK) {
  poly(c, [x, y - 1.4, x + len * 0.5, y + len * 0.1, x + len, y - len * 0.04, x + len * 0.94, y + len * 0.2, x + len * 0.46, y + len * 0.34, x, y + 1.6], col, 0.4)
  rod(c, [x + 1, y, x + len * 0.5, y + len * 0.2, x + len * 0.9, y + len * 0.08], 0.7, '#a8d4fa', false)
}

/** heap of field stones standing on y = 0 */
function cairn(c: Ctx, x: number, w: number, h: number, cols: readonly string[]) {
  const rows = Math.max(2, Math.round(h / 5))
  for (let r = 0; r < rows; r++) {
    const half = w * (1 - r / rows)
    const n = Math.max(1, Math.round((half * 2) / 6.4))
    for (let k = 0; k < n; k++) orb(c, x + (n === 1 ? 0 : -half + 3 + (k * (half * 2 - 6)) / (n - 1)), -2.6 - (r * h) / rows, 3.9, 3, cols[(r * 2 + k) % cols.length], 0.5)
  }
}

const saxaul = (c: Ctx, k: number) => {
  rod(c, [0, 0, -2 * k, -10 * k, 3 * k, -18 * k, 1 * k, -27 * k], 3 * k, '#8a6248')
  rod(c, [-1 * k, -9 * k, -10 * k, -17 * k, -14 * k, -26 * k], 1.8 * k, '#8a6248')
  rod(c, [3 * k, -18 * k, 11 * k, -23 * k, 15 * k, -31 * k], 1.6 * k, '#8a6248')
  for (const [x, y] of [[-14, -27], [-10, -20], [1, -29], [-4, -25], [14, -32], [9, -25], [6, -32]] as const)
    for (const d of [-3, 0, 3.4]) rod(c, [x * k, y * k, (x + d + 1.4) * k, (y - 6) * k], 0.9 * k, d ? '#9aa85c' : '#c0c878', false)
}

const ulanbator: CityScenes = {
  // milk seller: felt-roofed cart, churns, wooden bowls of curd, blue silk at the corner
  s: (c) => {
    wheel(c, -14, 5, '#c8562a')
    wheel(c, 14, 5, '#c8562a')
    box(c, -21, -19, 42, 13, '#d8662e')
    for (let k = 0; k < 4; k++) {
      const x = -15.6 + k * 10.4
      poly(c, [x - 4, -12.6, x, -16.6, x + 4, -12.6, x, -8.6], '#f2c650', 0.4)
      dot(c, x, -12.6, 1.3, SILK)
    }
    box(c, -23, -21.6, 46, 2.8, '#a8703e')
    for (const [x, h] of [[-16, 12], [-7.6, 9]] as const) {
      poly(c, [x - 3.6, -21.6, x - 3.6, -21.6 - h * 0.66, x - 2, -21.6 - h, x + 2, -21.6 - h, x + 3.6, -21.6 - h * 0.66, x + 3.6, -21.6], '#c4ccd6', 0.5)
      flat(c, x - 2.6, -21 - h * 0.66, 1.1, h * 0.56, '#f6fafc')
      box(c, x - 2.6, -23.4 - h, 5.2, 2, '#8a96a8', 0.4)
    }
    for (const x of [2, 11]) {
      poly(c, [x - 4.4, -26, x + 4.4, -26, x + 2.8, -21.6, x - 2.8, -21.6], '#8a5230', 0.5)
      orb(c, x, -26.4, 4, 1.7, '#fff6e0', 0.4)
    }
    box(c, 15.6, -24.4, 5.6, 2.8, '#fff0cc', 0.4)
    for (const x of [-21, 20]) rod(c, [x, -21, x, -42], 1.4, '#8a5230')
    // felt roof: domed, belted with rope, blue cloud hem
    poly(c, [-26, -41, -15, -52, 15, -52, 26, -41], '#fbf4e4')
    poly(c, [6, -52, 15, -52, 26, -41, 13, -41], '#d2c8bc', 0)
    box(c, -26.6, -42, 53.2, 4.4, SILK, 0.5)
    for (let k = 0; k < 8; k++) arch(c, -23 + k * 6.6, -38.4, 2.4, 2, '#fbf4e4', 0)
    rod(c, [-20, -46.6, 20, -46.6], 0.8, '#c89e68', false)
    box(c, -4, -54, 8, 2.4, '#8a5230', 0.4)
    khadag(c, 21, -36, 15)
  },
  // red lacquer post, green eave, a white felt globe with a red band
  l: (c) => {
    box(c, -3.4, -2.6, 6.8, 2.6, '#8a8e9c', 0.4)
    rod(c, [0, -3, 0, -29], 2, '#b03a2c')
    for (const y of [-9, -23]) box(c, -1.8, y, 3.6, 1.6, '#e8b848', 0.3)
    orb(c, 0, -35, 4.6, 4.8, '#ffe6b0', 0.5)
    flat(c, -4.4, -35.8, 8.8, 1.3, '#c8382e')
    poly(c, [-7.6, -40, -4.6, -39.2, 4.6, -39.2, 7.6, -40, 3.4, -43.4, -3.4, -43.4], '#2f8a5c', 0.5)
    dot(c, 0, -44.6, 1.2, '#e8b848')
    khadag(c, 1, -27, 9)
  },
  t: [
    // clipped larch in a granite planter
    (c) => {
      box(c, -9, -8, 18, 8, '#c4ccd6')
      flat(c, -9, -4.6, 18, 1.4, SILK)
      rod(c, [0, -8, 0, -14], 1.8, '#6a4a38')
      for (let k = 0; k < 5; k++) poly(c, [-(9.6 - k * 1.7), -12 - k * 6, 0, -22 - k * 6, 9.6 - k * 1.7, -12 - k * 6], k % 2 ? '#5a946e' : '#4a8260', 0.5)
      for (let k = 0; k < 4; k++) rod(c, [-6 + k * 1.4, -13.4 - k * 6, -1, -19 - k * 6], 0.8, '#a4cc9a', false)
    },
    // incense burner: bronze tripod with a pagoda lid
    (c) => {
      const B = '#a8743a'
      for (const x of [-7, 0, 7]) rod(c, [x * 0.8, -9, x, 0], 2.2, B)
      orb(c, 0, -13, 10.4, 6.6, B)
      flat(c, -9.6, -15, 19.2, 1.4, '#e8bc68')
      for (const s of [-1, 1]) rod(c, [s * 9.6, -16, s * 13, -21, s * 9.6, -23], 1.4, B)
      poly(c, [-10, -19, -7, -22, 7, -22, 10, -19], '#c08a48')
      box(c, -5, -28, 10, 6, B, 0.5)
      for (const x of [-3, 0, 3]) dot(c, x, -25, 1, '#ffb04a')
      poly(c, [-8.6, -28, -3.4, -32, 3.4, -32, 8.6, -28], '#c08a48')
      dot(c, 0, -33.4, 1.6, '#f0cc74')
      steam(c, 3, -36)
    },
    // bare willow under ice, wrapped in felt, a sledge
    (c) => {
      rod(c, [0, 0, -1, -14, 1, -24], 2.6, '#6a5a5c')
      for (const p of [[0, -15, -8, -26, -11, -34], [0, -18, 8, -28, 13, -33], [1, -24, -2, -34, -1, -42], [1, -23, 6, -34, 7, -40]]) rod(c, p, 1.2, '#6a5a5c')
      for (const [x, y] of [[-11, -34], [-6.4, -24.6], [13, -33], [-1, -42], [7, -40], [6, -26]] as const) {
        dot(c, x, y, 1.6, '#eaf6fc')
        poly(c, [x - 0.6, y + 1, x + 0.6, y + 1, x, y + 5], '#b8e0f0', 0)
      }
      box(c, -2.6, -9, 5.4, 6, '#f2ead8', 0.4)
      orb(c, 0, -0.8, 13, 2, '#f4fafe', 0.4)
      rod(c, [9, -1, 24, -1, 26, -5], 1.2, '#c8562a')
      box(c, 10, -7, 13, 2, '#a8703e', 0.4)
      for (const x of [12, 21]) rod(c, [x, -5, x, -1.6], 1, '#a8703e')
    },
    // Naadam: a stretched hide target on a frame with two arrows stuck in the straw
    (c) => {
      for (const x of [-12, 12]) rod(c, [x * 1.3, 0, x, -36], 1.7, '#8a5a34')
      rod(c, [-14, -34, 14, -34], 1.5, '#8a5a34')
      poly(c, [-10, -31, 10, -31, 11.6, -8, 6, -5, -6, -5, -11.6, -8], '#e0bc84')
      for (const [r, col] of [[8.6, '#c8382e'], [6, '#fff4dc'], [3.4, SILK]] as const) orb(c, 0, -19, r, r * 1.05, col, 0.3)
      for (const [x, y] of [[-3, -22], [4.4, -15]] as const) {
        rod(c, [x, y, x - 11, y - 3.4], 0.9, '#6a4030', false)
        poly(c, [x - 11, y - 3.4, x - 13.6, y - 6, x - 9.4, y - 3.6, x - 13.6, y - 2], '#fff4dc', 0.3)
      }
    },
    // feather grass and yellow poppies round a grey stone
    (c) => {
      orb(c, 4, -5, 11, 6, '#8e8e92')
      orb(c, 8, -10, 5, 3, '#a8a8a4', 0.5)
      for (let k = 0; k < 15; k++) {
        const x = -16 + k * 2.3
        const h = 15 + ((k * 7) % 5) * 3.6
        rod(c, [x, 0, x + h * 0.2, -h * 0.6, x + h * 0.6, -h], 0.8, k % 3 ? '#b0a248' : '#8c8a3c', false)
        if (k % 2) rod(c, [x + h * 0.38, -h * 0.8, x + h * 0.66, -h * 1.05], 1.6, '#f4e6b0', false)
      }
      for (const [x, y] of [[-11, -12], [-3, -16], [13, -14]] as const) {
        rod(c, [x - 1, 0, x, y], 0.8, '#6a8a3c', false)
        orb(c, x, y, 2.5, 2, '#ffd238', 0.4)
        dot(c, x, y, 0.8, '#e8862a')
      }
    },
    // saxaul bush on its sand knoll
    (c) => {
      poly(c, [-20, 0, -11, -4.6, 2, -6, 13, -4, 21, 0], '#e8b468', 0.5)
      c.save()
      c.translate(0, -4)
      saxaul(c, 1)
      c.restore()
    },
    // Terelj: a wind-bent larch on a mossy boulder
    (c) => {
      orb(c, 0, -5, 15, 7, '#b08c84')
      poly(c, [-12, -8, -4, -12, 6, -11.6, 12, -7, 4, -7.4, -5, -7], '#7a9e54', 0)
      rod(c, [-1, -11, 1, -23, 7, -34], 2.4, '#6a4a3c')
      crown(c, [[3, -24, 5], [10, -28, 5.4], [6, -34, 5.4], [14, -35, 4.4], [10, -41, 4]], '#5a9264')
    },
  ],
  z: [
    // kite seller at the great square: eagle, fish and lozenge kites on a pole rack
    (c) => {
      for (const x of [-24, 24]) rod(c, [x, 0, x, -58], 1.5, '#8a5230')
      for (const y of [-56, -32]) rod(c, [-26, y, 26, y], 1.1, '#8a5230')
      const kite = (x: number, y: number, a: string, b: string) => {
        poly(c, [x - 8, y, x, y - 9, x + 8, y, x, y + 11], a, 0.5)
        poly(c, [x, y - 9, x + 8, y, x, y], b, 0)
        poly(c, [x - 8, y, x, y, x, y + 11], b, 0)
        for (let k = 0; k < 3; k++) poly(c, [x + k * 1.4, y + 13 + k * 3.4, x - 2 + k * 1.4, y + 11.4 + k * 3.4, x - 2 + k * 1.4, y + 14.6 + k * 3.4], k % 2 ? b : a, 0)
      }
      kite(-14, -44, '#e0463a', '#ffe0a0')
      kite(13, -21, '#2f8a5c', '#f4d050')
      // eagle
      poly(c, [2, -46, 9, -51, 22, -47, 19, -41, 11, -42, 10, -36, 14, -31, 6, -31, 8, -37, 6, -42, -1, -42], '#9c6636', 0.5)
      poly(c, [10, -50, 13, -50, 12, -53.6, 9.6, -53], '#fff0c8', 0.4)
      poly(c, [-22, -22, -14, -28, -3, -25, 2, -29, 1, -19, -3, -22, -14, -17], SILK, 0.5)
      dot(c, -16, -23, 1.4, '#fff8e8')
      for (const x of [-11, -7]) rod(c, [x, -25.4, x + 1.4, -22.6, x, -19.6], 0.7, '#a8d4fa', false)
      box(c, -10, -6, 20, 6, '#a8703e', 0.5)
      for (const [x, col] of [[-6, '#e0463a'], [0, '#f4d050'], [6, SILK]] as const) orb(c, x, -7.6, 2.6, 2.2, col, 0.4)
      khadag(c, 25, -54, 13)
    },
    // Gandan: prayer wheel gallery under a green eave
    (c) => {
      box(c, -34, -5, 68, 5, '#c8b8a4')
      for (const x of [-31, 0, 31]) box(c, x - 2, -44, 4, 39, '#b03a2c')
      for (const x of [-15.6, 15.6]) for (const d of [-7, 7]) {
        const q = x + d
        rod(c, [q, -8, q, -38], 1, '#5a3424')
        box(c, q - 5, -32, 10, 20, '#e0ac48')
        flat(c, q - 5, -28.6, 10, 1.6, '#b03a2c')
        flat(c, q - 5, -17, 10, 1.6, '#b03a2c')
        for (const k of [-2.6, 0, 2.6]) dot(c, q + k, -22, 0.9, '#9a5a24')
        orb(c, q, -10, 1.8, 1.4, '#8a5230', 0.4)
      }
      box(c, -34, -45, 68, 5, SILK, 0.5)
      for (let k = 0; k < 11; k++) dot(c, -30 + k * 6, -42.6, 1.1, '#f6d474')
      poly(c, [-44, -50, -37, -45, 37, -45, 44, -50, 33, -58, -33, -58], '#2f8a5c')
      for (let k = 0; k < 15; k++) flat(c, -34 + k * 4.9, -57.4, 0.8, 12, '#1f6242')
      poly(c, [-36, -51.4, -30, -57.6, -10, -57.6, -14, -51.4], 'rgba(180,232,180,0.35)', 0)
      flat(c, -38, -46, 76, 1.2, '#e8b848')
      box(c, -5, -61, 10, 3.4, '#e8b848', 0.5)
      poly(c, [-1.6, -61, 0, -69, 1.6, -61], '#f6d474', 0.4)
    },
    // Zaisan: ring wall with a sun mosaic, a fire bowl at its foot
    (c) => {
      box(c, -36, -5, 72, 5, '#aab6c2')
      for (const x of [-30, 30]) box(c, x - 3, -40, 6, 36, '#c4ced8')
      c.beginPath()
      c.ellipse(0, -46, 38, 14, 0, 0, Math.PI * 2)
      c.ellipse(0, -46, 31, 8, 0, Math.PI * 2, 0, true)
      c.fillStyle = '#d6dee6'
      c.strokeStyle = '#4a5868'
      c.lineWidth = 1.4
      c.stroke()
      c.fill()
      // mosaic band: sun, waves, steppe flowers
      for (let k = 0; k < 26; k++) {
        const a = Math.PI * (0.03 + (k / 25) * 0.94)
        const [x, y] = [Math.cos(a) * 34.6, -46 + Math.sin(a) * 11]
        poly(c, [x - 1.8, y - 1.8, x + 1.8, y - 1.8, x + 1.8, y + 1.8, x - 1.8, y + 1.8], ['#e8a03a', '#d8503e', '#3a86c8', '#f6d474', '#4aa88a'][k % 5], 0.2)
      }
      orb(c, 0, -34.6, 5, 4.4, '#ffd052', 0.4)
      poly(c, [-12, -13, 12, -13, 7, -5, -7, -5], '#5a5464')
      flat(c, -12, -14, 24, 1.8, '#8a8698')
      poly(c, [-8, -14, -6, -22, -3, -18, 0, -29, 4, -19, 7, -22, 8, -14], '#f07a2e', 0.4)
      poly(c, [-4, -14, -1, -22, 3, -16, 4, -14], '#ffe07a', 0)
      for (const x of [-24, 20]) orb(c, x, -5.6, 6, 1.6, '#f4fafe', 0)
    },
    // Naadam: horsetail standards, archer's tent, a row of prize saddles
    (c) => {
      poly(c, [-6, 0, 2, -30, 17, -44, 32, -30, 40, 0], '#f8f2e2')
      for (const p of [[2, -30, 9, -37, 8, 0, -1, 0], [25, -37, 32, -30, 35, 0, 26, 0]]) poly(c, p, SILK, 0)
      poly(c, [12, 0, 17, -24, 22, 0], '#5a3a34', 0.4)
      for (let k = 0; k < 7; k++) poly(c, [1 + k * 4.4, -30, 5.4 + k * 4.4, -30, 3.2 + k * 4.4, -26.4], '#c8382e', 0)
      rod(c, [17, -44, 17, -54], 1, '#8a5a34')
      poly(c, [17, -54, 28, -51, 17, -48], '#f2c650', 0.4)
      for (const [x, h, col] of [[-33, 62, '#fff4e4'], [-24, 70, '#fff4e4'], [-15, 62, '#fff4e4']] as const) {
        rod(c, [x, 0, x, -h], 1.4, '#a85a32')
        poly(c, [x - 0.8, -h - 6, x, -h - 10, x + 0.8, -h - 6, x + 1.8, -h - 1, x - 1.8, -h - 1], '#f0c860', 0.4)
        box(c, x - 3.4, -h - 1.4, 6.8, 2, '#c8382e', 0.4)
        poly(c, [x - 3.6, -h + 0.6, x + 3.6, -h + 0.6, x + 6.4, -h + 15, x + 3.4, -h + 20, x + 1, -h + 16, x - 1, -h + 21, x - 3, -h + 16], col, 0.4)
        rod(c, [x - 1, -h + 2, x + 0.6, -h + 14], 0.7, '#c8b8a4', false)
      }
      rod(c, [-36, -10, -10, -10], 1.4, '#8a5a34')
      for (const [x, col] of [[-30, '#c8382e'], [-19, '#2f8a5c']] as const) {
        poly(c, [x - 6, -10, x - 5, -16, x - 2, -12.6, x + 2, -12.6, x + 5, -17, x + 6, -10, x + 3, -4, x - 3, -4], col, 0.5)
        dot(c, x, -8, 1.2, '#f2c650')
      }
    },
    // Hustai: outcrop with a wild horse on the watch
    (c) => {
      poly(c, [-38, 0, -32, -14, -20, -22, -6, -20, 8, -26, 24, -16, 36, 0], '#8c8a92')
      poly(c, [-32, -14, -20, -22, -6, -20, 8, -26, 2, -16, -14, -14, -26, -6], '#b4b0ac', 0)
      for (const p of [[-14, -14, -10, -4], [8, -24, 14, -10, 12, -2], [-26, -8, -24, -2]]) rod(c, p, 0.8, '#5e5c68', false)
      const F = '#cf9a5c'
      for (const [x, l] of [[-5, 0], [-2, 1], [9, 0], [12, 1]] as const) rod(c, [x, -30, x + (l ? 0.6 : -0.4), -21 - (x > 5 ? 3 : 0)], 2.2, l ? '#5a3a30' : '#7a5240')
      orb(c, 3.6, -33.6, 11, 6, F)
      poly(c, [9, -36, 15, -47, 19.6, -44, 14.4, -31], F)
      poly(c, [14, -48, 18.4, -48.6, 25, -42, 23.4, -39.6, 19.4, -40.6, 15, -43.4], F, 0.5)
      dot(c, 23.6, -41, 1.5, '#f2e0c4')
      for (let k = 0; k < 6; k++) rod(c, [9 + k * 1.1, -38.4 - k * 1.8, 6.6 + k * 1.1, -40.4 - k * 1.9], 1.7, '#4a2e28', false)
      rod(c, [-7, -36, -12, -32, -12, -24], 2, '#4a2e28')
      dot(c, 18.6, -45, 0.8, '#2a1c20')
      orb(c, 1, -30.4, 7, 2, '#f0d4a4', 0)
      flowers(c, -36, -1, 20, ['#ffd238', '#fff2c0', '#ffd238'], '#8c9a44')
    },
    // Gobi: ribs and skull of a great lizard in the sand, a nest of eggs
    (c) => {
      poly(c, [-42, 0, -28, -5, -4, -7.4, 20, -5, 42, 0], '#e8b468', 0.5)
      const B = '#f6e8ca'
      rod(c, [-30, -10, -16, -22, 0, -24, 14, -16, 24, -8], 2.8, B)
      for (const [x, y, h] of [[-18, -21, 15], [-11, -23, 18], [-4, -24, 19], [3, -23, 17], [10, -19, 13]] as const) {
        rod(c, [x, y, x + 6, y + h * 0.4, x + 3, y + h], 1.7, B)
        dot(c, x, y - 1.6, 1.5, B)
      }
      poly(c, [22, -10, 25, -18, 33, -19, 42, -11, 42, -7, 36, -6, 24, -5], B)
      dot(c, 30, -13.6, 2.4, '#7a5240')
      dot(c, 39, -10.6, 0.9, '#7a5240')
      for (let k = 0; k < 5; k++) poly(c, [31 + k * 2.1, -6.6, 32 + k * 2.1, -3.8, 33 + k * 2.1, -6.6], '#fffaf0', 0.2)
      for (const [x, y] of [[-34, -4], [-29, -5], [-31.6, -8]] as const) orb(c, x, y, 2.8, 3.7, '#fff2dc', 0.5)
    },
    // Terelj: Turtle Rock in small, an ovoo with blue silk beside it
    (c) => {
      const R = '#b8948a'
      orb(c, 14, -20, 23, 16, R)
      orb(c, 4, -31, 13, 10, '#c4a094')
      orb(c, 24, -31, 10, 8, R, 0.5)
      orb(c, -9, -40, 7.4, 6.4, '#ccaa9a')
      poly(c, [-6, -34, 2, -36, 4, -26, -4, -26], '#c4a094', 0)
      dot(c, -12, -41, 1, '#4a343c')
      rod(c, [-15, -37.6, -10, -36.6], 0.8, '#7a5a58', false)
      for (const p of [[2, -24, 14, -27, 26, -22], [18, -34, 20, -22, 16, -10], [-2, -14, 12, -11]]) rod(c, p, 0.9, '#7a5a58', false)
      for (const x of [2, 28]) orb(c, x, -4, 7, 5, R)
      poly(c, [4, -40, 14, -39, 24, -38, 18, -35, 8, -36], '#7a9e54', 0)
      cairn(c, -30, 12, 18, ['#8c8890', '#a8a4a4', '#746e7c'])
      rod(c, [-30, -20, -29, -50], 1.4, '#8a5230')
      for (const [y, l, col] of [[-48, 17, SILK], [-42, 14, '#5aa2e6'], [-36, 18, SILK], [-30, 13, '#f8f0dc']] as const) khadag(c, -29.4, y, l, col)
    },
  ],
}

/** coconut palm: leaning ringed trunk, drooping fronds; (x, y) foot, h height */
function cocoPalm(c: Ctx, x: number, y: number, h: number, k = 1) {
  const [tx, ty] = [x + h * 0.16, y - h]
  rod(c, [x, y, x + h * 0.03, y - h * 0.5, tx, ty], 2.6 * k, '#a08468')
  for (let q = 1; q < 6; q++) rod(c, [x - 1 + (h * 0.12 * q * q) / 25, y - (h * q) / 6, x + 1.2 + (h * 0.12 * q * q) / 25, y - (h * q) / 6 - 0.6], 0.6, '#6e5648', false)
  for (const [dx, dy, col] of [[-15, 8, '#3c7e58'], [16, 9, '#3c7e58'], [-17, -1, '#4a9464'], [17, 0, '#4a9464'], [-10, -10, '#6cb070'], [10, -9, '#6cb070'], [0, -13, '#7cbc78']] as const) {
    const [ex, ey] = [tx + dx * k, ty + dy * k]
    const [mx, my] = [tx + dx * 0.5 * k, ty + (dy * 0.36 - 5) * k]
    poly(c, [tx, ty, mx, my - 1.4 * k, ex, ey, mx, my + 3 * k], col, 0.4)
    rod(c, [tx, ty, mx, my + 0.4, ex, ey], 0.6, '#2c6448', false)
  }
  for (const [dx, dy] of [[-2, 1.6], [2, 1.4], [0, 3]] as const) orb(c, tx + dx * k, ty + dy * k, 1.9 * k, 1.9 * k, '#b0783e', 0.4)
}

/** parol: five-pointed paper star in a hoop with two tassels */
function parol(c: Ctx, x: number, y: number, r: number, a: string, b: string) {
  const star = (q: number, rot: number) => {
    const p: number[] = []
    for (let k = 0; k < 10; k++) {
      const an = -Math.PI / 2 + rot + (k * Math.PI) / 5
      p.push(x + Math.cos(an) * (k % 2 ? q * 0.46 : q), y + Math.sin(an) * (k % 2 ? q * 0.46 : q))
    }
    return p
  }
  dot(c, x, y, r * 1.5, 'rgba(255,214,130,0.16)')
  for (const s of [-1, 1]) for (const d of [-0.7, 0, 0.7]) rod(c, [x + s * r * 0.55, y + r * 0.7, x + s * r * 0.6 + d, y + r * 1.75], 0.8, s < 0 ? a : b, false)
  poly(c, star(r, 0), a, 0.5)
  for (let k = 0; k < 5; k++) {
    const an = -Math.PI / 2 + (k * Math.PI * 2) / 5
    poly(c, [x, y, x + Math.cos(an) * r, y + Math.sin(an) * r, x + Math.cos(an + Math.PI / 5) * r * 0.46, y + Math.sin(an + Math.PI / 5) * r * 0.46], b, 0)
  }
  dot(c, x, y, r * 0.3, '#fff4c8')
}

/** paper lantern on a cord: round, or square with a flat frame */
function paperLamp(c: Ctx, x: number, y: number, col: string, square = false) {
  rod(c, [x, y - 8, x, y - 4], 0.6, '#5a3a30', false)
  if (square) box(c, x - 3.4, y - 4, 6.8, 8, col, 0.5)
  else orb(c, x, y, 4.6, 4, col, 0.5)
  flat(c, x - 2.2, y - 5, 4.4, 1.2, '#f0c050')
  flat(c, x - 2.2, y + 3.8, 4.4, 1.2, '#f0c050')
  rod(c, [x, y + 5, x, y + 8.4], 0.9, '#f0c050', false)
}

const manila: CityScenes = {
  // halo-halo cart: hand-cranked ice shaver, jars of beans and jelly, a ready glass, striped umbrella
  s: (c) => {
    wheel(c, -14, 5, '#2f8a8a')
    wheel(c, 14, 5, '#2f8a8a')
    box(c, -21, -19, 42, 13, '#b8743e')
    for (let k = 0; k < 7; k++) rod(c, [-18 + k * 6, -17.4, -18 + k * 6, -7.6], 0.6, '#8a5430', false)
    parol(c, 0, -12.6, 4.4, '#e8506a', '#ffd070')
    box(c, -23, -21.8, 46, 3, '#d89a58')
    // ice shaver: iron frame, clamp screw, big hand wheel, ice block over a bowl
    box(c, -17, -24, 13, 2.2, '#4a5a68', 0.5)
    for (const x of [-15.6, -5.4]) rod(c, [x, -24, x, -38], 1.6, '#4a5a68')
    rod(c, [-16.6, -38, -4.4, -38], 2, '#4a5a68')
    rod(c, [-10.5, -42, -10.5, -34], 1.4, '#9aa8b4')
    box(c, -14, -34, 7, 5.4, '#d8f2fa', 0.5)
    c.beginPath()
    c.arc(-10.5, -43, 4.4, 0, Math.PI * 2)
    c.lineWidth = 1.6
    c.strokeStyle = '#c8443c'
    c.stroke()
    rod(c, [-14.6, -43, -6.4, -43], 0.9, '#c8443c', false)
    dot(c, -6.2, -44.6, 1.2, '#f0c050')
    poly(c, [-14, -27.6, -7, -27.6, -8.4, -24, -12.6, -24], '#fff6ec', 0.4)
    // jars
    for (const [x, col] of [[0, '#8a3a34'], [5.4, '#58b070'], [10.8, '#f0b03c']] as const) {
      box(c, x - 2.3, -28, 4.6, 6.2, col, 0.5)
      box(c, x - 2.6, -29.6, 5.2, 1.8, '#f2e6d0', 0.4)
    }
    // the glass with its purple scoop
    poly(c, [14.6, -31, 20.6, -31, 19.6, -21.8, 15.6, -21.8], '#f6fbff', 0.5)
    flat(c, 16, -24, 3.4, 2, '#8a3a34')
    flat(c, 15.8, -26.2, 3.8, 2, '#58b070')
    orb(c, 17.6, -32.4, 3, 2.4, '#9a62c0', 0.4)
    rod(c, [19, -33, 21.6, -38], 0.8, '#c8ccd4', false)
    // umbrella
    rod(c, [2, -22, 2, -57], 1.3, '#8a5a3a')
    c.save()
    c.translate(2, -46)
    for (let k = 0; k < 6; k++) {
      const [a, b] = [-27 + k * 9, -18 + k * 9]
      poly(c, [a, 0, a * 0.62, -8, 0, -13, b * 0.62, -8, b, 0, (a + b) / 2, 1.8], k % 2 ? '#fff2d8' : '#e8506a', 0.4)
    }
    dot(c, 0, -13.6, 1.3, '#f0c050')
    c.restore()
  },
  // wrought-iron plaza lamp with a parol star hanging from its arm
  l: (c) => {
    box(c, -3.6, -3, 7.2, 3, '#c8baa0', 0.4)
    rod(c, [0, -3, 0, -40], 1.7, '#3e5450')
    for (const y of [-10, -28]) box(c, -1.7, y, 3.4, 1.4, '#c89a50', 0.3)
    poly(c, [-3, -47, 3, -47, 2, -40, -2, -40], '#ffe6a4', 0.5)
    poly(c, [-3.8, -47, 0, -51, 3.8, -47], '#3e5450', 0.5)
    rod(c, [0, -36, 6, -38, 9, -35], 1, '#3e5450')
    parol(c, 9, -29, 5, '#e8506a', '#ffd070')
  },
  t: [
    // bougainvillea in a clay jar against the wall
    (c) => {
      poly(c, [-6, -11, 6, -11, 7.6, -5, 4.6, 0, -4.6, 0, -7.6, -5], '#c0704c')
      flat(c, -6.4, -11.6, 12.8, 2, '#e0986c')
      rod(c, [0, -11, -2, -20, 3, -28], 1.4, '#7a5a40')
      crown(c, [[-9, -20, 5.4], [-2, -28, 6.4], [8, -24, 6], [2, -18, 5], [-10, -30, 4.4], [9, -33, 4.6]], '#5a9458')
      for (let k = 0; k < 22; k++) {
        const [x, y] = [-13 + ((k * 7) % 27), -36 + ((k * 5) % 23)]
        poly(c, [x - 1.7, y, x, y - 1.8, x + 1.7, y, x, y + 1.6], k % 3 ? '#e0508a' : '#f48ab0', 0)
      }
    },
    // fort: iron cannon on its wooden carriage, ferns in the joints
    (c) => {
      poly(c, [-14, -4, -11, -11, 8, -9, 12, -4], '#8a5a3a')
      for (const x of [-9, 7]) orb(c, x, -3, 3, 3, '#6e4630')
      poly(c, [-15, -16.4, -11, -18, 19, -14.6, 19, -10.6, -11, -9.4, -15, -11], '#4c5a5e')
      rod(c, [-10, -16.2, 17, -13.4], 1, '#a4b4b0', false)
      for (const x of [-6, 4, 15]) rod(c, [x, -16.6 + x * 0.05, x, -9.8], 1.6, '#3c484c', false)
      dot(c, -16, -13.6, 1.8, '#4c5a5e')
      dot(c, 19, -12.6, 1.5, '#1e2628')
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) rod(c, [-16, 0, -16 + s * (2 + k * 1.6), -5 - k * 0.8, -16 + s * (4 + k * 2), -4 + k * 0.7], 1, '#5e9c5a', false)
    },
    // Binondo: lacquered lamp stand with round and square lanterns
    (c) => {
      box(c, -5, -3, 10, 3, '#7a4a3a', 0.5)
      rod(c, [0, -3, 0, -44], 2, '#b83430')
      rod(c, [-14, -40, 14, -40], 1.7, '#b83430')
      for (const x of [-14, 14]) poly(c, [x - 1.6, -40, x + (x < 0 ? -4 : 4), -44, x + 1.6, -41], '#2f8a68', 0.4)
      poly(c, [-6, -44, 0, -49, 6, -44], '#2f8a68', 0.5)
      paperLamp(c, -10, -28, '#e8483a')
      paperLamp(c, 10, -28, '#f0a03c', true)
      paperLamp(c, -10, -14, '#f0a03c', true)
      paperLamp(c, 10, -14, '#e8483a')
    },
    // Divisoria: crates of mangoes and bananas under a tarp corner
    (c) => {
      box(c, -16, -9, 15, 9, '#c08a50')
      box(c, 1, -9, 15, 9, '#c08a50')
      box(c, -8, -18, 15, 9, '#d09a5c')
      for (const [x, y] of [[-13, -10], [-9.6, -10.6], [4.6, -10], [8, -10.8], [12, -10]] as const) orb(c, x, y, 2.4, 1.8, '#f6b838', 0.4)
      for (let k = 0; k < 5; k++) rod(c, [-5 + k * 2.4, -19, -4.6 + k * 2.2, -23, -1 + k * 0.6, -25], 1.8, k % 2 ? '#e8d04a' : '#c8cc4c')
    },
    // Pasig: mooring bollard, coiled rope and a rusty drum
    (c) => {
      box(c, -15, -15, 11, 15, '#b8643c')
      for (const y of [-11, -6]) flat(c, -15, y, 11, 1.2, '#7a3a2c')
      box(c, 1, -7, 7, 7, '#4a5a64')
      box(c, -0.6, -10, 10.2, 3.4, '#5e707a', 0.5)
      for (const [r, y] of [[7, -1.4], [6, -3.6], [5, -5.6]] as const) orb(c, 16, y, r, 1.7, '#d8b478', 0.4)
    },
    // bay walk: coconut palm
    (c) => {
      cocoPalm(c, -4, 0, 46)
      for (const [x, h] of [[-9, 6], [-6, 8], [1, 7]] as const) rod(c, [x + 2, 0, x, -h], 1, '#6cb070', false)
    },
    // Rizal Park: clipped fan palm in a pale stone ring
    (c) => {
      box(c, -10, -6, 20, 6, '#e0d2b8')
      rod(c, [0, -6, 0, -26], 2.8, '#8e7660')
      for (let k = 0; k < 9; k++) {
        const a = Math.PI + (k / 8) * Math.PI
        const [x, y] = [Math.cos(a) * 15, -28 + Math.sin(a) * 14]
        poly(c, [0, -27, x * 0.86 - 1.6, y - 1, x * 1.06, y * 1.02, x * 0.9 + 1.6, y + 2], k % 2 ? '#4a9464' : '#6cb070', 0.4)
      }
      flowers(c, -9, -7, 18, ['#fff2d0', '#f48ab0', '#fff2d0'])
    },
  ],
  z: [
    // Intramuros: horse carriage waiting under a capiz window
    (c) => {
      box(c, -40, -62, 34, 30, '#d8c4a0')
      box(c, -38, -58, 30, 20, '#7a4e36')
      for (let q = 0; q < 2; q++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) flat(c, -36.6 + q * 14.6 + i * 3.2, -56.6 + j * 4.4, 2.6, 3.6, (i + j) % 3 ? '#f4ecd8' : '#fff8ec')
      poly(c, [-44, -62, -38, -69, -8, -69, -2, -62], '#c86a4c')
      for (let k = 0; k < 9; k++) rod(c, [-40 + k * 4.4, -62.4, -37 + k * 3.7, -68.4], 0.7, '#9a4a38', false)
      flat(c, -41, -33, 36, 2.4, '#f2e2c0')
      wheel(c, -22, 8, '#c8443c')
      wheel(c, 2, 6.4, '#c8443c')
      poly(c, [-33, -13, 6, -13, 9, -22, 2, -20, -2, -16, -14, -16, -16, -25, -33, -25], '#2f5a78')
      rod(c, [-32, -13, 6, -13], 1, '#f0c050', false)
      poly(c, [-36, -40, -10, -40, -7, -35, -36, -34], '#3a3440')
      for (const x of [-33, -12]) rod(c, [x, -25, x, -36], 1, '#5a4a40')
      rod(c, [8, -11, 20, -14, 30, -14], 1, '#8a5a3a')
      // small bay horse
      const H = '#a86a40'
      for (const x of [18, 21, 32, 35]) rod(c, [x, -13, x + 0.4, 0], 2, x % 2 ? '#7e4c30' : H)
      orb(c, 26.6, -15, 10, 5, H)
      poly(c, [33, -17, 37, -28, 41, -27, 38, -12], H)
      poly(c, [37, -30, 40, -31, 46, -24, 44.6, -21.4, 40, -23.4], H, 0.5)
      rod(c, [34, -20, 37, -29], 1.8, '#4a2c24', false)
      rod(c, [17, -16, 14, -8], 1.8, '#4a2c24')
      dot(c, 41, -27, 0.8, '#2a1c20')
    },
    // Fort Santiago: hanging sentry box with a tiled dome, bracketed out from the wall
    (c) => {
      poly(c, [-20, 0, 20, 0, 13, -12, -13, -12], '#6c7a74')
      poly(c, [-13, -12, 13, -12, 15, -17, -15, -17], '#8a988e')
      box(c, -13, -45, 26, 28, '#8e9a8c')
      for (const y of [-25, -33, -41]) flat(c, -12.4, y, 25, 0.9, '#66746c')
      box(c, -3, -38, 6, 14, '#26302e', 0.4)
      flat(c, -4.6, -39.6, 9.2, 1.8, '#c4ccb8')
      box(c, -16, -49, 32, 4.4, '#b4bca8')
      arch(c, 0, -49, 13, 14, '#c4684a')
      for (const x of [-7, 0, 7]) rod(c, [x, -49.6, x * 0.5, -61], 0.7, '#8e4434', false)
      dot(c, 0, -64.6, 2.2, '#c4ccb8')
      for (const [x, l] of [[-15, 9], [-11, 6], [14, 11], [10, 7]] as const) rod(c, [x, -17, x - 1, -17 + l], 1.6, '#5e9c5a', false)
    },
    // Binondo: dragon-dance head on its stand between a drum and a lantern string
    (c) => {
      for (const x of [-36, 36]) rod(c, [x, 0, x, -58], 1.8, '#b83430')
      poly(c, [-42, -58, -36, -62, 36, -62, 42, -58], '#2f8a68')
      for (const [x, y, sq, col] of [[-26, -46, 0, '#e8483a'], [-13, -42, 1, '#f0a03c'], [13, -42, 0, '#e8483a'], [26, -46, 1, '#f0a03c']] as const) paperLamp(c, x, y, col, !!sq)
      // head
      box(c, -9, -8, 18, 8, '#7a4a3a')
      for (const s of [-1, 1]) poly(c, [s * 8, -29, s * 21, -37, s * 17, -26, s * 23, -21, s * 14, -19], '#2f8a68', 0.5)
      orb(c, 0, -20, 17, 12, '#d83c34')
      poly(c, [-10, -30, -6, -39, -1, -32, 3, -40, 8, -31], '#f0c050', 0.5)
      for (const s of [-1, 1]) {
        orb(c, s * 7, -24, 4.4, 4.4, '#fff8ea', 0.5)
        dot(c, s * 6.4, -23.4, 2, '#2a1c20')
        rod(c, [s * 2.6, -29, s * 11.4, -30.6], 1.8, '#f0c050', false)
      }
      poly(c, [-11, -16, 11, -16, 7, -9, -7, -9], '#6a1c24', 0.4)
      for (let k = -8; k < 9; k += 4) poly(c, [k - 1.6, -16, k + 1.6, -16, k, -12.8], '#fff8ea', 0)
      dot(c, 0, -19.4, 2, '#f0c050')
      for (let k = -14; k < 15; k += 4) rod(c, [k, -10, k * 1.15, -2 + Math.abs(k) * 0.1], 1.8, k % 8 ? '#fff0d0' : '#f0c050', false)
      drum(c, 28, -8, '#c8443c')
    },
    // Divisoria: stall under two tarps with rice sacks and fruit
    (c) => {
      for (const x of [-34, 32]) rod(c, [x, 0, x, -46], 1.5, '#8a6a4a')
      poly(c, [-42, -40, -10, -54, 6, -44, 4, -40, -20, -42], '#3a94b8')
      poly(c, [-6, -42, 18, -56, 42, -42, 36, -38, 12, -41], '#f0943c')
      rod(c, [-38, -40.6, -10, -52.6], 0.8, '#a8dcea', false)
      rod(c, [-2, -42, 18, -54.6], 0.8, '#ffd8a0', false)
      box(c, -32, -15, 62, 15, '#b07a4a')
      box(c, -34, -18, 66, 3.4, '#d8a468')
      for (const [x, col] of [[-26, '#f8f0dc'], [-15, '#e8d0a0'], [-4, '#c87a5c']] as const) {
        poly(c, [x - 5, -18, x - 4, -25, x + 4, -25, x + 5, -18], '#d8bc8c', 0.5)
        orb(c, x, -25.4, 4, 2, col, 0.4)
      }
      for (let k = 0; k < 9; k++) orb(c, 7 + (k % 5) * 4.6 + (k > 4 ? 2.2 : 0), -19.6 - (k > 4 ? 3.2 : 0), 2.4, 1.9, k % 4 ? '#f6b838' : '#8cc04c', 0.4)
    },
    // Pasig: harbour crane foot with a hook and stacked pontoons
    (c) => {
      for (const p of [[-16, 0, -8, -58], [12, 0, 6, -58], [-14, -14, 10, -14], [-12, -30, 9, -30], [-14, -14, 9, -30], [10, -14, -11, -30], [-10, -44, 9, -30]]) rod(c, p, 1.8, '#d88a34')
      box(c, -12, -66, 22, 10, '#e8a040')
      box(c, 2, -64, 6, 5, '#b8e0e4', 0.4)
      rod(c, [8, -62, 40, -76], 2, '#d88a34')
      rod(c, [38, -75, 38, -40], 0.8, '#4a5a64', false)
      rod(c, [38, -40, 38, -36, 41, -34, 38, -32], 1.4, '#4a5a64')
      for (const [x, y] of [[-36, -8], [-24, -8], [-30, -17]] as const) box(c, x, y, 11, 8, '#b8643c', 0.5)
    },
    // bay: bangka pulled up on the stones, net and catch
    (c) => {
      for (const x of [-20, 16]) rod(c, [x, -9, x - 4, 0], 1.6, '#8a6a4a')
      rod(c, [-40, -5, 38, -5], 1.8, '#e0c078')
      for (const x of [-18, 14]) rod(c, [x, -5, x + 2, -16, x + 6, -18], 1.4, '#e0c078')
      poly(c, [-44, -19, -36, -14, 30, -14, 44, -22, 36, -9, -32, -8], '#f6f0de')
      poly(c, [-40, -14, 38, -15.6, 36, -12.4, -36, -11.4], '#2f9aa0', 0)
      rod(c, [-2, -14, -2, -58], 1.4, '#a87a4a')
      poly(c, [0, -56, 24, -18, 0, -18], '#ffd8a4', 0.5)
      for (const [a, b] of [[-50, -44], [-38, -32], [-26, -20]] as const) poly(c, [0, a, 0, b, (b + 56) * 0.63, b, (a + 56) * 0.63, a], '#e8705a', 0)
      poly(c, [-4, -52, -22, -18, -4, -18], '#ffe8c4', 0.5)
      for (const [x, y] of [[26, -3], [31, -2], [29, -5]] as const) poly(c, [x - 3, y, x, y - 1.6, x + 3, y, x + 5, y - 1.6, x + 5, y + 1.6, x + 3, y, x, y + 1.6], '#a8c4cc', 0.3)
    },
    // Rizal Park: relief-map islets in their round pool, one flame bowl; the monument stays far away
    (c) => {
      poly(c, [-42, 0, 42, 0, 38, -7, -38, -7], '#e4d6bc')
      c.beginPath()
      c.ellipse(0, -8, 37, 6.4, 0, 0, Math.PI * 2)
      c.fillStyle = '#4ab0b4'
      c.fill()
      c.lineWidth = 1.6
      c.strokeStyle = '#fff4dc'
      c.stroke()
      for (const [x, y, w, h] of [[-22, -10, 8, 9], [-11, -7, 5, 5], [-3, -9.4, 5, 6], [5, -7, 4, 4.4], [15, -8.6, 9, 9]] as const) {
        poly(c, [x - w, y + 1, x - w * 0.4, y - h * 0.8, x + w * 0.1, y - h, x + w * 0.6, y - h * 0.5, x + w, y + 1.4], '#5fae58', 0.5)
        poly(c, [x - w * 0.4, y - h * 0.8, x + w * 0.1, y - h, x, y - h * 0.4, x - w * 0.6, y - h * 0.2], '#a4d47c', 0)
        orb(c, x, y + 1.6, w, 1, '#ffe8b4', 0)
      }
      for (const [x, y] of [[-30, -7], [28, -6], [0, -4.4]] as const) rod(c, [x - 3, y, x + 3, y], 0.7, 'rgba(255,255,255,0.8)', false)
      cocoPalm(c, 33, -3, 38, 0.8)
    },
  ],
}

/** sugar palm: straight ringed trunk and a ball of stiff fan leaves */
function fanPalm(c: Ctx, x: number, y: number, h: number, k = 1) {
  rod(c, [x, y, x, y - h], 2.8 * k, '#8a7462')
  for (let q = 4; q < h - 4; q += 5) rod(c, [x - 1.2 * k, y - q, x + 1.2 * k, y - q - 0.6], 0.6, '#5e4a44', false)
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + 0.2
    const low = Math.sin(a) > 0.1
    const r = (i % 2 ? 15 : 12) * k
    const [ex, ey] = [x + Math.cos(a) * r * 0.66, y - h + Math.sin(a) * r * 0.62]
    const [nx, ny] = [-Math.sin(a) * 2.8 * k, Math.cos(a) * 2.8 * k]
    poly(c, [x, y - h, ex + nx, ey + ny, x + Math.cos(a) * r, y - h + Math.sin(a) * r, ex - nx, ey - ny], low ? '#3f7c50' : i % 2 ? '#7cb45c' : '#5c9a54', 0.35)
  }
  for (const [dx, dy] of [[-3, 3], [2.6, 3.6], [0, 5]] as const) orb(c, x + dx * k, y - h + dy * k, 1.9 * k, 1.9 * k, '#6a3c4a', 0.4)
}

/** lotus: pads on the water line with one open flower */
function lotus(c: Ctx, x: number, y: number, k = 1) {
  orb(c, x - 5 * k, y, 5 * k, 1.5 * k, '#5a9a5c', 0.4)
  orb(c, x + 5 * k, y + 0.6 * k, 4.4 * k, 1.3 * k, '#6cac62', 0.4)
  rod(c, [x, y, x, y - 5 * k], 0.9 * k, '#4e8a50', false)
  for (const d of [-1, 1]) poly(c, [x, y - 4 * k, x + d * 5.4 * k, y - 7 * k, x + d * 3 * k, y - 4 * k], '#f090b0', 0.3)
  for (const d of [-1, 1]) poly(c, [x, y - 4 * k, x + d * 3 * k, y - 10 * k, x + d * 0.4 * k, y - 5 * k], '#f8b4c8', 0.3)
  poly(c, [x - 1.8 * k, y - 5 * k, x, y - 11.4 * k, x + 1.8 * k, y - 5 * k, x, y - 3.6 * k], '#ffd4dc', 0.3)
}

const siemreap: CityScenes = {
  // palm sugar stall: a bubbling cauldron over the fire, bamboo sap tubes, sugar discs on a leaf, thatched shade
  s: (c) => {
    for (const x of [-25, 23]) rod(c, [x, 0, x, -46], 1.6, '#a8803e')
    for (const x of [-25, 23]) for (const y of [-12, -26]) rod(c, [x - 1, y, x + 1, y], 0.7, '#6e4e28', false)
    // clay hearth and iron cauldron
    poly(c, [-22, 0, -20, -9, 2, -9, 4, 0], '#c07a50')
    arch(c, -9, 0, 5, 6.4, '#4a2022', 0)
    poly(c, [-12.6, 0, -11, -4.6, -9, -2, -7.6, -5.6, -5.4, 0], '#ff9a34', 0)
    poly(c, [-10.6, 0, -9, -3, -7.4, 0], '#ffe27a', 0)
    poly(c, [-22, -17, 4, -17, 0, -8.6, -18, -8.6], '#4a4852')
    orb(c, -9, -17, 13.4, 3, '#5e5c68')
    orb(c, -9, -17.2, 11.4, 2.1, '#d88a34', 0)
    for (const [x, r] of [[-14, 1.4], [-8, 1.8], [-3, 1.2]] as const) dot(c, x, -17.6, r, '#ffc868')
    steam(c, -12, -22)
    steam(c, -4, -24)
    rod(c, [-2, -18, 6, -31], 1.2, '#c89a50')
    // table: stacked discs in woven leaf
    box(c, 7, -13, 20, 2.6, '#c08a4a')
    for (const x of [9, 25]) rod(c, [x, -10.4, x, 0], 1.3, '#8a5e30')
    for (const [x, n] of [[11, 3], [16.4, 4], [22, 2]] as const) for (let k = 0; k < n; k++) orb(c, x, -14.4 - k * 2, 2.8, 1.3, k === n - 1 ? '#ffc868' : '#d8913c', 0.4)
    poly(c, [20, -13, 27, -13, 29, -16, 25, -14.4], '#6cac62', 0.3)
    // bamboo sap tubes hanging from the beam
    rod(c, [-25, -44, 23, -44], 1.3, '#a8803e')
    for (const x of [8, 13, 18]) {
      rod(c, [x, -43, x, -38], 0.6, '#6e4e28', false)
      box(c, x - 1.8, -38, 3.6, 10, '#b4b858', 0.5)
      flat(c, x - 1.8, -33.6, 3.6, 0.8, '#6e7a34')
    }
    // palm-leaf thatch in two shaggy rows
    for (const [y, w, col] of [[-45, 33, '#b08a44'], [-52, 24, '#d0aa58']] as const) {
      const p: number[] = [-w, y + 4]
      for (let k = 0; k <= 12; k++) p.push(-w + (w * 2 * k) / 12, y + (k % 2 ? 6.6 : 3))
      p.push(w * 0.6, y - 7, -w * 0.6, y - 7)
      poly(c, p, col, 0.5)
      for (let k = -5; k < 6; k++) rod(c, [k * w * 0.1, y - 6, k * w * 0.17, y + 3], 0.6, '#8a662e', false)
    }
  },
  // carved stone lamp post with a warm paper lantern under a small lotus cap
  l: (c) => {
    box(c, -4.4, -3.4, 8.8, 3.4, '#b8b09a', 0.5)
    box(c, -2.4, -27, 4.8, 23.6, '#ccc4a8', 0.5)
    for (const y of [-9, -16, -23]) flat(c, -2.8, y, 5.6, 1.1, '#8e8a78')
    orb(c, 0, -33, 5.4, 6, '#ffc860', 0.5)
    for (const x of [-2.6, 0, 2.6]) rod(c, [x, -38, x * 1.3, -33, x, -28], 0.5, '#c87a30', false)
    poly(c, [-6, -38.4, -3, -41.6, 0, -47, 3, -41.6, 6, -38.4], '#b8b09a', 0.5)
    flat(c, -4, -28, 8, 1.4, '#8e8a78')
  },
  t: [
    // stone lotus basin
    (c) => {
      poly(c, [-13, -8, 13, -8, 9, 0, -9, 0], '#c4b898')
      flat(c, -13, -8.6, 26, 1.8, '#ece0bc')
      for (let k = -2; k < 3; k++) poly(c, [k * 4.4 - 2, -2, k * 4.8, -6, k * 4.4 + 2, -2], '#a49878', 0)
      lotus(c, -3, -8.6, 1)
      lotus(c, 5, -9.4, 0.8)
    },
    // Bayon: ferns on a fallen carved block
    (c) => {
      box(c, -12, -11, 24, 11, '#8e967e')
      for (const x of [-7, 0, 7]) {
        dot(c, x, -5.6, 2.6, '#6e7864')
        dot(c, x, -5.6, 1.2, '#a8b094')
      }
      poly(c, [-13, -11, -7, -14, 3, -12.6, 13, -13, 12, -10, -4, -9.6], '#7aa24a', 0)
      fern(c, -8, -12, 1.1)
      fern(c, 8, -12, 0.9, '#7cc060')
    },
    // Ta Prohm: a pale root flowing over a doorway stone
    (c) => {
      box(c, -13, -20, 7, 20, '#a4a898')
      box(c, 6, -20, 7, 20, '#a4a898')
      box(c, -16, -25, 32, 5.6, '#b4b8a4')
      for (const p of [[2, -40, 0, -29, -8, -24, -10, -10, -15, 0], [4, -40, 5, -28, 9, -20, 8, -8, 13, 0], [3, -34, 2, -24, -1, -16, 1, -6, -2, 0]]) rod(c, p, 3, '#ddd6c0')
      for (const p of [[0, -30, -7, -24.6], [5, -27, 8.4, -20]]) rod(c, p, 0.8, '#fffbe8', false)
      crown(c, [[-4, -42, 5.4], [5, -44, 6.4], [12, -40, 4.6]], '#5a9a54')
    },
    // Banteay Srei: seated guardian in rose stone (monkey-headed, no sacred face)
    (c) => {
      const R = '#d88a78'
      box(c, -11, -6, 22, 6, '#c47466')
      flat(c, -11, -3.8, 22, 1, '#f4b8a0')
      orb(c, 0, -13, 8, 7, R)
      rod(c, [-7, -9, 1, -8], 3.6, R)
      rod(c, [6, -16, 9, -11, 5, -8], 3, R)
      orb(c, 0, -24, 5.4, 5, R)
      for (const s of [-1, 1]) orb(c, s * 5.6, -24, 1.8, 2, '#c47466', 0.4)
      orb(c, 0.6, -22, 3, 2.3, '#f0b09a', 0.4)
      for (const x of [-2, 2.4]) dot(c, x, -25, 0.8, '#7a3a40')
      poly(c, [-5.4, -27, -3, -31, 0, -36, 3, -31, 5.4, -27], '#e8a08a', 0.5)
      flat(c, -5, -28.4, 10, 1.2, '#ffd4b8')
      for (const x of [-4, 0, 4]) dot(c, x, -16 + Math.abs(x) * 0.3, 0.9, '#ffd4b8')
    },
    // stilt village: fish drying on a bamboo rack, a trap basket
    (c) => {
      for (const x of [-14, 12]) rod(c, [x, 0, x, -27], 1.4, '#a8803e')
      for (const y of [-26, -16]) rod(c, [-17, y, 15, y], 1.2, '#c89a50')
      for (const [y, o] of [[-25, 0], [-15, 2]] as const) for (let k = 0; k < 5; k++) {
        const x = -12 + o + k * 5
        poly(c, [x - 1.4, y + 1, x + 1.4, y + 1, x + 1.7, y + 5, x, y + 7, x + 1.6, y + 9, x - 1.6, y + 9, x, y + 7, x - 1.7, y + 5], k % 2 ? '#d8a878' : '#a8bcc0', 0.3)
      }
      orb(c, 21, -5, 5.4, 5, '#c89a50')
      for (const x of [-3, 0, 3]) rod(c, [21 + x, -9.4 + Math.abs(x) * 0.4, 21 + x * 1.2, -0.8], 0.6, '#7e5628', false)
    },
    // Phare: juggling clubs and a painted drum
    (c) => {
      box(c, -11, -7, 22, 7, '#c8384c')
      for (let k = 0; k < 5; k++) dot(c, -8.6 + k * 4.3, -3.5, 1.1, '#ffd45a')
      orb(c, 2, -13, 8, 6, '#f0b03a')
      orb(c, 2, -17.6, 7, 1.8, '#fff0d0', 0.4)
      for (const [x, r] of [[-12, -0.3], [-15, 0.1], [14, 0.35]] as const) {
        c.save()
        c.translate(x, 0)
        c.rotate(r)
        poly(c, [-1, -1, 1, -1, 2.4, -12, 1.4, -16, -1.4, -16, -2.4, -12], '#48a8b0', 0.4)
        flat(c, -2.2, -12, 4.4, 1.6, '#ffd45a')
        c.restore()
      }
    },
    // causeway: sugar palm beside the moat
    (c) => {
      fanPalm(c, 0, 0, 44)
      for (const [x, h] of [[-7, 7], [-4, 9], [5, 8]] as const) rod(c, [x, 0, x + 1, -h], 1, '#7cb45c', false)
    },
  ],
  z: [
    // moat: a carved gallery panel of dancers behind lotus water
    (c) => {
      box(c, -38, -6, 76, 6, '#b8a884')
      box(c, -34, -48, 68, 42, '#ccbc98')
      box(c, -38, -54, 76, 6, '#ecdcb4')
      for (let k = 0; k < 13; k++) poly(c, [-37 + k * 6, -54, -34 + k * 6, -60, -31 + k * 6, -54], '#d8c8a0', 0.3)
      for (const x of [-22, 0, 22]) {
        box(c, x - 9, -45, 18, 37, '#b09e7c', 0.5)
        const S = '#e8d8b0'
        poly(c, [x - 3.4, -27, x + 3.4, -27, x + 5, -11, x + 1, -13, x - 4, -10], S, 0.4)
        poly(c, [x - 3, -35, x + 3, -35, x + 2.6, -27, x - 2.6, -27], S, 0.4)
        orb(c, x, -37.6, 2.2, 2.5, S, 0.4)
        poly(c, [x - 2.8, -39.4, x - 1.4, -42, x, -45, x + 1.4, -42, x + 2.8, -39.4], S, 0.3)
        rod(c, [x - 3, -34, x - 6.6, -31, x - 5, -26.6], 1.3, S)
        rod(c, [x + 3, -34, x + 6.4, -36, x + 7.4, -40.6], 1.3, S)
        rod(c, [x - 3, -26, x + 3.4, -25], 0.9, '#f8ecc8', false)
      }
      lotus(c, -28, -2, 1.1)
      lotus(c, 26, -1, 1.2)
    },
    // Bayon: broad smiling stone face tower, eyes lowered, moss on the brow
    (c) => {
      const G = '#98a08a'
      box(c, -30, -8, 60, 8, '#7e8874')
      poly(c, [-24, -8, -26, -34, -20, -50, 20, -50, 26, -34, 24, -8], G)
      for (const p of [[-24, -20, 24, -20], [-25.6, -34, 25.6, -34], [-10, -8, -10, -20], [10, -8, 10, -20], [-16, -34, -16, -48], [14, -34, 14, -48]]) rod(c, p, 0.7, '#6c7664', false)
      poly(c, [-21, -50, -14, -58, -8, -56, 0, -66, 8, -56, 14, -58, 21, -50], '#a8b098')
      // lids, nose, long calm smile
      for (const s of [-1, 1]) {
        rod(c, [s * 4.4, -40.4, s * 11, -41.4, s * 18.4, -38], 1.4, '#66705e', false)
        orb(c, s * 11.4, -34.4, 5, 2.6, '#b4bca2', 0.4)
        rod(c, [s * 6.8, -33.6, s * 11.4, -32, s * 16, -33.8], 1, '#5a6454', false)
        poly(c, [s * 24, -40, s * 29, -36, s * 28, -22, s * 24, -20], G, 0.5)
      }
      poly(c, [-2, -37, 2, -37, 4.6, -26, 0, -24, -4.6, -26], '#b4bca2', 0.5)
      rod(c, [-14, -20, -7, -16.8, 0, -17, 7, -16.8, 14, -20], 1.7, '#5a6454', false)
      rod(c, [-7, -14, 0, -12.8, 7, -14], 1.4, '#b8c0a6', false)
      poly(c, [-26, -34, -22, -48, -12, -50, -16, -45, -20, -43, -22, -36], '#7aa24a', 0)
      fern(c, 18, -51, 0.9)
      fern(c, -27, -7, 1)
    },
    // Ta Prohm: silk-cotton tree sitting on the gallery roof
    (c) => {
      box(c, -36, -24, 72, 24, '#a4a898')
      box(c, -40, -30, 80, 6.4, '#b8bca8')
      box(c, -9, -19, 14, 19, '#36423a', 0.5)
      for (const x of [-26, 20]) box(c, x, -18, 7, 9, '#4a564c', 0.4)
      const R = '#ddd6c0'
      poly(c, [-8, -30, -4, -46, -4, -62, 7, -62, 7, -46, 12, -30], R)
      rod(c, [-2, -60, -2, -46, -4, -32], 1.2, '#fffbe8', false)
      crown(c, [[-18, -62, 8], [-6, -70, 9.6], [8, -72, 9], [20, -63, 8.4], [2, -62, 7.4]], '#5a9a54')
      for (const p of [[-6, -32, -16, -28, -19, -14, -26, 0], [-2, -31, -10, -26, -13, -10, -15, 0], [4, -31, 8, -24, 8, -10, 12, 0], [9, -32, 18, -28, 18, -14, 28, 0], [-8, -31, -27, -29, -33, -16, -35, 0]]) rod(c, p, 3.2, R)
      for (const [x, y] of [[-30, -31], [24, -31], [34, -30]] as const) fern(c, x, y, 0.8)
    },
    // Banteay Srei: carved pediment over a small doorway, lotus pond at its foot
    (c) => {
      const R = '#d88070'
      const L = '#f4b49c'
      box(c, -28, -5, 56, 5, '#bc6a60')
      for (const x of [-20, 13]) box(c, x, -34, 7, 29, R)
      box(c, -11, -30, 22, 25, '#5c2a34', 0.5)
      box(c, -25, -39, 50, 5.4, L)
      // flame-edged pediment
      const p: number[] = []
      for (let k = 0; k <= 16; k++) {
        const a = Math.PI - (k / 16) * Math.PI
        const q = k % 2 ? 1 : 1.16
        p.push(Math.cos(a) * 25 * q, -39 - Math.sin(a) * 25 * q)
      }
      poly(c, p, R)
      arch(c, 0, -39, 18, 17, '#c47064', 0.4)
      for (const r of [14, 9]) {
        c.beginPath()
        c.arc(0, -40, r, Math.PI, 0)
        c.lineWidth = 1.1
        c.strokeStyle = L
        c.stroke()
      }
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + (k / 6) * Math.PI
        dot(c, Math.cos(a) * 11.6, -41 + Math.sin(a) * 11.6, 1.2, '#ffd8c0')
      }
      poly(c, [-3, -41, 0, -49, 3, -41], '#ffd8c0', 0.3)
      for (const x of [-20, 13]) for (const y of [-30, -23, -16]) poly(c, [x + 3.5, y - 2.4, x + 6, y, x + 3.5, y + 2.4, x + 1, y], L, 0)
      lotus(c, -32, -1.6, 0.9)
      lotus(c, 33, -1.4, 0.8)
    },
    // Kompong Phluk: thatched house on tall stilts with a ladder and nets
    (c) => {
      for (const x of [-26, -13, 0, 13, 26]) rod(c, [x, 0, x * 0.94, -34], 1.8, '#8a6440')
      for (const p of [[-26, -6, -12, -30], [13, -30, 26, -6]]) rod(c, p, 1, '#a87c4c', false)
      box(c, -31, -37, 62, 3.6, '#a8784a')
      box(c, -25, -56, 50, 19, '#c4925a')
      for (let k = 0; k < 12; k++) rod(c, [-23 + k * 4.2, -55, -23 + k * 4.2, -38], 0.6, '#8a5e38', false)
      box(c, -6, -52, 11, 15, '#5a3a34', 0.5)
      box(c, 12, -51, 8, 7, '#48a8a0', 0.4)
      const q: number[] = [-33, -53]
      for (let k = 0; k <= 14; k++) q.push(-33 + (66 * k) / 14, -53 + (k % 2 ? 3.4 : 0))
      q.push(17, -72, -17, -72)
      poly(c, q, '#d0aa58')
      for (let k = -6; k < 7; k++) rod(c, [k * 2.6, -71, k * 4.6, -54], 0.6, '#9a7434', false)
      for (const x of [-20, -15]) rod(c, [x, 0, x + 2, -35], 1.1, '#d0a860')
      for (let y = -4; y > -34; y -= 5) rod(c, [-19.4 - y * 0.05, y, -14.4 - y * 0.05, y], 0.9, '#d0a860', false)
      for (let k = 0; k < 6; k++) rod(c, [27 + k * 1.6, -36, 25 + k * 2.4, -16], 0.5, '#e8f0dc', false)
      for (const y of [-31, -26, -21]) rod(c, [27, y, 37, y - 0.6], 0.5, '#e8f0dc', false)
    },
    // Phare and night market: striped stall with silk rolls and spice cones under a lamp string
    (c) => {
      for (const x of [-32, 32]) rod(c, [x, 0, x, -46], 1.5, '#7a4a34')
      box(c, -34, -14, 68, 14, '#8c3a48')
      for (let k = 0; k < 7; k++) poly(c, [-30 + k * 8.6, -7, -26 + k * 8.6, -11, -22 + k * 8.6, -7, -26 + k * 8.6, -3], '#ffd45a', 0)
      box(c, -36, -17, 72, 3.2, '#d89a5a')
      for (const [x, col] of [[-29, '#d8384c'], [-22, '#48a8b0'], [-15, '#f0b03a'], [-8, '#8a5ab0']] as const) {
        box(c, x - 2.6, -29, 5.2, 12, col, 0.5)
        flat(c, x - 2.6, -26, 5.2, 1, '#fff0c8')
      }
      for (const [x, col] of [[4, '#e8902c'], [13, '#c8402e'], [22, '#a8b04a']] as const) {
        poly(c, [x - 4.4, -19, x, -27, x + 4.4, -19], col, 0.4)
        poly(c, [x - 4.6, -19.4, x + 4.6, -19.4, x + 3.4, -17, x - 3.4, -17], '#c8a064', 0.4)
      }
      awning(c, -38, -52, 76, 9, '#d8384c', '#ffe0a0', 9)
      for (const x of [-20, 0, 20]) {
        rod(c, [x, -39, x, -36], 0.6, '#5a3a34', false)
        dot(c, x, -33, 6, 'rgba(255,214,120,0.2)')
        orb(c, x, -33, 3, 3.4, '#ffd070', 0.4)
      }
    },
    // causeway: seated stone figures holding the serpent rail, its fanned hood at the end
    (c) => {
      const G = '#a8b09e'
      const D = '#8e9888'
      box(c, -42, -6, 84, 6, D)
      for (const x of [-32, -15, 2]) {
        orb(c, x, -11, 7, 6, G)
        rod(c, [x + 4, -14, x + 8, -17], 2.8, G)
        orb(c, x - 0.6, -22.4, 4.2, 4.4, G)
        poly(c, [x - 4.4, -25, x - 2, -29, x - 0.6, -33, x + 1, -29, x + 3.4, -25], '#bcc4ae', 0.4)
        rod(c, [x + 0.8, -21, x + 2.8, -21.2], 0.7, '#66705e', false)
      }
      rod(c, [-42, -15.4, -18, -17, 6, -16, 22, -15], 5, G)
      rod(c, [-40, -16.6, -18, -18.2, 6, -17.2, 20, -16.4], 0.9, '#d4dcc4', false)
      // hood: seven stone lobes, plain
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI / 2 + 0.16 + (k - 3) * 0.34
        const [x, y] = [28 + Math.cos(a) * 15, -20 + Math.sin(a) * 17]
        poly(c, [27, -12, x - 3.2, y + 5, x, y - 3.4, x + 3.2, y + 5, 31, -12], k % 2 ? D : G, 0.5)
      }
      rod(c, [22, -15, 27, -13, 29, -6], 6, G)
      poly(c, [-40, -6, -30, -7.4, -20, -6], '#7aa24a', 0)
    },
  ],
}

// -------------------------------------------------------------------------------------------------- Pisa, Nuremberg, Geneva

const lemons = (c: Ctx, x: number, h: number) => {
  poly(c, [x - 6, -9, x + 6, -9, x + 4.2, 0, x - 4.2, 0], '#c8764c')
  box(c, x - 7, -11.4, 14, 2.8, '#e0946a', 0.4)
  rod(c, [x, -11, x, -h + 8], 1.6, '#7a5a40')
  crown(c, [[x - 5, -h + 4, 5.4], [x + 5, -h + 4, 5.4], [x, -h - 3, 6]], '#4f8648')
  for (const [dx, dy] of [[-6, 6], [-1, 2], [5, 7], [2, -5], [-5, -2]] as const) orb(c, x + dx, -h + dy, 1.7, 2, '#ffd84a', 0.4)
}
const stonePine = (c: Ctx) => {
  rod(c, [0, 0, 1.6, -20, 0.4, -42], 3.6, '#96654c')
  for (const [x, y] of [[-14, -54], [-5, -57], [8, -57], [17, -53]] as const) rod(c, [0.8, -38, x, y], 1.7, '#96654c')
  crown(c, [[-19, -56, 7], [19, -56, 7], [-9, -60, 8.4], [9, -60, 8.4], [0, -63, 8.6]], '#5e8a4c')
}
const marbleColumn = (c: Ctx, x: number, y: number, h: number, w = 4) => {
  box(c, x - w * 0.9, y - 2.2, w * 1.8, 2.2, '#e8e2d6', 0.4)
  box(c, x - w / 2, y - h, w, h - 2, '#f0e8da', 0.5)
  box(c, x - w * 0.85, y - h - 2.6, w * 1.7, 2.8, '#fff6e4', 0.4)
}

const pisa: CityScenes = {
  // cecina oven: a brick wood oven with a wide copper pan, wedges on a marble counter, a striped cream and terracotta awning
  s: (c) => {
    box(c, -24, -40, 20, 40, '#b8684a')
    for (let y = -36; y < 0; y += 5) flat(c, -23.4, y, 18.8, 0.6, 'rgba(90,40,36,0.4)')
    arch(c, -14, -17, 7, 7, '#3e2426')
    flat(c, -21, -17, 14, 5, '#3e2426')
    poly(c, [-19, -12.4, -16.6, -19, -14, -14, -11.6, -20, -9, -12.4], '#ffb03c', 0.4)
    poly(c, [-16, -12.4, -14, -16, -12, -12.4], '#fff0a0', 0)
    box(c, -26, -43, 24, 4, '#dc9c74')
    box(c, -17, -56, 7, 13, '#a85c44')
    steam(c, -14, -58)
    box(c, -3, -15, 27, 15, '#b49a7e')
    for (const x of [2, 10, 18]) arch(c, x + 1, -3, 3, 7, '#8a7260', 0.4)
    box(c, -5, -18, 31, 3.4, '#f4ecdc')
    orb(c, 10, -20, 12, 2.6, '#a8623a')
    orb(c, 10, -21, 10.4, 1.9, '#ffcf52', 0.3)
    for (const [x, y] of [[4, -21.4], [9, -20.6], [14, -21.6]] as const) dot(c, x, y, 0.8, '#b8702a')
    poly(c, [16, -20, 24, -19, 18, -24], '#ffd86a', 0.5)
    for (const x of [-1, 24]) rod(c, [x, -18, x, -46], 1.3, '#7a5236')
    awning(c, -5, -53, 33, 9, '#c8643e', '#fff0d4', 7)
  },
  l: (c) => {
    ironPost(c, '#3a4a40')
    lanternHead(c, '#3a4a40', '#ffdf98')
    rod(c, [-3.6, -30, -7.6, -31.6, -6.4, -35, -4.2, -33.6], 0.8, '#3a4a40', false)
    rod(c, [3.6, -30, 7.6, -31.6, 6.4, -35, 4.2, -33.6], 0.8, '#3a4a40', false)
  },
  t: [
    // the first part is mostly indoors: potted lemons, no tall pine under a ceiling
    (c) => lemons(c, 0, 34),
    (c) => lemons(c, 0, 26),
    (c) => lemons(c, 0, 30),
    // cypress
    (c) => {
      rod(c, [0, 0, 0, -8], 2.4, '#6a4c3c')
      crown(c, [[0, -10, 6], [0.4, -18, 6.8], [-0.3, -27, 6.6], [0.3, -36, 5.6], [0, -45, 4.4], [0, -53, 2.8], [0, -59, 1.4]], '#47704e')
    },
    (c) => {
      lemons(c, -10, 24)
      box(c, 4, -8, 12, 8, '#c8764c')
      crown(c, [[10, -13, 6], [6, -11, 4]], '#6e9a52')
    },
    (c) => lemons(c, 0, 28),
    (c) => stonePine(c),
  ],
  z: [
    // Santa Maria della Spina: the thorny little riverside church, striped front, three spired gables, a rose window
    (c) => {
      box(c, -36, -5, 72, 5, '#b8b0ac')
      box(c, -32, -32, 64, 27, '#f0e8dc')
      for (const y of [-27, -20, -13]) flat(c, -31, y, 62, 2, '#b4b2b8')
      for (const x of [-20, 0, 20]) {
        poly(c, [x - 6, -5, x - 6, -19, x, -27, x + 6, -19, x + 6, -5], '#8c7468', 0.5)
        flat(c, x - 0.5, -21, 1, 16, '#d8c8b0')
        poly(c, [x - 11, -32, x, -51, x + 11, -32], '#fff6e6')
        orb(c, x, -38, 3.4, 3.4, '#c08a64', 0.4)
        dot(c, x, -38, 1.5, '#7ca0b4')
      }
      for (const x of [-32, -10, 10, 32]) {
        box(c, x - 2.4, -46, 4.8, 14, '#e4dcd0', 0.4)
        poly(c, [x - 3, -46, x, -61, x + 3, -46], '#fff6e6', 0.5)
        for (const k of [-49, -53]) for (const s of [-1, 1]) dot(c, x + s * (k < -50 ? 1.8 : 2.7), k, 0.8, '#d8ccc0')
      }
      box(c, -34, -34, 68, 3, '#fff6e6', 0.4)
    },
    // Borgo Stretto: Isotta's bookstall, shelves of old spines under a green cloth
    (c) => {
      box(c, -28, -44, 56, 44, '#8a5638')
      for (const y of [-42, -29]) {
        flat(c, -25, y, 50, 12, '#4a2e2c')
        for (let k = 0; k < 11; k++) {
          const h = 7 + ((k * 7 + (y > -35 ? 3 : 0)) % 4)
          box(c, -24 + k * 4.4, y + 12 - h, 3.6, h, ['#b8443a', '#d8a448', '#4a7a86', '#6e8a52', '#e8dcc0'][(k * 3 + (y > -35 ? 2 : 0)) % 5], 0.3)
        }
      }
      box(c, -32, -17, 64, 4, '#c08a58')
      for (const [x, col] of [[-20, '#d8a448'], [-2, '#4a7a86'], [16, '#b8443a']] as const) {
        box(c, x - 6, -20, 12, 3, col, 0.4)
        box(c, x - 5, -22.6, 11, 2.6, '#f0e4cc', 0.4)
      }
      for (const x of [-20, 0, 20]) flat(c, x - 7, -11, 14, 8, '#6e4230')
      awning(c, -33, -55, 66, 10, '#5c8a5c', '#f6ead0', 9)
    },
    // Piazza dei Cavalieri: the clock palace in small, painted front, twin wings joined over a dark arch, a fountain bowl before it
    (c) => {
      for (const s of [-1, 1]) {
        box(c, s < 0 ? -40 : 12, -46, 28, 46, '#ecd4ac')
        for (const y of [-38, -22]) for (const k of [0, 1]) {
          const x = (s < 0 ? -36 : 16) + k * 12
          flat(c, x - 1.4, y - 1.4, 10.8, 13, '#8a6a64')
          box(c, x, y, 8, 10, '#5a7484', 0.4)
          flat(c, x - 1, y + 12.6, 10, 1.4, '#a87c68')
        }
        flat(c, s < 0 ? -39 : 13, -42, 26, 1.6, '#a87c68')
        poly(c, s < 0 ? [-43, -46, -34, -54, -12, -54, -9, -46] : [9, -46, 12, -54, 34, -54, 43, -46], '#b8604a')
      }
      box(c, -13, -50, 26, 29, '#f4e0bc')
      arch(c, 0, -13, 10, 11, '#4e3c44')
      flat(c, -10, -13, 20, 13, '#4e3c44')
      orb(c, 0, -37, 8, 8, '#fff6de', 0.5)
      rod(c, [0, -37, 0, -42.5], 1, '#4a3a44', false)
      rod(c, [0, -37, 4, -35], 1, '#4a3a44', false)
      poly(c, [-14, -50, 0, -58, 14, -50], '#b8604a')
      box(c, -4, -66, 8, 9, '#ecd4ac', 0.4)
      dot(c, 0, -61, 2, '#c89040')
    },
    // the botanical garden: a vine-hung pergola over terracotta pots
    (c) => {
      for (const x of [-34, 0, 34]) rod(c, [x, 0, x, -52], 3, '#a07450')
      for (const y of [-52, -56]) rod(c, [-42, y, 42, y], 2, '#b88a5e')
      crown(c, [[-34, -58, 7], [-20, -61, 8], [-5, -59, 7], [10, -62, 8], [25, -59, 8], [37, -57, 6]], '#5c9450')
      for (const [x, y] of [[-26, -50], [-8, -48], [16, -50], [28, -47]] as const) {
        rod(c, [x, -55, x, y], 0.8, '#5c7a40', false)
        for (const [dx, dy] of [[-1.7, 0], [1.7, 0], [0, 2.8], [0, -0.6]] as const) orb(c, x + dx, y + dy, 1.8, 1.8, '#8a5a9c', 0.3)
      }
      for (const [x, q] of [[-18, 1], [17, 1.15]] as const) {
        poly(c, [x - 6 * q, -9 * q, x + 6 * q, -9 * q, x + 4.4 * q, 0, x - 4.4 * q, 0], '#c8764c')
        for (const [dx, h] of [[-7, 18], [-3, 24], [3, 25], [7, 18]] as const) poly(c, [x - 1.6, -9 * q, x + dx * q, -h * q, x + 1.6, -9 * q], dx < 0 ? '#5c9450' : '#74a85c', 0.4)
      }
    },
    // the baptistery's little brother: a marble font on lions' paws under a domed canopy
    (c) => {
      box(c, -26, -5, 52, 5, '#d8d0c4')
      box(c, -22, -9, 44, 4, '#f0e8da')
      for (const x of [-18, -6.5, 6.5, 18]) marbleColumn(c, x, -9, 30)
      for (const x of [-12, 0, 12]) arch(c, x, -41, 5.4, 5, '#8a8494', 0.4)
      box(c, -23, -47, 46, 4.4, '#fff4e0')
      for (let k = 0; k < 8; k++) flat(c, -21 + k * 5.6, -45.6, 2.8, 1.6, '#4e8a78')
      for (let k = 0; k < 6; k++) poly(c, [-21 + k * 7.2, -47, -18 + k * 7.2, -53, -15 + k * 7.2, -47], '#f4ecdc', 0.4)
      arch(c, 0, -50, 17, 17, '#c8785a')
      for (const x of [-9, 0, 9]) rod(c, [x, -51, x * 0.35, -66], 0.7, '#8c4a40', false)
      poly(c, [-3, -66, 0, -73, 3, -66], '#fff4e0', 0.4)
      poly(c, [-8, -20, 8, -20, 5, -9, -5, -9], '#e0d8ca')
      box(c, -9, -22, 18, 2.6, '#fff8ea', 0.4)
    },
    // the Leaning Tower in miniature, propped by a surveyor's plumb line
    (c) => {
      c.save()
      c.translate(-4, 0)
      c.rotate(0.11)
      box(c, -13, -12, 26, 12, '#e4dccc')
      for (let i = 0; i < 4; i++) arch(c, -9 + i * 6, -3, 2.2, 5.4, '#9a92a0', 0.3)
      for (let k = 0; k < 5; k++) {
        const y = -12 - k * 10
        box(c, -11, y - 10, 22, 10, '#a49ca6', 0.5)
        for (let i = 0; i < 6; i++) box(c, -11 + i * 4.1, y - 8, 1.6, 8, '#f6eedc', 0.2)
        box(c, -12.4, y - 11, 24.8, 2.4, '#fff6e4', 0.4)
      }
      box(c, -8, -73, 16, 11, '#ece4d4')
      for (const x of [-4, 3]) {
        arch(c, x, -65, 2.2, 4.6, '#6e6472', 0.3)
        dot(c, x, -65.4, 1.4, '#d8a040')
      }
      c.restore()
      rod(c, [24, 0, 24, -66], 1, '#a87448')
      rod(c, [16, -66, 24, -66], 1, '#a87448')
      rod(c, [16.4, -66, 16.4, -10], 0.5, '#c83a34', false)
      poly(c, [14.6, -10, 18.2, -10, 16.4, -4], '#d8a040', 0.4)
    },
    // square: a pylon of stacked old bells in an oak frame
    (c) => {
      for (const x of [-24, 24]) rod(c, [x, 0, x * 0.7, -68], 2.8, '#84583a')
      for (const [y, w] of [[-66, 40], [-34, 48]] as const) box(c, -w / 2, y, w, 3.4, '#a87246')
      for (const [x, y, q] of [[0, -62, 1], [-10, -30, 0.8], [10, -30, 0.8]] as const) {
        poly(c, [x - 4 * q, y, x + 4 * q, y, x + 6 * q, y + 12 * q, x + 9 * q, y + 17 * q, x - 9 * q, y + 17 * q, x - 6 * q, y + 12 * q], '#c08c42')
        flat(c, x - 6.4 * q, y + 12 * q, 12.8 * q, 1, '#f0cc80')
        dot(c, x, y + 18.4 * q, 1.8 * q, '#4a4450')
      }
    },
  ],
}

const snowCap = (c: Ctx, x: number, y: number, w: number, h = 3) => {
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo(x + w * 0.2, y - h * 1.3, x + w * 0.5, y - h)
  c.quadraticCurveTo(x + w * 0.84, y - h * 1.4, x + w, y)
  c.quadraticCurveTo(x + w * 0.8, y + h * 0.7, x + w * 0.62, y + h * 0.1)
  c.quadraticCurveTo(x + w * 0.36, y + h * 0.9, x, y)
  c.fillStyle = '#f8f8fe'
  c.fill()
  flat(c, x + w * 0.1, y - 0.2, w * 0.7, 0.8, 'rgba(150,160,206,0.35)')
}
const fir = (c: Ctx, x: number, h: number, balls: boolean) => {
  rod(c, [x, 0, x, -7], 2.6, '#5e4034')
  for (let k = 0; k < 4; k++) {
    const y = -5 - (k * h) / 5
    const w = 15 - k * 3
    poly(c, [x - w, y, x, y - h * 0.36, x + w, y, x + w * 0.4, y + 1.8, x - w * 0.4, y + 1.8], k % 2 ? '#3a6e56' : '#305e4e')
    poly(c, [x - w * 0.7, y - h * 0.09, x, y - h * 0.36, x + w * 0.34, y - h * 0.22, x, y - h * 0.17, x - w * 0.36, y - h * 0.16], '#f4f8fe', 0)
    if (balls) for (const s of [-0.66, 0, 0.62]) orb(c, x + w * s, y - 1.6 - Math.abs(s) * 0.4, 1.3, 1.3, k % 2 ? '#e0483e' : '#ffd05a', 0.3)
  }
}

const nurnberg: CityScenes = {
  // Lebkuchen stall: red and white cloth, gingerbread hearts and rounds on the counter, a string of bulbs, snow on the cloth
  s: (c) => {
    box(c, -24, -16, 48, 16, '#8a5236')
    for (const x of [-15, -6, 3, 12]) flat(c, x, -15, 0.7, 15, '#582e24')
    for (const [x, col] of [[-18, '#c8392f'], [-1, '#f6ecd8'], [16, '#c8392f']] as const) {
      dot(c, x - 1.6, -9.4, 2.2, col)
      dot(c, x + 1.6, -9.4, 2.2, col)
      poly(c, [x - 3.6, -8.6, x + 3.6, -8.6, x, -4], col, 0)
    }
    box(c, -26, -19, 52, 3.4, '#d8a46c')
    for (const x of [-24, 23]) rod(c, [x, -19, x, -46], 1.6, '#7a4a32')
    flat(c, -23, -45, 46, 26, 'rgba(84,40,40,0.55)')
    for (const [x, y] of [[-15, -37], [-4, -38], [7, -37], [17, -38]] as const) {
      rod(c, [x, -44, x, y], 0.5, '#f0dcb8', false)
      dot(c, x - 1.8, y + 1, 2.4, '#7a4228')
      dot(c, x + 1.8, y + 1, 2.4, '#7a4228')
      poly(c, [x - 4, y + 1.8, x + 4, y + 1.8, x, y + 7], '#7a4228', 0)
      rod(c, [x - 2.4, y + 1, x, y + 4.6, x + 2.4, y + 1], 0.6, '#fff4e4', false)
    }
    for (let k = 0; k < 5; k++) {
      orb(c, -19 + k * 6.4, -21, 3, 1.8, k % 2 ? '#f6e8d4' : '#7e4428', 0.5)
      orb(c, -19 + k * 6.4, -23.4, 2.8, 1.7, k % 2 ? '#8a4e2e' : '#f6e8d4', 0.4)
    }
    box(c, 14, -27, 8, 8, '#3f6ea8', 0.5)
    flat(c, 14, -24.6, 8, 1.2, '#ffd05a')
    awning(c, -28, -56, 56, 11, '#d23c34', '#fbf2e6', 9)
    snowCap(c, -27, -56, 54, 3.4)
    for (let k = 0; k < 7; k++) {
      dot(c, -24 + k * 8, -41.6, 2.6, 'rgba(255,214,120,0.25)')
      dot(c, -24 + k * 8, -41.6, 1, '#ffe8a8')
    }
  },
  l: (c) => {
    ironPost(c, '#2e2c3c')
    lanternHead(c, '#2e2c3c', '#ffd488')
    snowCap(c, -4.4, -40.4, 8.8, 2)
    rod(c, [-6, -28, 0, -26.6, 6, -28], 1.8, '#3e7050')
    dot(c, 0, -26.6, 1.6, '#e0483e')
  },
  t: [
    (c) => fir(c, 0, 62, false),
    // toy: stacked alphabet-free blocks and a striped ball
    (c) => {
      box(c, -16, -14, 14, 14, '#d8483c')
      box(c, -1, -14, 14, 14, '#3f78b8')
      box(c, -9, -28, 14, 14, '#f0b83c')
      orb(c, -9, -7, 3.6, 3.6, '#fff0d8', 0.3)
      poly(c, [2, -3, 6, -11, 10, -3], '#fff0d8', 0.3)
      box(c, -5, -24, 6, 6, '#fff0d8', 0.3)
      orb(c, 1, -33.6, 5.6, 5.6, '#4a9a6a')
      rod(c, [-4.4, -34, 1, -32.4, 6.4, -34], 1.6, '#fff0d8', false)
    },
    undefined,
    // the craftsmen's yard, the castle, the market, the square
    (c) => fir(c, 0, 56, true),
    undefined,
    (c) => fir(c, 0, 62, false),
    (c) => fir(c, 0, 56, true),
    (c) => fir(c, 0, 68, true),
  ],
  z: [
    // the Beautiful Fountain: a gilded stone spire in three tiers with a ring on its grille
    (c) => {
      poly(c, [-28, -9, 28, -9, 24, 0, -24, 0], '#a06a58')
      box(c, -30, -12, 60, 3.4, '#d89a80')
      for (let k = 0; k < 13; k++) rod(c, [-26 + k * 4.4, -12, -26 + k * 4.4, -24], 0.7, '#3a3646', false)
      rod(c, [-27, -24, 27, -24], 1, '#3a3646', false)
      for (const [y, w, h] of [[-12, 12, 24], [-34, 8, 18], [-50, 4.6, 14]] as const) {
        box(c, -w, y - h, w * 2, h, '#c89c50')
        for (const k of [-0.62, 0, 0.62]) {
          arch(c, k * w, y - h * 0.6, w * 0.2, w * 0.3, '#6a3c3c', 0.3)
          flat(c, k * w - w * 0.2, y - h * 0.6, w * 0.4, h * 0.46, '#6a3c3c')
          flat(c, k * w - w * 0.1, y - h * 0.56, w * 0.2, h * 0.4, ['#d8483c', '#4a80b8', '#5a9a5e'][Math.round(k * 1.6) + 1])
          poly(c, [k * w - w * 0.34, y - h, k * w, y - h - w * 0.8, k * w + w * 0.34, y - h], '#f4cc70', 0.4)
        }
      }
      poly(c, [-3, -64, 0, -81, 3, -64], '#f4cc70')
      c.beginPath()
      c.arc(12, -20, 2.6, 0, Math.PI * 2)
      c.lineWidth = 1.2
      c.strokeStyle = '#ffd45a'
      c.stroke()
      snowCap(c, -30, -12, 60, 2.6)
    },
    // toy museum: a giant wooden rocking horse
    (c) => {
      c.beginPath()
      c.arc(0, -64, 66, Math.PI * 0.32, Math.PI * 0.68)
      c.lineWidth = 4.6
      c.strokeStyle = '#4a1a22'
      c.stroke()
      c.lineWidth = 3
      c.strokeStyle = '#d8443a'
      c.stroke()
      for (const [a, b] of [[-14, -22], [-9, -12], [10, 13], [15, 23]] as const) rod(c, [a, -24, b, -3], 3, '#ecd6ae')
      orb(c, 0, -31, 21, 10, '#f4e2bc')
      poly(c, [8, -34, 16, -56, 26, -54, 33, -46, 30, -42, 23, -44, 20, -28], '#f4e2bc')
      for (const [x, y] of [[13, -52], [10, -46], [8, -40]] as const) orb(c, x, y, 3.6, 4.4, '#a8542e', 0.5)
      rod(c, [-19, -36, -27, -34, -28, -22], 3.6, '#a8542e')
      dot(c, 23, -49.4, 1.4, '#2a2230')
      rod(c, [30, -44, 18, -44], 0.9, '#3f70b0', false)
      poly(c, [-8, -41, 7, -41, 9, -30, -9, -30], '#3f70b0')
      flat(c, -8, -33, 16, 1.6, '#ffd05a')
      for (const [x, y] of [[-14, -30], [14, -30], [-12, -36]] as const) dot(c, x, y, 1.5, '#d8c090')
    },
    // the watchmaker: a giant oval pocket watch leaning on its chain
    (c) => {
      box(c, -22, -6, 44, 6, '#7a4630')
      orb(c, 0, -34, 26, 28, '#d8a43c')
      orb(c, 0, -34, 21, 23, '#fff6e0', 0.5)
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6
        rod(c, [Math.cos(a) * 16.4, -34 + Math.sin(a) * 18.4, Math.cos(a) * 19, -34 + Math.sin(a) * 21], k % 3 ? 0.8 : 1.7, '#5a3430', false)
      }
      rod(c, [0, -34, 7, -45], 1.8, '#3a3450', false)
      rod(c, [0, -34, -13, -29], 1.3, '#3a3450', false)
      dot(c, 0, -34, 2, '#d8443a')
      box(c, -4, -68, 8, 6, '#e8bc50')
      for (let k = 0; k < 5; k++) {
        c.beginPath()
        c.ellipse(9 + k * 6, -68 + k * k * 1.7, 3.6, 2.2, 0.4 + k * 0.2, 0, Math.PI * 2)
        c.lineWidth = 1.2
        c.strokeStyle = '#b8842c'
        c.stroke()
      }
    },
    // the craftsmen's yard: a tinsmith's bench under a small snowed roof, pewter jugs, a bracket sign with a star
    (c) => {
      box(c, -22, -15, 40, 4, '#a87048')
      for (const x of [-20, 12]) box(c, x, -11, 4, 11, '#7a4a34')
      for (const x of [-22, 16]) rod(c, [x, -15, x, -40], 1.6, '#7a4a34')
      for (const [x, h] of [[-15, 9], [-6, 7], [2, 10]] as const) {
        poly(c, [x - 3, -15, x - 2, -15 - h, x + 2, -15 - h, x + 3, -15], '#a8b0bc', 0.5)
        box(c, x - 2.4, -16.4 - h, 4.8, 1.6, '#c8ccd0', 0.4)
        rod(c, [x + 2.6, -13 - h, x + 5, -11.6 - h, x + 3, -17], 0.8, '#a8b0bc', false)
      }
      orb(c, 11, -18, 4, 3, '#d88c4c', 0.5)
      poly(c, [-28, -38, -20, -50, 14, -50, 22, -38], '#8c4a48')
      snowCap(c, -21, -50, 36, 4)
      rod(c, [16, -32, 29, -32], 1.1, '#3a3446')
      orb(c, 26, -25, 5, 5, '#e8b850', 0.5)
      for (let k = 0; k < 5; k++) rod(c, [26, -25, 26 + Math.sin(k * 1.257) * 3.6, -25 - Math.cos(k * 1.257) * 3.6], 1.3, '#fff2d0', false)
      dot(c, -10, -33.6, 6, 'rgba(255,214,120,0.24)')
      dot(c, -10, -33.6, 1.6, '#ffe8a8')
    },
    // Durer House: a low wooden printing press, the screw between its posts, a fresh sheet of ruled squares hanging beside it
    (c) => {
      for (const x of [-22, 6]) box(c, x, -40, 5, 40, '#8a5638')
      box(c, -24, -42, 37, 6, '#a86c44')
      rod(c, [-5, -36, -5, -26], 3.4, '#b8bcc4')
      for (const y of [-33, -30]) rod(c, [-7, y, -3, y + 1], 0.7, '#6a6e80', false)
      rod(c, [-5, -30, 18, -33], 1.8, '#4a4456')
      box(c, -16, -26, 22, 4, '#7a4a34')
      box(c, -28, -15, 46, 5, '#b87c50')
      flat(c, -15, -17.4, 20, 2.4, '#fff4dc')
      for (const x of [-26, 12]) box(c, x, -10, 4, 10, '#7a4a34')
      rod(c, [16, -39, 36, -39], 0.8, '#d8b888', false)
      poly(c, [21, -38, 35, -38, 35, -21, 21, -21], '#f8ecd0', 0.5)
      for (let k = 0; k < 16; k++) flat(c, 22.8 + (k % 4) * 2.7, -36 + (k >> 2) * 2.7, 2, 2, (k + (k >> 2)) % 2 ? '#8c7a78' : '#b8a490')
      flat(c, 23, -24, 10, 0.8, '#8c7a78')
    },
    // Kaiserburg: a windlass well under a small snowed roof
    (c) => {
      for (const x of [-20, 20]) box(c, x - 2, -50, 4, 50, '#7a4c34')
      box(c, -18, -18, 36, 18, '#a85e4e')
      for (const y of [-12, -6]) flat(c, -17.6, y, 35.2, 0.8, 'rgba(70,24,34,0.4)')
      box(c, -20, -21, 40, 3.6, '#dc9c80')
      rod(c, [-20, -40, 24, -40], 3.4, '#a87248')
      rod(c, [24, -40, 24, -33, 29, -33], 1.4, '#4a4456')
      rod(c, [0, -38, 0, -26], 0.9, '#d8b888', false)
      poly(c, [-4.6, -28, 4.6, -28, 3.6, -20, -3.6, -20], '#8a5c3a')
      poly(c, [-28, -49, 0, -67, 28, -49], '#8c4a48')
      poly(c, [-22, -53, 0, -68, 22, -53, 12, -56, 2, -53, -9, -57], '#f8f8fe', 0.3)
    },
    // Christmas market carousel
    (c) => {
      box(c, -32, -7, 64, 7, '#c23a34')
      for (let k = 0; k < 8; k++) dot(c, -28 + k * 8, -3.5, 1.4, '#ffd05a')
      for (const x of [-24, 0, 24]) rod(c, [x, -7, x, -48], 1.4, '#f0c04a')
      for (const [x, col] of [[-13, '#f4ecdc'], [12, '#c88a54']] as const) {
        rod(c, [x, -7, x, -48], 0.9, '#f0c04a')
        orb(c, x, -22, 8, 4.4, col)
        poly(c, [x + 4, -24, x + 7, -34, x + 13, -31, x + 10, -28, x + 8, -20], col)
        for (const k of [-5, -2, 3, 6]) rod(c, [x + k, -19, x + k * 1.3, -12], 1.4, col)
        poly(c, [x - 4, -27, x + 3, -27, x + 4, -21, x - 5, -21], '#3f78b8', 0.4)
      }
      awning(c, -36, -56, 72, 9, '#d23c34', '#fff2dc', 9)
      poly(c, [-34, -56, 0, -76, 34, -56], '#d23c34')
      poly(c, [-14, -56, 0, -76, 2, -56], '#fff2dc', 0)
      snowCap(c, -26, -61, 52, 4)
      orb(c, 0, -77, 2.6, 2.6, '#ffd05a', 0.5)
    },
    // square: a candle-lit wooden pyramid with a turning fan
    (c) => {
      for (const [y, w] of [[0, 30], [-18, 23], [-35, 16], [-50, 9]] as const) {
        box(c, -w, y - 4, w * 2, 4, '#b8763e')
        if (y > -50) for (const s of [-1, 1]) {
          rod(c, [s * (w - 3), y - 4, s * (w - 6), y - 18], 1.2, '#8a5230')
          box(c, s * (w - 9) - 1.4, y - 11, 2.8, 7, '#fff4dc', 0.3)
          dot(c, s * (w - 9), y - 13.4, 3, 'rgba(255,206,110,0.3)')
          poly(c, [s * (w - 9) - 1.1, y - 11.6, s * (w - 9), y - 15, s * (w - 9) + 1.1, y - 11.6], '#ffb83c', 0)
        }
      }
      for (const [x, y, col] of [[-6, -4, '#d23c34'], [6, -4, '#3f78b8'], [0, -22, '#4a9a6a'], [0, -39, '#d23c34']] as const) {
        poly(c, [x - 3, y, x - 1.8, y - 8, x + 1.8, y - 8, x + 3, y], col, 0.5)
        dot(c, x, y - 9.6, 1.9, '#f0c494')
      }
      rod(c, [0, -54, 0, -68], 1.2, '#8a5230')
      for (const s of [-1, 1]) for (const k of [0.4, 1]) poly(c, [0, -66, s * 24 * k, -70 - 3 * k, s * 24 * k, -65, 0, -64], '#e0ac6a', 0.4)
    },
  ],
}

/** Bains des Paquis: the white lighthouse on its boards, two striped cabins, a life ring */
const pierBaths = (c: Ctx) => {
  for (const x of [-40, -20, 0, 20, 38]) rod(c, [x, 0, x, -5], 2.4, '#8a7a66')
  box(c, -46, -8, 92, 3.6, '#dccfb4')
  poly(c, [-10, -8, 10, -8, 6.6, -52, -6.6, -52], '#fbf8ee')
  for (const y of [-20, -38]) flat(c, -8.2, y, 16.4, 1.2, '#c8ccd0')
  box(c, -3, -19, 6, 11, '#4a7aa4', 0.4)
  box(c, -10, -55, 20, 3.4, '#e4e6e4', 0.4)
  box(c, -5, -64, 10, 9, '#ffe9a8', 0.4)
  for (const x of [-5, 0, 4.6]) flat(c, x, -64, 0.8, 9, '#4a7a70')
  poly(c, [-7, -64, 0, -72, 7, -64], '#5a9a84')
  dot(c, 0, -73, 1.3, '#e8bc58')
  for (const [x, col] of [[-41, '#4a90c0'], [17, '#e0586c']] as const) {
    box(c, x, -32, 22, 24, '#fbf4e2')
    for (let k = 0; k < 4; k++) flat(c, x + 1 + k * 5.4, -31, 2.7, 22, col)
    poly(c, [x - 2, -32, x + 11, -41, x + 24, -32], col)
  }
  orb(c, 28, -20, 5, 5, '#f07a4a', 0.4)
  orb(c, 28, -20, 2.4, 2.4, '#fbf4e2', 0)
}

/** yew cone in a white Versailles box */
const boxedYew = (c: Ctx) => {
  box(c, -8, -10, 16, 10, '#f2efe2')
  for (const x of [-8, 7]) orb(c, x + 0.5, -11, 1.4, 1.4, '#d8d4c4', 0.3)
  rod(c, [-6, -8, 6, -2], 0.7, '#c4c0b0', false)
  crown(c, [[0, -13, 7], [0, -20, 6], [0, -27, 4.8], [0, -33, 3.6], [0, -38, 2.2]], '#4e8a5a')
}

const cenevre: CityScenes = {
  // chocolate stall: a copper melting kettle, marmites with ribbons, bars in gold foil, a slate blue awning
  s: (c) => {
    box(c, -24, -16, 48, 16, '#5e4436')
    for (const x of [-14, 0, 14]) {
      box(c, x - 6, -13, 12, 9, '#7c5a44', 0.4)
      orb(c, x, -8.6, 2.6, 2.6, '#e8bc54', 0.3)
    }
    box(c, -26, -19, 52, 3.4, '#f0e8d8')
    orb(c, -15, -23, 8, 5.4, '#c8743c')
    orb(c, -15, -27, 7.4, 2, '#5a2c20', 0.5)
    rod(c, [-13, -27, -8, -40], 1.4, '#d8a868')
    steam(c, -18, -31)
    for (const [x, q] of [[2, 1], [13, 0.8]] as const) {
      orb(c, x, -24, 5.4 * q, 5 * q, '#7a3e28')
      box(c, x - 5.6 * q, -28.6, 11.2 * q, 2, '#9a5638', 0.3)
      flat(c, x - 5 * q, -24.6, 10 * q, 1.6, '#e0383c')
      dot(c, x, -23.8, 1.5 * q, '#ffd45a')
      for (const [k, col] of [[-2.6, '#f08a34'], [0, '#8cc85a'], [2.6, '#e8423a']] as const) dot(c, x + k * q, -30, 1.6 * q, col)
    }
    for (let k = 0; k < 3; k++) box(c, 18.4, -22 - k * 2.6, 6, 2.6, k % 2 ? '#ffd45a' : '#6a3626', 0.3)
    for (const x of [-24, 23]) rod(c, [x, -19, x, -45], 1.4, '#46566a')
    awning(c, -28, -54, 56, 10, '#4a7aa4', '#fbf8ee', 9)
  },
  l: (c) => {
    ironPost(c, '#2c4a5c')
    lanternHead(c, '#2c4a5c', '#fff0bc')
    flowers(c, -6.4, -25, 12.8, ['#f04a6a', '#ffb4c4', '#fff4e4'])
  },
  t: [
    // small enough to stand under the hanging wall of the baths
    (c) => {
      c.scale(0.62, 0.62)
      pierBaths(c)
    },
    (c) => boxedYew(c),
    // the workshop's regulator: a tall pendulum clock
    (c) => {
      box(c, -9, -5, 18, 5, '#6a3e2c')
      box(c, -7, -40, 14, 35, '#8e5638')
      flat(c, -4.6, -37, 9.2, 28, '#3e2a28')
      rod(c, [0, -37, 2.4, -17], 0.9, '#e8bc58', false)
      orb(c, 2.6, -15.4, 3, 3, '#e8bc58', 0.4)
      box(c, -10, -58, 20, 18, '#a86a44')
      orb(c, 0, -49, 7, 7, '#fff8e6', 0.5)
      rod(c, [0, -49, 0, -54], 1, '#34303c', false)
      rod(c, [0, -49, 3.6, -47], 1, '#34303c', false)
      poly(c, [-11, -58, 0, -65, 11, -58], '#8e5638')
    },
    // nave candlestick
    (c) => {
      for (const k of [-1, 1]) rod(c, [0, -6, k * 7, 0], 1.6, '#4a4c58')
      rod(c, [0, -5, 0, -34], 1.8, '#4a4c58')
      rod(c, [-10, -38, -10, -34, 10, -34, 10, -38], 1.4, '#4a4c58')
      for (const x of [-10, 0, 10]) {
        box(c, x - 1.6, -46, 3.2, 9, '#fff0d0', 0.3)
        dot(c, x, -49, 4, 'rgba(255,214,130,0.25)')
        poly(c, [x - 1.4, -47, x, -52, x + 1.4, -47], '#ffc04a', 0)
      }
    },
    // chestnut in the cathedral court
    (c) => {
      rod(c, [0, 0, 0.6, -24], 4, '#7a5a48')
      crown(c, [[-11, -30, 8], [11, -30, 8], [-7, -41, 9], [7, -41, 9], [0, -50, 8]], '#5e9450')
      for (const [x, y] of [[-10, -34], [-4, -44], [6, -36], [10, -42], [1, -53]] as const) poly(c, [x - 1.6, y + 2, x, y - 4, x + 1.6, y + 2], '#fff0dc', 0.3)
    },
    // helium flask of the tunnel
    (c) => {
      box(c, -9, -3, 18, 3, '#3a4a5c')
      box(c, -8, -30, 16, 27, '#e88a34')
      arch(c, 0, -30, 8, 7, '#e88a34')
      flat(c, -8, -22, 16, 3, '#f4f2ea')
      box(c, -2.4, -41, 4.8, 4.6, '#c8d0d8', 0.4)
      rod(c, [2.4, -39, 13, -39, 13, -10, 8, -10], 1.6, '#a8b4c0')
      for (const y of [-14, -10, -6]) flat(c, -5, y, 6, 1.2, '#7a3e18')
    },
    (c) => boxedYew(c),
  ],
  z: [
    (c) => pierBaths(c),
    // the English Garden's flower dial: a sloping ring of flowers, twelve white marks, two hands laid over the bed
    (c) => {
      c.scale(0.64, 0.64)
      poly(c, [-44, 0, -36, -9, 36, -9, 44, 0], '#5a9a4c')
      orb(c, 0, -20, 31, 17, '#4a8a44')
      flowers(c, -26, -31, 52, ['#f04a6a', '#ffb4c4', '#fff4e4'])
      orb(c, 0, -20, 23, 12, '#e0486a', 0.4)
      orb(c, 0, -20, 19, 9.6, '#ffd05a', 0.3)
      orb(c, 0, -20, 15.4, 7.6, '#8a5a40', 0.4)
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6
        dot(c, Math.cos(a) * 27, -20 + Math.sin(a) * 14.4, 1.7, '#fff8e6')
      }
      rod(c, [0, -20, -13, -26], 1.6, '#fff4dc')
      rod(c, [0, -20, 5, -31], 1.6, '#fff4dc')
      dot(c, 0, -20, 2.4, '#e8bc58')
      flowers(c, -36, -4, 72, ['#8a62c8', '#fff4e4', '#ffd05a'])
    },
    // watch workshop: a bench with a loupe lamp and a half-open movement
    (c) => {
      for (const x of [-32, 28]) box(c, x, -20, 4, 20, '#6e4632')
      box(c, -36, -24, 72, 4.4, '#a86e42')
      box(c, 8, -20, 19, 12, '#8a5638')
      for (const y of [-17, -12]) dot(c, 17.5, y, 1, '#f0c45a')
      orb(c, -8, -41, 16, 16, '#d0a03c')
      orb(c, -8, -41, 13, 13, '#8c949c', 0.5)
      for (const [x, y, r, col] of [[-12, -45, 6, '#e8bc50'], [-2, -40, 5, '#c8ced4'], [-11, -35, 4, '#e8bc50']] as const) {
        orb(c, x, y, r, r, col, 0.5)
        dot(c, x, y, r * 0.5, deep(col))
        dot(c, x, y, r * 0.24, '#e0405c')
      }
      rod(c, [26, -24, 27, -44, 14, -56], 1.6, '#48566a')
      poly(c, [10, -52, 18, -60, 21, -54, 13, -48], '#4a7aa4')
      poly(c, [11, -50, 16, -48, 8, -26, -2, -30], 'rgba(255,240,180,0.22)', 0)
      for (const [x, k] of [[29, '#d8443e'], [32, '#4a7aa4']] as const) rod(c, [x, -24, x + 1, -33], 1.3, k)
    },
    // cathedral square: a small belfry frame with four bells and their colours
    (c) => {
      for (const x of [-30, 26]) box(c, x, -58, 5, 58, '#9a9c94')
      poly(c, [-36, -58, 0, -74, 36, -58], '#74a898')
      box(c, -34, -58, 68, 4, '#d8d6c4')
      for (const [k, col] of [[-19, '#d8a440'], [-6, '#c08a3c'], [7, '#d8a440'], [19, '#c08a3c']] as const) {
        const h = 10 + (k + 19) * 0.12
        rod(c, [k, -54, k, -49], 1, '#4a5662')
        poly(c, [k - 2.6, -49, k + 2.6, -49, k + 3.4, -49 + h * 0.7, k + 5, -49 + h, k - 5, -49 + h, k - 3.4, -49 + h * 0.7], col)
        dot(c, k, -48 + h, 1.4, '#48424e')
      }
      box(c, -34, -4, 68, 4, '#b4b4a6')
    },
    // Reformers' Wall: a long pale limestone slab, four tall plain figures in long gowns worked out of the stone, ivy on the ends
    (c) => {
      box(c, -48, -6, 96, 6, '#b8b09c')
      box(c, -45, -62, 90, 56, '#d8d0bc')
      box(c, -48, -66, 96, 5, '#f0e8d4')
      for (const [x, h] of [[-24, 45], [-8, 47], [8, 46], [24, 44]] as const) {
        poly(c, [x - 6.4, -6, x - 5, -h + 14, x - 3, -h + 9, x + 3, -h + 9, x + 5, -h + 14, x + 6.4, -6], '#ece4d0')
        for (const k of [-2.6, 0.4, 3]) flat(c, x + k, -h + 17, 0.8, h - 25, '#b4ac98')
        rod(c, [x - 4.4, -h + 17, x, -h + 22, x + 4.4, -h + 17], 2, '#ece4d0', false)
        box(c, x - 2.4, -h + 19, 4.8, 5, '#c4bca8', 0.3)
        orb(c, x, -h + 5, 3.4, 4, '#ece4d0', 0.5)
        flat(c, x - 3.6, -h + 1, 7.2, 1.8, '#c4bca8')
      }
      crown(c, [[-44, -60, 5], [-45, -50, 4.4], [-42, -42, 3.6], [44, -62, 5], [45, -53, 4], [38, -64, 4]], '#5c8e50')
    },
    // the collider ring: a cut dipole, blue shell, orange yokes, twin bright beam pipes
    (c) => {
      c.scale(0.74, 0.74)
      for (const x of [-26, 18]) poly(c, [x, -10, x + 8, -10, x + 10, 0, x - 2, 0], '#8a94a0')
      box(c, -40, -52, 78, 42, '#3470b8')
      flat(c, -39, -50, 76, 3, '#7ab0e4')
      for (const x of [-36, -14, 8, 30]) box(c, x, -53, 5, 44, '#e8893a', 0.5)
      orb(c, 38, -31, 9, 21, '#d4dce2')
      orb(c, 38, -31, 7, 16.4, '#5a6a7c', 0.4)
      for (const y of [-37, -25]) {
        orb(c, 38, y, 3.6, 4.2, '#e8b04a', 0.4)
        dot(c, 38, y, 1.8, '#d8fbff')
      }
      rod(c, [-30, -52, -30, -62, 12, -62, 12, -52], 1.8, '#c8d0d8')
      flat(c, -8, -34, 12, 7, '#f4f2ea')
      for (const y of [-32.4, -30, -27.6]) flat(c, -6.4, y, 8.6, 0.9, '#3a4a5c')
    },
    // the square: the wooden Globe in small, ribs round a dark sphere, on a steel foot
    (c) => {
      poly(c, [-22, -7, 22, -7, 26, 0, -26, 0], '#8c98a2')
      orb(c, 0, -38, 33, 33, '#7a5240')
      for (const k of [-0.82, -0.48, 0, 0.48, 0.82]) {
        c.beginPath()
        c.ellipse(0, -38, Math.abs(k) * 32 + 0.5, 32, 0, k < 0 ? Math.PI / 2 : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : Math.PI / 2)
        c.lineWidth = 3.2
        c.strokeStyle = '#6a4434'
        c.stroke()
        c.lineWidth = 2.1
        c.strokeStyle = k > 0.6 ? '#b07a4c' : '#dca468'
        c.stroke()
      }
      for (const [y, r] of [[-54, 27], [-38, 32], [-22, 27]] as const) {
        c.beginPath()
        c.ellipse(0, y, r, 4, 0, 0, Math.PI)
        c.lineWidth = 1.8
        c.strokeStyle = '#e8b880'
        c.stroke()
      }
      arch(c, 0, -7, 6, 5, '#3a4654', 0.4)
      flat(c, -6, -7.4, 12, 1.4, '#a8e0f0')
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Houston

const HANGAR = '#8c98b4'
const PAD_ORANGE = '#f0803a'

/** shipping box: ribbed side, door bars at the right */
const seaBox = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  box(c, x, y, w, h, col)
  for (let q = 3; q < w - 9; q += 3.4) flat(c, x + q, y + 1.6, 1.1, h - 3.2, deep(col))
  for (const q of [w - 7, w - 3.6]) rod(c, [x + q, y + 1.4, x + q, y + h - 1.4], 0.7, warm(col), false)
}

/** embroidered mission patches in rows, model rockets on the counter, a striped awning; no words, no real emblem */
const patchStall: Paint = (c) => {
  box(c, -28, -18, 56, 18, '#4c5c86')
  flat(c, -28, -12, 56, 3, PAD_ORANGE)
  box(c, -31, -21, 62, 3.4, '#e8dcc8')
  for (const x of [-29, 28]) rod(c, [x, -20, x, -56], 1.6, HANGAR)
  box(c, -26, -50, 52, 25, '#c8a47c')
  for (const [x, y, col, ring] of [[-19, -43, '#2e3c74', '#f4c04a'], [-7, -43, '#c8443a', '#f8ecd4'], [5, -43, '#2e8088', '#f0803a'], [17, -43, '#6c4a90', '#f4c04a'], [-13, -32.4, '#f0a040', '#2e3c74'], [-1, -32.4, '#2e3c74', '#c8d8e8'], [11, -32.4, '#4c8a58', '#f8ecd4']] as const) {
    orb(c, x, y, 5, 4.8, ring, 0.5)
    dot(c, x, y, 3.8, col)
  }
  // little pictures: moon, star, planet ring, rocket, sun, comet, leaf
  dot(c, -19, -43, 1.8, '#f8ecd4')
  dot(c, -18, -43.6, 1.6, '#2e3c74')
  for (const [x, y] of [[-7, -43], [17, -43]] as const) for (const r of [0, 0.785, 1.571, 2.356]) rod(c, [x - Math.cos(r) * 2.2, y - Math.sin(r) * 2.2, x + Math.cos(r) * 2.2, y + Math.sin(r) * 2.2], 0.6, '#fff0c4', false)
  dot(c, 5, -43, 1.7, '#ffd890')
  rod(c, [1.8, -42, 8.2, -44], 0.7, '#ffffff', false)
  poly(c, [-14.4, -30.6, -13, -36, -11.6, -30.6], '#fff8ec', 0.3)
  for (const [x, col] of [[-1, '#ffe08a'], [11, '#e0f0c0']] as const) {
    dot(c, x + 1, -33, 1.5, col)
    rod(c, [x, -32, x - 2.6, -30.4], 0.8, col, false)
  }
  for (const [x, h, col] of [[-20, 15, '#f4f0ea'], [-3, 11, '#f0803a'], [19, 17, '#f4f0ea']] as const) {
    poly(c, [x - 5, -21, x - 2, -26, x + 2, -26, x + 5, -21], '#c8443a', 0.4)
    poly(c, [x - 2.4, -21, x - 2.4, -21 - h * 0.66, x, -21 - h, x + 2.4, -21 - h * 0.66, x + 2.4, -21], col, 0.5)
    dot(c, x, -21 - h * 0.55, 1, '#4a90c8')
  }
  awning(c, -33, -65, 66, 10, '#3a4a80', '#fdf4e4', 9)
}

const houston: CityScenes = {
  s: patchStall,
  l: (c) => {
    // pad floodlight on a square mast
    box(c, -3.4, -3, 6.8, 3, '#4a5474', 0.4)
    rod(c, [-1.4, -3, -1, -31], 0.9, '#6a769a')
    rod(c, [1.4, -3, 1, -31], 0.9, '#6a769a')
    for (let y = -5; y > -28; y -= 4.6) rod(c, [-1.4, y, 1.4, y - 4.6], 0.5, '#6a769a', false)
    box(c, -5.6, -40, 11.2, 9, '#4a5474')
    flat(c, -4.6, -39, 9.2, 7, '#ffe8b0')
    for (const x of [-1.6, 1.6]) flat(c, x - 0.3, -39, 0.6, 7, '#c89a60')
    flat(c, -4.6, -39, 9.2, 1.2, '#fffbe6')
  },
  // by part: patch stall by the first visitor, station mock-up (pool), rubber plant (tunnels), -, -, dock crane (channel), pelican (pier); square: dish
  t: [
    patchStall,
    // station mock-up: a drum with a round hatch, handrails, a folded solar wing on its mast
    (c) => {
      for (const x of [-26, 18]) poly(c, [x, -9, x + 8, -9, x + 11, 0, x - 3, 0], HANGAR)
      box(c, -34, -42, 62, 33, '#dce0e4')
      flat(c, -34, -42, 62, 7, '#ffffff')
      flat(c, -34, -16, 62, 7, '#a4aec4')
      for (const x of [-22, -6, 14]) flat(c, x, -42, 1.3, 33, '#a4aec4')
      for (const y of [-33, -20]) rod(c, [-31, y, -24, y], 1.2, '#f4b83c')
      orb(c, 4, -26, 9, 9.6, '#aab4c8')
      orb(c, 4, -26, 6, 6.6, '#2c3a68', 0.5)
      dot(c, 2, -28.4, 1.5, '#d4f0ff')
      for (let k = 0; k < 8; k++) dot(c, 4 + Math.cos(k * 0.785) * 7.6, -26 + Math.sin(k * 0.785) * 8.2, 0.7, '#5c6888')
      poly(c, [28, -40, 36, -34, 36, -17, 28, -11], '#c4ccd8')
      rod(c, [-14, -42, -14, -60], 1.4, HANGAR)
      box(c, -40, -70, 52, 10, '#3c5890')
      for (let k = 1; k < 8; k++) flat(c, -40 + k * 6.5, -70, 0.8, 10, '#e0b460')
    },
    // tunnel planter: rubber plant in a steel tub
    (c) => {
      box(c, -9, -12, 18, 12, '#8c98b4')
      flat(c, -9, -8, 18, 2, PAD_ORANGE)
      for (const [x, y, r] of [[-8, -30, -0.6], [8, -31, 0.6], [-4, -38, -0.25], [5, -40, 0.3], [0, -46, 0], [-9, -21, -0.9], [9, -22, 0.9]] as const) {
        rod(c, [0, -12, x * 0.6, y + 6], 1.1, '#5a7a4e')
        c.save()
        c.translate(x, y)
        c.rotate(r)
        orb(c, 0, 0, 3.6, 6.6, '#4e8a5e', 0.6)
        rod(c, [0, -5, 0, 5], 0.5, '#a8cc98', false)
        c.restore()
      }
    },
    undefined,
    undefined,
    // dock crane cabin on its leg, a hook block hanging beside it
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 12, 0, s * 6, -44], 2.4, '#d86c38')
      for (const y of [-12, -26]) rod(c, [-10 + (y + 12) * -0.1, y, 10 - (y + 12) * -0.1, y], 1.4, '#d86c38')
      rod(c, [-10, -12, 7, -27], 1.1, '#d86c38')
      box(c, -13, -62, 26, 18, '#e8a040')
      poly(c, [-10, -59, 4, -59, 4, -49, -10, -49], '#a4d4e4', 0.5)
      poly(c, [-10, -59, -4, -59, -8, -49, -10, -49], '#e4f8fc', 0)
      box(c, -16, -66, 46, 4.4, '#d86c38')
      rod(c, [25, -62, 25, -34], 0.9, '#4a4660', false)
      box(c, 21.4, -36, 7.4, 6, '#f4c04a', 0.5)
      rod(c, [25, -30, 25, -26, 28.4, -24, 26, -20.6, 22.6, -22], 1.7, '#5c6888')
      dot(c, 25, -33, 1.1, '#3a3450')
    },
    // pier piles with a brown pelican and a gull, a coil of rope
    (c) => {
      for (const [x, h] of [[-20, 26], [-10, 18], [16, 30]] as const) {
        box(c, x - 4, -h, 8, h, '#8c705e')
        orb(c, x, -h, 4.2, 1.6, '#c4a488', 0.4)
        flat(c, x - 4, -5, 8, 1.6, '#5c4c54')
      }
      rod(c, [-6, -13, 4, -8, 12, -14], 1.4, '#e0c490')
      orb(c, 16, -37, 8, 6, '#9a7c68')
      poly(c, [9, -38, 20, -41, 26, -34, 14, -32], '#7c6054', 0.4)
      rod(c, [11, -40, 8, -47, 11, -53], 3.2, '#f0e0c4')
      orb(c, 10.6, -54, 3.6, 3, '#f8ecc8', 0.5)
      poly(c, [8, -55, -5, -50, -3, -46, 5, -46, 9, -51], '#e8a860', 0.5)
      dot(c, 9.8, -54.6, 0.7, '#3a2c3c')
      orb(c, -20, -31, 6, 3.6, '#fbf8f2', 0.5)
      poly(c, [-21, -33, -12, -32, -20, -29], '#98a8bc', 0.4)
      orb(c, -25.4, -34.6, 2.6, 2.3, '#fbf8f2', 0.5)
      poly(c, [-27.6, -35, -31.4, -33.8, -27.6, -33.4], '#f0a040', 0.3)
      dot(c, -26, -35, 0.6, '#3a2c3c')
      for (const y of [-1.6, -4.4]) orb(c, 3, y, 7, 2.4, '#e0c490', 0.5)
    },
    // space walk stand: a tall antenna dish on a lattice mast, pointed at the Earth
    (c) => {
      box(c, -12, -4, 24, 4, HANGAR)
      for (const s of [-1, 1]) rod(c, [s * 6, -4, s * 2, -44], 1.4, '#e4e8ec')
      for (let k = 0; k < 4; k++) rod(c, [-5.6 + k, -6 - k * 10, 4.6 - k, -14 - k * 10], 1, '#aab4c8', false)
      c.save()
      c.translate(0, -52)
      c.rotate(-0.5)
      orb(c, 0, 0, 21, 8, '#dce2ea')
      orb(c, 0, -1.4, 17, 5, '#a4b0c8', 0.4)
      for (const x of [-15, 15]) rod(c, [x, -2, 0, -17], 0.9, '#f4f0e8')
      dot(c, 0, -18, 2.2, PAD_ORANGE)
      c.restore()
      box(c, 7, -30, 8, 9, '#e0b460', 0.5)
    },
  ],
  // by part: the rocket on its side, returned capsule (pool), -, bridge pier with bats (bayou), -, boxes (channel), ferris wheel; square: tool sledge
  z: [
    // the rocket that lies on its side in the park: white tanks with black squares, five bells, cradle wagons, escape tower at the nose
    (c) => {
      for (const x of [-34, -8, 20]) {
        poly(c, [x - 8, -14, x + 8, -14, x + 10, -5, x - 10, -5], HANGAR)
        for (const q of [-6, 0, 6]) wheel(c, x + q, 3, '#5c6684')
      }
      for (const [y, h] of [[-37, 7], [-28, 8], [-19, 7]] as const) poly(c, [-44, y + 1.6, -53, y - 1, -53, y + h, -44, y + h - 1.6], '#b88460', 0.5)
      box(c, -45, -42, 40, 29, '#f4f0ea')
      poly(c, [-5, -42, 1, -39, 1, -16, -5, -13], '#d8d4d4')
      box(c, 1, -39, 24, 23, '#f4f0ea')
      poly(c, [25, -39, 31, -35, 31, -20, 25, -16], '#d8d4d4')
      box(c, 31, -35, 7, 15, '#aab4c8')
      poly(c, [38, -35, 46, -30, 46, -25, 38, -20], '#f4f0ea')
      rod(c, [46, -27.5, 55, -27.5], 1.4, '#d8483a')
      // the shaded belly, a lit back, black roll marks, bands
      flat(c, -45, -21, 40, 8, 'rgba(70,72,116,0.28)')
      flat(c, 1, -22, 24, 6, 'rgba(70,72,116,0.28)')
      flat(c, -45, -40, 40, 2.4, '#ffffff')
      flat(c, 1, -37.4, 24, 2, '#ffffff')
      for (const [x, y, w, h] of [[-38, -42, 5, 9], [-38, -24, 5, 11], [-28, -33, 5, 9], [-16, -42, 4, 9], [-16, -24, 4, 11], [7, -39, 4, 8], [16, -31, 4, 8]] as const) flat(c, x, y, w, h, '#3a3e58')
      for (const x of [-10, 21]) flat(c, x, x < 0 ? -42 : -39, 2, x < 0 ? 29 : 23, PAD_ORANGE)
      poly(c, [-45, -42, -36, -42, -45, -53], '#c8ccd8')
      poly(c, [-45, -13, -36, -13, -45, -4], '#8c94ac')
    },
    // a returned capsule on its cradle: scorched cone, round hatch, folded parachute lines
    (c) => {
      for (const x of [-24, 18]) poly(c, [x, -8, x + 6, -8, x + 9, 0, x - 3, 0], HANGAR)
      box(c, -30, -11, 60, 3.4, '#5c6888')
      poly(c, [-28, -14, -11, -50, 11, -50, 28, -14], '#b8a090')
      poly(c, [-28, -14, -11, -50, -4, -50, -12, -14], '#d8c4ac', 0)
      poly(c, [14, -14, 5, -50, 11, -50, 28, -14], '#82707e', 0)
      for (const [x, y, q] of [[-14, -22, 5], [6, -19, 6], [17, -26, 4]] as const) orb(c, x, y, q, q * 0.6, '#7c6468', 0)
      box(c, -29, -15, 58, 3.6, '#6a5058', 0.5)
      orb(c, 0, -33, 7, 7.4, '#8c98b4')
      orb(c, 0, -33, 4.6, 5, '#2c3a68', 0.4)
      dot(c, -1.6, -35, 1.3, '#dcecff')
      box(c, -8, -55, 16, 5, '#dcd8dc')
      rod(c, [-6, -55, -2, -68, 0, -72, 3, -67, 7, -55], 0.8, '#f0dcc0', false)
      poly(c, [-8, -67, 0, -76, 9, -68, 5, -64, 0, -66, -4, -63], PAD_ORANGE)
      flat(c, -20, -20, 5, 3, PAD_ORANGE)
    },
    undefined,
    // under the bridge: a concrete pier with a round arch, bats leaving at dusk, reeds and a white egret
    (c) => {
      poly(c, [-40, -66, 40, -66, 40, -56, 22, -54, 13, -44, 12, 0, -12, 0, -13, -44, -22, -54, -40, -56], '#8c9088')
      poly(c, [-40, -66, 40, -66, 40, -63, -40, -63], '#d4d4bc', 0)
      poly(c, [4, -54, 22, -54, 13, -44, 12, 0, 4, 0], '#6c7274', 0)
      for (const y of [-14, -30]) flat(c, -12, y, 24, 0.9, '#6c7274')
      for (const [x, h] of [[-9, 9], [-5, 14], [0, 8]] as const) rod(c, [x, -56, x + 1, -56 + h], 1.6, '#6c9650', false)
      for (const [x, y, q] of [[-34, -40, 1], [-25, -47, 0.8], [27, -42, 1], [36, -34, 1.2], [22, -30, 0.7], [-38, -27, 0.8]] as const) {
        poly(c, [x, y, x - 3 * q, y - 2.6 * q, x - 7 * q, y - 1.6 * q, x - 5 * q, y + 0.4 * q, x - 3 * q, y + 0.2 * q, x, y + 2.4 * q, x + 3 * q, y + 0.2 * q, x + 5 * q, y + 0.4 * q, x + 7 * q, y - 1.6 * q, x + 3 * q, y - 2.6 * q], '#4c3c5c', 0.3)
      }
      for (const [x, h] of [[17, 17], [20, 23], [23, 19], [26, 25], [29, 16]] as const) {
        rod(c, [x, 0, x + 1, -h], 1.1, '#7c9450')
        orb(c, x + 1, -h - 2, 1.4, 3, '#8a5c40', 0.3)
      }
      for (const s of [0, 3]) rod(c, [38 + s, 0, 39 + s, -10], 0.8, '#5a4a50', false)
      orb(c, 41, -14, 6.4, 4, '#fbf6ea', 0.5)
      rod(c, [45, -16, 49, -22, 45, -27, 48, -31], 1.8, '#fbf6ea')
      poly(c, [49, -32, 54.6, -30, 49, -29.6], '#f0b040', 0.3)
    },
    undefined,
    // ship channel: stacked boxes and a crane hook
    (c) => {
      seaBox(c, -40, -20, 44, 20, '#4a78a8')
      seaBox(c, 6, -20, 34, 20, '#d8683e')
      seaBox(c, -26, -40, 44, 20, '#d8a84a')
      rod(c, [-4, -82, -4, -58], 1.2, '#4a4660', false)
      box(c, -9, -60, 10, 5, PAD_ORANGE)
      for (const x of [-24, 16]) rod(c, [-4, -55, x, -41], 0.8, '#5c6888', false)
      dot(c, -4, -57.6, 1.2, '#fff0c0')
    },
    // the pier's ferris wheel: coloured cabins, warm bulbs, a small ticket hut
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 22, 0, 0, -42], 2.6, '#e8e0d4')
      const [cx, cy, r] = [0, -43, 34]
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6
        rod(c, [cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r], 0.9, '#e0785c', false)
      }
      for (const [q, w] of [[r, 1.7], [r * 0.8, 1]] as const) {
        const p: number[] = []
        for (let k = 0; k <= 36; k++) p.push(cx + Math.cos((k * Math.PI) / 18) * q, cy + Math.sin((k * Math.PI) / 18) * q)
        rod(c, p, w, '#d84c48')
      }
      for (let k = 0; k < 24; k++) dot(c, cx + Math.cos((k * Math.PI) / 12) * r * 0.8, cy + Math.sin((k * Math.PI) / 12) * r * 0.8, 1, '#ffe8a4')
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + 0.26
        const x = cx + Math.cos(a) * r
        const y = cy + Math.sin(a) * r
        const col = ['#3c9cb0', '#f4b840', '#e86c50', '#6ca870', '#8c70b0', '#f090a0'][k]
        arch(c, x, y + 3, 5.4, 4.4, col, 0.5)
        box(c, x - 4.6, y + 5, 9.2, 4, col, 0.5)
      }
      orb(c, cx, cy, 5, 5, '#f4b840')
      box(c, 32, -20, 17, 20, '#48909c')
      flat(c, 35, -16, 11, 7, '#ffe0a0')
      awning(c, 29.6, -26, 23, 5, '#e86c50', '#fdf4e4', 5)
    },
    // a tool sledge on the girder: gold foil box, folded solar wings, a tethered lamp
    (c) => {
      box(c, -14, -5, 28, 5, HANGAR)
      box(c, -11, -26, 22, 21, '#d8a44c')
      for (const p of [[-11, -20, -3, -23, 2, -18, 11, -22], [-11, -10, -4, -13, 4, -9, 11, -13]] as const) rod(c, p, 0.8, '#f8dc98', false)
      for (const s of [-1, 1]) {
        rod(c, [s * 11, -17, s * 20, -30], 1.5, '#e4e8ec')
        poly(c, [s * 18, -34, s * 46, -52, s * 50, -40, s * 24, -22], '#3c5c98')
        for (let k = 1; k < 5; k++) rod(c, [s * (18 + k * 5.6), -34 - k * 3.6, s * (24 + k * 5.2), -22 - k * 3.6], 0.6, '#e0b460', false)
        rod(c, [s * 21, -28, s * 48, -46], 0.6, '#e0b460', false)
      }
      rod(c, [0, -26, 0, -38], 1.4, '#e4e8ec')
      orb(c, 0, -42, 4.6, 4.6, '#fff0c0')
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Uyuni

const RUST = '#b4583a'
const SALT = '#f8f0f4'

const uyuni: CityScenes = {
  // salt crafts stall: a counter of cut salt blocks, carved llamas and dice, wool hats and an aguayo canopy
  s: (c) => {
    for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) box(c, -25 + k * 13 - (j % 2) * 3 + 1.5, -5.4 - j * 5.4, 12.6, 5.2, j % 2 ? '#ecdfe8' : SALT, 0.5)
    box(c, -28, -19.4, 56, 3, '#8e5c44')
    // carved llama, pyramid lamp glowing rose, salt bags
    for (const x of [-20, -13]) box(c, x, -24.4, 1.8, 5, SALT, 0.4)
    box(c, -21, -28.6, 10.4, 4.6, SALT, 0.5)
    poly(c, [-13.4, -26, -13, -35.4, -11.4, -37.4, -10.6, -35.6, -7.6, -34.6, -8, -32.8, -10.4, -32.4, -10.4, -25], SALT, 0.5)
    flat(c, -18.6, -28.8, 5, 4, '#e0405c')
    dot(c, -9.8, -34.4, 0.5, '#3a2a48')
    poly(c, [-3, -19.4, 2.6, -30, 8, -19.4], '#ffc4b0', 0.5)
    poly(c, [-0.4, -20.4, 2.6, -27, 4.6, -20.4], '#fff0d8', 0)
    for (const [x, col] of [[13, '#3a9cc0'], [20, '#e0405c']] as const) {
      arch(c, x, -19.4, 3.4, 5.4, col, 0.5)
      flat(c, x - 3.2, -21.4, 6.4, 1.4, '#ffc84a')
      for (const s of [-1, 1]) rod(c, [x + s * 3, -20, x + s * 3.4, -16], 0.7, col, false)
      dot(c, x, -25.2, 1.2, '#ffc84a')
    }
    for (const x of [-26, 25]) rod(c, [x, -19, x, -46], 1.5, '#8e5c44')
    awning(c, -30, -55, 60, 10, '#c83a5c', '#ffc84a', 11)
    flat(c, -28, -52, 56, 1.8, '#3a9cc0')
    flat(c, -29, -48.6, 58, 1.4, '#6ab05e')
  },
  l: (c) => {
    // railway lamp hanging from a bent rail post
    box(c, -3.6, -3, 7.2, 3, '#f0e4ec', 0.4)
    rod(c, [-3, -3, -3, -46, 0, -48, 0.6, -45], 1.8, RUST)
    for (const y of [-12, -24, -36]) flat(c, -4, y, 2, 0.8, '#5a2a30')
    rod(c, [0, -45, 0, -41], 0.6, '#4c4658', false)
    lanternHead(c, '#4c4658', '#ffd8a0')
  },
  // by part: bush, dried quinoa (hotel), locomotive with its reflection (train cemetery), -, giant cactus (Incahuasi), dripstone (cave),
  // flamingos (lagoon); square: the salt cutters' telegraph pole
  t: [
    // thola bush at the village's edge, salt dust on the ground
    (c) => {
      for (const p of [[0, 0, -4, -10, -11, -17], [0, 0, 0, -13, 1, -23], [0, 0, 5, -11, 12, -18]] as const) rod(c, p, 1.6, '#8e6a5c')
      crown(c, [[-12, -18, 7], [12, -19, 7], [-5, -25, 7.6], [6, -26, 7.4], [0, -17, 7]], '#a09a5c')
      for (const [x, y] of [[-14, -20], [-6, -28], [4, -29], [12, -22], [0, -18], [8, -16]] as const) dot(c, x, y, 1, '#ffd86a')
      orb(c, 0, -0.8, 13, 2.4, SALT, 0.4)
    },
    // hotel hall: dried quinoa stalks in a tall jar on a salt block
    (c) => {
      box(c, -10, -10, 20, 10, SALT)
      flat(c, -10, -5.4, 20, 0.7, '#cdb8d0')
      for (const [x, y, col] of [[-15, -43, '#b8566a'], [-9, -50, '#cc8c50'], [-3, -56, '#b8566a'], [3, -53, '#dcb060'], [9, -51, '#b8566a'], [15, -42, '#cc8c50']] as const) {
        rod(c, [0, -26, x * 0.5, -36, x, y + 8], 0.9, '#b09a5c', false)
        poly(c, [x - 1.6, y + 9, x - 2.8, y + 2, x - 1.4, y - 5, x, y - 9, x + 1.4, y - 5, x + 2.8, y + 2, x + 1.6, y + 9], col, 0.5)
        for (let k = 0; k < 5; k++) for (const q of [-1, 1]) dot(c, x + q * (2.4 - k * 0.3), y + 7 - k * 3.2, 0.9, k % 2 ? col : warm(col))
      }
      orb(c, 0, -19, 8, 9.4, '#3a8ca8')
      box(c, -4, -31, 8, 5, '#3a8ca8', 0.5)
      flat(c, -7.2, -21, 14.4, 3, '#ffc84a')
      for (let k = 0; k < 4; k++) poly(c, [-7 + k * 3.6, -18, -5.2 + k * 3.6, -20.8, -3.4 + k * 3.6, -18], '#e0405c', 0)
    },
    // the old locomotive on a flooded piece of salar, its reflection lying in the brine under the wheels
    (c) => {
      const half = (cc: Ctx) => {
        // boiler, smokebox, funnel, dome, open cab
        box(cc, -30, -33, 50, 17, RUST)
        for (const x of [-18, -6, 6]) flat(cc, x, -33, 1.6, 17, '#7a3a34')
        for (let k = 0; k < 10; k++) dot(cc, -28 + k * 5, -30.6, 0.7, '#f0b080')
        orb(cc, -31, -24.6, 5, 9, '#6a4a52')
        orb(cc, -32, -24.6, 2.6, 4.6, '#d8805a', 0.4)
        poly(cc, [-27, -33, -26, -45, -29, -50, -17, -50, -20, -45, -19, -33], '#6a4a52')
        orb(cc, -4, -34, 6, 5, '#c87048')
        box(cc, 18, -50, 24, 36, RUST)
        box(cc, 15, -53, 30, 4, '#6a4a52')
        flat(cc, 23, -45, 14, 14, '#f8d8c0')
        flat(cc, 29.4, -45, 1.2, 14, '#7a3a34')
        box(cc, -36, -16, 78, 4, '#6a4a52')
        for (const [x, r] of [[-24, 6], [-8, 7.4], [9, 7.4], [30, 6]] as const) wheel(cc, x, r, '#a85a44')
        rod(cc, [-8, -7, 9, -7], 1.8, '#d8b4a4')
      }
      c.save()
      c.translate(0, -12)
      half(c)
      c.restore()
      // the brine: sky blue sheet over the ground line, the mirrored engine squeezed into it
      poly(c, [-52, -11, 52, -11, 55, 0, -55, 0], '#a8c8ec', 0)
      c.save()
      c.beginPath()
      c.rect(-55, -11, 110, 11)
      c.clip()
      c.translate(0, -12)
      c.scale(1, -0.34)
      c.globalAlpha = 0.5
      half(c)
      c.restore()
      for (const [x, y, w] of [[-46, -8, 16], [-14, -4.6, 26], [22, -7, 18], [-40, -2, 20], [18, -2.4, 26]] as const) flat(c, x, y, w, 0.8, 'rgba(255,255,255,0.75)')
      flat(c, -52, -11.6, 104, 1.2, SALT)
      for (const [x, r] of [[-50, 6], [49, 7]] as const) arch(c, x, 0, r, 4.4, SALT, 0.4)
    },
    undefined,
    // giant cactus with two arms and white flowers
    (c) => {
      const col = '#5e8c62'
      const limb = (p: readonly number[], w: number) => {
        rod(c, p, w, col)
        for (const k of [-0.28, 0.02, 0.3]) rod(c, p.map((v, i) => (i % 2 ? v : v + w * k)), 0.6, k < 0 ? '#d8dca0' : '#3e6a52', false)
      }
      limb([-0.5, -18, -11, -20, -12, -34], 6)
      limb([0.5, -26, 11, -28, 12, -46], 6)
      limb([0, 0, 0, -60], 9)
      for (const [x, y] of [[0, -65], [-12, -37.6], [12, -49.6], [-3.4, -62]] as const) {
        orb(c, x, y, 2.6, 2, '#fff4ec', 0.4)
        dot(c, x, y - 0.3, 0.8, '#ffc84a')
      }
      for (const x of [-9, 8]) orb(c, x, -1.6, 4.4, 2.4, '#a8848c', 0.5)
    },
    // cave: a wet column of dripstone with two young ones beside it
    (c) => {
      for (const [x, w, h] of [[-15, 8, 25], [14, 7, 18], [0, 12, 56]] as const) {
        poly(c, [x - w, 0, x - w * 0.62, -h * 0.34, x - w * 0.36, -h * 0.9, x - w * 0.1, -h, x + w * 0.2, -h, x + w * 0.42, -h * 0.88, x + w * 0.6, -h * 0.4, x + w, 0], '#c87848')
        poly(c, [x + w * 0.14, -h, x + w * 0.42, -h * 0.88, x + w * 0.6, -h * 0.4, x + w, 0, x + w * 0.36, 0, x + w * 0.2, -h * 0.5], '#8e4840', 0)
        poly(c, [x - w * 0.7, 0, x - w * 0.42, -h * 0.4, x - w * 0.24, -h * 0.86, x - w * 0.2, -h * 0.4, x - w * 0.4, 0], '#f4c078', 0)
        for (const u of [0.24, 0.5, 0.74]) rod(c, [x - w * (0.62 - u * 0.3), -h * u, x, -h * u + 1.8, x + w * (0.6 - u * 0.28), -h * u], 0.7, '#a45a40', false)
      }
      orb(c, 0, -0.6, 22, 2.6, '#a45a40', 0.4)
    },
    // two flamingos standing in the red shallows
    (c) => {
      poly(c, [-34, -3, 34, -3, 38, 0, -38, 0], '#c84a5c', 0)
      flat(c, -30, -2.4, 24, 0.7, '#ffc0b4')
      flat(c, 4, -1.6, 26, 0.7, '#ffc0b4')
      const bird = (x: number, d: number, q: number, low: boolean) => {
        c.save()
        c.translate(x, -1)
        c.scale(d * q, q)
        rod(c, [-1, -20, -1.4, -10, -0.6, 0], 1.1, '#e0607a')
        rod(c, [2, -20, 5, -12, 0.6, -8], 1.1, '#e0607a')
        const neck = low ? [7, -25, 14, -30, 17, -20, 14, -11] : [7, -25, 14, -29, 11, -38, 8, -44, 12, -49]
        rod(c, neck, 2.6, '#ffa0b0')
        orb(c, 0, -24, 10, 6, '#ff9cae')
        poly(c, [-14, -25, -4, -29, 4, -25, -4, -21], '#f07890', 0.4)
        poly(c, [-15, -24.4, -9, -26, -8, -22.6], '#4a2a44', 0)
        const [hx, hy] = low ? [13.6, -9.4] : [13, -50]
        orb(c, hx, hy, 3, 2.5, '#ffb4c0', 0.5)
        poly(c, [hx + 2, hy - 1, hx + 6.6, hy + 1.4, hx + 5.4, hy + 4.4, hx + 2, hy + 1.6], '#fff0e0', 0.4)
        poly(c, [hx + 5.4, hy + 1, hx + 6.6, hy + 1.4, hx + 5.4, hy + 4.4, hx + 4.4, hy + 3], '#3a2440', 0)
        dot(c, hx + 0.6, hy - 0.4, 0.6, '#3a2440')
        c.restore()
      }
      bird(16, 1, 0.92, true)
      bird(-10, -1, 1.12, false)
      for (const [x, r] of [[-33, 7], [32, 6]] as const) arch(c, x, 0, r, 3.4, SALT, 0.4)
    },
    // telegraph pole with a broken wire
    (c) => {
      rod(c, [0, 0, -1, -72], 2.6, '#8e6468')
      box(c, -14, -66, 27, 2.6, '#8e6468', 0.5)
      for (const x of [-11, -4, 4, 10]) orb(c, x, -68, 1.3, 1.8, '#8ec8d8', 0.4)
      rod(c, [10, -68, 18, -52, 17, -34, 20, -26], 0.6, '#4c4658', false)
      orb(c, 0, -0.6, 6, 2, SALT, 0.4)
    },
  ],
  // by part: salt cones, rug wall (hotel), wheel set (cemetery), pennants (salar), coral rock (Incahuasi), jars (cave), cairn; square: water eye
  z: [
    // raked salt cones, a shovel standing in the largest
    (c) => {
      for (const [x, h, w] of [[-26, 24, 17], [25, 21, 15], [0, 36, 23]] as const) {
        poly(c, [x - w, 0, x - w * 0.5, -h * 0.6, x - w * 0.14, -h, x + w * 0.14, -h, x + w * 0.5, -h * 0.6, x + w, 0], SALT)
        poly(c, [x + w * 0.02, -h, x + w * 0.14, -h, x + w * 0.5, -h * 0.6, x + w, 0, x + w * 0.3, 0, x + w * 0.24, -h * 0.5], '#cdb8d8', 0)
        poly(c, [x - w * 0.7, 0, x - w * 0.36, -h * 0.5, x - w * 0.2, -h * 0.5, x - w * 0.4, 0], '#ffffff', 0)
      }
      rod(c, [6, -24, 17, -56], 1.6, '#a87850')
      rod(c, [13.6, -57, 20, -55], 1.8, '#a87850')
      for (const [x, y] of [[-12, -3], [10, -5], [-30, -6], [31, -4]] as const) flat(c, x, y, 1.4, 1.4, '#ffffff')
    },
    // salt hotel: a long rug airing over a wall of cut salt, a round salt table beside it
    (c) => {
      for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) box(c, -40 + k * 14 - (j % 2) * 3, -7 - j * 7, 13.6, 6.8, (j + k) % 2 ? '#ecdfe8' : SALT, 0.5)
      poly(c, [-36, -37, 4, -37, 5, -8, -37, -8], '#c0344e')
      for (const [y, h, col] of [[-35, 2, '#ffc84a'], [-31.6, 1.2, '#3a9cc0'], [-13, 2, '#ffc84a'], [-15.6, 1.2, '#6ab05e']] as const) flat(c, -36, y, 40.4, h, col)
      for (let k = 0; k < 4; k++) {
        const x = -31 + k * 10
        poly(c, [x - 4.4, -23, x, -28.6, x + 4.4, -23, x, -17.4], '#fff0d8', 0)
        poly(c, [x - 2.2, -23, x, -25.8, x + 2.2, -23, x, -20.2], '#3a4a90', 0)
      }
      for (let k = 0; k < 11; k++) rod(c, [-35 + k * 3.9, -7.6, -35 + k * 3.9, -4.6], 0.8, '#ffe0b0', false)
      orb(c, 31, -14, 14, 3.4, SALT)
      box(c, 27, -12, 8, 12, '#ecdfe8')
      box(c, 28, -20, 5.4, 5, '#3a8ca8', 0.4)
      steam(c, 31, -21)
    },
    // a wheel set and a boiler plate half sunk in the salt
    (c) => {
      poly(c, [-44, 0, -40, -30, -30, -44, -14, -50, -12, -38, -26, -30, -30, 0], RUST)
      for (const [x, y] of [[-39, -20], [-34, -34], [-24, -42], [-37, -8]] as const) dot(c, x, y, 1, '#e8a878')
      for (const x of [2, 32]) {
        orb(c, x, -17, 16, 17, '#5a4a5c')
        orb(c, x, -17, 12, 13, '#c87048', 0.5)
        dot(c, x, -17, 8.6, '#d8b4c4')
        for (let k = 0; k < 4; k++) {
          const a = k * 0.785 + 0.2
          rod(c, [x - Math.cos(a) * 11, -17 - Math.sin(a) * 12, x + Math.cos(a) * 11, -17 + Math.sin(a) * 12], 1.8, '#a85038', false)
        }
        orb(c, x, -17, 3.4, 3.4, '#5a4a5c', 0.4)
      }
      rod(c, [2, -17, 32, -17], 2.4, '#8a7a8c')
      for (const [x, r] of [[-37, 9], [-8, 7], [14, 9], [40, 8]] as const) arch(c, x, 0, r, 4, SALT, 0.4)
    },
    // flags on the salar: plain bright pennants on poles set in a mound of cut salt
    (c) => {
      for (const [x, h, col, d] of [[-24, 56, '#3a9cc0', -1], [-13, 68, '#ffc84a', 1], [0, 78, '#e0405c', 1], [12, 66, '#6ab05e', 1], [23, 54, '#a864b8', 1]] as const) {
        rod(c, [x * 0.7, -6, x, -h], 1.3, '#a88a90')
        poly(c, [x, -h, x + d * 9, -h + 2.6, x + d * 17, -h + 1, x + d * 15.6, -h + 9.6, x + d * 8, -h + 11, x, -h + 9.4], col, 0.5)
        flat(c, d > 0 ? x : x - 15, -h + 4.4, 15, 1.6, 'rgba(255,255,255,0.4)')
      }
      for (const [x, y, w] of [[-26, -8, 17], [-9, -8, 18], [9, -8, 17], [-18, -15, 17], [-1, -15, 18]] as const) box(c, x, y, w, 7.6, y < -10 ? SALT : '#e6dcee', 0.5)
    },
    // Incahuasi: fossil coral rock full of round pores, a young cactus on top
    (c) => {
      poly(c, [-36, 0, -34, -17, -22, -27, -8, -25, 2, -34, 18, -31, 30, -18, 35, 0], '#b89474')
      poly(c, [12, -32, 18, -31, 30, -18, 35, 0, 16, 0, 20, -14], '#846458', 0)
      poly(c, [-33, -14, -22, -26, -9, -24, -18, -18, -28, -6], '#e8cca0', 0)
      for (const [x, y, r] of [[-25, -13, 3.6], [-15, -19, 2.8], [-13, -8, 4], [-1, -16, 4.4], [2, -27, 2.6], [11, -22, 3.2], [9, -8, 3.6], [22, -13, 3], [-3, -4, 2.2], [26, -5, 2.4]] as const) {
        orb(c, x, y, r, r * 0.86, '#6c4c4c', 0)
        arch(c, x, y + 0.4, r * 1.1, r * 1.1, 'rgba(255,232,190,0.4)', 0)
        orb(c, x + 0.3, y + 0.4, r * 0.76, r * 0.68, '#5a3c46', 0)
      }
      for (const [x, y, h, w] of [[-20, -26, 18, 7], [8, -33, 34, 9], [19, -29, 15, 6]] as const) {
        rod(c, [x, y, x, y - h], w, '#5e8c62')
        for (const k of [-0.26, 0.06, 0.32]) rod(c, [x + w * k, y, x + w * k, y - h], 0.6, k < 0 ? '#d8dca0' : '#3e6a52', false)
        orb(c, x, y - h - w * 0.5, 2.2, 1.6, '#fff4ec', 0.4)
      }
    },
    // cave: clay jars left on a flat stone between dripstones, a small lamp
    (c) => {
      for (const [x, w, h] of [[-30, 9, 34], [31, 8, 26]] as const) {
        poly(c, [x - w, 0, x - w * 0.5, -h * 0.5, x - w * 0.22, -h, x + w * 0.22, -h, x + w * 0.5, -h * 0.5, x + w, 0], '#c87848')
        poly(c, [x - w * 0.6, 0, x - w * 0.34, -h * 0.5, x - w * 0.16, -h * 0.9, x - w * 0.1, -h * 0.4, x - w * 0.24, 0], '#f4c078', 0)
      }
      orb(c, 0, -6, 22, 7, '#a8604c')
      orb(c, 0, -11, 20, 3, '#d89468', 0.4)
      for (const [x, q, col] of [[-11, 1, '#e0a45c'], [10, 0.8, '#7c4a5c']] as const) {
        orb(c, x, -12 - 6 * q, 6.4 * q, 6.4 * q, col)
        box(c, x - 2.6 * q, -12 - 15 * q, 5.2 * q, 4 * q, col, 0.4)
        flat(c, x - 5.6 * q, -13 - 6 * q, 11.2 * q, 1.8 * q, '#fff0d0')
      }
      orb(c, 0, -13.6, 3.4, 2, '#8e4840', 0.4)
      poly(c, [-1.6, -15, 0, -21, 1.6, -15], '#ffd070', 0)
      dot(c, 0, -15.6, 1, '#fff6d8')
    },
    // island cairn with woven flags
    (c) => {
      for (const [x, y, w, h, col] of [[-22, -9, 44, 9, '#a8848c'], [-17, -18, 34, 9, '#bc989c'], [-12, -26, 25, 8, '#a8848c'], [-8, -33, 16, 7, '#c8a8a8'], [-5, -39, 10, 6, '#bc989c']] as const) orb(c, x + w / 2, y + h / 2, w / 2, h / 2 + 0.8, col)
      rod(c, [0, -38, 1, -76], 1.4, '#8e5c44')
      for (const s of [-1, 1]) {
        const p = [1, -74, s * 18, -56, s * 40, -48]
        rod(c, p, 0.7, '#6a5070', false)
        for (let k = 0; k < 5; k++) {
          const u = (k + 0.6) / 5
          const x = 1 + (s * 40 - 1) * u
          const y = -74 + 26 * (1 - (1 - u) ** 1.6)
          poly(c, [x - 2.6, y, x + 2.6, y, x + 2.2, y + 6, x - 2.2, y + 6], ['#e0405c', '#ffc84a', '#6ab05e', '#3a9cc0', '#a864b8'][k], 0.3)
        }
      }
    },
    // an eye of the salar: a raised salt rim round bubbling turquoise water, the cutter's grating leaning beside it
    (c) => {
      for (const x of [14, 22, 30, 38]) rod(c, [x, -1, x + 6, -40], 1.6, '#8a7488')
      for (const y of [-10, -22, -34]) rod(c, [13.5 - y * 0.15, y, 39.5 - y * 0.15, y], 1.6, '#a88ea0')
      orb(c, -10, -6, 34, 8, '#ecdff0')
      orb(c, -10, -9, 27, 5.4, '#4eb4c4', 0.5)
      orb(c, -12, -8.4, 17, 3, '#2a7ea4', 0)
      for (const [x, y, r] of [[-18, -11, 2.2], [-8, -14, 3], [0, -10.4, 1.8], [-12, -20, 1.6], [-5, -25, 1.1]] as const) {
        dot(c, x, y, r, 'rgba(220,250,250,0.75)')
        dot(c, x - r * 0.3, y - r * 0.3, r * 0.34, '#ffffff')
      }
      for (const [x, y, w] of [[-40, -4, 9], [-26, -1.6, 11], [6, -2.4, 10]] as const) poly(c, [x, y, x + w * 0.4, y - 3, x + w, y - 1, x + w * 0.8, y + 1.6, x + w * 0.2, y + 1.6], '#ffffff', 0.4)
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Nazca

/** slip-painted jar: wine red belly, cream belt with a stepped line */
const nazcaJar = (c: Ctx, x: number, y: number, q: number, col: string) => {
  orb(c, x, y - 6 * q, 6.4 * q, 6 * q, col)
  flat(c, x - 5.6 * q, y - 8 * q, 11.2 * q, 3.6 * q, '#fae6b8')
  for (let k = -2; k < 3; k++) rod(c, [x + k * 2.2 * q - 0.9 * q, y - 5.2 * q, x + k * 2.2 * q - 0.9 * q, y - 6.8 * q, x + k * 2.2 * q + 0.5 * q, y - 6.8 * q], 0.55 * q, '#5a1e20', false)
  box(c, x - 2.6 * q, y - 14 * q, 5.2 * q, 3 * q, col, 0.4)
  orb(c, x, y - 14.2 * q, 3.4 * q, 1.1 * q, '#6a2420', 0.4)
}

const nazca: CityScenes = {
  // Abelardo's pottery bench: painted jars in rows, slip bowls and brushes, a striped cloth roof on huarango posts
  s: (c) => {
    box(c, -24, -16, 48, 3, '#8a5a3c')
    for (const x of [-22, 18]) box(c, x, -13, 4, 13, '#7a4c34', 0.4)
    box(c, -22, -4.4, 44, 2, '#7a4c34', 0.4)
    nazcaJar(c, -13, -4.4, 0.62, '#c8603a')
    nazcaJar(c, -1, -4.4, 0.7, '#8a3a34')
    nazcaJar(c, 11, -4.4, 0.6, '#d89a50')
    nazcaJar(c, -16, -16, 0.95, '#a8382c')
    nazcaJar(c, -2, -16, 1.15, '#c8603a')
    for (const [x, col] of [[9, '#8a2c28'], [14.6, '#f0c070'], [20, '#4a2a34']] as const) {
      orb(c, x, -17.4, 2.5, 1.6, '#d8a878', 0.4)
      flat(c, x - 1.7, -18.6, 3.4, 0.9, col)
    }
    rod(c, [13, -18, 17.4, -27], 0.8, '#e8c890', false)
    dot(c, 17.6, -27.4, 0.9, '#5a1e20')
    for (const x of [-25, 24]) rod(c, [x, 0, x + 1, -24, x, -46], 1.7, '#7a4c34')
    awning(c, -29, -55, 58, 9, '#d8503a', '#fbe4b0', 9)
    flat(c, -27, -51, 54, 1.4, '#3e8e96')
  },
  l: (c) => {
    // clay oil lamp on a forked huarango pole
    orb(c, 0, -1.4, 5, 2, '#b07858', 0.4)
    rod(c, [0, -1, 0.8, -14, -0.4, -26], 2, '#7a4c34')
    rod(c, [-0.4, -25, -4, -31], 1.4, '#7a4c34')
    rod(c, [-0.4, -25, 3.6, -31], 1.4, '#7a4c34')
    poly(c, [-5.4, -32, 5.4, -32, 3.4, -28.4, -3.4, -28.4], '#c8603a')
    flat(c, -4, -31.4, 8, 0.9, '#fae6b8')
    poly(c, [-2.2, -32, -2.4, -35.6, 0.2, -41, 2.4, -35.4, 2.2, -32], '#ffb84a', 0)
    poly(c, [-1, -32, 0, -37, 1.2, -32], '#fff4c8', 0)
  },
  t: [
    // huarango: twisted trunk, flat feathery crown
    (c) => {
      rod(c, [0, 0, 5, -11, -1, -22, 6, -34], 4.4, '#7a5040')
      rod(c, [1, -19, -11, -30, -18, -38], 2.6, '#7a5040')
      rod(c, [3, -29, 15, -36, 22, -42], 2.4, '#7a5040')
      crown(c, [[-20, -42, 6.4], [-11, -46, 7.4], [0, -49, 7.6], [11, -48, 7.4], [22, -45, 6.4], [-4, -42, 6], [8, -41, 6]], '#94a05c')
      for (let k = 0; k < 9; k++) rod(c, [-24 + k * 6, -40 + (k % 3), -25 + k * 6, -35 + (k % 3)], 0.8, '#c8a858', false)
    },
  ],
  z: [
    // Mirador: coin telescope and a board with the hummingbird
    (c) => {
      for (const x of [-34, 4]) box(c, x, -48, 3.4, 48, '#7a4c34', 0.5)
      box(c, -39, -56, 52, 30, '#a84e30')
      flat(c, -37, -54, 48, 26, '#8a3a2c')
      rod(c, [9, -41, -10, -41.4, -13, -43.4, -15, -43.4, -16.6, -52, -18.4, -52, -18.8, -43.8, -21, -43.8, -23.4, -51, -25, -50.6, -23.4, -43, -35, -45.6, -35, -43.4, -26, -41.6, -35, -41, -35, -39.6, -26, -40.2, -34.6, -36.8, -34, -35, -22.6, -39.4, -24, -31.4, -22.4, -31, -20, -39, -18.4, -39, -17, -30.6, -15.4, -30.6, -14.6, -39.4, -10, -40.6, 9, -41], 1.1, '#fbe4b0', false)
      rod(c, [30, 0, 30, -30], 2.4, '#5c6478')
      box(c, 24, -3, 12, 3, '#5c6478', 0.4)
      c.save()
      c.translate(30, -34)
      c.rotate(-0.2)
      box(c, -10, -4, 19, 8, '#3e8e96')
      box(c, 9, -5, 4, 10, '#5c6478', 0.5)
      flat(c, -9, -3, 17, 1.4, '#a0dcd8')
      c.restore()
    },
    // the drawing seen from the kite: a low sand table with the monkey's coil
    (c) => {
      poly(c, [-42, -6, -30, -22, 32, -22, 44, -6], '#a85038')
      poly(c, [-42, -6, 44, -6, 42, 0, -40, 0], '#7a3028')
      const p: number[] = []
      for (let i = 0; i <= 34; i++) {
        const a = i * 0.5
        const r = 1.4 + i * 0.42
        p.push(-14 + Math.cos(a) * r, -14 + Math.sin(a) * r * 0.42)
      }
      p.push(4, -9.6, 14, -12, 20, -18, 27, -17, 26, -13, 34, -9)
      rod(c, p, 1.2, '#fbe4b0', false)
      for (const x of [-40, 42]) {
        rod(c, [x, -4, x, -26], 1.4, '#8a5a3c')
        poly(c, [x, -26, x + 9, -23, x, -20], '#3e8e96', 0.4)
      }
    },
    // Cantalloc: a spiral of river stones round a small eye of water
    (c) => {
      for (const [k, col] of [[0, '#b0a48c'], [1, '#8c8674'], [2, '#c0b498'], [3, '#76746a']] as const) orb(c, 0, -13 + k * 1.6, 43 - k * 9.4, 13 - k * 3, col, 0.5)
      for (let k = 0; k < 3; k++) {
        const n = 30 - k * 7
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2
          dot(c, Math.cos(a) * (39 - k * 9.4), -13 + k * 1.6 + Math.sin(a) * (11.6 - k * 3), 1.5, i % 3 ? '#d8ceb0' : '#94907c')
        }
      }
      orb(c, 0, -7.6, 10, 3, '#3e8e96', 0.4)
      flat(c, -5, -8.6, 7, 0.8, '#d8f4ec')
      rod(c, [40, -10, 42, -30, 38, -46], 1.6, '#7a5040')
      crown(c, [[34, -48, 5], [42, -50, 5.6], [38, -43, 4]], '#94a05c')
    },
    // Cahuachi: model steps in adobe with a textile hung to dry
    (c) => {
      for (const [w, y, col] of [[78, -9, '#c48e54'], [60, -18, '#d8a468'], [42, -27, '#c48e54'], [24, -36, '#d8a468']] as const) {
        box(c, -w / 2, y, w, 9, col)
        for (let q = 5; q < w - 3; q += 8) flat(c, -w / 2 + q, y + 1.6, 0.8, 7, 'rgba(90,46,36,0.3)')
      }
      box(c, -5, -36, 10, 36, '#ecc48a', 0.4)
      for (let y = -33; y < 0; y += 3) flat(c, -4.6, y, 9.2, 0.7, 'rgba(110,60,40,0.4)')
      for (const x of [-11, 10]) rod(c, [x, -36, x, -62], 1.4, '#7a4c34')
      rod(c, [-14, -61, 13, -61], 1.4, '#7a4c34')
      box(c, -10, -60, 19, 16, '#a8382c', 0.4)
      for (const [y, col] of [[-57, '#fae6b8'], [-52, '#3e8e96'], [-47, '#f0b04a']] as const) for (let k = 0; k < 4; k++) rod(c, [-8.4 + k * 4.6, y + 1.4, -8.4 + k * 4.6, y - 0.8, -6.4 + k * 4.6, y - 0.8, -6.4 + k * 4.6, y + 1.4], 0.8, col, false)
      for (let k = 0; k < 8; k++) rod(c, [-9.4 + k * 2.6, -44, -9.4 + k * 2.6, -41], 0.6, '#fae6b8', false)
    },
    // the surveyor's corner: ladder, broom, tape and a striped pole
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 7 - 14, 0, -14 + s * 2.4, -62], 2, '#a87850')
      for (let k = 0; k < 8; k++) rod(c, [-14 - 6.4 + k * 0.55, -6 - k * 7, -14 + 6.4 - k * 0.55, -6 - k * 7], 1.4, '#a87850')
      rod(c, [6, 0, 13, -46], 1.5, '#8a5a3c')
      poly(c, [1, 0, 10, 1, 9.4, -11, 5, -11.6], '#e0b860')
      for (const x of [3.6, 6, 8.2]) rod(c, [x, 0, x + 0.6, -9], 0.5, '#9a7038', false)
      for (let k = 0; k < 7; k++) flat(c, 25, -8 - k * 7, 2.6, 7, k % 2 ? '#fbf0dc' : '#d8503a')
      box(c, 16, -8, 7, 8, '#3e8e96', 0.5)
      orb(c, 34, -4, 6, 4, '#7e3e3a')
      orb(c, 38, -2, 4, 2.6, '#a85a48')
    },
    // Cerro Blanco: sandboards standing in a drift
    (c) => {
      for (const [x, a, col, st] of [[-16, -0.16, '#d8503a', '#fbe4b0'], [0, 0.04, '#3e8e96', '#f0b04a'], [16, 0.2, '#f0b04a', '#a8382c']] as const) {
        c.save()
        c.translate(x, 0)
        c.rotate(a)
        box(c, -5, -46, 10, 46, col)
        arch(c, 0, -46, 5, 6, col)
        rod(c, [-4, -34, 0, -40, 4, -34], 1.6, st, false)
        rod(c, [-4, -28, 0, -34, 4, -28], 1.6, st, false)
        c.restore()
      }
      arch(c, -4, 0, 40, 11, '#e8bc78', 0.5)
      arch(c, -14, 0, 24, 8, '#fbdca0', 0)
    },
    // airstrip: the small plane parked on its three wheels
    (c) => {
      for (const [x, r] of [[-8, 4], [15, 4]] as const) {
        rod(c, [x + 2, -16, x, -5], 1.4, '#8a94a4')
        wheel(c, x, r, '#4a4458')
      }
      poly(c, [-48, -23, -46, -40, -38, -40, -30, -24], '#d8503a')
      poly(c, [-48, -22, -14, -27, 0, -32, 14, -31, 22, -25, 34, -23, 36, -17, 28, -12, 0, -11, -24, -15], '#fbf4e4')
      poly(c, [-40, -18, -24, -15, 0, -11, 28, -12, 34, -16, 10, -15, -14, -17], '#cfc4c4', 0)
      poly(c, [-47, -20.6, 34, -19.4, 34, -17.4, -40, -18.6], '#d8503a', 0)
      poly(c, [-6, -29, 1, -31, 13, -30, 20, -24, 18, -22, -6, -23], '#4a6a8c', 0.5)
      rod(c, [5, -30.6, 6, -22.4], 1, '#fbf4e4', false)
      poly(c, [-4, -28.6, 1, -30.4, 0, -25, -4, -24], '#a8d0e0', 0)
      rod(c, [3, -14, 13, -34], 1.3, '#8a94a4')
      box(c, -12, -37, 40, 4, '#d8503a')
      flat(c, -11, -36.6, 38, 1.2, '#f8a088')
      poly(c, [34, -23.6, 40, -20, 34, -16.4], '#d8503a')
      orb(c, 39.4, -20, 1.2, 14, '#6a4c48', 0.4)
    },
    // Plaza de Armas: a round fountain with a stone bowl
    (c) => {
      box(c, -36, -4, 72, 4, '#b88c5c')
      box(c, -31, -14, 62, 10, '#d8ac78')
      flat(c, -29, -14.6, 58, 1.8, '#7ec8cc')
      for (let k = 0; k < 9; k++) rod(c, [-27 + k * 6.6, -6, -27 + k * 6.6, -9.6, -24 + k * 6.6, -9.6, -24 + k * 6.6, -6], 0.9, '#fdf0d0', false)
      box(c, -4, -34, 8, 20, '#c89c68')
      poly(c, [-18, -37, 18, -37, 10, -30, -10, -30], '#d8ac78')
      flat(c, -16, -37.6, 32, 1.4, '#7ec8cc')
      box(c, -2, -46, 4, 9, '#c89c68', 0.5)
      orb(c, 0, -48, 3.4, 3, '#d8ac78', 0.5)
      for (const s of [-1, 1]) {
        rod(c, [s * 2, -49, s * 9, -53, s * 13, -38], 1.1, 'rgba(226,248,246,0.9)', false)
        rod(c, [s * 16, -36, s * 20, -27, s * 21, -15], 1.1, 'rgba(226,248,246,0.9)', false)
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Baku

const HONEY = '#d8b47c'

/** pear-waisted tea glass on a saucer */
const armudu = (c: Ctx, x: number, y: number) => {
  flat(c, x - 2.6, y - 0.8, 5.2, 0.8, '#fbf4e4')
  poly(c, [x - 1.5, y - 1, x - 1.7, y - 2.6, x - 0.9, y - 3.8, x - 1.8, y - 6, x + 1.8, y - 6, x + 0.9, y - 3.8, x + 1.7, y - 2.6, x + 1.5, y - 1], '#c8502c', 0.4)
  flat(c, x - 1.7, y - 6, 3.4, 1, '#e8f4ee')
}

/** hanging carpet: border, a column of diamonds, a fringe */
const rug = (c: Ctx, x: number, y: number, w: number, h: number, ground: string, edge: string, star: string) => {
  for (let k = 0; k < w - 1; k += 2) flat(c, x + k + 0.6, y + h, 0.9, 2.6, '#f8ecd0')
  box(c, x, y, w, h, edge)
  flat(c, x + 1.6, y + 1.8, w - 3.2, h - 3.6, '#f8e4b8')
  flat(c, x + 2.4, y + 2.6, w - 4.8, h - 5.2, ground)
  const n = Math.max(1, Math.round((h - 6) / 11))
  const q = (h - 6) / n
  for (let k = 0; k < n; k++) {
    const m = x + w / 2
    const v = y + 3 + q * (k + 0.5)
    poly(c, [m, v - q * 0.46, m + w * 0.3, v, m, v + q * 0.46, m - w * 0.3, v], star, 0.4)
    poly(c, [m, v - q * 0.24, m + w * 0.15, v, m, v + q * 0.24, m - w * 0.15, v], edge, 0)
    dot(c, m, v, 0.9, '#f8e4b8')
  }
}

const baku: CityScenes = {
  // pastry and tea cart: shekerbura trays, a copper samovar, pear-waisted glasses, a wind-tugged turquoise awning
  s: (c) => {
    box(c, -27, -17, 54, 17, '#a87048')
    for (let k = 0; k < 4; k++) {
      box(c, -25 + k * 13, -14, 11, 11, '#c48a58', 0.4)
      poly(c, [-19.5 + k * 13, -12.4, -16 + k * 13, -8.5, -19.5 + k * 13, -4.6, -23 + k * 13, -8.5], '#1ca4ac', 0.4)
      dot(c, -19.5 + k * 13, -8.5, 1.1, '#fceabc')
    }
    box(c, -29, -19.6, 58, 3, '#7c4c38')
    // dough tray: half-moons with a braided rim, a ball of dough and the rolling pin
    box(c, -26, -21.4, 28, 2, '#dfe8e4', 0.4)
    const moon = (x: number, y: number) => {
      arch(c, x, y, 4.3, 5, '#f6d08c', 0.5)
      for (let k = 0; k < 6; k++) {
        const g = Math.PI * (1.06 + k * 0.176)
        dot(c, x + Math.cos(g) * 4.2, y + Math.sin(g) * 4.7, 0.95, k % 2 ? '#fff0c4' : '#d89a50')
      }
      rod(c, [x - 1.6, y - 1.3, x, y - 2.6, x + 1.6, y - 1.3], 0.5, '#c8843c', false)
    }
    for (const x of [-21, -12, -3]) moon(x, -21.4)
    for (const x of [-16.5, -7.5]) moon(x, -26)
    for (const x of [3, 8]) armudu(c, x, -19.6)
    // samovar
    box(c, 15, -22, 8, 2.4, '#8a4a2c', 0.4)
    orb(c, 19, -28, 5.4, 6.4, '#d8874a')
    box(c, 16, -36, 6, 2.4, '#d8874a', 0.4)
    orb(c, 19, -38, 2.4, 2, '#f8f0e0', 0.4)
    rod(c, [14, -27, 11.6, -27, 11.6, -25], 1, '#d8874a')
    for (const s of [-1, 1]) rod(c, [19 + s * 5, -31, 19 + s * 7.4, -30, 19 + s * 5.4, -27], 0.8, '#a85a34')
    steam(c, 19, -40)
    for (const x of [-27, 26]) rod(c, [x, -19, x, -50], 1.5, '#7c4c38')
    awning(c, -31, -59, 62, 10, '#1ca4ac', '#fdf4dc', 9)
  },
  l: (c) => {
    // boulevard lamp: fluted post, glass lantern
    box(c, -4, -3, 8, 3, HONEY, 0.4)
    rod(c, [0, -3, 0, -41], 1.8, '#3c5a64')
    for (const y of [-8, -26]) orb(c, 0, y, 2, 1.1, '#3c5a64', 0.4)
    lanternHead(c, '#3c5a64', '#ffe9a8')
  },
  // by part: olive (boulevard), lens over a tiny book (museum), rolled carpets (Old City), -, fire altar (temple), -, -; square: wall spout
  t: [
    // wind-combed olive
    (c) => {
      rod(c, [-4, 0, -2, -14, 5, -27], 4.2, '#8a6c5c')
      rod(c, [-1, -16, -9, -26], 2.4, '#8a6c5c')
      rod(c, [3, -22, 15, -32], 2.2, '#8a6c5c')
      crown(c, [[-8, -31, 8], [2, -36, 9], [13, -37, 9], [24, -36, 7], [8, -30, 8], [18, -31, 7]], '#7ca078')
      for (const [x, y] of [[-6, -29], [4, -33], [14, -33], [22, -34], [9, -39]] as const) dot(c, x, y, 0.9, '#4c5a48')
    },
    // a thumb-sized book on a lectern under a great magnifying glass
    (c) => {
      box(c, -10, -4, 20, 4, '#7c4836')
      rod(c, [0, -4, 0, -20], 3, '#9a5c40')
      poly(c, [-14, -20, 14, -24, 14, -21, -14, -17], '#b87850')
      poly(c, [-6, -22, -5.4, -28, 0, -27, 0, -21.4], '#fdf4dc', 0.5)
      poly(c, [6, -23.4, 5.6, -29, 0, -27, 0, -21.4], '#f0e0c0', 0.5)
      for (let k = 0; k < 3; k++) flat(c, 1.2, -26 + k * 1.4, 3.2, 0.5, '#8a6c70')
      rod(c, [13, -21, 16, -34, 9, -42], 1.6, '#d8a048')
      orb(c, 0, -42, 11, 11, '#d8a048')
      orb(c, 0, -42, 9, 9, '#c4e8ec', 0.4)
      poly(c, [-6, -37, -5.6, -47, 0, -45, 0, -36], '#fdf4dc', 0.4)
      poly(c, [6, -38, 5.6, -47, 0, -45, 0, -36], '#f0e0c0', 0.4)
      dot(c, -3, -42, 1.6, '#c84c40')
      for (let k = 0; k < 3; k++) flat(c, 1.2, -43.6 + k * 2, 3.4, 0.8, '#8a6c70')
      rod(c, [-6.4, -45, -4, -48.6], 1.1, '#ffffff', false)
    },
    // Old City roof: rolled carpets in a basket, a copper jug
    (c) => {
      for (const [x, h, col] of [[-11, 27, '#b83c3c'], [-4, 32, '#1c8c98'], [3, 25, '#d89840']] as const) {
        box(c, x - 3.4, -h, 6.8, h - 4, col, 0.5)
        orb(c, x, -h, 3.4, 1.5, '#f8e4b8', 0.4)
        dot(c, x, -h, 0.8, col)
        for (const y of [0.35, 0.6]) flat(c, x - 3.4, -h * y - 4, 6.8, 1.2, '#f8e4b8')
      }
      poly(c, [-17, -14, 9, -14, 6, 0, -14, 0], '#c08c54')
      for (const y of [-10, -5.4]) flat(c, -15.4, y, 23, 1.1, '#8a5c3c')
      orb(c, 18, -7, 6.4, 6.6, '#d88048')
      poly(c, [15.4, -12, 16, -19, 20, -19, 20.6, -12], '#d88048', 0.5)
      rod(c, [23, -9, 27, -15, 26, -17], 1.4, '#d88048')
      rod(c, [14.6, -17, 10.6, -15, 12, -9], 1, '#a85a34')
    },
    undefined,
    // the fire temple: altar, a small domed pavilion with one flame inside and four at the corners
    (c) => {
      c.scale(0.8, 0.86)
      box(c, -28, -6, 56, 6, '#b89468')
      for (const x of [-22, 15]) box(c, x, -38, 7, 32, HONEY)
      poly(c, [-15, -38, -15, -24, -9, -32, 0, -35, 9, -32, 15, -24, 15, -38], HONEY, 0.5)
      box(c, -25, -44, 50, 6, HONEY)
      arch(c, 0, -44, 17, 15, '#caa470')
      arch(c, -5, -45, 7, 11, '#f0d49c', 0)
      box(c, -7, -11, 14, 5, '#8a6c5c', 0.5)
      for (const [x, y, q] of [[0, -11, 1.4], [-22, -44, 0.7], [22, -44, 0.7]] as const) {
        poly(c, [x - 4 * q, y, x - 4.6 * q, y - 5 * q, x - 1 * q, y - 13 * q, x + 1.4 * q, y - 8 * q, x + 4.4 * q, y - 10 * q, x + 4.4 * q, y - 3 * q, x + 3 * q, y], '#f08a34', 0.4)
        poly(c, [x - 2 * q, y, x - 2 * q, y - 3 * q, x + 0.4 * q, y - 7.6 * q, x + 2.4 * q, y - 3 * q, x + 1.8 * q, y], '#ffe48a', 0)
      }
    },
    undefined,
    undefined,
    // the square's shaft: a wall spout over a small turquoise basin
    (c) => {
      box(c, -9, -34, 18, 34, '#e4e8e0')
      arch(c, 0, -34, 9, 7, '#e4e8e0')
      arch(c, 0, -26, 6, 6, '#2c9cac', 0.5)
      flat(c, -6, -26, 12, 13, '#2c9cac')
      orb(c, 0, -24, 2, 1.8, '#d8a048', 0.4)
      rod(c, [0, -23, 0.6, -12], 1.4, 'rgba(232,252,250,0.95)', false)
      poly(c, [-13, -12, 13, -12, 10, -5, 5, 0, -5, 0, -10, -5], '#c8d4d0')
      flat(c, -12, -12.4, 24, 1.8, '#8ce0e0')
    },
  ],
  // by part: rowing boat, -, hung carpets, -, -, mud volcano (Gobustan), -; square: the great fountain
  z: [
    // the boulevard: a small Caspian rowing boat up on trestles, its net hung to dry
    (c) => {
      for (const x of [-15, 13]) rod(c, [x - 5, 0, x, -9, x + 5, 0], 1.8, '#9a6844')
      poly(c, [-28, -20, 27, -21, 21, -10, 13, -7, -14, -7, -22, -10], '#2c8ca4')
      poly(c, [-28, -20, 27, -21, 25.6, -17.6, -26, -16.6], '#fbf4e0', 0)
      poly(c, [-20, -9.6, 20, -9.6, 13, -7, -14, -7], '#c85038', 0)
      for (const x of [-12, 4]) flat(c, x, -21.6, 5, 1.4, '#b88058')
      rod(c, [-22, -23, 24, -30], 1.2, '#d8a870')
      poly(c, [22, -31.6, 30, -33.6, 30, -30.4, 23, -29], '#d8a870', 0.4)
      rod(c, [-4, -21, -4, -56], 1.6, '#9a6844')
      rod(c, [-4, -54, 20, -40], 1, '#9a6844')
      for (let k = 0; k < 7; k++) rod(c, [-3 + k * 3.6, -53 + k * 2.1, -2 + k * 3.2, -24], 0.5, '#f4e8cc', false)
      for (let k = 0; k < 5; k++) rod(c, [-4, -47 + k * 5, 19 - k * 0.6, -36 + k * 2.6], 0.5, '#f4e8cc', false)
      for (let k = 0; k < 4; k++) orb(c, 1 + k * 5, -23.4, 1.7, 1.5, '#f0a040', 0.4)
    },
    undefined,
    // Old City: carpets on a pole under a cloth shade
    (c) => {
      for (const x of [-35, 34]) rod(c, [x, 0, x, -56], 2, '#8a5438')
      rod(c, [-37, -46, 36, -46], 1.8, '#8a5438')
      rug(c, -32, -46, 19, 36, '#a82c34', '#1c4c6c', '#f0b850')
      rug(c, -10, -46, 21, 41, '#1c7c88', '#8c2c34', '#f4d088')
      rug(c, 14, -46, 18, 32, '#c8743c', '#4c2c4c', '#1ca4ac')
      poly(c, [-42, -54, -22, -63, 2, -58, 24, -64, 42, -53, 24, -56, 2, -51, -22, -56], '#f4e4c0')
      poly(c, [2, -58, 24, -64, 42, -53, 24, -56, 2, -51], '#e0785c', 0)
    },
    undefined,
    undefined,
    // mud volcano: a small grey cone, a fresh run, one bubble
    (c) => {
      c.scale(0.7, 0.86)
      poly(c, [-42, 0, -26, -12, -13, -32, -8, -38, 8, -38, 14, -31, 26, -13, 42, 0], '#94929c')
      poly(c, [10, -37, 14, -31, 26, -13, 42, 0, 16, 0, 12, -16], '#6c6878', 0)
      poly(c, [-36, -2, -22, -14, -11, -32, -8, -37, -5, -36, -12, -18, -22, -2], '#c8c6c4', 0)
      poly(c, [-3, -37, 4, -37, 6, -24, 3, -14, 9, -4, 4, 0, -4, 0, 0, -12, -3, -24], '#5c5a68', 0.4)
      orb(c, 0, -38, 9, 2.8, '#5c5a68')
      orb(c, -1, -41, 4.4, 4, '#8c8a94', 0.5)
      dot(c, -2.4, -42.6, 1, '#fbf6ea')
      for (const p of [[-28, -4, -23, -8, -24, -12], [22, -3, 25, -7, 22, -11], [30, -2, 32, -5]]) rod(c, p, 0.6, '#54505e', false)
    },
    undefined,
    // the square's great fountain: two marble bowls, arcs of water, a turquoise pool edge
    (c) => {
      poly(c, [-42, -9, 42, -9, 38, 0, -38, 0], '#e4e8e0')
      flat(c, -39, -5.6, 78, 2.4, '#1ca4ac')
      for (let k = 0; k < 13; k++) poly(c, [-38 + k * 6, -4.4, -36 + k * 6, -5.6, -34 + k * 6, -4.4, -36 + k * 6, -3.2], '#fbf4dc', 0)
      flat(c, -40, -10.4, 80, 1.8, '#8ce0e0')
      box(c, -5, -30, 10, 20, '#dce0d8')
      poly(c, [-24, -32, 24, -32, 12, -24, -12, -24], '#e4e8e0')
      flat(c, -22, -32.8, 44, 1.6, '#8ce0e0')
      box(c, -3, -46, 6, 13, '#dce0d8')
      poly(c, [-12, -48, 12, -48, 6, -43, -6, -43], '#e4e8e0')
      orb(c, 0, -51, 3.4, 3.4, '#d8a048')
      for (const s of [-1, 1]) {
        for (const [p, w] of [[[2, -54, 6, -62, 12, -60, 16, -46, 17, -34], 1.7], [[11, -47, 16, -46, 19, -40, 20, -34], 1.2], [[23, -31, 29, -30, 32, -21, 33, -11], 1.7], [[18, -31, 23, -29, 25, -20, 26, -11], 1.2]] as const) rod(c, p.map((v, i) => (i % 2 ? v : v * s)), w, 'rgba(236,252,252,0.92)', false)
        for (const x of [17, 26, 33]) orb(c, s * x, x === 17 ? -33.6 : -11, 3, 1.2, '#f4ffff', 0)
      }
      rod(c, [0, -54, 0, -72], 2, 'rgba(236,252,252,0.92)', false)
      for (const [x, y] of [[-3, -70], [3, -73], [0, -77], [-6, -65], [6, -66]] as const) dot(c, x, y, 1.1, '#f4ffff')
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Xi'an

const LACQUER = '#b83a34'
const CLAY = '#c47a54'

/** round paper lantern hanging from (x, y) */
const paperLantern = (c: Ctx, x: number, y: number, q: number, col = '#e0402c') => {
  rod(c, [x, y - 3 * q, x, y], 0.5, '#6a3a34', false)
  orb(c, x, y + 5 * q, 5.4 * q, 4.8 * q, col, 0.5)
  for (const k of [-2.6, 0, 2.6]) rod(c, [x + k * q, y + 0.8 * q, x + k * 1.4 * q, y + 5 * q, x + k * q, y + 9.2 * q], 0.4, '#8a2420', false)
  for (const d of [0, 9]) flat(c, x - 2.2 * q, y + d * q, 4.4 * q, 1.2 * q, '#f0b850')
  for (const k of [-0.8, 0, 0.8]) flat(c, x + k * q - 0.2, y + 10.2 * q, 0.5, 4 * q, '#f0b850')
}

/** clay soldier seen from the front, standing on y */
const claySoldier = (c: Ctx, x: number, y: number, q: number) => {
  for (const s of [-1, 1]) box(c, x + s * 3 * q - 1.8 * q, y - 9 * q, 3.6 * q, 9 * q, '#a8643f', 0.4)
  poly(c, [x - 6 * q, y - 24 * q, x + 6 * q, y - 24 * q, x + 9 * q, y - 7 * q, x - 9 * q, y - 7 * q], CLAY, 0.5)
  poly(c, [x - 6 * q, y - 27 * q, x + 6 * q, y - 27 * q, x + 6.6 * q, y - 13 * q, x, y - 11 * q, x - 6.6 * q, y - 13 * q], '#94523e', 0.5)
  for (let j = 0; j < 4; j++) for (let k = -2; k < 3; k++) flat(c, x + (k * 2.6 - 0.4) * q, y - (25 - j * 3) * q, 0.9 * q, 0.7 * q, '#f4d8ac')
  for (const s of [-1, 1]) rod(c, [x + s * 7 * q, y - 25 * q, x + s * 9 * q, y - 18 * q, x + s * 6 * q, y - 14 * q], 3 * q, CLAY)
  orb(c, x, y - 32 * q, 4.6 * q, 5 * q, '#dc9c74', 0.5)
  arch(c, x, y - 33.4 * q, 4.8 * q, 4.4 * q, '#7c4536', 0.4)
  orb(c, x + 2 * q, y - 39 * q, 2 * q, 2 * q, '#7c4536', 0.4)
  for (const s of [-1, 1]) flat(c, x + (s * 1.8 - 0.6) * q, y - 32.4 * q, 1.2 * q, 0.7 * q, '#54261f')
  rod(c, [x - 2 * q, y - 29.6 * q, x, y - 30 * q, x + 2 * q, y - 29.6 * q], 0.6 * q, '#54261f', false)
}

const sian: CityScenes = {
  // roujiamo stall: drum oven with breads on its rim, a chopping block, bamboo steamers, tiled roof with lanterns
  s: (c) => {
    box(c, -28, -17, 56, 17, '#8a4634')
    for (let k = 0; k < 7; k++) flat(c, -26 + k * 8, -15, 0.7, 13, 'rgba(60,20,24,0.4)')
    box(c, -30, -19.4, 60, 2.8, '#b86c44')
    orb(c, -18, -23, 8, 5, '#5a4450')
    flat(c, -25, -26, 14, 1.4, '#ff9a4a')
    for (let k = 0; k < 4; k++) orb(c, -23.4 + k * 3.7, -27.4, 2.6, 1.5, '#f4cc84', 0.4)
    box(c, -5, -22, 11, 2.6, '#c89460', 0.4)
    orb(c, 0.5, -23, 3.6, 1.4, '#8a3c2e', 0.4)
    for (const x of [-1.6, 1, 3]) dot(c, x, -23.8, 0.7, '#5aa04a')
    for (let k = 0; k < 3; k++) {
      box(c, 11, -24 - k * 4.4, 13, 4, '#dcb070', 0.5)
      flat(c, 11, -22 - k * 4.4, 13, 0.6, '#a87844')
    }
    steam(c, 17.5, -34)
    for (const x of [-28, 27]) rod(c, [x, -19, x, -50], 1.8, LACQUER)
    poly(c, [-38, -49, -31, -51, -25, -62, 25, -62, 31, -51, 38, -49, 33, -47, -33, -47], '#6a5460')
    for (let k = -6; k < 7; k++) rod(c, [k * 4, -61, k * 5, -49], 0.6, '#4a3846', false)
    box(c, -26, -64.4, 52, 3, '#7c6470', 0.5)
    for (const x of [-20, 0, 20]) paperLantern(c, x, -46, 0.72)
  },
  l: (c) => {
    // carved horse-post with a lantern arm
    box(c, -4, -4, 8, 4, '#b0947e', 0.4)
    rod(c, [0, -4, 0, -47, 1, -48], 2, LACQUER)
    orb(c, 0, -49, 2.2, 2, '#f0b850', 0.4)
    rod(c, [-3, -46, 3, -46], 1, '#f0b850')
    lanternHead(c, '#7c2a28', '#ffc870')
  },
  // by part: pomegranate, lantern stand (towers), barrel oven baker (Muslim Quarter), ginkgo (pagodas), clay soldier (pits), crane lamp
  // (Afang); square: bamboo
  t: [
    // pomegranate tree
    (c) => {
      rod(c, [0, 0, -1, -16, 2, -28], 4, '#7c4c40')
      for (const s of [-1, 1]) rod(c, [0, -17, s * 11, -31], 2.2, '#7c4c40')
      crown(c, [[-13, -34, 9], [12, -35, 9], [0, -44, 10], [-7, -42, 8], [8, -43, 8], [0, -33, 9]], '#7c9654')
      for (const [x, y] of [[-14, -31], [-5, -38], [6, -34], [14, -37], [1, -46]] as const) {
        orb(c, x, y, 2.8, 2.7, '#dc4a3a', 0.4)
        poly(c, [x - 1, y + 2.4, x, y + 4, x + 1, y + 2.4], '#f0a050', 0.3)
      }
    },
    // tower stairs: a tiered paper lantern stand
    (c) => {
      box(c, -8, -4, 16, 4, '#8a4634')
      rod(c, [0, -4, 0, -66], 1.8, LACQUER)
      for (const [y, w] of [[-62, 13], [-40, 18]] as const) {
        rod(c, [-w, y + 3, -w * 0.6, y, w * 0.6, y, w, y + 3], 1.4, LACQUER)
        for (const s of [-1, 1]) paperLantern(c, s * w * 0.94, y + 5, 0.9, y < -50 ? '#f0a03c' : '#e0402c')
      }
      orb(c, 0, -69, 2.6, 2.8, '#f0b850', 0.4)
    },
    // Muslim Quarter: the barrel oven baker; breads stick to the hot wall, flat breads stacked on the board, striped awning
    (c) => {
      box(c, -4, -17, 36, 17, '#7c4a38')
      flat(c, -2, -13, 32, 1, '#a86c48')
      box(c, -6, -19.6, 40, 2.8, '#c08450')
      for (let j = 0; j < 3; j++) for (let k = 0; k < 3 - j; k++) orb(c, 3 + k * 7 + j * 3.4, -21 - j * 2.8, 3.8, 1.8, '#f4cc84', 0.4)
      orb(c, 26, -22, 5, 2.6, '#8a9a9c', 0.4)
      for (const x of [23.6, 26, 28.4]) dot(c, x, -24, 1.2, '#a8482e')
      // oven: a clay-lined steel drum, embers in the door
      poly(c, [-31, -26, -9, -26, -7, -13, -9, 0, -31, 0, -33, -13], '#8a7a80')
      poly(c, [-31, -26, -26, -26, -28, 0, -31, 0, -33, -13], '#b8a8a8', 0)
      for (const y of [-20, -7]) flat(c, -32, y, 24, 1.2, '#5a4c58')
      arch(c, -20, -3, 5, 5.4, '#ff9a48', 0.5)
      orb(c, -20, -26, 11, 3.2, '#5a4450')
      orb(c, -20, -26, 8.4, 2, '#ffb060', 0)
      for (const x of [-26, -20, -14]) orb(c, x, -27.6, 3, 1.5, '#f0c078', 0.4)
      steam(c, -20, -32)
      for (const x of [-34, 33]) rod(c, [x, 0, x, -50], 1.6, '#6c4c44')
      awning(c, -39, -59, 78, 10, '#2e7a70', '#f8ecd0', 11)
      paperLantern(c, 12, -47, 0.8)
    },
    // the old ginkgo in autumn gold, leaves on the ground
    (c) => {
      rod(c, [0, 0, -1, -20, 1, -40], 5.4, '#7c5c50')
      for (const p of [[0, -20, -12, -34], [0, -24, 12, -38], [0, -32, -6, -48]] as const) rod(c, p, 2.4, '#7c5c50')
      crown(c, [[-16, -36, 10], [16, -38, 10], [-11, -50, 10], [11, -52, 10], [0, -62, 10], [0, -44, 11]], '#e0a830')
      for (const [x, y] of [[-22, -1], [-13, -0.6], [-7, -1.4], [9, -1], [17, -0.6], [24, -1.2]] as const) orb(c, x, y, 2.2, 1, '#f4c84c', 0.3)
    },
    // lone clay soldier for the pits
    (c) => {
      box(c, -11, -4, 22, 4, '#a08070')
      claySoldier(c, 0, -4, 1.22)
    },
    // Afang: a bronze crane lamp, green with age, its flame held up in the beak
    (c) => {
      box(c, -12, -5, 24, 5, '#3c3648')
      flat(c, -12, -5, 24, 1.2, '#d09048')
      rod(c, [-2, -5, -2, -26], 1.6, '#7c8a68')
      rod(c, [3, -5, 4, -14, 2, -26], 1.6, '#7c8a68')
      orb(c, 0, -31, 11, 7, '#8ea078')
      poly(c, [-13, -36, -2, -37, 4, -31, -6, -27, -18, -26], '#6a8068', 0.5)
      rod(c, [8, -34, 13, -44, 8, -53, 9, -60], 3, '#8ea078')
      orb(c, 9.4, -61, 3.2, 2.7, '#8ea078', 0.5)
      rod(c, [12, -61.4, 19, -63], 1.3, '#d09048')
      box(c, 14, -66, 11, 2.6, '#d09048', 0.5)
      poly(c, [17.6, -66, 19.6, -74, 21.6, -66], '#ffcf74', 0)
      poly(c, [18.6, -66, 19.6, -70, 20.6, -66], '#fff6d8', 0)
      for (const [x, y] of [[-3, -31], [1, -34], [4, -29]] as const) dot(c, x, y, 0.8, '#d8b070')
    },
    // Tang garden: a stand of bamboo behind a low stone
    (c) => {
      for (const [x, h, b] of [[-14, 58, -4], [-6, 72, -1], [3, 78, 3], [11, 66, 5], [18, 52, 8]] as const) {
        rod(c, [x, 0, x + b * 0.3, -h * 0.5, x + b, -h], 2.4, '#7ea458')
        for (let q = 1; q < 6; q++) flat(c, x + b * (q / 6) * 0.8 - 1.7, (-h * q) / 6, 3.4, 0.9, '#d4dc90')
        for (const [u, s] of [[0.98, 1], [0.92, -1], [0.74, 1], [0.62, -1]] as const) {
          const y = -h * u
          const lx = x + b * u
          for (const d of [0, 4.6]) poly(c, [lx, y, lx + s * 6, y - 2 + d, lx + s * 13, y + 2 + d, lx + s * 5, y + 1 + d], '#5c8e50', 0.3)
        }
      }
      orb(c, 0, -3, 22, 5, '#9aa49c')
      orb(c, -9, -5, 11, 5.6, '#aab4a8', 0.5)
    },
  ],
  // by part: the wall guard's rack, the great drum (Drum Tower), -, bronze bell (pagodas), a pit rank, bronze ding (Afang); square: lake stone
  z: [
    // the wall guard's rack: halberds and a tasselled spear, two round shields, a long gate banner
    (c) => {
      for (const s of [-1, 1]) box(c, s * 26 - 2, -40, 4, 40, '#7a4238')
      for (const y of [-37, -12]) box(c, -29, y, 58, 3.4, LACQUER)
      for (const [x, h] of [[-17, 70], [0, 78], [17, 70]] as const) {
        rod(c, [x, -2, x, -h + 8], 1.5, '#a8704c')
        poly(c, [x - 2.4, -h + 9, x, -h, x + 2.4, -h + 9], '#dce0e0', 0.5)
        if (x) poly(c, [x + 1, -h + 11, x + 8, -h + 7, x + 9.4, -h + 13, x + 7, -h + 19, x + 1, -h + 15], '#c4ccd0', 0.5)
        orb(c, x, -h + 11, 2.2, 3, '#e0402c', 0.3)
      }
      poly(c, [-6, -56, 6, -56, 6, -20, 0, -15, -6, -20], '#d8402c', 0.5)
      flat(c, -6, -53, 12, 1.4, '#f0b850')
      orb(c, 0, -40, 3.6, 3.6, '#f0b850', 0.4)
      for (const s of [-1, 1]) {
        orb(c, s * 17, -20, 10, 10, '#5c5468')
        orb(c, s * 17, -20, 7.4, 7.4, '#b83a34', 0.4)
        orb(c, s * 17, -20, 2.8, 2.8, '#f0b850', 0.4)
        for (let k = 0; k < 8; k++) dot(c, s * 17 + Math.cos(k * 0.785) * 8.7, -20 + Math.sin(k * 0.785) * 8.7, 0.7, '#f0d8a0')
      }
    },

    // the great drum on its red frame
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 26, 0, s * 18, -20], 2.8, LACQUER)
      rod(c, [-24, -6, 24, -6], 2, LACQUER)
      for (const s of [-1, 1]) rod(c, [s * 24, -8, s * 24, -66], 2.4, LACQUER)
      box(c, -29, -70, 58, 4, LACQUER)
      for (const s of [-1, 1]) orb(c, s * 29, -69, 2.6, 2.6, '#f0b850', 0.4)
      orb(c, 0, -38, 22, 23, '#a83430')
      orb(c, 0, -38, 18, 19, '#f4dcae', 0.5)
      for (let k = 0; k < 18; k++) dot(c, Math.cos(k * 0.349) * 20, -38 + Math.sin(k * 0.349) * 21, 1, '#f0b850')
      orb(c, 0, -38, 6, 6.4, '#c84438', 0.4)
      orb(c, 0, -38, 3, 3.2, '#f4dcae', 0)
    },
    undefined,
    // the bronze bell in its stand
    (c) => {
      for (const s of [-1, 1]) {
        box(c, s * 24 - 2.4, -62, 4.8, 62, '#8a4634')
        rod(c, [s * 32, 0, s * 25, -16], 2.2, '#8a4634')
      }
      poly(c, [-36, -60, -30, -62, -22, -70, 22, -70, 30, -62, 36, -60, 32, -58, -32, -58], '#6a5460')
      box(c, -4, -58, 8, 4, '#5a4450', 0.4)
      poly(c, [-11, -54, 11, -54, 15, -30, 18, -16, -18, -16, -15, -30], '#7a9484')
      poly(c, [-11, -54, -5, -54, -8, -30, -9, -16, -18, -16, -15, -30], '#b4c8ac', 0)
      for (const y of [-46, -34, -21]) flat(c, -14, y, 28, 1.4, '#4c6a60')
      for (const x of [-9, -3, 3, 9]) for (const y of [-42, -38.6]) dot(c, x, y, 1, '#dce4c4')
      orb(c, 0, -26, 3, 3, '#dce4c4', 0.4)
    },
    // a pit rank: three soldiers in their trench
    (c) => {
      for (const [x, q] of [[-26, 1.16], [26, 1.16], [0, 1.34]] as const) claySoldier(c, x, -5, q)
      for (let k = 0; k < 7; k++) box(c, -42 + k * 12, -8, 11.6, 8, k % 2 ? '#a86a40' : '#b87848', 0.5)
    },
    // Afang: a square-shouldered bronze ding on three legs, thunder pattern, thin incense
    (c) => {
      for (const x of [-15, 0, 15]) {
        box(c, x - 3, -16, 6, 16, '#8a6a48')
        flat(c, x - 3, -4, 6, 1.4, '#e0a85c')
      }
      poly(c, [-25, -44, 25, -44, 22, -22, 14, -14, -14, -14, -22, -22], '#a07a50')
      poly(c, [-25, -44, -14, -44, -13, -14, -14, -14, -22, -22], '#d4aa70', 0)
      poly(c, [12, -44, 25, -44, 22, -22, 14, -14, 8, -14], '#70565a', 0)
      box(c, -28, -48, 56, 5, '#a07a50')
      for (const s of [-1, 1]) {
        rod(c, [s * 24, -48, s * 25, -60, s * 16, -60, s * 16, -48], 2.6, '#a07a50')
      }
      for (let k = 0; k < 5; k++) rod(c, [-20 + k * 8.4, -31, -14.6 + k * 8.4, -31, -14.6 + k * 8.4, -38, -19 + k * 8.4, -38, -19 + k * 8.4, -34, -16.8 + k * 8.4, -34], 0.8, '#3e4c4c', false)
      flat(c, -22, -26, 44, 1.4, '#5a8470')
      steam(c, -4, -52)
      steam(c, 7, -54)
    },
    // Tang garden: a pierced lake stone on a plinth, a round lantern pole, lotus at its foot
    (c) => {
      box(c, -28, -7, 44, 7, '#a8988c')
      poly(c, [-22, -7, -26, -22, -17, -32, -21, -46, -11, -62, 0, -66, 6, -54, 3, -44, 11, -36, 8, -22, 13, -7], '#94a4a0')
      poly(c, [-22, -7, -26, -22, -17, -32, -21, -46, -11, -62, -9, -46, -11, -30, -15, -18, -13, -7], '#c4ccc0', 0)
      for (const [x, y, w, h] of [[-9, -51, 3.6, 5.4], [-2, -36, 4.6, 6], [-14, -22, 3.4, 5], [3, -20, 3.6, 5]] as const) {
        for (const [d, k, col] of [[0, 1, '#dce4d4'], [0.8, 0.94, '#3c4a52']] as const) {
          c.beginPath()
          c.ellipse(x - d * 0.4, y - d, w * k, h * k, 0.25, 0, Math.PI * 2)
          c.fillStyle = col
          c.fill()
        }
      }
      rod(c, [30, 0, 30, -62, 22, -66], 1.8, LACQUER)
      paperLantern(c, 21, -61, 1.25)
      orb(c, 30, -2, 11, 2.2, '#5c8e5c', 0.4)
      for (const [x, y] of [[24, -6], [35, -8]] as const) {
        for (const q of [-2.4, 0, 2.4]) poly(c, [x + q - 1.6, y, x + q * 1.3, y - 6, x + q + 1.6, y, x + q, y + 1.6], '#f4a0b0', 0.3)
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Kanazawa

const CEDAR = '#6c4640'
const LEAF_GOLD = '#f0c04a'
const DRIFT = '#f8fbf6'

/** snow lying along a top edge */
const drift = (c: Ctx, x: number, y: number, w: number, h = 2.4) => {
  poly(c, [x, y, x + w * 0.1, y - h, x + w * 0.42, y - h * 1.25, x + w * 0.78, y - h, x + w, y, x + w * 0.66, y + 0.8, x + w * 0.3, y + 0.5], DRIFT, 0.4)
}

const kanazawa: CityScenes = {
  // gold-beater's shop: dark lattice front, folded noren, trays of leaf squares and thread balls
  s: (c) => {
    box(c, -30, -52, 60, 52, CEDAR)
    flat(c, -26, -42, 52, 24, '#fbe2a4')
    for (let k = 0; k < 18; k++) flat(c, -26 + k * 3, -42, 0.9, 10, '#4e3034')
    for (let k = 0; k < 4; k++) {
      poly(c, [-25.6 + k * 13, -46, -13.6 + k * 13, -46, -13.8 + k * 13, -31, -25.2 + k * 13, -31], '#345a70', 0.4)
      if (k === 1 || k === 2) orb(c, -19.6 + k * 13, -38.6, 3, 3, LEAF_GOLD, 0.3)
    }
    box(c, -32, -18, 64, 3, '#8a5c4c')
    for (let k = 0; k < 9; k++) flat(c, -28 + k * 7, -13.6, 1, 13.6, '#4e3034')
    for (const [x, y] of [[-24, -20], [-18, -20], [-21, -22.6]] as const) poly(c, [x - 3, y, x - 2, y - 2, x + 3.4, y - 2, x + 2.6, y], LEAF_GOLD, 0.4)
    for (const [x, col, k] of [[-4, '#d8485a', '#f8ecd0'], [4, '#2e5a7c', '#f0c04a'], [12, '#4e9a80', '#f8ecd0'], [21, '#8a5cb0', '#f0c04a']] as const) {
      orb(c, x, -22, 3.8, 3.8, col, 0.4)
      for (const a of [0, 1.05, 2.1]) rod(c, [x - Math.cos(a) * 3, -22 - Math.sin(a) * 3, x + Math.cos(a) * 3, -22 + Math.sin(a) * 3], 0.6, k, false)
    }
    poly(c, [-37, -50, -31, -61, 31, -61, 37, -50], '#58626a')
    for (let k = -6; k < 7; k++) rod(c, [k * 4.8, -60, k * 5.4, -51], 0.6, '#3a4248', false)
    drift(c, -38, -52, 40, 5)
    drift(c, -3, -52, 41, 5)
    drift(c, -31, -60, 62, 3.4)
  },
  l: (c) => {
    // paper street lamp on a dark post, snow cap
    box(c, -3.4, -3, 6.8, 3, '#8a9a98', 0.4)
    rod(c, [0, -3, 0, -29], 2, CEDAR)
    lanternHead(c, CEDAR, '#ffe6a4')
    drift(c, -6, -42.6, 12, 2.4)
  },
  // by part: hand drum (gate), ice table (market), paper lamp (Chaya), roped pine (garden), snow heap (castle), straw cone (Nagamachi), gold
  // screen (temple); square: chair
  t: [
    // tsuzumi, the hourglass hand drum, on a low stand
    (c) => {
      box(c, -15, -4, 30, 4, CEDAR)
      for (const s of [-1, 1]) rod(c, [s * 9, -4, s * 6, -12], 1.8, CEDAR)
      poly(c, [-14, -29, -3, -23, 3, -23, 14, -29, 14, -11, 3, -17, -3, -17, -14, -11], '#3a2c34')
      for (const s of [-1, 1]) {
        orb(c, s * 14, -20, 4, 11, '#f8ecd0')
        orb(c, s * 14, -20, 2.4, 7, LEAF_GOLD, 0.3)
      }
      for (const [p, q] of [[-28, -12], [-24, -16], [-16, -24], [-12, -28]] as const) rod(c, [-13, p, 0, -20, 13, q], 0.9, '#e8643c', false)
      drift(c, -15, -30, 10, 1.8)
    },
    // ice table: a red snow crab, two silver fish, a price stick without words
    (c) => {
      for (const x of [-21, 17]) box(c, x, -12, 4, 12, '#8a6450')
      box(c, -26, -18, 52, 7, '#b08a66')
      poly(c, [-25, -18, -20, -23, -8, -24.6, 6, -23.6, 18, -24.6, 25, -18], '#dcf0f6', 0.5)
      for (const x of [-20, -9, 2, 13, 20]) flat(c, x, -20.6, 3, 1, '#ffffff')
      for (const s of [-1, 1]) for (const [a, b] of [[8, -25], [11, -28], [12, -31.6]] as const) rod(c, [-11, -29, -11 + s * a, b - 3, -11 + s * (a + 3), b + 2], 1.5, '#d8543c')
      orb(c, -11, -29, 7, 5, '#e06a48')
      for (const s of [-1, 1]) dot(c, -11 + s * 2.4, -32.6, 0.8, '#3a2430')
      for (const [x, y] of [[13, -25], [17, -29]] as const) {
        poly(c, [x - 11, y, x - 4, y - 3.4, x + 5, y - 1, x + 10, y - 4, x + 9, y + 3, x + 5, y + 0.8, x - 4, y + 2.6], '#8cb0c8', 0.5)
        dot(c, x - 7.4, y - 0.6, 0.8, '#24344a')
      }
      rod(c, [2, -24, 2, -38], 0.9, '#8a6450')
      box(c, -3, -46, 10, 9, '#f8ecd0', 0.4)
      for (const y of [-43.6, -41.2]) flat(c, -1, y, 6, 1, '#4c7c98')
    },
    // floor lamp of oiled paper, three leaves of gold on a tray beside it
    (c) => {
      box(c, -9, -4, 18, 4, CEDAR)
      box(c, -8, -40, 16, 36, '#ffe4a4')
      for (const x of [-8, -0.6, 6.8]) flat(c, x, -40, 1.3, 36, CEDAR)
      for (const y of [-40, -28, -16, -5.4]) flat(c, -8, y, 16, 1.3, CEDAR)
      rod(c, [-6, -40, 0, -47, 6, -40], 1, CEDAR)
      box(c, 12, -4, 15, 4, '#8a5c4c')
      for (const [x, y] of [[13, -5], [16, -7.6]] as const) poly(c, [x, y, x + 2, y - 3, x + 10, y - 3, x + 8.4, y], LEAF_GOLD, 0.4)
    },
    // rope-tented pine
    (c) => {
      rod(c, [0, 0, 4, -14, -3, -28, 0, -44], 4.4, '#6e5450')
      for (const [x, y, w] of [[-15, -21, 12], [15, -26, 12], [-10, -35, 11], [10, -41, 10], [0, -51, 9]] as const) {
        rod(c, [0, y + 5, x, y], 1.8, '#6e5450')
        for (const s of [-0.55, 0.55, 0]) orb(c, x + s * w, y - (s ? 0 : 1.4), w * 0.62, 4.6, '#4e7c64', 0.4)
        drift(c, x - w * 0.9, y - 3.6, w * 1.8, 2.4)
      }
      rod(c, [0, -44, 0, -76], 1.3, '#d8b468')
      for (let k = -5; k < 6; k++) rod(c, [0, -75, k * 5, -20 - (5 - Math.abs(k)) * 2.4], 0.55, '#e0c078', false)
      dot(c, 0, -76, 1.8, '#d8b468')
    },
    // cleared snow, a wooden shovel stuck in it, a candle in a snow lantern
    (c) => {
      poly(c, [-28, 0, -24, -10, -14, -17, -3, -19, 8, -14, 18, -9, 26, 0], '#eaf2f6')
      poly(c, [2, -17, 8, -14, 18, -9, 26, 0, 6, 0], '#bccce0', 0)
      rod(c, [-10, -10, -17, -46], 2, '#a8784c')
      rod(c, [-21, -46, -13, -47.6], 2, '#a8784c')
      poly(c, [-14, -18, -5, -20, -3, -7, -11, -5], '#c89860')
      arch(c, 12, -4, 6, 7, '#6c84a8', 0.4)
      orb(c, 12, -6, 3, 3.6, '#ffd880', 0)
      dot(c, 12, -7, 1.3, '#fffbe4')
    },
    // garden shrub tied into its winter cone of straw
    (c) => {
      poly(c, [-15, 0, -13, -14, -7, -34, -1.6, -44, 1.6, -44, 7, -34, 13, -14, 15, 0], '#d8b064')
      poly(c, [3, -40, 7, -34, 13, -14, 15, 0, 5, 0], '#b0844c', 0)
      for (const [p, q] of [[-10, -4], [-5, -1.6], [0, 0], [5, 1.6], [10, 4]] as const) rod(c, [p, -1, q * 0.6, -38], 0.6, '#9a7040', false)
      for (const [y, w] of [[-12, 13], [-26, 9], [-38, 5]] as const) rod(c, [-w, y, 0, y + 2, w, y], 1.6, '#7c4c34')
      poly(c, [-1.6, -44, -6, -54, -1, -50, 0, -57, 2, -50, 6, -54, 1.6, -44], '#e4c078', 0.4)
      drift(c, -6, -44, 12, 3)
    },
    // tall screen with gold leaf for the temple rooms
    (c) => {
      for (let k = 0; k < 3; k++) {
        const x = -21 + k * 14
        const d = k % 2 ? 3 : 0
        poly(c, [x, -50 + d, x + 14, -47 - d, x + 14, -d + (k % 2 ? 3 : 0), x, -(k % 2 ? 0 : 0)], LEAF_GOLD, 0.7)
        for (let j = 0; j < 4; j++) flat(c, x + 1, -44 + j * 11, 12, 0.5, 'rgba(138,84,28,0.4)')
      }
      rod(c, [-18, -6, -10, -22, 2, -30, 12, -28], 2.2, '#5c4038')
      for (const [x, y, r] of [[-12, -26, 5], [-1, -34, 6], [11, -31, 5], [5, -24, 4]] as const) orb(c, x, y, r * 1.3, r * 0.7, '#3e7c62', 0.3)
    },
    // the museum's round-eared white chair
    (c) => {
      for (const x of [-9, 7]) rod(c, [x, 0, x + 1, -12], 1.6, '#c0ccd4')
      for (const s of [-1, 1]) orb(c, s * 6, -33, 5.6, 7, '#fbfcf8')
      box(c, -9, -28, 18, 14, '#fbfcf8')
      orb(c, 0, -14, 12, 3.6, '#eef2f0')
    },
  ],
  // by part: Tsuzumi Gate, fishmonger, teahouse corner, two-legged lantern, castle stones, straw-dressed wall, offering chest; square: glass sheets
  z: [
    // the Tsuzumi Gate: two posts of wound timber, a lattice roof that dips in the middle, the station's glass dome behind
    (c) => {
      for (const r of [40, 31]) {
        const p: number[] = []
        for (let k = 0; k <= 16; k++) p.push(Math.cos(Math.PI + (k * Math.PI) / 16) * r, -22 + Math.sin(Math.PI + (k * Math.PI) / 16) * r * 0.9)
        rod(c, p, 1, '#a8c8d4', false)
      }
      for (let k = 1; k < 8; k++) {
        const a = Math.PI + (k * Math.PI) / 8
        rod(c, [Math.cos(a) * 24, -22 + Math.sin(a) * 21, Math.cos(a) * 40, -22 + Math.sin(a) * 36], 0.8, '#a8c8d4', false)
      }
      for (const s of [-1, 1]) {
        const x = s * 30
        poly(c, [x - 9, 0, x - 5, -30, x - 9, -60, x + 9, -60, x + 5, -30, x + 9, 0], '#a86c48')
        for (let k = 0; k < 9; k++) {
          const y = -4 - k * 6.6
          const w = 5 + Math.abs(y + 30) * 0.12
          rod(c, [x - w, y, x, y - 3.4, x + w, y - 7.6], 1.5, k % 2 ? '#e4b47c' : '#7c4838', false)
        }
        box(c, x - 11, -3, 22, 3, '#8a9a98')
      }
      poly(c, [-48, -72, -30, -70, 0, -65, 30, -70, 48, -72, 44, -60, 0, -57, -44, -60], '#b87c50')
      for (let k = 0; k < 15; k++) rod(c, [-44 + k * 6.2, -60.6 + Math.abs(7 - k) * -0.2 + 2, -40 + k * 5.8, -68.6 + (7 - Math.abs(7 - k)) * 0.7], 0.7, '#6c3c34', false)
      drift(c, -48, -71.6, 49, 4)
      drift(c, -1, -67, 49, 6)
    },
    // fishmonger's front: a striped sailcloth, dried fish on a line, a tub of eels, a heap of roped crates
    (c) => {
      for (const x of [-34, 33]) rod(c, [x, 0, x, -54], 2, '#8a6450')
      rod(c, [-34, -44, 33, -44], 1, '#6c4640')
      for (let k = 0; k < 7; k++) {
        const x = -27 + k * 9
        poly(c, [x - 3, -33, x - 2.6, -39, x, -43, x + 2.6, -39, x + 3, -33, x + 1, -29, x + 3, -26, x - 3, -26, x - 1, -29], k % 2 ? '#d8a070' : '#a8bcc4', 0.4)
      }
      for (const [x, y] of [[-32, -10], [-12, -10], [-24, -20]] as const) {
        box(c, x, y, 19, 9.6, '#b08a66')
        flat(c, x, y + 4.4, 19, 0.8, '#7c5a48')
        flat(c, x + 1.4, y - 1.4, 16, 2, '#dcf0f6')
      }
      box(c, 11, -13, 20, 13, '#4c7c98')
      orb(c, 21, -13, 10, 2.8, '#a4dce4', 0.4)
      rod(c, [14, -13, 18, -14.4, 22, -12.4, 27, -13.6], 1.4, '#3c4a5c', false)
      awning(c, -39, -64, 78, 11, '#c8443c', '#f8ecd0', 10)
      drift(c, -39, -63.6, 40, 3)
      drift(c, 0, -63.6, 39, 3)
    },
    // teahouse corner: shamisen on a cushion, tea tray, umbrella
    (c) => {
      box(c, -36, -8, 72, 8, CEDAR)
      flat(c, -36, -8, 72, 2, '#c8ac74')
      c.save()
      c.translate(16, -30)
      for (let k = 0; k < 9; k++) {
        const a = Math.PI + (k * Math.PI) / 9
        const e = Math.PI + ((k + 1) * Math.PI) / 9
        poly(c, [0, -4, Math.cos(a) * 25, Math.sin(a) * 25 + 8, Math.cos(e) * 25, Math.sin(e) * 25 + 8], k % 2 ? '#d8485a' : '#c83a4c', 0.4)
      }
      rod(c, [0, -4, 0, 22], 1.6, '#8a5c4c')
      dot(c, 0, -17, 1.8, LEAF_GOLD)
      c.restore()
      orb(c, -19, -10, 13, 3.4, '#4a5c90', 0.5)
      poly(c, [-26, -26, -13, -26, -12, -12, -27, -12], '#f4ead0')
      rod(c, [-19.6, -26, -18.6, -64], 1.8, '#5a3434')
      box(c, -21, -68, 5, 5, '#5a3434', 0.4)
      for (const k of [-1.2, 0, 1.2]) rod(c, [-19 + k, -64, -19.6 + k, -13], 0.35, '#fff8e4', false)
    },
    // the two-legged garden lantern, one foot in the pond
    (c) => {
      orb(c, 6, -1.4, 34, 3.4, '#8cb4b8', 0.5)
      rod(c, [-22, -1, -20, -20, -7, -33], 5, '#8a9a98')
      rod(c, [20, -5, 16, -22, 7, -33], 5, '#8a9a98')
      box(c, -14, -38, 28, 5, '#9aaaa4')
      box(c, -9.4, -53, 19, 15, '#8a9a98')
      flat(c, -5.4, -50, 10.8, 9, '#ffe6a0')
      flat(c, -0.5, -50, 1, 9, '#6c7c7c')
      poly(c, [-21, -52, -8, -63, 8, -63, 21, -52, 15, -50, -15, -50], '#9aaaa4')
      orb(c, 0, -66, 3.4, 4, '#8a9a98', 0.5)
      drift(c, -21, -54, 42, 6)
      drift(c, -14, -37.6, 12, 1.8)
      orb(c, -31, -3, 8, 5, '#7c8c8c')
      drift(c, -38, -5, 14, 2.6)
    },
    // the castle: a boulder of the wall with its iron cramp, a gilt fish finial
    (c) => {
      for (const [x, y, w, h, col] of [[-38, -16, 26, 16, '#6c8882'], [-11, -14, 23, 14, '#8a9c94'], [13, -17, 25, 17, '#5c7470'], [-28, -31, 27, 15, '#98a898'], [0, -30, 24, 15, '#70868a']] as const) box(c, x, y, w, h, col)
      drift(c, -28, -31, 27, 4)
      drift(c, 1, -30, 24, 3.6)
      box(c, -4, -36, 14, 5, '#58626a', 0.5)
      poly(c, [-4, -36, -7, -46, -3, -55, 6, -60, 11, -70, 13, -60, 18, -62, 13, -54, 11, -44, 9, -36], LEAF_GOLD)
      poly(c, [-4, -36, -7, -46, -3, -55, 6, -60, 2, -52, 0, -44, 2, -36], '#fff0b4', 0)
      for (const y of [-41, -46, -51]) rod(c, [0, y, 4, y + 2, 8, y], 0.7, '#a8741c', false)
      dot(c, -1.4, -41, 1.3, '#3a2430')
    },
    // Nagamachi: a length of earth wall under a tiled coping, dressed in straw against the frost
    (c) => {
      box(c, -42, -46, 84, 46, '#c89c60')
      box(c, -42, -9, 84, 9, '#8a9a98')
      for (const x of [-28, -12, 6, 22]) flat(c, x, -9, 0.9, 9, '#5c6c6c')
      for (const x of [-39, -12, 15]) {
        box(c, x, -41, 24, 29, '#e0bc74')
        for (let k = 1; k < 8; k++) flat(c, x + k * 3, -41, 0.6, 30 + (k % 3), '#a87c44')
        for (const y of [-36, -26, -16]) flat(c, x - 0.6, y, 25.2, 1.5, '#7c4c34')
      }
      poly(c, [-48, -45, -42, -55, 42, -55, 48, -45], '#58626a')
      for (let k = -8; k < 9; k++) rod(c, [k * 5, -54, k * 5.6, -46], 0.6, '#3a4248', false)
      drift(c, -46, -52, 47, 5)
      drift(c, -2, -52, 48, 5)
    },
    // offering chest under its bell rope, two candles
    (c) => {
      rod(c, [0, -84, 0, -34], 3, '#d8485a')
      for (let k = 0; k < 8; k++) rod(c, [-1.6, -82 + k * 6, 1.6, -79 + k * 6], 1, '#f8ecd0', false)
      orb(c, 0, -72, 5.6, 5.4, LEAF_GOLD)
      flat(c, -3.6, -70.6, 7.2, 1.3, '#6c3c24')
      box(c, -25, -24, 50, 24, '#7c4c40')
      for (const x of [-25, 21]) box(c, x, -26, 4, 26, '#5a3434')
      flat(c, -21, -23.6, 42, 5, '#2c1a22')
      for (let k = 0; k < 9; k++) flat(c, -20 + k * 4.8, -24, 2, 5, '#a8745a')
      for (const x of [-10, 0, 10]) orb(c, x, -10, 3, 3, LEAF_GOLD, 0.4)
      for (const s of [-1, 1]) {
        box(c, s * 33 - 3, -3, 6, 3, LEAF_GOLD, 0.4)
        flat(c, s * 33 - 1.4, -13, 2.8, 10, '#fbf4e4')
        orb(c, s * 33, -16, 1.6, 3, '#ffd070', 0)
      }
    },
    // garden piece: three curved sheets of coloured glass that mix where they cross
    (c) => {
      orb(c, 0, -1.4, 42, 3.4, '#dfeaec', 0.4)
      for (const [x, w] of [[-37, 36], [-13, 34], [6, 32]] as const) {
        poly(c, [x, -3, x + 2, -56, x + w * 0.5, -61, x + w - 2, -56, x + w, -3, x + w * 0.5, 0], '#eef4f4', 0)
      }
      for (const [x, w, col, edge] of [[-37, 36, 'rgba(70,190,214,0.62)', '#d4f8fc'], [-13, 34, 'rgba(236,110,150,0.55)', '#ffe0ea'], [6, 32, 'rgba(248,206,84,0.62)', '#fff6d0']] as const) {
        poly(c, [x, -3, x + 2, -56, x + w * 0.5, -61, x + w - 2, -56, x + w, -3, x + w * 0.5, 0], col, 0)
        rod(c, [x + 2, -56, x + w * 0.5, -61, x + w - 2, -56], 1.1, edge, false)
        rod(c, [x + 5, -50, x + 4, -12], 1.4, 'rgba(255,255,255,0.6)', false)
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Dunhuang

const MALACHITE = '#2ca88e'
const LAPIS = '#355ca8'
const OCHRE = '#d8784c'

const dunhuang: CityScenes = {
  // night market stall: jade cups, apricots, painted shadow lamps under a felt canopy
  s: (c) => {
    box(c, -27, -16, 54, 16, '#8a5444')
    poly(c, [-28, -16, 28, -16, 26, -5, 18, -3, 9, -5, 0, -3, -9, -5, -18, -3, -26, -5], LAPIS, 0.5)
    for (const x of [-18, 0, 18]) {
      poly(c, [x, -13.6, x + 4, -10, x, -6.4, x - 4, -10], '#f0c870', 0.3)
      dot(c, x, -10, 1.3, OCHRE)
    }
    box(c, -29, -18.4, 58, 2.8, '#a86c50')
    for (const [x, q] of [[-23, 1], [-16, 1.2], [-9, 0.9]] as const) {
      poly(c, [x - 2.6 * q, -26 * q + (q - 1) * 18, x + 2.6 * q, -26 * q + (q - 1) * 18, x + 1 * q, -21, x - 1 * q, -21], '#4aa884', 0.4)
      box(c, x - 1.6, -20.6, 3.2, 1.8, '#3a8c70', 0.3)
    }
    orb(c, 4, -20, 7, 2.2, '#c89460', 0.4)
    for (const [x, y] of [[0, -22], [4, -22.4], [8, -22], [2, -24.6], [6, -24.8]] as const) orb(c, x, y, 2, 1.9, '#f4a840', 0.3)
    for (const [x, col] of [[16, OCHRE], [23, MALACHITE]] as const) {
      box(c, x - 3, -28, 6, 9.4, col, 0.4)
      flat(c, x - 1.8, -26.6, 3.6, 6.4, '#ffe0a0')
    }
    for (const x of [-27, 26]) rod(c, [x, -18, x, -48], 1.6, '#8a5444')
    poly(c, [-34, -46, -18, -58, 0, -63, 18, -58, 34, -46], '#dcc8a8')
    poly(c, [0, -63, 18, -58, 34, -46, 8, -46], '#b0988c', 0)
    for (let k = 0; k < 9; k++) poly(c, [-33 + k * 7.4, -46, -26 + k * 7.4, -46, -29.6 + k * 7.4, -40.6], [MALACHITE, OCHRE, LAPIS][k % 3], 0.3)
  },
  l: (c) => {
    // cave lamp: a stone lotus on a slim painted post
    box(c, -4, -3, 8, 3, '#a48e88', 0.4)
    rod(c, [0, -3, 0, -29], 1.8, OCHRE)
    for (const y of [-10, -20]) flat(c, -1.2, y, 2.4, 1.6, MALACHITE)
    for (const [x, r] of [[-4, -0.7], [4, 0.7], [0, 0]] as const) {
      c.save()
      c.translate(x, -31)
      c.rotate(r)
      orb(c, 0, 0, 2.4, 3.6, '#e8a0a0', 0.4)
      c.restore()
    }
    lanternHead(c, '#5a4470', '#ffd890')
  },
  // by part: beacon basket (Yumen), caravan load (dunes), painted column (Mogao), reading desk (library)
  t: [
    // beacon basket on the wall: a signal fire on three legs
    (c) => {
      for (const p of [[-8, 0, -4, -22], [8, 0, 4, -22], [0, -1, 0, -22]]) rod(c, p, 1.6, '#6c4a44')
      steam(c, 0, -46)
      poly(c, [-4, -26, -7, -36, -3, -33, -1, -46, 3, -35, 7, -39, 5, -26], '#f48c3c', 0.4)
      poly(c, [-2, -26, -3, -32, 0, -38, 3, -31, 2.4, -26], '#ffe08a', 0)
      poly(c, [-9, -28, 9, -28, 6, -20, -6, -20], '#5a4450')
      for (const x of [-4, 0, 4]) flat(c, x, -27.6, 1, 7, '#8a7078')
    },
    undefined,
    // caravan load set down for the night: striped saddlebags over a frame, a water gourd, a string of bells
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 12, 0, s * 5, -26], 1.8, '#8a5444')
      rod(c, [-15, -25, 15, -25], 2, '#a86c50')
      for (const [x, q, r] of [[-17, '#c84438', LAPIS], [3, LAPIS, '#c84438']] as const) {
        poly(c, [x, -26, x + 14, -26, x + 15, -7, x - 1, -7], q)
        for (const y of [-22, -13]) flat(c, x - 0.4, y, 14.8, 2.4, '#f0c870')
        for (let k = 0; k < 3; k++) poly(c, [x + 2.6 + k * 4.4, -18.4, x + 4.8 + k * 4.4, -16.4, x + 2.6 + k * 4.4, -14.4, x + 0.6 + k * 4.4, -16.4], r === LAPIS ? '#f8ecd0' : MALACHITE, 0)
        for (let k = 0; k < 4; k++) flat(c, x + k * 4, -6.6, 1.6, 3.6, '#f0c870')
      }
      orb(c, 21, -5, 5, 5, '#d89c58')
      orb(c, 21, -12, 3, 3, '#d89c58')
      box(c, 19.6, -17, 2.8, 2.6, '#8a5444', 0.4)
    },
    // desert poplar in its gold leaves
    (c) => {
      rod(c, [0, 0, -3, -14, 2, -27, -1, -40], 5, '#8a7078')
      for (const p of [[-1, -18, -12, -28], [1, -24, 12, -35], [0, -34, -8, -44]]) rod(c, p, 2.2, '#8a7078')
      crown(c, [[-13, -33, 8], [12, -39, 9], [-7, -47, 8], [4, -52, 9], [0, -40, 9], [7, -30, 6]], '#d8a448')
    },
    // cave column wrapped in painted cloud bands
    (c) => {
      box(c, -10, -4, 20, 4, '#a48e88')
      box(c, -7, -70, 14, 66, '#e8d4b8')
      for (const [y, col] of [[-66, LAPIS], [-54, OCHRE], [-42, MALACHITE], [-30, LAPIS], [-18, OCHRE]] as const) {
        flat(c, -7, y, 14, 7, col)
        rod(c, [-6, y + 5, -3, y + 2, 0, y + 5, 3, y + 2, 6, y + 5], 1, '#f8ecd0', false)
      }
      box(c, -11, -75, 22, 5, '#c89c88')
    },
    // low reading desk: one scroll half open, brush, ink stone, a small lamp
    (c) => {
      for (const x of [-19, 15]) box(c, x, -10, 4, 10, '#7c4c44')
      box(c, -22, -14, 44, 4, '#a86c50')
      box(c, -14, -17, 22, 3, '#f4e6c4', 0.5)
      for (const x of [-15, 8]) {
        orb(c, x, -17.6, 2.8, 3.6, '#e0c894')
        orb(c, x, -17.6, 1, 1.4, OCHRE, 0.3)
      }
      rod(c, [13, -15, 17, -28], 0.9, '#8a5444')
      poly(c, [16, -27, 18.6, -28, 18.6, -33], '#33244a', 0.3)
      orb(c, -19, -16, 2.6, 2, '#c89c50', 0.4)
      orb(c, -19, -20, 1.5, 3, '#ffd880', 0)
    },
  ],
  // by part: beacon tower, yardang, camel, lake pavilion, painted wall piece, scroll rack; square: the pipa statue
  z: [
    // Yumen's beacon tower in small: a worn block of rammed earth, reed beds, a notched top
    (c) => {
      poly(c, [-50, 0, -44, -56, -38, -57, -37, -52, -28, -53, -27, -58, -18, -57, -17, -52, -7, -53, -6, -58, 3, -56, 8, -30, 13, 0], '#c4a47c')
      poly(c, [-6, -58, 3, -56, 8, -30, 13, 0, -8, 0, -12, -30], '#9a8078', 0)
      for (let k = 0; k < 7; k++) rod(c, [-49 + k * 0.8, -6 - k * 7, -20, -5 - k * 7, 11 - k * 1.2, -6 - k * 7], 0.9, k % 2 ? '#8a6c5c' : '#e8d0a0', false)
      for (const [x, y] of [[-38, -36], [-24, -22], [-30, -44], [-2, -36]] as const) dot(c, x, y, 1.2, '#54404c')
      poly(c, [-50, 0, -46, -7, -36, -4, -28, -9, -20, 0], '#d8bc90', 0.4)
      rod(c, [-54, 0, -54, -70], 1.1, '#8a5444')
      poly(c, [-54, -70, -39, -67, -45, -63, -39, -59, -54, -58], MALACHITE, 0.5)
    },
    // a yardang: the wind has cut it into a ship's prow on a thin neck
    (c) => {
      poly(c, [-14, 0, -4, -8, 4, -18, 2, -26, -16, -33, -20, -39, -8, -43, 10, -44, 26, -50, 44, -49, 54, -41, 50, -31, 36, -25, 32, -15, 42, -6, 50, 0], '#cc7848')
      poly(c, [26, -24, 36, -25, 50, -31, 54, -41, 46, -36, 24, -31, 4, -29, 2, -26, 4, -18, 14, -22], '#8c4844', 0)
      poly(c, [18, 0, 24, -12, 32, -15, 42, -6, 50, 0], '#944c44', 0)
      for (const p of [[-18, -38, 4, -40, 24, -45, 46, -44], [-8, -34, 10, -35, 28, -39, 50, -38], [-6, -4, 12, -7, 34, -5]]) rod(c, p, 1.1, '#f4b478', false)
    },
    // resting caravan camel with a striped pack
    (c) => {
      const col = '#c08c5c'
      for (const [x, y] of [[-22, -5], [14, -5]] as const) orb(c, x, y, 11, 4.4, '#a87450')
      orb(c, -4, -15, 27, 12, col)
      poly(c, [-22, -23, -15, -39, -8, -25], '#a87450')
      poly(c, [2, -25, 9, -40, 16, -22], '#a87450')
      poly(c, [-13, -30, 7, -30, 10, -8, -16, -8], '#c84438')
      for (const [k, q] of [[-26, '#f0c870'], [-20, LAPIS], [-14, '#f0c870']] as const) flat(c, -14.6, k, 23.6, 2.2, q)
      rod(c, [19, -16, 29, -17, 31, -36, 33, -46], 6.4, col)
      orb(c, 36, -49, 7.4, 4.8, col)
      orb(c, 41, -47.4, 4, 3.2, '#d8a878', 0.4)
      orb(c, 30.6, -53, 1.6, 2.4, col, 0.4)
      rod(c, [34, -50.4, 37, -50], 0.9, '#54303a', false)
      rod(c, [38, -46, 42, -45.4], 0.6, '#54303a', false)
      rod(c, [40, -51.6, 38, -44.4], 0.9, '#c84438', false)
      orb(c, 29, -24, 2, 2.6, '#f0c870', 0.4)
    },
    // the lake pavilion in small, over a crescent of water between reeds
    (c) => {
      orb(c, 18, -1.6, 37, 3.4, '#3c8ca8', 0.5)
      flat(c, -8, -2.8, 40, 0.8, '#d4f0f4')
      box(c, -4, -9, 40, 5, '#b8a8b0')
      for (const [y, w] of [[-9, 16], [-30, 10]] as const) {
        box(c, 16 - w, y - 13, w * 2, 13, '#b84c44', 0.5)
        for (let k = 0; k < 3; k++) flat(c, 18 - w + (k * (w * 2 - 4)) / 3, y - 11, (w * 2 - 4) / 3 - 1.6, 9, '#ffd088')
        poly(c, [6 - w, y - 15, 14 - w, y - 16, 16 - w * 0.4, y - 21, 16 + w * 0.4, y - 21, 18 + w, y - 16, 26 + w, y - 15, 19 + w, y - 12.4, 13 - w, y - 12.4], '#4c5488', 0.5)
      }
      orb(c, 16, -52, 1.8, 2, '#f0c870', 0.4)
      for (const [x, h, d] of [[-16, 24, -3], [-12, 30, 2], [-8, 21, 3], [47, 27, -2], [51, 20, 2]] as const) {
        rod(c, [x, 0, x + d, -h], 1, '#7c9c50', false)
        orb(c, x + d, -h - 2, 1.5, 4, '#e0c890', 0.3)
      }
    },
    // cave wall fragment: ribbons and clouds in malachite and lapis round an empty lotus roundel
    (c) => {
      poly(c, [-40, 0, -42, -50, -34, -68, -10, -74, 16, -72, 36, -62, 42, -40, 39, 0], '#b89c88')
      poly(c, [-35, -5, -36, -48, -29, -62, -8, -68, 14, -66, 31, -57, 36, -38, 34, -5], '#ecd8b8', 0.4)
      for (let k = 0; k < 10; k++) {
        const a = (k * Math.PI) / 5
        c.save()
        c.translate(Math.cos(a) * 11, -38 + Math.sin(a) * 11)
        c.rotate(a + Math.PI / 2)
        orb(c, 0, 0, 3.6, 6, k % 2 ? MALACHITE : LAPIS, 0.3)
        c.restore()
      }
      orb(c, 0, -38, 7, 7, OCHRE, 0.4)
      orb(c, 0, -38, 3.4, 3.4, '#f0c870', 0.3)
      for (const s of [-1, 1]) {
        rod(c, [s * 20, -56, s * 29, -48, s * 22, -38, s * 30, -28, s * 23, -18], 2.4, s < 0 ? MALACHITE : OCHRE)
        for (const y of [-14, -10]) rod(c, [s * 32, y, s * 24, y - 2, s * 14, y, s * 6, y - 2], 1.3, y < -12 ? LAPIS : MALACHITE, false)
      }
      rod(c, [28, -56, 20, -46, 25, -38], 0.7, '#8a6c60', false)
    },
    // the archivist's rack: scrolls on three shelves, a cloth bundle, a ladder leaning by
    (c) => {
      box(c, -22, -58, 36, 58, '#6c4a48')
      for (const y of [-54, -36, -18]) {
        flat(c, -19, y, 30, 14, '#33243a')
        for (let k = 0; k < 4; k++) {
          if (y === -18 && k > 1) continue
          orb(c, -15 + k * 7.4, y + 10.4, 3.4, 3.4, '#f0dcb0', 0.4)
          dot(c, -15 + k * 7.4, y + 10.4, 1.1, [OCHRE, MALACHITE, LAPIS][k % 3])
        }
      }
      box(c, -3, -13, 13, 9, LAPIS, 0.4)
      flat(c, 2.6, -13, 1.8, 9, '#f0c870')
      for (const x of [15, 22]) rod(c, [x + 1, 0, x - 5, -52], 1.4, '#a8744c')
      for (let k = 0; k < 6; k++) rod(c, [15.4 - k * 0.9, -6 - k * 8, 21.6 - k * 0.9, -6 - k * 8], 1.1, '#a8744c', false)
    },
    // the pipa: the town's statue, instrument alone, bronze on a lotus plinth with two flying ribbons
    (c) => {
      box(c, -22, -6, 44, 6, '#8c98a0')
      box(c, -16, -13, 32, 7, '#b4bcb8')
      for (let k = 0; k < 5; k++) orb(c, -12 + k * 6, -14.4, 3.4, 2.8, '#d4dcd4', 0.4)
      for (const [s, q, col] of [[-1, 0, MALACHITE], [1, 0.9, OCHRE]] as const) {
        const p: number[] = []
        for (let k = 0; k <= 24; k++) p.push(s * (10 + 21 * Math.min(1, k / 7) + Math.sin(k * 0.42 + q) * 6), -32 - k * 1.8)
        rod(c, p, 2.2, col)
      }
      poly(c, [-3, -64, 3, -64, 5, -50, 13, -38, 15, -28, 9, -19, 0, -16, -9, -19, -15, -28, -13, -38, -5, -50], '#d89c50')
      poly(c, [3, -64, 5, -50, 13, -38, 15, -28, 9, -19, 0, -16, 5, -24, 6, -38], '#a86c44', 0)
      box(c, -2.6, -76, 5.2, 14, '#8c5440', 0.5)
      poly(c, [-2.6, -76, 2.6, -76, 6, -80, 1, -82, -4, -80], '#8c5440', 0.5)
      for (const [y, s] of [[-73, 1], [-70, -1], [-67, 1], [-64.6, -1]] as const) rod(c, [0, y, s * 7, y - 1], 1.2, '#f0d8a4')
      for (const y of [-58, -54, -50, -46]) flat(c, -4.6, y, 9.2, 1, '#fff0c8')
      box(c, -7, -25, 14, 2.6, '#7c4438', 0.4)
      for (const x of [-2.4, -0.8, 0.8, 2.4]) flat(c, x - 0.25, -64, 0.5, 40, '#fff6dc')
      for (const s of [-1, 1]) rod(c, [s * 8, -36, s * 6.4, -33, s * 8, -30], 1, '#6c3c34', false)
    },
  ],
}


const SCENES: Partial<Record<CityKey, CityScenes>> = { baku, sian, kanazawa, dunhuang, houston, uyuni, nazca, bruksel, kito, osaka, stokholm, zurih, toronto, lapaz, ulanbator, manila, siemreap, pisa, nurnberg, cenevre }

/** the painter for one decor letter of a city in a road part (`part` = number of parts for the square road); undefined: the older drawing stays */
export function scenePaint(city: CityKey, ch: string, part: number, square: boolean): Paint | undefined {
  const s = SCENES[city]
  if (!s) return undefined
  if (ch === 's') return s.s
  if (ch === 'l') return s.l
  if (ch !== 't' && ch !== 'z') return undefined
  const list = s[ch]
  return (square ? list[list.length - 1] : list[part]) ?? list[0]
}
