/**
 * Street scenery of Paro, Shiraz, Mumbai and Nara, registered in `streetScenes.ts` `SCENES` and painted with its brushes (same units and rules).
 * Imported only from there: the brushes are called when a picture is drawn, never while the modules load.
 */
import { arch, awning, box, crown, deep, dot, flat, flowers, ironPost, lanternHead, orb, pillar, poly, rod, steam } from './streetScenes'
import type { CityScenes } from './streetScenes'

type Ctx = CanvasRenderingContext2D

/** a city's drawings in the order of its road parts (the square road last); a drawing may serve two parts */
const inOrder = <T,>(order: readonly number[], items: readonly T[]) => order.map((k) => items[k])

/** broad-leaf or needle layers stacked on a trunk */
const conifer = (c: Ctx, x: number, h: number, w: number, col: string) => {
  rod(c, [x, 0, x, -h * 0.4], 3, '#8c6450')
  for (let k = 0; k < 4; k++) {
    const y = -h * (0.18 + k * 0.2)
    const q = w * (1 - k * 0.22)
    poly(c, [x - q, y, x - q * 0.5, y - h * 0.13, x, y - h * 0.24, x + q * 0.5, y - h * 0.13, x + q, y, x + q * 0.4, y + 2, x, y - 0.6, x - q * 0.4, y + 2], col, 0.45)
    poly(c, [x - q * 0.9, y - 0.6, x - q * 0.46, y - h * 0.13, x, y - h * 0.23, x - q * 0.26, y - h * 0.08], '#a8cc9c', 0)
  }
}

