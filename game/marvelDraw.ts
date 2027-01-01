/**
 * İkinci on şehrin mekaniklerinin çizimi (marvels.ts): şemsiye, altın yük, balon, mochi, kilit taşı, dantel, taş yılan, okçu yayı, vitray, dublör.
 * Fırçalar ve hazır parça deposu wonderDraw.ts'ten gelir; tuval dünya birimindedir. Hiçbir anlam yalnız renkte değildir: balonun yönünü ok,
 * vitrayın sırasını dolu ya da boş çerçeve, taşın kırılacağını çatlak ve aşağı ok, dublörü kesik çizgili hat gösterir.
 * `drawMarvel` yolcudan önce, `drawMarvelOver` sonra çağrılır; `drawMarvelTile` düzenleyicinin karosudur.
 */
import { cbc } from './colorBlind'
import type { Frame } from './contraptionDraw'
import { ARROW, BALLOON, KEYSTONE, LACE, LIFTED, MOCHI, SERPENT, STAINED, UMBRELLA, arrowAt, balloonDrift, laceFits, snakeOn, sweepX, type Marvel, type Serpent, type Spot } from './marvels'
import type { Player, World } from './sim'
import { T } from './types'
import { BRASS, CREAM, GOLD, STONE, TAU, WOOD, brushAt, clamp, dice, fill, inView, oval, path, rr, smooth, stamp, stroke } from './wonderDraw'

type C = CanvasRenderingContext2D

const INK = '#4a2c3c'

/** Bitmesine az kalanın titremesi; hareketi azalt açıkken (saat 0) titreme yerine başında duran turuncu işaret. */
function warnAt(c: C, f: Frame, x: number, y: number, hz: number, amp: number): number {
  if (f.t !== 0) return Math.sin(f.t * hz) * amp
  path(c, x, y - 9, x, y - 4)
  stroke(c, INK, 4)
  stroke(c, cbc('#ff9a4a'), 2.4)
  oval(c, x, y, 1.6)
  fill(c, cbc('#ff9a4a'), INK, 1)
  return 0
}

/* ── Şemsiye ─────────────────────────────────────────────── */

const CLOTH = { base: '#d8574c', light: '#ff9c80', deep: '#6d1f34' }

/** açık (`k` 1) ya da kapalı (`k` 0) şemsiye: (x, y) tepesi, sapı `len` px aşağı iner */
function umbrella(c: C, x: number, y: number, k: number, len: number) {
  const w = 3 + 13 * k
  const h = 12 - 4 * k
  path(c, x, y, x, y + len - 2)
  stroke(c, WOOD.deep, 2.4)
  stroke(c, WOOD.light, 1.2)
  c.beginPath()
  c.arc(x + 2, y + len - 2, 2, Math.PI, 0, true)
  stroke(c, WOOD.deep, 2)
  c.beginPath()
  c.moveTo(x - w, y + h)
  c.quadraticCurveTo(x - w * 0.85, y, x, y - 1)
  c.quadraticCurveTo(x + w * 0.85, y, x + w, y + h)
  for (let i = 3; i >= 0; i--) {
    const [a, b] = [x - w + ((i + 1) * w) / 2, x - w + (i * w) / 2]
    c.quadraticCurveTo((a + b) / 2, y + h - 3.2 * k, b, y + h)
  }
  c.closePath()
  fill(c, CLOTH.base, CLOTH.deep, 1.1)
  // ak dilimler (yaz şemsiyesi), sağ yanda serin gölge
  c.beginPath()
  c.moveTo(x, y - 0.6)
  c.quadraticCurveTo(x - w * 0.42, y + 1.6, x - w * 0.5, y + h - 0.4)
  c.quadraticCurveTo(x - w * 0.25, y + h - 3.2 * k, x, y + h - 0.4)
  c.moveTo(x, y - 0.6)
  c.quadraticCurveTo(x + w * 0.42, y + 1.6, x + w * 0.5, y + h - 0.4)
  c.quadraticCurveTo(x + w * 0.75, y + h - 3.2 * k, x + w * 0.96, y + h - 0.6)
  c.quadraticCurveTo(x + w * 0.82, y + 0.4, x, y - 0.6)
  c.fillStyle = '#f8e6cc'
  c.fill()
  c.beginPath()
  c.moveTo(x + w * 0.2, y)
  c.quadraticCurveTo(x + w * 0.7, y + 2, x + w * 0.5, y + h - 0.6)
  c.quadraticCurveTo(x + w * 0.75, y + h - 3.2 * k, x + w * 0.96, y + h - 0.6)
  c.quadraticCurveTo(x + w * 0.82, y + 0.4, x + w * 0.2, y)
  c.fillStyle = 'rgba(92,40,96,0.24)'
  c.fill()
  // dilimler ve sol üstten ışık
  c.beginPath()
  c.moveTo(x, y - 0.6)
  c.quadraticCurveTo(x - w * 0.42, y + 1.6, x - w * 0.5, y + h - 0.6)
  c.moveTo(x, y - 0.6)
  c.quadraticCurveTo(x + w * 0.42, y + 1.6, x + w * 0.5, y + h - 0.6)
  stroke(c, 'rgba(80,20,50,0.42)', 0.8)
  c.beginPath()
  c.moveTo(x - w * 0.84, y + h * 0.66)
  c.quadraticCurveTo(x - w * 0.6, y + 1.4, x - 1, y + 0.6)
  stroke(c, CLOTH.light, 1.5)
  oval(c, x, y - 1.6, 1.3)
  fill(c, GOLD, INK, 0.7)
}

/** elde şemsiye: (x, y) avuç. `k` 0 kapalı ve öne eğik, 1 açık ve başın üstünde; `wind` (-1..1) açık kubbeyi gidişe yatırır */
export function drawHeldUmbrella(c: C, x: number, y: number, dir: number, k: number, wind: number) {
  c.save()
  c.translate(x, y)
  c.rotate(dir * 0.42 * (1 - k) + 0.16 * k * Math.max(-1, Math.min(1, wind)))
  umbrella(c, 0, -15.5, smooth(k), 19)
  c.restore()
}

