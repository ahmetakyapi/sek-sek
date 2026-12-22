/**
 * Portreler: oyundaki karakterin vesikalığı. heroDraw.ts ile aynı dil (sıcak koyu ince dış hat, ışık sol üstten; 26 Kasım 2026: daha temiz, parlak "premium" vesikalık) ve aynı
 * palet (LOOKS); yalnız yakından ve ayrıntılı: gölgeye ek olarak sağ kenarda sıcak kenar ışığı, saçta parlak
 * şeritler, gözde iki tonlu iris, kumaşta doku. Dış siluet kalın, yüzün içi ince hatla çizilir.
 * Kadraj vesikalık gibidir: baş tam, yüz kadrajı doldurur, boyun ve omuzların yalnız üstü görünür, fon sade.
 * Birim: 100 x 119'luk çerçeve (64:76), yüz hafifçe sağa dönük; kılığa göre saç, sakal, başlık ve yaka değişir.
 */
import { COVERS_HEAD, NO_KIT, ON_HEAD, type AccessoryId, type Kit } from './accessories'
import { PORTRAIT_HEAD, PORTRAIT_HEAD_BEARD, drawFaceItem, drawHeadItem, drawPortraitBack, drawPortraitBackFront, within, yarnPom } from './accessoryDraw'
import { INK, LOOKS, blob, drawPattern, isHeroLook, resolveSkin, setInkWidth, setShadeBox, setSoft, stroke, withOwnHead, type Look } from './heroDraw'
import { clipUnderHat, drawHairBack, drawHairTop, hatSeat, seatHat, type HatSeat } from './hairDraw'
import type { Expr, Front } from './looks'
import { FACES, type FaceSpec } from './faces'

type Skin = (typeof LOOKS)[Look]
type Ctx = CanvasRenderingContext2D

export const PORTRAIT_W = 100
export const PORTRAIT_H = 119

/** heroDraw'ın varsayılan dış hattı: çizim bitince geri yazılır */
const HERO_INKW = 3.2
/** dış siluet (omuzlar) kalın, saç ve yüzün dış hattı orta, yüzün içi ince */
const INKW = 1.7
const MID_INKW = 1.25
/** yüzün dış hattı siluetten ince */
const FACE_INKW = 1.15
/** sağ kenardan vuran sıcak ışık */
const RIM = 'rgba(255,220,170,0.8)'
/** yüzün gölgeli kenarında daha yumuşak kenar ışığı */
const FACE_RIM = 'rgba(255,228,196,0.6)'
/** tenin ışık alan yerlerinde (yanak, dudak, burun) küçük parlama */
const GLOSS = 'rgba(255,255,255,0.5)'
/** yüz uzadıkça omuzlar, yaka ve atkı bu kadar aşağı iner */
const BODY_DY = 3.4
/** gövdenin alt ucu: küçülen kadrajda (geniş şapka) büst havada bitmesin */
const BUST_END = 170

export interface PortraitOpts {
  /** Mağazada manzara karttan gelir. */
  transparent?: boolean
  /** oyuncunun seçtiği atkı (lib/extras.ts SCARVES): renk ve gölgesi */
  scarf?: string
  scarfS?: string
  /** Mağaza kombini (game/accessories.ts): baş, yüz, sırt; başa takılan kılığın şapkasının yerine geçer */
  acc?: Kit
  /** yalnız yüz: kare çerçeveye kaştan çeneye kırpılır (gösterge pulu) */
  face?: boolean
  /** hareketsiz: nefes, salınım ve göz kırpma yok */
  still?: boolean
}

/** Fon: vesikalık perdesi gibi sade; kılığın renklerine karşıt tek ton, ortası aydınlık */
const BACKDROP: Record<Look, [string, string]> = {
  uktun: ['#b9c6e6', '#7f90c2'],
  memo: ['#f6dcae', '#e2a878'],
  lina: ['#f4e2d0', '#d8a894'],
  teo: ['#d6e4f2', '#94b2d4'],
  defne: ['#f6e2c4', '#dca878'],
  ayaz: ['#d4e8e4', '#86b4b0'],
  lale: ['#f4dcd8', '#d89aa4'],
  amca: ['#f2dcb6', '#d8a67e'],
  teyze: ['#cfe6d6', '#8fbfa8'],
  usta: ['#f8dcaa', '#e6a672'],
  genc: ['#e4dcf6', '#a89ad6'],
  rehber: ['#f3cdba', '#9295b4'],
  zanaatkar: ['#ffe4ac', '#ce8961'],
  coban: ['#d2e6ee', '#92bcd2'],
  ozan: ['#f4dc9e', '#d8a45c'],
}

function ell(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, rot = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
}

/** mürekkepsiz ince eğri: tel, kırışık, kıvrım */
function curve(c: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx, cy, x1, y1)
  c.strokeStyle = color
  c.lineWidth = w * boost
  c.lineCap = 'round'
  c.stroke()
}

/** küçük boyda (40 px) ince hatlar kaybolmasın diye çizgi kalınlığı çarpanı; drawPortrait kadraja göre kurar */
let boost = 1
let inkw = INKW
function ink(w: number) {
  inkw = w * boost
  setInkWidth(inkw)
}

/** renge saydamlık: '#rrggbb' + alfa (0..1) */
const fade = (hex: string, a: number) => hex + Math.round(a * 255).toString(16).padStart(2, '0')

/** yumuşak kenarlı leke: iç içe üç elips */
function soft(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) {
  // yumuşak radyal leke: ortası dolu, kenara doğru tamamen erir (allık, sıcaklık)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, fill)
  g.addColorStop(0.55, clear(fill, 0.55))
  g.addColorStop(1, clear(fill, 0))
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(rx * 1.7, ry * 1.7)
  c.beginPath()
  c.arc(0, 0, 1, 0, Math.PI * 2)
  c.fillStyle = g
  c.fill()
  c.restore()
}

const clearCache = new Map<string, string>()
/** rengin (hex ya da rgba) aynı tonda, alfası k ile çarpılmış hâli */
function clear(col: string, k: number): string {
  const key = col + k
  let v = clearCache.get(key)
  if (v) return v
  const [r, g, b, a] = rgba(col)
  v = `rgba(${r},${g},${b},${+(a * k).toFixed(3)})`
  clearCache.set(key, v)
  return v
}
function rgba(col: string): [number, number, number, number] {
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(col)
  if (m) {
    const n = parseInt(m[1], 16)
    return [n >> 16, (n >> 8) & 255, n & 255, m[2] ? parseInt(m[2], 16) / 255 : 1]
  }
  const q = /rgba?\(([^)]+)\)/.exec(col)
  if (!q) return [0, 0, 0, 1]
  const p = q[1].split(',').map(Number)
  return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]
}
const mixCache = new Map<string, string>()
/** iki rengin karışımı (k: ikincinin payı) */
function mix(a: string, b: string, k: number): string {
  const key = a + b + k
  let v = mixCache.get(key)
  if (v) return v
  const x = rgba(a)
  const y = rgba(b)
  const f = (i: number) => Math.round(x[i] + (y[i] - x[i]) * k)
  v = `rgb(${f(0)},${f(1)},${f(2)})`
  mixCache.set(key, v)
  return v
}
/** portrede dış hat: siyah değil, sıcak koyu kahve; ince */
const EDGE = 'rgba(88,40,42,0.78)'
/** yüzün içindeki koyu çizgi (kirpik, ağız): siyah değil, koyu sıcak kahve */
const LINE = '#3a1c24'

/** kenar ışığı: şeklin sağ kenarında ince bir şerit; dış hat üstüne yeniden çekilir */
function rim(c: Ctx, build: () => void, color = RIM, dx = -2.3, dy = 0.6) {
  c.save()
  c.beginPath()
  build()
  c.closePath()
  c.clip()
  c.translate(dx, dy)
  c.beginPath()
  build()
  c.closePath()
  c.rect(-200, -200, 400, 400)
  c.fillStyle = color
  c.fill('evenodd')
  c.restore()
  c.beginPath()
  build()
  c.closePath()
  c.lineJoin = 'round'
  c.strokeStyle = EDGE
  c.lineWidth = inkw
  c.stroke()
}

/** fonda yumuşak ışık lekeleri (bokeh): yerleri sabit, ışık sol üstten geldiği için orada yoğun */
const BOKEH: ReadonlyArray<[number, number, number, number]> = [
  [12, 18, 9, 0.16], [26, 6, 5, 0.12], [86, 16, 7, 0.1], [93, 44, 4.5, 0.08], [6, 52, 5.5, 0.1], [74, 4, 3.6, 0.12], [18, 36, 3, 0.1],
]

/**
 * Fon: stüdyo perdesi gibi sade ama zengin. Kahramanlarda atkı renginden, şehir insanında kılığın tonundan türeyen
 * yumuşak radyal geçiş (ışık sol üstte), başın arkasında ılık hale, silik ışık lekeleri ve hafif vinyet.
 */