// ----------------------------------------------------------------------------------------------------------------- Paro
const SILK = ['#3c7cc8', '#fff8e8', '#e8483c', '#4ca464', '#fcc83c']
/** a whitewashed Bhutanese wall: tapering, rust band with gilt discs */
const dzongWall = (c: Ctx, x: number, w: number, h: number) => {
  poly(c, [x - w / 2 - 3, 0, x - w / 2, -h, x + w / 2, -h, x + w / 2 + 3, 0], '#fff4dc')
  flat(c, x - w / 2, -h, w, 6, '#b04838')
  for (let k = 0; k < w / 9; k++) dot(c, x - w / 2 + 4.6 + k * 9, -h + 3, 1.7, '#fcd06c')
}
/** gilded eave with an upturned lip, dentils below */
const eave = (c: Ctx, x: number, y: number, w: number, h = 9) => {
  for (let k = 0; k < w / 6; k++) box(c, x - w / 2 + 2 + k * 6, y - 0.4, 3.4, 3, k % 2 ? '#e07850' : '#4c9c94', 0.2)
  poly(c, [x - w / 2 - 6, y - 1.6, x - w / 2 + 6, y - h, x + w / 2 - 6, y - h, x + w / 2 + 6, y - 1.6, x + w / 2 + 2, y, x - w / 2 - 2, y], '#e0a848')
  poly(c, [x - w / 2 - 4, y - 2, x - w / 2 + 6.6, y - h + 0.6, x - w / 2 + 17, y - h + 0.6, x - w / 2 + 9, y - 2], '#fce098', 0)
}
/** trefoil-headed timber window */
const rabsey = (c: Ctx, x: number, y: number, w: number, h: number) => {
  box(c, x - w / 2 - 1.6, y - h - 2, w + 3.2, h + 4, '#a84c34', 0.5)
  flat(c, x - w / 2, y - h, w, h, '#4c3444')
  dot(c, x, y - h + 2, w * 0.24, '#fce0a0')
  for (const s of [-1, 1]) dot(c, x + s * w * 0.28, y - h + 3.4, w * 0.18, '#fce0a0')
  flat(c, x - w * 0.36, y - h + 4, w * 0.72, h - 4, '#6c4450')
}
const prayerLine = (c: Ctx, x0: number, y0: number, x1: number, y1: number, sag: number, n: number) => {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1)
  c.strokeStyle = '#a88c80'
  c.lineWidth = 0.7
  c.stroke()
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n
    const x = x0 + (x1 - x0) * u
    const y = y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)
    poly(c, [x - 2.2, y, x + 2.2, y + 0.3, x + 2.8, y + 5.6, x - 1.6, y + 5], SILK[k % 5], 0.2)
  }
}
export const paro: CityScenes = {
  // farm stall: red rice, chillies drying on the shingles, walnut bowls, a churn of butter tea
  s: (c) => {
    for (const x of [-34, 34]) box(c, x - 2, -52, 4, 52, '#a8583c', 0.5)
    poly(c, [-44, -50, -34, -62, 34, -62, 44, -50], '#8c7480')
    for (let k = 0; k < 8; k++) flat(c, -38 + k * 10, -56, 8, 1, '#c0a8a8')
    for (let k = 0; k < 22; k++) orb(c, -26 + (k % 11) * 5.2, -59.6 + Math.floor(k / 11) * 3, 2.4, 1.2, k % 3 ? '#e83c34' : '#fc7440', 0.15)
    box(c, -34, -20, 68, 20, '#c8643c', 0.6)
    for (let k = 0; k < 5; k++) orb(c, -26 + k * 13, -10, 4.4, 4.4, ['#4c9c94', '#fcd06c'][k % 2], 0.3)
    for (const [x, col] of [[-22, '#c8605c'], [-6, '#fff0d0'], [9, '#94bc64']] as const) {
      orb(c, x, -25, 6.4, 4, col, 0.3)
      poly(c, [x - 7, -24.6, x + 7, -24.6, x + 5, -20, x - 5, -20], '#d8a464', 0.4)
    }
    rod(c, [25, -20, 24, -40], 5.4, '#9c6048')
    for (const y of [-25, -36]) rod(c, [22, y, 28, y], 1.4, '#fcd06c', false)
    rod(c, [24, -40, 24, -47], 1.3, '#e8c08c')
  },
  // small gilt lantern under a carved bracket
  l: (c) => {
    box(c, -3, -28, 6, 28, '#b04838', 0.5)
    for (const y of [-6, -23]) flat(c, -3, y, 6, 2, '#fcd06c')
    box(c, -5, -40, 10, 10, '#ffe09c', 0.5)
    for (const x of [-4.4, 3.4]) flat(c, x, -40, 1, 10, '#a84c34')
    eave(c, 0, -40, 12, 6)
    dot(c, 0, -47.4, 1.5, '#fcd878')
  },
  t: [
    // rice sheaves hung on a frame
    (c) => {
      for (const x of [-14, 14]) rod(c, [x, 0, x, -32], 2.2, '#a46c4c')
      rod(c, [-17, -29, 17, -29], 2, '#c08c60')
      for (let k = 0; k < 6; k++) {
        const x = -12.4 + k * 5
        poly(c, [x - 1.4, -30, x + 1.4, -30, x + 3.4, -12 - (k % 2) * 2, x - 3.4, -12 - (k % 2) * 2], k % 2 ? '#e4b44c' : '#fcd878', 0.35)
        rod(c, [x - 1.8, -25, x + 1.8, -25], 1, '#a8683c', false)
      }
    },
    // blue pine
    (c) => conifer(c, 0, 66, 19, '#4c8878'),
    (c) => conifer(c, 0, 54, 16, '#5c9484'),
    // peach tree in fruit
    (c) => {
      rod(c, [0, 0, -1, -14, -8, -26], 3.4, '#94685c')
      rod(c, [-1, -14, 8, -28], 2.6, '#94685c')
      crown(c, [[-11, -30, 7], [10, -32, 7.4], [0, -30, 7], [-5, -40, 7.4], [6, -42, 6.6]], '#74a86c')
      for (const [x, y] of [[-12, -28], [-4, -34], [5, -29], [11, -35], [1, -43]] as const) orb(c, x, y, 2, 2, '#fc9c74', 0.25)
    },
    // the pass and the trail: darker, taller pines
    (c) => conifer(c, 0, 58, 14, '#4c7c84'),
    (c) => conifer(c, 0, 74, 20, '#3c7464'),
    // tall banner pole
    (c) => {
      rod(c, [0, 0, 0, -76], 1.8, '#b88860')
      poly(c, [0.8, -73, 9, -71, 8, -52, 10, -34, 8, -14, 0.8, -15], '#fffaf0', 0.45)
      for (let k = 0; k < 9; k++) flat(c, 2.6, -66 + k * 5.4, 4.6, 0.8, '#b8a8b4')
      SILK.forEach((k, i) => flat(c, 0.8, -73 + i * 1.6, 7.6, 1.4, k))
      poly(c, [-2.2, -76, 0, -82, 2.2, -76], '#fcd06c', 0.4)
    },
  ],
  z: [
    // farmhouse: timber bays above whitewash, chillies on the roof
    (c) => {
      dzongWall(c, 0, 66, 30)
      box(c, -33, -54, 66, 24, '#fff0d0', 0.6)
      flat(c, -33, -33, 66, 3, '#b04838')
      for (const x of [-23, -7.6, 7.6, 23]) rabsey(c, x, -35, 11, 14)
      box(c, -6, -18, 12, 18, '#a84c34', 0.5)
      for (const x of [-22, 22]) box(c, x - 3, -17, 6, 7, '#5c3c4c', 0.4)
      poly(c, [-44, -55, -31, -66, 31, -66, 44, -55], '#94808c')
      for (let k = 0; k < 18; k++) orb(c, -21 + (k % 9) * 5.2, -63 + Math.floor(k / 9) * 3.4, 2.4, 1.2, k % 2 ? '#e83c34' : '#fc6c3c', 0.1)
    },
    // bridge gate: whitewashed tower on the cantilever bridge, flags along the rail
    (c) => {
      for (let k = 0; k < 3; k++) box(c, 6 - k * 2, -10 - k * 4, 14 + k * 12, 3.6, k % 2 ? '#c88458' : '#a8644c', 0.4)
      box(c, 0, -23, 52, 4, '#c88458', 0.5)
      for (let k = 0; k < 7; k++) rod(c, [4 + k * 8, -23, 4 + k * 8, -34], 1.6, '#b04838', false)
      rod(c, [2, -34, 52, -34], 2, '#d89868')
      prayerLine(c, -8, -48, 53, -36, 1, 10)
      dzongWall(c, -24, 34, 50)
      arch(c, -24, -18, 8, 9, '#5c3c4c')
      flat(c, -32, -18, 16, 18, '#5c3c4c')
      rabsey(c, -24, -29, 11, 11)
      eave(c, -24, -51, 42, 11)
      poly(c, [-28, -62, -24, -68, -20, -62], '#fcd06c', 0.5)
    },
    // water-turned wheel house: a painted drum in a tiny open shrine, stream below
    (c) => {
      box(c, -30, -8, 60, 8, '#a49ca8', 0.6)
      flat(c, -16, -7, 32, 5, '#6cc0cc')
      for (let k = 0; k < 4; k++) flat(c, -14 + k * 7, -5.6 + (k % 2) * 1.6, 5, 0.8, '#e8fff8')
      for (const x of [-27, 27]) dzongWall(c, x, 12, 42)
      box(c, -14, -38, 28, 27, '#e8a43c', 0.6)
      for (const y of [-35, -16]) flat(c, -14, y, 28, 3, '#d8483c')
      for (let k = 0; k < 5; k++) poly(c, [-10.6 + k * 5.4, -30, -8.4 + k * 5.4, -30, -8.8 + k * 5.4, -20, -10.2 + k * 5.4, -20], '#8c3040', 0)
      rod(c, [0, -11, 0, -4], 2, '#a8644c')
      eave(c, 0, -43, 70, 11)
      poly(c, [-4, -54, 0, -62, 4, -54], '#fcd06c', 0.5)
    },
    // loom under an apple bough: a striped kira half woven
    (c) => {
      for (const x of [-26, 26]) rod(c, [x, 0, x, -56], 3, '#a8644c')
      for (const y of [-54, -12]) rod(c, [-30, y, 30, y], 3, '#d09468')
      for (let k = 0; k < 15; k++) rod(c, [-21 + k * 3, -52, -21 + k * 3, -34], 0.6, '#fff0d0', false)
      box(c, -23, -36, 46, 24, '#d8483c', 0.5)
      for (const [y, col] of [[-34, '#fcd06c'], [-29, '#3c948c'], [-24, '#fff0d0'], [-19, '#54489c'], [-15, '#fcd06c']] as const) flat(c, -23, y, 46, 2.2, col)
      for (let k = 0; k < 7; k++) poly(c, [-20 + k * 6.4, -26, -17 + k * 6.4, -29, -14 + k * 6.4, -26, -17 + k * 6.4, -23], k % 2 ? '#fcd06c' : '#f0f4d8', 0.1)
      rod(c, [-28, -37, 28, -37], 1.8, '#c08c60')
      for (const [x, col] of [[36, '#d8483c'], [45, '#fcc83c'], [40.6, '#3c948c']] as const) orb(c, x, x > 40 && x < 42 ? -11 : -4.6, 4.8, 4.4, col, 0.4)
      box(c, -48, -9, 15, 3, '#c08c60', 0.4)
      for (const x of [-45, -36]) rod(c, [x, -6, x, 0], 1.6, '#a8644c', false)
    },
    // incense hearth: a white jar-shaped oven breathing juniper, branches beside it
    (c) => {
      box(c, -22, -7, 44, 7, '#a49ca8', 0.6)
      c.beginPath()
      c.moveTo(-17, -7)
      c.bezierCurveTo(-24, -26, -13, -36, -7, -43)
      c.lineTo(7, -43)
      c.bezierCurveTo(13, -36, 24, -26, 17, -7)
      c.closePath()
      c.strokeStyle = deep('#fff4dc')
      c.lineWidth = 1.4
      c.stroke()
      c.fillStyle = '#fff4dc'
      c.fill()
      poly(c, [8, -41, 15, -31, 18, -20, 16, -8, 9, -8, 12, -22], '#d8c4c0', 0)
      box(c, -9, -47, 18, 4.4, '#b04838', 0.4)
      arch(c, 0, -10, 7, 11, '#54303c', 0.5)
      poly(c, [-4.4, -10, -2.4, -15, 0, -12, 2, -17, 4.6, -10], '#fca044', 0)
      for (const [x, y, q] of [[1, -51, 3], [3, -57, 4], [1, -64, 5], [-3, -72, 6]] as const) dot(c, x, y, q, 'rgba(244,244,248,0.55)')
      for (let k = 0; k < 6; k++) {
        rod(c, [32, -1 - k * 2, 50, -4 - k * 2.4], 1.4, '#8c6450', false)
        orb(c, 32 + (k % 2) * 4, -3 - k * 2, 4.4, 2, k % 2 ? '#5c9474' : '#80b08c', 0.2)
      }
      orb(c, -36, -5, 8, 5, '#d8a464', 0.4)
      for (const x of [-40, -35, -31]) orb(c, x, -10, 3.4, 2.4, '#5c9474', 0.2)
    },
    // waterfall trail: a white stupa under crossing prayer flags, seen from the path
    (c) => {
      for (const [w, h, y] of [[72, 7, 0], [58, 7, -7], [44, 7, -14]] as const) box(c, -w / 2, y - h, w, h, '#fff4dc', 0.6)
      c.beginPath()
      c.moveTo(-17, -21)
      c.bezierCurveTo(-24, -38, -13, -47, 0, -47)
      c.bezierCurveTo(13, -47, 24, -38, 17, -21)
      c.closePath()
      c.strokeStyle = deep('#fff4dc')
      c.lineWidth = 1.4
      c.stroke()
      c.fillStyle = '#fffaee'
      c.fill()
      poly(c, [8, -45, 18, -36, 17, -22, 9, -22, 13, -34], '#d8c8c8', 0)
      arch(c, 0, -23, 5.4, 11, '#c0503c', 0.5)
      dot(c, 0, -28, 2.4, '#fcd06c')
      box(c, -8, -53, 16, 6.4, '#fcd06c', 0.5)
      for (let k = 0; k < 6; k++) box(c, -5.6 + k * 0.8, -56 - k * 2.8, 11.2 - k * 1.6, 2.4, '#ecb04c', 0.25)
      orb(c, 0, -74.6, 2.6, 2.4, '#fce098', 0.4)
      for (const x of [-50, 50]) rod(c, [x, 0, x, -58], 1.8, '#b88860')
      prayerLine(c, -50, -56, -2, -70, 5, 8)
      prayerLine(c, 2, -70, 50, -56, 5, 8)
    },
    // square: archers' tea corner: scarves on a rail, a scoring slate with pebbles, a drum, a jug
    (c) => {
      for (const x of [-46, 8]) rod(c, [x, 0, x, -46], 2.2, '#a46c4c')
      rod(c, [-49, -44, 11, -44], 2, '#c08c60')
      for (let k = 0; k < 9; k++) poly(c, [-44 + k * 5.8, -44, -40 + k * 5.8, -44, -39 + k * 5.8 + (k % 2), -20 - (k % 3) * 3, -42 + k * 5.8, -18 - (k % 3) * 3, -44.6 + k * 5.8, -22], SILK[k % 5], 0.3)
      box(c, 16, -36, 22, 27, '#54505c', 0.6)
      for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) if ((j * 3 + k) % 4) rod(c, [19 + k * 4, -32 + j * 6, 19 + k * 4, -29 + j * 6], 0.8, '#fff0d0', false)
      for (const x of [19, 35]) rod(c, [x, -9, x, 0], 1.8, '#a46c4c')
      rod(c, [47, 0, 47, -26], 1.8, '#a46c4c')
      orb(c, 46, -28, 9, 9, '#3c948c', 0.5)
      orb(c, 46, -28, 6.6, 6.6, '#fff0d0', 0.2)
      rod(c, [40, -33, 34, -38], 1.2, '#c08c60')
      box(c, -34, -8, 34, 3, '#c08c60', 0.4)
      for (const x of [-31, -4]) rod(c, [x, -5, x, 0], 1.6, '#a46c4c', false)
      orb(c, -18, -12.4, 4, 4.4, '#d88c48', 0.4)
    },
  ],
}

