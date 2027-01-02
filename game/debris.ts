/**
 * Tumbling pieces that break off something solid: what a boss is made of (bolts, stone chips, splinters, tufts, feathers, glaze shards,
 * crumbs), the tile that gives way underfoot, and the ground a hard landing throws up. Vector shapes in world pixels on the main canvas.
 * Each piece spins, bounces once or twice on the floor it was thrown above, rests and fades. Display only: the simulation never reads it.
 */
type C = CanvasRenderingContext2D
export type Stuff = 'metal' | 'stone' | 'wood' | 'fur' | 'feather' | 'glaze' | 'bake' | 'paint' | 'blade' | 'snow'

export interface Chip {
  stuff: Stuff
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  spin: number
  size: number
  life: number
  /** floor height (world px); the piece bounces there */
  floor: number
  color: string
  edge: string
  /** shape variant 0..1 */
  k: number
}

/** how a material flies: gravity and air drag (1/s), bounce, seconds alive, size in px */
const MANNER: Record<Stuff, { grav: number; drag: number; bounce: number; life: number; size: number }> = {
  metal: { grav: 560, drag: 0.3, bounce: 0.48, life: 1, size: 2.6 },
  stone: { grav: 620, drag: 0.2, bounce: 0.3, life: 1, size: 3.2 },
  wood: { grav: 500, drag: 0.6, bounce: 0.34, life: 1, size: 3.6 },
  fur: { grav: 120, drag: 3.4, bounce: 0, life: 1.2, size: 3 },
  feather: { grav: 90, drag: 3.2, bounce: 0, life: 1.5, size: 4 },
  glaze: { grav: 560, drag: 0.3, bounce: 0.38, life: 1, size: 3 },
  bake: { grav: 520, drag: 0.8, bounce: 0.22, life: 0.9, size: 2.6 },
  paint: { grav: 320, drag: 1.6, bounce: 0.1, life: 0.8, size: 2.6 },
  blade: { grav: 200, drag: 2.6, bounce: 0, life: 0.8, size: 2.6 },
  snow: { grav: 380, drag: 1.6, bounce: 0, life: 0.7, size: 2.2 },
}
/** pieces alive at once; the oldest go first */
export const CHIP_MAX = 90
const FADE = 0.35
const rnd = Math.random

/** Throws `n` pieces from (x, y) in a fan around `up` (radians, -PI/2 is straight up). `tones`: pairs of body and edge colour. */
export function throwChips(list: Chip[], stuff: Stuff, x: number, y: number, n: number, speed: number, floor: number, tones: readonly (readonly [string, string])[], up = -Math.PI / 2, fan = 2.5, scale = 1) {
  const m = MANNER[stuff]
  for (let i = 0; i < n; i++) {
    const a = up + ((i + rnd()) / n - 0.5) * fan
    const v = speed * (0.55 + rnd() * 0.6)
    const [color, edge] = tones[i % tones.length]
    list.push({ stuff, x: x + Math.cos(a) * 4, y: y + Math.sin(a) * 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: rnd() * 6.28, spin: (rnd() - 0.5) * (m.drag > 2 ? 7 : 22), size: m.size * scale * (0.7 + rnd() * 0.6), life: m.life * (0.8 + rnd() * 0.35), floor: Math.max(floor, y + 1), color, edge, k: rnd() })
  }
  if (list.length > CHIP_MAX) list.splice(0, list.length - CHIP_MAX)
}

/** Advances every piece and drops the spent ones, in place. Drag is exponential, so the path does not depend on the frame rate. */
export function stepChips(list: Chip[], dt: number) {
  let live = 0
  for (const q of list) {
    q.life -= dt
    if (q.life <= 0) continue
    const m = MANNER[q.stuff]
    const keep = Math.exp(-m.drag * dt)
    q.vx *= keep
    q.vy = (q.vy + m.grav * dt) * keep
    q.x += q.vx * dt
    q.y += q.vy * dt
    q.rot += q.spin * dt
    if (q.y > q.floor && q.vy > 0) {
      q.y = q.floor
      q.vy = q.vy > 40 ? -q.vy * m.bounce : 0
      q.vx *= 0.55
      q.spin *= 0.4
    }
    list[live++] = q
  }
  list.length = live
}

