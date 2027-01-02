/**
 * Mechanic tiles in the painted language: rhythm and colour blocks, key door, square gate, updraft, waterfall, freezing water,
 * tide pools, poison, rail boards, the whirling tray, floating islands, dancers and pressure plates. They used to be drawn in
 * the one-pixel-per-world-pixel front buffer and showed as coarse squares; now they sit on the main canvas at screen resolution.
 *
 * Units are world pixels: the caller sets the transform to (scale, camera). Outline is the fill's own dark tone, the light comes
 * from the upper left, there is no per-frame gradient, filter or Math.random. Anything that does not change shape is painted
 * once per scale into a small canvas (`stamp`). Colours, directions and solid/open states are the rule of each mechanic: keep them.
 */
import type { Ctx } from './art'
import { fillCaustics } from './waterLight'
import { cb, cbc } from './colorBlind'
import { BLOCK_A, BLOCK_B, BOSS_GATE, DOOR, EMPTY, FROST_CYCLE, ICE, ONEWAY, RHYTHM, RHYTHM_A, RHYTHM_B, SWIM, TIDE_CYCLE, WATER, tideFill, tidePhase, type World } from './sim'
import { T, type CityKey } from './types'

/** what is on screen: camera corner and size (world pixels), pixels per world pixel, drawing clock (0 when motion is reduced) */
export interface View {
  x: number
  y: number
  w: number
  h: number
  sc: number
  t: number
  still: boolean
}

const TAU = Math.PI * 2
const SEA = ['#5cc4cf', '#3fa9b8', '#a8eef2']
const POISON = ['#a6e04a', '#4c8a2e', '#eaff9e']

const cache = new Map<string, HTMLCanvasElement>()
/** GPU sıfırlanınca hazır parçaların içi silinir: `recover` hepsini bırakır */
export const dropMechCache = () => cache.clear()
let cacheScale = 0

/** draws a still piece: painted once per scale, then only copied, on whole screen pixels. `pad`: room for outline and shadow */
function stamp(c: Ctx, v: View, key: string, x: number, y: number, w: number, h: number, pad: number, paint: (g: Ctx) => void) {
  const sc = v.sc
  if (typeof document === 'undefined') {
    c.save()
    c.translate(x, y)
    paint(c)
    c.restore()
    return
  }
  if (cacheScale !== sc) {
    cache.clear()
    cacheScale = sc
  }
  let cv = cache.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = Math.ceil((w + pad * 2) * sc)
    cv.height = Math.ceil((h + pad * 2) * sc)
    const g = cv.getContext('2d')!
    g.scale(sc, sc)
    g.translate(pad, pad)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    paint(g)
    if (cache.size > 160) cache.delete(cache.keys().next().value!)
    cache.set(key, cv)
  }
  c.drawImage(cv, px(v, x - pad), px(v, y - pad), cv.width / sc, cv.height / sc)
}

/** nearest screen pixel: neighbouring translucent fills neither overlap nor leave a seam */
const px = (v: View, n: number) => Math.round(n * v.sc) / v.sc

function fill(c: Ctx, v: View, x: number, y: number, w: number, h: number, col: string | CanvasGradient) {
  const x0 = px(v, x)
  const y0 = px(v, y)
  c.fillStyle = col
  c.fillRect(x0, y0, px(v, x + w) - x0, px(v, y + h) - y0)
}

function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, col: string, line?: string, lw = 0.8) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = col
  c.fill()
  if (!line) return
  c.strokeStyle = line
  c.lineWidth = lw
  c.stroke()
}

function oval(c: Ctx, x: number, y: number, rx: number, ry: number, col: string) {
  c.beginPath()
  c.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), 0, 0, TAU)
  c.fillStyle = col
  c.fill()
}

function line(c: Ctx, pts: number[], w: number, col: string) {
  c.beginPath()
  c.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}

/** adds an ellipse to the current path (many puffs, one fill) */
function addOval(c: Ctx, x: number, y: number, rx: number, ry: number) {
  c.moveTo(x + rx, y)
  c.ellipse(x, y, rx, ry, 0, 0, TAU)
}

function hash(a: number, b: number) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return (h ^ (h >>> 16)) >>> 0
}

/** first and last tile column / row on screen */
function span(v: View, w: World, margin = 1): [number, number, number, number] {
  return [
    Math.max(0, Math.floor(v.x / T) - margin),
    Math.min(w.cols - 1, Math.ceil((v.x + v.w) / T) + margin),
    Math.max(0, Math.floor(v.y / T) - margin),
    Math.min(w.rows - 1, Math.ceil((v.y + v.h) / T) + margin),
  ]
}

// ── blocks, door, gate ──────────────────────────────────────────────────────

/** a block that is not there now: dashed rounded frame in its colour over a thin dark one, so it reads on any backdrop */
function ghost(g: Ctx, col: string, soon: boolean) {
  g.beginPath()
  g.roundRect(1, 1, 14, 14, 2.6)
  g.globalAlpha = soon ? 0.26 : 0.14
  g.fillStyle = col
  g.fill()
  g.globalAlpha = 0.55
  g.strokeStyle = '#2a1a2c'
  g.lineWidth = 2.1
  g.setLineDash([2.9, 2.5])
  g.stroke()
  g.globalAlpha = 1
  g.strokeStyle = mix(col, '#fff6e2', 0.28)
  g.lineWidth = 1.25
  g.stroke()
  g.setLineDash([])
}

/** the body of a solid block: glazed, softly domed, lit from the upper left */
function slab(g: Ctx, col: string, deep: string) {
  box(g, 0.5, 0.5, 15, 15, 2.6, col, mix(deep, '#1c1020', 0.42), 0.9)
  g.save()
  g.beginPath()
  g.roundRect(0.9, 0.9, 14.2, 14.2, 2.3)
  g.clip()
  // domed face: warm light at the upper left, the block's own deep tone at the lower right (painted once, then stamped)
  const dome = g.createRadialGradient(5, 4, 0.5, 7, 7, 13)
  dome.addColorStop(0, mix(col, '#fff6dc', 0.5))
  dome.addColorStop(0.45, col)
  dome.addColorStop(1, mix(deep, col, 0.2))
  g.fillStyle = dome
  g.fillRect(0, 0, 16, 16)
  // mottled glaze and a few worn chips, so a row of blocks is not flat colour
  for (let k = 0; k < 16; k++) {
    const h = hash(k * 5 + 1, k * 11 + 3)
    oval(g, h % 16, (h >> 4) % 16, 0.5 + ((h >> 8) % 4) * 0.3, 0.4 + ((h >> 10) % 3) * 0.2, k % 3 ? 'rgba(60,20,44,0.09)' : 'rgba(255,248,224,0.16)')
  }
  // bevel: bright top and left edge, shaded bottom and right edge
  for (const [pts, col] of [
    [[14.6, 1.4, 16, 0, 16, 16, 0, 16, 1.4, 14.2, 14.6, 14.2], 'rgba(44,12,40,0.3)'],
    [[1.6, 14, 0, 16, 0, 0, 16, 0, 14.4, 1.9, 1.6, 1.9], 'rgba(255,250,226,0.42)'],
  ] as const) {
    g.beginPath()
    for (let k = 0; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1])
    g.closePath()
    g.fillStyle = col
    g.fill()
  }
  line(g, [2.4, 1.3, 6.2, 1.3], 0.8, 'rgba(255,255,246,0.85)')
  g.restore()
}

/** colour blind sign of the switch blocks: A circle, B triangle */
function blockSign(g: Ctx, isA: boolean, solid: boolean) {
  g.fillStyle = solid ? '#14121f' : 'rgba(255,255,255,0.7)'
  g.beginPath()
  if (isA) g.arc(8, 8, 2.7, 0, TAU)
  else {
    g.moveTo(8, 5)
    g.lineTo(11.2, 10.6)
    g.lineTo(4.8, 10.6)
    g.closePath()
  }
  g.fill()
}

/** the crest on a woven block: A a stepped sun, B a stepped cross; same colours and beat dial as the plain drum block */
function brocade(g: Ctx, a: boolean, col: string, deep: string) {
  for (const y of [2.6, 12.4]) for (let k = 0; k < 6; k++) box(g, 1.8 + k * 2.2, y, 1.2, 1.2, 0.2, k % 2 ? '#ffe08a' : mix(deep, '#5a1a4a', 0.4))
  line(g, [1.6, 1.7, 14.4, 1.7], 0.6, '#ffe08a')
  line(g, [1.6, 14.6, 14.4, 14.6], 0.6, '#ffe08a')
  if (a) for (let k = 0; k < 8; k++) {
    const q = (k / 8) * TAU
    line(g, [8.1 + Math.cos(q) * 4.8, 8.2 + Math.sin(q) * 4.8, 8.1 + Math.cos(q) * 6, 8.2 + Math.sin(q) * 6], 1.1, '#ffe08a')
  }
  else for (const [dx, dy] of [[-5.6, 0], [5.6, 0]] as const) box(g, 7 + dx, 7.2 + dy, 2.2, 2.2, 0.3, '#ffe08a')
  oval(g, 8.1, 8.3, 4.2, 4.2, mix(deep, col, 0.15))
}

/** the memorial's fire bowl (Ulan Batur): iron rim, a tongue of flame in the block's own colour behind the dial */
function fireBowl(g: Ctx, col: string, deep: string) {
  box(g, 1.6, 10.6, 12.8, 3.4, 1.4, mix(deep, '#241c2c', 0.55))
  line(g, [2.4, 11.2, 13.4, 11.2], 0.6, 'rgba(255,240,214,0.5)')
  g.fillStyle = mix(col, '#fff2c0', 0.55)
  for (const [x, h] of [[4.4, 5], [8.1, 8.4], [11.8, 5]] as const) {
    g.beginPath()
    g.moveTo(x - 2.2, 10.6)
    g.quadraticCurveTo(x - 2.4, 10.6 - h * 0.6, x + 0.3, 10.6 - h)
    g.quadraticCurveTo(x + 2.6, 10.6 - h * 0.5, x + 2.2, 10.6)
    g.fill()
  }
  oval(g, 8.1, 8.3, 4.2, 4.2, deep)
}

/** Binondo's paper lanterns: A round with curved ribs, B a square frame with straight panes; gilded caps on both */
function paperLantern(g: Ctx, a: boolean, col: string, deep: string) {
  const paper = mix(col, '#fff4d0', 0.35)
  g.fillStyle = mix(deep, '#2a1420', 0.55)
  g.fillRect(1.2, 1.2, 13.6, 13.6)
  if (a) {
    oval(g, 8, 8.2, 6.4, 5.6, deep)
    oval(g, 7.8, 8, 5.9, 5.2, paper)
    for (const q of [2, 4.4]) {
      g.beginPath()
      g.ellipse(8, 8.2, q, 5.4, 0, 0, TAU)
      g.lineWidth = 0.6
      g.strokeStyle = deep
      g.stroke()
    }
  } else {
    box(g, 2.6, 2.8, 10.8, 10.8, 0.4, paper, deep, 0.8)
    for (const q of [5.4, 10.6]) line(g, [q, 3, q, 13.4], 0.7, deep)
    line(g, [2.8, 8.2, 13.2, 8.2], 0.7, deep)
  }
  for (const y of [1, 13.4]) box(g, 5, y, 6, 1.7, 0.4, '#ffd45a')
  oval(g, 8.1, 8.3, 4.2, 4.2, deep)
}

