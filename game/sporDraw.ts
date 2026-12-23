/**
 * Spor sınavı çizimi (spor.ts): top, hedef, skor tabelası, kapı, atış kavisi. Vektör, boyalı görünüm; tuval dünya birimindedir.
 * Tabela, kapı, top yuvası, taşınan top ve kavis bütün türlerde ortaktır; türün kendi çizimi yalnız `LOOKS` kaydındadır.
 */
import { dots, type Frame } from './duzenekDraw'
import { POTA, SPORT_GATE, TOP, TURLER, aimPath, heldAt, hedefAt, score, shotLift, type Hedef, type Sinav, type SporTuru, type Top } from './spor'
import type { World } from './sim'
import { T } from './types'

type C = CanvasRenderingContext2D

const GOLD = '#ffcf4a'
const PURPLE = '#5a2f96'
const INK = '#23123c'

interface Look {
  /** topun gövdesi (merkez 0,0; dönüşü çağıran verir) */
  ball: (c: C, r: number) => void
  /** hedefin yolcunun ve topun arkasındaki, önündeki parçası (x, y: `hedefAt`) */
  back: (c: C, w: World, h: Hedef, x: number, y: number, f: Frame) => void
  front: (c: C, w: World, h: Hedef, x: number, y: number, f: Frame) => void
}

function path(c: C, ...p: number[]) {
  c.beginPath()
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
}

function stroke(c: C, col: string, w: number) {
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}

function fill(c: C, col: string, edge?: string, w = 0.8) {
  c.fillStyle = col
  c.fill()
  if (edge) stroke(c, edge, w)
}

function rr(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
}

/** vurulmuş hedefin işareti: altın daire içinde onay */
function tick(c: C, x: number, y: number) {
  c.beginPath()
  c.arc(x, y, 4.6, 0, Math.PI * 2)
  fill(c, GOLD, INK, 0.9)
  path(c, x - 2.2, y + 0.2, x - 0.5, y + 1.9, x + 2.4, y - 1.8)
  stroke(c, INK, 1.3)
}

const LOOKS: Record<SporTuru, Look> = {
  basket: {
    ball: (c, r) => {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      fill(c, '#e8782c', '#5a2410', 0.9)
      path(c, -r, 0, r, 0)
      stroke(c, '#6a2c14', 0.6)
      path(c, 0, -r, 0, r)
      stroke(c, '#6a2c14', 0.6)
      for (const s of [-1, 1]) {
        c.beginPath()
        c.arc(s * r * 1.25, 0, r * 0.95, s > 0 ? Math.PI * 0.68 : -Math.PI * 0.32, s > 0 ? Math.PI * 1.32 : Math.PI * 0.32)
        stroke(c, '#6a2c14', 0.6)
      }
    },
    back: (c, w, h, x, y) => {
      const bx = x + h.back * POTA.board
      if (!h.amp) {
        // direk: panonun arkasından ilk taşa iner
        const px = bx + h.back * 6
        const tx = Math.floor(px / T)
        let ty = Math.floor(y / T)
        while (ty < w.rows && !w.isSolid(tx, ty) && ty < y / T + 14) ty++
        const foot = ty * T
        if (ty < w.rows && w.isSolid(tx, ty)) {
          rr(c, px - 2, y - 6, 4, foot - y + 6, 1.2)
          fill(c, '#7a6a9a', INK, 0.8)
          rr(c, px - 1.4, y - 5, 1.2, foot - y + 4, 0.5)
          fill(c, 'rgba(255,244,220,0.45)')
          rr(c, px - 5, foot - 3, 10, 3, 1)
          fill(c, PURPLE, INK, 0.8)
        }
        path(c, px, y - 4, bx, y - 9)
        stroke(c, INK, 3.2)
        stroke(c, '#7a6a9a', 1.8)
      }
      // pano: hafif yandan
      path(c, bx - 2.6, y - POTA.up + 2, bx + 2.6, y - POTA.up - 1.5, bx + 2.6, y + POTA.down - 2.5, bx - 2.6, y + POTA.down)
      c.closePath()
      fill(c, '#f8f2e6', INK, 1)
      path(c, bx - 1.2, y - 13, bx + 1.4, y - 14.4, bx + 1.4, y - 5.6, bx - 1.2, y - 4.4)
      c.closePath()
      stroke(c, '#d8483c', 1)
      // çemberin arka yarısı
      c.beginPath()
      c.ellipse(x, y, POTA.rim, 3.4, 0, Math.PI, Math.PI * 2)
      stroke(c, '#4a1810', 2.4)
      stroke(c, '#c8501e', 1.4)
    },
    front: (c, w, h, x, y, f) => {
      const dt = w.clock + f.lag - h.at
      const wave = h.hit && dt < 0.9 ? Math.sin(dt * 22) * 4 * (1 - dt / 0.9) : 0
      const drop = 13 + (h.hit && dt < 0.5 ? Math.sin((dt / 0.5) * Math.PI) * 5 : 0)
      // file: çapraz ipler, sayıda savrulur
      c.beginPath()
      for (let i = 0; i <= 5; i++) {
        const u = i / 5 - 0.5
        for (const s of [-1, 1]) {
          const v = Math.max(-0.5, Math.min(0.5, u + s * 0.2))
          c.moveTo(x + u * POTA.rim * 2, y + 2.6 * Math.cos(u * Math.PI))
          c.quadraticCurveTo(x + v * POTA.rim * 1.7 + wave, y + drop * 0.55, x + (u + s * 0.1) * POTA.rim * 1.1 + wave * 0.6, y + drop)
        }
      }
      stroke(c, 'rgba(40,24,50,0.55)', 1.5)
      stroke(c, h.hit ? '#ffe6a0' : '#fffaf0', 0.8)
      c.beginPath()
      c.ellipse(x, y, POTA.rim, 3.4, 0, 0, Math.PI)
      stroke(c, '#4a1810', 3)
      stroke(c, h.hit ? GOLD : '#f0682a', 1.9)
      if (h.hit) tick(c, x, y - 12 - Math.max(0, 1 - dt) * 6)
    },
  },
}

