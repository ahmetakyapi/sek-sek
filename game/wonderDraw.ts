/**
 * On şehrin mekaniklerinin çizimi (wonders.ts): kayak rayı, top, izafiyet bölgesi, baloncuk, boya, rüzgâr gülü, kanca, yansı, buz bloğu, dilek
 * feneri. Vektör, boyalı görünüm; tuval dünya birimindedir. Durağan parçalar bir kez çizilip basılır (`stamp`), ray eğrileri `Path2D`'dir.
 * Hiçbir anlam yalnız renkte değildir: boyanın şekli (üçgen, daire, kare), rüzgârın oku, duran dünyanın askıda kalan tozu vardır.
 * Arka geçiş (`drawHarika`) yolcudan önce, ön geçiş (`drawHarikaOver`) sonra çağrılır; `drawHarikaTile` düzenleyicinin karosudur.
 */
import { cb, cbc, type CbMode } from './colorBlind'
import type { Frame } from './contraptionDraw'
import { BUBBLE, CANNON, FLAME, RIDE, cannonDir, floatsOn, hookAt, railSlope, railY, timeHolds, twinOf, type Harika, type Rail } from './wonders'
import type { Crate, Platform, Player, World } from './sim'
import { T } from './types'

type C = CanvasRenderingContext2D

export const TAU = Math.PI * 2
export const CREAM = '#fff4dc'
export const GOLD = '#ffd05a'
export const BRASS = { base: '#d49a3c', light: '#ffe39a', deep: '#6a4014' }
export const STONE = { base: '#b9aea2', light: '#e6dccb', deep: '#5e5260' }
export const WOOD = { base: '#a5744a', light: '#dcae78', deep: '#573722' }

export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export const smooth = (v: number) => v * v * (3 - 2 * v)
/** konumdan türeyen sabit zar (0..1) */
export const dice = (n: number) => {
  const s = Math.sin(n * 127.1 + 3.7) * 43758.5453
  return s - Math.floor(s)
}
const wrap = (v: number, n: number) => ((v % n) + n) % n

/* ── Fırçalar ────────────────────────────────────────────── */

export function path(c: C, ...p: number[]) {
  c.beginPath()
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
}
export function stroke(c: C, col: string, w: number) {
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
export function fill(c: C, col: string, edge?: string, w = 0.8) {
  c.fillStyle = col
  c.fill()
  if (edge) stroke(c, edge, w)
}
export function rr(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
}
export function oval(c: C, x: number, y: number, rx: number, ry = rx) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, TAU)
}

const cache = new Map<string, HTMLCanvasElement>()
/** GPU sıfırlanınca hazır parçaların içi silinir: `recover` hepsini bırakır */
export const dropHarikaCache = () => cache.clear()
/** çizilen karenin ölçeği (0: düzenleyici, parçalar doğrudan çizilir), hazır parçaların ölçeği ve renk körü kipi */
let S = 0
/** çizilecek karenin ölçeğini seçer (marvelDraw.ts aynı fırça ve hazır parça deposunu kullanır) */
export const brushAt = (sc: number) => (S = sc)
let stampS = 0
let stampCb: CbMode = 'yok'

/** hiç değişmeyen parça: ölçek başına bir kez çizilir; (x, y) parçanın 0,0'ı, tuval sola `l`, yukarı `u`, sağa `r`, aşağı `d` */
export function stamp(c: C, key: string, x: number, y: number, l: number, u: number, r: number, d: number, paint: (g: C) => void) {
  if (!S) {
    c.save()
    c.translate(x, y)
    paint(c)
    c.restore()
    return
  }
  if (stampS !== S || stampCb !== cb.mode) {
    cache.clear()
    stampS = S
    stampCb = cb.mode
  }
  let cv = cache.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = Math.ceil((l + r) * S)
    cv.height = Math.ceil((u + d) * S)
    const g = cv.getContext('2d')!
    g.scale(S, S)
    g.translate(l, u)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    paint(g)
    if (cache.size > 200) cache.delete(cache.keys().next().value!)
    cache.set(key, cv)
  }
  c.drawImage(cv, x - l, y - u, cv.width / S, cv.height / S)
}

/* ── Boyalar ─────────────────────────────────────────────── */

interface Paint {
  base: string
  light: string
  deep: string
}
const mix = (a: string, b: string, k: number) => {
  const n = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16)
  return '#' + [1, 3, 5].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k).toString(16).padStart(2, '0')).join('')
}
/** boya kodu (1 kırmızı, 2 sarı, 4 mavi; karışım toplamı) → renk; ilk üçü renk körü tablosunda karşılığı olan tonlardır */
const HUES: Readonly<Record<number, string>> = { 1: '#ff5a4a', 2: '#e8a33d', 4: '#4aa8e0', 3: '#ee7a2c', 6: '#58a84a', 5: '#9460d0', 7: '#8a6248' }
let paints: Record<number, Paint> | null = null
let paintsFor: CbMode = 'yok'
export function paintOf(n: number): Paint {
  if (!paints || paintsFor !== cb.mode) {
    paintsFor = cb.mode
    paints = {}
    for (const [k, hex] of Object.entries(HUES)) {
      // sarı turuncudan ayrılsın diye bir ton açık (kırmızı-yeşil kipinin kendi sarısı var)
      const base = k === '2' && cb.mode !== 'kirmizi-yesil' ? '#f6cc3c' : cbc(hex)
      paints[+k] = { base, light: mix(base, '#fff2d0', 0.5), deep: mix(base, '#2c1638', 0.62) }
    }
  }
  return paints[n]
}

/** boyanın şekli: kırmızı üçgen, sarı daire, mavi kare; karışım şekillerin birleşimi (7 çamur: üçü yan yana) */
function sign(c: C, n: number, x: number, y: number, r: number, col: string, edge: string) {
  const m = (n & 1) + ((n >> 1) & 1) + (n >> 2)
  const k = r * [1, 0.76, 0.54][m - 1]
  const step = r * [0, 1.36, 1.12][m - 1]
  let at = x - (step * (m - 1)) / 2
  for (let bit = 1; bit <= 4; bit *= 2) {
    if (!(n & bit)) continue
    if (bit === 1) {
      path(c, at, y - k * 1.05, at + k * 1.08, y + k * 0.86, at - k * 1.08, y + k * 0.86)
      c.closePath()
    } else if (bit === 2) oval(c, at, y, k * 0.96)
    else rr(c, at - k * 0.88, y - k * 0.88, k * 1.76, k * 1.76, k * 0.2)
    stroke(c, edge, r * 0.5)
    fill(c, col)
    at += step
  }
}
/** suyun çizim rengi (çeşmenin damlası) */
const WATER_DROP: Paint = { base: '#a6e2f6', light: '#ffffff', deep: '#2f6f9c' }
/** taşınan ve kaptaki boyanın işareti: damla, içinde şekli; 0 çeşmenin suyu, içinde iki dalga */
function badge(c: C, n: number, x: number, y: number) {
  stamp(c, `damla${n}`, x, y, 8, 12, 8, 8, (g) => {
    const p = n ? paintOf(n) : WATER_DROP
    const r = 5.8
    g.beginPath()
    g.moveTo(0, -r * 1.75)
    g.bezierCurveTo(r * 0.5, -r * 0.95, r, -r * 0.5, r, r * 0.1)
    g.arc(0, r * 0.1, r, 0, Math.PI)
    g.bezierCurveTo(-r, -r * 0.5, -r * 0.5, -r * 0.95, 0, -r * 1.75)
    g.closePath()
    stroke(g, 'rgba(255,246,226,0.9)', 2.6)
    fill(g, p.base, p.deep, 0.9)
    g.beginPath()
    g.arc(0, 0.4, 4.6, 0.3, 1.9)
    stroke(g, 'rgba(40,16,60,0.28)', 1.4)
    if (n) sign(g, n, 0, 0.7, 2.9, CREAM, p.deep)
    else {
      g.beginPath()
      for (const y0 of [-0.6, 2.4]) {
        g.moveTo(-3, y0)
        g.quadraticCurveTo(-1.5, y0 - 2, 0, y0)
        g.quadraticCurveTo(1.5, y0 + 2, 3, y0)
      }
      stroke(g, p.deep, 1)
    }
    g.beginPath()
    g.arc(0, 0.2, 4.7, 3.5, 4.3)
    stroke(g, 'rgba(255,255,255,0.75)', 0.9)
  })
}

/** karonun açık kenarları (1 sol, 2 üst, 4 sağ, 8 alt) boyunca hat; komşusu aynı olan kenar boş kalır */
function sides(g: C, open: number, k: number) {
  const e = T - k
  g.beginPath()
  for (const [bit, x0, y0, x1, y1] of [[1, k, 0, k, T], [2, 0, k, T, k], [4, e, 0, e, T], [8, 0, e, T, e]]) {
    if (!(open & bit)) continue
    g.moveTo(x0, y0)
    g.lineTo(x1, y1)
  }
}

/* ── Haritadan bir kez okunan biçimler ───────────────────── */

interface RailArt {
  steel: Path2D
  beam: Path2D
  body: Path2D
  snow: Path2D
  posts: [number, number, number][]
  arrows: [number, number, number][]
  top: number
  low: number
}
interface Tile {
  x: number
  y: number
  /** boyanın rengi ya da yansının sırası */
  n: number
  open: number
  odd: boolean
}
interface Art {
  rails: RailArt[]
  /** bölge sınırları: x, sütunun tepesi, dibi */
  edges: [number, number, number][]
  /** kancanın asıldığı tavan (px); yoksa -1 */
  hangs: number[]
  /** topun altındaki taşın üstü (px), 3 karodan uzaksa 0 */
  feet: number[]
  /** yansı ekseninin tepesi ve dibi */
  axes: [number, number][]
  walls: Tile[]
  gates: Tile[]
  /** gülün çizilen dönüşü (-1..1), duran zamanın oranı ve son çizim anı */
  vane: number
  hold: number
  at: number
}
const arts = new WeakMap<Harika, Art>()

/** (x, y)'nin karosundan `dir` yönünde ilk taşın satırı; `max` karoda yoksa -1 */
function stoneRow(w: World, x: number, y: number, dir: 1 | -1, max: number) {
  const tx = Math.floor(x / T)
  const ty = Math.floor(y / T)
  for (let i = 1; i <= max; i++) if (ty + i * dir >= 0 && ty + i * dir < w.rows && w.isSolid(tx, ty + i * dir)) return ty + i * dir
  return -1
}