/** Oslo's opera stage: velvet folds that run on from tile to tile, so a column reads as one long curtain; gilded braid on both edges */
function velvet(g: Ctx, a: boolean) {
  const cloth = a ? '#b5304a' : '#22708a'
  const dark = mix(cloth, '#1a0f1e', 0.5)
  g.fillStyle = cloth
  g.fillRect(0, 0, T, T)
  for (const [x, w] of [[1.6, 2], [5.4, 2.4], [9.6, 2.2], [13, 1.8]] as const) {
    g.fillStyle = dark
    g.fillRect(x, 0, w * 0.55, T)
    g.fillStyle = mix(cloth, '#ffe2c8', 0.3)
    g.fillRect(x + w * 0.95, 0, w * 0.4, T)
  }
  for (const x of [0, T - 1.1]) {
    g.fillStyle = '#e8b84a'
    g.fillRect(x, 0, 1.1, T)
    g.fillStyle = '#9a6a24'
    for (const y of [1, 5, 9, 13]) g.fillRect(x, y, 1.1, 1.2)
  }
  oval(g, 8.1, 8.3, 4.6, 4.6, dark)
}

/** Bern: bloğun üstünde saat sütunundaki gibi bir kadran; kalan süre dilimi küçülür, dünya durunca akrep de durur */
function clockFace(c: Ctx, x: number, y: number, left: number, deep: string, alpha: number) {
  const was = c.globalAlpha
  c.globalAlpha = was * alpha
  oval(c, x, y, 5.6, 5.6, deep)
  oval(c, x, y, 4.7, 4.7, '#fff6e2')
  const m = (1 - left) * Math.PI * 2 - Math.PI / 2
  c.fillStyle = '#f2b13c'
  c.beginPath()
  c.moveTo(x, y)
  c.arc(x, y, 4.1, m, Math.PI * 1.5)
  c.fill()
  c.strokeStyle = '#3a2440'
  c.lineWidth = 1.1
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x + Math.cos(m) * 4, y + Math.sin(m) * 4)
  c.stroke()
  c.globalAlpha = was
}

/** Gion'un kâğıt feneri (tabela "fener" der): koyu ahşap çerçevede ışıyan washi, tepede ve altta lake başlık */
function andon(g: Ctx, col: string, deep: string) {
  box(g, 2.4, 2.8, 11.2, 10.6, 1, mix(deep, '#1c1020', 0.45))
  box(g, 3.2, 3.6, 9.6, 9, 0.6, mix(col, '#fff4d0', 0.35))
  oval(g, 8, 8.2, 3.8, 3.8, mix(col, '#fff8dc', 0.7))
  for (const x of [5.6, 10.4]) line(g, [x, 3.6, x, 12.6], 0.6, mix(deep, '#1c1020', 0.3))
  for (const y of [6.6, 9.8]) line(g, [3.2, y, 12.8, y], 0.5, mix(deep, '#1c1020', 0.15))
}

function rhythmBlock(c: Ctx, v: View, w: World, t: number, x: number, y: number) {
  const a = t === RHYTHM_A
  const col = a ? '#ff9a7a' : '#5ad6c6'
  const deep = a ? '#b8503a' : '#2a8a7e'
  const left = RHYTHM.half - (w.clock % RHYTHM.half)
  if (!w.rhythmOn(t)) {
    const soon = left < RHYTHM.warn
    stamp(c, v, `rg${a}${soon}`, x, y, T, T, 1, (g) => ghost(g, col, soon))
    if (w.level.city === 'bern' || w.level.city === 'jaipur') clockFace(c, x + 8, y + 8, left / RHYTHM.half, deep, 0.6)
    return
  }
  // about to go: it blinks but stays readable as solid ground until the very end (the coming team is only an outline)
  const fade = left < RHYTHM.warn && (v.still || Math.floor(left * 12) % 2 === 0)
  c.globalAlpha = fade ? (v.still ? 0.62 : 0.72) : 1
  const city = w.level.city
  stamp(c, v, `rb${a}${city}`, x, y, T, T, 1, (g) => {
    if (city === 'oslo') return velvet(g, a)
    slab(g, col, deep)
    if (city === 'lapaz') return brocade(g, a, col, deep)
    if (city === 'ulanbator') return fireBowl(g, col, deep)
    if (city === 'manila') return paperLantern(g, a, col, deep)
    if (city === 'kyoto') return andon(g, col, deep)
    // sunken drum skin: the beat shrinks on it
    oval(g, 8, 8.2, 4.9, 4.9, mix(deep, '#1c1020', 0.2))
    oval(g, 8.2, 8.5, 4.3, 4.3, deep)
  })
  const k = left / RHYTHM.half
  // Bern'in saati, Jaipur'un güneş saati: kalan süre kadranda
  if (city === 'bern' || city === 'jaipur') {
    clockFace(c, x + 8, y + 8, k, deep, 1)
    c.globalAlpha = 1
    return
  }
  oval(c, x + 8.1, y + 8.3, 3.9 * k, 3.9 * k, 'rgba(255,246,226,0.78)')
  c.globalAlpha = 1
}

/** düğmeli blokların iki rengi [yüz, koyu]; şehrin kendi çifti renk görme kipinde devreye girmez */
const BLOCK_COLORS: Partial<Record<string, [[string, string], [string, string]]>> = {
  bangkok: [['#eebc3e', '#b07a1a'], ['#d8443c', '#8a1e22']],
  pekin: [['#d8443c', '#8a1e22'], ['#eebc3e', '#b07a1a']],
}
function blockColor(city: string, a: boolean): [string, string] {
  const own = cb.mode === 'yok' ? BLOCK_COLORS[city]?.[a ? 0 : 1] : undefined
  return own ?? [cbc(a ? '#e8794a' : '#4aa8e0'), cbc(a ? '#c8582a' : '#2a7ab0')]
}

export type BlockSkin = 'shadow' | 'daynight' | undefined

function switchBlock(c: Ctx, v: View, w: World, t: number, x: number, y: number, skin: BlockSkin) {
  const a = t === BLOCK_A
  const solid = a ? !w.switchOn : w.switchOn
  // shadow play: curtain and silhouette; day and night: sun stone and moon stone
  const own = blockColor(w.level.city, a)
  const col = skin === 'shadow' ? (a ? '#f0dca8' : '#3a2a44') : skin === 'daynight' ? (a ? '#f2c14e' : '#8ab4e8') : own[0]
  const deep = skin === 'shadow' ? (a ? '#c8ac6c' : '#1e1426') : skin === 'daynight' ? (a ? '#c8922a' : '#4a6ea8') : own[1]
  stamp(c, v, `sw${w.level.city === 'pekin'}${a}${solid}${skin}${col}${cb.mode !== 'yok'}`, x, y, T, T, 1, (g) => {
    if (!solid) ghost(g, skin === 'shadow' && !a ? '#8a72a0' : col, false)
    else {
      slab(g, col, deep)
      // carved panel
      box(g, 3.1, 3.1, 9.8, 9.8, 1.8, deep)
      box(g, 3.9, 4, 8.8, 8.7, 1.5, mix(col, deep, 0.28))
      line(g, [4.6, 4.7, 11.4, 4.7], 0.7, 'rgba(255,250,225,0.38)')
      if (skin === 'shadow') box(g, 5.4, 5.4, 5.4, 5.4, 1, deep)
      // Beijing'in kâğıt feneri (tabela "fener" der): taşın ortasında yanan fener, altın kapaklar
      if (w.level.city === 'pekin') {
        box(g, 3.1, 3.1, 9.9, 9.8, 1.6, mix(deep, '#1c1020', 0.35))
        oval(g, 8.1, 8.1, 4.5, 3.4, mix(col, '#fff4d0', 0.25))
        oval(g, 8.1, 8.1, 2.2, 2.9, mix(col, '#fff4d0', 0.65))
        for (const q of [1.2, 3]) {
          g.beginPath()
          g.ellipse(8.1, 8.1, q, 3.4, 0, 0, TAU)
          g.lineWidth = 0.5
          g.strokeStyle = deep
          g.stroke()
        }
        for (const q of [3.9, 11]) box(g, 6.2, q, 3.8, 1.2, 0.3, '#ffe9a8')
        line(g, [8.1, 12.2, 8.1, 12.9], 0.7, '#ffe9a8')
      }
      if (skin === 'daynight') {
        oval(g, 8.2, 8.4, 3.1, 3.1, a ? '#fff4c8' : '#e8f0ff')
        if (!a) oval(g, 9.8, 7.4, 2.7, 2.7, mix(col, deep, 0.28))
      }
    }
    // colour blind modes: a second sign beside the colour
    if (cb.mode !== 'yok' && !skin) blockSign(g, a, solid)
  })
}

function doorTile(c: Ctx, v: View, x: number, y: number, open: boolean, top: boolean, bottom: boolean) {
  if (open) {
    // unlocked: only a faint warm frame stays
    fill(c, v, x + 2, y, 12, T, 'rgba(200,138,58,0.13)')
    return
  }
  stamp(c, v, `dr${top}${bottom}`, x, y, T, T, 1, (g) => {
    const y0 = top ? 0.4 : -0.2
    const h = (bottom ? 15.6 : 16.2) - y0
    g.fillStyle = '#3e2314'
    g.fillRect(0.6, y0, 14.8, h)
    for (let i = 0; i < 3; i++) {
      const bx = 1.4 + i * 4.5
      g.fillStyle = ['#94602f', '#87552a', '#7a4a25'][i]
      g.fillRect(bx, y0, 4.1, h)
      g.fillStyle = 'rgba(255,220,160,0.3)'
      g.fillRect(bx, y0, 0.8, h)
      line(g, [bx + 2.3, y0 + 1, bx + 2, y0 + 6, bx + 2.6, y0 + h - 1], 0.35, 'rgba(50,24,12,0.45)')
    }
    // iron band with round nails
    box(g, 0.4, 5.6, 15.2, 2.6, 0.8, '#4e4858', '#2a2434', 0.5)
    line(g, [1.2, 6.3, 14.6, 6.3], 0.5, 'rgba(220,216,236,0.5)')
    for (const nx of [3.4, 8, 12.5]) oval(g, nx, 7, 0.7, 0.7, '#8e889c')
    if (!top) return
    line(g, [0.8, 0.8, 15.2, 0.8], 0.9, '#5c3820')
    box(g, 4.4, 8.6, 7.2, 6.2, 1.4, '#f2c14e', '#7e5416', 0.7)
    line(g, [5.6, 9.6, 10, 9.6], 0.7, '#ffe9a6')
    oval(g, 8, 11.1, 1.15, 1.15, '#2c1a14')
    g.fillStyle = '#2c1a14'
    g.beginPath()
    g.moveTo(8, 11)
    g.lineTo(8.9, 13.6)
    g.lineTo(7.1, 13.6)
    g.fill()
  })
}

/** square gate: round iron bars, a riveted cross rail; the lowest tile ends in spear points */
function gateTile(c: Ctx, v: View, x: number, y: number, bottom: boolean) {
  stamp(c, v, `gt${bottom}`, x, y, T, T, 0, (g) => {
    g.fillStyle = 'rgba(18,12,26,0.42)'
    g.fillRect(0, 0, T, T)
    const end = bottom ? 12.6 : 16
    for (const bx of [2.7, 8, 13.3]) {
      g.fillStyle = '#2b2736'
      g.fillRect(bx - 1.6, 0, 3.2, end)
      g.fillStyle = '#5c5768'
      g.fillRect(bx - 1.1, 0, 2, end)
      g.fillStyle = '#a8a3b6'
      g.fillRect(bx - 0.9, 0, 0.7, end)
      if (!bottom) continue
      g.beginPath()
      g.moveTo(bx - 2, end - 0.4)
      g.lineTo(bx + 2, end - 0.4)
      g.lineTo(bx, 16)
      g.closePath()
      g.fillStyle = '#6c6678'
      g.fill()
      g.strokeStyle = '#2b2736'
      g.lineWidth = 0.6
      g.stroke()
    }
    g.fillStyle = '#2b2736'
    g.fillRect(0, 5.2, T, 3)
    g.fillStyle = '#6c6678'
    g.fillRect(0, 5.7, T, 1.8)
    g.fillStyle = '#b0abbe'
    g.fillRect(0, 5.7, T, 0.6)
    for (const bx of [2.7, 8, 13.3]) oval(g, bx, 6.7, 0.85, 0.85, '#d2cde0')
  })
}