const SEG = [0b1110111, 0b0100100, 0b1011101, 0b1101101, 0b0101110, 0b1101011, 0b1111011, 0b0100101, 0b1111111, 0b1101111]

/** yedi parçalı rakam (6x10) */
function digit(c: C, n: number, x: number, y: number, col: string) {
  const s = SEG[n % 10]
  const lines = [[0, 0, 6, 0], [0, 0, 0, 5], [6, 0, 6, 5], [0, 5, 6, 5], [0, 5, 0, 10], [6, 5, 6, 10], [0, 10, 6, 10]]
  // bit sırası: 0 üst, 1 sol üst, 2 sağ üst, 3 orta, 4 sol alt, 5 sağ alt, 6 alt
  c.beginPath()
  lines.forEach(([a, b, d, e], i) => {
    if (!(s & (1 << i))) return
    c.moveTo(x + a, y + b)
    c.lineTo(x + d, y + e)
  })
  stroke(c, col, 1.6)
}

function drawBoard(c: C, w: World, s: Sinav, f: Frame) {
  const wide = Math.max(s.w * T, 26 + s.hedefler.length * 9)
  const x = (s.tx + s.w / 2) * T - wide / 2
  const y = s.ty * T - 10
  const won = score(s)
  const flash = s.done && w.clock - s.at < 2 && Math.sin(f.t * 16) > 0
  // askı halatları
  path(c, x + 6, y, x + 6, y - 12)
  stroke(c, INK, 1)
  path(c, x + wide - 6, y, x + wide - 6, y - 12)
  stroke(c, INK, 1)
  rr(c, x, y, wide, 34, 3)
  fill(c, PURPLE, INK, 1.2)
  rr(c, x + 1.6, y + 1.6, wide - 3.2, 30.8, 2)
  stroke(c, GOLD, 1.1)
  rr(c, x + 4, y + 4, wide - 8, 15, 1.6)
  fill(c, '#1c1030')
  const mid = x + wide / 2
  const col = s.done ? (flash ? '#fff6d0' : GOLD) : '#ffb03a'
  digit(c, won, mid - 12, y + 6.5, col)
  path(c, mid - 2, y + 11.5, mid + 2, y + 11.5)
  stroke(c, col, 1.4)
  digit(c, s.hedefler.length, mid + 6, y + 6.5, col)
  // hedef başına bir top: vurulan dolu, kalan boş halka
  s.hedefler.forEach((h, i) => {
    const bx = mid + (i - (s.hedefler.length - 1) / 2) * 9
    c.beginPath()
    c.arc(bx, y + 25.5, 3.1, 0, Math.PI * 2)
    if (h.hit) fill(c, GOLD, INK, 0.8)
    else stroke(c, 'rgba(255,240,210,0.75)', 0.9)
  })
}