function railArt(w: World, r: Rail): RailArt {
  const a = r.x + 0.5
  const b = r.x + r.w - 0.5
  /** eğriden dik doğrultuda `d` px aşağıda giden yol */
  const along = (d: number, from = a, to = b) => {
    const p = new Path2D()
    for (let x = from; ; x = Math.min(to, x + 4)) {
      const m = railSlope(r, x)
      const k = d / Math.hypot(1, m)
      if (x === from) p.moveTo(x - m * k, railY(r, x) + k)
      else p.lineTo(x - m * k, railY(r, x) + k)
      if (x === to) return p
    }
  }
  // kar kümeleri: kirişin üstünde aralıklı, yürünen çizgiyi kapatmaz
  const snow = new Path2D()
  for (let x = a + 3; x < b - 10; x += 14 + 9 * dice(x)) snow.addPath(along(3.4, x, x + 4 + 5 * dice(x + 1)))
  const posts: [number, number, number][] = []
  const n = r.ys.length
  for (let i = Math.min(1, n - 1); i < n; i += 3) {
    const x = r.x + (i + 0.5) * T
    const row = stoneRow(w, x, railY(r, x), 1, 14)
    if (row >= 0) posts.push([x, railY(r, x) + 4, row * T])
  }
  // ok, inişin ucunda (düz rayda iki uçta)
  const [y0, y1] = [r.ys[0], r.ys[n - 1]]
  const arrows: [number, number, number][] = []
  if (y1 >= y0) arrows.push([b, railY(r, b), Math.atan(railSlope(r, b))])
  if (y0 >= y1) arrows.push([a, railY(r, a), Math.atan(railSlope(r, a)) + Math.PI])
  return { steel: along(1.1), beam: along(4.2), body: along(10), snow, posts, arrows, top: Math.min(...r.ys) - 12, low: Math.max(...r.ys, ...posts.map((p) => p[2])) + 8 }
}

function artOf(w: World, h: Harika): Art {
  let a = arts.get(h)
  if (a) return a
  const tile = (key: number, n: number, same: (k: number) => boolean): Tile => {
    const tx = key % w.cols
    const ty = Math.floor(key / w.cols)
    const open = (tx > 0 && same(key - 1) ? 0 : 1) | (ty === 0 || same(key - w.cols) ? 0 : 2) | (tx < w.cols - 1 && same(key + 1) ? 0 : 4) | (same(key + w.cols) ? 0 : 8)
    return { x: tx * T, y: ty * T, n, open, odd: (tx + ty) % 2 === 1 }
  }
  a = {
    rails: h.rails.map((r) => railArt(w, r)),
    edges: h.zones.flat().map((x) => {
      const ty = Math.max(0, w.level.map.findIndex((row) => row[Math.floor(x / T)] === 'ī'))
      const low = stoneRow(w, x, ty * T, 1, 12)
      const bot = (low >= 0 ? low : ty + 1) * T
      const up = stoneRow(w, x, bot - T, -1, 5)
      return [x, up >= 0 ? (up + 1) * T : bot - 4.4 * T, bot]
    }),
    hangs: h.hooks.map((q) => {
      const row = stoneRow(w, q.x, q.y, -1, 6)
      return row >= 0 ? (row + 1) * T : -1
    }),
    feet: h.cannons.map((q) => Math.max(0, stoneRow(w, q.x, q.y, 1, 3)) * T),
    axes: h.twins.map((t) => {
      const [up, low] = [stoneRow(w, t.ax, t.ty * T, -1, 16), stoneRow(w, t.ax, t.ty * T, 1, 16)]
      return [up >= 0 ? (up + 1) * T : Math.max(0, t.ty - 9) * T, (low >= 0 ? low : t.ty + 6) * T]
    }),
    walls: [...h.walls].map(([k, n]) => tile(k, n, (o) => h.walls.get(o) === n)),
    gates: [...h.gateOf].map(([k, i]) => tile(k, i, (o) => h.gateOf.get(o) === i)),
    vane: h.vane,
    hold: 0,
    at: -1,
  }
  arts.set(h, a)
  return a
}

/** ayaktaki yolcular: kare başına dizi ayrılmaz */
const crew: Player[] = []

/* ── 1. Kayak rayı ───────────────────────────────────────── */

function drawRail(c: C, r: RailArt) {
  for (const [x, y0, y1] of r.posts) {
    path(c, x, y0, x, y1)
    stroke(c, WOOD.deep, 4.2)
    stroke(c, WOOD.base, 2.8)
    path(c, x - 0.8, y0 + 3, x - 0.8, y1 - 2)
    stroke(c, WOOD.light, 0.8)
    // payanda ve dibindeki kar
    if (y1 - y0 > 14) {
      path(c, x - 5, y0 + 1.5, x, y0 + 9, x + 5, y0 + 1.5)
      stroke(c, WOOD.deep, 2.4)
      stroke(c, WOOD.base, 1.3)
    }
    c.beginPath()
    c.ellipse(x, y1, 5.5, 2.4, 0, Math.PI, TAU)
    c.closePath()
    fill(c, '#f4f9ff', '#8fa6c4', 0.7)
  }
  const run = (p: Path2D, col: string, w: number) => {
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke(p)
  }
  run(r.beam, WOOD.deep, 5)
  run(r.beam, WOOD.base, 3.4)
  run(r.steel, '#33486a', 3.4)
  run(r.steel, '#c4dcee', 2)
  run(r.snow, 'rgba(110,136,178,0.9)', 3)
  run(r.snow, '#fbfdff', 2.1)
  for (const [x, y, a] of r.arrows) slideArrow(c, x, y, a)
}

/** çift ok: kayışın yönü */
function slideArrow(c: C, x: number, y: number, a: number) {
  stamp(c, `ok${a.toFixed(2)}`, x, y, 16, 16, 16, 16, (g) => {
    g.rotate(a)
    for (const k of [4, 8.5]) {
      path(g, k, -3.6, k + 3.6, 0, k, 3.6)
      stroke(g, '#5a3a10', 3)
      stroke(g, GOLD, 1.7)
    }
  })
}

/** Cusco'nun Rodadero kayası: yüzyıllardır kayanların cilaladığı oluk; taşın içine oyulu, üstü parlak */
function drawRockSlide(c: C, r: RailArt) {
  const run = (p: Path2D, col: string, w: number) => {
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke(p)
  }
  c.lineCap = 'butt'
  run(r.body, '#4a4650', 21.4)
  run(r.body, '#8c8684', 20)
  run(r.beam, '#a8a29c', 8)
  run(r.steel, '#57525c', 3.6)
  run(r.steel, '#e6ddcc', 2.2)
  c.lineCap = 'round'
  for (const [x, y, a] of r.arrows) slideArrow(c, x, y, a)
}

/** kayanın ayağındaki iki kısa kayak ve ardındaki kar tozu; taş kaydırakta yalnız toz */
function drawSkier(c: C, r: Rail, p: Player, t: number, rock: boolean) {
  const x = p.x + p.w / 2
  const dir = p.rideV < 0 ? -1 : 1
  const fast = clamp((Math.abs(p.rideV) - 90) / 200)
  // engelde duran yolcunun ardında toz yok
  for (let i = 0; i < (p.vx === 0 ? 0 : 8); i++) {
    const u = (t * 1.6 + i / 8) % 1
    const back = x - dir * (6 + u * (16 + 22 * fast))
    oval(c, back, railY(r, back) - 2 - u * (3 + (i % 3) * 4.4), 1.8 + 3.2 * u)
    c.globalAlpha = (0.8 + 0.2 * fast) * (1 - u * u)
    if (rock) fill(c, i % 3 ? '#efe2c4' : '#d4c09a', 'rgba(120,92,70,0.5)', 0.7)
    else fill(c, i % 3 ? '#ffffff' : '#d4e4f8', 'rgba(110,140,190,0.55)', 0.7)
  }
  c.globalAlpha = 1
  if (rock) return
  c.save()
  c.translate(x, p.y + p.h)
  c.rotate(Math.atan(railSlope(r, x)))
  c.scale(dir, 1)
  for (const far of [true, false]) {
    const k = far ? 1.7 : 0
    c.beginPath()
    c.moveTo(k - 10, -0.4 - k)
    c.lineTo(k + 8, -0.4 - k)
    c.quadraticCurveTo(k + 11, -0.6 - k, k + 12.6, -3.2 - k)
    stroke(c, '#4e1614', 2.7)
    stroke(c, far ? '#a83428' : '#e0503c', 1.5)
  }
  path(c, -6, -0.8, -1, -0.8)
  stroke(c, '#ffe2c4', 0.7)
  c.restore()
}

/* ── 2. Top ──────────────────────────────────────────────── */

/** namlunun adım değiştirirken dönme süresi (sn): kısa, yeni yön hemen okunur */
const SWING_T = 0.12
const angleAt = (h: Harika, i: number, clock: number) => {
  const [dx, dy] = cannonDir(h.cannons[i], clock)
  return Math.atan2(dx, -dy)
}
/** namlunun çizilen açısı (radyan, 0 yukarı, saat yönü artı): adımlar arasında yumuşak döner */
export function cannonAim(h: Harika, i: number, clock: number): number {
  const since = clock - Math.floor(clock / CANNON.tick + 1e-6) * CANNON.tick
  const to = angleAt(h, i, clock)
  if (since >= SWING_T) return to
  const from = angleAt(h, i, Math.max(0, clock - CANNON.tick))
  const d = to - from
  return from + (d - Math.round(d / TAU) * TAU) * smooth(clamp(since / SWING_T))
}