/** columns of these tiles that touch the top of the map go on up to the sky: the sim treats them as solid there too */
const SKY_PILLAR = new Set<number>([BLOCK_A, BLOCK_B, RHYTHM_A, RHYTHM_B, DOOR, BOSS_GATE])

/** every tile that changes while playing and is not terrain */
export function drawSwitchTiles(c: Ctx, v: View, w: World, skin: BlockSkin) {
  const [x0, x1] = span(v, w)
  const y0 = Math.min(0, Math.floor(v.y / T))
  const y1 = Math.min(w.rows - 1, Math.ceil((v.y + v.h) / T))
  const pillar = (tx: number) => {
    const t = w.raw(tx, 0)
    return SKY_PILLAR.has(t) && w.raw(tx, 1) === t && w.raw(tx, 2) === t ? t : EMPTY
  }
  for (let ty = Math.max(y0, Math.floor(v.y / T)); ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++) {
      const t = ty < 0 ? pillar(tx) : w.tile(tx, ty)
      if (t === EMPTY) continue
      const x = tx * T
      const y = ty * T
      if (t === DOOR) doorTile(c, v, x, y, w.doorPassable, ty === 0 || (ty > 0 && w.tile(tx, ty - 1) !== DOOR), ty >= 0 && w.tile(tx, ty + 1) !== DOOR)
      else if (t === BOSS_GATE && w.isSolid(tx, ty)) gateTile(c, v, x, y, ty >= 0 && w.tile(tx, ty + 1) !== BOSS_GATE)
      else if (t === RHYTHM_A || t === RHYTHM_B) rhythmBlock(c, v, w, t, x, y)
      else if (t === BLOCK_A || t === BLOCK_B) switchBlock(c, v, w, t, x, y, skin)
    }
}

/** Bangkok'un gongu: plakanın ardında ahşap askı ve pirinç disk; çalınca disk yana savrulur */
function gongStand(c: Ctx, v: View, x: number, y: number, col: string, down: boolean) {
  stamp(c, v, `gong${col}${down}`, x, y, 24, 28, 1, (g) => {
    for (const px of [2.6, 19.8]) box(g, px, 3, 1.8, 24, 0.6, '#8a4a2c', '#4a2418', 0.5)
    box(g, 0.6, 1.4, 22.8, 2.4, 1, '#a85c34', '#4a2418', 0.5)
    const dx = down ? 1.6 : 0
    line(g, [9 , 3.8, 9 + dx, 7], 0.5, '#e8d8b0')
    line(g, [15, 3.8, 15 + dx, 7], 0.5, '#e8d8b0')
    oval(g, 12 + dx, 13.4, 7.2, 7.2, '#6a4210')
    oval(g, 12 + dx, 13.2, 6.5, 6.5, '#d8a038')
    oval(g, 11.6 + dx, 12.8, 5, 5, '#f0c860')
    oval(g, 12 + dx, 13.2, 2.4, 2.4, col)
  })
}

export function drawPlates(c: Ctx, v: View, w: World) {
  const col = blockColor(w.level.city, !w.switchOn)[0]
  const gong = w.level.city === 'bangkok'
  for (const p of w.plates) {
    if (p.x + 16 < v.x || p.x - 2 > v.x + v.w || p.y + 6 < v.y || p.y - 2 > v.y + v.h) continue
    const down = p.pressed
    if (gong) gongStand(c, v, p.x - 5, p.y - 24, col, down)
    stamp(c, v, `pl${col}${down}`, p.x - 1, p.y, 16, 4, 1, (g) => {
      box(g, 0.3, 2.5, 15.4, 1.6, 0.7, '#4a4258', '#241c30', 0.5)
      const top = down ? 1.9 : 0
      box(g, 1.4, top, 13.2, 3.4 - top, 1.1, col, mix(col, '#1c1020', 0.55), 0.6)
      line(g, [2.8, top + 0.65, 12.4, top + 0.65], 0.6, 'rgba(255,250,225,0.65)')
    })
  }
}

// ── moving air and falling water ────────────────────────────────────────────

/** flow streak: a hair-thin line of light with a long tapering tail, its bright end leads */
function streak(c: Ctx, v: View, x: number, y: number, up: boolean, a: number) {
  if (a <= 0.04) return
  const L = 26
  c.globalAlpha = a
  stamp(c, v, `fs${up}`, x - 2, up ? y - 2 : y - L, 4, L + 2, 1, (g) => {
    if (up) {
      g.translate(0, L + 2)
      g.scale(1, -1)
    }
    for (const [r, rgb, k] of [[1.6, up ? '176,96,40' : '20,92,130', 0.32], [0.95, up ? '255,246,214' : '250,255,255', 1]] as const) {
      const q = g.createLinearGradient(0, 0, 0, L)
      q.addColorStop(0, `rgba(${rgb},0)`)
      q.addColorStop(1, `rgba(${rgb},${k})`)
      g.beginPath()
      g.moveTo(2, 0)
      g.lineTo(2 + r, L - r)
      g.arc(2, L - r, r, 0, Math.PI)
      g.closePath()
      g.fillStyle = q
      g.fill()
    }
  })
  c.globalAlpha = 1
}

/** ripple of the flow: three nested arcs bowed the way it goes, the leading one bright, the ones behind fading away */
function ripple(c: Ctx, v: View, x: number, y: number, up: boolean, a: number) {
  if (a <= 0.04) return
  c.globalAlpha = a
  stamp(c, v, `fr${up}`, x - 8, y - 8, 16, 16, 1, (g) => {
    if (!up) {
      g.translate(0, 16)
      g.scale(1, -1)
    }
    for (let i = 2; i >= 0; i--) {
      const w = 5.4 - i * 1.1
      const oy = 5 + i * 3.4
      for (const [lw, col] of [[2.3, up ? 'rgba(150,78,34,0.4)' : 'rgba(18,84,120,0.4)'], [1.25, up ? '#fff6d6' : '#fbffff']] as const) {
        g.globalAlpha = [1, 0.5, 0.22][i]
        g.beginPath()
        g.moveTo(8 - w, oy + 2.6)
        g.quadraticCurveTo(8, oy - 3.6, 8 + w, oy + 2.6)
        g.lineWidth = lw
        g.strokeStyle = col
        g.stroke()
      }
    }
  })
  c.globalAlpha = 1
}

/**
 * Which way a column flows: thin streaks in every column and, in every other one, a small ripple bowed that way. Both fade at the ends.
 * They replaced big stacked arrows (29 Dec 2026, the user: "the arrows are far too big, show it a bit nicer").
 */
function flow(c: Ctx, v: View, tx: number, y0: number, y1: number, up: boolean, clock: number) {
  const each = (P: number, speed: number, off: number, draw: (y: number, a: number) => void) => {
    const pos = (clock * speed + off) % P
    const s = up ? -pos : pos
    for (let n = Math.floor((y0 - s) / P); n * P + s < y1 + T; n++) {
      const y = n * P + s
      if (y >= y0 && y <= y1 && y > v.y - 2 * T && y < v.y + v.h + 2 * T) draw(y, Math.min(1, (y - y0) / T, (y1 - y) / T))
    }
  }
  const h = hash(tx, 8)
  each(3 * T, up ? 52 : 96, h % (3 * T), (y, a) => streak(c, v, tx * T + 3 + (h % 11) + (up ? Math.sin(y * 0.07 + tx) * 1.4 : 0), y, up, 0.85 * a))
  if (tx % 2 === 0) each(5 * T, up ? 36 : 62, (tx * 37) % (5 * T), (y, a) => ripple(c, v, tx * T + 8, y, up, 0.95 * a))
}

/** vertical runs of a column flag on screen: calls run(tx, top row, last row) */
function runs(v: View, w: World, has: (tx: number, ty: number) => boolean, run: (tx: number, a: number, b: number) => void) {
  const [x0, x1, y0, y1] = span(v, w)
  for (let tx = x0; tx <= x1; tx++)
    for (let ty = y0; ty <= y1; ty++) {
      if (!has(tx, ty)) continue
      let a = ty
      while (a > 0 && has(tx, a - 1)) a--
      while (ty + 1 < w.rows && has(tx, ty + 1)) ty++
      run(tx, a, ty)
    }
}

/**
 * Thin air (an updraft one row high, Baku): a level stream that carries only the small traveller. A slim cool band with pale streaks running
 * along it, a curl at each end and a feather riding on top: light things float here. Fainter for the big one, who falls through.
 */
function thinAir(c: Ctx, x0: number, x1: number, y: number, t: number, holds: boolean) {
  const W = x1 - x0
  c.globalAlpha = holds ? 1 : 0.86
  box(c, x0 + 0.5, y + 3, W - 1, 10.4, 5.2, 'rgba(16,62,104,0.5)')
  box(c, x0 + 2, y + 4.4, W - 4, 7.4, 3.7, holds ? 'rgba(150,236,250,0.62)' : 'rgba(150,226,244,0.46)')
  // streaks: each lane slides along the band and bows gently
  const P = 46
  const wave = (px: number, k: number) => y + 5.4 + k * 2.7 + Math.sin(px * 0.1 - t * 2.2) * 0.8
  for (let k = 0; k < 3; k++) {
    const s = (t * (30 + k * 9) + k * 19) % P
    for (let n = Math.floor(x0 / P) - 1; n * P + s < x1; n++) {
      const a = Math.max(x0 + 4, n * P + s)
      const b = Math.min(x1 - 4, n * P + s + 30)
      if (b - a < 5) continue
      const pts: number[] = []
      for (let q = a; q < b; q += 5) pts.push(q, wave(q, k))
      pts.push(b, wave(b, k))
      line(c, pts, k === 1 ? 1.7 : 1.1, '#fbffff')
    }
  }
  // the wind's curl, closing each end
  for (const [ex, s] of [[x0 + 5, -1], [x1 - 5, 1]] as const) {
    const pts: number[] = []
    for (let q = 0; q <= 9; q++) {
      const a = Math.PI / 2 - q * 0.52
      const r = 4.6 - q * 0.34
      pts.push(ex + s * Math.cos(a) * r, y + 5.6 + Math.sin(a) * r)
    }
    line(c, pts, 3, 'rgba(16,62,104,0.6)')
    line(c, pts, 1.5, '#fbffff')
  }
  // a feather lies on the stream and drifts from end to end
  const f = 0.5 + 0.5 * Math.sin(t * 0.5 + x0)
  const fx = x0 + 11 + f * (W - 22)
  const fy = y + 1 + Math.sin(t * 2.1 + x0) * 1.2
  c.save()
  c.translate(fx, fy)
  c.rotate(-0.2 + Math.sin(t * 1.4 + x0) * 0.16)
  oval(c, 0, 0, 5, 1.9, '#7c5a50')
  oval(c, -0.1, -0.2, 4.3, 1.3, '#fff4dc')
  line(c, [-6.6, 0.8, 3.4, -0.3], 0.6, '#7c5a50')
  c.restore()
  c.globalAlpha = 1
}

/**
 * Updraft: a warm amber column with soft edges, curling air ribbons, streaks that climb, dust and a feather now and then. It is
 * born from a glowing slot and melts away in puffs at the top. Warm against the cool waterfall: up and down never look alike.
 */