function outline(c: C, q: Chip) {
  const s = q.size
  const e = 0.35 + q.k * 0.3
  c.beginPath()
  switch (q.stuff) {
    case 'metal':
      // hex nut or a bent strip
      if (q.k < 0.5) for (let i = 0; i < 6; i++) c.lineTo(Math.cos((i * Math.PI) / 3) * s * 0.62, Math.sin((i * Math.PI) / 3) * s * 0.62)
      else c.rect(-s * 0.9, -s * 0.24, s * 1.8, s * 0.48)
      break
    case 'wood':
      c.moveTo(-s, -s * 0.16)
      c.lineTo(s * 0.5, -s * 0.34)
      c.lineTo(s * 1.1, 0)
      c.lineTo(s * 0.3, s * 0.3)
      c.lineTo(-s * 0.8, s * 0.2)
      break
    case 'feather':
      c.moveTo(-s, 0)
      c.quadraticCurveTo(-s * 0.1, -s * 0.62, s, -s * 0.06)
      c.quadraticCurveTo(0, s * 0.42, -s, 0)
      break
    case 'fur':
    case 'blade':
      c.moveTo(-s * 0.8, s * 0.3)
      c.quadraticCurveTo(-s * 0.1, -s * 0.5, s, -s * 0.24)
      c.quadraticCurveTo(0, -s * 0.06, -s * 0.5, s * 0.46)
      break
    case 'glaze':
      c.moveTo(-s * 0.7, -s * 0.4)
      c.lineTo(s * e * 1.6, -s * 0.5)
      c.lineTo(s * 0.5, s * 0.62)
      break
    case 'snow':
    case 'paint':
      c.ellipse(0, 0, s * 0.62, s * (0.44 + q.k * 0.12), 0, 0, Math.PI * 2)
      break
    default:
      c.moveTo(-s * 0.66, -s * e * 0.7)
      c.lineTo(s * 0.1, -s * 0.6)
      c.lineTo(s * 0.7, -s * 0.1)
      c.lineTo(s * 0.34, s * 0.56)
      c.lineTo(-s * 0.56, s * e)
  }
  c.closePath()
}

/** Draws in world coordinates (the caller sets the transform). Body, a thin warm edge in its own dark tone, and one lit side. */
export function drawChips(c: C, list: readonly Chip[]) {
  if (!list.length) return
  c.save()
  c.lineJoin = 'round'
  c.lineWidth = 0.6
  for (const q of list) {
    c.save()
    c.globalAlpha = Math.min(1, q.life / FADE)
    c.translate(q.x, q.y - q.size * 0.3)
    c.rotate(q.rot)
    // feathers and tufts rock as they sink
    if (MANNER[q.stuff].drag > 2) c.scale(1, 0.6 + 0.4 * Math.cos(q.life * 9 + q.k * 6))
    outline(c, q)
    c.fillStyle = q.color
    c.fill()
    c.strokeStyle = q.edge
    c.stroke()
    if (q.stuff === 'metal' || q.stuff === 'glaze' || q.stuff === 'stone') {
      c.fillStyle = q.stuff === 'stone' ? 'rgba(255,240,214,0.28)' : 'rgba(255,255,255,0.62)'
      c.fillRect(-q.size * 0.4, -q.size * 0.3, q.size * 0.62, q.size * 0.2)
    }
    c.restore()
  }
  c.restore()
}

/** `#rrggbb` scaled towards black by `k` with a warm bias: the painted edge of a piece. */
export function edgeTone(r: number, g: number, b: number, k = 0.48): string {
  return `rgb(${Math.round(r * k + 10)},${Math.round(g * k + 4)},${Math.round(b * k)})`
}

/**
 * The `n` strongest colours of a small RGBA picture as body/edge pairs: pixels are binned coarsely, near-black ink and see-through edges are
 * skipped, and bins close to one already chosen are passed over.
 */
export function mainTones(px: Uint8ClampedArray | readonly number[], n = 3): [string, string][] {
  const bins = new Map<number, [number, number, number, number]>()
  for (let i = 0; i + 3 < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]]
    if (px[i + 3] < 200 || r + g + b < 150) continue
    const k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5)
    const q = bins.get(k)
    if (q) [q[0], q[1], q[2], q[3]] = [q[0] + r, q[1] + g, q[2] + b, q[3] + 1]
    else bins.set(k, [r, g, b, 1])
  }
  const picked: [number, number, number][] = []
  for (const [r, g, b, count] of [...bins.values()].sort((p, q) => q[3] - p[3])) {
    const c: [number, number, number] = [r / count, g / count, b / count]
    if (picked.every((q) => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]) > 60)) picked.push(c)
    if (picked.length === n) break
  }
  return picked.map(([r, g, b]) => [`rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`, edgeTone(r, g, b)])
}
