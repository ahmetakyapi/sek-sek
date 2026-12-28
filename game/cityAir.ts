/**
 * Sky life seen in one city only, drawn over the backdrop and behind the ground (`render.ts` drawAmbient): Thessaloniki's flamingos from the
 * lagoon and sesame on the sea breeze, Mostar's alpine swifts racing through the gorge, Bruges' goose skein over rolling canal mist, Mérida's
 * cave swallows spiralling out of the well, Bogotá's climbing moor fog and swordbills, Albuquerque's festival balloons, Paro's circling
 * cranes and juniper smoke, Shiraz's hoopoes and paired orange blossom, Mumbai's harbour kites under the monsoon shelf, Nara's flying squirrels
 * and fireflies.
 *
 * World pixels of the back buffer. Everything follows the clock `t` (0 when motion is reduced), nothing is random. Whatever is painted is
 * reported through `box`, otherwise the back buffer never reaches the screen.
 */
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D
export interface AirView {
  /** view size and camera x */
  W: number
  H: number
  cx: number
  t: number
  box: (x: number, y: number, w: number, h: number) => void
}

const TAU = Math.PI * 2
const wrap = (x: number, span: number, pad: number) => ((x % (span + pad * 2)) + span + pad * 2) % (span + pad * 2) - pad

function shape(c: Ctx, p: readonly number[], col: string) {
  c.fillStyle = col
  c.beginPath()
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  c.fill()
}

/** flamingo in flight, heading right: neck and legs one long line, black-tipped wings */
function flamingo(c: Ctx, x: number, y: number, k: number, beat: number) {
  const f = Math.sin(beat)
  c.lineCap = 'round'
  c.strokeStyle = '#e07c94'
  c.lineWidth = 0.8 * k
  c.beginPath()
  c.moveTo(x - 9 * k, y + 0.9 * k)
  c.lineTo(x - 2 * k, y)
  c.stroke()
  c.strokeStyle = '#ffc4cc'
  c.lineWidth = 1.2 * k
  c.beginPath()
  c.moveTo(x + 1.6 * k, y - 0.2 * k)
  c.quadraticCurveTo(x + 5 * k, y + 0.9 * k, x + 8.6 * k, y - 0.4 * k)
  c.stroke()
  const wing = (s: number, far: boolean) => {
    const tx = x + (far ? 1.2 : -1.6) * k
    const ty = y - (4.6 * f + 1) * k * s
    shape(c, [x + 2.2 * k, y - 0.4 * k, x + 1.6 * k, y - (2.6 * f + 0.4) * k, tx + 0.6 * k, ty, tx - 1.6 * k, ty + 0.6 * k, x - 2.4 * k, y], far ? '#e8809c' : '#ff9cac')
    shape(c, [tx + 0.8 * k, ty, tx - 1.9 * k, ty + 0.5 * k, tx - 1.4 * k, ty + 1.7 * f * k + 0.5 * k, tx + 0.8 * k, ty + 1.5 * f * k], '#4c3450')
  }
  wing(1, true)
  c.fillStyle = '#ffb8c4'
  c.beginPath()
  c.ellipse(x, y, 3 * k, 1.4 * k, 0, 0, TAU)
  c.fill()
  wing(0.82, false)
  shape(c, [x + 8 * k, y - 1.2 * k, x + 9.6 * k, y - 0.9 * k, x + 10.4 * k, y + 0.8 * k, x + 8.8 * k, y + 0.1 * k], '#4c3450')
}