/** tunç namlu, ucu yukarı; ışık döndükçe hep ekranın sol üstünde kalır */
function barrel(c: C, x: number, y: number, a: number, mouth: boolean) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  if (mouth) {
    oval(c, 0, -11.6, 7.6, 3)
    fill(c, '#3a2024', '#4e2a14', 1)
  }
  c.beginPath()
  c.moveTo(-7, -11)
  c.lineTo(-8.4, 4)
  c.bezierCurveTo(-8.8, 13.6, 8.8, 13.6, 8.4, 4)
  c.lineTo(7, -11)
  c.closePath()
  fill(c, '#b87838', '#4e2a14', 1.2)
  // ekrandaki sol üst, namlunun hangi yanına düşüyor
  const lit = Math.cos(a) + Math.sin(a) >= 0 ? -1 : 1
  path(c, lit * -5.2, -9, lit * -6.2, 4, lit * -4.4, 8.6)
  stroke(c, 'rgba(70,30,56,0.42)', 3.4)
  path(c, lit * 3.6, -8.6, lit * 4.8, 4)
  stroke(c, '#eebc74', 3)
  path(c, lit * 4.3, -7.6, lit * 5, -1)
  stroke(c, 'rgba(255,244,214,0.85)', 1)
  // kuşaklar ve ağız bileziği
  path(c, -7.8, -2, 7.8, -2)
  stroke(c, '#4e2a14', 2.8)
  stroke(c, '#d99a50', 1.5)
  path(c, -8.4, 4.4, 8.4, 4.4)
  stroke(c, '#4e2a14', 2.8)
  stroke(c, '#d99a50', 1.5)
  rr(c, -8.8, -11.6, 17.6, 4, 1.9)
  fill(c, '#d99a50', '#4e2a14', 1.1)
  path(c, lit * 7, -10.4, lit, -10.4)
  stroke(c, '#ffe4ae', 1.1)
  c.restore()
}

/** `low`: kaidenin topun ortasından aşağı boyu; `held` altında taş var (yoksa yuvarlak karınlı asılı taş) */
function carriage(c: C, x: number, y: number, low: number, held: boolean) {
  stamp(c, `kaide${low}${held ? 1 : 0}`, x, y, 16, 6, 16, low + 4, (g) => {
    g.beginPath()
    g.moveTo(-9, 2)
    g.lineTo(9, 2)
    if (held) {
      g.lineTo(12, low)
      g.lineTo(-12, low)
    } else {
      g.bezierCurveTo(13, low * 0.8, 6, low + 2, 0, low + 2)
      g.bezierCurveTo(-6, low + 2, -13, low * 0.8, -9, 2)
    }
    g.closePath()
    fill(g, '#c2a47c', '#5c4030', 1.1)
    path(g, 7, 4, held ? 9.4 : 5, low - 1.4)
    stroke(g, 'rgba(84,48,70,0.32)', 3.2)
    path(g, -7.4, 4, held ? -9.6 : -5, low - 1.6)
    stroke(g, '#f2dcae', 1.5)
    // taş sıraları
    g.beginPath()
    for (let y = 13, i = 0; y < low - 3; y += 8, i++) {
      const half = held ? 9 + (3 * y) / low : 8
      g.moveTo(-half, y)
      g.lineTo(half, y)
      g.moveTo(i % 2 ? 3 : -2, y)
      g.lineTo(i % 2 ? 3 : -2, Math.min(low, y + 8))
    }
    stroke(g, 'rgba(92,64,48,0.6)', 0.8)
    for (const s of [-1, 1]) {
      oval(g, s * 9.4, 5.6, 5)
      fill(g, WOOD.base, WOOD.deep, 1.5)
      g.beginPath()
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 4 + 0.2
        g.moveTo(s * 9.4 - Math.cos(a) * 4, 5.6 - Math.sin(a) * 4)
        g.lineTo(s * 9.4 + Math.cos(a) * 4, 5.6 + Math.sin(a) * 4)
      }
      stroke(g, WOOD.deep, 0.8)
      oval(g, s * 9.4, 5.6, 1.6)
      fill(g, BRASS.base, WOOD.deep, 0.7)
      g.beginPath()
      g.arc(s * 9.4, 5.6, 4.1, 3.4, 4.9)
      stroke(g, WOOD.light, 0.9)
    }
  })
}

function drawCannon(c: C, h: Harika, i: number, foot: number, clock: number) {
  const q = h.cannons[i]
  carriage(c, q.x, q.y, foot ? foot - q.y : 15, foot > 0)
  // durakları: namlunun döneceği yönler (sallanan beş, dönen sekiz), şimdiki yanık
  const now = angleAt(h, i, clock)
  for (let k = q.spin ? -3 : -2; k <= (q.spin ? 4 : 2); k++) {
    const a = k * (q.spin ? Math.PI / 4 : Math.PI / 6)
    const d = a - now
    const on = Math.abs(d - Math.round(d / TAU) * TAU) < 0.1
    oval(c, q.x + Math.sin(a) * 20, q.y - Math.cos(a) * 20, on ? 2 : 1.3)
    fill(c, on ? GOLD : 'rgba(255,244,220,0.75)', 'rgba(72,42,30,0.75)', 0.7)
  }
  barrel(c, q.x, q.y, cannonAim(h, i, clock), true)
}

/** içindeki yolcunun önü: namlu yeniden (yalnız baş dışarıda), fitil ve noktalı atış yolu */
function drawLoaded(c: C, w: World, h: Harika, p: Player, f: Frame, clock: number) {
  const q = h.cannons[p.rideI]
  const a = cannonAim(h, p.rideI, clock)
  barrel(c, q.x, q.y, a, false)
  oval(c, q.x, q.y + 1, 2.8)
  fill(c, BRASS.light, BRASS.deep, 1)
  // fitil: kendiliğinden atışa kalan süre
  const [ux, uy] = [-Math.sin(a), Math.cos(a)]
  const end = 13 + 8 * clamp(1 - p.rideT / CANNON.wait)
  path(c, q.x + ux * 11, q.y + uy * 11, q.x + ux * end, q.y + uy * end)
  stroke(c, '#5a3a22', 2)
  stroke(c, '#e8cfa0', 1)
  oval(c, q.x + ux * end, q.y + uy * end, 1.8 + 0.6 * Math.sin(f.t * 20))
  fill(c, '#ffb84a', '#a8401c', 0.7)
  const [dx, dy] = cannonDir(q, clock)
  const far = CANNON.speed * CANNON.fly
  let last = 0
  for (const halo of [true, false]) {
    c.beginPath()
    for (let d = 28; d < far - 6; d += 11) {
      const x = q.x + dx * d
      const y = q.y + dy * d
      // yolcunun kutusuyla bakılır: ortası geçip omzu takılan atışta noktalar taşın ardına uzanıyordu (Valletta, elle oynandı)
      if (w.boxHitsSolid(x - p.w / 2, y - p.h / 2, p.w, p.h)) break
      last = d
      const r = 1.7 - (0.7 * d) / far + (halo ? 0.8 : 0)
      c.moveTo(x + r, y)
      c.arc(x, y, r, 0, TAU)
    }
    fill(c, halo ? 'rgba(62,34,40,0.6)' : '#fff2c4')
  }
  if (last < far - 18) return
  oval(c, q.x + dx * far, q.y + dy * far, 4.2)
  stroke(c, 'rgba(62,34,40,0.6)', 2.6)
  stroke(c, '#fff2c4', 1.4)
}

/* ── 3. İzafiyet bölgesi ─────────────────────────────────── */

/** saat kadranlı ince sütun; `hold` duran dünyanın oranı */
function clockPost(c: C, x: number, top: number, bot: number, clock: number, hold: number) {
  stamp(c, `saat${bot - top}`, x, top, 12, 5, 12, bot - top + 3, (g) => {
    const low = bot - top
    rr(g, -2.6, 8, 5.2, low - 9, 1)
    fill(g, '#93a08a', '#44503f', 0.9)
    path(g, -1.3, 12, -1.3, low - 4)
    stroke(g, '#d3dcc0', 1)
    path(g, 1.6, 12, 1.6, low - 4)
    stroke(g, 'rgba(48,46,78,0.35)', 1.2)
    rr(g, -5, low - 3, 10, 3, 0.9)
    fill(g, '#aab59e', '#44503f', 0.8)
    rr(g, -3.8, low - 6, 7.6, 3, 0.9)
    fill(g, '#aab59e', '#44503f', 0.8)
    oval(g, 0, 7, 9.4)
    fill(g, BRASS.base, BRASS.deep, 1)
    g.beginPath()
    g.arc(0, 7, 8.4, 3.3, 4.9)
    stroke(g, BRASS.light, 1)
    oval(g, 0, 7, 7.2)
    fill(g, CREAM, BRASS.deep, 0.7)
  })
  const y = top + 7
  if (hold > 0.02) {
    oval(c, x, y, 6.9)
    c.globalAlpha = 0.75 * hold
    fill(c, '#9cc0f4')
    c.globalAlpha = 1
  }
  c.beginPath()
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12
    const r = k % 3 ? 5.7 : 5
    c.moveTo(x + Math.sin(a) * r, y - Math.cos(a) * r)
    c.lineTo(x + Math.sin(a) * 6.4, y - Math.cos(a) * 6.4)
  }
  stroke(c, '#5e4636', 0.7)
  // yelkovan dünyanın saatidir: dünya durunca o da durur
  const m = clock * 1.6
  path(c, x, y, x + Math.sin(m / 6 + 1) * 3.2, y - Math.cos(m / 6 + 1) * 3.2)
  stroke(c, '#4a3440', 1.5)
  path(c, x, y, x + Math.sin(m) * 5, y - Math.cos(m) * 5)
  stroke(c, '#4a3440', 1)
  oval(c, x, y, 1)
  fill(c, '#c8503c')
}

function drawZones(c: C, w: World, h: Harika, a: Art, f: Frame, clock: number) {
  h.zones.forEach(([x0, x1], i) => {
    const l = Math.max(x0, f.x)
    const wide = Math.min(x1, f.x + f.w) - l
    if (wide <= 0) return
    c.globalAlpha = 0.05 * (1 - a.hold)
    c.fillStyle = '#ffc67c'
    c.fillRect(l, f.y, wide, f.h)
    c.globalAlpha = 0.14 * a.hold
    c.fillStyle = '#86aef0'
    c.fillRect(l, f.y, wide, f.h)
    // bölgenin tozu dünyanın saatiyle süzülür: dünya durunca havada asılı kalır
    c.beginPath()
    for (let k = 0; k < 22; k++) {
      const x = x0 + dice(k + i * 31) * (x1 - x0)
      const y = f.y + wrap(dice(k + 7) * f.h + clock * (9 + 8 * dice(k + 3)) - f.y, f.h)
      if (w.isSolid(Math.floor(x / T), Math.floor(y / T))) continue
      const r = 0.8 + 0.9 * dice(k + 11)
      c.moveTo(x + r, y)
      c.arc(x, y, r, 0, TAU)
    }
    c.globalAlpha = 0.4 + 0.45 * a.hold
    fill(c, a.hold > 0.5 ? '#eaf3ff' : '#ffe9bc')
    c.globalAlpha = 1
  })
  for (const [x, top, bot] of a.edges) {
    if (x < f.x - 14 || x > f.x + f.w + 14) continue
    if (top - 8 > f.y) {
      c.setLineDash([2, 5])
      path(c, x, top - 8, x, f.y)
      stroke(c, a.hold > 0.5 ? 'rgba(220,234,255,0.55)' : 'rgba(255,232,186,0.5)', 1.2)
      c.setLineDash([])
    }
    clockPost(c, x, top, bot, clock, a.hold)
  }
}

