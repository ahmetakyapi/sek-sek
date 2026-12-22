/**
 * Light beam and seesaw drawing (vector, painted look: dark-warm outline of the fill's own colour, soft volume, light from the
 * upper left). Everything is drawn per frame from the clock (no Math.random), only for tiles inside the view.
 * Units: one tile is 16 units; every function takes the context already scaled so that 1 unit = `sc` pixels.
 */
import type { BeamMirror, Seesaw } from './sim'

const BRASS = '#b0772e'
const BRASS_DARK = '#4a2e14'
const BRASS_LIGHT = '#e8b866'
const GLASS = '#cfe6e4'
const GLASS_DARK = '#4f7773'
const AMBER = '255,196,96'
const PALE = '255,246,214'

/** start a tile drawing at pixel (x, y) with scale sc */
function begin(c: CanvasRenderingContext2D, x: number, y: number, sc: number) {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineCap = 'round'
  c.lineJoin = 'round'
}

function rrect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, line: string) {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
  c.fillStyle = fill
  c.fill()
  c.lineWidth = 0.7
  c.strokeStyle = line
  c.stroke()
}

function disc(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
}

/** a soft glow: stacked translucent discs (no gradient, no blur: cheap and painted-looking) */
function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  for (let i = 0; i < 3; i++) disc(c, x, y, r * (1 - i * 0.3), `rgba(${rgb},${(a * (0.4 + i * 0.3)).toFixed(3)})`)
}

/** lamp block: a brass lantern whose lens faces the beam direction (0 right, 2 left) */
export function drawBeamLamp(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, dir: number) {
  begin(c, x, y, sc)
  const f = dir === 0 ? 1 : -1
  rrect(c, 0.6, 0.8, 14.8, 14.4, 2.6, BRASS, BRASS_DARK)
  // top-left rim light and a darker lower band
  c.fillStyle = 'rgba(255,226,160,0.5)'
  c.fillRect(2, 1.7, 11, 1.1)
  c.fillStyle = 'rgba(70,40,16,0.28)'
  c.fillRect(1.6, 12.4, 12.8, 2.2)
  // rivets
  for (const [rx, ry] of [[3, 4], [13, 4], [3, 12], [13, 12]]) disc(c, rx, ry, 0.7, BRASS_DARK)
  // lens on the emitting side
  const lx = 8 + f * 3.4
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.1)
  glow(c, lx, 8, 6 + pulse * 0.8, AMBER, 0.34)
  disc(c, lx, 8, 3.7, BRASS_DARK)
  disc(c, lx, 8, 3, `rgb(${AMBER})`)
  disc(c, lx - 0.5, 7.4, 1.5, `rgb(${PALE})`)
  c.restore()
}

/** mirror: a brass ring with a glass plate that turns; `m.turn` (1 -> 0) is the quick quarter turn after landing */
export function drawBeamMirror(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, m: BeamMirror) {
  begin(c, x, y, sc)
  // pedestal block
  rrect(c, 0.6, 0.8, 14.8, 14.4, 3, '#7a5a38', BRASS_DARK)
  c.fillStyle = 'rgba(255,226,170,0.35)'
  c.fillRect(2, 1.7, 11, 1)
  // ring
  c.beginPath()
  c.arc(8, 8, 5.6, 0, Math.PI * 2)
  c.fillStyle = '#1f2f31'
  c.fill()
  c.lineWidth = 1
  c.strokeStyle = BRASS_LIGHT
  c.stroke()
  const base = m.slash ? -Math.PI / 4 : Math.PI / 4
  const ang = base + (m.slash ? 1 : -1) * (Math.PI / 2) * m.turn * m.turn
  c.save()
  c.translate(8, 8)
  c.rotate(ang)
  // the plate is seen edge-on: a long pale bar with a darker back and a travelling glint
  rrect(c, -5.2, -1.15, 10.4, 2.3, 1.1, GLASS, GLASS_DARK)
  const glint = ((t * 0.55) % 1) * 12 - 6
  if (m.turn === 0 && glint > -4.6 && glint < 4.6) {
    c.fillStyle = 'rgba(255,255,255,0.85)'
    c.fillRect(glint - 0.6, -0.8, 1.2, 1.1)
  }
  c.restore()
  // landing cue: a small down chevron pair above the top edge (tells that it turns when stepped on)
  c.strokeStyle = 'rgba(255,240,200,0.55)'
  c.lineWidth = 0.7
  c.beginPath()
  c.moveTo(6.4, 1.2)
  c.lineTo(8, 2.6)
  c.lineTo(9.6, 1.2)
  c.stroke()
  c.restore()
}

