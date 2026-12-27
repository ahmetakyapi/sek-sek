/**
 * Hacimli dönüş (21 Aralık 2026, kullanıcı: "karakter kâğıt gibi durmasın, sağ sol yaparken akıcı olsun").
 *
 * Karakter yandan (aslında yüzü üç çeyrek) çizilir. Dönüşte çizimi yatayda ezmek onu kâğıt gibi gösteriyordu; ayrı bir ön
 * görünüşe atlamak da oranı değiştiriyordu. Burada çizimin kendisi döner: baş bir küre, gövde bir silindir sayılır ve yüzeydeki
 * her nokta (göz, kaş, burun, perçem, fermuar, cep, önlük) o yüzeyin üstünde kayar. Dış hat (siluet) yerinde kalır, içi döner:
 * uzak göz açılır, kulak kenara kaçar, fermuar ortaya gelir. yaw 0 yan, 1 tam ön; tam önde çizim ortasına göre simetriktir,
 * bu yüzden aynalama o anda sıçramadan yapılır.
 *
 * `YawCtx` gerçek tuvalin önünde durur, yalnız yol noktalarını kaydırır; öbür her şey (renk, kırpma, dönüşüm) aynen geçer.
 * Çizim işlevleri (saç, şapka, gözlük, çanta) değişmeden kullanılır. Örnekler kalıcıdır, kare başına nesne ayrılmaz.
 */

/** yüzeyin dönüş eğrisi: birim yarıçapta (-1 arka kenar, 1 ön kenar) yandaki yer -> öndeki yer; artan olmalı */
export interface YawShape {
  from: readonly number[]
  to: readonly number[]
  /** bu yükseklik (birim, merkezden yukarı) aşılınca kayma azalır, `fade` birimde sıfırlanır (başın tepesi yerinde kalır) */
  top?: number
  fade?: number
  /** siluetin dışına taşanların (kuyruk, kasket siperi) önden kısalması: arkada ve önde kalan oran */
  back: number
  front: number
}

/** baş: iki göz (0,24 ve 0,72) ortalanır, yakın kulak ve favori kenara kaçar */
export const HEAD_SHAPE: YawShape = {
  from: [-1, -0.62, -0.38, 0.05, 0.24, 0.5, 0.72, 0.88, 1],
  to: [-1, -0.97, -0.9, -0.52, -0.34, 0, 0.34, 0.6, 1],
  top: 10,
  fade: 18,
  back: 0.35,
  front: 0.3,
}
/** gövde: fermuar (0,5) ortaya, yan cep (-0,35) kenara gelir */
export const TORSO_SHAPE: YawShape = {
  from: [-1, -0.6, -0.1, 0.15, 0.5, 0.72, 1],
  to: [-1, -0.84, -0.52, -0.33, 0, 0.34, 1],
  back: 0.4,
  front: 0.6,
}
/** atkı: sargı gövde gibi döner, arkaya uçan uç önden bakınca kısalıp sarkar */
export const SCARF_SHAPE: YawShape = { ...TORSO_SHAPE, back: 0.12 }

/** düşman (hep yandan çizilir): yüz (0,42 dolayı) ortaya gelir, arka yan toplanır; gövde önden bakınca `CREATURE_WIDE` kadar daralır */
export const CREATURE_SHAPE: YawShape = {
  from: [-1, -0.5, 0, 0.42, 0.75, 1],
  to: [-1, -0.8, -0.42, 0, 0.45, 1],
  back: 0.5,
  front: 0.5,
}
export const CREATURE_WIDE = -0.24
/** boss: çoğu zaten önden bakar, kayma daha azdır; hiçbir yer 0,65'ten çok sıkışmaz ki dış hattı incelmesin */
export const BOSS_SHAPE: YawShape = {
  from: [-1, -0.5, 0.15, 0.6, 1],
  to: [-1, -0.67, -0.09, 0.36, 1],
  back: 0.7,
  front: 0.7,
}
export const BOSS_WIDE = -0.2

/** eğri: u (birim yarıçap) noktasının tam öndeki yeri */
export function warpUnit(s: YawShape, u: number): number {
  if (u <= -1) return -1 + (u + 1) * s.back
  if (u >= 1) return 1 + (u - 1) * s.front
  const { from, to } = s
  let i = 1
  while (from[i] < u) i++
  const k = (u - from[i - 1]) / (from[i] - from[i - 1])
  return to[i - 1] + (to[i] - to[i - 1]) * k
}

type C = CanvasRenderingContext2D

/** başın önden dönüşü: yüzün ortasının en çok kayması (yarıçap payı; 0,5'in altında kalır ki hiçbir hat katlanmasın) ve kürenin boyu */
const AIM = 0.48
const AIM_TALL = 1.55