/* ── 4. Baloncuk ─────────────────────────────────────────── */

/** yanardöner küre; `k` ezilme (yatay artı), `warn` patlamaya yakınlık */
function sphere(c: C, x: number, y: number, r: number, t: number, k: number, warn: number) {
  const rx = r * (1 + k)
  const ry = r * (1 - k)
  oval(c, x, y, rx, ry)
  fill(c, 'rgba(206,234,255,0.2)', 'rgba(58,84,140,0.6)', 1.7)
  const spin = Math.sin(t * 0.9) * 0.4
  const arc = (q: number, from: number, to: number, col: string, wide: number) => {
    c.beginPath()
    c.ellipse(x, y, rx * q, ry * q, 0, from + spin, to + spin)
    stroke(c, col, wide)
  }
  arc(0.86, -0.7, 0.9, 'rgba(255,158,206,0.75)', r * 0.13)
  arc(0.87, 1.1, 2.6, 'rgba(120,226,232,0.75)', r * 0.13)
  arc(0.74, 0.1, 1.7, 'rgba(255,226,140,0.5)', r * 0.08)
  oval(c, x, y, Math.max(0, rx - 0.2), Math.max(0, ry - 0.2))
  stroke(c, warn ? cbc('#ff9a4a') : 'rgba(255,255,255,0.92)', warn ? 1.3 : 0.9)
  c.beginPath()
  c.ellipse(x - rx * 0.44, y - ry * 0.5, r * 0.25, r * 0.13, -0.75, 0, TAU)
  fill(c, 'rgba(255,255,255,0.95)')
  oval(c, x + rx * 0.45, y + ry * 0.5, r * 0.07)
  fill(c, 'rgba(255,255,255,0.8)')
}

function drawBubbles(c: C, h: Harika, f: Frame) {
  h.bubbles.forEach((b, i) => {
    if (!inView(f, b.x, b.y, 20)) return
    const grow = b.active ? 1 : smooth(clamp(1 - b.timer / 0.4))
    if (grow < 1) {
      // döneceği yer
      oval(c, b.x, b.y, 6)
      c.setLineDash([1.6, 2.8])
      stroke(c, 'rgba(70,96,150,0.45)', 1.8)
      stroke(c, 'rgba(236,248,255,0.8)', 1)
      c.setLineDash([])
    }
    if (grow > 0) sphere(c, b.x, b.y + Math.sin(f.t * 1.7 + i * 2) * 1.6, 10.5 * grow, f.t + i, 0.035 * Math.sin(f.t * 2.3 + i), 0)
  })
}

/** yolcuyu taşıyan baloncuk: gövdenin ortasında; büyüyerek sarar, sonunda titrer */
function drawBubbleRide(c: C, p: Player, f: Frame) {
  const left = p.rideT + f.lag
  const warn = clamp((1.2 - left) / 1.2)
  const r = 10.5 + 7.5 * smooth(clamp((BUBBLE.time - left) / 0.22))
  const shake = warn ? Math.sin(f.t * 44) * (0.4 + 0.9 * warn) : 0
  sphere(c, p.x + p.w / 2 + shake, p.y + p.h / 2 - 4, r, f.t, Math.min(0.07, Math.abs(p.vx) * 0.0007) + 0.03 * Math.sin(f.t * (warn ? 20 : 3)), warn)
}

/* ── 5. Boya ─────────────────────────────────────────────── */

function drawFountain(c: C, x: number, low: number, t: number) {
  stamp(c, 'cesme', x, low, 11, 22, 11, 3, (g) => {
    path(g, 0, -4, 0, -16)
    stroke(g, STONE.deep, 5)
    stroke(g, STONE.base, 3.4)
    path(g, -0.9, -5, -0.9, -15)
    stroke(g, STONE.light, 1)
    oval(g, 0, -17.4, 2.6)
    fill(g, STONE.light, STONE.deep, 0.9)
    g.beginPath()
    g.moveTo(-9.6, -8)
    g.bezierCurveTo(-9, 0, -4, -1, -4, 0)
    g.lineTo(4, 0)
    g.bezierCurveTo(4, -1, 9, 0, 9.6, -8)
    g.closePath()
    fill(g, STONE.base, STONE.deep, 1)
    path(g, -7.4, -5.6, -5, -2.6)
    stroke(g, STONE.light, 1.3)
    oval(g, 0, -8, 9.6, 2.3)
    fill(g, '#7fd0ea', STONE.deep, 1)
  })
  // iki yana dökülen su ve halkaları
  c.beginPath()
  for (let s = -1; s < 2; s += 2) {
    c.moveTo(x, low - 16.6)
    c.quadraticCurveTo(x + s * 5.6, low - 17.6, x + s * 6.2, low - 8.2)
  }
  stroke(c, 'rgba(46,112,160,0.55)', 2.8)
  stroke(c, '#c4f0fc', 1.6)
  for (let s = -1; s < 2; s += 2) {
    const u = (t * 1.6 + (s + 1) * 0.25) % 1
    oval(c, x + s * 6 * (0.6 + 0.4 * u), low - 14 + 5.6 * u, 0.9)
    fill(c, '#ffffff')
    oval(c, x + s * 6, low - 8, 1 + 2 * u, 0.3 + 0.7 * u)
    c.globalAlpha = 1 - u
    stroke(c, '#ffffff', 0.7)
    c.globalAlpha = 1
  }
}

function drawPot(c: C, x: number, low: number, n: number, bob: number) {
  stamp(c, `kap${n}`, x, low, 10, 11, 10, 3, (g) => {
    const p = paintOf(n)
    g.beginPath()
    g.moveTo(-8, -7.6)
    g.bezierCurveTo(-8.6, -2, -6, 0, -4, 0)
    g.lineTo(4, 0)
    g.bezierCurveTo(6, 0, 8.6, -2, 8, -7.6)
    g.closePath()
    fill(g, '#b0673f', '#54281c', 1)
    path(g, -6, -5, -4.6, -1.8)
    stroke(g, '#e8a878', 1.4)
    path(g, 6, -4.6, 4.8, -1.8)
    stroke(g, 'rgba(60,22,56,0.35)', 1.8)
    // ağız, içinde boya, kenardan akan iki damla
    oval(g, 0, -7.6, 8.4, 2.5)
    fill(g, p.base, '#54281c', 1.1)
    path(g, -3.2, -5.6, -3.2, -1.2)
    stroke(g, p.deep, 2.8)
    stroke(g, p.base, 1.9)
    path(g, 2.4, -5.6, 2.4, -2.8)
    stroke(g, p.deep, 2.8)
    stroke(g, p.base, 1.9)
    oval(g, -2, -8, 3.6, 0.8)
    fill(g, p.light)
  })
  badge(c, n, x, low - 17 + bob)
}

/** boyalı taş: yolcunun rengindeyse soluk ve kesik kenarlı (geçirir), değilse dolu */
function drawPaintWall(c: C, q: Tile, pass: boolean) {
  stamp(c, `tas${q.n}${pass ? 'a' : 'd'}${q.open}${q.odd ? 1 : 0}`, q.x, q.y, 1.5, 1.5, T + 1.5, T + 1.5, (g) => {
    const p = paintOf(q.n)
    if (pass) {
      g.globalAlpha = 0.24
      g.fillStyle = p.light
      g.fillRect(0, 0, T, T)
      g.globalAlpha = 0.9
      g.lineCap = 'butt'
      g.setLineDash([3, 3])
      sides(g, q.open, 0.6)
      stroke(g, p.deep, 1.8)
      stroke(g, p.light, 1)
      g.setLineDash([])
      g.globalAlpha = 0.5
      if (q.odd) sign(g, q.n, 8, 8.2, 3.2, p.light, p.deep)
      return
    }
    g.fillStyle = p.base
    g.fillRect(0, 0, T, T)
    g.fillStyle = mix(p.base, p.light, 0.45)
    g.fillRect(0, 0.6, T, 2.2)
    g.fillStyle = 'rgba(52,20,72,0.2)'
    g.fillRect(0, T - 3.4, T, 3.4)
    if (q.open & 4) g.fillRect(T - 3, 0, 3, T)
    g.fillStyle = 'rgba(255,240,206,0.34)'
    if (q.open & 1) g.fillRect(0.6, 0, 2, T)
    // derz: bir karoda tek taş (şekli taşır), yanındakinde iki yarım
    path(g, 0, T, T, T)
    stroke(g, p.deep, 0.8)
    if (q.odd) sign(g, q.n, 8, 8, 4, CREAM, p.deep)
    else {
      path(g, 8, 0.4, 8, T)
      stroke(g, p.deep, 0.7)
      path(g, 9.2, 2, 9.2, T - 3)
      stroke(g, 'rgba(255,240,206,0.4)', 0.8)
    }
    sides(g, q.open, 0.4)
    stroke(g, p.deep, 1.4)
  })
}

/* ── 6. Rüzgâr gülü ve yelkenli taş ──────────────────────── */