/** receiver: a dark socket that wakes up (glow, rays) while a beam reaches it */
export function drawBeamReceiver(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, lit: boolean) {
  begin(c, x, y, sc)
  rrect(c, 0.6, 0.8, 14.8, 14.4, 2.6, lit ? '#8a6a3a' : '#5d5448', BRASS_DARK)
  c.fillStyle = 'rgba(255,226,170,0.3)'
  c.fillRect(2, 1.7, 11, 1)
  if (lit) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4)
    glow(c, 8, 8, 8.6 + pulse, AMBER, 0.4)
    c.strokeStyle = `rgba(${PALE},0.7)`
    c.lineWidth = 0.8
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.4
      c.beginPath()
      c.moveTo(8 + Math.cos(a) * 4.8, 8 + Math.sin(a) * 4.8)
      c.lineTo(8 + Math.cos(a) * (6.4 + pulse), 8 + Math.sin(a) * (6.4 + pulse))
      c.stroke()
    }
    disc(c, 8, 8, 3.8, `rgb(${AMBER})`)
    disc(c, 7.4, 7.3, 1.7, `rgb(${PALE})`)
  } else {
    disc(c, 8, 8, 4.2, '#2b2a2a')
    c.lineWidth = 0.8
    c.strokeStyle = BRASS_LIGHT
    c.beginPath()
    c.arc(8, 8, 4.2, 0, Math.PI * 2)
    c.stroke()
    disc(c, 7, 7, 1, 'rgba(255,255,255,0.22)')
  }
  c.restore()
}

/** gate cell: shut = a curtain of light bars (shimmer), open = faint rails with end caps; `top`/`bottom`: gate cell above/below */
export function drawBeamGate(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, open: boolean, above: boolean, below: boolean, seed: number) {
  begin(c, x, y, sc)
  if (open) {
    c.fillStyle = 'rgba(255,230,170,0.22)'
    for (const bx of [3.2, 8, 12.8]) c.fillRect(bx - 0.4, 0, 0.8, 16)
    if (!above) disc(c, 8, 1.4, 1.4, 'rgba(232,184,102,0.7)')
    if (!below) disc(c, 8, 14.6, 1.4, 'rgba(232,184,102,0.7)')
  } else {
    for (let i = 0; i < 3; i++) {
      const bx = 3.2 + i * 4.8
      const sh = 0.5 + 0.5 * Math.sin(t * 2.4 + seed * 1.7 + i * 1.3)
      rrect(c, bx - 1.3, -0.2, 2.6, 16.4, 1.1, `rgba(176,119,46,${(0.8 + sh * 0.15).toFixed(2)})`, BRASS_DARK)
      c.fillStyle = `rgba(255,236,190,${(0.35 + sh * 0.35).toFixed(2)})`
      c.fillRect(bx - 0.8, 0, 0.6, 16)
    }
    if (!above) rrect(c, 0.8, -0.2, 14.4, 2.6, 1.2, BRASS, BRASS_DARK)
    if (!below) rrect(c, 0.8, 13.6, 14.4, 2.6, 1.2, BRASS, BRASS_DARK)
  }
  c.restore()
}

/**
 * One traced beam (world pixel points): soft outer glow, warm body, pale core and slow sparks that travel along the path.
 * `cx`, `cy`: view origin; points are in world pixels.
 */
export function drawBeamRay(c: CanvasRenderingContext2D, cx: number, cy: number, sc: number, t: number, path: number[], seed: number) {
  if (path.length < 4) return
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const pass = (width: number, style: string) => {
    c.beginPath()
    c.moveTo((path[0] - cx) * sc, (path[1] - cy) * sc)
    for (let i = 2; i < path.length; i += 2) c.lineTo((path[i] - cx) * sc, (path[i + 1] - cy) * sc)
    c.lineWidth = width * sc
    c.strokeStyle = style
    c.stroke()
  }
  const flick = 0.94 + 0.06 * Math.sin(t * 7 + seed)
  pass(10, `rgba(${AMBER},${(0.13 * flick).toFixed(3)})`)
  pass(6, `rgba(${AMBER},${(0.26 * flick).toFixed(3)})`)
  pass(3, `rgba(255,214,140,${(0.7 * flick).toFixed(3)})`)
  pass(1.3, `rgba(${PALE},0.95)`)
  // sparks: one every 22 px along the whole path, drifting with the clock
  let run = 0
  const off = (t * 26 + seed * 7) % 22
  for (let i = 2; i < path.length; i += 2) {
    const x0 = path[i - 2]
    const y0 = path[i - 1]
    const dx = path[i] - x0
    const dy = path[i + 1] - y0
    const len = Math.hypot(dx, dy)
    if (len === 0) continue
    for (let d = (22 - ((run + off) % 22)) % 22; d < len; d += 22) {
      const k = d / len
      const tw = 0.5 + 0.5 * Math.sin(t * 5 + (run + d) * 0.31)
      c.fillStyle = `rgba(${PALE},${(0.35 + tw * 0.5).toFixed(2)})`
      c.beginPath()
      c.arc((x0 + dx * k - cx) * sc, (y0 + dy * k - cy) * sc, (0.7 + tw * 0.5) * sc, 0, Math.PI * 2)
      c.fill()
    }
    run += len
  }
  c.restore()
}