function background(c: Ctx, look: Look, s: Skin, side: number) {
  const hero = isHeroLook(look)
  const [m0, e0] = BACKDROP[look]
  const mid = hero ? mix(s.scarf, '#fff8ee', 0.7) : m0
  const edge = hero ? mix(s.scarf, '#2a2040', 0.12) : e0
  const g = c.createRadialGradient(38, 34, 4, 50, 54, 96 + side * 1.2)
  g.addColorStop(0, mix(mid, '#ffffff', 0.35))
  g.addColorStop(0.45, mid)
  g.addColorStop(1, edge)
  c.fillStyle = g
  c.fillRect(-side, 0, PORTRAIT_W + side * 2, PORTRAIT_H)
  // ışık lekeleri
  for (const [x, y, r, a] of BOKEH) {
    const b = c.createRadialGradient(x, y, 0, x, y, r)
    b.addColorStop(0, `rgba(255,252,240,${a})`)
    b.addColorStop(0.7, `rgba(255,252,240,${a * 0.6})`)
    b.addColorStop(1, 'rgba(255,252,240,0)')
    c.fillStyle = b
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  // başın arkasında ılık hale: yüz fondan yumuşakça ayrılır
  const h = c.createRadialGradient(50, 46, 6, 50, 50, 46)
  h.addColorStop(0, 'rgba(255,246,226,0.55)')
  h.addColorStop(1, 'rgba(255,246,226,0)')
  c.fillStyle = h
  c.fillRect(-side, 0, PORTRAIT_W + side * 2, PORTRAIT_H)
  // vinyet: köşeler hafifçe koyulaşır, bakış yüze toplanır
  const v = c.createRadialGradient(50, 52, 44 + side, 50, 58, 92 + side)
  v.addColorStop(0, 'rgba(40,24,48,0)')
  v.addColorStop(1, 'rgba(40,24,48,0.32)')
  c.fillStyle = v
  c.fillRect(-side, 0, PORTRAIT_W + side * 2, PORTRAIT_H)
}

// ── gövde ────────────────────────────────────────────────────────────────

/** omuzlarda kumaş kıvrımları (koyu çukur ve ışıklı sırt): koltuk altından göğse, omuz başından kola */
const FOLDS: ReadonlyArray<readonly [number, number, number, number, number, number, number]> = [
  [11, 116, 16, 111, 22, 110.4, 0.9], [26, 120, 28, 113, 33, 108, 0.8], [79, 108, 84, 111, 90, 116.6, 0.9], [76, 120, 74.6, 114, 70.6, 109, 0.8], [6, 121, 8, 114, 13, 109, 0.7], [95, 120, 93.6, 113, 89, 108.4, 0.7],
]
const FOLD_LIGHT: ReadonlyArray<readonly [number, number, number, number, number, number, number]> = [
  [12, 113.6, 17, 109, 23, 108.4, 1.2], [27.6, 118, 29.6, 112, 34, 107, 1], [8, 117, 10, 111, 15, 107, 0.9],
]

function shoulders(c: Ctx, look: Look, s: Skin) {
  const path = () => {
    c.moveTo(1, BUST_END)
    c.lineTo(3, 124)
    c.bezierCurveTo(3, 102, 14, 94, 38, 89.5)
    c.quadraticCurveTo(52, 93, 64, 89.5)
    c.bezierCurveTo(88, 94, 97, 102, 98, 124)
    c.lineTo(100, BUST_END)
  }
  blob(c, path, s.coat, { color: s.coatS, dx: -4.5, dy: -1.5 })
  if (s.pat && s.patC) drawPattern(c, s.pat, s.patC, 3, 89, 95, 40, 2.2, path)
  // kumaşın hacmi: başın ve atkının göğse düşen gölgesi, göğüste kol altına doğru toplanan kıvrımlar, omuz başında ışık
  c.save()
  c.beginPath()
  path()
  c.closePath()
  c.clip()
  soft(c, 52, 96, 15, 5, clear(s.coatS, 0.55))
  const sh = c.createLinearGradient(0, 100, 0, 124)
  sh.addColorStop(0, clear(s.coatS, 0))
  sh.addColorStop(1, clear(s.coatS, 0.35))
  c.fillStyle = sh
  c.fillRect(-10, 100, PORTRAIT_W + 20, BUST_END - 100)
  for (const [x0, y0, cx, cy, x1, y1, w] of FOLDS) curve(c, x0, y0, cx, cy, x1, y1, w, clear(s.coatS, 0.7))
  for (const [x0, y0, cx, cy, x1, y1, w] of FOLD_LIGHT) curve(c, x0, y0, cx, cy, x1, y1, w, clear(s.coatL, 0.55))
  c.restore()
  rim(c, path, RIM, -1.7, 0.5)
  // omuz ışığı ve kol dikişi
  curve(c, 9, 109, 12, 98.5, 28, 94.5, 2, s.coatL)
  curve(c, 20, 119, 19, 110, 22, 103, 1.1, s.coatS)
  curve(c, 82, 119, 83, 110, 80, 103, 1.1, s.coatS)
  if (look === 'uktun') {
    // mont: kapitone dikişler, her dilimin üstünde ışık
    curve(c, 5.5, 112, 14, 107, 23, 107.6, 1, s.coatS)
    curve(c, 78.6, 107.4, 88, 106.6, 96, 112.6, 1, s.coatS)
    curve(c, 8, 114.6, 13.6, 111.4, 19.6, 111, 1.3, s.coatL)
    curve(c, 24.6, 100.6, 29, 98.6, 33, 98, 1.2, s.coatL)
    stitch(c, 6.4, 110.2, 14.4, 105.4, 22.6, 105.8, s.coatL)
    stitch(c, 79, 105.6, 88, 104.8, 95, 110.4, s.coat)
  }
  if (look === 'lina') {
    // palto: omuz dikişi ve yakada kruvaze düğmeler (dar omuzlu, yünlü kumaş)
    stitch(c, 21.8, 119, 20.8, 110.4, 23.6, 104, s.coatL)
    stitch(c, 80.2, 119, 81.2, 110.4, 78.4, 104, s.coat)
    for (const [x, y] of [[40.6, 114.4], [63.4, 114.4], [41.6, 121], [62.4, 121]]) ell(c, x, y, 1.6, 1.6, '#e8c88a')
  }
  if (look === 'ayaz') {
    // lacivert ceket: göğüs ortasında gümüş düğmeler, iki yanında gümüş işleme; omuz dikişi
    stitch(c, 21.8, 119, 20.8, 110.4, 23.6, 104, s.coatL)
    curve(c, 48.4, 108, 47.4, 115, 48.6, 124, 0.8, 'rgba(214,220,232,0.75)')
    curve(c, 60.6, 108, 61.6, 115, 60.4, 124, 0.8, 'rgba(214,220,232,0.75)')
    for (const y of [110.6, 116.4, 122.2]) {
      blob(c, () => c.arc(54.6, y, 1.8, 0, Math.PI * 2), '#dfe3ea', { color: '#8a909c', dx: 0.6, dy: 0.6 })
      ell(c, 54, y - 0.6, 0.6, 0.6, 'rgba(255,255,255,0.9)')
    }
  }
  if (look === 'lale') {
    // kot önlük: turuncu iplik dikişleri, üstünde boya lekeleri
    stitch(c, 21.8, 119, 20.8, 110.4, 23.6, 104, '#e8a040')
    stitch(c, 80.2, 119, 81.2, 110.4, 78.4, 104, '#e8a040')
    for (const [x, y, r, col] of [[16, 114, 2, '#f2c14e'], [86, 110, 1.6, '#e0405a'], [27, 121, 1.3, '#2fb3c0'], [78, 121, 1.1, '#f08aa0'], [12, 106, 0.9, '#f6f0e4']] as const) {
      ell(c, x, y, r, r * 0.8, col, 0.4)
      ell(c, x + r * 1.4, y + r * 0.5, r * 0.3, r * 0.3, col)
    }
  }
  if (look === 'defne') {
    // iş ceketi: omuzda çift dikiş
    stitch(c, 21.8, 119, 20.8, 110.4, 23.6, 104, s.coatL)
    stitch(c, 80.2, 119, 81.2, 110.4, 78.4, 104, s.coat)
  }
  if (look === 'teo') {
    // yağmurluk: omuzda kapüşon dikişi ve ışıklı mumlu kumaş
    curve(c, 12, 101.6, 19, 97.4, 27, 96.6, 1, s.coatS)
    curve(c, 76, 96.6, 84, 97.4, 91, 101.6, 1, s.coatS)
    curve(c, 14.4, 108, 18, 101.6, 26, 99, 1.6, 'rgba(255,248,220,0.5)')
  }
  if (!isHeroLook(look)) {
    // kumaş kıvrımları: koltuk altından yakaya doğru toplanır
    curve(c, 9, 113, 15, 108.4, 19.6, 108.6, 1, s.coatS)
    curve(c, 24.4, 105, 28.6, 100.4, 33.6, 99.4, 1, s.coatS)
    curve(c, 82.4, 108, 87, 108.4, 92.6, 113.4, 1, s.coatS)
    curve(c, 26, 99.4, 30, 97.4, 34, 97, 1.2, s.coatL)
  }
  if (look === 'memo') {
    // ceket: omuz dikişinin yanında çift dikiş, omuzda apolet katı
    stitch(c, 21.8, 119, 20.8, 110.4, 23.6, 104, s.coatL)
    stitch(c, 80.2, 119, 81.2, 110.4, 78.4, 104, s.coat)
    curve(c, 12, 101.6, 19, 97.4, 27, 96.6, 1, s.coatS)
  }
}

/** gencin kapüşonlusu: boynun arkasında toplanan kapüşon, önde kavuşan iki kat ve sarkan iki ip (boyundan önce çizilir) */
function hoodie(c: Ctx, s: Skin) {
  blob(
    c,
    () => {
      c.moveTo(31.5, 91.5)
      c.quadraticCurveTo(31.5, 78.5, 42, 76.5)
      c.lineTo(63, 76.5)
      c.quadraticCurveTo(73.5, 78.5, 73.5, 91.5)
      c.quadraticCurveTo(52, 99, 31.5, 91.5)
    },
    s.coatS,
  )
  blob(
    c,
    () => {
      c.moveTo(31.5, 90.5)
      c.quadraticCurveTo(39, 93.5, 51.6, 104)
      c.lineTo(51.6, BUST_END)
      c.lineTo(29, BUST_END)
      c.quadraticCurveTo(27, 100, 31.5, 90.5)
    },
    s.coat,
    { color: s.coatS, dx: -2.4, dy: -1.6 },
  )
  blob(
    c,
    () => {
      c.moveTo(73.5, 90.5)
      c.quadraticCurveTo(66, 93.5, 53, 104)
      c.lineTo(53, BUST_END)
      c.lineTo(76, BUST_END)
      c.quadraticCurveTo(78, 100, 73.5, 90.5)
    },
    s.coat,
    { color: s.coatS, dx: -2.6, dy: -1.6 },
  )
  // kat ışığı, dikiş ve ipler
  curve(c, 33, 93.4, 39.6, 96.4, 48.6, 103.6, 1.2, s.coatL)
  stitch(c, 31.6, 96.6, 38.6, 99.6, 49.4, 108.6, s.coatL)
  stitch(c, 73.4, 96.6, 66.4, 99.6, 55.2, 108.6, s.coatS)
  stroke(c, [46.4, 102, 45.4, 108, 46, 113.4], 1.1, '#f6ecd8')
  stroke(c, [58.2, 102, 59.4, 107.4, 58.8, 112], 1.1, '#f6ecd8')
  stroke(c, [46, 113.4, 46.1, 115.4], 1.9, '#d9c9a8')
  stroke(c, [58.8, 112, 58.7, 114], 1.9, '#d9c9a8')
}

/** dikiş: kesik kesik ince çizgi */
function stitch(c: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, color: string) {
  c.setLineDash([1.3, 1.5])
  curve(c, x0, y0, cx, cy, x1, y1, 0.65, color)
  c.setLineDash([])
}

function collar(c: Ctx, look: Look, s: Skin) {
  // gömlek: boyun dibinde V açıklık, iki yaka ucu
  blob(
    c,
    () => {
      c.moveTo(39.5, 89)
      c.lineTo(63, 89)
      c.lineTo(52.5, 110)
    },
    s.shirt,
    { color: 'rgba(60,40,70,0.16)', dx: -3, dy: -1 },
  )
  // ceket yakaları (klapa)
  blob(
    c,
    () => {
      c.moveTo(38.5, 88.5)
      c.quadraticCurveTo(41, 100, 52, 111)
      c.lineTo(52, BUST_END)
      c.lineTo(33.5, BUST_END)
      c.quadraticCurveTo(29, 101, 38.5, 88.5)
    },
    s.coatL,
    { color: s.coat, dx: -2.6, dy: -1 },
  )
  blob(
    c,
    () => {
      c.moveTo(64, 88.5)
      c.quadraticCurveTo(62, 100, 52.5, 111)
      c.lineTo(52.5, BUST_END)
      c.lineTo(70, BUST_END)
      c.quadraticCurveTo(73.5, 101, 64, 88.5)
    },
    s.coat,
    { color: s.coatS, dx: -3, dy: -1 },
  )
  if (isHeroLook(look)) {
    // yaka kenarında dikiş
    stitch(c, 35.4, 96, 35.6, 108, 49.6, 121, s.coat)
    stitch(c, 68.4, 96, 68.2, 108, 55, 121, s.coatS)
  }
}

/** boyun: çenenin altından hafifçe daralır, omuza yumuşak bir yayla açılır; genişliği yüz yapısından (erkekte kalın) */
function neck(c: Ctx, s: Skin, F: FaceSpec) {
  const x0 = 52.9 - F.neck
  const x1 = 52.9 + F.neck
  const path = () => {
    c.moveTo(x0 - 1, 70)
    c.bezierCurveTo(x0 + 1, 80, x0 + 0.6, 89, x0 - 4, 97)
    c.quadraticCurveTo(52, 103.5, x1 + 4, 97)
    c.bezierCurveTo(x1 - 0.6, 89, x1 - 1, 80, x1 + 1, 70)
  }
  blob(c, path, s.skin, { color: s.skinS, dx: -3, dy: 0 })
  // çenenin boyuna düşen gölgesi: aşağı doğru yumuşakça açılır; boyun kasları ve köprücük çukuru
  c.save()
  c.beginPath()
  path()
  c.clip()
  const g = c.createLinearGradient(0, F.chinY - 2, 0, F.chinY + 11)
  g.addColorStop(0, fade(s.skinS, 0.95))
  g.addColorStop(1, fade(s.skinS, 0))
  c.fillStyle = g
  c.fillRect(30, 68, 46, 30)
  if (F.age === 'orta' || F.age === 'yasli') {
    curve(c, x0 + 2.4, F.chinY + 2, x0 + 3.6, 90, 49.6, 96.6, 0.8, clear(s.skinS, 0.8))
    curve(c, x1 - 2.4, F.chinY + 2, x1 - 3.4, 90, 56.4, 96.6, 0.7, clear(s.skinS, 0.6))
  }
  soft(c, 52.6, 97.4, 3, 1, fade(s.skinS, 0.5))
  c.restore()
  if (!F.fem) curve(c, 50.8, 93, 52.6, 94.6, 54.4, 93, 0.8, s.skinS)
}

/** atkı: boynu saran örgü bir şerit; önde bir kat öbürünün üstüne biner, altından püsküllü kısa ucu sarkar */
function scarf(c: Ctx, s: Skin) {
  const wrap = () => {
    c.moveTo(35.5, 83.5)
    c.quadraticCurveTo(52, 93.5, 68.5, 83)
    c.quadraticCurveTo(72.5, 89, 70.5, 95.5)
    c.quadraticCurveTo(52, 108.5, 33.5, 96)
    c.quadraticCurveTo(31.5, 89.5, 35.5, 83.5)
  }
  const over = () => {
    c.moveTo(68.5, 83)
    c.quadraticCurveTo(72.5, 89, 70.5, 95.5)
    c.quadraticCurveTo(58, 104.5, 46.4, 104)
    c.quadraticCurveTo(44.4, 103.2, 46.4, 101.8)
    c.quadraticCurveTo(58, 97.5, 68.5, 83)
  }
  const tail = () => {
    c.moveTo(37.6, 97)
    c.lineTo(47.4, 100)
    c.quadraticCurveTo(48.4, 104.5, 47.2, 108.4)
    c.lineTo(36.8, 107.2)
    c.quadraticCurveTo(36.2, 102, 37.6, 97)
  }
  /** örgü dokusu: şeklin içine kırpılmış ince eğik çizgiler */
  const knit = (build: () => void, lean: number) => {
    c.save()
    c.beginPath()
    build()
    c.closePath()
    c.clip()
    c.beginPath()
    for (let x = 24; x < 84; x += 2.3) {
      c.moveTo(x, 80)
      c.lineTo(x + lean, 112)
    }
    c.globalAlpha = 0.28
    c.strokeStyle = s.scarfS
    c.lineWidth = 0.5
    c.stroke()
    c.restore()
  }
  // püskül ve sarkan uç
  for (let i = 0; i < 5; i++) stroke(c, [38.4 + i * 2, 107.6 + i * 0.25, 38 + i * 2.1, 111.2 + i * 0.2], 1, s.scarf)
  blob(c, tail, s.scarf, { color: s.scarfS, dx: -2, dy: -1.5 })
  knit(tail, 1.5)
  curve(c, 37.4, 105, 42, 105.8, 47.4, 106.4, 0.9, s.scarfS)
  blob(c, wrap, s.scarf, { color: s.scarfS, dx: -2.5, dy: -3.4 })
  knit(wrap, -7)
  // üstteki kat: sağ omuzdan sola iner
  blob(c, over, s.scarf, { color: s.scarfS, dx: -2, dy: -2.4 })
  knit(over, 9)
  rim(c, over, RIM, -1.4, 0.3)
  // kıvrımlar ve katın üstünde ışık
  curve(c, 37.5, 90.5, 43, 95.5, 50, 97.5, 1, s.scarfS)
  curve(c, 35.6, 94.4, 39, 97.6, 43.4, 99.4, 0.9, s.scarfS)
  curve(c, 62, 96, 65.5, 93, 67.5, 89, 1, s.scarfS)
  curve(c, 50.5, 100.6, 58.5, 98.2, 64.4, 92.6, 1.1, 'rgba(255,255,255,0.32)')
  curve(c, 38.4, 87.4, 42, 89.6, 46.4, 91, 1.1, 'rgba(255,255,255,0.3)')
}

// ── baş ──────────────────────────────────────────────────────────────────

/** çenenin ekseni: yüz hafifçe sağa dönük, burun ve çene ucu bu çizgide */
const AX = 55.5
/** iki gözün ortası */
const EYE_MID = 54.4

/**
 * Baş: kafatası (alın, tepe, şakaklar) bütün yüzlerde aynı, saç ve başlıklar ona oturur. Elmacıktan aşağısı kılığın yüz
 * yapısından (faces.ts): yanak dolgunluğu, çene köşesinin yeri ve köşeliliği, çene ucunun yüksekliği ve genişliği.
 */
function headPath(c: Ctx, F: FaceSpec) {
  const cb = F.cheek
  const sq = F.square
  const jy = F.jawY
  const rx = AX + F.jawR
  const lx = AX - F.jawL
  const ly = jy - 1.5
  const cy = F.chinY
  const cw = F.chinW
  c.moveTo(27.5, 50)
  c.bezierCurveTo(25, 26, 77, 22, 76.5, 48)
  // uzak yan: elmacıktan çene köşesine, köşeden çene ucuna
  c.bezierCurveTo(76.8 + cb * 0.7, 58, rx + 5 - 3.5 * sq + cb * 0.6, jy - 7.5 + 3 * sq, rx, jy)
  c.bezierCurveTo(rx - 3.5 + 3 * sq, jy + 5.1 + 1.5 * sq, AX + cw + 6 - 2 * sq, cy, AX + cw, cy)
  if (cw > 0.1) c.quadraticCurveTo(AX, cy + 0.7, AX - cw, cy)
  // yakın yan
  c.bezierCurveTo(AX - cw - 6 + 2 * sq, cy, lx + 5.2 - 4 * sq, ly + 7 + 1.5 * sq, lx, ly)
  c.bezierCurveTo(lx - 3.8 - cb * 0.8 - sq * 1.2, ly - 5.4 + sq * 1.5, 28 - cb * 0.9, 57, 27.5, 50)
}

/** kulak: göz ile burun ucu hizası arasında; sarmal kıvrım, iç çukur ve kulak memesi */
function ear(c: Ctx, s: Skin, x = 27.4, k = 1) {
  const y = 57.6
  blob(
    c,
    () => {
      c.moveTo(x + 1.6 * k, y - 4.6 * k)
      c.bezierCurveTo(x - 2.6 * k, y - 6.4 * k, x - 4.4 * k, y - 1.4 * k, x - 3 * k, y + 2 * k)
      c.bezierCurveTo(x - 2.2 * k, y + 4.4 * k, x - 1 * k, y + 6.2 * k, x + 1.2 * k, y + 5.4 * k)
      c.quadraticCurveTo(x + 2.8 * k, y + 4.6 * k, x + 2.4 * k, y + 1 * k)
      c.lineTo(x + 2.4 * k, y - 3.4 * k)
    },
    s.skin,
    { color: s.skinS, dx: -1.1, dy: -0.9 },
  )
  // sarmal (dış kıvrım), iç çukurun gölgesi ve tragus
  curve(c, x + 0.6 * k, y - 3.6 * k, x - 2.2 * k, y - 4 * k, x - 2 * k, y + 0.4 * k, 0.85, s.skinS)
  soft(c, x - 0.2 * k, y + 0.6 * k, 1.1 * k, 1.8 * k, fade(s.skinS, 0.7))
  curve(c, x - 0.8 * k, y + 2.6 * k, x + 0.6 * k, y + 2.2 * k, x + 1.2 * k, y + 0.4 * k, 0.75, s.skinS)
  ell(c, x - 2 * k, y - 2.2 * k, 0.6 * k, 0.9 * k, 'rgba(255,255,255,0.32)', 0.3)
}

/**
 * Göz: iki tonlu iris (koyu halka, altta ışık alan yarım ay), göz bebeği, iki ışık noktası, kalın üst kirpik çizgisi,
 * kapak kıvrımı ve alt kapak gölgesi. lashes: dış uçtaki kirpik sayısı; out: dış ucun yönü (-1 sol, 1 sağ).
 * F: yüz yapısı (dış ucun kalkışı, kapak biçimi, iris büyüklüğü).
 */
function eye(c: Ctx, s: Skin, x: number, y: number, rx: number, ry: number, shut: boolean, lashes: number, gx: number, out: -1 | 1, ex: Expr, F: FaceSpec) {
  const ox = x + out * rx
  c.save()
  // dış uç yukarı: yakın gözde saat yönünde, uzak gözde tersine döner
  c.translate(x, y)
  c.rotate(-out * F.tilt)
  c.translate(-x, -y)
  if ((ex === 'sevecen' || ex === 'kahkaha') && !shut) {
    // gülen göz: kapalı, yukarı kavisli
    curve(c, x - rx - 0.4, y + 1.8, x, y - 5.4, x + rx + 0.4, y + 1.8, 2, LINE)
    for (let i = 0; i < lashes; i++) curve(c, ox - out * i * 1.4, y + 1.4 + i * 0.5, ox + out * (1 - i * 0.9), y + 0.6 + i * 0.5, ox + out * (1.9 - i * 1.2), y - 0.4 + i * 0.4, 0.7, LINE)
    c.restore()
    return
  }
  if (shut) {
    curve(c, x - rx, y + 0.4, x, y + 3, x + rx, y + 0.2, 1.4, LINE)
    for (let i = 0; i < lashes; i++) curve(c, ox - out * i * 1.4, y + 0.5 + i * 0.5, ox + out * (1 - i * 0.9), y + 1.2 + i * 0.5, ox + out * (1.7 - i * 1.2), y + 2.2 + i * 0.4, 0.7, LINE)
    if (F.lid !== 0) curve(c, x - rx * 0.8, y - 1.6, x, y - 2.6, x + rx * 0.9, y - 1.4, 0.8, s.skinS)
    c.restore()
    return
  }
  const ir = ry * 0.94 * F.iris
  // göz çukuru: kapağın üstünde yumuşak gölge (derinlik)
  soft(c, x, y - ry - 0.6, rx * 1.05, ry * 0.7, fade(s.skinS, F.lid === 2 ? 0.55 : 0.32))
  // badem biçim: iç uç yuvarlak, dış uç sivri; üst hat dolgun, alt hat düz
  const shape = () => {
    c.beginPath()
    c.moveTo(x - out * rx, y + 0.2)
    c.bezierCurveTo(x - out * rx * 0.7, y - ry * 1.32, x + out * rx * 0.55, y - ry * 1.28, ox, y - 0.2)
    c.bezierCurveTo(x + out * rx * 0.5, y + ry * 1.12, x - out * rx * 0.65, y + ry * 1.12, x - out * rx, y + 0.2)
    c.closePath()
  }
  c.save()
  shape()
  c.fillStyle = '#fffdf8'
  c.fill()
  c.clip()
  // göz akının köşelerinde ve üstte gölge: küre gibi
  ell(c, x - out * rx * 0.95, y, rx * 0.35, ry * 1.2, 'rgba(150,100,110,0.22)')
  ell(c, ox, y, rx * 0.3, ry * 1.2, 'rgba(150,100,110,0.16)')
  // iris: üstte koyu, altta ışık alan parlak geçiş (cam gibi), ince koyu halka, iri göz bebeği
  const ix = x + gx
  const iy = y + 0.3
  const g = c.createLinearGradient(0, iy - ir, 0, iy + ir)
  g.addColorStop(0, mix(s.iris, '#1a1018', 0.5))
  g.addColorStop(0.5, s.iris)
  g.addColorStop(1, mix(s.iris, '#ffd49a', 0.5))
  ell(c, ix, iy, ir, ir * 1.04, g)
  // irisin telleri: merkezden dışa ince ışınlar
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3
    c.moveTo(ix + Math.cos(a) * ir * 0.5, iy + Math.sin(a) * ir * 0.52)
    c.lineTo(ix + Math.cos(a) * ir * 0.9, iy + Math.sin(a) * ir * 0.94)
  }
  c.strokeStyle = clear(mix(s.iris, '#ffffff', 0.35), 0.4)
  c.lineWidth = 0.35 * boost
  c.stroke()
  c.beginPath()
  c.ellipse(ix, iy, ir - 0.25, ir * 1.04 - 0.25, 0, 0, Math.PI * 2)
  c.strokeStyle = 'rgba(30,16,24,0.6)'
  c.lineWidth = 0.6
  c.stroke()
  ell(c, ix, iy - 0.1, ir * 0.46, ir * 0.5, '#1c1018')
  // üst kapağın göz akına düşen yumuşak gölge
  ell(c, x, y - ry * 1.1, rx * 1.3, ry * 0.66, 'rgba(60,30,40,0.26)')
  if (F.lid === 2) {
    // düşük kapak: üst kapak irisin tepesini örter
    c.beginPath()
    c.moveTo(x - rx - 1, y - ry * 0.42)
    c.quadraticCurveTo(x, y - ry * 0.78, x + rx + 1, y - ry * 0.46)
    c.lineTo(x + rx + 1, y - ry - 3)
    c.lineTo(x - rx - 1, y - ry - 3)
    c.closePath()
    c.fillStyle = mix(s.skin, s.skinS, 0.35)
    c.fill()
  }
  c.restore()
  // iki parıltı: iri olan sol üstte, küçük sağ altta
  ell(c, ix - ir * 0.36, iy - ir * (F.lid === 2 ? 0.1 : 0.38), ir * 0.34, ir * 0.34, '#ffffff')
  ell(c, ix + ir * 0.42, iy + ir * 0.42, ir * 0.16, ir * 0.16, 'rgba(255,255,255,0.9)')
  // üst kirpik çizgisi: kalın, dış uçta hafif kalkar (kadında kirpik çizgisi dış uçta kanatlanır)
  const top = F.lid === 2 ? ry * 0.36 : ry * 0.9
  c.beginPath()
  c.moveTo(x - out * (rx + 0.9), y + 0.1)
  c.bezierCurveTo(x - out * rx * 0.7, y - top - 1.2, x + out * rx * 0.5, y - top - 1, ox + out * 0.9, y - 0.4)
  if (F.fem) c.lineTo(ox + out * 1.9, y - 1.3)
  c.strokeStyle = LINE
  c.lineWidth = (F.fem ? 1.6 : lashes > 0 ? 1.45 : 1.3) * boost
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.stroke()
  // kirpikler: üst kapağın dış yarısından dışa ve yukarı süzülen ince teller
  for (let i = 0; i < lashes; i++) {
    const bx = ox - out * rx * [-0.1, 0.3, 0.62][i]
    const by = y - [0.4, top * 0.62, top * 0.92][i]
    curve(c, bx, by, bx + out * 1, by - 0.3, bx + out * (2.2 - i * 0.35), by - 1.6 - i * 0.1, 0.6, LINE)
  }
  // kapak kıvrımı (çift kapakta belirgin, düşük kapakta kirpiğe yakın ve kalın), alt kapak ve altındaki hafif gölge
  if (F.lid === 1) curve(c, x - out * rx * 0.85, y - ry - 1.2, x + out * rx * 0.05, y - ry - 2.9, x + out * rx * 0.95, y - ry - 1, 0.8, s.skinS)
  if (F.lid === 2) curve(c, x - out * rx * 0.95, y - top - 1.6, x, y - top - 3, x + out * rx * 1.05, y - top - 1.2, 1.1, s.skinS)
  curve(c, x - rx * 0.75, y + ry * 0.92, x, y + ry * 1.2, x + rx * 0.75, y + ry * 0.9, 0.75, s.skinS)
  c.globalAlpha = 0.18
  curve(c, x - rx * 0.6, y + ry * 1.34, x, y + ry * 1.66, x + rx * 0.7, y + ry * 1.34, 1.3, s.skinS)
  c.globalAlpha = 1
  // alt kirpik çizgisinin dış ucu: bakışı çerçeveler; iç uçta pembe göz pınarı
  curve(c, ox, y + 0.2, ox - out * rx * 0.12, y + ry * 0.62, ox - out * rx * 0.42, y + ry * 0.88, 0.75, LINE)
  ell(c, x - out * (rx - 0.5), y + 0.4, 0.55, 0.45, 'rgba(226,128,130,0.7)')
  // uykulu ve kurnaz bakış: üst kapak gözün yarısına (kurnazda üçte birine) iner
  if (ex === 'uykulu' || ex === 'kurnaz') {
    const ly = y - ry + ry * 2 * (ex === 'uykulu' ? 0.5 : 0.3)
    c.save()
    shape()
    c.clip()
    c.fillStyle = s.skin
    c.fillRect(x - rx - 3, y - ry - 6, rx * 2 + 6, ly - (y - ry - 6))
    c.restore()
    curve(c, x - rx - 0.6, ly + 0.4, x, ly + 1.8, x + rx + 0.6, ly + 0.2, 1.5 * boost, LINE)
  }
  c.restore()
}

/** kaş: iç ucu dolgun, dış ucu incelen dolu bir fırça izi; th kalınlık; gür kaşta uca yatan kıllar */
function brow(c: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, th: number, color: string, bushy = false, light = 'rgba(255,255,255,0.3)') {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx, cy, x1, y1)
  c.quadraticCurveTo(cx, cy + th * 2, x0, y0 + th)
  c.closePath()
  c.fillStyle = color
  c.fill()
  c.strokeStyle = color
  c.lineWidth = 0.9
  c.lineJoin = 'round'
  c.stroke()
  if (!bushy) return
  // kıllar: iç uçta dik, uca doğru yatan kısa teller; ışıklı ve koyu iki tel ailesi
  c.beginPath()
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7
    const px = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1
    const py = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1 + th * (1 - u * 0.5)
    const d = Math.sign(x1 - x0)
    c.moveTo(px, py + 0.5)
    c.lineTo(px + d * (0.6 + u * 1.1), py - th * 0.9)
  }
  c.strokeStyle = light
  c.lineWidth = 0.4 * boost
  c.lineCap = 'round'
  c.stroke()
}