/** `k` çizilen dönüş (-1..1), `now` rüzgârın kendisi: levhada yanan işaret */
function drawVane(c: C, x: number, low: number, k: number, now: number, t: number) {
  stamp(c, 'direk', x, low, 12, 34, 12, 3, (g) => {
    path(g, 0, 0, 0, -31)
    stroke(g, '#33323f', 3.4)
    stroke(g, '#77788e', 2)
    path(g, -0.6, -3, -0.6, -29)
    stroke(g, '#c4c6d8', 0.6)
    g.beginPath()
    g.ellipse(0, 0, 6.5, 3.4, 0, Math.PI, TAU)
    g.closePath()
    fill(g, STONE.base, STONE.deep, 0.9)
    rr(g, -10.4, -16, 20.8, 8.4, 2.4)
    fill(g, '#f6e8c8', '#5a3a22', 1)
  })
  // levha: sol, durgun, sağ
  for (let d = -1; d < 2; d++) {
    if (d) {
      path(c, x + d * 8.6, low - 11.8, x + d * 4.4, low - 14.4, x + d * 4.4, low - 9.2)
      c.closePath()
    } else oval(c, x, low - 11.8, 1.9)
    const on = now === d
    fill(c, on ? '#e8862a' : '#d8c6a0', on ? '#6a3208' : '#b09a74', on ? 0.9 : 0.5)
  }
  // pirinç kuş: rüzgâr nereye itiyorsa oraya bakar; durgunken yüzü bize döner
  c.save()
  c.translate(x, low - 31)
  c.rotate((1 - Math.abs(k)) * 0.04 * Math.sin(t * 1.3) + Math.abs(k) * 0.05 * Math.sin(t * 7))
  if (Math.abs(k) < 0.3) {
    path(c, -4, 0, 4, 0)
    stroke(c, BRASS.deep, 3)
    stroke(c, BRASS.base, 1.6)
    oval(c, 0, -5.4, 5.6, 5)
    fill(c, BRASS.base, BRASS.deep, 1.1)
    oval(c, 0, -10, 3.9)
    fill(c, BRASS.base, BRASS.deep, 1.1)
    oval(c, -0.9, -5.4, 2.8, 3)
    fill(c, BRASS.light)
    for (let s = -1; s < 2; s += 2) {
      oval(c, s * 1.7, -10.6, 0.7)
      fill(c, '#3e2410')
    }
    path(c, -1.2, -9.4, 1.2, -9.4, 0, -7.4)
    c.closePath()
    fill(c, '#e8862a', BRASS.deep, 0.5)
    c.restore()
    return
  }
  c.scale(k, 1)
  path(c, -12, 0, 13, 0)
  stroke(c, BRASS.deep, 3)
  stroke(c, BRASS.base, 1.6)
  path(c, 11.5, -4.4, 18, 0, 11.5, 4.4)
  c.closePath()
  fill(c, GOLD, BRASS.deep, 1.1)
  path(c, -10, 0, -15.5, -3.8, -13.6, 0, -15.5, 3.8)
  c.closePath()
  fill(c, BRASS.base, BRASS.deep, 1)
  // kuyruk, sırt, baş, gaga, karın
  c.beginPath()
  c.moveTo(-9.5, -10.6)
  c.bezierCurveTo(-6, -4.4, -2, -8.4, 1.4, -8.4)
  c.bezierCurveTo(1.6, -14, 8.4, -14.6, 8, -10)
  c.lineTo(11, -8.8)
  c.lineTo(7.4, -7.8)
  c.bezierCurveTo(6.6, -0.6, -5.4, 0.4, -9.5, -10.6)
  c.closePath()
  fill(c, BRASS.base, BRASS.deep, 1.1)
  c.beginPath()
  c.moveTo(-5, -5.6)
  c.quadraticCurveTo(-1, -8.2, 3.6, -5.8)
  c.quadraticCurveTo(-0.5, -2.4, -5, -5.6)
  fill(c, BRASS.light)
  oval(c, 5.6, -10.4, 0.8)
  fill(c, '#3e2410')
  c.restore()
}

/** esinti: dünyaya bağlı, seyrek, bazısının ucu kıvrık çizgiler */
function drawGusts(c: C, f: Frame, k: number) {
  const d = k < 0 ? -1 : 1
  c.beginPath()
  for (let i = 0; i < 13; i++) {
    const x = f.x - 80 + wrap(dice(i) * (f.w + 160) + d * f.t * (150 + 70 * dice(i + 20)) - f.x, f.w + 160)
    const y = f.y + wrap(dice(i + 40) * f.h - f.y, f.h)
    const len = 26 + 20 * dice(i + 60)
    const sway = Math.sin(f.t * 2 + i) * 2
    c.moveTo(x - d * len, y)
    c.bezierCurveTo(x - d * len * 0.6, y - 3 + sway, x - d * len * 0.3, y + 3 - sway, x, y)
    if (i % 3 === 0) c.bezierCurveTo(x + d * 7, y - 1.5, x + d * 6, y - 7, x + d * 1.5, y - 5)
  }
  c.globalAlpha = Math.abs(k)
  stroke(c, 'rgba(60,72,112,0.2)', 2)
  stroke(c, 'rgba(255,255,255,0.62)', 1)
  c.globalAlpha = 1
}

/** direk ve şişen yelken: dibi (x, y) */
function sail(c: C, x: number, y: number, k: number, t: number) {
  path(c, x, y, x, y - 27)
  stroke(c, WOOD.deep, 3)
  stroke(c, WOOD.base, 1.7)
  const puff = k * 11 + Math.sin(t * (4 + 5 * Math.abs(k))) * (1.2 - 0.5 * Math.abs(k))
  const half = 6.5
  c.beginPath()
  c.moveTo(x - half, y - 26)
  c.lineTo(x + half, y - 26)
  c.quadraticCurveTo(x + half + puff, y - 15, x + half - puff * 0.1, y - 6)
  c.quadraticCurveTo(x + puff * 0.6, y - 4, x - half - puff * 0.1, y - 6)
  c.quadraticCurveTo(x - half + puff, y - 15, x - half, y - 26)
  c.closePath()
  fill(c, '#f6e6c4', '#7a4a30', 1.1)
  path(c, x - half + 1.4 + puff * 0.2, y - 22.6, x + half - 1.4 + puff * 0.2, y - 22.6)
  stroke(c, '#d8583c', 2.4)
  c.beginPath()
  c.moveTo(x + half - 1.6, y - 20)
  c.quadraticCurveTo(x + half - 2 + puff, y - 14, x + half - 2 - puff * 0.1, y - 8)
  stroke(c, 'rgba(120,84,120,0.35)', 2)
  path(c, x - half - 1, y - 26, x + half + 1, y - 26)
  stroke(c, WOOD.deep, 2.6)
  stroke(c, WOOD.light, 1.3)
}

/** yelkenli taşın gövdesi; üstü düz ve açık: basılan yüz */
function raft(c: C, x: number, y: number, wide: number) {
  stamp(c, `yelkentas${wide}`, x, y, 2, 2, wide + 2, 13, (g) => {
    g.beginPath()
    g.moveTo(1.4, 0.4)
    g.lineTo(wide - 1.4, 0.4)
    g.quadraticCurveTo(wide + 0.4, 5, wide - 4, 7.4)
    g.quadraticCurveTo(wide * 0.6, 12.4, wide * 0.4, 10.6)
    g.quadraticCurveTo(4, 9, 1, 5)
    g.closePath()
    fill(g, STONE.base, STONE.deep, 1.1)
    path(g, 2, 1.4, wide - 2.4, 1.4)
    stroke(g, '#f2ead8', 1.8)
    path(g, wide - 3, 4.4, wide * 0.6, 9)
    stroke(g, 'rgba(74,58,96,0.35)', 2.4)
    path(g, wide * 0.3, 3.4, wide * 0.36, 7.4, wide * 0.3, 9)
    stroke(g, 'rgba(74,58,96,0.4)', 0.7)
  })
}

function drawSail(c: C, pl: Platform, k: number, t: number) {
  // yolu: iki ucunda durak
  c.setLineDash([0.01, 4])
  path(c, pl.min + 3, pl.y + 3, pl.max + pl.w - 2, pl.y + 3)
  stroke(c, 'rgba(46,28,34,0.3)', 2.1)
  stroke(c, 'rgba(255,238,200,0.65)', 1.3)
  c.setLineDash([])
  c.beginPath()
  c.moveTo(pl.min, pl.y)
  c.lineTo(pl.min, pl.y + 6)
  c.moveTo(pl.max + pl.w, pl.y)
  c.lineTo(pl.max + pl.w, pl.y + 6)
  stroke(c, 'rgba(46,28,34,0.55)', 1.5)
  sail(c, pl.x + pl.w / 2, pl.y, k, t)
  raft(c, pl.x, pl.y, pl.w)
}

/* ── 7. Kanca ────────────────────────────────────────────── */

/** pirinç halka (x, y); zinciri `top` px yukarıdan iner, `roof` taş tavana bağlı (yoksa küçük tahta makaraya) */
function drawHook(c: C, x: number, y: number, top: number, roof: boolean) {
  stamp(c, `kanca${top}${roof ? 1 : 0}`, x, y, 11, top + 5, 11, 11, (g) => {
    if (roof) {
      rr(g, -4, -top - 0.6, 8, 3, 1)
      fill(g, BRASS.base, BRASS.deep, 0.9)
    } else {
      rr(g, -7, -top - 2.4, 14, 5, 2.2)
      fill(g, WOOD.base, WOOD.deep, 1)
      path(g, -5, -top - 1, 4, -top - 1)
      stroke(g, WOOD.light, 0.9)
    }
    for (let k = -top + 4, i = 0; k < -9; k += 3.6, i++) {
      oval(g, 0, k, i % 2 ? 0.7 : 1.5, 2.2)
      stroke(g, BRASS.deep, 1.8)
      stroke(g, BRASS.base, 0.9)
    }
    oval(g, 0, 0, 7)
    stroke(g, BRASS.deep, 4.4)
    stroke(g, BRASS.base, 2.9)
    g.beginPath()
    g.arc(0, 0, 7.4, 3.2, 5)
    stroke(g, '#fff0bc', 1.2)
    rr(g, -2.2, -9.8, 4.4, 3.4, 1.2)
    fill(g, BRASS.light, BRASS.deep, 0.8)
  })
}

