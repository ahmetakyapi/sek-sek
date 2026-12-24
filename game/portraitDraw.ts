/**
 * Portreler: oyundaki karakterin vesikalığı. Yüz, saç, başlık, atkı ve ceket `drawHero`'nun tam ön görünüşüdür (tek kaynak: yandan,
 * üç çeyrekten ve önden aynı kişi); burada yalnız portreye özgü olan durur: kadraj, fon, duruş, canlılık ve büyük boyda kumaş ile saç teli
 * ayrıntısı (`setBust`). Birim: 100 x 119'luk çerçeve (64:76).
 */
import { ON_HEAD, NO_KIT, type AccessoryId, type Kit } from './accessories'
import { drawPortraitBack } from './accessoryDraw'
import { folkBackdrop } from './folk'
import { INK, blob, drawHero, isHeroLook, resolveSkin, setBust, setInkWidth, setShadeBox, setSoft, withOwnHead, type Look, type Pose, type Skin } from './heroDraw'
import type { CharacterId } from './characters'
import type { StockLook } from './types'

type Ctx = CanvasRenderingContext2D

const PORTRAIT_W = 100
const PORTRAIT_H = 119

/** heroDraw'ın varsayılan dış hattı: çizim bitince geri yazılır */
const HERO_INKW = 3.2
/** vesikalıkta hat: büyük boyda ince ve zarif, küçük pulda (40 px) oyundaki kalınlıkta */
const INK_BIG = 2.3
const INK_SMALL = 3.4

export interface PortraitOpts {
  /** Mağazada manzara karttan gelir. */
  transparent?: boolean
  /** oyuncunun seçtiği atkı (lib/extras.ts SCARVES): renk ve gölgesi */
  scarf?: string
  scarfS?: string
  /** Mağaza kombini (game/accessories.ts): baş, yüz, sırt; başa takılan kılığın şapkasının yerine geçer */
  acc?: Kit
  /** yalnız yüz: kare çerçeveye saçın tepesinden çeneye kırpılır (gösterge pulu) */
  face?: boolean
  /** hareketsiz: nefes, salınım ve göz kırpma yok */
  still?: boolean
}

/** Fon: vesikalık perdesi gibi sade; kılığın renklerine karşıt tek ton, ortası aydınlık */
const BACKDROP: Record<CharacterId | StockLook, readonly [string, string]> = {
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
  const [m0, e0] = (BACKDROP as Partial<Record<Look, readonly [string, string]>>)[look] ?? folkBackdrop(look)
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

/** ince eğri: kumaş kıvrımı, sırma, ışık */
function curve(c: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx, cy, x1, y1)
  c.strokeStyle = color
  c.lineWidth = w
  c.lineCap = 'round'
  c.stroke()
}

/** heybe: sol omzun arkasında */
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
  c.lineWidth = 1.6
  c.lineJoin = 'miter'
  c.stroke()
  c.restore()
  curve(c, -0.6, 81.4, 14, 80.4, 28, 82, 1, INK)
  curve(c, 1, 80, 1.4, 78.6, 6, 78.2, 1.6, 'rgba(255,200,170,0.55)')
}

/** pelerin: iki omzun arkasında kalkık yakası */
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

/** Vesikalık duruşu: omuzlar düz, kollar iki yanda; bacaklar kadraja girmez, eşit basar (gövde yana yatmasın) */
const POSE: Pose = { legs: [[0, 0], [0, 0]], arms: [[-9, -3], [9, 3]], ground: true }

/** karakterin göz hattı (boy 100, taban 0): kadraj buna göre kurulur */
const EYE_Y = -86.4
/** çenenin ve boynun göz hattından aşağı payı (yalnız yüz kadrajı) */
const CHIN = 16.4
/** saçın göz hattından tepeye boyu ve başın yarı genişliği; yüksek ya da geniş saç, şapka ve başlık kendi ölçüsünü yazar */
const HEAD_BOX = [19, 17] as const
const HAIR_BOX: Partial<Record<string, readonly [number, number]>> = { bun: [21.4, 17], buns: [20, 17], hightail: [19.4, 20] }
const OWN_BOX: Partial<Record<string, readonly [number, number]>> = { kasket: [20.4, 17], beret: [23, 17], toque: [26, 17], kalpak: [20.6, 17.6], yazma: [19, 17] }
const HAT_BOX: Partial<Record<AccessoryId, readonly [number, number]>> = {
  tavsan: [24.4, 17], asci: [31.2, 21.4], kovboy: [30, 28], bere: [25, 17], hasir: [24.2, 23], fes: [25.4, 17], kece: [27.8, 17], karbere: [26, 17], boynuz: [23.2, 17], gondolcu: [24.2, 23.6], sombrero: [21.8, 27], bambu: [22, 20], ressam: [22.4, 20], yilkulah: [22.2, 20.8], kaptan: [20.2, 19.2], melon: [21, 19.8], bandana: [19, 18], piyango: [20.4, 19], kasket: [20.8, 17], kova: [19, 20],
}