// --------------------------------------------------------------------------------------------------------------- Shiraz
const BRICK = '#e0a88c'
/** a pierced brick arch panel with a turquoise edge */
const iwan = (c: Ctx, x: number, w: number, h: number, fill: string) => {
  box(c, x - w / 2, -h, w, h, BRICK, 0.6)
  flat(c, x - w / 2, -h, w, 3.4, '#2c9ca8')
  for (let k = 0; k < w / 5 - 1; k++) poly(c, [x - w / 2 + 1 + k * 5, -h + 3.2, x - w / 2 + 3.4 + k * 5, -h + 0.4, x - w / 2 + 5.8 + k * 5, -h + 3.2], k % 2 ? '#fff0cc' : '#f4b44c', 0)
  const q = w * 0.36
  c.beginPath()
  c.moveTo(x - q, 0)
  c.lineTo(x - q, -h * 0.52)
  c.quadraticCurveTo(x - q, -h * 0.72, x, -h * 0.84)
  c.quadraticCurveTo(x + q, -h * 0.72, x + q, -h * 0.52)
  c.lineTo(x + q, 0)
  c.closePath()
  c.strokeStyle = '#fff4d8'
  c.lineWidth = 2
  c.stroke()
  c.fillStyle = fill
  c.fill()
}
const roseBush = (c: Ctx, x: number, k: number, col: string) => {
  crown(c, [[x - 6 * k, -7 * k, 5 * k], [x + 6 * k, -7 * k, 5 * k], [x, -13 * k, 6 * k]], '#5c9c70')
  for (const [dx, dy] of [[-7, -8], [-1, -5], [6, -9], [-3, -14], [3, -17]] as const) {
    orb(c, x + dx * k, dy * k, 2.4 * k, 2.2 * k, col, 0.25)
    dot(c, x + dx * k + 0.2, dy * k, 0.9 * k, '#b83c64')
  }
}
export const siraz: CityScenes = {
  // rose-water stall: a copper still, cut-glass bottles, trays of petals
  s: (c) => {
    awning(c, -42, -60, 84, 13, '#e8647c', '#fff4e0', 7)
    for (const x of [-36, 36]) rod(c, [x, 0, x, -48], 2.4, '#a8705c')
    box(c, -36, -20, 72, 20, '#2c9ca8', 0.6)
    for (let k = 0; k < 6; k++) poly(c, [-30 + k * 12, -16, -25 + k * 12, -10, -30 + k * 12, -4, -35 + k * 12, -10], k % 2 ? '#fcd070' : '#fff0dc', 0.2)
    orb(c, -23, -27, 9, 7.6, '#d8844c', 0.5)
    poly(c, [-28, -33, -18, -33, -21, -39, -25, -39], '#e8a064', 0.4)
    rod(c, [-23, -39, -20, -43, -10, -40, -7, -27], 1.8, '#e8a064')
    for (const [x, h, col] of [[-6, 11, '#fcc0cc'], [1, 14, '#f8a0b4'], [8, 10, '#fce0d0']] as const) {
      box(c, x - 2.6, -20 - h * 0.7, 5.2, h * 0.7, col, 0.35)
      flat(c, x - 1, -20 - h, 2, h * 0.34, col)
      dot(c, x, -20.6 - h, 1.5, '#fcd070')
    }
    poly(c, [15, -24, 33, -24, 30, -20, 18, -20], '#d8a464', 0.4)
    for (let k = 0; k < 11; k++) orb(c, 17 + (k % 6) * 2.8, -25 - Math.floor(k / 6) * 2, 1.9, 1.3, k % 2 ? '#f86c8c' : '#fca8b8', 0.12)
  },
  // brass garden lamp with a turquoise foot
  l: (c) => {
    rod(c, [0, -5, 0, -30], 2, '#d8a04c')
    box(c, -4, -5, 8, 5, '#2c9ca8', 0.4)
    orb(c, 0, -19, 2.8, 2.4, '#f0bc64', 0.3)
    lanternHead(c, '#a86c3c')
  },
  t: [
    // bitter orange in fruit and blossom
    (c) => {
      rod(c, [0, 0, 0, -22], 3.4, '#94685c')
      crown(c, [[-11, -28, 7.4], [11, -28, 7.4], [0, -26, 7], [-6, -38, 8], [6, -38, 8], [0, -45, 6.4]], '#5c9c70')
      for (const [x, y] of [[-13, -27], [-5, -31], [3, -25], [12, -32], [-3, -41], [7, -42]] as const) orb(c, x, y, 2.6, 2.6, '#fc9438', 0.3)
      for (const [x, y] of [[-9, -35], [2, -34], [9, -25], [1, -48], [-14, -33]] as const) dot(c, x, y, 1.2, '#fffcf0')
    },
    // pomegranate in a glazed jar
    (c) => {
      poly(c, [-9, -16, 9, -16, 6.4, 0, -6.4, 0], '#2ca4b0', 0.6)
      flat(c, -8.4, -11, 16.8, 1.6, '#fff4dc')
      rod(c, [0, -16, 1, -26, -3, -34], 2.4, '#94685c')
      crown(c, [[-7, -32, 6], [7, -33, 6], [0, -41, 6.4]], '#74a868')
      for (const [x, y] of [[-8, -30], [5, -29], [1, -39]] as const) {
        orb(c, x, y, 2.9, 2.8, '#e04858', 0.35)
        poly(c, [x - 1.2, y - 2.4, x, y - 4.6, x + 1.2, y - 2.4], '#fc9c74', 0.2)
      }
    },
    // roses
    (c) => {
      roseBush(c, -6, 1.1, '#fc8ca4')
      roseBush(c, 10, 0.8, '#fcd0a4')
    },
    // cypress
    (c) => {
      rod(c, [0, 0, 0, -8], 3, '#94685c')
      poly(c, [-6, -5, -9, -22, -7, -44, 0, -76, 7, -44, 9, -22, 6, -5], '#4c8874', 0.6)
      poly(c, [-5, -8, -7.4, -23, -5.4, -44, -0.6, -70, -2.4, -42, -3, -20], '#94c09c', 0)
    },
  ],
  z: [
    // the great garden gate, a tall arch between tile panels, orange trees in jars
    (c) => {
      iwan(c, 0, 56, 76, '#5c7c94')
      flat(c, -20, -6, 40, 6, '#74c4bc')
      poly(c, [-3, -6, -2, -30, 0, -40, 2, -30, 3, -6], '#4c8874', 0.3)
      for (const s of [-1, 1]) {
        box(c, s * 40 - 11, -52, 22, 52, BRICK, 0.6)
        for (const y of [-48, -31, -14]) {
          box(c, s * 40 - 8, y, 16, 13, '#2ca4b0', 0.3)
          poly(c, [s * 40, y + 1.6, s * 40 + 6, y + 6.5, s * 40, y + 11.4, s * 40 - 6, y + 6.5], '#fff0dc', 0.1)
          dot(c, s * 40, y + 6.5, 2.2, '#f07c90')
        }
        poly(c, [s * 24 - 5, -9, s * 24 + 5, -9, s * 24 + 3.6, 0, s * 24 - 3.6, 0], '#4c68b8', 0.4)
        crown(c, [[s * 24 - 4, -15, 4.6], [s * 24 + 4, -15, 4.6], [s * 24, -21, 5]], '#5c9c70')
        for (const [x, y] of [[-3, -15], [3, -19], [1, -13]] as const) orb(c, s * 24 + x, y, 1.7, 1.7, '#fc9438', 0.2)
      }
    },
    // covered bazaar bay: carpets, copper trays, a hanging lamp
    (c) => {
      iwan(c, 0, 92, 66, '#6c4c60')
      rod(c, [0, -55, 0, -46], 0.8, '#fcd070', false)
      poly(c, [-4, -46, 4, -46, 6, -40, 0, -35, -6, -40], '#ffd884', 0.4)
      for (const [x, w, a, b] of [[-27, 17, '#c83c54', '#fcd8a0'], [10, 17, '#2c6c94', '#f8b8a0']] as const) {
        box(c, x, -34, w, 29, a, 0.4)
        flat(c, x + 2, -32, w - 4, 1, b)
        flat(c, x + 2, -8, w - 4, 1, b)
        poly(c, [x + w / 2, -29, x + w - 3, -19.6, x + w / 2, -11, x + 3, -19.6], b, 0.2)
        poly(c, [x + w / 2, -24.6, x + w - 6, -19.6, x + w / 2, -15, x + 6, -19.6], a, 0.1)
      }
      for (const [x, y] of [[0, -23], [0, -11]] as const) {
        orb(c, x, y, 5.4, 5.4, '#e8a064', 0.4)
        orb(c, x, y, 2.6, 2.6, '#fcd8a0', 0.2)
      }
    },
    // bathhouse: a closed tiled room, nothing stands in it
    undefined,
    // citadel tower: patterned brick cylinder, crenels
    (c) => {
      poly(c, [-18, 0, -15, -62, 15, -62, 18, 0], BRICK)
      for (let j = 0; j < 6; j++) for (let k = 0; k < 4; k++) {
        const x = -10.8 + k * 7.2 + (j % 2) * 0.4
        const y = -9 - j * 8.4
        poly(c, [x, y - 4, x + 3.2, y, x, y + 4, x - 3.2, y], (j + k) % 2 ? '#c88874' : '#fcd0ac', 0)
      }
      for (let k = 0; k < 6; k++) arch(c, -13.4 + k * 5.4, -62, 2.4, 4.6, BRICK, 0.4)
      for (const s of [-1, 1]) {
        box(c, s < 0 ? -52 : 17, -40, 35, 40, '#d49c84', 0.5)
        for (let k = 0; k < 6; k++) arch(c, s * 34.6 - 14 + k * 5.6, -40, 2.4, 4, '#d49c84', 0.35)
        for (let k = 0; k < 3; k++) flat(c, s * 34.6 - 11 + k * 9, -28, 2, 9, '#7c5460')
      }
    },
    // poet's bench: an open book, a cage-free singing post with a small bird, roses
    (c) => {
      roseBush(c, -38, 1.2, '#fc8ca4')
      roseBush(c, 40, 1.1, '#fff0d8')
      box(c, -22, -14, 44, 4, '#fff0dc', 0.5)
      for (const x of [-18, 12]) poly(c, [x, -10, x + 6, -10, x + 5, 0, x + 1, 0], '#d8b8a8', 0.4)
      poly(c, [-9, -15, 0, -13.6, 9, -15, 9, -18, 0, -16.6, -9, -18], '#fffcec', 0.4)
      flat(c, -0.4, -17.6, 0.8, 3.6, '#c86474')
      for (const d of [-6, 3]) for (const y of [-17, -16]) flat(c, d, y, 3.6, 0.4, '#a88c94')
      rod(c, [25, 0, 24, -34, 14, -42], 2.2, '#94685c')
      crown(c, [[29, -36, 4.4], [21, -45, 4.6], [30, -45, 4.4]], '#74a868')
      orb(c, 12, -46, 4, 3.4, '#b48464', 0.4)
      orb(c, 8.4, -49.4, 2.4, 2.2, '#c89474', 0.35)
      poly(c, [6.4, -50, 3.4, -49.4, 6.4, -48.6], '#f8c860', 0.2)
      dot(c, 7.8, -49.8, 0.6, '#30202c')
      poly(c, [15, -46, 22, -49, 21, -46], '#a4644c', 0.3)
    },
    // pool head: tiled basin, jets, floating petals
    (c) => {
      box(c, -50, -13, 100, 13, '#2ca4b0', 0.6)
      for (let k = 0; k < 10; k++) poly(c, [-45 + k * 10, -10, -41 + k * 10, -6, -45 + k * 10, -2, -49 + k * 10, -6], ['#fff0dc', '#fcc860', '#f08ca0'][k % 3], 0.15)
      box(c, -52, -16, 104, 3.6, '#fff4dc', 0.4)
      for (const x of [-30, 0, 30]) {
        const h = x ? 28 : 42
        for (const s of [-1, 1]) for (const q of [0.5, 1]) {
          c.beginPath()
          c.moveTo(x, -17)
          c.quadraticCurveTo(x + s * 3 * q, -17 - h * 2 * (1.1 - q * 0.36), x + s * 12 * q, -17)
          c.strokeStyle = q > 0.6 ? 'rgba(180,240,232,0.9)' : 'rgba(255,255,248,0.95)'
          c.lineWidth = 1.2
          c.stroke()
        }
        dot(c, x, -18, 2, '#fffef4')
      }
      for (let k = 0; k < 9; k++) orb(c, -44 + k * 11, -16.6 - (k % 2), 1.7, 0.9, k % 2 ? '#fc8ca4' : '#ffd0d8', 0)
    },
    // square: garden pavilion: slim mirrored columns, painted lunette
    (c) => {
      box(c, -42, -48, 84, 48, BRICK, 0.6)
      for (const x of [-28, 0, 28]) {
        arch(c, x, -25, 8.4, 11, '#fff4dc', 0.4)
        flat(c, x - 8.4, -25, 16.8, 25, '#fff4dc')
        arch(c, x, -24, 6.4, 8.4, '#5c546c', 0)
        flat(c, x - 6.4, -24, 12.8, 24, '#5c546c')
        for (let k = 0; k < 6; k++) flat(c, x - 5.4 + (k % 2) * 5.8, -22 + Math.floor(k / 2) * 7, 5, 5.4, ['#e8506c', '#2ca4b0', '#fcb840', '#4c68c8', '#fcb840', '#8c58b0'][k])
      }
      for (const x of [-14, 14]) pillar(c, x, 0, 46, 3.6, '#fff4e4')
      box(c, -46, -52, 92, 5, '#fff4dc', 0.5)
      arch(c, 0, -52, 25, 21, '#2ca4b0')
      arch(c, 0, -52, 19, 15, '#fff0cc', 0.2)
      arch(c, 0, -52, 13, 10, '#f07c90', 0.2)
      for (const a of [0.4, 0.9, 1.57, 2.24, 2.74]) dot(c, Math.cos(a) * 22, -52 - Math.sin(a) * 18, 1.5, '#fff8d8')
    },
  ],
}