/** burun: gözlerin arasından inen köprü (düz, kemerli ya da kalkık uçlu), yuvarlak uç, kanatlar, delik ve altında gölge */
function nose(c: Ctx, s: Skin, F: FaceSpec) {
  const ny = F.noseY
  const w = F.noseW
  const b = F.noseBridge
  const top = F.eyeY + 2.2
  const nx = 57.4
  // yanda burnun düşürdüğü gölge (ışık sol üstten) ve köprünün ışığı
  soft(c, 61.4 + b * 0.3, (top + ny) / 2 + 1, 1.5, (ny - top) * 0.42, fade(s.skinS, 0.4))
  curve(c, 56.9, top - 4, 57.3, top + 0.6, 57.6, ny - 5, 1.1, 'rgba(255,255,255,0.24)')
  if (b > 0.3) {
    // kemerli: köprünün ortasında yumru, uç aşağı bakar
    curve(c, 59.6, top, 61.4 + b * 0.5, top + 2.4, 61.2 + b * 0.55, (top + ny) / 2 - 0.4, 1.05, s.skinS)
    curve(c, 61.2 + b * 0.55, (top + ny) / 2 - 0.4, 63.2 + b * 0.25, ny - 1.8, 60.6, ny + 0.9, 1.2, s.skinS)
  } else if (b < -0.3) {
    // kalkık uç: kısa, yumuşak tek eğri
    curve(c, 59.8, top + 0.8, 62.4, ny - 2.6, 60.2, ny + 0.2, 1.05, s.skinS)
  } else {
    curve(c, 59.6, top, 61, top + 2.2, 61.2, (top + ny) / 2, 1, s.skinS)
    curve(c, 61.2, (top + ny) / 2, 62.8, ny - 1.2, 60.6, ny + 0.8, 1.2, s.skinS)
  }
  // altta gölge: burnun dibinde dudağın üstüne düşen yumuşak koyuluk
  soft(c, nx + 0.4, ny + 2.6, w * 0.95, 1.1, fade(s.skinS, 0.5))
  // kanatlar ve delikler
  curve(c, nx - w - 0.4, ny - 1.8, nx - w - 1.3, ny + 0.1, nx - w + 0.3, ny + 1, 0.95, s.skinS)
  curve(c, nx - w + 0.2, ny + 0.8, nx, ny + 2.4 + F.noseTip * 0.3, nx + w, ny + 0.4, 1.15, s.skinS)
  curve(c, nx + w + 0.2, ny - 1.4, nx + w + 1, ny + 0.2, nx + w - 0.2, ny + 0.7, 0.9, s.skinS)
  ell(c, nx - w * 0.5, ny + 0.6, 0.85, 0.55, mix(s.skinS, LINE, 0.25), 0.2)
  ell(c, nx + w * 0.55, ny + 0.5, 0.6, 0.4, s.skinS, -0.2)
  // uçta sıcak ton ve parlama
  c.globalAlpha = 0.45
  ell(c, nx, ny - 1.6, F.noseTip * 1.9, F.noseTip * 1.4, s.blush)
  c.globalAlpha = 1
  ell(c, nx - 0.4, ny - 2.6, F.noseTip * 0.7, F.noseTip * 0.5, 'rgba(255,255,255,0.42)')
}

/**
 * Yaş ve karakter izleri: kaz ayağı, burun kanadından ağza inen çizgi, alın çizgileri, göz altı, elmacık gölgesi,
 * çil, ben, traş gölgesi, çene çukuru, boya lekesi. Ağızdan önce çizilir.
 */
function marks(c: Ctx, s: Skin, F: FaceSpec) {
  const xl = EYE_MID - F.eyeGap / 2
  const xr = EYE_MID + F.eyeGap / 2
  const ey = F.eyeY
  const ln = clear(s.skinS, 1)
  if (F.bones) {
    // belirgin elmacık: altında eğik yumuşak gölge, üstünde ışık
    soft(c, 35.6, 67.2, 4.6, 1.3, fade(s.skinS, 0.32 * F.bones), -0.55)
    soft(c, 72, 66.4, 2.8, 1.2, fade(s.skinS, 0.32 * F.bones), 0.6)
    ell(c, 37, 61.6, 2.6, 0.9, 'rgba(255,255,255,0.18)', -0.4)
  }
  if (F.stubble) {
    // traş gölgesi: ağız hizasından çeneye koyulaşan serin, yarı saydam ton; üst dudakta ince şerit
    const tone = mix(s.skinS, '#56607a', 0.5)
    c.save()
    c.beginPath()
    headPath(c, F)
    c.clip()
    const g = c.createLinearGradient(0, F.noseY + 3, 0, F.chinY)
    g.addColorStop(0, clear(tone, 0))
    g.addColorStop(0.45, clear(tone, 0.32 * F.stubble))
    g.addColorStop(1, clear(tone, 0.55 * F.stubble))
    c.fillStyle = g
    c.fillRect(30, F.noseY + 3, 50, F.chinY - F.noseY)
    c.restore()
    soft(c, AX + 1, F.noseY + 3.4, 4.6, 1.1, clear(tone, 0.4 * F.stubble))
  }
  if (F.bags) {
    curve(c, xl - 3, ey + 4.8, xl, ey + 6.6, xl + 3.4, ey + 4.6, 0.75 * F.bags, ln)
    curve(c, xr - 3, ey + 4.6, xr, ey + 6.2, xr + 2.8, ey + 4.6, 0.7 * F.bags, ln)
    soft(c, xl, ey + 5.2, 3.6, 1.2, fade(s.skinS, 0.3 * F.bags))
  }
  if (F.crow) {
    for (const d of [-1.6, 0, 1.6]) {
      curve(c, xl - F.eyeW - 1.4, ey + d * 0.8, xl - F.eyeW - 2.6, ey + d * 1.2, xl - F.eyeW - 3.8, ey + d * 1.7, 0.6 * F.crow, ln)
      curve(c, xr + F.eyeW + 1.4, ey + d * 0.8, xr + F.eyeW + 2.4, ey + d * 1.2, xr + F.eyeW + 3.4, ey + d * 1.6, 0.55 * F.crow, ln)
    }
  }
  if (F.naso) {
    const mx = 56.4
    const hw = 6.6 * F.mouthW
    curve(c, 57.4 - F.noseW - 1.6, F.noseY - 0.6, mx - hw - 1.6, F.noseY + 3.6, mx - hw - 0.6, F.mouthY + 1.6, 0.85 * F.naso, ln)
    curve(c, 57.4 + F.noseW + 1.6, F.noseY - 0.4, mx + hw + 1.4, F.noseY + 3.4, mx + hw + 0.4, F.mouthY + 1.2, 0.75 * F.naso, ln)
    soft(c, mx - hw - 2.4, F.noseY + 4, 1.2, 3, fade(s.skinS, 0.25 * F.naso), 0.3)
  }
  if (F.forehead) {
    for (const [y, k] of [[36.4, 1], [39.4, 0.85], [42.2, 0.65]] as const) {
      curve(c, 43 + (1 - k) * 4, y + 0.5, 52, y - 1.2, 63 - (1 - k) * 4, y + 0.4, 0.6 * F.forehead * k, clear(s.skinS, 0.8))
    }
  }
  if (F.freckles) {
    c.fillStyle = clear(s.skinS, 0.55 * F.freckles)
    for (const [x, y, r] of [[49.6, 62.2, 0.5], [51.6, 63.6, 0.45], [47.8, 63.8, 0.55], [45.6, 62.6, 0.4], [50.2, 65, 0.4], [64.4, 62, 0.5], [66.4, 63.2, 0.45], [62.6, 63.6, 0.4], [68, 61.8, 0.35]] as const) {
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }
  }
  if (F.cleft) curve(c, AX - 0.6, F.chinY - 3.6, AX - 0.2, F.chinY - 2.4, AX + 0.2, F.chinY - 1.2, 0.8, ln)
  if (F.mole) {
    const [x, y] = F.mole
    ell(c, x, y, 0.62, 0.56, mix(s.skinS, '#3a1c24', 0.55))
  }
  if (F.paint) {
    // ressamın yanağında unutulmuş boya: yarı saydam fırça izi ve damla
    c.globalAlpha = 0.7
    ell(c, 69.4, 66.8, 2.2, 0.9, F.paint, -0.35)
    ell(c, 66.8, 68.2, 0.7, 0.6, F.paint)
    c.globalAlpha = 1
    ell(c, 68.8, 66.4, 0.9, 0.3, 'rgba(255,255,255,0.5)', -0.35)
  }
}

function face(c: Ctx, look: Look, s: Skin, shut: boolean, F: FaceSpec, ex: Expr = 'ozgun') {
  const fem = F.fem
  const xl = EYE_MID - F.eyeGap / 2
  const xr = EYE_MID + F.eyeGap / 2
  const ey = F.eyeY
  // yanaklar: kadında allık, erkekte elmacığın altında hafif bir sıcaklık; yaşlıda yanak daha aşağıda ve geniş
  const by = F.age === 'yasli' ? 1 : 0
  if (fem) {
    soft(c, 38.4, 65 + by, 4.2, 2.5, s.blush)
    soft(c, 68.6, 64.4 + by, 3, 2.2, s.blush)
  } else {
    soft(c, 38, 65.6 + by, 3.6, 2, s.blush)
    soft(c, 69.4, 64.8 + by, 2.6, 1.8, s.blush)
  }
  // gözler: yüzün ortasında, badem biçimli; şaşkında ve neşelide biraz iri
  const ry = F.eyeH * (ex === 'saskin' ? 1.14 : ex === 'neseli' ? 1.05 : 1)
  if (ex === 'utangac') {
    // utangaç: yanaklar kızarır, üstünde kısa kızarıklık çizgileri
    soft(c, 38.6, 65, 5.4, 3, s.blush)
    soft(c, 68.4, 64.4, 4.2, 2.6, s.blush)
    for (const [x, y] of [[35.6, 63.6], [38.2, 63.4], [40.8, 63.6], [66.2, 63], [68.6, 62.8], [71, 63]]) curve(c, x + 0.6, y, x + 0.1, y + 1.2, x - 0.4, y + 2.2, 0.75, 'rgba(200,70,80,0.55)')
  }
  // irisler aynı noktaya (kameraya) bakar (utangaç bakış yana kaçar); göz kırpan: yakın göz gülerek kapanır
  const gx = ex === 'utangac' ? -1.5 : 0.3
  eye(c, s, xl, ey, F.eyeW, ry, shut, F.lashes[0], gx, -1, ex === 'gozkirp' ? 'sevecen' : ex, F)
  eye(c, s, xr, ey - 0.2, F.eyeW * 0.95, ry, shut, F.lashes[1], gx, 1, ex, F)
  // kaşlar: ifade kaşı oynatır [yakın kaş yukarı, uzak kaş yukarı, yakın kaş iç ucu aşağı]
  const [bl, br, inner] = ex === 'saskin' ? [-2.8, -2.8, 0] : ex === 'neseli' ? [-1.6, -1.6, 0] : ex === 'sevecen' || ex === 'utangac' ? [-1.2, -1.2, 0] : ex === 'kahkaha' ? [-2.2, -2.2, 0] : ex === 'uykulu' ? [2, 2, 0] : ex === 'kurnaz' ? [0.6, -3, 2.6] : ex === 'kararli' ? [0.9, 0.6, 0.9] : ex === 'gozkirp' ? [0.8, -2.4, 0] : [0, 0, 0]
  const base = ey - 9.6 - F.browY
  const th = F.browW
  const arch = F.browArch
  const bw = F.eyeW / 4
  const light = clear(s.hairL, look === 'memo' ? 0.45 : 0.4)
  brow(c, xl + 6.6 * bw, base + bl + inner - F.browIn, xl + 0.2, base - arch + bl + inner * 0.2, xl - 7.2 * bw, base + 0.8 + bl, th, s.brow, F.bushy, light)
  brow(c, xr - 4.4 * bw, base - 0.2 + br - F.browIn, xr + 0.6, base - arch - 0.2 + br, xr + 6.2 * bw, base + 0.3 + br, th * 0.95, s.brow, F.bushy, light)
  // yanağın üstünde parlama: ten canlı dursun
  soft(c, 37, 62.4, 2.2, 1.2, 'rgba(255,255,255,0.3)', -0.5)
  soft(c, 67.8, 62, 1.5, 0.9, 'rgba(255,255,255,0.22)', 0.4)
  nose(c, s, F)
  marks(c, s, F)
}

/** ifade ağzının (ve kılığın kendi gülüşünün) çizildiği ortak birim: çizim ağız ortası (56,4; 74,6) çevresinde yazılır */
const MOUTH_X = 56.4
const MOUTH_Y = 74.6

function mouth(c: Ctx, s: Skin, F: FaceSpec, ex: Expr = 'ozgun') {
  // ağız kılığın yüzüne oturur: yükseklik ve genişlik yüz yapısından
  c.save()
  c.translate(MOUTH_X, F.mouthY + (s.mustache && !s.beard ? 0.8 : 0))
  c.scale(F.mouthW, 1)
  c.translate(-MOUTH_X, -MOUTH_Y)
  mouthShape(c, s, F, ex)
  c.restore()
  // dudak altı gölgesi ve çene ışığı
  if (!s.beard && !s.trim) {
    soft(c, MOUTH_X + 0.4, F.mouthY + 4.6, 3.4 * F.mouthW, 1, fade(s.skinS, 0.35))
    soft(c, AX - 1, F.chinY - 3.6, 3, 1.1, 'rgba(255,255,255,0.14)')
  }
}

function lipOf(s: Skin, F: FaceSpec) {
  return F.lipC ?? (s.beard ? '#f0c4a8' : '#8e3a3c')
}

function mouthShape(c: Ctx, s: Skin, F: FaceSpec, ex: Expr) {
  const lip = s.beard ? '#f0c4a8' : F.lipC ? mix(F.lipC, '#3a1c24', 0.35) : '#8e3a3c'
  if (ex === 'saskin') {
    ell(c, 56.4, 75.6, 3.1, 3.9, '#7a2230')
    ell(c, 56.4, 77.8, 2.2, 1.5, '#e8707a')
    c.beginPath()
    c.ellipse(56.4, 75.6, 3.1, 3.9, 0, 0, Math.PI * 2)
    c.strokeStyle = LINE
    c.lineWidth = 1.2 * boost
    c.stroke()
    return
  }
  if (ex === 'uykulu') return curve(c, 51.4, 74.4, 56.4, 76.2, 61.4, 73.8, 1.5, lip)
  if (ex === 'kahkaha') {
    // kahkaha: geniş açık ağız, üstte dişler, içinde dil
    const open = () => {
      c.beginPath()
      c.moveTo(48.4, 70.6)
      c.quadraticCurveTo(56.4, 73, 64.6, 70)
      c.bezierCurveTo(64, 78, 59.6, 82, 56.4, 82)
      c.bezierCurveTo(52.6, 82, 48.6, 78.4, 48.4, 70.6)
      c.closePath()
    }
    open()
    c.fillStyle = '#7a2230'
    c.fill()
    c.save()
    c.clip()
    c.fillStyle = '#fffdf8'
    c.fillRect(46, 68, 21, 4.6)
    ell(c, 56.6, 81, 4.6, 2.8, '#e8707a')
    c.restore()
    open()
    c.strokeStyle = LINE
    c.lineWidth = 1.2 * boost
    c.lineJoin = 'round'
    c.stroke()
    curve(c, 47.4, 69.6, 47.6, 70.6, 48.6, 71, 1.1, LINE)
    curve(c, 65.6, 69, 65.4, 70, 64.4, 70.4, 1.1, LINE)
    return
  }
  if (ex === 'utangac') {
    // utangaç: küçük, hafif dalgalı kapalı gülüş
    c.beginPath()
    c.moveTo(52.6, 74.6)
    c.quadraticCurveTo(54.6, 76.4, 56.4, 75.2)
    c.quadraticCurveTo(58.2, 76.4, 60.2, 74.4)
    c.strokeStyle = lip
    c.lineWidth = 1.4 * boost
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.stroke()
    return
  }
  if (ex === 'kararli') {
    // kararlı: kapalı, kendinden emin kısa gülüş; bir köşe biraz kalkık
    curve(c, 50.6, 74, 56.6, 77.4, 62.8, 72.2, 1.6, lip)
    curve(c, 62.8, 72.2, 64.2, 72.8, 64, 74.4, 0.85, s.skinS)
    return
  }
  if (ex === 'kurnaz') {
    curve(c, 49.6, 75, 57, 78.4, 64.6, 70.6, 1.7, lip)
    curve(c, 64.6, 70.6, 66.4, 71.6, 65.8, 73.8, 0.9, s.skinS)
    return
  }
  if (ex === 'sevecen' || ex === 'gozkirp') {
    // sevecen: geniş, yumuşak, kapalı gülüş
    c.beginPath()
    c.moveTo(50, 72.2)
    c.quadraticCurveTo(56.6, 80.4, 63.6, 71.4)
    c.quadraticCurveTo(57, 76.4, 50, 72.2)
    c.fillStyle = F.lipC ?? 'rgba(196,104,88,0.6)'
    c.fill()
    curve(c, 48.8, 71.4, 56.6, 79, 64.8, 70.4, 1.4, lip)
    return
  }
  const smile = ex === 'neseli' ? 'open' : F.smile
  if (smile === 'open') {
    // içten gülüş: aralık dudakların arasında dişler; üst dudak ince, alt dudak dolgun ve ışıklı
    const lc = F.lipC ?? mix(s.skinS, '#c04050', 0.45)
    c.save()
    c.translate(0, 1.4)
    const open = () => {
      c.beginPath()
      c.moveTo(48.8, 71.3)
      c.quadraticCurveTo(56, 73.2, 63.2, 70.8)
      c.bezierCurveTo(62.4, 75.8, 59.2, 78.4, 56.2, 78.4)
      c.bezierCurveTo(52.8, 78.4, 49.6, 75.8, 48.8, 71.3)
      c.closePath()
    }
    // alt dudak: ağzın altını saran dolgun yay
    c.beginPath()
    c.moveTo(50.4, 74.6)
    c.quadraticCurveTo(56.4, 80.6 + F.lip * 1.6, 61.8, 74.2)
    c.quadraticCurveTo(56.4, 79.6, 50.4, 74.6)
    c.closePath()
    c.fillStyle = mix(lc, '#ffffff', 0.12)
    c.fill()
    c.save()
    open()
    c.fillStyle = '#8a2a36'
    c.fill()
    c.clip()
    c.fillStyle = '#fffdf8'
    c.fillRect(46, 69.4, 20, 5)
    ell(c, 56.6, 78.6, 3.8, 2, '#ea7a82')
    c.restore()
    // üst dudak: ortada kalp kıvrımı
    c.beginPath()
    c.moveTo(48.6, 71.5)
    c.quadraticCurveTo(52.4, 69.5, 55.4, 70.5)
    c.quadraticCurveTo(56.4, 71, 57.2, 70.4)
    c.quadraticCurveTo(60.2, 69.2, 63.4, 70.9)
    c.quadraticCurveTo(56, 73.6, 48.6, 71.5)
    c.closePath()
    c.fillStyle = mix(lc, '#3a1c24', 0.12)
    c.fill()
    open()
    c.strokeStyle = mix(lc, '#3a1c24', 0.6)
    c.lineWidth = 0.9
    c.lineJoin = 'round'
    c.stroke()
    curve(c, 47.6, 70.4, 47.8, 71.3, 48.9, 71.6, 1, mix(lc, '#3a1c24', 0.6))
    curve(c, 64.4, 69.8, 64.2, 70.7, 63.1, 71.1, 1, mix(lc, '#3a1c24', 0.6))
    ell(c, 57.6, 79.6, 1.6, 0.45, 'rgba(255,255,255,0.45)', -0.15)
    c.restore()
    return
  }
  if (smile === 'smirk') {
    // kendinden emin, hafif tek yana gülümseme: uzak köşe yukarıda
    c.beginPath()
    c.moveTo(51, 74.6)
    c.quadraticCurveTo(56.6, 76.4 + F.lip * 1.4, 61.8, 73.6)
    c.quadraticCurveTo(57, 78.4 + F.lip * 2, 51, 74.6)
    c.fillStyle = 'rgba(196,104,88,0.6)'
    c.fill()
    curve(c, 49.6, 73.7, 56.4, 77, 63.4, 72.2, 1.15, '#6a2c2a')
    curve(c, 48.8, 73, 48.9, 73.7, 49.8, 73.9, 0.9, '#6a2c2a')
    curve(c, 64.4, 70.9, 64.6, 71.9, 63.4, 72.3, 0.9, '#6a2c2a')
    ell(c, 56.4, 76.8 + F.lip, 1.8, 0.55, 'rgba(255,255,255,0.35)', -0.1)
    return
  }
  const col = lipOf(s, F)
  if (smile === 'warm') {
    // sıcak geniş gülüş: köşeler kalkık, dudaklar dolu; üst dudakta yay, altta parlak dolgun dudak
    if (!s.beard) {
      c.beginPath()
      c.moveTo(49.4, 72.4)
      c.quadraticCurveTo(56.4, 75.6, 63.4, 71.8)
      c.quadraticCurveTo(57, 78.2 + F.lip * 1.6, 49.4, 72.4)
      c.fillStyle = F.lipC ? mix(F.lipC, '#ffffff', 0.1) : mix(s.blush, s.skinS, 0.4)
      c.fill()
      c.beginPath()
      c.moveTo(50, 72.6)
      c.quadraticCurveTo(53, 71, 56, 72)
      c.quadraticCurveTo(59.4, 70.8, 62.8, 72.2)
      c.quadraticCurveTo(56.4, 74.2, 50, 72.6)
      c.fillStyle = F.lipC ? mix(F.lipC, '#3a1c24', 0.2) : clear(s.skinS, 0.8)
      c.fill()
      ell(c, 57.6, 75.6 + F.lip * 0.8, 1.9, 0.55, 'rgba(255,255,255,0.45)', -0.1)
    }
    curve(c, 48.4, 71.4, 56.4, 75.6, 64.6, 70.8, 1.5, F.lipC ? mix(F.lipC, '#3a1c24', 0.45) : col)
    curve(c, 47.6, 70.6, 47.8, 71.6, 49, 72.2, 1.1, F.lipC ? mix(F.lipC, '#3a1c24', 0.45) : col)
    curve(c, 65.4, 70, 65.3, 71, 64.2, 71.4, 1.1, F.lipC ? mix(F.lipC, '#3a1c24', 0.45) : col)
    return
  }
  // kapalı gülümseme; sakallıda açık renk
  if (!s.beard) {
    // alt dudak: gülüşün altında yumuşak bir dolgu; kadında renkli dudak, üstte ince üst dudak
    c.beginPath()
    c.moveTo(51, 74.4)
    c.quadraticCurveTo(56, 76.6, 61, 74)
    c.quadraticCurveTo(56.4, 78.4 + F.lip * 1.8, 51, 74.4)
    c.fillStyle = F.lipC ? mix(F.lipC, '#ffffff', 0.12) : mix(s.blush, s.skinS, 0.3)
    c.fill()
    if (F.lipC) {
      c.beginPath()
      c.moveTo(50.6, 73.4)
      c.quadraticCurveTo(53.6, 71.6, 56, 72.6)
      c.quadraticCurveTo(58.6, 71.4, 61.6, 73)
      c.quadraticCurveTo(56.2, 75.4, 50.6, 73.4)
      c.fillStyle = mix(F.lipC, '#3a1c24', 0.2)
      c.fill()
    }
    ell(c, 56.8, 76.6 + F.lip * 0.6, 1.7, 0.5, 'rgba(255,255,255,0.4)', -0.08)
  }
  curve(c, 49.4, 72.8, 56, 77, 62.8, 72.2, 1.6, F.lipC ? mix(F.lipC, '#3a1c24', 0.45) : col)
  if (!s.beard) {
    curve(c, 48.2, 71.8, 48.4, 72.8, 49.6, 73.1, 1.1, col)
    curve(c, 64, 71.2, 63.8, 72.2, 62.6, 72.5, 1.1, col)
  }
}

