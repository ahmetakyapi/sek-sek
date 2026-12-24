/**
 * Atmosfer: "el boyaması, sıcak, sinematik" ışık katmanı (25 Kasım 2026, kullanıcı isteği).
 *
 * Dünyanın üstüne, yazıların altına üç şey biner:
 *  1. Işık haritası: düşük çözünürlükte (dünya tamponu boyunda) güneş parlaması, süzülen huzmeler, ufuk ışıltısı;
 *     ana tuvale yumuşak büyütmeyle ve `screen` karışımıyla tek kez basılır (kare başına tek tam ekran karışım).
 *  2. Renk tonu: şehrin ışık renginde ılık ton (`warmTint`, ışık haritasının altında) + gölge renginde vinyet (köşeler ve alt kenar ağırlaşır).
 *  3. Süzülen şeyler: yaprak, taç yaprağı, kar, toz zerresi, ateş böceği; üç derinlikte, ekran çözünürlüğünde,
 *     önceden çizilmiş küçük imgelerle (kare başına yol çizimi yok). En öndekiler büyük ve bulanıktır (alan derinliği).
 *
 * Her şey saate bağlıdır (kare hızından bağımsız); rastgelelik yalnız kurulurken, tohumlu.
 */
import { layerGround, rng, type CityStyle } from './art'
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D
type Kind = 'leaf' | 'petal' | 'snow' | 'mote' | 'firefly'

export interface Mood {
  /** ana ışığın rengi (güneş, ufuk ışıltısı, renk tonu) */
  key: [number, number, number]
  /** gölge rengi (vinyet, alt kenar) */
  shade: [number, number, number]
  /** güneşin ekrandaki yeri (oran); güneşsiz şehirde gökten yayılan ışık */
  sun: { x: number; y: number } | null
  /** ışığın gücü 0..1 */
  power: number
  /** süzülenlerin türü (yağmur ve fırtına kendi çizimini korur, burada ek olarak toz) */
  drift: Kind[]
}