export function drawUpdraft(c: Ctx, v: View, w: World, clock: number, mist = false) {
  // cloud-forest mist (Bogotá) and Niagara spray (Toronto): milky green-white body and rolling puffs, the same streaks
  const body = mist ? '214,240,222' : '255,184,92'
  const rim = mist ? '246,255,248' : '255,224,156'
  const t = v.still ? 0 : clock
  const lift = (tx: number, ty: number) => w.isLift(tx, ty)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const thin = (tx: number, ty: number) => lift(tx, ty) && !lift(tx, ty - 1) && !lift(tx, ty + 1)
  const first = Math.max(0, Math.floor(v.x / T) - 1)
  runs(v, w, lift, (tx, a, b) => {
    if (a === b) {
      // drawn once per stream, by its first column on screen
      if (tx > first && thin(tx - 1, a)) return
      let l = tx
      let r = tx
      while (thin(l - 1, a)) l--
      while (thin(r + 1, a)) r++
      return thinAir(c, l * T, (r + 1) * T, a * T, t, w.player.small)
    }
    const x = tx * T
    const y0 = a * T
    const y1 = (b + 1) * T
    const L = !w.isLift(tx - 1, b)
    const R = !w.isLift(tx + 1, b)
    for (let i = 0; i < 4; i++) fill(c, v, x, y0 + i * 4, T, 4, `rgba(${body},${(0.07 * (i + 1)).toFixed(3)})`)
    fill(c, v, x, y0 + T, T, y1 - y0 - T, `rgba(${body},0.31)`)
    // soft rims instead of a hard line
    for (const [on, s] of [[L, 1], [R, -1]] as const) {
      if (!on) continue
      const ex = s > 0 ? x : x + T
      for (const [wd, al] of [[4.4, 0.13], [2.2, 0.2], [0.8, 0.42]]) fill(c, v, s > 0 ? ex : ex - wd, y0 + 6, wd, y1 - y0 - 6, `rgba(${rim},${al})`)
    }
    // curling ribbons: a soft wide stroke and a bright thin one
    const wave = (yy: number, k: number) => x + 8 + (k ? 3.2 : -3.2) + Math.sin(yy * 0.09 - t * 3 + k * 2.4 + tx) * 3.4
    const P = 5 * T
    for (let k = 0; k < 2; k++) {
      const s = -((t * (50 + k * 14) + tx * 41 + k * 77) % P)
      for (let n = Math.floor((y0 - s) / P); n * P + s < y1; n++) {
        const h0 = Math.max(y0 + 5, n * P + s)
        const h1 = Math.min(y1 - 2, n * P + s + 38)
        if (h1 - h0 < 6 || h1 < v.y || h0 > v.y + v.h) continue
        const pts: number[] = []
        for (let yy = h0; yy <= h1; yy += 3) pts.push(wave(yy, k), yy)
        line(c, pts, 2.8, 'rgba(255,240,200,0.24)')
        line(c, pts.slice(0, Math.max(4, Math.floor(pts.length * 0.38) * 2)), 0.9, 'rgba(255,250,230,0.6)')
      }
    }
    // slow rolls of cloud climbing inside the mist
    if (mist)
      for (let k = 0; k < 3; k++) {
        const m = (t * 0.13 + k / 3 + ((tx * 7) % 10) * 0.1) % 1
        const py = y1 - m * (y1 - y0)
        oval(c, x + 8 + Math.sin(t * 0.8 + k * 2 + tx) * 4, py, 9, 5.4, `rgba(255,255,255,${(0.24 * Math.min(1, m * 5, (1 - m) * 5)).toFixed(3)})`)
      }
    // drifting feather, one per column in turn
    const f = (t * 0.32 + ((tx * 13) % 11) * 0.09) % 1
    if (tx % 2 === 0 && !v.still && !mist) {
      const fy = y1 - f * (y1 - y0)
      c.globalAlpha = Math.min(1, f * 6, (1 - f) * 6) * 0.9
      c.beginPath()
      c.ellipse(x + 8 + Math.sin(t * 2.2 + tx) * 4, fy, 2.3, 0.8, Math.sin(t * 2.2 + tx) * 0.7, 0, TAU)
      c.fillStyle = tx % 3 === 0 ? '#e8b04a' : '#fffaf0'
      c.fill()
      c.globalAlpha = 1
    }
    flow(c, v, tx, y0, y1, true, t)
    // the top melts away: warm puffs
    for (let k = 0; k < 3; k++) {
      const m = (t * 0.45 + k / 3 + tx * 0.17) % 1
      oval(c, x + 3 + k * 5 + Math.sin(t * 1.6 + k + tx) * 1.6, y0 + 4 - m * 12, 3.6 + m * 2, 2 + m, `rgba(${mist ? '248,255,250' : '255,240,210'},${(0.42 * (1 - m)).toFixed(3)})`)
    }
    if (!w.isSolid(tx, b + 1)) return
    // the slot it comes from
    stamp(c, v, mist ? 'lm' : 'ls', x, y1 - 7, T, 7, 1, (g) => {
      oval(g, 8, 6.2, 8.6, 4.2, mist ? 'rgba(236,255,242,0.4)' : 'rgba(255,214,140,0.22)')
      if (mist) return
      g.fillStyle = 'rgba(98,52,36,0.7)'
      g.fillRect(0, 4.6, T, 2.4)
      for (let i = 0; i < 4; i++) box(g, 0.9 + i * 4, 5, 2.4, 1.6, 0.8, '#ffe2a6')
    })
  })
}

/**
 * Waterfall: a cool translucent curtain with falling threads, streaks that dive, drops that gather speed, a bright lip at
 * the top, foam and mist where it lands (on ground or in water; none when it pours into a void).
 */
export function drawWaterfall(c: Ctx, v: View, w: World, clock: number) {
  const t = v.still ? 0 : clock
  // perdenin ortasında tek karoluk boşluk (terazi kefesinin denge yeri) çizimde kapanır: kefe inince orada pencere kalıyordu
  const falls = (tx: number, ty: number) => w.isFalls(tx, ty) || (w.tile(tx, ty) === EMPTY && w.isFalls(tx, ty - 1) && w.isFalls(tx, ty + 1))
  c.lineCap = 'round'
  c.lineJoin = 'round'
  runs(v, w, falls, (tx, a, b) => {
    const x = tx * T
    const y0 = a * T
    const below = w.tile(tx, b + 1)
    // with water underneath the curtain reaches its surface, six pixels lower
    const y1 = (b + 1) * T + (below === SWIM || below === WATER ? 6 : 0)
    fill(c, v, x, y0, T, y1 - y0, 'rgba(142,214,226,0.5)')
    // broad soft bands: the curtain is not flat
    const h = hash(tx, 5)
    fill(c, v, x + 1 + (h % 4), y0, 5, y1 - y0, 'rgba(222,248,250,0.26)')
    fill(c, v, x + 9 + (h % 3), y0, 3, y1 - y0, 'rgba(64,144,178,0.16)')
    if (!w.isFalls(tx - 1, b)) for (const [wd, al] of [[2.6, 0.24], [1, 0.5]]) fill(c, v, x, y0, wd, y1 - y0, `rgba(255,252,236,${al})`)
    if (!w.isFalls(tx + 1, b)) for (const [wd, al] of [[3, 0.16], [1.1, 0.34]]) fill(c, v, x + T - wd, y0, wd, y1 - y0, `rgba(44,112,150,${al})`)
    // falling threads, each lane at its own speed: two strokes for the whole column
    for (let g = 0; g < 2; g++) {
      c.beginPath()
      for (let k = g; k < 6; k += 2) {
        const lx = x + 1.6 + ((tx * 7 + k * 5) % 15) * 0.9
        const len = 9 + ((k + tx) % 3) * 5
        const P = 3 * T
        const s = (t * (120 + ((tx * 11 + k * 29) % 5) * 22) + tx * 41 + k * 67) % P
        for (let n = Math.floor((Math.max(y0, v.y - P) - s) / P); n * P + s < Math.min(y1, v.y + v.h) + len; n++) {
          const p1 = Math.min(y1 - 1, n * P + s)
          const p0 = Math.max(y0 + 1, n * P + s - len)
          if (p1 - p0 < 1) continue
          c.moveTo(lx, p0)
          c.lineTo(lx, p1)
        }
      }
      c.strokeStyle = g ? 'rgba(255,255,255,0.66)' : 'rgba(214,248,250,0.5)'
      c.lineWidth = g ? 0.9 : 1.7
      c.stroke()
    }
    flow(c, v, tx, y0, y1, false, t)
    // drops gather speed
    c.beginPath()
    for (let k = 0; k < 2; k++) {
      const tau = (t * 0.7 + k * 0.5 + ((tx * 13 + k * 7) % 10) * 0.1) % 1
      const P = 3 * T
      for (let n = Math.floor(y0 / P); n * P < y1; n++) {
        const y = n * P + tau * tau * P
        if (y < y0 + 3 || y > y1 - 2) continue
        addOval(c, x + 3 + ((tx * 5 + k * 7) % 10), y, 1, 1.7)
      }
    }
    c.fillStyle = 'rgba(248,255,255,0.92)'
    c.fill()
    // lip: water rolling over the edge
    c.beginPath()
    c.moveTo(x, y0)
    c.lineTo(x + T, y0)
    for (let i = T; i >= 0; i -= 4) c.lineTo(x + i, y0 + 3 + Math.sin(t * 5 + (x + i) * 0.5) * 0.8)
    c.closePath()
    c.fillStyle = 'rgba(244,254,255,0.74)'
    c.fill()
    if (below !== SWIM && below !== WATER && below !== ONEWAY && !w.isSolid(tx, b + 1)) return
    // foam where it lands: overlapping round puffs in one path, then rising mist
    for (const [dy, rr, col] of [[0, 3.4, 'rgba(190,232,240,0.62)'], [0.7, 2.5, 'rgba(252,255,255,0.86)']] as const) {
      c.beginPath()
      for (let i = -2; i <= T + 2; i += 4) {
        const r = rr + Math.sin(t * 6 + (x + i) * 0.7) * 0.6 + Math.sin(t * 2.3 + i) * 0.4 - (i < 0 || i > T ? 1 : 0)
        addOval(c, x + i, y1 - 1 + dy, r * 1.15, r)
      }
      c.fillStyle = col
      c.fill()
    }
    for (let k = 0; k < 3; k++) {
      const m = (t * 0.6 + k * 0.33 + (tx % 5) * 0.21) % 1
      oval(c, x + 2 + ((k * 6 + tx * 3) % 12) + Math.sin(t * 1.3 + k) * 2, y1 - 4 - m * 14, 2.4 + m * 3, 1.6 + m * 1.6, `rgba(250,255,255,${(0.34 * (1 - m)).toFixed(3)})`)
    }
  })
}

// ── standing water that changes ─────────────────────────────────────────────

/**
 * Freezing water: while solid, milky blue ice with a snowy lip, long glints and trapped bubbles; before it melts cracks grow and
 * it pales; while liquid, frost feathers creep in from both sides before it sets again.
 */