function drawGate(c: C, w: World, s: Sinav, f: Frame) {
  const since = w.clock + f.lag - s.at
  if (s.done && since > 0.6) return
  const k = s.done ? Math.max(0, 1 - since / 0.6) : 1
  for (const key of s.gates) {
    const tx = key % w.cols
    const ty = Math.floor(key / w.cols)
    const x = tx * T
    const y = ty * T
    if (x + T < f.x || x > f.x + f.w || y + T < f.y || y > f.y + f.h) continue
    c.globalAlpha = k
    rr(c, x + 0.6, y + (1 - k) * 8, T - 1.2, T * k + 0.4, 1.4)
    fill(c, PURPLE, INK, 0.9)
    path(c, x + 3.2, y + 0.4, x + 3.2, y + T * k)
    stroke(c, '#9a74d8', 1.3)
    path(c, x + T - 2.6, y + 0.4, x + T - 2.6, y + T * k)
    stroke(c, 'rgba(24,10,44,0.45)', 1.6)
    if ((ty + tx) % 3 === 0) {
      c.beginPath()
      c.arc(x + T / 2, y + T / 2, 3.6, 0, Math.PI * 2)
      fill(c, GOLD, INK, 0.8)
      path(c, x + T / 2 - 3.6, y + T / 2, x + T / 2 + 3.6, y + T / 2)
      stroke(c, INK, 0.6)
    }
    c.globalAlpha = 1
  }
  // tepeye dayanan kapı göğe dek sürer
  for (const key of s.gates) if (key < w.cols && w.raw(key, 0) === SPORT_GATE) {
    c.globalAlpha = k
    c.fillStyle = PURPLE
    c.fillRect(key * T + 0.6, f.y - T, T - 1.2, Math.max(0, T - f.y))
    c.globalAlpha = 1
  }
}

/** hareketli hedefin yolu: iki uçta durak, arada ray */
function drawRail(c: C, h: Hedef, clock: number) {
  if (!h.amp) return
  const a = Math.abs(h.amp)
  const [x, y] = hedefAt(h, clock)
  const off = h.back * (POTA.board + 5)
  const p = h.up ? [h.mx + off, h.my - a - 10, h.mx + off, h.my + a - 4] : [h.mx - a + off, h.my - 10, h.mx + a + off, h.my - 10]
  path(c, ...p)
  stroke(c, INK, 3.4)
  stroke(c, '#9a8cc0', 1.8)
  for (const i of [0, 2]) {
    c.beginPath()
    c.arc(p[i], p[i + 1], 2.8, 0, Math.PI * 2)
    fill(c, GOLD, INK, 0.8)
  }
  rr(c, x + off - 4, y - 14, 8, 8, 2)
  fill(c, PURPLE, INK, 0.9)
}

/** Yolculardan önce: tabela, kapı, hedefin arkası, top yuvası */
export function drawSpor(c: C, w: World, f: Frame) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (const s of w.spor!.sinavlar) {
    drawGate(c, w, s, f)
    drawBoard(c, w, s, f)
    for (const h of s.hedefler) {
      const [x, y] = hedefAt(h, w.clock + f.lag)
      if (x + 60 < f.x || x - 60 > f.x + f.w) continue
      drawRail(c, h, w.clock + f.lag)
      LOOKS[s.tur].back(c, w, h, x, y, f)
    }
  }
  for (const b of w.spor!.toplar) {
    if (w.spor!.sinavlar[b.sinav].done) continue
    // yuva: topun durduğu ve döneceği yer
    const r = TURLER[w.spor!.sinavlar[b.sinav].tur].r
    c.beginPath()
    c.ellipse(b.hx, b.hy + r - 0.6, 9, 2.4, 0, 0, Math.PI * 2)
    fill(c, 'rgba(90,47,150,0.55)', GOLD, 0.9)
    if (b.s !== 0) {
      c.setLineDash([2, 2.4])
      c.beginPath()
      c.arc(b.hx, b.hy, r, 0, Math.PI * 2)
      stroke(c, 'rgba(255,240,210,0.7)', 0.8)
      c.setLineDash([])
    }
  }
}

