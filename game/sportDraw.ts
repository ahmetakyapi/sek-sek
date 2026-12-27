/**
 * Spor sınavı çizimi (sports.ts): top, hedef, skor tabelası, kapı, atış kavisi. Vektör, boyalı görünüm; tuval dünya birimindedir.
 * Tabela, kapı, top yuvası, gezen engelin rayı ve kavis bütün türlerde ortaktır; topun ve hedefin çizimi `LOOKS` kaydında, masa tenisi ve
 * sek sek kendi işlevindedir. Forma renkleri (tabela, kapı, masa, kaleci, tebeşir) şehirden gelir: `kitOf`.
 */
import { dots, type Frame } from './contraptionDraw'
import { BOWLING, ENGEL, HOKEY, POTA, SEK, SPORT_GATE, TENIS, TOP, aimPath, heldAt, hedefAt, inReach, muzzle, score, sekOrder, shotLift, tableEnd, tasAt, topR, type Hedef, type Ray, type Robot, type Sek, type Sinav, type SporTuru, type Top } from './sports'
import type { World } from './sim'
import { T, type CityKey } from './types'

type C = CanvasRenderingContext2D

const GOLD = '#ffcf4a'
const CREAM = '#fff6e2'
const INK = '#23123c'

/** forma: gövde, açık tonu, koyusu */
interface Kit {
  base: string
  light: string
  deep: string
}
const KITS: readonly Kit[] = [
  { base: '#5a2f96', light: '#9a74d8', deep: '#23123c' },
  { base: '#1f6f78', light: '#62b8b4', deep: '#0f3238' },
  { base: '#a8402f', light: '#e08a68', deep: '#431611' },
  { base: '#2f5fa8', light: '#7fa8e0', deep: '#13264a' },
  { base: '#3f7a3c', light: '#8cc078', deep: '#183218' },
]
/** rengi şehrin kimliğinden gelen formalar (Los Angeles'ın salonu mor-altın); öbür şehirlerinki adından seçilir */
const CITY_KIT: Partial<Record<CityKey, number>> = { losangeles: 0, montreal: 2 }
/** şehrin forması: aynı şehirde hep aynı; şehir verilmezse (düzenleyici) mor */
export function kitOf(city?: CityKey): Kit {
  let h = 0
  for (const ch of city ?? '') h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return KITS[(city && CITY_KIT[city]) ?? h % KITS.length]
}
/** çizilen karenin forması (`drawSpor` ve `drawSporOver` başında kurulur) */
let K = KITS[0]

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

const oval = (c: C, x: number, y: number, rx: number, ry = rx) => {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
}

/** lobut: ayağı 0,0; `r` yatma açısı */
function pin(c: C, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.rotate(r)
  c.beginPath()
  c.moveTo(-2.6, 0)
  c.bezierCurveTo(-5.4, -5, -4.4, -8.4, -2, -11.4)
  c.bezierCurveTo(-1.4, -12.6, -3, -14, -2.7, -15.6)
  c.bezierCurveTo(-2.2, -18.6, 2.2, -18.6, 2.7, -15.6)
  c.bezierCurveTo(3, -14, 1.4, -12.6, 2, -11.4)
  c.bezierCurveTo(4.4, -8.4, 5.4, -5, 2.6, 0)
  c.closePath()
  fill(c, CREAM, '#6b5a6e', 0.8)
  // gölge yanı, boyundaki iki forma çizgisi, ışık
  path(c, 2.6, -1, 3.6, -5, 1.6, -10)
  stroke(c, 'rgba(120,96,140,0.4)', 1.4)
  path(c, -2, -11.6, 2, -11.6)
  stroke(c, K.base, 1.1)
  path(c, -2.1, -13.4, 2.1, -13.4)
  stroke(c, K.base, 1.1)
  path(c, -2.4, -4, -2.6, -6.6)
  stroke(c, '#ffffff', 1.1)
  c.restore()
}