/** şimdi dash atsa tutacağı halka: parlar, çevresinde halka atar, yolcudan oraya soluk noktalar uzanır */
function drawHookCue(c: C, w: World, h: Harika, p: Player, t: number) {
  if (p.ride === RIDE.cannon || p.ride === RIDE.hook) return
  let i = hookAt(w, h, p, 0, 0)
  // baktığı yanda yok, yukarı basınca var: aynı parıltı, yanında yukarı ok
  const up = i < 0
  if (up) i = hookAt(w, h, p, 0, -1)
  if (i < 0) return
  const q = h.hooks[i]
  const pulse = 0.5 + 0.5 * Math.sin(t * 6)
  oval(c, q.x, q.y, 15 + pulse)
  fill(c, 'rgba(255,218,110,0.2)')
  oval(c, q.x, q.y, 10.5 + pulse)
  fill(c, 'rgba(255,218,110,0.2)')
  oval(c, q.x, q.y, 7)
  stroke(c, '#fff3c0', 2.2)
  oval(c, q.x, q.y, 12 + pulse * 1.6)
  stroke(c, 'rgba(92,52,20,0.55)', 2.4)
  stroke(c, GOLD, 1.3)
  const x = p.x + p.w / 2
  const y = p.y + p.h / 2
  const d = Math.hypot(q.x - x, q.y - y)
  for (const halo of [true, false]) {
    c.beginPath()
    for (let s = 20; s < d - 15; s += 8) {
      const r = halo ? 1.5 : 0.9
      c.moveTo(x + ((q.x - x) * s) / d + r, y + ((q.y - y) * s) / d)
      c.arc(x + ((q.x - x) * s) / d, y + ((q.y - y) * s) / d, r, 0, TAU)
    }
    fill(c, halo ? 'rgba(62,34,40,0.45)' : 'rgba(255,240,190,0.9)')
  }
  if (!up) return
  path(c, q.x + 14, q.y - 12, q.x + 18, q.y - 16.4, q.x + 22, q.y - 12)
  stroke(c, 'rgba(92,52,20,0.8)', 3.6)
  stroke(c, GOLD, 2)
}

/** asılan yolcunun ellerinin kutu ortasından halkaya doğru uzaklığı (px); render.ts pozu da bunu kullanır */
export const HOOK_ARM = 15
/** taşıyana biniş geçişi (sn): gövde ve poz yeni yerine bu sürede akar (render.ts) */
export const BOARD_T = 0.13

function drawRope(c: C, h: Harika, p: Player) {
  const q = h.hooks[p.rideI]
  const x = p.x + p.w / 2
  const y = p.y + p.h / 2
  const d = Math.max(1, Math.hypot(q.x - x, q.y - y))
  // ip gövdeden atılır: eller ipe uzanana dek (render.ts binişi) ucu yolcunun göğsünde kalır, boşlukta kopuk durmaz
  const hand = Math.min(HOOK_ARM, d)
  const u = smooth(clamp(p.rideT / BOARD_T))
  const chest = p.y + p.h - 15
  const rim = Math.max(hand, d - 6)
  path(c, x + 3 * p.facing * (1 - u) + ((q.x - x) * hand * u) / d, chest + (y + ((q.y - y) * hand) / d - chest) * u, x + ((q.x - x) * rim) / d, y + ((q.y - y) * rim) / d)
  stroke(c, '#573018', 2.8)
  stroke(c, '#ecc88a', 1.5)
}

/* ── 8. Yansı ────────────────────────────────────────────── */

function drawAxis(c: C, x: number, top: number, bot: number, t: number) {
  c.fillStyle = 'rgba(164,212,240,0.16)'
  c.fillRect(x - 8, top, 16, bot - top)
  // su aynası: ağır ağır inen ışık çizgileri
  c.beginPath()
  for (let y = top + 3 + ((t * 7) % 14); y < bot - 3; y += 14) {
    const s = 2.4 + 1.6 * Math.sin(y * 0.4)
    c.moveTo(x - 4 - s, y)
    c.lineTo(x - 4, y)
    if (y + 5 > bot - 2) break
    c.moveTo(x + 4, y + 5)
    c.lineTo(x + 4 + s, y + 5)
  }
  stroke(c, 'rgba(240,250,255,0.6)', 0.9)
  rr(c, x - 2, top, 4, bot - top, 1.4)
  fill(c, '#f6efe2', '#7a6a86', 0.8)
  path(c, x + 1, top + 2, x + 1, bot - 2)
  stroke(c, 'rgba(120,104,150,0.35)', 1)
  for (let y = top + 8; y < bot - 5; y += 24)
    stamp(c, 'kakma', x, y, 5, 6, 5, 6, (g) => {
      path(g, 0, -4.4, 3.4, 0, 0, 4.4, -3.4, 0)
      g.closePath()
      fill(g, '#f6efe2', '#7a6a86', 0.8)
      path(g, 0, -2.2, 1.7, 0, 0, 2.2, -1.7, 0)
      g.closePath()
      fill(g, '#c8503c')
    })
}

/** arkadan öne beş taç yaprağı */
const PETALS = [-2, 2, -1, 1, 0]
/** nilüfer: `o` açılış 0..1; `near` yansının yakınlığı 0..1 */
function drawLotus(c: C, x: number, y: number, o: number, near: number, t: number) {
  if (o < 1) {
    // yansının değeceği yer
    oval(c, x, y, 12.5 + Math.sin(t * 3) * 0.6 * (1 + near))
    c.setLineDash([3, 3.2])
    stroke(c, 'rgba(70,52,110,0.5)', 1.9 + near)
    stroke(c, near > 0.4 ? '#ffffff' : 'rgba(226,236,255,0.85)', 1 + 0.5 * near)
    c.setLineDash([])
  }
  if (o > 0) {
    oval(c, x, y - 1, (15 + Math.sin(t * 2.6) * 0.7) * o)
    fill(c, 'rgba(255,220,130,0.22)')
    oval(c, x, y - 1, (10 + Math.sin(t * 2.6) * 0.7) * o)
    fill(c, 'rgba(255,220,130,0.22)')
  }
  stamp(c, 'yaprak', x, y, 11, 2, 11, 11, (g) => {
    oval(g, 0, 6.4, 9.6, 2.8)
    fill(g, '#5f9f70', '#24513f', 1)
    path(g, -6.6, 5.8, 1, 5)
    stroke(g, '#b4dca4', 1)
  })
  for (const k of PETALS) {
    c.save()
    c.translate(x, y + 5.4)
    c.rotate(k * (0.1 + 0.42 * o))
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-4 - o, -4, -2.6, -9, 0, -11.6 + o)
    c.bezierCurveTo(2.6, -9, 4 + o, -4, 0, 0)
    fill(c, k % 2 ? '#ef9ab6' : o > 0.5 ? '#ffd2de' : '#e2809e', '#87375c', 0.8)
    path(c, -0.9, -3.4, -0.9, -7.6)
    stroke(c, 'rgba(255,240,240,0.75)', 0.8)
    c.restore()
  }
  if (o <= 0.3) return
  oval(c, x, y + 1.6, 2.7 * o)
  fill(c, '#ffd84e', '#9a5a12', 0.8)
}

function drawTwinGate(c: C, q: Tile, fade: number) {
  c.globalAlpha = fade
  stamp(c, `kapi${q.open}${q.odd ? 1 : 0}`, q.x, q.y, 1, 1, T + 1, T + 1, (g) => {
    g.fillStyle = '#f2ebdd'
    g.fillRect(0, 0, T, T)
    g.fillStyle = 'rgba(112,96,150,0.2)'
    g.fillRect(T - 3, 0, 3, T)
    g.fillStyle = '#ffffff'
    g.fillRect(1.4, 0, 1.8, T)
    if (q.odd) {
      // kakma çiçek
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6
        oval(g, 8 + Math.cos(a) * 3.3, 8 + Math.sin(a) * 3.3, 1.9)
        fill(g, k % 2 ? '#d0573f' : '#3f8f86')
      }
      oval(g, 8, 8, 1.8)
      fill(g, GOLD, '#7a4a18', 0.6)
    } else {
      path(g, 8, 2.6, 13, 8, 8, 13.4, 3, 8)
      g.closePath()
      stroke(g, '#3f8f86', 1.1)
      oval(g, 8, 8, 1.4)
      fill(g, '#d0573f')
    }
    sides(g, q.open, 0.4)
    stroke(g, '#7a6a86', 1.3)
  })
  c.globalAlpha = 1
}

function drawTwins(c: C, w: World, h: Harika, a: Art, f: Frame, clock: number) {
  const p = w.player
  const me = p.dead ? null : twinOf(h, p)
  h.twins.forEach((tw, i) => {
    if (tw.ax > f.x - 12 && tw.ax < f.x + f.w + 12) drawAxis(c, tw.ax, a.axes[i][0], a.axes[i][1], f.t)
    for (const l of tw.lotus) {
      if (!inView(f, l.x, l.y, 20)) continue
      const near = me && me.i === i ? clamp(1 - Math.hypot(l.x - me.x, l.y - me.y) / 56) : 0
      drawLotus(c, l.x, l.y, l.lit ? smooth(clamp((clock - l.at) / 0.5)) : 0, near, f.t)
    }
  })
  for (const q of a.gates) {
    if (!inView(f, q.x, q.y, T)) continue
    const tw = h.twins[q.n]
    let fade = 1
    if (tw.done) {
      let at = -9
      for (const l of tw.lotus) at = Math.max(at, l.at)
      fade = clamp(1 - (clock - at) / 0.7)
    }
    if (fade > 0) drawTwinGate(c, q, fade)
  }
  // yansının ardındaki soğuk hale: hangi fonda olursa olsun okunur
  if (!me) return
  const y = p.y + p.h - 15
  oval(c, me.x, y, 14.6, 17)
  fill(c, 'rgba(64,84,168,0.26)')
  oval(c, me.x, y, 11.6, 13.6)
  fill(c, 'rgba(222,238,255,0.6)')
  const r = 18.5 + Math.sin(f.t * 3) * 0.6
  c.beginPath()
  for (let k = 0; k < 4; k++) {
    const q = (k * Math.PI) / 2 + 0.35
    c.moveTo(me.x + Math.cos(q) * r * 0.86, y + Math.sin(q) * r)
    c.ellipse(me.x, y, r * 0.86, r, 0, q, q + 0.9)
  }
  stroke(c, 'rgba(48,40,96,0.5)', 2.3)
  stroke(c, 'rgba(236,244,255,0.95)', 1.1)
}

/* ── 9. Buz bloğu ────────────────────────────────────────── */