function beard(c: Ctx, s: Skin, long: boolean) {
  const d = long ? 14 : 0
  blob(
    c,
    () => {
      // dış hat: favoriden çeneye, çeneden öteki yanağa
      c.moveTo(27.4, 53)
      c.bezierCurveTo(27.5, 72 + d * 0.3, 37, 89.5 + d, 57, 90 + d * 1.15)
      c.bezierCurveTo(70.5, 88.5 + d * 0.9, 77.5, 74 + d * 0.3, 76.6, 55)
      // iç hat: yanak, bıyık, ağız çevresi
      c.quadraticCurveTo(73.8, 64, 69.6, 73)
      c.quadraticCurveTo(67.2, 70, 64, 69.6)
      c.quadraticCurveTo(57, 67.4, 49.4, 70.2)
      c.quadraticCurveTo(45, 70.6, 41.2, 75.4)
      c.quadraticCurveTo(34.6, 67.6, 32.6, 54)
    },
    s.beard!,
    { color: s.beardS!, dx: -3, dy: -2.6 },
  )
  // bıyık ayrımı ve sakal telleri
  curve(c, 49.4, 70.6, 57, 74.4, 64, 70, 1, s.beardS!)
  curve(c, 38, 78 + d * 0.3, 40.5, 82.5 + d * 0.5, 44.5, 85.5 + d * 0.8, 1, s.beardS!)
  curve(c, 50, 82 + d * 0.4, 51, 85 + d * 0.8, 53, 87.4 + d, 1, s.beardS!)
  curve(c, 62, 82 + d * 0.4, 62.6, 85 + d * 0.7, 62, 87.4 + d * 0.95, 1, s.beardS!)
  if (long) curve(c, 44, 87, 47, 96, 54, 100, 1, s.beardS!)
}

function mustache(c: Ctx, s: Skin, F: FaceSpec) {
  c.save()
  // burun ile ağzın arasına oturur
  c.translate(0, (F.noseY - 65.8 + F.mouthY - 75) / 2)
  blob(
    c,
    () => {
      c.moveTo(56.6, 68.6)
      c.quadraticCurveTo(49, 66.8, 43.8, 73.8)
      c.quadraticCurveTo(43, 75.6, 45, 75.4)
      c.quadraticCurveTo(51, 74.8, 56.6, 72.4)
      c.quadraticCurveTo(62.2, 74.8, 67.4, 75)
      c.quadraticCurveTo(69.2, 75, 68.4, 73.4)
      c.quadraticCurveTo(64, 66.8, 56.6, 68.6)
    },
    s.mustache!,
    { color: s.hairS, dx: -1.6, dy: -1.6 },
  )
  curve(c, 56.6, 69, 56.4, 70.6, 56.6, 72.2, 0.9, s.hairS)
  // bakımlı bıyık: iki kanadın sırtında yumuşak parlaklık
  curve(c, 46.6, 72, 50, 69.4, 54.4, 69.6, 1, clear(s.hairL, 0.55))
  curve(c, 59, 69.8, 62.6, 69.6, 65.6, 71.8, 0.8, clear(s.hairL, 0.45))
  c.restore()
}

/**
 * Memo'nun sakalı: kısa ve bakımlı, berberden çıkmış gibi. Tek parça düz ton; yanakta favoriden ağız köşesine inen
 * temiz bir üst sınır, ince bıyık sakala bağlı, dudaklar ve alt dudağın altı açık. Hacim tek kademe gölge ve
 * çene hattında ince bir ışıkla verilir; iç dokuda tel yoktur. Ağız bunun üstüne çizilir.
 */
function trimmedBeard(c: Ctx, s: Skin, F: FaceSpec) {
  const shape = () => {
    // dış sınır: yanak çizgisi, bıyığın üstü, uzak yanak; alt taraf baş hattına kırpılır
    c.moveTo(26, 57)
    c.lineTo(33.6, 57)
    c.quadraticCurveTo(34.8, 70.4, 46.4, 73)
    c.quadraticCurveTo(51.4, 68.8, 56.8, 69.9)
    c.quadraticCurveTo(61.8, 68.8, 66, 71.2)
    c.quadraticCurveTo(71.6, 70, 73.6, 62)
    c.lineTo(80, 62)
    c.lineTo(80, 92)
    c.lineTo(26, 92)
    c.closePath()
    // dudak boşluğu: bıyığın altı, ağız, alt dudağın altındaki açıklık
    c.moveTo(48.4, 73.6)
    c.quadraticCurveTo(56.6, 70.8, 64.8, 72.3)
    c.quadraticCurveTo(65.4, 74.6, 62, 76.4)
    c.quadraticCurveTo(57, 78.6, 52, 76.8)
    c.quadraticCurveTo(48, 75.2, 48.4, 73.6)
    c.closePath()
  }
  c.save()
  c.beginPath()
  headPath(c, F)
  c.clip()
  // yanakta tene yumuşakça karışan (fade), çenede dolgun ton: berberden çıkmış kısa sakal
  const fill = c.createLinearGradient(0, 56, 0, 84)
  fill.addColorStop(0, clear(s.trim!, 0.35))
  fill.addColorStop(0.35, clear(s.trim!, 0.82))
  fill.addColorStop(1, s.trim!)
  c.beginPath()
  shape()
  c.fillStyle = fill
  c.fill('evenodd')
  // tek kademe gölge: sağ alt yanda, yumuşak
  c.save()
  c.beginPath()
  shape()
  c.clip('evenodd')
  const sh = c.createLinearGradient(58, 70, 76, 84)
  sh.addColorStop(0, clear(s.trimS!, 0))
  sh.addColorStop(1, clear(s.trimS!, 0.8))
  c.fillStyle = sh
  c.fillRect(40, 60, 42, 32)
  // ince kıl dokusu: düzenli, aşağı yatan kısa teller
  c.beginPath()
  for (let i = 0; i < 40; i++) {
    const x = 34 + ((i * 7.3) % 40)
    const y = 66 + ((i * 5.1) % 17)
    c.moveTo(x, y)
    c.lineTo(x + 0.4, y + 1.3)
  }
  c.strokeStyle = clear(s.hairL, 0.5)
  c.lineWidth = 0.45 * boost
  c.lineCap = 'round'
  c.stroke()
  c.restore()
  // ağız çevresi: ince hat; çene hattında ince ışık
  c.beginPath()
  c.moveTo(48.4, 73.6)
  c.quadraticCurveTo(48, 75.2, 52, 76.8)
  c.quadraticCurveTo(57, 78.6, 62, 76.4)
  c.quadraticCurveTo(65.4, 74.6, 64.8, 72.3)
  c.strokeStyle = clear(s.trimS!, 0.6)
  c.lineWidth = 0.6 * boost
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.stroke()
  curve(c, 36.6, 71.6, 40.6, 79, 48.6, 82.6, 1, 'rgba(255,214,170,0.26)')
  c.restore()
  // sakalın örttüğü çene hattı yeniden çekilir
  c.beginPath()
  headPath(c, F)
  c.closePath()
  c.strokeStyle = EDGE
  c.lineWidth = FACE_INKW * boost
  c.stroke()
}

// ── saç ──────────────────────────────────────────────────────────────────

/**
 * Uktun'un arka saçı: omuzlardan ÖNCE çizilir, yani omuzların arkasına düşer. Ensedeki kütle gölgededir (koyu ton);
 * iki yanda ince, dalgalı birer tutam iner, uçları dışa kıvrılır. Yüzü ve boynu önden saran parça yoktur.
 */
function longHairBack(c: Ctx, s: Skin, sw: number) {
  // ense: başın ve boynun arkasında kalan gölgeli kütle
  blob(
    c,
    () => {
      c.moveTo(31, 40)
      c.bezierCurveTo(27, 56, 30, 74, 29 + sw * 0.3, 90)
      c.lineTo(28, 108)
      c.lineTo(77, 108)
      c.lineTo(76.5 + sw * 0.3, 90)
      c.bezierCurveTo(77, 74, 79, 56, 75, 40)
    },
    s.hairS,
  )
  // yakın yan: kulağın arkasından inen tutam, üç uç
  blob(
    c,
    () => {
      c.moveTo(30, 28)
      c.bezierCurveTo(18, 36, 17, 52, 21, 63)
      c.bezierCurveTo(23.5, 72, 19, 80, 12.5 + sw, 87.5)
      c.quadraticCurveTo(17 + sw, 89, 20.5 + sw * 0.6, 85.5)
      c.quadraticCurveTo(21 + sw, 96, 16.5 + sw, 106)
      c.quadraticCurveTo(24 + sw, 103, 27 + sw * 0.6, 95)
      c.quadraticCurveTo(29 + sw, 101, 33 + sw, 105)
      c.quadraticCurveTo(35.5 + sw * 0.4, 96, 33, 85)
      c.bezierCurveTo(31.5, 76, 29.5, 68, 30.5, 60)
      c.lineTo(33, 34)
    },
    s.hair,
    { color: s.hairS, dx: -3.2, dy: -1.6 },
  )
  // uzak yan: daha ince, iki uç
  blob(
    c,
    () => {
      c.moveTo(74, 30)
      c.bezierCurveTo(82.5, 40, 83, 56, 80.5, 66)
      c.bezierCurveTo(79, 75, 84, 83, 88.5 + sw, 89)
      c.quadraticCurveTo(84.5 + sw, 90.5, 82 + sw * 0.6, 87.5)
      c.quadraticCurveTo(82.5 + sw, 97, 79 + sw, 105)
      c.quadraticCurveTo(75.5 + sw * 0.4, 97, 75, 86)
      c.bezierCurveTo(75.5, 76, 77, 66, 76, 56)
      c.lineTo(72, 34)
    },
    s.hair,
    { color: s.hairS, dx: -3, dy: -1.6 },
  )
  // tutam ayrımları (mürekkep) ve ışık
  curve(c, 25.5, 66, 26, 77, 20.5 + sw * 0.6, 85.5, 1, s.hairS)
  curve(c, 29, 80, 30, 88, 27 + sw * 0.6, 95, 1, s.hairS)
  curve(c, 79, 72, 80, 81, 82 + sw * 0.6, 87.5, 1, s.hairS)
  curve(c, 19.6, 46, 18.6, 55, 21.6, 63, 1.7, s.hairL)
  curve(c, 21, 76, 18.5, 81, 15.5 + sw * 0.8, 85, 1.4, s.hairL)
  curve(c, 24.4, 88, 24.6, 93, 22.6 + sw, 98, 1.2, s.hairL)
  // uzak yanda saçın dış hattını izleyen kenar ışığı ve tel
  hairRim(c, s, 80.6, 42, 82.4, 55, 79.6, 66)
  hairRim(c, s, 79.6, 68, 80.6, 79.6, 86.6 + sw, 87.4)
  curve(c, 78, 60, 77.6, 70, 78.4, 80, 0.8, s.hairS)
  // ensede ayrı düşen ince teller
  curve(c, 35.5, 78, 36.4, 86, 35 + sw * 0.5, 93, 0.9, s.hair)
  curve(c, 71.6, 80, 71, 87, 72.4 + sw * 0.5, 93, 0.9, s.hair)
}

/** dalgalı uzun saç: uzun saçla aynı kütle, dış hatları ve uçları dalga dalga; tutam araları S kıvrımlı */
function wavyHairBack(c: Ctx, s: Skin, sw: number) {
  blob(
    c,
    () => {
      c.moveTo(31, 40)
      c.bezierCurveTo(26, 56, 29, 74, 28 + sw * 0.3, 92)
      c.lineTo(27, 110)
      c.lineTo(78, 110)
      c.lineTo(77.5 + sw * 0.3, 92)
      c.bezierCurveTo(78, 74, 80, 56, 75, 40)
    },
    s.hairS,
  )
  // yakın yan: kulağın arkasından dalga dalga inen kütle, üç kıvrık uç
  blob(
    c,
    () => {
      c.moveTo(30, 28)
      c.bezierCurveTo(17, 34, 14, 46, 19, 54)
      c.quadraticCurveTo(24, 61, 17, 69)
      c.quadraticCurveTo(11 + sw * 0.5, 77, 17 + sw * 0.6, 85)
      c.quadraticCurveTo(22 + sw, 92, 14 + sw, 100)
      c.quadraticCurveTo(10 + sw, 106, 16 + sw, 109)
      c.quadraticCurveTo(20 + sw, 104, 24 + sw * 0.8, 101)
      c.quadraticCurveTo(24 + sw, 107, 30 + sw, 109)
      c.quadraticCurveTo(32 + sw * 0.6, 104, 36 + sw * 0.5, 104)
      c.quadraticCurveTo(36, 96, 33, 88)
      c.quadraticCurveTo(29.5, 80, 32, 72)
      c.quadraticCurveTo(34, 64, 31, 56)
      c.lineTo(33, 34)
    },
    s.hair,
    { color: s.hairS, dx: -3.2, dy: -1.6 },
  )
  // uzak yan: daha ince, iki kıvrık uç
  blob(
    c,
    () => {
      c.moveTo(74, 30)
      c.bezierCurveTo(84, 38, 86, 50, 81, 58)
      c.quadraticCurveTo(77, 65, 83, 72)
      c.quadraticCurveTo(89 + sw * 0.5, 80, 83 + sw * 0.6, 88)
      c.quadraticCurveTo(78 + sw, 95, 86 + sw, 102)
      c.quadraticCurveTo(88 + sw, 107, 82 + sw, 108)
      c.quadraticCurveTo(76 + sw * 0.6, 104, 74 + sw * 0.4, 98)
      c.quadraticCurveTo(76, 90, 75, 84)
      c.quadraticCurveTo(73, 76, 76, 68)
      c.quadraticCurveTo(78, 62, 75, 56)
      c.lineTo(72, 34)
    },
    s.hair,
    { color: s.hairS, dx: -3, dy: -1.6 },
  )
  // dalgayı izleyen S kıvrımları ve dalga sırtlarında ışık
  curve(c, 24, 58, 18, 66, 21 + sw * 0.4, 76, 1, s.hairS)
  curve(c, 21 + sw * 0.4, 76, 26 + sw * 0.6, 86, 21 + sw, 98, 1, s.hairS)
  curve(c, 29, 74, 26 + sw * 0.3, 84, 29 + sw * 0.6, 94, 0.9, s.hairS)
  curve(c, 80, 62, 84, 70, 81 + sw * 0.4, 80, 0.9, s.hairS)
  curve(c, 81 + sw * 0.4, 80, 78 + sw * 0.6, 88, 81 + sw, 98, 0.9, s.hairS)
  curve(c, 17.6, 42, 16.6, 49, 19.4, 54, 1.8, s.hairL)
  curve(c, 15 + sw * 0.5, 73, 13.6 + sw * 0.5, 78, 16 + sw * 0.6, 83, 1.5, s.hairL)
  curve(c, 18 + sw, 96, 14 + sw, 100, 13 + sw, 104, 1.2, s.hairL)
  hairRim(c, s, 81, 40, 85, 50, 81.4, 58)
  hairRim(c, s, 82, 70, 88, 78, 84 + sw * 0.6, 87)
  curve(c, 36, 80, 37, 88, 35.6 + sw * 0.5, 96, 0.9, s.hair)
  curve(c, 71, 82, 70.4, 89, 71.8 + sw * 0.5, 96, 0.9, s.hair)
}

/**
 * Saçın ışığı: başın yuvarlağını izleyen halka boyunca tek tek tellerde parlayan, iki ucu incelen kısa tutamlar.
 * (21 Aralık 2026: sürekli beyaz bant saçı plastik miğfer gibi gösteriyordu.) Şekle kırpılır; ışık sol üstten, sağa söner.
 */
function hairGloss(c: Ctx, s: Skin, path: () => void, cy = 44, r = 24) {
  c.save()
  c.beginPath()
  path()
  c.closePath()
  c.clip()
  const a0 = -Math.PI * 0.93
  const a1 = -Math.PI * 0.2
  // altta çok hafif geniş ton: tutamların oturduğu yuvarlaklık
  c.lineCap = 'butt'
  c.beginPath()
  c.arc(51, cy, r, a0, a1)
  c.strokeStyle = clear(s.hairL, 0.16)
  c.lineWidth = 8
  c.stroke()
  // tutamlar: merkezden dışa akan mercek biçimli teller, boyları ve aralıkları konumdan değişir
  const n = 15
  for (const [k, col] of [[0, clear(s.hairL, 0.62)], [1, clear(mix(s.hairL, '#fff2dc', 0.4), 0.6)]] as const) {
    c.beginPath()
    for (let i = 0; i < n; i++) {
      if (k && (i < 2 || i > 8 || i % 3 === 1)) continue
      const u = (i + 0.5) / n
      const w = Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.06))
      const j = Math.sin(i * 12.9) * 0.5 + 0.5
      const a = a0 + (a1 - a0) * u + (j - 0.5) * 0.05
      const len = (k ? 3 : 5) * (0.6 + 0.4 * j) * w
      const mid = r + (Math.sin(i * 7.3) * 0.9)
      const hw = (k ? 0.03 : 0.07) * (0.55 + 0.6 * j)
      // tel, tepeden aşağı inerken hafif yana yatar
      const lean = 0.05
      const at = (rr: number, d: number): [number, number] => [51 + Math.cos(a + d) * rr, cy + Math.sin(a + d) * rr]
      const p0 = at(mid + len, lean)
      const p1 = at(mid - len, -lean)
      const q0 = at(mid, hw)
      const q1 = at(mid, -hw)
      c.moveTo(p0[0], p0[1])
      c.quadraticCurveTo(q0[0], q0[1], p1[0], p1[1])
      c.quadraticCurveTo(q1[0], q1[1], p0[0], p0[1])
    }
    c.fillStyle = col
    c.fill()
  }
  c.restore()
}

/** saçın tepe noktası (ayrım ya da girdap): teller buradan dışa akar; kıvırcıkta tel yok (bukleler kendi çizgisini taşır) */
const CROWN: Partial<Record<Front, readonly [number, number]>> = { fringe: [61, 16], side: [42.4, 15.6], quiff: [53, 14], short: [50, 15], messy: [52, 13], wave: [52, 13] }

/**
 * Saçın hacmi ve telleri (19 Aralık 2026, portre turu): kütle kenara ve alın çizgisine doğru koyulaşır (kökte gölge), tepe
 * noktasından dışa akan ince teller tutam tutam ayrılır, ışık yanındaki tellerde parlak uçlar. Saçın şekline kırpılır.
 */
function hairDepth(c: Ctx, s: Skin, front: Front | 'parted') {
  if (front === 'parted' || front === 'buzz') return
  c.save()
  c.beginPath()
  frontPath(c, front)
  c.closePath()
  c.clip()
  // hacim: ortası (tepe) açık, kenarlar ve alın çizgisi koyu
  const g = c.createRadialGradient(47, 22, 6, 52, 30, 34)
  g.addColorStop(0, clear(s.hairS, 0))
  g.addColorStop(0.6, clear(s.hairS, 0.2))
  g.addColorStop(1, clear(s.hairS, 0.6))
  c.fillStyle = g
  c.fillRect(14, 4, 76, 60)
  // alın çizgisinin hemen üstü: kökte koyu şerit
  const r = c.createLinearGradient(0, 30, 0, 44)
  r.addColorStop(0, clear(s.hairS, 0))
  r.addColorStop(1, clear(s.hairS, 0.45))
  c.fillStyle = r
  c.fillRect(30, 30, 50, 14)
  const crown = CROWN[front as Front]
  if (crown) {
    const [cx, cy] = crown
    // teller: tepe noktasından dışa, başın yuvarlağını izleyerek; iki aile (koyu aralık, açık tel)
    c.lineCap = 'round'
    c.beginPath()
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * (0.05 + (i / 14) * 0.9)
      const ex = 52 + Math.cos(Math.PI - a) * 31
      const ey = 46 - Math.sin(a) * 6
      const mx = (cx + ex) / 2 + Math.cos(Math.PI - a) * 6
      const my = Math.min(cy, ey) - 4 + Math.abs(Math.cos(a)) * 10
      c.moveTo(cx + Math.cos(Math.PI - a) * 2.4, cy + 1)
      c.quadraticCurveTo(mx, my, ex, ey)
    }
    c.strokeStyle = clear(s.hairS, 0.55)
    c.lineWidth = 0.45 * boost
    c.stroke()
    c.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.12 + i * 0.07)
      const ex = 52 + Math.cos(Math.PI - a) * 27
      const ey = 40 - Math.sin(a) * 8
      c.moveTo(cx - 3 - i * 1.6, cy + 2)
      c.quadraticCurveTo((cx + ex) / 2 - 4, Math.min(cy, ey) - 1, ex, ey)
    }
    c.strokeStyle = clear(s.hairL, 0.5)
    c.lineWidth = 0.55 * boost
    c.stroke()
  }
  c.restore()
}