/** glow where the beam bends (mirror centres) */
export function drawBeamBend(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number) {
  begin(c, x, y, sc)
  glow(c, 0, 0, 5 + 0.6 * Math.sin(t * 5), AMBER, 0.28)
  c.restore()
}

/**
 * Seesaw (drawn once per seesaw): flat boards on both halves (they are flat one-way platforms), the high one on a trestle,
 * a stone fulcrum with a hinge bolt. `ease` (0..1) is the quick settle after a tip, `creak` (0..1) the soft-tip warning.
 * x, y: pixel of the pivot tile's top-left corner (the written row).
 */
export function drawSeesaw(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, see: Seesaw, ease: number, creak: number, circus = false) {
  begin(c, x, y, sc)
  // fulcrum: a wedge of dark stone with a warm top edge
  c.beginPath()
  c.moveTo(0.6, 16)
  c.lineTo(3.4, 3.2)
  c.lineTo(12.6, 3.2)
  c.lineTo(15.4, 16)
  c.closePath()
  c.fillStyle = circus ? '#2f8a94' : '#6d6a63'
  c.fill()
  c.lineWidth = 0.7
  c.strokeStyle = circus ? '#12363e' : '#2c2a27'
  c.stroke()
  c.fillStyle = 'rgba(255,236,190,0.4)'
  c.fillRect(3.6, 3.4, 8.8, 1.1)
  c.fillStyle = 'rgba(40,40,60,0.2)'
  c.beginPath()
  c.moveTo(8, 4.4)
  c.lineTo(15, 16)
  c.lineTo(8, 16)
  c.closePath()
  c.fill()
  for (const half of [0, 1] as const) {
    const cells = see.halves[half]
    if (!cells.length) continue
    const dir = half === 0 ? -1 : 1
    const low = see.state === half
    // the half that just rose is drawn a little low and settles; the one that sank a little high
    const lift = low ? -ease * 16 : ease * 16
    const top = (low ? 0 : -16) + lift
    const shake = creak > 0 && !low ? Math.sin(t * 60) * 0.35 * creak : 0
    const bx = dir < 0 ? -cells.length * 16 : 16
    const bw = cells.length * 16
    // trestle under the high half: two posts down to the pivot's row
    if (!low) {
      const px = dir < 0 ? -1.6 : 17.6
      c.fillStyle = '#5b4126'
      c.fillRect(px - 1.2, top + 4, 2.4, 16 - top - 4)
      c.fillStyle = 'rgba(255,226,170,0.25)'
      c.fillRect(px - 1.2, top + 4, 0.7, 16 - top - 4)
    }
    // board
    c.save()
    c.translate(shake, 0)
    // a slight tilt (the collision stays flat: at most about 2 px at the outer end) so the two boards read as one seesaw
    c.translate(bx + bw / 2, top + 2.5)
    c.rotate(0.08 * (dir < 0 ? 1 : -1) * (low ? -1 : 1))
    c.translate(-(bx + bw / 2), -(top + 2.5))
    rrect(c, bx, top, bw, 5, 1.6, circus ? '#d8384c' : '#c28a4a', circus ? '#5a1428' : '#5a3a1c')
    if (circus) {
      // acrobats' teeterboard: gold stripes and a padded end
      c.fillStyle = '#ffd45a'
      for (let q = 5; q < bw - 4; q += 8) c.fillRect(bx + q, top + 1.7, 3, 1.7)
      rrect(c, dir < 0 ? bx : bx + bw - 7, top - 0.2, 7, 2.2, 1, '#fff0d0', '#5a1428')
    }
    c.fillStyle = 'rgba(255,230,170,0.5)'
    c.fillRect(bx + 1.4, top + 0.7, bw - 2.8, 0.9)
    c.fillStyle = 'rgba(80,46,20,0.25)'
    c.fillRect(bx + 1.2, top + 3.4, bw - 2.4, 1)
    for (let i = 0; i < cells.length; i++) {
      const nx = bx + i * 16 + 8
      disc(c, nx, top + 2.5, 0.6, '#5a3a1c')
    }
    // weight cue on the high half: small chevrons pointing down while it creaks
    if (!low && creak > 0) {
      c.strokeStyle = `rgba(${AMBER},${(0.5 + 0.5 * Math.sin(t * 18)).toFixed(2)})`
      c.lineWidth = 0.9
      const mx = bx + bw / 2
      c.beginPath()
      c.moveTo(mx - 2, top - 4)
      c.lineTo(mx, top - 2)
      c.lineTo(mx + 2, top - 4)
      c.stroke()
    }
    c.restore()
  }
  // hinge bolt on the fulcrum
  disc(c, 8, 6.6, 1.6, BRASS_LIGHT)
  disc(c, 8, 6.6, 0.8, BRASS_DARK)
  c.restore()
}