export function drawFrostWater(c: Ctx, v: View, w: World) {
  const [x0, x1, y0, y1] = span(v, w)
  const left = FROST_CYCLE.half - (w.clock % FROST_CYCLE.half)
  const soon = left < FROST_CYCLE.warn
  const crack = soon ? 1 - left / FROST_CYCLE.warn : 0
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (let tx = x0; tx <= x1; tx++)
    for (let ty = y0; ty <= y1; ty++) {
      if (!w.isFrost(tx, ty)) continue
      const x = tx * T
      const y = ty * T
      const top = !w.isFrost(tx, ty - 1) && !w.isSolid(tx, ty - 1)
      if (w.tile(tx, ty) !== ICE) {
        if (!soon || !top) continue
        // a skin of ice on the water line: plates with a ragged underside grow out of both edges of the tile until they meet
        const k = crack * 8
        c.beginPath()
        for (const [ex, dir] of [[x, 1], [x + T, -1]]) {
          const at = (n: number) => ex + dir * k * n
          const d = (n: number) => y + 6.4 + crack * (1.4 + (hash(tx * 3 + dir, n) % 16) / 10)
          c.moveTo(ex, y + 4.4)
          c.lineTo(at(1), y + 5)
          c.lineTo(at(0.8), d(1))
          c.lineTo(at(0.55), d(2) - 0.8)
          c.lineTo(at(0.3), d(3))
          c.lineTo(ex, d(4))
          c.closePath()
        }
        c.fillStyle = 'rgba(226,244,252,0.94)'
        c.fill()
        c.strokeStyle = 'rgba(92,150,190,0.8)'
        c.lineWidth = 0.6
        c.stroke()
        continue
      }
      const end = !w.isFrost(tx, ty + 1)
      const q = hash(tx * 5 + 3, ty * 11) % 4
      c.globalAlpha = !soon ? 1 : v.still ? 0.88 : Math.floor(left * 12) % 2 === 0 ? 0.68 : 1
      stamp(c, v, `ic${q}${top}${end}`, x, y, T, T, 0, (g) => {
        // the shade drifts from top to bottom so stacked tiles do not show a seam
        for (let i = 0; i < 4; i++) {
          g.fillStyle = mix('#a9daef', '#94cbe6', top ? i / 4 : 1)
          g.fillRect(0, i * 4, T, 4)
        }
        if (end) {
          g.fillStyle = 'rgba(70,128,172,0.35)'
          g.fillRect(0, 11.5, T, 4.5)
          g.fillStyle = '#5f9cc2'
          g.fillRect(0, 15.1, T, 0.9)
        }
        // long diagonal glints
        const o = q * 3.4
        line(g, [2 + o, 12, 6 + o, 6], 1.1, 'rgba(255,255,255,0.42)')
        if (q % 2) line(g, [5 + o * 0.6, 13.4, 7.4 + o * 0.6, 9.8], 0.7, 'rgba(255,255,255,0.32)')
        for (const [bx, by, r] of [[3 + q * 2.6, 9.5, 0.9], [12 - q * 2, 12.4, 0.6], [9 + q, 7.2, 0.5]]) {
          oval(g, bx, by, r, r, 'rgba(240,252,255,0.5)')
          oval(g, bx - r * 0.3, by - r * 0.3, r * 0.4, r * 0.4, '#ffffff')
        }
        if (!top) return
        // snowy lip
        g.beginPath()
        g.moveTo(0, 0)
        g.lineTo(T, 0)
        g.lineTo(T, 2.8)
        g.quadraticCurveTo(13, 4.4 - q * 0.3, 10.4, 2.9)
        g.quadraticCurveTo(7, 4.6, 4.4, 3)
        g.quadraticCurveTo(2, 2.4, 0, 2.8)
        g.closePath()
        g.fillStyle = '#eefaff'
        g.fill()
      })
      if (crack > 0) {
        c.beginPath()
        // cracks run along the lip from tile to tile (shared height at each seam), every other tile sends a branch down
        const seam = (k: number) => y + 4.6 + (hash(k, 7) % 30) / 10
        if (top) {
          const mx = x + 5 + (q % 2) * 5
          const my = (seam(tx) + seam(tx + 1)) / 2 + (q < 2 ? 1.8 : -1.8)
          const run = Math.min(1, crack * 1.5)
          for (const [ex, ey] of [[x, seam(tx)], [x + T, seam(tx + 1)]]) {
            c.moveTo(mx, my)
            c.lineTo(mx + (ex - mx) * run, my + (ey - my) * run)
          }
        }
        if (hash(tx, 5) % 2 === 0) {
          const kx = (k: number) => x + 4 + (hash(tx, k * 3) % 8)
          const long = Math.max(0, crack * 1.4 - 0.4) * (top ? 1 : 0.8)
          c.moveTo(kx(ty), top ? (seam(tx) + seam(tx + 1)) / 2 : y)
          c.lineTo(kx(ty) + (hash(tx, ty + 9) % 5) - 2, y + 9)
          c.lineTo(kx(ty + 1), y + 9 + 7 * Math.min(1, long))
        }
        c.strokeStyle = `rgba(36,86,126,${(0.35 + crack * 0.55).toFixed(2)})`
        c.lineWidth = 0.6 + crack * 0.5
        c.stroke()
      }
      c.globalAlpha = 1
    }
}

/** Poisoned water: murky green, a slow rounded surface, bubbles that swell and pop, sickly vapour. */
export function drawPoisonWater(c: Ctx, v: View, w: World) {
  if (!w.poison.size) return
  const [x0, x1, y0, y1] = span(v, w)
  const t = v.t
  for (let tx = x0; tx <= x1; tx++)
    for (let ty = y0; ty <= y1; ty++) {
      if (!w.poison.has(ty * w.cols + tx) || w.isTide(tx, ty)) continue
      const kind = w.tile(tx, ty)
      if (kind !== WATER && kind !== SWIM) continue
      const x = tx * T
      const y = ty * T
      const above = w.tile(tx, ty - 1)
      const surface = (above !== WATER && above !== SWIM) || w.isTide(tx, ty - 1)
      if (!surface) {
        fill(c, v, x, y, T, T, POISON[1])
        fill(c, v, x, y, T, T, 'rgba(40,20,50,0.45)')
        continue
      }
      const wave = (i: number) => y + 6 + Math.sin(t * 2.4 + (x + i) * 0.45) * 0.9
      c.beginPath()
      c.moveTo(px(v, x), px(v, y + T))
      for (let i = 0; i <= T; i += 2) c.lineTo(i === 0 ? px(v, x) : i === T ? px(v, x + T) : x + i, wave(i))
      c.lineTo(px(v, x + T), px(v, y + T))
      c.closePath()
      c.fillStyle = POISON[1]
      c.fill()
      fill(c, v, x, y + 9, T, 3, 'rgba(40,20,50,0.22)')
      fill(c, v, x, y + 12, T, 4, 'rgba(40,20,50,0.45)')
      for (const [dy, lw, col] of [[0.7, 2.4, POISON[0]], [-0.1, 0.7, POISON[2]]] as const) {
        c.beginPath()
        for (let i = 0; i <= T; i += 2) (i ? c.lineTo(x + i, wave(i) + dy) : c.moveTo(x, wave(0) + dy))
        c.strokeStyle = col
        c.lineWidth = lw
        c.lineCap = 'butt'
        c.stroke()
      }
      c.lineCap = 'round'
      for (let k = 0; k < 3; k++) {
        const ph = (t * (0.6 + k * 0.22) + tx * 0.37 + k * 0.33) % 1
        const bx = x + 3 + ((tx * 5 + k * 5) % 11)
        if (ph < 0.82) {
          const r = (k === 0 ? 1.7 : 1.1) * (0.5 + ph * 0.6)
          const by = y + 14 - (ph / 0.82) * 8
          oval(c, bx, by, r, r, POISON[0])
          oval(c, bx - r * 0.3, by - r * 0.35, r * 0.35, r * 0.35, POISON[2])
        } else {
          // pop: a widening ring and two drops
          const u = (ph - 0.82) / 0.18
          c.globalAlpha = 1 - u
          c.beginPath()
          c.ellipse(bx, y + 5.4, 1.2 + u * 2.4, 0.5 + u * 0.7, 0, 0, TAU)
          c.strokeStyle = POISON[2]
          c.lineWidth = 0.6
          c.stroke()
          oval(c, bx - 1.4 - u, y + 4.4 - u * 4, 0.6, 0.7, POISON[2])
          oval(c, bx + 1.4 + u, y + 4.4 - u * 5, 0.5, 0.6, POISON[2])
          c.globalAlpha = 1
        }
      }
      for (let k = 0; k < 2; k++) {
        const m = (t * 0.45 + tx * 0.29 + k * 0.5) % 1
        oval(c, x + 2 + ((tx * 3 + k * 7) % 12) + Math.sin(t + tx + k) * 1.5, y + 3 - m * 14, 2 + m * 2, 1.2 + m, `rgba(170,230,90,${(0.32 * (1 - m)).toFixed(3)})`)
      }
    }
}

/** a small arrow: which way the tide is about to move */
function tideArrow(c: Ctx, v: View, x: number, y: number, up: boolean) {
  stamp(c, v, `ta${up}`, x - 3, y - 4, 6, 8, 1, (g) => {
    if (!up) {
      g.translate(0, 8)
      g.scale(1, -1)
    }
    for (const [w, col] of [[2.4, 'rgba(24,70,92,0.6)'], [1.2, '#ffffff']] as const) {
      line(g, [3, 7, 3, 1.4], w, col)
      line(g, [0.8, 3.6, 3, 1.2, 5.2, 3.6], w, col)
    }
  })
}

const seaTint = (dark: number, a: number) => `rgba(${[63, 169, 184].map((v, i) => Math.round(v + ([8, 14, 36][i] - v) * dark)).join(',')},${a.toFixed(2)})`

/** the pool's water in one sweep (no band per tile): thicker and darker with depth, clear near the bottom so sand and shells show */
function tideBody(c: Ctx, surf: number, bottom: number) {
  const g = c.createLinearGradient(0, surf, 0, bottom)
  const depth = (bottom - surf) / T
  for (let i = 0; i <= 4; i++) {
    const above = depth * (1 - i / 4)
    const dark = Math.min(0.42, (depth * i * 0.11) / 4)
    const thick = above > 1.5 ? 0.9 : 0.54 + above * 0.24
    g.addColorStop(i / 4, seaTint(dark, thick + (1 - thick) * dark))
  }
  return g
}

/**
 * Tide pool: the water body that rises and falls (its translucent front is drawn over the swimmer elsewhere), weed that sways or
 * lies down, the wet band the water leaves, and the high-water mark. Before a turn the mark or the surface flashes and small
 * arrows show the way the water will go.
 */