/**
 * Uktun'un ön saçı: tepede hacim, yandan ayrım, alnın üstünden yana taranmış perçem. Şakakta biter:
 * yakın yanda kulağın üstünden arkaya atılır (kulak tam görünür), uzak yanda şakağın arkasında kalır.
 */
function fringePath(c: Ctx) {
  c.moveTo(25.6, 52.5)
  c.bezierCurveTo(18.5, 37, 27, 17.5, 47, 16)
  c.quadraticCurveTo(55.5, 12, 63.5, 16.5)
  c.bezierCurveTo(75.5, 19, 82, 30, 79.6, 44)
  c.quadraticCurveTo(79.8, 48.5, 77.6, 52)
  // uzak şakak: saç çizgisi ayrıma doğru yükselir
  c.quadraticCurveTo(77.6, 44.5, 73.4, 39.4)
  c.quadraticCurveTo(69.6, 35, 64.4, 33)
  // perçem: ayrımdan yakın şakağa akan dört tutam; çentikler sığ, uçlar kaşların üstünde biter
  c.quadraticCurveTo(62.2, 38.4, 56.2, 39.4)
  c.quadraticCurveTo(57.7, 38, 57.7, 36.6)
  c.quadraticCurveTo(53.6, 40, 47.6, 40.2)
  c.quadraticCurveTo(49.2, 38.8, 49.1, 37.6)
  c.quadraticCurveTo(45, 40.4, 39.8, 40.6)
  c.quadraticCurveTo(41.2, 39.5, 41.1, 38.3)
  c.quadraticCurveTo(36.4, 39.6, 33.4, 43.6)
  // kulağın üstünden arkaya
  c.quadraticCurveTo(31.4, 47, 31.2, 51.4)
  c.quadraticCurveTo(28.4, 50.6, 25.6, 52.5)
}

/** saçın sağ dış hattını izleyen ince, sürekli sıcak vurgu (kenar ışığı): saçın parlak tonu, üstünde hafif sıcak ışık */
function hairRim(c: Ctx, s: Skin, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number) {
  curve(c, x0, y0, cx, cy, x1, y1, 0.85, s.hairL)
  curve(c, x0, y0, cx, cy, x1, y1, 0.85, 'rgba(255,214,160,0.22)')
}

function longHairFront(c: Ctx, s: Skin) {
  blob(c, () => fringePath(c), s.hair, { color: s.hairS, dx: -3, dy: -2.4 })
  // ayrım çizgisi ve tutam aralarında ince mürekkep telleri
  // ayrım ve tutam araları: saçın kendi koyu tonunda, ince ve düzenli
  curve(c, 64.4, 33, 63.4, 23, 57, 15.4, 0.9, s.hairS)
  curve(c, 57.7, 36.6, 55, 28.6, 47, 22.6, 0.7, clear(s.hairS, 0.7))
  curve(c, 49.1, 37.6, 44.6, 30.6, 36.4, 27.6, 0.7, clear(s.hairS, 0.7))
  curve(c, 41.1, 38.3, 37.4, 34.6, 31.4, 34.4, 0.7, clear(s.hairS, 0.7))
  curve(c, 69, 24, 74, 29, 75.6, 37, 0.8, clear(s.hairS, 0.7))
  // tutamların sırtında yumuşak ışık
  curve(c, 23.6, 40, 26.4, 26.5, 41, 20.4, 1.8, clear(s.hairL, 0.7))
  curve(c, 51.4, 37.4, 54, 35.6, 55.4, 34, 0.9, clear(s.hairL, 0.7))
  curve(c, 43, 38, 45.6, 36.4, 47, 34.6, 0.9, clear(s.hairL, 0.7))
  hairRim(c, s, 65.6, 18.6, 79.6, 21.6, 78.3, 43.6)
}

function shortHairPath(c: Ctx) {
  c.moveTo(25.6, 58.5)
  c.bezierCurveTo(19.5, 38, 28, 15.5, 49, 16)
  // dalgalı tepe: öne doğru kabaran iki tutam
  c.quadraticCurveTo(57, 10.5, 64, 17.6)
  c.quadraticCurveTo(76.5, 19, 78.6, 33)
  c.quadraticCurveTo(81.6, 41, 77.4, 49.5)
  // alın çizgisi
  c.quadraticCurveTo(76.2, 41.5, 71, 37.6)
  c.quadraticCurveTo(64, 40.2, 57.4, 35.6)
  c.quadraticCurveTo(49, 40.6, 40.6, 37)
  c.quadraticCurveTo(34.2, 40.4, 33, 47.6)
  // favori
  c.quadraticCurveTo(33.2, 54.6, 31, 60.6)
  c.quadraticCurveTo(28.6, 60.4, 25.6, 58.5)
}

/** dağınık kısa: her yöne kalkan sivri tutamlar, alna düşen kısa uçlar (kaşın üstünde biter), kısa favori */
function messyHairPath(c: Ctx) {
  c.moveTo(25.6, 58.5)
  c.quadraticCurveTo(22, 50, 22.6, 42)
  c.lineTo(17.6, 36.4)
  c.quadraticCurveTo(22.6, 34.6, 23.8, 30.6)
  c.lineTo(19.8, 22.6)
  c.quadraticCurveTo(27.4, 23.4, 30.4, 19.6)
  c.lineTo(30.4, 10.6)
  c.quadraticCurveTo(36.6, 15.6, 41, 14.6)
  c.lineTo(46.2, 6.4)
  c.quadraticCurveTo(50, 12.6, 54.4, 13)
  c.lineTo(61.6, 6.8)
  c.quadraticCurveTo(63, 13, 67, 15)
  c.lineTo(75.6, 11.6)
  c.quadraticCurveTo(74.6, 18.4, 77.6, 21.8)
  c.lineTo(85, 24.6)
  c.quadraticCurveTo(80.2, 28.4, 80.8, 33)
  c.lineTo(85.4, 40.4)
  c.quadraticCurveTo(79.6, 42, 77.4, 49.5)
  // alın çizgisi: üç kısa uç aşağı iner
  c.quadraticCurveTo(76, 42.4, 72.4, 38.6)
  c.lineTo(70.6, 41.4)
  c.quadraticCurveTo(66.4, 39.2, 62.2, 37)
  c.lineTo(58.8, 41)
  c.quadraticCurveTo(55, 37.4, 50.2, 37.4)
  c.lineTo(45.4, 40.6)
  c.quadraticCurveTo(43, 37.4, 39.4, 38)
  c.quadraticCurveTo(34.2, 40.4, 33, 47.6)
  c.quadraticCurveTo(33.2, 54.6, 31, 60.6)
  c.quadraticCurveTo(28.6, 60.4, 25.6, 58.5)
}

function messyHair(c: Ctx, s: Skin) {
  blob(c, () => messyHairPath(c), s.hair, { color: s.hairS, dx: -3.2, dy: -2.8 })
  // tutam dipleri: uçlardan içeri inen ince mürekkep
  curve(c, 30.4, 10.6, 32, 18, 36, 22.6, 0.85, s.hairS)
  curve(c, 46.2, 6.4, 46.4, 14, 48.6, 20, 0.85, s.hairS)
  curve(c, 61.6, 6.8, 60, 14.6, 60.4, 21, 0.85, s.hairS)
  curve(c, 75.6, 11.6, 72, 18, 70.4, 24, 0.85, s.hairS)
  curve(c, 58.8, 41, 57.6, 36, 54.6, 31.6, 0.85, s.hairS)
  curve(c, 45.4, 40.6, 45.4, 36, 43, 32, 0.85, s.hairS)
  // ışık: sol üstteki tutamların sırtında
  curve(c, 23.6, 40, 24.4, 30, 29, 24.6, 2.2, s.hairL)
  curve(c, 32.6, 19.4, 35.4, 15.6, 40.4, 16.6, 1.6, s.hairL)
  curve(c, 47.6, 13.4, 50.6, 15, 53.6, 15.4, 1.3, s.hairL)
  hairRim(c, s, 78.4, 23.6, 81, 28.6, 80.6, 33.4)
}

/** yan tarama: ayrım sol tarafta, saç sağa doğru taranır ve alnın üstünde yuvarlak bir dalgayla iner */
function sideHairPath(c: Ctx) {
  c.moveTo(25.6, 58.5)
  c.bezierCurveTo(19.4, 40, 24.6, 17.4, 41, 15.4)
  c.quadraticCurveTo(62, 10, 74.4, 19)
  c.quadraticCurveTo(82.4, 27, 79.8, 40)
  c.quadraticCurveTo(80, 46, 77.4, 50)
  // dalga: şakaktan ayrıma doğru yükselen alın çizgisi
  c.quadraticCurveTo(76, 42.4, 70.4, 39)
  c.quadraticCurveTo(62, 37.4, 54, 38.6)
  c.quadraticCurveTo(45.6, 39.6, 41.6, 33.8)
  // ayrımın öbür yanı: kısa, kulağın üstünden favoriye
  c.quadraticCurveTo(38.6, 37, 35.6, 39.2)
  c.quadraticCurveTo(33.4, 42.6, 33, 47.6)
  c.quadraticCurveTo(33.2, 54.6, 31, 60.6)
  c.quadraticCurveTo(28.6, 60.4, 25.6, 58.5)
}

function sideHair(c: Ctx, s: Skin) {
  blob(c, () => sideHairPath(c), s.hair, { color: s.hairS, dx: -3.2, dy: -2.8 })
  // ayrım ve taranan teller
  curve(c, 41.6, 33.8, 40.8, 24, 43.4, 16, 1, s.hairS)
  curve(c, 45, 30.6, 58, 23.6, 74, 28, 0.9, s.hairS)
  curve(c, 47.4, 35.6, 60, 31, 73.4, 36, 0.9, s.hairS)
  curve(c, 34.4, 40, 33.6, 33, 36.6, 26, 0.9, s.hairS)
  // ışık: tepede ve dalganın sırtında
  curve(c, 24.6, 40, 26.6, 25.4, 37, 19.6, 2.4, s.hairL)
  curve(c, 48, 18.4, 58, 15, 67.6, 19.6, 1.8, s.hairL)
  curve(c, 50, 27, 58, 24, 64, 25.6, 1.2, s.hairL)
  hairRim(c, s, 74.4, 19.6, 82, 27, 79.6, 40)
}

/** kısa dalgalı: tepede yuvarlak dalgalar, alnın üstüne kıvrılan kısa bukleler (kaşın üstünde biter), kısa favori */
function waveHairPath(c: Ctx) {
  c.moveTo(25.6, 58.5)
  c.bezierCurveTo(19.5, 40, 22, 24, 30, 20)
  c.quadraticCurveTo(33, 12, 42, 14)
  c.quadraticCurveTo(48, 8, 55, 12.4)
  c.quadraticCurveTo(63, 9.6, 68, 15.4)
  c.quadraticCurveTo(77, 15.6, 79, 24)
  c.quadraticCurveTo(84, 31, 80, 39)
  c.quadraticCurveTo(81, 45, 77.4, 49.5)
  // alın çizgisi: dalga dalga, uçlar içe kıvrılır
  c.quadraticCurveTo(76, 42, 71.6, 38.6)
  c.quadraticCurveTo(68.6, 40.6, 65, 38.2)
  c.quadraticCurveTo(60.4, 35.4, 55, 37.6)
  c.quadraticCurveTo(50, 39.6, 46.4, 36.4)
  c.quadraticCurveTo(41.6, 35, 38.6, 38.4)
  c.quadraticCurveTo(34.2, 40.4, 33, 47.6)
  c.quadraticCurveTo(33.2, 54.6, 31, 60.6)
  c.quadraticCurveTo(28.6, 60.4, 25.6, 58.5)
}

function waveHair(c: Ctx, s: Skin) {
  blob(c, () => waveHairPath(c), s.hair, { color: s.hairS, dx: -3.2, dy: -2.8 })
  // dalga araları: S kıvrımlı koyu teller
  curve(c, 42, 14, 40, 20, 43.4, 25, 0.9, s.hairS)
  curve(c, 43.4, 25, 46.6, 30, 44.4, 35.4, 0.9, s.hairS)
  curve(c, 55, 12.4, 53.4, 18, 56.6, 23, 0.9, s.hairS)
  curve(c, 56.6, 23, 59.4, 28.6, 56.4, 36.6, 0.9, s.hairS)
  curve(c, 68, 15.4, 66.4, 21, 69.4, 26, 0.9, s.hairS)
  curve(c, 69.4, 26, 72, 31, 70.4, 38, 0.9, s.hairS)
  curve(c, 30, 20, 30.6, 27, 34.4, 31, 0.9, s.hairS)
  // dalga sırtlarında ışık
  curve(c, 23.4, 42, 23.6, 30, 29.6, 22.6, 2.2, s.hairL)
  curve(c, 35, 15.6, 38.6, 13.4, 42, 14.6, 1.5, s.hairL)
  curve(c, 48.4, 11, 51.6, 10.6, 54.4, 12.6, 1.4, s.hairL)
  curve(c, 45.6, 22, 48.4, 20, 50.6, 21.4, 1.1, s.hairL)
  hairRim(c, s, 73, 16.6, 81.6, 24, 80.6, 37)
}

/** kısa saç: dalgalı tepe, alın çizgisi, favori; başlık altında yalnız yanlar görünür */
function shortHair(c: Ctx, s: Skin) {
  blob(c, () => shortHairPath(c), s.hair, { color: s.hairS, dx: -3.2, dy: -2.8 })
  curve(c, 57.4, 35.6, 55, 28, 47, 23.6, 1, s.hairS)
  curve(c, 71, 37.6, 71.6, 30, 66, 24, 1, s.hairS)
  curve(c, 25.4, 40, 28, 25.5, 42, 20.6, 2.4, s.hairL)
  curve(c, 52, 17.6, 58, 15.6, 62.6, 19.4, 1.6, s.hairL)
}

function curlyHairPath(c: Ctx) {
  c.moveTo(27, 52)
  c.quadraticCurveTo(21.5, 47, 24, 41)
  c.quadraticCurveTo(19.5, 34, 25.5, 28.5)
  c.quadraticCurveTo(25, 20.5, 33.5, 18.5)
  c.quadraticCurveTo(37.5, 11.5, 46, 13.5)
  c.quadraticCurveTo(52, 8.5, 59.5, 12.5)
  c.quadraticCurveTo(67, 10.5, 71.5, 16.5)
  c.quadraticCurveTo(79, 18, 79.5, 25.5)
  c.quadraticCurveTo(84.5, 31, 80.5, 37.5)
  c.quadraticCurveTo(82.5, 44, 77.6, 49)
  // alın: sağdan sola bukleler
  c.quadraticCurveTo(77.4, 43, 73, 40.5)
  c.quadraticCurveTo(69.5, 43.6, 64.5, 40.2)
  c.quadraticCurveTo(60, 44, 54.4, 40.4)
  c.quadraticCurveTo(49.5, 44, 44, 40.2)
  c.quadraticCurveTo(39, 43, 35.6, 39.8)
  c.quadraticCurveTo(32.6, 43, 32.6, 48)
  c.quadraticCurveTo(31.6, 52, 29.4, 53.4)
  c.quadraticCurveTo(28, 53.2, 27, 52)
}

/** gencin saçı: açık kestane, kıvırcık; tepede ve yanlarda lüle lüle kabarır, alna bukleler düşer, favori yoktur */
function curlyHair(c: Ctx, s: Skin) {
  blob(c, () => curlyHairPath(c), s.hair, { color: s.hairS, dx: -3, dy: -2.6 })
  // bukle kıvrımları: her lülenin içinde kısa bir yay
  for (const [x, y, r, a] of [[31, 26, 4, 0.4], [41, 19.5, 4.4, 0.1], [53, 17, 4.6, -0.1], [65, 18.5, 4.4, -0.3], [74.5, 26, 4, -0.6], [77, 37, 3.4, -0.9], [27.5, 37.5, 3.6, 0.8], [38, 31, 3.8, 0.3], [49, 28.5, 4, 0], [60.5, 29, 4, -0.2], [69.5, 33, 3.6, -0.5], [44, 36.5, 2.8, 0.2], [57, 36.6, 2.8, -0.1]]) {
    c.beginPath()
    c.arc(x, y, r, Math.PI * (0.15 + a * 0.2), Math.PI * (1.05 + a * 0.2))
    c.strokeStyle = s.hairS
    c.lineWidth = 0.85 * boost
    c.lineCap = 'round'
    c.stroke()
  }
  // parlama: sol üstteki lülelerin sırtında
  curve(c, 23.6, 38, 22.4, 33.6, 26.4, 30, 1.8, s.hairL)
  curve(c, 27.6, 26.4, 28.4, 21.6, 34, 20.4, 2, s.hairL)
  curve(c, 37.6, 17.4, 40.6, 14.4, 45.4, 15.4, 1.8, s.hairL)
  curve(c, 49.6, 14.4, 53.4, 11.6, 58, 13.6, 1.6, s.hairL)
  curve(c, 35.4, 31.4, 37.6, 28.4, 40.6, 28, 1.2, s.hairL)
  curve(c, 46.4, 28.6, 48.6, 25.6, 51.6, 25.6, 1.2, s.hairL)
  hairRim(c, s, 79.4, 26.6, 83.4, 31.6, 80.2, 37)
}

function memoTopPath(c: Ctx) {
  c.moveTo(28.6, 44.5)
  c.bezierCurveTo(21.5, 31, 29, 16.5, 45, 15.5)
  c.quadraticCurveTo(49.5, 11, 56, 14)
  c.quadraticCurveTo(61, 9.8, 66.5, 14.6)
  c.quadraticCurveTo(72.5, 13.6, 75.4, 18.6)
  c.bezierCurveTo(81.5, 23, 82.6, 33, 78.6, 41.5)
  // alın çizgisi: tutam tutam
  c.quadraticCurveTo(76.8, 37, 71.6, 35.4)
  c.quadraticCurveTo(66, 39, 59.6, 35.8)
  c.quadraticCurveTo(52, 39.8, 44, 36.6)
  c.quadraticCurveTo(37.6, 37, 34, 42)
  c.quadraticCurveTo(31, 42.6, 28.6, 44.5)
}

/** Memo'nun saçı: yanlar kısa ve koyu, üstü hacimli; öne ve yana kabaran ayrı tutamlar, aralarında mürekkep çizgileri */
function memoHair(c: Ctx, s: Skin) {
  // yanlar: şakaktan favoriye kısa kesim; üstle aynı ton, dış hatsız, alt ucu sakala karışır
  c.beginPath()
  c.moveTo(28.6, 44.5)
  c.lineTo(34.2, 41.5)
  c.lineTo(33.7, 52)
  c.quadraticCurveTo(33.6, 56.4, 32.6, 60)
  c.quadraticCurveTo(30.6, 58.4, 29.9, 53.6)
  c.quadraticCurveTo(26.4, 51.6, 25.4, 46.6)
  c.quadraticCurveTo(24.8, 41, 25.4, 34)
  c.lineTo(34, 34)
  c.closePath()
  c.moveTo(71.6, 34)
  c.lineTo(79, 38)
  c.quadraticCurveTo(79.8, 46.6, 77.3, 53.6)
  c.quadraticCurveTo(76, 47.6, 75, 42)
  c.quadraticCurveTo(74, 38.6, 71.6, 36)
  c.closePath()
  c.fillStyle = s.hair
  c.fill()
  curve(c, 33.9, 43.6, 34, 48, 33.6, 53, 0.8, s.hairS)
  const top = () => memoTopPath(c)
  blob(c, top, s.hair, { color: s.hairS, dx: -3.2, dy: -2.8 })
  hairRim(c, s, 75.8, 19.8, 84.4, 27, 78.3, 40.6)
  // tutam aralarında mürekkep çizgileri
  curve(c, 59.6, 35.8, 58.4, 29, 52, 24.4, 0.8, s.hairS)
  curve(c, 71.6, 35.4, 71.6, 29, 67, 23.6, 0.8, s.hairS)
  curve(c, 44, 36.6, 43, 31, 37.6, 27.6, 0.8, s.hairS)
  // tutamların sırtında yumuşak ışık
  curve(c, 28.4, 34, 30, 25, 41, 20.4, 1.6, clear(s.hairL, 0.7))
  curve(c, 55, 29, 60, 26.4, 65.4, 28.4, 1, clear(s.hairL, 0.7))
}

function partedHairPath(c: Ctx) {
  c.moveTo(30, 52)
  c.quadraticCurveTo(30, 34, 54, 29)
  c.quadraticCurveTo(72, 30, 75.6, 48)
  c.quadraticCurveTo(70, 39.6, 59, 36.4)
  c.quadraticCurveTo(43, 38, 33.4, 50.4)
}