function drawStand(c: C, x: number, low: number, t: number) {
  stamp(c, 'semsiyelik', x, low, 12, 26, 12, 3, (g) => {
    for (const [dx, a] of [[-3, -0.22], [3.4, 0.24]] as const) {
      g.save()
      g.translate(dx, -3)
      g.rotate(a)
      umbrella(g, 0, -20, 0, 17)
      g.restore()
    }
    g.beginPath()
    g.moveTo(-7, -9)
    g.lineTo(7, -9)
    g.lineTo(5.6, 0)
    g.lineTo(-5.6, 0)
    g.closePath()
    fill(g, BRASS.base, BRASS.deep, 1)
    path(g, -5, -7, -4.2, -2)
    stroke(g, BRASS.light, 1.4)
    path(g, -6.6, -6, 6.6, -6)
    stroke(g, 'rgba(90,50,20,0.5)', 0.9)
  })
  umbrella(c, x, low - 34 + Math.sin(t * 2.2) * 1.4, 0.72, 13)
}

/* ── Altın yük ───────────────────────────────────────────── */

/** küçük altın sal (Muisca işi): (x, y) altının ortası */
function goldRaft(c: C, x: number, y: number) {
  c.beginPath()
  c.moveTo(x - 7, y + 1)
  c.quadraticCurveTo(x, y + 6, x + 7, y + 1)
  c.lineTo(x + 6, y - 1)
  c.lineTo(x - 6, y - 1)
  c.closePath()
  fill(c, BRASS.base, BRASS.deep, 1)
  oval(c, x, y - 4.4, 2.5, 3.4)
  fill(c, GOLD, BRASS.deep, 0.9)
  c.beginPath()
  c.arc(x, y - 5, 4.6, Math.PI * 1.1, Math.PI * 1.9)
  stroke(c, BRASS.deep, 2.3)
  stroke(c, BRASS.light, 1.2)
  for (const s of [-1, 1]) {
    oval(c, x + s * 4.6, y - 2.4, 1.3, 1.8)
    fill(c, GOLD, BRASS.deep, 0.7)
  }
  path(c, x - 5, y + 0.6, x + 2, y + 1.4)
  stroke(c, '#fff3c0', 1)
}

/** iki avucun ortası (x, y): altın avuçların üstünde durur */
export const drawHeldGold = (c: C, x: number, y: number) => drawGold(c, x, y - 3.4)

const drawGold = (c: C, x: number, y: number) => stamp(c, 'altin', x, y, 12, 14, 12, 9, (g) => goldRaft(g, 0, 0))

