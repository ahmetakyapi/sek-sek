/**
 * Street scenery of Mérida, Bogotá and Albuquerque, registered in `streetScenes.ts` `SCENES` and painted with its brushes (same units and rules).
 * Imported only from there: the brushes are called when a picture is drawn, never while the modules load.
 */
import { arch, awning, box, crown, deep, dot, flat, flowers, ironPost, lanternHead, orb, pillar, poly, rod, steam, wheel } from './streetScenes'
import type { CityScenes } from './streetScenes'

type Ctx = CanvasRenderingContext2D

// ---------------------------------------------------------------------------------------------------------------- Mérida
/** henequen agave: stiff blue-green blades fanned from a short stump */
const agave = (c: Ctx, x: number, y: number, k: number) => {
  box(c, x - 3 * k, y - 6 * k, 6 * k, 6 * k, '#a48468', 0.4)
  for (const [a, n] of [[-1.5, 17], [1.5, 17], [-1.12, 20], [1.12, 20], [-0.74, 22], [0.74, 22], [-0.36, 23], [0.36, 23], [0, 24]] as const) {
    const px = x + Math.sin(a) * n * k
    const py = y - 6 * k - Math.cos(a) * n * k
    const w = 2 * k
    poly(c, [x - Math.cos(a) * w, y - 5 * k - Math.sin(a) * w, x + (px - x) * 0.45 - Math.cos(a) * w * 1.2, y - 6 * k + (py - y + 6 * k) * 0.45 - Math.sin(a) * w * 1.2, px, py, x + Math.cos(a) * w, y - 5 * k + Math.sin(a) * w], a < 0 ? '#84b8a4' : '#649c90', 0.45)
    rod(c, [x, y - 7 * k, x + (px - x) * 0.8, y - 6 * k + (py - y + 6 * k) * 0.8], 0.5, '#c8e8cc', false)
  }
}
/** a woven hammock sagging between two points of equal height */
const hammock = (c: Ctx, x0: number, x1: number, y: number, sag: number, cols: readonly string[]) => {
  const m = (x0 + x1) / 2
  const e = (x1 - x0) * 0.2
  for (const [x, s] of [[x0, 1], [x1, -1]] as const) for (const d of [0, 2, 4]) rod(c, [x, y, x + s * e, y + sag * 0.42 + d], 0.5, '#f8ecd0', false)
  cols.forEach((col, k) => {
    c.beginPath()
    c.moveTo(x0 + e, y + sag * 0.4 + k * 1.3)
    c.quadraticCurveTo(m, y + sag * 1.2 + k * 2.1, x1 - e, y + sag * 0.4 + k * 1.3)
    c.lineWidth = 2.3
    c.strokeStyle = k === cols.length - 1 ? deep(col) : col
    c.stroke()
    if (k === cols.length - 1) {
      c.lineWidth = 1.5
      c.strokeStyle = col
      c.stroke()
    }
  })
}
/** white stone planter with a clipped laurel ball */
const laurel = (c: Ctx) => {
  box(c, -8, -10, 16, 10, '#f8ecd4', 0.5)
  box(c, -9.4, -12, 18.8, 2.6, '#fffaec', 0.4)
  rod(c, [0, -12, 0, -26], 2, '#a07c64')
  crown(c, [[-6, -31, 7.4], [6, -31, 7.4], [0, -38, 8], [0, -28, 7]], '#5ca46c')
}
/** items listed by place, dealt out to the road parts: `order[i]` is the item standing in part i */
const byPart = <A>(order: readonly number[], items: readonly A[]) => order.map((k) => items[k])
export const merida: CityScenes = {
  // marquesita cart: round irons on the coals, rolled wafers in a glass case, a wheel of cheese, striped awning
  s: (c) => {
    box(c, -27, -21, 54, 15, '#38b0ac')
    box(c, -27, -12, 54, 2.4, '#fff4dc', 0.2)
    for (let k = 0; k < 6; k++) poly(c, [-22 + k * 8.8, -19, -19.4 + k * 8.8, -16, -22 + k * 8.8, -13, -24.6 + k * 8.8, -16], k % 2 ? '#fcd05c' : '#f4709c', 0.2)
    for (const x of [-17, 17]) wheel(c, x, 6, '#e8604c')
    box(c, -30, -24, 60, 3.6, '#e8a868')
    for (const x of [-27.6, 27.6]) rod(c, [x, -24, x, -56], 1.6, '#fff4dc')
    awning(c, -35, -64, 70, 9, '#f4709c', '#fff6e2', 8)
    // glass case with stacked wafers
    box(c, -24, -40, 21, 16, '#c8ecec', 0.5)
    for (let j = 0; j < 3; j++) for (let k = 0; k < 4 - j; k++) orb(c, -20 + k * 4.6 + j * 2.3, -26.4 - j * 4, 2.2, 2, '#e8ac58', 0.3)
    flat(c, -22.4, -39, 1.2, 13, 'rgba(255,255,250,0.8)')
    // irons
    for (const x of [4, 14]) {
      box(c, x - 4, -27, 8, 3, '#5c5064', 0.3)
      orb(c, x, -29, 5, 2.2, '#847888', 0.4)
      rod(c, [x + 4, -29, x + 8.6, -32], 1, '#5c5064', false)
      steam(c, x - 1.6, -32)
    }
    orb(c, 23, -27.6, 4, 3.6, '#e8403c', 0.4)
    poly(c, [23, -27.6, 25, -31, 27, -28], '#fce088', 0.2)
  },
  // avenue lamp: cream column, curled arm, a frosted globe
  l: (c) => {
    box(c, -4, -4, 8, 4, '#f8ecd4', 0.4)
    pillar(c, 0, -4, 24, 4.4, '#f8ecd4')
    rod(c, [-6, -26, -3, -29, 0, -27, 3, -29, 6, -26], 1, '#4c6c64', false)
    orb(c, 0, -35, 5, 5.2, '#fff2c0', 0.4)
    box(c, -2.8, -31, 5.6, 1.8, '#4c6c64', 0.3)
    poly(c, [-2.4, -39.6, 0, -43.6, 2.4, -39.6], '#4c6c64', 0.3)
  },
  // avenue, market, hacienda, well, Uxmal, Dzibilchaltún, temple square
  t: byPart([0, 1, 2, 3, 1, 3, 2], [
    laurel,
    // flame tree: a flat scarlet umbrella on a forked trunk
    (c) => {
      rod(c, [0, 0, -1, -18, -10, -32], 3, '#a4806c')
      rod(c, [-1, -18, 9, -33], 2.4, '#a4806c')
      crown(c, [[-19, -36, 7], [-9, -40, 8.4], [2, -43, 9], [13, -39, 8.4], [21, -35, 6.4], [2, -35, 6]], '#ec5040')
      for (const [x, y] of [[-20, -38], [-12, -44], [-2, -48], [8, -44], [17, -41], [0, -38]] as const) dot(c, x, y, 1.3, '#ffc070')
    },
    (c) => {
      agave(c, -4, 0, 1.1)
      agave(c, 15, 0, 0.62)
    },
    // ceiba: thorny swollen trunk on buttress roots
    (c) => {
      poly(c, [-15, 0, -7, -7, -6, -20, -4, -36, 4, -36, 6, -20, 7, -7, 15, 0], '#b0bc98', 0.6)
      for (const [x, y] of [[-4, -12], [2, -16], [-2, -22], [3, -26], [-1, -31], [4, -9]] as const) poly(c, [x - 1.3, y + 1, x - 1.6, y - 1.4, x + 1.3, y], '#74846c', 0.2)
      rod(c, [0, -34, -11, -44], 2, '#a4b08c')
      rod(c, [0, -34, 11, -45], 2, '#a4b08c')
      crown(c, [[-13, -47, 7.4], [-4, -52, 8.4], [6, -53, 8.6], [15, -47, 7.2], [1, -46, 7]], '#64ac70')
    },
  ]),
  z: byPart([1, 2, 3, 4, 5, 5, 6], [
    // courting chairs: one white S, each seat facing the other way, under a drift of bougainvillea
    (c) => {
      rod(c, [-40, 0, -40, -46, -30, -60, 0, -65, 30, -60, 40, -46, 40, 0], 1.8, '#4c6c64')
      crown(c, [[-37, -50, 7], [-28, -59, 7.4], [-15, -64, 7.6], [0, -66, 7.6], [15, -64, 7.6], [28, -59, 7.4], [37, -50, 7]], '#f05c94')
      for (let k = 0; k < 13; k++) dot(c, -36 + k * 6, -55 - 11 * Math.sin((k / 12) * Math.PI), 1.3, k % 3 ? '#ffc4d8' : '#7cb46c')
      const W = '#fff6e4'
      for (const x of [-15, 13]) box(c, x - 5, -9, 10, 9, '#ecdcc4', 0.5)
      box(c, -26, -13, 25, 4.4, W, 0.6)
      box(c, 1, -13, 25, 4.4, W, 0.6)
      rod(c, [-26, -14, -27, -29, -20, -33, -9, -31, -1, -25, 1, -18, 9, -13, 20, -13], 3.4, W)
      rod(c, [26, -14, 27, -29, 20, -33, 9, -31, 1, -25], 3.4, W)
      for (const x of [-19, -12, 12, 19]) rod(c, [x, -14, x, -29], 1.2, '#e0ccb4', false)
    },
    // mansion balcony: twin tall doors, oval windows and a swagged cornice
    (c) => {
      box(c, -47, -72, 94, 72, '#f8b8a4', 0.7)
      box(c, -51, -78, 102, 6.4, '#fff8ea', 0.5)
      for (let k = 0; k < 9; k++) orb(c, -44 + k * 11, -69.6, 4.4, 2, '#fff4e0', 0.2)
      for (const x of [-26, 26]) {
        box(c, x - 11, -44, 22, 44, '#fff6e4', 0.4)
        arch(c, x, -44, 11, 10, '#fff6e4', 0.4)
        flat(c, x - 8, -42, 16, 42, '#4c8c94')
        arch(c, x, -42, 8, 7.4, '#9cd8dc', 0)
        flat(c, x - 0.6, -42, 1.2, 42, '#fff6e4')
        for (const y of [-31, -20]) flat(c, x - 8, y, 16, 1, '#fff6e4')
        for (const s of [-1, 1]) flat(c, x + s * 4 - 2.4, -10, 4.8, 8, '#3c7480')
      }
      orb(c, 0, -52, 5.6, 7.4, '#fff6e4', 0.5)
      orb(c, 0, -52, 3.8, 5.4, '#7cc4cc', 0)
      pillar(c, 0, 0, 38, 6, '#fff6e4')
      pillar(c, -44, 0, 66, 5, '#fff6e4')
      pillar(c, 44, 0, 66, 5, '#fff6e4')
    },
    // hammock workshop: a tall frame strung with threads, three finished hammocks, cones of dyed yarn
    (c) => {
      for (const x of [-46, 6]) rod(c, [x, 0, x, -66], 3, '#b8784c')
      rod(c, [-48, -63, 8, -63], 2.4, '#d89860')
      hammock(c, -45, 5, -60, 9, ['#f4709c', '#fcd05c', '#f4709c'])
      hammock(c, -45, 5, -43, 9, ['#34b0b4', '#fff0d0', '#34b0b4'])
      hammock(c, -45, 5, -26, 9, ['#f89048', '#fcd05c', '#e8504c'])
      for (const x of [19, 45]) rod(c, [x, 0, x, -54], 2.6, '#b8784c')
      for (const y of [-52, -12]) rod(c, [18, y, 46, y], 2.2, '#d89860')
      for (let k = 0; k < 9; k++) rod(c, [21.6 + k * 2.6, -51, 21.6 + k * 2.6, -13], 0.8, ['#f4709c', '#fcd05c', '#34b0b4'][k % 3], false)
      for (const y of [-24, -20, -16]) rod(c, [21, y, 43, y - 1], 1.1, '#fff0d0', false)
      for (const [x, col] of [[24, '#e8504c'], [32, '#34b0b4'], [40, '#fcd05c']] as const) {
        poly(c, [x - 3.4, 0, x - 1.2, -8.4, x + 1.2, -8.4, x + 3.4, 0], col, 0.4)
        for (const y of [-2.4, -5]) flat(c, x - 2.4, y, 4.8, 0.6, 'rgba(255,250,230,0.6)')
      }
    },
    // plantation truck: a flat rail wagon piled with cut henequen leaves, fibre drying on a rack behind
    (c) => {
      for (const x of [-46, 0, 46]) rod(c, [x, 0, x, -50], 1.8, '#b08060')
      rod(c, [-48, -48, 48, -48], 1.6, '#d8a878')
      for (let k = 0; k < 22; k++) {
        const x = -45 + k * 4.3
        if (Math.abs(x) < 2) continue
        poly(c, [x - 2, -48, x + 2.4, -48, x + 3, -20 - (k % 3) * 2, x + 0.4, -17 - (k % 4), x - 2.4, -21], k % 2 ? '#f8e4a8' : '#ecd08c', 0.25)
      }
      flat(c, -50, -1.6, 100, 1.6, '#8c7c84')
      box(c, -29, -12, 58, 4.6, '#c47848', 0.6)
      for (const x of [-18, 18]) wheel(c, x, 5, '#8c6c70')
      for (let j = 0; j < 4; j++) for (let k = 0; k < 6 - j; k++) poly(c, [-27 + k * 9 + j * 4, -12 - j * 4.4, -19 + k * 9 + j * 4, -15.4 - j * 4.4, -15 + k * 9 + j * 4, -14 - j * 4.4, -19 + k * 9 + j * 4, -11.4 - j * 4.4], (j + k) % 2 ? '#84b8a4' : '#649c90', 0.35)
      for (const x of [-10, 10]) rod(c, [x, -12, x * 0.8, -31], 0.8, '#fff0d0', false)
    },
    // cenote well: a pale rock lip, a wooden stair going down, blue light and hanging roots
    (c) => {
      poly(c, [-50, 0, -48, -26, -38, -46, -18, -58, 6, -61, 28, -56, 43, -40, 49, -20, 50, 0], '#f0dcb4')
      poly(c, [-36, 0, -36, -20, -26, -38, -8, -47, 10, -47, 28, -37, 36, -20, 37, 0], '#34586c', 0.5)
      poly(c, [-6, -47, 8, -47, 20, -10, -16, -10], 'rgba(255,248,206,0.3)', 0)
      flat(c, -36, -12, 73, 12, '#2498ac')
      poly(c, [-22, -12, 22, -12, 28, 0, -28, 0], '#54ccc8', 0)
      poly(c, [-10, -12, 10, -12, 14, 0, -14, 0], '#b8f8e4', 0)
      for (const [x, n] of [[-26, 14], [-20, 21], [-14, 17], [14, 19], [21, 25], [27, 15]] as const) {
        const y = -46 + Math.abs(x) * 0.34
        rod(c, [x, y, x + 1.4, y + n * 0.5, x - 0.6, y + n], 1.2, '#d49c74', false)
        rod(c, [x + 1, y + n * 0.3, x + 3, y + n * 0.8], 0.6, '#d49c74', false)
      }
      for (let k = 0; k < 6; k++) box(c, 24 + k * 3.4, -4 - k * 4.4, 9, 1.8, '#d89860', 0.3)
      rod(c, [25, -12, 44, -37], 1.2, '#b8784c', false)
      crown(c, [[-44, -34, 5.4], [-30, -53, 6.4], [-12, -61, 5.6], [18, -60, 6], [38, -48, 6]], '#74b46c')
    },
    // rain-god wall: stacked stone masks with curling noses on a mosaic of lattice
    (c) => {
      box(c, -48, -70, 96, 70, '#ecd4a4', 0.7)
      box(c, -51, -74, 102, 5, '#fcecc4', 0.4)
      box(c, -51, -20, 102, 4, '#fcecc4', 0.4)
      for (const x of [-38, 38]) for (let j = 0; j < 5; j++) poly(c, [x, -66 + j * 9, x + 5.6, -61.6 + j * 9, x, -57.2 + j * 9, x - 5.6, -61.6 + j * 9], j % 2 ? '#c8a478' : '#f8e4b4', 0.4)
      for (const y of [-58, -36]) {
        for (const s of [-1, 1]) {
          box(c, s * 14 - 7, y - 5, 14, 12, '#d4b07c', 0.4)
          orb(c, s * 14, y, 4.2, 4.2, '#fcecc4', 0.4)
          dot(c, s * 14, y, 1.8, '#6c4c4c')
          rod(c, [s * 25, y - 4, s * 28, y + 2, s * 25, y + 7], 2, '#fcecc4')
        }
        rod(c, [0, y - 6, 0, y + 5, 4, y + 9, 8, y + 6, 6, y + 3], 3, '#fcecc4')
        for (const x of [-8, -4, 4, 8]) poly(c, [x - 1.4, y + 9, x, y + 13, x + 1.4, y + 9], '#fffaec', 0.2)
      }
      for (let j = 0; j < 2; j++) for (let k = 0; k < 8; k++) box(c, -47 + k * 12, -15 + j * 7.4, 10.6, 6.4, k % 3 ? '#e4c894' : '#d0b080', 0.25)
    },
    // square: the city letters' neighbour, a horse carriage with folded hood under the laurels
    (c) => {
      rod(c, [28, -14, 50, -10], 1.6, '#8c4c3c')
      for (const [x, r] of [[-20, 13], [18, 10]] as const) {
        orb(c, x, -r, r, r, '#e8b44c', 0.5)
        dot(c, x, -r, r * 0.78, '#584a5c')
        for (let k = 0; k < 8; k++) rod(c, [x, -r, x + Math.cos(k * 0.785) * r * 0.86, -r + Math.sin(k * 0.785) * r * 0.86], 0.9, '#fcd878', false)
        dot(c, x, -r, 2, '#fcd878')
      }
      poly(c, [-34, -38, -31, -20, -8, -16, 10, -17, 14, -30, 6, -30, 0, -22, -14, -24, -18, -38], '#d83c44')
      poly(c, [-31, -36, -20, -36, -16, -26, -28, -24], '#fce8c4', 0.4)
      poly(c, [-36, -38, -40, -58, -28, -66, -10, -64, -7, -56, -20, -52, -22, -38], '#50465c')
      for (const [a, b] of [[-33, -61], [-22, -65], [-12, -63]] as const) rod(c, [-28, -38, a, b], 0.7, '#8c8094', false)
      rod(c, [10, -17, 24, -14, 30, -22], 2, '#8c4c3c')
      lanternAt(c, 15, -34)
    },
  ]),
}