/** yazmanın altından görünen ortadan ayrık saç */
function partedHair(c: Ctx, s: Skin) {
  blob(c, () => partedHairPath(c), s.hair, { color: s.hairS, dx: -2.4, dy: -2 })
  curve(c, 58.4, 36.2, 57, 33, 55.4, 30, 0.9, s.hairS)
  curve(c, 34, 44.6, 40, 37.4, 50, 34, 1.5, s.hairL)
}

// ── başlıklar ─────────────────────────────────────────────────────────────

function yazmaBack(c: Ctx, s: Skin) {
  // başı arkadan saran örtü: yanaklardan çene altına iner
  blob(
    c,
    () => {
      c.moveTo(52, 11.5)
      c.bezierCurveTo(22, 11, 18, 42, 21.5, 65)
      c.quadraticCurveTo(25, 84, 40, 94.5)
      c.lineTo(64, 94.5)
      c.quadraticCurveTo(78.5, 84, 81, 64)
      c.bezierCurveTo(85, 38, 78, 12, 52, 11.5)
    },
    s.hatS!,
  )
}

function yazmaFront(c: Ctx, s: Skin) {
  const col = s.hatC!
  // alnı ve tepeyi saran ön kısım: yanlarda yanağa kadar iner
  blob(
    c,
    () => {
      c.moveTo(22.4, 70)
      c.bezierCurveTo(15.5, 40, 26, 10.5, 52, 10.5)
      c.bezierCurveTo(77, 10.5, 86.5, 38, 80.6, 68.5)
      c.quadraticCurveTo(79.6, 49, 71.5, 39.5)
      c.quadraticCurveTo(57, 27.5, 41.4, 34.5)
      c.quadraticCurveTo(30.6, 41, 29.4, 55)
      c.quadraticCurveTo(27, 64, 22.4, 70)
    },
    col,
    { color: s.hatS!, dx: -4, dy: -3 },
  )
  // kıvrım ve ışık
  curve(c, 26.6, 55, 27.4, 38, 41, 24.5, 1, s.hatS!)
  curve(c, 23.4, 44, 25.6, 25.5, 43, 16.4, 2.2, '#f08a6a')
  // puantiye
  c.fillStyle = '#f6d98a'
  for (const [x, y] of [[34, 27], [46, 18.6], [59.5, 17.6], [71.5, 25], [77.5, 38.5], [25.6, 43.5], [53, 26]]) {
    c.beginPath()
    c.arc(x, y, 1.3, 0, Math.PI * 2)
    c.fill()
  }
  // oya: yüz kenarında minik boncuklar
  c.fillStyle = '#fff3d0'
  for (const [x, y] of [[30.4, 50.5], [33, 43.6], [38.4, 37.8], [45.6, 33.6], [53.6, 32], [61.6, 33.4], [68.4, 37.4], [74, 43.6], [77.6, 51]]) {
    c.beginPath()
    c.arc(x, y, 0.9, 0, Math.PI * 2)
    c.fill()
  }
}

function yazmaKnot(c: Ctx, s: Skin) {
  const col = s.hatC!
  const sh = { color: s.hatS!, dx: -2, dy: -2 }
  // çene altında düğüm: iki kanat ve boğum
  blob(
    c,
    () => {
      c.moveTo(51, 87.5)
      c.quadraticCurveTo(40, 86, 35, 96.5)
      c.quadraticCurveTo(42, 97.5, 44, 102)
      c.quadraticCurveTo(49.5, 96, 51.5, 91.5)
    },
    col,
    sh,
  )
  blob(
    c,
    () => {
      c.moveTo(53, 87.5)
      c.quadraticCurveTo(64, 86.5, 68.5, 97.5)
      c.quadraticCurveTo(62, 97.5, 59.5, 103)
      c.quadraticCurveTo(54.5, 96, 52.5, 91.5)
    },
    col,
    sh,
  )
  blob(
    c,
    () => {
      c.ellipse(52, 88.6, 4.2, 3.6, 0, 0, Math.PI * 2)
    },
    col,
    sh,
  )
}

/** kılığın kendi şapkasının alna inişi (portre birimi): kenar kaşın üstüne gelir, altında kalın saç bandı kalmaz */
const HAT_DROP: Record<string, number> = { kasket: 3.4, toque: 5.4, beret: 5.2, kalpak: 2.4 }

function hat(c: Ctx, s: Skin) {
  if (!s.hat || s.hat === 'yazma') return
  c.save()
  c.translate(0, HAT_DROP[s.hat])
  hatShape(c, s)
  c.restore()
}

function hatShape(c: Ctx, s: Skin) {
  const col = s.hatC!
  const sh = { color: s.hatS!, dx: -4, dy: -3 }
  switch (s.hat) {
    case 'kasket':
      // sekiz köşe kasket: yayvan tepe, yüzün baktığı yana uzanan siper
      blob(
        c,
        () => {
          c.moveTo(22.5, 40.5)
          c.bezierCurveTo(15, 20, 36, 7.5, 57, 9.5)
          c.bezierCurveTo(73, 11, 82.5, 22, 81, 34)
          c.quadraticCurveTo(55, 30.5, 22.5, 40.5)
        },
        col,
        sh,
      )
      blob(
        c,
        () => {
          c.moveTo(38, 36.6)
          c.quadraticCurveTo(62, 30.6, 81, 34)
          c.quadraticCurveTo(90.5, 37.6, 91, 42.4)
          c.quadraticCurveTo(91, 45, 87.4, 44.4)
          c.quadraticCurveTo(62, 37.4, 38, 41.6)
          c.closePath()
        },
        s.hatS!,
      )
      // dilimler, düğme ve ışık
      curve(c, 53, 9.6, 46, 20, 44, 35, 1, s.hatS!)
      curve(c, 57, 9.6, 66, 19, 69, 32, 1, s.hatS!)
      ell(c, 55, 9.6, 2.2, 1.5, INK)
      curve(c, 23.6, 31, 27.4, 18.6, 43, 13, 2.2, s.hairL)
      break
    case 'toque':
      // usta kalfası: kabarık tepe, altında düz bant
      blob(
        c,
        () => {
          c.moveTo(27, 27)
          c.bezierCurveTo(12, 21, 17, -2, 34, 3.5)
          c.bezierCurveTo(40, -7, 62, -7, 67, 3)
          c.bezierCurveTo(85, -2, 91, 20, 77, 26)
          c.quadraticCurveTo(52, 21, 27, 27)
        },
        col,
        sh,
      )
      curve(c, 36, 6, 38, 14, 36.5, 22, 1, s.hatS!)
      curve(c, 65, 5.6, 64, 13, 66, 21, 1, s.hatS!)
      blob(
        c,
        () => {
          c.moveTo(25.4, 26)
          c.quadraticCurveTo(52, 19.4, 78.4, 25)
          c.lineTo(79, 37.4)
          c.quadraticCurveTo(52, 30.4, 25, 38.6)
        },
        col,
        { color: s.hatS!, dx: -3, dy: -2.4 },
      )
      break
    case 'beret':
      // bere: kıvırcık saçın üstüne yayvan oturur, öne ve yana taşar; altında bant, tepede küçük sap
      blob(
        c,
        () => {
          c.moveTo(25, 36)
          c.quadraticCurveTo(52, 26.6, 80.4, 33.4)
          c.bezierCurveTo(93, 28, 86, 8.4, 60, 7.4)
          c.bezierCurveTo(36, 6.4, 13, 14, 16.6, 28.6)
          c.quadraticCurveTo(19, 34, 25, 36)
        },
        col,
        sh,
      )
      curve(c, 25.6, 34, 52, 26, 80, 31.4, 1.6, s.hatS!)
      curve(c, 22, 24, 40, 18.4, 60, 19, 0.9, s.hatS!)
      curve(c, 24, 19, 32, 11.6, 48, 9.6, 2.2, 'rgba(255,240,214,0.42)')
      stroke(c, [58.6, 7.8, 59.4, 5], 2, s.hatS!)
      break
    case 'kalpak':
      // yün kalpak: yüksek silindir, üstü bombeli, yün dokusu
      blob(
        c,
        () => {
          c.moveTo(22, 40.5)
          c.lineTo(24, 14)
          c.quadraticCurveTo(52, -1, 79.5, 12.5)
          c.lineTo(81.6, 38)
          c.quadraticCurveTo(52, 29, 22, 40.5)
        },
        col,
        sh,
      )
      for (const [x, y] of [[30, 20], [39, 13.5], [49, 20], [59, 12.6], [68, 20], [34, 29.5], [45, 28], [56, 26.5], [66, 28.5], [74, 16]]) {
        curve(c, x, y, x + 1.6, y + 2.6, x + 0.6, y + 5, 1.1, s.hatS!)
      }
      curve(c, 26.4, 33, 27.4, 22, 29, 15.6, 2, s.hairL)
      break
  }
}

// ── kılığa özgü eşya ─────────────────────────────────────────────────────

function propBack(c: Ctx, s: Skin, gear = true) {
  if (gear && s.role === 'violin') {
    // keman kutusu: sap ucu omzun arkasından yükselir, pirinç kilitli
    blob(
      c,
      () => {
        c.moveTo(10, 104)
        c.lineTo(15.6, 66)
        c.quadraticCurveTo(19, 61.6, 22.4, 66.4)
        c.lineTo(22.6, 104)
      },
      '#4a3026',
      { color: '#2e1c16', dx: -2, dy: 0 },
    )
    ell(c, 18.8, 80, 1.4, 1.2, '#d8aa52')
  }
  if (gear && s.role === 'kemence') {
    // kemençe: sapı ve burgu kafası omzun arkasından yükselir, üç burgu yana çıkar
    stroke(c, [14.6, 104, 17.4, 64], 3.4, '#6a3018')
    for (const y of [60, 56, 52]) stroke(c, [16.6, y, 12.6, y - 0.8], 1.5, '#2a1810')
    blob(c, () => c.roundRect(14.6, 48, 6.6, 15, 2.6), '#8a4426', { color: '#5a2814', dx: -1.4, dy: -0.8 })
    stroke(c, [17.2, 52, 17.6, 104], 0.5, 'rgba(255,240,210,0.7)', false)
  }
  if (s.prop === 'staff') {
    // çoban değneği: omzun arkasında, başı kıvrık
    stroke(c, [13, 124, 12, 44], 3.4, '#6a4a2e')
    stroke(c, [12, 44, 12.6, 35, 18.6, 32, 23, 36.6], 3.4, '#6a4a2e')
  }
  if (s.prop === 'saz') {
    // bağlama: sapı omzun arkasından yükselir, burguları görünür
    stroke(c, [84, 104, 93.5, 46], 3.6, '#7a4a24')
    stroke(c, [91.4, 52, 96.4, 53], 1.6, '#3a2418')
    stroke(c, [92.4, 46.6, 97.4, 47.6], 1.6, '#3a2418')
  }
}

function propFront(c: Ctx, s: Skin, gear = true) {
  if (gear && s.role === 'violin') {
    // kutunun göğüsten geçen kayışı
    stroke(c, [26, 96, 44, 108, 62, 124, 78, 144], 2.6, '#3a221a')
  }
  if (gear && s.role === 'kemence') stroke(c, [26, 96, 44, 108, 62, 124, 78, 144], 2.6, '#7a1e28')
  if (gear && s.role === 'paint') stroke(c, [72, 94, 58, 108, 44, 124, 30, 142], 2.6, '#b8a882')
  if (s.role === 'courier') {
    // kurye çantasının askısı (sırt yuvası boşken) ve boyundaki fotoğraf makinesinin kayışı (hep)
    if (gear) stroke(c, [72, 94, 58, 108, 44, 124, 30, 142], 3, '#3e4a2c')
    stroke(c, [43.4, 96, 45, 110, 47, 122, 48, 144], 1.1, '#3a2a24')
    stroke(c, [61.4, 96, 60, 110, 58, 122, 57, 144], 1.1, '#3a2a24')
  }
  if (s.prop === 'apron') {
    // önlük: göğüslük ve boyun askısı
    stroke(c, [41, 91, 37, 104], 2, '#f6f2ea')
    stroke(c, [62.6, 91, 66.6, 104], 2, '#f6f2ea')
    blob(
      c,
      () => {
        c.moveTo(34, 103.5)
        c.quadraticCurveTo(52, 100.5, 70, 103.5)
        c.lineTo(72, 124)
        c.lineTo(75, BUST_END)
        c.lineTo(29, BUST_END)
        c.lineTo(32, 124)
      },
      '#f6f2ea',
      { color: '#cfc8ba', dx: -3, dy: 0 },
    )
    if (s.apronTrim) {
      // kırmızı kenar şeridi ve askıların şeridi
      curve(c, 34.4, 104.4, 52, 101.4, 69.6, 104.4, 1.8, s.apronTrim)
      stroke(c, [41.6, 92, 37.6, 103.6], 0.7, s.apronTrim, false)
      stroke(c, [62, 92, 66, 103.6], 0.7, s.apronTrim, false)
    }
  }
  if (s.prop === 'staff') {
    // kepenek: omuzları saran kalın keçe yaka
    curve(c, 30.5, 95, 40, 104.5, 51, 119, 1.2, s.coatS)
  }
}

// ── Mağaza aksesuarları (game/accessories.ts) ─────────────────────

/** papatya: sekiz beyaz yaprak, sarı göbek */
function daisy(c: Ctx, x: number, y: number, r: number, rot: number) {
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = rot + (i * Math.PI * 2) / 8
    const px = x + Math.cos(a) * r * 0.62
    const py = y + Math.sin(a) * r * 0.62
    c.moveTo(px + Math.cos(a) * r * 0.42, py + Math.sin(a) * r * 0.42)
    c.ellipse(px, py, r * 0.42, r * 0.2, a, 0, Math.PI * 2)
  }
  c.strokeStyle = INK
  c.lineWidth = inkw * 0.6
  c.lineJoin = 'round'
  c.stroke()
  c.fillStyle = '#fffaf0'
  c.fill()
  blob(c, () => c.arc(x, y, r * 0.34, 0, Math.PI * 2), '#f2b33a', { color: '#c97f1c', dx: -0.7, dy: -0.7 })
}

/** yuvarlak gözlük: ince altın çerçeve, camda ışık; saplar kulağa ve yüzün uzak kenarına uzanır */
function glasses(c: Ctx) {
  const lenses = () => {
    c.moveTo(52.6, 54.6)
    c.ellipse(45.4, 54.6, 7.2, 7, 0, 0, Math.PI * 2)
    c.moveTo(70, 54.4)
    c.ellipse(63.4, 54.4, 6.6, 6.9, 0, 0, Math.PI * 2)
  }
  c.beginPath()
  lenses()
  c.fillStyle = 'rgba(200,228,255,0.2)'
  c.fill()
  const frame = () => {
    c.beginPath()
    lenses()
    c.moveTo(52.6, 53.4)
    c.quadraticCurveTo(54.7, 50.8, 56.8, 53.2)
    c.moveTo(38.2, 53.2)
    c.lineTo(29.4, 54.2)
    c.moveTo(70, 53.4)
    c.lineTo(75.8, 52.4)
  }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  frame()
  c.strokeStyle = INK
  c.lineWidth = 2.6 * boost
  c.stroke()
  frame()
  c.strokeStyle = '#d6a23a'
  c.lineWidth = 1.2 * boost
  c.stroke()
  curve(c, 40.6, 51.6, 41.6, 49.4, 44.2, 49, 1.3, 'rgba(255,255,255,0.75)')
  curve(c, 59.4, 51.2, 60.2, 49.4, 62.4, 49, 1, 'rgba(255,255,255,0.6)')
}

/** güneş gözlüğü: koyu cam, dış üst köşeleri hafif kanatlı kalın çerçeve; yakın camda tek beyaz parıltı */
function shades(c: Ctx) {
  const lenses = () => {
    // yakın cam: üstü düz, dış üst köşe kanat gibi kalkar
    c.moveTo(36.4, 48)
    c.quadraticCurveTo(45, 49, 53, 49.4)
    c.quadraticCurveTo(53.6, 59, 47, 60.6)
    c.quadraticCurveTo(39.4, 61.4, 37.8, 53)
    c.closePath()
    // uzak cam: köprünün öbür yanında, kanadı yüzün kenarına doğru
    c.moveTo(56.4, 49.2)
    c.quadraticCurveTo(64, 49, 71.6, 47.6)
    c.quadraticCurveTo(70.6, 52.6, 69.6, 55)
    c.quadraticCurveTo(67.6, 61, 61.6, 60.4)
    c.quadraticCurveTo(56, 59, 56.4, 49.2)
    c.closePath()
  }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  // köprü ve saplar
  stroke(c, [53, 50.6, 54.7, 49.6, 56.4, 50.4], 1.4, '#3a2c3a')
  stroke(c, [37, 49.4, 29.4, 51.4], 1.4, '#3a2c3a')
  stroke(c, [71, 49, 75.8, 48.6], 1.4, '#3a2c3a')
  c.beginPath()
  lenses()
  c.strokeStyle = INK
  c.lineWidth = (1.8 + 1.6) * boost
  c.stroke()
  c.strokeStyle = '#3a2c3a'
  c.lineWidth = 1.8 * boost
  c.stroke()
  c.fillStyle = '#2a2236'
  c.fill()
  // camın altında mor yansıma, yakın camda tek parıltı
  curve(c, 40.6, 57.6, 45, 59.6, 50.6, 57.4, 1.3, '#5a4a78')
  curve(c, 59.4, 57.6, 63, 59.2, 67.4, 56.6, 1.1, '#5a4a78')
  curve(c, 40.4, 55, 41.2, 52, 44.4, 50.8, 1.6, 'rgba(255,255,255,0.9)')
}

/** kayak gözlüğü: iki gözü örten tek parça ayna cam (turuncudan mora), kalın çerçeve; lastik bant kulakların üstünden arkaya */
function goggles(c: Ctx) {
  // bant: çerçevenin iki yanından başın arkasına
  stroke(c, [34, 53, 27, 52, 21.4, 50.6], 6, '#4a3a7a')
  stroke(c, [74, 52.4, 78, 51.6, 80.4, 50.6], 6, '#4a3a7a')
  curve(c, 33, 51, 27, 50, 22.4, 48.8, 1, '#f08a3a')
  const rimPath = () => {
    c.moveTo(33.4, 47.8)
    c.quadraticCurveTo(54, 43, 75, 47.4)
    c.quadraticCurveTo(76.6, 55, 74, 61.6)
    c.quadraticCurveTo(66.6, 63.4, 61, 62)
    // burun çentiği
    c.quadraticCurveTo(57.6, 57.6, 54, 61.8)
    c.quadraticCurveTo(43, 64, 35, 62)
    c.quadraticCurveTo(31.4, 55, 33.4, 47.8)
  }
  blob(c, rimPath, '#3a3446')
  rim(c, rimPath, 'rgba(255,220,170,0.5)', -1.2, 0.3)
  c.save()
  c.translate(54.2, 54.4)
  c.scale(0.9, 0.78)
  c.translate(-54.2, -54.4)
  c.beginPath()
  rimPath()
  c.closePath()
  const g = c.createLinearGradient(40, 46, 46, 63)
  g.addColorStop(0, '#ffb347')
  g.addColorStop(0.5, '#e8603c')
  g.addColorStop(1, '#7a4ab0')
  c.fillStyle = g
  c.fill()
  c.restore()
  // ayna camda çapraz parıltılar
  curve(c, 38.6, 56.4, 40.4, 51.4, 45.6, 48.8, 2, 'rgba(255,255,255,0.85)')
  curve(c, 44, 57.6, 45.6, 54, 49, 52, 1.1, 'rgba(255,255,255,0.6)')
  curve(c, 64, 56, 66, 52.6, 69.6, 50.4, 1.1, 'rgba(255,255,255,0.45)')
}