function hex(h: string): [number, number, number] {
  const m = h.match(/^#?([0-9a-f]{6})$/i)
  if (!m) {
    const n = h.match(/\d+(\.\d+)?/g)
    return n ? [Number(n[0]), Number(n[1]), Number(n[2])] : [255, 230, 190]
  }
  const v = parseInt(m[1], 16)
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
}

const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
]
const rgba = (c: [number, number, number], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`

/** Şehrin paletinden ışık: altın saat sıcaklığı, gölgede mor-kahve; kar ve yağmurda serin ve kısık. */
export function moodOf(s: CityStyle): Mood {
  const golden: [number, number, number] = [255, 196, 120]
  const horizon = hex(s.sky[2])
  const top = hex(s.sky[0])
  const sunCol = s.sun ? hex(s.sun.color) : horizon
  const cold = s.weather === 'snow' || s.weather === 'storm'
  const wet = s.weather === 'rain'
  const key = cold ? mix(sunCol, [230, 236, 255], 0.5) : wet ? mix(horizon, golden, 0.25) : mix(sunCol, golden, 0.55)
  const shade = mix(top, [40, 22, 48], 0.6)
  const drift: Kind[] =
    s.weather === 'snow' || s.weather === 'storm'
      ? ['snow', 'mote']
      : s.weather === 'petals'
        ? ['petal', 'mote']
        : s.weather === 'leaves'
          ? ['leaf', 'mote']
          : s.weather === 'rain'
            ? ['mote']
            : s.weather === 'gulls'
              ? ['mote', 'leaf']
              : ['mote', 'mote', 'leaf']
  return {
    key,
    shade,
    sun: s.sun ? { x: s.sun.x, y: 0.12 + s.sun.y * 0.3 } : null,
    power: cold ? 0.55 : wet ? 0.35 : 1,
    drift,
  }
}

const TINT_A = 0.02
/**
 * Zengin kademenin ılık tonu. Eskiden ana tuvale her karede ayrı bir tam ekran `soft-light` dolguydu: karışım hedefi okur,
 * 2,6 milyon pikselde karenin altıda birini tutuyordu (22 Aralık 2026 ölçümü). Etkisi en çok 7/255 kadar bir eğridir; en küçük
 * kareler doğrusu ışık haritasına bir kez serilen çok saydam bir renktir (eğriden sapma ortalama 2/255, en çok 4/255).
 */
export function warmTint(m: Mood) {
  const a = 0.12 * (0.6 + 0.4 * m.power)
  const N = 32
  const c = m.key.map((v) => {
    const s = v / 255
    let sum = 0
    for (let i = 0; i < N; i++) {
      const d = (i + 0.5) / N
      const bent = s <= 0.5 ? (1 - 2 * s) * d * (d - 1) : (2 * s - 1) * ((d <= 0.25 ? ((16 * d - 12) * d + 4) * d : Math.sqrt(d)) - d)
      sum += a * bent + TINT_A * d
    }
    return Math.round(Math.max(0, Math.min(255, (sum / N / TINT_A) * 255)))
  }) as [number, number, number]
  return rgba(c, TINT_A)
}

/** Adın tamamı kullanılır. Aynı harfle başlayan eşit uzunlukta iki şehir aynı manzarayı paylaşmaz. */
function citySeed(city: CityKey, seed: number) {
  for (let i = 0; i < city.length; i++) seed = (Math.imul(seed, 31) + city.charCodeAt(i)) | 0
  return seed
}

interface Mite {
  kind: Kind
  /** derinlik 0 uzak, 1 orta, 2 ön (büyük, bulanık) */
  z: number
  x: number
  y: number
  phase: number
  speed: number
  spin: number
  hue: number
}

/** Süzülenlerin yer değiştirmesi (CSS pikseli). Yalnız sabit hız zamanla çarpılır.
 * Esinti sınırlı kalır, uzun koşuda yapraklar hızlanıp ekranı taramaz. */
export function driftAt(kind: Kind, t: number, m: { phase: number; speed: number }, out = { dx: 0, dy: 0 }) {
  const p = m.phase + t
  switch (kind) {
    case 'leaf':
      out.dx = 18 * m.speed * t + Math.sin(p * 1.1) * 12
      out.dy = 14 * m.speed * t + Math.cos(p * 1.7) * 3.5
      break
    case 'petal':
      out.dx = 14 * m.speed * t + Math.sin(p * 1.6) * 7
      out.dy = 10 * m.speed * t + Math.cos(p * 1.2) * 4
      break
    case 'snow':
      out.dx = Math.sin(p * 0.9) * 10
      out.dy = 16 * m.speed * t
      break
    case 'firefly':
      out.dx = Math.sin(p * 0.7) * 10
      out.dy = Math.cos(p * 0.9) * 8
      break
    default:
      out.dx = 4 * m.speed * t + Math.sin(p * 0.5) * 6
      out.dy = Math.sin(t * 0.6 + m.phase) * 10
  }
  return out
}

/** Güneş, ufuk ve huzme katının tazelenme aralığı (sn): huzme bu sürede 0,4 pikselden az döner, parlaklığı 1/255'ten az oynar */
const GLOW_EVERY = 0.25
/** fener halesinin yarıçapı (dünya pikseli) */
const LAMP_R = 34

/** Fener halesi tam güçte; kare başına yalnız saydamlığı değişir */
function lampSprite() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = LAMP_R * 2
  const c = cv.getContext('2d')!
  const g = c.createRadialGradient(LAMP_R, LAMP_R, 0, LAMP_R, LAMP_R, LAMP_R)
  g.addColorStop(0, 'rgb(255,200,110)')
  g.addColorStop(0.3, 'rgba(255,170,80,0.35)')
  g.addColorStop(1, 'rgba(255,150,60,0)')
  c.fillStyle = g
  c.fillRect(0, 0, LAMP_R * 2, LAMP_R * 2)
  return cv
}

const LEAF_COLORS = ['#e8742a', '#d8452a', '#f0a830', '#b8582a', '#e8c040']
const PETAL_COLORS = ['#ffe0ea', '#ffc8d8', '#fff4f4', '#ffd2a8']

/** world px over which a flake fades before it reaches an indoor wall */
const FADE = 14

export class Atmosphere {
  private lightCv: HTMLCanvasElement
  private l: Ctx
  private mites: Mite[] = []
  private sprites = new Map<string, HTMLCanvasElement>()
  private drift = { dx: 0, dy: 0 }

  readonly mood: Mood
  /** zengin kademenin ılık tonu, ışık haritasının altına serilir (`warmTint`) */
  private readonly tint: string

  constructor(city: CityKey, style: CityStyle) {
    this.mood = moodOf(style)
    this.tint = warmTint(this.mood)
    this.lightCv = document.createElement('canvas')
    this.l = this.lightCv.getContext('2d')!
    const r = rng(citySeed(city, 977))
    for (let i = 0; i < 46; i++) {
      const z = i < 22 ? 0 : i < 40 ? 1 : 2
      this.mites.push({
        kind: this.mood.drift[Math.floor(r() * this.mood.drift.length)],
        z,
        x: r(),
        y: r(),
        phase: r() * 20,
        speed: 0.6 + r() * 0.8,
        spin: (r() - 0.5) * 3,
        hue: Math.floor(r() * 5),
      })
    }
  }

  /** küçük önceden çizilmiş imge: yumuşak ışık zerresi, yaprak, taç yaprağı, kar tanesi */
  private sprite(kind: Kind, hue: number, size: number, blur: number): HTMLCanvasElement {
    const key = `${kind}:${hue}:${size}:${blur}`
    let cv = this.sprites.get(key)
    if (cv) return cv
    const pad = Math.ceil(blur * 2) + 2
    const S = size * 2 + pad * 2
    cv = document.createElement('canvas')
    cv.width = cv.height = S
    const c = cv.getContext('2d')!
    if (blur > 0) c.filter = `blur(${blur}px)`
    c.translate(S / 2, S / 2)
    if (kind === 'mote' || kind === 'firefly') {
      const col = kind === 'firefly' ? [255, 236, 140] : this.mood.key
      const g = c.createRadialGradient(0, 0, 0, 0, 0, size)
      g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0.95)`)
      g.addColorStop(0.35, `rgba(${col[0]},${col[1]},${col[2]},0.45)`)
      g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`)
      c.fillStyle = g
      c.beginPath()
      c.arc(0, 0, size, 0, Math.PI * 2)
      c.fill()
    } else if (kind === 'snow') {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, size)
      g.addColorStop(0, 'rgba(255,255,255,0.95)')
      g.addColorStop(0.6, 'rgba(240,246,255,0.7)')
      g.addColorStop(1, 'rgba(240,246,255,0)')
      c.fillStyle = g
      c.beginPath()
      c.arc(0, 0, size, 0, Math.PI * 2)
      c.fill()
    } else {
      // yaprak / taç yaprağı: iki tonlu, ortası damarlı, sol üstten ışık
      const base = kind === 'leaf' ? LEAF_COLORS[hue % LEAF_COLORS.length] : PETAL_COLORS[hue % PETAL_COLORS.length]
      c.fillStyle = base
      c.beginPath()
      c.moveTo(-size, 0)
      c.quadraticCurveTo(-size * 0.2, -size * (kind === 'leaf' ? 0.62 : 0.8), size, 0)
      c.quadraticCurveTo(-size * 0.2, size * (kind === 'leaf' ? 0.62 : 0.8), -size, 0)
      c.fill()
      c.fillStyle = 'rgba(255,255,255,0.28)'
      c.beginPath()
      c.moveTo(-size * 0.8, -size * 0.05)
      c.quadraticCurveTo(-size * 0.1, -size * 0.5, size * 0.8, -size * 0.05)
      c.quadraticCurveTo(0, -size * 0.12, -size * 0.8, -size * 0.05)
      c.fill()
      if (kind === 'leaf') {
        c.strokeStyle = 'rgba(80,30,10,0.45)'
        c.lineWidth = Math.max(1, size * 0.08)
        c.beginPath()
        c.moveTo(-size * 0.9, 0)
        c.lineTo(size * 0.85, 0)
        c.stroke()
      }
    }
    this.sprites.set(key, cv)
    return cv
  }

  /**
   * Işık, renk tonu ve vinyet düşük çözünürlüklü tek bir örtüde (dünya tamponu boyunda) birleşir (`light`), sonra
   * `overlay` ile tek seferde basılır. Ayrı ayrı `screen`, `soft-light`, `multiply` ve vinyet geçişleri tam
   * çözünürlükte kare başına ~30 ms tutuyordu (verify-perf, yazılımla çizen tarayıcı).
   */
  light(vw: number, vh: number, t: number, night: number, lamps: number[], fx = vw / 2, fy = vh * 0.45, rich = false) {
    const m = this.mood
    const L = this.lightCv
    if (L.width !== vw || L.height !== vh) {
      L.width = vw
      L.height = vh
    }
    const l = this.l
    l.clearRect(0, 0, vw, vh)
    const p = m.power * (1 - night * 0.7)
    // gölge: vinyet (köşeler), gölge renginde. Vinyetin merkezi oyuncuya doğru kayar (`fx`, `fy`; yarı yolda, 13 Aralık 2026,
    // kullanıcı: karakter ön plana çıksın): göz kadrajda önce karaktere gider, kenarlar onun çevresinde kararır
    const vx = vw / 2 + (Math.min(vw * 0.8, Math.max(vw * 0.2, fx)) - vw / 2) * 0.5
    const vy = vh * 0.45 + (Math.min(vh * 0.8, Math.max(vh * 0.2, fy)) - vh * 0.45) * 0.5
    const [ox, oy] = this.shadeSprite(vw, vh, rich)
    l.drawImage(this.shade.cv, Math.round(vx - ox), Math.round(vy - oy))
    const g = this.glow
    if (g.cv.width !== vw || g.cv.height !== vh || t < g.at || t - g.at >= GLOW_EVERY || Math.abs(p - g.p) > 0.01) {
      g.at = t
      g.p = p
      this.paintGlow(vw, vh, t, p)
    }
    l.drawImage(g.cv, 0, 0)
    // fenerler: sıcak, yumuşak hale (videodaki fener ışığı gibi); gece ve gölgeli şehirde daha belirgin
    const lampA = 0.32 + night * 0.3 + (1 - m.power) * 0.2
    for (let i = 0; i < lamps.length; i += 2) {
      const flick = 0.92 + 0.08 * Math.sin(t * 7.3 + i * 1.7) * Math.sin(t * 3.1 + i)
      l.globalAlpha = lampA * flick
      l.drawImage((this.lamp ??= lampSprite()), lamps[i] - LAMP_R, lamps[i + 1] - LAMP_R)
    }
    l.globalAlpha = 1
  }

  // Işık haritasının hazır parçaları (22 Aralık 2026, profil): karede 10-12 gradyan kurmak akıcı kademede karenin dörtte biriydi.
  private shade = { cv: document.createElement('canvas'), key: '' }
  private glow = { cv: document.createElement('canvas'), at: Infinity, p: -1 }
  private lamp: HTMLCanvasElement | null = null

  /** Vinyet, merkezinin gezdiği pay kadar geniş bir tuvalde bir kez boyanır, her kare kaydırılıp basılır; merkezin tuvaldeki yerini döndürür */
  private shadeSprite(vw: number, vh: number, rich: boolean): [number, number] {
    const { cv } = this.shade
    // merkez ekranın %35-65'i (yatay) ve %32,5-62,5'i (dikey) arasında gezer; +1: yuvarlama payı
    const ox = Math.ceil(vw * 0.65) + 1
    const oy = Math.ceil(vh * 0.625) + 1
    const key = `${vw}:${vh}:${rich}`
    if (this.shade.key !== key) {
      this.shade.key = key
      cv.width = ox * 2
      cv.height = oy + Math.ceil(vh * 0.675) + 1
      const c = cv.getContext('2d')!
      if (rich) {
        c.fillStyle = this.tint
        c.fillRect(0, 0, cv.width, cv.height)
      }
      const vg = c.createRadialGradient(ox, oy, vh * 0.33, ox, oy, Math.max(vw, vh) * 0.78)
      vg.addColorStop(0, rgba(this.mood.shade, 0))
      vg.addColorStop(1, rgba(this.mood.shade, 0.38))
      c.fillStyle = vg
      c.fillRect(0, 0, cv.width, cv.height)
    }
    return [ox, oy]
  }

  /** Yavaş değişen ışık: alt kenar ağırlığı, güneş parlaması, ufkun ılıklığı ve huzmeler (`GLOW_EVERY` saniyede bir) */
  private paintGlow(vw: number, vh: number, t: number, p: number) {
    const m = this.mood
    const { cv } = this.glow
    if (cv.width !== vw || cv.height !== vh) {
      cv.width = vw
      cv.height = vh
    }
    const l = cv.getContext('2d')!
    l.clearRect(0, 0, vw, vh)
    const sx = (m.sun?.x ?? 0.5) * vw
    const sy = (m.sun?.y ?? -0.1) * vh
    const bot = l.createLinearGradient(0, vh * 0.55, 0, vh)
    bot.addColorStop(0, rgba(m.shade, 0))
    bot.addColorStop(1, rgba(m.shade, 0.3))
    l.fillStyle = bot
    l.fillRect(0, vh * 0.55, vw, vh * 0.45)
    // ışık gölgenin üstüne biner
    const R = vw * (m.sun ? 0.55 : 0.8)
    const g = l.createRadialGradient(sx, sy, 0, sx, sy, R)
    g.addColorStop(0, rgba(m.key, 0.22 * p))
    g.addColorStop(0.25, rgba(m.key, 0.07 * p))
    g.addColorStop(1, rgba(m.key, 0))
    l.fillStyle = g
    l.fillRect(0, 0, vw, vh)
    // genel ılık ton: ekranın üstü ışık renginde hafifçe ısınır
    const warm = l.createLinearGradient(0, 0, 0, vh * 0.6)
    warm.addColorStop(0, rgba(m.key, 0.05 * (0.5 + 0.5 * p)))
    warm.addColorStop(1, rgba(m.key, 0))
    l.fillStyle = warm
    l.fillRect(0, 0, vw, vh * 0.6)
    if (m.sun) {
      for (let i = 0; i < 6; i++) {
        const a = -0.75 + i * 0.3 + Math.sin(t * 0.11 + i * 1.7) * 0.04
        const wdt = 0.045 + (i % 3) * 0.02
        const len = vh * 1.6
        const breath = 0.5 + 0.5 * Math.sin(t * 0.23 + i * 2.1)
        const ex = sx + Math.sin(a) * len
        const ey = sy + Math.cos(a) * len
        const lg = l.createLinearGradient(sx, sy, ex, ey)
        lg.addColorStop(0, rgba(m.key, (0.05 + 0.04 * breath) * p))
        lg.addColorStop(0.55, rgba(m.key, 0.02 * breath * p))
        lg.addColorStop(1, rgba(m.key, 0))
        l.fillStyle = lg
        l.beginPath()
        l.moveTo(sx, sy)
        l.lineTo(sx + Math.sin(a - wdt) * len, sy + Math.cos(a - wdt) * len)
        l.lineTo(sx + Math.sin(a + wdt) * len, sy + Math.cos(a + wdt) * len)
        l.closePath()
        l.fill()
      }
    }
  }

  /**
   * Işık örtüsünü zengin kademede ana tuvale yumuşak büyütüp basar. Tek tam ekran geçiş: ılık ton haritanın içindedir
   * (`warmTint`). Temel kademe haritayı (`map`) kendi basar.
   */
  overlay(c: Ctx, W: number, H: number) {
    const L = this.lightCv
    c.save()
    c.imageSmoothingEnabled = true
    c.imageSmoothingQuality = 'low'
    c.drawImage(L, 0, 0, L.width, L.height, 0, 0, W, H)
    c.restore()
  }

  /** son kurulan ışık haritası (dünya pikseli) */
  get map() {
    return this.lightCv
  }

  /**
   * Önde süzülenler (ana tuval, cihaz pikseli; temel kademede yalnız orta derinlik); zengin kademede (`rich`) ek olarak en uzak ve en yakın katman, ışık zerrelerinin
   * parlayan (`lighter`) karışımı. (Alt kenardaki koyu ön plan otları 26 Kasım 2026'da kaldırıldı: taşın üstünde gereksiz
   * leke gibi duruyordu.) `shelter`: dünya noktasının en yakın kapalı odaya uzaklığı; süzülen, duvara değmeden söner.
   */
  front(c: Ctx, W: number, H: number, t: number, camX: number, camY: number, scale: number, dpr: number, night: number, rich: boolean, shelter?: (x: number, y: number) => number) {
    // süzülenler: üç derinlik; ekranın etrafında sarılır, kamerayla derinliğine göre kayar
    const css = dpr
    // kameradan hızlı kayan şey göz ucunda baş döndürür: en yakın katman bile dünyadan hızlı değil
    const par = [0.2, 0.45, 0.85]
    const sizes = [3, 5, 11]
    const blurs = [0, 1, 4]
    const alphas = [0.55, 0.8, 0.55]
    for (const mt of this.mites) {
      if ((mt.kind === 'firefly' && night < 0.3) || (!rich && mt.z !== 1)) continue
      const d = driftAt(mt.kind, t, mt, this.drift)
      const span = W + 80 * css
      const spanY = H + 80 * css
      const ox = mt.x * span + d.dx * css - camX * scale * par[mt.z] * 0.35
      const oy = mt.y * spanY + d.dy * css - camY * scale * par[mt.z] * 0.25
      const px = (((ox % span) + span) % span) - 40 * css
      const py = (((oy % spanY) + spanY) % spanY) - 40 * css
      const size = Math.round(sizes[mt.z] * css * (mt.kind === 'mote' ? 1.4 : 1))
      const open = shelter ? Math.min(1, (shelter(px / scale + camX, py / scale + camY) - size / scale) / FADE) : 1
      if (open <= 0) continue
      const img = this.sprite(mt.kind, mt.hue, size, Math.round(blurs[mt.z] * css))
      const twinkle = mt.kind === 'mote' ? 0.55 + 0.45 * Math.sin(t * 1.3 + mt.phase * 3) : 1
      c.globalAlpha = alphas[mt.z] * twinkle * open
      if (mt.kind === 'leaf' || mt.kind === 'petal') {
        // takla atarken incelir (yaprak döner); dönüş matrisi doğrudan kurulur (save/restore yok)
        const ang = t * mt.spin + mt.phase
        const flip = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + Math.abs(mt.spin) * 0.4) + mt.phase))
        const co = Math.cos(ang)
        const si = Math.sin(ang)
        c.setTransform(co, si, -si * flip, co * flip, px, py)
        c.drawImage(img, -img.width / 2, -img.height / 2)
        c.setTransform(1, 0, 0, 1, 0, 0)
      } else {
        if (rich && mt.kind === 'mote') c.globalCompositeOperation = 'lighter'
        c.drawImage(img, px - img.width / 2, py - img.height / 2)
        c.globalCompositeOperation = 'source-over'
      }
    }
    c.globalAlpha = 1
  }
}

/**
 * Piksel resmi k katına (2 ya da 3) büyütüp hedef tuvale yazar: Scale2x / Scale3x kenar kuralı çapraz basamakları yuvarlar,
 * düz renkli şekiller keskin kalır (bulanık büyütme değil). Sokak süsü imgeleri bununla büyütülür (`render.ts` prop).
 */
/** İki piksel aynı renk sayılır mı: dokulu (benekli, geçişli) piksel resimde birebir eşitlik kenarı yuvarlatamaz */
function near(a: number, b: number): boolean {
  if (a === b) return true
  const aa = a >>> 24
  const ab = b >>> 24
  if (aa < 8 || ab < 8) return aa < 8 && ab < 8
  const d = Math.abs((a & 255) - (b & 255)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs(((a >> 16) & 255) - ((b >> 16) & 255)) + Math.abs(aa - ab)
  return d < 56
}

export function upscaleInto(s: Uint32Array, W: number, H: number, k: number, wrap: boolean, out: HTMLCanvasElement) {
  if (out.width !== W * k) out.width = W * k
  if (out.height !== H * k) out.height = H * k
  const oc = out.getContext('2d')!
  const img = oc.createImageData(W * k, H * k)
  const o = new Uint32Array(img.data.buffer)
  const OW = W * k
  for (let y = 0; y < H; y++) {
    const yu = y > 0 ? y - 1 : y
    const yd = y < H - 1 ? y + 1 : y
    for (let x = 0; x < W; x++) {
      const xl = x > 0 ? x - 1 : wrap ? W - 1 : x
      const xr = x < W - 1 ? x + 1 : wrap ? 0 : x
      const E = s[y * W + x]
      const B = s[yu * W + x]
      const D = s[y * W + xl]
      const F = s[y * W + xr]
      const Hh = s[yd * W + x]
      const p = y * k * OW + x * k
      if (k === 2) {
        const ok = !near(B, Hh) && !near(D, F)
        o[p] = ok && near(D, B) ? D : E
        o[p + 1] = ok && near(B, F) ? F : E
        o[p + OW] = ok && near(D, Hh) ? D : E
        o[p + OW + 1] = ok && near(Hh, F) ? F : E
        continue
      }
      let e0 = E
      let e1 = E
      let e2 = E
      let e3 = E
      let e5 = E
      let e6 = E
      let e7 = E
      let e8 = E
      if (!near(B, Hh) && !near(D, F)) {
        const A = s[yu * W + xl]
        const C = s[yu * W + xr]
        const G = s[yd * W + xl]
        const I = s[yd * W + xr]
        if (near(D, B)) e0 = D
        if ((near(D, B) && !near(E, C)) || (near(B, F) && !near(E, A))) e1 = B
        if (near(B, F)) e2 = F
        if ((near(D, B) && !near(E, G)) || (near(D, Hh) && !near(E, A))) e3 = D
        if ((near(B, F) && !near(E, I)) || (near(Hh, F) && !near(E, C))) e5 = F
        if (near(D, Hh)) e6 = D
        if ((near(D, Hh) && !near(E, I)) || (near(Hh, F) && !near(E, G))) e7 = Hh
        if (near(Hh, F)) e8 = F
      }
      o[p] = e0
      o[p + 1] = e1
      o[p + 2] = e2
      o[p + OW] = e3
      o[p + OW + 1] = E
      o[p + OW + 2] = e5
      o[p + 2 * OW] = e6
      o[p + 2 * OW + 1] = e7
      o[p + 2 * OW + 2] = e8
    }
  }
  oc.putImageData(img, 0, 0)
}

/** katmanın ortalama renk canlılığı (en parlak ile en koyu kanalın farkı) ve parlaklık dalgası için bütçe: uzak, orta, yakın */
const CALM_CHROMA = [96, 78, 60]
const CALM_WAVE = 44

/**
 * Manzara oynanışın önüne geçmez (22 Aralık 2026, kullanıcı: "karakter zeminlerde daha belirgin olmalı, arka plan oynanışın önüne
 * geçmesin ama çok da güzel dursun"). Boyanmış katmanın ölçüsü bütçeyi aşıyorsa yalnız aşan kısım kısılır; sakin katman hiç değişmez.
 * `depth` 0 uzak … 1 yakın: oyuncuya en yakın katmanın bütçesi en dar. Dönen sayılar renk ve parlaklık dalgası çarpanıdır.
 */
export function calmLayer(chroma: number, wave: number, depth: number): [number, number] {
  const budget = CALM_CHROMA[Math.round(depth * 2)]
  const ease = (v: number, max: number, keep: number) => (v <= max ? 1 : (max + (v - max) * keep) / v)
  return [ease(chroma, budget, 0.35), ease(wave, CALM_WAVE, 0.5)]
}

/**
 * Arka plan katmanına boya hacmi verir (katman başına bir kez, şehir yüklenirken): güneşe bakan üst kenarlar ışık
 * renginde yanar (kenar ışığı), şekiller yukarıda ılık, aşağıda gölge renginde koyulaşır, yüzeye ince fırça
 * dokusu düşer. `depth` 0 uzak (soluk, pus) … 1 yakın (koyu, doygun).
 */
export function paintLayer(cv: HTMLCanvasElement, mood: Mood, depth: number, seed: number, sc = 1) {
  const c = cv.getContext('2d')!
  const W = cv.width
  const H = cv.height
  const img = c.getImageData(0, 0, W, H)
  const d = img.data
  const [kr, kg, kb] = mood.key
  const [sr, sg, sb] = mood.shade
  const rim = 0.5 - depth * 0.15
  // aerial perspective: far and middle layers drift toward the light of the sky, thickest near their base (the horizon); the near layer only gets a light, even veil (`softenLayer`)
  const hr = kr + (255 - kr) * 0.4
  const hg = kg + (255 - kg) * 0.4
  const hb = kb + (255 - kb) * 0.4
  const hazeK = Math.max(0, 1 - depth * 1.6) * 0.15
  const r = rng(seed)
  // fırça dokusu: 3x2'lik lekeler (yatay fırça darbesi gibi), tohumlu
  const grain = new Float32Array(Math.ceil(W / 3) * Math.ceil(H / 2))
  for (let i = 0; i < grain.length; i++) grain[i] = (r() - 0.5) * (0.07 + depth * 0.03)
  const gw = Math.ceil(W / 3)
  let chroma = 0
  let light = 0
  let light2 = 0
  let count = 0
  // her sütunda şeklin tepesini bul: gölgelenme şeklin kendi boyuna göre (tepede ışık, dipte gölge)
  const ground = layerGround.get(cv)
  for (let x = 0; x < W; x++) {
    let top = -1
    const floor = ground ? Math.round(ground(x / sc) * sc) : H
    for (let y = 0; y < H; y++) {
      const k = (y * W + x) * 4
      if (d[k + 3] === 0) {
        top = -1
        continue
      }
      // yarı saydam şeridin (kuzey ışığı, duman) altındaki dolu şekil kendi tepesinden gölgelenir, yoksa dağda dikey iz kalır
      if (top < 0 || (d[k + 3] > 200 && d[k + 3 - W * 4] < 128)) top = y
      const from = y - top
      let R = d[k]
      let G = d[k + 1]
      let B = d[k + 2]
      // kenar ışığı: üstteki iki piksel
      if (from < 2 * sc) {
        const a = from < sc ? rim : rim * 0.45
        R += (kr - R) * a
        G += (kg - G) * a
        B += (kb - B) * a
      }
      // dikey hacim: tepeden 40 piksel boyunca ılık, ötesi gölgeye doğru
      const v = Math.min(1, (y >= floor && top < floor ? y - floor : from) / (60 * sc))
      const warm = (1 - v) * 0.12
      const cool = v * (0.18 + depth * 0.12)
      R += (kr - R) * warm + (sr - R) * cool
      G += (kg - G) * warm + (sg - G) * cool
      B += (kb - B) * warm + (sb - B) * cool
      // doygunluk: boya pigmenti gibi canlı (uzak plan daha az)
      const L = R * 0.3 + G * 0.59 + B * 0.11
      const sat = 1.45 + depth * 0.15
      // kontrast: orta tondan uzaklaşır (pus hissi kalkar, renkler net)
      const con = 1.1 + depth * 0.06
      R = 128 + (L + (R - L) * sat - 128) * con
      G = 128 + (L + (G - L) * sat - 128) * con
      B = 128 + (L + (B - L) * sat - 128) * con
      if (hazeK > 0) {
        const hz = hazeK * (0.3 + 0.7 * (y / H) * (y / H))
        R += (hr - R) * hz
        G += (hg - G) * hz
        B += (hb - B) * hz
      }
      const n = 1 + grain[Math.floor(y / 2) * gw + Math.floor(x / 3)]
      d[k] = Math.max(0, Math.min(255, R * n))
      d[k + 1] = Math.max(0, Math.min(255, G * n))
      d[k + 2] = Math.max(0, Math.min(255, B * n))
      if ((x + y) % 4) continue
      const l = d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11
      chroma += Math.max(d[k], d[k + 1], d[k + 2]) - Math.min(d[k], d[k + 1], d[k + 2])
      light += l
      light2 += l * l
      count++
    }
  }
  if (count) {
    const mean = light / count
    const [ck, wk] = calmLayer(chroma / count, Math.sqrt(Math.max(0, light2 / count - mean * mean)), depth)
    if (ck < 1 || wk < 1)
      for (let k = 0; k < d.length; k += 4) {
        if (d[k + 3] === 0) continue
        const l = d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11
        const to = mean + (l - mean) * wk
        for (let j = k; j < k + 3; j++) d[j] = to + (d[j] - l) * ck
      }
  }
  c.putImageData(img, 0, 0)
  // komşu evleri ayrı renkli, sık katman (Porto, Valparaíso) biraz daha yumuşar ve havaya karışır; sakin katman ayrıntısını korur
  const busy = Math.max(0, Math.min(1, (busyness(d, W, H, Math.round(8 * sc)) - 10 - depth * 14) / 18))
  const air = 0.08 + depth * 0.1 + busy * 0.2
  softenLayer(cv, `rgba(${Math.round(hr)},${Math.round(hg)},${Math.round(hb)},${air.toFixed(2)})`, 0.3 + depth * 0.25 + busy * 0.25, sc)
}

/** Katmanın kalabalığı: dolu piksellerin 8 dünya pikseli sağındakiyle ortalama renk farkı (renkli evler yan yana dizildikçe büyür) */
function busyness(d: Uint8ClampedArray, W: number, H: number, step: number): number {
  let sum = 0
  let n = 0
  for (let y = 0; y < H; y += 4)
    for (let x = y % 8; x + step < W; x += 8) {
      const a = (y * W + x) * 4
      const b = a + step * 4
      if (d[a + 3] < 200 || d[b + 3] < 200) continue
      sum += (Math.abs(d[a] - d[b]) + Math.abs(d[a + 1] - d[b + 1]) + Math.abs(d[a + 2] - d[b + 2])) / 3
      n++
    }
  return n ? sum / n : 0
}

/**
 * Resimli şehirdeki geri çekilme çizim şehrinde de var (24 Aralık 2026: Edinburgh ve Bergen'in pencereleri yolcuyla aynı ağırlıkta
 * duruyordu): şeklin İÇİNDEKİ ince ayrıntı (pencere, kapı) yumuşar ve üstüne açık hava düşer, dış hat keskin kalır (`source-atop`).
 */
function softenLayer(cv: HTMLCanvasElement, air: string, soft: number, sc: number) {
  const small = document.createElement('canvas')
  small.width = Math.max(1, Math.round(cv.width / (4 * sc)))
  small.height = Math.max(1, Math.round(cv.height / (4 * sc)))
  const g = small.getContext('2d')!
  g.imageSmoothingQuality = 'high'
  g.drawImage(cv, 0, 0, small.width, small.height)
  const c = cv.getContext('2d')!
  c.save()
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.globalCompositeOperation = 'source-atop'
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  c.globalAlpha = soft
  c.drawImage(small, 0, 0, cv.width, cv.height)
  c.globalAlpha = 1
  c.fillStyle = air
  c.fillRect(0, 0, cv.width, cv.height)
  c.restore()
}

/** Şehir başına 4-5 küçük resim. Gövde tek bir dış hat, üstündeki fırça darbeleri ve
 * ufka karışan ince lifler yalnız yüklemede boyanır. */
const CLOUD_K = 3

export class Clouds {
  private place: { x: number; y: number; image: HTMLCanvasElement; v: number }[] = []

  constructor(city: CityKey, style: CityStyle, mood: Mood) {
    const r = rng(citySeed(city, 401))
    const wet = style.weather === 'rain' || style.weather === 'storm'
    const grey = wet || style.weather === 'snow'
    const wind = style.weather === 'gulls' || style.weather === 'dust'
    const top = mix(hex(style.sky[1]), [255, 255, 255], grey ? 0.36 : 0.61)
    const lit = mix(top, mood.key, grey ? 0.16 : 0.46)
    const rim = mix(lit, [255, 252, 230], grey ? 0.26 : 0.64)
    const under = mix(hex(style.sky[1]), mood.shade, wet ? 0.52 : 0.31)
    const n = grey ? 5 : 4
    const offset = r()
    for (let i = 0; i < n; i++) {
      // Uzakta ince tüller, yakında ışıklı kümeler. Yağmurda ağır, kıyıda rüzgârla uzamış.
      const thin = i % 2 === 0
      const w = 88 + Math.floor(r() * 66)
      const h = Math.round(w * ((thin ? 0.14 : wet ? 0.38 : wind ? 0.26 : 0.32) + r() * 0.075))
      const cv = document.createElement('canvas')
      cv.width = w * CLOUD_K
      cv.height = h * CLOUD_K
      const c = cv.getContext('2d')!
      c.scale(cv.width / 100, cv.height / 40)
      if (r() < 0.5) {
        c.translate(100, 0)
        c.scale(-1, 1)
      }
      const peak = 39 + r() * 20
      const shoulder = 13 + r() * 6
      const rise = 14 + r() * 8
      const bank = new Path2D()
      bank.moveTo(2, 31)
      bank.quadraticCurveTo(6, 28, 12, 28)
      bank.bezierCurveTo(14, 23, 19, 20, 23, 22)
      if (thin) {
        bank.bezierCurveTo(peak - 23, 20, peak - 16, 10, peak - 6, 12)
        bank.bezierCurveTo(peak, shoulder - 7, peak + 7, 6, peak + 13, rise - 4)
        bank.quadraticCurveTo(peak + 15, rise - 4, peak + 18, rise)
      } else {
        bank.quadraticCurveTo(peak - 17, shoulder - 1, peak - 14, shoulder)
        bank.quadraticCurveTo(peak - 11, shoulder - 9, peak - 6, 9)
        bank.bezierCurveTo(peak, 2, peak + 8, 2, peak + 10, rise - 6)
        bank.quadraticCurveTo(peak + 16, rise - 7, peak + 18, rise)
      }
      bank.bezierCurveTo(74, rise - 1, 78, 20, 81, 25)
      bank.quadraticCurveTo(85, 24, 88, 28)
      bank.quadraticCurveTo(94, 28, 99, 31)
      bank.bezierCurveTo(80, 30, 75, 36, 55, 33)
      bank.bezierCurveTo(40, 36, 30, 30, 2, 31)
      bank.closePath()
      const g = c.createLinearGradient(0, 3, 0, 35)
      g.addColorStop(0, rgba(lit, 0.92))
      g.addColorStop(0.48, rgba(mix(lit, top, 0.55), 0.75))
      g.addColorStop(0.82, rgba(under, 0.62))
      g.addColorStop(1, rgba(under, 0.09))
      c.globalAlpha = thin ? 0.6 : 0.88
      c.fillStyle = g
      c.fill(bank)
      c.save()
      c.clip(bank)
      // Tepeye vuran ışık ve gövdenin içinde öne kıvrılan iki kat. Gölge alt kenarda dağılır.
      const silver = c.createLinearGradient(0, 3, 0, 30)
      silver.addColorStop(0, rgba(rim, 0.89))
      silver.addColorStop(0.65, rgba(lit, 0.55))
      silver.addColorStop(1, rgba(lit, 0))
      c.lineWidth = 1.4
      c.strokeStyle = silver
      c.stroke(bank)
      for (let j = 0; j < 2; j++) {
        const x = peak + (j ? 10 : -12)
        const y = j ? 25 : 20
        c.beginPath()
        c.moveTo(x - 21, y + 6)
        c.quadraticCurveTo(x - 17, y - 2, x - 8, y)
        c.bezierCurveTo(x - 5, y - 9, x + 4, y - 8, x + 7, y - 3)
        c.quadraticCurveTo(x + 15, y - 6, x + 19, y + 1)
        c.bezierCurveTo(x + 12, y, x + 1, y + 8, x - 21, y + 6)
        const fold = c.createLinearGradient(0, y - 7, 0, y + 5)
        fold.addColorStop(0, rgba(rim, 0.42))
        fold.addColorStop(0.36, rgba(lit, 0.16))
        fold.addColorStop(1, rgba(under, 0))
        c.fillStyle = fold
        c.fill()
      }
      // İnce yatay boya izi. Lifler kabın dışına taşmaz.
      for (let j = 0; j < 32; j++) {
        const x = 12 + r() * 72
        const y = 6 + r() * 25
        c.fillStyle = rgba(j % 3 ? rim : under, 0.1)
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + 3, y - r() * 1.8, x + 4 + r() * 11, y - 0.5)
        c.fill()
      }
      c.restore()
      c.fillStyle = rgba(lit, grey ? 0.18 : 0.27)
      for (let j = 0; j < 3; j++) {
        const x = 2 + r() * 60
        const y = 33 + r() * 6
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + 7, y - 2, x + 14 + r() * 21, y - 0.4)
        c.quadraticCurveTo(x + 11, y + 0.5, x, y)
        c.fill()
      }
      this.place.push({ x: offset + (i + r() * 0.32) / n, y: (thin ? 0.24 : 0.055) + r() * 0.11, image: cv, v: (thin ? 0.9 : 1.75) + r() * 0.85 })
    }
  }

  /** `look`: bulut görselinin yerine basılacak kopya (Akıcı kademede hava perspektifiyle tonlanmış, `Renderer.drawParallax`) */
  draw(b: CanvasRenderingContext2D, vw: number, vh: number, t: number, cx: number, look?: (cv: HTMLCanvasElement) => CanvasImageSource) {
    const smoothing = b.imageSmoothingEnabled
    b.imageSmoothingEnabled = true
    const span = vw + 200
    for (const p of this.place) {
      const cv = p.image
      const x = ((((p.x * span + t * p.v - cx * 0.04) % span) + span) % span) - 160
      const width = cv.width / CLOUD_K
      if (x + width > 0 && x < vw) b.drawImage(look ? look(cv) : cv, 0, 0, cv.width, cv.height, x, p.y * vh, width, cv.height / CLOUD_K)
    }
    b.imageSmoothingEnabled = smoothing
  }
}