/** alpine swift: a scythe of two long back-swept wings, white belly */
function swift(c: Ctx, x: number, y: number, k: number, a: number, beat: number) {
  const f = 1 + Math.sin(beat) * 0.22
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(k, k)
  c.fillStyle = '#4c4450'
  c.beginPath()
  c.moveTo(3.4, 0)
  c.quadraticCurveTo(1.6, -3 * f, -4.6, -8 * f)
  c.quadraticCurveTo(-1.6, -3.2 * f, -1.4, -0.9)
  c.lineTo(-5, -1.3)
  c.lineTo(-3.8, 0)
  c.lineTo(-5, 1.3)
  c.lineTo(-1.4, 0.9)
  c.quadraticCurveTo(-1.6, 3.2 * f, -4.6, 8 * f)
  c.quadraticCurveTo(1.6, 3 * f, 3.4, 0)
  c.fill()
  c.fillStyle = '#fff6e4'
  c.beginPath()
  c.ellipse(0.7, 0, 1.6, 0.75, 0, 0, TAU)
  c.fill()
  c.restore()
}

/** goose in the skein, heading left, neck stretched */
function gooseAt(c: Ctx, x: number, y: number, k: number, beat: number) {
  const f = Math.sin(beat)
  shape(c, [x - 6.4 * k, y - 0.5 * k, x - 1.6 * k, y - 1.1 * k, x + 3.6 * k, y - 0.2 * k, x - 1 * k, y + 1.1 * k, x - 6 * k, y + 0.3 * k], '#7c6470')
  shape(c, [x - 1.8 * k, y - 0.4 * k, x + 0.4 * k, y - 4.4 * f * k, x + 3.4 * k, y - 5.6 * f * k, x + 1.8 * k, y - 0.2 * k], '#98808c')
  shape(c, [x - 7.8 * k, y, x - 6.2 * k, y - 0.6 * k, x - 6.2 * k, y + 0.3 * k], '#f0a098')
}

/** sword-billed hummingbird: a bill as long as its body, wings a pale blur */
function swordbill(c: Ctx, x: number, y: number, s: number, t: number) {
  c.fillStyle = 'rgba(240,250,246,0.55)'
  c.beginPath()
  c.ellipse(x - s * 0.6, y - 2.4, 1.5, 4.2, s * (0.5 + Math.sin(t * 31) * 0.4), 0, TAU)
  c.fill()
  shape(c, [x - s * 2, y + 0.6, x - s * 6, y + 3.4, x - s * 5, y + 1.2, x - s * 1.6, y - 0.8], '#245c5c')
  c.fillStyle = '#34a484'
  c.beginPath()
  c.ellipse(x, y, 2.9, 1.7, -s * 0.4, 0, TAU)
  c.ellipse(x + s * 2.6, y - 1.6, 1.6, 1.5, 0, 0, TAU)
  c.fill()
  shape(c, [x + s * 3.6, y - 2.3, x + s * 10, y - 4.2, x + s * 3.8, y - 1.3], '#342c40')
}

/** balloon far off: two-tone envelope, tiny basket, the burner lighting its mouth now and then */
function farBalloon(c: Ctx, x: number, y: number, k: number, a: string, b: string, fire: number) {
  const env = (w: number, col: string) => {
    c.fillStyle = col
    c.beginPath()
    c.moveTo(x - 1.6 * k * w, y + 9 * k)
    c.bezierCurveTo(x - 6 * k * w, y + 5 * k, x - 9.4 * k * w, y + 1 * k, x - 9 * k * w, y - 3 * k)
    c.bezierCurveTo(x - 8.4 * k * w, y - 12 * k, x + 8.4 * k * w, y - 12 * k, x + 9 * k * w, y - 3 * k)
    c.bezierCurveTo(x + 9.4 * k * w, y + 1 * k, x + 6 * k * w, y + 5 * k, x + 1.6 * k * w, y + 9 * k)
    c.fill()
  }
  env(1, a)
  env(0.66, b)
  env(0.3, a)
  c.fillStyle = 'rgba(255,240,206,0.34)'
  c.beginPath()
  c.ellipse(x - 4 * k, y - 5 * k, 2.4 * k, 3.4 * k, 0.5, 0, TAU)
  c.fill()
  if (fire > 0) {
    c.fillStyle = `rgba(255,214,120,${(fire * 0.6).toFixed(2)})`
    c.beginPath()
    c.ellipse(x, y + 4 * k, 3.4 * k, 6 * k, 0, 0, TAU)
    c.fill()
    shape(c, [x - 0.8 * k, y + 11.4 * k, x, y + (11 - 4 * fire) * k, x + 0.8 * k, y + 11.4 * k], '#fff0b0')
  }
  c.fillStyle = '#7c5054'
  c.fillRect(x - 1.4 * k, y + 11.6 * k, 2.8 * k, 2.2 * k)
}