function drawBall(c: C, w: World, b: Top, f: Frame) {
  const s = w.spor!.sinavlar[b.sinav]
  if (s.done && b.s !== 2) return
  if (b.s === 1 && (b.by ? w.partner : w.player)?.dead) return
  const tur = TURLER[s.tur]
  const p = b.by ? w.partner : w.player
  const held = b.s === 1 && p
  const [x, y] = held ? heldAt(p, Math.max(0, b.t + f.lag), tur.r) : b.s === 2 ? [b.x + b.vx * f.lag, b.y + b.vy * f.lag] : [b.x, b.y]
  c.save()
  // yerine dönerken küçülüp yuvasında belirir
  const back = b.s === 3 ? Math.min(1, b.t / TOP.back) : 0
  c.translate(back > 0.5 ? b.hx : x, back > 0.5 ? b.hy : y)
  const k = b.s === 3 ? Math.abs(1 - 2 * back) : 1
  c.scale(Math.max(0.05, k), Math.max(0.05, k))
  c.save()
  c.rotate(held ? b.x * 0.09 : b.s === 2 ? b.t * (b.vx < 0 ? -9 : 9) : 0.4)
  LOOKS[s.tur].ball(c, tur.r)
  c.restore()
  // ışık sol üstten: topla dönmez
  c.beginPath()
  c.arc(-1.6, -1.8, 1.4, 0, Math.PI * 2)
  fill(c, 'rgba(255,236,200,0.75)')
  c.restore()
  if (b.s !== 0 || s.done) return
  const q = w.player
  if (q.dead || Math.abs(q.x - b.x) > 9 * T) return
  const ay = b.hy - 15 + Math.sin(f.t * 5) * 1.6
  path(c, b.hx - 4, ay - 3, b.hx + 4, ay - 3, b.hx, ay + 2.6)
  c.closePath()
  fill(c, GOLD, INK, 0.9)
}

/** Yolcuların önünde: top, hedefin önü (file, çember), atış kavisi */
export function drawSporOver(c: C, w: World, f: Frame) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (const b of w.spor!.toplar) drawBall(c, w, b, f)
  for (const s of w.spor!.sinavlar)
    for (const h of s.hedefler) {
      const [x, y] = hedefAt(h, w.clock + f.lag)
      if (x + 60 >= f.x && x - 60 <= f.x + f.w) LOOKS[s.tur].front(c, w, h, x, y, f)
    }
  // kavisin yalnız başı çizilir: yön ve güç okunur, isabet oyuncunun gözüne kalır; tepede uzar
  for (const p of [w.player, w.partner]) if (p && !p.dead) dots(c, aimPath(w, p, Math.round(10 + 8 * shotLift(p))), false, 0.7)
}

/** düzenleyicinin karosu (sol üst köşe 0,0) */
export function drawSporTile(c: C, ch: string) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (ch === 'å') {
    c.translate(8, 10)
    LOOKS.basket.ball(c, TURLER.basket.r)
  } else if (ch === 'Å') {
    rr(c, 0.6, 2, 14.8, 12, 2)
    fill(c, PURPLE, GOLD, 1)
    digit(c, 3, 5, 3, '#ffb03a')
  } else if (ch === 'Ð') {
    rr(c, 0.6, 0, 14.8, T, 1.4)
    fill(c, PURPLE, INK, 0.9)
    c.beginPath()
    c.arc(8, 8, 3.6, 0, Math.PI * 2)
    fill(c, GOLD, INK, 0.8)
  } else {
    path(c, 13.5, 1, 13.5, 13)
    stroke(c, '#f8f2e6', 2.6)
    c.beginPath()
    c.ellipse(6.5, 7, 5.5, 1.8, 0, 0, Math.PI * 2)
    stroke(c, '#f0682a', 1.6)
    path(c, 2, 8.4, 4.4, 14, 8.6, 14, 11, 8.4)
    stroke(c, '#fffaf0', 0.8)
    // raylı pota: iki yana ok
    if (ch !== 'Ã') return
    path(c, 3, 1.6, 1, 3, 3, 4.4)
    stroke(c, GOLD, 1.1)
    path(c, 9, 1.6, 11, 3, 9, 4.4)
    stroke(c, GOLD, 1.1)
  }
}