// --------------------------------------------------------------------------------------------------------------- Mumbai
/** a stacked steel lunch box with a painted mark */
const tiffin = (c: Ctx, x: number, y: number, k: number, mark: string) => {
  for (let i = 0; i < 3; i++) box(c, x - 4 * k, y - (i + 1) * 4.6 * k, 8 * k, 4.4 * k, i === 1 ? mark : '#dcd4e0', 0.35)
  rod(c, [x - 4.6 * k, y - 2 * k, x - 4.6 * k, y - 14 * k, x, y - 17.4 * k, x + 4.6 * k, y - 14 * k, x + 4.6 * k, y - 2 * k], 0.9 * k, '#8c7c94', false)
}
const bicycle = (c: Ctx, x: number, col: string) => {
  for (const s of [-1, 1]) {
    c.beginPath()
    c.arc(x + s * 15, -9.6, 8.6, 0, Math.PI * 2)
    c.strokeStyle = '#4c4054'
    c.lineWidth = 1.8
    c.stroke()
    for (let k = 0; k < 4; k++) rod(c, [x + s * 15 - Math.cos(k * 0.785) * 7.6, -9.6 - Math.sin(k * 0.785) * 7.6, x + s * 15 + Math.cos(k * 0.785) * 7.6, -9.6 + Math.sin(k * 0.785) * 7.6], 0.4, '#c8bcc8', false)
  }
  rod(c, [x - 15, -9.6, x - 3, -9.6, x + 10, -24, x - 7, -24, x - 15, -9.6], 1.8, col)
  rod(c, [x - 3, -9.6, x - 8, -28], 1.8, col)
  rod(c, [x + 15, -9.6, x + 9, -30, x + 14, -31], 1.8, col)
  poly(c, [x - 13, -29, x - 4, -29, x - 5, -27, x - 11, -27], '#5c4048', 0.3)
}
/** deco block front with eyebrow ledges */
const deco = (c: Ctx, x: number, w: number, h: number, col: string, trim: string) => {
  box(c, x - w / 2, -h, w, h, col, 0.6)
  for (let y = -h + 8; y < -20; y += 15) {
    for (const s of [-1, 1]) {
      box(c, x + s * w * 0.3 - w * 0.14, y, w * 0.28, 8, '#54748c', 0.3)
      flat(c, x + s * w * 0.3 - 0.4, y, 0.8, 8, '#fff4e0')
      box(c, x + s * w * 0.32 - w * 0.2, y - 2.6, w * 0.4, 2, trim, 0.2)
    }
  }
  for (const d of [-3, 0, 3]) rod(c, [x + d, -18, x + d, -h - 5 + Math.abs(d)], 1.6, trim, false)
  box(c, x - w / 2 - 1.4, -h - 2.4, w + 2.8, 2.6, '#fff4e0', 0.3)
}
export const mumbai: CityScenes = {
  // cutting-chai and vada stall by the sea wall
  s: (c) => {
    awning(c, -42, -60, 84, 13, '#3c98a4', '#fff0d8', 7)
    for (const x of [-36, 36]) rod(c, [x, 0, x, -48], 2.2, '#7c6478')
    box(c, -36, -20, 72, 20, '#f0a43c', 0.6)
    for (let k = 0; k < 5; k++) orb(c, -28 + k * 14, -10, 4.4, 4.4, '#e85c6c', 0.25)
    for (let k = 0; k < 5; k++) dot(c, -28 + k * 14, -10, 1.8, '#fff0d8')
    orb(c, -22, -27, 9, 6.4, '#d8ccd8', 0.5)
    rod(c, [-14, -28, -8, -32], 2, '#d8ccd8')
    rod(c, [-28, -33, -22, -38, -16, -33], 1.3, '#8c7c94', false)
    steam(c, -10, -36)
    for (let k = 0; k < 4; k++) {
      poly(c, [-2 + k * 5.4, -27, 2 + k * 5.4, -27, 1.4 + k * 5.4, -20, -1.4 + k * 5.4, -20], '#d8945c', 0.3)
      flat(c, -1.6 + k * 5.4, -26.6, 3.2, 1.4, '#fff0d8')
    }
    for (const [x, y] of [[23, -22], [28, -22], [33, -22], [25.6, -26], [30.6, -26]] as const) orb(c, x, y, 2.8, 2.3, '#e8b04c', 0.3)
  },
  // cast-iron sea-front lamp
  l: (c) => {
    ironPost(c, '#4c6c7c')
    lanternHead(c, '#4c6c7c')
  },
  t: [
    // coconut palm leaning from the sea wind
    (c) => {
      rod(c, [-6, 0, -4, -22, 1, -44, 9, -60], 3.4, '#a48478')
      for (let k = 0; k < 7; k++) rod(c, [-6.6 + k * 0.6, -7 - k * 7, -2.6 + k * 0.9, -6.4 - k * 7], 0.7, '#6c5460', false)
      for (const [x, y, d] of [[-14, -62, 12], [-6, -74, 6], [10, -78, 4], [26, -70, 10], [30, -58, 15], [-6, -52, 15]] as const) poly(c, [9, -61, (9 + x) / 2, (-61 + y) / 2 - 6, x, y + d * 0.4, (9 + x) / 2 + 1, (-61 + y) / 2 + 0.6], x < 9 ? '#74b480' : '#4c9478', 0.45)
      for (const [x, y] of [[6, -58], [10.6, -57], [8, -54.6]] as const) orb(c, x, y, 2.4, 2.4, '#c89454', 0.3)
    },
    // rain tree in a round kerb
    (c) => {
      box(c, -12, -5, 24, 5, '#c8a8a4', 0.5)
      rod(c, [0, -4, 0, -20, -11, -32], 4, '#84646c')
      rod(c, [0, -19, 11, -34], 3.4, '#84646c')
      crown(c, [[-19, -36, 6.6], [19, -37, 6.6], [-8, -38, 7.4], [8, -40, 7.4], [0, -46, 7]], '#5c9c78')
      for (const [x, y] of [[-17, -40], [-5, -47], [7, -46], [17, -41]] as const) orb(c, x, y, 2.4, 1.6, '#fc8c9c', 0.15)
    },
    // bougainvillea spilling from a drum
    (c) => {
      box(c, -8, -14, 16, 14, '#3c98a4', 0.6)
      flat(c, -8, -10, 16, 1.4, '#fff0d8')
      crown(c, [[-7, -19, 6], [7, -20, 6], [0, -27, 6.6]], '#5c9c70')
      for (const [x, y] of [[-10, -19], [-4, -24], [3, -30], [9, -22], [2, -18], [-7, -14], [11, -15]] as const) orb(c, x, y, 2.8, 2.2, '#f05c9c', 0.2)
    },
    // umbrellas left open to dry
    (c) => {
      for (const [x, y, col, r] of [[-9, -14, '#f0a43c', 13], [9, -11, '#e8506c', 11]] as const) {
        rod(c, [x, y, x + 4, 0], 1.2, '#5c4c64')
        arch(c, x, y, r, r * 0.86, col, 0.5)
        for (const d of [-0.5, 0, 0.5]) rod(c, [x, y - r * 0.84, x + d * r, y], 0.5, deep(col), false)
      }
    },
  ],
  z: [
    // the back of a painted palace flat: struts, sandbags and the front peeking past
    (c) => {
      box(c, -44, -64, 70, 64, '#d8a878', 0.6)
      for (const x of [-42, -10, 21]) box(c, x, -64, 4, 64, '#b88058', 0.3)
      for (const y of [-62, -34, -5]) box(c, -44, y, 70, 3.4, '#b88058', 0.3)
      rod(c, [-38, -33, -10, -60], 2, '#b88058', false)
      rod(c, [-6, -6, 21, -31], 2, '#b88058', false)
      poly(c, [26, -64, 34, -68, 34, 0, 26, 0], '#f07c98', 0.5)
      for (const y of [-56, -36]) poly(c, [28, y, 32, y - 1.4, 32, y + 11, 28, y + 11], '#6c4c70', 0.2)
      for (const x of [-26, 8]) rod(c, [x, -44, x - 12, 0], 2.2, '#8c6450')
      for (const [x, y] of [[-42, -3], [-34, -3], [-38, -8], [-4, -3]] as const) orb(c, x, y, 5, 3.2, '#e0bc88', 0.35)
      for (let k = 0; k < 5; k++) rod(c, [38, -2 - k * 1.6, 52, -2 - k * 1.6], 1.1, '#4c4458', false)
    },
    // single-screen cinema front: fin, bulbs, blank poster frames
    (c) => {
      box(c, -46, -40, 92, 40, '#fce4b8', 0.6)
      box(c, -11, -78, 22, 78, '#f8b88c', 0.6)
      for (const d of [-6.6, -1.4, 3.8]) box(c, d, -82, 3, 58, '#e0605c', 0.2)
      for (const y of [-68, -56, -44]) {
        orb(c, 0, y, 4.4, 4.4, '#fff4e0', 0.3)
        orb(c, 0, y, 2.8, 2.8, '#3c98a4', 0)
      }
      box(c, -50, -23, 100, 6, '#e0605c', 0.5)
      for (let k = 0; k < 12; k++) dot(c, -45 + k * 8.2, -20, 1.6, '#fff0a8')
      for (const x of [-15, -5, 5]) box(c, x, -16, 9, 16, '#6c4c64', 0.3)
      for (const [x, a, b] of [[-39, '#3c98a4', '#fcb84c'], [25, '#8c5ca4', '#fc8c84']] as const) {
        box(c, x, -16, 14, 14, '#fff4e0', 0.4)
        flat(c, x + 1.4, -14.6, 11.2, 11.2, a)
        orb(c, x + 7, -8, 3.6, 3.6, b, 0)
      }
    },
    // studio corner: folding chair, clapper board, arc lamp and a cable drum
    (c) => {
      for (const d of [-12, 0, 12]) rod(c, [-32, -44, -32 + d, 0], 1.8, '#5c5068')
      poly(c, [-44, -66, -24, -62, -24, -46, -44, -42], '#746880')
      poly(c, [-24, -65, -19, -69, -19, -39, -24, -43], '#5c5068', 0.5)
      poly(c, [-20, -64, -18, -64, -18, -44, -20, -44], '#fff0a8', 0)
      rod(c, [-8, 0, 12, -22], 2, '#c88c60')
      rod(c, [12, 0, -8, -22], 2, '#c88c60')
      box(c, -10, -24, 24, 4, '#d8444c', 0.4)
      box(c, -10, -42, 24, 9, '#d8444c', 0.4)
      for (const x of [-10, 13]) rod(c, [x, -22, x, -43], 1.8, '#c88c60')
      box(c, 22, -25, 28, 25, '#4c4458', 0.6)
      for (const y of [-19, -13, -7]) flat(c, 25, y, 22, 1, '#f8ecdc')
      poly(c, [22, -27, 49, -33, 50, -28, 23, -22.6], '#fff4e0', 0.5)
      for (let k = 0; k < 4; k++) poly(c, [25 + k * 6.6, -27.4 - k * 1.5, 28 + k * 6.6, -28 - k * 1.5, 30 + k * 6.6, -24.4 - k * 1.4, 27 + k * 6.6, -23.6 - k * 1.4], '#4c4458', 0)
    },
    // lunch-box bicycle: a rack of tiffins over the wheel
    (c) => {
      bicycle(c, 6, '#3c88a4')
      box(c, -34, -23, 30, 2.4, '#a47c60', 0.4)
      for (const [x, m] of [[-29, '#fcb83c'], [-19.6, '#e8506c'], [-10.4, '#4ca490']] as const) tiffin(c, x, -23, 1, m)
      for (const [x, m] of [[-24.4, '#4ca490'], [-15, '#fcb83c']] as const) tiffin(c, x, -39, 0.9, m)
      rod(c, [-34, -32, -5, -32], 0.9, '#7c5860', false)
      box(c, 33, -6, 18, 6, '#a47c60', 0.4)
      tiffin(c, 38, -6, 0.9, '#e8506c')
      tiffin(c, 46.6, -6, 0.9, '#fcb83c')
    },
    // sea wall: breakwater stones, a fishing dinghy, a kite of nets
    (c) => {
      box(c, -52, -16, 104, 16, '#d8bcb0', 0.6)
      box(c, -53, -19, 106, 3.6, '#fff0dc', 0.4)
      poly(c, [-36, -36, -26, -23, 18, -23, 32, -38, 20, -30, -24, -30], '#3c88a4', 0.6)
      poly(c, [-31, -29.4, -25, -26, 17.4, -26, 23, -30], '#fcc050', 0)
      dot(c, 21, -29.4, 1.7, '#fff8e8')
      rod(c, [-8, -30, -8, -58], 1.6, '#a47c60')
      poly(c, [-7, -56, 12, -33, -7, -33], '#fff0d8', 0.4)
      for (let k = 0; k < 4; k++) rod(c, [-7, -52 + k * 5, 9 - k * 1.2, -34], 0.4, '#c8a498', false)
      for (const [x, y] of [[-44, -4], [38, -5], [48, -3]] as const) for (let i = 0; i < 4; i++) rod(c, [x, y, x + Math.cos(i * 1.571 + x) * 6.4, y + Math.sin(i * 1.571 + x) * 4.4], 4, i > 1 ? '#8c8898' : '#b0a8b0')
    },
    // deco apartment block with a rounded stair tower
    (c) => {
      deco(c, 0, 72, 60, '#a8dccc', '#fcf0d0')
      box(c, -10, -18, 20, 18, '#5c4c64', 0.5)
      for (const x of [-6.4, 0.4]) flat(c, x, -15.6, 6, 15.6, '#e8a46c')
      box(c, -14, -21, 28, 3.6, '#fc9c7c', 0.4)
      for (const [w, h] of [[34, 6], [20, 12], [9, 18]] as const) box(c, -w / 2, -62 - h, w, 6, '#a8dccc', 0.4)
      flowers(c, -33, -3, 18, ['#fc8c9c', '#ffd070'])
      flowers(c, 15, -3, 18, ['#fc8c9c', '#ffd070'])
    },
    // square: the waterfront arch with four ribbed turrets
    (c) => {
      const S = '#e8ac6c'
      for (const s of [-1, 1]) {
        box(c, s * 37 - 14, -40, 28, 40, S, 0.6)
        for (const d of [-7, 7]) {
          arch(c, s * 37 + d, -20, 4.6, 7, '#a46c60', 0.3)
          flat(c, s * 37 + d - 4.6, -20, 9.2, 20, '#a46c60')
        }
        box(c, s * 37 - 15, -43, 30, 3, '#fcd8a0', 0.3)
      }
      box(c, -25, -64, 50, 64, S, 0.6)
      c.beginPath()
      c.moveTo(-15, 0)
      c.lineTo(-15, -30)
      c.quadraticCurveTo(-14, -45, 0, -51)
      c.quadraticCurveTo(14, -45, 15, -30)
      c.lineTo(15, 0)
      c.closePath()
      c.strokeStyle = '#fcd8a0'
      c.lineWidth = 3
      c.stroke()
      c.fillStyle = '#fcc4a4'
      c.fill()
      flat(c, -13, -10, 26, 10, '#74b0b4')
      for (let k = 0; k < 4; k++) flat(c, -11 + k * 6, -8 + (k % 2) * 3, 4.6, 0.8, '#fff0d8')
      box(c, -27, -67, 54, 3.4, '#fcd8a0', 0.4)
      for (let k = 0; k < 9; k++) poly(c, [-24 + k * 5.4, -58, -21.4 + k * 5.4, -62.6, -18.8 + k * 5.4, -58], '#a46c60', 0)
      for (const x of [-24, -10, 10, 24]) {
        const h = Math.abs(x) > 20 ? 78 : 74
        box(c, x - 3, -h, 6, h - 62, S, 0.4)
        for (const q of [2, 6]) box(c, x - 3.8, -h + q, 7.6, 1.6, '#fcd8a0', 0.2)
        arch(c, x, -h, 3.8, 4.6, '#fcd8a0', 0.4)
      }
    },
  ],
}