/** başa takılan aksesuar; sw: nefesle salınım (püskül ve ponpon izler) */
function headAcc(c: Ctx, acc: AccessoryId, sw: number) {
  switch (acc) {
    case 'fes': {
      const col = '#c7302f'
      const dark = '#8c1c24'
      const body = () => {
        c.moveTo(27, 33)
        c.quadraticCurveTo(52, 25.4, 77.4, 28.4)
        c.lineTo(70.4, 1.6)
        c.quadraticCurveTo(53, -1.4, 36.4, 3.4)
      }
      blob(c, body, col, { color: dark, dx: -4, dy: -1.5 })
      rim(c, body, 'rgba(255,200,170,0.55)', -1.6, 0.4)
      // tepe yüzü, kenar dikişi, ışık
      blob(c, () => c.ellipse(53.4, 2.6, 17, 2.6, -0.06, 0, Math.PI * 2), dark)
      curve(c, 28.4, 29, 52, 22, 76.4, 24.6, 1, dark)
      curve(c, 33, 26, 33.4, 16, 37.6, 7, 2.2, 'rgba(255,200,180,0.5)')
      // püskül: tepedeki düğümden geriye, başın yanına sarkar
      stroke(c, [53, 2.2, 42, 1 + sw * 0.3, 33.4 + sw * 0.4, 8, 31 + sw, 17], 1.6, '#2e2430')
      c.save()
      c.translate(31 + sw, 17)
      c.rotate(0.12)
      blob(
        c,
        () => {
          c.moveTo(-1.6, -0.6)
          c.lineTo(1.6, -0.6)
          c.quadraticCurveTo(4.2, 6, 3.8, 10)
          c.lineTo(-3.8, 10)
          c.quadraticCurveTo(-4.2, 6, -1.6, -0.6)
        },
        '#3a2c3a',
      )
      for (const x of [-2, 0, 2]) curve(c, x * 0.6, 3, x * 0.8, 6, x, 9.2, 0.7, '#7a6478')
      c.restore()
      ell(c, 53, 2.2, 2, 1.3, '#2e2430')
      break
    }
    case 'hasir': {
      const col = '#e9c46c'
      const dark = '#b98d3c'
      const lite = '#fae3a4'
      blob(c, () => c.ellipse(53, 30.5, 45, 8.6, -0.05, 0, Math.PI * 2), col, { color: dark, dx: 0, dy: -3 })
      curve(c, 14, 30, 24, 24.4, 36, 23, 1.6, lite)
      for (const [x0, y0, x1, y1] of [[17, 33.4, 26, 36.6], [80, 36.4, 89, 32.6], [30, 37.6, 40, 38.8]]) curve(c, x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + 0.8, x1, y1, 1, dark)
      const crown = () => {
        c.moveTo(30.4, 31.4)
        c.bezierCurveTo(27, 5.4, 77.4, 3, 77.6, 28.6)
        c.quadraticCurveTo(54, 34.8, 30.4, 31.4)
      }
      blob(c, crown, col, { color: dark, dx: -4, dy: -1.5 })
      // kurdele
      blob(
        c,
        () => {
          c.moveTo(30.2, 31.4)
          c.quadraticCurveTo(54, 35, 77.6, 28.6)
          c.lineTo(77.2, 21.6)
          c.quadraticCurveTo(54, 28, 29.6, 24.6)
        },
        '#c8343a',
        { color: '#8e2028', dx: 0, dy: -2 },
      )
      // örgü ve ışık
      within(c, crown, () => {
        curve(c, 30, 19.6, 53, 22.6, 77, 16.8, 0.8, dark)
        curve(c, 34, 14.6, 53, 17.4, 74, 12.2, 0.7, dark)
        curve(c, 34, 22.6, 34.4, 16, 42, 12.6, 2, lite)
      })
      break
    }
    case 'bere': {
      const col = '#4c6ab4'
      const dark = '#33498a'
      const lite = '#7c98d8'
      const px = 46 + sw
      const py = 8.6
      yarnPom(c, px, py, 9, '#f4ead2', '#cdbd9a')
      const dome = () => {
        c.moveTo(22.6, 45)
        c.bezierCurveTo(17, 8, 85, 4, 81.4, 40.4)
        c.quadraticCurveTo(54, 33, 22.6, 45)
      }
      blob(c, dome, col, { color: dark, dx: -4, dy: -2 })
      within(c, dome, () => {
        for (const [x0, x1] of [[31, 44], [41.5, 48], [52.5, 52], [63.5, 56], [73.5, 60]]) curve(c, x0, 34, x0 + (x0 - 52) * 0.1, 22, x1, 11, 0.9, dark)
        curve(c, 27, 33, 28.4, 22, 38, 17.4, 2.2, lite)
      })
      const cuff = () => {
        c.moveTo(22.4, 46)
        c.quadraticCurveTo(54, 33.6, 81.6, 41.4)
        c.lineTo(80.8, 31.4)
        c.quadraticCurveTo(54, 24.6, 23, 36)
      }
      blob(c, cuff, col, { color: dark, dx: 0, dy: -2.4 })
      rim(c, cuff, 'rgba(200,215,255,0.5)', -1.4, 0.3)
      c.beginPath()
      for (let i = 0; i < 12; i++) {
        const u = (i + 0.5) / 12
        const x = 23 + u * 58
        const y0 = (1 - u) * (1 - u) * 45 + 2 * u * (1 - u) * 33 + u * u * 40.6
        c.moveTo(x, y0 - 1)
        c.lineTo(x + 0.4, y0 - 7.6)
      }
      c.strokeStyle = dark
      c.lineWidth = 0.9 * boost
      c.lineCap = 'round'
      c.stroke()
      break
    }
    case 'lale': {
      // lale tokası: yakın şakakta, kulağın üstünde saça takılı; sap ve yaprak saçın içine iner, çiçek dışa yatık
      stroke(c, [33.4, 47, 30.6, 41, 27.4, 35.4 + sw * 0.2], 1.6, '#4f8f3a')
      c.save()
      c.translate(32, 44)
      c.rotate(-2.2)
      blob(
        c,
        () => {
          c.moveTo(0, 0)
          c.quadraticCurveTo(4.4, -3, 10, 0)
          c.quadraticCurveTo(4.4, 3, 0, 0)
        },
        '#6eae48',
        { color: '#4f8f3a', dx: 0, dy: -1.2 },
      )
      c.restore()
      c.save()
      c.translate(26.6, 31.6 + sw * 0.2)
      c.rotate(-0.5)
      const cup = () => {
        c.moveTo(-5.4, -1.4)
        c.lineTo(-6, -10)
        c.lineTo(-2.6, -6.4)
        c.lineTo(0, -11)
        c.lineTo(2.6, -6.4)
        c.lineTo(6, -10)
        c.lineTo(5.4, -1.4)
        c.quadraticCurveTo(4.8, 4.4, 0, 4.6)
        c.quadraticCurveTo(-4.8, 4.4, -5.4, -1.4)
      }
      blob(c, cup, '#d8343a', { color: '#9a1f2a', dx: -1.8, dy: -0.8 })
      rim(c, cup, 'rgba(255,200,180,0.55)', -1, 0.2)
      curve(c, 0, 4, -0.3, -1.6, 0, -6.8, 1, '#9a1f2a')
      curve(c, -3.8, 1, -4.2, -3, -3.8, -6.4, 1.3, 'rgba(255,225,215,0.75)')
      c.restore()
      break
    }
    case 'kulaklik': {
      // kulaklık: tepeden geçen bant, iki kulağın üstünde yastıklı kap (uzak kap yüz döndüğü için dar)
      const col = '#2fb3a6'
      const dark = '#1d7f78'
      const band = () => {
        c.beginPath()
        c.moveTo(25.4, 50)
        c.bezierCurveTo(17, -2.4, 87, -4.4, 79, 49)
      }
      band()
      c.strokeStyle = INK
      c.lineWidth = 4.4 + inkw
      c.lineCap = 'round'
      c.stroke()
      band()
      c.strokeStyle = dark
      c.lineWidth = 4.4
      c.stroke()
      curve(c, 26.6, 26, 31, 13, 44, 10.4, 1.3, '#7fd6cc')
      const near = () => c.ellipse(26.2, 56.6, 7, 9.2, 0.08, 0, Math.PI * 2)
      blob(c, near, col, { color: dark, dx: -2.2, dy: -1.8 })
      blob(c, () => c.ellipse(28.8, 56.6, 3, 6.4, 0.08, 0, Math.PI * 2), '#3a3446')
      curve(c, 21.4, 55, 21.4, 50.4, 24.6, 48.6, 1.5, 'rgba(255,255,255,0.6)')
      const far = () => c.ellipse(79.2, 55.4, 4.2, 8.4, -0.06, 0, Math.PI * 2)
      blob(c, far, col, { color: dark, dx: -1.6, dy: -1.4 })
      rim(c, far, 'rgba(255,220,170,0.6)', -1, 0.2)
      break
    }
    case 'papatya':
    case 'defne': {
      // önden görünen yarım halka: alnın üstünden şakaktan şakağa (defne: altın sap, çiçeksiz sık altın yapraklar)
      const laurel = acc === 'defne'
      const P = (a: number): [number, number] => [52 + Math.cos(a) * 30, 25 + Math.sin(a) * 9]
      c.beginPath()
      c.ellipse(52, 25, 30, 9, 0, -0.15, Math.PI + 0.15)
      c.strokeStyle = INK
      c.lineWidth = 2 + inkw
      c.lineCap = 'round'
      c.stroke()
      c.strokeStyle = laurel ? '#c9922a' : '#5c9a3e'
      c.lineWidth = 2
      c.stroke()
      for (const a of laurel ? [-0.05, 0.3, 0.62, 0.95, 1.28, 1.6, 1.92, 2.3, 2.6, 2.9, 3.2] : [0.3, 0.95, 1.6, 2.3, 2.9]) {
        const [x, y] = P(a)
        c.save()
        c.translate(x, y)
        c.rotate(a + (a > 1.6 ? 0.9 : -0.9))
        blob(
          c,
          () => {
            c.moveTo(0, 0)
            c.quadraticCurveTo(3.4, -3.2, 8, 0)
            c.quadraticCurveTo(3.4, 3.2, 0, 0)
          },
          laurel ? '#f0c050' : '#6eae48',
        )
        c.restore()
      }
      for (const [a, r] of laurel ? [] : [[-0.05, 5], [0.62, 5.8], [1.28, 6.4], [1.9, 6.2], [2.55, 5.8], [3.2, 5]]) {
        const [x, y] = P(a)
        daisy(c, x, y, r, a)
      }
      break
    }
  }
}

/** kilim heybe: sırttaki çantanın üstü omzun arkasından görünür (omuzlardan önce çizilir) */
function bagBack(c: Ctx) {
  const bag = () => {
    c.moveTo(-2, 124)
    c.lineTo(-1.4, 84)
    c.quadraticCurveTo(-1, 77, 6, 76.6)
    c.lineTo(22, 77)
    c.quadraticCurveTo(29.4, 77.6, 29, 86)
    c.lineTo(28, 124)
  }
  blob(c, bag, '#ad3430', { color: '#7a2024', dx: -3.4, dy: -1.4 })
  c.save()
  c.beginPath()
  bag()
  c.closePath()
  c.clip()
  c.fillStyle = '#e8b04a'
  c.fillRect(-3, 84, 34, 7.4)
  c.beginPath()
  c.moveTo(-3, 87.7)
  for (let i = 0; i < 9; i++) c.lineTo(-1.2 + i * 3.6, i % 2 ? 85.5 : 89.9)
  c.strokeStyle = '#2c4a7a'
  c.lineWidth = 1.6 * boost
  c.lineJoin = 'miter'
  c.stroke()
  c.restore()
  curve(c, -0.6, 81.4, 14, 80.4, 28, 82, 1, INK)
  curve(c, 1, 80, 1.4, 78.6, 6, 78.2, 1.6, 'rgba(255,200,170,0.55)')
}

/** heybenin askısı: yakın omzun üstünden göğse iner, atkının dışında kalır (yakadan sonra, atkıdan önce) */
function bagStrap(c: Ctx) {
  stroke(c, [21, 92.4, 27, 90.2, 32, 95, 37, 124], 3.6, '#7a4a2a')
  curve(c, 25, 91, 28.4, 91, 31, 94.6, 1, 'rgba(255,220,180,0.5)')
}

/**
 * sırtta bağlama: sap omzun arkasından çaprazlama yukarı uzanır, burguluk başın yanından görünür (uzun saçtan da önce
 * çizilir: saç bağlamanın üstüne düşer)
 */
function sazBack(c: Ctx) {
  c.save()
  c.translate(45, 128)
  c.rotate(-0.28)
  // sap ve burguluk (yukarı: -y)
  stroke(c, [0, 0, 0, -96], 5.6, '#7a4a24')
  stroke(c, [0, -95, -2.2, -110], 6.8, '#5e3a1c')
  for (const y of [-99, -104, -109]) stroke(c, [-1.6 + (y + 95) * 0.15, y, -7.4 + (y + 95) * 0.15, y - 1], 1.6, '#e0b878')
  c.beginPath()
  for (let y = -40; y > -94; y -= 7) {
    c.moveTo(-2.6, y)
    c.lineTo(2.6, y)
  }
  c.strokeStyle = '#e0b878'
  c.lineWidth = 0.9 * boost
  c.stroke()
  c.beginPath()
  c.moveTo(-1, -30)
  c.lineTo(-1, -95)
  c.moveTo(1, -30)
  c.lineTo(1, -95)
  c.strokeStyle = 'rgba(255,240,210,0.7)'
  c.lineWidth = 0.5 * boost
  c.stroke()
  curve(c, -1.6, -40, -1.8, -65, -1.6, -92, 1.1, GLOSS)
  c.restore()
}

/** bağlamanın askısı: dokuma kayış yakın omuzdan göğsü çaprazlama geçer (yakadan sonra, atkıdan önce) */
function sazStrap(c: Ctx) {
  stroke(c, [18, 94, 26, 90.4, 34, 96, 60, 124], 4, '#b0302e')
  c.setLineDash([1.6, 2])
  curve(c, 26, 90.8, 31, 92, 34.6, 97, 1.1, '#f2c45a')
  curve(c, 34.6, 97, 46, 109, 59, 123.4, 1.1, '#f2c45a')
  c.setLineDash([])
}

/** pelerin: omuzların arkasından taşar, ense arkasında yakası kalkar (uzun saçtan da önce çizilir) */
function capeBack(c: Ctx) {
  const path = () => {
    c.moveTo(-6, 124)
    c.bezierCurveTo(-7, 96, 2, 84, 26, 80)
    c.quadraticCurveTo(30, 72, 38, 71)
    c.quadraticCurveTo(52, 68, 66, 71)
    c.quadraticCurveTo(74, 72, 78, 80)
    c.bezierCurveTo(102, 84, 110, 96, 108, 124)
  }
  blob(c, path, '#4656b0', { color: '#2e3a80', dx: -4, dy: -1.5 })
  rim(c, path, 'rgba(190,205,255,0.6)', -1.6, 0.4)
  // yakanın iç yüzü (koyu) ve altın sırma
  blob(
    c,
    () => {
      c.moveTo(31, 84)
      c.quadraticCurveTo(34, 76, 40, 75)
      c.quadraticCurveTo(52, 72.6, 64, 75)
      c.quadraticCurveTo(71, 76, 73.6, 84)
    },
    '#2e3a80',
  )
  curve(c, 27.4, 83.6, 31, 74.6, 38.4, 72.8, 1.4, '#e8b04a')
  curve(c, 66, 72.8, 73.4, 74.6, 76.8, 83.6, 1.4, '#e8b04a')
  curve(c, -1, 110, 0, 94, 16, 86, 2, 'rgba(190,205,255,0.5)')
}

/** pelerinin bağı: iki altın toka omuzların önünde, aralarında atkının altından geçen kordon (yakadan sonra) */
function capeClasp(c: Ctx) {
  stroke(c, [30, 97, 52, 104, 74, 96], 1.3, '#e8b04a')
  for (const [x, y] of [[29.4, 96.4], [74.6, 95.6]]) {
    blob(c, () => c.arc(x, y, 3.2, 0, Math.PI * 2), '#e8b04a', { color: '#b07a24', dx: -1, dy: -1 })
    ell(c, x - 1, y - 1, 1, 0.8, 'rgba(255,255,255,0.7)')
  }
}

/** Kadraj: [ölçek, başın orta x'i, en üst nokta]. Baş tam sığar, yüz kadrajı doldurur. */
/** omuzların ve saçın arkasına, her şeyden önce çizilen sırt parçaları (öbürleri omuzlarla birlikte) */
const BEHIND_ALL: ReadonlySet<AccessoryId> = new Set(['sal', 'okluk', 'kalkan', 'gitar', 'kaykay', 'balon'])

/** yüksek başlıklar: yüz kadrajı tepeleri kesilmesin diye geri çekilir */
const HIGH_HAT: ReadonlySet<AccessoryId> = new Set(['kovboy', 'asci', 'kece', 'karbere', 'bere', 'yilkulah', 'gondolcu'])

function frame(s: Skin, acc: AccessoryId): [number, number, number] {
  if (acc === 'kovboy') return [0.9, 53, -7]
  if (acc === 'kece' || acc === 'karbere') return [0.98, 52, -9]
  if (acc === 'yilkulah' || acc === 'gondolcu' || acc === 'bambu') return [1, 52, -3]
  if (acc === 'asci') return [1.0, 52, 0]
  if (acc === 'fiyonk') return [1.02, 52, 2]
  if (acc === 'bandana') return [1.0, 52, 0]
  if (acc === 'fes') return [1.0, 52, -2]
  if (acc === 'bere') return [1.0, 52, -6]
  if (acc === 'hasir') return [0.94, 53, 0]
  if (acc === 'kulaklik') return [1.04, 52, 6]
  if (s.back === 'hightail') return [0.98, 53, -5]
  if (s.back === 'afro') return [0.92, 52, -4]
  if (s.back === 'bun' || s.back === 'buns') return [1.0, 52, 1]
  if (s.back === 'tail' || s.back === 'braid' || s.back === 'bob' || s.back === 'pigtails' || s.back === 'sidebraid') return [1.05, 51.5, 9]
  if (s.front === 'messy' || s.front === 'wave') return [1.05, 52, 4]
  if (s.fringe) return [1.07, 50.5, 11.5]
  if (s.hat === 'toque') return [0.98, 52, -5.5]
  if (s.hat === 'kalpak') return [1.04, 52, 5]
  if (s.hat === 'kasket') return [1.06, 55, 8.5]
  if (s.hat === 'beret') return [1.06, 52, 6]
  if (s.hat === 'yazma') return [1.14, 51.4, 10.5]
  return [1.07, 52, 8]
}

/** ön saç biçimi: Mağaza stili ya da kılığın kendi saçı (kılık başına eski seçim) */
function frontOfPortrait(look: Look, s: Skin): Front | 'parted' {
  if (s.front) return s.front
  if (s.fringe) return 'fringe'
  if (look === 'memo') return 'quiff'
  if (s.hat === 'yazma') return 'parted'
  if (look === 'genc') return 'curly'
  return 'short'
}

/** kazıma: kafatasına oturan ince saç; alın çizgisi kısa saçınkini izler */
function buzzHair(c: Ctx, s: Skin, skull: () => void) {
  c.save()
  c.beginPath()
  skull()
  c.clip()
  c.beginPath()
  c.moveTo(20, 62)
  c.lineTo(20, 8)
  c.lineTo(86, 8)
  c.lineTo(80, 50)
  c.quadraticCurveTo(76.2, 41.5, 71, 37.6)
  c.quadraticCurveTo(64, 40.2, 57.4, 35.6)
  c.quadraticCurveTo(49, 40.6, 40.6, 37)
  c.quadraticCurveTo(34.2, 40.4, 33, 47.6)
  c.lineTo(33, 61.5)
  c.quadraticCurveTo(29.6, 61.4, 20, 59)
  c.closePath()
  c.fillStyle = s.hairS
  c.fill()
  ell(c, 50, 27, 25, 11, s.hair, -0.1)
  c.beginPath()
  for (let i = 0; i < 46; i++) {
    const x = 28 + ((i * 11) % 52)
    const y = 22 + ((i * 7) % 18)
    c.moveTo(x, y)
    c.lineTo(x + 0.6, y + 1.5)
  }
  c.strokeStyle = s.hairL
  c.lineWidth = 0.6 * boost
  c.lineCap = 'round'
  c.stroke()
  c.restore()
  curve(c, 77.4, 49.5, 76.2, 41.5, 71, 37.6, 0.9, s.hairS)
  c.beginPath()
  skull()
  c.closePath()
  c.strokeStyle = EDGE
  c.lineWidth = FACE_INKW * boost
  c.stroke()
}

/** portrede ön saçın boyu: kafatasının üstünde kabaran hacim biraz alçalır (yandan görünüşteki yuvarlak başla aynı oran) */
const HAIR_Y = 0.88
function hairScale(c: Ctx) {
  c.translate(0, 43 * (1 - HAIR_Y))
  c.scale(1, HAIR_Y)
}

/** ön saçın dış yolu (alna düşen gölge ve parlak bant için) */
function frontPath(c: Ctx, front: Front | 'parted') {
  if (front === 'fringe') fringePath(c)
  else if (front === 'quiff') memoTopPath(c)
  else if (front === 'parted') partedHairPath(c)
  else if (front === 'curly') curlyHairPath(c)
  else if (front === 'messy') messyHairPath(c)
  else if (front === 'side') sideHairPath(c)
  else if (front === 'wave') waveHairPath(c)
  else shortHairPath(c)
}

/** başın çizimi için ortak durum: kılık, kombin, saç biçimi, ifade, canlılık */
interface HeadCtx {
  look: Look
  s: Skin
  kit: Kit
  acc: AccessoryId
  t: number
  sway: number
  shut: boolean
  front: Front | 'parted'
  /** yüz yapısı (faces.ts) */
  F: FaceSpec
  /** başı örten başlığın saça oturuşu (yoksa null) */
  seat: HatSeat | null
  ex: Expr
  hairAn: { t: number; moving: boolean; hair: number; lift: number }
}

function headCtx(look: Look, s: Skin, kit: Kit, t: number, sway: number, shut: boolean): HeadCtx {
  const acc = kit.head
  // dağınık saçın sivri tutamları başlığın altından taşmasın: başlıkla kısa saç görünür
  const front0 = frontOfPortrait(look, s)
  const front = (front0 === 'messy' || front0 === 'wave') && (COVERS_HEAD.has(acc) || (!!s.hat && s.hat !== 'yazma')) ? 'short' : front0
  return { look, s, kit, acc, t, sway, shut, front, F: FACES[look], seat: COVERS_HEAD.has(acc) ? hatSeat(acc, front, s.back ?? 'none', false) : null, ex: s.expr ?? 'ozgun', hairAn: { t, moving: false, hair: sway * 0.3, lift: 0 } }
}