export function drawTidePools(c: Ctx, v: View, w: World, clock: number, rich: boolean) {
  const level = tideFill(clock)
  const { phase, next } = tidePhase(clock)
  const warn = (phase === 'high' || phase === 'low') && next < TIDE_CYCLE.warn
  const blink = warn && (v.still || Math.floor(next * 8) % 2 === 0)
  const wet = phase === 'ebb' ? 1 : phase === 'low' ? next / TIDE_CYCLE.hold : phase === 'flood' ? 0.45 : 0
  const t = v.t
  const body: CanvasGradient[] = []
  const water = new Path2D()
  const [x0, x1, y0, y1] = span(v, w)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (let tx = x0; tx <= x1; tx++)
    for (let ty = y0; ty <= y1; ty++) {
      if (!w.isTide(tx, ty)) continue
      const surf = w.tideSurface(w.tideOf[ty * w.cols + tx], level)
      const x = tx * T
      const y = ty * T
      const top = Math.max(y, surf)
      const isTop = !w.isTide(tx, ty - 1)
      const floor = !w.isTide(tx, ty + 1) && w.isSolid(tx, ty + 1)
      const q = hash(tx, ty)
      if (floor && q % 3 === 0) {
        // weed sways under water, lies on the sand when it is gone
        const under = surf < y + T - 8
        for (let s = 0; s < 2; s++) {
          const bx = x + 3 + ((q >> (2 + s * 3)) % 10)
          const len = under ? 7 + ((q >> s) % 4) : 3.4
          const lean = under ? Math.sin(t * 1.6 + tx + s * 2) * 2 : 3
          c.beginPath()
          c.moveTo(bx, y + T - 3.6)
          c.quadraticCurveTo(bx - lean * 0.5, y + T - 4 - len * 0.6, bx + lean, y + T - 4 - (under ? len : 1.2))
          c.strokeStyle = s ? '#6fae5e' : '#3c7a46'
          c.lineWidth = 1.3
          c.stroke()
        }
      }
      // wet band just above the water with a few glints
      if (wet > 0.02 && surf > y) {
        const a = Math.max(y, surf - 10)
        const b = Math.min(y + T, surf)
        if (b > a) {
          fill(c, v, x, a, T, b - a, `rgba(20,30,40,${(0.16 * wet).toFixed(2)})`)
          for (let i = 0; i < 2; i++) {
            const h = hash(tx * 3 + i, ty)
            const gy = surf - 2 - (h % 8)
            const al = wet * (0.4 + 0.4 * Math.sin(t * 4 + (h % 17)))
            if (gy < a || al < 0.06) continue
            oval(c, x + 2 + ((h >> 4) % 12), gy, 1.7, 0.45, `rgba(236,250,255,${al.toFixed(2)})`)
          }
        }
      }
      // high-water mark
      if (isTop && surf > y + 2) {
        const strong = warn && phase === 'low'
        c.beginPath()
        for (const i of [2, 10]) {
          c.moveTo(x + i, y + 1)
          c.lineTo(x + i + (strong ? 4 : 1.6), y + 1)
        }
        c.strokeStyle = strong ? (blink ? 'rgba(255,255,255,0.95)' : 'rgba(170,236,242,0.75)') : 'rgba(210,244,248,0.4)'
        c.lineWidth = strong ? 1.8 : 1
        c.stroke()
        if (strong && tx % 3 === 0) tideArrow(c, v, x + 8, y + 9 - ((t * 6 + tx) % 3), true)
      }
      if (top >= y + T) continue
      const pool = w.tideOf[ty * w.cols + tx]
      if (!body[pool]) body[pool] = tideBody(c, surf, w.tidePools[pool].bottom)
      fill(c, v, x, top, T, y + T - top, body[pool])
      water.rect(x, top, T, y + T - top)
      if (surf < y - 0.5 || surf >= y + T) continue
      const churn = warn && phase === 'high'
      for (const [dy, lw, col] of [[1, 2, SEA[2]], [0, 0.9, churn && blink ? '#ffffff' : 'rgba(240,250,255,0.75)']] as const) {
        c.beginPath()
        for (let i = 0; i <= T; i += 2) {
          const yy = top + dy + Math.sin(t * 3 + (x + i) * 0.35) * 1.1
          if (i) c.lineTo(x + i, yy)
          else c.moveTo(x, yy)
        }
        c.strokeStyle = col
        c.lineWidth = lw
        c.stroke()
      }
      if (churn && tx % 3 === 1 && surf + 12 < y + T * 2) tideArrow(c, v, x + 8, top + 8 + ((t * 6 + tx) % 3), false)
      // foam against the shore
      const reach = 3 + (Math.sin(t * 2.2 + tx) + 1) * 1.6
      for (const s of [-1, 1]) if (!w.isTide(tx + s, ty) && w.isSolid(tx + s, ty)) oval(c, s < 0 ? x + reach / 2 : x + T - reach / 2, top + 0.4, reach * 0.7, 1.3, 'rgba(244,252,255,0.78)')
    }
  if (rich) fillCaustics(c, water, t, 0.24)
}

/** the still bed of a tide pool (painted once): wet sand, soft ripples, pebbles, shells, a starfish now and then */
export function paintTideBed(w: World, id: number) {
  const K = 3
  const q = w.tidePools[id]
  const ox = q.x0 * T
  const oy = q.top
  const width = (q.x1 - q.x0 + 1) * T
  const hh = q.bottom - q.top
  const cv = document.createElement('canvas')
  cv.width = width * K
  cv.height = hh * K
  const g = cv.getContext('2d')!
  g.scale(K, K)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const solid = (tx: number, ty: number) => !w.isTide(tx, ty) && w.isSolid(tx, ty)
  for (let tx = q.x0; tx <= q.x1; tx++)
    for (let ty = q.top / T; ty < q.bottom / T; ty++) {
      if (w.tideOf[ty * w.cols + tx] !== id) continue
      const x = tx * T - ox
      const y = ty * T - oy
      const h = hash(tx, ty)
      for (let r = 0; r < T; r += 2) {
        g.fillStyle = mix('#54432f', '#8a6d48', Math.min(1, (y + r) / Math.max(T, hh - 4)))
        g.fillRect(x, y + r, T, 2)
      }
      for (let r = (h % 5) + 3; r < T; r += 6) {
        g.beginPath()
        g.moveTo(x + (h % 4), y + r)
        g.quadraticCurveTo(x + 5, y + r - 1.6, x + 8, y + r)
        g.quadraticCurveTo(x + 11, y + r + 1.4, x + 13 + (h % 3), y + r)
        g.strokeStyle = 'rgba(30,20,12,0.18)'
        g.lineWidth = 0.8
        g.stroke()
      }
      for (let k = 0; k < 4; k++) {
        const s = hash(tx * 7 + k, ty * 13 - k)
        oval(g, x + (s % T), y + ((s >> 4) % T), 0.5, 0.4, k % 2 ? 'rgba(255,232,196,0.28)' : 'rgba(24,16,10,0.32)')
      }
      g.fillStyle = 'rgba(16,10,6,0.24)'
      if (solid(tx - 1, ty)) g.fillRect(x, y, 2, T)
      if (solid(tx, ty - 1)) g.fillRect(x, y, T, 2)
      if (!solid(tx, ty + 1)) continue
      // pale wet strip along the bottom
      g.beginPath()
      g.moveTo(x, y + T)
      g.lineTo(x, y + T - 4)
      g.quadraticCurveTo(x + 4, y + T - 5.4, x + 8, y + T - 4)
      g.quadraticCurveTo(x + 12, y + T - 2.8, x + T, y + T - 4)
      g.lineTo(x + T, y + T)
      g.fillStyle = '#a3855a'
      g.fill()
      const bx = x + 3 + (h % 9)
      if (h % 4 < 2) {
        const r = h % 4 ? 1.8 : 3
        oval(g, bx, y + T - 4.6, r, r * 0.6, '#4a453e')
        oval(g, bx - 0.1, y + T - 5, r * 0.94, r * 0.55, '#85807a')
        oval(g, bx - r * 0.3, y + T - 5.3, r * 0.4, r * 0.2, '#cdc8bc')
      }
      const sx = x + 4 + ((h >> 5) % 8)
      if ((h >> 3) % 3 === 0) {
        // scallop: a ribbed fan
        g.beginPath()
        g.moveTo(sx, y + T - 3.8)
        g.arc(sx, y + T - 4.8, 2.9, Math.PI * 1.02, Math.PI * 1.98)
        g.closePath()
        g.fillStyle = '#f4cbac'
        g.fill()
        g.strokeStyle = '#8a5440'
        g.lineWidth = 0.4
        g.stroke()
        for (const a of [-0.8, -0.27, 0.27, 0.8]) line(g, [sx, y + T - 4, sx + Math.sin(a) * 2.5, y + T - 4.8 - Math.cos(a) * 2.4], 0.35, '#c4876a')
      } else if (h % 13 === 7) {
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + (k * TAU) / 5
          line(g, [sx, y + T - 6, sx + Math.cos(a) * 2.5, y + T - 6 + Math.sin(a) * 2.5], 1.4, '#e07a3e')
        }
        oval(g, sx - 0.2, y + T - 6.2, 0.7, 0.7, '#f8c08a')
      }
    }
  // the mouth melts into the sky
  const fade = g.createLinearGradient(0, 0, 0, 28)
  fade.addColorStop(0, 'rgba(0,0,0,0.9)')
  fade.addColorStop(1, 'rgba(0,0,0,0)')
  g.globalCompositeOperation = 'destination-out'
  g.fillStyle = fade
  g.fillRect(0, 0, width, 28)
  return { cv, x: ox, y: oy, w: width, h: hh, x1: (q.x1 + 1) * T }
}

// ── people and signs ────────────────────────────────────────────────────────

/** wooden notice board with an exclamation mark; a warm rim when the player is close enough to read it */
export function drawSignposts(c: Ctx, v: View, w: World) {
  for (const s of w.signs) {
    if (s.x + T + 4 < v.x || s.x - 4 > v.x + v.w || s.y + T < v.y || s.y - 6 > v.y + v.h) continue
    const near = w.nearSign === s.index
    stamp(c, v, `sg${near}`, s.x, s.y, T, T, 3, (g) => {
      oval(g, 8.2, 15.8, 3.6, 0.8, 'rgba(20,12,30,0.28)')
      box(g, 6.9, 7, 2.4, 9, 0.7, '#6e4a2c', '#3a2418', 0.6)
      line(g, [7.5, 8.6, 7.5, 15], 0.5, 'rgba(255,220,160,0.4)')
      if (near) {
        g.beginPath()
        g.roundRect(0.2, -1.2, 15.6, 11, 2.2)
        g.strokeStyle = '#ffd36a'
        g.lineWidth = 1.5
        g.stroke()
      }
      box(g, 0.9, -0.4, 14.2, 9.4, 1.5, '#8a5a35', '#4a2c1a', 0.8)
      box(g, 2, 0.6, 12, 7.3, 1, '#cfa268')
      line(g, [2.8, 1.3, 12.8, 1.3], 0.7, 'rgba(255,240,205,0.6)')
      line(g, [3, 5.9, 6, 6.2, 13, 5.8], 0.35, 'rgba(110,68,34,0.5)')
      line(g, [8, 2.3, 8, 4.5], 1.5, '#3a2a1e')
      oval(g, 8, 6.4, 0.85, 0.85, '#3a2a1e')
      for (const nx of [2.9, 13.1]) oval(g, nx, 4.3, 0.45, 0.45, '#6a4426')
    })
  }
}

/** "wants to talk" sign over a townsperson: a small cream bubble with three dots, golden when the player is near */
export function drawTalkMark(c: Ctx, v: View, x: number, y: number, near: boolean) {
  stamp(c, v, `tk${near}`, x, y, 10, 10, 1, (g) => {
    g.beginPath()
    g.roundRect(0, 0, 10, 7, 2.6)
    g.moveTo(3.4, 6.6)
    g.lineTo(5, 9.4)
    g.lineTo(6.6, 6.6)
    const col = near ? '#ffd36a' : '#f7eedd'
    g.strokeStyle = near ? '#8a5a1c' : '#6e5a58'
    g.lineWidth = 1
    g.stroke()
    g.fillStyle = col
    g.fill()
    for (let i = 0; i < 3; i++) oval(g, 2.7 + i * 2.3, 3.6, 0.68, 0.68, '#3a2a36')
  })
}

// ── things to ride ──────────────────────────────────────────────────────────

type Platform = World['platforms'][number]

/** the way a board travels: soft dots and a small stop at each end, seen before stepping on */
export function drawRail(c: Ctx, pl: Platform) {
  c.lineCap = 'round'
  const across = pl.axis === 'x'
  const a = across ? pl.min : pl.min + 1
  const b = across ? pl.max + pl.w : pl.max + 5
  const at = across ? pl.y + 2.5 : pl.x + pl.w / 2
  const seg = (u0: number, v0: number, u1: number, v1: number) => {
    if (across) {
      c.moveTo(u0, v0)
      c.lineTo(u1, v1)
    } else {
      c.moveTo(v0, u0)
      c.lineTo(v1, u1)
    }
  }
  c.beginPath()
  c.setLineDash([0.01, 4])
  seg(a + 3, at, b - 2, at)
  c.strokeStyle = 'rgba(46,28,34,0.28)'
  c.lineWidth = 2.1
  c.stroke()
  c.strokeStyle = 'rgba(255,238,200,0.62)'
  c.lineWidth = 1.3
  c.stroke()
  c.setLineDash([])
  c.beginPath()
  seg(a, at - 2.4, a, at + 2.4)
  seg(b, at - 2.4, b, at + 2.4)
  c.strokeStyle = 'rgba(46,28,34,0.55)'
  c.lineWidth = 1.3
  c.stroke()
}