/** black-necked crane on a thermal: broad flat wings with fingered black tips, heading s; `bank` tilts it */
function mountainCrane(c: Ctx, x: number, y: number, k: number, s: number, bank: number) {
  const p = (...v: number[]) => v.map((n, i) => (i % 2 ? y + (n + v[i - 1] * bank * 0.12) * k : x + n * s * k))
  shape(c, p(-3, 0, -7, 0.5, -6.6, 1.2, -2.6, 1.2), '#3c3850')
  for (const d of [-1, 1]) {
    shape(c, p(2, -0.4, d * 3.6 + 0.6, -4 - bank * d, d * 8.4, -5 - bank * d * 2, d * 7.4 - 0.6, -2.2 - bank * d * 2, d * 3.4 - 0.6, -0.2, -2, 0.8), d > 0 ? '#f0f0f4' : '#ccccdc')
    shape(c, p(d * 7.8, -5 - bank * d * 2, d * 11.6, -5.6 - bank * d * 2.6, d * 9.4, -4 - bank * d * 2.3, d * 11, -3.4 - bank * d * 2.4, d * 8.8, -2.8 - bank * d * 2, d * 9.4, -1.8 - bank * d * 2, d * 6.4, -1.8 - bank * d * 2), '#3c3850')
  }
  shape(c, p(-3.4, 0, 0, -1, 3.4, -0.4, 3, 0.9, -1, 1.2), '#f4f4f4')
  shape(c, p(3, -0.5, 7.6, -0.9, 7.6, 0, 3, 0.6), '#3c3850')
  shape(c, p(7.4, -1.2, 8.6, -1.1, 10.6, -0.2, 7.4, 0.1), '#c85048')
}

/** hoopoe in bounding flight, heading s: striped round wings, folded crest */
function hoopoe(c: Ctx, x: number, y: number, k: number, s: number, f: number, shut: boolean) {
  const p = (...v: number[]) => v.map((n, i) => (i % 2 ? y + n * k : x + n * s * k))
  shape(c, p(-2.6, 0, -6.6, 0.4, -6.4, 1.6, -2.4, 1.1), '#3c3044')
  shape(c, p(-4.4, 0.2, -5.2, 0.3, -5, 1.5, -4.2, 1.4), '#fff4e0')
  shape(c, p(-3, 0.2, 0, -1.3, 3, -1, 3.2, 0.6, 0, 1.6), '#f0a878')
  shape(c, p(2.6, -1.4, 4.8, -1, 4.6, 0.3, 2.6, 0.5), '#f4b488')
  shape(c, p(3.4, -1.2, 1, -2.6, 0.4, -2, 2.6, -0.8), '#f09060')
  shape(c, p(4.6, -0.7, 8, 0.4, 4.6, 0.1), '#4c3c50')
  if (shut) return shape(c, p(1.6, -0.8, -3.6, -0.2, -2, 0.9, 1, 0.6), '#3c3044')
  const w = (a: number, b: number, col: string) => shape(c, p(1.8 - a * 0.5, -a * f, -2.4 - a * 0.3, -a * f, -3 - b * 0.4, -b * f, 1.4 - b * 0.7, -b * f), col)
  w(0, 1.6, '#f0a878')
  w(1.6, 2.7, '#3c3044')
  w(2.7, 3.7, '#fff4e0')
  w(3.7, 4.9, '#3c3044')
  w(4.9, 5.7, '#fff4e0')
  w(5.7, 6.6, '#3c3044')
}