// ----------------------------------------------------------------------------------------------------------------- Nara
/** carved stone lantern with a mossy cap; `lit` = paper window */
const stoneLantern = (c: Ctx, x: number, k: number) => {
  const S = '#bcb8ac'
  box(c, x - 7.4 * k, -4 * k, 14.8 * k, 4 * k, S, 0.4)
  box(c, x - 2.8 * k, -24 * k, 5.6 * k, 20 * k, S, 0.4)
  box(c, x - 6.4 * k, -27.4 * k, 12.8 * k, 3.6 * k, S, 0.35)
  box(c, x - 4.8 * k, -37 * k, 9.6 * k, 9.6 * k, S, 0.35)
  box(c, x - 2.6 * k, -35 * k, 5.2 * k, 5.8 * k, '#ffe49c', 0.2)
  poly(c, [x - 10.6 * k, -36.4 * k, x - 9.6 * k, -39.4 * k, x - 2.8 * k, -44.6 * k, x + 2.8 * k, -44.6 * k, x + 9.6 * k, -39.4 * k, x + 10.6 * k, -36.4 * k], S, 0.4)
  poly(c, [x - 9.4 * k, -39.2 * k, x - 2.8 * k, -44.4 * k, x + 2.6 * k, -44.4 * k, x + 7 * k, -41 * k, x + 1 * k, -40.6 * k, x - 5 * k, -39 * k], '#8cac5c', 0.15)
  orb(c, x, -47 * k, 2.4 * k, 2.8 * k, S, 0.3)
}
/** standing sika deer facing right (s = 1); `bow` lowers the head */
const sika = (c: Ctx, x: number, k: number, s: number, bow: boolean) => {
  const P = (...p: number[]) => p.map((v, i) => (i % 2 ? v * k : x + v * k * s))
  for (const q of [-7, 6.4]) rod(c, P(q, -12, q + 0.6, -6, q, 0), 1.9 * k, '#9c6450')
  for (const q of [-5, 8]) rod(c, P(q, -12, q + 0.6, -6, q + 0.4, 0), 2 * k, '#c88c64')
  orb(c, x, -17 * k, 10.4 * k, 6 * k, '#c88c64', 0.4)
  orb(c, x + 1 * k * s, -13.4 * k, 7 * k, 2.4 * k, '#f8e0c0', 0)
  for (const [a, b] of [[-6, -19], [-2.6, -20.6], [1.4, -19.4], [-4, -16.6], [4.4, -20.4], [0, -17]] as const) dot(c, x + a * k * s, b * k, 0.9 * k, '#fff4dc')
  poly(c, P(-9, -20, -12.6, -18, -9, -14.6), '#fffaf0', 0.3)
  const [hx, hy] = bow ? [18, -13] : [14.6, -31]
  rod(c, P(8, -19, bow ? 14 : 11.4, bow ? -18.4 : -25, hx, hy), 4.2 * k, '#c88c64')
  poly(c, P(hx - 2.6, hy - 2, hx - 6.4, hy - 5.6, hx - 0.4, hy - 3.8), '#e4b48c', 0.3)
  orb(c, x + (hx + 1.6) * k * s, (hy + (bow ? 1.6 : 0.4)) * k, (bow ? 3.2 : 4.4) * k, (bow ? 4.2 : 2.9) * k, '#d49c74', 0.4)
  dot(c, x + (hx + 1.4) * k * s, (hy - 0.2) * k, 0.8 * k, '#30202c')
  dot(c, x + (hx + (bow ? 2.4 : 5.6)) * k * s, (hy + (bow ? 5 : 1)) * k, 0.9 * k, '#4c3438')
}
/** low timber house front under a tiled roof */
const machiya = (c: Ctx, w: number, h: number) => {
  box(c, -w / 2, -h, w, h, '#a87860', 0.6)
  flat(c, -w / 2, -h, w, 8, '#fff4dc')
  for (let k = 0; k <= w / 14; k++) flat(c, -w / 2 + k * 14, -h, 2, h, '#70483c')
  poly(c, [-w / 2 - 9, -h + 1, -w / 2 + 6, -h - 13, w / 2 - 6, -h - 13, w / 2 + 9, -h + 1], '#74808c')
  poly(c, [-w / 2 - 7, -h, -w / 2 + 6.6, -h - 12.4, -w / 2 + 20, -h - 12.4, -w / 2 + 10, -h], '#acb8b8', 0)
  for (let k = 1; k < w / 7; k++) flat(c, -w / 2 + k * 7, -h - 12, 0.7, 12, 'rgba(48,40,72,0.26)')
  box(c, -w / 2 + 3, -h - 16, w - 6, 3.6, '#545468', 0.4)
}
const wisteria = (c: Ctx, x0: number, x1: number, y: number, n: number) => {
  for (let k = 0; k < n; k++) {
    const x = x0 + ((x1 - x0) * (k + 0.5)) / n
    const h = 15 + ((k * 7) % 4) * 5
    for (let j = 0; j < h; j += 3) orb(c, x + (j % 2 ? 1 : -1) * 1.2, y + j, 3 * (1 - j / (h + 5)), 2, ['#a47cd0', '#cca8ec', '#8c64b8'][(k + j) % 3], 0.12)
  }
}
export const nara: CityScenes = {
  // sweet stall: a tray of green rice cakes over a brazier, a steamer, folded leaves
  s: (c) => {
    awning(c, -42, -60, 84, 13, '#5c9c68', '#fff8e0', 7)
    for (const x of [-36, 36]) rod(c, [x, 0, x, -48], 2.4, '#805040')
    box(c, -36, -20, 72, 20, '#b88464', 0.6)
    for (let k = 0; k < 9; k++) flat(c, -32 + k * 8, -17, 1, 15, '#805040')
    box(c, -33, -23.6, 32, 3.6, '#d8a474', 0.4)
    for (let k = 0; k < 9; k++) orb(c, -29 + (k % 5) * 6 + (k > 4 ? 3 : 0), k > 4 ? -28.6 : -25.4, 3.2, 2.3, '#a4cc78', 0.3)
    for (const y of [-26, -31.6]) box(c, 6, y, 19, 5.6, '#e4c08c', 0.4)
    arch(c, 15.5, -31.6, 9.6, 4, '#d0a470', 0.4)
    steam(c, 13, -37)
    for (const x of [29, 33]) poly(c, [x - 2, -20, x, -29, x + 2, -20], '#5c9858', 0.3)
  },
  // small stone lantern: the flame sits in its window
  l: (c) => stoneLantern(c, 0, 0.98),
  t: inOrder([3, 3, 2, 0, 0, 1, 1], [
    // spring-red maple
    (c) => {
      rod(c, [0, 0, 1, -16, -9, -30], 3.4, '#84584c')
      rod(c, [1, -16, 11, -31], 2.6, '#84584c')
      for (let k = 0; k < 34; k++) {
        const a = k * 2.4
        const q = Math.sqrt((k + 0.5) / 34)
        const x = Math.cos(a) * q * 21
        const y = -39 + Math.sin(a) * q * 13
        poly(c, [x - 5, y + 1, x - 1.7, y - 1.6, x, y - 5.4, x + 1.7, y - 1.6, x + 5, y + 1, x + 1.4, y + 2, x, y + 4.4, x - 1.4, y + 2], ['#e06048', '#fc9464', '#c84448', '#fcb484'][k % 4], 0.15)
      }
    },
    // old cedar with a rope round it
    (c) => {
      rod(c, [0, 0, 0, -38], 6.4, '#94685c')
      for (let k = 0; k < 3; k++) rod(c, [-2 + k * 2, -2, -2 + k * 2, -34], 0.6, '#6c4848', false)
      rod(c, [-4, -14, 0, -12.6, 4, -14], 2, '#f8d88c')
      for (const x of [-2, 2]) poly(c, [x - 1, -13, x + 1, -13, x + 1.6, -10, x, -10, x + 0.8, -7], '#fffcf0', 0.15)
      crown(c, [[-12, -32, 7], [12, -33, 7], [0, -35, 7.4], [-7, -45, 7], [7, -46, 7], [0, -56, 7], [0, -66, 5]], '#649474')
    },
    // iris bed
    (c) => {
      for (let k = 0; k < 7; k++) rod(c, [-15 + k * 5, 0, -17 + k * 5.6, -15 - (k % 3) * 4], 1.3, '#7cac68', false)
      for (const [x, y] of [[-12, -20], [-1, -26], [10, -21]] as const) {
        for (const s of [-1, 1]) orb(c, x + s * 3, y + 1.4, 3, 2.4, '#8c6cc8', 0.25)
        orb(c, x, y - 2.4, 2.4, 3.4, '#b498e4', 0.25)
        dot(c, x, y + 1.4, 1.1, '#fcdc70')
      }
    },
    // azalea cushions
    (c) => {
      crown(c, [[-11, -8, 7], [4, -9, 7.6], [13, -6, 5]], '#649c64')
      for (const [x, y] of [[-15, -9], [-10, -13], [-6, -6], [0, -12], [6, -15], [9, -7], [14, -9]] as const) orb(c, x, y, 2.2, 1.8, x % 2 ? '#fc88b0' : '#ffb8cc', 0.15)
    },
  ]),
  z: inOrder([3, 5, 1, 2, 0, 4, 6], [
    // deer and its bow: one asks, one waits by a lantern
    (c) => {
      stoneLantern(c, -40, 1.1)
      sika(c, -4, 1.05, 1, true)
      sika(c, 36, 1, -1, false)
      for (const x of [-22, 18, 50]) for (let i = 0; i < 4; i++) rod(c, [x, 0, x - 4 + i * 2.6, -6 - (i % 2) * 2], 0.8, '#8cac5c', false)
    },
    // lantern avenue: five mossy stone lanterns stepping down
    (c) => {
      for (const [x, k] of [[-43, 1.34], [-19, 1.18], [2, 1.02], [20, 0.88], [35, 0.76]] as const) stoneLantern(c, x, k)
      for (const [x, w] of [[-31, 8], [-8, 7], [11, 6], [28, 5]] as const) orb(c, x, -2, w, 3, '#8cac5c', 0.2)
      crown(c, [[47, -5, 5], [52, -8, 4]], '#749c68')
    },
    // wisteria trellis over a bench
    (c) => {
      for (const x of [-42, 42]) rod(c, [x, 0, x, -60], 2.8, '#a47c60')
      rod(c, [-36, 0, -31, -16, -39, -34, -30, -58], 4, '#84645c')
      for (let k = 0; k < 3; k++) rod(c, [-48, -60 - k * 3, 48, -60 - k * 3], 1.8, k % 2 ? '#c8a880' : '#a47c60', !k)
      crown(c, [[-36, -65, 5], [-18, -67, 5.6], [0, -66, 5.4], [18, -67, 5.6], [36, -65, 5]], '#84b070')
      wisteria(c, -44, 44, -57, 13)
      box(c, -16, -11, 34, 3.4, '#c08c68', 0.5)
      for (const x of [-12, 13]) rod(c, [x, -8, x, 0], 2, '#805040')
      orb(c, 1, -13.4, 3, 2.4, '#d8ecc0', 0.3)
    },
    // sweet shop: lattice, green noren, a paper lantern (its mortar rests by the door)
    (c) => {
      machiya(c, 80, 46)
      box(c, -34, -32, 30, 32, '#fce4ac', 0.4)
      for (let k = 0; k < 9; k++) flat(c, -32.6 + k * 3.4, -32, 1.1, 32, '#8c5c48')
      flat(c, 3, -32, 32, 32, '#5c4048')
      for (let k = 0; k < 4; k++) {
        poly(c, [3 + k * 8, -34, 10.6 + k * 8, -34, 10 + k * 8, -17, 3.6 + k * 8, -17], k % 2 ? '#5c9c64' : '#74b474', 0.3)
        orb(c, 6.8 + k * 8, -26, 2.2, 1.8, '#f8fce4', 0)
      }
      rod(c, [-47, -44, -47, -35], 0.9, '#70483c', false)
      orb(c, -47, -28, 5, 7, '#e85c48', 0.4)
      for (const y of [-32, -28, -24]) flat(c, -51, y, 8, 0.6, '#a83438')
    },
    // forest walk: vermilion rail and hanging bronze lanterns under a shingled eave
    (c) => {
      for (const x of [-44, -15, 15, 44]) box(c, x - 2.2, -52, 4.4, 52, '#e86c4c', 0.5)
      for (const y of [-12, -20]) box(c, -44, y, 88, 2.6, '#e86c4c', 0.35)
      box(c, -50, -5, 100, 5, '#bcb4a8', 0.5)
      for (const x of [-30, 0, 30]) {
        rod(c, [x, -50, x, -45], 0.8, '#7c5c48', false)
        poly(c, [x - 6.4, -42, x, -46, x + 6.4, -42], '#d8a04c', 0.4)
        box(c, x - 4.4, -42, 8.8, 9, '#ecc068', 0.4)
        flat(c, x - 2.8, -40.4, 5.6, 6, '#fff4bc')
        box(c, x - 5.4, -33, 10.8, 2, '#d8a04c', 0.3)
      }
      poly(c, [-56, -51, -40, -66, 40, -66, 56, -51], '#a48470')
      poly(c, [-53, -52, -39, -65, -20, -65, -28, -52], '#d0b49c', 0)
      box(c, -38, -69, 76, 3.4, '#805c54', 0.4)
    },
    // ink maker's yard: soot sticks drying in rows, a big brush, a sheet with one round stroke
    (c) => {
      for (const x of [-46, -8]) rod(c, [x, 0, x, -50], 2.2, '#805040')
      for (const y of [-46, -31]) {
        rod(c, [-49, y, -5, y], 1.8, '#a47c60')
        for (let k = 0; k < 6; k++) box(c, -44 + k * 6.2, y + 2, 4, 10, '#4c4454', 0.3)
        for (let k = 0; k < 6; k++) flat(c, -43 + k * 6.2, y + 4, 2, 1, '#fcd070')
      }
      box(c, 2, -62, 26, 50, '#fffcf0', 0.5)
      for (const y of [-64, -13]) box(c, 0, y, 30, 3, '#8c5c48', 0.35)
      c.beginPath()
      c.arc(15, -38, 8, -1.2, 4.4)
      c.strokeStyle = '#4c4454'
      c.lineWidth = 3
      c.lineCap = 'round'
      c.stroke()
      rod(c, [42, -20, 46, -52], 2.6, '#d8a474')
      poly(c, [39, -21, 45, -20, 42.6, -4, 40, -1, 38.6, -6], '#5c5060', 0.4)
      orb(c, 40, -2, 8, 2.8, '#7c7480', 0.4)
    },
    // square: the great timber hall, gilded ridge horns, seen at a distance
    (c) => {
      box(c, -54, -5, 108, 5, '#c8c0ac', 0.5)
      box(c, -40, -26, 80, 21, '#fff4dc', 0.5)
      for (let k = 0; k <= 8; k++) flat(c, -41 + k * 10, -26, 2.2, 21, '#8c6450')
      box(c, -11, -21, 22, 16, '#5c4048', 0.3)
      for (let k = 0; k < 6; k++) flat(c, -9 + k * 3.6, -21, 0.8, 16, '#a47c60')
      poly(c, [-56, -29, -52, -27, 52, -27, 56, -29, 40, -36, 31, -44, -31, -44, -40, -36], '#74808c')
      poly(c, [-53, -28.6, -39, -35.6, -30, -43, -14, -43, -20, -35, -26, -28.6], '#acb8b8', 0)
      poly(c, [-14, -29, -6, -31, 0, -35, 6, -31, 14, -29, 10, -27, 0, -31, -10, -27], '#acb8b8', 0.3)
      box(c, -29, -53, 58, 10, '#fff4dc', 0.4)
      for (let k = 0; k <= 6; k++) flat(c, -30 + k * 9.6, -53, 2, 10, '#8c6450')
      poly(c, [-47, -56, -43, -54, 43, -54, 47, -56, 34, -63, 25, -75, -25, -75, -34, -63], '#74808c')
      poly(c, [-44, -55.6, -33, -62.6, -24, -74, -11, -74, -16, -62, -21, -55.6], '#acb8b8', 0)
      box(c, -27, -78, 54, 3.4, '#545468', 0.4)
      for (const s of [-1, 1]) poly(c, [s * 24, -78, s * 27, -78, s * 27.6, -83, s * 24.6, -84], '#fcd06c', 0.35)
    },
  ]),
}