/** the board itself and its city dress: Ordu's cable car, the kitchen trolley indoors, Istanbul's ferry and pontoons */
export function drawDeck(c: Ctx, v: View, pl: Platform, city: CityKey, wood: string, indoor: boolean, water: number) {
  const { w } = pl
  const ferry = city === 'istanbul' && w >= 5 * T
  // dress first: it hangs under the board
  if (city === 'ordu')
    stamp(c, v, `ord${w}`, pl.x, pl.y, w, 18, 34, (g) => {
      line(g, [-30, -30.5, w + 30, -30.5], 1.1, '#2a3a30')
      line(g, [w / 2, -30, w / 2, 0], 1.6, '#2a3a30')
      oval(g, w / 2, -30.5, 2.2, 1.6, '#4c6456')
      box(g, 4, 5.4, w - 8, 11, 2.4, '#d6403a', '#6e1c22', 0.8)
      box(g, 7, 7.6, w - 14, 4.6, 1.2, '#cfe8f0', '#7a2a2c', 0.5)
      line(g, [6.4, 14.4, w - 6.4, 14.4], 0.8, '#f4d8c0')
      line(g, [8.4, 8.6, 12, 8.6], 0.7, '#ffffff')
    })
  if (city === 'manila' && pl.axis === 'x') {
    // bangka: slim painted hull under the board, a bamboo float on its arms
    stamp(c, v, `ban${w}`, pl.x, pl.y, w, 16, 9, (g) => {
      for (const q of [0.22, 0.78]) line(g, [w * q, 4, w * q - 2, 9, w * q - 2, 12.6], 1.3, '#c89a50')
      g.beginPath()
      g.moveTo(-8, 0.6)
      g.quadraticCurveTo(-4, 9.6, 6, 10)
      g.lineTo(w - 6, 10)
      g.quadraticCurveTo(w + 4, 9.6, w + 8, 0.6)
      g.lineTo(w, 4)
      g.lineTo(0, 4)
      g.closePath()
      g.fillStyle = '#f8f0dc'
      g.fill()
      g.strokeStyle = '#4a3a44'
      g.lineWidth = 0.7
      g.stroke()
      line(g, [-3.6, 6.4, w + 3.6, 6.4], 1.5, '#e8505a')
      line(g, [-1.6, 8.4, w + 1.6, 8.4], 1, '#2f9aa8')
      line(g, [-6, 13.2, w + 4, 13.2], 2.3, '#8a5e34')
      line(g, [-6, 12.8, w + 4, 12.8], 1.2, '#f0cc84')
    })
  }
  if (indoor)
    stamp(c, v, `tro${w}`, pl.x, pl.y, w, 22, 2, (g) => {
      for (const lx of [2, w - 2]) {
        line(g, [lx, 6, lx, 18], 1.6, '#7c8490')
        line(g, [lx - 0.4, 6, lx - 0.4, 17], 0.6, '#d8dee6')
        oval(g, lx + (lx < 9 ? 1 : -1), 19.4, 2.2, 2.2, '#2a2630')
        oval(g, lx + (lx < 9 ? 1 : -1), 19.4, 0.8, 0.8, '#9aa2ac')
      }
      box(g, 1, 14, w - 2, 2, 0.9, '#c8ced6', '#6c7480', 0.5)
      // teapot and plates on the lower shelf
      oval(g, 9, 11.4, 3.1, 2.6, '#8e98a4')
      oval(g, 8.8, 11.1, 2.7, 2.2, '#dcd6ce')
      line(g, [11.6, 11.4, 13.4, 9.8], 0.9, '#aab2bc')
      oval(g, 9, 8.7, 1.1, 0.5, '#aab2bc')
      for (let i = 21; i < w - 5; i += 8) {
        oval(g, i, 13.2, 3.2, 1, '#ffffff')
        oval(g, i, 12.4, 2, 0.9, '#f2c14e')
      }
    })
  if (ferry) {
    const hull = water - pl.y
    stamp(c, v, `fer${w},${Math.round(hull)}`, pl.x, pl.y, w, hull, 18, (g) => {
      const mid = 6 + (hull - 6) * 0.6
      g.beginPath()
      g.moveTo(-6, 5)
      g.lineTo(w + 6, 5)
      g.quadraticCurveTo(w + 5, mid, w + 1, hull)
      g.lineTo(-1, hull)
      g.quadraticCurveTo(-5, mid, -6, 5)
      g.closePath()
      g.save()
      g.clip()
      g.fillStyle = '#f2ece2'
      g.fillRect(-8, 4, w + 16, hull)
      g.fillStyle = 'rgba(120,110,130,0.2)'
      g.fillRect(-8, mid - 4, w + 16, 4)
      g.fillStyle = '#24324e'
      g.fillRect(-8, mid, w + 16, hull)
      g.fillStyle = '#c8302a'
      g.fillRect(-8, mid, w + 16, 1.4)
      g.restore()
      g.strokeStyle = '#5c5466'
      g.lineWidth = 0.7
      g.stroke()
      for (let i = 7; i < w - 4; i += 8) {
        oval(g, i, 11, 1.9, 1.9, '#8a8478')
        oval(g, i, 11, 1.4, 1.4, '#3a5a7a')
        oval(g, i - 0.4, 10.6, 0.5, 0.5, '#cfe8f4')
      }
      // thin railing: it never hides the walkway
      for (let i = 1.5; i < w; i += 6) line(g, [i, -5.5, i, 0], 0.6, 'rgba(244,236,222,0.8)')
      line(g, [0.5, -5.5, w - 0.5, -5.5], 0.9, 'rgba(250,244,232,0.9)')
      line(g, [1.5, -16, 1.5, -4], 0.9, '#d8d8d8')
    })
    const u = Math.sin(v.t * 4)
    c.beginPath()
    c.moveTo(pl.x + 2, pl.y - 16)
    c.quadraticCurveTo(pl.x + 5, pl.y - 17 + u, pl.x + 10, pl.y - 16 + u * 0.7)
    c.lineTo(pl.x + 10, pl.y - 10.6 + u * 0.7)
    c.quadraticCurveTo(pl.x + 5, pl.y - 11.6 + u, pl.x + 2, pl.y - 10.8)
    c.closePath()
    c.fillStyle = '#e30a17'
    c.fill()
    oval(c, pl.x + 5.2, pl.y - 13.8 + u * 0.6, 1.4, 1.4, '#ffffff')
    oval(c, pl.x + 5.8, pl.y - 13.8 + u * 0.6, 1.1, 1.1, '#e30a17')
    const fo = Math.sin(v.t * 3)
    oval(c, pl.x - 3 + fo, water - 1.4, 3.6, 0.9, 'rgba(236,250,255,0.75)')
    oval(c, pl.x + w + 3 - fo, water - 1.4, 3.6, 0.9, 'rgba(236,250,255,0.75)')
  } else if (city === 'istanbul')
    stamp(c, v, `pon${w}`, pl.x, pl.y, w, 11, 1, (g) => {
      for (const bx of [2, w - 9]) box(g, bx, 5, 7, 4.6, 2, '#e8794a', '#7a3420', 0.7)
    })
  stamp(c, v, `dk${wood}${w}`, pl.x, pl.y, w, 9, 1, (g) => {
    g.fillStyle = 'rgba(18,12,26,0.16)'
    g.beginPath()
    g.roundRect(1, 4, w - 2, 4.4, 1.6)
    g.fill()
    const edge = mix(wood, '#1c1020', 0.55)
    box(g, 0.2, 0.2, w - 0.4, 5.8, 1.4, wood, edge, 0.7)
    // boards: each its own shade, grain running along it, dark joint and lit edge
    const n = Math.max(1, Math.round((w - 1.6) / 8))
    const bw = (w - 1.6) / n
    for (let k = 0; k < n; k++) {
      const h = hash(k + 3, w)
      const x = 0.8 + k * bw
      g.fillStyle = h % 3 === 0 ? 'rgba(30,12,20,0.12)' : h % 3 === 1 ? 'rgba(255,236,196,0.14)' : 'rgba(0,0,0,0)'
      g.fillRect(x, 0.8, bw, 4.6)
      const gy = 2.1 + (h % 5) * 0.22
      line(g, [x + 1.2, gy, x + bw * 0.6, gy + 0.25, x + bw - 1.1, gy], 0.3, 'rgba(44,18,22,0.34)')
      line(g, [x + 2, gy + 1.1, x + bw - 2.2, gy + 0.95], 0.28, 'rgba(44,18,22,0.26)')
      if (k) {
        line(g, [x, 1.3, x, 5.2], 0.5, edge)
        line(g, [x + 0.5, 1.5, x + 0.5, 4], 0.3, 'rgba(255,240,206,0.4)')
      }
    }
    g.fillStyle = 'rgba(20,10,20,0.28)'
    g.fillRect(0.8, 4.2, w - 1.6, 1.4)
    line(g, [1.6, 0.95, w - 1.6, 0.95], 0.9, mix(wood, '#ffe9c0', 0.55))
    // iron straps with rivets hold both ends
    for (const x of [1.5, w - 4.3]) {
      box(g, x, 0.1, 2.8, 6, 0.6, '#6c6876', '#2a2432', 0.5)
      line(g, [x + 0.6, 0.7, x + 0.6, 5.2], 0.5, 'rgba(236,236,248,0.6)')
      for (const y of [1.6, 4.3]) oval(g, x + 1.6, y, 0.5, 0.5, '#d8d4de')
    }
  })
}

/** whirling tray: a turquoise inlaid tray on a thin cord around a golden hub */
export function drawTray(c: Ctx, v: View, pl: Platform) {
  const hx = pl.cx!
  const hy = pl.cy!
  c.lineCap = 'round'
  c.setLineDash([0.01, 3.4])
  line(c, [hx, hy, pl.x + pl.w / 2, pl.y + 3], 1.3, 'rgba(250,240,220,0.75)')
  c.setLineDash([])
  oval(c, hx, hy, 3.1, 3.1, '#7e5416')
  oval(c, hx, hy, 2.5, 2.5, '#f2c14e')
  oval(c, hx - 0.7, hy - 0.8, 0.9, 0.7, '#fff0bc')
  stamp(c, v, `tr${pl.w}`, pl.x, pl.y, pl.w, 6, 1, (g) => {
    box(g, 0.2, 0.2, pl.w - 0.4, 4.9, 2, '#2f9a94', '#144e4c', 0.7)
    line(g, [2, 1, pl.w - 2, 1], 0.9, '#8ae4d8')
    for (let i = 4; i < pl.w - 2; i += 5) {
      g.beginPath()
      g.moveTo(i - 1.5, 3)
      g.lineTo(i, 2)
      g.lineTo(i + 1.5, 3)
      g.lineTo(i, 4)
      g.fillStyle = '#f4ead8'
      g.fill()
    }
  })
}