const LOOKS: Partial<Record<SporTuru, Look>> & Record<'basket', Look> = {
  bowling: {
    ball: (c, r) => {
      oval(c, 0, 0, r)
      fill(c, K.base, K.deep, 0.9)
      c.beginPath()
      c.arc(0, 0, r * 0.68, 0.5, 2.6)
      stroke(c, K.light, 1)
      for (const [x, y] of [[0.4, -3], [2.6, -2], [2, 0.6]]) {
        oval(c, x, y, 0.85)
        fill(c, K.deep)
      }
    },
    back: (c, w, h, x, y, f) => {
      const u = h.hit ? Math.min(1, (w.clock + f.lag - h.at) / 0.35) : 0
      c.globalAlpha = 1 - 0.45 * u
      pin(c, x, y + 8 - Math.sin(u * Math.PI) * 5 - u * 2, h.back * u * u * 1.5)
      c.globalAlpha = 1
    },
    front: () => {},
  },
  hokey: {
    ball: (c, r) => {
      rr(c, -r - 1.6, -1.4, 2 * r + 3.2, r + 1.2, 2)
      fill(c, '#3a4668', '#1e2742', 0.8)
      oval(c, 0, -1.2, r + 1.6, 1.9)
      fill(c, '#5d6d98', '#1e2742', 0.6)
      path(c, -r, 1.4, r, 1.4)
      stroke(c, GOLD, 0.8)
    },
    back: (c, w, h, x, y, f) => {
      const a = x - h.back * 9
      const b = x + h.back * 9
      const top = y - 24
      const foot = y + 8
      const dt = w.clock + f.lag - h.at
      const push = h.hit && dt < 0.7 ? Math.sin(dt * 20) * 3 * (1 - dt / 0.7) + 2 : 0
      path(c, a, top, b - h.back * 5, top, b, foot, a, foot)
      c.closePath()
      fill(c, 'rgba(255,255,255,0.22)')
      // file
      c.beginPath()
      for (let i = 1; i < 5; i++) {
        c.moveTo(a + ((b - a) * i) / 5, top)
        c.quadraticCurveTo(a + ((b - a) * i) / 5 + h.back * push, y - 8, a + ((b - a) * i) / 5, foot)
        c.moveTo(a, top + i * 6.2)
        c.quadraticCurveTo(x + h.back * push, top + i * 6.2 + 1, b - h.back * (5 - i), top + i * 6.2)
      }
      stroke(c, 'rgba(60,40,80,0.4)', 1.2)
      stroke(c, CREAM, 0.6)
      path(c, a, top, b - h.back * 5, top, b, foot)
      stroke(c, INK, 2.6)
      stroke(c, '#e9dfe8', 1.4)
    },
    front: (c, w, h, x, y, f) => {
      const a = x - h.back * 9
      path(c, a, y + 8, a, y - 24)
      stroke(c, '#5a1612', 3.8)
      stroke(c, h.hit ? GOLD : '#e0503c', 2.4)
      path(c, a - 0.7, y + 6, a - 0.7, y - 22)
      stroke(c, 'rgba(255,240,220,0.6)', 0.7)
      if (h.hit) tick(c, x, y - 34 - Math.max(0, 1 - (w.clock + f.lag - h.at)) * 6)
    },
  },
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
          fill(c, K.base, INK, 0.8)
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

/** gezen engel: bowlingde halatlı takoz, hokeyde kaleci; (x, y) `hedefAt` */
function drawEngel(c: C, w: World, s: Sinav, e: Ray, f: Frame) {
  const [x, y] = hedefAt(e, w.clock + f.lag)
  const a = Math.abs(e.amp)
  // yolu: iki ucu yuvarlak kesik çizgi
  c.setLineDash([2.5, 3])
  if (e.up) path(c, x, e.my - a, x, e.my + a)
  else path(c, e.mx - a, e.my + 6, e.mx + a, e.my + 6)
  stroke(c, 'rgba(255,240,210,0.65)', 1.2)
  c.setLineDash([])
  const bob = Math.sin(f.t * 5) * 0.5
  if (s.tur !== 'hokey') {
    if (e.up) {
      path(c, x, e.my - a - 18, x, y - ENGEL.up)
      stroke(c, INK, 2.2)
      stroke(c, '#d0a868', 1.2)
      oval(c, x, e.my - a - 18, 2.6)
      fill(c, GOLD, INK, 0.8)
    }
    rr(c, x - ENGEL.side, y - ENGEL.up, ENGEL.side * 2, ENGEL.up + ENGEL.down, 3)
    fill(c, '#b9824a', '#4e2f18', 1)
    for (const k of [-9, -1]) {
      rr(c, x - ENGEL.side + 0.6, y + k, ENGEL.side * 2 - 1.2, 4, 1)
      fill(c, K.base)
    }
    path(c, x - 4, y - ENGEL.up + 2.4, x - 4, y + ENGEL.down - 2.4)
    stroke(c, 'rgba(255,232,190,0.6)', 1)
    return
  }
  // kaleci: kask, forma, tozluklar, eldiven, sopa; paka bakar
  const ball = w.spor!.toplar.find((b) => w.spor!.sinavlar[b.sinav] === s)
  const d = ball && ball.x > x ? 1 : -1
  path(c, x + d * 5, y - 5, x + d * 8.5, y + 6.6, x + d * 12, y + 6.8)
  stroke(c, '#5a3418', 2.8)
  stroke(c, '#d8a45c', 1.6)
  for (const k of [-1, 1]) {
    rr(c, x + k * 3.2 - 2.6, y, 5.2, 8, 1.8)
    fill(c, CREAM, K.deep, 0.8)
    path(c, x + k * 3.2 - 1.6, y + 3, x + k * 3.2 + 1.6, y + 3)
    stroke(c, K.light, 0.9)
  }
  rr(c, x - 6.2, y - 8 + bob, 12.4, 10, 4)
  fill(c, K.base, K.deep, 0.9)
  path(c, x - 5.4, y - 2.4 + bob, x + 5.4, y - 2.4 + bob)
  stroke(c, GOLD, 1.3)
  oval(c, x - d * 6.4, y - 3 + bob, 2.8)
  fill(c, '#d8a45c', '#5a3418', 0.8)
  oval(c, x, y - 11 + bob, 4.8, 4.5)
  fill(c, '#f3c9a0', '#6a3a22', 0.8)
  c.beginPath()
  c.arc(x, y - 11.6 + bob, 5, Math.PI, Math.PI * 2)
  c.closePath()
  fill(c, K.light, K.deep, 0.8)
  for (const k of [0.4, 3]) {
    oval(c, x + d * k, y - 10 + bob, 0.75, 1.05)
    fill(c, '#3a2230')
  }
  path(c, x - 2.6, y - 14.4 + bob, x - 0.6, y - 15.2 + bob)
  stroke(c, 'rgba(255,255,255,0.7)', 0.9)
}

/** bowling hattı: faul çizgisi ve lobutlara bakan oklar */
function drawLane(c: C, b: Top, s: Sinav) {
  const last = s.hedefler[s.hedefler.length - 1]
  const d = last && last.mx < b.hx ? -1 : 1
  const y = b.hy + topR('bowling')
  const x = b.hx + d * BOWLING.line * T
  for (let i = 0; i < 3; i++) {
    path(c, x + d * (8 + i * 7), y + 1.2, x + d * (12 + i * 7), y + 2.8, x + d * (8 + i * 7), y + 4.4)
    stroke(c, 'rgba(255,240,200,0.8)', 1.2)
  }
  rr(c, x - 1.6, y - 0.8, 3.2, 6, 1)
  fill(c, GOLD, INK, 0.8)
}

/** masa, ağ, robot ve oyuncunun duracağı yer */
function drawTenis(c: C, w: World, s: Sinav, r: Robot, f: Frame) {
  const clock = w.clock + f.lag
  const near = r.x + r.dir * TENIS.gap
  const far = tableEnd(r)
  const [x0, x1] = near < far ? [near, far] : [far, near]
  const y = r.ground - TENIS.high
  for (const x of [x0 + 10, x1 - 10]) {
    path(c, x, y + 2, x - 3, r.ground)
    stroke(c, K.deep, 2)
    path(c, x, y + 2, x + 3, r.ground)
    stroke(c, K.deep, 2)
  }
  rr(c, x0, y, x1 - x0, 4, 1.2)
  fill(c, K.base, K.deep, 0.9)
  path(c, x0 + 1.5, y + 0.9, x1 - 1.5, y + 0.9)
  stroke(c, CREAM, 1)
  const net = (x0 + x1) / 2
  rr(c, net - 1, y - 6, 2, 7, 0.6)
  fill(c, CREAM, '#6b5a6e', 0.6)
  // durulacak yer: yerde halka, ayak izi yönünde ok
  const sx = far + r.dir * TENIS.stand
  if (!s.done) {
    const puls = 1 + Math.sin(f.t * 4) * 0.12
    c.beginPath()
    c.ellipse(sx, r.ground - 0.8, 10 * puls, 2.6 * puls, 0, 0, Math.PI * 2)
    fill(c, 'rgba(255,207,74,0.35)', GOLD, 1.1)
    path(c, sx + r.dir * 2, r.ground - 2.4, sx - r.dir * 3, r.ground - 0.8, sx + r.dir * 2, r.ground + 0.8)
    stroke(c, INK, 1)
  }
  // robot: servisten önce kolu geri kurulur, gözü yanar
  const left = TENIS.period - (clock % TENIS.period)
  const wind = s.done ? 0 : left < TENIS.warn ? 1 - left / TENIS.warn : 0
  const hit = !s.done && TENIS.period - left < 0.16 ? 1 : 0
  const g = r.ground
  const x = r.x - r.dir * 2
  for (const k of [-1, 1]) {
    oval(c, x + k * 4, g - 2.2, 2.4)
    fill(c, '#54607c', '#232a3e', 0.8)
  }
  rr(c, x - 7, g - 17, 14, 14, 3.4)
  fill(c, K.light, K.deep, 1)
  rr(c, x - 5, g - 15.4, 3, 9, 1.4)
  fill(c, 'rgba(255,255,255,0.4)')
  // göğsündeki lambalar: kalan karşılık
  s.hedefler.forEach((h, i) => {
    oval(c, x + (i - (s.hedefler.length - 1) / 2) * 3, g - 6.6, 1.1)
    fill(c, h.hit ? GOLD : K.deep)
  })
  path(c, x, g - 25, x, g - 29)
  stroke(c, K.deep, 1.2)
  oval(c, x, g - 29.4, 1.5)
  fill(c, wind ? '#ff8a4a' : GOLD, K.deep, 0.6)
  rr(c, x - 6, g - 26, 12, 8.4, 3.2)
  fill(c, CREAM, K.deep, 1)
  for (const k of [-1, 2.6]) {
    oval(c, x + r.dir * k, g - 21.8, 1.1, s.done ? 0.5 : 1.4)
    fill(c, K.deep)
  }
  const [mx, my] = muzzle(r)
  const ang = r.dir * (hit ? 0.5 : -1.1 * wind)
  c.save()
  c.translate(x + r.dir * 5, g - 12)
  c.rotate(ang)
  path(c, 0, 0, r.dir * 4, -5)
  stroke(c, K.deep, 2)
  bat(c, r.dir * 5.4, -8.4, '#d8483c')
  c.restore()
  // kurulurken topun çıkacağı yerde büyüyen top
  if (wind > 0.2) {
    oval(c, mx, my, TENIS.r * wind)
    fill(c, '#ffb050', '#7a3c14', 0.7)
  }
}

/** raket: başı (x, y), sapı aşağı */
function bat(c: C, x: number, y: number, col: string) {
  path(c, x, y + 3, x, y + 7)
  stroke(c, '#4e2f18', 2.4)
  stroke(c, '#d8a45c', 1.4)
  oval(c, x, y, 3.6, 4.2)
  fill(c, col, '#4a1810', 0.8)
  c.beginPath()
  c.arc(x, y, 2.4, Math.PI * 1.05, Math.PI * 1.5)
  stroke(c, 'rgba(255,236,210,0.7)', 0.8)
}

const PEBBLE = '#a89a8c'

/** kareler: tebeşir çerçeve ve sıra numarası; basılan altın, sıradaki parlar, taşlı kare soluk */
function drawSek(c: C, w: World, s: Sinav, k: Sek, f: Frame) {
  const clock = w.clock + f.lag
  const tur = score(s)
  const order = sekOrder(k, tur)
  const tas = s.done ? -1 : tasAt(k, tur)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  k.kareler.forEach((q, i) => {
    const x = q.x0 * T
    const y = q.ty * T
    const wide = (q.x1 - q.x0 + 1) * T
    if (x + wide < f.x || x > f.x + f.w) return
    const at = order.indexOf(i)
    const on = s.done || (at >= 0 && at < k.step)
    const next = !s.done && at === k.step
    const glow = next ? 0.6 + Math.sin(f.t * 6) * 0.4 : 0
    rr(c, x + 0.8, y + 0.8, wide - 1.6, T - 1.8, 2.4)
    fill(c, on ? GOLD : i === tas ? '#6f6480' : K.base, on ? '#8a5a14' : K.deep, 1)
    rr(c, x + 2.4, y + 2.4, wide - 4.8, T - 5, 1.6)
    stroke(c, on ? '#fff2c0' : i === tas ? 'rgba(255,246,226,0.35)' : CREAM, 1)
    if (glow) {
      rr(c, x - 0.6, y - 0.6, wide + 1.2, T + 1, 3)
      stroke(c, `rgba(255,220,110,${glow})`, 2)
    }
    if (at >= 0) {
      c.font = '800 9.5px ui-rounded, system-ui, sans-serif'
      c.fillStyle = on ? '#5a3608' : CREAM
      c.fillText(String(at + 1), x + wide / 2, y + 8.6)
    }
    if (i === tas) {
      // taş: karenin üstünde; tur değişince yukarıdan düşer
      const fall = Math.max(0, 1 - (clock - k.turn) / 0.4)
      const cx = x + wide / 2
      const cy = y - 3.4 - fall * fall * 40
      path(c, cx - 6, cy + 3.4, cx - 5, cy - 1.6, cx - 1, cy - 4.4, cx + 4, cy - 3, cx + 6, cy + 1, cx + 5, cy + 3.4)
      c.closePath()
      fill(c, PEBBLE, '#4a4048', 1)
      path(c, cx - 3.6, cy - 1.4, cx - 0.8, cy - 3)
      stroke(c, 'rgba(255,248,230,0.75)', 1.1)
      path(c, cx + 4.6, cy + 1.4, cx + 1, cy + 2.4)
      stroke(c, 'rgba(70,58,80,0.4)', 1.2)
    }
    if (next) {
      const ay = y - 22 + Math.sin(f.t * 5) * 1.6
      path(c, x + wide / 2 - 4, ay - 3, x + wide / 2 + 4, ay - 3, x + wide / 2, ay + 2.6)
      c.closePath()
      fill(c, GOLD, INK, 0.9)
    }
  })
}

/** tek ayak dengesi: yolcunun başındaki halka süre azaldıkça kısalır */
function drawBalance(c: C, w: World, s: Sinav, k: Sek, f: Frame) {
  const p = k.by ? w.partner : w.player
  const q = k.kareler[sekOrder(k, score(s))[k.step - 1]]
  if (s.done || k.step < 2 || !q || q.x0 !== q.x1 || !p?.grounded || p.dead) return
  const left = Math.max(0, 1 - (k.t + f.lag) / SEK.balance)
  const [x, y] = [p.x + p.w / 2, p.y - 17]
  oval(c, x, y, 4.4)
  fill(c, 'rgba(255,246,226,0.9)', INK, 0.8)
  c.beginPath()
  c.moveTo(x, y)
  c.arc(x, y, 3.4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left)
  c.closePath()
  fill(c, left < 0.4 ? '#e0603c' : GOLD)
}

function drawBoard(c: C, w: World, s: Sinav, f: Frame) {
  const wide = Math.max(s.w * T, 26 + s.hedefler.length * 9)
  const x = (s.tx + s.w / 2) * T - wide / 2
  // kamera aşağıdayken tabela üst çubuğun (dikeyde söz şeridinin de) arkasında kalmasın: en çok 3 karo iner, yerinden kopmaz
  const top = s.ty * T - 10
  const y = Math.max(top, Math.min(top + 3 * T, f.y + f.h * (f.h > f.w ? 0.19 : 0.14) + 4))
  const won = score(s)
  const flash = s.done && w.clock - s.at < 2 && Math.sin(f.t * 16) > 0
  // askı halatları
  path(c, x + 6, y, x + 6, y - 12)
  stroke(c, INK, 1)
  path(c, x + wide - 6, y, x + wide - 6, y - 12)
  stroke(c, INK, 1)
  rr(c, x, y, wide, 34, 3)
  fill(c, K.base, INK, 1.2)
  rr(c, x + 1.6, y + 1.6, wide - 3.2, 30.8, 2)
  stroke(c, GOLD, 1.1)
  rr(c, x + 4, y + 4, wide - 8, 15, 1.6)
  fill(c, '#1c1030')
  const mid = x + wide / 2
  const col = s.done ? (flash ? '#fff6d0' : GOLD) : '#ffb03a'
  digit(c, won, mid - 12, y + 6.5, col)
  // eğik çizgi: "3-3" berabere sanılıyordu, oysa üç karşılığın üçü demek
  path(c, mid - 1.8, y + 15.5, mid + 1.8, y + 7.5)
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
    fill(c, K.base, INK, 0.9)
    path(c, x + 3.2, y + 0.4, x + 3.2, y + T * k)
    stroke(c, K.light, 1.3)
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
    c.fillStyle = K.base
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
  fill(c, K.base, INK, 0.9)
}

/** Yolculardan önce: tabela, kapı, hedefin arkası, top yuvası */
export function drawSpor(c: C, w: World, f: Frame, city: CityKey) {
  K = kitOf(city)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (const s of w.spor!.sinavlar) {
    drawGate(c, w, s, f)
    drawBoard(c, w, s, f)
    if (s.sek) drawSek(c, w, s, s.sek, f)
    if (s.robot) drawTenis(c, w, s, s.robot, f)
    const look = LOOKS[s.tur]
    if (look) for (const h of s.hedefler) {
      const [x, y] = hedefAt(h, w.clock + f.lag)
      if (x + 60 < f.x || x - 60 > f.x + f.w) continue
      drawRail(c, h, w.clock + f.lag)
      look.back(c, w, h, x, y, f)
    }
    for (const e of s.engeller) drawEngel(c, w, s, e, f)
  }
  for (const b of w.spor!.toplar) {
    const s = w.spor!.sinavlar[b.sinav]
    if (s.done || s.robot) continue
    if (s.tur === 'bowling') drawLane(c, b, s)
    // yuva: topun durduğu ve döneceği yer
    const r = topR(s.tur)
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
  const look = LOOKS[s.tur]
  if (!look) return drawTenisBall(c, w, s, b, f)
  if (s.done && b.s !== 2) return
  if (b.s === 1 && (b.by ? w.partner : w.player)?.dead) return
  const r = topR(s.tur)
  const p = b.by ? w.partner : w.player
  const held = b.s === 1 && p
  const [x, y] = held ? heldAt(p, Math.max(0, b.t + f.lag), s.tur) : b.s === 2 ? [b.x + b.vx * f.lag, b.y + b.vy * f.lag] : [b.x, b.y]
  c.save()
  // yerine dönerken küçülüp yuvasında belirir
  const back = b.s === 3 ? Math.min(1, b.t / TOP.back) : 0
  c.translate(back > 0.5 ? b.hx : x, back > 0.5 ? b.hy : y)
  const k = b.s === 3 ? Math.abs(1 - 2 * back) : 1
  c.scale(Math.max(0.05, k), Math.max(0.05, k))
  c.save()
  // pak yatık kayar; yuvarlanan top yolu kadar döner
  if (s.tur !== 'hokey') c.rotate(held ? b.x * 0.09 : b.s === 2 ? (s.tur === 'bowling' ? x / r : b.t * (b.vx < 0 ? -9 : 9)) : 0.4)
  look.ball(c, r)
  c.restore()
  // ışık sol üstten: topla dönmez
  c.beginPath()
  c.arc(-1.6, s.tur === 'hokey' ? -1.6 : -1.8, s.tur === 'hokey' ? 0.8 : 1.4, 0, Math.PI * 2)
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

function drawTenisBall(c: C, w: World, s: Sinav, b: Top, f: Frame) {
  if (b.s !== 2 || !s.robot) return
  const [x, y] = [b.x + b.vx * f.lag, b.y + b.vy * f.lag]
  for (let i = 3; i > 0; i--) {
    oval(c, x - b.vx * 0.022 * i, y - b.vy * 0.022 * i, TENIS.r * (1 - i * 0.2))
    fill(c, `rgba(255,214,150,${0.4 - i * 0.1})`)
  }
  oval(c, x, y, TENIS.r)
  fill(c, '#ffb050', '#7a3c14', 0.8)
  oval(c, x - 0.9, y - 1, 0.9)
  fill(c, 'rgba(255,246,220,0.85)')
  // erişimdeyken halka parlar: şimdi vur
  if (b.in || ![w.player, w.partner].some((p) => p && !p.dead && inReach(s.robot!, b, p))) return
  oval(c, x, y, TENIS.r + 3.4)
  stroke(c, INK, 2.4)
  stroke(c, GOLD, 1.5)
}

/** masanın ardındaki yolcunun elinde raket; vurunca savrulur */
function drawBat(c: C, w: World, s: Sinav, b: Top) {
  const r = s.robot!
  for (const p of [w.player, w.partner]) {
    if (!p || p.dead || s.done) continue
    const off = (p.x + p.w / 2 - tableEnd(r)) * r.dir
    if (off < -4 || off > 6 * T) continue
    const u = b.in && b.t < 0.22 ? b.t / 0.22 : 0
    c.save()
    c.translate(p.x + p.w / 2 + p.facing * 5, p.y + 9)
    c.rotate(p.facing * (u ? -1.2 + 2.4 * u : 0.35))
    bat(c, p.facing * 2, -6, K.base)
    c.restore()
  }
}

/** hokeyde vuruş yönü: paka yakın yolcunun baktığı yana düz, yukarı çapraz için soluk yay */
function drawStrike(c: C, w: World, b: Top) {
  const p = w.player
  const d = p.facing
  const off = (b.x - p.x - p.w / 2) * d
  if (p.dead || b.s === 3 || b.in || off < -4 || off > 4 * T || Math.abs(b.y - p.y - p.h) > 2 * T) return
  dots(c, Array.from({ length: 6 }, (_, i) => [b.x + d * (12 + i * 8), b.y]), false, 0.7)
  c.globalAlpha = 0.5
  dots(c, Array.from({ length: 7 }, (_, i) => [b.x + d * HOKEY.lift[0] * (i + 1) * 0.05, b.y - HOKEY.lift[1] * (i + 1) * 0.05 + 310 * ((i + 1) * 0.05) ** 2]), false, 0.8)
  c.globalAlpha = 1
}

/** Yolcuların önünde: top, hedefin önü (file, çember), atış kavisi */
export function drawSporOver(c: C, w: World, f: Frame, city: CityKey) {
  K = kitOf(city)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (const b of w.spor!.toplar) {
    const s = w.spor!.sinavlar[b.sinav]
    if (s.robot) drawBat(c, w, s, b)
    if (s.tur === 'hokey' && !s.done) drawStrike(c, w, b)
    drawBall(c, w, b, f)
  }
  for (const s of w.spor!.sinavlar) {
    if (s.sek) drawBalance(c, w, s, s.sek, f)
    const look = LOOKS[s.tur]
    if (look) for (const h of s.hedefler) {
      const [x, y] = hedefAt(h, w.clock + f.lag)
      if (x + 60 >= f.x && x - 60 <= f.x + f.w) look.front(c, w, h, x, y, f)
    }
  }
  // kavisin yalnız başı çizilir: yön ve güç okunur, isabet oyuncunun gözüne kalır; tepede uzar
  for (const p of [w.player, w.partner]) if (p && !p.dead) dots(c, aimPath(w, p, Math.round(10 + 8 * shotLift(p))), false, 0.7)
}

/** düzenleyicinin karosu (sol üst köşe 0,0) */
export function drawSporTile(c: C, ch: string) {
  K = KITS[0]
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const ball = (x: number, y: number, tur: 'basket' | 'bowling' | 'hokey') => {
    c.translate(x, y)
    LOOKS[tur]!.ball(c, topR(tur))
  }
  if (ch === 'å') return ball(8, 10, 'basket')
  if (ch === 'æ') return ball(8, 9, 'bowling')
  if (ch === 'ħ') return ball(8, 11, 'hokey')
  if (ch === 'ł') {
    c.scale(0.8, 0.8)
    return pin(c, 10, 19, 0)
  }
  if ('ÅÆĦŦŒ'.includes(ch)) {
    rr(c, 0.6, 2, 14.8, 12, 2)
    fill(c, K.base, GOLD, 1)
    // tabelanın sporu: top, lobut, pak, raket, kare
    if (ch === 'Å') digit(c, 3, 5, 3, '#ffb03a')
    else if (ch === 'Ŧ') bat(c, 8, 6.4, '#d8483c')
    else if (ch === 'Œ') {
      rr(c, 4.4, 4.4, 7.2, 7.2, 1)
      stroke(c, CREAM, 1.2)
      path(c, 8, 6.2, 8, 9.8)
      stroke(c, CREAM, 1.2)
    } else {
      c.translate(8, ch === 'Æ' ? 13 : 9)
      c.scale(0.6, 0.6)
      if (ch === 'Æ') pin(c, 0, 0, 0)
      else LOOKS.hokey!.ball(c, topR('hokey'))
    }
    return
  }
  if (ch === 'œ') {
    rr(c, 0.8, 0.8, 14.4, 14.4, 2.4)
    fill(c, K.base, K.deep, 1)
    rr(c, 2.8, 2.8, 10.4, 10.4, 1.4)
    return stroke(c, CREAM, 1.1)
  }
  if (ch === 'ŧ') {
    rr(c, 3, 7.4, 9, 8, 2)
    fill(c, K.light, K.deep, 0.9)
    rr(c, 3.4, 1, 8.2, 6.4, 2)
    fill(c, CREAM, K.deep, 0.9)
    for (const x of [5.4, 8]) {
      oval(c, x, 4.2, 0.8, 1.1)
      fill(c, K.deep)
    }
    return
  }
  if (ch === 'Ł') {
    path(c, 3, 15, 3, 2, 12, 2, 14, 15)
    stroke(c, '#e0503c', 1.8)
    path(c, 6, 2, 7, 15)
    stroke(c, CREAM, 0.8)
    path(c, 3, 8, 13, 8)
    return stroke(c, CREAM, 0.8)
  }
  if (ch === 'ķ') {
    rr(c, 4, 1, 8, 14, 2)
    fill(c, '#b9824a', '#4e2f18', 0.9)
    rr(c, 4.6, 6, 6.8, 3.4, 0.8)
    fill(c, K.base)
    path(c, 14, 4, 14, 12)
    return stroke(c, GOLD, 1.2)
  }
  if (ch === 'Ð') {
    rr(c, 0.6, 0, 14.8, T, 1.4)
    fill(c, K.base, INK, 0.9)
    oval(c, 8, 8, 3.6)
    return fill(c, GOLD, INK, 0.8)
  }
  path(c, 13.5, 1, 13.5, 13)
  stroke(c, '#f8f2e6', 2.6)
  oval(c, 6.5, 7, 5.5, 1.8)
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
