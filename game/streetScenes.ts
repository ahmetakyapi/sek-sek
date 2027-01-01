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
import { leafCrown } from './marketArt'
import { albuquerque, bogota, merida } from './streetScenesAmerica'
import { mumbai, nara, paro, siraz } from './streetScenesAsia'
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D
type Paint = (c: Ctx) => void

export const SCENE_W = 112
export const SCENE_UP = 84
export const SCENE_DOWN = 4

export interface CityScenes {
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
export const deep = (hex: string) => mixHex(hex, [38, 20, 44], 0.62)
const cool = (hex: string) => mixHex(hex, [44, 30, 70], 0.26)
const warm = (hex: string) => mixHex(hex, [255, 244, 214], 0.42)

/** closed polygon: fill plus thin own-dark outline */
export function poly(c: Ctx, p: readonly number[], fill: string, w = 0.7) {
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
export function box(c: Ctx, x: number, y: number, w: number, h: number, fill: string, ink = 0.7) {
  poly(c, [x, y, x + w, y, x + w, y + h, x, y + h], fill, ink)
  c.fillStyle = cool(fill)
  c.fillRect(x + w * 0.72, y, w * 0.28, h)
  c.fillStyle = warm(fill)
  c.fillRect(x, y, Math.min(1, w * 0.2), h)
  if (h > 2.4) c.fillRect(x, y, w, 0.6)
}

/** ellipse with the same three-step volume */
export function orb(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, ink = 0.7) {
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

export function flat(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}

export function dot(c: Ctx, x: number, y: number, r: number, col: string) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = col
  c.fill()
}

/** polyline with its own-dark edge (posts, cables, stems) */
export function rod(c: Ctx, p: readonly number[], w: number, col: string, ink = true) {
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
export function arch(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, ink = 0.7) {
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
export function awning(c: Ctx, x: number, y: number, w: number, h: number, a: string, b: string, n = 6) {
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

export function wheel(c: Ctx, x: number, r: number, col: string) {
  orb(c, x, -r, r, r, col)
  dot(c, x, -r, r * 0.68, deep(col))
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 4 + 0.3
    rod(c, [x - Math.cos(a) * r * 0.7, -r - Math.sin(a) * r * 0.7, x + Math.cos(a) * r * 0.7, -r + Math.sin(a) * r * 0.7], 0.6, col, false)
  }
  dot(c, x, -r, r * 0.24, warm(col))
}

export function flowers(c: Ctx, x: number, y: number, w: number, cols: readonly string[], leaf = '#4e8a44') {
  const n = Math.max(3, Math.round(w / 2.2))
  for (let i = 0; i < n; i++) orb(c, x + (w * (i + 0.5)) / n, y + (i % 2) * 0.8, 1.9, 1.5, leaf, i % 2 ? 0 : 0.4)
  for (let i = 0; i < n; i++) {
    dot(c, x + (w * (i + 0.5)) / n, y - 1.6 - (i % 3) * 0.7, 1.15, cols[i % cols.length])
    dot(c, x + (w * (i + 0.5)) / n - 0.3, y - 1.9 - (i % 3) * 0.7, 0.4, 'rgba(255,255,240,0.7)')
  }
}

/** broadleaf crown of overlapping puffs (`marketArt.ts` brushwork) */
export const crown = leafCrown

/** four-sided glazed lantern head around the flame at y = -35 */
export function lanternHead(c: Ctx, iron: string, glass = '#ffd98a') {
  poly(c, [-3, -39.6, 3, -39.6, 2.2, -31, -2.2, -31], glass)
  flat(c, -1.8, -39, 1.4, 7.4, '#fff4c8')
  rod(c, [-3, -39.6, -2.2, -31], 0.6, iron, false)
  rod(c, [3, -39.6, 2.2, -31], 0.6, iron, false)
  rod(c, [0.4, -39.6, 0.3, -31], 0.45, iron, false)
  poly(c, [-4.2, -39.6, 0, -44, 4.2, -39.6], iron, 0.4)
  dot(c, 0, -45, 1, iron)
  box(c, -2.6, -31.4, 5.2, 1.4, iron, 0.3)
}

export function ironPost(c: Ctx, iron: string) {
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
        for (const [dx, dy] of [[1, -11], [5, -15], [9, -11], [6, -8]] as const) orb(c, x + dx, dy, 1.6, 1.4, '#fbf1dc', 0.3)
        box(c, x - 1, -5, w + 1, 5, '#4f8290', 0.5)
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

export const pine = (c: Ctx) => {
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

export const spruce = (c: Ctx) => {
  rod(c, [0, 0, 0, -8], 2.4, '#5a4238')
  for (let k = 0; k < 5; k++) {
    const y = -6 - k * 8
    const w = 13 - k * 2.3
    poly(c, [-w, y, 0, y - 13, w, y, w * 0.4, y - 1.6, 0, y + 0.8, -w * 0.4, y - 1.6], '#38645a')
    poly(c, [0, y - 13, w, y, w * 0.4, y - 1.6], '#264a48', 0)
    poly(c, [-w * 0.78, y - 2.6, 0, y - 13, w * 0.3, y - 8.6, -w * 0.1, y - 6.4], '#f0f6fc', 0)
  }
}

export const birch = (c: Ctx) => {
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
export const steam = (c: Ctx, x: number, y: number) => {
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
export function cocoPalm(c: Ctx, x: number, y: number, h: number, k = 1) {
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
export function fanPalm(c: Ctx, x: number, y: number, h: number, k = 1) {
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
export const stonePine = (c: Ctx) => {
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
  // by part: salt cones, rug on a rack (hotel), wheel set (cemetery), pennants (salar), coral rock (Incahuasi), jars (cave), cairn; square: water eye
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
    // salt hotel: a long rug airing on a thin wooden rack (a salt wall behind it read as a block to climb), a round salt table beside it
    (c) => {
      for (const x of [-38, 7]) rod(c, [x - 4, 0, x, -42, x + 4, 0], 1.4, '#8e5c44')
      rod(c, [-43, -38, 12, -38], 1.8, '#a87850')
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


// ---------------------------------------------------------------------------------------------------------------- Naples

const potted = (c: Ctx, x: number, col: string, band: string, q = 1) => {
  poly(c, [x - 6 * q, -9 * q, x + 6 * q, -9 * q, x + 4.4 * q, 0, x - 4.4 * q, 0], col)
  flat(c, x - 5.6 * q, -6.6 * q, 11.2 * q, 1.8 * q, band)
  box(c, x - 6.6 * q, -10.4 * q, 13.2 * q, 2 * q, col, 0.4)
}
/** clothes line between two points with shirts and sheets */
const washing = (c: Ctx, x0: number, x1: number, y: number, cols: readonly string[]) => {
  rod(c, [x0, y, (x0 + x1) / 2, y + 2.4, x1, y], 0.5, '#6a5a60', false)
  const w = (x1 - x0) / cols.length
  cols.forEach((col, i) => {
    const x = x0 + w * i + w * 0.14
    const yy = y + 1 + Math.sin(((i + 0.5) / cols.length) * Math.PI) * 1.6
    const q = w * 0.72
    if (i % 2) poly(c, [x, yy, x + q, yy, x + q, yy + 9, x, yy + 9.8], col, 0.4)
    else poly(c, [x - 0.6, yy, x + q + 0.6, yy, x + q + 1.6, yy + 3, x + q - 0.6, yy + 3.4, x + q - 0.8, yy + 8.4, x + 0.8, yy + 8.4, x + 0.6, yy + 3.4, x - 1.6, yy + 3], col, 0.4)
  })
}
/** a course of painted tiles, blue diamonds and yellow dots on white */
const majolica = (c: Ctx, x: number, y: number, w: number, s = 5) => {
  box(c, x, y, w, s, '#fdf6e4', 0.4)
  for (let k = 0; k < Math.floor(w / s); k++) {
    const m = x + s * (k + 0.5)
    poly(c, [m, y + 0.6, m + s * 0.4, y + s / 2, m, y + s - 0.6, m - s * 0.4, y + s / 2], k % 2 ? '#2f78b8' : '#f2c23c', 0)
    dot(c, m, y + s / 2, s * 0.13, '#fdf6e4')
  }
}

const napoli: CityScenes = {
  // the lemon-water kiosk: tiled counter, copper press, lemons hanging from the brass rail
  s: (c) => {
    box(c, -28, -17, 56, 17, '#f6e6c4')
    majolica(c, -27, -12, 54, 6)
    box(c, -31, -20, 62, 3.6, '#fffaf0')
    for (const x of [-26, 26]) rod(c, [x, -20, x, -50], 1.4, '#d8a83e')
    rod(c, [-26, -45, 26, -45], 0.8, '#d8a83e', false)
    for (let k = 0; k < 8; k++) {
      const x = -22 + k * 6.3
      const y = -41 + (k % 2) * 2
      rod(c, [x, -45, x, y], 0.5, '#6a8a44', false)
      poly(c, [x, y - 1, x + 3, y - 2.6, x + 1, y + 0.6], '#5c9a4a', 0.3)
      orb(c, x, y + 1.8, 1.9, 2.4, '#f8d83c', 0.4)
    }
    // press, glasses, a wooden bowl of oranges
    box(c, -21, -23, 12, 3, '#b8683c', 0.4)
    arch(c, -15, -23, 4.6, 5, '#d88a50')
    rod(c, [-15, -28, -15, -33, -8, -35], 1.3, '#d88a50')
    for (const x of [-2, 3, 8]) {
      box(c, x, -26, 3.4, 6, '#e8f4f2', 0.3)
      flat(c, x + 0.4, -24, 2.6, 3.6, '#f8e07a')
    }
    for (const [x, y] of [[15, -23], [19, -23], [23, -23], [17, -26], [21, -26]] as const) orb(c, x, y, 2.4, 2.4, '#f08a34', 0.4)
    poly(c, [12, -22.6, 26, -22.6, 23, -20, 15, -20], '#a86a40', 0.5)
    awning(c, -32, -58, 64, 9, '#2f78b8', '#fdf6e4', 8)
  },
  l: (c) => {
    ironPost(c, '#2e4a5a')
    lanternHead(c, '#2e4a5a', '#ffe08a')
    rod(c, [0, -29, -5, -27, -7, -30.4, -4.6, -32], 0.8, '#2e4a5a', false)
    rod(c, [0, -29, 5, -27, 7, -30.4, 4.6, -32], 0.8, '#2e4a5a', false)
    dot(c, 0, -23, 1.6, '#f2c23c')
  },
  t: [
    // harbour: a drying rack with nets and cork floats
    (c) => {
      for (const x of [-15, 15]) rod(c, [x, 0, x, -38], 1.8, '#8a6048')
      rod(c, [-18, -38, 18, -38], 1.4, '#a87a54')
      for (let k = 0; k < 7; k++) rod(c, [-14 + k * 4.6, -37, -13 + k * 4.4 + Math.sin(k) * 2, -9 - (k % 3) * 3], 0.5, '#4a90a0', false)
      for (let k = 0; k < 5; k++) rod(c, [-14, -33 + k * 5, 0, -30 + k * 5, 14, -33 + k * 5], 0.5, '#4a90a0', false)
      for (const [x, y] of [[-10, -10], [-2, -13], [6, -9], [12, -14]] as const) orb(c, x, y, 2, 2, '#f08a3c', 0.4)
    },
    // lane: a washing line on two crooked poles over a pot of basil
    (c) => {
      for (const x of [-22, 22]) rod(c, [x, 0, x * 0.94, -44], 1.3, '#7a5a50')
      washing(c, -21, 21, -43, ['#f6f0e4', '#e05a50', '#4a8ec0', '#f6d24a'])
      potted(c, 0, '#c8683c', '#f2c23c', 0.9)
      crown(c, [[-4, -13, 4.4], [4, -13, 4.4], [0, -17, 5]], '#5a9a48')
    },
    (c) => lemons(c, 0, 30),
    // cistern: three old oil jars leaning in an iron stand
    (c) => {
      for (const [x, h] of [[-12, 26], [0, 32], [12, 24]] as const) {
        poly(c, [x - 2, -h, x + 2, -h, x + 5.4, -h * 0.62, x + 2, 0, x - 2, 0, x - 5.4, -h * 0.62], '#b8744e')
        box(c, x - 3, -h - 2, 6, 2.4, '#d89468', 0.4)
        rod(c, [x - 2, -h + 1, x - 5.2, -h + 3, x - 4.6, -h * 0.72], 1, '#a0603e')
        rod(c, [x + 2, -h + 1, x + 5.2, -h + 3, x + 4.6, -h * 0.72], 1, '#a0603e')
        flat(c, x - 3.4, -h * 0.6, 6.8, 1.2, '#f0d8a8')
      }
      rod(c, [-20, -9, 20, -9], 1.4, '#4a4654')
      for (const x of [-19, 19]) rod(c, [x, 0, x, -10], 1.4, '#4a4654')
    },
    (c) => stonePine(c),
    // the slope: yellow broom growing out of a cinder mound
    (c) => {
      arch(c, 0, 0, 17, 9, '#4e424c')
      for (const [x, y] of [[-8, -4], [3, -6], [9, -2]] as const) dot(c, x, y, 1.5, '#7a6a70')
      for (let k = 0; k < 9; k++) {
        const x = -14 + k * 3.5
        const y = -24 - Math.sin((k / 8) * Math.PI) * 12
        rod(c, [x * 0.3, -7, x * 0.8, y * 0.6, x, y], 0.9, '#6a9a48', false)
        for (const u of [0, 5, 10]) dot(c, x + Math.sin(u + k), y + u * 0.9, 1.7, u ? '#f2c23c' : '#ffe06a')
      }
    },
    // the arcade: a clipped laurel in a brass-banded tub
    (c) => {
      box(c, -8, -11, 16, 11, '#8a4a40')
      flat(c, -8, -8, 16, 1.2, '#f0c860')
      rod(c, [0, -11, 0, -42], 1.8, '#6a4a3c')
      crown(c, [[0, -28, 10], [-5, -24, 6], [5, -24, 6]], '#4e8450')
      crown(c, [[0, -47, 6.4]], '#4e8450')
    },
  ],
  z: [
    // a painted harbour boat on its cradle, eye on the bow, nets and a crate of mussels
    (c) => {
      rod(c, [-4, -14, -4, -62], 1.8, '#a87a54')
      poly(c, [-2, -60, 26, -24, -2, -22], '#f6ead0')
      poly(c, [-2, -60, 9, -45.6, -2, -42], '#e05a48', 0)
      rod(c, [-4, -58, -34, -20], 0.6, '#6a5a60', false)
      poly(c, [-42, -21, -34, -18, 30, -18, 44, -26, 36, -7, 26, -4, -30, -4, -38, -9], '#2f78b8')
      poly(c, [-41, -19, -34, -15.6, 30, -15.6, 42.6, -23.4, 41, -19.6, 30, -11.6, -34, -11.6, -39.4, -14.4], '#fdf6e4', 0)
      poly(c, [-38, -9, 36, -7, 26, -4, -30, -4], '#d8483c', 0)
      orb(c, 33, -13.6, 2.6, 2, '#fdf6e4', 0.5)
      dot(c, 33.6, -13.6, 1.1, '#241c30')
      for (const x of [-22, 18]) poly(c, [x - 6, 0, x + 6, 0, x + 3.4, -5, x - 3.4, -5], '#8a6048')
      box(c, -28, -25, 14, 7, '#b88858')
      for (const [x, y] of [[-25, -26], [-21, -27], [-17, -26]] as const) orb(c, x, y, 2.2, 1.4, '#3a3a5a', 0.3)
    },
    // the Quarters: a flaking house front, two green-shuttered balconies, the basket coming down on its rope
    (c) => {
      box(c, -27, -78, 54, 78, '#e8906a')
      poly(c, [-27, -30, -18, -32, -13, -24, -16, -14, -27, -12], '#d8b498', 0)
      poly(c, [14, -78, 27, -78, 27, -64, 20, -66], '#d8b498', 0)
      box(c, -30, -81, 60, 4, '#f6e0b8')
      for (const x of [-20, 6]) {
        box(c, x, -67, 13, 21, '#5a7484', 0.5)
        box(c, x - 3.4, -67, 4, 21, '#4e8a62', 0.4)
        box(c, x + 12.4, -67, 4, 21, '#4e8a62', 0.4)
        for (let k = 0; k < 6; k++) for (const s of [-3, 12.8]) flat(c, x + s, -65 + k * 3.2, 3, 0.7, 'rgba(20,50,50,0.4)')
        box(c, x - 5, -46, 23, 2.6, '#cdb8ac', 0.4)
        for (let k = 0; k < 8; k++) rod(c, [x - 4 + k * 3, -46, x - 4 + k * 3, -54], 0.5, '#3a3444', false)
        rod(c, [x - 4.6, -54, x + 17.6, -54], 0.9, '#3a3444', false)
        flowers(c, x - 3, -47, 19, ['#e84a5a', '#ff8aa0'])
      }
      washing(c, -26, 26, -42, ['#fdf6e4', '#4a8ec0', '#f6d24a', '#fdf6e4', '#e05a50'])
      box(c, -9, -24, 18, 24, '#6a4038', 0.5)
      arch(c, 0, -24, 9, 6, '#6a4038', 0.5)
      flat(c, -0.4, -28, 0.8, 28, '#3e2426')
      rod(c, [20, -46, 20, -18], 0.6, '#c8a878', false)
      poly(c, [15.6, -18, 24.4, -18, 23, -11, 17, -11], '#c89450')
      rod(c, [16, -18, 20, -22, 24, -18], 0.6, '#8a5a30', false)
      for (const x of [18, 21]) orb(c, x, -18.6, 1.6, 1.3, '#f8d83c', 0.3)
    },
    // the miniature-makers' street: a cork grotto of tiny lit houses, clay figures on the shelves
    (c) => {
      box(c, -34, -58, 68, 58, '#7a4a38')
      flat(c, -31, -55, 62, 42, '#33203a')
      poly(c, [-31, -13, -31, -34, -22, -44, -10, -38, 0, -50, 13, -42, 22, -47, 31, -36, 31, -13], '#a87c50', 0.4)
      poly(c, [-24, -13, -20, -26, -8, -28, 0, -36, 12, -30, 20, -32, 26, -13], '#c89c68', 0)
      for (const [x, y, w, h, col] of [[-22, -30, 9, 11, '#f0c08a'], [-8, -36, 10, 14, '#e8a07c'], [6, -31, 9, 12, '#f6dca8'], [18, -34, 8, 13, '#e8b48c'], [-3, -21, 8, 9, '#f6e0b4']] as const) {
        box(c, x, y, w, h, col, 0.4)
        poly(c, [x - 1, y, x + w / 2, y - 3.6, x + w + 1, y], '#b8503c', 0.4)
        flat(c, x + w * 0.3, y + 3, w * 0.36, h * 0.36, '#ffd86a')
      }
      for (const [x, y] of [[-26, -50], [-12, -48], [8, -51], [25, -51]] as const) dot(c, x, y, 0.8, '#fff0b0')
      box(c, -38, -15, 76, 4, '#c08a58')
      box(c, -34, -11, 68, 11, '#8e563e')
      // shepherd, baker, singer, washerwoman
      ;(['#3f7cb0', '#f6ead0', '#c83c3a', '#5c9a5a', '#e0a03c'] as const).forEach((col, k) => {
        const x = -27 + k * 13
        poly(c, [x - 3, -15, x - 1.8, -21, x + 1.8, -21, x + 3, -15], col, 0.4)
        orb(c, x, -23, 1.8, 1.9, '#e8b088', 0.4)
        arch(c, x, -23.6, 2.2, 1.8, ['#6a4030', '#fdf6e4', '#4a3040', '#e8c86a', '#8a5a3a'][k], 0.3)
      })
      awning(c, -39, -67, 78, 9, '#c83c3a', '#f6d24a', 10)
    },
    // under the city: a tuff cistern mouth with its big red valve wheel, blue water inside
    (c) => {
      poly(c, [-38, 0, -36, -40, -24, -58, 0, -65, 24, -58, 36, -40, 38, 0], '#c8b482')
      for (const [x, y, w] of [[-31, -30, 9], [-20, -53, 10], [12, -56, 11], [26, -26, 9], [-33, -12, 7]] as const) flat(c, x, y, w, 1.2, 'rgba(90,70,60,0.4)')
      arch(c, 0, -26, 23, 26, '#28304c')
      flat(c, -23, -26, 46, 26, '#28304c')
      flat(c, -23, -13, 46, 13, '#2f8aa8')
      for (const [x, y, w] of [[-18, -10, 12], [2, -7, 15], [-9, -4, 10]] as const) flat(c, x, y, w, 1, '#a8e8ec')
      arch(c, 0, -30, 13, 15, '#3c4868', 0)
      rod(c, [-23, -44, 23, -44], 3, '#6a7484')
      rod(c, [0, -44, 0, -31], 2.4, '#6a7484')
      c.beginPath()
      c.arc(0, -29, 9, 0, Math.PI * 2)
      c.lineWidth = 4.2
      c.strokeStyle = '#6a1a1c'
      c.stroke()
      c.lineWidth = 2.8
      c.strokeStyle = '#e0483a'
      c.stroke()
      for (let k = 0; k < 3; k++) rod(c, [-9 * Math.cos(k * 1.05), -29 - 9 * Math.sin(k * 1.05), 9 * Math.cos(k * 1.05), -29 + 9 * Math.sin(k * 1.05)], 1.2, '#e0483a', false)
      orb(c, 0, -29, 2.2, 2.2, '#f2c23c', 0.4)
      poly(c, [26, -14, 32, -14, 31, -4, 27, -4], '#8a6048')
    },
    // Pompeii: a marble snack counter with sunken jars before a red painted wall
    (c) => {
      box(c, -40, -58, 80, 58, '#b83c30')
      flat(c, -40, -58, 80, 4, '#f6d8a0')
      for (const x of [-26, 0, 26]) {
        box(c, x - 10.6, -49, 21.2, 25, '#f0c050', 0.3)
        flat(c, x - 9, -47.4, 18, 21.8, '#8a2428')
      }
      // little panels: bird, bowl of fruit, fish
      orb(c, -26, -37, 4.4, 2.6, '#8ac0c8', 0.3)
      poly(c, [-30, -37, -34, -34, -29, -35.6], '#8ac0c8', 0)
      dot(c, -23, -39, 1.8, '#8ac0c8')
      poly(c, [-6, -36, 6, -36, 3, -31, -3, -31], '#d8c8b0', 0.3)
      for (const [x, y, col] of [[-3, -37.6, '#8a5a9c'], [0, -39, '#f0a040'], [3, -37.6, '#c8d06a']] as const) dot(c, x, y, 2, col)
      orb(c, 26, -37, 5, 2.2, '#e8a07c', 0.3)
      poly(c, [21.4, -37, 18, -40, 18, -34], '#e8a07c', 0)
      box(c, -34, -20, 68, 20, '#d8d0ca')
      for (let k = 0; k < 9; k++) for (let j = 0; j < 2; j++) poly(c, [-32 + k * 7.4, -16 + j * 8, -26.4 + k * 7.4, -16.6 + j * 8, -27 + k * 7.4, -10 + j * 8, -31.4 + k * 7.4, -9.4 + j * 8], ['#b8504a', '#8aa89a', '#e8c078', '#8a8496'][(k + j * 2) % 4], 0)
      box(c, -37, -23, 74, 4, '#f6f0e4')
      for (const x of [-22, 0, 22]) {
        orb(c, x, -23, 7, 2, '#c87850', 0.5)
        orb(c, x, -23, 5, 1.2, '#4a2430', 0)
      }
      for (const x of [-43, 43]) marbleColumn(c, x, 0, 60, 5)
    },
    // Vesuvius: a stone press hut under a pergola of black grapes, the lava block smoking beside it
    (c) => {
      poly(c, [-40, 0, -40, -28, -10, -28, -10, 0], '#6a5a62')
      for (const [x, y] of [[-37, -24], [-27, -23], [-17, -24], [-34, -15], [-22, -14], [-36, -6], [-16, -6]] as const) box(c, x, y, 7, 5, '#8a7a7c', 0.3)
      poly(c, [-44, -27, -25, -40, -6, -27], '#c85e40')
      box(c, -28, -17, 9, 17, '#4a2e30', 0.4)
      for (const x of [2, 40]) rod(c, [x, 0, x, -46], 1.8, '#8a6048')
      rod(c, [0, -46, 44, -46], 1.8, '#a87a54')
      crown(c, [[2, -50, 6], [12, -52, 7], [23, -50, 7], [34, -52, 7], [42, -48, 5]], '#6a9a48')
      for (const x of [8, 19, 31]) for (const [dx, dy] of [[-1.8, 0], [1.8, 0], [-0.9, 3], [0.9, 3], [0, 6]] as const) orb(c, x + dx, -42 + dy, 1.7, 1.7, '#4e3a78', 0.3)
      poly(c, [8, 0, 11, -13, 20, -18, 30, -14, 35, 0], '#3e323c')
      poly(c, [13, -4, 18, -9, 22, -5, 28, -9, 30, -3], '#f08a3c', 0)
      steam(c, 20, -20)
    },
    // square: the glass arcade, an iron dome of panes over an inlaid star floor and a gilt arch
    (c) => {
      box(c, -42, -44, 14, 44, '#e8d8c0')
      box(c, 28, -44, 14, 44, '#e8d8c0')
      for (const x of [-35, 35]) {
        for (const y of [-36, -18]) {
          arch(c, x, y, 3.6, 4, '#6a5464', 0.4)
          flat(c, x - 3.6, y, 7.2, 9, '#6a5464')
        }
        orb(c, x, -46, 4, 2, '#f0c860', 0.4)
      }
      c.beginPath()
      c.ellipse(0, -44, 30, 32, 0, Math.PI, Math.PI * 2)
      c.closePath()
      c.fillStyle = '#a8dce4'
      c.fill()
      c.fillStyle = 'rgba(255,255,240,0.55)'
      c.beginPath()
      c.ellipse(-9, -48, 11, 20, 0.3, Math.PI, Math.PI * 2)
      c.fill()
      for (const k of [0.36, 0.72, 1]) {
        c.beginPath()
        c.ellipse(0, -44, 30 * k, 32, 0, Math.PI, Math.PI * 2)
        c.lineWidth = k === 1 ? 2.4 : 1
        c.strokeStyle = '#3e5a62'
        c.stroke()
      }
      for (const y of [-52, -61, -69]) {
        const w = 30 * Math.sqrt(1 - ((y + 44) / 32) ** 2)
        rod(c, [-w, y, w, y], 1, '#3e5a62', false)
      }
      box(c, -44, -46, 88, 3.4, '#f0c860')
      orb(c, 0, -77, 2, 2.4, '#f0c860', 0.4)
      flat(c, -28, -3, 56, 3, '#f2e6d4')
      poly(c, [0, -34, 3, -24, 12, -22, 4, -17, 6, -7, 0, -13, -6, -7, -4, -17, -12, -22, -3, -24], '#d8a040')
      orb(c, 0, -20, 3, 3, '#3a7ab0', 0.4)
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Dublin

/** panelled front door under a leaded fanlight, knob and letter plate in brass */
const fanDoor = (c: Ctx, x: number, w: number, h: number, col: string) => {
  box(c, x - w / 2 - 3, -h - 1, 3, h + 1, '#f4ecd8', 0.4)
  box(c, x + w / 2, -h - 1, 3, h + 1, '#f4ecd8', 0.4)
  arch(c, x, -h, w / 2 + 3, w / 2 + 3, '#f4ecd8')
  arch(c, x, -h, w / 2, w / 2, '#ffe49a', 0.4)
  for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) rod(c, [x, -h, x + Math.sin(a) * (w / 2), -h - Math.cos(a) * (w / 2)], 0.6, '#6a5a50', false)
  box(c, x - w / 2, -h, w, h, col, 0.5)
  for (const [dx, y, ph] of [[-0.36, -h * 0.9, h * 0.34], [0.06, -h * 0.9, h * 0.34], [-0.36, -h * 0.44, h * 0.34], [0.06, -h * 0.44, h * 0.34]] as const) {
    flat(c, x + w * dx, y, w * 0.3, ph, cool(col))
    flat(c, x + w * dx, y, w * 0.3, 0.7, warm(col))
  }
  dot(c, x + w * 0.36, -h * 0.47, 1.1, '#f6cc52')
  flat(c, x - w * 0.16, -h * 0.52, w * 0.3, 1.4, '#f6cc52')
}
const willow = (c: Ctx, col: string) => {
  rod(c, [0, 0, -2, -18, 2, -40], 4.4, '#7a6450')
  for (const s of [-1, 1]) rod(c, [0, -32, s * 12, -48], 2, '#7a6450')
  crown(c, [[-12, -50, 9], [0, -57, 11], [12, -50, 9]], col)
  for (let k = 0; k < 11; k++) {
    const x = -22 + k * 4.4
    const l = 16 + ((k * 7) % 5) * 3.4
    rod(c, [x * 0.86, -48 - Math.cos(x / 14) * 4, x, -40, x * 1.02, -40 + l], 1.5, k % 2 ? col : warm(col), false)
  }
}

const dublin: CityScenes = {
  // baker's handcart: soda rounds, a crock of butter, green boards and a striped cover
  s: (c) => {
    wheel(c, -16, 8, '#c8483c')
    wheel(c, 16, 8, '#c8483c')
    box(c, -29, -22, 58, 13, '#2f7a58')
    flat(c, -26, -19, 52, 1, '#f2cc62')
    flat(c, -26, -12.6, 52, 1, '#f2cc62')
    rod(c, [29, -17, 40, -24], 1.8, '#a87850')
    box(c, -31, -25, 62, 3.4, '#d8a870')
    for (const [x, y] of [[-23, -27], [-11, -27], [1, -27], [-17, -32], [-5, -32]] as const) {
      orb(c, x, y, 6, 3.8, '#d89a50', 0.5)
      rod(c, [x - 3.6, y - 0.8, x + 3.4, y - 0.2], 0.9, '#fff0cc', false)
      rod(c, [x - 0.4, y - 3, x + 0.4, y + 2], 0.9, '#fff0cc', false)
    }
    box(c, 11, -32, 9, 7, '#e8dcc0', 0.5)
    flat(c, 11, -30, 9, 1.4, '#4a80a8')
    orb(c, 15.5, -32.6, 4, 1.8, '#ffe26a', 0.4)
    for (const x of [-28, 28]) rod(c, [x, -25, x, -52], 1.2, '#a87850')
    awning(c, -33, -60, 66, 9, '#2f8a5e', '#fff6e2', 9)
  },
  // quay lamp: three globes on a sea-green post
  l: (c) => {
    ironPost(c, '#2e5450')
    for (const s of [-1, 1]) {
      rod(c, [0, -26, s * 5, -24, s * 7.6, -28], 1, '#2e5450', false)
      orb(c, s * 7.6, -31, 2.8, 2.9, '#ffe8ac', 0.4)
    }
    orb(c, 0, -35.4, 4, 4.2, '#ffedb8', 0.5)
    box(c, -2.4, -31.6, 4.8, 1.6, '#2e5450', 0.3)
    dot(c, 0, -40.4, 1, '#f2cc62')
  },
  t: [
    // quay: a lifebelt on its white post
    (c) => {
      box(c, -1.8, -36, 3.6, 36, '#f4ecdc')
      poly(c, [-6, -36, 0, -42, 6, -36], '#2f7a58', 0.5)
      for (const [w, col] of [[5.6, '#8a2420'], [4.4, '#f4783c']] as const) {
        c.beginPath()
        c.arc(0, -25, 7, 0, Math.PI * 2)
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      }
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4
        rod(c, [Math.cos(a) * 5, -25 + Math.sin(a) * 5, Math.cos(a) * 9, -25 + Math.sin(a) * 9], 2.6, '#fff8ea', false)
      }
      flowers(c, -9, -1.6, 7, ['#f2cc62', '#ffffff'])
    },
    // lane: hanging baskets on a green iron post
    (c) => {
      ironPost(c, '#2f6a4c')
      rod(c, [0, -30, 0, -46], 1.5, '#2f6a4c')
      for (const s of [-1, 1]) {
        rod(c, [0, -44, s * 8, -47, s * 13, -43], 1, '#2f6a4c')
        rod(c, [s * 13, -43, s * 13, -36], 0.5, '#4a4a50', false)
        poly(c, [s * 13 - 7, -30, s * 13 + 7, -30, s * 13 + 4, -24, s * 13 - 4, -24], '#8a5a3c')
        crown(c, [[s * 13 - 5, -31, 4], [s * 13 + 5, -31, 4], [s * 13, -34, 4.6]], '#4e9a50')
        for (const [dx, dy, col] of [[-5, -32, '#e84a78'], [-1, -35, '#ffd84a'], [4, -33, '#a86ad0'], [1, -30, '#ff8a4a'], [-3, -28, '#e84a78'], [5, -28, '#ffffff']] as const) dot(c, s * 13 + dx, dy, 1.5, col)
      }
    },
    // the long library: a globe in its brass meridian
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 9, 0, s * 4, -12, s * 9, -22], 1.8, '#7a4a30')
      rod(c, [-9, -8, 9, -8], 1.2, '#7a4a30')
      box(c, -14, -24, 28, 3, '#a0683c')
      orb(c, 0, -33, 11.6, 11.6, '#4a8a9a')
      poly(c, [-8, -38, -2, -42, 3, -39, 0, -34, -5, -31, -8, -34], '#e0c07a', 0)
      poly(c, [2, -31, 8, -33, 8, -28, 3, -25], '#e0c07a', 0)
      c.beginPath()
      c.ellipse(0, -33, 13.4, 13.4, 0.3, -Math.PI * 0.62, Math.PI * 0.5)
      c.lineWidth = 1.6
      c.strokeStyle = '#e8b84a'
      c.stroke()
      dot(c, -4, -46, 1.4, '#e8b84a')
    },
    (c) => willow(c, '#7cab54'),
    // park: a broad oak with a bench round the trunk
    (c) => {
      rod(c, [0, 0, -1, -16, 0, -30], 6.4, '#6e5240')
      for (const s of [-1, 1]) rod(c, [0, -24, s * 11, -38], 2.6, '#6e5240')
      crown(c, [[-19, -42, 9], [19, -42, 9], [-11, -53, 11], [11, -53, 11], [0, -44, 11], [0, -62, 9]], '#5c9448')
      box(c, -14, -8, 28, 2.4, '#a87850')
      for (const x of [-11, 9]) box(c, x, -6, 2, 6, '#7a5a40', 0.3)
    },
    // cliff path: gorse in full flower and thrift among the stones
    (c) => {
      crown(c, [[-11, -8, 8], [10, -9, 9], [0, -16, 10], [-5, -7, 7]], '#5a7c42')
      for (let k = 0; k < 24; k++) {
        const a = k * 2.4
        const q = Math.sqrt(k / 24)
        dot(c, Math.cos(a) * 17 * q, -13 + Math.sin(a) * 10 * q, 1.8, k % 3 ? '#f8d23c' : '#ffe88a')
      }
      orb(c, -20, -3, 6, 4, '#9a90a0')
      flowers(c, 14, -1.6, 10, ['#f08ab4', '#f8b0cc'])
    },
    // undercroft: a candle stand of black iron
    (c) => {
      rod(c, [-9, 0, 0, -5, 9, 0], 1.8, '#3c3c48')
      rod(c, [0, -4, 0, -40], 1.8, '#3c3c48')
      for (const [y, w] of [[-26, 15], [-38, 9]] as const) {
        rod(c, [-w, y - 3, -w * 0.5, y, w * 0.5, y, w, y - 3], 1.3, '#3c3c48')
        for (const s of [-1, 1]) {
          box(c, s * w - 1.6, y - 11, 3.2, 8, '#f8f0dc', 0.3)
          poly(c, [s * w - 1.4, y - 12, s * w, y - 17, s * w + 1.4, y - 12], '#ffb84a', 0.3)
        }
      }
      box(c, -1.8, -51, 3.6, 11, '#f8f0dc', 0.3)
      poly(c, [-1.6, -52, 0, -58, 1.6, -52], '#ffb84a', 0.3)
    },
  ],
  z: [
    // the iron footbridge in small: white ribs, three lamps on hoops
    (c) => {
      const y = (x: number) => -14 - 20 * Math.cos((x / 46) * (Math.PI / 2))
      for (const s of [-1, 1]) {
        box(c, s < 0 ? -50 : 40, -16, 10, 16, '#a8a8a0')
        box(c, s < 0 ? -51 : 39, -19, 12, 3.4, '#d8d4c4')
      }
      const deck: number[] = []
      const under: number[] = []
      for (let x = -42; x <= 42; x += 6) {
        deck.push(x, y(x))
        under.push(x, y(x) * 0.96 + 9 + Math.abs(x) * 0.04)
      }
      for (let x = -39; x < 40; x += 6) rod(c, [x - 3, y(x - 3), x, y(x) + 8, x + 3, y(x + 3)], 0.9, '#f4f0e4')
      rod(c, under, 1.8, '#f4f0e4')
      rod(c, deck, 2.6, '#fffaf0')
      for (let x = -40; x <= 40; x += 4) rod(c, [x, y(x), x, y(x) - 10], 0.7, '#fffaf0')
      rod(c, deck.map((v, i) => (i % 2 ? v - 10 : v)), 1.3, '#fffaf0')
      for (const x of [-26, 0, 26]) {
        const t = y(x) - 10
        rod(c, [x - 6, t + 1, x - 5.4, t - 10, x, t - 16, x + 5.4, t - 10, x + 6, t + 1], 1.1, '#fffaf0')
        poly(c, [x - 2.4, t - 15, x + 2.4, t - 15, x + 1.8, t - 8, x - 1.8, t - 8], '#ffe08a', 0.4)
      }
    },
    // the painted lane: a red shopfront with a hanging fiddle, flanked by two bright doors
    (c) => {
      box(c, -46, -70, 92, 70, '#a8604e')
      for (let y = -66; y < 0; y += 6) for (let k = 0; k < 8; k++) flat(c, -45 + k * 11 + (y % 12 ? 5 : 0), y, 7, 0.7, 'rgba(70,24,28,0.26)')
      box(c, -48, -73, 96, 4, '#f0e4cc')
      for (const x of [-34, -7, 20]) {
        box(c, x, -65, 14, 17, '#f4ecd8', 0.4)
        box(c, x + 1.4, -63.6, 11.2, 14.2, '#5c7480', 0.2)
        flat(c, x + 1.4, -57, 11.2, 0.9, '#f4ecd8')
        flat(c, x + 6.5, -63.6, 0.9, 14.2, '#f4ecd8')
      }
      box(c, -21, -42, 42, 42, '#c8342e')
      box(c, -23, -45, 46, 7, '#8a1c22')
      flat(c, -20, -42.6, 40, 1.4, '#f6cc52')
      for (const x of [-17, 5]) {
        box(c, x, -34, 12, 20, '#ffd98a', 0.5)
        flat(c, x + 5.6, -34, 0.9, 20, '#8a1c22')
        flat(c, x, -26, 12, 0.9, '#8a1c22')
      }
      box(c, -4.4, -34, 8.8, 34, '#8a1c22', 0.4)
      flat(c, -2.8, -31, 5.6, 12, '#ffd98a')
      flowers(c, -18, -37, 36, ['#ffd84a', '#ffffff', '#f08ab4'])
      fanDoor(c, -34, 12, 24, '#3c84c4')
      fanDoor(c, 34, 12, 24, '#f2b83c')
      rod(c, [21, -52, 33, -52], 1, '#3a3a44')
      orb(c, 29, -42, 3.4, 3.8, '#c87a34', 0.4)
      orb(c, 29, -47, 2.6, 2.6, '#c87a34', 0.4)
      rod(c, [29, -47, 29, -52], 1, '#4a2c22', false)
    },
    // the long library: two storeys of oak shelves under a barrel arch, a rolling ladder and a marble head
    (c) => {
      box(c, -44, -72, 88, 72, '#7a4a2c')
      arch(c, 0, -58, 22, 19, '#4a2c20')
      flat(c, -22, -58, 44, 58, '#4a2c20')
      arch(c, 0, -58, 18, 15, '#f8dca0', 0)
      flat(c, -18, -58, 36, 26, '#f8dca0')
      flat(c, -18, -32, 36, 32, '#c88a50')
      const spines = ['#a83a34', '#d8a24a', '#3c6a78', '#5e7c48', '#7a4a7a', '#e0cca0']
      for (const x of [-42, 24]) for (let r = 0; r < 6; r++) {
        const y = -68 + r * 11
        flat(c, x, y, 18, 9.4, '#33201c')
        for (let k = 0; k < 7; k++) {
          const h = 6 + ((k * 5 + r * 3) % 3)
          flat(c, x + 0.6 + k * 2.5, y + 9.4 - h, 2.1, h, spines[(k * 2 + r) % 6])
          flat(c, x + 0.6 + k * 2.5, y + 11 - h, 2.1, 0.6, 'rgba(255,226,150,0.6)')
        }
      }
      for (const x of [-22, 22]) box(c, x - 2, -58, 4, 58, '#a06a3c', 0.4)
      for (const s of [0, 5.4]) rod(c, [12 + s, 0, 6 + s, -44], 1, '#d8a45c')
      for (let k = 0; k < 8; k++) rod(c, [11.4 - k * 0.72, -5 - k * 5, 16.8 - k * 0.72, -5 - k * 5], 0.8, '#d8a45c', false)
      box(c, -14, -19, 11, 19, '#b0a49c', 0.5)
      poly(c, [-13, -19, -11, -24, -6, -24, -4, -19], '#f6f0e4', 0.4)
      orb(c, -8.5, -28, 3.6, 4.4, '#f6f0e4', 0.4)
      arch(c, -8.5, -29, 4, 3.8, '#d8d0c8', 0.3)
    },
    // canal lock: black-and-white gates with long balance beams, water spilling through the seam
    (c) => {
      for (const s of [-1, 1]) {
        box(c, s < 0 ? -52 : 36, -36, 16, 36, '#8e948c')
        for (const y of [-27, -18, -9]) flat(c, s < 0 ? -52 : 36, y, 16, 0.8, 'rgba(40,50,48,0.4)')
        box(c, s < 0 ? -53 : 35, -39, 18, 4, '#d4d4c0')
        poly(c, s < 0 ? [-36, -32, 0, -30, 0, 0, -36, 0] : [0, -30, 36, -32, 36, 0, 0, 0], '#3c4850')
        for (const y of [-27, -17, -7]) poly(c, s < 0 ? [-36, y, 0, y + 1.4, 0, y + 4, -36, y + 3] : [0, y + 1.4, 36, y, 36, y + 3, 0, y + 4], '#6a5444', 0.3)
        rod(c, [s * 6, -36, s * 46, -44], 3.6, '#f6f0e2')
        rod(c, [s * 38, -42.4, s * 46, -44], 3.6, '#2c3038', false)
        rod(c, [s * 15, -33, s * 15, -50], 1.6, '#4a5058')
        box(c, s * 15 - 3, -53, 6, 4, '#4a5058', 0.3)
      }
      poly(c, [-2, -22, 2, -22, 5, 0, -5, 0], '#d8f0ea', 0)
      for (const x of [-14, 12]) poly(c, [x, -13, x + 2.4, -13, x + 4, 0, x - 2, 0], 'rgba(216,240,234,0.8)', 0)
      flat(c, -36, -3, 72, 3, '#5a9084')
      flowers(c, -50, -40, 13, ['#e84a5a', '#ffd84a'])
      flowers(c, 38, -40, 13, ['#e84a5a', '#ffd84a'])
    },
    // the park: a white gate lodge with a slate cone, and a column with a gold bird on top
    (c) => {
      box(c, -42, -30, 46, 30, '#f0e6d0')
      poly(c, [-47, -30, -36, -48, -2, -48, 9, -30], '#7c8a9a')
      for (const x of [-30, -8]) box(c, x, -57, 6, 11, '#b87860', 0.4)
      for (const x of [-36, -7]) {
        box(c, x, -23, 8, 12, '#fffaf0', 0.4)
        flat(c, x + 1, -22, 6, 10, '#5c7480')
        flat(c, x + 3.6, -22, 0.8, 10, '#fffaf0')
        flowers(c, x - 1, -10, 10, ['#f08ab4', '#ffd84a'])
      }
      box(c, -23, -20, 9, 20, '#2f7a58', 0.5)
      box(c, 18, -7, 26, 7, '#b4b4a8')
      box(c, 21, -13, 20, 6, '#d4d0c0')
      marbleColumn(c, 31, -13, 44, 7)
      box(c, 25, -61, 12, 4, '#e8e0cc', 0.4)
      poly(c, [26, -61, 24, -70, 29, -65, 31, -75, 33, -65, 38, -70, 36, -61], '#f2b83c')
      orb(c, 31.6, -75, 2, 2, '#f2b83c', 0.4)
      poly(c, [33, -76, 36, -75, 33, -74], '#c87a24', 0.2)
    },
    // Howth: the squat white lighthouse on its rock, red band, lamp lit, keeper's cottage
    (c) => {
      poly(c, [-46, 0, -40, -9, -24, -13, 6, -14, 28, -10, 46, 0], '#8e8494')
      for (const [x, y, w] of [[-34, -6, 12], [-6, -9, 14], [20, -5, 11]] as const) flat(c, x, y, w, 1, 'rgba(50,34,60,0.35)')
      box(c, 8, -27, 26, 16, '#f6f0e2')
      poly(c, [5, -27, 10, -36, 32, -36, 37, -27], '#6c7a8a')
      for (const x of [12, 25]) box(c, x, -22, 5, 6, '#5c7480', 0.3)
      box(c, 18.5, -21, 5, 10, '#c8342e', 0.4)
      poly(c, [-22, -12, -18, -52, -2, -52, 2, -12], '#fffaf0')
      poly(c, [-6, -52, -2, -52, 2, -12, -4, -12], 'rgba(120,110,150,0.35)', 0)
      poly(c, [-20.4, -28, -19.4, -38, -0.6, -38, 0.4, -28], '#d8403a', 0)
      box(c, -23, -56, 26, 4, '#6c7a8a')
      for (let k = 0; k < 6; k++) rod(c, [-21 + k * 4.4, -56, -21 + k * 4.4, -61], 0.6, '#4a5058', false)
      rod(c, [-22, -61, 2, -61], 0.8, '#4a5058', false)
      box(c, -16, -67, 12, 11, '#ffe694', 0.4)
      for (const x of [-12, -8]) flat(c, x, -67, 0.8, 11, '#4a5058')
      arch(c, -10, -67, 8, 7, '#d8403a')
      dot(c, -10, -75, 1.3, '#4a5058')
      poly(c, [-16, -64, -44, -70, -44, -56, -16, -59], 'rgba(255,240,170,0.4)', 0)
    },
    // square: the undercroft of the black pool, squat vaults, a flat punt, lamplight on the water
    (c) => {
      box(c, -50, -62, 100, 62, '#6a6c78')
      for (const [x, y, w] of [[-46, -57, 14], [-26, -58, 12], [2, -58, 16], [30, -56, 13], [-8, -51, 9]] as const) box(c, x, y, w, 5, '#868894', 0.3)
      for (const x of [-25, 25]) {
        arch(c, x, -26, 20, 21, '#1e2434')
        flat(c, x - 20, -26, 40, 26, '#1e2434')
        for (let k = 0; k < 9; k++) {
          const a = Math.PI + (k + 0.5) * (Math.PI / 9)
          rod(c, [x + Math.cos(a) * 19, -26 + Math.sin(a) * 20, x + Math.cos(a) * 23, -26 + Math.sin(a) * 24], 0.7, '#3c3e4c', false)
        }
      }
      flat(c, -45, -13, 90, 13, '#1f4a50')
      for (const [x, y, w] of [[-40, -10, 16], [-12, -7, 12], [8, -10, 14], [24, -4, 16], [-34, -3, 12]] as const) flat(c, x, y, w, 1, 'rgba(140,220,200,0.6)')
      box(c, -6, -30, 12, 30, '#8a8c98')
      box(c, -8, -33, 16, 4, '#b4b4bc')
      poly(c, [-42, -17, -10, -17, -14, -10, -38, -10], '#8a5a3c')
      flat(c, -39, -15.6, 26, 1.2, '#d8a45c')
      rod(c, [-17, -12, -12, -44], 1, '#c89a64')
      rod(c, [25, -44, 25, -34], 0.7, '#3a3a44', false)
      poly(c, [21.6, -34, 28.4, -34, 27, -25, 23, -25], '#ffd070')
      flat(c, 22, -12.6, 6, 10, 'rgba(255,208,112,0.5)')
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Valencia

const orangeTree = (c: Ctx, x: number, h: number, q = 1) => {
  rod(c, [x, 0, x, -h + 8], 2.6 * q, '#7a5a44')
  crown(c, [[x - 8 * q, -h, 8 * q], [x + 8 * q, -h, 8 * q], [x, -h - 9 * q, 9.4 * q], [x, -h + 2, 7 * q]], '#4a9450')
  for (const [dx, dy] of [[-11, -2], [-5, -9], [3, -14], [9, -5], [-2, 1], [5, 3], [-8, 4], [11, 2]] as const) orb(c, x + dx * q, -h + dy * q, 2 * q, 2 * q, '#f58a28', 0.3)
  for (const [dx, dy] of [[-6, -3], [6, -10], [1, -5]] as const) dot(c, x + dx * q, -h + dy * q, 1.1 * q, '#fffaf0')
}
/** a column twisted like a rope, on a stepped base */
const twisted = (c: Ctx, x: number, y: number, h: number, w: number, col = '#e2bc88') => {
  box(c, x - w * 0.8, y - 3, w * 1.6, 3, col, 0.4)
  box(c, x - w / 2, y - h, w, h - 3, col, 0.5)
  for (let k = 0; k < Math.floor(h / 5) - 1; k++) rod(c, [x - w / 2 + 0.6, y - 5 - k * 5, x + w / 2 - 0.6, y - 9 - k * 5], 0.9, deep(col), false)
  for (let k = 0; k < Math.floor(h / 5) - 1; k++) rod(c, [x - w / 2 + 0.6, y - 6.4 - k * 5, x + w * 0.1, y - 8.8 - k * 5], 0.7, warm(col), false)
  poly(c, [x - w / 2, y - h, x + w / 2, y - h, x + w, y - h - 4, x - w, y - h - 4], col, 0.4)
}
const ricePalm = (c: Ctx, x: number, h: number) => {
  rod(c, [x, 0, x + 1.4, -h * 0.5, x + 0.6, -h], 3, '#a07850')
  for (let k = 0; k < 6; k++) rod(c, [x - 0.4, -6 - k * h * 0.14, x + 2, -7 - k * h * 0.14], 0.6, '#6e4c38', false)
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI * 1.02 + (k / 8) * Math.PI * 1.04
    const l = 17 + (k % 2) * 3
    const ex = x + Math.cos(a) * l
    const ey = -h + Math.sin(a) * l * 0.62 + 6
    poly(c, [x + 0.6, -h - 1, (x + ex) / 2, -h + Math.sin(a) * l * 0.62 - 2, ex, ey, (x + ex) / 2 - 0.4, -h + Math.sin(a) * l * 0.62 + 2.4], k % 2 ? '#4e9a58' : '#78b45c', 0.4)
  }
  for (const d of [-2.4, 0.6, 3.4]) orb(c, x + d, -h + 3, 1.8, 2.2, '#e89a3c', 0.3)
}

const valensiya: CityScenes = {
  // tiger-nut milk cart: white tiles, a steel churn, tall glasses, long glazed buns
  s: (c) => {
    wheel(c, -17, 7, '#e8a23c')
    wheel(c, 17, 7, '#e8a23c')
    box(c, -28, -26, 56, 18, '#fffaf0')
    for (let k = 0; k < 9; k++) for (const y of [-23, -16]) poly(c, [-25 + k * 6.2, y, -22.4 + k * 6.2, y + 2.6, -25 + k * 6.2, y + 5.2, -27.6 + k * 6.2, y + 2.6], (k + (y > -20 ? 1 : 0)) % 2 ? '#f58a28' : '#2a9aa8', 0)
    box(c, -31, -29, 62, 3.4, '#d8dce0')
    poly(c, [-24, -29, -25, -42, -21, -46, -15, -46, -11, -42, -12, -29], '#c8d0d8')
    box(c, -20, -49, 4, 3.4, '#8a94a4', 0.4)
    flat(c, -23.4, -40, 1.6, 9, '#ffffff')
    for (const x of [-5, 0, 5]) {
      poly(c, [x - 2, -38, x + 2, -38, x + 1.4, -29, x - 1.4, -29], '#f6ead0', 0.3)
      rod(c, [x + 0.6, -35, x + 2, -42], 0.6, '#e8483c', false)
    }
    for (const [x, y] of [[17, -31], [17, -34], [18, -37]] as const) {
      orb(c, x, y, 8, 1.9, '#d8924a', 0.4)
      flat(c, x - 5, y - 1.2, 9, 0.8, '#fff4dc')
    }
    for (const x of [-29, 29]) rod(c, [x, -29, x, -56], 1.2, '#c8ccd0')
    awning(c, -33, -65, 66, 10, '#f58a28', '#fffaf0', 9)
  },
  l: (c) => {
    ironPost(c, '#4a5a4a')
    lanternHead(c, '#4a5a4a', '#ffe49a')
    rod(c, [0, -26, -6, -28, -8, -24], 0.9, '#4a5a4a', false)
    orb(c, -8, -21.6, 2.1, 2.1, '#f58a28', 0.3)
    poly(c, [-8, -24, -5, -25.6, -6.6, -22.8], '#5a9a48', 0.2)
  },
  t: [
    // market: stacked orange crates with a price flag
    (c) => {
      for (const [x, y] of [[-12, 0], [12, 0], [0, -14]] as const) {
        box(c, x - 11, y - 9, 22, 9, '#b8824e')
        for (const k of [-6, -3]) flat(c, x - 11, y + k, 22, 0.8, '#7a5032')
        for (let k = 0; k < 5; k++) orb(c, x - 8 + k * 4, y - 10.4 - (k % 2) * 0.8, 2.4, 2.4, '#f58a28', 0.3)
      }
      rod(c, [0, -26, 0, -38], 0.8, '#7a5032')
      poly(c, [-5, -38, 7, -38, 7, -31, -5, -31], '#fff4d8', 0.4)
      flat(c, -2.6, -35.4, 7, 0.9, '#d8483c')
      flat(c, -2.6, -33.4, 4.4, 0.9, '#d8483c')
    },
    // silk hall: a brass-bound chest with folded silks spilling out
    (c) => {
      box(c, -15, -14, 30, 14, '#7a4430')
      for (const x of [-11, 9]) flat(c, x, -14, 2.4, 14, '#e8b84a')
      poly(c, [-15, -14, -18, -27, 12, -30, 15, -14], '#94583c')
      poly(c, [-14, -14, -15.4, -24, 10.4, -26, 13, -14], '#4a2824', 0)
      for (const [x, y, w, col] of [[-12, -18, 11, '#e0486a'], [-2, -19, 12, '#f2c23c'], [-7, -22, 13, '#2a9aa8']] as const) box(c, x, y, w, 4.6, col, 0.4)
      poly(c, [4, -15, 11, -15, 13, -3, 9, -5, 6, -2], '#e0486a', 0.4)
    },
    (c) => orangeTree(c, 0, 30),
    // workshop: a half-painted giant mask on a stake
    (c) => {
      rod(c, [0, 0, 0, -18], 2.4, '#a87848')
      for (const s of [-1, 1]) rod(c, [0, -6, s * 9, 0], 1.8, '#a87848')
      orb(c, 0, -34, 15, 17, '#f4ece0')
      poly(c, [0, -51, 9, -47.6, 14.4, -39, 14.6, -29, 9, -20.6, 0, -17], '#ffc49c', 0)
      for (const y of [-42, -39, -30, -27, -24]) flat(c, -10, y, 7, 0.7, '#a89ca4')
      for (const s of [-1, 1]) {
        orb(c, s * 5.4, -37, 3.2, 3.6, '#ffffff', 0.4)
        dot(c, s * 5.4 + 0.6, -36.6, 1.6, '#33242e')
      }
      orb(c, 0, -31, 1.8, 1.6, '#ffb48a', 0.4)
      rod(c, [-5, -26.6, -2.4, -24.8, 0, -24.4, 2.4, -24.8, 5, -26.6], 1.2, '#a83a44', false)
      dot(c, 9, -30, 2.4, 'rgba(240,80,100,0.6)')
      poly(c, [-14, -44, -8, -55, -2, -49, 4, -58, 7, -49, 15, -51, 13, -42, 0, -47], '#f0702a', 0.5)
    },
    // white city: a palm in a round white basin
    (c) => {
      ricePalm(c, 0, 44)
      poly(c, [-13, -7, 13, -7, 9, 0, -9, 0], '#fbfcfa')
      box(c, -15, -9, 30, 2.6, '#ffffff', 0.4)
    },
    // lagoon: reeds with a mooring pole
    (c) => {
      rod(c, [11, 0, 11, -30], 2.6, '#8a6a50')
      flat(c, 9.6, -28, 3, 4, '#fffaf0')
      for (let k = 0; k < 9; k++) {
        const x = -17 + k * 3.2
        const h = 26 + ((k * 5) % 4) * 5
        rod(c, [x * 0.8, 0, x, -h * 0.6, x + 2, -h], 1, k % 2 ? '#7aa84a' : '#9cc25c', false)
        if (k % 2) orb(c, x + 2, -h - 2, 1.4, 4, '#a86a3c', 0.3)
      }
      rod(c, [11, -14, 4, -11, 0, -13], 0.8, '#d8c49c', false)
    },
    (c) => {
      orangeTree(c, 0, 34, 0.86)
      box(c, -8, -10, 16, 10, '#2a7aa8')
      flat(c, -8, -7, 16, 1.4, '#fffaf0')
    },
  ],
  z: [
    // the Central Market in small: iron dome, fan of coloured glass, crates at the door
    (c) => {
      box(c, -42, -34, 84, 34, '#e8b48c')
      for (let y = -30; y < 0; y += 5) flat(c, -41, y, 82, 0.7, 'rgba(140,70,50,0.22)')
      poly(c, [-46, -34, -38, -43, 38, -43, 46, -34], '#7a9aa4')
      box(c, -15, -54, 30, 14, '#f4dcb8')
      for (let k = 0; k < 5; k++) box(c, -13 + k * 5.4, -51, 3.6, 8, k % 2 ? '#2a9aa8' : '#f5a83c', 0.2)
      arch(c, 0, -54, 17, 21, '#6a8c9c')
      for (const x of [-11, -4, 4, 11]) rod(c, [x, -55, x * 0.72, -67, 0, -75], 0.8, '#d8e6e0', false)
      box(c, -2.6, -80, 5.2, 6, '#f4dcb8', 0.4)
      arch(c, 0, -80, 3.4, 3, '#f5a83c', 0.4)
      for (const x of [-28, 0, 28]) {
        const R = x ? 9.4 : 14
        arch(c, x, -15, R + 2, R + 2, '#f8e8c8', 0.4)
        for (const [k, col] of [[1, '#2a9aa8'], [0.76, '#ffd05a'], [0.5, '#e8583c'], [0.26, '#fff4d0']] as const) arch(c, x, -15, R * k, R * k, col, 0)
        for (let k = 1; k < 6; k++) {
          const a = Math.PI + (k * Math.PI) / 6
          rod(c, [x, -15, x + Math.cos(a) * R, -15 + Math.sin(a) * R], 0.7, '#4a5a60', false)
        }
        box(c, x - R, -15, R * 2, 15, '#5a6a70', 0.4)
        for (let k = 0; k < 4; k++) flat(c, x - R + 1 + (k * R) / 2, -13.6, R / 2 - 1.4, 13.6, k % 2 ? '#d8e8e0' : '#a8c4c4')
      }
    },
    // the Silk Exchange: three rope-twisted columns opening into palm vaults, a checkered floor
    (c) => {
      box(c, -46, -76, 92, 76, '#c89a70')
      flat(c, -42, -72, 84, 69, '#8a6660')
      for (const x of [-42, -14, 14, 42]) for (const s of [-1, 1]) if (Math.abs(x + s * 14) <= 44) {
        for (const q of [0.3, 0.62, 1]) rod(c, [x, -44, x + s * 5 * q, -58, x + s * 14 * q, -71], 1.5, '#ecc898')
      }
      for (const x of [-28, 0, 28]) orb(c, x, -71, 2.4, 2, '#f2c850', 0.4)
      for (const x of [-28, 0, 28]) {
        arch(c, x, -30, 6, 9, '#ffe2a0', 0.4)
        flat(c, x - 6, -30, 12, 22, '#ffe2a0')
        flat(c, x - 0.5, -38, 1, 30, '#a8745a')
        flat(c, x - 6, -21, 12, 0.9, '#a8745a')
      }
      for (const x of [-42, -14, 14, 42]) twisted(c, x, -2, 42, 6)
      for (let k = 0; k < 14; k++) poly(c, [-45 + k * 6.4, -3, -39 + k * 6.4, -3, -39.6 + k * 6.6, 0, -46 + k * 6.6, 0], k % 2 ? '#4a3a48' : '#f0e0c4', 0)
    },
    // the dry-river garden: an old stone bridge arch over lawns and flower beds
    (c) => {
      poly(c, [-52, -30, -30, -36, 0, -38, 30, -36, 52, -30, 52, 0, -52, 0], '#d2aa7c')
      for (const [x, y, w] of [[-46, -25, 8], [-32, -31, 9], [-4, -34, 9], [24, -31, 10], [38, -24, 8], [-48, -11, 7], [41, -9, 8]] as const) flat(c, x, y, w, 1, 'rgba(110,66,52,0.36)')
      for (const x of [-26, 26]) {
        arch(c, x, -9, 17, 18, '#a8dcd8')
        flat(c, x - 17, -9, 34, 9, '#7ac06a')
        arch(c, x - 6, -9, 9, 5, '#5a9c58', 0)
        arch(c, x + 7, -9, 8, 7, '#6cb05c', 0)
        flowers(c, x - 13, -2, 26, ['#f07a9a', '#ffd84a', '#ffffff', '#f58a28'])
      }
      poly(c, [-54, -33, -30, -39.6, 0, -41.6, 30, -39.6, 54, -33, 54, -29, 30, -35.6, 0, -37.6, -30, -35.6, -54, -29], '#f0d0a0')
      poly(c, [-4, 0, -5, -30, 0, -36, 5, -30, 4, 0], '#e0bc8c')
      box(c, -4.6, -60, 9.2, 18, '#e8c898', 0.5)
      poly(c, [-6.4, -60, 0, -68, 6.4, -60], '#2a7ab0')
      arch(c, 0, -49, 2.8, 5, '#8a6660', 0.3)
      flat(c, -2.8, -49, 5.6, 6, '#8a6660')
    },
    // the Fallas workshop: a giant grinning head and hand half done inside lath scaffolding, paint pots below
    (c) => {
      for (const x of [-42, -14, 16, 44]) rod(c, [x, 0, x, -76], 1.8, '#c89458')
      orb(c, 0, -46, 21, 23, '#f6ede0')
      poly(c, [-20, -40, -20.8, -52, -14, -63, 0, -69, 14, -63, 20.6, -52, 6, -49, -4, -44], '#ffcfa8', 0)
      for (const [x, y] of [[-12, -35], [-6, -31], [4, -34], [9, -30], [-2, -28]] as const) flat(c, x, y, 6, 0.8, '#a89ca4')
      for (const s of [-1, 1]) {
        orb(c, s * 7.4, -51, 4.8, 5.4, '#ffffff', 0.5)
        dot(c, s * 7.4 + 1, -50.4, 2.5, '#33242e')
        dot(c, s * 7.4 + 0.2, -51.8, 0.9, '#ffffff')
        rod(c, [s * 11, -60, s * 4, -59], 1.4, '#8a4a2c', false)
      }
      orb(c, 0, -43.6, 2.6, 2.2, '#ffb48a', 0.4)
      rod(c, [-7, -37.6, -3.6, -35, 0, -34.2, 3.6, -35, 7, -37.6], 1.8, '#a83a44', false)
      for (const s of [-1, 1]) dot(c, s * 12.6, -41, 3.2, 'rgba(240,80,100,0.5)')
      poly(c, [-19, -60, -16, -74, -9, -67, -3, -79, 3, -68, 12, -77, 13, -67, 21, -68, 19, -57, 10, -65, -10, -65], '#f0702a')
      orb(c, 33, -34, 6.4, 6, '#ffcfa8')
      for (const [x, y] of [[27, -41], [31, -44], [36, -43], [40, -38]] as const) orb(c, x, y, 2.4, 3.6, '#ffcfa8', 0.4)
      for (const y of [-64, -22]) rod(c, [-46, y, 48, y], 1.5, '#dca868')
      rod(c, [-42, -22, -14, -62], 1.2, '#dca868')
      box(c, -48, -24, 32, 2.6, '#a87848')
      for (const [x, col] of [[-34, '#e83e78'], [-22, '#1fa8a4'], [-8, '#ffcf3e'], [8, '#5a3a8a'], [24, '#f58a28']] as const) {
        box(c, x - 4.4, -9, 8.8, 9, '#d8dce0', 0.4)
        orb(c, x, -9, 4.4, 1.5, col, 0.4)
        poly(c, [x - 3.6, -8.6, x - 1, -8, x - 1.6, -3], col, 0)
      }
    },
    // the white eye: ribbed shell, blue glass, its reflection in the pool
    (c) => {
      arch(c, 0, -10, 49, 46, '#e4ecee')
      arch(c, 0, -10, 42, 37, '#4a90ac', 0.4)
      for (let k = -6; k <= 6; k++) {
        const u = k / 7
        rod(c, [42 * u, -10 - 37 * Math.sqrt(1 - u * u), 49 * u, -11 - 46 * Math.sqrt(1 - u * u)], 1.6, '#ffffff')
      }
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) rod(c, [s * (25 + k * 4.4), -10, s * (23 + k * 4.4), -34 + k * 4.6], 0.8, '#c8e4ea', false)
      arch(c, 0, -10, 21, 25, '#b4c8d2')
      arch(c, -3, -10, 17, 22, '#ffffff', 0)
      box(c, -53, -10, 106, 4, '#ffffff')
      flat(c, -53, -6, 106, 6, '#3ab4c4')
      for (const [x, y, w] of [[-44, -4.6, 18], [-14, -3, 26], [22, -4.8, 20], [-30, -1.6, 14], [30, -1.8, 12]] as const) flat(c, x, y, w, 0.9, 'rgba(255,255,255,0.7)')
    },
    // Albufera: a whitewashed thatched farmhouse and a flat boat with its lateen sail furled
    (c) => {
      box(c, -40, -22, 42, 22, '#fffaf0')
      poly(c, [-37, -22, -19, -52, -1, -22], '#fffaf0', 0.4)
      poly(c, [-49, -16, -19, -66, 11, -16, 3, -18, -19, -54, -41, -18], '#c89c60')
      for (let k = 0; k < 6; k++) for (const s of [-1, 1]) rod(c, [-19 + s * (4 + k * 4.4), -58 + k * 7.4, -19 + s * (2.4 + k * 4.2), -52 + k * 7.2], 0.6, '#8a6440', false)
      box(c, -24, -17, 10, 17, '#2a7ab0', 0.5)
      box(c, -22.6, -37, 7.2, 8, '#2a7ab0', 0.4)
      flat(c, -19.4, -37, 0.9, 8, '#fffaf0')
      for (const x of [-35, -9]) box(c, x, -14, 6, 7, '#5c8494', 0.4)
      flowers(c, -40, -1.6, 14, ['#f07a9a', '#f58a28'])
      rod(c, [30, -8, 30, -50], 1.4, '#a87850')
      rod(c, [16, -30, 46, -58], 1.4, '#a87850')
      poly(c, [18, -30, 45, -55.6, 40, -44, 24, -30], '#fff4dc', 0.4)
      poly(c, [8, -11, 54, -13, 47, -3, 15, -3], '#6a4a3c')
      poly(c, [9, -11, 54, -13, 52, -10, 11, -8], '#2a9aa8', 0)
    },
    // square: the top of the bell tower brought down to the ground, one great bell in its gothic arch
    (c) => {
      poly(c, [-34, 0, -34, -56, -22, -62, 22, -62, 34, -56, 34, 0], '#e0bc8c')
      poly(c, [16, 0, 16, -62, 22, -62, 34, -56, 34, 0], 'rgba(70,40,70,0.24)', 0)
      for (const y of [-14, -44]) flat(c, -34, y, 68, 1.6, '#f8e0b4')
      arch(c, 0, -34, 15, 20, '#4a3a4c')
      flat(c, -15, -34, 30, 34, '#4a3a4c')
      poly(c, [-19, -44, 0, -60, 19, -44, 15, -44, 0, -55.6, -15, -44], '#f8e0b4', 0.4)
      box(c, -12, -46, 24, 3.4, '#8a5a3c', 0.4)
      poly(c, [-4, -43, 4, -43, 7.6, -26, 11.4, -20, -11.4, -20, -7.6, -26], '#c88c3c')
      flat(c, -8, -27, 16, 1.4, '#f4d08a')
      dot(c, 0, -18, 2.6, '#4a4450')
      rod(c, [0, -16, 0, -5], 0.8, '#f0e0c0', false)
      for (const x of [-27, 27]) {
        arch(c, x, -30, 3.4, 5, '#6a5058', 0.3)
        flat(c, x - 3.4, -30, 6.8, 12, '#6a5058')
      }
      box(c, -37, -66, 74, 4.4, '#f8e0b4')
      for (let k = 0; k < 9; k++) box(c, -36 + k * 8.2, -71, 4.4, 5, '#e0bc8c', 0.3)
      arch(c, 0, -70, 8, 9, '#2a7ab0')
      orb(c, 0, -80, 1.6, 1.8, '#f2c850', 0.3)
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Panama

const bigLeaf = (c: Ctx, x: number, y: number, len: number, a: number, col: string) => {
  const ex = x + Math.cos(a) * len
  const ey = y + Math.sin(a) * len
  const nx = -Math.sin(a) * len * 0.2
  const ny = Math.cos(a) * len * 0.2
  poly(c, [x, y, (x + ex) / 2 + nx, (y + ey) / 2 + ny, ex, ey, (x + ex) / 2 - nx, (y + ey) / 2 - ny], col, 0.4)
  rod(c, [x, y, x + (ex - x) * 0.86, y + (ey - y) * 0.86], 0.6, warm(col), false)
}
const bougainvillea = (c: Ctx, pts: readonly (readonly [number, number])[], col = '#e8407c') => {
  for (const [x, y] of pts) dot(c, x + 1, y + 1.4, 3.4, '#3e8a4e')
  for (const [x, y] of pts) {
    dot(c, x, y, 2.6, deep(col))
    dot(c, x, y, 2.1, col)
    dot(c, x - 0.6, y - 0.6, 0.8, warm(col))
  }
}
/** yellow and dark hazard band */
const hazard = (c: Ctx, x: number, y: number, w: number, h: number) => {
  box(c, x, y, w, h, '#f8c43c', 0.4)
  for (let k = 0; k < Math.floor(w / 6); k++) poly(c, [x + 1 + k * 6, y + h, x + 3 + k * 6, y, x + 5.6 + k * 6, y, x + 3.6 + k * 6, y + h], '#33384a', 0)
}

const panama: CityScenes = {
  // shaved-ice pushcart: a block of ice under the crank, bright syrup bottles, parasol
  s: (c) => {
    wheel(c, -15, 8, '#38a8a0')
    wheel(c, 17, 8, '#38a8a0')
    box(c, -27, -27, 54, 17, '#f0644a')
    for (let k = 0; k < 6; k++) orb(c, -21 + k * 8.4, -18.4, 2.6, 2.6, k % 2 ? '#ffd84a' : '#fff6e4', 0.3)
    flat(c, -27, -13, 54, 1.4, '#ffd84a')
    box(c, -29, -30, 58, 3.4, '#fff6e4')
    box(c, -21, -40, 13, 10, '#c8ecf4')
    poly(c, [-19, -38, -15, -38, -18, -32], '#ffffff', 0)
    rod(c, [-14.4, -40, -14.4, -47, -6, -49], 1.6, '#8a94a4')
    orb(c, -6, -49, 1.8, 1.8, '#f0644a', 0.4)
    for (const [x, col] of [[-1, '#f0405a'], [5, '#ffb42e'], [11, '#3cbc7a'], [17, '#5a7ae0'], [23, '#fff6e0']] as const) {
      box(c, x - 2, -40, 4, 10, col, 0.4)
      poly(c, [x - 1.4, -40, x - 0.6, -44, x + 0.6, -44, x + 1.4, -40], '#e8f0f0', 0.3)
    }
    rod(c, [0, -30, 0, -58], 1.3, '#a87850')
    poly(c, [-34, -57, -20, -68, 0, -73, 20, -68, 34, -57], '#38a8a0')
    poly(c, [-34, -57, -20, -68, 0, -73, -12, -57], '#ffd84a', 0)
    poly(c, [0, -73, 12, -57, -12, -57], '#fff6e4', 0)
    poly(c, [0, -73, 20, -68, 34, -57, 12, -57], '#f0644a', 0)
    for (let k = 0; k < 8; k++) dot(c, -30 + k * 8.6, -57, 1.4, '#fff6e4')
  },
  l: (c) => {
    ironPost(c, '#3a4438')
    lanternHead(c, '#3a4438', '#ffe69a')
    rod(c, [-6, -28, 6, -28], 0.9, '#3a4438', false)
    bougainvillea(c, [[-4, -26], [-1, -24], [3, -26], [5, -28], [-6, -28]])
  },
  t: [
    // old town: bougainvillea in a painted oil jar
    (c) => {
      poly(c, [-6, -13, 6, -13, 8, -7, 4, 0, -4, 0, -8, -7], '#3a90b0')
      flat(c, -7.6, -8, 15.2, 1.6, '#fff0cc')
      rod(c, [0, -13, -2, -26, 3, -36], 2, '#7a5a44')
      rod(c, [0, -20, 9, -31], 1.4, '#7a5a44')
      bougainvillea(c, [[-10, -30], [-6, -36], [0, -41], [6, -43], [11, -38], [14, -32], [8, -31], [2, -34], [-3, -28], [-12, -24], [16, -26], [6, -25]])
    },
    // lock: a signal lamp mast in hazard stripes
    (c) => {
      hazard(c, -5, -5, 10, 5)
      rod(c, [0, -5, 0, -46], 2, '#d4dce0')
      box(c, -4.6, -58, 9.2, 17, '#33384a')
      for (const [y, col] of [[-54, '#f0503c'], [-49.4, '#f8c43c'], [-44.8, '#4ad07a']] as const) {
        dot(c, 0, y, 2, col)
        dot(c, -0.6, y - 0.6, 0.7, 'rgba(255,255,255,0.7)')
      }
      rod(c, [0, -30, 13, -30], 1.2, '#d4dce0')
      poly(c, [13, -36, 19, -30, 13, -24], '#f0503c', 0.5)
    },
    // the cut: survey tripod over a heap of red spoil
    (c) => {
      poly(c, [-20, 0, -13, -9, -4, -13, 6, -10, 17, 0], '#b85c3c')
      for (const [x, y] of [[-10, -5], [-1, -9], [7, -4]] as const) orb(c, x, y, 2.4, 1.8, '#d88c5c', 0.3)
      for (const x of [-9, 1, 11]) rod(c, [1, -34, x, -8], 1.3, '#d8a45c')
      box(c, -4, -41, 10, 6.4, '#4a90a0', 0.5)
      orb(c, 7.6, -38, 2.2, 2.4, '#f2c850', 0.4)
      rod(c, [1, -34, 1, -15], 0.5, '#fff0cc', false)
      poly(c, [-0.4, -16, 2.4, -16, 1, -11], '#f2c850', 0.3)
    },
    // the lake: a drowned trunk with orchids and a rest place for birds
    (c) => {
      poly(c, [-6, 0, -4.4, -30, -7, -43, -3, -40, -1, -48, 2, -39, 5, -44, 4, -28, 7, 0], '#8c8274')
      rod(c, [4, -30, 13, -37, 17, -45], 2.4, '#8c8274')
      rod(c, [-5, -26, -12, -32], 2, '#8c8274')
      for (const x of [-2, 1.6]) rod(c, [x, -4, x + 0.6, -20, x - 0.4, -34], 0.6, '#5a4e50', false)
      for (const [x, y] of [[-8, -26], [6, -28]] as const) {
        for (const a of [-2.6, -2, -1.2, -0.5]) bigLeaf(c, x, y, 9, a, '#4e9a4e')
        for (const d of [-3, 0, 3]) orb(c, x + d, y - 7 - Math.abs(d) * 0.4, 1.7, 1.5, d ? '#f8a8d0' : '#fff0f6', 0.3)
      }
    },
    // rainforest: heliconias among leaves as tall as a person
    (c) => {
      for (const [a, l] of [[-2.7, 30], [-2.2, 40], [-1.75, 47], [-1.3, 46], [-0.85, 38], [-0.4, 29]] as const) bigLeaf(c, 0, 0, l, a, l > 38 ? '#4a9a50' : '#3a8448')
      for (const x of [-9, 8]) {
        rod(c, [x * 0.4, -4, x, -22, x * 1.1, -34], 1.3, '#5c9a48')
        for (let k = 0; k < 5; k++) {
          const s = k % 2 ? 1 : -1
          const y = -22 - k * 3.6
          poly(c, [x, y, x + s * 8, y - 4, x + s * 1.4, y - 3], '#f0402e', 0.3)
          poly(c, [x + s * 5.4, y - 3, x + s * 8, y - 4, x + s * 6, y - 2.2], '#ffd84a', 0)
        }
      }
    },
    // new locks: a fat mooring bollard with a coil, a young palm behind
    (c) => {
      ricePalm(c, 7, 40)
      poly(c, [-17, 0, -15, -9, -5, -9, -3, 0], '#f8c43c')
      box(c, -18, -13, 16, 4.6, '#f8c43c', 0.5)
      for (const y of [-2.4, -5, -7.4]) rod(c, [-16, y, -4, y + 0.6], 1.8, '#f0e4c8')
    },
    // old ruins: a strangler fig sitting on a wall stump
    (c) => {
      for (const [x, y, w] of [[-14, -8, 13], [0, -8, 14], [-11, -16, 12], [2, -16, 10]] as const) box(c, x, y, w, 8, '#968a80')
      rod(c, [-3, -16, -4, -30, 0, -40], 3.4, '#a8947c')
      for (const [x, y] of [[-12, 0], [-5, -2], [6, 0], [11, -3]] as const) rod(c, [-2, -20, (x - 2) * 0.7, -12, x, y], 1.4, '#a8947c')
      crown(c, [[-11, -44, 8], [10, -44, 8], [0, -51, 10], [0, -41, 8]], '#4e9a54')
    },
  ],
  z: [
    // Casco Viejo: a rounded corner house, two storeys of white balconies, flowers pouring over
    (c) => {
      box(c, -38, -62, 76, 62, '#f4b878')
      poly(c, [14, -62, 38, -62, 38, 0, 14, 0], 'rgba(120,50,60,0.18)', 0)
      poly(c, [-43, -62, -34, -73, 34, -73, 43, -62], '#c85a40')
      for (let k = 0; k < 9; k++) rod(c, [-36 + k * 9, -72, -40 + k * 10, -63], 0.6, '#8a2e2a', false)
      for (const y of [-56, -28]) for (const x of [-32, -12, 8, 28]) {
        const h = y === -28 ? 28 : 20
        box(c, x - 4.4, y, 8.8, h, '#fff6e2', 0.4)
        box(c, x - 3, y + 1.6, 6, h - 1.6, '#2a8a94', 0.3)
        flat(c, x - 0.4, y + 1.6, 0.8, h - 1.6, '#fff6e2')
      }
      box(c, -42, -36, 84, 3, '#fff6e2')
      rod(c, [-42, -46, 42, -46], 1.3, '#fff6e2')
      for (let k = 0; k < 22; k++) rod(c, [-41 + k * 3.9, -46, -41 + k * 3.9, -36], 0.7, '#fff6e2', false)
      for (const x of [-41, -22, 0, 22, 41]) rod(c, [x, -62, x, -36], 1.1, '#fff6e2')
      bougainvillea(c, [[-38, -44], [-34, -40], [-30, -43], [-26, -38], [-35, -34], [-29, -32], [-38, -29], [20, -44], [25, -41], [30, -44], [33, -38], [27, -35], [35, -32]])
    },
    // Miraflores: the control house on the centre wall, red roof, the great pointer that shows which lane is open
    (c) => {
      box(c, -50, -13, 100, 13, '#b0bcb8')
      hazard(c, -50, -15, 100, 4)
      for (const x of [-40, 34]) for (let k = 0; k < 4; k++) flat(c, x, -10 + k * 2.8, 7, 0.9, '#f8c43c')
      box(c, -30, -43, 44, 28, '#fff2d6')
      for (let k = 0; k < 5; k++) for (const y of [-39, -27]) box(c, -27 + k * 8.4, y, 5, 8, '#4a8a98', 0.3)
      poly(c, [-36, -42, -26, -53, 10, -53, 20, -42], '#d8543c')
      box(c, -17, -64, 18, 11, '#fff2d6', 0.5)
      for (let k = 0; k < 3; k++) box(c, -15 + k * 5.4, -62, 3.6, 6, '#4a8a98', 0.3)
      poly(c, [-22, -63, -14, -71, -2, -71, 6, -63], '#d8543c')
      box(c, 27, -36, 9, 21, '#d4dce0')
      c.save()
      c.translate(31.5, -40)
      c.rotate(-0.6)
      poly(c, [-15, -2.4, 7, -2.4, 7, -6.4, 17, 0, 7, 6.4, 7, 2.4, -15, 2.4], '#f8c43c')
      c.restore()
      orb(c, 31.5, -40, 3, 3, '#33384a', 0.4)
    },
    // Culebra: a hundred-year-old rail-mounted steam shovel, bucket raised over the red terraces
    (c) => {
      poly(c, [6, 0, 14, -10, 26, -12, 34, -22, 52, -24, 54, 0], '#c8683f')
      poly(c, [26, -12, 34, -22, 52, -24, 54, -18, 38, -14], '#e8a068', 0)
      box(c, -48, -10, 58, 4, '#4a4e60')
      for (const x of [-42, -31, -10, 1]) wheel(c, x, 4.6, '#6a7488')
      flat(c, -52, -1, 66, 1.4, '#8a94a4')
      box(c, -47, -33, 40, 23, '#8c3a30')
      for (const x of [-42, -29]) box(c, x, -28, 8, 9, '#ffe2a0', 0.4)
      poly(c, [-51, -33, -46, -39, -9, -39, -4, -33], '#4a4e60')
      box(c, -41, -57, 7, 18, '#33384a')
      box(c, -43, -59, 11, 3, '#33384a', 0.4)
      steam(c, -37, -61)
      box(c, -7, -26, 14, 16, '#a84a38')
      rod(c, [0, -20, 32, -66], 4, '#4a4e60')
      rod(c, [3, -20, 34, -62], 1, '#c8d0d8', false)
      rod(c, [-6, -36, 32, -66], 0.8, '#33384a', false)
      rod(c, [12, -40, 40, -44], 3, '#a87850')
      rod(c, [32, -66, 40, -50], 0.8, '#33384a', false)
      poly(c, [35, -51, 49, -49, 47, -36, 38, -35], '#6a7488')
      for (const x of [39, 43, 47]) poly(c, [x - 1.4, -36, x + 1.4, -36, x, -31], '#c8d0d8', 0.3)
      for (const [x, y] of [[39, -52], [43, -54], [46, -51]] as const) orb(c, x, y, 2.8, 2.2, '#c8683f', 0.3)
    },
    // Gatún: a stilt house on the lake, dugout moored below, hammock and lamp
    (c) => {
      for (const x of [-32, -12, 10, 30]) rod(c, [x, 0, x, -22], 2.4, '#8a6a50')
      flat(c, -52, -4, 104, 4, '#3a9a84')
      for (const [x, y, w] of [[-46, -3, 16], [-14, -1.6, 20], [20, -3, 22]] as const) flat(c, x, y, w, 0.9, 'rgba(230,255,230,0.6)')
      box(c, -40, -25, 80, 4, '#a87850')
      box(c, -30, -49, 44, 24, '#4aa89a')
      for (let k = 0; k < 7; k++) flat(c, -30, -46 + k * 3.4, 44, 0.6, 'rgba(10,60,70,0.34)')
      box(c, -25, -42, 10, 10, '#ffe2a0', 0.5)
      flat(c, -20.4, -42, 0.9, 10, '#fff6e4')
      box(c, -6, -44, 11, 19, '#f0644a', 0.5)
      poly(c, [-38, -47, -8, -68, 40, -47, 40, -43, -38, -43], '#c89a5c')
      for (let k = 0; k < 8; k++) rod(c, [-8, -67, -34 + k * 10, -45], 0.6, '#8a6440', false)
      rod(c, [34, -25, 34, -45], 1.8, '#8a6a50')
      rod(c, [15, -38, 21, -31, 28, -31, 34, -38], 2, '#ffd84a')
      poly(c, [-48, -9, -10, -9, -16, -3, -42, -3], '#8a4e34')
      flat(c, -45, -8, 32, 1.2, '#d89a64')
      rod(c, [-24, -8, -20, -26], 1, '#d8b07c')
    },
    // the ridge: a rope-and-plank bridge tied between two buttressed giants, a lookout platform
    (c) => {
      for (const s of [-1, 1]) {
        poly(c, [s * 50, 0, s * 38, -14, s * 36, -76, s * 26, -76, s * 27, -14, s * 16, 0], '#a08870')
        rod(c, [s * 33, -10, s * 32, -70], 0.8, '#6a5648', false)
        crown(c, [[s * 40, -74, 9], [s * 27, -77, 8], [s * 48, -68, 7]], '#4a9a54')
        for (const y of [-54, -22]) for (const a of [-2.4, -1.6, -0.8]) bigLeaf(c, s * 34, y, 10, a, '#5cb05a')
      }
      const sag = (x: number) => -34 + 9 * Math.cos((x / 28) * (Math.PI / 2))
      for (const h of [0, 12]) rod(c, Array.from({ length: 18 }, (_, i) => (i % 2 ? sag(-28 + ((i - 1) / 2) * 7) - h : -28 + (i / 2) * 7)), 1.2, '#d8b07c')
      for (let x = -26; x <= 26; x += 4) {
        rod(c, [x, sag(x), x, sag(x) - 12], 0.5, '#d8b07c', false)
        box(c, x - 1.7, sag(x) - 1, 3.4, 2.4, '#a87850', 0.3)
      }
      // a toucan on the rope
      orb(c, 6, sag(6) - 16, 3, 3.6, '#2c2c3c', 0.4)
      dot(c, 7.4, sag(6) - 16.6, 1.8, '#ffd84a')
      poly(c, [8.4, sag(6) - 19.4, 14, sag(6) - 18, 8.6, sag(6) - 16.4], '#f58a28', 0.4)
      dot(c, 7.2, sag(6) - 18, 0.8, '#ffffff')
      dot(c, 7.4, sag(6) - 18, 0.4, '#20202c')
    },
    // Agua Clara: the bow of a giant ship filling the chamber, a tug nosing under it
    (c) => {
      for (const s of [-1, 1]) box(c, s < 0 ? -54 : 42, -30, 12, 30, '#a8c4d0')
      poly(c, [-38, -52, 0, -58, 38, -52, 30, -20, 12, 0, -12, 0, -30, -20], '#2c5a8a')
      poly(c, [0, -58, 38, -52, 30, -20, 12, 0, 0, 0], 'rgba(20,20,60,0.24)', 0)
      poly(c, [-31, -22, 31, -22, 12, 0, -12, 0], '#d8543c', 0)
      poly(c, [0, -22, 31, -22, 12, 0, 0, 0], 'rgba(60,10,40,0.24)', 0)
      flat(c, -32, -24, 64, 1.8, '#fff6e4')
      rod(c, [0, -57, 0, -2], 1, '#1c3e64', false)
      for (const s of [-1, 1]) {
        orb(c, s * 17, -40, 2.6, 2.6, '#1c3e64', 0.3)
        rod(c, [s * 17, -38, s * 17, -31, s * 14, -28], 1.4, '#c8d0d8')
        rod(c, [s * 17, -31, s * 20, -28], 1.4, '#c8d0d8')
      }
      // kırmızı ve turuncu kasa yok: önünden geçen ok kayboluyordu (elle oynandı)
      const cols = ['#5a8ac8', '#38a8a0', '#d8e4e8', '#fff6e4', '#7a6ab8', '#4a9a78']
      for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r; k++) box(c, -33 + r * 5.6 + k * 11.2, -62 - r * 7.4, 10.6, 7, cols[(k * 2 + r * 3) % 6], 0.4)
      flat(c, -42, -4, 84, 4, '#4ab8c8')
      poly(c, [-40, -9, -16, -9, -18, -2, -37, -2], '#f8c43c')
      box(c, -34, -17, 11, 8, '#fff6e4', 0.4)
      box(c, -31, -22, 4, 5, '#d8543c', 0.3)
    },
    // square: the old cathedral tower, three hollow storeys of brown stone, grass on the broken top
    (c) => {
      poly(c, [-22, 0, -22, -76, -14, -79, -6, -75, 4, -80, 14, -76, 22, -78, 22, 0], '#a08e80')
      poly(c, [10, 0, 10, -78, 14, -76, 22, -78, 22, 0], 'rgba(50,30,60,0.26)', 0)
      for (const [x, y, w, h] of [[-19, -70, 8, 5], [-19, -48, 7, 5], [12, -60, 8, 5], [-20, -22, 7, 5], [13, -34, 7, 5], [-4, -52, 7, 4], [-19, -9, 9, 5], [12, -12, 8, 5]] as const) box(c, x, y, w, h, '#bca890', 0.3)
      for (const [y, h] of [[-70, 15], [-46, 15], [-20, 20]] as const) {
        arch(c, 0, y + 5, 6, 6, '#4a3a44', 0.5)
        flat(c, -6, y + 5, 12, h - 5, '#4a3a44')
      }
      for (const y of [-52, -27]) box(c, -24, y, 48, 2.6, '#c8b49c', 0.4)
      for (const [x, y] of [[-18, -78], [2, -80], [18, -78]] as const) for (const a of [-2.2, -1.6, -1]) rod(c, [x, y, x + Math.cos(a) * 5, y + Math.sin(a) * 5], 0.9, '#5cae4e', false)
      box(c, -48, -18, 22, 18, '#8a7c74')
      box(c, 26, -12, 20, 12, '#8a7c74')
      bougainvillea(c, [[-40, -20], [-35, -18], [-31, -21], [30, -14], [36, -13]], '#f0a030')
      rod(c, [22, -50, 25, -40, 23, -26], 1.2, '#5cae4e', false)
      for (const y of [-46, -38, -31]) dot(c, 24, y, 2, '#6cbc58')
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Tbilisi

/** a walnut-and-must candle hanging from y */
const candy = (c: Ctx, x: number, y: number, col: string, q = 1) => {
  rod(c, [x, y - 4, x, y], 0.5, '#e8d8bc', false)
  for (let k = 0; k < 5; k++) orb(c, x, y + 1.6 * q + k * 2.7 * q, (1.5 + (k > 0 && k < 4 ? 0.6 : 0)) * q, 1.8 * q, col, 0.4)
}
/** carved wooden loggia: posts, lace arches, turned balusters */
const loggia = (c: Ctx, x: number, y: number, w: number, h: number, col: string, n: number) => {
  flat(c, x, y - h, w, h, '#5a3a48')
  const s = w / n
  for (let k = 0; k < n; k++) {
    if (k % 2 === 0) {
      box(c, x + k * s + s * 0.24, y - h + 5, s * 0.52, h - 5, '#ffd890', 0.2)
      flat(c, x + (k + 0.5) * s - 0.4, y - h + 5, 0.8, h - 5, '#8a5a40')
    } else box(c, x + k * s + s * 0.24, y - h + 5, s * 0.52, h - 5, '#8a5a40', 0.2)
  }
  for (let k = 0; k < n; k++) {
    c.beginPath()
    c.ellipse(x + (k + 0.5) * s, y - h + 6, s / 2 - 0.4, 5, 0, Math.PI, Math.PI * 2)
    c.lineWidth = 1.8
    c.strokeStyle = col
    c.stroke()
    for (const d of [-0.3, 0, 0.3]) dot(c, x + (k + 0.5 + d) * s, y - h + 2 + Math.abs(d) * 2, 0.8, col)
  }
  for (let k = 0; k <= n; k++) box(c, x + k * s - 0.9, y - h, 1.8, h, col, 0.3)
  box(c, x - 2, y - h - 2.4, w + 4, 3, col, 0.4)
  for (let q = x + 1.4; q < x + w; q += 2.6) rod(c, [q, y - 7, q, y], 1.1, col, false)
  box(c, x - 1, y - 8.4, w + 2, 1.8, col, 0.3)
  box(c, x - 2, y - 0.4, w + 4, 2.6, col, 0.4)
}

const tiflis: CityScenes = {
  // sweet-seller: strings of churchkhela over boat-shaped loaves, pomegranates in a copper tray
  s: (c) => {
    box(c, -28, -16, 56, 16, '#8a5040')
    for (let k = 0; k < 6; k++) poly(c, [-23 + k * 9.2, -12, -19 + k * 9.2, -8, -23 + k * 9.2, -4, -27 + k * 9.2, -8], k % 2 ? '#3cb0aa' : '#f2c23c', 0.3)
    box(c, -31, -19, 62, 3.6, '#d8a06c')
    for (const x of [-28, 28]) rod(c, [x, -19, x, -52], 1.6, '#7a4a38')
    rod(c, [-29, -48, 29, -48], 1.3, '#7a4a38')
    ;(['#7c2c44', '#e8962c', '#7c2c44', '#c8642c', '#e8962c', '#7c2c44', '#e8962c', '#5a2038'] as const).forEach((col, k) => candy(c, -24 + k * 6.8, -44, col))
    for (const [x, y] of [[-16, -21], [-13, -24]] as const) {
      poly(c, [x - 13, y - 3, x - 6, y - 2, x + 6, y - 2, x + 13, y - 3, x + 6, y + 2.4, x - 6, y + 2.4], '#e8b06a', 0.5)
      flat(c, x - 5, y - 0.6, 10, 0.9, '#a86a34')
    }
    poly(c, [5, -21, 25, -21, 22, -18, 8, -18], '#c8703c', 0.5)
    for (const [x, y] of [[9, -23], [14, -23], [19, -23], [12, -27], [17, -27]] as const) {
      orb(c, x, y, 2.8, 2.7, '#d83c44', 0.4)
      poly(c, [x - 1, y - 2.4, x - 1.4, y - 4.4, x, y - 3.4, x + 1.4, y - 4.4, x + 1, y - 2.4], '#d83c44', 0.2)
    }
    awning(c, -33, -60, 66, 9, '#b84a5a', '#f6e6cc', 8)
  },
  // lamp: wrought vine tendrils and a bunch of iron grapes
  l: (c) => {
    ironPost(c, '#4a3a4a')
    lanternHead(c, '#4a3a4a', '#ffd284')
    rod(c, [0, -27, 5, -28, 8, -25.4, 6.4, -23, 4.6, -24.4], 0.9, '#4a3a4a', false)
    rod(c, [0, -24, -5, -25, -7, -22], 0.9, '#4a3a4a', false)
    for (const [dx, dy] of [[-1.4, 0], [1.4, 0], [0, 0.4], [-0.7, 2.2], [0.7, 2.2], [0, 4.2]] as const) orb(c, -7 + dx, -20.6 + dy, 1.1, 1.1, '#6a4a7a', 0.2)
  },
  t: [
    // baths: a copper ewer on a brick bench, folded towels
    (c) => {
      box(c, -17, -10, 34, 10, '#b86e50')
      for (const y of [-7, -3.6]) flat(c, -17, y, 34, 0.7, '#7a3c36')
      poly(c, [-11, -10, -13, -19, -8, -25, -7, -31, -2, -31, -1, -25, 3, -19, 1, -10], '#d8824a')
      rod(c, [2, -20, 8, -25, 8, -30], 1.6, '#d8824a')
      rod(c, [-7, -29, -14, -28, -13, -20], 1.3, '#d8824a')
      flat(c, -12, -19, 14, 1.4, '#f8c488')
      orb(c, -4.5, -32, 3, 1.6, '#f8c488', 0.4)
      for (const [y, col] of [[-13, '#fff6e4'], [-16, '#3cb0aa'], [-19, '#fff6e4']] as const) box(c, 6, y, 9, 3, col, 0.4)
      steam(c, 9, -31)
    },
    // the gorge: a fig tree growing from a rock
    (c) => {
      poly(c, [-17, 0, -14, -9, -5, -13, 6, -11, 15, 0], '#7a6a78')
      rod(c, [0, -10, -4, -24, -10, -34], 2.6, '#9a8474')
      rod(c, [-3, -20, 6, -34], 2.2, '#9a8474')
      crown(c, [[-13, -38, 8], [7, -39, 9], [-3, -46, 10]], '#7a9a48')
      for (const [x, y] of [[-14, -33], [-6, -39], [4, -34], [10, -36], [0, -48]] as const) orb(c, x, y, 1.6, 2, '#6a3a6a', 0.3)
    },
    // the fortress: a pair of wind-bent junipers
    (c) => {
      for (const [x, h, q] of [[-7, 42, 1], [8, 32, 0.8]] as const) {
        rod(c, [x, 0, x, -10], 2, '#7a5a4c')
        poly(c, [x - 6 * q, -7, x - 6.6 * q, -h * 0.4, x - 2 * q, -h * 0.8, x + 4 * q, -h, x + 5 * q, -h * 0.6, x + 6 * q, -h * 0.3, x + 5 * q, -7], '#5a7452')
        poly(c, [x - 5 * q, -9, x - 5.4 * q, -h * 0.4, x - 1.4 * q, -h * 0.76, x - 1 * q, -h * 0.3], '#8a9c64', 0)
      }
      orb(c, 0, -2, 4, 2.4, '#b89c84')
    },
    // old town: a grapevine climbing its trellis pole
    (c) => {
      for (const x of [-15, 15]) rod(c, [x, 0, x, -42], 1.7, '#8a5a44')
      for (const y of [-42, -32]) rod(c, [-18, y, 18, y], 1.4, '#8a5a44')
      rod(c, [-9, 0, -7, -16, -12, -32, 0, -43, 13, -40], 1.8, '#7a5a40')
      crown(c, [[-14, -44, 6], [-5, -47, 7], [5, -46, 7], [14, -44, 6]], '#8aa444')
      for (const x of [-10, 1, 11]) for (const [dx, dy] of [[-1.8, 0], [1.8, 0], [-0.9, 2.8], [0.9, 2.8], [0, 5.6]] as const) orb(c, x + dx, -37 + dy, 1.7, 1.7, '#5a3468', 0.3)
    },
    // puppet theatre: a marionette hanging from its cross on a hat stand
    (c) => {
      rod(c, [-12, 0, -12, -52, 3, -52], 1.6, '#7a4a38')
      box(c, -17, -3, 10, 3, '#7a4a38')
      rod(c, [-4, -48, 10, -48], 1.6, '#d8a060')
      rod(c, [3, -52, 3, -48], 0.6, '#f0e0c4', false)
      for (const [x, y] of [[-3, -24], [9, -26], [3, -39]] as const) rod(c, [x < 0 ? -4 : x > 4 ? 10 : 3, -48, x, y], 0.4, '#f0e0c4', false)
      for (const s of [-1, 1]) {
        rod(c, [3 + s * 2, -16, 3 + s * 3, -8], 1.6, '#3c5a8a')
        box(c, 3 + s * 3 - 1.8, -8, 4, 2.4, '#5a2c2c', 0.3)
        rod(c, [3 + s * 3, -26, 3 + s * 6, s < 0 ? -22 : -25], 1.6, '#c8383c')
        orb(c, 3 + s * 6.6, s < 0 ? -22 : -25.4, 1.3, 1.3, '#f4c8a0', 0.3)
      }
      poly(c, [-1.4, -28, 7.4, -28, 9, -14, -3, -14], '#c8383c')
      flat(c, 2.2, -28, 1.6, 14, '#f2c23c')
      orb(c, 3, -32.4, 4.6, 4.8, '#f4c8a0')
      for (const d of [-1.6, 1.8]) dot(c, 3 + d, -32.6, 0.7, '#2c1c28')
      rod(c, [1.4, -30.4, 3, -29.6, 4.6, -30.4], 0.6, '#a83a3a', false)
      arch(c, 3, -34.4, 5.2, 5, '#4a3a5a', 0.4)
    },
    // fairground: a carousel horse on its barley-sugar pole
    (c) => {
      box(c, -14, -4, 28, 4, '#b84a5a')
      flat(c, -14, -2.6, 28, 1, '#f2c23c')
      rod(c, [1, -4, 1, -54], 2.2, '#f2c23c')
      for (let k = 0; k < 9; k++) rod(c, [0, -8 - k * 5, 2, -10 - k * 5], 0.8, '#b8702a', false)
      for (const [x, x2] of [[-7, -11], [-4, -3], [6, 10], [8, 5]] as const) rod(c, [x, -21, x2, -14, x2 + 1, -10], 2, '#fff6e8')
      orb(c, 0, -24, 11, 6, '#fff6e8')
      poly(c, [6, -26, 9, -38, 15, -40, 19, -34, 17, -32, 13, -34, 11, -22], '#fff6e8')
      poly(c, [7, -28, 6, -38, 11, -42, 12, -39, 9, -36, 9, -28], '#e88a3c', 0.4)
      poly(c, [-10, -27, -17, -28, -19, -18, -14, -20, -11, -23], '#e88a3c', 0.4)
      box(c, -4, -32, 9, 6, '#3cb0aa', 0.5)
      dot(c, 14.4, -36.6, 0.8, '#2c1c28')
      orb(c, 1, -55, 2.2, 2.2, '#f2c23c', 0.4)
    },
    // the cliff: a pomegranate tree in fruit
    (c) => {
      rod(c, [0, 0, -1, -14, 0, -24], 3, '#8a6a58')
      for (const s of [-1, 1]) rod(c, [0, -18, s * 8, -30], 1.6, '#8a6a58')
      crown(c, [[-10, -34, 8], [10, -34, 8], [0, -42, 9.6], [0, -31, 7]], '#6a8c48')
      for (const [x, y] of [[-12, -31], [-5, -40], [4, -34], [11, -37], [1, -46], [-2, -29]] as const) {
        orb(c, x, y, 2.5, 2.5, '#d83c44', 0.4)
        poly(c, [x - 0.9, y + 2, x - 1.2, y + 3.8, x, y + 3, x + 1.2, y + 3.8, x + 0.9, y + 2], '#d83c44', 0.2)
      }
    },
  ],
  z: [
    // the baths: brick domes sunk in the street, round vents steaming, steps going down to a low copper-studded door
    (c) => {
      box(c, -46, -20, 92, 20, '#b8704e')
      for (let y = -17; y < 0; y += 3.4) flat(c, -45, y, 90, 0.7, 'rgba(90,36,40,0.34)')
      for (const [x, rx, ry] of [[-28, 18, 20], [27, 18, 20], [0, 22, 28]] as const) {
        arch(c, x, -20, rx, ry, '#c88460')
        c.fillStyle = 'rgba(255,214,164,0.5)'
        c.beginPath()
        c.ellipse(x - rx * 0.36, -20, rx * 0.4, ry * 0.86, 0, Math.PI, Math.PI * 2)
        c.fill()
        for (const k of [0.3, 0.56, 0.8]) rod(c, [x - rx * Math.sqrt(1 - k * k) + 1, -20 - ry * k, x, -20 - ry * k - 1.4, x + rx * Math.sqrt(1 - k * k) - 1, -20 - ry * k], 0.7, '#8a4438', false)
        box(c, x - 4, -20 - ry - 5, 8, 6, '#d89468', 0.5)
        for (const d of [-1.8, 1.8]) flat(c, x + d - 0.8, -20 - ry - 3.6, 1.6, 3.4, '#4a2830')
        arch(c, x, -20 - ry - 5, 5, 3, '#d89468', 0.4)
        steam(c, x, -20 - ry - 10)
      }
      box(c, -10, -23, 20, 23, '#e0a878', 0.5)
      arch(c, 0, -12, 6, 7, '#4a2830', 0.4)
      flat(c, -6, -12, 12, 12, '#4a2830')
      poly(c, [-4.6, -12, 0, -17.6, 4.6, -12, 4.6, 0, -4.6, 0], '#3c8a8a', 0.4)
      for (const x of [-2.4, 2.4]) for (const y of [-10, -6, -2.4]) dot(c, x, y, 0.8, '#f0b060')
      flat(c, -0.4, -16, 0.8, 16, '#1c4a50')
      for (const x of [-32, 24]) box(c, x, -13, 8, 6, '#ffd284', 0.5)
    },
    // the gorge: a waterfall between dark cliffs under a small wooden bridge
    (c) => {
      const mound = (p: readonly number[], col: string) => {
        c.beginPath()
        c.moveTo(p[0], p[1])
        for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3])
        c.closePath()
        c.fillStyle = col
        c.fill()
      }
      // the wet hollow behind the fall, rounded at its head
      mound([-24, 0, -30, -40, -18, -58, -10, -70, 1, -70, 12, -70, 19, -58, 30, -38, 24, 0], '#6c5c74')
      mound([-14, 0, -18, -40, -12, -54, -5, -64, 2, -64, 9, -64, 13, -54, 18, -36, 14, 0], '#5a5270')
      // the fall widens as it drops: three tones, no outline
      mound([-6, -66, 0, -71, 7, -66, 8, -40, 13, -1, 0, 3, -13, -1, -9, -40, -6, -66], '#8ec4d4')
      mound([-5, -66, -1, -69, 4, -66, 4, -40, 8, -1, -2, 2, -11, -1, -8, -40, -5, -66], '#bfe2ea')
      for (const [x, y, x2, y2, w] of [[-3, -62, -6, -30, 1.8], [0.6, -60, 0.4, -36, 1.4], [4, -56, 6, -26, 1.2], [-2, -30, -4, -8, 1.8], [3, -24, 4, -7, 1.6], [-7, -26, -9, -8, 1.2]] as const) rod(c, [x, y, x2, y2], w, 'rgba(255,255,255,0.8)', false)
      // two cliffs of heaped boulders, light on their upper left
      const STONE = [
        [-33, -50, 15, 15, '#8c7684'], [-44, -32, 10, 16, '#7e6a7c'], [-27, -32, 12, 15, '#96808a'], [-40, -13, 14, 13, '#8a7482'], [-23, -11, 11, 11, '#7e6a7c'],
        [33, -49, 14, 15, '#8a7482'], [45, -31, 9, 15, '#7a6678'], [28, -30, 12, 15, '#907a86'], [41, -12, 13, 12, '#84707e'], [24, -10, 11, 10, '#7a6678'],
      ] as const
      // each boulder is a blunt nine-sided block: lit shoulder, cool foot, one crack
      for (const [x, y, rx, ry, col] of STONE) {
        const at = (p: readonly number[]) => p.map((v, i) => (i % 2 ? y + v * ry : x + v * rx))
        poly(c, at([-0.94, 0.3, -1, -0.3, -0.6, -0.8, 0.06, -1, 0.66, -0.78, 1, -0.2, 0.94, 0.5, 0.5, 0.98, -0.6, 0.98]), col, 0.5)
        poly(c, at([0.3, -0.3, 1, -0.2, 0.94, 0.5, 0.5, 0.98, -0.6, 0.98, -0.94, 0.3, 0.16, 0.42]), cool(col), 0)
        poly(c, at([-1, -0.3, -0.6, -0.8, 0.06, -1, 0.66, -0.78, 0.3, -0.36, -0.44, -0.2]), warm(col), 0)
        rod(c, at([0.02, 0.02, 0.24, 0.3, 0.12, 0.62]), 0.7, 'rgba(70,50,76,0.4)', false)
      }
      // bushes on the shoulders, creepers hanging from them
      crown(c, [[-44, -57, 6], [-35, -65, 7.4], [-25, -62, 6], [-18, -57, 4]], '#8a9c54')
      crown(c, [[44, -56, 6], [35, -64, 7.4], [25, -61, 6], [18, -56, 4]], '#7e9450')
      for (const [x, y, h] of [[-46, -52, 14], [-39, -58, 9], [-22, -56, 12], [22, -55, 10], [39, -57, 11], [47, -51, 13]] as const) for (let k = 0; k < h; k += 3) dot(c, x + (k % 2 ? 0.9 : -0.9), y + k, 1.5 - k * 0.04, k % 2 ? '#94a85c' : '#748a4a')
      // pool, spray, a mossy stone at each side
      mound([-24, 0, -20, -6, 0, -6.4, 20, -6, 24, 0], '#6aacbc')
      mound([-19, -0.6, -14, -5, 0, -5.2, 13, -5, 16, -0.6], '#94ccd6')
      for (const [x, y, r] of [[-12, -4, 4], [-5, -5.4, 4.6], [3, -5.2, 4.8], [10, -4, 4], [-8, -9, 2.6], [7, -9, 2.6], [0, -10, 3]] as const) dot(c, x, y, r, 'rgba(246,253,253,0.66)')
      orb(c, -25, -2.6, 6, 3.4, '#8c9a60', 0.4)
      orb(c, 25, -2.6, 6, 3.2, '#84925c', 0.4)
      // the footbridge sags a little; both ends rest on the rocks
      rod(c, [-28, -38, -14, -35.6, 0, -34.8, 14, -35.6, 28, -38], 3, '#a86c48')
      rod(c, [-28, -39, -14, -36.6, 0, -35.8, 14, -36.6, 28, -39], 0.9, '#d8a078', false)
      for (let k = 0; k < 7; k++) {
        const x = -24 + k * 8
        const y = -34.8 - (x * x) / 245
        rod(c, [x, y - 1, x, y - 10], 1.2, '#a86c48')
      }
      rod(c, [-28, -48, -14, -45.6, 0, -44.8, 14, -45.6, 28, -48], 1.3, '#c08458')
    },
    // the fortress: a sun-bleached wall climbing to a square tower, wooden hoarding, a banner of vine leaves
    (c) => {
      poly(c, [-50, 0, -50, -24, -30, -30, -30, -36, -8, -42, -8, 0], '#c89c70')
      for (const [x, y] of [[-49, -27], [-41, -29], [-29, -39], [-20, -41]] as const) box(c, x, y, 5, 5, '#c89c70', 0.4)
      box(c, -10, -64, 36, 64, '#d8ac7c')
      for (const [x, y, w] of [[-6, -56, 9], [10, -50, 11], [-7, -38, 8], [13, -32, 10], [-6, -20, 10], [12, -12, 9], [-46, -16, 9], [-26, -24, 9], [-40, -7, 10], [-20, -9, 8]] as const) box(c, x, y, w, 5, '#e8c498', 0.3)
      box(c, -14, -70, 44, 7, '#8a5a44')
      for (let k = 0; k < 6; k++) rod(c, [-11 + k * 7.6, -63, -9 + k * 7.6, -58], 1.4, '#8a5a44')
      poly(c, [-17, -70, -8, -79, 24, -79, 33, -70], '#b85a48')
      for (const x of [-6, 6, 18]) flat(c, x, -68.4, 4, 4, '#3a2430')
      arch(c, 8, -14, 6, 8, '#4a2e34', 0.5)
      flat(c, 2, -14, 12, 14, '#4a2e34')
      poly(c, [3, -50, 13, -50, 13, -32, 8, -28, 3, -32], '#b83c4a', 0.5)
      for (const [dx, dy] of [[-1.8, 0], [1.8, 0], [0, 0.6], [-0.9, 3], [0.9, 3], [0, 5.6]] as const) dot(c, 8 + dx, -44 + dy, 1.3, '#f2c23c')
      poly(c, [26, 0, 26, -20, 38, -16, 50, -7, 52, 0], '#b88a64')
    },
    // old town: a three-storey house leaning out over the lane, carved turquoise loggias, a spiral stair, washing
    (c) => {
      box(c, -34, -22, 60, 22, '#b8705a')
      for (let y = -19; y < 0; y += 3.6) flat(c, -33, y, 58, 0.7, 'rgba(90,36,40,0.3)')
      arch(c, -18, -10, 6, 6, '#4a2c34', 0.5)
      flat(c, -24, -10, 12, 10, '#4a2c34')
      box(c, 2, -15, 14, 9, '#ffd890', 0.5)
      flat(c, 8.6, -15, 0.9, 9, '#8a5a40')
      box(c, -34, -68, 60, 46, '#e8b48c')
      loggia(c, -39, -23, 70, 19, '#48b4ac', 6)
      loggia(c, -36, -47, 64, 18, '#fff0d8', 6)
      poly(c, [-43, -68, -32, -78, 24, -78, 35, -68], '#b85a48')
      for (let k = 0; k < 8; k++) rod(c, [-30 + k * 7.6, -77, -37 + k * 9.4, -69], 0.6, '#7c2e30', false)
      rod(c, [41, 0, 41, -48], 1.8, '#5a4a58')
      for (let k = 0; k < 9; k++) box(c, k % 2 ? 41 : 34, -4 - k * 5, 8, 1.8, '#7a6a78', 0.3)
      washing(c, -34, 0, -20.6, ['#fff6e4', '#f2c23c', '#b84a5a'])
      flowers(c, 4, -32, 22, ['#e84a78', '#ffb0c8'])
    },
    // the puppeteer's clock tower: crooked stories of odd stone, a steel beam holding it up, a small door for the bell-ringing angel
    (c) => {
      c.save()
      c.translate(-6, 0)
      c.rotate(0.06)
      box(c, -15, -24, 30, 24, '#c89474')
      for (const [x, y, w, h, col] of [[-13, -21, 9, 6, '#e8c49c'], [3, -20, 9, 5, '#a86a58'], [-12, -10, 7, 6, '#8aa0a0'], [5, -11, 8, 7, '#e8c49c']] as const) box(c, x, y, w, h, col, 0.3)
      c.rotate(-0.13)
      box(c, -13, -48, 27, 25, '#e0b888')
      for (const [x, y, w, h, col] of [[-11, -29, 8, 5, '#b8705a'], [6, -30, 7, 6, '#8aa0a0']] as const) box(c, x, y, w, h, col, 0.3)
      orb(c, 0.6, -38, 8.6, 8.6, '#fff6e2')
      for (let k = 0; k < 12; k++) dot(c, 0.6 + Math.cos((k * Math.PI) / 6) * 6.6, -38 + Math.sin((k * Math.PI) / 6) * 6.6, 0.6, '#4a2c34')
      rod(c, [0.6, -38, 0.6, -43.4], 1.1, '#4a2c34', false)
      rod(c, [0.6, -38, 4.6, -36], 1.1, '#4a2c34', false)
      c.rotate(0.16)
      box(c, -13, -66, 24, 19, '#b87860')
      arch(c, -1, -55, 6, 7, '#3a2438', 0.5)
      flat(c, -7, -55, 12, 8, '#3a2438')
      // the angel with its hammer and bell
      poly(c, [-4.4, -47, -2.8, -54, 0.4, -54, 2, -47], '#fff6e2', 0.3)
      orb(c, -1.2, -56, 1.8, 1.8, '#f4c8a0', 0.3)
      for (const s of [-1, 1]) poly(c, [-1.2 + s * 1.4, -53, -1.2 + s * 5, -56, -1.2 + s * 4, -50.6], '#f2c23c', 0.2)
      poly(c, [-16, -66, -2, -80, 14, -66], '#3c8a8a')
      dot(c, -2, -80.6, 1.4, '#f2c23c')
      c.restore()
      rod(c, [28, 0, 7, -52], 2.4, '#5a5468')
      for (const [x, y] of [[24, -10], [18, -25], [12, -40]] as const) dot(c, x, y, 1.1, '#d8d0dc')
      box(c, -34, -13, 12, 13, '#7a4a38', 0.5)
      poly(c, [-37, -13, -28, -20, -19, -13], '#b84a5a', 0.5)
    },
    // Mtatsminda: a stepped red funicular car on its slope beneath the big wheel
    (c) => {
      const cx = 12
      const cy = -45
      for (const s of [-1, 1]) rod(c, [cx, cy, cx + s * 17, -4], 2.2, '#f0e4d4')
      for (const r of [32, 27]) {
        c.beginPath()
        c.arc(cx, cy, r, 0, Math.PI * 2)
        c.lineWidth = 2.6
        c.strokeStyle = '#8a5a70'
        c.stroke()
        c.lineWidth = 1.5
        c.strokeStyle = '#f6e8d8'
        c.stroke()
      }
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 + 0.3
        rod(c, [cx, cy, cx + Math.cos(a) * 32, cy + Math.sin(a) * 32], 0.7, '#f6e8d8', false)
        const x = cx + Math.cos(a) * 32
        const y = cy + Math.sin(a) * 32
        const col = ['#e8584a', '#f2c23c', '#3cb0aa'][k % 3]
        arch(c, x, y + 1, 4, 3, col, 0.4)
        poly(c, [x - 3.6, y + 3, x + 3.6, y + 3, x + 2.4, y + 6.6, x - 2.4, y + 6.6], col, 0.4)
      }
      orb(c, cx, cy, 3.4, 3.4, '#f2c23c', 0.5)
      poly(c, [-54, 0, -54, -3, 54, -26, 54, 0], '#8a7a5c')
      rod(c, [-54, -4, 54, -27], 2, '#5a4a58')
      c.save()
      c.translate(-24, -10.6)
      c.rotate(-0.21)
      for (let k = 0; k < 3; k++) {
        box(c, -21 + k * 14, -19, 14, 18, '#d8443c', 0.5)
        box(c, -19 + k * 14, -16, 10, 8, '#ffe8b8', 0.3)
        flat(c, -14.4 + k * 14, -16, 0.8, 8, '#8a2228')
      }
      box(c, -23, -22, 46, 3.4, '#f6e8d0', 0.4)
      flat(c, -21, -5, 42, 1.4, '#f2c23c')
      for (const x of [-14, 14]) orb(c, x, 0, 3, 3, '#4a3a4a', 0.4)
      c.restore()
    },
    // square: the cliff church, cruciform walls, tall arcaded drum and faceted cone, over a slip of river
    (c) => {
      poly(c, [-50, 0, -44, -14, -30, -22, 30, -23, 42, -15, 48, 0], '#a88474')
      for (const [x, y, x2, y2] of [[-38, -14, -30, -5], [-12, -17, -6, -6], [12, -16, 18, -5], [32, -14, 38, -4]] as const) rod(c, [x, y, x2, y2], 0.9, '#6a4a50', false)
      box(c, -28, -44, 56, 22, '#d8a87c')
      poly(c, [-32, -43, -24, -51, 24, -51, 32, -43], '#b0604c')
      poly(c, [-11, -22, -11, -50, 0, -60, 11, -50, 11, -22], '#e8bc8c')
      poly(c, [-13.6, -49, 0, -61.6, 13.6, -49, 11, -48.4, 0, -58.4, -11, -48.4], '#b0604c', 0.4)
      box(c, -8.4, -71, 16.8, 14, '#e0b080')
      for (const x of [-5.4, -0.2, 5]) {
        arch(c, x, -67, 1.5, 2, '#4a3040', 0.2)
        flat(c, x - 1.5, -67, 3, 8, '#4a3040')
      }
      poly(c, [-10, -71, 0, -84, 10, -71], '#8a6478')
      poly(c, [-10, -71, 0, -84, -1, -71], '#c49aa4', 0)
      for (const x of [-21, 21]) {
        arch(c, x, -34, 2.6, 4, '#4a3040', 0.4)
        flat(c, x - 2.6, -34, 5.2, 6, '#4a3040')
      }
      arch(c, 0, -42, 2.6, 4, '#4a3040', 0.4)
      flat(c, -2.6, -42, 5.2, 5, '#4a3040')
      arch(c, 0, -29, 4, 4.4, '#7a4438', 0.5)
      flat(c, -4, -29, 8, 7, '#7a4438')
      flat(c, -54, -4, 108, 4, '#6aa694')
      for (const [x, y, w] of [[-46, -3, 20], [-10, -1.6, 24], [22, -3, 22]] as const) flat(c, x, y, w, 0.9, 'rgba(255,236,190,0.7)')
    },
  ],
}

// ------------------------------------------------------------------------------------------------------------ Los Angeles

/** an orange ball with dark seams */
const hoopBall = (c: Ctx, x: number, y: number, r: number, col = '#f08a34') => {
  orb(c, x, y, r, r, col, 0.4)
  const S = '#6a2c2a'
  rod(c, [x - r, y, x + r, y], r * 0.13, S, false)
  rod(c, [x, y - r, x, y + r], r * 0.13, S, false)
  for (const s of [-1, 1]) {
    c.beginPath()
    c.ellipse(x + s * r * 1.1, y, r * 0.62, r * 0.8, 0, s > 0 ? Math.PI * 0.62 : -Math.PI * 0.38, s > 0 ? Math.PI * 1.38 : Math.PI * 0.38)
    c.strokeStyle = S
    c.lineWidth = r * 0.13
    c.stroke()
  }
}

/** very tall thin beach palm: bare trunk, a shaggy skirt, a small round head */
const skyPalm = (c: Ctx, x: number, h: number, lean = 3) => {
  rod(c, [x, 0, x + lean * 0.3, -h * 0.5, x + lean, -h], 1.8, '#a07c64')
  const X = x + lean
  poly(c, [X - 3, -h + 2, X + 3, -h + 2, X + 1.8, -h + 10, X - 1.8, -h + 10], '#b8946c', 0.4)
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI * 1.1 + (k / 8) * Math.PI * 1.2
    bigLeaf(c, X, -h, 11 + (k % 2) * 3, a, Math.cos(a) < 0 ? '#6cae54' : '#458a50')
  }
}

const losangeles: CityScenes = {
  // taco cart: turquoise body with painted flowers, griddle, salsa jars, a parasol in fiesta stripes
  s: (c) => {
    wheel(c, -14, 6, '#f0508a')
    wheel(c, 14, 6, '#f0508a')
    box(c, -26, -27, 52, 18, '#2cb0ac')
    for (const [x, col] of [[-19, '#f0508a'], [-6, '#ffc83c'], [7, '#ff7a3c'], [20, '#fff4dc']] as const) {
      for (let k = 0; k < 5; k++) dot(c, x + Math.cos(k * 1.257) * 2.6, -18 + Math.sin(k * 1.257) * 2.6, 1.7, col)
      dot(c, x, -18, 1.3, '#8a3a2c')
    }
    box(c, -28, -30, 56, 3.4, '#fff0d0')
    box(c, -22, -34, 18, 4, '#5c6070')
    for (let k = 0; k < 3; k++) {
      arch(c, -18 + k * 5.4, -34, 3, 3.4, '#ffd070', 0.4)
      flat(c, -20 + k * 5.4, -36.8, 4, 1.1, '#6cbc4c')
    }
    steam(c, -13, -42)
    for (const [x, col] of [[2, '#e0342c'], [8, '#6cb43c'], [14, '#ffc83c'], [20, '#f0f0e4']] as const) box(c, x - 2, -36, 4.4, 6, col, 0.4)
    rod(c, [0, -30, 0, -62], 1.3, '#a87850')
    const P = ['#ff7a3c', '#fff4dc', '#f0508a', '#2cb0ac', '#ffc83c', '#fff4dc']
    for (let k = 0; k < 6; k++) poly(c, [-34 + k * 11.4, -60, 0, -74, -34 + (k + 1) * 11.4, -60], P[k], k ? 0 : 0.6)
    for (let k = 0; k < 9; k++) dot(c, -31 + k * 7.8, -59.6, 1.5, P[k % 6])
  },
  l: (c) => {
    ironPost(c, '#4c7c8c')
    rod(c, [-7, -29, 7, -29], 1.1, '#4c7c8c', false)
    orb(c, 0, -35, 4.2, 4.2, '#fff0b8', 0.5)
    dot(c, 0, -40.4, 1, '#4c7c8c')
    for (const x of [-7, 7]) orb(c, x, -27, 2, 2, '#fff0b8', 0.4)
  },
  t: [
    (c) => {
      skyPalm(c, -4, 68, -5)
      skyPalm(c, 5, 50, 5)
      poly(c, [-13, 0, -6, -4, 4, -4.6, 13, 0], '#f0d09c', 0.4)
    },
    // a rack of balls
    (c) => {
      for (const x of [-13, 13]) rod(c, [x, 0, x, -31], 1.5, '#5c6478')
      for (const [y, n] of [[-6, 3], [-17, 3], [-28, 2]] as const) {
        rod(c, [-13, y + 4, 13, y + 4], 1.1, '#5c6478')
        for (let k = 0; k < n; k++) hoopBall(c, -8 + k * 8 + (n === 2 ? 4 : 0), y, 3.8, (k + n) % 3 ? '#f08a34' : '#8c5cc8')
      }
    },
    // studio lamp on its tripod with barn doors
    (c) => {
      for (const x of [-10, 0, 10]) rod(c, [0, -20, x, 0], 1.3, '#4a4a58')
      rod(c, [0, -18, 0, -38], 1.6, '#8a90a0')
      c.save()
      c.translate(0, -42)
      c.rotate(-0.3)
      box(c, -8, -7, 15, 14, '#3c3c4c')
      poly(c, [7, -7, 14, -12, 14, -10, 7, -5], '#4a4a58', 0.4)
      poly(c, [7, 7, 14, 12, 14, 10, 7, 5], '#4a4a58', 0.4)
      box(c, 6, -6, 2.4, 12, '#ffecac', 0.4)
      for (let k = 0; k < 4; k++) flat(c, -5 + k * 2.6, -4, 1, 8, '#6c7084')
      c.restore()
    },
    // courtside seats
    (c) => {
      for (let k = 0; k < 3; k++) {
        const x = -17 + k * 12
        rod(c, [x, 0, x + 8, 0], 1, '#8a90a0')
        rod(c, [x + 4, 0, x + 4, -10], 1.4, '#8a90a0')
        poly(c, [x - 0.4, -12, x + 9.4, -12, x + 9, -8.6, x, -8.6], '#6c40ac')
        box(c, x + 0.4, -25, 8.2, 12, '#7c4cc4')
        flat(c, x + 2, -23, 5, 1.2, '#ffc83c')
      }
    },
    // rushes at the seep, a bubble of tar
    (c) => {
      for (const [x, h, l] of [[-9, 30, -3], [-5, 40, -1], [0, 46, 1], [4, 36, 3], [9, 28, 5], [-13, 20, -5]] as const) {
        rod(c, [x, 0, x + l, -h], 1, '#94a054')
        if (h > 28) orb(c, x + l * 0.95, -h + 2, 1.7, 5, '#8a5434', 0.4)
      }
      poly(c, [-19, 0, -13, -2.6, 12, -2.8, 20, 0], '#2a2232', 0.4)
      orb(c, 12, -3, 4, 3.6, '#3c3248', 0.4)
      dot(c, 10.8, -4.6, 1, '#b8a8d0')
    },
    // yucca candle and agave
    (c) => {
      for (let k = 0; k < 11; k++) {
        const a = -Math.PI + (k / 10) * Math.PI
        bigLeaf(c, 0, -1, 15 + Math.sin((k / 10) * Math.PI) * 5, a, k % 2 ? '#7ca47c' : '#5c8c70')
      }
      rod(c, [0, -8, 0.6, -52], 1.7, '#a4a858')
      for (let k = 0; k < 9; k++) for (const s of [-1, 1]) orb(c, 0.6 + s * (4.4 - k * 0.34), -28 - k * 3, 2.1, 1.8, '#fff2d0', 0.3)
    },
    // bottle-glass planter with succulents
    (c) => {
      poly(c, [-13, -14, 13, -14, 10, 0, -10, 0], '#b87a5c')
      for (const [x, y, col] of [[-8, -10, '#4ab0a8'], [-2, -6, '#f0c040'], [4, -11, '#e85a6c'], [8, -5, '#5c7cc8'], [-6, -3, '#fff4dc'], [1, -11, '#6cb45c'], [9, -10.4, '#fff4dc']] as const) poly(c, [x - 2, y - 1, x + 1, y - 2, x + 2.4, y + 1, x - 1, y + 2], col, 0.3)
      for (const x of [-8, 0, 8]) for (let k = 0; k < 7; k++) bigLeaf(c, x, -14, 8 + (x ? 0 : 4), -Math.PI * 0.95 + (k / 6) * Math.PI * 0.9, k % 2 ? '#8cc09c' : '#5ca08c')
    },
  ],
  z: [
    // lifeguard hut on stilts with a ramp, a rescue can and a flag
    (c) => {
      for (const x of [-20, -4, 12, 24]) rod(c, [x, 0, x, -20], 2, '#e0b89c')
      rod(c, [-20, -2, 12, -18], 1, '#e0b89c', false)
      poly(c, [-52, 0, -47, 0, -25, -20, -29, -20], '#d8a884')
      box(c, -30, -23, 62, 3.6, '#fff0dc')
      box(c, -18, -50, 38, 27, '#48b0c4')
      for (let k = 0; k < 7; k++) flat(c, -18, -46 + k * 3.8, 38, 0.6, 'rgba(10,60,100,0.3)')
      box(c, -12, -45, 26, 11, '#fff0dc', 0.4)
      box(c, -10.4, -43.4, 22.8, 7.8, '#3c5c84', 0.3)
      poly(c, [-10, -43, -4, -43, -8, -36, -10.4, -36], 'rgba(255,255,255,0.4)', 0)
      poly(c, [-26, -50, -15, -60, 19, -60, 28, -50], '#ff7a5c')
      poly(c, [-26, -50, -15, -60, -6, -60, -12, -50], '#ffa488', 0)
      rod(c, [25, -23, 25, -78], 1.2, '#fff0dc')
      poly(c, [26, -77, 45, -72, 26, -65], '#ffc83c')
      rod(c, [-28, -23, -28, -33, 30, -33], 0.9, '#fff0dc')
      poly(c, [-25, -32, -20, -32, -19, -25, -26, -25], '#f0402e', 0.4)
    },
    // playground floodlight behind a slab of painted wall, a tape deck on the bench
    (c) => {
      box(c, -48, -34, 62, 34, '#e8745c')
      poly(c, [-48, -34, -20, -34, -34, 0, -48, 0], '#ffb84c', 0)
      poly(c, [-6, -34, 14, -34, 14, -8, 0, 0, -20, 0], '#6c4cb4', 0)
      hoopBall(c, -18, -18, 11)
      for (const [x, y] of [[-40, -26], [-38, -8], [6, -24]] as const) dot(c, x, y, 2.4, '#fff4dc')
      // a floodlight, not a hoop: a painted hoop beside the real ones was taken for a target (played by hand)
      rod(c, [40, 0, 40, -72], 3, '#5c6478')
      box(c, 27, -82, 26, 11, '#3c3c50')
      for (const x of [33, 40, 47]) orb(c, x, -76.5, 3, 3, '#fff0b8', 0.4)
      box(c, -2, -9, 26, 2.4, '#a8704a')
      for (const x of [1, 20]) rod(c, [x, -7, x, 0], 1.4, '#5c6478')
      box(c, 3, -19, 17, 10, '#3c3c50')
      for (const x of [7, 16]) orb(c, x, -13.4, 2.8, 2.8, '#c8d0dc', 0.3)
      rod(c, [5, -19, 7, -22, 16, -22, 18, -19], 0.9, '#c8d0dc')
    },
    // film set: a false house front held up by struts, camera on its dolly, a blank clapper
    (c) => {
      box(c, -50, -62, 50, 62, '#f0c890')
      poly(c, [-54, -62, -25, -78, 4, -62], '#b8543c')
      for (const x of [-42, -17]) {
        box(c, x, -50, 11, 15, '#fff4dc', 0.4)
        box(c, x + 1.6, -48.4, 7.8, 11.8, '#5c90a8', 0.3)
      }
      box(c, -31, -26, 13, 26, '#3c7c74')
      dot(c, -21, -13, 1, '#ffd84a')
      rod(c, [2, -56, 18, 0], 1.6, '#c89a64')
      rod(c, [1, -28, 12, -22], 1.2, '#c89a64')
      flat(c, 6, -2, 48, 1.6, '#8a90a0')
      box(c, 24, -9, 26, 5, '#4a4a5c')
      for (const x of [28, 46]) wheel(c, x, 3.4, '#8a90a0')
      rod(c, [36, -9, 36, -26], 3, '#6c7084')
      box(c, 27, -38, 20, 12, '#3c3c4c')
      box(c, 19, -36, 8, 8, '#5c6074', 0.4)
      dot(c, 19.6, -32, 3, '#7cc0e0')
      orb(c, 32, -44, 6.4, 6.4, '#4a4a5c')
      orb(c, 45, -43, 5.4, 5.4, '#4a4a5c')
      dot(c, 32, -44, 2, '#c8d0dc')
      dot(c, 45, -43, 1.8, '#c8d0dc')
      box(c, 7, -19, 13, 9, '#2c2c3c', 0.4)
      poly(c, [6, -20, 19, -25, 20, -22, 7, -17.6], '#fff8ec', 0.4)
      for (let k = 0; k < 3; k++) poly(c, [8 + k * 4, -20.6 - k * 1.5, 10 + k * 4, -21.4 - k * 1.5, 11.4 + k * 4, -19 - k * 1.5, 9.4 + k * 4, -18.3 - k * 1.5], '#2c2c3c', 0)
    },
    // the hall's trophy: gold ball and net on a purple plinth, two plain long banners with a star
    (c) => {
      for (const s of [-1, 1]) {
        rod(c, [s * 46, 0, s * 46, -79, s * 20, -79], 1.4, '#c89a3c')
        box(c, s * 33 - 11, -77, 22, 48, s < 0 ? '#6c40b4' : '#f4b42c')
        poly(c, [s * 33 - 11, -29, s * 33 + 11, -29, s * 33, -21], s < 0 ? '#6c40b4' : '#f4b42c', 0.6)
        const col = s < 0 ? '#ffc83c' : '#5c34a0'
        const p: number[] = []
        for (let q = 0; q < 10; q++) {
          const a = -Math.PI / 2 + (q * Math.PI) / 5
          p.push(s * 33 + Math.cos(a) * (q % 2 ? 3 : 7), -56 + Math.sin(a) * (q % 2 ? 3 : 7))
        }
        poly(c, p, col, 0.3)
        flat(c, s * 33 - 9, -73, 18, 1.6, col)
        flat(c, s * 33 - 9, -38, 18, 1.6, col)
      }
      box(c, -15, -16, 30, 16, '#5c34a0')
      box(c, -17, -19, 34, 3.6, '#ffc83c')
      flat(c, -11, -11, 22, 5, '#ffc83c')
      poly(c, [-7, -19, 7, -19, 4, -25, -4, -25], '#ffd25c')
      poly(c, [-4, -25, 4, -25, 9, -42, -9, -42], '#ffc83c')
      for (let k = -2; k <= 2; k++) rod(c, [k * 1.6, -26, k * 3.6, -41], 0.6, '#b8781c', false)
      rod(c, [-10, -42, 10, -42], 2, '#ffd25c')
      hoopBall(c, 0, -52, 9.6, '#ffc83c')
      dot(c, -3.4, -56, 2, '#fff8dc')
    },
    // La Brea: a mammoth family statue at the lake's edge, tar bubbles, a low rail
    (c) => {
      poly(c, [-54, 0, -44, -5, 30, -6, 54, 0], '#2c2434')
      for (const [x, y, r] of [[-38, -4, 3], [-30, -3, 2], [22, -4, 4]] as const) {
        orb(c, x, y, r, r * 0.8, '#443850', 0.3)
        dot(c, x - r * 0.3, y - r * 0.3, r * 0.24, '#c8b8dc')
      }
      const M = '#a87450'
      for (const x of [-18, -8, 6, 14]) poly(c, [x - 4, -24, x + 4, -24, x + 3.4, -4, x - 3.4, -4], '#8c5c40')
      orb(c, -6, -34, 23, 15, M)
      orb(c, 4, -46, 11, 9, M)
      for (let k = 0; k < 9; k++) rod(c, [-25 + k * 5, -26, -26 + k * 5, -17], 1.6, '#8c5c40', false)
      orb(c, 21, -48, 12, 12, M)
      crown(c, [[19, -61, 4], [24, -62, 4], [28, -58, 3]], '#7c4c34')
      orb(c, 13, -47, 4.4, 7, '#8c5c40')
      rod(c, [29, -45, 35, -34, 33, -22, 39, -17], 5, M)
      for (const d of [0, 5]) rod(c, Array.from({ length: 18 }, (_, i) => {
        const a = Math.PI * (0.92 - ((i >> 1) / 8) * 1.06)
        return i % 2 ? -41 + Math.sin(a) * 11 : 36.5 + d + Math.cos(a) * 12
      }), 2.6, '#fff0d0')
      dot(c, 26, -51, 1.5, '#241c2c')
      for (let x = -52; x <= -34; x += 9) rod(c, [x, 0, x, -13], 1.3, '#c8a47c')
      rod(c, [-53, -12, -33, -12], 1.2, '#c8a47c')
    },
    // Griffith: the big telescope on its mount before a slit dome, a star chart board
    (c) => {
      box(c, -46, -32, 64, 32, '#fff0dc')
      for (let k = 0; k < 5; k++) box(c, -41 + k * 12, -25, 6, 16, k % 2 ? '#ffdf98' : '#7c7090', 0.4)
      box(c, -49, -36, 70, 4.4, '#ffe6bc')
      arch(c, -14, -36, 30, 32, '#7c90a0')
      c.beginPath()
      c.ellipse(-23, -36, 12, 27, 0, Math.PI, Math.PI * 2)
      c.fillStyle = 'rgba(255,240,214,0.44)'
      c.fill()
      poly(c, [-6, -37, -2, -65, 4, -62, 5, -37], '#2c2c50', 0.5)
      for (const [x, y] of [[0, -56], [1.6, -46], [-2, -42]] as const) dot(c, x, y, 0.8, '#fff4c0')
      box(c, 27, -14, 16, 14, '#6c5c74')
      rod(c, [35, -14, 35, -28], 3, '#c89a4c')
      c.save()
      c.translate(35, -30)
      c.rotate(-0.72)
      box(c, -14, -3.4, 32, 6.8, '#d8a850')
      box(c, 17, -4.6, 7, 9.2, '#f4cc78')
      box(c, -20, -2, 6, 4, '#6c5c74', 0.4)
      flat(c, -6, -3.4, 1.4, 6.8, '#8a5c28')
      flat(c, 6, -3.4, 1.4, 6.8, '#8a5c28')
      c.restore()
      orb(c, 35, -29, 3, 3, '#8a5c28', 0.4)
    },
    // Watts: three lace spires of bent steel, rings and mosaic chips
    (c) => {
      const spire = (x: number, h: number, w: number) => {
        for (const s of [-1, -0.36, 0.36, 1]) rod(c, [x + s * w, -8, x + s * w * 0.5, -h * 0.6, x, -h], 1, '#a86c54')
        for (let k = 0; k < Math.floor(h / 6.4); k++) {
          const u = (k * 6.4) / h
          const q = w * (u < 0.6 ? 1 - u * 0.83 : (1 - u) * 1.25)
          rod(c, [x - q, -9 - k * 6.2, x + q, -9 - k * 6.2], 1, k % 2 ? '#c88464' : '#a86c54', false)
          dot(c, x - q, -9 - k * 6.2, 1.1, ['#4ab8b0', '#ffc83c', '#e8586c', '#fff4dc'][k % 4])
          dot(c, x + q, -9 - k * 6.2, 1.1, ['#5c80d0', '#fff4dc', '#6cbc5c', '#ffc83c'][k % 4])
        }
        dot(c, x, -h - 1, 1.6, '#ffe07c')
      }
      spire(-26, 58, 9)
      spire(4, 80, 11)
      spire(32, 48, 8)
      box(c, -48, -12, 96, 12, '#b8785c')
      for (let k = 0; k < 24; k++) poly(c, [-46 + k * 3.9, -9 + ((k * 5) % 6), -43.4 + k * 3.9, -10 + ((k * 5) % 6), -42.8 + k * 3.9, -6.6 + ((k * 5) % 6), -45.6 + k * 3.9, -6.4 + ((k * 5) % 6)], ['#4ab8b0', '#ffc83c', '#e8586c', '#fff4dc', '#5c80d0', '#6cbc5c'][k % 6], 0.2)
      for (let k = 0; k < 6; k++) arch(c, -40 + k * 16, -12, 5, 5, k % 2 ? '#e8586c' : '#4ab8b0', 0.4)
    },
  ],
}

// --------------------------------------------------------------------------------------------------------------- Montreal

const montreal: CityScenes = {
  // bagel stand: brick wood oven with a red mouth, a long peel, hoops of bagels on pegs
  s: (c) => {
    poly(c, [-28, 0, -28, -30, -22, -40, -8, -40, -2, -30, -2, 0], '#b8584c')
    for (let y = 0; y < 7; y++) for (let k = 0; k < 4; k++) flat(c, -27 + k * 6.6 + (y % 2) * 2.4, -4 - y * 4.4, 4.8, 0.6, '#e8a48c')
    arch(c, -15, -12, 8, 10, '#3a1c24')
    arch(c, -15, -12, 5.6, 6, '#ff8a2c', 0)
    arch(c, -15, -12, 3, 3.4, '#ffe07c', 0)
    box(c, -19, -56, 8, 16, '#94484a')
    snowCap(c, -20, -56, 10, 2.4)
    snowCap(c, -28, -39, 26, 3.4)
    steam(c, -15, -62)
    box(c, 0, -20, 29, 20, '#7c4c38')
    box(c, -2, -23, 33, 3.4, '#e8b87c')
    for (const x of [2, 28]) rod(c, [x, -23, x, -48], 1.4, '#a8744c')
    for (const y of [-46, -37]) {
      rod(c, [2, y, 28, y], 1.1, '#c89664')
      for (let k = 0; k < 4; k++) {
        c.beginPath()
        c.arc(6 + k * 6, y + 4, 2.4, 0, Math.PI * 2)
        for (const [w, col] of [[2.8, '#6a341a'], [1.8, '#e09a48']] as const) {
          c.lineWidth = w
          c.strokeStyle = col
          c.stroke()
        }
        dot(c, 5 + k * 6, y + 2, 0.4, '#fff4d8')
        dot(c, 7.6 + k * 6, y + 2.6, 0.4, '#fff4d8')
      }
    }
    awning(c, -2, -57, 34, 6, '#3c70a8', '#fff8ec', 6)
    snowCap(c, 0, -57, 30, 2.6)
    for (let k = 0; k < 4; k++) orb(c, 4 + k * 6.6, -25, 3, 1.9, '#e09a48', 0.4)
  },
  l: (c) => {
    ironPost(c, '#34485c')
    for (const s of [-1, 1]) {
      rod(c, [0, -27, s * 6, -29, s * 7, -32], 0.9, '#34485c', false)
      orb(c, s * 7, -34, 2.6, 2.6, '#fff0b8', 0.4)
    }
    orb(c, 0, -35, 3.4, 3.4, '#fff0b8', 0.5)
    snowCap(c, -3, -38, 6, 1.8)
  },
  t: [
    (c) => fir(c, 0, 52, true),
    // sticks leaning in a barrel, a puck
    (c) => {
      for (const [x, l, col] of [[-5, -9, '#e0a868'], [0, -2, '#c88848'], [4, 8, '#e0a868']] as const) {
        rod(c, [x, -8, x + l, -44], 1.7, col)
        rod(c, [x + l, -44, x + l + (l < 0 ? -8 : 8), -47], 2.6, col)
        rod(c, [x + l * 0.76, -36, x + l * 0.92, -42], 1.9, '#f4f4f4', false)
      }
      poly(c, [-9, -16, 9, -16, 8, 0, -8, 0], '#8c5c40')
      flat(c, -8.8, -13, 17.6, 1.4, '#c8d0dc')
      flat(c, -8.4, -5, 16.8, 1.4, '#c8d0dc')
      snowCap(c, -10, -16, 20, 2.6)
      box(c, 12, -3, 8, 3, '#2c2c3c', 0.4)
    },
    // metro planter: rubber plant in a glazed orange cube
    (c) => {
      box(c, -8, -13, 16, 13, '#f0883c')
      dot(c, 0, -6.4, 3.6, '#fff0d0')
      dot(c, 0, -6.4, 2, '#3aa8a0')
      rod(c, [0, -13, -1, -34], 1.6, '#7c5c44')
      for (const [y, a, l] of [[-18, -0.5, 13], [-20, -2.7, 13], [-25, -0.8, 14], [-28, -2.4, 14], [-33, -1.1, 14], [-34, -2, 13], [-34, -1.57, 15]] as const) bigLeaf(c, -0.6, y, l, a, l > 13 ? '#4a9a5c' : '#3a8450')
    },
    // concrete box of winter grass
    (c) => {
      box(c, -14, -10, 28, 10, '#b8b4b4')
      for (let k = 0; k < 13; k++) {
        const x = -11 + k * 1.8
        const h = 18 + ((k * 7) % 5) * 3
        rod(c, [x, -10, x + (k - 6) * 0.9, -10 - h], 0.9, k % 2 ? '#e0b870' : '#c89c58', false)
        if (k % 2) orb(c, x + (k - 6) * 0.9, -11 - h, 1.2, 3, '#f0d4a0', 0.3)
      }
      snowCap(c, -15, -10, 30, 3)
    },
    // sugar maple with a tap and a tin pail
    (c) => {
      poly(c, [-6, 0, -4, -30, -3, -46, 3, -46, 4, -30, 6, 0], '#8c7470')
      for (const [x, y] of [[-18, -62], [-9, -70], [2, -72], [12, -66], [19, -56]] as const) rod(c, [x * 0.1, -40, x * 0.6, -52, x, y], 1.7, '#8c7470')
      for (const [x, y] of [[-14, -57], [10, -62], [0, -64]] as const) rod(c, [x, y, x + 5, y - 5], 0.9, '#8c7470', false)
      for (const [x, y] of [[-12, -60], [-4, -66], [7, -65], [14, -58], [-17, -56]] as const) leafMark(c, x, y, 0.42, x % 2 ? '#e0603c' : '#f0a03c')
      rod(c, [3, -22, 8, -21], 1.3, '#c8d0dc')
      poly(c, [4.6, -19, 13.4, -19, 12.4, -9, 5.6, -9], '#b4c4d0')
      arch(c, 9, -19, 5, 2.4, '#dce4ec', 0.4)
      snowCap(c, -9, 0, 18, 3)
    },
    // drum and foam horn on a stand, no crest
    (c) => {
      box(c, -11, -24, 22, 18, '#c83c48')
      flat(c, -11, -24, 22, 3, '#fff4e4')
      flat(c, -11, -9, 22, 3, '#fff4e4')
      for (let k = 0; k < 4; k++) rod(c, [-10 + k * 5.4, -21, -7.4 + k * 5.4, -9, -4.6 + k * 5.4, -21], 0.7, '#ffc83c', false)
      for (const s of [-1, 1]) rod(c, [s * 7, -6, s * 9, 0], 1.6, '#6c7484')
      rod(c, [-12, -26, 7, -34], 1.4, '#e0b478')
      rod(c, [12, -26, -7, -34], 1.4, '#e0b478')
      orb(c, 8, -34, 2.4, 2, '#fff4e4', 0.4)
      orb(c, -8, -34, 2.4, 2, '#fff4e4', 0.4)
    },
    (c) => birch(c),
  ],
  z: [
    // Old Port clock tower, pale stone, snow on its ledges
    (c) => {
      box(c, -34, -13, 68, 13, '#b8b0b4')
      snowCap(c, -35, -13, 70, 3)
      box(c, -14, -66, 28, 54, '#f0e4d4')
      for (const y of [-54, -30]) box(c, -16, y, 32, 3, '#fff6e6', 0.5)
      for (const x of [-7, 3]) box(c, x, -26, 4.4, 12, '#5c7898', 0.4)
      orb(c, 0, -42, 9, 9, '#c8a04c')
      dot(c, 0, -42, 7.4, '#fffaf0')
      for (let k = 0; k < 12; k++) dot(c, Math.sin((k * Math.PI) / 6) * 6, -42 - Math.cos((k * Math.PI) / 6) * 6, 0.6, '#4a3c50')
      rod(c, [0, -42, 0, -47], 1, '#4a3c50', false)
      rod(c, [0, -42, 4, -40], 1, '#4a3c50', false)
      box(c, -10, -73, 20, 8, '#f0e4d4')
      for (let k = 0; k < 3; k++) box(c, -7.4 + k * 5.4, -71.6, 3.4, 5.6, '#5c7898', 0.3)
      arch(c, 0, -73, 9, 6, '#6c98a0')
      rod(c, [0, -79, 0, -83], 1, '#c8a04c')
      snowCap(c, -11, -73, 22, 2)
      snowCap(c, -16, -30, 32, 2)
      for (const x of [-28, 26]) {
        box(c, x - 2.6, -21, 5.2, 9, '#34485c')
        rod(c, [x - 4, -21, x + 4, -21], 1.6, '#34485c')
        snowCap(c, x - 4, -22, 8, 2)
      }
    },
    // outdoor goal, red frame and white mesh, shovel in a heap of snow
    (c) => {
      poly(c, [-40, 0, -34, -30, -30, -34, 14, -34, 20, 0], 'rgba(226,240,250,0.5)', 0)
      for (let k = 0; k < 11; k++) rod(c, [-36 + k * 5, -1, -30 + k * 4.2, -33], 0.5, '#ffffff', false)
      for (let k = 0; k < 6; k++) rod(c, [-39 + k * 1.2, -4 - k * 5.4, 19 - k, -4 - k * 5.4], 0.5, '#ffffff', false)
      rod(c, [-40, -1, -40, -39, 20, -39, 20, -1], 3, '#e0403c')
      rod(c, [-40, -39, -32, -32], 1.4, '#e0403c')
      rod(c, [20, -39, 13, -32], 1.4, '#e0403c')
      snowCap(c, -41, -40, 62, 3)
      poly(c, [24, 0, 30, -9, 40, -12, 49, -7, 54, 0], '#f0f8ff', 0.5)
      rod(c, [40, -8, 34, -48], 1.8, '#c88c54')
      rod(c, [30, -48, 38, -49], 1.8, '#c88c54')
      poly(c, [35, -11, 45, -9, 46, -1, 34, -3], '#3c70a8')
      box(c, -14, -3.4, 9, 3.4, '#2c2c3c', 0.4)
      rod(c, [-6, -1, 10, -26], 1.6, '#e0a868')
      rod(c, [-6, -1, -13, -1], 2.6, '#e0a868')
    },
    // metro: green iron entrance with bud lamps, a train front, a line map of plain dots
    (c) => {
      box(c, -50, -36, 42, 36, '#3c80b8')
      box(c, -45, -31, 32, 15, '#24304c', 0.5)
      poly(c, [-44, -30, -34, -30, -42, -17, -45, -17], 'rgba(255,255,255,0.34)', 0)
      flat(c, -50, -13, 42, 3, '#fff4e4')
      for (const x of [-43, -15]) dot(c, x, -7, 2.6, '#fff0a8')
      box(c, -52, -3, 48, 3, '#6c7484', 0.4)
      for (const s of [-1, 1]) {
        rod(c, [24 + s * 22, 0, 24 + s * 22, -40, 24 + s * 25, -52, 24 + s * 20, -60, 24 + s * 13, -58], 2.4, '#4c9a78')
        orb(c, 24 + s * 13, -56, 3.4, 4.6, '#ffb43c', 0.5)
      }
      box(c, 4, -51, 40, 9, '#ffe49c')
      rod(c, [3, -40, 24, -45, 45, -40], 1.6, '#4c9a78')
      for (let k = 0; k < 4; k++) dot(c, 11 + k * 8.6, -46.4, 1.6, ['#3c9a50', '#f08a34', '#f0c83c', '#3c70b8'][k])
      for (let k = 0; k < 6; k++) box(c, 8, -4 - k * 5, 32 - k * 0, 1.8, k % 2 ? '#a8b0b8' : '#c8ccd0', 0.3)
      rod(c, [6, -18, 20, -34], 1.2, '#4c9a78')
      rod(c, [42, -18, 28, -34], 1.2, '#4c9a78')
    },
    // stacked concrete cubes with roof gardens
    (c) => {
      const cube = (x: number, y: number, w: number, lit: boolean) => {
        box(c, x, y - 18, w, 18, '#ccc4bc')
        box(c, x + 4, y - 14, w * 0.44, 9, lit ? '#ffdf98' : '#6c8ca4', 0.4)
        flat(c, x + 4 + w * 0.21, y - 14, 0.8, 9, '#f8f0e4')
        for (let k = 0; k < 4; k++) rod(c, [x + w * 0.62 + k * 2, y - 5, x + w * 0.62 + k * 2, y], 0.6, '#8c8c98', false)
        snowCap(c, x - 1, y - 18, w + 2, 3)
      }
      cube(-48, 0, 30, true)
      cube(-14, 0, 28, false)
      cube(18, 0, 30, true)
      cube(-34, -19, 28, false)
      cube(4, -19, 28, true)
      cube(-18, -38, 30, false)
      fir(c, -40, 14, false)
      crown(c, [[24, -40, 4], [30, -40, 4]], '#5c8c70')
      crown(c, [[36, -20, 3.4]], '#c8583c')
      cube(-6, -57, 24, true)
    },
    // sugar shack: log walls, steam from the roof vent, pails in a row
    (c) => {
      box(c, -34, -34, 62, 34, '#a8704c')
      for (let k = 0; k < 6; k++) {
        flat(c, -34, -29 + k * 5.6, 62, 1, '#6a3c2c')
        for (const x of [-35, 28]) orb(c, x, -31.6 + k * 5.6, 2.2, 2.4, '#d8a474', 0.4)
      }
      box(c, -26, -24, 14, 12, '#ffdf98')
      flat(c, -19.4, -24, 1, 12, '#6a3c2c')
      flat(c, -26, -18.4, 14, 1, '#6a3c2c')
      box(c, 2, -25, 14, 25, '#6a3c2c')
      dot(c, 13, -12, 1, '#ffc83c')
      poly(c, [-42, -32, -4, -59, 36, -32, 36, -29, -42, -29], '#7c4c40')
      poly(c, [-42, -33, -4, -62, 36, -33, 32, -31, 20, -34, 4, -38, -12, -38, -30, -31], '#f8fcff', 0.5)
      box(c, -12, -65, 16, 11, '#a8704c')
      poly(c, [-15, -64, -4, -71, 7, -64], '#f8fcff', 0.5)
      steam(c, -4, -76)
      for (let k = 0; k < 3; k++) {
        poly(c, [34 + k * 7, -9, 40 + k * 7, -9, 39 + k * 7, 0, 35 + k * 7, 0], '#b4c4d0', 0.5)
        flat(c, 34.6 + k * 7, -9, 5, 1.6, '#e8a03c')
      }
      leafMark(c, 0, -28.6, 0.5, '#e0503c')
      for (let k = 0; k < 4; k++) orb(c, -46 + k * 0, -3 - k * 5, 3, 2.6, '#d8a474', 0.4)
    },
    // the ice resurfacer, round-nosed and polished, wet ice behind it
    (c) => {
      flat(c, -54, -2, 108, 2, '#e4f6ff')
      box(c, -38, -36, 48, 25, '#3c70b8')
      poly(c, [-38, -36, -8, -36, -26, -11, -38, -11], '#5c94d4', 0)
      flat(c, -38, -17, 48, 3, '#ffc83c')
      box(c, 10, -30, 28, 19, '#e8483c')
      poly(c, [10, -30, 24, -30, 10, -14], '#ff8068', 0)
      rod(c, [14, -30, 18, -44, 28, -44], 1.6, '#4a5068')
      box(c, 18, -36, 11, 4, '#4a5068', 0.4)
      orb(c, 33, -34, 4, 1.8, '#4a5068', 0.4)
      rod(c, [33, -33, 30, -30], 1.2, '#4a5068')
      dot(c, 37, -22, 2.6, '#fff0a8')
      for (const x of [-26, 26]) wheel(c, x, 8, '#8c94a8')
      box(c, -53, -14, 14, 12, '#6c7484')
      flat(c, -54, -3, 16, 3, '#9cdcf4')
      poly(c, [-38, -36, -34, -42, -24, -45, -10, -43, 6, -40, 10, -36], '#f8fcff', 0.5)
      snowTop(c, -30, -43, 24)
    },
    // the lace dome in small, a glowing room inside it
    (c) => {
      box(c, -40, -6, 80, 6, '#a8bccc')
      c.save()
      c.beginPath()
      c.rect(-44, -84, 88, 78)
      c.clip()
      orb(c, 0, -34, 36, 36, '#94c8e4', 0.6)
      box(c, -14, -30, 28, 26, '#5c84ac', 0.3)
      for (const y of [-26, -16]) flat(c, -12, y, 24, 5, '#ffe8a8')
      for (let j = -5; j <= 5; j++) {
        const y0 = (j / 6) * 36
        const y1 = ((j + 1) / 6) * 36
        const w0 = Math.sqrt(Math.max(0, 1296 - y0 * y0))
        const w1 = Math.sqrt(Math.max(0, 1296 - y1 * y1))
        for (let k = -4; k <= 4; k++) for (const d of [-0.5, 0.5]) {
          const a = Math.sin(((k + (j & 1 ? 0.5 : 0)) / 9) * Math.PI)
          const b = Math.sin(((k + (j & 1 ? 0.5 : 0) + d) / 9) * Math.PI)
          rod(c, [a * w0, -34 + y0, b * w1, -34 + y1], 0.8, k < 0 ? '#ffffff' : '#c8e4f4', false)
        }
      }
      c.restore()
      snowCap(c, -42, -6, 84, 3)
    },
  ],
}

// -------------------------------------------------------------------------------------------------------------- Chongqing

/** bunch of red chillies tied on a cord */
const chilliCord = (c: Ctx, x: number, y: number, n: number) => {
  rod(c, [x, y, x, y + n * 3.4], 0.8, '#c89a54', false)
  for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
    const Y = y + 2 + k * 3.4
    poly(c, [x, Y, x + s * 3, Y + 1, x + s * 3.6, Y + 5.4, x + s * 1.4, Y + 3], (k + (s > 0 ? 1 : 0)) % 2 ? '#e8301c' : '#ff5a34', 0.3)
  }
}

const chongqing: CityScenes = {
  // noodle counter: steaming stock pot, stacked bowls, a row of spice bowls, plastic stools
  s: (c) => {
    box(c, -28, -22, 56, 22, '#9c4430')
    for (let k = 0; k < 6; k++) box(c, -26 + k * 9, -19, 7, 15, '#b85c3c', 0.3)
    box(c, -30, -25.6, 60, 4, '#f0c078')
    box(c, -25, -41, 18, 15.6, '#b4bcc4')
    flat(c, -26, -42, 20, 2, '#e4eaec')
    rod(c, [-12, -42, -5, -54], 1.2, '#c89a64')
    steam(c, -17, -52)
    for (let k = 0; k < 4; k++) poly(c, [-3 + k * 0.3, -29 - k * 3, 9 - k * 0.3, -29 - k * 3, 7 - k * 0.3, -26 - k * 3, -1 + k * 0.3, -26 - k * 3], k % 2 ? '#fffaf0' : '#dce4f0', 0.4)
    for (const [x, col] of [[14, '#e8301c'], [20, '#f0b43c'], [26, '#6cac3c']] as const) {
      arch(c, x, -27.4, 2.6, 2.4, col, 0.3)
      poly(c, [x - 2.8, -28, x + 2.8, -28, x + 1.8, -25.6, x - 1.8, -25.6], '#fffaf0', 0.3)
    }
    for (const x of [-27, 27]) rod(c, [x, -25, x, -60], 1.6, '#7c3428')
    awning(c, -33, -66, 66, 8, '#e0382c', '#ffd070', 8)
    for (const x of [-20, 20]) paperLamp(c, x, -50, '#ff5a34')
    chilliCord(c, 0, -58, 4)
    for (const x of [-38, 36]) box(c, x - 4, -9, 8, 9, '#3c90c0', 0.5)
  },
  l: (c) => {
    ironPost(c, '#7c3428')
    rod(c, [-6, -45, 6, -45], 1.6, '#7c3428')
    orb(c, 0, -35, 5, 5.6, '#ff6a34', 0.6)
    for (const x of [-2.4, 0, 2.4]) rod(c, [x, -40, x * 1.3, -35, x, -30], 0.4, '#ffd070', false)
    flat(c, -2.4, -41.6, 4.8, 1.6, '#ffd070')
    flat(c, -2.4, -30, 4.8, 1.6, '#ffd070')
    rod(c, [0, -28.4, 0, -24], 0.8, '#ffc83c', false)
  },
  t: [
    // potted red maple bonsai on a carved stand
    (c) => {
      for (const x of [-9, 9]) rod(c, [x, 0, x * 0.8, -12], 1.7, '#7c3428')
      box(c, -12, -14, 24, 3, '#94442f')
      poly(c, [-9, -22, 9, -22, 7, -14, -7, -14], '#3c8078')
      rod(c, [0, -22, -5, -30, 3, -37, 0, -44], 2.4, '#7c5c4c')
      rod(c, [-3, -32, -12, -37], 1.6, '#7c5c4c')
      crown(c, [[-13, -39, 5], [-7, -42, 5], [3, -48, 6.4], [10, -43, 5], [-2, -53, 4.6]], '#e8603c')
    },
    // pier post with a life ring
    (c) => {
      rod(c, [0, 0, 0, -44], 3.4, '#8c6c54')
      for (const y of [-40, -36]) flat(c, -2.6, y, 5.2, 1.6, '#f0e0c0')
      c.beginPath()
      c.arc(0, -24, 8, 0, Math.PI * 2)
      for (const [w, col] of [[6.2, '#5c1c24'], [4.8, '#f0503c']] as const) {
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      }
      for (let k = 0; k < 4; k++) {
        const a = k * 1.571 + 0.785
        c.beginPath()
        c.arc(0, -24, 8, a - 0.24, a + 0.24)
        c.lineWidth = 4.8
        c.strokeStyle = '#fff8ec'
        c.stroke()
      }
      orb(c, 0, -46, 3, 2, '#d8a45c', 0.4)
    },
    // laundry on a bamboo pole
    (c) => {
      for (const x of [-19, 19]) rod(c, [x, 0, x, -44], 1.6, '#c8a45c')
      rod(c, [-24, -42, 24, -44], 1.4, '#e0c070')
      for (const [x, w, h, col] of [[-16, 11, 17, '#5ca0c8'], [-3, 9, 13, '#fff4e0'], [8, 10, 19, '#f07858']] as const) {
        poly(c, [x, -42.6, x + w, -43, x + w - 1, -43 + h, x + w * 0.5, -41.6 + h, x + 0.8, -43 + h], col, 0.5)
        flat(c, x + 1.6, -41, 1, h - 3, 'rgba(255,255,255,0.4)')
      }
    },
    // banana plant by the yard wall
    (c) => {
      rod(c, [0, 0, 0, -20], 4, '#8cac50')
      for (const [a, l] of [[-2.9, 21], [-2.4, 28], [-1.9, 32], [-1.45, 33], [-1, 30], [-0.4, 23]] as const) bigLeaf(c, 0, -18, l, a, l > 28 ? '#6cb85a' : '#4c9850')
      for (let k = 0; k < 4; k++) orb(c, 5 + (k % 2) * 2, -14 + k * 2.4, 1.3, 2.8, '#ffd84a', 0.3)
    },
    (c) => {
      for (const x of [-12, 12]) rod(c, [x, 0, x, -46], 1.7, '#8c4a34')
      rod(c, [-15, -46, 15, -46], 1.9, '#8c4a34')
      for (const [x, n] of [[-7, 8], [0, 9], [7, 7]] as const) chilliCord(c, x, -45, n)
      orb(c, 0, -4, 8, 4.6, '#a8603c')
      dot(c, 0, -7.4, 5, '#d8301c')
    },
    // old fig on the stair wall, hanging roots
    (c) => {
      box(c, -16, -12, 32, 12, '#6c8078')
      rod(c, [-9, -4, -5, -18, -2, -34], 3, '#947c6c')
      rod(c, [7, -5, 4, -18, 1, -32], 2.6, '#947c6c')
      for (const x of [-13, -9, 9, 14]) rod(c, [x, -42, x * 0.9, -15], 0.8, '#a88c74', false)
      crown(c, [[-14, -44, 8], [14, -44, 8], [-5, -52, 9], [7, -53, 9], [0, -43, 9]], '#5c9c54')
    },
    (c) => {
      for (const [x, h, l] of [[-10, 56, -4], [-3, 70, -1], [4, 64, 3], [10, 48, 6]] as const) {
        rod(c, [x, 0, x + l * 0.5, -h * 0.5, x + l, -h], 2, '#8cb850')
        for (let k = 1; k < 6; k++) flat(c, x + (l * k) / 6 - 1.4, (-h * k) / 6, 2.8, 0.8, '#4c7c34')
        for (let k = 0; k < 4; k++) for (const s of [-1, 1]) bigLeaf(c, x + l * (0.6 + k * 0.12), -h * (0.6 + k * 0.12), 9, -Math.PI / 2 + s * (1.1 + k * 0.1), k % 2 ? '#7cc05a' : '#549c4c')
      }
    },
  ],
  z: [
    // Hongya: two tiers of the hanging house, upturned eaves, lit lattice, lanterns
    (c) => {
      for (const x of [-34, -18, 0, 18, 34]) rod(c, [x, 0, x, -16], 2.4, '#7c3428')
      for (const [y, w] of [[-14, 42], [-44, 33]] as const) {
        box(c, -w, y - 20, w * 2, 20, '#a8482f')
        const n = Math.round(w / 6)
        for (let k = 0; k < n; k++) {
          const x = -w + 3 + (k * (w * 2 - 4)) / n
          const q = (w * 2 - 4) / n - 3
          box(c, x, y - 17, q, 12, '#ffd884', 0.4)
          rod(c, [x + q / 2, y - 17, x + q / 2, y - 5], 0.6, '#94442f', false)
          rod(c, [x, y - 11, x + q, y - 11], 0.6, '#94442f', false)
        }
        rod(c, [-w - 3, y - 3.4, w + 3, y - 3.4], 1.2, '#e8a45c')
        poly(c, [-w - 12, y - 26, -w - 4, y - 20.4, w + 4, y - 20.4, w + 12, y - 26, w - 2, y - 28, w - 7, y - 32, -w + 7, y - 32, -w + 2, y - 28], '#5c5c6c')
        rod(c, [-w + 7, y - 32, w - 7, y - 32], 1.6, '#c8b49c')
        for (const x of [-w - 5, -w * 0.36, w * 0.36, w + 5]) paperLamp(c, x, y - 12, '#ff5a34')
      }
    },
    // river cable car hanging at its landing pylon
    (c) => {
      rod(c, [-56, -72, 56, -66], 1.2, '#5c6470')
      rod(c, [-56, -68, 56, -62], 0.8, '#5c6470')
      for (const x of [-44, -30]) rod(c, [x, 0, -37, -74], 2.4, '#9ca4a4')
      for (let k = 0; k < 5; k++) rod(c, [-43 + k * 1.2, -8 - k * 13, -31 - k * 1.2, -16 - k * 13], 1, '#9ca4a4', false)
      box(c, -46, -78, 18, 5, '#c8ccc4')
      rod(c, [16, -68, 16, -52], 2, '#5c6470')
      box(c, 6, -71, 20, 4, '#5c6470')
      poly(c, [-12, -52, 44, -52, 48, -44, 48, -22, 44, -16, -12, -16, -16, -22, -16, -44], '#f0503c')
      poly(c, [-14, -46, 46, -46, 46, -30, -14, -30], '#fff4dc', 0)
      for (let k = 0; k < 4; k++) box(c, -11 + k * 14.4, -45, 12, 13, '#5c90a0', 0.4)
      for (let k = 0; k < 4; k++) poly(c, [-10 + k * 14.4, -44, -5 + k * 14.4, -44, -10 + k * 14.4, -36], 'rgba(255,255,255,0.44)', 0)
      flat(c, -15, -24, 62, 2, '#ffd070')
      box(c, -54, -9, 60, 9, '#b0a894')
      rod(c, [-54, -20, 4, -20], 1.2, '#f0c83c')
      for (const x of [-52, -34, -16, 2]) rod(c, [x, -20, x, -9], 1.2, '#f0c83c')
    },
    // the train leaving the block's opening on its single beam
    (c) => {
      box(c, -54, -76, 50, 76, '#c4bcac')
      for (let y = 0; y < 2; y++) for (let k = 0; k < 4; k++) {
        box(c, -50 + k * 11.6, -72 + y * 12, 8, 7.4, (k + y) % 3 ? '#6c8490' : '#ffdf90', 0.4)
        if ((k + y) % 2) box(c, -51 + k * 11.6, -65 + y * 12, 10, 3, '#a89c8c', 0.3)
      }
      for (let k = 0; k < 4; k++) box(c, -50 + k * 11.6, -13, 8, 8, k % 2 ? '#ffdf90' : '#6c8490', 0.4)
      box(c, -54, -47, 50, 28, '#3c3c48', 0.5)
      flat(c, -54, -21, 108, 5, '#e4d8c0')
      flat(c, -54, -16.4, 108, 2, '#a09484')
      box(c, 34, -15, 9, 15, '#c4bcac')
      poly(c, [-50, -44, 34, -44, 46, -36, 48, -22, -50, -22], '#fff8ea')
      flat(c, -50, -28, 98, 3, '#e8483c')
      for (let k = 0; k < 5; k++) box(c, -46 + k * 15, -40, 12, 9, '#4c7084', 0.4)
      poly(c, [31, -41, 35, -41, 43, -35, 44, -31, 31, -31], '#4c7084', 0.4)
      dot(c, 45, -26, 2, '#fff0a8')
      for (const x of [-16, 14]) flat(c, x, -43, 0.8, 20, '#c8bca8')
    },
    // concrete table-tennis table, two bats, a ball in the air
    (c) => {
      for (const x of [-30, 22]) box(c, x, -16, 9, 16, '#a8a498')
      poly(c, [-46, -21, 46, -21, 50, -16, -50, -16], '#2c9474')
      flat(c, -46, -21, 92, 1.4, '#e8fff0')
      flat(c, -49, -17.4, 98, 1.4, '#e8fff0')
      for (let k = 0; k < 3; k++) box(c, -1.6, -25 - k * 2.8, 3.2, 2.8, k % 2 ? '#d87858' : '#b85c48', 0.3)
      const bat = (x: number, y: number, a: number, col: string) => {
        c.save()
        c.translate(x, y)
        c.rotate(a)
        rod(c, [0, 5, 0, 12], 2.6, '#e0b070')
        orb(c, 0, 0, 6.4, 6.8, col)
        c.restore()
      }
      bat(-34, -30, -0.5, '#e8382c')
      bat(35, -27, 0.9, '#2c2c40')
      orb(c, 14, -46, 2.6, 2.6, '#fff4dc', 0.4)
      for (let k = 1; k < 5; k++) dot(c, 14 - k * 6, -46 + k * k * 0.9, 1.1 - k * 0.16, 'rgba(255,248,226,0.7)')
      box(c, -54, -10, 14, 2.4, '#a8603c')
      rod(c, [-52, -8, -52, 0], 1.4, '#7c4030')
      rod(c, [-42, -8, -42, 0], 1.4, '#7c4030')
    },
    // hotpot kitchen: divided copper pot on a tiled stove, plates of toppings, shelf of jars
    (c) => {
      box(c, -48, -20, 96, 20, '#e8dcc4')
      for (let y = 0; y < 2; y++) for (let k = 0; k < 11; k++) if ((k + y) % 2) box(c, -47 + k * 8.6, -18 + y * 8.6, 8, 8, '#3c8c80', 0.2)
      box(c, -50, -24, 100, 4.4, '#8c4a34')
      for (const x of [-6, 0, 6]) poly(c, [x - 3, -24, x, -32, x + 3, -24], '#ffa034', 0.3)
      poly(c, [-22, -40, 22, -40, 15, -28, -15, -28], '#d8844c')
      orb(c, 0, -41, 22, 5.4, '#f0ac6c')
      c.beginPath()
      c.ellipse(0, -41, 19, 4, 0, 0, Math.PI * 2)
      c.fillStyle = '#d8301c'
      c.fill()
      c.beginPath()
      c.moveTo(0, -45)
      c.bezierCurveTo(8, -43, -8, -39, 0, -37)
      c.ellipse(0, -41, 19, 4, 0, Math.PI * 0.5, -Math.PI * 0.5, true)
      c.fillStyle = '#fff0d0'
      c.fill()
      for (const [x, col] of [[-12, '#ffb43c'], [-6, '#7c1c14'], [8, '#ffffff'], [13, '#6cac3c']] as const) dot(c, x, -41.6, 1.7, col)
      steam(c, -8, -54)
      steam(c, 9, -58)
      for (const [x, col] of [[-38, '#f07878'], [34, '#8cc850'], [44, '#fff0d8']] as const) {
        arch(c, x, -26, 5, 3.6, col, 0.4)
        orb(c, x, -25.4, 6.4, 1.6, '#fffaf0', 0.4)
      }
      box(c, -50, -66, 34, 3, '#8c4a34')
      for (let k = 0; k < 4; k++) box(c, -47 + k * 8, -75, 6, 9, ['#e8382c', '#5c8c70', '#d8a04c', '#7c4438'][k], 0.4)
      for (const x of [26, 34, 42]) chilliCord(c, x, -76, 6)
      rod(c, [20, -76, 48, -76], 1.5, '#8c4a34')
    },
    // tea porch on the Eighteen Steps: bamboo chairs, long-spouted kettle, stairs going up
    (c) => {
      for (let k = 0; k < 8; k++) box(c, -54 + k * 5, -5 - k * 4.4, 52 - k * 5, 5 + k * 4.4, k % 2 ? '#a0aca0' : '#8c9c94', 0.4)
      for (let k = 0; k < 5; k++) dot(c, -50 + k * 8, -6 - k * 7, 1.8, '#6ca04c')
      for (const x of [2, 50]) rod(c, [x, 0, x, -54], 2.2, '#8c4a34')
      poly(c, [-8, -60, 0, -54, 52, -54, 56, -60, 50, -62, 44, -68, 8, -68, 2, -62], '#5c5c6c')
      for (const x of [13, 39]) paperLamp(c, x, -46, '#ff7a34')
      box(c, 19, -16, 14, 2.6, '#d8b060')
      for (const x of [21, 31]) rod(c, [x, -14, x, 0], 1.4, '#c89a4c')
      for (const s of [-1, 1]) {
        const x = 26 + s * 16
        box(c, x - 5, -11, 10, 2.2, '#e0bc6c', 0.4)
        for (const d of [-4, 4]) rod(c, [x + d, -9, x + d, 0], 1.3, '#c89a4c')
        rod(c, [x + s * 5, -11, x + s * 6.6, -26, x + s * 2, -27], 1.5, '#e0bc6c')
      }
      orb(c, 24, -20.4, 4, 3.8, '#d88c4c')
      rod(c, [27, -21, 34, -25, 45, -30], 1.1, '#d88c4c')
      rod(c, [21, -23, 22, -28, 27, -27], 1, '#d88c4c')
      box(c, 28.6, -19, 3, 2.6, '#fffaf0', 0.3)
    },
    // Dazu: a red cliff niche holding a great stone lotus wheel, no sacred face
    (c) => {
      poly(c, [-52, 0, -48, -48, -34, -70, -4, -79, 28, -73, 46, -52, 52, 0], '#b86a50')
      for (const [x, y, w] of [[-44, -30, 18], [26, -60, 16], [30, -18, 18], [-38, -56, 14]] as const) rod(c, [x, y, x + w * 0.5, y - 1.6, x + w, y], 1, '#e8a484', false)
      arch(c, 0, -34, 30, 34, '#6c3438')
      box(c, -30, -34, 60, 34, '#6c3438')
      orb(c, 0, -36, 24, 24, '#d89470')
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6
        c.save()
        c.translate(Math.cos(a) * 16, -36 + Math.sin(a) * 16)
        c.rotate(a)
        orb(c, 0, 0, 6, 3.4, '#f0bc94', 0.4)
        c.restore()
      }
      orb(c, 0, -36, 9, 9, '#b86a50', 0.5)
      lotus(c, 0, -32, 0.8)
      box(c, -34, -8, 68, 8, '#d89470')
      for (let k = 0; k < 7; k++) arch(c, -28 + k * 9.4, -8, 4, 4.4, '#f0bc94', 0.4)
      for (const x of [-46, 44]) fern(c, x, -1, 0.9)
    },
  ],
}

// ------------------------------------------------------------------------------------------------------------- Yogyakarta

/** a leaf-shaped shadow-play screen piece: the tree of life, cut through with light */
const leafTree = (c: Ctx, x: number, y: number, q: number, fill: string, hole: string) => {
  poly(c, [x, y - 44 * q, x + 7 * q, y - 34 * q, x + 14 * q, y - 18 * q, x + 13 * q, y - 8 * q, x + 7 * q, y - 6 * q, x + 7 * q, y, x - 7 * q, y, x - 7 * q, y - 6 * q, x - 13 * q, y - 8 * q, x - 14 * q, y - 18 * q, x - 7 * q, y - 34 * q], fill)
  rod(c, [x, y - 2 * q, x, y - 34 * q], 1.2 * q, hole, false)
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
    rod(c, [x, y - (12 + k * 5.4) * q, x + s * (8.4 - k * 1.7) * q, y - (17 + k * 5.4) * q], 0.8 * q, hole, false)
    dot(c, x + s * (8.4 - k * 1.7) * q, y - (17 + k * 5.4) * q, 1.3 * q, hole)
  }
  flat(c, x - 4 * q, y - 5 * q, 8 * q, 3 * q, hole)
}

const yogyakarta: CityScenes = {
  // low wooden food cart: clay pots of gudeg, a kettle on coals, banana leaf parcels, an oil lamp
  s: (c) => {
    wheel(c, -20, 9, '#5c8c70')
    box(c, -26, -25, 52, 12, '#a85c34')
    for (let k = 0; k < 4; k++) {
      dot(c, -19 + k * 12.6, -19, 3, '#ffd070')
      dot(c, -19 + k * 12.6, -19, 1.5, '#a85c34')
    }
    rod(c, [22, -13, 22, 0], 2, '#7c4430')
    box(c, -30, -28, 60, 3.4, '#e8b46c')
    for (const [x, r, col] of [[-19, 7, '#8c4430'], [-3, 6, '#a0503a']] as const) {
      orb(c, x, -33, r, r * 0.86, col)
      orb(c, x, -38, r * 0.86, 1.8, '#5c2c24', 0.4)
      dot(c, x, -39, r * 0.5, '#b8743c')
    }
    steam(c, -19, -48)
    for (let k = 0; k < 3; k++) poly(c, [7 + k * 5, -28, 12 + k * 5, -28, 9.6 + k * 5, -34], k % 2 ? '#6cb45a' : '#4c9a50', 0.4)
    for (const x of [-27, 27]) rod(c, [x, -28, x, -56], 1.5, '#8c5034')
    poly(c, [-37, -55, -28, -66, 28, -66, 37, -55], '#3c6cac')
    for (let k = 0; k < 6; k++) poly(c, [-32 + k * 11, -55.4, -28 + k * 9.6, -65.4, -23 + k * 9.6, -65.4, -26 + k * 11, -55.4], k % 2 ? '#f0c04c' : '#3c6cac', 0)
    orb(c, 21, -46, 2.4, 3.4, '#ffe49c', 0.5)
    rod(c, [21, -56, 21, -50], 0.7, '#8c5034', false)
  },
  l: (c) => {
    ironPost(c, '#3c6c58')
    rod(c, [-6.4, -27, -5, -31, 0, -30, 5, -31, 6.4, -27], 1, '#c89a3c', false)
    lanternHead(c, '#3c6c58', '#ffe6a4')
    for (const x of [-6.4, 6.4]) orb(c, x, -25, 1.9, 2.3, '#ffe6a4', 0.4)
  },
  t: [
    // frangipani in a green-glazed jar
    (c) => {
      poly(c, [-8, -13, 8, -13, 6, 0, -6, 0], '#4c8c74')
      flat(c, -7.6, -9, 15.2, 1.4, '#ffd070')
      rod(c, [0, -13, 0, -24], 2.4, '#a88c78')
      for (const [x, y] of [[-11, -36], [-3, -41], [6, -40], [12, -33]] as const) {
        rod(c, [0, -23, x, y], 1.8, '#a88c78')
        for (const a of [-2.7, -2, -1.2, -0.4]) bigLeaf(c, x, y, 9, a, '#5ca454')
        for (let k = 0; k < 5; k++) dot(c, x + Math.cos(k * 1.257) * 2.2, y - 3 + Math.sin(k * 1.257) * 2.2, 1.5, '#fff4f0')
        dot(c, x, y - 3, 1.3, '#ffd050')
      }
    },
    // palace yard: a clipped tree in a square white kerb
    (c) => {
      box(c, -14, -7, 28, 7, '#f4ecd8')
      rod(c, [0, -7, 0, -26], 3, '#8c7060')
      crown(c, [[-10, -34, 8], [10, -34, 8], [0, -30, 8], [-5, -43, 8], [6, -43, 8]], '#6c9c4c')
    },
    // lotus bowl
    (c) => {
      poly(c, [-17, -15, 17, -15, 11, 0, -11, 0], '#8c6c68')
      orb(c, 0, -15, 17, 3.4, '#4c9484')
      for (const [x, y, r] of [[-9, -16, 5], [8, -15, 5], [1, -14, 4]] as const) orb(c, x, y, r, r * 0.36, '#6cb45c', 0.4)
      rod(c, [-4, -15, -5, -27], 1.1, '#5c9c54')
      lotus(c, -5, -27, 0.9)
      rod(c, [7, -15, 9, -21], 1.1, '#5c9c54')
      lotus(c, 9, -21, 0.6)
    },
    // drying cloths
    (c) => {
      for (const x of [-20, 20]) rod(c, [x, 0, x, -46], 1.8, '#a8784c')
      rod(c, [-23, -45, 23, -45], 1.5, '#c89a60')
      for (const [x, col, mark] of [[-18, '#2c4888', '#f0dcac'], [1, '#8c4428', '#f0c878']] as const) {
        poly(c, [x, -44, x + 17, -44, x + 17, -11, x + 12, -9, x + 6, -12, x, -10], col)
        for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) for (const [dx, dy] of [[-1.7, 0], [1.7, 0], [0, -1.7], [0, 1.7]] as const) dot(c, x + 5 + k * 7.4 + dx, -39 + j * 7.4 + dy, 1.1, mark)
      }
    },
    // stone post with a carved top, tufts of grass
    (c) => {
      box(c, -9, -7, 18, 7, '#948c90')
      box(c, -6, -26, 12, 19, '#a89ca0')
      dot(c, 0, -17, 3.6, '#6c6470')
      dot(c, 0, -17, 1.9, '#c8bcb4')
      box(c, -8, -30, 16, 4, '#b8acac', 0.5)
      arch(c, 0, -30, 6.4, 8, '#a89ca0')
      rod(c, [0, -38, 0, -43], 1.6, '#a89ca0')
      for (const x of [-14, -11, 12, 15]) rod(c, [x, 0, x * 1.14, -8], 0.9, '#7ca454', false)
    },
    // burnt trunk with one new shoot
    (c) => {
      poly(c, [-6, 0, -4, -22, -6, -34, -1, -29, 2, -38, 4, -20, 7, 0], '#4c4450')
      rod(c, [2, -22, 11, -31], 2, '#4c4450')
      rod(c, [-3, -10, -8, -20], 1.1, '#6cac54')
      for (const a of [-2.6, -1.8, -1]) bigLeaf(c, -8, -20, 8, a, '#7cc45c')
      for (const [x, r] of [[-13, 4], [13, 5], [8, 3]] as const) orb(c, x, -r * 0.6, r, r * 0.76, '#6c6470', 0.4)
    },
    (c) => cocoPalm(c, 0, 0, 58),
  ],
  z: [
    // pedal cart under its hood, painted mudguards
    (c) => {
      for (const [x, r] of [[-28, 11], [-8, 11], [32, 12]] as const) {
        c.beginPath()
        c.arc(x, -r, r - 1, 0, Math.PI * 2)
        for (const [w, col] of [[3, '#2c2434'], [1.4, '#c8d0dc']] as const) {
          c.lineWidth = w
          c.strokeStyle = col
          c.stroke()
        }
        for (let k = 0; k < 6; k++) rod(c, [x, -r, x + Math.cos(k * 1.047) * (r - 2), -r + Math.sin(k * 1.047) * (r - 2)], 0.4, '#c8d0dc', false)
        dot(c, x, -r, 1.7, '#ffc83c')
      }
      poly(c, [-42, -18, -36, -32, 2, -32, 4, -14, -38, -14], '#e0503c')
      flat(c, -36, -26, 36, 2, '#ffd070')
      for (let k = 0; k < 4; k++) dot(c, -30 + k * 9, -20, 2.2, '#ffd070')
      poly(c, [-34, -38, 0, -38, 2, -32, -36, -32], '#3c7c6c')
      c.beginPath()
      c.moveTo(4, -32)
      c.quadraticCurveTo(6, -64, -20, -66)
      c.quadraticCurveTo(-36, -66, -42, -55)
      c.lineTo(-6, -48)
      c.closePath()
      c.fillStyle = '#3c70b0'
      c.strokeStyle = deep('#3c70b0')
      c.lineWidth = 1.4
      c.stroke()
      c.fill()
      for (const [x, y] of [[-32, -61], [-20, -64], [-8, -61]] as const) rod(c, [-4, -47, x, y], 1, '#ffd070', false)
      rod(c, [2, -18, 32, -12, 24, -36, 8, -28], 2, '#3c7c6c')
      box(c, 19, -40, 11, 3.6, '#4a3034')
      rod(c, [6, -30, 5, -38, 12, -40], 1.5, '#c8d0dc')
    },
    // gongs in a red and gold carved rack
    (c) => {
      for (const s of [-1, 1]) {
        box(c, s * 42 - 4, -62, 8, 62, '#a83430')
        flat(c, s * 42 - 3, -40, 6, 2, '#ffc83c')
        flat(c, s * 42 - 3, -16, 6, 2, '#ffc83c')
        poly(c, [s * 42 - 7, -4, s * 42 + 7, -4, s * 42 + 9, 0, s * 42 - 9, 0], '#7c2428')
        poly(c, [s * 38, -62, s * 50, -66, s * 53, -76, s * 45, -72, s * 38, -69], '#ffc83c')
      }
      box(c, -46, -69, 92, 7, '#a83430')
      for (let k = 0; k < 9; k++) poly(c, [-42 + k * 9.6, -65.6, -39 + k * 9.6, -68.4, -36 + k * 9.6, -65.6, -39 + k * 9.6, -62.8], '#ffc83c', 0)
      for (const [x, y, r] of [[-20, -39, 17], [18, -42, 14]] as const) {
        rod(c, [x - 6, -62, x - 5, y - r + 3], 1, '#fff0d0', false)
        rod(c, [x + 6, -62, x + 5, y - r + 3], 1, '#fff0d0', false)
        orb(c, x, y, r, r, '#c88a34')
        orb(c, x, y, r * 0.7, r * 0.7, '#dca44c', 0.4)
        orb(c, x, y, r * 0.3, r * 0.3, '#f4cc78', 0.4)
      }
      for (let k = 0; k < 5; k++) {
        const x = -26 + k * 13
        orb(c, x, -7, 6, 4.6, '#c88a34', 0.5)
        dot(c, x, -11, 1.8, '#f4cc78')
      }
      box(c, -35, -5, 70, 5, '#7c2428')
    },
    // Taman Sari: a peeling rose gate with a carved wing crest over the bathing pool
    (c) => {
      box(c, -42, -44, 84, 44, '#e0a494')
      for (const [x, y] of [[-34, -34], [30, -20], [-30, -12]] as const) poly(c, [x, y, x + 6, y - 2, x + 8, y + 4, x + 2, y + 5], '#b87868', 0)
      box(c, -46, -48, 92, 5, '#fce4cc')
      poly(c, [-30, -48, -22, -62, -10, -66, 0, -76, 10, -66, 22, -62, 30, -48], '#e8b4a0')
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) poly(c, [s * 5, -51, s * (9 + k * 5), -64 + k * 3.4, s * (13 + k * 5), -61 + k * 3.4], '#fce4cc', 0.3)
      orb(c, 0, -60, 4, 5, '#fce4cc', 0.4)
      for (const s of [-1, 1]) {
        arch(c, s * 27, -24, 7, 8, '#6c4458')
        box(c, s * 27 - 7, -24, 14, 15, '#6c4458', 0.4)
      }
      arch(c, 0, -26, 12, 13, '#4c3448')
      box(c, -12, -26, 24, 17, '#4c3448', 0.3)
      dot(c, 0, -24, 2.4, '#ffd890')
      poly(c, [-52, -9, 52, -9, 56, 0, -56, 0], '#48b0a4')
      flat(c, -52, -10, 104, 2, '#fce4cc')
      for (const [x, y, w] of [[-38, -6, 18], [2, -4, 22], [30, -7, 12]] as const) flat(c, x, y, w, 0.9, 'rgba(240,255,240,0.7)')
      for (const x of [-20, 18]) orb(c, x, -2, 6, 1.6, '#6cb45c', 0.3)
    },
    // batik: cloth on a frame, pot of melted wax, copper stamp, indigo vat
    (c) => {
      for (const x of [-44, 2]) rod(c, [x, 0, x, -62], 2, '#a8784c')
      rod(c, [-47, -60, 5, -60], 2, '#c89a60')
      poly(c, [-42, -59, 0, -59, 0, -14, -10, -11, -22, -15, -34, -11, -42, -14], '#2c4488')
      for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
        const x = -36 + k * 10
        const y = -53 + j * 10
        if (k + j < 5) for (const [dx, dy] of [[-2.6, 0], [2.6, 0], [0, -2.6], [0, 2.6]] as const) dot(c, x + dx, y + dy, 1.7, '#f8e4b4')
        else dot(c, x, y, 1.2, 'rgba(248,228,180,0.5)')
      }
      poly(c, [14, -18, 46, -18, 42, 0, 18, 0], '#8c6850')
      orb(c, 30, -18, 16, 3.6, '#23366c')
      poly(c, [22, -18, 27, -30, 33, -30, 37, -18], '#3c5ca8')
      rod(c, [18, -34, 44, -30], 1.8, '#c89a60')
      box(c, 8, -5, 0.1, 0.1, '#8c6850', 0)
      orb(c, -20, -5, 7, 4.6, '#5c4a4c')
      orb(c, -20, -8.6, 6, 1.5, '#f0b850', 0.4)
      for (const x of [-25, -20, -15]) poly(c, [x - 1.6, 0, x, -3, x + 1.6, 0], '#ff8a34', 0)
      rod(c, [-13, -11, -5, -17], 1.4, '#c89a60')
      poly(c, [-15.4, -12, -12.4, -9.6, -16.4, -8], '#d88c4c', 0.3)
    },
    // Borobudur: a latticed bell on lotus stone, two small ones beside, dawn grass
    (c) => {
      box(c, -48, -7, 96, 7, '#948c90')
      box(c, -42, -13, 84, 6, '#a89ca0')
      const bell = (x: number, y: number, q: number, holes: boolean) => {
        orb(c, x, y, 23 * q, 4 * q, '#b8acac', 0.5)
        c.beginPath()
        c.moveTo(x - 20 * q, y - 1)
        c.bezierCurveTo(x - 21 * q, y - 22 * q, x - 15 * q, y - 36 * q, x, y - 37 * q)
        c.bezierCurveTo(x + 15 * q, y - 36 * q, x + 21 * q, y - 22 * q, x + 20 * q, y - 1)
        c.closePath()
        c.strokeStyle = deep('#948c90')
        c.lineWidth = 1.4
        c.stroke()
        c.fillStyle = '#948c90'
        c.fill()
        c.beginPath()
        c.ellipse(x - 9 * q, y - 18 * q, 6 * q, 15 * q, 0.16, 0, Math.PI * 2)
        c.fillStyle = 'rgba(255,232,200,0.3)'
        c.fill()
        if (holes) for (let j = 0; j < 4; j++) for (let k = -2; k <= 2; k++) {
          const X = x + (k + (j % 2) * 0.5) * (7.6 - j * 0.9) * q
          const Y = y - (6 + j * 7.4) * q
          if (Math.abs(X - x) > (17 - j * 2) * q) continue
          poly(c, [X - 2.4 * q, Y, X, Y - 3 * q, X + 2.4 * q, Y, X, Y + 3 * q], '#54485c', 0)
        }
        box(c, x - 5 * q, y - 43 * q, 10 * q, 6 * q, '#a89ca0', 0.5)
        poly(c, [x - 3 * q, y - 43 * q, x + 3 * q, y - 43 * q, x + 1 * q, y - 58 * q, x - 1 * q, y - 58 * q], '#b8acac', 0.5)
      }
      bell(-34, -13, 0.52, false)
      bell(35, -13, 0.52, false)
      bell(0, -13, 1, true)
    },
    // Merapi: a jeep parked in the ash, a boulder, a smoking cone painted on the lookout board
    (c) => {
      poly(c, [-54, 0, -40, -5, 40, -4, 54, 0], '#6c6470', 0.4)
      box(c, -40, -27, 60, 15, '#5c8c54')
      box(c, 0, -32, 24, 8, '#5c8c54')
      poly(c, [-6, -28, -2, -44, 1, -44, 0, -28], '#c8d0dc', 0.4)
      poly(c, [-4.4, -29, -1.6, -42, 0, -42, -0.6, -29], '#94c8dc', 0)
      rod(c, [-38, -27, -38, -46, -6, -46], 1.6, '#4a4a58')
      box(c, -30, -36, 9, 9, '#8c5034', 0.4)
      box(c, -15, -35, 8, 8, '#8c5034', 0.4)
      flat(c, -40, -20, 60, 1.6, '#c8e0a4')
      dot(c, 21, -24, 2.7, '#fff0b0')
      for (const x of [-25, 11]) wheel(c, x, 8.6, '#8c90a0')
      orb(c, 39, -7, 11, 8.4, '#7c7078')
      for (const [x, y] of [[34, -9], [42, -11], [40, -4]] as const) dot(c, x, y, 1, '#4c4450')
      rod(c, [37, -12, 37, -34], 1.6, '#a8784c')
      rod(c, [49, -8, 49, -34], 1.6, '#a8784c')
      box(c, 29, -56, 26, 23, '#fce8c8')
      poly(c, [31, -36, 41, -51, 44, -51, 53, -36], '#7c6ca0', 0)
      poly(c, [40.4, -50, 42.4, -52, 44.6, -50, 43, -48], '#f07048', 0)
      for (const [x, y, r] of [[41, -53, 1.5], [38, -54, 2]] as const) dot(c, x, y, r, '#d8c8c4')
    },
    // shadow play: lit cloth screen, the leaf of life at its centre, two puppets' shadows, a lamp
    (c) => {
      box(c, -50, -10, 100, 10, '#8c2e30')
      flat(c, -50, -8, 100, 1.8, '#ffc83c')
      box(c, -50, -76, 100, 66, '#a83430')
      box(c, -45, -71, 90, 58, '#fff0c8', 0.4)
      dot(c, 0, -46, 24, '#ffe29a')
      leafTree(c, 0, -14, 1.16, '#5c3840', '#ffe49c')
      for (const s of [-1, 1]) {
        const x = s * 29
        rod(c, [x, -14, x, -30], 1.4, '#5c3840', false)
        poly(c, [x - 5, -20, x + 5, -20, x + 3, -36, x - 3, -36], '#5c3840', 0)
        dot(c, x, -40, 4, '#5c3840')
        poly(c, [x - 4, -42, x - s * 7, -50, x, -46, x + 4, -42], '#5c3840', 0)
        rod(c, [x - s * 2, -33, x - s * 10, -28, x - s * 13, -36], 1.2, '#5c3840', false)
        dot(c, x - s * 1, -29, 1.1, '#ffe49c')
      }
      rod(c, [0, -80, 0, -72], 1, '#c89a3c', false)
      orb(c, 0, -70, 4, 2.6, '#e8b04c', 0.5)
      poly(c, [-1.8, -71, 0, -77, 1.8, -71], '#ffa83c', 0.3)
    },
  ],
}

// ------------------------------------------------------------------------------------------------------------ Kuala Lumpur

const kualalumpur: CityScenes = {
  // nasi lemak stall: rice steamer, banana-leaf parcels, trays of sambal and egg, a wide yellow umbrella
  s: (c) => {
    for (const x of [-24, 24]) rod(c, [x, 0, x, -22], 1.8, '#8c94a4')
    box(c, -29, -26, 58, 5, '#c8d4dc')
    poly(c, [-29, -22, 29, -22, 27, -6, 20, -8, 10, -5, 0, -8, -10, -5, -20, -8, -27, -6], '#3c9c84')
    for (let k = 0; k < 6; k++) dot(c, -22 + k * 8.8, -15, 2, k % 2 ? '#ffd84a' : '#ff8a6c')
    box(c, -26, -40, 16, 14, '#c8d4dc')
    arch(c, -18, -40, 9, 6, '#e4ecf0')
    dot(c, -18, -47, 1.4, '#5c6474')
    steam(c, -18, -53)
    for (let k = 0; k < 6; k++) {
      const x = -5 + (k % 3) * 6 + (k > 2 ? 3 : 0)
      const y = -26 - (k > 2 ? 5 : 0)
      if (k < 5) poly(c, [x - 3, y, x + 3, y, x, y - 6], k % 2 ? '#6cb858' : '#4c9c4c', 0.4)
    }
    for (const [x, col] of [[16, '#c8301c'], [24, '#fff8e8']] as const) {
      box(c, x - 3.6, -30, 7.2, 4, '#c8d4dc', 0.4)
      arch(c, x, -30, 3, 2, col, 0.3)
    }
    rod(c, [0, -26, 0, -72], 1.4, '#a87850')
    poly(c, [-38, -58, -24, -69, 0, -75, 24, -69, 38, -58], '#ffc83c')
    for (const [a, b] of [[-38, -20], [-4, 12], [26, 38]] as const) poly(c, [a, -58, b, -58, 0, -75], '#f0644c', 0)
    for (let k = 0; k < 10; k++) dot(c, -34 + k * 7.6, -57.6, 1.7, k % 2 ? '#ffc83c' : '#fff4dc')
  },
  l: (c) => {
    ironPost(c, '#2c5c54')
    rod(c, [-5, -28, 0, -30, 5, -28], 0.9, '#d8a83c', false)
    lanternHead(c, '#2c5c54', '#fff0b4')
    orb(c, 0, -44, 2, 2.6, '#c87c4c', 0.4)
  },
  t: [
    // hibiscus tree in a white tub
    (c) => {
      poly(c, [-8, -12, 8, -12, 6, 0, -6, 0], '#f4ece4')
      flat(c, -7.4, -8, 14.8, 1.6, '#e87064')
      rod(c, [0, -12, 0, -24], 2, '#8c6450')
      crown(c, [[-9, -31, 8], [9, -31, 8], [0, -28, 8], [0, -41, 9]], '#4c9c4c')
      for (const [x, y] of [[-9, -34], [2, -43], [9, -30], [-1, -29]] as const) {
        for (let k = 0; k < 5; k++) orb(c, x + Math.cos(k * 1.257) * 2.6, y + Math.sin(k * 1.257) * 2.6, 2, 2, '#f0384c', 0.2)
        rod(c, [x, y, x + 2.4, y - 3.4], 0.9, '#ffd84a', false)
      }
    },
    // basket heaped with durian and mangosteen
    (c) => {
      for (const [x, y, r] of [[-7, -17, 7], [6, -18, 7.4], [0, -26, 7]] as const) {
        for (let k = 0; k < 12; k++) {
          const a = k * 0.5236
          poly(c, [x + Math.cos(a - 0.2) * r * 0.9, y + Math.sin(a - 0.2) * r * 0.9, x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22, x + Math.cos(a + 0.2) * r * 0.9, y + Math.sin(a + 0.2) * r * 0.9], '#a4b43c', 0.3)
        }
        orb(c, x, y, r, r, '#b8c84c', 0)
        for (const [dx, dy] of [[-2, -2], [2, 0], [-1, 3], [3, -3]] as const) dot(c, x + dx, y + dy, 0.8, '#7c8c2c')
      }
      poly(c, [-16, -13, 16, -13, 12, 0, -12, 0], '#c88c4c')
      for (const y of [-10, -6.6, -3.2]) flat(c, -14 + (y + 10) * 0.2, y, 28 - (y + 10) * 0.6, 1, '#8c5430')
    },
    // fan palm between two pins
    (c) => {
      fanPalm(c, 0, 0, 36, 0.8)
      for (const x of [-15, 15]) {
        orb(c, x, -6.4, 4, 6.4, '#fffaf0')
        orb(c, x, -16, 2.6, 3.4, '#fffaf0', 0.4)
        flat(c, x - 2, -12.6, 4, 1.3, '#f0384c')
      }
    },
    // clipped ball trees in a steel trough
    (c) => {
      box(c, -17, -10, 34, 10, '#a4b4cc')
      flat(c, -17, -5.6, 34, 1, '#e8f0f8')
      for (const x of [-9, 9]) {
        rod(c, [x, -10, x, -22], 1.6, '#7c6050')
        crown(c, [[x, -28, 7.4]], '#5ca85c')
      }
      crown(c, [[0, -13, 4.4]], '#8cc45c')
    },
    // buttress root and giant fern
    (c) => {
      poly(c, [-13, 0, -5, -14, -4, -58, 5, -58, 5, -14, 15, 0], '#94785c')
      rod(c, [0, -10, 0, -54], 0.8, '#5c4438', false)
      fern(c, -9, -1, 1.3)
      fern(c, 11, -1, 1.1)
      for (const a of [-2.8, -2.2, -1.57, -0.9, -0.3]) bigLeaf(c, 0, -38, 14, a, '#5cb050')
      crown(c, [[-9, -62, 9], [9, -62, 9], [0, -69, 9]], '#3c8c4c')
    },
    // coconuts by a stone lamp
    (c) => {
      box(c, -4, -24, 8, 24, '#b0a4a8')
      box(c, -7, -28, 14, 4.4, '#c8bcbc', 0.5)
      orb(c, 0, -30.4, 5, 2.4, '#c87c3c', 0.4)
      poly(c, [-2.4, -31, 0, -39, 2.4, -31], '#ffa83c', 0.3)
      for (const [x, y] of [[-13, -4], [-8, -4], [12, -4], [17, -4], [14.6, -10.4]] as const) orb(c, x, y, 4.2, 4, '#8c5c3c', 0.5)
    },
    // butterfly bush
    (c) => {
      for (const [a, l] of [[-2.7, 24], [-2.1, 34], [-1.57, 40], [-1.05, 35], [-0.5, 25]] as const) {
        const [x, y] = [Math.cos(a) * l, Math.sin(a) * l]
        rod(c, [0, 0, x * 0.6, y * 0.7, x, y], 1.1, '#5c9448')
        for (const u of [0.4, 0.7]) bigLeaf(c, x * u, y * u, 9, a + (u > 0.5 ? 0.7 : -0.7), '#5cac54')
        for (let k = 0; k < 6; k++) orb(c, x + (k % 3) * 2.4 - 2.4, y - (k > 2 ? 3 : 0), 1.7, 1.7, k % 2 ? '#c87cdc' : '#f0a4e0', 0.2)
      }
      for (const [x, y, col] of [[-13, -40, '#ff9a34'], [15, -45, '#4cb0f0']] as const) {
        for (const s of [-1, 1]) {
          orb(c, x + s * 3.4, y - 1.6, 3.4, 3, col, 0.4)
          orb(c, x + s * 2.6, y + 2, 2.2, 2, col, 0.3)
        }
        rod(c, [x, y - 3.4, x, y + 3.4], 1.1, '#3c2c3c', false)
      }
    },
  ],
  z: [
    // Merdeka: a striped-brick clock tower with its copper dome, two small domed turrets
    (c) => {
      const banded = (x: number, w: number, h: number) => {
        box(c, x, -h, w, h, '#d87468')
        for (let y = 4; y < h; y += 5) flat(c, x, -y, w, 1.6, '#fff0dc')
      }
      const cu = (x: number, y: number, q: number) => {
        c.beginPath()
        c.moveTo(x - 6 * q, y)
        c.bezierCurveTo(x - 11 * q, y - 6 * q, x - 5 * q, y - 11 * q, x, y - 16 * q)
        c.bezierCurveTo(x + 5 * q, y - 11 * q, x + 11 * q, y - 6 * q, x + 6 * q, y)
        c.closePath()
        c.strokeStyle = deep('#c87c4c')
        c.lineWidth = 1.4
        c.stroke()
        c.fillStyle = '#c87c4c'
        c.fill()
        c.beginPath()
        c.ellipse(x - 3 * q, y - 6 * q, 2 * q, 4.4 * q, 0.2, 0, Math.PI * 2)
        c.fillStyle = '#ffcc94'
        c.fill()
        rod(c, [x, y - 16 * q, x, y - 20 * q], 0.8, '#ffe49c', false)
        box(c, x - 7 * q, y - 0.6, 14 * q, 2, '#fff4e4', 0.4)
      }
      banded(-46, 92, 25)
      for (let k = 0; k < 7; k++) {
        const x = -39 + k * 13
        if (Math.abs(x) < 8) continue
        arch(c, x, -13, 5, 6.4, '#fff4e4', 0.4)
        arch(c, x, -13, 3.6, 4.8, '#6c4c74', 0)
        box(c, x - 3.6, -13, 7.2, 13, '#6c4c74', 0)
      }
      box(c, -48, -28, 96, 3.4, '#fff4e4')
      for (const x of [-40, 40]) {
        banded(x - 6, 12, 38)
        cu(x, -38, 0.8)
      }
      banded(-11, 22, 58)
      orb(c, 0, -43, 8, 8, '#fff4e4')
      dot(c, 0, -43, 6, '#fffdf4')
      rod(c, [0, -43, 0, -47.6], 0.9, '#4a3c50', false)
      rod(c, [0, -43, 3.4, -41], 0.9, '#4a3c50', false)
      arch(c, 0, -15, 6, 7, '#6c4c74')
      box(c, -6, -15, 12, 15, '#6c4c74', 0.3)
      box(c, -12, -61, 24, 3.4, '#fff4e4')
      cu(0, -61, 1.1)
    },
    // Petaling: a green roofed gate hung with lanterns over fruit crates
    (c) => {
      for (const s of [-1, 1]) {
        box(c, s * 40 - 4, -58, 8, 58, '#d8382c')
        box(c, s * 40 - 6, -6, 12, 6, '#b0a4a0')
      }
      box(c, -48, -64, 96, 9, '#2c7c6c')
      for (let k = 0; k < 7; k++) poly(c, [-42 + k * 12.6, -62, -37 + k * 12.6, -62, -39.5 + k * 12.6, -57], '#ffc83c', 0)
      poly(c, [-56, -70, -46, -64, 46, -64, 56, -70, 44, -73, 38, -79, -38, -79, -44, -73], '#3c9c70')
      for (let k = 0; k < 12; k++) rod(c, [-36 + k * 6.6, -78, -42 + k * 7.7, -65], 0.8, '#94d8a0', false)
      for (const [x, y] of [[-26, -45], [-9, -41], [9, -41], [26, -45]] as const) {
        rod(c, [x, -55, x, y - 5], 0.7, '#ffc83c', false)
        chochin(c, x, y, 6, 5.4, '#f0382c')
      }
      for (const [x, col] of [[-28, '#ffa034'], [-8, '#f0c83c'], [12, '#a8306c']] as const) {
        for (let k = 0; k < 5; k++) orb(c, x + 3 + (k % 3) * 5 + (k > 2 ? 2.4 : 0), -11 - (k > 2 ? 4 : 0), 3, 2.9, col, 0.4)
        box(c, x, -10, 17, 10, '#c89458')
        flat(c, x, -6, 17, 1, '#8c5c38')
      }
    },
    // bowling: ten pins on the deck, the ball return with bright balls, a neon arc
    (c) => {
      box(c, -48, -70, 96, 58, '#3c2c64')
      neon(c, [-40, -26, -36, -50, -18, -62, 0, -65, 18, -62, 36, -50, 40, -26], '#ff64a8', 2)
      neon(c, [-32, -26, -29, -46, -14, -55, 0, -57, 14, -55, 29, -46, 32, -26], '#54d8e8', 1.6)
      for (const [x, y] of [[-42, -62], [42, -60], [-22, -46], [22, -47]] as const) dot(c, x, y, 1.3, '#fff0b0')
      const pin = (x: number, y: number, q: number) => {
        orb(c, x, y - 6 * q, 3.8 * q, 6 * q, '#fffaf0', 0.5)
        orb(c, x, y - 15.4 * q, 2.5 * q, 3.2 * q, '#fffaf0', 0.4)
        flat(c, x - 1.9 * q, y - 12.4 * q, 3.8 * q, 1.3 * q, '#f0384c')
      }
      box(c, -50, -13, 100, 13, '#e0a868')
      for (let k = 0; k < 9; k++) flat(c, -44 + k * 11, -13, 0.7, 13, '#a86c3c')
      for (let k = 0; k < 4; k++) pin(-24 + k * 9, -17, 1)
      for (let k = 0; k < 3; k++) pin(-19.6 + k * 9, -14, 1.1)
      for (let k = 0; k < 2; k++) pin(-15 + k * 9, -11, 1.2)
      pin(-10.6, -7, 1.3)
      box(c, 16, -14, 32, 14, '#5c5c78')
      box(c, 14, -17, 36, 3.4, '#8c90ac')
      for (const [x, col] of [[20, '#38a8e8'], [30, '#f0a02c'], [40, '#8cc83c']] as const) {
        orb(c, x, -22, 5.6, 5.6, col)
        for (const [dx, dy] of [[0.6, -2], [2.6, -1.4], [1.8, 0.4]] as const) dot(c, x + dx, -22 + dy, 0.7, '#2c2438')
      }
    },
    // sky bridge: a glass bay between two ribbed columns, a coin telescope, cloud below
    (c) => {
      for (const s of [-1, 1]) {
        box(c, s * 44 - 9, -80, 18, 80, '#b8c8dc')
        for (let y = 5; y < 80; y += 7) box(c, s * 44 - 10.4, -y, 20.8, 2.2, '#e8f2f8', 0.3)
      }
      box(c, -35, -62, 70, 50, '#9cd0ec', 0.5)
      for (const [x, y, r] of [[-16, -24, 7], [-8, -27, 8], [2, -23, 7], [18, -40, 5], [24, -41, 4]] as const) dot(c, x, y, r, 'rgba(255,255,255,0.75)')
      poly(c, [-33, -60, -14, -60, -33, -28], 'rgba(255,255,255,0.36)', 0)
      for (const x of [-12, 12]) rod(c, [x, -62, x, -12], 1.5, '#e8f2f8')
      rod(c, [-35, -36, 35, -36], 1.2, '#e8f2f8')
      box(c, -36, -67, 72, 6, '#8ca4c4')
      box(c, -36, -13, 72, 13, '#8ca4c4')
      flat(c, -36, -10, 72, 1.6, '#ffc83c')
      rod(c, [0, -13, 0, -28], 3, '#5c6c8c')
      box(c, -9, -40, 18, 10, '#4c84b8')
      box(c, -14, -38, 5, 6, '#c8d4dc', 0.4)
      for (const x of [9, 12]) orb(c, x + 1, -35, 2.6, 2.8, '#2c3450', 0.4)
      flat(c, -5, -36, 9, 1.8, '#ffc83c')
    },
    // canopy walk: a timber lookout round a trunk, rope bridge leaving on both sides
    (c) => {
      poly(c, [-14, 0, -7, -14, -6, -84, 7, -84, 7, -14, 16, 0], '#94785c')
      rod(c, [0, -8, 0, -80], 0.9, '#5c4438', false)
      for (const s of [-1, 1]) {
        const sag = (u: number) => -36 + 9 * Math.sin(u * Math.PI * 0.5)
        for (const h of [0, 13]) rod(c, Array.from({ length: 12 }, (_, i) => (i % 2 ? sag((i - 1) / 10) - h : s * (22 + (i / 10) * 32))), 1.2, '#e0c08c')
        for (let k = 0; k < 7; k++) {
          const u = k / 6.4
          const x = s * (22 + u * 32)
          rod(c, [x, sag(u), x, sag(u) - 13], 0.6, '#e0c08c', false)
          box(c, x - 2, sag(u) - 1, 4, 2.4, '#b88450', 0.3)
        }
        rod(c, [s * 7, -22, s * 20, -35], 2, '#a87448')
      }
      box(c, -24, -38, 48, 4, '#c89458')
      for (const x of [-23, -12, 12, 23]) rod(c, [x, -38, x, -53], 1.6, '#c89458')
      rod(c, [-24, -52, 24, -52], 1.6, '#e0b474')
      rod(c, [-24, -45, 24, -45], 1, '#e0b474')
      for (const [x, y, r] of [[-20, -72, 10], [20, -73, 10], [-9, -78, 6], [10, -78, 6]] as const) crown(c, [[x, y, r]], r > 8 ? '#4c9c50' : '#6cb858')
      for (const a of [-2.9, -2.3, -0.8, -0.24]) bigLeaf(c, 0, -20, 15, a, '#5cb050')
      rod(c, [-28, -66, -31, -48, -28, -40], 1, '#5c9c48', false)
      for (const y of [-58, -49, -43]) bigLeaf(c, -30, y, 6, -2.6, '#6cb858')
    },
    // Batu: the painted stair climbing to the cave mouth, garland arch, brass lamps
    (c) => {
      poly(c, [-54, 0, -50, -46, -36, -72, -8, -82, 26, -78, 44, -58, 54, 0], '#c0b8bc')
      for (const [x, y] of [[-44, -40], [36, -52], [-34, -62], [40, -28]] as const) rod(c, [x, y, x + 3, y + 12, x, y + 20], 1, '#8c8494', false)
      arch(c, 0, -48, 22, 25, '#4c3c58')
      for (const [x, h] of [[-13, 9], [-6, 13], [3, 10], [11, 12]] as const) poly(c, [x - 2.4, -70 + Math.abs(x) * 0.3, x + 2.4, -70 + Math.abs(x) * 0.3, x, -70 + h], '#c0b8bc', 0)
      dot(c, 0, -53, 4.4, '#ffe49c')
      const H = ['#f06c6c', '#f8a84c', '#f8dc5c', '#7cc47c', '#54acd0', '#9c84d4', '#e884b8']
      for (let k = 0; k < 14; k++) {
        const w = 27 - k * 0.9
        const y = -3.5 - k * 3.4
        for (let q = 0; q < 6; q++) flat(c, -w + (q * w) / 3, y, w / 3 + 0.2, 3.5, H[(k + q * 2) % 7])
        flat(c, -w, y, w * 2, 0.9, '#fff8e8')
      }
      for (const s of [-1, 1]) {
        poly(c, [s * 28, 0, s * 33, 0, s * 19.6, -48, s * 15.6, -48], '#fff0d8', 0.5)
        box(c, s * 42 - 3.4, -18, 6.8, 18, '#e0a848')
        orb(c, s * 42, -19, 6, 2.4, '#ffcc6c', 0.5)
        poly(c, [s * 42 - 2, -20, s * 42, -28, s * 42 + 2, -20], '#ff9a34', 0.3)
      }
      for (let k = 0; k < 13; k++) dot(c, -30 + k * 5, -26 + 9 * Math.sin((k / 12) * Math.PI), 2, k % 2 ? '#ffb42c' : '#ff7a34')
      crown(c, [[-40, -70, 6], [-30, -77, 6], [32, -76, 6], [43, -62, 5]], '#5ca45c')
    },
    // butterfly garden: a round trellis house, vines, bright wings
    (c) => {
      box(c, -38, -5, 76, 5, '#c0b0a0')
      for (let k = 0; k < 7; k++) {
        const x = -36 + k * 12
        rod(c, [x, -5, x, -40, x * 0.72, -60, 0, -76], 1.2, '#f0f4e8')
      }
      for (const [y, w] of [[-20, 36], [-40, 36], [-58, 28]] as const) rod(c, [-w, y, w, y], 1.1, '#f0f4e8')
      dot(c, 0, -78, 2, '#ffc83c')
      for (const [x, y] of [[-34, -12], [-32, -24], [-33, -36], [-27, -52], [-16, -66], [30, -14], [33, -26], [30, -48], [20, -62], [6, -72]] as const) crown(c, [[x, y, 4.4]], '#5cac54')
      for (const [x, y, col] of [[-30, -30, '#f07ca8'], [-22, -60, '#ffd84a'], [31, -36, '#f07ca8'], [14, -68, '#ffd84a']] as const) dot(c, x, y, 1.9, col)
      flowers(c, -22, -6, 44, ['#ff8a4c', '#f07ca8', '#ffd84a', '#c88cf0'])
      const fly = (x: number, y: number, q: number, a: string, b: string) => {
        for (const s of [-1, 1]) {
          poly(c, [x, y, x + s * 9 * q, y - 8 * q, x + s * 11 * q, y - 2 * q, x + s * 5 * q, y + 1 * q], a, 0.5)
          poly(c, [x, y, x + s * 7 * q, y + 2 * q, x + s * 6 * q, y + 8 * q, x + s * 1.6 * q, y + 4 * q], b, 0.5)
          dot(c, x + s * 7.4 * q, y - 4 * q, 1.4 * q, '#fff8e4')
        }
        rod(c, [x, y - 4 * q, x, y + 5 * q], 1.4 * q, '#3c2c3c', false)
      }
      fly(-9, -34, 1, '#2ca0d8', '#54d0e8')
      fly(13, -26, 0.8, '#ff9a34', '#ffd05c')
      fly(9, -48, 0.7, '#4cb87c', '#b4e86c')
    },
  ],
}

/** a toy bear: round head and ears, belly patch; `s` = way it looks */
const bear = (c: Ctx, x: number, y: number, q: number, col = '#8a5a3c', s = 1) => {
  for (const d of [-1, 1]) {
    orb(c, x + d * 3.4 * q, y - 1.8 * q, 2.6 * q, 1.9 * q, col, 0.5)
    orb(c, x + d * 3 * q, y - 16.4 * q, 1.7 * q, 1.7 * q, col, 0.4)
  }
  orb(c, x, y - 6.4 * q, 5.6 * q, 5.8 * q, col, 0.6)
  dot(c, x + s * 0.6 * q, y - 5.6 * q, 3.2 * q, warm(col))
  orb(c, x, y - 13.4 * q, 4.5 * q, 4.1 * q, col, 0.6)
  orb(c, x + s * 1.8 * q, y - 12.2 * q, 2.1 * q, 1.6 * q, '#e8c49a', 0.4)
  dot(c, x + s * 2.6 * q, y - 12.9 * q, 0.8 * q, '#2c1c28')
  for (const d of [-1.2, 2.2]) dot(c, x + d * s * q, y - 14.6 * q, 0.62 * q, '#2c1c28')
}

const bern: CityScenes = {
  // onion market: braided strings of onions tied with dried flowers, gingerbread bears in a row
  s: (c) => {
    box(c, -28, -17, 56, 17, '#7a8a5c')
    for (let k = 0; k < 4; k++) box(c, -25 + k * 13, -14, 11, 11, k % 2 ? '#a4b078' : '#8c9c68', 0.4)
    box(c, -31, -20, 62, 3.6, '#e0b480')
    for (const x of [-28, 28]) rod(c, [x, -20, x, -54], 1.8, '#7a5040')
    rod(c, [-29, -50, 29, -50], 1.5, '#7a5040')
    for (const [x, col] of [[-21, '#e09a4c'], [-9, '#b8506c'], [3, '#f4e8c8'], [15, '#e09a4c']] as const) {
      rod(c, [x, -50, x, -28], 1.2, '#c8b070')
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) orb(c, x + s * 2.4, -46 + k * 4.6 + (s > 0 ? 1.8 : 0), 2.8, 2.6, col, 0.4)
      for (const d of [-2, 0, 2]) dot(c, x + d, -49.6 - (d ? 0 : 1), 1.5, ['#e8584a', '#f4c84c', '#8c74b8'][(d + 2) / 2])
    }
    for (const x of [-20, -10, 0]) bear(c, x, -20, 0.62, '#b87038')
    box(c, 10, -25, 14, 5, '#f4ecdc', 0.5)
    for (const x of [13, 17, 21]) orb(c, x, -26.4, 2.2, 1.6, '#d8a058', 0.3)
    awning(c, -34, -61, 68, 9, '#d8443c', '#fbf0dc', 8)
  },
  // lamp: green post with a basket of geraniums on each arm
  l: (c) => {
    ironPost(c, '#3c5048')
    lanternHead(c, '#3c5048', '#ffe09c')
    rod(c, [-7.6, -24, 7.6, -24], 1.2, '#3c5048')
    for (const s of [-1, 1]) {
      poly(c, [s * 7.6 - 3.4, -21, s * 7.6 + 3.4, -21, s * 7.6 + 2, -17.6, s * 7.6 - 2, -17.6], '#8a5a40', 0.4)
      for (const d of [-2.4, 0, 2.4]) orb(c, s * 7.6 + d, -22 - (d ? 0 : 1.4), 1.9, 1.8, '#5c9450', 0.2)
      for (const [d, e] of [[-2.8, -22.6], [0, -24.2], [2.6, -22.4]] as const) dot(c, s * 7.6 + d, e, 1.2, '#ec4438')
    }
  },
  t: [
    // Kramgasse: the bear in armour with its banner, on a painted fountain column
    (c) => {
      poly(c, [-17, -9, 17, -9, 14, 0, -14, 0], '#b8b89c')
      box(c, -19, -12, 38, 3.4, '#dcdcbc', 0.5)
      flat(c, -15, -11, 30, 1.4, '#8cd0cc')
      box(c, -3.4, -34, 6.8, 22, '#4878b0')
      for (const y of [-33, -25, -16]) box(c, -4.4, y, 8.8, 2.6, '#f0c454', 0.4)
      for (const s of [-1, 1]) rod(c, [s * 3, -19, s * 9, -20, s * 11, -12], 1, '#b4e4e4', false)
      bear(c, -0.6, -34, 0.86, '#7c5038')
      box(c, -4.8, -43.4, 8.6, 5.4, '#c8d0d8', 0.4)
      rod(c, [7, -33, 7, -58], 1.2, '#b88848')
      poly(c, [7, -58, 19, -55, 15, -51, 19, -47, 7, -46], '#d8443c', 0.5)
      poly(c, [7, -54.6, 17, -52.4, 15.6, -50.6, 7, -51], '#fbecc4', 0)
    },
    // Lauben: a wine barrel by a slanted cellar hatch
    (c) => {
      poly(c, [-20, 0, -20, -5, 2, -15, 4, -15, 4, 0], '#8c9478')
      poly(c, [-18, -5.6, 1, -14.4, 1, -1, -18, -1], '#7c4c38', 0.5)
      for (const x of [-13, -8, -3]) rod(c, [x, -7.4 - (x + 13) * 0.46, x, -1.4], 0.7, '#4c2c2c', false)
      dot(c, -6, -5, 1.1, '#f0c454')
      orb(c, 14, -10, 8.4, 10, '#a86c40')
      for (const y of [-15.6, -4.4]) rod(c, [6.6, y, 14, y + 1.2, 21.4, y], 1.7, '#5c5468')
      flat(c, 13.4, -19, 0.8, 18, '#6c3c30')
      orb(c, 11, -22.4, 2.2, 2.8, '#4c8048', 0.4)
      rod(c, [11, -25, 11, -28.6], 1.4, '#4c8048')
      for (const [x, y] of [[17, -21], [18.6, -22.6], [15.6, -22.8]] as const) orb(c, x, y, 1.6, 1.6, '#7c3c6c', 0.3)
    },
    // the Minster terrace: a trimmed chestnut in white candles over a round bench
    (c) => {
      rod(c, [0, 0, -1, -22], 3.6, '#8a6a58')
      crown(c, [[-11, -30, 9.6], [11, -30, 9.6], [0, -40, 11], [0, -27, 9]], '#5c9450')
      for (const [x, y] of [[-13, -34], [-5, -44], [5, -38], [13, -35], [0, -29], [-7, -29]] as const) poly(c, [x - 1.8, y, x, y - 6, x + 1.8, y], '#fff4e4', 0.3)
      box(c, -14, -8, 28, 2.6, '#c08850', 0.5)
      for (const x of [-11, 9]) box(c, x, -5.6, 2.4, 5.6, '#7a5040', 0.4)
    },
    // the Aare: swimmers' dry bag and a striped ring on the ladder rail
    (c) => {
      for (const x of [-13, 13]) rod(c, [x, 0, x, -34, x + (x < 0 ? 5 : -5), -37], 1.8, '#d8443c')
      for (const y of [-28, -19, -10]) rod(c, [-13, y, 13, y], 1.5, '#d8443c')
      c.beginPath()
      c.arc(-1, -19, 8.4, 0, Math.PI * 2)
      c.lineWidth = 5.6
      c.strokeStyle = '#8c2430'
      c.stroke()
      c.lineWidth = 4
      c.strokeStyle = '#fff4e4'
      c.stroke()
      for (let k = 0; k < 4; k++) {
        c.beginPath()
        c.arc(-1, -19, 8.4, k * 1.571, k * 1.571 + 0.7)
        c.strokeStyle = '#ec5040'
        c.stroke()
      }
      poly(c, [14, -1, 14, -15, 18, -19, 25, -19, 27, -15, 26, -1], '#f0a03c', 0.6)
      box(c, 16.4, -21.6, 9.6, 3, '#4878b0', 0.4)
      rod(c, [16, -18, 11, -26, 13, -33], 0.9, '#4c4058', false)
    },
    // Bear Park: a brown bear leaning on its climbing trunk
    (c) => {
      poly(c, [8, 0, 10, -36, 12, -46, 17, -47, 18, -34, 21, 0], '#a87850')
      rod(c, [15, -30, 24, -38], 3, '#a87850')
      for (const [x, y] of [[13, -12], [15, -23], [14, -36]] as const) rod(c, [x - 2, y, x + 2, y + 1.6], 0.8, '#6c4434', false)
      bear(c, -5, 0, 1.5, '#8a5a3c')
      rod(c, [0, -13, 7, -17, 10, -21], 4.4, '#8a5a3c')
      poly(c, [-25, 0, -23, -4, -18, -3, -16, 0], '#6cac50', 0.3)
    },
    // Rose Garden: an iron arch thick with climbing roses
    (c) => {
      for (const p of [[-17, 0, -17, -28, -12, -40, 0, -46, 12, -40, 17, -28, 17, 0], [-13, 0, -13, -27, -9, -36, 0, -41, 9, -36, 13, -27, 13, 0]]) rod(c, p, 1.3, '#e8ecdc')
      const spots = [[-16, -8], [-14, -16], [-16, -24], [-14, -31], [-10, -38], [-4, -43], [3, -44], [10, -39], [14, -32], [16, -24], [14, -16], [16, -7]] as const
      for (const [x, y] of spots) orb(c, x, y, 4.2, 3.8, '#5c9450', 0.2)
      spots.forEach(([x, y], k) => {
        const col = ['#f06888', '#fbb4c0', '#e83c54', '#fff0e8'][k % 4]
        orb(c, x + (k % 2 ? 1.4 : -1.2), y - 1, 2.5, 2.3, col, 0.4)
        dot(c, x + (k % 2 ? 1 : -1.6), y - 1.5, 0.9, warm(col))
      })
      box(c, -8, -7, 16, 2.2, '#c08850', 0.4)
      for (const x of [-6, 4.4]) flat(c, x, -5, 1.6, 5, '#7a5040')
    },
    // square: the tower's pendulum in its open frame, a stone weight on a rope
    (c) => {
      box(c, -16, -4, 32, 4, '#6c5048', 0.5)
      for (const x of [-15, 12]) box(c, x, -52, 3, 48, '#8c6448', 0.5)
      box(c, -18, -56, 36, 5, '#a87c58', 0.5)
      rod(c, [-3, -51, -5, -20], 1.5, '#e8b848')
      orb(c, -5, -15, 6.4, 6.4, '#f0c454')
      dot(c, -5, -15, 2.6, '#b8803c')
      rod(c, [8, -51, 8, -34], 1, '#d8c094', false)
      box(c, 4.4, -34, 7.2, 13, '#a4a890', 0.6)
      orb(c, 8, -51, 3.2, 3.2, '#c8904c', 0.5)
    },
  ],
  z: [
    // Kramgasse 49: arcaded house front, a flight of curved chalk lines on the board in the arcade, bay windows, banner
    (c) => {
      box(c, -38, -66, 76, 66, '#b8bc9c')
      for (let y = -62; y < -26; y += 6) for (let k = 0; k < 6; k++) if ((k + y / 6) % 3) flat(c, -36 + k * 13, y, 9, 4, 'rgba(240,244,208,0.4)')
      poly(c, [-44, -64, -32, -78, 32, -78, 44, -64], '#b86450')
      for (const x of [-18, 12]) {
        box(c, x, -76, 9, 8, '#e4e4c4', 0.4)
        poly(c, [x - 2, -75, x + 4.5, -81, x + 11, -75], '#b86450', 0.4)
        flat(c, x + 2.6, -73, 4, 5, '#5c6c80')
      }
      for (const y of [-58, -42]) for (let k = 0; k < 4; k++) {
        const x = -32 + k * 17.6
        box(c, x, y, 9, 11, k === 2 && y === -42 ? '#ffe09c' : '#6c8098', 0.4)
        flat(c, x + 4, y, 1, 11, '#f4f0dc')
        flowers(c, x - 1, y + 12, 11, ['#ec4438', '#f8786c'])
      }
      flat(c, -38, -27, 76, 1.8, '#e8eac8')
      for (const x of [-25, 0, 25]) {
        arch(c, x, -12, 10, 11, '#4c4858', 0.5)
        flat(c, x - 10, -12, 20, 12, '#4c4858')
      }
      flat(c, -32, -12, 14, 12, '#8a5640')
      box(c, -8, -14, 16, 11, '#3c6458', 0.6)
      rod(c, [-5.6, -6, -1, -11, 2, -10, 5.8, -5.4], 0.7, '#e8f4e4', false)
      rod(c, [-5, -11.6, 0, -8, 5, -11.6], 0.7, '#e8f4e4', false)
      box(c, 18, -13, 14, 9, '#ffe09c', 0.4)
      rod(c, [30, -34, 42, -42], 1.2, '#7a5040')
      poly(c, [33, -36, 43, -43, 47, -25, 37, -18], '#d8443c', 0.5)
      poly(c, [35, -29, 45, -36, 46, -31, 36, -24], '#f4c84c', 0)
      bear(c, 41, -24, 0.4, '#2c2430')
    },
    // Lauben: a vaulted cellar shop, wheels of cheese on shelves, a lamp on a chain
    (c) => {
      box(c, -48, -54, 96, 54, '#a8a488')
      for (const x of [-24, 24]) {
        arch(c, x, -24, 21, 22, '#e0dcb8', 0.6)
        flat(c, x - 21, -24, 42, 24, '#e0dcb8')
        arch(c, x, -22, 18, 19, '#5c4c54', 0.4)
        flat(c, x - 18, -22, 36, 22, '#5c4c54')
        dot(c, x, -29, 9, 'rgba(255,214,130,0.2)')
        rod(c, [x, -41, x, -33], 0.8, '#d8c094', false)
        box(c, x - 2.4, -33, 4.8, 6, '#ffe09c', 0.4)
      }
      for (const y of [-14, -4]) flat(c, -41, y, 34, 1.8, '#b88458')
      for (const [x, y] of [[-35, -17.6], [-24, -17.6], [-13, -17.6], [-35, -7.6], [-24, -7.6], [-13, -7.6]] as const) {
        orb(c, x, y, 4.8, 3.6, '#f0c050', 0.5)
        dot(c, x + 1, y - 0.6, 0.8, '#c88c30')
        dot(c, x - 2, y + 0.8, 0.6, '#c88c30')
      }
      box(c, 12, -13, 24, 13, '#8a5640', 0.5)
      for (const [x, col] of [[15, '#d8443c'], [20, '#f0c050'], [25, '#6c9c58'], [30, '#4878b0']] as const) box(c, x, -20, 4, 7, col, 0.3)
      box(c, -52, -58, 104, 5, '#e0dcb8', 0.5)
      flowers(c, -40, -60, 28, ['#ec4438', '#f8786c'])
      flowers(c, 12, -60, 28, ['#ec4438', '#f8786c'])
    },
    // the Minster: traceried tower foot with a deep portal, pinnacles and rose glass
    (c) => {
      box(c, -40, -36, 80, 36, '#a8b090')
      for (const x of [-34, -21, 15, 28]) {
        arch(c, x + 3, -22, 3.4, 5, '#5c7ca0', 0.4)
        flat(c, x - 0.4, -22, 6.8, 14, '#5c7ca0')
        flat(c, x + 2.6, -26, 0.9, 18, '#dce0bc')
      }
      box(c, -14, -72, 28, 72, '#bcc4a0')
      for (const x of [-42, -14, 9, 37]) {
        const h = Math.abs(x + 2.5) < 13 ? 76 : 42
        box(c, x, -h, 5, h, '#d0d6b4', 0.5)
        poly(c, [x - 1, -h, x + 2.5, -h - 9, x + 6, -h], '#d0d6b4', 0.4)
      }
      orb(c, 0, -46, 8, 8, '#dce0bc', 0.5)
      for (let k = 0; k < 8; k++) dot(c, Math.cos(k * 0.785) * 4.8, -46 + Math.sin(k * 0.785) * 4.8, 1.9, ['#5c7ca0', '#d86058', '#f0c454'][k % 3])
      dot(c, 0, -46, 2.2, '#f0c454')
      poly(c, [-9, -30, 0, -40, 9, -30], '#dce0bc', 0.4)
      arch(c, 0, -20, 8, 11, '#8c9478', 0.5)
      flat(c, -8, -20, 16, 20, '#8c9478')
      arch(c, 0, -17, 5.4, 8, '#7a4838', 0.4)
      flat(c, -5.4, -17, 10.8, 17, '#7a4838')
      flat(c, -0.5, -24, 1, 24, '#4c2c30')
      for (const [x, y] of [[-6, -62], [0, -64], [6, -62]] as const) {
        arch(c, x, y, 2, 3, '#54606c', 0.3)
        flat(c, x - 2, y, 4, 7, '#54606c')
      }
    },
    // Nydegg: a stone bridge stepping over the turquoise river, the toll house, a small church spire
    (c) => {
      flat(c, -54, -7, 108, 7, '#4cb4ac')
      for (const [x, y, w] of [[-48, -5, 22], [-14, -2.6, 26], [18, -5, 28]] as const) flat(c, x, y, w, 1, 'rgba(236,255,246,0.8)')
      poly(c, [-54, -30, -10, -36, 40, -32, 54, -26, 54, -6, -54, -6], '#a8b090')
      for (const [x, rx, ry] of [[-34, 11, 14], [-4, 15, 20], [28, 12, 15]] as const) {
        arch(c, x, -6, rx + 2.4, ry + 2.4, '#d0d6b4', 0.4)
        arch(c, x, -6, rx, ry, '#7cccc4', 0.3)
      }
      rod(c, [-54, -31, -10, -37, 40, -33, 54, -27], 2.4, '#dce0bc')
      box(c, 14, -58, 22, 24, '#e4d8b4', 0.6)
      poly(c, [10, -57, 25, -70, 40, -57], '#b86450')
      for (const x of [17, 27]) box(c, x, -52, 5, 7, '#6c8098', 0.4)
      flowers(c, 15, -43, 20, ['#ec4438', '#f8786c'])
      box(c, -40, -56, 11, 24, '#bcc4a0', 0.6)
      poly(c, [-42, -56, -34.5, -80, -27, -56], '#b86450')
      dot(c, -34.5, -80, 1.2, '#f0c454')
      orb(c, -34.5, -49, 3, 3, '#fff4dc', 0.4)
    },
    // Bear Park: the round old pit wall and its little tower, green slope with a bathing pool, a mother and cub
    (c) => {
      poly(c, [-54, 0, -50, -24, -20, -36, 10, -26, 54, -14, 54, 0], '#84b464')
      for (const [x, y] of [[-44, -14], [-26, -26], [2, -22], [34, -14], [-10, -10]] as const) poly(c, [x - 3, y, x - 1, y - 4, x, y - 1, x + 2, y - 4.4, x + 3, y], '#a8d07c', 0)
      box(c, -48, -52, 32, 32, '#bcc4a0', 0.6)
      poly(c, [-52, -51, -40, -66, -24, -66, -12, -51], '#b86450')
      for (const x of [-43, -27]) box(c, x, -45, 7, 9, '#6c8098', 0.4)
      arch(c, -32, -28, 4, 5, '#6c4438', 0.4)
      flat(c, -36, -28, 8, 8, '#6c4438')
      poly(c, [8, -4, 14, -9, 40, -9, 48, -4, 40, -0.6, 14, -0.6], '#6cc8c8', 0.4)
      flat(c, 18, -7, 14, 0.9, '#dcf8f4')
      bear(c, -3, -3, 1.5, '#8a5a3c')
      bear(c, 15, -8, 0.9, '#a06c48', -1)
      for (let k = 0; k < 5; k++) rod(c, [22 + k * 7, -16 + k * 0.7, 22 + k * 7, -25 + k * 0.7], 1.3, '#a87850')
      rod(c, [20, -23, 52, -20], 1.3, '#a87850')
    },
    // Rose Garden: open pavilion on the wall, hedges and roses, the roofs of the town in the distance
    (c) => {
      box(c, -52, -10, 104, 10, '#a46458')
      for (let x = -50; x < 44; x += 9) flat(c, x, -6, 8, 0.8, '#6c3440')
      box(c, -54, -13, 108, 3.4, '#e4e0c4', 0.4)
      for (const x of [-24, -9, 6, 21]) box(c, x, -48, 3.4, 35, '#f4f0dc', 0.5)
      poly(c, [-33, -47, 0, -66, 33, -47], '#b86450')
      box(c, -31, -49, 62, 3.4, '#f4f0dc', 0.4)
      orb(c, 0, -67, 2, 2, '#f0c454', 0.4)
      box(c, -16, -22, 32, 2.6, '#c08850', 0.4)
      for (const x of [-46, -37, 32, 41]) {
        orb(c, x + 2, -18, 7, 6.4, '#5c9450', 0.4)
        for (const [dx, dy, col] of [[-2, -20, '#f06888'], [4, -22, '#fff0e8'], [6, -16, '#e83c54'], [0, -15, '#fbb4c0']] as const) orb(c, x + dx, dy, 2, 1.8, col, 0.3)
      }
      for (const [x, y] of [[-24, -36], [24, -40], [-23, -28], [23, -30], [-22, -44]] as const) {
        orb(c, x, y, 3, 2.6, '#5c9450', 0.2)
        dot(c, x + 0.8, y - 0.6, 1.4, '#f06888')
      }
    },
    // square: the bears' parade: crowned, with drum, sword and flag, riding the brass ring under the golden cock; clear of the ledge's left edge
    (c) => {
      c.translate(16, 0)
      c.scale(0.87, 0.87)
      box(c, -40, -58, 80, 58, '#5c5468', 0.6)
      for (const x of [-37, 31]) box(c, x, -56, 6, 56, '#7c7084', 0.4)
      box(c, -44, -63, 88, 6, '#e8b848', 0.5)
      orb(c, 0, -38, 15.4, 15.4, '#f0c454')
      orb(c, 0, -38, 12.6, 12.6, '#38588c', 0.4)
      for (let k = 0; k < 12; k++) dot(c, Math.cos(k * 0.5236) * 9.8, -38 + Math.sin(k * 0.5236) * 9.8, k % 3 ? 0.8 : 1.4, '#fbecc4')
      rod(c, [0, -38, 2, -46], 1.4, '#fbecc4', false)
      rod(c, [0, -38, 6, -35], 1.4, '#fbecc4', false)
      dot(c, 0, -38, 1.6, '#f0c454')
      box(c, -46, -5, 92, 5, '#e8b848', 0.5)
      ;[-34, -18, 18, 34].forEach((x, k) => {
        bear(c, x, -5, 0.86, ['#8a5a3c', '#a06c48', '#7c5038', '#a06c48'][k])
        poly(c, [x - 3, -20, x - 3.4, -24, x - 1.4, -22, x, -25, x + 1.4, -22, x + 3.4, -24, x + 3, -20], '#f0c454', 0.3)
      })
      orb(c, -28, -10, 3.4, 3, '#d8443c', 0.4)
      rod(c, [26, -8, 26, -28], 1, '#c8d0d8')
      poly(c, [26, -28, 34, -26, 26, -22.6], '#d8443c', 0.3)
      bear(c, 0, -5, 1, '#8a5a3c')
      orb(c, 0, -67, 4, 3.4, '#f4c84c', 0.4)
      poly(c, [-3, -68, -9, -74, -7, -66], '#d8443c', 0.4)
      poly(c, [3, -69, 6, -72, 6.6, -68], '#f4c84c', 0.3)
    },
  ],
}

/** a luzzu on its keel: bow to the right (`s` 1), banded hull, painted eye */
const luzzu = (c: Ctx, x: number, y: number, q: number, s: number, hull: string, band: string) => {
  const P = (...v: number[]) => v.map((n, i) => (i % 2 ? y - n * q : x + s * n * q))
  poly(c, P(-22, 13, -12, 8, 2, 7, 14, 9.6, 21, 14, 18, 3, 12, 0, -14, 0, -19, 4), hull, 0.7)
  rod(c, P(-20.6, 9.6, -12, 5.4, 2, 4.4, 13, 6.4, 19.4, 9.6), 1.9 * q, band, false)
  rod(c, P(-22, 13, -12, 8, 2, 7, 14, 9.6, 21, 14), 1.4 * q, '#fbf0dc', false)
  rod(c, P(18.6, 4, 20.8, 14, 23.4, 20), 2.1 * q, '#d8443c')
  rod(c, P(-20, 6, -22.4, 16), 1.8 * q, '#d8443c')
  orb(c, x + s * 14.4 * q, y - 7.4 * q, 2.4 * q, 2 * q, '#fffaf0', 0.2)
  dot(c, x + s * 14.9 * q, y - 7.4 * q, 1.1 * q, '#28345c')
}

/** an old garrison gun on a stepped carriage, muzzle up to the right */
const cannon = (c: Ctx, x: number, y: number, q: number, tilt: number) => {
  c.save()
  c.translate(x, y)
  c.scale(q, q)
  c.save()
  c.translate(-2, -13)
  c.rotate(-tilt)
  poly(c, [-11, -4.6, 18, -2.8, 18, 2.8, -11, 4.6], '#5c6478', 0.6)
  for (const [k, h] of [[-11, 5], [-3, 4.4], [6, 3.9], [17, 3.8]] as const) box(c, k, -h, 2.6, h * 2, '#747c90', 0.3)
  dot(c, 19.4, 0, 1.6, '#282c3c')
  orb(c, -13.4, 0, 2.4, 2.4, '#747c90', 0.3)
  c.restore()
  poly(c, [-17, -4, -17, -9, -11, -9, -11, -12, -4, -12, -4, -15, 3, -15, 8, -4], '#a8703c', 0.6)
  orb(c, -11, -3.4, 3.8, 3.8, '#8c5830', 0.4)
  orb(c, 4, -3.4, 3.8, 3.8, '#8c5830', 0.4)
  for (const d of [-11, 4]) dot(c, d, -3.4, 1.2, '#f0c454')
  c.restore()
}

/** a timber balcony closed in with glass, on stone corbels */
const gallarija = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  for (const d of [0.18, 0.72]) poly(c, [x + w * d, y + h, x + w * d + 3.4, y + h, x + w * d + 2.4, y + h + 4.4], '#e0c090', 0.3)
  box(c, x, y, w, h, col, 0.5)
  poly(c, [x - 1.6, y + 0.4, x + 1, y - 3, x + w - 1, y - 3, x + w + 1.6, y + 0.4], col, 0.4)
  poly(c, [x - 0.8, y - 0.2, x + 1.4, y - 2.6, x + w - 1.4, y - 2.6, x + w + 0.8, y - 0.2], warm(col), 0)
  const n = Math.round(w / 5)
  const g = (w - 2) / n
  for (let k = 0; k < n; k++) flat(c, x + 1.6 + k * g, y + 2, g - 1.2, h * 0.46, '#c8e4f0')
  flat(c, x + 0.8, y + h * 0.66, w - 1.6, 0.9, warm(col))
}

const valletta: CityScenes = {
  // pastizzi window: trays of diamond pastries, a stack of cups, ftira rings on a rail
  s: (c) => {
    box(c, -28, -17, 56, 17, '#3c80b8')
    for (let k = 0; k < 4; k++) box(c, -25 + k * 13, -14, 11, 11, k % 2 ? '#f0c04c' : '#58a0d0', 0.4)
    box(c, -31, -20, 62, 3.6, '#fbecd0')
    for (const x of [-28, 28]) rod(c, [x, -20, x, -54], 1.8, '#d8443c')
    rod(c, [-28, -47, 28, -47], 1.3, '#d8443c')
    for (const x of [-20, -8, 4, 16]) {
      rod(c, [x, -47, x, -43], 0.8, '#8c5a40', false)
      orb(c, x, -38.6, 4.6, 4.6, '#e0a058', 0.4)
      dot(c, x, -38.6, 1.7, '#94542c')
    }
    for (const [y, x0, n] of [[-20, -26, 5], [-24.4, -23, 4]] as const) for (let k = 0; k < n; k++) {
      const x = x0 + k * 6.4 + 3
      poly(c, [x - 4.2, y - 2, x, y - 5.6, x + 4.2, y - 2, x, y], '#f0b858', 0.4)
      rod(c, [x - 2.2, y - 2.6, x + 2, y - 2.8], 0.6, '#b87030', false)
    }
    box(c, 10, -31, 14, 11, '#c8ccd8', 0.6)
    flat(c, 12, -28, 10, 3.4, '#5c6478')
    for (const x of [12.6, 17, 21.4]) box(c, x - 1.6, -35, 3.2, 4, '#fff8ec', 0.3)
    awning(c, -34, -61, 68, 9, '#e0a02c', '#fff6e0', 8)
  },
  // lamp: iron bracket lantern on a stepped limestone foot
  l: (c) => {
    box(c, -6, -4, 12, 4, '#dcb478', 0.5)
    box(c, -4.4, -8, 8.8, 4, '#ecc88c', 0.5)
    ironPost(c, '#34505c')
    lanternHead(c, '#34505c', '#ffe09c')
    orb(c, 0, -24, 1.9, 1.9, '#e0a83c', 0.3)
  },
  t: [
    // Upper Barrakka: a bitter-orange tree in a carved stone tub
    (c) => {
      poly(c, [-11, -12, 11, -12, 8, 0, -8, 0], '#ecc88c', 0.6)
      box(c, -12.4, -14.6, 24.8, 3.4, '#fbe4b4', 0.5)
      rod(c, [0, -14, 0.6, -30], 2.6, '#8c5c40')
      crown(c, [[-8, -34, 8.6], [8, -34, 8.6], [0, -42, 9.6], [0, -31, 7.6]], '#4c9458')
      for (const [x, y] of [[-10, -34], [-3, -42], [6, -40], [11, -33], [1, -32], [-5, -28]] as const) orb(c, x, y, 2.3, 2.3, '#f49434', 0.3)
    },
    // St Elmo: a stone watch box with a carved eye, on the rampart
    (c) => {
      box(c, -14, -10, 28, 10, '#d8bc98', 0.6)
      poly(c, [-10, -10, -8.6, -34, 8.6, -34, 10, -10], '#ecd4ac', 0.6)
      box(c, -11, -36.6, 22, 3.4, '#fbeccc', 0.5)
      arch(c, 0, -36.6, 9, 9, '#dcc09c', 0.6)
      orb(c, 0, -47, 2.2, 2.2, '#fbeccc', 0.4)
      flat(c, -2.4, -20, 4.8, 9, '#5c4c5c')
      arch(c, 0, -20, 2.4, 2.6, '#5c4c5c', 0)
      poly(c, [-6, -28, 0, -31.4, 6, -28, 0, -25], '#fffaf0', 0.3)
      dot(c, 0, -28, 1.8, '#3c6ca4')
      dot(c, 0, -28, 0.8, '#28204c')
    },
    // Strait Street: a cafe table, two chairs and a trumpet left on a barrel
    (c) => {
      rod(c, [-10, 0, -10, -13], 1.6, '#5c4048')
      box(c, -19, -15.4, 18, 2.4, '#3c80b8', 0.4)
      for (const [x, s] of [[-22, 1], [2, -1]] as const) {
        rod(c, [x, -17, x + s * 1, -8, x + s * 6, -8, x + s * 6, 0], 1.2, '#d8443c')
        rod(c, [x + s * 1, -8, x, 0], 1.2, '#d8443c')
      }
      for (const x of [-14, -7]) box(c, x, -19, 3, 3.6, '#fff8ec', 0.3)
      orb(c, 17, -9, 7.4, 9, '#a86c40')
      for (const y of [-13.6, -4.4]) rod(c, [10.6, y, 17, y + 1, 23.4, y], 1.5, '#5c5468')
      rod(c, [10, -21, 22, -21], 1.6, '#f0c040')
      poly(c, [22, -23, 27, -26, 27, -16, 22, -19], '#f0c040', 0.4)
      rod(c, [13, -21, 13, -18, 19, -18, 19, -21], 1.2, '#f0c040')
      for (const x of [14.6, 16.4, 18.2]) rod(c, [x, -21, x, -23.4], 0.8, '#c08c28', false)
    },
    // Grand Harbour: a small luzzu on trestles
    (c) => {
      for (const x of [-12, 11]) for (const s of [-1, 1]) rod(c, [x, -9, x + s * 4, 0], 1.6, '#8c5c40')
      luzzu(c, 0, -7, 0.94, 1, '#3c80c4', '#f4c84c')
      box(c, -10, -20, 11, 7, '#fbecd0', 0.4)
      box(c, -11.4, -22, 13.8, 2.4, '#d8443c', 0.3)
    },
    // St John's: a tall gilt candlestand with a crimson banner of the eight-pointed star
    (c) => {
      box(c, -10, -3, 20, 3, '#c0883c', 0.5)
      rod(c, [0, -3, 0, -52], 2, '#e8b444')
      for (const y of [-14, -26, -38]) orb(c, 0, y, 2.6, 2, '#f4cc64', 0.3)
      rod(c, [-9, -48, 9, -48], 1.6, '#e8b444')
      poly(c, [-8, -47, 8, -47, 8, -24, 0, -19, -8, -24], '#b83040', 0.6)
      const S: number[] = []
      for (let k = 0; k < 16; k++) S.push(Math.cos(k * 0.3927) * (k % 2 ? 2.8 : 5.6), -35 + Math.sin(k * 0.3927) * (k % 2 ? 2.8 : 5.6))
      poly(c, S, '#fff6e4', 0)
      for (const x of [-9, 0, 9]) {
        box(c, x - 1.3, x ? -54 : -58, 2.6, 6, '#fff6e4', 0.3)
        orb(c, x, x ? -56 : -60, 1.2, 2, '#ffd060', 0)
      }
    },
    // the aqueduct: a prickly pear on a dry wall
    (c) => {
      for (let k = 0; k < 5; k++) box(c, -21 + k * 8.4, -7, 8, 7, k % 2 ? '#e0b878' : '#ecc88c', 0.4)
      for (let k = 0; k < 4; k++) box(c, -17 + k * 8.4, -12.6, 8, 6, k % 2 ? '#ecc88c' : '#d8ac6c', 0.4)
      for (const [x, y, a, b] of [[0, -20, 5.4, 7.6], [-8, -29, 4.8, 6.6], [7, -30, 5, 7], [-3, -39, 4.4, 6], [13, -39, 4, 5.4], [-14, -37, 3.8, 5]] as const) {
        orb(c, x, y, a, b, '#6ca45c', 0.5)
        for (const [dx, dy] of [[-1.6, -2], [1.6, 0], [-0.6, 2.4]] as const) dot(c, x + dx, y + dy, 0.5, '#dcecb0')
      }
      for (const [x, y] of [[-4, -45.4], [-1, -45.6], [13, -45], [-15, -42.4], [9, -37], [-11, -35.6]] as const) orb(c, x, y, 1.5, 1.9, '#e4583c', 0.2)
    },
    // square: a small saluting gun on its carriage
    (c) => cannon(c, 2, 0, 1.1, 0.42),
  ],
  z: [
    // Upper Barrakka: the arcade, flowers and a fountain, the harbour behind its arches
    (c) => {
      flat(c, -50, -50, 100, 42, '#7cbce0')
      flat(c, -50, -22, 100, 14, '#3c84c0')
      for (const [x, w] of [[-44, 14], [-14, 18], [22, 16]] as const) flat(c, x, -19, w, 1, '#d4f0fa')
      for (let k = 0; k < 4; k++) {
        const x = -37.5 + k * 25
        c.beginPath()
        c.moveTo(x - 12.5, -56)
        c.lineTo(x + 12.5, -56)
        c.lineTo(x + 12.5, -8)
        c.lineTo(x + 8.4, -8)
        c.lineTo(x + 8.4, -34)
        c.ellipse(x, -34, 8.4, 11, 0, 0, Math.PI, true)
        c.lineTo(x - 8.4, -8)
        c.lineTo(x - 12.5, -8)
        c.closePath()
        c.fillStyle = '#ecc88c'
        c.fill()
        c.lineWidth = 0.9
        c.strokeStyle = '#7c4c38'
        c.stroke()
        flat(c, x - 12, -34, 1.4, 26, '#fbe4b4')
        box(c, x - 13.2, -36, 5, 2.4, '#fbe4b4', 0.3)
        box(c, x + 8.2, -36, 5, 2.4, '#fbe4b4', 0.3)
      }
      box(c, -53, -61, 106, 5.6, '#fbe4b4', 0.5)
      box(c, -53, -9, 106, 9, '#e0b878', 0.5)
      flowers(c, -48, -10, 30, ['#e84c88', '#f88cb4'])
      flowers(c, 18, -10, 30, ['#e84c88', '#f4c84c'])
      poly(c, [-12, -6, 12, -6, 9, 0, -9, 0], '#fbe4b4', 0.5)
      rod(c, [0, -6, 0, -15], 2.4, '#ecc88c')
      orb(c, 0, -16, 6, 2.2, '#fbe4b4', 0.4)
      for (const s of [-1, 1]) rod(c, [0, -19, s * 5, -20, s * 8, -8], 0.9, '#d4f0fa', false)
    },
    // Fort St Elmo: a star bastion corner, watch boxes, gate and flag
    (c) => {
      poly(c, [-52, 0, -44, -36, 44, -36, 52, 0], '#dcbc90', 0.7)
      poly(c, [4, -35, 44, -35, 51, -0.6, 8, -0.6], '#c8a27c', 0)
      rod(c, [-45, -36, 45, -36], 2.6, '#fbe8c4')
      for (let q = 0; q < 3; q++) for (const s of [-1, 1]) flat(c, s < 0 ? -45 : 8, -28 + q * 9, s < 0 ? 46 : 38, 0.8, 'rgba(110,70,60,0.3)')
      for (const x of [-41, 41]) {
        box(c, x - 5, -52, 10, 15, '#ecd0a0', 0.6)
        arch(c, x, -52, 6, 6.6, '#dcbc90', 0.5)
        flat(c, x - 1.2, -48, 2.4, 6, '#5c4c5c')
        orb(c, x, -59.4, 1.4, 1.4, '#fbe8c4', 0.3)
      }
      for (const x of [-30, -20, 14, 24]) box(c, x, -42, 7, 6, '#ecd0a0', 0.4)
      box(c, 18, -22, 18, 22, '#fbe8c4', 0.5)
      arch(c, 27, -14, 6, 6, '#6c4438', 0.4)
      flat(c, 21, -14, 12, 14, '#6c4438')
      for (const x of [24, 27, 30]) flat(c, x - 0.3, -19, 0.7, 19, '#e0a83c')
      rod(c, [-25, -42, -25, -78], 1.3, '#8c5c40')
      poly(c, [-25, -78, -15, -77, -15, -66, -25, -67], '#fff6e8', 0.3)
      poly(c, [-15, -77, -5, -79, -5, -68, -15, -66], '#d8344c', 0.4)
    },
    // Strait Street: two tall houses, stacked coloured balconies, a stepped lane between
    (c) => {
      for (let k = 0; k < 6; k++) box(c, -11, -5 - k * 5, 22, 5.4, k % 2 ? '#dcb884' : '#ecc88c', 0.2)
      flat(c, -11, -80, 22, 46, '#8cc4e4')
      box(c, -52, -76, 41, 76, '#ecc88c', 0.7)
      box(c, 11, -82, 41, 82, '#e4bc80', 0.7)
      box(c, -53.6, -79, 44, 3.6, '#fbe4b4', 0.4)
      box(c, 9.4, -84, 44, 3.2, '#fbe4b4', 0.4)
      gallarija(c, -46, -67, 24, 14, '#3c8c64')
      gallarija(c, -46, -43, 24, 14, '#d8443c')
      gallarija(c, 23, -71, 24, 14, '#3c74b8')
      gallarija(c, 23, -46, 24, 14, '#e0a02c')
      for (const [x, y] of [[-18.6, -66], [-18.6, -42], [13.6, -70], [13.6, -45]] as const) {
        flat(c, x, y, 5, 10, '#5c6c88')
        flat(c, x - 0.8, y - 1.4, 6.6, 1.4, '#fbe4b4')
      }
      for (const [x, col] of [[-39, '#3c74b8'], [28, '#b03c50']] as const) {
        box(c, x, -19, 11, 19, col, 0.5)
        flat(c, x + 5, -19, 0.9, 19, '#fbe4b4')
        dot(c, x + 7.4, -9, 0.9, '#f0c454')
      }
      box(c, -24, -17, 9, 9, '#5c6c88', 0.3)
      box(c, 42, -17, 7, 9, '#5c6c88', 0.3)
      rod(c, [-11, -56, 0, -52, 11, -57], 0.7, '#7c5c50', false)
      for (const [x, y, col] of [[-7, -54.4, '#fff6e8'], [-1, -52.4, '#e86c5c'], [5, -54, '#f4c84c']] as const) box(c, x - 2, y, 4.4, 6, col, 0.2)
    },
    // Grand Harbour: three luzzu boats at the quay, their nets drying on poles
    (c) => {
      flat(c, -54, -12, 108, 12, '#3c84c0')
      for (const [x, y, w] of [[-50, -3, 20], [-16, -2, 22], [20, -3.4, 26]] as const) flat(c, x, y, w, 1, '#c8ecfa')
      for (const x of [-46, 0, 46]) rod(c, [x, -10, x, -52], 1.8, '#8c5c40')
      rod(c, [-46, -50, -23, -44, 0, -50, 23, -44, 46, -50], 1.1, '#e8d0a0', false)
      for (let k = 0; k < 13; k++) rod(c, [-42 + k * 7, -47 + (k % 4 === 2 ? 2 : 0), -40 + k * 7, -26], 0.7, '#e8d0a0', false)
      for (const y of [-42, -36, -30]) rod(c, [-44, y, -22, y + 3, 0, y, 22, y + 3, 44, y], 0.7, '#e8d0a0', false)
      for (let k = 0; k < 7; k++) orb(c, -39 + k * 13, -26, 1.9, 1.9, k % 2 ? '#f4c84c' : '#e4583c', 0.2)
      luzzu(c, 24, -9, 1.1, 1, '#d8504c', '#4ca48c')
      box(c, 14, -23, 13, 7, '#fbecd0', 0.4)
      box(c, 12.4, -25.4, 16.4, 2.6, '#3c80c4', 0.3)
      luzzu(c, -24, -5, 1.2, -1, '#3c80c4', '#f4c84c')
      box(c, -30, -20.6, 14, 7.6, '#fbecd0', 0.4)
      box(c, -31.6, -23, 17.4, 2.8, '#d8443c', 0.3)
    },
    // St John's: plain front, twin bell towers with clocks, a rich door
    (c) => {
      box(c, -26, -48, 52, 48, '#e4bc80', 0.6)
      poly(c, [-18, -48, 0, -60, 18, -48], '#fbe4b4', 0.5)
      dot(c, 0, -52.4, 2.4, '#5c6c88')
      for (const s of [-1, 1]) {
        const x = s * 34
        box(c, x - 11, -66, 22, 66, '#ecc88c', 0.6)
        for (const y of [-46, -24]) box(c, x - 12.4, y, 24.8, 2.4, '#fbe4b4', 0.4)
        arch(c, x, -57, 4, 4.6, '#5c6c88', 0.3)
        flat(c, x - 4, -57, 8, 9, '#5c6c88')
        orb(c, x, -53, 2.4, 2.8, '#e0a83c', 0.3)
        orb(c, x, -35, 5.4, 5.4, '#fff6e4', 0.4)
        rod(c, [x, -35, x, -39], 0.9, '#5c3c44', false)
        rod(c, [x, -35, x + 2.6, -34], 0.9, '#5c3c44', false)
        box(c, x - 13, -68.6, 26, 3.2, '#fbe4b4', 0.4)
        poly(c, [x - 10, -68.6, x, -84, x + 10, -68.6], '#d8a86c', 0.5)
      }
      box(c, -14, -28, 28, 28, '#fbe4b4', 0.5)
      for (const x of [-12.6, 9.6]) box(c, x, -26, 3.2, 26, '#ecc88c', 0.3)
      box(c, -16, -31, 32, 3.4, '#fbe4b4', 0.4)
      arch(c, 0, -18, 7.4, 6, '#94303c', 0.4)
      flat(c, -7.4, -18, 14.8, 18, '#94303c')
      flat(c, -0.5, -23.4, 1, 23.4, '#f0c454')
      for (const [x, y] of [[-4, -14], [4, -14], [-4, -7], [4, -7]] as const) dot(c, x, y, 1, '#f0c454')
      arch(c, 0, -38, 4, 4, '#5c6c88', 0.4)
      flat(c, -4, -38, 8, 5, '#5c6c88')
    },
    // the aqueduct: two tiers of round arches striding off, a small water tower at the end
    (c) => {
      for (let k = 0; k < 4; k++) {
        const x = -36 + k * 22
        c.beginPath()
        c.moveTo(x - 11, -52)
        c.lineTo(x + 11, -52)
        c.lineTo(x + 11, 0)
        c.lineTo(x + 7.6, 0)
        c.lineTo(x + 7.6, -26)
        c.ellipse(x, -26, 7.6, 11, 0, 0, Math.PI, true)
        c.lineTo(x - 7.6, 0)
        c.lineTo(x - 11, 0)
        c.closePath()
        c.fillStyle = k % 2 ? '#e4bc80' : '#ecc88c'
        c.fill()
        c.lineWidth = 0.9
        c.strokeStyle = '#7c4c38'
        c.stroke()
        flat(c, x - 10.4, -26, 1.2, 26, '#fbe4b4')
      }
      box(c, -49, -56, 91, 5, '#fbe4b4', 0.5)
      flat(c, -46, -57.4, 85, 1.4, '#8cd4ec')
      box(c, 36, -66, 18, 66, '#dcb078', 0.6)
      box(c, 34, -69, 22, 3.6, '#fbe4b4', 0.4)
      arch(c, 45, -69, 9, 8, '#ecc88c', 0.5)
      arch(c, 45, -17, 4, 4, '#5c6c88', 0.4)
      flat(c, 41, -17, 8, 9, '#5c6c88')
      rod(c, [45, -40, 45, -34, 43, -10], 1.4, '#c8ecfa', false)
      poly(c, [37, -7, 53, -7, 51, 0, 39, 0], '#fbe4b4', 0.4)
      for (const [x, y] of [[-47, 0], [-24, 0], [-3, 0], [19, 0]] as const) poly(c, [x - 4, y, x - 3, y - 5, x - 1, y - 1, x + 1, y - 6.4, x + 2, y - 1, x + 5, y - 4, x + 5, y], '#d8b450', 0.2)
    },
    // square: the saluting battery, two guns on a railed terrace over the sea
    (c) => {
      box(c, -53, -13, 106, 13, '#e4bc80', 0.5)
      for (let k = 0; k < 6; k++) flat(c, -50 + k * 17.4, -9, 13, 0.9, 'rgba(110,70,60,0.35)')
      box(c, -55, -16, 110, 3.6, '#fbe4b4', 0.4)
      rod(c, [0, -16, 0, -74], 1.7, '#fff6e8')
      orb(c, 0, -75, 1.8, 1.8, '#f0c454', 0.3)
      poly(c, [0, -73, 12, -71, 12, -56, 0, -58], '#fff6e8', 0.3)
      poly(c, [12, -71, 25, -74, 25, -59, 12, -56], '#d8344c', 0.4)
      for (const x of [-52, -14, 12, 52]) box(c, x - 1.4, -27, 2.8, 11, '#5c6478', 0.4)
      for (const [a, b] of [[-52, -14], [12, 52]] as const) rod(c, [a, -25, (a + b) / 2, -20.6, b, -25], 1.1, '#5c6478', false)
      cannon(c, -32, -16, 1.06, 0.3)
      cannon(c, 30, -16, 1.06, 0.62)
      for (const [x, y] of [[-6, -18.4], [-1, -18.4], [4, -18.4], [-3.4, -22], [1.6, -22], [-0.8, -25.6]] as const) orb(c, x, y, 2.4, 2.4, '#5c6478', 0.4)
    },
  ],
}

/** a flat spa cup with its hollow handle */
const spaCup = (c: Ctx, x: number, y: number, q: number, col = '#3c64b0') => {
  rod(c, [x + 3.4 * q, y - 1.4 * q, x + 6.4 * q, y - 3 * q, x + 5.6 * q, y - 8 * q, x + 7 * q, y - 10 * q], 1.7 * q, '#fffaf0')
  poly(c, [x - 4.4 * q, y - 8.4 * q, x + 4.4 * q, y - 8.4 * q, x + 3.6 * q, y, x - 3.6 * q, y], '#fffaf0', 0.4)
  flat(c, x - 4 * q, y - 6.4 * q, 8 * q, 1.4 * q, col)
  dot(c, x, y - 3 * q, 1.2 * q, col)
}

/** cut glass goblet */
const goblet = (c: Ctx, x: number, y: number, q: number, col: string) => {
  box(c, x - 3 * q, y - 1.2 * q, 6 * q, 1.2 * q, '#f0fafc', 0.2)
  rod(c, [x, y - 1 * q, x, y - 6 * q], 1.2 * q, '#f0fafc')
  poly(c, [x - 4 * q, y - 14 * q, x + 4 * q, y - 14 * q, x + 3 * q, y - 8 * q, x, y - 5.6 * q, x - 3 * q, y - 8 * q], col, 0.4)
  for (const d of [-1.6, 1.6]) poly(c, [x + d * q, y - 12 * q, x + (d + 0.9) * q, y - 10 * q, x + d * q, y - 8 * q, x + (d - 0.9) * q, y - 10 * q], '#f4fcff', 0)
}

/** a slim colonnade column */
export const pillar = (c: Ctx, x: number, y: number, h: number, w: number, col = '#f8ecd4') => {
  box(c, x - w / 2, y - h, w, h, col, 0.5)
  box(c, x - w * 0.8, y - h - 2.4, w * 1.6, 2.8, '#fffaee', 0.3)
  box(c, x - w * 0.75, y - 2.4, w * 1.5, 2.4, '#fffaee', 0.3)
}

const karlovyvary: CityScenes = {
  // spa cup and wafer stand: rows of spouted cups, round wafers in a rack
  s: (c) => {
    box(c, -28, -17, 56, 17, '#f0dcc0')
    for (let k = 0; k < 4; k++) box(c, -25 + k * 13, -14, 11, 11, k % 2 ? '#3c64b0' : '#fff6e4', 0.4)
    box(c, -31, -20, 62, 3.6, '#b87850')
    for (const x of [-28, 28]) rod(c, [x, -20, x, -54], 1.8, '#fff6e4')
    box(c, -26, -33.4, 30, 1.8, '#b87850', 0.2)
    ;['#3c64b0', '#d8584c', '#3c8c78'].forEach((col, k) => spaCup(c, -21 + k * 10, -20, 1, col))
    ;['#d8584c', '#3c64b0', '#e0a83c'].forEach((col, k) => spaCup(c, -21 + k * 10, -33.6, 0.94, col))
    for (const [x, y] of [[13, -26], [22, -26], [17.6, -33.6]] as const) {
      orb(c, x, y, 5.6, 5.6, '#ecb868', 0.4)
      dot(c, x, y, 3.6, '#fbdc9c')
      for (let k = 0; k < 5; k++) dot(c, x + Math.cos(k * 1.257) * 2, y + Math.sin(k * 1.257) * 2, 0.6, '#c0803c')
    }
    awning(c, -34, -61, 68, 9, '#3c64b0', '#fff8ec', 8)
  },
  // lamp: white cast-iron post with two globes
  l: (c) => {
    box(c, -4.6, -4, 9.2, 4, '#e8e4dc', 0.5)
    rod(c, [0, -4, 0, -40], 2.2, '#f4f0e8')
    for (const y of [-14, -27]) orb(c, 0, y, 2.4, 1.9, '#e0b050', 0.3)
    rod(c, [-9, -39, -9, -34, 0, -31, 9, -34, 9, -39], 1.5, '#f4f0e8')
    for (const x of [-9, 0, 9]) {
      orb(c, x, x ? -43 : -47, 4, 4.2, '#fff0bc', 0.3)
      box(c, x - 2, x ? -39.6 : -43.4, 4, 1.6, '#e0b050', 0.2)
    }
  },
  t: [
    // Mill Colonnade: a stone spring vase, warm water running from its spout
    (c) => {
      box(c, -11, -4, 22, 4, '#dccab0', 0.5)
      poly(c, [-6, -4, 6, -4, 4, -17, -4, -17], '#f0e0c4', 0.5)
      poly(c, [-14, -25, 14, -25, 8, -17, -8, -17], '#fbeed4', 0.6)
      flat(c, -12, -25, 24, 1.8, '#8cd4d0')
      rod(c, [0, -25, 0, -34], 3, '#e0b050')
      orb(c, 0, -36, 3.4, 3.4, '#f0c860', 0.4)
      for (const s of [-1, 1]) rod(c, [s * 2, -34, s * 7, -34, s * 8.6, -26], 1.4, '#c4f0ec', false)
      steam(c, -4, -38)
    },
    // Vridlo: a rust-crusted basin with a small bubbling jet
    (c) => {
      poly(c, [-20, 0, -18, -7, -11, -10, 11, -10, 18, -7, 20, 0], '#b86c4c', 0.6)
      for (const [x, w] of [[-14, 5], [-4, 7], [7, 6]] as const) poly(c, [x, -8, x + w, -8, x + w * 0.6, -1.4], '#e8a47c', 0)
      flat(c, -11, -11.4, 22, 2.6, '#8cd8d4')
      for (const [x, y, q] of [[0, -16, 4], [-2, -23, 3.6], [2.4, -29, 3.2], [-0.6, -35, 2.6], [1.6, -40, 1.8]] as const) orb(c, x, y, q, q * 1.1, '#d8f8f4', 0.2)
      steam(c, 5, -36)
      steam(c, -7, -26)
    },
    // Diana slope: a tall beech in autumn colour with a yellow walkers' signpost
    (c) => {
      rod(c, [-3, 0, -4, -26], 3.8, '#8c7470')
      crown(c, [[-14, -34, 9.4], [6, -34, 9.6], [-4, -46, 10.6], [-4, -31, 8.6]], '#d8984c')
      for (const [x, y] of [[-14, -38], [2, -46], [8, -32], [-8, -30]] as const) dot(c, x, y, 2.4, '#f4cc74')
      rod(c, [17, 0, 17, -26], 1.6, '#8c5c40')
      poly(c, [11, -26, 24, -26, 27, -23.4, 24, -21, 11, -21], '#f8d868', 0.3)
      poly(c, [23, -19.6, 12, -19.6, 9, -17.2, 12, -15, 23, -15], '#fff6e4', 0.3)
      for (const [x, col] of [[16, '#d8443c'], [18, '#3c64b0']] as const) flat(c, x, -24.6, 1.4, 2.4, col)
    },
    // Tepla: a white swan boat among reeds
    (c) => {
      flat(c, -22, -3, 44, 3, '#7cc4c0')
      poly(c, [-18, -3, -15, -14, 8, -14, 14, -9, 11, -3], '#fffaf0', 0.6)
      rod(c, [11, -9, 16, -18, 11, -26, 13, -33, 18, -33], 3.6, '#fffaf0')
      poly(c, [19, -34.6, 25, -31.6, 19, -31], '#f0943c', 0.3)
      dot(c, 17.4, -34, 0.9, '#2c2430')
      poly(c, [-16, -13, -21, -23, -9, -17, 0, -22, 2, -12], '#f0ece8', 0.4)
      for (const [x, h] of [[-23, 20], [-26, 14], [27, 16]] as const) {
        rod(c, [x, 0, x + 1, -h], 1.1, '#6c9c5c')
        rod(c, [x + 1, -h, x + 1, -h - 5], 2.4, '#8c5838')
      }
    },
    // Grandhotel Pupp: a brass luggage trolley with trunks and a hatbox
    (c) => {
      box(c, -18, -7, 36, 3, '#e8b850', 0.4)
      for (const x of [-14, 14]) orb(c, x, -2.6, 2.8, 2.8, '#5c4c58', 0.4)
      rod(c, [-16, -7, -16, -36, -10, -44, 10, -44, 16, -36, 16, -7], 1.8, '#f0c860')
      box(c, -13, -18, 26, 11, '#a04c50', 0.6)
      for (const x of [-9, 6]) flat(c, x, -18, 2.4, 11, '#e8c078')
      box(c, -10, -27, 18, 9, '#4c7c80', 0.6)
      flat(c, -2.4, -24, 4, 2, '#e8c078')
      orb(c, 0, -31, 6.4, 4.4, '#f4e0c0', 0.4)
      rod(c, [-6, -31, 6, -31], 1.4, '#a04c50', false)
    },
    // wafer bakery: a big round wafer iron on its stand
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 3, -16, s * 12, 0], 2.2, '#5c5468')
      rod(c, [-9, -5, 9, -5], 1.4, '#5c5468')
      orb(c, 0, -27, 14.4, 14.4, '#6c6478', 0.7)
      orb(c, 0, -27, 11.4, 11.4, '#f0bc6c', 0.4)
      for (let k = 0; k < 12; k++) dot(c, Math.cos(k * 0.5236) * 8.8, -27 + Math.sin(k * 0.5236) * 8.8, 0.9, '#b87838')
      for (const d of [-4, 0, 4]) {
        rod(c, [d, -33 + Math.abs(d) * 0.4, d, -21 - Math.abs(d) * 0.4], 0.8, '#c88c4c', false)
        rod(c, [-6 + Math.abs(d) * 0.4, -27 + d, 6 - Math.abs(d) * 0.4, -27 + d], 0.8, '#c88c4c', false)
      }
      rod(c, [12, -34, 23, -41], 2.6, '#8c5838')
      steam(c, -5, -42)
    },
    // square: a glassblower's bench with a glowing bubble on the pipe and goblets waiting
    (c) => {
      box(c, -21, -13, 28, 3.4, '#a87048', 0.5)
      for (const x of [-18, 2]) box(c, x, -10, 3, 10, '#8c5838', 0.4)
      goblet(c, -15, -13, 0.9, '#58a8c0')
      goblet(c, -6, -13, 0.9, '#c04c78')
      goblet(c, 3, -13, 0.9, '#e0a83c')
      for (const x of [14, 23]) rod(c, [x, 0, x, -18, x + (x < 18 ? -2 : 2), -21], 1.6, '#5c5468')
      rod(c, [2, -29, 27, -18], 1.6, '#c8d0dc')
      orb(c, -2, -31, 7.4, 7, '#ff9c4c', 0.3)
      dot(c, -3.6, -33, 3, '#ffe49c')
    },
  ],
  z: [
    // the Mill Colonnade: double row of columns under a balustrade with statues, a small spring inside
    (c) => {
      flat(c, -50, -50, 100, 47, '#a8988c')
      for (let k = 0; k < 7; k++) pillar(c, -42 + k * 14, -5, 40, 3, '#d8c8b0')
      box(c, -54, -5, 108, 5, '#ecdcc0', 0.4)
      poly(c, [-7, -14, 7, -14, 4, -8, -4, -8], '#fbeed4', 0.4)
      box(c, -3, -8, 6, 3, '#e8d4b4', 0.3)
      rod(c, [0, -14, 0, -20], 1.8, '#e0b050')
      steam(c, -2, -22)
      for (let k = 0; k < 6; k++) pillar(c, -47.5 + k * 19, -5, 43, 5.6)
      box(c, -54, -60, 108, 8, '#f4e6cc', 0.5)
      flat(c, -52, -57, 104, 1, '#c8b498')
      box(c, -55, -63, 110, 3.4, '#fff6e4', 0.4)
      for (let k = 0; k < 4; k++) {
        const x = -39 + k * 26
        poly(c, [x - 3.4, -63, x - 2.4, -73, x + 2.4, -73, x + 3.4, -63], '#ecdcc0', 0.4)
        orb(c, x, -75.6, 2.5, 2.7, '#f8ecd4', 0.4)
        rod(c, [x + 1.6, -71.6, x + (k % 2 ? 5 : -5), -75], 1.3, '#ecdcc0')
      }
    },
    // Vridlo: the great geyser under its glass hall
    (c) => {
      box(c, -48, -52, 96, 52, '#cce4e4', 0.5)
      for (let k = 0; k < 9; k++) flat(c, -48 + k * 12 - 0.6, -52, 1.2, 52, '#f8f4ec')
      for (const y of [-38, -22]) flat(c, -48, y, 96, 1.2, '#f8f4ec')
      box(c, -52, -57, 104, 6, '#f8f4ec', 0.5)
      poly(c, [-44, -57, -30, -68, 30, -68, 44, -57], '#9cc0c0', 0.5)
      poly(c, [-22, 0, -20, -8, -12, -12, 12, -12, 20, -8, 22, 0], '#b86c4c', 0.6)
      for (const [x, w] of [[-15, 6], [-3, 8], [9, 6]] as const) poly(c, [x, -10, x + w, -10, x + w * 0.6, -2], '#e8a47c', 0)
      for (const [x, y, q] of [[0, -18, 7], [-3, -28, 6.4], [3, -36, 5.6], [-1.6, -45, 5], [2.4, -53, 4.2], [0, -61, 3.2], [-7, -48, 2.4], [8, -44, 2.4], [-9, -36, 2], [10, -31, 2]] as const) orb(c, x, y, q, q * 1.1, '#e4fcf8', 0.2)
      steam(c, -16, -30)
      steam(c, 14, -38)
    },
    // Diana: the lookout tower in the trees and the funicular car on its slope
    (c) => {
      poly(c, [-54, 0, -54, -6, 8, -38, 54, -42, 54, 0], '#7ca45c', 0.5)
      crown(c, [[-44, -14, 7], [-34, -20, 7]], '#c88c48')
      crown(c, [[44, -46, 8], [51, -40, 7]], '#5c8c5c')
      box(c, 15, -72, 16, 34, '#ecdcc0', 0.6)
      for (const y of [-66, -54]) flat(c, 20.4, y, 5, 7, '#6c8094')
      box(c, 11, -75, 24, 3.6, '#fff6e4', 0.4)
      box(c, 16, -82, 14, 7, '#ecdcc0', 0.5)
      poly(c, [13, -81.4, 23, -90, 33, -81.4], '#b85c48', 0.4)
      rod(c, [-52, -5, 12, -38], 1.3, '#6c5450', false)
      rod(c, [-50, -1, 16, -35], 1.3, '#6c5450', false)
      poly(c, [-28, -20, 0, -34.6, 0, -50, -28, -36], '#d8503c', 0.6)
      for (let k = 0; k < 3; k++) poly(c, [-25 + k * 8.6, -32.4 - k * 4.5, -18.6 + k * 8.6, -35.8 - k * 4.5, -18.6 + k * 8.6, -28.4 - k * 4.5, -25 + k * 8.6, -25 - k * 4.5], '#d4f0f4', 0)
      rod(c, [-29, -37, 1, -52], 2, '#fff0d8')
    },
    // Tepla: an arched footbridge over the shallow stream, willow and pastel houses
    (c) => {
      for (const [x, w, h, col] of [[-50, 22, 50, '#f4d8a0'], [-28, 20, 58, '#f0c0b0'], [10, 22, 54, '#c4dcc4'], [32, 20, 48, '#c8d4e8']] as const) {
        box(c, x, -h, w, h - 7, col, 0.6)
        poly(c, [x - 1, -h, x + 4, -h - 8, x + w - 4, -h - 8, x + w + 1, -h], '#a87878', 0.4)
        for (let q = -h + 6; q < -26; q += 12) for (const d of [0.22, 0.62]) {
          flat(c, x + w * d - 0.8, q - 1, 5.6, 8.6, '#fffaf0')
          flat(c, x + w * d, q, 4, 7, '#6c8094')
        }
      }
      flat(c, -54, -8, 108, 8, '#88c8c0')
      for (const [x, y, w] of [[-50, -3, 18], [-20, -1.8, 24], [20, -3.6, 28]] as const) flat(c, x, y, w, 0.9, '#f0fcf8')
      poly(c, [-52, -10, -30, -19, 0, -23, 30, -19, 52, -10, 52, -4, 34, -4, 22, -11, 0, -15, -22, -11, -34, -4, -52, -4], '#dccab0', 0.5)
      rod(c, [-52, -19, -30, -28, 0, -32, 30, -28, 52, -19], 1.5, '#4c7480')
      for (let k = 0; k < 11; k++) {
        const x = -50 + k * 10
        const y = -10 - 13 * (1 - (x / 52) ** 2)
        rod(c, [x, y, x, y - 9], 1, '#4c7480', false)
      }
    },
    // Grandhotel Pupp: white palace front, twin cupolas, flags, a red carpet
    (c) => {
      box(c, -50, -52, 100, 52, '#f8ecd8', 0.6)
      poly(c, [-52, -52, -46, -61, 46, -61, 52, -52], '#8c98a4', 0.5)
      for (const y of [-46, -32]) {
        for (let k = 0; k < 5; k++) {
          flat(c, -20 + k * 9 - 0.8, y - 1, 6, 10, '#fffdf4')
          flat(c, -20 + k * 9, y, 4.4, 8, '#6c8094')
        }
        flat(c, -50, y + 11, 100, 1, '#d8c4a4')
      }
      for (const s of [-1, 1]) {
        const x = s * 38
        box(c, x - 12, -62, 24, 62, '#fff6e4', 0.6)
        for (const y of [-56, -42, -28]) for (const d of [-7.4, 3]) flat(c, x + d, y, 4.4, 8, '#6c8094')
        arch(c, x, -62, 12.4, 13, '#6c9cac', 0.6)
        box(c, x - 2.4, -80, 4.8, 6, '#fff6e4', 0.3)
        orb(c, x, -81, 2.6, 2.2, '#e0b050', 0.3)
        arch(c, x, -9, 5, 5, '#8c5c54', 0.4)
        flat(c, x - 5, -9, 10, 9, '#8c5c54')
      }
      box(c, -19, -21, 38, 3, '#e0b050', 0.4)
      for (const x of [-16, -6, 6, 16]) pillar(c, x, 0, 17, 2.4, '#fffaf0')
      flat(c, -5, -16, 10, 16, '#8c5c54')
      flat(c, -0.4, -16, 0.8, 16, '#f0c860')
      poly(c, [-5, -1.4, 5, -1.4, 9, 0, -9, 0], '#c03c48', 0.2)
      for (const [x, col] of [[-12, '#c03c48'], [0, '#3c64b0'], [12, '#c03c48']] as const) {
        rod(c, [x, -61, x, -74], 0.9, '#a88c60')
        poly(c, [x, -74, x + 8, -72.4, x, -68.6], col, 0.2)
      }
    },
    // the wafer bakery: shop front with a giant wafer sign, a rack of tins
    (c) => {
      box(c, -46, -56, 92, 56, '#f4d8a4', 0.6)
      box(c, -50, -61, 100, 6, '#a86048', 0.5)
      box(c, -40, -38, 34, 26, '#8c5848', 0.5)
      flat(c, -37, -35, 28, 20, '#fff0c4')
      for (const y of [-27, -17]) flat(c, -37, y, 28, 1.6, '#c08c5c')
      for (const [x, y] of [[-32, -22], [-23, -22], [-14, -22], [-28, -31], [-18, -31]] as const) {
        orb(c, x, y, 4, 4, '#ecb868', 0.3)
        dot(c, x, y, 2.4, '#fbdc9c')
      }
      box(c, 0, -34, 15, 34, '#4c7480', 0.6)
      flat(c, 3, -31, 9, 14, '#d4f0f4')
      dot(c, 12.4, -14, 1, '#f0c860')
      for (const [x, y, col] of [[21, 0, '#3c64b0'], [31, 0, '#c03c48'], [26, -11, '#e0b050']] as const) {
        box(c, x, y - 11, 10, 11, col, 0.5)
        flat(c, x + 1, y - 8, 8, 4, '#fff6e4')
      }
      awning(c, -43, -46, 60, 7, '#c03c48', '#fff6e4', 8)
      rod(c, [24, -52, 38, -52], 1.6, '#5c5468')
      rod(c, [31, -52, 31, -48], 1, '#5c5468', false)
      orb(c, 31, -39, 9.4, 9.4, '#ecb868', 0.5)
      orb(c, 31, -39, 7, 7, '#fbdc9c', 0.2)
      for (let k = 0; k < 8; k++) dot(c, 31 + Math.cos(k * 0.785) * 5, -39 + Math.sin(k * 0.785) * 5, 0.9, '#c0803c')
      box(c, 28, -75, 9, 14, '#a86048', 0.4)
      steam(c, 32, -76)
    },
    // square: the glass furnace, a round brick dome with a glowing mouth, shelves of coloured crystal
    (c) => {
      box(c, -52, -50, 26, 50, '#7c5040', 0.5)
      box(c, 28, -50, 24, 50, '#7c5040', 0.5)
      for (const x0 of [-52, 28]) for (const y of [-34, -17, 0]) {
        flat(c, x0 + 1, y - 1.6, x0 < 0 ? 24 : 22, 1.8, '#c08c5c')
        const S = ['#58a8c0', '#c04c78', '#e0a83c', '#5ca878', '#8c68b8']
        for (let k = 0; k < 3; k++) goblet(c, x0 + 5 + k * 7.4, y - 1.6, 0.86, S[(k + Math.abs(y / 17) * 2 + (x0 > 0 ? 1 : 0)) % 5])
      }
      arch(c, 0, -22, 25, 34, '#b8644c', 0.7)
      box(c, -25, -22, 50, 22, '#b8644c', 0.6)
      for (let y = -46; y < 0; y += 7.6) {
        const w = y > -22 ? 24 : 24 * Math.sqrt(Math.max(0, 1 - ((y + 22) / 34) ** 2))
        flat(c, -w, y, w * 2, 0.9, '#8c4438')
      }
      box(c, -7, -76, 14, 22, '#a05440', 0.5)
      box(c, -9, -78, 18, 3.4, '#d8886c', 0.4)
      arch(c, 0, -20, 11.6, 11.6, '#5c3438', 0.4)
      flat(c, -11.6, -20, 23.2, 10, '#5c3438')
      arch(c, 0, -19, 9, 9, '#ff9c4c', 0)
      flat(c, -9, -19, 18, 8, '#ff9c4c')
      arch(c, 0, -13.4, 6, 8, '#ffe49c', 0)
      box(c, -15, -11, 30, 3.4, '#d8886c', 0.4)
      for (const x of [-18, 18]) dot(c, x, -30, 2, '#ffc070')
    },
  ],
}

/** a snow-laden spruce: dark skirts, white on the sunny side */
const snowSpruce = (c: Ctx, x: number, y: number, h: number, col = '#3c7058') => {
  rod(c, [x, y, x, y - h * 0.3], 2, '#7a503c')
  for (let k = 0; k < 4; k++) {
    const w = h * (0.34 - k * 0.065)
    const q = y - h * 0.12 - h * 0.21 * k
    poly(c, [x - w, q, x, q - h * 0.34, x + w, q, x + w * 0.4, q + 1.4, x - w * 0.4, q + 1.4], col, 0.5)
    poly(c, [x - w * 0.94, q - 0.6, x, q - h * 0.33, x + w * 0.1, q - h * 0.16, x - w * 0.3, q - h * 0.1, x - w * 0.5, q - 1], '#fbfaff', 0)
  }
}

const oslo: CityScenes = {
  // waffle hatch: an iron open on the counter, a stack of heart waffles, jam and brown cheese, wool mittens on a line
  s: (c) => {
    box(c, -28, -17, 56, 17, '#b8443c')
    for (let x = -24; x < 28; x += 5) flat(c, x, -16, 0.8, 15, '#7c2230')
    for (const x of [-15, 0, 15]) poly(c, [x, -4, x - 4.4, -9, x - 2.2, -12, x, -10, x + 2.2, -12, x + 4.4, -9], '#fff4e4', 0.3)
    box(c, -31, -20, 62, 3.6, '#e8b478')
    for (const x of [-28, 28]) rod(c, [x, -20, x, -54], 1.8, '#8a5038')
    rod(c, [-28, -48, 0, -46, 28, -48], 0.8, '#f4e8d8')
    for (const [x, col] of [[-20, '#e4483c'], [-7, '#3c6cac'], [7, '#f4e8d8'], [20, '#4c8c68']] as const) {
      poly(c, [x - 3, -46, x + 3, -46, x + 3.4, -38, x, -35.6, x - 3.4, -38], col, 0.5)
      orb(c, x + 4, -41, 1.7, 2.3, col, 0.4)
      flat(c, x - 3, -44.6, 6, 1.6, '#fffaf0')
    }
    poly(c, [-24, -20, -23, -24, -9, -24, -8, -20], '#4a4458')
    poly(c, [-22, -25, -19, -35, -8, -33, -10, -24], '#4a4458')
    for (const [x, y] of [[-17, -30], [-13, -29.4]] as const) dot(c, x, y, 1.7, '#e8a44c')
    for (let k = 0; k < 4; k++) orb(c, 3, -21.6 - k * 2.6, 8, 1.9, k % 2 ? '#f0b45c' : '#dc9440', 0.4)
    poly(c, [-1, -30.4, 5, -31.4, 6, -28.6, 0, -28], '#c0804c', 0.4)
    box(c, 15, -27, 7, 7, '#d43c50', 0.5)
    box(c, 14.4, -29, 8.2, 2.4, '#fff4e4', 0.4)
    awning(c, -34, -62, 68, 9, '#3c5c94', '#f8f2ea', 8)
    poly(c, [-35, -62, -30, -66, -12, -65, 4, -67, 24, -65, 34, -62], '#ffffff', 0.3)
  },
  // lamp: dark cast post with a snow cap and a little twig wreath with berries
  l: (c) => {
    ironPost(c, '#34425c')
    lanternHead(c, '#34425c', '#ffdc94')
    poly(c, [-6, -41, 0, -45.6, 6, -41, 3, -40.4, -3, -40.4], '#ffffff', 0.3)
    for (let k = 0; k < 9; k++) dot(c, Math.cos(k * 0.7) * 5, -23 + Math.sin(k * 0.7) * 5, 1.7, k % 2 ? '#4c7c5c' : '#386450')
    for (const [x, y] of [[-3.8, -19.6], [4.4, -20.8], [0, -28]] as const) dot(c, x, y, 1.2, '#e4483c')
    poly(c, [-2, -18, -4, -13.6, 0, -16, 4, -13.6, 2, -18], '#e4483c', 0.4)
  },
  t: [
    // the pier: a rack of drying cod heads-down, a coil of rope, a gull-white buoy
    (c) => {
      for (const x of [-15, 15]) {
        rod(c, [x - 6, 0, x, -42], 1.8, '#9a6844')
        rod(c, [x + 6, 0, x, -42], 1.8, '#9a6844')
      }
      rod(c, [-19, -41, 19, -41], 2, '#b87c50')
      for (const x of [-11, -4, 3, 10]) {
        poly(c, [x, -40, x - 3, -30, x - 1.6, -20, x, -17, x + 1.6, -20, x + 3, -30], '#e8d0a8', 0.6)
        poly(c, [x, -40.6, x - 2.6, -44, x + 2.6, -44], '#d0b088', 0.5)
        rod(c, [x, -38, x, -21], 0.6, '#b08c64', false)
      }
      for (const [y, r] of [[-2, 8], [-5, 7], [-8, 5.6]] as const) orb(c, -3, y, r, 2.4, '#d8b070', 0.5)
      orb(c, 9, -5, 4.6, 5, '#e85040')
      flat(c, 4.8, -6, 8.4, 2, '#fffaf2')
    },
    // Akershus: a green cannon under snow with its pyramid of balls
    (c) => {
      poly(c, [-14, -4, -8, -14, 8, -14, 14, -4], '#8c5c44')
      poly(c, [-14, -18, 15, -24, 19, -23, 19, -17, 15, -16, -12, -12, -16, -14], '#5c8478')
      for (const x of [-7, 3, 13]) rod(c, [x, -19.4 - (x + 7) * 0.2, x, -13.4 - (x + 7) * 0.14], 1.4, '#94b8a4', false)
      dot(c, -16.6, -15.6, 2, '#5c8478')
      poly(c, [-12, -18.6, 0, -21.4, 12, -23.6, 11, -21.6, 0, -19.6, -10, -17], '#ffffff', 0)
      wheel(c, -6, 6.4, '#a87050')
      wheel(c, 8, 5, '#a87050')
      for (const [x, y] of [[-21, -2.6], [-26, -2.6], [-23.5, -7]] as const) orb(c, x, y, 2.6, 2.6, '#5a5468', 0.5)
    },
    // Opera: a steel and glass sail tilted on its raft (the fjord sculpture)
    (c) => {
      poly(c, [-20, 0, -16, -5, 16, -5, 21, 0], '#dce4ec')
      poly(c, [-14, -5, -7, -34, 2, -46, 4, -20, 0, -5], '#a8d0e4')
      poly(c, [0, -5, 4, -20, 2, -46, 13, -28, 15, -5], '#d4ecf4')
      poly(c, [-14, -5, -20, -20, -7, -34, -9, -16], '#7cacc8', 0.5)
      for (const p of [[-10, -12, 2, -30], [-6, -22, 3, -38], [6, -8, 10, -26], [3, -24, 12, -16]]) rod(c, p, 0.8, '#ffffff', false)
      flat(c, -15, -3.4, 30, 1, '#94a8bc')
    },
    // the mill river: a dipper perched above a tumbling race over a wooden sluice
    (c) => {
      box(c, -18, -22, 36, 4, '#8c5c40', 0.5)
      for (const x of [-16, 13]) box(c, x, -30, 3.4, 30, '#a87050', 0.5)
      poly(c, [-12, -18, 12, -18, 15, 0, -15, 0], '#8cc4dc', 0.3)
      for (const [x, x2] of [[-7, -9], [-1, -1.4], [5, 7]] as const) rod(c, [x, -17, x2, -3], 1.6, '#e8f8fc', false)
      for (const x of [-12, -6, 0, 6, 12]) dot(c, x, -1.8, 3, '#ffffff')
      orb(c, -4, -28, 4.6, 3.8, '#5a4a50')
      dot(c, -1.8, -27, 2.2, '#fffaf4')
      orb(c, 0, -31.4, 2.7, 2.6, '#5a4a50', 0.4)
      poly(c, [2.2, -32, 5.4, -31, 2.2, -30.4], '#e8a040', 0.3)
      dot(c, 0.9, -32, 0.6, '#ffffff')
      poly(c, [-8, -28, -12.6, -32, -8, -25.6], '#5a4a50', 0.4)
      rod(c, [-4, -24.6, -4, -22], 0.8, '#c08c5c', false)
    },
    // Vigeland: a round stone fountain basin on a bowed base, water veiling down
    (c) => {
      box(c, -16, -4, 32, 4, '#a4a09c')
      for (const s of [-1, 1]) poly(c, [s * 4, -4, s * 12, -4, s * 14, -13, s * 9, -22, s * 4, -20], '#b8b4ac')
      poly(c, [-20, -29, 20, -29, 14, -20, -14, -20], '#c8c4ba')
      flat(c, -20, -29.6, 40, 2, '#ecece2')
      for (const x of [-15, -9, -3, 3, 9, 15]) rod(c, [x, -28, x * 1.06, -7], 1.3, 'rgba(220,244,252,0.85)', false)
      for (const [x, h] of [[-3, 10], [0, 15], [3, 10]] as const) rod(c, [x * 0.4, -29, x, -29 - h, x * 2, -30], 1.2, '#e0f4fc', false)
      poly(c, [-20, -30, -14, -32, -8, -30], '#ffffff', 0.2)
    },
    // Frognerseteren: skis and poles stuck in a drift by a stack of birch logs
    (c) => {
      for (const [x, a, col] of [[-10, -0.05, '#e4483c'], [-5, 0.04, '#e4483c'], [4, -0.03, '#3c6cac'], [9, 0.06, '#3c6cac']] as const) {
        c.save()
        c.translate(x, 0)
        c.rotate(a)
        poly(c, [-1.6, 0, -1.6, -46, -0.6, -51, 1.4, -52, 1.6, -46, 1.6, 0], col, 0.5)
        flat(c, -1.2, -28, 2.4, 6, '#fff4e4')
        c.restore()
      }
      for (const x of [-15, 15]) {
        rod(c, [x, 0, x * 1.1, -36], 1, '#e8dcc8')
        dot(c, x * 1.1, -36, 1.4, '#4a3a4a')
      }
      for (const [x, y] of [[-14, -3], [-6, -3], [2, -3], [10, -3], [-10, -9], [-2, -9], [6, -9]] as const) {
        orb(c, x + 2, y, 3.7, 3.3, '#fbf4e8', 0.5)
        dot(c, x + 2, y, 2.2, '#e8bc80')
      }
      poly(c, [-24, 0, -16, -3, 18, -2.6, 25, 0], '#ffffff', 0.2)
    },
    // square: three snowy spruces with a start flag
    (c) => {
      snowSpruce(c, -10, 0, 46)
      snowSpruce(c, 9, 0, 36, '#4a806a')
      rod(c, [-1, 0, -1, -30], 1.4, '#f4ece0')
      poly(c, [-1, -30, 12, -26.4, -1, -22], '#e4483c', 0.5)
    },
  ],
  z: [
    // the fjord pier: ochre and red boathouses on stilts, a clinker skiff between them
    (c) => {
      flat(c, -54, -5, 108, 5, '#5c88b8')
      for (const [x, w, h, col] of [[-50, 34, 32, '#c84a40'], [16, 36, 28, '#e0a048']] as const) {
        for (let k = 4; k < w; k += 9) rod(c, [x + k, 0, x + k, -14], 2, '#8a5c48')
        box(c, x, -12 - h, w, h, col, 0.7)
        for (let k = 4; k < w; k += 4) flat(c, x + k, -11 - h, 0.8, h - 1.6, deep(col))
        poly(c, [x, -12 - h, x + w / 2, -30 - h, x + w, -12 - h], col, 0.7)
        rod(c, [x - 3, -11 - h, x + w / 2, -31 - h, x + w + 3, -11 - h], 4, '#fbfaff')
        box(c, x + w / 2 - 6, -28, 12, 16, '#fff4e4', 0.5)
        flat(c, x + w / 2 - 0.5, -28, 1, 16, deep(col))
        box(c, x + w / 2 - 4, -21 - h, 8, 7, '#ffd890', 0.5)
        flat(c, x + w / 2 - 0.5, -21 - h, 1, 7, '#fff4e4')
      }
      box(c, -54, -14, 108, 3, '#a87450', 0.5)
      poly(c, [-13, -9, -8, -2, 8, -2, 14, -10, 8, -7, -7, -7], '#f4ecdc')
      rod(c, [-9, -5, 9, -5], 0.9, '#c84a40', false)
      rod(c, [0, -8, 0, -44], 1.3, '#9a6844')
      poly(c, [1.4, -42, 12, -14, 1.4, -14], '#fffaf0', 0.5)
      for (const [x, y, w] of [[-44, -3, 20], [-16, -1.6, 14], [18, -3.4, 26]] as const) flat(c, x, y, w, 0.9, 'rgba(255,240,220,0.7)')
    },
    // Akershus: rose stone keep between two spired towers, a drawn gate; slim, its ledge is four tiles wide
    (c) => {
      c.translate(7.6, 0)
      c.scale(0.72, 0.86)
      box(c, -36, -40, 72, 40, '#b89488')
      for (const [x, y, w] of [[-32, -34, 9], [-8, -36, 10], [12, -30, 11], [-30, -16, 10], [16, -12, 12], [22, -22, 9], [-20, -26, 8]] as const) box(c, x, y, w, 5, '#d4b4a4', 0.3)
      poly(c, [-38, -40, -30, -51, 30, -51, 38, -40], '#fbfaff', 0.5)
      for (const x of [-20, -4, 12]) {
        box(c, x, -34, 7, 8, '#ffd890', 0.4)
        flat(c, x + 3, -34, 0.9, 8, '#7a5058')
      }
      for (const [x, h, w] of [[-42, 58, 19], [24, 66, 20]] as const) {
        box(c, x, -h, w, h, '#c8a498')
        for (const y of [10, 26, 42]) box(c, x + w / 2 - 2.4, -h + y, 5, 7, y === 26 ? '#ffd890' : '#5a4460', 0.4)
        poly(c, [x - 2.6, -h, x + 3, -h - 6, x + w - 3, -h - 6, x + w + 2.6, -h], '#5c9c8c')
        poly(c, [x + 4, -h - 6, x + w / 2, -h - 17, x + w - 4, -h - 6], '#5c9c8c')
        poly(c, [x + 4, -h - 6, x + w / 2, -h - 17, x + w / 2 - 1.4, -h - 6], '#9cccb8', 0)
        dot(c, x + w / 2, -h - 17, 1.2, '#f4c860')
      }
      arch(c, -4, -12, 8, 9, '#5a4460')
      flat(c, -12, -12, 16, 12, '#5a4460')
      for (const x of [-9, -5, -1]) flat(c, x, -18, 1.2, 18, '#8c7088')
      flat(c, -12, -9, 16, 1.2, '#8c7088')
      poly(c, [-43.4, 0, -40, -5.6, -16, -4, -12, 0], '#fbfaff', 0.3)
      poly(c, [4, 0, 10, -4, 41, -5.6, 44.6, 0], '#fbfaff', 0.3)
    },
    // the Opera: white planes rising out of the water round a lit glass hall
    (c) => {
      flat(c, -54, -5, 108, 5, '#5c88b8')
      box(c, -10, -62, 36, 40, '#dcdcec')
      for (let x = -7; x < 26; x += 4) flat(c, x, -60, 0.9, 30, '#b4b8d4')
      box(c, -13, -65, 42, 4, '#ffffff', 0.5)
      poly(c, [-34, -30, -26, -46, 44, -40, 36, -14, -34, -14], '#ffd08c')
      box(c, -16, -36, 36, 22, '#e09860', 0.4)
      for (const y of [-31, -25, -19]) flat(c, -15, y, 34, 1, '#a85c40')
      for (let k = 0; k < 9; k++) rod(c, [-32 + k * 8.6, -14, -28 + k * 8.4, -44 + k * 0.6], 1, '#8c94b8', false)
      poly(c, [-50, -40, -30, -51, 52, -42, 42, -38], '#ffffff', 0.6)
      poly(c, [-54, 0, -34, -15, 34, -15, 54, 0], '#fbf8fc', 0.6)
      poly(c, [42, -38, 52, -42, 54, 0, 46, -4, 34, -15], '#dcdcec', 0.4)
      for (const [x, x2] of [[-22, -36], [-6, -14], [10, 10], [24, 32]] as const) rod(c, [x, -14, x2, -1], 0.7, '#c0c4d8', false)
      for (const [x, y, w] of [[-50, -1.4, 18], [30, -1.6, 20]] as const) flat(c, x, y, w, 0.9, 'rgba(255,220,160,0.8)')
    },
    // Akerselva: brick spinning mill over a waterfall, sawtooth roof, tall chimney
    (c) => {
      box(c, -48, -50, 66, 50, '#b0503f')
      for (let y = -46; y < 0; y += 4) flat(c, -47, y, 64, 0.7, 'rgba(90,24,32,0.26)')
      for (let k = 0; k < 3; k++) {
        poly(c, [-48 + k * 22, -50, -48 + k * 22, -64, -26 + k * 22, -50], '#94404a')
        poly(c, [-46.6 + k * 22, -51, -46.6 + k * 22, -60, -33 + k * 22, -51], '#ffd890', 0)
        rod(c, [-48 + k * 22, -65, -26 + k * 22, -51], 2.6, '#fbfaff')
      }
      for (const y of [-43, -22]) for (let k = 0; k < 4; k++) {
        const x = -44 + k * 15.6
        arch(c, x + 5, y + 2, 5, 4.4, (k + (y < -30 ? 1 : 0)) % 2 ? '#ffd890' : '#54506c', 0.4)
        flat(c, x, y + 2, 10, 11, (k + (y < -30 ? 1 : 0)) % 2 ? '#ffd890' : '#54506c')
        flat(c, x + 4.6, y - 2, 0.9, 15, '#7c3038')
        flat(c, x, y + 6, 10, 0.9, '#7c3038')
      }
      poly(c, [6, -50, 8, -82, 16, -82, 18, -50], '#b0503f')
      flat(c, 7, -80, 10, 2, '#e8b090')
      poly(c, [18, -34, 30, -36, 46, -32, 50, 0, 18, 0], '#8a7c84')
      poly(c, [20, -33, 42, -32, 47, 0, 18, 0], '#8cc4dc', 0.3)
      for (const [x, x2] of [[24, 23], [30, 31], [36, 39]] as const) rod(c, [x, -31, x2, -4], 2, '#ecf8fc', false)
      for (const x of [20, 27, 34, 41, 48]) dot(c, x, -2.6, 4.2, '#ffffff')
    },
    // Vigeland Park: the wheel of leaping figures left as a plain stone garland, the carved column behind, wrought gates; sits right of its column, on the ledge
    (c) => {
      c.translate(16, 0)
      c.scale(0.78, 0.78)
      for (const [w, y] of [[50, 0], [42, -5], [34, -10]] as const) box(c, -w, y - 5, w * 2, 5, '#c0bcb0', 0.5)
      poly(c, [-8, -15, -6.4, -74, 0, -82, 6.4, -74, 8, -15], '#d0ccc0')
      for (let k = 0; k < 12; k++) {
        rod(c, [-6.6, -20 - k * 4.8, -1, -24 - k * 4.8, 6, -21 - k * 4.8], 1.4, '#9a968e', false)
        dot(c, k % 2 ? -3 : 3, -23.4 - k * 4.8, 1.7, '#e8e4d8')
      }
      for (const s of [-1, 1]) {
        const x = s * 34
        c.beginPath()
        c.arc(x, -30, 13, 0, Math.PI * 2)
        c.lineWidth = 7
        c.strokeStyle = '#4c5c58'
        c.stroke()
        c.lineWidth = 5
        c.strokeStyle = '#7c9484'
        c.stroke()
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + 0.2
          dot(c, x + Math.cos(a) * 13, -30 + Math.sin(a) * 13, 3, '#94ac98')
          dot(c, x + Math.cos(a) * 13 - 0.8, -31 + Math.sin(a) * 13, 1.2, '#c8dcc4')
        }
        box(c, x - 6, -15, 12, 4, '#a8a49a', 0.4)
      }
      for (const x of [-46, -20, 20, 46]) poly(c, [x - 5, 0, x, -4, x + 5, 0], '#fbfaff', 0.2)
    },
    // Frognerseteren: the log lodge with dragon heads on its gables, the blue tram at its steps; the ledge starts at the lodge's left wall
    (c) => {
      c.translate(11, 0)
      c.scale(0.8, 0.8)
      box(c, -40, -38, 62, 38, '#8c5438')
      for (let y = -34; y < 0; y += 5) {
        flat(c, -39, y, 60, 1.2, '#5c3028')
        for (const x of [-41, 23]) orb(c, x, y - 1.4, 2.4, 2.2, '#d89c64', 0.4)
      }
      for (let k = 0; k < 5; k++) box(c, -35 + k * 11.4, -30, 8, 10, '#ffd890', 0.5)
      for (let k = 0; k < 5; k++) flat(c, -31.6 + k * 11.4, -30, 1, 10, '#8c3c34')
      poly(c, [-48, -36, -34, -58, 16, -58, 30, -36], '#fbfaff', 0.6)
      poly(c, [-22, -44, -9, -72, 4, -44], '#a8683f')
      box(c, -14, -56, 10, 9, '#ffd890', 0.4)
      rod(c, [-25, -42, -9, -75, 7, -42], 3.4, '#fbfaff')
      for (const [x, y, s] of [[-34, -58, -1], [16, -58, 1], [-9, -75, 1]] as const) {
        rod(c, [x, y, x + s * 5, y - 6, x + s * 9, y - 5], 2, '#8c5438')
        poly(c, [x + s * 8, y - 7, x + s * 14, y - 4.4, x + s * 8, y - 3], '#8c5438', 0.4)
      }
      flat(c, 14, -2.4, 42, 1.4, '#7c7484')
      box(c, 18, -26, 37, 21, '#3c74b0')
      box(c, 20, -23, 33, 9, '#ffe4a8', 0.4)
      for (const x of [30, 41]) flat(c, x, -23, 1.6, 9, '#3c74b0')
      box(c, 16, -29, 41, 3.6, '#f4ecdc', 0.4)
      for (const x of [25, 48]) orb(c, x, -4, 3, 3, '#4a4458', 0.4)
      rod(c, [36, -29, 32, -38, 40, -44], 1, '#5a5468')
    },
    // square: Holmenkollen, the jump leaning out over the landing hill
    (c) => {
      poly(c, [-54, 0, -50, -10, -26, -14, 6, -20, 34, -10, 54, 0], '#fbfaff', 0.6)
      snowSpruce(c, -46, -6, 26)
      snowSpruce(c, 47, -2, 22, '#4a806a')
      poly(c, [-24, -12, -19, -58, -10, -56, -6, -14], '#8c9cc4')
      for (const [a, b, d, e] of [[-22, -20, -10, -30], [-10, -20, -21, -30], [-21, -36, -10, -46], [-10, -36, -20, -46]] as const) rod(c, [a, b, d, e], 1, '#e4ecf8', false)
      const deck = [-26, -74, -18, -58, -6, -43, 8, -32, 22, -26, 34, -24]
      poly(c, [...deck, 34, -20, 20, -18, 6, -20, -8, -32, -20, -48, -28, -66], '#7c8cb8')
      rod(c, deck, 4, '#ffffff')
      for (const [x, y] of [[-20, -66], [-12, -53], [-2, -43], [10, -35], [22, -30]] as const) dot(c, x + 1, y, 1.3, '#ffd070')
      box(c, -40, -82, 18, 14, '#dce4f0')
      box(c, -38, -78, 14, 5, '#ffd890', 0.4)
      box(c, -42, -84, 22, 3, '#ffffff', 0.4)
      poly(c, [34, -24, 40, -14, 54, -4, 54, 0, 20, 0, 24, -12], '#ecf0fa', 0.3)
      for (const [x, col] of [[18, '#e4483c'], [30, '#3c6cac'], [42, '#e4483c']] as const) {
        rod(c, [x, -4, x, -13], 0.9, '#8a5c48', false)
        poly(c, [x, -13, x + 6, -11, x, -9], col, 0.3)
      }
    },
  ],
}

/** a painted oxcart wheel standing on y = `y`: sixteen wedges, iron tyre */
const cartWheel = (c: Ctx, x: number, y: number, r: number) => {
  orb(c, x, y - r, r, r, '#6c5c6c', 0.5)
  dot(c, x, y - r, r * 0.9, '#f0843c')
  const HUE = ['#fff0c8', '#d83c30', '#f8c444', '#2c9c94']
  for (let k = 0; k < 16; k++) {
    c.beginPath()
    c.moveTo(x, y - r)
    c.arc(x, y - r, r * 0.74, (k * Math.PI) / 8, ((k + 0.9) * Math.PI) / 8)
    c.closePath()
    c.fillStyle = HUE[k % 4]
    c.fill()
  }
  for (let k = 0; k < 16; k++) dot(c, x + Math.cos((k * Math.PI) / 8) * r * 0.82, y - r + Math.sin((k * Math.PI) / 8) * r * 0.82, r * 0.055, '#fff0c8')
  orb(c, x, y - r, r * 0.26, r * 0.26, '#d83c30', 0.4)
  dot(c, x, y - r, r * 0.12, '#f8c444')
}

/** a coffee bush hung with ripe cherries */
const coffeeBush = (c: Ctx, x: number, y: number, q: number) => {
  rod(c, [x, y, x, y - 9 * q], 1.6 * q, '#8c6048')
  crown(c, [[x - 5 * q, y - 9 * q, 5.4 * q], [x + 5 * q, y - 9 * q, 5.4 * q], [x, y - 15 * q, 6 * q], [x, y - 7 * q, 5 * q]], '#3f8f54')
  for (const [dx, dy] of [[-7, -8], [-4, -12], [0, -7], [4, -13], [7, -9], [1, -17], [-1, -11]] as const) dot(c, x + dx * q, y + dy * q, 1.35 * q, '#e4383c')
}

/** cloth-filter coffee stand */
const chorreador = (c: Ctx, x: number, y: number, q: number) => {
  box(c, x - 5 * q, y - 1.6 * q, 10 * q, 1.6 * q, '#b86c3c', 0.3)
  rod(c, [x - 3.8 * q, y - 1.6 * q, x - 3.8 * q, y - 13 * q, x + 3.4 * q, y - 13 * q], 1.5 * q, '#d88848')
  poly(c, [x - 2 * q, y - 12.4 * q, x + 4 * q, y - 12.4 * q, x + 1 * q, y - 5.4 * q], '#fff0d4', 0.3)
  poly(c, [x - 0.8 * q, y - 8.6 * q, x + 2.6 * q, y - 8.6 * q, x + 1 * q, y - 5.4 * q], '#8c5434', 0)
  box(c, x - 1.2 * q, y - 4.6 * q, 4.4 * q, 3 * q, '#e4483a', 0.3)
}

const sanjose: CityScenes = {
  // coffee cart: painted boards on oxcart wheels, three cloth filters dripping, sacks of beans, a palm-thatch awning
  s: (c) => {
    box(c, -28, -19, 56, 13, '#d84434')
    box(c, -28, -13.4, 56, 2, '#f8c444', 0.3)
    for (let k = 0; k < 7; k++) for (let i = 0; i < 5; i++) dot(c, -24 + k * 8 + Math.cos(i * 1.257) * 1.5, -9.6 + Math.sin(i * 1.257) * 1.5, 0.9, k % 2 ? '#fff0c8' : '#2c9c94')
    box(c, -31, -22, 62, 3.6, '#e09a58')
    cartWheel(c, -16, 0, 8)
    cartWheel(c, 16, 0, 8)
    for (const x of [-28, 28]) rod(c, [x, -22, x, -54], 1.8, '#b8703c')
    for (const x of [-19, -7, 5]) {
      chorreador(c, x, -22, 0.95)
      steam(c, x + 3, -36)
    }
    poly(c, [14, -22, 12, -31, 15, -34, 23, -34, 26, -31, 24, -22], '#d8b080')
    rod(c, [15, -33.4, 23, -33.4], 1.2, '#d84434', false)
    orb(c, 19, -28, 2.4, 3, '#7c4430', 0.3)
    poly(c, [-36, -53, -26, -65, 26, -65, 36, -53], '#d8a860')
    for (let k = 0; k < 13; k++) poly(c, [-35 + k * 5.4, -54, -32.4 + k * 5.4, -48.4 - (k % 2) * 1.6, -29.8 + k * 5.4, -54], k % 2 ? '#c89048' : '#ecc478', 0.2)
  },
  // lamp: green iron post, a white globe, a bromeliad hung from its arm
  l: (c) => {
    ironPost(c, '#2c6450')
    rod(c, [0, -28, 7, -28, 7, -24], 1, '#2c6450', false)
    orb(c, 0, -35, 4.8, 5, '#fff0bc', 0.4)
    box(c, -3, -31.4, 6, 1.6, '#2c6450', 0.3)
    dot(c, 0, -41, 1.3, '#e8b84c')
    for (const [dx, dy] of [[-4, -3], [4, -3], [-2.4, -6], [2.4, -6]] as const) rod(c, [7, -20, 7 + dx, -20 + dy], 1.3, '#58a860', false)
    poly(c, [5.4, -20, 7, -27, 8.6, -20], '#f0504c', 0.3)
    box(c, 5, -20.4, 4, 3, '#b8703c', 0.3)
  },
  t: [
    // Teatro Nacional: a laurel in a gilded urn
    (c) => {
      box(c, -8, -4, 16, 4, '#ecdcb8', 0.5)
      poly(c, [-9, -17, 9, -17, 5, -4, -5, -4], '#fbeed0', 0.5)
      box(c, -10, -19, 20, 2.8, '#e8b850', 0.4)
      for (const x of [-5, 0, 5]) dot(c, x, -11, 1.2, '#e8b850')
      rod(c, [0, -19, 0, -28], 1.8, '#8c6048')
      crown(c, [[-6, -31, 7], [6, -31, 7], [0, -39, 7.6], [0, -29, 6]], '#4c9458')
      for (const [x, y] of [[-6, -34], [5, -36], [0, -43], [8, -29]] as const) dot(c, x, y, 1.5, '#f8a0b0')
    },
    // Mercado Central: stacked fruit crates with a pineapple on top
    (c) => {
      const crate = (x: number, y: number, cols: readonly string[]) => {
        box(c, x, y - 11, 19, 11, '#d09858', 0.5)
        for (const q of [3.4, 7]) flat(c, x, y - 11 + q, 19, 0.8, '#8c5838')
        for (let k = 0; k < 5; k++) orb(c, x + 2.6 + k * 3.5, y - 11.6 - (k % 2) * 1.2, 2.3, 2.3, cols[k % cols.length], 0.3)
      }
      crate(-20, 0, ['#f89c3c', '#f8b850'])
      crate(1, 0, ['#e4483c', '#f08048'])
      crate(-10, -14, ['#a8cc50', '#f8d850'])
      orb(c, 0, -36, 4.4, 6.4, '#ecac40', 0.4)
      for (const [a, b] of [[-3, -5], [0, -2], [3, 1], [-2, 3]] as const) rod(c, [a - 1.6, -36 + b, a + 1.6, -38 + b], 0.5, '#b87430', false)
      for (const d of [-5, -2, 1, 4]) rod(c, [0, -42, d * 0.6, -47, d, -51 + Math.abs(d)], 1.5, '#4c9c58', false)
    },
    // coffee slope: a bush with ripe cherries and a picker's basket
    (c) => {
      coffeeBush(c, -8, 0, 1.7)
      poly(c, [8, -11, 25, -11, 22, 0, 11, 0], '#d8a860', 0.5)
      for (const y of [-8, -4.6]) rod(c, [9.4, y, 23.8, y], 0.7, '#a07038', false)
      for (let k = 0; k < 9; k++) orb(c, 10 + (k % 5) * 3.2 + (k > 4 ? 1.6 : 0), -12 - (k > 4 ? 2.4 : 0), 1.9, 1.9, '#e4383c', 0.3)
      rod(c, [8, -10, 13, -21, 20, -21, 25, -10], 1.2, '#f4e0b8')
    },
    // Poas: sulphur-crusted rocks, a sombrilla de pobre with its huge leaves
    (c) => {
      poly(c, [-24, 0, -20, -9, -10, -12, -3, -5, 1, 0], '#746c78', 0.6)
      poly(c, [-20, -8.4, -10, -11.6, -6, -8, -13, -6], '#f0d864', 0)
      for (const [x, y, tx, ty, q] of [[8, 0, 2, -25, 11], [10, 0, 20, -21, 10], [9, 0, 12, -38, 10]] as const) {
        rod(c, [x, y, (x + tx) / 2 + 1, ty * 0.5, tx, ty], 1.7, '#c05c5c')
        poly(c, [tx - q, ty + 2, tx - q * 0.8, ty - 3.4, tx - q * 0.3, ty - 6, tx + q * 0.3, ty - 6, tx + q * 0.8, ty - 3.4, tx + q, ty + 2, tx + q * 0.5, ty + 1, tx, ty + 3, tx - q * 0.5, ty + 1], '#5ca45c', 0.5)
        for (const d of [-0.7, -0.3, 0.3, 0.7]) rod(c, [tx, ty + 1, tx + d * q, ty - 2.6], 0.6, '#b8dc90', false)
      }
      steam(c, -10, -14)
    },
    // La Paz: heliconias and a tree fern by the spray
    (c) => {
      rod(c, [-11, 0, -12, -28], 3, '#7c5c4c')
      // arching fronds: leaflets hang from a curved rib, short at the tip
      for (const [dx, dy, col] of [[-10, -9, '#3f8a58'], [10, -9, '#3f8a58'], [-19, 5, '#4c9c60'], [19, 5, '#4c9c60'], [-17, -3, '#5cae6c'], [17, -3, '#5cae6c']] as const) {
        const rib: number[] = []
        for (let k = 0; k <= 8; k++) {
          const u = k / 8
          const x = -12 + dx * u
          const y = -28 + dy * u * u - Math.sin(u * Math.PI) * 6 - u * 3
          rib.push(x, y)
          if (k) for (const s of [-1, 1]) rod(c, [x, y, x + dx * 0.05, y + s * (5.4 - u * 3.6)], 1.5, col, false)
        }
        rod(c, rib, 1, '#b4e09c', false)
      }
      for (const [x, h] of [[12, 25], [21, 18]] as const) {
        rod(c, [x, 0, x + 1, -h], 1.3, '#4c9058')
        poly(c, [x, -3, x - 8, -h * 0.7, x - 2, -h * 0.5], '#58a868', 0.4)
        // boat-shaped bracts, tips curling up
        for (let k = 0; k < 4; k++) {
          const s = k % 2 ? 1 : -1
          const y = -h + k * 3.8
          poly(c, [x + 1, y + 1.6, x + 1 + s * 4, y + 0.4, x + 1 + s * 7, y - 4.4, x + 1 + s * 3.4, y - 2.2, x + 1, y - 2], k % 2 ? '#e8443c' : '#f46c40', 0.3)
          rod(c, [x + 1 + s * 3, y - 2, x + 1 + s * 6.4, y - 4], 0.8, '#f8d850', false)
        }
        dot(c, x + 1, -h - 3, 1.2, '#f8d850')
      }
    },
    // Sarchi: a painted wheel leaning on its trestle, paint pots at its foot
    (c) => {
      for (const s of [-1, 1]) rod(c, [0, -36, s * 13, 0], 2, '#b8703c')
      cartWheel(c, 0, -2, 16)
      for (const [x, col] of [[-22, '#2c9c94'], [17, '#f8c444'], [24, '#d83c30']] as const) {
        box(c, x - 3, -7, 6.4, 7, '#c8ccd4', 0.4)
        flat(c, x - 3, -7.4, 6.4, 2, col)
      }
      rod(c, [18, -7, 21, -14], 0.9, '#d89858')
    },
    // La Sabana: a wind cone on its mast with the old runway lamp
    (c) => {
      rod(c, [-7, 0, -7, -52], 1.7, '#e4e0d4')
      ;['#f0683c', '#fff6e4', '#f0683c', '#fff6e4'].forEach((col, k) => poly(c, [-6 + k * 7, -52 + k * 1.4, 1 + k * 7, -50.8 + k * 1.4, 1 + k * 7, -42.8 - k * 0.4, -6 + k * 7, -42 - k * 0.4], col, 0.3))
      box(c, 10, -4, 10, 4, '#6c7480', 0.4)
      arch(c, 15, -4, 4.2, 5, '#8cd4f0', 0.4)
      for (const [x, h] of [[-18, 8], [-14, 6], [24, 7]] as const) rod(c, [x, 0, x + 1, -h], 1, '#68a858', false)
    },
    // square: a strangler fig sapling and a toadstool ring on mossy roots
    (c) => {
      poly(c, [-20, 0, -8, -6, -5, -30, -1, -42, 5, -30, 7, -7, 21, 0], '#8c7058', 0.6)
      for (const [a, b] of [[-3, 3], [3, -3], [0, 5]] as const) rod(c, [a, -36, b, -22, a * 1.4, -10, b * 2.4, -1], 1.6, '#b89470', false)
      crown(c, [[-10, -42, 7.4], [9, -43, 7.8], [0, -51, 8.4], [0, -40, 7]], '#4c9460')
      for (const [x, y] of [[-15, -2], [13, -2.4], [18, -1]] as const) {
        rod(c, [x, 0, x, y - 2], 1.4, '#fbeed4', false)
        arch(c, x, y - 1.6, 3.4, 3, '#f0885c', 0.3)
      }
      poly(c, [-4, -26, -7, -31, -3, -35, 1, -31], '#f078a4', 0.3)
    },
  ],
  z: [
    // the theatre's stage: red curtain, gilt frame, a chandelier over the footlights
    (c) => {
      box(c, -50, -68, 100, 68, '#f0dcb0', 0.6)
      flat(c, -39, -57, 78, 47, '#5c3448')
      arch(c, 0, -10, 22, 30, '#f8d890', 0)
      flat(c, -39, -14, 78, 4, '#c88850')
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) poly(c, [s * 39, -57, s * (10 + k * 6), -57, s * (20 + k * 4.4), -36, s * (29 + k * 2), -10, s * 39, -10], k % 2 ? '#c02c3c' : '#dc4448', k ? 0 : 0.4)
      for (let k = 0; k < 6; k++) orb(c, -32.5 + k * 13, -55, 7, 5, k % 2 ? '#c02c3c' : '#dc4448', 0.3)
      for (const s of [-1, 1]) {
        pillar(c, s * 45, -4, 56, 7, '#fbeed0')
        for (const y of [-20, -44]) flat(c, s * 45 - 3.5, y, 7, 2, '#e8b850')
      }
      box(c, -53, -74, 106, 7, '#e8b850', 0.5)
      arch(c, 0, -74, 13, 8, '#fbeed0', 0.5)
      dot(c, 0, -77, 2.6, '#e8b850')
      box(c, -54, -10, 108, 10, '#d8b484', 0.5)
      for (let k = 0; k < 9; k++) arch(c, -40 + k * 10, -10, 2.4, 2.6, '#fff0b8', 0.2)
      rod(c, [0, -57, 0, -48], 1, '#e8b850', false)
      rod(c, [-9, -46, 0, -43, 9, -46], 1.4, '#e8b850', false)
      for (const x of [-9, -3, 3, 9]) orb(c, x, -48, 1.5, 2, '#fff4c8', 0.2)
    },
    // Mercado Central: herb and flower stall, hanging bananas, a soda counter with stools
    (c) => {
      box(c, -52, -54, 104, 54, '#3c8c74', 0.6)
      flat(c, -48, -46, 46, 28, '#fff0c8')
      flat(c, 2, -46, 46, 28, '#fbe0a4')
      for (const y of [-34, -24]) flat(c, -48, y, 46, 1.4, '#b87848')
      for (let k = 0; k < 8; k++) box(c, -46 + k * 5.6, -41 + (k % 2) * 0.6, 4, 6.6, ['#e4584c', '#f8c040', '#68ac5c', '#6c8cc8'][k % 4], 0.3)
      for (let k = 0; k < 7; k++) orb(c, -44 + k * 6.4, -27, 2.4, 3, ['#d8a058', '#c0644c', '#e8c868'][k % 3], 0.3)
      for (const x of [10, 22, 34]) {
        rod(c, [x, -46, x, -41], 0.8, '#7c5c48', false)
        for (const d of [-3, -1, 1, 3]) rod(c, [x, -41, x + d, -37, x + d * 0.8, -33], 1.8, '#f8d448')
      }
      box(c, -54, -18, 108, 4, '#e8a860', 0.4)
      box(c, -52, -14, 104, 14, '#e06048', 0.5)
      for (let k = 0; k < 9; k++) flat(c, -49 + k * 11.4, -11, 8, 8, k % 2 ? '#fff0d0' : '#f4b45c')
      for (const [x, col] of [[-42, '#f078a0'], [-32, '#f8c848'], [-22, '#f05848']] as const) {
        poly(c, [x - 4, -25, x + 4, -25, x + 3, -18, x - 3, -18], '#9cc8cc', 0.3)
        for (const [dx, dy] of [[-3, -28], [0, -31], [3, -28]] as const) dot(c, x + dx, dy, 2.4, col)
      }
      for (const x of [14, 28, 42]) {
        rod(c, [x, 0, x, -8], 1.6, '#e4e4ec')
        orb(c, x, -9, 4.4, 1.8, '#f8c040', 0.4)
      }
      awning(c, -55, -63, 110, 9, '#e4584c', '#fff4dc', 11)
    },
    // the slope: a drying terrace, raked coffee, a tin-roofed mill with its water wheel
    (c) => {
      poly(c, [-54, 0, -54, -10, 12, -14, 54, -10, 54, 0], '#b86848', 0.5)
      box(c, 4, -44, 40, 34, '#f8ecd0', 0.6)
      poly(c, [-1, -43, 24, -62, 49, -43], '#c8604c', 0.5)
      for (let k = 0; k < 9; k++) rod(c, [3 + k * 5.2, -43.6, 24 + (k - 4) * 1.4, -61], 0.5, '#8c3c38', false)
      flat(c, 4, -20, 40, 10, '#3c8cac')
      box(c, 10, -34, 9, 12, '#5c8c94', 0.4)
      box(c, 27, -31, 11, 21, '#8c5c44', 0.4)
      orb(c, 47, -17, 11, 11, '#a0704c', 0.5)
      dot(c, 47, -17, 7.6, '#c89868')
      for (let k = 0; k < 8; k++) rod(c, [47, -17, 47 + Math.cos(k * 0.785) * 11, -17 + Math.sin(k * 0.785) * 11], 1.1, '#7c5038', false)
      for (let j = 0; j < 3; j++) poly(c, [-52 + j * 17, -10.6 - j * 0.6, -37 + j * 17, -11.6 - j * 0.6, -38 + j * 17, -4, -54 + j * 17, -3], j % 2 ? '#c84440' : '#e8c890', 0.3)
      rod(c, [-32, -8, -21, -34], 1.2, '#e0b070')
      rod(c, [-37, -9, -27, -7], 1.8, '#e0b070')
      coffeeBush(c, -46, -10, 1.1)
      coffeeBush(c, -9, -12, 1.1)
    },
    // Poas: the crater lake seen over a railed lookout, sulphur vents smoking
    (c) => {
      poly(c, [-54, 0, -54, -32, -40, -50, -24, -42, 0, -36, 26, -44, 42, -54, 54, -36, 54, 0], '#8c808c', 0.6)
      poly(c, [-54, -32, -40, -50, -34, -45, -44, -28, -54, -18], '#c0b4b0', 0)
      poly(c, [-40, -22, -24, -33, 24, -33, 42, -24, 30, -13, -28, -13], '#d8d0c0', 0.3)
      poly(c, [-33, -21, -20, -29, 20, -29, 34, -22, 24, -15, -23, -15], '#5cd0c4', 0.3)
      for (const [x, y, w] of [[-18, -25, 18], [4, -21, 16], [-10, -18, 12]] as const) flat(c, x, y, w, 0.9, '#d8fcf0')
      for (const [x, y] of [[-30, -20], [27, -26]] as const) {
        poly(c, [x - 5, y + 3, x, y - 2, x + 6, y + 3], '#f0d864', 0.2)
        steam(c, x, y - 4)
        steam(c, x + 4, y - 12)
      }
      box(c, -54, -4, 108, 4, '#a47850', 0.4)
      for (let x = -51; x < 54; x += 17) rod(c, [x, -4, x, -15], 1.8, '#a47850')
      for (const y of [-9, -14]) rod(c, [-53, y, 53, y], 1.4, '#c89868')
    },
    // La Paz: a rope bridge before the falling water, orchids on the rock
    (c) => {
      poly(c, [-54, 0, -52, -46, -36, -66, -14, -62, 14, -64, 38, -66, 52, -44, 54, 0], '#648c78', 0.6)
      poly(c, [-14, -62, 14, -62, 18, 0, -18, 0], '#e8fcfc', 0.3)
      for (const [a, b] of [[-9, -11], [-3, -4], [4, 5], [10, 13]] as const) rod(c, [a, -61, b, -3], 1.3, '#a4dce4', false)
      crown(c, [[-42, -48, 9], [-30, -61, 8], [-50, -32, 8], [42, -50, 9], [30, -61, 8], [50, -32, 8]], '#4c9460')
      for (const [x, y, col] of [[-28, -44, '#f078b0'], [30, -46, '#c878e0'], [-36, -26, '#f8c848'], [38, -28, '#f078b0']] as const) for (let k = 0; k < 5; k++) dot(c, x + Math.cos(k * 1.257) * 2.2, y + Math.sin(k * 1.257) * 2.2, 1.6, col)
      const sag = (x: number) => -24 + 9 * (1 - (x / 52) ** 2)
      for (let x = -50; x <= 50; x += 5) {
        box(c, x - 2, sag(x), 4, 2.4, '#c08850', 0.3)
        if (x % 10 === 0) rod(c, [x, sag(x), x, sag(x) - 10], 0.8, '#e8d0a0', false)
      }
      const rail = Array.from({ length: 21 }, (_, k) => [-50 + k * 5, sag(-50 + k * 5) - 10]).flat()
      rod(c, rail, 1.4, '#e8d0a0')
      for (const s of [-1, 1]) box(c, s * 51 - 2, -40, 4, 40, '#8c5c40', 0.4)
      for (const [x, r] of [[-12, 6], [0, 7], [12, 6]] as const) orb(c, x, -2, r, 3.6, '#f8ffff', 0)
    },
    // Sarchi: a finished oxcart in front of the painter's shed
    (c) => {
      box(c, -48, -52, 96, 52, '#f8d48c', 0.6)
      poly(c, [-54, -51, -42, -66, 42, -66, 54, -51], '#c8604c', 0.5)
      for (let k = 0; k < 12; k++) rod(c, [-48 + k * 8.8, -52, -39 + k * 7.1, -65], 0.5, '#8c3c38', false)
      box(c, -24, -42, 48, 42, '#6c4438', 0.4)
      for (let k = 0; k < 3; k++) cartWheel(c, -15 + k * 15, -26, 6.4)
      for (const s of [-1, 1]) {
        box(c, s * 36 - 6, -40, 12, 15, '#4c9c98', 0.4)
        for (let k = 0; k < 6; k++) dot(c, s * 36 + Math.cos(k * 1.047) * 3.6, -32.6 + Math.sin(k * 1.047) * 3.6, 1.7, k % 2 ? '#fff0c8' : '#f0683c')
      }
      poly(c, [-28, -25, 28, -25, 25, -12, -25, -12], '#f0743c', 0.5)
      flat(c, -27, -24.4, 54, 2, '#fff0c8')
      for (let k = 0; k < 8; k++) dot(c, -21 + k * 6, -17, 1.7, k % 2 ? '#2c9c94' : '#fff0c8')
      rod(c, [26, -15, 51, -9], 2.2, '#b8703c')
      rod(c, [47, -10, 47, 0], 1.6, '#b8703c')
      cartWheel(c, 0, 0, 14)
    },
    // La Sabana: the little old air terminal with its round tower, a propeller plane at the door
    (c) => {
      box(c, -50, -30, 76, 30, '#fbf0d8', 0.6)
      box(c, -53, -33, 82, 4, '#e0785c', 0.4)
      for (let k = 0; k < 5; k++) {
        arch(c, -41 + k * 13, -14, 4.6, 5, '#7cacb8', 0.4)
        flat(c, -45.6 + k * 13, -14, 9.2, 14, '#7cacb8')
      }
      box(c, 21, -58, 20, 58, '#fff8e8', 0.6)
      box(c, 17, -70, 28, 12, '#8cd0dc', 0.5)
      for (const x of [24, 31, 38]) flat(c, x, -70, 1.3, 12, '#fff8e8')
      box(c, 15, -74, 32, 4, '#e0785c', 0.4)
      rod(c, [31, -74, 31, -84], 1, '#c8ccd4', false)
      for (const y of [-46, -30]) flat(c, 28, y, 6, 8, '#7cacb8')
      // the plane
      poly(c, [-49, -14, -46, -24, -40, -16, -12, -17, -4, -11, -12, -5, -34, -5, -48, -10], '#e4e8ec', 0.5)
      flat(c, -39, -11.4, 27, 2, '#e04c40')
      for (let k = 0; k < 4; k++) dot(c, -34 + k * 5.4, -13.4, 1.2, '#5c94b0')
      poly(c, [-30, -8, -14, -8, -20, -4, -34, -4], '#f4b440', 0.4)
      rod(c, [-3, -18, -3, -4], 1.3, '#5c6474', false)
      for (const x of [-14, -30]) orb(c, x, -2.4, 2.4, 2.4, '#5c5468', 0.3)
    },
    // square: the hollow strangler fig, a doorway of woven roots, lianas and orchids
    (c) => {
      poly(c, [-52, 0, -28, -9, -21, -40, -27, -72, 27, -72, 21, -40, 28, -9, 52, 0], '#80684f', 0.7)
      poly(c, [-12, 0, -13, -22, -6, -36, 0, -39, 6, -36, 13, -22, 12, 0], '#3c3440', 0.4)
      for (const p of [[-18, -70, -10, -50, -17, -26, -30, -2], [16, -70, 9, -52, 18, -28, 34, -2], [-6, -70, 8, -56, -2, -40], [6, -70, -8, -54, -16, -40, -14, -14], [2, -46, 15, -36, 15, -10]]) rod(c, p, 2.8, '#ac8c68')
      crown(c, [[-36, -62, 9], [-20, -70, 10], [0, -72, 10], [20, -70, 10], [36, -62, 9], [-10, -66, 9], [11, -66, 9]], '#4c9460')
      for (const [x, h] of [[-40, 30], [-33, 44], [38, 38], [44, 24]] as const) {
        rod(c, [x, -64, x + 1, -64 + h], 1.1, '#68a868', false)
        for (let k = 1; k < 5; k++) orb(c, x + (k % 2 ? 2 : -2), -64 + (h * k) / 5, 2, 1.1, '#84c478', 0)
      }
      for (const [x, y, col] of [[-22, -44, '#f078b0'], [22, -48, '#f8c848'], [27, -20, '#f078b0'], [-29, -14, '#c878e0']] as const) for (let k = 0; k < 5; k++) dot(c, x + Math.cos(k * 1.257) * 2, y + Math.sin(k * 1.257) * 2, 1.5, col)
      for (const [x, y] of [[-4, -10], [4, -18], [1, -28]] as const) dot(c, x, y, 1.3, '#fff0a0')
    },
  ],
}

const PAPEL = ['#f0608c', '#fcc440', '#3cb0a4', '#f4843c', '#9c74cc'] as const
/** a sagging string of cut-paper flags between two points of equal height */
const papel = (c: Ctx, x0: number, x1: number, y: number, d: number, n: number, q = 1) => {
  const at = (u: number) => y + Math.sin(u * Math.PI) * d
  rod(c, Array.from({ length: n + 1 }, (_, k) => [x0 + ((x1 - x0) * k) / n, at(k / n)]).flat(), 0.7, '#8c7c84', false)
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n
    const x = x0 + (x1 - x0) * u
    const w = ((x1 - x0) / n) * 0.42
    poly(c, [x - w, at(u), x + w, at(u), x + w, at(u) + 6 * q, x + w * 0.5, at(u) + 7.4 * q, x, at(u) + 6 * q, x - w * 0.5, at(u) + 7.4 * q, x - w, at(u) + 6 * q], PAPEL[k % 5], 0.2)
    dot(c, x, at(u) + 3.2 * q, 0.9 * q, '#fff4dc')
  }
}

/** white majolica jar with a painted belt */
const glazedJar = (c: Ctx, x: number, y: number, q: number, col: string) => {
  poly(c, [x - 2 * q, y, x - 4 * q, y - 4 * q, x - 3.4 * q, y - 8 * q, x - 1.8 * q, y - 9.6 * q, x + 1.8 * q, y - 9.6 * q, x + 3.4 * q, y - 8 * q, x + 4 * q, y - 4 * q, x + 2 * q, y], '#fff6e4', 0.4)
  flat(c, x - 3.7 * q, y - 6 * q, 7.4 * q, 1 * q, col)
  flat(c, x - 3.5 * q, y - 3 * q, 7 * q, 0.8 * q, col)
  for (const d of [-2.2, 0, 2.2]) dot(c, x + d * q, y - 4.3 * q, 0.7 * q, '#f0a43c')
  box(c, x - 2.2 * q, y - 10.6 * q, 4.4 * q, 1.4 * q, col, 0.3)
}

/** iron balcony with geraniums, hung at x..x+w with its floor on y */
const balcon = (c: Ctx, x: number, y: number, w: number) => {
  box(c, x - 1, y, w + 2, 1.8, '#5c4c60', 0.4)
  for (let q = 0; q <= w; q += 2.4) flat(c, x + q - 0.35, y - 8, 0.7, 8, '#5c4c60')
  flat(c, x - 0.6, y - 8.8, w + 1.2, 1.2, '#5c4c60')
  for (let q = 1; q < w; q += 3.4) {
    dot(c, x + q, y - 2, 2, '#5c9c5c')
    dot(c, x + q + 0.6, y - 3.4, 1.4, q % 2 > 1 ? '#f8788c' : '#f0443c')
  }
}

const guanajuato: CityScenes = {
  // majolica stall: painted jars on two shelves, plates on the back board, cut paper under a striped cloth
  s: (c) => {
    box(c, -30, -50, 60, 32, '#3c7ca8')
    for (const x of [-30, 27]) box(c, x, -56, 3, 56, '#a8643c', 0.4)
    box(c, -28, -34, 56, 1.8, '#d89458', 0.3)
    for (const [x, col] of [[-20, '#2c5cb4'], [-7, '#3c9c70'], [6, '#d8443c'], [19, '#2c5cb4']] as const) glazedJar(c, x, -34, 1.05, col)
    box(c, -33, -19, 66, 4, '#e8a860', 0.4)
    box(c, -31, -15, 62, 15, '#c84c5c', 0.5)
    for (let k = 0; k < 6; k++) {
      dot(c, -25 + k * 10, -7.4, 3.6, '#fff4dc')
      dot(c, -25 + k * 10, -7.4, 2.5, PAPEL[k % 5])
      dot(c, -25 + k * 10, -7.4, 1, '#fff4dc')
    }
    glazedJar(c, -22, -19, 1.2, '#3c9c70')
    for (const [x, col] of [[-6, '#2c5cb4'], [6, '#d8443c']] as const) {
      orb(c, x, -24, 5, 5, '#fff6e4', 0.4)
      dot(c, x, -24, 3.4, col)
      dot(c, x, -24, 2.2, '#fcd878')
    }
    glazedJar(c, 20, -19, 1.2, '#2c5cb4')
    awning(c, -36, -64, 72, 9, '#f4b43c', '#fff4dc', 9)
    papel(c, -30, 30, -53, 3, 8, 0.7)
  },
  // lamp: black iron, a four-paned lantern, bougainvillea winding up
  l: (c) => {
    ironPost(c, '#443c50')
    lanternHead(c, '#443c50')
    for (const [x, y] of [[-1.6, -6], [1.6, -11], [-1.6, -16], [1.4, -21]] as const) {
      dot(c, x, y, 2, '#4c8c54')
      dot(c, x + 0.8, y - 1, 1.4, '#e8488c')
    }
  },
  t: [
    // Positos street: the painter's easel with a half-done hillside
    (c) => {
      for (const x of [-9, 9]) rod(c, [x * 0.3, -44, x, 0], 1.8, '#a8643c')
      rod(c, [0, -44, 2, -3], 1.4, '#8c5034')
      box(c, -14, -37, 28, 21, '#fff6e4', 0.5)
      flat(c, -12.4, -35.4, 24.8, 8, '#8cc4dc')
      poly(c, [-12.4, -24, -4, -31, 4, -27, 12.4, -32, 12.4, -17.6, -12.4, -17.6], '#e8b070', 0)
      for (const [x, y, k] of [[-10, -24, 0], [-5, -26, 1], [0, -23.4, 2], [-7, -20.6, 3], [5, -25, 4], [2, -20, 0]] as const) flat(c, x, y, 4, 3.4, PAPEL[k])
      box(c, -16, -15.6, 32, 2.2, '#b8743c', 0.3)
      for (const [x, k] of [[-18, 0], [-22, 1], [18, 2]] as const) {
        box(c, x - 2.4, -5.6, 5, 5.6, '#c8d0dc', 0.3)
        flat(c, x - 2.4, -6, 5, 1.6, PAPEL[k])
      }
    },
    // the alley: geranium pots climbing a little stair
    (c) => {
      for (let k = 0; k < 3; k++) box(c, -20 + k * 12, -5 - k * 6, 40 - k * 12, 5 + k * 6, k % 2 ? '#e8c8a8' : '#f4dcc0', 0.4)
      for (const [x, y, col] of [[-14, -5, '#f0443c'], [-2, -11, '#f078a0'], [11, -17, '#f0443c']] as const) {
        poly(c, [x - 4, y - 7, x + 4, y - 7, x + 3, y, x - 3, y], '#d87844', 0.4)
        crown(c, [[x - 3, y - 9, 3.4], [x + 3, y - 9, 3.4], [x, y - 12, 3.8]], '#4c9454')
        for (const [dx, dy] of [[-4, -10], [0, -14], [4, -11], [1, -9]] as const) dot(c, x + dx, y + dy, 1.7, col)
      }
    },
    // the underground street: a stone bollard pair, an iron lamp bracket on a stub of arch
    (c) => {
      poly(c, [-12, 0, -12, -34, -6, -44, 4, -49, 4, -40, -2, -35, -4, -28, -4, 0], '#94a488', 0.6)
      for (const y of [-9, -18, -27]) flat(c, -12, y, 8, 0.9, '#66745f')
      rod(c, [-5, -33, 8, -33], 1.4, '#443c50')
      rod(c, [-4, -26, 3, -33], 1.1, '#443c50')
      rod(c, [8, -33, 8, -29], 0.8, '#443c50', false)
      poly(c, [4.6, -29, 11.4, -29, 10, -19, 6, -19], '#ffe0a0', 0.5)
      dot(c, 8, -24, 1.8, '#fffae0')
      box(c, 14, -11, 7, 11, '#a4b094', 0.4)
      arch(c, 17.5, -11, 3.5, 3, '#c4d0ac', 0.4)
    },
    // the Valenciana: an ore cart heaped with silver rock
    (c) => {
      rod(c, [-25, -1, 25, -1], 1.8, '#7c7488')
      for (const x of [-20, -7, 7, 20]) box(c, x - 2, -1.4, 4, 2, '#8c5c40', 0.2)
      poly(c, [-15, -19, -10, -26, -3, -29, 5, -28, 11, -25, 15, -19], '#7c7894', 0.5)
      for (const [x, y, q] of [[-8, -22, 3], [0, -25, 3.4], [7, -22, 3]] as const) {
        poly(c, [x - q, y + 1, x - q * 0.3, y - q, x + q, y - q * 0.3, x + q * 0.5, y + q * 0.8], '#ccd4e8', 0.2)
        dot(c, x - 0.6, y - 1, 0.8, '#ffffff')
      }
      poly(c, [-18, -20, 18, -20, 14, -6, -14, -6], '#a8583c', 0.6)
      flat(c, -18, -20, 36, 2.4, '#d88854')
      for (const x of [-11, 0, 11]) dot(c, x, -11.6, 0.9, '#f4b884')
      for (const x of [-8.6, 8.6]) {
        orb(c, x, -4.4, 4.2, 4.2, '#5c5870', 0.5)
        dot(c, x, -4.4, 1.5, '#c8c4d4')
      }
    },
    // the university: a troubadour's mandolin on its stand, ribbons, a pile of books
    (c) => {
      for (const [y, col, w] of [[0, '#c84c5c', 22], [-4, '#3c7ca8', 20], [-8, '#f0b04c', 17]] as const) {
        box(c, -22 + (22 - w) * 0.5, y - 4, w, 4, col, 0.3)
        flat(c, -20 + (22 - w) * 0.5, y - 2.6, w - 3, 1.2, '#fff4dc')
      }
      rod(c, [4, 0, 11, -13, 18, 0], 1.4, '#7c5038')
      orb(c, 11, -15, 7, 8.4, '#e09048', 0.5)
      dot(c, 11, -16, 2.6, '#5c3428')
      flat(c, 7.6, -10.4, 6.8, 1.4, '#7c4430')
      rod(c, [11, -22, 11, -41], 2.4, '#8c5438')
      box(c, 9, -46, 4, 6, '#7c4430', 0.3)
      for (const d of [-0.7, 0, 0.7]) rod(c, [11 + d, -43, 11 + d, -10], 0.3, '#fff0d0', false)
      for (const [dx, k] of [[6, 0], [9, 1], [7, 2]] as const) rod(c, [12, -40, 12 + dx * 0.6, -34 - k * 2, 12 + dx, -27 + k * 3], 1.3, PAPEL[k], false)
    },
    // the lookout: an agave in flower beside organ cacti
    (c) => {
      for (const [x, h] of [[12, 30], [18, 38], [24, 26]] as const) {
        rod(c, [x, 0, x, -h], 5, '#5c9c6c')
        for (const d of [-1.2, 1.2]) rod(c, [x + d, -2, x + d, -h + 1], 0.5, '#94cc94', false)
        dot(c, x, -h - 2, 1.5, '#f8a0b0')
      }
      rod(c, [-8, -5, -8, -47], 1.8, '#a4a45c')
      for (const [y, w] of [[-30, 8], [-36, 7], [-42, 5]] as const) for (const s of [-1, 1]) {
        rod(c, [-8, y + 3, -8 + s * w, y], 1.1, '#a4a45c', false)
        dot(c, -8 + s * w, y - 1, 2.2, '#f8d050')
      }
      for (const [dx, h] of [[-17, 7], [17, 7], [-13, 15], [13, 15], [-6, 20], [6, 20]] as const) poly(c, [-8 - 3, 0, -8 + dx * 0.5 - 1.6, -h * 0.62, -8 + dx, -h, -8 + dx * 0.5 + 2, -h * 0.42, -8 + 3, 0], Math.abs(dx) > 10 ? '#74a898' : '#94c4ac', 0.4)
    },
    // the theatre: a footlight on its stand and an armful of roses
    (c) => {
      for (const x of [-15, -1]) rod(c, [-8, -20, x, 0], 1.6, '#443c50')
      rod(c, [-8, 0, -8, -34], 2, '#443c50')
      poly(c, [-15, -43, -3, -47, 1, -37, -11, -32], '#5c5470', 0.5)
      poly(c, [-3, -47, 5, -50, 9, -38, 1, -37], '#e8b850', 0.5)
      orb(c, 5, -43.4, 3, 5.4, '#fff4c8', 0.3)
      for (const [x, y] of [[13, -9], [18, -12], [22, -8], [17, -7]] as const) {
        rod(c, [x, y, 16, 0], 0.9, '#4c9454', false)
        orb(c, x, y, 2.6, 2.4, '#e83c54', 0.3)
        dot(c, x - 0.5, y - 0.5, 1, '#f88c94')
      }
      poly(c, [11, -5, 22, -4, 18, 0, 15, 0], '#fff0e4', 0.3)
    },
  ],
  z: [
    // the painter's house on Positos: a cobalt front, a scaffold and a wall of white lilies
    (c) => {
      box(c, -46, -66, 92, 66, '#4c8cc4', 0.6)
      box(c, -49, -70, 98, 5, '#fff0d4', 0.5)
      for (const x of [-38, -14]) {
        box(c, x, -56, 12, 18, '#fff0d4', 0.4)
        flat(c, x + 2, -54, 8, 16, '#4c5878')
        balcon(c, x - 1, -38, 14)
      }
      arch(c, -32, -18, 7, 7, '#fff0d4', 0.4)
      flat(c, -39, -18, 14, 18, '#fff0d4')
      flat(c, -37, -18, 10, 18, '#a8583c')
      box(c, -16, -24, 14, 15, '#fff0d4', 0.4)
      flat(c, -14, -22, 10, 11, '#4c5878')
      // the mural
      box(c, 8, -60, 34, 52, '#f4a43c', 0.4)
      flat(c, 8, -28, 34, 20, '#d85c4c')
      for (const [x, y, q] of [[17, -34, 1], [29, -40, 1.15], [35, -27, 0.9], [22, -22, 0.9]] as const) {
        rod(c, [x, y, x - 1, -9], 1.5, '#3c8458', false)
        poly(c, [x, y + 4 * q, x - 5 * q, y - 4 * q, x - 1 * q, y - 9 * q, x + 5 * q, y - 6 * q, x + 4 * q, y], '#fffaf0', 0.3)
        rod(c, [x, y + 1, x + 0.6 * q, y - 5 * q], 1.4 * q, '#f8c83c', false)
      }
      poly(c, [10, -9, 16, -20, 20, -9], '#3c8458', 0)
      for (const x of [5, 45]) rod(c, [x, 0, x, -56], 1.4, '#c89058')
      for (const y of [-14, -46]) box(c, 3, y, 44, 2, '#e0ac6c', 0.3)
      for (const [x, k] of [[12, 0], [38, 2]] as const) {
        box(c, x - 2, -51, 4.4, 5, '#c8d0dc', 0.3)
        flat(c, x - 2, -51.4, 4.4, 1.4, PAPEL[k])
      }
    },
    // Callejon del Beso: two house fronts, balconies a breath apart, red steps climbing between
    (c) => {
      flat(c, -18, -72, 36, 72, '#7c6c90')
      poly(c, [-10, 0, -5, -56, 5, -56, 10, 0], '#ecd4bc', 0.3)
      for (let k = 0; k < 10; k++) flat(c, -9.6 + k * 0.5, -3 - k * 5.4, 19.2 - k, 1.6, k < 5 ? '#d84c50' : '#a88c94')
      for (const s of [-1, 1]) {
        const col = s < 0 ? '#f08c4c' : '#d8607c'
        poly(c, [s * 54, 0, s * 54, -72, s * 13, -70, s * 16, 0], col, 0.6)
        box(c, s < 0 ? -56 : 11, -76, 45, 5, '#fff0d4', 0.4)
        for (const y of [-56, -24]) {
          box(c, s * 32 - 6, y, 12, 17, '#fff0d4', 0.4)
          flat(c, s * 32 - 4, y + 2, 8, 15, '#4c4c6c')
        }
        balcon(c, s < 0 ? -40 : 24, -39, 16)
        balcon(c, s < 0 ? -21 : 2, -46, 19)
      }
      dot(c, 0, -60, 2.6, '#ffe0a0')
      for (const s of [-1, 1]) dot(c, s * 1.7, -66, 2.2, '#f0506c')
      poly(c, [-3.7, -65.4, 3.7, -65.4, 0, -60.6], '#f0506c', 0)
    },
    // the underground street: a great rubble arch, the lit bend of the tunnel, a stair up to daylight
    (c) => {
      box(c, -54, -70, 108, 70, '#8c9c80', 0.7)
      for (let j = 0; j < 9; j++) for (let k = 0; k < 9; k++) flat(c, -53 + k * 12 + (j % 2) * 4, -69 + j * 7.8, Math.min(10.6, 53 - (-53 + k * 12 + (j % 2) * 4)), 6.6, (j * 5 + k * 3) % 4 ? '#96a68a' : '#a8b498')
      for (const [q, col] of [[36, '#d4d8b8'], [31, '#3c3c50'], [23, '#544c64'], [15, '#746478']] as const) {
        arch(c, -12, -22, q, q * 1.05, col, q > 30 ? 0.5 : 0)
        flat(c, -12 - q, -22, q * 2, 22, col)
      }
      for (let k = 0; k < 11; k++) {
        const a = Math.PI + (k / 10) * Math.PI
        rod(c, [-12 + Math.cos(a) * 31, -22 + Math.sin(a) * 32.6, -12 + Math.cos(a) * 36, -22 + Math.sin(a) * 37.8], 0.7, '#94a084', false)
      }
      for (const [x, y] of [[-34, -34], [10, -34], [-26, -28], [2, -28]] as const) {
        dot(c, x, y, 3.4, 'rgba(255,220,150,0.3)')
        dot(c, x, y, 1.5, '#ffe8b0')
      }
      flat(c, -13.4, -10, 2.8, 10, '#e8dcb4')
      flat(c, 29, -58, 21, 58, '#4c4860')
      poly(c, [31, -58, 50, -58, 50, -44, 31, -26], '#a8d0e8', 0)
      for (let k = 0; k < 8; k++) box(c, 29 + k * 2.4, -5.6 - k * 5.4, 21 - k * 2.4, 5.6, k % 2 ? '#c8ccac' : '#dce0c0', 0.2)
      box(c, -56, -75, 112, 6, '#d4d8b8', 0.5)
      for (let x = -52; x < 54; x += 6) flat(c, x, -82, 2.4, 7, '#d4d8b8')
      flat(c, -55, -84, 110, 2.6, '#e8e8cc')
    },
    // the Valenciana: the headframe over the shaft, winding shed, a tip of silver rock
    (c) => {
      box(c, 10, -34, 42, 34, '#e0a878', 0.6)
      poly(c, [6, -33, 31, -48, 56, -33], '#b4584c', 0.5)
      box(c, 18, -22, 11, 22, '#6c4c4c', 0.4)
      box(c, 36, -24, 9, 9, '#5c6c88', 0.4)
      poly(c, [-54, 0, -46, -11, -37, -15, -28, -8, -23, 0], '#74708c', 0.5)
      for (const [x, y] of [[-46, -7], [-38, -11], [-32, -4], [-41, -3]] as const) poly(c, [x - 2.4, y + 1, x, y - 2.4, x + 2.8, y], '#ccd4e8', 0)
      box(c, -20, -9, 30, 9, '#a49c90', 0.5)
      flat(c, -13, -7, 16, 7, '#2c2838')
      for (const p of [[-18, -9, -9, -68], [8, -9, -1, -68], [-16, -24, 5, -42], [6, -24, -15, -42], [-13, -42, 2, -58], [3, -42, -12, -58], [0, -66, 34, -40]]) rod(c, p, 2.4, '#a8644c')
      for (const y of [-24, -42, -58]) rod(c, [-17 - (y + 9) * 0.155, y, 7 + (y + 9) * 0.155, y], 2, '#c88058')
      orb(c, -5, -71, 9, 9, '#c88058', 0.5)
      dot(c, -5, -71, 6.6, '#e8dcd0')
      for (let k = 0; k < 4; k++) rod(c, [-5 - Math.cos(k * 0.785) * 7, -71 - Math.sin(k * 0.785) * 7, -5 + Math.cos(k * 0.785) * 7, -71 + Math.sin(k * 0.785) * 7], 1, '#a8644c', false)
      dot(c, -5, -71, 1.8, '#5c5468')
      rod(c, [-13.6, -70, -5, -9], 0.8, '#5c5468', false)
      rod(c, [3, -74, 40, -38], 0.8, '#5c5468', false)
    },
    // the university: the white stepped crown over its long flight of stairs
    (c) => {
      box(c, -44, -52, 88, 30, '#f0f0dc', 0.6)
      box(c, -28, -66, 56, 15, '#f8f8e8', 0.5)
      box(c, -13, -79, 26, 14, '#fffef0', 0.5)
      for (const [a, b, y] of [[-44, -28, -52], [28, 44, -52], [-28, -13, -66], [13, 28, -66], [-13, 13, -79]] as const) for (let x = a; x < b - 1; x += 4.4) box(c, x, y - 4, 2.8, 4.4, '#fffef0', 0.2)
      for (let k = 0; k < 8; k++) {
        if (k === 3 || k === 4) continue
        arch(c, -37 + k * 10.6, -42, 2.8, 3.6, '#6c84a8', 0.3)
        flat(c, -39.8 + k * 10.6, -42, 5.6, 12, '#6c84a8')
      }
      arch(c, 0, -39, 7.6, 8, '#d8c094', 0.4)
      flat(c, -7.6, -39, 15.2, 17, '#d8c094')
      arch(c, 0, -38, 5.2, 6, '#8c5444', 0)
      flat(c, -5.2, -38, 10.4, 16, '#8c5444')
      orb(c, 0, -72, 4, 4, '#f0c060', 0.3)
      for (let k = 0; k < 8; k++) box(c, -26 - k * 4, -22 + k * 2.8, 52 + k * 8, 2.8, k % 2 ? '#d0d4b8' : '#ecf0d4', 0.2)
      for (const s of [-1, 1]) poly(c, [s * 24, -22, s * 28, -25, s * 56, -3, s * 56, 0, s * 52, 0], '#b8c4a0', 0.4)
    },
    // the Pipila cable railway: a red car on its slope below the torch terrace
    (c) => {
      poly(c, [-54, 0, 26, -54, 54, -58, 54, 0], '#c88874', 0.6)
      for (const [x, y] of [[-14, -10], [12, -22], [36, -20], [40, -40], [20, -8]] as const) crown(c, [[x, y, 5], [x + 5, y + 1, 4]], '#6c9c64')
      for (const d of [0, 6]) rod(c, [-52, -5 - d, 28, -59 - d], 1.5, '#5c5468')
      for (let k = 0; k < 11; k++) rod(c, [-48 + k * 7, -6 - k * 4.7, -46 + k * 7, -13 - k * 4.7], 1.6, '#8c6450')
      c.save()
      c.translate(-10, -38)
      c.rotate(-0.6)
      box(c, -15, -19, 30, 18, '#e0443c', 0.6)
      box(c, -17, -22, 34, 4, '#fff0d4', 0.4)
      for (const x of [-12, -3, 6]) flat(c, x, -16, 7, 8, '#a4d8e8')
      flat(c, -15, -5.6, 30, 1.8, '#fcc440')
      for (const x of [-9, 9]) orb(c, x, 0, 2.6, 2.6, '#443c50', 0.3)
      c.restore()
      box(c, 24, -62, 30, 6, '#f4dcc0', 0.5)
      for (let x = 26; x < 53; x += 4) flat(c, x, -68, 1.6, 6, '#f4dcc0')
      flat(c, 24, -70, 30, 2, '#f4dcc0')
      rod(c, [44, -70, 44, -78], 2.4, '#e4a890')
      poly(c, [41, -77, 44, -84, 47, -77], '#ffb84c', 0.3)
    },
    // the Juarez Theatre: green columns, lamps, roses of light over the steps
    (c) => {
      box(c, -48, -62, 96, 52, '#74605f', 0.5)
      for (const x of [-30, -10, 10, 30]) {
        arch(c, x, -30, 6, 7, '#f0c078', 0.3)
        flat(c, x - 6, -30, 12, 20, '#f0c078')
        arch(c, x, -29, 4, 5, '#a8443c', 0)
        flat(c, x - 4, -29, 8, 19, '#a8443c')
      }
      for (const x of [-42, -20, 0, 20, 42]) pillar(c, x, -10, 48, 7, '#a8c094')
      box(c, -53, -70, 106, 12, '#8caa80', 0.6)
      for (let x = -48; x < 48; x += 8) flat(c, x, -67, 4, 5, '#66845f')
      box(c, -55, -74, 110, 5, '#ccdcac', 0.4)
      for (const x of [-42, -21, 0, 21, 42]) {
        orb(c, x, -78, 3.4, 4, '#e8b850', 0.4)
        dot(c, x - 1, -79.4, 1, '#fff0b8')
      }
      for (let k = 0; k < 4; k++) box(c, -48 - k * 2.4, -10 + k * 2.5, 96 + k * 4.8, 2.5, k % 2 ? '#a0b48c' : '#ccdcac', 0.2)
      for (const s of [-1, 1]) {
        rod(c, [s * 49, -10, s * 49, -26], 1.6, '#443c50')
        orb(c, s * 49, -28, 3.4, 3.4, '#ffecb0', 0.3)
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Agra

/** a scene drawn k times its size and moved dx along the ground, so its foot stays on a narrow ledge */
const fitted = (k: number, dx: number, paint: Paint): Paint => (c) => {
  c.save()
  c.translate(dx, 0)
  c.scale(k, k)
  paint(c)
  c.restore()
}

const PIETRA = ['#c8442c', '#2c8c70', '#3464b0', '#f0b84c'] as const

/** a stone flower on its stem, the way it is let into marble */
function inlayFlower(c: Ctx, x: number, y: number, h: number, col: string) {
  rod(c, [x, y, x, y - h], 0.8, '#2c8c70', false)
  for (const [k, s] of [[0.3, 1], [0.5, -1]] as const) poly(c, [x, y - h * k, x + s * h * 0.26, y - h * (k + 0.2), x + s * h * 0.06, y - h * (k + 0.24)], '#2c8c70', 0)
  for (let k = 0; k < 5; k++) dot(c, x + Math.sin(k * 1.257) * h * 0.13, y - h - Math.cos(k * 1.257) * h * 0.13, h * 0.1, col)
  dot(c, x, y - h, h * 0.07, '#f8d070')
}

/** pointed Mughal arch standing on y */
function mihrab(c: Ctx, x: number, y: number, w: number, h: number, fill: string, ink = 0.5) {
  c.beginPath()
  c.moveTo(x - w, y)
  c.lineTo(x - w, y - h * 0.5)
  c.quadraticCurveTo(x - w, y - h * 0.8, x, y - h)
  c.quadraticCurveTo(x + w, y - h * 0.8, x + w, y - h * 0.5)
  c.lineTo(x + w, y)
  c.closePath()
  if (ink) {
    c.strokeStyle = deep(fill)
    c.lineWidth = ink * 2
    c.stroke()
  }
  c.fillStyle = fill
  c.fill()
}

/** onion dome with a gilded finial */
function onion(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.beginPath()
  c.moveTo(x - r * 0.8, y)
  c.bezierCurveTo(x - r * 1.5, y - r * 0.9, x - r * 0.5, y - r * 1.4, x, y - r * 2)
  c.bezierCurveTo(x + r * 0.5, y - r * 1.4, x + r * 1.5, y - r * 0.9, x + r * 0.8, y)
  c.closePath()
  c.strokeStyle = deep(fill)
  c.lineWidth = 1.2
  c.stroke()
  c.fillStyle = fill
  c.fill()
  rod(c, [x - r * 0.62, y - r * 0.5, x - r * 0.56, y - r * 0.9, x - r * 0.3, y - r * 1.2], r * 0.2, 'rgba(255,255,255,0.75)', false)
  rod(c, [x, y - r * 2, x, y - r * 2.5], 0.8, '#d8a43c', false)
  dot(c, x, y - r * 2.2, 1.1, '#f0c45c')
}

const agra: CityScenes = {
  // inlay workshop: a low bench with a half-set table top, the emery wheel, bowls of cut stone, finished plates under a white awning
  s: (c) => {
    for (const x of [-31, 28]) box(c, x, -56, 3, 56, '#9c6240', 0.4)
    box(c, -28, -48, 56, 27, '#7c4a44', 0.4)
    for (const [x, r, k] of [[-18, 8, 0], [1, 9.4, 2], [19, 7.4, 1]] as const) {
      orb(c, x, -35, r, r, '#f8f0e4', 0.5)
      for (let i = 0; i < 8; i++) dot(c, x + Math.cos(i * 0.785) * r * 0.68, -35 + Math.sin(i * 0.785) * r * 0.68, r * 0.15, PIETRA[(i + k) % 4])
      for (let i = 0; i < 6; i++) dot(c, x + Math.cos(i * 1.047) * r * 0.28, -35 + Math.sin(i * 1.047) * r * 0.28, r * 0.17, PIETRA[k])
      dot(c, x, -35, r * 0.14, '#f8d070')
    }
    box(c, -33, -19, 66, 4.4, '#fff8ec', 0.5)
    box(c, -30, -14.6, 60, 14.6, '#b46c44', 0.5)
    for (const x of [-20, -7, 6, 19]) mihrab(c, x, -1.4, 4.6, 11, '#8c4c38', 0)
    orb(c, -23, -24.6, 5, 5, '#8c8498', 0.5)
    dot(c, -23, -24.6, 1.4, '#e8dce0')
    for (const [x, k] of [[-10, 0], [-1, 1], [8, 2]] as const) {
      orb(c, x, -20.4, 3.6, 1.9, '#e8b060', 0.4)
      for (const d of [-1.6, 0, 1.6]) dot(c, x + d, -21.6 + Math.abs(d) * 0.3, 1, PIETRA[k])
    }
    box(c, 14, -27, 13, 8, '#fff8ec', 0.4)
    inlayFlower(c, 20.4, -20, 4.4, PIETRA[0])
    awning(c, -37, -64, 74, 8, '#d85c44', '#fff4e4', 9)
  },
  // lamp: a slim marble post ringed with stone petals, a pierced brass lantern
  l: (c) => {
    box(c, -4, -3, 8, 3, '#e8dcd4', 0.4)
    box(c, -2, -30, 4, 27, '#fff6ea', 0.5)
    for (const [y, k] of [[-8, 0], [-15, 1], [-22, 2]] as const) poly(c, [-1.6, y, 0, y - 2.6, 1.6, y, 0, y + 2.6], PIETRA[k], 0)
    box(c, -3.2, -31, 6.4, 1.6, '#d8a43c', 0.3)
    lanternHead(c, '#a87430')
  },
  t: [
    // garden of the white mausoleum: a clipped cypress in a marble tub
    (c) => {
      for (const [y, w] of [[-12, 7], [-20, 7.4], [-28, 6.6], [-36, 5.2], [-44, 3.4]] as const) crown(c, [[-w * 0.4, y, w * 0.8], [w * 0.4, y, w * 0.8], [0, y - 4, w * 0.8]], '#3c7c5c')
      poly(c, [-8, -9, 8, -9, 6.4, 0, -6.4, 0], '#fff4e8', 0.5)
      box(c, -9, -10.6, 18, 2.4, '#fffaf2', 0.4)
      for (const [x, k] of [[-4, 0], [0, 2], [4, 0]] as const) dot(c, x, -4.6, 1.2, PIETRA[k])
    },
    // the moonlight garden: a stone lotus basin under excavation, stakes and string
    (c) => {
      for (const x of [-22, 22]) rod(c, [x, 0, x, -13], 1.6, '#b88450')
      rod(c, [-22, -11, 0, -9.6, 22, -11], 0.6, '#fff0d0', false)
      for (const x of [-13, 13]) poly(c, [x - 1.4, -10.4, x + 1.4, -10.4, x, -6.4], '#e8644c', 0)
      for (const [dx, h] of [[-13, 7], [13, 7], [-7, 9], [7, 9], [0, 10]] as const) poly(c, [dx - 5, 0, dx - 4.4, -h * 0.6, dx, -h, dx + 4.4, -h * 0.6, dx + 5, 0], Math.abs(dx) === 7 ? '#d08c74' : '#e4a88c', 0.4)
      rod(c, [16, 0, 26, -22], 1.4, '#c89058')
      poly(c, [23, -20, 29, -20, 28, -27, 25, -27], '#8c94a8', 0.4)
    },
    // river bank: a ferry drawn up on the sand with a pole
    (c) => {
      poly(c, [-24, -11, -18, -9, 16, -9, 25, -13, 17, 0, -15, 0], '#3c8c9c', 0.6)
      poly(c, [-24, -11, -18, -9, 16, -9, 25, -13, 23.4, -10, 15, -6.4, -17, -6.4, -22, -8.4], '#f0b44c', 0.3)
      for (const x of [-10, 2]) box(c, x, -10.4, 6, 2, '#b87850', 0.3)
      orb(c, -14, -4, 1.8, 1.8, '#fff6e4', 0.3)
      dot(c, -14, -4, 0.9, '#2c3c5c')
      rod(c, [12, -4, 20, -46], 1.4, '#c89058')
      poly(c, [19.4, -44, 8, -41, 19, -36], '#e8644c', 0.3)
    },
    // the red fort: a pillar with a bracket capital, bells on a rope
    (c) => {
      pillar(c, -11, 0, 34, 7, '#c86450')
      pillar(c, 11, 0, 34, 7, '#c86450')
      box(c, -19, -42, 38, 6, '#dc7c60', 0.5)
      for (let k = 0; k < 5; k++) poly(c, [-18 + k * 7.6, -42, -18 + k * 7.6, -46, -14.6 + k * 7.6, -49, -11.4 + k * 7.6, -46, -11.4 + k * 7.6, -42], '#e48c6c', 0.4)
      rod(c, [-8, -36, 0, -32.6, 8, -36], 0.8, '#fff0d0', false)
      for (const x of [-4.4, 0, 4.4]) {
        const y = -33.4 + Math.abs(x) * 0.2
        poly(c, [x - 1, y, x + 1, y, x + 2, y + 5, x - 2, y + 5], '#f0b84c', 0.4)
        dot(c, x, y + 5.6, 0.8, '#8c5030')
      }
    },
    // hall of mirrors: a tiered stand of oil lamps
    (c) => {
      box(c, -7, -2.6, 14, 2.6, '#c88c34', 0.4)
      rod(c, [0, -3, 0, -42], 2, '#e0a848')
      for (const [y, w] of [[-14, 12], [-25, 9], [-35, 6]] as const) {
        poly(c, [-w, y, w, y, w * 0.4, y + 3.4, -w * 0.4, y + 3.4], '#f0bc58', 0.4)
        for (const x of [-w + 1, 0, w - 1]) {
          orb(c, x, y - 3, 1.5, 2.8, '#ffcc60', 0)
          orb(c, x, y - 2.4, 0.7, 1.5, '#fffbe0', 0)
        }
      }
      onion(c, 0, -41, 2.6, '#e0a848')
    },
    // the well house: rope wheel on two posts with its clay buckets
    (c) => {
      for (const x of [-15, 15]) rod(c, [x * 1.2, 0, x * 0.3, -32], 2.4, '#9c6240')
      orb(c, 0, -31, 9.4, 9.4, '#b87c4c', 0.6)
      dot(c, 0, -31, 6.4, '#6c3c34')
      for (let k = 0; k < 4; k++) rod(c, [Math.cos(k * 0.785) * -8, -31 - Math.sin(k * 0.785) * 8, Math.cos(k * 0.785) * 8, -31 + Math.sin(k * 0.785) * 8], 1.2, '#d89c60', false)
      dot(c, 0, -31, 1.8, '#f0c484')
      for (const s of [-1, 1]) {
        rod(c, [s * 9.4, -31, s * 9.4, -13], 0.8, '#e8d0a0', false)
        poly(c, [s * 9.4 - 3.4, -14, s * 9.4 + 3.4, -14, s * 9.4 + 2.4, -7, s * 9.4 - 2.4, -7], '#d07c50', 0.4)
      }
    },
    // gate of the walled tomb-garden: a marble screen with a star lattice
    (c) => {
      box(c, -16, -36, 32, 36, '#fff4e8', 0.6)
      box(c, -12.6, -32, 25.2, 26, '#8c5c68', 0.3)
      for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
        const x = -9.4 + k * 6.3
        const y = -29 + j * 6.4
        poly(c, [x, y - 3.4, x + 3.3, y, x, y + 3.4, x - 3.3, y], '#fff4e8', 0)
        poly(c, [x, y - 1.7, x + 1.6, y, x, y + 1.7, x - 1.6, y], '#c86c60', 0)
      }
      box(c, -18, -39, 36, 3.6, '#fffaf2', 0.4)
      for (const x of [-15, 15]) onion(c, x, -39, 3, '#fff4e8')
    },
    // the long pool: a stone lotus fountain
    (c) => {
      poly(c, [-20, -7, 20, -7, 16, 0, -16, 0], '#e8dcdc', 0.5)
      box(c, -22, -9, 44, 2.6, '#fff8f0', 0.4)
      flat(c, -19, -8.8, 38, 1.2, '#8cd0dc')
      for (const [dx, h] of [[-8, 6], [8, 6], [-4, 9], [4, 9], [0, 10]] as const) poly(c, [dx * 0.4 - 2.6, -9, dx - 2.4, -9 - h * 0.6, dx, -9 - h, dx + 2.4, -9 - h * 0.6, dx * 0.4 + 2.6, -9], Math.abs(dx) === 4 ? '#f4a8bc' : '#fcc8d4', 0.4)
      for (const s of [-1, 1]) for (const [a, h] of [[7, -36], [14, -30]] as const) rod(c, [s * 0.8, -18, s * a * 0.4, h, s * a * 0.8, h + 4, s * a, -10], 0.9, 'rgba(214,242,250,0.9)', false)
      rod(c, [0, -18, 0, -41], 1.3, 'rgba(236,250,255,0.95)', false)
    },
  ],
  z: [
    // two marble panels of inlaid flowers with a vase between
    (c) => {
      for (const x of [-34, 34]) {
        box(c, x - 14, -52, 28, 52, '#f4e6da', 0.6)
        box(c, x - 11, -48, 22, 43, '#fffaf0', 0.3)
        for (const [dx, h, k] of [[-6, 20, 2], [0, 30, 0], [6, 20, 3]] as const) inlayFlower(c, x + dx, -9, h, PIETRA[k])
        box(c, x - 15.4, -56, 30.8, 4.4, '#fff8ee', 0.4)
      }
      poly(c, [-7, -26, 7, -26, 10, -15, 5, -2, -5, -2, -10, -15], '#fff4e8', 0.6)
      box(c, -6, -2.4, 12, 2.4, '#d8a43c', 0.3)
      box(c, -8, -28, 16, 2.6, '#d8a43c', 0.3)
      for (const [x, k] of [[-5, 1], [0, 0], [5, 1]] as const) dot(c, x, -14, 1.9, PIETRA[k])
      crown(c, [[-7, -32, 5], [7, -32, 5], [0, -36, 6]], '#4c9468')
      for (const [x, y] of [[-8, -34], [-2, -39], [4, -34], [9, -36], [1, -32]] as const) {
        dot(c, x, y, 2.6, '#e8607c')
        dot(c, x - 0.6, y - 0.6, 1, '#ffc0c8')
      }
    },
    // the lost pool: a corner tower with its eight-sided pavilion, half buried in green
    (c) => {
      poly(c, [-20, 0, -17, -34, 17, -34, 20, 0], '#c46850', 0.6)
      for (const y of [-11, -22]) flat(c, -18, y, 36, 1, '#8c4038')
      mihrab(c, 0, 0, 7, 19, '#6c3038', 0.4)
      box(c, -22, -38, 44, 4.4, '#e48c6c', 0.5)
      for (const x of [-15, -5, 5, 15]) pillar(c, x, -38, 17, 3.4, '#dc7c60')
      poly(c, [-23, -55, 23, -55, 18, -59.4, -18, -59.4], '#e89878', 0.5)
      onion(c, 0, -59, 9, '#f8e8dc')
      crown(c, [[-30, -8, 9], [-38, -5, 6], [30, -7, 8], [38, -4, 5]], '#5c9c60')
      for (const [x, y] of [[-32, -13], [-27, -8], [31, -12], [36, -6]] as const) dot(c, x, y, 1.6, '#ffd8a0')
    },
    // the river landing: drying cloths on lines
    fitted(0.62, -8, (c) => {
      for (const x of [-46, 0, 46]) {
        rod(c, [x - 4, 0, x, -46], 1.6, '#b88450')
        rod(c, [x + 4, 0, x, -46], 1.6, '#b88450')
      }
      for (const x of [-46, 0]) rod(c, [x, -44, x + 23, -40, x + 46, -44], 0.8, '#f4e4c4', false)
      for (const [x, w, h, col] of [[-41, 11, 26, '#e8644c'], [-28, 9, 22, '#f0b44c'], [-17, 12, 28, '#3c9c9c'], [5, 12, 27, '#e87c9c'], [19, 9, 21, '#fff2dc'], [30, 11, 26, '#5c78b8']] as const) {
        poly(c, [x, -42, x + w, -41.4, x + w - 1, -42 + h, x + w * 0.5, -40 + h, x + 1, -42.6 + h], col, 0.4)
        flat(c, x + 1.2, -46 + h, w - 3, 1.4, warm(col))
        flat(c, x + w * 0.66, -40, 1.2, h - 6, cool(col))
      }
      poly(c, [-8, -9, 9, -9, 7, 0, -6, 0], '#c8905c', 0.4)
      crown(c, [[-3, -10, 3.6], [4, -10, 3.6]], '#fff0e0')
    }),
    // the fort gate: two round bastions and a pointed arch
    (c) => {
      box(c, -22, -56, 44, 56, '#c86450', 0.6)
      mihrab(c, 0, 0, 14, 46, '#f0dccc', 0.5)
      mihrab(c, 0, 0, 10.6, 39, '#5c2c38', 0)
      for (const s of [-1, 1]) {
        box(c, s * 34 - 13, -62, 26, 62, '#b85444', 0.6)
        for (const y of [-14, -36]) flat(c, s * 34 - 13, y, 26, 2, '#f0dccc')
        for (let k = 0; k < 4; k++) poly(c, [s * 34 - 14 + k * 7, -62, s * 34 - 14 + k * 7, -67, s * 34 - 10.6 + k * 7, -70.4, s * 34 - 7.2 + k * 7, -67, s * 34 - 7.2 + k * 7, -62], '#dc7c60', 0.4)
        mihrab(c, s * 34, -42, 4, 12, '#5c2c38', 0.3)
      }
      for (const x of [-15, 0, 15]) onion(c, x, -56, 3.6, '#fff0e4')
    },
    // the mirrored niche: a wall of small arches, glass stars and flames
    fitted(1, 13, (c) => {
      box(c, -36, -62, 72, 62, '#2c6c64', 0.6)
      for (let k = 0; k < 9; k++) for (const y of [-57, -4.6]) poly(c, [-32 + k * 8, y - 3, -29.4 + k * 8, y, -32 + k * 8, y + 3, -34.6 + k * 8, y], k % 2 ? '#e8f4f0' : '#f0c45c', 0)
      for (const x of [-22, 0, 22]) {
        mihrab(c, x, -10, 9, 42, '#f0c45c', 0.3)
        mihrab(c, x, -10, 7.4, 38.4, '#1c4448', 0)
        for (const [dx, dy, r] of [[0, -34, 1.5], [-3.6, -26, 1.1], [3.6, -26, 1.1]] as const) dot(c, x + dx, dy, r, '#dcf4f4')
        poly(c, [x - 4, -13, x + 4, -13, x + 2, -10, x - 2, -10], '#e0a848', 0)
        orb(c, x, -17, 2, 4, '#ffb84c', 0)
        orb(c, x, -16, 1, 2.2, '#fffbe0', 0)
      }
      box(c, -39, -66, 78, 5, '#f0c45c', 0.4)
    }),
    // the water works: the big wheel with its pots and the ramp's ox yoke
    (c) => {
      for (const x of [-22, 22]) box(c, x - 3, -40, 6, 40, '#a85444', 0.5)
      for (const [r, col] of [[27, '#8c5438'], [23, '#d89c60'], [20.4, '#8c5438']] as const) {
        c.beginPath()
        c.arc(0, -38, r, 0, Math.PI * 2)
        c.strokeStyle = col
        c.lineWidth = r === 23 ? 5 : 1.6
        c.stroke()
      }
      for (let k = 0; k < 4; k++) rod(c, [Math.cos(k * 0.785) * -23, -38 - Math.sin(k * 0.785) * 23, Math.cos(k * 0.785) * 23, -38 + Math.sin(k * 0.785) * 23], 2, '#c08450')
      orb(c, 0, -38, 5, 5, '#e8b070', 0.5)
      for (let k = 0; k < 10; k++) orb(c, Math.cos(k * 0.628) * 27, -38 + Math.sin(k * 0.628) * 27, 3.2, 3.8, k % 2 ? '#d07c50' : '#e09464', 0.4)
      box(c, -44, -9, 88, 9, '#b8604c', 0.5)
      flat(c, -20, -8.6, 40, 2.6, '#7cc8d0')
      for (const x of [-44, 38]) box(c, x, -14, 6, 14, '#d07860', 0.4)
    },
    // the great gate: inlaid stars and flowers either side of a white arch, slim turrets above
    (c) => {
      box(c, -42, -58, 84, 58, '#b85444', 0.6)
      box(c, -19, -62, 38, 62, '#fff2e6', 0.5)
      mihrab(c, 0, 0, 13, 48, '#b85444', 0.3)
      mihrab(c, 0, 0, 10, 41, '#4c2834', 0)
      for (const s of [-1, 1]) {
        box(c, s * 30 - 8, -51, 16, 44, '#fff2e6', 0.3)
        for (const y of [-42, -28.6, -15.4]) {
          poly(c, [s * 30, y - 6, s * 30 + 6, y, s * 30, y + 6, s * 30 - 6, y], '#c8442c', 0)
          poly(c, [s * 30, y - 3.4, s * 30 + 3.4, y, s * 30, y + 3.4, s * 30 - 3.4, y], '#f8d8a0', 0)
          dot(c, s * 30, y, 1.3, '#2c8c70')
        }
      }
      box(c, -45, -62, 26, 4.4, '#e48c6c', 0.4)
      box(c, 19, -62, 26, 4.4, '#e48c6c', 0.4)
      for (const x of [-40, 40]) {
        pillar(c, x, -62, 9, 5, '#fff2e6')
        onion(c, x, -71, 3.6, '#fff8f0')
      }
      for (const x of [-10, 0, 10]) onion(c, x, -62, 3.2, '#fff8f0')
    },
    // the long pool: a marble terrace bench between two cypresses
    fitted(0.68, -8, (c) => {
      for (const s of [-1, 1]) {
        for (const [y, w] of [[-14, 7], [-24, 7.4], [-34, 6.4], [-44, 5], [-54, 3.2]] as const) crown(c, [[s * 40 - w * 0.4, y, w * 0.8], [s * 40 + w * 0.4, y, w * 0.8], [s * 40, y - 5, w * 0.8]], '#3c7c5c')
        poly(c, [s * 40 - 8, -8, s * 40 + 8, -8, s * 40 + 6, 0, s * 40 - 6, 0], '#fff4e8', 0.5)
      }
      box(c, -24, -34, 48, 22, '#f0e2dc', 0.5)
      for (let k = 0; k < 5; k++) {
        const x = -18.4 + k * 9.2
        poly(c, [x, -32, x + 4, -23.4, x, -15, x - 4, -23.4], '#b08c98', 0)
        poly(c, [x, -28, x + 2, -23.4, x, -19, x - 2, -23.4], '#fff6ee', 0)
      }
      box(c, -27, -37, 54, 3.4, '#fffaf4', 0.4)
      box(c, -29, -13, 58, 4.4, '#fffaf4', 0.5)
      for (const x of [-22, 18]) box(c, x, -8.6, 5, 8.6, '#ecdcd8', 0.4)
      orb(c, -10, -16, 5, 2.8, '#d85c4c', 0.4)
      orb(c, 8, -16, 5, 2.8, '#e8a848', 0.4)
    }),
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Ushuaia (all cloth, grass and smoke lean right)

const SNOW = '#f8fcff'

/** rope-netted king crab pot: a truncated cone of iron hoops */
function crabPot(c: Ctx, x: number, y: number, k = 1) {
  poly(c, [x - 9 * k, y, x - 6 * k, y - 11 * k, x + 6 * k, y - 11 * k, x + 9 * k, y], '#c8805c', 0.5)
  for (let i = 0; i < 5; i++) {
    rod(c, [x - 8 * k + i * 3.6 * k, y - 0.6, x - 5 * k + i * 3 * k, y - 10.6 * k], 0.5, '#6c4444', false)
    rod(c, [x - 5.4 * k + i * 3 * k, y - 10.6 * k, x - 7 * k + i * 4 * k, y - 0.6], 0.5, '#6c4444', false)
  }
  for (const [q, w] of [[0, 9], [5.4, 7.6], [11, 6]] as const) rod(c, [x - w * k, y - q * k, x + w * k, y - q * k], 1.1, '#5c5468')
}

/** wind-combed lenga: trunk bowed right, flat pads of leaves streaming one way */
function windTree(c: Ctx, x: number, h: number, leaf: string) {
  rod(c, [x, 0, x - 1.6, -h * 0.34, x + h * 0.08, -h * 0.66, x + h * 0.3, -h * 0.84], h * 0.075, '#7c6464')
  for (const [a, b] of [[0.42, 0.36], [0.6, 0.5]] as const) rod(c, [x + h * 0.02, -h * a, x + h * b, -h * (a + 0.12)], h * 0.04, '#7c6464')
  // each layer of leaves: soft humps on the windward side, combed out into wisps downwind; the lit copy rides a little higher
  const pad = (x0: number, x1: number, y: number, t: number, col: string, ink: number) => {
    const w = x1 - x0
    c.beginPath()
    c.moveTo(x0, y)
    c.bezierCurveTo(x0 - w * 0.02, y - t * 1.3, x0 + w * 0.12, y - t * 1.9, x0 + w * 0.24, y - t * 1.4)
    c.bezierCurveTo(x0 + w * 0.32, y - t * 2.3, x0 + w * 0.48, y - t * 2, x0 + w * 0.54, y - t * 1.3)
    c.quadraticCurveTo(x0 + w * 0.76, y - t * 1.7, x1, y - t * 0.8)
    c.quadraticCurveTo(x0 + w * 0.86, y - t * 0.6, x0 + w * 0.76, y - t * 0.4)
    c.quadraticCurveTo(x0 + w * 0.86, y - t * 0.2, x0 + w * 0.92, y + t * 0.2)
    c.quadraticCurveTo(x0 + w * 0.7, y + t * 0.5, x0 + w * 0.5, y + t * 0.2)
    c.bezierCurveTo(x0 + w * 0.4, y + t * 0.9, x0 + w * 0.26, y + t * 0.8, x0 + w * 0.2, y + t * 0.3)
    c.quadraticCurveTo(x0 + w * 0.06, y + t * 0.6, x0, y)
    if (ink) {
      c.strokeStyle = deep(leaf)
      c.lineWidth = ink * 2
      c.stroke()
    }
    c.fillStyle = col
    c.fill()
  }
  for (const [k, a, b, t] of [[0.47, 0.08, 0.72, 0.055], [0.62, -0.04, 0.98, 0.08], [0.78, -0.02, 1.08, 0.085], [0.92, 0.12, 0.92, 0.06]] as const) {
    pad(x + h * a, x + h * b, -h * k, h * t, cool(leaf), 0.6)
    pad(x + h * (a + 0.015), x + h * (b - 0.1), -h * (k + t * 0.4), h * t * 0.76, leaf, 0)
    pad(x + h * (a + 0.05), x + h * (a + (b - a) * 0.62), -h * (k + t * 0.95), h * t * 0.36, warm(leaf), 0)
    for (let q = 0; q < 6; q++) {
      const px = x + h * (a + (b - a) * (0.2 + q * 0.12))
      rod(c, [px, -h * (k + (q % 3) * t * 0.3) + h * t * 0.2, px + h * 0.06, -h * (k + (q % 3) * t * 0.3) + h * t * 0.14], 0.8, q % 2 ? warm(leaf) : deep(leaf), false)
    }
  }
}

const ushuaia: CityScenes = {
  // the crane driver's corner: a hut of painted tin, rope coil, crab pots, a gourd of mate steaming on the sill, a pennant pulled straight
  s: (c) => {
    box(c, -22, -42, 34, 42, '#3c7c94', 0.6)
    for (let k = 0; k < 8; k++) flat(c, -20 + k * 4.2, -41, 0.9, 40, 'rgba(20,48,72,0.34)')
    box(c, -17, -34, 16, 14, '#ffe0a0', 0.5)
    rod(c, [-9, -34, -9, -20], 0.9, '#fff4e4', false)
    box(c, -19, -20, 20, 2.4, '#e8d8c0', 0.4)
    orb(c, -13, -22.6, 2, 2.2, '#a85c3c', 0.4)
    rod(c, [-12.4, -24, -11, -27.4], 0.6, '#dce0ec', false)
    box(c, 2, -28, 8, 28, '#c8503c', 0.4)
    dot(c, 8.2, -13, 0.8, '#ffe0a0')
    poly(c, [-26, -41, -18, -52, 9, -52, 16, -41], '#c8503c', 0.6)
    for (let k = 0; k < 6; k++) rod(c, [-15 + k * 4.6, -51.4, -20 + k * 6.4, -41.6], 0.6, '#8c3034', false)
    snowCap(c, -18, -52, 27, 2.2)
    rod(c, [10, -48, 10, -72], 1.2, '#dcd0c0')
    poly(c, [10, -72, 27, -70, 21, -67.4, 27, -65, 10, -65], '#f4b83c', 0.4)
    crabPot(c, 25, 0, 1.05)
    for (const [y, r] of [[-1.6, 7], [-4, 6.2], [-6, 5.2]] as const) orb(c, -32, y, r, 2, '#d8b480', 0.5)
  },
  // lamp: weathered teal post, lantern with a storm cage
  l: (c) => {
    ironPost(c, '#3c5c6c')
    lanternHead(c, '#3c5c6c')
    snowCap(c, -3.4, -41.6, 6.8, 1.6)
    rod(c, [-3, -35.4, 3, -35.4], 0.6, '#3c5c6c', false)
  },
  t: [
    // pier: mooring post with a gull and a ring buoy
    (c) => {
      box(c, -4, -26, 8, 26, '#94806c', 0.6)
      for (const y of [-6, -15]) rod(c, [-4.4, y, 4.4, y + 0.6], 1.6, '#e8d0a0')
      snowCap(c, -4, -26, 8, 1.4)
      c.beginPath()
      c.arc(0, -11, 6.4, 0, Math.PI * 2)
      c.strokeStyle = '#8c2c34'
      c.lineWidth = 4.4
      c.stroke()
      c.strokeStyle = '#f0604c'
      c.lineWidth = 3.2
      c.stroke()
      for (const [x, y] of [[-6.4, -11], [6.4, -11], [0, -17.4], [0, -4.6]] as const) dot(c, x, y, 1.6, '#fff8ec')
      orb(c, 0, -31.4, 4.6, 2.8, '#fbf8f4', 0.5)
      poly(c, [-3, -32, -9, -30.6, -3, -29.8], '#8c94ac', 0.3)
      orb(c, 3.6, -34.4, 2.2, 2.1, '#fffdf8', 0.5)
      poly(c, [5.4, -34.8, 8.6, -33.8, 5.4, -33.4], '#f4a83c', 0.3)
      dot(c, 4.2, -34.8, 0.5, '#2c2434')
      for (const x of [-1, 1.4]) rod(c, [x, -28.8, x, -26.6], 0.6, '#f4a83c', false)
    },
    // channel: a channel marker, pots stacked on the shore
    (c) => {
      crabPot(c, -9, 0, 0.95)
      crabPot(c, 10, 0, 0.95)
      crabPot(c, 0, -10.6, 0.95)
      rod(c, [18, 0, 18, -36], 1.3, '#dcd0c0')
      poly(c, [18, -36, 30, -34, 18, -29], '#f0604c', 0.4)
    },
    // glacier: a snowy pole with way boards, icicles on the boards
    (c) => {
      rod(c, [0, 0, 0, -44], 2.4, '#8c6c5c')
      for (const [x, y, w, col, s] of [[-2, -38, 20, '#d8604c', 1], [-17, -28, 20, '#3c7c9c', -1]] as const) {
        poly(c, s > 0 ? [x, y - 6, x + w - 4, y - 6, x + w, y - 3, x + w - 4, y, x, y] : [x + w, y - 6, x + 4, y - 6, x, y - 3, x + 4, y, x + w, y], col, 0.5)
        rod(c, [x + 5, y - 3, x + w - 6, y - 3], 0.9, '#fff4e4', false)
        for (const d of [5, 9, 13]) poly(c, [x + d - 0.9, y, x + d + 0.9, y, x + d, y + 3 + (d % 3)], '#d8f0fc', 0.3)
        snowCap(c, x + 2, y - 6, w - 4, 1.4)
      }
      snowCap(c, -9, -0.6, 18, 2.6)
    },
    // flag trees
    (c) => {
      windTree(c, -6, 50, '#c86c3c')
      for (let k = 0; k < 6; k++) rod(c, [-14 + k * 5, 0, -12.6 + k * 5, -4, -8.6 + k * 5, -5.4], 0.9, '#d8bc6c', false)
    },
    // the museum: an iron bunk with a folded striped blanket and a potted plant on the sill
    (c) => {
      for (const x of [-18, 18]) rod(c, [x, 0, x, -21], 1.6, '#5c7c74')
      for (const y of [-20.4, -14]) rod(c, [-18, y, -18, y], 1.8, '#5c7c74', false)
      box(c, -18, -9, 36, 2.4, '#5c7c74', 0.4)
      box(c, -17, -13, 34, 4.4, '#f4e8d0', 0.4)
      box(c, 2, -17.6, 14, 4.8, '#c85c44', 0.4)
      for (const x of [5, 9, 13]) flat(c, x, -17.6, 1.4, 4.8, '#ffdc9c')
      orb(c, -11.4, -14.6, 5, 2.4, '#fffaf0', 0.4)
      poly(c, [-3.4, -29, 3.4, -29, 2.4, -23, -2.4, -23], '#c87850', 0.4)
      box(c, -8, -23, 16, 1.6, '#e0c080', 0.3)
      crown(c, [[-2.4, -31, 3], [2.4, -31, 3], [0, -34, 3.4]], '#5c9c6c')
      dot(c, -1.4, -34, 1.2, '#f07c8c')
      dot(c, 2.4, -32, 1.2, '#f07c8c')
    },
    // forest line: a cut stump with an axe and stacked billets
    (c) => {
      poly(c, [-12, 0, -9, -12, 7, -12, 10, 0], '#8c5c48', 0.6)
      orb(c, -1, -12, 8.4, 2.6, '#f0cc94', 0.5)
      orb(c, -1, -12, 4.4, 1.3, '#d8a470', 0)
      rod(c, [2, -13, 14, -28], 1.7, '#c89058')
      poly(c, [-1.6, -13, 1, -18, 5, -15, 3, -11.6], '#a8b4c4', 0.4)
      for (const [x, y] of [[17, -3], [24, -3], [20.5, -8.6]] as const) {
        orb(c, x, y, 3.4, 3, '#e8bc84', 0.5)
        dot(c, x, y, 1.2, '#b87c54')
      }
      snowCap(c, 14, -11, 12, 1.2)
    },
    // the lighthouse rock: three cormorants on a stone
    (c) => {
      poly(c, [-19, 0, -15, -8, -6, -13, 7, -11, 16, -6, 20, 0], '#5c6878', 0.6)
      poly(c, [-15, -8, -6, -13, 7, -11, 1, -8.6, -8, -7.4], '#a4b0b4', 0)
      for (const [x, y, k] of [[-8, -11, 1], [2, -11, 1.14], [11, -8, 0.94]] as const) {
        poly(c, [x - 3 * k, y - 6 * k, x - 5.4 * k, y + 1, x - 1 * k, y - 1], '#2c3448', 0.3)
        orb(c, x, y - 6 * k, 3 * k, 5.4 * k, '#3c465c', 0.5)
        orb(c, x + 0.9 * k, y - 5.6 * k, 1.8 * k, 4.4 * k, '#fff8f0', 0)
        rod(c, [x + 0.4, y - 10 * k, x + 0.9 * k, y - 15 * k], 2.2 * k, '#3c465c')
        orb(c, x + 1.3 * k, y - 16 * k, 1.9 * k, 1.7 * k, '#3c465c', 0.4)
        rod(c, [x + 2.8 * k, y - 16 * k, x + 6 * k, y - 15.6 * k], 0.9, '#f0a848', false)
        dot(c, x + 1.7 * k, y - 16.4 * k, 0.5, '#8cdcf0')
      }
    },
  ],
  z: [
    // the tourist pier: stacked containers and a small quay crane
    (c) => {
      for (const [x, y, w, col] of [[-50, 0, 40, '#c8503c'], [-46, -17, 36, '#3c7c94'], [12, 0, 38, '#d89c3c']] as const) {
        box(c, x, y - 17, w, 17, col, 0.6)
        for (let k = 1; k < w / 4; k++) flat(c, x + k * 4, y - 15.4, 1.1, 14, 'rgba(30,24,48,0.24)')
        for (const d of [0, w - 2.4]) flat(c, x + d, y - 17, 2.4, 17, 'rgba(255,240,216,0.3)')
      }
      snowCap(c, -46, -34, 36, 2)
      snowCap(c, 12, -17, 38, 2)
      for (const x of [-4, 8]) rod(c, [x, 0, 2, -58], 2.2, '#e8b83c')
      for (const y of [-14, -30, -46]) rod(c, [2 - (58 + y) * 0.09, y, 2 + (58 + y) * 0.09, y], 1.4, '#e8b83c')
      rod(c, [-14, -58, 44, -66], 2.8, '#e8b83c')
      rod(c, [2, -58, 4, -74, 40, -65.6], 1, '#8c7c80', false)
      box(c, -16, -61, 8, 8, '#6c6478', 0.5)
      rod(c, [36, -65, 36, -38], 0.8, '#5c5468', false)
      rod(c, [36, -38, 38.4, -35, 36, -32.4, 34, -34.4], 1.3, '#5c5468')
    },
    // the channel: sea lions on a rock
    fitted(0.74, 15.5, (c) => {
      poly(c, [-52, 0, -44, -10, -24, -17, 6, -20, 30, -13, 46, -8, 53, 0], '#566272', 0.7)
      poly(c, [-44, -10, -24, -17, 6, -20, 30, -13, 14, -13, -12, -12], '#a8b8bc', 0)
      const lion = (x: number, y: number, k: number, col: string) => {
        c.beginPath()
        c.moveTo(x - 19 * k, y)
        c.quadraticCurveTo(x - 10 * k, y - 9 * k, x + 1 * k, y - 11 * k)
        c.quadraticCurveTo(x + 5 * k, y - 22 * k, x + 10 * k, y - 23 * k)
        c.quadraticCurveTo(x + 17 * k, y - 23 * k, x + 17 * k, y - 18 * k)
        c.quadraticCurveTo(x + 13 * k, y - 15 * k, x + 13 * k, y - 8 * k)
        c.quadraticCurveTo(x + 12 * k, y, x + 6 * k, y)
        c.closePath()
        c.strokeStyle = deep(col)
        c.lineWidth = 1.4
        c.stroke()
        c.fillStyle = col
        c.fill()
        rod(c, [x - 8 * k, y - 7 * k, x + 2 * k, y - 10 * k, x + 7 * k, y - 20 * k], 2 * k, warm(col), false)
        poly(c, [x + 4 * k, y - 7 * k, x - 2 * k, y + 1, x + 6 * k, y + 1, x + 9 * k, y - 6 * k], cool(col), 0)
        dot(c, x + 11.6 * k, y - 19.6 * k, 1.1 * k, '#2c1c28')
        dot(c, x + 16.6 * k, y - 19 * k, 1.3 * k, '#2c1c28')
      }
      lion(-24, -14, 0.92, '#a87c5c')
      lion(28, -10, 0.8, '#8c6450')
      lion(2, -18, 1.16, '#94684c')
    }),
    // the glacier road: a chairlift pylon with one chair, deep drift at its foot
    (c) => {
      rod(c, [-52, -68, 52, -62], 1, '#4c5468', false)
      poly(c, [-5, 0, -2.6, -64, 2.6, -64, 5, 0], '#7c94a4', 0.6)
      for (let k = 0; k < 7; k++) rod(c, [-3.6 + k * 0.14, -8 - k * 8, 3.6 - k * 0.14, -12 - k * 8], 0.8, '#4c6478', false)
      box(c, -15, -68, 30, 4, '#c8503c', 0.5)
      for (const x of [-12, -6, 6, 12]) dot(c, x, -63.4, 2, '#4c5468')
      snowCap(c, -15, -68, 30, 2.2)
      rod(c, [30, -63, 30, -44], 1.4, '#4c5468')
      rod(c, [22, -44, 38, -44, 38, -33, 22, -33, 22, -44], 1.2, '#4c5468')
      box(c, 21, -34, 18, 3, '#e8a83c', 0.4)
      snowCap(c, 22, -34, 16, 1.6)
      orb(c, -14, -1, 18, 5, '#e8f4fc', 0.5)
      orb(c, 14, -0.6, 22, 6, '#f8fcff', 0.5)
      for (const x of [-12, -7, 8, 13]) poly(c, [x - 1.1, -64, x + 1.1, -64, x, -56 - (Math.abs(x) % 3)], '#d8f0fc', 0.3)
    },
    // the wind road: an old fence, a great flag tree over it
    (c) => {
      windTree(c, -26, 78, '#d08040')
      for (let k = 0; k < 6; k++) {
        const x = -46 + k * 18
        rod(c, [x, 0, x + 2.4, -17 + (k % 2) * 2], 2.2, '#a4907c')
      }
      rod(c, [-46, -12, -10, -13, 26, -11, 46, -13], 1.3, '#b8a48c')
      rod(c, [-46, -6, -10, -6.4, 26, -5, 46, -6.4], 1.3, '#b8a48c')
      for (let k = 0; k < 16; k++) rod(c, [-50 + k * 6.4, 0, -48.4 + k * 6.4, -4.4, -44 + k * 6.4, -6 - (k % 3)], 0.9, k % 2 ? '#d8bc6c' : '#b8984c', false)
    },
    // the museum corridor: an open green door with warm light, a ship model on a plinth, a picture
    fitted(1, -7.5, (c) => {
      box(c, -48, -64, 58, 64, '#ecd090', 0.6)
      flat(c, -48, -20, 58, 20, 'rgba(92,124,116,0.5)')
      box(c, -40, -52, 24, 52, '#fff0c8', 0.4)
      box(c, -38, -50, 20, 50, '#8c5c4c', 0)
      poly(c, [-18, -50, -4, -46, -4, 0, -18, 0], '#5c8478', 0.6)
      box(c, -14.4, -42, 7, 8, '#ffe4a4', 0.3)
      for (const x of [-12.4, -10.2]) flat(c, x, -42, 0.8, 8, '#3c5c54')
      dot(c, -6.6, -22, 1.2, '#e8c060')
      orb(c, -28, -42, 3.4, 3.4, '#fff0b0', 0.3)
      rod(c, [-28, -50, -28, -45.4], 0.7, '#4c3c40', false)
      box(c, 16, -17, 30, 17, '#a8704c', 0.6)
      box(c, 14, -19.4, 34, 2.8, '#d8a068', 0.4)
      poly(c, [19, -26, 43, -26, 39, -20, 22, -20], '#c8503c', 0.4)
      rod(c, [31, -26, 31, -46], 1, '#7c5444')
      poly(c, [32, -45, 43, -37, 42, -29, 32, -29], '#fff8e8', 0.4)
      poly(c, [30, -42, 21, -29, 30, -29], '#fff0d4', 0.4)
      box(c, 16, -62, 28, 11, '#c8a060', 0.4)
      flat(c, 18, -60, 24, 7, '#8cc0d4')
      poly(c, [18, -53, 25, -58.6, 30, -54.6, 36, -59, 42, -53], '#fff8f0', 0)
    }),
    // the railway: a small green steam engine, smoke combed to the right
    fitted(0.72, 16, (c) => {
      rod(c, [-54, -0.6, 54, -0.6], 1.6, '#6c6478')
      for (let k = 0; k < 9; k++) box(c, -52 + k * 12.4, -0.8, 6, 2.6, '#7c5444', 0.2)
      box(c, -46, -40, 24, 33, '#3c7458', 0.6)
      box(c, -42, -34, 14, 12, '#ffe0a0', 0.4)
      box(c, -50, -44, 32, 4.4, '#c8503c', 0.5)
      box(c, -22, -29, 48, 19, '#4c8c68', 0.6)
      for (const x of [-12, 2, 16]) flat(c, x, -29, 2, 19, '#e8b84c')
      orb(c, 27, -19.4, 4.6, 9.6, '#2c4c44', 0.6)
      dot(c, 28, -19.4, 2, '#e8b84c')
      orb(c, -5, -30, 5, 4.4, '#e8b84c', 0.5)
      poly(c, [12, -29, 13.4, -44, 10.4, -49, 22.6, -49, 19.6, -44, 21, -29], '#2c4c44', 0.5)
      box(c, -48, -11, 80, 4.4, '#c8503c', 0.4)
      poly(c, [30, -9, 42, -1, 30, -1], '#c8503c', 0.4)
      for (const [x, q] of [[-37, 6.4], [-20, 6.4], [2, 7.4], [20, 7.4]] as const) {
        orb(c, x, -q, q, q, '#3c3c4c', 0.5)
        dot(c, x, -q, q * 0.6, '#c8503c')
        for (let k = 0; k < 3; k++) rod(c, [x - Math.cos(k * 1.047) * q * 0.7, -q - Math.sin(k * 1.047) * q * 0.7, x + Math.cos(k * 1.047) * q * 0.7, -q + Math.sin(k * 1.047) * q * 0.7], 0.8, '#ffe0b0', false)
      }
      rod(c, [2, -7.4, 20, -7.4], 1.7, '#dce0ec')
      for (const [x, y, q] of [[19, -54, 4], [26, -58, 5.4], [35, -62, 6.6], [45, -65, 7]] as const) orb(c, x, y, q, q * 0.76, '#f4f0ec', 0.3)
    }),
    // the light: the great lens on its iron stand behind storm panes
    (c) => {
      box(c, -30, -8, 60, 8, '#f8f0e4', 0.6)
      box(c, -26, -14, 52, 6, '#c8443c', 0.5)
      box(c, -22, -62, 44, 48, '#ffeab4', 0.6)
      orb(c, 0, -38, 15, 21, '#a8dce4', 0.6)
      for (const q of [18, 13.6, 9, 4.6]) {
        c.beginPath()
        c.ellipse(0, -38, q * 0.72, q, 0, 0, Math.PI * 2)
        c.strokeStyle = q > 10 ? '#5ca4b8' : '#e8a83c'
        c.lineWidth = 1.2
        c.stroke()
      }
      orb(c, 0, -38, 3.4, 4.6, '#fff8d8', 0.3)
      for (const x of [-22, -7.4, 7.4, 22]) rod(c, [x, -62, x, -14], 1.4, '#7c4448')
      rod(c, [-22, -50, 22, -50], 0.9, '#7c4448', false)
      rod(c, [-22, -26, 22, -26], 0.9, '#7c4448', false)
      poly(c, [-28, -62, -14, -74, 14, -74, 28, -62], '#c8443c', 0.6)
      orb(c, 0, -76, 3.6, 3.6, '#e8b84c', 0.5)
      for (const s of [-1, 1]) {
        for (const d of [34, 42, 50]) rod(c, [s * d, 0, s * d, -15], 1.1, '#f8f0e4')
        rod(c, [s * 30, -15, s * 52, -15], 1.6, '#c8443c')
        rod(c, [s * 30, -8, s * 52, -8], 1, '#f8f0e4', false)
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Harbin

/** clear ice brickwork with a lamp frozen in every other brick */
function iceBricks(c: Ctx, x: number, y: number, w: number, h: number, glow: readonly string[]) {
  box(c, x, y, w, h, '#8cc4e4', 0.6)
  const n = Math.max(1, Math.round(w / 9))
  const m = Math.max(1, Math.round(h / 6))
  for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) {
    const u = x + (k * w) / n
    const v = y + (j * h) / m
    flat(c, u + 0.5, v + 0.5, w / n - 1, h / m - 1, (k * 2 + j) % 3 === 0 ? glow[(k + j) % glow.length] : 'rgba(220,244,255,0.5)')
    flat(c, u + 0.5, v + 0.5, w / n - 1, 0.8, 'rgba(255,255,255,0.85)')
  }
}

const NEON = ['#f07cc0', '#6ce4ec', '#ffcc64', '#a48cf4'] as const

/** onion dome of green scale with a gilt cap */
function greenDome(c: Ctx, x: number, y: number, r: number) {
  onion(c, x, y, r, '#4c9478')
  for (const d of [-0.4, 0, 0.4]) rod(c, [x + d * r, y - 1, x + d * r * 1.5, y - r * 0.9, x + d * r * 0.3, y - r * 1.7], 0.5, '#2c6454', false)
}

const harbin: CityScenes = {
  // the ice cutter's place: sawn blocks stacked on a sledge, the long two-handled saw, tongs, a kettle on a brazier under a felt windbreak
  s: (c) => {
    poly(c, [-38, 0, -34, -44, -12, -50, -12, 0], '#7c5c8c', 0.6)
    for (const x of [-34, -12]) rod(c, [x, 0, x, -50], 1.8, '#8c6458')
    rod(c, [-33, -30, -13, -34], 1.4, '#e8b860', false)
    rod(c, [-34, -16, -13, -18], 1.4, '#e8b860', false)
    snowCap(c, -34, -46, 22, 2.4)
    rod(c, [-6, -3, 38, -3, 43, -10], 2.2, '#a8704c')
    rod(c, [-6, -7, 36, -7], 1.8, '#a8704c')
    for (const x of [0, 14, 30]) rod(c, [x, -7, x, -3], 1.4, '#a8704c')
    for (const [x, y] of [[0, -8], [18, -8], [9, -22]] as const) {
      box(c, x, y - 13.4, 17, 13.4, '#8ccce8', 0.6)
      flat(c, x + 1, y - 12.6, 15, 1.4, '#f4fcff')
      poly(c, [x + 4, y - 11, x + 8, y - 11, x + 4, y - 1, x + 1.4, y - 1], 'rgba(255,255,255,0.5)', 0)
      for (const d of [11, 13.4]) dot(c, x + d, y - 5 - (d % 3), 0.7, '#f4fcff')
    }
    poly(c, [38, -48, 42, -47, 36, -12, 33.4, -13], '#c4ccdc', 0.5)
    for (let k = 0; k < 8; k++) poly(c, [38 - k * 0.6, -44 + k * 4, 35.6 - k * 0.6, -42.4 + k * 4, 37.6 - k * 0.6, -41 + k * 4], '#c4ccdc', 0)
    rod(c, [35, -49, 45, -47.6], 2, '#c8503c')
    orb(c, -23, -7, 7, 6, '#6c4c54', 0.5)
    flat(c, -28, -9.4, 10, 2, '#ff9c4c')
    orb(c, -23, -16.4, 5, 4.2, '#a8b0c4', 0.5)
    rod(c, [-18.6, -16, -15.6, -19], 1.4, '#a8b0c4')
    rod(c, [-26, -20, -23, -23.4, -20, -20], 1, '#6c5464', false)
  },
  // lamp: cast-iron post of Central Street with two white globes, snow on the arm
  l: (c) => {
    ironPost(c, '#2c4c54')
    rod(c, [-7, -26, -5, -30, 5, -30, 7, -26], 1.3, '#2c4c54')
    for (const x of [-7, 7]) orb(c, x, -23, 2.6, 2.8, '#ffe8b0', 0.4)
    lanternHead(c, '#2c4c54')
    snowCap(c, -3.6, -42, 7.2, 1.8)
  },
  t: [
    // river: a hole sawn in the ice, blocks floating, a hook pole
    fitted(1, 5, (c) => {
      poly(c, [-22, 0, -17, -3.4, 18, -3.4, 23, 0], '#1c4c84', 0.4)
      box(c, -13, -10, 13, 8, '#94d0ec', 0.5)
      flat(c, -12.4, -9.6, 11.8, 1.2, '#ffffff')
      box(c, 4, -6.4, 11, 4.6, '#7cbce0', 0.5)
      flat(c, 4.6, -6, 9.8, 1, '#ffffff')
      rod(c, [12, -2, 25, -44], 1.6, '#b87c54')
      rod(c, [25, -44, 28.4, -46.4, 30.4, -42.6], 1.4, '#c4ccdc')
      snowCap(c, -28, 0, 8, 3)
      snowCap(c, 21, 0, 8, 3)
    }),
    // the granite street: an ice-cream stand open in the frost
    (c) => {
      box(c, -15, -18, 30, 18, '#f4c8d0', 0.6)
      for (let k = 0; k < 5; k++) flat(c, -15 + k * 6.4, -18, 3.2, 18, 'rgba(216,84,108,0.6)')
      box(c, -17, -20.6, 34, 3, '#fffaf0', 0.4)
      for (const [x, col] of [[-9, '#fff4dc'], [0, '#f8b0b8'], [9, '#c8906c']] as const) {
        orb(c, x, -24.6, 3.4, 3.2, col, 0.4)
        poly(c, [x - 2.8, -23.6, x + 2.8, -23.6, x, -19.6], '#e8b060', 0.3)
      }
      for (const x of [-15, 14]) rod(c, [x, -20, x, -38], 1.2, '#2c4c54')
      awning(c, -19, -44, 38, 6, '#3c7c8c', '#fff8ec', 7)
      snowCap(c, -17, -44, 34, 2.4)
    },
    // the cathedral square: pigeons round a bronze bell on a low stand
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 13, 0, s * 10, -32], 2.4, '#7c4448')
      rod(c, [-13, -32, 13, -32], 2.8, '#7c4448')
      snowCap(c, -13, -33.4, 26, 2)
      poly(c, [-3, -30, 3, -30, 5, -21, 8.4, -14, -8.4, -14, -5, -21], '#c89848', 0.6)
      flat(c, -6.8, -17.4, 13.6, 1.4, '#7c5434')
      dot(c, 0, -12.6, 1.9, '#7c5434')
      for (const [x, s] of [[-19, 1], [18, -1], [-4, 1]] as const) {
        orb(c, x, -2.8, 3.4, 2.4, '#a4a8c0', 0.4)
        orb(c, x + s * 2.8, -5.6, 1.6, 1.6, '#7c84a8', 0.3)
        poly(c, [x + s * 4, -5.8, x + s * 6, -5.2, x + s * 4, -4.8], '#f0a84c', 0)
      }
    },
    // lantern park: a fish and an apple of coloured ice, lit from within
    (c) => {
      box(c, -21, -5, 42, 5, '#eaf6fe', 0.5)
      orb(c, -9, -14, 9.4, 8.6, '#f0606c', 0.6)
      orb(c, -9, -13, 5.4, 5, '#ffb098', 0)
      orb(c, -9, -12.6, 2.4, 2.6, '#fff4d8', 0)
      rod(c, [-9, -22, -7.6, -27], 1.4, '#8c6458')
      poly(c, [-7.6, -25, -1.6, -28.6, -2.6, -23.6], '#6cd48c', 0.4)
      orb(c, 12, -20, 8.6, 5.6, '#6cc8ec', 0.6)
      orb(c, 12, -20, 4.6, 2.8, '#e4fcff', 0)
      poly(c, [4.6, -20, -0.6, -26, 0, -14.4], '#4c9ce0', 0.5)
      dot(c, 16.6, -21.4, 1, '#1c3464')
      rod(c, [12, -14.4, 12, -5], 1.6, '#c8e4f4')
    },
    // the swimmers' hole: ladder, towel rack, flask
    (c) => {
      for (const x of [-20, -2]) rod(c, [x, 0, x, -32], 1.6, '#8c6458')
      rod(c, [-22, -31, 0, -31], 1.6, '#8c6458')
      box(c, -18.4, -31, 7, 17, '#e8584c', 0.4)
      flat(c, -18.4, -19.4, 7, 1.6, '#fff4e4')
      box(c, -9.4, -31, 6, 14, '#5cb4c8', 0.4)
      flat(c, -9.4, -21, 6, 1.6, '#fff4e4')
      for (const x of [8, 16]) rod(c, [x, 2, x, -20, x + 3.4, -24], 1.5, '#c8d4e4')
      for (const y of [-4, -9.4, -15]) rod(c, [8, y, 16, y], 1.2, '#c8d4e4')
      box(c, 21, -12, 6, 12, '#3c8c74', 0.4)
      box(c, 21.6, -15, 4.8, 3, '#e8e4ec', 0.3)
    },
    // ice world: a glowing tower with battlements
    (c) => {
      iceBricks(c, -10, -34, 20, 34, NEON)
      for (const x of [-12, -3.4, 5.2]) iceBricks(c, x, -41, 6.6, 7, [NEON[1]])
      poly(c, [-3, 0, -3, -9, 0, -12.4, 3, -9, 3, 0], '#4c3c8c', 0.4)
      rod(c, [0, -41, 0, -54], 1, '#e8f4fc')
      poly(c, [0, -54, 9, -51.4, 0, -48.6], '#f07cc0', 0.4)
    },
    // the palace: an ice chandelier on its stand
    (c) => {
      rod(c, [-14, 0, -14, -48, 4, -48], 1.8, '#d8a848')
      box(c, -19, -3, 10, 3, '#d8a848', 0.4)
      rod(c, [4, -48, 4, -42], 0.9, '#d8a848', false)
      for (const [y, w] of [[-41, 6], [-33, 11]] as const) {
        poly(c, [4 - w, y, 4 + w, y, 4 + w * 0.7, y + 3, 4 - w * 0.7, y + 3], '#c4ecfc', 0.4)
        for (let k = -2; k <= 2; k++) {
          const x = 4 + (k * w) / 2.2
          poly(c, [x - 1.4, y + 3, x + 1.4, y + 3, x, y + 9 - Math.abs(k)], '#e8faff', 0.3)
          orb(c, x, y - 2.4, 1.2, 2.2, '#ffd070', 0)
        }
      }
    },
  ],
  z: [
    // the frozen river: a timber gate over the sledge road, lanterns on its beam (no loose ice blocks here: those are the ones you push)
    fitted(0.92, -8, (c) => {
      for (const x of [-42, 42]) {
        rod(c, [x, 0, x, -62], 4, '#8c5c50')
        rod(c, [x, -40, x * 0.68, -56], 2.4, '#8c5c50')
        rod(c, [x - 6, 0, x, -14, x + 6, 0], 2.2, '#744a48')
      }
      rod(c, [-50, -58, 50, -58], 4, '#a46c54')
      box(c, -27, -74, 54, 13, '#c8483c', 0.6)
      for (let k = 0; k < 5; k++) poly(c, [-20 + k * 10, -71, -17 + k * 10, -67.5, -20 + k * 10, -64, -23 + k * 10, -67.5], '#ffd88c', 0)
      snowCap(c, -29, -74, 58, 3.2)
      snowCap(c, -52, -60, 24, 2)
      snowCap(c, 28, -60, 24, 2)
      for (const [x, col] of [[-26, '#f0604c'], [-9, '#ffc860'], [9, '#f0604c'], [26, '#ffc860']] as const) {
        rod(c, [x, -56, x, -49], 0.7, '#8c4448', false)
        orb(c, x, -45, 4.6, 4.4, col, 0.4)
        rod(c, [x, -40.6, x, -36.6], 0.8, '#ffc860', false)
      }
      snowCap(c, -52, 0, 22, 3)
      snowCap(c, 31, 0, 22, 3)
    }),
    // Central Street: a pale European front with a green mansard, iron balcony, snow on every ledge
    (c) => {
      box(c, -38, -58, 76, 58, '#f4dca8', 0.6)
      for (const x of [-38, -14, 11, 35]) box(c, x, -58, 3, 58, '#fffaf0', 0.3)
      for (const x of [-24, 0.5, 24.6]) {
        box(c, x - 6, -52, 12, 19, '#6c84a8', 0.4)
        arch(c, x, -52, 6, 5, '#6c84a8', 0.4)
        rod(c, [x, -56, x, -33], 0.8, '#fffaf0', false)
        rod(c, [x - 6, -44, x + 6, -44], 0.8, '#fffaf0', false)
        flat(c, x - 5, -40, 4, 6, '#ffdc94')
      }
      rod(c, [-9, -31, 10, -31], 1.4, '#2c4c54')
      for (let k = 0; k < 7; k++) rod(c, [-8.4 + k * 3, -31, -8.4 + k * 3, -24], 0.8, '#2c4c54', false)
      box(c, -11, -24, 23, 2.6, '#fffaf0', 0.3)
      box(c, -30, -21, 18, 21, '#7c4448', 0.4)
      box(c, 13, -21, 20, 17, '#ffd890', 0.4)
      rod(c, [23, -21, 23, -4], 0.8, '#7c4448', false)
      mihrab(c, 0.5, 0, 6, 20, '#8c5c48')
      poly(c, [-41, -58, -33, -72, 33, -72, 41, -58], '#4c8c7c', 0.6)
      for (const x of [-20, 20]) {
        arch(c, x, -60, 5, 7, '#fffaf0', 0.4)
        arch(c, x, -60, 3.2, 5, '#6c84a8', 0)
      }
      snowCap(c, -33, -72, 66, 3)
      snowCap(c, -40, -58, 24, 1.6)
      snowCap(c, 16, -58, 24, 1.6)
    },
    // the cathedral front, quiet and closed: dark red brick arches, the big green dome
    fitted(0.9, 8, (c) => {
      box(c, -34, -36, 68, 36, '#a84444', 0.6)
      for (let j = 0; j < 6; j++) flat(c, -34, -33 + j * 6, 68, 0.7, 'rgba(80,20,36,0.4)')
      for (const x of [-22, 0, 22]) {
        box(c, x - 9, x ? -40 : -47, 18, x ? 40 : 47, '#b85450', 0.5)
        mihrab(c, x, -2, 6.4, x ? 28 : 34, '#f0dcc4', 0.3)
        mihrab(c, x, -2, 4.6, x ? 24 : 30, '#5c3048', 0)
        arch(c, x, x ? -40 : -47, 9, 7, '#c8645c', 0.4)
        arch(c, x, x ? -40 : -47, 5, 4, '#f0dcc4', 0)
      }
      box(c, -10, -58, 20, 11, '#a84444', 0.5)
      for (const x of [-6, 0, 6]) mihrab(c, x, -48.4, 1.7, 7, '#f0dcc4', 0)
      greenDome(c, 0, -57, 11)
      for (const x of [-25, 25]) greenDome(c, x, -45.4, 4.6)
      snowCap(c, -34, -36, 10, 1.6)
      snowCap(c, 24, -36, 10, 1.6)
    }),
    // the lantern garden: a small pagoda of lit ice
    (c) => {
      box(c, -34, -6, 68, 6, '#f0f8ff', 0.5)
      for (const [y, w, h] of [[-6, 24, 18], [-28, 18, 14], [-46, 12, 11]] as const) {
        iceBricks(c, -w, y - h, w * 2, h, ['#ffcc64', '#f07c6c', '#6ce4a4'])
        poly(c, [-w * 0.24, y, -w * 0.24, y - h * 0.6, 0, y - h * 0.8, w * 0.24, y - h * 0.6, w * 0.24, y], '#ffe8a4', 0.3)
        poly(c, [-w - 9, y - h - 1.4, -w - 1, y - h - 1, -w + 4, y - h - 5.4, w - 4, y - h - 5.4, w + 1, y - h - 1, w + 9, y - h - 1.4, w + 1, y - h + 1.6, -w - 1, y - h + 1.6], '#78bce8', 0.6)
        snowCap(c, -w + 4, y - h - 5.2, w * 2 - 8, 1.8)
        for (const s of [-1, 1]) dot(c, s * (w + 7), y - h + 2, 1.7, '#ff8c5c')
      }
      poly(c, [-4, -62, 0, -76, 4, -62], '#a8e0fc', 0.5)
      dot(c, 0, -76, 1.8, '#ffe08c')
    },
    // the river bank baths: a wooden cabin with a striped changing curtain
    fitted(0.86, 21.5, (c) => {
      box(c, -48, -36, 46, 36, '#4c8ca0', 0.6)
      for (let k = 0; k < 8; k++) flat(c, -46 + k * 6, -36, 0.9, 36, 'rgba(20,48,84,0.34)')
      box(c, -42, -29, 16, 29, '#fff4e4', 0.4)
      for (let k = 0; k < 4; k++) flat(c, -41 + k * 4, -29, 2, 27, '#e8604c')
      box(c, -20, -29, 13, 12, '#ffdc94', 0.4)
      rod(c, [-13.4, -29, -13.4, -17], 0.8, '#fff4e4', false)
      poly(c, [-53, -36, -26, -52, 3, -36], '#7c5464', 0.6)
      snowCap(c, -48, -39, 45, 0.6)
      poly(c, [-53, -36.6, -26, -54.4, 3, -36.6, -26, -47], SNOW, 0.5)
    }),
    // ice world: a neon castle with the slide coming down its side
    (c) => {
      iceBricks(c, -46, -42, 26, 42, NEON)
      iceBricks(c, -18, -58, 30, 58, [NEON[1], NEON[0], NEON[3]])
      for (const x of [-48, -39, -30, -21]) iceBricks(c, x, -49, 6, 7, [NEON[2]])
      for (const x of [-20, -8, 4]) iceBricks(c, x, -66, 8, 8, [NEON[0]])
      poly(c, [-10, 0, -10, -20, -3, -28, 4, -20, 4, 0], '#4c3c8c', 0.4)
      poly(c, [-7, 0, -7, -18, -3, -23, 1, -18, 1, 0], '#ffb8dc', 0)
      poly(c, [12, -46, 20, -44, 34, -22, 54, -5, 54, 0, 12, 0], '#7cc4ec', 0.6)
      rod(c, [12, -48, 20, -46, 34, -24, 54, -7], 2.6, '#f4fcff')
      rod(c, [14, -41, 20, -39, 33, -18, 52, -3], 1.6, NEON[1], false)
      for (const [x, y] of [[20, -10], [28, -8], [38, -4]] as const) orb(c, x, y, 3, 2.4, NEON[(x >> 2) % 4], 0)
      poly(c, [-6, -66, -3, -80, 0, -66], '#d0f0ff', 0.4)
    },
    // the ice palace: a throne between two small snow lions
    fitted(0.76, 16, (c) => {
      box(c, -28, -7, 56, 7, '#d8f0fc', 0.5)
      flat(c, -28, -7, 56, 1.4, '#e8b84c')
      poly(c, [-15, -7, -15, -54, -9, -63, 0, -70, 9, -63, 15, -54, 15, -7], '#9cd8f4', 0.7)
      poly(c, [-11, -7, -11, -52, -6, -59, 0, -64, 6, -59, 11, -52, 11, -7], '#d4f2fe', 0.3)
      rod(c, [-11, -30, -11, -52, -6, -59, 0, -64, 6, -59, 11, -52, 11, -30], 1.2, '#e8b84c', false)
      for (let k = 0; k < 3; k++) rod(c, [Math.cos(k * 1.047) * 5, -48 + Math.sin(k * 1.047) * 5, -Math.cos(k * 1.047) * 5, -48 - Math.sin(k * 1.047) * 5], 1.1, '#5cb0e4', false)
      box(c, -17, -25, 34, 5, '#7cc4ec', 0.5)
      box(c, -13, -20, 26, 13, '#9cd8f4', 0.4)
      orb(c, 0, -25.4, 10, 2.4, '#d8546c', 0.4)
      for (const s of [-1, 1]) {
        box(c, s * 15.4 - 2.4, -34, 4.8, 14, '#7cc4ec', 0.4)
        const x = s * 42
        box(c, x - 10, -6, 20, 6, '#b4def4', 0.5)
        orb(c, x, -14, 7.4, 8.4, '#f8fcff', 0.6)
        orb(c, x - s * 1.4, -26, 8.4, 7.8, '#e4f2fc', 0.6)
        for (let k = 0; k < 7; k++) dot(c, x - s * 1.4 + Math.cos(k * 0.9) * 7, -26 + Math.sin(k * 0.9) * 6.4, 1.9, '#ffffff')
        orb(c, x - s * 2, -25, 5, 4.6, '#ffffff', 0.3)
        for (const d of [-2, 2]) dot(c, x - s * 2 + d, -26, 0.9, '#2c4474')
        rod(c, [x - s * 2 - 1.4, -22.8, x - s * 2, -22.2, x - s * 2 + 1.4, -22.8], 0.7, '#2c4474', false)
        orb(c, x - s * 4, -8, 3, 2.4, '#ffffff', 0.4)
      }
    }),
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Chiang Mai

/** open paper umbrella seen from the side: canopy r wide, tip at (x, y - r * 0.7), handle down to y + len */
function parasol(c: Ctx, x: number, y: number, r: number, len: number, col: string, band = '#fff0d0') {
  if (len) rod(c, [x, y - r * 0.5, x, y + len], 1.1, '#c89454')
  poly(c, [x - r, y, x - r * 0.72, y - r * 0.42, x, y - r * 0.72, x + r * 0.72, y - r * 0.42, x + r, y, x + r * 0.5, y + r * 0.08, x, y + r * 0.02, x - r * 0.5, y + r * 0.08], col, 0.6)
  poly(c, [x + r * 0.24, y - r * 0.6, x + r * 0.72, y - r * 0.42, x + r, y, x + r * 0.5, y + r * 0.08], cool(col), 0)
  rod(c, [x - r * 0.86, y - r * 0.2, x - r * 0.4, y - r * 0.14, x, y - r * 0.18, x + r * 0.4, y - r * 0.14, x + r * 0.86, y - r * 0.2], Math.max(0.7, r * 0.09), band, false)
  for (const d of [-0.5, 0, 0.5]) rod(c, [x, y - r * 0.7, x + d * r, y + (d ? r * 0.06 : 0)], 0.4, deep(col), false)
  rod(c, [x, y - r * 0.72, x, y - r * 0.9], 1.1, '#e8b048')
}

/** paper sky lantern with its flame */
function skyLantern(c: Ctx, x: number, y: number, k: number) {
  c.beginPath()
  c.moveTo(x - 4 * k, y)
  c.bezierCurveTo(x - 7 * k, y - 6 * k, x - 5.4 * k, y - 12 * k, x, y - 12 * k)
  c.bezierCurveTo(x + 5.4 * k, y - 12 * k, x + 7 * k, y - 6 * k, x + 4 * k, y)
  c.closePath()
  c.strokeStyle = '#a85c3c'
  c.lineWidth = 1.1
  c.stroke()
  c.fillStyle = '#ffc878'
  c.fill()
  orb(c, x, y - 4 * k, 3.4 * k, 4.4 * k, '#ffe8a8', 0)
  orb(c, x, y - 1.4 * k, 1.4 * k, 2 * k, '#fffbe0', 0)
}

/** Lanna gable: steep tiled roof with crossed finials, eave at y, half width w */
function lannaRoof(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  poly(c, [x - w - 4, y, x - w * 0.5, y - h * 0.5, x, y - h, x + w * 0.5, y - h * 0.5, x + w + 4, y, x + w - 2, y + 1.6, x, y - h * 0.52, x - w + 2, y + 1.6], col, 0.6)
  poly(c, [x - w + 2, y + 1.4, x, y - h * 0.52, x + w - 2, y + 1.4], '#a8683c', 0.4)
  rod(c, [x - w - 4, y, x - w * 0.5, y - h * 0.5, x, y - h, x + w * 0.5, y - h * 0.5, x + w + 4, y], 1.2, '#f0bc54', false)
  for (const s of [-1, 1]) {
    rod(c, [x, y - h, x + s * 3, y - h - 5.4], 1.3, '#e8b048')
    rod(c, [x + s * (w + 4), y, x + s * (w + 7), y - 4], 1.2, '#e8b048')
  }
}

const chiangmai: CityScenes = {
  // khao soi stand: a copper pot, bowls, a heap of crisp noodles, limes, all under one big painted umbrella
  s: (c) => {
    rod(c, [0, 0, 0, -58], 2, '#c89454')
    parasol(c, 0, -52, 36, 0, '#dc543c')
    box(c, -30, -19, 60, 19, '#b87440', 0.6)
    for (let k = 0; k < 5; k++) {
      poly(c, [-24 + k * 12, -15, -19 + k * 12, -9.4, -24 + k * 12, -4, -29 + k * 12, -9.4], '#f0bc54', 0)
      poly(c, [-24 + k * 12, -12, -21.6 + k * 12, -9.4, -24 + k * 12, -7, -26.4 + k * 12, -9.4], '#8c3c34', 0)
    }
    box(c, -33, -22, 66, 3.4, '#e0a05c', 0.5)
    poly(c, [-25, -35, -9, -35, -11, -22, -23, -22], '#d8844c', 0.5)
    orb(c, -17, -35, 8.4, 2.4, '#f8b444', 0.5)
    rod(c, [-13, -35, -7, -44], 1.2, '#c4ccdc')
    for (const [x, k] of [[2, 0], [2, 1], [2, 2]] as const) poly(c, [x - 5, -25 - k * 2.4, x + 5, -25 - k * 2.4, x + 3, -22 - k * 2.4, x - 3, -22 - k * 2.4], k % 2 ? '#5c8cc4' : '#fff8ec', 0.4)
    poly(c, [11, -26, 25, -26, 22, -22, 14, -22], '#c89454', 0.4)
    for (let k = 0; k < 7; k++) rod(c, [12 + k * 1.8, -26, 14 + k * 1.6, -31 - (k % 3) * 1.4, 16 + k * 1.4, -26], 0.9, k % 2 ? '#f0b84c' : '#d8903c', false)
    for (const x of [27, 30]) dot(c, x, -23.6, 1.7, '#7cb83c')
    steam(c, -17, -39)
  },
  // lamp: teak post, a white paper lantern with a gold skirt
  l: (c) => {
    box(c, -3, -2.6, 6, 2.6, '#7c4c38', 0.4)
    rod(c, [0, -2, 0, -46], 1.8, '#9c6440')
    rod(c, [-6, -45, 6, -45], 1.3, '#9c6440')
    poly(c, [-4.4, -40, 0, -43, 4.4, -40, 5, -34, 3, -29, -3, -29, -5, -34], '#ffdc94', 0.5)
    orb(c, 0, -35, 2.4, 3.6, '#fff8d8', 0)
    flat(c, -4.4, -40.4, 8.8, 1, '#e88c2c')
    for (const x of [-2, 0, 2]) rod(c, [x, -29, x, -24.6], 0.7, '#e88c2c', false)
  },
  t: [
    // Tha Phae gate: pigeons, a lotus jar by the old brick
    (c) => {
      box(c, -16, -9, 32, 9, '#b8583c', 0.5)
      for (const [x, y] of [[-16, -5], [-5, -5], [6, -5]] as const) flat(c, x, y, 10, 0.8, '#7c3430')
      poly(c, [-8, -23, 8, -23, 10, -16, 6, -9, -6, -9, -10, -16], '#5c8c94', 0.6)
      orb(c, 0, -23, 8, 2, '#8cc4c0', 0.4)
      lotus(c, 0, -23, 1)
      for (const [x, s] of [[-21, 1], [20, -1]] as const) {
        orb(c, x, -3, 3.4, 2.4, '#b0a8c0', 0.4)
        orb(c, x + s * 2.8, -5.8, 1.6, 1.6, '#8c84a8', 0.3)
        poly(c, [x + s * 4, -6, x + s * 6, -5.4, x + s * 4, -5], '#f0a84c', 0)
      }
    },
    // night bazaar: a pole of paper lanterns
    (c) => {
      rod(c, [0, 0, 0, -56], 2, '#7c4c38')
      rod(c, [-14, -52, 14, -52], 1.4, '#7c4c38')
      for (const [x, y, col] of [[-11, -42, '#f06c4c'], [11, -42, '#5cb4a4'], [-11, -26, '#f8bc4c'], [11, -26, '#e87ca4']] as const) {
        rod(c, [x, y > -30 ? -34 : -52, x, y - 6], 0.6, '#5a3a30', false)
        paperLamp(c, x, y, col)
        orb(c, x, y, 2, 1.8, '#fff0c0', 0)
      }
      box(c, -6, -3, 12, 3, '#7c4c38', 0.4)
    },
    // the Ping: bamboo clump over the water
    (c) => {
      for (const [x, h, d] of [[-7, 48, -7], [-2, 60, 2], [3, 54, 9], [7, 40, 14]] as const) {
        rod(c, [x, 0, x + d * 0.3, -h * 0.5, x + d, -h], 2.4, '#8cac58')
        for (let k = 1; k < 5; k++) rod(c, [x + d * 0.14 * k - 1.2, -h * 0.2 * k, x + d * 0.14 * k + 1.2, -h * 0.2 * k], 0.7, '#4c7444', false)
        for (const [a, q] of [[-1, 0.7], [1, 0.8], [-1, 0.9], [1, 1]] as const) poly(c, [x + d * q, -h * q, x + d * q + a * 7, -h * q - 2.4, x + d * q + a * 11, -h * q + 2.6, x + d * q + a * 5, -h * q + 0.6], '#6cb064', 0.3)
      }
    },
    // umbrella village: parasols drying, paint pots
    (c) => {
      parasol(c, -13, -14, 13, 12, '#3c9ca0')
      parasol(c, 13, -13, 12, 11, '#f0a83c', '#fffaf0')
      parasol(c, 0, -30, 14, 28, '#dc5470')
      for (const [x, col] of [[-3, '#dc543c'], [3.4, '#3c78b8'], [9, '#f8c84c']] as const) {
        box(c, x, -5, 4.6, 5, '#e0d4c8', 0.4)
        flat(c, x, -5.4, 4.6, 1.6, col)
      }
    },
    // the falls: tree fern over a mossy stone
    (c) => {
      orb(c, 10, -4, 11, 7, '#6c7c74', 0.5)
      orb(c, 8, -8, 8, 3, '#7cac5c', 0)
      rod(c, [-3, 0, -4, -18, -1, -32], 3.4, '#6c4c40')
      for (let k = 1; k < 7; k++) rod(c, [-5.4, -k * 4.8, -1, -k * 4.8 - 1], 0.6, '#3c2c30', false)
      for (const [x, y] of [[-24, -28], [-18, -40], [-6, -47], [9, -46], [20, -38], [23, -25]] as const) {
        rod(c, [-1, -32, (x - 1) * 0.55, (y - 34) * 0.56, x, y], 1.2, '#4c8c4c', false)
        for (let k = 1; k < 6; k++) {
          const u = k / 6
          const px = -1 + (x + 1) * u
          const py = -32 + (y + 32) * u - Math.sin(u * 3.14) * 5
          poly(c, [px - 1.6, py, px - 0.6, py + 5.4 - u * 2, px + 1.8, py], k % 2 ? '#7cc06c' : '#5ca458', 0)
        }
      }
    },
    // the mountain stair: a row of small bronze bells on a red frame, seen from outside the gate
    (c) => {
      for (const x of [-18, 18]) rod(c, [x, 0, x, -32], 2.4, '#b83c38')
      box(c, -22, -36, 44, 4.4, '#b83c38', 0.5)
      flat(c, -22, -36, 44, 1.2, '#f0bc54')
      for (const x of [-11, 0, 11]) {
        rod(c, [x, -32, x, -28], 0.8, '#e8b048', false)
        poly(c, [x - 2, -28, x + 2, -28, x + 3.4, -20, x + 4.6, -15, x - 4.6, -15, x - 3.4, -20], '#d8a048', 0.5)
        flat(c, x - 3.6, -18.4, 7.2, 1, '#8c5c34')
        rod(c, [x, -15, x, -11], 0.7, '#8c5c34', false)
        poly(c, [x - 1.8, -11, x + 1.8, -11, x, -7], '#f0bc54', 0.3)
      }
    },
    // the lantern pond: krathong floats on a dark basin
    (c) => {
      poly(c, [-24, -5, 24, -5, 20, 0, -20, 0], '#6c6884', 0.5)
      flat(c, -22, -5.4, 44, 2, '#3c5c8c')
      for (const [x, k] of [[-12, 0.9], [2, 1.15], [15, 0.8]] as const) {
        for (const d of [-1, 1]) for (const q of [5, 3]) poly(c, [x, -5, x + d * q * 1.2 * k, -9 * k - (5 - q), x + d * q * 0.3 * k, -5], '#5ca464', 0.3)
        for (const d of [-2.6, 0, 2.6]) dot(c, x + d * k, -8 * k, 1.7 * k, d ? '#f07ca4' : '#ffc85c')
        rod(c, [x, -9 * k, x, -15 * k], 0.9, '#fff4dc', false)
        orb(c, x, -17 * k, 1.1 * k, 2.2 * k, '#ffd878', 0)
      }
    },
  ],
  z: [
    // Tha Phae: the brick gate and its low bastions
    fitted(0.75, 16.5, (c) => {
      box(c, -52, -36, 30, 36, '#b4583c', 0.6)
      box(c, 22, -36, 30, 36, '#b4583c', 0.6)
      box(c, -24, -52, 12, 52, '#c4684c', 0.6)
      box(c, 12, -52, 12, 52, '#c4684c', 0.6)
      for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) {
        flat(c, -50 + k * 7 + (j % 2) * 3, -31 + j * 7, 5, 0.9, 'rgba(92,28,36,0.4)')
        flat(c, 24 + k * 7 - (j % 2) * 1, -31 + j * 7, 5, 0.9, 'rgba(92,28,36,0.4)')
      }
      for (const x of [-52, -42, -32, 22, 32, 42]) poly(c, [x + 1, -36, x + 1, -41, x + 4.6, -45, x + 8.4, -41, x + 8.4, -36], '#c4684c', 0.5)
      for (const s of [-1, 1]) poly(c, [s * 12, -52, s * 24, -52, s * 24, -57, s * 18, -62, s * 12, -57], '#d47c5c', 0.5)
      for (const s of [-1, 1]) {
        poly(c, [s * 12, -44, s * 3, -40, s * 3, 0, s * 12, 0], '#8c5438', 0.5)
        for (const y of [-34, -20, -7]) rod(c, [s * 11, y, s * 4, y + 1], 1, '#e8b048', false)
      }
      flowers(c, -50, -1, 24, ['#f8b43c', '#fff0d0', '#f07c5c'])
      flowers(c, 26, -1, 24, ['#f8b43c', '#fff0d0', '#f07c5c'])
    }),
    // the bazaar: two cloth stalls under a string of lanterns
    fitted(0.94, -8, (c) => {
      for (const [x, a, b] of [[-28, '#e8584c', '#fff0d8'], [27, '#3c9c94', '#fff0d8']] as const) {
        for (const d of [-20, 20]) rod(c, [x + d, 0, x + d, -46], 1.6, '#7c4c38')
        box(c, x - 19, -44, 38, 27, '#4c3c5c', 0.4)
        for (let k = 0; k < 4; k++) {
          const col = ['#e87ca4', '#f8b84c', '#5cb0a4', '#dc543c'][(k + (x > 0 ? 2 : 0)) % 4]
          box(c, x - 17 + k * 9, -43, 7, 22, col, 0.3)
          for (const y of [-38, -32, -26]) poly(c, [x - 17 + k * 9, y, x - 13.5 + k * 9, y - 2.4, x - 10 + k * 9, y, x - 13.5 + k * 9, y + 2.4], '#fff0d8', 0)
        }
        box(c, x - 22, -17, 44, 17, '#a8683c', 0.5)
        for (let k = 0; k < 4; k++) orb(c, x - 15 + k * 10, -19, 4, 3, ['#f8b84c', '#dc543c', '#7c5cac', '#5cb0a4'][k], 0.4)
        awning(c, x - 24, -56, 48, 8, a, b, 8)
      }
      rod(c, [-54, -70, -28, -64, 0, -70, 28, -64, 54, -70], 0.7, '#5a3a30', false)
      for (const [x, y, col] of [[-28, -64, '#f8bc4c'], [0, -68, '#f06c4c'], [28, -64, '#e87ca4']] as const) {
        orb(c, x, y, 4.6, 4, col, 0.5)
        orb(c, x, y, 2, 1.8, '#fff4cc', 0)
      }
    }),
    // the Ping: a fisherman's hut on stilts, dip net, a long boat
    (c) => {
      for (const x of [-34, -20, -6]) rod(c, [x, 0, x, -24], 2.4, '#8c5c40')
      box(c, -40, -27, 42, 3.4, '#b87c4c', 0.5)
      box(c, -35, -46, 30, 19, '#c88c54', 0.5)
      for (let k = 0; k < 7; k++) rod(c, [-33 + k * 4.4, -45, -33 + k * 4.4, -28], 0.6, '#8c5c40', false)
      box(c, -26, -42, 11, 11, '#5c3c38', 0.4)
      lannaRoof(c, -20, -45, 22, 20, '#8c6c4c')
      for (const y of [-6, -14, -21]) rod(c, [2, y, 10, y], 1.3, '#a87448')
      for (const x of [2, 10]) rod(c, [x, 0, x + (x > 5 ? -1 : 0), -27], 1.4, '#a87448')
      rod(c, [16, 0, 30, -56], 1.8, '#a8944c')
      for (const [x, y] of [[20, -26], [40, -26]] as const) rod(c, [30, -52, x, y], 0.9, '#a8944c', false)
      poly(c, [20, -26, 40, -26, 34, -16, 26, -16], 'rgba(236,224,196,0.6)', 0.4)
      for (let k = 0; k < 4; k++) rod(c, [22 + k * 5, -26, 27 + k * 2, -16.4], 0.5, '#a89478', false)
      poly(c, [14, -7, 20, -4.6, 44, -4.6, 54, -9, 47, 0, 20, 0], '#a85c3c', 0.6)
      flat(c, 21, -4, 23, 1.2, '#f0bc54')
    },
    // Bo Sang: a drying rack crowded with parasols
    fitted(0.78, 16, (c) => {
      for (const x of [-50, 50]) rod(c, [x, 0, x, -62], 1.8, '#a87448')
      for (const y of [-60, -32]) rod(c, [-52, y, 52, y], 1.8, '#a87448')
      const HUES = ['#dc543c', '#3c9ca0', '#f0a83c', '#dc5470', '#5c9c5c', '#7c5cac']
      for (const [x, y, r, k] of [[-34, -40, 15, 1], [0, -42, 16, 0], [34, -40, 15, 3], [-40, -10, 14, 2], [-13, -11, 15, 4], [14, -10, 14, 5], [40, -11, 14, 0]] as const) {
        parasol(c, x, y, r, 6, HUES[k], k % 2 ? '#fffaf0' : '#ffe0a0')
        for (let q = 0; q < 5; q++) dot(c, x - r * 0.34 + Math.cos(q * 1.257) * 1.7, y - r * 0.38 + Math.sin(q * 1.257) * 1.5, 1.1, '#fff4e4')
      }
    }),
    // Mae Sa: a stepped fall between ferns
    fitted(0.82, -16, (c) => {
      for (const [x, y, w, h] of [[-36, 0, 72, 18], [-27, -18, 54, 18], [-17, -36, 36, 18]] as const) {
        poly(c, [x, y, x + 4, y - h, x + w - 5, y - h, x + w, y], '#6c7c78', 0.6)
        orb(c, x + 9, y - h + 1, 8, 2.8, '#7cb05c', 0.3)
        orb(c, x + w - 9, y - h + 1, 7, 2.6, '#8cbc60', 0.3)
      }
      for (const [x, y, w] of [[-6, -54, 12], [-9, -36, 18], [-13, -18, 26]] as const) {
        poly(c, [x, y, x + w, y, x + w + 2, y + 18, x - 2, y + 18], '#a4dce4', 0.3)
        for (let k = 0; k < w / 4; k++) flat(c, x + 1 + k * 4, y + 1, 1.3, 16, '#f0fcfc')
        orb(c, x + w / 2, y + 18, w * 0.66, 2.2, '#f4fefe', 0)
      }
      for (const s of [-1, 1]) for (const [d, h] of [[40, 20], [46, 14], [34, 12]] as const) for (const a of [-1, 0, 1]) rod(c, [s * d, 0, s * d + a * 5, -h * 0.7, s * d + a * 9, -h * (0.8 - Math.abs(a) * 0.2)], 1.8, a ? '#5ca458' : '#7cc06c', false)
    }),
    // Doi Suthep: the foot of the naga stair
    fitted(0.58, 0, (c) => {
      for (let k = 0; k < 7; k++) box(c, -18 - 1.4 * (6 - k) * 0.6, -6 * (k + 1), 36 + 1.4 * (6 - k) * 1.2, 6, k % 2 ? '#f0dcc0' : '#fff4e0', 0.4)
      for (const s of [-1, 1]) {
        rod(c, [s * 24, -40, s * 25, -24, s * 28, -8, s * 38, -6, s * 42, -14, s * 40, -26], 8, '#3c9c7c')
        rod(c, [s * 24, -40, s * 25, -24, s * 28, -8, s * 38, -6, s * 42, -14, s * 40, -26], 2.4, '#f0bc54', false)
        for (const [x, y] of [[24.4, -36], [24.8, -28], [26.4, -19], [29, -10], [36, -6]] as const) dot(c, s * x, y, 1.6, '#e8604c')
        // crowned, smiling head with a tall crest
        poly(c, [s * 36, -28, s * 34, -42, s * 39, -36, s * 41, -50, s * 45, -36, s * 50, -40, s * 47, -28], '#f0bc54', 0.5)
        orb(c, s * 42, -29, 7.4, 6, '#4cac88', 0.6)
        poly(c, [s * 46, -31, s * 53, -28, s * 46, -25], '#4cac88', 0.4)
        rod(c, [s * 44, -25.6, s * 51, -26.4], 0.9, '#c83c3c', false)
        dot(c, s * 43.6, -31, 1.7, '#fff8e8')
        dot(c, s * 44, -31, 0.9, '#2c1c28')
      }
      box(c, -24, -58, 5, 16, '#c83c3c', 0.4)
      box(c, 19, -58, 5, 16, '#c83c3c', 0.4)
      lannaRoof(c, 0, -57, 26, 21, '#c86c3c')
    }),
    // Yi Peng: lanterns let go over a small pavilion
    (c) => {
      box(c, -26, -6, 52, 6, '#8c849c', 0.5)
      for (const x of [-20, -7, 7, 20]) rod(c, [x, -6, x, -30], 2.2, '#8c4440')
      box(c, -23, -32, 46, 3, '#c8844c', 0.4)
      lannaRoof(c, 0, -31, 26, 22, '#7c4c5c')
      for (const [x, y] of [[-13.4, -22], [0, -20], [13.4, -22]] as const) {
        rod(c, [x, -30, x, y - 4], 0.6, '#5a3a30', false)
        paperLamp(c, x, y, '#ffc060')
        orb(c, x, y, 2.2, 2, '#fff4cc', 0)
      }
      for (const [x, y, k] of [[-42, -20, 1.3], [-36, -56, 0.9], [44, -34, 1.2], [34, -66, 0.8]] as const) skyLantern(c, x, y, k)
      for (const [x, h] of [[-46, 7], [40, 8]] as const) {
        box(c, x, -h, 7, h, '#5c4858', 0.4)
        orb(c, x + 3.5, -h - 2, 1.4, 2.4, '#ffd070', 0)
      }
    },
  ],
}

/** royal palm: smooth grey trunk with a belly, green crownshaft, drooping fronds */
function royalPalm(c: Ctx, x: number, h: number) {
  poly(c, [x - 2.6, 0, x - 3.2, -h * 0.4, x - 1.7, -h, x + 1.7, -h, x + 3.2, -h * 0.4, x + 2.6, 0], '#c8c0b4')
  for (let k = 1; k < 6; k++) rod(c, [x - 2.4, -h * 0.15 * k, x + 2.4, -h * 0.15 * k + 0.6], 0.5, '#948c88', false)
  poly(c, [x - 2, -h, x - 1.2, -h - 8, x + 1.2, -h - 8, x + 2, -h], '#7ab050', 0.5)
  for (const [a, l] of [[-3.3, 17], [0.16, 17], [-2.75, 21], [-0.4, 21], [-2.2, 20], [-0.95, 20], [-1.57, 17]] as const) bigLeaf(c, x, -h - 7, l, a, l > 18 ? '#4a9a54' : '#38824c')
}

/** half-round window of coloured glass over a door (mediopunto) */
function mediopunto(c: Ctx, x: number, y: number, r: number) {
  const cols = ['#e8503c', '#f8c43c', '#3a9ac8', '#4ab078', '#f8c43c', '#e8503c']
  arch(c, x, y, r + 1.2, r + 1.2, '#fff6e2', 0.5)
  cols.forEach((col, k) => {
    c.beginPath()
    c.moveTo(x, y)
    c.arc(x, y, r, Math.PI + (k * Math.PI) / 6, Math.PI + ((k + 1) * Math.PI) / 6)
    c.closePath()
    c.fillStyle = col
    c.fill()
    c.strokeStyle = '#fff6e2'
    c.lineWidth = 0.6
    c.stroke()
  })
}

/** conga drum: barrel staves, steel rim, pale skin */
function conga(c: Ctx, x: number, h: number, col: string) {
  poly(c, [x - 3.4, 0, x - 5.6, -h * 0.6, x - 4.6, -h, x + 4.6, -h, x + 5.6, -h * 0.6, x + 3.4, 0], col)
  for (const d of [-2, 2]) rod(c, [x + d * 0.8, -1, x + d * 1.3, -h * 0.6, x + d, -h + 1], 0.4, 'rgba(60,20,30,0.4)', false)
  flat(c, x - 5, -h * 0.72, 10, 1, '#e4e8ee')
  orb(c, x, -h, 5, 1.7, '#fff0d4', 0.5)
}

/** Havana: arcades of the old town, the Prado's bronze lions, the sea wall, the alley's bathtub benches, the nine o'clock fortress */
const havana: CityScenes = {
  // the maraca maker's bench: gourds drying on a line, pairs painted in the city's colours
  s: (c) => {
    for (const x of [-24, 24]) rod(c, [x, 0, x, -56], 2, '#a87850')
    awning(c, -29, -64, 58, 10, '#3a9aa8', '#fff6e2', 8)
    rod(c, [-24, -46, 0, -42, 24, -46], 0.7, '#7a5a44', false)
    for (const [x, col] of [[-17, '#d8a85c'], [-6, '#e8c07c'], [6, '#c8944c'], [17, '#d8a85c']] as const) {
      rod(c, [x, -44, x, -39], 0.6, '#7a5a44', false)
      orb(c, x, -35, 3, 4.2, col, 0.5)
    }
    box(c, -28, -20, 56, 4, '#c89058')
    box(c, -25, -16, 50, 16, '#a86c44')
    for (let k = 0; k < 5; k++) poly(c, [-20 + k * 10, -14, -16 + k * 10, -8, -20 + k * 10, -2, -24 + k * 10, -8], k % 2 ? '#f8c43c' : '#e8604c', 0)
    for (const [x, col, dot2] of [[-21, '#e8503c', '#ffe08a'], [-13, '#e8503c', '#ffe08a'], [-3, '#3a9ac8', '#fff6e2'], [5, '#3a9ac8', '#fff6e2'], [14, '#f8b43c', '#a83c4c'], [22, '#f8b43c', '#a83c4c']] as const) {
      rod(c, [x, -20, x, -26], 1.3, '#7a4e34')
      orb(c, x, -29, 3, 3.8, col, 0.5)
      for (const d of [-1.4, 0, 1.4]) dot(c, x + d, -29 + Math.abs(d) * 0.5, 0.5, dot2)
    }
  },
  l: (c) => {
    ironPost(c, '#2f3a40')
    lanternHead(c, '#2f3a40', '#ffe2a0')
    box(c, -5, -5, 10, 5, '#d8ccb8', 0.5)
  },
  t: [
    // old town: bougainvillea in a clay oil jar
    (c) => {
      poly(c, [-5, -14, 5, -14, 8, -8, 4, 0, -4, 0, -8, -8], '#c8704c')
      rod(c, [0, -14, -1, -28, 3, -38], 2, '#7a5a44')
      rod(c, [0, -22, 9, -32], 1.4, '#7a5a44')
      bougainvillea(c, [[-10, -31], [-6, -37], [0, -42], [6, -43], [11, -38], [14, -32], [7, -31], [1, -34], [-4, -28], [-12, -25], [6, -25]])
    },
    // Prado: laurel shade tree
    (c) => {
      rod(c, [-1, 0, -2, -18, 1, -32], 4, '#8c7460')
      rod(c, [0, -20, 10, -34], 2.2, '#8c7460')
      crown(c, [[-13, -40, 9], [13, -40, 9], [-6, -50, 10], [7, -50, 10], [0, -40, 9]], '#4c9258')
    },
    (c) => royalPalm(c, 0, 42),
    // the alley: a painted totem of cut iron
    (c) => {
      box(c, -6, -5, 12, 5, '#5a4e60', 0.5)
      rod(c, [0, -5, 0, -48], 2, '#4a4458')
      for (const [y, r, col] of [[-14, 5, '#e8503c'], [-25, 6, '#f8c43c'], [-37, 5, '#3a9ac8']] as const) {
        orb(c, 0, y, r, r, col)
        dot(c, 0, y, r * 0.52, '#fff6e2')
        dot(c, 0, y, r * 0.26, '#33283c')
      }
      poly(c, [-7, -45, 0, -56, 7, -45, 0, -48], '#4ab078', 0.5)
    },
    (c) => royalPalm(c, 0, 38),
    // square: potted palm
    (c) => {
      poly(c, [-7, -11, 7, -11, 5, 0, -5, 0], '#3a90a8')
      flat(c, -7, -11, 14, 2, '#fff0cc')
      for (const [a, l] of [[-2.7, 20], [-2.2, 27], [-1.75, 31], [-1.3, 30], [-0.85, 26], [-0.4, 20]] as const) bigLeaf(c, 0, -10, l, a, l > 26 ? '#4a9a54' : '#38824c')
    },
  ],
  z: [
    // Habana Vieja: arcade below, iron balcony above, coloured fan windows
    (c) => {
      box(c, -40, -66, 80, 66, '#f0b06c')
      poly(c, [18, -66, 40, -66, 40, 0, 18, 0], 'rgba(120,50,70,0.16)', 0)
      box(c, -43, -70, 86, 5, '#fff2da')
      for (const x of [-26, 0, 26]) {
        arch(c, x, -20, 9, 9, '#5a3c4c', 0.5)
        flat(c, x - 9, -20, 18, 20, '#5a3c4c')
        flat(c, x - 9, -20, 3, 20, 'rgba(255,220,160,0.18)')
        box(c, x - 5.6, -54, 11.2, 20, '#fff2da', 0.4)
        box(c, x - 4, -52, 3.6, 18, '#2f8c98', 0.3)
        box(c, x + 0.4, -52, 3.6, 18, '#2f8c98', 0.3)
        mediopunto(c, x, -54, 5.4)
      }
      for (const x of [-38, -13, 13, 38]) box(c, x - 2.6, -30, 5.2, 30, '#fff2da', 0.4)
      box(c, -42, -34, 84, 3.4, '#fff2da')
      rod(c, [-41, -44, 41, -44], 1.2, '#33404c')
      for (let k = 0; k < 24; k++) rod(c, [-41 + k * 3.56, -44, -41 + k * 3.56, -34], 0.5, '#33404c', false)
      for (const [x, col] of [[-36, '#fff6ee'], [-30, '#e8604c'], [32, '#58b0c8']] as const) box(c, x, -43, 4.6, 7, col, 0.3)
    },
    // Paseo del Prado: bronze lion on its marble plinth
    (c) => {
      box(c, -30, -7, 60, 7, '#e4d6cc')
      box(c, -25, -24, 50, 17, '#f4e8dc')
      box(c, -28, -28, 56, 4.4, '#fff6ea')
      box(c, -16, -20, 32, 9, '#e0d0c4', 0.3)
      const br = '#7c8c60'
      rod(c, [-19, -36, -27, -40, -26, -48], 2, br)
      dot(c, -26, -49, 2.4, '#5c6c50')
      poly(c, [-21, -29, -21, -41, -14, -46, 6, -45, 12, -38, 11, -29, 6, -29, 4, -36, -8, -36, -10, -29], br)
      box(c, 5, -41, 5, 12, br, 0.4)
      box(c, -19, -31.6, 11, 3, br, 0.4)
      box(c, 5, -31.6, 9, 3, br, 0.4)
      orb(c, 9, -49, 9.4, 10, '#62724e')
      for (const [x, y] of [[1, -54], [4, -59], [10, -60], [1, -46], [4, -41]] as const) orb(c, x, y, 3, 3, '#62724e', 0.3)
      orb(c, 12, -50, 6, 6.4, '#94a474', 0.5)
      orb(c, 16.4, -47.4, 3.6, 2.9, '#a8b688', 0.4)
      dot(c, 13, -52, 0.9, '#2c3428')
      dot(c, 19, -49, 1, '#2c3428')
      rod(c, [14, -45.6, 18.6, -45.4], 0.5, '#3c4834', false)
    },
    // Malecón: the wall, two rods in the sea breeze, a wave breaking behind
    (c) => {
      for (const [x, h, w, a] of [[-32, 30, 11, 0.55], [-19, 40, 12, 0.62], [-4, 33, 11, 0.55], [8, 22, 9, 0.5]] as const) {
        c.beginPath()
        c.moveTo(x - w, -18)
        c.bezierCurveTo(x - w, -18 - h * 0.5, x - w * 0.7, -18 - h, x + w * 0.5, -18 - h)
        c.bezierCurveTo(x - w * 0.1, -18 - h * 0.7, x + w * 0.5, -18 - h * 0.45, x + w * 1.2, -18)
        c.fillStyle = `rgba(226,246,248,${a})`
        c.fill()
      }
      for (const [x0, x1, y1] of [[-40, -45, -40], [0, 7, -48], [8, 17, -37]] as const) rod(c, [x0, -22, (x0 + x1) / 2, y1 * 0.7, x1, y1], 0.6, 'rgba(255,255,255,0.7)', false)
      for (const [x, y] of [[-40, -44], [-30, -52], [-16, -56], [-4, -50], [6, -42]] as const) dot(c, x, y, 1.1, '#ffffff')
      box(c, -48, -17, 96, 17, '#b4bcb4')
      box(c, -50, -20, 100, 4, '#dce2d8')
      for (const x of [-26, 2, 28]) rod(c, [x, -15, x + 1, 0], 0.5, '#7c8888', false)
      rod(c, [22, -20, 34, -62], 1, '#8a5a3c')
      rod(c, [34, -62, 46, -40], 0.4, '#fff6ea', false)
      rod(c, [28, -20, 44, -54], 1, '#4a7a9a')
      poly(c, [10, -28, 20, -28, 18.6, -20, 11.4, -20], '#3a9ac8', 0.5)
      rod(c, [10, -28, 15, -33, 20, -28], 0.7, '#e4e8ee')
      orb(c, 14, -28.4, 3, 1.4, '#c8d4d8', 0.3)
    },
    // Callejón de Hamel: a mural wall, benches cut from old bathtubs
    (c) => {
      box(c, -48, -58, 96, 58, '#d8503c')
      poly(c, [-48, -58, -10, -58, -30, 0, -48, 0], '#f8b43c', 0)
      poly(c, [48, -58, 14, -58, 30, 0, 48, 0], '#2f8ca8', 0)
      for (const [x, y, q, a, b] of [[-28, -36, 12, '#2f8ca8', '#fff0cc'], [6, -40, 14, '#fff0cc', '#33283c'], [35, -34, 10, '#f8b43c', '#d8503c']] as const) {
        orb(c, x, y, q, q * 0.8, a, 0.5)
        orb(c, x, y, q * 0.6, q * 0.6, b, 0.3)
        orb(c, x, y, q * 0.3, q * 0.3, a, 0)
      }
      for (let k = 0; k < 12; k++) poly(c, [-48 + k * 8, -58, -40 + k * 8, -58, -44 + k * 8, -53], k % 2 ? '#fff0cc' : '#33283c', 0)
      for (const [x, col] of [[-24, '#fff6ee'], [22, '#7cc4b4']] as const) {
        for (const d of [-10, 10]) box(c, x + d - 1.4, -4, 2.8, 4, '#b08850', 0.3)
        poly(c, [x - 18, -19, x - 16, -7, x - 11, -3.4, x + 11, -3.4, x + 16, -7, x + 18, -19, x + 13, -11, x - 13, -11], col)
        rod(c, [x - 18, -19, x - 13, -11.4, x + 13, -11.4, x + 18, -19], 1.4, '#ffffff', false)
        dot(c, x, -7, 1.6, '#e8503c')
      }
    },
    // La Cabaña: a sentry box on the wall, stacked shot, the flag of the evening guard
    (c) => {
      box(c, -46, -16, 58, 16, '#b8946c')
      for (let k = 0; k < 4; k++) box(c, -45 + k * 14.6, -23, 9, 7, '#c8a67c', 0.5)
      box(c, -36, -50, 22, 34, '#d0ac80')
      poly(c, [-20, -50, -14, -50, -14, -16, -20, -16], 'rgba(80,40,50,0.2)', 0)
      box(c, -39, -53, 28, 4, '#e4c498')
      arch(c, -25, -53, 12, 11, '#c89a6c')
      orb(c, -25, -66, 2, 2.4, '#e4c498', 0.4)
      box(c, -28, -42, 6, 10, '#3c2c38', 0.4)
      for (const [x, y] of [[18, -4.4], [26.6, -4.4], [35.2, -4.4], [43.8, -4.4], [22.3, -11.6], [30.9, -11.6], [39.5, -11.6], [26.6, -18.8], [35.2, -18.8], [30.9, -26]] as const) {
        orb(c, x, y, 4.3, 4.3, '#4c4a5c')
        dot(c, x - 1.4, y - 1.6, 1.1, 'rgba(255,240,214,0.6)')
      }
    },
    // square: the band's corner: congas, a double bass, paper garlands
    (c) => {
      box(c, -48, -7, 96, 7, '#a86c44')
      for (let k = 0; k < 8; k++) flat(c, -48 + k * 12, -7, 0.7, 7, 'rgba(60,20,30,0.4)')
      for (const x of [-46, 46]) rod(c, [x, -7, x, -64], 1.6, '#7a5a44')
      rod(c, [-46, -64, -24, -57, 0, -55, 24, -57, 46, -64], 0.8, '#5a4050', false)
      const cols = ['#e8503c', '#f8c43c', '#3a9ac8', '#4ab078', '#f08ab0']
      for (let k = 0; k < 9; k++) {
        const x = -38 + k * 9.5
        const y = -55 - (x * x) / 240
        poly(c, [x - 3.4, y, x + 3.4, y, x, y + 7], cols[k % 5], 0.3)
      }
      c.save()
      c.translate(0, -7)
      conga(c, -31, 24, '#d8503c')
      conga(c, -18, 21, '#f0a03c')
      orb(c, 24, -12, 9, 11, '#b8683c')
      orb(c, 24, -26, 7, 8, '#b8683c')
      box(c, 22.8, -50, 2.4, 22, '#4a2c30', 0.4)
      orb(c, 24, -51, 2.6, 2.4, '#8a4a30', 0.4)
      for (const d of [-0.7, 0.7]) rod(c, [24 + d, -48, 24 + d, -10], 0.3, '#fff0d4', false)
      for (const d of [-4, 4]) rod(c, [24 + d, -22, 24 + d * 0.7, -17], 0.7, '#4a2c30', false)
      box(c, -4, -9, 11, 9, '#e8c07c', 0.5)
      dot(c, 1.6, -4.6, 2, '#4a2c30')
      c.restore()
    },
  ],
}

/** maguey: a rosette of thick grey-green blades with a pale edge */
function maguey(c: Ctx, x: number, y: number, q: number) {
  for (const [a, l] of [[-2.95, 15], [-0.2, 15], [-2.55, 20], [-0.6, 20], [-2.15, 24], [-1, 24], [-1.75, 26], [-1.38, 26]] as const) {
    const dx = Math.cos(a) * l * q
    const dy = Math.sin(a) * l * q
    const nx = -Math.sin(a) * 2.6 * q
    const ny = Math.cos(a) * 2.6 * q
    poly(c, [x - nx * 0.6, y - ny * 0.6, x + dx * 0.4 - nx, y + dy * 0.4 - ny, x + dx, y + dy, x + dx * 0.4 + nx, y + dy * 0.4 + ny, x + nx * 0.6, y + ny * 0.6], '#6c9c84', 0.5)
    rod(c, [x + dx * 0.15, y + dy * 0.15, x + dx * 0.85, y + dy * 0.85], 0.7, '#a8ccac', false)
  }
}

/** marigold heads in a heap or a row */
function marigolds(c: Ctx, at: readonly (readonly [number, number])[], r = 2.6) {
  for (const [x, y] of at) {
    orb(c, x, y, r, r * 0.9, '#f08a24', 0.3)
    dot(c, x - r * 0.2, y - r * 0.25, r * 0.45, '#ffc850')
  }
}

/** Mexico City: the Zócalo's carved serpent, Xochimilco's flower island, the Blue House, Teotihuacan's stone, the altar on the square only */
const meksiko: CityScenes = {
  // alebrije maker: a winged jaguar and a horned fish, dotted all over, under cut paper
  s: (c) => {
    for (const x of [-31, 29]) box(c, x, -60, 2.6, 60, '#a8643c', 0.4)
    awning(c, -36, -68, 72, 9, '#e8488c', '#fff4dc', 9)
    papel(c, -29, 29, -57, 3, 8, 0.7)
    box(c, -33, -20, 66, 4, '#e8a860', 0.4)
    box(c, -30, -16, 60, 16, '#2a8a7a', 0.5)
    for (let k = 0; k < 6; k++) poly(c, [-25 + k * 10, -13, -21 + k * 10, -8, -25 + k * 10, -3, -29 + k * 10, -8], PAPEL[k % 5], 0)
    poly(c, [-15, -31, -24, -45, -12, -42, -7, -31], '#8a5ad0', 0.5)
    for (const x of [-20, -8]) box(c, x, -26, 3, 6, '#f49a34', 0.4)
    orb(c, -13, -28, 9, 4.6, '#f49a34')
    orb(c, -4, -33, 4.6, 4.2, '#f49a34')
    poly(c, [-7, -36, -6.4, -40, -4, -37], '#f49a34', 0.4)
    rod(c, [-21, -29, -27, -33, -26, -38], 1.6, '#f49a34')
    for (const [x, y, col] of [[-18, -29, '#2a6cb0'], [-14, -30, '#fff4dc'], [-10, -28, '#e8488c'], [-16, -26, '#fff4dc'], [-4, -35, '#2a6cb0']] as const) dot(c, x, y, 1, col)
    dot(c, -2.4, -33, 0.8, '#2a2030')
    poly(c, [24, -29, 31, -36, 30, -23], '#e8488c', 0.5)
    orb(c, 16, -29, 9, 5.6, '#3aa0d0')
    poly(c, [12, -34, 16, -41, 20, -34], '#f4c03c', 0.5)
    for (const x of [8, 11]) rod(c, [x, -32, x - 1.6, -38], 1, '#f4c03c')
    for (const [x, col] of [[13, '#f4c03c'], [17, '#fff4dc'], [21, '#f4c03c']] as const) dot(c, x, -28, 1.1, col)
    dot(c, 9.6, -30, 0.9, '#2a2030')
    rod(c, [16, -24, 16, -20], 1.6, '#7a4e34')
  },
  l: (c) => {
    ironPost(c, '#2e4a44')
    lanternHead(c, '#2e4a44', '#ffdc90')
    marigolds(c, [[-4, -25], [0, -23.6], [4, -25]], 1.9)
  },
  t: [
    // jacaranda in bloom
    (c) => {
      rod(c, [0, 0, -1, -20, 2, -34], 3.4, '#7c6458')
      rod(c, [0, -20, -11, -34], 1.8, '#7c6458')
      rod(c, [1, -24, 12, -36], 1.8, '#7c6458')
      crown(c, [[-14, -40, 9], [13, -42, 9], [-5, -51, 10], [7, -51, 9], [0, -41, 9]], '#9a78d0')
    },
    // Xochimilco: slender ahuejote willows that hold the island's edge
    (c) => {
      for (const [x, h] of [[-7, 52], [6, 60]] as const) {
        rod(c, [x, 0, x, -h + 12], 2, '#8a7460')
        for (const [y, r] of [[-h * 0.38, 5], [-h * 0.56, 6], [-h * 0.74, 5.4], [-h * 0.92, 3.8]] as const) orb(c, x, y, r, r * 1.9, '#5c9c58', 0.4)
        for (const y of [0.45, 0.62, 0.8]) orb(c, x - 1.6, -h * y, 2.2, 4.4, '#8cc074', 0)
      }
    },
    (c) => {
      rod(c, [0, 0, -1, -20, 2, -34], 3.4, '#7c6458')
      rod(c, [0, -20, -11, -34], 1.8, '#7c6458')
      crown(c, [[-13, -40, 8], [12, -42, 9], [-4, -50, 10], [7, -51, 9], [0, -41, 9]], '#9a78d0')
    },
    (c) => maguey(c, 0, -1, 1.15),
    // nopal with red fruit
    (c) => {
      for (const [x, y, rx, ry] of [[0, -9, 6.4, 9.4], [-9, -21, 5.4, 7.6], [8, -23, 5.6, 8], [-13, -33, 4, 5.6], [2, -35, 4.6, 6.4], [13, -36, 4, 5.6]] as const) {
        orb(c, x, y, rx, ry, '#5c9c64')
        for (const [dx, dy] of [[-0.4, -0.4], [0.35, 0], [-0.2, 0.45]] as const) dot(c, x + rx * dx, y + ry * dy, 0.5, '#f4ecc8')
      }
      for (const [x, y] of [[-15, -39.4], [-11, -39], [1, -42], [5, -41], [13, -42.4]] as const) orb(c, x, y, 1.5, 2.1, '#d83c5c', 0.3)
    },
    (c) => maguey(c, 0, -1, 1.05),
  ],
  z: [
    // Templo Mayor: a carved serpent's head at the foot of the balustrade
    (c) => {
      poly(c, [-40, 0, -40, -14, -26, -14, -26, -28, -12, -28, -12, -42, 6, -42, 6, 0], '#a88c80')
      for (const [x, y, w] of [[-40, -15, 15], [-26, -29, 15], [-12, -43, 19]] as const) box(c, x, y, w, 3, '#c8aca0', 0.3)
      poly(c, [6, 0, 6, -26, 14, -33, 30, -33, 42, -24, 44, -16, 30, -14, 44, -9, 42, 0], '#8c9c8c')
      poly(c, [30, -14, 44, -9, 42, -4, 24, -6], '#c84c48', 0.4)
      for (const x of [32, 37, 41]) poly(c, [x - 1.8, -16.4, x + 1.8, -16.4, x, -11], '#fff4dc', 0.3)
      orb(c, 23, -25, 4.4, 4.4, '#fff4dc', 0.5)
      dot(c, 24, -25, 2, '#3a2c38')
      for (const [x, y] of [[8, -30], [7, -22], [7, -14]] as const) poly(c, [x + 3, y - 4, x - 9, y - 1, x + 3, y + 4], '#4c9c88', 0.4)
      orb(c, 38, -25.6, 1.5, 1.2, '#4c4a50', 0)
    },
    // Xochimilco: a flower grower's punt loaded for market
    (c) => {
      flat(c, -50, -3, 100, 3, '#4aa8a8')
      poly(c, [-46, -13, 46, -13, 36, -2, -36, -2], '#c8543c')
      flat(c, -43, -12, 86, 2, '#ffd04c')
      for (const [x, col] of [[-32, '#e8488c'], [-19, '#f08a24'], [-6, '#fff4e4'], [7, '#8a5ad0'], [20, '#f0c03c'], [32, '#e8485c']] as const) {
        poly(c, [x - 5.4, -19, x + 5.4, -19, x + 4, -12, x - 4, -12], '#b8804c', 0.4)
        for (const [dx, dy] of [[-4.4, -21], [4.4, -21], [0, -20.6], [-3, -24.6], [3, -24.6], [0, -27.4], [0, -23.4]] as const) orb(c, x + dx, dy, 2.6, 2.4, col, 0.3)
        for (const dx of [-5.4, 5.4]) bigLeaf(c, x, -19, 7, dx < 0 ? -2.7 : -0.45, '#4c9458')
      }
      rod(c, [40, -6, 48, -58], 1.3, '#c89c64')
    },
    // Coyoacán: the Blue House, red trim and green shutters
    (c) => {
      box(c, -46, -52, 92, 52, '#2458b4')
      flat(c, -46, -6, 92, 6, '#b83c3c')
      box(c, -48, -56, 96, 4.4, '#b83c3c', 0.5)
      for (const x of [-30, 28]) {
        box(c, x - 8, -40, 16, 26, '#b83c3c', 0.4)
        box(c, x - 6, -38, 5.4, 23, '#3c9468', 0.3)
        box(c, x + 0.6, -38, 5.4, 23, '#3c9468', 0.3)
        box(c, x - 9, -14, 18, 2.6, '#f4e4cc', 0.3)
        marigolds(c, [[x - 6, -16], [x, -17], [x + 6, -16]], 2.3)
      }
      box(c, -9, -36, 18, 36, '#b83c3c', 0.4)
      box(c, -6.4, -33, 12.8, 33, '#2c6c50', 0.3)
      for (let k = 0; k < 3; k++) box(c, -4.6, -30 + k * 10, 9.2, 7.4, '#3c8462', 0.2)
      maguey(c, -14, -1, 0.5)
    },
    // Teotihuacan: a painted talud-tablero platform with stone rosettes
    (c) => {
      poly(c, [-50, 0, -44, -13, 44, -13, 50, 0], '#a87c68')
      box(c, -47, -27, 94, 14, '#c8543c')
      for (const y of [-29, -15]) box(c, -49, y, 98, 3, '#d8b49c', 0.4)
      poly(c, [-34, -29, -30, -40, 30, -40, 34, -29], '#a87c68')
      box(c, -33, -52, 66, 12, '#c8543c')
      for (const y of [-54, -42]) box(c, -35, y, 70, 2.6, '#d8b49c', 0.4)
      for (const x of [-36, -18, 18, 36]) {
        orb(c, x, -20, 4.6, 4.6, '#f4dcb4', 0.4)
        dot(c, x, -20, 2.6, '#3c9c88')
        dot(c, x, -20, 1.1, '#f4dcb4')
      }
      for (const x of [-21, 21]) {
        orb(c, x, -46, 3.8, 3.8, '#f4dcb4', 0.4)
        dot(c, x, -46, 2, '#3c9c88')
      }
      poly(c, [-13, 0, -9, -54, 9, -54, 13, 0], '#c8a48c')
      for (let k = 0; k < 11; k++) flat(c, -12.4 + k * 0.36, -4 - k * 4.8, 24.8 - k * 0.72, 1, 'rgba(90,50,50,0.42)')
    },
    // Avenue of the Dead: an obsidian carver's cloth, black mirrors and small masks
    (c) => {
      for (const x of [-30, 28]) rod(c, [x, 0, x, -50], 1.6, '#a87850')
      poly(c, [-37, -48, -28, -56, 30, -56, 37, -46], '#e8b04c')
      poly(c, [-37, -48, -28, -56, -12, -56, -16, -47.4], '#c8543c', 0)
      poly(c, [8, -47, 8, -56, 22, -56, 24, -46.6], '#c8543c', 0)
      box(c, -34, -17, 66, 17, '#8c4c7c')
      for (let k = 0; k < 8; k++) poly(c, [-34 + k * 8.25, -17, -25.75 + k * 8.25, -17, -29.9 + k * 8.25, -11], k % 2 ? '#f4c03c' : '#3c9c88', 0)
      for (const x of [-22, 18]) {
        orb(c, x, -26, 7, 7.6, '#2c2838')
        poly(c, [x - 3.6, -29, x - 0.6, -31, x - 3, -23.6], 'rgba(200,220,240,0.6)', 0)
      }
      orb(c, -2, -26, 6, 7.4, '#3c9c88')
      for (const x of [-4.4, 0.4]) orb(c, x, -27, 1.2, 1, '#f4ecd8', 0.2)
      rod(c, [-4.4, -22, 0.4, -22], 1.2, '#c8543c')
      for (const x of [-11, 8]) poly(c, [x - 1.8, -18, x, -28, x + 1.8, -18], '#2c2838', 0.3)
    },
    // square: the ofrenda, steps of marigolds, candles, bread and cut paper; no faces, no names
    (c) => {
      for (const x of [-34, 34]) rod(c, [x, 0, x, -58], 1.6, '#4c8c54')
      const arc = Array.from({ length: 13 }, (_, k) => [-34 + k * 5.67, -58 - Math.sin((k / 12) * Math.PI) * 14] as const)
      rod(c, arc.flat(), 2, '#4c8c54')
      marigolds(c, [...arc, [-34, -48], [34, -48], [-34, -36], [34, -36], [-34, -24], [34, -24]], 3)
      papel(c, -28, 28, -55, 3, 7, 0.8)
      for (const [x, y, w, h, col] of [[-30, -12, 60, 12, '#8c3c8c'], [-23, -24, 46, 12, '#d84c8c'], [-15, -36, 30, 12, '#8c3c8c']] as const) {
        box(c, x, y, w, h, col)
        for (let k = 0; k * 5 < w - 2; k++) dot(c, x + 3 + k * 5, y + 2, 1.5, '#fff4dc')
      }
      for (const [x, y] of [[-26, -12], [26, -12], [-19, -24], [19, -24], [-11, -36], [11, -36]] as const) {
        box(c, x - 1.4, y - 7, 2.8, 7, '#fff4dc', 0.3)
        orb(c, x, y - 9, 1.4, 2.2, '#ffc850', 0)
      }
      orb(c, 0, -39, 5, 3.4, '#d8985c', 0.5)
      rod(c, [-3.4, -40, 3.4, -38.4], 1.1, '#f0c890', false)
      dot(c, 0, -42, 1.5, '#f0c890')
      marigolds(c, [[-8, -26], [-3, -27], [3, -27], [8, -26], [-14, -14], [-7, -15], [0, -15], [7, -15], [14, -14]], 2.4)
    },
  ],
}

/** Inca masonry: big fitted blocks, no two alike, pillowed faces */
function incaWall(c: Ctx, x: number, y: number, blocks: readonly (readonly [number, number, number, number])[], col: string) {
  for (const [dx, dy, w, h] of blocks) {
    const [a, b] = [x + dx, y + dy]
    poly(c, [a + 1.6, b, a + w - 1.2, b + 0.4, a + w, b + h - 1.4, a + w - 1.8, b + h, a + 1, b + h, a, b + 1.8], col, 0.6)
    poly(c, [a + 2, b + 1, a + w * 0.7, b + 1.2, a + w * 0.5, b + 2.6, a + 2, b + h * 0.45], mixHex(col, [255, 244, 214], 0.32), 0)
  }
}

/** trapezoid Inca doorway or niche, wider at the foot */
const trapezoid = (c: Ctx, x: number, foot: number, w: number, h: number, col: string) => poly(c, [x - w * 0.38, foot - h, x + w * 0.38, foot - h, x + w * 0.5, foot, x - w * 0.5, foot], col, 0.6)

/** cantuta: the shrub with long red bells */
function cantuta(c: Ctx, x: number, k: number) {
  for (const [dx, h] of [[-8, 20], [0, 28], [8, 21]] as const) rod(c, [x, 0, x + dx * k * 0.5, -h * k * 0.5, x + dx * k, -h * k], 1.2, '#6a5a3c')
  for (const [dx, dy, r] of [[-9, -20, 6], [0, -27, 7], [9, -21, 6], [-3, -14, 6], [5, -13, 5]] as const) orb(c, x + dx * k, dy * k, r * k, r * 0.8 * k, '#4c8a50', 0.5)
  for (const [dx, dy] of [[-13, -18], [-7, -22], [-1, -30], [4, -24], [11, -22], [14, -16], [-4, -13], [7, -11]] as const) {
    poly(c, [x + dx * k - 0.8, dy * k, x + dx * k + 0.8, dy * k, x + dx * k + 2, dy * k + 5.6, x + dx * k - 2, dy * k + 5.6], '#e83c4c', 0.4)
    dot(c, x + dx * k, dy * k, 0.9, '#f8c43c')
  }
}

/** queñua: the twisted, red-barked tree of the high Andes */
const quenua = (c: Ctx) => {
  rod(c, [0, 0, -4, -12, 3, -24, -2, -36], 4, '#b8623c')
  rod(c, [2, -22, 12, -34], 2.2, '#b8623c')
  rod(c, [-3, -12, -13, -26], 2, '#b8623c')
  crown(c, [[-14, -31, 7], [13, -39, 8], [-3, -45, 10], [5, -36, 7]], '#6c9460')
}

/** Cusco: the market, the street of the twelve-angled stone, the plaza's carved balcony, the giants' wall, the cairn, the sun temple */
const cusco: CityScenes = {
  // the chullo knitter's stall
  s: (c) => {
    for (const x of [-25, 25]) rod(c, [x, 0, x, -58], 2, '#8a5a3c')
    awning(c, -30, -66, 60, 10, '#d8404c', '#f8c43c', 9)
    rod(c, [-25, -48, 0, -45, 25, -48], 0.7, '#6a4434', false)
    for (const [x, a, b] of [[-17, '#d8404c', '#f8e4b0'], [-6, '#2f8c98', '#f8c43c'], [6, '#e8784c', '#33506c'], [17, '#6c4c90', '#f8e4b0']] as const) {
      arch(c, x, -36, 4.2, 7.4, a, 0.5)
      for (let k = 0; k < 4; k++) poly(c, [x - 4 + k * 2, -37, x - 3 + k * 2, -39.6, x - 2 + k * 2, -37], b, 0)
      for (const d of [-3.2, 3.2]) {
        poly(c, [x + d - 1.6, -36, x + d + 1.6, -36, x + d, -30.6], a, 0.4)
        rod(c, [x + d, -30.6, x + d, -27], 0.6, b, false)
      }
      dot(c, x, -44, 1.6, b)
    }
    box(c, -28, -20, 56, 4, '#c88c58')
    box(c, -25, -16, 50, 16, '#d8404c')
    for (const [y, col] of [[-14, '#f8c43c'], [-11, '#2f8c98'], [-6, '#f8e4b0'], [-3, '#e8784c']] as const) flat(c, -25, y, 50, 1.6, col)
    for (const [x, col] of [[-18, '#f8f0e0'], [-9, '#d8784c'], [0, '#7a5a4c'], [11, '#4c9aa8'], [20, '#e8b04c']] as const) {
      orb(c, x, -23.4, 4, 3.6, col, 0.5)
      rod(c, [x - 2.4, -24.4, x + 2.2, -22.4], 0.4, 'rgba(60,30,40,0.35)', false)
    }
  },
  l: (c) => {
    ironPost(c, '#2f3a40')
    lanternHead(c, '#2f3a40', '#ffe2a0')
    box(c, -5, -5, 10, 5, '#a49c90', 0.5)
  },
  t: [
    // market: basket of lilies and a molle sapling
    (c) => {
      rod(c, [0, 0, -1, -18, 2, -32], 3, '#8c6c50')
      crown(c, [[-9, -34, 8], [10, -36, 8], [0, -45, 10]], '#7aa858')
      for (const [x, y] of [[-11, -29], [-5, -30], [6, -31], [12, -30]] as const) for (let k = 0; k < 4; k++) dot(c, x + (k % 2), y + k * 1.8, 1, '#e8606c')
    },
    // street: geraniums on a stone step
    (c) => {
      box(c, -12, -6, 24, 6, '#a49c90')
      for (const x of [-6, 6]) {
        poly(c, [x - 4.6, -15, x + 4.6, -15, x + 3.2, -6, x - 3.2, -6], '#c8704c')
        flowers(c, x - 5, -16, 10, ['#e83c4c', '#f0707c'])
      }
    },
    // plaza: clipped tree in a stone ring
    (c) => {
      box(c, -10, -5, 20, 5, '#c89c84')
      rod(c, [0, -5, 0, -26], 3, '#7a5a44')
      crown(c, [[-10, -32, 9], [10, -32, 9], [0, -42, 11], [0, -30, 9]], '#4c8a54')
    },
    quenua,
    (c) => cantuta(c, 0, 1.15),
    (c) => cantuta(c, 0, 0.9),
  ],
  z: [
    // San Pedro: sacks of potatoes and giant maize under a woven cloth
    (c) => {
      for (const [x, w, col, seeds] of [[-28, 20, '#c8a46c', ['#8a4c6c', '#a8643c', '#5a3c5c']], [-6, 21, '#b8905c', ['#f8dc80', '#fff0bc', '#f0c458']], [16, 20, '#c8a46c', ['#d8784c', '#f0a04c', '#a83c4c']]] as const) {
        poly(c, [x - w / 2, 0, x - w * 0.56, -12, x - w * 0.42, -19, x + w * 0.42, -19, x + w * 0.56, -12, x + w / 2, 0], col)
        orb(c, x, -19, w * 0.46, 3, col, 0.5)
        for (let k = 0; k < 9; k++) orb(c, x - w * 0.34 + (k % 5) * w * 0.17, -20 - Math.floor(k / 5) * 2.8, 2.3, 1.9, seeds[k % 3], 0.35)
      }
      for (const [x, col] of [[34, '#f8dc80'], [40, '#6c3c5c']] as const) {
        orb(c, x, -9, 3.4, 9, col, 0.5)
        for (let k = 0; k < 6; k++) flat(c, x - 2.6, -15 + k * 2.4, 5.2, 0.5, 'rgba(60,30,40,0.25)')
        poly(c, [x - 4, 0, x - 3, -7, x, -2, x + 3, -7, x + 4, 0], '#8cac5c', 0.4)
      }
    },
    // Hatunrumiyoc: the twelve-angled stone set in its wall, a plastered house above
    (c) => {
      box(c, -46, -66, 92, 26, '#f4ead8')
      box(c, -48, -69, 96, 4, '#b8603c')
      for (const x of [-26, 26]) {
        box(c, x - 9, -60, 18, 16, '#2f6c9c', 0.6)
        for (const d of [-4.4, 0, 4.4]) flat(c, x + d - 0.5, -59, 1, 14, 'rgba(255,240,210,0.5)')
      }
      box(c, -47, -42, 94, 42, '#4e4a50', 0.6)
      incaWall(c, -46, -41, [[0, 0, 17, 13], [18, 0, 12, 10], [62, 0, 14, 11], [77, 0, 15, 14], [0, 14, 13, 14], [14, 14, 14, 9], [66, 13, 10, 13], [77, 15, 15, 12], [0, 29, 20, 12], [21, 32, 13, 9], [35, 33, 20, 8], [56, 31, 14, 10], [71, 28, 21, 13], [15, 24, 13, 7]], '#8c867e')
      const q = [-15, -40, 3, -40, 3, -37, 14, -37, 14, -27, 18, -27, 18, -15, 9, -15, 9, -11, -12, -11, -12, -17, -17, -17, -17, -31, -15, -31]
      poly(c, q, '#a8a094', 0.9)
      poly(c, [-14, -39, 2, -39, 2, -36, 8, -36, -8, -29, -15.6, -26, -15.6, -30.4, -14, -30.4], '#ccc4b4', 0)
    },
    // Plaza de Armas: carved cedar balcony over a stone arcade
    (c) => {
      box(c, -44, -70, 88, 70, '#f8ecd8')
      box(c, -47, -74, 94, 5, '#b8603c')
      for (const x of [-28, 0, 28]) {
        arch(c, x, -20, 10, 9, '#4c3440', 0.6)
        flat(c, x - 10, -20, 20, 20, '#4c3440')
      }
      for (const x of [-42, -14, 14, 42]) box(c, x - 3, -28, 6, 28, '#c8806c', 0.5)
      box(c, -40, -36, 80, 4, '#6c4030')
      box(c, -38, -62, 76, 26, '#8a5438')
      for (let k = 0; k < 6; k++) {
        box(c, -36 + k * 12.4, -59, 10, 11, '#3c2c38', 0.4)
        for (const d of [2.5, 5, 7.5]) flat(c, -36 + k * 12.4 + d - 0.3, -59, 0.6, 11, '#c88c58')
        poly(c, [-31 + k * 12.4, -46, -27 + k * 12.4, -42, -31 + k * 12.4, -38, -35 + k * 12.4, -42], '#b87848', 0.4)
      }
      box(c, -41, -65, 82, 3.6, '#6c4030')
    },
    // Sacsayhuaman: a wall of giants with its trapezoid gate
    (c) => {
      box(c, -48, -58, 96, 58, '#55525a', 0.6)
      incaWall(c, -48, -58, [[0, 22, 30, 36], [0, 0, 18, 21], [19, 2, 18, 19], [59, 18, 37, 40], [60, 0, 16, 17], [77, 0, 19, 17], [31, 22, 6, 18], [31, 41, 6, 17]], '#b0a998')
      box(c, -12, -58, 24, 8, '#c4bca8')
      trapezoid(c, 0, 0, 22, 49, '#93a4c4')
      for (const [x, y] of [[-30, -30], [26, -34], [38, -12], [-41, -48]] as const) orb(c, x, y, 2.6, 1.4, '#94a85c', 0)
      for (const x of [-46, -22, 30, 44]) for (const d of [-2, 0, 2]) rod(c, [x, 0, x + d, -7], 0.6, '#c8b45c', false)
    },
    // Qhapaq Nan: a traveller's cairn and a milestone wall
    (c) => {
      incaWall(c, -46, -14, [[0, 2, 16, 12], [17, 0, 14, 14], [62, 1, 15, 13], [78, 3, 14, 11]], '#a88c70')
      for (const [x, y, rx, ry, col] of [[-8, -4, 9, 4.6, '#9c8878'], [9, -4, 9, 4.6, '#b09c88'], [0, -11, 11, 4.8, '#a8948c'], [-2, -18.6, 8, 4, '#c0ac94'], [1, -25, 6, 3.6, '#9c8c84'], [0, -30.6, 4, 2.8, '#c4b098'], [0, -35, 2.6, 2, '#a8948c']] as const) orb(c, x, y, rx, ry, col)
      for (const [x, r] of [[-26, 9], [30, 8], [44, 6]] as const) for (let k = 0; k < 9; k++) rod(c, [x, 0, x - r + (k * r) / 4, -10 - (k % 3) * 4], 0.7, k % 2 ? '#d8c068' : '#b89c4c', false)
    },
    // Qorikancha: curved black stone, niches, a gold sun on the wall
    (c) => {
      poly(c, [-46, 0, -44, -60, 44, -60, 46, 0], '#77706c')
      for (let j = 0; j < 6; j++) {
        flat(c, -45, -50 + j * 10, 90, 0.6, 'rgba(40,28,40,0.55)')
        for (let k = 0; k < 7; k++) flat(c, -38 + k * 13 + (j % 2) * 6, -60 + j * 10, 0.6, 10, 'rgba(40,28,40,0.45)')
      }
      box(c, -46, -64, 92, 5, '#f0bc48')
      for (const x of [-31, 31]) {
        trapezoid(c, x, -14, 15, 30, '#38303c')
        poly(c, [x - 3, -20, x + 3, -20, x + 2, -16, x - 2, -16], '#f0bc48', 0.4)
        orb(c, x, -23.4, 3, 3.4, '#f8d470', 0.4)
      }
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8
        poly(c, [Math.cos(a - 0.14) * 11, -34 + Math.sin(a - 0.14) * 11, Math.cos(a) * (k % 2 ? 16 : 19), -34 + Math.sin(a) * (k % 2 ? 16 : 19), Math.cos(a + 0.14) * 11, -34 + Math.sin(a + 0.14) * 11], '#f0b03c', 0.4)
      }
      orb(c, 0, -34, 12, 12, '#f8c84c')
      for (const d of [-4, 4]) dot(c, d, -36, 1.3, '#8a4c2c')
      rod(c, [-4, -30, 0, -28.4, 4, -30], 1, '#8a4c2c', false)
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Thessaloniki

/** sesame ring */
const kuluri = (c: Ctx, x: number, y: number, r: number) => {
  c.strokeStyle = '#7c4028'
  c.lineWidth = r * 0.9
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.stroke()
  c.strokeStyle = '#dc9848'
  c.lineWidth = r * 0.6
  c.stroke()
  for (let k = 0; k < 6; k++) dot(c, x + Math.cos(k * 1.05) * r, y + Math.sin(k * 1.05) * r, r * 0.13, '#fff0c4')
}

/** octopus hung up to dry, arms down */
const driedOctopus = (c: Ctx, x: number, y: number, k = 1) => {
  for (const [d, e] of [[-3.6, -5], [-1.8, -2.4], [0, 0.4], [1.8, 2.6], [3.6, 5]] as const) rod(c, [x + d * 0.5 * k, y + 3 * k, x + d * k, y + 9 * k, x + e * k, y + 14 * k], 1.3 * k, '#b85c74')
  orb(c, x, y + 1.6 * k, 3 * k, 3.4 * k, '#cc6c80', 0.4)
}

const selanik: CityScenes = {
  // koulouri cart: a glazed box of sesame rings, more on a pole, coral wheels
  s: (c) => {
    wheel(c, -17, 6, '#e0604c')
    wheel(c, 17, 6, '#e0604c')
    box(c, -27, -21, 54, 11, '#3c78a4', 0.6)
    for (let k = 0; k < 4; k++) flat(c, -24 + k * 13, -18, 9, 5, '#f4e4cc')
    box(c, -24, -39, 48, 18, '#d4ecf0', 0.5)
    flat(c, -23, -30.4, 46, 1, '#a48474')
    for (let k = 0; k < 5; k++) kuluri(c, -18 + k * 9, -25.6, 3.4)
    for (let k = 0; k < 5; k++) kuluri(c, -18 + k * 9, -34.6, 3.2)
    poly(c, [-28, -39, -22, -46, 22, -46, 28, -39], '#f0705c', 0.6)
    for (const x of [-16, 0, 16]) poly(c, [x - 4, -46, x + 4, -46, x + 5, -39, x - 5, -39], '#fff4e0', 0)
    rod(c, [31, -12, 31, -58], 1.4, '#8c6450')
    for (let k = 0; k < 5; k++) kuluri(c, 31, -52 + k * 7, 3.6)
  },
  // sea-walk lamp: slate post, a round glass globe under a flat hat
  l: (c) => {
    ironPost(c, '#44547c')
    orb(c, 0, -35.4, 5, 5, '#ffe4b0', 0.5)
    orb(c, -0.6, -35.6, 2.4, 2.8, '#fffae0', 0)
    poly(c, [-7, -40, 0, -43.4, 7, -40], '#44547c', 0.4)
  },
  t: [
    // sea walk: a clipped tamarisk in a stone tub
    (c) => {
      box(c, -10, -9, 20, 9, '#d8c8c4', 0.5)
      rod(c, [0, -9, -2, -22, 2, -32], 2.4, '#7c5c60')
      crown(c, [[-10, -37, 9], [10, -38, 9.6], [0, -47, 10.6], [1, -34, 8]], '#7ca48c')
      for (const [x, y] of [[-12, -42], [-4, -52], [7, -48], [14, -40], [-2, -38], [6, -33]] as const) dot(c, x, y, 1.7, '#f4b0c0')
    },
    // by the tower: a palm
    (c) => {
      rod(c, [0, 0, 1.6, -22, -0.6, -46], 3.6, '#a47c64')
      for (let k = 1; k < 9; k++) rod(c, [-1.4, -k * 5, 2.4, -k * 5 - 1], 0.6, '#64443c', false)
      for (const [x, y] of [[-25, -38], [-21, -52], [-10, -61], [7, -62], [20, -53], [25, -39], [-15, -32], [15, -32]] as const) {
        const mx = x * 0.55
        const my = -50 + (y + 50) * 0.5 - 5
        rod(c, [-0.6, -46, mx, my, x, y], 1, '#4c7c5c', false)
        for (let k = 1; k < 7; k++) {
          const u = k / 7
          const px = u < 0.5 ? mx * u * 2 : mx + (x - mx) * (u - 0.5) * 2
          const py = u < 0.5 ? -46 + (my + 46) * u * 2 : my + (y - my) * (u - 0.5) * 2
          poly(c, [px - 1.6, py - 0.4, px + (x < 0 ? -2 : 2), py + 7 - u * 3, px + 1.8, py], k % 2 ? '#7cb484' : '#5c9870', 0)
        }
      }
      for (const [x, y] of [[-3, -42], [0, -40], [3, -42]] as const) orb(c, x, y, 1.8, 1.8, '#f0a448', 0.3)
    },
    // the square: orange tree in fruit
    (c) => {
      rod(c, [0, 0, -1, -14, 1, -24], 2.8, '#7c5c50')
      crown(c, [[-9, -30, 9], [9, -31, 9], [0, -40, 10], [0, -28, 8]], '#5c9468')
      for (const [x, y] of [[-12, -30], [-5, -38], [4, -44], [10, -34], [2, -29], [-6, -25], [13, -28]] as const) orb(c, x, y, 2, 2, '#f8983c', 0.3)
      box(c, -14, -4, 28, 4, '#e8d8d0', 0.5)
    },
    // market: a hanging row of dried peppers, garlic and a scale
    (c) => {
      for (const x of [-20, 20]) rod(c, [x, 0, x, -44], 2, '#8c6450')
      rod(c, [-22, -44, 22, -44], 2, '#8c6450')
      for (const [x, col, n] of [[-14, '#d8403c', 7], [-5, '#f4e8dc', 6], [4, '#d8403c', 8], [13, '#e8a03c', 6]] as const) {
        rod(c, [x, -43, x, -43 + n * 3.6], 0.6, '#7c5c48', false)
        for (let k = 0; k < n; k++) for (const s of [-1, 1]) orb(c, x + s * 1.7, -39 + k * 3.4, 1.8, 2.1, col, 0.3)
      }
      box(c, -14, -9, 28, 9, '#b87c54', 0.5)
      for (let k = 0; k < 7; k++) orb(c, -11 + k * 3.7, -10, 2.4, 2, k % 2 ? '#5c4468' : '#7c9c4c', 0.3)
    },
    // Ladadika by the harbour: octopus drying on a line
    (c) => {
      for (const x of [-22, 22]) rod(c, [x, 0, x * 0.96, -36], 1.8, '#a47c68')
      rod(c, [-22, -35, 0, -32.6, 22, -35], 0.8, '#5c5068', false)
      for (const [x, k] of [[-13, 1], [0, 1.15], [13, 0.95]] as const) driedOctopus(c, x, -33, k)
      box(c, -9, -7, 18, 7, '#5c8cac', 0.5)
      for (let k = 0; k < 4; k++) orb(c, -6 + k * 4, -8, 2.6, 1.5, '#c4d4e0', 0.3)
    },
    // upper town: bougainvillea climbing a whitewashed wall end
    (c) => {
      box(c, -13, -34, 26, 34, '#f8ece0', 0.6)
      poly(c, [-16, -34, -12, -39, 12, -39, 16, -34], '#d8785c', 0.5)
      box(c, -5, -20, 11, 20, '#3c84b0', 0.5)
      rod(c, [-15, 0, -14, -20, -10, -40, 2, -46], 1.4, '#7c5c50')
      for (const [x, y] of [[-15, -14], [-16, -22], [-13, -29], [-15, -36], [-9, -42], [-2, -46], [5, -45], [-6, -37], [10, -41]] as const) {
        orb(c, x, y, 4, 3.4, '#5c9464', 0)
        for (const [dx, dy] of [[-2, -1], [1, -2], [2, 1], [-1, 1.6]] as const) dot(c, x + dx, y + dy, 1.5, '#e0509c')
      }
    },
    // the last square: a tub of cypress and a brass telescope
    (c) => {
      box(c, -17, -8, 14, 8, '#d8c8c4', 0.5)
      poly(c, [-10, -52, -5.4, -30, -5.6, -9, -14.4, -9, -14.6, -30], '#5c8c74', 0.6)
      poly(c, [-10, -52, -11, -30, -11.4, -9, -14.4, -9, -14.6, -30], '#8cb48c', 0)
      rod(c, [12, 0, 12, -20], 2.2, '#44547c')
      poly(c, [2, -24, 22, -30, 23, -25, 3, -20], '#e0a84c', 0.6)
      box(c, 0, -24.6, 4, 5.4, '#a86c3c', 0.4)
    },
  ],
  z: [
    // sea walk: café table by the rail, frappé and a straw hat
    (c) => {
      for (const s of [-1, 1]) {
        rod(c, [s * 24, 0, s * 23, -13, s * 31, -30], 1.6, '#3c78a4')
        poly(c, [s * 14, -13, s * 25, -13, s * 25, -11, s * 14, -11], '#fff0dc', 0.5)
        rod(c, [s * 15, -11, s * 14, 0], 1.4, '#3c78a4')
      }
      rod(c, [0, -1, 0, -19], 2, '#c4b4bc')
      orb(c, 0, -20, 14, 2.6, '#fffaf0', 0.6)
      for (const x of [-6, 5]) {
        poly(c, [x - 2.6, -31, x + 2.6, -31, x + 1.9, -21, x - 1.9, -21], '#a86c44', 0.4)
        poly(c, [x - 2.6, -31, x + 2.6, -31, x + 2.4, -27.6, x - 2.4, -27.6], '#fff0dc', 0)
        rod(c, [x + 0.6, -30, x + 2.8, -37], 0.8, '#f0645c', false)
      }
      orb(c, 24, -31, 7, 1.8, '#f0d090', 0.4)
      orb(c, 24, -33, 3.8, 3, '#f4d89c', 0.4)
    },
    // White Tower: a postcard rack with little towers
    (c) => {
      rod(c, [0, 0, 0, -48], 1.6, '#54648c')
      for (const s of [-1, 1]) rod(c, [0, -3, s * 10, 0], 1.4, '#54648c')
      for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
        const x = -17 + k * 11.6
        const y = -46 + j * 13
        box(c, x, y, 10.4, 10.6, '#fffaf0', 0.4)
        flat(c, x + 1, y + 1, 8.4, 8.6, ['#f8b0a8', '#8cb8d8', '#f8d498'][(j + k) % 3])
        flat(c, x + 1, y + 7, 8.4, 2.6, '#6c84b0')
        flat(c, x + 3.6, y + 3, 3.2, 5, '#fff6e4')
        flat(c, x + 3.2, y + 2.2, 4, 1.2, '#fff6e4')
      }
    },
    // Aristotelous: marble arcade bay with a flower stand
    fitted(0.94, 0, (c) => {
      for (const x of [-28, 0, 28]) {
        box(c, x - 3.4, -38, 6.8, 38, '#f8e4d0', 0.5)
        box(c, x - 5, -40, 10, 3, '#fff4e4', 0.4)
      }
      box(c, -34, -56, 68, 16, '#f8e0cc', 0.6)
      flat(c, -34, -46, 68, 1.4, '#d8a898')
      for (const x of [-14, 14]) {
        arch(c, x, -39.6, 9.6, 8, '#a87c84', 0.4)
        poly(c, [x - 5, -54, x + 5, -54, x + 5, -48, x - 5, -48], '#f0705c', 0.3)
      }
      for (const x of [-22, 6]) {
        box(c, x, -10, 16, 10, '#5c94b4', 0.5)
        flowers(c, x, -11, 16, ['#f0645c', '#ffd070', '#fff4ec', '#e87ca8'])
      }
    }),
    // Modiano market: olive oil tins and barrels under a striped awning
    (c) => {
      for (const x of [-28, 28]) rod(c, [x, 0, x, -42], 1.8, '#7c5c50')
      awning(c, -34, -50, 68, 9, '#3c84a8', '#fff4e0', 8)
      box(c, -26, -15, 52, 15, '#c4845c', 0.6)
      for (const [x, col] of [[-22, '#e8b43c'], [-10, '#7ca04c'], [2, '#e8b43c'], [14, '#d8604c']] as const) {
        box(c, x, -29, 9, 14, col, 0.5)
        flat(c, x + 1, -25, 7, 6, '#fff4dc')
        orb(c, x + 4.4, -22, 1.6, 2.2, '#6c8c44', 0)
        box(c, x + 3, -31, 3, 2, '#c4ccd4', 0.3)
      }
      for (const x of [-34, 34]) {
        orb(c, x, -8, 5.6, 8, '#a86848', 0.5)
        flat(c, x - 5.6, -11.4, 11.2, 1.3, '#5c5468')
        flat(c, x - 5.6, -5, 11.2, 1.3, '#5c5468')
      }
    },
    // Ladadika by the harbour: a blue rowing boat pulled up, nets and cork floats
    (c) => {
      poly(c, [-38, -17, -26, -10, 24, -10, 37, -20, 28, 0, -28, 0], '#3c88b8', 0.7)
      poly(c, [-38, -17, -26, -10, 24, -10, 37, -20, 35, -15.6, 24, -6.6, -27, -6.6, -36, -12.6], '#fff4e4', 0)
      orb(c, 27, -11, 1.9, 1.5, '#28405c', 0.2)
      flat(c, -20, -3.4, 40, 1.4, '#f0645c')
      rod(c, [-12, -10, 12, -38], 1.6, '#b8885c')
      poly(c, [10, -40, 15, -46, 18, -43, 14, -37], '#d0a070', 0.4)
      for (let k = 0; k < 6; k++) rod(c, [-28 + k * 4, -11 - (k % 2), -24 + k * 4, -17 + (k % 3), -20 + k * 4, -11], 0.8, '#e0a47c', false)
      for (let k = 0; k < 5; k++) orb(c, -25 + k * 5, -13 - (k % 2) * 3, 2, 1.7, '#f08c4c', 0.3)
    },
    // upper town: Byzantine gate stub, brick bands in pale stone, a cat asleep on it
    fitted(0.92, 0, (c) => {
      box(c, -30, -44, 20, 44, '#dcc4ac', 0.6)
      box(c, 10, -44, 20, 44, '#dcc4ac', 0.6)
      box(c, -30, -56, 60, 13, '#dcc4ac', 0.6)
      for (const y of [-50, -36, -24, -12]) for (const x of [-30, 10]) for (let k = 0; k < 5; k++) flat(c, x + 1 + k * 3.8, y, 3, 1.8, '#c4684c')
      for (let k = 0; k < 9; k++) {
        const a = Math.PI + (k / 8) * Math.PI
        poly(c, [Math.cos(a - 0.12) * 10, -36 + Math.sin(a - 0.12) * 10, Math.cos(a + 0.12) * 10, -36 + Math.sin(a + 0.12) * 10, Math.cos(a + 0.12) * 14, -36 + Math.sin(a + 0.12) * 14, Math.cos(a - 0.12) * 14, -36 + Math.sin(a - 0.12) * 14], k % 2 ? '#c4684c' : '#f4e0c8', 0.2)
      }
      for (let k = 0; k < 5; k++) box(c, -29 + k * 13, -61, 7, 6, '#e8d4bc', 0.4)
      orb(c, 15, -63.4, 6, 2.8, '#f0a45c', 0.4)
      orb(c, 9.6, -65, 2.6, 2.3, '#f0a45c', 0.4)
      poly(c, [7.6, -66, 8, -69, 9.6, -67], '#f0a45c', 0.3)
      rod(c, [20.6, -63, 24, -59, 23, -55], 1.3, '#f0a45c')
    }),
    // the last square: a big old anchor on its stone beside a ship's wheel
    fitted(0.96, 0, (c) => {
      box(c, -36, -6, 36, 6, '#d8c8c4', 0.5)
      rod(c, [-33, -21, -29, -11, -18, -7, -7, -11, -3, -21], 4, '#54648c')
      rod(c, [-18, -8, -18, -42], 4, '#54648c')
      rod(c, [-28, -36, -8, -36], 3, '#a8704c')
      for (const s of [-1, 1]) poly(c, [-18 + s * 15, -27, -18 + s * 19, -18, -18 + s * 11, -20], '#54648c', 0.5)
      c.strokeStyle = '#7c8cb0'
      c.lineWidth = 2.2
      c.beginPath()
      c.arc(-18, -47, 4, 0, Math.PI * 2)
      c.stroke()
      for (const [x, y] of [[-14, -46], [-10, -42], [-9, -37], [-11, -31], [-14, -26], [-20, -22], [-23, -17], [-22, -11]] as const) orb(c, x, y, 1.9, 1.5, '#d8a878', 0.3)
      poly(c, [14, 0, 17, -18, 23, -18, 26, 0], '#8c5c48', 0.5)
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4
        rod(c, [20, -28, 20 + Math.cos(a) * 16, -28 + Math.sin(a) * 16], 1.6, '#b87c50')
      }
      c.strokeStyle = '#6c3c30'
      c.lineWidth = 4.4
      c.beginPath()
      c.arc(20, -28, 11, 0, Math.PI * 2)
      c.stroke()
      c.strokeStyle = '#c88c5c'
      c.lineWidth = 3
      c.stroke()
      orb(c, 20, -28, 3, 3, '#f0c05c', 0.4)
    }),
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Mostar

/** little roof of overlapping stone slabs, eave at y */
const slabRoof = (c: Ctx, x: number, y: number, w: number, h: number) => {
  poly(c, [x - w / 2, y, x - w * 0.2, y - h, x + w * 0.2, y - h, x + w / 2, y], '#a8a8ac', 0.6)
  poly(c, [x - w / 2, y, x - w * 0.2, y - h, x - w * 0.06, y - h, x - w * 0.2, y], '#d0d0c8', 0)
  for (let k = 1; k < 4; k++) rod(c, [x - w / 2 + w * 0.3 * (k / 4) + 0.6, y - h * (k / 4), x + w / 2 - w * 0.3 * (k / 4) - 0.6, y - h * (k / 4)], 0.6, '#6c6c7c', false)
}

/** copper coffee pot with a long handle, foot at y */
const dzezva = (c: Ctx, x: number, y: number, k = 1) => {
  rod(c, [x + 3 * k, y - 8 * k, x + 10 * k, y - 12 * k], 1.3 * k, '#c87848')
  poly(c, [x - 4 * k, y, x - 5 * k, y - 4 * k, x - 2.8 * k, y - 7 * k, x - 3.8 * k, y - 10 * k, x + 3.8 * k, y - 10 * k, x + 2.8 * k, y - 7 * k, x + 5 * k, y - 4 * k, x + 4 * k, y], '#e08c50', 0.5)
  rod(c, [x - 3.2 * k, y - 3.6 * k, x - 2.6 * k, y - 1.4 * k], 1 * k, '#ffd8a4', false)
}

const mostar: CityScenes = {
  // coppersmith's stall: trays, pots and a striped rug
  s: (c) => {
    for (const x of [-30, 30]) rod(c, [x, 0, x, -44], 2, '#8c6044')
    slabRoof(c, 0, -44, 76, 11)
    box(c, -28, -17, 56, 17, '#a8744c', 0.6)
    poly(c, [-24, -17, -2, -17, -2, -3, -24, -3], '#c8443c', 0.4)
    for (const [y, col] of [[-14.6, '#f8dca4'], [-10.6, '#2c8c80'], [-6.4, '#f8dca4']] as const) flat(c, -24, y, 22, 1.7, col)
    for (const [x, k] of [[-20, 1], [-7, 0.8], [5, 1.05]] as const) dzezva(c, x, -17.4, k)
    for (const [x, r] of [[-17, 6], [0, 7], [17, 6]] as const) {
      orb(c, x, -36, r, r, '#e09458', 0.5)
      orb(c, x, -36, r * 0.62, r * 0.62, '#f8c08c', 0)
      for (let k = 0; k < 8; k++) dot(c, x + Math.cos(k * 0.785) * r * 0.8, -36 + Math.sin(k * 0.785) * r * 0.8, 0.6, '#8c4430')
    }
    orb(c, 21, -22, 5, 5, '#d8844c', 0.5)
    poly(c, [18, -26, 24, -26, 22, -31, 20, -31], '#e8a468', 0.4)
  },
  // lamp: stone foot, iron arm, a pierced copper lantern
  l: (c) => {
    box(c, -4, -8, 8, 8, '#d8c49c', 0.5)
    rod(c, [0, -8, 0, -46], 1.7, '#4c4448')
    rod(c, [-5, -45, 0, -47, 5, -45], 1.2, '#4c4448')
    poly(c, [-3, -41, 3, -41, 5, -35, 3, -29, -3, -29, -5, -35], '#d8844c', 0.5)
    for (const [x, y] of [[-2.4, -37], [2.4, -37], [-2.6, -33], [2.6, -33], [0, -30.8]] as const) dot(c, x, y, 0.9, '#fff0b8')
    orb(c, 0, -35, 2, 2.6, '#ffe8a0', 0)
  },
  t: [
    // old town: a potted fig by a step
    (c) => {
      poly(c, [-8, -10, 8, -10, 6, 0, -6, 0], '#c4704c', 0.5)
      rod(c, [0, -10, -3, -22, 1, -34], 2, '#8c7468')
      rod(c, [-2, -20, 8, -30], 1.5, '#8c7468')
      for (const [x, y, k] of [[-9, -32, 1], [-3, -42, 1.1], [7, -38, 1], [13, -30, 0.9], [-10, -22, 0.8], [3, -28, 0.9]] as const) {
        poly(c, [x, y + 5 * k, x - 6 * k, y + 2 * k, x - 4 * k, y - 1 * k, x - 5 * k, y - 5 * k, x - 1.4 * k, y - 3 * k, x, y - 7 * k, x + 1.4 * k, y - 3 * k, x + 5 * k, y - 5 * k, x + 4 * k, y - 1 * k, x + 6 * k, y + 2 * k], '#6ca468', 0.4)
        rod(c, [x, y + 4 * k, x, y - 5 * k], 0.5, '#c4dc94', false)
      }
      for (const [x, y] of [[-4, -31], [5, -32], [10, -25]] as const) orb(c, x, y, 2, 2.4, '#7c4c84', 0.3)
    },
    // riverbank: pomegranate in fruit
    (c) => {
      rod(c, [0, 0, 3, -12, -2, -24], 2.6, '#8c6c5c')
      rod(c, [2, -12, 11, -22], 1.8, '#8c6c5c')
      crown(c, [[-10, -29, 8.6], [9, -30, 9], [-1, -39, 9.4], [2, -27, 7.6]], '#5c9c64')
      for (const [x, y] of [[-13, -26], [-4, -33], [5, -40], [12, -28], [3, -24]] as const) {
        orb(c, x, y, 2.9, 2.9, '#dc4438', 0.4)
        poly(c, [x - 1.2, y - 2.4, x - 1.6, y - 4.6, x, y - 3.6, x + 1.6, y - 4.6, x + 1.2, y - 2.4], '#f07c4c', 0)
      }
    },
    // weavers' lane: kilims over a rail
    (c) => {
      for (const x of [-24, 24]) rod(c, [x, 0, x, -40], 2, '#8c6044')
      rod(c, [-26, -40, 26, -40], 2, '#8c6044')
      for (const [x, a, b, d] of [[-20, '#c8403c', '#f8dca4', '#2c8478'], [2, '#2c8478', '#f8dca4', '#e09440']] as const) {
        box(c, x, -41, 18, 32, a, 0.5)
        for (const y of [-38, -15]) flat(c, x, y, 18, 2, b)
        for (const y of [-29, -20]) {
          poly(c, [x + 9, y - 5, x + 15, y, x + 9, y + 5, x + 3, y], b, 0)
          poly(c, [x + 9, y - 2.8, x + 12.4, y, x + 9, y + 2.8, x + 5.6, y], d, 0)
        }
        for (let k = 0; k < 7; k++) rod(c, [x + 1.4 + k * 2.6, -9, x + 1.4 + k * 2.6, -6], 0.7, b, false)
      }
    },
    // courtyard: vine on a pergola post
    (c) => {
      for (const x of [-18, 18]) rod(c, [x, 0, x, -40], 2.2, '#9c7454')
      rod(c, [-25, -41, 25, -41], 2.4, '#9c7454')
      rod(c, [-18, 0, -21, -16, -15, -28, -19, -40], 1.4, '#7c5c48')
      for (let k = 0; k < 11; k++) {
        const x = -25 + k * 5
        poly(c, [x, -38 + (k % 2) * 2, x - 5, -42, x - 2, -47 + (k % 3), x + 3, -46, x + 5, -41], k % 2 ? '#7cb068' : '#5c9858', 0.3)
      }
      for (const x of [-10, 2, 12]) for (const [dx, dy] of [[-2, 0], [0, 0], [2, 0], [-1, 2.6], [1, 2.6], [0, 5.2]] as const) orb(c, x + dx, -36 + dy, 1.5, 1.6, '#7c4c94', 0.2)
    },
    // hill path: a cypress and white rock
    (c) => {
      poly(c, [0, -66, 6.4, -40, 7, -14, 3, -5, -3, -5, -7, -14, -6.4, -40], '#4c8464', 0.6)
      poly(c, [0, -66, -1.4, -40, -2, -5, -3, -5, -7, -14, -6.4, -40], '#84b480', 0)
      rod(c, [0, -5, 0, 0], 2.4, '#7c5c48')
      poly(c, [8, 0, 9, -8, 15, -12, 23, -9, 26, 0], '#e8e0cc', 0.5)
      poly(c, [8, 0, 9, -8, 15, -12, 14, -5, 13, 0], '#fffae8', 0)
      for (const x of [-16, -12]) rod(c, [x, 0, x - 1, -9], 0.7, '#7c9c64', false)
      for (const x of [-17, -13]) dot(c, x, -10, 1.6, '#c884c8')
    },
    // the pools: river reeds and a wagtail
    (c) => {
      for (const [x, h, d] of [[-13, 30, -4], [-8, 40, -1], [-3, 34, 3], [3, 44, 1], [8, 32, 5]] as const) {
        rod(c, [x, 0, x + d, -h], 1.2, '#7ca458')
        rod(c, [x + d, -h, x + d, -h - 7], 2.6, '#9c6440')
      }
      poly(c, [6, 0, 9, -7, 17, -9, 24, -4, 25, 0], '#e0dcc8', 0.5)
      orb(c, 16, -13, 4, 2.8, '#f8e05c', 0.4)
      orb(c, 19.6, -16, 2.1, 2, '#6c7884', 0.3)
      rod(c, [12, -13, 5, -15], 1.4, '#5c6470')
      poly(c, [21.4, -16.4, 24, -15.6, 21.4, -15], '#3c3c44', 0)
    },
    // the last square: lavender in a hewn stone trough
    (c) => {
      box(c, -22, -10, 44, 10, '#e0d0ac', 0.6)
      for (let k = 0; k < 12; k++) {
        const x = -19 + k * 3.5
        rod(c, [x, -10, x + (k % 3) - 1, -20 - (k % 4) * 2], 0.8, '#7ca070', false)
        for (let j = 0; j < 3; j++) dot(c, x + (k % 3) - 1, -20 - (k % 4) * 2 - j * 2, 1.4, j % 2 ? '#a484d0' : '#8c6cc0')
      }
    },
  ],
  z: [
    // coppersmiths' lane: a workbench, hammer and a big tray in the making
    (c) => {
      box(c, -28, -14, 56, 4, '#b8845c', 0.5)
      for (const x of [-24, 22]) box(c, x, -10, 4, 10, '#8c5c40', 0.4)
      orb(c, -8, -30, 16, 16, '#d8804c', 0.7)
      orb(c, -8, -30, 12, 12, '#f0a870', 0)
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6
        dot(c, -8 + Math.cos(a) * 9.6, -30 + Math.sin(a) * 9.6, 1.1, '#a85434')
        dot(c, -8 + Math.cos(a) * 5, -30 + Math.sin(a) * 5, 0.8, '#a85434')
      }
      poly(c, [-8, -35, -6.4, -31.6, -3, -30, -6.4, -28.4, -8, -25, -9.6, -28.4, -13, -30, -9.6, -31.6], '#a85434', 0)
      rod(c, [12, -15, 24, -28], 1.7, '#a87c54')
      box(c, 21, -33, 8, 5, '#6c7480', 0.4)
      dzezva(c, 15, -14, 0.9)
    },
    // the market: a honey seller's painted beehives on a dry-stone wall
    (c) => {
      for (let j = 0; j < 2; j++) for (let k = 0; k < 7; k++) orb(c, -31 + k * 10.4 - j * 4, -3.4 - j * 6, 5.4, 3.4, (j + k) % 2 ? '#e4dcc4' : '#ccc4b0', 0.4)
      for (const [x, a, h] of [[-24, '#4ca4b4', 18], [-5, '#f0c050', 21], [14, '#e07c5c', 18]] as const) {
        box(c, x, -12 - h, 15, h, a, 0.6)
        flat(c, x, -12 - h * 0.5, 15, 1, 'rgba(60,30,40,0.4)')
        flat(c, x + 4, -15.4, 7, 1.7, '#4c3430')
        poly(c, [x - 2, -12 - h, x + 17, -12 - h, x + 15, -15.6 - h, x, -15.6 - h], '#d0d0c8', 0.4)
      }
      for (const [x, y] of [[-30, -28], [-7, -40], [11, -26], [34, -34]] as const) {
        orb(c, x, y, 1.5, 1.1, '#f8c03c', 0.2)
        orb(c, x - 0.4, y - 1.5, 1.2, 0.7, '#f4ffff', 0)
      }
    },
    // the towers: drinking fountain in a stone niche, copper cup on a chain
    (c) => {
      box(c, -19, -42, 38, 42, '#e8d4a8', 0.7)
      slabRoof(c, 0, -42, 48, 9)
      arch(c, 0, -26, 12, 12, '#a88c6c', 0.4)
      flat(c, -12, -26, 24, 16, '#a88c6c')
      box(c, -15, -11, 30, 11, '#f0e0b8', 0.5)
      flat(c, -13, -11, 26, 2, '#4cb8a0')
      rod(c, [0, -24, 0, -20], 2, '#c87c48')
      rod(c, [0, -19, 0, -11], 1.3, '#c4f0e4', false)
      rod(c, [8, -27, 9, -20], 0.5, '#6c5c54', false)
      box(c, 7, -20, 4, 3.6, '#e08c50', 0.3)
    },
    // the bridge foot: a stone bollard row and the rope of a river diver's club, towels in the wind
    (c) => {
      for (const x of [-30, 30]) {
        box(c, x - 4, -22, 8, 22, '#e0cca0', 0.5)
        orb(c, x, -24, 4.6, 3.6, '#f0dcb0', 0.5)
      }
      rod(c, [-30, -20, 0, -17, 30, -20], 1, '#8c6c50')
      for (const [x, a, b] of [[-21, '#f0645c', '#fff4e0'], [-5, '#2c9c84', '#f8e8c0'], [11, '#4c94c4', '#fff4e0']] as const) {
        poly(c, [x, -18, x + 11, -17.6, x + 12, -4, x + 6, -5, x + 1, -4], a, 0.5)
        for (const y of [-14, -9]) poly(c, [x + 0.4, y, x + 11.4, y + 0.4, x + 11.6, y + 2.6, x + 0.6, y + 2.2], b, 0)
      }
    },
    // water mill: a paddle wheel by a slab-roofed hut
    fitted(0.95, 0, (c) => {
      box(c, -34, -32, 36, 32, '#e8d8b0', 0.6)
      slabRoof(c, -16, -32, 46, 15)
      box(c, -26, -18, 9, 18, '#7c5440', 0.5)
      box(c, -12, -24, 8, 8, '#5c6c74', 0.4)
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 + 0.2
        const x = 18 + Math.cos(a) * 16
        const y = -19 + Math.sin(a) * 16
        rod(c, [18, -19, x, y], 1.6, '#9c6c48')
        rod(c, [x - Math.sin(a) * 4, y + Math.cos(a) * 4, x + Math.sin(a) * 4, y - Math.cos(a) * 4], 2.4, '#b8845c')
      }
      c.strokeStyle = '#7c5038'
      c.lineWidth = 2.4
      c.beginPath()
      c.arc(18, -19, 12, 0, Math.PI * 2)
      c.stroke()
      orb(c, 18, -19, 3, 3, '#6c4838', 0.4)
      for (const x of [30, 33]) rod(c, [x, -26, x + 1, -2], 1.4, '#bcf0e0', false)
    }),
    // the spring house: a wooden boat with cushions on emerald water
    (c) => {
      poly(c, [-38, -14, -24, -6, 24, -6, 38, -14, 28, 3, -28, 3], '#9c6844', 0.7)
      poly(c, [-38, -14, -24, -6, 24, -6, 38, -14, 36, -10.4, 24, -3, -24, -3, -36, -10.4], '#e0ac74', 0)
      for (const [x, col] of [[-19, '#c8443c'], [-3, '#2c8c80'], [12, '#e8a444']] as const) {
        box(c, x, -12, 11, 6, col, 0.4)
        flat(c, x + 4.6, -12, 1.8, 6, '#f8e4b8')
      }
      rod(c, [18, -8, 34, -46], 1.5, '#b88c60')
    },
    // the last square: masons' yard, a wooden hoist lifting a dressed stone, more blocks stacked with their iron cramps
    (c) => {
      for (const s of [-1, 1]) rod(c, [-14 + s * 13, 0, -14, -58], 2.4, '#a47850')
      rod(c, [-22, -26, -6, -26], 1.6, '#a47850')
      rod(c, [-14, -57, -14, -38], 0.9, '#e8d4a4')
      orb(c, -14, -55, 3, 3, '#6c5450', 0.4)
      rod(c, [-22, -29, -14, -38, -6, -29], 0.8, '#e8d4a4')
      box(c, -22, -29, 16, 9, '#f0deb0', 0.6)
      for (const [x, y, w, col] of [[8, -9, 15, '#e4d0a0'], [24, -9, 13, '#d4bc8c'], [12, -18, 16, '#f0deb0'], [17, -27, 12, '#e4d0a0']] as const) {
        box(c, x, y, w, 9, col, 0.6)
        for (const d of [0.24, 0.7]) rod(c, [x + w * d, y + 5, x + w * d + 2.4, y + 3.6], 0.5, '#a08460', false)
      }
      rod(c, [23, -19, 23, -17, 27, -17, 27, -19], 0.8, '#5c5864', false)
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Bruges

/** items listed by place, dealt out to the road parts: `order[i]` is the item standing in part i */
const byPart = (order: readonly number[], items: readonly Paint[]) => order.map((k) => items[k])

/** bobbin on its thread, neck at y */
const laceBobbin = (c: Ctx, x: number, y: number, col = '#b8784c') => {
  orb(c, x, y, 1.1, 0.9, col, 0.2)
  orb(c, x, y + 2.4, 1.3, 1.7, '#fff4dc', 0.2)
  orb(c, x, y + 7, 1.2, 3.2, col, 0.3)
  dot(c, x, y + 11, 1, '#d8485c')
}

const brugge: CityScenes = {
  // chocolate stall: a glazed counter, a dark fountain, gilt boxes
  s: (c) => {
    for (const x of [-29, 29]) rod(c, [x, 0, x, -42], 1.8, '#5c4444')
    awning(c, -34, -51, 68, 9, '#7c3444', '#fff0d4', 8)
    box(c, -30, -20, 60, 20, '#5c4048', 0.6)
    box(c, -26, -17, 52, 11, '#f0e4d0', 0.4)
    for (let k = 0; k < 6; k++) {
      orb(c, -21 + k * 8.4, -12.6, 2.7, 2, k % 3 === 1 ? '#fff0dc' : k % 3 ? '#a8684c' : '#5c3430', 0.3)
      orb(c, -21 + k * 8.4, -8.8, 2.7, 1.8, k % 2 ? '#5c3430' : '#c88c5c', 0.3)
    }
    box(c, -32, -22, 64, 3, '#d8a448', 0.4)
    for (const [y, r] of [[-24, 9], [-30, 6], [-35.4, 3.6]] as const) orb(c, -13, y, r, 2, '#7c4838', 0.4)
    for (const x of [-18, -13, -8]) rod(c, [x, -31, x - 0.4, -25], 1.2, '#5c3028', false)
    for (const [x, col] of [[6, '#d8a43c'], [15, '#3c7468'], [10.4, '#a83c4c']] as const) {
      const y = x === 10.4 ? -34 : -28
      box(c, x, y, 8, 6, col, 0.4)
      flat(c, x + 3.4, y, 1.3, 6, '#fff0d0')
    }
  },
  // lamp: green cast-iron, a square lantern
  l: (c) => {
    ironPost(c, '#34544c')
    rod(c, [-6, -29, 6, -29], 1, '#34544c')
    lanternHead(c, '#34544c', '#ffe0a0')
  },
  // lace centre, canal quay, belfry, beer pipe, mills, lake, bell room
  t: byPart([2, 0, 5, 1, 4, 3, 6], [
    // canal side: a young willow
    (c) => {
      rod(c, [0, 0, -2, -18, 2, -36], 3, '#7c6858')
      crown(c, [[-8, -42, 8], [8, -43, 8], [0, -49, 9]], '#94a868')
      for (let k = 0; k < 17; k++) {
        const x = -24 + k * 3
        const y = -44 + Math.abs(k - 8) * 1.3
        rod(c, [x * 0.5, y - 4, x * 0.96, y + 8, x * 1.04, y + 22 + (k % 4) * 4], 1.1, ['#7c9858', '#a4b06c', '#c4bc74'][k % 3], false)
      }
    },
    // the beer pipe under the streets: bottle crates, a hop garland on a hook
    (c) => {
      for (const [x, y] of [[-15, -11], [3, -11], [-6, -24]] as const) {
        for (let k = 0; k < 4; k++) {
          rod(c, [x + 2.4 + k * 3.8, y - 1, x + 2.4 + k * 3.8, y - 4], 1.3, '#6c4430')
          flat(c, x + 1.6 + k * 3.8, y - 5.4, 1.7, 1.4, '#e8b84c')
        }
        box(c, x, y, 16.4, 10.4, '#c4884c', 0.5)
        flat(c, x + 5, y + 3, 6.4, 2, '#5c3830')
      }
      rod(c, [23, 0, 23, -44, 17, -47], 1.6, '#54505c')
      for (let k = 0; k < 7; k++) {
        const y = -43 + k * 4.4
        orb(c, 17 + (k % 2 ? 2 : -2), y, 2.4, 2.9, k % 3 ? '#a8c45c' : '#c8d880', 0.3)
        dot(c, 17 - (k % 2 ? 2 : -2), y + 1, 1.7, '#6c9c54')
      }
    },
    // the lace house: a pillow on its stand, bobbins hanging
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 15, 0, s * 8, -20], 1.8, '#8c5c40')
      poly(c, [-20, -20, 20, -20, 15, -39, -15, -39], '#4c7c94', 0.6)
      poly(c, [-7, -20, 7, -20, 6, -39, -6, -39], '#e8d8b8', 0.3)
      for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) dot(c, -3.4 + k * 3.4, -36 + j * 3.6, 1, '#fffaf0')
      for (let k = 0; k < 8; k++) {
        const x = -13 + k * 3.8
        rod(c, [x * 0.4, -24, x, -18], 0.4, '#fff4dc', false)
        laceBobbin(c, x, -18 + (k % 2) * 2, k % 2 ? '#b8784c' : '#7c4c3c')
      }
    },
    // beguinage: bare poplar trunks and a sheet of daffodils
    (c) => {
      for (const [x, d] of [[-13, -2], [1, 1], [14, 4]] as const) {
        rod(c, [x, 0, x + d * 0.4, -30, x + d, -62], 2.8, '#a89c8c')
        for (let k = 0; k < 4; k++) rod(c, [x - 1, -10 - k * 11, x + 1, -10.6 - k * 11], 0.6, '#5c4c50', false)
        crown(c, [[x + d, -62, 6.4], [x + d - 3, -54, 5]], '#b4b86c')
      }
      for (let k = 0; k < 13; k++) {
        const x = -23 + k * 3.8
        rod(c, [x, 0, x, -5 - (k % 3)], 0.8, '#6c9c54', false)
        dot(c, x, -6 - (k % 3), 1.7, k % 4 ? '#fcdc54' : '#fff8dc')
        dot(c, x, -6 - (k % 3), 0.7, '#f0983c')
      }
    },
    // the mills: sacks of flour and a grindstone
    (c) => {
      for (const [x, y, k] of [[-14, 0, 1], [-1, 0, 1.05], [-8, -12, 0.9]] as const) {
        poly(c, [x - 7 * k, y, x - 7.6 * k, y - 7 * k, x - 4 * k, y - 13 * k, x + 4 * k, y - 13 * k, x + 7.6 * k, y - 7 * k, x + 7 * k, y], '#ecdcb8', 0.6)
        poly(c, [x - 3 * k, y - 13 * k, x - 4.6 * k, y - 16.6 * k, x + 4.6 * k, y - 16.6 * k, x + 3 * k, y - 13 * k], '#fff4d8', 0.4)
        rod(c, [x - 3.4 * k, y - 13 * k, x + 3.4 * k, y - 13 * k], 1, '#a84c44', false)
      }
      orb(c, 17, -10, 10, 10, '#b8b0ac', 0.6)
      orb(c, 17, -10, 2.4, 2.4, '#5c4c54', 0.2)
      for (let k = 0; k < 8; k++) rod(c, [17 + Math.cos(k * 0.785) * 4, -10 + Math.sin(k * 0.785) * 4, 17 + Math.cos(k * 0.785 + 0.25) * 8, -10 + Math.sin(k * 0.785 + 0.25) * 8], 0.7, '#7c7480', false)
    },
    // belfry: practice bells on a frame
    (c) => {
      for (const x of [-21, 21]) rod(c, [x, 0, x, -44], 2.6, '#7c5444')
      box(c, -25, -48, 50, 5, '#8c6048', 0.5)
      for (const [x, k] of [[-13, 1.25], [1, 1], [12, 0.8]] as const) {
        rod(c, [x, -43, x, -39], 1.2, '#5c4848')
        poly(c, [x - 2.4 * k, -39, x + 2.4 * k, -39, x + 4 * k, -32 * 1 + (1 - k) * 4, x + 6 * k, -39 + 14 * k, x - 6 * k, -39 + 14 * k, x - 4 * k, -32 + (1 - k) * 4], '#5c9484', 0.6)
        rod(c, [x - 2.6 * k, -37, x - 4.4 * k, -39 + 12 * k], 1, '#b4d8c0', false)
        orb(c, x, -39 + 15.4 * k, 1.5 * k, 1.5 * k, '#d8a43c', 0.3)
      }
    },
    // the last square: clipped yew in a white tub
    (c) => {
      box(c, -10, -10, 20, 10, '#f4ead4', 0.6)
      rod(c, [0, -10, 0, -18], 2.2, '#7c5c50')
      for (const [y, r] of [[-22, 10], [-35, 7.6], [-45.6, 5]] as const) {
        orb(c, 0, y, r, r * 0.84, '#5c8c64', 0.6)
        for (let k = 0; k < 5; k++) dot(c, Math.cos(k * 1.9) * r * 0.6, y + Math.sin(k * 1.9) * r * 0.5, 1, '#9cbc78')
      }
    },
  ]),
  z: byPart([2, 3, 5, 6, 4, 0, 1], [
    // the lake: a swan-necked pleasure boat, white with a gilt line
    (c) => {
      poly(c, [-34, -13, -24, -4, 22, -4, 30, -13, 24, 3, -26, 3], '#fffaf0', 0.7)
      poly(c, [-31, -8, -24, -2, 22, -2, 27, -8, 24, 3, -26, 3], '#d4d0e4', 0)
      rod(c, [25, -9, 30, -13, 32.6, -18, 32, -23, 29.4, -28, 28, -33, 28.6, -38, 31, -41], 4.6, '#fffaf0')
      orb(c, 32, -42, 4.6, 3.8, '#fffaf0', 0.5)
      poly(c, [35, -43.4, 42, -40.6, 35, -39.6], '#f0903c', 0.4)
      dot(c, 33, -42.8, 0.9, '#2c2430')
      for (const x of [-18, -4, 10]) box(c, x, -10, 9, 6, '#a83c4c', 0.4)
      flat(c, -26, -1.6, 50, 1.4, '#e0ac48')
    },
    // the bell room: a carillon board, bells for notes
    fitted(0.92, 0, (c) => {
      box(c, -34, -8, 68, 8, '#b8a898', 0.5)
      box(c, -30, -42, 60, 34, '#7c4c44', 0.6)
      box(c, -26, -38, 52, 26, '#f8e8c8', 0.4)
      for (let j = 0; j < 4; j++) flat(c, -24, -34 + j * 5, 48, 0.7, '#a48c84')
      for (const [x, y] of [[-20, -29], [-12, -24], [-4, -31], [4, -26], [12, -34], [20, -29]] as const) {
        orb(c, x, y, 2, 1.6, '#d8983c', 0.3)
        rod(c, [x + 1.8, y, x + 1.8, y - 8], 0.8, '#5c4048', false)
      }
      for (const s of [-1, 1]) rod(c, [s * 24, -8, s * 24, 0], 2, '#5c4048')
      for (let k = 0; k < 5; k++) box(c, -30 + k * 13, -47, 8, 5, '#7c4c44', 0.4)
    }),
    // the lace house: collars and doilies on a line
    (c) => {
      for (const x of [-32, 32]) rod(c, [x, 0, x, -46], 2, '#7c5c4c')
      rod(c, [-32, -45, 0, -42, 32, -45], 0.8, '#5c4c54', false)
      for (const [x, r] of [[-20, 9.4], [1, 11], [21, 9]] as const) {
        const y = -41 + r
        for (let k = 0; k < 12; k++) orb(c, x + Math.cos(k * 0.5236) * r, y + Math.sin(k * 0.5236) * r, r * 0.27, r * 0.27, '#fffaf0', 0.3)
        orb(c, x, y, r, r, '#fffaf0', 0)
        for (let k = 0; k < 12; k++) dot(c, x + Math.cos(k * 0.5236) * r * 0.9, y + Math.sin(k * 0.5236) * r * 0.9, r * 0.12, '#a88ca4')
        for (let k = 0; k < 8; k++) dot(c, x + Math.cos(k * 0.785) * r * 0.55, y + Math.sin(k * 0.785) * r * 0.55, r * 0.16, '#bca0b8')
        dot(c, x, y, r * 0.2, '#e0ac48')
      }
      box(c, -13, -12, 26, 12, '#b8885c', 0.5)
      for (let k = 0; k < 6; k++) rod(c, [-12, -10 + k * 1.8, 12, -9 + k * 1.8], 0.4, '#7c5440', false)
      poly(c, [-13, -12, -8, -17, 8, -16, 13, -12], '#fffaf0', 0.4)
    },
    // beguinage: white gate with a stepped top and a bicycle leaning on it
    (c) => {
      box(c, -30, -34, 38, 34, '#fffaf0', 0.6)
      for (const [q, y] of [[28, -39], [18, -44], [8, -49]] as const) box(c, -11 - q / 2, y, q, 5.4, '#fffaf0', 0.4)
      arch(c, -11, -18, 8, 9, '#3c6458', 0.5)
      flat(c, -19, -18, 16, 18, '#3c6458')
      flat(c, -11.4, -26, 0.8, 26, '#24443c')
      for (const x of [13, 33]) {
        c.strokeStyle = '#3c3844'
        c.lineWidth = 1.7
        c.beginPath()
        c.arc(x, -8, 7.4, 0, Math.PI * 2)
        c.stroke()
        for (let k = 0; k < 4; k++) rod(c, [x - Math.cos(k * 0.785) * 7, -8 - Math.sin(k * 0.785) * 7, x + Math.cos(k * 0.785) * 7, -8 + Math.sin(k * 0.785) * 7], 0.3, '#a49ca4', false)
      }
      rod(c, [13, -8, 18, -20, 30, -20, 23, -8, 13, -8], 1.5, '#c84450')
      rod(c, [18, -20, 23, -8], 1.5, '#c84450')
      rod(c, [33, -8, 29, -24, 26, -25], 1.5, '#c84450')
      poly(c, [14, -24, 21, -24, 19, -21.6, 15, -21.6], '#5c3c34', 0.3)
      box(c, 29, -24, 9, 6, '#d8a868', 0.4)
      flowers(c, 29, -25, 9, ['#fcdc54', '#fff4ec'])
    },
    // the rampart: a small post mill
    fitted(0.8, 0, (c) => {
      for (const s of [-1, 1]) rod(c, [0, -14, s * 14, 0], 3, '#7c5444')
      rod(c, [0, 0, 0, -20], 3.4, '#7c5444')
      poly(c, [-13, -18, -12, -54, 0, -64, 12, -54, 13, -18], '#c89464', 0.7)
      poly(c, [-13, -18, -12, -54, 0, -64, -3, -50, -4, -18], '#ecc898', 0)
      poly(c, [-15, -52, 0, -68, 15, -52, 12, -51, 0, -62, -12, -51], '#8c4448', 0.5)
      box(c, -4, -32, 8, 14, '#6c4840', 0.4)
      for (let k = 0; k < 4; k++) {
        const a = 0.62 + (k * Math.PI) / 2
        const ux = Math.cos(a)
        const uy = Math.sin(a)
        const P = (l: number, o: number) => [ux * l - uy * o, -48 + uy * l + ux * o]
        poly(c, [...P(8, 0.8), ...P(33, 0.8), ...P(33, 8), ...P(8, 8)], '#fff0d0', 0.4)
        for (let l = 13; l < 33; l += 5) rod(c, [...P(l, 0.8), ...P(l, 8)], 0.6, '#a87c60', false)
        rod(c, [0, -48, ...P(35, 0)], 1.8, '#7c5444')
      }
      orb(c, 0, -48, 2.8, 2.8, '#5c3c38', 0.4)
    }),
    // belfry: clockwork drum with its pegs
    fitted(0.96, 0, (c) => {
      for (const s of [-1, 1]) poly(c, [s * 20, 0, s * 23, -38, s * 29, -38, s * 32, 0], '#6c4c48', 0.6)
      box(c, -21, -42, 42, 28, '#c88c48', 0.6)
      for (const y of [-38, -28, -18]) flat(c, -21, y, 42, 1, '#7c4c34')
      for (let j = 0; j < 4; j++) for (let k = 0; k < 7; k++) if ((j * 3 + k * 2) % 5 < 3) dot(c, -17 + k * 5.7, -39.4 + j * 7.4, 1.1, '#fff0b8')
      wheel(c, 0, 7, '#8c6448')
      for (const [x, k] of [[-18, 0.8], [18, 0.8]] as const) poly(c, [x - 2 * k, -56, x + 2 * k, -56, x + 4 * k, -49, x + 5.4 * k, -44.6, x - 5.4 * k, -44.6, x - 4 * k, -49], '#5c9484', 0.5)
      rod(c, [-26, -57, 26, -57], 1.8, '#6c4c48')
    }),
    // the beer pipe under the streets: a copper kettle on brick, oak barrels, a tap filling a mug
    (c) => {
      box(c, -33, -9, 28, 9, '#a85c50', 0.5)
      for (let k = 0; k < 4; k++) flat(c, -31 + k * 7, -5, 5, 0.8, '#6c3038')
      poly(c, [-31, -9, -34, -22, -29, -32, -9, -32, -4, -22, -7, -9], '#dc8c50', 0.6)
      poly(c, [-29, -32, -22, -41, -16, -41, -9, -32], '#ecac70', 0.5)
      rod(c, [-19, -42, -19, -52, -2, -52, 2, -46], 3, '#dc8c50')
      rod(c, [-30, -22, -28, -13], 1.8, '#ffdcac', false)
      for (const [x, y] of [[8, -8.4], [26, -8.4], [17, -24.4]] as const) {
        orb(c, x, y, 8.4, 8.4, '#a86c40', 0.6)
        c.strokeStyle = '#5c5464'
        c.lineWidth = 1.5
        c.beginPath()
        c.arc(x, y, 7, 0, Math.PI * 2)
        c.stroke()
        for (const d of [-3, 0, 3]) rod(c, [x + d, y - 5, x + d, y + 5], 0.5, '#6c4030', false)
      }
      rod(c, [17, -23, 17, -20], 1.6, '#e8b84c')
      box(c, 14.4, -17.6, 5, 5, '#f4b43c', 0.3)
      flat(c, 14, -18.6, 5.8, 1.7, '#fffaf0')
    },
  ]),
}

const SCENES: Partial<Record<CityKey, CityScenes>> = { paro, siraz, mumbai, nara, merida, bogota, albuquerque, selanik, mostar, brugge, ushuaia, harbin, chiangmai, agra, guanajuato, sanjose, oslo, bern, valletta, karlovyvary, losangeles, montreal, chongqing, yogyakarta, kualalumpur, napoli, dublin, valensiya, panama, tiflis, baku, sian, kanazawa, dunhuang, houston, uyuni, nazca, bruksel, kito, osaka, stokholm, zurih, toronto, lapaz, ulanbator, manila, siemreap, pisa, nurnberg, cenevre, havana, meksiko, cusco }

/** the painter for one decor letter of a city in a road part (`part` = number of parts for the square road); undefined: the older drawing stays */
export function scenePaint(city: CityKey, ch: string, part: number, square: boolean): Paint | undefined {
  const s = SCENES[city]
  if (!s) return undefined
  if (ch === 's') return s.s
  if (ch === 'l') return s.l
  if (ch !== 't' && ch !== 'z') return undefined
  const list = s[ch]
  return (square ? list[list.length - 1] : list[part]) ?? list.find(Boolean)
}