/** small brass carriage lantern */
function lanternAt(c: Ctx, x: number, y: number) {
  rod(c, [x, y + 5, x, y + 12], 1, '#e8b44c', false)
  box(c, x - 2.4, y - 3, 4.8, 8, '#ffe6a0', 0.5)
  poly(c, [x - 3.4, y - 3, x, y - 7, x + 3.4, y - 3], '#e8b44c', 0.4)
}

// ---------------------------------------------------------------------------------------------------------------- Bogotá
/** frailejon: woolly trunk of old leaves, a silver rosette, yellow daisies on stalks */
const frailejon = (c: Ctx, x: number, h: number, k: number) => {
  poly(c, [x - 3.4 * k, 0, x - 4.4 * k, -h * 0.5, x - 3 * k, -h, x + 3 * k, -h, x + 4.4 * k, -h * 0.5, x + 3.4 * k, 0], '#a8805c', 0.5)
  for (let y = 3; y < h - 1; y += 3.4) for (const d of [-2.4, 0.2, 2.6]) rod(c, [x + d * k, -y - 1.8, x + d * k * 1.1, -y + 0.6], 1.2 * k, d < 0 ? '#d0a47c' : '#8c6850', false)
  for (const [a, n] of [[-1.7, 9], [1.7, 9], [-1.25, 11], [1.25, 11], [-0.8, 12], [0.8, 12], [-0.36, 12.4], [0.36, 12.4], [0, 12]] as const) {
    const px = x + Math.sin(a) * n * k
    const py = -h - Math.cos(a) * n * k
    const nx = Math.cos(a) * 1.9 * k
    const ny = Math.sin(a) * 1.9 * k
    poly(c, [x, -h, (x + px) / 2 - nx, (-h + py) / 2 - ny, px, py, (x + px) / 2 + nx, (-h + py) / 2 + ny], a < 0 ? '#c4dcb8' : '#98bca4', 0.4)
  }
  for (const [dx, dy] of [[-7, -15], [6.4, -16]] as const) {
    rod(c, [x, -h - 4 * k, x + dx * k, -h + dy * k], 0.7, '#7ca484', false)
    orb(c, x + dx * k, -h + dy * k, 2.3 * k, 2 * k, '#fccc44', 0.3)
    dot(c, x + dx * k, -h + dy * k, 0.9 * k, '#b06428')
  }
}
/** clay barrel-tile eave */
const tileEave = (c: Ctx, x: number, y: number, w: number) => {
  poly(c, [x + 4, y - 7, x + w - 4, y - 7, x + w, y, x, y], '#d06c48', 0.6)
  for (let k = 0; k < w / 5 - 1; k++) rod(c, [x + 5 + k * 5 + (k * 5 < w / 2 ? 0.8 : -0.8), y - 6, x + 3.6 + k * 5, y - 0.6], 1.6, k % 2 ? '#ec9468' : '#b85440', false)
}
export const bogota: CityScenes = {
  // wafer and hot chocolate cart: a copper pot, big round wafers, pots of caramel, a green umbrella beaded with rain
  s: (c) => {
    box(c, -26, -20, 52, 14, '#2c7c74')
    for (let k = 0; k < 5; k++) orb(c, -20 + k * 10, -13, 3, 3, k % 2 ? '#fccc44' : '#f07c50', 0.3)
    for (const x of [-16, 16]) wheel(c, x, 6, '#c44c3c')
    box(c, -29, -23, 58, 3.6, '#d8985c')
    rod(c, [0, -23, 0, -62], 1.8, '#c88c58')
    poly(c, [-40, -50, -30, -61, -14, -68, 0, -70, 14, -68, 30, -61, 40, -50, 27, -53, 13, -50, 0, -53, -13, -50, -27, -53], '#34947c')
    for (const [a, b] of [[-13, -27], [13, 27]] as const) poly(c, [0, -69, a, -50, b, -53], '#8cd0a8', 0)
    for (const x of [-40, -13, 13, 40]) dot(c, x, -47.4, 1, '#d0f0f0')
    orb(c, -17, -29, 6.4, 6, '#d87c44', 0.5)
    box(c, -21, -36, 8, 2.4, '#f0a868', 0.3)
    rod(c, [-17, -36, -15, -45], 1, '#a86c44')
    steam(c, -13, -38)
    for (let k = 0; k < 4; k++) orb(c, 8, -24.4 - k * 1.8, 6.4, 1.5, k % 2 ? '#f8dca4' : '#e8b878', 0.3)
    for (const [x, col] of [[19, '#b86430'], [25, '#e8405c']] as const) {
      box(c, x - 2.4, -29, 5, 6, col, 0.4)
      box(c, x - 2.8, -30.6, 5.8, 1.8, '#fff4dc', 0.2)
    }
  },
  // Candelaria lantern: a green iron bracket on a stone post
  l: (c) => {
    ironPost(c, '#2c5c54')
    rod(c, [-6, -27, -3, -30, 0, -28.4, 3, -30, 6, -27], 1, '#2c5c54', false)
    lanternHead(c, '#2c5c54')
  },
  t: [
    // window box: geraniums on a painted trestle
    (c) => {
      for (const x of [-12, 12]) rod(c, [x, 0, x * 0.8, -16], 1.6, '#3c74a8')
      box(c, -15, -23, 30, 8, '#4c8cc4', 0.5)
      flat(c, -15, -19, 30, 1.2, '#fccc44')
      flowers(c, -14, -25, 28, ['#f04858', '#ff8ca0', '#f04858', '#fff0dc'], '#4c9464')
    },
    (c) => {
      frailejon(c, -8, 23, 1.1)
      frailejon(c, 12, 11, 0.8)
    },
    // wax palm: a pale ringed trunk, the tallest palm there is
    (c) => {
      rod(c, [0, 0, 0.6, -58], 2.6, '#e4e4d4')
      for (let k = 1; k < 9; k++) flat(c, -1.2, -k * 6.4, 2.8, 0.7, '#a09c94')
      for (const [dx, dy] of [[-15, 5], [15, 5], [-17, -4], [17, -4], [-11, -12], [11, -12], [0, -15]] as const) {
        const m = [dx * 0.55, -61 + dy * 0.5 - 4] as const
        poly(c, [0.6, -59, m[0] - 1.4, m[1] - 2.4, dx, -60 + dy, m[0] + 1.4, m[1] + 2.4], dx < 1 ? '#64a878' : '#488c6c', 0.4)
      }
    },
    // eucalyptus: a peeling trunk and hanging blue-grey crown
    (c) => {
      rod(c, [0, 0, 1.4, -20, -1, -40], 3, '#d8c4ac')
      rod(c, [0.6, -10, 1.6, -22], 1.1, '#a88074', false)
      crown(c, [[-9, -36, 6.6], [9, -38, 6.8], [-5, -46, 7.4], [6, -49, 7.4], [0, -57, 6.4], [0, -38, 6]], '#7cb0a0')
    },
  ],
  z: [
    // Candelaria front: a carved box balcony over a studded door
    (c) => {
      box(c, -46, -66, 92, 66, '#fcc048', 0.7)
      box(c, -46, -12, 92, 12, '#3c7ca8', 0.4)
      tileEave(c, -52, -65, 104)
      box(c, -37, -54, 46, 27, '#2c8c74', 0.6)
      for (let k = 0; k < 4; k++) {
        box(c, -34.6 + k * 10.8, -51, 8.6, 12, k === 1 ? '#fff0b4' : '#94ccd4', 0.4)
        flat(c, -30.6 + k * 10.8, -51, 0.8, 12, '#2c8c74')
        poly(c, [-30.4 + k * 10.8, -36, -27.2 + k * 10.8, -32.4, -30.4 + k * 10.8, -29, -33.6 + k * 10.8, -32.4], '#7cd0a4', 0.3)
      }
      for (const x of [-34, -14, 6]) poly(c, [x - 2, -27, x + 2, -27, x, -21], '#24705c', 0.4)
      box(c, 17, -37, 22, 37, '#fff4dc', 0.4)
      box(c, 20, -34, 16, 34, '#c4483c', 0.4)
      flat(c, 27.6, -34, 0.9, 34, '#7c2830')
      for (let j = 0; j < 4; j++) for (const x of [23.6, 32]) dot(c, x, -29 + j * 7.4, 1, '#fcd878')
      box(c, -32, -20, 14, 13, '#fff4dc', 0.4)
      for (const x of [-29, -25, -21]) rod(c, [x, -19, x, -8], 0.8, '#3c5c74', false)
    },
    // museum case: a dark velvet vitrine, the raft and three ornaments under small lights
    (c) => {
      box(c, -44, -72, 88, 72, '#3c4c5c', 0.8)
      box(c, -39, -66, 78, 48, '#20283c', 0.4)
      for (const x of [-24, 0, 24]) poly(c, [x - 2, -66, x + 2, -66, x + 12, -30, x - 12, -30], 'rgba(255,232,160,0.16)', 0)
      const G = '#fcc83c'
      // raft
      box(c, -17, -25, 34, 3.4, G, 0.4)
      for (const x of [-13, -8, 8, 13]) {
        poly(c, [x - 1.5, -25, x, -31, x + 1.5, -25], '#ecac30', 0.3)
        dot(c, x, -32, 1.4, '#ffe48c')
      }
      poly(c, [-3.4, -25, -2, -36, 2, -36, 3.4, -25], G, 0.4)
      for (const a of [-1, -0.5, 0, 0.5, 1]) rod(c, [0, -37, Math.sin(a) * 9, -37 - Math.cos(a) * 9], 1.2, '#ffe07c', false)
      orb(c, 0, -38, 2.8, 2.6, '#ffe07c', 0.3)
      // breastplate, nose ring, bird
      poly(c, [-34, -56, -22, -56, -24, -46, -28, -43, -32, -46], G, 0.4)
      dot(c, -30, -52, 1.1, '#a86420')
      dot(c, -26, -52, 1.1, '#a86420')
      poly(c, [28, -57, 34, -51, 30, -51, 29, -45, 27, -45, 26, -51, 22, -51], G, 0.4)
      box(c, -47, -18, 94, 6, '#74889c', 0.4)
      for (const x of [-26, 0, 26]) box(c, x - 6, -11, 12, 5, '#f4e4c0', 0.3)
      poly(c, [-38, -65, -28, -65, -39, -44], 'rgba(220,240,250,0.18)', 0)
    },
    // emerald dealer: loupe lamp, a velvet tray of green stones and raw crystal in white calcite
    (c) => {
      box(c, -36, -22, 72, 22, '#7c4c40', 0.6)
      for (const x of [-24, 0, 24]) box(c, x - 9, -17, 18, 12, '#985c48', 0.4)
      box(c, -39, -26, 78, 4.4, '#c8885c', 0.5)
      box(c, -24, -31, 34, 5, '#2c3850', 0.4)
      const gem = (x: number, y: number, k: number) => {
        poly(c, [x - 3 * k, y - 1.4 * k, x - 1.6 * k, y - 3.4 * k, x + 1.6 * k, y - 3.4 * k, x + 3 * k, y - 1.4 * k, x, y + 2.4 * k], '#2cb478', 0.4)
        poly(c, [x - 1.6 * k, y - 3.2 * k, x + 1.6 * k, y - 3.2 * k, x, y - 0.6 * k], '#a8f8cc', 0)
      }
      for (let k = 0; k < 5; k++) gem(-19 + k * 6.2, -32, 0.9)
      poly(c, [14, -26, 13, -37, 19, -45, 28, -42, 33, -33, 32, -26], '#f4ecdc', 0.6)
      for (const [x, y, h] of [[18, -34, 13], [23, -33, 18], [28, -32, 11]] as const) {
        poly(c, [x - 2.4, y + 3, x - 2.4, y - h + 3, x, y - h, x + 2.4, y - h + 3, x + 2.4, y + 3], '#34bc80', 0.5)
        flat(c, x - 1.8, y - h + 3.4, 1, h - 2, '#b4fcd4')
      }
      rod(c, [-32, -26, -32, -48, -22, -55, -14, -50], 1.6, '#e8b44c')
      poly(c, [-19, -46, -14, -53, -7, -45], '#2c8c74', 0.5)
      poly(c, [-18, -45, -8, -44, -2, -33, -24, -33], 'rgba(255,240,180,0.24)', 0)
    },
    // hill station: the great cable wheel in its iron frame, a bell and a bench
    (c) => {
      for (const s of [-1, 1]) rod(c, [s * 5, -56, s * 32, 0], 3, '#3c7c78')
      rod(c, [-19, -28, 19, -28], 2, '#3c7c78')
      orb(c, 0, -52, 21, 21, '#e4604c', 0.7)
      dot(c, 0, -52, 17, '#54646c')
      for (let k = 0; k < 8; k++) rod(c, [0, -52, Math.cos(k * 0.785) * 18, -52 + Math.sin(k * 0.785) * 18], 1.8, '#f0846c', false)
      orb(c, 0, -52, 4.4, 4.4, '#fccc44', 0.4)
      rod(c, [-54, -75, 0, -73.4, 54, -70], 1.2, '#5c5c6c', false)
      box(c, -14, -8, 28, 3, '#d8985c', 0.4)
      for (const x of [-11, 11]) rod(c, [x, -5, x, 0], 1.6, '#3c7c78')
      rod(c, [42, 0, 42, -30, 36, -30], 1.6, '#3c7c78')
      poly(c, [33.6, -22, 34.6, -28, 37.4, -28, 38.4, -22], '#f0b444', 0.4)
    },
    // high moor: a plank bridge between frailejones, a black tarn and low cloud
    (c) => {
      orb(c, 0, -3, 46, 4, '#4c7884', 0.3)
      for (let k = 0; k < 4; k++) flat(c, -30 + k * 17, -4 + (k % 2) * 1.6, 11, 0.7, '#b4dcdc')
      frailejon(c, -38, 26, 1.15)
      frailejon(c, 37, 34, 1.2)
      frailejon(c, 20, 13, 0.75)
      rod(c, [-26, -6, -12, -11, 4, -11, 17, -6], 2.4, '#a8805c')
      for (let k = 0; k < 9; k++) rod(c, [-24 + k * 5, -8 - 4 * Math.sin((k / 8) * Math.PI), -23 + k * 5, -5 - 4 * Math.sin((k / 8) * Math.PI)], 2.2, '#d0a878', false)
      for (const [x, y, w] of [[-14, -24, 26], [16, -19, 22], [-2, -31, 18]] as const) for (const q of [1, 0.74, 0.48]) {
        c.beginPath()
        c.ellipse(x, y, w * q, 5 * q, 0, 0, Math.PI * 2)
        c.fillStyle = 'rgba(238,248,246,0.2)'
        c.fill()
      }
    },
    // painted wall: a hummingbird mural, spray cans and a leaning bicycle wheel
    (c) => {
      box(c, -48, -62, 96, 62, '#7c9ca8', 0.7)
      box(c, -50, -65, 100, 4, '#c0d0d0', 0.3)
      poly(c, [-48, -24, -20, -36, 6, -22, 30, -38, 48, -30, 48, 0, -48, 0], '#34648c', 0)
      for (const [x, y, r, col] of [[-34, -47, 8, '#fccc44'], [34, -50, 6, '#f46c84'], [38, -18, 9, '#f08c44']] as const) for (const q of [1, 0.66, 0.34]) dot(c, x, y, r * q, q === 0.66 ? '#fff0d0' : col)
      poly(c, [-22, -30, -6, -39, 8, -38, 12, -31, 2, -22, -12, -20], '#2cb494', 0.4)
      poly(c, [-4, -36, -14, -58, 8, -50, 9, -37], '#f4508c', 0.4)
      poly(c, [-1, -37, -4, -52, 7, -47, 7, -38], '#ffa0b8', 0)
      poly(c, [-20, -28, -40, -16, -30, -14, -12, -21], '#7c5cc4', 0.4)
      orb(c, 13, -36, 5.6, 5, '#2cb494', 0.4)
      rod(c, [18, -36, 36, -40], 1.1, '#283048', false)
      dot(c, 14.6, -37, 1.4, '#283048')
      dot(c, 14.2, -37.4, 0.5, '#ffffff')
      for (const [x, col] of [[-39, '#f4508c'], [-33, '#fccc44'], [-26, '#2cb494']] as const) {
        box(c, x - 2, -8, 4, 8, col, 0.3)
        box(c, x - 1.2, -10, 2.4, 2, '#f0f0ec', 0.2)
      }
    },
    // square: capitol columns with pigeons on the steps
    (c) => {
      box(c, -48, -66, 96, 9, '#f4dcb0', 0.6)
      box(c, -51, -70, 102, 4.4, '#fff0cc', 0.4)
      flat(c, -42, -57, 84, 47, '#8c7c84')
      for (const x of [-38, -19, 0, 19, 38]) pillar(c, x, -10, 47, 7.4, '#f4dcb0')
      for (let j = 0; j < 3; j++) box(c, -46 - j * 3, -10 + j * 3.4, 92 + j * 6, 3.4, j % 2 ? '#e0c49c' : '#f0d8b0', 0.3)
      for (const [x, y] of [[-30, -10], [-9, -10], [28, -10], [-24, -70], [8, -70]] as const) {
        orb(c, x, y - 2.6, 3, 2.2, '#8c98ac', 0.3)
        dot(c, x + 2.6, y - 5, 1.4, '#5c8c94')
        rod(c, [x - 2, y - 2.8, x - 5, y - 2], 1.2, '#64708c', false)
      }
    },
  ],
}