/** black kite from below on a slow wheel: long bent wings, shallow forked tail */
function harbourKite(c: Ctx, x: number, y: number, k: number, a: number, roll: number) {
  c.save()
  c.translate(x, y)
  c.rotate(Math.cos(a) * 0.36)
  c.scale((Math.sin(a) > 0 ? -1 : 1) * k, k * (0.62 + roll * 0.2))
  shape(c, [-2, 0, -6.4, -1.6, -5.4, 0, -6.4, 1.8, -2, 1], '#644c58')
  for (const d of [-1, 1]) {
    shape(c, [2, d * 0.4, 2.6, d * 4, 0.4, d * 9, -2.4, d * 11, -2.2, d * 6, -1.6, d * 0.4], d < 0 ? '#74586c' : '#5c4454')
    shape(c, [1.2, d * 5.6, 0.4, d * 8, -1.4, d * 8.4, -0.6, d * 5.6], '#d0a898')
  }
  shape(c, [-3, 0, 0, -1.3, 4, -0.9, 5.4, 0.2, 4, 1, 0, 1.4], '#846470')
  shape(c, [5, -0.2, 6.4, 0.5, 5, 0.7], '#f0b85c')
  c.restore()
}

/** giant flying squirrel on the glide, heading right: a square of russet skin, white cheek, long level tail */
function glider(c: Ctx, x: number, y: number, k: number, tilt: number, flutter: number) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(k, k)
  shape(c, [-5, -0.8, -14, -1.6 + flutter, -16.4, -0.3 + flutter, -14, 0.9 + flutter, -5, 0.9], '#a8644c')
  shape(c, [-6, -3.6, 0, -2.6, 5.6, -4.4, 6.4, -3.4, 4.4, 0, 5.4, 3.8, 0, 3.4 + flutter * 0.5, -6.6, 4.4, -5.4, 0.4], '#c8805c')
  shape(c, [-4.6, 1.2, 0, 0.8, 4, 1, 4.4, 3, 0, 2.6, -5, 3.4], '#fce4c4')
  shape(c, [-5, -0.6, 0, -1.6, 5, -1.6, 5, 0.8, 0, 1.2], '#a8644c')
  c.fillStyle = '#c07858'
  c.beginPath()
  c.ellipse(6.4, -0.6, 2.4, 2, 0, 0, TAU)
  c.fill()
  c.fillStyle = '#fff0dc'
  c.fillRect(6.4, -0.2, 1.8, 1.1)
  c.fillStyle = '#30202c'
  c.fillRect(6.9, -1.3, 1, 1)
  shape(c, [4.8, -2, 5, -3.8, 6.2, -2.4], '#a8644c')
  c.restore()
}