function iceBlock(c: C, x: number, y: number) {
  stamp(c, 'buz', x, y, 2, 3, T + 2, T + 2, (g) => {
    rr(g, 0.6, 0.6, T - 1.2, T - 1.2, 2.6)
    fill(g, 'rgba(150,208,242,0.8)', '#37709e', 1.2)
    // iç ışık ve gölge yüzü
    path(g, 2.4, 2.6, 9.6, 2.6, 2.4, 10.4)
    g.closePath()
    fill(g, 'rgba(236,250,255,0.6)')
    path(g, T - 2.6, 5, T - 2.6, T - 2.8, 6, T - 2.8)
    stroke(g, 'rgba(44,98,154,0.45)', 2)
    // kar tanesi
    g.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6
      const [ax, ay] = [Math.cos(a), Math.sin(a)]
      g.moveTo(8, 8.6)
      g.lineTo(8 + ax * 4.8, 8.6 + ay * 4.8)
      for (const b of [-0.7, 0.7]) {
        g.moveTo(8 + ax * 2.6, 8.6 + ay * 2.6)
        g.lineTo(8 + ax * 2.6 + Math.cos(a + b) * 2, 8.6 + ay * 2.6 + Math.sin(a + b) * 2)
      }
    }
    stroke(g, 'rgba(42,96,150,0.6)', 1.9)
    stroke(g, '#ffffff', 1)
    // üstünde kırağı
    g.beginPath()
    g.moveTo(0.6, 2.8)
    g.quadraticCurveTo(0.6, -0.4, 3, -0.4)
    g.lineTo(T - 3, -0.4)
    g.quadraticCurveTo(T - 0.6, -0.4, T - 0.6, 2.6)
    g.quadraticCurveTo(13, 4, 11, 2.4)
    g.quadraticCurveTo(8, 4.4, 5.6, 2.4)
    g.quadraticCurveTo(3, 4.2, 0.6, 2.8)
    fill(g, '#fafdff', '#86a8cc', 0.7)
  })
}

function drawIce(c: C, w: World, k: Crate, t: number) {
  const float = k.vy === 0 && floatsOn(w, Math.floor((k.x + k.w / 2) / T), Math.floor((k.y + k.h + 0.01) / T))
  const v = k.vx ?? 0
  if (v) {
    // kayarken ardında kar tozu
    const d = v > 0 ? 1 : -1
    const back = d > 0 ? k.x : k.x + k.w
    for (let i = 0; i < 7; i++) {
      const u = (t * 3 + i / 7) % 1
      oval(c, back - d * u * 22, k.y + k.h - 1.5 - u * (2 + (i % 3) * 3.4), 1.3 + 2.6 * u)
      c.globalAlpha = 0.85 * (1 - u)
      fill(c, i % 3 ? '#ffffff' : '#bcd8f2')
    }
    c.globalAlpha = 1
  }
  iceBlock(c, k.x, k.y + (float ? Math.sin(t * 2.2 + k.x) * 0.7 : 0))
  if (!float) return
  // yüzerken: iki yanda halka, altında kabarcık
  for (let s = -1; s < 2; s += 2) {
    const u = (t * 0.7 + (s + 1) * 0.25) % 1
    oval(c, k.x + 8 + s * (8 + 4 * u), k.y + 6, 3 + 3 * u, 0.9)
    c.globalAlpha = 0.8 * (1 - u)
    stroke(c, '#ffffff', 0.9)
  }
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.6 + i * 0.27) % 1
    oval(c, k.x + 3 + i * 3.4, k.y + 27 - u * 10, 0.6 + (i % 2) * 0.5)
    c.globalAlpha = 0.8 * Math.sin(u * Math.PI)
    stroke(c, '#eafaff', 0.7)
  }
  c.globalAlpha = 1
}

/** geri kurma taşı: küçük taşın üstünde dönen ok, ortasında buz */
function drawReset(c: C, x: number, low: number, t: number) {
  stamp(c, 'kur', x, low, 10, 9, 10, 3, (g) => {
    g.beginPath()
    g.moveTo(-8, 0)
    g.quadraticCurveTo(-8.4, -6, -4, -6.6)
    g.lineTo(4, -6.6)
    g.quadraticCurveTo(8.4, -6, 8, 0)
    g.closePath()
    fill(g, STONE.base, STONE.deep, 1)
    path(g, -4.6, -5.2, 4, -5.2)
    stroke(g, STONE.light, 1.6)
    path(g, 6.4, -4, 6.4, -1)
    stroke(g, 'rgba(74,58,96,0.35)', 1.8)
  })
  c.save()
  c.translate(x, low - 16)
  oval(c, 0, 0, 8.4)
  fill(c, 'rgba(26,60,104,0.5)')
  rr(c, -1.7, -1.7, 3.4, 3.4, 0.7)
  fill(c, '#a8dcf6', '#2c6494', 0.7)
  c.rotate(t * 1.5)
  for (let k = 0; k < 2; k++) {
    c.rotate(Math.PI)
    c.beginPath()
    c.arc(0, 0, 5.4, 0, 2.1)
    stroke(c, '#2c6494', 3)
    stroke(c, '#d2f2ff', 1.7)
    path(c, Math.cos(2.75) * 5.4, Math.sin(2.75) * 5.4, Math.cos(2.15) * 8.2, Math.sin(2.15) * 8.2, Math.cos(2.15) * 2.6, Math.sin(2.15) * 2.6)
    c.closePath()
    fill(c, '#d2f2ff', '#2c6494', 0.6)
  }
  c.restore()
}

/* ── 10. Ateş ve dilek feneri ────────────────────────────── */

function tongue(c: C, x: number, y: number, s: number, sway: number, col: string, edge?: string) {
  const r = s * 0.34
  c.beginPath()
  c.moveTo(x, y)
  c.bezierCurveTo(x - r * 1.5, y - s * 0.16, x - r * 0.9, y - s * 0.52, x + sway * s, y - s)
  c.bezierCurveTo(x + r * 0.7, y - s * 0.6, x + r * 1.6, y - s * 0.2, x, y)
  fill(c, col, edge, 0.9)
}
/** alev: tabanı (x, y), boyu `s` px */
function flame(c: C, x: number, y: number, s: number, t: number, seed: number) {
  const sway = Math.sin(t * 7 + seed) * 0.12 + Math.sin(t * 13 + seed * 2) * 0.06
  tongue(c, x, y, s, sway, '#f2702c', '#9a3014')
  tongue(c, x, y, s * 0.72, sway, '#ffb03c')
  tongue(c, x, y, s * 0.42, sway, '#fff0b0')
}

function drawFire(c: C, x: number, low: number, i: number, t: number) {
  const glow = Math.sin(t * 5 + i) * 0.7
  oval(c, x, low - 12, 17 + glow)
  fill(c, 'rgba(255,184,84,0.17)')
  oval(c, x, low - 12, 11 + glow)
  fill(c, 'rgba(255,184,84,0.17)')
  flame(c, x, low - 6.4, 14, t, i * 2)
  stamp(c, 'kase', x, low, 11, 10, 11, 3, (g) => {
    g.beginPath()
    g.moveTo(-8.6, -7.6)
    g.bezierCurveTo(-8, -2, -4, -2.4, -3, 0)
    g.lineTo(3, 0)
    g.bezierCurveTo(4, -2.4, 8, -2, 8.6, -7.6)
    g.closePath()
    fill(g, STONE.base, STONE.deep, 1.1)
    path(g, -6.4, -5, -4.4, -3)
    stroke(g, '#ffd9a4', 1.4)
    path(g, 6, -5, 4.2, -2.8)
    stroke(g, 'rgba(74,58,96,0.4)', 1.7)
    rr(g, -9.4, -8.6, 18.8, 2.6, 1.2)
    fill(g, '#cfc0ac', STONE.deep, 1)
  })
}

/** elde meşale: (x, y) avuç; alev kalan süreyle küçülür, sonunda titrer */
export function drawTorch(c: C, p: Player, f: Frame, x: number, y: number, dir: number) {
  const left = clamp((p.flame + f.lag) / FLAME.time)
  const warn = p.flame <= FLAME.warn
  const tx = x + dir * 3.4 + (warn ? Math.sin(f.t * 38) * 0.6 : 0)
  const ty = y - 8
  c.lineCap = 'round'
  path(c, x - dir * 1.7, y + 4, tx, ty)
  stroke(c, WOOD.deep, 3)
  stroke(c, WOOD.light, 1.5)
  oval(c, tx, ty - 3, 6 + 6 * left)
  fill(c, 'rgba(255,186,90,0.24)')
  flame(c, tx, ty + 1, (6 + 7 * left) * (warn ? 0.88 + 0.12 * Math.sin(f.t * 23) : 1), f.t, 1)
  path(c, tx - 2, ty + 0.6, tx + 2, ty + 1.4)
  stroke(c, BRASS.deep, 2.6)
  stroke(c, BRASS.light, 1.2)
}

/** dilek feneri: bambu döşemenin altında karo başına bir pirinç kâğıdı fener (omuzlu, aşağı daralan, altı açık) */
function paperLantern(c: C, x: number, y: number, wide: number, lit: boolean) {
  stamp(c, `fener${lit ? 1 : 0}${wide}`, x, y, 3, 3, wide + 3, 20, (g) => {
    const edge = lit ? '#a34a14' : '#8a6238'
    for (let k = T / 2; k < wide; k += T) {
      g.beginPath()
      g.moveTo(k - 4.4, 2)
      g.bezierCurveTo(k - 8.6, 3, k - 7.6, 9, k - 4.6, 15)
      g.lineTo(k + 4.6, 15)
      g.bezierCurveTo(k + 7.6, 9, k + 8.6, 3, k + 4.4, 2)
      g.closePath()
      fill(g, lit ? '#ffa436' : '#f6ebd0', edge, 1)
      if (lit) {
        oval(g, k, 9.4, 5, 5.4)
        fill(g, '#ffcf62')
        oval(g, k, 11.4, 3.2, 3.6)
        fill(g, '#fff3bc')
      }
      path(g, k + 5.6, 5, k + 5.2, 9, k + 3.6, 13.4)
      stroke(g, lit ? 'rgba(206,78,28,0.45)' : 'rgba(140,108,130,0.38)', 1.8)
      path(g, k - 5.4, 5, k - 5.2, 8.6)
      stroke(g, 'rgba(255,253,240,0.95)', 1.3)
      // kâğıdın ekleri
      g.beginPath()
      g.moveTo(k - 2, 3)
      g.quadraticCurveTo(k - 2.8, 9, k - 1.6, 14.4)
      g.moveTo(k + 2, 3)
      g.quadraticCurveTo(k + 2.8, 9, k + 1.6, 14.4)
      stroke(g, lit ? 'rgba(190,84,24,0.45)' : 'rgba(138,98,56,0.45)', 0.7)
      oval(g, k, 15.2, 4.8, 1.3)
      fill(g, lit ? '#ffe08a' : '#cdb48c', edge, 0.9)
    }
    // bambu döşeme: basılan yüz, boğumlu
    rr(g, 0, 0, wide, 3.6, 1.6)
    fill(g, '#d8a552', '#6a4014', 1)
    path(g, 1.8, 1, wide - 1.8, 1)
    stroke(g, '#ffe9b0', 1.1)
    g.beginPath()
    for (let k = T; k < wide; k += T) {
      g.moveTo(k, 0.4)
      g.lineTo(k, 3.4)
    }
    stroke(g, '#6a4014', 1)
  })
}