/** gövdenin `up` birim yukarısındaki yatay kayma: omuzla kalça arasında yay (`bend`, belde tam), kalçanın altında etek savrulması (`hem`) */
export function spineShift(up: number, bend: number, hem: number): number {
  if (up <= 0) return hem * Math.min(1.5, -up / 13)
  const v = up / 28
  return v >= 1 ? 0 : bend * 4 * v * (1 - v)
}

/** dönüşüm yığını: en derin iç içe save (şapka, gözlük) 12'yi geçmez; taşarsa büyür */
class YawCtx {
  private c!: C
  private s: YawShape = HEAD_SHAPE
  private cx = 0
  private cy = 0
  private r = 1
  private k = 0
  private wide = 0
  private bend = 0
  private hem = 0
  private turn = 0
  // çizimin kendi (yerel) uzayından baş/gövde uzayına dönüşüm
  private a = 1
  private b = 0
  private d = 0
  private e = 1
  private tx = 0
  private ty = 0
  private stack: number[] = []
  private sp = 0
  // son eşlenen nokta (nesne ayırmadan iki sayı döndürmek için)
  private px = 0
  private py = 0

  /**
   * (cx, cy) çevresinde `r` yarı genişlikli hacmi `yaw` kadar döndürerek çizmeye başlar. `wide`: önden bakınca genişleme oranı.
   * `bend`: omurganın eğrisi, belde en çok, kalçada ve omuzda sıfır; `hem`: bel altındaki kumaşın kayması (`spineShift`).
   */
  begin(c: C, shape: YawShape, cx: number, cy: number, r: number, yaw: number, wide = 0, bend = 0, hem = 0): C {
    this.bend = bend
    this.hem = hem
    this.turn = 0
    this.c = c
    this.s = shape
    this.cx = cx
    this.cy = cy
    this.r = r
    this.k = yaw
    this.wide = wide * yaw
    this.a = this.e = 1
    this.b = this.d = this.tx = this.ty = 0
    this.sp = 0
    return this as unknown as C
  }

  /**
   * Önden bakan başı iki yana çevirir: `turn` (-1 sola .. 1 sağa) kürenin önündeki her şeyi (yüz, kâkül, toka) o yana kaydırır, dış hat
   * yerinde kalır. Aynalama yoktur: sola bakan baş aynı baştır, tokası ve ayrımı yer değiştirmez.
   */
  aim(c: C, cx: number, cy: number, r: number, turn: number): C {
    this.begin(c, HEAD_SHAPE, cx, cy, r, 0)
    this.turn = turn
    return this as unknown as C
  }

  /** hacim uzayında x'in kaydığı yer */
  private wx(x: number, y: number): number {
    const u = (x - this.cx) / this.r
    if (this.turn) {
      const h = (y - this.cy) / (this.r * AIM_TALL)
      const k = (1 - u * u) * (1 - h * h)
      return u * u < 1 && h * h < 1 ? x + this.turn * AIM * this.r * k : x
    }
    let k = this.k
    if (this.s.top !== undefined) {
      const over = (this.cy - this.s.top - y) / this.s.fade!
      if (over > 0 && u > -1 && u < 1) k *= over >= 1 ? 0 : 1 - over * over
    }
    const v = u + (warpUnit(this.s, u) - u) * k
    return this.cx + v * this.r * (1 + this.wide)
  }

  private map(x: number, y: number) {
    const X = this.a * x + this.d * y + this.tx
    const Y = this.b * x + this.e * y + this.ty
    const dX = this.wx(X, Y) - X + (this.bend || this.hem ? spineShift(this.cy - Y, this.bend, this.hem) : 0)
    const det = this.a * this.e - this.b * this.d || 1
    this.px = x + (this.e * dX) / det
    this.py = y - (this.b * dX) / det
  }

  save() {
    const s = this.stack
    const i = this.sp
    s[i] = this.a
    s[i + 1] = this.b
    s[i + 2] = this.d
    s[i + 3] = this.e
    s[i + 4] = this.tx
    s[i + 5] = this.ty
    this.sp = i + 6
    this.c.save()
  }
  restore() {
    if (this.sp >= 6) {
      const s = this.stack
      const i = (this.sp -= 6)
      this.a = s[i]
      this.b = s[i + 1]
      this.d = s[i + 2]
      this.e = s[i + 3]
      this.tx = s[i + 4]
      this.ty = s[i + 5]
    }
    this.c.restore()
  }
  translate(x: number, y: number) {
    this.tx += this.a * x + this.d * y
    this.ty += this.b * x + this.e * y
    this.c.translate(x, y)
  }
  scale(x: number, y: number) {
    this.a *= x
    this.b *= x
    this.d *= y
    this.e *= y
    this.c.scale(x, y)
  }
  rotate(r: number) {
    const cs = Math.cos(r)
    const sn = Math.sin(r)
    const { a, b, d, e } = this
    this.a = a * cs + d * sn
    this.b = b * cs + e * sn
    this.d = d * cs - a * sn
    this.e = e * cs - b * sn
    this.c.rotate(r)
  }

