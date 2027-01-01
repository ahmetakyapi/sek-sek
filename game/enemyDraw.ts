/**
 * Düşmanların, dost hayvanların ve toplanan nesnelerin çizimi: karakter ve boss’larla aynı dil
 * (kendi koyusundan ince hat, iki kademe hacim + ılık ışık lekesi, ışık ekranın sol üstünden; çizim aynalansa da).
 * Her canlı saate bağlı yaşar: nefes, göz kırpma, kulak/kuyruk seğirmesi; işarette gerilir, hamlede uzar, sersemde çöker.
 * Birim dünya pikseli. Canlılarda (0, 0) gövde kutusunun taban ortası, y yukarı eksi, çizim sağa bakar;
 * nesnelerde (0, 0) kutunun merkezi. Düşmanlar mürekkep hattın dışında ince kırmızı haleyle parlar.
 * Ruh hâli boss’larla aynı okunur: titreme + ünlem (işaret), çatık kaş (saldırı), sarmal göz + yıldız (sersem).
 */
import { INK, blob, setInkWidth, setSoft, stroke } from './heroDraw'
import { cbHalo, cbHaloScale, cbc } from './colorBlind'
import type { Enemy, EnemyKind } from './sim'
import { T, type CityKey } from './types'
import { CREATURE_SHAPE, CREATURE_WIDE, newYawCtx } from './yawWarp'

type Ctx = CanvasRenderingContext2D
type Mood = 'stern' | 'angry' | 'dizzy'

/** dış hat kalınlığı: 12 piksellik gövdede boss’lardan (1.15) biraz ince */
const INKW = 0.85
const HERO_INKW = 3.2
const HALO = 'rgba(232,56,52,0.95)'
/** Halenin altındaki koyu kontur: açık gökte, beyaz duvarda, karlı zeminde de canlı seçilir (13 Aralık 2026) */
const HALO_DARK = 'rgba(34,14,28,0.62)'
/** koyu konturun kırmızı halenin dışına taşan payı (gövde birimi) */
const HALO_DARK_W = 1.25
const TAU = Math.PI * 2

/** Hale geçişi: aynı çizim önce yalnız kalın kırmızı hatla, sonra asıl renkleriyle yapılır. */
let halo = false
let haloW = 0.5
/** hale geçişinin ilk turu: kırmızının altına daha kalın koyu kontur */
let haloDark = false
/** yumuşak boya kipi (heroDraw setSoft) bütün canlı ve nesnelerde açık; çizim bitince önceki değer geri gelir.
 * Düşmanın kırmızı halesi `shape` / `line` içinde ayrı geçiştir, kipten etkilenmez. */
let wasSoft = false

/** ışık hep ekranın sol üstünden: çizim aynalanınca (dir, dost hayvan) gölge bandı da yön değiştirir (1: yerel +x ekranda sağ) */
let lx = 1
/** dönen düşmanın çizim yüzeyi (yawWarp.ts) */
const turnCtx = newYawCtx()
const shade = (color: string) => ({ color, dx: -0.9 * lx, dy: -0.7 })
/** göz kapağı (1: kapalı): çizen işlev saatten kurar, `eye` / `softEye` okur */
let lid = 0
/** saate bağlı göz kırpma: ~3,4 saniyede bir, kısa */
const blinkAt = (u: number) => ((((u + 1.7) % 3.4) + 3.4) % 3.4 < 0.13 ? 1 : 0)
/** ara sıra gelen kısa seğirme 0..1 (kulak, burun, kıskaç): `every` saniyede bir, `len` saniye süren yumuşak tümsek */
const twitchAt = (u: number, every: number, len: number) => {
  const k = ((u % every) + every) % every
  return k < len ? Math.sin((k / len) * Math.PI) : 0
}
const LIT = 'rgba(255,244,214,0.24)'

/** dolu kapalı şekil (mürekkep hat + isteğe bağlı gölge); hale geçişinde yalnız kırmızı çerçeve */
function shape(c: Ctx, build: () => void, fill: string, sh?: string) {
  if (halo) {
    c.beginPath()
    build()
    c.closePath()
    c.strokeStyle = haloDark ? HALO_DARK : cbHalo(HALO)
    c.lineWidth = INKW + haloW * 2 * cbHaloScale() + (haloDark ? HALO_DARK_W * 2 : 0)
    c.stroke()
    return
  }
  blob(c, build, fill, sh ? shade(sh) : undefined)
}

function ell(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, sh?: string, rot = 0) {
  shape(c, () => c.ellipse(x, y, rx, ry, rot, 0, TAU), fill, sh)
}

function poly(c: Ctx, pts: number[], fill: string, sh?: string) {
  shape(
    c,
    () => {
      c.moveTo(pts[0], pts[1])
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    },
    fill,
    sh,
  )
}

/** uzuv, kuyruk, çizgi; ink=false ise dış hatsız ince ayrıntı (halede atlanır) */
function line(c: Ctx, pts: number[], w: number, color: string, ink = true) {
  if (halo) {
    if (!ink) return
    c.beginPath()
    c.moveTo(pts[0], pts[1])
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    c.strokeStyle = haloDark ? HALO_DARK : cbHalo(HALO)
    c.lineWidth = w + INKW + haloW * 2 * cbHaloScale() + (haloDark ? HALO_DARK_W * 2 : 0)
    c.stroke()
    return
  }
  stroke(c, pts, w, color, ink)
}

/** ılık ışık lekesi: gövdenin ışığa bakan (ekranda sol üst) omzunda ikinci açık kademe; tek yol, hatsız */
function lit(c: Ctx, x: number, y: number, rx: number, ry: number, color = LIT) {
  if (halo) return
  c.beginPath()
  c.ellipse(x - lx * rx * 0.5, y - ry * 0.55, rx, ry, -0.35 * lx, 0, TAU)
  c.fillStyle = color
  c.fill()
}

/** dış hatsız düz leke (benek, parlama, yanak) */
function dab(c: Ctx, x: number, y: number, rx: number, ry: number, color: string, rot = 0) {
  if (halo) return
  c.beginPath()
  c.ellipse(x, y, rx, ry, rot, 0, TAU)
  c.fillStyle = color
  c.fill()
}

const darkCache = new Map<string, string>()
/** dolgunun kendi koyu-sıcak tonu (heroDraw'ın yumuşak hattıyla aynı oran): halka gibi `blob`dan geçmeyen hatlar için */
function darkOf(hex: string): string {
  let e = darkCache.get(hex)
  if (!e) {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    e = `rgb(${Math.round(r * 0.32 + 22)},${Math.round(g * 0.26 + 10)},${Math.round(b * 0.3 + 18)})`
    darkCache.set(hex, e)
  }
  return e
}

/** halka (simit, anahtar başı): kendi koyusundan hat + renk, ortası boş; `edge` verilirse hat o renkte (dash halkası koyu kalır) */
function ring(c: Ctx, x: number, y: number, r: number, w: number, color: string, edge = darkOf(color)) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.strokeStyle = edge
  c.lineWidth = w + INKW
  c.stroke()
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}

/** kabarık kenarlı top (yün, pamuk, pişmaniye): n tane yay */
function puff(c: Ctx, x: number, y: number, rx: number, ry: number, n: number, bump: number, fill: string, sh?: string) {
  shape(
    c,
    () => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU
        c.arc(x + Math.cos(a) * rx, y + Math.sin(a) * ry, bump, a - 1.25, a + 1.25)
      }
    },
    fill,
    sh,
  )
}

/** Düşman gözü: beyazlı, ruh hâline göre kaş ya da sarmal. */
function eye(c: Ctx, x: number, y: number, r: number, mood: Mood, t: number) {
  if (halo) return
  if (lid && mood === 'stern') {
    // kırpma: kapak gövdenin rengidir (beyaz çizilmez), aşağı kavisli kirpik çizgisi ve kaş kalır
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(x - r, y - r * 0.1)
    c.quadraticCurveTo(x, y + r * 0.75, x + r, y - r * 0.1)
    // altında soluk açık hat: koyu tüyde (kuzgun, yarasa) kapalı göz kaybolmaz
    c.strokeStyle = 'rgba(255,244,230,0.4)'
    c.lineWidth = 1
    c.stroke()
    c.moveTo(x - r * 1.05, y - r * 1.25)
    c.lineTo(x + r * 1.05, y - r * 0.85)
    c.strokeStyle = INK
    c.lineWidth = 0.5
    c.stroke()
    return
  }
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = '#ffffff'
  c.fill()
  c.strokeStyle = INK
  c.lineWidth = 0.45
  c.stroke()
  c.lineCap = 'round'
  if (mood === 'dizzy') {
    c.beginPath()
    for (let a = 0; a < Math.PI * 4; a += 0.5) {
      const rr = (a / (Math.PI * 4)) * r * 0.85
      const px = x + Math.cos(a + t * 6) * rr
      const py = y + Math.sin(a + t * 6) * rr
      if (a === 0) c.moveTo(px, py)
      else c.lineTo(px, py)
    }
    c.lineWidth = 0.4
    c.stroke()
    return
  }
  // bebek: devriyede ağır ağır gezinir (etrafı kollar), saldırıda öne kilitlenir
  c.beginPath()
  c.arc(x + r * (mood === 'angry' ? 0.38 : 0.22 + Math.sin(t * 1.3) * 0.16), y + r * 0.1, r * 0.55, 0, TAU)
  c.fillStyle = INK
  c.fill()
  // kaş: devriyede hafif, saldırıda çatık
  c.strokeStyle = INK
  c.lineWidth = mood === 'angry' ? 0.75 : 0.55
  c.beginPath()
  if (mood === 'angry') {
    c.moveTo(x - r * 1.25, y - r * 1.55)
    c.lineTo(x + r * 1.15, y - r * 0.6)
  } else {
    c.moveTo(x - r * 1.05, y - r * 1.35)
    c.lineTo(x + r * 1.05, y - r * 0.95)
  }
  c.stroke()
}

/** Dost gözü: iri siyah boncuk, parıltılı; sevinince gülen yay. */
function softEye(c: Ctx, x: number, y: number, r: number, happy: boolean) {
  if (!happy && lid) {
    c.strokeStyle = INK
    c.lineWidth = 0.5
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(x - r, y)
    c.quadraticCurveTo(x, y + r * 0.8, x + r, y)
    c.stroke()
    return
  }
  if (happy) {
    c.strokeStyle = INK
    c.lineWidth = 0.55
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(x - r, y + r * 0.3)
    c.quadraticCurveTo(x, y - r * 1.1, x + r, y + r * 0.3)
    c.stroke()
    return
  }
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = INK
  c.fill()
  c.beginPath()
  c.arc(x - r * 0.3, y - r * 0.35, r * 0.38, 0, TAU)
  c.fillStyle = '#ffffff'
  c.fill()
}

/** sersemken başın üstünde dönen yıldızlar (boss’larla aynı) */
function stars(c: Ctx, y: number, t: number) {
  for (let i = 0; i < 3; i++) {
    const a = t * 4 + (i * TAU) / 3
    c.save()
    c.translate(Math.cos(a) * 5.4, y + Math.sin(a) * 1.5)
    c.rotate(t * 3 + i)
    c.beginPath()
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 0.75 : 1.8
      const an = (k * Math.PI) / 5
      c.lineTo(Math.cos(an) * r, Math.sin(an) * r)
    }
    c.closePath()
    c.fillStyle = '#ffd86a'
    c.strokeStyle = INK
    c.lineWidth = 0.45
    c.fill()
    c.stroke()
    c.restore()
  }
}

/** Hücum yaklaştıkça ünlem büyür. Yönünü önceden seçenlerde yanındaki çentik de o yöne bakar. */
function bang(c: Ctx, y: number, tense: number, dir: number) {
  const k = 0.9 + tense * 0.22
  c.save()
  c.translate(0, y)
  c.scale(k, k)
  c.lineJoin = 'round'
  c.strokeStyle = INK
  c.lineWidth = 0.9
  c.fillStyle = cbc('#ff4a3a')
  c.beginPath()
  c.moveTo(-1.2, -6.6)
  c.lineTo(1.2, -6.6)
  c.lineTo(0.6, -2.3)
  c.lineTo(-0.6, -2.3)
  c.closePath()
  c.moveTo(0.95, -0.6)
  c.arc(0, -0.6, 0.95, 0, TAU)
  if (dir) {
    c.moveTo(2.3 * dir, -5.6)
    c.lineTo(4.7 * dir, -3.7)
    c.lineTo(2.3 * dir, -1.8)
    c.closePath()
  }
  c.stroke()
  c.fill()
  c.fillStyle = '#fff2c8'
  c.fillRect(-0.8, -6.25, 1.6, 0.7)
  c.restore()
}

/** temas gölgesi: geniş soluk yarı gölge + ayak altında koyu çekirdek (iki düz katman); k: 1 yerde, havalandıkça küçülür */
function groundShadow(c: Ctx, rx: number, k = 1) {
  c.fillStyle = 'rgba(34,18,52,0.14)'
  c.beginPath()
  c.ellipse(0.5, 0.25, rx * 1.18 * k, 1.15, 0, 0, TAU)
  c.fill()
  c.fillStyle = 'rgba(30,14,44,0.24)'
  c.beginPath()
  c.ellipse(0.3, 0.15, rx * 0.74 * k, 0.62, 0, 0, TAU)
  c.fill()
}

/* ── Düşmanlar ────────────────────────────────────────────────── */

interface Anim {
  mood: Mood
  t: number
  /** yürüyüş salınımı -1..1 (dururken 0) */
  step: number
  /** kanat salınımı -1..1 (1: yukarı) */
  flap: number
  /** kanat ucunun salınımı: `flap`i biraz geriden izler (kanat kamçı gibi kıvrılır) */
  lag: number
  /** kanatlar kapalı (tüneyen saksağan) */
  fold: boolean
  /** havada (sıçrayan) */
  air: boolean
  /** durum (yüzen avcı kılık değiştirir) */
  st: Enemy['state']
  /** ağız açıklığı 0..1 (yüzen avcılar: işarette açılıp kapanır, hamlede ardına dek açık) */
  open: number
  /** ağır salınım -1..1 (kuyruk, sakal, anten): canlının kendi saatinden */
  sway: number
  /** ara sıra seğirme 0..1 (kulak, burun) ve ondan bağımsız ikincisi (kıskaç, iğne) */
  tw: number
  tw2: number
  /** işaretin gerilimi 0..1: saldırı yaklaştıkça artar */
  tense: number
  still: boolean
}

type EnemyPainter = (c: Ctx, a: Anim) => void

/** dört ayak: çapraz adım */
function legs(c: Ctx, xs: number[], top: number, color: string, step: number, w = 1.1) {
  for (let i = 0; i < xs.length; i++) {
    const s = (i % 2 ? -step : step) * 1.2
    line(c, [xs[i], top, xs[i] + s, -0.55], w, color)
  }
}

interface BirdLook {
  body: string
  bodySh: string
  wing: string
  wingSh: string
  beak: string
  beakLen: number
  tail: number[]
  tailCol: string
  rx: number
  ry: number
  belly?: string
  band?: string
}

/** kuş kanadı: omuzdan uca kavisli damla; f 1 yukarı, -1 aşağı */
function wing(c: Ctx, dx: number, f: number, fill: string, sh?: string) {
  shape(
    c,
    () => {
      c.moveTo(2.4 + dx, -5)
      c.quadraticCurveTo(0.6 + dx, -5.6 - f * 4.6, -4.2 + dx, -5 - f * 5.2)
      c.quadraticCurveTo(-3 + dx, -3.8 - f * 1.4, -2 + dx, -3.2)
    },
    fill,
    sh,
  )
}

function bird(c: Ctx, a: Anim, o: BirdLook) {
  const f = a.flap
  // kuyruk: çırpışa karşı dengeler (kanat inerken kalkar); tünekte ağır ağır sallanır
  c.save()
  c.translate(-3.6, -4.2)
  c.rotate(a.fold ? a.sway * 0.07 + a.tw * 0.22 : -f * 0.13)
  c.translate(3.6, 4.2)
  poly(c, o.tail, o.tailCol)
  c.restore()
  if (a.fold) {
    line(c, [-0.6, -1.6, -0.6, -0.4], 0.6, '#3a3640')
    line(c, [1.4, -1.6, 1.4, -0.4], 0.6, '#3a3640')
  } else if (f > 0) wing(c, 1.3, f * 0.85, o.wingSh)
  ell(c, 0, -4.2, o.rx, o.ry, o.body, o.bodySh)
  if (o.belly) dab(c, 1, -3.1, o.rx * 0.62, o.ry * 0.5, o.belly)
  else lit(c, 0.4, -5, o.rx * 0.5, o.ry * 0.28)
  // baş: uçarken çırpışla iner kalkar, tünekte ara sıra yana eğilip bakar
  const hy = a.fold ? -a.tw2 * 0.5 : -f * 0.3
  const hx = a.fold ? a.tw2 * 0.4 : 0
  ell(c, 4.1 + hx, -6.4 + hy, 2.6, 2.4, o.body, o.bodySh)
  if (o.band) line(c, [2.6, -4.6, 4.6, -4.1], 0.8, o.band, false)
  poly(c, [6.2 + hx, -7.2 + hy, 6.2 + hx + o.beakLen, -6.1 + hy, 6.2 + hx, -5.3 + hy], o.beak)
  if (a.fold) ell(c, -1.2, -4.4, 3.4, 1.9, o.wing, o.wingSh, 0.3)
  else wing(c, 0, f, o.wing, o.wingSh)
  eye(c, 4.7 + hx, -6.9 + hy, 1.15, a.mood, a.t)
}

/** balık kuyruğu: (x, y) sapın ucu, f -1..1 vuruş, s boy; sola açılan iki loblu yüzgeç */
function tailFin(c: Ctx, x: number, y: number, f: number, s: number, fill: string, sh?: string) {
  poly(c, [x + s * 0.4, y, x - s * 1.1, y - s * (1.15 - f * 0.35), x - s * 0.55, y + f * s * 0.15, x - s * 1.05, y + s * (1.05 + f * 0.35)], fill, sh)
}

/** iri dişli ağız: (x0, y) ağız köşesi, x1 burun ucu; open 0..1 */
function jaws(c: Ctx, x0: number, x1: number, y: number, open: number, gape: number) {
  if (halo) return
  const g = open * gape
  if (g > 0.15) {
    c.beginPath()
    c.moveTo(x0, y)
    c.lineTo(x1, y - g * 0.45)
    c.lineTo(x1 - 0.4, y + g * 0.55)
    c.closePath()
    c.fillStyle = '#5a1420'
    c.fill()
    c.strokeStyle = INK
    c.lineWidth = 0.45
    c.stroke()
  }
  // dişler: üst ve alt çene boyunca beyaz üçgenler
  c.fillStyle = '#fffaf0'
  c.strokeStyle = INK
  c.lineWidth = 0.25
  const n = Math.max(2, Math.round((x1 - x0) / 1.1))
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n
    const x = x0 + (x1 - x0) * k
    const yu = y - g * 0.45 * k
    const yd = y + g * 0.55 * k
    for (const [yy, d] of [[yu, 1], [yd, -1]] as const) {
      if (g <= 0.15 && d < 0) continue
      c.beginPath()
      c.moveTo(x - 0.45, yy)
      c.lineTo(x + 0.45, yy)
      c.lineTo(x, yy + d * 0.95)
      c.closePath()
      c.fill()
      c.stroke()
    }
  }
  if (g <= 0.15) {
    c.beginPath()
    c.moveTo(x0, y)
    c.lineTo(x1, y - 0.2)
    c.strokeStyle = INK
    c.lineWidth = 0.4
    c.stroke()
  }
}

const ENEMIES: Record<string, EnemyPainter> = {
  // Esoli (mahmuzlu camgöz): devriyede tombul, iri gözlü, gülümseyen pembe yanaklı bir maskot; işarette gözleri daralıp
  // kızarır, kaşları çatılır, ağzı sıra sıra dişle açılır; hamlede çenesi ardına dek açık, gövdesi gerilir, ardında hız çizgileri.
  // Sersemken yine sevimli ama gözleri sarmal. Birimler 10 = gövde boyu; burun sağda. Ezilmez: kalın hale.
  shark: (c, a) => {
    const f = a.flap
    const beast = a.st === 'windup' || a.st === 'charge'
    const charge = a.st === 'charge'
    const BACK = beast ? '#4c6276' : '#7a9cb8'
    const BACK_SH = beast ? '#2a3a4c' : '#4e6e8c'
    const BELLY = beast ? '#e4e2dc' : '#f6f6f0'
    // hız çizgileri: hamlede kuyruğun ardında
    if (charge && !halo && !a.still)
      for (const [y, l, ph] of [[-7.4, 5, 0], [-5, 7, 0.4], [-2.8, 4.4, 0.7]] as const) {
        const k = (a.t * 6 + ph) % 1
        const x0 = -11.6 - k * 2.4
        line(c, [x0, y, x0 - l, y], 1.1, 'rgba(30,20,40,0.35)', false)
        line(c, [x0, y, x0 - l, y], 0.6, 'rgba(255,255,255,0.95)', false)
      }
    // kuyruk: sevimlide yuvarlak küçük yelpaze, canavarda keskin hilal
    if (beast) tailFin(c, -9.4, -5.2 + f * 0.5, f, 3.2, BACK, BACK_SH)
    else
      shape(
        c,
        () => {
          c.moveTo(-8.4, -5.2)
          c.quadraticCurveTo(-11.6, -9.4 + f, -12.4, -8 + f)
          c.quadraticCurveTo(-11.4, -5.2, -12.4, -2.4 + f * 0.6)
          c.quadraticCurveTo(-11.4, -1.4 + f * 0.6, -8.4, -4.4)
        },
        BACK,
        BACK_SH,
      )
    // gövde: sevimlide tombul fasulye, canavarda gerilmiş torpido
    shape(
      c,
      beast
        ? () => {
            c.moveTo(-9.6, -5.2 + f * 0.5)
            c.bezierCurveTo(-6, -9.6, 4, -9.8, 8.8, -7.6)
            c.quadraticCurveTo(12, -6.2, 11.8, -4.4)
            c.quadraticCurveTo(9, -1.2, 2, -1.2)
            c.bezierCurveTo(-3, -1.2, -7, -3, -9.6, -5.2 + f * 0.5)
          }
        : () => {
            c.moveTo(-9, -5)
            c.bezierCurveTo(-8, -9.6, 5, -10.4, 9, -7.2)
            c.bezierCurveTo(11.4, -5.2, 10.4, -1.4, 5, -1)
            c.bezierCurveTo(0, -0.6, -7.6, -1.8, -9, -5)
          },
      BACK,
      BACK_SH,
    )
    // karın
    if (!halo) {
      c.beginPath()
      if (beast) {
        c.moveTo(-7, -3.4)
        c.quadraticCurveTo(0, -1.4, 7, -2.2)
        c.quadraticCurveTo(10.4, -3, 11.4, -4.2)
        c.quadraticCurveTo(4, -3.8, -7, -3.4)
      } else {
        c.moveTo(-6.6, -2.6)
        c.quadraticCurveTo(0, -0.9, 6, -1.4)
        c.quadraticCurveTo(9.6, -2.2, 10.2, -3.8)
        c.quadraticCurveTo(3, -3.6, -6.6, -2.6)
      }
      c.fillStyle = BELLY
      c.fill()
    }
    // sırt yüzgeci: sevimlide yuvarlak tümsek, canavarda bıçak gibi
    if (beast) poly(c, [-3, -8.6, 0, -13.2, 2.2, -9], BACK, BACK_SH)
    else
      shape(
        c,
        () => {
          c.moveTo(-3.2, -8.6)
          c.quadraticCurveTo(-1.6, -12.2, 0.8, -11.6)
          c.quadraticCurveTo(0.4, -10, 1.6, -9)
        },
        BACK,
        BACK_SH,
      )
    // Sırt yüzgecinin sıcak kenarı dinlenirken de kalır. Esoli'nin üstüne hiçbir evrede basılamaz.
    if (!halo) {
      c.beginPath()
      c.moveTo(-2.7, -8.7)
      c.quadraticCurveTo(-1.7, beast ? -10.1 : -11.1, beast ? 0 : 0.5, beast ? -12.6 : -11.2)
      c.lineTo(0.65, -9.4)
      c.closePath()
      c.fillStyle = cbc('#ff5f52')
      c.fill()
      c.strokeStyle = '#fff0c5'
      c.lineWidth = 0.35
      c.stroke()
    }
    // göğüs yüzgeci: sevimlide küçük el sallar
    if (beast) poly(c, [3, -2.8, 1.4, 0.6, 5.6, -2.4], BACK, BACK_SH)
    else ell(c, 2.4, -1.8, 1.9, 1, BACK, BACK_SH, 0.5 + f * 0.25)
    for (const [x, y] of [[-5, -6.6], [-2.6, -7.6], [-1, -6], [1.8, -8], [-6.6, -5.4]] as const) dab(c, x, y, 0.42, 0.42, beast ? '#c8d4dc' : '#eaf2f8')
    if (beast) {
      for (let i = 0; i < 4; i++) line(c, [4.4 + i * 0.75, -6.6, 4 + i * 0.75, -4.2], 0.35, BACK_SH, false)
      // çene: iki sıra sivri diş; işarette açılıp kapanır, hamlede ardına dek açık
      jaws(c, 6, 11.4, -3.8, a.open, 4.2)
      if (!halo && a.open > 0.3) {
        // ikinci diş sırası, ağzın içinde
        c.fillStyle = '#fffaf0'
        c.strokeStyle = INK
        c.lineWidth = 0.22
        for (let i = 0; i < 3; i++) {
          const x = 7.4 + i * 1.2
          const yu = -3.8 - a.open * 4.2 * 0.45 * ((x - 6) / 5.4) + 0.9
          c.beginPath()
          c.moveTo(x - 0.35, yu)
          c.lineTo(x + 0.35, yu)
          c.lineTo(x, yu + 0.7)
          c.closePath()
          c.fill()
          c.stroke()
        }
      }
      // daralmış kızıl göz, çatık kalın kaş
      if (!halo) {
        c.beginPath()
        c.ellipse(8, -6.6, 1.3, 0.75, -0.2, 0, TAU)
        c.fillStyle = '#ffe8a0'
        c.fill()
        c.strokeStyle = INK
        c.lineWidth = 0.45
        c.stroke()
        c.beginPath()
        c.arc(8.3, -6.6, 0.5, 0, TAU)
        c.fillStyle = '#e02a2a'
        c.fill()
        c.strokeStyle = INK
        c.lineWidth = 0.9
        c.beginPath()
        c.moveTo(6.2, -8.6)
        c.lineTo(9.6, -7.2)
        c.stroke()
      }
    } else {
      // sevimli yüz: iri parlak göz (sersemken sarmal), pembe yanak, kapalı gülümseme
      if (a.mood === 'dizzy') eye(c, 6, -6.4, 1.7, a.mood, a.t)
      else if (!halo) softEye(c, 6, -6.4, 1.75, false)
      dab(c, 7.4, -4, 1.1, 0.65, 'rgba(255,128,160,0.6)')
      if (!halo) {
        c.strokeStyle = INK
        c.lineWidth = 0.45
        c.lineCap = 'round'
        c.beginPath()
        if (a.mood === 'dizzy') {
          c.moveTo(8.2, -3.2)
          c.quadraticCurveTo(8.9, -2.6, 9.6, -3.2)
          c.quadraticCurveTo(10.1, -3.6, 10.4, -3.1)
        } else {
          c.moveTo(8.4, -3.6)
          c.quadraticCurveTo(9.4, -2.5, 10.4, -3.6)
        }
        c.stroke()
      }
    }
  },
  // Pirana: tombul gümüş gövde, kırmızı karın, öne fırlamış alt çene ve iri dişler; kuyruğu hızlı çırpar
  piranha: (c, a) => {
    const f = a.flap
    tailFin(c, -4.4, -4.8, f, 2.6, '#6a6448', '#433e2c')
    // zeytin-gri sırt, turuncu-kırmızı karın: turkuaz suyla aynı tona düşmesin (13 Aralık 2026)
    ell(c, 0, -4.6, 5.4, 3.6, '#a09a72', '#665f42')
    // kırmızı karın, üstünde ışık şeridi
    dab(c, 0.2, -2.6, 4.6, 1.75, '#e8482e')
    dab(c, -0.2, -3.5, 3.6, 0.45, '#ff8a52')
    lit(c, -0.2, -5.6, 2.6, 0.8, 'rgba(226,240,250,0.4)')
    // sırt ve karın yüzgeci
    poly(c, [-1.6, -8.4, 0.4, -10.4 + f * 0.4, 1.6, -8.5], '#6a6448')
    poly(c, [-1.4, -1.2, -0.4, 0.4 - f * 0.4, 0.8, -1.1], '#c8302a')
    for (const [x, y] of [[-2.4, -6.6], [-0.6, -7.4], [-1.8, -5.4]] as const) dab(c, x, y, 0.4, 0.4, '#e8e2c4')
    line(c, [2.4, -7, 2.6, -3.4], 0.35, '#665f42', false)
    // iri dişli ağız: sürekli çene oynatır
    jaws(c, 2.2, 5.8, -3.4, a.open, 2.8)
    eye(c, 2.4, -6, 1.2, a.mood, a.t)
  },
  // Fruit bat (Siem Reap): fox face, rust ruff, broad leathery wings with long finger bones
  fruitBat: (c, a) => {
    const f = a.flap
    const g = a.lag
    const by = -f * 0.5
    for (const k of [-1, 1]) {
      poly(c, [k * 1.8, -6.4 + by, k * 5, -8 - f * 2.4 + by, k * 9.6, -6.6 - g * 4, k * 8.8, -3.2 - g * 2, k * 6.6, -4 - f, k * 5, -1.4 - f * 0.4, k * 3, -2.8 + by, k * 1.6, -1.8 + by], '#6a4a44', '#2e1c22')
      line(c, [k * 2, -6 + by, k * 5, -7.4 - f * 2.4 + by, k * 6.6, -4.4 - f], 0.4, '#c89a78', false)
      line(c, [k * 5, -7.4 - f * 2.4 + by, k * 8.8, -3.6 - g * 2], 0.4, '#c89a78', false)
    }
    ell(c, 0, -3.8 + by, 2.7, 3.3, '#5a3a34', '#2e1c22')
    ell(c, 0, -5.4 + by, 3.1, 1.9, '#e08a3c', '#7a3e1c')
    for (const k of [-1, 1]) poly(c, [k * 0.9, -8.6 + by, k * 2.8, -11.4 + by - (k < 0 ? a.tw : a.tw2) * 0.5, k * 2.7, -7.6 + by], '#7a4a34', '#2e1c22')
    ell(c, 0, -7.6 + by, 2.6, 2.3, '#c87a40', '#6a3820')
    ell(c, 0.5, -6.5 + by, 1.5, 1.1, '#f0bc84', '#8a5230')
    dab(c, 0.8, -7.1 + by, 0.55, 0.4, '#2a1a1c')
    eye(c, -1, -8.2 + by, 0.95, a.mood, a.t)
    eye(c, 1.4, -8.2 + by, 0.95, a.mood, a.t)
  },
  // Snakehead of the Tonle Sap: long olive body with dark saddles, flat head, wide jaw, one ribbon fin along the back
  snakehead: (c, a) => {
    const f = a.flap
    const S = '#7e9444'
    const SH = '#2c3a22'
    tailFin(c, -6.8, -4.6, f, 2.8, '#a8b454', SH)
    shape(c, () => {
      c.moveTo(-6, -6)
      for (let k = 0; k <= 5; k++) c.lineTo(-5 + k * 1.7, -8.6 - (k % 2) * 0.8 + Math.sin(a.t * 7 + k) * 0.3)
      c.lineTo(4.4, -6)
    }, '#b8c45c', SH)
    shape(c, () => {
      c.moveTo(-7, -4.6)
      c.quadraticCurveTo(-3, -7.8, 3, -7.2)
      c.quadraticCurveTo(7.4, -6.6, 8.4, -4)
      c.quadraticCurveTo(6, -1.6, 0, -1.6)
      c.quadraticCurveTo(-5, -2, -7, -4.6)
    }, S, SH)
    dab(c, 1, -2.4, 5, 0.8, '#f0e4a8')
    for (const x of [-4.4, -1.8, 0.8]) poly(c, [x - 0.9, -6.6, x + 0.9, -6.9, x + 0.5, -3.2], '#46582c')
    lit(c, 0, -6.4, 3, 0.6, 'rgba(255,255,214,0.5)')
    poly(c, [1.4, -2.6, -1, 0.2 - f * 0.4, 3, -2], '#b8c45c', SH)
    jaws(c, 4.4, 8.4, -3.4, a.open, 2.6)
    eye(c, 4.6, -6, 1.2, a.mood, a.t)
  },
  // Armoured catfish of the Pasig: rows of bony plates, sail fin, sucker mouth with whiskers
  pleco: (c, a) => {
    const f = a.flap
    const MUD = '#c08a4a'
    const SH = '#4e3022'
    poly(c, [-5, -5, -9.4, -8.4 + f, -8.2, -4.6 + f * 0.6, -9.6, -1.2 + f, -5, -3.4], '#8a5a34', SH)
    // spotted sail on the back
    poly(c, [-3.4, -7, -3.8, -12 + f * 0.3, 0, -11 + f * 0.2, 3, -7.4], '#dca050', SH)
    for (const [x, y] of [[-2.6, -10], [-0.8, -9], [-2.4, -8], [0.8, -8.4]] as const) dab(c, x, y, 0.5, 0.5, SH)
    shape(c, () => {
      c.moveTo(-6, -4.4)
      c.quadraticCurveTo(-3, -8, 2, -7.8)
      c.quadraticCurveTo(6.6, -7, 7.2, -3.4)
      c.quadraticCurveTo(5, -1, 0, -1.4)
      c.quadraticCurveTo(-4, -1.8, -6, -4.4)
    }, MUD, SH)
    dab(c, 1.6, -2.4, 4.4, 0.9, '#f0d8a0')
    // overlapping plates, each with a lit upper edge
    for (const [y, n] of [[-6, 4], [-4.2, 5]] as const) for (let i = 0; i < n; i++) {
      const x = -4.4 + i * 1.7 + (y < -5 ? 0.9 : 0)
      poly(c, [x, y - 0.9, x + 1.7, y, x, y + 0.9, x - 0.5, y], '#96622f')
      line(c, [x, y - 0.8, x + 1.3, y - 0.1], 0.35, '#ffdc9a', false)
    }
    poly(c, [1.4, -2.2, -1.6, 0.6 - f * 0.4, 3.4, -1.6], '#dca050', SH)
    // sucker lips, two whiskers
    ell(c, 6.4, -2.6 + a.open * 0.3, 1.5, 1 + a.open * 0.8, '#6a2a2c', SH)
    ring(c, 6.4, -2.6 + a.open * 0.3, 1.5, 0.6, '#f0b888')
    for (const k of [0, 1]) line(c, [6.8, -1.8, 8 + k, -0.8 + a.sway * 0.3, 8.8 + k * 0.6, 0.4 + k * 0.4], 0.45, '#8a5a34', false)
    eye(c, 4.2, -5.8, 1.3, a.mood, a.t)
  },
  // Yengeç: yassı kırmızı kabuk, havada iki kıskaç, saplı gözler; kıskaçlar sırayla açılıp kapanır, kabuk adımla yalpalar
  crab: (c, a) => {
    for (let i = 0; i < 3; i++) {
      const s = (i % 2 ? a.step : -a.step) * 0.7
      line(c, [2 + i * 1.2, -2.6, 4 + i * 1.3, -2.2, 4.8 + i * 1.3 + s, -0.5], 0.8, '#a8302a')
      line(c, [-2 - i * 1.2, -2.6, -4 - i * 1.3, -2.2, -4.8 - i * 1.3 + s, -0.5], 0.8, '#a8302a')
    }
    c.save()
    c.translate(0, -3)
    c.rotate(a.step * 0.045)
    c.translate(0, 3)
    for (const k of [-1, 1]) {
      // kıskaç: kol kalkıp iner, üst parmak makas gibi açılır
      const up = Math.sin(a.t * 2.3 + k) * 0.5 + (k > 0 ? a.tw : a.tw2) * 0.9
      const snap = 0.25 + 0.75 * Math.abs(Math.sin(a.t * 4.2 + k * 1.3))
      const cy = -8.8 - up
      line(c, [k * 4, -4.8, k * 6.2, -6.8 - up * 0.5], 1.2, '#c8402e')
      poly(c, [k * 6.2, cy - 1, k * (6.6 + snap * 1.5), cy - 3.3, k * 7.6, cy - 0.6], '#e86048')
      ell(c, k * 6.6, cy, 2.2, 2, '#e0503a', '#a8302a')
      line(c, [k * 5.6, cy - 0.3, k * 7.9, cy - 1.1], 0.4, '#7a1c1a', false)
    }
    ell(c, 0, -4, 5.4, 3.3, '#e0503a', '#a8302a')
    lit(c, 0, -4.4, 2.6, 1.1, 'rgba(255,214,186,0.34)')
    for (const x of [-2.6, 2.4]) dab(c, x, -2.9, 0.5, 0.35, 'rgba(122,28,26,0.45)')
    // saplı gözler: sap ağır ağır yana eğilir
    const sx = a.sway * 0.35
    line(c, [-1.9, -6.6, -1.9 + sx, -8], 0.8, '#e0503a')
    line(c, [1.9, -6.6, 1.9 + sx, -8], 0.8, '#e0503a')
    eye(c, -1.9 + sx * 1.4, -8.8, 1.25, a.mood, a.t)
    eye(c, 1.9 + sx * 1.4, -8.8, 1.25, a.mood, a.t)
    line(c, [-1.4, -3, 0, -2.5, 1.4, -3], 0.45, '#5a1414', false)
    c.restore()
  },
  // Gökçekuş (martı): zarif beyaz gövde, gümüş gri kanat, siyah beyaz benekli uç tüyleri, kırmızı benekli sarı gaga;
  // kanat dirsekten kırılarak çırpar: yukarıda açık V, aşağıda iniş vuruşu; kuyruk ve baş çırpışa karşı dengeler
  // Greylag goose (Stockholm): guards the quay with a lowered neck, hisses with an orange bill, wings half open in the charge
  goose: (c, a) => {
    const FUR = '#8c8078'
    const SH = '#544a48'
    const low = a.mood === 'angry' ? 1 : a.tense
    legs(c, [-1.4, 1.2], -2.2, '#e8803a', a.step, 1)
    poly(c, [-4.4, -5.4, -8.6 - a.sway * 0.3, -6.6, -7.8, -4, -3.6, -3], '#f2eee6', SH)
    ell(c, -0.6, -4.8, 5.2, 3, FUR, SH)
    dab(c, 1.4, -3.6, 3, 1.4, '#d8cec2')
    shape(c, () => {
      c.moveTo(2.6, -6.4)
      c.quadraticCurveTo(-2, -8.6 - low * 2.6, -7, -6 - low * 3.4)
      c.quadraticCurveTo(-3.6, -3.4, 1.8, -3.8)
      c.closePath()
    }, '#6e625e', SH)
    for (const k of [0, 1, 2]) line(c, [-4.6 + k * 2, -5.8 - low * (2 - k), -2.6 + k * 1.8, -4.4], 0.4, '#c8bcb0', false)
    const hx = 5 + low * 2.6
    const hy = -11.4 + low * 4 + a.tw * 0.4
    line(c, [2.8, -6, 3 + low, -8.8 + low * 1.4, hx - 0.8, hy + 0.6], 2.3, FUR)
    ell(c, hx, hy, 2, 1.75, FUR, SH)
    const open = low * 1.1
    poly(c, [hx + 1.4, hy - 0.8, hx + 4.8, hy + 0.1 - open * 0.3, hx + 1.4, hy + 0.5], '#f08a34', '#a0480e')
    poly(c, [hx + 1.4, hy + 0.5, hx + 4.2, hy + 0.7 + open, hx + 1.2, hy + 1.2 + open * 0.4], '#d86e20', '#a0480e')
    eye(c, hx + 0.4, hy - 0.5, 0.95, a.mood, a.t)
  },
  // Canada goose (Toronto): long black neck with a white chin strap, brown scalloped back; stretches the neck flat and hisses in the charge
  // Viskaça (La Paz): uzun kulaklı, kıvrık kuyruklu And kemirgeni; ağır göz kapağı, uzun bıyık
  viscacha: (c, a) => {
    const FUR = '#c89a6a'
    const SH = '#7a5236'
    const w = a.sway
    // bushy curled tail, dark along the top
    line(c, [-4, -3, -7.6, -3.4 + w * 0.3, -9.8 + w * 0.3, -6 + w * 0.4, -8.8 + w * 0.5, -8.8, -6.8 + w * 0.4, -8.2], 2.3, '#7a4a34')
    line(c, [-5, -3.6, -7.6, -4 + w * 0.3, -9.2 + w * 0.3, -6 + w * 0.4], 0.8, '#f0d0a0', false)
    // long hind foot, forefeet
    ell(c, -2.8 - a.step * 0.9, -0.9, 2.8, 1, '#8a5e40', SH)
    legs(c, [2.6], -2, '#8a5e40', a.step, 1.2)
    ell(c, -1.6, -4, 4.8, 3.8, FUR, SH)
    dab(c, 0.6, -2.4, 3, 1.6, '#f4dcb4')
    lit(c, -2.6, -5.8, 2.4, 0.9, 'rgba(255,240,206,0.5)')
    // tall ears, folding back as it tenses
    const k = a.tense * 1.8
    for (const [x, q] of [[1.6, 0.8], [3.4, 1]] as const) {
      ell(c, x - 0.2 - k * 0.6, -11 + k * 0.6 - a.tw * q * 0.4, 1.35, 3.6, FUR, SH, -0.12 - k * 0.22)
      dab(c, x - k * 0.6, -10.9 + k * 0.6 - a.tw * q * 0.4, 0.6, 2.5, '#eaa08e', -0.12 - k * 0.22)
    }
    ell(c, 3.4, -6.6, 3.2, 2.7, FUR, SH)
    ell(c, 5.4, -5.6, 1.7, 1.4, '#f4dcb4', '#a07a56')
    dab(c, 6.7, -6.2, 0.6, 0.45, '#4a2430')
    poly(c, [5.6, -4.6, 6.6, -4.6, 6.4, -3.2, 5.7, -3.2], '#fffaf0', '#a08a70')
    eye(c, 3.6, -7.3, 1.2, a.mood, a.t)
    line(c, [2.4, -8.5, 4.9, -8.1], 0.8, '#7a4a34', false)
    for (const y of [-5.6, -4.8]) line(c, [5, y, 1.4, y + 1.2 + a.tw2 * 0.4], 0.28, 'rgba(60,34,30,0.75)', false)
  },
  // Bozkır marmotu (Ulan Batur): öfkeyle şişmiş tombul gövde, kara takke, iri ön dişler, küt kuyruk
  tarbagan: (c, a) => {
    const FUR = '#d2923e'
    const SH = '#7e4c1e'
    const puffed = 1 + a.tense * 0.14 + Math.sin(a.t * 3) * 0.02
    line(c, [-5, -2.4, -8, -2.6 + a.sway * 0.4, -9.6, -4 + a.sway * 0.8], 2.2, '#5a3420')
    for (const [x, s] of [[-3, 1], [2.6, -1]] as const) ell(c, x + a.step * s, -0.7, 2.1, 0.9, '#5a3420', '#2e1a14')
    ell(c, -0.8, -4.8, 5.6 * puffed, 4.6 * puffed, FUR, SH)
    dab(c, 1.6, -3.6, 3, 2.9, '#f2cc84')
    lit(c, -2.4, -7, 2.6, 1.1, 'rgba(255,238,190,0.55)')
    // bristles stand up along the back
    for (let i = 0; i < 4; i++) line(c, [-5.4 + i * 1.7, -7.4 - i * 0.7, -6.6 + i * 1.7 - a.tense, -8.8 - i * 0.7 - a.tense], 0.7, SH, false)
    ell(c, 1.8, -11.4 - a.tw * 0.3, 1.1, 1, '#8a5a30', '#4a2a18')
    ell(c, 3.4, -8.8, 3.3, 2.9, FUR, SH)
    dab(c, 3, -10.8, 2.5, 1, '#4a2c20')
    ell(c, 5.5, -7.6, 2, 1.6, '#f6dca4', '#a07840')
    dab(c, 6.9, -8.4, 0.8, 0.55, '#2a1a1a')
    poly(c, [5.2, -6.3, 7, -6.3, 6.8, -4.1 - a.open * 0.4, 5.4, -4.1 - a.open * 0.4], '#fffaf0', '#a89070')
    line(c, [6.1, -6.1, 6.1, -4.4], 0.3, '#a89070', false)
    eye(c, 4.2, -9.4, 1.15, a.mood, a.t)
    line(c, [2, -5.4, 4.6, -4.4 - a.tense], 1.3, '#8a5a30')
  },
  canadaGoose: (c, a) => {
    const FUR = '#94785e'
    const SH = '#4e3c34'
    const NECK = '#2c2a32'
    const low = a.mood === 'angry' ? 1 : a.tense
    legs(c, [-1.4, 1.2], -2.2, '#3a3438', a.step, 1)
    poly(c, [-4.4, -5.6, -8.8 - a.sway * 0.3, -6.8, -8, -4.2, -3.6, -3], NECK, '#16141a')
    dab(c, -5.2, -4.2, 1.6, 1, '#fbf4e6')
    ell(c, -0.6, -4.9, 5.4, 3.2, FUR, SH)
    dab(c, 2.6, -4.2, 2, 1.8, '#dcc8ae')
    shape(c, () => {
      c.moveTo(2.4, -6.6)
      c.quadraticCurveTo(-2, -8.8 - low * 2.6, -7.2, -6.2 - low * 3.4)
      c.quadraticCurveTo(-3.6, -3.4, 1.6, -4)
      c.closePath()
    }, '#745a48', SH)
    for (const k of [0, 1, 2]) line(c, [-4.8 + k * 2, -6 - low * (2 - k), -2.8 + k * 1.8, -4.6], 0.45, '#d8bc9c', false)
    const hx = 4.6 + low * 3.6
    const hy = -13.4 + low * 5.4 + a.tw * 0.4
    line(c, [3, -6.2, 3.2 + low, -9.6 + low * 2, hx - 0.7, hy + 0.6], 2.1, NECK)
    ell(c, hx, hy, 2.1, 1.8, NECK, '#16141a')
    dab(c, hx - 0.3, hy + 0.7, 1.1, 0.8, '#fdf8ec')
    const open = low * 1.1
    poly(c, [hx + 1.5, hy - 0.8, hx + 4.4, hy + 0.1 - open * 0.3, hx + 1.5, hy + 0.5], '#4a444c', '#16141a')
    poly(c, [hx + 1.5, hy + 0.5, hx + 3.8, hy + 0.7 + open, hx + 1.3, hy + 1.2 + open * 0.4], open > 0.3 ? '#e87a80' : '#4a444c', '#16141a')
    eye(c, hx + 0.5, hy - 0.5, 0.95, a.mood, a.t)
  },
  gull: (c, a) => {
    const f = a.flap
    const WHITE = '#fbfaf6'
    const WHITE_SH = '#c8d0dc'
    const GREY = '#b4bfcc'
    const GREY_SH = '#7a8698'
    const TIP = '#262430'
    // kanat: omuz → dirsek → uç; uç tüyleri koyu, üstünde beyaz benek. Uç dirseği geriden izler (kanat kamçı gibi kıvrılır)
    const lag = a.lag
    const wingOf = (dx: number, k: number, kt: number, fill: string, sh: string) => {
      const ex = -1.6 + dx
      const ey = -5.6 - k * 3.6
      const tx = -6.4 + dx + Math.abs(kt) * 1.2
      const ty = -5.2 - (k * 0.45 + kt * 0.55) * 6.4
      shape(
        c,
        () => {
          c.moveTo(2.2 + dx, -5.4)
          c.quadraticCurveTo(0.4 + dx, -6 - k * 2.4, ex, ey)
          c.lineTo(tx, ty)
          c.quadraticCurveTo(ex - 1.4, ey + 2.6 - k * 0.6, -2.4 + dx, -4.4)
        },
        fill,
        sh,
      )
      // uç: koyu üçgen
      const mx = ex + (tx - ex) * 0.55
      const my = ey + (ty - ey) * 0.55
      poly(c, [mx, my - 0.4, tx, ty, mx - 0.6 + (tx - ex) * 0.1, my + 1.2], TIP)
      dab(c, tx + (ex - tx) * 0.22, ty + (ey - ty) * 0.22 + 0.25, 0.32, 0.32, '#ffffff')
    }
    // kuyruk: kısa, beyaz, koyu uçlu; çırpışla hafifçe açılıp iner
    const ty = f * 0.45
    poly(c, [-3.4, -5.4, -7.6, -5.6 + ty, -6.7, -4.6 + ty, -7.6, -3.6 + ty, -3.4, -3.8], WHITE, WHITE_SH)
    line(c, [-7.2, -5.4 + ty, -6.6, -4.6 + ty, -7.2, -3.8 + ty], 0.45, TIP, false)
    // arka kanat (yukarıdayken görünür)
    if (f > -0.2) wingOf(1.4, f * 0.85, lag * 0.85, GREY_SH, '#566274')
    // gövde: ince uzun, göğüs öne dolgun
    shape(
      c,
      () => {
        c.moveTo(-4.6, -4.8)
        c.quadraticCurveTo(-1, -7.4, 3.2, -6.2)
        c.quadraticCurveTo(5.2, -5.2, 4.6, -3.6)
        c.quadraticCurveTo(1, -1.8, -4.6, -4)
      },
      WHITE,
      WHITE_SH,
    )
    // baş: çırpışa karşı hafifçe iner kalkar
    const hy = -f * 0.25
    ell(c, 4.4, -6.8 + hy, 2.2, 2.05, WHITE, WHITE_SH)
    // gaga: sarı, alt çenede kırmızı benek
    poly(c, [6.3, -7.3 + hy, 9.4, -6.7 + hy, 9, -6 + hy, 6.3, -5.9 + hy], '#f4c232', '#c8901c')
    dab(c, 8.4, -6.05 + hy, 0.42, 0.32, '#e0302a')
    // ön kanat
    wingOf(0, f, lag, GREY, GREY_SH)
    eye(c, 5, -7.3 + hy, 1.25, a.mood, a.t)
  },
  // Güvercin: tombul mavi-gri, boynunda yeşil hare, yelpaze kuyruk
  pigeon: (c, a) => bird(c, a, { body: '#8a90a6', bodySh: '#5c6278', wing: '#c8ccd8', wingSh: '#6a7088', beak: '#e0a040', beakLen: 1.9, tail: [-3.8, -5.4, -7.4, -7, -8, -4.6, -7, -2.6, -3.8, -2.8], tailCol: '#5c6278', rx: 4.9, ry: 3.5, band: '#7ad0a0' }),
  // Kuzgun: simsiyah, kalın gaga, tırtıklı kuyruk
  raven: (c, a) => bird(c, a, { body: '#2e2c3e', bodySh: '#15141c', wing: '#454260', wingSh: '#1b1a24', beak: '#c9a24a', beakLen: 3.6, tail: [-4, -5.4, -8, -6.6, -6.6, -5, -8.2, -4.4, -6.6, -3.4, -7.6, -2.4, -4, -2.8], tailCol: '#1b1a24', rx: 5, ry: 3.2 }),
  // And kerkenezi (La Paz): kızıl sırt, barut mavisi kanat, yanağında iki kara bıyık çizgisi, bantlı uzun kuyruk
  kestrel: (c, a) => {
    bird(c, a, { body: '#e08a4a', bodySh: '#8a4424', wing: '#5a78b4', wingSh: '#2c3e6c', beak: '#4a4454', beakLen: 1.9, tail: [-3.6, -5.2, -9.4, -6.4, -10, -3.2, -3.6, -2.8], tailCol: '#c8642e', rx: 4.4, ry: 3, belly: '#ffe6c0' })
    if (!a.fold) line(c, [-8.6, -5.9, -9, -3.5], 1.2, '#2a2230', false)
    const hy = a.fold ? -a.tw2 * 0.5 : -a.flap * 0.3
    dab(c, 3.8, -8.4 + hy, 1.8, 0.6, '#5a78b4')
    line(c, [5.6, -5.9 + hy, 5.4, -4.5 + hy], 0.8, '#2a2230', false)
    line(c, [3, -6.2 + hy, 2.8, -4.7 + hy], 0.8, '#2a2230', false)
    dab(c, 6.4, -6.3 + hy, 0.6, 0.6, '#f6c83c')
    for (const x of [-1, 0.6, 2]) dab(c, x, -3 - (x > 0 ? 0.6 : 0), 0.4, 0.5, '#8a4424')
  },
  // Bozkır kartalı (Ulan Batur): iri, koyu kahve; parmak uçlu geniş kanat, soluk ense, sarı kancalı gaga
  steppeEagle: (c, a) => {
    bird(c, a, { body: '#7a4a2c', bodySh: '#3e2218', wing: '#9a6438', wingSh: '#4a2a1a', beak: '#f2b83a', beakLen: 2.8, tail: [-3.8, -5.6, -9, -7, -9.6, -4.8, -9, -2.6, -3.8, -2.6], tailCol: '#4a2a1a', rx: 5.2, ry: 3.5 })
    if (!a.fold) {
      // finger feathers beyond the wing tip
      const f = a.flap
      for (const k of [0, 1, 2]) line(c, [-3 - k * 0.8, -5.2 - f * 4.8 + k * 0.7, -6 - k * 0.9, -5.6 - f * 6.4 + k * 1.2], 1, '#3e2218')
      line(c, [1.8, -5.4 - f * 1.2, -2.6, -5 - f * 3.6], 0.8, '#e8c080', false)
    }
    const hy = a.fold ? -a.tw2 * 0.5 : -a.flap * 0.3
    dab(c, 2.9, -7.4 + hy, 1.3, 1.1, '#e8c080')
    line(c, [8.4, -6.2 + hy, 8.3, -5 + hy], 0.9, '#3a3038', false)
    line(c, [5, -5.4 + hy, 7, -5.6 + hy], 0.6, '#f8dc78', false)
    // yellow feet tucked under the breast
    for (const x of [-0.6, 1.4]) line(c, [x, -1.4, x + 0.9, -0.3], 0.9, '#f2b83a')
  },
  // Saksağan: siyah-beyaz, uzun mavi-yeşil kuyruk; tünekte kanat kapalı
  magpie: (c, a) => bird(c, a, { body: '#22202c', bodySh: '#0e0d14', wing: '#f4f2ea', wingSh: '#2e5a78', beak: '#3a3640', beakLen: 2.4, tail: [-3.6, -5, -8.6, -4.6, -8.8, -2.8, -3.6, -3], tailCol: '#2e8a8a', rx: 4.4, ry: 3, belly: '#f4f2ea' }),
  // Kızıl kardinal (Honolulu): parlak kırmızı, sivri ibik, gagasının çevresinde kara maske, turuncu-kırmızı kalın gaga
  cardinal: (c, a) => {
    bird(c, a, { body: '#d02e2a', bodySh: '#8a1618', wing: '#b02224', wingSh: '#6e1214', beak: '#f08a38', beakLen: 2.6, tail: [-3.8, -5.2, -8.6, -6, -9, -3.4, -3.8, -3], tailCol: '#8a1618', rx: 4.6, ry: 3.1 })
    const hx = a.fold ? a.tw2 * 0.4 : 0
    const hy = a.fold ? -a.tw2 * 0.5 : -a.flap * 0.3
    poly(c, [2.6 + hx, -8 + hy, 3.2 + hx, -11.2 + hy, 5 + hx, -8.2 + hy], '#d02e2a', '#8a1618')
    dab(c, 6.2 + hx, -6.2 + hy, 1.3, 1.1, '#2a1a1c')
  },
  // Arı: tombul, iki siyah kuşak, vızıldayan kanat (hızlı çırpış + soluk iz), sallanan anten, nabız gibi atan iğne
  bee: (c, a) => {
    const f = a.flap
    const buzz = Math.sin(a.t * 47)
    c.save()
    c.translate(0, -4)
    c.rotate(a.sway * 0.07 - 0.04)
    c.translate(0, 4)
    // kanat izi: çırpışın öbür ucunda soluk kopya (hız bulanıklığı, tek yol)
    dab(c, -0.4, -8.4, 2.9, 2.2, 'rgba(232,246,255,0.3)', -0.2 - buzz * 0.5)
    ell(c, -1.6, -8, 1.5, 2.5, 'rgba(232,246,255,0.9)', undefined, -0.5 + buzz * 0.55)
    ell(c, 0.8, -8.2, 1.5, 2.6, 'rgba(232,246,255,0.9)', undefined, 0.2 + buzz * 0.55)
    poly(c, [-4.2, -4.8, -6.4 - Math.max(0, f) * 0.5, -4.1, -4.2, -3.4], '#2a2220')
    ell(c, 0, -4.1, 4.7, 3.5, '#f2c230', '#c8901c')
    line(c, [-2.4, -6.7, -3, -4.1, -2.4, -1.5], 1.2, '#2a2220', false)
    line(c, [0.2, -7.2, -0.3, -4.1, 0.2, -1], 1.2, '#2a2220', false)
    lit(c, 0.4, -5.2, 2.6, 1, 'rgba(255,250,214,0.4)')
    line(c, [3, -7, 4.4, -9 + a.sway * 0.4, 5.4 + a.sway * 0.3, -8.8 + a.sway * 0.6], 0.4, INK, false)
    eye(c, 2.9, -4.8, 1.3, a.mood, a.t)
    c.restore()
  },
  // Eşek arısı: ince belli, sivri iğneli, geriye yatık kanat; karnı nabız gibi kıvrılır, bacakları sarkar
  wasp: (c, a) => {
    const buzz = Math.sin(a.t * 53)
    const curl = a.sway * 0.5
    dab(c, -0.8, -8.4, 2.4, 3, 'rgba(232,246,255,0.28)', -0.75 - buzz * 0.4)
    ell(c, -1.4, -8, 1.2, 3.2, 'rgba(232,246,255,0.9)', undefined, -1 + buzz * 0.45)
    ell(c, 0.2, -8.4, 1.2, 3.2, 'rgba(232,246,255,0.9)', undefined, -0.5 + buzz * 0.45)
    line(c, [0.6, -3.4, 0, -1.6, -0.8 - curl * 0.5, -0.8], 0.35, INK, false)
    line(c, [2, -3.4, 2, -1.4, 1.4 - curl * 0.5, -0.6], 0.35, INK, false)
    shape(
      c,
      () => {
        c.moveTo(0, -5.4)
        c.quadraticCurveTo(-3.4, -7.6, -6.2, -4.6 + curl)
        c.lineTo(-8.2, -3.2 + curl * 1.8)
        c.lineTo(-6, -2.8 + curl)
        c.quadraticCurveTo(-3, -1.4, 0, -3.6)
      },
      '#f2a82e',
      '#c0741c',
    )
    line(c, [-2, -6, -2.4, -2.8], 0.9, '#1d1a22', false)
    line(c, [-4.2, -5.8 + curl * 0.5, -4.6, -2.8 + curl * 0.6], 0.9, '#1d1a22', false)
    ell(c, 1.4, -4.6, 2.1, 2, '#1d1a22')
    ell(c, 4.4, -5, 2.2, 2.1, '#f2c42e', '#c8901c')
    lit(c, 4.4, -5.3, 1.2, 0.6, 'rgba(255,250,214,0.4)')
    line(c, [4.6, -6.8, 6.2 + a.sway * 0.3, -8.6 + a.sway * 0.5], 0.4, INK, false)
    eye(c, 4.9, -5.3, 1.2, a.mood, a.t)
  },
  // Sivrisinek: incecik gövde, upuzun hortum, sarkan bacaklar; bacaklar uçuşta geriden salınır, karnı şişip iner
  mosquito: (c, a) => {
    const buzz = Math.sin(a.t * 59)
    const dr = a.sway * 0.7
    dab(c, -0.8, -8.6, 2.6, 3.2, 'rgba(226,238,255,0.26)', -0.6 - buzz * 0.4)
    ell(c, -1.6, -8.2, 1.3, 3.4, 'rgba(226,238,255,0.85)', undefined, -0.9 + buzz * 0.5)
    ell(c, 0.4, -8.6, 1.3, 3.4, 'rgba(226,238,255,0.85)', undefined, -0.3 + buzz * 0.5)
    line(c, [0, -4, -1.6 - dr * 0.4, -1.8, -3.2 - dr, -0.2], 0.4, '#2a2430')
    line(c, [1, -4, 0.6 - dr * 0.4, -1.6, -0.4 - dr, 0], 0.4, '#2a2430')
    line(c, [2, -4.2, 2.8 - dr * 0.3, -1.8, 2.4 - dr * 0.8, -0.2], 0.4, '#2a2430')
    ell(c, -2.8, -3.9, 3.2, 1.5 + a.sway * 0.12, '#b03a48', '#7e2430', -0.2)
    dab(c, -3.2, -4.5, 1.6, 0.4, 'rgba(255,170,170,0.5)', -0.2)
    ell(c, 1, -4.8, 1.9, 1.7, '#4a4458')
    ell(c, 3.6, -5.6, 1.8, 1.7, '#5a5468')
    line(c, [5, -5.2, 8.4, -2.8 + a.tw * 0.7], 0.5, '#c8302a')
    eye(c, 4, -5.9, 1.1, a.mood, a.t)
  },
  // Yılan: yerde kıvrılan gövde, kalkık baş; dalga kuyruktan başa yürür, baş ağır ağır tartar, dili çatal çatal çıkıp girer
  snake: (c, a) => {
    const ph = a.t * 7
    const amp = a.step ? 0.9 : 0.4
    // baş: yükselip alçalır, öne arkaya tartar
    const hx = Math.sin(a.t * 2.1) * 0.5
    const hy = Math.cos(a.t * 2.1) * 0.45 - a.tw * 0.5
    const pts: number[] = []
    // kuyruk ucu daha geniş kıvrılır
    for (let i = 0; i <= 8; i++) pts.push(-7.4 + i * 1.3, -1.7 + Math.sin(i * 0.95 + ph) * amp * (1.25 - i * 0.05))
    pts.push(3.8 + hx * 0.2, -3.4, 4.4 + hx * 0.6, -5.6 + hy * 0.5, 5.2 + hx, -7.2 + hy)
    line(c, pts, 2.5, '#5a9a3a')
    // sırt ışığı: gövdenin üst kenarı boyunca açık yeşil şerit (yuvarlak hacim)
    if (!halo) {
      c.save()
      c.translate(-0.25 * lx, -0.55)
      line(c, pts, 0.7, 'rgba(190,232,120,0.55)', false)
      c.restore()
    }
    for (let i = 1; i < 8; i += 2) dab(c, pts[i * 2], pts[i * 2 + 1] + 0.2, 0.75, 0.55, '#c8d85a')
    // dil: saniyede iki kez çıkar, uzarken titrer
    const fl = twitchAt(a.t, 0.9, 0.42)
    if (fl > 0.05) {
      const tx = 7.6 + hx + fl * 1.8
      const ty = -7.2 + hy
      const q = Math.sin(a.t * 40) * 0.25
      line(c, [7.4 + hx, ty, tx, ty + 0.2 + q], 0.4, '#e0303a', false)
      line(c, [tx, ty + 0.2 + q, tx + 0.8, ty - 0.6 + q], 0.35, '#e0303a', false)
      line(c, [tx, ty + 0.2 + q, tx + 0.8, ty + 0.8 + q], 0.35, '#e0303a', false)
    }
    ell(c, 5.7 + hx, -7.6 + hy, 2.6, 2, '#5a9a3a', '#3a7226')
    dab(c, 5.9 + hx, -6.6 + hy, 1.7, 0.6, '#c8d85a')
    eye(c, 6 + hx, -8.1 + hy, 1.1, a.mood, a.t)
  },
  // Rhesus maymunu (Jaipur, Galta Ji): dört ayak üstünde kum rengi post, pembe yüz ve kulak, kıvrık kuyruk; kuyruğu sallanır,
  // kaşlarını kaldırıp bakar, işarette çömelir, hamlede gövdesi uzar
  monkey: (c, a) => {
    const FUR = '#a88a64'
    const SH = '#6e5436'
    const FACE = '#e8a094'
    const s = a.step
    const crouch = a.tense * 1.2
    line(c, [-4.4, -5.6 + crouch * 0.3, -6.6, -7.4 + a.sway * 0.6, -6.8 + a.sway, -10 + a.sway * 0.4, -5.6 + a.sway * 1.2, -11.2], 0.9, FUR)
    legs(c, [-3, 2.4], -3.4 + crouch * 0.4, SH, s, 1.1)
    ell(c, -0.6, -5.4 + crouch * 0.5, 4.6, 3 - crouch * 0.25, FUR, SH, -0.12)
    lit(c, -1, -6.6 + crouch * 0.5, 2.6, 0.9, 'rgba(255,236,200,0.4)')
    dab(c, -0.2, -3.6 + crouch * 0.5, 3, 0.9, '#c8ae88')
    legs(c, [-1.6, 3.6], -3 + crouch * 0.4, FUR, -s, 1.1)
    // baş: kum rengi tepe, pembe yüz, iki pembe kulak; kaş seğirir
    const hy = -a.tw * 0.6 + crouch * 0.7
    ell(c, 2.9, -9.6 + hy, 0.8, 0.9, FACE, '#b8706a')
    ell(c, 4.6, -7.4 + hy, 2.9, 2.7, FUR, SH)
    ell(c, 5.6, -6.8 + hy, 2, 1.9, FACE, '#b8706a')
    dab(c, 6.6, -6 + hy, 0.9, 0.6, '#d88880')
    dab(c, 7.1, -6.2 + hy, 0.22, 0.2, '#5a2a2a')
    line(c, [4.6, -8.6 + hy - a.tw * 0.4, 6.6, -8.4 + hy - a.tw * 0.4], 0.35, SH, false)
    eye(c, 5.7, -7.5 + hy, 0.95, a.mood, a.t)
  },
  // Kertenkele: yere yapışık uzun gövde, açık bacaklar; kuyruğu S çizer, başını kaldırıp bakar, gerdanı atar
  lizard: (c, a) => {
    const s = a.step
    const w = Math.sin(a.t * 5.2)
    const w2 = Math.sin(a.t * 5.2 - 1.2)
    line(c, [-3.6, -3, -5.2, -2.2 + w * 0.5, -6.8, -2 + w2 * 0.9, -8.4, -3.2 - w * 0.9], 1.2, '#c8803a')
    line(c, [2.6, -3, 4 + s, -1.8, 4.6 + s, -0.4], 0.9, '#a8642a')
    line(c, [-2.6, -3, -4 - s, -1.8, -4.8 - s, -0.4], 0.9, '#a8642a')
    ell(c, 0, -3.4, 4.8, 2.1, '#c8803a', '#96561e', s * 0.05)
    for (const x of [-2.6, -0.6, 1.4]) dab(c, x, -4 - x * s * 0.05, 0.7, 0.5, '#f0b864')
    line(c, [1.4, -2.4, 2.2 - s, -1.2, 3.2 - s, -0.4], 0.9, '#c8803a')
    line(c, [-1.6, -2.4, -1.4 + s, -1.2, -0.4 + s, -0.4], 0.9, '#c8803a')
    // baş: ara sıra kalkar (etrafı kollar), gerdan nefesle şişer
    const hy = -a.tw * 1.1 + a.sway * 0.15
    dab(c, 4.4, -2.7 + hy * 0.6, 1.5, 0.8 + Math.max(0, Math.sin(a.t * 6)) * 0.45, '#f0c888')
    ell(c, 5.2, -4.4 + hy, 2.7, 2.1, '#d08a40', '#96561e')
    lit(c, 5.2, -4.8 + hy, 1.4, 0.6)
    const fl = twitchAt(a.t + 0.4, 1.7, 0.3)
    if (fl > 0.05) line(c, [7.7, -4 + hy, 7.9 + fl * 1.9, -3.7 + hy], 0.4, '#e0303a', false)
    eye(c, 5.6, -5 + hy, 1.15, a.mood, a.t)
  },
  // Caiman (Gatún): low olive body with a row of scutes, broad blunt snout, eye on a bump; the jaw opens while it signals
  caiman: (c, a) => {
    const s = a.step
    const w = Math.sin(a.t * 4.6)
    const HIDE = '#6a8a42'
    const SH = '#324a24'
    const jaw = a.tense ? 1.7 : 0.2 + a.tw * 0.4
    // tail: thick, swinging, saw-backed
    poly(c, [-3, -4.8, -7, -3.6 + w * 0.4, -10.6, -3.4 + w * 1.2, -7, -1.6 + w * 0.4, -3, -1.2], HIDE, SH)
    for (const [x, y] of [[-4.6, -4.6], [-6.4, -4 + w * 0.3], [-8, -3.7 + w * 0.6]] as const) poly(c, [x - 0.8, y + 0.5, x, y - 1.1, x + 0.8, y + 0.4], '#8aa84e')
    line(c, [2.4, -2.4, 3.6 + s, -1.4, 4.4 + s, -0.4], 1.3, SH)
    line(c, [-2.8, -2.4, -3.8 - s, -1.4, -3.2 - s, -0.4], 1.3, SH)
    ell(c, -0.4, -3.6, 4.6, 2.5, HIDE, SH)
    dab(c, -0.2, -1.8, 3.4, 0.7, '#dcd892')
    for (const x of [-3, -1.2, 0.6]) poly(c, [x - 0.9, -5.6, x, -7.1, x + 0.9, -5.6], '#8aa84e', SH)
    // lower jaw, mouth, upper jaw
    if (a.tense) poly(c, [3.6, -3.4, 8.6, -3.6, 8.4, -1.8 + jaw * 0.5, 3.8, -2.2], '#b03a44')
    poly(c, [3, -2.8, 8.4, -2.6 + jaw * 0.6, 8.2, -1.2 + jaw * 0.6, 3.2, -1.2], '#c8cc84', '#6a7a3c')
    shape(
      c,
      () => {
        c.moveTo(1.8, -5.6)
        c.bezierCurveTo(2.6, -8, 5.4, -7.4, 6, -5.8 - jaw * 0.2)
        c.bezierCurveTo(7.6, -6 - jaw * 0.3, 9.8, -5.4 - jaw * 0.4, 9.4, -3.6 - jaw * 0.2)
        c.quadraticCurveTo(6, -2.6, 2.4, -2.8)
      },
      HIDE,
      SH,
    )
    for (const x of [4.6, 6.2, 7.8]) poly(c, [x - 0.45, -3 - jaw * 0.12, x + 0.45, -3 - jaw * 0.12, x, -1.9 - jaw * 0.12], '#fffaf0')
    dab(c, 8.6, -5 - jaw * 0.35, 0.4, 0.3, SH)
    line(c, [1.4, -2.2, 2.2 - s, -1.2, 3 - s, -0.4], 1.3, HIDE)
    line(c, [-2, -2.2, -1.6 + s, -1.2, -0.8 + s, -0.4], 1.3, HIDE)
    eye(c, 4.2, -6.8, 1.35, a.mood, a.t)
  },
  // Coyote (Los Angeles): lean sand-grey hill dog, rust ears and muzzle, brush tail dipped in black held low; the back bristles as it winds up
  coyote: (c, a) => {
    const FUR = '#c8a078'
    const SH = '#6e4c3c'
    const RUST = '#b8683a'
    const s = a.step
    line(c, [-4.6, -5.4, -7.4, -3.6 + a.sway * 0.3, -9.8, -2.6 + a.sway * 0.7], 2.6, FUR)
    line(c, [-8.8, -3 + a.sway * 0.6, -10.4, -2.4 + a.sway * 0.8], 2, '#3a2c30', false)
    for (const [x, q] of [[-2.8, -1], [3.2, 1]] as const) line(c, [x, -4, x + s * q * 1.4, -0.7], 1.3, SH)
    ell(c, -0.6, -5.4, 5, 2.7, FUR, SH)
    dab(c, -0.4, -3.6, 3.6, 0.9, '#f6e4c4')
    for (let k = 0; k < 4; k++) line(c, [-3.8 + k * 1.9, -7.4, -4.6 + k * 1.9, -8.4 - a.tense * 1.2], 0.8, SH, false)
    for (const [x, q] of [[-3.8, 1], [2.2, -1]] as const) line(c, [x, -4, x + s * q * 1.4, -0.7], 1.4, RUST)
    const hy = a.tense * 1.2
    poly(c, [2.4, -10 + hy, 2.2 - a.tw, -14 + hy, 4.6, -11.2 + hy], RUST, SH)
    poly(c, [5, -10.8 + hy, 5.8 + a.tw * 0.4, -14 + hy, 7, -10.4 + hy], RUST, SH)
    ell(c, 4.6, -8.8 + hy, 3.1, 2.7, FUR, SH)
    ell(c, 7, -7.8 + hy, 2.1, 1.4, '#f6e4c4', RUST)
    dab(c, 8.8, -8.4 + hy, 0.75, 0.6, '#2a1a20')
    if (a.tense || a.mood === 'angry') poly(c, [6, -7 + hy, 8.4, -7 + hy, 7.4, -5.9 + hy], '#fffaf0', '#7a2c30')
    eye(c, 5, -9.6 + hy, 1.25, a.mood, a.t)
  },
  // Skunk (Montreal): plump black hill skunk, one white stripe running from brow to the great plume of a tail, which rises as a warning
  skunk: (c, a) => {
    const FUR = '#3c3648'
    const SH = '#1a1624'
    const W = '#fbf6ee'
    const up = a.mood === 'angry' ? 1 : a.tense
    shape(
      c,
      () => {
        c.moveTo(-2.8, -3)
        c.bezierCurveTo(-8, -3, -10 + up, -7, -8 + up * 2 + a.sway * 0.6, -11 - up * 2)
        c.bezierCurveTo(-6 + up * 2, -14.6 - up * 2, -1.6 + up, -12.6 - up * 2, -2.6 + up, -9.6 - up)
        c.quadraticCurveTo(-3.6, -7, -1.4, -5.4)
      },
      FUR,
      SH,
    )
    line(c, [-4, -4.6, -6.6 + up * 0.6, -7.4, -6 + up * 1.6 + a.sway * 0.5, -11 - up * 1.8], 1.7, W, false)
    legs(c, [-2.6, 2.8], -2, SH, a.step, 1.4)
    ell(c, 0, -4.4, 4.8, 3.3, FUR, SH)
    line(c, [-3.8, -6, 0, -7.2, 3, -6.8], 1.5, W, false)
    for (const x of [2.8, 5.4]) ell(c, x, -9.2 - a.tw * 0.3, 1, 1, FUR, SH)
    ell(c, 4.4, -6.6, 3, 2.6, FUR, SH)
    line(c, [2.6, -8.4, 4.6, -9, 6, -7.6], 1, W, false)
    ell(c, 6.6, -5.5, 1.5, 1.1, '#5c5468', SH)
    dab(c, 7.9, -5.9, 0.6, 0.5, '#f0a0a8')
    eye(c, 5, -6.9, 1.2, a.mood, a.t)
    if (up > 0.3) for (let k = 0; k < 3; k++) dab(c, -9 - k * 1.6, -9 + k * 1.4 + a.sway * 0.4, 0.9 + k * 0.3, 0.8 + k * 0.2, `rgba(176,214,96,${0.6 - k * 0.15})`)
  },
  // Bamboo rat (Chongqing): round grey-brown burrower with tiny ears, cream cheeks and two long orange front teeth; a splinter of bamboo in its paws
  bambooRat: (c, a) => {
    const FUR = '#9c8478'
    const SH = '#54403e'
    const p = 1 + a.tense * 0.1 + Math.sin(a.t * 3.2) * 0.02
    line(c, [-4.8, -2.2, -7.6, -1.6 + a.sway * 0.3, -9.2, -2.6 + a.sway * 0.6], 1.2, '#e0a898')
    for (const [x, q] of [[-2.6, 1], [2.6, -1]] as const) ell(c, x + a.step * q, -0.7, 1.9, 0.8, '#e8b4a0', '#8a5a50')
    ell(c, -0.8, -4.8, 5.4 * p, 4.4 * p, FUR, SH)
    dab(c, 0.8, -3, 3.2, 2, '#d8c0a8')
    lit(c, -2.6, -7, 2.4, 1, 'rgba(255,236,206,0.45)')
    ell(c, 1.6, -10 - a.tw * 0.3, 1, 0.9, '#d89c90', SH)
    ell(c, 3.4, -7.4, 3.4, 3, FUR, SH)
    ell(c, 4.6, -5.9, 2.4, 1.7, '#ecd8b8', '#a08468')
    dab(c, 6.9, -7, 0.8, 0.6, '#d87880')
    const g = a.open * 0.5
    poly(c, [4.8, -4.9, 6.5, -4.9, 6.3, -2.6 - g, 5.1, -2.6 - g], '#f0a03c', '#8a4a14')
    line(c, [5.65, -4.7, 5.65, -3], 0.3, '#8a4a14', false)
    eye(c, 4, -8.3, 1.2, a.mood, a.t)
    line(c, [4.4, -1.4, 9, -4.2 - a.tense], 1.5, '#8cb84c')
    for (const u of [0.35, 0.7]) dab(c, 4.4 + 4.6 * u, -1.4 - 2.8 * u, 0.35, 0.8, '#4e7a2c')
    line(c, [2.4, -3.6, 5, -2], 1.2, SH)
  },
  // Palm civet (Yogyakarta): long low coffee thief: grey coat with rows of dark spots, black mask with a white brow, ringed tail, a red cherry in its teeth
  civet: (c, a) => {
    const FUR = '#a89c8a'
    const SH = '#4c4240'
    const s = a.step
    const tail = [-4.6, -4.8, -7.4, -6.4 + a.sway * 0.4, -8.4, -9.4 + a.sway * 0.6, -7 + a.sway * 0.4, -11.4]
    line(c, tail, 2.2, FUR)
    for (const [x, y] of [[-6.2, -5.7], [-7.9, -7.9], [-8.1, -10]] as const) line(c, [x - 1, y + 0.4 + a.sway * 0.4, x + 1, y - 0.4 + a.sway * 0.4], 0.9, SH, false)
    legs(c, [-3.2, -1.4, 2, 3.6], -2.6, SH, s, 1.2)
    ell(c, -0.4, -4.6, 5.4, 2.6, FUR, SH)
    for (let j = 0; j < 2; j++) for (let k = 0; k < 4; k++) dab(c, -3.8 + k * 2 + j * 0.8, -5.8 + j * 1.7, 0.65, 0.5, SH)
    const hy = a.tense * 0.9
    for (const x of [3, 5.8]) ell(c, x, -10.4 + hy - a.tw * 0.3, 1.1, 1.3, FUR, SH)
    ell(c, 4.6, -8 + hy, 3, 2.5, FUR, SH)
    dab(c, 5, -7.4 + hy, 2.6, 1.6, '#3a3034')
    line(c, [3, -9.4 + hy, 4.4, -10 + hy, 6, -9.4 + hy], 0.9, '#f8f0e0', false)
    ell(c, 7, -6.8 + hy, 1.7, 1.2, '#e8dcc8', SH)
    dab(c, 8.4, -7.3 + hy, 0.65, 0.5, '#2a1a20')
    ell(c, 8, -5.2 + hy, 1.1, 1.1, '#e0382e', '#7a1018')
    dab(c, 7.7, -5.6 + hy, 0.35, 0.3, '#ffd0c0')
    eye(c, 5, -8.2 + hy, 1.25, a.mood, a.t)
  },
  // Rhinoceros hornbill (Kuala Lumpur): black forest bird, white tail with one bar, a huge honey bill with a red-orange horn curling up on it
  hornbill: (c, a) => {
    const f = a.flap
    const INKY = '#2e2c40'
    const SH = '#14121e'
    poly(c, [-3.6, -4.6, -9, -5.6, -9.4, -2.6, -3.4, -2.6], '#f8f4ea', '#a8a4b0')
    line(c, [-7, -5.2, -7.2, -2.7], 1.2, INKY, false)
    const wing = (dx: number, col: string) =>
      shape(
        c,
        () => {
          c.moveTo(2 + dx, -5.6)
          c.quadraticCurveTo(-1.6 + dx, -7 - f * 5.4, -5.4 + dx, -5.4 - a.lag * 7.4)
          c.lineTo(-5 + dx, -3.8 - a.lag * 5.4)
          c.lineTo(-3.6 + dx, -4 - a.lag * 3.8)
          c.quadraticCurveTo(-1 + dx, -2.6, 2 + dx, -3)
        },
        col,
        SH,
      )
    wing(1.2, '#45435c')
    ell(c, -0.4, -4.2, 4.4, 2.7, INKY, SH)
    dab(c, -0.8, -2.5, 2.6, 1, '#f8f4ea')
    wing(-0.4, '#38364c')
    line(c, [-4 - 0.4, -5 - a.lag * 5.6, 0, -5 - f * 2.6], 0.6, '#f8f4ea', false)
    ell(c, 3.8, -6.2, 2.4, 2.2, INKY, SH)
    const op = a.mood === 'angry' ? 0.9 : a.tense * 0.6
    poly(c, [5.2, -5.4 + op * 0.2, 9.6, -4 + op, 5, -4.4 + op * 0.5], '#e8a83a', '#8a4a14')
    shape(
      c,
      () => {
        c.moveTo(4.8, -7.6)
        c.quadraticCurveTo(8.6, -8, 10.6, -4.2)
        c.quadraticCurveTo(7.6, -5.4, 5, -5)
      },
      '#ffd05a',
      '#a8641c',
    )
    shape(
      c,
      () => {
        c.moveTo(4, -7.6)
        c.quadraticCurveTo(5.2, -10.8, 9.2, -10.6)
        c.quadraticCurveTo(8, -9.6, 8.6, -7.6)
        c.quadraticCurveTo(6.4, -7.8, 4, -7.6)
      },
      '#f05a30',
      '#8a1c1c',
    )
    dab(c, 6.2, -8.7, 1.1, 0.5, '#ffb45a')
    eye(c, 4, -6.7, 1.15, a.mood, a.t)
  },
  // Sincap: kızıl-kahve gövde, sırtın üstüne kıvrılan gür kuyruk, püsküllü kulak, ak göğüs; kuyruğu ağır ağır dalgalanır,
  // kulağı seğirir, burnu koklar; ön patiler göğsünde
  squirrel: (c, a) => {
    const FUR = '#c46a32'
    const SH = '#8a4220'
    const w = a.sway
    const sn = Math.sin(a.t * 13) * 0.15 + a.tw * 0.3
    shape(
      c,
      () => {
        c.moveTo(-3, -2.2)
        c.quadraticCurveTo(-8.6 - w * 0.4, -3.2, -7.8 - w * 0.6, -8.6)
        c.quadraticCurveTo(-7.2 - w * 0.7, -12.8, -3 - w * 0.4, -12)
        c.quadraticCurveTo(-0.8 - w * 0.2, -11.4, -2.2 - w * 0.2, -9.2)
        c.quadraticCurveTo(-4.6, -9.4, -4.6, -7.4)
        c.quadraticCurveTo(-4.4, -5, -1.6, -4.6)
      },
      FUR,
      SH,
    )
    if (!halo) {
      line(c, [-6.6 - w * 0.5, -5, -6.9 - w * 0.6, -9, -4.4 - w * 0.4, -11.2], 0.5, 'rgba(244,170,110,0.7)', false)
      for (const [x, y] of [[-7.4, -7], [-5.4, -11.6], [-3, -11.8]] as const) dab(c, x - w * 0.5, y, 0.6, 0.35, 'rgba(255,214,170,0.55)')
    }
    legs(c, [-1.6, 2.4], -2, '#9a5228', a.step, 1)
    ell(c, 0.2, -4.2, 3.9, 3.1, FUR, SH, -0.2)
    dab(c, 1.8, -3.6, 1.7, 1.9, '#f4e2c4')
    lit(c, -0.2, -5.2, 2, 0.8)
    line(c, [2.6, -4.6, 3.6, -3.6], 0.8, '#b05c2a')
    // baş: kulak püskülü, burun ucu seğirir
    poly(c, [2.4, -8.2, 2.4 - a.tw * 0.6, -11.4, 3.9, -8.8], FUR, SH)
    line(c, [2.4 - a.tw * 0.6, -11.4, 2.2 - a.tw * 0.7, -12.2], 0.5, '#8a4220', false)
    ell(c, 4, -6.8, 2.7, 2.3, FUR, SH)
    dab(c, 5.4, -6, 1.5, 1, '#f4e2c4')
    dab(c, 6.6, -6.5 + sn, 0.5, 0.42, '#3a2218')
    line(c, [6, -5.8 + sn, 7.6, -5.4], 0.22, 'rgba(58,26,20,0.7)', false)
    eye(c, 4.4, -7.4, 1.15, a.mood, a.t)
  },
  // Fare: gri gövde, pembe yuvarlak kulak, sivri burun; kuyruğu kamçılanır, kulağı seğirir, burnu ve bıyıkları koklar
  rat: (c, a) => {
    const w = Math.sin(a.t * 4.4)
    const sn = Math.sin(a.t * 15) * 0.18
    line(c, [-4.6, -2.6, -6.2, -1.5 - w * 0.3, -7.6, -2 + w * 0.7, -8.6, -3.8 - w * 0.8 + a.step * 0.4], 0.7, '#f0a0a8')
    legs(c, [-2.6, 2.6], -2, '#e87a8a', a.step, 0.9)
    ell(c, -0.6, -3.5, 4.9, 3.2, '#8a8490', '#5e5868')
    lit(c, -0.8, -4.4, 2.6, 0.9, 'rgba(236,230,244,0.3)')
    poly(c, [3, -5.8, 8.2, -3 + sn, 3.4, -1.6], '#9a94a0', '#5e5868')
    ell(c, 2.4, -6.8, 2, 2 - a.tw * 0.55, '#f0a0a8', '#c8707e', a.tw * 0.35)
    dab(c, 8, -3.1 + sn, 0.7, 0.7, '#e84a6a')
    line(c, [6.4, -2.9 + sn, 7.2, -1.4 - sn], 0.3, INK, false)
    line(c, [6.2, -3.4 + sn, 7.4, -4.8 - sn], 0.25, '#4a4450', false)
    eye(c, 4.6, -4.4, 1.15, a.mood, a.t)
  },
  // Kurbağa: bodur yeşil gövde, tepede iki pörtlek göz; gırtlağı şişip iner, havada bacaklar uzar
  frog: (c, a) => {
    if (a.air) {
      line(c, [-3, -3, -6, -1.6, -8.4, 0.6], 1.3, '#3a7a24')
      line(c, [3.4, -3, 5.6, -1], 1.1, '#3a7a24')
    } else {
      ell(c, -3.8, -1.9, 2.9, 1.9, '#3a7a24')
      line(c, [3.2, -2.6, 4.4 + a.step * 0.8, -0.6], 1.2, '#3a7a24')
    }
    ell(c, 0, -3.9, 5.2, 3.7, '#5aa83a', '#3a7a24')
    lit(c, -0.4, -5, 2.8, 1.1, 'rgba(214,248,150,0.34)')
    // gırtlak kesesi: devriyede ağır ağır şişer, işarette hızla atar
    const croak = a.tense ? Math.abs(Math.sin(a.t * 14)) : Math.max(0, a.sway)
    dab(c, 1.2 + croak * 0.5, -2.5, 3 + croak * 0.7, 1.5 + croak * 0.5, '#e8e070')
    dab(c, 0.6, -2.9, 1.6, 0.5, 'rgba(255,255,220,0.55)')
    ell(c, 0.2, -7.3, 2, 2, '#5aa83a')
    ell(c, 4, -7.1, 2, 2, '#5aa83a')
    eye(c, 0.5, -7.4, 1.3, a.mood, a.t)
    eye(c, 4.3, -7.2, 1.3, a.mood, a.t)
    line(c, [1.6, -4.3, 3.4, -3.9, 5, -4.4], 0.45, '#1e4a14', false)
    for (const [x, y] of [[-2.6, -5.2], [-3.4, -3.6]] as const) dab(c, x, y, 0.5, 0.4, '#3a7a24')
  },
  // Tavşan: bembeyaz, iki uzun kulak, ponpon kuyruk; kulakları ayrı ayrı seğirir, burnu kıpır kıpır
  hare: (c, a) => {
    if (a.air) {
      line(c, [-3, -3, -6.4, -1], 1.5, '#e4e8f0')
      line(c, [2.6, -3.4, 5.4, -1.6], 1.1, '#e4e8f0')
    } else {
      ell(c, -2.2, -1.2, 3.1, 1.2, '#e4e8f0')
      line(c, [2.6, -3, 3, -0.6], 1.1, '#f4f6fa')
    }
    ell(c, -5.4, -4.8 + a.tw2 * 0.4, 1.5, 1.5, '#ffffff')
    ell(c, -1, -4.1, 4.5, 3.5, '#f4f6fa', '#c8d0dc')
    // kulaklar: işarette geriye yatar, devriyede biri ara sıra kırpılır
    const er = a.air ? -0.9 : a.tense ? -0.7 * a.tense : a.sway * 0.05
    const ex = a.air ? 1.4 : a.tense * 1.1
    const ey = a.air ? 1.3 : a.tense * 0.9
    ell(c, 1.9 - ex, -10.2 + ey, 1, 2.6, '#e4e8f0', undefined, -0.3 + er - a.tw * 0.35)
    ell(c, 3.7 - ex, -10.4 + ey, 1, 2.6, '#f4f6fa', undefined, 0.08 + er + a.tw2 * 0.3)
    if (!a.air && !a.tense) line(c, [3.7 + a.tw2 * 0.5, -11.6, 3.8, -9.4], 0.45, '#e8a0b0', false)
    ell(c, 3.4, -7, 2.7, 2.4, '#f4f6fa', '#c8d0dc')
    dab(c, 5.9, -6.6 + Math.sin(a.t * 13) * 0.14, 0.6, 0.5, '#e8708a')
    dab(c, 4.6, -5.6, 0.9, 0.55, 'rgba(240,150,170,0.4)')
    eye(c, 3.9, -7.5, 1.15, a.mood, a.t)
  },
  // Koç: yünlü kabarık gövde, koyu yüz, kıvrık koca boynuz; işarette başını eğip ön ayağıyla yeri eşeler, hamlede boynuz önde
  ram: (c, a) => {
    const wind = a.st === 'windup'
    const low = wind ? a.tense : a.st === 'charge' ? 1.2 : a.st === 'stun' ? 0.7 : 0
    // ön ayak yeri eşeler (işaret)
    const paw = wind ? Math.max(0, Math.sin(a.t * 17)) : 0
    legs(c, [-3.6, -1.6, 1.6], -3.4, '#3a2e28', a.step, 1.1)
    line(c, [3.4, -3.4, 3.4 - a.step * 1.2 + paw * 1.4, -0.55 - paw * 1.3], 1.1, '#3a2e28')
    ell(c, -5.2, -5.6 + a.sway * 0.25, 1.1, 0.9, '#e2dac6')
    puff(c, -0.8, -5.9, 3.7, 1.9, 8, 2.1, '#efe8d6', '#b8ac90')
    lit(c, -1, -7, 2.8, 0.9, 'rgba(255,252,236,0.5)')
    // baş: adımla hafifçe sallanır, işarette ve hamlede öne-aşağı iner
    c.save()
    c.translate(2.6, -6.4)
    c.rotate(low * 0.42 + a.step * 0.04)
    c.translate(-2.6 + low * 0.5, 6.4 + low * 0.4)
    ell(c, 4.9, -6, 2.4, 2.8, '#4e3e34', '#2e2420', 0.25)
    dab(c, 5.9, -4.1, 0.9, 0.6, '#7a6658')
    ell(c, 3.6, -8, 2.7, 2.7, '#a8824a', '#6a4c26')
    if (!halo) {
      c.beginPath()
      c.arc(3.6, -8, 1.3, 0.4, Math.PI * 1.7)
      c.strokeStyle = '#5a4022'
      c.lineWidth = 0.55
      c.stroke()
      c.beginPath()
      c.arc(3.6, -8, 2.05, Math.PI * 1.05, Math.PI * 1.6)
      c.strokeStyle = 'rgba(255,232,180,0.5)'
      c.lineWidth = 0.4
      c.stroke()
    }
    eye(c, 5.6, -6.3, 1.05, a.mood, a.t)
    c.restore()
    // hamlede burnundan buhar
    if (!halo && (wind || a.st === 'charge')) {
      const k = (a.t * 3.2) % 1
      dab(c, 7.6 + k * 2.2, -3.6 + low - k * 0.8, 0.5 + k * 0.7, 0.4 + k * 0.5, `rgba(255,255,255,${(0.7 * (1 - k)).toFixed(3)})`)
    }
  },
  // Yarasa: mor, iki yana açılan oymalı kanat, sivri kulak, beyaz diş; kanat ucu omzu geriden izler, kulakları oynar
  bat: (c, a) => {
    const f = a.flap
    // uç: çırpışın biraz gerisinden gelir (zar esner)
    const g = a.lag
    const by = -f * 0.5
    for (const k of [-1, 1]) poly(c, [k * 1.6, -6 + by, k * 4.4, -6.6 - f * 2.2 + by, k * 7.4, -6.2 - g * 3.6, k * 7.2, -3.2 - g * 1.9, k * 5.4, -4.2 - f * 1, k * 4.2, -2 - f * 0.4, k * 2.8, -3.4 + by, k * 1.6, -2.2 + by], '#4a3a5a', '#2a1e34')
    // kanat kemikleri
    for (const k of [-1, 1]) line(c, [k * 1.8, -5.6 + by, k * 4.4, -6.2 - f * 2.2 + by, k * 5.4, -4.4 - f * 1], 0.3, '#7a6692', false)
    poly(c, [-2.2, -6.4 + by, -2.6 - a.tw * 0.5, -9.2 + by, -0.6, -7.2 + by], '#3a2c48')
    poly(c, [2.2, -6.4 + by, 2.6 + a.tw2 * 0.5, -9.2 + by, 0.6, -7.2 + by], '#3a2c48')
    ell(c, 0, -4.4 + by, 2.9, 3.1, '#5a4670', '#34264a')
    lit(c, 0, -5 + by, 1.5, 0.8, 'rgba(206,184,240,0.3)')
    eye(c, -1.2, -5.1 + by, 1, a.mood, a.t)
    eye(c, 1.3, -5.1 + by, 1, a.mood, a.t)
    poly(c, [-0.9, -3.1 + by, -0.5, -1.7 + by, -0.1, -3.1 + by], '#f8f4e8')
    poly(c, [0.3, -3.1 + by, 0.7, -1.7 + by, 1.1, -3.1 + by], '#f8f4e8')
  },
  // Kirpi: sırtı baştan sona sivri diken (üstüne basılmaz), açık renk burun; dikenleri dalga dalga kabarır, burnu koklar
  hedgehog: (c, a) => {
    legs(c, [-2.6, 2], -1.8, '#c8b48a', a.step, 1)
    const n = 6
    const tips: number[] | null = halo ? null : []
    shape(
      c,
      () => {
        c.moveTo(-5.6, -0.9)
        for (let i = 0; i < n; i++) {
          const a0 = Math.PI + (i / n) * Math.PI * 0.94
          const a1 = Math.PI + ((i + 0.5) / n) * Math.PI * 0.94 + Math.sin(a.t * 3.1 + i * 0.9) * 0.05
          const a2 = Math.PI + ((i + 1) / n) * Math.PI * 0.94
          if (i === 0) c.lineTo(-1 + Math.cos(a0) * 4.6, -2.6 + Math.sin(a0) * 3.6)
          // kabarma dalgası kuyruktan başa yürür
          const br = 1 + Math.sin(a.t * 4.6 - i * 0.8) * 0.07
          const tx = -1 + Math.cos(a1) * 7.2 * br
          const ty = -2.6 + Math.sin(a1) * 6.4 * br
          tips?.push(tx, ty)
          c.lineTo(tx, ty)
          c.lineTo(-1 + Math.cos(a2) * 4.6, -2.6 + Math.sin(a2) * 3.6)
        }
        c.lineTo(3.6, -0.9)
      },
      '#6a4a30',
      '#3a2618',
    )
    // Kirpinin uçları zemindeki dikenle aynı sıcak yüzü taşır. Altı ayrı çizgi yerine tek yol.
    if (tips) {
      c.beginPath()
      for (let i = 0; i < tips.length; i += 2) {
        const dx = tips[i] + 1
        const dy = tips[i + 1] + 2.6
        c.moveTo(-1 + dx * 0.65, -2.6 + dy * 0.65)
        c.lineTo(-1 + dx * 0.94, -2.6 + dy * 0.94)
      }
      c.strokeStyle = cbc('#ff5f52')
      c.lineWidth = 1.25
      c.stroke()
      c.strokeStyle = '#fff0c5'
      c.lineWidth = 0.55
      c.stroke()
    }
    const sn = Math.sin(a.t * 12) * 0.16 - a.tw * 0.6
    ell(c, 4.4, -2.6 + sn * 0.4, 2.8, 2.2, '#e0cfa8', '#b8a47a')
    dab(c, 3, -1.6 + sn * 0.4, 0.8, 0.5, 'rgba(232,150,140,0.5)')
    dab(c, 7 , -2.5 + sn, 0.75, 0.7, '#1d1a22')
    eye(c, 4.4, -3.3 + sn * 0.4, 1.05, a.mood, a.t)
  },
  // Yaban domuzu: iri koyu gövde, sırtında düz yele, yukarı kıvrık beyaz diş; yelesi kıpırdar, kuyruğu sallanır, burnu yeri koklar
  boar: (c, a) => {
    line(c, [-5.8, -5.6, -7.2, -6.4 + a.sway * 0.5, -6.8 + a.sway * 0.4, -7.8 + a.sway * 0.3], 0.5, '#3e2c20')
    legs(c, [-3.6, -1.6, 1.8, 3.6], -2.6, '#2e2018', a.step, 1.2)
    const b = Math.sin(a.t * 5) * 0.3
    // yele düz bir kavis: sivri kıllar kırmızı hatla kirpiye benziyordu, kirpiye basılmaz (elle oynanan Karlovy Vary)
    ell(c, -0.9 - b * 0.4, -6.5, 4.5, 2.9, '#2e2018')
    ell(c, -0.8, -4.9, 5.5, 3.5, '#6a4c38', '#3e2c20')
    lit(c, -1, -6, 3, 1, 'rgba(226,186,150,0.3)')
    // baş: adımla sallanır, ara sıra yeri koklar
    const hy = a.step * 0.25 + a.tw * 0.8
    poly(c, [2.6, -7.6 + hy, 3 - a.tw2 * 0.6, -9.8 + hy, 4.6, -8 + hy], '#3e2c20')
    ell(c, 4.6, -4.5 + hy, 3, 2.7, '#80604a', '#4e382a')
    ell(c, 7.2, -3.7 + hy + Math.sin(a.t * 11) * 0.1, 1.4, 1.6, '#c89a86', '#96705c')
    dab(c, 7.5, -3.7 + hy, 0.3, 0.5, '#6a3e34')
    poly(c, [5.2, -2.6 + hy, 5.9, -5.6 + hy, 6.6, -2.8 + hy], '#f8f4e8')
    eye(c, 4.6, -5.5 + hy, 1.1, a.mood, a.t)
  },
  // Tilki (Edinburgh): kızıl-turuncu, beyaz göğüs ve yanak, kara çoraplı ince bacak, ucu beyaz gür kuyruk; kuyruğu salınır,
  // kulağı seğirir, burnu havayı koklar
  fox: (c, a) => {
    const FUR = '#d2661e'
    const SH = '#8e3c10'
    const w = a.sway
    // gür kuyruk: uç beyaz
    shape(
      c,
      () => {
        c.moveTo(-3.6, -3.4)
        c.quadraticCurveTo(-9 - w * 0.4, -3.6, -10.6 - w * 0.7, -7.6)
        c.quadraticCurveTo(-8.4 - w * 0.4, -9.6, -5.6, -6.6)
        c.quadraticCurveTo(-4.4, -5.4, -3.4, -5.4)
      },
      FUR,
      SH,
    )
    dab(c, -10 - w * 0.65, -7.6, 1.5, 1.2, '#f8f2e6', 0.6)
    legs(c, [-3.2, -1.6, 1.8, 3.2], -2.6, '#3a2418', a.step, 1)
    ell(c, -0.4, -4.6, 5, 2.9, FUR, SH)
    dab(c, 2.4, -3.8, 2.2, 1.4, '#f8f0e0')
    lit(c, -1, -5.8, 2.8, 0.8, 'rgba(255,200,140,0.45)')
    // baş: sivri kulak, uzun ince burun
    const hy = a.step * 0.2 + a.tw * 0.4
    poly(c, [3.2, -7 + hy, 3.6 - a.tw2 * 0.5, -10.6 + hy, 5, -7.6 + hy], FUR, SH)
    poly(c, [3.8, -7.4 + hy, 3.9, -9.4 + hy, 4.5, -7.8 + hy], '#3a2418')
    poly(c, [3.4, -7.2 + hy, 8.6, -4.6 + hy + Math.sin(a.t * 9) * 0.1, 3.6, -3 + hy], FUR, SH)
    poly(c, [4.4, -4.6 + hy, 8.2, -4.4 + hy, 4.6, -3.1 + hy], '#f8f0e0')
    dab(c, 8.6, -4.7 + hy, 0.6, 0.5, '#2a1a12')
    eye(c, 5, -5.8 + hy, 1.05, a.mood, a.t)
  },
  // Mongoz (Honolulu): ince uzun, yassı gövdeli kahverengi-gri, kısa bacak, sivri burun, küçük yuvarlak kulak, sivrilen kuyruk;
  // kuyruğu kıvrılıp açılır, başı dikilip etrafa bakar
  mongoose: (c, a) => {
    const FUR = '#8a7254'
    const SH = '#54402a'
    const w = a.sway
    line(c, [-6, -3.4, -9.4 - w * 0.5, -3.8 - w * 0.6, -12 - w * 0.8, -2.6 - w * 0.4], 1.6, FUR)
    line(c, [-6, -3.4, -9.4 - w * 0.5, -3.8 - w * 0.6, -12 - w * 0.8, -2.6 - w * 0.4], 0.6, '#a89070', false)
    legs(c, [-4, -2, 2.4, 4.2], -2.2, '#4a3622', a.step, 1.1)
    ell(c, -0.8, -3.9, 6.4, 2.5, FUR, SH)
    for (const x of [-4, -1.6, 0.8, 3.2]) line(c, [x, -5.6, x + 0.4, -3.2], 0.3, 'rgba(60,40,22,0.35)', false)
    lit(c, -1, -5.1, 3.4, 0.7, 'rgba(240,222,178,0.45)')
    const hy = a.tw * 0.7 + a.step * 0.2
    ell(c, 4.6, -5.4 + hy, 2.4, 2.1, FUR, SH)
    poly(c, [5.6, -6.2 + hy, 9.4, -4.7 + hy, 5.6, -3.8 + hy], '#9c8462', SH)
    dab(c, 9.4, -4.8 + hy, 0.6, 0.55, '#2a1a12')
    ell(c, 3.2, -7.2 + hy - a.tw2 * 0.4, 0.9, 0.9, FUR, SH)
    eye(c, 5.2, -5.9 + hy, 1.05, a.mood, a.t)
  },
  // Keçi: beyaz, geriye kıvrık boynuz, sakal, dik kuyruk; kuyruğu çırpar, sakalı sallanır, başı adımla iner kalkar
  goat: (c, a) => {
    legs(c, [-3.6, -1.8, 1.8, 3.4], -3.6, '#c8bea8', a.step, 1)
    const fl = a.tw2 * 1.4
    poly(c, [-5, -7, -6.6 - fl * 0.6, -9.4 + fl, -4, -6.4], '#f0eae0', '#c8bea8')
    ell(c, -0.8, -5.6, 5, 3, '#f0eae0', '#c8bea8')
    lit(c, -1, -6.6, 2.8, 0.9, 'rgba(255,255,244,0.5)')
    const hy = a.step * 0.3 - a.tw * 0.5
    line(c, [4, -10 + hy, 2.6, -11.9 + hy, 0.8, -12 + hy], 0.8, '#8a7a5a')
    line(c, [5, -9.9 + hy, 4, -12 + hy, 2.4, -12.4 + hy], 0.8, '#a8966e')
    // sakal: başın hareketini geriden izler
    poly(c, [5.6, -6 + hy, 5.4 - a.sway * 0.5 - a.step * 0.4, -3.4 + hy, 6.8, -5.8 + hy], '#e0d8c8')
    ell(c, 2.9, -8.3 + hy, 1.3, 0.7, '#e0d8c8', undefined, 0.5 + a.tw * 0.6)
    ell(c, 4.9, -8 + hy, 2.5, 2.3, '#f0eae0', '#c8bea8')
    ell(c, 7, -7.2 + hy, 1.5, 1.3, '#f6f2ea')
    dab(c, 8, -7.4 + hy, 0.45, 0.4, '#3a2a20')
    // geviş: çene ağır ağır oynar
    line(c, [6.4, -6.5 + hy, 7.6 + Math.sin(a.t * 6) * 0.2, -6.4 + hy + Math.sin(a.t * 6) * 0.12], 0.3, '#7a6a58', false)
    eye(c, 5.1, -8.5 + hy, 1.05, a.mood, a.t)
  },
  // Akrep: yassı gövde, başın üstüne kıvrılan iğneli kuyruk, önde iki kıskaç; kuyruk yay gibi gerilip iğneyi öne sallar,
  // kıskaçlar sırayla açılıp kapanır
  scorpion: (c, a) => {
    for (let i = 0; i < 3; i++) {
      const s = (i % 2 ? a.step : -a.step) * 0.6
      line(c, [-2.6 + i * 2.2, -2.2, -3.2 + i * 2.2 + s, -0.5], 0.7, '#7a4a1e')
    }
    // kuyruk: boğumlar köke yakın az, uçta çok oynar; iğne ara sıra öne saplanır
    const sw = a.sway
    const st = a.tw2
    const jx = [-4, -6.8 - sw * 0.3, -7 + sw * 0.5 + st * 0.6, -4.8 + sw * 0.9 + st * 1.8, -2.4 + sw * 1.1 + st * 2.6]
    const jy = [-3.2, -5, -8.6 - sw * 0.2, -10.6 - sw * 0.3 + st * 0.5, -10 + st * 1.4]
    line(c, [jx[0], jy[0], jx[1], jy[1], jx[2], jy[2], jx[3], jy[3], jx[4], jy[4]], 1.6, '#a8682c')
    for (let i = 1; i < 4; i++) dab(c, jx[i], jy[i], 0.55, 0.55, 'rgba(90,48,20,0.55)')
    poly(c, [jx[4] - 0.4, jy[4] - 1, jx[4] + 2.8, jy[4] + 1.8, jx[4] + 0.4, jy[4] + 1.2], '#5a3014')
    dab(c, jx[4] + 2.4, jy[4] + 1.5, 0.35, 0.35, '#ffe9b0')
    // arka kıskaç
    const p1 = 0.3 + 0.7 * Math.abs(Math.sin(a.t * 3.4))
    const p2 = 0.3 + 0.7 * Math.abs(Math.sin(a.t * 3.4 + 1.5))
    line(c, [3.2, -2.4, 6, -2], 1.1, '#96581f')
    ell(c, 7, -2.2, 1.7, 1.3, '#96581f')
    line(c, [6.6, -2.2, 8.5, -2.2 - p2 * 0.5], 0.35, '#4a2a10', false)
    ell(c, -0.4, -2.9, 4.6, 2.2, '#a8682c', '#7a4a1e')
    lit(c, -0.4, -3.4, 2.4, 0.7, 'rgba(255,214,150,0.32)')
    line(c, [-2.2, -4.7, -2.2, -1.2], 0.35, '#7a4a1e', false)
    line(c, [-0.2, -5, -0.2, -0.9], 0.35, '#7a4a1e', false)
    // ön kıskaç: kol kalkıp iner, üst parmak açılır
    const cy = -5.6 - a.tw * 0.9
    line(c, [3.2, -3.6, 5.8, cy + 0.6], 1.1, '#a8682c')
    poly(c, [6.4, cy - 0.9, 8.6 + p1 * 0.5, cy - 1.3 - p1 * 1.1, 8, cy], '#c88436')
    ell(c, 6.9, cy, 2, 1.6, '#b8742e', '#7a4a1e')
    line(c, [6.6, cy, 8.6, cy - 0.3], 0.4, '#4a2a10', false)
    eye(c, 2.6, -3.5, 1.05, a.mood, a.t)
  },
  // Havuz Teyzesi: termal havuzda belden aşağısı suda duran tombul teyze; çiçekli lila bone, üstünde katlı çizgili havlu,
  // pembe yanak, fırfırlı puantiyeli mayo. Devriyede keyfinden gözleri yarı kapalı, sırıtır, başının üstünden keyif
  // buharı tüter, elleriyle suyu okşar; işarette ("Hı?") burnu havada, bir gözü kısık, bir kaşı şüpheyle kalkık, eli
  // kulağında; çığlıkta ("Aaaa!") ağzı kocaman, gözleri fal taşı, bir eli yanağında, öbür kolu havluyu ileri savurmuş
  // (havlunun ucu elinden yeni çıkıyor, mermiyi render.ts çizer), bonedeki çiçekler zıplar. Kaş hiçbir durumda göze inmez.
  // Birim: 12 = kutu eni; su çizgisi y ≈ -6 (kutunun alt 8 pikseli suda). Ezilmez: kalın hale. Her şey saate bağlı.
  aunt: (c, a) => {
    const SKIN = '#f6c9a4'
    const SKIN_SH = '#d69a7a'
    const SUIT = '#e8587a'
    const SUIT_SH = '#b23a5a'
    const CAP = '#c4a8ec'
    const CAP_SH = '#8e72c0'
    const TOWEL = '#fff4d4'
    const TOWEL_SH = '#d8c48a'
    const STRIPE = '#f2a02a'
    const scream = a.st === 'charge'
    const hm = a.st === 'windup'
    const W = -6
    // su halkaları: belinin çevresinde genişleyip sönen iki halka
    const ring = (front: boolean) => {
      if (halo) return
      for (let k = 0; k < 2; k++) {
        const ph = (a.t * (scream ? 1.6 : 0.7) + k * 0.5) % 1
        c.beginPath()
        c.ellipse(0.4, W, 6 + ph * 3.6, 1 + ph * 0.5, 0, front ? 0 : Math.PI, front ? Math.PI : TAU)
        c.strokeStyle = `rgba(240,252,255,${(0.85 * (1 - ph)).toFixed(3)})`
        c.lineWidth = 0.55
        c.stroke()
      }
    }
    ring(false)
    c.save()
    // suda hafifçe inip kalkar; çığlıkta titrer
    // Halka su çizgisinde kalır. Mayonun altı 18 px'lik temas kutusunun tabanına oturur.
    c.translate(scream ? Math.sin(a.t * 70) * 0.25 : 0, Math.sin(a.t * 2.3) * 0.3 + 2.35)
    const hx = 0.6
    const hy = -10.4
    const paddle = Math.sin(a.t * 3) * 0.5
    const arm = (sx: number, sy: number, ex: number, ey: number, px: number, py: number, back: boolean) => {
      line(c, [sx, sy, ex, ey, px, py], 1.5, back ? SKIN_SH : SKIN)
      ell(c, px, py, 0.95, 1.05, back ? SKIN_SH : SKIN, back ? undefined : SKIN_SH)
    }
    // arka kol: çığlıkta eli yanağında, yoksa suyu okşar
    if (scream) arm(-4, -7, -6.4, -8.2, hx - 3.9, hy + 1.6, true)
    else arm(-4.2, -6.8, -6.6, -5.2, -7.4, W + 1 - paddle, true)
    // gövde: yuvarlak omuzlar ten, altı puantiyeli mayo (fırfırlı yaka, ince askılar); suyun altında kısa kalır
    shape(
      c,
      () => {
        c.moveTo(-4.3, -3.4)
        c.quadraticCurveTo(-4.9, -7, -1.6, -7.7)
        c.lineTo(2.8, -7.7)
        c.quadraticCurveTo(6.1, -7, 5.5, -3.4)
        c.quadraticCurveTo(0.6, -2.2, -4.3, -3.4)
      },
      SKIN,
      SKIN_SH,
    )
    shape(
      c,
      () => {
        c.moveTo(-4.4, -3.5)
        c.lineTo(-4.6, -5)
        c.quadraticCurveTo(0.6, -6.3, 5.75, -5)
        c.lineTo(5.6, -3.5)
        c.quadraticCurveTo(0.6, -2.3, -4.4, -3.5)
      },
      SUIT,
      SUIT_SH,
    )
    line(c, [-2.6, -5.7, -2.2, -7.6], 0.6, SUIT, false)
    line(c, [3.6, -5.7, 3.2, -7.6], 0.6, SUIT, false)
    for (let i = 0; i < 7; i++) dab(c, -3.9 + i * 1.5, -5.25 - Math.sin((i / 6) * Math.PI) * 0.75, 0.6, 0.42, '#fff0f4')
    for (const [x, y] of [[-2.8, -4.2], [0.6, -4.3], [3.8, -4.2]] as const) dab(c, x, y, 0.42, 0.42, '#ffe0ea')
    // baş: işarette burnu havaya kalkar (geriye yatar), çığlıkta öne atılır
    c.save()
    c.translate(hx, hy + 3)
    c.rotate(hm ? -0.2 * a.tense : scream ? 0.06 : Math.sin(a.t * 1.6) * 0.05)
    c.translate(-hx, -hy - 3)
    ell(c, hx, hy, 4.1, 3.8, SKIN, SKIN_SH)
    // yüz baktığı yöne döner; işarette ortaya, arkaya bakmaya başlar
    const f = hm ? 0.9 - a.tense * 0.94 : scream ? 0.3 : 0.9
    const e1 = hx - 0.3 + f
    const e2 = hx + 1.9 + f
    const ey = hy + 0.2
    // bone: başın üstünü ve kulakları örter, alnın üstünde dalgalı kenar
    shape(
      c,
      () => {
        c.moveTo(hx - 3.2, hy + 2.4)
        c.quadraticCurveTo(hx - 4.9, hy - 2.6, hx - 0.6, hy - 4.4)
        c.quadraticCurveTo(hx + 3.8, hy - 4.6, hx + 4.1, hy - 1.2)
        c.quadraticCurveTo(hx + 1.8, hy - 2.4, hx - 0.6 + f * 0.6, hy - 1.2)
        c.quadraticCurveTo(hx - 1.8 + f * 0.6, hy + 0.4, hx - 1.9 + f * 0.6, hy + 2.6)
      },
      CAP,
      CAP_SH,
    )
    // bonedeki lastik çiçekler: çığlıkta sırayla zıplar
    const flower = (x: number, y: number, r: number, petal: string, ph: number) => {
      const up = scream ? Math.abs(Math.sin(a.t * 18 + ph)) * 1.1 : 0
      for (let i = 0; i < 5; i++) {
        const an = (i / 5) * TAU + 0.3 + (scream ? a.t * 6 : 0)
        ell(c, x + Math.cos(an) * r, y - up + Math.sin(an) * r, r * 0.75, r * 0.75, petal)
      }
      ell(c, x, y - up, r * 0.6, r * 0.6, '#ffd84a')
    }
    // katlı havlu: devriyede ve işarette başının üstünde durur; çığlıkta fırlatılmıştır
    if (!scream) {
      const tilt = hm ? 0.08 : Math.sin(a.t * 1.6) * 0.06
      c.save()
      c.translate(hx + 0.2, hy - 4.3)
      c.rotate(tilt)
      shape(c, () => c.roundRect(-2.6, -1.4, 5.2, 1.6, 0.7), TOWEL, TOWEL_SH)
      line(c, [-2.3, -0.6, 2.3, -0.6], 0.4, STRIPE, false)
      line(c, [2.2, -1.2, 2.9, -0.1], 0.35, TOWEL_SH, false)
      c.restore()
    }
    flower(hx - 3.2, hy - 1.2, 0.95, '#ff8ab4', 0)
    flower(hx + 2.6, hy - 2.6, 0.62, '#ffffff', 1.3)
    if (scream) flower(hx - 0.4, hy - 3.8, 0.7, '#7ad8b0', 2.4)
    if (!halo) dab(c, hx - 1.8, hy - 1.6, 0.9, 0.5, 'rgba(255,255,255,0.5)', -0.5)
    // yanaklar: keyifte daha pembe
    const blush = scream ? 'rgba(240,96,110,0.5)' : 'rgba(240,96,110,0.65)'
    dab(c, e1 - 0.6, ey + 1.4, 0.95, 0.6, blush)
    dab(c, e2 + 0.6, ey + 1.4, 0.8, 0.55, blush)
    if (!halo) {
      c.lineCap = 'round'
      const brow = (x: number, y: number, tiltK: number) => {
        c.moveTo(x - 0.75, y + 0.25 + tiltK)
        c.quadraticCurveTo(x, y - 0.35, x + 0.75, y + 0.25 - tiltK)
      }
      if (scream) {
        // fal taşı gözler
        for (const ex of [e1, e2]) {
          c.beginPath()
          c.arc(ex, ey, 1, 0, TAU)
          c.fillStyle = '#ffffff'
          c.fill()
          c.strokeStyle = INK
          c.lineWidth = 0.35
          c.stroke()
          c.beginPath()
          c.arc(ex + 0.1, ey, 0.3, 0, TAU)
          c.fillStyle = INK
          c.fill()
        }
        c.strokeStyle = '#5a3a3a'
        c.lineWidth = 0.4
        c.beginPath()
        brow(e1, ey - 2, 0)
        brow(e2, ey - 2, 0)
        c.stroke()
      } else if (hm) {
        // şüpheci: arka göz kısık çizgi, ön göz yarım kapaklı ve arkaya bakar; ön kaş kalkık, arka kaş düz
        c.strokeStyle = INK
        c.lineWidth = 0.45
        c.beginPath()
        c.moveTo(e1 - 0.7, ey)
        c.lineTo(e1 + 0.7, ey - 0.1)
        c.stroke()
        c.beginPath()
        c.arc(e2, ey, 0.75, 0, Math.PI)
        c.closePath()
        c.fillStyle = '#ffffff'
        c.fill()
        c.stroke()
        c.beginPath()
        c.arc(e2 - 0.35, ey + 0.2, 0.32, 0, TAU)
        c.fillStyle = INK
        c.fill()
        c.beginPath()
        c.moveTo(e2 - 0.85, ey)
        c.lineTo(e2 + 0.85, ey)
        c.stroke()
        c.strokeStyle = '#5a3a3a'
        c.lineWidth = 0.4
        c.beginPath()
        c.moveTo(e1 - 0.75, ey - 1.45)
        c.lineTo(e1 + 0.7, ey - 1.5)
        brow(e2, ey - 2.5, 0.2)
        c.stroke()
      } else {
        // keyifli: gülen, yarı kapalı gözler (yukarı kavisli kapak, altında bebeğin ucu)
        for (const ex of [e1, e2]) {
          c.beginPath()
          c.ellipse(ex + 0.05, ey + 0.25, 0.42, 0.22, 0, 0, Math.PI)
          c.fillStyle = INK
          c.fill()
          c.strokeStyle = INK
          c.lineWidth = 0.5
          c.beginPath()
          c.moveTo(ex - 0.7, ey + 0.3)
          c.quadraticCurveTo(ex, ey - 0.55, ex + 0.7, ey + 0.3)
          c.stroke()
        }
        c.strokeStyle = '#5a3a3a'
        c.lineWidth = 0.4
        c.beginPath()
        brow(e1, ey - 1.6, 0)
        brow(e2, ey - 1.6, 0)
        c.stroke()
      }
    }
    // burun: işarette havada (yukarı kalkık ucu)
    const nx = (e1 + e2) / 2 + 0.5
    dab(c, nx, ey + 1.1, hm ? 0.6 : 0.5, 0.38, '#e49a7e')
    dab(c, nx - 0.15, ey + 0.95, 0.18, 0.12, 'rgba(255,255,255,0.7)')
    // ağız: keyifte geniş sırıtış, işarette yana büzülmüş, çığlıkta kocaman "Aaaa"
    const mx = nx - 0.1
    const my = ey + 2.3
    if (!halo) {
      if (scream) {
        c.beginPath()
        c.ellipse(mx, my + 0.6, 1.3, 1.7 + Math.sin(a.t * 30) * 0.1, 0, 0, TAU)
        c.fillStyle = '#5a1420'
        c.fill()
        c.strokeStyle = '#c83a50'
        c.lineWidth = 0.45
        c.stroke()
        dab(c, mx + 0.1, my + 1.6, 0.75, 0.4, '#ff8fa0')
        c.fillStyle = '#fffaf0'
        c.fillRect(mx - 0.7, my - 0.9, 1.4, 0.38)
        // küçük dil sallanır (titrek çığlık)
        dab(c, mx, my - 0.1 + Math.sin(a.t * 40) * 0.15, 0.3, 0.25, '#7a2030')
      } else if (hm) {
        c.beginPath()
        c.moveTo(mx - 0.7, my + 0.1)
        c.quadraticCurveTo(mx - 0.1, my - 0.25, mx + 0.4, my + 0.05)
        c.strokeStyle = '#c83a50'
        c.lineWidth = 0.5
        c.stroke()
        dab(c, mx + 0.55, my, 0.28, 0.32, '#c83a50')
      } else {
        c.beginPath()
        c.moveTo(mx - 1.1, my - 0.35)
        c.quadraticCurveTo(mx, my + 1, mx + 1.1, my - 0.35)
        c.closePath()
        c.fillStyle = '#7a2030'
        c.fill()
        c.strokeStyle = '#c83a50'
        c.lineWidth = 0.4
        c.stroke()
        c.fillStyle = '#fffaf0'
        c.fillRect(mx - 0.7, my - 0.3, 1.4, 0.3)
      }
    }
    c.restore()
    // keyif buharı: devriyede başının üstünden kıvrılarak yükselen iki tutam
    if (!scream && !hm && !halo)
      for (let k = 0; k < 2; k++) {
        const ph = (a.t * 0.6 + k * 0.5) % 1
        const x0 = hx - 1.6 + k * 3.4
        const y0 = hy - 8 - ph * 3.6
        c.globalAlpha = Math.sin(ph * Math.PI) * 0.85
        line(c, [x0, y0 + 1.6, x0 + 0.7, y0 + 0.8, x0 - 0.3, y0, x0 + 0.4, y0 - 0.8], 0.5, '#ffffff', false)
        c.globalAlpha = 1
      }
    // ön kol: devriyede suyu okşar, işarette eli kulağında, çığlıkta havluyu ileri ve yukarı savurmuş
    if (scream) {
      const sw = Math.sin(a.t * 9) * 0.35
      arm(4.6, -7, 7.6, -10 + sw * 0.5, 9.8, -13.2 + sw, false)
      // elinden yeni çıkan havlunun ucu: dalgalanarak ileri uçar
      const fl = Math.sin(a.t * 24) * 0.6
      shape(
        c,
        () => {
          c.moveTo(9.4, -14)
          c.quadraticCurveTo(11.2, -15.6 + fl, 13.2, -15 + fl)
          c.lineTo(13.4, -13.2 - fl * 0.5)
          c.quadraticCurveTo(11.6, -13 - fl * 0.5, 10.2, -12.4)
        },
        TOWEL,
        TOWEL_SH,
      )
      line(c, [11, -14.6 + fl * 0.6, 11.4, -13 - fl * 0.3], 0.4, STRIPE, false)
      line(c, [12.4, -14.9 + fl, 12.6, -13.2 - fl * 0.5], 0.4, STRIPE, false)
      // savruluş çizgileri
      if (!halo)
        for (let i = 0; i < 3; i++) line(c, [5.6 + i * 1.2, -12.6 - i * 1.6, 7.2 + i * 1.3, -14.2 - i * 1.7], 0.35, 'rgba(30,20,40,0.45)', false)
    } else if (hm) arm(4.6, -7, 6.8, -7.4, hx + 4.4, hy - 0.2, false)
    else arm(4.6, -6.8, 6.8, -5.2, 7.8, W + 1 + paddle, false)
    c.restore()
    ring(true)
    // çığlıkta iki yanda titreme çizgileri
    if (scream && !halo)
      for (let i = 0; i < 3; i++) {
        const y = hy - 2 + i * 1.8
        const x0 = hx - 5.6 - (i % 2) * 0.6
        line(c, [x0, y, x0 - 1.6, y - 0.6], 0.4, INK, false)
      }
  },
  // Gökçekurt: gri-mavi post, dik sivri kulaklar, kabarık açık uçlu kuyruk, krem çene ve göğüs, keskin bakış;
  // dört ayak ritimle adımlar (çapraz eşler birlikte), saldırıda dişlerini gösterir
  wolf: (c, a) => {
    const FUR = '#7d8ca8'
    const FUR_SH = '#4e5a76'
    const DARK = '#3c4660'
    const CREAM = '#e6eaf2'
    const s = a.step
    // kuyruk: yukarı kıvrık, kabarık; ucu açık
    const wag = Math.sin(a.t * 6) * 0.5 + a.sway * 0.5
    shape(
      c,
      () => {
        c.moveTo(-4.2, -6.4)
        c.quadraticCurveTo(-7.8, -7.4 + wag, -9.2, -9.6 + wag)
        c.quadraticCurveTo(-8.4, -6.2 + wag, -6.4, -4.6)
      },
      FUR,
      FUR_SH,
    )
    dab(c, -8.6, -9 + wag, 0.8, 0.6, CREAM)
    // bacak: kalça → diz → pati; çapraz eşler aynı yöne
    const leg = (x: number, ph: number, col: string) => {
      const sw = s * ph * 1.5
      const lift = Math.max(0, s * ph) * 0.8
      line(c, [x, -4.2, x + sw * 0.4, -2.2 - lift, x + sw, -0.6 - lift * 0.5], 1.15, col)
      ell(c, x + sw + 0.35, -0.55 - lift * 0.5, 0.75, 0.42, DARK)
    }
    leg(-3.4, -1, FUR_SH)
    leg(2.2, 1, FUR_SH)
    // gövde
    ell(c, -0.6, -5.4, 5.1, 2.8, FUR, FUR_SH)
    lit(c, -0.8, -6.3, 3, 0.8, 'rgba(206,218,240,0.42)')
    leg(-1.6, 1, FUR)
    leg(3.8, -1, FUR)
    // boyun ve yele, göğüs
    poly(c, [1.8, -7.4, 4.6, -9.6, 5.4, -5.6, 2.6, -3.8], FUR, FUR_SH)
    dab(c, 3.8, -4.8, 1.4, 1.2, CREAM)
    // kulaklar: dik, sivri, içi koyu
    poly(c, [3, -9.4, 3.4 - a.tw2 * 0.9, -12.6 + a.tw2 * 0.5, 5, -10], FUR_SH)
    poly(c, [4.4, -9.8, 5.6 - a.tw * 0.9, -12.8 + a.tw * 0.6, 6.6, -9.4], FUR, FUR_SH)
    poly(c, [5, -10.2, 5.6 - a.tw * 0.7, -11.9 + a.tw * 0.5, 6, -10], DARK)
    // baş ve uzun burun
    ell(c, 5, -8, 2.6, 2.3, FUR, FUR_SH)
    poly(c, [6, -8.8, 9.4, -7.2, 9.2, -6, 5.6, -5.8], CREAM, '#b8c0d0')
    dab(c, 6.6, -9.2, 1.3, 0.45, DARK)
    ell(c, 9.3, -7, 0.6, 0.55, '#1d1a22')
    line(c, [7.2, -6.2, 8.8, -6.3], 0.3, INK, false)
    if (a.mood === 'angry') {
      poly(c, [7.2, -6.2, 7.6, -5, 8, -6.2], '#ffffff')
      poly(c, [8.2, -6.25, 8.5, -5.3, 8.8, -6.3], '#ffffff')
    }
    eye(c, 5.6, -8.4, 1.1, a.mood, a.t)
  },
}

/** bilinmeyen tür: iki ayaklı kızıl yumru */
const unknownEnemy: EnemyPainter = (c, a) => {
  legs(c, [-2, 2], -1.6, '#7a2a2a', a.step, 1.3)
  ell(c, 0, -5, 5, 4.4, '#c8503e', '#8a2e28')
  poly(c, [-3, -8.6, -2.4, -11, -1, -9], '#8a2e28')
  poly(c, [1, -9, 2.4, -11, 3, -8.6], '#8a2e28')
  eye(c, -0.6, -5.6, 1.3, a.mood, a.t)
  eye(c, 3, -5.6, 1.3, a.mood, a.t)
}

/**
 * Düşman: (x, y) gövde kutusunun taban ortası (ekran pikseli), sc: bir dünya pikseli kaç ekran pikseli, dir: 1 sağa.
 * Tür adı `art.ts` içindeki `ENEMY_ART` anahtarlarıyla aynıdır (crab, gull, …).
 */
export function drawEnemy(
  c: CanvasRenderingContext2D,
  species: string,
  e: { kind: EnemyKind; state: Enemy['state']; w: number; h: number; phase: number; timer: number; vy?: number },
  x: number,
  y: number,
  sc: number,
  dir: 1 | -1,
  t: number,
  still = false,
  windupLeft = e.timer,
  yaw = 0,
): void {
  const paint = ENEMIES[species] ?? unknownEnemy
  const st = e.state
  const flying = e.kind === 'fly' || e.kind === 'bat' || e.kind === 'magpie'
  const perched = e.kind === 'magpie' && (st === 'idle' || st === 'stun')
  const walks = e.kind === 'ground' || e.kind === 'spiky' || e.kind === 'charger'
  const swims = e.kind === 'shark' || e.kind === 'piranha'
  // havuz teyzesi suda durur: gölgesi yok, öne eğilmez, ünlemi yok (balonunu render.ts çizer)
  const aunt = e.kind === 'aunt'
  // World.updateEnemies ile aynı hazırlık süreleri. Kısa hamle de uzun hamle de aynı görsel eşiğe ulaşır.
  const duration = e.kind === 'hopper' ? 0.4 : e.kind === 'shark' || aunt ? 0.7 : 0.5
  const tense = st === 'windup' ? 1 - 0.65 * Math.min(1, Math.max(0, windupLeft / duration)) : 0
  // Hareket azaltıldığında oyun saati ve fiziksel konum korunur, yalnız süs hareketleri durur.
  if (still) t = 0
  const ph = still ? 0 : e.phase
  const a: Anim = {
    // Köpekbalığı duraklasa da temas ölümcüldür. Ezilebilir düşmanların sarmal gözünü kullanma.
    mood: st === 'stun' && !swims ? 'dizzy' : st === 'windup' || st === 'charge' ? 'angry' : 'stern',
    t,
    step: !walks || st === 'windup' || st === 'stun' ? 0 : Math.sin(ph * (st === 'charge' ? 34 : 13)),
    flap: swims
      ? Math.sin(t * (e.kind === 'piranha' ? 26 : st === 'charge' ? 24 : st === 'stun' ? 3 : 8) + ph)
      : !flying || perched ? 0 : e.kind === 'magpie' ? (st === 'charge' ? 0.55 + Math.sin(t * 30) * 0.25 : Math.sin(t * 34)) : Math.sin(ph * (e.kind === 'bat' ? 15 : 19)),
    lag: 0,
    fold: perched,
    air: st === 'air',
    st,
    open: e.kind === 'piranha' ? 0.5 + 0.5 * Math.sin(t * 12 + ph) : st === 'charge' ? 1 : st === 'windup' ? 0.55 + 0.45 * Math.sin(t * 16) : st === 'stun' ? 0.35 : 0,
    sway: Math.sin(ph * 2.6),
    tw: st === 'idle' ? twitchAt(ph, 2.3, 0.32) : 0,
    tw2: st === 'idle' ? twitchAt(ph + 1.2, 3.1, 0.4) : 0,
    tense,
    still,
  }
  a.lag = e.kind === 'fly' || e.kind === 'bat' ? Math.sin(ph * (e.kind === 'bat' ? 15 : 19) - 0.7) : a.flap
  const top = -e.h * 1.25 - (e.kind === 'shark' ? 4 : 1.5)
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  setInkWidth(INKW)
  const prevSoft = setSoft(true)
  lx = dir
  lid = st === 'idle' ? blinkAt(ph) : 0
  try {
    if (!flying && !swims && !aunt && st !== 'air') groundShadow(c, e.w * 0.48, st === 'stun' ? 1.1 : 1)
    c.save()
    if (st === 'windup' && !still) c.translate(Math.sin(t * 46) * (aunt ? 0.25 : 0.2 + tense * 0.45), 0)
    // köpekbalığı uzun ve yassı: boyuna göre ölçeklenir (10 birim = gövde boyu)
    let ky = e.kind === 'shark' ? e.h / 10 : e.w / 12
    let kx = e.kind === 'spiky' ? e.w / 14.5 : ky
    let rot = 0
    let back = 0
    if (st === 'windup') {
      // gerilme: sıçrayan çöker, koç geriye yaslanıp kabarır, saksağan dikilir
      if (e.kind === 'hopper') {
        kx *= 1 + 0.15 * tense
        ky *= 1 - 0.26 * tense
      } else if (e.kind === 'charger') {
        kx *= 1 - 0.06 * tense
        ky *= 1 + 0.05 * tense
        rot = -0.13 * tense
        back = -1.3 * tense
      } else if (e.kind === 'magpie') {
        ky *= 1 + 0.08 * tense
        rot = -0.2 * tense
      }
    } else if (st === 'stun') {
      // çökme: yayılır, ağır ağır sallanır
      kx *= 1.09
      ky *= 0.85 + Math.sin(t * 5) * 0.025
      if (!swims) rot = Math.sin(t * 3.2) * 0.05
    } else if (st === 'air') {
      kx *= 0.92
      ky *= 1.12
    } else if (st === 'charge') {
      // uzama: hamlede gövde gidiş yönünde gerilir
      if (e.kind === 'shark') kx = e.w / 24
      else if (!swims && !aunt) {
        kx *= e.kind === 'magpie' ? 1 : 1.1
        ky *= 0.94
        // Saksağanın dalış eğimi simülasyondaki 4·k·(1-k) yayının türevini izler. Dipte yatay, çıkışta yukarı.
        rot = e.kind === 'magpie' ? Math.atan2(4 * (e.vy ?? T * 3) * (1 - 2 * e.timer), T * 6) * 0.44 : 0.17
      }
    } else if (!swims && !aunt) {
      // devriye: nefes (ayak yerde kalır, gövde tabandan uzar) ve yürüyüşte adım başına yaylanma
      const br = Math.sin(ph * 2.4) * 0.02 + (walks ? Math.cos(ph * 26) * 0.03 : 0)
      ky *= 1 + br
      kx *= 1 - br * 0.5
    }
    c.scale(kx * dir, ky)
    if (back) c.translate(back, 0)
    if (swims) {
      // yüzme dalgası: hafifçe süzülür; sersemken yan yatar
      c.translate(0, Math.sin(t * 3 + ph) * 0.4)
      if (st === 'stun') c.rotate(Math.sin(t * 4) * 0.12 + 0.12)
    } else if (rot) {
      // Tüneğe dönerken başın yönü değişir, gövdenin merkezi temas kutusundan uzaklaşmaz.
      if (flying) c.translate(0, -4.2)
      c.rotate(rot)
      if (flying) c.translate(0, 4.2)
    }
    // kanat inerken gövde kalkar (çırpışın ağırlığı)
    if (flying && !perched && st === 'idle') c.translate(0, a.flap * 0.3)
    // hamlede ardında hız çizgileri (koç, saksağan); Esoli kendininkini çizer
    if (st === 'charge' && !still && (e.kind === 'charger' || e.kind === 'magpie'))
      for (let i = 0; i < 3; i++) {
        const k = (t * 5 + i * 0.37) % 1
        const yy = -e.h * (0.25 + i * 0.27)
        const x0 = -e.w * 0.5 - k * 3
        c.globalAlpha = 0.7 * (1 - k)
        stroke(c, [x0, yy, x0 - 3.2 - i, yy], 0.55, '#fff6e0', false)
        c.globalAlpha = 1
      }
    // dikenli tür daha kalın ve sabit parlar: üstüne basılmaz
    // dönüş: gövdenin içi yüzeyinde kayar, silueti hafifçe daralır (facing.ts, yawWarp.ts)
    const g = yaw > 0.01 ? turnCtx.begin(c, CREATURE_SHAPE, 0, 0, (e.w * 0.54) / kx, yaw, CREATURE_WIDE) : c
    haloW = e.kind === 'spiky' || e.kind === 'shark' || aunt ? 1.05 : 0.62 + Math.sin(t * 5 + ph) * 0.14
    halo = true
    haloDark = true
    paint(g, a)
    haloDark = false
    paint(g, a)
    halo = false
    paint(g, a)
    c.restore()
    // Sıçrayan havalanırken yön seçer. Daha önce yön göstermek yanıltır.
    if (st === 'windup' && !aunt) bang(c, top, tense, e.kind === 'hopper' ? 0 : dir)
    if (st === 'stun' && !swims) stars(c, top - 0.5, t)
  } finally {
    halo = false
    haloDark = false
    lid = 0
    lx = 1
    setSoft(prevSoft)
    setInkWidth(HERO_INKW)
    c.restore()
  }
}

/* ── Kovalayan köpek ──────────────────────────────────────────── */

const DOG = { fur: '#ead6ae', furS: '#c4a676', far: '#bfa071', mask: '#2e2420', maskL: '#4a3a32', collar: '#7a3a24', stud: '#e8e2d4', mouth: '#7a1c2a', tongue: '#e8687a' }

/** köpek bacağı: (x, y) omuz ya da kalça, a1 üst, a2 alt kemiğin dikeyden açısı (radyan, + ileri); ucunda pati */
function dogLeg(c: Ctx, x: number, y: number, a1: number, a2: number, color: string, l1 = 3.7, l2 = 3.5) {
  const kx = x + Math.sin(a1) * l1
  const ky = y + Math.cos(a1) * l1
  const fx = kx + Math.sin(a2) * l2
  const fy = ky + Math.cos(a2) * l2
  line(c, [x, y, kx, ky, fx, fy], 2, color)
  ell(c, fx + 0.5, fy - 0.2, 1.25, 0.8, color)
}

/** köpeğin başı: (0, 0) kafatasının ortası, burun +x; open 0..1 ağız, ear -1..1 kulak savrulması */
function dogHead(c: Ctx, t: number, open: number, ear: number, mood: Mood) {
  const g = open
  // uzak kulak: kafanın ardında, ucu görünür
  poly(c, [-0.6, -3.4, -3.2 - ear * 0.6, -2.6, -3.4 - ear * 0.8, 0.6, -1.4, -0.6], DOG.mask)
  // açık ağızda alt çene aşağı döner; içi kırmızı, dişler beyaz
  if (g > 0.08) {
    c.save()
    c.translate(2.6, 1.6)
    c.rotate(0.85 * g)
    poly(c, [-0.4, -0.6, 5.4, -0.4, 5.2, 1, 0, 1.4], DOG.mask, '#18100c')
    if (!halo) {
      c.fillStyle = '#fffaf0'
      for (const x of [2.6, 4.2]) {
        c.beginPath()
        c.moveTo(x, -0.5)
        c.lineTo(x + 0.4, -1.6)
        c.lineTo(x + 0.8, -0.5)
        c.fill()
      }
    }
    c.restore()
    if (!halo) {
      c.beginPath()
      c.moveTo(2.4, 1.2)
      c.lineTo(7.6 - g * 0.6, 0.9)
      c.lineTo(6.8 - g * 1.8, 1.4 + g * 4.4)
      c.closePath()
      c.fillStyle = DOG.mouth
      c.fill()
      ell(c, 4.6, 1.8 + g * 1.2, 1.4, 0.7, DOG.tongue)
    }
  }
  ell(c, 0, 0, 4.2, 3.7, DOG.fur, DOG.furS)
  // namlu: kara maske burna doğru uzar; ağız açılınca üst çene biraz kalkar
  c.save()
  c.translate(2.4, 0.6)
  c.rotate(-0.3 * g)
  shape(
    c,
    () => {
      c.moveTo(-0.6, -2.2)
      c.quadraticCurveTo(3, -2.6, 5.4, -1.4)
      c.quadraticCurveTo(6.4, -0.2, 5.6, 1)
      c.quadraticCurveTo(2.6, 1.8, -0.4, 1.4)
      c.quadraticCurveTo(-1.4, -0.4, -0.6, -2.2)
    },
    DOG.mask,
    '#18100c',
  )
  dab(c, 5.3, -1.2, 0.95, 0.75, '#0e0806')
  dab(c, 5.1, -1.5, 0.35, 0.22, 'rgba(255,255,255,0.55)')
  if (!halo) line(c, [2, 0.6, 3.6, 1, 5, 0.6], 0.35, '#5a4a42', false)
  c.restore()
  // gözün çevresinde kara maske lekesi (Kangal), göz yine okunur
  dab(c, 1.6, -1.1, 1.7, 1.45, DOG.maskL)
  eye(c, 1.6, -1.2, 0.95, mood, t)
  // kapalı ağız: dil yandan sarkar (koşarken soluk soluğa)
  if (g <= 0.08 && !halo) {
    c.beginPath()
    c.ellipse(4.4, 2.8, 0.85, 1.3 + Math.sin(t * 14) * 0.2, 0.2, 0, TAU)
    c.fillStyle = DOG.tongue
    c.fill()
    c.strokeStyle = INK
    c.lineWidth = 0.35
    c.stroke()
  }
  // yakın kulak: kafanın arkasında sarkar, koşuda savrulur
  poly(c, [-0.4, -3.6, -2.8 - ear * 1.1, -2.8 - ear * 0.6, -3.4 - ear * 1.2, 1.4 - ear * 0.6, -1.4, 0.8, -0.6, -1.2], DOG.mask, '#18100c')
}

/** kıvrık kuyruk: (x, y) kökü, wag -1..1 */
function dogTail(c: Ctx, x: number, y: number, wag: number, up: number) {
  line(c, [x, y, x - 2.2, y - 2.4 * up, x - 1.6 + wag * 1.4, y - 4.6 * up, x + 0.4 + wag * 1.8, y - 5 * up], 1.9, DOG.fur)
  if (!halo) line(c, [x - 0.8, y - 1.6 * up, x - 1.4 + wag * 0.6, y - 3.4 * up], 0.6, DOG.furS, false)
}

/** çivili tasma: (x, y) boyun, açı a */
function dogCollar(c: Ctx, x: number, y: number, a: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  ell(c, 0, 0, 1.1, 2.8, DOG.collar)
  if (!halo) for (const yy of [-1.6, 0, 1.6]) dab(c, 0.3, yy, 0.42, 0.42, DOG.stud)
  c.restore()
}

/**
 * Kovalayan köpek (Kangal cinsi iri çoban köpeği): açık bej post, kara maske ve kulak, çivili tasma, kıvrık kuyruk.
 * (x, y) ayak tabanı orta noktası (ekran pikseli), scale: bir dünya pikseli kaç ekran pikseli; gövde ~22 px uzun,
 * ~14 px yüksek. flip: sola bakar. state: 'run' dörtnala (t ile döner), 'wait' oturup havlamaya hazır (kuyruk sallar),
 * 'bite' ağzı açık hamle. Düşmandır: kırmızı haleyle (iki geçiş) çizilir; dost Kangal'dan büyük, kaşı çatık, tasmalı.
 */
export function drawChaseDog(c: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number, flip: boolean, state: 'run' | 'wait' | 'bite'): void {
  begin(c, x, y, scale)
  if (flip) c.scale(-1, 1)
  const paint = () => {
    if (state === 'wait') {
      // oturuş: arka kalça yerde, ön bacaklar dik, gövde yukarı kalkık; arada bir havlar (ağız açılır, baş kalkar)
      const bark = Math.max(0, Math.sin(t * 4.2)) ** 6
      const wag = Math.sin(t * 11)
      dogTail(c, -7.6, -1.6, wag, 0.8)
      dogLeg(c, 3.2, -8, 0.04, 0.02, DOG.far, 4, 3.8)
      ell(c, -1.4, -7.2, 5.6, 5, DOG.fur, DOG.furS, -0.9)
      ell(c, -4.4, -3, 4, 3, DOG.fur, DOG.furS)
      // arka pati önde, kalçanın altında
      ell(c, -1.6, -0.8, 2.2, 0.9, DOG.furS)
      dab(c, -0.6, -6.6, 2.4, 3.2, '#f6ead0', -0.9)
      // boyun ve göğüs: başı gövdeye bağlar
      ell(c, 3.4, -10.4, 3, 4.4, DOG.fur, DOG.furS, 0.25)
      dab(c, 4.2, -8.8, 1.6, 2.6, '#f6ead0', 0.25)
      dogCollar(c, 3.8, -12.4, -0.3)
      dogLeg(c, 4.6, -8.2, -0.02, 0.04, DOG.fur, 4, 4)
      c.save()
      c.translate(6.2, -14.4 - bark * 0.8)
      c.rotate(-0.12 - bark * 0.25)
      dogHead(c, t, bark * 0.8, Math.sin(t * 3) * 0.2, bark > 0.3 ? 'angry' : 'stern')
      c.restore()
      return
    }
    const bite = state === 'bite'
    // dörtnal: saniyede ~2,6 adım; ön ve arka çiftler karşıt, yakın-uzak arasında küçük gecikme
    const g = t * TAU * 2.6
    const bob = bite ? -1.6 : -1.1 * (0.5 + 0.5 * Math.cos(g * 2))
    const pitch = bite ? -0.12 : Math.sin(g) * 0.07
    c.save()
    c.translate(0, bob)
    c.rotate(pitch)
    const front = (k: number) => {
      const s = bite ? 1 : Math.sin(g + k)
      const a1 = bite ? 0.95 : 0.15 + 0.7 * s
      return [a1, a1 + (bite ? 0.5 : 0.55 * Math.max(0, Math.cos(g + k)))] as const
    }
    const hind = (k: number) => {
      const s = bite ? -1 : Math.sin(g + Math.PI + k)
      const a1 = 0.3 + 0.7 * s
      return [a1, a1 - 0.8 + (bite ? 0.4 : 0)] as const
    }
    const wag = Math.sin(t * (bite ? 6 : 9))
    dogTail(c, -8.6, -9.6, wag * 0.8, bite ? 0.6 : 1)
    const ff = front(0.45)
    const hf = hind(0.45)
    dogLeg(c, 4.6, -7.2, ff[0], ff[1], DOG.far)
    dogLeg(c, -6.2, -7.6, hf[0], hf[1], DOG.far)
    // gövde: göğüs dolgun, bel ince, sırt hafif kavisli
    shape(
      c,
      () => {
        c.moveTo(-9.4, -10.4)
        c.quadraticCurveTo(-2, -12.8, 5, -11.4)
        c.quadraticCurveTo(8.6, -10.6, 8.2, -7)
        c.quadraticCurveTo(7.4, -4.6, 4.4, -4.8)
        c.quadraticCurveTo(-0.6, -6, -4.6, -5.6)
        c.quadraticCurveTo(-9, -5.2, -10.2, -7.4)
        c.quadraticCurveTo(-10.8, -9.4, -9.4, -10.4)
      },
      DOG.fur,
      DOG.furS,
    )
    dab(c, 4.6, -7.4, 2.4, 1.8, '#f6ead0')
    if (!halo) line(c, [-6.4, -11.2, -1.6, -12.2, 3, -11.6], 0.7, 'rgba(255,255,255,0.4)', false)
    const fn = front(0)
    const hn = hind(0)
    dogLeg(c, -6.6, -7.2, hn[0], hn[1], DOG.fur)
    dogLeg(c, 5.2, -6.8, fn[0], fn[1], DOG.fur)
    dogCollar(c, 6.8, -10.6, 0.35)
    c.save()
    c.translate(10, -12.2 + (bite ? 1.4 : Math.sin(g * 2) * 0.3))
    c.rotate(bite ? 0.16 : -0.04)
    dogHead(c, t, bite ? 1 : 0, bite ? -0.8 : Math.sin(g + 1.2) * 0.9, 'angry')
    c.restore()
    c.restore()
  }
  try {
    groundShadow(c, state === 'wait' ? 7 : 9)
    haloW = 0.55 + Math.sin(t * 5) * 0.12
    halo = true
    paint()
    halo = false
    paint()
  } finally {
    halo = false
    end(c)
  }
}

/* ── Dost hayvanlar ───────────────────────────────────────────── */

interface Pal {
  t: number
  happy: boolean
  /** kuyruk salınımı -1..1 */
  wag: number
  /** ağır salınım -1..1 (baş, boyun, yele) */
  sway: number
  /** ara sıra seğirme 0..1 (kulak) ve ondan bağımsız ikincisi (kuyruk ucu, ayak) */
  tw: number
  tw2: number
}

type FriendPainter = (c: Ctx, p: Pal) => void

function blush(c: Ctx, x: number, y: number) {
  dab(c, x, y, 0.9, 0.6, 'rgba(240,120,130,0.55)')
}

/** oturan kedi: renk ve göz rengi kılığa göre; kuyruğu kıvrılır, kulağı seğirir, bıyıkları oynar */
function cat(c: Ctx, p: Pal, fur: string, sh: string, stripe: string | null, eyes: [string, string] | null) {
  line(c, [-3.6, -1.6, -6.4, -2, -7 + p.wag * 1.2, -5.6, -6 + p.wag * 1.6 + p.tw2 * 1.2, -7.6 - p.tw2 * 0.6], 1.3, fur)
  ell(c, -0.8, -3.6, 4.3, 3.6, fur, sh)
  lit(c, -1, -4.8, 2.2, 1.1)
  if (stripe) for (const x of [-3, -1.2]) line(c, [x, -6.6, x - 0.4, -4.8], 0.6, stripe, false)
  line(c, [1.2, -2.6, 1.2, -0.6], 1.3, fur)
  line(c, [3, -2.6, 3, -0.6], 1.3, fur)
  // baş: sevilince yana yatar
  const hr = p.happy ? Math.sin(p.t * 5) * 0.08 : p.sway * 0.03
  c.save()
  c.translate(3.2, -5)
  c.rotate(hr)
  c.translate(-3.2, 5)
  poly(c, [0.6, -8.6, 0.8 - p.tw * 0.9, -11.6 + p.tw * 0.7, 2.9, -9.6], fur, sh)
  poly(c, [3.6, -9.7, 5.6, -11.6, 5.8, -8.6], fur, sh)
  ell(c, 3.2, -7.2, 3.2, 2.8, fur, sh)
  dab(c, 4.7, -10, 0.45, 0.7, '#f0a8b0', 0.5)
  dab(c, 3.6, -5.9, 1.5, 0.9, 'rgba(255,255,255,0.4)')
  if (eyes && !p.happy && !lid) {
    dab(c, 2.2, -7.4, 0.95, 0.95, eyes[0])
    dab(c, 4.8, -7.4, 0.95, 0.95, eyes[1])
    dab(c, 2.3, -7.4, 0.4, 0.7, INK)
    dab(c, 4.9, -7.4, 0.4, 0.7, INK)
    dab(c, 2, -7.8, 0.22, 0.22, '#ffffff')
    dab(c, 4.6, -7.8, 0.22, 0.22, '#ffffff')
  } else {
    softEye(c, 2.2, -7.4, 0.75, p.happy)
    softEye(c, 4.8, -7.4, 0.75, p.happy)
  }
  dab(c, 3.6, -6.3, 0.45, 0.35, '#e8708a')
  const wh = Math.sin(p.t * 7) * 0.15 + p.tw * 0.4
  line(c, [5.4, -6.3, 7.4, -6.8 - wh], 0.25, 'rgba(58,26,34,0.7)', false)
  line(c, [5.4, -5.9, 7.4, -5.6 + wh], 0.25, 'rgba(58,26,34,0.7)', false)
  if (p.happy) blush(c, 1.6, -6.2)
  c.restore()
}

const FRIENDS: Record<string, FriendPainter> = {
  cat: (c, p) => cat(c, p, '#e8983e', '#b86e24', '#b06a24', null),
  // Van kedisi: bembeyaz, bir gözü mavi bir gözü kehribar
  vanCat: (c, p) => cat(c, p, '#f8f6f0', '#d4cfc6', null, ['#4a8ad8', '#e0b040']),
  // Ankara keçisi: lüle lüle tiftik, küçük boynuz, sarkık kulak; geviş getirir, kulağı ve kuyruğu oynar
  angora: (c, p) => {
    line(c, [-3.4, -2.6, -3.4, -0.6], 1.2, '#d8d0c4')
    line(c, [-1.4, -2.6, -1.4, -0.6], 1.2, '#e8e2d8')
    line(c, [1.6, -2.6, 1.6, -0.6], 1.2, '#d8d0c4')
    line(c, [3.4, -2.6, 3.4, -0.6], 1.2, '#e8e2d8')
    for (const x of [-3.4, -1.4, 1.6, 3.4]) dab(c, x, -0.55, 0.7, 0.4, '#8a7a6a')
    ell(c, -6, -6 + p.wag * 0.6, 1.3, 1.1, '#f8f4ec', '#d4cabc')
    puff(c, -0.6, -5.4, 4, 2.4, 9, 2, '#f8f4ec', '#d4cabc')
    lit(c, -0.8, -6.6, 2.8, 1, 'rgba(255,255,250,0.6)')
    for (const [x, y] of [[-2.6, -5.6], [0, -4.4], [1.6, -6.2], [-1, -6.8]] as const) {
      if (halo) break
      c.beginPath()
      c.arc(x, y, 0.8, 0.5, Math.PI * 1.6)
      c.strokeStyle = '#c8bcac'
      c.lineWidth = 0.35
      c.stroke()
    }
    const hy = p.sway * 0.25
    line(c, [4.4, -10 + hy, 3.4, -11.8 + hy, 2, -11.9 + hy], 0.8, '#b8a888')
    ell(c, 4.8, -8.2 + hy, 2.6, 2.4, '#f8f4ec', '#d4cabc')
    ell(c, 2.9, -8 + hy, 0.9, 1.6, '#e8dccc', '#c8b8a4', 0.5 + p.tw * 0.7)
    // geviş: çene yana yana oynar
    const chew = Math.sin(p.t * 6)
    ell(c, 6.8 + chew * 0.12, -7.2 + hy + Math.abs(chew) * 0.12, 1.5, 1.3, '#fbf8f2', '#e0d6c8')
    dab(c, 7.7 + chew * 0.12, -7.4 + hy, 0.4, 0.35, '#c88a8a')
    poly(c, [5.6, -6 + hy, 5.6 - p.sway * 0.4, -4 + hy, 6.8, -5.8 + hy], '#efe8dc')
    softEye(c, 5.2, -8.7 + hy, 0.75, p.happy)
    if (p.happy) blush(c, 4.4, -7.4 + hy)
  },
  // Lama (Cusco): kabarık krem yün gövde, uzun dik boyun, muz biçimli kulaklarda rengârenk püsküller, sırtında And dokuması
  // örtü; ağır ağır geviş getirir, boynu salınır, kısa kuyruğu oynar
  llama: (c, p) => {
    for (const x of [-4, -2.2, 2, 3.8]) line(c, [x, -5.4, x + (x === 3.8 ? p.tw2 * 0.8 : 0), -0.8 - (x === 3.8 ? p.tw2 * 0.8 : 0)], 1.1, x === -2.2 || x === 3.8 ? '#e4d8c4' : '#cbbca4')
    for (const x of [-4, -2.2, 2, 3.8]) dab(c, x + (x === 3.8 ? p.tw2 * 0.8 : 0), -0.6 - (x === 3.8 ? p.tw2 * 0.8 : 0), 0.7, 0.5, '#4a3a2e')
    ell(c, -6.2, -7.8 + p.wag * 0.5, 1.2, 1.4, '#f4ecdc', '#cdbfa6')
    puff(c, -0.6, -7.2, 5.6, 2.8, 10, 2.2, '#f6eedf', '#cdbfa6')
    lit(c, -1, -8.6, 3, 0.9, 'rgba(255,252,240,0.6)')
    // And dokuması sırt örtüsü: kırmızı zemin, sarı-turkuaz şeritler, altında püskül saçak
    poly(c, [-3.6, -9.2, 2.2, -9.2, 2.6, -5.6, -4, -5.6], '#c8323a', '#8a1e26')
    line(c, [-3.8, -8, 2.3, -8], 0.55, '#f2c232', false)
    line(c, [-3.9, -7, 2.45, -7], 0.55, '#2aa8a0', false)
    for (let i = 0; i < 6; i++) line(c, [-3.6 + i * 1.2, -5.6, -3.7 + i * 1.2 - p.sway * 0.15, -4.7], 0.4, i % 2 ? '#f2c232' : '#e86a2a', false)
    // boyun ve baş: ağır ağır salınır
    const hy = p.sway * 0.3
    c.save()
    c.translate(3.2, -8.4)
    c.rotate(p.sway * 0.04 + (p.happy ? Math.sin(p.t * 8) * 0.06 : 0))
    c.translate(-3.2, 8.4)
    poly(c, [2.2, -8.6, 3.2, -15.4 + hy, 5.6, -15.4 + hy, 5, -8.2], '#f4ecdc', '#cdbfa6')
    lit(c, 3.4, -13.2 + hy, 0.6, 2.4, 'rgba(255,252,240,0.55)')
    ell(c, 5.2, -15.8 + hy, 2.4, 1.7, '#f4ecdc', '#cdbfa6')
    // geviş: çene yana yana oynar
    const chew = Math.sin(p.t * 6)
    ell(c, 7.2 + chew * 0.12, -15.2 + hy + Math.abs(chew) * 0.1, 1.4, 1.1, '#efe4d0', '#cdbfa6')
    dab(c, 8.3 + chew * 0.12, -15.4 + hy, 0.35, 0.3, '#5a4436')
    // muz biçimli kulaklar ve püsküller
    poly(c, [3.8, -16.8 + hy, 3.4 - p.tw * 0.5, -19.4 + hy, 4.6, -17 + hy], '#efe4d0', '#cdbfa6')
    poly(c, [5.2, -17 + hy, 5.6 - p.tw * 0.3, -19.6 + hy, 6.2, -16.8 + hy], '#efe4d0', '#cdbfa6')
    dab(c, 3.4 - p.tw * 0.5, -19.2 + hy, 0.75, 0.7, '#e8467a')
    dab(c, 5.6 - p.tw * 0.3, -19.4 + hy, 0.75, 0.7, '#f2c232')
    dab(c, 4.4, -17.4 + hy, 0.55, 0.5, '#2aa8a0')
    softEye(c, 5.6, -16.2 + hy, 0.7, p.happy)
    if (p.happy) blush(c, 6.2, -14.8 + hy)
    c.restore()
  },
  // Yak: koyu kahve uzun tüylü, etekleri yere inen yünlü dev; boynunda beyaz hata (dua şalı) ve kırmızı püskül, kıvrık boynuzlar,
  // geviş getirir, kuyruğu tutam tutam salınır
  yak: (c, p) => {
    for (const x of [-3.8, -1.8, 2.2, 4]) line(c, [x, -3.8, x, -0.8], 1.5, '#3a2a22')
    for (const x of [-3.8, -1.8, 2.2, 4]) dab(c, x, -0.7, 0.9, 0.5, '#e8dcc4')
    line(c, [-7, -7.4, -8.2 + p.wag * 0.6, -5.2, -8.6 + p.wag * 1.1, -3.4], 1.1, '#2a1e18')
    puff(c, -8.6 + p.wag * 1.1, -3, 1.2, 1, 5, 0.9, '#2a1e18', '#1a120e')
    puff(c, -0.6, -6.2, 6.6, 3.6, 12, 2.4, '#4a362a', '#2a1e18')
    puff(c, -0.6, -3.4, 6, 1.6, 9, 1.6, '#3e2e24', '#2a1e18')
    lit(c, -1.6, -8.2, 3.4, 0.9, 'rgba(255,226,180,0.4)')
    // hata ve püskül
    poly(c, [2.6, -9.2, 4.4, -8.4, 4, -4.8, 2.2, -5.6], '#f6f0e0', '#cfc4a8')
    line(c, [2.8, -7.4, 4.1, -6.8], 0.4, '#d8c8a0', false)
    for (let i = 0; i < 3; i++) line(c, [2.4 + i * 0.7, -5.2, 2.4 + i * 0.7 - p.sway * 0.1, -4.2], 0.4, i % 2 ? '#e8b030' : '#c8323a', false)
    const hy = p.sway * 0.25
    c.save()
    c.translate(4.4, -8)
    c.rotate(p.sway * 0.03)
    c.translate(-4.4, 8)
    ell(c, 6.6, -8.4 + hy, 2.8, 2.5, '#4a362a', '#2a1e18')
    puff(c, 5.6, -10.2 + hy, 2.2, 1, 5, 0.9, '#3e2e24', '#2a1e18')
    ell(c, 8.6, -7.4 + hy, 1.7, 1.3, '#d8b8a0', '#a88470')
    const chew = Math.sin(p.t * 5.2)
    dab(c, 8.8 + chew * 0.12, -6.6 + hy + Math.abs(chew) * 0.12, 1, 0.5, '#8a5a4a')
    // kıvrık boynuzlar
    line(c, [5.8, -10.2 + hy, 5.2, -12.6 + hy, 6.6, -13.8 + hy], 0.8, '#efe4c8')
    line(c, [7.6, -10 + hy, 8.8, -12 + hy, 8, -13.4 + hy], 0.8, '#efe4c8')
    ell(c, 4.6, -9.6 + hy, 1.1, 0.7, '#2a1e18', undefined, -0.5 - p.tw * 0.7)
    softEye(c, 7.2, -9 + hy, 0.65, p.happy)
    if (p.happy) blush(c, 7.8, -7.6 + hy)
    c.restore()
  },
  // Deve: tek hörgüçlü, uzun S boyunlu, ince bacaklı kum rengi bedevi devesi; sırtında kırmızı-lacivert dokuma, ağır adımla salınır,
  // üst dudağı geviş getirirken oynar, kuyruğu tutam tutam
  camel: (c, p) => {
    for (const [x, o] of [[-4.6, 0.6], [-2.6, -0.6], [2.8, -0.6], [4.8, 0.6]] as const) {
      line(c, [x, -8.4, x + o * 0.4, -4.4, x + o, -0.8], 1.1, x === -2.6 || x === 4.8 ? '#d0b080' : '#b89868')
      dab(c, x + o, -0.6, 0.9, 0.5, '#7a5a38')
    }
    line(c, [-7.4, -11.4, -8.6 + p.wag * 0.5, -9.4, -8.8 + p.wag * 0.9, -7.2], 0.7, '#a8845a')
    ell(c, -0.6, -10.4, 6.6, 3.2, '#e0c490', '#b89868')
    // hörgüç
    ell(c, -1.4, -13.6 + p.sway * 0.1, 2.8, 2.6, '#e0c490', '#b89868')
    lit(c, -2.2, -15, 1.6, 0.7, 'rgba(255,246,214,0.55)')
    // dokuma örtü: kırmızı zemin, lacivert ve altın şerit, püskül
    poly(c, [-4.8, -13.2, 2.4, -13.2, 3, -9.2, -5.4, -9.2], '#b8322e', '#7a1c1c')
    line(c, [-5, -11.8, 2.8, -11.8], 0.55, '#1e2e5a', false)
    line(c, [-5.2, -10.6, 2.9, -10.6], 0.45, '#f0c040', false)
    for (let i = 0; i < 6; i++) line(c, [-5.2 + i * 1.4, -9.2, -5.3 + i * 1.4 - p.sway * 0.12, -8.2], 0.4, i % 2 ? '#f0c040' : '#1e2e5a', false)
    // boyun ve baş
    const hy = p.sway * 0.3
    c.save()
    c.translate(4.4, -11)
    c.rotate(p.sway * 0.035 + (p.happy ? Math.sin(p.t * 7) * 0.05 : 0))
    c.translate(-4.4, 11)
    line(c, [3.8, -11, 5.4, -14.6, 5.8 + hy * 0.4, -17.8 + hy], 2.3, '#d8bc88')
    lit(c, 5, -15, 0.5, 2, 'rgba(255,246,214,0.5)')
    ell(c, 6.6, -18.6 + hy, 2.4, 1.7, '#e0c490', '#b89868', -0.15)
    const chew = Math.sin(p.t * 5)
    ell(c, 8.6 + chew * 0.15, -18.1 + hy + Math.abs(chew) * 0.12, 1.5, 1.1, '#cfae7a', '#a8845a')
    dab(c, 9.5 + chew * 0.15, -18.3 + hy, 0.3, 0.3, '#5a3a24')
    ell(c, 5.4 - p.tw * 0.4, -20 + hy, 0.7, 0.8, '#d8bc88', '#a8845a')
    softEye(c, 6.4, -18.9 + hy, 0.6, p.happy)
    if (p.happy) blush(c, 7.2, -17.8 + hy)
    c.restore()
  },
  // Arabian oryx (Dubai): milky white body, dark face mask and leg bands, two long straight horns swept back; chews slowly,
  // flicks its tail and ear, and tosses its head when petted
  oryx: (c, p) => {
    const WHITE = '#f2ecdf'
    const WHITE_D = '#b9ab92'
    const DARK = '#5a3e30'
    const DARK_D = '#2e1e16'
    // far legs first (slightly darker so the pairs read as depth)
    for (const [x, o] of [[-3.8, 0.4], [3.4, -0.4]] as const) {
      line(c, [x, -6.6, x + o * 0.5, -3.4, x + o, -0.8], 1, '#d8ccb6')
      dab(c, x + o, -0.6, 0.8, 0.45, DARK_D)
    }
    // tail: short dark tuft that flicks with the clock
    line(c, [-6.4, -9, -7.4 + p.wag * 0.5, -7.4, -7.6 + p.wag * 0.9, -5.8], 0.6, '#d8ccb6')
    dab(c, -7.6 + p.wag * 0.9, -5.4, 0.55, 0.9, DARK, 0.1)
    // body: white barrel, tan saddle shading on the back, soft belly light
    ell(c, -0.4, -8.6, 6.4, 3, WHITE, WHITE_D)
    dab(c, -0.8, -9.8, 4.6, 1.1, 'rgba(214,176,128,0.5)')
    lit(c, -2.4, -10.4, 2.4, 0.7, 'rgba(255,252,240,0.7)')
    // dark flank stripe above the foreleg, like the real markings
    dab(c, 2.6, -7.2, 1.4, 0.55, 'rgba(90,62,48,0.6)', 0.3)
    // near legs with dark knee bands and hooves
    for (const [x, o] of [[-4.8, 0.5], [4.4, -0.3]] as const) {
      line(c, [x, -7, x + o * 0.5, -3.6, x + o, -0.8], 1.15, '#f0e8d8')
      line(c, [x + o * 0.4, -3.9, x + o * 0.6, -3.1], 1.2, DARK, false)
      dab(c, x + o, -0.6, 0.9, 0.5, DARK_D)
    }
    // neck and head (rotates a little with the breath, tosses when happy)
    const hy = p.sway * 0.25
    c.save()
    c.translate(4.4, -10)
    c.rotate(p.sway * 0.03 + (p.happy ? Math.sin(p.t * 8) * 0.07 : 0))
    c.translate(-4.4, 10)
    line(c, [3.2, -10, 5, -12.6, 5.6, -14.6 + hy], 2.3, WHITE)
    lit(c, 4.6, -12.4, 0.5, 1.6, 'rgba(255,252,240,0.6)')
    // horns: two long straight spikes swept back, drawn behind the head
    line(c, [5.4, -16.2 + hy, 2.6, -21 + hy, 0.4, -24.6 + hy], 0.55, '#6a5a48')
    line(c, [5.9, -16.2 + hy, 3.5, -21.2 + hy, 1.7, -25 + hy], 0.5, '#8a7a64')
    ell(c, 6.2, -16 + hy, 2.1, 1.5, WHITE, WHITE_D, -0.2)
    // dark face mask: stripe from the eye down to the muzzle, dark nose
    dab(c, 7.6, -15.4 + hy, 1.5, 0.75, DARK, -0.25)
    ell(c, 8.4, -14.9 + hy, 1.1, 0.8, DARK, DARK_D, -0.2)
    dab(c, 9.2, -15 + hy, 0.3, 0.25, DARK_D)
    ell(c, 4.6 - p.tw * 0.4, -16.6 + hy, 0.55, 0.9, '#e6dcc8', WHITE_D, -0.5)
    lit(c, 5.4, -16.9 + hy, 0.8, 0.35, 'rgba(255,252,240,0.7)')
    softEye(c, 6.7, -16.2 + hy, 0.5, p.happy)
    if (p.happy) blush(c, 7.3, -15.2 + hy)
    c.restore()
  },
  // Flamingo: pembe, tek ayak üstünde, S boyun, ucu siyah gaga; boynu ağır ağır salınır, kalkık ayağı ara sıra kıpırdar
  flamingo: (c, p) => {
    line(c, [0.4, -6, 0.4, -0.5], 0.6, '#d8707a')
    dab(c, 0.9, -0.5, 1, 0.35, '#d8707a')
    line(c, [-0.8, -6, -1.6 - p.tw2 * 0.5, -3.6 + p.tw2 * 0.4, 0.2 - p.tw2 * 0.3, -3 + p.tw2 * 0.9], 0.6, '#d8707a')
    poly(c, [-2.4, -8.6, -5.6, -7.4 + p.wag * 0.4, -2.4, -6.2], '#e88898', '#c85e72')
    ell(c, -0.2, -7.8, 3.6, 2.6, '#f6a4b2', '#d8707a')
    // kanat: gövdeye yatık, ucu koyu pembe; nefesle hafifçe kabarır
    ell(c, -0.9, -7.6, 2.6, 1.5 + p.sway * 0.08, '#f08c9e', '#c85e72', 0.25)
    lit(c, 0.2, -8.6, 1.8, 0.7, 'rgba(255,232,236,0.5)')
    const nx = p.sway * 0.45
    const ny = p.tw * 0.6
    line(c, [2.4, -8.4, 4.2 + nx * 0.5, -9.8, 3 + nx, -11.8 + ny * 0.5, 3.8 + nx * 1.3, -13.4 + ny], 1.2, '#f6a4b2')
    const hx = nx * 1.3
    ell(c, 4.2 + hx, -14 + ny, 1.7, 1.5, '#f6a4b2', '#d8707a')
    poly(c, [5.4 + hx, -14.6 + ny, 7.4 + hx, -13.6 + ny, 6.6 + hx, -12 + ny, 5.4 + hx, -13.2 + ny], '#f8ece0')
    poly(c, [6.9 + hx, -13.4 + ny, 7.4 + hx, -13.6 + ny, 6.6 + hx, -12 + ny], '#2a2220')
    softEye(c, 4.5 + hx, -14.3 + ny, 0.55, p.happy)
  },
  // İnek: beyaz üstüne siyah benek, pembe burun, küçük boynuz; kuyruğu sinek kovar, kulağı çırpar, geviş getirir
  cow: (c, p) => {
    line(c, [-6.4, -7.6, -7.4 + p.wag * 0.5, -6, -7.8 + p.wag * 0.9, -4.6], 0.6, '#f4efe6')
    ell(c, -7.8 + p.wag * 1, -4, 0.8, 1, '#2a2420')
    for (const x of [-4.6, -2.6, 2, 3.8]) line(c, [x, -3.4, x, -1], 1.4, x === -2.6 || x === 3.8 ? '#f4efe6' : '#d8d0c2')
    for (const x of [-4.6, -2.6, 2, 3.8]) dab(c, x, -0.7, 0.8, 0.6, '#2a2420')
    ell(c, -0.2, -2.9, 1.6, 1.1, '#f0a8b0', '#d08890')
    ell(c, -1, -6.2, 6.2, 3.7, '#f8f4ec', '#cfc8ba')
    dab(c, -3.4, -7, 2, 1.5, '#2a2420', 0.3)
    dab(c, 0.6, -5, 1.6, 1.2, '#2a2420', -0.2)
    lit(c, -1.4, -7.8, 3, 0.9, 'rgba(255,255,250,0.5)')
    const hy = p.sway * 0.3
    line(c, [4.6, -10.6 + hy, 4.2, -12 + hy], 0.7, '#e8dcb8')
    line(c, [7, -10.6 + hy, 7.6, -12 + hy], 0.7, '#e8dcb8')
    ell(c, 3.6, -9.8 + hy, 1.4, 0.9, '#2a2420', undefined, -0.4 - p.tw * 0.8)
    ell(c, 6, -8.6 + hy, 2.8, 2.6, '#f8f4ec', '#cfc8ba')
    const chew = Math.sin(p.t * 5.4)
    ell(c, 7.2 + chew * 0.15, -7 + hy + Math.abs(chew) * 0.15, 2.1, 1.5, '#f4b4b8', '#d88c94')
    dab(c, 6.6 + chew * 0.15, -7 + hy, 0.3, 0.4, '#8a4a52')
    dab(c, 7.9 + chew * 0.15, -7 + hy, 0.3, 0.4, '#8a4a52')
    softEye(c, 5.4, -9.2 + hy, 0.7, p.happy)
    softEye(c, 7.4, -9.2 + hy, 0.7, p.happy)
    if (p.happy) blush(c, 4.6, -8)
  },
  // Kangal: boz gövde, kara maske ve kulak, sırta kıvrık kuyruk; kuyruğu sallanır, kulağı oynar, sevilince dili dışarıda soluklanır
  kangal: (c, p) => {
    line(c, [-5.6, -7, -7.4 + p.wag, -9.6, -5.4 + p.wag * 1.4, -11], 1.5, '#d9c49a')
    for (const x of [-4.2, -2.4, 2, 3.8]) line(c, [x, -3.6, x, -0.7], 1.4, x === -2.4 || x === 3.8 ? '#d9c49a' : '#b8a070')
    for (const x of [-4.2, -2.4, 2, 3.8]) dab(c, x + 0.3, -0.6, 0.9, 0.5, '#f0e4c8')
    ell(c, -0.8, -5.8, 5.6, 3.3, '#d9c49a', '#b8a070')
    lit(c, -1, -7, 3, 0.9, 'rgba(255,246,220,0.5)')
    dab(c, 2.6, -4.6, 1.6, 1.3, 'rgba(250,240,214,0.6)')
    const hy = p.sway * 0.3 - p.tw2 * 0.4
    ell(c, 5, -9 + hy, 3, 2.8, '#d9c49a', '#b8a070')
    ell(c, 7.2, -8 + hy, 1.9, 1.6, '#3a2e28', '#241a16')
    dab(c, 8.6, -8.5 + hy, 0.45, 0.35, '#15100e')
    poly(c, [2.6, -10.6 + hy, 2 - p.tw * 0.8, -7.4 + hy - p.tw * 0.9, 4, -9.6 + hy], '#3a2e28')
    softEye(c, 5.2, -9.6 + hy, 0.75, p.happy)
    if (p.happy) ell(c, 7, -6.4 + hy + Math.abs(Math.sin(p.t * 12)) * 0.4, 0.8, 1.1, '#f07a8a', '#c8506a')
  },
  // At: doru, koyu yele ve kuyruk, uzun bacak; kuyruğu savrulur, başını sallar, kulağı döner, arka ayağını dinlendirir
  horse: (c, p) => {
    line(c, [-6.2, -9, -8 + p.wag * 0.8, -6.4, -7.6 + p.wag * 1.3, -3.4], 1.5, '#3a261a')
    for (const x of [-4.4, -2.6, 2.2, 4]) line(c, [x, -5.6, x + (x === 4 ? p.tw2 * 0.9 : 0), -0.8 - (x === 4 ? p.tw2 * 0.9 : 0)], 1.2, x === -2.6 || x === 4 ? '#8a5a36' : '#6a4226')
    for (const x of [-4.4, -2.6, 2.2, 4]) dab(c, x + (x === 4 ? p.tw2 * 0.9 : 0), -0.6 - (x === 4 ? p.tw2 * 0.9 : 0), 0.75, 0.55, '#2a1a12')
    ell(c, -0.8, -7.6, 5.8, 3.2, '#8a5a36', '#5e3a20')
    lit(c, -1, -8.8, 3.2, 0.9, 'rgba(240,196,150,0.42)')
    // boyun ve baş: ağır ağır iner kalkar
    c.save()
    c.translate(3.4, -8.6)
    c.rotate(p.sway * 0.05 + (p.happy ? Math.sin(p.t * 8) * 0.06 : 0))
    c.translate(-3.4, 8.6)
    poly(c, [2.4, -9.4, 5, -13.6, 7.4, -12.4, 5.2, -6.6], '#8a5a36', '#5e3a20')
    poly(c, [2.4, -9.6, 4.4, -14.2, 5.6, -13.6, 3.6 - p.sway * 0.3, -9], '#3a261a')
    ell(c, 7, -12.6, 2.9, 1.9, '#8a5a36', '#5e3a20', 0.45)
    dab(c, 8.4, -11.8, 1.1, 0.9, '#6a4226', 0.45)
    poly(c, [4.8, -14, 5.2 - p.tw * 0.8, -16 + p.tw * 0.4, 6.4, -14.2], '#8a5a36', '#5e3a20')
    dab(c, 8.9, -11.5, 0.35, 0.3, '#2a1a12')
    dab(c, 6.4, -14.2, 0.6, 1.1, '#3a261a', 0.6)
    softEye(c, 6.6, -13.2, 0.7, p.happy)
    c.restore()
  },
  // Keklik: tombul boz gövde, kırmızı gaga ve ayak, boyunda kara gerdanlık, yanı çizgili; yeri gagalar, kuyruğunu oynatır
  partridge: (c, p) => {
    const peck = p.happy ? 0 : twitchAt(p.t, 2.6, 0.45) * 1.3
    line(c, [-0.8, -1.6, -0.8, -0.4], 0.6, '#e0303a')
    line(c, [1.2, -1.6, 1.2, -0.4], 0.6, '#e0303a')
    poly(c, [-3.4, -4.6, -6.4, -3.6 + p.wag * 0.4 - p.tw2 * 1.2, -3.4, -2.4], '#8a8070', '#6a6050')
    ell(c, 0, -4, 4.4, 3.4, '#b8ac98', '#8a8070', -peck * 0.08)
    lit(c, -0.2, -5.2, 2.2, 0.9, 'rgba(250,240,220,0.42)')
    for (const x of [-1.8, -0.4, 1]) line(c, [x, -3.6, x - 0.5, -1.6], 0.5, '#5a3a2a', false)
    const px = peck * 0.9
    ell(c, 3.2 + px, -6.8 + peck, 2.4, 2.2, '#c4b8a4', '#8a8070')
    dab(c, 3.8 + px, -6 + peck, 1.3, 1, '#f4ead8')
    line(c, [1.6 + px, -6.6 + peck, 3 + px, -4.8 + peck, 5 + px, -5.6 + peck], 0.5, '#2a2220', false)
    poly(c, [5.2 + px, -7.4 + peck, 7.2 + px, -6.6 + peck * 1.3, 5.2 + px, -5.9 + peck], '#e0303a')
    softEye(c, 3.9 + px, -7.4 + peck, 0.6, p.happy)
  },
  // Hitit aslanı: kaide üstünde taş heykel; taş kıpırdamaz, yalnız sevilince kuyruğu oynar
  lion: (c, p) => {
    const wag = p.happy ? p.wag : 0
    poly(c, [-7.4, 0, -7.4, -3.4, 7.4, -3.4, 7.4, 0], '#8a7a5e', '#5e5038')
    line(c, [-6.4, -1.7, 6.4, -1.7], 0.35, '#5e5038', false)
    dab(c, -5.4, -3.2, 1.4, 0.4, '#7a9a4e')
    dab(c, 4.2, -0.6, 1.1, 0.35, '#7a9a4e')
    line(c, [-4.4, -5.6, -7, -6.4, -6.6 + wag * 0.5, -9.6], 1.1, '#a8956e')
    ell(c, -1.2, -6.6, 4.6, 3.2, '#b8a47c', '#8a7654')
    lit(c, -1.4, -7.8, 2.6, 0.8, 'rgba(255,244,214,0.4)')
    line(c, [1.4, -6, 1.4, -4], 1.5, '#b8a47c')
    line(c, [3.2, -6, 3.2, -4], 1.5, '#b8a47c')
    puff(c, 3.4, -10, 2.4, 2.4, 8, 1.4, '#8a7654', '#6a583c')
    ell(c, 4, -9.8, 2.5, 2.4, '#c4b088', '#8a7654')
    line(c, [-3.4, -5.4, -2.2, -4.2], 0.25, '#6a583c', false)
    dab(c, 5.8, -9.2, 0.5, 0.4, '#5e5038')
    softEye(c, 3.4, -10.2, 0.6, p.happy)
    softEye(c, 5.2, -10.2, 0.6, p.happy)
  },
  // Caretta caretta: kızıl kahve kabuk, sarı karın ve yüzgeç, iri baş; kumda ağır ağır kürek çeker, boynunu uzatıp çeker
  turtle: (c, p) => {
    const SKIN = '#ecd08a'
    const SKIN_SH = '#c4a05a'
    const fin = (x: number, y: number, len: number, rot: number, fill: string) =>
      shape(
        c,
        () => {
          const cs = Math.cos(rot)
          const sn = Math.sin(rot)
          const at = (u: number, v: number): [number, number] => [x + u * cs - v * sn, y + u * sn + v * cs]
          c.moveTo(...at(0, -0.9))
          c.quadraticCurveTo(...at(len * 0.6, -1.5), ...at(len, 0))
          c.quadraticCurveTo(...at(len * 0.5, 1.3), ...at(0, 0.9))
        },
        fill,
        SKIN_SH,
      )
    // boyun: ağır ağır uzar, çekilir
    const nk = p.sway * 0.5 + (p.happy ? 0.6 : 0)
    fin(-4.6, -2.4, 3.6, 2.7 + p.wag * 0.16, SKIN)
    fin(-0.6, -2, 2.6, 2.2 - p.wag * 0.1, SKIN_SH)
    line(c, [4, -3.4, 6.2 + nk, -4.6 - nk * 0.3], 1.9, SKIN)
    shape(
      c,
      () => {
        c.moveTo(-6.2, -2.4)
        c.bezierCurveTo(-6.6, -8.8, 4.8, -9.2, 5.2, -2.6)
        c.quadraticCurveTo(-0.5, -1.4, -6.2, -2.4)
      },
      '#c9783c',
      '#96521f',
    )
    // kabuk pulları
    line(c, [-4.2, -4.6, -2.6, -6.6, 0.6, -7, 3, -5.2], 0.3, '#7e4218', false)
    line(c, [-2.6, -6.6, -2, -3.4], 0.3, '#7e4218', false)
    line(c, [0.6, -7, 0.8, -3.4], 0.3, '#7e4218', false)
    line(c, [-4.2, -4.6, 3.4, -4.4], 0.3, '#7e4218', false)
    lit(c, -0.6, -6.6, 2.6, 0.8, 'rgba(255,214,160,0.45)')
    line(c, [-6, -2.5, -0.5, -1.7, 5, -2.7], 0.9, '#f0d890')
    const hx = nk
    const hy = -nk * 0.3
    ell(c, 7.3 + hx, -5.2 + hy, 2.4, 2.1, SKIN, SKIN_SH)
    dab(c, 6.2 + hx, -6.4 + hy, 0.7, 0.45, '#c9783c', -0.3)
    dab(c, 7.6 + hx, -6.9 + hy, 0.55, 0.35, '#c9783c')
    line(c, [8.3 + hx, -4.2 + hy, 9.4 + hx, -4.5 + hy], 0.25, 'rgba(58,26,34,0.8)', false)
    softEye(c, 8 + hx, -5.6 + hy, 0.72, p.happy)
    if (p.happy) blush(c, 6.8 + hx, -4.3 + hy)
    // ön kürek yüzgeç
    fin(1.8, -2.4, 4.4, 0.62 + p.wag * 0.14, SKIN)
    dab(c, 3.2, -1.5, 0.32, 0.26, '#c9783c')
    dab(c, 4.3, -0.8, 0.28, 0.22, '#c9783c')
  },
  // Highland sığırı (Edinburgh): gür, uzun kızıl-paslı yün, gözlerin üstüne dökülen kâkül, iki yana açılan kalın boynuz; geviş getirir,
  // kâkülü ve kuyruğu oynar
  highland: (c, p) => {
    const FUR = '#b0561e'
    const SH = '#74340e'
    line(c, [-6.6, -7, -7.6 + p.wag * 0.5, -5.4, -7.8 + p.wag * 0.9, -3.6], 0.8, FUR)
    dab(c, -7.8 + p.wag * 0.9, -3.4, 0.9, 1.1, '#5a2a0e')
    for (const x of [-4.4, -2.4, 2, 3.8]) line(c, [x, -3.4, x, -1], 1.5, '#8a4216')
    for (const x of [-4.4, -2.4, 2, 3.8]) dab(c, x, -0.7, 0.8, 0.6, '#2a2018')
    puff(c, -1, -6.2, 6.4, 3.6, 11, 1.2, FUR, SH)
    lit(c, -1.6, -8.2, 3.4, 0.9, 'rgba(255,200,140,0.5)')
    // saçak: karın altına sarkan yün
    for (let i = 0; i < 5; i++) line(c, [-5 + i * 2.4, -3.2, -5.2 + i * 2.4 + p.sway * 0.15, -1.8], 0.7, '#9a4818', false)
    const hy = p.sway * 0.3
    // boynuz
    line(c, [4.4, -11 + hy, 2.6, -12.6 + hy, 1.4, -11.6 + hy], 0.9, '#efe2bc')
    line(c, [8.6, -11 + hy, 10.4, -12.6 + hy, 11.2, -11.4 + hy], 0.9, '#efe2bc')
    puff(c, 6.4, -9 + hy, 3, 2.8, 8, 0.9, '#c4682a', SH)
    // kâkül: gözleri örter, hafif salınır
    poly(c, [3.8, -11 + hy, 6.4, -11.8 + hy, 9, -11 + hy, 8.4 + p.sway * 0.15, -8 + hy, 6.4, -9 + hy, 4.4 - p.sway * 0.15, -8 + hy], '#9a4818', SH)
    const chew = Math.sin(p.t * 5)
    ell(c, 8 + chew * 0.15, -6.6 + hy + Math.abs(chew) * 0.15, 2.1, 1.5, '#4a2a22', '#2a1612')
    dab(c, 7.6, -6.7 + hy, 0.3, 0.4, '#1a0e0a')
    dab(c, 8.9, -6.7 + hy, 0.3, 0.4, '#1a0e0a')
    softEye(c, 5.8, -8 + hy, 0.6, p.happy)
    softEye(c, 7.8, -8 + hy, 0.6, p.happy)
    if (p.happy) blush(c, 5, -6.8 + hy)
  },
  // Honu (yeşil deniz kaplumbağası, Honolulu): zeytin-yeşil kalp biçimli kabuk, açık sarı-gri kürek yüzgeç, yuvarlak baş; yüzgeçleri
  // yavaşça çırpar, boynu uzar
  honu: (c, p) => {
    const SKIN = '#b8c48a'
    const SKIN_SH = '#7e8c52'
    const fin = (x: number, y: number, len: number, rot: number, fill: string) => {
      const cs = Math.cos(rot)
      const sn = Math.sin(rot)
      const at = (u: number, v: number): [number, number] => [x + u * cs - v * sn, y + u * sn + v * cs]
      shape(
        c,
        () => {
          c.moveTo(...at(0, -1))
          c.quadraticCurveTo(...at(len * 0.6, -1.6), ...at(len, 0))
          c.quadraticCurveTo(...at(len * 0.5, 1.4), ...at(0, 1))
        },
        fill,
        SKIN_SH,
      )
    }
    const nk = p.sway * 0.5 + (p.happy ? 0.6 : 0)
    fin(-4.6, -2.4, 3.4, 2.7 + p.wag * 0.2, SKIN)
    line(c, [4, -3.4, 6.2 + nk, -4.4 - nk * 0.3], 2, SKIN)
    shape(
      c,
      () => {
        c.moveTo(-6.4, -2.4)
        c.bezierCurveTo(-7, -8.8, 5, -9.4, 5.4, -2.6)
        c.quadraticCurveTo(-0.5, -1.4, -6.4, -2.4)
      },
      '#5c6a30',
      '#38421a',
    )
    // kabuk pulları: açık altın çizgiler
    line(c, [-4.4, -4.6, -2.6, -6.8, 0.6, -7.2, 3.2, -5.2], 0.3, '#b4b868', false)
    line(c, [-2.6, -6.8, -2, -3.4], 0.3, '#b4b868', false)
    line(c, [0.6, -7.2, 0.8, -3.4], 0.3, '#b4b868', false)
    lit(c, -0.6, -6.8, 2.6, 0.8, 'rgba(236,240,170,0.45)')
    line(c, [-6.2, -2.5, -0.5, -1.7, 5.2, -2.7], 0.9, '#d8d8a0')
    const hx = nk
    const hy = -nk * 0.3
    ell(c, 7.3 + hx, -5 + hy, 2.4, 2.1, SKIN, SKIN_SH)
    dab(c, 7.6 + hx, -6.2 + hy, 0.8, 0.4, 'rgba(255,250,200,0.5)')
    line(c, [8.3 + hx, -4 + hy, 9.4 + hx, -4.3 + hy], 0.25, 'rgba(58,40,26,0.8)', false)
    softEye(c, 8 + hx, -5.4 + hy, 0.72, p.happy)
    if (p.happy) blush(c, 6.8 + hx, -4.1 + hy)
    fin(1.8, -2.4, 4.4, 0.62 + p.wag * 0.16, SKIN)
  },
  // Kaniş (Paris): krem-ak, kırpılmış bel, kabarık göğüs, bilekte ve kuyruk ucunda ponpon, tepede topuz ve pembe kurdele;
  // kuyruğu ponponuyla sallanır, kulağı oynar, başını ağır ağır kaldırır
  poodle: (c, p) => {
    const F = '#f6f0e8'
    const S = '#d2c4be'
    line(c, [-4.4, -7, -5.4 + p.wag * 0.6, -10], 0.8, F)
    puff(c, -5.5 + p.wag * 0.8, -10.9, 1.1, 1.1, 7, 1, F, S)
    for (const x of [-3.6, -2, 2, 3.4]) {
      line(c, [x, -5.2, x, -1.4], 0.8, x === -2 || x === 3.4 ? F : '#e2d8d0')
      puff(c, x, -1.2, 0.8, 0.6, 6, 0.8, F, S)
    }
    ell(c, -1.8, -6.2, 2.8, 1.7, F, S)
    puff(c, 2.2, -7.2, 2.4, 2.2, 9, 1.3, F, S)
    lit(c, 1.6, -8.2, 1.6, 0.8, 'rgba(255,255,250,0.6)')
    const hy = p.sway * 0.25 - p.tw2 * 0.3
    puff(c, 4.2, -12.4 + hy, 1.8, 1.3, 8, 1.1, F, S)
    ell(c, 4.6, -10.2 + hy, 2.2, 2, F, S)
    ell(c, 7, -9.3 + hy, 1.6, 1, '#f0e8e0', S)
    dab(c, 8.4, -9.6 + hy, 0.5, 0.42, '#3a2a2a')
    puff(c, 3.1, -8.8 + hy + p.tw * 0.3, 1, 1.8, 7, 0.9, '#ece2da', S)
    // pembe kurdele
    poly(c, [3.8, -14 + hy, 2.7, -15 + hy, 2.7, -13.1 + hy], '#f07aa0', '#b8466e')
    poly(c, [3.8, -14 + hy, 4.9, -15 + hy, 4.9, -13.1 + hy], '#f07aa0', '#b8466e')
    dab(c, 3.8, -14 + hy, 0.45, 0.45, '#d85a86')
    // tasma
    line(c, [3, -7.6 + hy * 0.5, 5.4, -7.8 + hy * 0.6], 0.6, '#2e4e96', false)
    softEye(c, 5.4, -10.6 + hy, 0.65, p.happy)
    if (p.happy) {
      blush(c, 5.4, -9.2 + hy)
      ell(c, 7.6, -8.2 + hy + Math.abs(Math.sin(p.t * 12)) * 0.3, 0.6, 0.9, '#f07a8a', '#c8506a')
    }
  },
  // Yeşilbaş ördek (Amsterdam): parlak yeşil baş, ak gerdanlık, kestane göğüs, gri gövde, mavi kanat aynası, kıvrık kuyruk
  // tüyü, sarı gaga ve turuncu ayak; başını ağır ağır sallar, ara sıra kuyruğunu titretir
  duck: (c, p) => {
    for (const x of [-0.8, 1.2]) {
      line(c, [x, -2, x, -0.5], 0.6, '#e8862a')
      dab(c, x + 0.6, -0.4, 1, 0.38, '#e8862a')
    }
    c.save()
    c.translate(-4.6, -4.4)
    c.rotate(p.tw2 * 0.25)
    poly(c, [0.6, -0.8, -2.6, -1.6, -1.6, 0.4, 0.8, 0.6], '#3a3a3e', '#1e1e22')
    line(c, [-1.4, -1.4, -1.8, -2.8, -1, -3.2], 0.45, '#2a2a2e', false)
    c.restore()
    ell(c, -0.6, -4, 4.8, 2.8, '#bcb8b0', '#8a8680')
    lit(c, -1, -5, 2.6, 0.8, 'rgba(255,255,250,0.4)')
    ell(c, 3, -4.4, 2.4, 2.4, '#8a4a34', '#5e2e20')
    ell(c, -1.4, -4.4, 3.2, 1.6, '#9a948c', '#6a665e', 0.12)
    dab(c, -2.2, -3.6, 1.2, 0.45, '#3a5ab8', 0.12)
    dab(c, -2.2, -3.2, 1.2, 0.2, '#f4f0e8', 0.12)
    const bob = p.sway * 0.35
    const hx = 4.2 + bob * 0.3
    const hy = -8.2 + Math.abs(bob) * 0.2
    line(c, [3.2, -5.6, hx - 0.4, hy + 1.4], 1.6, '#2e6a4a')
    line(c, [3, -5.8, hx - 0.6, -5.9 + 0.2], 0.5, '#f4f0e8', false)
    ell(c, hx, hy, 2.2, 1.9, '#2e6a4a', '#1a4430')
    dab(c, hx - 0.6, hy - 0.8, 1, 0.5, 'rgba(120,220,190,0.55)')
    poly(c, [hx + 1.6, hy - 0.2, hx + 4, hy + 0.3, hx + 3.8, hy + 1, hx + 1.6, hy + 0.9], '#f0c040', '#b08a20')
    dab(c, hx + 3.6, hy + 0.3, 0.3, 0.25, '#3a3020')
    softEye(c, hx + 0.6, hy - 0.4, 0.55, p.happy)
    if (p.happy) blush(c, hx + 0.2, hy + 0.8)
  },
  // Kuğu (Prag): bembeyaz, kabarık sırt tüyleri, S boyun, turuncu gaga ve siyah gaga dibi; boynu ağır ağır salınır, sevilince
  // kanatlarını hafifçe kabartır
  swan: (c, p) => {
    const W = '#fbf8f2'
    const S = '#d4ccc6'
    poly(c, [-5.8, -4.6, -8.2, -6.2 + p.wag * 0.3, -6, -3], W, S)
    ell(c, -0.6, -3.6, 5.8, 3, W, S)
    const lift = p.happy ? 1.2 : 0
    shape(
      c,
      () => {
        c.moveTo(-4.6, -4.2)
        c.quadraticCurveTo(-3.4, -8.4 - lift, 0.6, -7.4 - lift * 0.6)
        c.quadraticCurveTo(2, -6.4, 1.6, -4.4)
        c.quadraticCurveTo(-1.4, -3.2, -4.6, -4.2)
      },
      '#f4efe6',
      S,
    )
    for (const x of [-2.6, -1, 0.4]) line(c, [x, -6.4 - lift * 0.5, x + 0.8, -4.8], 0.3, 'rgba(190,180,176,0.8)', false)
    lit(c, -1.4, -5.4, 2.6, 0.8, 'rgba(255,255,255,0.6)')
    const nx = p.sway * 0.5
    line(c, [3, -5, 4.8, -7.6, 3.4 + nx, -10.6, 4.4 + nx * 1.3, -13.2], 1.3, W)
    const hx = 4.8 + nx * 1.4
    ell(c, hx, -13.6, 1.7, 1.3, W, S)
    poly(c, [hx + 1, -14.2, hx + 3.6, -13.2, hx + 1.2, -12.6], '#e8742a', '#a84a1a')
    dab(c, hx + 1.2, -13.6, 0.5, 0.6, '#2a2220')
    softEye(c, hx - 0.1, -14, 0.5, p.happy)
    if (p.happy) blush(c, hx - 0.4, -12.9)
  },
  // Tavus kuşu (Viyana, Schönbrunn bahçesi): kobalt mavisi göğüs ve boyun, tepede yelpaze ibik, yerde sürünen uzun yeşil kuyruk
  // ve göz benekleri; sevilince kuyruğunu yelpaze gibi açar
  peacock: (c, p) => {
    const BLUE = '#2a5aa8'
    const BLUE_D = '#1a3a78'
    if (p.happy) {
      for (let i = 0; i < 11; i++) {
        const a = -Math.PI * (0.2 + (i / 10) * 0.66) + Math.sin(p.t * 6) * 0.03
        const ex = -2 + Math.cos(a) * 11
        const ey = -5 + Math.sin(a) * 9
        line(c, [-2, -5, ex, ey], 1.6, i % 2 ? '#3e8a4a' : '#2e7a5a')
        dab(c, ex, ey, 1.2, 1, '#2a6ab8')
        dab(c, ex, ey, 0.6, 0.5, '#f2c84a')
        dab(c, ex, ey, 0.3, 0.25, '#1a2a4a')
      }
    } else {
      shape(
        c,
        () => {
          c.moveTo(-2.6, -4.8)
          c.quadraticCurveTo(-8, -3.4 + p.wag * 0.2, -11.4, -0.6)
          c.lineTo(-10.6, 0)
          c.quadraticCurveTo(-6, -0.6, -2.4, -2.6)
        },
        '#3e8a4a',
        '#1e5a34',
      )
      for (const [x, y] of [[-10, -0.6], [-7.4, -1.6], [-5, -2.8]] as const) {
        dab(c, x, y, 0.8, 0.55, '#2a6ab8')
        dab(c, x, y, 0.35, 0.3, '#f2c84a')
      }
    }
    for (const x of [-0.4, 1.4]) line(c, [x, -3, x, -0.4], 0.5, '#8a7a6a')
    ell(c, 0.4, -5, 3.4, 2.5, BLUE, BLUE_D)
    ell(c, -1.2, -5, 2.4, 1.5, '#9a8a62', '#6a5a3a', 0.1)
    for (const x of [-2.2, -1.2, -0.2]) line(c, [x, -6, x - 0.2, -4], 0.25, 'rgba(60,40,24,0.7)', false)
    lit(c, 0.6, -6, 1.6, 0.7, 'rgba(180,220,255,0.45)')
    const hy = p.sway * 0.3 - p.tw * 0.4
    line(c, [2.4, -6, 3.6, -9.6 + hy], 1.3, BLUE)
    ell(c, 4, -10.8 + hy, 1.4, 1.3, BLUE, BLUE_D)
    for (const dx of [-0.8, 0, 0.8]) {
      line(c, [3.8, -11.8 + hy, 3.8 + dx, -13.6 + hy], 0.2, BLUE_D, false)
      dab(c, 3.8 + dx, -13.7 + hy, 0.35, 0.35, '#2a7ab8')
    }
    dab(c, 4.4, -10.4 + hy, 0.8, 0.3, '#f4f0e8')
    poly(c, [5.2, -11.1 + hy, 6.5, -10.6 + hy, 5.2, -10.2 + hy], '#c8b090')
    softEye(c, 4.3, -11 + hy, 0.5, p.happy)
  },
  // Kaliforniya deniz aslanı (Pier 39): ıslak parlak kahve gövde, ön yüzgeçleri üstünde dik oturur, burnu havada; bıyıkları
  // oynar, arka yüzgeci kıpırdar, sevilince yüzgeçlerini çırpıp havlar
  sealion: (c, p) => {
    const FUR = '#7a5236'
    const SH = '#4a2e1e'
    const clap = p.happy ? Math.sin(p.t * 14) : 0
    // arka yüzgeçler yerde
    poly(c, [-4.4, -1.4, -8.6 - p.tw2 * 0.6, -0.4, -8 - p.tw2 * 0.6, 0.2, -3.6, -0.2], '#5e3e28', SH)
    // gövde: alttan kalın, yukarı incelen damla; nefesle hafifçe şişer
    shape(
      c,
      () => {
        c.moveTo(-5.2, -0.6)
        c.quadraticCurveTo(-6, -5.6, -1.6, -9.4)
        c.quadraticCurveTo(0.6, -11.4, 2.6, -11.6)
        c.quadraticCurveTo(4.4, -9.8, 3.6, -6.4)
        c.quadraticCurveTo(3.4, -2.6, 4.6, -0.4)
        c.closePath()
      },
      FUR,
      SH,
    )
    // ıslak post parıltısı ve açık karın
    dab(c, 1.8, -5, 1.6, 3.6, 'rgba(196,150,108,0.55)', 0.15)
    lit(c, -2.6, -7.4, 0.8, 2.2, 'rgba(255,236,210,0.4)')
    // ön yüzgeç: dururken yere dayalı, sevilince çırpar
    poly(c, [2.2, -4.6, 5.6 + clap * 0.8, -1.6 - clap * 2, 6.4 + clap * 0.8, -0.8 - clap * 2, 2.6, -2.2], '#5e3e28', SH)
    // baş: yukarı kalkık burun, ağır ağır salınır
    const hx = p.sway * 0.4
    const hy = -p.tw * 0.5
    ell(c, 3 + hx, -12.6 + hy, 2.4, 2.1, FUR, SH)
    ell(c, 5.4 + hx, -12.8 + hy, 1.7, 1.1, '#8a6244', SH, -0.25)
    dab(c, 6.6 + hx, -13.2 + hy, 0.45, 0.35, '#2a1a14')
    lit(c, 2.4 + hx, -13.6 + hy, 0.9, 0.5, 'rgba(255,240,220,0.6)')
    const wh = Math.sin(p.t * 6) * 0.2 + p.tw * 0.3
    line(c, [5.6 + hx, -12.4 + hy, 7.6 + hx, -12.8 - wh + hy], 0.2, 'rgba(250,240,230,0.85)', false)
    line(c, [5.4 + hx, -12 + hy, 7.4 + hx, -11.6 + wh + hy], 0.2, 'rgba(250,240,230,0.85)', false)
    softEye(c, 3.6 + hx, -13.2 + hy, 0.6, p.happy)
    if (p.happy) blush(c, 3.4 + hx, -11.8 + hy)
  },
  // Malinois (Brussels): lean fawn shepherd, black mask and tall pointed ears, saddle shading; sits up, tail sweeps the setts
  // Alpine marmot (Zurich): sits up like a small sentry, silver-brown coat, dark cap, two big teeth; whistles when petted
  marmot: (c, p) => {
    const FUR = '#b08a5e'
    const SH = '#6c4e34'
    line(c, [-4.2, -1.6, -7 + p.wag * 0.5, -1.4, -9 + p.wag * 0.9, -2.6], 2, '#5c4232')
    ell(c, -0.8, -4.2, 4.8, 4.2, FUR, SH)
    ell(c, 0.4, -6.4, 3.7, 4.2, FUR, SH)
    dab(c, 1.6, -5, 2.2, 3.2, '#e2c698')
    lit(c, -1.6, -8, 1.8, 1.1, 'rgba(255,240,206,0.45)')
    for (const x of [-2, 2.2]) ell(c, x, -0.7, 2, 0.9, '#5c4232', '#3a281e')
    const hy = p.sway * 0.25 - p.tw2 * 0.4
    ell(c, 0.4, -13 + hy, 1.1, 1.1, '#6c4e34', '#4a3424')
    ell(c, 2, -10.8 + hy, 3.3, 2.8, FUR, SH)
    dab(c, 1.6, -12.6 + hy, 2.4, 1, '#6c4e34')
    ell(c, 4.2, -9.9 + hy, 1.9, 1.5, '#ecd8b2', '#a88a62')
    dab(c, 5.5, -10.6 + hy, 0.7, 0.5, '#2e2220')
    poly(c, [4.4, -8.9 + hy, 5.6, -8.9 + hy, 5.4, -7.5 + hy, 4.6, -7.5 + hy], '#fffaf0', '#a89a84')
    softEye(c, 2.9, -11.3 + hy, 0.62, p.happy)
    const up = p.happy ? 1.2 + Math.sin(p.t * 9) * 0.5 : 0
    for (const x of [1.4, 3.4]) line(c, [x, -6.6, x + 1.2, -5.6 - up], 1.2, SH)
    if (p.happy) blush(c, 3, -9.4 + hy)
  },
  // Beaver (Toronto): round chestnut body, orange teeth, the flat scaly tail that slaps the ground when it is happy
  // Çift hörgüçlü deve yavrusu (Ulan Batur): tüylü, iki hörgüç arasında mavi çul, alnında perçem
  // white zebu calf (Siem Reap): small shoulder hump, long drooping ears, a checked red scarf round the neck
  zebu: (c, p) => {
    const W = '#f8f2e6'
    const SH = '#a89a8c'
    line(c, [-6.4, -9, -8 + p.wag * 0.6, -7, -7.8 + p.wag, -4], 0.8, W)
    dab(c, -7.8 + p.wag, -3.4, 0.8, 1.1, '#6a5248')
    for (const x of [-3, 3.4]) line(c, [x, -5, x, -1], 1.5, '#d4c8b8')
    for (const x of [-4.6, 2]) line(c, [x, -5, x, -1], 1.6, W)
    for (const x of [-4.6, -3, 2, 3.4]) dab(c, x + 0.1, -0.7, 0.9, 0.6, '#6a5248')
    ell(c, 2, -10.6, 2.5, 2.2, W, SH)
    ell(c, -1, -7.6, 6, 3.5, W, SH)
    dab(c, -0.6, -5, 3.6, 0.8, '#dccfc0')
    const hy = p.sway * 0.3
    line(c, [4, -9, 6, -11.4 + hy], 3.6, W)
    line(c, [3.6, -7.4, 5.6, -8.2, 7.6, -9.4 + hy], 2, '#d8384c')
    for (const [x, y] of [[4, -7.6], [5.6, -8.3], [7, -9.1]] as const) dab(c, x, y, 0.4, 0.4, '#fff0dc')
    poly(c, [4.6, -7.4, 6.4, -7.8, 6.4, -4.4, 4.8, -4.8], '#d8384c', '#6a1a28')
    for (const s of [-1, 1]) line(c, [6.8 + s * 1.4, -14.4 + hy, 6.8 + s * 2, -15.8 + hy], 0.9, '#c8b49a')
    for (const s of [-1, 1]) ell(c, 6.8 + s * 3.5, -11.8 + hy + (s < 0 ? p.tw : p.tw2) * 0.7, 1, 2, '#f0d8cc', SH, -s * 0.6)
    ell(c, 6.8, -12.4 + hy, 2.8, 2.7, W, SH)
    const chew = Math.sin(p.t * 4.8)
    ell(c, 7.4 + chew * 0.15, -10.6 + hy, 1.9, 1.4, '#f0b8b0', '#b07a78')
    for (const x of [6.8, 8.1]) dab(c, x + chew * 0.15, -10.8 + hy, 0.3, 0.35, '#8a4a50')
    softEye(c, 5.7, -13 + hy, 0.75, p.happy)
    softEye(c, 8, -13 + hy, 0.75, p.happy)
    if (p.happy) blush(c, 5.4, -11.2 + hy)
  },
  // carabao calf (Manila): slate blue-grey water buffalo, stubby crescent horns, a hibiscus behind the ear
  carabao: (c, p) => {
    const HIDE = '#8892a4'
    const SH = '#3c4254'
    line(c, [-6.6, -7.4, -8 + p.wag * 0.5, -5.6, -8.2 + p.wag, -3.6], 0.9, HIDE)
    dab(c, -8.2 + p.wag, -3, 0.8, 1.1, SH)
    for (const x of [-3.4, 3.4]) line(c, [x, -4, x, -0.9], 1.9, '#5e667a')
    for (const x of [-4.8, 2]) line(c, [x, -4, x, -0.9], 2, HIDE)
    for (const x of [-4.8, -3.4, 2, 3.4]) dab(c, x + 0.2, -0.6, 1.1, 0.6, SH)
    ell(c, -1, -6.2, 6.4, 3.9, HIDE, SH)
    dab(c, -0.6, -3.4, 3.8, 0.9, '#c4c4cc')
    lit(c, -2.4, -8.4, 3.2, 1, 'rgba(255,240,220,0.5)')
    const hy = p.sway * 0.3
    for (const s of [-1, 1]) shape(c, () => {
      const x = 5.6 + s * 1.8
      c.moveTo(x, -11.4 + hy)
      c.quadraticCurveTo(x + s * 3.6, -11.8 + hy, x + s * 3.4, -15 + hy)
      c.quadraticCurveTo(x + s * 1.6, -13.2 + hy, x - s * 0.8, -12.6 + hy)
    }, '#e8dcc4', '#7a6a5c')
    for (const s of [-1, 1]) ell(c, 5.6 + s * 3.6, -9.8 + hy + (s < 0 ? p.tw * 0.7 : p.tw2 * 0.7), 1.7, 0.9, HIDE, SH, s * 0.35)
    ell(c, 5.6, -9.2 + hy, 3.1, 3, HIDE, SH)
    dab(c, 4.8, -11 + hy, 1.4, 0.7, '#aab2c0')
    const chew = Math.sin(p.t * 4.6)
    ell(c, 6.4 + chew * 0.15, -7.2 + hy, 2.4, 1.6, '#d8ccc8', '#7a7480')
    for (const x of [5.6, 7.3]) dab(c, x + chew * 0.15, -7.5 + hy, 0.35, 0.4, SH)
    line(c, [5.6 + chew * 0.2, -6.4 + hy, 7.2 + chew * 0.2, -6.4 + hy], 0.35, SH, false)
    softEye(c, 4.5, -9.8 + hy, 0.75, p.happy)
    softEye(c, 7, -9.8 + hy, 0.75, p.happy)
    for (let k = 0; k < 5; k++) dab(c, 2.6 + Math.cos(k * 1.257) * 1.2, -12 + hy + Math.sin(k * 1.257) * 1.2, 0.85, 0.85, '#f0506e')
    dab(c, 2.6, -12 + hy, 0.6, 0.6, '#ffd84a')
    if (p.happy) blush(c, 4, -8 + hy)
  },
  bactrian: (c, p) => {
    const FUR = '#d8a262'
    const SH = '#80542e'
    const WOOL = '#a86e3a'
    line(c, [-6.4, -9, -8 + p.wag * 0.5, -7, -7.8 + p.wag * 0.8, -4.8], 0.9, FUR)
    dab(c, -7.8 + p.wag * 0.8, -4.4, 0.8, 1, WOOL)
    for (const x of [-4.8, 3]) line(c, [x + 1.3, -6, x + 1.3, -0.7], 1.6, SH)
    for (const x of [-5.6, 2.2]) {
      line(c, [x, -6, x, -0.7], 1.7, FUR)
      ell(c, x + 0.3, -0.6, 1.5, 0.8, '#6a4428', '#3a2418')
    }
    for (const x of [-4.2, 1.6]) shape(c, () => {
      c.moveTo(x - 2.7, -10)
      c.quadraticCurveTo(x - 2, -15.6 + p.sway * 0.1, x + 0.5, -15.8 + p.sway * 0.2)
      c.quadraticCurveTo(x + 2.5, -14.4, x + 2.9, -10)
    }, WOOL, SH)
    ell(c, -1.2, -8.2, 6.4, 3.8, FUR, SH)
    lit(c, -2.6, -10, 3, 0.9, 'rgba(255,240,206,0.5)')
    // small blue felt cloth between the humps
    poly(c, [-2.8, -11.8, 0.2, -11.8, 0.8, -7, -3.4, -7], '#2c78d0', '#173a70')
    line(c, [-3, -8, 0.6, -8], 0.6, '#f2c650', false)
    dab(c, -1.3, -9.8, 0.7, 0.7, '#f2c650')
    // neck with a woolly beard, head
    const hy = p.sway * 0.25 - p.tw2 * 0.4
    line(c, [4.4, -8.4, 7.4, -8, 8.6, -11.4, 8.4, -14.6 + hy], 3, FUR)
    for (const [x, y] of [[5.6, -6.2], [7.2, -6.2], [8.8, -8]] as const) line(c, [x, y - 1, x + 0.2, y + 1.2], 1.2, WOOL, false)
    ell(c, 9.6, -15.8 + hy, 3.3, 2.3, FUR, SH)
    ell(c, 11.9, -15 + hy, 1.9, 1.5, '#f0d0a0', '#a07448')
    dab(c, 13.1, -15.6 + hy, 0.4, 0.4, '#4a2c20')
    line(c, [11.6, -14.2 + hy, 13, -14.1 + hy], 0.4, '#80542e', false)
    ell(c, 7.4, -17.8 + hy - p.tw * 0.3, 0.9, 1.3, FUR, SH, -0.4)
    for (const x of [8, 9.2, 10.2]) line(c, [x, -17.6 + hy, x + 0.8, -19 + hy], 1.1, WOOL, false)
    softEye(c, 10, -16.4 + hy, 0.7, p.happy)
    if (p.happy) blush(c, 9.6, -14.7 + hy)
  },
  beaver: (c, p) => {
    const FUR = '#8a5636'
    const SH = '#4e2c1e'
    const slap = p.happy ? Math.abs(Math.sin(p.t * 8)) * 3 : p.wag * 0.3
    shape(c, () => {
      c.moveTo(-4, -2.4)
      c.quadraticCurveTo(-7.4, -4.4 - slap, -11.4, -2.8 - slap)
      c.quadraticCurveTo(-12.4, -1 - slap * 0.8, -10.4, -0.4 - slap * 0.6)
      c.quadraticCurveTo(-7, 0, -4, -0.8)
    }, '#5e463e', '#2e201e')
    for (const k of [0, 1, 2]) line(c, [-10.4 + k * 2, -2.8 - slap * (0.9 - k * 0.25), -9.4 + k * 2, -0.9 - slap * (0.7 - k * 0.2)], 0.35, '#8c6e60', false)
    ell(c, -0.6, -4.4, 5.4, 4.3, FUR, SH)
    dab(c, 1.6, -3.4, 2.8, 2.6, '#b88258')
    lit(c, -1.8, -6.8, 2.6, 1, 'rgba(255,222,170,0.4)')
    for (const x of [-2.4, 2.4]) ell(c, x, -0.6, 1.8, 0.8, '#4a322c', '#2a1a18')
    const hy = p.sway * 0.25 - p.tw * 0.3
    for (const x of [0.8, 4.4]) ell(c, x, -11.2 + hy, 1.1, 1, SH, '#2e1a14')
    ell(c, 2.8, -8.8 + hy, 3.7, 3.1, FUR, SH)
    ell(c, 5.2, -7.7 + hy, 2.1, 1.6, '#b88258', '#6e4228')
    dab(c, 6.6, -8.6 + hy, 0.9, 0.65, '#241816')
    poly(c, [5, -6.5 + hy, 6.6, -6.5 + hy, 6.3, -4.9 + hy, 5.3, -4.9 + hy], '#f6b85a', '#8a5a1c')
    softEye(c, 3.7, -9.6 + hy, 0.65, p.happy)
    line(c, [2, -5, 4.4, -4.2], 1.3, SH)
    if (p.happy) blush(c, 3.4, -7.6 + hy)
  },
  malinois: (c, p) => {
    const FUR = '#cf955a'
    const SH = '#8a5a30'
    line(c, [-5, -3, -8 + p.wag * 0.9, -2.4, -9.6 + p.wag * 1.4, -4.6], 1.6, '#8a5a30')
    shape(c, () => {
      c.moveTo(-6, -0.5)
      c.quadraticCurveTo(-7, -5.4, -2.6, -8)
      c.quadraticCurveTo(0.4, -10.4, 2.8, -10)
      c.quadraticCurveTo(4.4, -6, 3.4, -0.5)
      c.closePath()
    }, FUR, SH)
    shape(c, () => {
      c.moveTo(-5.4, -4.6)
      c.quadraticCurveTo(-3.4, -8.4, 1, -9.8)
      c.quadraticCurveTo(-0.4, -6.4, -3.6, -3.8)
      c.closePath()
    }, '#6a4630')
    ell(c, -3, -2.2, 3, 2.2, FUR, SH)
    for (const x of [1.4, 3]) line(c, [x, -5, x + 0.3, -0.8], 1.4, x === 3 ? FUR : SH)
    dab(c, 2.6, -6, 1.2, 1.7, 'rgba(250,226,186,0.75)')
    const hy = p.sway * 0.3 - p.tw2 * 0.4
    line(c, [1, -8.6, 4.6, -8], 0.9, '#c83a36', false)
    dab(c, 3.6, -7.4, 0.6, 0.6, '#f0c040')
    for (const [x, w] of [[2, 1.9], [4.2, 1.8]] as const) poly(c, [x - 0.4, -12.4 + hy, x + 0.2 - p.tw * 0.6, -16.4 + hy, x + w, -12.8 + hy], '#4a3228', '#2a1a16')
    ell(c, 3.8, -11.6 + hy, 2.8, 2.4, FUR, SH)
    poly(c, [4.6, -12.2 + hy, 8.6, -10.9 + hy, 8.2, -9.6 + hy, 4.4, -9.6 + hy], '#3a2a26', '#1e1412')
    dab(c, 8.6, -10.9 + hy, 0.6, 0.5, '#15100e')
    softEye(c, 4.7, -12.2 + hy, 0.65, p.happy)
    if (p.happy) ell(c, 7, -8.8 + hy + Math.abs(Math.sin(p.t * 12)) * 0.4, 0.8, 1.1, '#f07a8a', '#c8506a')
  },
  // Sparkling violetear (Quito): hovering at a red flower, emerald body, violet ear patch; the wings are only a shimmer
  hummingbird: (c, p) => {
    const bob = Math.sin(p.t * 3.2) * 0.7 - (p.happy ? 1.4 : 0)
    line(c, [6.4, 0, 6, -4, 7.6, -7.6], 0.8, '#4e8a3e')
    poly(c, [6, -3, 3.4, -4.8, 4, -2.2], '#5a9a46', '#2e5a26')
    for (const [x, y] of [[8.4, -9.2], [6.8, -9.4], [7.6, -8]] as const) ell(c, x, y, 1.3, 0.95, '#ea3e46', '#8a1424')
    c.save()
    c.translate(-1.4, -8.6 + bob)
    poly(c, [-2.2, 1.4, -6.2, 4.8 + p.wag * 0.4, -5.2, 5.6 + p.wag * 0.4, -3.8, 4.4, -3.4, 5.6, -0.8, 2.4], '#1e6a7a', '#0e3a4a')
    const f = Math.sin(p.t * 38)
    for (const [k, a] of [[f, 0.55], [-f * 0.7, 0.32]] as const) {
      c.fillStyle = `rgba(196,240,232,${a})`
      c.beginPath()
      c.ellipse(-2.6, -2 - k * 2.4, 5, 1.5, 0.5 + k * 0.8, 0, TAU)
      c.fill()
    }
    ell(c, 0, 0.4, 2.7, 3.5, '#2aa06a', '#125a44', 0.55)
    dab(c, 0.8, 0.9, 1.2, 2, 'rgba(150,240,190,0.55)', 0.5)
    ell(c, 2.2, -3.2, 2.1, 1.9, '#2eae74', '#125a44')
    dab(c, 1.6, -2.7, 1, 0.65, '#7a48c8')
    line(c, [4, -3.2, 7.6, -2.6], 0.55, '#2a2228')
    softEye(c, 2.8, -3.7, 0.5, p.happy)
    c.restore()
  },
  // Reindeer (Skansen): thick winter coat, pale ruff, wide velvet antlers, red woven collar with a bell; noses the snow, flicks an ear
  reindeer: (c, p) => {
    const FUR = '#8e7462'
    const SH = '#5a463c'
    for (const x of [-4.4, -2.6, 2, 3.8]) {
      line(c, [x, -5, x, -0.9], 1.3, x === -2.6 || x === 3.8 ? FUR : SH)
      dab(c, x + 0.2, -0.6, 0.95, 0.55, '#2e2428')
    }
    dab(c, -6.2, -7.6 + p.wag * 0.2, 1.1, 0.8, '#f4ece0')
    ell(c, -0.8, -7, 5.8, 3.4, FUR, SH)
    lit(c, -1.4, -8.4, 3.2, 0.9, 'rgba(250,232,210,0.4)')
    const hy = p.sway * 0.4 + p.tw2 * 0.8
    // antlers behind and before the head
    const antler = (dx: number, col: string) => {
      line(c, [4.6 + dx, -13.4 + hy, 3 + dx, -17 + hy, 4.2 + dx, -20.6 + hy, 7 + dx, -22 + hy], 0.95, col)
      line(c, [3.4 + dx, -18.2 + hy, 0.6 + dx, -20.4 + hy], 0.8, col)
      line(c, [4 + dx, -20 + hy, 3 + dx, -22.6 + hy], 0.7, col)
      line(c, [4.2 + dx, -14.4 + hy, 7 + dx, -16 + hy, 7.6 + dx, -17.4 + hy], 0.75, col)
    }
    antler(1.4, '#a8845e')
    ell(c, 3.4, -9, 2.7, 3.4, '#e4d6c4', '#a8927e', 0.4)
    line(c, [2, -10.6, 5.2, -8.6], 1.2, '#d03a34', false)
    dab(c, 5, -7.7, 0.75, 0.75, '#f0c244')
    poly(c, [3.6, -13 + hy, 0.8 - p.tw * 0.7, -13.6 + hy - p.tw * 0.5, 2.8, -11.6 + hy], FUR, SH)
    ell(c, 6, -11.8 + hy, 3.1, 2, FUR, SH, 0.4)
    dab(c, 8.4, -10.6 + hy, 1, 0.8, '#5a463c')
    dab(c, 8.9, -10.7 + hy, 0.5, 0.42, '#241a1c')
    antler(0, '#d8b48a')
    softEye(c, 5.6, -12.6 + hy, 0.7, p.happy)
  },
  // Shiba (Osaka): round red-and-cream dog in a festival scarf, curled tail; tilts its head, wags in tight little sweeps
  shiba: (c, p) => {
    const FUR = '#de8a42'
    const SH = '#96501e'
    c.save()
    c.translate(-5, -8)
    c.rotate(p.wag * 0.14)
    ell(c, 0, 0, 2.7, 2.6, FUR, SH)
    ell(c, 0.6, 0.4, 1.3, 1.2, '#fbeedb', '#c89a6a')
    c.restore()
    for (const x of [-4, -2.4, 1.8, 3.4]) line(c, [x, -3.6, x, -0.7], 1.5, x === -2.4 || x === 3.4 ? '#fbeedb' : SH)
    ell(c, -0.6, -5.4, 5.1, 3.2, FUR, SH)
    dab(c, 0.6, -3.8, 3, 1.3, '#fbeedb')
    const hy = p.sway * 0.3 - p.tw2 * 0.5
    poly(c, [1.4, -7.4, 6, -6.6, 5, -4.4, 3.4, -2.8, 1.6, -4.8], '#2e58b0', '#16306a')
    dab(c, 3.4, -5, 0.6, 0.6, '#fffaf0')
    dab(c, 2.4, -6.2, 0.45, 0.45, '#fffaf0')
    for (const x of [2.2, 5.2]) poly(c, [x - 1, -11.6 + hy, x + 0.2, -14.2 + hy + p.tw * 0.4, x + 1.4, -11.6 + hy], FUR, SH)
    ell(c, 4, -9.8 + hy, 3.4, 3, FUR, SH)
    ell(c, 5.6, -8.9 + hy, 2.1, 1.7, '#fff4e4', '#d0a884')
    dab(c, 7.4, -9.3 + hy, 0.55, 0.45, '#20161a')
    dab(c, 3.4, -11.4 + hy, 0.5, 0.35, '#fff4e4')
    softEye(c, 4, -10.2 + hy, 0.7, p.happy)
    if (p.happy) ell(c, 6.4, -7.4 + hy + Math.abs(Math.sin(p.t * 12)) * 0.4, 0.75, 1, '#f07a8a', '#c8506a')
    blush(c, 3.2, -8.8 + hy)
  },
  // Donkey (Naples): small grey-brown lane donkey, cream muzzle and eye rings, long ears that flick apart, a woven basket of lemons on its back
  donkey: (c, p) => {
    const FUR = '#9a8a84'
    const SH = '#5c4c54'
    const CR = '#f2e6d4'
    line(c, [-5.6, -7.6, -7.4 - p.wag * 0.5, -5, -7.2 - p.wag * 0.9, -3.2], 0.8, SH)
    dab(c, -7.2 - p.wag * 0.9, -2.7, 0.7, 1.1, '#3e3038')
    for (const x of [-4, -2.2, 1.8, 3.4]) {
      line(c, [x, -4.4, x, -0.9], 1.4, x === -2.2 || x === 3.4 ? FUR : SH)
      dab(c, x + 0.15, -0.6, 0.95, 0.6, '#3a2e36')
    }
    ell(c, -0.6, -6.4, 5.2, 3.1, FUR, SH)
    dab(c, -0.4, -4.4, 3.4, 1, CR)
    // blanket and basket
    poly(c, [-3.6, -9.2, 1.4, -9.2, 1.8, -5.4, -3.8, -5.4], '#2f78b8', '#1a3a6a')
    line(c, [-3.7, -6.2, 1.7, -6.2], 0.6, '#f6d24a', false)
    for (const [x, y] of [[-2.8, -11.2], [-1, -11.8], [0.8, -11.2]] as const) ell(c, x, y, 1.15, 1, '#f8d83c', '#b88a1c')
    dab(c, -1.2, -12.9, 0.9, 0.45, '#5a9a4a')
    poly(c, [-4, -11, 1.8, -11, 1.2, -8, -3.4, -8], '#c89450', '#7c4e2a')
    line(c, [-3.7, -9.6, 1.5, -9.6], 0.35, '#7c4e2a', false)
    const hy = p.sway * 0.4 + p.tw2 * 0.4
    ell(c, 3.8, -9, 2.2, 3.4, FUR, SH, 0.55)
    line(c, [1.8, -10.8, 3.4, -13.2 + hy], 1.3, '#4a3a42')
    for (const [s, k] of [[-1, p.tw], [1, p.tw2]] as const) {
      c.save()
      c.translate(4.6 + s * 0.9, -13.4 + hy)
      c.rotate(s * 0.26 - k * 0.5 * s)
      ell(c, 0, -2.4, 1, 2.8, FUR, SH)
      dab(c, 0.1, -2.2, 0.45, 1.8, '#e8a898')
      c.restore()
    }
    ell(c, 5.8, -11.6 + hy, 2.9, 2.6, FUR, SH, 0.2)
    ell(c, 7.7, -10.2 + hy, 2.1, 1.7, CR, '#b8a08e', 0.2)
    dab(c, 8.8, -10.7 + hy, 0.4, 0.35, '#5a4048')
    line(c, [7.2, -9.4 + hy, 8.2, -9 + hy, 9, -9.4 + hy], 0.35, '#7a5a5c', false)
    dab(c, 5.9, -12.2 + hy, 1.2, 1.15, CR)
    softEye(c, 6, -12.2 + hy, 0.75, p.happy)
    blush(c, 5.4, -10.4 + hy)
  },
  // Fallow deer (Phoenix Park): spotted chestnut buck with a white rump and broad flat antlers; lifts one hoof, flicks an ear
  fallowDeer: (c, p) => {
    const FUR = '#c4804a'
    const SH = '#7a4428'
    const CR = '#fbeedb'
    for (const [x, f] of [[-4.2, 0], [-2.6, 1], [1.8, 0], [3.4, 1]] as const) {
      const lift = x === 3.4 ? Math.max(0, p.tw2) * 1.2 : 0
      line(c, [x, -5, x + lift * 0.6, -3 - lift * 0.3, x, -0.9 - lift], 1.15, f ? FUR : SH)
      dab(c, x + 0.2, -0.6 - lift, 0.8, 0.5, '#33242a')
    }
    ell(c, -5.4, -7.4, 1.7, 2.1, CR, '#b89a80')
    line(c, [-6.2, -8.4, -7.2 - p.wag * 0.3, -6.4], 1, '#4a3034')
    ell(c, -1, -7.4, 5.2, 3, FUR, SH)
    dab(c, -0.6, -5.2, 3.6, 0.9, CR)
    for (const [x, y] of [[-4, -8.8], [-2.4, -9.2], [-0.6, -9.1], [-3.2, -7.6], [-1.4, -7.8], [0.6, -7.8], [-2.2, -6.4], [1.6, -9]] as const) dab(c, x, y, 0.42, 0.36, '#fff6e4')
    const hy = p.sway * 0.4 + p.tw2 * 0.3
    const palm = (dx: number, col: string) => {
      line(c, [4.8 + dx, -14.6 + hy, 3.4 + dx, -16.8 + hy], 0.95, col)
      line(c, [4.6 + dx, -15 + hy, 6.8 + dx, -16.6 + hy], 0.7, col)
      poly(c, [3.6 + dx, -16.2 + hy, 1.6 + dx, -18 + hy, 0.4 + dx, -20.6 + hy, 1.8 + dx, -20.2 + hy, 2.2 + dx, -21.6 + hy, 3.2 + dx, -20.6 + hy, 4.2 + dx, -21.8 + hy, 4.6 + dx, -19 + hy, 4.2 + dx, -16.8 + hy], col, '#6a4a34')
    }
    palm(2, '#b08a62')
    ell(c, 3.2, -10.4, 1.8, 3.6, FUR, SH, 0.42)
    dab(c, 3.9, -9, 0.9, 1.9, CR)
    poly(c, [4, -13.6 + hy, 1.4 - p.tw * 0.7, -14.4 + hy - p.tw * 0.5, 3, -12.2 + hy], FUR, SH)
    ell(c, 5.6, -13 + hy, 2.7, 2.2, FUR, SH, 0.25)
    ell(c, 7.6, -12.1 + hy, 1.6, 1.25, CR, '#b89a80', 0.2)
    dab(c, 8.7, -12.5 + hy, 0.5, 0.42, '#2a1a20')
    palm(0, '#dcb888')
    softEye(c, 5.6, -13.5 + hy, 0.72, p.happy)
    blush(c, 5.4, -11.9 + hy)
  },
  // Grey heron (Albufera): plump grey wader on tangerine legs, S neck, short blunt bill, black crest plumes that lift; stands on one leg when idle
  heron: (c, p) => {
    const GREY = '#9ab0c4'
    const SH = '#5c7088'
    const LEG = '#e89a3c'
    line(c, [-0.6, -6, -0.4, -3.2, -0.6, -0.5], 0.85, LEG)
    line(c, [-0.6, -0.5, 1.4, -0.4], 0.7, LEG, false)
    if (p.happy) {
      line(c, [1.4, -6, 1.8, -3.2, 1.6, -0.5], 0.85, LEG)
      line(c, [1.6, -0.5, 3.6, -0.4], 0.7, LEG, false)
    } else line(c, [1.4, -6, 3.4, -4.4, 1.6, -3.4], 0.85, LEG)
    poly(c, [-4.4, -9.8, -8.6, -6.6 + p.wag * 0.2, -4, -6.2], SH, '#3a4a60')
    ell(c, -0.8, -8.6, 4.7, 3.3, GREY, SH, -0.12)
    ell(c, -1.8, -8.2, 3.4, 2, '#7c92aa', SH, 0.16 + p.wag * 0.04)
    line(c, [-4.6, -7.6, -1.6, -6.6, 1, -7.2], 0.5, '#3a4a60', false)
    const hy = p.sway * 0.4 + p.tw2 * 0.5
    // neck
    line(c, [2.4, -9.6, 4.6, -11.4, 3.2, -13.8 + hy * 0.5, 4, -16 + hy], 2.9, SH)
    line(c, [2.4, -9.6, 4.6, -11.4, 3.2, -13.8 + hy * 0.5, 4, -16 + hy], 2.2, '#f2f4f2', false)
    for (const [x, y] of [[4, -10.8], [3.9, -12.4]] as const) dab(c, x, y, 0.35, 0.6, '#5a6478')
    line(c, [2.6, -8.6, 3.6, -6.6], 0.7, '#f2f4f2', false)
    line(c, [2.6, -17.6 + hy, 0.2, -18.4 + hy - p.tw * 0.8, -1.6, -17.6 + hy - p.tw], 0.7, '#2c3448', false)
    ell(c, 4.4, -17 + hy, 2.7, 2.3, '#fbfcf8', '#a4b0bc')
    poly(c, [2, -18.2 + hy, 4.4, -19.5 + hy, 6.2, -18.3 + hy, 3.6, -18 + hy], '#2c3448')
    poly(c, [6.6, -17.9 + hy, 10, -16.4 + hy, 6.4, -15.7 + hy], '#f2a83c', '#a85a1c')
    line(c, [6.7, -16.6 + hy, 9.4, -16.4 + hy], 0.3, '#a85a1c', false)
    softEye(c, 5, -17.1 + hy, 0.72, p.happy)
    blush(c, 4.4, -15.7 + hy)
  },
  // Sloth (Gatún): shaggy grey-tan sloth hugging a mossy stump, cream mask with dark eye stripes, a flower behind the ear; waves very slowly
  sloth: (c, p) => {
    const FUR = '#b09a7c'
    const SH = '#6e5a4a'
    poly(c, [-3.4, 0, -2.6, -9.6, 2.4, -9.6, 3.6, 0], '#8a6244', '#4e3428')
    ell(c, -0.1, -9.6, 2.6, 0.9, '#d8b080', '#8a6244')
    for (const [x, y, r] of [[-2.8, -0.8, 1.6], [2.6, -0.6, 1.4], [-2, -4.8, 0.9]] as const) dab(c, x, y, r, r * 0.6, '#7cab4c')
    // legs wrap the stump
    line(c, [-3.4, -5.4, -4.4, -2.4, -0.4, -2.2], 2.4, SH)
    line(c, [3.6, -5.4, 4.6, -2.6, 0.8, -2.8], 2.4, FUR)
    ell(c, 0, -8, 4.6, 4.2, FUR, SH)
    dab(c, 0.6, -7, 2.8, 2.6, '#d0bc9c')
    for (const [x, y] of [[-4, -9], [-3.6, -6.6], [4, -6.8]] as const) line(c, [x, y, x - 0.6, y + 1.4], 0.6, SH, false)
    // near arm on the stump; far arm waves when happy
    if (p.happy) {
      const a = Math.sin(p.t * 3) * 0.35
      line(c, [-3.4, -10, -7, -12.6, -7.4 + a * 3, -16.2], 2.2, FUR)
      for (const k of [-0.7, 0, 0.7]) line(c, [-7.4 + a * 3 + k, -16.4, -7.6 + a * 3 + k * 1.6, -18], 0.5, '#fff4e0')
    } else line(c, [-3.4, -10, -5.6, -7, -1, -5.4], 2.2, SH)
    line(c, [3.6, -10, 6, -6.8, 1.6, -5], 2.3, FUR)
    for (const k of [0, 0.8, 1.6]) line(c, [1.6 - k * 0.2, -5.6 + k, 0.2 - k * 0.2, -5.2 + k], 0.5, '#fff4e0')
    const hy = p.sway * 0.4
    const hx = p.sway * 0.3
    ell(c, 1 + hx, -13.4 + hy, 3.9, 3.4, FUR, SH)
    ell(c, 1.7 + hx, -13 + hy, 3, 2.5, '#fbeed6', '#c8b090')
    line(c, [0.2 + hx, -13.4 + hy, -1.4 + hx, -12.2 + hy], 1.5, SH, false)
    line(c, [3.4 + hx, -13.4 + hy, 4.6 + hx, -12.2 + hy], 1.3, SH, false)
    softEye(c, 0.4 + hx, -13.4 + hy, 0.7, p.happy)
    softEye(c, 3.2 + hx, -13.4 + hy, 0.7, p.happy)
    dab(c, 1.9 + hx, -12.4 + hy, 0.75, 0.5, '#3a2a2c')
    line(c, [0.7 + hx, -11.7 + hy, 1.9 + hx, -11.2 + hy, 3.1 + hx, -11.7 + hy], 0.4, '#6a4038', false)
    for (let k = 0; k < 5; k++) dab(c, -1.8 + hx + Math.cos(k * 1.26) * 0.95, -15.8 + hy + Math.sin(k * 1.26) * 0.95, 0.7, 0.7, '#f0508a')
    dab(c, -1.8 + hx, -15.8 + hy, 0.55, 0.55, '#ffd84a')
  },
  // Yard dog (Tbilisi): the big shaggy cream street dog everyone feeds, tan saddle and mask, floppy ears, a yellow tag in one; sits and thumps its tail
  yardDog: (c, p) => {
    const FUR = '#f2e2c6'
    const SH = '#b4946e'
    const TAN = '#c88a50'
    // tail sweeps the ground
    line(c, [-5, -3, -8, -2.2 - Math.abs(p.wag) * 0.6, -10.2, -3.8 - p.wag * 1.4], 2.9, SH)
    line(c, [-5, -3, -8, -2.2 - Math.abs(p.wag) * 0.6, -10.2, -3.8 - p.wag * 1.4], 2.1, FUR, false)
    // sitting haunch, body, chest ruff
    ell(c, -3.2, -3.8, 4.2, 3.6, FUR, SH)
    ell(c, -0.6, -6.6, 4.8, 4.7, FUR, SH, -0.5)
    ell(c, -2.4, -8.2, 3.2, 2.2, TAN, '#8a5426', -0.6)
    ell(c, -2.4, -0.9, 2.6, 1, FUR, SH)
    for (const x of [2.2, 4]) {
      line(c, [x - 0.4, -5.4, x, -1], 1.8, x > 3 ? FUR : SH)
      ell(c, x + 0.5, -0.8, 1.3, 0.8, FUR, SH)
    }
    for (const [x, y] of [[1.6, -8], [3, -7.2], [2.2, -5.8], [3.8, -5.6]] as const) line(c, [x - 0.8, y, x, y + 1.3, x + 0.8, y], 0.7, SH, false)
    const hy = p.sway * 0.35 - p.tw2 * 0.4
    // far ear, head, near ear with the tag
    ell(c, 6.2, -12.8 + hy, 1.3, 2.2, TAN, '#8a5426', -0.4)
    ell(c, 3.6, -11.6 + hy, 3.9, 3.5, FUR, SH)
    ell(c, 2.6, -12.8 + hy, 2.4, 2, TAN, '#8a5426')
    dab(c, 4, -14 + hy, 0.7, 1.5, FUR)
    ell(c, 6, -10.4 + hy, 2.3, 1.8, '#fffaf0', SH)
    dab(c, 7.7, -11.2 + hy, 0.85, 0.65, '#2a1c22')
    line(c, [5.2, -9.7 + hy, 6.4, -9.2 + hy, 7.6, -9.8 + hy], 0.4, '#5a3a34', false)
    if (p.happy) ell(c, 6.5, -8.3 + hy + Math.abs(Math.sin(p.t * 11)) * 0.4, 0.85, 1.2, '#f07a8a', '#c8506a')
    softEye(c, 3.3, -11.9 + hy, 0.75, p.happy)
    softEye(c, 5.7, -12.2 + hy, 0.65, p.happy)
    c.save()
    c.translate(0.7, -13.6 + hy)
    c.rotate(0.3 + p.tw * 0.3)
    ell(c, -0.4, 1.8, 1.5, 2.8, TAN, '#8a5426')
    poly(c, [-1.2, 2.2, 0.4, 2.2, 0.4, 4, -1.2, 4], '#ffd22e', '#a87410')
    c.restore()
    blush(c, 3, -10 + hy)
  },
  // Pelican (Venice Beach): a round brown pelican standing on a mooring post, bill resting on its chest; the pouch fills when it is glad
  pelican: (c, p) => {
    const BR = '#a4826c'
    const SH = '#5c4440'
    poly(c, [-3, 0, -2.6, -4.4, 3, -4.4, 3.4, 0], '#94704e', '#4e3428')
    ell(c, 0.2, -4.4, 2.8, 0.9, '#d4b088', '#8a6244')
    for (const x of [-0.8, 1.6]) line(c, [x, -6.4, x + 0.2, -4.6, x + 1.4, -4.4], 0.9, '#e09040')
    poly(c, [-4.4, -8.4, -8, -6 + p.wag * 0.2, -3, -6.2], SH, '#33262c')
    ell(c, -0.4, -9.2, 4.9, 3.9, BR, SH, -0.14)
    ell(c, -1.8, -8.8, 3.6, 2.3, '#8a6a5a', SH, 0.14 + p.wag * 0.04)
    for (const x of [-3.6, -2, -0.4]) line(c, [x, -7.8, x - 1, -6.9], 0.5, SH, false)
    const hy = p.sway * 0.4
    line(c, [2.4, -10.6, 4, -13, 1.6, -15, 2.4, -17 + hy], 2.9, SH)
    line(c, [2.4, -10.6, 4, -13, 1.6, -15, 2.4, -17 + hy], 2.1, '#fbf2e0', false)
    ell(c, 3, -17.6 + hy, 2.7, 2.3, '#fff6e0', '#b89a80')
    dab(c, 2, -19.2 + hy, 1.6, 0.7, '#f4c860')
    const k = p.happy ? 1.7 + Math.sin(p.t * 9) * 0.3 : 0
    shape(
      c,
      () => {
        c.moveTo(4.8, -17 + hy)
        c.quadraticCurveTo(8, -13 + hy + k * 1.2, 10.4, -12 + hy)
        c.quadraticCurveTo(7 - k * 0.4, -10.4 + hy + k, 4.4, -15.4 + hy)
      },
      '#f0905c',
      '#a04c34',
    )
    poly(c, [4.4, -18.4 + hy, 6.6, -17.4 + hy, 11.4, -11.6 + hy, 10, -11.8 + hy, 4.8, -16.4 + hy], '#f8c870', '#a0702c')
    softEye(c, 3.5, -17.9 + hy, 0.75, p.happy)
    blush(c, 2.6, -16.5 + hy)
  },
  // Snowy owl (Montreal): a white bundle with a few dusky bars, golden eyes, feathered feet on a snow-capped post; turns its head and puffs up
  snowyOwl: (c, p) => {
    const W = '#fdfbf8'
    const SH = '#a8b0c8'
    poly(c, [-3.4, 0, -3, -4, 3, -4, 3.4, 0], '#8a6a54', '#4a342e')
    ell(c, 0, -4.2, 3.7, 1.2, '#ffffff', '#b8c8dc')
    const f = p.happy ? 0.5 + Math.abs(Math.sin(p.t * 8)) * 0.4 : 0
    ell(c, 0, -9, 4.6 + f, 5 + f * 0.4, W, SH)
    for (const [x, y] of [[-2, -7], [0.4, -6.4], [2.6, -7.2], [-0.8, -8.6], [1.8, -9]] as const) line(c, [x - 0.7, y, x, y + 0.4, x + 0.7, y], 0.55, '#7c8098', false)
    for (const s of [-1, 1]) {
      ell(c, s * (4.2 + f), -8.8, 1.6, 3.9, W, SH, s * (0.12 + f * 0.5))
      for (const y of [-7.4, -8.8, -10.2]) dab(c, s * (4.5 + f), y, 0.6, 0.3, '#8a8ea4')
      for (const d of [-0.7, 0.3]) dab(c, s * 1.6 + d, -4.3, 0.6, 0.5, '#3c3848')
    }
    const hx = p.sway * 0.7 + 0.5
    ell(c, hx * 0.6, -14, 4, 3.4, W, SH)
    dab(c, hx * 0.6 - 0.8, -16.4, 1.6, 0.5, '#d4d8e4')
    for (const s of [-1, 1]) {
      const x = hx + s * 1.7
      dab(c, x, -14, 1.55, 1.6, '#e4e8f0')
      if (!p.happy) dab(c, x, -14, 1.2, 1.2, '#ffc42e')
      softEye(c, x, -14, 0.75, p.happy)
    }
    poly(c, [hx - 0.6, -13.4, hx + 0.6, -13.4, hx, -12], '#3c3848')
    blush(c, hx - 2.8, -12.4)
  },
  // Panda cub (Chongqing): sits against its own round belly, chewing a bamboo stalk; the free paw waves
  panda: (c, p) => {
    const W = '#fdf9f0'
    const WS = '#b4a8a8'
    const B = '#3c3644'
    const BS = '#1c1826'
    ell(c, -3.6, -1.6, 2.5, 1.8, B, BS, 0.2)
    ell(c, 0, -5.4, 5.2, 5, W, WS)
    shape(
      c,
      () => {
        c.moveTo(-5.2, -6.4)
        c.quadraticCurveTo(-4.6, -10.4, 0, -10.4)
        c.quadraticCurveTo(4.8, -10.4, 5.2, -6.4)
        c.quadraticCurveTo(0, -8.4, -5.2, -6.4)
      },
      B,
      BS,
    )
    ell(c, 4, -1.6, 2.7, 1.9, B, BS, -0.2)
    dab(c, 5.2, -1.6, 1, 1, '#f0b0a8')
    const hy = p.sway * 0.35
    if (p.happy) line(c, [-4.4, -8.4, -7.4, -11, -7.6 + Math.sin(p.t * 8) * 1.2, -13.6], 2.3, B)
    else line(c, [-4.2, -8.4, -5.8, -5.8, -2.4, -4.6], 2.3, B)
    for (const s of [-1, 1]) ell(c, 0.6 + s * 3.5, -16.4 + hy - (s > 0 ? p.tw * 0.4 : 0), 1.6, 1.5, B, BS)
    ell(c, 0.6, -13 + hy, 4.7, 4, W, WS)
    dab(c, -1.4, -13.2 + hy, 1.4, 1.7, B, 0.4)
    dab(c, 3, -13.2 + hy, 1.4, 1.7, B, -0.4)
    if (!p.happy) for (const x of [-1.2, 2.9]) dab(c, x, -13.3 + hy, 0.95, 0.95, '#fdf9f0')
    if (p.happy) for (const x of [-1.2, 2.9]) line(c, [x - 0.8, -13 + hy, x, -13.8 + hy, x + 0.8, -13 + hy], 0.5, '#fdf9f0', false)
    else for (const x of [-1.2, 2.9]) softEye(c, x + 0.1, -13.3 + hy, 0.68, false)
    dab(c, 0.9, -11.8 + hy, 0.8, 0.55, '#2a1c24')
    line(c, [0, -10.9 + hy, 0.9, -10.5 + hy, 1.8, -10.9 + hy], 0.4, '#5a3a40', false)
    line(c, [1.8, -10.6 + hy * 0.6, 7.6, -7.4], 1.3, '#8cc050')
    for (const [x, y, a] of [[6.6, -8.4, -0.9], [7.6, -7.4, 0.2]] as const) ell(c, x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 1.8, 0.6, '#6aa83e', '#2e5a24', a)
    line(c, [4.4, -8, 6.4, -6.2, 4.6, -8.6], 2.2, B)
    blush(c, -2.6, -11 + hy)
  },
  // Rooster (Yogyakarta): the kampung cock: copper and flame body, green-black arc of a tail, red comb; crows with its chest out when petted
  rooster: (c, p) => {
    const G = '#2a7468'
    const FL = '#e8782c'
    for (const [k, col] of [[0, '#1e4a58'], [1, G], [2, '#1e4a58'], [3, '#3a9878']] as const) {
      const w = p.wag * 0.3
      line(c, [-3.4, -7.6, -6 - k * 0.7, -12.4 - k * 0.9 + w, -8.6 - k * 0.3, -12.2 + k * 1.5 + w, -9.4 + k * 0.4, -8.6 + k * 1.1 + w], 1.7, col)
    }
    for (const x of [-0.6, 1.8]) {
      line(c, [x, -4, x + 0.2, -0.6], 0.9, '#f0b03c')
      line(c, [x - 0.9, -0.4, x + 1.8, -0.4], 0.75, '#f0b03c', false)
    }
    ell(c, 0, -6.6, 4.6, 3.5, '#b8442a', '#5a1a1c', -0.2)
    ell(c, -1.2, -6.4, 3.2, 2, G, '#123c40', 0.2 + p.wag * 0.05)
    line(c, [-3.4, -5.4, -0.8, -4.9, 1.4, -5.8], 0.6, '#ffd070', false)
    const up = p.happy ? 1.4 : p.sway * 0.3
    shape(
      c,
      () => {
        c.moveTo(0.4, -8.8)
        c.quadraticCurveTo(1.4, -12.6 - up, 3.2, -14.4 - up)
        c.lineTo(6.2, -13 - up)
        c.quadraticCurveTo(6.4, -9.4, 4.6, -5.8)
        c.quadraticCurveTo(2.4, -5.4, 0.4, -8.8)
      },
      FL,
      '#a03c1c',
    )
    for (const [x, y] of [[2, -9.4], [3.8, -8], [3.4, -11]] as const) line(c, [x, y, x - 0.5, y + 1.8], 0.7, '#ffcf5a', false)
    ell(c, 4.6, -14.6 - up, 2.3, 2.1, FL, '#a03c1c')
    shape(
      c,
      () => {
        c.moveTo(2.6, -15.8 - up)
        c.quadraticCurveTo(2.4, -18.4 - up, 3.6, -17.4 - up)
        c.quadraticCurveTo(4.4, -19.4 - up, 5, -17.6 - up)
        c.quadraticCurveTo(6.4, -18.6 - up, 6.2, -16 - up)
      },
      '#e8302e',
      '#8a1020',
    )
    const o = p.happy ? 0.9 : 0
    poly(c, [6.5, -15 - up - o * 0.4, 8.8, -14.2 - up - o * 0.6, 6.5, -13.8 - up], '#ffcf4a', '#a86a14')
    if (o) poly(c, [6.4, -13.8 - up, 8.4, -13 - up + o * 0.4, 6.2, -13.2 - up], '#e8a030', '#a86a14')
    ell(c, 6, -12.3 - up, 0.8, 1.2, '#e8302e', '#8a1020')
    softEye(c, 5, -15 - up, 0.72, p.happy)
    blush(c, 4.2, -13.6 - up)
  },
  // Tapir calf (Kuala Lumpur): Malayan tapir, black at both ends with a white saddle, short bendy snout, white-edged ears; still a few baby stripes
  tapir: (c, p) => {
    const B = '#423c4c'
    const SH = '#1e1a28'
    const W = '#f8f2e8'
    for (const [x, col] of [[-3.6, SH], [2.8, SH]] as const) line(c, [x, -4.4, x + 0.2, -0.9], 2, col)
    ell(c, -0.6, -7, 6, 4.1, B, SH)
    shape(
      c,
      () => {
        c.moveTo(-3.6, -10.6)
        c.quadraticCurveTo(-0.6, -11.6, 1.6, -10.6)
        c.quadraticCurveTo(2.6, -7, 1.4, -3.4)
        c.quadraticCurveTo(-1.6, -2.6, -4.4, -3.6)
        c.quadraticCurveTo(-5, -7, -3.6, -10.6)
      },
      W,
      '#b0a4ac',
    )
    for (const [x, y] of [[-3, -8.4], [-1, -9], [0.4, -6.6], [-2.2, -5.8]] as const) line(c, [x, y, x + 1.4, y - 0.1], 0.5, '#d0c0b4', false)
    ell(c, -6.6, -7.6 + p.wag * 0.4, 0.8, 0.8, B)
    for (const x of [-4.8, 4]) line(c, [x, -4.4, x + 0.1, -0.9], 2.1, B)
    for (const x of [-4.7, 4.1]) dab(c, x + 0.5, -0.5, 1.1, 0.5, '#c8b4a8')
    const hy = p.sway * 0.4 - (p.happy ? 0.6 : 0)
    ell(c, 3.6, -14.2 + hy, 1.2, 1.6, B, SH, -0.3 - p.tw * 0.2)
    dab(c, 3.4, -15.3 + hy, 0.8, 0.4, W)
    ell(c, 5.4, -11 + hy, 3.7, 3.4, B, SH)
    ell(c, 6.8, -14 + hy, 1.1, 1.5, B, SH, 0.3)
    dab(c, 7, -15.1 + hy, 0.7, 0.4, W)
    const cu = p.happy ? -1.6 + Math.sin(p.t * 8) * 0.4 : p.tw2 * -0.6
    line(c, [7.6, -10 + hy, 9.8, -9 + hy, 11, -7.6 + hy + cu], 2.7, B)
    dab(c, 11.2, -7 + hy + cu, 1.1, 0.8, '#e0a09c')
    line(c, [7.4, -8.2 + hy, 8.6, -7.6 + hy], 0.4, '#c8b4b0', false)
    dab(c, 6.2, -11.8 + hy, 1.2, 1.2, '#6a6074')
    softEye(c, 6.2, -11.8 + hy, 0.75, p.happy)
    blush(c, 5.2, -9.6 + hy)
  },
  // Moose (Oslo): russet, all legs, two small shovel antlers, a hump of shaggy shoulder, a long soft drooping nose, big swivelling ears; red knitted scarf, snow on its back
  moose: (c, p) => {
    const FUR = '#a8623c'
    const SH = '#5c3028'
    const LEG = '#d8b698'
    for (const [x, f] of [[-4.4, 0], [2.4, 0], [-2.8, 1], [4, 1]] as const) {
      const lift = x === 4 ? Math.max(0, p.tw2) * 1.4 : 0
      line(c, [x, -7.4, x + 0.2 + lift * 0.5, -4.2 - lift * 0.4, x, -1 - lift], 1.5, f ? LEG : '#a88470')
      dab(c, x + 0.2, -0.7 - lift, 1, 0.6, '#33242a')
    }
    ell(c, -5.8, -10 + p.wag * 0.3, 0.9, 1.3, FUR, SH, 0.4)
    ell(c, -0.8, -9.8, 5.6, 3.7, FUR, SH)
    ell(c, 2, -11.4, 3.2, 3.2, FUR, SH)
    for (const x of [-3, -1, 1]) line(c, [x - 0.8, -7.6, x, -6.7, x + 0.8, -7.6], 0.6, SH, false)
    dab(c, -2.4, -13, 2.8, 0.75, '#ffffff')
    dab(c, 0.6, -13.9, 1.5, 0.6, '#ffffff')
    const hy = p.sway * 0.4 + p.tw2 * 0.3 - (p.happy ? 0.5 : 0)
    // first antlers: small open mittens on short stalks, one behind the head, one before it
    const paddle = (x: number, s: number, col: string) => {
      line(c, [x, -16.6 + hy, x + s * 1.8, -18.4 + hy], 1, col)
      shape(
        c,
        () => {
          c.moveTo(x + s * 1, -17.8 + hy)
          c.quadraticCurveTo(x + s * 4.4, -17.2 + hy, x + s * 6, -19.6 + hy)
          c.lineTo(x + s * 5, -19.8 + hy)
          c.lineTo(x + s * 5.4, -21.6 + hy)
          c.lineTo(x + s * 3.8, -20.6 + hy)
          c.lineTo(x + s * 3.6, -22.4 + hy)
          c.lineTo(x + s * 2.2, -20.8 + hy)
          c.quadraticCurveTo(x + s * 0.6, -20 + hy, x + s * 1, -17.8 + hy)
        },
        col,
        '#8a6a50',
      )
    }
    paddle(6, 1, '#c8a888')
    ell(c, 2.2 - p.tw * 0.3, -16 + hy, 2, 0.95, FUR, SH, 0.24 + p.tw * 0.2)
    ell(c, 4.6, -15 + hy, 2.9, 2.7, FUR, SH)
    // the bell under the chin, then the nose: long, soft, swollen at the end, hanging over the lip
    ell(c, 6.4, -10.2 + hy, 0.7, 1.5, SH)
    shape(
      c,
      () => {
        c.moveTo(4.2, -17 + hy)
        c.quadraticCurveTo(8.2, -17.8 + hy, 11, -15.4 + hy)
        c.quadraticCurveTo(14, -12.6 + hy, 12.4, -9.8 + hy)
        c.quadraticCurveTo(10.4, -8.4 + hy, 9, -10.6 + hy)
        c.quadraticCurveTo(6.4, -10.8 + hy, 4, -12.6 + hy)
      },
      FUR,
      SH,
    )
    dab(c, 11.3, -11.6 + hy, 1.8, 2, '#d49a78')
    dab(c, 12, -12.6 + hy, 0.5, 0.7, '#4a2624')
    line(c, [8.4, -11 + hy, 9.8, -10.2 + hy], 0.45, SH, false)
    paddle(4.4, -1, '#ecd4b0')
    // scarf
    line(c, [1.4, -13.2, 3.4, -11.8, 5.4, -12.2 + hy * 0.4], 2.3, '#e4443a')
    for (const [x, y] of [[2.2, -12.7], [3.6, -11.9], [4.9, -12.1]] as const) dab(c, x, y, 0.45, 0.45, '#fff6ea')
    line(c, [2.4, -12, 1.6 + p.wag * 0.4, -8.4], 1.9, '#e4443a')
    dab(c, 1.7 + p.wag * 0.4, -8.6, 0.9, 0.4, '#fff6ea')
    softEye(c, 6.2, -15 + hy, 0.8, p.happy)
    blush(c, 5.2, -13 + hy)
  },
  // Kelb tal-Fenek (Valletta): the sleek red-gold island hound sitting like a statue, enormous upright ears, white chest and tail tip; when glad its ears and nose flush pink
  pharaohHound: (c, p) => {
    const FUR = '#d88844'
    const SH = '#8a4824'
    const CR = '#fdf2dc'
    const glow = p.happy ? '#f8908c' : '#f2b890'
    line(c, [-4.4, -1.6, -7.4, -1.4, -9.2, -3.6 - p.wag * 0.8, -8.4, -6.6 - p.wag * 1.2], 1.1, FUR)
    dab(c, -8.3, -6.8 - p.wag * 1.2, 0.7, 0.9, CR)
    ell(c, -2.6, -3.4, 3.5, 3.3, FUR, SH)
    ell(c, 0, -7.2, 3.1, 5.2, FUR, SH, -0.36)
    ell(c, -1.8, -0.8, 2.6, 0.8, FUR, SH)
    for (const [x, col] of [[1.4, SH], [2.8, FUR]] as const) {
      line(c, [x - 0.5, -7, x, -1], 1.35, col)
      ell(c, x + 0.6, -0.7, 1.15, 0.65, CR, '#c0a088')
    }
    poly(c, [1, -10, 3.2, -9.4, 2.6, -5.6, 1.6, -5.8], CR)
    const hy = p.sway * 0.35 - p.tw2 * 0.3
    line(c, [1.2, -9.8, 2.6, -13 + hy], 2.6, FUR)
    line(c, [0.7, -10.6, 2.6, -9.8, 3.7, -10.6], 0.9, '#3c78b4')
    dab(c, 2.8, -9.4, 0.6, 0.6, '#ffd45a')
    // far ear, wedge head, near ear
    poly(c, [3.6, -15 + hy, 4.4 + p.tw * 0.4, -21.6 + hy, 6.4, -15.6 + hy], SH)
    shape(
      c,
      () => {
        c.moveTo(0.8, -14.8 + hy)
        c.quadraticCurveTo(2, -17.6 + hy, 5, -16.8 + hy)
        c.quadraticCurveTo(8, -15.4 + hy, 11, -14 + hy)
        c.quadraticCurveTo(11.6, -12.6 + hy, 9.6, -12.4 + hy)
        c.quadraticCurveTo(5, -11.4 + hy, 2.4, -12.2 + hy)
        c.quadraticCurveTo(0.8, -13 + hy, 0.8, -14.8 + hy)
      },
      FUR,
      SH,
    )
    line(c, [6, -16 + hy, 9, -14.6 + hy], 0.9, CR, false)
    dab(c, 10.8, -13.7 + hy, 0.9, 0.7, p.happy ? '#f07e84' : '#c87058')
    line(c, [7.4, -12.6 + hy, 9.4, -12.6 + hy], 0.4, SH, false)
    poly(c, [0.8, -14.4 + hy, 0 - p.tw * 0.9, -22.4 + hy, 2, -21 + hy, 4.2, -15.8 + hy], FUR, SH)
    poly(c, [1.6, -15.4 + hy, 0.7 - p.tw * 0.8, -20.8 + hy, 2, -19.4 + hy, 3.2, -16 + hy], glow)
    softEye(c, 5.4, -14.6 + hy, 0.75, p.happy)
    blush(c, 4.8, -13 + hy)
  },
  // Bernese mountain dog pup (Bern): glossy black coat, white blaze and bib, rust brows and cheeks, a red collar with a cowbell; sits and thumps its tail
  bernese: (c, p) => {
    const BK = '#3a3444'
    const SH = '#18141e'
    const W = '#fdf8f0'
    const RU = '#d07434'
    line(c, [-5, -2.8, -8, -1.8 - Math.abs(p.wag) * 0.6, -10, -3.6 - p.wag * 1.3], 2.8, BK)
    dab(c, -10.2, -3.8 - p.wag * 1.3, 1, 0.9, W)
    ell(c, -3, -3.8, 4.2, 3.6, BK, SH)
    ell(c, -0.4, -6.8, 4.6, 4.6, BK, SH, -0.5)
    ell(c, -2.2, -0.9, 2.6, 1, RU, '#8a4420')
    poly(c, [0.8, -9.8, 4.6, -8.8, 4.2, -4.6, 2.6, -3.6, 1.2, -5.8], W, '#c0b4c4')
    for (const x of [2, 4]) {
      line(c, [x - 0.4, -5.2, x, -1.6], 1.8, x > 3 ? RU : '#a85a2a')
      ell(c, x + 0.5, -0.9, 1.35, 0.85, W, '#c0b4c4')
    }
    const hy = p.sway * 0.35 - p.tw2 * 0.4
    line(c, [0.4, -9.2, 2.8, -8, 5.2, -8.6], 1.1, '#e4443a')
    ell(c, 3.2, -6.9 + Math.abs(p.wag) * 0.2, 1.15, 1.15, '#f8cc4c', '#a87418')
    ell(c, 6.8, -13 + hy, 1.2, 2.1, BK, SH, -0.3)
    ell(c, 3.8, -12 + hy, 4, 3.6, BK, SH)
    poly(c, [4.6, -15.6 + hy, 5.8, -15.2 + hy, 6.4, -12.4 + hy, 4.6, -12 + hy], W)
    dab(c, 3.6, -10 + hy, 1.8, 1.2, RU)
    ell(c, 6.2, -10.6 + hy, 2.3, 1.9, W, '#c0b4c4')
    dab(c, 7.8, -11.6 + hy, 0.95, 0.7, '#1c141c')
    line(c, [5.2, -9.9 + hy, 6.4, -9.4 + hy, 7.6, -10 + hy], 0.4, '#5a3a40', false)
    if (p.happy) ell(c, 6.5, -8.5 + hy + Math.abs(Math.sin(p.t * 11)) * 0.4, 0.85, 1.2, '#f07a8a', '#c8506a')
    dab(c, 3.4, -14 + hy, 0.75, 0.5, RU)
    dab(c, 6.6, -14 + hy, 0.6, 0.45, RU)
    dab(c, 3.4, -12.4 + hy, 1.15, 1.15, '#8a7c90')
    softEye(c, 3.4, -12.4 + hy, 0.8, p.happy)
    softEye(c, 6.2, -12.7 + hy, 0.65, p.happy)
    c.save()
    c.translate(0.8, -14 + hy)
    c.rotate(0.24 + p.tw * 0.3)
    ell(c, -0.4, 2, 1.6, 3, BK, SH)
    c.restore()
    blush(c, 4.2, -9.6 + hy)
  },
  // Chamois (Karlovy Vary, the Deer Leap statue): honey coat, cream face with dark cheek bars, two little hooked horns; all four hooves together on one rock
  chamois: (c, p) => {
    const FUR = '#d09a5c'
    const SH = '#7c4c30'
    const CR = '#fdf0da'
    const DK = '#54343a'
    poly(c, [-5, 0, -4, -3.4, -1.6, -4.6, 2.4, -4.4, 4.4, -2.6, 5.2, 0], '#a89a9c', '#5c4c58')
    poly(c, [-3.4, -3.2, -1.4, -4.4, 1.6, -4.2, 0.4, -3], '#d4c8c4')
    dab(c, 3.4, -1.4, 1.4, 0.8, '#84a85c')
    const hop = p.happy ? Math.abs(Math.sin(p.t * 7)) * 1.6 : 0
    for (const [x, tx, f] of [[-3.4, -1.8, 0], [2, 1, 0], [-2.2, -0.8, 1], [3, 1.8, 1]] as const) {
      line(c, [x, -8.6 - hop, (x + tx) / 2 - 0.2, -6.6 - hop * 0.6, tx, -5 - hop], 1.1, f ? FUR : DK)
      dab(c, tx + 0.2, -4.7 - hop, 0.75, 0.5, '#2c1e26')
    }
    const y = -hop
    poly(c, [-5.2, -11 + y, -6.8, -12.4 + y - p.wag * 0.4, -5, -12.2 + y], DK)
    ell(c, -0.8, -10.2 + y, 4.7, 2.8, FUR, SH)
    line(c, [-4.6, -12 + y, -1, -12.8 + y, 2.4, -12.4 + y], 0.7, DK, false)
    dab(c, -0.6, -8.4 + y, 3, 0.8, CR)
    const hy = y + p.sway * 0.4 + p.tw2 * 0.3
    ell(c, 3.2, -12.8 + y, 1.9, 3.2, FUR, SH, 0.4)
    poly(c, [3.4, -16.4 + hy, 0.6 - p.tw * 0.7, -17.4 + hy, 2.4, -15 + hy], FUR, SH)
    for (const dx of [1.5, 0]) line(c, [4.4 + dx, -17.6 + hy, 4.9 + dx, -20.4 + hy, 4.2 + dx, -21.4 + hy, 3 + dx, -20.8 + hy], 0.85, dx ? '#6a4c54' : DK)
    ell(c, 5.2, -15.8 + hy, 2.8, 2.4, CR, '#c0a088', 0.2)
    ell(c, 7.4, -14.6 + hy, 1.6, 1.3, CR, '#c0a088', 0.24)
    line(c, [3.6, -17 + hy, 5.4, -15.8 + hy, 7.4, -14.8 + hy], 1.05, DK, false)
    dab(c, 8.6, -15 + hy, 0.55, 0.45, '#2a1a20')
    dab(c, 5.4, -16.2 + hy, 1.05, 1.05, CR)
    softEye(c, 5.4, -16.2 + hy, 0.75, p.happy)
    blush(c, 4.8, -14.2 + hy)
  },
  // Xoloitzcuintli (Guanajuato): smooth slate-grey hairless dog sitting tall, a little rust tuft between big upright ears, a collar of marigolds;
  // when glad the thin tail whips and one paw comes up
  xolo: (c, p) => {
    const FUR = '#74708c'
    const SH = '#38344c'
    const LT = '#9c98b0'
    const PK = '#dc98a0'
    const paw = p.happy ? 2.4 + Math.sin(p.t * 9) * 0.8 : 0
    line(c, [-4.6, -1.8, -7.6, -2.2, -9, -4.6 - p.wag * 0.8, -7.8, -7.4 - p.wag * 1.3], 1.15, FUR)
    ell(c, -2.6, -3.6, 3.7, 3.4, FUR, SH)
    ell(c, 0, -7.2, 3.4, 5.1, FUR, SH, -0.3)
    dab(c, -2.8, -5.4, 1.8, 0.9, LT, -0.5)
    ell(c, -1.8, -0.9, 2.7, 0.9, FUR, SH)
    for (const [x, col, up] of [[1.3, SH, 0], [3, FUR, paw]] as const) {
      line(c, up ? [x - 0.5, -7, x + 2.2, -5.4, x + 3, -4.4 - up] : [x - 0.5, -7, x, -1], 1.45, col)
      ell(c, up ? x + 3.2 : x + 0.6, up ? -5 - up : -0.8, 1.2, 0.8, LT, SH)
    }
    const hy = p.sway * 0.35 - p.tw2 * 0.3
    line(c, [1.2, -9.8, 2.6, -12.8 + hy], 3, FUR)
    // marigold collar
    for (let k = 0; k < 5; k++) {
      const x = -0.2 + k * 1.15
      const y = -10.4 + Math.sin(k * 0.8) * 1.1
      ell(c, x, y, 1.05, 1, k % 2 ? '#ffb82c' : '#f8842c', '#a84c1c')
      dab(c, x, y, 0.4, 0.4, '#ffe48c')
    }
    // far ear, wrinkled brow, long muzzle, near ear
    poly(c, [4, -15.4 + hy, 5.4 + p.tw * 0.4, -20.8 + hy, 7, -15.4 + hy], SH)
    shape(
      c,
      () => {
        c.moveTo(0.4, -14.4 + hy)
        c.quadraticCurveTo(1.4, -17.8 + hy, 5, -17.2 + hy)
        c.quadraticCurveTo(7.6, -16.4 + hy, 8.4, -14.8 + hy)
        c.lineTo(10.8, -14 + hy)
        c.quadraticCurveTo(11.8, -12 + hy, 9.6, -11.6 + hy)
        c.quadraticCurveTo(5, -10.8 + hy, 2, -11.6 + hy)
        c.quadraticCurveTo(0.2, -12.6 + hy, 0.4, -14.4 + hy)
      },
      FUR,
      SH,
    )
    dab(c, 8.6, -12.6 + hy, 1.9, 0.8, LT, 0.1)
    dab(c, 10.7, -13.5 + hy, 0.9, 0.75, '#2c2838')
    line(c, [7, -11.9 + hy, 9.4, -11.9 + hy], 0.4, SH, false)
    if (p.happy) ell(c, 8.4, -10.8 + hy, 0.8, 1.2, '#f0808c')
    poly(c, [0.4, -14.4 + hy, -1.6 - p.tw * 0.9, -21 + hy, 1.4, -20.6 + hy, 4, -16.4 + hy], FUR, SH)
    poly(c, [1.2, -15.4 + hy, -0.6 - p.tw * 0.8, -19.6 + hy, 1.4, -19 + hy, 3, -16.4 + hy], PK)
    for (const [dx, h] of [[2.8, 2], [3.7, 2.8], [4.6, 2.2]] as const) line(c, [dx, -16.8 + hy, dx + 0.5 + p.sway * 0.2, -16.8 - h + hy], 0.9, '#d0783c', false)
    softEye(c, 5.6, -14.5 + hy, 0.85, p.happy)
    blush(c, 4.6, -12.8 + hy)
  },
  // Magellanic penguin (Ushuaia): two black bands over a white bib, pink over the eye, little pink feet; rocks from foot to foot, flippers out when glad
  penguin: (c, p) => {
    const BK = '#3a4054'
    const SH = '#161a2c'
    const WH = '#fff8ee'
    const w = Math.sin(p.t * 2.6) * 0.05 + (p.happy ? Math.sin(p.t * 10) * 0.12 : 0)
    for (const x of [-2, 2.2]) ell(c, x + 0.6, -0.7, 2.1, 0.9, '#f0a8a4', '#9c5460')
    c.save()
    c.rotate(w)
    poly(c, [-4.4, -4.4, -7, -1 + p.wag * 0.3, -3.4, -2], BK, SH)
    const flap = p.happy ? 0.9 + Math.sin(p.t * 12) * 0.4 : 0.16 + p.sway * 0.05
    c.save()
    c.translate(3.4, -10)
    c.rotate(-flap)
    ell(c, 0.9, 3, 1.3, 3.8, BK, SH)
    c.restore()
    ell(c, 0, -6.4, 4.7, 5.9, BK, SH)
    ell(c, 1, -5.7, 3.6, 4.9, WH, '#a8b0c8')
    // the inverted horseshoe
    line(c, [-1.8, -4, -1.5, -7.6, 1.2, -9, 3.6, -7.8, 4, -4.4], 0.95, BK, false)
    for (const [x, y] of [[0.6, -4.4], [2, -3.2], [1.6, -6]] as const) dab(c, x, y, 0.24, 0.24, BK)
    const hy = p.sway * 0.3 - p.tw2 * 0.4
    ell(c, 0.6, -13.6 + hy, 3.8, 3.6, BK, SH)
    lit(c, -0.6, -15.4 + hy, 1.6, 0.8)
    shape(
      c,
      () => {
        c.moveTo(3.2, -16 + hy)
        c.quadraticCurveTo(-1.4, -17 + hy, -1, -12.8 + hy)
        c.quadraticCurveTo(-0.4, -10 + hy, 3, -10.2 + hy)
        c.quadraticCurveTo(0.8, -11.4 + hy, 0.8, -13.2 + hy)
        c.quadraticCurveTo(1, -15 + hy, 3.2, -16 + hy)
      },
      WH,
    )
    const gap = p.happy ? 0.7 : Math.max(0, p.tw) * 0.4
    poly(c, [3.8, -13 + hy, 7.6, -12.2 + hy + gap, 3.8, -11.6 + hy + gap * 0.6], '#54586c', SH)
    poly(c, [3.6, -14.2 + hy, 7.8, -12.8 + hy, 3.8, -12.6 + hy], '#70788c', SH)
    dab(c, 3.4, -13.2 + hy, 0.8, 0.5, '#f4a0a8')
    softEye(c, 2.4, -14 + hy, 0.9, p.happy)
    blush(c, 2.4, -11.7 + hy)
    c.save()
    c.translate(-3, -10)
    c.rotate(flap)
    ell(c, -0.9, 3.2, 1.5, 4.1, BK, SH)
    dab(c, -1.2, 2.2, 0.5, 2.4, 'rgba(160,184,220,0.6)')
    c.restore()
    c.restore()
  },
  // Siberian tiger cub (Harbin): thick winter coat, cream ruff, black bars, enormous paws; sits, ringed tail curled round, bats at a snowflake when glad
  tigerCub: (c, p) => {
    const FUR = '#f4a04c'
    const SH = '#a4542c'
    const CR = '#fff4e0'
    const BK = '#40303c'
    const T = [-3.6, -1.4, -8, -1.4, -8.8, -5 - p.wag, -6.8, -8.4 - p.wag * 1.2]
    line(c, T, 2, FUR)
    for (const [x, y] of [[-6.6, -1.6], [-8.5, -3.6 - p.wag * 0.6], [-8, -6.6 - p.wag]] as const) dab(c, x, y, 0.6, 1, BK, 0.5)
    dab(c, -6.8, -8.4 - p.wag * 1.2, 1.1, 1.1, BK)
    ell(c, -1.2, -4.2, 4.7, 4.3, FUR, SH)
    for (const [x, y] of [[-4.6, -5.4], [-3, -7.2], [-3.4, -3.6]] as const) line(c, [x, y - 0.8, x + 1.4, y + 0.6], 0.8, BK, false)
    ell(c, 1.6, -4.6, 2.6, 3.6, CR)
    ell(c, -2.6, -1, 2.4, 1.1, CR, SH)
    const paw = p.happy ? 3 + Math.sin(p.t * 9) * 1.4 : 0
    line(c, [2, -4.4, 1.8, -1.2], 2.1, FUR)
    ell(c, 2.4, -0.9, 1.8, 1, CR, SH)
    const hy = p.sway * 0.35 - p.tw2 * 0.3
    for (const s of [-1, 1]) {
      ell(c, 1.6 + s * 3.9, -14.4 + hy - (s < 0 ? p.tw * 0.5 : 0), 1.7, 1.7, FUR, SH)
      dab(c, 1.6 + s * 3.8, -14.2 + hy, 0.9, 0.9, '#5c3c44')
    }
    // ruff, face
    ell(c, 1.6, -10.2 + hy, 5.6, 4.7, CR, '#c09c8c')
    ell(c, 1.6, -11 + hy, 4.7, 4, FUR, SH)
    for (const x of [-0.2, 3.4]) ell(c, x + 0.4, -11.4 + hy, 1.5, 1.6, CR)
    ell(c, 2.2, -9 + hy, 2.5, 1.7, CR)
    for (const [x, y, x2, y2] of [[1.8, -15, 1.9, -13.4], [0.2, -14.6, 0.6, -13.4], [3.4, -14.6, 3.1, -13.4], [-3, -11.6, -1.7, -11.2], [-2.8, -9.8, -1.6, -9.8], [6.2, -11.6, 5, -11.2], [6, -9.8, 4.9, -9.8]] as const) line(c, [x, y + hy, x2, y2 + hy], 0.75, BK, false)
    softEye(c, 0.3, -11.2 + hy, 0.95, p.happy)
    softEye(c, 3.8, -11.2 + hy, 0.95, p.happy)
    poly(c, [1.4, -9.8 + hy, 3, -9.8 + hy, 2.2, -8.8 + hy], '#e8707c', '#8c3c4c')
    line(c, [0.8, -8.5 + hy, 1.6, -8 + hy, 2.2, -8.5 + hy, 2.8, -8 + hy, 3.6, -8.5 + hy], 0.5, SH, false)
    if (p.happy) ell(c, 2.2, -7.8 + hy, 0.7, 0.8, '#f0808c')
    blush(c, -0.8, -9.2 + hy)
    blush(c, 5, -9.2 + hy)
    line(c, [4, -5, 5.2 + paw * 0.5, -2.2 - paw * 1.2], 2.1, FUR)
    ell(c, 5.7 + paw * 0.5, -1.2 - paw * 1.4, 1.8, 1.4, CR, SH)
    if (p.happy) for (let k = 0; k < 3; k++) line(c, [9 + Math.cos(k * 1.047) * 1.3, -7 + Math.sin(k * 1.047) * 1.3, 9 - Math.cos(k * 1.047) * 1.3, -7 - Math.sin(k * 1.047) * 1.3], 0.4, '#e8f8ff', false)
  },
  // Elephant calf (Chiang Mai): soft grey, freckled pink ears, a tuft of red hair, a jasmine garland; no saddle, no chain. Squirts water when glad
  elephantCalf: (c, p) => {
    const G = '#a49cac'
    const SH = '#5c546c'
    const LT = '#ccc4cc'
    const PK = '#f0b4ac'
    line(c, [-6.4, -9.4, -8.6 - p.wag * 0.6, -7, -8.4 - p.wag, -4], 0.9, G)
    dab(c, -8.4 - p.wag, -3.6, 0.6, 1, '#5c3c3c')
    const step = p.happy ? Math.abs(Math.sin(p.t * 8)) * 0.9 : 0
    for (const x of [-2.2, 4]) line(c, [x, -6, x, -1.4], 2.9, '#847c94')
    ell(c, -0.6, -8, 6.3, 5, G, SH)
    lit(c, -2.4, -10.8, 2.8, 1.2)
    for (const [x, d] of [[-4.4, 0], [2, step]] as const) {
      line(c, [x, -6, x, -1.5 - d], 3.2, G)
      for (const q of [-0.8, 0.2, 1.2]) dab(c, x + q, -0.7 - d, 0.5, 0.4, '#fff0e4')
    }
    // garland
    for (let k = 0; k < 6; k++) ell(c, 2 + k * 0.9 - (k > 3 ? (k - 3) * 0.3 : 0), -11.6 + k * 1.35, 0.95, 0.95, k % 3 === 1 ? '#f89c3c' : '#fffaf0', k % 3 === 1 ? '#a8542c' : '#a89c94')
    const hy = p.sway * 0.4 - p.tw2 * 0.4
    // trunk: hangs in a small curl, thrown up when glad
    const tr = p.happy
      ? [9.6, -12, 13, -12, 14, -16, 12.6 + Math.sin(p.t * 9) * 0.5, -18.4]
      : [9.6, -11.6, 11.4, -8, 11, -4.6, 13.4 + p.sway * 0.7, -3.8]
    line(c, tr.map((v, i) => (i % 2 ? v + hy * 0.5 : v)), 2.3, G)
    for (const u of [2, 4]) dab(c, (tr[u] + tr[u - 2]) / 2 - 0.3, (tr[u + 1] + tr[u - 1]) / 2, 0.7, 0.4, LT)
    ell(c, 6.4, -13 + hy, 4.5, 4.2, G, SH)
    lit(c, 5.4, -15.4 + hy, 2, 0.9)
    for (const [dx, h] of [[4.8, 2], [6, 2.7], [7.2, 2.1]] as const) line(c, [dx, -16.8 + hy, dx + 0.4 + p.sway * 0.2, -16.8 - h + hy], 0.7, '#a8643c', false)
    line(c, [8, -9.8 + hy, 9.6, -9.8 + hy], 0.5, SH, false)
    softEye(c, 8, -13.2 + hy, 0.95, p.happy)
    blush(c, 7.4, -11.2 + hy)
    c.save()
    c.translate(3.6, -14.6 + hy)
    c.rotate(0.14 + p.tw * 0.18 + Math.sin(p.t * 1.8) * 0.06 + (p.happy ? Math.sin(p.t * 10) * 0.16 : 0))
    shape(
      c,
      () => {
        c.moveTo(1, -1)
        c.bezierCurveTo(-2.6, -3.4, -5.4, -1, -4.8, 2.4)
        c.bezierCurveTo(-4.4, 5.6, -2, 7.4, -0.8, 6.2)
        c.bezierCurveTo(0.8, 4.6, 1.4, 2, 1, -1)
      },
      G,
      SH,
    )
    ell(c, -1.9, 2, 2.1, 3.1, PK)
    for (const [x, y] of [[-2.8, 1], [-1.6, 3.4], [-2.6, 3.2], [-1.2, 1.4]] as const) dab(c, x, y, 0.3, 0.3, '#b47c80')
    c.restore()
    if (p.happy) for (let k = 0; k < 4; k++) {
      const u = (p.t * 1.7 + k / 4) % 1
      dab(c, 12.6 - u * 6 + k * 1.2, -19 - Math.sin(u * 3.1) * 3 + u * 2, 0.55, 0.8, `rgba(150,214,240,${(0.9 * (1 - u)).toFixed(2)})`)
    }
  },
  // Keel-billed toucan (San José): black coat, lemon bib, a boat of a bill in green, orange and red; on a mossy branch stub, tosses its head and flips up its tail
  toucan: (c, p) => {
    const BK = '#3c3648'
    const SH = '#17131f'
    const YE = '#fce04c'
    line(c, [-7, -2.4, 0, -2, 7.4, -2.8], 3, '#9c6c4c')
    line(c, [5.4, -3, 8, -5.4], 1.5, '#9c6c4c')
    for (const [x, y] of [[-5.4, -3.6], [-3.4, -3.8], [4.6, -3.8]] as const) dab(c, x, y, 1.5, 0.7, '#84b45c')
    ell(c, 9, -6.2, 2, 0.95, '#6cac58', '#2c5c3c', -0.6)
    const tail = p.wag * 0.5 - (p.happy ? 1.4 : 0)
    poly(c, [-3.4, -6.6, -8.6, -1.6 + tail, -6.6, 0.4 + tail, -1.6, -4.6], BK, SH)
    poly(c, [-3.6, -4.4, -5.6, -2.6 + tail * 0.5, -3.2, -3], '#e8404a')
    for (const x of [-0.6, 1.6]) line(c, [x, -4.6, x + 0.5, -3.4], 0.95, '#6c9cc8')
    ell(c, -0.6, -8.6, 4, 5, BK, SH, 0.28)
    const hy = p.sway * 0.4 - p.tw2 * 0.5 - (p.happy ? 0.7 : 0)
    ell(c, 2.2, -13.6 + hy, 3.7, 3.6, BK, SH)
    shape(
      c,
      () => {
        c.moveTo(1.2, -14.6 + hy)
        c.quadraticCurveTo(4.6, -15.4 + hy, 5.6, -12.6 + hy)
        c.quadraticCurveTo(5.6, -7.6 + hy * 0.4, 2, -7 + hy * 0.4)
        c.quadraticCurveTo(-0.2, -9.6 + hy, 1.2, -14.6 + hy)
      },
      YE,
      '#c8942c',
    )
    line(c, [1.6, -7.2 + hy * 0.4, 3.6, -7.8 + hy * 0.4], 0.8, '#e8404a', false)
    // folded wing over the flank
    c.save()
    c.translate(-1.8, -10.6)
    c.rotate(0.16 - (p.happy ? Math.abs(Math.sin(p.t * 9)) * 0.7 : p.tw * 0.16))
    ell(c, -0.4, 3, 2.5, 4.4, '#4c4660', SH, 0.12)
    c.restore()
    // the bill: lime body, orange flank, red tip; opens a little when glad
    const gap = p.happy ? 0.8 + Math.sin(p.t * 8) * 0.5 : Math.max(0, p.tw) * 0.5
    shape(
      c,
      () => {
        c.moveTo(5, -12.6 + hy)
        c.quadraticCurveTo(10, -11 + hy + gap, 13.4, -9.6 + hy + gap)
        c.quadraticCurveTo(9, -9.4 + hy + gap, 5, -11 + hy)
      },
      '#8cc04c',
      '#3c6c34',
    )
    shape(
      c,
      () => {
        c.moveTo(4.8, -15.4 + hy)
        c.bezierCurveTo(9, -17.6 + hy, 14, -16.2 + hy, 14.8, -10.2 + hy)
        c.quadraticCurveTo(10.4, -12.4 + hy, 5, -12.4 + hy)
      },
      '#a8d44c',
      '#4c7c34',
    )
    dab(c, 9.4, -13.7 + hy, 3, 0.95, '#ff9430', 0.16)
    poly(c, [13, -14.4 + hy, 14.8, -10.2 + hy, 12.4, -11.5 + hy], '#e03c44')
    dab(c, 8.4, -15.7 + hy, 2, 0.45, '#f0fcb8', 0.1)
    line(c, [4.9, -15.2 + hy, 5.1, -11.4 + hy], 0.7, '#28202c', false)
    dab(c, 2.8, -14.4 + hy, 1.6, 1.5, '#8cd4a8')
    softEye(c, 2.8, -14.4 + hy, 0.8, p.happy)
    blush(c, 2.4, -12 + hy)
  },
  // Pygmy cormorant (Thessaloniki): chestnut head, bronze-green coat, on a mooring post; holds its wings out to dry, flaps them when glad
  cormorant: (c, p) => {
    const G = '#3c5c5c'
    const SH = '#14242c'
    const BR = '#a8643c'
    line(c, [0, -5, 0, -0.6], 5.4, '#a48474')
    line(c, [-2.4, -2.6, 2.4, -2.6], 0.9, '#f0dcb0', false)
    line(c, [-2.4, -3.8, 2.4, -3.8], 0.9, '#f0dcb0', false)
    const f = p.happy ? Math.sin(p.t * 10) * 2.4 : p.sway * 0.7
    const wing = (s: number, col: string) => {
      poly(c, [s * 1.4, -13.4, s * 6, -16.4 - f * 0.5, s * 9.6, -14.6 - f, s * 9.8, -10 - f, s * 8, -11 - f * 0.8, s * 7.4, -7.6 - f * 0.6, s * 5.6, -9 - f * 0.4, s * 4.4, -6.2 - f * 0.2, s * 1.4, -8], col, SH)
      line(c, [s * 2.4, -12.6, s * 6, -14.8 - f * 0.5, s * 8.8, -13.6 - f], 0.8, '#7ca49c', false)
      for (const u of [4.4, 6.4, 8.2]) line(c, [s * u, -13.4 - f * u * 0.08, s * (u + 0.3), -9.8 - f * u * 0.09], 0.45, SH, false)
    }
    wing(-1, '#34504f')
    poly(c, [-1.6, -6.4, -3.4, -1.4 + p.wag * 0.3, 0.4, -1.8 + p.wag * 0.3, 1.2, -6], '#2c4448', SH)
    ell(c, 0, -9.6, 3.2, 4.8, G, SH, 0.12)
    wing(1, G)
    lit(c, -1, -11.6, 1.2, 1.8)
    for (const x of [-1, 1]) line(c, [x, -5.4, x + 0.7, -4.6], 0.9, '#2c2c34')
    const hy = p.sway * 0.4 - p.tw2 * 0.5 - (p.happy ? 0.8 : 0)
    line(c, [0.6, -13, 2.2, -15.8, 0.8, -18.4 + hy], 2.5, '#7c5444')
    ell(c, 1.6, -19.6 + hy, 2.9, 2.6, BR, '#4c2428')
    lit(c, 0.8, -20.8 + hy, 1.2, 0.6)
    poly(c, [-0.8, -20.8 + hy, -3.4, -20.6 + hy - p.tw * 0.8, -1, -18.8 + hy], BR, '#4c2428')
    line(c, [4, -19.4 + hy, 7.4, -18.9 + hy, 7.8, -18.1 + hy], 1, '#e8bc70')
    if (p.happy) line(c, [4, -18.6 + hy, 6.6, -17.6 + hy], 0.7, '#e8bc70')
    softEye(c, 2.6, -20 + hy, 0.95, p.happy)
    blush(c, 1.8, -18.4 + hy)
    if (p.happy) for (let k = 0; k < 4; k++) {
      const u = (p.t * 1.6 + k / 4) % 1
      dab(c, (k % 2 ? 1 : -1) * (8 + u * 4), -12 - Math.sin(u * 3.1) * 4 + u * 4, 0.5, 0.75, `rgba(210,236,250,${(0.9 * (1 - u)).toFixed(2)})`)
    }
  },
  // Otter (Mostar): long brown body, cream bib, small round ears, tail thick at the root; stands up and juggles a river pebble when glad
  otter: (c, p) => {
    const G = '#a0704c'
    const SH = '#4c2c30'
    const CR = '#fce4c0'
    const up = p.happy ? 1 : 0
    line(c, [-4, -2.6, -8.4, -1.6, -12, -1.8 - p.wag * 1.2], 2.2, G)
    line(c, [-3, -3, -7, -2], 3.4, G)
    ell(c, -3.4, -1.1, 2.4, 1.2, '#845a40', SH)
    ell(c, 2.8, -1.1, 2.4, 1.2, G, SH)
    shape(
      c,
      () => {
        c.moveTo(-5.6, -1)
        c.bezierCurveTo(-6.4, -6, -3.8, -9.6, -1.2, -13)
        c.lineTo(4.4, -12.8)
        c.bezierCurveTo(5.4, -8, 5.2, -3.6, 3.8, -1)
      },
      G,
      SH,
    )
    shape(
      c,
      () => {
        c.moveTo(0.8, -12.6)
        c.bezierCurveTo(-1.2, -8, -1.4, -4, -0.2, -1.6)
        c.lineTo(3.4, -1.6)
        c.bezierCurveTo(4.6, -5, 4.8, -9, 4.2, -12.4)
      },
      CR,
    )
    lit(c, -3, -8.6, 1, 2)
    const hy = p.sway * 0.4 - p.tw2 * 0.4 - up * 0.6
    // paws round the pebble
    const u = (p.t * 1.5) % 1
    const py = up ? -9.4 - Math.sin(u * Math.PI) * 5 : -7
    if (up) line(c, [-0.2, -9.6, 3, -8, 5, -9], 1.7, '#845a40')
    ell(c, 5.6, py, 1.7, 1.4, '#8cb4b0', '#3c5c64')
    dab(c, 5.1, py - 0.5, 0.6, 0.3, '#e4f4ec')
    line(c, [-1.4, -10, 1.8, -6.8, 5, -6 + (up ? -1.6 : 0)], 1.9, G)
    for (const s of [-3, 3.4]) ell(c, 1.9 + s, -17.4 + hy - p.tw * (s > 0 ? 0.5 : 0), 1.3, 1.2, G, SH)
    ell(c, 2.2, -15 + hy, 4.4, 3.5, G, SH)
    lit(c, 0.8, -17 + hy, 1.9, 0.8)
    ell(c, 4.4, -13.6 + hy, 2.7, 1.9, CR)
    ell(c, 5.8, -14.7 + hy, 1.1, 0.8, '#3c2830')
    dab(c, 5.5, -15 + hy, 0.4, 0.2, '#e8d4cc')
    line(c, [5.6, -13.8 + hy, 5, -12.9 + hy, 4, -13 + hy], 0.5, SH, false)
    for (const d of [-0.6, 0.3, 1.2]) line(c, [4, -13.4 + hy + d * 0.4, 0.8, -13.4 + hy + d + p.tw * 0.3], 0.3, 'rgba(255,248,232,0.85)', false)
    softEye(c, 3, -16 + hy, 0.95, p.happy)
    blush(c, 1.4, -13.8 + hy)
  },
  // Flemish Giant rabbit (Bruges): a slow, dog-sized steel-grey rabbit with tall ears and a dewlap; one ear folds, glad it thumps and hops
  flemishGiant: (c, p) => {
    const G = '#a49cac'
    const SH = '#4c4460'
    const LT = '#e8e0e4'
    const hop = p.happy ? Math.abs(Math.sin(p.t * 7)) * 2 : 0
    c.save()
    c.translate(0, -hop)
    ell(c, -8.8, -4.4 - p.wag * 0.3, 2.2, 2, '#fffaf4', '#9c90a8')
    ell(c, 5, -1.1, 2.6, 1.1, '#8c8498', SH)
    shape(
      c,
      () => {
        c.moveTo(-8.4, -1)
        c.bezierCurveTo(-10.4, -8, -5.4, -11.6, -0.4, -10.8)
        c.bezierCurveTo(3.4, -11.4, 7, -9, 6.6, -4.4)
        c.quadraticCurveTo(6.2, -1.4, 4.4, -1)
      },
      G,
      SH,
    )
    lit(c, -3.6, -9.4, 2.8, 0.9)
    ell(c, -4.2, -4.2, 4, 3.4, '#aca4b4', SH, -0.2)
    ell(c, -2.8, -0.9 + hop * 0.3, 3.8, 1.2, LT, SH)
    line(c, [4.6, -5, 5.2, -1.2], 2.3, G)
    ell(c, 5.8, -7, 3, 2.3, LT, '#8c8498')
    const hy = p.sway * 0.35 - p.tw2 * 0.4
    const ear = (x: number, a: number, fold: boolean, col: string) => {
      c.save()
      c.translate(x, -14.4 + hy)
      c.rotate(a)
      shape(
        c,
        () => {
          c.moveTo(-1.2, 0.6)
          c.bezierCurveTo(-2.9, -4, -2.3, -8.6, fold ? -0.4 : 0, -9.4)
          c.bezierCurveTo(2.4, -8.4, 2.6, -4, 1.3, 0.6)
        },
        col,
        SH,
      )
      ell(c, 0.1, -4.6, 0.95, 3.4, '#f0b8b8')
      c.restore()
    }
    ear(7.4, 0.26 + p.sway * 0.05 + p.tw * 0.5, true, '#948c9c')
    ear(4.6, -0.24 - p.tw2 * 0.25 - (p.happy ? Math.sin(p.t * 14) * 0.08 : 0), false, G)
    ell(c, 6.6, -12 + hy, 4.3, 3.7, G, SH)
    lit(c, 5.4, -14 + hy, 1.8, 0.8)
    ell(c, 9, -10.8 + hy, 2.2, 1.8, LT)
    ell(c, 10.7, -11.7 + hy - p.tw2 * 0.3, 0.8, 0.6, '#d87c8c')
    line(c, [10.4, -11 + hy, 9.9, -10.2 + hy, 9, -10.2 + hy], 0.45, SH, false)
    for (const d of [-0.5, 0.5]) line(c, [9.2, -10.7 + hy, 6.6, -10.5 + hy + d * 1.4], 0.3, 'rgba(255,255,255,0.85)', false)
    softEye(c, 7.8, -12.9 + hy, 1.05, p.happy)
    blush(c, 6.8, -10.6 + hy)
    c.restore()
  },
  // Turquoise-browed motmot (Mérida): green and rust coat, a bright brow over a black mask, two bare quills ending in blue rackets that tick like a pendulum
  motmot: (c, p) => {
    const G = '#5cb88c'
    const SH = '#1c4c4c'
    c.save()
    c.translate(0, -3.2)
    line(c, [2, -4, 2.4, 2.4], 2.6, '#8c6044')
    line(c, [-7.4, -4.6, 0, -4, 7.4, -5], 2.6, '#a87850')
    line(c, [5, -5, 7.4, -8], 1.3, '#a87850')
    ell(c, 8.2, -8.8, 1.9, 0.9, '#7cc06c', '#2c6440', -0.6)
    // tail rackets swing below the branch
    const a = (p.happy ? Math.sin(p.t * 9) * 0.5 : Math.sin(p.t * 2.6) * 0.26) - 0.12
    c.save()
    c.translate(-2.2, -7)
    c.scale(0.86, 0.86)
    c.rotate(a + 0.5)
    poly(c, [-1.5, 0, 1.5, 0, 0.9, 4.6, -0.9, 4.6], '#2c94bc', '#14405c')
    for (const s of [-1, 1]) {
      line(c, [s * 0.5, 4, s * 1.3, 8.4], 0.6, '#2c5c74')
      ell(c, s * 1.7, 10, 1.4, 2, '#38b4e0', '#14405c', -s * 0.2)
      dab(c, s * 1.9, 11, 0.8, 0.7, '#1c2c48')
    }
    c.restore()
    for (const x of [-0.4, 1.8]) line(c, [x, -6.4, x + 0.4, -5.4], 0.9, '#6c5c5c')
    ell(c, 0, -10.4, 3.9, 4.7, G, SH, 0.26)
    dab(c, 1.4, -8.8, 2.3, 3, '#dc8c58', 0.26)
    c.save()
    c.translate(-1.4, -12)
    c.rotate(0.24 - (p.happy ? Math.abs(Math.sin(p.t * 9)) * 0.7 : p.tw * 0.16))
    ell(c, -0.4, 3, 2.1, 4, '#38a4b0', SH, 0.1)
    dab(c, -0.9, 1.8, 0.8, 1.9, '#84e0d4', 0.1)
    c.restore()
    const hy = p.sway * 0.4 - p.tw2 * 0.4 - (p.happy ? 0.7 : 0)
    ell(c, 2.2, -15.4 + hy, 3.5, 3.3, '#74c088', SH)
    // black mask, turquoise brow, throat bib
    poly(c, [0.6, -15 + hy, 5.4, -16 + hy, 5.4, -14.6 + hy, 1.4, -13.9 + hy], '#242030')
    line(c, [-0.8, -16.6 + hy, 2.4, -17.8 + hy, 5, -16.7 + hy], 1.5, '#4ce4ec', false)
    dab(c, 3, -12.2 + hy, 1, 1.5, '#242030')
    line(c, [2, -12.4 + hy, 2.2, -11 + hy], 0.6, '#4ce4ec', false)
    shape(
      c,
      () => {
        c.moveTo(5, -16.4 + hy)
        c.quadraticCurveTo(8.6, -16.4 + hy, 10.4, -13.2 + hy)
        c.quadraticCurveTo(7.4, -14 + hy, 5, -14 + hy)
      },
      '#4c4658',
      '#1c1828',
    )
    dab(c, 2.9, -15.5 + hy, 1.15, 1.1, '#fff4dc')
    softEye(c, 3, -15.5 + hy, 0.8, p.happy)
    c.restore()
  },
  // Spectacled bear cub (Bogotá): black round body on its haunches, cream rings round the eyes, a leaf of frailejón in its paws
  andeanBear: (c, p) => {
    const BK = '#4c4250'
    const SH = '#1c1624'
    const CR = '#fcdca4'
    ell(c, -6, -2.6 - p.wag * 0.4, 1.5, 1.3, BK, SH)
    ell(c, -0.8, -5.4, 5.6, 5.5, BK, SH)
    dab(c, -2.8, -8, 2.2, 1.4, '#6c6072', -0.4)
    for (const x of [-3.4, 3]) {
      ell(c, x, -1.4, 2.8, 1.6, BK, SH)
      dab(c, x + 1.3, -1.3, 0.8, 0.8, '#b08c84')
    }
    const lift = p.happy ? 3 + Math.sin(p.t * 9) * 0.8 : p.sway * 0.4
    // leaf held in front
    line(c, [3.6, -6 - lift * 0.6, 7.4, -9.4 - lift, 8.4, -12.6 - lift], 1.9, '#a4cca0')
    line(c, [4, -6.4 - lift * 0.6, 7.4, -9.6 - lift, 8.3, -12.2 - lift], 0.6, '#e4f4d0', false)
    line(c, [-3.8, -7.4, -4.4, -4.6, -1.4, -4], 2.5, BK)
    line(c, [2.4, -7.4, 5.6, -6 - lift * 0.4], 2.5, BK)
    const hy = -13 + p.sway * 0.3 - (p.happy ? 0.6 : 0)
    for (const s of [-1, 1]) {
      ell(c, 0.6 + s * 4, hy - 3.8 - (s > 0 ? p.tw : p.tw2) * 0.5, 1.8, 1.7, BK, SH)
      dab(c, 0.6 + s * 4, hy - 3.6, 0.9, 0.8, '#947480')
    }
    ell(c, 0.6, hy, 5.3, 4.6, BK, SH)
    for (const s of [-1, 1]) {
      if (halo) break
      c.beginPath()
      c.ellipse(1 + s * 2.2, hy - 0.5, 1.9, 1.8, 0, 0, TAU)
      c.strokeStyle = CR
      c.lineWidth = 1
      c.stroke()
      softEye(c, 1 + s * 2.2, hy - 0.4, 0.85, p.happy)
    }
    ell(c, 1.2, hy + 2.3, 2.5, 1.8, CR, '#a87c58')
    dab(c, 1.3, hy + 1.4, 1, 0.7, '#28202c')
    line(c, [0.4, hy + 2.9, 1.3, hy + 3.3, 2.2, hy + 2.9], 0.5, '#5c3c3c', false)
    dab(c, 0.8, hy + 5, 2.4, 0.9, CR)
    blush(c, -2.6, hy + 1.6)
  },
  // Sandhill crane (Albuquerque): long grey neck, red cap, a bustle of loose feathers; bows, and leaps with open wings when glad
  sandhillCrane: (c, p) => {
    const G = '#b8b8c4'
    const SH = '#545468'
    const hop = p.happy ? Math.abs(Math.sin(p.t * 7)) * 1.6 : 0
    for (const [x, k] of [[-1, 0], [1.4, 1]] as const) {
      const up = k && !p.happy ? Math.max(0, p.sway) * 0.8 : 0
      line(c, [x, -9 - hop, x + 0.5 + up, -4.8 - hop - up, x, -0.8 - hop - up], 0.95, '#4c4654')
      line(c, [x - 0.8, -0.5 - hop - up, x + 1.9, -0.4 - hop - up], 0.85, '#4c4654')
    }
    c.save()
    c.translate(0, -hop)
    for (const [x, y, a] of [[-6.4, -8, 0.5], [-5.6, -9.6, 0.2], [-6, -6.8, 0.8]] as const) ell(c, x, y + p.wag * 0.4, 2.6, 1.2, '#9494a8', SH, -a)
    ell(c, -0.8, -10.8, 5.2, 3.6, G, SH, -0.14)
    const f = p.happy ? Math.sin(p.t * 10) : 0
    if (p.happy) poly(c, [1, -12.6, -1.4, -18.6 - f * 2, -5.4, -20.4 - f * 2.4, -7.6, -17 - f * 1.6, -6.6, -13.4 - f, -3.4, -10.4], '#ccccd8', SH)
    else {
      ell(c, -1.8, -10.9 - p.tw * 0.3, 3.9, 2.4, '#ccccd8', SH, -0.2)
      line(c, [-4.6, -9.8, -0.8, -9.6], 0.6, '#9090a4', false)
      dab(c, -2.6, -11.6, 1.7, 0.7, '#ecdcd0', -0.2)
    }
    const dip = p.happy ? -0.6 : p.sway * 0.6 + p.tw2 * 0.6
    line(c, [3, -11.8, 4.7, -14.8 + dip * 0.4, 3.7, -18.4 + dip], 2, G)
    line(c, [3.4, -12.6, 4.4, -15, 3.4, -18 + dip], 0.6, '#e4e4ec', false)
    poly(c, [5.6, -20.6 + dip, 11.4, -19 + dip, 5.6, -18.9 + dip], '#5c5464', '#2c2434')
    ell(c, 4.1, -19.8 + dip, 2.4, 2, '#ccccd4', SH)
    shape(
      c,
      () => {
        c.moveTo(2.6, -21 + dip)
        c.quadraticCurveTo(4.2, -23 + dip, 6.4, -20.4 + dip)
        c.quadraticCurveTo(4.6, -20.7 + dip, 2.6, -21 + dip)
      },
      '#e8403c',
      '#7c1c2c',
    )
    dab(c, 3.8, -18.8 + dip, 1.2, 0.8, '#f8f4ec')
    softEye(c, 4.9, -19.9 + dip, 0.65, p.happy)
    c.restore()
  },
  // Red panda (Paro): rust coat, black stockings, a ringed tail thick as itself; rises on its hind legs when glad
  redPanda: (c, p) => {
    const R = '#cc6438'
    const SH = '#6c2830'
    const BK = '#483038'
    const CR = '#fff0d8'
    const up = p.happy ? 2.4 + Math.sin(p.t * 8) * 0.5 : 0
    // tail curls up behind, five pale rings
    const a = p.wag * 0.12 + (p.happy ? Math.sin(p.t * 8) * 0.12 : 0)
    const at = (u: number) => [-3.6 - Math.sin(u * 2.4 + 0.2) * 6.4 - a * u * 6, -2.4 - u * 12.6 + a * 2] as const
    const tail: number[] = []
    for (let k = 0; k <= 10; k++) tail.push(...at(k / 10))
    line(c, tail, 4.6, R)
    if (!halo) for (const u of [0.24, 0.44, 0.64, 0.84]) {
      const [x, y] = at(u)
      dab(c, x, y, 2.3, 0.8, '#f4b87c', -0.5 + u * 0.8)
    }
    dab(c, ...at(1), 2, 1.6, BK)
    ell(c, -0.6, -5.6 - up * 0.5, 4.7, 5.2 + up * 0.5, R, SH)
    dab(c, 1.4, -4.8 - up * 0.4, 2.4, 3.8, BK)
    for (const x of [-3, 2.8]) ell(c, x, -1.2, 2.6, 1.4, BK, '#241820')
    // forepaws
    if (p.happy) for (const s of [-1, 1]) line(c, [0.6 + s * 2.6, -9, 1 + s * 5.4, -12.4 - Math.sin(p.t * 8 + s) * 0.8], 2.3, BK)
    else for (const x of [0.2, 3.2]) line(c, [x, -7, x + 0.7, -2 - (x > 1 ? p.tw : 0) * 1.4], 2.2, BK)
    const hy = -12.6 - up + p.sway * 0.3
    for (const s of [-1, 1]) {
      poly(c, [1 + s * 1.8, hy - 3, 1 + s * 5.6, hy - 6.6 - (s > 0 ? p.tw : p.tw2) * 0.7, 1 + s * 5.4, hy - 1], CR, '#a87060')
      dab(c, 1 + s * 4.6, hy - 4, 0.9, 1.4, R, s * 0.5)
    }
    ell(c, 1, hy, 5.7, 4.5, R, SH)
    // pale cheeks, brows, muzzle; the rust tear line between
    for (const s of [-1, 1]) {
      dab(c, 1.2 + s * 4, hy + 1, 1.6, 2, CR, -s * 0.3)
      dab(c, 1.2 + s * 2.3, hy - 2.4, 1.2, 0.8, CR, s * 0.3)
      dab(c, 1.2 + s * 2.6, hy + 1.6, 0.6, 1.6, '#94402c', -s * 0.2)
      softEye(c, 1.2 + s * 2.3, hy - 0.2, 0.9, p.happy)
    }
    dab(c, 1.3, hy + 2, 2.3, 1.7, CR)
    dab(c, 1.4, hy + 0.9, 0.95, 0.65, '#30202c')
    line(c, [0.5, hy + 2.5, 1.4, hy + 2.9, 2.3, hy + 2.5], 0.5, '#6c3c3c', false)
  },
  // Caracal kitten (Shiraz): sandy coat, black ear tufts longer than its patience, white eye corners; pounces up when glad
  caracal: (c, p) => {
    const S = '#e4a064'
    const SH = '#8c4c40'
    const CR = '#fff0d8'
    const hop = p.happy ? Math.abs(Math.sin(p.t * 6)) * 2.2 : 0
    line(c, [-4.4, -2.4 - hop, -7.6, -1.6 - hop, -9 - p.wag * 0.5, -4.4 - hop - p.wag * 0.6], 1.8, S)
    dab(c, -9 - p.wag * 0.5, -4.6 - hop - p.wag * 0.6, 0.9, 0.9, '#48303c')
    c.save()
    c.translate(0, -hop)
    ell(c, -1.4, -5, 4.8, 5, S, SH)
    dab(c, -3.2, -7.2, 1.7, 1.3, '#fcc88c', -0.4)
    ell(c, -3, -1.6, 3.2, 1.7, S, SH)
    dab(c, 1.6, -5.6, 2, 3.4, CR)
    for (const x of [0.4, 3.3]) {
      const q = x > 1 && p.happy ? 3 : 0
      line(c, [x, -6.4, x + 0.6 + q * 0.6, -1.4 - q], 2.1, S)
      dab(c, x + 1.1 + q * 0.6, -1 - q, 1.4, 0.8, CR)
    }
    const hy = -12.6 + p.sway * 0.3
    for (const s of [-1, 1]) {
      const f = (s > 0 ? p.tw : p.tw2) * s * 1.1
      poly(c, [1 + s * 0.9, hy - 2.8, 1 + s * 4.4 + f, hy - 8, 1 + s * 5, hy - 0.8], '#54404c', '#281c28')
      dab(c, 1 + s * 3.4 + f * 0.3, hy - 4, 0.9, 1.7, '#ecb8a4', s * 0.3)
      for (const q of [0.2, 0.9]) line(c, [1 + s * 4.3 + f, hy - 7.4, 1 + s * (4.6 + q) + f * 1.3, hy - 9.4, 1 + s * (4.8 + q * 2) + f * 1.6, hy - 10.4 + q * 0.7], 0.5, '#342430')
    }
    ell(c, 1, hy, 5, 4.4, S, SH)
    dab(c, -0.6, hy - 2.2, 2, 1, '#fcc88c', -0.3)
    for (const s of [-1, 1]) {
      dab(c, 1.2 + s * 2, hy - 0.4, 1.7, 1.4, CR)
      line(c, [1.2 + s * 1.3, hy + 0.7, 1.2 + s * 1.7, hy - 0.4, 1.2 + s * 1.2, hy - 2.8], 0.5, '#5c343c', false)
      softEye(c, 1.2 + s * 2.1, hy - 0.4, 0.95, p.happy)
      for (const k of [0, 1]) line(c, [1.2 + s * 2.4, hy + 2 + k * 0.5, 1.2 + s * 5.8, hy + 1.6 + k * 1.2], 0.3, '#fff8e8', false)
    }
    dab(c, 1.3, hy + 2.1, 2, 1.4, CR)
    poly(c, [0.5, hy + 0.9, 2.1, hy + 0.9, 1.3, hy + 1.9], '#c06468')
    blush(c, -2, hy + 1.8)
    c.restore()
  },
  // Rose-ringed parakeet (Mumbai): leaf green, coral bill, pink and black collar, long blue tail; it perches on a loop of cable
  parakeet: (c, p) => {
    const G = '#74c854'
    const SH = '#246048'
    line(c, [-7.6, -2.4, 0, -1.6, 7.6, -3], 1.8, '#746478')
    for (const x of [-5.6, 5.6]) line(c, [x, -2.4, x * 1.06, 0], 1.6, '#746478')
    const b = p.happy ? Math.sin(p.t * 8) * 0.8 : p.sway * 0.3
    c.save()
    c.translate(0, -3 + b * 0.4)
    c.rotate(p.happy ? Math.sin(p.t * 4) * 0.12 : 0)
    // tail: two long feathers
    poly(c, [-3.4, -5, -8.8 - p.wag * 0.4, -0.8, -12.4 - p.wag * 0.6, 1.8, -8, 0.6, -1.4, -2.6], '#38a4b8', '#14485c')
    line(c, [-3, -3.8, -11 - p.wag * 0.6, 1.1], 0.6, '#98e4d8', false)
    for (const x of [-0.4, 1.8]) line(c, [x, -1.2, x + 0.4, 0.8], 1.1, '#a47c7c')
    ell(c, 0, -6.4, 4, 5.4, G, SH, 0.3)
    dab(c, 1.8, -5.6, 1.9, 3.6, '#c4ec7c', 0.24)
    c.save()
    c.translate(-1.6, -9)
    c.rotate(0.4 - (p.happy ? Math.abs(Math.sin(p.t * 10)) * 1.1 : p.tw * 0.16))
    ell(c, -0.6, 3.6, 2.2, 4.6, '#54ac48', SH, 0.1)
    for (const k of [0, 1, 2]) line(c, [-1.6 + k * 0.9, 3 + k, -1.4 + k * 0.8, 6.4 + k * 0.3], 0.4, '#a4e06c', false)
    c.restore()
    const hy = -13 - p.tw2 * 0.4
    ell(c, 1.8, hy, 3.7, 3.6, '#88d85c', SH)
    // collar: black at the chin, rose at the nape
    line(c, [-1.6, hy + 1.6, 0, hy + 3, 2, hy + 3.4], 1.1, '#f0708c')
    line(c, [1.8, hy + 3.2, 3.8, hy + 2.8, 4.6, hy + 1.4], 1.2, '#28283c')
    dab(c, 0.6, hy - 2.2, 1.8, 0.9, '#c8f088', -0.4)
    shape(
      c,
      () => {
        c.moveTo(4, hy - 1.8)
        c.quadraticCurveTo(8, hy - 1.6, 7.2, hy + 2.4)
        c.quadraticCurveTo(5.8, hy + 1, 4, hy + 1.2)
      },
      '#f0543c',
      '#7c1c2c',
    )
    dab(c, 5.1, hy + 1.6, 0.9, 0.6, '#483040')
    dab(c, 3.1, hy - 0.6, 1.4, 1.3, '#fff0cc')
    softEye(c, 3.2, hy - 0.6, 0.9, p.happy)
    c.restore()
  },
  // Tanuki (Nara): round fur, dark spectacles, a maple leaf on its head for luck; drums its belly when glad
  tanuki: (c, p) => {
    const F = '#a88468'
    const SH = '#543844'
    const BK = '#4c3840'
    const CR = '#f8e4c4'
    ell(c, -5.6, -3.8 - p.wag * 0.7, 4.6, 2.9, F, SH, 0.6 + p.wag * 0.1)
    dab(c, -8.4, -6 - p.wag * 0.9, 1.8, 1.5, BK, 0.6)
    ell(c, 0, -5.8, 5.8, 5.8, F, SH)
    ell(c, 1, -5, 4, 4.4, CR, '#c09478')
    for (const x of [-3, 4]) ell(c, x, -1.1, 2.5, 1.3, BK, '#281c24')
    // paws on the belly; they drum by turns
    for (const s of [-1, 1]) {
      const q = p.happy ? Math.max(0, Math.sin(p.t * 12) * s) * 3 : 0
      line(c, [0.8 + s * 4.6, -8.6, 0.8 + s * (4.8 + q), -5.6 - q * 0.6, 0.8 + s * (1.8 + q), -5 - q * 0.5], 2.1, BK)
    }
    const hy = -13.4 + p.sway * 0.3 - (p.happy ? 0.5 : 0)
    for (const s of [-1, 1]) {
      ell(c, 1 + s * 4.2, hy - 3.8 - (s > 0 ? p.tw : p.tw2) * 0.5, 1.7, 1.9, BK, '#281c24')
      dab(c, 1 + s * 4.2, hy - 3.5, 0.8, 1, '#c49c84')
      poly(c, [1 + s * 3.6, hy - 1.4, 1 + s * 7.4, hy + 1.6, 1 + s * 3.4, hy + 3.4], CR, '#ac8470')
    }
    ell(c, 1, hy, 5.6, 4.4, F, SH)
    dab(c, 1.1, hy - 2.4, 1.6, 1.4, CR)
    for (const s of [-1, 1]) {
      dab(c, 1.1 + s * 2.7, hy + 0.2, 2.1, 1.6, BK, s * 0.5)
      dab(c, 1.1 + s * 2.3, hy - 0.3, 1.25, 1.15, '#fff4dc')
      softEye(c, 1.2 + s * 2.3, hy - 0.2, 0.8, p.happy)
    }
    dab(c, 1.2, hy + 2, 2, 1.5, CR)
    dab(c, 1.3, hy + 1.1, 1, 0.7, '#281c28')
    line(c, [0.4, hy + 2.5, 1.3, hy + 2.9, 2.2, hy + 2.5], 0.5, '#5c3c3c', false)
    // the leaf
    c.save()
    c.translate(0.8, hy - 4.6)
    c.rotate(p.sway * 0.12)
    poly(c, [-3.2, 0, -1.5, -1.2, -2.4, -3, -0.7, -2.5, 0, -4.8, 0.7, -2.5, 2.4, -3, 1.5, -1.2, 3.2, 0, 0.6, 0.6, -0.6, 0.6], '#e86844', '#8c2838')
    line(c, [0, 0.4, 0, -3.4], 0.4, '#ffc08c', false)
    c.restore()
  },
}

/** bilinmeyen dost: sarı civciv */
const unknownFriend: FriendPainter = (c, p) => {
  line(c, [-1, -1.4, -1, -0.4], 0.6, '#e08a2e')
  line(c, [1, -1.4, 1, -0.4], 0.6, '#e08a2e')
  ell(c, 0, -4.4, 4, 3.8, '#f6d45a', '#d0a432')
  lit(c, 0, -5.6, 2, 0.9)
  ell(c, -1.2, -4, 2, 1.4, '#eec44a', '#d0a432', 0.3 + p.wag * 0.1)
  poly(c, [3.6, -5.4, 5.6, -4.6, 3.6, -3.9], '#e08a2e')
  softEye(c, 2, -5.4, 0.7, p.happy)
}

/** dostların boyu (kalbin çıkacağı yer) */
const FRIEND_TOP: Record<string, number> = { yak: 14.5, camel: 21, flamingo: 16, llama: 20, horse: 16, cow: 12.5, lion: 13, turtle: 10, highland: 13, honu: 10, poodle: 15.5, duck: 10.5, swan: 15, peacock: 15, sealion: 14, oryx: 26, malinois: 16, marmot: 15, beaver: 13, bactrian: 20, carabao: 16, zebu: 17, hummingbird: 14, reindeer: 22, shiba: 13, donkey: 18, fallowDeer: 20, heron: 20, sloth: 17, yardDog: 15, pelican: 20, snowyOwl: 17.5, panda: 18, rooster: 19, tapir: 16, moose: 22, pharaohHound: 22, bernese: 16, chamois: 22, toucan: 18, cormorant: 23, otter: 19, flemishGiant: 24, xolo: 21, penguin: 18, tigerCub: 16, elephantCalf: 19, motmot: 23, andeanBear: 19, sandhillCrane: 23, redPanda: 20, caracal: 23, parakeet: 21, tanuki: 23 }

function heart(c: Ctx, x: number, y: number, s: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.beginPath()
  c.moveTo(0, 1.6)
  c.bezierCurveTo(-3.4, -0.8, -1.6, -3, 0, -1.2)
  c.bezierCurveTo(1.6, -3, 3.4, -0.8, 0, 1.6)
  c.closePath()
  c.lineJoin = 'round'
  c.strokeStyle = '#a8283e'
  c.lineWidth = 0.8
  c.stroke()
  c.fillStyle = '#ff6a8a'
  c.fill()
  c.beginPath()
  c.ellipse(-1, -0.9, 0.7, 0.45, -0.6, 0, TAU)
  c.fillStyle = 'rgba(255,255,255,0.6)'
  c.fill()
  c.restore()
}

/**
 * Dost hayvan (şehrin hayvanı): (x, y) taban ortası (ekran pikseli). Sevilince (happy) zıplar, gözleri güler, kalp çıkar.
 * Sola bakar (eski sprite'larla aynı yön). Dururken nefes alır, göz kırpar, kulağı ve kuyruğu oynar (hepsi saate bağlı).
 */
export function drawFriend(c: CanvasRenderingContext2D, animal: string, x: number, y: number, sc: number, t: number, happy: boolean): void {
  const paint = FRIENDS[animal] ?? unknownFriend
  const statue = animal === 'lion'
  c.save()
  c.translate(x, y)
  // dost hayvan dekordur: düşmandan küçük, ince hatlı ve hafif saydam; göz yormaz, "tehlike" ya da "toplanacak" okunmaz
  const soft = 0.82
  c.scale(sc * soft, sc * soft)
  c.globalAlpha = happy ? 1 : 0.85
  c.lineJoin = 'round'
  c.lineCap = 'round'
  setInkWidth(INKW * 0.7)
  halo = false
  const prevSoft = setSoft(true)
  lx = -1
  lid = happy || statue ? 0 : blinkAt(t + 1.7)
  try {
    const hop = happy && !statue ? Math.abs(Math.sin(t * 9)) : 0
    groundShadow(c, 6, 1 - hop * 0.25)
    c.save()
    c.translate(0, -hop * 1.6)
    // sevinç zıplaması: yere değerken basılır, havada uzar; dururken nefes (taş heykel solumaz)
    const sq = happy && !statue ? (hop < 0.25 ? -(0.25 - hop) * 0.36 : hop * 0.05) : statue ? 0 : Math.sin(t * 2.2) * 0.02
    c.scale(-(1 - sq * 0.6), 1 + sq)
    paint(c, { t, happy, wag: Math.sin(t * (happy ? 16 : 3)), sway: Math.sin(t * 1.7), tw: happy ? 0 : twitchAt(t, 2.9, 0.34), tw2: happy ? 0 : twitchAt(t + 1.3, 4.3, 0.5) })
    c.restore()
    if (happy) {
      const k = (t * 1.1) % 1
      c.globalAlpha = 1 - k * k
      heart(c, -4 + Math.sin(t * 5) * 0.8, -(FRIEND_TOP[animal] ?? 12.5) - 2 - k * 5, 0.75 + k * 0.25)
      c.globalAlpha = 1
    }
  } finally {
    lid = 0
    lx = 1
    setSoft(prevSoft)
    setInkWidth(HERO_INKW)
    c.restore()
  }
}

/* ── Hatıralar ────────────────────────────────────────────────── */

type ItemPainter = (c: Ctx) => void

const KEEPSAKES: Record<CityKey, ItemPainter> = {
  // Kiraz: sapları tepede birleşmiş iki parlak Giresun kirazı, yanında bir yaprak
  giresun: (c) => {
    line(c, [-2.6, 1, -1.2, -3.2, 0.6, -5.4], 0.6, '#5a7a2a')
    line(c, [2.8, 1.8, 2, -2.4, 0.6, -5.4], 0.6, '#5a7a2a')
    shape(
      c,
      () => {
        c.moveTo(0.6, -5.4)
        c.quadraticCurveTo(3.4, -7.6, 5.8, -5.2)
        c.quadraticCurveTo(3, -3.6, 0.6, -5.4)
      },
      '#6cb044',
      '#3e7a2a',
    )
    line(c, [1.4, -5.4, 4.6, -5.4], 0.25, '#3e7a2a', false)
    ell(c, -2.6, 2.6, 3, 2.8, '#d0243a', '#8a1426')
    ell(c, 2.8, 3.2, 3, 2.8, '#c01e34', '#7e1222')
    for (const [x, y] of [[-2.6, 0.1], [2.8, 0.7]] as const) dab(c, x, y + 0.2, 0.5, 0.3, '#6a1020')
    dab(c, -3.7, 1.7, 0.9, 0.6, '#ff9aa4', -0.5)
    dab(c, 1.7, 2.3, 0.9, 0.6, '#ff9aa4', -0.5)
    dab(c, -4, 2.9, 0.3, 0.3, '#ffe4e8')
  },
  // Yazma: tahta kalıpla basılmış kare yemeni; çivit kenar, kök boya kırmızısı çiçekler, iki kenarı saçaklı
  tokat: (c) => {
    for (let i = 1; i < 7; i++) {
      const k = i / 7
      line(c, [-6 + k * 6, k * 6, -7.1 + k * 6, k * 6 + 1.1], 0.55, '#2e4a9a', false)
      line(c, [k * 6, 6 - k * 6, k * 6 + 1.1, 7.1 - k * 6], 0.55, '#2e4a9a', false)
    }
    poly(c, [0, -6, 6, 0, 0, 6, -6, 0], '#f4ead8', '#d8c8a8')
    if (!halo) {
      c.save()
      c.beginPath()
      c.moveTo(0, -6)
      c.lineTo(6, 0)
      c.lineTo(0, 6)
      c.lineTo(-6, 0)
      c.closePath()
      c.clip()
      // çivit kenar şeridi
      c.strokeStyle = '#2e4a9a'
      c.lineWidth = 1.1
      c.beginPath()
      c.moveTo(0, -4.9)
      c.lineTo(4.9, 0)
      c.lineTo(0, 4.9)
      c.lineTo(-4.9, 0)
      c.closePath()
      c.stroke()
      // kalıp baskısı: ortada iri çiçek, köşelerde küçükleri
      for (let a = 0; a < 5; a++) {
        const an = (a / 5) * TAU - Math.PI / 2
        dab(c, Math.cos(an) * 1.3, Math.sin(an) * 1.3, 0.95, 0.95, '#b8302a')
      }
      dab(c, 0, 0, 0.7, 0.7, '#e8b84a')
      for (const [x, y] of [[0, -3.3], [3.3, 0], [0, 3.3], [-3.3, 0]] as const) {
        dab(c, x, y, 0.65, 0.65, '#b8302a')
        dab(c, x, y, 0.25, 0.25, '#2e4a9a')
      }
      for (const [x, y] of [[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]] as const) dab(c, x, y, 0.55, 0.3, '#3e7a3a', Math.atan2(y, x))
      c.restore()
    }
  },
  // Havlu: Denizli pamuğundan üst üste katlı iki havlu; çizgili kenar, ucundan sarkan saçak
  denizli: (c) => {
    const towel = (y: number, h: number, fill: string, sh: string, band: string) => {
      for (let i = 0; i < 6; i++) line(c, [4.6, y - h / 2 + 0.6 + i * (h - 1.2) / 5, 6.2, y - h / 2 + 0.9 + i * (h - 1.2) / 5], 0.35, '#e8e0d0', false)
      shape(c, () => c.roundRect(-5.4, y - h / 2, 10, h, [h / 2, 0.6, 0.6, h / 2]), fill, sh)
      if (!halo) {
        c.fillStyle = band
        c.fillRect(1.4, y - h / 2 + 0.4, 0.8, h - 0.8)
        c.fillRect(2.9, y - h / 2 + 0.4, 0.5, h - 0.8)
        c.fillRect(-3.4, y - h / 2 + 0.4, 0.5, h - 0.8)
        c.strokeStyle = sh
        c.lineWidth = 0.3
        c.beginPath()
        c.moveTo(-3, y)
        c.lineTo(4.2, y)
        c.stroke()
      }
    }
    towel(3, 5, '#9ad0e8', '#5e9ec0', '#2e6aa0')
    towel(-2.2, 5, '#fbfaf4', '#d4d0c4', '#d0402a')
    dab(c, -3.6, -3.6, 1.2, 0.5, '#ffffff', -0.2)
  },
  // Madenci lambası: pirinç kapak ve gövde, kafesli cam, içinde sarı alev; tepesinde asma halkası
  zonguldak: (c) => {
    const BRASS = '#dcaa4a'
    const BRASS_SH = '#94661e'
    dab(c, 0, -0.4, 5, 5.2, 'rgba(255,196,90,0.3)')
    ring(c, 0, -6.7, 1.15, 0.55, '#c8963a')
    // cam: soluk turkuaz, içi alevle aydınlık
    shape(c, () => c.roundRect(-2.5, -3.8, 5, 6.4, 0.7), '#f4e6b8')
    if (!halo) {
      c.fillStyle = 'rgba(255,214,120,0.55)'
      c.beginPath()
      c.ellipse(0, -0.4, 2.1, 2.8, 0, 0, TAU)
      c.fill()
    }
    // alev: damla biçimi, ortası beyaz-sarı
    shape(
      c,
      () => {
        c.moveTo(0, -2.9)
        c.quadraticCurveTo(1.4, -0.6, 1, 0.6)
        c.quadraticCurveTo(0, 1.6, -1, 0.6)
        c.quadraticCurveTo(-1.4, -0.6, 0, -2.9)
      },
      '#ffa52a',
    )
    dab(c, 0, 0, 0.5, 0.9, '#fff6c0')
    // kafes telleri
    for (const x of [-1.7, 1.7]) line(c, [x, -3.8, x, 2.6], 0.45, BRASS_SH)
    // üst kapak ve taban
    poly(c, [-3, -3.6, 3, -3.6, 2, -5.6, -2, -5.6], BRASS, BRASS_SH)
    shape(c, () => c.roundRect(-3.2, 2.4, 6.4, 3.6, 0.9), BRASS, BRASS_SH)
    line(c, [-3, 3.8, 3, 3.8], 0.35, BRASS_SH, false)
    dab(c, -2.1, 3.4, 0.5, 1.2, '#fff0c0')
    dab(c, -1.2, -4.6, 0.8, 0.35, '#fff0c0')
  },
  // İncir: yaprağın üstünde morarmış damla biçimli bir meyve ve ikiye bölünmüş dilimi (kırmızımsı iç, çekirdek taneleri)
  aydin: (c) => {
    poly(c, [-6.6, 5.4, -5.6, 2.2, -3.8, 3.8, -3, 0.8, -1.4, 3.4, 0.2, 2.4, 0.6, 5.8], '#5a9a3e', '#34642a')
    line(c, [-6, 5, -2.6, 3.6], 0.5, '#9ad070', false)
    // bütün meyve: sapı yukarıda, altı geniş
    shape(
      c,
      () => {
        c.moveTo(1.8, -5.2)
        c.quadraticCurveTo(-1.2, -2.4, -0.6, 1.8)
        c.quadraticCurveTo(0.6, 5.6, 3.4, 5.6)
        c.quadraticCurveTo(6.4, 5.4, 6.2, 1.8)
        c.quadraticCurveTo(6.2, -2.2, 3.2, -5.2)
      },
      '#7a4a8c',
      '#4e2a60',
    )
    line(c, [2.6, -5.2, 2.4, -7], 1, '#5a7a30')
    dab(c, 1.4, -1.4, 0.8, 1.6, 'rgba(230,200,240,0.7)', 0.3)
    dab(c, 4.4, 3.6, 1.2, 0.6, 'rgba(60,20,80,0.35)')
    // ikiye bölünmüş dilim: ön yüzde pembe iç, taneler
    shape(
      c,
      () => {
        c.moveTo(-5.2, 0.6)
        c.quadraticCurveTo(-3.4, -3.2, -1.2, 0.4)
        c.quadraticCurveTo(-1.6, 3.8, -3.2, 4)
        c.quadraticCurveTo(-5.2, 3.6, -5.2, 0.6)
      },
      '#a8426a',
      '#6e2444',
    )
    ell(c, -3.2, 1.8, 1.5, 1.8, '#f0a0b8')
    for (const [x, y] of [[-3.8, 1.4], [-2.6, 1.2], [-3.2, 2.4], [-2.4, 2.6], [-4, 2.6]] as const) dab(c, x, y, 0.28, 0.28, '#f8e0a0')
  },
  // Cezerye: havuçtan pişen amber renkli iki dilim, üstleri hindistan cevizi tozlu; altında yağlı kâğıt
  mersin: (c) => {
    poly(c, [-6, 4.6, 5.6, 3.2, 6.2, 5.4, -5.4, 6.4], '#f4ead2', '#cdbf9e')
    const piece = (x: number, y: number, w: number, h: number) => {
      shape(c, () => c.roundRect(x, y, w, h, 1.1), '#de7f22', '#9c4a12')
      if (halo) return
      // kesik yüzde havuç lifleri ve ceviz içi
      for (let i = 0; i < 3; i++) dab(c, x + 1.2 + i * (w / 3.2), y + h * 0.6, 0.5, 0.3, '#f4a650')
      dab(c, x + w * 0.6, y + h * 0.45, 0.65, 0.45, '#8a5226')
      // üstü: hindistan cevizi tozu
      dab(c, x + w / 2, y + 0.5, w / 2 - 0.3, 0.75, '#fffaf0')
      for (let i = 0; i < 4; i++) dab(c, x + 0.8 + i * (w / 4.2), y + 1.4 + (i % 2) * 0.4, 0.35, 0.3, '#fffaf0')
    }
    piece(-5, -2.2, 6.2, 6.4)
    piece(0.6, -5, 5, 8.6)
    dab(c, -3.6, -1.2, 0.9, 0.4, 'rgba(255,255,255,0.7)', -0.2)
  },
  // Höşmerim: toprak kâsede altın sarısı, kabarık tatlı; üstünde ceviz içi ve tarçın serpintisi, yanında kaşık
  balikesir: (c) => {
    // kaşık: kâsenin arkasından çapraz çıkar
    line(c, [2.4, -1.6, 5.8, -6.2], 0.8, '#c8ccd4')
    ell(c, 6.1, -6.6, 1, 1.4, '#dfe2e8', '#a8acb6', 0.6)
    // kâse: geniş ağız, daralan gövde, ayak
    shape(
      c,
      () => {
        c.moveTo(-6.2, -0.4)
        c.lineTo(6.2, -0.4)
        c.quadraticCurveTo(5.6, 4.2, 2.4, 4.8)
        c.lineTo(-2.4, 4.8)
        c.quadraticCurveTo(-5.6, 4.2, -6.2, -0.4)
      },
      '#b8603a',
      '#7e3a20',
    )
    poly(c, [-2.6, 4.6, 2.6, 4.6, 3.2, 6.2, -3.2, 6.2], '#a0502e', '#6e301a')
    line(c, [-5.4, 1.4, 5.4, 1.4], 0.4, '#e8b078', false)
    dab(c, -4.2, 2.2, 0.6, 1.1, 'rgba(255,220,180,0.45)', 0.3)
    // höşmerim: kâsenin ağzından kubbe gibi kabaran altın sarısı
    shape(
      c,
      () => {
        c.moveTo(-5.8, -0.4)
        c.quadraticCurveTo(-5.4, -4.6, 0, -4.8)
        c.quadraticCurveTo(5.4, -4.6, 5.8, -0.4)
        c.closePath()
      },
      '#f2c24a',
      '#c8901e',
    )
    dab(c, -2.6, -3, 1.6, 0.7, '#fde69a', -0.2)
    // ceviz içleri ve tarçın
    for (const [x, y] of [[-1.6, -2.2], [1.8, -2.8], [0.2, -1.2]] as const) ell(c, x, y, 0.95, 0.7, '#9a6234', '#6a3e1c')
    for (const [x, y] of [[-3.6, -1.4], [-0.6, -3.6], [2.8, -1.4], [3.8, -2.2], [-2.6, -0.8], [1, -0.6]] as const) dab(c, x, y, 0.32, 0.32, '#7a3e1a')
  },
  // Kaymak: Afyon mandasının kalın kaymağı; mavi kenarlı tabakta rulo yapılmış dilim, ucunda kat kat sarmal, üstünde bal
  afyon: (c) => {
    // tabak: yassı oval, mavi kenar şeridi
    ell(c, 0, 3.6, 7.2, 2.6, '#f4f6f8', '#b8c4d0')
    if (!halo) {
      c.beginPath()
      c.ellipse(0, 3.6, 6.2, 2, 0, 0, TAU)
      c.strokeStyle = '#4a7ab8'
      c.lineWidth = 0.45
      c.stroke()
    }
    // rulo: yatık silindir; gövdesi krem, kızarmış üst kabuğu açık sarı
    shape(
      c,
      () => {
        c.moveTo(-4.4, -2.8)
        c.lineTo(3, -3.4)
        c.quadraticCurveTo(6.4, -1.4, 3.6, 2.6)
        c.lineTo(-4, 3)
        c.quadraticCurveTo(-6.6, 0, -4.4, -2.8)
      },
      '#fbf3dc',
      '#dcc89a',
    )
    dab(c, -1, -2.2, 3.4, 0.7, '#f2dfa8', -0.06)
    // uçtaki sarmal: kat kat sarılmış kaymak
    ell(c, 3.4, -0.4, 2.4, 3, '#fffaea', '#e4d4ac')
    if (!halo) {
      c.beginPath()
      for (let a = 0; a < TAU * 2.2; a += 0.3) {
        const rr = 0.25 + (a / (TAU * 2.2)) * 1.9
        const px = 3.4 + Math.cos(a) * rr * 0.8
        const py = -0.4 + Math.sin(a) * rr
        if (a === 0) c.moveTo(px, py)
        else c.lineTo(px, py)
      }
      c.strokeStyle = '#d4bc84'
      c.lineWidth = 0.4
      c.stroke()
    }
    // bal: rulonun üstünden akan altın şerit ve damla
    shape(
      c,
      () => {
        c.moveTo(-3.6, -3.1)
        c.quadraticCurveTo(-1.2, -4.2, 1.6, -3.4)
        c.quadraticCurveTo(1.2, -2, 0.4, -1.6)
        c.quadraticCurveTo(0, 0.6, -0.8, -1.2)
        c.quadraticCurveTo(-2.2, -2.2, -3.6, -3.1)
      },
      '#f2b42a',
      '#c8841a',
    )
    ell(c, -0.5, 1.1, 0.75, 0.95, '#f2b42a', '#c8841a')
    dab(c, -1.8, -3.3, 0.9, 0.35, 'rgba(255,240,180,0.9)', -0.2)
    dab(c, -3.6, -1, 0.6, 1.2, 'rgba(255,255,255,0.7)', 0.2)
  },
  // Bingöl Balı: cam kavanozda altın sarısı yayla balı, ağzında iple bağlı kareli bez kapak; dibinde küçük bir petek parçası
  bingol: (c) => {
    // kavanoz: cam gövde, yuvarlak omuzlar, kısa boyun
    shape(
      c,
      () => {
        c.moveTo(-3.2, -3.6)
        c.lineTo(3.2, -3.6)
        c.quadraticCurveTo(5, -3.2, 5, -1)
        c.lineTo(5, 5)
        c.quadraticCurveTo(5, 6.6, 3.2, 6.6)
        c.lineTo(-3.2, 6.6)
        c.quadraticCurveTo(-5, 6.6, -5, 5)
        c.lineTo(-5, -1)
        c.quadraticCurveTo(-5, -3.2, -3.2, -3.6)
      },
      '#dceef4',
      '#a8c4d0',
    )
    // bal: camın içinde, üst yüzü hafif kavisli
    shape(
      c,
      () => {
        c.moveTo(-4.2, -0.8)
        c.quadraticCurveTo(0, -1.6, 4.2, -0.8)
        c.lineTo(4.2, 4.8)
        c.quadraticCurveTo(4.2, 5.8, 3, 5.8)
        c.lineTo(-3, 5.8)
        c.quadraticCurveTo(-4.2, 5.8, -4.2, 4.8)
        c.closePath()
      },
      '#f2b42a',
      '#c8841a',
    )
    dab(c, 0.6, 2.4, 2.4, 2.2, 'rgba(255,214,110,0.55)')
    // cam parıltısı: sol üstten ışık
    dab(c, -3.4, 1.6, 0.55, 2.6, 'rgba(255,255,255,0.85)')
    dab(c, -2.6, -2.2, 0.9, 0.4, 'rgba(255,255,255,0.7)', -0.3)
    // etiket şeridi
    // etiket: kavanozun altında köşeli kâğıt, iki satır yazı
    poly(c, [-3.6, 3.2, 2.6, 3.2, 2.6, 5.4, -3.6, 5.4], '#fbf3dc', '#d8c49a')
    line(c, [-2.8, 4, 1.8, 4], 0.3, '#a8681a', false)
    line(c, [-2.8, 4.7, 0.6, 4.7], 0.3, '#a8681a', false)
    // bez kapak: ağzın üstünde kabaran, kenarları sarkan kırmızı-beyaz kareli bez
    shape(
      c,
      () => {
        c.moveTo(-4.4, -3.2)
        c.quadraticCurveTo(-4.6, -6.6, 0, -6.8)
        c.quadraticCurveTo(4.6, -6.6, 4.4, -3.2)
        c.lineTo(4.8, -1.6)
        c.lineTo(3, -2.6)
        c.lineTo(1.4, -1.8)
        c.lineTo(-0.4, -2.6)
        c.lineTo(-2.2, -1.8)
        c.lineTo(-3.8, -2.6)
        c.lineTo(-4.8, -1.6)
        c.closePath()
      },
      '#e0483a',
      '#a82a22',
    )
    for (const x of [-2.4, 0, 2.4]) dab(c, x, -5, 0.65, 0.65, 'rgba(255,245,235,0.85)')
    for (const x of [-3.4, -1.2, 1.2, 3.4]) dab(c, x, -3.4, 0.55, 0.5, 'rgba(255,245,235,0.8)')
    // ip: boynu saran bağ ve küçük fiyonk
    line(c, [-4.5, -3.3, 0, -3.6, 4.5, -3.3], 0.55, '#d8c08a')
    ell(c, 3.6, -3.8, 0.8, 0.5, '#d8c08a', undefined, 0.5)
    line(c, [3.6, -3.4, 4.4, -1.8], 0.35, '#d8c08a', false)
    // petek parçası: kavanozun önünde sağ dibine yaslanmış, dört gözlü
    poly(c, [3.4, 2.2, 7.8, 1.2, 8.2, 6.2, 3.6, 7], '#e8a826', '#b8761a')
    if (!halo) {
      for (const [x, y] of [[4.8, 3.2], [6.8, 2.8], [5.6, 5.4], [7.4, 5]] as const) {
        c.beginPath()
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3
          const px = x + Math.cos(a) * 0.95
          const py = y + Math.sin(a) * 0.95
          if (i === 0) c.moveTo(px, py)
          else c.lineTo(px, py)
        }
        c.closePath()
        c.fillStyle = '#f6c84a'
        c.fill()
        c.strokeStyle = '#a8681a'
        c.lineWidth = 0.35
        c.stroke()
      }
    }
  },
  // Orcik: ipe dizili cevizin üstüne pestil (kayısı rengi) dökülmüş sucuk; tepede düğüm ve ilmek
  elazig: (c) => {
    line(c, [-1.6, -7, 0, -5.4, 1.6, -7], 0.5, '#d8c8a4')
    line(c, [0, -5.4, 0, -4.2], 0.5, '#d8c8a4')
    // sucuk: hafif kavisli, boğum boğum (içindeki cevizler)
    shape(
      c,
      () => {
        c.moveTo(-1.6, -4.4)
        c.quadraticCurveTo(0.2, -5.2, 1.8, -4.2)
        c.quadraticCurveTo(3.4, -2.2, 1.9, -0.6)
        c.quadraticCurveTo(3.6, 1.2, 2.2, 3)
        c.quadraticCurveTo(3.4, 5, 1.6, 6.2)
        c.quadraticCurveTo(0, 7, -1.2, 6.2)
        c.quadraticCurveTo(-3, 4.8, -1.8, 3)
        c.quadraticCurveTo(-3.4, 1.2, -1.6, -0.6)
        c.quadraticCurveTo(-3.4, -2.4, -1.6, -4.4)
      },
      '#d8742a',
      '#9a4a16',
    )
    if (!halo) {
      // pestilin parlak yüzü ve boğumlardaki gölge çizgileri
      dab(c, -0.9, -2.4, 0.6, 1.3, 'rgba(255,214,150,0.75)', 0.2)
      dab(c, -1, 1.2, 0.5, 1, 'rgba(255,214,150,0.6)', 0.1)
      dab(c, -0.4, 4.4, 0.45, 0.9, 'rgba(255,214,150,0.55)')
      line(c, [-1.2, -0.6, 1.6, -0.6], 0.35, '#a8541c', false)
      line(c, [-1.4, 3, 1.8, 3], 0.35, '#a8541c', false)
      // pestilin altından seçilen ceviz içi
      dab(c, 1.2, 1.4, 0.55, 0.4, '#8a5226')
      dab(c, 0.8, -2.6, 0.5, 0.35, '#8a5226')
    }
    // yanında yarım ceviz
    ell(c, -4.6, 4.6, 1.8, 1.5, '#b88a54', '#7e5a30')
    line(c, [-6, 4.6, -3.2, 4.6], 0.3, '#6e4a26', false)
    dab(c, -5.2, 3.8, 0.5, 0.35, '#e0c08a')
  },
  // Safran: mor çiğdem çiçeği, ortasından sarkan kızıl-turuncu üç tel; altında kesekâğıdı gibi küçük bir keten kese
  karabuk: (c) => {
    poly(c, [-5.4, 6, 5.4, 6, 4.2, 0.8, -4.2, 0.8], '#e8d8b4', '#b49a6c')
    poly(c, [-4.6, 1.4, -2, 3, 0, 1.4, 2, 3, 4.6, 1.4, 4.2, 0.8, -4.2, 0.8], '#d4bf92')
    line(c, [-3.4, 2.4, 3.4, 2.4], 0.6, '#8a6a3e', false)
    // çiğdem: üç taç yaprağı
    ell(c, -2.8, -3.6, 1.7, 3.6, '#a064c0', '#6a3a86', -0.5)
    ell(c, 2.8, -3.6, 1.7, 3.6, '#a064c0', '#6a3a86', 0.5)
    ell(c, 0, -4.4, 1.8, 3.9, '#b87ad2', '#7c4a9c')
    dab(c, -0.5, -6.4, 0.6, 1.4, '#e0b8f0')
    // safran telleri
    for (const [x, y] of [[-1.6, -2], [0, -1.4], [1.6, -2]] as const) line(c, [x * 0.5, 0.2, x, y - 1.6], 0.9, '#e8451c')
    dab(c, -0.8, -3.6, 0.4, 0.4, '#ffb03a')
    dab(c, 0.9, -3.4, 0.4, 0.4, '#ffb03a')
  },
  // Çay: ince belli bardakta tavşan kanı çay, beyaz tabak, kenarda şeker
  rize: (c) => {
    ell(c, 0, 4.4, 5.4, 1.3, '#f8f6f0', '#c8ccd4')
    dab(c, 0, 4.2, 3, 0.55, '#d8dce4')
    // bardak: ağzı ve dibi geniş, beli ince
    const glass = () => {
      c.moveTo(-2.9, -4.6)
      c.lineTo(2.9, -4.6)
      c.quadraticCurveTo(1.1, -0.6, 2.5, 3.9)
      c.lineTo(-2.5, 3.9)
      c.quadraticCurveTo(-1.1, -0.6, -2.9, -4.6)
    }
    shape(c, glass, '#eef6f8')
    if (!halo) {
      // çay: ağızdan bir parmak aşağıda
      c.save()
      c.beginPath()
      glass()
      c.clip()
      c.fillStyle = '#c0301e'
      c.fillRect(-4, -3.4, 8, 7.4)
      c.fillStyle = '#e2552e'
      c.fillRect(-4, -3.4, 8, 0.7)
      c.restore()
      c.strokeStyle = INK
      c.lineWidth = INKW
      c.beginPath()
      glass()
      c.closePath()
      c.stroke()
    }
    line(c, [-2.6, -4.6, 2.6, -4.6], 0.35, '#ffffff', false)
    dab(c, -1.6, -1.6, 0.35, 1.5, 'rgba(255,255,255,0.65)', 0.2)
    // şeker küpü ve kaşık
    poly(c, [3.4, 3.6, 4.8, 3.6, 4.8, 2.3, 3.4, 2.3], '#ffffff', '#d8dce4')
    line(c, [-3.2, 3.8, -5.4, 2.2], 0.45, '#c8ccd4')
  },
  // Bal peteği: altıgen gözler, köşesinden süzülen bal
  artvin: (c) => {
    const hex = (x: number, y: number, r: number) => {
      const p: number[] = []
      for (let i = 0; i < 6; i++) p.push(x + Math.cos((i * Math.PI) / 3) * r, y + Math.sin((i * Math.PI) / 3) * r)
      return p
    }
    poly(c, [-5, -3.2, 5, -4.4, 5.4, 3.4, -4.6, 4.4], '#e8a826', '#b8761a')
    for (const [x, y] of [[-2.6, -1.6], [0.4, -2.6], [3.2, -1.2], [-2.2, 1.8], [0.8, 0.8], [3.4, 2.2]] as const) {
      if (!halo) {
        c.beginPath()
        const p = hex(x, y, 1.45)
        c.moveTo(p[0], p[1])
        for (let i = 2; i < 12; i += 2) c.lineTo(p[i], p[i + 1])
        c.closePath()
        c.fillStyle = '#f6c84a'
        c.fill()
        c.strokeStyle = '#a8681a'
        c.lineWidth = 0.4
        c.stroke()
      }
      dab(c, x - 0.4, y - 0.4, 0.45, 0.35, '#fff0b0')
    }
    // damla
    shape(
      c,
      () => {
        c.moveTo(-3.4, 4)
        c.quadraticCurveTo(-3.2, 5.4, -2.5, 6.4)
        c.quadraticCurveTo(-1.4, 5.4, -1.8, 4.1)
      },
      '#f2b232',
    )
  },
  // Gravyer: delikli sarı peynir dilimi, kabuğu koyu
  kars: (c) => {
    poly(c, [-5.6, 3.6, 5.2, 3.6, 5.2, -0.6, -5.6, -3.6], '#f6d468', '#c8a03a')
    poly(c, [-5.6, -3.6, 5.2, -0.6, 5.2, 0.4, -5.6, -2.6], '#fbe492')
    line(c, [5.2, -0.6, 5.2, 3.6], 0.9, '#c88a2a')
    for (const [x, y, r] of [[-3, 1.4, 1], [0.6, 2, 0.75], [2.8, 0.6, 1.05], [-0.8, -0.2, 0.55], [4, 2.7, 0.45]] as const) {
      ell(c, x, y, r, r * 0.85, '#d8ac3e')
      dab(c, x + r * 0.2, y + r * 0.25, r * 0.55, r * 0.4, '#c09030')
    }
    // kenarda yarım delik
    if (!halo) {
      c.beginPath()
      c.arc(-2, 3.6, 0.8, Math.PI, 0)
      c.fillStyle = '#c09030'
      c.fill()
    }
  },
  // Büryan: tabakta kızarmış kuzu, altında pide, yanında soğan ve biber
  bitlis: (c) => {
    ell(c, 0, 3.6, 5.8, 1.6, '#f4f0e6', '#c8c2b0')
    // pide
    shape(
      c,
      () => {
        c.moveTo(-4.8, 2.8)
        c.quadraticCurveTo(-5, 0.6, -2.6, 0.4)
        c.lineTo(3, 0.4)
        c.quadraticCurveTo(5.2, 0.6, 4.8, 2.8)
        c.closePath()
      },
      '#e8b86a',
      '#b8843a',
    )
    // et: kızarmış iri parça, üstü yanık izli
    shape(
      c,
      () => {
        c.moveTo(-3.6, 1.2)
        c.bezierCurveTo(-4.2, -3.4, 2.6, -4.6, 3.8, -0.6)
        c.quadraticCurveTo(4, 1.4, 2.4, 1.6)
        c.closePath()
      },
      '#a8542a',
      '#6e3216',
    )
    line(c, [-1.8, -1.6, -0.6, 0.4], 0.35, '#5a2410', false)
    line(c, [0.6, -2.6, 1.8, -0.6], 0.35, '#5a2410', false)
    dab(c, -1.6, -2.2, 0.9, 0.45, '#d88a54', -0.4)
    // kemik ucu
    line(c, [3.2, -1.2, 4.8, -2.6], 0.9, '#f4ead0')
    ell(c, 5, -2.8, 0.7, 0.7, '#f4ead0')
    // soğan halkası ve biber
    ell(c, -4.4, 1.6, 1.1, 0.7, '#f0d8f0', '#c0a0c4')
    line(c, [2.6, 2.4, 4.6, 1.8], 0.8, '#4e9a3a')
  },
  // Kilim: kırmızı zeminde göz motifi, saçaklı iki uç
  agri: (c) => {
    for (const x of [-3.6, -2.2, -0.8, 0.6, 2, 3.4]) {
      line(c, [x, -4.8, x, -6], 0.35, '#e8d8b0', false)
      line(c, [x, 4.8, x, 6], 0.35, '#e8d8b0', false)
    }
    poly(c, [-4.4, -4.8, 4.4, -4.8, 4.4, 4.8, -4.4, 4.8], '#b8302a', '#7e1e1c')
    if (!halo) {
      c.strokeStyle = '#f2c14e'
      c.lineWidth = 0.5
      c.strokeRect(-3.5, -3.9, 7, 7.8)
    }
    // ortada elibelinde / göz motifi
    poly(c, [0, -3, 2.4, 0, 0, 3, -2.4, 0], '#2e5a8a')
    poly(c, [0, -1.6, 1.2, 0, 0, 1.6, -1.2, 0], '#f4ead8')
    dab(c, 0, 0, 0.5, 0.5, '#b8302a')
    for (const [x, y] of [[-2.6, -2.9], [2.6, -2.9], [-2.6, 2.9], [2.6, 2.9]] as const) poly(c, [x, y - 0.7, x + 0.7, y, x, y + 0.7, x - 0.7, y], '#f4ead8')
  },
  // Simit: susamlı halka
  istanbul: (c) => {
    ring(c, 0, 0, 3.5, 2.4, '#c47a2c')
    c.beginPath()
    c.arc(0, 0, 3.5, 2.2, 5)
    c.strokeStyle = '#e09a44'
    c.lineWidth = 0.9
    c.stroke()
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + 0.2
      dab(c, Math.cos(a) * (3.5 + (i % 2 ? 0.5 : -0.4)), Math.sin(a) * (3.5 + (i % 2 ? 0.5 : -0.4)), 0.4, 0.28, '#f6e7c0', a)
    }
  },
  // Pişmaniye: pembe kutunun üstünde tel tel beyaz yumak
  kocaeli: (c) => {
    poly(c, [-4.6, 0.8, 4.6, 0.8, 4, 4.8, -4, 4.8], '#e88aa0', '#b85a70')
    puff(c, 0, -1.2, 3, 1.9, 8, 1.9, '#fbf6ec', '#e0d2b8')
    c.strokeStyle = 'rgba(176,152,112,0.8)'
    c.lineWidth = 0.35
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.arc(-0.4 + i * 0.3, -1.2, 1 + i * 0.9, 3.4 + i * 0.5, 5 + i * 0.5)
      c.stroke()
    }
    line(c, [-3.2, 2.8, 3.2, 2.8], 0.5, '#fbe0e6', false)
  },
  // At başlı testi: yeşil sırlı Çanakkale seramiği
  canakkale: (c) => {
    line(c, [-2.2, -0.8, -5, -1.4, -4.4, 2.2, -3.2, 2.6], 0.9, '#a86a34')
    line(c, [-1.6, 5, 1.6, 5], 1.2, '#70421c')
    line(c, [0, -2, 0.6, -4.2], 1.7, '#5a8a4a')
    ell(c, 1.8, -4.7, 2, 1.2, '#6a9a56', '#3a6232', 0.35)
    poly(c, [0, -5.2, 0.3, -6.6, 1.3, -5.5], '#5a8a4a')
    ell(c, 0, 1.6, 3.9, 3.5, '#5a8a4a', '#3a6232')
    for (const x of [-1.8, 0, 1.8]) dab(c, x, 0.8 + Math.abs(x) * 0.25, 0.55, 0.55, '#e8c86a')
    dab(c, 2.4, -4.9, 0.3, 0.3, INK)
  },
  // Gemi maketi: kırmızı tekne, iki beyaz yelken
  sinop: (c) => {
    line(c, [0, 2, 0, -5.6], 0.6, '#5a3c26')
    poly(c, [0.7, -5.2, 0.7, 1, 4.8, 1], '#f8f4ea', '#c8c4b8')
    poly(c, [-0.7, -3.8, -0.7, 1, -4.2, 1], '#f8f4ea', '#c8c4b8')
    poly(c, [-5.6, 1.9, 5.6, 1.9, 3.8, 4.8, -3.8, 4.8], '#b8442c', '#7a2c1e')
    line(c, [-4.4, 3, 4.4, 3], 0.4, '#f0d8a8', false)
  },
  // Karpuz dilimi: yeşil kabuk, kırmızı iç, kara çekirdek
  diyarbakir: (c) => {
    shape(
      c,
      () => {
        c.moveTo(-5.5, -2.4)
        c.lineTo(5.5, -2.4)
        c.arc(0, -2.4, 5.5, 0, Math.PI)
      },
      '#3a8a3c',
      '#246028',
    )
    c.beginPath()
    c.arc(0, -2.4, 4.5, 0, Math.PI)
    c.fillStyle = '#e8f0d0'
    c.fill()
    c.beginPath()
    c.arc(0, -2.4, 3.9, 0, Math.PI)
    c.fillStyle = '#e24a48'
    c.fill()
    for (const [x, y] of [[-2.2, -1.2], [0, -0.4], [2.2, -1.2], [-1, 0.5], [1.1, 0.5]] as const) dab(c, x, y, 0.35, 0.5, '#1d1a22')
    line(c, [-5.5, -2.4, 5.5, -2.4], 0.4, INK, false)
  },
  // Sikke: Mevlevi külahı, keçeden, dibinde koyu sarık
  konya: (c) => {
    shape(
      c,
      () => {
        c.moveTo(-3.4, 3.4)
        c.lineTo(-2.7, -3)
        c.quadraticCurveTo(0, -6.6, 2.7, -3)
        c.lineTo(3.4, 3.4)
      },
      '#d0a878',
      '#96704a',
    )
    line(c, [-1.2, -3.6, -1.6, 2], 0.5, '#ecd0a2', false)
    line(c, [-3.9, 3.9, 3.9, 3.9], 1.7, '#5a4028')
  },
  // Testi: kırmızı Avanos çömleği, tek kulplu
  nevsehir: (c) => {
    line(c, [1.6, -3.6, 4.8, -2.8, 4.4, 0.6, 3.4, 1], 0.9, '#8a3a20')
    poly(c, [-1.5, -1.6, -1.9, -4.6, 1.9, -4.6, 1.5, -1.6], '#c8603a', '#8a3a20')
    ell(c, 0, 1.6, 4, 3.6, '#c8603a', '#8a3a20')
    line(c, [-2.3, -4.9, 2.3, -4.9], 0.9, '#5a2a18')
    line(c, [-3.2, 0.6, -1.6, 1.8, 0, 0.6, 1.6, 1.8, 3.2, 0.6], 0.45, '#f0c890', false)
    line(c, [-1.4, 5.1, 1.4, 5.1], 1, '#8a3a20')
  },
  // Baklava: kat kat baklava dilimi, üstünde fıstık
  gaziantep: (c) => {
    poly(c, [-5.4, -0.6, 0, 2.4, 5.4, -0.6, 5.4, 2.2, 0, 5.2, -5.4, 2.2], '#b07424', '#84501a')
    line(c, [-5, 0.9, 0, 3.8, 5, 0.9], 0.3, '#eab24a', false)
    poly(c, [-5.4, -0.6, 0, -3.6, 5.4, -0.6, 0, 2.4], '#eeb850', '#c88a2c')
    ell(c, 0, -0.8, 2.1, 1.2, '#86c040', '#4a7a20')
  },
  // Pamuk: açmış koza, kahverengi sap, yeşil çanak
  adana: (c) => {
    line(c, [0, 2, 0, 5.4], 1, '#7a5030')
    poly(c, [-3.6, 1.4, -5, 3.6, -1.6, 2.6], '#6a8a3a')
    poly(c, [3.6, 1.4, 5, 3.6, 1.6, 2.6], '#6a8a3a')
    puff(c, 0, -1.4, 2.9, 2.3, 7, 2.2, '#ffffff', '#d4d8e2')
    line(c, [0, -1.6, 0, 1], 0.35, '#c4c8d4', false)
    line(c, [0, -1.6, -2, -2.8], 0.35, '#c4c8d4', false)
    line(c, [0, -1.6, 2, -2.8], 0.35, '#c4c8d4', false)
  },
  // Kızak çanı: pirinç çan, kırmızı kurdele
  ardahan: (c) => {
    ell(c, 0, 4.5, 1.1, 1.1, '#2a2220')
    ell(c, 0, -5, 1.4, 1, '#c8302a')
    shape(
      c,
      () => {
        c.moveTo(-4.6, 3)
        c.quadraticCurveTo(-3.2, 2, -3.2, -1)
        c.quadraticCurveTo(-3, -4.6, 0, -4.6)
        c.quadraticCurveTo(3, -4.6, 3.2, -1)
        c.quadraticCurveTo(3.2, 2, 4.6, 3)
      },
      '#e8b83e',
      '#a8781e',
    )
    line(c, [-1.4, -3, -1.9, 0.6], 0.6, '#fbe49a', false)
    line(c, [-4.8, 3.3, 4.8, 3.3], 1, '#c8922a')
  },
  // Boyoz: kat kat açılmış yuvarlak hamur
  izmir: (c) => {
    ell(c, 0, 0.2, 5.1, 4.3, '#e4a646', '#a86a20')
    c.beginPath()
    for (let a = 0; a < Math.PI * 4.6; a += 0.35) {
      const r = 0.4 + a * 0.24
      c.lineTo(Math.cos(a) * r * 1.15 - 0.2, Math.sin(a) * r + 0.1)
    }
    c.strokeStyle = '#8a5218'
    c.lineWidth = 0.45
    c.stroke()
    dab(c, -2, -1.8, 1.3, 0.6, '#ffd88a', -0.5)
  },
  // Tiftik: sarılmış yün yumağı, ucu sarkık
  ankara: (c) => {
    line(c, [3, 3.2, 5.4, 4.2, 4.2, 5.4], 0.6, '#f8f4ec')
    ell(c, 0, 0, 4.8, 4.6, '#f8f4ec', '#d0c6b8')
    c.strokeStyle = '#b0a492'
    c.lineWidth = 0.4
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.ellipse(0, 0, 4.4, 1.4 + i * 1.1, -0.6, 3.5, 6)
      c.stroke()
      c.beginPath()
      c.ellipse(0, 0, 4.2, 1.2 + i * 1.1, 0.8, 0.4, 2.8)
      c.stroke()
    }
  },
  // Telkari: gümüş tel işi, ortasında firuze
  mardin: (c) => {
    line(c, [0, -5.2, 5, 0, 0, 5.2, -5, 0, 0, -5.2], 1, '#e6ebf2')
    for (const k of [-1, 1]) {
      c.beginPath()
      c.arc(k * 2.3, 0, 1.2, 0, TAU)
      c.moveTo(1.2, k * 2.5)
      c.arc(0, k * 2.5, 1.2, 0, TAU)
      c.strokeStyle = INK
      c.lineWidth = 1
      c.stroke()
      c.strokeStyle = '#c4ccd8'
      c.lineWidth = 0.45
      c.stroke()
    }
    ell(c, 0, 0, 1.3, 1.3, '#7fd0e0', '#4a9ab0')
  },
  // Kayısı: turuncu, yanağı kızarmış, yapraklı
  malatya: (c) => {
    line(c, [0, -3.4, 0.6, -5.4], 0.7, '#5a3a1e')
    poly(c, [0.6, -4.6, 3.2, -6, 4.2, -4, 1.8, -3.6], '#4f9a3a', '#34702a')
    ell(c, 0, 0.8, 4.7, 4.4, '#f6a034', '#d9741a')
    dab(c, 2, 1.8, 1.7, 1.5, 'rgba(232,90,50,0.5)')
    line(c, [0.2, -3.2, -0.8, 0.6, 0, 4.6], 0.4, '#b85a14', false)
    dab(c, -2.2, -1, 1, 0.6, '#ffd27a', -0.6)
  },
  // Leblebi: bir avuç sarı nohut
  corum: (c) => {
    for (const [x, y] of [[-3, 2.6], [0.2, 3], [3.2, 2.4], [-1.6, -0.2], [1.8, -0.4], [0, -3]] as const) {
      ell(c, x, y, 1.9, 1.75, '#f2e2b4', '#cdb37a')
      dab(c, x + 0.5, y + 0.3, 0.35, 0.3, '#a88a52')
    }
  },
  // Fındık: sivri dipli kabuk, açık renk tabla, yeşil çanak
  ordu: (c) => {
    shape(
      c,
      () => {
        c.moveTo(-4.2, -1)
        c.quadraticCurveTo(-4.6, 3.8, 0, 5.4)
        c.quadraticCurveTo(4.6, 3.8, 4.2, -1)
        c.quadraticCurveTo(0, -2.6, -4.2, -1)
      },
      '#b06e2e',
      '#7a4418',
    )
    dab(c, -1.8, 1, 0.8, 1.6, '#d89a5a', 0.3)
    poly(c, [-4.8, -0.4, -4, -3.6, -2.2, -2.2, -1, -5, 0.6, -2.6, 2.4, -4.6, 3, -2.2, 4.8, -3, 4.6, -0.4, 0, -1.4], '#5a9a3a', '#3a6a24')
  },
  // Kangal rozeti: altın madalya, ortasında kara maskeli köpek
  sivas: (c) => {
    poly(c, [-2.4, 2.6, -3.4, 5.8, -1.6, 5, -0.4, 5.8, 0, 3], '#c8302a')
    poly(c, [2.4, 2.6, 3.4, 5.8, 1.6, 5, 0.4, 5.8, 0, 3], '#a82420')
    ell(c, 0, -0.8, 4.7, 4.7, '#e0aa44', '#a87a22')
    ell(c, 0, -0.8, 3.2, 3.2, '#f0dcae')
    dab(c, -2, -2.6, 0.9, 1.3, '#3a2e28', 0.4)
    dab(c, 2, -2.6, 0.9, 1.3, '#3a2e28', -0.4)
    dab(c, 0, 0.3, 1.5, 1.1, '#3a2e28')
    dab(c, -1.1, -1.5, 0.4, 0.4, INK)
    dab(c, 1.1, -1.5, 0.4, 0.4, INK)
  },
  // Sütlaç: toprak kâsede, üstü fırında kızarmış, fındıklı
  trabzon: (c) => {
    shape(
      c,
      () => {
        c.moveTo(-5.2, -0.6)
        c.lineTo(5.2, -0.6)
        c.quadraticCurveTo(4.8, 4.8, 0, 4.8)
        c.quadraticCurveTo(-4.8, 4.8, -5.2, -0.6)
      },
      '#a8602e',
      '#7a4220',
    )
    ell(c, 0, -0.8, 5.1, 2, '#f6ecd8')
    dab(c, 0.4, -0.9, 3.2, 1.1, '#c88a4a')
    dab(c, -1, -1.2, 0.7, 0.55, '#7a4a22')
    dab(c, 1.4, -0.7, 0.7, 0.55, '#7a4a22')
  },
  // Meyve sabunu: hasır sepette elma, armut ve yeşil sabun
  edirne: (c) => {
    line(c, [-2.4, -3.4, -2, -4.8], 0.5, '#3e7a30')
    line(c, [2.6, -3.8, 3, -5.2], 0.5, '#3e7a30')
    ell(c, -2.4, -0.8, 2.7, 2.6, '#e24a48', '#b02e30')
    ell(c, 2.6, -1, 2.4, 2.8, '#f2c14e', '#c8922a')
    ell(c, 0.2, 0.4, 2.1, 2, '#6aa84a', '#3e7a30')
    dab(c, -3.2, -1.8, 0.7, 0.5, '#fff0d0', -0.6)
    poly(c, [-5.4, 1.2, 5.4, 1.2, 4.2, 5, -4.2, 5], '#b07a40', '#74481e')
    line(c, [-4.8, 2.6, 4.8, 2.6], 0.35, '#74481e', false)
    for (const x of [-2.6, 0, 2.6]) line(c, [x, 1.4, x * 0.85, 4.8], 0.35, '#74481e', false)
  },
  // Kestane şekeri: parlak şuruplu kestane, kıvrımlı kâğıt kapta
  bursa: (c) => {
    shape(
      c,
      () => {
        c.moveTo(0, -5.2)
        c.quadraticCurveTo(4.8, -3.4, 4.2, 0.8)
        c.quadraticCurveTo(3.6, 3.2, 0, 3.2)
        c.quadraticCurveTo(-3.6, 3.2, -4.2, 0.8)
        c.quadraticCurveTo(-4.8, -3.4, 0, -5.2)
      },
      '#9a5428',
      '#5a2e14',
    )
    dab(c, -1.8, -2, 1.5, 0.8, '#e0a868', -0.7)
    poly(c, [-5.4, 1.4, -3.6, 2.2, -1.8, 1.4, 0, 2.2, 1.8, 1.4, 3.6, 2.2, 5.4, 1.4, 4, 5, -4, 5], '#f6ecd8', '#d0c4a8')
    for (const x of [-2.4, 0, 2.4]) line(c, [x, 2.6, x * 0.8, 4.8], 0.3, '#b8aa8a', false)
  },
  // Finike portakalı: dalında, iki yaprakla
  antalya: (c) => {
    line(c, [0, -3.2, 0.4, -5.4], 0.7, '#6a4a2e')
    poly(c, [0.2, -4.4, -2.6, -6, -4.6, -4.2, -1.8, -3.4], '#4e9a3a', '#2e6a24')
    poly(c, [0.6, -4.4, 3, -5.8, 4.4, -4, 2.2, -3.4], '#5aa844', '#2e6a24')
    ell(c, 0, 1, 4.7, 4.4, '#f6922e', '#c8641a')
    dab(c, -2, -1, 1.3, 0.8, '#ffc878', -0.6)
    for (const [x, y] of [[1.4, 0.2], [-0.6, 2.4], [2.4, 2.6], [0.6, 3.8]] as const) dab(c, x, y, 0.25, 0.25, '#c8641a')
  },
  // İsot: ipe dizili koyu kırmızı biberler
  sanliurfa: (c) => {
    line(c, [-5.4, -4.8, 5.4, -4.8], 0.6, '#c8b48a')
    for (const x of [-3.5, 0, 3.5]) {
      line(c, [x, -4.6, x, -3.2], 0.6, '#4e7a2e')
      shape(
        c,
        () => {
          c.moveTo(x - 1.5, -3)
          c.lineTo(x + 1.5, -3)
          c.quadraticCurveTo(x + 1.9, 1.6, x + 0.5, 5.2)
          c.quadraticCurveTo(x - 1.7, 2, x - 1.5, -3)
        },
        '#b8261e',
        '#6e1414',
      )
      line(c, [x - 0.6, -2, x - 0.5, 0.8], 0.4, '#f06a50', false)
    }
  },
  // Otlu peynir: yeşil otlu beyaz kalıp, tahta tabakta
  van: (c) => {
    poly(c, [-5.6, 3, 5.6, 3, 4.6, 5.2, -4.6, 5.2], '#a8703a', '#74481e')
    poly(c, [-4.4, 3, -4.4, -1.6, -2.6, -4, 4.6, -4, 4.6, 0.8, 3, 3], '#f8f4e8', '#d8d0bc')
    line(c, [-4.4, -1.6, 3, -1.6, 4.6, -4], 0.3, '#b8b09c', false)
    line(c, [3, -1.6, 3, 3], 0.3, '#b8b09c', false)
    for (const [x, y, r] of [[-2.8, 0, 0.4], [-0.8, 1.6, -0.5], [1.2, -0.2, 0.9], [-1.6, -2.8, 0.2], [1.6, -3, -0.6], [0.4, 0.6, 1.4]] as const) dab(c, x, y, 0.75, 0.3, '#4e8a3a', r)
  },
  // Oltu taşı tespih: siyah parlak taneler, gümüş püskül
  erzurum: (c) => {
    line(c, [0, 2.6, 0, 3.8], 0.5, '#c8ccd8')
    poly(c, [-1.1, 3.6, 1.1, 3.6, 1.7, 6, -1.7, 6], '#d4d8e2', '#8a8e9a')
    for (let i = 0; i < 11; i++) {
      const an = (i / 11) * TAU + Math.PI / 2
      const bx = Math.cos(an) * 4.2
      const by = -1.2 + Math.sin(an) * 3.7
      ell(c, bx, by, 1.15, 1.15, '#3e3a4e')
      dab(c, bx - 0.35, by - 0.4, 0.35, 0.3, '#a8a4c0')
    }
  },
  // Misket elması: küçük, sarı kabuğunun güneş gören yanı çizgi çizgi al; kısa sap, tek yaprak
  amasya: (c) => {
    const body = () => {
      c.moveTo(0, -2.7)
      c.bezierCurveTo(3, -4.7, 5.7, -1.8, 4.8, 1.5)
      c.bezierCurveTo(4, 4.5, 1.3, 5.2, 0, 4.3)
      c.bezierCurveTo(-1.3, 5.2, -4, 4.5, -4.8, 1.5)
      c.bezierCurveTo(-5.7, -1.8, -3, -4.7, 0, -2.7)
    }
    line(c, [0.1, -2.4, 0.4, -4.3, 1.3, -5.6], 0.7, '#6a4a2a')
    shape(
      c,
      () => {
        c.moveTo(0.8, -4.3)
        c.quadraticCurveTo(2.7, -6.9, 5.3, -5.3)
        c.quadraticCurveTo(3.5, -3.1, 0.8, -4.3)
      },
      '#6cb044',
      '#3e7a2a',
    )
    line(c, [1.5, -4.5, 4.2, -5.1], 0.25, '#3e7a2a', false)
    shape(c, body, '#f2d460', '#d0a030')
    if (!halo) {
      // al yanak kabuğun içinde kalır
      c.save()
      c.beginPath()
      body()
      c.clip()
      dab(c, 3.9, 1.2, 3.2, 5, '#e6553c', 0.18)
      dab(c, 5, 2.8, 2.2, 3, '#c8342c', 0.25)
      // misketin alı çizgi çizgi yayılır
      for (const [x, y, h] of [[0.5, -0.4, 1.5], [-0.3, 1.9, 1.1], [0.9, 2.9, 1], [-1.1, -0.2, 0.8]] as const) dab(c, x, y, 0.22, h, '#e6553c', 0.1)
      for (const [x, y] of [[-2.6, 1.6], [-1.6, 3], [-3.2, -0.2], [-0.9, 0.2]] as const) dab(c, x, y, 0.2, 0.2, '#fff4c0')
      c.restore()
    }
    line(c, [-1.3, -2.5, 0, -2, 1.3, -2.6], 0.35, '#a87a1e', false)
    dab(c, -2.6, -1.3, 0.7, 1.4, '#fff8d8', 0.5)
    dab(c, -3.1, 0.9, 0.3, 0.45, '#fff8d8', 0.3)
  },
  // Bodrum süngeri: yumru yumru, gözenekli altın sarısı deniz süngeri; dibinde bir denizyıldızı
  mugla: (c) => {
    puff(c, -1.6, -2.4, 1.9, 1.3, 6, 1.2, '#f0cc6c', '#c89c3e')
    puff(c, 0.5, 0.5, 3.5, 2.8, 9, 1.75, '#f0cc6c', '#c89c3e')
    // gözenekler: koyu oyuk, altında ışık alan dudak
    for (const [x, y, r] of [[-1.8, -0.4, 1.05], [1.6, -1.6, 0.9], [2.9, 1.3, 0.95], [0.3, 2, 0.8], [-2.1, -2.8, 0.6]] as const) {
      dab(c, x + 0.15, y + 0.25, r, r * 0.85, '#fff0b4')
      dab(c, x, y, r, r * 0.8, '#a8782a')
      dab(c, x - 0.15, y - 0.12, r * 0.55, r * 0.42, '#6e4a18')
    }
    for (const [x, y] of [[-0.2, -1.9], [3.6, -0.6], [-3, 1.6], [1.4, 0.3], [-0.9, 3.4]] as const) dab(c, x, y, 0.28, 0.24, '#a8782a')
    dab(c, -3.1, -1.2, 0.9, 0.45, '#fff6cc', -0.6)
    // denizyıldızı
    shape(
      c,
      () => {
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU - 1.2
          const r = i % 2 ? 0.95 : 2.3
          c.lineTo(-3.5 + Math.cos(a) * r, 3.5 + Math.sin(a) * r)
        }
      },
      '#f2764c',
      '#c4502e',
    )
    dab(c, -3.5, 3.5, 0.35, 0.35, '#ffd0a8')
  },
  // Kopuz: armut gövdeli, uzun saplı ozan sazı
  bayburt: (c) => {
    line(c, [-0.6, 0.6, 4.4, -4.4], 1.1, '#7a4a24')
    line(c, [3.6, -4.8, 5.2, -3.4], 1, '#3a2a20')
    ell(c, -1.8, 1.9, 3.7, 3, '#b0703e', '#7a4a24', -0.78)
    dab(c, -1.4, 1.5, 0.9, 0.9, '#2a2220')
    line(c, [-3.2, 3.4, 4, -3.8], 0.25, '#f0e2c0', false)
  },
  // Mantı: mavi çini tabakta minik bohçalar, üstünde yoğurt ve pul biberli tereyağı
  kayseri: (c) => {
    ell(c, 0, 2.4, 5.8, 2.6, '#f4f6fa', '#b8c4d8')
    line(c, [-4.4, 2.6, -2, 4, 2, 4, 4.4, 2.6], 0.45, '#3a6ab8', false)
    for (const [x, y] of [[-3, 0.4], [3, 0.4], [-1.4, -0.6], [1.6, -0.6], [0, 1]] as const) {
      shape(
        c,
        () => {
          c.moveTo(x - 1.5, y + 1)
          c.quadraticCurveTo(x - 1.7, y - 1, x, y - 1.8)
          c.quadraticCurveTo(x + 1.7, y - 1, x + 1.5, y + 1)
          c.closePath()
        },
        '#f6e2b8',
        '#d6b47e',
      )
    }
    shape(
      c,
      () => {
        c.moveTo(-3.6, -0.4)
        c.quadraticCurveTo(0, -3.8, 3.6, -0.4)
        c.quadraticCurveTo(2.4, 0.6, 1.4, 0)
        c.quadraticCurveTo(0, 1.2, -1.2, 0.2)
        c.quadraticCurveTo(-2.6, 0.8, -3.6, -0.4)
      },
      '#fbfaf2',
      '#d4d8d0',
    )
    line(c, [-2.6, -1, -0.8, -2, 0.8, -1.2, 2.6, -1.8], 0.5, '#d63a1e', false)
    for (const [x, y] of [[-1.6, -1.6], [1.6, -1], [0, -2.4]] as const) dab(c, x, y, 0.3, 0.25, '#a8201a')
  },
  // Künefe: tel kadayıf dilimi, üstü fıstıklı, şerbeti parıldar
  hatay: (c) => {
    shape(
      c,
      () => {
        c.moveTo(-5, 0.2)
        c.lineTo(5.2, -2.2)
        c.lineTo(5.2, 1.2)
        c.lineTo(-5, 4.2)
        c.closePath()
      },
      '#e8862a',
      '#b45a18',
    )
    line(c, [-4.6, 2.2, 5, -0.6], 0.5, '#fff0c0', false)
    shape(
      c,
      () => {
        c.moveTo(-5, 0.2)
        c.lineTo(5.2, -2.2)
        c.quadraticCurveTo(4.6, -5.6, 1.6, -5.4)
        c.closePath()
      },
      '#f2a43a',
      '#c8761e',
    )
    for (const [x, y] of [[0.4, -2.2], [2.6, -3.4], [3.2, -1.8], [-1.6, -1]] as const) dab(c, x, y, 0.6, 0.4, '#6aa840')
    dab(c, 1.8, -4.2, 1.2, 0.45, '#fff6d0', -0.3)
    for (const [x, y] of [[-3, 2.6], [0, 1.8], [3, 1]] as const) line(c, [x, y, x + 0.8, y - 0.6, x + 1.6, y - 0.2], 0.3, '#b45a18', false)
  },
  // Lületaşı: beyaz, oymalı lüle; kehribar ağızlık
  eskisehir: (c) => {
    line(c, [-1, 1.4, 4.8, -2.4], 1.4, '#c8862a')
    line(c, [3.6, -1.6, 5.2, -2.6], 1.4, '#7a4a20')
    shape(
      c,
      () => {
        c.moveTo(-5, -3.6)
        c.lineTo(-0.6, -3.6)
        c.quadraticCurveTo(-0.2, 2.6, -2.4, 3.8)
        c.quadraticCurveTo(-5.6, 3.6, -5, -3.6)
      },
      '#f6f0e2',
      '#cfc4ac',
    )
    ell(c, -2.8, -3.6, 2.2, 0.8, '#5a3a24')
    line(c, [-4.4, -1.6, -3.4, -0.6, -2.4, -1.6, -1.4, -0.6], 0.35, '#b8a888', false)
    line(c, [-4, 1, -3, 1.8, -2, 1], 0.35, '#b8a888', false)
    dab(c, -4, -2.4, 0.4, 1.2, '#ffffff')
  },
  // Çiğ Köfte: kıvırcık marul yaprağında elle sıkılmış iki parmak izli çiğ köfte, yanında limon dilimi
  adiyaman: (c) => {
    // marul yaprağı: dalgalı kenarlı geniş yaprak, ortasında açık damar
    shape(
      c,
      () => {
        c.moveTo(-7, 2.6)
        c.quadraticCurveTo(-7.6, -1.6, -4.6, -3.6)
        c.quadraticCurveTo(-3.6, -5.2, -1.6, -4.4)
        c.quadraticCurveTo(0.4, -6, 2.4, -4.6)
        c.quadraticCurveTo(4.6, -5.4, 5.6, -3.2)
        c.quadraticCurveTo(7.8, -2, 7, 1)
        c.quadraticCurveTo(7.4, 3.4, 5, 4.4)
        c.quadraticCurveTo(0, 6.4, -4.6, 5)
        c.quadraticCurveTo(-7.6, 4.6, -7, 2.6)
      },
      '#7cc04a',
      '#4a8a2e',
    )
    dab(c, -3.6, -2.6, 2.4, 0.9, 'rgba(200,240,150,0.7)', -0.3)
    line(c, [-5.8, 3.6, -1, 1.4, 5.4, -1.8], 0.45, '#c8eea0', false)
    // iki sıkım: uzun, yassı, üstünde parmak oyukları; isotlu koyu kızıl
    for (const [x, y, rot] of [[-2.4, 0.4, -0.25], [2.4, 1, 0.2]] as const) {
      ell(c, x, y, 3.4, 1.9, '#b8432c', '#7a2418', rot)
      for (const k of [-1.4, 0, 1.4]) dab(c, x + k * Math.cos(rot), y + 0.5 + k * Math.sin(rot), 0.5, 0.75, 'rgba(110,30,20,0.45)', rot)
      dab(c, x - 1.6, y - 0.9, 1.2, 0.4, 'rgba(255,180,140,0.6)', rot)
      for (const [dx, dy] of [[-0.8, -0.2], [1.2, -0.6], [0.4, 0.8]] as const) dab(c, x + dx, y + dy, 0.22, 0.22, '#e8d4a0')
    }
    // limon dilimi: yarım daire, sarı kabuk, açık dilimler
    shape(
      c,
      () => {
        c.moveTo(3.2, -3)
        c.arc(5.6, -3, 2.4, Math.PI, 0)
        c.closePath()
      },
      '#f6e266',
      '#c8a828',
    )
    dab(c, 5.6, -3.7, 1.7, 0.9, '#fff6c0')
    if (!halo) {
      c.strokeStyle = '#e8c840'
      c.lineWidth = 0.3
      c.beginPath()
      for (const a of [-2.3, -1.57, -0.8]) {
        c.moveTo(5.6, -3)
        c.lineTo(5.6 + Math.cos(a) * 1.9, -3 + Math.sin(a) * 1.9)
      }
      c.stroke()
    }
  },
  // Etli Ekmek: taş fırından çıkmış uzun ince pide dilimi, kızarmış kenar, üstü kıymalı, birkaç tereyağı parıltısı
  kastamonu: (c) => {
    // hamur: çapraz uzanan uzun dilim, kabarık kızarmış kenar, uçları yuvarlak
    c.save()
    c.rotate(-0.36)
    shape(
      c,
      () => {
        c.moveTo(-7.6, -2.8)
        c.quadraticCurveTo(-9.6, 0, -7.6, 3)
        c.lineTo(7.6, 3)
        c.quadraticCurveTo(9.6, 0, 7.6, -2.8)
        c.closePath()
      },
      '#e6aa5c',
      '#a8662a',
    )
    dab(c, -3.6, -2.1, 3.8, 0.6, 'rgba(255,228,170,0.85)')
    // kıymalı iç: kızıl kahve dolgu, tane tane et, yeşil biber
    shape(
      c,
      () => {
        c.moveTo(-6.8, -1.4)
        c.lineTo(6.8, -1.4)
        c.quadraticCurveTo(7.8, 0.3, 6.8, 1.8)
        c.lineTo(-6.8, 1.8)
        c.quadraticCurveTo(-7.8, 0.3, -6.8, -1.4)
      },
      '#a8482a',
      '#6e2a18',
    )
    for (let i = 0; i < 9; i++) dab(c, -6 + i * 1.5, -0.5 + (i % 3) * 0.75, 0.62, 0.45, i % 3 === 1 ? '#6a2414' : '#c8603a')
    for (const [x, y] of [[-4.4, 0.9], [0.6, -0.4], [4.6, 0.9]] as const) dab(c, x, y, 0.55, 0.32, '#7ab040')
    for (const x of [-2.4, 2.8]) dab(c, x, -0.9, 0.7, 0.24, 'rgba(255,240,200,0.85)')
    // kenardaki fırın izi: kızarmış benekler
    for (const x of [-5.6, -1.6, 3.4, 6.2]) dab(c, x, 2.5, 0.55, 0.26, '#8a4a1e')
    c.restore()
  },
  // Çini Tabak: beyaz sırlı yuvarlak tabak, kobalt kenar şeridi, firuze iç halka; ortada kırmızı lale, iki yaprak
  kutahya: (c) => {
    ell(c, 0, 0, 7.4, 7, '#f6f2e8', '#c8c4c8')
    if (halo) return
    // kenar şeridi: kobalt halka, üstünde beyaz benekler
    c.lineWidth = 1.5
    c.strokeStyle = '#2f62b0'
    c.beginPath()
    c.ellipse(0, 0, 6.1, 5.75, 0, 0, TAU)
    c.stroke()
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU
      dab(c, Math.cos(a) * 6.1, Math.sin(a) * 5.75, 0.38, 0.38, '#f6f2e8')
    }
    c.lineWidth = 0.55
    c.strokeStyle = '#3aa6b4'
    c.beginPath()
    c.ellipse(0, 0.1, 4.3, 4, 0, 0, TAU)
    c.stroke()
    // lale: ince eğri sap, iki uzun yaprak, üç taç yapraklı kırmızı çiçek
    line(c, [0, 3.4, 0.2, 1, -0.2, -1.2], 0.45, '#3e8a4a', false)
    shape(c, () => {
      c.moveTo(0, 3.2)
      c.quadraticCurveTo(-3.2, 1.8, -2.6, -0.6)
      c.quadraticCurveTo(-1.2, 1.2, 0, 3.2)
    }, '#4a9a52')
    shape(c, () => {
      c.moveTo(0.2, 3.2)
      c.quadraticCurveTo(3, 2.2, 2.8, 0.2)
      c.quadraticCurveTo(1.4, 1.6, 0.2, 3.2)
    }, '#3e8a4a')
    shape(c, () => {
      c.moveTo(-1.6, -1.6)
      c.quadraticCurveTo(-2, -3.6, -1.1, -4.4)
      c.lineTo(-0.5, -3)
      c.lineTo(0, -4.8)
      c.lineTo(0.5, -3)
      c.lineTo(1.1, -4.4)
      c.quadraticCurveTo(2, -3.6, 1.6, -1.6)
      c.quadraticCurveTo(0, -0.6, -1.6, -1.6)
    }, '#d8402e', '#9a2a1e')
    dab(c, -0.8, -2.8, 0.4, 0.9, 'rgba(255,220,200,0.7)')
    // sır parıltısı: sol üstte
    dab(c, -4.2, -3.8, 1.6, 0.7, 'rgba(255,255,255,0.85)', -0.7)
    dab(c, -5.4, -1.6, 0.4, 0.9, 'rgba(255,255,255,0.6)', -0.3)
  },
  // Bafra Pidesi: uzun, ince, kapalı pide; kızarmış kabuk, üstünde boydan boya yarık ve içinden görünen kıymalı iç, uçlar burgulu
  samsun: (c) => {
    c.save()
    c.rotate(-0.34)
    shape(
      c,
      () => {
        c.moveTo(-9.4, 0)
        c.quadraticCurveTo(-7, -3, 0, -3.1)
        c.quadraticCurveTo(7, -3, 9.4, 0)
        c.quadraticCurveTo(7, 2.9, 0, 3)
        c.quadraticCurveTo(-7, 2.9, -9.4, 0)
      },
      '#e2a858',
      '#a8662a',
    )
    if (!halo) {
      // üst yarık: içten koyu kızıl kıyma görünür
      shape(c, () => {
        c.moveTo(-5.6, -0.4)
        c.quadraticCurveTo(0, -1.6, 5.6, -0.4)
        c.quadraticCurveTo(0, 0.6, -5.6, -0.4)
      }, '#9a3e24')
      for (const x of [-3.4, -0.6, 2.2, 4.4]) dab(c, x, -0.55 - Math.cos(x / 4) * 0.25, 0.5, 0.32, '#c8603a')
      // kabuk: ışıkta tereyağı parıltısı, uçlarda burgu izleri, susamsız kızarık benekler
      dab(c, -3.8, -2, 3.4, 0.55, 'rgba(255,232,176,0.85)')
      dab(c, 3, -1.9, 1.6, 0.4, 'rgba(255,232,176,0.6)')
      for (const k of [-1, 1]) {
        line(c, [k * 7.4, -1.4, k * 8.2, 0.2, k * 7.6, 1.6], 0.4, '#a8662a', false)
        line(c, [k * 6.4, -2, k * 7, 0, k * 6.6, 2], 0.35, '#b8763a', false)
      }
      for (const [x, y] of [[-6, 1.8], [-1.6, 2.2], [3.6, 2], [6.6, 1.2]] as const) dab(c, x, y, 0.6, 0.28, '#9a5420')
    }
    c.restore()
  },
  // Gül reçeli kavanozu: camın ardında koyu pembe reçel ve yüzen gül yaprakları; ağzı beyaz-pembe kareli bez kapakla
  // örtülü, boynunda kurdele fiyonk
  isparta: (c) => {
    // cam gövde: yuvarlak omuzlu, düz dipli
    shape(
      c,
      () => {
        c.moveTo(-4.4, -3.8)
        c.quadraticCurveTo(-6.4, -3.4, -6.4, -0.6)
        c.lineTo(-6.4, 5.2)
        c.quadraticCurveTo(-6.4, 7, -4.6, 7)
        c.lineTo(4.6, 7)
        c.quadraticCurveTo(6.4, 7, 6.4, 5.2)
        c.lineTo(6.4, -0.6)
        c.quadraticCurveTo(6.4, -3.4, 4.4, -3.8)
        c.closePath()
      },
      '#e0e8ec',
      '#a8b4c4',
    )
    if (!halo) {
      // reçel: camın içinde, üst yüzü açık parlak
      blob(c, () => {
        c.moveTo(-5.6, -1.2)
        c.lineTo(-5.6, 5)
        c.quadraticCurveTo(-5.6, 6.2, -4.4, 6.2)
        c.lineTo(4.4, 6.2)
        c.quadraticCurveTo(5.6, 6.2, 5.6, 5)
        c.lineTo(5.6, -1.2)
        c.quadraticCurveTo(0, -0.4, -5.6, -1.2)
      }, '#d43c66', shade('#8e1c3e'))
      dab(c, 0, -0.9, 5.2, 0.6, '#f07a98')
      // yüzen gül yaprakları
      for (const [x, y, r] of [[-2.6, 2, 0.5], [1.8, 3.8, -0.4], [3, 0.8, 0.9], [-1, 4.8, 0.2]] as const) dab(c, x, y, 1.1, 0.6, '#f49ab2', r)
    }
    // bez kapak: ağzın üstünde kabarık, kenarları dalgalı sarkar
    shape(
      c,
      () => {
        c.moveTo(-6.2, -2.6)
        c.quadraticCurveTo(-6.6, -7, 0, -7.4)
        c.quadraticCurveTo(6.6, -7, 6.2, -2.6)
        c.quadraticCurveTo(5, -1.6, 4, -2.6)
        c.quadraticCurveTo(3, -1.4, 1.6, -2.4)
        c.quadraticCurveTo(0, -1.2, -1.6, -2.4)
        c.quadraticCurveTo(-3, -1.4, -4, -2.6)
        c.quadraticCurveTo(-5, -1.6, -6.2, -2.6)
        c.closePath()
      },
      '#fbf2ea',
      '#d4c0c4',
    )
    if (!halo) {
      // pembe kareler
      for (let k = -2; k <= 2; k++) {
        line(c, [k * 2.4, -7.1 + Math.abs(k) * 0.2, k * 2.6, -2.4], 0.6, 'rgba(232,112,142,0.7)', false)
      }
      line(c, [-6, -4.8, 6, -4.8], 0.6, 'rgba(232,112,142,0.7)', false)
      dab(c, -2.6, -6.2, 2, 0.6, 'rgba(255,255,255,0.8)', -0.15)
    }
    // kurdele: boyunu saran pembe bant ve sağda fiyonk
    line(c, [-5.8, -3.2, 0, -2.6, 5.8, -3.2], 1, '#e05a7c')
    shape(c, () => {
      c.moveTo(4.2, -3)
      c.quadraticCurveTo(7.6, -5.6, 8, -2.6)
      c.quadraticCurveTo(7.4, -0.6, 4.2, -3)
    }, '#e8708e', '#b03c5e')
    shape(c, () => {
      c.moveTo(4.2, -3)
      c.quadraticCurveTo(5.2, 0.4, 7.2, 1.2)
      c.quadraticCurveTo(5.2, 1.6, 4.2, -3)
    }, '#e8708e', '#b03c5e')
    if (!halo) {
      dab(c, 4.3, -3, 0.8, 0.8, '#c84a6c')
      // cam parıltısı: sol yanda uzun ışık
      dab(c, -4.6, 2, 0.6, 2.8, 'rgba(255,255,255,0.75)')
      dab(c, 4.8, 4.6, 0.35, 1.2, 'rgba(255,255,255,0.45)')
    }
  },
  // Maraş dondurması: gofret külahta beyaz salepli dövme dondurma; tepesinden yana doğru sakız gibi uzayan bir kol,
  // üstünde Antep fıstığı kırıkları
  kahramanmaras: (c) => {
    // külah: aşağı sivrilen gofret, kafes deseni
    poly(c, [-4.4, -0.6, 4.4, -0.6, 0.4, 8, -0.4, 8], '#d8a05a', '#9a6a32')
    if (!halo) {
      for (const k of [-2.4, 0, 2.4]) {
        line(c, [-4 + k + 2, -0.4, k * 0.2 + 1.6, 5.6], 0.4, '#a8763c', false)
        line(c, [4 - k - 2, -0.4, -k * 0.2 - 1.6, 5.6], 0.4, '#a8763c', false)
      }
      dab(c, -2.4, 1.4, 0.6, 1.4, 'rgba(255,230,180,0.6)', 0.3)
    }
    // uzayan sakız kolu: dondurmadan sağ yukarı çekilmiş, ucu topuz
    shape(
      c,
      () => {
        c.moveTo(1.6, -4.8)
        c.bezierCurveTo(4, -6.4, 5.2, -8.2, 6.6, -9.6)
        c.quadraticCurveTo(8.6, -10.4, 8.4, -8.2)
        c.bezierCurveTo(7, -6.6, 5.6, -4.4, 3.6, -2.6)
        c.closePath()
      },
      '#fbf6ea',
      '#d6c6b0',
    )
    // dondurma topu: kabarık, kenarı külahın ağzından taşar
    shape(
      c,
      () => {
        c.moveTo(-5.4, -0.4)
        c.quadraticCurveTo(-6.6, -3, -4.4, -4.6)
        c.quadraticCurveTo(-3.6, -7.6, -0.4, -7.2)
        c.quadraticCurveTo(3, -7.6, 4, -4.8)
        c.quadraticCurveTo(6.6, -3, 5.4, -0.4)
        c.quadraticCurveTo(4.4, 0.6, 3, -0.2)
        c.quadraticCurveTo(1.6, 0.8, 0, -0.2)
        c.quadraticCurveTo(-1.6, 0.8, -3, -0.2)
        c.quadraticCurveTo(-4.4, 0.6, -5.4, -0.4)
        c.closePath()
      },
      '#fbf6ea',
      '#d6c6b0',
    )
    if (!halo) {
      // dövülmüş dondurmanın lifli izleri ve ışık
      line(c, [-3.6, -3.4, -1, -4.6, 1.8, -4], 0.35, '#ddd4cc', false)
      line(c, [-2.4, -1.6, 0.4, -2.4, 3.2, -1.8], 0.35, '#ddd4cc', false)
      line(c, [3.2, -4.2, 5.4, -6.6, 7.2, -8.6], 0.3, '#ddd4cc', false)
      dab(c, -2.4, -5.4, 1.6, 0.8, 'rgba(255,255,255,0.95)', -0.3)
      // Antep fıstığı kırıkları
      for (const [x, y, r] of [[-1.6, -6.4, 0.4], [1, -6.6, -0.6], [2.6, -5.4, 0.9], [-3.8, -4, 0.2], [0, -5.2, 1.2], [7.4, -9.4, 0.5]] as const) dab(c, x, y, 0.7, 0.42, '#7aa84a', r)
      dab(c, 1, -6.8, 0.3, 0.2, '#b8d888')
    }
  },
  // Mesir Macunu: iki ucu bükülmüş pembe-sarı çizgili kâğıda sarılı mesir, önünde açılmış kâğıtta kehribar renkli macun
  manisa: (c) => {
    // sarılı paket: arkada, hafif yatık
    c.save()
    c.translate(1.4, -2.2)
    c.rotate(-0.3)
    poly(c, [-3.2, -1.6, -6.4, -3.2, -5.8, 0, -6.4, 3.2, -3.2, 1.6], '#f4a8c0', '#c4688a')
    poly(c, [3.2, -1.6, 6.4, -3.2, 5.8, 0, 6.4, 3.2, 3.2, 1.6], '#f4a8c0', '#c4688a')
    shape(c, () => c.roundRect(-3.6, -2.4, 7.2, 4.8, 1.6), '#f8c8d6', '#c4688a')
    if (!halo) {
      for (const x of [-1.8, 0.6, 3]) line(c, [x, -2.2, x - 1, 2.2], 0.7, 'rgba(240,196,70,0.85)', false)
      dab(c, -1.6, -1.4, 1.4, 0.45, 'rgba(255,255,255,0.75)')
    }
    c.restore()
    // açılmış kâğıt ve kehribar macun
    poly(c, [-6, 3.6, -0.6, 1.6, 4.6, 3.4, -1, 6], '#fff0c4', '#d0b070')
    shape(
      c,
      () => {
        c.moveTo(-4, 3.6)
        c.quadraticCurveTo(-3.6, 0.6, -0.6, 0.8)
        c.quadraticCurveTo(2.6, 0.8, 2.6, 3.4)
        c.quadraticCurveTo(-0.6, 5.2, -4, 3.6)
        c.closePath()
      },
      '#d88a2a',
      '#94501a',
    )
    if (!halo) {
      dab(c, -2.2, 1.9, 1.2, 0.5, 'rgba(255,220,140,0.9)', -0.2)
      dab(c, -1.3, 1.6, 0.35, 0.25, '#ffffff')
      dab(c, 0.8, 3.4, 0.5, 0.3, 'rgba(120,60,20,0.5)')
    }
  },
  // Bolu Çikolatası: altın yaldızlı kâğıda sarılı çikolata tableti, ortasında kırmızı etiket; sağ üst köşesi açılmış,
  // içinden kare kare kahverengi çikolata görünür
  bolu: (c) => {
    c.save()
    c.rotate(-0.22)
    // çikolata (açık köşede görünür)
    shape(c, () => c.roundRect(-6, -4, 12, 8, 1), '#6a3a22', '#3e2014')
    if (!halo) {
      for (const x of [2, 4]) line(c, [x, -4, x, 1], 0.35, '#3e2014', false)
      line(c, [0, -1.6, 6, -1.6], 0.35, '#3e2014', false)
      dab(c, 3, -3, 0.8, 0.3, 'rgba(255,210,170,0.4)')
    }
    // yaldız: sağ üst köşesi geri katlanmış
    poly(c, [-6, -4, -0.5, -4, 6, 1, 6, 4, -6, 4], '#e8c060', '#a8802c')
    if (!halo) {
      for (const [x, y] of [[-4.6, -2.6], [-2.4, 2.6], [3.4, 2.4], [-0.6, -2.8]] as const) dab(c, x, y, 0.9, 0.35, 'rgba(255,246,200,0.8)', 0.4)
      line(c, [-5.4, -3.4, -1, -3.4], 0.4, 'rgba(255,250,220,0.95)', false)
    }
    // geri katlanan yaldız kulağı
    poly(c, [-0.5, -4, 6, 1, 1.2, 2.3], '#f4d880', '#b08a34')
    // kırmızı etiket ve altın şerit
    shape(c, () => c.roundRect(-3.6, -4.1, 3.4, 8.2, 0.4), '#c4362e', '#86221e')
    if (!halo) {
      line(c, [-3.4, -1, -0.4, -1], 0.35, '#f0c860', false)
      line(c, [-3.4, 1, -0.4, 1], 0.35, '#f0c860', false)
      dab(c, -1.9, 0, 0.6, 0.6, '#f0c860')
    }
    c.restore()
  },
  // Kemaliye Dut Pestili: rulo yapılmış koyu mor-kahve dut pestili; sağ ucunda sarmal kıvrım, üstünde ceviz içleri
  erzincan: (c) => {
    // rulo gövdesi
    shape(c, () => c.roundRect(-6.4, -2.6, 10.4, 6.6, 3.3), '#6a2a3c', '#3e1424')
    if (!halo) {
      // pestilin ince katman çizgileri ve parıltı
      line(c, [-5, -0.6, 2.6, -0.8], 0.3, 'rgba(160,80,100,0.6)', false)
      line(c, [-5.4, 2, 2.6, 1.8], 0.3, 'rgba(40,10,20,0.4)', false)
      dab(c, -2.6, -1.6, 2.6, 0.5, 'rgba(255,200,210,0.4)')
    }
    // uç: sarmal kıvrım
    ell(c, 4, 0.7, 2.4, 3.3, '#7e3448', '#4a1a2c')
    if (!halo) {
      c.beginPath()
      for (let a = 0; a < Math.PI * 5; a += 0.3) {
        const r = (a / (Math.PI * 5)) * 1
        const x = 4 + Math.cos(a) * r * 2
        const y = 0.7 + Math.sin(a) * r * 2.8
        if (a === 0) c.moveTo(x, y)
        else c.lineTo(x, y)
      }
      c.strokeStyle = '#3e1424'
      c.lineWidth = 0.4
      c.stroke()
    }
    // ceviz içleri
    for (const [x, y, r] of [[-3.6, -2.8, -0.3], [0.4, -3, 0.4]] as const) {
      c.save()
      c.translate(x, y)
      c.rotate(r)
      shape(
        c,
        () => {
          c.moveTo(-1.6, 0.6)
          c.quadraticCurveTo(-1.9, -1.4, -0.4, -1.2)
          c.quadraticCurveTo(0, -1.8, 0.6, -1.2)
          c.quadraticCurveTo(1.9, -1.2, 1.6, 0.6)
          c.quadraticCurveTo(0, 1.2, -1.6, 0.6)
          c.closePath()
        },
        '#c8945a',
        '#86582c',
      )
      if (!halo) {
        line(c, [0, -1.2, 0, 0.8], 0.3, '#86582c', false)
        dab(c, -0.8, -0.6, 0.4, 0.25, 'rgba(255,236,200,0.8)')
      }
      c.restore()
    }
  },
  // Hayrabolu Tatlısı: beyaz tabakta üç şerbetli peynir tatlısı; kızarmış altın kabuk, şerbet parıltısı, tabakta şerbet gölü
  tekirdag: (c) => {
    ell(c, 0, 3.4, 6.6, 2.4, '#f6f2ea', '#b8b4c4')
    if (!halo) {
      dab(c, 0, 3.2, 5, 1.6, 'rgba(200,196,210,0.35)')
      dab(c, 0.4, 3.4, 4.6, 1.3, 'rgba(232,150,40,0.45)')
      line(c, [-5.8, 2.6, -3.4, 1.5], 0.35, 'rgba(255,255,255,0.9)', false)
    }
    for (const [x, y, r] of [[-3, 1.4, 2.4], [3, 1.4, 2.4], [0, -0.8, 2.6]] as const) {
      ell(c, x, y, r, r * 0.86, '#d88a32', '#8a4a16')
      if (!halo) {
        dab(c, x + 0.3, y + r * 0.35, r * 0.75, r * 0.3, 'rgba(120,56,16,0.35)')
        dab(c, x - r * 0.35, y - r * 0.4, r * 0.45, r * 0.25, 'rgba(255,226,150,0.8)', -0.4)
        dab(c, x - r * 0.5, y - r * 0.15, r * 0.12, r * 0.12, '#ffffff')
      }
    }
    if (!halo) {
      // üstten süzülen şerbet damlası ve fıstık kırığı
      dab(c, 1.6, 0.6, 0.5, 0.7, 'rgba(250,180,60,0.7)')
      for (const [x, y] of [[-0.6, -2.4], [0.8, -2], [-3.4, 0.2], [3.4, 0.4]] as const) dab(c, x, y, 0.35, 0.25, '#7ab04a')
    }
  },
  // Köme: ipe asılı, ikiye katlanmış cevizli pestil; koyu kırmızı-kahve, boğum boğum ceviz şişkinlikleri
  gumushane: (c) => {
    line(c, [-6.4, -4.6, 0, -5.6, 6.4, -4.6], 0.6, '#c8a670')
    const strand = (x: number, len: number, ph: number, col: string, sh: string) =>
      shape(
        c,
        () => {
          const n = 5
          c.moveTo(x - 1.5, -5.4)
          for (let i = 1; i <= n; i++) {
            const y = -5.4 + (len * i) / n
            c.quadraticCurveTo(x - 1.9 - ((i + ph) % 2) * 0.5, y - len / n / 2, x - 1.5, y)
          }
          c.quadraticCurveTo(x, -5.4 + len + 1.8, x + 1.5, -5.4 + len)
          for (let i = n - 1; i >= 0; i--) {
            const y = -5.4 + (len * i) / n
            c.quadraticCurveTo(x + 1.9 + ((i + ph + 1) % 2) * 0.5, y + len / n / 2, x + 1.5, y)
          }
          c.closePath()
        },
        col,
        sh,
      )
    strand(1.8, 10.6, 1, '#6e2a20', '#36120c')
    strand(-1.6, 11.4, 0, '#7e3426', '#3e160e')
    // ipin katlandığı yerde üstten geçen kıvrım
    shape(c, () => c.ellipse(0.1, -5.4, 3.4, 1.2, 0, Math.PI, 0), '#8a3a2a', '#3e160e')
    if (!halo) {
      for (const [x, y] of [[-1.8, -2.4], [-1.4, 0.8], [-1.9, 3.6], [1.6, -1.2], [2, 2]] as const) {
        dab(c, x + 0.3, y + 0.3, 0.9, 0.6, 'rgba(40,10,6,0.35)')
        dab(c, x - 0.3, y - 0.3, 0.6, 0.35, 'rgba(255,180,150,0.45)')
      }
      line(c, [-2.6, -4, -2.7, 4.6], 0.35, 'rgba(255,200,170,0.55)', false)
      line(c, [-2.6, -5.8, 0, -6.4, 2.6, -5.8], 0.3, 'rgba(255,210,180,0.6)', false)
    }
  },
  // Munzur Balı: kırmızı iple bağlı bez kapaklı cam kavanoz; içinde petek parçası ve koyu amber bal, kenarından süzülen damla
  tunceli: (c) => {
    shape(c, () => c.roundRect(-4.6, -3.4, 9.2, 9.6, 2.6), '#f0a42a', '#a05a0c')
    if (!halo) {
      c.save()
      c.beginPath()
      c.roundRect(-4.6, -3.4, 9.2, 9.6, 2.6)
      c.clip()
      // petek: açık altın altıgenler
      c.fillStyle = '#ffd068'
      c.fillRect(-3.6, -1.6, 6, 5.8)
      c.strokeStyle = '#c87a1c'
      c.lineWidth = 0.35
      c.beginPath()
      const hr = 1
      for (let row = 0; row < 4; row++)
        for (let col = 0; col < 4; col++) {
          const cx = -3.2 + col * hr * 1.73 + (row % 2) * hr * 0.87
          const cy = -1 + row * hr * 1.5
          for (let k = 0; k <= 6; k++) {
            const a = Math.PI / 6 + (k * Math.PI) / 3
            if (k === 0) c.moveTo(cx + Math.cos(a) * hr, cy + Math.sin(a) * hr)
            else c.lineTo(cx + Math.cos(a) * hr, cy + Math.sin(a) * hr)
          }
        }
      c.stroke()
      dab(c, 2.6, 4.4, 4, 2, 'rgba(160,80,10,0.35)')
      c.restore()
      // cam parıltısı
      line(c, [-3.6, -1.6, -3.6, 3.8], 0.6, 'rgba(255,250,230,0.75)', false)
      dab(c, 3.2, -1.6, 0.4, 0.8, 'rgba(255,250,230,0.6)')
    }
    // bez kapak ve ip
    shape(
      c,
      () => {
        c.moveTo(-5.2, -3.6)
        c.quadraticCurveTo(0, -7.2, 5.2, -3.6)
        c.lineTo(5.6, -1.8)
        c.lineTo(3.4, -2.4)
        c.lineTo(1, -1.6)
        c.lineTo(-1.4, -2.4)
        c.lineTo(-3.6, -1.6)
        c.lineTo(-5.6, -2.2)
        c.closePath()
      },
      '#ecdcb4',
      '#a08458',
    )
    line(c, [-4.8, -3, 4.8, -3], 0.55, '#c4362e')
    if (!halo) {
      for (const x of [-2.6, 0.2, 2.8]) line(c, [x, -5.2, x + 0.4, -3.4], 0.3, 'rgba(150,120,80,0.6)', false)
      dab(c, -2.2, -5.2, 1.4, 0.4, 'rgba(255,250,236,0.8)')
    }
    // kenardan süzülen bal damlası
    shape(
      c,
      () => {
        c.moveTo(3.6, -1.6)
        c.quadraticCurveTo(4.8, 0.6, 4.4, 1.6)
        c.quadraticCurveTo(3.8, 2.4, 3.4, 1.4)
        c.closePath()
      },
      '#e8961c',
      '#a05a0c',
    )
  },
  // Burdur Ceviz Ezmesi: koyu kahve kalıp, ucundan bir dilim kesilip öne yatırılmış; kesik yüzlerde açık ceviz parçaları,
  // tepesinde yarım ceviz
  burdur: (c) => {
    // kalıp: üst yüz ışıkta, ön yüz gölgede, kesik uç ceviz benekli
    poly(c, [-6.4, -1.4, -4, -3.8, 3.2, -3.8, 0.8, -1.4], '#94583a', '#5a2e1a')
    poly(c, [-6.4, -1.4, 0.8, -1.4, 0.8, 3.6, -6.4, 3.6], '#6a3820', '#3e1e10')
    poly(c, [0.8, -1.4, 3.2, -3.8, 3.2, 1.2, 0.8, 3.6], '#7e4628', '#3e1e10')
    if (!halo) {
      line(c, [-5.8, -1.7, -3.8, -3.4, 2.6, -3.4], 0.4, 'rgba(255,214,170,0.7)', false)
      dab(c, -3, 1.2, 2.6, 1, 'rgba(150,90,60,0.35)')
      for (const [x, y] of [[1.5, -1.6], [2.4, -0.4], [1.4, 1], [2.5, 0.9], [1.8, 2.4]] as const) dab(c, x, y, 0.42, 0.32, '#dcb47e', 0.5)
    }
    // öne yatmış dilim: kesik yüzü bize dönük
    c.save()
    c.translate(4.4, 1.8)
    c.rotate(0.28)
    poly(c, [-1.6, -2.6, 1.6, -3.4, 1.6, 2.2, -1.6, 3], '#7e4628', '#3e1e10')
    poly(c, [1.6, -3.4, 2.4, -3, 2.4, 2.6, 1.6, 2.2], '#5a2e1a')
    if (!halo) for (const [x, y, r] of [[-0.6, -1.6, 0.5], [0.7, -0.6, 0.45], [-0.5, 0.7, 0.5], [0.8, 1.6, 0.4]] as const) {
      dab(c, x, y, r, r * 0.75, '#dcb47e', 0.6)
      dab(c, x - r * 0.3, y - r * 0.25, r * 0.3, r * 0.2, 'rgba(255,240,210,0.8)')
    }
    c.restore()
    // tepede yarım ceviz
    shape(
      c,
      () => {
        c.moveTo(-4.2, -3.2)
        c.quadraticCurveTo(-4.6, -5.6, -2.8, -5.4)
        c.quadraticCurveTo(-2.2, -6.2, -1.4, -5.4)
        c.quadraticCurveTo(0.2, -5.6, -0.2, -3.2)
        c.quadraticCurveTo(-2.2, -2.4, -4.2, -3.2)
        c.closePath()
      },
      '#c8945a',
      '#86582c',
    )
    if (!halo) {
      line(c, [-2.2, -5.4, -2.2, -3], 0.3, '#86582c', false)
      dab(c, -3.2, -4.6, 0.5, 0.3, 'rgba(255,236,200,0.8)')
    }
  },
  // Taşpınar Halısı: ikiye katlanmış küçük halı; kırmızı zemin, lacivert kenar suyu, ortada lacivert-altın göbek, iki ucunda
  // krem püskül, katlanan kat altta görünür
  aksaray: (c) => {
    // alttaki kat
    shape(c, () => c.roundRect(-5.6, -1.6, 11.2, 6, 0.6), '#8a2420', '#54140f')
    if (!halo) for (let x = -5; x < 5.4; x += 1.4) line(c, [x, 4.4, x, 5.8], 0.4, '#f0e2c4', false)
    // üst kat
    shape(c, () => c.roundRect(-5.6, -4.6, 11.2, 7.4, 0.6), '#c4362e', '#7a1c18')
    if (!halo) {
      c.strokeStyle = '#2c3c74'
      c.lineWidth = 0.9
      c.strokeRect(-4.6, -3.6, 9.2, 5.4)
      c.strokeStyle = '#e8b84a'
      c.lineWidth = 0.3
      c.strokeRect(-3.8, -2.8, 7.6, 3.8)
      // göbek: lacivert baklava, altın ve kırmızı iç
      c.beginPath()
      c.moveTo(0, -2.6)
      c.lineTo(2.3, -0.9)
      c.lineTo(0, 0.8)
      c.lineTo(-2.3, -0.9)
      c.closePath()
      c.fillStyle = '#2c3c74'
      c.fill()
      c.beginPath()
      c.moveTo(0, -1.7)
      c.lineTo(1.1, -0.9)
      c.lineTo(0, -0.1)
      c.lineTo(-1.1, -0.9)
      c.closePath()
      c.fillStyle = '#e8b84a'
      c.fill()
      dab(c, 0, -0.9, 0.35, 0.35, '#c4362e')
      // köşe yıldızcıkları
      for (const [x, y] of [[-3, -2], [3, -2], [-3, 0.2], [3, 0.2]] as const) dab(c, x, y, 0.4, 0.4, '#f0e2c4')
      line(c, [-5, -4.2, 5, -4.2], 0.4, 'rgba(255,210,190,0.6)', false)
    }
    // iki uçta püskül
    for (const k of [-1, 1])
      for (let i = 0; i < 4; i++) line(c, [k * 5.6, -3.6 + i * 1.8, k * 6.9, -3.4 + i * 1.8], 0.45, '#f0e2c4')
  },
  // Hakkari Kilimi: rulo yapılmış canlı renkli kilim; kırmızı, sarı, yeşil, lacivert şeritlerde baklava ve zikzak, ucunda sarmal,
  // ortasından yün iple bağlı, öbür ucunda saçak
  hakkari: (c) => {
    c.save()
    c.rotate(-0.12)
    shape(c, () => c.roundRect(-6, -3, 9.6, 6, 1), '#d8322a', '#82180f')
    if (!halo) {
      c.save()
      c.beginPath()
      c.roundRect(-6, -3, 9.6, 6, 1)
      c.clip()
      const bands = ['#d8322a', '#f2b632', '#2e6a9a', '#3c9a4a', '#f2b632', '#d8322a', '#1e2a4a']
      bands.forEach((col, i) => {
        c.fillStyle = col
        c.fillRect(-6 + i * 1.4, -3, 1.4, 6)
      })
      // baklava ve zikzak: açık ve koyu motifler
      for (const [x, col] of [[-4.6, '#f6ead2'], [-1.8, '#f6ead2'], [1, '#1e2a4a']] as const) {
        c.beginPath()
        c.moveTo(x + 0.7, -1.6)
        c.lineTo(x + 1.4, 0)
        c.lineTo(x + 0.7, 1.6)
        c.lineTo(x, 0)
        c.closePath()
        c.fillStyle = col
        c.fill()
      }
      c.strokeStyle = '#f6ead2'
      c.lineWidth = 0.3
      c.beginPath()
      for (let i = 0; i < 7; i++) c.lineTo(-6 + i * 1.6, i % 2 ? -2.4 : -2)
      c.moveTo(-6, 2.2)
      for (let i = 0; i < 7; i++) c.lineTo(-6 + i * 1.6, i % 2 ? 2 : 2.4)
      c.stroke()
      // silindir hacmi: üstte ışık, altta gölge
      c.fillStyle = 'rgba(255,240,220,0.3)'
      c.fillRect(-6, -2.6, 9.6, 1)
      c.fillStyle = 'rgba(40,10,30,0.28)'
      c.fillRect(-6, 1.4, 9.6, 1.6)
      c.restore()
    }
    // sağ uç: sarmal kesit
    ell(c, 3.6, 0, 2.2, 3, '#e8463a', '#82180f')
    if (!halo) {
      c.beginPath()
      for (let a = 0; a < Math.PI * 5; a += 0.3) {
        const r = a / (Math.PI * 5)
        const x = 3.6 + Math.cos(a) * r * 1.8
        const y = Math.sin(a) * r * 2.6
        if (a === 0) c.moveTo(x, y)
        else c.lineTo(x, y)
      }
      c.strokeStyle = '#f2b632'
      c.lineWidth = 0.4
      c.stroke()
    }
    // yün ip ve sol uçta saçak
    line(c, [-1.4, -3.1, -1.4, 3.1], 0.6, '#f6ead2')
    for (let i = 0; i < 4; i++) line(c, [-6, -2.2 + i * 1.5, -7.2, -2.4 + i * 1.5], 0.4, '#f6ead2')
    c.restore()
  },
  // Islama Köfte: et suyuna batırılmış kızarık ekmek dilimi, üstünde üç ızgara köfte, yanında közlenmiş sivri biber ve domates
  sakarya: (c) => {
    // ekmek: suyu çekmiş turuncu iç, kenarda kıtır kabuk
    shape(c, () => c.roundRect(-6.4, -0.6, 12.8, 5.2, 1.6), '#e09a58', '#9a5226')
    if (!halo) {
      c.save()
      c.beginPath()
      c.roundRect(-6.4, -0.6, 12.8, 5.2, 1.6)
      c.clip()
      c.fillStyle = 'rgba(200,80,40,0.45)'
      c.fillRect(-6.4, -0.6, 12.8, 2.2)
      for (const [x, y] of [[-4.6, 2.6], [-2, 3.4], [1.2, 2.8], [3.8, 3.6], [-0.4, 1.8]] as const) dab(c, x, y, 0.5, 0.3, 'rgba(255,226,170,0.7)')
      c.fillStyle = 'rgba(122,60,24,0.35)'
      c.fillRect(-6.4, 3.4, 12.8, 1.2)
      c.restore()
    }
    // közlenmiş sivri biber: arkada uzanır
    line(c, [-6.4, -1.4, -3, -3.4, 1.4, -4], 1.3, '#5a9a34')
    line(c, [1.4, -4, 2.6, -4.6], 0.5, '#7a6a2a')
    dab(c, -3.4, -3.6, 1.2, 0.3, 'rgba(230,255,200,0.6)')
    // köfteler: ızgara izli üç oval
    for (const [x, y] of [[-3.4, -0.8], [0.2, -1.4], [3.6, -0.8]] as const) {
      ell(c, x, y, 2.1, 1.5, '#8a4424', '#4e2210')
      if (!halo) {
        line(c, [x - 1.2, y - 0.9, x - 0.4, y + 0.9], 0.35, '#3e1a0c', false)
        line(c, [x + 0.2, y - 1.1, x + 1, y + 0.7], 0.35, '#3e1a0c', false)
        dab(c, x - 0.8, y - 0.8, 0.7, 0.3, 'rgba(255,200,150,0.55)')
      }
    }
    // domates dilimi
    ell(c, 5.4, -3, 1.6, 1.4, '#e0382a', '#8a1a12')
    dab(c, 5.4, -3, 0.9, 0.75, '#f87a5a')
    for (const a of [0.4, 2.5, 4.6]) dab(c, 5.4 + Math.cos(a) * 0.5, -3 + Math.sin(a) * 0.45, 0.22, 0.22, '#f8d88a')
  },
  // Uşak Halısı: küçük seccade; kök boya kırmızısı zemin, lacivert kenar, ortada sivri mihrap kemeri ve yıldız göbek, iki ucunda püskül
  usak: (c) => {
    c.save()
    c.rotate(0.1)
    for (let i = 0; i < 6; i++) {
      const x = -3.6 + i * 1.44
      line(c, [x, -6.2, x, -7.4], 0.4, '#f0e2c4')
      line(c, [x, 6.2, x, 7.4], 0.4, '#f0e2c4')
    }
    shape(c, () => c.rect(-4.6, -6.2, 9.2, 12.4), '#b8282a', '#6e1414')
    if (!halo) {
      // lacivert kenar, içinde altın tığ
      c.strokeStyle = '#26366e'
      c.lineWidth = 0.95
      c.strokeRect(-3.85, -5.45, 7.7, 10.9)
      c.strokeStyle = '#e8b84a'
      c.lineWidth = 0.3
      c.strokeRect(-3.05, -4.65, 6.1, 9.3)
      for (let y = -4.6; y < 5; y += 1.5) for (const x of [-3.85, 3.85]) dab(c, x, y, 0.26, 0.26, '#e8b84a')
      // mihrap: sivri kemerli açık alan
      c.beginPath()
      c.moveTo(-2.3, 4)
      c.lineTo(-2.3, -1.4)
      c.quadraticCurveTo(-2.3, -3.2, 0, -4)
      c.quadraticCurveTo(2.3, -3.2, 2.3, -1.4)
      c.lineTo(2.3, 4)
      c.closePath()
      c.fillStyle = '#e8cfa0'
      c.fill()
      // yıldız göbek
      c.beginPath()
      for (let k = 0; k < 16; k++) {
        const r = k % 2 ? 0.7 : 1.5
        const a = (k * Math.PI) / 8
        c.lineTo(Math.cos(a) * r, 0.4 + Math.sin(a) * r)
      }
      c.closePath()
      c.fillStyle = '#26366e'
      c.fill()
      dab(c, 0, 0.4, 0.45, 0.45, '#c4362e')
      dab(c, 0, -2.6, 0.4, 0.4, '#26366e')
      for (const x of [-1.4, 1.4]) dab(c, x, 3, 0.35, 0.35, '#3e7a3a')
      // dokuma hacmi: sol üst ılık, sağ alt serin
      c.save()
      c.beginPath()
      c.rect(-4.6, -6.2, 9.2, 12.4)
      c.clip()
      dab(c, -2.6, -3.6, 3.4, 4, 'rgba(255,236,210,0.14)')
      dab(c, 3, 3.8, 3.6, 4.4, 'rgba(40,10,40,0.16)')
      c.restore()
    }
    c.restore()
  },
  // Niğde Gazozu: taçlı kapaklı yeşilimsi cam şişe; içinde kabarcıklı gazoz, kırmızı-beyaz etiket, camda ışık çizgisi
  nigde: (c) => {
    c.save()
    c.rotate(-0.14)
    const glass = () => {
      c.moveTo(-1.2, -6.2)
      c.lineTo(-1.2, -4.2)
      c.quadraticCurveTo(-1.4, -2.4, -3, -1)
      c.lineTo(-3, 6)
      c.quadraticCurveTo(-3, 6.8, -2.2, 6.8)
      c.lineTo(2.2, 6.8)
      c.quadraticCurveTo(3, 6.8, 3, 6)
      c.lineTo(3, -1)
      c.quadraticCurveTo(1.4, -2.4, 1.2, -4.2)
      c.lineTo(1.2, -6.2)
    }
    shape(c, glass, '#7cbca4', '#2e6a54')
    if (!halo) {
      c.save()
      c.beginPath()
      glass()
      c.closePath()
      c.clip()
      // gazoz: boynun altına dek, köpüklü yüzey
      c.fillStyle = 'rgba(214,244,226,0.4)'
      c.fillRect(-3, -2.6, 6, 9.4)
      c.fillStyle = 'rgba(255,255,255,0.85)'
      c.fillRect(-3, -2.8, 6, 0.45)
      c.fillStyle = 'rgba(30,90,70,0.22)'
      c.fillRect(1.4, -2.4, 1.6, 9.2)
      for (const [x, y, r] of [[-1.6, 4.6, 0.3], [-0.6, 2.4, 0.25], [1.4, 3.6, 0.32], [0.8, 0.6, 0.22], [-1.2, -0.4, 0.2], [1.8, 5.6, 0.25]] as const) dab(c, x, y, r, r, 'rgba(120,190,170,0.8)')
      c.restore()
      // etiket
      c.fillStyle = '#f6f0e2'
      c.fillRect(-3, 1, 6, 3.2)
      c.fillStyle = '#c8302a'
      c.fillRect(-3, 1, 6, 0.7)
      c.fillRect(-3, 3.5, 6, 0.7)
      dab(c, 0, 2.6, 1.2, 0.5, '#c8302a')
      // cam ışığı
      line(c, [-2.2, -0.4, -2.2, 5.6], 0.45, 'rgba(255,255,255,0.75)', false)
      line(c, [-0.6, -5.8, -0.6, -4], 0.3, 'rgba(255,255,255,0.7)', false)
    }
    // taç kapak
    shape(c, () => c.roundRect(-1.7, -7.6, 3.4, 1.6, 0.4), '#d8d0bc', '#7a7260')
    if (!halo) for (const x of [-1.1, 0, 1.1]) line(c, [x, -6.1, x, -5.8], 0.3, '#7a7260', false)
    c.restore()
  },
  // Siirt Fıstığı: dolgun iri Siirt fıstıkları; ağzı açık kabuktan yeşil-mor iç görünür, yanında pembe kabuklu taze bir salkım
  siirt: (c) => {
    // taze salkım: pembe-kırmızı kabuklar, arkada
    line(c, [-1, -6, -3, -3.4], 0.4, '#7a8a3a')
    for (const [x, y] of [[-4.2, -2.6], [-2, -3.4], [-3.2, -4.8]] as const) {
      ell(c, x, y, 1.3, 1.6, '#e07a8a', '#8a3a4a')
      dab(c, x - 0.4, y - 0.6, 0.4, 0.3, 'rgba(255,230,230,0.7)')
    }
    const nut = (x: number, y: number, rot: number, s: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(rot)
      c.scale(s, s)
      ell(c, 0, 0, 3, 2.1, '#ecd9a6', '#a8885a')
      if (!halo) {
        // açık ağız: iç fıstık, mor zarlı yeşil
        c.beginPath()
        c.moveTo(-1.6, -1.6)
        c.quadraticCurveTo(0.6, -2.6, 2.8, -0.6)
        c.quadraticCurveTo(0.8, -0.4, -1.6, -1.6)
        c.fillStyle = '#7a4a68'
        c.fill()
        dab(c, 0.8, -1.1, 1.4, 0.45, '#8ac04a')
        dab(c, 0.4, -1.25, 0.6, 0.18, 'rgba(230,255,200,0.7)')
        line(c, [-2.4, 0.6, 2.2, 0.8], 0.3, 'rgba(140,110,70,0.5)', false)
        dab(c, -1.2, 0.2, 0.9, 0.4, 'rgba(255,248,226,0.6)')
      }
      c.restore()
    }
    nut(2.2, -1.6, -0.3, 1)
    nut(-1.6, 2.4, 0.2, 1.05)
    nut(3.2, 3.2, -0.6, 0.85)
  },
  // Hardaliye: Trakya bağlarının mayhoş üzüm içeceği; mor-kızıl dolu cam şişe, mantar tıpa, hardal tohumlu ve vişne yapraklı
  // etiket, dibinde bir salkım siyah üzüm
  kirklareli: (c) => {
    c.save()
    c.rotate(0.12)
    const glass = () => {
      c.moveTo(-1, -5.4)
      c.lineTo(-1, -3.6)
      c.quadraticCurveTo(-1.2, -2.2, -2.8, -1)
      c.lineTo(-2.8, 5.8)
      c.quadraticCurveTo(-2.8, 6.6, -2, 6.6)
      c.lineTo(2, 6.6)
      c.quadraticCurveTo(2.8, 6.6, 2.8, 5.8)
      c.lineTo(2.8, -1)
      c.quadraticCurveTo(1.2, -2.2, 1, -3.6)
      c.lineTo(1, -5.4)
    }
    shape(c, glass, '#8a2c4a', '#4a1426')
    if (!halo) {
      c.save()
      c.beginPath()
      glass()
      c.closePath()
      c.clip()
      // boyuna dek dolu: yüzeyde açık şerit, sağ yanda serin gölge
      c.fillStyle = 'rgba(214,234,226,0.35)'
      c.fillRect(-3, -6, 6, 4.4)
      c.fillStyle = 'rgba(255,190,214,0.55)'
      c.fillRect(-3, -1.8, 6, 0.4)
      c.fillStyle = 'rgba(40,10,40,0.3)'
      c.fillRect(1.3, -1.4, 1.6, 8.2)
      c.restore()
      // etiket: krem kâğıt, vişne yaprağı, hardal taneleri
      c.fillStyle = '#f4e8cc'
      c.fillRect(-2.8, 1.2, 5.6, 3.4)
      c.fillStyle = '#7a3a1e'
      c.fillRect(-2.8, 1.2, 5.6, 0.45)
      c.fillRect(-2.8, 4.15, 5.6, 0.45)
      dab(c, -0.6, 2.9, 1.1, 0.5, '#5a9a3a', -0.5)
      for (const [x, y] of [[0.9, 2.4], [1.5, 3.2], [0.7, 3.5]] as const) dab(c, x, y, 0.28, 0.28, '#e0a828')
      // cam ışığı
      line(c, [-2.1, -0.4, -2.1, 5.8], 0.45, 'rgba(255,255,255,0.7)', false)
      line(c, [-0.5, -5, -0.5, -3.6], 0.3, 'rgba(255,255,255,0.6)', false)
    }
    // mantar tıpa
    shape(c, () => c.roundRect(-1.2, -7.2, 2.4, 2, 0.4), '#c8955a', '#7a5228')
    if (!halo) dab(c, -0.4, -6.6, 0.5, 0.3, 'rgba(255,236,200,0.7)')
    c.restore()
    // dipte siyah üzüm salkımı
    line(c, [-4.2, 1.4, -3.4, -0.4], 0.35, '#6a7a3a')
    for (const [x, y] of [[-5, 2.6], [-3.4, 2.6], [-4.2, 4], [-5.6, 4.1], [-3, 4.2], [-4.4, 5.5]] as const) {
      ell(c, x, y, 0.95, 0.95, '#4a2a5e', '#24122e')
      dab(c, x - 0.3, y - 0.35, 0.3, 0.22, 'rgba(230,214,250,0.7)')
    }
  },
  // Yozgat Arabaşı: kış sofrasının acılı tavuk çorbası; sırlı toprak kâsede kızıl çorba, üstünde tereyağı ve pul biber
  // gözleri, tüten buhar, önünde yanına kaşıkla kesilip yenen iki küp hamur
  yozgat: (c) => {
    // buhar: üç kıvrım (yalnız boya, halede yok)
    if (!halo)
      for (const x of [-2.4, 0.4, 3]) line(c, [x, -2.6, x - 0.8, -4.2, x + 0.4, -5.6, x - 0.4, -7], 0.4, 'rgba(255,250,240,0.7)', false)
    // kâse: dışı sırlı yeşil, kenarı açık
    shape(
      c,
      () => {
        c.moveTo(-6.4, -1.4)
        c.quadraticCurveTo(-6, 4.4, -2.4, 5.2)
        c.lineTo(2.4, 5.2)
        c.quadraticCurveTo(6, 4.4, 6.4, -1.4)
      },
      '#3e8a6a',
      '#1e4a38',
    )
    shape(c, () => c.roundRect(-2.6, 5, 5.2, 1.3, 0.4), '#a8643a', '#5a3018')
    if (!halo) {
      dab(c, -3.8, 1.2, 1, 2.2, 'rgba(220,255,236,0.35)', 0.4)
      line(c, [-5.6, 0.6, -1, 1.4, 5.6, 0.6], 0.35, 'rgba(240,226,180,0.7)', false)
    }
    // çorba yüzeyi: kızıl, yağ gözleri
    ell(c, 0, -1.4, 6.4, 1.8, '#d2482a', '#7a1e12')
    if (!halo) {
      for (const [x, y, r] of [[-2.6, -1.6, 0.7], [1.4, -1.1, 0.55], [3.4, -1.8, 0.4], [-0.6, -2.2, 0.35]] as const) dab(c, x, y, r, r * 0.6, 'rgba(255,190,90,0.85)')
      for (const [x, y] of [[-1.4, -1], [2.4, -2], [0.2, -1.6], [-3.6, -1.1]] as const) dab(c, x, y, 0.2, 0.2, '#7a1e12')
      dab(c, 0.6, -0.6, 1.2, 0.35, 'rgba(240,226,200,0.75)')
      line(c, [-6, -1.6, -3.4, -3, 0, -3.2], 0.35, 'rgba(255,236,206,0.6)', false)
    }
    // hamur küpleri
    for (const [x, y] of [[5.6, 4.8], [7.4, 3.4]] as const) {
      shape(c, () => c.roundRect(x - 1.1, y - 1.1, 2.2, 2.2, 0.4), '#f2e2b8', '#a8905e')
      if (!halo) dab(c, x - 0.4, y - 0.6, 0.6, 0.3, 'rgba(255,252,236,0.8)')
    }
  },
  // Divle Obruk Peyniri: obruk mağarasında olgunlaşan tulum peyniri; ağzı iple bağlı keçi derisi tulum, önünde kesilmiş
  // ufalanan beyaz peynir dilimi, içinde mağaranın yeşil küf damarları
  karaman: (c) => {
    // tulum: şişkin deri, boynu iple bağlı, üstte püskül
    shape(
      c,
      () => {
        c.moveTo(-1.4, -4.6)
        c.quadraticCurveTo(-5.6, -3.6, -5.8, 1)
        c.quadraticCurveTo(-5.8, 5.6, -1.4, 5.8)
        c.lineTo(1.6, 5.8)
        c.quadraticCurveTo(4.8, 5.4, 4.6, 1)
        c.quadraticCurveTo(4.2, -3.6, 1, -4.6)
      },
      '#b07a46',
      '#5a3618',
    )
    if (!halo) {
      dab(c, -3.4, -0.6, 1.2, 2.6, 'rgba(255,230,190,0.35)', 0.3)
      line(c, [-4.6, 2.6, -2.4, 3.6, 0.4, 3.2], 0.3, 'rgba(90,54,24,0.55)', false)
      line(c, [-3, -2.4, -1.4, -1.2], 0.3, 'rgba(90,54,24,0.5)', false)
    }
    shape(c, () => c.ellipse(-0.2, -5.8, 1.6, 1.8, 0, 0, Math.PI * 2), '#a06a3a', '#5a3618')
    line(c, [-1.8, -4.8, 1.4, -4.8], 0.6, '#e8d8a8')
    line(c, [0.6, -4.8, 1.8, -3.2], 0.35, '#e8d8a8')
    // önde kesilmiş peynir dilimi: ufalanan kenar, küf damarları
    shape(
      c,
      () => {
        c.moveTo(1.2, 6.6)
        c.lineTo(1.8, 2.6)
        c.quadraticCurveTo(2.6, 1.6, 3.4, 2.2)
        c.quadraticCurveTo(4.6, 1.4, 5.6, 2.4)
        c.quadraticCurveTo(6.8, 2.2, 7.2, 3.2)
        c.lineTo(7.4, 6.6)
      },
      '#f6efdc',
      '#b8a884',
    )
    if (!halo) {
      line(c, [2.6, 4, 3.6, 4.8, 4.6, 4.2], 0.35, 'rgba(90,140,90,0.75)', false)
      line(c, [5, 5.8, 6, 5, 6.8, 5.4], 0.3, 'rgba(90,140,90,0.7)', false)
      for (const [x, y] of [[3.2, 3.2], [5.8, 3.6], [4.2, 5.8]] as const) dab(c, x, y, 0.3, 0.25, 'rgba(180,164,120,0.8)')
      dab(c, 2.8, 2.9, 0.8, 0.3, 'rgba(255,255,248,0.9)')
    }
    for (const [x, y] of [[0.4, 6.4], [8.2, 6.2]] as const) ell(c, x, y, 0.45, 0.4, '#f6efdc', '#b8a884')
  },
  // Batman Kaburga Dolması: Batman sofrasının bayram yemeği; fırında kızarmış kuzu kaburgası, kemik uçları dışarıda,
  // kesik ağzından baharatlı pilav taşar, altında beyaz tabak
  batman: (c) => {
    // tabak
    ell(c, 0, 4.2, 7.2, 2.2, '#f4f0e6', '#a8a094')
    if (!halo) ell(c, 0, 4, 5, 1.3, 'rgba(220,212,200,0.6)')
    // kemik uçları: kaburganın üstünden çıkar
    for (const [x, a] of [[-3.6, -0.3], [-0.6, -0.1], [2.4, 0.12]] as const) {
      c.save()
      c.translate(x, -1.6)
      c.rotate(a)
      shape(c, () => c.roundRect(-0.6, -4, 1.2, 4.2, 0.6), '#f2e6cc', '#9a8a68')
      ell(c, 0, -4.1, 0.9, 0.7, '#f2e6cc', '#9a8a68')
      c.restore()
    }
    // kızarmış kaburga
    shape(
      c,
      () => {
        c.moveTo(-6, 2.6)
        c.quadraticCurveTo(-6.4, -1.4, -3.4, -2.2)
        c.quadraticCurveTo(0.4, -2.8, 4, -1.8)
        c.quadraticCurveTo(5.4, -1, 5.4, 1.6)
        c.lineTo(5.4, 3)
        c.quadraticCurveTo(0, 4, -6, 2.6)
      },
      '#a8542a',
      '#5a2412',
    )
    if (!halo) {
      dab(c, -2.6, -1, 2.6, 0.7, 'rgba(255,200,140,0.45)')
      for (const [x, y] of [[-4.4, 0.6], [-1.6, 1.4], [1.2, 0.4], [3.6, 1.6]] as const) dab(c, x, y, 0.25, 0.25, '#4a1e0e')
      line(c, [-5, 1.8, -2, 2.6, 2, 2.4, 5, 2.2], 0.3, 'rgba(90,36,18,0.5)', false)
    }
    // kesik ağız: pilav taşar
    ell(c, 5.2, 1, 1.6, 2, '#f4e6c0', '#a88a54')
    if (!halo) for (const [x, y, col] of [[4.8, 0.2, '#e8c860'], [5.6, 1.4, '#c84a2a'], [4.9, 1.9, '#5a9a3a'], [5.7, 0.4, '#fff8e4']] as const) dab(c, x, y, 0.32, 0.22, col)
    for (const [x, y] of [[6.8, 3.4], [7.6, 2.6]] as const) ell(c, x, y, 0.45, 0.3, '#f4e6c0', '#a88a54')
  },
  // Osmaneli Ayvası: tombul, omzu yumrulu altın sarısı ayva; tepesinde kısa sap ve tüylü yaprak, kabuğunda ince ayva tüyü;
  // önünde ortadan kesilmiş yarım ayva: krem et, yıldız biçimli çekirdek yuvası, koyu çekirdekler
  bilecik: (c) => {
    const fruit = () => {
      c.moveTo(-1.6, -5.4)
      c.bezierCurveTo(0.4, -6.4, 2.8, -5.4, 3.4, -2.8)
      c.bezierCurveTo(4.4, 0.4, 3.4, 4, 0, 4.6)
      c.bezierCurveTo(-3.6, 5, -5.8, 2.4, -5.4, -1)
      c.bezierCurveTo(-5.2, -3.6, -3.4, -5, -1.6, -5.4)
    }
    // sap ve yaprak
    line(c, [-0.8, -5.6, -0.4, -7.2], 0.6, '#6a4a24')
    poly(c, [-0.4, -6.8, 2.4, -8.6, 4.6, -7.4, 2.6, -6, 0.2, -6.2], '#6e9a3e', '#3e6a24')
    if (!halo) line(c, [0, -6.6, 3.8, -7.6], 0.25, 'rgba(220,240,190,0.7)', false)
    shape(c, fruit, '#f2c94a', '#a8781e')
    if (!halo) {
      c.save()
      c.beginPath()
      fruit()
      c.closePath()
      c.clip()
      // omuzda yeşilimsi gölge, yanakta ılık turuncu, ayva tüyü
      dab(c, -1, -4.6, 3.2, 1.4, 'rgba(160,180,70,0.45)')
      dab(c, 1.8, 1.6, 2, 2, 'rgba(230,140,50,0.35)')
      for (const [x, y] of [[-3.4, -0.6], [-1.6, 2.2], [0.8, -2.4], [2.4, -0.4], [-3, 2.6], [0.2, 3.4]] as const) dab(c, x, y, 0.22, 0.22, 'rgba(255,250,224,0.8)')
      c.restore()
      line(c, [-1.6, -5.2, -1.2, -3.4, -1.8, -1], 0.35, 'rgba(168,120,30,0.55)', false)
      dab(c, -3.2, -2.6, 1.2, 0.7, 'rgba(255,248,214,0.75)', -0.6)
    }
    // yarım ayva: sağ altta, kesik yüzü bize bakar
    ell(c, 4.3, 4, 3, 2.8, '#eab83a', '#a8781e', 0.2)
    ell(c, 4.2, 3.9, 2.35, 2.15, '#fbf0c8', '#e0c88a', 0.2)
    dab(c, 4.2, 4, 1.15, 1.35, '#ecd894', 0.2)
    for (const [x, y, r] of [[3.8, 3.5, -0.4], [4.7, 3.6, 0.5], [4.2, 4.7, 0]] as const) dab(c, x, y, 0.32, 0.55, '#6a3a1a', r)
    dab(c, 3, 2.7, 1, 0.4, 'rgba(255,255,244,0.8)', -0.5)
  },
  // Çankırı Tuzu: kaya tuzundan oyulmuş tuz lambası; ılık turuncu-pembe kristal ahşap altlıkta, içi yanar, yüzeyleri
  // ışığı kırar; dibinde iki küçük beyaz tuz küpü
  cankiri: (c) => {
    shape(c, () => c.roundRect(-4.8, 4, 9.6, 2.6, 0.8), '#8a5a34', '#4e2e18')
    if (!halo) line(c, [-4.2, 4.6, 4.2, 4.6], 0.3, 'rgba(240,200,150,0.6)', false)
    const salt = () => {
      c.moveTo(-3.8, 4.2)
      c.lineTo(-4.6, -0.4)
      c.lineTo(-3.2, -4.8)
      c.lineTo(-0.8, -7.2)
      c.lineTo(2.2, -6.6)
      c.lineTo(4.4, -2.6)
      c.lineTo(4, 4.2)
    }
    shape(c, salt, '#f4a684', '#a8503a')
    if (!halo) {
      c.save()
      c.beginPath()
      salt()
      c.closePath()
      c.clip()
      // içten yanan ışık: üç kademe yarı saydam
      dab(c, -0.2, 0.4, 4, 4.4, 'rgba(255,200,140,0.35)')
      dab(c, -0.2, 0.6, 2.6, 2.8, 'rgba(255,226,170,0.5)')
      dab(c, -0.4, 0.8, 1.2, 1.3, 'rgba(255,246,214,0.75)')
      // yüzeyler: sol üst ışıkta, sağ gölgede
      c.fillStyle = 'rgba(255,240,226,0.4)'
      c.beginPath()
      c.moveTo(-4.6, -0.4)
      c.lineTo(-3.2, -4.8)
      c.lineTo(-0.8, -7.2)
      c.lineTo(-1.4, -1.6)
      c.fill()
      c.fillStyle = 'rgba(120,40,40,0.18)'
      c.beginPath()
      c.moveTo(2.2, -6.6)
      c.lineTo(4.4, -2.6)
      c.lineTo(4, 4.2)
      c.lineTo(1.6, 0)
      c.fill()
      c.restore()
      line(c, [-1.4, -1.6, -0.8, -7.2], 0.25, 'rgba(255,236,220,0.8)', false)
      line(c, [-1.4, -1.6, 1.6, 0, 2.2, -6.6], 0.25, 'rgba(168,80,58,0.45)', false)
      line(c, [-1.4, -1.6, -3.8, 4.2], 0.25, 'rgba(168,80,58,0.35)', false)
    }
    // tuz küpleri
    for (const [x, y] of [[-5.6, 5.4], [5.4, 5.6]] as const) shape(c, () => c.rect(x - 0.8, y - 0.8, 1.6, 1.6), '#fbf8f4', '#b8b0b8')
  },
  // Iğdır Kayısısı: Aras kıyısının iri, açık turuncu kayısıları dalında; üç meyve yapraklı bir sürgünde, önde yarısı
  // açılmış birinin kahverengi çekirdeği görünür (Malatya'nın tek kayısısından ayrı okunsun)
  igdir: (c) => {
    line(c, [-6, -5.2, -2, -4.8, 3, -5.6, 5.6, -4.4], 0.8, '#6a4a2a')
    poly(c, [-4.6, -5, -6.6, -7.8, -3.4, -8.2, -2.6, -5.4], '#5a9a3a', '#34702a')
    poly(c, [3.4, -5.4, 4.6, -8.6, 7, -6.6, 5, -4.8], '#4f8e34', '#2e6224')
    if (!halo) line(c, [-4.4, -5.4, -4.2, -7.6], 0.25, 'rgba(220,250,200,0.6)', false)
    const apricot = (x: number, y: number, r: number) => {
      line(c, [x, y - r, x + 0.3, y - r - 1.4], 0.45, '#6a4a2a')
      ell(c, x, y, r, r * 0.95, '#f8b850', '#c87a1e')
      if (!halo) {
        dab(c, x + r * 0.4, y + r * 0.25, r * 0.5, r * 0.45, 'rgba(226,84,44,0.42)')
        line(c, [x - r * 0.1, y - r * 0.9, x - r * 0.35, y, x - r * 0.05, y + r * 0.9], 0.3, 'rgba(184,96,20,0.6)', false)
        dab(c, x - r * 0.45, y - r * 0.4, r * 0.28, r * 0.18, 'rgba(255,236,176,0.85)', -0.6)
      }
    }
    apricot(-3, -1.2, 3)
    apricot(2.8, -1.8, 2.7)
    // yarısı açılmış kayısı: açık etli iç, ortada çekirdek
    ell(c, 0.4, 3.4, 3.3, 2.4, '#f6a83e', '#b8641a')
    ell(c, 0.4, 3.2, 2.6, 1.8, '#ffc864', '#d88a2a')
    ell(c, 0.5, 3.2, 1.1, 0.8, '#8a5430', '#4e2a14')
    if (!halo) dab(c, 0.2, 2.9, 0.4, 0.22, 'rgba(255,220,180,0.7)')
  },
  // Osmaniye Yer Fıstığı: tarladan yeni sökülmüş kabuklu yer fıstıkları; iki boğumlu kabuk, ağ gibi damarlı, birinin kabuğu
  // açık ve içinde kırmızı zarlı iki tane; altında yumuşak tek gölge (Siirt'in yeşil fıstığından ayrı okunsun)
  osmaniye: (c) => {
    dab(c, 0.6, 4.6, 5.6, 1, 'rgba(60,34,50,0.2)')
    const pod = (x: number, y: number, rot: number, s: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(rot)
      c.scale(s, s)
      const shell = () => {
        c.moveTo(-5, 0)
        c.bezierCurveTo(-5, -2.6, -2.4, -2.8, -1.1, -1.5)
        c.quadraticCurveTo(0, -1, 1.1, -1.7)
        c.bezierCurveTo(2.6, -3, 5.4, -2.4, 5.4, 0)
        c.bezierCurveTo(5.4, 2.4, 2.6, 3, 1.1, 1.8)
        c.quadraticCurveTo(0, 1.1, -1.1, 1.6)
        c.bezierCurveTo(-2.4, 2.8, -5, 2.6, -5, 0)
      }
      shape(c, shell, '#dcb47c', '#8a6236')
      if (!halo) {
        c.save()
        c.beginPath()
        shell()
        c.closePath()
        c.clip()
        // ağ damarları
        c.strokeStyle = 'rgba(150,104,54,0.6)'
        c.lineWidth = 0.28
        c.beginPath()
        for (const lx of [-3.6, -2.2, 2.2, 3.8]) {
          c.moveTo(lx, -2.6)
          c.lineTo(lx + 0.3, 2.6)
        }
        for (const ly of [-0.9, 0.9]) {
          c.moveTo(-5, ly)
          c.lineTo(5.4, ly)
        }
        c.stroke()
        dab(c, -3, -1.2, 1.6, 0.6, 'rgba(255,240,206,0.5)')
        dab(c, 3.6, 1.4, 1.8, 0.8, 'rgba(90,50,30,0.2)')
        c.restore()
      }
      c.restore()
    }
    pod(-0.6, -3.2, -0.35, 0.9)
    pod(0.4, 1.4, 0.15, 0.95)
    // açık kabuk: içinde kırmızı zarlı iki tane
    ell(c, 5, -2.4, 2.4, 1.6, '#c8a06a', '#7a5430', 0.5)
    for (const [x, y] of [[4.2, -2.9], [5.8, -1.8]] as const) {
      ell(c, x, y, 1, 0.8, '#b8503a', '#6e2a1c', 0.5)
      if (!halo) dab(c, x - 0.3, y - 0.3, 0.35, 0.2, 'rgba(255,200,180,0.7)')
    }
  },
  // Düzce Mısır Ekmeği: kara lahana yaprağı üstünde tombul, kızarmış kabuklu mısır ekmeği; önünden bir dilim kesilmiş,
  // içi sarı ve gözenekli (Etli Ekmek, Bafra Pidesi gibi yassı değil, yuvarlak somun)
  duzce: (c) => {
    shape(
      c,
      () => {
        c.moveTo(-6.4, 3.6)
        c.quadraticCurveTo(-7, 0.4, -3.6, 1.4)
        c.quadraticCurveTo(0, -0.4, 3.4, 1.2)
        c.quadraticCurveTo(7.2, 0.6, 6.4, 3.8)
        c.quadraticCurveTo(0, 6.2, -6.4, 3.6)
      },
      '#3e7a3a',
      '#24502a',
    )
    line(c, [-5, 3.6, 0, 4.4, 5, 3.6], 0.3, 'rgba(180,220,160,0.6)', false)
    // somun: dilim çıkmış yuvarlak, üstü yanık kabuk
    const loaf = () => {
      c.moveTo(0.6, 3)
      c.lineTo(-4.6, 3.2)
      c.bezierCurveTo(-6.4, 3, -6.2, -3.6, -1.6, -4.4)
      c.bezierCurveTo(2.6, -5, 5.4, -2.8, 5, 0.2)
      c.lineTo(0.6, -0.4)
      c.closePath()
    }
    shape(c, loaf, '#e8a63c', '#a8641c')
    dab(c, -2.4, -2.6, 2, 0.9, 'rgba(255,230,160,0.55)')
    dab(c, -0.6, -3.6, 1.6, 0.6, 'rgba(150,80,24,0.45)')
    line(c, [-3.6, -1.6, -2.4, -0.8, -1.2, -1.8], 0.3, 'rgba(140,76,20,0.6)', false)
    line(c, [1.2, -3.2, 2.4, -2.2], 0.3, 'rgba(140,76,20,0.6)', false)
    // kesik yüz: açık sarı iç, gözenekler
    poly(c, [0.6, 3, 0.6, -0.4, 5, 0.2, 4.6, 1.8], '#f4c25a', '#c08a34')
    for (const [x, y] of [[1.4, 0.6], [2.2, 1.4], [3, 0.6], [3.8, 1.2], [1.6, 2.2], [2.8, 2.2]] as const) dab(c, x, y, 0.22, 0.18, 'rgba(200,120,40,0.75)')
    // kesilmiş dilim önde
    poly(c, [1.6, 5.4, 6.4, 4.4, 6.6, 3, 2.4, 3.6], '#f4c25a', '#c08a34')
    line(c, [2.4, 3.6, 6.6, 3], 0.6, '#c87a2a')
  },
  // Cacabey Usturlabı: Cacabey Medresesi bir rasathane olarak kuruldu; pirinç usturlap, tepesinde asma halkası, yüzünde
  // yıldız haritası (örümcek ağı gibi kafes, yıldız uçları) ve çapraz nişangâh cetveli
  kirsehir: (c) => {
    ring(c, 0, -6.4, 1.3, 0.6, '#c89a40')
    poly(c, [-1.2, -5.6, 1.2, -5.6, 0.9, -4.4, -0.9, -4.4], '#c89a40', '#7a5a1e')
    ell(c, 0, 0.6, 5.4, 5.4, '#dcae4c', '#8a6420')
    ell(c, 0, 0.6, 4.2, 4.2, '#2e3e66', '#1e2848')
    // kafes: ekliptik halkası ve kollar
    c.save()
    c.strokeStyle = 'rgba(232,196,108,0.9)'
    c.lineWidth = 0.35
    c.beginPath()
    c.arc(0.6, -0.2, 2.6, 0, TAU)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4
      c.moveTo(0, 0.6)
      c.lineTo(Math.cos(a) * 4, 0.6 + Math.sin(a) * 4)
    }
    c.stroke()
    c.restore()
    for (const [x, y] of [[-2.4, -1.6], [2.8, -1.4], [-1.4, 3], [2, 3.2], [3.2, 1]] as const) dab(c, x, y, 0.35, 0.35, '#fff4c8')
    // nişangâh cetveli
    line(c, [-4.4, 3.6, 4.4, -2.4], 0.7, '#e8c066')
    dab(c, 0, 0.6, 0.6, 0.6, '#8a6420')
    dab(c, -3, -2.4, 1.6, 0.8, 'rgba(255,244,200,0.55)', -0.7)
  },
  // Muş Lalesi: Muş Ovası'nın endemik kırmızı lalesi; üç yapraklı derin kupa, dibinde koyu leke, uzun dalgalı iki yaprak
  mus: (c) => {
    line(c, [0, 6, 0.4, 1.6, 0, -1.6], 0.7, '#4a8a34')
    shape(
      c,
      () => {
        c.moveTo(0, 6)
        c.quadraticCurveTo(-4.6, 3.4, -5.4, -1.4)
        c.quadraticCurveTo(-2.4, 1.4, -0.2, 4.4)
      },
      '#5a9a3c',
      '#2e6224',
    )
    shape(
      c,
      () => {
        c.moveTo(0.4, 6)
        c.quadraticCurveTo(4.8, 4.6, 5.2, 0.4)
        c.quadraticCurveTo(2.6, 2.4, 0.6, 4.6)
      },
      '#4f8e34',
      '#2e6224',
    )
    line(c, [-0.6, 4.6, -3.6, 1], 0.25, 'rgba(210,240,180,0.6)', false)
    // kupa: arka iki yaprak, öndeki orta yaprak
    poly(c, [-3.4, -3.2, -3.8, -7.4, -1.2, -5, 0.2, -7.8, 1.4, -5, 3.8, -7.4, 3.4, -3.2, 0, -1.2], '#c81e2a', '#7a0e1a')
    shape(
      c,
      () => {
        c.moveTo(-2.6, -3)
        c.quadraticCurveTo(-2.4, -7, 0, -8.4)
        c.quadraticCurveTo(2.4, -7, 2.6, -3)
        c.quadraticCurveTo(0, -0.6, -2.6, -3)
      },
      '#e8343a',
      '#9a1424',
    )
    dab(c, -0.9, -5.6, 0.7, 1.6, 'rgba(255,190,170,0.6)', 0.2)
    dab(c, 0.4, -2.4, 1.2, 0.5, 'rgba(60,10,20,0.4)')
  },
  // Kilis Tava: bakır tavada fırınlanmış kıymalı tava kebabı; yuvarlak köfte dilimleri, arada domates ve sivri biber, iki kulp
  kilis: (c) => {
    for (const k of [-1, 1]) ring(c, k * 6.4, 1.4, 1, 0.5, '#9a5a2e')
    ell(c, 0, 1.6, 6.2, 3.6, '#c8743a', '#7a3e1a')
    ell(c, 0, 1.2, 5.2, 2.7, '#7a3a20')
    dab(c, -3, -0.4, 2.2, 0.6, 'rgba(255,214,170,0.5)')
    // kebap dilimleri ve araya dizilmiş domates, biber
    for (const [x, y] of [[-3, 1.4], [0, 0.4], [3, 1.4], [-1.4, 2.6], [1.6, 2.6]] as const) {
      ell(c, x, y, 1.5, 1, '#8a4a2a', '#4e2414')
      dab(c, x - 0.4, y - 0.4, 0.6, 0.3, 'rgba(230,170,120,0.6)')
    }
    for (const [x, y] of [[-1.6, 0.6], [1.6, 0.8], [0, 2.2]] as const) {
      ell(c, x, y, 0.9, 0.7, '#e2402e', '#9a1e14')
      dab(c, x - 0.2, y - 0.2, 0.3, 0.2, 'rgba(255,220,200,0.8)')
    }
    line(c, [-4, -0.6, -2.4, -2.4, -1, -2.8], 0.8, '#5a9a34')
    line(c, [2, -2.6, 3.4, -1.8, 4.2, -0.4], 0.8, '#6aa83c')
  },
  // Çiçek Fidesi: Yalova'nın fidanlıklarından küçük plastik saksıda menekşe fidesi; yuvarlak koyu yeşil yapraklar, iki mor
  // çiçek (sarı göz, beyaz damar), saksının ağzında koyu toprak
  yalova: (c) => {
    // saksı: kiremit renkli plastik, kalın ağız şeridi
    poly(c, [-4, 1.2, 4, 1.2, 3, 6.4, -3, 6.4], '#d8643a', '#8a3418')
    line(c, [-2.6, 2.4, -2, 5.6], 0.35, 'rgba(255,200,170,0.55)', false)
    dab(c, 1.8, 4.4, 1.2, 1.8, 'rgba(90,30,30,0.25)')
    shape(c, () => c.roundRect(-4.8, -0.2, 9.6, 1.9, 0.6), '#e47448', '#8a3418')
    dab(c, -2.6, 0.4, 1.8, 0.35, 'rgba(255,220,190,0.6)')
    dab(c, 0, -0.2, 4, 0.6, '#4a2e1e')
    // yapraklar: yuvarlak, ortası açık damarlı
    for (const [x, y, r, a] of [[-3.4, -1.4, 2.4, -0.5], [3.4, -1.2, 2.3, 0.5], [-0.6, -2.6, 2.2, -0.1], [1.6, -3, 2, 0.3]] as const) {
      ell(c, x, y, r, r * 0.72, '#4a8a3a', '#245020', a)
      line(c, [x - r * 0.6 * Math.cos(a), y - r * 0.6 * Math.sin(a), x + r * 0.5 * Math.cos(a), y + r * 0.5 * Math.sin(a)], 0.25, 'rgba(200,240,170,0.55)', false)
    }
    // menekşe çiçekleri: beş yuvarlak taç, sarı göz
    const flower = (x: number, y: number, s: number) => {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5
        ell(c, x + Math.cos(a) * 1.3 * s, y + Math.sin(a) * 1.3 * s, 1.15 * s, 1 * s, i < 2 ? '#8a5ac8' : '#7448b4', '#3e2068')
      }
      for (const a of [Math.PI * 0.3, Math.PI * 0.5, Math.PI * 0.7]) line(c, [x, y, x + Math.cos(a) * 1.4 * s, y + Math.sin(a) * 1.4 * s], 0.2, 'rgba(250,240,255,0.7)', false)
      dab(c, x, y, 0.55 * s, 0.55 * s, '#f4cc3a')
      dab(c, x - 0.9 * s, y - 1.4 * s, 0.5 * s, 0.3 * s, 'rgba(255,240,255,0.7)')
    }
    flower(-1.8, -4.6, 1)
    flower(2.4, -5.6, 0.85)
  },
  // Amasra Salatası: küçük beyaz tabakta tepeleme, ince kıyılmış mor ve beyaz lahana, rendelenmiş havuç, marul, maydanoz
  // yaprakları, tepede kiraz domates, kenarda limon dilimi
  bartin: (c) => {
    // tabak: mavi kenarlı beyaz porselen
    ell(c, 0, 2.6, 6.6, 2.8, '#f4f0ea', '#8a8aa0')
    c.strokeStyle = 'rgba(60,110,170,0.75)'
    c.lineWidth = 0.4
    c.beginPath()
    c.ellipse(0, 2.5, 5.8, 2.3, 0, 0, TAU)
    c.stroke()
    // yığın: altta mor ve beyaz lahana tabanı
    // tırtıklı kenarlı tepe: tel tel lahananın dış hattı
    shape(
      c,
      () => {
        c.moveTo(-5.2, 2.4)
        for (let i = 0; i <= 10; i++) {
          const a = Math.PI + (i / 10) * Math.PI
          const r = i % 2 ? 1 : 0.88
          c.lineTo(Math.cos(a) * 5.2 * r, 1.6 + Math.sin(a) * 4.8 * r)
        }
        c.quadraticCurveTo(0, 4, -5.2, 2.4)
      },
      '#b04aa0',
      '#5a1e52',
    )
    dab(c, 1.6, 1.4, 3.2, 1.6, 'rgba(70,20,70,0.35)')
    // ince kıyılmış teller: mor, beyaz, turuncu (konumdan türer, her kare aynı)
    for (let i = 0; i < 30; i++) {
      const a = Math.PI * (1.08 + ((i * 7) % 30) / 34)
      const r = 0.3 + ((i * 11) % 9) / 11
      const x = Math.cos(a) * 4.4 * r
      const y = 1.8 + Math.sin(a) * 4 * r
      const col = ['#f6f0e2', '#7a2a6e', '#f08a2a', '#e2a0d4', '#9ad060'][i % 5]
      const k = ((i * 5) % 7) / 7 - 0.5
      line(c, [x - 0.9, y + k * 0.6, x, y - 0.35, x + 0.9, y - k * 0.6], 0.45, col, false)
    }
    // maydanoz yaprakları: küçük, tepede
    for (const [x, y, a] of [[-1.6, -2.4, -0.6], [1.8, -2, 0.5], [-3.4, 0, -1.2]] as const) {
      ell(c, x, y, 0.9, 0.5, '#5aa03c', '#2e6224', a)
      ell(c, x + Math.cos(a + 1.2) * 0.8, y + Math.sin(a + 1.2) * 0.8, 0.7, 0.42, '#6ab048', '#2e6224', a + 0.8)
    }
    // süs: iki kiraz domates ve tabağın kenarında limon dilimi (salata renk renk dizilir)
    for (const [x, y] of [[0.2, -1], [3.2, 0.6]] as const) {
      ell(c, x, y, 1.05, 1, '#e23a2e', '#8a1a1a')
      dab(c, x - 0.35, y - 0.35, 0.35, 0.22, 'rgba(255,220,210,0.85)')
    }
    poly(c, [-6, 2.2, -3.6, 0.6, -3, 3.2], '#f6dc4a', '#c8a020')
    line(c, [-5.2, 2.2, -3.6, 1.4], 0.25, 'rgba(255,255,230,0.9)', false)
    dab(c, -2.4, -1.4, 1.8, 0.5, 'rgba(255,240,255,0.35)')
  },
  // Dişli Çark Anahtarlığı: Kırıkkale'nin makine ve döküm sanayisinden, on dişli parlak çelik çark; ortasında delik ve
  // altıgen göbek, sol üstte halka ve tek zincir baklası
  kirikkale: (c) => {
    ring(c, -4.6, -5, 1.9, 0.55, '#c8ccd6')
    ring(c, -2.8, -3.2, 0.8, 0.45, '#b0b6c2')
    const gear = () => {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU - Math.PI / 2
        const r = i % 2 ? 4.2 : 5.6
        const w = i % 2 ? 0.14 : 0.1
        c.lineTo(1 + Math.cos(a - w) * r, 1 + Math.sin(a - w) * r)
        c.lineTo(1 + Math.cos(a + w) * r, 1 + Math.sin(a + w) * r)
      }
    }
    shape(c, gear, '#aeb6c4', '#4a5262')
    ell(c, 1, 1, 2.6, 2.6, '#c4cad6', '#5a6272')
    const hex: number[] = []
    for (let i = 0; i < 6; i++) hex.push(1 + Math.cos((i * Math.PI) / 3) * 1.4, 1 + Math.sin((i * Math.PI) / 3) * 1.4)
    poly(c, hex, '#8a92a2', '#3e4656')
    dab(c, 1, 1, 0.65, 0.65, 'rgba(60,40,60,0.85)')
    dab(c, -1.4, -2, 2, 0.8, 'rgba(255,255,255,0.55)', -0.7)
    dab(c, 3.4, 3.6, 1.6, 0.6, 'rgba(40,30,60,0.3)', -0.7)
  },
  // Şal Şapik: Şırnak'ın tiftik yününden elde dokunan şal-şapik giysisinin üstlüğü (şapik): omuzlu, önü açık, V yakalı yelek;
  // boyuna kahve, krem ve kiremit şeritli kumaş, içinde ak gömlek yakası, belde renkli dokuma kuşak ve yanda püskülü
  sirnak: (c) => {
    // gömlek: V yakanın içinde
    poly(c, [-2.4, -5.9, 2.4, -5.9, 0, -0.6], '#f8f2e6', '#c8bca8')
    const vest = () => {
      c.moveTo(-2.2, -6)
      c.lineTo(-5.8, -4.6)
      c.quadraticCurveTo(-4, -2.8, -4.6, -0.8)
      c.lineTo(-5, 5.6)
      c.lineTo(5, 5.6)
      c.lineTo(4.6, -0.8)
      c.quadraticCurveTo(4, -2.8, 5.8, -4.6)
      c.lineTo(2.2, -6)
      c.lineTo(0, -1.2)
    }
    shape(c, vest, '#e8dcc0', '#8a7454')
    if (!halo) {
      c.save()
      c.beginPath()
      vest()
      c.closePath()
      c.clip()
      // boyuna şeritler: iki yaka simetrik
      for (const [x, w, col] of [[-5.4, 0.9, '#7a4628'], [-3.9, 0.5, '#b8442e'], [-2.8, 1, '#7a4628'], [-1.2, 0.5, '#b8442e'], [0.7, 0.5, '#b8442e'], [1.8, 1, '#7a4628'], [3.4, 0.5, '#b8442e'], [4.5, 0.9, '#7a4628']] as const) {
        c.fillStyle = col
        c.fillRect(x, -6.2, w, 12)
      }
      // dokuma izi ve ışık: sol omuz ılık, sağ etek gölgede
      for (let y = -4.6; y < 5.6; y += 1.3) line(c, [-6, y, 6, y + 0.15], 0.18, 'rgba(255,246,226,0.3)', false)
      dab(c, -3.4, -4, 2.2, 1, 'rgba(255,246,226,0.45)', -0.4)
      dab(c, 3.4, 3.6, 2.6, 2.4, 'rgba(50,26,40,0.24)')
      c.restore()
    }
    // ön açıklık
    line(c, [0, -1.2, 0, 5.6], 0.35, 'rgba(70,40,26,0.85)', false)
    // kuşak: belde renkli dokuma bant, sağda düğüm ve sarkan püskül
    poly(c, [-4.9, 1.2, 4.9, 1.2, 5, 3, -5, 3], '#c23a2e', '#7a1c1c')
    for (let i = 0; i < 6; i++) dab(c, -3.9 + i * 1.5, 2.1, 0.38, 0.38, i % 2 ? '#f2c94a' : '#3e8a6a')
    ell(c, 4.4, 2.2, 1.1, 1.2, '#d84a3a', '#7a1c1c')
    for (const [dx, col] of [[-0.5, '#f2c94a'], [0.1, '#c23a2e'], [0.7, '#3e8a6a']] as const) line(c, [4.4 + dx * 0.4, 3.2, 4.6 + dx, 6.4], 0.4, col, false)
  },
  // Zeytin: Atina'nın zeytin dalı; kıvrık ince dal, ince uzun gümüşi-yeşil yapraklar (alt yüzü gümüş), iki olgun mor zeytin
  // ve bir yeşil zeytin; ışık sol üstte
  atina: (c) => {
    line(c, [-5.6, 4.6, -2.4, 1.6, 1, -1.2, 5, -5.2], 0.7, '#6a5034')
    line(c, [-0.6, 0.2, 0.4, 3.4], 0.45, '#6a5034')
    // yapraklar: dal boyunca iki yana, uçları sivri ince mercek
    const leaf = (x: number, y: number, a: number, len: number, dark: boolean) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      shape(
        c,
        () => {
          c.moveTo(0, 0)
          c.quadraticCurveTo(len * 0.5, -1.05, len, 0)
          c.quadraticCurveTo(len * 0.5, 1.05, 0, 0)
        },
        dark ? '#5e7a3e' : '#8aa462',
        '#34481e',
      )
      line(c, [0.4, 0, len - 0.5, 0], 0.18, dark ? 'rgba(200,214,170,0.6)' : 'rgba(236,240,214,0.75)', false)
      c.restore()
    }
    leaf(-3.6, 3, -2.1, 3.6, false)
    leaf(-2.6, 2, 0.55, 3.4, true)
    leaf(-0.4, 0.2, -1.95, 3.8, false)
    leaf(1.2, -1.4, 0.45, 3.4, true)
    leaf(2.6, -2.8, -1.85, 3.4, false)
    leaf(4, -4.2, 0.2, 2.8, true)
    leaf(5, -5.2, -1.2, 2.4, false)
    // zeytinler: iki olgun mor, biri yeşil; sapları dala
    line(c, [2.4, -2.4, 3.2, 0.4], 0.35, '#6a5034', false)
    for (const [x, y, rx, ry, fill, edge] of [[0.4, 4.2, 1.5, 1.95, '#5a2e5a', '#2a1230'], [3.4, 1.8, 1.45, 1.9, '#6e3a6a', '#2e1434'], [-2.6, 5.2, 1.3, 1.7, '#8ea24a', '#4a5a1e']] as const) {
      ell(c, x, y, rx, ry, fill, edge, -0.25)
      dab(c, x + 0.4, y + 0.6, rx * 0.6, ry * 0.5, 'rgba(30,10,40,0.3)', -0.25)
      dab(c, x - 0.5, y - 0.7, 0.5, 0.32, 'rgba(255,240,255,0.8)', -0.6)
    }
  },
  // Gelato: Roma dondurmacısından gofret külahta iki top; altta fıstık yeşili, üstte çilek pembesi, tepede küçük gofret dilimi
  roma: (c) => {
    // öbür hatıralarla aynı boyda dursun: külah ve iki top yukarı uzun, biraz küçültülüp ortalanır
    c.save()
    c.translate(0, 1.1)
    c.scale(0.86, 0.86)
    // külah: altın gofret, çapraz kafes
    const cone = () => {
      c.moveTo(-3.4, -0.6)
      c.lineTo(3.4, -0.6)
      c.lineTo(0.2, 6.6)
      c.lineTo(-0.2, 6.6)
    }
    shape(c, cone, '#e0a85a', '#8a5a2a')
    if (!halo) {
      for (let i = 0; i < 4; i++) {
        line(c, [-3 + i * 1.7, -0.4, 0.4 + i * 0.55, 6.2 - i * 1.3], 0.22, 'rgba(140,84,36,0.7)', false)
        line(c, [3 - i * 1.7, -0.4, -0.4 - i * 0.55, 6.2 - i * 1.3], 0.22, 'rgba(140,84,36,0.7)', false)
      }
      dab(c, -1.4, 1.4, 0.8, 2, 'rgba(255,236,190,0.45)', -0.4)
    }
    // alt top: fıstık; külahın ağzına taşan dalgalı etek
    const scoop = (y: number, r: number, fill: string, edge: string, lit: string, shade: string) => {
      shape(
        c,
        () => {
          c.moveTo(-r - 0.3, y + 0.8)
          c.quadraticCurveTo(-r - 0.6, y - r * 1.15, 0, y - r * 1.1)
          c.quadraticCurveTo(r + 0.6, y - r * 1.15, r + 0.3, y + 0.8)
          for (let i = 0; i < 5; i++) c.quadraticCurveTo(r + 0.3 - (i + 0.5) * ((2 * r + 0.6) / 5), y + 1.9, r + 0.3 - (i + 1) * ((2 * r + 0.6) / 5), y + 0.9)
        },
        fill,
        edge,
      )
      dab(c, 1.2, y, r * 0.6, r * 0.45, shade)
      dab(c, -1.3, y - r * 0.55, r * 0.42, r * 0.26, lit, -0.4)
    }
    scoop(-1.2, 3.6, '#bcd88a', '#5a7a34', 'rgba(250,255,232,0.8)', 'rgba(60,90,40,0.25)')
    for (const [x, y] of [[-1.8, -2.2], [0.6, -1.4], [2, -2.8]] as const) dab(c, x, y, 0.32, 0.22, '#7a9a44')
    scoop(-4.6, 2.9, '#f6b4c4', '#a8506a', 'rgba(255,246,248,0.85)', 'rgba(150,50,90,0.22)')
    for (const [x, y] of [[-1, -5.4], [1.2, -4.8], [0.2, -6.2]] as const) dab(c, x, y, 0.3, 0.2, '#c83a5a')
    // gofret dilimi
    poly(c, [1.6, -7.2, 3.2, -9, 3.9, -8.4, 2.4, -6.6], '#f0c878', '#9a6a2a')
    c.restore()
  },
  // Kruvasan: fırından yeni çıkmış altın hilal; ortada tombul, uçlara incelip aşağı kıvrılan kat kat hamur sargısı (her kat
  // ayrı tombul dilim, uçtan ortaya doğru üst üste), cilalı tepede ılık parıltı
  paris: (c) => {
    const LOBES: [number, number, number, number, number, string][] = [
      [-6.4, 2.6, 0.8, 1.2, -1.1, '#c8843a'],
      [6.4, 2.6, 0.8, 1.2, 1.1, '#c8843a'],
      [-5.2, 0.8, 1.4, 2, -0.85, '#d89444'],
      [5.2, 0.8, 1.4, 2, 0.85, '#d89444'],
      [-3.2, -1, 2, 2.8, -0.45, '#e0a04e'],
      [3.2, -1, 2, 2.8, 0.45, '#e0a04e'],
      [0, -1.6, 2.6, 3.4, 0, '#e8ac58'],
    ]
    for (const [x, y, rx, ry, rot, fill] of LOBES) {
      ell(c, x, y, rx, ry, fill, '#8a5420', rot)
      if (!halo) {
        dab(c, x - rx * 0.35 + rot * 0.4, y - ry * 0.45, rx * 0.42, ry * 0.3, 'rgba(255,226,160,0.6)', rot - 0.3)
        dab(c, x + rx * 0.3, y + ry * 0.5, rx * 0.5, ry * 0.25, 'rgba(120,60,20,0.25)', rot)
      }
    }
    if (!halo) dab(c, -0.7, -3.6, 1, 0.45, 'rgba(255,250,230,0.85)', -0.3)
  },
  // Stroopwafel: iki ince gözlemeli gofret arasında karamel şurup; üstte ızgara deseni, kenardan sızan karamel, ışık sol üstte
  amsterdam: (c) => {
    ell(c, 0, 1.6, 6, 2.6, '#c8883a', '#7a4a1a')
    ell(c, 0, 0.7, 5.8, 2.4, '#a8541e')
    dab(c, 3.8, 1.8, 0.9, 0.7, '#c0661e')
    ell(c, 0, -0.5, 6, 2.6, '#e0aa56', '#8a5a20')
    if (!halo) {
      // ızgara: eşkenar dörtgen gözler, kenara yaklaştıkça küçülür
      for (let i = -6; i <= 6; i++)
        for (let j = -3; j <= 3; j++) {
          const x = i * 1.25 + (j % 2 ? 0.62 : 0)
          const y = -0.5 + j * 0.62
          const d = (x / 5.2) ** 2 + ((y + 0.5) / 2.1) ** 2
          if (d < 0.85) dab(c, x, y, 0.42 * (1 - d * 0.4), 0.2, 'rgba(150,90,32,0.6)')
        }
      dab(c, -2.2, -1.6, 2.2, 0.6, 'rgba(255,236,190,0.55)', -0.1)
      dab(c, -2.8, -1.8, 0.8, 0.25, 'rgba(255,252,236,0.85)')
    }
    // karamel damlası
    poly(c, [-4.6, 1.8, -3.8, 1.8, -4, 3.6, -4.3, 3.9, -4.6, 3.6], '#a8541e')
  },
  // Trdelník: şişte pişmiş, sarmal sarılmış hamur boru; tarçınlı şeker ve badem kırığı, ağzında krem ve çilek
  prag: (c) => {
    // öbür hatıralarla aynı boyda dursun: boru ve tepesindeki krem uzun, biraz küçültülüp ortalanır
    c.save()
    c.translate(0, 0.6)
    c.scale(0.88, 0.88)
    const body = () => {
      c.moveTo(-3.6, 6.4)
      c.lineTo(-2.8, -3)
      c.lineTo(2.8, -3)
      c.lineTo(3.6, 6.4)
    }
    shape(c, body, '#d08a3e', '#7a4418')
    if (!halo) {
      // sarmal sargı: çapraz koyu kızarmış şeritler ve aralarında açık hamur
      for (let k = 0; k < 7; k++) {
        const y = -2.6 + k * 1.35
        const hw = 2.85 + (y + 3) * 0.085
        line(c, [-hw, y + 0.9, hw, y], 0.55, 'rgba(120,58,20,0.7)', false)
        line(c, [-hw + 0.3, y + 0.35, hw - 0.6, y - 0.4], 0.35, 'rgba(255,214,150,0.55)', false)
      }
      for (const [x, y] of [[-1.6, -1.6], [1.2, 0.4], [-0.6, 2.2], [1.8, 3.6], [-2, 4.6], [0.4, 5.4], [-1.2, 0.8]] as const) dab(c, x, y, 0.32, 0.22, '#fbf0d8')
      for (const [x, y] of [[0.4, -1.2], [-1.8, 2.8], [2, 1.8]] as const) dab(c, x, y, 0.5, 0.3, '#f0d6a4', 0.5)
      dab(c, -2, 1.6, 0.8, 3.8, 'rgba(255,226,170,0.35)')
    }
    // ağızda krem ve çilek
    puff(c, 0, -3.8, 2.6, 1.3, 9, 1.2, '#fbf6ea', '#d8c8b4')
    shape(
      c,
      () => {
        c.moveTo(-0.2, -6.6)
        c.quadraticCurveTo(1.8, -7.2, 1.8, -5.4)
        c.quadraticCurveTo(1.2, -4, 0.4, -4.6)
        c.quadraticCurveTo(-0.6, -5.2, -0.2, -6.6)
      },
      '#e0384a',
      '#8a1a2a',
    )
    line(c, [0.6, -6.8, 0.2, -7.6, 1.2, -7.4], 0.5, '#4e8a3a', false)
    dab(c, 0.4, -5.9, 0.35, 0.2, 'rgba(255,240,230,0.8)')
    c.restore()
  },
  // Sachertorte dilimi: koyu parlak çikolata sır, iki kat çikolatalı kek arasında kayısı reçeli, tepede çikolata mühür;
  // yanında bir kaşık krem şanti
  viyana: (c) => {
    // üst yüz: sırlı üçgen, uç solda
    poly(c, [-6.6, -0.6, 3.8, -0.8, 5.8, -4], '#3a2018', '#1e0e0a')
    // sağ yüz: kesilmemiş dış kenar, baştan aşağı sır
    poly(c, [3.8, -0.8, 5.8, -4, 5.8, 1.4, 3.8, 4.6], '#2e1810', '#160a06')
    // ön yüz: kesik yüzde katlar
    poly(c, [-6.6, -0.6, 3.8, -0.8, 3.8, 4.6, -6.6, 4.4], '#6a3a24', '#3a1e12')
    if (!halo) {
      line(c, [-6.4, 0.1, 3.6, -0.1], 0.7, '#2e1810', false)
      line(c, [-6.3, 1.9, 3.6, 1.9], 0.55, '#e88a2a', false)
      line(c, [-6.3, 2.3, 3.6, 2.3], 0.25, 'rgba(255,200,120,0.6)', false)
      for (const [x, y] of [[-4, 1], [-1, 3.2], [1.8, 1.2], [-2.6, 3.6], [2.4, 3.6]] as const) dab(c, x, y, 0.3, 0.2, 'rgba(40,20,10,0.5)')
      dab(c, -1.4, -1.6, 2.6, 0.35, 'rgba(255,236,220,0.45)', -0.18)
      dab(c, 4.4, -1.6, 0.3, 1.4, 'rgba(255,236,220,0.35)')
    }
    // çikolata mühür, altın kenarlı
    ell(c, 1.6, -2.3, 1.4, 0.6, '#4a2a1e', '#1e0e0a')
    if (!halo) dab(c, 1.6, -2.4, 0.9, 0.3, 'rgba(232,184,74,0.7)')
    // krem şanti
    puff(c, 5.6, 4, 1.8, 1.3, 8, 1, '#fbf6ea', '#d8c8b4')
    if (!halo) dab(c, 5, 3.4, 0.7, 0.4, 'rgba(255,255,255,0.9)')
  },
  // Churros: beyaz porselen fincanda koyu sıcak çikolata, biri fincana batırılmış (ucu çikolatalı), biri önünde yatan iki
  // yıldız kesitli, şekerli çubuk; oluklar boyunca ılık ışık ve koyu kızarıklık
  barselona: (c) => {
    const churro = (x0: number, y0: number, x1: number, y1: number, dip: boolean) => {
      line(c, [x0, y0, x1, y1], 2.5, '#d48a3a')
      if (halo) return
      const dx = x1 - x0
      const dy = y1 - y0
      const l = Math.hypot(dx, dy)
      const nx = -dy / l
      const ny = dx / l
      // oluklar: koyu kızarık iki şerit, aralarında açık hamur
      for (const [k, col, w] of [[-0.55, 'rgba(140,70,24,0.65)', 0.35], [0.5, 'rgba(140,70,24,0.65)', 0.35], [-0.05, 'rgba(255,214,150,0.7)', 0.4]] as const)
        line(c, [x0 + nx * k, y0 + ny * k, x1 + nx * k, y1 + ny * k], w, col, false)
      // şeker taneleri: konumdan türeyen sabit benekler
      for (let i = 1; i < 7; i++) {
        const u = i / 7
        const off = Math.sin(i * 2.7) * 0.8
        dab(c, x0 + dx * u + nx * off, y0 + dy * u + ny * off, 0.26, 0.2, '#fffaf0')
      }
      if (dip) line(c, [x1 - dx * 0.22, y1 - dy * 0.22, x1, y1], 2.6, '#5a2a16')
    }
    // fincan: ardında batırılmış churro
    churro(-6, -6, 2.4, 0.4, true)
    shape(
      c,
      () => {
        c.moveTo(0.4, 0)
        c.lineTo(7, 0)
        c.quadraticCurveTo(6.8, 5.4, 3.7, 5.6)
        c.quadraticCurveTo(0.6, 5.4, 0.4, 0)
      },
      '#f6eee2',
      '#b8a48c',
    )
    ring(c, 7.2, 2.2, 1.3, 0.7, '#f6eee2', '#9a8a74')
    ell(c, 3.7, 0.1, 3.2, 0.95, '#5a2a16', '#2e140a')
    if (!halo) {
      dab(c, 2.8, -0.1, 1.2, 0.3, 'rgba(200,130,90,0.55)')
      dab(c, 1.8, 2.4, 0.5, 1.6, 'rgba(255,255,255,0.7)')
    }
    // önde yatan churro
    churro(-7, 4.6, -0.6, 3, false)
  },
  // Pastel de nata: kat kat çıtır hamur kabında muhallebi; tepesinde fırının kararttığı karamel lekeleri, üstte tarçın tozu
  lizbon: (c) => {
    // kabın yan yüzü: sarmal katları gösteren altın hamur
    shape(
      c,
      () => {
        c.moveTo(-6.4, -0.6)
        c.lineTo(-5.2, 4.4)
        c.quadraticCurveTo(0, 6.6, 5.2, 4.4)
        c.lineTo(6.4, -0.6)
      },
      '#d8934a',
      '#8a5420',
    )
    if (!halo) for (let i = 0; i < 4; i++) line(c, [-6 + i * 0.3, 0.6 + i * 1.1, 0, 2.2 + i * 1.1, 6 - i * 0.3, 0.6 + i * 1.1], 0.3, i % 2 ? 'rgba(255,220,160,0.6)' : 'rgba(130,70,26,0.55)', false)
    // hamur ağzı ve muhallebi
    ell(c, 0, -0.8, 6.6, 3.2, '#e8ac5e', '#9a6026')
    ell(c, 0, -0.9, 5.2, 2.4, '#f8d878', '#c89a3a')
    if (!halo) {
      // karamel lekeleri: koyu çekirdek, çevresinde yanık kahve hale
      for (const [x, y, r] of [[-2.2, -1.4, 1.2], [1.6, -0.4, 1.4], [2.8, -2, 0.8], [-0.4, 0.2, 0.7], [-3.4, -0.2, 0.6]] as const) {
        dab(c, x, y, r * 1.5, r * 0.8, 'rgba(176,92,30,0.45)')
        dab(c, x, y, r, r * 0.55, 'rgba(90,40,14,0.85)')
      }
      dab(c, -1.6, -2.4, 1.8, 0.4, 'rgba(255,248,220,0.7)')
      for (const [x, y] of [[0.6, -2], [-1.2, -0.8], [3.4, -0.6]] as const) dab(c, x, y, 0.2, 0.15, 'rgba(110,60,30,0.8)')
    }
  },
  // Scone: altın kabuklu yuvarlak çörek, ortadan bölünmüş; üstünde kaymak (clotted cream) ve parlak çilek reçeli
  londra: (c) => {
    // alt yarı: kısa silindir, yanı açık hamur, üstü kesik yüz
    shape(
      c,
      () => {
        c.moveTo(-6, 0.4)
        c.lineTo(-5.6, 4.2)
        c.quadraticCurveTo(0, 6.4, 5.6, 4.2)
        c.lineTo(6, 0.4)
      },
      '#d49a52',
      '#8a5a22',
    )
    if (!halo) {
      line(c, [-5.6, 2.2, 0, 3.6, 5.6, 2.2], 0.45, 'rgba(255,230,180,0.6)', false)
      for (const [x, y] of [[-3.6, 3.6], [2.6, 4.2], [-0.6, 4.6]] as const) dab(c, x, y, 0.5, 0.3, 'rgba(130,76,30,0.5)')
    }
    ell(c, 0, 0.4, 6, 2.6, '#f2dcaa', '#b8925a')
    if (!halo) for (const [x, y] of [[-3.8, 0.6], [3.6, 1.2], [4.2, -0.2], [-2.6, 1.6]] as const) dab(c, x, y, 0.35, 0.22, 'rgba(170,120,60,0.6)')
    // kaymak: kabarık krem
    puff(c, 0, -1.2, 4, 1.8, 10, 1.4, '#fbf2d8', '#d8c49a')
    // reçel: parlak koyu kırmızı damla, yanından süzülen
    shape(
      c,
      () => {
        c.moveTo(-2.6, -2.6)
        c.quadraticCurveTo(-2.4, -5.4, 0.4, -5.2)
        c.quadraticCurveTo(3, -5, 2.8, -2.6)
        c.quadraticCurveTo(2.6, -1.2, 1.2, -1.6)
        c.quadraticCurveTo(0.6, 0.2, -0.2, -1.4)
        c.quadraticCurveTo(-2.6, -1.2, -2.6, -2.6)
      },
      '#c8283a',
      '#6a0e1a',
    )
    if (!halo) {
      dab(c, -0.8, -4, 0.9, 0.5, 'rgba(255,220,220,0.75)')
      dab(c, 1.4, -3, 0.5, 0.3, 'rgba(120,10,30,0.6)')
    }
  },
  // Currywurst: beyaz karton tabakta dilim dilim sosis, üstünde parlak köri sosu ve köri tozu, bir dilime saplanmış küçük
  // kırmızı plastik çatal
  berlin: (c) => {
    // tabağın içi (koyu), dilimler, sos, sonra tabağın ön yüzü dilimlerin altını örter
    ell(c, 0, -0.6, 7.2, 2.4, '#d8ccb4', '#a8987c')
    // dilimler: kızarmış kenar, açık pembe kesik yüz; arka sıra yüksekte
    for (const [x, y, r] of [[-3.4, -3.6, 0.1], [-0.4, -4, -0.2], [2.6, -3.6, 0.2], [-4.8, -1.4, -0.2], [-1.9, -1.6, 0.15], [1.1, -1.6, -0.1], [4, -1.4, 0.25]] as const) {
      ell(c, x, y, 1.9, 1.4, '#a84a26', '#5e2210', r)
      dab(c, x - 0.2, y - 0.3, 1.35, 0.95, '#e4987a', r)
      dab(c, x - 0.6, y - 0.6, 0.5, 0.25, 'rgba(255,230,214,0.7)', r)
    }
    // köri sosu: dilimlerin üstünde zikzak akan parlak kırmızı-turuncu şerit
    line(c, [-5.6, -2.2, -3.6, -4.2, -2.4, -1.4, -0.6, -4.6, 0.8, -1.6, 2.4, -4.4, 3.6, -1.6, 5.2, -3], 1.15, '#e0502a')
    if (!halo) {
      line(c, [-5.2, -2.6, -3.8, -4.2], 0.35, 'rgba(255,214,180,0.8)', false)
      line(c, [-0.9, -4.3, 0.2, -2.6], 0.35, 'rgba(255,214,180,0.8)', false)
      for (const [x, y] of [[-4.2, -2.4], [-1.4, -3], [1.6, -3.2], [3.6, -3.4], [0.2, -4.6], [-2.8, -4.4], [4.6, -1.6]] as const) dab(c, x, y, 0.3, 0.24, '#f6b030')
    }
    shape(
      c,
      () => {
        c.moveTo(7.2, -0.6)
        c.ellipse(0, -0.6, 7.2, 2.4, 0, 0, Math.PI)
        c.lineTo(-5.6, 4.4)
        c.quadraticCurveTo(0, 5.4, 5.6, 4.4)
      },
      '#f6f0e4',
      '#b4a68c',
    )
    if (!halo) {
      line(c, [-6.6, 1.2, 0, 2.8, 6.6, 1.2], 0.35, 'rgba(180,164,136,0.6)', false)
      dab(c, -3.4, 2.4, 1.4, 0.8, 'rgba(255,255,255,0.6)')
      // tabağın yanında küçük kırmızı-sarı damga
      dab(c, 3, 3.2, 1, 0.5, 'rgba(214,72,42,0.55)')
    }
    // çatal: kırmızı plastik, iki dişli
    line(c, [3, -3.4, 5.4, -7.2], 0.7, '#e0302e')
    poly(c, [4.8, -7.4, 6.2, -8.2, 6.6, -7.4, 5.6, -6.6], '#e0302e')
    line(c, [5.4, -7.9, 5.2, -10], 0.5, '#e0302e')
    line(c, [6.3, -7.5, 6.6, -9.6], 0.5, '#e0302e')
    if (!halo) line(c, [3.3, -3.9, 5, -6.8], 0.25, 'rgba(255,210,200,0.7)', false)
  },
  // Murano Boncuğu: ışıyan millefiori cam boncuk; kobalt cam gövde, yüzeyinde bin çiçek (murrina) pulları ve altın
  // aventurin sarmalı, iki ucundaki delikten geçen ince altın ip, büyük cam parıltısı
  venedik: (c) => {
    if (!halo) {
      // camın kendi ışığı: soğuk mavi-turkuaz hale
      c.globalAlpha *= 0.5
      for (const r of [8.4, 7]) dab(c, 0, 0, r, r * 0.86, 'rgba(110,210,255,0.35)')
      c.globalAlpha *= 2
    }
    // ip: deliğin iki ucundan çıkan altın sicim
    line(c, [-8.4, 1.6, -6.6, 0.2, -5.4, 0], 0.4, '#e0b04a', false)
    line(c, [5.4, 0, 6.8, -0.4, 8.2, -2.2], 0.4, '#e0b04a', false)
    ell(c, 0, 0, 6, 5, '#2448b8', '#10205e')
    if (!halo) {
      // murrina: dış halka renk, beyaz yaprak çemberi, ortada göbek
      for (const [x, y, r, o, k] of [[-2.6, -1.6, 1.7, '#e8404a', '#ffd23a'], [1.6, -2.4, 1.5, '#2ea84a', '#ff6aa0'], [2.8, 1.4, 1.6, '#f6c040', '#e8404a'], [-1.2, 2.2, 1.4, '#9a3ad0', '#ffd23a'], [-4.6, 1, 0.9, '#ff8a2a', '#fff8e8'], [4.6, -1.2, 0.9, '#e8404a', '#ffd23a']] as const) {
        dab(c, x, y, r, r * 0.9, o)
        for (let i = 0; i < 6; i++) dab(c, x + Math.cos(i * 1.05) * r * 0.6, y + Math.sin(i * 1.05) * r * 0.56, r * 0.2, r * 0.2, '#fff8e8')
        dab(c, x, y, r * 0.3, r * 0.3, k)
      }
      // altın aventurin sarmalı
      line(c, [-5, -2.6, -3, -3.8, 0, -4.2, 3.2, -3.6, 5, -2], 0.35, 'rgba(255,216,106,0.85)', false)
      line(c, [-5, 2.8, -2, 4, 1.4, 4.2, 4.6, 3], 0.3, 'rgba(255,216,106,0.7)', false)
      // deliğin ağzı (iki uçta koyu) ve cam parıltısı
      dab(c, -5.7, 0, 0.5, 1, '#0c1640')
      dab(c, 5.7, 0, 0.5, 1, '#0c1640')
      dab(c, -2.6, -3, 2.2, 1, 'rgba(255,255,255,0.45)', -0.4)
      dab(c, -3.2, -3.3, 0.9, 0.4, 'rgba(255,255,255,0.95)', -0.4)
      dab(c, 3.4, 3, 1.4, 0.5, 'rgba(170,230,255,0.45)', -0.4)
    }
  },
  // Kürtős: Macar baca keki; şişte közde dönerek pişmiş sarmal hamur boru, dışı karamelleşmiş şeker kabuğu, içi boş;
  // alt yarısı Macar bayrağı şeritli kâğıt kılıfta, ağzından buhar tüter
  budapeste: (c) => {
    c.save()
    c.rotate(-0.62)
    // boru: sağ ucu açık (içi görünür), sol ucu kılıfta
    shape(c, () => c.roundRect(-7, -3.2, 13.4, 6.4, 1.6), '#d48a34', '#7a4414')
    if (!halo) {
      // sarmal sargı: çapraz koyu karamel şeritleri, aralarında açık hamur ve şeker parıltısı
      for (let k = 0; k < 7; k++) {
        const x = -5.6 + k * 1.9
        line(c, [x - 1.2, 3, x + 1.2, -3], 0.6, 'rgba(130,62,16,0.7)', false)
        line(c, [x - 0.4, 3, x + 1.9, -3], 0.4, 'rgba(255,214,140,0.6)', false)
      }
      for (const [x, y] of [[-3.4, -1.6], [-0.4, 1], [2, -2], [3.8, 1.6], [-1.8, 2.2], [0.8, -0.6], [4.6, -1]] as const) dab(c, x, y, 0.34, 0.26, '#fff6e0')
      dab(c, 0, -2.1, 5.6, 0.55, 'rgba(255,236,196,0.55)')
    }
    // açık uç: içi boş halka
    ell(c, 6.4, 0, 1.5, 3.2, '#e8b064', '#8a4e18')
    ell(c, 6.5, 0, 0.9, 2.3, '#7a3e12')
    if (!halo) dab(c, 6.7, 0.6, 0.4, 1.2, 'rgba(250,214,160,0.7)')
    // kâğıt kılıf: kırmızı-beyaz-yeşil şerit
    shape(c, () => c.roundRect(-7.6, -3.7, 5.6, 7.4, 1), '#f6f0e2', '#b4a48a')
    if (!halo) {
      line(c, [-6.8, -3.4, -6.8, 3.4], 0.8, '#d8343a', false)
      line(c, [-5.8, -3.4, -5.8, 3.4], 0.8, '#fbf6ec', false)
      line(c, [-4.8, -3.4, -4.8, 3.4], 0.8, '#3a9a4a', false)
      dab(c, -3.2, -2, 0.6, 1.4, 'rgba(255,255,255,0.7)')
    }
    c.restore()
    // ağzından tüten buhar
    if (!halo)
      for (const [x, y, r] of [[5, -6.4, 0.9], [6, -8, 0.7]] as const) dab(c, x, y, r * 1.4, r, 'rgba(255,255,255,0.55)')
  },
  // Bagel: parlak, koyu altın kabuklu halka; üstünde susam ve haşhaş, ortası delik
  newyork: (c) => {
    shape(
      c,
      () => {
        c.ellipse(0, 0.6, 6.8, 4.6, 0, 0, Math.PI * 2)
        c.moveTo(2.2, 0.2)
        c.ellipse(0, 0.2, 2.2, 1.3, 0, 0, Math.PI * 2, true)
      },
      '#c8803a',
      '#7a4416',
    )
    if (!halo) {
      // haşlanmış kabuğun parlaklığı
      dab(c, -3, -1.8, 2.6, 0.9, 'rgba(255,226,170,0.55)')
      dab(c, 3.4, 3, 2.2, 0.8, 'rgba(110,56,20,0.35)')
      // susam ve haşhaş
      for (const [x, y] of [[-4.6, -0.4], [-3, -2.6], [-0.6, -3], [2.4, -2.8], [4.4, -1], [5, 1.4], [-5.2, 1.6], [3.4, 3.4], [-2.4, 3.8]] as const) dab(c, x, y, 0.45, 0.25, '#f8ecc8')
      for (const [x, y] of [[-1.6, -3.2], [1, -2.6], [4.8, 0.2], [-4.2, 2.8], [0.8, 4]] as const) dab(c, x, y, 0.25, 0.25, '#2a2224')
    }
  },
  // Alebrije: kâğıt hamurundan, nokta nokta boyalı kanatlı küçük düş hayvanı (mor gövde, turuncu kanat, benekli kuyruk)
  meksiko: (c) => {
    // kanat: turuncu, sarı şeritli
    shape(
      c,
      () => {
        c.moveTo(-1, -2.6)
        c.quadraticCurveTo(-2.6, -8.6, 3.4, -7.8)
        c.quadraticCurveTo(2.4, -4.6, 1.6, -2.4)
      },
      '#f4a43a',
      '#a8601a',
    )
    // kıvrık kuyruk
    line(c, [-5, 0.4, -7.4, -1.6, -6.8, -4], 1.4, '#46a8d8', true)
    // gövde: mor, dört kısa bacak
    for (const x of [-3.6, -1.6, 1.6, 3.4]) line(c, [x, 1.6, x + 0.2, 4.6], 1.1, '#7a3a9a', true)
    ell(c, 0, 0.6, 5.4, 3, '#a85ad0', '#5a2a7a')
    // baş: pembe, sivri kulaklar
    ell(c, 5.2, -1.6, 2.6, 2.2, '#e8467a', '#8a1a42')
    shape(
      c,
      () => {
        c.moveTo(4, -3.2)
        c.lineTo(4.2, -5.8)
        c.lineTo(5.6, -3.6)
      },
      '#e8467a',
      '#8a1a42',
    )
    if (!halo) {
      // nokta nokta boyalı desen
      const DOT = ['#f2d43a', '#46a8d8', '#8ac43a', '#ffffff']
      for (let i = 0; i < 8; i++) dab(c, -3.8 + i * 1.1, 0.2 + (i % 2) * 1.2, 0.35, 0.35, DOT[i % DOT.length])
      for (const [x, y] of [[0.4, -6], [1.6, -5], [-0.6, -4.6]] as const) dab(c, x, y, 0.4, 0.4, '#f2d43a')
      dab(c, 6, -2, 0.55, 0.55, '#ffffff')
      dab(c, 6.1, -2, 0.3, 0.3, '#1e1424')
    }
  },
  // Marakas: iki kurutulmuş su kabağı, saplı; biri kırmızı biri sarı boyalı, üstünde dalga deseni
  havana: (c) => {
    const one = (x: number, rot: number, body: string, dark: string) => {
      c.save()
      c.translate(x, 0)
      c.rotate(rot)
      line(c, [0, 1, 0, 6], 1.3, '#8a5a34', true)
      ell(c, 0, -2.4, 3, 3.6, body, dark)
      if (!halo) {
        line(c, [-2.6, -2.6, -1, -3.6, 1, -1.8, 2.6, -2.8], 0.45, '#f8f0d8', false)
        dab(c, -1, -4.4, 1, 0.6, 'rgba(255,255,255,0.5)')
      }
      c.restore()
    }
    one(-2.4, -0.3, '#d83a3a', '#7a1414')
    one(2.4, 0.3, '#f2c232', '#9a6e0a')
  },
  // Brigadeiro: kakaolu koyu çikolata topu, üstü çikolata kırıntılı; kıvrımlı sarı-yeşil kâğıt kapsülün (forminha) içinde
  rio: (c) => {
    // kapsül: kenarı kıvrım kıvrım, ışık sol yanda
    shape(
      c,
      () => {
        c.moveTo(-6.4, 0.6)
        for (let i = 0; i <= 8; i++) c.lineTo(-6.4 + i * 1.6, i % 2 ? 1.6 : 0.4)
        c.lineTo(4.6, 5.2)
        c.quadraticCurveTo(0, 6.2, -4.6, 5.2)
        c.closePath()
      },
      '#f2c232',
      '#9a6e0a',
    )
    if (!halo) {
      for (let i = 0; i < 5; i++) line(c, [-4.4 + i * 2.2, 1.4, -3.6 + i * 1.8, 5.2], 0.4, '#2a9a5a', false)
      dab(c, -4.4, 3, 0.8, 1.8, 'rgba(255,248,210,0.55)')
    }
    // çikolata topu
    ell(c, 0, -2, 5.2, 4.6, '#5a3020', '#2e160c')
    if (!halo) {
      // kırıntılar: kısa, eğik çubuklar
      const BITS = [[-3.4, -3.6, 0.6], [-1.6, -5.4, -0.5], [0.6, -4.2, 0.9], [2.6, -5, 0.2], [3.6, -2.6, -0.8], [-3.8, -1, -0.3], [-1.2, -1.8, 0.4], [1.4, -0.6, -0.6], [3.4, 0, 0.3], [-2.2, 0.6, 0.8], [0.2, -6.2, 0.1]] as const
      for (const [x, y, a] of BITS) line(c, [x - Math.cos(a) * 0.7, y - Math.sin(a) * 0.7, x + Math.cos(a) * 0.7, y + Math.sin(a) * 0.7], 0.6, '#2a140a', false)
      dab(c, -2, -4.4, 1.8, 0.9, 'rgba(255,214,180,0.45)')
      dab(c, -2.6, -4.8, 0.5, 0.35, 'rgba(255,255,255,0.7)')
    }
  },
  // Alfajor: çikolataya batırılmış iki yumuşak bisküvi, aradan taşan karamel renkli dulce de leche; üstte beyaz çikolata çizgileri
  buenosaires: (c) => {
    // alt bisküvi: koyu çikolata kaplı kalın disk
    shape(
      c,
      () => {
        c.ellipse(0, 2.6, 6.6, 2.6, 0, 0, Math.PI)
        c.lineTo(-6.6, 0.8)
        c.ellipse(0, 0.8, 6.6, 2.6, 0, Math.PI, 0, true)
        c.closePath()
      },
      '#5a3220',
      '#2e160c',
    )
    // dulce de leche: kenardan taşan karamel bant
    shape(
      c,
      () => {
        c.ellipse(0, 0.4, 6.8, 2.5, 0, 0, Math.PI)
        c.lineTo(-6.8, -0.8)
        c.ellipse(0, -0.8, 6.8, 2.5, 0, Math.PI, 0, true)
        c.closePath()
      },
      '#d8913a',
      '#8a4e14',
    )
    // üst bisküvi: parlak çikolata kubbe
    shape(
      c,
      () => {
        c.ellipse(0, -1.6, 6.4, 2.6, 0, 0, Math.PI)
        c.lineTo(-6.4, -2.4)
        c.ellipse(0, -2.4, 6.4, 2.8, 0, Math.PI, 0, true)
        c.closePath()
      },
      '#6a3c24',
      '#2e160c',
    )
    ell(c, 0, -2.6, 6.2, 2.6, '#7a4628', '#3e1e10')
    if (!halo) {
      // çikolatanın parlaklığı, karamel damlası, beyaz çikolata çizgileri
      dab(c, -2.6, -3.6, 2.4, 0.8, 'rgba(255,226,190,0.45)')
      dab(c, 4.2, 0.6, 0.9, 0.7, '#e8a64a')
      dab(c, -5.4, 0.2, 0.7, 0.55, '#e8a64a')
      line(c, [-4.2, -2.2, -2.4, -3.8, -0.6, -2, 1.2, -3.8, 3, -2.2, 4.4, -3.4], 0.45, '#f6eedc', false)
      dab(c, 3.6, 3.2, 2, 0.6, 'rgba(30,12,6,0.35)')
    }
  },
  // Chullo: And Dağları'nın kulaklı örgü başlığı; kırmızı kubbe, sarı-turkuaz şeritlerde baklava deseni, tepede ponpon, iki yanda
  // kulaklık ve ucunda ponponlu örgü bağcık
  cusco: (c) => {
    // kulaklıklar ve bağcıklar
    for (const sx of [-1, 1]) {
      poly(c, [sx * 3.4, 1, sx * 5.8, 1, sx * 4.8, 4.6, sx * 4, 4.6], '#c8323a', '#7a141c')
      line(c, [sx * 4.4, 4.4, sx * 4.6, 6.6], 0.6, '#f2c232', true)
      ell(c, sx * 4.6, 7.2, 1, 1, '#2aa8a0', '#146a64')
    }
    // kubbe
    shape(
      c,
      () => {
        c.moveTo(-6, 1.4)
        c.quadraticCurveTo(-6.4, -6.2, 0, -6.6)
        c.quadraticCurveTo(6.4, -6.2, 6, 1.4)
        c.closePath()
      },
      '#c8323a',
      '#7a141c',
    )
    // alt bant: sarı zemin, kırmızı baklavalar
    shape(
      c,
      () => {
        c.moveTo(-6.1, -1.2)
        c.lineTo(6.1, -1.2)
        c.lineTo(6, 1.4)
        c.lineTo(-6, 1.4)
        c.closePath()
      },
      '#f2c232',
      '#9a6e0a',
    )
    if (!halo) {
      for (let i = 0; i < 5; i++) poly(c, [-4.8 + i * 2.4, 0.1, -3.9 + i * 2.4, -0.9, -3 + i * 2.4, 0.1, -3.9 + i * 2.4, 1.1], '#c8323a')
      // turkuaz şerit ve beyaz noktalar
      line(c, [-5.7, -3.4, 5.7, -3.4], 0.9, '#2aa8a0', false)
      for (let i = 0; i < 6; i++) dab(c, -4.4 + i * 1.8, -3.4, 0.3, 0.3, '#fff6e6')
      dab(c, -2.4, -5, 1.6, 0.6, 'rgba(255,230,220,0.45)', -0.3)
    }
    // tepedeki ponpon
    ell(c, 0, -7.4, 1.5, 1.4, '#f2c232', '#9a6e0a')
  },
  // Taiyaki: demir kalıpta pişen balık biçimli kek; çıtır altın-kahve kabuk, kalıbın bastığı pullar, yüzgeçler ve iri göz,
  // ağzından taşan tatlı kırmızı fasulye ezmesi (anko)
  tokyo: (c) => {
    // kuyruk yüzgeci: sağda yelpaze
    shape(
      c,
      () => {
        c.moveTo(3.6, -0.6)
        c.quadraticCurveTo(6.2, -3.4, 7.6, -5.2)
        c.quadraticCurveTo(7, -1.6, 7.8, 0.4)
        c.quadraticCurveTo(7.2, 2.6, 7.6, 4.6)
        c.quadraticCurveTo(5.8, 2.8, 3.6, 1.4)
        c.closePath()
      },
      '#c8822e',
      '#7a4210',
    )
    // gövde: solda yuvarlak baş, sağa incelen karın
    shape(
      c,
      () => {
        c.moveTo(-7, 0.2)
        c.quadraticCurveTo(-6.8, -4.6, -2, -4.9)
        c.quadraticCurveTo(2.4, -4.8, 4.4, -1.2)
        c.quadraticCurveTo(4.8, 0.4, 4.4, 1.8)
        c.quadraticCurveTo(2, 4.8, -2.4, 4.6)
        c.quadraticCurveTo(-6.6, 4.2, -7, 0.2)
        c.closePath()
      },
      '#d8913a',
      '#8a4e14',
    )
    // sırt ve karın yüzgeçleri
    poly(c, [-2.2, -4.8, 0.2, -6.6, 2.6, -4.2], '#c8822e', '#7a4210')
    poly(c, [-1, 4.5, 0.8, 6, 2.2, 3.8], '#c8822e', '#7a4210')
    if (!halo) {
      dab(c, -2.4, -2.6, 3.4, 1.3, 'rgba(255,226,170,0.5)', -0.15)
      // kalıbın bastığı pullar: küçük yaylar sıra sıra
      for (let row = 0; row < 3; row++)
        for (let k = 0; k < 3 - (row === 1 ? 0 : 1); k++) {
          const x = -0.6 + k * 1.8 + (row % 2) * 0.9
          const y = -1.8 + row * 1.6
          line(c, [x - 0.8, y - 0.3, x, y + 0.5, x + 0.8, y - 0.3], 0.35, 'rgba(122,62,14,0.7)', false)
        }
      // solungaç kıvrımı, kuyruk çizgileri
      line(c, [-3.8, -3, -3.2, 0, -3.8, 3], 0.45, 'rgba(122,62,14,0.75)', false)
      for (const y of [-2.6, 0.3, 3]) line(c, [4.6, y * 0.5, 7, y * 1.2], 0.3, 'rgba(122,62,14,0.6)', false)
      // kenardaki çıtır kalıp taşkını (hane): ince açık çizgi
      line(c, [-6.4, -2.2, -4.6, -4.3, -2, -4.6], 0.4, 'rgba(255,236,190,0.7)', false)
      // göz
      ell(c, -5, -1.3, 1, 1, '#f4e2b8', '#8a4e14')
      dab(c, -5.1, -1.3, 0.5, 0.55, '#3a1e0c')
      dab(c, -5.35, -1.6, 0.2, 0.2, 'rgba(255,255,255,0.85)')
      // ağızdan taşan anko
      ell(c, -6.6, 1.7, 0.8, 0.5, '#6a1e22', '#3a0a0e', -0.4)
      dab(c, -6.8, 1.55, 0.3, 0.15, 'rgba(255,180,170,0.5)')
    }
  },
  // Yatsuhashi: Kyoto'nun hediyelik tatlısı; arkada koto gibi kavisli, yivli, fırınlanmış tarçınlı bisküvi, önde üçgen katlanmış iki
  // yumuşak (nama) yatsuhashi: biri tarçınlı krem, biri matcha yeşili; katın arasından kırmızı fasulye ezmesi (anko) görünür
  kyoto: (c) => {
    // fırınlanmış yatsuhashi: koto gövdesi gibi kavisli şerit
    shape(
      c,
      () => {
        c.moveTo(-7.2, -1.4)
        c.quadraticCurveTo(0, -8.6, 7.2, -1.4)
        c.lineTo(7, 0.4)
        c.quadraticCurveTo(0, -6.4, -7, 0.4)
        c.closePath()
      },
      '#c8843a',
      '#7a4616',
    )
    if (!halo) {
      // koto telleri gibi boyuna yivler, üstte tarçın parıltısı
      line(c, [-6.2, -1.2, -3, -4.4, 0, -5.2, 3, -4.4, 6.2, -1.2], 0.35, 'rgba(122,70,22,0.7)', false)
      dab(c, -2.8, -4.2, 1.8, 0.45, 'rgba(255,226,170,0.55)', -0.45)
    }
    // tarçınlı nama yatsuhashi: altta fasulye ezmesi, üstte katlanan ince hamur
    poly(c, [-6.6, 6.4, 1.4, 6.4, -2.6, 0.2], '#6e2a2c', '#3e1216')
    poly(c, [-6.4, 5.4, 1.2, 5.4, -2.6, -0.2], '#ecd6a6', '#a8865a')
    // matcha nama yatsuhashi
    poly(c, [-0.6, 6.8, 7, 6.8, 3.2, 0.8], '#6e2a2c', '#3e1216')
    poly(c, [-0.4, 5.9, 6.8, 5.9, 3.2, 0.4], '#a2bc6a', '#5a7630')
    if (!halo) {
      // katın kıvrımı, tarçın ve matcha tozu, yumuşak parıltı
      line(c, [-5.4, 4.6, -2.6, 0.9, 0.2, 4.6], 0.35, 'rgba(168,134,90,0.7)', false)
      line(c, [0.6, 5.1, 3.2, 1.5, 5.8, 5.1], 0.35, 'rgba(90,118,48,0.7)', false)
      for (const [x, y] of [[-4, 4.2], [-2.2, 2.6], [-1.2, 4.6], [-3.4, 3.2]] as const) dab(c, x, y, 0.3, 0.3, 'rgba(150,90,40,0.55)')
      for (const [x, y] of [[2.4, 4.4], [4.4, 3.8], [3.4, 2.4]] as const) dab(c, x, y, 0.3, 0.3, 'rgba(60,96,30,0.5)')
      dab(c, -3.6, 2.2, 1, 0.5, 'rgba(255,250,236,0.6)', -0.9)
      dab(c, 2.2, 2.8, 0.9, 0.45, 'rgba(240,255,220,0.5)', -0.9)
    }
  },
  // Hotteok: Seul sokaklarının kışlık tatlı gözlemesi; katlanmış kâğıt bardağın içinde altın-kızıl, kenarları çıtır yassı pide,
  // ortasındaki yarıktan esmer şeker şurubu, tarçın ve ay çekirdeği taşar
  seul: (c) => {
    // gözleme: bardağın arkasından taşan yuvarlak, kızarmış yüz
    ell(c, 0, -2.2, 6.4, 5.2, '#d8913a', '#8a4e14')
    if (!halo) {
      dab(c, 0, -2, 5.2, 4.2, '#e8a84a')
      dab(c, -2.6, -4.6, 2.2, 1, 'rgba(255,236,196,0.55)', -0.3)
      // tavanın bıraktığı koyu kızarma lekeleri
      for (const [x, y] of [[3.4, -4.4], [-4.2, -1.2], [2.6, 0.4], [-1.4, -5.8]] as const) dab(c, x, y, 0.9, 0.6, 'rgba(140,70,20,0.45)')
      // kenarın çıtır, koyu kıvrımı
      line(c, [-5.6, -0.6, -6, -2.6, -5.2, -5, -3, -6.8], 0.5, 'rgba(150,80,24,0.6)', false)
      // ısırılmış köşeden taşan esmer şeker şurubu, ay çekirdekleri
      shape(
        c,
        () => {
          c.moveTo(1.2, -6.9)
          c.quadraticCurveTo(3.4, -5.6, 5.8, -4.4)
          c.quadraticCurveTo(4.8, -2.2, 3.6, -2.8)
          c.quadraticCurveTo(2.2, -4.6, 1.2, -6.9)
          c.closePath()
        },
        '#7a3c14',
        '#3e1a08',
      )
      dab(c, 3.2, -5, 1, 0.35, 'rgba(255,200,120,0.55)', 0.5)
      for (const [x, y] of [[4.4, -4], [2.6, -5.4]] as const) dab(c, x, y, 0.4, 0.25, '#f6eedc', 0.6)
      line(c, [5.4, -3.4, 5.8, -1.4], 0.7, '#8a4614', false)
    }
    // katlanmış kâğıt bardak: alta doğru daralan, ağzı kıvrık
    shape(
      c,
      () => {
        c.moveTo(-6, 0.6)
        c.lineTo(6, 0.6)
        c.lineTo(4.4, 7)
        c.lineTo(-4.4, 7)
        c.closePath()
      },
      '#f4ecd8',
      '#9a8a6a',
    )
    if (!halo) {
      line(c, [-6, 0.9, 6, 0.9], 0.8, '#c83a2e', false)
      line(c, [-5.3, 3.4, 5.3, 3.4], 0.5, '#2e7a6e', false)
      dab(c, -3.4, 4.6, 0.8, 1.6, 'rgba(255,255,255,0.6)', 0.2)
    }
  },
  // Tanghulu: bambu şişe dizilmiş beş kızıl alıç, üstleri camsı şeker kabuğuyla kaplı; şekerin parlaklığı ve topların dibinde
  // donmuş şeker damlası, şişin ucunda tutulacak çıplak bambu
  pekin: (c) => {
    // bambu şiş: sol alttan sağ üste çapraz, alt ucu çıplak
    line(c, [-6.6, 8, 5.4, -7.8], 0.9, '#d8b878', true)
    if (!halo) line(c, [-6.2, 7.2, -4.4, 4.8], 0.3, '#f2dca8', false)
    // alıçlar: alttan üste, her biri bir öncekinin biraz üstünde ve sağında; şeker kabuğu kızılı koyulaştırır
    const BALLS = [[-3.6, 4.2], [-1.6, 1.6], [0.4, -1], [2.4, -3.6], [4.2, -6]] as const
    for (const [x, y] of BALLS) ell(c, x, y, 2.3, 2.2, '#d42a24', '#7a0e10')
    if (!halo) {
      for (const [x, y] of BALLS) {
        // şekerin camsı parlaması ve tepedeki kuru çanak (alıcın burnu)
        dab(c, x - 0.9, y - 0.9, 0.9, 0.55, 'rgba(255,240,220,0.8)', -0.6)
        dab(c, x + 0.9, y + 1.1, 0.8, 0.35, 'rgba(255,170,150,0.45)', -0.6)
        dab(c, x + 1.4, y - 0.6, 0.35, 0.35, '#5a1a10')
      }
      // şekerin donup kaldığı ince kanat: en alttaki topun altında amber yaprak
      dab(c, -4.8, 6.4, 1.6, 0.5, 'rgba(242,196,96,0.75)', -0.5)
      dab(c, -5.2, 6.2, 0.6, 0.2, 'rgba(255,248,220,0.85)', -0.5)
    }
  },
  // Mangolu pirinç (khao niao mamuang): muz yaprağının üstünde tepecik yapışkan pirinç, üstünde hindistancevizi kreması ve çıtır
  // sarı maş fasulyesi; yanında yelpaze gibi dilimlenmiş olgun sarı mango
  bangkok: (c) => {
    // muz yaprağı: uçları sivri, ortası damarlı yeşil tabak
    shape(
      c,
      () => {
        c.moveTo(-7.6, 2.4)
        c.quadraticCurveTo(-2, 6.2, 7.6, 2.6)
        c.quadraticCurveTo(1, 0.2, -7.6, 2.4)
        c.closePath()
      },
      '#3e9a4a',
      '#1e5a2a',
    )
    if (!halo) {
      line(c, [-7, 2.5, 7, 2.7], 0.35, '#8ad07a', false)
      for (let i = 0; i < 6; i++) line(c, [-5 + i * 2, 2.6, -4.2 + i * 2, 4.4], 0.25, 'rgba(30,90,42,0.6)', false)
    }
    // yapışkan pirinç: inci beyazı tepecik
    shape(
      c,
      () => {
        c.moveTo(-6, 2.6)
        c.quadraticCurveTo(-6.4, -3.4, -2.2, -3.6)
        c.quadraticCurveTo(1.4, -3.4, 1.2, 2.6)
        c.closePath()
      },
      '#f6f0e2',
      '#b8ac94',
    )
    if (!halo) {
      for (const [x, y, r] of [[-4.6, 0.6, 0.4], [-3.2, -1.6, -0.3], [-1.4, 0, 0.6], [-0.2, 1.4, -0.5], [-4, 1.8, 0.2], [-2.2, 1.6, -0.2], [0.2, -1.2, 0.5], [-5, -0.8, -0.6], [-2.8, 0.4, 0.1]] as const) {
        dab(c, x + 0.15, y + 0.15, 0.6, 0.3, 'rgba(184,168,140,0.45)', r)
        dab(c, x, y, 0.5, 0.26, '#ffffff', r)
      }
      // hindistancevizi kreması: üstten süzülen akı
      shape(
        c,
        () => {
          c.moveTo(-5, -2.2)
          c.quadraticCurveTo(-2.2, -4.4, 0.4, -2)
          c.quadraticCurveTo(0.2, -0.6, -0.6, -1)
          c.quadraticCurveTo(-1.4, -0.4, -2, -1.4)
          c.quadraticCurveTo(-3.2, -0.6, -3.6, -1.6)
          c.quadraticCurveTo(-4.6, -1, -5, -2.2)
          c.closePath()
        },
        '#fffdf6',
        '#d8ccb4',
      )
      for (const [x, y] of [[-3.4, -2.8], [-2.2, -3.2], [-1.2, -2.6], [-2.8, -2.2]] as const) dab(c, x, y, 0.35, 0.3, '#e8b832')
      dab(c, -4.2, -2.6, 1.2, 0.6, 'rgba(255,255,255,0.8)', -0.4)
    }
    // mango dilimleri: yelpaze gibi açılmış, dışı turuncu, içi altın sarısı
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(2.6 + i * 1.1, 2.2 - i * 0.2)
      c.rotate(-1 + i * 0.32)
      shape(
        c,
        () => {
          c.moveTo(-0.6, 0.6)
          c.quadraticCurveTo(-1.2, -4.6, 1.6, -5.6)
          c.quadraticCurveTo(2.2, -2.4, 0.8, 0.6)
          c.closePath()
        },
        i === 3 ? '#f8c43a' : '#f4b02e',
        '#b06a10',
      )
      if (!halo) {
        line(c, [-0.2, -0.4, 0.8, -4.4], 0.4, 'rgba(255,240,170,0.75)', false)
        line(c, [0.7, 0.2, 1.4, -3.6], 0.3, 'rgba(200,110,20,0.45)', false)
      }
      c.restore()
    }
  },
  // Semerkant nanı: tandırda pişmiş yuvarlak ekmek. Kalın, kabarık, parlak kahve kenar; ortası ince ve düz, çekiç (damga)
  // ile basılmış nokta halkaları ve yıldız; üstünde susam ve çörek otu
  semerkant: (c) => {
    // kabarık kenar
    ell(c, 0, 0, 6.6, 6, '#c47a2e', '#7a4214')
    if (!halo) {
      dab(c, -2.2, -3.6, 3, 1.2, 'rgba(255,226,170,0.55)', -0.5)
      dab(c, 2.6, 3.8, 3.2, 1, 'rgba(110,52,14,0.35)', -0.4)
    }
    // ince, açık renkli orta
    ell(c, 0.2, 0.2, 3.9, 3.5, '#e8b86a', '#a8702c')
    if (!halo) {
      // damga: iki halka nokta ve ortada sekiz kollu yıldız
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        dab(c, 0.2 + Math.cos(a) * 2.8, 0.2 + Math.sin(a) * 2.5, 0.28, 0.28, '#9a5a22')
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.2
        line(c, [0.2, 0.2, 0.2 + Math.cos(a) * 1.6, 0.2 + Math.sin(a) * 1.5], 0.35, '#a8642a', false)
      }
      dab(c, 0.2, 0.2, 0.5, 0.5, '#8a4e1a')
      // kenarda susam (krem) ve çörek otu (siyah)
      for (let i = 0; i < 14; i++) {
        const a = i * 0.45 + 0.3
        const r = 5 + (i % 3) * 0.35
        dab(c, Math.cos(a) * r, Math.sin(a) * r * 0.9, i % 3 ? 0.38 : 0.3, i % 3 ? 0.2 : 0.3, i % 3 ? '#f8ead0' : '#2a1a14', a)
      }
    }
  },
  // San Francisco: ekşi mayalı somun (sourdough boule): yuvarlak, koyu kabuklu, tepesinde kabarıp açılmış haç biçimi çizik ("kulak"),
  // üstünde un serpintisi
  sanfrancisco: (c) => {
    ell(c, 0, 0.6, 6.6, 5.4, '#b8722e', '#6e3a12')
    if (!halo) {
      dab(c, 2.4, 3.6, 3.6, 1.3, 'rgba(90,40,12,0.35)', -0.3)
      dab(c, -2.4, -2.4, 3, 1.4, 'rgba(255,214,150,0.45)', -0.5)
    }
    // çizikler: açılmış iki yay, içi açık hamur rengi, kenarı kabarık koyu kabuk
    for (const [x0, y0, x1, y1, x2, y2] of [[-4.4, -1.2, 0, -3, 4.4, -1.2], [-1, -4.2, -1.6, 0.6, -0.6, 4.6]] as const) {
      line(c, [x0, y0, x1, y1, x2, y2], 1.5, '#e8c890', false)
      line(c, [x0, y0 - 0.5, x1, y1 - 0.6, x2, y2 - 0.5], 0.5, '#7a3e14', false)
    }
    if (!halo) {
      // un serpintisi ve kabuktaki pişme kabarcıkları
      for (let i = 0; i < 12; i++) {
        const a = i * 0.9 + 0.4
        const r = 1.6 + (i % 4) * 1.1
        dab(c, Math.cos(a) * r - 0.6, Math.sin(a) * r * 0.75 - 0.8, 0.5, 0.32, 'rgba(252,246,232,0.8)', a)
      }
      for (const [x, y] of [[3.6, 1.6], [-3.8, 2], [1.6, 3.4]] as const) dab(c, x, y, 0.45, 0.3, '#8a4818')
    }
  },
  // Jaipur: mavi çömlek (Jaipur Blue Pottery): kuvars hamurlu ak gövde, kobalt ve firuze çiçek desenli yuvarlak testi, ince boyun,
  // ağızda kobalt kuşak
  jaipur: (c) => {
    ell(c, 0, 1.4, 5.6, 4.8, '#f4f0e6', '#9aa6b8')
    poly(c, [-1.6, -3.2, -2, -5.6, 2, -5.6, 1.6, -3.2], '#f4f0e6', '#9aa6b8')
    ell(c, 0, -5.8, 2.6, 0.9, '#2a4e9a', '#16285a')
    if (!halo) {
      // gövdede kobalt kuşaklar ve firuze yapraklı çiçekler
      line(c, [-5.2, -0.6, 0, -1.4, 5.2, -0.6], 0.6, '#2a4e9a', false)
      line(c, [-5, 3.8, 0, 4.8, 5, 3.8], 0.6, '#2a4e9a', false)
      for (const x of [-3, 0.2, 3.2]) {
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5
          dab(c, x + Math.cos(a) * 0.9, 1.6 + Math.sin(a) * 0.9, 0.55, 0.38, i % 2 ? '#2aa8b8' : '#2a4e9a', a)
        }
        dab(c, x, 1.6, 0.35, 0.35, '#e8a040')
      }
      for (const x of [-1.4, 1.6]) dab(c, x, 0.1, 0.7, 0.3, '#3a8a5a', 0.4)
      line(c, [-1.4, -4.4, 1.4, -4.4], 0.5, '#2aa8b8', false)
      dab(c, -2.6, -0.4, 1.2, 2.2, 'rgba(255,255,255,0.55)', 0.3)
    }
  },
  // Hong Kong: yumurtalı tart (dan tat): tırtıllı altın hamur kâse, içi parlak sarı muhallebi, üstünde birkaç karamel beneği
  hongkong: (c) => {
    // kâsenin yan duvarı ve ağzı
    poly(c, [-6.2, -0.6, -4.8, 4.4, 4.8, 4.4, 6.2, -0.6], '#d8964a', '#7a4a1a')
    ell(c, 0, -0.6, 6.4, 2.8, '#eab466', '#8a5420')
    ell(c, 0, -0.9, 4.9, 2, '#f6cc3a', '#b8860e')
    if (!halo) {
      // yan duvarın tırtılları: ışıkta açık, gölgede koyu dikey oluklar
      for (let x = -5.2; x <= 5.4; x += 1.3) {
        const k = x / 6
        line(c, [x, 1.8 + Math.abs(k) * 0.6, x * 0.82, 4], 0.45, 'rgba(110,60,20,0.5)', false)
        dab(c, x + 0.5, 2.6, 0.25, 1, 'rgba(255,224,160,0.45)')
      }
      dab(c, 2.8, 3.2, 2.6, 0.9, 'rgba(90,40,12,0.25)', -0.1)
      // ağızdaki kabarık hamur kenarı ve muhallebinin parıltısı, karamel benekleri
      line(c, [-5.6, -1.6, -2, -3.3, 2.4, -3.3, 5.6, -1.6], 0.5, 'rgba(255,236,190,0.75)', false)
      dab(c, -1.8, -1.6, 1.8, 0.6, 'rgba(255,252,220,0.7)', -0.15)
      for (const [x, y] of [[1.8, -0.6], [2.8, -1.4], [-0.6, 0.2]] as const) dab(c, x, y, 0.45, 0.3, '#c87a1e')
    }
  },
  // Chicago: deep-dish pizza dilimi: kalın, tereyağlı kenar duvarı, üstte iri domates sosu, sosun altından taşan peynir ve sucuk
  chicago: (c) => {
    // yan duvar: derin kalıbın kalın kenarı
    poly(c, [-6.6, 1.4, 6.4, -2.4, 6.6, 1.8, -6, 4.8], '#d89448', '#7a4818')
    // üst yüz: sos
    poly(c, [-6.6, 1.4, 4.2, -5.8, 6.4, -2.4], '#c63c28', '#7a1c12')
    // arka kenar: kıvrık kabuk
    line(c, [4, -5.8, 5.6, -4.6, 6.6, -2.4], 1.8, '#e2a658', true)
    if (!halo) {
      // duvarda kızarmış dikey izler ve ışık
      for (let i = 0; i < 6; i++) {
        const x = -4.6 + i * 2
        const y = 1.4 - (x + 6.6) * 0.29
        line(c, [x, y + 0.7, x + 0.1, y + 3.2], 0.4, 'rgba(120,64,20,0.45)', false)
      }
      line(c, [-6.2, 1.9, 6.2, -1.9], 0.5, 'rgba(255,226,160,0.6)', false)
      // iri domates parçaları, peynir telleri ve ucundan sarkan peynir
      for (const [x, y, r] of [[-2.6, 0.1, 0.9], [1.2, -2.2, 1], [3.8, -3.2, 0.7], [0.2, -0.4, 0.6]] as const) {
        dab(c, x, y, r, r * 0.7, '#9a2414')
        dab(c, x - 0.3, y - 0.2, r * 0.4, r * 0.25, 'rgba(255,170,140,0.6)')
      }
      for (const [x, y] of [[-0.8, -1.2], [2.6, -1.6]] as const) dab(c, x, y, 0.7, 0.5, '#8a4a2a')
      line(c, [-6.4, 1.8, -6.8, 3.6, -6.3, 4.6], 0.9, '#f6d87a', false)
      dab(c, -3.8, -0.2, 1.2, 0.5, 'rgba(250,224,140,0.8)', -0.3)
      dab(c, 2.2, -3.6, 1, 0.35, 'rgba(255,240,220,0.6)', -0.4)
    }
  },
  // Reykjavik: pylsur (İzlanda sosisli sandviçi): hafif eğik yumuşak çörek, iki ucundan taşan kızıl-kahve sosis, üstünde hardal zikzağı,
  // remoulade ve kıtır kızarmış soğan benekleri
  reykjavik: (c) => {
    // çörek: alt ve üst yarı, ikisi de krem tonda
    ell(c, 0, 1.4, 7, 2.9, '#e8c284', '#9a6a2c', -0.12)
    // sosis: iki uçtan taşar
    ell(c, 0, -0.2, 7.3, 1.9, '#b8432c', '#6a1e12', -0.12)
    ell(c, 0, 1.2, 6.4, 1.7, '#e2b672', '#9a6a2c', -0.12)
    if (!halo) {
      dab(c, -2.4, -1, 3.2, 0.45, 'rgba(255,170,140,0.6)', -0.12)
      // hardal zikzağı ve beyaz remoulade
      line(c, [-5.4, -1, -4.2, -2, -3, -0.8, -1.8, -1.9, -0.6, -0.8, 0.6, -1.8, 1.8, -0.7, 3, -1.7, 4.2, -0.6, 5.2, -1.5], 0.55, '#e8b81c', false)
      line(c, [-4.6, -0.2, -2.4, -0.6, 0, -0.1, 2.4, -0.5, 4.6, 0], 0.4, 'rgba(252,238,214,0.85)', false)
      // kızarmış soğan: kıtır altın parçalar
      for (const [x, y] of [[-4, -1.8], [-1.4, -2.2], [1.6, -2], [3.6, -1.6], [-2.6, -0.2], [0.4, -0.2], [2.8, 0]] as const) dab(c, x, y, 0.55, 0.28, '#c68a28', x * 0.3)
      dab(c, -5.6, 2.4, 1.4, 0.5, 'rgba(255,240,200,0.55)', -0.12)
      dab(c, 3, 3, 3, 0.7, 'rgba(110,60,20,0.2)', -0.12)
    }
  },
  // New Orleans: beignet: yassı, şişkin kare bir hamur yastığı, kızarmış altın kahve, üstü kar gibi pudra şekeri
  neworleans: (c) => {
    // arkada ikinci beignet
    poly(c, [-1.6, -4.8, 4.6, -5.6, 6.8, -0.4, 0.6, 0.6], '#d6964a', '#8a5420')
    // öndeki: yuvarlak köşeli kare yastık
    poly(c, [-6.4, -1.4, -4, -4.6, 2.6, -4, 4.6, -0.4, 5.2, 3.2, 1.6, 5.4, -4.6, 4.8, -6.8, 2.4], '#e0a458', '#8a5420')
    if (!halo) {
      // kabaran orta, pişmiş altın kenar
      line(c, [-5.6, 3.6, -1, 5, 3.6, 4.4], 0.7, 'rgba(150,84,28,0.55)', false)
      // pudra şekeri: bol, kümeli
      for (const [x, y, rx, ry] of [[-2.6, -2.4, 2.2, 1.2], [0.8, -2.8, 2.4, 1.3], [2.6, -0.4, 1.9, 1.2], [-3.4, 0.6, 2, 1.3], [0, 0.4, 2.6, 1.5], [-1.2, 2.8, 2.2, 1.1], [2.4, 2.6, 1.6, 1], [3.4, -3.8, 1.8, 0.9], [2, -5, 1.2, 0.5]] as const)
        dab(c, x, y, rx, ry, 'rgba(255,252,246,0.92)', x * 0.1)
      for (const [x, y] of [[-5, 2], [-4.4, -2.8], [4.6, 3.2], [-0.6, 4.6]] as const) dab(c, x, y, 0.4, 0.3, 'rgba(255,250,240,0.9)')
      dab(c, -4, -3.2, 1.4, 0.5, 'rgba(255,244,220,0.7)', -0.4)
    }
  },
  // Singapur: kaya tost: kızarmış iki ince dilim, arasından yeşil pandan kayası ve kalın bir tereyağı dilimi görünür
  singapur: (c) => {
    // alt dilim
    poly(c, [-6, 1.6, 6, 1.6, 6.2, 4.6, -6.2, 4.6], '#d99a4c', '#8a5420')
    // kaya (yeşil pandan reçeli) ve tereyağı
    poly(c, [-5.6, -0.4, 5.6, -0.4, 5.8, 1.8, -5.8, 1.8], '#8ec45a', '#4a7a22')
    poly(c, [-4.6, -2.2, 4.6, -2.2, 4.8, -0.2, -4.8, -0.2], '#f8dc62', '#a8861a')
    // üst dilim
    poly(c, [-6, -2.2, -5.4, -5.4, 5.4, -5.4, 6, -2.2], '#e6a85c', '#8a5420')
    if (!halo) {
      // kızarmış yüzey: çıtır kenar ve ızgara izleri
      line(c, [-5.2, -4.6, 5.2, -4.6], 0.5, 'rgba(255,230,170,0.7)', false)
      for (const x of [-3.6, -1.2, 1.2, 3.6]) line(c, [x, -4.4, x + 0.3, -2.8], 0.4, 'rgba(130,70,20,0.5)', false)
      // dilim kenarı: açık krom iç, kabuk
      line(c, [-5.8, 2, 5.8, 2], 0.45, 'rgba(120,70,20,0.45)', false)
      dab(c, -3, 3.2, 2.6, 0.45, 'rgba(255,230,170,0.5)')
      dab(c, -2.8, 0.6, 2.2, 0.4, 'rgba(220,255,170,0.55)')
      dab(c, 1.6, -1.2, 2.4, 0.4, 'rgba(255,250,200,0.6)')
      dab(c, 3.4, 3.6, 2.6, 0.6, 'rgba(90,50,14,0.22)')
    }
  },
  // Edinburgh: Skoç kurabiyesi (shortbread), yuvarlak "petticoat tails" biçiminde sekiz dilim; kenarı tırtıklı, üstü şeker serpili,
  // çevresine kırmızı-yeşil tartan kurdele sarılı
  edinburgh: (c) => {
    // dilimler: merkezden dışa kama, her biri hafif ayrık
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2 - 0.1
      const a1 = ((i + 1) / 8) * Math.PI * 2 - 0.1
      const g = 0.35
      poly(
        c,
        [Math.cos((a0 + a1) / 2) * g, Math.sin((a0 + a1) / 2) * g - 0.4, Math.cos(a0) * 6.2, Math.sin(a0) * 5.6 - 0.4, Math.cos((a0 + a1) / 2) * 6.6, Math.sin((a0 + a1) / 2) * 6 - 0.4, Math.cos(a1) * 6.2, Math.sin(a1) * 5.6 - 0.4],
        i % 2 ? '#e8c07a' : '#f0cc88',
        '#9a6a2c',
      )
    }
    if (!halo) {
      // fırın kızarması ve şeker
      dab(c, -2.4, -2.8, 2.6, 1.1, 'rgba(255,244,200,0.6)', -0.5)
      for (const [x, y] of [[-3, 1.6], [2.2, -2], [3.6, 2.4], [-0.6, 3.6], [0.8, 0.2]] as const) dab(c, x, y, 0.5, 0.35, 'rgba(255,252,240,0.9)')
      dab(c, 3.4, 3, 2.4, 0.8, 'rgba(120,70,18,0.22)')
    }
    // tartan kurdele: dilimlerin ortasından geçen şerit, kırmızı zemin, yeşil ve altın çizgiler, kenarda püskül
    poly(c, [-6.6, -1, 6.6, -1, 6.8, 1.4, -6.8, 1.4], '#b8283a', '#6a1220')
    if (!halo) {
      for (let x = -5.6; x < 6.4; x += 2.4) line(c, [x, -1, x, 1.4], 0.5, '#1e5a3a', false)
      line(c, [-6.6, 0.2, 6.6, 0.2], 0.35, '#f2d070', false)
      line(c, [-6.6, -0.5, 6.6, -0.5], 0.25, 'rgba(255,255,255,0.4)', false)
    }
    // kurdele düğümü ve uçları
    poly(c, [5.4, 0.2, 8.2, -2.4, 8.4, 0.2, 8.2, 2.8], '#b8283a', '#6a1220')
    poly(c, [5.4, 0.2, 7.6, 3.4, 5.2, 4.6], '#1e5a3a', '#0e3220')
    ell(c, 5.4, 0.2, 1.1, 1.1, '#d0384a', '#6a1220')
  },
  // Honolulu: plumeria çiçeklerinden lei (çiçek kolyesi): halka halka dizili beş yapraklı pembe-sarı çiçekler, iplik üstte
  honolulu: (c) => {
    const bloom = (x: number, y: number, r: number, petal: string, core: string, rot: number) => {
      for (let i = 0; i < 5; i++) {
        const a = rot + (i / 5) * Math.PI * 2
        ell(c, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.78, r * 0.5, petal, undefined, a)
      }
      dab(c, x, y, r * 0.42, r * 0.42, core)
    }
    // ip: halka
    if (!halo) {
      c.beginPath()
      c.ellipse(0, -0.4, 5.6, 6.2, 0, 0, Math.PI * 2)
      c.strokeStyle = '#8a6a3a'
      c.lineWidth = 0.4
      c.stroke()
    }
    const N = 9
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + (i / N) * Math.PI * 2
      const x = Math.cos(a) * 5.6
      const y = -0.4 + Math.sin(a) * 6.2
      if (i % 3 === 0) bloom(x, y, 1.9, '#ee6a8a', '#fcd04a', a)
      else if (i % 3 === 1) bloom(x, y, 1.9, '#fff6e6', '#f8c040', a + 0.4)
      else bloom(x, y, 1.9, '#f8a840', '#e8602a', a + 0.8)
    }
    if (!halo) {
      lit(c, -3.4, -4.6, 2, 0.8, 'rgba(255,250,230,0.6)')
      // altta sarkan püskül
      line(c, [0, 5.8, 0, 7.4], 0.4, '#8a6a3a', false)
      dab(c, 0, 7.8, 0.9, 0.6, '#ee6a8a')
    }
  },
  // Kathmandu: buharlı momo: bambu buharlı kapta bir çift dolgun hilal, ince kıvrımlı kenarlar, üstünde yükselen buhar
  kathmandu: (c) => {
    // bambu buhar kabı
    poly(c, [-6.6, 2.2, 6.6, 2.2, 6, 5, -6, 5], '#c89a56', '#7a5222')
    line(c, [-6.4, 3.4, 6.4, 3.4], 0.45, 'rgba(110,70,26,0.55)', false)
    line(c, [-3, 2.4, -3, 4.8], 0.4, 'rgba(110,70,26,0.4)', false)
    line(c, [3, 2.4, 3, 4.8], 0.4, 'rgba(110,70,26,0.4)', false)
    // iki momo: hilal biçimli, üstü kıvrım kıvrım
    for (const [mx, my, k] of [[-2.8, 0.8, 1], [2.8, 0.4, -1]] as const) {
      poly(c, [mx - 3.4, my + 1.4, mx - 2.4, my - 1.6, mx, my - 2.8, mx + 2.4, my - 1.6, mx + 3.4, my + 1.4], '#f8ecd2', '#b89a68')
      if (!halo) {
        lit(c, mx - 0.6 * k, my - 1.6, 1.8, 0.5, 'rgba(255,255,248,0.75)')
        for (let i = -2; i <= 2; i++) line(c, [mx + i * 0.9, my - 2.4 + Math.abs(i) * 0.45, mx + i * 0.8, my - 0.6 + Math.abs(i) * 0.3], 0.28, 'rgba(150,110,60,0.55)', false)
        dab(c, mx + 1, my + 0.6, 1.6, 0.4, 'rgba(120,80,40,0.18)')
      }
    }
    if (!halo) {
      // buhar
      for (let i = 0; i < 3; i++) line(c, [-3.6 + i * 3.6, -3.6, -4.2 + i * 3.6, -5.4, -3.2 + i * 3.6, -7], 0.45, 'rgba(255,255,255,0.7)', false)
    }
  },
  // Petra: bedevi çay cezvesi: kalın tabanlı, boynu daralan, gagalı ağızlı pirinç cezve, ahşap saplı, kapağında topuz; ince buhar
  petra: (c) => {
    poly(c, [-3.8, 4, 3.8, 4, 4.8, 1, 3.4, -1.6, 2, -3.4, 2, -5, -2, -5, -2, -3.4, -3.4, -1.6, -4.8, 1], '#d0903c', '#7a4a16')
    // gaga ağızlık
    poly(c, [-2, -4.4, -5.6, -6.4, -5, -5, -2, -3], '#d0903c', '#7a4a16')
    // sap
    line(c, [4, 0.6, 7, -0.4, 7.6, -2.8], 1.2, '#5a3a22')
    line(c, [6.8, -0.6, 7.6, -2.6], 0.5, 'rgba(190,140,80,0.5)', false)
    // kapak ve topuz
    ell(c, 0, -5.2, 2.4, 0.9, '#e0a850', '#7a4a16')
    ell(c, 0, -6.4, 0.8, 0.8, '#f0c870', '#7a4a16')
    if (!halo) {
      lit(c, -2, -0.4, 0.9, 2.4, 'rgba(255,238,190,0.65)')
      line(c, [-3.8, 1.4, 3.8, 1.4], 0.4, 'rgba(120,70,20,0.5)', false)
      line(c, [-3.2, 2.6, 3.2, 2.6], 0.3, 'rgba(255,220,150,0.5)', false)
      dab(c, 2.4, 3, 1.4, 0.5, 'rgba(90,50,14,0.25)')
      for (let i = 0; i < 2; i++) line(c, [-5.4 + i * 0.8, -7, -5.9 + i * 0.8, -8.4, -5, -9.6], 0.4, 'rgba(255,255,255,0.65)', false)
    }
  },
  // Kopenhag: kanelsnegl (tarçınlı sarmal çörek): tabakta altın-kahve sarmal, aralarında tarçın şeritleri, üstünde beyaz krema şeridi ve inci şeker
  kopenhag: (c) => {
    ell(c, 0, 4.4, 8.4, 2.2, '#f4f0e6', '#9a9486')
    ell(c, 0, 0.4, 6.8, 4.6, '#d49a50', '#7a4a1c')
    ell(c, 0, -0.4, 5, 3.2, '#e0ac62', '#8a5a26')
    ell(c, 0, -1, 3.2, 2, '#c8843a', '#7a4a1c')
    ell(c, 0, -1.4, 1.4, 0.9, '#8a4a1a')
    if (!halo) {
      lit(c, -3.2, -2.6, 2.2, 0.8, 'rgba(255,236,176,0.8)')
      line(c, [-5, 0.6, -3.4, 2.4, 0, 3.2, 3.6, 2.4, 5.2, 0.4], 0.5, '#8a4a1a', false)
      line(c, [-3.6, -1.2, -1, -3, 2, -2.8, 4, -0.8], 0.5, '#8a4a1a', false)
      line(c, [-4, -0.2, -1, 1.2, 2.4, 1.2, 4.4, -0.4], 0.8, 'rgba(255,252,240,0.85)', false)
      for (let i = 0; i < 6; i++) dab(c, -3.6 + i * 1.5, -0.4 + (i % 2) * 1.4 - 1.6, 0.35, 0.35, '#ffffff')
    }
  },
  // Dubrovnik: rozata: beyaz tabakta altın sarı krema, üstünde ve çevresinde koyu karamel sos, kenarda sızan damlalar
  dubrovnik: (c) => {
    ell(c, 0, 4.2, 7.8, 2.1, '#f6f2ea', '#b4ac9c')
    if (!halo) {
      ell(c, 0, 3.6, 6.2, 1.5, 'rgba(142,74,22,0.85)')
      dab(c, -2.6, 3.8, 2, 0.5, 'rgba(255,200,120,0.5)')
    }
    poly(c, [-4.8, 3.2, -4, -2.4, 4, -2.4, 4.8, 3.2], '#f2c868', '#a8742a')
    ell(c, 0, -2.4, 4, 1.4, '#e2a540', '#8a521a')
    ell(c, 0, -2.5, 3.2, 1.05, '#8a4a18')
    if (!halo) {
      lit(c, -2.4, -0.6, 1.6, 2.6, 'rgba(255,248,210,0.6)')
      dab(c, -1.4, -2.8, 1.5, 0.4, 'rgba(255,214,150,0.7)')
      for (const dx of [-3.2, -0.6, 2.4]) {
        line(c, [dx, -1.8, dx + 0.1, 0.4 + Math.abs(dx) * 0.2, dx, 1.8], 0.7, '#8a4a18', false)
        dab(c, dx, 2, 0.6, 0.5, '#8a4a18')
      }
      dab(c, 2.6, -3.4, 0.6, 0.6, '#fff2d0')
    }
  },
  // Sevilla: Sevilla portakalı: iri, hafif sivri, gözenekli kabuk; saplı yaprak çifti ve yanında beyaz portakal çiçeği (azahar)
  sevilla: (c) => {
    ell(c, 0, 1.4, 5.6, 5.3, '#f08a24', '#b0520e')
    if (!halo) {
      lit(c, -2.6, -1.6, 2, 1.8, 'rgba(255,224,150,0.65)')
      for (const [dx, dy] of [[-1.6, 1], [1.4, -0.4], [2.4, 2.4], [-2.8, 3], [0.2, 3.6], [-0.6, -1.8]] as const) dab(c, dx, dy, 0.38, 0.28, 'rgba(160,70,10,0.5)')
      dab(c, 3, 3.6, 1.6, 1.2, 'rgba(150,60,10,0.2)')
    }
    ell(c, 0.2, -3.9, 0.9, 0.5, '#7a4a1a')
    poly(c, [0.6, -4, 3.2, -6.8, 6.2, -6, 4.2, -3.6], '#4a9a42', '#265a24')
    poly(c, [-0.4, -4, -2.4, -6.6, -5.2, -5.6, -3.2, -3.4], '#3e8a3c', '#265a24')
    if (!halo) line(c, [0.8, -4.2, 3.2, -5.8, 5.4, -5.8], 0.3, 'rgba(180,240,150,0.7)', false)
    // portakal çiçeği: beş beyaz taç yaprak, sarı göbek
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - 1.57
      ell(c, -5.4 + Math.cos(a) * 1.5, -4.4 + Math.sin(a) * 1.5, 1.2, 0.85, '#fffaf0', '#c8bca0', a)
    }
    ell(c, -5.4, -4.4, 0.8, 0.8, '#f0c030', '#a87a10')
  },
  // Krakov: obwarzanek: susamlı, haşlanıp fırınlanan örgülü simit halkası; arkada ikinci halka, gözde kırmızı-beyaz sicim
  krakov: (c) => {
    const ring = (cx: number, cy: number, rx: number, ry: number, fill: string, dark: string) => {
      const pts: number[] = []
      for (let k = 0; k <= 24; k++) {
        const a = (k / 24) * Math.PI * 2
        pts.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry)
      }
      line(c, pts, 3.8, dark)
      line(c, pts, 3, fill, false)
    }
    ring(1, -1.6, 4.2, 3.6, '#c88a3e', '#7a4a14')
    ring(-1.2, 1.2, 4.8, 4.2, '#e6b25a', '#8a561a')
    if (!halo) {
      // örgü izleri ve susam
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + 0.3
        const x = -1.2 + Math.cos(a) * 4.8
        const y = 1.2 + Math.sin(a) * 4.2
        line(c, [x - 0.6, y - 0.5, x + 0.6, y + 0.5], 0.35, 'rgba(130,78,20,0.6)', false)
        dab(c, x + Math.cos(a + 1) * 0.5, y + Math.sin(a + 1) * 0.5, 0.28, 0.2, '#fff4d8')
      }
      lit(c, -4.2, -1.2, 1.6, 1, 'rgba(255,238,170,0.7)')
      line(c, [-1, 5.2, -1.4, 7, -0.6, 8], 0.45, '#b8303a', false)
    }
  },
  // Québec: tire d'érable (akçaağaç şurubu çekmesi): karın üstünde sarılı amber şurup şeridi, tahta çubuğa dolanmış; yanında küçük akçaağaç yaprağı
  quebec: (c) => {
    ell(c, 0, 5.2, 8.4, 2.2, '#f2f6fc', '#9ab0cc')
    if (!halo) dab(c, -3, 4.6, 2.4, 0.7, 'rgba(160,190,230,0.4)')
    // wooden stick
    poly(c, [-0.8, 5, 0.8, 5, 1, -8, -1, -8], '#b88a56', '#6a4420')
    // amber taffy coiled around the stick
    for (let i = 0; i < 4; i++) {
      const y = 3 - i * 2.8
      ell(c, 0, y, 4.4 - (i % 2) * 0.6, 1.5, i % 2 ? '#e8a024' : '#f0b434', '#8a5410')
      if (!halo) dab(c, -1.6, y - 0.6, 1.6, 0.4, 'rgba(255,240,170,0.8)')
    }
    ell(c, 0, -9.2, 2, 1.3, '#f0b434', '#8a5410')
    // maple leaf
    if (!halo) {
      poly(c, [5.4, 0.6, 6.4, -1.2, 5.8, -1.2, 7, -3.2, 6.2, -3, 6.8, -5, 5.4, -3.8, 4, -5, 4.6, -3, 3.8, -3.2, 5, -1.2, 4.4, -1.2], '#d03a2a', '#7a1a12')
      line(c, [5.4, 0.8, 5.4, -3], 0.35, '#7a1a12', false)
    }
  },
  // Cartagena: cocada: muz yaprağı üzerinde beyaz-altın hindistancevizi lokumu; üstü kavrulmuş kahverengi, yanında bir dilim misket limonu
  cartagena: (c) => {
    poly(c, [-8.4, 3.4, -4, 1.4, 4, 1.4, 8.4, 3.4, 4, 6.4, -4, 6.4], '#4e9a46', '#1e5a22')
    if (!halo) line(c, [-7, 3.8, 6.6, 3.8], 0.4, '#7ac060', false)
    // coconut mound
    poly(c, [-5.6, 2, -4.4, -2.6, -1.6, -5, 1.8, -5.2, 4.6, -2.4, 5.8, 2], '#f6ecd0', '#a8946a')
    poly(c, [-4.4, -1.4, -1.6, -4.2, 1.8, -4.4, 4, -2, 2, -0.2, -1, -0.8], '#d8a850', '#7a4a1a')
    if (!halo) {
      lit(c, -2.4, -3.4, 2, 0.7, 'rgba(255,248,210,0.85)')
      for (let i = 0; i < 9; i++) line(c, [-4.8 + i * 1.2, 1.4 - (i % 3) * 1.8, -4 + i * 1.2, 0.2 - (i % 3) * 1.8], 0.3, i % 2 ? '#c8a060' : '#fffaf0', false)
      dab(c, 3.4, 1.2, 1.4, 0.6, 'rgba(120,70,20,0.28)')
    }
    // lime wedge
    ell(c, 6.4, -1.4, 2.4, 2.4, '#7ac040', '#2e6a14')
    ell(c, 6.4, -1.4, 1.7, 1.7, '#d8f0a0')
    if (!halo) for (let i = 0; i < 4; i++) line(c, [6.4, -1.4, 6.4 + Math.cos(i * 0.8) * 1.5, -1.4 + Math.sin(i * 0.8) * 1.5], 0.25, '#f6fad8', false)
  },
  // Valparaíso: alfajor: iki yuvarlak kurabiye arasında koyu dulce de leche, kenarı hindistancevizi talaşıyla kaplı, üstü pudra şekeri; küçük tabakta
  valparaiso: (c) => {
    ell(c, 0, 5.2, 8.6, 2.2, '#3e68b8', '#1a2e66')
    ell(c, 0, 4.8, 6.4, 1.3, '#6a92d8')
    // lower cookie, caramel filling, upper cookie
    poly(c, [-6, 2.6, 6, 2.6, 6, 4.4, -6, 4.4], '#e0b878', '#8a6228')
    ell(c, 0, 4.4, 6, 1.6, '#d8ac66', '#8a6228')
    poly(c, [-6, 0.4, 6, 0.4, 6, 2.8, -6, 2.8], '#6a3a18', '#3a1c08')
    poly(c, [-6, -2.2, 6, -2.2, 6, 0.4, -6, 0.4], '#e0b878', '#8a6228')
    ell(c, 0, -2.2, 6, 1.9, '#f4e4c0', '#a8884a')
    if (!halo) {
      lit(c, -2.8, -3, 2.4, 0.7, 'rgba(255,255,250,0.9)')
      for (let i = 0; i < 9; i++) dab(c, -5.2 + i * 1.3, 1.6 + (i % 2) * 0.4, 0.4, 0.4, '#fffaf0')
      for (let i = 0; i < 6; i++) dab(c, -3.6 + i * 1.5, -2.2 + (i % 2) * 0.8 - 0.4, 0.45, 0.35, 'rgba(255,255,255,0.9)')
    }
  },
  // Hanoi: yumurtalı kahve (cà phê trứng): küçük porselen fincan, koyu kahvenin üstünde kremamsı altın yumurta köpüğü, üstüne kakao
  // kıvrımı; fincan sıcak su dolu kâsede durur, ince buhar ve yanında çay kaşığı
  hanoi: (c) => {
    // sıcak su kâsesi
    poly(c, [-7, 2.4, 7, 2.4, 5.6, 6, -5.6, 6], '#e8e0cc', '#8a7a5a')
    ell(c, 0, 2.4, 7, 1.5, '#f4eedc', '#8a7a5a')
    // fincan gövdesi
    poly(c, [-4.4, -1.4, 4.4, -1.4, 3.6, 3, -3.6, 3], '#faf4e4', '#9a8a68')
    // kulp
    line(c, [4.2, -0.4, 6.4, -0.2, 6.2, 1.8, 4, 2], 0.9, '#d8ccb0')
    // koyu kahve yüzeyi ve yumurta köpüğü
    ell(c, 0, -1.6, 4.4, 1.2, '#4a2a18', '#2a160c')
    poly(c, [-4, -1.8, -3.4, -4, -1.2, -5.6, 1.6, -5.6, 3.6, -4, 4, -1.8], '#f4c84e', '#b8862a')
    if (!halo) {
      lit(c, -1.8, -4.4, 1.8, 0.8, 'rgba(255,248,200,0.8)')
      // kakao kıvrımı
      line(c, [-2.6, -3.2, -0.8, -4.4, 1, -3.4, 2.6, -4.2], 0.45, '#8a5226', false)
      dab(c, 1.8, 0.6, 1.4, 0.5, 'rgba(160,120,60,0.22)')
      // kaşık
      line(c, [-6.6, 4.6, -3.4, 3.4], 0.5, '#c8c0b0', false)
      // buhar
      for (let i = 0; i < 2; i++) line(c, [-1.4 + i * 3, -6.6, -2 + i * 3, -7.8, -1 + i * 3, -9], 0.4, 'rgba(255,255,255,0.7)', false)
    }
  },
  // İsfahan: gaz (İsfahan nugası): turkuaz çini tabakta üst üste dizili krem kalıplar, içinde yeşil antep fıstığı, gül rengi badem
  // parçaları, üstü pudra gibi un; tabağın kenarında lacivert-altın şerit
  isfahan: (c) => {
    // çini tabak
    ell(c, 0, 3.4, 8, 2.4, '#2aa8b8', '#0e5a6a')
    ell(c, 0, 3, 6.4, 1.5, '#7ee0e4', '#1e8a9c')
    if (!halo) {
      for (let i = 0; i < 8; i++) dab(c, -5.6 + i * 1.6, 3.4, 0.4, 0.4, i % 2 ? '#e8c25a' : '#2a4ea0')
    }
    // alt sıra iki kalıp, üstte bir kalıp
    for (const [bx, by] of [[-3.4, 0.4], [3.2, 0.4], [-0.1, -3.2]] as const) {
      poly(c, [bx - 3.2, by - 2, bx + 3.2, by - 2, bx + 3.4, by + 1.6, bx - 3.4, by + 1.6], '#f6ecd4', '#a8946a')
      if (!halo) {
        lit(c, bx - 1.4, by - 1.2, 1.8, 0.6, 'rgba(255,255,248,0.8)')
        dab(c, bx + 1.2, by + 0.2, 0.7, 0.6, '#5aa04a')
        dab(c, bx - 1.2, by + 0.6, 0.6, 0.5, '#7ab85a')
        dab(c, bx + 0.2, by - 0.8, 0.5, 0.4, '#e8a0a8')
        dab(c, bx - 2, by - 0.2, 0.5, 0.4, '#e8a0a8')
        dab(c, bx + 2.4, by + 1, 0.5, 0.4, '#5aa04a')
      }
    }
    if (!halo) for (let i = 0; i < 4; i++) dab(c, -4 + i * 2.6, -5.4 + (i % 2) * 0.6, 0.5, 0.3, 'rgba(255,255,255,0.7)')
  },
  // Dubai: lokma (luqaimat): beyaz tabakta altın-kahve kızarmış hamur topları, üstünden süzülen koyu hurma şurubu ve susam; yanında bir hurma
  dubai: (c) => {
    // tabak
    ell(c, 0, 4, 8, 2.2, '#f4f0e6', '#8a8068')
    ell(c, 0, 3.6, 6.2, 1.3, '#e6e0d0')
    // hurma
    ell(c, 6.2, 1.8, 1.8, 2.4, '#6a3a1e', '#38200e', 0.3)
    if (!halo) lit(c, 5.6, 0.8, 0.6, 1, 'rgba(240,190,130,0.6)')
    // iki sıra lokma
    for (const [bx, by, r] of [[-3.8, 1.8, 2.6], [0.4, 2.2, 2.7], [-1.8, -1, 2.6], [2.4, -0.6, 2.5], [-0.4, -3.6, 2.4]] as const) {
      ell(c, bx, by, r, r * 0.95, '#e0a040', '#8a5416')
      if (!halo) {
        lit(c, bx - 0.8, by - 0.8, r * 0.5, r * 0.3, 'rgba(255,230,160,0.75)')
        dab(c, bx + 0.8, by + 0.9, r * 0.5, r * 0.25, 'rgba(120,60,10,0.24)')
        dab(c, bx + 0.6, by - 0.2, 0.3, 0.2, '#fff4d0')
      }
    }
    // hurma şurubu
    if (!halo) {
      line(c, [-3.6, -0.4, -2, 1, -0.2, 0.4, 1.6, 2], 0.7, '#5a2e12', false)
      line(c, [-1.6, -3.8, 0.2, -2.2, 2, -2.6], 0.6, '#5a2e12', false)
      dab(c, 3.4, 1.4, 0.7, 0.4, '#5a2e12')
    }
  },
  // Floransa: pietra dura kutusu, siyah mermer gövde, kapağında renkli taş kakma (lapis çiçek, malakit yaprak, akik kuş), altın kenar
  floransa: (c) => {
    poly(c, [-6.4, 1, 6.4, 1, 6.4, 5.2, -6.4, 5.2], '#2a2830', '#0e0c12')
    poly(c, [-6.4, -4.6, 6.4, -4.6, 6.8, 1.2, -6.8, 1.2], '#34323c', '#0e0c12')
    line(c, [-6.8, 1.1, 6.8, 1.1], 0.7, '#e8b83e')
    line(c, [-6.4, -4.5, 6.4, -4.5], 0.5, '#f6dc7a')
    if (!halo) {
      lit(c, -3, -3.4, 3.4, 0.9, 'rgba(255,255,255,0.22)')
      // inlay: a lapis flower on a malachite stem with two leaves, a carnelian bird beside it
      line(c, [-1.4, 0.4, -1.2, -1.8], 0.5, '#2fa062', false)
      poly(c, [-1.2, -0.6, -3.2, -1.4, -2, 0], '#2fa062')
      poly(c, [-1.2, -0.4, 0.6, -1.4, -0.2, 0.2], '#3cb874')
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        dab(c, -1.2 + Math.cos(a) * 1.1, -2.8 + Math.sin(a) * 0.8, 0.8, 0.5, '#2a58c8', a)
      }
      dab(c, -1.2, -2.8, 0.55, 0.4, '#f0c448')
      ell(c, 3.4, -1.6, 1.4, 0.9, '#d8482e', '#6a1a10')
      poly(c, [4.6, -1.8, 5.8, -2.4, 5.2, -1.2], '#d8482e')
      dab(c, 3.9, -1.9, 0.25, 0.25, '#fff4d0')
      // keyhole plate
      ell(c, 0, 3.2, 0.7, 0.7, '#e8b83e')
    }
  },
  // Salzburg: Salzburger Nockerl, kırmızı kenarlı fırın kabında üç altın kabarık beze tepesi, üstü pudra şekeri, uçları kızarmış
  salzburg: (c) => {
    ell(c, 0, 4, 7, 2, '#f4f0e6', '#8a7a60')
    ell(c, 0, 3.4, 5.6, 1.2, '#e8dcc4')
    for (const [px, py, h, w] of [[-3.8, 3, 6.4, 2.8], [3.6, 3, 5.6, 2.6], [0, 2.4, 8.6, 3.4]] as const) {
      poly(c, [px - w, py, px - w * 0.8, py - h * 0.5, px - w * 0.3, py - h * 0.85, px, py - h, px + w * 0.3, py - h * 0.85, px + w * 0.8, py - h * 0.5, px + w, py], '#f2d27a', '#8a5a14')
      if (!halo) {
        poly(c, [px - w * 0.5, py - h * 0.78, px, py - h, px + w * 0.5, py - h * 0.78, px, py - h * 0.62], '#c8862e')
        lit(c, px - w * 0.3, py - h * 0.5, w * 0.35, h * 0.3, 'rgba(255,248,200,0.7)')
        for (let i = 0; i < 4; i++) dab(c, px - w * 0.6 + i * w * 0.4, py - h * 0.3 - (i % 2) * h * 0.25, 0.4, 0.3, '#fffdf4')
      }
    }
    if (!halo) {
      // sugar dusting over the dish rim and a raspberry
      for (let i = 0; i < 6; i++) dab(c, -5.6 + i * 2.2, 3.8, 0.5, 0.3, '#ffffff')
      ell(c, 6, 2.6, 1.1, 1.1, '#c8283e', '#5a0e18')
    }
  },
  // Bergen: kurutulmuş morina (klippfisk), başı kesik, ortadan açılıp düzleştirilmiş, tuz kristalleri; kuyruktan iple bağlı
  bergen: (c) => {
    poly(c, [-6.6, -3.6, -4.4, -2.4, -6.2, 0, -4.4, 2.4, -6.6, 4.2, 2.4, 3.2, 6, 1.4, 7.2, 3.4, 7.6, -3.2, 6, -1.4, 2, -3.2], '#e4d4ac', '#7a6638')
    if (!halo) {
      lit(c, -2.4, -1.8, 3.4, 1.2, 'rgba(255,248,214,0.6)')
      // backbone and rib lines, golden dried edge, salt grains
      line(c, [-4.6, 0, 6, 0.1], 0.6, '#b89a5a', false)
      for (let i = 0; i < 5; i++) {
        line(c, [-3.4 + i * 1.8, 0, -2.6 + i * 1.8, -2.2], 0.3, 'rgba(150,120,60,0.5)', false)
        line(c, [-3.4 + i * 1.8, 0, -2.6 + i * 1.8, 2.2], 0.3, 'rgba(150,120,60,0.5)', false)
      }
      dab(c, -5.6, 0, 0.9, 2.6, 'rgba(184,70,50,0.55)')
      for (const [sx, sy] of [[-1, -2.4], [2.4, 1.8], [4.2, -0.8], [-3.2, 2.4]] as const) dab(c, sx, sy, 0.4, 0.3, '#fffdf4')
    }
    // twine around the tail and the hanging loop
    line(c, [6.2, -1.8, 6.2, 2.2], 0.6, '#8a6a3a')
    line(c, [6.2, -1.8, 6.6, -5, 4.6, -6.6, 4.4, -4.6], 0.5, '#8a6a3a', false)
  },
  // Porto: Mavi Azulejo: kobalt-beyaz sırlı karo, çerçeveli dört yapraklı desen, köşelerde nokta, sırın parıltısı
  porto: (c) => {
    poly(c, [-7.4, -7.4, 7.4, -7.4, 7.4, 7.4, -7.4, 7.4], '#f6f2e6', '#2a4a8a')
    poly(c, [-6.2, -6.2, 6.2, -6.2, 6.2, 6.2, -6.2, 6.2], '#fbf8ee', '#3a62b0')
    ell(c, 0, 0, 1.8, 4.6, '#2f62b4')
    ell(c, 0, 0, 4.6, 1.8, '#2f62b4')
    ell(c, 0, 0, 1.3, 1.3, '#8ab0e8')
    for (const [dx, dy] of [[-4.8, -4.8], [4.8, -4.8], [-4.8, 4.8], [4.8, 4.8]] as const) ell(c, dx, dy, 0.9, 0.9, '#3a62b0')
    if (!halo) {
      lit(c, -3.8, -5.2, 2.6, 0.7, 'rgba(255,255,250,0.85)')
      dab(c, 4.6, 5, 1.4, 0.5, 'rgba(120,160,220,0.4)')
    }
  },
  // Montevideo: mate kabağı ve gümüş bombilla: kahverengi kabak gövde, gümüş ağız bileziği, üstünde yeşil yerba ve eğik bombilla
  montevideo: (c) => {
    // calabash body
    ell(c, 0, 1.8, 6, 5.6, '#a06a30', '#4a2a0e')
    poly(c, [-3.6, -2.6, 3.6, -2.6, 4.6, -4, -4.6, -4, -5.2, -3.2], '#7a4a20', '#3a1e08')
    // silver rim and the yerba surface
    ell(c, 0, -3.6, 4.8, 1.5, '#cfd2d6', '#6a6e74')
    ell(c, 0, -3.8, 3.8, 1, '#4e7a2e', '#24400e')
    ell(c, -0.6, -3.9, 2, 0.5, '#7aa648')
    // silver band around the belly and a leather-stitch line
    line(c, [-5.4, 2, -2.4, 3.2, 2.4, 3.2, 5.4, 2], 0.7, '#b8bcc2', false)
    // bombilla: straw that leans out of the mate, flat filter foot, a mouthpiece bulb
    line(c, [-1.2, -3.4, 2.4, -8.6, 4.4, -10.4], 0.9, '#d8dce0')
    ell(c, 4.8, -10.8, 1.1, 0.9, '#e6e8ea', '#7a7e84')
    if (!halo) {
      lit(c, -2.4, 0, 2, 2.6, 'rgba(255,214,150,0.55)')
      line(c, [-0.8, -4.6, 2.2, -8.8], 0.3, 'rgba(255,255,255,0.85)', false)
      dab(c, 2.6, 4.2, 2.6, 0.9, 'rgba(60,30,8,0.3)')
      for (let i = 0; i < 4; i++) dab(c, -2.8 + i * 1.8, 2.8 + (i % 2) * 0.5, 0.3, 0.3, 'rgba(60,30,8,0.45)')
    }
  },
  // Oaxaca: Mole Negro: yeşil sırlı kil çanak, içinde parlak kara mole sosu, üstünde susam, yanında tavuk budu, kırmızı biber ve kakao tanesi
  oaxaca: (c) => {
    c.save()
    c.scale(0.72, 0.72)
    c.translate(0, -0.5)
    // clay cazuela: a wide bowl with a glazed green rim
    poly(c, [-8, -1.4, 8, -1.4, 6.4, 5.4, 3, 7, -3, 7, -6.4, 5.4], '#b4603a', '#4a2008')
    poly(c, [-8, -1.4, 8, -1.4, 7.6, 0.2, -7.6, 0.2], '#3a8a5a', '#144a2a')
    ell(c, 0, -1.4, 8, 2.6, '#3a8a5a', '#144a2a')
    // the sauce: glossy near-black mole with a sheen
    ell(c, 0, -1.8, 6.6, 2, '#2a1410', '#120804')
    ell(c, -2.2, -2.4, 2.4, 0.7, '#5a3426')
    // chicken thigh half in the sauce
    ell(c, 1.6, -3.4, 3.2, 2, '#c8803a', '#5a2c0c')
    ell(c, 1.2, -4, 1.8, 0.8, '#e8a860')
    line(c, [4.2, -3.8, 7.4, -5.8], 1.1, '#f0e0c0')
    ell(c, 8, -6.2, 1, 0.9, '#f4ead0', '#8a7a58')
    // sesame seeds over the sauce
    for (const [dx, dy] of [[-4.2, -1.8], [-2.4, -0.8], [-0.4, -1.2], [-3.6, -2.8], [3.4, -1.2], [5, -2], [0.6, -2.2]] as const) dab(c, dx, dy, 0.45, 0.3, '#f4ead0')
    // a red chili and a cacao pod beside the bowl
    poly(c, [-10, 5.6, -6.8, 4.6, -4.6, 6, -7, 7.4], '#c8302a', '#5a0c0c')
    line(c, [-10, 5.6, -11, 4.4], 0.7, '#3a6a2a', false)
    ell(c, 9.4, 5.4, 1.8, 1.2, '#c8602a', '#5a2208')
    if (!halo) {
      lit(c, -5, 2.6, 1.6, 2.4, 'rgba(255,214,170,0.5)')
      dab(c, 0, 7.6, 7, 1, 'rgba(60,30,8,0.28)')
    }
    c.restore()
  },
  // Vancouver: Nanaimo Barı: üç katlı pişirmesiz dilim: kakaolu bisküvi tabanı, sarı muhallebi kreması, üstte parlak çikolata; yanında akçaağaç yaprağı
  vancouver: (c) => {
    c.save()
    c.scale(0.74, 0.74)
    c.translate(3, 0)
    // base layer: crumbly chocolate-graham crust with coconut crumbs
    poly(c, [-9, 1.6, 7, 1.6, 7, 6.2, -9, 6.2], '#6a4026', '#2a1408')
    poly(c, [7, 1.6, 10.6, -0.4, 10.6, 4.2, 7, 6.2], '#4a2a16', '#2a1408')
    // middle layer: pale yellow custard
    poly(c, [-9, -1.6, 7, -1.6, 7, 1.6, -9, 1.6], '#f0d060', '#8a6a10')
    poly(c, [7, -1.6, 10.6, -3.6, 10.6, -0.4, 7, 1.6], '#c8a438', '#6a4c08')
    // top layer: glossy dark chocolate, with a lit top face
    poly(c, [-9, -4.2, 7, -4.2, 7, -1.6, -9, -1.6], '#3a1c10', '#1a0a04')
    poly(c, [7, -4.2, 10.6, -6.2, 10.6, -3.6, 7, -1.6], '#2a1208', '#1a0a04')
    poly(c, [-9, -4.2, 7, -4.2, 10.6, -6.2, -5.4, -6.2], '#5a301c', '#1a0a04')
    // crumbs in the base, custard speckle, chocolate sheen
    for (const [dx, dy] of [[-7.4, 3], [-4.6, 4.8], [-1.8, 3.2], [1.2, 5], [3.8, 3.4], [5.6, 4.8], [-6, 5.4], [0, 2.4]] as const) dab(c, dx, dy, 0.55, 0.4, '#a8704a')
    for (const dx of [-6.4, -2.2, 2, 5.2]) dab(c, dx, 0, 0.4, 0.3, '#fff0a0')
    line(c, [-8, -4.8, 2, -5.2, 6, -5.2], 0.6, 'rgba(255,220,190,0.55)', false)
    // red maple leaf beside the bar
    poly(c, [-13, 0.4, -12, 2.4, -10.2, 1.6, -11, 3.8, -9.6, 5, -11.8, 5.4, -11.6, 7.4, -13, 6, -14.6, 7.4, -14.4, 5.4, -16.6, 5, -15.2, 3.8, -16, 1.6, -14.2, 2.4], '#d8302a', '#6a1010')
    line(c, [-13, 6, -13, 8.4], 0.5, '#6a1010', false)
    if (!halo) {
      lit(c, -7, 3.6, 1.6, 2, 'rgba(255,230,190,0.4)')
      dab(c, 0, 8, 9, 1, 'rgba(40,20,8,0.28)')
    }
    c.restore()
  },
  // Shanghai: a two-tier bamboo steamer of xiaolongbao, the top dumpling pinched in pleats, steam curling up
  sanghay: (c) => {
    // drawn a little wide for the keepsake frame: shrink to fit
    c.save()
    c.scale(0.74, 0.74)
    c.translate(0, 1.6)
    ell(c, 0, 7, 8.8, 2.4, '#8a5e22', '#3a2208')
    poly(c, [-8.4, 1.8, 8.4, 1.8, 8, 7, -8, 7], '#d8aa5a', '#6a4a1c')
    poly(c, [-8.6, -3.4, 8.6, -3.4, 8.4, 2, -8.4, 2], '#e8c070', '#6a4a1c')
    for (const bx of [-5.8, -2, 1.8, 5.6]) {
      line(c, [bx, -3.2, bx, 1.8], 0.4, '#9a6a26', false)
      line(c, [bx, 2.2, bx, 6.8], 0.4, '#8a5e22', false)
    }
    line(c, [-8.5, 2, 8.5, 2], 0.7, '#7a5420')
    ell(c, 0, -3.6, 8.2, 2.3, '#f6ecd0', '#7a5a28')
    // two dumplings: translucent skin, a ring of pleats gathered into a top knot
    for (const [dx, dy, r] of [[-3.6, -5.6, 3.9], [3.8, -5, 3.4]] as const) {
      ell(c, dx, dy, r, r * 0.72, '#fcf4e4', '#8a6a48')
      for (let k = 0; k < 7; k++) {
        const a = -2.5 + k * 0.62
        line(c, [dx + Math.cos(a) * r * 0.8, dy - 1 + Math.sin(a) * r * 0.5, dx, dy - r * 0.78], 0.35, '#c8a880', false)
      }
      ell(c, dx, dy - r * 0.78, 0.7, 0.5, '#e8d4b4', '#8a6a48')
      dab(c, dx - r * 0.35, dy - r * 0.15, r * 0.3, r * 0.2, 'rgba(255,255,255,0.7)')
      dab(c, dx + r * 0.3, dy + r * 0.25, r * 0.4, r * 0.18, 'rgba(232,170,110,0.35)')
    }
    for (const [sx, ph] of [[-3, 0], [1.6, 1.6], [5.6, 3]] as const) {
      line(c, [sx, -9, sx + Math.sin(ph) * 1.4, -11, sx - 1, -13, sx + Math.sin(ph + 1) * 1.2, -15], 0.7, 'rgba(236,240,244,0.8)', false)
    }
    lit(c, -6, -1, 0.8, 4, 'rgba(255,236,190,0.55)')
    c.restore()
  },
  // Varanasi: a brass aarti lamp with five small flames on a round tray over a footed stem, marigold petals at its foot
  varanasi: (c) => {
    // drawn a little wide for the keepsake frame: shrink to fit
    c.save()
    c.scale(0.8, 0.8)
    c.translate(0, -0.4)
    ell(c, 0, 8, 5.4, 1.4, '#9a6a1c', '#3e2606')
    poly(c, [-3.6, 8, 3.6, 8, 2, 5.4, -2, 5.4], '#d8a838', '#6a4608')
    poly(c, [-1, 5.6, 1, 5.6, 1.2, 0.8, -1.2, 0.8], '#e4b848', '#6a4608')
    ell(c, 0, 3.2, 2, 0.9, '#c8962c', '#6a4608')
    ell(c, 0, 0.6, 8, 2.4, '#b88424', '#5a3a06')
    ell(c, 0, -0.2, 7.6, 1.9, '#e8c050', '#7a5410')
    for (const fx of [-5.4, -2.7, 0, 2.7, 5.4]) {
      const fy = -0.8 - (fx === 0 ? 0.8 : 0)
      ell(c, fx, fy, 0.9, 0.55, '#c8962c', '#5a3a06')
      ell(c, fx, fy - 1.6, 0.9, 1.6, '#ffb830', '#b8501a')
      ell(c, fx, fy - 1.2, 0.4, 0.9, '#fff0a0')
    }
    for (const [mx, my, col] of [[-7.6, 8.2, '#f08a1e'], [-5.6, 9, '#f4b830'], [6.2, 8.8, '#f08a1e'], [7.8, 7.8, '#f4b830']] as const) {
      ell(c, mx, my, 1.7, 1.2, col, '#8a3e08')
      ell(c, mx, my, 0.6, 0.4, '#c8501a')
    }
    lit(c, -4, -1.4, 3, 0.8, 'rgba(255,244,200,0.7)')
    c.restore()
  },
  // Taipei: a white porcelain gaiwan (lidded tea bowl) with a blue cloud pattern on its saucer, a tea leaf and steam
  taipei: (c) => {
    // drawn a little wide for the keepsake frame: shrink to fit
    c.save()
    c.scale(0.84, 0.84)
    c.translate(0, 0)
    ell(c, 0, 7, 9, 2.2, '#e8eef2', '#4a5a6a')
    ell(c, 0, 6.6, 6.2, 1.2, '#cfd8e0')
    poly(c, [-7.4, -0.4, 7.4, -0.4, 5.8, 5.4, 3.8, 7, -3.8, 7, -5.8, 5.4], '#f6f8fa', '#4a5a6a')
    for (const [cx, cy] of [[-3.8, 3], [0.6, 4.4], [4, 2.4]] as const) {
      line(c, [cx - 1.2, cy, cx - 0.6, cy - 1.2, cx + 0.4, cy - 1.2, cx + 1, cy], 0.55, '#3a6ab0', false)
      line(c, [cx - 0.6, cy + 0.6, cx + 0.8, cy + 0.6], 0.45, '#3a6ab0', false)
    }
    ell(c, 0, -0.6, 8, 2.1, '#f2f6f8', '#4a5a6a')
    poly(c, [-6.4, -1, 6.4, -1, 3.4, -4.6, -3.4, -4.6], '#fbfdfe', '#4a5a6a')
    ell(c, 0, -5, 3.4, 1.1, '#e4ecf0', '#4a5a6a')
    ell(c, 0, -6.4, 1.2, 1.1, '#f6f8fa', '#4a5a6a')
    line(c, [-5.6, -1.6, 5.6, -1.6], 0.5, '#3a6ab0', false)
    // tea leaf and steam
    poly(c, [5.6, 7.6, 7.6, 5.4, 9.6, 6.4, 8.6, 8.8, 6.4, 9], '#58a050', '#1e4a1a')
    line(c, [6, 8.4, 9, 6.6], 0.4, '#1e4a1a', false)
    for (const [sx, ph] of [[-2.4, 0], [1.4, 1.5]] as const) {
      line(c, [sx, -8, sx + Math.sin(ph) * 1.2, -10, sx - 0.8, -12, sx + Math.sin(ph + 1) * 1.2, -14], 0.7, 'rgba(236,240,244,0.8)', false)
    }
    lit(c, -5.4, 1.4, 0.8, 3.4, 'rgba(255,255,255,0.7)')
    c.restore()
  },
  // Stockholm: a kanelbulle: one long dough ribbon rolled in a spiral, cinnamon in the seams, pearl sugar on top, on a pleated paper
  stokholm: (c) => {
    c.save()
    c.scale(0.8, 0.8)
    poly(c, [-9, 3.4, -7.6, 7, -5, 8, 5, 8, 7.6, 7, 9, 3.4], '#f4efe2', '#8a7a66')
    for (const x of [-6, -3, 0, 3, 6]) line(c, [x, 5, x * 0.9, 7.8], 0.35, '#c8bca4', false)
    ell(c, 0, 0.4, 8.6, 7, '#d08a3e', '#6a3410')
    ell(c, 0, -0.8, 7.8, 5.9, '#eab062')
    const turn = (w: number, col: string, off: number) => {
      const pts: number[] = []
      for (let k = 0; k <= 34; k++) {
        const a = k * 0.42 + 0.6
        const r = 7.4 - k * 0.2 + off
        pts.push(Math.cos(a) * r, -0.7 + Math.sin(a) * r * 0.76)
      }
      line(c, pts, w, col, false)
    }
    turn(1.25, '#8a4218', 0)
    turn(0.45, '#fbd898', -0.9)
    for (const [x, y] of [[-5, -3], [-2.4, -4.8], [1.2, -5], [4.4, -3.2], [5.6, 0.2], [2.4, -1.6], [-1.4, -1.8], [-4.4, 0.6], [-1.8, 2.4], [2, 2.6], [0.4, 0.2]] as const) ell(c, x, y, 0.75, 0.62, '#fffdf4', '#a8a08c')
    if (!halo) lit(c, -4.4, -3.8, 2.4, 1, 'rgba(255,248,214,0.55)')
    c.restore()
  },
  // Brussels: a deep rectangular waffle with powdered sugar, a strawberry and a curl of cream
  bruksel: (c) => {
    c.save()
    c.rotate(-0.12)
    c.scale(0.76, 0.76)
    c.translate(0, 1.6)
    poly(c, [-8.6, -4.4, 8.6, -4.4, 9, 6.4, -9, 6.4], '#b0682a', '#5a2c0e')
    poly(c, [-8.6, -5.6, 8.6, -5.6, 8.8, 4.8, -8.8, 4.8], '#eaae56', '#7a4214')
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
      const x = -7.6 + i * 3.1
      const y = -4.6 + j * 3
      poly(c, [x, y, x + 2.4, y, x + 2.4, y + 2.2, x, y + 2.2], '#b87430')
      poly(c, [x + 0.7, y + 0.7, x + 2.4, y + 0.7, x + 2.4, y + 2.2, x + 0.7, y + 2.2], '#d8944a')
    }
    // drifts of sugar, soft and uneven
    for (const [x, y, rx, ry] of [[-4.4, -3.4, 3.2, 1.3], [1.4, -1.4, 3.6, 1.4], [5.6, 2, 2.2, 1.1], [-5.6, 2.8, 2.2, 1]] as const) dab(c, x, y, rx, ry, 'rgba(255,253,246,0.8)')
    ell(c, 3.4, -5.6, 3.8, 2.4, '#fffaf0', '#a89a88')
    ell(c, 2.8, -7.4, 2.4, 1.7, '#fffdf8', '#b8aa98')
    shape(c, () => {
      c.moveTo(-0.2, -7.4)
      c.quadraticCurveTo(-4.6, -9.4, -4.8, -5.8)
      c.quadraticCurveTo(-3.8, -2.8, -1.6, -2.4)
      c.quadraticCurveTo(0.8, -4, -0.2, -7.4)
    }, '#e23a38', '#7a1220')
    poly(c, [-3.8, -8.4, -2.2, -7.2, -0.2, -8.2, -1.6, -9.6, -2.4, -10.6], '#4e9a42', '#1e4a1c')
    for (const [x, y] of [[-3.2, -6], [-1.6, -5.4], [-2.6, -4.2]] as const) dab(c, x, y, 0.3, 0.42, '#ffe28a')
    if (!halo) lit(c, -6.8, -4.8, 1.8, 0.5, 'rgba(255,246,210,0.6)')
    c.restore()
  },
  // Zurich: a red enamel caquelon of melted cheese on its burner, a long fork with a dripping bread cube, a curl of steam
  zurih: (c) => {
    c.save()
    c.scale(0.68, 0.68)
    c.translate(-1.8, 2)
    poly(c, [-5, 7.6, 4.6, 7.6, 5.6, 9, -6, 9], '#6a5648', '#2a1e1a')
    shape(c, () => {
      c.moveTo(-1.8, 7.2)
      c.quadraticCurveTo(-1.8, 4.8, 0, 3.8)
      c.quadraticCurveTo(1.6, 5, 1.4, 7.2)
    }, '#ffb43c', '#c8541e')
    line(c, [7, -1.2, 12.4, -2.4], 2.5, '#c23330')
    shape(c, () => {
      c.moveTo(-8.6, -2.4)
      c.quadraticCurveTo(-9, 5.4, -4.4, 5.8)
      c.lineTo(4.4, 5.8)
      c.quadraticCurveTo(8.8, 5.4, 8.4, -2.4)
    }, '#dc3e38', '#6a1218')
    poly(c, [2.8, 1, 7.4, -1, 6.4, 4, 3.6, 5.2], 'rgba(110,16,28,0.4)')
    ell(c, -0.1, -2.6, 8.6, 2.7, '#a82a2c', '#6a1218')
    ell(c, -0.1, -2.6, 7.2, 1.95, '#ffdc78', '#c88a2c')
    dab(c, -2.8, -3, 2.4, 0.6, '#fff4bc')
    for (const [x, y] of [[1, -2], [3.6, -2.8], [-4.6, -2]] as const) ell(c, x, y, 0.6, 0.4, '#f0bc50', '#c88a2c')
    line(c, [3.6, -7.4, 11, -13.6], 0.9, '#c8ccd4')
    line(c, [9, -11.9, 11.6, -14.1], 1.7, '#6a4028')
    shape(c, () => {
      c.moveTo(-1.4, -9.4)
      c.lineTo(3.6, -10.4)
      c.lineTo(4.6, -6)
      c.quadraticCurveTo(3.6, -3.6, 2.4, -5.2)
      c.quadraticCurveTo(1.4, -2.4, 0.4, -4.8)
      c.lineTo(-0.6, -5.4)
    }, '#ffd464', '#a86a1c')
    poly(c, [-1.2, -9.6, 3.4, -10.6, 4, -8, -0.8, -7.2], '#d89a54', '#8a5424')
    if (!halo) {
      lit(c, -5.8, 0.6, 1, 2.2, 'rgba(255,220,206,0.7)')
      for (const x of [-6, -3.6]) line(c, [x, -6, x + 1, -7.8, x - 0.2, -9.6, x + 0.8, -11.2], 0.7, 'rgba(255,255,250,0.6)', false)
    }
    c.restore()
  },
  // Quito: a broken tablet of dark chocolate slipping out of its gold foil, an opened cacao pod with white beans beside it
  kito: (c) => {
    c.save()
    c.scale(0.7, 0.7)
    c.translate(-1.8, 0.6)
    c.save()
    c.rotate(-0.24)
    poly(c, [-7, -8.8, 4.2, -8.8, 4.6, -5, 3.2, -3.4, 4.8, -1.4, 4.4, 3, -7, 3], '#5a2e1c', '#220e08')
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const x = -6.3 + i * 3.5
      const y = -8.1 + j * 3.7
      poly(c, [x, y, x + 2.9, y, x + 2.9, y + 3, x, y + 3], '#7a452a')
      line(c, [x + 0.2, y + 2.8, x + 0.2, y + 0.2, x + 2.7, y + 0.2], 0.4, '#b87a50', false)
    }
    // the foil: torn zigzag edge, creases
    poly(c, [-7.8, 1.4, -5.8, 0, -4, 1.6, -2, -0.2, 0, 1.6, 2, 0, 4, 1.4, 5.4, 0.4, 5.4, 8.4, -7.8, 8.4], '#f0c040', '#7a5210')
    poly(c, [-7.8, 4, 5.4, 4, 5.4, 6.8, -7.8, 6.8], '#c8303a')
    for (const x of [-5, -1, 3]) line(c, [x, 1.8, x + 0.8, 3.8], 0.4, '#fff0b0', false)
    dab(c, -1.2, 5.4, 1.4, 1, '#f8dc8a')
    c.restore()
    shape(c, () => {
      c.moveTo(3.6, 7.6)
      c.quadraticCurveTo(4.4, 0.4, 9.6, -2.4)
      c.quadraticCurveTo(12.4, 2.4, 9.2, 6.4)
      c.quadraticCurveTo(6.6, 8.8, 3.6, 7.6)
    }, '#d8782a', '#6a2c0c')
    shape(c, () => {
      c.moveTo(5, 6.6)
      c.quadraticCurveTo(5.4, 1.4, 9.2, -0.6)
      c.quadraticCurveTo(10.8, 2.8, 8.4, 5.6)
      c.quadraticCurveTo(6.8, 7.2, 5, 6.6)
    }, '#f8e8cc', '#a8804e')
    for (const [x, y] of [[8.6, 1.2], [7.2, 2.8], [8.6, 3.4], [6.4, 5]] as const) ell(c, x, y, 1.05, 0.8, '#fffaf0', '#8a5a3a')
    c.restore()
  },
  // Toronto: a butter tart: fluted golden crust, glossy caramel filling with two raisins and one drip
  toronto: (c) => {
    c.save()
    c.scale(0.8, 0.8)
    c.translate(0, 0.8)
    shape(c, () => {
      c.moveTo(-9, -1.8)
      c.lineTo(-6, 6.6)
      c.quadraticCurveTo(0, 8.4, 6, 6.6)
      c.lineTo(9, -1.8)
    }, '#d89a4e', '#6e3c14')
    for (let k = -3; k <= 3; k++) {
      line(c, [k * 2.5, 0.8, k * 1.75, 6.6], 0.8, '#a86628', false)
      if (!halo) line(c, [k * 2.5 - 0.8, 0.8, k * 1.75 - 0.6, 6.2], 0.5, 'rgba(255,232,176,0.65)', false)
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU
      ell(c, Math.cos(a) * 8.6, -2.6 + Math.sin(a) * 3.6, 1.9, 1.5, k > 6 ? '#e8b468' : '#f2c680', '#8a5220')
    }
    ell(c, 0, -2.6, 8, 3.3, '#eab868')
    ell(c, 0, -2.7, 6.9, 2.7, '#b05a1c', '#6e300c')
    dab(c, -0.2, -3, 6.2, 2.1, '#d87e2a')
    shape(c, () => {
      c.moveTo(3.4, -0.8)
      c.quadraticCurveTo(4, 3.4, 5, 3.6)
      c.quadraticCurveTo(6.4, 3.2, 5.8, -1.6)
    }, '#d0742a', '#7a3810')
    for (const [x, y] of [[-2, -2], [2.6, -3.4]] as const) {
      ell(c, x, y, 1.3, 0.9, '#5a2a2a', '#2e1216')
      dab(c, x - 0.4, y - 0.3, 0.4, 0.2, '#b07a70')
    }
    if (!halo) {
      dab(c, -2.8, -4, 2.4, 0.55, 'rgba(255,246,206,0.9)')
      dab(c, 0.8, -4.4, 0.7, 0.3, 'rgba(255,246,206,0.9)')
    }
    c.restore()
  },
  lapaz: (c) => {
    // salteña: golden juicy turnover, braided seam along the top, a bite open at the right end with steam
    c.save()
    c.scale(0.77, 0.77)
    c.rotate(-0.12)
    shape(c, () => {
      c.moveTo(-9.4, 2.6)
      c.quadraticCurveTo(-9.6, -4.4, -0.6, -5.8)
      c.quadraticCurveTo(7, -5.4, 9, 1)
      c.quadraticCurveTo(8.4, 5.6, 0, 6)
      c.quadraticCurveTo(-8, 6, -9.4, 2.6)
    }, '#eda53e', '#8a4418')
    dab(c, -0.6, 3.6, 6.4, 1.6, 'rgba(176,84,24,0.4)')
    dab(c, -3, -0.4, 4, 2.4, 'rgba(255,214,120,0.65)')
    for (const [x, y] of [[-5, 1.6], [-1, 2.6], [2.6, 0.4], [-2.4, -1.4]] as const) dab(c, x, y, 0.8, 0.5, 'rgba(168,78,22,0.6)')
    // braid: plump overlapping twists
    for (let k = 0; k < 9; k++) {
      const u = k / 8
      const x = -8.6 + u * 14.6
      const y = 0.4 - Math.sin(0.35 + u * 2.35) * 6.6
      ell(c, x, y, 1.9, 1.35, k % 2 ? '#f8c464' : '#f2b04a', '#8a4418', -0.7 + u * 1.5)
    }
    // the open end: dark juicy filling with peas, potato, an olive
    ell(c, 7.2, 0.8, 2.3, 3.5, '#a8441e', '#5a1c10', 0.24)
    for (const [x, y, col] of [[6.6, -0.8, '#8ac04a'], [7.8, 0.6, '#ffe2a0'], [6.8, 2.2, '#8ac04a'], [7.9, 2.5, '#4a3040']] as const) dab(c, x, y, 0.8, 0.75, col)
    if (!halo) {
      dab(c, -4.6, -2.6, 2, 0.6, 'rgba(255,250,220,0.9)', -0.5)
      line(c, [7.6, -4.4, 8.6, -6, 7.6, -7.4, 8.6, -9], 0.8, 'rgba(255,255,255,0.75)', false)
    }
    c.restore()
  },
  // Osaka: takoyaki: six browned balls in a folded paper boat, brown sauce, mayo zigzag, aonori flecks, dancing bonito, one pick
  osaka: (c) => {
    c.save()
    c.scale(0.74, 0.74)
    c.translate(0, 1.6)
    poly(c, [-10.4, 0.6, 10.4, 0.6, 7.8, 7.2, -7.8, 7.2], '#f6e6c4', '#7a5a36')
    poly(c, [-10.4, 0.6, -7.8, 7.2, -5.6, 7.2, -7.4, 2], '#d8bc8a')
    line(c, [-6.6, 5, 6.6, 5], 0.9, '#d8483a', false)
    for (const [x, y] of [[-4.8, -3.4], [0, -4], [4.8, -3.4], [-6.4, 0.4], [-0.2, 0.2], [6.2, 0.4]] as const) {
      ell(c, x, y, 3.2, 3, '#d8904a', '#6a3412')
      ell(c, x + 0.1, y - 0.9, 2.5, 1.6, '#7a3a18')
      dab(c, x - 1.1, y - 1.6, 0.8, 0.45, 'rgba(255,226,180,0.8)')
    }
    line(c, [-7.4, -0.8, -5.4, -2.6, -3.8, -0.6, -1.6, -3, 0.6, -0.6, 2.8, -3, 4.6, -0.6, 7.4, -1.6], 0.75, '#fff6da', false)
    for (const [x, y] of [[-6, -4.6], [-3.6, -5], [0.8, -5.8], [4, -4.8], [6, -3.8], [-1.4, -1], [3.4, 0]] as const) dab(c, x, y, 0.45, 0.3, '#3e8a3e')
    poly(c, [-3.8, -6, -1.6, -9, -0.4, -7.4, -2.2, -5.6], '#eeb48c', '#a8603e')
    poly(c, [1.4, -6, 2.4, -9.8, 4.2, -8.6, 3, -6], '#f6c8a4', '#a8603e')
    line(c, [5.6, -3.4, 10, -11.4], 0.8, '#e8c88a')
    if (!halo) lit(c, -6, 3, 2.2, 0.7, 'rgba(255,255,240,0.5)')
    c.restore()
  },
  ulanbator: (c) => {
    c.save()
    c.scale(0.77, 0.77)
    // aaruul: three pressed curd cakes with a woven pattern on a carved wooden tray, a blue silk corner
    poly(c, [4, 3.6, 9.6, 3, 9, 6.4, 7.2, 5.4, 5.6, 7.2], '#2c78d0', '#173a70')
    ell(c, 0, 4, 9.4, 3, '#a8663a', '#4e2a18')
    ell(c, 0, 3.4, 7.8, 2.1, '#7e4628', '#4e2a18')
    for (const k of [-1, 1]) line(c, [k * 8.6, 4.6, k * 6.6, 6], 0.6, '#e0a862', false)
    const cake = (x: number, y: number, r: number, rot: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(rot)
      shape(c, () => c.roundRect(-r, -r * 0.62, r * 2, r * 1.5, r * 0.4), '#d8c29a', '#7e6238')
      shape(c, () => c.roundRect(-r, -r * 0.92, r * 2, r * 1.3, r * 0.42), '#fff4d8', '#a88a5a')
      for (const q of [-0.45, 0, 0.45]) {
        line(c, [q * r * 1.5 - 0.7, -r * 0.66, q * r * 1.5 + 0.7, r * 0.1], 0.5, '#cfae74', false)
        line(c, [q * r * 1.5 + 0.7, -r * 0.66, q * r * 1.5 - 0.7, r * 0.1], 0.5, '#cfae74', false)
      }
      dab(c, -r * 0.5, -r * 0.7, r * 0.36, r * 0.12, 'rgba(255,255,255,0.95)')
      c.restore()
    }
    cake(-3.7, 0.9, 3.8, -0.06)
    cake(3.7, 0.9, 3.8, 0.08)
    cake(0, -4.2, 4, -0.03)
    c.restore()
  },
  manila: (c) => {
    c.save()
    c.translate(0, 1.6)
    c.scale(0.55, 0.55)
    // halo-halo: tall flared glass, layers of beans, green jelly, custard and shaved ice, purple yam scoop, long spoon
    ell(c, 0, 9, 5.4, 1.5, '#cfe6ee', '#6a8a9c')
    poly(c, [-1.2, 6.6, 1.2, 6.6, 1.6, 9, -1.6, 9], '#e6f4f8', '#6a8a9c')
    line(c, [3.4, -5, 7.6, -13], 1.2, '#aab4c2')
    ell(c, 8, -13.6, 1.4, 2, '#d8e0ea', '#6a7488', 0.45)
    shape(c, () => {
      c.moveTo(-6.4, -5)
      c.lineTo(6.4, -5)
      c.quadraticCurveTo(5.8, 4, 2.4, 7)
      c.lineTo(-2.4, 7)
      c.quadraticCurveTo(-5.8, 4, -6.4, -5)
    }, '#f4fbff', '#6a8a9c')
    poly(c, [-4.2, 4, 4.2, 4, 2.2, 6.4, -2.2, 6.4], '#a03c34')
    for (const [x, y] of [[-2.4, 4.9], [0.2, 5.4], [2.3, 4.8]] as const) dab(c, x, y, 0.9, 0.6, '#d8685a')
    poly(c, [-5.2, 1.2, 5.2, 1.2, 4.3, 3.8, -4.3, 3.8], '#48b070')
    for (const x of [-3, -0.4, 2.2]) poly(c, [x - 0.8, 1.7, x + 0.8, 1.7, x + 0.8, 3.2, x - 0.8, 3.2], '#90e0a0')
    poly(c, [-5.8, -1.4, 5.8, -1.4, 5.3, 1, -5.3, 1], '#ffca4c')
    line(c, [-5.2, -1, 5.2, -1], 0.6, '#ffeaa8', false)
    // ice heap
    for (const [x, y, r] of [[-4, -5.4, 2.8], [4, -5.4, 2.8], [0, -6.4, 3.8]] as const) ell(c, x, y, r, r * 0.8, '#eaf8ff', '#9cc0d4')
    ell(c, -0.6, -9.4, 4, 3.4, '#9a5cc8', '#4c2470')
    lit(c, -1.8, -10.8, 1.7, 0.9, 'rgba(255,240,255,0.75)')
    for (const [x, y] of [[1.4, -8], [-2.8, -7.8], [0, -7.2]] as const) dab(c, x, y, 0.6, 0.4, '#7a3ca8')
    poly(c, [1.8, -11.4, 5.6, -11, 4.8, -8.4, 1.8, -8.8], '#ffd05c', '#a8701e')
    ell(c, -3.6, -11.8, 1.3, 1.3, '#e83c48', '#7a1a28')
    line(c, [-3.4, -13, -2.2, -14.6], 0.5, '#4a7a3a', false)
    line(c, [-4.8, -3.6, -3.8, 3], 0.8, 'rgba(255,255,255,0.85)', false)
    c.restore()
  },
  siemreap: (c) => {
    c.save()
    c.translate(-0.6, 0)
    c.scale(0.64, 0.64)
    // palm sugar: a little round box woven of palm leaf, lid leaning on it, golden-brown discs inside and one in front
    ell(c, 0, 7.4, 8.6, 1.6, 'rgba(60,34,24,0.28)')
    // lid behind, tilted
    c.save()
    c.translate(6, -2.4)
    c.rotate(0.42)
    ell(c, 0, 0, 3.4, 7.4, '#8cb04c', '#3c5a26')
    ell(c, -0.6, 0, 2.4, 5.8, '#b8d070')
    for (const y of [-3.6, -1.2, 1.2, 3.6]) line(c, [-2.6, y, 1.4, y + 0.6], 0.5, '#6a9038', false)
    c.restore()
    shape(c, () => {
      c.moveTo(-8, -2)
      c.lineTo(-7.2, 6)
      c.quadraticCurveTo(-1.4, 8.6, 4.4, 6)
      c.lineTo(5.2, -2)
    }, '#a8c85c', '#3c5a26')
    // weave: two tones in a chequer
    for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) if ((k + j) % 2) poly(c, [-7.2 + k * 2, -0.2 + j * 2.2, -5.3 + k * 2, 0 + j * 2.2, -5.3 + k * 1.96, 2 + j * 2.1, -7.1 + k * 1.96, 1.8 + j * 2.1], j === 1 ? '#7ea844' : '#8cb44c')
    line(c, [-7.4, 5.4, -1.4, 7.4, 4.6, 5.4], 0.7, '#e4e89a', false)
    ell(c, -1.4, -2, 6.6, 2.3, '#54702e', '#3c5a26')
    const disc = (x: number, y: number, r: number) => {
      ell(c, x, y + 1.3, r, r * 0.46, '#9a5420', '#54280e')
      ell(c, x, y, r, r * 0.46, '#e8a03c', '#54280e')
      ell(c, x - r * 0.1, y - 0.1, r * 0.7, r * 0.28, '#ffc860')
      line(c, [x - r * 0.6, y - 0.4, x - r * 0.1, y - r * 0.32], 0.5, '#fff2c0', false)
    }
    disc(-1.6, -2.6, 5)
    disc(-1.2, -5, 4.8)
    disc(-1.8, -7.4, 4.6)
    disc(6.6, 5.6, 4)
    c.restore()
  },
  // Pisa: a wedge of cecina, the thin golden chickpea bake, blistered dark on top, folded in brown paper with a rosemary sprig
  pisa: (c) => {
    c.save()
    c.translate(0, -0.4)
    c.scale(0.64, 0.64)
    c.rotate(-0.1)
    dab(c, 0, 9.4, 9.4, 1.8, 'rgba(70,40,30,0.26)')
    poly(c, [-10.6, 1, 0.4, 9, 10.6, 0.4, 7.4, -1.6, 0, 4.6, -7.4, -1.6], '#dcb88a', '#8a6242')
    // the wedge: pale custardy edge under a browned face
    poly(c, [-8.8, -4.4, 0.2, 7.4, 9.2, -5, 9, -2.6, 0.2, 9, -8.8, -2], '#f8d878', '#b07a2a')
    shape(c, () => {
      c.moveTo(-9, -4.8)
      c.quadraticCurveTo(0, -11.8, 9.4, -5.4)
      c.lineTo(0.2, 7.2)
    }, '#f0b23e', '#9a5418')
    shape(c, () => {
      c.moveTo(-8.4, -5)
      c.quadraticCurveTo(0, -11, 8.8, -5.6)
      c.lineTo(7.6, -4)
      c.quadraticCurveTo(0, -8.2, -7.2, -3.6)
    }, '#c87a26')
    for (const [x, y, rx, ry] of [[-3.8, -4, 1.7, 1], [2.6, -5, 2, 1.1], [0.4, -1, 1.5, 0.9], [4.4, -2, 1.1, 0.7], [-1.4, 1.8, 0.9, 0.6], [1.4, 3, 0.8, 0.5]] as const) dab(c, x, y, rx, ry, 'rgba(158,82,24,0.75)')
    for (const [x, y] of [[-5.4, -4.4], [-1, -5.2], [1.6, -2.6], [3.6, -0.4], [-0.6, 0.4], [5.8, -4.6]] as const) dab(c, x, y, 0.38, 0.32, '#3e2a24')
    // paper fold in front
    poly(c, [-10.6, 1, 0.4, 9, 10.6, 0.4, 6.8, 7.6, 0.6, 11.4, -6.4, 7.8], '#c89c6c', '#7a5236')
    line(c, [-8.6, 3.4, 0.4, 9.8, 8.8, 3], 0.6, '#ecd0a0', false)
    // rosemary
    line(c, [2.4, 6.8, 7.4, -0.6, 10.4, -7.6], 0.8, '#4e6e42')
    for (let k = 0; k < 7; k++) {
      const u = k / 6
      const x = 3.6 + u * 6.4
      const y = 4.8 - u * 11.4
      line(c, [x, y, x - 2.4, y - 1.4], 0.8, '#6a9a58', false)
      line(c, [x, y, x + 2.2, y - 0.4], 0.8, '#54824a', false)
    }
    if (!halo) lit(c, -4.4, -6.6, 2.6, 0.8, 'rgba(255,248,208,0.75)')
    c.restore()
  },
  // Nuremberg: a round Lebkuchen on its wafer: half chocolate, half sugar glaze, three almonds and a red cherry, a little gold tin star
  nurnberg: (c) => {
    c.save()
    c.translate(-0.6, 0)
    c.scale(0.68, 0.68)
    dab(c, 0, 8.4, 9, 1.8, 'rgba(60,34,30,0.28)')
    ell(c, 0, 1.4, 9.2, 7.4, '#f8ecd4', '#a88a68')
    ell(c, 0, -0.2, 8.8, 7.2, '#a8622e', '#5a2a14')
    ell(c, 0, -1.2, 7.8, 6.1, '#6e3a26', '#3a1812')
    // the sugar-glazed half, with a soft wavy border
    shape(c, () => {
      c.moveTo(1.6, -7.2)
      c.quadraticCurveTo(7.6, -6.4, 7.7, -1)
      c.quadraticCurveTo(7, 4, 0.4, 4.8)
      c.quadraticCurveTo(2.6, 2.4, 0.6, 0.2)
      c.quadraticCurveTo(-1.2, -3, 1.6, -7.2)
    }, '#fff6ea', '#cbb0a4')
    const almond = (x: number, y: number, a: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      shape(c, () => {
        c.moveTo(0, -3)
        c.quadraticCurveTo(2.4, 0, 0, 2.2)
        c.quadraticCurveTo(-2.4, 0, 0, -3)
      }, '#f6dcae', '#a8743e')
      line(c, [0, -1.8, 0, 1.2], 0.35, '#c89a62', false)
      c.restore()
    }
    almond(-4, -2.8, -0.9)
    almond(4.3, -2.8, 0.9)
    almond(0, 2.4, Math.PI)
    ell(c, 0, -1.8, 1.9, 1.8, '#e0343c', '#7a1220')
    lit(c, -0.7, -2.5, 0.6, 0.45, '#ffd8d0')
    for (const [x, y] of [[-5.6, 0.4], [-3, 1.6], [-2.6, -5], [2.6, 3], [5.6, 0.6]] as const) dab(c, x, y, 0.45, 0.4, x > 0 ? '#e2b87c' : '#c88a54')
    // gold star on a red thread
    line(c, [7.2, 4, 8.8, 6.4], 0.6, '#d8363a', false)
    const p: number[] = []
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5
      const r = k % 2 ? 1.3 : 3
      p.push(8.4 + Math.cos(a) * r, 7.8 + Math.sin(a) * r)
    }
    poly(c, p, '#ffd25a', '#a8701c')
    if (!halo) lit(c, -4.6, -5, 2, 0.8, 'rgba(255,226,190,0.6)')
    c.restore()
  },
  // Geneva: the Escalade marmite: a three-legged chocolate cauldron with a ribbon and a small shield, marzipan vegetables heaped on top
  cenevre: (c) => {
    c.save()
    c.scale(0.63, 0.63)
    c.translate(0, 1.6)
    dab(c, 0, 9, 8.4, 1.6, 'rgba(60,30,30,0.28)')
    for (const x of [-4.8, 4.8]) poly(c, [x - 1.3, 5, x + 1.3, 5, x + 0.7, 9, x - 0.7, 9], '#5e3022', '#2c1210')
    // handle behind the heap
    line(c, [-6.6, -2.6, -6.4, -8.6, 0, -12.4, 6.4, -8.6, 6.6, -2.6], 1.5, '#6e3a28')
    // marzipan: carrot, leek, turnip, tomato, peas
    poly(c, [-6.2, -2.4, -4.2, -8.2, -2, -7.4, -2.8, -2], '#f08a34', '#a8480e')
    for (const k of [-1, 0, 1]) line(c, [-3.2, -7.8, -3.4 + k * 1.3, -10.4], 0.8, '#5ca04a')
    ell(c, 0.6, -5, 2.8, 2.6, '#f4eef0', '#8a78a0')
    dab(c, 0.8, -6.4, 2, 1, '#c07ac0')
    ell(c, 4.6, -4.2, 2.5, 2.4, '#e8423a', '#7a1620')
    line(c, [4.4, -6.4, 3.6, -7.2], 0.7, '#4e8a3e', false)
    line(c, [4.6, -6.4, 5.6, -7.2], 0.7, '#4e8a3e', false)
    for (const x of [-2, -0.6, 2.4]) ell(c, x, -3, 1, 1, '#8cc85a', '#3e6e2a')
    // pot
    shape(c, () => {
      c.moveTo(-7.4, -1.6)
      c.quadraticCurveTo(-10.4, 6.8, -3.8, 7.6)
      c.lineTo(3.8, 7.6)
      c.quadraticCurveTo(10.4, 6.8, 7.4, -1.6)
    }, '#83452c', '#36140f')
    ell(c, 0, -1.8, 8, 1.7, '#9c5838', '#4a1e14')
    ell(c, 0, -2, 6.6, 0.9, '#4a2018')
    for (const s of [-1, 1]) ell(c, s * 7.9, -0.6, 1.1, 1.2, '#6e3a28', '#36140f')
    // ribbon in red and yellow, plain sugar shield
    line(c, [-8.2, 2.6, 0, 4.2, 8.2, 2.6], 1.7, '#e0383c')
    line(c, [-8.2, 2.7, 0, 4.3, 8.2, 2.7], 0.6, '#ffd45a', false)
    shape(c, () => {
      c.moveTo(-2.6, 0.8)
      c.lineTo(2.6, 0.8)
      c.quadraticCurveTo(2.8, 5, 0, 6.8)
      c.quadraticCurveTo(-2.8, 5, -2.6, 0.8)
    }, '#ffd45a', '#a8701c')
    ell(c, 0, 3.2, 1.1, 1.1, '#fff4d8', '#a8701c')
    if (!halo) lit(c, -5.2, 1, 0.9, 2, 'rgba(255,214,184,0.75)')
    c.restore()
  },
  // Houston: an embroidered mission patch: navy twill, a white rocket climbing over the Moon, an orange thread border and a loose thread
  houston: (c) => {
    c.save()
    c.scale(0.66, 0.66)
    c.rotate(-0.12)
    dab(c, 0, 10, 8.6, 1.5, 'rgba(40,30,60,0.28)')
    ell(c, 0, 0, 10.6, 10.4, '#f08a3e', '#7a3418')
    ell(c, 0, 0, 9, 8.8, '#2c3a74', '#141a40')
    if (!halo) for (let k = 0; k < 26; k++) {
      const a = (k * Math.PI) / 13
      line(c, [Math.cos(a) * 9.4, Math.sin(a) * 9.2, Math.cos(a + 0.09) * 10.3, Math.sin(a + 0.09) * 10.1], 0.5, '#ffc88a', false)
    }
    // the Moon with stitched craters
    shape(c, () => {
      c.moveTo(-8, 3.6)
      c.quadraticCurveTo(-2, -0.6, 5.4, 6.6)
      c.quadraticCurveTo(0, 10.4, -5.4, 6.8)
    }, '#dcd8e4', '#8a86a8')
    for (const [x, y, r] of [[-3.6, 4.2, 1.1], [-0.6, 6.2, 0.9], [1.6, 4.8, 0.6]] as const) dab(c, x, y, r, r * 0.8, '#a8a4c0')
    // trail and rocket
    line(c, [-4.6, 1.4, -1, 1.8, 2, -0.6], 1.7, '#ffcf6a', false)
    line(c, [-3, 0, 0, 0.2, 2, -1.2], 0.9, '#ff6a3a', false)
    c.save()
    c.translate(3, -2.4)
    c.rotate(0.72)
    poly(c, [-2.6, 4, -1.4, 0.6, 1.4, 0.6, 2.6, 4], '#e8503a', '#7a1c1c')
    shape(c, () => {
      c.moveTo(-1.8, 3.2)
      c.lineTo(-1.8, -2)
      c.quadraticCurveTo(-1.4, -5, 0, -6.6)
      c.quadraticCurveTo(1.4, -5, 1.8, -2)
      c.lineTo(1.8, 3.2)
    }, '#fbf6ee', '#9a96b4')
    ell(c, 0, -1.6, 0.9, 0.9, '#5ab0e0', '#1e4a78')
    line(c, [-1.6, 1.4, 1.6, 1.4], 0.7, '#f08a3e', false)
    c.restore()
    for (const [x, y, r] of [[-5, -3.6, 0.8], [-2.2, -6.2, 0.6], [6.6, 2.4, 0.6], [-6.6, 0, 0.45]] as const) {
      line(c, [x - r * 1.5, y, x + r * 1.5, y], 0.55, '#fff4c8', false)
      line(c, [x, y - r * 1.5, x, y + r * 1.5], 0.55, '#fff4c8', false)
    }
    line(c, [8, 6.4, 9.4, 8.4, 8.6, 10.4], 0.7, '#f08a3e', false)
    if (!halo) lit(c, -5, -5.6, 2.4, 1, 'rgba(255,255,255,0.35)')
    c.restore()
  },
  // Uyuni: a little llama carved from a salt block, grey salt layers through the white, bright wool tassels at the ears and a woven saddle cloth
  uyuni: (c) => {
    c.save()
    c.scale(0.6, 0.6)
    c.translate(0.4, 1.2)
    dab(c, 0, 10.4, 8.4, 1.5, 'rgba(50,36,80,0.28)')
    const W = '#fbf6f6'
    const S = '#a894bc'
    poly(c, [-8, 8.4, 7.6, 8.4, 8.6, 10.6, -9, 10.6], '#e2d6e4', S)
    for (const x of [-5, -2.6, 2, 4.4]) poly(c, [x - 1, 3, x + 1, 3, x + 0.9, 8.6, x - 0.9, 8.6], x === -2.6 || x === 2 ? '#e4d8e6' : W, S)
    shape(c, () => {
      c.moveTo(-6.4, 4.6)
      c.quadraticCurveTo(-8.6, -0.6, -5, -2)
      c.lineTo(1.6, -2)
      c.lineTo(2.2, -8)
      c.quadraticCurveTo(2.4, -10.4, 5, -10.4)
      c.lineTo(8.6, -9.2)
      c.quadraticCurveTo(9.4, -7.4, 7.6, -6.8)
      c.lineTo(5.8, -6.4)
      c.lineTo(6, 2)
      c.quadraticCurveTo(5.6, 5, 3.6, 4.8)
    }, W, S)
    // salt layers
    if (!halo) for (const [x0, y0, x1, y1] of [[-7, 1.4, -4.6, 1.8], [3, 0.6, 5.8, 0.2], [2.4, -4.4, 5.6, -4.8], [-6, 3.8, 4.6, 3.9]] as const) line(c, [x0, y0, x1, y1], 0.6, 'rgba(168,148,188,0.75)', false)
    // ears with tassels, eye, smile
    poly(c, [2.6, -9.8, 2.4, -13.4, 4.2, -10.4], W, S)
    poly(c, [4.4, -10.2, 5, -13.6, 6, -10.2], W, S)
    ell(c, 1.7, -9.2, 1, 1.3, '#f0446a', '#7a1838')
    ell(c, 6.2, -10.8, 0.9, 0.9, '#3aa0c8', '#174a68')
    dab(c, 6.2, -8.6, 0.65, 0.75, '#2a2238')
    line(c, [7, -7.4, 8.4, -7.6], 0.45, '#8a6a88', false)
    ell(c, -7.2, -0.6, 1.5, 1.6, W, S)
    // saddle cloth in woven stripes with a fringe
    poly(c, [-4.4, -2.7, 0.8, -2.7, 1.2, 2.8, -4.8, 2.8], '#e0405c', '#7a1838')
    for (const [y, col] of [[-1.6, '#ffc84a'], [-0.2, '#3aa0c8'], [1.2, '#7ac06a']] as const) line(c, [-4.4, y, 0.8, y], 0.8, col, false)
    for (let k = 0; k < 6; k++) line(c, [-4.4 + k, 2.8, -4.4 + k, 4], 0.45, k % 2 ? '#ffc84a' : '#e0405c', false)
    line(c, [2, -3.4, 5.9, -3.4], 1.1, '#e0405c', false)
    dab(c, 4, -2.6, 0.7, 0.8, '#ffc84a')
    if (!halo) lit(c, 3.6, -7.6, 0.7, 1.7, 'rgba(255,255,255,0.9)')
    c.restore()
  },
  // Nazca: a polished double-spout jar with a strap bridge, slip-painted: cream band with a one-line hummingbird over wine red, stepped frieze
  nazca: (c) => {
    c.save()
    c.scale(0.66, 0.66)
    c.translate(0, 0.8)
    dab(c, 0, 9.4, 8.4, 1.6, 'rgba(70,30,30,0.3)')
    // strap bridge and the two spouts
    line(c, [-3.4, -8.4, 0, -10, 3.4, -8.4], 2, '#b8482e')
    for (const s of [-1, 1]) {
      poly(c, [s * 2.2, -4.6, s * 5, -4, s * 5.4, -11, s * 3.4, -11.2], '#d86a3e', '#7a2a1c')
      ell(c, s * 4.4, -11.2, 1.3, 0.7, '#5a1e1e')
    }
    const body = () => {
      c.moveTo(-6.4, -4.2)
      c.quadraticCurveTo(0, -7, 6.4, -4.2)
      c.quadraticCurveTo(12, 1.4, 6, 7.4)
      c.quadraticCurveTo(0, 10.4, -6, 7.4)
      c.quadraticCurveTo(-12, 1.4, -6.4, -4.2)
    }
    shape(c, body, '#a8382c', '#4e1418')
    // cream belt
    shape(c, () => {
      c.moveTo(-8.3, -2.2)
      c.quadraticCurveTo(0, -4.8, 8.3, -2.2)
      c.quadraticCurveTo(9.6, 1, 8.2, 4)
      c.quadraticCurveTo(0, 6.8, -8.2, 4)
      c.quadraticCurveTo(-9.6, 1, -8.3, -2.2)
    }, '#fae6b8', '#c08a58')
    // the bird on it, one dark line
    const L = '#4a1c20'
    line(c, [7, 0, 2.4, 0.2, 1.4, -0.8, 0.6, -0.8, 0.2, -3, -0.8, -3, -0.6, -0.6, -1.6, -0.4, -2, -2.4, -2.8, -2.2, -2.4, 0, -6.6, -0.6, -6.6, 0.4, -3.4, 0.9, -6.6, 1.6, -6.4, 2.6, -2.6, 1.6, -2.4, 4, -1.4, 4, -1.2, 1.8, -0.2, 1.8, 0.2, 4, 1.2, 3.8, 1, 1.4, 2.4, 0.9, 7, 0], 0.7, L, false)
    dab(c, 1.2, 0.2, 0.35, 0.35, '#e0563a')
    // stepped frieze above and below
    for (let k = -3; k < 4; k++) {
      const x = k * 1.9
      const y = -4.1 + k * k * 0.07
      line(c, [x - 0.7, y + 0.4, x - 0.7, y - 0.4, x + 0.2, y - 0.4, x + 0.2, y + 0.4, x + 1, y + 0.4], 0.55, '#ffcf7a', false)
      dab(c, x, 6.6 - k * k * 0.09, 0.55, 0.55, k % 2 ? '#ffcf7a' : '#6a8aa0')
    }
    if (!halo) {
      lit(c, -5.8, -1.2, 1, 2.4, 'rgba(255,255,240,0.7)')
      lit(c, -4.7, -8.6, 0.4, 1.6, 'rgba(255,226,196,0.8)')
    }
    c.restore()
  },
  // Baku: a shekerbura on a small turquoise-rimmed plate: half-moon pastry, plaited edge, wheat-ear pattern pinched into the dough
  baku: (c) => {
    c.save()
    c.scale(0.66, 0.66)
    dab(c, 0, 10, 9.4, 1.5, 'rgba(60,40,40,0.28)')
    ell(c, 0, 7.4, 10.4, 3, '#fbf4e4', '#8a9ca4')
    ell(c, 0, 7, 8.4, 2.1, '#2ab0b4', '#0e5c68')
    ell(c, 0, 6.8, 7, 1.6, '#fbf4e4')
    c.rotate(-0.08)
    shape(c, () => {
      c.moveTo(-10, 4.8)
      c.quadraticCurveTo(-9.6, -7.6, 0, -8)
      c.quadraticCurveTo(9.6, -7.6, 10, 4.8)
      c.quadraticCurveTo(0, 8.6, -10, 4.8)
    }, '#f6d696', '#a86a34')
    // plaited rim
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI + (k / 12) * Math.PI
      const x = Math.cos(a) * 9.5
      const y = 3.6 + Math.sin(a) * 11
      ell(c, x, y, 1.5, 1.2, k % 2 ? '#fbe4b0' : '#eec07a', '#a86a34', a)
    }
    if (!halo) {
      for (const [x, h] of [[-4.6, 5.4], [0, 7.6], [4.6, 5.4]] as const) {
        line(c, [x, 4.6, x * 0.94, 4.6 - h], 0.6, '#b87a3c', false)
        for (let k = 0; k < 4; k++) {
          const y = 3.8 - k * h * 0.24
          line(c, [x - 1.7, y - 1.5, x, y, x + 1.7, y - 1.5], 0.65, '#b87a3c', false)
        }
      }
      lit(c, -5, -3.4, 2.2, 1.1, 'rgba(255,255,240,0.6)')
    }
    c.restore()
  },
  // Xi'an: a roujiamo, crisp round flatbread with its toasted spiral, slow-cooked filling and green coriander spilling from the cut, in paper
  sian: (c) => {
    c.save()
    c.scale(0.66, 0.66)
    c.rotate(-0.1)
    dab(c, 0, 10, 8.8, 1.5, 'rgba(60,30,30,0.3)')
    // lower half, filling, upper half
    shape(c, () => {
      c.moveTo(-9.8, 1.6)
      c.quadraticCurveTo(0, 5, 9.8, 1.6)
      c.quadraticCurveTo(9.4, 7.6, 0, 8)
      c.quadraticCurveTo(-9.4, 7.6, -9.8, 1.6)
    }, '#e8b468', '#8a4a24')
    for (const [x, y, r, k] of [[-7.4, 1.6, 2.2, 0], [-4, 2.8, 2.4, 1], [-0.4, 2.4, 2.5, 0], [3.4, 2.9, 2.4, 1], [7, 1.8, 2.2, 0]] as const) ell(c, x, y, r, r * 0.8, k ? '#a8563a' : '#8a3c2e', '#4a1a1a')
    for (const [x, y] of [[-6, 3], [-1.8, 4], [1.6, 3.6], [5.4, 3.2], [8.4, 2.4]] as const) line(c, [x - 1, y - 0.6, x, y, x + 1.1, y - 0.8], 1, '#5aa04a', false)
    shape(c, () => {
      c.moveTo(-10.2, 0.8)
      c.quadraticCurveTo(-10, -8, 0, -8.4)
      c.quadraticCurveTo(10, -8, 10.2, 0.8)
      c.quadraticCurveTo(0, 3.4, -10.2, 0.8)
    }, '#f4cc84', '#8a4a24')
    // toasted spiral, tiger-skin freckles
    if (!halo) {
      const p: number[] = []
      for (let k = 0; k < 26; k++) {
        const a = k * 0.42
        const r = 0.6 + k * 0.29
        p.push(Math.cos(a) * r, -3.2 + Math.sin(a) * r * 0.5)
      }
      line(c, p, 0.95, '#c07a38', false)
      for (const [x, y] of [[-7.6, -2], [-5.4, -5.6], [6.4, -4.8], [8, -1.4], [2.8, -7]] as const) dab(c, x, y, 0.9, 0.5, '#c88844')
      lit(c, -4.6, -5.8, 2.4, 0.9, 'rgba(255,252,230,0.65)')
    }
    // paper pocket with a red seal
    poly(c, [-9.6, 5, 0, 6.6, 9.6, 5, 7.2, 10.4, -7.2, 10.4], '#fbf2e0', '#b49a84')
    line(c, [-8.6, 6.2, 0, 7.6, 8.6, 6.2], 0.5, 'rgba(160,130,110,0.6)', false)
    ell(c, 0, 8.8, 1.5, 1.1, '#d8403a')
    c.restore()
  },
  // Kanazawa: a Kaga temari: silk threads wound over a ball into a sixteen-petal star, a gilt belt line, a tassel
  kanazawa: (c) => {
    c.save()
    c.scale(0.66, 0.66)
    dab(c, 0, 10.2, 7.4, 1.4, 'rgba(40,40,60,0.28)')
    line(c, [6, 6.4, 9, 8.4, 9.4, 10.4], 1.1, '#e0ae3c', false)
    for (const k of [-0.8, 0, 0.8]) line(c, [9.4, 10, 9.4 + k, 12.2], 0.7, '#d8485a', false)
    ell(c, 0, 0, 9.8, 9.7, '#2e5a7c', '#122c44')
    if (!halo) {
      c.save()
      c.beginPath()
      c.ellipse(0, 0, 9.6, 9.5, 0, 0, TAU)
      c.clip()
      const cols = ['#f6ead2', '#e8566a', '#f2b83e', '#6cc0a8']
      // the star faces the light; the belt and the next star turn away round the ball
      for (const o of [-1.1, 0, 1.1]) line(c, [-7 + o, 8.6 + o, 2 + o, 6.6 + o, 7.4 + o, 1.4 + o, 9.4 + o, -6 + o], 0.7, o ? '#e8566a' : '#f2cc6a', false)
      c.translate(-1.9, -1.9)
      c.scale(0.84, 0.84)
      // nested kite stitches, outside in
      for (let j = 0; j < 4; j++) {
        const r = 8.8 - j * 1.9
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4 + 0.2
          const q = Math.PI / 8
          line(c, [Math.cos(a - q) * r * 0.46, Math.sin(a - q) * r * 0.46, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + q) * r * 0.46, Math.sin(a + q) * r * 0.46], 1.25, cols[j], false)
        }
      }
      ell(c, 0, 0, 1.5, 1.5, '#f2b83e')
      c.scale(1 / 0.84, 1 / 0.84)
      c.translate(1.9, 1.9)
      for (const [d, r] of [[1.6, 9.3], [3.4, 9.6]] as const) {
        c.fillStyle = 'rgba(16,16,56,0.2)'
        c.beginPath()
        c.ellipse(0, 0, 10, 10, 0, 0, TAU)
        c.ellipse(-d, -d, r, r, 0, 0, TAU, true)
        c.fill()
      }
      c.restore()
      lit(c, -4.4, -5.4, 2.2, 1.3, 'rgba(255,255,255,0.55)')
    }
    c.restore()
  },
  // Dunhuang: an empty thin-walled jade cup, dark green with cloudy veins, moonlight showing through its rim
  dunhuang: (c) => {
    c.save()
    c.scale(0.66, 0.66)
    dab(c, 0, 10.6, 6.6, 1.3, 'rgba(20,20,50,0.32)')
    ell(c, 0, 9.4, 5.6, 1.7, '#3a8c70', '#10382e')
    poly(c, [-1.5, 3.6, 1.5, 3.6, 1.8, 9, -1.8, 9], '#4aa484', '#10382e')
    ell(c, 0, 6, 2.2, 1, '#6cc4a0', '#10382e')
    shape(c, () => {
      c.moveTo(-7.8, -8.6)
      c.quadraticCurveTo(-7.8, 2.6, -1.8, 4.4)
      c.lineTo(1.8, 4.4)
      c.quadraticCurveTo(7.8, 2.6, 7.8, -8.6)
    }, '#4aa484', '#10382e')
    if (!halo) {
      // veins and the light inside the stone
      dab(c, -2.4, -2.4, 3.4, 4.6, 'rgba(170,240,196,0.42)')
      line(c, [-6.4, -4, -3, -1.6, -1, 1.6, 0.6, 3.6], 0.9, 'rgba(20,70,58,0.55)', false)
      line(c, [6.6, -5.4, 3.6, -2.6, 3, 0.6], 1.1, 'rgba(20,70,58,0.5)', false)
      line(c, [1.4, -6, 0, -3.4, 1.4, -1], 0.7, 'rgba(220,255,226,0.6)', false)
      for (const [x, y] of [[4.8, -1], [-5, -6], [2, 1.6]] as const) dab(c, x, y, 0.8, 0.6, 'rgba(16,56,46,0.5)')
    }
    ell(c, 0, -8.6, 7.8, 2.1, '#a8ecc4', '#1c5644')
    ell(c, 0, -8.3, 6.3, 1.4, '#2c7a60', '#10382e')
    dab(c, 1.4, -7.8, 3.6, 0.6, '#7ad0a8')
    if (!halo) lit(c, -5.4, -3.6, 0.9, 2.9, 'rgba(255,255,255,0.75)')
    c.restore()
  },
  // Naples: a sfogliatella, a fan of crisp golden leaves curling out of one corner, dusted with sugar, ricotta peeping out
  napoli: (c) => {
    c.save()
    c.scale(0.66, 0.66)
    dab(c, 0.4, 8.6, 9.6, 1.6, 'rgba(60,30,30,0.28)')
    ell(c, -7.4, 5, 3.4, 2.5, '#fff4dc', '#c8a878', -0.4)
    shape(
      c,
      () => {
        c.moveTo(-10.4, 5.4)
        c.bezierCurveTo(-11.4, -1.4, -6.4, -9.4, 1.4, -10.2)
        c.bezierCurveTo(7.8, -10.4, 11.6, -5, 10.6, -0.4)
        c.bezierCurveTo(9.4, 4.6, 3, 8.4, -3, 8.4)
        c.bezierCurveTo(-7, 8.4, -9.8, 7.8, -10.4, 5.4)
      },
      '#e8a648',
      '#8a4a1c',
    )
    if (!halo) {
      // leaves fan out of the lower left corner; each has a dark fold and a lit lip
      for (let k = 0; k < 6; k++) {
        const a = -1.36 + k * 0.24
        const r = 16.6 + Math.sin(k * 0.62) * 2.6
        const ex = -9.4 + Math.cos(a) * r
        const ey = 6.6 + Math.sin(a) * r * 0.86
        const mx = -9.4 + Math.cos(a - 0.2) * r * 0.55
        const my = 6.6 + Math.sin(a - 0.2) * r * 0.5
        line(c, [-8.6, 5.8, mx, my, ex * 0.93, ey * 0.9], 1, '#a45c22', false)
        line(c, [-8.4, 6.5, mx + 0.5, my + 0.9, ex * 0.9 + 0.2, ey * 0.88 + 1], 0.75, '#ffd98a', false)
      }
      for (const [x, y, r] of [[-3.6, -4, 1.7], [0.6, -6.6, 1.5], [4.6, -4.8, 1.5], [1.4, -2.4, 1.3], [-5.4, 0.2, 1.1], [6.8, -1.2, 1.1]] as const) dab(c, x, y, r, r * 0.62, 'rgba(255,252,244,0.86)')
      dab(c, -8.2, 4.6, 1, 0.7, '#f0a040')
    }
    c.restore()
  },
  // Dublin: a round of soda bread, crusty and floured, a deep cross splitting it into four farls, butter melting on one
  dublin: (c) => {
    c.save()
    c.scale(0.66, 0.66)
    dab(c, 0.4, 8.4, 10, 1.7, 'rgba(50,34,30,0.28)')
    poly(c, [-11, 5.8, -8, 9, 8, 9, 11, 5.8, 9.6, 3, -9.6, 3], '#4a9a72', '#1e4a3a')
    for (const x of [-7, -2.4, 2.4, 7]) line(c, [x, 3.6, x * 1.04, 8.6], 0.7, 'rgba(244,250,232,0.7)', false)
    ell(c, 0, -0.4, 10.4, 8.2, '#c8843e', '#6a3818')
    if (!halo) {
      dab(c, -0.6, -1.6, 8.6, 6.2, '#e0a45a')
      for (const s of [[-7.4, -2.6, 7, -0.6], [-1.4, -7.6, 1, 5.8]] as const) {
        line(c, s as unknown as number[], 3, '#8a4e22', false)
        line(c, s as unknown as number[], 1.9, '#fbe4b4', false)
      }
      for (const [x, y, r] of [[-4.6, -5, 1.6], [4.2, -4.8, 1.9], [-4.8, 1.8, 1.5], [5.2, 2.4, 1.3], [-7, -1, 0.9]] as const) dab(c, x, y, r, r * 0.6, 'rgba(255,250,236,0.72)')
      for (const [x, y] of [[-6.6, 2.6], [-3, 4], [3.6, 4.4], [6.6, -2], [2.6, -6.4], [-3.4, -6.6]] as const) dab(c, x, y, 0.55, 0.4, '#8a4e22')
      poly(c, [2.4, -4.4, 6, -4.8, 6.6, -2.4, 3, -1.9], '#ffe26a', '#d8a83a')
      lit(c, -4.6, -6, 2.6, 0.8, 'rgba(255,250,226,0.6)')
    }
    c.restore()
  },
  // Valencia: a wide paella pan with red-tipped handles, saffron rice, flat green beans, white beans, a rosemary sprig, lemon
  valensiya: (c) => {
    c.save()
    c.scale(0.54, 0.54)
    dab(c, 0.4, 8.2, 10.6, 1.8, 'rgba(50,30,30,0.3)')
    for (const s of [-1, 1]) {
      line(c, [s * 10, -1.6, s * 13, -2.4, s * 13.2, 1.4, s * 10, 1.6], 1.6, '#4a4650')
      line(c, [s * 13, -2, s * 13.2, 1.2], 1.9, '#d8382e')
    }
    ell(c, 0, 1.6, 11, 7, '#6a6872', '#2c2834')
    ell(c, 0, -0.2, 11, 7, '#9a98a4', '#44404e')
    ell(c, 0, 0, 9.6, 5.8, '#f8b83a', '#b86a1c')
    if (!halo) {
      dab(c, -1.6, -1.2, 7, 3.8, '#ffd45e')
      for (let k = 0; k < 26; k++) {
        const a = k * 2.4
        const q = Math.sqrt((k + 0.5) / 26)
        dab(c, Math.cos(a) * 8.4 * q, Math.sin(a) * 4.8 * q, 0.75, 0.42, k % 3 ? '#fff0b0' : '#e8942c')
      }
      for (const p of [[-6.4, -1.8, -3, -3.2], [-5, 2.2, -1.6, 1], [2.4, -3.8, 5.8, -2.6], [2.6, 3.4, 6, 2]] as const) line(c, p as unknown as number[], 1.5, '#4e9a3e')
      for (const [x, y] of [[-1, -2.4], [0.8, 2.2], [4.6, -0.2], [-7, 0.6], [-3.4, 3.6]] as const) ell(c, x, y, 1.15, 0.8, '#fff6e0', '#c8b088')
      line(c, [-3.2, -0.6, 0, 0.2, 2.4, -0.8], 1.3, '#d8382e', false)
      line(c, [0.6, -5, 2, -0.8], 0.6, '#3e7a4a', false)
      for (const k of [0.2, 0.5, 0.8]) line(c, [0.6 + 1.4 * k - 1, -5 + 4.2 * k - 0.4, 0.6 + 1.4 * k + 1, -5 + 4.2 * k + 0.2], 0.5, '#5a9a58', false)
      poly(c, [6.2, 0.4, 9.4, -1.2, 9, 2.6], '#ffe24a', '#c8942a')
      lit(c, -6, -5, 3, 0.7, 'rgba(255,255,255,0.7)')
    }
    c.restore()
  },
  // Los Angeles: a folded street taco: toasted corn shell, frilly lettuce, beef, tomato, crumbled cheese, a wedge of lime beside it
  losangeles: (c) => {
    c.save()
    c.scale(0.62, 0.62)
    dab(c, 0.4, 7.8, 10.6, 1.7, 'rgba(60,30,30,0.28)')
    puff(c, 0.6, -2.4, 8, 4.6, 11, 2.2, '#7cc04a', '#2e6a2c')
    for (const [x, y] of [[-6, -4.4], [-2.4, -7], [1.8, -7.4], [6, -5.4]] as const) ell(c, x, y, 2.5, 1.9, '#8a4a2c', '#4a2018')
    for (const [x, y] of [[-4.2, -7], [3.8, -7.6], [8, -3.6]] as const) poly(c, [x - 1.6, y + 1, x - 1, y - 1.4, x + 1.5, y - 1.1, x + 1.4, y + 1.3], '#f0503a', '#8a1c1c')
    shape(
      c,
      () => {
        c.moveTo(-11, 6.4)
        c.bezierCurveTo(-11, -2.4, -5.8, -5.8, 0, -5.8)
        c.bezierCurveTo(6, -5.8, 11, -2.2, 11, 6.4)
        c.quadraticCurveTo(0, 9.4, -11, 6.4)
      },
      '#f6c050',
      '#a8601c',
    )
    if (!halo) {
      line(c, [-9.4, 3, -7.4, -1.2, -3.6, -4, 0, -4.6], 0.9, '#ffe8a4', false)
      for (const [x, y, r] of [[-5, 1.4, 1.2], [0.6, -1, 1.4], [5.6, 2.2, 1.2], [-1.6, 4.8, 1], [3.6, 5.4, 0.8], [7.6, 4.8, 0.7], [-7.6, 4.8, 0.7]] as const) dab(c, x, y, r, r * 0.7, 'rgba(184,100,34,0.5)')
      for (const [x, y] of [[-6.6, -5.6], [-0.4, -8.4], [5.4, -7.6], [2.4, -5.8], [-3.2, -5.4]] as const) line(c, [x, y, x + 1.3, y + 0.8], 0.8, '#fffaf0', false)
    }
    poly(c, [6.4, 8.4, 13, 6.6, 11.6, 2.4], '#a8dc50', '#3e7a24')
    line(c, [7.8, 7.8, 11.6, 6.2, 11.2, 3.8], 0.7, '#f4ffc8', false)
    c.restore()
  },
  // Panama: raspao, a paper cone of shaved ice in three syrups, condensed milk running down, a straw spoon
  panama: (c) => {
    c.save()
    c.translate(0, 0.9)
    c.scale(0.49, 0.49)
    line(c, [4.6, -7, 8, -14.4], 1.5, '#38a8d8')
    ell(c, 8.4, -14.8, 1.3, 1.8, '#38a8d8', '#1a5a80', 0.4)
    poly(c, [-7.4, -0.6, 7.4, -0.6, 1.2, 13, -1.2, 13], '#fff6e4', '#c8a488')
    if (!halo) {
      for (const k of [-5, -1.7, 1.7, 5]) line(c, [k, 0, k * 0.2, 12], 1.1, k > 0 ? '#f0644a' : '#38a8a0', false)
      line(c, [-6.6, 1.2, 6.6, 1.2], 0.8, 'rgba(120,70,60,0.35)', false)
    }
    shape(
      c,
      () => {
        c.moveTo(-9, -0.8)
        c.bezierCurveTo(-11.4, -7.6, -5.4, -13, 0, -13)
        c.bezierCurveTo(5.8, -13, 11.2, -7.6, 9, -0.8)
        c.quadraticCurveTo(0, 2.6, -9, -0.8)
      },
      '#fdf8f4',
      '#a8a0c0',
    )
    if (!halo) {
      c.save()
      c.beginPath()
      c.moveTo(-9, -0.8)
      c.bezierCurveTo(-11.4, -7.6, -5.4, -13, 0, -13)
      c.bezierCurveTo(5.8, -13, 11.2, -7.6, 9, -0.8)
      c.quadraticCurveTo(0, 2.6, -9, -0.8)
      c.clip()
      dab(c, -6.4, -4, 5, 7.4, '#f0405a')
      dab(c, 1, -5, 4.6, 8, '#ffb42e')
      dab(c, 7.6, -4, 4, 7.4, '#3cbc7a')
      dab(c, -5.6, -8.4, 4, 2.6, '#ff8a9a')
      dab(c, 1, -10.4, 3.4, 2, '#ffd87a')
      for (let k = 0; k < 14; k++) dab(c, -8 + ((k * 37) % 17), -11 + ((k * 23) % 11), 0.7, 0.5, 'rgba(255,255,255,0.75)')
      c.restore()
      shape(
        c,
        () => {
          c.moveTo(-4.6, -11)
          c.quadraticCurveTo(0, -14.4, 4.8, -11)
          c.quadraticCurveTo(5.6, -8.4, 4.4, -6.6)
          c.quadraticCurveTo(3.2, -8.6, 2, -8)
          c.quadraticCurveTo(1.4, -4.4, 0.2, -4.4)
          c.quadraticCurveTo(-1, -5, -1.4, -8.2)
          c.quadraticCurveTo(-3, -8.6, -3.8, -6.8)
          c.quadraticCurveTo(-5.4, -8.6, -4.6, -11)
        },
        '#fffaf0',
        '#c8b8a8',
      )
      lit(c, -3, -11.4, 1.6, 0.6)
    }
    c.restore()
  },
  // Montreal: a hand-rolled bagel from the wood oven: thin, honey-dark, a big uneven hole, white sesame all over
  montreal: (c) => {
    c.save()
    c.scale(0.64, 0.64)
    dab(c, 0.4, 8.2, 9.6, 1.6, 'rgba(50,34,30,0.28)')
    c.lineCap = 'round'
    const loop = (rx: number, ry: number, w: number, col: string) => {
      c.beginPath()
      c.ellipse(0, -0.4, rx, ry, -0.16, 0, TAU)
      c.lineWidth = w
      c.strokeStyle = halo ? (haloDark ? HALO_DARK : HALO) : col
      c.stroke()
    }
    loop(7, 5.9, 6.6, '#5c2c14')
    if (!halo) {
      loop(7, 5.9, 5.4, '#c8782c')
      c.save()
      c.translate(-0.5 * lx, -0.8)
      loop(7, 5.9, 3, '#e8a04a')
      c.translate(-0.4 * lx, -0.5)
      loop(6.9, 5.8, 1, '#ffd48a')
      c.restore()
      for (let k = 0; k < 22; k++) {
        const a = k * 1.13
        const q = 1 + ((k * 7) % 5 - 2) * 0.09
        dab(c, Math.cos(a) * 7 * q, -0.4 + Math.sin(a) * 5.9 * q, 0.75, 0.42, k % 5 ? '#fff6dc' : '#f0d09a', a)
      }
    }
    c.restore()
  },
  // Chongqing: a bowl of peppery street noodles: blue-rimmed bowl, red oil, a lifted twist of noodles, greens, peanuts, chopsticks
  chongqing: (c) => {
    c.save()
    c.scale(0.6, 0.6)
    dab(c, 0.4, 9, 8, 1.5, 'rgba(50,24,26,0.3)')
    line(c, [2.4, -3, 10.4, -12.4], 1.2, '#c88a4c')
    line(c, [4.6, -2.4, 12.4, -10.6], 1.2, '#c88a4c')
    ell(c, 0, -2.4, 11, 4, '#fbf6ea', '#a4a4b4')
    ell(c, 0, -2.2, 9.4, 3, '#d8341e', '#7a1414')
    if (!halo) {
      for (let k = 0; k < 6; k++) line(c, [-6.4 + k * 1.1, -1.4, -5 + k * 1.2, -3.8 - (k % 2) * 0.8, -2.6 + k * 1.2, -4, -1 + k * 1.2, -1.2], 0.95, k % 2 ? '#ffe49a' : '#f4c460', false)
      for (const [x, y] of [[-7, -2.6], [6.8, -1.6], [2.4, -0.4], [-3.4, -0.2]] as const) dab(c, x, y, 0.9, 0.7, '#e8b87a')
      line(c, [5, -3.6, 7.6, -2.6], 1.5, '#5cae3e', false)
      line(c, [-6.6, -4, -4.6, -4.8], 1.3, '#5cae3e', false)
      dab(c, 4, -1.4, 1.2, 0.5, '#ff7a3a')
    }
    shape(
      c,
      () => {
        c.moveTo(-11, -2)
        c.quadraticCurveTo(0, 3, 11, -2)
        c.bezierCurveTo(10.4, 4.6, 6.4, 7.6, 4, 7.8)
        c.lineTo(3.8, 9)
        c.lineTo(-3.8, 9)
        c.lineTo(-4, 7.8)
        c.bezierCurveTo(-6.4, 7.6, -10.4, 4.6, -11, -2)
      },
      '#fbf6ea',
      '#a4a4b4',
    )
    if (!halo) {
      line(c, [-9.8, 0.6, -4, 2.6, 0, 3, 4, 2.6, 9.8, 0.6], 0.8, '#3a6cb8', false)
      for (const x of [-5.6, 0, 5.6]) dab(c, x, 5, 1, 1, '#3a6cb8')
      lit(c, -5.4, 4, 1.2, 1.8, 'rgba(255,255,255,0.8)')
    }
    c.restore()
  },
  // Yogyakarta: gudeg on a banana leaf: caramel-brown jackfruit, a round of rice, a tea-stained egg half, a red chilli
  yogyakarta: (c) => {
    c.save()
    c.scale(0.6, 0.6)
    dab(c, 0.4, 7.8, 11, 1.7, 'rgba(50,30,20,0.28)')
    shape(
      c,
      () => {
        c.moveTo(-13, 3)
        c.quadraticCurveTo(-6, -7, 3, -6.4)
        c.quadraticCurveTo(11, -5.6, 13, 1)
        c.quadraticCurveTo(7, 9, -2, 8.2)
        c.quadraticCurveTo(-10, 8, -13, 3)
      },
      '#4ea04a',
      '#1e5230',
    )
    if (!halo) {
      line(c, [-12, 3, 0, 1.4, 12.4, 1], 0.7, '#a8dc7a', false)
      for (const x of [-8, -4, 4, 8]) line(c, [x, 2, x - 2.6, 6.6], 0.4, '#8ac86a', false)
    }
    shape(
      c,
      () => {
        c.moveTo(-9.6, 3)
        c.bezierCurveTo(-9.6, -4, -7, -8.4, -3.4, -8.4)
        c.bezierCurveTo(0, -8.4, 1.6, -4, 1.6, 3)
        c.quadraticCurveTo(-4, 5.4, -9.6, 3)
      },
      '#fffaf0',
      '#c4b8b0',
    )
    for (const [x, y, r] of [[2.6, 1.4, 3], [6.6, 0.6, 3], [4.6, -2, 2.8], [8.6, 3, 2.2], [3.8, 4, 2.4]] as const) ell(c, x, y, r, r * 0.8, '#a05a2a', '#4e2212')
    if (!halo) {
      for (const [x, y] of [[-6, -4], [-3.4, -6], [-1.6, -2.6], [-5, -0.6], [-2.6, 1.4], [-7.4, 1]] as const) dab(c, x, y, 0.7, 0.35, '#e4dcd0')
      for (const [x, y] of [[2, 0.4], [6, -0.6], [4, -3.2], [3.4, 3.2]] as const) line(c, [x - 1.2, y + 0.4, x + 1, y - 0.4], 0.8, '#d8904a', false)
    }
    ell(c, -3.4, 4.6, 3.2, 2.4, '#e0b07c', '#8a5a34', -0.2)
    dab(c, -3.4, 4.4, 2.5, 1.7, '#fff6e4')
    dab(c, -3.2, 4.4, 1.3, 1, '#ffb83a')
    line(c, [6.6, -4.4, 9, -6, 10.6, -5.2], 1.4, '#e8382a')
    line(c, [6.6, -4.4, 5.6, -4], 0.8, '#5a9a3c')
    c.restore()
  },
  // Tbilisi: two churchkhela on one string, walnuts dipped in dark grape and amber must, tapering like candles, a vine leaf at the knot
  tiflis: (c) => {
    c.save()
    c.translate(0, 0.9)
    c.scale(0.5, 0.5)
    line(c, [-4.4, -7.6, -1, -13, 0.4, -13.4, 2, -12.8, 5, -8], 0.9, '#f4e6cc')
    const candle = (x: number, y: number, a: number, col: string, sh: string, lt: string) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      shape(
        c,
        () => {
          c.moveTo(-1.6, -9)
          for (const [w, yy] of [[2.7, -6], [3.4, -2.4], [3.5, 1.4], [3.2, 5], [2.4, 8.4]] as const) {
            c.quadraticCurveTo(w + 1.1, yy - 1.8, w - 0.5, yy + 0.2)
          }
          c.quadraticCurveTo(1.6, 11.4, 0, 12)
          c.quadraticCurveTo(-1.6, 11.4, -1.9, 8.6)
          for (const [w, yy] of [[2.4, 8.4], [3.2, 5], [3.5, 1.4], [3.4, -2.4], [2.7, -6]] as const) {
            c.quadraticCurveTo(-w - 1.1, yy - 1.8, -w + 0.4, yy - 3.4)
          }
          c.quadraticCurveTo(-1.8, -9, -1.6, -9)
        },
        col,
        sh,
      )
      if (!halo) {
        for (const yy of [-4.8, -1.2, 2.4, 6]) {
          dab(c, 0.6, yy + 1.2, 2.2, 0.7, sh)
          dab(c, -1, yy - 0.8, 1.1, 0.9, lt)
        }
        for (const yy of [-3, 3.4]) dab(c, 1.4, yy, 0.5, 0.4, 'rgba(255,250,236,0.55)')
      }
      c.restore()
    }
    candle(5, 0.6, -0.2, '#e8962c', '#8a4414', '#ffd07a')
    candle(-4.4, 1.2, 0.16, '#7c2c44', '#3a0e24', '#c4687a')
    poly(c, [0.4, -14.6, 3, -16.4, 3.4, -14, 6, -13.6, 4, -11.6, 4.2, -9.6, 1.8, -10.8, 0, -9.8, 0.2, -12], '#6aa848', '#2e5a28')
    line(c, [0.6, -12.8, 3.8, -12.6], 0.45, 'rgba(230,255,200,0.7)', false)
    c.restore()
  },
  // Kuala Lumpur: nasi lemak: a cone of coconut rice on a folded banana leaf, half an egg, cucumber, peanuts and a spoon of dark sambal
  kualalumpur: (c) => {
    c.save()
    c.translate(0, 0.6)
    c.scale(0.58, 0.58)
    dab(c, 0.4, 8.4, 11, 1.7, 'rgba(30,40,30,0.28)')
    poly(c, [-13, 2, -4, -3.4, 5, -3.4, 13.4, 1.4, 7, 9, -7.4, 9], '#3e9a56', '#164a34')
    poly(c, [-13, 2, -9.4, 0.4, -4.6, 9, -7.4, 9], '#7cc47a', '#2e7a4a')
    shape(
      c,
      () => {
        c.moveTo(-7.4, 3.4)
        c.bezierCurveTo(-7, -4, -3.4, -11.6, -0.4, -12)
        c.bezierCurveTo(2.6, -11.6, 6, -4, 6.4, 3.4)
        c.quadraticCurveTo(-0.4, 6.4, -7.4, 3.4)
      },
      '#fffdf6',
      '#bcc4c8',
    )
    if (!halo) for (let k = 0; k < 12; k++) dab(c, -4 + ((k * 5.3) % 8), -8.4 + ((k * 3.7) % 10), 0.75, 0.36, k % 3 ? '#dfe4e0' : '#ffffff', k)
    shape(
      c,
      () => {
        c.moveTo(-2.6, -9.6)
        c.quadraticCurveTo(0, -13.4, 2.6, -9)
        c.quadraticCurveTo(4.2, -5.4, 2.4, -5.8)
        c.quadraticCurveTo(1.4, -3, 0, -5.4)
        c.quadraticCurveTo(-1.8, -3.8, -2.6, -6.4)
      },
      '#b82a22',
      '#5a0e18',
    )
    if (!halo) lit(c, -0.4, -9.4, 1, 0.7, 'rgba(255,170,130,0.8)')
    for (const x of [-9.4, -7.4]) ell(c, x, 4 + (x > -9 ? 1.2 : 0), 2.2, 2, '#c8ec9a', '#3e8a3c')
    ell(c, 7.6, 3.4, 3.4, 2.6, '#ffffff', '#b8b0b8', 0.2)
    dab(c, 7.8, 3.4, 1.7, 1.4, '#ffb42e')
    dab(c, 7.4, 2.9, 0.6, 0.4, '#ffe08a')
    for (const [x, y] of [[-3.4, 6.4], [-0.6, 7.4], [2.2, 6.6], [0.4, 5.4]] as const) ell(c, x, y, 1.3, 0.9, '#c8803e', '#6a3418')
    c.restore()
  },
  // Brunost: a caramel-brown block of cheese half out of its red wrapper, a shaving curling off the top under the cheese plane
  oslo: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    // side, front and top of the block
    poly(c, [4, 1.8, 11.4, -3, 11.4, 5.4, 4, 10.8], '#9c5a2c', '#4c2414')
    poly(c, [-11, -1.4, 4, 1.8, 4, 10.8, -11, 7.4], '#c8844a', '#6c3a1c')
    poly(c, [-11, -1.4, -3.4, -6, 11.4, -3, 4, 1.8], '#eab478', '#a4683a')
    if (!halo) {
      line(c, [-4.4, 1.6, 3, 3.2], 0.8, '#e4a868', false)
      for (const [x, y] of [[-2.6, 5], [1, 7.4], [-0.6, 3.8], [7.8, 3]] as const) dab(c, x, y, 0.6, 0.45, '#8c5028')
    }
    // the wrapper, folded back from the cut end
    poly(c, [-11, -1.4, -5.6, -0.3, -4.6, 2.4, -5.8, 5, -4.8, 8.8, -11, 7.4], '#e0383c', '#7c1020')
    poly(c, [-11, -1.4, -3.4, -6, 1.4, -5, -5.6, -0.3], '#f4645c', '#a81c2c')
    if (!halo) {
      line(c, [-9.6, 0.8, -6.4, 1.5], 1, '#ffe8dc', false)
      line(c, [-9.6, 5.2, -6.4, 5.9], 1, '#ffe8dc', false)
      dab(c, -8, 3.4, 1.3, 1.2, '#ffe8dc')
    }
    // cheese plane: steel blade with its slot, turned wooden handle
    line(c, [7.6, -8, 12, -13.4], 2.9, '#a4602e')
    line(c, [8, -8.8, 11.6, -13.2], 0.9, '#e4a868', false)
    poly(c, [0.6, -4, 3.4, -9, 8.4, -8.6, 7.8, -3.4, 4, -1.6], '#d8e0ec', '#7c889c')
    line(c, [2.4, -4.2, 6.6, -5], 0.9, '#5c687c', false)
    // the shaving that comes up through it
    if (!halo) {
      line(c, [3.4, -4.8, 1.4, -8, -1.8, -9.4, -4.4, -7.8, -3.6, -5.8, -1.6, -6.6], 2.3, '#8c5028', false)
      line(c, [3.4, -4.8, 1.4, -8, -1.8, -9.4, -4.4, -7.8, -3.6, -5.8, -1.6, -6.6], 1.4, '#f4c88c', false)
    }
    c.restore()
  },
  // Pastizzi: two diamond pastries of a hundred flaky leaves, one bitten open to show the ricotta
  valletta: (c) => {
    c.save()
    c.translate(0, 0.6)
    c.scale(0.56, 0.56)
    ell(c, 0, 8.4, 11.4, 2.2, '#4c8cc0', '#1c4470')
    dab(c, -1, 7.9, 8.8, 1.1, '#fdf4e0')
    const leaf = (x: number, y: number, a: number, s: number, open: boolean) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.scale(s, s)
      shape(
        c,
        () => {
          c.moveTo(-10, 0.6)
          c.quadraticCurveTo(-5.4, -5.6, 0, -6.4)
          c.quadraticCurveTo(5.4, -5.6, 10, 0.6)
          c.quadraticCurveTo(5.2, 6, 0, 6.6)
          c.quadraticCurveTo(-5.2, 6, -10, 0.6)
        },
        '#f0b454',
        '#9c5a20',
      )
      if (!halo) {
        for (const q of [-4.2, -2.4, 2.8, 4.6]) line(c, [-8 + Math.abs(q) * 0.9, 0.2 + q * 0.4, 0, q, 8 - Math.abs(q) * 0.9, 0.2 + q * 0.4], 0.6, q < 0 ? '#ffe4a4' : '#c47c30', false)
        for (const [dx, dy] of [[-6.6, -1.2], [6, 1.6], [2.4, -4.6]] as const) dab(c, dx, dy, 1.1, 0.6, '#c8803a')
      }
      if (open) {
        ell(c, 0.4, 0, 5, 1.9, '#fff8e8', '#c49450')
        if (!halo) for (const [dx, dy] of [[-2.4, 0], [0.6, 0.5], [2.8, -0.2]] as const) dab(c, dx, dy, 0.9, 0.55, '#f4dcae')
      } else line(c, [-6.6, 0.4, 0, 0.8, 6.6, 0.4], 1, '#b06c28', false)
      c.restore()
    }
    leaf(1.6, -4.4, 0.24, 0.86, false)
    leaf(-0.6, 3.2, -0.12, 1, true)
    c.restore()
  },
  // Onion braid from the onion market: golden, red and white bulbs plaited down a straw rope, dried flowers and a red ribbon at the top
  bern: (c) => {
    c.save()
    c.translate(0, 0.2)
    c.scale(0.56, 0.56)
    // hanging loop and the plaited straw
    line(c, [0, -8, -1.8, -11.4, 0, -14, 1.8, -11.4, 0, -8], 1.5, '#d8b464')
    line(c, [0, -9, 0, 8], 2.4, '#d8b464')
    const bulb = (x: number, y: number, r: number, a: number, col: string, sh: string, hi: string) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      shape(
        c,
        () => {
          c.moveTo(0, -r * 1.5)
          c.bezierCurveTo(r * 0.3, -r * 0.9, r * 1.12, -r * 0.8, r * 1.1, r * 0.1)
          c.bezierCurveTo(r * 1.06, r * 0.86, r * 0.4, r, 0, r * 1.02)
          c.bezierCurveTo(-r * 0.4, r, -r * 1.06, r * 0.86, -r * 1.1, r * 0.1)
          c.bezierCurveTo(-r * 1.12, -r * 0.8, -r * 0.3, -r * 0.9, 0, -r * 1.5)
        },
        col,
        sh,
      )
      if (!halo) {
        for (const s of [-1, 1]) line(c, [s * r * 0.16, -r * 0.9, s * r * 0.56, -r * 0.1, s * r * 0.3, r * 0.8], 0.55, sh, false)
        line(c, [-r * 0.66, -r * 0.34, -r * 0.76, r * 0.2], 0.95, hi, false)
        for (const d of [-0.7, 0, 0.7]) line(c, [d * 0.4, r * 0.98, d, r * 1.36], 0.45, '#f0e0b4', false)
      }
      c.restore()
    }
    const GOLD = ['#eca444', '#94541c', '#ffe0a0'] as const
    const REDS = ['#b84468', '#5c1838', '#f0a4b8'] as const
    const PALE = ['#f8eed4', '#b49c74', '#ffffff'] as const
    bulb(-4.6, -3.6, 3.7, 0.5, ...GOLD)
    bulb(4.8, -3.2, 3.7, -0.5, ...REDS)
    bulb(-5, 3, 3.9, 0.36, ...PALE)
    bulb(5, 3.4, 3.9, -0.36, ...GOLD)
    bulb(-3, 9, 3.6, 0.2, ...REDS)
    bulb(3.6, 9.4, 3.5, -0.2, ...PALE)
    bulb(0.2, 0.2, 3.4, 0, ...GOLD)
    // ribbon, then the flowers over its knot
    for (const s of [-1, 1]) poly(c, [0, -9.4, s * 5.4, -12.6, s * 6, -8.2], '#e0383c', '#7c1020')
    for (const [x, y, col, sh] of [[-2.2, -7.6, '#f8cc4c', '#a46c1c'], [2.4, -7.8, '#9478c8', '#4c3480'], [0, -9.8, '#fff4e0', '#b49c84']] as const) {
      for (let k = 0; k < 5; k++) dab(c, x + Math.cos(k * 1.257) * 1.35, y + Math.sin(k * 1.257) * 1.35, 1.05, 1.05, col)
      ell(c, x, y, 1.05, 1.05, col, sh)
    }
    c.restore()
  },
  // Spa wafers: a round thin wafer stamped with a spring under an arch, another leaning behind, hazelnut cream at the bite
  karlovyvary: (c) => {
    c.save()
    c.translate(0, 0.2)
    c.scale(0.56, 0.56)
    const disk = (x: number, y: number, r: number, stamp: boolean) => {
      ell(c, x + 0.7, y + 0.9, r, r, '#8c5230', '#4c2418')
      ell(c, x, y, r, r, '#f4cc88', '#b07838')
      if (halo) return
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2
        dab(c, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, 0.6, 0.6, '#cc9048')
      }
      c.strokeStyle = '#d09c54'
      c.lineWidth = 0.7
      c.beginPath()
      c.arc(x, y, r * 0.7, 0, Math.PI * 2)
      c.stroke()
      lit(c, x - r * 0.42, y - r * 0.5, r * 0.3, r * 0.16, 'rgba(255,248,220,0.8)')
      if (!stamp) return
      const D = '#b87c38'
      line(c, [x - 4, y + 4, x - 4, y - 1.2, x - 2.6, y - 3.8, x, y - 4.8, x + 2.6, y - 3.8, x + 4, y - 1.2, x + 4, y + 4], 1, D, false)
      line(c, [x - 5, y + 4.4, x + 5, y + 4.4], 1, D, false)
      line(c, [x, y + 4, x, y - 1.6], 1, D, false)
      for (const s of [-1, 1]) line(c, [x, y - 1.6, x + s * 1.5, y - 2, x + s * 2.2, y + 0.8], 0.8, D, false)
    }
    disk(3.6, -3.6, 8.2, false)
    disk(-1.8, 2, 9.4, true)
    // the bite: cream layer showing
    poly(c, [4.6, 8.6, 5, 6.2, 6.6, 6.4, 6.8, 4.6, 8.6, 4.8, 9.4, 9.6], '#8c5230')
    poly(c, [5.4, 8.8, 5.8, 7, 7.2, 7.2, 7.6, 5.6, 9.2, 6, 9.6, 9.8], '#5c3020')
    ell(c, -8, 9.6, 2.2, 2, '#c88448', '#6a3618', 0.3)
    dab(c, -8.4, 8.6, 1.2, 0.5, '#f0c890')
    c.restore()
  },
  // Majolica jar: white-glazed, a cobalt bird between ochre flowers, green rim and a domed lid
  guanajuato: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    for (const s of [-1, 1]) line(c, [s * 7, -5.4, s * 11.4, -4.6, s * 10.6, 0.8, s * 8.6, 2], 1.8, '#3c8c64')
    poly(c, [-5, 10.4, 5, 10.4, 6, 13, -6, 13], '#3c9c70', '#1c5040')
    shape(
      c,
      () => {
        c.moveTo(-5.4, -7.8)
        c.bezierCurveTo(-11.6, -4.4, -11, 5.8, -4.8, 11)
        c.quadraticCurveTo(0, 12.2, 4.8, 11)
        c.bezierCurveTo(11, 5.8, 11.6, -4.4, 5.4, -7.8)
      },
      '#fff8e8',
      '#a8a0b4',
    )
    poly(c, [-6.4, -9.8, 6.4, -9.8, 5.6, -7, -5.6, -7], '#3c9c70', '#1c5040')
    shape(
      c,
      () => {
        c.moveTo(-6, -9.8)
        c.quadraticCurveTo(-4.8, -13.4, 0, -13.6)
        c.quadraticCurveTo(4.8, -13.4, 6, -9.8)
      },
      '#fff4dc',
      '#a8a0b4',
    )
    ell(c, 0, -14.6, 1.7, 1.6, '#f0a83c', '#8c5020')
    if (!halo) {
      const BL = '#2c5cb4'
      line(c, [-4.6, -11, 4.6, -11], 1, '#f0a83c', false)
      line(c, [-8.6, -4.6, 0, -3.6, 8.6, -4.6], 0.9, BL, false)
      line(c, [-6.6, 8.4, 0, 9.4, 6.6, 8.4], 0.9, BL, false)
      // the bird
      dab(c, -0.4, 2.8, 3.6, 2.3, BL, -0.2)
      dab(c, 2.9, 0.4, 1.6, 1.5, BL)
      poly(c, [4.2, 0.1, 6, 0.7, 4.2, 1.1], '#f0a83c')
      line(c, [-3.4, 3.4, -6.6, 1.2], 1.3, BL, false)
      line(c, [-3.4, 4, -6.8, 3.6], 1.1, BL, false)
      dab(c, -0.6, 2.6, 1.7, 0.9, '#8cb8e8', -0.2)
      dab(c, 3.2, 0.1, 0.4, 0.4, '#fff8e8')
      for (const [x, y] of [[-6.4, 6.2], [6.4, 5], [-4.4, -1.4]] as const) {
        for (let k = 0; k < 5; k++) dab(c, x + Math.cos(k * 1.257) * 1.1, y + Math.sin(k * 1.257) * 1.1, 0.75, 0.75, '#f0a83c')
        dab(c, x, y, 0.6, 0.6, '#d8443c')
      }
      dab(c, -5.4, -3.2, 0.9, 1.7, 'rgba(255,255,255,0.9)', 0.4)
    }
    c.restore()
  },
  // Beaver Carving (Ushuaia): a chubby little beaver whittled from lenga wood, knife facets left showing, sitting up on a bark-edged slice
  ushuaia: (c) => {
    c.save()
    c.translate(0, 0.6)
    c.scale(0.56, 0.56)
    const W = '#c87c44'
    const D = '#6c3424'
    const L = '#f0b878'
    ell(c, 0, 10.6, 13, 3.4, '#8c5438', '#4c2824')
    ell(c, 0, 9.4, 12, 2.7, '#f0cc94', '#a86c44')
    // tail laid out to the left, cross-hatched with the knife
    ell(c, -9.4, 5.6, 6.6, 3.2, '#9c5838', D, -0.4)
    ell(c, 0, 3, 7.4, 7.4, W, D)
    ell(c, 0.8, 4.6, 4.6, 5, L, '#b87440')
    ell(c, -5.6, -9.6, 2, 2, W, D)
    ell(c, 5.6, -9.6, 2, 2, W, D)
    ell(c, 0, -5.4, 7.4, 6, W, D)
    if (!halo) {
      for (const [x, y] of [[-12.4, 6.4], [-9.8, 5], [-7.4, 4]] as const) {
        line(c, [x - 0.8, y - 1.6, x + 1.6, y + 1.4], 0.6, D, false)
        line(c, [x + 1.4, y - 2, x - 0.6, y + 1.8], 0.6, D, false)
      }
      for (const [x, y, q] of [[-4.6, -8, 0.6], [-5.6, 1.4, -0.4], [4.4, -8.4, 0.4], [-4, 6.4, 0.7]] as const) dab(c, x, y, 1.6, 0.6, '#f8cc94', -q)
      ell(c, 0, -2.6, 4.2, 2.6, L)
      dab(c, 0, -4.4, 1.7, 1.1, '#4c2828')
      for (const s of [-1, 1]) {
        dab(c, s * 3.6, -6.4, 1.15, 1.35, '#34202c')
        dab(c, s * 3.6 - 0.4, -6.9, 0.4, 0.45, '#ffffff')
        line(c, [s * 5.4, 0.6, s * 2, 3.2], 2, D)
        line(c, [s * 5.4, 0.6, s * 2, 3.2], 1.2, W, false)
        ell(c, s * 3.6, 9.6, 2.8, 1.3, '#9c5838', D)
      }
      poly(c, [-1.6, -1.4, 1.6, -1.4, 1.3, 1.6, -1.3, 1.6], '#fff8e4', '#a88c6c')
      line(c, [0, -1.2, 0, 1.4], 0.4, '#a88c6c', false)
      // the twig it holds
      line(c, [-5, 4.4, 5.4, 2], 1.3, '#8c9c5c')
      dab(c, 6.4, 1.2, 1.6, 0.8, '#e0683c', -0.5)
    }
    c.restore()
  },
  // Chorreador: the little wooden coffee stand, a cloth filter hanging from its arm, one drop falling into a painted enamel cup
  sanjose: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    poly(c, [-11.4, 9, 11.4, 9, 12.4, 12.4, -12.4, 12.4], '#c4743c', '#5c2c20')
    poly(c, [-9.6, 9.4, -9, -12, -5.6, -12, -5.8, 9.4], '#d8884a', '#6c3424')
    poly(c, [-10.6, -14.4, 9.6, -14.4, 9.6, -10.8, -10.6, -10.8], '#e49a58', '#6c3424')
    // the bag on its wire ring
    shape(
      c,
      () => {
        c.moveTo(-2.6, -9.6)
        c.quadraticCurveTo(-1.4, -1, 3, 1.8)
        c.quadraticCurveTo(7.4, -1, 8.6, -9.6)
      },
      '#fff4dc',
      '#b89474',
    )
    ell(c, 3, -9.6, 6.2, 1.9, '#8c8494', '#3c3448')
    // cup
    line(c, [7.4, 4.6, 10.4, 4.8, 9.8, 7.6, 7, 7.8], 1.5, '#e4483a')
    poly(c, [-1.6, 3.6, 7.8, 3.6, 7, 9.4, -0.8, 9.4], '#e4483a', '#7c1c24')
    if (!halo) {
      dab(c, 3, -9.5, 4.8, 1.1, '#5c3022')
      line(c, [0.4, -2.4, 3, -0.4, 5.6, -2.4], 2.2, '#b07850', false)
      dab(c, 3, 0.6, 1.4, 1.2, '#7c4630')
      dab(c, 3, 3, 0.8, 1.1, '#5c3022')
      dab(c, 3.1, 4.1, 3.8, 0.7, '#5c3022')
      for (let k = 0; k < 5; k++) dab(c, 3 + Math.cos(k * 1.257) * 1.3, 6.8 + Math.sin(k * 1.257) * 1.2, 0.8, 0.8, '#fff0c8')
      dab(c, 3, 6.8, 0.7, 0.7, '#f8c23e')
      line(c, [-8, -9, -7.8, 6], 0.8, 'rgba(255,232,190,0.7)', false)
      line(c, [-9, -13.5, 8, -13.5], 0.8, 'rgba(255,240,206,0.8)', false)
      for (const x of [-7.4, 0, 7.4]) dab(c, x, 10.8, 1.1, 0.7, x ? '#2c9c90' : '#f8c23e')
    }
    c.restore()
  },
  // Lotus Inlay Box: an eight-sided marble box, a pink stone lotus on the lid, a band of small flowers round the side
  agra: (c) => {
    c.save()
    c.translate(0, 0.6)
    c.scale(0.56, 0.56)
    poly(c, [-13, -1, 13, -1, 11.4, 9.6, 6, 12.4, -6, 12.4, -11.4, 9.6], '#f4eadc', '#9c8ca4')
    shape(
      c,
      () => {
        c.moveTo(-14, -1.6)
        c.lineTo(-8.4, -8.8)
        c.quadraticCurveTo(0, -11.4, 8.4, -8.8)
        c.lineTo(14, -1.6)
        c.quadraticCurveTo(0, 3, -14, -1.6)
      },
      '#fff8ea',
      '#a898ac',
    )
    if (!halo) {
      line(c, [-13.4, -0.8, -6, 1.2, 0, 1.6, 6, 1.2, 13.4, -0.8], 1.1, '#d8a040', false)
      line(c, [-10.8, 8.6, -5.8, 11, 5.8, 11, 10.8, 8.6], 0.8, '#d8a040', false)
      line(c, [-9.8, 6.4, -5, 4.6, 0, 7.4, 5, 4.6, 9.8, 6.4], 0.9, '#2c8c70', false)
      for (const [x, y, col] of [[-7.6, 4.4, '#cc4a34'], [0, 5.6, '#3464b0'], [7.6, 4.4, '#cc4a34']] as const) {
        for (let k = 0; k < 5; k++) dab(c, x + Math.cos(k * 1.257) * 1.4, y + Math.sin(k * 1.257) * 1.4, 0.95, 0.95, col)
        dab(c, x, y, 0.7, 0.7, '#ffe08c')
      }
      // the lotus, seen a little from above
      for (const [dx, r] of [[-5.4, -1.1], [5.4, 1.1], [-3, -0.6], [3, 0.6], [0, 0]] as const) dab(c, dx, -4.6 - (Math.abs(dx) < 1 ? 1.4 : Math.abs(dx) < 4 ? 0.8 : 0), 1.7, 3.2, Math.abs(dx) === 3 ? '#f8b0c4' : '#e86c90', r)
      dab(c, 0, -2.6, 2.2, 0.9, '#ffd45c')
      for (const s of [-1, 1]) dab(c, s * 7.6, -3, 2.4, 0.8, '#2c8c70', s * 0.3)
      dab(c, -8.4, -6.2, 1.8, 0.7, 'rgba(255,255,255,0.95)', -0.7)
    } else dab(c, 0, -8, 4, 3, '#e86c90')
    c.restore()
  },
  // Little Ice Lantern (Harbin): a hollow drum of clear ice, a candle standing in it, red berries frozen in the wall, a red cord to carry it by
  harbin: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    line(c, [-8, -7, -6, -13, 0, -15, 6, -13, 8, -7], 1.5, '#d8443c')
    shape(
      c,
      () => {
        c.moveTo(-9.4, -8)
        c.lineTo(9.4, -8)
        c.quadraticCurveTo(12, 1, 9.4, 10)
        c.quadraticCurveTo(0, 13.4, -9.4, 10)
        c.quadraticCurveTo(-12, 1, -9.4, -8)
      },
      '#a8dcf0',
      '#4c84b8',
    )
    if (!halo) {
      ell(c, 0, 1.6, 7.4, 8.4, '#ffd890')
      dab(c, 0, 1.4, 5, 6.4, '#ffecb4')
      poly(c, [-2, 9.4, -2, 3, 2, 3, 2, 9.4], '#fff6e4', '#d8a880')
      shape(
        c,
        () => {
          c.moveTo(0, -5.4)
          c.quadraticCurveTo(3.4, -0.6, 1.6, 1.8)
          c.quadraticCurveTo(0, 3, -1.6, 1.8)
          c.quadraticCurveTo(-3, -0.6, 0, -5.4)
        },
        '#ff9c3c',
        '#e0602c',
      )
      dab(c, 0, 0.4, 0.8, 1.6, '#fffbe0')
      // frozen twig of berries
      line(c, [-8.4, 8.4, -7.8, 1, -8.6, -4], 0.7, '#6c5054', false)
      for (const [x, y] of [[-7, -3.4], [-8.8, 0.6], [-6.8, 4], [7.4, 5.6], [8.4, 2.4]] as const) {
        dab(c, x, y, 1.35, 1.35, '#e0383c')
        dab(c, x - 0.4, y - 0.4, 0.4, 0.4, '#ffd0c8')
      }
      line(c, [6.4, -5.6, 7.6, 0], 1.3, 'rgba(255,255,255,0.8)', false)
      dab(c, 7.4, 8, 0.7, 0.7, 'rgba(255,255,255,0.8)')
    }
    ell(c, 0, -8, 9.6, 2.6, '#ecfaff', '#6ca4cc')
    ell(c, 0, -7.8, 6.6, 1.5, halo ? '#a8dcf0' : '#f8c878')
    ell(c, 0, 10.8, 9.8, 2, '#d4f0fa', '#5c94c4')
    c.restore()
  },
  // Khao Soi Bowl (Chiang Mai): golden curry in a rooster-blue bowl, a nest of crisp noodles, lime, red onion, coriander, chopsticks across
  chiangmai: (c) => {
    c.save()
    c.translate(0, 0.2)
    c.scale(0.56, 0.56)
    for (const d of [0, 2.6]) line(c, [3 + d, -5, 13.6 + d * 0.6, -14 + d * 0.8], 1.3, '#a8583c')
    shape(
      c,
      () => {
        c.moveTo(-13.4, -3)
        c.quadraticCurveTo(-12, 8.4, -5, 10.6)
        c.lineTo(5, 10.6)
        c.quadraticCurveTo(12, 8.4, 13.4, -3)
      },
      '#f8f4ea',
      '#8c94b4',
    )
    poly(c, [-5, 10, 5, 10, 4.4, 12.8, -4.4, 12.8], '#e4e4ec', '#8c94b4')
    ell(c, 0, -3, 13.6, 4.6, '#fffaf0', '#98a0bc')
    ell(c, 0, -2.6, 11.6, 3.5, '#f0a03c', '#b8602c')
    if (!halo) {
      line(c, [-12.2, 3, -6, 6, 0, 6.8, 6, 6, 12.2, 3], 1.1, '#3464b0', false)
      for (const x of [-7, 0, 7]) {
        for (const [dx, dy] of [[-1.3, 0], [1.3, 0], [0, -1.3], [0, 1.3]] as const) dab(c, x + dx, 2.4 + (x ? 0 : 1) + dy, 1, 1, '#3c74c0')
        dab(c, x, 2.4 + (x ? 0 : 1), 0.7, 0.7, '#f0b43c')
      }
      dab(c, -5, -1.4, 4, 1, '#ffc860')
      // the crisp nest
      for (let k = 0; k < 9; k++) {
        const x = -5 + k * 1.3
        line(c, [x - 2.6, -4 - (k % 3), x + 0.6, -8.4 - ((k * 2) % 4), x + 3, -4.4 - (k % 2)], 1, k % 2 ? '#e8b04c' : '#c8803c', false)
      }
      line(c, [-3, -8.4, 0.6, -10.6, 4, -8], 0.9, '#ffdc84', false)
      // lime wedge, onion, coriander
      ell(c, -8.8, -4, 2.6, 1.9, '#7cb83c', '#3c6c2c', -0.4)
      ell(c, -8.6, -4.3, 1.7, 1.1, '#e0f0a0', '#7cb83c', -0.4)
      for (const [x, y] of [[8.4, -3.8], [9.4, -2.4], [7, -2.4]] as const) dab(c, x, y, 1.1, 0.8, '#b83c70', 0.3)
      for (const [x, y] of [[-1.4, -9.8], [0.6, -11], [2.2, -9.6]] as const) dab(c, x, y, 1.25, 0.95, '#4c9c44', x)
      dab(c, -10.8, 1, 0.9, 2.2, 'rgba(255,255,255,0.9)', 0.2)
    }
    c.restore()
  },
  // Bougatsa (Thessaloniki): a square of crackling filo cut open on its custard, snowed with sugar and cinnamon, on a sheet of blue-striped paper
  selanik: (c) => {
    c.save()
    c.translate(0, 0.2)
    c.scale(0.56, 0.56)
    poly(c, [-14, 5, -4, -3, 14, 1, 6, 12], '#fbf6ec', '#8ca0c4')
    if (!halo) for (const u of [0.24, 0.5, 0.76]) line(c, [-14 + 10 * u, 5 - 8 * u, 6 + 8 * u, 12 - 11 * u], 1, '#5c8ccc', false)
    // side of layers, then the custard, then the lid
    poly(c, [-11.6, 1.6, 4, 7.4, 4, 2, -11.6, -4.4], '#f0b45c', '#8c4c2c')
    poly(c, [4, 7.4, 12.6, -0.4, 12.6, -5.6, 4, 2], '#d8903c', '#8c4c2c')
    if (!halo) {
      poly(c, [-11, 0, 3.6, 5.4, 3.6, 3, -11, -2.4], '#fff0a8')
      poly(c, [4.4, 5.2, 12.2, -1.8, 12.2, -4, 4.4, 3], '#fce08c')
      line(c, [-3, 3.6, -2.4, 6.6, -1.6, 8], 1.8, '#fff0a8', false)
    }
    poly(c, [-12.4, -5, -3, -11.6, 13.2, -6.4, 4, 2.6], '#fcc870', '#a85c2c')
    if (!halo) {
      line(c, [-10.6, -4.6, -2.6, -10, 2, -8.8], 1, '#fff0c0', false)
      for (const [x, y, d] of [[-4, -7.4, 3], [3, -5.6, 3.6], [-1, -3.8, 3], [7, -6, 2.6]] as const) line(c, [x - d, y + 0.4, x, y - 0.5, x + d, y + 0.8], 0.7, '#d8883c', false)
      for (const [x, y, rx, ry] of [[-3.4, -6.6, 4.4, 1.6], [3.4, -4.4, 4, 1.7], [4.6, -7, 3, 1]] as const) dab(c, x, y, rx, ry, 'rgba(255,255,255,0.88)', 0.24)
      for (const [x, y] of [[-6, -6.8], [-3, -7.4], [-1.6, -5.6], [1.4, -4.8], [3.4, -7], [5, -4.4], [6.8, -5.8], [2.4, -3]] as const) dab(c, x, y, 0.55, 0.45, '#a4582c')
    }
    c.restore()
  },
  // Džezva (Mostar): a hammered copper coffee pot with a long tin-lipped handle, a porcelain cup and a cube of Turkish delight beside it
  mostar: (c) => {
    c.save()
    c.translate(0, 0.2)
    c.scale(0.56, 0.56)
    line(c, [2, -6, 9, -11, 14, -13], 2.6, '#c87440')
    dab(c, 13.6, -12.9, 1.2, 1.2, '#f8c890')
    shape(
      c,
      () => {
        c.moveTo(-9.4, -8.6)
        c.bezierCurveTo(-6.4, -3.6, -12.4, 0.6, -11.8, 6)
        c.quadraticCurveTo(-11.4, 10.6, -7, 11)
        c.lineTo(1, 11)
        c.quadraticCurveTo(5.4, 10.6, 5.8, 6)
        c.bezierCurveTo(6.4, 0.6, 0.6, -3.6, 3.4, -8.6)
      },
      '#e08848',
      '#7c3428',
    )
    if (!halo) {
      dab(c, -8, 5, 1.5, 4, 'rgba(255,232,190,0.85)', 0.1)
      for (const [x, y] of [[-5, 1], [-1.4, 0.6], [2, 2.4], [-3.6, 4.4], [0.2, 5], [3.4, 6.4], [-4.8, 8], [-1, 8.6]] as const) dab(c, x, y, 1.15, 0.85, x + y > 3 ? '#b45c34' : '#f8b474')
      line(c, [-7.4, -2.4, -3, -1.4, 1.6, -2.4], 1, '#f8d090', false)
    }
    ell(c, -3, -8.8, 6.8, 2.5, '#ecd8cc', '#8c4c38')
    ell(c, -3, -8.4, 5.2, 1.6, '#6c3c30')
    if (!halo) {
      dab(c, -4.2, -8.7, 3, 0.8, '#d8a070')
      dab(c, -1, -8, 0.8, 0.4, '#f4d0a0')
      line(c, [-4.6, -12, -3.2, -13.6, -4.4, -15.4], 1, 'rgba(255,250,236,0.85)', false)
    }
    // fildžan and rahat lokum
    poly(c, [5.6, 5, 13.4, 5, 12, 11, 7, 11], '#fffaf0', '#8c9cb0')
    ell(c, 9.5, 5, 3.9, 1.3, '#fffaf0', '#8c9cb0')
    if (!halo) {
      ell(c, 9.5, 5.1, 2.9, 0.8, '#5c3430')
      line(c, [6.5, 8, 9.5, 8.7, 12.7, 8], 0.9, '#2c9c84', false)
    }
    poly(c, [-14, 8, -9.4, 7.4, -9, 11.6, -13.6, 12], '#f4a4b4', '#a85068')
    if (!halo) dab(c, -11.8, 8.4, 1.7, 0.7, '#fff4f4')
    c.restore()
  },
  // Bobbin Lace (Bruges): a round doily with a flower heart and scalloped picots, its last thread still on a wooden bobbin with glass beads
  brugge: (c) => {
    c.save()
    c.translate(-0.4, 0)
    c.scale(0.56, 0.56)
    const N = 12
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2
      ell(c, -1.6 + Math.cos(a) * 9.8, -1.6 + Math.sin(a) * 9.8, 2.9, 2.9, '#fffaf0', '#a490a8')
    }
    ell(c, -1.6, -1.6, 10.2, 10.2, '#fffaf0')
    if (!halo) {
      const HOLE = '#b094ac'
      for (let k = 0; k < N; k++) {
        const a = (k / N) * Math.PI * 2
        dab(c, -1.6 + Math.cos(a) * 10.4, -1.6 + Math.sin(a) * 10.4, 1.05, 1.05, HOLE)
        const b = a + Math.PI / N
        dab(c, -1.6 + Math.cos(b) * 7.6, -1.6 + Math.sin(b) * 7.6, 1.7, 0.95, HOLE, b)
      }
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2
        dab(c, -1.6 + Math.cos(a) * 4, -1.6 + Math.sin(a) * 4, 1.9, 1.05, '#c8acc0', a)
        const b = a + Math.PI / 6
        dab(c, -1.6 + Math.cos(b) * 4.7, -1.6 + Math.sin(b) * 4.7, 0.6, 0.6, HOLE)
      }
      ell(c, -1.6, -1.6, 1.4, 1.4, '#f4c85c')
      line(c, [-8.6, -6.6, -5.4, -9.4, -1.6, -10.2], 0.8, '#ffffff', false)
    }
    // the bobbin
    line(c, [6, 5, 7.4, 3.4, 8, 1.6], 0.8, '#fff4dc')
    c.translate(9.4, 6.6)
    c.rotate(-0.5)
    ell(c, 0, -6.6, 1.7, 1.3, '#a8643c', '#5c2c28')
    ell(c, 0, -3.2, 2.3, 2.8, '#fff0d4', '#a48c94')
    if (!halo) for (const y of [-4.4, -3, -1.8]) line(c, [-1.9, y + 0.3, 1.9, y - 0.3], 0.5, '#c8b0b0', false)
    ell(c, 0, 0.4, 1.9, 1, '#c88048', '#5c2c28')
    ell(c, 0, 4.2, 1.7, 3.6, '#b8703c', '#5c2c28')
    if (!halo) dab(c, -0.6, 3.6, 0.5, 2, '#f0bc84')
    for (const [x, col] of [[-1.7, '#d8485c'], [0, '#e0a83c'], [1.7, '#3c84a8']] as const) ell(c, x, 8.6 - Math.abs(x) * 0.3, 1, 1, col, '#5c2c38')
    c.restore()
  },
  // Mini Hammock: woven stripes slung between two little posts, long fringe under the belly
  merida: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    poly(c, [-13.4, 9.4, 13.4, 9.4, 14.2, 12.6, -14.2, 12.6], '#c08050', '#5c3024')
    for (const s of [-1, 1]) {
      poly(c, [s * 10.6, 9.6, s * 11.4, -12, s * 14, -12, s * 13.4, 9.6], '#d89860', '#6c3c28')
      ell(c, s * 12.7, -12.8, 2.1, 1.9, '#f0bc58', '#8c5828')
      line(c, [s * 12, -9.4, s * 7.4, -3], 1.5, '#fff0cc')
      line(c, [s * 12, -9.4, s * 8.4, -0.6], 1.2, '#fff0cc')
    }
    shape(
      c,
      () => {
        c.moveTo(-8.6, -4.6)
        c.quadraticCurveTo(0, 1.4, 8.6, -4.6)
        c.quadraticCurveTo(9.4, 1, 6, 4)
        c.quadraticCurveTo(0, 8.4, -6, 4)
        c.quadraticCurveTo(-9.4, 1, -8.6, -4.6)
      },
      '#f0508c',
      '#84244c',
    )
    if (!halo) {
      for (const [k, col] of [[0.24, '#fcc844'], [0.46, '#34b4ac'], [0.68, '#fff0cc'], [0.88, '#f88444']] as const) {
        c.beginPath()
        c.moveTo(-8.6 + k * 1.6, -4.6 + k * 7.6)
        c.quadraticCurveTo(0, 1.4 + k * 6, 8.6 - k * 1.6, -4.6 + k * 7.6)
        c.strokeStyle = col
        c.lineWidth = 1.35
        c.stroke()
      }
      for (let k = 0; k < 9; k++) {
        const x = -5.6 + k * 1.4
        const y = 6 - (x * x) / 17
        line(c, [x, y, x * 1.04, y + 2.4], 0.7, k % 2 ? '#fcc844' : '#fff0cc', false)
      }
      dab(c, -4.4, -0.9, 2, 0.6, 'rgba(255,246,220,0.6)', 0.4)
      for (const x of [-8, 0, 8]) dab(c, x, 11, 1.2, 0.8, x ? '#34b4ac' : '#fcc844')
    }
    c.restore()
  },
  // Golden Raft: a flat disc-edged raft, a tall chief under a fan of gold, four small rowers
  bogota: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    const G = '#fcc83c'
    const SH = '#985018'
    // fan behind the chief
    for (const a of [-1.15, -0.76, -0.38, 0, 0.38, 0.76, 1.15]) {
      line(c, [0, -2, Math.sin(a) * 9.4, -2 - Math.cos(a) * 11], 1.5, G)
      ell(c, Math.sin(a) * 10.4, -2 - Math.cos(a) * 12.2, 1.7, 1.7, '#ffe27c', SH)
    }
    // rowers with their poles
    for (const [x, h] of [[-10.4, 0], [-6.2, 1], [6.2, 1], [10.4, 0]] as const) {
      line(c, [x + (x < 0 ? -1.8 : 1.8), -4.4, x + (x < 0 ? -2.6 : 2.6), 9], 0.9, '#ffe27c')
      poly(c, [x - 1.7, 7.6, x - 1.4, 2 + h, x + 1.4, 2 + h, x + 1.7, 7.6], G, SH)
      ell(c, x, 0.4 + h, 1.7, 1.7, '#ffe27c', SH)
    }
    // the chief
    poly(c, [-3.4, 7.8, -2.6, -2.6, 2.6, -2.6, 3.4, 7.8], G, SH)
    ell(c, 0, -5.2, 3.4, 3.2, '#ffdc68', SH)
    poly(c, [-3.6, -6.6, -2.4, -10.4, 0, -8.6, 2.4, -10.4, 3.6, -6.6], '#ffe99a', SH)
    // log deck, bound at both ends
    shape(
      c,
      () => {
        c.moveTo(-14.4, 7)
        c.lineTo(14.4, 7)
        c.quadraticCurveTo(15.4, 9.6, 12, 12.4)
        c.lineTo(-12, 12.4)
        c.quadraticCurveTo(-15.4, 9.6, -14.4, 7)
      },
      '#f4b430',
      SH,
    )
    if (!halo) {
      line(c, [-13.4, 9.6, 13.4, 9.6], 0.7, SH, false)
      line(c, [-13.6, 7.7, 12, 7.7], 0.8, '#fff2b4', false)
      for (let k = 0; k < 8; k++) dab(c, -10.5 + k * 3, 11, 0.85, 0.7, '#c87820')
      for (const s of [-1, 1]) {
        dab(c, s * 1.3, -5.4, 0.55, 0.7, '#6c3414')
        ell(c, s * 3.7, -3.6, 0.9, 1.2, '#38a88c', '#1c5c50')
      }
      line(c, [-1, -3.4, 1, -3.4], 0.6, '#6c3414', false)
      dab(c, 0, 0.6, 1.5, 1.5, '#38a88c')
      dab(c, -0.4, 0.2, 0.5, 0.5, '#c8f8e0')
      dab(c, -1.4, -6.2, 0.9, 0.6, '#fff6cc')
    }
    c.restore()
  },
  // Chile Ristra: red pods tied in a long bunch under a corn-husk bow
  albuquerque: (c) => {
    c.save()
    c.translate(0, 0.2)
    c.scale(0.56, 0.56)
    line(c, [0, -14.4, 0, -8], 1.5, '#d8a45c')
    // pods: back row darker, front row bright, all hanging outward from the cord
    const pod = (x: number, y: number, a: number, n: number, col: string) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      shape(
        c,
        () => {
          c.moveTo(-1.6, -0.6)
          c.quadraticCurveTo(-2.4, n * 0.5, 0.4, n)
          c.quadraticCurveTo(2.7, n * 0.4, 1.6, -0.6)
        },
        col,
        '#7c1828',
      )
      if (!halo) line(c, [-0.7, 1, -0.7, n * 0.52], 0.75, 'rgba(255,196,160,0.85)', false)
      c.restore()
    }
    for (let j = 0; j < 5; j++) for (const s of [-1, 1]) pod(s * 0.8, -8 + j * 3.7, -s * (1.12 - j * 0.16), 8.2 - j * 0.35, '#c42c34')
    for (let j = 0; j < 5; j++) for (const s of [-1, 1]) pod(s * 0.6, -6.8 + j * 3.7, -s * (0.52 - j * 0.07), 7 - j * 0.25, j % 2 ? '#ec4438' : '#f4583c')
    pod(0, 7.6, 0, 6.8, '#f4583c')
    // husk bow
    for (const s of [-1, 1]) {
      poly(c, [0, -9.4, s * 6.4, -13.6, s * 8.6, -10.6, s * 6.6, -7.4], '#f4dc98', '#987038')
      if (!halo) line(c, [s * 1.4, -9.6, s * 6.8, -10.8], 0.6, '#c09c5c', false)
    }
    ell(c, 0, -9.5, 2.2, 2, '#fcecb8', '#987038')
    c.restore()
  },
  // painted wooden archery target of Paro: a tall white board, rainbow rings, silk scarves tied to its top
  paro: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    for (const [s, k] of [[-1, '#f0b43c'], [1, '#3c88cc']] as const) {
      poly(c, [s * 6.4, -11, s * 13.6, -8.6, s * 11.4, -3.4, s * 14.4, 2.4, s * 9.4, 0.4, s * 6.8, -5], k, '#5c3454')
      line(c, [s * 8, -8.6, s * 11, -6.4, s * 10.4, -1.4], 0.8, '#fff4d0', false)
    }
    shape(
      c,
      () => {
        c.moveTo(-8, 13.6)
        c.lineTo(-8.6, -7)
        c.quadraticCurveTo(-7.4, -13.8, 0, -14.4)
        c.quadraticCurveTo(7.4, -13.8, 8.6, -7)
        c.lineTo(8, 13.6)
      },
      '#fff4dc',
      '#987060',
    )
    for (const [r, k] of [[6.7, '#3c78c0'], [5.4, '#fff4dc'], [4.4, '#e8483c'], [2.9, '#fcc43c'], [1.4, '#3c2c48']] as const) dab(c, 0, -3.4, r, r, k)
    // painted lotus foot
    for (const [x, k] of [[-5, '#5cac74'], [5, '#5cac74'], [-2.6, '#e8647c'], [2.6, '#e8647c'], [0, '#fcc43c']] as const) ell(c, x, 8.4, 1.8, 3, k)
    line(c, [-7.2, 11.8, 7.2, 11.8], 1.2, '#c0503c', false)
    lit(c, -3.6, -10, 2.6, 1.6)
    c.restore()
  },
  // stained-glass lantern of Shiraz: brass cage, five lozenges of coloured light, a rose finial
  siraz: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    const G = '#e8ac48'
    const SH = '#804020'
    line(c, [0, -11.6, -2.2, -14, 0, -15.6, 2.2, -14, 0, -11.6], 1.1, G)
    shape(
      c,
      () => {
        c.moveTo(-8.6, -5.6)
        c.quadraticCurveTo(-6, -10.4, 0, -12)
        c.quadraticCurveTo(6, -10.4, 8.6, -5.6)
      },
      G,
      SH,
    )
    poly(c, [-8, -5.6, 8, -5.6, 9.6, 1.4, 6.8, 9.4, -6.8, 9.4, -9.6, 1.4], '#fff0b4', SH)
    // panes
    for (const [p, k] of [
      [[-7.2, -5, -2.6, -5, -4.4, 1.6, -8.6, 1.2], '#e84c5c'],
      [[-1.8, -5, 1.8, -5, 3.4, 1.4, 0, 5, -3.4, 1.4], '#38b8b4'],
      [[2.6, -5, 7.2, -5, 8.6, 1.2, 4.4, 1.6], '#f8b838'],
      [[-8.4, 2.4, -4, 2.4, -1, 5.6, -2.4, 8.8, -6.4, 8.8], '#4868d0'],
      [[8.4, 2.4, 4, 2.4, 1, 5.6, 2.4, 8.8, 6.4, 8.8], '#8c54b8'],
    ] as const) poly(c, [...p], k)
    for (const x of [-5.6, 0, 5.6]) dab(c, x - 0.6, -3, 0.9, 1.7, 'rgba(255,255,236,0.75)', 0.3)
    poly(c, [-8, 9.2, 8, 9.2, 6.4, 13, -6.4, 13], G, SH)
    line(c, [-8.6, -5.4, 8.6, -5.4], 1.4, '#ffd884')
    line(c, [-6.4, 10.2, 5, 10.2], 0.8, '#ffe4a0', false)
    c.restore()
  },
  // tiffin of Mumbai: three stacked steel bowls in a clamp, one enamelled marigold, a painted owner's mark
  mumbai: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    line(c, [-9.4, 9, -9.4, -8, -5, -13.6, 5, -13.6, 9.4, -8, 9.4, 9], 1.7, '#a494ac')
    ell(c, 0, -13.6, 3.6, 1.3, '#d85c48', '#782838')
    ell(c, 0, -8.6, 8, 3, '#ece4ec', '#6c6080')
    for (const [y, k, sh] of [[-7.6, '#dcd4e0', '#6c6080'], [-0.8, '#fcb83c', '#a04c28'], [6, '#dcd4e0', '#6c6080']] as const) {
      shape(
        c,
        () => {
          c.moveTo(-8.4, y)
          c.lineTo(8.4, y)
          c.lineTo(8, y + 5)
          c.quadraticCurveTo(0, y + 8.2, -8, y + 5)
        },
        k,
        sh,
      )
      line(c, [-8.6, y + 0.2, 8.6, y + 0.2], 1.4, k === '#fcb83c' ? '#ffe08c' : '#f8f4f8')
      dab(c, -5.4, y + 3, 0.9, 1.8, 'rgba(255,255,248,0.75)', 0.1)
    }
    // painted mark on the marigold bowl
    dab(c, 1, 2.6, 2.6, 2.2, '#fff4dc')
    line(c, [-0.4, 3.4, 1, 1.4, 2.4, 3.4], 0.9, '#d8443c', false)
    ell(c, 9.4, 1.4, 1.5, 2.2, '#c0b4c8', '#5c5070')
    c.restore()
  },
  // green yomogi mochi of Nara: one soft round cake dusted with flour, split to show red bean, on a bamboo leaf
  nara: (c) => {
    c.save()
    c.translate(0, 0.4)
    c.scale(0.56, 0.56)
    shape(
      c,
      () => {
        c.moveTo(-15, 8)
        c.quadraticCurveTo(-4, 3.4, 15, 6.4)
        c.quadraticCurveTo(6, 14.4, -15, 8)
      },
      '#4c9058',
      '#1c4840',
    )
    line(c, [-13, 8.2, 0, 7.6, 13, 6.8], 0.8, '#a4d88c', false)
    // whole cake behind, bitten one in front
    ell(c, -4.6, -1.4, 8.4, 7.2, '#94c468', '#3c6c48')
    dab(c, -6.8, -5, 4.2, 1.7, '#ecf8d0', -0.3)
    shape(
      c,
      () => {
        c.moveTo(-3.4, 4)
        c.bezierCurveTo(-3.6, -3, 1.6, -6.2, 7, -4.8)
        c.quadraticCurveTo(5.4, -2.6, 8.4, -1.6)
        c.quadraticCurveTo(8, 1, 11.4, 1.6)
        c.bezierCurveTo(12.4, 6.6, 8, 9.4, 4, 9.4)
        c.quadraticCurveTo(-3, 9.4, -3.4, 4)
      },
      '#a4d074',
      '#487c50',
    )
    ell(c, 8, 1.6, 2.6, 4.2, '#7c3040', '#401828', -0.62)
    for (const [x, y] of [[7, -0.2], [8.6, 1.8], [8, 3.8]] as const) dab(c, x, y, 0.8, 0.6, '#c05c60')
    dab(c, -0.4, -1.2, 2.4, 1.3, '#f4fce0', -0.6)
    for (const [x, y] of [[1.6, 6.4], [-1, 4], [3, -2.8], [-8, 1.6], [-5.4, -3]] as const) dab(c, x, y, 0.5, 0.5, '#4c8450')
    c.restore()
  },
}

/** bilinmeyen şehir: altın yıldız */
const unknownKeepsake: ItemPainter = (c) => {
  const pts: number[] = []
  for (let k = 0; k < 10; k++) pts.push(Math.sin((k * Math.PI) / 5) * (k % 2 ? 2.2 : 5), -Math.cos((k * Math.PI) / 5) * (k % 2 ? 2.2 : 5))
  poly(c, pts, '#ffd86a', '#d0a030')
}

/** yumuşak hale: iç içe üç düz yarı saydam halka (tek daire sert kenar bırakır; gradyan yok) */
function glow(c: Ctx, r: number, color: string) {
  const a = c.globalAlpha
  c.globalAlpha = a * 0.5
  c.fillStyle = color
  for (const k of [1, 0.78, 0.56]) {
    c.beginPath()
    c.arc(0, 0, r * k, 0, TAU)
    c.fill()
  }
  c.globalAlpha = a
}

/** hatıranın ardında ağır ağır dönen sekiz kollu ışık yıldızı: "toplanmaya değer" (tek yol, düz dolgu) */
function burst(c: Ctx, r: number, rot: number, color: string) {
  c.beginPath()
  for (let i = 0; i < 16; i++) {
    const a = rot + (i / 16) * TAU
    const rr = i % 2 ? r * 0.42 : r * (i % 4 ? 0.82 : 1)
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  c.closePath()
  c.fillStyle = color
  c.fill()
}

/** dört köşeli parıltı */
function twinkle(c: Ctx, x: number, y: number, r: number) {
  c.beginPath()
  c.moveTo(x, y - r)
  c.quadraticCurveTo(x, y, x + r, y)
  c.quadraticCurveTo(x, y, x, y + r)
  c.quadraticCurveTo(x, y, x - r, y)
  c.quadraticCurveTo(x, y, x, y - r)
  c.fillStyle = '#ffffff'
  c.fill()
}

function begin(c: Ctx, x: number, y: number, sc: number) {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  setInkWidth(INKW)
  halo = false
  wasSoft = setSoft(true)
}

function end(c: Ctx) {
  setSoft(wasSoft)
  setInkWidth(HERO_INKW)
  c.restore()
}

/**
 * Hatıra: şehrin toplanan nesnesi; (x, y) kutunun merkezi (ekran pikseli). Süzülme (bob) çağıranındır.
 * Menüdeki resim henüz çözülmediyse veya çevrimdışıysa yerel şehir çizimi kalır.
 */
export function drawKeepsake(c: CanvasRenderingContext2D, city: CityKey, x: number, y: number, sc: number, t: number, image?: HTMLImageElement): void {
  begin(c, x, y, sc)
  try {
    const pulse = Math.sin(t * 3)
    glow(c, 8.6 + pulse * 0.6, 'rgba(255,222,130,0.2)')
    burst(c, 9.6 + pulse * 0.5, t * 0.35, 'rgba(255,240,190,0.13)')
    c.rotate(Math.sin(t * 1.9) * 0.06)
    if (image) {
      c.imageSmoothingEnabled = true
      c.drawImage(image, -7, -7, 14, 14)
    } else {
      const draw = KEEPSAKES[city] ?? unknownKeepsake
      draw(c)
    }
    const k = (t * 0.9) % 1
    if (k < 0.3) twinkle(c, 4.4, -4.4, Math.sin((k / 0.3) * Math.PI) * 1.6)
    else if (k > 0.5 && k < 0.74) twinkle(c, -4.8, 3.2, Math.sin(((k - 0.5) / 0.24) * Math.PI) * 1.1)
  } finally {
    end(c)
  }
}

/** Hatıranın yalnız kendisi (hale ve pırıltı yok): resmi olmayan şehrin `resimler/hatira` görselini basmak için
 *  (`scripts/art/vector-portraits.cjs`); (x, y) merkez, sc bir birimin piksel boyu */
export function paintKeepsake(c: CanvasRenderingContext2D, city: CityKey, x: number, y: number, sc: number): void {
  begin(c, x, y, sc)
  try {
    ;(KEEPSAKES[city] ?? unknownKeepsake)(c)
  } finally {
    end(c)
  }
}

/* ── Ortak nesneler ───────────────────────────────────────────── */

// Düzenleyici küçük resimleri oyundaki geçitle aynı çizimi kullanır.
export { drawPortal } from './portalDraw'

/**
 * Gizli köprü taşı (karonun sol üstü (x, y), ekran pikseli, karo 16 birim). Sandık açılmadan: soluk kesik hatlı hayalet;
 * açılınca: boyalı yassı taş (sol üstten ışık, sağ altta serin gölge). k (0..1): belirme anı (açılınca yumuşakça dolar).
 */
export function drawBridgeStone(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, k: number, planks = false): void {
  begin(c, x, y, sc)
  try {
    if (k <= 0) {
      // hayalet: kesik hat, saatle hafifçe nabız atar
      c.globalAlpha = 0.32 + Math.sin(t * 2 + x * 0.01) * 0.08
      c.setLineDash([1.6, 1.4])
      c.beginPath()
      c.roundRect(1, 1, 14, 14, 2.4)
      c.strokeStyle = '#f2e6c8'
      c.lineWidth = 0.9
      c.stroke()
      c.setLineDash([])
      c.globalAlpha = 1
      return
    }
    c.globalAlpha = Math.min(1, k)
    if (planks) {
      // lacquered timber deck (Binondo): two boards, a red rail beam under them, gilded nail heads
      poly(c, [0, 0.4, 16, 0.4, 16, 6.4, 0, 6.4], '#d8944e', '#5e3020')
      line(c, [0.4, 1.1, 15.6, 1.1], 1, '#ffe0a4', false)
      line(c, [8, 1.8, 8, 6], 0.7, '#7a4428', false)
      for (const q of [2.6, 13.4]) dab(c, q, 3.8, 0.8, 0.8, '#ffd45a')
      poly(c, [0, 6.8, 16, 6.8, 16, 10.6, 0, 10.6], '#c8382e', '#5a1820')
      poly(c, [3, 11, 13, 11, 8, 15.2], '#b02e2c', '#5a1820')
      c.globalAlpha = 1
      return
    }
    // yuvarlak köşeli sıcak taş: üst kenarda ışık, sağ altta gölge, ortada kabartma baklava
    c.beginPath()
    c.roundRect(0.4, 0.4, 15.2, 15.2, 2.2)
    c.fillStyle = '#c2a77a'
    c.fill()
    c.fillStyle = 'rgba(90,54,40,0.22)'
    c.beginPath()
    c.roundRect(0.8, 11.4, 14.4, 3.8, 1.8)
    c.roundRect(12.8, 1.4, 2.4, 13, 1.2)
    c.fill()
    c.fillStyle = '#ecd9ae'
    c.beginPath()
    c.roundRect(0.9, 0.9, 14.2, 2.5, 1.2)
    c.fill()
    poly(c, [8, 5.2, 11.2, 8.4, 8, 11.6, 4.8, 8.4], '#a98c5e', '#8a6e4a')
    line(c, [5.2, 8.2, 8, 5.4], 0.6, 'rgba(255,240,205,0.7)', false)
    c.strokeStyle = '#7e6444'
    c.lineWidth = 0.8
    c.beginPath()
    c.roundRect(0.4, 0.4, 15.2, 15.2, 2.2)
    c.stroke()
    c.globalAlpha = 1
  } finally {
    end(c)
  }
}

/**
 * Binilen araç (sim VEHICLE). (x, y): güvertenin sol üst köşesi (ekran pikseli), w: güverte genişliği (dünya pikseli).
 * Kanal teknesi: alçak lacivert gövde, beyaz şerit, ahşap güverte, gidiş yönünde kalkık baş, kıçta küçük bayrak; su hattının
 * altı suya gömülü (yarı saydam su bandı). Saatle hafifçe sallanır (yalnız çizim). Tramvay: yazlık açık vagon, kırmızı-krem
 * gövde, dört ince direk, tente, tenteden havai tele uzanan pantograf, ön direkte pirinç çan; hattın boyunca tel ve ray
 * (`wire`: hattın iki ucu, güvertenin soluna göre dünya pikseli). ready: binildi, kalkmak üzere (çan/baca kıpırdar).
 */
export function drawVehicle(
  c: CanvasRenderingContext2D,
  look: 'boat' | 'tram',
  x: number,
  y: number,
  sc: number,
  t: number,
  w: number,
  opt: { wire: [number, number]; moving: boolean; ready: boolean; dir: 1 | -1; city?: CityKey },
): void {
  begin(c, x, y, sc)
  try {
    // şehre özgü görünüm (boy aynı; hız yalnız Shanghai'nin maglev'inde farklı, sim VEHICLE_SPEED): Londra'da tramvay kırmızı iki katlı otobüs, tekne Thames nehir otobüsü; Lizbon'da
    // sarı 28 numara tramvay ve turuncu-beyaz cacilheiro vapuru; Barselona'da tekne golondrina gezi teknesi; Berlin'de sarı
    // U-Bahn vagonu ve Spree gezi teknesi; Venedik'te tekne kara gondol (kıçta gondolcu); Budapeşte'de sarı 2 numara
    // tramvay ve Tuna yolcu vapuru; New York'ta paslanmaz çelik metro vagonu ve Central Park'ın kiralık kayığı, Meksiko'da
    // Xochimilco'nun boyalı kemerli trajinerası
    const busy = opt.ready || opt.moving
    if (look === 'boat' && opt.city === 'venedik') drawGondola(c, t, w, opt.moving, opt.dir)
    else if (look === 'boat') drawBoat(c, t, w, opt.moving, opt.dir, BOAT_SKIN[opt.city ?? ''] ?? CANAL_BOAT)
    else if (opt.city === 'londra') drawBus(c, t, w, busy, opt.dir)
    else if (opt.city === 'lizbon') drawTram28(c, t, w, opt.wire, busy, opt.dir)
    else if (opt.city === 'berlin') drawUBahn(c, t, w, opt.wire, busy, opt.dir)
    else if (opt.city === 'newyork') drawSubwayNY(c, t, w, opt.wire, busy, opt.dir)
    else if (opt.city === 'budapeste') drawTramBp(c, t, w, opt.wire, busy, opt.dir)
    else if (opt.city === 'rio') drawBondinho(c, t, w, opt.wire, busy, opt.dir)
    else if (opt.city === 'semerkant') drawSemerkantArba(c, t, w, opt.wire, opt.moving, busy, opt.dir)
    else if (opt.city === 'bangkok') drawBangkokRide(c, t, w, opt.wire, busy, opt.dir)
    else if (opt.city === 'tokyo') drawShinkansenTokyo(c, t, w, opt.wire, busy, opt.dir)
    else if (opt.city === 'sanghay') drawMaglev(c, t, w, opt.wire, opt.moving, busy, opt.dir)
    else if (opt.city === 'stokholm') drawBlueLineStockholm(c, t, w, opt.wire, busy, opt.dir)
    else if (opt.city === 'zurih' || opt.city === 'toronto' || opt.city === 'hongkong' || opt.city === 'singapur') drawStreetcar(c, t, w, opt.wire, busy, opt.dir, STREETCAR[opt.city])
    else if (opt.city === 'manila') drawJeepney(c, t, w, opt.wire, opt.moving, opt.ready, opt.dir)
    else if (opt.city === 'kathmandu') drawSafaTempo(c, t, w, opt.wire, opt.moving, opt.ready, opt.dir)
    else if (opt.city === 'merida') drawSisalTruck(c, t, w, opt.wire, opt.moving, busy, opt.dir)
    else if (opt.city === 'ulanbator') drawHorses(c, t, w, opt.wire, opt.moving, opt.ready, opt.dir)
    else drawTram(c, t, w, opt.wire, busy)
  } finally {
    end(c)
  }
}

/**
 * Naadam's ride (Ulan Batur, in place of the tram): two sturdy horses one behind the other, joined by one long felt cloth that is the deck.
 * They stand and paw while waiting, gallop on the line's clock; a pennant post marks each end of the run. No wire, no rail.
 */
function drawJeepney(c: Ctx, t: number, w: number, wire: [number, number], moving: boolean, ready: boolean, dir: 1 | -1) {
  // stop posts: a pole with a round sign, a jeepney-coloured band and a bench; no rail and no wire
  for (const [px, col] of [[wire[0] - 6, '#e8506a'], [wire[1] + 6, '#2f9aa8']] as const) {
    line(c, [px, 16, px, -24], 1.4, '#5a5460')
    ell(c, px, -27, 4.6, 4.6, col, '#3a2430')
    ell(c, px, -27, 3, 3, '#fff0cc')
    poly(c, [px - 1.8, -27.4, px + 1.8, -27.4, px + 1.8, -25.6, px - 1.8, -25.6], col)
    line(c, [px - 1.4, -28.6, px + 1.4, -28.6], 0.7, col, false)
  }
  // the lane: thin planks at street level, faint so it never reads as a floor
  c.globalAlpha = 0.5
  line(c, [wire[0], 16.6, wire[1], 16.6], 0.9, '#8a6a4a', false)
  c.setLineDash([5, 4])
  line(c, [wire[0], 17.8, wire[1], 17.8], 0.7, '#5a4434', false)
  c.setLineDash([])
  c.globalAlpha = 1
  c.save()
  if (dir < 0) {
    c.translate(w, 0)
    c.scale(-1, 1)
  }
  const jig = moving ? Math.sin(t * 30) * 0.25 : ready ? Math.sin(t * 44) * 0.2 : 0
  if (moving) for (let k = 0; k < 3; k++) {
    const u = (t * 1.6 + k / 3) % 1
    dab(c, -3 - u * 13, 13 - u * 4, 1.4 + u * 2.6, 1.1 + u * 2, `rgba(214,206,200,${(0.4 * (1 - u)).toFixed(2)})`)
  }
  for (const wx of [9, w - 7]) {
    ell(c, wx, 12.8, 3.5, 3.5, '#3a3440', '#1c1822')
    ell(c, wx, 12.8, 1.7, 1.7, '#e4e8ee', '#6a7080')
    const a = moving ? t * 16 : 0.4
    line(c, [wx - Math.cos(a) * 1.4, 12.8 - Math.sin(a) * 1.4, wx + Math.cos(a) * 1.4, 12.8 + Math.sin(a) * 1.4], 0.5, '#6a7080', false)
  }
  c.translate(0, jig)
  // long cabin, open window band with passengers' heads, chrome bonnet
  poly(c, [0.6, 1.6, w - 9, 1.6, w - 8, 6.4, w + 0.4, 7.2, w + 1.6, 12.6, w - 2.4, 12.6, w - 11.4, 12.6, 13.4, 12.6, 4.6, 12.6, 0, 12.6], '#e83c4c', '#5a1626')
  poly(c, [2.4, 2.8, w - 11, 2.8, w - 10, 6.4, 2.4, 6.4], '#3c3040')
  for (let k = 0; k < 5; k++) {
    const x = 5.4 + k * 5.9
    dab(c, x, 5.4, 1.5, 1.7, ['#8a5a3c', '#a87048', '#7c4e34', '#a87048', '#8a5a3c'][k])
    dab(c, x, 4.4, 1.6, 0.9, ['#2a1c20', '#f0c050', '#2a1c20', '#48a8a0', '#2a1c20'][k])
  }
  for (let k = 0; k < 6; k++) line(c, [2.6 + k * 6, 2.4, 2.6 + k * 6, 6.8], 0.8, '#f8f4ea', false)
  // painted side: sunrise, waves, stars
  poly(c, [1, 7, w - 11, 7, w - 11, 8.2, 1, 8.2], '#ffd24a')
  for (let k = 0; k < 4; k++) {
    const x = 16.4 + k * 5
    poly(c, [x - 2.2, 11.8, x, 8.8, x + 2.2, 11.8], k % 2 ? '#ffd24a' : '#38b0b8')
    dab(c, x + 2.5, 9.4, 0.7, 0.7, '#fff6dc')
  }
  line(c, [14, 12.2, w - 12, 12.2], 0.8, '#38b0b8', false)
  poly(c, [w - 9.4, 7.4, w + 0.6, 7.9, w + 1.2, 10, w - 9.4, 9.8], '#e8eef4', '#7a8494')
  line(c, [w - 8.6, 8, w, 8.3], 0.6, '#ffffff', false)
  for (let k = 0; k < 3; k++) line(c, [w + 0.2 - k * 1.1, 10.4, w + 0.4 - k * 1.1, 12.2], 0.6, '#e8eef4', false)
  ell(c, w + 0.8, 9.6, 1.4, 1.5, moving || ready ? '#fff4b0' : '#f0e4c0', '#7a8494')
  if (moving || ready) dab(c, w + 5, 9.8, 4.4, 1.7, 'rgba(255,240,170,0.3)')
  // trumpet and mirror on the bonnet
  line(c, [w - 5, 7.4, w - 4.4, 5.2, w - 2, 4.8], 0.8, '#d4dce6')
  line(c, [w - 8.6, 6.4, w - 6.6, 4], 0.7, '#d4dce6')
  // roof: the walked line, with fringe
  poly(c, [-1, -0.2, w + 1, -0.2, w + 0.4, 2.2, -0.4, 2.2], '#38b0b8', '#184a58')
  line(c, [-0.4, 0.4, w + 0.4, 0.4], 0.9, '#fff4d0', false)
  for (let k = 0; k < 12; k++) dab(c, 2 + k * ((w - 4) / 11), 2.4, 1, 0.8, ['#ffd24a', '#e83c4c', '#fff6dc'][k % 3])
  if (ready && Math.sin(t * 14) > 0) line(c, [0, 0.4, w, 0.4], 1.1, '#fffbe0', false)
  c.restore()
}

function drawHorses(c: Ctx, t: number, w: number, wire: [number, number], moving: boolean, ready: boolean, dir: 1 | -1) {
  for (const [px, col] of [[wire[0] - 6, '#e8b83a'], [wire[1] + 6, '#2c78d0']] as const) {
    line(c, [px, 10, px, -34], 1.4, '#8a5a34')
    dab(c, px, -35, 1.4, 1.4, '#f2c650')
    const f = Math.sin(t * 5 + px) * 1.4
    poly(c, [px, -33, px + 8, -32 + f * 0.5, px + 16, -28 + f, px + 8, -26.4 + f * 0.6, px, -25], col, '#3a2a3a')
    line(c, [px + 1, -29, px + 10, -28.4 + f * 0.6], 0.8, 'rgba(255,246,222,0.8)', false)
  }
  const pace = t * 15
  const hop = moving ? Math.abs(Math.sin(pace * 0.5)) * 0.9 : 0
  c.save()
  if (dir < 0) {
    c.translate(w, 0)
    c.scale(-1, 1)
  }
  if (moving) for (let k = 0; k < 4; k++) {
    const u = (t * 1.8 + k * 0.25) % 1
    dab(c, -3 - u * 16, 9 - u * 5, 1.6 + u * 3, 1.2 + u * 2.2, `rgba(226,196,140,${(0.42 * (1 - u)).toFixed(2)})`)
  }
  for (const [x, coat, sh, mane, i] of [[w * 0.23, '#d8b27c', '#8c6440', '#4a3024', 1], [w * 0.7, '#a85a32', '#5e2c1e', '#2e1c1c', 0]] as const) {
    const q = pace + i * 1.4
    const nod = moving ? Math.sin(q) * 1.1 : Math.sin(t * 1.4 + i * 2) * 0.5
    // far legs, near legs: gathered and stretched in turn; idle: the front one paws
    for (const near of [0, 1]) for (const [lx, ph] of [[-7.4, 0], [6.6, 1.2]] as const) {
      const s = moving ? Math.sin(q + ph + near * 0.7) * 5.4 : lx > 0 && near && (ready || Math.sin(t * 0.9 + i) > 0.8) ? 1.8 * Math.abs(Math.sin(t * 7)) : 0
      const y1 = moving ? 9.6 - Math.max(0, Math.cos(q + ph + near * 0.7)) * 3 : 9.6 - s * 0.7
      const col = near ? coat : sh
      line(c, [x + lx + near * 1.6, 3, x + lx + near * 1.6 + s * 0.35, 6.4, x + lx + near * 1.6 + s, y1], 2, col)
      dab(c, x + lx + near * 1.6 + s, y1 + 0.3, 1.2, 0.8, '#2e2226')
    }
    // tail
    const tl = moving ? 5 : 1.4
    line(c, [x - 10.6, 0.6 + hop * 0.3, x - 12.4 - tl, 2 + Math.sin(t * 6 + i) * 0.8, x - 12.6 - tl * 1.5, 7 - tl * 0.7], 2.3, mane)
    // barrel, neck, head
    ell(c, x - 0.4, 2.9, 11, 4.4, coat, sh)
    lit(c, x - 2, 1.6, 6, 1.3)
    shape(c, () => {
      c.moveTo(x + 4.6, 1.6)
      c.quadraticCurveTo(x + 8, -6, x + 11.4, -12.4 + nod)
      c.lineTo(x + 15.4, -9.6 + nod)
      c.quadraticCurveTo(x + 13, -3, x + 10.4, 4)
    }, coat, sh)
    poly(c, [x + 11, -13.6 + nod, x + 14.8, -13.8 + nod, x + 20.4, -8 + nod, x + 19.6, -5.4 + nod, x + 16.6, -5.8 + nod, x + 12, -8.8 + nod], coat, sh)
    dab(c, x + 19.4, -6.8 + nod, 1.3, 1.1, i ? '#f0dcb8' : '#7a3c28')
    poly(c, [x + 11.4, -13 + nod, x + 11.6, -16.6 + nod, x + 13.6, -13.6 + nod], coat, sh)
    // cropped mane: one brush along the crest, blown back at the gallop
    const bl = moving ? 1.6 : 0
    poly(c, [x + 4.4, 0.4, x + 6.6, -5.4 + nod * 0.4, x + 10.4, -12.6 + nod, x + 12.6, -14.4 + nod, x + 10.2 - bl, -15 + nod, x + 6.8 - bl, -9.6 + nod * 0.6, x + 3.4 - bl, -3], mane)
    // bridle with a blue ribbon
    line(c, [x + 16.4, -11.4 + nod, x + 15.6, -6.8 + nod], 0.7, '#c8382e', false)
    line(c, [x + 13, -9.4 + nod, x + 17.4, -7.6 + nod], 0.6, '#c8382e', false)
    softEye(c, x + 14.6, -10.8 + nod, 0.9, false)
    line(c, [x + 12.4, -8.6 + nod, x + 9.4, -5.6 + nod], 1, '#3a86d8', false)
  }
  // the deck: long felt cloth over both backs, embroidered edge and tassels
  poly(c, [-1, 0, w + 1, 0, w + 0.4, 3.2, -0.4, 3.2], '#c8382e', '#5a1820')
  line(c, [0, 0.5, w, 0.5], 0.9, '#ffe2a0', false)
  for (let k = 0; k < 8; k++) {
    const x = 3 + (k * (w - 6)) / 7
    dab(c, x, 2, 1, 0.8, k % 2 ? '#3a86d8' : '#f2c650')
    line(c, [x, 3.4, x - (moving ? 0.9 : 0), 5.2], 0.7, k % 2 ? '#f2c650' : '#3a86d8', false)
  }
  if (ready && Math.sin(t * 14) > 0) line(c, [0, 0.4, w, 0.4], 1.1, '#fff8d8', false)
  c.restore()
}

/** teknenin kılığı: gövde ve şerit renkleri, lomboz, can simidi, kıç bayrağı, güvertenin ardındaki üst yapı (oyuncunun arkasında kalır) */
type BoatSkin = {
  hull: string
  hullD: string
  stripe: string
  port: string | null
  deck: [string, string, string]
  ring: string | null
  flag: string | null
  top?: (c: Ctx, t: number, w: number, bow: number, stern: number, s: number) => void
}

const CANAL_BOAT: BoatSkin = { hull: '#2f5d7a', hullD: '#1f3e56', stripe: '#f2ece0', port: '#bfe0ea', deck: ['#c79a62', '#8a5a34', '#f0d2a0'], ring: '#e8573e', flag: '#d6403a' }

/** kıça yakın alçak kabin: güvertenin kıç yarısında, yuvarlak köşeli; pencere şeridi gövdenin rengine göre */
function cabin(c: Ctx, stern: number, s: number, len: number, h: number, fill: string, edge: string, glass: string) {
  const a = stern + s * 1.5
  const b = stern + s * len
  const x0 = Math.min(a, b)
  const x1 = Math.max(a, b)
  shape(c, () => c.roundRect(x0, -0.4 - h, x1 - x0, h, 2.2), fill, edge)
  poly(c, [x0 + 1.4, -h + 1.8, x1 - 1.4, -h + 1.8, x1 - 1.4, -h + 4.8, x0 + 1.4, -h + 4.8], glass)
  for (let k = x0 + 5.2; k < x1 - 2; k += 4.4) line(c, [k, -h + 1.8, k, -h + 4.8], 0.5, fill, false)
  dab(c, x0 + 3 + (x1 - x0) * 0.1, -h + 2.6, 1.6, 0.4, 'rgba(255,255,255,0.45)')
}

const BOAT_SKIN: Record<string, BoatSkin> = {
  // Hong Kong: the Star Ferry, green hull, white open upper deck on posts, black funnel with a white star
  hongkong: {
    hull: '#1f6e4c',
    hullD: '#0f3a28',
    stripe: '#f4f0e4',
    port: '#f6e2a4',
    deck: ['#d8b070', '#7a5234', '#fbe6b8'],
    ring: '#f0eadc',
    flag: null,
    top: (c, t, _w, bow, stern, s) => {
      const x0 = Math.min(stern + s * 2, bow - s * 9)
      const x1 = Math.max(stern + s * 2, bow - s * 9)
      const mid = (x0 + x1) / 2
      // funnel behind the roof, its smoke leaning back
      for (let k = 0; k < 3; k++) {
        const a = (t * 0.5 + k / 3) % 1
        dab(c, mid - s * (2 + a * 9), -32 - a * 8, 1.3 + a * 1.8, 1 + a * 1.2, `rgba(240,238,232,${0.4 * (1 - a)})`)
      }
      poly(c, [mid - 2.6, -31, mid + 2.6, -31, mid + 2.9, -23, mid - 2.9, -23], '#2c2a34', '#15131c')
      const star: number[] = []
      for (let k = 0; k < 10; k++) star.push(mid + Math.sin((k * Math.PI) / 5) * (k % 2 ? 0.7 : 1.7), -27 - Math.cos((k * Math.PI) / 5) * (k % 2 ? 0.7 : 1.7))
      poly(c, star, '#fbf6ea')
      // roof, posts and the rail of the upper deck
      poly(c, [x0 - 1, -23.4, x1 + 1, -23.4, x1, -20.8, x0, -20.8], '#f4f0e4', '#8a9488')
      for (let x = x0 + 0.8; x <= x1 - 0.4; x += (x1 - x0 - 1.6) / 4) line(c, [x, -20.8, x, -0.6], 0.9, '#e8e4d6', false)
      poly(c, [x0, -4.6, x1, -4.6, x1, -0.6, x0, -0.6], '#2a8058', '#0f3a28')
      line(c, [x0, -5.2, x1, -5.2], 0.8, '#f4f0e4', false)
      // a row of little lamps under the roof
      for (let x = x0 + 4; x < x1 - 2; x += 6) dab(c, x, -19.8, 0.8, 0.7, '#ffe49a')
    },
  },
  // Siem Reap: long narrow plank boat with a raised bow, a woven arch of palm leaf over the stern
  siemreap: {
    hull: '#9a6238',
    hullD: '#3e221c',
    stripe: '#48a8a0',
    port: null,
    deck: ['#d0a060', '#6e4628', '#ffe4a8'],
    ring: null,
    flag: null,
    top: (c, t, w, bow, stern, s) => {
      const x0 = stern + s * 2
      const x1 = stern + s * w * 0.4
      shape(c, () => {
        c.moveTo(x0, -0.4)
        c.lineTo(x0, -7)
        c.quadraticCurveTo((x0 + x1) / 2, -13, x1, -7)
        c.lineTo(x1, -0.4)
      }, '#d0aa58', '#6e4e28')
      for (const k of [0.25, 0.5, 0.75]) line(c, [x0 + (x1 - x0) * k, -9.6, x0 + (x1 - x0) * k, -1], 0.6, '#9a7434', false)
      line(c, [x0, -4.6, x1, -4.6], 0.6, '#9a7434', false)
      poly(c, [bow - s * 3, -0.4, bow + s * 4, -5.4, bow + s * 1.4, 0.6], '#9a6238', '#3e221c')
      dab(c, bow + s * 1.2, -1.8 + Math.sin(t * 2) * 0.1, 0.9, 0.9, '#f0c050')
    },
  },
  // Pasig river ferry: white hull, blue-green and gold band, a low cabin with an orange roof line at the stern
  manila: {
    hull: '#f6f2e6',
    hullD: '#5c6a78',
    stripe: '#2f9aa8',
    port: '#4a7a94',
    deck: ['#d89a58', '#7a4a30', '#ffe0a8'],
    ring: '#f08a3c',
    flag: null,
    top: (c, t, w, _bow, stern, s) => {
      cabin(c, stern, s, w * 0.42, 8.6, '#fbf6ea', '#5c6a78', '#7cc0cc')
      line(c, [stern + s * 1, -9.4, stern + s * w * 0.44, -9.4], 1.6, '#f08a3c')
      line(c, [stern + s * 3, -9.8, stern + s * 3, -14], 0.6, '#5c6a78', false)
      const f = Math.sin(t * 3) * 0.4
      poly(c, [stern + s * 3, -14, stern - s * 1.6, -13.2 + f, stern + s * 3, -11.8], '#e8506a')
    },
  },
  // Osaka: Tenjin Matsuri festival boat: lacquered dark red hull, gold line, a frame of paper lanterns over the stern half
  osaka: {
    hull: '#8a3230',
    hullD: '#4e1a20',
    stripe: '#f0c24a',
    port: null,
    deck: ['#c89458', '#80502e', '#f0d09a'],
    ring: null,
    flag: null,
    top: (c, t, w, _bow, stern, s) => {
      const x0 = stern + s * 2
      const x1 = stern + s * w * 0.62
      for (const x of [x0, x1]) line(c, [x, -0.6, x, -21], 0.9, '#5a3426')
      line(c, [x0 - s * 2, -21, x1 + s * 2, -21], 1, '#c8382e')
      for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
        const lx = x0 + ((x1 - x0) * (k + 0.5)) / 4 + Math.sin(t * 2.2 + k + r) * 0.25
        const ly = -17.4 + r * 6
        ell(c, lx, ly, 1.7, 2.2, (k + r) % 2 ? '#fff0c4' : '#ee4a34', '#7a1a1a')
        if (!halo) dab(c, lx - 0.3, ly, 0.7, 1.3, 'rgba(255,236,160,0.75)')
      }
    },
  },
  // Zurich: a flat timber barge of the weavers' guild: tarred hull with a blue-white stripe, cloth bales under a rope aft
  zurih: {
    hull: '#6e4c34',
    hullD: '#38241a',
    stripe: '#e8f0f4',
    port: null,
    deck: ['#c49a62', '#7c5430', '#ecca92'],
    ring: null,
    flag: '#2f6cb4',
    top: (c, _t, w, _bow, stern, s) => {
      const x0 = stern + s * w * 0.1
      for (const [dx, dy, col] of [[0, 0, '#4a7cb8'], [w * 0.2, 0, '#e8dcc0'], [w * 0.1, -6.4, '#c85a4c']] as const) {
        const a = x0 + s * dx
        const b = a + s * w * 0.18
        shape(c, () => c.roundRect(Math.min(a, b), -7 + dy, Math.abs(b - a), 6.6, 2), col, '#3a2a2a')
        for (const k of [0.3, 0.7]) line(c, [a + (b - a) * k, -6.8 + dy, a + (b - a) * k, -0.8 + dy], 0.6, '#7a5a3a', false)
      }
    },
  },
  // Stockholm: white archipelago steamer: varnished cabin with a lit window row, yellow funnel with a blue band, Swedish ensign
  stokholm: {
    hull: '#f4f4f0',
    hullD: '#9aa4b0',
    stripe: '#2c5a9c',
    port: '#6a8aa8',
    deck: ['#c08a52', '#7a4e2c', '#ecc894'],
    ring: '#e8573e',
    flag: null,
    top: (c, t, w, _bow, stern, s) => {
      cabin(c, stern, s, w * 0.56, 8.6, '#fbf8f0', '#9a9aa0', '#ffe2a4')
      const fx = stern + s * w * 0.32
      poly(c, [fx - 1.8, -9, fx + 1.8, -9, fx + 1.6, -17.6, fx - 1.6, -17.6], '#eebc4a', '#8a5c14')
      poly(c, [fx - 1.7, -13.4, fx + 1.7, -13.4, fx + 1.7, -11.8, fx - 1.7, -11.8], '#2c5a9c')
      poly(c, [fx - 1.7, -17.8, fx + 1.7, -17.8, fx + 1.7, -16.4, fx - 1.7, -16.4], '#30343e')
      if (!halo) for (let k = 0; k < 3; k++) {
        const u = (t * 0.45 + k / 3) % 1
        dab(c, fx - s * u * 7, -19 - u * 7, 1 + u * 1.7, 0.9 + u * 1.4, `rgba(244,246,250,${(0.55 * (1 - u)).toFixed(2)})`)
      }
      const gx = stern - s * 0.4
      const fl = Math.sin(t * 6) * 0.4
      line(c, [gx, -0.4, gx, -13], 0.5, '#7a5a3a', false)
      poly(c, [gx, -13, gx - s * 5.4, -12.7 + fl, gx - s * 5.4, -9.3 + fl, gx, -9.6], '#2c66ae', '#1a3a6a')
      line(c, [gx - s * 1.9, -12.8 + fl * 0.3, gx - s * 1.9, -9.6 + fl * 0.3], 0.8, '#f6cc3c', false)
      line(c, [gx, -11.3, gx - s * 5.2, -11 + fl], 0.8, '#f6cc3c', false)
    },
  },
  // Sumida su otobüsü: ak gövde, lacivert şerit, kıçta geniş camlı alçak kabin; damında bir sıra kızıl kâğıt fener
  // (nehrin yakatabune tekneleri gibi), kıçta küçük Japon bayrağı
  tokyo: {
    hull: '#f4f2f0',
    hullD: '#a8a4a6',
    stripe: '#24346a',
    port: '#9ac4dc',
    deck: ['#a8a2a8', '#5e5a62', '#e4e0e6'],
    ring: '#e8573e',
    flag: null,
    top: (c, t, w, _bow, stern, s) => sumidaTopTokyo(c, t, w, stern, s),
  },
  // uzun kuyruklu tekne (rua hang yao): Chao Phraya'nın ve Damnoen Saduak kanallarının dar, koyu tik ağacı gövdeli teknesi; kızıl
  // ve yeşil şerit, pruvada çiçek çelengi, kıçta uzun saplı motor
  bangkok: {
    hull: '#5a3422',
    hullD: '#32190e',
    stripe: '#d8302e',
    port: null,
    deck: ['#b88a5a', '#7a5434', '#e8c89a'],
    ring: null,
    flag: null,
    top: (c, t, w, bow, stern, s) => longtailTopBangkok(c, t, w, bow, stern, s),
  },
  // Central Park gölünün kiralık kayığı: koyu yeşil ahşap gövde, krem şerit, kürek çatalları; üst yapı yok
  newyork: {
    hull: '#2e5a3e',
    hullD: '#1a3626',
    stripe: '#f2ead2',
    port: null,
    deck: ['#b88a5a', '#7a5434', '#e8c89a'],
    ring: null,
    flag: null,
    top: (c, _t, w, _bow, stern, s) => {
      for (const k of [0.3, 0.7]) line(c, [stern + s * w * k, -1.6, stern + s * w * k, -3.6], 0.8, '#5a5a5e', false)
    },
  },
  // trajinera: Xochimilco'nun düz tabanlı kayığı; yeşil gövde, sarı şerit, güvertenin kıç yarısında iki direkli boyalı kemer
  // ve üstünde çiçek desenli ad tahtası
  meksiko: {
    hull: '#2a8a6a',
    hullD: '#16523e',
    stripe: '#f2c24a',
    port: null,
    deck: ['#c89a62', '#8a5a34', '#f0d2a0'],
    ring: null,
    flag: null,
    top: (c, t, w, _bow, stern, s) => {
      const a = stern + s * 1.5
      const b = stern + s * w * 0.55
      for (const x of [a, b]) line(c, [x, -1, x, -12], 0.9, '#f2c24a', false)
      const sway = Math.sin(t * 1.4) * 0.2
      poly(c, [a - s * 0.6, -12 + sway, b + s * 0.6, -12 - sway, b + s * 0.6, -16 - sway, a - s * 0.6, -16 + sway], '#e8467a', '#8a1a42')
      const COL = ['#f4a43a', '#f8f4ec', '#46a8d8', '#8ac43a']
      for (let i = 0; i < 5; i++) dab(c, a + (b - a) * (0.12 + i * 0.19), -14, 0.9, 0.9, COL[i % COL.length])
    },
  },
  // Thames nehir otobüsü (katamaran): lacivert gövde, ince kırmızı şerit, kıçta uzun alçak kabin, koyu cam
  londra: {
    hull: '#26324e',
    hullD: '#141c30',
    stripe: '#d8403a',
    port: null,
    deck: ['#9aa4b4', '#5a6474', '#e0e6ee'],
    ring: null,
    flag: null,
    top: (c, _t, w, _bow, stern, s) => {
      cabin(c, stern, s, w * 0.62, 9, '#e6eaf0', '#8a94a6', '#2e3e5e')
      line(c, [stern + s * 3, -9.6, stern + s * w * 0.56, -9.6], 0.6, '#d8403a', false)
    },
  },
  // cacilheiro: Tejo'nun turuncu-beyaz vapuru; turuncu gövde, beyaz bant, kıçta beyaz kabin ve turuncu-siyah baca
  lizbon: {
    hull: '#e8742a',
    hullD: '#9a4214',
    stripe: '#f6f0e4',
    port: '#8ab8cc',
    deck: ['#b8a68c', '#7a6a52', '#e8dcc4'],
    ring: '#f6f0e4',
    flag: null,
    top: (c, t, w, _bow, stern, s) => {
      cabin(c, stern, s, w * 0.5, 8, '#f6f0e4', '#a89a84', '#4a6a82')
      const fx = stern + s * w * 0.24
      poly(c, [fx - 1.6, -8.4, fx + 1.6, -8.4, fx + 1.3, -14, fx - 1.3, -14], '#e8742a', '#9a4214')
      poly(c, [fx - 1.4, -14, fx + 1.4, -14, fx + 1.3, -15.4, fx - 1.3, -15.4], '#2a2630')
      // bacadan ağır duman
      for (let i = 0; i < 2; i++) {
        const k = (t * 0.5 + i * 0.5) % 1
        c.globalAlpha = 0.5 * (1 - k)
        dab(c, fx - s * k * 4, -16.6 - k * 4, 1.2 + k * 1.4, 0.9 + k, '#eeeaf0')
        c.globalAlpha = 1
      }
    },
  },
  // golondrina: Barselona limanının beyaz gezi teknesi; mavi şerit, cilalı ahşap küpeşte, uçtan uca tente ve direkler
  barselona: {
    hull: '#f2eee4',
    hullD: '#a8a090',
    stripe: '#2c62c8',
    port: null,
    deck: ['#b88452', '#7a5030', '#eccaa0'],
    ring: '#e8573e',
    flag: '#f6c835',
    top: (c, _t, w) => {
      for (const px of [1.2, w - 1.2]) line(c, [px, -0.4, px, -27], 0.7, '#8a5a34', false)
      poly(c, [-1.6, -30, w + 1.6, -30, w + 0.8, -26.8, -0.8, -26.8], '#f6f2e8', '#b8ae9a')
      // tente eteğinde mavi-beyaz fistolar
      c.beginPath()
      for (let k = -0.8; k < w + 0.8; k += 3.2) {
        c.moveTo(k, -26.8)
        c.quadraticCurveTo(k + 1.6, -24.6, k + 3.2, -26.8)
      }
      c.fillStyle = '#2c62c8'
      c.fill()
    },
  },
  // Spree gezi teknesi: beyaz gövde, lacivert şerit, kıçtan başa uzun alçak panorama kabini (cam tavan), kıçta Almanya bayrağı
  berlin: {
    hull: '#f2f2ec',
    hullD: '#9a9ca4',
    stripe: '#1e4e9a',
    port: '#a8cce0',
    deck: ['#a8a29a', '#6a645c', '#e4e0da'],
    ring: '#e8573e',
    flag: null,
    top: (c, t, w, _bow, stern, s) => {
      cabin(c, stern, s, w * 0.7, 9.4, '#f4f4f0', '#9a9ca4', '#3a6a8c')
      // cam tavan: açık turkuaz şerit, ince çerçeveler
      const x0 = Math.min(stern + s * 1.5, stern + s * w * 0.7)
      const x1 = Math.max(stern + s * 1.5, stern + s * w * 0.7)
      poly(c, [x0 + 0.8, -9.8, x1 - 0.8, -9.8, x1 - 2, -11.6, x0 + 2, -11.6], 'rgba(170,220,232,0.9)', '#6a8a9a')
      for (let k = x0 + 4; k < x1 - 2; k += 4) line(c, [k, -9.8, k + 0.4, -11.6], 0.35, '#8aa4b0', false)
      // kıç direğinde siyah-kırmızı-altın bayrak
      const fx = stern - s * 0.6
      line(c, [fx, -0.4, fx, -15], 0.5, '#5a5a62', false)
      const fl = Math.sin(t * 6) * 0.5
      for (const [k, col] of [[0, '#2a2630'], [1, '#d8343a'], [2, '#f6c835']] as const)
        poly(c, [fx, -15 + k * 1.3, fx - s * 5, -14.6 + k * 1.3 + fl, fx - s * 5, -13.3 + k * 1.3 + fl, fx, -13.7 + k * 1.3], col)
    },
  },
  // Tuna yolcu vapuru: koyu yeşil gövde, krem şerit, kemerli pencereli krem kabin, kırmızı bantlı baca, kıçta Macar bayrağı
  budapeste: {
    hull: '#2e5a46',
    hullD: '#173426',
    stripe: '#efe6cc',
    port: '#cfe4d8',
    deck: ['#b88a5a', '#7a5434', '#ecd0a6'],
    ring: '#f6f0e4',
    flag: null,
    top: (c, t, w, _bow, stern, s) => {
      const a = stern + s * 1.5
      const b = stern + s * w * 0.58
      const x0 = Math.min(a, b)
      const x1 = Math.max(a, b)
      shape(c, () => c.roundRect(x0, -9.6, x1 - x0, 9.2, [3, 3, 0.6, 0.6]), '#f2e8d0', '#a8987a')
      // kemerli pencereler
      for (let k = x0 + 1.6; k + 3 < x1 - 1; k += 4.4) shape(c, () => c.roundRect(k, -7.6, 3, 4.4, [1.5, 1.5, 0.3, 0.3]), '#3a5a6a', '#24384a')
      line(c, [x0, -1.4, x1, -1.4], 0.6, '#c8342e', false)
      dab(c, x0 + 3, -8.6, 2, 0.4, 'rgba(255,255,255,0.5)')
      // baca: krem, kırmızı bant, ağır duman
      const fx = stern + s * w * 0.32
      poly(c, [fx - 1.5, -9.4, fx + 1.5, -9.4, fx + 1.2, -15, fx - 1.2, -15], '#f2e8d0', '#a8987a')
      line(c, [fx - 1.3, -13.2, fx + 1.3, -13.2], 1.1, '#c8342e', false)
      for (let i = 0; i < 2; i++) {
        const k = (t * 0.5 + i * 0.5) % 1
        c.globalAlpha = 0.5 * (1 - k)
        dab(c, fx - s * k * 4, -16.4 - k * 4, 1.2 + k * 1.4, 0.9 + k, '#eeeaf0')
        c.globalAlpha = 1
      }
      // kıçta kırmızı-beyaz-yeşil bayrak
      const gx = stern - s * 0.6
      line(c, [gx, -0.4, gx, -14], 0.5, '#5a4632', false)
      const fl = Math.sin(t * 6) * 0.5
      for (const [k, col] of [[0, '#d8343a'], [1, '#fbf6ec'], [2, '#3a9a4a']] as const)
        poly(c, [gx, -14 + k * 1.3, gx - s * 5, -13.6 + k * 1.3 + fl, gx - s * 5, -12.3 + k * 1.3 + fl, gx, -12.7 + k * 1.3], col)
    },
  },
  // Han Nehri su taksisi: ak gövde, gök mavisi şerit, kıçta yuvarlak camlı kabin, damında küçük sarı ışık ve Güney Kore bayrağı
  seul: {
    hull: '#f4f2ec',
    hullD: '#a8a49a',
    stripe: '#2e78c8',
    port: '#9ac4dc',
    deck: ['#9aa4b4', '#5a6474', '#e0e6ee'],
    ring: '#e8573e',
    flag: null,
    top: (c, t, w, _bow, stern, s) => {
      cabin(c, stern, s, w * 0.55, 8.5, '#f4f2ec', '#9a968c', '#2e4e6e')
      const lx = stern + s * w * 0.3
      line(c, [lx, -8.9, lx, -10.6], 0.6, '#5a6474', false)
      dab(c, lx, -11, 0.9, 0.7, '#f6c835')
      const gx = stern - s * 0.6
      line(c, [gx, -0.4, gx, -13], 0.5, '#5a6474', false)
      const fl = Math.sin(t * 6) * 0.4
      poly(c, [gx, -13, gx - s * 5, -12.6 + fl, gx - s * 5, -9.6 + fl, gx, -10], '#fbf8f0', '#9a968c')
      dab(c, gx - s * 2.5, -11.4 + fl * 0.5, 0.9, 0.9, '#c8342e')
      dab(c, gx - s * 2.5, -10.9 + fl * 0.5, 0.9, 0.45, '#2e5ab4')
    },
  },
}

/**
 * Venedik gondolu (teknenin yerine; kural ve boy aynı): uzun, ince, iki ucu kalkık kara-lacivert gövde; pruvada gümüş ferro
 * (altı dişli tarak), kıçta kıvrık uç; güverte boyunca kırmızı kadife şerit ve pirinç süs. Gondolcu güvertenin dışında, kıçtaki
 * yükseltide durur (çizgili tişört, hasır şapka, kırmızı kurdele); giderken uzun küreği suda çeker. Güverte tam boy yürünür.
 */
function drawGondola(c: Ctx, t: number, w: number, moving: boolean, dir: 1 | -1) {
  const bob = Math.sin(t * 2.1) * 0.6
  const tilt = Math.sin(t * 1.6 + 0.8) * 0.02
  c.translate(w / 2, bob)
  c.rotate(tilt)
  c.translate(-w / 2, 0)
  const s = dir
  const bow = dir > 0 ? w : 0
  const stern = dir > 0 ? 0 : w
  const HULL = '#24222e'
  const HULL_D = '#100e18'
  // kıçtaki gondolcu: güvertenin dışında, yükseltide; küreği suya uzanır (gövdenin arkasında kalır)
  const gx = stern - s * 3.4
  const row = moving ? Math.sin(t * 2.6) : Math.sin(t * 0.8) * 0.2
  const hx = gx + s * (1.6 + row * 1.4)
  const hy = -13.6
  line(c, [hx - s * 1.4, hy - 2.6, gx - s * (4.4 - row * 3), 6.4], 0.8, '#8a5a34')
  // gövde: düz güverte, altı kayık karnı; pruva uzun kalkık boyun, kıç kısa kıvrık uç
  shape(
    c,
    () => {
      c.moveTo(stern - s * 3, -0.6)
      c.lineTo(bow, -0.6)
      c.quadraticCurveTo(bow + s * 5, -1, bow + s * 7.4, -8.6)
      c.quadraticCurveTo(bow + s * 6.8, -2, bow + s * 1.6, 5.2)
      c.quadraticCurveTo(w / 2, 8.4, stern - s * 1, 5.4)
      c.quadraticCurveTo(stern - s * 5.4, 2, stern - s * 6.4, -5)
      c.quadraticCurveTo(stern - s * 5.4, -1.2, stern - s * 3, -0.6)
    },
    HULL,
    HULL_D,
  )
  // ferro: pruvada gümüş tarak, altı diş öne bakar
  const fx = bow + s * 7.4
  poly(c, [fx - s * 0.6, -8, fx + s * 0.6, -13.8, fx + s * 2.2, -14.2, fx + s * 1.2, -12.6, fx + s * 0.8, -8.2], '#d8dce4', '#7a808c')
  for (let k = 0; k < 6; k++) line(c, [fx + s * 0.5, -9.2 - k * 0.8, fx + s * 2.2, -9.4 - k * 0.8], 0.45, '#d8dce4', false)
  // kıçtaki kıvrık uç
  line(c, [stern - s * 6.4, -5, stern - s * 6.8, -6.6, stern - s * 5.8, -7.2], 0.8, HULL)
  // gondolcunun durduğu yükselti
  poly(c, [gx - 2, -1.6, gx + 2, -1.6, gx + 1.6, -0.2, gx - 1.6, -0.2], '#3a3442', HULL_D)
  // güverte: koyu cilalı tahta, kenarında kırmızı kadife şerit, pirinç süsler
  poly(c, [stern, -0.4, bow, -0.4, bow, 1.2, stern, 1.2], '#4a3a36', '#241a18')
  line(c, [stern + s * 0.4, -0.2, bow - s * 0.4, -0.2], 0.45, 'rgba(255,220,200,0.35)', false)
  line(c, [stern + s * 1, 2.2, bow - s * 1, 2.2], 0.8, '#b8283a', false)
  for (const k of [0.22, 0.5, 0.78]) dab(c, stern + s * w * k, 3.6, 0.8, 0.6, '#e0b04a')
  lit(c, w * 0.4, 2.4, w * 0.24, 1)
  // gondolcu: koyu pantolon, lacivert-beyaz çizgili tişört, hasır şapka, kırmızı kurdele
  const lean = row * 0.08
  line(c, [gx - 0.6, -1.6, gx - 0.4 + s * lean, -7.8], 1.3, '#2a2a3a')
  line(c, [gx + 0.6, -1.6, gx + s * 0.6 + s * lean, -7.8], 1.3, '#2e2e3e')
  const bx = gx + s * lean * 4
  shape(c, () => c.roundRect(bx - 2.1, -15.6, 4.2, 8.2, 1.4), '#f6f4f0', '#9a9aa8')
  if (!halo) for (let k = 0; k < 4; k++) line(c, [bx - 2, -14.4 + k * 2, bx + 2, -14.4 + k * 2], 0.75, '#1e3a8a', false)
  // kollar küreğe uzanır
  line(c, [bx + s * 0.8, -14.6, hx, hy], 0.9, '#e8b890')
  line(c, [bx - s * 0.6, -14, hx - s * 1.4, hy - 2.4], 0.9, '#e0ac84')
  // baş ve hasır şapka
  ell(c, bx + s * 0.3, -17.8, 1.7, 1.9, '#eab894', '#a06a4a')
  dab(c, bx + s * 1.1, -18.1, 0.3, 0.32, '#3a2620')
  ell(c, bx + s * 0.2, -19.4, 3.2, 0.7, '#e8cc7a', '#9a7a34')
  poly(c, [bx - 1.5, -19.6, bx + 1.7, -19.6, bx + 1.4, -21.6, bx - 1.2, -21.6], '#e8cc7a', '#9a7a34')
  line(c, [bx - 1.5, -19.9, bx + 1.7, -19.9], 0.55, '#d8283a', false)
  // su hattı ve pruvada köpük
  c.fillStyle = 'rgba(60,140,150,0.5)'
  c.fillRect(-9, 4.6, w + 18, 3.4)
  line(c, [-8, 4.6, w + 8, 4.6], 0.5, 'rgba(225,248,250,0.8)', false)
  if (moving) for (let k = 0; k < 3; k++) dab(c, bow + s * (3 + k * 1.6), 4.4 - (k % 2) * 0.5, 1.2 - k * 0.25, 0.5, 'rgba(255,255,255,0.75)')
}

/** hattın havai teli, iki ucundaki direkler ve sokaktaki ray (tramvaylar ortak) */
function tramLine(c: Ctx, wire: [number, number], WIRE: number) {
  for (const px of [wire[0] - 1, wire[1] + 1]) line(c, [px, 10, px, WIRE - 2], 0.9, '#4a4f5a', false)
  line(c, [wire[0] - 1, WIRE, wire[1] + 1, WIRE], 0.4, '#2e323a', false)
  line(c, [wire[0], 10.2, wire[1], 10.2], 0.7, '#8a929e', false)
}

/**
 * Berlin U-Bahn vagonu (tramvayın yerine; kural ve boy aynı): BVG sarısı alçak kapalı vagon, gidiş yönünde yuvarlak burun,
 * koyu pencere kuşağı, iki çift kapı, açık gri çatı, koyu etek, yanda mavi "U" levhası; havai tel yok, hat boyunca traversli ray.
 */
/**
 * New York metrosunun paslanmaz çelik vagonu: gümüş oluklu gövde, mavi kapı şeridi, düz ön yüz ve iri ön cam, ön yüzde
 * renkli daire içinde hat harfi; ray ve traversler U-Bahn'la aynı (yer altında havai tel yok).
 */
function drawSubwayNY(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1) {
  line(c, [wire[0] - 2, 10.2, wire[1] + 2, 10.2], 0.7, '#8a929e', false)
  for (let k = wire[0]; k <= wire[1]; k += 6) line(c, [k - 1.4, 10.9, k + 1.4, 10.9], 0.7, '#6a5a4a', false)
  const shake = busy ? Math.sin(t * 30) * 0.12 : 0
  c.translate(0, shake)
  for (const wx of [6, 10, w - 10, w - 6]) {
    ell(c, wx, 8.2, 1.7, 1.7, '#3a3440', '#24202c')
    dab(c, wx - 0.4, 7.8, 0.4, 0.4, '#9a96a6')
  }
  const S = '#c8ccd4'
  const SD = '#7a808c'
  const nose = dir > 0 ? w : 0
  const s = dir
  shape(c, () => c.roundRect(-1, -27, w + 2, 33.8, [1.6, 1.6, 0.6, 0.6]), S, SD)
  // oluklu çelik: ince dikey çizgiler
  for (let k = 1; k < w; k += 2.2) line(c, [k, -8, k, 3], 0.3, 'rgba(110,116,128,0.55)', false)
  poly(c, [-1, 3.6, w + 1, 3.6, w + 0.6, 6.8, -0.6, 6.8], '#4a4650', '#2a2630')
  poly(c, [-1.2, -1, w + 1.2, -1, w + 1.2, 0.6, -1.2, 0.6], '#8a8690', '#5a5660')
  // pencereler ve mavi şerit
  const n = Math.max(2, Math.round(w / 12))
  const pw = (w - 2) / n
  for (let i = 0; i < n; i++) {
    const x0 = 1 + i * pw
    poly(c, [x0 + 1, -23.4, x0 + pw - 1, -23.4, x0 + pw - 1, -13, x0 + 1, -13], 'rgba(150,176,196,0.85)', '#5a606c')
    dab(c, x0 + pw * 0.35, -21, pw * 0.18, 1.4, 'rgba(255,255,255,0.45)')
  }
  line(c, [-1, -10.4, w + 1, -10.4], 1.2, '#2e5ab8', false)
  // ön yüzde hat dairesi (turuncu, beyaz harf) ve farlar
  const fx = nose - s * 3.4
  ell(c, fx, -18, 2.2, 2.2, '#f2742a', '#a8461a')
  line(c, [fx - 0.6, -16.8, fx - 0.6, -19.2, fx + 0.8, -19.2], 0.5, '#ffffff', false)
  line(c, [fx - 0.6, -18, fx + 0.5, -18], 0.5, '#ffffff', false)
  poly(c, [-1.6, -29.4, w + 1.6, -29.4, w + 0.8, -26.6, -0.8, -26.6], '#a8acb4', '#6a6e78')
  lit(c, w * 0.3, -18, w * 0.24, 1.4)
  ell(c, nose + s * 1.6, 0.4, 0.8, 0.8, '#fff2c0', '#b8901c')
}

function drawUBahn(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1) {
  // ray ve traversler
  line(c, [wire[0] - 2, 10.2, wire[1] + 2, 10.2], 0.7, '#8a929e', false)
  for (let k = wire[0]; k <= wire[1]; k += 6) line(c, [k - 1.4, 10.9, k + 1.4, 10.9], 0.7, '#6a5a4a', false)
  const shake = busy ? Math.sin(t * 30) * 0.12 : 0
  c.translate(0, shake)
  for (const wx of [6, 10, w - 10, w - 6]) {
    ell(c, wx, 8.2, 1.7, 1.7, '#3a3440', '#24202c')
    dab(c, wx - 0.4, 7.8, 0.4, 0.4, '#9a96a6')
  }
  const Y = '#f6c81e'
  const YD = '#a8800a'
  const nose = dir > 0 ? w : 0
  const back = dir > 0 ? 0 : w
  const s = dir
  // gövde: arka düz, burun yuvarlak (gidiş yönünde)
  shape(
    c,
    () => {
      c.moveTo(back - s * 1, -26)
      c.lineTo(nose - s * 5, -26)
      c.quadraticCurveTo(nose + s * 2.2, -25.4, nose + s * 2.4, -16)
      c.lineTo(nose + s * 2, 6.8)
      c.lineTo(back - s * 1, 6.8)
    },
    Y,
    YD,
  )
  // etek: koyu gri, altta kızaklar
  poly(c, [back - s * 1, 3.4, nose + s * 2, 3.4, nose + s * 1.8, 6.8, back - s * 1, 6.8], '#4a4650', '#2a2630')
  // taban: güverte
  poly(c, [-1.2, -1, w + 1.2, -1, w + 1.2, 0.6, -1.2, 0.6], '#8a8690', '#5a5660')
  // pencere kuşağı: koyu cam şerit, ışık yansıması; burunda sürücü camı
  const x0 = Math.min(back + s * 1, nose - s * 4)
  const x1 = Math.max(back + s * 1, nose - s * 4)
  poly(c, [x0, -22.6, x1, -22.6, x1, -12.4, x0, -12.4], 'rgba(64,84,100,0.72)', '#5a4a14')
  for (let k = x0 + 7; k < x1 - 2; k += 7) line(c, [k, -22.6, k, -12.4], 0.7, Y, false)
  poly(c, [nose - s * 3, -22.4, nose + s * 1, -22, nose + s * 1.8, -14.6, nose - s * 3, -12.6], 'rgba(64,84,100,0.8)', '#5a4a14')
  dab(c, x0 + (x1 - x0) * 0.3, -20.4, (x1 - x0) * 0.16, 1, 'rgba(255,255,255,0.4)')
  // kapılar: iki çift, ince koyu çerçeve
  for (const k of [0.3, 0.7]) {
    const dx = back + s * w * k
    line(c, [dx - 2.6, -22.4, dx - 2.6, 3.2, dx + 2.6, 3.2, dx + 2.6, -22.4], 0.45, '#a8800a', false)
    line(c, [dx, -22.4, dx, 3.2], 0.4, '#a8800a', false)
  }
  // çatı: açık gri, yuvarlak
  shape(c, () => c.roundRect(Math.min(back, nose) - 0.4, -28, w + 1.4, 2.6, 1.3), '#c8c8cc', '#7a7a84')
  // yanda U levhası: mavi kare, beyaz U
  const ux = back + s * w * 0.5
  shape(c, () => c.roundRect(ux - 1.8, -11, 3.6, 3.6, 0.5), '#1a5ab0', '#0c2e66')
  line(c, [ux - 0.8, -10.2, ux - 0.8, -8.6, ux + 0.8, -8.6, ux + 0.8, -10.2], 0.5, '#ffffff', false)
  lit(c, w * 0.3, -18, w * 0.24, 1.4)
  // farlar
  ell(c, nose + s * 1.6, 0.4, 0.8, 0.8, '#fff2c0', '#b8901c')
}

/**
 * Budapeşte'nin sarı tramvayı (2 numara hat, Ganz vagonu): kapalı sarı gövde, pencere altında beyaz şerit, düz ön yüz ve iri
 * ön cam, koyu etek, çatıda elmas pantograf, önde hat numarası levhası; havai tel, direk ve ray diğer tramvaylarla aynı.
 */
function drawTramBp(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1) {
  const WIRE = -44
  tramLine(c, wire, WIRE)
  for (const wx of [7, w - 7]) {
    ell(c, wx, 8, 2.2, 2.2, '#3a3440', '#24202c')
    dab(c, wx - 0.6, 7.4, 0.6, 0.6, '#9a96a6')
  }
  const Y = '#f4c21a'
  const YD = '#a8780e'
  // pantograf: çatıdan tele elmas kollar
  const mx = w / 2
  const k = busy ? Math.sin(t * 9) * 0.4 : 0
  line(c, [mx - 4, -32, mx - 1.5, -38 + k, mx + 3, WIRE + 0.8, mx - 3, WIRE + 0.8], 0.6, '#3a3e48', false)
  line(c, [mx + 4, -32, mx + 1.5, -38 + k, mx - 3, WIRE + 0.8], 0.6, '#3a3e48', false)
  // gövde ve etek
  shape(c, () => c.roundRect(-1, -30, w + 2, 36.8, [2.4, 2.4, 0.6, 0.6]), Y, YD)
  poly(c, [-1, 3.6, w + 1, 3.6, w + 0.6, 6.8, -0.6, 6.8], '#4a4650', '#2a2630')
  poly(c, [-1.2, -1, w + 1.2, -1, w + 1.2, 0.6, -1.2, 0.6], '#8a8690', '#5a5660')
  // pencereler: iri, koyu çerçeveli; altlarında beyaz şerit
  const n = Math.max(2, Math.round(w / 12))
  const pw = (w - 2) / n
  for (let i = 0; i < n; i++) {
    const x0 = 1 + i * pw
    poly(c, [x0 + 0.7, -25.4, x0 + pw - 0.7, -25.4, x0 + pw - 0.7, -12, x0 + 0.7, -12], 'rgba(196,222,232,0.85)', '#6a5a2a')
    dab(c, x0 + pw * 0.35, -22.4, pw * 0.18, 1.6, 'rgba(255,255,255,0.45)')
  }
  line(c, [-1, -9.6, w + 1, -9.6], 1.4, '#fbf6ec', false)
  line(c, [-1, -27.6, w + 1, -27.6], 0.5, '#fbf6ec', false)
  // çatı: açık gri
  poly(c, [-1.6, -32.4, w + 1.6, -32.4, w + 0.8, -29.6, -0.8, -29.6], '#d4d2cc', '#8a8880')
  // önde hat numarası: koyu levha, sarı "2"
  const fx = dir > 0 ? w - 6 : 0.4
  poly(c, [fx, -29.4, fx + 5.6, -29.4, fx + 5.6, -26.4, fx, -26.4], '#2a2630')
  line(c, [fx + 2, -28.7, fx + 3.4, -28.7, fx + 3.4, -27.9, fx + 2, -27.2, fx + 3.6, -27.2], 0.5, '#f6c835', false)
  lit(c, w * 0.3, -20, w * 0.22, 1.4)
  ell(c, dir > 0 ? w + 0.6 : -0.6, 2, 0.9, 0.9, '#fff2c0', '#b8901c')
}

function drawBoat(c: Ctx, t: number, w: number, moving: boolean, dir: 1 | -1, sk: BoatSkin) {
  // sallantı: su yüzünde yavaş iniş çıkış ve hafif yatma (fizik sabit; yalnız çizim)
  const bob = Math.sin(t * 2.1) * 0.7
  const tilt = Math.sin(t * 1.6 + 0.8) * 0.025
  c.translate(w / 2, bob)
  c.rotate(tilt)
  c.translate(-w / 2, 0)
  const bow = dir > 0 ? w : 0
  const stern = dir > 0 ? 0 : w
  const s = dir
  // gövde: gidiş yönünde yukarı kıvrılan baş, kıç düz; kendi koyusundan hat, alt yarısı serin gölge
  poly(c, [stern, 0.6, bow - s * 4, 0.6, bow + s * 1.6, -2.2, bow - s * 1.5, 6.4, stern + s * 2, 7.6, stern, 5.4], sk.hull, sk.hullD)
  // şerit ve lomboz sırası
  line(c, [stern + s * 1, 3, bow - s * 3, 3], 1.1, sk.stripe, false)
  if (sk.port) for (let k = 7; k < w - 8; k += 9) dab(c, dir > 0 ? k : w - k, 4.8, 1, 0.8, sk.port)
  // üst yapı (kabin, baca, tente): güvertenin ardında, yolcunun arkasında kalır
  sk.top?.(c, t, w, bow, stern, s)
  // güverte: üstte ılık ışık bandı (sol üstten), uçta korkuluk direkleri (yürüme yolunu kapatmaz)
  poly(c, [stern, -0.4, bow - s * 4, -0.4, bow - s * 4, 1.2, stern, 1.2], sk.deck[0], sk.deck[1])
  line(c, [stern + s * 0.5, -0.2, bow - s * 5, -0.2], 0.45, sk.deck[2], false)
  // can simidi (gövde yanında)
  if (sk.ring) ring(c, stern + s * 9, 3.6, 1.5, 0.9, sk.ring)
  // kıçta küçük bayrak, rüzgârda dalgalanır
  if (sk.flag) {
    line(c, [stern + s * 1.2, 0, stern + s * 1.2, -9], 0.5, '#5a4632', false)
    const fl = Math.sin(t * 6) * 0.6
    poly(c, [stern + s * 1.2, -9, stern - s * 3.6, -8.4 + fl, stern + s * 1.2, -6.6], sk.flag)
  }
  lit(c, w * 0.35, 1.6, w * 0.22, 1.2)
  // su hattı: gövdenin altı suya gömülü görünür (yarı saydam su bandı), giderken pruvada köpük
  c.fillStyle = 'rgba(70,160,180,0.5)'
  c.fillRect(-2, 4.6, w + 4, 3.4)
  line(c, [-1, 4.6, w + 1, 4.6], 0.5, 'rgba(225,248,250,0.8)', false)
  if (moving) for (let k = 0; k < 3; k++) dab(c, bow + s * (1 + k * 1.6), 4.4 - (k % 2) * 0.5, 1.2 - k * 0.25, 0.5, 'rgba(255,255,255,0.75)')
}

/**
 * Hacienda truck (Mérida, in place of the tram): a flat plank wagon on narrow rails, bales of pale sisal lashed under the deck and
 * a green agave bundle at the back. No wire, no roof; the load shivers before it leaves and the spokes turn on the line's clock.
 */
function drawSisalTruck(c: Ctx, t: number, w: number, wire: [number, number], moving: boolean, busy: boolean, dir: 1 | -1) {
  // timber trestle: leaning legs that sink into the haze of the pit, a long beam, the narrow rail on it, a buffer at both ends
  const legs = c.createLinearGradient(0, 12, 0, 40)
  legs.addColorStop(0, '#80583c')
  legs.addColorStop(1, 'rgba(128,88,60,0)')
  c.strokeStyle = legs
  c.lineWidth = 1.6
  c.beginPath()
  const bays = Math.max(1, Math.round((wire[1] - wire[0]) / 44))
  for (let k = 0; k <= bays; k++) {
    const x = wire[0] + ((wire[1] - wire[0]) * k) / bays
    for (const s of [-1, 1]) {
      c.moveTo(x + s, 12)
      c.lineTo(x + s * 5, 40)
    }
    c.moveTo(x - 3, 24)
    c.lineTo(x + 3, 24)
  }
  c.stroke()
  line(c, [wire[0], 12.2, wire[1], 12.2], 2.6, '#6e4628', false)
  line(c, [wire[0], 11.8, wire[1], 11.8], 1.4, '#a87850', false)
  line(c, [wire[0], 10.2, wire[1], 10.2], 0.8, '#c8b4a4', false)
  for (const px of [wire[0] - 1, wire[1] + 1]) line(c, [px, 11.5, px, 1], 1.6, '#8a6040')
  const shake = busy && !moving ? Math.sin(t * 26) * 0.25 : 0
  // spoked iron wheels
  const spin = moving ? t * 7 * dir : 0
  for (const wx of [7, w - 7]) {
    ell(c, wx, 7.8, 2.4, 2.4, '#6a5a5c', '#3a3036')
    for (let k = 0; k < 3; k++) {
      const a = spin + (k * Math.PI) / 3
      line(c, [wx - Math.cos(a) * 1.8, 7.8 - Math.sin(a) * 1.8, wx + Math.cos(a) * 1.8, 7.8 + Math.sin(a) * 1.8], 0.4, '#b8a49c', false)
    }
  }
  // bales slung under the planks: combed fibre, tied twice
  const n = Math.max(2, Math.round((w - 6) / 13))
  const step = (w - 4) / n
  for (let k = 0; k < n; k++) {
    const x = 2 + k * step + shake
    poly(c, [x + 0.5, 0.4, x + step - 0.5, 0.4, x + step - 0.9, 5.8, x + 0.9, 5.8], k % 2 ? '#ecd8a0' : '#f4e4b4', '#a4844c')
    for (let j = 1; j < 5; j++) line(c, [x + (step * j) / 5, 1.4, x + (step * j) / 5 + 0.3, 5], 0.25, '#c8a868', false)
    for (const f of [0.28, 0.72]) line(c, [x + step * f, 0.4, x + step * f, 5.8], 0.55, '#8c5c34', false)
  }
  // plank deck (where you walk) with iron corners
  poly(c, [-1.2, -1, w + 1.2, -1, w + 1.2, 0.8, -1.2, 0.8], '#b07c4c', '#6e4628')
  for (let x = 6; x < w; x += 8) line(c, [x, -0.8, x, 0.6], 0.3, '#7c5230', false)
  line(c, [-0.8, -0.8, w + 0.8, -0.8], 0.35, '#e4b880', false)
  for (const x of [-1.2, w - 0.8]) poly(c, [x, -1, x + 2, -1, x + 2, 0.8, x, 0.8], '#7c7078', '#463c44')
  // the mule's tow ring on the leading end
  const hx = dir > 0 ? w + 2.4 : -2.4
  ell(c, hx, 1.6, 1, 1, '#8c7c80', '#463c44')
}

function drawTram(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean) {
  const WIRE = -44
  // havai tel ve hattın iki ucunda direk (tel boyunca), sokakta ray
  for (const px of [wire[0] - 1, wire[1] + 1]) line(c, [px, 10, px, WIRE - 2], 0.9, '#4a4f5a', false)
  line(c, [wire[0] - 1, WIRE, wire[1] + 1, WIRE], 0.4, '#2e323a', false)
  line(c, [wire[0], 10.2, wire[1], 10.2], 0.7, '#8a929e', false)
  // tekerlekler ve şasi
  for (const wx of [7, w - 7]) {
    ell(c, wx, 8, 2.2, 2.2, '#3a3440', '#24202c')
    dab(c, wx - 0.6, 7.4, 0.6, 0.6, '#9a96a6')
  }
  // gövde: kırmızı alt panel, krem şerit (Prag/Viyana tramvayları); kendi koyusundan hat
  poly(c, [-1, -0.2, w + 1, -0.2, w + 0.4, 6.8, -0.4, 6.8], '#c8382e', '#8a2420')
  line(c, [0, 2.2, w, 2.2], 1, '#f0e2c0', false)
  lit(c, w * 0.3, 1.4, w * 0.2, 1.1)
  // taban: güverte (yürünen yer), ılık ışık bandı
  poly(c, [-1.2, -1, w + 1.2, -1, w + 1.2, 0.6, -1.2, 0.6], '#9a6a3e', '#6a4426')
  // açık vagonun dört ince direği ve tente
  for (const px of [0.6, w * 0.34, w * 0.66, w - 0.6]) line(c, [px, -1, px, -31], 0.7, '#e6d6b0', false)
  poly(c, [-2.4, -34, w + 2.4, -34, w + 1.4, -30.6, -1.4, -30.6], '#f0e2c0', '#b8a27a')
  line(c, [-2, -33.6, w + 2, -33.6], 0.5, '#fff6e0', false)
  line(c, [-1.4, -30.8, w + 1.4, -30.8], 0.8, '#c8382e', false)
  // pantograf: tenteden tele elmas kollar; kalkarken hafifçe kıpırdar
  const mx = w / 2
  const k = busy ? Math.sin(t * 9) * 0.4 : 0
  line(c, [mx - 4, -34, mx - 1.5, -39 + k, mx + 3, WIRE + 0.8, mx - 3, WIRE + 0.8], 0.6, '#3a3e48', false)
  line(c, [mx + 4, -34, mx + 1.5, -39 + k, mx - 3, WIRE + 0.8], 0.6, '#3a3e48', false)
  // ön direkte pirinç çan (binince sallanır)
  const swing = busy ? Math.sin(t * 14) * 0.5 : 0
  c.save()
  c.translate(w - 0.6, -27)
  c.rotate(swing)
  ell(c, 0, 2, 1.6, 1.7, '#e0b04a', '#9a6e24')
  dab(c, -0.5, 1.4, 0.5, 0.5, '#fff2c0')
  c.restore()
}

/**
 * Lizbon'un 28 numara tramvayı (Remodelado): kapalı sarı vagon, krem çatı, ahşap çerçeveli pencereler, tek tel çubuğu
 * (pantograf yok: ucunda tekerlekli sırık gidişin tersine yatar), önde hat tabelası. Havai tel, direkler ve ray aynı.
 */
function drawTram28(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1) {
  const WIRE = -44
  for (const px of [wire[0] - 1, wire[1] + 1]) line(c, [px, 10, px, WIRE - 2], 0.9, '#4a4f5a', false)
  line(c, [wire[0] - 1, WIRE, wire[1] + 1, WIRE], 0.4, '#2e323a', false)
  line(c, [wire[0], 10.2, wire[1], 10.2], 0.7, '#8a929e', false)
  for (const wx of [7, w - 7]) {
    ell(c, wx, 8, 2.2, 2.2, '#3a3440', '#24202c')
    dab(c, wx - 0.6, 7.4, 0.6, 0.6, '#9a96a6')
  }
  const Y = '#f2c230'
  const YD = '#a8780e'
  // tel çubuğu: çatıdan tele, gidişin tersine yatık; kalkarken titrer
  const mx = w / 2
  const k = busy ? Math.sin(t * 9) * 0.4 : 0
  line(c, [mx + dir * 3, -33, mx - dir * 8, WIRE + 1 + k], 0.6, '#3a3e48', false)
  ell(c, mx - dir * 8, WIRE + 0.6 + k, 0.9, 0.9, '#5a5e68')
  // gövde: alt panel, pencere kuşağı (yolcu önünde durur), üst panel, krem çatı
  poly(c, [-1, -0.2, w + 1, -0.2, w + 0.4, 6.8, -0.4, 6.8], Y, YD)
  line(c, [0, 2.4, w, 2.4], 0.8, '#f6ecd4', false)
  shape(c, () => c.roundRect(-1, -30, w + 2, 30, 2.4), Y, YD)
  // pencereler: ahşap çerçeve, soluk cam (arkası seçilir)
  const n = Math.max(2, Math.round(w / 11))
  const pw = (w - 2) / n
  for (let i = 0; i < n; i++) {
    const x0 = 1 + i * pw
    poly(c, [x0 + 0.7, -25, x0 + pw - 0.7, -25, x0 + pw - 0.7, -10, x0 + 0.7, -10], 'rgba(204,228,236,0.85)', '#7a5a34')
    dab(c, x0 + pw * 0.35, -22, pw * 0.18, 1.6, 'rgba(255,255,255,0.45)')
  }
  line(c, [-1, -8, w + 1, -8], 0.9, '#f6ecd4', false)
  poly(c, [-2, -33.4, w + 2, -33.4, w + 1, -29.6, -1, -29.6], '#f4ecd8', '#b8a27a')
  line(c, [-1.6, -33, w + 1.6, -33], 0.5, '#fffaf0', false)
  // önde hat tabelası: koyu kutu, açık hat
  const fx = dir > 0 ? w - 7 : 1
  poly(c, [fx, -32.6, fx + 6, -32.6, fx + 6, -30.2, fx, -30.2], '#2a2630')
  line(c, [fx + 1.4, -31.4, fx + 4.6, -31.4], 0.6, '#f6c835', false)
  lit(c, w * 0.3, -20, w * 0.22, 1.4)
  // ön direkte çan
  const swing = busy ? Math.sin(t * 14) * 0.5 : 0
  c.save()
  c.translate(dir > 0 ? w - 0.6 : 0.6, -27)
  c.rotate(swing)
  ell(c, 0, 2, 1.4, 1.5, '#e0b04a', '#9a6e24')
  c.restore()
}

/**
 * Rio'nun Santa Teresa bondinhosu (tramvayın yerine; kural ve boy aynı): yanları açık sarı vagon, ahşap sıralar ve ince
 * direkler (yolcu ortada görünür), üstte yeşil kenarlı tente çatı, havai tel ve tel çubuğu. Basamakta durmak burada gelenek:
 * yan basamak tahtası gövdenin altından taşar. Kalkarken çan sallanır.
 */
function drawBondinho(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1) {
  const WIRE = -44
  for (const px of [wire[0] - 1, wire[1] + 1]) line(c, [px, 10, px, WIRE - 2], 0.9, '#4a4f5a', false)
  line(c, [wire[0] - 1, WIRE, wire[1] + 1, WIRE], 0.4, '#2e323a', false)
  line(c, [wire[0], 10.2, wire[1], 10.2], 0.7, '#8a929e', false)
  for (const wx of [7, w - 7]) {
    ell(c, wx, 8, 2.2, 2.2, '#3a3440', '#24202c')
    dab(c, wx - 0.6, 7.4, 0.6, 0.6, '#9a96a6')
  }
  const Y = '#f4c42c'
  const YD = '#a8780e'
  const G = '#2a8a4e'
  const mx = w / 2
  const k = busy ? Math.sin(t * 9) * 0.4 : 0
  line(c, [mx + dir * 3, -32, mx - dir * 8, WIRE + 1 + k], 0.6, '#3a3e48', false)
  ell(c, mx - dir * 8, WIRE + 0.6 + k, 0.9, 0.9, '#5a5e68')
  // alt gövde ve yan basamak tahtası
  poly(c, [-1, -6, w + 1, -6, w + 0.4, 6.6, -0.4, 6.6], Y, YD)
  line(c, [-0.6, -1.6, w + 0.6, -1.6], 0.8, G, false)
  poly(c, [-2.4, 3.2, w + 2.4, 3.2, w + 2.4, 4.8, -2.4, 4.8], '#7a5634', '#4a3220')
  // açık yan: ahşap sıra arkalıkları ve ince direkler (cam yok, arkası görünür)
  const n = Math.max(2, Math.round(w / 9))
  const pw = w / n
  for (let i = 1; i < n; i++) line(c, [i * pw - 1.6, -6, i * pw - 1.6, -12.4], 0.9, '#8a5e34', false)
  for (let i = 0; i <= n; i++) line(c, [i * pw, -6, i * pw, -29.4], 0.8, '#c8961e', false)
  // tente çatı: krem üst, yeşil kenar şeridi; önde hat tabelası
  poly(c, [-2.4, -33.6, w + 2.4, -33.6, w + 1.4, -29.2, -1.4, -29.2], '#f4ecd8', '#b8a27a')
  line(c, [-1.6, -29.8, w + 1.6, -29.8], 1, G, false)
  line(c, [-2, -33.2, w + 2, -33.2], 0.5, '#fffaf0', false)
  const fx = dir > 0 ? w - 7 : 1
  poly(c, [fx, -28.6, fx + 6, -28.6, fx + 6, -26.2, fx, -26.2], '#2a2630')
  line(c, [fx + 1.4, -27.4, fx + 4.6, -27.4], 0.6, '#f6c835', false)
  lit(c, w * 0.3, -2, w * 0.22, 1.2)
  // ön direkte çan
  const swing = busy ? Math.sin(t * 14) * 0.5 : 0
  c.save()
  c.translate(dir > 0 ? w - 0.6 : 0.6, -24)
  c.rotate(swing)
  ell(c, 0, 2, 1.4, 1.5, '#e0b04a', '#9a6e24')
  c.restore()
}

/**
 * Londra'nın kırmızı iki katlı otobüsü (tramvayın yerine; kural ve boy aynı): iki pencere katı (yolcu önünde durur), katlar
 * arasında krem çizgi, yuvarlak çatı, önde hat tabelası ve far. Havai tel, direk ve ray yok; yolda yumuşak gölge.
 */
function drawBus(c: Ctx, t: number, w: number, busy: boolean, dir: 1 | -1) {
  const R = '#d4302a'
  const RD = '#8a1a16'
  dab(c, w / 2, 10.2, w / 2 + 3, 1, 'rgba(30,20,30,0.3)')
  const shake = busy ? Math.sin(t * 30) * 0.15 : 0
  c.translate(0, shake)
  // tekerlekler: siyah lastik değil koyu gri, kırmızı jant
  for (const wx of [7, w - 7]) {
    ell(c, wx, 7.6, 2.6, 2.6, '#3a3640', '#24202c')
    ell(c, wx, 7.6, 1.2, 1.2, RD)
    dab(c, wx - 0.7, 6.9, 0.6, 0.6, '#9a96a6')
  }
  poly(c, [-1, -0.2, w + 1, -0.2, w + 0.6, 6.4, -0.6, 6.4], R, RD)
  // gövde: iki kat, yuvarlak çatı
  shape(c, () => c.roundRect(-1.2, -31, w + 2.4, 31, [3.6, 3.6, 0.8, 0.8]), R, RD)
  const n = Math.max(2, Math.round(w / 10))
  const pw = (w - 2) / n
  for (const [top, bot] of [[-27.4, -18.6], [-13.6, -3.4]] as const)
    for (let i = 0; i < n; i++) {
      const x0 = 1 + i * pw
      poly(c, [x0 + 0.6, top, x0 + pw - 0.6, top, x0 + pw - 0.6, bot, x0 + 0.6, bot], 'rgba(196,220,234,0.86)', '#5a1612')
      dab(c, x0 + pw * 0.32, top + 1.8, pw * 0.16, 1.4, 'rgba(255,255,255,0.45)')
    }
  // katlar arası krem çizgi, çatı ışığı
  line(c, [-1, -16, w + 1, -16], 0.9, '#f2e6c8', false)
  line(c, [1.4, -30.2, w - 1.4, -30.2], 0.5, 'rgba(255,214,200,0.6)', false)
  lit(c, w * 0.3, -24, w * 0.24, 1.6)
  // önde hat tabelası (koyu, kehribar yazı izi) ve far
  const fx = dir > 0 ? w - 8 : 1
  poly(c, [fx, -17.6, fx + 7, -17.6, fx + 7, -14.6, fx, -14.6], '#2a2630')
  line(c, [fx + 1.2, -16.1, fx + 5.8, -16.1], 0.6, '#f6c835', false)
  ell(c, dir > 0 ? w + 0.4 : -0.4, 4.2, 0.9, 0.9, '#fff2c0', '#b8901c')
}

/**
 * Açılır köprü (sim DRAWBRIDGE): (x, y) köprünün sol üst köşesi (ekran pikseli), n karo. open (0..1): 0 inik (beyaz boyalı
 * tahta güverte, ince korkuluk, altta kiriş), 1 kalkık (iki kanat uçlarındaki menteşeden dikilir: Amsterdam'ın Magere Brug'u).
 * Köprü başlarında sarı uyarı lambası: warn iken yanıp söner (kalkmak üzere ya da üstündekini bekliyor). Tehlike değil
 * uyarıdır: siyah mürekkep yok.
 */
export function drawDrawbridge(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, n: number, open: number, warn: boolean): void {
  begin(c, x, y, sc)
  try {
    const L = n * 16
    const half = L / 2
    const a = open * 1.32
    // menteşe kirişleri (iki uçta, taşın üstünde)
    for (const hx of [0, L]) ell(c, hx, 2, 2, 2, '#6a5a44', '#3e3428')
    // kanatlar: her biri kendi ucundaki menteşe çevresinde döner
    for (const side of [-1, 1] as const) {
      c.save()
      c.translate(side < 0 ? 0 : L, 0)
      c.rotate(side < 0 ? -a : a)
      const x0 = side < 0 ? 0 : -half
      const x1 = side < 0 ? half : 0
      poly(c, [x0, 0, x1, 0, x1, 4.2, x0, 4.2], '#e2d6bc', '#9a8a6a')
      line(c, [x0 + 0.4, 0.5, x1 - 0.4, 0.5], 0.5, '#fff8e6', false)
      for (let k = x0 + 4; k < x1 - 1; k += 4) line(c, [k, 1.2, k, 4], 0.35, '#a89a7a', false)
      // ince korkuluk: kanat kalkarken solar (dik kanatta merdiven gibi okunmasın)
      const rail = Math.max(0, 1 - open * 1.8)
      if (rail > 0) {
        c.globalAlpha = rail
        line(c, [x0 + 1, -6.5, x1 - 1, -6.5], 0.55, '#f4ecdc', false)
        for (let k = x0 + 2; k < x1; k += 6) line(c, [k, 0, k, -6.5], 0.4, '#d8ccb0', false)
        c.globalAlpha = 1
      }
      c.restore()
    }
    // köprü başı lambaları: iki uçta direk, sarı ışık (uyarıda yanıp söner)
    const on = warn && Math.sin(t * 11) > -0.2
    for (const px of [-2.5, L + 2.5]) {
      line(c, [px, 0, px, -13], 0.8, '#5a4e3e', false)
      if (on) {
        c.save()
        c.translate(px, -14.5)
        glow(c, 4.2, 'rgba(255,214,80,0.55)')
        c.restore()
      }
      ell(c, px, -14.5, 1.6, 1.6, on ? '#ffd23a' : '#8a7a4a', on ? '#b8901c' : '#5a4e30')
    }
  } finally {
    end(c)
  }
}

/**
 * Yangın merdiveni (sim LADDER, FIRE_ESCAPE): (x, y) merdivenin tepe karosunun sol üst köşesi (ekran pikseli), n karo boy, ext
 * (px) inik uzunluk. New York'un dökme demir merdiveni: koyu yeşile boyalı iki dikme ve basamaklar; tepede sahanlığa takılan
 * kanca. Toplanıkken aşağı kayan bölüm üst bölümün önünde katlanmış durur (iki kat dikme); iner ya da toplanırken o bölüm
 * aşağı yukarı kayar. warn (0..1) iken tıngırdar: hafifçe titrer, basamaklarda pas rengi parıltı. Tehlike değildir: siyah
 * mürekkep yok, demir kendi koyusundan hatla çizilir.
 */
export function drawFireLadder(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, n: number, ext: number, fold: number, warn: number, bamboo = false): void {
  begin(c, x, y, sc)
  try {
    const [IRON, DARK, LIGHT] = bamboo ? ['#c89a4c', '#5a3a1c', '#ffe6a0'] : ['#3e5a50', '#24382f', '#7fa292']
    const jig = warn > 0 ? Math.sin(t * 46) * 0.7 * warn : 0
    const ladder = (top: number, bot: number, dx: number, a: number) => {
      c.globalAlpha = a
      // dikmeler: ışık sol üstten, sol dikmenin sol yüzü açık
      for (const rx of [3, 13]) {
        poly(c, [rx - 1 + dx, top, rx + 1 + dx, top, rx + 1 + dx, bot, rx - 1 + dx, bot], IRON, DARK)
        line(c, [rx - 0.6 + dx, top + 0.6, rx - 0.6 + dx, bot - 0.6], 0.35, LIGHT, false)
      }
      // basamaklar dörder piksel arayla
      for (let ry = top + 3; ry < bot - 0.5; ry += 4) {
        line(c, [3.6 + dx, ry, 12.4 + dx, ry], 1.1, IRON)
        line(c, [3.8 + dx, ry - 0.4, 12.2 + dx, ry - 0.4], 0.3, LIGHT, false)
      }
      c.globalAlpha = 1
    }
    // sabit üst bölüm (fold) ve kayan alt bölüm: alt bölümün ucu ext'te
    ladder(0, fold, 0, 1)
    const slide = Math.max(0, ext - fold)
    const lower = n * 16 - fold
    if (lower > 0) {
      // kayan bölüm: toplanıkken üst bölümün önünde (yarım piksel sağda), inince altına uzanır
      const top = fold + slide - lower
      const clipTop = Math.max(0, top)
      c.save()
      c.beginPath()
      c.rect(-2, clipTop - 0.5, 20, fold + slide - clipTop + 1)
      c.clip()
      ladder(top, fold + slide, 0.6 + jig, 1)
      c.restore()
      // dipte ağırlık topuzu (karşı ağırlıklı merdivenin ucu)
      ell(c, 8 + 0.6 + jig, fold + slide - 0.6, 1.4, 1, DARK, '#14221c')
    }
    // tepede sahanlığa takılan kanca
    line(c, [3, 0, 3, -3, 8, -4, 13, -3, 13, 0], 0.9, DARK)
    if (warn > 0) {
      // tıngırtı: basamaklarda kısa pas rengi pırıltı
      c.globalAlpha = 0.5 * warn * (0.6 + 0.4 * Math.sin(t * 23))
      for (let ry = 3; ry < fold + slide; ry += 8) dab(c, 8 + jig, ry, 3.2, 0.7, '#ffb46a')
      c.globalAlpha = 1
    }
  } finally {
    end(c)
  }
}

/** evren renkleri: Gün (güneş taşı, altın kum taşı) ve Gölge (gölge taşı, mor-lacivert); [dolgu, gölge, ışık] */
export const REALM_COLORS: Record<0 | 1, [string, string, string]> = { 0: ['#e6b45c', '#9a6a2c', '#fff0c0'], 1: ['#7a62c4', '#3e2c78', '#cdbfff'] }

/** öbür evrendeki taşın hayaleti: boyalı manzarada seçilecek kadar dolgu, kesik hat ve biçim işareti (güneş daire, gölge hilal) */
function ghostStone(c: Ctx, t: number, realm: 0 | 1, fill: string, light: string, a: number) {
  const beat = Math.sin(t * 2) * 0.06
  c.globalAlpha = (0.2 + beat) * a
  c.fillStyle = fill
  c.fillRect(1, 1, 14, 14)
  c.globalAlpha = (0.62 + beat) * a
  c.setLineDash([2.2, 1.6])
  c.strokeStyle = light
  c.lineWidth = 0.9
  c.strokeRect(1, 1, 14, 14)
  c.setLineDash([])
  c.beginPath()
  if (realm === 0) {
    c.arc(8, 8, 2.8, 0, TAU)
    c.stroke()
  } else {
    // dolu hilal: yalnız yay "C" harfi gibi okunuyordu
    c.arc(8, 8, 3.8, Math.PI * 0.35, Math.PI * 1.65)
    c.arc(9.8, 8, 3, Math.PI * 1.55, Math.PI * 0.45, true)
    c.fillStyle = light
    c.fill()
  }
}

/**
 * Evren taşı: kendi evreninde katı, boyalı taş (güneşte ışınlı daire, gölgede hilal kazıması); öbür evrende kesik hatlı soluk
 * hayalet (içinden geçilir). (x, y) karonun sol üst köşesi (ekran pikseli); k (0..1) geçişte yumuşak belirme.
 * Renk körü için biçim ikinci işarettir: güneş yuvarlak, gölge hilal.
 */
export function drawRealmStone(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, realm: 0 | 1, k: number): void {
  const [fill, dark, light] = REALM_COLORS[realm]
  begin(c, x, y, sc)
  try {
    if (k < 1) {
      ghostStone(c, t + x * 0.0065, realm, fill, light, 1 - k)
    }
    if (k > 0) {
      c.globalAlpha = k
      poly(c, [0.4, 0.6, 15.6, 0.6, 15.6, 15.4, 0.4, 15.4], fill, dark)
      poly(c, [0.6, 0.8, 15.4, 0.8, 15.4, 2.8, 0.6, 2.8], light)
      dab(c, 4, 5.4, 2.2, 0.8, 'rgba(255,255,255,0.28)')
      if (realm === 0) {
        c.beginPath()
        c.arc(8, 9, 2.6, 0, TAU)
        c.strokeStyle = dark
        c.lineWidth = 0.7
        c.stroke()
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU
          line(c, [8 + Math.cos(a) * 3.8, 9 + Math.sin(a) * 3.8, 8 + Math.cos(a) * 5, 9 + Math.sin(a) * 5], 0.5, dark, false)
        }
      } else {
        c.beginPath()
        c.arc(8, 9, 3.6, Math.PI * 0.35, Math.PI * 1.65)
        c.arc(9.6, 9, 2.8, Math.PI * 1.55, Math.PI * 0.45, true)
        c.fillStyle = dark
        c.fill()
      }
    }
    c.globalAlpha = 1
  } finally {
    end(c)
  }
}

/**
 * Evren Kapısı: dikey oval, yarısı altın (Gün) yarısı mor (Gölge); içinde iki renk birbirinin çevresinde döner, şu anki
 * evrenin rengi önde. (x, y) karonun merkezi (ekran pikseli). flash (0..1): az önce geçildi.
 */
export function drawRealmGate(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, realm: 0 | 1, flash: number): void {
  begin(c, x, y, sc)
  try {
    const front = REALM_COLORS[realm]
    const back = REALM_COLORS[realm === 0 ? 1 : 0]
    glow(c, 11 + Math.sin(t * 3) * 0.6 + flash * 4, realm === 0 ? 'rgba(255,214,120,0.22)' : 'rgba(150,120,255,0.24)')
    ell(c, 0, 0, 6.2, 9.4, '#1c1630', '#120e20')
    // dönen iki yay: arkadaki evren soluk, öndeki parlak
    for (const [col, ph, a] of [[back[0], Math.PI, 0.5], [front[0], 0, 1]] as const) {
      c.globalAlpha = a
      c.beginPath()
      c.ellipse(0, 0, 5, 8, 0, t * 2.2 + ph, t * 2.2 + ph + Math.PI * 1.1)
      c.strokeStyle = col
      c.lineWidth = 1.4
      c.stroke()
    }
    c.globalAlpha = 1
    ell(c, 0, 0, 1.6 + flash * 1.5, 1.6 + flash * 1.5, front[2])
    c.beginPath()
    c.ellipse(0, 0, 6.2, 9.4, 0, 0, TAU)
    c.strokeStyle = front[1]
    c.lineWidth = 0.8
    c.stroke()
  } finally {
    end(c)
  }
}

/**
 * Yürüyen bant (`7` sağa, `8` sola): taş karonun üst yüzüne oturan kauçuk şerit, iki ucunda makara, üstünde bandın yönüne kayan
 * açık oklar (saatten: bandın hızıyla, BELT.speed). (x, y) karonun sol üst köşesi (ekran pikseli); dir 1 sağa, -1 sola;
 * left / right: şeridin o ucu bitiyor mu (makara çizilir). Oklar tehlike değil yön işaretidir: siyah mürekkep yok.
 */
export function drawBelt(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, dir: 1 | -1, left: boolean, right: boolean, speed: number, skin?: 'water' | 'cart' | 'sand'): void {
  begin(c, x, y, sc)
  try {
    if (skin === 'water') {
      drawChannel(c, t, dir, left, right, speed)
      return
    }
    if (skin === 'sand') {
      drawSandFlow(c, t, dir, left, right, speed)
      return
    }
    if (skin === 'cart') {
      drawPorterCart(c, t, dir, left, right, speed)
      return
    }
    // şerit: koyu kauçuk, üstünde ılık ışık çizgisi
    poly(c, [left ? 1.5 : 0, -0.6, right ? 14.5 : 16, -0.6, right ? 14.5 : 16, 4.2, left ? 1.5 : 0, 4.2], '#3a3442', '#24202c')
    line(c, [left ? 2 : 0, 0.2, right ? 14 : 16, 0.2], 0.5, '#7a7088', false)
    // kayan oklar: 8 px aralıkla, bandın hızıyla kayar (dünya pikseli)
    const off = (((t * speed * dir) % 8) + 8) % 8
    c.save()
    c.beginPath()
    c.rect(left ? 1.5 : 0, -0.6, (right ? 14.5 : 16) - (left ? 1.5 : 0), 4.8)
    c.clip()
    for (let k = -1; k < 3; k++) {
      const ax = k * 8 + off
      const tip = ax + dir * 1.6
      line(c, [ax - dir * 1.2, 0.6, tip, 1.8, ax - dir * 1.2, 3], 0.7, '#f2c66a', false)
    }
    c.restore()
    // makaralar: uçlarda dönen yuvarlak
    for (const [on, mx] of [[left, 1.8], [right, 14.2]] as const) {
      if (!on) continue
      ell(c, mx, 1.8, 2.3, 2.3, '#8a8296', '#4e4858')
      const a = t * speed * dir * 0.45
      line(c, [mx - Math.cos(a) * 1.5, 1.8 - Math.sin(a) * 1.5, mx + Math.cos(a) * 1.5, 1.8 + Math.sin(a) * 1.5], 0.5, '#2a2632', false)
    }
  } finally {
    end(c)
  }
}

/** direction chevrons sliding with the belt (8 px apart), clipped by the caller */
function beltArrows(c: Ctx, t: number, dir: number, speed: number, y: number, col: string) {
  const off = (((t * speed * dir) % 8) + 8) % 8
  for (let k = -1; k < 3; k++) {
    const ax = k * 8 + off
    line(c, [ax - dir * 1.2, y - 1.3, ax + dir * 1.6, y, ax - dir * 1.2, y + 1.3], 0.8, col, false)
  }
}

/** Gobi: a tongue of loose sand running downwind: pale crest, grains, darker chevrons as ripples */
function drawSandFlow(c: Ctx, t: number, dir: number, left: boolean, right: boolean, speed: number) {
  const x0 = left ? 1 : 0
  const x1 = right ? 15 : 16
  poly(c, [x0, 0.2, x1, 0.2, x1, 4.6, x0, 4.6], '#e8a850', '#a4602c')
  line(c, [x0, 0, x1, 0], 1, '#fff0b8', false)
  c.save()
  c.beginPath()
  c.rect(x0, -3, x1 - x0, 8)
  c.clip()
  beltArrows(c, t, dir, speed, 2.3, '#a4541e')
  for (let k = 0; k < 5; k++) {
    const u = (((t * speed * dir * (1 + k * 0.12)) / 16 + k * 0.23) % 1 + 1) % 1
    dab(c, u * 16, -0.7 - (k % 3) * 0.6, 0.8, 0.4, k % 2 ? '#fff0b8' : '#f4c070')
  }
  c.restore()
}

/** El Alto: porters' carts under one blue tarp, laced along the edge, small wheels at both ends */
function drawPorterCart(c: Ctx, t: number, dir: number, left: boolean, right: boolean, speed: number) {
  const x0 = left ? 1.2 : 0
  const x1 = right ? 14.8 : 16
  poly(c, [x0, -0.6, x1, -0.6, x1, 4.4, x0, 4.4], '#2f6cc0', '#173a70')
  line(c, [x0, 0.1, x1, 0.1], 0.7, '#8cc0f4', false)
  c.save()
  c.beginPath()
  c.rect(x0, -0.6, x1 - x0, 5)
  c.clip()
  beltArrows(c, t, dir, speed, 1.9, '#ffe07a')
  c.restore()
  for (const k of [4, 12]) line(c, [k - 1, 4.4, k, 3.4, k + 1, 4.4], 0.5, '#f0e4d0', false)
  for (const [on, mx] of [[left, 2.4], [right, 13.6]] as const) {
    if (!on) continue
    const a = t * speed * dir * 0.45
    ell(c, mx, 3, 2.3, 2.3, '#4a4454', '#221e2a')
    line(c, [mx - Math.cos(a) * 1.5, 3 - Math.sin(a) * 1.5, mx + Math.cos(a) * 1.5, 3 + Math.sin(a) * 1.5], 0.6, '#e8d8c0', false)
  }
}

/** a railway station clock face behind the gear (Zurich): white dial, plain black bars, one red hand with a round tip that rests at the top */
function stationDial(c: Ctx, t: number, r: number) {
  ell(c, 0, 0, r + 3.2, r + 3.2, '#4a525c', '#20262e')
  ell(c, 0, 0, r, r, '#fbfaf4', '#b8bcbc')
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU
    const big = i % 5 === 0
    const q = r - (big ? 7 : 2.8)
    line(c, [Math.cos(a) * q, Math.sin(a) * q, Math.cos(a) * (r - 1), Math.sin(a) * (r - 1)], big ? 1.7 : 0.6, '#2a2c34', false)
  }
  // the sweep takes 58.5 s, then waits for the minute
  const a = Math.min(1, (t % 60) / 58.5) * TAU - Math.PI / 2
  const q = r * 0.76
  line(c, [-Math.cos(a) * 6, -Math.sin(a) * 6, Math.cos(a) * q, Math.sin(a) * q], 1, '#e0302c', false)
  dab(c, Math.cos(a) * q, Math.sin(a) * q, 2.9, 2.9, '#e0302c')
}

/**
 * Dönen saat dişlisi (sim GEAR, Prag'ın Orloj'u): (x, y) göbeğin merkezi (ekran pikseli), birimler dünya pikseli. Arkada
 * sabit astronomik kadran (üstte gece mavisi gök, altta toprak kahvesi, ufukta alacakaranlık şeridi, dışta 24 çentikli altın
 * halka ve XII, kaçık merkezli burç halkası), önünde dönen pirinç dişli (dişler, dört kol, perçinler), kolların ucunda hep yatay
 * duran ceviz-pirinç tepsiler; ilk kolda Orloj'un güneş ibresi, karşısında gümüş ay. Göbeğin üstünde sabit küçük zil: dönmeden
 * önce (warnK 0..1) çekiç iki kez vurur, göbekteki taş ve tepsi uçlarındaki lambalar parlar (renk değil parlaklık ve hareket:
 * renk körü dostu). ang: dişlinin dönüşü (radyan, saat yönü artı).
 */
export function drawGear(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { r: number; w: number; ang: number; warnK: number; station?: boolean }): void {
  begin(c, x, y, sc)
  try {
    const R = o.r
    const Rd = R - 13
    const warn = o.warnK >= 0
    if (o.station) stationDial(c, t, Rd)
    else {
      // kadran: dış altın halka
      ell(c, 0, 0, Rd + 3.2, Rd + 3.2, '#c99a3a', '#7a5a1e')
      c.save()
      c.beginPath()
      c.arc(0, 0, Rd, 0, TAU)
      c.clip()
      c.fillStyle = '#2c4f86'
      c.fillRect(-Rd, -Rd, 2 * Rd, Rd)
      c.fillStyle = '#4a2e22'
      c.fillRect(-Rd, 0, 2 * Rd, Rd)
      // alacakaranlık şeridi (ufuk) ve gece göğünde yıldızlar
      c.fillStyle = 'rgba(214,122,64,0.75)'
      c.fillRect(-Rd, -2.4, 2 * Rd, 2.4)
      c.fillStyle = 'rgba(120,70,40,0.8)'
      c.fillRect(-Rd, 0, 2 * Rd, 2)
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + 0.25 + i * 0.33
        const rr = Rd * (0.45 + ((i * 37) % 10) / 22)
        dab(c, Math.cos(a) * rr, Math.sin(a) * rr, 0.5, 0.5, `rgba(255,246,214,${0.45 + 0.35 * Math.sin(t * 1.3 + i * 2.1) ** 2})`)
      }
      c.restore()
      // kaçık merkezli burç halkası (Orloj'un zodyak çemberi)
      ring(c, 0, -Rd * 0.24, Rd * 0.56, 1.1, '#d8b45a')
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU
        const cxz = Math.cos(a) * Rd * 0.56
        const cyz = -Rd * 0.24 + Math.sin(a) * Rd * 0.56
        dab(c, cxz, cyz, 0.55, 0.55, '#f6e2a0')
      }
      // 24 saat çentiği ve tepede XII
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU
        const r0 = i % 6 === 0 ? Rd - 3.4 : Rd - 1.8
        line(c, [Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * (Rd + 1.6), Math.sin(a) * (Rd + 1.6)], i % 6 === 0 ? 0.7 : 0.4, '#fff0c0', false)
      }
      const xy = -Rd - 0.2
      for (const [a, b] of [[-3.2, -1.6], [-1.6, -3.2]] as const) line(c, [a, xy - 2.6, b, xy - 0.2], 0.45, '#3a2410', false)
      for (const k of [0.2, 1.4, 2.6]) line(c, [k, xy - 2.6, k, xy - 0.2], 0.45, '#3a2410', false)
    }

    // dönen pirinç dişli
    const Rg = 25
    c.save()
    c.rotate(o.ang)
    const teeth = 16
    const pts: number[] = []
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * TAU
      const s = TAU / teeth
      pts.push(Math.cos(a0) * Rg, Math.sin(a0) * Rg)
      pts.push(Math.cos(a0 + s * 0.18) * (Rg + 3.6), Math.sin(a0 + s * 0.18) * (Rg + 3.6))
      pts.push(Math.cos(a0 + s * 0.5) * (Rg + 3.6), Math.sin(a0 + s * 0.5) * (Rg + 3.6))
      pts.push(Math.cos(a0 + s * 0.68) * Rg, Math.sin(a0 + s * 0.68) * Rg)
    }
    poly(c, pts, '#c9a043', '#7a5a1e')
    ell(c, 0, 0, Rg - 5, Rg - 5, '#6e5222')
    // dört kollu göbek (dişlinin içi oyuk: kolların arası kadranı gösterir)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      poly(c, [-sa * 2.4, ca * 2.4, ca * (Rg - 4) - sa * 2, sa * (Rg - 4) + ca * 2, ca * (Rg - 4) + sa * 2, sa * (Rg - 4) - ca * 2, sa * 2.4, -ca * 2.4], '#d8b050')
    }
    ring(c, 0, 0, Rg - 4.5, 1.6, '#d8b050')
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU
      dab(c, Math.cos(a) * (Rg - 1.6), Math.sin(a) * (Rg - 1.6), 0.65, 0.65, '#fff0b8')
    }
    line(c, [-(Rg - 2), -0.5, -(Rg - 7), -0.5], 0.5, 'rgba(255,248,214,0.7)', false)
    c.restore()

    // kollar: göbekten tepsilerin mafsalına demir çubuk; ilk kolda güneş, karşısında ay
    const plate = (i: number) => {
      const a = (i * Math.PI) / 2 + o.ang - Math.PI / 2
      return [Math.cos(a) * R, Math.sin(a) * R, a] as const
    }
    for (let i = 0; i < 4; i++) {
      const [px, py] = plate(i)
      line(c, [0, 0, px, py + 3], 2.1, '#3a3440')
      line(c, [0, -0.4, px, py + 2.6], 0.5, '#8a8296', false)
    }
    {
      const [, , a] = plate(0)
      const sx = Math.cos(a) * R * 0.62
      const sy = Math.sin(a) * R * 0.62
      for (let k = 0; k < 12; k++) {
        const b = (k / 12) * TAU + t * 0.4
        line(c, [sx + Math.cos(b) * 3.6, sy + Math.sin(b) * 3.6, sx + Math.cos(b) * 5.4, sy + Math.sin(b) * 5.4], 0.6, '#f6cf52', false)
      }
      ell(c, sx, sy, 3.4, 3.4, '#f2c43e', '#a8781e')
      lit(c, sx, sy, 1.6, 1.4)
      const [, , a2] = plate(2)
      const mx = Math.cos(a2) * R * 0.58
      const my = Math.sin(a2) * R * 0.58
      ell(c, mx, my, 2.8, 2.8, '#d8dce6', '#7a8090')
      dab(c, mx + 0.9, my - 0.3, 1.9, 2.4, 'rgba(40,44,60,0.7)')
    }

    // göbek, üstünde sabit zil ve çekiç
    ell(c, 0, 0, 6.2, 6.2, '#2a2630', '#141218')
    ring(c, 0, 0, 5, 0.9, '#d8b050')
    const pulse = warn ? 0.5 + 0.5 * Math.cos(o.warnK * Math.PI * 4) : 0
    if (warn) {
      c.save()
      c.globalAlpha = 0.55 * pulse
      glow(c, 9, '#fff2b0')
      c.restore()
    }
    ell(c, 0, 0, 2.4, 2.4, warn && pulse > 0.4 ? '#fffbe6' : '#e2c886', '#8a6a2a')
    dab(c, -0.7, -0.8, 0.8, 0.6, 'rgba(255,255,255,0.85)')
    // zil: göbeğin üstünde kısa ayakta
    line(c, [0, -6, 0, -9.4], 1, '#3a3440')
    poly(c, [-2.6, -9.6, -2, -12.6, -0.8, -13.8, 0.8, -13.8, 2, -12.6, 2.6, -9.6], '#e6be52', '#8a6420')
    dab(c, -0.9, -12, 0.5, 1, 'rgba(255,250,220,0.8)')
    // çekiç: uyarıda iki kez vurur (tik-tak)
    const strike = warn ? Math.abs(Math.sin(o.warnK * Math.PI * 2)) : 0
    const ha = -0.95 + strike * 0.75
    c.save()
    c.translate(5.6, -8.4)
    c.rotate(ha)
    line(c, [0, 0, -5.4, 0], 0.7, '#3a3440')
    ell(c, -5.6, 0, 1.2, 1.2, '#4a4452', '#222')
    c.restore()
    if (warn && strike > 0.85) for (const d of [-1, 1]) line(c, [d * 3.6, -14.6, d * 5, -16], 0.5, '#fff6d0', false)

    // tepsiler: hep yatay, ceviz gövde, pirinç üst bant; uyarıda uç lambaları yanıp söner
    for (let i = 0; i < 4; i++) {
      const [px, py] = plate(i)
      const x0 = px - o.w / 2
      const x1 = px + o.w / 2
      poly(c, [x0, py, x1, py, x1 - 1, py + 5.6, x0 + 1, py + 5.6], '#6b4226', '#3a2214')
      c.fillStyle = '#e2b850'
      c.fillRect(x0 + 0.3, py, o.w - 0.6, 1.7)
      line(c, [x0 + 1, py + 0.3, x1 - 1, py + 0.3], 0.45, '#fff2c0', false)
      for (let k = x0 + 6; k < x1 - 3; k += 6) line(c, [k, py + 2.4, k, py + 5], 0.35, 'rgba(30,16,8,0.6)', false)
      ell(c, px, py + 3, 1.7, 1.7, '#c9a043', '#6e5222')
      for (const ex of [x0 + 2, x1 - 2]) {
        const on = warn && pulse > 0.4
        dab(c, ex, py + 3.4, on ? 1.2 : 0.8, on ? 1.2 : 0.8, on ? '#fffbe0' : '#e8c878')
      }
    }
  } finally {
    end(c)
  }
}

/**
 * Taş çark (Chongqing, Dazu oymaları; aynı fizik ve ölçü): (x, y) göbeğin merkezi, `drawGear` ile aynı imza. Kumtaşı disk kollarla birlikte
 * döner: iki halka arasında lotus yaprakları, içte altı dilim ve oyma sarmallar; kenarında aşınma ve yosun. Göbekteki lotus dönmeden önce iki kez ışır.
 */
export function drawStoneWheel(c: CanvasRenderingContext2D, x: number, y: number, sc: number, _t: number, o: { r: number; w: number; ang: number; warnK: number }): void {
  begin(c, x, y, sc)
  try {
    const R = o.r
    const Rd = R - 13
    const [DARK, DEEP, STONE, PALE] = ['#54332c', '#8a5a48', '#c08a6c', '#ecc8a0']
    const spin = o.ang - Math.PI / 2
    ell(c, 0, 0, Rd + 3.2, Rd + 3.2, STONE, DARK)
    c.save()
    c.rotate(o.ang)
    ell(c, 0, 0, Rd - 1, Rd - 1, DEEP, DARK)
    // lotus yaprağı kuşağı
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU
      ell(c, Math.cos(a) * (Rd - 6), Math.sin(a) * (Rd - 6), 4.2, 2.9, i % 2 ? STONE : '#d09c7a', DARK, a)
      dab(c, Math.cos(a) * (Rd - 5), Math.sin(a) * (Rd - 5), 1.7, 0.8, PALE)
    }
    const Ri = Rd - 11.5
    ell(c, 0, 0, Ri, Ri, STONE, DARK)
    ring(c, 0, 0, Ri - 1.8, 0.8, PALE)
    // altı dilim: oyma çizgi, yanında ışık alan kenar; dilimlerde sarmal bulut
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.26
      const [ca, sa] = [Math.cos(a), Math.sin(a)]
      line(c, [ca * 7, sa * 7, ca * (Ri - 2.4), sa * (Ri - 2.4)], 1.3, DARK)
      line(c, [ca * 7 - sa, sa * 7 + ca, ca * (Ri - 2.4) - sa, sa * (Ri - 2.4) + ca], 0.5, PALE, false)
      const b = a + Math.PI / 6
      const m = Ri * 0.64
      ring(c, Math.cos(b) * m, Math.sin(b) * m, 3, 0.9, DEEP)
      dab(c, Math.cos(b) * m, Math.sin(b) * m, 1.1, 1.1, DARK)
    }
    // aşınmış kenar ve yosun: dönüş buradan okunur
    for (const [a, w] of [[0.5, 3.4], [2.3, 2.4], [4.4, 2.9]] as const) dab(c, Math.cos(a) * (Rd + 0.8), Math.sin(a) * (Rd + 0.8), w, 1.3, '#7e8c54')
    c.restore()
    // ışık sol üstten
    c.beginPath()
    c.arc(0, 0, Rd + 1.4, Math.PI * 1.02, Math.PI * 1.62)
    c.strokeStyle = 'rgba(255,232,196,0.6)'
    c.lineWidth = 1.2
    c.stroke()
    const plates = [0, 1, 2, 3].map((i) => {
      const a = (i * Math.PI) / 2 + spin
      return [Math.cos(a) * R, Math.sin(a) * R] as const
    })
    for (const [px, py] of plates) {
      line(c, [0, 0, px, py + 3], 3.4, DARK)
      line(c, [0, 0, px, py + 3], 2, '#a87256', false)
      line(c, [0, -0.5, px, py + 2.5], 0.5, PALE, false)
    }
    const warn = o.warnK >= 0
    const pulse = warn ? 0.5 + 0.5 * Math.cos(o.warnK * Math.PI * 4) : 0
    if (warn) {
      c.save()
      c.globalAlpha = 0.55 * pulse
      glow(c, 11, '#fff2b0')
      c.restore()
    }
    ell(c, 0, 0, 6.6, 6.6, DEEP, DARK)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + o.ang
      ell(c, Math.cos(a) * 3.9, Math.sin(a) * 3.9, 2.1, 1.3, PALE, DARK, a)
    }
    ell(c, 0, 0, 2.3, 2.3, warn && pulse > 0.4 ? '#fffbe6' : '#f0b860', DARK)
    // tepsiler hep yatay: oymalı taş levha
    for (const [px, py] of plates) {
      const hw = o.w / 2
      c.fillStyle = DARK
      c.fillRect(px - hw - 0.6, py - 0.6, o.w + 1.2, 6.2)
      c.fillStyle = STONE
      c.fillRect(px - hw, py, o.w, 5)
      c.fillStyle = PALE
      c.fillRect(px - hw, py, o.w, 1.5)
      c.fillStyle = DEEP
      for (let k = 1; k < 6; k++) c.fillRect(px - hw + (o.w * k) / 6 - 0.4, py + 2.2, 0.8, 2.4)
      if (warn) dab(c, px, py + 0.7, hw * 0.8 * pulse, 0.7, '#fff2b0')
    }
  } finally {
    end(c)
  }
}

/**
 * Yel değirmeni kanadı (Brugge, Kruisvest; Orloj dişlisinin yerine, aynı fizik ve ölçü): (x, y) göbeğin merkezi, `drawGear` ile aynı imza.
 * Kadran yok: dört ahşap kanat, kafes ve yarım açılmış yelken bezi. Göbek dönmeden önce iki kez ışır; tepsiler hep yatay ahşap basamak.
 */
export function drawMillSails(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { r: number; w: number; ang: number; warnK: number }): void {
  begin(c, x, y, sc)
  try {
    const R = o.r
    const [DARK, WOOD, PALE, CLOTH, FOLD] = ['#4a2c2c', '#a4664a', '#ecc08c', '#fbf0d8', '#d8c0a8']
    const plates = [0, 1, 2, 3].map((i) => {
      const a = (i * Math.PI) / 2 + o.ang - Math.PI / 2
      return [Math.cos(a) * R, Math.sin(a) * R, a] as const
    })
    for (const [i, [, , a]] of plates.entries()) {
      c.save()
      c.rotate(a)
      const end0 = R - 5
      // yelken bezi: kolun bir yanında, rüzgârla hafif şişer
      const puff = Math.sin(t * 2 + i) * 0.5
      c.beginPath()
      c.moveTo(12, 1)
      c.lineTo(end0, 1)
      c.lineTo(end0, 10)
      c.quadraticCurveTo((12 + end0) / 2, 11.6 + puff, 12, 9)
      c.closePath()
      c.fillStyle = CLOTH
      c.fill()
      c.strokeStyle = DARK
      c.lineWidth = 0.9
      c.stroke()
      line(c, [13, 8, end0 - 1, 8.8], 1.3, FOLD, false)
      // kafes: boydan iki çıta, enine kısa çıtalar
      line(c, [12, 5.4, end0, 5.4], 0.7, WOOD, false)
      for (let k = 14; k < end0; k += 5) line(c, [k, -3, k, 9.6], 0.7, WOOD, false)
      line(c, [12, -3, end0, -3], 0.9, WOOD)
      // ana kol
      line(c, [0, 0, R, 0], 3, DARK)
      line(c, [0, 0, R, 0], 1.8, WOOD, false)
      line(c, [2, -0.5, R - 2, -0.5], 0.5, PALE, false)
      c.restore()
    }
    const warn = o.warnK >= 0
    const pulse = warn ? 0.5 + 0.5 * Math.cos(o.warnK * Math.PI * 4) : 0
    if (warn) {
      c.save()
      c.globalAlpha = 0.55 * pulse
      glow(c, 11, '#fff2b0')
      c.restore()
    }
    ell(c, 0, 0, 7, 7, '#b84c3c', DARK)
    ring(c, 0, 0, 5, 0.9, '#f0a884')
    ell(c, 0, 0, 2.6, 2.6, warn && pulse > 0.4 ? '#fffbe6' : '#f4c868', DARK)
    for (const [px, py] of plates) {
      const hw = o.w / 2
      c.fillStyle = DARK
      c.fillRect(px - hw - 0.6, py - 0.6, o.w + 1.2, 6.2)
      c.fillStyle = WOOD
      c.fillRect(px - hw, py, o.w, 5)
      c.fillStyle = PALE
      c.fillRect(px - hw, py, o.w, 1.5)
      c.fillStyle = DARK
      for (let k = 1; k < 4; k++) c.fillRect(px - hw + (o.w * k) / 4 - 0.3, py + 1.6, 0.6, 3.2)
      if (warn) dab(c, px, py + 0.7, hw * 0.8 * pulse, 0.7, '#fff2b0')
    }
  } finally {
    end(c)
  }
}

/**
 * Su değirmeni (Nara, Isuien Bahçesi; Orloj dişlisinin yerine, aynı fizik ve ölçü): (x, y) göbeğin merkezi, `drawGear` ile aynı imza.
 * Çift ahşap çember, kollar ve kürek tahtaları döner; dört kepçe hep yatay basamaktır, ağızlarından su sızar.
 */
export function drawWaterWheel(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { r: number; w: number; ang: number; warnK: number }): void {
  begin(c, x, y, sc)
  try {
    const R = o.r
    const [DARK, WOOD, PALE, MOSS, WATER] = ['#3a2822', '#8a5f42', '#d8ac78', '#7c9458', '#bfe6ee']
    const at = (a: number, r: number) => [Math.cos(a) * r, Math.sin(a) * r] as const
    const turn = o.ang - Math.PI / 2
    for (let i = 0; i < 16; i++) {
      const a = turn + (i * Math.PI) / 8
      // kürek tahtaları iki çemberin arasında, kollar her ikinci tahtada
      if (i % 2 === 0) {
        line(c, [...at(a, 5), ...at(a, R - 9)], 2.6, DARK)
        line(c, [...at(a, 5), ...at(a, R - 9)], 1.5, WOOD, false)
      }
      line(c, [...at(a, R - 10), ...at(a + 0.08, R - 0.5)], 2.6, DARK)
      line(c, [...at(a, R - 10), ...at(a + 0.08, R - 0.5)], 1.4, PALE, false)
    }
    for (const r of [R - 9, R - 2]) {
      ring(c, 0, 0, r, 3.2, DARK)
      ring(c, 0, 0, r, 2, WOOD)
      ring(c, 0, 0, r + 0.5, 0.6, PALE)
    }
    c.save()
    c.rotate(turn)
    c.beginPath()
    for (const a of [0.5, 2.2, 3.9, 5.3]) c.moveTo(...at(a, R - 2)), c.arc(0, 0, R - 2, a, a + 0.42)
    c.strokeStyle = MOSS
    c.lineWidth = 1.6
    c.stroke()
    c.restore()
    const warn = o.warnK >= 0
    const pulse = warn ? 0.5 + 0.5 * Math.cos(o.warnK * Math.PI * 4) : 0
    if (warn) {
      c.save()
      c.globalAlpha = 0.55 * pulse
      glow(c, 11, '#fff2b0')
      c.restore()
    }
    ell(c, 0, 0, 6.5, 6.5, WOOD, DARK)
    ring(c, 0, 0, 4.4, 0.8, PALE)
    ell(c, 0, 0, 2.2, 2.2, warn && pulse > 0.4 ? '#fffbe6' : '#4a4e58', DARK)
    const hw = o.w / 2
    for (let i = 0; i < 4; i++) {
      const [px, py] = at(turn + (i * Math.PI) / 2, R)
      // sızan su: kepçenin iki ucundan ince iki damla yolu
      c.save()
      c.globalAlpha = 0.75
      for (const side of [-1, 1]) {
        const run = (t * 0.9 + i * 0.37 + side * 0.2 + 1) % 1
        line(c, [px + side * (hw - 2), py + 7, px + side * (hw - 2), py + 9 + run * 3], 0.9, WATER, false)
        dab(c, px + side * (hw - 2), py + 13 + run * 9, 0.8, 1.2, WATER)
      }
      c.restore()
      c.fillStyle = DARK
      c.fillRect(px - hw - 0.6, py - 0.6, o.w + 1.2, 8.2)
      c.fillStyle = WOOD
      c.fillRect(px - hw, py, o.w, 7)
      c.fillStyle = PALE
      c.fillRect(px - hw, py, o.w, 1.6)
      c.fillStyle = WATER
      c.fillRect(px - hw + 1.4, py + 1.8, o.w - 2.8, 1)
      c.fillStyle = DARK
      for (let k = 1; k < 4; k++) c.fillRect(px - hw + (o.w * k) / 4 - 0.3, py + 3, 0.6, 4)
      if (warn) dab(c, px, py + 0.7, hw * 0.8 * pulse, 0.7, '#fff2b0')
    }
  } finally {
    end(c)
  }
}

/**
 * Dua çarkı (Kathmandu; Orloj dişlisinin yerine, aynı fizik ve ölçü): (x, y) göbeğin merkezi, `drawGear` ile aynı imza. Arkada sabit
 * bordo mandala (altın halka, sekiz lotus yaprağı, beş renkli bayrak noktaları); önünde dönen pirinç silindir çark (kabartma
 * halkalar, dönen mani yazıları, kenarında zincirli ağırlık), kolların ucunda hep yatay duran ahşap tepsiler ve kenarlarında beş
 * renkli bayrak püskülü. Göbekte sabit küçük çan: dönmeden önce (warnK 0..1) dili iki kez vurur, göbek ve tepsi uçları yanıp söner.
 */
export function drawPrayerWheel(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { r: number; w: number; ang: number; warnK: number }): void {
  begin(c, x, y, sc)
  try {
    const R = o.r
    const Rd = R - 13
    const warn = o.warnK >= 0
    const FL = ['#2f6fb8', '#f4f0e6', '#d23a30', '#3f9a52', '#f0c43e']
    // mandala arka: bordo disk, altın halka, lotus yaprakları
    ell(c, 0, 0, Rd + 3.2, Rd + 3.2, '#d8a840', '#7a5a1e')
    ell(c, 0, 0, Rd, Rd, '#6e2a26', '#3e1614')
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU
      const cx = Math.cos(a) * Rd * 0.62
      const cy = Math.sin(a) * Rd * 0.62
      ell(c, cx, cy, 2.6, 4.2, i % 2 ? '#e0b248' : '#f0cc70', '#8a5e1e', a + Math.PI / 2)
    }
    ring(c, 0, 0, Rd * 0.86, 0.8, '#f0cc70')
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU
      dab(c, Math.cos(a) * (Rd - 2.6), Math.sin(a) * (Rd - 2.6), 0.7, 0.7, FL[i % 5])
    }
    // dönen pirinç silindir çark (ön yüzden)
    const Rg = 21
    c.save()
    c.rotate(o.ang)
    ell(c, 0, 0, Rg + 1.4, Rg + 1.4, '#a8782a', '#5a3a12')
    ell(c, 0, 0, Rg, Rg, '#d8a63e', '#7a5214')
    ring(c, 0, 0, Rg - 2.4, 1, '#f4d078')
    ring(c, 0, 0, Rg - 10.4, 1, '#a8782a')
    // mani yazısı: halka boyunca küçük oymalar (dikey-yatay kısa çizgiler, arası altın)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU
      const rr = Rg - 6.4
      const px = Math.cos(a) * rr
      const py = Math.sin(a) * rr
      line(c, [px, py, px + Math.cos(a + 1.57) * (i % 3 === 0 ? 1.6 : 0.8), py + Math.sin(a + 1.57) * (i % 3 === 0 ? 1.6 : 0.8)], 0.5, '#5a3a12', false)
      dab(c, px + Math.cos(a) * 1.4, py + Math.sin(a) * 1.4, 0.35, 0.35, '#fff0b8')
    }
    // kabartma taşlar (turkuaz, mercan) çark kenarında
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2
      ell(c, Math.cos(a) * (Rg - 12.4), Math.sin(a) * (Rg - 12.4), 1.1, 1.1, i % 2 ? '#2aa8a0' : '#d85a3a', '#4a2a10')
    }
    // ağırlıklı zincir: çarkın kenarından sarkan (dönüşü gösterir)
    const wa = 0.8
    line(c, [Math.cos(wa) * (Rg + 1.4), Math.sin(wa) * (Rg + 1.4), Math.cos(wa) * (Rg + 4.8), Math.sin(wa) * (Rg + 4.8)], 0.5, '#5a3a12')
    ell(c, Math.cos(wa) * (Rg + 5.8), Math.sin(wa) * (Rg + 5.8), 1.3, 1.3, '#e8c060', '#7a5214')
    line(c, [-(Rg - 2), -0.5, -(Rg - 6), -0.5], 0.5, 'rgba(255,248,214,0.7)', false)
    c.restore()

    // kollar: göbekten tepsilerin mafsalına ahşap çubuk, ortasında pirinç halka
    const plate = (i: number) => {
      const a = (i * Math.PI) / 2 + o.ang - Math.PI / 2
      return [Math.cos(a) * R, Math.sin(a) * R, a] as const
    }
    for (let i = 0; i < 4; i++) {
      const [px, py] = plate(i)
      line(c, [0, 0, px, py + 3], 2.1, '#4a2a1a')
      line(c, [0, -0.4, px, py + 2.6], 0.5, '#c89a50', false)
      ell(c, px * 0.55, (py + 3) * 0.55, 1.3, 1.3, '#d8a63e', '#7a5214')
    }
    // göbek: sabit küçük çan, dili uyarıda iki kez vurur
    ell(c, 0, 0, 6.2, 6.2, '#4a2a1a', '#241208')
    ring(c, 0, 0, 5, 0.9, '#f0cc70')
    const pulse = warn ? 0.5 + 0.5 * Math.cos(o.warnK * Math.PI * 4) : 0
    if (warn) {
      c.save()
      c.globalAlpha = 0.55 * pulse
      glow(c, 9, '#fff2b0')
      c.restore()
    }
    ell(c, 0, 0, 2.6, 2.6, warn && pulse > 0.4 ? '#fffbe6' : '#f0cc70', '#8a5e1e')
    dab(c, -0.7, -0.8, 0.8, 0.6, 'rgba(255,255,255,0.85)')
    line(c, [0, -6, 0, -9.2], 1, '#4a2a1a')
    const strike = warn ? Math.abs(Math.sin(o.warnK * Math.PI * 2)) : 0
    c.save()
    c.translate(0, -9.4)
    c.rotate((strike - 0.5) * 0.25 * (warn ? 1 : 0))
    poly(c, [-2.8, 0, -2.2, -3.2, -0.8, -4.6, 0.8, -4.6, 2.2, -3.2, 2.8, 0], '#e6be52', '#8a6420')
    dab(c, -0.9, -2.6, 0.5, 1, 'rgba(255,250,220,0.8)')
    ell(c, 0, 0.6, 0.7, 0.7, '#5a3a12')
    c.restore()
    if (warn && strike > 0.85) for (const d of [-1, 1]) line(c, [d * 4, -14.6, d * 5.4, -16], 0.5, '#fff6d0', false)

    // tepsiler: hep yatay ahşap, altın bant, kenarlarda bayrak püskülleri
    for (let i = 0; i < 4; i++) {
      const [px, py] = plate(i)
      const x0 = px - o.w / 2
      const x1 = px + o.w / 2
      poly(c, [x0, py, x1, py, x1 - 1, py + 5.6, x0 + 1, py + 5.6], '#7a4a2a', '#3e2214')
      c.fillStyle = '#e0b448'
      c.fillRect(x0 + 0.3, py, o.w - 0.6, 1.6)
      line(c, [x0 + 1, py + 0.3, x1 - 1, py + 0.3], 0.45, '#fff2c0', false)
      for (let k = 0, j = 0; x0 + 4 + k < x1 - 3; k += 4.6, j++) {
        line(c, [x0 + 4 + k, py + 1.8, x0 + 4 + k, py + 5.2 + Math.sin(t * 2.4 + j + i) * 0.35], 0.9, FL[(j + i) % 5], false)
      }
      const on = warn && pulse > 0.4
      for (const ex of [x0 + 1.8, x1 - 1.8]) dab(c, ex, py + 0.8, on ? 1.2 : 0.8, on ? 1.2 : 0.8, on ? '#fffbe0' : '#f0d890')
    }
  } finally {
    end(c)
  }
}

/**
 * Vals pisti (sim WALTZ, Viyana'nın balo salonu): bir karo, (x, y) karonun sol üstü (ekran pikseli). Üstte bal rengi meşe
 * balıksırtı parke (cilalı: üst kenarda ışık, itiş yönünde kayan geniş parıltı, ara sıra avize yansıması), altında pirinç
 * süpürgelik ve yaldız çerçeveli ceviz pano. Ortada itiş yönünü gösteren açık renk ok; pirinç kakma lambalar vuruşla
 * (BİR-iki-üç) itiş yönünde sırayla yanar. Ölçünün üçüncü vuruşunda (warn) lambalar yanıp söner, ok solup yerine gelecek
 * yönün içi boş oku belirir (biçim farkı: renk körü dostu). tx: karonun sütunu (parıltı ve lamba sırası dünyaya bağlı).
 */
export function drawWaltz(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { dir: 1 | -1; beat: number; u: number; warn: boolean; tx: number; left: boolean; right: boolean; speed: number }): void {
  begin(c, x, y, sc)
  try {
    // süpürgelik ve pano
    c.fillStyle = '#4e2c1a'
    c.fillRect(0, 5.6, 16, 10.4)
    c.fillStyle = '#6e4228'
    c.fillRect(o.left ? 1.4 : 0, 7.6, 16 - (o.left ? 1.4 : 0) - (o.right ? 1.4 : 0), 7)
    c.strokeStyle = '#d8b060'
    c.lineWidth = 0.4
    c.strokeRect(2, 8.4, 12, 5.4)
    dab(c, 8, 11.1, 1.2, 0.9, '#e6c070')
    dab(c, 7.6, 10.8, 0.4, 0.3, 'rgba(255,248,220,0.8)')
    // parke: balıksırtı tahtalar (iki tonda), dikişler
    const top = -0.8
    const bot = 5.6
    const mid = (top + bot) / 2
    c.save()
    c.beginPath()
    c.rect(0, top, 16, bot - top)
    c.clip()
    c.fillStyle = '#c88e4c'
    c.fillRect(0, top, 16, bot - top)
    for (let k = -1; k < 5; k++) {
      const x0 = k * 4
      const odd = (k + o.tx * 4) % 2 !== 0
      c.fillStyle = odd ? '#b47a3e' : '#d8a05c'
      c.beginPath()
      c.moveTo(x0, top)
      c.lineTo(x0 + 2, top)
      c.lineTo(x0 + 4, mid)
      c.lineTo(x0 + 2, mid)
      c.closePath()
      c.fill()
      c.fillStyle = odd ? '#d8a05c' : '#b47a3e'
      c.beginPath()
      c.moveTo(x0 + 2, mid)
      c.lineTo(x0 + 4, mid)
      c.lineTo(x0 + 2, bot)
      c.lineTo(x0, bot)
      c.closePath()
      c.fill()
    }
    c.strokeStyle = 'rgba(96,56,24,0.6)'
    c.lineWidth = 0.25
    c.beginPath()
    for (let k = -1; k < 5; k++) {
      const x0 = k * 4
      c.moveTo(x0, top)
      c.lineTo(x0 + 2, mid)
      c.lineTo(x0, bot)
    }
    c.stroke()
    // cila: itiş yönünde kayan geniş parıltı (dünyaya bağlı: karolar arasında kesintisiz)
    const off = (((t * o.speed * o.dir) % 32) + 32) % 32
    const loc = (((off - o.tx * 16) % 32) + 32) % 32
    for (const sx of [loc - 32, loc]) dab(c, sx + 4, 1.4, 6, 1.2, 'rgba(255,246,222,0.32)', -0.08)
    // avize yansıması: ara sıra karoda bir parıltı
    if ((o.tx * 7) % 5 === 0) {
      const k = Math.sin(t * 1.7 + o.tx * 1.3)
      if (k > 0.55) {
        c.globalAlpha = (k - 0.55) / 0.45
        twinkle(c, 4 + ((o.tx * 5) % 8), 1.2, 1.4)
        c.globalAlpha = 1
      }
    }
    c.restore()
    line(c, [o.left ? 0.6 : 0, -0.5, o.right ? 15.4 : 16, -0.5], 0.5, '#ffe7b8', false)
    // pirinç süpürgelik ve kakma lambalar (vuruş sırası itiş yönünde yürür)
    c.fillStyle = '#d8a848'
    c.fillRect(0, 5.4, 16, 1.3)
    const blink = o.warn && o.u < 0.5
    const lamp = ((o.tx * o.dir) % 3 + 3) % 3 === o.beat
    const on = o.warn ? blink : lamp
    if (on) dab(c, 8, 6.05, 2.2, 1.2, 'rgba(255,240,180,0.55)')
    poly(c, [8, 4.9, 9.2, 6.05, 8, 7.2, 6.8, 6.05], on ? '#fff8d8' : '#8a6a2a')
    // yön oku (dolu); uyarıda solar, gelecek yönün içi boş oku belirir
    const cur = o.warn ? 1 - o.u : 1
    const arrow = (d: number, a: number, hollow: boolean) => {
      if (a <= 0.02) return
      c.globalAlpha = a
      const pts = [8 - d * 1.6, 0.6, 8 + d * 1.2, mid, 8 - d * 1.6, 4.2]
      line(c, pts, hollow ? 1.3 : 1.1, 'rgba(60,32,12,0.55)', false)
      line(c, pts, hollow ? 0.8 : 0.75, hollow ? '#ffffff' : '#fff0c0', false)
      if (hollow) line(c, pts, 0.3, '#8a5a2c', false)
      c.globalAlpha = 1
    }
    arrow(o.dir, cur * 0.9, false)
    if (o.warn) arrow(-o.dir, o.u, true)
    // uçlarda pirinç başlık
    for (const [onEnd, ex] of [[o.left, 0], [o.right, 15]] as const) {
      if (!onEnd) continue
      c.fillStyle = '#c99a3a'
      c.fillRect(ex, -0.8, 1, 7.5)
      c.fillStyle = '#fff0b8'
      c.fillRect(ex + 0.2, -0.6, 0.35, 6.8)
    }
  } finally {
    end(c)
  }
}

/** Havana'nın araba boyaları: gövde, gölge, ışık */
const CAR_PAINT = [
  ['#e86a8c', '#9c3458', '#ffb4c4'],
  ['#36a6b4', '#1a6474', '#9ce4e4'],
  ['#e8b040', '#a06a1c', '#ffe49c'],
  ['#d8503c', '#8c2424', '#ffa488'],
  ['#5cb07c', '#2c6c50', '#b8ecc4'],
] as const

/**
 * Havana'nın bandı: üstü açık 1950'ler arabası. Bir bant sırası tek arabadır (`n` karo uzun, 2 karo boylu); burnu bandın yönüne bakar,
 * basılan yüz kaput, koltuk sırtı ve bagaj hizasıdır. Ön cam ve kuyruk kanadı yolcunun arkasında kalır. Yönü burun, dönen teker ve
 * yandaki kayan oklar söyler. (x, y) bandın sol üst köşesi; `wet`: alt yarısı suyun içinde. Kural yürüyen bantla aynı.
 */
export function drawBeltCar(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, dir: 1 | -1, n: number, speed: number, tone: number, wet: boolean): void {
  begin(c, x, y, sc)
  try {
    const L = n * 16
    const [paint, dark, light] = CAR_PAINT[tone % CAR_PAINT.length]
    const spin = t * speed * 0.16
    c.save()
    // buradan sonrası burnu sağa bakan araba; sola gideni ayna
    if (dir < 0) {
      c.translate(L, 0)
      c.scale(-1, 1)
    }
    const rear = L * 0.2
    const front = L * 0.8
    const seat = L * 0.34
    const glass = L * 0.6
    // alt gölge ve şasi
    c.fillStyle = '#2c2230'
    c.fillRect(0, 16, L, 16)
    // koltuklar ve ön cam: gövdenin arkasında
    c.beginPath()
    c.roundRect(seat, -2.6, 9, 8, 2.4)
    c.roundRect(seat + 12, -2.6, 8, 8, 2.4)
    c.fillStyle = '#fff0dc'
    c.fill()
    line(c, [glass, 2, glass - 6, -8.4], 1.1, '#e8ecf2')
    poly(c, [glass - 0.6, 1.6, glass - 6, -7.6, glass - 8.4, -7.2, glass - 5, 1.6], 'rgba(190,226,236,0.55)')
    // kuyruk kanadı
    poly(c, [1, 6, 0.6, -4.6, 5, -3.4, 17, 1.6, 17, 6], paint, dark)
    ell(c, 1.8, 0.6, 1.3, 2, '#ff6a4c', '#a02420')
    // gövde: bagaj, kapı, uzun kaput
    shape(
      c,
      () => {
        c.moveTo(1, 3)
        c.quadraticCurveTo(1.4, 0, 6, 0)
        c.lineTo(L - 10, 0)
        c.quadraticCurveTo(L - 1.6, 0.4, L - 1, 6)
        c.lineTo(L - 1.4, 19)
        c.quadraticCurveTo(L - 2, 22, L - 6, 22)
        c.lineTo(5, 22)
        c.quadraticCurveTo(1, 21.6, 1, 17)
      },
      paint,
      dark,
    )
    line(c, [7, 0.9, L - 11, 0.9], 1, light, false)
    // iki renkli yan panel ve üstünden kayan oklar: gidilen yön
    c.beginPath()
    c.moveTo(4, 8)
    c.lineTo(L - 24, 8)
    c.quadraticCurveTo(L - 17, 9, L - 15, 11.4)
    c.quadraticCurveTo(L - 18, 14.6, L - 25, 14.8)
    c.lineTo(4, 14.8)
    c.closePath()
    c.fillStyle = '#fff6e6'
    c.fill()
    c.strokeStyle = '#c4c8d2'
    c.lineWidth = 0.8
    c.stroke()
    c.save()
    c.clip()
    const off = (t * speed) % 12
    for (let ax = off - 12; ax < L; ax += 12) line(c, [ax, 9.2, ax + 2.6, 11.4, ax, 13.6], 1.3, dark, false)
    c.restore()
    // kapı çizgisi ve kolu
    line(c, [glass - 2, 2.4, glass - 2, 7.6], 0.5, dark, false)
    line(c, [glass - 8, 5, glass - 5, 5], 0.8, '#eef0f4', false)
    // tekerler: beyaz yanak, dönen krom göbek
    for (const wx of [rear, front]) {
      c.beginPath()
      c.arc(wx, 22, 9, Math.PI, 0)
      c.fillStyle = dark
      c.fill()
      ell(c, wx, 24, 7.6, 7.6, '#2c2830', '#17141c')
      ring(c, wx, 24, 4.9, 1.6, '#fff6ea', '#a8a2a4')
      dab(c, wx, 24, 3.2, 3.2, '#b8bec8')
      for (let k = 0; k < 3; k++) {
        const a = spin + (k * Math.PI) / 3
        line(c, [wx - Math.cos(a) * 3, 24 - Math.sin(a) * 3, wx + Math.cos(a) * 3, 24 + Math.sin(a) * 3], 0.7, '#5c626e', false)
      }
    }
    // tamponlar, ızgara, far
    ell(c, 2.4, 19.4, 4, 1.9, '#e8ebf0', '#8a90a0')
    ell(c, L - 4, 19.4, 5, 2.1, '#f0f2f6', '#8a90a0')
    for (let k = 0; k < 3; k++) line(c, [L - 8, 12.4 + k * 1.7, L - 2, 12.4 + k * 1.7], 0.7, '#e4e8ee', false)
    ell(c, L - 4.4, 7, 2.6, 3, '#fff4c4', '#d0a850')
    dab(c, L - 5, 6, 1, 1.2, '#ffffff')
    if (wet) {
      // patinaj: arka tekerin savurduğu damlalar
      for (let k = 0; k < 6; k++) {
        const u = (t * 1.7 + k * 0.17) % 1
        dab(c, rear - 7 - u * (8 + k * 1.4), 17 - Math.sin(u * Math.PI) * (5 + (k % 3) * 2.4) + u * 3, 0.9 * (1 - u) + 0.3, 0.9 * (1 - u) + 0.3, '#d8f2f4')
      }
    }
    c.restore()
    if (wet) {
      c.fillStyle = 'rgba(52,122,142,0.62)'
      c.fillRect(0, 18.6, L, 13.4)
      const wave = [0, 18.8]
      for (let px = 4; px <= L; px += 4) wave.push(px, 18.6 + Math.sin(px * 0.21 + t * 2.4) * 0.6)
      line(c, wave, 0.9, '#d4f0ee', false)
    }
  } finally {
    end(c)
  }
}

/**
 * Mardin'in bandı: Kasımiye Medresesi'nin selsebili. Bal rengi kalker taşa oyulmuş sığ kanal, içinde bandın yönüne akan
 * turkuaz su: kayan ışık şeritleri, yönü gösteren yumuşak dalga kıvrımları, uçta taş dudak ve köpük. Kural yürüyen bantla aynı.
 */
function drawChannel(c: Ctx, t: number, dir: 1 | -1, left: boolean, right: boolean, speed: number) {
  const x0 = left ? 1.2 : 0
  const x1 = right ? 14.8 : 16
  // kanalın taş ağzı: ışıkta açık kalker kenar, altta koyu taş hattı (karolar arasında dikiş yok: yan kenar yalnız uçta)
  c.fillStyle = '#e4c48c'
  c.fillRect(x0, -1.2, x1 - x0, 5.8)
  c.fillStyle = '#a87a45'
  c.fillRect(x0, 4.1, x1 - x0, 0.5)
  if (left) c.fillRect(x0, -1.2, 0.5, 5.8)
  if (right) c.fillRect(x1 - 0.5, -1.2, 0.5, 5.8)
  // su: koyu derin şerit, üstte gök yansıyan açık yüz
  const wx0 = left ? x0 + 0.8 : 0
  const wx1 = right ? x1 - 0.8 : 16
  c.fillStyle = '#2f7f96'
  c.fillRect(wx0, -0.4, wx1 - wx0, 3.6)
  c.fillStyle = '#5fb4c4'
  c.fillRect(wx0, -0.4, wx1 - wx0, 1.3)
  c.fillStyle = 'rgba(20,60,80,0.35)'
  c.fillRect(wx0, 2.4, wx1 - wx0, 0.8)
  c.save()
  c.beginPath()
  c.rect(wx0, -0.4, wx1 - wx0, 3.6)
  c.clip()
  // akış: 8 px aralıkla kayan, akış yönüne yatık yumuşak dalga kıvrımları ve aralıklı parıltı
  const off = (((t * speed * dir) % 8) + 8) % 8
  for (let k = -1; k < 3; k++) {
    const ax = k * 8 + off
    line(c, [ax - dir * 2.4, 1.9, ax - dir * 1.2, 1.1, ax, 0.9, ax + dir * 0.8, 1.4], 0.5, 'rgba(225,248,250,0.7)', false)
    dab(c, ax + 4, 0.2, 1.4, 0.35, 'rgba(255,250,230,0.6)')
  }
  c.restore()
  // taş dudak: kanalın bittiği uçta küçük kemerli taş ve köpük
  for (const [on, mx] of [[left, x0], [right, x1]] as const) {
    if (!on) continue
    ell(c, mx, 1.6, 1.5, 2.6, '#d8b47a', '#a87a45')
    dab(c, mx + (mx === x0 ? 1.6 : -1.6), 0.4, 1, 0.5, 'rgba(255,255,255,0.75)')
  }
  // ışık sol üstten: kenarın tepesinde ılık çizgi
  line(c, [x0 + 0.4, -1, x1 - 0.4, -1], 0.4, '#fff0c8', false)
}

/** kalın halka: koyu hat, çember rengi, altında serin gölge ve üstte ışık yayı; içi koyu cam (içinden geçilen yetenek halkaları) */
function hoop(c: Ctx, r: number, w: number, color: string, deep: string, light: string, glass: string) {
  dab(c, 0, 0, r, r, glass)
  dab(c, -r * 0.22, -r * 0.3, r * 0.62, r * 0.5, 'rgba(255,255,255,0.1)')
  ring(c, 0, 0, r, w, color)
  c.lineWidth = w * 0.5
  c.strokeStyle = deep
  c.beginPath()
  c.arc(0, 0, r + w * 0.22, -0.35, Math.PI * 0.78)
  c.stroke()
  c.lineWidth = w * 0.3
  c.strokeStyle = light
  c.beginPath()
  c.arc(0, 0, r + w * 0.14, Math.PI * 1.02, Math.PI * 1.62)
  c.stroke()
  // camdaki parlama: çemberin iç kenarında ince yay
  c.lineWidth = 0.4
  c.strokeStyle = 'rgba(255,255,255,0.4)'
  c.beginPath()
  c.arc(0, 0, r - w * 0.8, Math.PI * 1.08, Math.PI * 1.5)
  c.stroke()
}

/** dolan yetenek: soluk kesik halka ve saat gibi dolan, ucu parlak yay (bütün yeteneklerde aynı dil, renk yeteneğin) */
function refill(c: Ctx, r: number, color: string, charge = 0) {
  const k = Math.max(0, Math.min(1, charge))
  dab(c, 0, 0, r, r, 'rgba(34,22,44,0.24)')
  c.strokeStyle = color
  c.globalAlpha = 0.5
  c.setLineDash([1.4, 1.2])
  c.beginPath()
  c.arc(0, 0, r, 0, TAU)
  c.lineWidth = 0.6
  c.stroke()
  c.setLineDash([])
  c.globalAlpha = 0.95
  c.beginPath()
  c.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + k * TAU)
  c.lineWidth = 1.2
  c.stroke()
  const a = -Math.PI / 2 + k * TAU
  dab(c, Math.cos(a) * r, Math.sin(a) * r, 0.95, 0.95, '#fffaf0')
  c.globalAlpha = 1
}

/** » : dash okları, altlarında ince koyu gölge */
function chevrons(c: Ctx, x: number, y: number, dx: number, color: string, a: number) {
  const was = c.globalAlpha
  c.globalAlpha = was * a
  for (const [ox, oy, col] of [[0.3, 0.35, 'rgba(20,6,26,0.55)'], [0, 0, color]] as const)
    for (const k of [-1.25, 1.25]) line(c, [x + k - 0.8 + dx + ox, y - 2.1 + oy, x + k + 0.9 + dx + ox, y + oy, x + k - 0.8 + dx + ox, y + 2.1 + oy], 1.15, col, false)
  c.globalAlpha = was
}

/** şimşek: nitronun amblemi */
function boltMark(c: Ctx, k: number, color: string, edge?: string) {
  const pts = [0.7, -1.6, -1.6, 1, -0.2, 1, -0.9, 3.2, 1.7, 0.1, 0.3, 0.1, 1.1, -1.6]
  if (edge) {
    poly(c, pts.map((v) => v * k), color, edge)
    return
  }
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i] * k, pts[i + 1] * k)
  c.fill()
}

/** uçuş tüyü: kıvrık altın sap, iki yanda yumuşak yelek (sol ak, sağ gök mavisi), kenarda iki yarık; `ghost`: yalnız soluk siluet */
function plume(c: Ctx, k: number, ghost: boolean) {
  c.scale(k, k)
  const left = () => {
    c.moveTo(0.4, 5)
    c.bezierCurveTo(-3, 4.4, -4.2, 2, -3.9, 0)
    c.lineTo(-2.5, 0.4)
    c.lineTo(-3.8, -1.2)
    c.bezierCurveTo(-3.8, -4.4, -2, -7.2, 1.6, -8.6)
    c.bezierCurveTo(0.2, -4, -0.4, 0, 0.4, 5)
  }
  const right = () => {
    c.moveTo(0.4, 5)
    c.bezierCurveTo(2.6, 4, 3.6, 2.4, 3.6, 0.8)
    c.lineTo(2.2, 1)
    c.lineTo(3.7, -0.6)
    c.bezierCurveTo(4, -3.6, 3.4, -6.6, 1.6, -8.6)
    c.bezierCurveTo(0.2, -4, -0.4, 0, 0.4, 5)
  }
  if (ghost) {
    c.fillStyle = '#bfe2f8'
    c.beginPath()
    left()
    right()
    c.fill()
    return
  }
  shape(c, left, '#fbfdff')
  shape(c, right, '#7cc4f6')
  // yelek telleri: solda serin gölge, sağda koyu mavi; üstte ışık
  c.lineWidth = 0.35
  c.strokeStyle = 'rgba(92,140,190,0.6)'
  c.beginPath()
  for (const y of [-5.6, -3.8, -2, 1.4, 3]) {
    c.moveTo(0.1, y + 1)
    c.quadraticCurveTo(-1.2, y + 0.6, -2.6, y - 0.4)
  }
  c.stroke()
  c.strokeStyle = 'rgba(28,92,156,0.6)'
  c.beginPath()
  for (const y of [-5.6, -3.8, -2, 1.6, 3]) {
    c.moveTo(0.4, y + 1)
    c.quadraticCurveTo(1.4, y + 0.6, 2.8, y - 0.2)
  }
  c.stroke()
  dab(c, -1.9, -4.4, 0.6, 2, 'rgba(255,255,255,0.9)', 0.4)
  c.lineWidth = 0.85
  c.strokeStyle = '#8a6424'
  c.beginPath()
  c.moveTo(1.5, 8.6)
  c.bezierCurveTo(0, 4, -0.5, -2, 1.5, -8)
  c.stroke()
  c.lineWidth = 0.5
  c.strokeStyle = '#ffdc84'
  c.stroke()
}

/**
 * Ortak nesneler: anahtar, gizli pul, dash halkası (active; ready: oyuncunun dash'i harcanmış, charge: dolum 0..1),
 * nazar boncuğu, yay (squash 0..1).
 * (x, y) kutunun merkezi (ekran pikseli). accent: şehrin vurgu rengi (pulun resmi, yayın tablası).
 * crate: yay yerine kayısı kasası (Malatya). fountain: yay yerine havuz başında fışkıran su jeti (Dubai).
 */
export function drawThing(
  c: CanvasRenderingContext2D,
  kind: 'key' | 'stamp' | 'crystal' | 'charm' | 'spring' | 'nitro' | 'feather' | 'chest' | 'wing',
  x: number,
  y: number,
  sc: number,
  t: number,
  opt?: { active?: boolean; ready?: boolean; charge?: number; squash?: number; accent?: string; crate?: boolean; fountain?: boolean | 'marble'; open?: number; lacquer?: boolean; parol?: boolean },
): void {
  begin(c, x, y, sc)
  try {
    const accent = opt?.accent ?? '#e8794a'
    switch (kind) {
      case 'key': {
        glow(c, 9 + Math.sin(t * 3) * 0.5, 'rgba(255,210,100,0.24)')
        burst(c, 9.4, -t * 0.4, 'rgba(255,236,170,0.12)')
        c.rotate(-0.5 + Math.sin(t * 3) * 0.12)
        line(c, [-0.6, 0, 5.4, 0], 1.3, '#f2c14e')
        line(c, [3, 0.4, 3, 2.4], 1, '#f2c14e')
        line(c, [5.2, 0.4, 5.2, 2.8], 1, '#f2c14e')
        ring(c, -3, 0, 2.3, 1.5, '#f2c14e')
        // halkada alt gölge ve üst ışık (iki kademe), sapta boydan boya gezen parıltı
        c.beginPath()
        c.arc(-3, 0, 2.3, 0.5, 2.4)
        c.strokeStyle = 'rgba(150,90,20,0.45)'
        c.lineWidth = 0.6
        c.stroke()
        line(c, [-4.6, -1.4, -3.4, -2.2], 0.45, '#fff0b8', false)
        {
          const k = (t * 0.7) % 1
          if (k < 0.45) dab(c, -0.4 + (k / 0.45) * 5.6, -0.25, 0.7, 0.35, `rgba(255,255,240,${(Math.sin((k / 0.45) * Math.PI) * 0.9).toFixed(3)})`)
          else if (k > 0.6 && k < 0.85) twinkle(c, -4.4, -2.2, Math.sin(((k - 0.6) / 0.25) * Math.PI) * 1.3)
        }
        break
      }
      case 'stamp': {
        glow(c, 10.5 + Math.sin(t * 2.6) * 0.5, 'rgba(255,240,200,0.22)')
        burst(c, 11, t * 0.3, 'rgba(255,244,210,0.12)')
        c.rotate(Math.sin(t * 2) * 0.08)
        // tırtıklı kenar
        shape(
          c,
          () => {
            const h = 4.4
            const r = 1.1
            for (let i = 0; i < 4; i++) c.arc(-3.3 + i * 2.2, -h, r, Math.PI, 0)
            for (let i = 0; i < 4; i++) c.arc(h, -3.3 + i * 2.2, r, -Math.PI / 2, Math.PI / 2)
            for (let i = 0; i < 4; i++) c.arc(3.3 - i * 2.2, h, r, 0, Math.PI)
            for (let i = 0; i < 4; i++) c.arc(-h, 3.3 - i * 2.2, r, Math.PI / 2, Math.PI * 1.5)
          },
          '#f8f0dc',
          '#d8c8a8',
        )
        c.fillStyle = accent
        c.fillRect(-3.4, -3.6, 6.8, 5)
        dab(c, 1.6, -2, 1, 1, '#fff4c8')
        c.beginPath()
        c.moveTo(-3.4, 1.4)
        c.lineTo(-1, -1.2)
        c.lineTo(0.6, 0.4)
        c.lineTo(1.6, -0.4)
        c.lineTo(3.4, 1.4)
        c.fillStyle = 'rgba(34,22,31,0.45)'
        c.fill()
        line(c, [-2.6, 3, 2.6, 3], 0.6, '#3a2a1e', false)
        // kâğıtta sol üst ışık, sağ altta ince gölge; ara sıra köşede pırıltı
        dab(c, -3, -4.4, 2.4, 0.5, 'rgba(255,255,255,0.5)', -0.2)
        {
          const k = (t * 0.8) % 1
          if (k < 0.28) twinkle(c, 4.2, -4.6, Math.sin((k / 0.28) * Math.PI) * 1.5)
        }
        break
      }
      case 'crystal': {
        // Dash halkası: toplanmaz, içinden geçilir. Dokunmatik DASH tuşunun aynısı (koyu cam, kırmızı çember, » okları),
        // arkasında hız çizgileri: oyuncu "bu bir dash" diye okusun, hatıra ya da mücevher sanmasın.
        const RED = '#e5484d'
        if (opt?.active === false) {
          refill(c, 4.3, RED, opt?.charge)
          chevrons(c, -0.6, 0, 0, '#ffb4a8', 0.5)
          break
        }
        // dash hakkın varken soluk durur (o an işe yaramaz); dash'i harcayınca parlar ve dalga yayar
        const ready = opt?.ready !== false
        if (ready) {
          for (let i = 0; i < 2; i++) {
            const ph = (t * 1.1 + i * 0.5) % 1
            c.globalAlpha = (1 - ph) * 0.55
            c.beginPath()
            c.arc(0, 0, 5.6 + ph * 4.5, 0, TAU)
            c.strokeStyle = '#ff8a70'
            c.lineWidth = 0.6
            c.stroke()
          }
          c.globalAlpha = 1
          glow(c, 8.4 + Math.sin(t * 4) * 0.6, 'rgba(255,110,90,0.26)')
          // arkada sola kayan üç hız çizgisi
          const sh = (t * 9) % 3
          line(c, [-6.8 - sh * 0.5, -2.6, -9.2 - sh, -2.6], 0.75, 'rgba(255,214,196,0.85)', false)
          line(c, [-7.2 - sh * 0.5, 0, -11 - sh, 0], 0.95, 'rgba(255,236,224,0.95)', false)
          line(c, [-6.8 - sh * 0.5, 2.6, -9.2 - sh, 2.6], 0.75, 'rgba(255,214,196,0.85)', false)
        } else c.globalAlpha = 0.68
        hoop(c, 4.3, 1.5, RED, '#8e1f34', '#ffb09c', '#2a2038')
        // » : ileri doğru hafifçe kayan iki ok
        chevrons(c, -0.55, 0, ready ? Math.sin(t * 6) * 0.35 : 0, ready ? '#ffffff' : '#e0d8ea', 1)
        c.globalAlpha = 1
        break
      }
      case 'nitro': {
        // Nitro tüpü: yuvarlak omuzlu kırmızı çelik tüp, ağzından geriye savrulan alev; oyunun dash kırmızısından ayrı (sıcak turuncu)
        if (opt?.active === false) {
          refill(c, 6.2, '#ff9a3c', opt?.charge)
          c.globalAlpha = 0.5
          boltMark(c, 1.25, '#ffb454')
          c.globalAlpha = 1
          break
        }
        c.translate(0, Math.sin(t * 3) * 0.6)
        glow(c, 8.8 + Math.sin(t * 5) * 0.5, 'rgba(255,150,60,0.24)')
        // arkasında hız okları: "hızlandırır" diye okunsun (saatle kayar)
        const sh = (t * 6) % 2
        for (const [dx, a] of [[-7.7, 0.45], [-5.7, 0.85]] as const) line(c, [dx - sh, -2.6, dx + 1.7 - sh, 0, dx - sh, 2.6], 0.95, `rgba(255,214,110,${a})`, false)
        // alev: dışta turuncu dil, içte sarı çekirdek, dipte mavi
        const f = Math.sin(t * 18) * 0.7
        shape(
          c,
          () => {
            c.moveTo(-1.5, -6.2)
            c.bezierCurveTo(-3, -8, -2.2, -9.6, -1.2, -10.4 - f)
            c.quadraticCurveTo(-0.8, -9.2, -0.2, -9)
            c.quadraticCurveTo(0, -11, 1.4, -12 + f)
            c.bezierCurveTo(1.2, -10, 3.2, -8.6, 1.5, -6.2)
          },
          '#ff8a2c',
          '#c84a16',
        )
        dab(c, 0.1, -7.6, 1, 1.7 + f * 0.3, '#ffe27a')
        dab(c, 0, -6.6, 0.8, 0.6, '#bfeaff')
        // gövde: yuvarlak omuz ve dip, solda parlak şerit, sağda serin gölge
        shape(
          c,
          () => {
            c.moveTo(-3.4, -2.4)
            c.quadraticCurveTo(-3.3, -4.8, -1.4, -5)
            c.lineTo(1.4, -5)
            c.quadraticCurveTo(3.3, -4.8, 3.4, -2.4)
            c.lineTo(3.4, 4)
            c.quadraticCurveTo(3.4, 5.4, 2.2, 5.4)
            c.lineTo(-2.2, 5.4)
            c.quadraticCurveTo(-3.4, 5.4, -3.4, 4)
          },
          '#e04a3e',
        )
        c.fillStyle = '#fbf6ec'
        c.fillRect(-3.3, -2, 6.6, 5.4)
        c.fillStyle = 'rgba(70,20,60,0.28)'
        c.fillRect(1.6, -4.2, 1.7, 9)
        c.fillStyle = 'rgba(70,20,60,0.16)'
        c.fillRect(0.5, -4.6, 1.1, 9.8)
        c.fillStyle = 'rgba(255,255,255,0.6)'
        c.fillRect(-2.7, -3.9, 0.8, 8.4)
        boltMark(c, 1, '#ff9f1e', '#9a4c0a')
        // ağız: çelik meme ve halkası
        poly(c, [-1.7, -6.4, 1.7, -6.4, 2, -4.9, -2, -4.9], '#a9b2c2', '#5a6076')
        line(c, [-1.2, -6, 0, -6], 0.45, '#ffffff', false)
        break
      }
      case 'wing': {
        // Kanat halkası: içinden geçilir, havada bir zıplama verir. Altın halka, iki yanında üç katlı tüylü altın kanat, ortada
        // yukarı bakan "^" (zıplama). Harcanınca soluk kesik halka ve dolan yay (dash halkasıyla aynı dil, başka renk)
        const GOLD = '#f5c44e'
        if (opt?.active === false) {
          refill(c, 4.6, GOLD, opt?.charge)
          c.globalAlpha = 0.6
          line(c, [-1.8, 0.7, 0, -1.1, 1.8, 0.7], 0.8, '#ffe7a0', false)
          c.globalAlpha = 1
          break
        }
        // hak eldeyken (ready false) soluk durur: o an işe yaramaz
        const live = opt?.ready !== false
        c.globalAlpha = live ? 1 : 0.62
        c.translate(0, Math.sin(t * 2.6) * 0.8)
        if (live) glow(c, 11 + Math.sin(t * 4) * 0.6, 'rgba(255,190,70,0.3)')
        // kanatlar altın-turuncu ve geniş (uçuş tüyünün yuvarlak mavi kabarcığından tek bakışta ayrılsın;
        // 11 Aralık 2026, kullanıcı); saatle çırpar
        const flap = Math.sin(t * 5) * 1.1
        if (opt?.parol) {
          // Manila: the ring is the hoop of a lit five-pointed star lantern with two paper tassels
          for (const d of [-1, 1]) for (const q of [-0.8, 0, 0.8]) line(c, [d * 4.6, 6, d * 5 + q + Math.sin(t * 2.4 + d) * 0.6, 13], 0.8, d < 0 ? '#ff7a8c' : '#ffe08a', false)
          const star = (r: number, col: string, edge?: string) => {
            const p: number[] = []
            for (let i = 0; i < 10; i++) {
              const an = -Math.PI / 2 + (i * Math.PI) / 5
              p.push(Math.cos(an) * (i % 2 ? r * 0.56 : r), Math.sin(an) * (i % 2 ? r * 0.56 : r))
            }
            poly(c, p, col, edge)
          }
          star(11.6 + flap * 0.3, '#f0506a', '#6a1a34')
          star(9.4 + flap * 0.3, '#ffd46a')
        } else
          for (const d of [-1, 1]) {
            // üç uçuş tüyü alttan üste biner; uçları yuvarlak, çırpınca uçtakiler daha çok oynar
            const quill = (len: number, y: number, lift: number, wide: number, col: string, dark: string) => {
              const tx = d * (4 + len)
              const ty = y - lift - flap * (len / 8)
              shape(
                c,
                () => {
                  c.moveTo(d * 3.6, y - wide * 0.5)
                  c.bezierCurveTo(d * (4 + len * 0.4), y - lift * 0.5 - wide - flap * 0.3, d * (4 + len * 0.8), ty - wide * 0.7, tx, ty)
                  c.bezierCurveTo(d * (4 + len * 0.95), ty + wide * 1.1, d * (4 + len * 0.45), y + wide * 0.9 - lift * 0.1, d * 3.6, y + wide * 0.8)
                },
                col,
              )
              line(c, [d * 4.8, y, d * (4 + len * 0.55), y - lift * 0.42 - flap * 0.25, tx - d * 0.9, ty + 0.3], 0.4, dark, false)
            }
            quill(5, 2.6, 0.2, 1.3, d < 0 ? '#f0a440' : '#d98a30', 'rgba(140,70,14,0.6)')
            quill(7.2, 0.8, 1.8, 1.5, d < 0 ? '#ffbf58' : '#eda23e', 'rgba(150,80,16,0.55)')
            quill(8.6, -1.2, 4.4, 1.7, d < 0 ? '#ffe09a' : '#ffc968', 'rgba(170,96,20,0.5)')
            dab(c, d * 8.2, -4.1 - flap * 0.6, 1.7, 0.4, 'rgba(255,255,240,0.75)', d * -0.5)
          }
        hoop(c, 4.5, 1.6, GOLD, '#a8641a', '#fff6cc', '#54300f')
        // çift yukarı ok ("havada bir zıplama daha"): hafifçe yükselir (saatle)
        const up = Math.sin(t * 6) * 0.35
        line(c, [-2, 2.5 - up, 0, 0.5 - up, 2, 2.5 - up], 0.95, '#ffcf6a', false)
        line(c, [-2, 0.2 - up, 0, -1.8 - up, 2, 0.2 - up], 1.05, '#fffbe6', false)
        c.globalAlpha = 1
        break
      }
      case 'feather': {
        // Uçuş tüyü: kabarcığın içinde süzülen ak-mavi tüy; nitro gibi alınınca soluk hat ve dolan yayla bekler
        if (opt?.active === false) {
          refill(c, 6.2, '#8fc4ea', opt?.charge)
          c.globalAlpha = 0.5
          c.rotate(0.55)
          plume(c, 0.62, true)
          c.globalAlpha = 1
          break
        }
        // süzülür: yavaşça iner kalkar (saatle)
        c.translate(0, Math.sin(t * 2.2) * 1.1)
        glow(c, 11 + Math.sin(t * 3) * 0.6, 'rgba(90,190,255,0.3)')
        // gök mavisi kabarcık ve çevresinde dönen iki rüzgâr yayı: yuvarlak mavi siluet, kanat halkasının altın kanatlı
        // genişliğinden tek bakışta ayrılır (11 Aralık 2026, kullanıcı: uçuş ve çift zıplama simgeleri çok daha belirgin olsun)
        dab(c, 0, 0, 8.6, 8.6, 'rgba(96,178,232,0.34)')
        dab(c, 1.3, 1.5, 7, 6.8, 'rgba(40,104,176,0.16)')
        c.beginPath()
        c.arc(0, 0, 8.6, 0, TAU)
        c.lineWidth = 0.9
        c.strokeStyle = 'rgba(206,238,255,0.95)'
        c.stroke()
        c.beginPath()
        c.arc(0, 0, 7.1, Math.PI * 1.04, Math.PI * 1.42)
        c.lineWidth = 1.1
        c.strokeStyle = 'rgba(255,255,255,0.9)'
        c.stroke()
        c.beginPath()
        c.arc(0, 0, 7.3, 0.3, 0.95)
        c.lineWidth = 0.6
        c.strokeStyle = 'rgba(255,255,255,0.5)'
        c.stroke()
        for (let k = 0; k < 2; k++) {
          const a0 = t * 2.4 + k * Math.PI
          c.beginPath()
          c.arc(0, 0, 10.4, a0, a0 + 0.9)
          c.lineWidth = 0.9
          c.strokeStyle = 'rgba(159,216,255,0.85)'
          c.stroke()
        }
        // havada yukarı kayan iki küçük ok: "yükseltir" diye okunsun (saatle)
        const sh = (t * 3) % 2
        for (const [dx, y0, a] of [[-4.9, 2.4, 0.75], [4.9, 4, 0.95]] as const) line(c, [dx - 1.3, y0 - sh, dx, y0 - 1.5 - sh, dx + 1.3, y0 - sh], 0.8, `rgba(255,255,255,${a})`, false)
        c.rotate(0.55 + Math.sin(t * 1.7) * 0.12)
        plume(c, 1, false)
        break
      }
      case 'chest': {
        // Hazine sandığı: yerde duran ceviz sandık, altın kuşaklar ve kilit. open (0..1): kapak geriye açılır, içinden altın ışık
        const k = Math.max(0, Math.min(1, opt?.open ?? 0))
        // kapalıyken üç saniyede bir kıpırdar (içinde bir şey var): tabandan iki kez yaylanır
        const jig = k > 0 ? 0 : twitchAt(t, 3.2, 0.5)
        if (jig) {
          c.translate(0, 6)
          c.rotate(Math.sin(t * 34) * 0.05 * jig)
          c.scale(1 + jig * 0.03, 1 - jig * 0.04)
          c.translate(0, -6)
        }
        dab(c, 0.4, 6.2, 7.4, 0.9, 'rgba(30,14,44,0.2)')
        if (k > 0) {
          // içten yükselen ışık: yumuşak, saatle nabız atan ışınlar
          c.globalAlpha = 0.5 * k
          glow(c, 10 + Math.sin(t * 3) * 0.6, 'rgba(255,214,120,0.3)')
          for (let i = 0; i < 4; i++) {
            const a = -Math.PI / 2 + (i - 1.5) * 0.32
            line(c, [Math.cos(a) * 3, -1 + Math.sin(a) * 2, Math.cos(a) * (9 + Math.sin(t * 4 + i) * 1.2), -1 + Math.sin(a) * (11 + Math.sin(t * 4 + i) * 1.2)], 1.1, '#ffe39a', false)
          }
          c.globalAlpha = 1
        }
        // gövde (alt yarı): sol yüz ılık, sağ yüz serin gölge; lacquer: Binondo's red and gold trunk
        const [WOOD, WOOD_D, LID] = opt?.lacquer ? ['#c8322e', '#5e141e', '#e0483a'] : ['#a8683a', '#6e3e20', '#b8763e']
        poly(c, [-7, -1, 7, -1, 6.6, 6, -6.6, 6], WOOD, WOOD_D)
        line(c, [-6.4, 2.6, 6.4, 2.6], 0.4, WOOD_D, false)
        for (const bx of [-4.6, 4.6]) poly(c, [bx - 0.9, -1, bx + 0.9, -1, bx + 0.9, 6, bx - 0.9, 6], '#f2c14e', '#b8862a')
        if (k > 0) {
          // açık: sandığın ağzı karanlık, kapak geriye yatmış (arkada, ince)
          poly(c, [-6.6, -1.6, 6.6, -1.6, 6.2, 0.2, -6.2, 0.2], '#3a2418')
          dab(c, 0, -0.8, 4.6, 0.9, 'rgba(255,214,120,0.85)')
          c.save()
          c.translate(0, -1.6)
          c.scale(1, 1 - k * 0.75)
          poly(c, [-7, 0, 7, 0, 6.4, -4.6, -6.4, -4.6], LID, WOOD_D)
          c.restore()
        } else {
          // kapalı: kemerli kapak, kuşaklar ve kilit plakası
          shape(c, () => {
            c.moveTo(-7, -1)
            c.lineTo(-7, -3.2)
            c.quadraticCurveTo(0, -8.4, 7, -3.2)
            c.lineTo(7, -1)
          }, LID, WOOD_D)
          for (const bx of [-4.6, 4.6]) line(c, [bx, -1.2, bx, -5.2 + Math.abs(bx) * 0.25], 1.6, '#f2c14e', false)
          poly(c, [-1.6, -2.4, 1.6, -2.4, 1.6, 1.4, -1.6, 1.4], '#f2c14e', '#b8862a')
          dab(c, 0, -0.9, 0.55, 0.55, '#3a2418')
          line(c, [0, -0.6, 0, 0.6], 0.4, '#3a2418', false)
          dab(c, -4.6, -4.6, 1.6, 0.5, 'rgba(255,255,255,0.35)', -0.25)
          line(c, [-6.2, -3.4, 6.2, -3.4], 0.3, 'rgba(110,62,32,0.6)', false)
          // kilitte pırıltı
          const g = (t * 0.6) % 1
          if (g < 0.25) twinkle(c, 1.2, -2.2, Math.sin((g / 0.25) * Math.PI) * 1.5)
        }
        break
      }
      case 'charm': {
        // nazar boncuğu: ipte hafifçe sallanır
        c.translate(0, -8)
        c.rotate(Math.sin(t * 2.4) * 0.14)
        c.translate(0, 8)
        line(c, [0, -8, 0, -4.6], 0.5, '#c9a24a')
        glow(c, 9 + Math.sin(t * 2.8) * 0.5, 'rgba(120,190,255,0.2)')
        burst(c, 9.6, t * 0.3, 'rgba(190,226,255,0.12)')
        ell(c, 0, 0, 5, 5, '#1d3f9a', '#142c70')
        // cam: üstte açık mavi ışık hilali, altta yansıyan ışık
        dab(c, -0.9, -1.2, 3.9, 3.6, 'rgba(90,140,240,0.35)')
        dab(c, 0, 0, 3.2, 3.2, '#f4f8ff')
        dab(c, 0, 0, 2.1, 2.1, '#4ab0e8')
        dab(c, 0, 0, 1, 1, '#120f1a')
        dab(c, -2.6, -2.8, 0.9, 0.55, 'rgba(255,255,255,0.8)', -0.7)
        dab(c, 2.4, 3, 1.2, 0.4, 'rgba(160,200,255,0.4)', -0.7)
        {
          const k = (t * 0.75) % 1
          if (k < 0.3) twinkle(c, 3.6, -3.8, Math.sin((k / 0.3) * Math.PI) * 1.6)
        }
        break
      }
      case 'spring': {
        // kutu 14x8: tabla üstte (y = -4), taban altta (y = 4); basılınca tabla 3 piksel iner
        const sq = Math.max(0, Math.min(1, opt?.squash ?? 0)) * 3
        // İniş yaklaşırken iki uç aydınlanır. Tamponda hazır bir basış varsa ışık birleşir.
        const charge = opt?.charge ?? 0
        if (charge > 0) {
          const y = (opt?.crate ? -5.3 : -4.5) + sq
          const lit = charge === 1 ? '#8affde' : '#ffdb78'
          dab(c, 0, y, 9, 1.7 + charge * 1.1, charge === 1 ? 'rgba(94,252,213,0.29)' : 'rgba(255,202,87,0.28)')
          for (let d = -1; d <= 1; d += 2) {
            line(c, [d * 6.6, y, d * (1 - charge) * 6.6, y], 0.85, lit)
            twinkle(c, d * 6.6, y - 0.3, 1 + charge)
          }
        }
        if (opt?.fountain) {
          // Dubai fountain jet: sandstone basin, turquoise water plate on top (the platform you land on, y = -4 + sq) and a
          // translucent jet that rises and falls on the clock; pressing the plate makes the jet burst higher for a moment
          const SAND = opt.fountain === 'marble' ? '#f2e8d8' : '#d8bf94'
          const SAND_D = opt.fountain === 'marble' ? '#7a6a78' : '#8a6a3e'
          poly(c, [-6.6, 0.4, 6.6, 0.4, 5.8, 4, -5.8, 4], SAND, SAND_D)
          line(c, [-6, 1.2, 6, 1.2], 0.4, 'rgba(255,246,214,0.6)', false)
          line(c, [-5.4, 2.8, 5.4, 2.8], 0.35, 'rgba(138,106,62,0.5)', false)
          const top = -3.4 + sq
          poly(c, [-7, top - 0.6, 7, top - 0.6, 6.4, 0.4, -6.4, 0.4], SAND, SAND_D)
          ell(c, 0, top + 0.2, 6, 1.5, '#3fb8c4', '#1f7e92')
          dab(c, -1.6, top - 0.1, 3.2, 0.5, 'rgba(210,250,252,0.7)')
          line(c, [-5.6, top - 0.5, 5.6, top - 0.5], 0.4, 'rgba(255,255,255,0.6)', false)
          // jet column and arcing droplets (the clock drives both; a pressed plate shoots the jet higher)
          const rise = (0.7 + 0.3 * Math.sin(t * 3.2)) * (1 + sq * 0.25)
          const h = 6.5 * rise
          line(c, [0, top, 0.15 * Math.sin(t * 5), top - h * 0.55, 0.3 * Math.sin(t * 4), top - h], 1.1, 'rgba(190,240,248,0.62)', false)
          line(c, [0, top, 0, top - h * 0.8], 0.45, 'rgba(255,255,255,0.8)', false)
          for (let i = 0; i < 6; i++) {
            const u = (t * 0.9 + i / 6) % 1
            const side = i % 2 ? 1 : -1
            dab(c, side * (0.4 + u * 4.2), top - h + u * (h * 0.9) - Math.sin(u * Math.PI) * 1.2, 0.5, 0.5, 'rgba(210,248,252,' + (0.85 - u * 0.5).toFixed(2) + ')')
          }
          break
        }
        if (opt?.crate) {
          for (let i = 0; i < 5; i++) ell(c, -4.8 + i * 2.4, -3.6 + sq, 1.6, 1.5, i % 2 ? '#f39a2e' : '#ffb84a')
          for (let i = 0; i < 5; i++) dab(c, -5.3 + i * 2.4, -4.2 + sq, 0.5, 0.3, 'rgba(255,244,200,0.7)', -0.5)
          poly(c, [-7, -2.6 + sq, 7, -2.6 + sq, 6.4, 4, -6.4, 4], '#b8763e', '#7a4a24')
          line(c, [-6.4, 0.8 + sq / 2, 6.4, 0.8 + sq / 2], 0.45, '#7a4a24', false)
          for (const px of [-3, 3]) line(c, [px, -2 + sq, px, 3.6], 0.45, '#7a4a24', false)
          break
        }
        poly(c, [-5, 2.2, 5, 2.2, 5.6, 4, -5.6, 4], '#4a4458', '#2e2a3a')
        const top = -2.6 + sq
        const pitch = (2.2 - top) / 4
        line(c, [-3.4, top, 3.4, top + pitch, -3.4, top + pitch * 2, 3.4, top + pitch * 3, -3.4, 2.2], 0.8, '#c4d7e5')
        dab(c, -4.1, 3.15, 0.56, 0.47, '#a8b8cd')
        dab(c, 4.1, 3.15, 0.56, 0.47, '#a8b8cd')
        // tabla: üstte ışık çizgisi, alt kenarda gölge bandı (iki kademe); boştayken hafifçe titrer (yay gergin)
        const hum = sq ? 0 : Math.sin(t * 5) * 0.12
        poly(c, [-7, -4 + sq + hum, 7, -4 + sq + hum, 6.4, -2 + sq, -6.4, -2 + sq], accent)
        line(c, [-5.9, -2.45 + sq, 5.9, -2.45 + sq], 0.5, 'rgba(60,20,50,0.28)', false)
        line(c, [-5.6, -3.4 + sq + hum, 5.6, -3.4 + sq + hum], 0.4, 'rgba(255,255,255,0.55)', false)
        break
      }
    }
  } finally {
    end(c)
  }
}

/**
 * Bambu yayı (sim BAMBOO, Platform axis `k`): (x, y) salın o anki üst ortası (ekran pikseli). Japon bahçesinin taze yeşil
 * bambusu: dipteki toprak yığınından eğik yükselen boğumlu gövde (boğumlarda koyu halka ve ışık), üst boğumlardan sarkan mızrak
 * yapraklar, tepede iple bağlanmış iki kısa kamıştan sal ve salın ucunda fırlatma yönüne uçuşan kırmızı-beyaz kâğıt şerit
 * (shide): yön uzaktan okunur. o.dir fırlatma yönü (bambu öbür yana eğik dikilmiştir), o.len salın dik duruştaki üstünden zemine
 * (px), o.ox / o.oy salın dik duruşundan kayması (px; eğildikçe büyür), o.bend eğilme (0..1), o.taut gerili mi (dolu: titrer,
 * gövdede gerilme parıltısı; renk değil hareket ve parlaklık), o.since son fırlatmadan beri sn (gövde ileri geri sallanıp durulur),
 * o.maple genç akçaağaç (Montreal): kahverengi gövde, turuncu-kızıl yapraklar.
 */
export function drawBamboo(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { dir: 1 | -1; len: number; ox: number; oy: number; bend: number; taut: boolean; since: number; maple?: boolean }): void {
  begin(c, x, y, sc)
  try {
    const mp = !!o.maple
    const [GREEN, DEEP, PALE] = mp ? ['#9a6a4a', '#4e3022', '#d8a884'] : ['#6fae3e', '#3f7424', '#b8e07c']
    const d = o.dir
    // fırlatmadan sonra gövde fırlatma yönüne savrulup sönerek durulur (yalnız çizim; sal fizikte dik)
    const wob = o.since < 1.2 ? Math.exp(-o.since * 6) * Math.sin(o.since * 26) * 5 : 0
    const jig = o.taut ? Math.sin(t * 70) * 0.6 : 0
    const tipX = d * wob + jig
    const tipY = -Math.abs(wob) * 0.25
    // dip: salın dik duruşundan zemine; bambu fırlatma yönünün tersine eğik dikilir (dip fırlatma yönünde)
    const lean = Math.min(22, o.len * 0.42)
    const bx = -o.ox + d * lean
    const by = -o.oy + o.len
    // gövde: dipten uca ikinci dereceden eğri; eğildikçe yay eğilme yanına (fırlatmanın tersine) şişer
    const bow = 2.5 + 9 * o.bend
    const mx = (bx + tipX) / 2
    const my = (by + tipY + 3) / 2
    const ln = Math.hypot(tipX - bx, tipY + 3 - by) || 1
    // gövdeye dik birim (eğilme yanına bakan)
    let nx = -(tipY + 3 - by) / ln
    let ny = (tipX - bx) / ln
    if (nx * -d < 0) {
      nx = -nx
      ny = -ny
    }
    const kx = mx + nx * bow
    const ky = my + ny * bow
    const at = (s: number): [number, number] => {
      const u = 1 - s
      return [u * u * bx + 2 * u * s * kx + s * s * tipX, u * u * by + 2 * u * s * ky + s * s * (tipY + 3)]
    }
    // dipteki toprak ve yanında küçük bir filiz
    ell(c, bx, by, 5.2, 1.8, '#6b4a2e', '#3e2a18')
    dab(c, bx - 1.5, by - 0.6, 2.4, 0.6, 'rgba(255,232,190,0.25)')
    line(c, [bx + d * 3.4, by, bx + d * 4.2, by - 5], 1.1, mp ? '#a87450' : '#7cba48')
    line(c, [bx + d * 4.2, by - 5, bx + d * 6.6, by - 6.6], 0.8, mp ? '#e88a34' : '#8ccc54', false)
    // gövde
    const pts: number[] = []
    for (let i = 0; i <= 12; i++) {
      const [px, py] = at(i / 12)
      pts.push(px, py)
    }
    line(c, pts, 3.4, GREEN)
    // ışık yanı (sol üst) ve boğumlar
    const glint: number[] = []
    for (let i = 0; i <= 12; i++) {
      const [px, py] = at(i / 12)
      glint.push(px - 0.8, py - 0.3)
    }
    line(c, glint, 0.7, PALE, false)
    const nodes = Math.max(2, Math.round(o.len / 11))
    for (let i = 1; i <= nodes; i++) {
      const s = i / (nodes + 1)
      const [px, py] = at(s)
      const [qx, qy] = at(Math.min(1, s + 0.02))
      const tl = Math.hypot(qx - px, qy - py) || 1
      const ex = (-(qy - py) / tl) * 2.3
      const ey = ((qx - px) / tl) * 2.3
      line(c, [px - ex, py - ey, px + ex, py + ey], 1, DEEP)
      dab(c, px - ex * 0.5 - 0.4, py - ey * 0.5 - 0.6, 0.7, 0.45, 'rgba(240,255,210,0.7)')
    }
    // gerilme parıltısı: eğildikçe gövdenin dış yayında açık çizgiler (dolunca titreyerek parlar)
    if (o.bend > 0.35) {
      c.globalAlpha = Math.min(1, (o.bend - 0.35) * 1.6) * (o.taut ? 0.75 + 0.25 * Math.sin(t * 30) : 0.6)
      for (const s of [0.3, 0.5, 0.7]) {
        const [px, py] = at(s)
        line(c, [px - nx * 3.2, py - ny * 3.2, px - nx * 5, py - ny * 5], 0.5, '#fffbe0', false)
      }
      c.globalAlpha = 1
    }
    // yapraklar: üst boğumlardan, eğilme ve esintiyle sallanır
    const leaf = (s: number, side: number, ph: number, size: number) => {
      const [px, py] = at(s)
      const a = side * (0.7 + 0.25 * Math.sin(t * 1.4 + ph)) + d * o.bend * 0.6 + (o.taut ? Math.sin(t * 40 + ph) * 0.08 : 0)
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const L = size
      const W = size * 0.22
      const P = (u: number, v: number) => [px + ca * u - sa * v, py + sa * u + ca * v]
      if (mp) {
        // akçaağaç yaprağı: kısa sap, beş sivri lob
        const R = size * 0.62
        line(c, [...P(0, 0), ...P(L * 0.45, 0)], 0.5, '#7a3a24', false)
        const star = [[0.35, 0], [0.3, -0.55], [0.75, -0.42], [0.85, -0.95], [1.15, -0.4], [1.75, 0], [1.15, 0.4], [0.85, 0.95], [0.75, 0.42], [0.3, 0.55]]
        poly(c, star.flatMap(([u, v]) => P(L * 0.2 + u * R, v * R)), side > 0 ? '#ee7a2c' : '#d8452c', '#7e2418')
        line(c, [...P(L * 0.45, 0), ...P(L * 0.2 + R * 1.5, 0)], 0.3, 'rgba(255,232,180,0.7)', false)
        return
      }
      poly(c, [...P(0, 0), ...P(L * 0.35, -W), ...P(L, 0), ...P(L * 0.35, W)], side > 0 ? '#7cc04a' : '#66a83a', '#3f7424')
      line(c, [...P(0.5, 0), ...P(L * 0.85, 0)], 0.3, 'rgba(230,255,200,0.6)', false)
    }
    leaf(0.62, -1, 0.3, 7.5)
    leaf(0.66, 1, 1.7, 6.5)
    leaf(0.82, 1, 2.9, 8)
    leaf(0.86, -1, 4.1, 6)
    // kâğıt şerit (shide): salın ucundan fırlatma yönüne uçuşur; dolarken hızlanır
    const flap = t * (5 + o.bend * 7)
    const sh: number[] = []
    for (let i = 0; i <= 4; i++) sh.push(tipX + d * (2 + i * 2.6), tipY + 2.5 + i * 0.9 + Math.sin(flap - i * 0.9) * (0.5 + i * 0.35))
    line(c, sh, 1.6, '#e0463a')
    for (let i = 1; i <= 4; i += 2) dab(c, sh[i * 2], sh[i * 2 + 1], 1, 0.7, '#fff6e8')
    // sal: iki kısa kamış üst üste, ortada çapraz ip
    const sx = tipX
    const sy = tipY
    poly(c, [sx - 8, sy + 0.4, sx + 8, sy + 0.4, sx + 8, sy + 2.9, sx - 8, sy + 2.9], mp ? '#b8825a' : '#8cc152', mp ? '#5e3a26' : '#4e8a2e')
    poly(c, [sx - 7.2, sy + 3, sx + 7.2, sy + 3, sx + 7.2, sy + 5.4, sx - 7.2, sy + 5.4], mp ? '#a06e4a' : '#78ae44', DEEP)
    line(c, [sx - 7.6, sy + 1, sx + 7.6, sy + 1], 0.45, 'rgba(240,255,210,0.75)', false)
    for (const ex of [-4.5, 4.5]) line(c, [sx + ex, sy + 0.4, sx + ex, sy + 2.9], 0.5, mp ? '#5e3a26' : '#4e8a2e', false)
    line(c, [sx - 1.6, sy + 0.2, sx + 1.6, sy + 5.6], 0.7, '#c8a066', false)
    line(c, [sx + 1.6, sy + 0.2, sx - 1.6, sy + 5.6], 0.7, '#c8a066', false)
  } finally {
    end(c)
  }
}

/**
 * Uçurtma ipi (sim KITE): (x, y) ipin ucundaki tutamak (ekran pikseli). Pekin'in kırlangıç uçurtması (sha yan): beyaz gövde,
 * kırmızı-altın kanat bantları, mavi ayrıntılar, çatal kuyruk; kuyruktan rüzgâra savrulan iki uzun renkli şerit. Uçurtma tutamağın
 * yukarısında, gideceği yöne (o.dir) doğru durur; ip hafif sarkık (yolcuyla gerilir). Tutamak, oyuncunun asıldığı tahta makara.
 * Uçurtmanın önünde gidiş yönüne akan rüzgâr çizgileri yönü uzaktan okutur. o.ride yolcusu var mı, o.v hat boyunca hız (px/sn),
 * o.back evine dönüyor mu, o.warn (0..1) dönmeden önceki pırpır (kanat titrer, şeritler düşer).
 */
export type KiteLook = 'swallow' | 'kestrel' | 'eagle'
/** body, body edge, wing band, band edge, wing tip, tip edge, dot; ribbon pair */
const KITE_TONE: Record<KiteLook, readonly string[]> = {
  swallow: ['#fbf3e4', '#b8a888', '#d8362e', '#8a1e1a', '#2f6fb3', '#1a3e66', '#f2c03e', '#e0463a', '#f2c03e'],
  // La Paz: Andean kestrel in aguayo cloth
  kestrel: ['#f2a24e', '#8a3c1e', '#ec4a86', '#86204c', '#5a6ec0', '#28305e', '#ffe08a', '#ec4a86', '#38b0a0'],
  // Ulan Batur: steppe eagle, brown and gold, blue and red tail
  eagle: ['#9c6636', '#46281a', '#f0c050', '#8a5a1c', '#4a2c22', '#22141a', '#fff0c8', '#d8382e', '#2c78d0'],
}

/** Pekin's sha yan: white body, red bands, blue tips, forked tail */
function swallowKite(c: Ctx, flutter: number, [body, edge, band, bandD, tip, tipD, dot]: readonly string[]) {
  for (const s of [-1, 1]) {
    poly(c, [0, -6, s * 6, -8.5 - flutter * 0.3, s * 17, -5 + flutter, s * 16, -1 + flutter, s * 7, 0.5, s * 2.6, 4], body, edge)
    poly(c, [s * 5.5, -7.2, s * 12, -6.4 + flutter * 0.6, s * 11.2, -2.8 + flutter * 0.6, s * 5, -1.6], band, bandD)
    poly(c, [s * 13.6, -5.6 + flutter, s * 17, -5 + flutter, s * 16, -1 + flutter, s * 13, -1.8 + flutter], tip, tipD)
    dab(c, s * 8.6, -4.4 + flutter * 0.6, 1.1, 1.1, dot)
  }
  for (const s of [-1, 1]) poly(c, [s * 1.2, 6, s * 2.8, 6.4, s * 6, 15.5, s * 4, 15.8], body, edge)
  poly(c, [0, -12, 3, -6, 2.6, 7, 0, 9, -2.6, 7, -3, -6], body, edge)
  poly(c, [0, -4, 2, -1, 0, 6, -2, -1], band, bandD)
  lit(c, -0.8, -6, 1.6, 2.4)
  for (const s of [-1, 1]) dab(c, s * 1.2, -8.6, 0.75, 0.75, '#1c1820')
  line(c, [-1.4, -11, 0, -12.6, 1.4, -11], 0.5, dot, false)
}

/** wings and tail of the two birds of prey: broad fingered wings, a fan tail */
function raptorKite(c: Ctx, look: 'kestrel' | 'eagle', flutter: number, tone: readonly string[]) {
  const [body, edge, band, bandD, tip, tipD, dot] = tone
  const big = look === 'eagle'
  const span = big ? 21 : 18
  poly(c, [-2.6, 6, 2.6, 6, big ? 7 : 5, 15, 2, 14, 0, 16, -2, 14, big ? -7 : -5, 15], body, edge)
  poly(c, [-3.6, 11, 3.6, 11, 4.6, 13.2, -4.6, 13.2], big ? '#fff0c8' : tip)
  for (const s of [-1, 1]) {
    // three finger feathers, then the wing with its band
    for (let k = 0; k < 3; k++) poly(c, [s * (span - 7), -5 + k * 2.4 + flutter * 0.6, s * (span + 1 - k * 1.4), -7 + k * 3.4 + flutter, s * (span - 1 - k * 1.6), -4.4 + k * 3.4 + flutter], tip, tipD)
    poly(c, [0, -7, s * 7, -10 - flutter * 0.3, s * (span - 4), -7 + flutter * 0.8, s * (span - 6), 1.4 + flutter * 0.8, s * 7, 3.4, s * 2.2, 5], body, edge)
    poly(c, [s * 4, -5.6, s * (span - 6), -4.6 + flutter * 0.6, s * (span - 6.6), -1.4 + flutter * 0.6, s * 4, 0.2], band, bandD)
    for (const q of [6, 9.4]) dab(c, s * q, -2.8 + flutter * 0.4, 1, 1, dot)
  }
  poly(c, [0, -11, 3.4, -5, 2.8, 7, 0, 9, -2.8, 7, -3.4, -5], body, edge)
  for (let k = 0; k < 3; k++) line(c, [-1.6, -1 + k * 2.6, 0, 0 + k * 2.6, 1.6, -1 + k * 2.6], 0.7, dot, false)
  ell(c, 0, -10, 3, 2.8, big ? '#f0dcb0' : body, edge)
  for (const s of [-1, 1]) {
    if (!big) line(c, [s * 2, -9.4, s * 1.7, -7.8], 0.7, tipD, false)
    dab(c, s * 1.3, -10.3, 0.75, 0.75, '#1c1820')
  }
  poly(c, [-0.9, -11.4, 0.9, -11.4, 0, -13.8], '#f6c040', '#7a4a14')
}

export function drawKite(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { dir: 1 | -1; ride: boolean; v: number; back: boolean; warn: number; look?: KiteLook }): void {
  begin(c, x, y, sc)
  try {
    const d = o.dir
    const speed = Math.min(1, Math.abs(o.v) / 90)
    // uçurtmanın yeri: tutamağın üstünde, gidiş yönüne; hızlandıkça öne yatar, esintiyle salınır
    const bob = Math.sin(t * 1.7) * 2.2 + Math.sin(t * 0.63 + 1) * 1.4
    const kx = d * (13 + speed * 9) + Math.sin(t * 1.1) * 1.6
    const ky = -50 + bob + speed * 4
    const tilt = d * (0.12 + speed * 0.18) + Math.sin(t * 1.3) * 0.06 + (o.warn > 0 ? Math.sin(t * 34) * 0.12 * o.warn : 0) + (o.back ? -d * 0.2 : 0)
    // rüzgâr çizgileri: uçurtmanın çevresinde gidiş yönüne akar
    for (let i = 0; i < 3; i++) {
      const u = ((t * (26 + speed * 40) + i * 17) % 48) / 48
      const wx = kx + d * (-24 + u * 48)
      const wy = ky - 10 + i * 9
      c.globalAlpha = Math.sin(u * Math.PI) * 0.5
      line(c, [wx, wy, wx + d * 7, wy - 0.6, wx + d * 10, wy + 0.4], 0.5, '#ffffff', false)
    }
    c.globalAlpha = 1
    // ip: tutamaktan uçurtmanın köprüsüne, ortası sarkık (yolcuyla gerili)
    const bx = kx - Math.sin(tilt) * 3
    const by = ky + 6
    const sag = o.ride ? 2 : 7 + Math.sin(t * 1.2) * 1.2
    const string: number[] = []
    for (let i = 0; i <= 10; i++) {
      const s = i / 10
      string.push(bx * s, -3 + (by + 3) * s + Math.sin(Math.PI * s) * sag)
    }
    line(c, string, 0.55, '#3a2a20', false)
    line(c, string, 0.28, '#fff4dc', false)
    // kuyruk şeritleri: çatal kuyruğun uçlarından rüzgâra (gidişin tersine) savrulur
    c.save()
    c.translate(kx, ky)
    c.rotate(tilt)
    const droop = o.warn * 6 + (o.ride ? 0 : 3)
    const look = o.look ?? 'swallow'
    const tone = KITE_TONE[look]
    for (const [side, col] of [[-1, tone[7]], [1, tone[8]]] as const) {
      const rb: number[] = []
      for (let i = 0; i <= 7; i++) {
        const u = i / 7
        rb.push(side * 5 - d * u * (22 + speed * 10), 15 + u * (6 + droop) + Math.sin(t * (6 + speed * 6) - i * 0.9 + side) * (0.6 + u * 2.6))
      }
      line(c, rb, 1.5, col)
      for (let i = 2; i <= 6; i += 2) dab(c, rb[i * 2], rb[i * 2 + 1], 0.9, 0.6, 'rgba(255,255,255,0.7)')
    }
    // kanatlar (titreşim uyarıda büyür): beyaz zemin, kırmızı bant, mavi uç
    const flutter = Math.sin(t * 9) * (0.6 + o.warn * 1.6)
    if (look !== 'swallow') raptorKite(c, look, flutter, tone)
    else swallowKite(c, flutter, tone)
    c.restore()
    // tutamak: tahta makara (oyuncu buna asılır), ipin sargısı
    ell(c, 0, 0, 3.4, 3.4, '#a8743a', '#5e3e1c')
    ring(c, 0, 0, 2.2, 0.7, '#f3e6c4')
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4
      line(c, [Math.cos(a) * 0.8, Math.sin(a) * 0.8, Math.cos(a) * 2.8, Math.sin(a) * 2.8], 0.35, '#5e3e1c', false)
    }
    dab(c, -1, -1.1, 1, 0.7, 'rgba(255,240,210,0.6)')
  } finally {
    end(c)
  }
}

/** height of the cable car's rope above the deck, world pixels */
const CABLE_UP = 44

/** the hanging cabin's coat: shell, shell edge, pillars; `clear`: La Paz's glass capsule on a double rope with white steel masts */
export interface CableLook {
  shell: string
  edge: string
  post: string
  clear?: boolean
}
export const QUITO_CABLE: CableLook = { shell: '#d8483c', edge: '#7a1f20', post: '#a83230' }
/** Sandia Peak Tramway (Albuquerque) */
export const SANDIA_CABLE: CableLook = { shell: '#2f7fa8', edge: '#173f5c', post: '#246588' }
/** Mi Teleférico: the line you ride first is red, the next one yellow */
export const PAZ_CABLE: readonly CableLook[] = [
  { shell: '#e0333c', edge: '#761620', post: '#9c2028', clear: true },
  { shell: '#f4c22a', edge: '#80560e', post: '#b88412', clear: true },
]

/** Quito's TelefériQo line: two steel ropes over the cabin's roof between a pylon at each end; nothing stands under the line */
function cableLine(c: Ctx, t: number, o: { ex: number; ey: number; w: number; warm: boolean }, k: CableLook) {
  const mx = o.w / 2
  const s = Math.sign(o.ex || 1)
  const a = [mx - s * (o.w / 2 + 6), 0]
  const b = [mx + o.ex + s * (o.w / 2 + 6), o.ey]
  for (const [px, py] of [a, b]) {
    poly(c, [px - 2.4, py + 7, px + 2.4, py + 7, px + 1.3, py - CABLE_UP - 2, px - 1.3, py - CABLE_UP - 2], k.clear ? '#e4eaf2' : '#7c8a92', '#3a444c')
    if (!k.clear) for (let q = 0; q < 4; q++) line(c, [px - 1.9 + q * 0.2, py + 1 - q * 11, px + 1.7 - q * 0.2, py - 8 - q * 11], 0.5, '#3a444c', false)
    poly(c, [px - 6, py - CABLE_UP - 3.4, px + 6, py - CABLE_UP - 3.4, px + 5, py - CABLE_UP - 1, px - 5, py - CABLE_UP - 1], k.clear ? k.shell : '#c8443a', k.clear ? k.edge : '#6a1e1c')
    dab(c, px, py - CABLE_UP - 5, 3.4, 3.4, `rgba(255,214,120,${(0.2 + (o.warm ? 0.16 : 0.05 * Math.sin(t * 2 + px))).toFixed(2)})`)
    ell(c, px, py - CABLE_UP - 5, 1.3, 1.5, '#ffd677', '#8a5a1c')
  }
  for (const [d, w, col] of [[0, 1.3, '#38424c'], [0, 0.5, '#a8b4bc'], [2.6, 0.6, '#4a545e']] as const) line(c, [a[0], a[1] - CABLE_UP + d, mx, d - CABLE_UP, mx + o.ex, o.ey - CABLE_UP + d, b[0], b[1] - CABLE_UP + d], w, col, false)
}

/** hanging cabin: red and white shell with a broad window over the city, steel arm up to the grip on the rope, a folded sill as the deck */
function cableCabin(c: Ctx, t: number, o: { w: number; ready: boolean; moving: boolean }, k: CableLook) {
  const w = o.w
  const m = w / 2
  c.translate(0, o.moving ? Math.sin(t * 9) * 0.2 : 0)
  line(c, [m, -30, m, -CABLE_UP + 1], 1.6, '#5a666e')
  for (const q of [-3, 3]) ell(c, m + q, -CABLE_UP - 0.4, 1.7, 1.7, '#8a969e', '#30383e')
  poly(c, [m - 5, -CABLE_UP + 1, m + 5, -CABLE_UP + 1, m + 4, -CABLE_UP + 3, m - 4, -CABLE_UP + 3], '#5a666e', '#30383e')
  shape(c, () => c.roundRect(-1.6, -30, w + 3.2, 34, k.clear ? 10 : 5), k.shell, k.edge)
  // the capsule is nearly all glass: a tall window under a thin coloured roof
  if (k.clear) shape(c, () => c.roundRect(0.4, -27.4, w - 0.8, 20.4, 7), 'rgba(214,238,250,0.94)', k.edge)
  else shape(c, () => c.roundRect(1, -25.6, w - 2, 15, 3), 'rgba(206,232,244,0.92)', '#5a2a30')
  poly(c, [4, -24.6, 9, -24.6, 5.4, -12, 2.4, -12], 'rgba(255,255,255,0.5)')
  const panes = Math.max(2, Math.round(w / 16))
  for (let q = 1; q < panes; q++) line(c, [(w * q) / panes, -25.4, (w * q) / panes, k.clear ? -7.6 : -10.8], 0.9, k.post, false)
  if (!k.clear) poly(c, [-1.2, -8.6, w + 1.2, -8.6, w + 1.2, -5.6, -1.2, -5.6], '#fff4e0')
  lit(c, m * 0.6, -28.4, m * 0.5, 0.7)
  dab(c, m, -31, 1.5, 1.2, o.ready && Math.sin(t * 16) > 0 ? '#fff6c0' : '#e8b84a')
  poly(c, [-2, 0, w + 2, 0, w + 1, 2.6, -1, 2.6], '#d8dee2', '#4a545c')
}

/**
 * Funicular rail (sim FUNI): (x, y) is the deck top at the cabin's home (screen pixels), `ex`/`ey` the line's end offset in world
 * pixels (the cabin travels from (0,0) to (ex,ey)), `w` the cabin width; `legs[i]` is the trestle height under the i-th tie (px,
 * 0 = none). A dark timber rail with two edge lines, ties every 16 px, trestle posts down to the ground and a lit station post
 * with a lantern at each end (`warm` brightens the lanterns while a cabin is boarded or moving).
 */
export function drawFuniRail(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { ex: number; ey: number; w: number; legs: number[]; warm: boolean; cable?: CableLook }): void {
  begin(c, x, y, sc)
  try {
    if (o.cable) {
      cableLine(c, t, o, o.cable)
      return
    }
    const mx = o.w / 2
    const n = o.legs.length
    // trestle posts first (behind the rail)
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0
      const px = mx + o.ex * u
      const py = 7 + o.ey * u
      const h = o.legs[i]
      if (h > 3) {
        // düz dolgu: yumuşak gölge (`blob`) bu kadar uzun ince şekilde yarıda açık renge dönüyordu
        for (const [dx, w, col] of [[-2, 4, '#2e2018'], [-1.6, 3.2, '#5a4636'], [-1.6, 1, '#7c624c']] as const) {
          c.fillStyle = col
          c.fillRect(px + dx, py, w, h)
        }
      }
    }
    // ties and the rail itself
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0
      const px = mx + o.ex * u
      const py = 7 + o.ey * u
      line(c, [px - 3.2, py + 0.4, px + 3.2, py + 0.4], 1.1, '#4a3a2c')
    }
    line(c, [mx, 7, mx + o.ex, 7 + o.ey], 1.5, '#5a4a40')
    line(c, [mx, 5.9, mx + o.ex, 5.9 + o.ey], 0.6, '#c8b8a0', false)
    // a station post and lantern at each end
    for (const [px, py] of [[mx - Math.sign(o.ex || 1) * (o.w / 2 + 4), 0], [mx + o.ex + Math.sign(o.ex || 1) * (o.w / 2 + 4), o.ey]] as const) {
      poly(c, [px - 1, py + 6, px + 1, py + 6, px + 1, py - 20, px - 1, py - 20], '#5a4636', '#2e2018')
      const glow = o.warm ? 1 : 0.55 + 0.2 * Math.sin(t * 2 + px)
      dab(c, px, py - 21, 4.2, 4.2, `rgba(255,214,120,${0.22 * glow})`)
      ell(c, px, py - 21, 1.8, 2.3, '#ffd677', '#8a5a1c')
      lit(c, px, py - 22, 0.8, 0.9)
    }
  } finally {
    end(c)
  }
}

/**
 * Funicular cabin (sim FUNI): (x, y) is the deck's top-left (screen pixels), `w` the deck width. A wooden cabin in Valparaíso's
 * ascensor colors: ochre-red lacquered back wall with a cream window strip, brass trim, a curved green roof with a lantern,
 * dark chassis with two small wheels on the rail. The front is open (the rider stands on the deck, drawn over it). `ready`
 * (boarded, the count is running) flashes the roof lantern; `moving` shakes the body a hair; `warn` is unused for now.
 */
export function drawFuniCabin(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, o: { w: number; ready: boolean; moving: boolean; look: number; cable?: CableLook; red?: boolean }): void {
  begin(c, x, y, sc)
  try {
    if (o.cable) {
      cableCabin(c, t, o, o.cable)
      return
    }
    const w = o.w
    // `red`: Zurich's Polybahn, always scarlet under a pale grey roof
    const body = o.red ? '#d4322e' : ['#b8452e', '#d08a2e', '#2f7f86'][o.look % 3]
    const trim = o.red ? '#6e1218' : ['#7a2a1c', '#8a5a14', '#1c4a52'][o.look % 3]
    const shake = o.moving ? Math.sin(t * 38) * 0.18 : 0
    c.translate(0, shake)
    // chassis and wheels
    poly(c, [-1.2, 0, w + 1.2, 0, w + 0.6, 4.8, -0.6, 4.8], '#3a2c24', '#1e1610')
    for (const wx of [w * 0.22, w * 0.78]) {
      ell(c, wx, 6.6, 2.1, 2.1, '#2e2a32', '#1a1820')
      ell(c, wx, 6.6, 0.8, 0.8, '#b8bcc4')
    }
    // back wall
    shape(c, () => c.roundRect(-1.4, -29, w + 2.8, 29, [2.5, 2.5, 0.6, 0.6]), body, trim)
    // window strip
    const n = Math.max(2, Math.round(w / 15))
    const pw = (w - 2) / n
    for (let i = 0; i < n; i++) {
      const x0 = 1 + i * pw
      poly(c, [x0 + 1, -24, x0 + pw - 1, -24, x0 + pw - 1, -13, x0 + 1, -13], 'rgba(238,226,190,0.9)', '#6a4a2a')
      line(c, [x0 + pw / 2, -24, x0 + pw / 2, -13], 0.5, '#6a4a2a', false)
      dab(c, x0 + pw * 0.3, -21.4, pw * 0.16, 1.3, 'rgba(255,255,255,0.6)')
    }
    // brass belt line and side posts
    line(c, [-1.2, -9.5, w + 1.2, -9.5], 0.9, '#e0b858', false)
    for (const px of [-1, w + 1]) line(c, [px, -30, px, 0], 0.9, trim)
    // curved roof and lantern
    shape(c, () => {
      c.moveTo(-3.4, -28.6)
      c.quadraticCurveTo(w / 2, -37.5, w + 3.4, -28.6)
      c.lineTo(w + 1.6, -26.6)
      c.lineTo(-1.6, -26.6)
    }, o.red ? '#c8ccc8' : '#3f8f5a', o.red ? '#5e646a' : '#1e4a2e')
    lit(c, w * 0.3, -31.6, w * 0.2, 1.1)
    const flash = o.ready ? (Math.sin(t * 12) > 0 ? 1 : 0.35) : 0.6
    dab(c, w / 2, -37, 3.6, 3.6, `rgba(255,214,120,${0.3 * flash})`)
    ell(c, w / 2, -36.2, 1.6, 1.9, o.ready ? '#ffe39a' : '#e8b858', '#8a5a1c')
    // bumper bar on the open front
    line(c, [-1.6, -4.8, w + 1.6, -4.8], 0.6, '#c8b8a0', false)
    lit(c, w * 0.6, -4, w * 0.2, 0.9)
  } finally {
    end(c)
  }
}

/**
 * Swinging rope (sim SWING): (x, y) is the anchor point (screen pixels), `len` the rope length (px), `ang` the current angle
 * (rad, positive to the right) and `av` the angular velocity (rad/s; the rope trails a little behind when it moves fast), `ride`
 * whether somebody hangs on it (the rope is taut) and `warm` lights the handle ring (someone is about to grab it). A ceiling
 * bracket with a bolt, a twisted two-tone hemp rope and a wooden toggle handle with an iron ring.
 */
export function drawSwingRope(c: CanvasRenderingContext2D, x: number, y: number, sc: number, o: { len: number; ang: number; av: number; ride: boolean; opposite: boolean; skin?: 'chain' | 'wool' | 'cable' | 'trapeze' | 'lamp' }): void {
  begin(c, x, y, sc)
  try {
    const hx = o.len * Math.sin(o.ang)
    const hy = o.len * Math.cos(o.ang)
    // the rope bows against the motion; a rider pulls it straight
    const bow = o.ride ? 0 : Math.max(-9, Math.min(9, -o.av * o.len * 0.045))
    const nx = Math.cos(o.ang)
    const ny = -Math.sin(o.ang)
    const cx = hx / 2 + nx * bow
    const cy = hy / 2 + ny * bow
    // ceiling bracket
    if (o.skin === 'cable') {
      // sheave block at the crane's jib
      poly(c, [-6, -4, 6, -4, 4, 3, -4, 3], '#e8a040', '#6a3e1c')
      ell(c, 0, 0.5, 2.6, 2.6, '#8a98a4', '#38424e')
    } else {
      poly(c, [-5, -3, 5, -3, 4, 2.2, -4, 2.2], '#5a4636', '#2e2018')
      ell(c, 0, 0.5, 1.4, 1.4, '#c8b8a0', '#6a5a48')
    }
    // rope: dark base, hemp highlight, twist ticks
    const pts: number[] = []
    for (let i = 0; i <= 14; i++) {
      const u = i / 14
      pts.push(2 * (1 - u) * u * cx + u * u * hx, 2 * (1 - u) * u * cy + u * u * hy)
    }
    pts[0] = 0
    pts[1] = 0.5
    const wool = o.skin === 'wool'
    const cable = o.skin === 'cable'
    const show = o.skin === 'trapeze'
    if (o.skin === 'chain' || o.skin === 'lamp') {
      // incense burner's or cathedral lamp's chain: open bronze links
      line(c, pts, 1.6, '#4a3020')
      for (let i = 0; i < 14; i++) {
        const mx = (pts[i * 2] + pts[i * 2 + 2]) / 2
        const my = (pts[i * 2 + 1] + pts[i * 2 + 3]) / 2
        const a = Math.atan2(pts[i * 2 + 3] - pts[i * 2 + 1], pts[i * 2 + 2] - pts[i * 2])
        dab(c, mx, my, o.len / 36, i % 2 ? 1.5 : 0.8, '#d8a44c', a)
        if (i % 2) dab(c, mx, my, o.len / 64, 0.6, '#4a3020', a)
      }
    } else {
      line(c, pts, wool ? 2.6 : 1.7, wool ? '#6a4228' : show ? '#8a2438' : cable ? '#3a4650' : o.opposite ? '#6a8a8c' : '#7a5a34')
      line(c, pts, wool ? 1.4 : 0.8, wool ? '#dcb078' : show ? '#ffe0a0' : cable ? '#c8d6dc' : o.opposite ? '#bcd8da' : '#d8b878', false)
    }
    if (o.skin !== 'chain' && o.skin !== 'lamp') for (let i = 1; i < 14; i += 2) {
      const dx = pts[(i + 1) * 2] - pts[(i - 1) * 2]
      const dy = pts[(i + 1) * 2 + 1] - pts[(i - 1) * 2 + 1]
      const d = Math.hypot(dx, dy) || 1
      line(c, [pts[i * 2] - dy / d * 1.1, pts[i * 2 + 1] + dx / d * 1.1, pts[i * 2] + dy / d * 1.1, pts[i * 2 + 1] - dx / d * 1.1], 0.4, 'rgba(60,40,20,0.55)', false)
    }
    // handle: iron ring and a wooden toggle bar, tilted with the rope
    c.save()
    c.translate(hx, hy)
    c.rotate(o.ang)
    ring(c, 0, -0.6, 2.2, 0.8, '#9aa0a8')
    if (o.skin === 'chain') {
      // the censer: bronze bowl on a grip bar, pierced lid, a thread of smoke
      ell(c, 0, 7, 4.6, 3.6, '#a8743a', '#4a3020')
      poly(c, [-4.4, 5.6, 4.4, 5.6, 2.4, 3, -2.4, 3], '#c8944a', '#4a3020')
      for (const k of [-2, 0, 2]) dab(c, k, 7.4, 0.6, 0.9, '#ffb04a')
      line(c, [0.6, 11, 2.4, 14, 1.4, 17, 3.6, 20], 0.9, 'rgba(255,250,236,0.35)', false)
    }
    shape(c, () => c.roundRect(-5, 0.6, 10, 2.8, 1.3), '#a8743a', '#5e3e1c')
    dab(c, -1.6, 1.4, 2.6, 0.6, 'rgba(255,240,210,0.55)')
    if (show) {
      // trapeze: gilded end caps and a red tassel on each side of the bar
      for (const k of [-5, 5]) {
        line(c, [k, 3, k * 1.06, 8], 1.4, '#d8384c')
        ell(c, k, 2, 1.5, 1.8, '#ffd45a', '#7a4a14')
      }
    }
    if (o.skin === 'lamp') {
      // Galileo's lamp (Pisa cathedral): three bronze tiers under the grip bar, lit candles on the rims
      for (const k of [-1, 1]) line(c, [k * 1.4, 3, k * 7.6, 9.4], 0.8, '#d8a44c')
      dab(c, 0, 10, 14, 9, 'rgba(255,214,120,0.16)')
      for (const [y, r] of [[13.6, 4.6], [9.6, 8.6]] as const) {
        ell(c, 0, y, r, 2.1, '#b8843c', '#5a3a18')
        dab(c, -r * 0.25, y - 0.6, r * 0.6, 0.6, '#f0cc80')
      }
      poly(c, [-2.4, 15, 2.4, 15, 0, 19], '#c8944a', '#5a3a18')
      for (const k of [-7, -3.6, 0, 3.6, 7]) {
        line(c, [k, 8.4, k, 5.8], 1.3, '#fff2d4')
        dab(c, k, 4.6, 0.8, 1.5, '#ffbe48')
      }
    }
    if (cable) {
      // striped weight and the hook under the grip
      poly(c, [-3, 3.6, 3, 3.6, 2.2, 8, -2.2, 8], '#e8a040', '#6a3e1c')
      line(c, [-2.4, 7, 2.4, 4.6], 1, '#3a3440', false)
      line(c, [0, 8, 0, 10, 2, 11.6, 0.4, 13.2, -1.8, 12], 1.1, '#8a98a4')
    }
    // blue and red wool tufts under the toggle
    if (wool) for (const [k, col] of [[-3, '#2c78d0'], [0, '#d8382e'], [3, '#f0c050']] as const) line(c, [k, 3.8, k * 1.2, 7.4], 1.3, col)
    c.restore()
  } finally {
    end(c)
  }
}

/**
 * Bangkok'un binilen aracı (tramvayın yerine; kural ve boy aynı). Sokak hattında (Yaowarat) tuk-tuk: üç tekerli, kızıl-
 * mavi gövde, önde şoför kabini ve ön cam, arkada açık yolcu sırası, tepede çizgili tente ve TAXI levhası. Yüksek hatta
 * (Sukhumvit) BTS havarayı vagonu: ak gövde, yeşil ve lacivert şerit, koyu camlar, altta beton kiriş ray. Hangisi olduğu hattın
 * uzunluğundan anlaşılır (havaray 23, tuk-tuk 27 karo; hat değişirse buradaki sınır da değişir).
 */
function drawBangkokRide(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1) {
  const span = wire[1] - wire[0]
  if (span < 400) {
    // BTS: hat boyunca beton kiriş (raylı yol) ve vagon
    poly(c, [wire[0] - 2, 7, wire[1] + 2, 7, wire[1] + 2, 13, wire[0] - 2, 13], '#c8c4bc', '#8a8680')
    line(c, [wire[0] - 1, 7.8, wire[1] + 1, 7.8], 0.6, '#ece8e0', false)
    const sway = busy ? Math.sin(t * 20) * 0.12 : 0
    c.save()
    c.translate(0, sway)
    for (const wx of [8, w - 8]) ell(c, wx, 6.4, 2, 1.4, '#3a3640', '#24202c')
    shape(c, () => c.roundRect(-3, -31, w + 6, 37, [6, 6, 1.2, 1.2]), '#f4f4f0', '#9aa0a8')
    // pencere şeridi (oyuncunun arkasında), kapı çizgileri
    const n = Math.max(2, Math.round(w / 12))
    const pw = (w + 2) / n
    for (let i = 0; i < n; i++) {
      const x0 = -1 + i * pw
      poly(c, [x0 + 0.8, -26, x0 + pw - 0.8, -26, x0 + pw - 0.8, -14, x0 + 0.8, -14], 'rgba(58,84,112,0.9)', '#2a3848')
      dab(c, x0 + pw * 0.3, -23.6, pw * 0.16, 1.4, 'rgba(255,255,255,0.4)')
    }
    for (const dx of [w * 0.34, w * 0.66]) line(c, [dx, -12.4, dx, 4], 0.5, '#b8bec6', false)
    // yeşil ve lacivert şeritler
    line(c, [-2.6, -9, w + 2.6, -9], 2.2, '#2e9a4a', false)
    line(c, [-2.6, -6.4, w + 2.6, -6.4], 1.2, '#1e3e7a', false)
    line(c, [-1.6, -29.6, w + 1.6, -29.6], 0.6, '#ffffff', false)
    // burun: koyu ön cam, far
    const fx = dir > 0 ? w + 2.6 : -2.6
    poly(c, [fx - dir * 4.4, -26, fx, -24, fx, -14, fx - dir * 4.4, -14], '#2a3848')
    ell(c, fx - dir * 1.2, -2, 0.9, 0.9, '#fff2c0', '#b8901c')
    lit(c, w * 0.3, -28, w * 0.26, 1.2)
    c.restore()
    return
  }
  ropePosts(c, wire)
  // altında onunla giden sac levha: kazılmış yolun üstünde boşlukta gitmesin
  line(c, [-4, 11.2, w + 4, 11.2], 2.4, '#3a3e48', false)
  line(c, [-4, 10.6, w + 4, 10.6], 0.9, '#a8b0bc', false)
  // tuk-tuk: yolda gölge, motor titremesi
  dab(c, w / 2, 9.6, w / 2 + 2, 1, 'rgba(30,20,30,0.3)')
  const shake = busy ? Math.sin(t * 36) * 0.2 : 0
  c.translate(0, shake)
  const B = '#1e5aa8'
  const BD = '#0e3468'
  const R = '#d8302e'
  const front = dir > 0 ? w - 6 : 6
  // üç teker: önde tek küçük, arkada iki
  for (const [wx, r] of [[front, 2.2], [dir > 0 ? 8 : w - 8, 2.8]] as const) {
    ell(c, wx, 7, r, r, '#2e2a32', '#1a1820')
    ell(c, wx, 7, r * 0.4, r * 0.4, '#b8bcc4')
  }
  // gövde: alt şasi, arkada yolcu sırası, önde şoför kabini
  poly(c, [-1, -10, w + 1, -10, w + 0.4, 5, -0.4, 5], B, BD)
  line(c, [-0.6, -2.6, w + 0.6, -2.6], 1, R, false)
  line(c, [-0.6, 3.6, w + 0.6, 3.6], 0.6, '#d8dce4', false)
  // tente direkleri ve çizgili tente
  for (const px of [0.6, w * 0.5, w - 0.6]) line(c, [px, -6, px, -30], 0.8, '#c8ccd4', false)
  c.save()
  c.translate(0, -5)
  poly(c, [-2.6, -28.6, w + 2.6, -28.6, w + 1.6, -24.4, -1.6, -24.4], B, BD)
  for (let i = 0; i < 6; i++) {
    const x0 = -1.6 + i * ((w + 3.2) / 6)
    poly(c, [x0, -27.8, x0 + (w + 3.2) / 12, -27.8, x0 + (w + 3.2) / 12, -24.8, x0, -24.8], i % 2 ? '#f2c232' : R)
  }
  c.restore()
  // ön cam ve TAXI levhası
  const gx = dir > 0 ? w - 9 : 1
  poly(c, [gx, -22, gx + 8, -22, gx + 8, -13, gx, -13], 'rgba(196,220,234,0.7)', '#5a6474')
  dab(c, gx + 2, -20, 1.4, 1, 'rgba(255,255,255,0.5)')
  const sx = w / 2 - 6
  poly(c, [sx, -38.6, sx + 12, -38.6, sx + 12, -34, sx, -34], '#f2c232', '#a8780e')
  line(c, [sx + 2, -36.3, sx + 10, -36.3], 0.8, '#2a2630', false)
  // far ve arka stop
  ell(c, dir > 0 ? w + 0.6 : -0.6, -1, 1, 1, '#fff2c0', '#b8901c')
  ell(c, dir > 0 ? -0.6 : w + 0.6, -1, 0.8, 0.8, '#ff6a5a', '#8a1a16')
  lit(c, w * 0.3, -4, w * 0.22, 1)
}

/** Bangkok'un uzun kuyruklu teknesi (rua hang yao) üst yapısı: pruvada çiçek çelengi ve renkli kurdeleler, kıçta uzun saplı motor */
function longtailTopBangkok(c: Ctx, t: number, w: number, bow: number, stern: number, s: number) {
  // pruva direği ve çelenkler
  line(c, [bow - s * 2, -1, bow - s * 2.6, -9], 0.9, '#7a4a2a', false)
  const RIB = ['#e83a4a', '#f2c232', '#2e9a5a', '#e86aa8', '#3a8ad8']
  for (let i = 0; i < RIB.length; i++) {
    const fl = Math.sin(t * 5 + i) * 0.8
    line(c, [bow - s * 2.5, -8.6 + i * 0.4, bow - s * (5 + i * 0.6), -6 + i * 1.1 + fl], 0.7, RIB[i], false)
  }
  for (let i = 0; i < 4; i++) dab(c, bow - s * 2.4, -2 - i * 1.6, 0.9, 0.9, ['#f8f4ec', '#f2c232', '#e83a4a', '#f8f4ec'][i])
  // kıçta motor ve suya uzanan uzun şaft
  const m = stern + s * 1.6
  poly(c, [m - 2.6, -5.6, m + 2.6, -5.6, m + 2.6, -1.4, m - 2.6, -1.4], '#5a5e68', '#2e3038')
  dab(c, m - 0.8, -4.8, 1, 0.6, 'rgba(255,255,255,0.35)')
  line(c, [m, -3, stern - s * 9, 6.4], 0.8, '#8a8e98', false)
  ell(c, stern - s * 9.4, 6.8, 1.2, 0.7, '#5a5e68')
  void w
}

/** Aracın hattı: seyrek kazıklar, aralarında sarkan ip. Kesintisiz tahta çizilmez: oyuncuyu taşımayan yol köprü sanılırdı. */
function ropePosts(c: Ctx, wire: [number, number]) {
  for (let x = wire[0] + 8; x < wire[1] - 2; x += 24) {
    line(c, [x, 11.4, x, 25], 1.9, '#4a2e1c', false)
    line(c, [x - 0.4, 11.4, x - 0.4, 25], 0.7, '#8a5c38', false)
    ell(c, x, 11.2, 1.7, 0.8, '#b07c4c', '#4a2e1c')
    if (x + 24 < wire[1] - 2) line(c, [x, 13, x + 6, 15.6, x + 12, 16.6, x + 18, 15.6, x + 24, 13], 0.6, '#c8a878')
  }
}

/**
 * Semerkant'ın kervan arabası (tramvayın yerine; kural ve boy aynı): İpek Yolu'nun iki dev tekerlekli ahşap arbası, kasasında
 * halı serili sedir ve arkada denk denk ipek; gidiş yönünde onu çeken iki hörgüçlü Baktriya devesi, boynunda kervan çanı.
 * Havai tel ve ray yok; hat kazıklardır, tahtası arbayla birlikte gider. Yürürken tekerlek parmakları döner, devenin bacakları adımlar.
 */
function drawSemerkantArba(c: Ctx, t: number, w: number, wire: [number, number], moving: boolean, busy: boolean, dir: 1 | -1) {
  ropePosts(c, wire)
  dab(c, w / 2, 10.2, w / 2 + 3, 1, 'rgba(30,20,30,0.28)')
  const mx = w / 2
  c.save()
  // gidiş yönüne bak: çizim sağa gider gibi yapılır, sola giderken aynalanır
  if (dir < 0) {
    c.translate(w, 0)
    c.scale(-1, 1)
  }
  // arbanın ve devenin altında onlarla giden tahta
  line(c, [-3, 11.4, w + 22, 11.4], 2.6, '#4a2e1c', false)
  line(c, [-3, 11, w + 22, 11], 1.7, '#b07c4c', false)
  line(c, [-3, 10.3, w + 22, 10.3], 0.4, '#e2b880', false)
  for (let x = 3; x < w + 20; x += 8) line(c, [x, 10.4, x, 12], 0.5, '#5e3c24', false)
  const step = moving ? t * 7 : 0
  // deve: kasanın önünde, sırtında kırmızı halı, boynunda çan
  const CM = '#a87a48'
  const CMD = '#6a4626'
  const cx = w + 12
  c.save()
  c.translate(cx, 10)
  c.scale(1.3, 1.3)
  c.translate(-cx, -10)
  for (const [k, ph] of [[-4.6, 0], [3.4, Math.PI]] as const) {
    const sw = moving ? Math.sin(step + ph) * 1.6 : 0
    line(c, [cx + k, -2, cx + k + sw * 0.4, 4, cx + k + sw, 10], 1.3, CMD)
    line(c, [cx + k + 1.4, -2, cx + k + 1.4 - sw * 0.4, 4, cx + k + 1.4 - sw, 10], 1.3, CM)
  }
  ell(c, cx, -4, 7.4, 3.6, CM, CMD)
  ell(c, cx - 3, -7.6, 2.6, 2.4, CM, CMD)
  ell(c, cx + 2.6, -7.6, 2.6, 2.4, CM, CMD)
  poly(c, [cx - 1.6, -8, cx + 1, -8, cx + 1.4, -1.6, cx - 2, -1.6], '#b8283a', '#6a1420')
  line(c, [cx - 1.4, -1.6, cx + 1.2, -1.6], 0.6, '#f2c232', false)
  const nod = moving ? Math.sin(step * 2) * 0.6 : busy ? Math.sin(t * 3) * 0.3 : 0
  line(c, [cx + 6, -5, cx + 9, -10, cx + 10, -14 + nod], 2.2, CM)
  ell(c, cx + 11.6, -14.6 + nod, 2.8, 1.6, CM, CMD, 0.15)
  dab(c, cx + 11, -15.4 + nod, 0.4, 0.4, '#1e1410')
  ell(c, cx + 9.6, -16.4 + nod, 0.7, 0.9, CM, CMD)
  // çan: gidince sallanır
  const swing = busy ? Math.sin(t * 12) * 0.5 : 0
  c.save()
  c.translate(cx + 8.4, -9)
  c.rotate(swing)
  line(c, [0, 0, 0, 2], 0.4, '#5a3c26', false)
  ell(c, 0, 3, 1.1, 1.3, '#e0b04a', '#9a6e24')
  c.restore()
  c.restore()
  // oklar: deveyi kasaya bağlayan iki ince sırık
  line(c, [w - 1, 0.6, cx - 5.6, -6.4], 0.9, '#6a4428')
  // kasa: ahşap taban, yanlarda alçak parmaklık, sarkan halı
  poly(c, [-1.4, -1.2, w + 1.4, -1.2, w + 1, 2.6, -1, 2.6], '#9a6a3a', '#5a3a1e')
  line(c, [-1.2, -0.6, w + 1.2, -0.6], 0.5, '#c8945a', false)
  const n = Math.max(2, Math.round(w / 6))
  for (let i = 0; i <= n; i++) line(c, [(i * w) / n, -1.2, (i * w) / n, -5.4], 0.6, '#7a5030', false)
  line(c, [-0.6, -5.4, w + 0.6, -5.4], 0.7, '#7a5030', false)
  poly(c, [2, 2.4, w * 0.55, 2.4, w * 0.55, 5.4, 2, 5.4], '#b8283a', '#6a1420')
  for (let k = 3.2; k < w * 0.55 - 1; k += 2.4) line(c, [k, 3.2, k + 0.8, 4.4], 0.5, '#f2c232', false)
  // arkada ipek denkleri: atlas desenli iki bohça
  ell(c, 3.4, -8.2, 3.6, 3, '#2a5aa8', '#16305e')
  line(c, [1, -9.6, 5.8, -6.4], 0.6, '#f2c232', false)
  ell(c, 7.4, -7.4, 3, 2.4, '#d8246a', '#7a1440')
  line(c, [5.2, -6.2, 9.4, -8.4], 0.5, '#2ab0bc', false)
  // dev tekerlek: parmaklar dönüyor
  const R = 6.6
  const wx = mx
  c.save()
  c.translate(wx, 3.6)
  c.rotate(moving ? t * 3 : 0)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6
    line(c, [Math.cos(a) * (R - 0.6), Math.sin(a) * (R - 0.6), -Math.cos(a) * (R - 0.6), -Math.sin(a) * (R - 0.6)], 0.6, '#7a5030', false)
  }
  c.restore()
  shape(c, () => {
    c.ellipse(wx, 3.6, R, R, 0, 0, Math.PI * 2)
    c.ellipse(wx, 3.6, R - 1.2, R - 1.2, 0, Math.PI * 2, 0, true)
  }, '#8a5a2e', '#4a2e16')
  ell(c, wx, 3.6, 1.3, 1.3, '#5a3a1e', '#2a1a0e')
  lit(c, w * 0.3, -2, w * 0.22, 1)
  c.restore()
}

/** Sumida su otobüsünün kabini: kıçta geniş camlı alçak kabin, damında ipe dizili kızıl kâğıt fenerler, kıçta Japon bayrağı */
function sumidaTopTokyo(c: Ctx, t: number, w: number, stern: number, s: number) {
  cabin(c, stern, s, w * 0.6, 8.6, '#f4f2f0', '#9a969a', '#2a3a5e')
  const x0 = stern + s * 2.4
  const x1 = stern + s * w * 0.56
  line(c, [x0, -9.6, (x0 + x1) / 2, -8.8, x1, -9.6], 0.35, '#3a2a2a', false)
  for (let k = 0; k < 4; k++) {
    const lx = x0 + ((x1 - x0) * (k + 0.5)) / 4
    const sw = Math.sin(t * 2.2 + k) * 0.25
    ell(c, lx + sw, -7.8, 1, 1.25, k % 2 ? '#f4ece0' : '#d8302a', '#7a1a1a')
    if (!halo) dab(c, lx + sw - 0.3, -8.1, 0.3, 0.6, 'rgba(255,220,170,0.7)')
  }
  const gx = stern - s * 0.6
  line(c, [gx, -0.4, gx, -13], 0.5, '#5e5a62', false)
  const fl = Math.sin(t * 6) * 0.4
  poly(c, [gx, -13, gx - s * 5, -12.6 + fl, gx - s * 5, -9.6 + fl, gx, -10], '#fbf8f0', '#9a968c')
  dab(c, gx - s * 2.5, -11.3 + fl * 0.5, 0.95, 0.95, '#d8282a')
}

/**
 * Stockholm metro, Blue Line car: boxy pale-blue body with a deep blue skirt band, wide lit windows, paired doors, a dark front with two
 * round lamps; runs on rails over a rock bed. Same deck and physics as every other tram.
 */
function drawBlueLineStockholm(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1) {
  poly(c, [wire[0] - 2, 9.6, wire[1] + 2, 9.6, wire[1] + 2, 13, wire[0] - 2, 13], '#8a94a8', '#5c6678')
  line(c, [wire[0] - 2, 9.9, wire[1] + 2, 9.9], 0.6, '#d0d8e2', false)
  c.translate(0, busy ? Math.sin(t * 34) * 0.1 : 0)
  for (const wx of [6, 10, w - 10, w - 6]) {
    ell(c, wx, 8.2, 1.7, 1.7, '#3a3f50', '#20242e')
    dab(c, wx - 0.4, 7.8, 0.4, 0.4, '#a4aec0')
  }
  shape(c, () => c.roundRect(-1.4, -26, w + 2.8, 32.4, 3), '#5a9ad0', '#2a527e')
  poly(c, [-1.2, -25.2, w + 1.2, -25.2, w + 1.2, -23.6, -1.2, -23.6], '#a4d0ec')
  poly(c, [-1.2, -5.4, w + 1.2, -5.4, w + 1.2, 5.8, -1.2, 5.8], '#234e94')
  poly(c, [-1.2, -6.4, w + 1.2, -6.4, w + 1.2, -5.4, -1.2, -5.4], '#f4f6f8')
  const x0 = dir > 0 ? 2 : 8
  const x1 = dir > 0 ? w - 8 : w - 2
  for (let k = x0; k + 6 <= x1; k += 7.4) {
    shape(c, () => c.roundRect(k, -20.8, 6, 8.4, 1), '#ffe8b4', '#2a3a58')
    dab(c, k + 1.8, -19, 1, 1.2, 'rgba(255,255,255,0.7)')
  }
  const mid = (x0 + x1) / 2
  for (const k of [-3.6, 0.2]) {
    shape(c, () => c.roundRect(mid + k, -21.6, 3.4, 26, 0.7), '#c8dcec', '#34587e')
    poly(c, [mid + k + 0.7, -20, mid + k + 2.7, -20, mid + k + 2.7, -11.4, mid + k + 0.7, -11.4], '#ffe8b4')
  }
  const f = dir > 0 ? w + 1 : -1
  poly(c, [f, -22, f - dir * 5.4, -22, f - dir * 5.4, -11.6, f, -11.6], '#22304a', '#18202e')
  dab(c, f - dir * 3.6, -19.6, 1, 0.8, 'rgba(200,228,250,0.6)')
  ell(c, f - dir * 1.8, -2.4, 1.1, 1.1, busy ? '#fff4b8' : '#e8dcb0', '#18202e')
  // the walked deck stays a clear line
  poly(c, [-1.2, -1, w + 1.2, -1, w + 1.2, 0.6, -1.2, 0.6], '#e8eef4', '#5c6c84')
}

/** body, belt, window band, roof, dark edge of a city streetcar */
const STREETCAR = {
  zurih: { low: '#2f6cb4', belt: '#fbfaf4', top: '#f2f2ea', roof: '#8a98a4', edge: '#1c3a66' },
  toronto: { low: '#cc3230', belt: '#fbf6ec', top: '#c82e2e', roof: '#f4eee2', edge: '#5e1218' },
  // the Peak Tram: green funicular car, pulled by a cable under the floor
  hongkong: { low: '#1f6a4a', belt: '#f2e4c0', top: '#23744f', roof: '#cfd2cc', edge: '#0f3526', bare: true },
  // the MRT: white train with a red belt, power from the third rail
  singapur: { low: '#f2f2ee', belt: '#d42e2e', top: '#f2f2ee', roof: '#5c626c', edge: '#2c323c', bare: true },
} as const

/**
 * City streetcar on an overhead wire: Zurich's blue and white tram, Toronto's red one with a white roof. `bare`: no wire (Peak Tram, MRT). Rounded ends, a lit window row, a
 * pantograph, one headlamp. Same deck and physics as every other tram.
 */
function drawStreetcar(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1, k: (typeof STREETCAR)[keyof typeof STREETCAR]) {
  poly(c, [wire[0] - 2, 10, wire[1] + 2, 10, wire[1] + 2, 12.4, wire[0] - 2, 12.4], '#6c6a72', '#3a3840')
  line(c, [wire[0] - 2, 10, wire[1] + 2, 10], 0.6, '#d8d4cc', false)
  const bare = 'bare' in k
  if (!bare) line(c, [wire[0] - 2, -41, wire[1] + 2, -41], 0.6, '#3a3640', false)
  c.translate(0, busy ? Math.sin(t * 34) * 0.1 : 0)
  for (const wx of [6, 10.4, w - 10.4, w - 6]) {
    ell(c, wx, 8.4, 1.8, 1.8, '#3a3640', '#201e26')
    dab(c, wx - 0.4, 7.9, 0.45, 0.45, '#b8b4b8')
  }
  const px = w / 2 - dir * 3
  if (!bare) {
    line(c, [px - 4, -28.6, px + 1.6, -34.4, px - 2, -40.6], 0.8, '#4a4650', false)
    line(c, [px - 5, -40.8, px + 1, -40.8], 0.9, '#4a4650', false)
  }
  shape(c, () => c.roundRect(1.6, -29, w - 3.2, 4, 1.6), k.roof, k.edge)
  shape(c, () => c.roundRect(-1.6, -26.4, w + 3.2, 33.4, [4, 4, 1.8, 1.8]), k.top, k.edge)
  poly(c, [-1.4, -8.6, w + 1.4, -8.6, w + 1.4, 5.4, -1.4, 5.4], k.low)
  poly(c, [-1.4, -9.8, w + 1.4, -9.8, w + 1.4, -8.4, -1.4, -8.4], k.belt)
  poly(c, [-1.2, 5, w + 1.2, 5, w + 0.8, 6.8, -0.8, 6.8], '#3e3a44')
  const n = Math.max(3, Math.round(w / 9))
  const pw = (w - 3) / n
  for (let i = 0; i < n; i++) {
    const x = 1.5 + i * pw + 0.6
    shape(c, () => c.roundRect(x, -22.6, pw - 1.2, 10.6, 1), i === (dir > 0 ? n - 1 : 0) ? '#b4d2dc' : '#ffe6ae', k.edge)
    dab(c, x + pw * 0.28, -20.4, pw * 0.14, 1.4, 'rgba(255,255,255,0.7)')
  }
  const mid = w / 2 + dir * pw * 0.5
  for (const q of [-3.5, 0.2]) shape(c, () => c.roundRect(mid + q, -23.4, 3.3, 27.4, 0.6), k.belt, k.edge)
  for (const q of [-2.8, 0.9]) poly(c, [mid + q, -21.6, mid + q + 1.9, -21.6, mid + q + 1.9, -11, mid + q, -11], '#ffe6ae')
  const f = dir > 0 ? w - 0.2 : 0.2
  ell(c, f, 1.4, 1.2, 1.2, busy ? '#fff8c4' : '#f0e2b0', k.edge)
  if (busy) dab(c, f + dir * 3, 1.6, 3, 1.3, 'rgba(255,240,170,0.35)')
  // the walked deck stays a clear line
  poly(c, [-1.4, -1, w + 1.4, -1, w + 1.4, 0.6, -1.4, 0.6], '#fbf8f0', k.edge)
}

/**
 * Shinkansen (N700): Tokyo İstasyonu'ndan kalkan ak hızlı tren vagonu; gidiş yönünde uzun, yassı "ördek gagası" burun, burnun
 * sırtında koyu sürücü camı, pencere altında kalın lacivert ve ince mavi şerit, koyu etek ve boji; hat boyunca beton ray yatağı.
 * Fizik ve boy öbür tramvaylarla aynı; güverte tam boy yürünür.
 */
function drawShinkansenTokyo(c: Ctx, t: number, w: number, wire: [number, number], busy: boolean, dir: 1 | -1) {
  // beton ray yatağı ve raylar
  poly(c, [wire[0] - 2, 9.6, wire[1] + 2, 9.6, wire[1] + 2, 13, wire[0] - 2, 13], '#bcb8c0', '#8a8690')
  line(c, [wire[0] - 2, 9.9, wire[1] + 2, 9.9], 0.6, '#9aa2ae', false)
  const shake = busy ? Math.sin(t * 34) * 0.1 : 0
  c.translate(0, shake)
  for (const wx of [6, 10, w - 10, w - 6]) {
    ell(c, wx, 8.2, 1.7, 1.7, '#3a3440', '#24202c')
    dab(c, wx - 0.4, 7.8, 0.4, 0.4, '#9a96a6')
  }
  const WH = '#f6f6f4'
  const WHD = '#a4a8b0'
  const nose = dir > 0 ? w : 0
  const back = dir > 0 ? 0 : w
  const s = dir
  // gövde: arka düz; burun uzun, yassı, aşağı inen gaga
  shape(
    c,
    () => {
      c.moveTo(back - s * 1, -26)
      c.lineTo(nose - s * 16, -26)
      c.bezierCurveTo(nose - s * 8, -25.6, nose - s * 1, -16, nose + s * 2.6, -4)
      c.quadraticCurveTo(nose + s * 3.4, 2, nose + s * 1, 6.8)
      c.lineTo(back - s * 1, 6.8)
    },
    WH,
    WHD,
  )
  // etek: koyu gri, boji örtüsü
  poly(c, [back - s * 1, 3.6, nose + s * 1.8, 3.6, nose + s * 1, 6.8, back - s * 1, 6.8], '#4a4e58', '#2a2e38')
  poly(c, [-1.2, -1, w + 1.2, -1, w + 1.2, 0.6, -1.2, 0.6], '#8a8690', '#5a5660')
  // pencere sırası: küçük, köşeleri yuvarlak; burunda biter
  const x0 = Math.min(back + s * 2, nose - s * 15)
  const x1 = Math.max(back + s * 2, nose - s * 15)
  for (let k = x0; k + 3.4 <= x1; k += 5) shape(c, () => c.roundRect(k, -21.6, 3.4, 4.2, 1), 'rgba(52,70,98,0.85)', '#2a3448')
  dab(c, x0 + (x1 - x0) * 0.3, -20.6, (x1 - x0) * 0.14, 0.6, 'rgba(255,255,255,0.35)')
  // lacivert ve ince mavi şerit: gövde boyunca, burnun altına dek kıvrılır
  if (!halo) {
    c.beginPath()
    c.moveTo(back - s * 1, -14.2)
    c.lineTo(nose - s * 10, -14.2)
    c.quadraticCurveTo(nose - s * 2, -13.6, nose + s * 2.4, -5)
    c.strokeStyle = '#1e3a8a'
    c.lineWidth = 2
    c.stroke()
    c.beginPath()
    c.moveTo(back - s * 1, -11.4)
    c.lineTo(nose - s * 8, -11.4)
    c.quadraticCurveTo(nose - s * 1, -10.6, nose + s * 2.6, -2.6)
    c.strokeStyle = '#3a8ae0'
    c.lineWidth = 0.6
    c.stroke()
  }
  // sürücü camı: burnun sırtında koyu, eğik
  poly(c, [nose - s * 13.6, -25, nose - s * 8.4, -24.2, nose - s * 5.4, -20.4, nose - s * 11.4, -21.6], 'rgba(30,40,60,0.92)', '#1a2232')
  dab(c, nose - s * 11, -23.6, 1.6, 0.45, 'rgba(255,255,255,0.45)')
  // kapı (oyuncunun arkasında): ince çerçeve
  const dx = back + s * w * 0.28
  line(c, [dx - 2.4, -22.2, dx - 2.4, 3.2, dx + 2.4, 3.2, dx + 2.4, -22.2], 0.45, '#b4b8c0', false)
  // çatı: açık gri, yuvarlak; arkada pantograf örtüsü
  shape(c, () => c.roundRect(Math.min(back, nose - s * 16) - 0.4, -27.6, w - 14, 2.2, 1.1), '#e4e6ea', '#9aa0aa')
  lit(c, w * 0.3, -19, w * 0.22, 1.2)
  // farlar: gaganın iki yanında
  ell(c, nose + s * 1.2, -2.4, 0.9, 0.6, '#fff6d0', '#b8a060')
}

/**
 * Kathmandu's Safa Tempo (in place of the tram; rule and size are the same): the city's white electric three-wheeler with a green skirt and a
 * long flat roof, prayer flags strung between its two stop posts. No rail and no overhead wire.
 */
function drawSafaTempo(c: Ctx, t: number, w: number, wire: [number, number], moving: boolean, ready: boolean, dir: 1 | -1) {
  const [l, r] = [wire[0] - 6, wire[1] + 6]
  for (const px of [l, r]) {
    line(c, [px, 16, px, -32], 1.5, '#7a4a30')
    ell(c, px, -33, 1.7, 1.7, '#f0c04a', '#8a5a1c')
  }
  // prayer flags on one sagging string, in their order: blue, white, red, green, yellow
  const n = Math.max(10, Math.round((r - l) / 11))
  const sag = (u: number) => -31 + Math.sin(u * Math.PI) * 7
  for (let k = 0; k < n; k++) line(c, [l + ((r - l) * k) / n, sag(k / n), l + ((r - l) * (k + 1)) / n, sag((k + 1) / n)], 0.5, '#6a5a58', false)
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n
    const x = l + (r - l) * u
    const y = sag(u)
    const f = Math.sin(t * 3.4 + k * 0.9) * 1.1
    poly(c, [x - 2.9, y, x + 2.9, y, x + 2.9 + f, y + 5.6, x - 2.9 + f, y + 5.6], ['#3d78c8', '#f4f0e6', '#d4483c', '#3f9a5c', '#efc040'][k % 5])
  }
  // the lane it runs in, faint so it never reads as a floor
  c.globalAlpha = 0.45
  line(c, [wire[0], 16.8, wire[1], 16.8], 0.9, '#8a6a4a', false)
  c.globalAlpha = 1
  c.save()
  if (dir < 0) {
    c.translate(w, 0)
    c.scale(-1, 1)
  }
  const a = moving ? t * 16 : 0.4
  for (const wx of [8, w - 3.6]) {
    ell(c, wx, 13, 3.3, 3.3, '#3a3440', '#1c1822')
    ell(c, wx, 13, 1.5, 1.5, '#dfe4ea', '#6a7080')
    line(c, [wx - Math.cos(a) * 1.3, 13 - Math.sin(a) * 1.3, wx + Math.cos(a) * 1.3, 13 + Math.sin(a) * 1.3], 0.5, '#6a7080', false)
  }
  c.translate(0, moving ? Math.sin(t * 26) * 0.2 : 0)
  // cabin: open at the back, a short round nose in front
  shape(
    c,
    () => {
      c.moveTo(1, 1)
      c.lineTo(w - 7, 1)
      c.quadraticCurveTo(w - 3.6, 4.4, w - 2.4, 7.4)
      c.quadraticCurveTo(w + 1.6, 8.4, w + 1.2, 11.8)
      c.lineTo(1, 11.8)
    },
    '#f4f2ea',
    '#8c8f96',
  )
  poly(c, [1, 8, w - 3, 8, w + 1, 9.4, w + 1.2, 11.8, 1, 11.8], '#3f9a5c', '#1f5a34')
  line(c, [1.4, 8.4, w - 3, 8.4], 0.6, '#d8f0c8', false)
  // side window with two passengers, windscreen
  poly(c, [4, 2.8, w - 14, 2.8, w - 14, 6.9, 4, 6.9], '#3a4452', '#262e3a')
  for (const [k, hair] of [[0.3, '#2a1c20'], [0.68, '#8a3030']] as const) {
    const x = 4 + (w - 18) * k
    dab(c, x, 5.8, 1.5, 1.6, '#b07a54')
    dab(c, x, 4.6, 1.6, 0.9, hair)
  }
  poly(c, [w - 11.6, 2.8, w - 7.6, 2.8, w - 4.4, 6.9, w - 11.6, 6.9], '#a8d4e4', '#4a5a6a')
  line(c, [w - 10.4, 3.4, w - 8.8, 6.2], 0.6, 'rgba(255,255,255,0.8)', false)
  ell(c, w - 0.2, 9.8, 1.2, 1.3, moving || ready ? '#fff4b0' : '#efe6cc', '#7a8494')
  if (moving || ready) dab(c, w + 4, 10, 4, 1.6, 'rgba(255,240,170,0.3)')
  // the roof is what the traveller stands on: flat, bright, straight
  poly(c, [-1, -0.2, w + 1, -0.2, w + 0.2, 1.9, -0.2, 1.9], '#3f9a5c', '#1f5a34')
  line(c, [-0.4, 0.4, w + 0.4, 0.4], 0.9, ready && Math.sin(t * 14) > 0 ? '#fffbe0' : '#e8f6d8', false)
  c.restore()
}

/**
 * Shanghai's maglev (in place of the tram; rule and size are the same): a long white wedge with an orange waist line and a grey skirt that
 * wraps the concrete beam. No wheels, no wire: it floats, and the gap under the skirt glows cyan; on the run streaks trail behind it.
 */
function drawMaglev(c: Ctx, t: number, w: number, wire: [number, number], moving: boolean, busy: boolean, dir: 1 | -1) {
  const s = dir
  const nose = s > 0 ? w : 0
  const back = s > 0 ? 0 : w
  // guideway: one concrete beam on short brackets
  poly(c, [wire[0] - 2, 10.4, wire[1] + 2, 10.4, wire[1] + 2, 13.4, wire[0] - 2, 13.4], '#c8c6cc', '#8a8890')
  line(c, [wire[0] - 2, 10.8, wire[1] + 2, 10.8], 0.5, '#f2f0f2', false)
  const lift = busy ? -0.5 + Math.sin(t * 5) * 0.25 : 0
  dab(c, w / 2, 9.6, w / 2 + 2, 1.5, `rgba(96,232,246,${busy ? 0.5 : 0.24})`)
  if (moving) for (let k = 0; k < 4; k++) line(c, [back - s * (3 + ((t * 60 + k * 7) % 9)), -20 + k * 6.4, back - s * (15 + ((t * 60 + k * 7) % 9)), -20 + k * 6.4], 0.6, 'rgba(235,250,255,0.55)', false)
  c.translate(0, lift)
  shape(
    c,
    () => {
      c.moveTo(back, -25)
      c.lineTo(nose - s * 17, -25)
      c.bezierCurveTo(nose - s * 8, -24, nose + s * 1, -13, nose + s * 5, -1.6)
      c.quadraticCurveTo(nose + s * 5.6, 3.4, nose + s * 2, 7.6)
      c.lineTo(back, 7.6)
    },
    '#f8f7f4',
    '#a8aab4',
  )
  poly(c, [back, 3.2, nose + s * 5, 3.2, nose + s * 2, 7.6, back, 7.6], '#8c94a2', '#565e6c')
  // window band: one dark strip, as on the real train
  const x0 = back + s * 3
  const x1 = nose - s * 16
  poly(c, [x0, -20.6, x1, -20.6, x1 + s * 3.4, -15.6, x0, -15.6], 'rgba(44,60,86,0.88)', '#222c3e')
  for (let k = 1; k < 4; k++) line(c, [x0 + ((x1 - x0) * k) / 4, -20.4, x0 + ((x1 - x0) * k) / 4, -15.8], 0.5, '#aab2c0', false)
  dab(c, x0 + (x1 - x0) * 0.35, -19.4, Math.abs(x1 - x0) * 0.16, 0.6, 'rgba(255,255,255,0.4)')
  poly(c, [nose - s * 13.4, -23, nose - s * 8.6, -20.6, nose - s * 4.8, -15, nose - s * 11.6, -16], 'rgba(28,38,58,0.94)', '#18202e')
  dab(c, nose - s * 10.4, -20.6, 1.6, 0.5, 'rgba(255,255,255,0.5)')
  if (!halo) {
    c.beginPath()
    c.moveTo(back, -11.6)
    c.lineTo(nose - s * 8, -11.6)
    c.quadraticCurveTo(nose, -10.8, nose + s * 4.4, -3)
    c.strokeStyle = '#ee7a26'
    c.lineWidth = 1.8
    c.stroke()
  }
  // the deck stays flat and bright: it is what the traveller stands on
  poly(c, [-1.2, -1, w + 1.2, -1, w + 1.2, 0.6, -1.2, 0.6], '#dfe3ea', '#8a92a0')
  lit(c, w * 0.3, -22.6, w * 0.2, 0.9)
  ell(c, nose + s * 3.4, -2.2, 1, 0.6, '#fff6d0', '#b8a060')
}

/**
 * Tokyo evren taşları (Kabukichō): Gün taşı (güneş) dükkânın çizgili kumaş tentesi: üstte koyu ahşap çıta, altın ve krem
 * şeritler, alt kenarı fistolu; Gölge taşı (gece) neon tabela: koyu pano, mor çerçeve, içinde yanıp sönen pembe-mor ışık
 * çizgileri. Renkler evrenin renkleri (REALM_COLORS): hangi evrende katı olduğu ortak dilde okunur. Hayalet hâli aynı.
 */
export function drawRealmStoneTokyo(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, realm: 0 | 1, k: number): void {
  const [fill, dark, light] = REALM_COLORS[realm]
  begin(c, x, y, sc)
  try {
    if (k < 1) {
      ghostStone(c, t + x * 0.0065, realm, fill, light, 1 - k)
    }
    if (k > 0) {
      c.globalAlpha = k
      if (realm === 0) {
        // tente: kumaş gövde, dikey şeritler, fistolu alt kenar
        shape(
          c,
          () => {
            c.moveTo(0.4, 0.6)
            c.lineTo(15.6, 0.6)
            c.lineTo(15.6, 12.6)
            for (let i = 3; i >= 0; i--) c.quadraticCurveTo(i * 4 + 2, 16.6, i * 4 + 0.4, 12.6)
            c.closePath()
          },
          fill,
          dark,
        )
        if (!halo) {
          for (let i = 0; i < 4; i++) {
            c.beginPath()
            c.moveTo(i * 4 + 2.2, 2.4)
            c.lineTo(i * 4 + 4, 2.4)
            c.lineTo(i * 4 + 4, 12.8)
            c.quadraticCurveTo(i * 4 + 3.1, 14.4, i * 4 + 2.2, 13.6)
            c.closePath()
            c.fillStyle = '#fff4dc'
            c.fill()
          }
          dab(c, 4, 4.6, 2.4, 0.8, 'rgba(255,255,255,0.3)')
        }
        poly(c, [0, 0.2, 16, 0.2, 16, 2.6, 0, 2.6], '#6a4226', '#3a2210')
      } else {
        // neon tabela: koyu pano, evren moru çerçeve, yanıp sönen ışık çizgileri
        poly(c, [0.4, 0.6, 15.6, 0.6, 15.6, 15.4, 0.4, 15.4], '#1c1630', '#0e0a1c')
        if (!halo) {
          c.strokeStyle = fill
          c.lineWidth = 1.2
          c.strokeRect(1.4, 1.6, 13.2, 12.8)
          const on = 0.75 + 0.25 * Math.sin(t * 7 + x * 0.05)
          c.globalAlpha = k * on
          dab(c, 8, 8, 6.4, 5.8, 'rgba(255,110,200,0.16)')
          c.lineCap = 'round'
          c.lineJoin = 'round'
          for (const [col, lw] of [['rgba(255,120,210,0.45)', 2.2], ['#ffd2f2', 0.8]] as const) {
            c.strokeStyle = col
            c.lineWidth = lw
            c.beginPath()
            c.moveTo(4, 5)
            c.lineTo(12, 5)
            c.moveTo(8, 3.6)
            c.lineTo(8, 12.2)
            c.moveTo(4.4, 8.6)
            c.lineTo(11.6, 8.6)
            c.moveTo(5, 12)
            c.lineTo(11, 12)
            c.stroke()
          }
          c.globalAlpha = k
          dab(c, 4, 3.4, 2.2, 0.6, `rgba(205,191,255,0.35)`)
        }
        c.strokeStyle = light
        c.lineWidth = 0.5
        c.strokeRect(0.6, 0.8, 14.8, 14.4)
      }
    }
    c.globalAlpha = 1
  } finally {
    end(c)
  }
}

/**
 * Tokyo evren kapısı: kızıl torii (iki sütun, uçları kalkık kara kasagi, altında nuki); sütunların arasında evrenlerin iki rengi
 * birbirinin çevresinde döner, şu anki evrenin rengi önde. (x, y) karonun merkezi (ekran pikseli). flash (0..1): az önce geçildi.
 */
export function drawRealmGateTokyo(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, realm: 0 | 1, flash: number): void {
  begin(c, x, y, sc)
  try {
    const front = REALM_COLORS[realm]
    const back = REALM_COLORS[realm === 0 ? 1 : 0]
    glow(c, 11 + Math.sin(t * 3) * 0.6 + flash * 4, realm === 0 ? 'rgba(255,214,120,0.22)' : 'rgba(150,120,255,0.24)')
    ell(c, 0, 1, 4.6, 7.4, '#1c1630', '#120e20')
    for (const [col, ph, a] of [[back[0], Math.PI, 0.5], [front[0], 0, 1]] as const) {
      c.globalAlpha = a
      c.beginPath()
      c.ellipse(0, 1, 3.6, 6.2, 0, t * 2.2 + ph, t * 2.2 + ph + Math.PI * 1.1)
      c.strokeStyle = col
      c.lineWidth = 1.3
      c.stroke()
    }
    c.globalAlpha = 1
    ell(c, 0, 1, 1.4 + flash * 1.4, 1.4 + flash * 1.4, front[2])
    // torii: kızıl sütunlar, kara taban, nuki ve uçları kalkık kasagi
    for (const d of [-1, 1]) {
      poly(c, [d * 5.4 - 0.9, -8.4, d * 5.4 + 0.9, -8.4, d * 5.8 + 0.9, 8.2, d * 5.8 - 0.9, 8.2], '#e0402e', '#8a1e14')
      poly(c, [d * 5.8 - 1.2, 6.8, d * 5.8 + 1.2, 6.8, d * 5.8 + 1.2, 8.4, d * 5.8 - 1.2, 8.4], '#2a2024')
    }
    poly(c, [-7.4, -6.4, 7.4, -6.4, 7.4, -5, -7.4, -5], '#e0402e', '#8a1e14')
    poly(c, [-0.7, -8.4, 0.7, -8.4, 0.7, -6.4, -0.7, -6.4], '#e0402e', '#8a1e14')
    shape(
      c,
      () => {
        c.moveTo(-9.6, -10.8)
        c.quadraticCurveTo(0, -9.4, 9.6, -10.8)
        c.lineTo(9, -8.4)
        c.quadraticCurveTo(0, -7.6, -9, -8.4)
        c.closePath()
      },
      '#2a2024',
      '#100a0c',
    )
    if (!halo) line(c, [-8.6, -9.4, 0, -8.6, 8.6, -9.4], 0.5, '#e0402e', false)
    if (flash > 0) {
      c.globalAlpha = flash
      dab(c, 0, 0, 7, 9, 'rgba(255,255,255,0.35)')
      c.globalAlpha = 1
    }
  } finally {
    end(c)
  }
}