/** Floating reed island: turf that darkens and rocks as it sinks, reeds, a foam ring; under water only its shade and bubbles. */
export function drawIsland(c: Ctx, v: View, pl: Platform, clock: number, look?: 'hyacinth' | 'garden') {
  const t = v.still ? 0 : clock
  const sink = (pl.y - pl.min) / Math.max(1, pl.max - pl.min)
  const { x, y, w } = pl
  if (pl.under) {
    oval(c, x + w / 2, y + 4.5, w / 2 - 1, 3, 'rgba(30,74,58,0.4)')
    for (let i = 0; i < 3; i++) {
      const m = (t * 1.6 + i * 0.33 + x * 0.01) % 1
      oval(c, x + 4 + ((i * 11) % Math.max(4, w - 6)), y - m * 8, 1.1, 1.1, 'rgba(230,250,255,0.75)')
    }
    return
  }
  const low = sink > 0.6
  const wob = sink > 0.05 ? Math.sin(t * 18) * sink * 1.5 : 0
  c.lineCap = 'round'
  if (look === 'garden') {
    // Tonle Sap: a bamboo raft that carries a small vegetable bed and a clay pot
    for (let i = 6; i < w - 12; i += 6) {
      const lean = wob + Math.sin(t * 1.3 + i) * 0.4
      line(c, [x + i, y + 1, x + i + lean, y - 6], 1, '#5a9a4e')
      for (const d of [-1, 1]) oval(c, x + i + lean + d * 1.7, y - 5.4 - (i % 4) * 0.4, 1.9, 1.1, d < 0 ? '#8cc860' : '#5aa04c')
      if (i % 12 === 6) oval(c, x + i + lean, y - 7.6, 1.2, 1.2, '#f0703a')
    }
    stamp(c, v, `gd${w}${low}`, x, y, w, 14, 8, (g) => {
      oval(g, w / 2, 7, w / 2 + 2.4, 1.6, 'rgba(230,250,240,0.5)')
      box(g, w - 9.4, -6, 6.4, 6.4, 2.6, '#c8703c', '#5a2a1c', 0.7)
      box(g, w - 8.6, -7.2, 4.8, 1.8, 0.8, '#e89a60', '#5a2a1c', 0.5)
      box(g, 0.2, 0.4, w - 0.4, 3, 1.4, low ? '#a88444' : '#dcb458', '#5e4220', 0.7)
      for (let i = 2.6; i < w; i += 5) {
        oval(g, i, 6, 2.5, 2.3, '#5e4220')
        oval(g, i, 6, 1.9, 1.7, low ? '#a88444' : '#d0a850')
        oval(g, i - 0.3, 5.6, 0.8, 0.7, '#fff0b4')
      }
      line(g, [1, 0.8, w - 1, 0.8], 0.9, '#fff0b4')
    })
    if (sink > 0.7) for (let i = 0; i < 2; i++) oval(c, x + 4 + i * (w - 8), y + 6 - ((t * 3 + i) % 1) * 4, 1, 0.7, 'rgba(230,250,255,0.8)')
    return
  }
  if (look === 'hyacinth') {
    // water hyacinth raft: round glossy leaves on swollen stalks, lilac flower spikes, dark roots below
    for (let i = 5; i < w - 3; i += 9.5) {
      const lean = wob + Math.sin(t * 1.3 + i) * 0.5
      line(c, [x + i, y + 1, x + i + lean, y - 8], 1.1, '#5a9a4e')
      for (const [dx, dy] of [[-1.7, -7], [1.7, -7.6], [-1.2, -9.6], [1.3, -10.2], [0, -12]] as const) oval(c, x + i + lean + dx, y + dy, 1.7, 1.5, dy < -9 ? '#d0b0f4' : '#a47ad8')
      oval(c, x + i + lean, y - 9, 0.7, 0.8, '#ffe06a')
    }
    stamp(c, v, `hy${w}${low}`, x, y, w, 14, 5, (g) => {
      oval(g, w / 2, 5, w / 2 + 2.4, 1.6, 'rgba(230,250,240,0.5)')
      for (let i = 3; i < w - 2; i += 3) line(g, [i, 5, i + ((i * 7) % 3) - 1, 9 + ((i * 5) % 4)], 0.9, '#3a4a34')
      box(g, 0.4, 0.6, w - 0.8, 5.4, 2.4, low ? '#3a7a44' : '#4a9a50', '#1e4a34', 0.7)
      for (let i = 3; i < w; i += 5.2) {
        oval(g, i, 3.2, 3, 2.1, low ? '#4a8e4c' : '#6cbc5a')
        oval(g, i - 0.8, 2.6, 1.5, 0.8, low ? '#7ab46a' : '#b0e48c')
      }
      line(g, [1, 0.8, w - 1, 0.8], 1, low ? '#8ac474' : '#c4f09c')
    })
    if (sink > 0.7) for (let i = 0; i < 2; i++) oval(c, x + 4 + i * (w - 8), y + 6 - ((t * 3 + i) % 1) * 4, 1, 0.7, 'rgba(230,250,255,0.8)')
    return
  }
  // reeds stand behind the turf
  for (let i = 2.5; i < w - 1; i += 4.6) {
    const n = Math.round(i)
    const h = 5 + ((n * 7) % 5)
    const lean = wob + ((n % 3) - 1) * 1.2 + Math.sin(t * 1.4 + i) * 0.5
    c.beginPath()
    c.moveTo(x + i, y + 1)
    c.quadraticCurveTo(x + i, y - h * 0.5, x + i + lean, y - h)
    c.strokeStyle = n % 2 ? '#4f8a3a' : '#6ea848'
    c.lineWidth = 0.9
    c.stroke()
    if (n % 2 === 0) line(c, [x + i + lean, y - h - 2, x + i + lean, y - h + 0.6], 1.7, '#7a5432')
  }
  stamp(c, v, `is${w}${low}`, x, y, w, 14, 3, (g) => {
    oval(g, w / 2, 5, w / 2 + 2.4, 1.6, 'rgba(230,250,255,0.55)')
    g.beginPath()
    g.moveTo(0, 1)
    g.lineTo(w, 1)
    g.quadraticCurveTo(w - 0.5, 8, w - 5, 10.5)
    for (let i = w - 5; i > 6; i -= 6) g.quadraticCurveTo(i - 3, 13.4, i - 6, 10.4)
    g.quadraticCurveTo(0.6, 8, 0, 1)
    g.closePath()
    g.fillStyle = low ? '#4a3a26' : '#5e4a2e'
    g.fill()
    g.strokeStyle = '#2e2216'
    g.lineWidth = 0.7
    g.stroke()
    g.fillStyle = 'rgba(30,20,14,0.3)'
    g.beginPath()
    g.ellipse(w / 2, 9, w / 2 - 3, 2.4, 0, 0, TAU)
    g.fill()
    // grass rolls over the edge
    g.beginPath()
    g.moveTo(-0.4, 0.3)
    g.lineTo(w + 0.4, 0.3)
    g.lineTo(w + 0.4, 2.4)
    for (let i = w; i > 0; i -= 4) g.quadraticCurveTo(i - 2, 4.6, i - 4, 2.2)
    g.closePath()
    g.fillStyle = low ? '#4f8a3e' : '#6aae4a'
    g.fill()
    line(g, [0.6, 0.6, w - 0.6, 0.6], 0.9, low ? '#7ab45a' : '#aada78')
  })
  if (sink > 0.7) for (let i = 0; i < 2; i++) oval(c, x + 4 + i * (w - 8), y + 6 - ((t * 3 + i) % 1) * 4, 1, 0.7, 'rgba(230,250,255,0.8)')
}

/**
 * Dancers whose joined hands are the step: horon (black dress, silver chains, trembling) or koçari (white shirt, red vest,
 * coloured scarf). `up`: they are lifted, one knee raised.
 */
export function drawDancers(c: Ctx, v: View, pl: Platform) {
  const kocari = pl.dance === 'kocari'
  const lift = pl.max - pl.y
  const up = lift > 6
  const n = Math.max(2, Math.round(pl.w / 11))
  const step = pl.w / n
  const shimmy = kocari || v.still ? 0 : Math.sin(v.t * 40) * 0.5
  const skin = '#e0a880'
  const sleeve = kocari ? '#f4ead8' : '#1d1a22'
  oval(c, pl.x + pl.w / 2, pl.max + 30.4, pl.w / 2 - lift / 4, 1.2, 'rgba(20,10,20,0.3)')
  for (let i = 0; i < n; i++) {
    const x = pl.x + i * step + step / 2 + (i % 2 ? shimmy : -shimmy)
    stamp(c, v, `hr${kocari}${up}${i % 2}`, x - 6, pl.y, 12, 31, 1, (g) => {
      const line2 = kocari ? '#5a2a26' : '#0d0b12'
      // arms go up to the joined hands
      for (const s of [-1, 1]) {
        line(g, [6 + s * 2.6, 13, 6 + s * 5, 8, 6 + s * 5.2, 2.6], 2.5, mix(sleeve, '#2a1a24', 0.45))
        line(g, [6 + s * 2.6, 13, 6 + s * 5, 8, 6 + s * 5.2, 2.6], 1.7, sleeve)
      }
      // legs
      const raise = up ? 2.8 : 0
      const legs: [number, number][] = [[-1, kocari || i % 2 ? raise : 0], [1, kocari || i % 2 ? 0 : raise]]
      for (const [s, r] of legs) {
        line(g, [6 + s * 1.7, 21, 6 + s * (1.9 + r * 0.3), 25 - r * 0.4, 6 + s * 1.9, 29 - r], 2.3, '#2a2a38')
        oval(g, 6 + s * 2.1, 29.7 - r, 1.9, 1, '#120e16')
      }
      // body
      g.beginPath()
      g.moveTo(2.7, 11.6)
      g.quadraticCurveTo(6, 10, 9.3, 11.6)
      g.lineTo(9, 22)
      g.quadraticCurveTo(6, 23.2, 3, 22)
      g.closePath()
      g.fillStyle = kocari ? '#f4ead8' : '#25202c'
      g.fill()
      g.strokeStyle = line2
      g.lineWidth = 0.6
      g.stroke()
      if (kocari) {
        box(g, 3.4, 11.6, 5.2, 8.2, 1, '#b23430')
        line(g, [6, 12, 6, 19.4], 0.8, '#f2c14e')
        box(g, 3, 19.4, 6, 1.9, 0.7, '#3a2a24')
      } else {
        for (const cy of [13.6, 15.6]) line(g, [4.4, cy, 6, cy + 0.8, 7.6, cy], 0.6, '#d4dce6')
        box(g, 3, 19.6, 6, 1.4, 0.6, '#c8a050')
      }
      line(g, [3.5, 12.4, 3.3, 20.6], 0.6, 'rgba(255,240,215,0.3)')
      // head
      oval(g, 6, 8, 2.9, 3, mix(skin, '#5a2a26', 0.55))
      oval(g, 6, 8, 2.5, 2.6, skin)
      oval(g, 5.1, 8.3, 0.38, 0.5, '#1d1a22')
      oval(g, 7, 8.3, 0.38, 0.5, '#1d1a22')
      line(g, [5.4, 9.6, 6.1, 9.8, 6.8, 9.6], 0.35, '#8a4636')
      g.beginPath()
      g.moveTo(2.9, 7.2)
      g.quadraticCurveTo(3, 4, 6, 4)
      g.quadraticCurveTo(9, 4, 9.1, 7.2)
      g.quadraticCurveTo(6, 5.9, 2.9, 7.2)
      g.fillStyle = kocari ? (i % 2 ? '#d6403a' : '#3f8f5a') : '#1a1418'
      g.fill()
      if (kocari) line(g, [3.2, 7, 6, 6, 8.8, 7], 0.6, '#f2c14e')
      else line(g, [8.6, 6.8, 9.6, 8.4], 0.8, '#1a1418')
    })
  }
  // the line of joined hands is what you stand on
  c.lineCap = 'round'
  line(c, [pl.x + 1, pl.y + 1.2, pl.x + pl.w - 1, pl.y + 1.2], 2.6, kocari ? '#a8937a' : '#0f0c14')
  line(c, [pl.x + 1, pl.y + 1, pl.x + pl.w - 1, pl.y + 1], 1.7, kocari ? '#f8f0e0' : '#3a3344')
  for (let i = 0; i <= n; i++) oval(c, pl.x + i * step, pl.y + 1.1, 1.5, 1.3, skin)
}

/** mixes two '#rrggbb' colours; anything else is returned as it is */
function mix(a: string, b: string, k: number) {
  if (a[0] !== '#' || a.length !== 7) return a
  const p = parseInt(a.slice(1), 16)
  const q = parseInt(b.slice(1), 16)
  const ch = (s: number) => Math.round(((p >> s) & 255) + (((q >> s) & 255) - ((p >> s) & 255)) * k)
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`
}