const AIR: Partial<Record<CityKey, (c: Ctx, v: AirView) => void>> = {
  paro: (c, { W, H, cx, t, box }) => {
    // cranes gaining height over the valley: two easy circles, one bird cutting across
    for (let i = 0; i < 6; i++) {
      const g = i < 4 ? 0 : 1
      const a = t * (g ? 0.3 : 0.36) + i * (g ? 3.1 : 1.57)
      const ox = wrap(W * (g ? 0.82 : 0.3) - cx * 0.08 + Math.sin(t * 0.07 + g) * 14, W, 60)
      const x = ox + Math.cos(a) * (g ? 26 : 40)
      const y = H * (g ? 0.15 : 0.2) + Math.sin(a) * 9 + (i % 2) * 5
      const k = 0.96 + Math.sin(a) * 0.18
      mountainCrane(c, x, y, k, Math.sin(a) > 0 ? -1 : 1, Math.cos(a) * 0.6)
      box(x - 15, y - 12, 30, 18)
    }
    // juniper smoke from the valley hearths: three thin threads that lean and unravel
    for (let i = 0; i < 3; i++) {
      const x0 = wrap(W * (0.18 + i * 0.36) - cx * 0.16, W, 40)
      const y0 = H * 0.74
      // each thread is one ribbon in two soft widths, so no bead shows
      for (const w of [1, 0.55]) {
        const l: number[] = []
        const r: number[] = []
        for (let k = 0; k <= 14; k++) {
          const u = k / 14
          const x = x0 + u * u * 34 + Math.sin(u * 7 + i * 2 - t * 0.7) * 5 * u
          const q = (0.8 + u * 6 + Math.sin(u * 11 - t * 0.9 + i) * u * 1.6) * w * (1 - u ** 5)
          l.push(x - q, y0 - u * H * 0.36)
          r.unshift(x + q, y0 - u * H * 0.36)
        }
        shape(c, [...l, ...r], 'rgba(244,246,250,0.11)')
      }
      box(x0 - 12, y0 - H * 0.36 - 10, 66, H * 0.36 + 16)
    }
  },
  siraz: (c, { W, H, cx, t, box }) => {
    // hoopoes crossing from tree to tree: three beats up, wings shut, a long dip
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? -1 : 1
      const x = wrap(i * 137 + 60 + s * t * (15 + i * 2) - cx * 0.14, W, 20)
      const u = (((t * 0.8 + i * 0.37) % 1) + 1) % 1
      const y = H * (0.24 + (i % 3) * 0.09) - Math.sin(u * Math.PI) * 8 + Math.sin(t * 0.3 + i) * 4
      hoopoe(c, x, y, 1.1, s, Math.cos(u * Math.PI * 6), u > 0.55)
      box(x - 11, y - 9, 22, 18)
    }
    // orange blossom let go in pairs, spinning round each other as it sinks
    for (let i = 0; i < 9; i++) {
      const u = (((t * 0.05 + i / 9) % 1) + 1) % 1
      const x0 = wrap(i * 67 + t * 4 - cx * 0.36, W, 10)
      const y0 = H * (0.26 + u * 0.5)
      const fade = Math.min(1, u * 6, (1 - u) * 6)
      for (const d of [0, Math.PI]) {
        const a = t * 1.7 + i + d
        const x = x0 + Math.cos(a) * 3.4
        const y = y0 + Math.sin(a) * 1.8
        c.fillStyle = `rgba(255,252,236,${fade.toFixed(2)})`
        for (let q = 0; q < 5; q++) c.fillRect(x + Math.cos(a + q * 1.257) * 1.1 - 0.55, y + Math.sin(a + q * 1.257) * 0.9 - 0.45, 1.2, 1)
        c.fillStyle = `rgba(252,196,88,${fade.toFixed(2)})`
        c.fillRect(x - 0.35, y - 0.35, 0.8, 0.8)
      }
      box(x0 - 6, y0 - 4, 12, 8)
    }
  },
  mumbai: (c, { W, H, cx, t, box }) => {
    // the monsoon shelf: a rolling hem of cloud high up, dragging slanted curtains of rain over the bay
    // each tone is one merged shape: the billows never show their overlaps
    const n = Math.ceil((W + 120) / 38)
    for (const [d, r, col] of [[9, 13, 'rgba(255,214,186,0.2)'], [4, 14, 'rgba(120,108,156,0.26)'], [-4, 13, 'rgba(88,80,128,0.3)']] as const) {
      c.fillStyle = col
      c.beginPath()
      for (let i = 0; i < n; i++) {
        const x = wrap(i * 38 + t * 2.4 + d * 2 - cx * 0.05, n * 38 - 120, 60)
        const y = H * 0.02 + d + Math.sin(t * 0.24 + i * 1.3) * 2.4 + (i % 3) * 3
        c.moveTo(x + 34, y)
        c.ellipse(x, y, 34 + (i % 4) * 5, r + (i % 2) * 4, 0, 0, TAU)
      }
      c.fill()
    }
    box(0, 0, W, H * 0.02 + 38)
    for (let i = 0; i < 3; i++) {
      const x = wrap(i * 190 + 70 + t * 5 - cx * 0.07, W, 70)
      const y0 = H * 0.08
      const y1 = H * 0.6
      for (let k = 0; k < 5; k++) shape(c, [x - 30 + k * 11, y0, x - 16 + k * 11, y0, x - 42 + k * 11 + Math.sin(t * 0.7 + k) * 2, y1 - (k % 2) * 16, x - 54 + k * 11 + Math.sin(t * 0.7 + k) * 2, y1 - (k % 2) * 16], 'rgba(116,112,160,0.07)')
      box(x - 60, y0, 100, y1 - y0)
    }
    // kites wheeling over the harbour ahead of the rain
    for (let i = 0; i < 5; i++) {
      const s = i % 2 ? -1 : 1
      const a = t * (0.42 + (i % 3) * 0.06) * s + i * 1.7
      const ox = wrap(i * 113 + 50 + t * 1.6 - cx * 0.11, W, 50)
      const x = ox + Math.cos(a) * 24
      const y = H * (0.2 + (i % 3) * 0.07) + Math.sin(a) * 7
      harbourKite(c, x, y, 0.72 + (i % 3) * 0.14, a * s, Math.cos(a))
      box(x - 13, y - 11, 26, 22)
    }
  },
  nara: (c, { W, H, cx, t, box }) => {
    // flying squirrels: long shallow glides between the cedars, a flare before landing, then a rest out of sight
    for (let i = 0; i < 2; i++) {
      const u = ((((t + 3) * 0.13 + i * 0.5) % 1) + 1) % 1
      if (u > 0.72) continue
      const m = u / 0.72
      const x0 = wrap(i * W * 0.52 + 20 - cx * 0.14, W, 20)
      const x = x0 + m * W * 0.4
      const flare = Math.max(0, m - 0.86) / 0.14
      const y = H * (0.17 + i * 0.07) + m * m * H * 0.24 - flare * flare * 9
      const k = 1.1 * Math.min(1, m * 14, (1 - m) * 14)
      glider(c, x, y, k, 0.16 + m * 0.24 - flare * 1, Math.sin(t * 15) * 0.5)
      box(x - 20, y - 14, 34, 26)
    }
    // fireflies waking in the shade: each breathes on its own slow count
    for (let i = 0; i < 18; i++) {
      const x = wrap(i * 41 + Math.sin(t * 0.5 + i * 1.7) * 12 - cx * 0.3, W, 8)
      const y = H * (0.5 + ((i * 29) % 40) / 100) + Math.cos(t * 0.62 + i * 2.3) * 7
      const g = Math.max(0, Math.sin(t * 1.1 + i * 1.9))
      if (g < 0.06) continue
      c.fillStyle = `rgba(232,252,132,${(g * 0.22).toFixed(3)})`
      c.beginPath()
      c.arc(x, y, 3.8, 0, TAU)
      c.fill()
      c.fillStyle = `rgba(255,255,206,${(g * 0.95).toFixed(3)})`
      c.beginPath()
      c.arc(x, y, 1, 0, TAU)
      c.fill()
      box(x - 4, y - 4, 8, 8)
    }
  },
  merida: (c, { W, H, cx, t, box }) => {
    // cave swallows winding up out of the well in a slow open column, near side bright, far side dim
    const ox = wrap(W * 0.44 - cx * 0.1, W, 60)
    for (let i = 0; i < 15; i++) {
      const u = (((t * 0.07 + i / 15) % 1) + 1) % 1
      const a = u * 13 + i * 0.5
      const r = 12 + u * 44
      const x = ox + Math.cos(a) * r
      const y = H * (0.6 - u * 0.5) + Math.sin(a) * r * 0.2
      const near = Math.sin(a) > 0
      const s = Math.sin(a) > 0 ? -1 : 1
      const f = Math.sin(t * 13 + i * 1.7)
      const k = (near ? 1.35 : 0.95) * Math.min(1, u * 8, (1 - u) * 8)
      shape(c, [x + s * 3.4 * k, y, x, y - 1 * k, x - s * 1.6 * k, y - (3.4 * f + 1.4) * k, x - s * 1.8 * k, y - 0.4 * k, x - s * 4 * k, y - 1.2 * k, x - s * 2.8 * k, y + 0.2 * k, x - s * 4 * k, y + 1.3 * k, x, y + 1 * k], near ? '#4c4464' : '#94809c')
      c.fillStyle = '#f0a070'
      c.fillRect(x + s * 1.8 * k - 0.6, y - 0.1, 1.2 * k, 0.9 * k)
      box(x - 7, y - 8, 14, 14)
    }
  },
  bogota: (c, { W, H, cx, t, box }) => {
    // moor fog climbing the hill: tongues that swell, rise and thin out
    for (let i = 0; i < 8; i++) {
      const u = (((t * 0.035 + i * 0.37) % 1) + 1) % 1
      const x = wrap(i * 83 + t * 3 - cx * (0.1 + (i % 3) * 0.04), W, 90)
      const y = H * (0.52 - u * 0.3) + (i % 3) * 7
      const w = 34 + u * 40 + (i % 3) * 8
      c.fillStyle = `rgba(240,248,244,${(0.13 * Math.sin(u * Math.PI)).toFixed(3)})`
      for (const [q, h, d] of [[1, 8, 0], [0.76, 6.4, -4], [0.5, 5, 3], [0.3, 9, -9]] as const) {
        c.beginPath()
        c.ellipse(x + d * 1.6, y + d * 0.4, w * q, h, -0.12, 0, TAU)
        c.fill()
      }
      box(x - w - 8, y - 18, w * 2 + 16, 32)
    }
    // two swordbills: hang still, then dart to the next flower
    for (let i = 0; i < 2; i++) {
      const q = t * 0.42 + i * 0.5
      const n = Math.floor(q)
      const e = Math.min(1, (q - n) * 5)
      const m = e * e * (3 - 2 * e)
      const at = (j: number) => [((((j * 71 + i * 127) % 200) + 200) % 200) / 200, ((((j * 47 + i * 31) % 90) + 90) % 90) / 90] as const
      const [ax, ay] = at(n - 1)
      const [bx, by] = at(n)
      const x = W * (0.12 + 0.76 * (ax + (bx - ax) * m))
      const y = H * (0.2 + 0.26 * (ay + (by - ay) * m)) + Math.sin(t * 3 + i) * 1.2
      swordbill(c, x, y, bx >= ax ? 1 : -1, t + i)
      box(x - 11, y - 8, 22, 14)
    }
  },
  albuquerque: (c, { W, H, cx, t, box }) => {
    // festival balloons: low ones drift one way, high ones the other, burners answering each other
    const HUES = [['#e8604c', '#fce0a0'], ['#3ca4a8', '#fff0cc'], ['#9464b0', '#fcc054'], ['#f09440', '#e8506c'], ['#4c84b8', '#fcd468']] as const
    for (let i = 0; i < 5; i++) {
      const high = i % 2
      const k = 0.55 + ((i * 3) % 5) * 0.13
      const x = wrap(i * 113 + 40 + t * (high ? -3.2 : 2.6) * k - cx * 0.06 * k, W, 30)
      const y = H * (high ? 0.13 : 0.31) + (i % 3) * 7 + Math.sin(t * 0.32 + i * 1.8) * 5
      const fire = Math.max(0, Math.sin(t * 0.9 + i * 2.3) - 0.72) * 3.4
      farBalloon(c, x, y, k, HUES[i][0], HUES[i][1], fire && fire * (0.86 + Math.sin(t * 17 + i) * 0.14))
      box(x - 10 * k - 1, y - 12 * k, 20 * k + 2, 27 * k)
    }
  },
  selanik: (c, { W, H, cx, t, box }) => {
    // one loose line of flamingos, wing beats passing down the row
    const hx = wrap(W * 0.6 + t * 17 - cx * 0.12, W, 160)
    const hy = H * 0.19 + Math.sin(t * 0.22) * 5
    for (let i = 0; i < 7; i++) {
      const x = hx - i * 23
      const y = hy + i * 3.4 + (i % 2) * 3 + Math.sin(t * 0.9 - i * 0.7) * 2.6
      const k = 0.86 + (i % 3) * 0.08
      if (x < -16 || x > W + 16) continue
      flamingo(c, x, y, k, t * 5.4 - i * 0.62)
      box(x - 11, y - 8, 23, 16)
    }
    // sesame off the morning rings, carried up and along by the breeze
    for (let i = 0; i < 16; i++) {
      const x = wrap(i * 53 + t * (15 + (i % 4) * 5) - cx * 0.42, W, 8)
      const y = H * (0.3 + ((i * 37) % 44) / 100) + Math.sin(t * 1.3 + i * 1.9) * 7
      c.save()
      c.translate(x, y)
      c.rotate(t * 1.6 + i)
      c.fillStyle = i % 3 ? '#fff0c4' : '#f0bc74'
      c.beginPath()
      c.ellipse(0, 0, 1.25, 0.7, 0, 0, TAU)
      c.fill()
      c.restore()
      box(x - 2, y - 2, 4, 4)
    }
  },
  mostar: (c, { W, H, cx, t, box }) => {
    // two bands of swifts on long looping paths: fast along the straights, banking at the ends
    const ox = wrap(W * 0.56 - cx * 0.1, W, 90)
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? -1 : 1
      const u = t * (0.62 + (i % 3) * 0.05) * s + i * 0.44 + (i % 2) * 2.4
      const rx = 96 + (i % 3) * 16
      const ry = 22 + (i % 4) * 5
      const x = ox + Math.sin(u) * rx
      const y = H * 0.24 + Math.sin(u * 2) * ry
      const a = Math.atan2(Math.cos(u * 2) * 2 * ry * s, Math.cos(u) * rx * s)
      if (x < -10 || x > W + 10) continue
      swift(c, x, y, 0.72 + (i % 3) * 0.1, a, t * 15 + i * 2)
      box(x - 9, y - 9, 18, 18)
    }
  },
  brugge: (c, { W, H, cx, t, box }) => {
    // the skein: a lopsided V that breathes
    const hx = W - wrap(W * 0.42 + t * 14 + cx * 0.12, W, 130)
    const hy = H * 0.15 + Math.sin(t * 0.19) * 5
    for (let i = 0; i < 11; i++) {
      const arm = i % 2 ? 1 : -1
      const n = Math.ceil(i / 2)
      const x = hx + n * 12 + Math.sin(t * 0.5 + i) * 1.4
      const y = hy + n * (arm > 0 ? 5 : -2.8) + Math.sin(t * 0.7 + i * 1.3) * 1.2
      if (x < -10 || x > W + 10) continue
      gooseAt(c, x, y, 0.82, t * 6.4 - n * 0.7 - (arm > 0 ? 0.4 : 0))
      box(x - 8, y - 6, 14, 12)
    }
    // canal mist: long flat banks sliding two ways at the foot of the houses
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 97 + t * (i % 2 ? 5 : -4) - cx * (0.24 + (i % 3) * 0.05), W, 90)
      const y = H * (0.56 + (i % 3) * 0.06) + Math.sin(t * 0.3 + i) * 2
      const w = 62 + (i % 3) * 18
      // overlapping puffs of unequal length on a flat foot: no single outline to read as a disc
      c.fillStyle = 'rgba(255,244,216,0.055)'
      for (const [d, q, h, up] of [[0, 1, 3.4, 0], [-0.3, 0.62, 5.6, -1.6], [0.34, 0.56, 4.8, -1], [0.08, 0.7, 2.6, 0.6], [-0.44, 0.4, 3.6, -0.6], [0.16, 0.36, 7, -2.6], [0.52, 0.34, 2.8, 0.4], [-0.1, 0.3, 4.2, -0.8]] as const) {
        c.beginPath()
        c.ellipse(x + d * w, y + up, w * q, h, 0, 0, TAU)
        c.fill()
      }
      box(x - w - 1, y - 10, w * 2 + 2, 16)
    }
  },
}

/** paints the city's own sky life; false when it has none */
export function drawCityAir(c: Ctx, city: CityKey, v: AirView): boolean {
  const f = AIR[city]
  f?.(c, v)
  return !!f
}