// ---------------------------------------------------------------------------------------------------------------- Albuquerque
/** hanging bunch of dried chiles, top at y */
const chiles = (c: Ctx, x: number, y: number, n: number) => {
  rod(c, [x, y - 3, x, y], 0.7, '#e8c890', false)
  for (let k = 0; k < n; k++) for (const s of [-1, 1]) poly(c, [x + s * 0.4, y + k * 2.6, x + s * 3.4, y + k * 2.6 + 1.6, x + s * 3, y + k * 2.6 + 5, x + s * 0.8, y + k * 2.6 + 3], (k + (s > 0 ? 1 : 0)) % 2 ? '#c83038' : '#f0503c', 0.25)
}
const ADOBE = '#e0a070'
/** soft-shouldered adobe block with a line of roof beams */
const adobe = (c: Ctx, x: number, y: number, w: number, h: number, beams = true) => {
  poly(c, [x, y, x + 0.6, y - h + 4, x + 4, y - h, x + w * 0.4, y - h - 1, x + w - 4, y - h, x + w - 0.6, y - h + 4, x + w, y], ADOBE)
  poly(c, [x + w * 0.76, y, x + w * 0.8, y - h + 1, x + w - 4, y - h + 0.6, x + w - 0.8, y - h + 4, x + w, y], '#bc7860', 0)
  flat(c, x + 4, y - h + 0.6, w * 0.7, 1.2, '#fcd4a4')
  if (beams) for (let k = 0; k < Math.floor(w / 9); k++) {
    rod(c, [x + 6 + k * 9, y - h + 8, x + 4.4 + k * 9, y - h + 9.4], 2.4, '#94604c')
  }
}
const cottonwood = (c: Ctx) => {
  rod(c, [0, 0, -1, -16, -8, -30], 3.6, '#a88474')
  rod(c, [-0.6, -14, 8, -31], 2.6, '#a88474')
  crown(c, [[-13, -34, 7.6], [13, -35, 7.4], [-7, -43, 8.6], [7, -44, 8.8], [0, -52, 7.6], [0, -36, 7.4]], '#f0b43c')
}
export const albuquerque: CityScenes = {
  // chile stand: a drum roaster over its flame, baskets of green and red, ristras along the beam
  s: (c) => {
    for (const x of [-34, 34]) rod(c, [x, 0, x, -60], 2.8, '#a86c4c')
    rod(c, [-40, -59, 40, -59], 3, '#c88c60')
    for (let k = 0; k < 15; k++) rod(c, [-38 + k * 5.4, -64, -37 + k * 5.4, -59], 1.6, k % 2 ? '#c88c60' : '#e0ac78', false)
    for (const [x, n] of [[-26, 5], [-15, 6], [16, 6], [27, 5]] as const) chiles(c, x, -56, n)
    box(c, -32, -20, 37, 20, '#34a49c', 0.6)
    for (let k = 0; k < 4; k++) poly(c, [-28 + k * 9, -15, -24 + k * 9, -9, -28 + k * 9, -4, -31.4 + k * 9, -9], k % 2 ? '#fce0a0' : '#f07850', 0.2)
    for (const [x, col] of [[-22, '#74b44c'], [-6, '#e8443c']] as const) {
      poly(c, [x - 8, -27, x + 8, -27, x + 6, -20, x - 6, -20], '#d8a464', 0.4)
      for (let k = 0; k < 6; k++) orb(c, x - 5.6 + k * 2.3, -28 - (k % 2) * 1.4, 1.8, 1.4, col, 0.25)
    }
    for (const x of [13, 29]) rod(c, [x, 0, x + (x < 20 ? 2 : -2), -20], 1.4, '#5c5464')
    orb(c, 21, -23, 11, 8.4, '#7c7484', 0.6)
    for (const d of [-7, -3.5, 0, 3.5, 7]) rod(c, [21 + d, -30.4 + Math.abs(d) * 0.4, 21 + d, -15.6 - Math.abs(d) * 0.4], 0.7, '#c4bcc4', false)
    for (const d of [-4, 1, 5]) dot(c, 21 + d, -21 + (d % 2), 1.7, '#8cc858')
    poly(c, [15, -8, 17, -14, 20, -10, 22, -15, 25, -10, 27, -13, 28, -8], '#ffac3c', 0.2)
    box(c, 13, -8, 17, 3, '#5c5464', 0.3)
  },
  // punched-tin lantern on a peeled cedar post
  l: (c) => {
    rod(c, [0, 0, 0, -30], 3, '#b87c58')
    for (const y of [-8, -19]) flat(c, -1.4, y, 2.6, 1, '#7c4c40')
    box(c, -4, -40, 8, 9, '#ffd070', 0.5)
    for (const y of [-38, -35, -32.6]) for (const x of [-2.4, 0, 2.4]) dot(c, x, y, 0.7, '#fff6cc')
    poly(c, [-5.4, -40, 0, -45.6, 5.4, -40], '#6c9ca0', 0.5)
    rod(c, [0, -45.6, 0, -48], 0.9, '#6c9ca0', false)
  },
  t: [
    cottonwood,
    // cane cholla in magenta flower
    (c) => {
      rod(c, [0, 0, 0, -20, -8, -30], 3.6, '#84a870')
      rod(c, [0, -14, 9, -23, 9, -34], 3.2, '#84a870')
      rod(c, [0, -20, 2, -36], 3.2, '#84a870')
      for (const [x, y] of [[0, -6], [0, -13], [-4, -25], [5, -19], [9, -28], [1, -28]] as const) for (const s of [-1, 1]) rod(c, [x, y, x + s * 3.4, y - 1.4], 0.5, '#f0ecc0', false)
      for (const [x, y] of [[-8.6, -32], [9, -36], [2, -38]] as const) {
        poly(c, [x - 4, y - 2.4, x - 1.6, y - 2, x, y - 5, x + 1.6, y - 2, x + 4, y - 2.4, x + 2, y + 2, x - 2, y + 2], '#f04c98', 0.35)
        dot(c, x, y - 0.4, 1, '#fce07c')
      }
    },
    // rabbitbrush: golden mounds by a bleached post
    (c) => {
      rod(c, [11, 0, 12, -25], 2.6, '#c0a494')
      for (const [x, k] of [[-10, 1.1], [3, 0.8]] as const) {
        for (let i = 0; i < 9; i++) rod(c, [x, 0, x - 11 * k + i * 2.75 * k, -10 * k - (i % 2) * 2], 0.7, '#8ca47c', false)
        crown(c, [[x - 6 * k, -11 * k, 4.6 * k], [x + 6 * k, -11 * k, 4.6 * k], [x, -14 * k, 5.4 * k]], '#f8c83c')
      }
    },
    // piñon pine: a round dark crown with cones
    (c) => {
      rod(c, [0, 0, 1, -14, -1, -24], 3.4, '#946c60')
      crown(c, [[-10, -24, 7], [10, -25, 7], [-5, -33, 7.6], [6, -34, 7.6], [0, -42, 6.6], [0, -26, 7]], '#649478')
      for (const [x, y] of [[-9, -22], [7, -29], [-2, -36], [12, -23]] as const) orb(c, x, y, 1.6, 1.9, '#b87c54', 0.3)
    },
  ],
  z: [
    // trading post: woven blankets on a rail, painted pots, a string of turquoise
    (c) => {
      for (const x of [-46, 46]) rod(c, [x, 0, x, -62], 2.8, '#a86c4c')
      rod(c, [-49, -60, 49, -60], 2.4, '#c88c60')
      const rug = (x: number, w: number, a: string, b: string, d: string) => {
        box(c, x, -59, w, 38, a, 0.5)
        for (const y of [-56, -25]) flat(c, x, y, w, 2, d)
        for (const [q, col] of [[1, b], [0.62, d], [0.28, a]] as const) {
          const m = x + w / 2
          poly(c, [m, -40 - 12 * q, m + w * 0.18, -40 - 6 * q, m + w * 0.42 * q, -40, m + w * 0.18, -40 + 6 * q, m, -40 + 12 * q, m - w * 0.18, -40 + 6 * q, m - w * 0.42 * q, -40, m - w * 0.18, -40 - 6 * q], col, 0)
        }
        for (let k = 0; k < w / 2.6; k++) flat(c, x + 1 + k * 2.6, -21, 0.7, 3, '#fff0d0')
      }
      rug(-42, 26, '#cc3c40', '#fff0d0', '#3c3448')
      rug(-13, 26, '#f4dcb0', '#38a49c', '#a83c3c')
      rug(16, 26, '#38808c', '#fcc860', '#fff0d0')
      for (const [x, k] of [[-32, 1], [30, 1.1], [13, 0.7]] as const) {
        orb(c, x, -8 * k, 9 * k, 8 * k, '#f4dcc0', 0.5)
        box(c, x - 4 * k, -17.6 * k, 8 * k, 3 * k, '#c86444', 0.3)
        for (let i = 0; i < 5; i++) poly(c, [x - 7 * k + i * 3.5 * k, -6.4 * k, x - 5.2 * k + i * 3.5 * k, -10.6 * k, x - 3.6 * k + i * 3.5 * k, -6.4 * k], i % 2 ? '#c86444' : '#4c3c4c', 0)
      }
    },
    // Old Town plaza: the twin-towered adobe church under a turquoise cross
    (c) => {
      adobe(c, -30, 0, 60, 52, false)
      for (const s of [-1, 1]) {
        adobe(c, s * 36 - 11, 0, 22, 58, false)
        box(c, s * 36 - 6.4, -70, 12.8, 13, '#fff0d8', 0.5)
        arch(c, s * 36, -59, 3.4, 7, '#6c5468', 0.3)
        poly(c, [s * 36 - 8, -70, s * 36, -82, s * 36 + 8, -70], '#fffaea', 0.5)
      }
      poly(c, [-14, -52, 0, -63, 14, -52], ADOBE, 0.5)
      rod(c, [0, -62, 0, -73], 1.4, '#38b0ac')
      rod(c, [-3.6, -69, 3.6, -69], 1.4, '#38b0ac')
      orb(c, 0, -43, 5, 5, '#fff0d8', 0.4)
      orb(c, 0, -43, 3.4, 3.4, '#5cc4c4', 0)
      box(c, -10, -28, 20, 28, '#fff0d8', 0.4)
      box(c, -7.6, -25.6, 15.2, 25.6, '#38b0ac', 0.4)
      flat(c, -0.5, -25.6, 1, 25.6, '#1c6c70')
      // paper-bag candles along the wall
      for (const x of [-46, -36, -24, -16, 16, 24, 36, 46]) {
        box(c, x - 2.2, -6, 4.4, 6, '#fccc7c', 0.3)
        dot(c, x, -2.6, 1.2, '#fff8cc')
      }
    },
    // petroglyph boulders: dark varnished basalt with pale spiral, bird, hand and star
    (c) => {
      poly(c, [-52, 0, -48, -24, -34, -36, -16, -32, -6, -18, -2, 0], '#6c5868')
      poly(c, [-48, -23, -34, -35, -17, -31, -28, -27, -42, -18], '#907484', 0)
      poly(c, [-12, 0, -9, -36, 6, -58, 30, -55, 45, -34, 50, 0], '#7c6470')
      poly(c, [-8, -36, 6, -57, 29, -54, 12, -47, 0, -30], '#a48890', 0)
      const P = '#fce0bc'
      const sp: number[] = []
      for (let k = 0; k < 28; k++) sp.push(10 + Math.cos(k * 0.5) * k * 0.32, -32 + Math.sin(k * 0.5) * k * 0.32)
      rod(c, sp, 1.4, P, false)
      rod(c, [29, -40, 33, -33, 29, -24, 25, -33, 29, -40], 1.3, P, false)
      for (const s of [-1, 1]) rod(c, [29, -33, 29 + s * 9, -37], 1.2, P, false)
      dot(c, 8, -12, 3, P)
      for (const d of [-3, -1, 1, 3]) rod(c, [8 + d * 0.8, -13, 8 + d * 1.5, -19 + Math.abs(d) * 0.4], 1.2, P, false)
      for (let k = 0; k < 4; k++) rod(c, [-30 - Math.cos(k * 0.785) * 5.4, -19 - Math.sin(k * 0.785) * 5.4, -30 + Math.cos(k * 0.785) * 5.4, -19 + Math.sin(k * 0.785) * 5.4], 1.1, P, false)
      for (const x of [-20, 47]) for (let i = 0; i < 6; i++) rod(c, [x, 0, x - 6 + i * 2.4, -9 - (i % 2) * 2], 0.8, '#c8b46c', false)
    },
    // tram station portal: carved corbels, a turquoise door, a bench and ristras
    (c) => {
      adobe(c, -50, 0, 100, 68)
      flat(c, -42, -48, 84, 48, '#94604c')
      box(c, -13, -40, 26, 40, '#38b0ac', 0.6)
      for (const x of [-9.6, 1.6]) for (const y of [-36, -19]) box(c, x, y, 8, 14, '#2c948c', 0.3)
      dot(c, 9.6, -20, 1.2, '#fcd878')
      for (const x of [-42, -20, 20, 42]) {
        rod(c, [x, 0, x, -46], 3.6, '#c88c60')
        poly(c, [x - 8, -47, x + 8, -47, x + 5, -43.4, x + 2, -42, x - 2, -42, x - 5, -43.4], '#c88c60', 0.4)
      }
      box(c, -46, -51, 92, 4, '#d89c6c', 0.5)
      chiles(c, -31, -42, 7)
      chiles(c, 31, -42, 7)
      box(c, 23, -9, 16, 2.6, '#38b0ac', 0.3)
      for (const x of [25, 37]) rod(c, [x, -6, x, 0], 1.4, '#2c948c', false)
    },
    // highway motel sign: a neon arrow over a row of bulbs, a tyre planter
    (c) => {
      for (const x of [-14, 14]) rod(c, [x, 0, x, -76], 2.4, '#7c8c98')
      box(c, -31, -46, 62, 19, '#2c948c', 0.6)
      for (const y of [-44, -29.6]) flat(c, -28, y, 56, 0.9, '#a8f4e4')
      rod(c, [-22, -32, -16, -41, -10, -34, -4, -41, 2, -34, 8, -41, 14, -34, 20, -41], 1.6, '#fff0b8', false)
      poly(c, [-42, -72, 22, -72, 22, -79, 46, -63, 22, -47, 22, -54, -42, -54], '#dc4444')
      poly(c, [-39, -69.6, 24.4, -69.6, 24.4, -74.6, 42, -63, 24.4, -51.4, 24.4, -56.4, -39, -56.4], '#f86c54', 0)
      for (let k = 0; k < 8; k++) {
        dot(c, -34 + k * 8.4, -63, 2.1, '#ffd070')
        dot(c, -34.4 + k * 8.4, -63.4, 1, '#fffbe0')
      }
      orb(c, -36, -5, 11, 5, '#584e60', 0.5)
      for (const [dx, h] of [[-5, 13], [0, 17], [5, 12]] as const) poly(c, [-36 + dx * 0.4, -6, -36 + dx - 2, -h * 0.7, -36 + dx, -h - 3, -36 + dx + 2, -h * 0.7], '#7cb08c', 0.35)
    },
    // river bank: a wooden canoe, reeds and a heron-grey driftwood log under gold leaves
    (c) => {
      for (let k = 0; k < 4; k++) flat(c, -50 + k * 26 + (k % 2) * 4, -3 + (k % 2) * 1.4, 18, 0.9, '#a4dce0')
      for (const [x, h] of [[-46, 34], [-42, 42], [-37, 31], [44, 38], [48, 28]] as const) {
        rod(c, [x, 0, x + 1.4, -h], 1, '#94a868', false)
        orb(c, x + 1.4, -h - 3, 1.7, 4.6, '#a8684c', 0.3)
      }
      poly(c, [-36, -19, -26, -15, 20, -15, 34, -21, 30, -8, 20, -3, -22, -3, -32, -8], '#d86c44')
      poly(c, [-33, -14, -25, -11, 20, -11, 31.4, -15, 30, -10, -31, -9], '#fcdca4', 0)
      for (const x of [-14, 7]) box(c, x, -17.4, 8, 2.6, '#e0b07c', 0.3)
      rod(c, [-8, -14, 22, -42], 1.4, '#e0b07c')
      poly(c, [20, -43, 24, -39, 32, -49, 27, -53], '#38b0ac', 0.4)
      for (const [x, y] of [[-20, -1], [-6, -2], [12, -1], [27, -1.6]] as const) poly(c, [x - 2, y, x, y - 2, x + 2, y, x, y + 1.4], '#fcc83c', 0.2)
    },
    // outdoor oven: a clay beehive with fire inside, loaves on a paddle
    (c) => {
      for (const [x, y] of [[-38, 0], [-31, 0], [-34.6, -5]] as const) orb(c, x, y - 3, 3.4, 3, '#b87c58', 0.4)
      box(c, -28, -8, 58, 8, '#bc7c60', 0.5)
      c.beginPath()
      c.moveTo(-25, -8)
      c.bezierCurveTo(-26, -34, -14, -48, 1, -48)
      c.bezierCurveTo(16, -48, 28, -34, 27, -8)
      c.closePath()
      c.strokeStyle = deep(ADOBE)
      c.lineWidth = 1.4
      c.stroke()
      c.fillStyle = ADOBE
      c.fill()
      poly(c, [14, -43, 24, -32, 27, -8, 15, -8, 18, -26], '#bc7860', 0)
      poly(c, [-20, -24, -12, -40, 0, -45, -8, -36, -15, -20], '#fccc9c', 0)
      arch(c, 0, -8, 9.4, 17, '#4c2c38', 0.5)
      poly(c, [-6.6, -8, -5, -15, -1.6, -11, 0.6, -19, 3, -11, 6, -14, 7, -8], '#ff9434', 0)
      poly(c, [-3.4, -8, -1, -12, 1, -14, 3.6, -8], '#ffe07c', 0)
      rod(c, [31, -1, 47, -45], 1.5, '#d8a878')
      poly(c, [44, -43, 51, -41, 48, -56, 43, -57], '#e0b484', 0.4)
      for (const x of [30, 40]) orb(c, x, -3.6, 5, 3.8, '#e4a050', 0.4)
      for (const x of [28, 38]) rod(c, [x, -5.6, x + 3.6, -4], 0.7, '#fce4a8', false)
    },
  ],
}