/** başın arkasına düşen saç (uzun, dalgalı; at kuyruğu, örgü, küt kesim): omuzlardan önce */
function hairBehind(c: Ctx, h: HeadCtx) {
  const { s, sway, seat } = h
  c.save()
  // yan at kuyruğu ve örgü zaten kenarın altında toplanır: kırpılınca köşeli kalıyordu
  if (seat && s.back !== 'tail' && s.back !== 'braid') clipUnderHat(c, PORTRAIT_HEAD, seat)
  if (s.back === 'long' || s.back === 'wavy') {
    if (s.back === 'wavy') wavyHairBack(c, s, sway)
    else longHairBack(c, s, sway)
  } else if (s.back === 'tail' || s.back === 'braid' || s.back === 'bob' || s.back === 'straight' || s.back === 'afro' || s.back === 'hightail' || (seat && (s.back === 'bun' || s.back === 'buns'))) drawHairBack(c, s.back, PORTRAIT_HEAD, h.hairAn, s, !!seat)
  c.restore()
}

/** boyun (yazmanın arkası dahil): atkıdan önce */
function neckPart(c: Ctx, h: HeadCtx) {
  if (h.s.hat === 'yazma') yazmaBack(c, h.s)
  neck(c, h.s, h.F)
}

/** baş: ten, yüz, sakal, ön saç, yüz ve baş aksesuarı */
function headPart(c: Ctx, h: HeadCtx) {
  const { look, s, kit, acc, t, sway, shut, front, F, ex, hairAn } = h
  const skull = () => headPath(c, F)
  ink(FACE_INKW)
  blob(c, skull, s.skin)
  ink(MID_INKW)
  // hacim: ışık sol üstte, sağ alt kenara doğru yumuşak ikinci ton; saçın alna düşen gölgesi iki kademede erir
  c.save()
  c.beginPath()
  skull()
  c.clip()
  const vol = c.createRadialGradient(43, 50, 12, 50, 55, 38)
  vol.addColorStop(0, fade(s.skinS, 0))
  vol.addColorStop(0.55, fade(s.skinS, 0.12))
  vol.addColorStop(1, fade(s.skinS, 0.62))
  c.fillStyle = vol
  c.fillRect(24, 22, 56, 66)
  // saçın alna düşen gölgesi: bütün kılıklarda (başlıklıda başlığın altından görünen saçın gölgesi)
  c.fillStyle = fade(s.skinS, 0.2)
  for (const d of [0.9, 1.8, 2.7, 3.6]) {
    c.save()
    c.translate(d * 0.3, d)
    hairScale(c)
    c.beginPath()
    frontPath(c, front)
    c.fill()
    c.restore()
  }
  c.restore()
  // sağ çene hattında sıcak kenar ışığı: yüz fondan ayrılır
  ink(FACE_INKW)
  rim(c, skull, FACE_RIM, -1.3, 0.3)
  ink(MID_INKW)
  face(c, look, s, shut, F, ex)
  if (s.beard) beard(c, s, look === 'ozan')
  if (s.trim) trimmedBeard(c, s, F)
  mouth(c, s, F, ex)
  if (s.mustache && !s.beard) mustache(c, s, F)
  if (look === 'memo') ear(c, s, 26.6, F.ear)
  // ön saç: başlık takılıysa başlık hattının altı
  c.save()
  if (h.seat) clipUnderHat(c, PORTRAIT_HEAD, h.seat)
  if (front !== 'buzz') hairScale(c)
  if (front === 'fringe') longHairFront(c, s)
  else if (front === 'parted') partedHair(c, s)
  else if (front === 'curly') curlyHair(c, s)
  else if (front === 'quiff') memoHair(c, s)
  else if (front === 'buzz') buzzHair(c, s, skull)
  else if (front === 'messy') messyHair(c, s)
  else if (front === 'side') sideHair(c, s)
  else if (front === 'wave') waveHair(c, s)
  else shortHair(c, s)
  if (front !== 'buzz' && front !== 'parted') hairDepth(c, s, front)
  if (front !== 'buzz' && front !== 'parted') hairGloss(c, s, () => frontPath(c, front), front === 'curly' ? 42 : 44, front === 'messy' ? 25 : 24)
  c.restore()
  if (s.hat === 'yazma') {
    if (kit.face === 'gozluk') glasses(c)
    if (kit.face === 'gunes') shades(c)
    if (kit.face === 'kayak') goggles(c)
    drawFaceItem(c, kit.face, s.trim || s.beard ? PORTRAIT_HEAD_BEARD : PORTRAIT_HEAD, { t, moving: false, hair: 0, lift: 0 })
    yazmaFront(c, s)
    if (ON_HEAD.has(acc)) {
      c.save()
      c.translate(0, -3)
      if (!drawHeadItem(c, acc, PORTRAIT_HEAD, { t, moving: false, hair: sway * 0.25, lift: 0 })) headAcc(c, acc, sway)
      c.restore()
    }
    c.translate(0, BODY_DY)
    yazmaKnot(c, s)
  } else {
    if (look !== 'memo') ear(c, s, 27.4, F.ear)
    if (kit.face === 'gozluk') glasses(c)
    if (kit.face === 'gunes') shades(c)
    if (kit.face === 'kayak') goggles(c)
    drawFaceItem(c, kit.face, s.trim || s.beard ? PORTRAIT_HEAD_BEARD : PORTRAIT_HEAD, { t, moving: false, hair: 0, lift: 0 })
    drawHairTop(c, s.back ?? 'none', PORTRAIT_HEAD, hairAn, s, !!h.seat || (!!s.hat && !ON_HEAD.has(acc)))
    hat(c, s)
    const item = () => {
      if (!drawHeadItem(c, acc, PORTRAIT_HEAD, { t, moving: false, hair: sway * 0.25, lift: 0 })) headAcc(c, acc, sway)
    }
    if (h.seat) seatHat(c, PORTRAIT_HEAD, h.seat, item)
    else if (ON_HEAD.has(acc)) item()
  }
}

/**
 * Portreyi (w x h) kutusuna çizer: kutuyu doldurur, taban ortalanır. t: saniye (nefes, saç, göz kırpma).
 * Varsayılan olarak fon dahil bütün kutu boyanır. Çerçeveyi çağıran çizer.
 */
export function drawPortrait(c: Ctx, look: Look, w: number, h: number, t: number, opts: PortraitOpts = {}) {
  const kit = withOwnHead(look, opts.acc ?? NO_KIT)
  const acc = kit.head
  const s1: Skin = resolveSkin(look, kit.look, opts.scarf, opts.scarfS)
  // başa takılan aksesuar kılığın şapkasının yerine geçer (yazma kalır, başlık üstüne oturur)
  const s: Skin = ON_HEAD.has(acc) && s1.hat && s1.hat !== 'yazma' ? { ...s1, hat: undefined } : s1
  const live = !opts.still
  const breath = live ? Math.sin(t * 1.9) * 0.5 : 0
  const sway = live ? Math.sin(t * 1.3) * 0.9 : 0
  const tilt = live ? Math.sin(t * 0.7) * 0.012 : 0
  const shut = live && (t + 3.2) % 4.2 > 4.06

  // yumuşak boya kipi: oyundaki karakterle aynı fırça (koyu-sıcak ince hat, ılık ışık, serin gölge)
  const wasSoft = setSoft(true)
  // gölge bandı portrenin birimine göre: kökeni sol üstte (karakterin kutusu tabana göredir, alt yarı ters gölgelenirdi)
  setShadeBox([-60, -80, 220, 280])
  c.save()
  if (opts.transparent) c.clearRect(0, 0, w, h)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  // büst hep kutunun boyuna sığar; portreden geniş kutuda fon iki yana uzar (boş bant ve kesik baş yok)
  const k = h / PORTRAIT_H
  const side = Math.max(0, (w / k - PORTRAIT_W) / 2)
  const hc = headCtx(look, s, kit, t, sway, shut)
  c.translate(w / 2, h)
  c.scale(k, k)
  c.translate(-PORTRAIT_W / 2, -PORTRAIT_H)
  if (!opts.transparent) background(c, look, s, side + 0.5)
  if (opts.face) {
    // yalnız baş: saçın tepesinden çeneye kare kırpım (küçük gösterge pulu). 26 Kasım 2026: kırpım genişledi, alın,
    // saç ve baş aksesuarı (fiyonk, şapka) kesilmiyordu, yüz kutuyu dolduruyordu
    // kutunun kısa kenarına saçın tepesinden çeneye ~86 birim (başlıkta 96) sığar: yatay kartta da yüz kesilmez
    const tall = (!!s.hat && s.hat !== 'yazma') || ON_HEAD.has(acc)
    const high = HIGH_HAT.has(acc)
    const f = Math.min(w, h) / k / (high ? 106 : tall ? 96 : 86)
    c.translate(PORTRAIT_W / 2, PORTRAIT_H / 2)
    c.scale(f, f)
    c.translate(-53, -(high ? 40 : tall ? 44 : 49))
    boost = Math.max(1, 0.62 / (k * f))
  } else {
    const [f0, cx, top0] = frame(s, acc)
    // saça oturan başlık büyüdükçe kadraj biraz geri çekilir: başlığın tepesi kesilmesin
    const grow = hc.seat ? hc.seat.k - 1 : 0
    const f = f0 / (1 + grow * 0.7)
    const top = top0 - grow * 16
    c.translate(PORTRAIT_W / 2, 3.5)
    c.scale(f, f)
    c.translate(-cx, -top)
    boost = Math.max(1, 0.62 / (k * f))
  }
  ink(MID_INKW)

  // baş ve boyun: omuzların yarısı kadar oynar, çok hafif yana eğilir
  const head = () => {
    c.translate(52, 92 + breath * 0.5)
    c.rotate(tilt)
    c.translate(-52, -92)
  }
  // sırttaki bağlama ve pelerin her şeyin arkasında (uzun saç üstlerine düşer)
  if (kit.back === 'saz' || kit.back === 'pelerin' || BEHIND_ALL.has(kit.back)) {
    c.save()
    c.translate(0, breath + BODY_DY)
    ink(INKW)
    if (kit.back === 'saz') sazBack(c)
    else if (kit.back === 'pelerin') capeBack(c)
    else drawPortraitBack(c, kit.back)
    ink(MID_INKW)
    c.restore()
  }
  // uzun saç omuzların arkasına düşer; Mağaza saçları (at kuyruğu, örgü, küt kesim) da başın arkasında
  c.save()
  head()
  hairBehind(c, hc)
  c.restore()

  // omuzlar: nefesle hafifçe iner kalkar
  c.save()
  c.translate(0, breath + BODY_DY)
  propBack(c, s, kit.back === 'yok')
  if (kit.back === 'heybe') bagBack(c)
  else if (!BEHIND_ALL.has(kit.back)) drawPortraitBack(c, kit.back)
  ink(INKW)
  shoulders(c, look, s)
  ink(MID_INKW)
  if (look === 'genc' || look === 'rehber') hoodie(c, s)
  else collar(c, look, s)
  propFront(c, s, kit.back === 'yok')
  if (kit.back === 'heybe') bagStrap(c)
  if (kit.back === 'saz') sazStrap(c)
  if (kit.back === 'pelerin') capeClasp(c)
  drawPortraitBackFront(c, kit.back)
  c.restore()

  c.save()
  head()
  neckPart(c, hc)
  c.restore()

  if (!s.bare) {
    c.save()
    c.translate(0, breath + 1.5 + BODY_DY)
    scarf(c, s)
    c.restore()
  }

  c.save()
  head()
  headPart(c, hc)
  c.restore()

  boost = 1
  setInkWidth(HERO_INKW)
  setSoft(wasSoft)
  setShadeBox(null)
  c.restore()
}

/* ───────── Mağaza döner sahnesi: tam boy önden ve arkadan görünüşün başı (heroTurn.ts) ───────── */

/** başın arkasındaki saç kütlesi (arkadan): kafatasını örter, ensede tutam tutam biter; uzun saç sırta dökülür */
function backHairMass(c: Ctx, h: HeadCtx) {
  const { s, sway } = h
  const sw = sway * 0.6
  const long = s.back === 'long' || s.back === 'wavy' || s.back === 'straight'
  const bob = s.back === 'bob'
  // afro: başın arkasından da iri yuvarlak kütle (önden çizimin aynısı, aynalı simetrik)
  if (s.back === 'afro') drawHairBack(c, 'afro', PORTRAIT_HEAD, h.hairAn, s)
  const curly = h.front === 'curly'
  const buzz = h.front === 'buzz'
  const path = () => {
    c.moveTo(25.6, 58)
    c.bezierCurveTo(19.5, 36, 31, 17, 52, 17)
    c.bezierCurveTo(73, 17, 84.5, 36, 78.4, 58)
    if (long) {
      // sırta dökülen uzun saç: omuz arkasında genişler, uçları dört tutam
      const wv = s.back === 'wavy' ? 3 : 0
      c.bezierCurveTo(80 + wv, 74, 84 - wv, 92, 82 + sw, 112)
      c.quadraticCurveTo(76 + sw, 110, 73 + sw, 118)
      c.quadraticCurveTo(68 + sw, 112, 62 + sw, 116.5)
      c.quadraticCurveTo(57 + sw, 111, 52 + sw, 118)
      c.quadraticCurveTo(47 + sw, 111, 42 + sw, 116.5)
      c.quadraticCurveTo(36 + sw, 112, 31 + sw, 118)
      c.quadraticCurveTo(28 + sw, 110, 22 + sw, 112)
      c.bezierCurveTo(20 + wv, 92, 24 - wv, 74, 25.6, 58)
    } else if (bob) {
      // küt kesim: çene hizasında düz biter
      c.bezierCurveTo(80, 68, 81, 78, 79 + sw * 0.4, 84)
      c.quadraticCurveTo(52, 88, 25 + sw * 0.4, 84)
      c.bezierCurveTo(23, 78, 24, 68, 25.6, 58)
    } else {
      // kısa saç: ensede ince tutamlarla biter
      c.quadraticCurveTo(77, 70, 67, 77)
      c.quadraticCurveTo(64, 74.5, 61.5, 78.5)
      c.quadraticCurveTo(57, 75, 52.5, 79)
      c.quadraticCurveTo(48, 75, 43.5, 78.5)
      c.quadraticCurveTo(41, 74.5, 37, 77)
      c.quadraticCurveTo(27, 70, 25.6, 58)
    }
  }
  blob(c, path, buzz ? mix(s.hairS, s.skinS, 0.35) : s.hair, { color: s.hairS, dx: -4, dy: -2 })
  if (curly) {
    // kıvırcık: dış hat boyunca küçük bukleler
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (1.05 + (i / 10) * 0.9)
      blob(c, () => c.arc(52 + Math.cos(a) * 26, 44 + Math.sin(a) * 25, 5.4, 0, Math.PI * 2), s.hair, { color: s.hairS, dx: -1.5, dy: -1 })
    }
  }
  if (buzz) return
  // tepede tepe girdabı ve ondan inen tutam çizgileri; ışık sol üstte
  c.save()
  c.beginPath()
  path()
  c.closePath()
  c.clip()
  curve(c, 55, 29, 50, 26, 49, 31, 1, s.hairS)
  const ends: ReadonlyArray<[number, number]> = long
    ? [[28, 100], [37, 112], [47, 112], [57, 112], [67, 112], [76, 100]]
    : bob
      ? [[30, 80], [40, 84], [52, 85], [64, 84], [74, 80]]
      : [[30, 66], [39, 75], [48, 76], [57, 76], [66, 75], [74, 66]]
  for (const [x, y] of ends) curve(c, 52, 30, x + (x - 52) * 0.15, (30 + y) / 2, x + sw * (y > 90 ? 1 : 0), y, 0.9, s.hairS)
  c.restore()
  hairGloss(c, s, path, 40, 21)
  hairRim(c, s, 70, 22, 81.5, 34, 79, 56)
}

/** arkadan at kuyruğu ya da örgü: tepenin arkasında bağlanır, sırtın ortasına iner */
function backTail(c: Ctx, h: HeadCtx) {
  const { s, sway } = h
  const sw = sway * 1.2
  if (h.s.back === 'tail' || h.s.back === 'hightail') {
    blob(c, () => {
      c.moveTo(47, 46)
      c.bezierCurveTo(42, 64, 44 + sw, 86, 49 + sw * 1.6, 106)
      c.quadraticCurveTo(52 + sw * 1.8, 112, 55 + sw * 1.6, 106)
      c.bezierCurveTo(60 + sw, 86, 62, 64, 57, 46)
    }, s.hair, { color: s.hairS, dx: -2.4, dy: -1 })
    curve(c, 50, 52, 48, 74, 51 + sw * 1.4, 100, 1.6, s.hairL)
    curve(c, 54.6, 54, 56, 76, 53.4 + sw * 1.5, 102, 0.9, s.hairS)
    blob(c, () => c.ellipse(52, 46, 5, 3, 0, 0, Math.PI * 2), '#e0566a')
    return
  }
  // örgü: üç loblu halkalar sırtın ortasında
  for (let i = 0; i < 7; i++) {
    const y = 50 + i * 8
    const x = 52 + sw * (i / 6) * 1.4
    blob(c, () => c.ellipse(x, y, 6 - i * 0.3, 5.2, i % 2 ? 0.45 : -0.45, 0, Math.PI * 2), i % 2 ? s.hairS : s.hair, i % 2 ? undefined : { color: s.hairS, dx: -1.6, dy: -0.8 })
  }
  blob(c, () => c.ellipse(52 + sw * 1.5, 105, 3.6, 3.4, 0, 0, Math.PI * 2), '#e0566a')
  curve(c, 52 + sw * 1.5, 108, 50 + sw * 1.6, 113, 52 + sw * 1.7, 117, 2.6, s.hair)
}

export interface TurnHeadOpts {
  scarf?: string
  scarfS?: string
  acc?: Kit
  /** baş salınımı (nefes, adım) */
  sway?: number
  blink?: boolean
  /** çizgi kalınlığı çarpanı: tam boyda baş küçük çizilir, hat gövdeyle aynı ağırlıkta kalsın */
  line?: number
}

/**
 * Döner sahnenin başı, portre biriminde (fonsuz, omuzsuz; çağıran ölçekler: göz hattı PORTRAIT_HEAD.cy, orta 52).
 * Önden: `behind` arka saç (gövdeden önce), `neck` boyun (atkıdan önce), `head` portre yüzü, saç ve aksesuarlar.
 * Arkadan: `nape` ense, `back` başın arkası (saç kütlesi, kulaklar, at kuyruğu / örgü / topuz, baş aksesuarı aynalı).
 */
export function drawTurnHead(c: Ctx, look: Look, t: number, part: 'behind' | 'neck' | 'head' | 'nape' | 'back', opts: TurnHeadOpts = {}) {
  const kit = withOwnHead(look, opts.acc ?? NO_KIT)
  const s1: Skin = resolveSkin(look, kit.look, opts.scarf, opts.scarfS)
  const s: Skin = ON_HEAD.has(kit.head) && s1.hat && s1.hat !== 'yazma' ? { ...s1, hat: undefined } : s1
  const hc = headCtx(look, s, kit, t, opts.sway ?? 0, !!opts.blink)
  const wasSoft = setSoft(true)
  setShadeBox([-60, -80, 220, 280])
  boost = opts.line ?? 1
  ink(MID_INKW)
  c.save()
  if (part === 'behind') hairBehind(c, hc)
  else if (part === 'neck' || part === 'nape') neckPart(c, hc)
  else if (part === 'head') headPart(c, hc)
  else {
    // başın arkası: kulaklar saçın altından iki yana taşar
    ear(c, s, 27.4)
    c.save()
    c.translate(104, 0)
    c.scale(-1, 1)
    ear(c, s, 27.4)
    c.restore()
    const seat = hc.seat
    c.save()
    if (seat) clipUnderHat(c, PORTRAIT_HEAD, seat)
    backHairMass(c, hc)
    if (s.back === 'tail' || s.back === 'braid' || s.back === 'hightail') backTail(c, hc)
    c.restore()
    if (seat && (s.back === 'bun' || s.back === 'buns')) {
      // başlığın altında topuz enseye iner: arkadan tam ortada görünür
      blob(c, () => c.ellipse(52, 72, 7.4, 6.6, 0, 0, Math.PI * 2), s.hair, { color: s.hairS, dx: -1.8, dy: -1.2 })
      curve(c, 46.6, 72, 52, 67, 57.4, 71.6, 1, s.hairS)
      curve(c, 47.4, 69.6, 49, 67.2, 52.6, 66.6, 1.6, s.hairL)
      blob(c, () => c.ellipse(52, 66.4, 5, 1.6, 0, 0, Math.PI * 2), '#e0566a')
    }
    // topuz, iki yandan örgü, yan örgü: önden çizimleri arkadan da aynı yerde durur (aynalı)
    c.save()
    c.translate(104.4, 0)
    c.scale(-1, 1)
    drawHairTop(c, s.back ?? 'none', PORTRAIT_HEAD, hc.hairAn, s, !!seat)
    const item = () => {
      if (!drawHeadItem(c, kit.head, PORTRAIT_HEAD, { t, moving: false, hair: hc.sway * 0.25, lift: 0 })) headAcc(c, kit.head, hc.sway)
    }
    if (seat) seatHat(c, PORTRAIT_HEAD, seat, item)
    else if (ON_HEAD.has(kit.head)) item()
    c.restore()
  }
  c.restore()
  boost = 1
  setInkWidth(HERO_INKW)
  setSoft(wasSoft)
  setShadeBox(null)
}