/** başın ve üstündekinin kadrajı: göz hattından yukarı boyu, yarı genişliği */
function boxOf(s: Skin, acc: AccessoryId): readonly [number, number] {
  if (ON_HEAD.has(acc) && HAT_BOX[acc]) return HAT_BOX[acc]
  if (s.hat && (s.hat === 'yazma' || !ON_HEAD.has(acc))) return OWN_BOX[s.hat] ?? HEAD_BOX
  if (s.front === 'messy') return [22.2, 18]
  return HAIR_BOX[s.back ?? 'none'] ?? HEAD_BOX
}

/**
 * Portreyi (w x h) kutusuna çizer: kutuyu doldurur, taban ortalanır. t: saniye (nefes, saç, göz kırpma).
 * Varsayılan olarak fon dahil bütün kutu boyanır. Çerçeveyi çağıran çizer.
 */
export function drawPortrait(c: Ctx, look: Look, w: number, h: number, t: number, opts: PortraitOpts = {}) {
  const kit = withOwnHead(look, opts.acc ?? NO_KIT)
  const s: Skin = resolveSkin(look, kit.look, opts.scarf, opts.scarfS)
  const live = !opts.still
  c.save()
  if (opts.transparent) c.clearRect(0, 0, w, h)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  // büst hep kutunun boyuna sığar; portreden geniş kutuda fon iki yana uzar (boş bant ve kesik baş yok)
  const k = h / PORTRAIT_H
  const side = Math.max(0, (w / k - PORTRAIT_W) / 2)
  c.translate(w / 2, h)
  c.scale(k, k)
  c.translate(-PORTRAIT_W / 2, -PORTRAIT_H)
  if (!opts.transparent) background(c, look, s, side + 0.5)
  const [top, wide] = boxOf(s, kit.head)
  // yalnız yüz: başın tepesinden çenenin altına kare kırpım; büst: göğse dek
  const box = Math.min(w, h) / k
  const f = opts.face ? box / Math.max(top + CHIN + 2, wide * 2 + 1) : Math.min(2.24, 58 / top, 48.5 / wide)
  const y0 = opts.face ? PORTRAIT_H / 2 + ((top - CHIN) / 2) * f : Math.max(6, 50 - top * f) + top * f
  if (kit.back !== 'yok' && !opts.face) {
    // sırt eşyası: omzun arkasından görünen yakın çizimi (kanat ve saz karakterle birlikte çizilir)
    const was = setSoft(true)
    setShadeBox([-60, -80, 220, 280])
    setInkWidth(INK_BIG * 1.5)
    c.save()
    c.translate(0, 4)
    if (kit.back === 'heybe') bagBack(c)
    else if (kit.back === 'pelerin') capeBack(c)
    else if (kit.back !== 'kanat' && kit.back !== 'saz') drawPortraitBack(c, kit.back)
    c.restore()
    setShadeBox(null)
    setSoft(was)
  }
  c.translate(PORTRAIT_W / 2, y0 - EYE_Y * f)
  // canlı: saç ve atkı salınır, göz kırpar, omuzlar nefesle iner kalkar; baş arada hafifçe yana döner (ilk kare tam ön)
  POSE.blink = live && (t + 3.2) % 4.2 > 4.06
  POSE.hair = live ? 0.06 + 0.06 * Math.sin(t * 1.3) : 0
  const px = k * f * 100
  setInkWidth(px < 180 ? INK_SMALL : INK_BIG)
  setBust(true, px > 260)
  drawHero(c, look, POSE, 0, 0, 100 * f, false, live ? t : 0, { acc: kit, scarf: opts.scarf, scarfS: opts.scarfS, yaw: live ? 1 - 0.05 * (1 - Math.cos(t * 0.7)) : 1, part: 'body' })
  setBust(false)
  setInkWidth(HERO_INKW)
  c.restore()
}