function glow(c: C, x: number, y: number, r: number, k: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(255,222,120,${0.5 * k})`)
  g.addColorStop(1, 'rgba(255,200,90,0)')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

function drawBowl(c: C, x: number, low: number, near: boolean, t: number) {
  stamp(c, 'adak', x, low, 13, 16, 13, 3, (g) => {
    rr(g, -4.5, -5, 9, 5, 1.4)
    fill(g, STONE.base, STONE.deep, 1)
    g.beginPath()
    g.moveTo(-10, -11)
    g.bezierCurveTo(-9, -3, 9, -3, 10, -11)
    g.closePath()
    fill(g, STONE.base, STONE.deep, 1)
    path(g, -7.6, -8.6, -4.8, -5.8)
    stroke(g, STONE.light, 1.4)
    oval(g, 0, -11, 10, 2.6)
    fill(g, '#3f7f94', STONE.deep, 1)
    oval(g, -2.4, -11.4, 4, 0.9)
    fill(g, 'rgba(220,248,255,0.65)')
  })
  if (!near) return
  // yükü bırakılacak yer: aşağı inen altın ok
  const y = low - 25 + Math.sin(t * 4) * 1.6
  path(c, x, y - 5, x, y + 2)
  stroke(c, INK, 3.6)
  stroke(c, GOLD, 2)
  path(c, x - 4, y, x, y + 4.4, x + 4, y)
  stroke(c, INK, 3.6)
  stroke(c, GOLD, 2)
}

function drawPlate(c: C, x: number, low: number, done: boolean) {
  const dy = done ? 3 : 0
  stamp(c, done ? 'agirplaka1' : 'agirplaka0', x, low, 11, 11, 11, 3, (g) => {
    rr(g, -9, -3, 18, 3, 1)
    fill(g, STONE.deep)
    rr(g, -7.6, -6.4 + dy, 15.2, 4.6, 1.6)
    fill(g, BRASS.base, BRASS.deep, 1)
    path(g, -5.8, -5.2 + dy, 5, -5.2 + dy)
    stroke(g, BRASS.light, 1.1)
  })
  if (done) return
  // ağırlık işareti: üstünde soluk altın sal
  c.globalAlpha = 0.55
  c.save()
  c.translate(x, low - 16)
  c.scale(0.7, 0.7)
  goldRaft(c, 0, 0)
  c.restore()
  c.globalAlpha = 1
}

/** altın kapı: dövme altın levha, ortasında güneş yüzü */
const drawGoldGate = (c: C, x: number, y: number) =>
  stamp(c, 'altinkapi', x, y, 1, 1, 17, 17, (g) => {
    rr(g, 0.5, 0.2, 15, 15.6, 1.5)
    fill(g, BRASS.base, BRASS.deep, 1.1)
    path(g, 2, 14, 2, 2, 13, 2)
    stroke(g, BRASS.light, 1.1)
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8
      path(g, 8 + Math.cos(a) * 4.2, 8 + Math.sin(a) * 4.2, 8 + Math.cos(a) * 6, 8 + Math.sin(a) * 6)
      stroke(g, BRASS.deep, 1.1)
    }
    oval(g, 8, 8, 3.4)
    fill(g, GOLD, BRASS.deep, 0.9)
    path(g, 6.8, 7.4, 6.8, 7.6)
    stroke(g, BRASS.deep, 1.1)
    path(g, 9.2, 7.4, 9.2, 7.6)
    stroke(g, BRASS.deep, 1.1)
  })

/* ── Balon ───────────────────────────────────────────────── */

const SILK = ['#d9503f', '#f2c14e', '#2f8f9d', '#f2c14e', '#d9503f'] as const

/** (x, y) sepetin ortası; `dir` yukarıda sürükleneceği yan, `burn` alev (0..1), `room` binen yolcuya kumaşın altında açılan yer */
function balloon(c: C, x: number, y: number, dir: number, burn: number, k: number, t: number, room = 0) {
  const top = y - 48 * k - room
  const r = 19 * k
  const cy = top + r
  for (const s of [-1, 1]) {
    path(c, x + s * r * 0.55, cy + r * 0.82, x + s * 6, y - 1)
    stroke(c, WOOD.deep, 0.9)
  }
  if (burn > 0.03) {
    glow(c, x, y - room - 9, 24, burn)
    const h = (8 + Math.sin(t * 31) * 1.6) * burn
    c.beginPath()
    c.moveTo(x - 2.4, y - room - 7)
    c.quadraticCurveTo(x - 2.4, y - room - 9 - h * 0.6, x, y - room - 9 - h)
    c.quadraticCurveTo(x + 2.4, y - room - 9 - h * 0.6, x + 2.4, y - room - 7)
    fill(c, '#ff9a3c')
    oval(c, x, y - room - 8, 1.2, 2.2 * burn)
    fill(c, '#fff0b8')
  }
  const bag = () => {
    c.beginPath()
    c.moveTo(x - r * 0.42, cy + r * 1.06)
    c.bezierCurveTo(x - r * 0.9, cy + r * 0.62, x - r, cy + r * 0.3, x - r, cy)
    c.bezierCurveTo(x - r, cy - r * 1.32, x + r, cy - r * 1.32, x + r, cy)
    c.bezierCurveTo(x + r, cy + r * 0.3, x + r * 0.9, cy + r * 0.62, x + r * 0.42, cy + r * 1.06)
    c.closePath()
  }
  c.save()
  bag()
  c.clip()
  for (let i = 0; i < 5; i++) {
    c.fillStyle = SILK[i]
    c.fillRect(x - r + (i * r * 2) / 5, top - 2, (r * 2) / 5 + 0.5, r * 2.3)
  }
  const g = c.createLinearGradient(x - r, 0, x + r, 0)
  g.addColorStop(0, 'rgba(255,246,214,0.34)')
  g.addColorStop(0.45, 'rgba(255,246,214,0)')
  g.addColorStop(1, 'rgba(66,20,60,0.36)')
  c.fillStyle = g
  c.fillRect(x - r, top - 2, r * 2, r * 2.4)
  c.restore()
  bag()
  stroke(c, INK, 1.2)
  // yukarıdaki yönün oku balonun üstünde
  arrow(c, x, cy - r * 0.1, dir, 7 * k, CREAM)
  rr(c, x - 6.5, y - 3, 13, 9.5, 2)
  fill(c, WOOD.base, WOOD.deep, 1.1)
  path(c, x - 6, y + 0.4, x + 6, y + 0.4)
  stroke(c, 'rgba(70,36,24,0.55)', 0.8)
  path(c, x - 6, y + 3.4, x + 6, y + 3.4)
  stroke(c, 'rgba(70,36,24,0.55)', 0.8)
  path(c, x - 6.4, y - 3, x + 6.4, y - 3)
  stroke(c, WOOD.light, 1.6)
}

/** yatay ok: ortası (x, y), boyu `n` */
function arrow(c: C, x: number, y: number, dir: number, n: number, col: string) {
  path(c, x - dir * n * 0.7, y, x + dir * n * 0.6, y)
  stroke(c, INK, 3.2)
  stroke(c, col, 1.7)
  path(c, x + dir * n * 0.1, y - n * 0.5, x + dir * n * 0.7, y, x + dir * n * 0.1, y + n * 0.5)
  stroke(c, INK, 3.2)
  stroke(c, col, 1.7)
}

/** binilen balonun yön değiştirdiği yükseklik: kesik çizgi, üstünde ve altında ok */
function drawLayer(c: C, m: Marvel, p: Player, t: number) {
  const b = m.balloons[p.rideI]
  const y = b.y - BALLOON.layer * T
  const x = p.x + p.w / 2
  c.setLineDash([5, 5])
  path(c, x - 60, y, x + 60, y)
  stroke(c, 'rgba(60,40,80,0.35)', 2.2)
  stroke(c, 'rgba(255,246,220,0.8)', 1.1)
  c.setLineDash([])
  const slide = (t * 16) % 8
  for (const s of [-1, 1]) {
    const dir = s < 0 ? b.dir : -b.dir
    arrow(c, x + 48 + dir * (slide - 4), y + s * 9, dir, 6, CREAM)
  }
}

/* ── Mochi ───────────────────────────────────────────────── */

const RICE = { base: '#f7e6e4', light: '#ffffff', deep: '#a5718a', leaf: '#6f9c55' }

function drawMochi(c: C, x: number, y: number, side: number) {
  stamp(c, `mochi${side}`, x, y, 1, 1, 17, 18, (g) => {
    g.beginPath()
    g.roundRect(0.2, 0.2, 15.6, 15.6, [side & 1 ? 5 : 1.5, side & 2 ? 5 : 1.5, side & 2 ? 6 : 2, side & 1 ? 6 : 2])
    fill(g, RICE.base, RICE.deep, 1.1)
    // alt yüz: sarkan hamur
    g.beginPath()
    g.moveTo(1, 13)
    g.quadraticCurveTo(4, 17.6, 7, 14)
    g.quadraticCurveTo(10, 17.8, 15, 13)
    g.closePath()
    fill(g, '#f2cfd4')
    stroke(g, RICE.deep, 0.8)
    oval(g, 5, 4.6, 3, 1.7)
    fill(g, RICE.light)
    oval(g, 11, 8.6, 1.9, 1.2)
    fill(g, 'rgba(238,160,176,0.55)')
  })
}

/* ── Kilit taşı ──────────────────────────────────────────── */

const LIME = { base: '#e2d4b4', light: '#fff6dc', deep: '#76604f' }

function drawKeystone(c: C, x: number, y: number, seed: number, mark: boolean) {
  stamp(c, `kilit${seed & 1}${mark ? 1 : 0}`, x, y, 1, 1, 17, 17, (g) => {
    rr(g, 0.4, 0.4, 15.2, 15.2, 1.4)
    fill(g, LIME.base, LIME.deep, 1.1)
    path(g, 2, 13.4, 2, 2, 13.4, 2)
    stroke(g, LIME.light, 1.2)
    // çatlaklar: kırılacağını söyler
    const s = seed & 1 ? -1 : 1
    path(g, 8 + s * 3, 0.8, 8 + s * 1, 5, 8 + s * 4.4, 9, 8 + s * 2, 15.4)
    stroke(g, LIME.deep, 1.1)
    path(g, 8 + s * 1, 5, 8 - s * 5, 7.4)
    stroke(g, LIME.deep, 0.9)
    if (!mark) return
    path(g, 4, 6, 8, 10, 12, 6)
    stroke(g, INK, 3)
    stroke(g, cbc('#ff9a4a'), 1.7)
  })
}

/** hızlı düşenin ardındaki yol: `k` taşı kıracak hıza yakınlık */
function drawPlunge(c: C, p: Player, k: number) {
  c.globalAlpha = 0.65 * k
  for (const s of [-1, 0, 1]) {
    path(c, p.x + p.w / 2 + s * 6, p.y - 4, p.x + p.w / 2 + s * 5, p.y - 16 - 12 * k + Math.abs(s) * 5)
    stroke(c, k >= 1 ? '#ffc46a' : CREAM, 1.7)
  }
  c.globalAlpha = 1
}

/* ── Dantel ──────────────────────────────────────────────── */

const THREAD = '#fffaf0'

function drawBobbin(c: C, x: number, y: number, on: boolean, last: boolean, t: number) {
  if (last) {
    oval(c, x, y, 11 + Math.sin(t * 4) * 0.8)
    c.setLineDash([3, 3])
    stroke(c, INK, 2.4)
    stroke(c, GOLD, 1.3)
    c.setLineDash([])
  }
  stamp(c, on ? 'makara1' : 'makara0', x, y, 9, 11, 9, 11, (g) => {
    rr(g, -4, -5, 8, 10, 2)
    fill(g, on ? THREAD : '#cfc2d6', INK, 1)
    for (const q of [-2.6, 0, 2.6]) {
      path(g, -3.6, q + 0.6, 3.6, q - 0.6)
      stroke(g, 'rgba(120,90,130,0.45)', 0.7)
    }
    for (const s of [-1, 1]) {
      rr(g, -6, s * 7 - 2, 12, 4, 1.8)
      fill(g, WOOD.base, WOOD.deep, 1)
      path(g, -4.4, s * 7 - 0.8, 3, s * 7 - 0.8)
      stroke(g, WOOD.light, 1)
    }
  })
}

/** gerili ip: iki kenar tel, arası dantel kemerleri */
function drawLace(c: C, a: Spot, b: Spot) {
  const flat = a.y === b.y
  const n = Math.round(Math.abs(b.x - a.x + b.y - a.y) / T)
  const [x, y] = [Math.min(a.x, b.x), Math.min(a.y, b.y)]
  c.save()
  c.translate(flat ? x - 8 : x, flat ? y - 8 : y - 8)
  if (!flat) c.rotate(Math.PI / 2)
  // yürünen ip karonun üst kenarındadır, tırmanılan ip sütunun ortasında
  const top = flat ? 1.2 : -3
  c.beginPath()
  for (let i = 0; i <= n; i++) {
    c.moveTo(i * T, top)
    c.quadraticCurveTo(i * T + 8, top + 9, i * T + 16, top)
    c.moveTo(i * T + 4, top)
    c.lineTo(i * T + 8, top + 4.4)
    c.lineTo(i * T + 12, top)
  }
  stroke(c, 'rgba(90,60,110,0.55)', 2)
  stroke(c, THREAD, 1)
  path(c, 0, top, (n + 1) * T, top)
  stroke(c, INK, 3)
  stroke(c, THREAD, 1.8)
  c.restore()
}

/** son değilen makaradan gerilebilecek makaralara giden kesik hat */
function drawThreads(c: C, w: World, m: Marvel, f: Frame) {
  if (m.last < 0) return
  const a = m.bobbins[m.last]
  if (!inView(f, a.x, a.y, LACE.max * T)) return
  m.bobbins.forEach((b, j) => {
    if (!laceFits(w, m, m.last, j) || (m.lace?.includes(j) && m.lace.includes(m.last))) return
    c.setLineDash([2, 6])
    c.lineDashOffset = -f.t * 9
    path(c, a.x, a.y, b.x, b.y)
    stroke(c, 'rgba(90,60,110,0.4)', 2.2)
    stroke(c, 'rgba(255,250,240,0.85)', 1.1)
    c.setLineDash([])
  })
}

/* ── Taş yılan ───────────────────────────────────────────── */

const SCALE = { base: '#8fa08a', light: '#d3dcb8', deep: '#3f4f4e', eye: '#e8c14c' }

function drawSerpent(c: C, s: Serpent, f: Frame) {
  const at = (n: number) => s.cells[Math.max(0, Math.min(s.cells.length - 1, n))]
  if (!s.cells.some((q) => inView(f, q.tx * T, q.ty * T, 24))) return
  // yolu: taşa oyulmuş noktalar
  s.cells.forEach((q, n) => {
    if (snakeOn(s, n)) return
    oval(c, q.tx * T + 8, q.ty * T + 6, 1.7)
    fill(c, 'rgba(255,246,214,0.75)', 'rgba(50,60,66,0.6)', 0.8)
  })
  const head = s.head < 0 ? SERPENT.len - 1 : Math.min(s.cells.length - 1, s.head + (s.head < s.cells.length - 1 ? Math.min(0, f.lag) * SERPENT.speed : 0))
  const warn = s.head >= s.cells.length - 1 && s.rest < SERPENT.warn ? warnAt(c, f, s.cells[s.cells.length - 1].tx * T + 8, s.cells[s.cells.length - 1].ty * T - 6, 44, 0.9) : 0
  const first = Math.floor(head) - SERPENT.len + 1
  for (let n = Math.max(0, first); n <= Math.floor(head); n++) {
    const q = at(n)
    const x = q.tx * T + warn
    const y = q.ty * T
    stamp(c, n === Math.max(0, first) ? 'yilan0' : 'yilan1', x, y, 2, 2, 18, 18, (g) => {
      rr(g, -0.4, 0, 16.8, 12, 4)
      fill(g, SCALE.base, SCALE.deep, 1.2)
      path(g, 1.6, 2, 14.4, 2)
      stroke(g, SCALE.light, 1.6)
      for (const d of [4, 10]) {
        g.beginPath()
        g.arc(d + 1, 5, 3, 0.15 * Math.PI, 0.85 * Math.PI)
        stroke(g, SCALE.deep, 0.9)
      }
      path(g, 2.4, 10, 13.6, 10)
      stroke(g, 'rgba(40,50,60,0.35)', 1.8)
    })
  }
  // tüylü baş: gidiş yönüne bakar
  const n = Math.floor(head)
  const q = at(n)
  const dir = Math.sign(at(n + 1).tx - at(n - 1).tx) || 1
  c.save()
  c.translate(q.tx * T + 8 + warn, q.ty * T)
  c.scale(dir, 1)
  for (const [dx, dy, a] of [[-6, 0, -0.9], [-7, 4, -0.4], [-7, 8, 0.1]] as const) {
    c.save()
    c.translate(dx, dy + 2)
    c.rotate(a)
    oval(c, -5, 0, 5.6, 2)
    fill(c, dy === 4 ? '#c8594c' : '#3f9a8c', SCALE.deep, 0.9)
    c.restore()
  }
  c.beginPath()
  c.roundRect(-7.6, 0, 18, 11.4, [3, 5, 4, 3])
  fill(c, SCALE.base, SCALE.deep, 1.2)
  path(c, -5, 1.8, 6, 1.8)
  stroke(c, SCALE.light, 1.7)
  path(c, 2, 7.8, 10, 7.4)
  stroke(c, SCALE.deep, 1.2)
  oval(c, 3.4, 4.4, 1.9)
  fill(c, SCALE.eye, SCALE.deep, 0.9)
  oval(c, 3.9, 4.5, 0.7)
  fill(c, INK)
  c.restore()
}

/* ── Okçu yayı ───────────────────────────────────────────── */

function drawBow(c: C, x: number, y: number, dir: number, pull: number) {
  c.save()
  c.translate(x + 8, y + 8)
  c.scale(dir, 1)
  stamp(c, 'yaykutu', 0, 0, 9, 9, 9, 9, (g) => {
    rr(g, -7.8, -7.8, 15.6, 15.6, 2)
    fill(g, WOOD.base, WOOD.deep, 1.2)
    path(g, -6, 6, -6, -6, 5.4, -6)
    stroke(g, WOOD.light, 1.2)
    rr(g, -4.4, -4.4, 8.8, 8.8, 1.4)
    fill(g, '#c94f3a', WOOD.deep, 0.9)
    oval(g, 0, 0, 2.2)
    fill(g, GOLD, WOOD.deep, 0.8)
  })
  c.beginPath()
  c.moveTo(7, -13)
  c.quadraticCurveTo(15, -6, 13.4, 0)
  c.quadraticCurveTo(15, 6, 7, 13)
  stroke(c, WOOD.deep, 3.6)
  stroke(c, '#e2ae62', 2)
  path(c, 7, -13, 7 - 6 * pull, 0, 7, 13)
  stroke(c, INK, 1.7)
  stroke(c, CREAM, 0.8)
  c.restore()
}

/** ok: (x, y) tahtanın sol üstü */
function drawArrow(c: C, x: number, y: number, dir: number) {
  c.save()
  c.translate(dir > 0 ? x : x + ARROW.w, y)
  c.scale(dir, 1)
  stamp(c, `ok${dir}`, 0, 0, 3, 6, ARROW.w + 5, 10, (g) => {
    rr(g, 2, 0, ARROW.w - 8, 4.4, 1.2)
    fill(g, '#d9a860', WOOD.deep, 1.1)
    path(g, 4, 1.2, ARROW.w - 8, 1.2)
    stroke(g, '#ffe6b0', 1)
    path(g, ARROW.w - 7, -3, ARROW.w + 3, 2.2, ARROW.w - 7, 7.4)
    g.closePath()
    fill(g, '#9aa6b8', INK, 1.1)
    for (const s of [-1, 1]) {
      path(g, 0, 2.2 + s * 1.6, -2, 2.2 + s * 6, 7, 2.2 + s * 5, 10, 2.2 + s * 1.8)
      g.closePath()
      fill(g, s < 0 ? '#f2c14e' : '#d9503f', INK, 0.9)
    }
  })
  c.restore()
}

/* ── Vitray ──────────────────────────────────────────────── */

const PANES = ['#e0567a', '#f0b63c', '#3f9fc4', '#57ab74'] as const

function drawPane(c: C, x: number, y: number, i: number, on: boolean) {
  stamp(c, `cam${i % 4}${on ? 1 : 0}`, x, y, 1, 1, 17, 12, (g) => {
    rr(g, 0.5, 0.5, 15, 8, 1.6)
    if (!on) {
      fill(g, 'rgba(90,80,120,0.16)')
      g.setLineDash([2.4, 2.4])
      stroke(g, 'rgba(60,46,84,0.7)', 1.6)
      stroke(g, 'rgba(255,244,220,0.6)', 0.8)
      g.setLineDash([])
      return
    }
    fill(g, PANES[i % 4], INK, 1.3)
    path(g, 8, 0.8, 5 + (i % 3) * 3, 8.2)
    stroke(g, INK, 1)
    path(g, 1.8, 2, 14, 2)
    stroke(g, 'rgba(255,255,255,0.85)', 1.3)
  })
}

/** `low` ışığın indiği yer; `high` fenerin üstünde kalan en yüksek camı (yoksa fenerin kendisi): koni oraya da vurur */
function drawSweep(c: C, m: Marvel, i: number, f: Frame, clock: number, low: number, high: number) {
  const s = m.sweeps[i]
  if (s.x1 < f.x - 60 || s.x0 > f.x + f.w + 60) return
  const x = sweepX(s, clock)
  for (const end of high < s.y ? [low, high] : [low]) {
    const g = c.createLinearGradient(0, s.y, 0, end)
    g.addColorStop(0, 'rgba(255,236,170,0.5)')
    g.addColorStop(1, 'rgba(255,214,140,0.16)')
    path(c, x - 7, s.y, x + 7, s.y, x + STAINED.half, end, x - STAINED.half, end)
    c.closePath()
    c.fillStyle = g
    c.fill()
  }
  path(c, s.x0, s.y - 3, s.x1, s.y - 3)
  stroke(c, BRASS.deep, 2.6)
  stroke(c, BRASS.base, 1.4)
  for (const q of [s.x0, s.x1]) {
    oval(c, q, s.y - 3, 4)
    fill(c, BRASS.base, BRASS.deep, 1)
    oval(c, q - 1, s.y - 4, 1.2)
    fill(c, BRASS.light)
  }
  // yürüyen fener
  oval(c, x, s.y, 6)
  fill(c, '#fff4cc', BRASS.deep, 1.3)
  for (let k = 0; k < 4; k++) {
    c.beginPath()
    c.moveTo(x, s.y)
    c.arc(x, s.y, 4.4, (k * TAU) / 4 + 0.2, ((k + 1) * TAU) / 4 - 0.1)
    fill(c, PANES[k])
  }
}

/* ── Dublör ──────────────────────────────────────────────── */

/** dublörün mankeni: kesik hatlı, yüzünde yıldız; (x, low) ayak ortası */
function drawStunt(c: C, x: number, low: number, t: number) {
  const sway = Math.sin(t * 1.8) * 0.03
  c.save()
  c.translate(x, low)
  c.rotate(sway)
  stamp(c, 'dublor', 0, 0, 14, 34, 14, 3, (g) => {
    path(g, -3, -9, -4, -1)
    stroke(g, INK, 5)
    stroke(g, '#5c6f9c', 3.4)
    path(g, 3, -9, 4, -1)
    stroke(g, INK, 5)
    stroke(g, '#5c6f9c', 3.4)
    for (const s of [-1, 1]) {
      path(g, s * 4.6, -18, s * 8.6, -11)
      stroke(g, INK, 4.4)
      stroke(g, '#e9b04a', 2.8)
    }
    rr(g, -5.6, -20, 11.2, 12, 3)
    fill(g, '#e9b04a', INK, 1.1)
    path(g, -3.8, -18, -3.8, -11)
    stroke(g, '#ffe3a0', 1.3)
    oval(g, 0, -25.6, 6, 6.2)
    fill(g, '#f3e4cc', INK, 1.1)
    star(g, 0, -25.4, 3.6)
    fill(g, cbc('#d9503f'), INK, 0.6)
  })
  c.restore()
}

function star(c: C, x: number, y: number, r: number) {
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * TAU) / 10
    const q = i % 2 ? r * 0.46 : r
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
  }
  c.closePath()
}

function drawSwapStar(c: C, x: number, y: number, ready: boolean, t: number) {
  const k = ready ? 1 : 0.72
  if (ready) glow(c, x, y, 17, 0.8)
  c.save()
  c.translate(x, y + Math.sin(t * 2.4) * (ready ? 1.4 : 0))
  c.scale(k, k)
  star(c, 0, 0, 8.6)
  fill(c, ready ? GOLD : '#b9a7b4', INK, 1.4)
  star(c, -0.8, -0.9, 4.4)
  fill(c, ready ? '#fff3c0' : '#d8ccd4')
  c.restore()
  if (!ready) return
  // iki yana dönen oklar: yer değiştirme
  for (const s of [-1, 1]) {
    const a = t * 1.6 + (s > 0 ? 0 : Math.PI)
    c.beginPath()
    c.arc(x, y, 13, a, a + 1.5)
    stroke(c, INK, 2.6)
    stroke(c, CREAM, 1.4)
    const e = a + 1.5
    oval(c, x + Math.cos(e) * 13, y + Math.sin(e) * 13, 2)
    fill(c, CREAM, INK, 0.8)
  }
}

function drawMark(c: C, x: number, low: number, on: boolean) {
  stamp(c, on ? 'isaret1' : 'isaret0', x, low, 11, 8, 11, 3, (g) => {
    rr(g, -9, -2.6, 18, 3, 1.2)
    fill(g, on ? GOLD : '#6c5a78', INK, 1)
    for (const s of [-1, 1]) {
      path(g, -4.4, -2.2 - s * 1.2, 4.4, -2.2 + s * 1.2)
      stroke(g, on ? '#fffbe6' : '#ffd05a', 1.8)
    }
  })
}

/** dekor kapısı: çatılı kontrplak pano, üstünde klaket çizgileri */
const drawSetGate = (c: C, x: number, y: number) =>
  stamp(c, 'dekor', x, y, 1, 1, 17, 17, (g) => {
    rr(g, 0.6, 0.2, 14.8, 15.6, 1)
    fill(g, '#8c5f8e', '#3f2348', 1.1)
    path(g, 2, 14, 14, 2)
    stroke(g, '#f2c14e', 2.6)
    path(g, 2, 6, 6, 2)
    stroke(g, '#f2c14e', 2.6)
    path(g, 10, 14, 14, 10)
    stroke(g, '#f2c14e', 2.6)
    path(g, 1.8, 14, 1.8, 1.6, 14, 1.6)
    stroke(g, 'rgba(255,230,250,0.55)', 0.9)
  })

/* ── Geçişler ────────────────────────────────────────────── */

export function drawMarvel(c: C, w: World, f: Frame, sc: number) {
  const m = w.marvel!
  brushAt(sc)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const clock = w.clock + f.lag
  const crew = [w.player, w.partner].filter((p): p is Player => !!p && !p.dead)
  const loaded = crew.some((p) => p.load)
  m.sweeps.forEach((s, i) => {
    let low = s.y + 5 * T
    let high = s.y
    for (const [k, q] of m.cells) {
      if (q.k !== 'sweep' || q.i !== i) continue
      const y = Math.floor(k / w.cols) * T + 4
      low = Math.max(low, y)
      high = Math.min(high, y)
    }
    if (inView(f, (s.x0 + s.x1) / 2, s.y, (s.x1 - s.x0) / 2 + 9 * T)) drawSweep(c, m, i, f, clock, low, high)
  })
  const has = (k: number, kind: string) => m.cells.get(k)?.k === kind
  for (const [k, q] of m.cells) {
    const x = (k % w.cols) * T
    const y = Math.floor(k / w.cols) * T
    if (!inView(f, x, y, T + 2)) continue
    if (q.k === 'mochi') drawMochi(c, x, y, +!has(k - 1, 'mochi') + 2 * +!has(k + 1, 'mochi'))
    else if (q.k === 'stone') {
      if (!m.stones[q.i].broken) drawKeystone(c, x, y, k, !has(k - w.cols, 'stone'))
    } else if (q.k === 'gold') {
      if (!m.goldGates[q.i]?.done) drawGoldGate(c, x, y)
    } else if (q.k === 'stage') {
      if (!m.stageGates[q.i]?.open) drawSetGate(c, x, y)
    } else if (q.k === 'sweep') drawPane(c, x, y, k % w.cols, q.i >= 0 && Math.abs(x + 8 - sweepX(m.sweeps[q.i], clock)) <= STAINED.half)
  }
  for (const s of m.snakes) drawSerpent(c, s, f)
  if (m.lace) drawLace(c, m.bobbins[m.lace[0]], m.bobbins[m.lace[1]])
  drawThreads(c, w, m, f)
  m.bobbins.forEach((q, i) => {
    if (inView(f, q.x, q.y, 16)) drawBobbin(c, q.x, q.y, !!m.lace?.includes(i), m.last === i, f.t)
  })
  for (const b of m.bows) {
    const at = arrowAt(b, clock)
    const box = b.dir > 0 ? b.x0 - T : b.x0 + ARROW.w
    if (inView(f, box, b.y, 30)) drawBow(c, box, b.y - 6, b.dir, at.s ? 0 : clamp(1 - at.left / ARROW.gap))
    if (at.s && inView(f, at.x, b.y, 44)) {
      const shake = at.s === 2 && at.left < ARROW.warn ? warnAt(c, f, at.x + ARROW.w / 2, b.y - 6, 50, 1.1) : 0
      drawArrow(c, at.x, b.y + shake, b.dir)
    }
  }
  for (const q of m.umbrellas) if (inView(f, q.x, q.y, 40)) drawStand(c, q.x, q.y + 8, f.t)
  for (const q of m.golds)
    if (inView(f, q.x, q.y, 24)) {
      if (loaded) c.globalAlpha = 0.35
      else glow(c, q.x, q.y, 18, 0.7 + 0.3 * Math.sin(f.t * 2.6))
      drawGold(c, q.x, q.y + (loaded ? 0 : Math.sin(f.t * 2.2) * 1.2))
      c.globalAlpha = 1
    }
  for (const q of m.bowls) if (inView(f, q.x, q.y, 34)) drawBowl(c, q.x, q.y + 8, loaded, f.t)
  for (const g of m.goldGates) if (inView(f, g.plate.x, g.plate.y, 24)) drawPlate(c, g.plate.x + g.plate.w / 2, g.plate.y + g.plate.h, g.done)
  for (const g of m.stageGates) if (inView(f, g.mark.x, g.mark.y, 24)) drawMark(c, g.mark.x + g.mark.w / 2, g.mark.y + g.mark.h, g.open)
  for (const d of m.stunts) {
    const q = d.spots[d.at]
    if (inView(f, q.x, q.y, 40)) drawStunt(c, q.x + 6, q.y + 14, f.t)
    d.stars.forEach((i, n) => {
      const s = m.stars[i]
      if (inView(f, s.x, s.y, 24)) drawSwapStar(c, s.x, s.y, d.at !== n + 1, f.t)
    })
  }
  m.balloons.forEach((b, i) => {
    if (crew.some((p) => p.ride === LIFTED.balloon && p.rideI === i)) return
    if (!inView(f, b.x, b.y, 60)) return
    const grow = b.active ? 1 : smooth(clamp(1 - b.timer / 0.5))
    if (grow > 0.05) balloon(c, b.x, b.y + Math.sin(f.t * 1.4 + dice(i) * 6) * 1.5, b.dir, 0.25, grow, f.t)
  })
  for (const p of crew) if (p.ride === LIFTED.balloon) drawLayer(c, m, p, f.t)
}

/** kalan süre: incelen yay (`left` 0-1), son anlarda turuncu */
function timeRing(c: C, x: number, y: number, left: number, late: boolean) {
  c.beginPath()
  c.arc(x, y, 4, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left))
  stroke(c, INK, 3)
  stroke(c, late ? cbc('#ff9a4a') : CREAM, 1.7)
}

/** Yolcuların önünde: binilen balon, şemsiyenin kalan süresi, tutan hamur, kırıcı düşüşün izi */
export function drawMarvelOver(c: C, w: World, f: Frame) {
  const m = w.marvel!
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (const p of [w.player, w.partner]) {
    if (!p || p.dead) continue
    const x = p.x + p.w / 2
    if (p.ride === LIFTED.balloon) {
      const left = p.rideT + f.lag
      const shake = left < 1.5 ? warnAt(c, f, x + 16, p.y - 4, 40, 0.8) : 0
      const b = m.balloons[p.rideI]
      balloon(c, x + shake, p.y + p.h - 3, b.dir, clamp(0.35 - p.vy / BALLOON.rise), 1, f.t, 24)
      arrow(c, x, p.y - 72, Math.sign(balloonDrift(b, p.y + p.h / 2)), 6, GOLD)
    } else if (p.ride === LIFTED.mochi) {
      const side = p.rideV
      const [hx, hy] = side === 2 ? [x, p.y - 1] : [x + side * (p.w / 2 + 1), p.y + p.h / 2 - 3]
      const sag = 2 + 5 * clamp(1 - p.rideT / MOCHI.time)
      const warn = p.rideT < MOCHI.warn ? warnAt(c, f, x + 14, p.y + 6, 40, 0.8) : 0
      c.beginPath()
      if (side === 2) c.ellipse(hx + warn, hy, 7, sag, 0, 0, Math.PI)
      else c.ellipse(hx + warn, hy, sag, 7, 0, side > 0 ? Math.PI / 2 : -Math.PI / 2, side > 0 ? Math.PI * 1.5 : Math.PI / 2)
      fill(c, RICE.base, RICE.deep, 1)
      if (!(p.rideT < MOCHI.warn && f.t % 0.3 > 0.18)) timeRing(c, side === 2 ? x - p.facing * 13 : x - side * 13, p.y + (side === 2 ? 8 : -4), p.rideT / MOCHI.time, p.rideT < MOCHI.warn)
    }
    if (p.brolly > 0 && !(p.brolly < UMBRELLA.warn && f.t % 0.3 > 0.18)) {
      // kalan süre: yolcunun yanında incelen yay
      timeRing(c, x - p.facing * 13, p.y - 8, p.brolly / UMBRELLA.time, p.brolly < UMBRELLA.warn)
    }
    if (p.drop > 0 && m.stones.length) drawPlunge(c, p, clamp(p.drop / KEYSTONE.need))
  }
}

export function drawMarvelTile(c: C, ch: string) {
  brushAt(0)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  /** (8, y) merkezli küçültme */
  const fit = (k: number, y: number) => {
    c.translate(8, y)
    c.scale(k, k)
  }
  switch (ch) {
    case 'ū':
      fit(0.62, 3)
      return umbrella(c, 0, 0, 1, 19)
    case 'ġ':
      fit(0.95, 9.4)
      return goldRaft(c, 0, 0)
    case 'Ġ':
      fit(0.72, 14.6)
      return drawBowl(c, 0, 0, false, 0)
    case 'ņ':
      fit(0.84, 15.4)
      return drawPlate(c, 0, 0, false)
    case 'Ņ':
      return drawGoldGate(c, 0, 0)
    case 'ő':
    case 'Ő':
      fit(0.27, 14)
      return balloon(c, 0, 0, ch === 'ő' ? 1 : -1, 0, 1, 0)
    case 'ń':
      return drawMochi(c, 0, 0, 3)
    case 'ť':
      return drawKeystone(c, 0, 0, 0, true)
    case 'ļ':
      fit(0.78, 8)
      return drawBobbin(c, 0, 0, true, false, 0)
    case 'ź':
      oval(c, 8, 6, 2.6)
      return fill(c, SCALE.light, SCALE.deep, 1.2)
    case 'Ź':
      return drawSerpent(c, { cells: [{ tx: 0, ty: 0 }], head: 0, rest: 9 }, { x: 0, y: 0, w: T, h: T, t: 0, lag: 0 })
    case 'ĵ':
    case 'Ĵ':
      fit(0.6, 8)
      c.translate(ch === 'ĵ' ? -11 : -5, -8)
      return drawBow(c, 0, 0, ch === 'ĵ' ? 1 : -1, 0.6)
    case 'ř':
      return drawPane(c, 0, 0, 0, true)
    case 'Ř':
      oval(c, 8, 8, 6)
      fill(c, '#fff4cc', BRASS.deep, 1.4)
      star(c, 8, 8, 4)
      return fill(c, PANES[1], INK, 0.8)
    case 'ď':
      fit(0.46, 15.4)
      return drawStunt(c, 0, 0, 0)
    case 'Ď':
      fit(0.8, 8)
      return drawSwapStar(c, 0, 0, false, 0)
    case 'ś':
      fit(0.84, 15.4)
      return drawMark(c, 0, 0, false)
    case 'Ś':
      return drawSetGate(c, 0, 0)
  }
}