  getTransform() { return this.c.getTransform() }

  beginPath() { this.c.beginPath() }
  closePath() { this.c.closePath() }
  fill(r?: CanvasFillRule) { if (r) this.c.fill(r); else this.c.fill() }
  stroke() { this.c.stroke() }
  clip(r?: CanvasFillRule) { if (r) this.c.clip(r); else this.c.clip() }
  setLineDash(d: number[]) { this.c.setLineDash(d) }
  createLinearGradient(x0: number, y0: number, x1: number, y1: number) { return this.c.createLinearGradient(x0, y0, x1, y1) }
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) { return this.c.createRadialGradient(x0, y0, r0, x1, y1, r1) }

  moveTo(x: number, y: number) {
    this.map(x, y)
    this.c.moveTo(this.px, this.py)
  }
  lineTo(x: number, y: number) {
    this.map(x, y)
    this.c.lineTo(this.px, this.py)
  }
  quadraticCurveTo(x1: number, y1: number, x: number, y: number) {
    this.map(x1, y1)
    const ax = this.px
    const ay = this.py
    this.map(x, y)
    this.c.quadraticCurveTo(ax, ay, this.px, this.py)
  }
  bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
    this.map(x1, y1)
    const ax = this.px
    const ay = this.py
    this.map(x2, y2)
    const bx = this.px
    const by = this.py
    this.map(x, y)
    this.c.bezierCurveTo(ax, ay, bx, by, this.px, this.py)
  }
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw?: boolean) {
    // yüzeydeki genişlik: elipsin iki yanının kaydığı yerler arası (uzak göz açılır, yandaki daralır)
    const X = this.a * x + this.d * y + this.tx
    const Y = this.b * x + this.e * y + this.ty
    const w = Math.max(0.5, rx * Math.hypot(this.a, this.b))
    const k = (this.wx(X + w, Y) - this.wx(X - w, Y)) / (2 * w)
    const t = rot + Math.atan2(this.b, this.a)
    const cs = Math.cos(t) ** 2
    this.map(x, y)
    this.c.ellipse(this.px, this.py, rx * Math.sqrt(k * k * cs + 1 - cs), ry * Math.sqrt(k * k * (1 - cs) + cs), rot, a0, a1, ccw)
  }
  arc(x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean) {
    this.ellipse(x, y, r, r, 0, a0, a1, ccw)
  }
  rect(x: number, y: number, w: number, h: number) {
    this.moveTo(x, y)
    this.lineTo(x + w, y)
    this.lineTo(x + w, y + h)
    this.lineTo(x, y + h)
    this.c.closePath()
  }
  roundRect(x: number, y: number, w: number, h: number, r?: number | number[]) {
    this.map(x, y + h / 2)
    const ax = this.px
    const oy = this.py - (y + h / 2)
    this.map(x + w, y + h / 2)
    this.c.roundRect(Math.min(ax, this.px), y + oy, Math.abs(this.px - ax), h, r)
  }
  fillRect(x: number, y: number, w: number, h: number) {
    this.map(x, y + h / 2)
    const ax = this.px
    this.map(x + w, y + h / 2)
    this.c.fillRect(ax, y, this.px - ax, h)
  }
  strokeRect(x: number, y: number, w: number, h: number) {
    this.c.beginPath()
    this.rect(x, y, w, h)
    this.c.stroke()
  }

  get fillStyle() { return this.c.fillStyle }
  set fillStyle(v) { this.c.fillStyle = v }
  get strokeStyle() { return this.c.strokeStyle }
  set strokeStyle(v) { this.c.strokeStyle = v }
  get lineWidth() { return this.c.lineWidth }
  set lineWidth(v) { this.c.lineWidth = v }
  get lineCap() { return this.c.lineCap }
  set lineCap(v) { this.c.lineCap = v }
  get lineJoin() { return this.c.lineJoin }
  set lineJoin(v) { this.c.lineJoin = v }
  get globalAlpha() { return this.c.globalAlpha }
  set globalAlpha(v) { this.c.globalAlpha = v }
}

export const newYawCtx = () => new YawCtx()