function drawLantern(c: C, pl: Platform, t: number) {
  const x = pl.x + pl.w / 2
  // yükseleceği yol: soluk noktalar ve tepesinde kasnağın izi
  if (pl.y - pl.min > 12) {
    c.setLineDash([0.01, 6])
    path(c, x, pl.min + 8, x, pl.y - 4)
    stroke(c, 'rgba(255,232,180,0.4)', 1.6)
    c.setLineDash([3, 4])
    path(c, pl.x + 1, pl.min + 1, pl.x + pl.w - 1, pl.min + 1)
    stroke(c, 'rgba(90,56,40,0.22)', 2.4)
    stroke(c, 'rgba(255,232,180,0.5)', 1.3)
    c.setLineDash([])
  }
  let lit = pl.vs === 1 || pl.vs === 2 ? 1 : pl.vs === 3 ? clamp(1 - (pl.y - pl.min) / 20) : 0
  // inmeden önce söner gibi titrer
  if (pl.vs === 2 && pl.vt! < 0.9) lit = 0.72 + 0.28 * Math.sin(t * 24)
  if (lit < 1) paperLantern(c, pl.x, pl.y, pl.w, false)
  if (lit <= 0) return
  c.globalAlpha = 0.2 * lit
  oval(c, x, pl.y + 8, pl.w / 2 + 12, 14)
  fill(c, '#ffc45e')
  oval(c, x, pl.y + 8, pl.w / 2 + 6, 10)
  fill(c, '#ffc45e')
  c.globalAlpha = lit
  paperLantern(c, pl.x, pl.y, pl.w, true)
  c.globalAlpha = 1
  for (let k = T / 2; k < pl.w; k += T) flame(c, pl.x + k, pl.y + 16.4, 7 * lit, t, pl.x + k)
}

/* ── Geçişler ────────────────────────────────────────────── */

export const inView = (f: Frame, x: number, y: number, r: number) => x > f.x - r && x < f.x + f.w + r && y > f.y - r && y < f.y + f.h + r

/** Yolculardan önce: `sc` ekran ölçeği (hazır parçalar o yoğunlukta saklanır) */
export function drawHarika(c: C, w: World, f: Frame, sc: number) {
  const h = w.harika!
  const a = artOf(w, h)
  S = sc
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const clock = w.clock + f.lag
  // gülün dönüşü ve duran zamanın tülü çizim saatiyle yaklaşır; "hareketi azalt"ta hemen yerine geçer
  const dt = a.at >= 0 && f.t > a.at && f.t - a.at < 0.5 ? f.t - a.at : 9
  a.at = f.t
  a.vane += (h.vane - a.vane) * (1 - Math.exp(-dt / 0.12))
  crew.length = 0
  if (!w.player.dead) crew.push(w.player)
  if (w.partner && !w.partner.dead) crew.push(w.partner)
  if (h.zones.length) {
    a.hold += ((timeHolds(h, crew) ? 1 : 0) - a.hold) * (1 - Math.exp(-dt / 0.1))
    drawZones(c, w, h, a, f, clock)
  }
  if (Math.abs(a.vane) > 0.05) drawGusts(c, f, a.vane)
  if (h.twins.length) drawTwins(c, w, h, a, f, clock)
  h.rails.forEach((r, i) => {
    const q = a.rails[i]
    if (r.x + r.w > f.x - 14 && r.x < f.x + f.w + 14 && q.low > f.y && q.top < f.y + f.h) (w.level.city === 'cusco' ? drawRockSlide : drawRail)(c, q)
  })
  for (const q of a.walls) if (inView(f, q.x, q.y, T + 1)) drawPaintWall(c, q, q.n === w.player.paint)
  h.pots.forEach((q, i) => {
    if (!inView(f, q.x, q.y, 28)) return
    if (q.n) drawPot(c, q.x, q.y + 8, q.n, Math.sin(f.t * 2.4 + i) * 1.4)
    else {
      drawFountain(c, q.x, q.y + 8, f.t)
      badge(c, 0, q.x, q.y - 21 + Math.sin(f.t * 2.4 + i) * 1.4)
    }
  })
  for (const q of h.vanes) if (inView(f, q.x, q.y, 44)) drawVane(c, q.x, q.y + 8, a.vane, h.vane, f.t)
  h.hooks.forEach((q, i) => {
    if (inView(f, q.x, q.y, 7 * T)) drawHook(c, q.x, q.y, a.hangs[i] < 0 ? 19 : q.y - a.hangs[i], a.hangs[i] >= 0)
  })
  if (h.hooks.length) for (const p of crew) drawHookCue(c, w, h, p, f.t)
  h.fires.forEach((q, i) => {
    if (inView(f, q.x, q.y, 28)) drawFire(c, q.x, q.y + 8, i, f.t)
  })
  for (const q of h.resets) if (inView(f, q.x, q.y, 28)) drawReset(c, q.x, q.y + 8, f.t)
  for (const pl of w.platforms) {
    if (pl.axis === 's' && pl.max + pl.w > f.x && pl.min < f.x + f.w && pl.y > f.y - 14 && pl.y < f.y + f.h + 30) drawSail(c, pl, a.vane, f.t)
    else if (pl.axis === 'l' && pl.x + pl.w > f.x - 14 && pl.x < f.x + f.w + 14) drawLantern(c, pl, f.t)
  }
  for (const k of w.crates) if (k.ice && k.sunk <= 0 && inView(f, k.x, k.y, 44)) drawIce(c, w, k, f.t)
  h.cannons.forEach((q, i) => {
    if (inView(f, q.x, q.y, 60)) drawCannon(c, h, i, a.feet[i], clock)
  })
  drawBubbles(c, h, f)
}

/** Yolcuların önünde: dolu namlu ve nişan, saran baloncuk, ip, kayak ve boya */
export function drawHarikaOver(c: C, w: World, f: Frame) {
  const h = w.harika!
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (const p of crew) {
    if (p.ride === RIDE.cannon) drawLoaded(c, w, h, p, f, w.clock + f.lag)
    else if (p.ride === RIDE.bubble) drawBubbleRide(c, p, f)
    else if (p.ride === RIDE.hook) drawRope(c, h, p)
    else if (p.ride === RIDE.rail) drawSkier(c, h.rails[p.rideI], p, f.t, w.level.city === 'cusco')
    if (p.paint && p.ride !== RIDE.cannon) badge(c, p.paint, p.x + p.w / 2, p.y - 29 + Math.sin(f.t * 3) * 0.8)
  }
}

const TILE_PAINT: Readonly<Record<string, number>> = { ą: 1, ę: 2, į: 4, Ą: 1, Ę: 2, Į: 4, ŏ: 3, ĝ: 6, ů: 5 }

/** düzenleyicinin karosu (sol üst köşe 0,0; 16x16 birim, harfler `HARIKA_CHARS`): uzun parçalar karoya sığacak kadar küçülür */
export function drawHarikaTile(c: C, ch: string) {
  S = 0
  c.lineCap = 'round'
  c.lineJoin = 'round'
  /** (8, y) merkezli küçültme */
  const fit = (k: number, y: number) => {
    c.translate(8, y)
    c.scale(k, k)
  }
  const n = TILE_PAINT[ch]
  if (n && ch === ch.toLowerCase() && 'ąęį'.includes(ch)) {
    fit(0.6, 15.6)
    return drawPot(c, 0, 0, n, 0)
  }
  if (n) return drawPaintWall(c, { x: 0, y: 0, n, open: 15, odd: true }, false)
  switch (ch) {
    case 'ž':
      path(c, 0, 7.4, 16, 7.4)
      stroke(c, WOOD.deep, 5)
      stroke(c, WOOD.base, 3.4)
      path(c, 0, 4.2, 16, 4.2)
      stroke(c, '#33486a', 3.4)
      stroke(c, '#c4dcee', 2)
      path(c, 4, 6.6, 9, 6.6)
      return stroke(c, '#fbfdff', 2.1)
    case 'č':
    case 'Č':
      fit(0.58, 7.6)
      carriage(c, 0, 0, 13, true)
      barrel(c, 0, 0, ch === 'č' ? 0.5 : Math.PI / 2, true)
      if (ch === 'č') return
      // dönen top: çevresinde dönüş yayı
      c.beginPath()
      c.arc(0, 0, 12.4, -2.7, -0.9)
      stroke(c, BRASS.deep, 3.4)
      return stroke(c, GOLD, 1.9)
    case 'ē':
      return sphere(c, 8, 8, 6.8, 0, 0, 0)
    case 'ŝ':
      fit(0.66, 10)
      return drawHook(c, 0, 0, 14, true)
    case 'ī':
      fit(0.62, 0.8)
      return clockPost(c, 0, 0, 24, 1.2, 0)
    case 'ų':
      fit(0.72, 15.4)
      return drawFountain(c, 0, 0, 0.4)
    case 'ŵ':
      fit(0.42, 15.6)
      return drawVane(c, 0, 0, 1, 1, 0)
    case 'Ŵ':
      c.save()
      fit(0.42, 11)
      sail(c, 0, 0, 0.6, 0)
      c.restore()
      c.translate(0, 10)
      c.scale(1, 0.5)
      return raft(c, 0, 0, T)
    case 'ĭ':
      return drawAxis(c, 8, 0, 16, 0)
    case 'ĩ':
      fit(0.82, 8.6)
      return drawLotus(c, 0, 0, 1, 0, 0)
    case 'Ĭ':
      return drawTwinGate(c, { x: 0, y: 0, n: 0, open: 15, odd: true }, 1)
    case 'Ō':
      return iceBlock(c, 0, 0)
    case 'ō':
      fit(0.62, 15.6)
      return drawReset(c, 0, 0, 0)
    case 'ŋ':
      fit(0.72, 15.4)
      return drawFire(c, 0, 0, 0, 0)
    case 'Ŋ':
      return paperLantern(c, 0, 0, T, false)
  }
}
