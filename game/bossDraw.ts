/**
 * Şehir boss'larının çizimi: oyuncu karakterleriyle aynı boyalı dil (dolgunun koyusundan ince hat, yumuşak hacim).
 * Birim dünya pikseli; (0, 0) gövdenin taban ortası, y yukarı eksi. Her boss sağa bakar, sola dönünce aynalanır.
 * Ortak hacim (5 Aralık 2026): gölgeli her şekil buradaki `blob`dan geçer: gölgede iki kademe (geniş serin-mor bant + dar koyu
 * çekirdek), ışık yanında ince ılık kenar ışığı. Işık ekranda hep sol üstten gelir: boss sola dönünce gölge aynalanmaz
 * (`LIT`). Yerde iki halkalı yumuşak temas gölgesi (`groundShadow`), yükseldikçe küçülür ve solar.
 * Ortak canlılık (`paintBoss`): beklerken nefes, işarette gerilip çökme + titreme (saldırıya yaklaştıkça artar), saldırıda hıza
 * göre uzama/ezilme, yorgunlukta çökme ve soluma, vurulunca beyaz parlama + ezilip yaylanma, yenilince parlama + toz ve yıldız.
 * Ruh hâli bütün boss'larda aynı okunur (ortak komedi katmanı):
 *   işaret   titreme + çatık kaş + sıkılmış diş + öfke damarı + burundan buhar
 *   saldırı  çatık kaş + bağıran ağız
 *   yorgun   sarmal göz + yıldız + sarkan dil + ter damlaları + yalpalama
 *   vurulmuş ezilip yaylanma + "güm" çizgileri + şaşkın ağız
 *   yenilmiş çarpı göz + sallanan beyaz bayrak
 *   uyku     kapalı göz + burun balonu + Zzz
 */
import { BOSS, type Boss } from './boss'
import type { Facing } from './facing'
import { INK, blob as inkBlob, setInkWidth, setSoft, stroke } from './heroDraw'
import type { CityKey } from './types'
import { BOSS_SHAPE, BOSS_WIDE, warpUnit } from './yawWarp'

type Ctx = CanvasRenderingContext2D
type Mood = 'calm' | 'angry' | 'warn' | 'dizzy' | 'sleep' | 'hurt' | 'down'

const BODY_INK = 1.15
const FINE_INK = 0.7
const CREAM = '#f4ead8'
const GOB = '#4a1420'
const TONGUE = '#ff8fa0'
/** ortak işaretlerin (yıldız, güm çizgisi) sıcak koyu hattı: siyah mürekkep yalnız tehlikede (öfke damarı) kalır */
const DEEP = '#4a2c1c'

const mad = (m: Mood) => m === 'angry' || m === 'warn'
const beat = (m: Mood) => m === 'dizzy' || m === 'hurt' || m === 'down'

const shade = (color: string, dx = 1.4, dy = -1.1) => ({ color, dx, dy })

/** gövdenin baktığı yön (1 sağ, -1 sol): çizim aynalanınca gölge ve kenar ışığı ekranda yer değiştirmesin */
let LIT = 1
/** bakış (-1..1, gövdenin baktığı yöne göre): gözbebeği oyuncuyu izler (`b.look`) */
let GAZE = 0
let relief = true
/** gölgenin geniş, soluk kademesi (serin mor) ve ışık yanındaki ılık kenar ışığı */
const COOL = 'rgba(52,30,98,0.15)'
const RIM = 'rgba(255,240,212,0.42)'

/**
 * Ortak fırça: dış hat + dolgu `heroDraw.blob`dan, hacim buradan. Tek kırpma içinde üç düz yarı saydam bant: şeklin kaydırılmış
 * kopyasının dışında kalan hilal boyanır (gradyan yok). Işık ekranın sol üstünde: kaydırma `LIT` ile aynalanır.
 */
function blob(c: Ctx, build: () => void, fill: string, sh?: { color: string; dx: number; dy: number }) {
  inkBlob(c, build, fill)
  if (sh) volume(c, build, sh)
}

/** `blob`un hacim katmanı tek başına: dolgunun üstüne yüzey deseni (mozaik) çizildikten sonra gölge ve kenar ışığı biner */
function volume(c: Ctx, build: () => void, sh: { color: string; dx: number; dy: number }) {
  if (!relief) return
  c.save()
  c.beginPath()
  build()
  c.closePath()
  c.clip()
  const band = (dx: number, dy: number, color: string) => {
    c.translate(dx, dy)
    c.beginPath()
    build()
    c.closePath()
    c.rect(-90, -150, 180, 210)
    c.fillStyle = color
    c.fill('evenodd')
    c.translate(-dx, -dy)
  }
  const dx = -LIT * sh.dx
  band(dx * 2.9, sh.dy * 2.9, COOL)
  const a = c.globalAlpha
  c.globalAlpha = a * 0.82
  band(dx * 1.2, sh.dy * 1.2, sh.color)
  c.globalAlpha = a
  band(LIT * 0.42, 0.42, RIM)
  c.restore()
}

function ell(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, sh?: string, rot = 0) {
  blob(c, () => c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2), fill, sh ? shade(sh) : undefined)
}

function poly(c: Ctx, pts: number[], fill: string, sh?: string) {
  blob(
    c,
    () => {
      c.moveTo(pts[0], pts[1])
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    },
    fill,
    sh ? shade(sh) : undefined,
  )
}

/** 0-1 arası kesir (eksi saatte de) */
const frac = (v: number) => v - Math.floor(v)

/** düz dolgulu küçük dikdörtgen (boyalı ayrıntı, hatsız) */
function rect(c: Ctx, x: number, y: number, w: number, h: number, fill: string) {
  c.fillStyle = fill
  c.fillRect(x, y, w, h)
}

/** düz dolgulu üçgen (oyma boya, burun) */
function poly3(c: Ctx, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, fill: string) {
  poly(c, [x0, y0, x1, y1, x2, y2], fill)
}

/** kabarık kenarlı yumak (tüy, yün): n tane yay */
function puff(c: Ctx, x: number, y: number, rx: number, ry: number, n: number, bump: number, fill: string, sh?: string) {
  blob(
    c,
    () => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        c.arc(x + Math.cos(a) * rx, y + Math.sin(a) * ry, bump, a - 1.25, a + 1.25)
      }
    },
    fill,
    sh ? shade(sh) : undefined,
  )
}

/** ince ayrıntı (ağız, damla, küçük eşya) dış hattı inceltilerek çizilir */
function fine(draw: () => void) {
  setInkWidth(FINE_INK)
  draw()
  setInkWidth(BODY_INK)
}

/** dış hatsız leke: yanak, ışık, benek */
function dab(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string) {
  c.fillStyle = fill
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.fill()
}

const BLUSH = 'rgba(240,110,110,0.5)'

/**
 * Yuvarlak yüzeyde parıltı: geniş soluk leke + küçük parlak çekirdek. (cx, cy) şeklin ortası, (ox, oy) ışığın vurduğu yer
 * (sol üst: ox eksi); çizim aynalanınca parıltı ekranda yine solda kalır (`LIT`).
 */
function gloss(c: Ctx, cx: number, cy: number, ox: number, oy: number, r: number, a = 0.5) {
  const x = cx + LIT * ox
  c.fillStyle = `rgba(255,252,240,${(a * 0.5).toFixed(3)})`
  c.beginPath()
  c.ellipse(x, cy + oy, r, r * 0.55, -0.6 * LIT, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`
  c.beginPath()
  c.ellipse(x - LIT * r * 0.25, cy + oy - r * 0.1, r * 0.42, r * 0.24, -0.6 * LIT, 0, Math.PI * 2)
  c.fill()
}

/** dış hatsız ince çizgi (damar, tüy, tel): tek yol, tek boyama */
function hair(c: Ctx, pts: number[], w: number, color: string) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.strokeStyle = color
  c.lineWidth = w
  c.beginPath()
  c.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.stroke()
}

/** Göz: ruh hâline göre bebek, kaş ve kapak. r: yarıçap; line: kapalı göz çizgisinin rengi (koyu zeminde açık). */
function eye(c: Ctx, x: number, y: number, r: number, mood: Mood, t: number, line = INK) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (mood === 'sleep' || mood === 'hurt' || mood === 'down') {
    c.strokeStyle = line
    c.lineWidth = Math.max(0.9, r * 0.42)
    c.beginPath()
    if (mood === 'sleep') {
      c.moveTo(x - r, y)
      c.quadraticCurveTo(x, y + r * 0.9, x + r, y)
    } else if (mood === 'hurt') {
      c.moveTo(x - r, y - r * 0.7)
      c.lineTo(x + r * 0.6, y)
      c.lineTo(x - r, y + r * 0.7)
    } else {
      c.moveTo(x - r * 0.8, y - r * 0.8)
      c.lineTo(x + r * 0.8, y + r * 0.8)
      c.moveTo(x + r * 0.8, y - r * 0.8)
      c.lineTo(x - r * 0.8, y + r * 0.8)
    }
    c.stroke()
    return
  }
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = '#ffffff'
  c.fill()
  c.strokeStyle = INK
  c.lineWidth = 0.8
  c.stroke()
  if (mood === 'dizzy') {
    // sarmal
    c.beginPath()
    for (let a = 0; a < Math.PI * 4; a += 0.4) {
      const rr = (a / (Math.PI * 4)) * r * 0.85
      const px = x + Math.cos(a + t * 6) * rr
      const py = y + Math.sin(a + t * 6) * rr
      if (a === 0) c.moveTo(px, py)
      else c.lineTo(px, py)
    }
    c.lineWidth = 0.6
    c.stroke()
    return
  }
  const glare = mood === 'warn'
  const gz = GAZE * r * 0.3
  c.beginPath()
  c.arc(x + r * 0.3 + gz, y + r * (glare ? 0.2 : 0.1), r * (glare ? 0.4 : 0.5), 0, Math.PI * 2)
  c.fillStyle = INK
  c.fill()
  c.beginPath()
  c.arc(x + r * 0.05 + gz, y - r * 0.25, r * 0.2, 0, Math.PI * 2)
  c.fillStyle = '#ffffff'
  c.fill()
  if (mad(mood)) {
    // çatık kaş: işarette daha kalın, daha eğik ve seğirir
    const tw = glare ? Math.sin(t * 34) * r * 0.1 : 0
    c.strokeStyle = INK
    c.lineWidth = Math.max(1.1, r * 0.34) * (glare ? 1.45 : 1)
    c.beginPath()
    c.moveTo(x - r * 1.25, y - r * (glare ? 1.75 : 1.5) + tw)
    c.lineTo(x + r * 1.15, y - r * (glare ? 0.5 : 0.7) - tw)
    c.stroke()
  }
}

/** Ağız: bütün boss'larda aynı dil. w: yarı genişlik; line: çizgi ağzın rengi. */
function mouth(c: Ctx, x: number, y: number, w: number, mood: Mood, t: number, line = INK) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (mood === 'calm' || mood === 'down') {
    c.strokeStyle = line
    c.lineWidth = Math.max(0.8, w * 0.36)
    c.beginPath()
    if (mood === 'calm') {
      c.moveTo(x - w, y - w * 0.2)
      c.quadraticCurveTo(x, y + w * 0.9, x + w, y - w * 0.2)
    } else {
      c.moveTo(x - w, y)
      c.lineTo(x - w * 0.5, y - w * 0.4)
      c.lineTo(x, y + w * 0.2)
      c.lineTo(x + w * 0.5, y - w * 0.4)
      c.lineTo(x + w, y)
    }
    c.stroke()
    return
  }
  fine(() => {
    if (mood === 'warn') {
      // sıkılmış dişler
      blob(c, () => c.roundRect(x - w, y - w * 0.5, w * 2, w, w * 0.3), '#fffaf0')
      c.strokeStyle = INK
      c.lineWidth = 0.45
      c.beginPath()
      c.moveTo(x - w, y)
      c.lineTo(x + w, y)
      for (const k of [-0.4, 0.4]) {
        c.moveTo(x + w * k, y - w * 0.5)
        c.lineTo(x + w * k, y + w * 0.5)
      }
      c.stroke()
    } else if (mood === 'angry') {
      // bağıran ağız: üstte diş, dipte dil
      ell(c, x, y + w * 0.1, w, w * 0.8, GOB)
      dab(c, x + w * 0.1, y + w * 0.5, w * 0.55, w * 0.28, TONGUE)
      c.fillStyle = '#fffaf0'
      c.fillRect(x - w * 0.5, y - w * 0.6, w, w * 0.28)
    } else if (mood === 'dizzy') {
      // soluk soluğa: dil dışarıda
      const p = Math.sin(t * 11) * w * 0.14
      ell(c, x, y, w * 0.8, w * 0.5 + p, GOB)
      blob(
        c,
        () => {
          c.moveTo(x - w * 0.4, y)
          c.lineTo(x - w * 0.3, y + w * 1.1 + p)
          c.quadraticCurveTo(x + w * 0.1, y + w * 1.75 + p, x + w * 0.5, y + w * 1.1 + p)
          c.lineTo(x + w * 0.4, y)
        },
        TONGUE,
      )
      stroke(c, [x + w * 0.05, y + w * 0.35, x + w * 0.1, y + w * 1.15 + p], 0.35, '#d85a78', false)
    } else if (mood === 'hurt') {
      ell(c, x, y, w * 0.5, w * 0.7, GOB)
    } else {
      ell(c, x, y, w * 0.32, w * 0.32 + Math.sin(t * 1.8) * w * 0.08, GOB)
    }
  })
}

/** yorgunken alından sıçrayan ter damlaları; dir: hangi yana */
function sweat(c: Ctx, x: number, y: number, t: number, dir: number) {
  for (let i = 0; i < 3; i++) {
    const k = (t * 1.5 + i / 3) % 1
    const px = x + dir * (1 + k * (4 + i * 1.5))
    const py = y - k * 5 + k * k * 8 - i * 0.6
    c.save()
    c.translate(px, py)
    c.rotate(dir * (0.9 - k * 1.4))
    c.globalAlpha *= 1 - k * k
    c.beginPath()
    c.moveTo(0, -1.9)
    c.quadraticCurveTo(1.4, 0.3, 0, 1.1)
    c.quadraticCurveTo(-1.4, 0.3, 0, -1.9)
    c.fillStyle = '#9adcf8'
    c.strokeStyle = '#2f6f9c'
    c.lineWidth = 0.5
    c.stroke()
    c.fill()
    c.restore()
  }
}

/** işaret verirken şakakta atan öfke damarı */
function vein(c: Ctx, x: number, y: number, t: number) {
  const s = 1 + Math.sin(t * 16) * 0.18
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.lineCap = 'round'
  for (const [col, lw] of [[INK, 1.7], ['#f0392c', 0.95]] as const) {
    c.strokeStyle = col
    c.lineWidth = lw
    c.beginPath()
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        c.moveTo(sx * 0.7, sy * 2.6)
        c.quadraticCurveTo(sx * 0.7, sy * 0.7, sx * 2.6, sy * 0.7)
      }
    c.stroke()
  }
  c.restore()
}

/** burundan fışkıran buhar */
function steam(c: Ctx, x: number, y: number, t: number, dir: number) {
  for (let i = 0; i < 2; i++) {
    const k = (t * 2.6 + i * 0.5) % 1
    c.save()
    c.globalAlpha *= 1 - k
    c.beginPath()
    c.arc(x + dir * (0.6 + k * 5.5), y - k * 2.2, 0.9 + k * 1.5, 0, Math.PI * 2)
    c.fillStyle = '#ffffff'
    c.strokeStyle = '#8a8698'
    c.lineWidth = 0.45
    c.stroke()
    c.fill()
    c.restore()
  }
}

/** uyurken şişip sönen burun balonu */
function bubble(c: Ctx, x: number, y: number, t: number, dir: number) {
  const r = 1.5 + (0.5 + 0.5 * Math.sin(t * 1.8)) * 2
  c.beginPath()
  c.arc(x + dir * r, y, r, 0, Math.PI * 2)
  c.fillStyle = 'rgba(180,228,250,0.75)'
  c.strokeStyle = '#3f7ea6'
  c.lineWidth = 0.5
  c.fill()
  c.stroke()
  dab(c, x + dir * r - r * 0.35, y - r * 0.35, r * 0.22, r * 0.22, '#ffffff')
}

/**
 * Yüze bağlı ortak işaretler. (hx, hy): şakak (ter, damar); (nx, ny): burun (buhar, balon);
 * nx2 verilirse buhar iki delikten çıkar.
 */
function aura(c: Ctx, mood: Mood, t: number, hx: number, hy: number, nx: number, ny: number, nx2?: number) {
  if (mood === 'dizzy') sweat(c, hx, hy, t, hx < 0 ? -1 : 1)
  else if (mood === 'warn') {
    vein(c, hx, hy, t)
    steam(c, nx, ny, t, 1)
    if (nx2 !== undefined) steam(c, nx2, ny, t, -1)
  } else if (mood === 'sleep') bubble(c, nx, ny, t, 1)
}

/** önden bakan yüz: ağız + iki yandan buhar + şakak işaretleri */
function face(c: Ctx, mx: number, my: number, w: number, mood: Mood, t: number, hx: number, hy: number) {
  mouth(c, mx, my, w, mood, t)
  aura(c, mood, t, hx, hy, mx + w + 2.4, my - w * 0.8, mx - w - 2.4)
}

/** dört kollu küçük parıltı (yenilgi yıldızı, yorgunluk yıldızının ışığı) */
function spark(c: Ctx, x: number, y: number, r: number, rot: number, fill: string) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.beginPath()
  for (let k = 0; k < 8; k++) {
    const rr = k % 2 ? r * 0.36 : r
    const an = (k * Math.PI) / 4
    c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr)
  }
  c.closePath()
  c.fillStyle = fill
  c.strokeStyle = DEEP
  c.lineWidth = 0.5
  c.stroke()
  c.fill()
  c.restore()
}

/** yorgunken başın üstünde dönen yıldızlar: yörünge derinlikli (arkadaki küçük ve soluk), altında ince yörünge izi */
function stars(c: Ctx, y: number, t: number) {
  c.strokeStyle = 'rgba(255,232,150,0.4)'
  c.lineWidth = 0.6
  c.beginPath()
  c.ellipse(0, y, 9, 2.4, 0, 0, Math.PI * 2)
  c.stroke()
  for (let i = 0; i < 3; i++) {
    const a = t * 4 + (i * Math.PI * 2) / 3
    const near = Math.sin(a)
    const s = 1 + near * 0.22
    c.save()
    c.translate(Math.cos(a) * 9, y + near * 2.4)
    c.rotate(t * 3 + i)
    c.scale(s, s)
    c.beginPath()
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 1.1 : 2.6
      const an = (k * Math.PI) / 5
      c.lineTo(Math.cos(an) * r, Math.sin(an) * r)
    }
    c.closePath()
    c.fillStyle = near < -0.3 ? '#f2c24e' : '#ffd86a'
    c.strokeStyle = DEEP
    c.lineWidth = 0.6
    c.stroke()
    c.fill()
    dab(c, -0.5, -0.5, 0.7, 0.7, 'rgba(255,255,240,0.85)')
    c.restore()
  }
}

function feet(c: Ctx, dx: number, color: string, step = 0) {
  ell(c, -dx, -1.6 - Math.max(0, step), 3, 1.8, color)
  ell(c, dx, -1.6 - Math.max(0, -step), 3, 1.8, color)
}

/** susamlı simit */
function simit(c: Ctx, x: number, y: number, r: number) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.strokeStyle = INK
  c.lineWidth = 3.2
  c.stroke()
  c.strokeStyle = '#c47a2c'
  c.lineWidth = 1.9
  c.stroke()
  for (let i = 0; i < 6; i++) dab(c, x + Math.cos(i * 1.05 + 0.3) * r, y + Math.sin(i * 1.05 + 0.3) * r, 0.42, 0.42, '#fff0c8')
}

/** çıtlamış Antep fıstığı */
function nut(c: Ctx, x: number, y: number, r: number, rot = 0) {
  fine(() => ell(c, x, y, r, r * 0.72, '#ecd9a6', undefined, rot))
  dab(c, x + r * 0.2, y, r * 0.5, r * 0.3, '#86b84a')
}

/** alev dili: tabanı (x, y), ucu yukarı */
function flame(c: Ctx, x: number, y: number, w: number, h: number, t: number) {
  const f = Math.sin(t * 17 + x) * w * 0.5
  fine(() =>
    blob(
      c,
      () => {
        c.moveTo(x - w, y)
        c.quadraticCurveTo(x - w * 1.2, y - h * 0.5, x + f, y - h)
        c.quadraticCurveTo(x + w * 1.2, y - h * 0.4, x + w, y)
      },
      '#ff8a2a',
    ),
  )
  c.fillStyle = '#ffd84a'
  c.beginPath()
  c.moveTo(x - w * 0.5, y)
  c.quadraticCurveTo(x - w * 0.5, y - h * 0.3, x + f * 0.5, y - h * 0.6)
  c.quadraticCurveTo(x + w * 0.6, y - h * 0.25, x + w * 0.5, y)
  c.fill()
}

/** trencadís (kırık çini mozaiği) parçası: düzensiz dörtgen, hatsız tek dolgu; aralarında harç görünür */
function shard(c: Ctx, x: number, y: number, s: number, rot: number, fill: string) {
  c.fillStyle = fill
  c.beginPath()
  for (let i = 0; i < 4; i++) {
    const a = rot + i * 1.62 + (i % 2) * 0.18
    const r = s * (i % 2 ? 0.82 : 1.06)
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86)
  }
  c.closePath()
  c.fill()
}

/** Mozaik Ejder'in gövde mozaiği: [x, y, boy, açı, renk sırası]; elips içinde kaydırmalı ızgara, konumdan türeyen düzensizlik
 * (bir kez kurulur, rastgelelik yok) */
const MOSAIC: [number, number, number, number, number][] = (() => {
  const out: [number, number, number, number, number][] = []
  let row = 0
  for (let y = -10.9; y <= -3; y += 1.8, row++)
    for (let x = -11; x <= 7.4; x += 2.05) {
      const px = x + (row % 2) * 1.02 + Math.sin(x * 3.1 + y * 1.7) * 0.3
      const py = y + Math.cos(x * 2.3 - y) * 0.25
      if (((px + 2) / 8.8) ** 2 + ((py + 7.2) / 4.3) ** 2 > 1) continue
      const h = Math.abs(Math.sin(px * 12.9898 + py * 78.233) * 43758.5453) % 1
      out.push([px, py, 1.08 + h * 0.2, h * 6.28, Math.floor(h * 97) % 6])
    }
  return out
})()

/** Manuel üslubu taş halat oyması: koyu taş şerit, üstünde tek yolda çapraz burgu çentikleri */
function rope(c: Ctx, pts: number[], base: string, notch: string) {
  hair(c, pts, 1.15, base)
  c.beginPath()
  for (let i = 0; i + 3 < pts.length; i += 2) {
    const x0 = pts[i]
    const y0 = pts[i + 1]
    const dx = pts[i + 2] - x0
    const dy = pts[i + 3] - y0
    const len = Math.hypot(dx, dy) || 1
    const ux = dx / len
    const uy = dy / len
    for (let s = 0.45; s < len; s += 0.85) {
      const px = x0 + ux * s
      const py = y0 + uy * s
      c.moveTo(px - ux * 0.35 - uy * 0.5, py - uy * 0.35 + ux * 0.5)
      c.lineTo(px + ux * 0.35 + uy * 0.5, py + uy * 0.35 - ux * 0.5)
    }
  }
  c.strokeStyle = notch
  c.lineWidth = 0.32
  c.stroke()
}

type Painter = (c: Ctx, b: Boss, mood: Mood, t: number) => void

const PAINT: Record<CityKey, Painter> = {
  // Ada Karabatağı: dik duran siyah-yeşil parlak tüylü karabatak, uzun kancalı gaga, sarı gırtlak;
  // yorulunca ıslak kanatlarını iki yana açıp kurutur, tüylerinden su damlar
  giresun: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const FEATHER = '#1e2a28'
    const SH = '#0e1614'
    const WING = '#2a3c36'
    const flap = air ? Math.sin(t * 14) * 6 : mood === 'warn' ? Math.sin(t * 24) * 2 : 0
    const lunge = b.state === 'attack' ? 3 : 0
    const hx = 6 + lunge
    const hy = out ? -17 : -19.5 + lunge * 0.6
    // perdeli kara ayaklar
    if (!air) {
      for (const k of [-1, 1]) {
        stroke(c, [k * 2.6 - 1, -6, k * 3 - 1, -1.6], 1.2, '#2a2a28')
        fine(() => poly(c, [k * 3 - 3.4, -0.2, k * 3 - 1, -2.2, k * 3 + 1.6, -0.2], '#2a2a28'))
      }
    }
    // açık kanatlar: ıslak, iki yana gerili; uçlarından damla
    if (out) {
      for (const k of [-1, 1]) {
        blob(
          c,
          () => {
            c.moveTo(k * 2, -15)
            c.quadraticCurveTo(k * 10, -22, k * 17, -19)
            c.lineTo(k * 15.4, -15.6)
            c.lineTo(k * 16.6, -13)
            c.lineTo(k * 14, -10.6)
            c.lineTo(k * 14.6, -8)
            c.quadraticCurveTo(k * 8, -9, k * 2, -10)
            c.closePath()
          },
          WING,
          shade(SH),
        )
        for (const j of [0, 1, 2]) stroke(c, [k * (6 + j * 3), -18.6 + j * 0.4, k * (5 + j * 3.4), -11 + j * 0.6], 0.5, '#4e7466', false)
        const d = frac(t * 1.4 + (k > 0 ? 0.5 : 0))
        c.save()
        c.globalAlpha *= 1 - d
        fine(() => ell(c, k * 15, -7 + d * 7, 0.9, 1.3, '#9adcf8'))
        c.restore()
      }
    }
    // sert, kama biçimli kuyruk
    poly(c, [-6, -6, -14, -1.4, -13, 0.4, -4, -3], FEATHER, SH)
    // gövde: dik duran iri damla
    blob(
      c,
      () => {
        c.moveTo(3.6, -15.6)
        c.bezierCurveTo(8.4, -10, 6, -2, -0.6, -2)
        c.bezierCurveTo(-7.6, -2, -8.6, -9, -5, -13.6)
        c.quadraticCurveTo(-1, -18, 3.6, -15.6)
      },
      FEATHER,
      shade(SH),
    )
    // pullu tüy deseni ve yeşil parıltı
    for (const [x, y] of [[-3, -10], [0, -8], [-4.6, -6.6], [-1.4, -5], [2.4, -6]] as const) stroke(c, [x - 1, y, x, y + 0.8, x + 1, y], 0.4, '#3e5e52', false)
    dab(c, -3.4, -12.4, 1.6, 0.7, '#3e7a64')
    // kapalı kanat (havada çırpar)
    if (!out)
      blob(
        c,
        () => {
          c.moveTo(3, -13)
          c.quadraticCurveTo(-3, -16 - flap, -11, -11 - flap * 1.3)
          c.quadraticCurveTo(-6, -4.6, 1.6, -5.6)
          c.closePath()
        },
        WING,
        shade(SH),
      )
    if (!out) for (const j of [0, 1, 2]) stroke(c, [-8 + j * 3, -10.6 - flap * (1 - j * 0.3) + j * 0.6, -6 + j * 3, -7 + j * 0.4], 0.45, '#4e7466', false)
    // uzun boyun
    stroke(c, [2.6, -13.6, hx - 2.6, hy + 5, hx - 0.6, hy + 1], 4, FEATHER)
    // baş: hafif tepeli
    ell(c, hx, hy, 3.6, 3.3, FEATHER, SH)
    fine(() => poly(c, [hx - 3, hy - 1.6, hx - 5.4, hy - 3.6, hx - 2, hy - 2.8], FEATHER))
    dab(c, hx - 1, hy - 2.2, 1.4, 0.6, '#3e7a64')
    // sarı gırtlak ve uzun, ucu kancalı gaga; saldırıda ve yorgunken açık
    const open = mad(mood) || mood === 'dizzy' ? 1.6 : 0
    fine(() => {
      ell(c, hx + 2, hy + 1.8, 1.8, 1.4, '#f0b040')
      poly(c, [hx + 2.4, hy + 0.6, hx + 10.6, hy + 1 + open, hx + 2.6, hy + 2 + open * 0.6], '#6e6a5e')
      if (mood === 'dizzy') stroke(c, [hx + 4, hy + 1.4, hx + 5.4, hy + 4.6 + Math.sin(t * 11) * 0.5], 1.2, TONGUE)
      blob(
        c,
        () => {
          c.moveTo(hx + 2.4, hy - 1)
          c.lineTo(hx + 11.4, hy - 0.4)
          c.quadraticCurveTo(hx + 13, hy + 0.4, hx + 11.6, hy + 1.8)
          c.lineTo(hx + 11, hy + 0.6)
          c.lineTo(hx + 2.4, hy + 0.8)
        },
        '#8a8676',
      )
    })
    stroke(c, [hx + 3.4, hy - 0.4, hx + 9.6, hy - 0.2], 0.3, '#b4b0a0', false)
    eye(c, hx + 0.6, hy - 0.4, 1.8, mood, t, '#d8f0e6')
    aura(c, mood, t, hx - 5, hy - 4, hx + 12, hy - 1)
  },
  // Yazma Kalıbı: ceviz tahtasından oyma yazma kalıbı; tepesinde tutamak, alt yüzü kök boya ve çivitle boyalı;
  // saldırırken boyası damlar, yorulunca boyası kuruyup solar
  tokat: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const WOOD = '#b98a58'
    const WOOD_SH = '#80582e'
    const RED = out ? '#d8988a' : '#b8302a'
    const BLUE = out ? '#98a8cc' : '#2e4a9a'
    const tilt = air ? Math.sin(t * 8) * 0.06 : 0
    c.save()
    c.rotate(tilt)
    // tutamak: boyun ve topuz
    poly(c, [-2.6, -17, 2.6, -17, 2, -20.4, -2, -20.4], '#9a6a3e', '#6e4622')
    blob(c, () => c.roundRect(-3.4, -18.4, 6.8, 1.6, 0.6), '#8a5a30')
    ell(c, 0, -22.6, 3.9, 3, '#a8763e', '#6e4622')
    hair(c, [-2.6, -21.6, 0, -20.9, 2.6, -21.6], 0.4, '#7e5228')
    gloss(c, 0, -22.6, -1.3, -1.2, 1.4, 0.55)
    // gövde: kalın tahta blok, damarları görünür
    blob(c, () => c.roundRect(-11.4, -17.6, 22.8, 14.4, 1.6), WOOD, shade(WOOD_SH))
    for (const [y, k] of [[-15.4, 1], [-13.6, -1], [-5.6, -1]] as const) stroke(c, [-10, y, -4, y + k * 0.6, 3, y - k * 0.4, 9.6, y + k * 0.3], 0.4, '#946a40', false)
    stroke(c, [-11, -16.8, 10.6, -16.8], 0.5, '#d8b07a', false)
    // oyma çerçeve: içe gömük kenar (üstü gölge, altı ışık), köşelerde lale, sağda budak
    c.strokeStyle = 'rgba(110,70,34,0.55)'
    c.lineWidth = 0.45
    c.beginPath()
    c.roundRect(-9.8, -16, 19.6, 11, 1)
    c.stroke()
    hair(c, [-9.4, -5.3, 9.4, -5.3], 0.35, 'rgba(232,196,140,0.7)')
    for (const sx of [-1, 1]) {
      const x = sx * 8.2
      dab(c, x, -14.2, 0.55, 0.9, '#8a5e34')
      dab(c, x - 0.75, -14, 0.4, 0.75, '#8a5e34')
      dab(c, x + 0.75, -14, 0.4, 0.75, '#8a5e34')
      hair(c, [x, -13.4, x, -12.2], 0.3, '#8a5e34')
    }
    dab(c, 9, -9.4, 0.9, 1.2, 'rgba(110,70,34,0.5)')
    dab(c, 9, -9.4, 0.35, 0.5, '#6e4622')
    // boya tahtaya yürümüş: alt kenarda çivit ıslaklığı
    c.fillStyle = out ? 'rgba(120,130,170,0.16)' : 'rgba(46,74,154,0.24)'
    c.fillRect(-11, -5, 22, 1.5)
    // alt yüz: oyulmuş desen boyaya batmış; kabartmalar aşağı taşar
    blob(c, () => c.roundRect(-11.4, -3.6, 22.8, 3.4, 0.8), BLUE)
    fine(() => {
      for (const x of [-8, -2.6, 2.8, 8.2]) {
        ell(c, x, -1.9, 1.6, 1.2, RED)
        dab(c, x, -1.9, 0.5, 0.4, '#f2c14e')
      }
      // çiçeklerin arasında ak yaprak dişleri
      for (const x of [-5.3, 0.1, 5.5]) dab(c, x, -1.9, 0.4, 0.8, out ? '#d8dcea' : '#f4ecd8')
    })
    // boya damlası: saldırıda ve işarette kenardan sızar
    if (mad(mood))
      for (const [x, ph] of [[-6, 0], [5, 0.45]] as const) {
        const d = frac(t * 1.8 + ph)
        fine(() => {
          blob(c, () => c.ellipse(x, -0.2 + d * 3, 0.8, 1 + d * 0.6, 0, 0, Math.PI * 2), ph ? BLUE : RED)
        })
      }
    // yüz: tahtaya oyulmuş, sağa bakar
    eye(c, -2.4, -11.2, 2.4, mood, t)
    eye(c, 5, -11.2, 2.4, mood, t)
    dab(c, -6.2, -7.8, 1.5, 0.9, BLUSH)
    dab(c, 8.8, -7.8, 1.3, 0.9, BLUSH)
    mouth(c, 1.4, -6.8, 2, mood, t)
    if (mood === 'calm') fine(() => poly(c, [0.6, -6.2, 2.2, -6.2, 2, -4.8, 0.8, -4.8], '#fffaf0'))
    // yorulunca kuruyan boya çatlar
    if (out) for (const x of [-6, 4]) stroke(c, [x, -3.4, x + 0.8, -2.2, x + 0.2, -1], 0.35, INK, false)
    c.restore()
    aura(c, mood, t, -8.6, -15.6, 11.6, -10)
  },
  // Denizli Horozu: uzun bacaklı, uzun boylu; iri kırmızı ibik, sarkık gerdan, turuncu yele, kara-yeşil orak kuyruk.
  // işarette boynunu uzatıp uzun uzun öter, yorulunca sesi kısılır, dili dışarı sarkar
  denizli: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const crow = mood === 'warn'
    const flap = air ? Math.sin(t * 15) * 5 : crow ? Math.sin(t * 20) * 2.4 : 0
    const run = b.state === 'attack' && !air ? Math.sin(t * 22) * 1.8 : 0
    const lunge = b.state === 'attack' && !air ? 3 : 0
    const hx = (out ? 6 : crow ? 4.6 : 6.4) + lunge
    const hy = out ? -20.5 : crow ? -27 : -24.6 + lunge * 0.8
    const LEG = '#d8a240'
    // uzun bacaklar, mahmuzlu ayaklar
    const knee = air ? -4 : 0
    for (const [k, st] of [[-1, run], [1, -run]] as const) {
      const fx = k * 3 + st
      stroke(c, [k * 2, -12, k * 2.4 + st * 0.5, -6 + knee, fx, -1.4 + knee * 0.6], 1.3, LEG)
      fine(() => {
        stroke(c, [fx, -1.2 + knee * 0.6, fx + 2.8, -0.4 + knee * 0.6], 0.8, LEG)
        stroke(c, [fx, -1.2 + knee * 0.6, fx - 1.8, -0.4 + knee * 0.6], 0.8, LEG)
      })
    }
    // orak kuyruk: yukarı kalkıp geriye sarkan iki kat kara-yeşil tüy
    const sw = Math.sin(t * 3) * 0.6
    const sickle = (k: number, fill: string, sh: string) =>
      blob(
        c,
        () => {
          c.moveTo(-5, -19)
          c.bezierCurveTo(-8, -29 * k + sw, -16 * k, -29 * k + sw, -17.4 * k, -20 * k + sw)
          c.quadraticCurveTo(-18 * k, -14 * k + sw, -15.6 * k, -9 * k + sw)
          c.quadraticCurveTo(-14 * k, -15 * k + sw, -14.4 * k, -19 * k + sw)
          c.bezierCurveTo(-14.6 * k, -24 * k + sw, -9, -24 * k, -6, -14)
          c.closePath()
        },
        fill,
        shade(sh),
      )
    sickle(1, '#1e2e2c', '#0e1816')
    sickle(0.8, '#2a4a42', '#18302a')
    fine(() => stroke(c, [-8.6, -25.6 + sw, -13, -26.6 + sw, -15.6, -22 + sw, -16, -15 + sw], 0.5, '#4e8a78', false))
    // gövde: göğsü kabarık, koyu kestane
    ell(c, -1, -15.4, 8, 5.8, '#4a2a22', '#2a1612', -0.25)
    dab(c, 3.4, -14, 2.6, 2.6, '#2a1a16')
    // kanat
    blob(
      c,
      () => {
        c.moveTo(3, -17.4)
        c.quadraticCurveTo(-3, -20.6 - flap, -10, -16 - flap * 1.2)
        c.quadraticCurveTo(-5, -10.4, 2, -11.6)
        c.closePath()
      },
      '#8a3a22',
      shade('#5a2414'),
    )
    for (const j of [0, 1, 2]) stroke(c, [-8 + j * 3, -15.6 - flap * (1 - j * 0.3) + j * 0.6, -5.6 + j * 3, -12.4], 0.5, '#1e2e2c', false)
    // boyun ve turuncu yele
    stroke(c, [2.6, -18, hx - 2, hy + 6, hx - 0.6, hy + 1.2], 4.2, '#c8642a')
    for (const j of [0, 1, 2]) fine(() => poly(c, [hx - 3.4 + j * 0.6, hy + 2 + j * 2.4, hx - 5.6 + j * 0.6, hy + 5.4 + j * 2.4, hx - 1.6 + j * 0.6, hy + 4 + j * 2.4], '#e08a34'))
    // baş
    ell(c, hx, hy, 3.2, 3, '#c8642a', '#9a4418')
    // iri, dişli ibik
    blob(
      c,
      () => {
        c.moveTo(hx - 2.8, hy - 1.8)
        c.lineTo(hx - 4, hy - 4.6)
        c.lineTo(hx - 2, hy - 4.2)
        c.lineTo(hx - 1.6, hy - 7)
        c.lineTo(hx + 0.4, hy - 5)
        c.lineTo(hx + 1.6, hy - 7.4)
        c.lineTo(hx + 2.6, hy - 4.6)
        c.lineTo(hx + 4.4, hy - 5.8)
        c.lineTo(hx + 3.8, hy - 2.6)
        c.quadraticCurveTo(hx + 0.6, hy - 3.2, hx - 2.8, hy - 1.8)
      },
      '#e2262a',
      shade('#a0141c', 0.9, -0.7),
    )
    // gaga: öterken ve yorgunken açık; sarkık gerdan
    const open = crow || mad(mood) || mood === 'dizzy' ? 1.8 : 0
    fine(() => {
      poly(c, [hx + 2.4, hy + 0.4, hx + 6.4, hy + 0.8 + open, hx + 2.4, hy + 1.6 + open * 0.5], '#e0a838')
      if (mood === 'dizzy') stroke(c, [hx + 3.6, hy + 1.2, hx + 4.8, hy + 4.2 + Math.sin(t * 11) * 0.5], 1.1, TONGUE)
      poly(c, [hx + 2.2, hy - 1.4, hx + 6.8, hy + 0.2, hx + 2.4, hy + 0.8], '#f2c04a')
      blob(c, () => c.ellipse(hx + 2.2, hy + 3.2, 1.2, 1.8, 0, 0, Math.PI * 2), '#e2262a')
    })
    // öterken ses dalgaları
    if (crow)
      for (let i = 0; i < 2; i++) {
        const k = frac(t * 2.4 + i * 0.5)
        c.save()
        c.globalAlpha *= 1 - k
        c.strokeStyle = INK
        c.lineWidth = 0.7
        c.beginPath()
        c.arc(hx + 6, hy + 1, 2 + k * 5, -0.7, 0.7)
        c.stroke()
        c.restore()
      }
    eye(c, hx + 0.4, hy - 0.4, 1.7, mood, t)
    aura(c, mood, t, hx - 5, hy - 4, hx + 7.4, hy - 0.6)
  },
  // Kömür Devi: kömür bloklarından yontulmuş dev; yer yer parlayan elmas yüzleri, göğsünde madenci lambası gibi
  // tek sarı göz, omzuna saplanmış eğri ray. Öfkelenince damarları kor gibi yanar, lambası öne ışık saçar;
  // yorulunca lambası titrer, üstünden kömür tozu tüter
  zonguldak: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const angry = mad(mood)
    const run = b.state === 'attack' && !air ? Math.sin(t * 20) * 1.6 : 0
    const lunge = b.state === 'attack' && !air ? 1.6 : 0
    const COAL = '#2c2c34'
    const COAL_SH = '#141418'
    const FACET = '#4a4a5a'
    const FACET_HI = '#6e6e82'
    const SEAM = angry ? '#ff8a2a' : '#121216'
    const BRASS = '#d8a548'
    const BRASS_SH = '#94661e'
    c.save()
    c.translate(lunge, 0)
    // bacaklar: iki kısa kömür blok
    for (const [x, st] of [[-6.4, run], [5, -run]] as const) {
      const lift = Math.max(0, st) + (air ? 1.6 : 0)
      blob(c, () => c.roundRect(x - 3.6, -8.4 - lift, 7.2, 8.2, 1.4), COAL, shade(COAL_SH))
      fine(() => poly(c, [x - 2.6, -7.4 - lift, x + 0.6, -7.8 - lift, x - 0.6, -5 - lift], FACET))
    }
    // arka kol: omuzdan sarkan kalın blok, yumruğu kömür topak
    const raise = angry ? 1 : 0
    const bfx = -12.6 + raise * 1.4
    const bfy = -11.4 - raise * 8
    stroke(c, [-8.6, -20.4, -12.4, -16.4 + raise * -3, bfx, bfy + 2], 4.2, '#22222a')
    poly(c, [bfx - 3, bfy - 2.4, bfx + 2.2, bfy - 3.2, bfx + 3, bfy + 1.8, bfx - 0.6, bfy + 3.6, bfx - 3.4, bfy + 1.4], '#26262e', COAL_SH)
    // eğri ray: arka omza saplanmış, iki travers çivili
    fine(() => {
      for (const [x, y] of [[-12.4, -27.4], [-8, -29.2]] as const) poly(c, [x - 1.4, y - 0.2, x + 1.2, y - 1, x + 1.6, y + 0.8, x - 1, y + 1.6], '#7a5434', '#4e321c')
    })
    stroke(c, [-7, -22.4, -9.6, -27.4, -14.6, -29, -17, -27.8], 1.6, '#8e939c')
    fine(() => stroke(c, [-9.2, -27.9, -14.4, -29.5], 0.45, '#d8dce4', false))
    // gövde: köşeli kömür kütlesi, tepesi topak topak
    poly(
      c,
      [-10, -7, -12.6, -12.4, -11.8, -19.4, -9, -24.2, -5, -27.8, -0.8, -26, 3.4, -28.8, 8.4, -25.4, 11.8, -20.6, 12.6, -13.2, 10.6, -7, 0, -6.2],
      COAL,
      COAL_SH,
    )
    // yüzeyin kırık yüzleri: açık gri parçalar, aralarında damar
    fine(() => {
      poly(c, [-9, -22.6, -5, -26.4, -2.4, -21.6, -7, -18.4], FACET)
      poly(c, [3.6, -27.4, 8, -24.6, 5.2, -21.8, 1.4, -23.6], FACET_HI)
      poly(c, [-11.4, -14.4, -7.4, -16.4, -6.2, -10.8, -9.8, -9.2], '#3c3c4a')
      poly(c, [8.4, -12.6, 11.6, -14, 10.4, -8.4, 7.4, -8.6], '#3c3c4a')
    })
    stroke(c, [-7, -18.4, -4.6, -14.6, -6.2, -10.8], 0.5, SEAM, false)
    stroke(c, [5.2, -21.8, 8.6, -18.6, 11.6, -18.8], 0.5, SEAM, false)
    stroke(c, [-2.4, -21.6, 0.4, -23.2, 1.4, -23.6], 0.45, SEAM, false)
    stroke(c, [7.4, -8.6, 5, -10.2, 1.4, -8.8], 0.45, SEAM, false)
    // elmas yüzleri: buz mavisi parlak kesik, sırayla ışıldar
    const gem = (x: number, y: number, r: number, ph: number) => {
      fine(() => poly(c, [x, y - r, x + r * 0.8, y, x, y + r * 0.9, x - r * 0.8, y], '#bfe4f4', '#6aa8c8'))
      dab(c, x - r * 0.25, y - r * 0.3, r * 0.22, r * 0.32, '#ffffff')
      const k = frac(t * 0.7 + ph)
      if (k < 0.18 && !out) {
        const g = Math.sin((k / 0.18) * Math.PI) * r * 1.3
        c.fillStyle = '#ffffff'
        c.beginPath()
        c.moveTo(x, y - r - g)
        c.quadraticCurveTo(x, y - r, x + g * 0.6, y - r)
        c.quadraticCurveTo(x, y - r, x, y - r + g * 0.6)
        c.quadraticCurveTo(x, y - r, x - g * 0.6, y - r)
        c.quadraticCurveTo(x, y - r, x, y - r - g)
        c.fill()
      }
    }
    gem(-6.4, -21.4, 1.8, 0)
    gem(9.4, -16.4, 1.4, 0.35)
    gem(-9, -12.2, 1.2, 0.7)
    // lamba ışığı: öfkelenince öne huzme
    const LX = 3.4
    const LY = -16.4
    if (angry) {
      c.fillStyle = mood === 'warn' ? `rgba(255,216,96,${0.24 + 0.1 * Math.sin(t * 30)})` : 'rgba(255,216,96,0.3)'
      c.beginPath()
      c.moveTo(LX + 2, LY - 2.4)
      c.lineTo(LX + 22, LY - 8)
      c.lineTo(LX + 22, LY + 8)
      c.lineTo(LX + 2, LY + 2.4)
      c.closePath()
      c.fill()
    } else if (mood !== 'sleep' && !out) dab(c, LX, LY, 6, 6, 'rgba(255,214,110,0.22)')
    // göz: pirinç çerçeveli madenci lambası; uyurken sönük
    blob(c, () => c.arc(LX, LY, 4.6, 0, Math.PI * 2), BRASS, shade(BRASS_SH, 0.9, -0.7))
    fine(() => {
      for (let i = 0; i < 8; i++) {
        const an = (i / 8) * Math.PI * 2
        dab(c, LX + Math.cos(an) * 3.9, LY + Math.sin(an) * 3.9, 0.32, 0.32, BRASS_SH)
      }
    })
    if (mood === 'sleep' || mood === 'hurt' || mood === 'down') {
      dab(c, LX, LY, 3.4, 3.4, '#5a5240')
      eye(c, LX, LY, 2.6, mood, t, '#f4e6b8')
    } else {
      const flick = mood === 'dizzy' ? 0.55 + 0.45 * Math.abs(Math.sin(t * 9)) : 1
      c.save()
      c.globalAlpha *= flick
      dab(c, LX, LY, 3.5, 3.5, '#ffd04a')
      c.restore()
      eye(c, LX, LY, 2.6, mood, t)
    }
    // kaş yerine kömür sırtı: sakinken düz ve yukarıda
    if (!angry && mood !== 'sleep') fine(() => poly(c, [LX - 4.6, LY - 6.4, LX + 4.4, LY - 6.8, LX + 4, LY - 5.6, LX - 4.2, LY - 5.2], '#3c3c4a'))
    // ağız: göğsün altında yarık
    mouth(c, LX + 0.6, -9.6, 2.2, mood, t, '#e8e0d0')
    // ön kol: yumruk; öfkede öne kalkar
    const ffx = 12.6 + raise * 2.6
    const ffy = -11 - raise * 7
    stroke(c, [8.6, -20.6, 12.6, -17 - raise * 2, ffx, ffy + 2], 4.4, '#30303a')
    poly(c, [ffx - 3.2, ffy - 2.6, ffx + 2.6, ffy - 3.2, ffx + 3.4, ffy + 1.8, ffx - 0.4, ffy + 3.8, ffx - 3.6, ffy + 1.2], COAL, COAL_SH)
    fine(() => poly(c, [ffx - 2.2, ffy - 1.8, ffx + 1.2, ffy - 2.2, ffx - 0.2, ffy + 0.4], FACET_HI))
    // yorgunken tepesinden kömür tozu tüter
    if (mood === 'dizzy')
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.9 + i / 3)
        c.save()
        c.globalAlpha *= (1 - k) * 0.7
        dab(c, -4 + i * 5 + Math.sin(t * 2 + i) * 1.5, -27 - k * 9, 1.4 + k * 2.4, 1.2 + k * 2, '#6a6a74')
        c.restore()
      }
    c.restore()
    aura(c, mood, t, -3.4 + lunge, -24, LX + 7 + lunge, -11)
  },
  rize: (c, b, mood, t) => {
    const out = beat(mood)
    const boil = mad(mood) ? Math.sin(t * 30) * 0.6 : 0
    const air = b.y < b.floor - b.h - 2
    // ayak: pirinç kaide
    poly(c, [-6.6, 0, 6.6, 0, 4.6, -3, -4.6, -3], '#d8a83a', '#a8761e')
    stroke(c, [-5.4, -1.4, 5.4, -1.4], 0.5, '#f2d07a', false)
    // kulplar
    for (const k of [-1, 1]) stroke(c, [k * 8.6, -15, k * 11.6, -13.4, k * 11.6, -9.4, k * 8.8, -8], 1.3, '#d8a83a')
    // gövde: bakır vazo
    blob(
      c,
      () => {
        c.moveTo(-4.6, -3)
        c.bezierCurveTo(-10.6, -4, -10.4, -16, -6.4, -18.6)
        c.lineTo(6.4, -18.6)
        c.bezierCurveTo(10.4, -16, 10.6, -4, 4.6, -3)
        c.closePath()
      },
      '#c8683a',
      shade('#8e4220'),
    )
    // pirinç kuşaklar ve kabartma
    stroke(c, [-8.2, -16.4, 8.2, -16.4], 1, '#e8b84a')
    stroke(c, [-8.4, -6, 8.4, -6], 1, '#e8b84a')
    dab(c, -6.6, -11.6, 1, 2.6, 'rgba(255,214,170,0.5)')
    // omuz ve demlik tablası
    poly(c, [-6.6, -18.6, 6.6, -18.6, 4.6, -21, -4.6, -21], '#d8a83a', '#a8761e')
    // demlik: kaynarken tıngırdar, yorulunca yana kayar
    c.save()
    c.translate(out ? 1.4 : 0, -21 + boil)
    c.rotate(out ? 0.22 : boil * 0.05)
    fine(() => {
      stroke(c, [4.2, -3, 7.4, -5.6], 1.1, '#f8f6f0')
      stroke(c, [-4.4, -4.6, -6, -3.4, -4.2, -1.6], 0.8, '#f8f6f0')
      ell(c, 0, -3.4, 4.4, 3.4, '#f8f6f0', '#c8ccd4')
      ell(c, 0, -6.8, 1.6, 0.8, '#f8f6f0')
      dab(c, -1.4, -3.4, 1, 0.9, '#3a8ac8')
      dab(c, 1.2, -2.8, 0.8, 0.8, '#3a8ac8')
    })
    c.restore()
    // buhar: demliğin ağzından; yorgunken kesilir
    if (!out && !air) {
      c.strokeStyle = 'rgba(255,255,255,0.75)'
      c.lineCap = 'round'
      c.lineWidth = mad(mood) ? 1.3 : 0.8
      for (let i = 0; i < (mad(mood) ? 3 : 1); i++) {
        const k = frac(t * 1.6 + i / 3)
        c.globalAlpha = 1 - k
        c.beginPath()
        c.arc(7.8 + k * 2.4 + Math.sin(t * 5 + i) * 0.6, -26.4 - k * 6, 0.8 + k * 1.4, 0, Math.PI * 2)
        c.stroke()
        c.globalAlpha = 1
      }
    }
    // musluk: sağda, ucunda damla
    stroke(c, [8.4, -7.4, 12.4, -7.4, 13, -5.4], 1.4, '#d8a83a')
    ell(c, 10.4, -9.2, 1, 1, '#d8a83a', '#a8761e')
    if (out || mood === 'angry') {
      const k = frac(t * 1.8)
      fine(() => ell(c, 13, -4.2 + k * 3, 0.6, 0.8, '#c0301e'))
    }
    // yüz
    eye(c, -2.8, -11.8, 2.3, mood, t)
    eye(c, 3, -11.8, 2.1, mood, t)
    dab(c, -6.4, -8.6, 1.3, 0.8, BLUSH)
    dab(c, 6, -8.6, 1.3, 0.8, BLUSH)
    face(c, 0.2, -8.2, 1.8, mood, t, -8.6, -18)
  },
  // Yayla Boğası: kara güreş boğası, kalın boyun, ileri dönük boynuz, boynunda püsküllü boncuk;
  // yorulunca boynuzu taşa saplanır
  artvin: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const run = b.state === 'attack' && !air ? Math.sin(t * 22) * 1.6 : 0
    const paw = mood === 'warn' ? Math.max(0, Math.sin(t * 14)) * 2 : 0
    // başın yeri: saldırıda öne eğik, yorgunken taşa gömük
    const hx = out ? 12 : 11
    const hy = out ? -6.4 : mood === 'angry' ? -10 : -13
    // arka bacaklar ve kuyruk
    stroke(c, [-9, -6, -9.6 - run * 0.5, -1.4], 2.6, '#2e2622')
    stroke(c, [4.4, -6, 5 + run * 0.5, -1.4], 2.6, '#2e2622')
    stroke(c, [-12.6, -13, -15.6, -9 + Math.sin(t * 4) * 0.8, -15, -5.6], 0.9, '#2e2622')
    ell(c, -15, -5.2, 1, 1.4, INK)
    // gövde ve kalın boyun
    ell(c, -3.4, -10.4, 10.2, 6.6, '#3a302a', '#241c18')
    blob(
      c,
      () => {
        c.moveTo(1, -16.8)
        c.bezierCurveTo(6, -19.6, hx, hy - 6, hx + 1.4, hy - 2)
        c.lineTo(hx, hy + 4)
        c.bezierCurveTo(7, -4, 3, -4.6, 0, -5.6)
        c.closePath()
      },
      '#3a302a',
      shade('#241c18'),
    )
    dab(c, -6, -14, 3.4, 1.2, 'rgba(255,240,220,0.18)')
    // ön bacaklar: işarette toynağını yere vurur
    stroke(c, [-6, -6, -6.6 + run * 0.5, -1.4], 2.6, '#3a302a')
    stroke(c, [7, -6, 7.6 - run * 0.5, -1.4 - paw], 2.6, '#3a302a')
    for (const [x, y] of [[-6.6 + run * 0.5, -0.8], [7.6 - run * 0.5, -0.8 - paw], [-9.6 - run * 0.5, -0.8], [5 + run * 0.5, -0.8]] as const) fine(() => ell(c, x, y, 1.6, 0.9, '#1c1614'))
    // püsküllü boncuk kolye
    stroke(c, [4.6, -15.6, 6.4, -11.4, 8.4, -9], 1.1, '#d83c36')
    fine(() => {
      ell(c, 6.8, -10.4, 1.3, 1.3, '#3a8ac8')
      poly(c, [6, -9.4, 7.6, -9.4, 8, -6.4, 5.6, -6.4], '#f2c14e')
    })
    // yorgunken önündeki taş
    if (out) {
      poly(c, [13, 0, 13.4, -6, 16.4, -8.6, 20, -6.6, 20.6, 0], '#8a8a8e', '#5a5a60')
      stroke(c, [15.4, -4.4, 17.4, -2.4], 0.5, '#5a5a60', false)
    }
    // baş
    ell(c, hx, hy, 5.2, 4.4, '#3a302a', '#241c18')
    // boynuzlar: öne ve yukarı kıvrık
    const horn = (k: number, col: string) => {
      const dip = out ? 4 : 0
      stroke(c, [hx - 1.4 + k, hy - 2.6, hx - 1.8 + k, hy - 6.4, hx + 0.6 + k, hy - 8.8 + dip * 0.4, hx + 3.8 + k, hy - 9.4 + dip], 1.6, col)
    }
    horn(-1.6, '#cdbf9e')
    // burun
    ell(c, hx + 3.6, hy + 1.6, 2.4, 2, '#8a5a4a', '#5e3a2e')
    dab(c, hx + 4.6, hy + 1.2, 0.45, 0.6, INK)
    fine(() => {
      c.beginPath()
      c.arc(hx + 4.4, hy + 3.4, 1.2, -0.4, Math.PI + 0.4)
      c.strokeStyle = '#e8b84a'
      c.lineWidth = 0.6
      c.stroke()
    })
    // kulak
    poly(c, [hx - 3, hy - 2.4, hx - 6.6, hy - 2.4, hx - 3.4, hy - 0.4], '#3a302a', '#241c18')
    horn(1, '#f4ead0')
    eye(c, hx + 0.6, hy - 1.2, 1.9, mood, t, CREAM)
    mouth(c, hx + 2.6, hy + 3.6, 1.1, mood, t, CREAM)
    aura(c, mood, t, hx - 4, hy - 6, hx + 6.2, hy + 1.4)
  },
  // Kars Kazı: kabarık gri-beyaz Kars kazı, kalın turuncu gaga, kanat uçları koyu çizgili; yorulunca tüyleri kabarır
  kars: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const flap = air ? Math.sin(t * 15) * 5 : mood === 'warn' ? Math.sin(t * 22) * 2.4 : 0
    const run = b.state === 'attack' && !air ? Math.sin(t * 24) * 1.6 : 0
    if (!air) feet(c, 3.4, '#f08a3a', run)
    // boyun duruşu: saldırıda öne uzanır, yorgunken büzülür
    const lunge = b.state === 'attack' && !air ? 4 : 0
    const hx = out ? 8 : 9 + lunge
    const hy = out ? -16 : -22 + lunge * 1.2
    // kuyruk
    poly(c, [-10, -9, -15, -13, -13, -8, -15.6, -6.4, -10.6, -5], '#b8bcc4', '#8a8e98')
    // gövde: yorgunken kabarık tüy yumağı
    if (out) puff(c, -1, -9, 9.6, 6.6, 11, 2.6, '#f4f2ec', '#c8c8cc')
    else ell(c, -1, -9, 10, 7, '#f4f2ec', '#c8c8cc')
    // kanat: gri, uçları koyu çizgili
    blob(
      c,
      () => {
        c.moveTo(4, -12)
        c.quadraticCurveTo(-4, -16 - flap, -13, -11 - flap * 1.2)
        c.quadraticCurveTo(-6, -4, 2.6, -6)
        c.closePath()
      },
      '#9aa0aa',
      shade('#6a707c'),
    )
    for (const k of [0, 1, 2]) stroke(c, [-11 + k * 3, -10.6 - flap * (1 - k * 0.3) + k, -8.6 + k * 3, -7.6 + k * 0.6], 0.5, '#4a505c', false)
    hair(c, [3, -12, -4, -15.2 - flap, -11.6, -11.2 - flap * 1.2], 0.45, 'rgba(255,255,255,0.55)')
    // göğüste kabarık tüy, karında serin gölge, sırtta parıltı
    if (!out) {
      dab(c, 1.4, -4, 7, 1.8, 'rgba(110,120,160,0.18)')
      for (const [x, y] of [[4.6, -8], [6.6, -10], [3, -5.6], [6.2, -6.4]] as const) hair(c, [x - 1.1, y - 0.4, x, y + 0.5, x + 1.1, y - 0.4], 0.4, '#c4c8d2')
      gloss(c, -1, -9, -4.6, -4.4, 2.6, 0.4)
    }
    // tüy uçları kabarınca dışarı fırlar
    if (out) for (const [x, y, a] of [[-9, -15, -2.2], [4, -15, -1], [-11, -4, 2.6], [8, -6, 0.4]] as const) fine(() => poly(c, [x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, x + Math.cos(a + 0.6) * 1.6, y + Math.sin(a + 0.6) * 1.6], '#f4f2ec'))
    // boyun
    stroke(c, [4, -12, hx - 2, hy + 6, hx, hy + 1], 4.4, '#f4f2ec')
    stroke(c, [hx - 1.6, hy + 4.6, hx - 0.6, hy + 2], 0.5, '#c8c8cc', false)
    // baş
    ell(c, hx, hy, 4, 3.6, '#f4f2ec', '#c8c8cc')
    gloss(c, hx, hy, -1.5, -2.2, 1.5, 0.45)
    hair(c, [hx - 3, hy + 1.4, hx - 2, hy + 2.6, hx - 0.6, hy + 3.2], 0.4, '#c4c8d2')
    // gaga: kalın, alnında topuz; tıslarken açılır
    const open = mad(mood) || mood === 'dizzy' ? 1 : 0
    fine(() => {
      poly(c, [hx + 2.6, hy + 0.6, hx + 7.6, hy + 1.2 + open * 2.6, hx + 2.6, hy + 2.6 + open], '#d8742a')
      if (mood === 'dizzy') stroke(c, [hx + 4, hy + 1.6, hx + 5.4, hy + 5.4 + Math.sin(t * 11) * 0.5], 1.3, TONGUE)
      else if (open) stroke(c, [hx + 3.4, hy + 1.6, hx + 6.6, hy + 2.2], 1, TONGUE, false)
    })
    poly(c, [hx + 2.4, hy - 1.8, hx + 8.6, hy + 0.2, hx + 2.6, hy + 1.2], '#f6962e', '#c05e1c')
    fine(() => ell(c, hx + 2.6, hy - 1.8, 1.2, 1, '#f6962e'))
    hair(c, [hx + 3.4, hy - 1.2, hx + 6.6, hy - 0.2], 0.4, 'rgba(255,236,190,0.8)')
    dab(c, hx + 5.8, hy - 0.4, 0.3, 0.25, '#7a3a12')
    eye(c, hx + 0.2, hy - 0.6, 1.9, mood, t)
    aura(c, mood, t, hx - 5, hy - 4, hx + 9, hy - 0.6)
  },
  // Nemrut Lav Taşı: köşeli bazalt kaya, çatlaklarından kor ışık; yorulunca soğuyup kararır, tüter
  bitlis: (c, b, mood, t) => {
    const out = beat(mood)
    const cool = out ? 1 : 0
    const air = b.y < b.floor - b.h - 2
    const roll = b.state === 'attack' && !air && b.move === 'hop' ? Math.sin(t * 12) * 0.08 : 0
    c.save()
    c.translate(0, -10)
    c.rotate(roll)
    // kor hale: kızgınken
    if (!cool) {
      const p = 0.5 + 0.5 * Math.sin(t * (mad(mood) ? 14 : 4))
      c.fillStyle = `rgba(255,120,40,${0.18 + p * 0.14})`
      c.beginPath()
      c.ellipse(0, 0, 14, 12.4, 0, 0, Math.PI * 2)
      c.fill()
    }
    poly(c, [-10.6, 9.6, -12, 1, -8.4, -7.6, -1.4, -10.6, 6.6, -9, 11.6, -2.6, 11.4, 6, 7, 10, -6, 10.4], cool ? '#3a3a42' : '#4a3a3a', cool ? '#24242a' : '#2a1e1e')
    // yontuk yüzler: ışığa bakan üst sol açık, alt sağ koyu (volkan camı gibi kırık)
    c.fillStyle = cool ? 'rgba(170,176,200,0.2)' : 'rgba(255,196,150,0.16)'
    c.beginPath()
    c.moveTo(-LIT * 8.4, -7.6)
    c.lineTo(-LIT * 1.4, -10.6)
    c.lineTo(LIT * 1.6, -5.4)
    c.lineTo(-LIT * 5.6, -2.4)
    c.closePath()
    c.fill()
    c.fillStyle = 'rgba(16,10,24,0.26)'
    c.beginPath()
    c.moveTo(LIT * 11.4, 6)
    c.lineTo(LIT * 7, 10)
    c.lineTo(LIT * 1, 10.2)
    c.lineTo(LIT * 5, 5)
    c.lineTo(LIT * 11.5, 0.6)
    c.closePath()
    c.fill()
    hair(c, [-LIT * 8.4, -7.6, -LIT * 1.4, -10.6, LIT * 6.6, -9], 0.45, cool ? 'rgba(220,224,240,0.5)' : 'rgba(255,214,170,0.5)')
    // yüzeyde gözenekler
    for (const [x, y] of [[-7, -3], [-4.6, 6.4], [6.6, 4.6], [8.4, -4], [-9, 4], [2.6, 8], [-2, -8.4], [9.4, 1.4]] as const) dab(c, x, y, 0.8, 0.6, cool ? '#2a2a30' : '#2e2222')
    // çatlaklar: kor ışık ya da soğumuş gri
    const crack = cool ? '#5a5a62' : '#ffb03a'
    const lines: number[][] = [
      [-8.4, -7.6, -6, -3.6, -7.6, 0.4, -5, 4],
      [6.6, -9, 4.6, -6, 6, -3],
      [11.4, 6, 7.4, 4.4, 5.6, 7.6],
      [-6, 10.4, -3.4, 7.4],
    ]
    const glow = 0.5 + 0.5 * Math.sin(t * (mad(mood) ? 12 : 3.4))
    for (const ln of lines) {
      if (!cool) {
        hair(c, ln, 3.2, `rgba(255,96,32,${(0.16 + glow * 0.16).toFixed(3)})`)
        stroke(c, ln, 1.9, '#ff6a2a', false)
      }
      stroke(c, ln, cool ? 0.6 : 0.8, crack, false)
    }
    // çatlaklardan kopan kıvılcımlar: kızgınken yükselir, söner
    if (!cool)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * (mad(mood) ? 1.5 : 0.7) + i * 0.27)
        const r = 0.7 * (1 - k)
        dab(c, -8 + i * 5.2 + Math.sin(t * 3 + i * 2) * 1.4, -7 - k * 11, r, r, i % 2 ? '#ffd84a' : '#ff8a2a')
      }
    // tepesinde kor alevcikler (öfkede)
    if (mad(mood)) {
      flame(c, -3, -10.2, 1.4, 4.4, t)
      flame(c, 3.4, -9.6, 1.2, 3.6, t + 0.6)
    }
    dab(c, -5, -6, 2.4, 1, cool ? 'rgba(200,200,220,0.25)' : 'rgba(255,190,140,0.3)')
    // yüz: kızgınken gözün çevresi kor
    if (!cool) {
      dab(c, -1.6, -1.6, 3.2, 3, '#ff8a3a')
      dab(c, 5, -1.6, 2.9, 2.8, '#ff8a3a')
    }
    eye(c, -1.6, -1.6, 2.4, mood, t, cool ? CREAM : INK)
    eye(c, 5, -1.6, 2.2, mood, t, cool ? CREAM : INK)
    if (out) {
      // soğumuş taştan tüten duman
      for (let i = 0; i < 2; i++) {
        const k = frac(t * 0.9 + i * 0.5)
        c.globalAlpha = (1 - k) * 0.7
        dab(c, -4 + i * 7 + Math.sin(t * 3 + i) * 1.2, -11 - k * 8, 1.4 + k * 1.6, 1.2 + k * 1.4, '#a8a8b0')
        c.globalAlpha = 1
      }
    }
    mouth(c, 1.8, 3.6, 2, mood, t, cool ? CREAM : '#ffd08a')
    aura(c, mood, t, -8, -8, 9.4, 0.4, -5.4)
    c.restore()
  },
  // Ağrı Kartopu: dev kartopu, tepesinde buz kristalleri, buzdan kalın kaşlar; yorulunca erir, damlar
  agri: (c, b, mood, t) => {
    const out = beat(mood)
    const roll = b.state === 'attack' && b.move === 'charge' ? (b.x / 13) * b.dir : 0
    // erirken altında birikan su
    if (out) {
      fine(() => ell(c, 0, -0.6, 14.6, 1.6, '#9adcf8', '#5ab4dc'))
    }
    c.save()
    c.translate(0, -12.4)
    c.rotate(roll)
    // buz kristalleri: tepede iki büyük, bir küçük (Ağrı'nın iki zirvesi gibi)
    const cr = (x: number, h: number, w: number, a: number) => {
      const tx = x + Math.sin(a) * h * 0.25
      poly(c, [x - w, -9.6, tx, -9.6 - h, x + w, -9.6], '#d4f0fc', '#8cc8e8')
      // kristalin sırtı ve ışık yüzü
      hair(c, [tx, -9.6 - h, x + LIT * w * 0.2, -9.6], 0.35, 'rgba(110,170,210,0.7)')
      hair(c, [tx - LIT * 0.5, -9.6 - h * 0.8, x - LIT * w * 0.6, -10.4], 0.4, 'rgba(255,255,255,0.85)')
    }
    cr(-3.6, 9, 2.6, -0.3)
    cr(4.6, 6.4, 2.2, 0.3)
    cr(0.8, 4.2, 1.4, 0)
    // gövde
    blob(
      c,
      () => {
        c.moveTo(-12.4, 1)
        c.bezierCurveTo(-13.4, -9, -6, -12.6, 0.6, -12.2)
        c.bezierCurveTo(8, -12.6, 13.6, -7, 12.6, 1.6)
        c.bezierCurveTo(12, 9.6, 6, 12.4, 0, 12.2)
        if (out) {
          // eriyen alt: dalgalı
          c.quadraticCurveTo(-3, 14, -5, 11.6)
          c.quadraticCurveTo(-8, 12.8, -10, 9)
        } else c.bezierCurveTo(-7, 12.6, -11.6, 8.6, -12.4, 1)
      },
      '#f6fbff',
      shade('#c0d6ec'),
    )
    // kar topakları ve buz parıltıları
    for (const [x, y, r] of [[-7, 5, 1.6], [6.4, 6.4, 1.2], [-9, -4, 1], [8.6, -2.4, 1.1]] as const) {
      c.strokeStyle = 'rgba(150,180,215,0.7)'
      c.lineWidth = 0.5
      c.beginPath()
      c.arc(x, y, r, 0.4, Math.PI - 0.4)
      c.stroke()
    }
    for (const [x, y] of [[-5.4, -8.4], [9.4, 4.4]] as const) {
      stroke(c, [x - 1.2, y, x + 1.2, y], 0.4, '#7ac0e8', false)
      stroke(c, [x, y - 1.2, x, y + 1.2], 0.4, '#7ac0e8', false)
    }
    // sıkıştırılmış kar: gölge yanında mavi derinlik, dipte serin bant, ışıkta parlayan tepe
    dab(c, LIT * 6.4, 5, 5.4, 6, 'rgba(120,160,220,0.16)')
    dab(c, LIT * 2, 9.4, 8, 2.4, 'rgba(110,140,210,0.18)')
    gloss(c, 0, 0, -5.6, -6.6, 3.6, 0.9)
    // kara saplanmış çalı dalı ve çakıl
    hair(c, [9, 6.4, 12.6, 4.6, 14.6, 5], 0.5, '#7a5a3e')
    hair(c, [12.6, 4.6, 13.4, 3], 0.4, '#7a5a3e')
    dab(c, -3.6, 9, 0.7, 0.5, '#8a8494')
    // kar pırıltısı: sırayla yanıp söner
    for (const [x, y, ph] of [[-9.4, 1, 0], [3.6, -9.4, 1.9], [7.4, 8, 3.7], [-2, 6.4, 5.2]]) {
      const tw = Math.sin(t * 3.4 + ph)
      if (tw > 0.2) {
        hair(c, [x - tw * 1.3, y, x + tw * 1.3, y], 0.35, '#ffffff')
        hair(c, [x, y - tw * 1.3, x, y + tw * 1.3], 0.35, '#ffffff')
      }
    }
    c.restore()
    if (roll) return
    // dibinde dökülmüş kar topakları
    if (!out)
      for (const [x, r] of [[-12.4, 1.5], [-10, 0.9], [11.6, 1.3], [13.6, 0.8]]) {
        dab(c, x + 0.3, -r * 0.7, r, r * 0.8, '#b4cce8')
        dab(c, x, -r * 0.9, r, r * 0.8, '#f6fbff')
      }
    // damlalar: erirken yanlardan süzülür
    if (out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 1.3 + i / 3)
        fine(() => ell(c, -9 + i * 8.4, -6 + k * 5 + i, 0.7, 1, '#9adcf8'))
      }
    // yüz
    eye(c, -2.6, -14.2, 2.6, mood, t)
    eye(c, 4.4, -14.2, 2.4, mood, t)
    // buzdan kaşlar: sakinken yukarıda, yorgunken sarkık; öfkede göz kendi çatık kaşını çizer
    const brow = (x: number, k: number) => {
      const tilt = out ? 1 : 0.35
      const y = out ? -18.4 : -19.8
      stroke(c, [x - 2, y - tilt * k, x + 2, y + tilt * k], 2, '#a8dcf4')
    }
    if (!mad(mood) && mood !== 'sleep') {
      brow(-2.6, -1)
      brow(4.4, 1)
    }
    dab(c, -7.6, -9.6, 1.6, 1, BLUSH)
    face(c, 1, -8.4, 2.6, mood, t, -10, -22)
  },
  // Galata Martısı: hırsız maskesi, gagasında susamlı simit; yorulunca simidi düşürür
  istanbul: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const flap = air ? Math.sin(t * 16) * 6 : Math.sin(t * 2.7) * 0.5
    const out = beat(mood)
    const droop = out ? 2.6 : 0
    // kuyruk: üç tüy, ortadaki koyu
    for (const k of [0, 1, 2]) poly(c, [-8, -10 + k * 1.2, -17.4 + k * 0.9, -13.6 + k * 2.6 + droop - flap * 0.3, -15.6 + k * 0.9, -10.6 + k * 2.4 + droop, -8.6, -7.6 + k * 0.6], k === 1 ? '#5e6878' : '#8e98a8', '#4a5262')
    if (!air) {
      hair(c, [-2.4, -3.6, -3, -1.4], 0.9, '#d8942a')
      hair(c, [3.2, -3.6, 3, -1.4], 0.9, '#d8942a')
    }
    ell(c, 0, -9, 10.5, 7.5, '#f6f4ee', '#c8ccd4')
    // karın altında serin gölge, göğüste kabarık tüy
    dab(c, 2.4, -4.4, 6.6, 2, 'rgba(110,120,160,0.2)')
    for (const [x, y] of [[4.6, -7.4], [6.8, -9.2], [2.6, -5.4]]) hair(c, [x - 1.2, y - 0.4, x, y + 0.5, x + 1.2, y - 0.4], 0.4, '#c4c8d2')
    gloss(c, 0, -9, -4.4, -4, 3.4, 0.5)
    // kanat: gri örtü, tüy çizgileri, kara uç
    poly(c, [-3, -11, -12, -17 - flap * 1.2, -1, -6], '#a8b2c0', '#6e7888')
    fine(() => poly(c, [-12, -17 - flap * 1.2, -8.8, -15.4 - flap * 0.95, -9.4, -13 - flap * 0.82], '#3a4250'))
    hair(c, [-2.4, -8.6, -8.6, -13.2 - flap * 0.8], 0.4, '#7e8898')
    hair(c, [-1.6, -7.2, -6, -10.4 - flap * 0.5], 0.4, '#7e8898')
    hair(c, [-2.6, -11.2, -10.6, -16.2 - flap * 1.1], 0.5, 'rgba(255,255,255,0.65)')
    ell(c, 7, -14.6, 5.8, 5.4, '#f6f4ee', '#c8ccd4')
    gloss(c, 7, -14.6, -2.2, -3.2, 1.8, 0.45)
    // maske: kara bant, ensede uçuşan düğüm
    const fl = Math.sin(t * 9) * 0.9
    stroke(c, [1.8, -16.4, -2, -19 + fl], 1.2, INK, false)
    stroke(c, [1.8, -15.8, -2.4, -14.8 - fl], 1.2, INK, false)
    stroke(c, [3, -16.2, 11, -16.2], 4, INK, false)
    hair(c, [3.6, -17.4, 6, -17.5], 0.5, 'rgba(255,255,255,0.4)')
    if (out) simit(c, 16, -3.4, 2.8)
    else simit(c, 15.8, -9.4, 3)
    // gaga: saldırırken ve yorulunca açılır; ucu kıvrık, alt gagada kırmızı benek
    const open = out || mood === 'angry' ? 1 : 0
    fine(() => {
      poly(c, [11.6, -13.8, 16.2, -13 + open * 2, 11.6, -11.6 + open], '#d8942a')
      if (mood === 'dizzy') stroke(c, [12.8, -12.2, 14.2, -9.2 + Math.sin(t * 11) * 0.5], 1.3, TONGUE)
    })
    blob(
      c,
      () => {
        c.moveTo(11.4, -16.4)
        c.quadraticCurveTo(16, -16.2, 18.4, -14.4)
        c.quadraticCurveTo(18.6, -12.8, 17.4, -12.4)
        c.lineTo(11.4, -13)
      },
      '#f2b23a',
      shade('#c07e1c'),
    )
    dab(c, 14.6, -12.4 + open * 1.4, 0.6, 0.45, '#d83c36')
    hair(c, [12, -15.8, 15.6, -15.4], 0.4, 'rgba(255,244,200,0.8)')
    eye(c, 8.2, -16.2, 2.4, mood, t, CREAM)
    aura(c, mood, t, 3.4, -21, 18, -15)
    if (!air) feet(c, 3, '#f2b23a')
  },
  // Pişmaniye Yumağı: bulut gibi kabarık, tepesinde hediye kurdelesi ve fıstık serpintisi
  kocaeli: (c, b, mood, t) => {
    const roll = b.state === 'attack' ? (b.x / 11) * b.dir : 0
    c.save()
    c.translate(0, -11)
    c.rotate(roll)
    // tel tel uçuşan şeker: yorulunca sarkar
    const droop = beat(mood) ? 3 : 0
    for (const [x, k] of [[-9, -1], [9.6, 1]] as const) stroke(c, [x, -4, x + k * 3.4, -7 + droop, x + k * 3, -9.6 + droop * 1.8], 0.9, '#fbf6ea')
    blob(
      c,
      () => {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2
          c.arc(Math.cos(a) * 8.2, Math.sin(a) * 8.2, 4.4, a - 1.2, a + 1.2)
        }
      },
      '#fbf6ea',
      shade('#dccfb8'),
    )
    c.strokeStyle = 'rgba(190,170,140,0.7)'
    c.lineWidth = 0.5
    for (let i = 0; i < 5; i++) {
      c.beginPath()
      c.arc(0, 0, 3 + i * 1.6, i * 1.3, i * 1.3 + 1.6)
      c.stroke()
    }
    // tel tel çekilmiş şeker: kabarıkların içinde ince yaylar; ışık yanı ak, alt yanı serin
    c.strokeStyle = 'rgba(196,172,138,0.6)'
    c.lineWidth = 0.4
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2
      c.beginPath()
      c.arc(Math.cos(a) * 8.2, Math.sin(a) * 8.2, 2.9, a - 0.9, a + 0.5)
      c.stroke()
    }
    dab(c, -LIT * 3.4, -3.6, 5.8, 4.4, 'rgba(255,255,255,0.5)')
    dab(c, LIT * 2, 7.4, 8, 3, 'rgba(120,96,150,0.14)')
    // fıstık serpintisi: iri kırık + ince toz
    for (const [x, y] of [[-6, -8], [-1.6, -10.4], [3.4, -9.6], [-8.6, -3.6], [7.4, -6.4]]) {
      dab(c, x, y, 0.9, 0.6, '#7ab04a')
      dab(c, x - 0.25, y - 0.2, 0.4, 0.25, '#b4dc7a')
    }
    for (const [x, y] of [[-3.6, -6.4], [5.8, -9.8], [9.4, -3], [-9.6, 0.4], [1, -8]]) dab(c, x, y, 0.35, 0.3, '#8cbc56')
    // şeker pırıltısı: sırayla yanıp söner
    for (const [x, y, ph] of [[-8, 3.4, 0], [8.6, 1.4, 2.1], [-1, 8.6, 4.2]]) {
      const tw = 0.5 + 0.5 * Math.sin(t * 4 + ph)
      if (tw > 0.25) spark(c, x, y, 0.6 + tw * 0.9, 0, '#ffffff')
    }
    // kurdele: iki kanat, sarkan iki uç
    fine(() => {
      poly(c, [-3.4, -12, -6, -8.2, -4.4, -8, -2.8, -10.6], '#c82c3c')
      poly(c, [-2.6, -12, -1, -8.4, 0.4, -9, -1.6, -11.4], '#c82c3c')
      poly(c, [-3, -12.4, -8.4, -16.4, -8, -10.8], '#e23a4a', '#a8202e')
      poly(c, [-3, -12.4, 1.6, -17, 2.6, -11.4], '#e23a4a', '#a8202e')
      ell(c, -3, -12.4, 1.5, 1.5, '#f2586a')
    })
    c.restore()
    eye(c, 1, -13.4, 2.9, mood, t)
    eye(c, 8, -13.4, 2.6, mood, t)
    dab(c, -2.6, -9, 1.9, 1.2, BLUSH)
    dab(c, 10.6, -9.4, 1.5, 1.1, BLUSH)
    face(c, 4.6, -8, 2.3, mood, t, -6, -20)
    if (b.state !== 'attack') feet(c, 4, '#c9a05a')
  },
  // Truva Atı: tekerlekli tahta at; sırt kapağından miğferli bir asker gözetler, at dişlerini gösterir
  canakkale: (c, b, mood, t) => {
    const charge = b.state === 'attack' && b.move === 'charge'
    const spin = charge ? b.x / 4 : 0
    // sırt kapağı ve gözcü asker
    if (!charge) {
      const peek = beat(mood) ? 2.6 : mood === 'sleep' ? 3.4 : Math.sin(t * 2.4) * 0.5
      fine(() => {
        poly(c, [-1.4, -21, -0.6, -26.6, 0.4, -26.6, 0, -21], '#7e5228')
        poly(c, [-6.6, -24.6 + peek, -5.4, -28.6 + peek, -2.6, -27.4 + peek, -4.6, -24.8 + peek], '#d83c36')
        ell(c, -5, -22.6 + peek, 2.9, 2.7, '#d8ac4a', '#a87c2a')
      })
      c.fillStyle = INK
      c.fillRect(-6.4, -23.2 + peek, 3.6, 1.3)
      dab(c, -5.6, -22.6 + peek, 0.4, 0.4, '#ffffff')
      dab(c, -3.8, -22.6 + peek, 0.4, 0.4, '#ffffff')
    }
    // tekerlekli tabla
    poly(c, [-13, -4.6, 13, -4.6, 13, -2.6, -13, -2.6], '#7a5234', '#523420')
    for (const wx of [-9, 9]) {
      ell(c, wx, -2.6, 2.8, 2.8, '#a8763e', '#6e4622')
      stroke(c, [wx + Math.cos(spin) * 2, -2.6 + Math.sin(spin) * 2, wx - Math.cos(spin) * 2, -2.6 - Math.sin(spin) * 2], 0.6, '#523420', false)
    }
    // bacaklar
    for (const lx of [-8, -4, 4, 8]) poly(c, [lx - 1.3, -13, lx + 1.3, -13, lx + 1.1, -4.6, lx - 1.1, -4.6], lx < 0 ? '#9a6a3a' : '#b8804a', '#6e4622')
    // gövde: kalas kalas, çivili, yamalı
    poly(c, [-11, -21, 9, -21, 10, -12.4, -11, -12.4], '#b8804a', '#7e5228')
    for (const px of [-6, -1, 4]) stroke(c, [px, -20.6, px, -12.8], 0.6, '#6e4622', false)
    for (const px of [-8.6, -3.4, 1.6, 6.6]) {
      dab(c, px, -19.4, 0.45, 0.45, '#4a2e1a')
      dab(c, px, -14, 0.45, 0.45, '#4a2e1a')
    }
    fine(() => poly(c, [-9.6, -18, -6.4, -17.4, -6.8, -15.2, -10, -15.6], '#d8a468'))
    // karnındaki kapak: atarken açılır
    if (b.state === 'warn' && b.move === 'throw') poly(c, [-3, -17, 3, -17, 3, -12.6, -3, -12.6], '#3a2416')
    // kuyruk, boyun, baş
    stroke(c, [-11, -19, -14.6, -15, -13.6, -11], 1.6, '#6e4622')
    poly(c, [4, -21, 9.4, -21, 12.6, -29, 8, -30], '#b8804a', '#7e5228')
    poly(c, [7.6, -31.4, 12.4, -32.4, 18.4, -27.6, 17.2, -23.8, 11, -25.6], '#c08a52', '#7e5228')
    poly(c, [8, -31.4, 9.4, -35, 10.8, -31.6], '#b8804a')
    // yele
    for (let i = 0; i < 4; i++) poly(c, [5 + i * 1.3, -22.6 - i * 2.2, 3.2 + i * 1.3, -24.4 - i * 2.2, 5.6 + i * 1.3, -25 - i * 2.2], '#6e4622')
    // dizgin
    stroke(c, [15, -29.6, 14, -24.6], 0.8, '#d83c36', false)
    stroke(c, [14, -24.8, 9.6, -22.4], 0.6, '#d83c36', false)
    dab(c, 17.2, -27.4, 0.5, 0.5, INK)
    eye(c, 12, -29.2, 2, mood, t)
    if (mood === 'calm') {
      // at dişleri
      fine(() => poly(c, [14.4, -25.2, 17, -24.6, 16.8, -22.8, 14.6, -23.4], '#fffaf0'))
      stroke(c, [15.7, -24.9, 15.6, -23.1], 0.35, INK, false)
    } else mouth(c, 15.4, -24.6, 1.5, mood, t)
    aura(c, mood, t, 6, -33.4, 18.8, -27.8)
  },
  // Dicle Karpuzu: çizgili yeşil kabuk, karpuz dilimi gülüşü, festival birincilik rozeti; yorulunca çatlar
  diyarbakir: (c, b, mood, t) => {
    const roll = b.state === 'attack' && b.move === 'charge' ? (b.x / 12) * b.dir : 0
    const air = b.y < b.floor - b.h - 2
    if (!air && !roll) feet(c, 4.4, '#245a26')
    c.save()
    c.translate(0, -12)
    c.rotate(roll)
    // sap, kıvrık sülük, yaprak
    stroke(c, [0, -11.2, 0.8, -14.6], 1.3, '#6a4a2e')
    stroke(c, [0.8, -14.4, -3, -16, -5.4, -14.4, -4, -12.8, -2.8, -13.8], 0.7, '#4e9a3a')
    fine(() => poly(c, [1, -14.2, 5.4, -17.6, 7.6, -14.4, 4.4, -12.8], '#5aa03e', '#3a7028'))
    ell(c, 0, 0, 12.4, 11.4, '#3a8a3c', '#246028')
    c.save()
    c.beginPath()
    c.ellipse(0, 0, 12.4, 11.4, 0, 0, Math.PI * 2)
    c.clip()
    // kabuk: tırtıklı koyu şeritler, aralarında açık damar, dipte toprağa değen sarı leke
    c.lineJoin = 'round'
    c.strokeStyle = '#1e4e22'
    c.lineWidth = 1.7
    c.beginPath()
    for (const sx of [-8, -3.4, 1.4, 6.4]) {
      for (let i = 0; i <= 12; i++) {
        const y = -12 + i * 2
        const x = sx + Math.sin((y / 12) * 2.2) * -1.5 + (i % 2 ? 0.75 : -0.75)
        if (i) c.lineTo(x, y)
        else c.moveTo(x, y)
      }
    }
    c.stroke()
    c.strokeStyle = 'rgba(120,196,104,0.5)'
    c.lineWidth = 0.5
    c.beginPath()
    for (const sx of [-5.7, -1, 3.9]) {
      c.moveTo(sx, -11)
      c.bezierCurveTo(sx - 2.2, -5, sx + 2.2, 5, sx, 11)
    }
    c.stroke()
    dab(c, 2.4, 10, 6.4, 2.6, 'rgba(236,224,130,0.42)')
    gloss(c, 0, 0, -5.6, -6.4, 3.6, 0.42)
    c.restore()
    // birincilik rozeti
    fine(() => {
      poly(c, [-9, 4.6, -10, 9, -8.2, 7.8, -7, 9.4, -7, 4.6], '#3a7ac8')
      ell(c, -8, 3.6, 2.5, 2.5, '#f2c14e', '#b8862a')
    })
    dab(c, -8, 3.6, 1, 1, '#d83c36')
    if (beat(mood)) fine(() => poly(c, [-7.6, -7.4, -3.4, -10.4, -0.4, -7.8, 3.6, -10.6, 7.6, -7, 3.6, -5.4, 0, -6.6, -4, -4.8], '#e24a48', '#b8302e'))
    c.restore()
    if (roll) return
    eye(c, 0, -14, 2.9, mood, t)
    eye(c, 7.2, -14, 2.6, mood, t)
    if (mood === 'calm' || mood === 'angry') {
      // karpuz dilimi ağız: çekirdekler diş gibi
      const w = mood === 'angry' ? 4.6 : 3.8
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(3.6 - w, -9.6)
            c.lineTo(3.6 + w, -9.6)
            c.quadraticCurveTo(3.6, -9.6 + w * 1.7, 3.6 - w, -9.6)
          },
          '#f0504e',
        ),
      )
      stroke(c, [3.6 - w + 0.5, -9.4, 3.6 + w - 0.5, -9.4], 0.7, '#f8f4e0', false)
      for (const sx of [-1.6, 0, 1.6]) dab(c, 3.6 + sx, -7.8 + Math.abs(sx) * 0.1, 0.42, 0.62, INK)
      aura(c, mood, t, -6, -22, 9, -11, -2)
    } else face(c, 3.6, -8.4, 2.8, mood, t, -6, -22)
  },
  // Diyojen'in Fıçısı: çemberli fıçı, içinden bakan gözler, sarkan ak sakal, başında kapak, elinde fener
  sinop: (c, b, mood, t) => {
    const roll = b.state === 'attack' && b.move === 'charge' ? (b.x / 11) * b.dir : 0
    const air = b.y < b.floor - b.h - 2
    if (!air && !roll) feet(c, 4.6, '#e0a880')
    c.save()
    c.translate(0, -12)
    c.rotate(roll)
    // musluk
    stroke(c, [-11, 3.4, -14, 3.4, -14, 5], 1.3, '#c8a24a')
    blob(
      c,
      () => {
        c.moveTo(-8.6, -10.6)
        c.lineTo(8.6, -10.6)
        c.quadraticCurveTo(13.4, 0, 8.6, 10.6)
        c.lineTo(-8.6, 10.6)
        c.quadraticCurveTo(-13.4, 0, -8.6, -10.6)
      },
      '#a8703a',
      shade('#74481e'),
    )
    for (const px of [-4.6, 0, 4.6]) stroke(c, [px, -10.2, px * 1.3, 0, px, 10.2], 0.6, '#74481e', false)
    for (const hy of [-6.6, 6.6]) stroke(c, [-10.6, hy, 10.6, hy], 1.6, '#8a8e98')
    // fıçının ağzı: karanlık, içinden gözler
    ell(c, 2.6, -0.6, 6.4, 5.2, '#2a1a12')
    c.restore()
    if (roll) return
    // musluktan damla
    const dk = (t * 0.9) % 1
    c.globalAlpha *= 1 - dk
    dab(c, -14, -5.8 + dk * 5, 0.7, 0.9, '#9adcf8')
    c.globalAlpha /= 1 - dk
    // başında kapak: bere gibi
    ell(c, -1.6, -23.4, 6.6, 1.9, '#c08a52', '#8a5a2e', -0.14)
    dab(c, -1.8, -24.2, 0.8, 0.5, '#74481e')
    // sakal
    const sway = Math.sin(t * 3) * 0.7
    blob(
      c,
      () => {
        c.moveTo(-2.4, -10)
        c.quadraticCurveTo(-1.6, -5, 2.6 + sway, -1.6)
        c.quadraticCurveTo(7, -5, 7.8, -10)
        c.quadraticCurveTo(2.6, -12.4, -2.4, -10)
      },
      '#f2eee4',
      shade('#c8c0b2'),
    )
    stroke(c, [1, -6.6, 2.4 + sway * 0.5, -4], 0.4, '#a8a092', false)
    stroke(c, [4.4, -6.8, 3.6 + sway * 0.5, -4.4], 0.4, '#a8a092', false)
    eye(c, 0.4, -13.6, 2.3, mood, t, CREAM)
    eye(c, 5.4, -13.6, 2.1, mood, t, CREAM)
    mouth(c, 2.8, -8.8, 1.7, mood, t)
    aura(c, mood, t, -7, -26, 9.4, -11.4)
    // fener: yorulunca söner ve sarkar
    const off = beat(mood) || mood === 'sleep'
    const fy = off ? 5 : 0
    stroke(c, [9.6, -9, 13.4, -12.6 + fy], 1.2, '#e0a880')
    fine(() => {
      poly(c, [12.2, -17.4 + fy, 15.8, -17.4 + fy, 15.8, -12.2 + fy, 12.2, -12.2 + fy], '#3a3440')
      ell(c, 14, -14.8 + fy, 1.3, 1.8, off ? '#5a5462' : Math.sin(t * 6) > 0 ? '#ffd36a' : '#f2b84a')
    })
    stroke(c, [13, -17.6 + fy, 14, -19.2 + fy, 15, -17.6 + fy], 0.5, INK, false)
  },
  // Kırkpınar Davulu: yağlı pehlivan; palabıyık, kara kispet, elinde tokmak. Toslarken teker gibi döner
  edirne: (c, b, mood, t) => {
    const roll = b.state === 'attack' && b.move === 'charge' ? (b.x / 11.5) * b.dir : 0
    const air = b.y < b.floor - b.h - 2
    if (!air && !roll) {
      // kispet paçaları
      stroke(c, [-4.6, -4, -4.6, -1.6], 3.2, '#2a2228')
      stroke(c, [4.6, -4, 4.6, -1.6], 3.2, '#2a2228')
      feet(c, 4.6, '#e0a880')
    }
    c.save()
    c.translate(0, -12.4)
    c.rotate(roll)
    // omuz askısı: kasnağın tepesinde halka
    stroke(c, [-5, -10.6, -2.4, -14.4, 2.4, -14.4, 5, -10.6], 1, '#f2e2c0')
    ell(c, 0, 0, 11.8, 11.8, '#c8302a', '#8e1c1a')
    // kasnak: iki sarı çember arasında zikzak gergi ipi
    c.strokeStyle = '#f2c14e'
    c.lineWidth = 0.45
    c.beginPath()
    c.arc(0, 0, 11.1, 0, Math.PI * 2)
    c.stroke()
    ell(c, 0, 0, 9, 9, '#f2e2c0', '#d4c098')
    c.strokeStyle = '#f6d67a'
    c.lineWidth = 0.55
    c.lineJoin = 'round'
    c.beginPath()
    for (let i = 0; i <= 20; i++) {
      const a = (i * Math.PI) / 10
      const r = i % 2 ? 11 : 9.2
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    c.stroke()
    // deri: ortası açık, tokmağın vurduğu yer aşınmış; kenarında ince dikiş
    dab(c, -LIT * 1.4, -1.6, 6, 5.6, 'rgba(255,250,236,0.4)')
    dab(c, 3, 3.4, 3.4, 2.8, 'rgba(150,104,70,0.2)')
    c.strokeStyle = 'rgba(150,110,70,0.5)'
    c.lineWidth = 0.35
    c.setLineDash([0.9, 0.9])
    c.beginPath()
    c.arc(0, 0, 8, 0, Math.PI * 2)
    c.stroke()
    c.setLineDash([])
    // zeytinyağı parıltısı
    gloss(c, 0, 0, -5.6, -5, 2.6, 0.7)
    c.restore()
    if (roll) return
    eye(c, -1.8, -15.4, 2.6, mood, t)
    eye(c, 4.8, -15.4, 2.4, mood, t)
    dab(c, -5.6, -11.6, 1.5, 1, BLUSH)
    dab(c, 8, -11.6, 1.3, 1, BLUSH)
    mouth(c, 1.5, -8.4, 2, mood, t)
    // palabıyık: yorulunca sarkar
    const tip = beat(mood) ? 2.6 : -1.6 + (b.state === 'warn' ? Math.sin(t * 30) * 0.5 : 0)
    stroke(c, [1.5, -11.2, -2.4, -10, -5.4, -10.6, -6.6, -11 + tip], 2, INK, false)
    stroke(c, [1.5, -11.2, 5.4, -10, 8.4, -10.6, 9.6, -11 + tip], 2, INK, false)
    aura(c, mood, t, -7, -23, 5.6, -12.6, -2.6)
    // tokmak ve ince çubuk: yorulunca yere düşer
    if (beat(mood)) {
      stroke(c, [11, -1.4, 17, -1.8], 1.1, '#8a5a34')
      ell(c, 18, -1.9, 1.9, 1.9, '#6a3a24')
      hair(c, [-17, -0.9, -10.4, -0.7], 0.6, '#c8a070')
    } else {
      const sw = b.state === 'warn' ? Math.sin(t * 22) * 2.4 : Math.sin(t * 2.7) * 0.5
      stroke(c, [10, -11, 14.6, -18 + sw], 1.1, '#8a5a34')
      ell(c, 15.2, -19.4 + sw, 2.2, 2.2, '#6a3a24', '#3e1e12')
      dab(c, 14.6, -20.2 + sw, 0.7, 0.5, 'rgba(255,220,180,0.6)')
      hair(c, [-10.4, -9.6, -15, -15.4 - sw * 0.7], 0.6, '#c8a070')
    }
  },
  // Karagöz'ün Gölgesi: perde ışığı halesi, oynatma çubukları, koca sakal, yuvarlak kavuk
  bursa: (c, b, mood, t) => {
    const sway = Math.sin(t * 5) * 0.8
    const air = b.y < b.floor - b.h - 2
    const dark = '#3a2a52'
    // perde ışığı: yorulunca kısılır
    dab(c, 0.6, -16, 15, 18, 'rgba(255,232,160,0.22)')
    if (!beat(mood) && mood !== 'sleep') dab(c, 0.6, -17, 10.4, 13, `rgba(255,244,200,${0.26 + Math.sin(t * 7) * 0.05})`)
    // oynatma çubukları
    stroke(c, [-1, -14, -13.6, -1], 0.7, '#c9a05a')
    stroke(c, [13.6, -17.6 + sway * 3, 16.6, -2], 0.7, '#c9a05a')
    // bacaklar: mafsallı deri parçaları
    stroke(c, [-3, -9, -4 - (air ? 2 : 0), -4.6, -3.4, -0.8], 2.4, dark)
    stroke(c, [3, -9, 4.4 + (air ? 2 : 0), -4.6, 4, -0.8], 2.4, dark)
    dab(c, -4 - (air ? 2 : 0), -4.6, 0.5, 0.5, '#f2c14e')
    dab(c, 4.4 + (air ? 2 : 0), -4.6, 0.5, 0.5, '#f2c14e')
    // gövde: çiçekli cepken, kuşak
    poly(c, [-6.4, -19, 6.4, -19, 7.4, -8, -7.4, -8], '#5a3a86', dark)
    for (const [x, y] of [[-3.6, -15.4], [-0.4, -12.6], [-4, -11.4]]) ell(c, x, y, 1.1, 1.1, '#f2c14e')
    stroke(c, [-7, -9, 7, -9], 1.6, '#c8302a')
    // kol: işaret ederken sallanır
    stroke(c, [5.4, -17, 10.6, -14 + sway * 2, 13.6, -17.6 + sway * 3], 1.9, dark)
    // baş, sakal, kavuk
    ell(c, 1.4, -23.6, 6.4, 5.8, '#7a5aaa', dark)
    blob(
      c,
      () => {
        c.moveTo(-2.6, -19.6)
        c.quadraticCurveTo(3, -10.6 + sway, 8.4, -20)
        c.quadraticCurveTo(3, -17, -2.6, -19.6)
      },
      INK,
    )
    blob(
      c,
      () => {
        c.moveTo(-4.6, -27.4)
        c.bezierCurveTo(-6, -36.4, 8, -36.4, 7.4, -27.4)
        c.closePath()
      },
      '#c8302a',
      shade('#8e1c1a'),
    )
    stroke(c, [-4.8, -27.4, 7.6, -27.4], 1.3, '#f2c14e')
    eye(c, 4.2, -24.6, 2.3, mood, t)
    mouth(c, 4.6, -20.8, 1.7, mood, t)
    aura(c, mood, t, -4, -30, 8.6, -22.6)
  },
  // Aspendos Maskesi: taş tiyatro maskesi; sakinken komedi güler, saldırırken trajedi somurtur, bağları uçuşur
  antalya: (c, b, mood, t) => {
    const bob = b.state === 'tired' || b.state === 'down' ? 0 : Math.sin(t * 4) * 1.2
    c.save()
    c.translate(0, bob)
    // maske bağları
    const fl = Math.sin(t * 6) * 1.4
    stroke(c, [-10.4, -17, -14, -12 + fl, -12.6, -6.6 - fl], 1.3, '#c8302a')
    stroke(c, [10.4, -17, 14, -12 - fl, 12.6, -6.6 + fl], 1.3, '#c8302a')
    blob(
      c,
      () => {
        c.moveTo(-10.6, -20)
        c.bezierCurveTo(-11.6, -27, 11.6, -27, 10.6, -20)
        c.bezierCurveTo(11.4, -9, 5.6, -1, 0, -1)
        c.bezierCurveTo(-5.6, -1, -11.4, -9, -10.6, -20)
      },
      '#eadcc0',
      shade('#c2b08c'),
    )
    // mermer: alında ışık, çenede ve gölge yanağında serinlik, ince damarlar, kenarda kopmuş bir parça
    dab(c, -LIT * 3, -21.6, 5.6, 2.6, 'rgba(255,252,240,0.4)')
    dab(c, LIT * 5.4, -9, 4, 6, 'rgba(120,100,140,0.14)')
    dab(c, 0, -3.4, 4.6, 1.8, 'rgba(120,100,140,0.16)')
    hair(c, [-9, -13, -6.6, -11.6, -7.4, -8.6, -5, -6.4], 0.35, 'rgba(150,134,110,0.6)')
    hair(c, [3.4, -24.6, 5, -22.6, 4.4, -21], 0.35, 'rgba(150,134,110,0.6)')
    fine(() => poly(c, [-10.9, -15.4, -9.2, -14.2, -10.6, -12.6], '#b8a684'))
    // oyma göz çukurları ve kaş kemeri
    dab(c, -4.4, -16, 3.9, 3.7, 'rgba(120,96,70,0.28)')
    dab(c, 4.4, -16, 3.9, 3.7, 'rgba(120,96,70,0.28)')
    hair(c, [-8, -20.4, -4.4, -21.6, -1.2, -20.2], 0.5, '#a89878')
    hair(c, [1.2, -20.2, 4.4, -21.6, 8, -20.4], 0.5, '#a89878')
    // defne çelengi: damarlı yapraklar, aralarında altın yemiş
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.1 + i * 0.133)
      const lx = Math.cos(a) * 10.4
      const ly = -19 + Math.sin(a) * 6.6
      ell(c, lx, ly, 2.6, 1.2, i % 2 ? '#4e8a3a' : '#6aa84a', '#356428', a + 1.2)
      hair(c, [lx - Math.cos(a + 1.2) * 1.8, ly - Math.sin(a + 1.2) * 1.8, lx + Math.cos(a + 1.2) * 1.8, ly + Math.sin(a + 1.2) * 1.8], 0.3, 'rgba(210,236,160,0.7)')
    }
    for (const i of [1.5, 3.5, 5.5]) {
      const a = Math.PI * (1.1 + i * 0.133)
      dab(c, Math.cos(a) * 9.4, -18.4 + Math.sin(a) * 6.2, 0.8, 0.8, '#b8862a')
      dab(c, Math.cos(a) * 9.4 - 0.2, -18.6 + Math.sin(a) * 6.2, 0.4, 0.4, '#f6d67a')
    }
    eye(c, -4.4, -16, 2.8, mood, t)
    eye(c, 4.4, -16, 2.8, mood, t)
    // oyma burun (gölge yanı koyu), yanak çatlağı
    stroke(c, [0, -14, -0.8, -11.4, 0.8, -11.2], 0.6, '#8a7a5e', false)
    dab(c, LIT * 0.9, -12.4, 0.8, 1.5, 'rgba(120,96,70,0.3)')
    stroke(c, [7, -12, 8.4, -9.4, 7.4, -7], 0.6, '#8a7a5e', false)
    hair(c, [8.4, -9.4, 9.6, -9], 0.35, '#8a7a5e')
    if (mood === 'calm') {
      // komedi: kulaktan kulağa gülüş
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(-5.6, -9.4)
            c.quadraticCurveTo(0, -7.6, 5.6, -9.4)
            c.quadraticCurveTo(0, -1.6, -5.6, -9.4)
          },
          '#3a2a22',
        ),
      )
      dab(c, 0, -5.2, 2, 0.9, TONGUE)
    } else if (mad(mood)) {
      // trajedi: sarkık ağız, bir damla gözyaşı
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(-5.4, -4.4)
            c.quadraticCurveTo(0, -6.6, 5.4, -4.4)
            c.quadraticCurveTo(0, -12.6, -5.4, -4.4)
          },
          '#3a2a22',
        ),
      )
      fine(() => poly(c, [-7.4, -12.6, -6.4, -10.2, -7.4, -9.2, -8.4, -10.2], '#9adcf8'))
    } else mouth(c, 0, -7, 3, mood, t)
    aura(c, mood, t, -8.4, -26.6, 2.6, -11.6, -2.6)
    c.restore()
  },
  // Göbeklitepe Dikilitaşı: T biçimli kireçtaşı, kabartma kollar ve tilki; tepesinde bir kelaynak tüner
  sanliurfa: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const lean = b.state === 'warn' ? Math.sin(t * 28) * 0.03 : 0
    c.save()
    c.rotate(lean)
    if (!air) poly(c, [-6.6, -2.4, 6.6, -2.4, 7.6, 0, -7.6, 0], '#a88a5e', '#7e6440')
    poly(c, [-5, -21, 5, -21, 5.6, -2, -5.6, -2], '#d8b888', '#b09060')
    poly(c, [-10.6, -28, 10.6, -28, 10, -20.6, -10, -20.6], '#e4c898', '#b09060')
    // kabartma kollar: önde kavuşan eller
    stroke(c, [-4.4, -14.4, -4, -9, 0.6, -7.6], 0.8, '#8a6a44', false)
    stroke(c, [4.4, -14.4, 4, -9, -0.6, -7.6], 0.8, '#8a6a44', false)
    // tilki kabartması
    stroke(c, [-2, -4.2, 1.6, -5, 3, -3.4], 0.7, '#8a6a44', false)
    stroke(c, [1.6, -5, 2.6, -6.2], 0.7, '#8a6a44', false)
    // başlığın gövdeye düşen gölgesi, taşın katmanları, ışık yanında yontu pahı
    c.fillStyle = 'rgba(70,44,70,0.22)'
    c.fillRect(-5, -20.6, 10, 1.7)
    for (const y of [-16.4, -11, -6.2]) hair(c, [-5, y, -1.6, y + 0.3, 2, y - 0.2, 5.2, y + 0.2], 0.3, 'rgba(150,116,72,0.45)')
    hair(c, [-LIT * 4.5, -20, -LIT * 5, -2.6], 0.5, 'rgba(255,240,206,0.55)')
    hair(c, [-10, -27.5, 10, -27.5], 0.5, 'rgba(255,244,214,0.6)')
    // kemer ve tokası, yılan kabartması, başlıkta küçük çukurlar
    hair(c, [-5.2, -6.6, 5.2, -6.6], 1.1, 'rgba(138,106,68,0.55)')
    hair(c, [-1, -7.1, -1, -6.1, 1, -6.1, 1, -7.1], 0.35, '#6e5030')
    hair(c, [3.6, -18.6, 2.8, -17.4, 3.8, -16.2, 3, -15, 3.8, -13.8], 0.5, '#8a6a44')
    dab(c, 3.5, -19.2, 0.6, 0.5, '#8a6a44')
    for (const [x, y] of [[-8.6, -26], [9, -22.4], [-9.2, -23.4], [7.6, -26.6]]) dab(c, x, y, 0.35, 0.3, 'rgba(120,90,56,0.6)')
    // çatlak ve yosun, dipte ot
    stroke(c, [8.6, -27.6, 7.4, -25.4, 8.6, -23.6], 0.5, '#8a6a44', false)
    dab(c, -8.6, -21.4, 1.6, 0.8, '#7a9a4a')
    dab(c, -7.6, -21.1, 0.7, 0.4, '#a4c468')
    dab(c, 4.4, -2.8, 1.5, 0.7, '#7a9a4a')
    if (!air) {
      for (const [x, k] of [[-7.4, -1], [-6.2, 0.4], [7, 1]] as const) hair(c, [x, -0.4, x + k * 0.8, -3.2], 0.4, '#7a9a4a')
      dab(c, 9.4, -0.7, 1.1, 0.7, '#b89a6e')
    }
    eye(c, -3.4, -24.2, 2.5, mood, t)
    eye(c, 4, -24.2, 2.5, mood, t)
    mouth(c, 0.4, -17.4, 2.3, mood, t)
    aura(c, mood, t, 9, -30.4, 3.6, -19.6, -2.8)
    // kelaynak: işarette ve havada pırr diye kalkar
    const up = b.state === 'warn' || air
    const by = up ? -5 - Math.abs(Math.sin(t * 9)) * 2.4 : beat(mood) ? 0.6 : 0
    const wing = up ? Math.sin(t * 30) * 2.6 : 0
    fine(() => {
      if (!up) {
        stroke(c, [-7.4, -30 + by, -7.4, -28], 0.5, '#d86a5a', false)
        stroke(c, [-5.6, -30 + by, -5.6, -28], 0.5, '#d86a5a', false)
      }
      ell(c, -6.6, -31.6 + by, 3.2, 2.3, '#2a2a36', '#14141c')
      if (up) poly(c, [-8.6, -32 + by, -7, -36.6 + by - wing, -4.6, -32 + by], '#3a3a4a')
      stroke(c, [-9.4, -34.4 + by, -11, -35.6 + by], 0.6, '#2a2a36', false)
      stroke(c, [-9.6, -33.4 + by, -11.6, -33.6 + by], 0.6, '#2a2a36', false)
      ell(c, -3.6, -34 + by, 1.6, 1.5, '#e0685a')
      stroke(c, [-2.4, -34 + by, 0.4, -33.4 + by, 1.4, -31.6 + by], 0.7, '#d84a3a')
    })
    dab(c, -3.3, -34.3 + by, 0.4, 0.4, INK)
    c.restore()
  },
  // Van Gölü Canavarı: turkuaz yılan boyun; kafasında Van kahvaltısı tabağı, sırtında ince belli çay bardağı
  van: (c, _b, mood, t) => {
    const w = Math.sin(t * 5) * 1.2
    const out = beat(mood)
    // kuyruk ve kamburlar
    stroke(c, [-13, -2, -15.6, -7 + w, -12.6, -10.6], 2.6, '#2e8a9a')
    ell(c, -7, -6, 6.6, 6, '#3aa0b0', '#2a7a8a')
    ell(c, 2, -7.4, 8, 7.4, '#3aa0b0', '#2a7a8a')
    for (const fx of [-2.6, 2.4]) poly(c, [fx - 1.8, -13.6, fx + 0.4, -18 - Math.abs(w), fx + 2.4, -13.4], '#f08a5a', '#c8643a')
    ell(c, 2, -3.6, 6, 2.6, '#c8ecf0')
    // ıslak deri: sırtta parıltı, böğürde koyu benekler, karında boğum çizgileri
    gloss(c, 2, -7.4, -4.2, -4.6, 2.4, 0.5)
    gloss(c, -7, -6, -3, -3.6, 1.6, 0.4)
    for (const [x, y, r] of [[6.4, -9.6, 1], [4.6, -12.4, 0.7], [-9.4, -6.6, 0.8], [-5, -9.6, 0.6], [7.6, -6.4, 0.6]] as const) dab(c, x, y, r, r * 0.75, 'rgba(30,96,112,0.45)')
    for (const x of [-1, 1.6, 4.2]) hair(c, [x, -5.4, x + 0.4, -2], 0.3, 'rgba(90,160,176,0.6)')
    // çay: tabağı, bardağı, buğusu
    fine(() => {
      ell(c, -8.4, -11.8, 3.2, 0.9, '#f8f6f0')
      blob(
        c,
        () => {
          c.moveTo(-10.2, -17.4)
          c.lineTo(-6.6, -17.4)
          c.quadraticCurveTo(-8.2, -15, -6.8, -12.4)
          c.lineTo(-10, -12.4)
          c.quadraticCurveTo(-8.6, -15, -10.2, -17.4)
        },
        '#b8402a',
      )
    })
    stroke(c, [-10, -17.4, -6.8, -17.4], 0.5, '#f8f6f0', false)
    gloss(c, -8.4, -15, -0.7, -0.6, 0.6, 0.7)
    if (!out) {
      c.strokeStyle = 'rgba(255,255,255,0.6)'
      c.lineWidth = 0.6
      c.beginPath()
      c.moveTo(-8.4, -18.6)
      c.quadraticCurveTo(-8.4 + Math.sin(t * 4) * 1.6, -20.6, -8.4, -22.6)
      c.stroke()
    }
    // boyun ve baş
    blob(
      c,
      () => {
        c.moveTo(4, -12)
        c.bezierCurveTo(5, -20, 7 + w, -22, 8.6 + w, -23)
        c.lineTo(12.6 + w, -19.6)
        c.bezierCurveTo(10, -17, 10, -12, 9.4, -8)
        c.closePath()
      },
      '#3aa0b0',
      shade('#2a7a8a'),
    )
    for (const [x, y] of [[6.4, -16], [6.8, -13], [6.6, -10]] as const) hair(c, [x, y, x + 2.6, y + 0.6], 0.3, 'rgba(30,96,112,0.5)')
    ell(c, 11.6 + w, -22.6, 5.6, 4.2, '#44b4c4', '#2a7a8a')
    gloss(c, 11.6 + w, -22.6, -2.4, -2.8, 1.6, 0.5)
    dab(c, 15.6 + w, -23.6, 0.45, 0.45, '#1e5a68')
    eye(c, 10.4 + w, -24, 2.4, mood, t)
    mouth(c, 13.8 + w, -20.4, 1.7, mood, t)
    if (mood === 'calm') fine(() => poly(c, [12.4 + w, -20.4, 13.2 + w, -18.4, 14 + w, -20], '#fffaf0'))
    aura(c, mood, t, 5 + w, -22, 17.4 + w, -23.4)
    // kahvaltı tabağı: sahanda yumurta, zeytin, peynir; yorulunca yana kayar
    c.save()
    c.translate(10.4 + w, -26.6)
    c.rotate(out ? -0.5 + Math.sin(t * 5) * 0.06 : Math.sin(t * 5) * 0.05)
    if (out) c.translate(-2.4, 0.4)
    fine(() => {
      ell(c, 0, 0, 5.4, 1.3, '#f8f6f0', '#c8ccd4')
      ell(c, -1.6, -1, 2.2, 1, '#ffffff')
      ell(c, -1.6, -1.2, 0.9, 0.7, '#f6b42a')
      ell(c, 1.6, -1.2, 0.8, 0.8, '#2a2a2a')
      poly(c, [2.8, -0.6, 3.4, -2.6, 4.8, -0.8], '#f6e8a8')
    })
    c.restore()
  },
  // Palandöken Çığı: koca kartopu; kayak gözlüğü, ponponlu bere, içine çam dalı, kaya ve kayak sopası karışmış
  erzurum: (c, b, mood, t) => {
    const roll = b.state === 'attack' && b.move === 'charge' ? (b.x / 12.5) * b.dir : 0
    // dağılıp toparlanırken: çevresine dökülen kar
    if (beat(mood)) {
      ell(c, -14.4, -2, 3.2, 2, '#f4f9ff', '#c4d4e8')
      ell(c, 13.6, -1.6, 2.6, 1.6, '#f4f9ff', '#c4d4e8')
      ell(c, 16.6, -4.4, 1.3, 1.1, '#f4f9ff')
    }
    c.save()
    c.translate(0, -13)
    c.rotate(roll)
    // ponponlu bere
    blob(
      c,
      () => {
        c.moveTo(-6.6, -11)
        c.bezierCurveTo(-6.6, -18.4, 5.4, -18.4, 5.6, -11.4)
      },
      '#3a6ab8',
      shade('#284a8a'),
    )
    stroke(c, [-3.4, -15.6, -1.4, -12.6], 0.8, '#f2c14e', false)
    stroke(c, [0.6, -16, 2.6, -13], 0.8, '#f2c14e', false)
    ell(c, -0.6, -17.6, 2.1, 2.1, '#f8fcff', '#c4d4e8')
    blob(
      c,
      () => {
        c.moveTo(-12.6, 2)
        c.bezierCurveTo(-14.6, -8, -6, -14.4, 1, -13.2)
        c.bezierCurveTo(9, -14, 14.6, -6, 12.6, 3)
        c.bezierCurveTo(12, 10.6, 5, 13, -1, 12.8)
        c.bezierCurveTo(-8, 13.4, -12, 9, -12.6, 2)
      },
      '#f4f9ff',
      shade('#c4d4e8'),
    )
    stroke(c, [-7.4, -11.4, 6.4, -11.8], 1.8, '#f2c14e')
    // karışanlar
    poly(c, [-9, 4, -5, 2.6, -4.4, 7, -8.4, 8], '#6e7686', '#444c5c')
    poly(c, [5, 7, 9, 5.6, 9.4, 9.4], '#6e7686')
    stroke(c, [-9.6, -5, -15.6, -12.6], 1, '#e04a3a')
    ell(c, -14.6, -11.4, 1.3, 1.3, '#3a3440')
    for (const k of [0, 1, 2]) stroke(c, [9.4 + k * 1.3, -4.6 - k * 1.6, 13.4 + k * 1.3, -8.2 - k * 1.6], 1.3, '#2e5e48')
    c.restore()
    if (roll) return
    // kayak gözlüğü: kayışı ve turuncu camı
    stroke(c, [-11.6, -15.6, 12, -15], 1.8, '#3a3440')
    blob(c, () => c.roundRect(-5.6, -19, 15.2, 8, 3.4), '#ffab3a', shade('#e0782a'))
    stroke(c, [-3.4, -17.6, -1.6, -17.8], 0.7, '#fff0c8', false)
    eye(c, -1.4, -15, 2.6, mood, t)
    eye(c, 5.4, -15, 2.4, mood, t)
    dab(c, -6.6, -9.4, 1.6, 1, BLUSH)
    face(c, 2, -7.4, 2.6, mood, t, -9.6, -25)
  },
  // Körfez Ahtapotu: mor kubbe baş, kıvrılan vantuzlu kollar, başında tatilci hasır şapkası
  izmir: (c, _b, mood, t) => {
    const out = beat(mood)
    for (let i = 0; i < 4; i++) {
      const x = -9 + i * 6
      const w = Math.sin(t * 5 + i * 1.4) * 2.2
      stroke(c, [x, -6, x + w, -2.6, x - w * 0.6, 0], 3.4, i % 2 ? '#a8558e' : '#c46aa6')
      // vantuzlar: kolun kıvrımını izler
      dab(c, x + w * 0.5, -4.2, 0.55, 0.55, '#ffd8ec')
      dab(c, x + w * 0.8, -2.6, 0.6, 0.6, '#ffd8ec')
      dab(c, x + w * 0.1, -1.1, 0.5, 0.5, '#ffd8ec')
    }
    // el sallayan kol
    const wv = out ? 6 : Math.sin(t * 7) * 1.6
    stroke(c, [-10, -9, -14.6, -12 + (out ? 8 : 0), -15.6 + wv * 0.4, -17 + (out ? 14 : 0) + wv * 0.3], 2.6, '#a8558e')
    blob(
      c,
      () => {
        c.moveTo(-11, -6)
        c.bezierCurveTo(-13, -24, 13, -24, 11, -6)
        c.quadraticCurveTo(0, -3, -11, -6)
      },
      '#c46aa6',
      shade('#94487c'),
    )
    // kafa: tepede ıslak parıltı, gölge yanında benekler, kolların çıktığı yerde koyuluk
    gloss(c, 0, -14, -5.4, -4.6, 3, 0.55)
    dab(c, 0, -6.6, 9.6, 1.6, 'rgba(80,30,90,0.2)')
    for (const [x, y, r] of [[-7.4, -13.6, 1.1], [-8, -9.6, 1.1], [-5.6, -17, 0.7], [9.6, -17.4, 0.8], [10, -9, 0.7]] as const) dab(c, x, y, r, r, 'rgba(255,220,240,0.5)')
    for (const [x, y] of [[6.4, -19.4], [8.4, -18.6], [-3, -19.6]]) dab(c, x, y, 0.6, 0.45, 'rgba(120,50,110,0.45)')
    eye(c, 1.2, -13, 3, mood, t)
    eye(c, 8, -13, 2.7, mood, t)
    dab(c, -2.6, -9, 1.6, 1, BLUSH)
    face(c, 4.8, -7.8, 2.1, mood, t, -8, -19)
    // hasır şapka: yorulunca yana kayar
    c.save()
    c.translate(0, -19)
    c.rotate(out ? -0.55 : -0.14)
    if (out) c.translate(-3.4, 1)
    ell(c, 0, 0, 8.6, 1.9, '#f0d890', '#c8a850')
    blob(
      c,
      () => {
        c.moveTo(-4.8, -0.4)
        c.lineTo(-4.2, -4.6)
        c.quadraticCurveTo(0, -5.8, 4.2, -4.6)
        c.lineTo(4.8, -0.4)
        c.quadraticCurveTo(0, 0.9, -4.8, -0.4)
      },
      '#f6e2a0',
      shade('#c8a850'),
    )
    stroke(c, [-4.5, -1.4, 0, -0.6, 4.5, -1.4], 1.3, '#d83c36', false)
    // hasır örgüsü, kurdelenin ucu, kenarda papatya
    for (const y of [-2.8, -3.8]) hair(c, [-4.3, y, 0, y + 0.8, 4.3, y], 0.3, 'rgba(184,150,70,0.6)')
    for (const x of [-6.4, -3.4, 3.4, 6.4]) hair(c, [x, -0.6, x * 1.12, 1.1], 0.3, 'rgba(184,150,70,0.6)')
    fine(() => poly(c, [-4.6, -1.2, -7.4, 0.6 + Math.sin(t * 6) * 0.5, -6.4, -1.6], '#d83c36'))
    for (let i = 0; i < 5; i++) dab(c, 5 + Math.cos(i * 1.257) * 0.9, -1.6 + Math.sin(i * 1.257) * 0.9, 0.5, 0.5, '#ffffff')
    dab(c, 5, -1.6, 0.5, 0.5, '#f2c14e')
    c.restore()
  },
  // Bakanlık Dosyası: dosya yığını; memur gözlüğü, kravat, mühür izleri, havada uçuşan kâğıtlar
  ankara: (c, b, mood, t) => {
    const out = beat(mood)
    const sheet = (x: number, y: number, rot: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(rot)
      fine(() => poly(c, [-2.6, -1.8, 2.6, -1.8, 2.6, 1.8, -2.6, 1.8], '#fffaf0'))
      stroke(c, [-1.4, -0.6, 1.4, -0.6], 0.35, '#a8a092', false)
      stroke(c, [-1.4, 0.6, 0.6, 0.6], 0.35, '#a8a092', false)
      c.restore()
    }
    if (out) {
      // dağılan evrak yerde
      sheet(-14, -1.6, 0.2)
      sheet(13.6, -1.4, -0.3)
    } else if (mood !== 'sleep')
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.8 + i / 3) % 1
        c.globalAlpha *= 1 - k * k
        sheet(-9 - k * 9, -19 - i * 3.4 + Math.sin(k * 7 + i * 2) * 2.4 - k * 5, k * 5 + i)
        c.globalAlpha /= 1 - k * k
      }
    feet(c, 4.5, '#3a3440', b.state === 'move' ? Math.sin(t * 12) * 1.4 : 0)
    const tabs = ['#e8563e', '#3aa0c8', '#f6c84a', '#5aa03e', '#e8563e']
    for (let i = 0; i < 5; i++) {
      const y = -4 - i * 4
      const dx = Math.sin(i * 2.1 + t * (b.state === 'warn' ? 30 : 0)) * 0.9
      fine(() => poly(c, [8.6 + dx, y - 3.4, 11.4 + dx, y - 3.4, 11.4 + dx, y - 1.4, 8.6 + dx, y - 1.4], tabs[i]))
      poly(c, [-9 + dx, y, 9 + dx, y - 0.6, 9.6 + dx, y - 4.2, -8.4 + dx, y - 3.8], i % 2 ? '#f4ecd8' : '#e2d2a8', i % 2 ? '#d4c8ac' : '#c0ac7c')
    }
    // mühür izleri
    c.strokeStyle = '#d83c36'
    c.lineWidth = 0.7
    for (const [x, y, r] of [[-5, -6.4, 1.7], [-5.6, -13.8, 1.5], [6.4, -9.8, 1.4]]) {
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.moveTo(x - r * 0.5, y)
      c.lineTo(x + r * 0.5, y)
      c.stroke()
    }
    poly(c, [0.8, -12.4, 3.8, -12.4, 4.5, -6.8, 2.3, -4.4, 0.1, -6.8], '#d83c36', '#9e2430')
    eye(c, -1.2, -20.8, 2.4, mood, t)
    eye(c, 5.6, -20.8, 2.4, mood, t)
    // memur gözlüğü
    c.strokeStyle = INK
    c.lineWidth = 0.9
    c.beginPath()
    c.arc(-1.2, -20.8, 3.2, 0, Math.PI * 2)
    c.moveTo(8.8, -20.8)
    c.arc(5.6, -20.8, 3.2, 0, Math.PI * 2)
    c.moveTo(-4.4, -20.8)
    c.lineTo(-8, -21.6)
    c.stroke()
    face(c, 2.2, -15.2, 2.1, mood, t, -7.4, -26)
    // mühür: sapı ve lastiği; yorulunca yere düşer
    if (out) {
      poly(c, [12, -6.4, 16, -6.4, 15.6, -2.4, 12.4, -2.4], '#7a4a2e', '#4e2e1c')
      poly(c, [11, -2.4, 17, -2.4, 17, -0.4, 11, -0.4], '#d83c36')
    } else {
      const lift = b.state === 'warn' ? -5 : 0
      stroke(c, [9, -12, 13, -14 + lift], 2.4, '#e2d2a8')
      poly(c, [11.6, -19 + lift, 15.6, -19 + lift, 15.2, -15 + lift, 12, -15 + lift], '#7a4a2e', '#4e2e1c')
      poly(c, [10.6, -15 + lift, 16.6, -15 + lift, 16.6, -13 + lift, 10.6, -13 + lift], '#d83c36')
    }
  },
  // Semazen Topacı: ağaç gövde, çini şerit, demir uç; başında sikke, kolları semazen gibi açık
  konya: (c, b, mood, t) => {
    const out = beat(mood)
    const wob = mood === 'dizzy' ? Math.sin(t * 5) * 0.22 : b.state === 'attack' ? Math.sin(t * 40) * 0.05 : 0
    const whirl = b.state === 'attack' || b.state === 'warn'
    // topaç ipi: dururken yerde kıvrılır
    if (!whirl) stroke(c, [-3, -0.8, -8, -1.6, -12, -0.6, -15, -1.8, -16.6, -0.6], 0.7, '#f4ead8')
    c.save()
    c.rotate(wob)
    // kollar: biri göğe, biri yere
    if (out) {
      stroke(c, [10.6, -15, 14, -11, 13.6, -7.6], 1.4, '#c98a4a')
      stroke(c, [-10.6, -15, -14, -11, -13.6, -7.6], 1.4, '#c98a4a')
    } else {
      stroke(c, [10.4, -17, 14.6, -20.6, 15.2, -24.6], 1.4, '#c98a4a')
      stroke(c, [-10.4, -15.6, -14.6, -13.6, -16, -10.4], 1.4, '#c98a4a')
    }
    poly(c, [-1.4, 0, 1.4, 0, 2.2, -5, -2.2, -5], '#9aa0aa', '#5e646e')
    blob(
      c,
      () => {
        c.moveTo(-2.4, -4.6)
        c.quadraticCurveTo(-13, -10, -12, -17)
        c.quadraticCurveTo(-11, -23, 0, -23.6)
        c.quadraticCurveTo(11, -23, 12, -17)
        c.quadraticCurveTo(13, -10, 2.4, -4.6)
      },
      '#c98a4a',
      shade('#8e5a2a'),
    )
    // dönen çini şerit
    const off = whirl ? (t * 30) % 6 : 0
    c.save()
    c.beginPath()
    c.rect(-12, -21.6, 24, 3)
    c.clip()
    c.fillStyle = '#2f9a94'
    c.fillRect(-13, -21.6, 26, 3)
    c.fillStyle = '#f4ead8'
    for (let x = -14 + off; x < 14; x += 6) c.fillRect(x, -20.8, 2.4, 1.4)
    c.restore()
    c.strokeStyle = INK
    c.lineWidth = 0.7
    c.strokeRect(-11.2, -21.6, 22.4, 3)
    // sikke ve destarı
    blob(
      c,
      () => {
        c.moveTo(-3.4, -23.2)
        c.lineTo(-2.8, -29.4)
        c.quadraticCurveTo(0, -32.4, 2.8, -29.4)
        c.lineTo(3.4, -23.2)
      },
      '#d8b888',
      shade('#a88a5e'),
    )
    stroke(c, [-3.6, -24, 3.6, -24], 1.7, '#2e6a4a')
    eye(c, -1.6, -14.4, 2.6, mood, t)
    eye(c, 5.2, -14.4, 2.6, mood, t)
    dab(c, -5.6, -10.6, 1.4, 0.9, BLUSH)
    face(c, 1.8, -9, 2, mood, t, -8, -25)
    c.restore()
    if (whirl) {
      // dönüş çizgileri
      c.strokeStyle = 'rgba(255,255,255,0.75)'
      c.lineWidth = 0.8
      c.lineCap = 'round'
      for (let i = 0; i < 3; i++) {
        const a = t * 14 + i * 2.1
        c.beginPath()
        c.ellipse(0, -8 - i * 5, 15 - i, 2.6, 0, a, a + 1.1)
        c.stroke()
      }
    }
  },
  // Kapadokya Balonu: çizgili yamalı kubbe, altında ateş; sepette fotoğraf çeken şaşkın bir turist, kopmuş halat
  nevsehir: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    // kopmuş halat ve kum torbaları
    stroke(c, [3, -1, 7.6, -2 + Math.sin(t * 6) * 0.8, 11, -0.6], 0.7, '#c9a05a')
    stroke(c, [-5, -11, -3.4, -6], 0.9, '#5a3c26', false)
    stroke(c, [5, -11, 3.4, -6], 0.9, '#5a3c26', false)
    // turist: yorulunca sepete siner
    if (!out && mood !== 'sleep') {
      fine(() => {
        ell(c, -1.2, -8.4, 2.1, 2, '#f0c8a0')
        poly(c, [-3.6, -9.6, 1.2, -9.6, 0.4, -11.4, -2.8, -11.4], '#f6c84a')
        poly(c, [0.6, -9, 3.4, -9, 3.4, -7, 0.6, -7], '#3a3440')
      })
      dab(c, -1.8, -8.4, 0.4, 0.4, INK)
      dab(c, 2, -8, 0.6, 0.6, b.state === 'warn' && Math.sin(t * 20) > 0 ? '#ffffff' : '#9adcf8')
    }
    poly(c, [-4.4, -6.4, 4.4, -6.4, 3.6, 0, -3.6, 0], '#b8793c', '#7e4e22')
    stroke(c, [-4, -4.2, 3.9, -4.2], 0.5, '#7e4e22', false)
    stroke(c, [-3.8, -2.2, 3.7, -2.2], 0.5, '#7e4e22', false)
    fine(() => {
      ell(c, -5.4, -2.6, 1.5, 2, '#c9b27a', '#9a8250')
      ell(c, 5.4, -2.6, 1.5, 2, '#c9b27a', '#9a8250')
    })
    // brülör ateşi
    if (!out && mood !== 'sleep') flame(c, 2.6, -9.6, 1.3, mad(mood) || air ? 4.6 : 2.6, t)
    const puff = 1 + (air ? Math.sin(t * 6) * 0.03 : 0)
    c.save()
    c.translate(0, -18 + (out ? 1.6 : 0))
    c.scale(puff * (out ? 1.06 : 1), puff * (out ? 0.9 : 1))
    blob(
      c,
      () => {
        c.moveTo(-5.4, 7.6)
        c.bezierCurveTo(-17, 0, -12, -9.6, 0, -9.6)
        c.bezierCurveTo(12, -9.6, 17, 0, 5.4, 7.6)
      },
      '#e8563e',
      shade('#b03a2a'),
    )
    // dilimler
    c.save()
    c.beginPath()
    c.moveTo(-5.4, 7.6)
    c.bezierCurveTo(-17, 0, -12, -9.6, 0, -9.6)
    c.bezierCurveTo(12, -9.6, 17, 0, 5.4, 7.6)
    c.clip()
    c.fillStyle = '#f6c84a'
    c.beginPath()
    c.ellipse(-8.6, -1, 2.2, 10, 0.3, 0, Math.PI * 2)
    c.ellipse(8.6, -1, 2.2, 10, -0.3, 0, Math.PI * 2)
    c.fill()
    c.restore()
    // yama
    fine(() => poly(c, [-9.6, -5.6, -6.4, -6.4, -5.8, -3.4, -9, -2.6], '#3aa0c8'))
    stroke(c, [-8.6, -5, -7, -3.6], 0.35, INK, false)
    stroke(c, [-7.2, -5.2, -8.4, -3.6], 0.35, INK, false)
    c.restore()
    const fy = out ? 1.6 : 0
    eye(c, -1.8, -19.6 + fy, 2.9, mood, t)
    eye(c, 5.4, -19.6 + fy, 2.9, mood, t)
    dab(c, -6, -15.4 + fy, 1.6, 1, 'rgba(255,220,200,0.5)')
    face(c, 1.8, -14 + fy, 2.2, mood, t, -8, -27)
  },
  // Adana Biberi: kırmızı gövde, yeşil sap; işarette ağzından alev çıkar, dili yanınca şalgama sarılır
  adana: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    if (!air) feet(c, 3.4, '#7a2a1e')
    // arka kol: yumruk belde
    stroke(c, [-7.6, -11, -10.6, -8.6, -8.4, -6.4], 1.4, '#c82a20')
    blob(
      c,
      () => {
        c.moveTo(-6, -19)
        c.bezierCurveTo(-12, -14, -7, -1, 1, -2)
        c.bezierCurveTo(9, -3, 9, -15, 5, -19.6)
        c.quadraticCurveTo(0, -22, -6, -19)
      },
      '#e23a2a',
      shade('#a8201c'),
    )
    stroke(c, [-3.6, -17, -5.4, -10, -3.4, -5.6], 1, '#ff8a6a', false)
    blob(
      c,
      () => {
        c.moveTo(-5, -19.4)
        c.quadraticCurveTo(0, -24, 5, -19.6)
        c.quadraticCurveTo(0, -17.6, -5, -19.4)
      },
      '#4e9a3a',
      shade('#2e6a24'),
    )
    stroke(c, [0, -21.6, 1.4, -25.4, 4, -26], 1.6, '#4e9a3a')
    for (const [x, y] of [[-3, -4.6], [0.4, -3.8], [3.6, -4.8]]) dab(c, x, y, 0.45, 0.6, '#ffd89a')
    eye(c, -1.4, -14.2, 2.6, mood, t)
    eye(c, 4.8, -14.2, 2.6, mood, t)
    if (mad(mood)) {
      // alev püskürtür
      const len = mood === 'warn' ? 9 + Math.sin(t * 24) * 1.4 : 6
      const f = Math.sin(t * 19) * 1.2
      fine(() => {
        blob(
          c,
          () => {
            c.moveTo(4, -10.4)
            c.quadraticCurveTo(8 + len * 0.5, -13.6 + f, 7 + len, -9.6 + f)
            c.quadraticCurveTo(8 + len * 0.6, -8.6, 8 + len * 0.8, -6.4 - f)
            c.quadraticCurveTo(7, -5.6, 4, -7.4)
          },
          '#ff8a2a',
        )
        ell(c, 2.2, -8.8, 2.4, 2, GOB)
      })
      c.fillStyle = '#ffd84a'
      c.beginPath()
      c.moveTo(4.6, -9.8)
      c.quadraticCurveTo(6 + len * 0.4, -11.4 + f * 0.5, 5 + len * 0.7, -9 + f * 0.5)
      c.quadraticCurveTo(6, -7, 4.6, -8)
      c.fill()
      aura(c, mood, t, -6.4, -22, 30, 0)
    } else {
      face(c, 2, -8.8, 2.2, mood, t, -6.4, -22)
      if (mood === 'dizzy') {
        // dilinden duman
        c.strokeStyle = 'rgba(255,255,255,0.6)'
        c.lineWidth = 0.6
        c.beginPath()
        c.moveTo(4.4, -6)
        c.quadraticCurveTo(6 + Math.sin(t * 5), -8, 5.4, -10.4)
        c.stroke()
      }
    }
    if (beat(mood)) {
      // şalgam bardağı
      stroke(c, [7, -10.6, 10.6, -9], 1.4, '#c82a20')
      fine(() => poly(c, [10, -13.6, 14, -13.6, 13.4, -7.4, 10.6, -7.4], '#8a2a6a', '#5e1a48'))
      stroke(c, [10.2, -13.6, 13.8, -13.6], 0.6, '#f4d8ec', false)
    } else if (air) {
      c.fillStyle = '#ffb84a'
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        c.arc(-3 + i * 3, 1 + ((t * 20 + i * 3) % 5), 1.4 - i * 0.2, 0, Math.PI * 2)
        c.fill()
      }
    } else if (!mad(mood)) stroke(c, [7.4, -11, 10.6, -8.6, 8.6, -6.4], 1.4, '#c82a20')
  },
  // Fıstık Faresi: maskeli fare; yamalı çuvalından fıstık dökülür, elinde çıtlamış bir fıstık
  gaziantep: (c, b, mood, t) => {
    const run = b.state === 'attack' && b.move === 'charge' ? Math.sin(t * 26) * 1.6 : 0
    const out = beat(mood)
    stroke(c, [-8, -4, -14, -3, -16, -8], 1.6, '#c89a9a')
    // çuval: yaması ve deliği
    ell(c, -6.5, -12, 6.4, 6.8, '#c9b27a', '#9a8250')
    stroke(c, [-9, -18, -6, -19.4, -3.6, -17.8], 1, '#7a6238', false)
    fine(() => poly(c, [-10.6, -14.6, -7.4, -15.2, -7, -12, -10.2, -11.6], '#b8793c'))
    dab(c, -11.6, -8, 0.9, 0.9, '#4a3a22')
    if (out) {
      // çuval devrilmiş: fıstıklar yerde
      nut(c, -15, -1.4, 1.6, 0.3)
      nut(c, -11.6, -1.2, 1.5, -0.4)
      nut(c, 14, -1.3, 1.6, 0.2)
    } else if (mood !== 'sleep')
      for (let i = 0; i < 2; i++) {
        const k = (t * 1.3 + i * 0.5) % 1
        nut(c, -12.4 - k * 3 - i, -7.4 + k * k * 6.4, 1.4, k * 4 + i)
      }
    feet(c, 4, '#c89a9a', run)
    // çuval dokuması ve ağız büzgüsü
    for (const y of [-14.6, -11, -7.6]) hair(c, [-12, y, -6.5, y + 0.8, -1.4, y], 0.3, 'rgba(122,98,56,0.45)')
    for (const x of [-9.4, -6.4, -3.6]) hair(c, [x, -17, x * 1.04 + 0.2, -6.4], 0.3, 'rgba(122,98,56,0.3)')
    dab(c, -6.5 - LIT * 2.6, -15.4, 2.4, 1.2, 'rgba(255,244,206,0.35)')
    ell(c, 0.5, -8, 8.6, 6.6, '#8e8a92', '#625e68')
    dab(c, 2.4, -5.4, 4, 2.6, '#c8c4cc')
    // kısa kürk: sırtta tutamlar, sağrıda parıltı
    for (const [x, y] of [[-5.4, -10.4], [-2.6, -12.2], [-4.6, -6.6], [-1, -9], [-6.6, -8]] as const) hair(c, [x - 0.9, y - 0.5, x, y + 0.4], 0.4, 'rgba(70,66,78,0.5)')
    dab(c, 0.5 - LIT * 3.6, -12, 3.6, 1.2, 'rgba(255,250,255,0.28)')
    ell(c, 6.6, -12.6, 6, 5.4, '#9e9aa2', '#6e6a74')
    ell(c, 3.2, -18.6, 3, 3.2, '#9e9aa2', '#6e6a74')
    ell(c, 8.8, -18.4, 2.8, 3, '#9e9aa2', '#6e6a74')
    dab(c, 3.4, -18.4, 1.5, 1.7, '#e8a8a8')
    dab(c, 9, -18.2, 1.4, 1.5, '#e8a8a8')
    // maske
    c.fillStyle = INK
    c.beginPath()
    c.roundRect(2.6, -16.2, 9.8, 4.6, 2)
    c.fill()
    eye(c, 5.4, -13.9, 1.8, mood, t, CREAM)
    eye(c, 9.8, -13.9, 1.7, mood, t, CREAM)
    // bıyıklar, burun
    for (const dy of [-1, 0.2, 1.4]) hair(c, [12, -10.6 + dy * 0.3, 16, -11 + dy * 1.3], 0.35, '#4a4650')
    ell(c, 12.4, -11, 1.3, 1.1, '#e8788a')
    gloss(c, 12.4, -11, -0.4, -0.4, 0.5, 0.8)
    hair(c, [3.4, -16.8, 6, -17.3, 10, -16.9], 0.4, 'rgba(255,255,255,0.3)')
    if (mood === 'calm') {
      // kemirgen dişleri
      fine(() => poly(c, [9.6, -9, 11.8, -9, 11.6, -6.8, 9.8, -6.8], '#fffaf0'))
      stroke(c, [10.7, -8.8, 10.7, -7], 0.3, INK, false)
    } else mouth(c, 10.4, -8.6, 1.5, mood, t)
    aura(c, mood, t, 0.6, -21.6, 13.6, -11.6)
    // elindeki fıstık
    if (!out && mood !== 'sleep') {
      stroke(c, [6.6, -6.4, 10.6, -4.6], 1.5, '#9e9aa2')
      nut(c, 12.4, -4.4, 2.1, -0.3)
    }
  },
  // Şahmaran: taçlı, uzun saçlı, küpeli; kuyruğunun ucunda ikinci bir yılan başı, çatal dili
  mardin: (c, b, mood, t) => {
    const sway = Math.sin(t * 3) * 1.6
    const out = beat(mood)
    // kuyruk ucundaki küçük baş: o da aynı hâlde
    const ty = out ? 3.6 : Math.sin(t * 4 + 1) * 0.8
    stroke(c, [-6.4, -1.6, -11.6, -2, -14.4, -5 + ty], 2.4, '#2f9a8a')
    fine(() => {
      if (mad(mood)) stroke(c, [-16.6, -7.6 + ty, -19, -8.6 + ty + Math.sin(t * 30) * 0.5], 0.5, '#e23a4a', false)
      ell(c, -15, -7.2 + ty, 2.6, 2.1, '#3aaa9a', '#1c6a62')
    })
    if (out) {
      stroke(c, [-16.4, -8.2 + ty, -15, -6.8 + ty], 0.45, INK, false)
      stroke(c, [-15, -8.2 + ty, -16.4, -6.8 + ty], 0.45, INK, false)
    } else dab(c, -15.8, -7.6 + ty, 0.6, 0.6, INK)
    // saç
    blob(
      c,
      () => {
        c.moveTo(-5 + sway, -24)
        c.bezierCurveTo(-9 + sway, -16, -6.6 + sway * 0.6, -11, -8 + sway * 0.4, -8)
        c.lineTo(9 + sway * 0.4, -8.6)
        c.bezierCurveTo(8.6 + sway * 0.6, -14, 10 + sway, -20, 7 + sway, -24.6)
      },
      '#2a1a2e',
    )
    blob(
      c,
      () => {
        c.moveTo(-7, 0)
        c.bezierCurveTo(-11, -9, -1 + sway, -11, -3 + sway, -18)
        c.lineTo(5 + sway, -18)
        c.bezierCurveTo(8 + sway, -9, 3, -8, 7, 0)
      },
      '#2f9a8a',
      shade('#1c6a62'),
    )
    // pullar
    c.strokeStyle = 'rgba(244,220,140,0.75)'
    c.lineWidth = 0.6
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.arc(-1 + sway * (i / 4), -3 - i * 3.6, 2.2, 0.2, Math.PI - 0.2)
      c.stroke()
    }
    ell(c, 1 + sway, -21, 6.2, 5.6, '#f0c8a0', '#c89a70')
    // telkâri gerdanlık, küpeler
    for (const dx of [-2.4, 0, 2.4]) dab(c, 1 + sway + dx, -14.6 + Math.abs(dx) * -0.3, 0.7, 0.7, '#f2c14e')
    fine(() => {
      ell(c, -5 + sway, -19, 1, 1.3, '#f2c14e')
      ell(c, 7.2 + sway, -19.4, 1, 1.3, '#f2c14e')
    })
    poly(c, [-4 + sway, -25, -2.6 + sway, -30, 0 + sway, -26.6, 1.6 + sway, -31, 3.4 + sway, -26.6, 5.6 + sway, -30, 6.4 + sway, -25], '#f2c14e', '#b8862a')
    ell(c, 1.4 + sway, -27.4, 0.9, 0.9, '#d83c36')
    eye(c, -0.8 + sway, -21.8, 2.2, mood, t)
    eye(c, 4.4 + sway, -21.8, 2.1, mood, t)
    dab(c, -2.8 + sway, -18.6, 1.1, 0.7, BLUSH)
    if (mad(mood)) {
      // çatal dil
      const fl = Math.sin(t * 30) * 0.6
      stroke(c, [2 + sway, -17.6, 6 + sway, -16.4 + fl, 8 + sway, -17.4 + fl], 0.6, '#e23a4a', false)
      stroke(c, [6 + sway, -16.4 + fl, 8 + sway, -15.2 + fl], 0.6, '#e23a4a', false)
    }
    mouth(c, 1.8 + sway, -17.8, 1.5, mood, t)
    aura(c, mood, t, -4.6 + sway, -29, 4.4 + sway, -19.4, -1 + sway)
    if (b.state === 'warn' && b.move === 'throw') ell(c, 10 + sway, -15, 2, 2, '#58d0e0', '#2a8a9a')
  },
  // Kızkalesi Yılanı (Kızkalesi efsanesi): hasır meyve sepetinden S çizerek yükselen yeşil yılan, sarı karın,
  // sepette üzüm salkımı ve portakal. Saldırırken boynunu öne atar, yorulunca sepetin kenarına sarkar
  // Didim Medusası: Apollon Tapınağı'ndaki taş kabartma canlanmış. Yuvarlak mermer madalyon, saç yerine kıvrılan yılanlar:
  // işarette yılanlar titrer, saldırıda dikilir, yorulunca sarkar; gözler öfkelenince kızarır, yorulunca taş kesilir
  aydin: (c, _b, mood, t) => {
    const fury = mad(mood)
    const limp = beat(mood)
    const cy = -17
    const jolt = mood === 'warn' ? Math.sin(t * 38) * 0.5 : 0
    const stone = limp ? '#cfccc4' : '#e8e2d4'
    // sütun başlığı biçimli kaide
    poly(c, [-9, 0, 9, 0, 7, -4, -7, -4], '#cdc6b6', '#8e8676')
    ell(c, 0, -4.4, 8, 1.4, '#e0dacb', '#a8a090')
    // yılan saçlar: üst yarım ve iki yanda; her yılan madalyondan çıkıp kıvrılır, ucunda küçük bir baş
    const N = 11
    for (let i = 0; i < N; i++) {
      const a = Math.PI * (0.92 + (i / (N - 1)) * 1.16)
      const sway = Math.sin(t * (fury ? 7 : 3) + i * 1.7) * (limp ? 0.1 : fury ? 0.42 : 0.26)
      const reach = (limp ? 5.5 : fury ? 10.5 : 8.5) + (i % 3) * 1.6
      const pts: number[] = []
      for (let k = 0; k <= 3; k++) {
        const r = 9 + (reach * k) / 3
        let ang = a + sway * (k / 3) * (k % 2 ? 1 : -1.4) + jolt * 0.04 * k
        if (limp) ang += (a < Math.PI * 1.5 ? -1 : 1) * 0.16 * k
        pts.push(Math.cos(ang) * r + jolt, cy + Math.sin(ang) * r * 0.9 + (limp ? k * 1.2 : 0))
      }
      stroke(c, pts, 2.3, i % 2 ? '#4e9a4a' : '#6ab04e')
      dab(c, pts[2] + 0.2, pts[3], 0.5, 0.35, '#a8dc78')
      const hx = pts[6]
      const hy = pts[7]
      ell(c, hx, hy, 1.9, 1.5, i % 2 ? '#4e9a4a' : '#6ab04e', '#2e6a30')
      dab(c, hx + 0.5, hy - 0.4, 0.4, 0.4, fury ? '#ff6a4a' : '#fff6c0')
      if (fury) stroke(c, [hx + 1.6, hy, hx + 3, hy + 0.2 + Math.sin(t * 30 + i) * 0.5], 0.45, '#e23a4a', false)
    }
    // madalyon: mermer yüz, çevresinde kabartma çerçeve
    ell(c, 0, cy, 12.4, 12.2, '#d8d1c2', '#9a927f')
    ell(c, 0, cy, 11, 10.8, stone, '#b8b0a0')
    dab(c, -4, cy - 6.4, 4.2, 1.5, 'rgba(255,255,255,0.55)')
    // kaşlar, burun, yanaklar
    if (fury) {
      stroke(c, [-7, cy - 5.8, -2, cy - 3.6], 1.4, '#6e6658')
      stroke(c, [7, cy - 5.8, 2, cy - 3.6], 1.4, '#6e6658')
    }
    stroke(c, [0, cy - 2, -0.7, cy + 2.4, 1, cy + 3], 0.8, '#a8a090', false)
    dab(c, -6.2, cy + 2.6, 2, 1.1, limp ? 'rgba(120,120,120,0.2)' : BLUSH)
    dab(c, 6.2, cy + 2.6, 2, 1.1, limp ? 'rgba(120,120,120,0.2)' : BLUSH)
    eye(c, -4.2, cy - 1.2, 2.7, mood, t)
    eye(c, 4.2, cy - 1.2, 2.7, mood, t)
    mouth(c, 0, cy + 6, 3.2, mood, t)
    if (mood === 'dizzy') {
      // taş çatlağı
      stroke(c, [-8, cy - 6, -6, cy - 3, -7, cy], 0.7, '#7a7264', false)
      stroke(c, [7, cy + 3, 5, cy + 6, 6, cy + 9], 0.7, '#7a7264', false)
    }
    aura(c, mood, t, -9, cy - 4, 3.4, cy + 3, -3.4)
  },
  mersin: (c, b, mood, t) => {
    const lunge = b.state === 'attack' ? 3 : 0
    const droop = mood === 'dizzy' ? 5 : beat(mood) ? 3 : 0
    const sway = Math.sin(t * 3.4) * 1.4 * (droop ? 0.3 : 1)
    const hx = 3 + sway + lunge - droop * 0.4
    const hy = -21 + droop + (mad(mood) ? -1 : 0)
    // sepetin arkasında kalan kuyruk ucu
    stroke(c, [-8, -7, -11.4, -9.6, -12.6, -13 + Math.sin(t * 5) * 1.2], 1.6, '#4e9a3a')
    // gövde: sepetten çıkan S kıvrımı (koyu hat, sonra karın şeridi)
    const body = [-2.6, -6, -6.4, -10.6, -3.4, -15.2, hx - 3.2, hy + 3.4]
    stroke(c, body, 4.4, '#5aae44')
    stroke(c, [-2.2, -6.6, -5.2, -10.6, -2.8, -14.6, hx - 3.6, hy + 3], 1.3, '#f2d86a', false)
    // pullar: gövdede açık benekler
    for (let i = 0; i < 4; i++) dab(c, body[i * 2] + 0.9, body[i * 2 + 1] - 0.6, 0.7, 0.5, '#8ad46a')
    // sırt deseni: koyu baklavalar, ışık yanında ıslak parıltı
    for (const [x, y] of [[-4.4, -8], [-5.6, -11.6], [-4.4, -13.6], [-1.4, -16.4]] as const) {
      dab(c, x - 0.9, y, 0.7, 0.5, '#3a7a2a')
      dab(c, x - 0.9 - LIT * 0.25, y - 0.2, 0.3, 0.2, 'rgba(230,255,200,0.7)')
    }
    // baş: geniş, yassı; çatal dil saldırıda ve işarette
    if (mad(mood)) {
      const fl = Math.sin(t * 30) * 0.6
      stroke(c, [hx + 4.6, hy + 1.2, hx + 8, hy + 1.6 + fl, hx + 9.6, hy + 0.6 + fl], 0.55, '#e23a4a', false)
      stroke(c, [hx + 8, hy + 1.6 + fl, hx + 9.6, hy + 2.8 + fl], 0.55, '#e23a4a', false)
    }
    // baş iri: göz ve ağız telefonda okunur
    ell(c, hx, hy, 6.6, 4.8, '#62b84a', '#3a7a2a')
    gloss(c, hx, hy, -2.4, -3, 1.9, 0.5)
    for (const [x, y] of [[-4, 0.4], [-3, 2.2], [-1.2, 3.2]] as const) hair(c, [hx + x - 0.6, hy + y - 0.3, hx + x, hy + y + 0.3, hx + x + 0.6, hy + y - 0.3], 0.3, 'rgba(58,122,42,0.7)')
    dab(c, hx + 5.6, hy - 0.6, 0.35, 0.3, '#2a5a1e')
    dab(c, hx + 1.4, hy + 2.6, 1.4, 0.8, BLUSH)
    eye(c, hx + 0.6, hy - 1.2, 2.45, mood, t)
    mouth(c, hx + 3.8, hy + 2.2, 1.45, mood, t)
    aura(c, mood, t, hx - 4.6, hy - 4.8, hx + 7.4, hy - 1)
    // hasır sepet: ağzı geniş, örgü çizgileri; içinde üzüm ve portakal
    fine(() => {
      for (let i = 0; i < 5; i++) ell(c, -6.4 + i * 1.5, -9.4 + (i % 2) * 1.2, 1.3, 1.3, '#7a3a8a', '#4e2060')
      ell(c, 5.6, -9.2, 2.4, 2.4, '#f29a2a', '#b8641a')
      stroke(c, [5.8, -11.6, 6.6, -12.8], 0.5, '#4e8a2a', false)
    })
    gloss(c, 5.6, -9.2, -0.8, -1.5, 0.8, 0.6)
    for (let i = 0; i < 5; i++) dab(c, -6.4 + i * 1.5 - LIT * 0.4, -9.9 + (i % 2) * 1.2, 0.35, 0.25, 'rgba(255,240,255,0.7)')
    blob(
      c,
      () => {
        c.moveTo(-10.4, -9)
        c.lineTo(10.4, -9)
        c.quadraticCurveTo(9.4, -1, 7.4, 0)
        c.lineTo(-7.4, 0)
        c.quadraticCurveTo(-9.4, -1, -10.4, -9)
      },
      '#d8a85a',
      shade('#9a6a2a'),
    )
    c.strokeStyle = 'rgba(122,78,30,0.8)'
    c.lineWidth = 0.55
    for (let y = -7; y < 0; y += 2.2) {
      c.beginPath()
      c.moveTo(-9.6 + (-7 - y) * -0.2, y)
      c.lineTo(9.6 - (-7 - y) * -0.2, y)
      c.stroke()
    }
    for (let x = -8; x <= 8; x += 2.6) {
      c.beginPath()
      c.moveTo(x, -8.6)
      c.lineTo(x * 0.85, -0.4)
      c.stroke()
    }
    ell(c, 0, -9.2, 10.8, 1.3, '#e8c07a', '#a87a3a')
    // hasırın ışık yanı
    dab(c, -LIT * 5.6, -5, 2.2, 3.4, 'rgba(255,240,200,0.22)')
    if (b.state === 'warn' && b.move === 'throw') ell(c, hx + 6, hy - 3, 1.6, 1.6, '#7a3a8a', '#4e2060')
  },
  // Dev Çekiç: haddehanenin kızgın demir çekici; çelik gri başlık, kalın tahta sap, kısa çizmeler.
  // işarette ısınıp kızarır, saldırıda kıvılcım saçar, yorulunca soğuyup griye döner
  karabuk: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const cold = beat(mood) || mood === 'sleep'
    const hot = mood === 'warn' || mood === 'angry'
    const STEEL = cold ? '#9aa4b2' : hot ? '#c0705a' : '#7c8794'
    const STEEL_SH = cold ? '#6e7886' : hot ? '#8a3a2e' : '#4e5864'
    c.save()
    c.scale(0.84, 0.84)
    if (!air) feet(c, 5, '#3a2e28')
    const squash = b.state === 'hurt' ? 1.5 : 0
    // kızgınken başlığın çevresinde kor ışığı (iki soluk halka)
    if (hot) {
      const gl = 0.5 + 0.5 * Math.sin(t * 9)
      dab(c, 0, -22.5 + squash, 19 + gl, 11 + gl * 0.6, 'rgba(255,140,60,0.12)')
      dab(c, 0, -22.5 + squash, 16, 9, 'rgba(255,170,80,0.14)')
    }
    // sap: kalın tahta, halkalı; tutma yeri deri sargılı
    blob(c, () => c.roundRect(-3, -19, 6, 17, 1.4), '#a8743e', shade('#6e4622'))
    for (const y of [-14, -8]) stroke(c, [-3, y, 3, y], 0.6, '#6e4622', false)
    stroke(c, [-2, -18, -2, -4], 0.4, '#d0a068', false)
    blob(c, () => c.roundRect(-3.3, -8, 6.6, 5.4, 1), '#5a3a2a', shade('#3a2218'))
    for (const y of [-6.8, -5.2, -3.6]) hair(c, [-3, y, 3, y - 0.9], 0.35, '#8a6248')
    // başlığın üstünde sapın kaması
    blob(c, () => c.roundRect(-2.4, -30.6 + squash, 4.8, 2.2, 0.6), '#8a5a30')
    // başlık: iri çelik blok, perçinli
    blob(c, () => c.roundRect(-13, -29 + squash, 26, 13 - squash, 2), STEEL, shade(STEEL_SH))
    blob(c, () => c.roundRect(-14.4, -27.6 + squash, 3.4, 10.2 - squash, 1), STEEL_SH)
    blob(c, () => c.roundRect(11, -27.6 + squash, 3.4, 10.2 - squash, 1), STEEL_SH)
    stroke(c, [-11.6, -28 + squash, 11.6, -28 + squash], 0.6, cold ? '#d4dae4' : '#e8c8b8', false)
    // dövme yüzleri: iki uçta açık halka; gövdede pah gölgesi ve çizikler
    for (const x of [-12.7, 12.7]) hair(c, [x, -25.6 + squash, x, -19.6], 0.5, cold ? 'rgba(220,226,236,0.7)' : 'rgba(255,214,190,0.6)')
    c.fillStyle = 'rgba(30,20,50,0.18)'
    c.fillRect(-12.4, -18.4, 24.8, 1.8)
    hair(c, [-8, -27, -5.4, -25.6], 0.35, 'rgba(255,255,255,0.4)')
    hair(c, [6.4, -18.4, 9, -19.6], 0.35, 'rgba(255,255,255,0.3)')
    for (const x of [-10, 10]) for (const y of [-26.4, -19]) {
      dab(c, x + 0.2, y + squash * 0.5 + 0.2, 0.7, 0.7, 'rgba(30,20,50,0.35)')
      dab(c, x, y + squash * 0.5, 0.6, 0.6, '#d8dee8')
    }
    // kızgın yüz alt kenarında kor parıltısı
    if (!cold) dab(c, 0, -16.6, 9, 0.9, hot ? '#ffb03a' : 'rgba(255,150,60,0.55)')
    // yüz
    eye(c, -4.4, -24 + squash * 0.6, 2.6, mood, t)
    eye(c, 4.4, -24 + squash * 0.6, 2.6, mood, t)
    dab(c, -8.6, -20.4, 1.4, 0.9, BLUSH)
    dab(c, 8.6, -20.4, 1.4, 0.9, BLUSH)
    mouth(c, 0, -20.2 + squash * 0.5, 2.4, mood, t)
    // saldırıda ve işarette kıvılcımlar
    if (hot)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 2.4 + i / 4)
        const a = -0.6 + i * 0.5
        dab(c, Math.cos(a) * (6 + k * 11) * (i % 2 ? 1 : -1), -22 - Math.sin(Math.abs(a) + 0.6) * k * 12 + k * k * 8, 0.8 * (1 - k), 0.8 * (1 - k), '#ffd84a')
      }
    aura(c, mood, t, -11, -29, 7.2, -20.4, -7.2)
    c.restore()
  },
  // Manyas Pelikanı: Kuşcenneti’nin Dalmaçyalı pelikanı; gümüşî beyaz tüy, ensede kıvırcık tepe, uzun gaga ve altında
  // iri turuncu kese. Dalarken kanatlarını açar, atarken kesesinden balık uzanır; yorulunca ıslak kanatları sarkar, su damlar
  balikesir: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const WHITE = out ? '#dcdcd8' : '#eef0ee'
    const SH = '#a8b0b4'
    const GREY = '#8e98a0'
    const TIP = '#2e3238'
    const POUCH = mad(mood) ? '#f07a2a' : '#f29a3a'
    const spread = air && !out
    const flap = spread ? Math.sin(t * 9) * 4 : mood === 'warn' ? Math.sin(t * 24) * 1.4 : 0
    const lunge = b.state === 'attack' && !air ? 2.4 : 0
    const hx = 4.6 + lunge + (out ? -1 : 0)
    const hy = out ? -16.6 : -21.4 + lunge * 0.4
    // kısa gri bacaklar, perdeli ayaklar
    if (!air) {
      for (const k of [-1, 1]) {
        stroke(c, [k * 3 - 1, -5.4, k * 3.2 - 1, -1.4], 1.4, '#8a8e96')
        fine(() => poly(c, [k * 3.2 - 3.8, -0.1, k * 3.2 - 1, -2, k * 3.2 + 2, -0.1], '#9aa0a8'))
      }
    }
    // açık kanatlar (dalış): geniş, uçları kara
    if (spread)
      for (const k of [-1, 1]) {
        const f = flap * (k > 0 ? 1 : 0.8)
        blob(
          c,
          () => {
            c.moveTo(k * 3, -15)
            c.quadraticCurveTo(k * 10, -22 - f, k * 19, -19 - f * 1.2)
            c.lineTo(k * 17, -16.4 - f)
            c.lineTo(k * 18.4, -14.4 - f)
            c.lineTo(k * 15.4, -12.4 - f * 0.8)
            c.quadraticCurveTo(k * 9, -10.4, k * 3, -10.6)
            c.closePath()
          },
          WHITE,
          shade(SH),
        )
        fine(() => poly(c, [k * 15, -19.4 - f * 1.1, k * 19, -19 - f * 1.2, k * 17, -16.4 - f, k * 18.4, -14.4 - f, k * 15.4, -12.4 - f * 0.8, k * 14, -15 - f], TIP))
      }
    // ıslak, sarkık kanatlar (yorgun): iki yana düşmüş, damla damla
    if (out)
      for (const k of [-1, 1]) {
        blob(
          c,
          () => {
            c.moveTo(k * 3, -14)
            c.quadraticCurveTo(k * 11, -14, k * 15, -6)
            c.lineTo(k * 13, -4.4)
            c.lineTo(k * 12.6, -2.4)
            c.quadraticCurveTo(k * 7, -6, k * 3, -8)
            c.closePath()
          },
          '#c8ccd0',
          shade('#8e969c'),
        )
        fine(() => poly(c, [k * 13.4, -7, k * 15, -6, k * 13, -4.4, k * 12.6, -2.4, k * 11.6, -4.8], TIP))
        const d = frac(t * 1.3 + (k > 0 ? 0.5 : 0))
        c.save()
        c.globalAlpha *= 1 - d
        fine(() => ell(c, k * 13.4, -1.6 + d * 4, 0.8, 1.2, '#9adcf8'))
        c.restore()
      }
    // kısa kuyruk
    poly(c, [-8, -10, -13.6, -8.6, -13, -6.4, -7, -7], WHITE, SH)
    // gövde: iri, yuvarlak, göğsü kabarık
    ell(c, -1.4, -11, 9.4, 6.4, WHITE, SH, -0.12)
    dab(c, -4.6, -14.6, 3.4, 1.2, '#ffffff')
    // kapalı kanat: gri örtü tüyleri, ucu kara
    if (!spread && !out) {
      blob(
        c,
        () => {
          c.moveTo(3.6, -14.4)
          c.quadraticCurveTo(-3, -17.6 - flap, -11.6, -10.6 - flap)
          c.lineTo(-13.4, -8)
          c.quadraticCurveTo(-5, -5.6, 2.4, -8.6)
          c.closePath()
        },
        '#dfe3e4',
        shade(SH),
      )
      fine(() => poly(c, [-8.6, -9.4 - flap * 0.6, -11.6, -10.6 - flap, -13.4, -8, -9.6, -7.2], TIP))
      for (const j of [0, 1, 2]) stroke(c, [-6 + j * 3, -12.4 - flap * (1 - j * 0.3) + j * 0.5, -4.8 + j * 3, -8.6 + j * 0.2], 0.45, GREY, false)
    }
    // uzun boyun: S kıvrımı
    stroke(c, [1.4, -15, hx - 3.6, hy + 6, hx - 1.4, hy + 1.4], 4.4, WHITE)
    stroke(c, [1.9, -15.4, hx - 3.1, hy + 5.6], 1, '#ffffff', false)
    // baş
    ell(c, hx, hy, 3.6, 3.2, WHITE, SH)
    // kıvırcık tepe tüyü: enseden geriye üç bukle; saldırıda kabarır
    const puffy = mad(mood) ? 1.4 : out ? -0.6 : 0
    const sw = Math.sin(t * 4) * 0.3
    fine(() => puff(c, hx - 3.4, hy - 2.2 - puffy * 0.6, 2.2 + puffy * 0.3, 1.6 + puffy * 0.3, 6, 1.1, '#f4f6f4', '#c4ccd0'))
    for (const [dx, dy] of [[-4.6, -3.4], [-2.8, -4.2]] as const)
      stroke(c, [hx + dx + 0.8, hy + dy, hx + dx, hy + dy - 1.4 - puffy * 0.5 + sw, hx + dx - 1, hy + dy - 0.8 + sw], 0.45, '#8e98a0', false)
    // gaga: üst çene uzun, ucu kancalı; altında sarkan turuncu kese. Atarken ve saldırıda kese şişer, ağız açılır
    const open = mad(mood) || mood === 'dizzy' ? 1.4 : 0
    const gulp = b.move === 'throw' && (b.state === 'warn' || b.state === 'attack') ? 1.6 : mood === 'warn' ? 0.8 : 0
    const sag = out ? 1.6 : 0
    fine(() => {
      // kese
      blob(
        c,
        () => {
          c.moveTo(hx + 1.6, hy + 1)
          c.quadraticCurveTo(hx + 3, hy + 6.4 + gulp + sag, hx + 7.4, hy + 5.2 + gulp + sag)
          c.quadraticCurveTo(hx + 11.4, hy + 3.6 + gulp * 0.6, hx + 13, hy + 1.2 + open)
          c.lineTo(hx + 2, hy + 0.6 + open)
          c.closePath()
        },
        POUCH,
        shade('#c0601c', 0.7, -0.6),
      )
      stroke(c, [hx + 4, hy + 2.6 + gulp * 0.5, hx + 10, hy + 2.2 + open], 0.35, '#c8641e', false)
      // atışa hazırlanırken keseden balık kuyruğu taşar
      if (gulp > 1) {
        const w = Math.sin(t * 22) * 0.8
        poly(c, [hx + 12, hy + 1.4 + open, hx + 15.6, hy - 0.6 + w, hx + 15.2, hy + 3.4 + w], '#9ab8cc', '#5a7a90')
      }
      if (mood === 'dizzy') stroke(c, [hx + 5, hy + 1.6, hx + 6, hy + 4.6 + Math.sin(t * 11) * 0.5], 1.1, TONGUE)
      // üst çene
      blob(
        c,
        () => {
          c.moveTo(hx + 2, hy - 1.4)
          c.lineTo(hx + 12.6, hy - 0.4)
          c.quadraticCurveTo(hx + 14.4, hy + 0.2, hx + 13.2, hy + 1.6)
          c.lineTo(hx + 12.4, hy + 0.6)
          c.lineTo(hx + 2, hy + 0.6)
        },
        '#e8c8a0',
      )
      dab(c, hx + 13.1, hy + 0.6, 0.6, 0.6, '#e8582e')
    })
    stroke(c, [hx + 3, hy - 0.8, hx + 11.4, hy - 0.2], 0.3, '#fff0d8', false)
    // göz: soluk sarı halkalı; yanakta pembe
    if (mood !== 'sleep' && mood !== 'hurt' && mood !== 'down') dab(c, hx + 0.6, hy - 0.6, 2.4, 2.4, '#f6d8c0')
    eye(c, hx + 0.6, hy - 0.6, 1.8, mood, t)
    dab(c, hx + 1.6, hy + 1.6, 1, 0.6, BLUSH)
    aura(c, mood, t, hx - 4.6, hy - 4, hx + 14, hy - 1)
  },
  // Hamamcı Teyze: iri, tombul hamam teyzesi; başında pembe çizgili havlu türban, kırmızı-krem çizgili peştamal,
  // ayağında tahta nalın, bir elinde keçe kese, ötekinde bakır hamam tası; arkasında hamam buharı tüter.
  // Kayarken sabunlu mermerde öne eğilir, kesesini uzatır, ayağının altından köpük saçılır; atarken köpük topunu
  // başının üstüne kaldırır; sıçrarken tasını başından aşağı döker. Yorgunken türbanı yana kayar
  afyon: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const slide = b.state === 'attack' && b.move === 'charge'
    const toss = b.move === 'throw' && b.state === 'warn'
    const pour = b.move === 'hop' && (b.state === 'warn' || air)
    const SKIN = '#f2bf98'
    const SKIN_SH = '#c88a66'
    const PEST = '#c8343a'
    const PEST_SH = '#8e1e2a'
    const TOWEL = '#f8f4ec'
    const TOWEL_SH = '#cfc4b4'
    const KESE = '#8a5a3a'
    const TAS = '#e0a452'
    const TAS_SH = '#9a6428'
    // hamam buharı: başın ardında ağır ağır yükselen bulutlar
    for (let i = 0; i < 3; i++) {
      const k = frac(t * 0.35 + i / 3)
      c.save()
      c.globalAlpha *= 0.55 * Math.sin(k * Math.PI)
      dab(c, -9 + i * 5 + Math.sin(t + i) * 1.5, -20 - k * 16, 2.4 + k * 2.6, 2 + k * 2, '#ffffff')
      c.restore()
    }
    // kayarken ayağının altından saçılan sabun köpüğü
    if (slide)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 3 + i / 6)
        c.save()
        c.globalAlpha *= 1 - k
        fine(() => ell(c, -6 - k * 10 + (i % 2) * 2, -1.4 - k * 3 - (i % 3), 1 + (i % 3) * 0.5, 1 + (i % 3) * 0.5, '#f4fbff'))
        c.restore()
      }
    c.save()
    if (slide) c.rotate(0.14)
    // nalınlar ve tombul baldırlar
    for (const k of [-1, 1]) {
      const x = k * 4 - 0.6
      ell(c, x, -5, 2.4, 2.8, k < 0 ? SKIN_SH : SKIN, SKIN_SH)
      poly(c, [x - 3, -2.4, x + 3.6, -2.4, x + 3.2, 0, x - 2.8, 0], '#a8743e', '#6e4622')
      fine(() => poly(c, [x - 1.6, -3.6, x + 2.2, -3.6, x + 2.6, -2.2, x - 1.8, -2.2], '#5a3a5e'))
    }
    // arka kol: yanda tas tutar; tas dökerken başının üstüne kalkar (tas ve su o zaman başın önünde çizilir)
    const backHand: [number, number] = pour ? [-2.6, -34] : out ? [-11, -5] : [-11.4, -9]
    stroke(c, [-7, -17, pour ? -9 : -11, pour ? -25 : -13, backHand[0], backHand[1]], 3, SKIN_SH)
    const tas = () => {
      c.save()
      c.translate(backHand[0] + (pour ? 1.4 : 0), backHand[1] + (pour ? -1 : 2))
      c.rotate(pour ? 2.3 + Math.sin(t * 8) * 0.15 : 0.15)
      fine(() => {
        blob(
          c,
          () => {
            c.moveTo(-3.6, -1.2)
            c.lineTo(3.6, -1.2)
            c.quadraticCurveTo(3.2, 2.6, 0, 2.8)
            c.quadraticCurveTo(-3.2, 2.6, -3.6, -1.2)
          },
          TAS,
          shade(TAS_SH, 0.8, -0.6),
        )
        ell(c, 0, -1.2, 3.6, 0.9, '#f2c87a')
      })
      stroke(c, [-2.4, 0.6, 2.2, 0.6], 0.4, '#fff0c0', false)
      c.restore()
      ell(c, backHand[0], backHand[1], 1.8, 1.8, SKIN_SH)
    }
    if (!pour) tas()
    // omuzlar ve peştamal: koltuk altından dize, kırmızı üstüne krem çizgiler
    ell(c, 0.6, -18.6, 8.2, 3.4, SKIN, SKIN_SH)
    blob(
      c,
      () => {
        c.moveTo(-8.4, -18)
        c.quadraticCurveTo(-12.6, -13, -10.6, -6.8)
        c.quadraticCurveTo(-9, -2.6, 0.4, -2.6)
        c.quadraticCurveTo(9.8, -2.6, 11.2, -6.8)
        c.quadraticCurveTo(13, -13, 8.6, -18)
        c.closePath()
      },
      PEST,
      shade(PEST_SH),
    )
    for (const [y, hw] of [[-16, 10], [-12.6, 11.4], [-9.2, 11.2], [-5.8, 9.8]] as const) {
      stroke(c, [-hw + 0.6, y, hw + 0.6, y], 1.1, '#f4e2c4', false)
      stroke(c, [-hw + 0.9, y + 1, hw + 0.3, y + 1], 0.35, '#2e4a8a', false)
    }
    // peştamalın sıkıştırılmış ucu
    fine(() => poly(c, [5.4, -18.2, 8.6, -18, 7.6, -14.4], PEST, PEST_SH))
    dab(c, -6, -14, 1.6, 3.4, 'rgba(255,255,255,0.16)')
    // baş: yuvarlak, tombul yanaklı
    const hx = 2.4
    const hy = -23.6
    dab(c, hx - 4.6, hy + 1.6, 1.6, 1.2, '#3a2a2a')
    ell(c, hx, hy, 6, 5.6, SKIN, SKIN_SH)
    ell(c, hx - 4.6, hy + 0.6, 1.3, 1.7, SKIN, SKIN_SH)
    // havlu türban: başın üstünde kabarık sargı, pembe şeritli, önde kıvrım; yorgunken yana kayar
    c.save()
    c.translate(hx, hy - 3)
    if (out) c.rotate(-0.3)
    if (b.state === 'warn') c.translate(0, -Math.abs(Math.sin(t * 20)) * 0.6)
    ell(c, -0.6, -1.2, 6.8, 3.4, TOWEL, TOWEL_SH)
    ell(c, 0.4, -4.4, 4.6, 2.6, TOWEL, TOWEL_SH, -0.1)
    stroke(c, [-6, -0.4, -1, -3.2, 5.6, -1.6], 0.7, '#f08aa0', false)
    stroke(c, [-3.6, -4.2, 0.6, -6.2, 4.4, -4.8], 0.6, '#f08aa0', false)
    fine(() => ell(c, 4.6, -2.6, 1.6, 2, TOWEL, TOWEL_SH, 0.5))
    c.restore()
    // tastan dökülen su: türbanın üstünden iki yana şarıl şarıl
    if (pour) {
      tas()
      for (const k of [-1, 1]) {
        const w = Math.sin(t * 14 + k) * 0.6
        stroke(c, [0.4 + k * 0.6, -32.6, 1.4 + k * 4 + w, -30, 2 + k * 8.4 + w, -20], 1.3, 'rgba(150,220,248,0.9)', false)
      }
      for (let i = 0; i < 5; i++) {
        const k = frac(t * 2.4 + i / 5)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, 2 + (i % 2 ? 1 : -1) * (7 + k * 6), -24 + k * 20, 0.8, 1.1, '#9adcf8')
        c.restore()
      }
    }
    // yüz: iri gözler, düğme burun, benli yanak
    if (mood === 'calm' || mood === 'sleep') {
      c.strokeStyle = INK
      c.lineWidth = 0.7
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(hx + 0.2, hy - 2.6)
      c.quadraticCurveTo(hx + 1.6, hy - 3.6, hx + 3, hy - 2.8)
      c.moveTo(hx + 4.4, hy - 2.8)
      c.quadraticCurveTo(hx + 5.6, hy - 3.6, hx + 6.6, hy - 2.6)
      c.stroke()
    }
    eye(c, hx + 1.6, hy - 0.6, 1.7, mood, t)
    eye(c, hx + 5.4, hy - 0.6, 1.5, mood, t)
    ell(c, hx + 6.6, hy + 1.6, 1.3, 1.1, SKIN, SKIN_SH)
    dab(c, hx + 0.2, hy + 2.2, 1.5, 0.9, BLUSH)
    dab(c, hx + 6.4, hy + 3.2, 1.1, 0.7, BLUSH)
    dab(c, hx - 0.6, hy + 3.4, 0.35, 0.35, '#3a2a2a')
    mouth(c, hx + 4, hy + 3.4, 1.6, mood, t)
    aura(c, mood, t, hx - 4.4, hy - 6, hx + 8.4, hy + 1)
    // ön kol: kese eldiveni; kayarken ileri uzanır, atarken köpük topunu başının üstüne kaldırır
    const hand: [number, number] = toss ? [11, -28] : slide ? [15.4, -14] : out ? [11.8, -5] : [11.6, -9.6]
    stroke(c, [7.4, -17.4, toss ? 11.4 : slide ? 12 : 11, toss ? -22 : slide ? -15.4 : -13.6, hand[0], hand[1]], 3, SKIN)
    if (toss) {
      const s = 1 + Math.sin(t * 18) * 0.06
      fine(() => puff(c, hand[0] + 0.4, hand[1] - 3.6, 2.8 * s, 2.4 * s, 8, 1.3, '#ffffff', '#bfe4f8'))
      dab(c, hand[0] - 0.6, hand[1] - 4.6, 0.9, 0.6, '#e0f6ff')
    }
    fine(() => {
      // kese: başparmaklı eldiven, pürüzlü keçe dokusu, bileğinde krem şerit
      ell(c, hand[0] - 2.2, hand[1] - 0.4, 1.1, 1.6, KESE, '#5a3622', -0.5)
      blob(c, () => c.ellipse(hand[0] + 0.3, hand[1] - 0.6, 2.4, 3, 0.2, 0, Math.PI * 2), KESE, shade('#5a3622', 0.7, -0.6))
      for (const [dx, dy] of [[-0.6, -2], [0.9, -1.4], [-0.2, -0.2], [1.2, 0.4], [-0.8, 1], [0.5, -2.6]] as const) dab(c, hand[0] + dx, hand[1] + dy, 0.35, 0.25, '#b48058')
      stroke(c, [hand[0] - 1.6, hand[1] + 2.2, hand[0] + 2, hand[1] + 2.6], 0.9, '#e8d8b4')
    })
    c.restore()
  },
  // Bal Hırsızı Ayı: iri, tombul boz ayı; ağzının kenarında ve pençesinde akan bal, burnunun ucunda vızıldayan bir arı.
  // Sıçrarken bacaklarını toplar, petek atarken kolunu kaldırır, toslarken öne eğilir; yorulunca dili dışarıda soluklanır
  bingol: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const slide = b.state === 'attack' && b.move === 'charge'
    const toss = b.move === 'throw' && b.state === 'warn'
    const FUR = '#8e5c34'
    const FUR_SH = '#5e3a1e'
    const FUR_D = '#6e4426'
    const BELLY = '#d2a676'
    const MUZ = '#e6c69a'
    const HONEY = '#f4b42a'
    const HONEY_SH = '#c8841a'
    const run = slide && !air ? Math.sin(t * 22) * 1.6 : 0
    c.save()
    if (slide) c.rotate(0.12)
    // arka kol: gövdenin ardında, koyu
    stroke(c, [-6, -15, -11, out ? -8 : -11, -12, out ? -4 : -7], 4.6, FUR_D)
    ell(c, -12.2, out ? -3.6 : -6.6, 2.6, 2.2, FUR_D, FUR_SH)
    // arka ayaklar: sıçrarken toplanır, toslarken adımlar
    const tuck = air ? 3 : 0
    for (const k of [-1, 1]) {
      const x = k * 5.4 - 0.6
      const lift = k < 0 ? Math.max(0, run) : Math.max(0, -run)
      ell(c, x, -3.4 - tuck - lift, 3.6, 3.4, k < 0 ? FUR_D : FUR, FUR_SH)
      fine(() => ell(c, x + 1.2, -1.6 - tuck - lift, 2.6, 1.4, '#3a2416'))
      for (const dx of [-0.6, 0.8, 2.2]) dab(c, x + dx + 0.6, -1.9 - tuck - lift, 0.45, 0.35, '#c8a888')
    }
    // gövde: yuvarlak, tombul; göğüste açık kahve leke
    if (out) puff(c, -0.6, -11.6, 10.6, 8.6, 13, 2.4, FUR, FUR_SH)
    else ell(c, -0.6, -11.6, 11, 9.4, FUR, FUR_SH)
    ell(c, 2.6, -10.4, 5.8, 6.4, BELLY)
    for (const [x, y] of [[-6, -16], [-8, -10], [-4, -6]] as const) stroke(c, [x, y, x - 1.2, y + 1.4], 0.5, FUR_SH, false)
    // göbeğe damlamış bal
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(1, -15.4)
          c.quadraticCurveTo(4.6, -16.2, 6.4, -14.4)
          c.quadraticCurveTo(5.4, -12.4, 4.8, -11)
          c.quadraticCurveTo(4.2, -9.6, 3.6, -11.2)
          c.quadraticCurveTo(2.4, -13.2, 1, -15.4)
        },
        HONEY,
        shade(HONEY_SH, 0.6, -0.5),
      ),
    )
    dab(c, 2.6, -15, 1, 0.4, 'rgba(255,244,190,0.9)')
    // baş: sağa bakan iri yuvarlak baş, kulaklar, açık renk burun
    const hx = slide ? 7 : 5
    const hy = out ? -20 : slide ? -20.4 : -21.6
    for (const [ex, ey] of [[hx - 4.6, hy - 5.6], [hx + 3.2, hy - 6.4]] as const) {
      ell(c, ex, ey, 2.6, 2.4, FUR, FUR_SH)
      dab(c, ex + 0.3, ey + 0.3, 1.3, 1.2, '#c8907a')
    }
    ell(c, hx, hy, 7.6, 6.6, FUR, FUR_SH)
    dab(c, hx - 2.8, hy - 3.6, 2.6, 1.2, '#a8744a')
    ell(c, hx + 5.4, hy + 2.2, 4.4, 3.2, MUZ, '#c4a078')
    // burun: kalın, parlak
    fine(() => ell(c, hx + 8.6, hy + 0.8, 1.7, 1.3, '#2a1a12'))
    dab(c, hx + 8.1, hy + 0.3, 0.55, 0.35, '#ffffff')
    dab(c, hx - 1.4, hy + 2.6, 1.6, 1, BLUSH)
    eye(c, hx + 0.6, hy - 1.4, 1.75, mood, t)
    eye(c, hx + 4.8, hy - 1.6, 1.6, mood, t)
    mouth(c, hx + 6, hy + 3.6, 1.5, mood, t)
    // ağız kenarından süzülen bal: yanağa bulaşmış leke ve uzayıp kısalan damla
    if (!out || mood === 'dizzy') {
      const drip = 0.5 + 0.5 * Math.sin(t * 2.4)
      fine(() => {
        ell(c, hx + 2.4, hy + 3.4, 1.6, 1, HONEY)
        blob(
          c,
          () => {
            c.moveTo(hx + 1.6, hy + 3.8)
            c.lineTo(hx + 1.8, hy + 5 + drip * 1.4)
            c.arc(hx + 2.1, hy + 5.4 + drip * 1.4, 0.75, Math.PI, 0, true)
            c.lineTo(hx + 2.8, hy + 3.8)
            c.closePath()
          },
          HONEY,
        )
      })
      dab(c, hx + 1.9, hy + 3.1, 0.6, 0.3, 'rgba(255,244,190,0.9)')
    }
    aura(c, mood, t, hx - 6.6, hy - 4.4, hx + 10, hy + 0.4)
    // arı: burnun ucunda vızıldar; uykuda burnuna konmuş, kanatları ağır ağır
    {
      const sleep = mood === 'sleep'
      const bx = hx + 9.4 + (sleep ? 0 : Math.sin(t * 5.2) * 1.4)
      const by = hy - (sleep ? 1.2 : 3.4 + Math.cos(t * 7.4) * 0.9)
      const flap = Math.sin(t * (sleep ? 3 : 60)) * 0.5
      c.save()
      c.globalAlpha *= 0.85
      dab(c, bx - 0.5, by - 1.3 - flap * 0.4, 1, 1.4 + flap * 0.4, '#e8f6ff')
      dab(c, bx + 0.6, by - 1.2 + flap * 0.4, 0.9, 1.2 - flap * 0.3, '#e8f6ff')
      c.restore()
      fine(() => ell(c, bx, by, 1.5, 1.05, '#f6c43a'))
      c.fillStyle = '#2a1a12'
      c.fillRect(bx - 0.4, by - 0.95, 0.5, 1.9)
      c.fillRect(bx + 0.55, by - 0.8, 0.4, 1.6)
      dab(c, bx + 1.25, by - 0.15, 0.3, 0.3, '#2a1a12')
    }
    // ön kol: petek atarken başın üstüne kalkar; toslarken öne uzanır; yorgunken sarkar. Pençe bala bulanmış
    let px = 11
    let py = -10
    if (toss) {
      px = 4 + Math.sin(t * 20) * 0.6
      py = -31
    } else if (slide) {
      px = 15
      py = -14
    } else if (out) {
      px = 9
      py = -4
    } else if (air) {
      px = 12
      py = -17
    }
    stroke(c, [4, -15, (4 + px) / 2 + 1.6, (-15 + py) / 2, px, py], 4.8, FUR)
    if (toss) {
      // petek: altıgen gözlü altın parça, başın üstünde
      fine(() => {
        poly(c, [px - 4, py - 5.6, px + 3.4, py - 6.4, px + 4.4, py - 0.6, px - 3.2, py + 0.4], '#e8a826', '#b8761a')
        for (const [gx, gy] of [[-1.8, -4], [1.4, -4.4], [-0.6, -1.6], [2.4, -1.8]] as const) {
          c.beginPath()
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3
            c.lineTo(px + gx + Math.cos(a) * 1.15, py + gy + Math.sin(a) * 1.15)
          }
          c.closePath()
          c.fillStyle = '#f8cc50'
          c.fill()
          c.strokeStyle = '#a8681a'
          c.lineWidth = 0.35
          c.stroke()
        }
      })
    }
    ell(c, px, py, 2.9, 2.5, FUR, FUR_SH)
    // pençedeki bal: kaplayan altın, ucundan damla
    fine(() => ell(c, px + 0.8, py - 0.6, 2, 1.4, HONEY, HONEY_SH))
    if (!toss) {
      const k = frac(t * 0.8)
      c.save()
      c.globalAlpha *= 1 - k * k
      fine(() => ell(c, px + 1.2, py + 2 + k * 5, 0.7, 0.9, HONEY))
      c.restore()
    }
    for (const dy of [-1.4, 0, 1.4]) dab(c, px + 2.9, py + dy, 0.5, 0.32, '#f4ead8')
    c.restore()
  },
  // Buz Devi: Buzluk Mağarası’nın ağzından kopmuş dev; kaya bacaklar ve omuzlar, üstü mavi buz kristali, yüzünde
  // mavi parlayan gözler, çenesinden sarkıt sakal. Öfkelenince gözleri ve kristalleri parlar; yorulunca erir, damlar
  elazig: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const angry = mad(mood)
    const run = b.state === 'attack' && !air ? Math.sin(t * 20) * 1.6 : 0
    const lunge = b.state === 'attack' && !air ? 1.6 : 0
    const ROCK = '#7a6e66'
    const ROCK_SH = '#4a4038'
    const ROCK_HI = '#a0948a'
    const ICE = out ? '#c4dcea' : '#aee0f6'
    const ICE_SH = out ? '#86a8bc' : '#5aa0c8'
    const ICE_HI = '#eaf8ff'
    const GLOW = angry ? '#4ad0ff' : '#8ad8ff'
    const melt = out ? 1.4 : 0
    c.save()
    c.translate(lunge, 0)
    // bacaklar: iki kaba kaya blok
    for (const [x, st] of [[-6, run], [5.4, -run]] as const) {
      const lift = Math.max(0, st) + (air ? 1.6 : 0)
      blob(c, () => c.roundRect(x - 3.8, -9 - lift, 7.6, 8.8, 1.6), ROCK, shade(ROCK_SH))
      fine(() => poly(c, [x - 2.8, -7.8 - lift, x + 0.4, -8.2 - lift, x - 1, -5.6 - lift], ROCK_HI))
    }
    // arka kol: kaya kol, ucunda buz yumruk; öfkede kalkar
    const raise = angry ? 1 : 0
    const bfx = -14 + raise * 1.4
    const bfy = -10 - raise * 8
    stroke(c, [-11, -17.6, -14, -14.6 - raise * 3, bfx, bfy + 2], 4.4, '#6a5e56')
    poly(c, [bfx - 3, bfy - 2.6, bfx + 2.2, bfy - 3.4, bfx + 3.2, bfy + 1.8, bfx - 0.4, bfy + 3.8, bfx - 3.4, bfy + 1.4], ICE, ICE_SH)
    // gövde: alt yarısı kaya
    poly(c, [-10.6, -7.6, -12.8, -14, -11.4, -20, 11.6, -20.4, 12.8, -14, 10.8, -7.6, 0, -6.6], ROCK, ROCK_SH)
    fine(() => {
      poly(c, [-11, -15, -7.4, -17.4, -6, -12, -9.6, -10], '#8a7e74')
      poly(c, [7.6, -12.4, 11.6, -14.6, 10.4, -9, 7.2, -9.2], '#6a5e56')
    })
    stroke(c, [-6, -12, -3.4, -9.4, -4.6, -7.4], 0.45, ROCK_SH, false)
    // üstü: köşeli buz kristali kütlesi; tepesinde sivri kristaller
    poly(
      c,
      [-11.6, -19, -12.4, -24.6, -9.6, -29.2 + melt, -6.4, -27.2 + melt, -3.6, -32.6 + melt * 1.6, -0.4, -28.4 + melt, 3, -33.6 + melt * 1.8, 6.4, -28.6 + melt, 9.4, -31 + melt * 1.4, 12.2, -25.4, 12, -19.4, 0, -18],
      ICE,
      ICE_SH,
    )
    // kristal yüzleri: açık parlak kesikler
    fine(() => {
      poly(c, [-9.4, -27.4 + melt, -6.6, -26 + melt, -8.6, -22.4], ICE_HI)
      poly(c, [-3.4, -30.8 + melt * 1.6, -1.2, -27.8 + melt, -3.4, -26.4], ICE_HI)
      poly(c, [3.2, -31.6 + melt * 1.8, 5.2, -28.4 + melt, 3, -27.4], '#d4f0fc')
      poly(c, [9.4, -29.2 + melt * 1.4, 11, -25.6, 9, -25.8], '#d4f0fc')
    })
    stroke(c, [-11.4, -19.6, 11.6, -20], 0.6, ICE_SH, false)
    // kristaller öfkede ışıldar
    if (angry) {
      const k = 0.5 + 0.5 * Math.sin(t * (mood === 'warn' ? 26 : 10))
      c.save()
      c.globalAlpha *= 0.25 + 0.3 * k
      dab(c, 0, -26, 12, 7, '#bff0ff')
      c.restore()
    }
    // gözler: mavi parlayan, buzun içinde
    const ex = [-3.2, 4.4]
    const ey = -24.4 + melt * 0.6
    if (mood !== 'sleep' && mood !== 'hurt' && mood !== 'down' && !out) {
      const pulse = 2.8 + Math.sin(t * 5) * 0.3 + (angry ? 0.8 : 0)
      for (const x of ex) {
        c.save()
        c.globalAlpha *= 0.4
        dab(c, x, ey, pulse, pulse, GLOW)
        c.restore()
      }
    }
    for (const x of ex) {
      eye(c, x, ey, 2.4, mood, t, '#2a4a6a')
      if (mood === 'calm' || angry) {
        const g = mood === 'warn'
        dab(c, x + 2.4 * 0.3, ey + 2.4 * (g ? 0.2 : 0.1), 2.4 * (g ? 0.4 : 0.5), 2.4 * (g ? 0.4 : 0.5), GLOW)
        dab(c, x + 2.4 * 0.3, ey + 2.4 * (g ? 0.2 : 0.1), 2.4 * 0.24, 2.4 * 0.24, '#1a4a7a')
        dab(c, x + 2.4 * 0.05, ey - 2.4 * 0.25, 2.4 * 0.2, 2.4 * 0.2, '#ffffff')
      }
    }
    dab(c, -7.2, -20.8, 1.5, 0.9, 'rgba(240,140,170,0.45)')
    dab(c, 8.4, -20.8, 1.4, 0.9, 'rgba(240,140,170,0.45)')
    // ağız: kristalin altında
    mouth(c, 0.8, -20.6 + melt * 0.4, 2.2, mood, t, '#2a4a6a')
    // sarkıt sakal: çeneden sarkan buz dişleri; yorulunca erir, uçlarından damlar
    const beard: [number, number][] = [[-5, 4.2], [-2.6, 6.2], [0, 7.4], [2.6, 6], [5, 4.6], [7.2, 3]]
    for (const [x, len] of beard) {
      const l = len - melt * 1.6
      fine(() => poly(c, [x - 1.3, -18.4, x + 1.3, -18.4, x + 0.2, -18.4 + l], ICE, ICE_SH))
      if (!out) dab(c, x - 0.5, -17.6, 0.3, 0.9, ICE_HI)
    }
    if (out)
      for (const [i, [x, len]] of beard.entries()) {
        if (i % 2) continue
        const d = frac(t * 1.4 + i * 0.27)
        c.save()
        c.globalAlpha *= 1 - d
        fine(() => ell(c, x + 0.2, -18.4 + len - melt * 1.6 + 0.8 + d * 6, 0.7, 1, '#9adcf8'))
        c.restore()
      }
    // ön kol: kaya kol, buz yumruk
    const ffx = 14.6 + raise * 2.4
    const ffy = -9.6 - raise * 8
    stroke(c, [11.6, -17.6, 14.6, -14.6 - raise * 3, ffx, ffy + 2], 4.6, '#7a6e66')
    poly(c, [ffx - 3.2, ffy - 2.8, ffx + 2.6, ffy - 3.4, ffx + 3.6, ffy + 1.8, ffx - 0.4, ffy + 4, ffx - 3.8, ffy + 1.2], ICE, ICE_SH)
    fine(() => poly(c, [ffx - 2.2, ffy - 2, ffx + 1.2, ffy - 2.4, ffx - 0.2, ffy + 0.4], ICE_HI))
    // uyurken kristallerin üstüne kırağı
    if (mood === 'sleep') for (const [x, y] of [[-6, -27], [1, -29], [8, -27]] as const) dab(c, x, y, 1.6, 0.6, '#ffffff')
    c.restore()
    aura(c, mood, t, -9 + lunge, -27, ex[1] + 6 + lunge, -22, ex[0] - 5 + lunge)
  },
  // Malatya Kayısısı: turuncu, çilli, tek dişli gülüş; çevresinde bir arı döner
  malatya: (c, b, mood, t) => {
    const roll = b.state === 'attack' && b.move === 'charge' ? (b.x / 11) * b.dir : 0
    const air = b.y < b.floor - b.h - 2
    if (!air && !roll) feet(c, 4, '#b8601e')
    c.save()
    c.translate(0, -12)
    c.rotate(roll)
    stroke(c, [0, -10.6, 0.6, -14], 1.4, '#6a4a2e')
    poly(c, [0.6, -13.6, 7.6, -17.6, 6, -11.6], '#5aa03e', '#3a7028')
    stroke(c, [1.4, -13.6, 5.6, -15], 0.4, '#3a7028', false)
    fine(() => poly(c, [0.2, -13, -4.4, -15.4, -3.4, -11.6], '#4e8e36', '#3a7028'))
    ell(c, 0, 0, 11.6, 11, '#f6a23c', '#d0742a')
    // güneş gören yanak kızıl, dipte olgun koyuluk, kadife kabukta ışık
    dab(c, LIT * 5.6, 3, 5.4, 5, 'rgba(236,84,48,0.22)')
    dab(c, LIT * 7, 4.4, 3.2, 3, 'rgba(226,60,40,0.22)')
    dab(c, 0.6, 8.6, 8, 2.2, 'rgba(160,60,30,0.2)')
    dab(c, -LIT * 3.6, -4.6, 6, 4.6, 'rgba(255,214,130,0.3)')
    // çekirdek yarığı: koyu oluk, yanında ince ışık
    hair(c, [-0.6, -10.6, -3.6, -6, -4, -0.6, -2.6, 4.6], 0.9, '#d0742a')
    hair(c, [0.3, -10.2, -2.6, -6, -3, -0.8], 0.4, 'rgba(255,226,160,0.6)')
    dab(c, 0.2, -10.6, 1.6, 0.8, '#b85e22')
    for (const [x, y] of [[-7.6, 1.6], [-5.6, 5.6], [3.4, 6.6], [8.2, -2.4], [6.4, -6.6], [-8.4, -3.6]]) dab(c, x, y, 0.35, 0.35, 'rgba(200,100,42,0.7)')
    gloss(c, 0, 0, -5.4, -6.2, 2.8, 0.5)
    c.restore()
    if (!roll) {
      eye(c, 0.2, -14, 2.9, mood, t)
      eye(c, 7.2, -14, 2.6, mood, t)
      // çiller
      for (const [x, y] of [[-3.4, -10.4], [-2, -9.2], [-4.6, -9], [10, -10.2], [9, -9]]) dab(c, x, y, 0.4, 0.4, '#c8642a')
      if (mood === 'calm') {
        // tek dişli gülüş
        fine(() =>
          blob(
            c,
            () => {
              c.moveTo(0.4, -9)
              c.lineTo(7, -9)
              c.quadraticCurveTo(3.7, -3.4, 0.4, -9)
            },
            GOB,
          ),
        )
        c.fillStyle = '#fffaf0'
        c.fillRect(3, -8.8, 1.6, 1.5)
        aura(c, mood, t, -6, -22, 9, -11)
      } else face(c, 3.7, -8, 2.5, mood, t, -6, -22)
    }
    // arı: yorulunca tepesine konar
    if (mood !== 'sleep') {
      const sit = beat(mood)
      const bx = sit ? -6.6 : Math.cos(t * 3.4) * 15
      const by = sit ? -23.4 : -21 + Math.sin(t * 5.2) * 5
      // arının ardında noktalı uçuş izi
      if (!sit) for (let i = 1; i <= 3; i++) dab(c, Math.cos((t - i * 0.07) * 3.4) * 15, -21 + Math.sin((t - i * 0.07) * 5.2) * 5, 0.4, 0.4, `rgba(255,248,220,${0.6 - i * 0.15})`)
      fine(() => {
        ell(c, bx - 0.4, by - 1.5, 1.5, 1 + (sit ? 0 : Math.sin(t * 60) * 0.5), 'rgba(255,255,255,0.85)')
        ell(c, bx, by, 1.9, 1.4, '#f6c84a')
      })
      stroke(c, [bx - 0.5, by - 1.2, bx - 0.5, by + 1.2], 0.5, INK, false)
      stroke(c, [bx + 0.6, by - 1.2, bx + 0.6, by + 1.2], 0.5, INK, false)
    }
  },
  // Leblebi Tavası: bakır tava, hoplayan leblebiler, altında ocak ateşi, tahta kürek; soğuyunca rengi solar
  corum: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const cold = beat(mood) || mood === 'sleep'
    if (!air) feet(c, 6, '#5a3a24')
    // ocak ateşi: soğuyunca söner
    if (!cold) {
      const h = mad(mood) ? 9 : 6
      flame(c, -11.4, -3, 1.9, h, t)
      flame(c, 11.4, -3, 1.9, h * 0.9, t + 1)
      flame(c, 0, -0.4, 2.2, 3, t + 2)
    }
    // tahta kürek
    stroke(c, [7, -15, 11.6, -22.6], 1.2, '#c9a05a')
    fine(() => ell(c, 12.6, -24.4, 1.7, 2.4, '#d8b070', '#a8803e', 0.5))
    c.fillStyle = '#e8c878'
    c.strokeStyle = INK
    c.lineWidth = 0.6
    for (let i = 0; i < 6; i++) {
      const hop = b.state === 'tired' ? 0 : Math.abs(Math.sin(t * 7 + i * 1.3)) * (b.state === 'warn' ? 6 : 3)
      c.beginPath()
      c.arc(-8 + i * 3.2, -15.6 - hop, 1.5, 0, Math.PI * 2)
      c.fill()
      c.stroke()
    }
    stroke(c, [-12, -12, -19, -15], 2.6, '#5a3a24')
    blob(
      c,
      () => {
        c.moveTo(-13, -15)
        c.lineTo(13, -15)
        c.quadraticCurveTo(12, -3, 6, -2.6)
        c.lineTo(-6, -2.6)
        c.quadraticCurveTo(-12, -3, -13, -15)
      },
      cold ? '#a8785a' : '#d8703a',
      shade(cold ? '#7a5238' : '#9a4a20'),
    )
    stroke(c, [-12.4, -14.6, 12.4, -14.6], 1.4, cold ? '#c8a888' : '#f0a868', false)
    eye(c, -1.8, -10.4, 2.6, mood, t)
    eye(c, 5.2, -10.4, 2.6, mood, t)
    if (!cold) {
      dab(c, -6.4, -7, 1.7, 1.1, 'rgba(255,90,60,0.55)')
      dab(c, 9.6, -7, 1.5, 1.1, 'rgba(255,90,60,0.55)')
    }
    face(c, 1.8, -5.8, 2, mood, t, -9, -19)
    if (!cold) {
      // kızgın tavadan buhar
      c.strokeStyle = 'rgba(255,255,255,0.5)'
      c.lineWidth = 0.8
      c.beginPath()
      for (let i = 0; i < 2; i++) {
        const x = -4 + i * 8
        c.moveTo(x, -19)
        c.quadraticCurveTo(x + Math.sin(t * 4 + i) * 2, -22, x, -25)
      }
      c.stroke()
    }
  },
  // Fındık Kurdu: boğumlu krem gövde, yeşil zuruflu fındık miğferi; elinde delip oyduğu fındık
  ordu: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const inch = air ? 0 : Math.sin(t * 6) * 0.8
    // minik ayaklar
    if (!air) for (const x of [-8, -5, -2, 1, 4]) stroke(c, [x, -2.4, x + 0.4, -0.5], 1, '#c8b47e')
    ell(c, -6, -5, 5.2, 5, '#f2e2b4', '#c8b47e')
    ell(c, -1, -8 - inch, 5.6, 5.6, '#f6e8c0', '#c8b47e')
    ell(c, 4, -12.5, 6.8, 6.8, '#f6e8c0', '#c8b47e')
    stroke(c, [-7, -9.4, -5.4, -1], 0.5, '#c8b47e', false)
    stroke(c, [-3, -12.6 - inch, -0.6, -3], 0.5, '#c8b47e', false)
    // tombul boğumlar: her birinde parıltı, karında kırışık, sırtta soluk benek
    gloss(c, -6, -5, -1.8, -2.6, 1.2, 0.5)
    gloss(c, -1, -8 - inch, -1.8, -3, 1.3, 0.5)
    gloss(c, 4, -12.5, -3, -4, 1.2, 0.35)
    for (const [x, y] of [[-6.4, -2.4], [-1.6, -4.4 - inch], [3, -7.4]] as const) hair(c, [x - 1.6, y - 0.3, x, y + 0.4, x + 1.6, y - 0.2], 0.35, 'rgba(168,140,84,0.6)')
    for (const [x, y] of [[-8.6, -6.4], [-3.6, -10.4 - inch]] as const) dab(c, x, y, 0.5, 0.4, 'rgba(200,150,90,0.5)')
    // zuruf: miğferin altından taşan yeşil yapraklar
    fine(() => {
      for (const [x, y, k] of [[-3.4, -15.2, -1], [11.4, -15.2, 1]] as const) poly(c, [x, y - 1.6, x + k * 3.4, y + 0.6, x - k * 0.6, y + 1.6], '#7ab04a', '#4e8030')
    })
    blob(
      c,
      () => {
        c.moveTo(-3, -15)
        c.quadraticCurveTo(-2.4, -23.4, 4, -23.4)
        c.quadraticCurveTo(10.4, -23.4, 11, -15)
        c.quadraticCurveTo(4, -17.8, -3, -15)
      },
      '#a8693a',
      shade('#6e4220'),
    )
    // fındık kabuğu miğfer: boyuna damarlar, parlak tepe, dipte açık kuşak
    for (const x of [-0.4, 2.6, 5.6, 8.4]) hair(c, [4 + (x - 4) * 0.5, -22.6, x, -16.8], 0.3, 'rgba(110,66,32,0.5)')
    hair(c, [-2.2, -16.2, 4, -18.4, 10.2, -16.2], 0.7, 'rgba(232,200,150,0.7)')
    gloss(c, 4, -19.6, -3, -1.6, 1.5, 0.55)
    stroke(c, [4, -23.4, 4.6, -26], 1.2, '#6e4220')
    eye(c, 2.6, -13, 2.3, mood, t)
    eye(c, 8, -13, 2.1, mood, t)
    dab(c, -0.2, -9.8, 1.2, 0.8, BLUSH)
    mouth(c, 6, -8.8, 1.7, mood, t)
    if (mood === 'calm') fine(() => poly(c, [5.4, -8.2, 6.8, -8.2, 6.6, -6.6, 5.6, -6.6], '#fffaf0'))
    aura(c, mood, t, -3.6, -24, 11.4, -11.4, 0.6)
    // fındık: ortasında kurt deliği; yorulunca elinden düşer
    const nx = out ? 15.4 : 15.6
    const ny = out ? -2.6 : -10.4 + inch * 0.5
    if (!out) stroke(c, [10, -10.4, 13.6, -10 + inch * 0.5], 1.8, '#f2e2b4')
    fine(() => {
      ell(c, nx, ny, 2.8, 2.6, '#b8743a', '#7e4a20')
      poly(c, [nx - 2, ny - 1.6, nx, ny - 3.4, nx + 2, ny - 1.6], '#e0c08a')
    })
    gloss(c, nx, ny, -1.1, -0.6, 0.8, 0.55)
    dab(c, nx + 0.2, ny + 0.5, 0.8, 0.8, '#2e1a10')
  },
  // Hamsi Kralı: gümüş balık; taç, bordo mavi pelerin, kıvrık Karadeniz bıyığı
  trabzon: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const flop = mood === 'dizzy' ? Math.sin(t * 9) * 0.12 : air ? Math.sin(t * 14) * 0.1 : 0
    const out = beat(mood)
    c.save()
    c.translate(0, -8)
    c.rotate(flop)
    poly(c, [-10, 0, -16, -6 + Math.sin(t * 12) * 1.6, -14, 0, -16, 6 - Math.sin(t * 12) * 1.6], '#6a9ab8', '#42728e')
    blob(
      c,
      () => {
        c.moveTo(-11, 0)
        c.bezierCurveTo(-6, -9, 8, -9, 13, -1)
        c.bezierCurveTo(8, 8, -6, 8, -11, 0)
      },
      '#c8dce8',
      shade('#8aa8be'),
    )
    blob(
      c,
      () => {
        c.moveTo(-9, -1.6)
        c.bezierCurveTo(-4, -8.6, 8, -8.6, 12.4, -2)
        c.quadraticCurveTo(2, -4.6, -9, -1.6)
      },
      '#4a7ea4',
    )
    // pullar
    c.strokeStyle = 'rgba(90,130,160,0.8)'
    c.lineWidth = 0.5
    for (const [x, y] of [[-5, 1], [-1.6, 2.4], [-4, 4], [1.6, 0.6], [-7.4, 2.4], [0.6, 4.2], [-2.6, 0], [3.4, 3]]) {
      c.beginPath()
      c.arc(x, y, 1.5, 0.3, Math.PI - 0.3)
      c.stroke()
    }
    // gümüş pul parıltısı, yan çizgi, solungaç ve göğüs yüzgeci
    for (const [x, y] of [[-5, 1.6], [-1.6, 3], [1.6, 1.2], [-7.4, 3]] as const) dab(c, x - LIT * 0.5, y + 0.3, 0.5, 0.3, 'rgba(255,255,255,0.75)')
    hair(c, [-9.6, -0.6, -2, -1.6, 4.6, -0.4], 0.35, 'rgba(255,255,255,0.6)')
    hair(c, [4.4, -3.4, 3.2, 0.4, 4.6, 4], 0.5, 'rgba(66,114,142,0.8)')
    fine(() => poly(c, [1.6, 2.6, -1.6, 6.4 + Math.sin(t * 9) * 0.5, 3.2, 4.6], '#6a9ab8', '#42728e'))
    gloss(c, 0, -3.4, -2, -2.6, 2.6, 0.4)
    // pelerin: yorulunca yere serilir
    const fl = out ? 3 : Math.sin(t * 8) * 1.2
    blob(
      c,
      () => {
        c.moveTo(2.6, -7.6)
        c.lineTo(-6, -8.6)
        c.quadraticCurveTo(-12, -10.6 + fl, -17.6, -7.6 + fl * 1.6)
        c.lineTo(-16.6, -3.2 + fl * 1.6)
        c.quadraticCurveTo(-10, -6 + fl, -4.6, -4.8)
        c.quadraticCurveTo(0.6, -4.8, 3, -5.6)
      },
      '#8e1c3a',
      shade('#5e1026'),
    )
    stroke(c, [-17.4, -7.2 + fl * 1.6, -16.6, -3.6 + fl * 1.6], 1.2, '#4aa0d8')
    stroke(c, [2.4, -7.6, 3.2, -4.6], 1.9, '#fffaf0')
    // taç
    poly(c, [3.4, -7.6, 4, -13, 6.2, -9.8, 7.8, -13.8, 9.4, -9.6, 11.4, -12.4, 11.6, -6.6], '#f2c14e', '#b8862a')
    dab(c, 7.8, -8.6, 0.8, 0.8, '#d83c36')
    gloss(c, 7.8, -8.6, -0.25, -0.3, 0.4, 0.8)
    hair(c, [4.2, -8.2, 11, -7.4], 0.4, 'rgba(255,244,190,0.8)')
    hair(c, [-5.4, -8, -11, -8.6 + fl, -16.4, -6.4 + fl * 1.6], 0.4, 'rgba(255,170,190,0.45)')
    eye(c, 7.4, -2.2, 2.9, mood, t)
    mouth(c, 11.4, 2.2, 1.4, mood, t)
    // bıyık
    stroke(c, [12.6, 0.2, 10.2, 1.4, 7.6, 0.8, 6.8, out ? 3.4 : -0.8], 1, INK, false)
    aura(c, mood, t, 0.6, -10.6, 13.6, -1.4)
    c.restore()
  },
  // Ayaz Ata: kardan gövde, buzdan sakal, saçaklı mavi külah, çizgili atkı, kırmızı eldiven, donmuş havuç burun
  sivas: (c, b, mood, t) => {
    const slide = b.state === 'attack' && b.move === 'charge'
    const out = beat(mood)
    // arka kol
    stroke(c, [-8, -10, -12.6, out ? -7 : -13.4, -14, out ? -3.6 : -16.6], 0.9, '#6a4a2e')
    fine(() => ell(c, -14.2, out ? -3 : -17.4, 1.8, 1.8, '#d83c36', '#9e2430'))
    ell(c, 0, -7.4, 10, 7.6, '#f4f9ff', '#c0d4ea')
    // atkı
    const fl = Math.sin(t * 7) * (slide ? 2 : 0.8)
    stroke(c, [-4.6, -12.4, -9, -10.6 + fl, -12.4, -11.6 - fl], 2.2, '#d83c36')
    stroke(c, [-9.4, -11.6 + fl, -9, -9.6 + fl], 0.6, '#f6c84a', false)
    ell(c, 1, -17, 7.2, 6.6, '#f8fcff', '#c8daee')
    stroke(c, [-5.6, -12.8, 1, -11.4, 7.6, -13], 2.4, '#d83c36')
    for (const x of [-2.6, 1, 4.6]) stroke(c, [x, -13.2 + Math.abs(x - 1) * 0.12, x, -10.8 - Math.abs(x - 1) * 0.12], 0.6, '#f6c84a', false)
    // sakal
    blob(
      c,
      () => {
        c.moveTo(-2.4, -14.4)
        c.quadraticCurveTo(2, -6, 1.6 + Math.sin(t * 3) * 0.6, -4)
        c.quadraticCurveTo(7, -8, 7.6, -14.8)
        c.quadraticCurveTo(2.6, -13, -2.4, -14.4)
      },
      '#d2e8f8',
      shade('#9ec0dc'),
    )
    // külah ve saçakları
    poly(c, [-6, -21, 0, -31 + (slide ? 1 : 0), 8, -21.4], '#4a7ec0', '#2e5a94')
    ell(c, 0, -31, 1.7, 1.7, '#f8fcff')
    stroke(c, [-6.4, -21, 8.4, -21.4], 2.2, '#f8fcff')
    fine(() => {
      poly(c, [-6.6, -20.2, -5.6, -16.6, -4.6, -20.2], '#bfe4f8')
      poly(c, [-9.4, -6, -8.6, -3, -7.6, -6.2], '#bfe4f8')
    })
    eye(c, -0.4, -18.2, 2.2, mood, t)
    eye(c, 4.8, -18.2, 2, mood, t)
    // havuç burun, ucunda buz
    fine(() => {
      poly(c, [6.8, -17.2, 12.6, -15.6, 6.8, -14.8], '#f08a3a', '#c8642a')
      poly(c, [11, -15.6, 11.8, -12.8, 12.6, -15.4], '#bfe4f8')
    })
    mouth(c, 3, -12.6, 1.6, mood, t)
    aura(c, mood, t, -5.4, -26, 13, -16.6)
    // ön kol ve eldiven
    if (b.state === 'warn' && b.move === 'throw') {
      stroke(c, [8.6, -9.6, 12, -13.6], 0.9, '#6a4a2e')
      ell(c, 12.6, -16.4, 2.8, 2.8, '#ffffff', '#c0d4ea')
      fine(() => ell(c, 12.2, -13.4, 1.8, 1.8, '#d83c36', '#9e2430'))
    } else {
      stroke(c, [8.6, -9.6, 12.6, out ? -5 : -9], 0.9, '#6a4a2e')
      fine(() => ell(c, 13.6, out ? -4 : -9, 1.8, 1.8, '#d83c36', '#9e2430'))
    }
  },
  // Çıldır Kuğusu: bembeyaz gövde, S kıvrımlı uzun boyun, turuncu gaga ve kökünde kara yumru, kara ayaklar;
  // donmuş gölün soğuğuna ponponlu bere ve atkı. Tıslarken gagası açılır
  ardahan: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const flap = air ? Math.sin(t * 15) * 5 : 0
    const run = b.state === 'attack' && !air ? Math.sin(t * 24) * 1.6 : 0
    if (!air) feet(c, 3.6, '#3a3a42', run)
    const low = b.state === 'attack' && !air ? 5 : 0
    const hx = 10 + low
    const hy = -26 + low * 1.4
    // kuyruk tüyleri
    poly(c, [-11, -10, -16, -14.6, -13.6, -9, -16.4, -8.6, -11.6, -6], '#f8f6f0', '#c8ccd2')
    ell(c, -2, -9, 10.6, 7.4, '#f8f6f0', '#c8ccd2')
    poly(c, [-6, -11, -14, -15 - flap, -2, -5], '#e2e4e8', '#a8aeb8')
    // kanat tüyleri, göğüste kabarık tüy, karında serin gölge, sırtta parıltı
    for (const k of [0.3, 0.55, 0.8]) hair(c, [-6 + 4 * k, -11 + 6 * k, -14 + 8 * k, -15 - flap * (1 - k) + 6.4 * k], 0.4, '#a8aeb8')
    hair(c, [-5.6, -11.4, -13.4, -15.2 - flap], 0.45, 'rgba(255,255,255,0.8)')
    dab(c, 0, -3.8, 7.6, 1.8, 'rgba(110,120,160,0.18)')
    for (const [x, y] of [[4.4, -8], [6.4, -9.8], [2.6, -5.6], [5.8, -6.2]] as const) hair(c, [x - 1.1, y - 0.4, x, y + 0.5, x + 1.1, y - 0.4], 0.4, '#c8ccd2')
    gloss(c, -2, -9, -4.6, -4.6, 2.8, 0.45)
    stroke(c, [5, -12, 9.4 + low * 0.6, -16 + low, 6.8 + low, -21 + low * 1.2, 9 + low, -25 + low * 1.4], 4.4, '#f8f6f0')
    // atkı
    const fl = Math.sin(t * 9) * 1.2
    stroke(c, [4.6, -14.4, 2.4 + fl * 0.5, -10.4, 3 + fl, -7.4], 2, '#3a7ac8')
    stroke(c, [2.2 + fl, -8.6, 3.8 + fl, -8.2], 0.6, '#f4ead8', false)
    stroke(c, [3.4, -15.8, 8.8, -12.6], 2.8, '#3a7ac8')
    stroke(c, [5.4, -15.4, 6.2, -13.4], 0.6, '#f4ead8', false)
    ell(c, hx, hy, 4.2, 3.8, '#f8f6f0', '#c8ccd2')
    // gaga: saldırırken ve yorulunca açılır, dişleri görünür
    const open = mad(mood) || mood === 'dizzy' ? 1 : 0
    fine(() => {
      poly(c, [hx + 2.8, hy + 0.2, hx + 7.4, hy + 0.8 + open * 2.6, hx + 2.8, hy + 2.2 + open], '#d8742a')
      if (mood === 'dizzy') stroke(c, [hx + 4, hy + 1.4, hx + 5.4, hy + 5 + Math.sin(t * 11) * 0.5], 1.3, TONGUE)
      else if (open) stroke(c, [hx + 3.4, hy + 1.2, hx + 6.6, hy + 1.8], 1, TONGUE, false)
    })
    poly(c, [hx + 2.6, hy - 1.8, hx + 8.6, hy - 0.2, hx + 2.6, hy + 0.8], '#f08a3a', '#c05e1c')
    if (open) fine(() => poly(c, [hx + 3.4, hy + 0.5, hx + 4, hy + 1.5, hx + 4.6, hy + 0.3, hx + 5.2, hy + 1.2, hx + 5.8, hy + 0.1, hx + 6.4, hy + 0.9, hx + 7, hy - 0.2], '#fffaf0'))
    // gaga kökündeki kara yumru ve göze uzanan kara çizgi: kuğunun imzası
    ell(c, hx + 3, hy - 1.6, 1.5, 1.3, '#26262c')
    fine(() => stroke(c, [hx + 1.6, hy - 0.4, hx + 3, hy - 0.6], 1.2, '#26262c', false))
    eye(c, hx + 0.8, hy - 0.6, 2, mood, t)
    // ponponlu bere
    blob(
      c,
      () => {
        c.moveTo(hx - 4.2, hy - 1.6)
        c.bezierCurveTo(hx - 4.6, hy - 8, hx + 3.6, hy - 8, hx + 3, hy - 2.6)
        c.quadraticCurveTo(hx - 0.6, hy - 3.6, hx - 4.2, hy - 1.6)
      },
      '#d83c36',
      shade('#9e2430'),
    )
    // bere örgüsü: dikine ilmek çizgileri, kıvrık kenarda fitil
    for (const x of [-2.6, -0.6, 1.4]) hair(c, [hx + x, hy - 3.6, hx + x * 0.7 - 0.3, hy - 6.4], 0.35, 'rgba(120,24,36,0.55)')
    hair(c, [hx - 3.4, hy - 4.4, hx - 2.6, hy - 6.2, hx - 1, hy - 6.9], 0.4, 'rgba(255,190,170,0.6)')
    stroke(c, [hx - 4.2, hy - 1.8, hx - 0.6, hy - 3.4, hx + 3, hy - 2.8], 1.3, '#f4ead8')
    for (const x of [-3, -1.2, 0.8, 2.4]) hair(c, [hx + x, hy - 2.9 - (1.6 - Math.abs(x + 0.6)) * 0.3, hx + x + 0.2, hy - 2 - (1.6 - Math.abs(x + 0.6)) * 0.3], 0.3, 'rgba(160,140,110,0.7)')
    puff(c, hx - 0.8, hy - 7.6, 1.2, 1.2, 6, 0.8, '#f8fcff', '#c8ccd2')
    aura(c, mood, t, hx - 6, hy - 5, hx + 8.8, hy - 1)
  },
  // Dağ Delen Kazma: iki uçlu demir baş (pala bıyıklı), kayışlı ahşap sap, boynunda Şirin’in al yazması,
  // sapa kazınmış kalp; işarette ucu parlar, yorulunca uçları körelir
  amasya: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const asleep = mood === 'sleep'
    const aim = b.move === 'throw' && (b.state === 'warn' || b.state === 'attack')
    const strike = b.state === 'attack' && !air
    const lean = out ? 0.3 : asleep ? 0.16 : aim ? -0.16 : air ? Math.sin(t * 14) * 0.1 : strike ? Math.sin(t * 18) * 0.07 : 0
    if (!air) feet(c, 4.4, '#5a3c26', strike ? Math.sin(t * 22) * 1.4 : 0)
    c.save()
    c.rotate(lean)
    const GLOVE = '#e2a94a'
    const GLOVE_SH = '#b07a2a'
    // eller: yorgunken sarkar, havada açılır, atışta taşı kaldırır
    const hy = out ? -5.4 : air ? -14.4 : -8.6
    const hx = out ? 6.2 : air ? 8.8 : 7.6
    stroke(c, [-2.6, -11.6, -hx + 1.4, -11.2 + (air ? -1.6 : 0), -hx, hy], 1, '#8a5a34')
    fine(() => ell(c, -hx, hy, 1.9, 1.8, GLOVE, GLOVE_SH))
    // sap: aşağı doğru hafifçe kalınlaşır, dibinde demir bilezik
    blob(
      c,
      () => {
        c.moveTo(-3.4, -2.6)
        c.quadraticCurveTo(-3.6, -9, -2.9, -17)
        c.lineTo(2.9, -17)
        c.quadraticCurveTo(3.6, -9, 3.4, -2.6)
        c.quadraticCurveTo(0, -0.8, -3.4, -2.6)
      },
      '#bd8650',
      shade('#885a32'),
    )
    stroke(c, [-1.7, -4.6, -1.8, -9.4, -1.5, -13.6], 0.5, '#e0b27a', false)
    stroke(c, [1.5, -5.4, 1.7, -7.2], 0.35, '#885a32', false)
    stroke(c, [-3.3, -3.6, 0, -2.9, 3.3, -3.6], 1.3, '#9aa0aa')
    // deri kayış sargısı
    for (const y of [-5.6, -7.2, -8.8]) stroke(c, [-3.3, y, 3.3, y - 1.1], 0.5, '#5e3a22', false)
    // sapa kazınmış kalp
    dab(c, -0.4, -11.7, 0.75, 0.7, '#f06a80')
    dab(c, 0.7, -11.7, 0.75, 0.7, '#f06a80')
    c.fillStyle = '#f06a80'
    c.beginPath()
    c.moveTo(-1.05, -11.4)
    c.lineTo(0.15, -9.9)
    c.lineTo(1.35, -11.4)
    c.fill()
    // ön kol: atışta kaya elde
    if (aim && b.state === 'warn') {
      stroke(c, [2.6, -11.6, 6.6, -10.4, 8.4, -12.4], 1, '#8a5a34')
      fine(() => {
        poly(c, [6.6, -13.6, 8, -16.6, 11.2, -16.8, 12.6, -14.2, 11, -12.4, 7.8, -12.4], '#9a9a94', '#6e6e6c')
        ell(c, 8.6, -11.8, 1.9, 1.8, GLOVE, GLOVE_SH)
      })
    } else {
      stroke(c, [2.6, -11.6, hx - 1.4, -11.2 + (air ? -1.6 : 0), hx, hy], 1, '#8a5a34')
      fine(() => ell(c, hx, hy, 1.9, 1.8, GLOVE, GLOVE_SH))
    }
    // demir baş: ortada göz yuvası, iki yana kıvrılan sivri uçlar; yorulunca uçlar kısalıp körelir
    const tx = out ? 11 : 12.9
    const ty = out ? -17.6 : -15.4
    blob(
      c,
      () => {
        c.moveTo(-tx, ty)
        c.quadraticCurveTo(-8.8, -24.2, -5.2, -25.4)
        c.quadraticCurveTo(-4.8, -27.8, 0, -27.8)
        c.quadraticCurveTo(4.8, -27.8, 5.2, -25.4)
        c.quadraticCurveTo(8.8, -24.2, tx, ty)
        if (out) c.lineTo(tx - 0.9, ty + 1.5)
        c.quadraticCurveTo(8.4, -20.4, 5.2, -20)
        c.quadraticCurveTo(5.3, -15.4, 4.2, -15.2)
        c.lineTo(-4.2, -15.2)
        c.quadraticCurveTo(-5.3, -15.4, -5.2, -20)
        c.quadraticCurveTo(-8.4, -20.4, out ? -tx + 0.9 : -tx, out ? ty + 1.5 : ty)
      },
      out ? '#989ca6' : '#adb3bd',
      shade('#6c707c'),
    )
    stroke(c, [-9.6, -20.4, -6.6, -23.4, -4.4, -24.6], 0.6, '#e8ecf2', false)
    stroke(c, [-3.4, -26.6, 0, -27, 2.4, -26.8], 0.5, '#e8ecf2', false)
    if (out) {
      // körelmiş uçta çatlak ve dökülen kırıntı
      stroke(c, [tx - 0.4, ty + 0.6, tx - 1.6, ty - 0.2, tx - 1.4, ty + 1], 0.35, INK, false)
      stroke(c, [-tx + 0.4, ty + 0.6, -tx + 1.6, ty - 0.2, -tx + 1.4, ty + 1], 0.35, INK, false)
      dab(c, tx + 0.6, ty + 3 + ((t * 5) % 3), 0.5, 0.5, '#989ca6')
    } else if (mood === 'warn') {
      // bilenmiş uç ışıldar
      const g = 1.2 + Math.abs(Math.sin(t * 12)) * 1.5
      c.fillStyle = '#fffbe0'
      c.beginPath()
      c.moveTo(tx, ty - g)
      c.lineTo(tx + g * 0.28, ty - g * 0.28)
      c.lineTo(tx + g, ty)
      c.lineTo(tx + g * 0.28, ty + g * 0.28)
      c.lineTo(tx, ty + g)
      c.lineTo(tx - g * 0.28, ty + g * 0.28)
      c.lineTo(tx - g, ty)
      c.lineTo(tx - g * 0.28, ty - g * 0.28)
      c.fill()
    }
    // al yazma: beyaz benekli, düğümünün uçları rüzgârda
    const fl = Math.sin(t * 8) * 1.1
    stroke(c, [2.6, -14, 5.6 + fl * 0.5, -12.2, 5.2 + fl, -9.6], 1.3, '#d83c36')
    stroke(c, [2.6, -14, 6.6 + fl * 0.4, -13.8, 7.6 + fl * 0.8, -11.8], 1.1, '#e85a4a')
    stroke(c, [-3, -14.1, 3, -14.1], 1.9, '#d83c36')
    for (const x of [-1.8, 0, 1.8]) dab(c, x, -14.1, 0.32, 0.32, '#fff2dc')
    fine(() => ell(c, 2.9, -14, 1.1, 1.1, '#b82a2a'))
    eye(c, -2.5, -23.6, 2.15, mood, t)
    eye(c, 2.6, -23.6, 2.15, mood, t)
    face(c, 0.1, -17.4, 1.3, mood, t, -8.2, -25.4)
    // pala bıyık: yorulunca uçları sarkar
    const curl = out ? 1.2 : asleep ? 0.2 : -1
    stroke(c, [0.1, -20.7, -1.9, -20.1, -3.9, -20.5 + curl], 1.15, '#2e2018', false)
    stroke(c, [0.1, -20.7, 2.1, -20.1, 4.1, -20.5 + curl], 1.15, '#2e2018', false)
    c.restore()
    // kayaya vururken sıçrayan kıvılcım ve taş kırıntıları
    if (strike) {
      for (let i = 0; i < 4; i++) {
        const k = (t * 3.4 + i / 4) % 1
        const sx = (i % 2 ? -1 : 1) * (7 + k * 7 + i)
        const sy = -2.4 - k * 8 + k * k * 7
        if (i < 2) dab(c, sx, sy, 1 - k * 0.5, 1 - k * 0.5, `rgba(255,214,90,${(1 - k).toFixed(2)})`)
        else dab(c, sx, sy, 0.9, 0.7, `rgba(122,122,120,${(1 - k * k).toFixed(2)})`)
      }
    }
  },
  // Poyraz Değirmeni: badanalı taş kule, saz külah, ip çemberli sekiz kollu yelken çark, omzunda begonvil;
  // öfkelenince çark vınlar, yorulunca yelkenler toplanır ve çark durur
  mugla: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const still = out || mood === 'sleep'
    const fast = mad(mood) || air
    const run = b.state === 'attack' && b.move === 'charge' ? Math.sin(t * 22) * 1.6 : 0
    if (!air) feet(c, 5.2, '#8a6a4a', run)
    c.save()
    if (air) c.rotate(Math.sin(t * 10) * 0.06 + (b.state === 'attack' ? 0.14 : 0))
    // yelken çark gövdenin arkasında döner: sekiz kol, ip çember, dört üçgen yelken (fırıldak gibi)
    const R = 15
    c.save()
    c.translate(0, -21.5)
    c.rotate(still ? 0.3 + Math.sin(t * 1.6) * 0.03 : t * (fast ? 9.5 : 2.2))
    c.strokeStyle = '#8a6a4a'
    c.lineWidth = 0.4
    c.beginPath()
    for (let k = 0; k <= 8; k++) c.lineTo(Math.cos((k * Math.PI) / 4) * R, Math.sin((k * Math.PI) / 4) * R)
    c.stroke()
    for (let k = 0; k < 8; k++) {
      c.rotate(Math.PI / 4)
      stroke(c, [0, 0, 0, -R], k % 2 ? 0.45 : 0.75, '#7a5634')
      if (k % 2) continue
      if (still) {
        // yorgun: yelken kola sarılmış, ucu sarkar
        fine(() => poly(c, [0.5, -R + 0.8, 2.2, -R * 0.7, 1.6, -R * 0.42, 0.5, -4], '#e2dac8', '#c4bca8'))
        stroke(c, [0.4, -R * 0.62, 2.2, -R * 0.56], 0.3, '#8a6a4a', false)
        continue
      }
      // gergin yelken: kolun ucundan komşu kolun ortasına, oradan göbeğe
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(0.5, -R + 0.6)
            c.quadraticCurveTo(R * 0.44, -R * 0.78, R * 0.5, -R * 0.5)
            c.quadraticCurveTo(R * 0.2, -R * 0.24, 0.5, -3.4)
          },
          '#fdfaf2',
          shade('#d6cebc', 0.9, -0.7),
        ),
      )
      stroke(c, [1.4, -R + 2.6, R * 0.42, -R * 0.56], 0.45, '#3f7fd0', false)
    }
    c.restore()
    if (fast) {
      // vınlayan çarkın hız çizgileri
      c.strokeStyle = 'rgba(255,255,255,0.8)'
      c.lineWidth = 0.6
      c.lineCap = 'round'
      for (let i = 0; i < 3; i++) {
        const a = t * 13 + (i * Math.PI * 2) / 3
        c.beginPath()
        c.arc(0, -21.5, R + 1.6 + (i % 2) * 1.4, a, a + 0.9)
        c.stroke()
      }
    }
    // kule: yukarı doğru daralır
    blob(
      c,
      () => {
        c.moveTo(-9.4, -2)
        c.quadraticCurveTo(-8.8, -11, -7.2, -19)
        c.lineTo(7.2, -19)
        c.quadraticCurveTo(8.8, -11, 9.4, -2)
        c.quadraticCurveTo(0, -0.4, -9.4, -2)
      },
      '#f9f5ea',
      shade('#d0d5dc'),
    )
    // badananın döküldüğü yerde taş
    for (const [x, y, w] of [[5.4, -16.2, 1.5], [6.6, -7.6, 1.3], [-5.6, -15.8, 1.1]] as const) {
      dab(c, x, y, w, w * 0.6, '#d8ccb2')
      stroke(c, [x - w * 0.7, y + w * 0.5, x + w * 0.6, y + w * 0.55], 0.25, '#a89c84', false)
    }
    // Ege mavisi etek
    blob(
      c,
      () => {
        c.moveTo(-9.1, -5.4)
        c.quadraticCurveTo(0, -4.4, 9.1, -5.4)
        c.lineTo(9.4, -2)
        c.quadraticCurveTo(0, -0.4, -9.4, -2)
      },
      '#3f7fd0',
      shade('#2a5ea8'),
    )
    // saz külah: saçağı püsküllü
    blob(
      c,
      () => {
        c.moveTo(-9.6, -18)
        c.lineTo(-0.9, -28.6)
        c.quadraticCurveTo(0, -29.7, 0.9, -28.6)
        c.lineTo(9.6, -18)
        for (const [x, y] of [[7.6, -17.2], [6, -18.4], [4, -17.1], [2, -18.5], [0, -17], [-2, -18.5], [-4, -17.1], [-6, -18.4], [-7.6, -17.2]]) c.lineTo(x, y)
      },
      '#c79a58',
      shade('#8e6836'),
    )
    for (const [x0, x1] of [[-5.8, -2.2], [-2.6, -0.8], [1.4, 0.6], [4.6, 1.8]]) stroke(c, [x0, -19.2, x1, -25.4], 0.35, '#8e6836', false)
    stroke(c, [-3.4, -23.4, -1.2, -26.6], 0.4, '#ecca8e', false)
    // çarkın mili ve tepede flama
    fine(() => ell(c, 0, -22.6, 1.15, 1.15, '#7a5634'))
    const fl = Math.sin(t * (fast ? 16 : 7)) * 0.9
    stroke(c, [0, -29.2, 0, -33], 0.5, '#5a4630')
    fine(() => poly(c, [0.2, -33, -4.6, -32 + fl, 0.2, -30.6], '#d83c36'))
    // omuzdan sarkan begonvil
    stroke(c, [-9.2, -4, -8.9, -9.4, -7.8, -14.6, -6.4, -17.6], 0.45, '#4e8a3a', false)
    for (const [x, y, r, k] of [[-8.9, -6.2, 1.5, 0], [-7.4, -8, 1.2, 1], [-9.1, -10.4, 1.3, 1], [-7.6, -12.6, 1.5, 0], [-8.2, -15.2, 1.1, 1], [-6.2, -16.6, 1.3, 0], [-9.6, -3.4, 1.2, 0]] as const)
      dab(c, x, y, r, r * 0.85, k ? '#ee7ab4' : '#d8408a')
    for (const [x, y] of [[-6.6, -10.2], [-9.9, -13], [-6.8, -5.2]] as const) dab(c, x, y, 0.9, 0.45, '#5aa044')
    dab(c, -7.8, -12.8, 0.35, 0.35, '#fff2c0')
    dab(c, -8.8, -6.4, 0.35, 0.35, '#fff2c0')
    eye(c, -2.6, -13.4, 2.4, mood, t)
    eye(c, 3.2, -13.4, 2.4, mood, t)
    dab(c, -5, -10, 1.5, 0.95, BLUSH)
    dab(c, 6, -10, 1.5, 0.95, BLUSH)
    face(c, 0.4, -8.9, 1.9, mood, t, 5.6, -23)
    // atışa hazırlanırken külahın yanında zıplayan un çuvalı
    if (b.state === 'warn' && b.move === 'throw') {
      const hop = Math.abs(Math.sin(t * 13)) * 1.6
      fine(() => {
        blob(
          c,
          () => {
            c.moveTo(8.6, -20.6 - hop)
            c.quadraticCurveTo(7.6, -24.4 - hop, 9.8, -25.6 - hop)
            c.lineTo(9.2, -27.4 - hop)
            c.lineTo(12.6, -27.4 - hop)
            c.lineTo(12, -25.6 - hop)
            c.quadraticCurveTo(14.4, -24.4 - hop, 13.4, -20.6 - hop)
            c.quadraticCurveTo(11, -19.8 - hop, 8.6, -20.6 - hop)
          },
          '#f0e4c8',
          shade('#c8b890', 0.8, -0.6),
        )
      })
      stroke(c, [9.6, -25.7 - hop, 12.2, -25.7 - hop], 0.5, '#8a6a4a', false)
      for (let i = 0; i < 3; i++) {
        const k = (t * 2.2 + i / 3) % 1
        dab(c, 11 + (i - 1) * 2.4, -28.6 - hop - k * 4, 0.9 * (1 - k), 0.9 * (1 - k), 'rgba(255,255,255,0.8)')
      }
    }
    c.restore()
  },
  // Tepegöz: tek gözlü dev; pars postu, altın küpe, dikenli topuz, tek kaş, alt dişleri dışarıda
  bayburt: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const step = b.state === 'attack' && b.move === 'charge' ? Math.sin(t * 20) * 1.8 : 0
    if (!air) feet(c, 5.4, '#4e3a30', step)
    // dikenli topuz: yorulunca yere iner
    c.save()
    c.translate(-9, -13)
    c.rotate(out ? -2 : b.state === 'warn' ? -0.9 : 0.2)
    stroke(c, [0, 0, -3, -11], 2.4, '#6a4a2e')
    fine(() => {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.3
        poly(c, [-3.6 + Math.cos(a - 0.35) * 3.6, -13.6 + Math.sin(a - 0.35) * 3.6, -3.6 + Math.cos(a) * 6.4, -13.6 + Math.sin(a) * 6.4, -3.6 + Math.cos(a + 0.35) * 3.6, -13.6 + Math.sin(a + 0.35) * 3.6], '#c8ccd4')
      }
    })
    ell(c, -3.6, -13.6, 4, 4, '#8a8e98', '#585c66')
    c.restore()
    blob(
      c,
      () => {
        c.moveTo(-10, -3)
        c.bezierCurveTo(-15, -14, -10, -25, 0, -25.4)
        c.bezierCurveTo(10, -25, 15, -14, 10, -3)
        c.quadraticCurveTo(0, -1, -10, -3)
      },
      '#8a9a6a',
      shade('#5e6e44'),
    )
    // pars postu
    poly(c, [-10.6, -7.6, 10.6, -7.6, 10.4, -4.4, 7.4, -1.6, 5, -4, 2.2, -1.2, -0.6, -4, -3.4, -1.2, -6, -4, -8.4, -1.8, -10.6, -4.4], '#e0a84a', '#b07a2a')
    for (const [x, y] of [[-7, -5.6], [-2, -5.2], [3.4, -5.6], [8, -5.4]]) dab(c, x, y, 0.8, 0.6, '#4a2e1a')
    poly(c, [-8, -22.6, -11, -29, -5, -24.6], '#f0e6c8', '#c4b890')
    poly(c, [8, -22.6, 11, -29, 5, -24.6], '#f0e6c8', '#c4b890')
    // tepede üç tel saç, kulakta altın küpe
    for (const k of [-1, 0, 1]) stroke(c, [k * 1.2, -25.2, k * 2.6, -28.4 - (k ? 0 : 0.8)], 0.6, INK, false)
    c.strokeStyle = INK
    c.lineWidth = 1.5
    c.beginPath()
    c.arc(-12, -13.4, 1.5, 0, Math.PI * 2)
    c.stroke()
    c.strokeStyle = '#f2c14e'
    c.lineWidth = 0.8
    c.stroke()
    // koca tek göz, tek kaş
    eye(c, 1.6, -17.6, 5.2, mood, t)
    if (!mad(mood)) stroke(c, [-3.6, -23, 1.6, -24 + (out ? 1.4 : 0), 6.8, -23 + (out ? 1.6 : 0)], 1.5, '#3a2a22', false)
    mouth(c, 1.6, -10.2, 3, mood, t)
    if (mood === 'calm')
      fine(() => {
        poly(c, [-1.4, -9.6, -0.6, -12.2, 0.4, -9.3], '#fffaf0')
        poly(c, [3, -9.3, 4, -12.2, 4.8, -9.6], '#fffaf0')
      })
    aura(c, mood, t, 9.6, -24, 5.6, -12.4, -2.4)
  },
  // Kayseri Mantısı: dört köşesi tepede büzülmüş hamur bohçası; sırtında sarımsaklı yoğurt, üstünde pul biberli tereyağı
  kayseri: (c, b, mood, t) => {
    const roll = b.state === 'attack' && b.move === 'charge' ? (b.x / 11) * b.dir : 0
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const lift = b.state === 'warn' && b.move === 'throw'
    if (!air && !roll) feet(c, 5, '#c89a5a')
    // arka kol
    if (!roll) stroke(c, [-9.6, -8, -12.4, out ? -4 : -6.4, -13, out ? -2.6 : -8.6], 2.6, '#ecd2a0')
    c.save()
    c.translate(0, -11)
    c.rotate(roll)
    c.translate(0, 11)
    // hamur gövde
    blob(
      c,
      () => {
        c.moveTo(-11, -3)
        c.bezierCurveTo(-13.4, -11, -8.6, -17.4, -2.6, -18.6)
        c.lineTo(2.6, -18.6)
        c.bezierCurveTo(8.6, -17.4, 13.4, -11, 11, -3)
        c.quadraticCurveTo(0, 0.4, -11, -3)
      },
      '#f6e2b8',
      shade('#d6b47e'),
    )
    // büzgü kıvrımları
    c.strokeStyle = '#d6b47e'
    c.lineWidth = 0.6
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(-1.4, -18.4)
    c.quadraticCurveTo(-7, -16, -9.6, -9)
    c.moveTo(1.4, -18.4)
    c.quadraticCurveTo(7, -16, 9.8, -9)
    c.stroke()
    // sarımsaklı yoğurt: omuzlardan damla damla iner
    blob(
      c,
      () => {
        c.moveTo(-10.6, -12)
        c.quadraticCurveTo(-8.4, -17.6, -2.6, -18)
        c.lineTo(2.6, -18)
        c.quadraticCurveTo(8.4, -17.6, 10.6, -12)
        c.quadraticCurveTo(10, -9.6, 8.8, -11.2)
        c.quadraticCurveTo(7.8, -7.6, 6.4, -10.8)
        c.quadraticCurveTo(3.4, -11.8, 0.8, -11.2)
        c.quadraticCurveTo(-0.2, -8.4, -1.6, -11)
        c.quadraticCurveTo(-4.6, -11.8, -6.6, -11.2)
        c.quadraticCurveTo(-7.6, -8.6, -8.8, -11.4)
        c.quadraticCurveTo(-10, -11.2, -10.6, -12)
      },
      '#fbfaf2',
      shade('#d4d8d0'),
    )
    dab(c, -5, -15.6, 2.2, 0.9, '#ffffff')
    // dört hamur köşesi ve düğüm
    for (const k of [-1, 1])
      blob(
        c,
        () => {
          c.moveTo(k * 5, -17.4)
          c.quadraticCurveTo(k * 7.8, -19.6, k * 7.6, -22.2 + (out ? 1 : 0))
          c.quadraticCurveTo(k * 3.8, -21.6, k * 0.8, -19.4)
        },
        '#f6e2b8',
        shade('#d6b47e'),
      )
    blob(
      c,
      () => {
        c.moveTo(-2, -19)
        c.quadraticCurveTo(-1.6, -22.6, 0.2, -24.2 + (out ? 1.4 : 0))
        c.quadraticCurveTo(1.6, -22.4, 2, -19)
      },
      '#f6e2b8',
      shade('#d6b47e'),
    )
    ell(c, 0, -18.8, 2.6, 1.6, '#f0d6a4', '#d6b47e')
    // pul biberli tereyağı: yoğurdun üstünde kırmızı yol, biber pulları, bir tutam nane
    c.strokeStyle = 'rgba(214,58,30,0.85)'
    c.lineWidth = 1
    c.beginPath()
    c.moveTo(-8.6, -13.4)
    c.bezierCurveTo(-5, -16.4, -2, -12.2, 1.4, -14.8)
    c.bezierCurveTo(4, -16.6, 6.6, -12.8, 8.8, -14.4)
    c.stroke()
    for (const [x, y] of [[-6.4, -15.8], [-3.2, -13], [0.2, -16.6], [3.4, -13.4], [6.4, -15.6], [-8.6, -12], [8.4, -12.2]]) dab(c, x, y, 0.5, 0.4, '#a8201a')
    for (const [x, y] of [[-2, -16], [4.6, -16.2]]) dab(c, x, y, 0.6, 0.45, '#5a9a3a')
    c.restore()
    if (roll) {
      // yuvarlanırken arkasında yoğurt izi
      for (let i = 0; i < 3; i++) dab(c, -13 - i * 3, -1 - ((t * 20 + i) % 2) * 0.4, 1.4 - i * 0.3, 0.7, 'rgba(250,250,240,0.8)')
      return
    }
    eye(c, -0.4, -8, 2.6, mood, t)
    eye(c, 6.4, -8, 2.4, mood, t)
    dab(c, -3.6, -4.6, 1.7, 1.1, BLUSH)
    dab(c, 9.6, -4.8, 1.5, 1, BLUSH)
    face(c, 3.2, -3.8, 1.9, mood, t, -7, -20)
    // ön kol: yoğurt savuracaksa bir avuç yoğurdu başının üstüne kaldırır
    if (lift) {
      stroke(c, [9.4, -8, 12.4, -13.4], 2.6, '#ecd2a0')
      ell(c, 13, -17, 3, 2.6, '#fbfaf2', '#d4d8d0')
      dab(c, 12.2, -17.6, 0.6, 0.5, '#a8201a')
    } else stroke(c, [9.6, -8, 12.4, out ? -4 : -6.6, 13.2, out ? -2.6 : -9], 2.6, '#ecd2a0')
  },
  // Künefe Tepsisi: kulplu bakır tepside tel kadayıf; üstünde fıstık, şerbet parıltısı, buhar; soğuyunca solar
  hatay: (c, b, mood, t) => {
    const spin = b.state === 'attack' && b.move === 'charge'
    const air = b.y < b.floor - b.h - 2
    const cold = beat(mood) || mood === 'sleep'
    const turn = spin ? b.x / 3 : 0.5
    if (!air && !spin) feet(c, 6.4, '#7a3e1c')
    // kulplar tepsinin çevresinde döner: arkadaki önce, öndeki sonra çizilir
    const handle = (front: boolean) => {
      for (const a of [turn, turn + Math.PI]) {
        if (Math.sin(a) > 0 !== front) continue
        const x = Math.cos(a) * 13.6
        const y = -4.4 + Math.sin(a) * 2
        fine(() => {
          c.beginPath()
          c.ellipse(x, y, 1.6 + Math.abs(Math.sin(a)) * 1.4, 1.6, 0, 0, Math.PI * 2)
          c.strokeStyle = INK
          c.lineWidth = 2.2
          c.stroke()
          c.strokeStyle = '#d88a48'
          c.lineWidth = 1
          c.stroke()
        })
      }
    }
    handle(false)
    ell(c, 0, -6, 13, 3.4, '#9a4e22')
    // tel kadayıf
    const top = cold ? '#d8a050' : '#f2a43a'
    blob(
      c,
      () => {
        c.moveTo(-12, -5.6)
        c.bezierCurveTo(-12.6, -11.6, -9.4, -14.6, 0, -14.8)
        c.bezierCurveTo(9.4, -14.6, 12.6, -11.6, 12, -5.6)
        c.closePath()
      },
      cold ? '#c88a40' : '#e8862a',
      shade(cold ? '#946230' : '#b45a18'),
    )
    ell(c, 0, -13.2, 10.2, 2.4, top)
    // telleri: kısa kıvrık çizgiler
    c.lineCap = 'round'
    c.lineWidth = 0.5
    c.strokeStyle = cold ? '#a87038' : '#b85e1a'
    c.beginPath()
    for (let i = 0; i < 9; i++) {
      const x = -10 + i * 2.5
      const y = -10.8 + ((i * 7) % 3) * 1.2
      c.moveTo(x, y)
      c.quadraticCurveTo(x + 0.8, y - 1, x + 1.6, y + 0.2)
    }
    c.stroke()
    c.strokeStyle = cold ? '#ecc078' : '#ffd070'
    c.beginPath()
    for (let i = 0; i < 6; i++) {
      const x = -9 + i * 3.4
      c.moveTo(x, -12.6)
      c.quadraticCurveTo(x + 1, -13.6, x + 2, -12.8)
    }
    c.stroke()
    // fıstık serpintisi tepsiyle döner
    for (let i = 0; i < 7; i++) {
      const a = turn * 1 + i * 0.9
      const r = 3 + (i % 3) * 2.6
      dab(c, Math.cos(a) * r, -13.2 + Math.sin(a) * r * 0.22, 0.9, 0.55, i % 2 ? '#7ab04a' : '#5a9a34')
    }
    // şerbet parıltısı
    if (!cold) {
      const g = 0.55 + Math.sin(t * 5) * 0.25
      dab(c, -5.4, -13.8, 2, 0.6, `rgba(255,248,210,${g.toFixed(2)})`)
      dab(c, -9.4, -9, 0.7, 1.4, `rgba(255,236,170,${(g * 0.8).toFixed(2)})`)
    }
    // bakır tepsinin ön duvarı
    blob(
      c,
      () => {
        c.moveTo(-13, -6)
        c.quadraticCurveTo(0, -0.2, 13, -6)
        c.lineTo(11.6, -1.6)
        c.quadraticCurveTo(0, 1.4, -11.6, -1.6)
        c.closePath()
      },
      '#c8743a',
      shade('#8e4a22'),
    )
    c.strokeStyle = '#f2b070'
    c.lineWidth = 0.6
    c.beginPath()
    c.moveTo(-12, -5.2)
    c.quadraticCurveTo(-6, -2.6, -2, -2.6)
    c.stroke()
    for (const x of [-7, -2.4, 2.4, 7]) dab(c, x, -1.8 - Math.abs(x) * 0.12, 0.4, 0.4, '#8e4a22')
    handle(true)
    eye(c, -0.8, -9.4, 2.5, mood, t)
    eye(c, 5.6, -9.4, 2.3, mood, t)
    if (!cold) {
      dab(c, -4.4, -6.6, 1.5, 1, 'rgba(255,90,60,0.55)')
      dab(c, 9, -6.8, 1.3, 1, 'rgba(255,90,60,0.55)')
    }
    face(c, 2.4, -6.2, 1.8, mood, t, -8.6, -17)
    if (b.state === 'warn' && b.move === 'throw') {
      // savrulacak şerbet tepede köpürür
      const p = Math.abs(Math.sin(t * 12)) * 1.6
      fine(() => ell(c, 3, -17.4 - p, 2.6, 2, '#f6c24a', '#c8901e'))
      dab(c, 2.2, -18 - p, 0.7, 0.5, '#fff6d0')
    }
    if (spin) {
      // dönüş çizgileri
      c.strokeStyle = 'rgba(255,255,255,0.7)'
      c.lineWidth = 0.7
      c.beginPath()
      c.ellipse(0, -7, 15.6, 5, 0, 0.2, 1.4)
      c.moveTo(-15, -9)
      c.ellipse(0, -7, 15.6, 5, 0, Math.PI + 0.2, Math.PI + 1.4)
      c.stroke()
    }
    if (!cold) {
      // kızgın tepsiden buhar
      c.strokeStyle = 'rgba(255,255,255,0.55)'
      c.lineWidth = 0.8
      c.beginPath()
      for (let i = 0; i < 3; i++) {
        const x = -6 + i * 6
        const k = (t * 0.8 + i * 0.33) % 1
        c.moveTo(x, -16 - k * 2)
        c.quadraticCurveTo(x + Math.sin(t * 4 + i) * 2, -19 - k * 2, x, -22 - k * 2)
      }
      c.stroke()
    }
  },
  // Tatar Çiböreği: yarım ay hamur, tırtıklı çatal izli kenar, kabarcıklı altın kabuk; kızgın yağdan fırlar, sönünce yumuşar
  eskisehir: (c, b, mood, t) => {
    const dash = b.state === 'attack' && b.move === 'charge'
    const air = b.y < b.floor - b.h - 2
    const limp = beat(mood) || mood === 'sleep'
    if (!air && !dash) feet(c, 5.6, '#a8702a')
    c.save()
    if (dash) c.rotate(0.12)
    const rim = (k: number, bump: number) => {
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI
        const r = k * (1 + bump * Math.abs(Math.sin(a * 11)))
        const x = -Math.cos(a) * 12.4 * r
        const y = -1.6 - Math.sin(a) * 14.2 * r * (limp ? 0.94 : 1)
        if (i) c.lineTo(x, y)
        else c.moveTo(x, y)
      }
    }
    // tırtıklı yarım ay
    blob(
      c,
      () => {
        rim(1, 0.045)
        c.quadraticCurveTo(0, -0.2, -12.4, -1.6)
      },
      limp ? '#e0b46a' : '#eab252',
      shade(limp ? '#b48a48' : '#b87628'),
    )
    // kenar bandı ve çatal izleri
    c.save()
    c.strokeStyle = limp ? '#b48a48' : '#c08030'
    c.lineWidth = 0.6
    c.lineCap = 'round'
    c.beginPath()
    rim(0.84, 0)
    c.stroke()
    c.beginPath()
    for (let i = 1; i < 11; i++) {
      const a = ((i + 0.5) / 11) * Math.PI
      const x = -Math.cos(a)
      const y = -Math.sin(a)
      c.moveTo(x * 12.4 * 0.88, -1.6 + y * 14.2 * 0.88)
      c.lineTo(x * 12.4 * 0.98, -1.6 + y * 14.2 * 0.98)
    }
    c.stroke()
    c.restore()
    // kızarmış kabarcıklar ve yağ parıltısı
    for (const [x, y, r] of [[-6, -11, 1.3], [-2.4, -13.4, 0.9], [7.4, -10.4, 1.1], [-8.2, -6, 0.9], [4, -12.6, 0.8]]) {
      dab(c, x + 0.4, y + 0.4, r, r * 0.8, limp ? '#c89a50' : '#c8862e')
      dab(c, x, y, r, r * 0.8, limp ? '#eccb8a' : '#f8d282')
    }
    // kızarmış benekler, hamurun katlandığı yerde gölge, yağ parıltısı
    for (const [x, y] of [[-9.4, -3.4], [-5, -5.4], [0.6, -12], [9.6, -5.6], [5.6, -3], [-1.4, -2.4], [10, -8.6], [-7.4, -8.6]] as const) dab(c, x, y, 0.5, 0.4, limp ? 'rgba(160,110,50,0.5)' : 'rgba(176,96,30,0.55)')
    hair(c, [-10.6, -2.4, 0, -1.2, 10.6, -2.4], 0.6, 'rgba(120,70,20,0.3)')
    dab(c, LIT * 7, -5, 3.4, 3, 'rgba(150,70,40,0.12)')
    if (!limp) {
      gloss(c, 0, -8, -5.4, -3.4, 2.4, 0.55)
      gloss(c, 0, -8, 3.4, -5.6, 1, 0.35)
    }
    c.restore()
    eye(c, -0.2, -7.6, 2.6, mood, t)
    eye(c, 6.4, -7.6, 2.4, mood, t)
    dab(c, -3.6, -4.4, 1.6, 1, BLUSH)
    dab(c, 9.4, -4.6, 1.4, 1, BLUSH)
    face(c, 3.2, -3.8, 1.8, mood, t, -9, -15)
    if (dash) {
      // kızgın yağdan fırlarken sıçrayan damlalar
      for (let i = 0; i < 4; i++) {
        const k = (t * 3 + i / 4) % 1
        dab(c, -13 - k * 8, -3 - i * 2.4 + k * k * 4, 1 - k * 0.5, 0.8 - k * 0.4, `rgba(255,214,90,${(1 - k).toFixed(2)})`)
      }
    } else if (!limp) {
      c.strokeStyle = 'rgba(255,255,255,0.5)'
      c.lineWidth = 0.8
      c.beginPath()
      for (let i = 0; i < 2; i++) {
        const x = -3 + i * 6
        c.moveTo(x, -17.6)
        c.quadraticCurveTo(x + Math.sin(t * 4 + i) * 2, -20.6, x, -23.6)
      }
      c.stroke()
    }
  },
  // Taş Kartal: tümülüsün terasındaki kireçtaşı kartal heykeli canlanmış; blok blok yontulmuş kanatlar,
  // göğüste pul pul tüy oymaları, turuncu liken lekeleri, kancalı gaga. Dalarken ve toslarken kanatlarını açar;
  // yorulunca çatlakları açılır, kanatlarından taş tozu dökülür
  adiyaman: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const charge = b.move === 'charge' && (b.state === 'attack' || b.state === 'warn')
    const spread = (air || charge) && !out
    const LIME = '#e6d4b2'
    const LIME_SH = '#a88e70'
    const LIME_D = '#ccb48e'
    const CRACK = '#7e6650'
    const LICHEN = '#e0a03a'
    const BEAK = '#d4b07a'
    const flap = air && !out ? Math.sin(t * 8) * 3.4 : mood === 'warn' ? Math.sin(t * 26) * 1 : 0
    c.save()
    if (charge && b.state === 'attack') c.rotate(0.14)
    // kaide izi: ayakların altında kırık taş parçası
    if (!air) fine(() => poly(c, [-8, 0, -6.6, -1.8, 6.4, -1.8, 8, 0], '#c8b08c', '#8e7658'))
    // taş pençeler: kalın bacak, üç tırnak
    for (const k of [-1, 1]) {
      const x = k * 3.4 - 0.4
      const lift = air ? 2 : 0
      stroke(c, [x, -7, x + 0.4, -2.6 - lift], 2.6, k < 0 ? LIME_D : LIME)
      fine(() => {
        for (const d of [-1.4, 0, 1.4]) poly(c, [x + d - 0.6, -2.6 - lift, x + d + 0.8, -2.8 - lift, x + d + 1.4, -0.6 - lift, x + d + 0.2, -1.4 - lift], '#bca07a')
      })
    }
    // açık kanatlar: basamak basamak yontulmuş tüy blokları, uçları kademeli
    if (spread)
      for (const k of [-1, 1]) {
        const f = flap * (k > 0 ? 1 : 0.8)
        blob(
          c,
          () => {
            c.moveTo(k * 2, -16)
            c.quadraticCurveTo(k * 9, -25 - f, k * 19, -24 - f * 1.2)
            c.lineTo(k * 18, -20.6 - f)
            c.lineTo(k * 19.4, -18.4 - f)
            c.lineTo(k * 16.6, -16.4 - f * 0.8)
            c.lineTo(k * 17, -13.6 - f * 0.7)
            c.lineTo(k * 13, -12.4 - f * 0.5)
            c.quadraticCurveTo(k * 7, -10.4, k * 2, -10.6)
            c.closePath()
          },
          k > 0 ? LIME : LIME_D,
          shade(LIME_SH),
        )
        // tüy sıraları: oyma çizgileri ve blok derzleri
        for (let j = 0; j < 4; j++) {
          const x0 = k * (5 + j * 3.4)
          stroke(c, [x0, -19.6 - f * (0.3 + j * 0.2) + j * 0.4, x0 + k * 1.6, -13 - f * 0.4 + j * 0.3], 0.4, CRACK, false)
        }
        stroke(c, [k * 4, -17, k * 11, -20.6 - f * 0.9, k * 17, -21 - f * 1.1], 0.4, CRACK, false)
        dab(c, k * 9, -21.4 - f, 2.6, 0.7, 'rgba(255,248,230,0.7)')
        dab(c, k * 13.4, -16.4 - f * 0.7, 1, 0.7, LICHEN)
      }
    // kırık taş kanatlar (yorgun): iki yana sarkmış, uçları çatlamış
    if (out)
      for (const k of [-1, 1]) {
        poly(c, [k * 3, -15, k * 11, -14, k * 15, -6, k * 12.6, -4.4, k * 12.8, -2.6, k * 8, -6, k * 3, -8.6], LIME_D, LIME_SH)
        stroke(c, [k * 9, -13.4, k * 10.4, -9, k * 12.4, -6.4], 0.45, CRACK, false)
        stroke(c, [k * 5.4, -12.8, k * 7, -8.4], 0.4, CRACK, false)
      }
    // kuyruk: geriye uzanan yelpaze, oyma tüy çizgileri
    poly(c, [-7, -9.6, -14.4, -6.4, -14.6, -3.6, -13, -2.4, -6.4, -5.4], LIME_D, LIME_SH)
    for (const y of [-6.4, -4.4]) stroke(c, [-8, y + 0.4, -13.6, y], 0.4, CRACK, false)
    // gövde: dolgun, dik duran heykel gövdesi
    ell(c, -0.6, -11, 8, 8.4, LIME, LIME_SH)
    dab(c, -3.4, -15.4, 3, 1.4, 'rgba(255,250,236,0.75)')
    // göğüs: pul pul oyulmuş tüyler
    c.strokeStyle = 'rgba(126,102,80,0.6)'
    c.lineWidth = 0.4
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 3 - (row === 2 ? 1 : 0); i++) {
        c.beginPath()
        c.arc(1.6 + i * 2.2 + row * 0.6, -14 + row * 2.6, 1.1, 0.2, Math.PI - 0.2)
        c.stroke()
      }
    // kapalı kanat: yan tarafta blok tüyler
    if (!spread && !out) {
      blob(
        c,
        () => {
          c.moveTo(2.6, -15.6)
          c.quadraticCurveTo(-3.6, -17.4 - flap, -10.6, -10.4 - flap)
          c.lineTo(-12, -6.6)
          c.lineTo(-9.4, -6.8)
          c.lineTo(-8.6, -4.6)
          c.quadraticCurveTo(-2, -5.4, 2, -8.8)
          c.closePath()
        },
        LIME_D,
        shade(LIME_SH),
      )
      for (const j of [0, 1, 2]) stroke(c, [-7 + j * 3, -12.6 - flap * (1 - j * 0.3) + j * 0.4, -6 + j * 3, -6.6 + j * 0.2], 0.45, CRACK, false)
      stroke(c, [1.4, -13.4, -5, -13.6 - flap * 0.6, -9.6, -9.6 - flap], 0.4, CRACK, false)
    }
    // liken lekeleri ve taş çatlakları (yorgunken daha çok)
    dab(c, -5.4, -7.4, 1.3, 0.8, LICHEN)
    dab(c, 3.4, -5, 0.9, 0.6, LICHEN)
    stroke(c, [-2.4, -18.4, -1.2, -15.6, -2.6, -13], 0.45, CRACK, false)
    if (out) {
      stroke(c, [3.6, -17, 2.4, -13, 4, -9.6, 2.8, -6.4], 0.5, CRACK, false)
      stroke(c, [-5.6, -14, -3.6, -11.6, -5, -8.6], 0.45, CRACK, false)
    }
    // baş: iri yuvarlak kartal başı, alnında taş kaş çıkıntısı
    const hx = 5 + (charge ? 1.4 : 0) + (out ? -0.6 : 0)
    const hy = out ? -17.6 : -20.6
    ell(c, hx, hy, 4.8, 4.4, LIME, LIME_SH)
    dab(c, hx - 2.2, hy - 2.4, 1.8, 0.9, 'rgba(255,250,236,0.8)')
    // ense tüyleri: geriye uzanan üç sivri tutam
    poly(c, [hx - 3.6, hy - 2.6, hx - 7.6, hy - 3.8, hx - 6, hy - 1.6, hx - 8, hy - 0.4, hx - 4, hy + 0.6], LIME_D, LIME_SH)
    // gaga: kancalı, saldırıda ve yorgunken açılır; yorgunken dil sarkar
    const open = mad(mood) ? 1.3 : mood === 'dizzy' ? 1.1 : 0
    fine(() => {
      if (open > 0) {
        poly(c, [hx + 3, hy + 1, hx + 7.2, hy + 1.4 + open * 0.6, hx + 6.4, hy + 2.4 + open, hx + 3, hy + 2.6], '#c49c66')
        ell(c, hx + 5, hy + 1.5 + open * 0.5, 1.6, 0.6 + open * 0.3, GOB)
        if (mood === 'dizzy') stroke(c, [hx + 5, hy + 2, hx + 5.6, hy + 4.4 + Math.sin(t * 11) * 0.5], 1, TONGUE)
      }
      blob(
        c,
        () => {
          c.moveTo(hx + 2.6, hy - 1.8)
          c.quadraticCurveTo(hx + 7.4, hy - 2.4, hx + 8.4, hy + 0.6)
          c.quadraticCurveTo(hx + 8.6, hy + 2.6, hx + 7.2, hy + 2.8)
          c.quadraticCurveTo(hx + 7.4, hy + 1.2, hx + 6.4, hy + 1 - (open ? 0 : -0.6))
          c.lineTo(hx + 2.8, hy + 1.4)
          c.closePath()
        },
        BEAK,
        shade('#9a7a4e', 0.6, -0.5),
      )
      dab(c, hx + 5, hy - 1.2, 1.4, 0.4, 'rgba(255,244,214,0.85)')
    })
    // taş kaş: gözün üstünde çıkıntı (öfke kaşı gözün kendi çizgisiyle gelir)
    stroke(c, [hx - 1.4, hy - 2.8, hx + 1.6, hy - 2.9, hx + 3.2, hy - 2.2], 0.9, LIME_SH, false)
    eye(c, hx + 1.2, hy - 0.6, 1.7, mood, t)
    dab(c, hx + 0.4, hy + 2, 1, 0.6, BLUSH)
    aura(c, mood, t, hx - 5, hy - 4, hx + 9, hy - 0.4)
    c.restore()
    // yorgunken kanatlardan ve gövdeden dökülen taş tozu
    if (out || b.state === 'tired')
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 0.9 + i / 6)
        const x = -12 + ((i * 37) % 24) + Math.sin(k * 6 + i) * 0.8
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, x, -10 + k * 12, 0.7 - k * 0.3, 0.7 - k * 0.3, i % 2 ? '#d8c4a0' : '#b49c7c')
        c.restore()
      }
  },
  // Taşköprü Sarımsağı: tarladan kopmuş dev sarımsak başı; dolgun beyaz dişler, mor damarlar, tepede kurumuş kâğıt sap,
  // altında kök bıyıkları ayak gibi. Etrafında yeşil koku kıvrımları tüter; atmaya hazırlanınca tepesinden bir diş fırlar,
  // toslarken yuvarlanır. Yorulunca kokusu biter, gözü yaşarır
  kastamonu: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const roll = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const SKIN = out ? '#ece4dc' : '#f6f0e6'
    const SKIN_SH = '#c4b2b4'
    const BACK = '#e4d8d4'
    const PURPLE = '#a86aa8'
    const PURPLE_D = '#7e4a86'
    const PAPER = '#d8c49a'
    const ROOT = '#c8ac7e'
    // koku kıvrımları: arkada tüten yeşil dalgalar; yorgunken söner
    if (!out && mood !== 'sleep') {
      c.save()
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.6 + i / 3)
        c.globalAlpha = 0.55 * Math.sin(k * Math.PI) * (mad(mood) ? 1.3 : 1)
        const x0 = -10 + i * 8
        c.strokeStyle = '#9ad86a'
        c.lineWidth = 1
        c.lineCap = 'round'
        c.beginPath()
        c.moveTo(x0, -20 - k * 10)
        c.quadraticCurveTo(x0 + 2.4, -23 - k * 10, x0, -26 - k * 10)
        c.quadraticCurveTo(x0 - 2.4, -29 - k * 10, x0 + 0.4, -32 - k * 10)
        c.stroke()
      }
      c.restore()
    }
    // yürürken kök ayakları adımlar
    const step = roll ? 0 : b.state === 'move' ? Math.sin(t * 14) * 1.2 : 0
    c.save()
    if (roll) {
      // yuvarlanırken gövde döner, kökler toplanır
      c.translate(0, -11)
      c.rotate(t * 14)
      c.translate(0, 11)
    }
    // sap: tepede kurumuş, kâğıt gibi; ucu kıvrık, hafif sallanır
    const sw = Math.sin(t * 2.4) * 0.8
    stroke(c, [0.4, -20, 0.6 + sw * 0.4, -25, -0.6 + sw, -28.6], 2.2, PAPER)
    stroke(c, [-0.6 + sw, -28.6, -2.6 + sw, -29.4, -3.2 + sw, -27.8], 1.2, PAPER)
    stroke(c, [0.9, -21, 1.2 + sw * 0.4, -26], 0.4, '#a88e60', false)
    // gövde: arkada kalan dişler, sonra öndeki dişler (soldan sağa ışık)
    ell(c, -1, -10.6, 11.2, 10.2, BACK, SKIN_SH)
    blob(
      c,
      () => {
        c.moveTo(-1, -21.4)
        c.quadraticCurveTo(-11, -18.6, -11, -9.6)
        c.quadraticCurveTo(-10, -1.6, -1, -1)
        c.quadraticCurveTo(8.8, -1.6, 9.8, -9.6)
        c.quadraticCurveTo(9.6, -18.6, -1, -21.4)
      },
      SKIN,
      shade(SKIN_SH),
    )
    // diş sınırları: tepeden tabana kavisli çizgiler
    for (const [x0, bend] of [[-6, -3], [-1.6, -0.8], [3.4, 1.8]] as const)
      stroke(c, [-0.6, -20.6, x0 + bend, -11, x0 * 0.7, -1.6], 0.55, SKIN_SH, false)
    // mor damarlar: dişlerin dibinden yukarı incelen
    for (const [x0, h] of [[-8.4, 8], [-4, 10], [0.8, 9], [6, 7]] as const) {
      stroke(c, [x0, -2.4, x0 + 0.6, -2.4 - h * 0.6, x0 + 1.4, -2.4 - h], 0.5, PURPLE, false)
      stroke(c, [x0 + 0.8, -2.2, x0 + 1.2, -2.2 - h * 0.35], 0.35, PURPLE_D, false)
    }
    dab(c, -5.4, -15.4, 2.6, 1.6, 'rgba(255,255,255,0.85)')
    dab(c, -7.6, -10, 0.9, 2.2, 'rgba(255,255,255,0.6)')
    // taban: kurumuş kök tablası ve altında iki demet kök bıyığı (ayak); yuvarlanırken toplanır
    ell(c, -1, -1.4, 3.4, 0.9, '#cbb084', '#9a7e56')
    if (!roll)
      for (const k of [-1, 1]) {
        const x = k * 4 - 1
        const lift = k < 0 ? Math.max(0, step) : Math.max(0, -step)
        for (const d of [-1.5, -0.5, 0.5, 1.5]) stroke(c, [x + d * 0.5, -2, x + d * 0.9, -0.8 - lift, x + d * 1.5, 0 - lift], 0.6, ROOT, false)
        stroke(c, [x - 1.6, -1.2, x + 1.6, -1.2], 0.9, '#b89a6e', false)
      }
    // atış işareti: tepeden yükselen bir diş, titrer
    if (toss) {
      const lift = 3 + Math.abs(Math.sin(t * 10)) * 1.2
      fine(() => {
        blob(
          c,
          () => {
            c.moveTo(3.6, -18 - lift)
            c.quadraticCurveTo(9.6, -18.6 - lift, 7.4, -25.6 - lift)
            c.quadraticCurveTo(2.2, -23.4 - lift, 3.6, -18 - lift)
          },
          '#fbf6ec',
          shade('#c4b2b4', 0.6, -0.5),
        )
        stroke(c, [5, -19 - lift, 6.6, -24 - lift], 0.4, PURPLE, false)
      })
    }
    // yüz: öndeki dişte; gözler iri, yanaklar pembe
    const fx = 2.4
    const fy = out ? -10.4 : -11.4
    eye(c, fx - 1.8, fy - 1.6, 1.9, mood, t)
    eye(c, fx + 3.4, fy - 1.8, 1.7, mood, t)
    dab(c, fx - 3.6, fy + 1.6, 1.3, 0.8, BLUSH)
    dab(c, fx + 5.4, fy + 1.4, 1.1, 0.7, BLUSH)
    mouth(c, fx + 1, fy + 2.8, 1.7, mood, t)
    // gözü yaşarır: yorgunken iki yandan süzülen yaş, kokusu bitmiş
    if (mood === 'dizzy' || mood === 'hurt') {
      for (const [ex, dir] of [[fx - 3.4, -1], [fx + 5.2, 1]] as const) {
        const k = frac(t * 1.4 + (dir > 0 ? 0.5 : 0))
        c.save()
        c.globalAlpha *= 1 - k * 0.6
        fine(() => ell(c, ex + dir * 0.3, fy - 0.6 + k * 6, 0.65, 0.9 + k * 0.3, '#9adcf8'))
        c.restore()
      }
    }
    c.restore()
    aura(c, mood, t, -8.4, -17.4, fx + 6.2, fy + 0.4)
  },
  // Lale Desenli Vazo: çini fırınından çıkmış dev vazo; beyaz sır, kobalt ve firuze şeritler, gövdede kırmızı lale,
  // iki kulp. Saldırıda yan yatıp yuvarlanır, atışta ağzından çini kırığı yükselir, yorulunca sırrı çatlar
  kutahya: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const roll = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const GLAZE = out ? '#ece6dc' : '#f6f2e8'
    const GLAZE_SH = '#b8b6c4'
    const COB = '#2f62b0'
    const COB_D = '#1e4486'
    const TUR = '#3aa6b4'
    const RED = '#d8402e'
    const LEAF = '#3e8a4a'
    // fırından çıkmış sıcaklık: arkada titreyen ılık hava; yorgunken söner
    if (!out && mood !== 'sleep') {
      c.save()
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.7 + i / 3)
        c.globalAlpha = 0.4 * Math.sin(k * Math.PI) * (mad(mood) ? 1.4 : 1)
        const x0 = -7 + i * 7
        c.strokeStyle = '#ffc890'
        c.lineWidth = 0.9
        c.lineCap = 'round'
        c.beginPath()
        c.moveTo(x0, -27 - k * 9)
        c.quadraticCurveTo(x0 + 2, -30 - k * 9, x0, -33 - k * 9)
        c.stroke()
      }
      c.restore()
    }
    c.save()
    if (roll) {
      // yan yatar ve gövdesinin üstünde döner
      c.translate(0, -11)
      c.rotate(t * 13)
      c.scale(0.86, 0.86)
      c.translate(0, 11)
    }
    // kulplar: boyundan omuza kıvrılan iki kulp (arkadaki önce)
    stroke(c, [-3.6, -24, -8.6, -24.4, -9.4, -19.4, -7.4, -16.6], 1.5, GLAZE)
    // ayak: kısa, kobalt bilezikli
    poly(c, [-5, -2.8, 5, -2.8, 6.2, 0, -6.2, 0], GLAZE, GLAZE_SH)
    stroke(c, [-5.6, -1.2, 5.6, -1.2], 0.8, COB, false)
    // gövde: şişkin karın, daralan omuz, ince boyun, açık ağız
    blob(
      c,
      () => {
        c.moveTo(-3.4, -26)
        c.quadraticCurveTo(-3, -21.4, -7, -19.6)
        c.bezierCurveTo(-12.6, -16.6, -12.4, -6, -5.4, -2.6)
        c.lineTo(5.4, -2.6)
        c.bezierCurveTo(12.4, -6, 12.6, -16.6, 7, -19.6)
        c.quadraticCurveTo(3, -21.4, 3.4, -26)
        c.closePath()
      },
      GLAZE,
      shade(GLAZE_SH),
    )
    // ağız kenarı: dışa açılan dudak, içi koyu
    ell(c, 0, -26.4, 5.6, 1.7, GLAZE, GLAZE_SH)
    ell(c, 0, -26.6, 3.9, 0.9, COB_D)
    // omuz ve karın şeritleri: kobalt, aralarında firuze ince çizgi
    stroke(c, [-7.4, -19.2, 0, -20.6, 7.4, -19.2], 1.5, COB, false)
    stroke(c, [-9, -17.4, 0, -18.6, 9, -17.4], 0.5, TUR, false)
    stroke(c, [-8.6, -5.4, 0, -4.2, 8.6, -5.4], 1.4, COB, false)
    for (let k = -3; k <= 3; k++) dab(c, k * 2.4, -4.4 - Math.abs(k) * 0.18, 0.4, 0.4, GLAZE)
    stroke(c, [-2.4, -24, 2.4, -24], 0.7, TUR, false)
    // gövdede lale: arka yanda (yüzün solunda) sap, iki yaprak, üç taçlı kırmızı çiçek
    const lx = -6.4
    stroke(c, [lx, -6.4, lx + 0.4, -9.6, lx - 0.2, -12.4], 0.5, LEAF, false)
    fine(() => {
      blob(c, () => {
        c.moveTo(lx, -6.6)
        c.quadraticCurveTo(lx - 3.2, -8.2, lx - 2.6, -11)
        c.quadraticCurveTo(lx - 1, -8.8, lx, -6.6)
      }, '#4a9a52')
      blob(c, () => {
        c.moveTo(lx + 0.3, -6.8)
        c.quadraticCurveTo(lx + 2.8, -8, lx + 2.4, -10.4)
        c.quadraticCurveTo(lx + 1.2, -8.6, lx + 0.3, -6.8)
      }, LEAF)
      blob(c, () => {
        c.moveTo(lx - 1.7, -12.4)
        c.quadraticCurveTo(lx - 2.1, -14.6, lx - 1.2, -15.4)
        c.lineTo(lx - 0.5, -14)
        c.lineTo(lx, -15.9)
        c.lineTo(lx + 0.5, -14)
        c.lineTo(lx + 1.2, -15.4)
        c.quadraticCurveTo(lx + 2.1, -14.6, lx + 1.7, -12.4)
        c.quadraticCurveTo(lx, -11.4, lx - 1.7, -12.4)
      }, RED, shade('#9a2a1e', 0.6, -0.5))
    })
    // öndeki kulp
    stroke(c, [3.6, -24, 8.6, -24.4, 9.4, -19.4, 7.4, -16.6], 1.5, GLAZE)
    stroke(c, [4.2, -24.4, 8, -24.6], 0.4, COB, false)
    // sır parıltısı: sol üstte uzun ışık, kenarda ince kenar ışığı
    dab(c, -6.8, -14.6, 1.5, 3.6, 'rgba(255,255,255,0.8)')
    dab(c, -2.8, -21.2, 1.6, 0.6, 'rgba(255,255,255,0.7)')
    stroke(c, [-10.6, -9, -10.8, -13, -9.4, -16.4], 0.5, 'rgba(255,246,226,0.8)', false)
    // yorgunken sır çatlar: gövdede ince çatlak çizgileri
    if (out) {
      stroke(c, [2, -19.6, 3.4, -16.4, 2.2, -14, 4.4, -11.6], 0.45, '#7a7484', false)
      stroke(c, [-9.4, -12, -7.6, -10.2, -8.4, -8.2], 0.4, '#7a7484', false)
    }
    // atış işareti: ağızdan yükselen firuze çini kırığı, titrer
    if (toss) {
      const lift = 3 + Math.abs(Math.sin(t * 10)) * 1.4
      fine(() => {
        poly(c, [-1.6, -27 - lift, 2.4, -28.4 - lift, 1.4, -32 - lift, -2.2, -30.6 - lift], TUR, '#24808c')
        stroke(c, [-0.6, -28.4 - lift, 1, -30.6 - lift], 0.45, '#f6f2e8', false)
      })
    }
    // yüz: karnın ön yanında; iri gözler, pembe yanak
    const fx = 3.2
    const fy = out ? -11.4 : -12.4
    eye(c, fx - 1.8, fy - 1.4, 1.9, mood, t)
    eye(c, fx + 3.4, fy - 1.6, 1.7, mood, t)
    dab(c, fx - 3.4, fy + 1.8, 1.3, 0.8, BLUSH)
    dab(c, fx + 5.6, fy + 1.6, 1.1, 0.7, BLUSH)
    mouth(c, fx + 1, fy + 3, 1.7, mood, t)
    c.restore()
    aura(c, mood, t, -8, -20, fx + 6.4, fy + 0.4)
  },
  // Delta Mandası: Kızılırmak deltasının iri kara mandası; geriye kıvrık yassı boynuzlar, bacaklarında ve karnında kuruyan
  // çamur, sırtında çamur topağı. Saldırıda başını indirir, atışta çamur topu ağzında titrer, yorulunca çamura çöker
  samsun: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const run = b.state === 'attack' && !air ? Math.sin(t * 22) * 1.6 : 0
    const paw = mood === 'warn' ? Math.max(0, Math.sin(t * 14)) * 2 : 0
    const toss = b.move === 'throw' && b.state === 'warn'
    const HIDE = '#4e4448'
    const HIDE_SH = '#2e262c'
    const HIDE_L = '#6a5e60'
    const MUD = '#8a6a44'
    const MUD_D = '#5e4630'
    const HORN = '#8a7c6e'
    // başın yeri: saldırıda öne eğik, yorgunken yere yakın
    const hx = out ? 13 : 12.4
    const hy = out ? -6 : mood === 'angry' ? -9 : -12
    // arka bacaklar ve kuyruk (ucu püsküllü)
    stroke(c, [-10, -6, -10.6 - run * 0.5, -1.4], 2.8, HIDE_SH)
    stroke(c, [4.6, -6, 5.2 + run * 0.5, -1.4], 2.8, HIDE_SH)
    stroke(c, [-14, -13, -16.8, -9 + Math.sin(t * 4) * 0.8, -16.2, -5.4], 0.9, HIDE_SH)
    ell(c, -16.2, -5, 1, 1.5, '#2a2226')
    // gövde: geniş, alçak, sırt düz
    blob(
      c,
      () => {
        c.moveTo(-14, -9)
        c.bezierCurveTo(-15, -16.6, -8, -18, 0, -17.6)
        c.bezierCurveTo(6, -17.4, 9, -16, 10, -13)
        c.lineTo(10, -6)
        c.bezierCurveTo(4, -4.4, -6, -4.4, -12, -5.6)
        c.closePath()
      },
      HIDE,
      shade(HIDE_SH),
    )
    // karında kuruyan çamur
    blob(
      c,
      () => {
        c.moveTo(-12.4, -6.4)
        c.quadraticCurveTo(-11, -8.6, -8, -7.6)
        c.quadraticCurveTo(-5, -9.4, -2, -7.8)
        c.quadraticCurveTo(2, -9.2, 5, -7.6)
        c.quadraticCurveTo(8, -8.8, 10, -7)
        c.lineTo(10, -5.8)
        c.bezierCurveTo(4, -4.4, -6, -4.4, -12, -5.6)
        c.closePath()
      },
      MUD,
    )
    for (const x of [-9, -3.4, 2.6, 7.4]) stroke(c, [x, -7.6, x + 0.2, -6.2], 0.6, MUD, false)
    // sırtta çamur topağı ve kenar ışığı
    ell(c, -4.6, -17.4, 3.4, 1.4, MUD, MUD_D)
    stroke(c, [-13.4, -12, -12, -16, -6, -17.6], 0.6, HIDE_L, false)
    dab(c, -6.4, -15, 3.6, 1.2, 'rgba(255,236,210,0.18)')
    // ön bacaklar: işarette toynağını yere vurur; dizlere dek çamur
    stroke(c, [-6.4, -6, -7 + run * 0.5, -1.4], 2.8, HIDE)
    stroke(c, [7, -6, 7.6 - run * 0.5, -1.4 - paw], 2.8, HIDE)
    for (const [x, y] of [[-7 + run * 0.5, -0.8], [7.6 - run * 0.5, -0.8 - paw], [-10.6 - run * 0.5, -0.8], [5.2 + run * 0.5, -0.8]] as const) {
      stroke(c, [x, y - 2.4, x, y - 0.6], 2.9, MUD, false)
      fine(() => ell(c, x, y, 1.6, 0.9, '#2a2024'))
    }
    // boyun: kalın, başa iner
    blob(
      c,
      () => {
        c.moveTo(4, -17)
        c.bezierCurveTo(8, -18, hx - 1, hy - 5, hx, hy - 2.4)
        c.lineTo(hx - 0.6, hy + 4)
        c.bezierCurveTo(9, -6, 6, -6, 4, -7)
        c.closePath()
      },
      HIDE,
      shade(HIDE_SH),
    )
    // yorgunken önünde çamur birikintisi
    if (out) {
      ell(c, hx + 3, -0.6, 7, 1.4, MUD, MUD_D)
      dab(c, hx + 1, -1, 2, 0.4, 'rgba(255,240,210,0.35)')
    }
    // geriye kıvrık yassı boynuzlar: arkadaki önce
    const horn = (k: number, col: string, dark: string) => {
      const dip = out ? 2.4 : 0
      blob(
        c,
        () => {
          c.moveTo(hx - 1.6 + k, hy - 4.4)
          c.bezierCurveTo(hx - 4.4 + k, hy - 9 + dip, hx - 10.4 + k, hy - 9.2 + dip, hx - 11.8 + k, hy - 4.6 + dip)
          c.quadraticCurveTo(hx - 9.8 + k, hy - 6.6 + dip, hx - 5.4 + k, hy - 6 + dip * 0.5)
          c.quadraticCurveTo(hx - 2.8 + k, hy - 5.2, hx + 0.4 + k, hy - 3.6)
          c.closePath()
        },
        col,
        shade(dark, 0.6, -0.4),
      )
    }
    horn(2.2, '#6e6258', '#4a4038')
    // baş: uzun yüz, açık renk burun
    ell(c, hx, hy, 5.4, 4.6, HIDE, HIDE_SH)
    ell(c, hx + 4, hy + 2, 2.9, 2.3, '#7a6c68', '#4e4240')
    dab(c, hx + 5.4, hy + 1.4, 0.5, 0.7, '#1e1618')
    dab(c, hx - 1.6, hy - 2.2, 1.8, 0.8, 'rgba(255,236,210,0.22)')
    // kulak
    poly(c, [hx - 2.6, hy - 1.6, hx - 6.6, hy - 0.4, hx - 3, hy + 1], HIDE, HIDE_SH)
    horn(0, HORN, '#5e5248')
    stroke(c, [hx - 3.4, hy - 6.2, hx - 8.4, hy - 7.2], 0.4, '#b4a898', false)
    // atış işareti: burnunun ucunda titreyen çamur topu
    if (toss) {
      const s = 1 + Math.abs(Math.sin(t * 10)) * 0.15
      fine(() => {
        ell(c, hx + 7.4, hy - 1 - Math.abs(Math.sin(t * 10)) * 1.2, 2.2 * s, 2 * s, MUD, MUD_D)
        dab(c, hx + 6.8, hy - 1.8, 0.7, 0.4, 'rgba(255,236,200,0.5)')
      })
    }
    eye(c, hx + 1, hy - 1, 2, mood, t, CREAM)
    mouth(c, hx + 3.6, hy + 3.8, 1.1, mood, t, CREAM)
    aura(c, mood, t, hx - 4, hy - 6, hx + 6.2, hy + 1.4)
  },
  // Gül Kazanı: gül yağının dövme bakır imbiği; şişkin gövde, kubbeli kapak, arkaya kıvrılan borudan damlayan gül yağı,
  // kapağın üstünde gül yaprakları. Saldırıda yan yatıp yuvarlanır, atışta kapağı havalanıp yaprak fışkırır, yorulunca buharı
  // biter ve kapağı yamulur
  isparta: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const roll = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const COP = out ? '#b8703e' : '#c8763a'
    const COP_SH = '#7a3c24'
    const COP_D = '#94502c'
    const COP_L = '#f2b070'
    const ROSE = '#e8708e'
    const ROSE_D = '#b03c5e'
    const OIL = '#f2c060'
    // kaynayan kazanın buharı: kapağın üstünde ılık kıvrımlar; yorgunken söner
    if (!out && mood !== 'sleep') {
      c.save()
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.8 + i / 3)
        c.globalAlpha = 0.45 * Math.sin(k * Math.PI) * (mad(mood) ? 1.4 : 1)
        const x0 = -4 + i * 4
        c.strokeStyle = '#fbe8ec'
        c.lineWidth = 1
        c.lineCap = 'round'
        c.beginPath()
        c.moveTo(x0, -27 - k * 8)
        c.quadraticCurveTo(x0 + 2, -30 - k * 8, x0, -33 - k * 8)
        c.stroke()
      }
      c.restore()
    }
    c.save()
    if (roll) {
      c.translate(0, -11)
      c.rotate(t * 12)
      c.scale(0.86, 0.86)
      c.translate(0, 11)
    }
    // arka boru: kapağın tepesinden geriye kıvrılan kuğu boynu, ucundan damlayan gül yağı
    stroke(c, [-3, -22.4, -9, -24, -13.4, -20.4, -14.4, -13], 1.6, COP_D)
    stroke(c, [-4, -23, -9, -24.4, -12.8, -21.4], 0.45, COP_L, false)
    ell(c, -14.4, -12.6, 1.1, 0.8, COP_D, COP_SH)
    if (!roll) {
      const k = frac(t * 0.9)
      fine(() => {
        c.save()
        c.globalAlpha *= 1 - k * k
        blob(c, () => {
          const y = -11.4 + k * 9
          c.moveTo(-14.4, y - 1.4)
          c.quadraticCurveTo(-13.2, y + 0.3, -14.4, y + 1)
          c.quadraticCurveTo(-15.6, y + 0.3, -14.4, y - 1.4)
        }, OIL, shade('#c08a2a', 0.4, -0.3))
        c.restore()
      })
    }
    // ayaklar: üç kısa bakır ayak
    for (const x of [-6.4, 0, 6.4]) poly(c, [x - 1.2, -3, x + 1.2, -3, x + 0.9, 0, x - 0.9, 0], COP_D, COP_SH)
    // gövde: dipte geniş, omuzda daralan dövme bakır karın
    blob(
      c,
      () => {
        c.moveTo(-6.6, -17.6)
        c.bezierCurveTo(-12.4, -16.6, -12.8, -4.6, -7.4, -2.4)
        c.lineTo(7.4, -2.4)
        c.bezierCurveTo(12.8, -4.6, 12.4, -16.6, 6.6, -17.6)
        c.closePath()
      },
      COP,
      shade(COP_SH),
    )
    // dövme izleri: küçük çukurlar, ışıkta açık, gölgede koyu
    for (const [x, y] of [[-8, -12], [-5.4, -7], [-8.6, -6.4], [-3, -14.4], [4.6, -15], [8, -9], [6, -5], [-1, -4.4]] as const) {
      dab(c, x, y, 1, 0.7, 'rgba(255,214,160,0.2)')
      dab(c, x + 0.4, y + 0.4, 0.8, 0.4, 'rgba(110,50,24,0.16)')
    }
    // perçinli bel bandı
    stroke(c, [-11, -9.6, 0, -8.4, 11, -9.6], 1.1, COP_D, false)
    for (let k = -4; k <= 4; k++) dab(c, k * 2.4, -8.9 - (Math.abs(k) / 4) * 0.6, 0.38, 0.38, COP_L)
    // kenar ışığı ve sol üstte uzun parıltı
    stroke(c, [-10.6, -6, -11, -11, -9, -15.6], 0.55, 'rgba(255,226,180,0.85)', false)
    dab(c, -7, -13.4, 1.3, 3, 'rgba(255,236,200,0.55)')
    // boyun bileziği ve kubbeli kapak (atışta havalanır, yorgunken yamuk)
    const lift = toss ? 1.6 + Math.abs(Math.sin(t * 10)) * 1.2 : 0
    const tilt = out ? -0.22 : 0
    ell(c, 0, -17.8, 7.4, 1.6, COP_D, COP_SH)
    c.save()
    c.translate(0, -18 - lift)
    c.rotate(tilt)
    blob(
      c,
      () => {
        c.moveTo(-6.8, 0)
        c.bezierCurveTo(-6.8, -7.6, 6.8, -7.6, 6.8, 0)
        c.closePath()
      },
      COP,
      shade(COP_SH),
    )
    stroke(c, [-7.2, 0, 7.2, 0], 0.9, COP_D, false)
    dab(c, -3, -3.4, 1.8, 0.8, 'rgba(255,236,200,0.6)')
    // tepe topuzu
    ell(c, 0, -6.6, 1.4, 1.2, COP_L, COP_D)
    // kapağın üstünde gül yaprakları
    fine(() => {
      for (const [x, y, r, col] of [[-3.4, -5, -0.5, ROSE], [3, -4.8, 0.6, '#f6a8bc'], [-1.4, -7.4, 0.1, '#f6a8bc'], [5, -2.6, 1, ROSE], [-5.4, -2.4, -1, '#f6a8bc']] as const) {
        ell(c, x, y, 1.6, 0.9, col, ROSE_D, r)
      }
    })
    c.restore()
    // atış işareti: aralanan kapaktan fışkıran pembe yapraklar, titrer
    if (toss) {
      fine(() => {
        for (let i = 0; i < 3; i++) {
          const k = frac(t * 2.2 + i / 3)
          ell(c, -4 + i * 4 + Math.sin(t * 9 + i) * 0.8, -19 - k * 5, 1.3, 0.8, i % 2 ? '#f49ab2' : ROSE, ROSE_D, t * 3 + i)
        }
      })
    }
    // yüz: karnın ön yanında
    const fx = 3
    const fy = out ? -10.6 : -12
    eye(c, fx - 2, fy - 1.2, 1.9, mood, t)
    eye(c, fx + 3.4, fy - 1.4, 1.7, mood, t)
    dab(c, fx - 3.8, fy + 2, 1.3, 0.8, BLUSH)
    dab(c, fx + 5.8, fy + 1.8, 1.1, 0.7, BLUSH)
    mouth(c, fx + 0.9, fy + 3.2, 1.7, mood, t)
    c.restore()
    aura(c, mood, t, -8, -20, fx + 6.6, fy + 0.4)
  },
  // Dövme Dondurma: külahından kaçmış, sakız gibi uzayan Maraş dondurması; krem beyaz gövde, tepesinde Antep fıstığı
  // kırıkları, başında ters dönmüş gofret külah. Saldırıda öne doğru uzayıp kayar, atışta uzayan kolunda dondurma topu
  // titrer, yorulunca erir, dibinde gölcük olur
  kahramanmaras: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const slide = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const CREAM_I = out ? '#f2ece0' : '#fbf6ea'
    const CREAM_SH = '#d6c2a8'
    const CONE = '#d8a05a'
    const CONE_SH = '#9a6a32'
    const PIST = '#7aa84a'
    // uzama: saldırıda öne yatar, havada boyu uzar, yorgunken çöker
    const lean = slide ? 4.4 : mood === 'angry' ? 1.6 : 0
    const sag = out ? 3.4 : 0
    const wob = Math.sin(t * 5) * 0.5
    const top = -24 + sag + (air ? -1.6 : 0)
    // dipte erime gölcüğü: yorgunken büyür
    blob(c, () => c.ellipse(lean * 0.3, -0.8, 11 + (out ? 3 : 0), 1.8 + (out ? 0.6 : 0), 0, 0, Math.PI * 2), CREAM_I, shade(CREAM_SH, 0.6, -0.4))
    // arka kol: yana uzayan sakızlı kol
    stroke(c, [-6, -11 + sag * 0.5, -10.4, -9 + wob, -12.2, -5.4 + wob], 2.2, CREAM_I)
    ell(c, -12.2, -5 + wob, 1.6, 1.4, CREAM_I, CREAM_SH)
    // gövde: dipte geniş, yukarı doğru incelen, tepesi yuvarlak; saldırıda tepesi öne kayar
    blob(
      c,
      () => {
        c.moveTo(-10, -1)
        c.bezierCurveTo(-12.4, -8, -10.4 + lean * 0.5, top + 0.6, lean, top - 1)
        c.bezierCurveTo(10.4 + lean * 0.5, top + 0.6, 12.4, -8, 10, -1)
        c.closePath()
      },
      CREAM_I,
      shade(CREAM_SH),
    )
    // dövülmüş dondurmanın katman izleri
    stroke(c, [-7.6, -7, -2, -8.4, 4, -7.6, 8, -6.4], 0.45, '#ddd4cc', false)
    stroke(c, [-6, top + 9, -1 + lean * 0.6, top + 7.6, 5 + lean * 0.6, top + 8.6], 0.4, '#ddd4cc', false)
    // erirken akan damlalar
    if (out) {
      for (const [x, len] of [[-7, 3.2], [2, 2.4], [7.6, 3.6]] as const) {
        stroke(c, [x, -6.6, x, -6.6 + len], 1, CREAM_I, false)
        dab(c, x, -6.4 + len, 0.8, 0.9, CREAM_I)
      }
    }
    // kenar ışığı ve parıltı
    stroke(c, [-9.4, -4, -9, -10, -6 + lean * 0.4, top + 4], 0.55, 'rgba(255,250,236,0.95)', false)
    dab(c, -5 + lean * 0.5, top + 4, 1.4, 2.6, 'rgba(255,255,255,0.8)')
    // tepede Antep fıstığı kırıkları
    for (const [x, y] of [[-2.6, 1.4], [0.4, 0.6], [3, 1.6], [-0.8, 2.6], [1.8, 3]] as const) {
      dab(c, x + lean, top + y, 0.9, 0.5, PIST)
      dab(c, x + lean - 0.2, top + y - 0.15, 0.35, 0.2, '#b8d888')
    }
    // başında ters dönmüş gofret külah, hafif yana yatık
    c.save()
    c.translate(1 + lean, top + 0.6)
    c.rotate(0.22 + (out ? 0.3 : 0))
    poly(c, [-3.4, 0, 3.4, 0, 0.3, -7.4, -0.3, -7.4], CONE, CONE_SH)
    stroke(c, [-2.6, -1.4, 1.4, -5.2], 0.35, '#a8763c', false)
    stroke(c, [2.6, -1.4, -1.4, -5.2], 0.35, '#a8763c', false)
    stroke(c, [-3.4, 0, 3.4, 0], 0.7, '#b8823e', false)
    c.restore()
    // ön kol: atışta yukarı uzanır, ucunda titreyen dondurma topu
    if (toss) {
      const sh = Math.sin(t * 10) * 0.6
      stroke(c, [8.6 + lean * 0.4, -7, 11.6, -13, 11 + sh, -21], 2.2, CREAM_I)
      fine(() => {
        ell(c, 11 + sh, -24, 2.6, 2.3, CREAM_I, CREAM_SH)
        dab(c, 10.2 + sh, -25, 0.6, 0.4, PIST)
        dab(c, 11.8 + sh, -24.6, 0.6, 0.4, PIST)
      })
    } else {
      stroke(c, [8.6 + lean * 0.4, -7 + sag * 0.3, 11 + lean * 0.4, -6.4 - wob, 12.4 + lean * 0.4, -3.6 - wob], 2.2, CREAM_I)
      ell(c, 12.4 + lean * 0.4, -3.2 - wob, 1.6, 1.4, CREAM_I, CREAM_SH)
    }
    // yüz: gövdenin ortasında
    const fx = 1.6 + lean * 0.7
    const fy = top + 11 + sag * 0.3
    eye(c, fx - 2.2, fy - 1.2, 1.9, mood, t)
    eye(c, fx + 2.8, fy - 1.4, 1.7, mood, t)
    dab(c, fx - 4, fy + 2, 1.3, 0.8, BLUSH)
    dab(c, fx + 5, fy + 1.8, 1.1, 0.7, BLUSH)
    mouth(c, fx + 0.4, fy + 3.2, 1.7, mood, t)
    aura(c, mood, t, -7 + lean * 0.4, top + 6, fx + 6, fy + 0.4)
  },
  // Lidya Sikkesi: dünyanın ilk sikkelerinden, elektrumdan iri ve kenarı düzensiz dövme bir sikke; yüzünde kükreyen aslan
  // başı kabartması (alnında ışınlı ben). Saldırıda yuvarlanır (dönme bulanıklığı), işarette parlar, atışta üstünde küçük
  // sikke titrer, yorulunca yan yatıp sallanan bir para gibi döner
  manisa: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const roll = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const EL = out ? '#d8be6a' : '#e4c96e'
    const EL_SH = '#9a7a34'
    const EL_D = '#b8963e'
    const EL_L = '#fff0b4'
    const RELIEF = '#f6e4a0'
    const RELIEF_SH = '#a8883a'
    const R = 11
    const cy = -12.8
    // düzensiz dövme kenar
    const rim = (r: number) => () => {
      for (let i = 0; i <= 22; i++) {
        const a = (i / 22) * Math.PI * 2
        const rr = r * (1 + 0.035 * Math.sin(i * 2.7) + 0.025 * Math.cos(i * 5.1))
        if (i === 0) c.moveTo(Math.cos(a) * rr, cy + Math.sin(a) * rr)
        else c.lineTo(Math.cos(a) * rr, cy + Math.sin(a) * rr)
      }
    }
    // işaret: kenardan taşan ışık
    if (mood === 'warn') {
      c.save()
      const p = 0.5 + 0.5 * Math.sin(t * 18)
      c.globalAlpha *= 0.35 + 0.35 * p
      dab(c, 0, cy, R + 3.4 + p, R + 3.4 + p, 'rgba(255,236,150,0.5)')
      c.strokeStyle = '#fff2b0'
      c.lineWidth = 0.9
      c.lineCap = 'round'
      c.beginPath()
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + t * 1.5
        c.moveTo(Math.cos(a) * (R + 2), cy + Math.sin(a) * (R + 2))
        c.lineTo(Math.cos(a) * (R + 4.4 + p * 1.4), cy + Math.sin(a) * (R + 4.4 + p * 1.4))
      }
      c.stroke()
      c.restore()
    }
    // yuvarlanırken arkada dönme bulanıklığı ve hız çizgileri
    if (roll) {
      c.save()
      for (let i = 1; i <= 2; i++) {
        c.globalAlpha = 0.22 / i
        dab(c, -i * 3, cy, R, R, EL)
      }
      c.globalAlpha = 0.6
      for (const [y, l] of [[-6, 7], [-12.6, 9], [-19, 6]] as const) stroke(c, [-R - 2, y, -R - 2 - l, y], 0.7, '#fff4cc', false)
      c.restore()
    }
    // ayaklar: kısa elektrum topuklar (yuvarlanırken ve havada toplanır)
    if (!roll && !air && !out) feet(c, 5, EL_D, mood === 'warn' ? Math.sin(t * 14) * 0.8 : 0)
    c.save()
    // yorgun: kenarı üstünde yan yatmış, sallanan para gibi daralıp genişler
    const sq = out ? 0.55 + 0.2 * Math.sin(t * 5) : 1
    if (out) {
      c.translate(0, -1.6)
      c.rotate(Math.sin(t * 3.2) * 0.2)
      c.translate(0, 1.6)
    }
    c.translate(0, cy)
    if (roll) c.rotate(t * 13)
    c.scale(sq, 1)
    c.translate(0, -cy)
    // sikkenin kalınlığı: sağ altta koyu kenar
    const th = out ? 2.6 : 1.4
    c.save()
    c.translate(th, th * 0.4)
    blob(c, rim(R), EL_D, shade(EL_SH))
    c.restore()
    // yüz
    blob(c, rim(R), EL, shade(EL_SH))
    // dövme izleri ve iç kenar halkası
    c.save()
    c.strokeStyle = 'rgba(150,110,40,0.35)'
    c.lineWidth = 0.55
    c.beginPath()
    c.arc(0, cy, R - 1.6, 0, Math.PI * 2)
    c.stroke()
    c.restore()
    for (const [x, y] of [[-7, -5.6], [6.8, -19.4], [8, -8], [-8.4, -16.6], [-2, -2.8]] as const) {
      dab(c, x, y, 1, 0.6, 'rgba(255,240,190,0.28)')
      dab(c, x + 0.4, y + 0.35, 0.8, 0.35, 'rgba(120,84,30,0.2)')
    }
    // kükreyen aslan başı kabartması (sağa bakar): yele, baş, açık çene
    const lx = 0.6
    const ly = cy - 0.2
    puff(c, lx - 2.2, ly, 4.6, 5.2, 9, 2.2, '#d2b058', RELIEF_SH)
    for (let i = 0; i < 5; i++) {
      const a = 1.9 + i * 0.5
      stroke(c, [lx - 2.2 + Math.cos(a) * 2.4, ly + Math.sin(a) * 2.6, lx - 2.2 + Math.cos(a) * 5.2, ly + Math.sin(a) * 5.6], 0.4, RELIEF_SH, false)
    }
    // baş ve burun
    blob(
      c,
      () => {
        c.moveTo(lx - 2.6, ly - 3.4)
        c.bezierCurveTo(lx, ly - 5.4, lx + 4.6, ly - 4.4, lx + 6.6, ly - 2)
        c.lineTo(lx + 7, ly - 0.2)
        c.lineTo(lx + 3.4, ly + 0.4)
        c.bezierCurveTo(lx + 3.6, ly + 2.6, lx + 1.6, ly + 4, lx - 1.4, ly + 3.4)
        c.bezierCurveTo(lx - 3.6, ly + 2, lx - 4, ly - 1.6, lx - 2.6, ly - 3.4)
        c.closePath()
      },
      RELIEF,
      shade(RELIEF_SH),
    )
    // alt çene: saldırıda ve işarette daha çok açılır
    const gape = mad(mood) ? 1.6 : out ? 1 : 0.5
    blob(
      c,
      () => {
        c.moveTo(lx + 3.2, ly + 1 + gape * 0.4)
        c.lineTo(lx + 6.4, ly + 1.4 + gape)
        c.quadraticCurveTo(lx + 5, ly + 3.6 + gape, lx + 1.4, ly + 3.4)
        c.closePath()
      },
      RELIEF,
      shade(RELIEF_SH),
    )
    // ağzın içi ve dişler
    fine(() => {
      poly(c, [lx + 3.4, ly + 0.5, lx + 6.8, ly + 0.1, lx + 6.4, ly + 1.2 + gape, lx + 3.3, ly + 1 + gape * 0.4], '#7a5424')
    })
    c.fillStyle = '#fff6d4'
    for (const k of [4.4, 5.8]) {
      c.beginPath()
      c.moveTo(lx + k - 0.4, ly + 0.3)
      c.lineTo(lx + k + 0.4, ly + 0.2)
      c.lineTo(lx + k, ly + 1.1)
      c.fill()
    }
    // alnındaki ışınlı ben (Lidya aslanının imzası)
    dab(c, lx + 1.6, ly - 4.6, 1, 1, '#f6e6a4')
    c.strokeStyle = RELIEF_SH
    c.lineWidth = 0.35
    c.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      c.moveTo(lx + 1.6 + Math.cos(a) * 1.2, ly - 4.6 + Math.sin(a) * 1.2)
      c.lineTo(lx + 1.6 + Math.cos(a) * 1.9, ly - 4.6 + Math.sin(a) * 1.9)
    }
    c.stroke()
    // kulak
    ell(c, lx - 1.4, ly - 4.4, 1.2, 1.5, RELIEF, RELIEF_SH, -0.4)
    // göz ve burun deliği
    eye(c, lx + 2.4, ly - 1.8, 1.6, mood, t)
    dab(c, lx + 6.4, ly - 1.4, 0.4, 0.3, '#7a5424')
    // kenar ışığı ve sol üstte parıltı
    c.save()
    c.strokeStyle = 'rgba(255,248,214,0.9)'
    c.lineWidth = 0.6
    c.beginPath()
    c.arc(0, cy, R - 0.6, Math.PI * 0.95, Math.PI * 1.45)
    c.stroke()
    c.restore()
    dab(c, -6, cy - 5.4, 1.6, 0.8, EL_L)
    dab(c, -7.6, cy - 2.6, 0.5, 1, 'rgba(255,248,214,0.7)')
    c.restore()
    // atış işareti: başının üstünde titreyen küçük sikke
    if (toss) {
      const s = Math.sin(t * 10)
      fine(() => {
        ell(c, 4 + s * 0.6, -28 - Math.abs(s) * 1.2, 2.6 * (0.6 + 0.4 * Math.abs(Math.cos(t * 7))), 2.6, EL, EL_SH)
        dab(c, 3.2 + s * 0.6, -29 - Math.abs(s) * 1.2, 0.6, 0.4, EL_L)
      })
    }
    if (!roll) aura(c, mood, t, -7, cy - 9, lx + 7.4 * sq, ly - 1.4)
  },
  // Kırat: Köroğlu'nun boz-beyaz efsane atı; rüzgârda dalgalanan gümüş yele, kıvılcımlı gözler, eyerinde Bolu işi
  // kırmızı-yeşil çul. Saldırıda dörtnala toslar, havada bacaklarını toplayıp yele ve çulu kanat gibi açılır, atışta şaha
  // kalkar ve ön toynağının ucunda nal parlar, yorulunca başını yere eğer
  bolu: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const gallop = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const COAT = out ? '#dcd8d0' : '#ebe7df'
    const COAT_SH = '#9e98aa'
    const COAT_D = '#c4bec4'
    const DAPPLE = 'rgba(150,144,160,0.28)'
    const MANE = '#f8f6f0'
    const MANE_SH = '#b4b0c4'
    const HOOF = '#6a6070'
    const RED = '#c4362e'
    const RED_D = '#86221e'
    const GREEN = '#3e8a4a'
    const GOLD = '#e8b84a'
    // şaha kalkış: arka toynaklar üstünde döner
    c.save()
    const rear = toss ? -0.2 - Math.abs(Math.sin(t * 8)) * 0.05 : 0
    if (rear) {
      c.translate(-7, 0)
      c.rotate(rear)
      c.translate(7, 0)
    }
    const drop = out ? 1.6 : 0
    // bacak: kalça (x0, y0), üst ve alt açılar (dikeyden; artı öne)
    const leg = (x0: number, y0: number, a1: number, a2: number, col: string) => {
      const kx = x0 + Math.sin(a1) * 5.6
      const ky = y0 + Math.cos(a1) * 5.6
      const fx = kx + Math.sin(a2) * 5.4
      const fy = ky + Math.cos(a2) * 5.4
      stroke(c, [x0, y0, kx, ky, fx, fy], 2.5, col)
      fine(() => ell(c, fx + 0.3, fy - 0.2, 1.5, 0.9, HOOF, '#3e3644', a2 * 0.6))
    }
    const p = t * 15
    const run = gallop ? 1 : 0
    const walk = !air && !gallop && !out && !toss ? Math.sin(t * 4) * 0.08 : 0
    const paw = mood === 'warn' && !toss ? Math.max(0, Math.sin(t * 14)) : 0
    // bacak açıları: [arka uzak, ön uzak, arka yakın, ön yakın]
    let legsA: [number, number][]
    if (air) legsA = [[-0.9, -0.2], [1.1, -0.9], [-0.7, -0.1], [1.3, -0.7]]
    else if (toss) legsA = [[0.1, 0], [0.9, -1.2], [-0.1, 0.05], [1.3, -0.9]]
    else if (out) legsA = [[-0.25, 0.1], [0.3, -0.05], [-0.15, 0.1], [0.35, 0]]
    else if (run) legsA = [[Math.sin(p + 1) * 0.6, Math.sin(p + 0.4) * 0.5 - 0.2], [Math.sin(p + 2.4) * 0.65, Math.sin(p + 1.8) * 0.6 - 0.3], [Math.sin(p) * 0.6, Math.sin(p - 0.6) * 0.5 - 0.2], [Math.sin(p + 3.4) * 0.65, Math.sin(p + 2.8) * 0.6 - 0.3]]
    else legsA = [[-0.08 - walk, 0], [0.06 + walk, 0], [0.04 + walk, 0], [-0.04 - walk + paw * 0.7, -paw * 1.1]]
    const hipY = -11.4 + drop
    // kuyruk: dalgalı, havada ve dörtnalda geriye savrulur
    const flow = air || gallop ? 1 : 0
    const tw = Math.sin(t * 6) * 1.2
    blob(
      c,
      () => {
        c.moveTo(-9.6, -17.4 + drop)
        c.bezierCurveTo(-14 - flow * 3, -17 + tw, -13.4 - flow * 4, -10 - tw - flow * 4, -16 - flow * 5, -5 + tw - flow * 6)
        c.bezierCurveTo(-13.6 - flow * 3, -7 - flow * 5, -11.8, -11, -9.4, -14.6 + drop)
        c.closePath()
      },
      MANE,
      shade(MANE_SH),
    )
    stroke(c, [-11.4, -15.4 + drop, -13 - flow * 3, -10 - flow * 4, -14.6 - flow * 4.6, -6.4 - flow * 5.6], 0.35, MANE_SH, false)
    // uzak bacaklar (koyu)
    leg(-7.6, hipY, legsA[0][0], legsA[0][1], COAT_D)
    leg(5.4, hipY, legsA[1][0], legsA[1][1], COAT_D)
    // boyun: gövdeden başa
    const hd = out ? 6.4 : mood === 'angry' ? 2.6 : 0
    const hx = out ? 13 : 11.4
    const hy = -22.6 + hd + drop
    blob(
      c,
      () => {
        c.moveTo(3, -19.6 + drop)
        c.bezierCurveTo(5.4, -21.6 + drop, hx - 3.6, hy - 3.6, hx - 1.6, hy - 2.6)
        c.lineTo(hx + 0.6, hy + 2.4)
        c.bezierCurveTo(hx - 1, hy + 4, 9.6, -14 + drop, 8.6, -11.6 + drop)
        c.closePath()
      },
      COAT,
      shade(COAT_SH),
    )
    // gövde
    blob(c, () => c.ellipse(-1, -15.6 + drop, 10, 5.4, 0, 0, Math.PI * 2), COAT, shade(COAT_SH))
    // boz benekler ve kenar ışığı
    for (const [x, y, r] of [[-6, -14, 1.4], [-3, -12.4, 1], [3.6, -13.4, 1.2], [-7.6, -17.2, 0.9], [0.6, -11.6, 0.8]] as const) dab(c, x, y + drop, r, r * 0.8, DAPPLE)
    stroke(c, [-10.2, -14 + drop, -9.4, -18 + drop, -6, -20.4 + drop], 0.55, 'rgba(255,252,240,0.95)', false)
    // Bolu işi çul: kırmızı zemin, yeşil kenar, altın elmaslar, saçak
    const cf = air ? Math.sin(t * 9) * 0.8 - 1.2 : gallop ? Math.sin(t * 15) * 0.5 : 0
    blob(
      c,
      () => {
        c.moveTo(-5.4, -20.8 + drop)
        c.quadraticCurveTo(-1, -21.6 + drop, 3.4, -20.6 + drop)
        c.lineTo(3.8 + cf * 0.4, -12.6 + drop + cf)
        c.lineTo(-6 + cf * 0.6, -12.6 + drop + cf)
        c.closePath()
      },
      RED,
      shade(RED_D),
    )
    c.save()
    c.strokeStyle = GREEN
    c.lineWidth = 0.9
    c.beginPath()
    c.moveTo(-4.8, -20 + drop)
    c.lineTo(-5.3 + cf * 0.6, -13.4 + drop + cf)
    c.lineTo(3.1 + cf * 0.4, -13.4 + drop + cf)
    c.lineTo(2.8, -19.8 + drop)
    c.stroke()
    c.restore()
    for (const [x, y] of [[-2.8, -16.6], [0.6, -16.6], [-1.1, -14.6]] as const) {
      poly(c, [x, y - 1.3 + drop, x + 0.9, y + drop, x, y + 1.3 + drop, x - 0.9, y + drop], GOLD)
      dab(c, x, y + drop, 0.3, 0.3, GREEN)
    }
    for (let i = 0; i < 7; i++) {
      const x = -5.6 + i * 1.5 + cf * 0.5
      stroke(c, [x, -12.6 + drop + cf, x - flow * 0.6, -11.2 + drop + cf + Math.sin(t * 12 + i) * 0.3 * flow], 0.45, GOLD, false)
    }
    // eyer: koyu deri, ön kaşı
    blob(
      c,
      () => {
        c.moveTo(-4.4, -20.6 + drop)
        c.quadraticCurveTo(-1, -19.6 + drop, 2.6, -20.6 + drop)
        c.quadraticCurveTo(3.4, -23 + drop, 2.2, -23.2 + drop)
        c.quadraticCurveTo(-1, -21.8 + drop, -4.2, -22.6 + drop)
        c.closePath()
      },
      '#8a5430',
      shade('#5a3420'),
    )
    // yakın bacaklar
    leg(-6, hipY, legsA[2][0], legsA[2][1], COAT)
    leg(7, hipY, legsA[3][0], legsA[3][1], COAT)
    // atış işareti: kalkan ön toynağın önünde dönen altın nal
    if (toss) {
      const sx = Math.cos(t * 9)
      c.save()
      c.translate(14.6, -15)
      c.scale(0.5 + 0.5 * Math.abs(sx), 1)
      c.strokeStyle = '#8a6a24'
      c.lineWidth = 1.9
      c.lineCap = 'round'
      c.beginPath()
      c.arc(0, 0, 2.2, Math.PI * 0.8, Math.PI * 2.2)
      c.stroke()
      c.strokeStyle = GOLD
      c.lineWidth = 1.1
      c.stroke()
      c.restore()
    }
    // yele: boyun boyunca geriye dalgalanan tutamlar
    for (let i = 0; i < 6; i++) {
      const k = i / 5
      const x0 = hx - 2.4 + (2 - (hx - 2.4)) * k
      const y0 = hy - 2.6 + (-20 + drop - (hy - 2.6)) * k
      const wv = Math.sin(t * 6 + i * 0.9) * (0.8 + flow * 0.6)
      const len = 4.4 + flow * 2.4
      blob(
        c,
        () => {
          c.moveTo(x0 + 1.4, y0 - 0.4)
          c.quadraticCurveTo(x0 - len * 0.5, y0 - 2.4 - flow + wv, x0 - len, y0 + 1 + wv - flow * 1.4)
          c.quadraticCurveTo(x0 - len * 0.4, y0 + 0.6, x0 + 0.6, y0 + 1.6)
          c.closePath()
        },
        i % 2 ? MANE : '#eeecf2',
        shade(MANE_SH),
      )
    }
    // baş: yan profil, burun sağ altta
    c.save()
    c.translate(hx, hy)
    c.rotate(out ? 0.55 : mood === 'angry' ? 0.3 : 0.12)
    // kulaklar
    poly(c, [-2.4, -2.6, -2, -6.2, -0.4, -3], COAT, COAT_SH)
    poly(c, [-1, -2.8, 0, -6, 1, -2.6], COAT, COAT_SH)
    blob(
      c,
      () => {
        c.moveTo(-3.4, -2.6)
        c.bezierCurveTo(-1.5, -4.4, 2, -3.6, 4.6, -0.8)
        c.bezierCurveTo(6.6, 1, 6, 3.4, 3.6, 3.4)
        c.bezierCurveTo(1, 3.2, -1.4, 2.8, -3, 1.8)
        c.bezierCurveTo(-4.4, 0.8, -4.4, -1.6, -3.4, -2.6)
        c.closePath()
      },
      COAT,
      shade(COAT_SH),
    )
    // burun: hafif koyu, burun deliği
    dab(c, 4.4, 1.6, 1.8, 1.4, 'rgba(150,136,150,0.35)')
    dab(c, 5, 0.8, 0.45, 0.6, '#5a5060')
    dab(c, -1.6, -2.2, 1.6, 0.6, 'rgba(255,255,250,0.8)')
    // perçem: alnına düşen tutam
    blob(
      c,
      () => {
        c.moveTo(-2.4, -3.4)
        c.quadraticCurveTo(0.4, -4.4 + Math.sin(t * 6) * 0.4, 1.6, -1.6)
        c.quadraticCurveTo(-0.2, -2.4, -1.4, -1.8)
        c.closePath()
      },
      MANE,
      shade(MANE_SH),
    )
    // dizgin: Bolu kırmızısı yular
    stroke(c, [-2.2, -3, -2.6, 1.9], 0.5, RED, false)
    stroke(c, [3, -1.2, 2.4, 3.2], 0.5, RED, false)
    stroke(c, [-2.5, 0.6, 2.7, 1.2], 0.5, RED, false)
    dab(c, -2.5, 0.6, 0.45, 0.45, GOLD)
    eye(c, 0.6, -1.2, 1.5, mood, t)
    // kıvılcımlı gözler: öfkede ve işarette gözün önünden çakan kıvılcımlar
    if (mad(mood)) {
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.4 + i / 3)
        const a = -0.9 + i * 0.6
        const r = 2.4 + k * 3.4
        const s = Math.sin(k * Math.PI) * 1
        c.save()
        c.translate(0.6 + Math.cos(a) * r, -1.2 + Math.sin(a) * r)
        c.fillStyle = i % 2 ? '#fff6c0' : '#ffc84a'
        c.beginPath()
        c.moveTo(0, -s)
        c.quadraticCurveTo(0, 0, s, 0)
        c.quadraticCurveTo(0, 0, 0, s)
        c.quadraticCurveTo(0, 0, -s, 0)
        c.quadraticCurveTo(0, 0, 0, -s)
        c.fill()
        c.restore()
      }
    }
    mouth(c, 3.6, 2.8, 1, mood, t)
    c.restore()
    c.restore()
    aura(c, mood, t, hx - 3, hy - 6, hx + 5.6, hy + 1.6)
  },
  // Tulum Peyniri: keçi derisinden şişkin tulum, ağzı iple bağlı, ağzından taşan ufalanan beyaz peynir; dört bağlı bacak
  // ucu ayak ve kol olur. Sıçrarken sarkıp gerilir (önce basılır, havada uzar), saldırıda yuvarlanır, atışta ağzının
  // üstünde peynir topağı titrer, yorulunca sönüp yana çöker, çevresine peynir ufağı dökülür
  erzincan: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const roll = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const HIDE = out ? '#e0caa0' : '#ead6ac'
    const HIDE_SH = '#a8865a'
    const HIDE_D = '#c8a878'
    const HAIR = 'rgba(140,104,62,0.45)'
    const ROPE = '#8a6a3a'
    const CHEESE = '#fbf8ee'
    const CHEESE_SH = '#d8d0bc'
    // yorgunken çevreye dökülmüş peynir ufakları
    if (out) for (const [x, y] of [[-13, -0.8], [-10.6, -0.6], [12, -0.7], [14.4, -0.9], [9.6, -0.5]] as const) dab(c, x, y, 0.9, 0.6, CHEESE)
    c.save()
    // sarkıp gerilme: tabana göre ölçek
    let sx = 1
    let sy = 1
    if (crouch) {
      const k = Math.abs(Math.sin(t * 9))
      sx = 1.1 + k * 0.05
      sy = 0.86 - k * 0.04
    } else if (air) {
      sx = 0.9
      sy = 1.12
    } else if (out) {
      sx = 1.14
      sy = 0.8
    } else if (mood === 'calm' || mood === 'sleep') {
      const k = Math.sin(t * 3)
      sx = 1 + k * 0.025
      sy = 1 - k * 0.03
    }
    if (out) c.rotate(Math.sin(t * 2.6) * 0.06 - 0.06)
    c.scale(sx, sy)
    if (roll) {
      c.translate(0, -11)
      c.rotate(t * 12)
      c.scale(0.88, 0.88)
      c.translate(0, 11)
    }
    // arka bacak ucu (ayak) ve arka kol ucu
    const step = !air && !roll && mood !== 'sleep' && !out ? Math.sin(t * 7) * 0.7 : 0
    const stump = (x: number, y: number, ang: number, len: number) => {
      const ex = x + Math.sin(ang) * len
      const ey = y + Math.cos(ang) * len
      stroke(c, [x, y, ex, ey], 2.6, HIDE_D)
      stroke(c, [x + (ex - x) * 0.6, y + (ey - y) * 0.6 - 0.6, x + (ex - x) * 0.6 + 0.4, y + (ey - y) * 0.6 + 0.6], 0.5, ROPE, false)
    }
    stump(-6.4, -4, air ? -0.5 : -0.25, 3.6 + step)
    stump(-9.6, -12, air ? -2.2 : -1.6 + Math.sin(t * 4) * 0.15, 4)
    // gövde: dipte şişkin, boyna doğru daralan tulum
    blob(
      c,
      () => {
        c.moveTo(-3.6, -19)
        c.bezierCurveTo(-7, -18, -12.8, -14, -12.2, -7.6)
        c.bezierCurveTo(-11.8, -2.4, -7, -1, 0, -1)
        c.bezierCurveTo(7, -1, 11.8, -2.4, 12.2, -7.6)
        c.bezierCurveTo(12.8, -14, 7, -18, 3.6, -19)
        c.closePath()
      },
      HIDE,
      shade(HIDE_SH),
    )
    // derinin kıvrımları ve keçi kılı
    stroke(c, [-8.6, -6, -4.4, -4.4, 0, -4.2], 0.45, HIDE_SH, false)
    stroke(c, [4.4, -16.4, 7.6, -13.6, 8.6, -10], 0.4, HIDE_SH, false)
    c.save()
    c.strokeStyle = HAIR
    c.lineWidth = 0.35
    c.beginPath()
    for (const [x, y] of [[-9, -11], [-7.4, -14.6], [-10.4, -7.2], [9, -12.4], [10.2, -6.6], [6, -3], [-5, -2.6], [7.8, -15.6]] as const) {
      c.moveTo(x, y)
      c.lineTo(x + 0.6, y + 0.9)
      c.moveTo(x + 1, y + 0.2)
      c.lineTo(x + 1.4, y + 1.1)
    }
    c.stroke()
    c.restore()
    // kenar ışığı ve parıltı
    stroke(c, [-11.4, -6, -11.4, -11.6, -7.4, -16.4], 0.55, 'rgba(255,246,222,0.9)', false)
    dab(c, -7.4, -12.6, 1.4, 2.6, 'rgba(255,248,230,0.45)')
    // ağzından taşan ufalanan peynir
    const ch = out ? 0.6 : 0
    puff(c, 0, -21.4 + ch, 3.8, 1.6, 7, 1.5, CHEESE, CHEESE_SH)
    for (const [x, y, r] of [[-2.4, -23.2, 0.7], [1.4, -23.6, 0.8], [3, -22.4, 0.6], [-0.4, -24, 0.55]] as const) {
      fine(() => ell(c, x, y + ch, r, r * 0.85, CHEESE, CHEESE_SH))
    }
    dab(c, -1.6, -22.4 + ch, 0.8, 0.4, '#ffffff')
    // bağlı boğaz: sarılmış ip, düğüm ucu sallanır
    ell(c, 0, -19.2, 4, 1.4, HIDE_D, HIDE_SH)
    for (const k of [-0.4, 0.5]) stroke(c, [-4, -19.4 + k, 0, -19 + k + 0.4, 4, -19.4 + k], 0.6, ROPE, false)
    const sw = Math.sin(t * 5) * 0.6
    stroke(c, [3.4, -19.2, 5.2 + sw, -17, 5.6 + sw * 1.4, -15.4], 0.5, ROPE, false)
    stroke(c, [3.4, -19.2, 6 + sw, -18.6, 7.2 + sw * 1.4, -17.2], 0.5, ROPE, false)
    // ön bacak ucu ve ön kol ucu (atışta yukarı kalkar)
    stump(5.6, -4, air ? 0.5 : 0.25, 3.6 - step)
    stump(9.6, -12, toss ? 2.6 : air ? 2.2 : 1.6 - Math.sin(t * 4) * 0.15, 4)
    // yüz: karnın üst yarısında
    const fx = 1.6
    const fy = out ? -10.6 : -11.6
    eye(c, fx - 2.4, fy - 1.2, 1.9, mood, t)
    eye(c, fx + 2.8, fy - 1.4, 1.7, mood, t)
    dab(c, fx - 4.4, fy + 2, 1.3, 0.8, BLUSH)
    dab(c, fx + 5.2, fy + 1.8, 1.1, 0.7, BLUSH)
    mouth(c, fx + 0.4, fy + 3.2, 1.7, mood, t)
    c.restore()
    // atış işareti: ağzının üstünde titreyen peynir topağı
    if (toss) {
      const s = Math.sin(t * 10)
      fine(() => {
        puff(c, 0.6 + s * 0.6, -28 - Math.abs(s) * 1.2, 2.2, 1.8, 6, 1.1, CHEESE, CHEESE_SH)
        dab(c, -0.2 + s * 0.6, -28.8 - Math.abs(s) * 1.2, 0.6, 0.4, '#ffffff')
      })
    }
    if (!roll) aura(c, mood, t, -8 * sx, -18 * sy, (fx + 6.4) * sx, (fy + 0.4) * sy)
  },
  // Tekirdağ Köftesi: közden yeni çıkmış uzunca yassı köfte; üstünde çapraz ızgara izleri, sırtında közlenmiş sivri biber,
  // altında kor ışığı, üstünden cızırtı buharı ve sıçrayan yağ damlaları. Saldırıda dürülüp yuvarlanır, atışta başının
  // üstünde kızgın biber titrer, sekmeden önce basılır; yorulunca buharı kesilir, kor söner, rengi soluklaşır
  tekirdag: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const roll = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const hot = !out && mood !== 'sleep'
    const MEAT = out ? '#94644c' : '#a85c34'
    const MEAT_SH = out ? '#5a3a2e' : '#5c2c1a'
    const MEAT_D = out ? '#74503e' : '#7c3c20'
    const SEAR = out ? 'rgba(60,36,28,0.45)' : 'rgba(54,20,10,0.66)'
    const FAT = 'rgba(232,170,110,0.55)'
    const SPICE = 'rgba(70,26,14,0.55)'
    const PEP = out ? '#7a8a52' : '#5e9a3a'
    const PEP_SH = '#2e5220'
    const RED = '#d8402a'
    const RED_SH = '#8a1e14'
    const cy = -7.8
    const body = () => {
      c.moveTo(-12, -7.8)
      c.bezierCurveTo(-12.4, -12.6, -6, -13.4, 0, -13)
      c.bezierCurveTo(7, -13.6, 12.8, -12.4, 12.6, -7.6)
      c.bezierCurveTo(12.4, -3, 7, -2.2, 0, -2.4)
      c.bezierCurveTo(-7, -2.2, -11.6, -3.2, -12, -7.8)
      c.closePath()
    }
    // altında kor ışığı (közden yeni çıkmış)
    if (hot && !air) {
      const p = 0.5 + 0.5 * Math.sin(t * 7)
      dab(c, 0, -0.6, 13, 2.4, `rgba(255,120,40,${0.18 + p * 0.12})`)
      dab(c, 0, -0.4, 8, 1.2, `rgba(255,200,90,${0.2 + p * 0.15})`)
    }
    // yorgun: sönmüş, tek ince duman
    if (out) {
      const k = frac(t * 0.6)
      c.save()
      c.globalAlpha *= (1 - k) * 0.6
      stroke(c, [-2, -14 - k * 6, -1 + Math.sin(k * 6) * 1.2, -16 - k * 7, -2.4, -18 - k * 8], 0.7, 'rgba(190,184,190,0.9)', false)
      c.restore()
    }
    // yuvarlanırken arkada bulanıklık ve hız çizgileri
    if (roll) {
      c.save()
      for (let i = 1; i <= 2; i++) {
        c.globalAlpha = 0.2 / i
        dab(c, -i * 3, cy, 9, 9, MEAT)
      }
      c.globalAlpha = 0.6
      for (const [y, l] of [[-3.6, 6], [-9, 9], [-14.4, 6]] as const) stroke(c, [-12, y, -12 - l, y], 0.7, '#ffd8a8', false)
      c.restore()
    }
    // kısa tombul ayaklar
    if (!roll && !air && !out) feet(c, 6, MEAT_D, mood === 'warn' ? Math.sin(t * 14) * 0.8 : !crouch && mood !== 'sleep' ? Math.sin(t * 7) * 0.6 : 0)
    c.save()
    let sx = 1
    let sy = 1
    if (crouch) {
      const k = Math.abs(Math.sin(t * 9))
      sx = 1.1 + k * 0.05
      sy = 0.84 - k * 0.04
    } else if (air) {
      sx = 0.9
      sy = 1.1
    } else if (mood === 'calm' || mood === 'sleep') {
      const k = Math.sin(t * 3)
      sx = 1 + k * 0.02
      sy = 1 - k * 0.025
    }
    if (out) {
      c.rotate(Math.sin(t * 2.6) * 0.05 + 0.04)
      sx *= 1.06
      sy *= 0.88
    }
    c.scale(sx, sy)
    if (roll) {
      // dürülüp tekerlek olur
      c.translate(0, cy)
      c.rotate(t * 12)
      c.scale(0.66, 1.3)
      c.translate(0, -cy)
    }
    blob(c, body, MEAT, shade(MEAT_SH))
    // çıtır kenar, ızgara izleri, yağ ve baharat benekleri (gövdeye kırpılı)
    c.save()
    c.beginPath()
    body()
    c.clip()
    c.strokeStyle = 'rgba(92,36,18,0.35)'
    c.lineWidth = 1.6
    c.beginPath()
    body()
    c.stroke()
    c.lineCap = 'round'
    c.strokeStyle = SEAR
    c.lineWidth = 1.15
    c.beginPath()
    for (const x of [-7.6, -1.6, 4.4, 10.4]) {
      c.moveTo(x - 3.2, -14)
      c.lineTo(x + 1.6, -1.6)
    }
    c.stroke()
    c.strokeStyle = out ? 'rgba(60,36,28,0.2)' : 'rgba(54,20,10,0.3)'
    c.lineWidth = 0.8
    c.beginPath()
    for (const x of [-6, 1, 8]) {
      c.moveTo(x - 4, -2)
      c.lineTo(x + 3.4, -14)
    }
    c.stroke()
    if (!out) {
      // izin yanında közün bıraktığı sıcak parıltı
      c.strokeStyle = 'rgba(255,170,90,0.28)'
      c.lineWidth = 0.4
      c.beginPath()
      for (const x of [-7.6, -1.6, 4.4, 10.4]) {
        c.moveTo(x - 4, -14)
        c.lineTo(x + 0.8, -1.6)
      }
      c.stroke()
    }
    for (const [x, y] of [[-9, -5.6], [-5.6, -11], [-1.4, -4.4], [3, -11.6], [9.6, -5], [-7, -8.6], [6.6, -3.6]] as const) dab(c, x, y, 0.55, 0.4, FAT)
    for (const [x, y] of [[-6.4, -5], [-2.2, -10.6], [0.8, -7], [10, -10.4], [-10.6, -9.4], [4.4, -4.6]] as const) dab(c, x, y, 0.35, 0.3, SPICE)
    c.restore()
    // kenar ışığı ve yağ parıltısı (sol üst)
    stroke(c, [-11.2, -6.4, -10.8, -10.6, -6.4, -12.4, -1.6, -12.4], 0.45, out ? 'rgba(240,220,200,0.45)' : 'rgba(255,226,180,0.7)', false)
    dab(c, -5.6, -10.8, 2.6, 0.7, out ? 'rgba(255,240,220,0.25)' : 'rgba(255,244,214,0.5)')
    dab(c, -8.6, -9.4, 0.6, 0.4, 'rgba(255,250,236,0.8)')
    // sırtında közlenmiş sivri biber
    if (!roll) {
      blob(
        c,
        () => {
          c.moveTo(-9, -12)
          c.bezierCurveTo(-6, -16, -1, -16.4, 2.6, -15.2)
          c.bezierCurveTo(1.6, -13.8, -3, -12.6, -9, -12)
          c.closePath()
        },
        PEP,
        shade(PEP_SH),
      )
      stroke(c, [2.4, -15.2, 3.6, -16.4, 4.6, -16.2], 0.55, '#6a7a3a', false)
      for (const [x, y] of [[-5.4, -14.2], [-1.6, -14.6], [-7.4, -12.8]] as const) dab(c, x, y, 0.6, 0.35, 'rgba(40,40,20,0.5)')
      dab(c, -4, -15, 1.6, 0.35, 'rgba(230,255,200,0.55)')
    }
    // yüz: sağ yarıda
    if (!roll) {
      const fx = 5.2
      const fy = -8.4
      eye(c, fx - 2.2, fy, 1.9, mood, t)
      eye(c, fx + 2.4, fy - 0.2, 1.7, mood, t)
      dab(c, fx - 4.2, fy + 2.8, 1.2, 0.7, BLUSH)
      dab(c, fx + 4.6, fy + 2.6, 1, 0.6, BLUSH)
      mouth(c, fx + 0.2, fy + 3.6, 1.6, mood, t)
    }
    c.restore()
    // cızırtı: yükselen buhar kıvrımları ve sıçrayan yağ damlaları
    if (hot) {
      const n = mood === 'warn' || mood === 'angry' ? 4 : 3
      for (let i = 0; i < n; i++) {
        const k = frac(t * (mood === 'warn' ? 1.3 : 0.8) + i / n)
        const x = -7 + i * (14 / (n - 1)) + Math.sin(k * 6 + i) * 1.4
        const y = -15 - k * 9
        c.save()
        c.globalAlpha *= (1 - k) * Math.min(1, k * 4) * 0.8
        stroke(c, [x, y, x + 1.2, y - 1.6, x - 0.4, y - 3.2, x + 0.8, y - 4.6], 0.8, '#fffaf0', false)
        c.restore()
      }
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 1.7 + i * 0.37)
        const side = i % 2 ? 1 : -1
        const x = side * (6 + i * 2) + side * k * 3
        const y = -12 - k * 5 + k * k * 6
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, x, y, 0.45, 0.45, i === 1 ? '#fff4c8' : '#ffd070')
        c.restore()
      }
    }
    // atış işareti: başının üstünde titreyen kızgın biber
    if (toss) {
      const s = Math.sin(t * 10)
      c.save()
      c.translate(3 + s * 0.6, -25 - Math.abs(s) * 1.2)
      c.rotate(0.5 + s * 0.15)
      fine(() => {
        blob(
          c,
          () => {
            c.moveTo(-1.2, -3)
            c.quadraticCurveTo(1.6, -2.6, 1.2, 0.6)
            c.quadraticCurveTo(0.6, 3.2, -0.6, 4.4)
            c.quadraticCurveTo(-1.4, 1.6, -1.2, -3)
            c.closePath()
          },
          RED,
          shade(RED_SH),
        )
        poly(c, [-1.4, -3, 1.2, -3.4, 0, -4.4], PEP, PEP_SH)
      })
      stroke(c, [0, -4.2, 0.4, -5.6], 0.45, '#4e7a2e', false)
      dab(c, -0.4, -1.4, 0.4, 1.1, 'rgba(255,220,200,0.7)')
      c.restore()
    }
    if (!roll) aura(c, mood, t, -6 * sx, -13.6 * sy, 11.2 * sx, -8.4 * sy)
  },
  // Maden Vagonu: eski gümüş madeninin paslı demir vagonu; tepeleme parlayan gümüş cevheri, perçinli kuşaklar, yan
  // yüzünde perçin halkalı gözler ve perçin burun, dört demir tekerlek. Saldırıda tekerlekleri kıvılcım saçarak döner,
  // atışta üstünde bir cevher titrer, sekmeden önce yaylanır; yorulunca tekerleği durur, öne yatar, cevheri dökülür
  gumushane: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const IRON = out ? '#8a5a46' : '#9c5a3a'
    const IRON_SH = '#55302a'
    const BAND = '#6c4234'
    const BAND_SH = '#3e2620'
    const RUST = 'rgba(200,110,60,0.45)'
    const RUST_D = 'rgba(90,40,26,0.4)'
    const WHEEL = '#5c4c4e'
    const WHEEL_SH = '#2e2428'
    const ORE = '#b4bccb'
    const ORE_SH = '#5c6274'
    const ROCK = '#6a6470'
    const ROCK_SH = '#3a3640'
    const spin = rush ? t * 22 : out || mood === 'sleep' ? 0.4 : mood === 'warn' ? Math.sin(t * 20) * 0.15 : t * 4
    const wy = air ? -2.6 : -3.4
    const wheel = (x: number) => {
      ell(c, x, wy, 3.5, 3.5, WHEEL, WHEEL_SH)
      c.save()
      c.strokeStyle = 'rgba(30,22,26,0.55)'
      c.lineWidth = 0.6
      c.beginPath()
      c.arc(x, wy, 2.3, 0, Math.PI * 2)
      for (let i = 0; i < 3; i++) {
        const a = spin + (i * Math.PI) / 3
        c.moveTo(x + Math.cos(a) * 2.3, wy + Math.sin(a) * 2.3)
        c.lineTo(x - Math.cos(a) * 2.3, wy - Math.sin(a) * 2.3)
      }
      c.stroke()
      c.restore()
      if (rush) dab(c, x, wy, 3.1, 3.1, 'rgba(120,104,110,0.35)')
      dab(c, x, wy, 0.9, 0.9, '#9a8a8a')
      dab(c, x - 1.4, wy - 1.8, 1, 0.5, 'rgba(255,240,230,0.45)')
    }
    // yorgunken yere dökülmüş cevher
    if (out)
      for (const [x, y, r] of [[13.4, -1, 1.5], [16, -0.9, 1.1], [11.2, -0.8, 1], [17.6, -0.7, 0.8]] as const) {
        fine(() => ell(c, x, y, r, r * 0.8, ORE, ORE_SH))
        dab(c, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.2, '#ffffff')
      }
    // hücumda arkada hız çizgileri ve tekerlek kıvılcımları
    if (rush) {
      c.save()
      c.globalAlpha = 0.6
      for (const [y, l] of [[-8, 7], [-14, 9], [-19, 6]] as const) stroke(c, [-15, y, -15 - l, y], 0.7, '#ffe6c8', false)
      c.restore()
      for (let i = 0; i < 5; i++) {
        const k = frac(t * 3 + i / 5)
        const x = -10 - k * 7 + (i % 2) * 14
        c.save()
        c.globalAlpha *= 1 - k
        stroke(c, [x, -0.6 - k * 3, x - 1.4, -0.2 - k * 3.6], 0.5, i % 2 ? '#fff2b0' : '#ffb04a', false)
        c.restore()
      }
    }
    c.save()
    if (out) {
      // öne yatmış, ön tekerlekler üstünde
      c.translate(9, 0)
      c.rotate(0.12 + Math.sin(t * 3) * 0.02)
      c.translate(-9, 0)
    }
    let lift = 0
    if (crouch) lift = Math.abs(Math.sin(t * 9)) * 1.6 + 0.6
    else if (mood === 'calm' && !air) lift = Math.abs(Math.sin(t * 8)) * -0.3
    // tekerlekler (arkadakiler biraz koyu)
    wheel(-8)
    wheel(8)
    c.save()
    c.translate(0, lift)
    // cevher yığını: tepeleme gümüş ve kaya
    const heap = out ? 2.4 : 0
    if (!out) {
      const g = 0.5 + 0.5 * Math.sin(t * 2.2)
      dab(c, 0, -23, 12.4, 5.4, `rgba(214,236,255,${0.16 + g * 0.1})`)
      dab(c, 0, -23.6, 8, 3.4, `rgba(240,250,255,${0.14 + g * 0.1})`)
    }
    puff(c, 0, -20.4 + heap, 10.4, 3.4 - heap * 0.6, 9, 2.6, ROCK, ROCK_SH)
    for (const [x, y, r] of [[-7, -22, 2.2], [-2.4, -24, 2.6], [3, -23.2, 2.3], [7.6, -21.6, 2], [0.4, -21.6, 1.8]] as const) {
      if (out && y < -23) continue
      poly(c, [x - r, y + heap + r * 0.4, x - r * 0.5, y + heap - r * 0.8, x + r * 0.6, y + heap - r * 0.7, x + r, y + heap + r * 0.3, x + r * 0.2, y + heap + r * 0.8], ORE, ORE_SH)
      dab(c, x - r * 0.3, y + heap - r * 0.35, r * 0.35, r * 0.18, '#ffffff')
    }
    // parıltılar: cevherde yanıp sönen gümüş ışıklar
    if (!out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.9 + i * 0.37)
        if (k > 0.4) continue
        const s = Math.sin((k / 0.4) * Math.PI) * 1.8
        const [x, y] = [[-3, -25.4], [5, -24.2], [-7.6, -23]][i]
        c.save()
        c.translate(x, y)
        c.fillStyle = '#f4fbff'
        c.beginPath()
        c.moveTo(0, -s)
        c.quadraticCurveTo(0, 0, s, 0)
        c.quadraticCurveTo(0, 0, 0, s)
        c.quadraticCurveTo(0, 0, -s, 0)
        c.quadraticCurveTo(0, 0, 0, -s)
        c.fill()
        c.restore()
      }
    // kasa: yukarı genişleyen demir tekne
    const bin = () => {
      c.moveTo(-13.6, -20)
      c.lineTo(13.6, -20)
      c.lineTo(11.2, -5.4)
      c.quadraticCurveTo(0, -4.6, -11.2, -5.4)
      c.closePath()
    }
    blob(c, bin, IRON, shade(IRON_SH))
    // pas lekeleri ve levha eki
    c.save()
    c.beginPath()
    bin()
    c.clip()
    for (const [x, y, rx, ry] of [[-8, -9, 2.6, 1.6], [9.4, -16.6, 2, 1.2], [-3, -17, 1.6, 0.9], [7, -7.4, 1.8, 1]] as const) {
      dab(c, x, y, rx, ry, RUST)
      dab(c, x + 0.6, y + 0.5, rx * 0.6, ry * 0.5, RUST_D)
    }
    c.strokeStyle = 'rgba(60,30,24,0.35)'
    c.lineWidth = 0.4
    c.beginPath()
    c.moveTo(-6.4, -20)
    c.lineTo(-5.6, -5)
    c.stroke()
    c.restore()
    // kuşaklar: üstte kalın dudak, köşelerde dikey demir
    blob(c, () => c.roundRect(-14.4, -21.4, 28.8, 2.6, 1), BAND, shade(BAND_SH))
    poly(c, [-13.4, -18.8, -11, -18.8, -9.2, -5.4, -11.2, -5.4], BAND, BAND_SH)
    poly(c, [13.4, -18.8, 11, -18.8, 9.2, -5.4, 11.2, -5.4], BAND, BAND_SH)
    const rivet = (x: number, y: number, r = 0.55) => {
      dab(c, x + 0.15, y + 0.15, r, r, 'rgba(40,20,16,0.6)')
      dab(c, x, y, r, r, '#b88a6a')
      dab(c, x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, '#ffe2c8')
    }
    for (let i = 0; i < 9; i++) rivet(-12 + i * 3, -20.1, 0.45)
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) rivet(k * (11.6 - i * 0.55), -16.8 + i * 3.4, 0.45)
    // kenar ışığı (sol üst)
    stroke(c, [-13.8, -21, 13.6, -21], 0.4, 'rgba(255,214,180,0.7)', false)
    stroke(c, [-12.8, -18.6, -11.4, -7], 0.4, 'rgba(255,200,160,0.55)', false)
    // perçin halkalı gözler ve perçin burun
    const fx = 3
    const fy = -13.6
    for (const [ex, r] of [[fx - 3, 2], [fx + 2.6, 1.8]] as const) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        rivet(ex + Math.cos(a) * (r + 1.1), fy + Math.sin(a) * (r + 1.1), 0.32)
      }
      eye(c, ex, fy, r, mood, t)
    }
    rivet(fx - 0.2, fy + 2.8, 0.75)
    mouth(c, fx - 0.2, fy + 5.2, 2, mood, t)
    // ön ve arka kanca
    stroke(c, [13, -8, 15.4, -8, 15.8, -9.2], 0.8, BAND, true)
    stroke(c, [-13, -8, -15.2, -8], 0.8, BAND, true)
    c.restore()
    c.restore()
    // atış işareti: yığının üstünde titreyen gümüş cevher
    if (toss) {
      const s = Math.sin(t * 10)
      const x = 1 + s * 0.6
      const y = -31 - Math.abs(s) * 1.2
      fine(() => poly(c, [x - 2.2, y + 1, x - 1, y - 1.8, x + 1.4, y - 1.6, x + 2.2, y + 0.8, x + 0.4, y + 2], ORE, ORE_SH))
      dab(c, x - 0.6, y - 0.6, 0.7, 0.35, '#ffffff')
    }
    aura(c, mood, t, -9, -17 + lift, 13.4, -12 + lift)
  },
  // Munzur Dağ Keçisi: Anadolu yaban keçisi; kaya rengi post, sırtında koyu çizgi, omzunda koyu kuşak, açık karın, geriye
  // kıvrık boğumlu uzun boynuzlar, koyu sakal, kalkık kısa kuyruk. Saldırıda başını indirip dörtnala toslar, havada
  // bacaklarını toplar, işarette ön toynağıyla kayayı eşeler; yorulunca başını yere eğer, soluk soluğa böğrü inip kalkar
  tunceli: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const butt = rush || (b.move === 'charge' && b.state === 'warn') || (b.move === 'dive' && b.state === 'attack')
    const COAT = out ? '#a2907e' : '#ad9378'
    const COAT_SH = '#5e4a40'
    const COAT_D = '#8a725e'
    const STRIPE = '#5a463a'
    const BELLY = '#e6d8c0'
    const HORN = '#9a8a6c'
    const HORN_SH = '#54462e'
    const HOOF = '#3e3430'
    const BEARD = '#4a3a32'
    // bacak: kalça (x0, y0), üst ve alt açılar (dikeyden; artı öne)
    const leg = (x0: number, y0: number, a1: number, a2: number, col: string) => {
      const kx = x0 + Math.sin(a1) * 4.8
      const ky = y0 + Math.cos(a1) * 4.8
      const fx = kx + Math.sin(a2) * 5
      const fy = ky + Math.cos(a2) * 5
      stroke(c, [x0, y0, kx, ky, fx, fy], 2, col)
      stroke(c, [kx + 0.5, ky + 0.6, fx + 0.3, fy - 0.8], 0.6, STRIPE, false)
      fine(() => ell(c, fx + 0.3, fy - 0.3, 1.2, 0.8, HOOF, '#1e1816', a2 * 0.6))
    }
    const p = t * 15
    const walk = !air && !rush && !out && mood !== 'sleep' ? Math.sin(t * 5) * 0.1 : 0
    const paw = mood === 'warn' && !air ? Math.max(0, Math.sin(t * 14)) : 0
    // [arka uzak, ön uzak, arka yakın, ön yakın]
    let legsA: [number, number][]
    if (air) legsA = [[-1, 0.4], [1.2, -1.2], [-0.8, 0.6], [1.4, -1]]
    else if (out) legsA = [[-0.3, 0.15], [0.35, -0.1], [-0.2, 0.15], [0.4, 0]]
    else if (rush) legsA = [[Math.sin(p + 1) * 0.6, Math.sin(p + 0.4) * 0.5 - 0.2], [Math.sin(p + 2.4) * 0.65, Math.sin(p + 1.8) * 0.6 - 0.3], [Math.sin(p) * 0.6, Math.sin(p - 0.6) * 0.5 - 0.2], [Math.sin(p + 3.4) * 0.65, Math.sin(p + 2.8) * 0.6 - 0.3]]
    else if (mood === 'sleep') legsA = [[-0.6, 1.6], [0.6, -1.7], [-0.7, 1.7], [0.7, -1.6]]
    else legsA = [[-0.1 - walk, 0], [0.08 + walk, 0], [0.05 + walk, 0], [-0.05 - walk + paw * 0.8, -paw * 1.2]]
    // uyurken karnının üstüne çöker
    const drop = mood === 'sleep' ? 5.4 : out ? 1.4 : 0
    const breath = out ? Math.sin(t * 9) * 0.5 : 0
    const hipY = -11.6 + drop
    // kuyruk: kısa, kalkık
    const wag = Math.sin(t * (mad(mood) ? 16 : 3)) * 0.6
    poly(c, [-9.6, -16.2 + drop, -12.4, -19.6 + drop + wag, -11.8, -16 + drop + wag * 0.5, -10, -14.8 + drop], STRIPE, '#2e2420')
    // uzak bacaklar
    leg(-6.8, hipY, legsA[0][0], legsA[0][1], COAT_D)
    leg(4.4, hipY, legsA[1][0], legsA[1][1], COAT_D)
    // baş konumu ve eğimi
    const hd = out ? 7.4 : butt ? 6 : mood === 'sleep' ? 3 : 0
    const hx = butt ? 12.4 : 10.6
    const hy = -21.4 + hd + drop
    const ha = out ? 0.75 : butt ? 0.55 : mood === 'sleep' ? 0.4 : 0.1
    // boyun
    blob(
      c,
      () => {
        c.moveTo(2.6, -18.2 + drop)
        c.bezierCurveTo(4.6, -20.4 + drop, hx - 3.4, hy - 3, hx - 1.6, hy - 2.2)
        c.lineTo(hx + 0.4, hy + 2.2)
        c.bezierCurveTo(hx - 1, hy + 3.6, 8.6, -13.4 + drop, 7.4, -11 + drop)
        c.closePath()
      },
      COAT,
      shade(COAT_SH),
    )
    // gövde: soluk soluğa böğür inip kalkar
    blob(c, () => c.ellipse(-1.6, -14.6 + drop, 9.4, 5 + breath, 0, 0, Math.PI * 2), COAT, shade(COAT_SH))
    c.save()
    c.beginPath()
    c.ellipse(-1.6, -14.6 + drop, 9.4, 5 + breath, 0, 0, Math.PI * 2)
    c.clip()
    // açık karın, sırt çizgisi, omuz kuşağı, kıl dokusu
    dab(c, -1.2, -9.6 + drop + breath, 8, 2.2, BELLY)
    stroke(c, [-10, -15.6 + drop, -6, -19 + drop, 0, -19.8 + drop, 6, -18.8 + drop], 1.1, STRIPE, false)
    stroke(c, [5.2, -19 + drop, 6.4, -14 + drop, 5.6, -10 + drop], 1.2, 'rgba(80,60,48,0.7)', false)
    c.strokeStyle = 'rgba(90,70,56,0.4)'
    c.lineWidth = 0.35
    c.beginPath()
    for (const [x, y] of [[-7, -14], [-4, -16.4], [-1, -13], [2, -15.6], [-5.6, -11.6], [0.6, -17.2]] as const) {
      c.moveTo(x, y + drop)
      c.lineTo(x - 0.8, y + 1 + drop)
    }
    c.stroke()
    c.restore()
    c.save()
    c.strokeStyle = 'rgba(255,240,214,0.8)'
    c.lineWidth = 0.5
    c.lineCap = 'round'
    c.beginPath()
    c.ellipse(-1.6, -14.6 + drop, 8.8, 4.4 + breath, 0, Math.PI * 1.02, Math.PI * 1.4)
    c.stroke()
    c.restore()
    // yakın bacaklar
    leg(-5.4, hipY, legsA[2][0], legsA[2][1], COAT)
    leg(6.2, hipY, legsA[3][0], legsA[3][1], COAT)
    // baş
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    c.scale(1.15, 1.15)
    // boğumlu, geriye kıvrık boynuz
    const HO = [-2.2, -2, -3, -8.4, -10, -10.8, -16.4, -6.6]
    const HI = [-16.4, -6.6, -10.4, -8.6, -3.6, -7, 0.6, -2.4]
    const bez = (q: number[], k: number, i: number) => (1 - k) ** 3 * q[i] + 3 * k * (1 - k) ** 2 * q[i + 2] + 3 * k * k * (1 - k) * q[i + 4] + k ** 3 * q[i + 6]
    const horn = (dx: number, dy: number, col: string, sh: string, ridges: boolean) => {
      blob(
        c,
        () => {
          c.moveTo(HO[0] + dx, HO[1] + dy)
          c.bezierCurveTo(HO[2] + dx, HO[3] + dy, HO[4] + dx, HO[5] + dy, HO[6] + dx, HO[7] + dy)
          c.bezierCurveTo(HI[2] + dx, HI[3] + dy, HI[4] + dx, HI[5] + dy, HI[6] + dx, HI[7] + dy)
          c.closePath()
        },
        col,
        shade(sh),
      )
      if (!ridges) return
      // ön yüzdeki boğumlar: dış kıvrımdan içe kısa çizgiler
      c.save()
      c.strokeStyle = 'rgba(70,56,36,0.7)'
      c.lineWidth = 0.4
      c.lineCap = 'round'
      c.beginPath()
      for (let i = 1; i < 9; i++) {
        const k = i / 9
        const ox = bez(HO, k, 0)
        const oy = bez(HO, k, 1)
        const ix = bez(HI, 1 - k, 0)
        const iy = bez(HI, 1 - k, 1)
        c.moveTo(ox + dx, oy + dy)
        c.lineTo(ox + (ix - ox) * 0.7 + dx, oy + (iy - oy) * 0.7 + dy)
      }
      c.stroke()
      c.restore()
      const hl: number[] = []
      for (const k of [0.1, 0.3, 0.5, 0.7]) hl.push(bez(HO, k, 0) * 0.8 + bez(HI, 1 - k, 0) * 0.2 + dx, bez(HO, k, 1) * 0.8 + bez(HI, 1 - k, 1) * 0.2 + dy)
      stroke(c, hl, 0.35, 'rgba(255,240,206,0.6)', false)
    }
    horn(1.2, 0.2, '#7e6e54', HORN_SH, false)
    // kulak
    poly(c, [-2.4, -0.8, -5.4, 0.6 + Math.sin(t * 2) * 0.3, -2.4, 1], COAT_D, COAT_SH)
    // baş: uzunca, burnu sağ altta
    blob(
      c,
      () => {
        c.moveTo(-3, -2.4)
        c.bezierCurveTo(-1, -3.8, 2.2, -2.6, 4.4, 0.2)
        c.bezierCurveTo(5.8, 2, 5, 3.6, 3.2, 3.4)
        c.bezierCurveTo(1, 3.2, -1.4, 2.6, -2.8, 1.6)
        c.bezierCurveTo(-4, 0.6, -4, -1.6, -3, -2.4)
        c.closePath()
      },
      COAT,
      shade(COAT_SH),
    )
    // yüz çizgisi (koyu alın-burun şeridi), burun
    stroke(c, [-1.4, -2.6, 1.8, -1.4, 4.2, 0.8], 0.7, 'rgba(90,68,54,0.55)', false)
    dab(c, 4.4, 1.6, 0.4, 0.5, '#3e3030')
    dab(c, -1.4, -2.2, 1.4, 0.5, 'rgba(255,246,226,0.7)')
    // sakal
    const bw = Math.sin(t * 3) * 0.3
    c.save()
    c.translate(1.6, 3)
    c.rotate(-ha * 0.8 + bw * 0.2)
    poly(c, [-1.2, -0.4, 1.4, -0.2, 0.6, 3.6, 0, 2.6, -0.6, 3.2], BEARD, '#2a201c')
    c.restore()
    horn(0, 0, HORN, HORN_SH, true)
    eye(c, 0.2, -0.6, 1.6, mood, t)
    mouth(c, 3.2, 2.4, 0.9, mood, t)
    c.restore()
    // eşelerken toynağın altından sıçrayan çakıl
    if (paw > 0.3)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 3 + i / 3)
        dab(c, 9 - k * 5 - i, -1 - Math.sin(k * Math.PI) * 3, 0.5, 0.5, '#8a7a6a')
      }
    // aura: baş eğimine göre
    const ca = Math.cos(ha)
    const sa = Math.sin(ha)
    aura(c, mood, t, hx - 3, hy - 4, hx + 5.3 * ca - 1.8 * sa, hy + 5.3 * sa + 1.8 * ca)
  },
  // Sagalassos Taş Aslanı: antik çeşmenin kireçtaşı aslan heykeli; kıvırcık taş yele, ağzından damlayan çeşme suyu, sırtında
  // ve yelesinde yosun, böğründe kılcal çatlak. Saldırıda yelesi önde ağır ağır toslar, işarette ön pençesiyle taşı eşeler,
  // sekmeden önce çömelir, havada pençelerini toplar; yorulunca sfenks gibi yere çöker, başı pençelerinde, yelesi tepede
  burdur: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const crouch = b.move === 'hop' && b.state === 'warn'
    const lie = out || mood === 'sleep'
    const STONE = out ? '#d2c6ae' : '#dfcfae'
    const STONE_SH = '#7e6c5c'
    const STONE_D = '#c4b292'
    const MANE = out ? '#b8966a' : '#c69a5e'
    const MANE_L = out ? '#cbb08a' : '#d8b67e'
    const MANE_SH = '#6a4a30'
    const CURL = 'rgba(106,74,48,0.6)'
    const CRACK = 'rgba(96,74,60,0.62)'
    const MOSS = '#7a9648'
    const MOSS_L = 'rgba(176,200,110,0.85)'
    const WATER = '#9ad8ec'
    // kalın taş bacak: kalça (x0, y0), üst ve alt açılar (dikeyden; artı öne)
    const leg = (x0: number, y0: number, a1: number, a2: number, col: string) => {
      const kx = x0 + Math.sin(a1) * 4.2
      const ky = y0 + Math.cos(a1) * 4.2
      const fx = kx + Math.sin(a2) * 4
      const fy = ky + Math.cos(a2) * 4
      stroke(c, [x0, y0, kx, ky, fx, fy], 3.1, col)
      ell(c, fx + 0.7, fy - 0.6, 1.9, 1.2, col, STONE_SH)
      fine(() => stroke(c, [fx + 1.2, fy - 1.3, fx + 1.4, fy - 0.2, fx + 2, fy - 1.2, fx + 2.1, fy - 0.3], 0.3, CRACK, false))
    }
    const p = t * 11
    const walk = !air && !rush && !lie && !crouch ? Math.sin(t * 4.5) * 0.1 : 0
    const paw = mood === 'warn' && !air && !crouch && b.move !== 'hop' ? Math.max(0, Math.sin(t * 13)) : 0
    // [arka uzak, ön uzak, arka yakın, ön yakın]
    let legsA: [number, number][]
    if (air) legsA = [[-1.1, 0.5], [1.2, -1.1], [-0.9, 0.7], [1.4, -0.9]]
    else if (lie) legsA = [[-0.6, 1.75], [1.35, 1.6], [-0.5, 1.8], [1.45, 1.62]]
    else if (crouch) legsA = [[-0.7, 0.9], [0.7, -0.7], [-0.6, 0.95], [0.8, -0.6]]
    else if (rush) legsA = [[Math.sin(p + 1) * 0.5, Math.sin(p + 0.4) * 0.4 - 0.15], [Math.sin(p + 2.4) * 0.55, Math.sin(p + 1.8) * 0.5 - 0.25], [Math.sin(p) * 0.5, Math.sin(p - 0.6) * 0.4 - 0.15], [Math.sin(p + 3.4) * 0.55, Math.sin(p + 2.8) * 0.5 - 0.25]]
    else legsA = [[-0.08 - walk, 0], [0.06 + walk, 0], [0.05 + walk, 0], [-0.05 - walk + paw * 0.8, -paw * 1.1]]
    const drop = lie ? 5.4 : crouch ? 2.2 : 0
    const breath = out ? Math.sin(t * 9) * 0.45 : 0
    const hipY = -9.4 + drop
    // temas gölgesi
    if (!air) dab(c, 0.5, 0, 12, 1.3, 'rgba(40,24,30,0.22)')
    // kuyruk: kıvrık, ucunda taş püskül
    const wag = Math.sin(t * (mad(mood) ? 9 : 2.4)) * 1.2
    const tl = lie ? 3.4 : 0
    stroke(c, [-10, -13.4 + drop, -13, -14.6 + drop + tl * 0.6, -14.2, -18 + drop + wag + tl, -12.8, -20.2 + drop + wag + tl], 1.1, STONE_D)
    fine(() => poly(c, [-13.6, -19.6 + drop + wag + tl, -12.4, -22.6 + drop + wag * 1.2 + tl, -11.6, -19.8 + drop + wag + tl, -12.6, -19 + drop + wag + tl], MANE, MANE_SH))
    // uzak bacaklar
    leg(-6.4, hipY, legsA[0][0], legsA[0][1], STONE_D)
    leg(4, hipY + 0.4, legsA[1][0], legsA[1][1], STONE_D)
    // gövde: kalın, yuvarlak taş
    const by = -12.6 + drop
    blob(c, () => c.ellipse(-2, by, 9.2, 5 + breath, 0, 0, Math.PI * 2), STONE, shade(STONE_SH))
    c.save()
    c.beginPath()
    c.ellipse(-2, by, 9.2, 5 + breath, 0, 0, Math.PI * 2)
    c.clip()
    // karın gölgesi, taş benekleri, kılcal çatlak, sırtta yosun
    dab(c, -1.4, by + 4.6, 9, 2.2, 'rgba(110,88,72,0.24)')
    for (const [x, y, r] of [[-7, -1.6, 0.5], [-4, 1.4, 0.4], [-0.6, -2.6, 0.45], [2.4, 0.6, 0.5], [-5.4, 3, 0.35]] as const) dab(c, x, by + y, r, r * 0.8, 'rgba(120,100,80,0.35)')
    stroke(c, [-3.8, by - 3.8, -3, by - 1.8, -3.9, by - 0.4, -2.8, by + 1.6], 0.35, CRACK, false)
    stroke(c, [-3, by - 1.8, -1.8, by - 1.2], 0.3, CRACK, false)
    dab(c, -6.2, by - 4.3, 3.2, 1.3, MOSS)
    dab(c, -6.8, by - 4.7, 1.8, 0.6, MOSS_L)
    dab(c, -2.4, by - 4.9, 1.4, 0.7, MOSS)
    c.restore()
    // kenar ışığı
    c.save()
    c.strokeStyle = 'rgba(255,246,224,0.85)'
    c.lineWidth = 0.55
    c.lineCap = 'round'
    c.beginPath()
    c.ellipse(-2, by, 8.6, 4.4 + breath, 0, Math.PI * 1.04, Math.PI * 1.45)
    c.stroke()
    c.restore()
    // yakın bacaklar
    leg(-4.8, hipY + 0.2, legsA[2][0], legsA[2][1], STONE)
    leg(5.6, hipY + 0.6, legsA[3][0], legsA[3][1], STONE)
    // baş konumu: yatınca pençelerinin üstünde, toslarken önde ve alçakta
    const hx = lie ? 9.6 : rush ? 9.8 : crouch ? 8.8 : 8.4
    const hy = lie ? -8.2 : (rush ? -15 : -17.4) + drop
    // yele: sivri uçlu, geriye kıvrılan taş tutamlar (dışta koyu aşı boyası, içte açık halka); alt yanında yosun
    const mw = rush ? Math.sin(t * 22) * 0.25 : 0
    const mx0 = hx - 1.2
    const my0 = hy + 0.4
    const tufts = (R: number, r0: number, n: number, sw: number, col: string, sh: string) =>
      blob(
        c,
        () => {
          for (let i = 0; i < n; i++) {
            const a0 = (i / n) * Math.PI * 2
            const a1 = ((i + 0.5) / n) * Math.PI * 2 + sw
            const a2 = ((i + 1) / n) * Math.PI * 2
            const rr = R * (1 + (i % 3 === 1 ? 0.08 : 0) + mw * 0.1)
            if (i === 0) c.moveTo(mx0 + Math.cos(a0) * r0, my0 + Math.sin(a0) * r0)
            c.quadraticCurveTo(mx0 + Math.cos(a0 + 0.05) * rr * 0.92, my0 + Math.sin(a0 + 0.05) * rr * 0.92, mx0 + Math.cos(a1) * rr, my0 + Math.sin(a1) * rr)
            c.quadraticCurveTo(mx0 + Math.cos(a2 - 0.15) * r0 * 1.08, my0 + Math.sin(a2 - 0.15) * r0 * 1.08, mx0 + Math.cos(a2) * r0, my0 + Math.sin(a2) * r0)
          }
        },
        col,
        shade(sh),
      )
    tufts(7.8, 5.2, 11, 0.32, MANE, MANE_SH)
    tufts(6.2, 4.4, 9, 0.4, MANE_L, MANE_SH)
    c.save()
    c.strokeStyle = CURL
    c.lineWidth = 0.4
    c.lineCap = 'round'
    c.beginPath()
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.1
      c.moveTo(mx0 + Math.cos(a) * 5.4, my0 + Math.sin(a) * 5.4)
      c.quadraticCurveTo(mx0 + Math.cos(a + 0.2) * 6.6, my0 + Math.sin(a + 0.2) * 6.6, mx0 + Math.cos(a + 0.36) * 7.1, my0 + Math.sin(a + 0.36) * 7.1)
    }
    c.stroke()
    c.strokeStyle = 'rgba(255,240,206,0.75)'
    c.lineWidth = 0.5
    c.beginPath()
    c.ellipse(mx0, my0, 6.4, 6.4, 0, Math.PI * 1.1, Math.PI * 1.45)
    c.stroke()
    c.restore()
    dab(c, hx - 6.4, hy + 4.6, 2, 1.1, MOSS)
    dab(c, hx - 6.8, hy + 4.2, 1, 0.5, MOSS_L)
    // yüz: kulaklar, geniş alın, açık renk burun-ağız topağı, geniş burun
    for (const [x, y] of [[hx - 2.2, hy - 3.9], [hx + 3.2, hy - 4.1]] as const) {
      ell(c, x, y, 1.4, 1.3, STONE, STONE_SH)
      dab(c, x + 0.1, y + 0.2, 0.7, 0.6, 'rgba(150,120,100,0.5)')
    }
    ell(c, hx + 1.1, hy + 0.3, 4.7, 4.4, STONE, STONE_SH)
    stroke(c, [hx - 2.8, hy - 1, hx - 2, hy + 0.6, hx - 2.6, hy + 1.8], 0.3, CRACK, false)
    dab(c, hx - 0.8, hy - 3, 2, 0.6, 'rgba(255,248,230,0.7)')
    ell(c, hx + 2.6, hy + 2.2, 2.9, 1.9, '#efe4cc', STONE_SH)
    for (const [x, y] of [[1.4, 2], [1.1, 2.7], [3.8, 2], [4.1, 2.7]] as const) dab(c, hx + x, hy + y, 0.22, 0.22, 'rgba(120,96,80,0.7)')
    blob(c, () => {
      c.moveTo(hx + 1.3, hy + 0.5)
      c.quadraticCurveTo(hx + 2.6, hy + 0.1, hx + 3.9, hy + 0.5)
      c.quadraticCurveTo(hx + 3.4, hy + 1.6, hx + 2.6, hy + 1.8)
      c.quadraticCurveTo(hx + 1.8, hy + 1.6, hx + 1.3, hy + 0.5)
    }, '#9a7a64', shade('#5e4636'))
    // sarmal göz küçük kalınca kararır: yorgunken göz büyür
    const er = mood === 'dizzy' ? 1.95 : 1.5
    eye(c, hx - 0.2, hy - 1.3, er, mood, t)
    eye(c, hx + 3.8, hy - 1.4, er - 0.1, mood, t)
    mouth(c, hx + 2.6, hy + 3.2, 1.05, mood, t)
    // çeşme suyu: sakinken ağız kenarından damlar, kükrerken öne sıçrar, yorgunken ince ince süzülür
    const mx = hx + 3.9
    const my = hy + 3.5
    if (mad(mood)) {
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.2 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        fine(() => ell(c, mx + 1 + k * 7, my - 1 + k * (k * 7 - 3), 0.7, 0.55, WATER))
        c.restore()
      }
    } else if (mood !== 'sleep') {
      const k = frac(t * (out ? 1.8 : 0.9))
      c.save()
      c.globalAlpha *= 1 - k * k
      fine(() => blob(c, () => {
        c.moveTo(mx, my + k * k * 7 - 0.9)
        c.quadraticCurveTo(mx + 0.8, my + k * k * 7 + 0.4, mx, my + k * k * 7 + 0.7)
        c.quadraticCurveTo(mx - 0.8, my + k * k * 7 + 0.4, mx, my + k * k * 7 - 0.9)
      }, WATER))
      c.restore()
      if (out) stroke(c, [mx, my, mx + 0.3, my + 2.2], 0.4, 'rgba(154,216,236,0.8)', false)
    }
    // eşelerken pençenin altından sıçrayan taş kırıntısı
    if (paw > 0.3)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 3 + i / 3)
        dab(c, 9 - k * 5 - i, -1 - Math.sin(k * Math.PI) * 3, 0.5, 0.5, '#b8a888')
      }
    aura(c, mood, t, hx - 4, hy - 5, hx + 5, hy + 0.6)
  },
  // Kervan Devesi: tek hörgüçlü kum rengi kervan devesi; sırtında kırmızı-lacivert desenli püsküllü halı, yanında çizgili
  // heybe, boynunun altında sallanan pirinç çan, sarkık dudak ve uzun kirpik. Saldırıda boynunu öne uzatıp dörtnala toslar,
  // atışta başını kaldırır ve tepesinde tuz kesesi titrer, sekmeden önce çömelir; yorulunca dizlerini kırıp çöker, hörgücü tepede
  aksaray: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const kneel = out || mood === 'sleep'
    const COAT = out ? '#caa06e' : '#d6a868'
    const COAT_SH = '#7a5234'
    const COAT_D = '#b88a52'
    const BELLY = '#ecd4a6'
    const PAD = '#8a6446'
    const RUG = '#b8322c'
    const RUG_SH = '#6e1a1a'
    const NAVY = '#2c3c74'
    const GOLD = '#e8b84a'
    const BAG = '#d86a2a'
    const SALT = '#f4eee2'
    // uzun bacak: kalça (x0, y0), üst ve alt açılar (dikeyden; artı öne); dizde boğum, ayakta geniş taban
    const leg = (x0: number, y0: number, a1: number, a2: number, col: string) => {
      const kx = x0 + Math.sin(a1) * 6.2
      const ky = y0 + Math.cos(a1) * 6.2
      const fx = kx + Math.sin(a2) * 6
      const fy = ky + Math.cos(a2) * 6
      stroke(c, [x0, y0, kx, ky, fx, fy], 2.1, col)
      fine(() => ell(c, kx, ky, 1.05, 0.95, col, COAT_SH))
      fine(() => ell(c, fx + 0.5, fy - 0.4, 1.7, 0.8, PAD, '#4a3424', a2 * 0.5))
    }
    const p = t * 12
    const walk = !air && !rush && !kneel && !crouch && !toss ? Math.sin(t * 4) * 0.12 : 0
    // [arka uzak, ön uzak, arka yakın, ön yakın]
    let legsA: [number, number][]
    if (air) legsA = [[-0.9, 0.6], [1.1, -1], [-0.7, 0.8], [1.3, -0.8]]
    else if (kneel) legsA = [[-0.6, 1.75], [0.9, -1.6], [-0.5, 1.8], [1, -1.62]]
    else if (crouch) legsA = [[-0.55, 0.75], [0.55, -0.55], [-0.45, 0.8], [0.6, -0.5]]
    else if (rush) legsA = [[Math.sin(p + 1) * 0.55, Math.sin(p + 0.4) * 0.45 - 0.15], [Math.sin(p + 2.4) * 0.6, Math.sin(p + 1.8) * 0.55 - 0.25], [Math.sin(p) * 0.55, Math.sin(p - 0.6) * 0.45 - 0.15], [Math.sin(p + 3.4) * 0.6, Math.sin(p + 2.8) * 0.55 - 0.25]]
    else legsA = [[-0.06 - walk, 0], [0.06 + walk, 0], [0.04 + walk, 0], [-0.04 - walk, 0]]
    const drop = kneel ? 7.6 : crouch ? 2.4 : 0
    const breath = out ? Math.sin(t * 9) * 0.5 : 0
    const hipY = -12.8 + drop
    if (!air) dab(c, 0, 0, 13, 1.3, 'rgba(40,24,30,0.22)')
    // kuyruk: ince, ucu püsküllü, sarkık
    const wag = Math.sin(t * (mad(mood) ? 8 : 2)) * 0.8
    stroke(c, [-11, -17.4 + drop, -12.4 + wag * 0.3, -14 + drop, -12 + wag, -11.4 + drop], 0.8, COAT_D)
    fine(() => ell(c, -12 + wag, -10.8 + drop, 0.8, 1.3, '#6a4a30'))
    // uzak bacaklar
    leg(-7, hipY, legsA[0][0], legsA[0][1], COAT_D)
    leg(4.4, hipY, legsA[1][0], legsA[1][1], COAT_D)
    // baş ve boyun: toslarken öne uzanır, atışta kalkar, yorgunken yere iner
    const hx = kneel ? 13.4 : rush ? 14 : toss ? 10.6 : 12
    const hy = kneel ? (out ? -9 : -8) : rush ? -19 + drop : toss ? -26.4 : -24.4 + drop
    const ha = kneel ? 0.35 : rush ? 0.15 : toss ? -0.35 : 0.05
    blob(
      c,
      () => {
        c.moveTo(2.4, -20.6 + drop)
        c.bezierCurveTo(7.4, -20 + drop, hx - 4.4, hy + 5, hx - 2.9, hy - 1.8)
        c.lineTo(hx + 0.9, hy + 1.8)
        c.bezierCurveTo(hx - 0.6, hy + 6.4, 10, -11.6 + drop, 5.8, -12 + drop)
        c.closePath()
      },
      COAT,
      shade(COAT_SH),
    )
    stroke(c, [4.6, -19.2 + drop, (4.6 + hx) / 2 + 1, (-19 + drop + hy) / 2 + 2.2, hx - 2.4, hy - 0.4], 0.45, 'rgba(255,240,210,0.6)', false)
    // gövde
    const by = -16.6 + drop
    blob(c, () => c.ellipse(-2.4, by, 9.4, 4.8 + breath, 0, 0, Math.PI * 2), COAT, shade(COAT_SH))
    c.save()
    c.beginPath()
    c.ellipse(-2.4, by, 9.4, 4.8 + breath, 0, 0, Math.PI * 2)
    c.clip()
    dab(c, -2, by + 4.6, 9, 2.4, BELLY)
    c.restore()
    // hörgüç: basılacak yer, tepesi ışıkta
    blob(
      c,
      () => {
        c.moveTo(-8.6, by - 2.4)
        c.bezierCurveTo(-7.4, by - 10.6, 0.4, by - 11, 2.6, by - 2.6)
        c.closePath()
      },
      COAT,
      shade(COAT_SH),
    )
    stroke(c, [-6.8, by - 6.4, -4.6, by - 8.4, -2, by - 8.6], 0.55, 'rgba(255,244,218,0.85)', false)
    // halı: hörgücün iki yanından böğre iner; lacivert kenar, altın baklava, kenarında püskül
    const rugT = by - 2.6
    const rugB = by + 3.4
    blob(
      c,
      () => {
        c.moveTo(-9.6, rugT + 0.4)
        c.quadraticCurveTo(-3, rugT - 1.6, 3.6, rugT + 0.4)
        c.lineTo(3.4, rugB)
        c.lineTo(-9.2, rugB)
        c.closePath()
      },
      RUG,
      shade(RUG_SH),
    )
    c.save()
    c.beginPath()
    c.moveTo(-9.6, rugT + 0.4)
    c.quadraticCurveTo(-3, rugT - 1.6, 3.6, rugT + 0.4)
    c.lineTo(3.4, rugB)
    c.lineTo(-9.2, rugB)
    c.closePath()
    c.clip()
    c.fillStyle = NAVY
    c.fillRect(-10, rugB - 1.5, 14, 1.5)
    c.fillRect(-10, rugT - 2, 1.6, 8)
    c.fillRect(2.2, rugT - 2, 1.6, 8)
    for (const x of [-5.6, -2.8, 0]) {
      c.beginPath()
      c.moveTo(x, rugT + 0.6)
      c.lineTo(x + 1.1, rugT + 2)
      c.lineTo(x, rugT + 3.4)
      c.lineTo(x - 1.1, rugT + 2)
      c.closePath()
      c.fillStyle = GOLD
      c.fill()
      dab(c, x, rugT + 2, 0.35, 0.35, NAVY)
    }
    for (let x = -9.4; x < 3.4; x += 1.2) dab(c, x + 0.6, rugB - 0.75, 0.3, 0.3, GOLD)
    c.restore()
    for (let i = 0; i < 7; i++) {
      const x = -8.6 + i * 1.9
      const sw = Math.sin(t * (rush ? 18 : 3) + i) * (rush ? 0.6 : 0.2)
      stroke(c, [x, rugB, x - sw, rugB + 1.5], 0.45, i % 2 ? GOLD : '#e85a3a', false)
    }
    // heybe: çizgili dokuma torba, kapağı düğmeli
    const hb = by + 0.8
    const hl = -1.6
    fine(() => blob(c, () => c.roundRect(hl, hb, 5.4, 5.2, 1.3), BAG, shade('#8a3a14')))
    c.save()
    c.beginPath()
    c.roundRect(hl, hb, 5.4, 5.2, 1.3)
    c.clip()
    c.fillStyle = NAVY
    c.fillRect(hl, hb + 2.8, 5.4, 0.7)
    c.fillStyle = GOLD
    c.fillRect(hl, hb + 3.9, 5.4, 0.45)
    c.restore()
    fine(() => poly(c, [hl - 0.2, hb - 0.2, hl + 5.6, hb - 0.2, hl + 5, hb + 2, hl + 0.4, hb + 2], '#c4502a', '#7a2a12'))
    dab(c, hl + 2.7, hb + 1.7, 0.5, 0.5, GOLD)
    // kenar ışığı
    c.save()
    c.strokeStyle = 'rgba(255,244,218,0.8)'
    c.lineWidth = 0.5
    c.lineCap = 'round'
    c.beginPath()
    c.ellipse(-2.4, by, 8.8, 4.2 + breath, 0, Math.PI * 1.02, Math.PI * 1.18)
    c.stroke()
    c.restore()
    // yakın bacaklar
    leg(-5.6, hipY + 0.2, legsA[2][0], legsA[2][1], COAT)
    leg(6, hipY + 0.4, legsA[3][0], legsA[3][1], COAT)
    // boynun altında sallanan pirinç çan
    const sw = Math.sin(t * (rush ? 16 : mad(mood) ? 10 : 2.6)) * (rush || mad(mood) ? 0.5 : 0.25)
    const bx = (6.4 + hx) / 2 + 0.6
    const byy = kneel ? -6.6 : (-12.6 + drop + hy + 1) / 2 + 2.6
    c.save()
    c.translate(bx, byy)
    c.rotate(sw)
    stroke(c, [0, -1.6, 0, 0.4], 0.4, '#8a2a2a', false)
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(-0.7, 0.2)
          c.quadraticCurveTo(-1.2, 2, -1.7, 2.8)
          c.lineTo(1.7, 2.8)
          c.quadraticCurveTo(1.2, 2, 0.7, 0.2)
          c.quadraticCurveTo(0, -0.4, -0.7, 0.2)
        },
        '#e2a83a',
        shade('#8a5a14'),
      ),
    )
    dab(c, -0.5, 1.4, 0.3, 0.7, 'rgba(255,248,200,0.85)')
    dab(c, Math.sin(t * 9) * 0.4, 3, 0.45, 0.45, '#6a4214')
    c.restore()
    // baş
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    c.scale(1.1, 1.1)
    // kulak
    poly(c, [-2.4, -1.8, -4, -3.6 + Math.sin(t * 2) * 0.3, -1.4, -2.6], COAT_D, COAT_SH)
    blob(
      c,
      () => {
        c.moveTo(-3, -2.2)
        c.bezierCurveTo(-1, -3.6, 3, -3, 5.4, -0.6)
        c.bezierCurveTo(6.6, 0.6, 6.4, 2.4, 5, 2.6)
        c.bezierCurveTo(3.6, 2.8, 2, 3, 0.6, 2.8)
        c.bezierCurveTo(-1.6, 2.6, -3.6, 1.2, -3.6, -0.4)
        c.closePath()
      },
      COAT,
      shade(COAT_SH),
    )
    // sarkık alt dudak, burun deliği, alın ışığı
    const lip = mood === 'dizzy' ? 0.6 : mad(mood) ? -0.2 : 0
    fine(() => ell(c, 3.8, 3 + lip, 1.9, 0.9, COAT_D, COAT_SH, 0.1))
    stroke(c, [5.2, 0, 5.8, 0.5, 5.6, 1.1], 0.4, '#5a3a24', false)
    dab(c, -0.4, -2.4, 2, 0.5, 'rgba(255,246,222,0.75)')
    // kirpikler (sakinken): kapağın üstünde üç kısa çizgi
    const er = mood === 'dizzy' ? 1.85 : 1.45
    if (!mad(mood) && mood !== 'dizzy')
      for (const k of [-0.7, 0, 0.7]) stroke(c, [0.3 + k * 1.3, -1 - er * 0.9, 0.3 + k * 1.8, -1 - er * 1.5], 0.3, '#3a2418', false)
    eye(c, 0.3, -1, er, mood, t)
    mouth(c, 4.4, 2.2, 0.85, mood, t)
    c.restore()
    // atış: başının üstünde titreyen tuz kesesi (ağzı iple bağlı, tuz serpintisi)
    if (toss) {
      const jx = Math.sin(t * 30) * 0.4
      const sx = hx - 0.6 + jx
      const sy = hy - 8
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(sx - 1, sy - 1.6)
            c.quadraticCurveTo(sx - 3, sy + 1, sx - 2.2, sy + 2.6)
            c.quadraticCurveTo(sx, sy + 3.4, sx + 2.2, sy + 2.6)
            c.quadraticCurveTo(sx + 3, sy + 1, sx + 1, sy - 1.6)
            c.closePath()
          },
          SALT,
          shade('#a8a090'),
        ),
      )
      fine(() => poly(c, [sx - 1.2, sy - 1.8, sx - 1.8, sy - 3.2, sx + 1.8, sy - 3.2, sx + 1.2, sy - 1.8], SALT, '#a8a090'))
      stroke(c, [sx - 1.3, sy - 1.7, sx + 1.3, sy - 1.7], 0.45, RUG, false)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2 + i / 3)
        dab(c, sx - 1.5 + i * 1.5, sy + 3 + k * 4, 0.3, 0.3, `rgba(255,255,255,${(1 - k).toFixed(2)})`)
      }
    }
    // aura: baş eğimine göre
    const ca = Math.cos(ha)
    const sa = Math.sin(ha)
    aura(c, mood, t, hx - 3, hy - 4, hx + 6.6 * ca - 0.6 * sa, hy + 6.6 * sa + 0.6 * ca)
  },
  // Ters Lale: Hakkari'nin ters lalesi (Fritillaria imperialis); soğanı üstünde uzun mor-yeşil gövde, tepesinde yeşil yaprak
  // tacı, tacın altında yüzün çevresinden aşağı sarkan turuncu-kırmızı çan çiçekler, çanların ağzından damlayan gözyaşı.
  // Havada dip yaprakları kanat gibi çırpar, atışta önündeki çanın altında iri bir gözyaşı titrer, sekmeden önce gövdesi
  // basılır; yorulunca boynunu büküp başını öne eğer, taç yaprakları basılacak yerde kalır
  hakkari: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const STEM = '#5e7e3a'
    const LEAF = out ? '#6a9a4a' : '#5ea242'
    const LEAF_D = '#3e7a30'
    const LEAF_SH = '#22461a'
    const BELL = out ? '#e08a4a' : '#ee6a2a'
    const BELL_B = out ? '#c0603a' : '#c8401e'
    const BELL_SH = '#7a2414'
    const FACE = out ? '#c8d48a' : '#c4dc78'
    const FACE_SH = '#5a7a2a'
    const BULB = '#d8bc8e'
    const TEAR = '#c4ecfa'
    const TEAR_SH = '#4a94bc'
    if (!air) dab(c, 0, 0, 8, 1.2, 'rgba(40,24,30,0.22)')
    // dip yaprakları: yerde etek gibi açılır, havada kanat gibi çırpar
    const flap = air ? Math.sin(t * (diving ? 22 : 13)) * 0.5 + (diving ? -0.5 : 0) : mad(mood) ? Math.sin(t * 18) * 0.06 : Math.sin(t * 2.2) * 0.05
    const sq = crouch ? 0.8 : 1
    const lowLeaf = (k: number, len: number, a0: number, col: string) => {
      const a = a0 + flap * (air ? 1 : 0.4)
      const x0 = k * 1
      const y0 = -3.6
      const tx = x0 + k * Math.cos(a) * len
      const ty = y0 - Math.sin(a) * len
      blob(
        c,
        () => {
          c.moveTo(x0, y0 - 0.9)
          c.quadraticCurveTo((x0 + tx) / 2 + k * 0.4, (y0 + ty) / 2 - 2.2, tx, ty)
          c.quadraticCurveTo((x0 + tx) / 2 + k * 0.6, (y0 + ty) / 2 + 1.2, x0, y0 + 0.9)
          c.closePath()
        },
        col,
        shade(LEAF_SH),
      )
      stroke(c, [x0 + k * 0.6, y0, (x0 + tx) / 2 + k * 0.3, (y0 + ty) / 2 - 0.5, tx - k * 1.2, ty + 0.2], 0.3, 'rgba(220,250,190,0.5)', false)
    }
    lowLeaf(-1, 7.4, 0.55, LEAF_D)
    lowLeaf(1, 7.4, 0.55, LEAF_D)
    // soğan: gövdenin tabanı, ayak gibi
    ell(c, 0, -2.6, 4.2, 2.7, BULB, '#8a6a44')
    stroke(c, [-1.6, -4.6, -1.2, -1.2], 0.3, 'rgba(140,104,66,0.6)', false)
    stroke(c, [1.4, -4.6, 1.2, -1.2], 0.3, 'rgba(140,104,66,0.6)', false)
    dab(c, -1.8, -3.6, 1.4, 0.6, 'rgba(255,246,222,0.7)')
    // havada soğanın kökleri sallanır
    if (air) for (const x of [-1.6, 0, 1.6]) stroke(c, [x, 0, x * 1.3 + Math.sin(t * 9 + x) * 0.4, 1.8], 0.35, '#b89a6a', false)
    lowLeaf(-1, 6.6, 0.95, LEAF)
    lowLeaf(1, 6.6, 0.95, LEAF)
    // boyun: yorgunken öne bükülür, uyurken hafif eğik; yürürken salınır
    const bend = out ? 0.8 : mood === 'sleep' ? 0.45 : toss ? -0.12 : mad(mood) ? 0.06 : Math.sin(t * 2.6) * 0.06
    const bob = !air && !out && mood !== 'sleep' && !mad(mood) && !crouch ? Math.abs(Math.sin(t * 5)) * 0.6 : 0
    const L = 13.4 * sq
    const sx = Math.sin(bend) * L * 0.8
    const sy = -4 - Math.cos(bend) * L - bob
    stroke(c, [0, -4.2, sx * 0.25, -4.2 - L * 0.5 - bob * 0.5, sx * 0.7, (sy - 4.2) / 2 - 3 - bob, sx, sy], 2.3, STEM)
    stroke(c, [-0.6, -6, sx * 0.25 - 0.6, -4.2 - L * 0.5 - bob * 0.5], 0.4, 'rgba(230,240,190,0.5)', false)
    // gövdedeki iki yaprak: kol gibi; atışta öndeki kalkar
    const midY = -4.2 - L * 0.45 - bob * 0.5
    const armL = Math.sin(t * 3) * 0.12
    const armR = toss ? -0.9 + Math.sin(t * 26) * 0.08 : mad(mood) ? -0.3 : Math.sin(t * 3 + 1) * 0.12
    for (const [k, a] of [[-1, armL], [1, armR]] as const) {
      c.save()
      c.translate(sx * 0.3, midY)
      c.rotate(k * (0.95 + a) - bend * 0.3)
      blob(
        c,
        () => {
          c.moveTo(0, 0)
          c.quadraticCurveTo(-1.4, -3, 0, -6.4)
          c.quadraticCurveTo(1.4, -3, 0, 0)
        },
        LEAF,
        shade(LEAF_SH),
      )
      stroke(c, [0, -0.6, 0, -5.4], 0.25, 'rgba(220,250,190,0.55)', false)
      c.restore()
    }
    // baş: yüz kubbesi, tepede taç, çevresinde sarkan çanlar
    c.save()
    c.translate(sx, sy - 1.4)
    const tilt = bend * (out ? 0.75 : 1.15)
    c.rotate(tilt)
    // taç: yukarı açılan sivri yapraklar
    const crownW = mad(mood) ? Math.sin(t * 20) * 0.05 : Math.sin(t * 2.4) * 0.05
    for (let i = 0; i < 7; i++) {
      const a = -1.05 + (i / 6) * 2.1 + crownW * (i - 3)
      const len = 6.6 - Math.abs(i - 3) * 0.6
      c.save()
      c.translate(0, -3)
      c.rotate(a)
      blob(
        c,
        () => {
          c.moveTo(-0.9, 0)
          c.quadraticCurveTo(-1.1, -len * 0.6, 0, -len)
          c.quadraticCurveTo(1.1, -len * 0.6, 0.9, 0)
        },
        i % 2 ? LEAF_D : LEAF,
        shade(LEAF_SH),
      )
      if (i % 2 === 0) stroke(c, [-0.2, -0.6, -0.1, -len * 0.8], 0.25, 'rgba(230,255,200,0.6)', false)
      c.restore()
    }
    // çan çiçek: (bx) takıldığı yer, len boy, rot dışa açı
    const bell = (bx: number, len: number, rot: number, col: string, deep: boolean) => {
      c.save()
      c.translate(bx, 0.6)
      // çanlar baş eğilse de yerçekimiyle aşağı sarkar
      c.rotate(rot - tilt * 0.8 +Math.sin(t * (mad(mood) ? 9 : 2.2) + bx) * 0.06)
      stroke(c, [0, -1.2, 0, 0.6], 0.5, STEM, false)
      blob(
        c,
        () => {
          c.moveTo(-0.6, 0)
          c.bezierCurveTo(-2.5, 0.1, -2.7, len * 0.5, -2.1, len * 0.86)
          c.quadraticCurveTo(-2.7, len + 0.5, -1.5, len + 0.5)
          c.quadraticCurveTo(-0.8, len - 0.1, 0, len + 0.7)
          c.quadraticCurveTo(0.8, len - 0.1, 1.5, len + 0.5)
          c.quadraticCurveTo(2.7, len + 0.5, 2.1, len * 0.86)
          c.bezierCurveTo(2.7, len * 0.5, 2.5, 0.1, 0.6, 0)
          c.closePath()
        },
        col,
        shade(BELL_SH),
      )
      if (!deep) {
        stroke(c, [-0.9, 1, -1.2, len * 0.75], 0.4, 'rgba(255,214,150,0.75)', false)
        stroke(c, [0.4, 1.4, 0.6, len * 0.8], 0.25, 'rgba(122,36,20,0.5)', false)
        // ağızdan sarkan sarı başçıklar
        for (const x of [-0.6, 0.5]) {
          stroke(c, [x, len, x * 1.2, len + 1.2], 0.25, '#f8e08a', false)
          dab(c, x * 1.2, len + 1.3, 0.3, 0.3, '#f8d04a')
        }
      }
      c.restore()
    }
    bell(-5.2, 4.8, 0.25, BELL_B, true)
    bell(5.2, 4.8, -0.25, BELL_B, true)
    // yüz kubbesi
    blob(c, () => c.ellipse(0, -0.8, 5.2, 4, 0, 0, Math.PI * 2), FACE, shade(FACE_SH))
    dab(c, -2, -3.4, 2.4, 0.7, 'rgba(255,240,200,0.75)')
    for (const x of [-3.6, 3.6]) dab(c, x, 0.8, 1, 0.6, BLUSH)
    bell(-7.8, 4.8, 0.4, BELL, false)
    bell(7.8, 4.8, -0.4, BELL, false)
    bell(-4.5, 5.2, 0.1, BELL, false)
    bell(4.5, 5.2, -0.1, BELL, false)
    const er = mood === 'dizzy' ? 1.85 : 1.45
    eye(c, -2, -1.6, er, mood, t)
    eye(c, 2, -1.6, er, mood, t)
    mouth(c, 0, 1.3, 0.9, mood, t)
    // gözyaşı: çanların ağzından damlar (sakinken seyrek, öfkede sık); atışta öndeki çanın altında iri damla titrer
    const tear = (x: number, y: number, r: number) =>
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(x, y - r * 1.8)
            c.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r)
            c.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.8)
          },
          TEAR,
          shade(TEAR_SH),
        ),
      )
    if (mood !== 'sleep' && !toss) {
      const n = mad(mood) ? 3 : out ? 2 : 1
      const spots = [[-4.6, 6.9], [8.2, 6.2], [-8.2, 6.2]] as const
      for (let i = 0; i < n; i++) {
        const k = frac(t * (mad(mood) ? 1.4 : 0.7) + i / n)
        c.save()
        c.globalAlpha *= 1 - k * k
        tear(spots[i][0], spots[i][1] + k * k * 8, 0.85)
        c.restore()
      }
    }
    if (toss) {
      const g = 0.8 + Math.abs(Math.sin(t * 9)) * 0.25
      tear(4.6 + Math.sin(t * 30) * 0.3, 8.8, g * 1.2)
      dab(c, 4.2, 7.9, 0.3, 0.45, '#ffffff')
    }
    c.restore()
    // aura: başın konumuna göre (bükülünce yüz öne iner)
    const ca = Math.cos(tilt)
    const sa = Math.sin(tilt)
    const fx = sx
    const fy = sy - 1.4
    const at = (x: number, y: number): [number, number] => [fx + x * ca - y * sa, fy + x * sa + y * ca]
    const [tx, ty] = at(-5, -4)
    const [nx, ny] = at(5.4, 0.4)
    const [nx2] = at(-5.4, 0.4)
    aura(c, mood, t, tx, ty, nx, ny, nx2)
  },
  // Çark Deresi Su Çarkı: Adapazarı'nın değirmen çarkı; yosunlu ahşap kürekler, demir çemberli jant, ortada yıllık halkalı
  // göbek kapağı (yüz, dönmez). Yürürken ağır ağır döner, kürek uçlarından su damlar; toslarken hızla yuvarlanır, ardında su
  // sıçrar; atışta tepesinde suyu taşan ahşap kova titrer; yorulunca durur, geriye yatar, küreklerinden su sızar
  sakarya: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const WOOD = out ? '#b48a5e' : '#a8743e'
    const WOOD_D = '#7e5028'
    const WOOD_SH = '#4e2e16'
    const PADDLE = out ? '#a88660' : '#9a6a3a'
    const HUB = out ? '#d8b48c' : '#d4a46a'
    const IRON = '#5a5660'
    const MOSS = 'rgba(96,150,58,0.85)'
    const WATER = '#8fd0ee'
    const WATER_SH = '#3a88b4'
    const R = 11
    const cy = -13.6
    const spin = rush ? t * 14 : out ? 0.25 : mood === 'sleep' ? 0.1 : mood === 'warn' ? 0.2 + Math.sin(t * 22) * 0.08 : t * 1.4
    const sq = crouch ? 0.88 : 1
    if (!air) dab(c, 0, 0, 12, 1.4, 'rgba(30,30,40,0.24)')
    // toslarken arkasında su sıçrar
    if (rush)
      for (let i = 0; i < 5; i++) {
        const k = frac(t * 3 + i / 5)
        c.save()
        c.globalAlpha *= 1 - k
        fine(() => ell(c, -8 - k * 9 - i * 0.6, -1.2 - Math.sin(k * Math.PI) * (4 + i), 0.9, 1.1, WATER, WATER_SH))
        c.restore()
      }
    c.save()
    c.scale(2 - sq, sq)
    c.translate(0, cy)
    if (out) c.rotate(-0.1)
    // kürekler: jantın dışına taşan tahtalar; ışığa bakan (sol üst) açık, öbür yan koyu
    for (let i = 0; i < 8; i++) {
      const a = spin + (i * Math.PI) / 4
      const lit = Math.cos(a) * 0.707 - LIT * Math.sin(a) * 0.707
      c.save()
      c.rotate(a)
      blob(c, () => c.roundRect(-1.9, -R - 3.6, 3.8, 5.6, 0.7), PADDLE)
      c.fillStyle = lit > 0 ? `rgba(255,236,200,${(lit * 0.3).toFixed(2)})` : `rgba(52,30,70,${(-lit * 0.32).toFixed(2)})`
      c.fillRect(-1.9, -R - 3.6, 3.8, 5.6)
      stroke(c, [-0.4, -R - 3, -0.4, -R + 1.4], 0.3, 'rgba(78,46,22,0.5)', false)
      dab(c, 0, -R - 3.3, 1.7, 0.55, MOSS)
      c.restore()
    }
    // tekerlek parmakları: göbekten jantın içine
    for (let i = 0; i < 4; i++) {
      const a = spin + Math.PI / 8 + (i * Math.PI) / 4
      const dx = Math.sin(a) * (R - 2)
      const dy = -Math.cos(a) * (R - 2)
      stroke(c, [-dx, -dy, dx, dy], 1.3, WOOD_D)
    }
    // jant: kalın ahşap halka, üstünde demir çember ve perçinler
    blob(
      c,
      () => {
        c.arc(0, 0, R, 0, Math.PI * 2)
        c.moveTo(R - 2.5, 0)
        c.arc(0, 0, R - 2.5, 0, Math.PI * 2, true)
      },
      WOOD,
      shade(WOOD_SH),
    )
    c.strokeStyle = IRON
    c.lineWidth = 0.55
    c.beginPath()
    c.arc(0, 0, R - 1.25, 0, Math.PI * 2)
    c.stroke()
    for (let i = 0; i < 8; i++) {
      const a = spin + Math.PI / 8 + (i * Math.PI) / 4
      dab(c, Math.sin(a) * (R - 1.25), -Math.cos(a) * (R - 1.25), 0.45, 0.45, '#8a8690')
    }
    // ıslak parıltı: jantın sol üstünde
    c.strokeStyle = 'rgba(220,244,255,0.7)'
    c.lineWidth = 0.5
    c.beginPath()
    if (LIT > 0) c.arc(0, 0, R - 0.4, Math.PI * 1.08, Math.PI * 1.38)
    else c.arc(0, 0, R - 0.4, Math.PI * 1.62, Math.PI * 1.92)
    c.stroke()
    // göbek kapağı: yıllık halkalı iri tahta, yüz burada (telefonda okunsun diye janta dek büyür)
    ell(c, 0, 0, 7.6, 7.6, HUB, WOOD_SH)
    c.strokeStyle = 'rgba(126,80,40,0.3)'
    c.lineWidth = 0.35
    for (const r of [3.4, 5.8]) {
      c.beginPath()
      c.ellipse(0.4, 0.5, r, r * 0.92, 0.3, 0, Math.PI * 2)
      c.stroke()
    }
    gloss(c, 0, 0, -3.2, -4.8, 2.4, 0.5)
    for (const x of [-5, 5.2]) dab(c, x, 1.8, 1.3, 0.8, BLUSH)
    const er = mood === 'dizzy' ? 2.4 : 2.15
    eye(c, -2.9, -1.6, er, mood, t)
    eye(c, 3.1, -1.6, er, mood, t)
    face(c, 0.2, 3.2, 1.45, mood, t, -6, -6.4)
    // su: kürek uçlarından damlar (yorgunken yavaş sızar, uykuda durur)
    if (mood !== 'sleep' && !rush) {
      const n = out ? 2 : 3
      for (let i = 0; i < n; i++) {
        const k = frac(t * (out ? 0.7 : 1.5) + i / n)
        const x = out ? -4 + i * 8 : -R - 2.4 + i * 1.6
        const y0 = out ? R + 2 : -2 + i * 3
        c.save()
        c.globalAlpha *= 1 - k * k
        fine(() =>
          blob(
            c,
            () => {
              const y = y0 + k * k * (12 - y0 * 0.4)
              c.moveTo(x, y - 1.6)
              c.quadraticCurveTo(x + 0.9, y, x, y + 0.8)
              c.quadraticCurveTo(x - 0.9, y, x, y - 1.6)
            },
            WATER,
            shade(WATER_SH),
          ),
        )
        c.restore()
      }
    }
    c.restore()
    // atış: tepesinde suyu taşan ahşap kova titrer
    if (toss) {
      const jx = Math.sin(t * 30) * 0.4
      const kx = jx
      const ky = cy - R - 9
      stroke(c, [kx - 3, ky - 1.4, kx - 2, ky - 4.6, kx + 2, ky - 4.6, kx + 3, ky - 1.4], 0.45, IRON)
      fine(() => poly(c, [kx - 3.4, ky - 1.6, kx + 3.4, ky - 1.6, kx + 2.6, ky + 3.6, kx - 2.6, ky + 3.6], PADDLE, WOOD_SH))
      stroke(c, [kx - 3.2, ky - 0.4, kx + 3.2, ky - 0.4], 0.45, IRON, false)
      stroke(c, [kx - 2.8, ky + 2.4, kx + 2.8, ky + 2.4], 0.45, IRON, false)
      fine(() => ell(c, kx, ky - 1.7, 3.2, 0.8, WATER, WATER_SH))
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.2 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, kx - 2.4 + i * 2.4 + (i - 1) * k * 2, ky - 2.4 - Math.sin(k * Math.PI) * 2.4, 0.55, 0.65, WATER)
        c.restore()
      }
    }
  },
  // Kanatlı Denizatı: Karun Hazinesi'nin altın broşu canlanmış; kıvrık kuyruklu altın denizatı, sırtında lapis şeritli iki
  // Lidya kanadı, başında taç, karnından sallanan üç inci. Havada kanat çırpar, dalarken burnunu yere çevirip kanatlarını
  // toplar, toslarken öne yatar; atışta burnunun ucunda iri bir inci parlar; yorulunca kanatları sarkar, altını solar
  usak: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack'
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const GOLD = out ? '#dcbc78' : '#e8b440'
    const GOLD_L = '#fff0b0'
    const GOLD_D = out ? '#c09a5a' : '#c48e2a'
    const GOLD_SH = '#7a4e12'
    const LAPIS = out ? '#5a6a9a' : '#2c4a9a'
    const CARN = '#c0392e'
    const PEARL = '#f8f2e6'
    const PEARL_SH = '#a89a88'
    if (!air) dab(c, 0, 0, 8, 1.2, 'rgba(40,24,30,0.22)')
    const bob = air || out || mood === 'sleep' || crouch ? 0 : Math.sin(t * 3) * 0.8
    const lean = diving ? 0.85 : rush ? 0.42 : out ? -0.14 : crouch ? 0.1 : 0
    const sq = crouch ? 0.88 : 1
    const flap = diving ? -0.7 : rush ? -0.5 : air ? Math.sin(t * 16) * 0.5 : out ? 0.75 : mood === 'warn' ? Math.sin(t * 30) * 0.08 : mood === 'sleep' ? 0.3 : Math.sin(t * 3) * 0.15
    c.save()
    c.scale(2 - sq, sq)
    c.translate(0, bob + (out ? 1.2 : 0) - 13)
    c.rotate(lean)
    c.translate(0, 13)
    // toslarken arkasında altın hız çizgileri
    if (rush) for (const y of [-20, -15, -10]) stroke(c, [-14 - frac(t * 4 + y) * 3, y, -9, y], 0.5, 'rgba(255,230,150,0.6)', false)
    // Lidya kanadı: omuzdan geriye ve yukarı kıvrılan orak, altında üç tüy ucu, ön kenarında lapis şerit
    const wing = (dx: number, s: number, col: string, a: number) => {
      c.save()
      c.translate(-2.4 + dx, -17.4)
      c.rotate(a)
      c.scale(s, s)
      blob(
        c,
        () => {
          c.moveTo(0, 1)
          c.bezierCurveTo(-1, -5, -5, -10, -11, -11)
          c.quadraticCurveTo(-9.4, -8.6, -11.8, -7.4)
          c.quadraticCurveTo(-8.6, -6.4, -10.4, -4.2)
          c.quadraticCurveTo(-7, -3.8, -7.8, -1.2)
          c.quadraticCurveTo(-4, -1.2, 0, 1)
        },
        col,
        shade(GOLD_SH),
      )
      stroke(c, [-0.8, -2.2, -3.4, -6.6, -8.4, -9.6], 0.9, LAPIS, false)
      for (const [x0, y0, x1, y1] of [[-3, -1.2, -8.8, -6.8], [-2, 0, -7.6, -3.2]] as const) stroke(c, [x0, y0, x1, y1], 0.3, 'rgba(122,78,18,0.6)', false)
      for (const [x, y] of [[-5.4, -6], [-7.4, -7.4], [-4.4, -3.6], [-6.2, -4.6]] as const) dab(c, x, y, 0.35, 0.35, GOLD_L)
      c.restore()
    }
    wing(1.8, 0.82, GOLD_D, -0.3 - flap * 0.8)
    // kıvrık kuyruk: incelen boğumlar, ucu öne, karnın altına kıvrılır
    const tail: [number, number, number][] = [[-1.8, -8.2, 3.2], [-2.4, -5.6, 2.8], [-1.4, -3.2, 2.4], [0.8, -2, 2], [2.8, -2.6, 1.6], [3.4, -4.4, 1.3], [2.2, -5.4, 1], [1.2, -4.6, 0.8]]
    for (let i = tail.length - 1; i >= 0; i--) ell(c, tail[i][0], tail[i][1], tail[i][2] * 0.62, tail[i][2] * 0.62, i % 2 ? GOLD_D : GOLD, GOLD_SH)
    for (const [x, y, r] of tail.slice(0, 5)) dab(c, x - LIT * r * 0.2, y - r * 0.25, r * 0.28, r * 0.16, 'rgba(255,240,176,0.75)')
    // sırt yüzgeci: ince kaburgalı yelpaze
    blob(
      c,
      () => {
        c.moveTo(-4.4, -16.6)
        c.quadraticCurveTo(-9.4, -15 + Math.sin(t * 9) * 0.4, -8.2, -10.6)
        c.lineTo(-3.8, -11)
      },
      GOLD_D,
      shade(GOLD_SH),
    )
    for (const k of [0.25, 0.5, 0.75]) stroke(c, [-4.2, -16.2 + k * 5.2, -8.4 + k * 0.4, -15 + k * 4.4], 0.3, 'rgba(122,78,18,0.6)', false)
    // gövde: S kıvrımı; ense geriye, karın öne
    blob(
      c,
      () => {
        c.moveTo(0.2, -21.6)
        c.bezierCurveTo(-4.6, -19.8, -5.6, -14, -3.6, -10)
        c.bezierCurveTo(-3, -8.4, -1.6, -7, 0.2, -6.8)
        c.bezierCurveTo(4.2, -6.6, 6.8, -10, 6.2, -13.6)
        c.bezierCurveTo(5.8, -16.4, 4, -17.8, 3.4, -19.4)
        c.quadraticCurveTo(2.6, -21.4, 0.2, -21.6)
      },
      GOLD,
      shade(GOLD_SH),
    )
    // karın plakaları: açık ve koyu yaylar
    for (let i = 0; i < 5; i++) {
      const y = -17.4 + i * 2.1
      const x = 4.2 + Math.sin((i / 4) * Math.PI) * 1.2
      stroke(c, [x - 1.6, y - 0.4, x, y + 0.3, x + 1.2, y - 0.2], 0.35, 'rgba(122,78,18,0.55)', false)
      stroke(c, [x - 1.4, y - 1, x + 0.6, y - 0.4], 0.3, 'rgba(255,240,176,0.7)', false)
    }
    stroke(c, [-3.8, -18, -4.8, -14, -3.4, -10.2], 0.5, 'rgba(255,240,176,0.7)', false)
    // sırt dikenleri
    for (const [x, y] of [[-2.6, -20.2], [-4.2, -17.6], [-4.6, -14.6]] as const) fine(() => poly(c, [x, y - 0.6, x - 1.4, y - 0.2, x + 0.2, y + 0.9], GOLD_D))
    // göğüste akik taşı
    fine(() => ell(c, 1.2, -14, 1.4, 1.6, CARN, '#6e1a14'))
    gloss(c, 1.2, -14, -0.45, -0.7, 0.6, 0.75)
    gloss(c, 0.6, -11.6, -2.2, -4.2, 1.6, 0.4)
    // karnın önünden sallanan üç inci sarkaç (yerçekimiyle hep aşağı)
    for (const [px, py, ph] of [[4.4, -8.6, 0], [5.8, -10.4, 1.3], [6.4, -12.6, 2.6]] as const) {
      const sw = Math.sin(t * (rush || mad(mood) ? 12 : 2.4) + ph) * (rush ? 0.5 : 0.18)
      c.save()
      c.translate(px, py)
      c.rotate(-lean + sw)
      stroke(c, [0, 0, 0, 2.2], 0.3, GOLD_D, false)
      fine(() => ell(c, 0, 3.2, 1, 1.05, PEARL, PEARL_SH))
      dab(c, -LIT * 0.35, 2.8, 0.3, 0.3, '#ffffff')
      c.restore()
    }
    wing(0, 0.92, GOLD, -0.1 - flap)
    // baş (iri: göz telefonda okunur), taç, aşağı eğik burun
    fine(() => poly(c, [-1.2, -25.4, -1.2, -28.6, 0.2, -26.8, 1.4, -29.6, 2.6, -26.6, 4, -28.4, 4.2, -25.2], GOLD, GOLD_SH))
    dab(c, 1.4, -27.5, 0.5, 0.5, CARN)
    ell(c, 2.4, -23, 4.3, 3.7, GOLD, GOLD_SH, 0.3)
    blob(
      c,
      () => {
        c.moveTo(4.6, -23.8)
        c.lineTo(8.8, -21.8)
        c.quadraticCurveTo(10.2, -21.4, 9.6, -20)
        c.quadraticCurveTo(8.6, -19.4, 8, -20)
        c.lineTo(4, -20.6)
      },
      GOLD,
      shade(GOLD_SH),
    )
    stroke(c, [5.2, -23, 8.6, -21.4], 0.35, 'rgba(255,240,176,0.8)', false)
    gloss(c, 2.4, -23, -1.8, -2.7, 1.5, 0.55)
    dab(c, 4.4, -20.4, 1, 0.65, BLUSH)
    eye(c, 2.6, -23.4, mood === 'dizzy' ? 2.4 : 2.15, mood, t)
    mouth(c, 9.2, -20.5, 0.8, mood, t)
    // altın pırıltısı
    const tw = frac(t * 0.8)
    if (tw < 0.25 && !out) {
      const s = Math.sin((tw / 0.25) * Math.PI) * 1.8
      stroke(c, [-3 - s, -18.6, -3 + s, -18.6], 0.35, '#fffbe8', false)
      stroke(c, [-3, -18.6 - s, -3, -18.6 + s], 0.35, '#fffbe8', false)
    }
    // atış: burnunun ucunda iri inci parlar
    if (toss) {
      const g = 1.5 + Math.abs(Math.sin(t * 9)) * 0.35
      const jx = 11.4 + Math.sin(t * 30) * 0.3
      dab(c, jx, -20.2, g * 2.2, g * 2.2, 'rgba(255,250,230,0.35)')
      fine(() => ell(c, jx, -20.2, g, g, PEARL, PEARL_SH))
      gloss(c, jx, -20.2, -g * 0.35, -g * 0.35, g * 0.45, 0.9)
    }
    aura(c, mood, t, -2.2, -27.4, 10, -21.4)
    c.restore()
  },
  // Demirkazık Yaban Keçisi: Aladağlar'ın dev yaban keçisi; boğumlu, kılıç gibi geriye kıvrılan boynuzlar, kara sakal, kara
  // göğüs ve incik, sırtında kar. Toslarken başını eğip boynuzlarını öne verir, sekmeden önce çömelir, atışta boynuzlarının
  // üstünde karlı bir kaya titrer; yorulunca dizlerinin üstüne çöker, dili dışarıda
  nigde: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const kneel = out || mood === 'sleep'
    const COAT = out ? '#bc9e7c' : '#ae8458'
    const COAT_D = out ? '#9a7e60' : '#8e6640'
    const COAT_SH = '#5a3a24'
    const DARK = '#4a3424'
    const BELLY = '#f0e4cc'
    const HORN = '#a8987a'
    const HORN_L = '#e4d8bc'
    const HORN_SH = '#4e4232'
    const HOOF = '#3a2a22'
    const SNOW = 'rgba(246,250,255,0.92)'
    const ROCK = '#8a8494'
    const ROCK_SH = '#4a4652'
    const leg = (x0: number, y0: number, a1: number, a2: number, col: string) => {
      const kx = x0 + Math.sin(a1) * 4.8
      const ky = y0 + Math.cos(a1) * 4.8
      const fx = kx + Math.sin(a2) * 4.8
      const fy = ky + Math.cos(a2) * 4.8
      stroke(c, [x0, y0, kx, ky], 2.3, col)
      stroke(c, [kx, ky, fx, fy], 1.7, DARK)
      fine(() => ell(c, fx + 0.3, fy - 0.3, 1.2, 0.75, HOOF, '#1a1210', a2 * 0.5))
    }
    const p = t * 13
    const walk = !air && !rush && !kneel && !crouch && !toss ? Math.sin(t * 4.5) * 0.14 : 0
    let legsA: [number, number][]
    if (air) legsA = [[-1, 1.4], [1.2, -1.2], [-0.8, 1.5], [1.4, -1]]
    else if (kneel) legsA = [[-0.7, 1.8], [1, -1.7], [-0.6, 1.85], [1.1, -1.7]]
    else if (crouch) legsA = [[-0.7, 0.9], [0.7, -0.7], [-0.6, 0.95], [0.75, -0.65]]
    else if (rush) legsA = [[Math.sin(p + 1) * 0.6, Math.sin(p + 0.4) * 0.5 - 0.2], [Math.sin(p + 2.4) * 0.65, Math.sin(p + 1.8) * 0.6 - 0.3], [Math.sin(p) * 0.6, Math.sin(p - 0.6) * 0.5 - 0.2], [Math.sin(p + 3.4) * 0.65, Math.sin(p + 2.8) * 0.6 - 0.3]]
    else legsA = [[-0.06 - walk, 0], [0.06 + walk, 0], [0.04 + walk, 0], [-0.04 - walk, 0]]
    const drop = kneel ? 6 : crouch ? 2.2 : 0
    const breath = out ? Math.sin(t * 9) * 0.5 : 0
    const hipY = -10 + drop
    if (!air) dab(c, 0, 0, 12, 1.3, 'rgba(40,24,30,0.22)')
    // toslarken toynakların arkasında toz
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, -9 - k * 8, -1.4 - k * 2, 1.6 + k * 2, 1.2 + k * 1.4, '#d8ccbc')
        c.restore()
      }
    // boynuz: merkez eğrisinden incelen şerit, boğum çizgileri, dış kenarında ışık
    const horn = (ox: number, oy: number, s: number, col: string, ridges: boolean) => {
      const P0 = [ox, oy]
      const P1 = [ox - 2.6 * s, oy - 9.6 * s]
      const P2 = [ox - 11.4 * s, oy - 7.6 * s]
      const at = (u: number) => [(1 - u) * (1 - u) * P0[0] + 2 * (1 - u) * u * P1[0] + u * u * P2[0], (1 - u) * (1 - u) * P0[1] + 2 * (1 - u) * u * P1[1] + u * u * P2[1]]
      const N = 10
      const left: number[][] = []
      const right: number[][] = []
      for (let i = 0; i <= N; i++) {
        const u = i / N
        const [x, y] = at(u)
        const [x2, y2] = at(Math.min(1, u + 0.01))
        const [x1, y1] = at(Math.max(0, u - 0.01))
        const dx = x2 - x1
        const dy = y2 - y1
        const l = Math.hypot(dx, dy) || 1
        const w = (2.1 * (1 - u) * (1 - u * 0.3) + 0.2) * s
        left.push([x - (dy / l) * w, y + (dx / l) * w])
        right.push([x + (dy / l) * w, y - (dx / l) * w])
      }
      blob(
        c,
        () => {
          c.moveTo(left[0][0], left[0][1])
          for (const q of left) c.lineTo(q[0], q[1])
          for (let i = right.length - 1; i >= 0; i--) c.lineTo(right[i][0], right[i][1])
        },
        col,
        shade(HORN_SH),
      )
      if (ridges) {
        for (let i = 1; i < 8; i++) stroke(c, [left[i][0], left[i][1], right[i][0], right[i][1]], 0.3, 'rgba(78,66,50,0.55)', false)
        stroke(c, right.slice(1, 8).flat(), 0.35, HORN_L, false)
        const tip = at(1)
        dab(c, tip[0] + 0.6, tip[1] - 0.2, 1, 0.5, SNOW)
      }
    }
    // kısa kalkık kuyruk
    fine(() => poly(c, [-9.6, -16.4 + drop, -12, -18.6 + drop, -11.4, -15.2 + drop], DARK))
    // uzak bacaklar
    leg(-6.6, hipY, legsA[0][0], legsA[0][1], COAT_D)
    leg(4, hipY, legsA[1][0], legsA[1][1], COAT_D)
    // baş: toslarken yere eğilir (boynuzlar öne), atışta kalkar, yorgunken yere iner
    // baş ve boynuzlar gövdeye göre iri çizilir: göz ve ağız telefonda okunur
    const HEAD = 1.3
    const hx = kneel ? 10.4 : rush ? 11.6 : toss ? 8.6 : 9.4
    const hy = kneel ? -9.6 + (out ? 0.6 : 0) : rush ? -13.6 + drop : toss ? -22.4 : -20.4 + drop
    const ha = kneel ? 0.45 : rush ? 1.15 : toss ? -0.3 : crouch ? 0.4 : 0.12 + (mad(mood) ? 0.18 : 0)
    // uzak boynuz (başın arkasında)
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    c.scale(HEAD, HEAD)
    horn(0.6, -2.4, 0.92, '#8a7c62', false)
    c.restore()
    // boyun
    blob(
      c,
      () => {
        c.moveTo(1.4, -18.4 + drop)
        c.bezierCurveTo(5.4, -18.4 + drop, hx - 3.4, hy + 3.6, hx - 2.6, hy - 1.6)
        c.lineTo(hx + 1, hy + 2)
        c.bezierCurveTo(hx - 0.4, hy + 6, 8.4, -10.6 + drop, 4.6, -10.4 + drop)
        c.closePath()
      },
      COAT,
      shade(COAT_SH),
    )
    // kara göğüs
    stroke(c, [hx - 0.4, hy + 3.4, (hx + 6) / 2, (hy - 10 + drop) / 2 + 2, 6, -11 + drop], 1.6, DARK, false)
    // gövde
    const by = -14.4 + drop
    blob(c, () => c.ellipse(-1.6, by, 8.8, 4.9 + breath, 0, 0, Math.PI * 2), COAT, shade(COAT_SH))
    c.save()
    c.beginPath()
    c.ellipse(-1.6, by, 8.8, 4.9 + breath, 0, 0, Math.PI * 2)
    c.clip()
    dab(c, -1.4, by + 4.8, 8, 2.2, BELLY)
    // yan çizgi: açık karın ile koyu sırt arasında kara şerit
    stroke(c, [-9, by + 2.2, -2, by + 2.8, 6, by + 1.8], 0.8, 'rgba(74,52,36,0.6)', false)
    c.restore()
    // sırt şeridi ve sırtta kar
    stroke(c, [-9, by - 2.4, -4, by - 4.6, 3, by - 4.2], 0.7, 'rgba(74,52,36,0.7)', false)
    dab(c, -3.4, by - 4.6, 3.2, 0.9, SNOW)
    dab(c, 0.6, by - 4.4, 1.6, 0.6, SNOW)
    c.save()
    c.strokeStyle = 'rgba(255,244,218,0.75)'
    c.lineWidth = 0.5
    c.lineCap = 'round'
    c.beginPath()
    if (LIT > 0) c.ellipse(-1.6, by, 8.2, 4.3 + breath, 0, Math.PI * 1.04, Math.PI * 1.22)
    else c.ellipse(-1.6, by, 8.2, 4.3 + breath, 0, Math.PI * 1.78, Math.PI * 1.96)
    c.stroke()
    c.restore()
    // kısa sert kıl: sırtta ve sağrıda tutam tutam
    for (const [x, y] of [[-7.2, by - 0.4], [-3.6, by - 1.6], [0.8, by - 0.8], [3.6, by - 2.2]]) hair(c, [x - 0.8, y - 0.5, x, y + 0.4], 0.35, 'rgba(90,58,36,0.32)')
    // yakın bacaklar
    leg(-5, hipY + 0.2, legsA[2][0], legsA[2][1], COAT)
    leg(5.6, hipY + 0.4, legsA[3][0], legsA[3][1], COAT)
    // baş
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    c.scale(HEAD, HEAD)
    // kulak: geriye yatık
    poly(c, [-2, -1.4, -5, -2.4 + Math.sin(t * 2) * 0.3, -2.2, -0.2], COAT_D, COAT_SH)
    blob(
      c,
      () => {
        c.moveTo(-2.8, -1.8)
        c.bezierCurveTo(-0.6, -3.4, 2.6, -2.2, 5, 0.2)
        c.bezierCurveTo(6, 1.2, 5.6, 2.8, 4.2, 2.8)
        c.bezierCurveTo(2.4, 2.8, 0.4, 2.6, -1, 2.2)
        c.bezierCurveTo(-2.8, 1.6, -3.6, 0, -2.8, -1.8)
      },
      COAT,
      shade(COAT_SH),
    )
    // kara sakal, burun ucu, alın ışığı
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(1.6, 2.4)
          c.quadraticCurveTo(1.4, 5.6, 2.4, 6.6 + Math.sin(t * 3) * 0.3)
          c.quadraticCurveTo(3.6, 5, 4, 2.6)
        },
        DARK,
      ),
    )
    dab(c, 4.9, 1, 0.5, 0.4, '#3a2418')
    hair(c, [-1.8, -2.1, 0.4, -2.6, 2.4, -1.9], 0.4, 'rgba(255,246,222,0.7)')
    dab(c, 2.6, 1.4, 0.9, 0.55, BLUSH)
    eye(c, 0.5, -0.5, mood === 'dizzy' ? 1.85 : 1.65, mood, t)
    mouth(c, 4, 2, 0.8, mood, t)
    // yakın boynuz
    horn(-0.2, -2, 1, HORN, true)
    c.restore()
    // atış: boynuzlarının üstünde karlı kaya titrer
    if (toss) {
      const rx = hx - 3 + Math.sin(t * 30) * 0.4
      const ry = hy - 16
      blob(
        c,
        () => {
          c.moveTo(rx - 3.4, ry + 1.6)
          c.lineTo(rx - 2.8, ry - 1.6)
          c.lineTo(rx - 0.4, ry - 3)
          c.lineTo(rx + 2.6, ry - 2.2)
          c.lineTo(rx + 3.6, ry + 0.6)
          c.lineTo(rx + 2, ry + 2.8)
          c.lineTo(rx - 1.8, ry + 3)
        },
        ROCK,
        shade(ROCK_SH),
      )
      stroke(c, [rx - 0.6, ry - 1, rx + 0.4, ry + 0.6, rx + 0.2, ry + 2], 0.35, 'rgba(50,46,56,0.6)', false)
      dab(c, rx - 0.6, ry - 2.3, 2.4, 0.8, SNOW)
    }
    const ca = Math.cos(ha)
    const sa = Math.sin(ha)
    aura(c, mood, t, hx - 3.9 * ca + 3.9 * sa, hy - 3.9 * sa - 3.9 * ca, hx + 7 * ca - 0.8 * sa, hy + 7 * sa + 0.8 * ca)
  },
  // Büryan Kuyusu: Siirt'in toprağa gömülü kuyu fırını; taş örgülü kil gövde, isli ağız, ağzından alev ve kıvılcım, üstünde
  // büryan kancalı demir çubuk, iki yanında demir kulp. Yerden kabarıp çıkar; atışta ağzının üstünde iri bir köz titrer;
  // yorulunca ateşi söner, ağzından duman tüter
  siirt: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const toss = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn'
    const rise = b.move === 'burrow' && b.state === 'attack'
    const CLAY = out ? '#c8a080' : '#c4835a'
    const CLAY_SH = '#6a3420'
    const RIM = out ? '#d8b090' : '#d89c6a'
    const RIM_SH = '#7a4228'
    const IRON = '#4a4048'
    const COAL = '#3a2420'
    const EMBER = '#ff7a2a'
    const EMBER_L = '#ffd25a'
    const EARTH = '#8a6646'
    const EARTH_SH = '#4a3222'
    const sq = crouch ? 0.86 : rise ? 1.06 : 1
    const heat = mood === 'sleep' ? 0.3 : out ? 0 : mad(mood) ? 1 : 0.55
    if (!air) dab(c, 0, 0, 13, 1.6, 'rgba(40,24,30,0.24)')
    c.save()
    // kutu 26 boyunda: kuyu da boyca uzar, basılacak ağız kutunun tepesine yakın kalır
    c.scale(2 - sq, sq * 1.12)
    if (out) c.rotate(-0.08)
    // gövde: hafif karnı çıkık kil kuyu
    const body = () => {
      c.moveTo(-9.4, -18.6)
      c.bezierCurveTo(-11.8, -13, -11.8, -6, -10.2, -1.6)
      c.lineTo(10.2, -1.6)
      c.bezierCurveTo(11.8, -6, 11.8, -13, 9.4, -18.6)
    }
    blob(c, body, CLAY, shade(CLAY_SH))
    c.save()
    c.beginPath()
    body()
    c.closePath()
    c.clip()
    // taş sıraları ve şaşırtmalı derzler
    c.strokeStyle = 'rgba(110,52,28,0.45)'
    c.lineWidth = 0.4
    c.beginPath()
    for (const [i, y] of [-14.8, -10.6, -6.4].entries()) {
      c.moveTo(-12, y)
      c.quadraticCurveTo(0, y + 1.2, 12, y)
      for (let x = -9 + (i % 2) * 2.6; x < 10; x += 5.2) {
        c.moveTo(x, y + 0.7)
        c.lineTo(x, y + 4.4)
      }
    }
    c.stroke()
    // ağız çevresi is, altta ateşin ılık yansıması
    dab(c, 0, -18.6, 12, 3.4, 'rgba(46,24,20,0.42)')
    dab(c, -LIT * 6.8, -10, 2, 6, 'rgba(255,226,180,0.22)')
    dab(c, LIT * 8, -9, 2.4, 7, 'rgba(60,30,70,0.18)')
    // ağızdan aşağı sızan is izleri, taşlarda yer yer açık yüz
    for (const [x, l] of [[-7.4, 3.4], [-2.2, 2.2], [5.6, 4]] as const) hair(c, [x, -16.6, x * 1.04, -16.6 + l], 0.7, 'rgba(46,24,20,0.3)')
    for (const [x, y] of [[-6.4, -12.6], [1.6, -8.4], [6.8, -12.4], [-3, -4.2]] as const) dab(c, x, y, 1.5, 0.8, 'rgba(255,214,170,0.2)')
    c.restore()
    // toprak: kuyunun dibine yığılmış
    blob(
      c,
      () => {
        c.moveTo(-13.4, 0)
        c.quadraticCurveTo(-12, -3.6, -9.2, -3)
        c.quadraticCurveTo(0, -1.6, 9.2, -3)
        c.quadraticCurveTo(12, -3.6, 13.4, 0)
      },
      EARTH,
      shade(EARTH_SH),
    )
    for (const [x, y] of [[-10.6, -1.4], [-4, -1.2], [5, -1.4], [11, -1]] as const) dab(c, x, y, 0.6, 0.4, '#a88a66')
    // demir kulplar
    for (const k of [-1, 1]) {
      c.save()
      c.strokeStyle = '#1e181e'
      c.lineWidth = 1.3
      c.beginPath()
      c.arc(k * 11.6, -11.4, 1.9, k > 0 ? -1.4 : Math.PI - 1.4, k > 0 ? 1.4 : Math.PI + 1.4)
      c.stroke()
      c.strokeStyle = IRON
      c.lineWidth = 0.7
      c.stroke()
      c.restore()
    }
    // ağız: kalın kil dudak, içi kor
    ell(c, 0, -18.8, 10, 3, RIM, RIM_SH)
    ell(c, 0, -18.9, 7.8, 2.1, COAL)
    if (heat > 0) {
      dab(c, 0, -18.6, 6.8 * (0.7 + heat * 0.3), 1.5, `rgba(255,122,42,${(0.45 + heat * 0.45).toFixed(2)})`)
      for (const [x, ph] of [[-3.6, 0], [-0.6, 1.7], [2.8, 3.1], [5, 4.4]] as const) dab(c, x, -18.4, 1, 0.5, Math.sin(t * 5 + ph) > 0 ? EMBER_L : EMBER)
    }
    // alevler: öfkede uzun, sakinken kısa, işaret verirken titrer
    if (heat > 0.4 && !toss) {
      const h = mad(mood) ? 9 : 4.6
      for (const [x, k] of [[-3.4, 0.75], [0.2, 1], [3.6, 0.8]] as const) flame(c, x, -18.2, 1.6 * k + 0.4, h * k + Math.sin(t * 13 + x) * 0.8, t)
    }
    // ön dudak: alevlerin dibini örter
    c.save()
    c.beginPath()
    c.ellipse(0, -18.8, 8.9, 2.55, 0, 0.12, Math.PI - 0.12)
    c.strokeStyle = RIM
    c.lineWidth = 1.7
    c.stroke()
    c.restore()
    hair(c, [-LIT * 8.6, -20.4, -LIT * 5, -21.4, -LIT * 1, -21.7], 0.45, 'rgba(255,236,206,0.75)')
    // büryan kancalı demir çubuk
    stroke(c, [-8.6, -20.8, 8.6, -20.8], 0.8, IRON)
    for (const x of [-3, 3]) stroke(c, [x, -20.8, x, -18.4, x + 1, -17.6, x + 1.8, -18.2], 0.4, IRON, false)
    // kıvılcımlar ya da duman
    if (heat > 0.4)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * (mad(mood) ? 1.3 : 0.8) + i / 4)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -4 + i * 2.6 + Math.sin(k * 9 + i) * 1.2, -20 - k * 14, 0.45, 0.45, i % 2 ? EMBER_L : EMBER)
        c.restore()
      }
    else if (heat === 0)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.6 * (1 - k)
        dab(c, -1 + i * 1.4 + Math.sin(k * 5 + i) * 2, -21 - k * 10, 1.4 + k * 2.4, 1.2 + k * 2, '#9a9098')
        c.restore()
      }
    // yüz: gövdenin önünde
    for (const x of [-7.2, 7.2]) dab(c, x, -8, 1.6, 1, BLUSH)
    const er = mood === 'dizzy' ? 2.7 : 2.45
    eye(c, -4, -11.2, er, mood, t)
    eye(c, 4, -11.2, er, mood, t)
    face(c, 0, -6, 1.9, mood, t, -8.2, -15.2)
    c.restore()
    // atış: ağzının üstünde iri köz titrer
    if (toss) {
      const jx = Math.sin(t * 30) * 0.4
      const g = 1 + Math.abs(Math.sin(t * 9)) * 0.12
      dab(c, jx, -31, 5 * g, 4.4 * g, 'rgba(255,140,60,0.3)')
      blob(c, () => c.ellipse(jx, -31, 2.8 * g, 2.3 * g, 0.3, 0, Math.PI * 2), COAL, shade('#140a08'))
      stroke(c, [jx - 1.8, -31.6, jx - 0.4, -30.6, jx + 0.4, -31.8, jx + 1.8, -30.8], 0.5, EMBER, false)
      stroke(c, [jx - 0.8, -29.6, jx + 0.6, -29.8], 0.4, EMBER_L, false)
      flame(c, jx, -33, 1.2, 3.2, t)
    }
  },
  // Dupnisa Sarkıtı: Dupnisa Mağarası'nın tavanından kopmuş dev sarkıt; ucu yerden yükselen ikizine (dikit) değip sütun
  // olmuş. Islak kireç taşı, akıntı halkaları, kırık tepesinde kopma izi, omuzlarında küçük sarkıtlar ve uçlarından damlayan
  // su. Dalarken tepesinde hız çizgileri, sıçramadan önce sütun kısalır; yorulunca ikizinin üstünde yana yatar, yer çatlar
  kirklareli: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const crouch = b.state === 'warn' && !air
    const STONE = out ? '#e2d8c4' : '#eadbb8'
    const STONE_D = out ? '#c8b89c' : '#cdb084'
    const STONE_SH = '#7a6246'
    const BAND = 'rgba(160,112,64,0.42)'
    const WET = 'rgba(255,252,240,0.85)'
    const WATER = '#a8dcf0'
    const WATER_SH = '#4a8eb0'
    c.save()
    c.scale(b.w / 24, b.h / 28)
    if (!air) dab(c, 0, 0, 10, 1.4, 'rgba(30,24,36,0.26)')
    // yorgunken yerde çatlak ve kırıntı
    if (out && !air) {
      stroke(c, [-12, -0.2, -9, -0.8, -7, -0.2], 0.4, 'rgba(70,50,36,0.7)', false)
      stroke(c, [7, -0.2, 9.6, -0.9, 12.4, -0.3], 0.4, 'rgba(70,50,36,0.7)', false)
      for (const [x, r] of [[-10.4, 0.9], [9, 0.7], [11.4, 1]] as const) fine(() => ell(c, x, -r, r, r * 0.8, STONE_D, STONE_SH))
    }
    // dalarken tepede hız çizgileri
    if (diving)
      for (const x of [-7, -2.4, 2.4, 7]) {
        const k = frac(t * 5 + x * 0.13) * 4
        stroke(c, [x, -31 - k, x, -38 - k], 0.5, 'rgba(255,250,236,0.6)', false)
      }
    const sq = crouch ? 0.86 : diving ? 1.06 : 1
    c.scale(2 - sq, sq)
    if (out) c.rotate(-0.14)
    const ROOF = out ? '#b0a290' : '#a8906e'
    const ROOF_SH = '#5a4630'
    // ikiz: yerden yükselen sivri dikit
    blob(
      c,
      () => {
        c.moveTo(-8, 0)
        c.quadraticCurveTo(-3.4, -1.8, -1.3, -8.6)
        c.lineTo(1.3, -8.6)
        c.quadraticCurveTo(3.4, -1.8, 8, 0)
      },
      STONE_D,
      shade(STONE_SH),
    )
    stroke(c, [-5.4, -1.3, 0, -0.6, 5.4, -1.3], 0.35, BAND, false)
    stroke(c, [-2.4, -4.4, 0, -3.9, 2.4, -4.4], 0.35, BAND, false)
    dab(c, -3.6, -1.8, 1.4, 0.6, 'rgba(255,244,220,0.5)')
    // sarkıt: tavandan sivrilerek ikizine iner, yanları dalgalı akıntı
    const body = () => {
      c.moveTo(-1.4, -8.6)
      c.bezierCurveTo(-3, -10.4, -6.2, -11.2, -7.2, -13.2)
      c.quadraticCurveTo(-8.2, -14.8, -9.2, -15.8)
      c.bezierCurveTo(-10.7, -17.6, -10.9, -22, -10.2, -25.4)
      c.lineTo(10.2, -25.4)
      c.bezierCurveTo(10.9, -22, 10.7, -17.6, 9.2, -15.8)
      c.quadraticCurveTo(8.2, -14.8, 7.2, -13.2)
      c.bezierCurveTo(6.2, -11.2, 3, -10.4, 1.4, -8.6)
    }
    // gövde dolgun: yüz ona sığar (telefonda okunur). Ayrıntı kırpmasız, şeklin içinde kalır
    blob(c, body, STONE, shade(STONE_SH))
    // dikine akıntı yolları, ışık yanında ılık parıltı, öbür yanda serin gölge
    c.strokeStyle = BAND
    c.lineWidth = 0.45
    c.lineCap = 'round'
    c.beginPath()
    for (const k of [-1, 1]) {
      c.moveTo(k * 9.6, -22.4)
      c.quadraticCurveTo(k * 9, -18.4, k * 7.4, -14.6)
    }
    for (const [x, l] of [[-5, 2.4], [-1.6, 1.4], [2.4, 2], [6, 1.6]] as const) {
      c.moveTo(x, -24.6)
      c.lineTo(x * 0.96, -24.6 + l)
    }
    c.moveTo(-1.2, -12)
    c.lineTo(0, -9.8)
    c.stroke()
    // ucu demirli suyla ılık koyulaşır
    dab(c, 0, -10.8, 2.2, 1.6, 'rgba(176,120,64,0.22)')
    dab(c, -LIT * 7.4, -20, 1.9, 4.6, 'rgba(255,248,226,0.38)')
    dab(c, LIT * 7.8, -19.6, 1.8, 4.2, 'rgba(70,60,110,0.17)')
    // ıslak parıltı ve kalsit pırıltısı
    hair(c, [-LIT * 9.5, -23.6, -LIT * 9.6, -20.2, -LIT * 8.2, -16.6], 0.55, WET)
    gloss(c, 0, -20, -6.6, -3.4, 1.5, 0.45)
    const tw = 0.5 + 0.5 * Math.sin(t * 3.1)
    if (!out) spark(c, LIT * 7.6, -22.6, 0.7 + tw * 0.6, 0.4, 'rgba(255,255,250,0.9)')
    // koptuğu tavan parçası: kırık üst kenarlı koyu kaya, altından küçük sarkıtlar sarkar
    for (const [x, l] of [[-11.8, 4.2], [-9.4, 2.4], [11.6, 5.4]] as const) fine(() => poly(c, [x - 1.1, -25, x + 1.1, -25, x + 0.1, -25 + l], STONE_D, STONE_SH))
    blob(
      c,
      () => {
        c.moveTo(-13, -24.6)
        c.lineTo(-13.4, -26.6)
        c.lineTo(-11, -28.2)
        c.lineTo(-8.6, -27.2)
        c.lineTo(-6, -29.4)
        c.lineTo(-2.4, -28)
        c.lineTo(0.6, -29.8)
        c.lineTo(3.8, -28.2)
        c.lineTo(7, -29.2)
        c.lineTo(10, -27.6)
        c.lineTo(13.2, -27.8)
        c.lineTo(13.4, -24.8)
        c.quadraticCurveTo(0, -23.6, -13, -24.6)
      },
      ROOF,
      shade(ROOF_SH),
    )
    stroke(c, [-11.4, -27.4, -8.6, -26.6, -6, -28.4, -2.4, -27.2, 0.6, -28.8], 0.4, 'rgba(255,240,214,0.55)', false)
    for (const [x, y] of [[-7, -25.8], [4.6, -26.2], [9.6, -26]] as const) dab(c, x, y, 0.9, 0.5, 'rgba(60,44,30,0.4)')
    dab(c, -2, -25.6, 1.4, 0.5, 'rgba(130,160,80,0.6)')
    // yağmur işareti: tepesinde tavandan kopacak damlataşlar titreşir, toz serpilir
    if (b.move === 'rain' && b.state === 'warn')
      for (const [i, x] of [-7, 0, 7].entries()) {
        const j = Math.sin(t * 40 + i * 2) * 0.5
        fine(() => poly(c, [x - 1.4 + j, -35, x + 1.4 + j, -35, x + j, -30.6], STONE_D, STONE_SH))
        const d = frac(t * 2.4 + i / 3)
        c.save()
        c.globalAlpha *= 1 - d
        dab(c, x + 0.6, -33 + d * 4, 0.35, 0.35, '#efe4cc')
        c.restore()
      }
    // sarkıt uçlarından su damlar
    if (mood !== 'sleep')
      for (const [x, y0, ph] of [[-11.7, -20.8, 0], [11.7, -19.6, 0.5]] as const) {
        const d = frac(t * 1.1 + ph)
        c.save()
        c.globalAlpha *= 1 - d * d
        fine(() => ell(c, x, y0 + d * d * 18, 0.7, 0.95, WATER, WATER_SH))
        c.restore()
      }
    // sarkıtla dikitin değdiği yerde su boncuğu
    fine(() => ell(c, 0, -8.9, 1.1, 1.3, WATER, WATER_SH))
    dab(c, -LIT * 0.4, -9.4, 0.35, 0.35, '#ffffff')
    // yüz
    for (const x of [-7.4, 7.4]) dab(c, x, -16.4, 1.6, 1, BLUSH)
    const er = mood === 'dizzy' ? 2.8 : 2.55
    eye(c, -3.9, -20.2, er, mood, t)
    eye(c, 3.9, -20.2, er, mood, t)
    face(c, 0, -14.8, 1.85, mood, t, -8.6, -24)
    c.restore()
  },
  // Kerkenes Grifonu: Kerkenes Dağı'ndaki Frig kentinin kabartmasından inmiş kanatlı aslan-kartal; aslan gövdesi ve püsküllü
  // kuyruk, kartal başı, kulak ve tepe topuzu, altın kanca gaga, kartal pençeli ön ayaklar, omzunda Frig sarmalı, ucu kıvrık
  // bronz kanatlar. Toslarken başını eğip kanatlarını geri yatırır, atışta başının üstünde taş titrer, havada kanat çırpar,
  // dalarken burnunu yere verir; yorulunca yere çöker, kanatları iki yana sarkar
  yozgat: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const crouch = b.state === 'warn' && !toss && !air
    const down = out || mood === 'sleep'
    const FUR = out ? '#d4b07c' : '#d8a452'
    const FUR_D = out ? '#b8946a' : '#b4823c'
    const FUR_SH = '#6a4218'
    const TUFT = '#7a4420'
    const FEATHER = '#f2e6ca'
    const FEATHER_SH = '#8a7254'
    const WING = out ? '#a88a66' : '#a8743a'
    const WING_D = out ? '#8e7458' : '#86582a'
    const WING_SH = '#4e2e12'
    const BEAK = '#eab23a'
    const BEAK_SH = '#8a5a12'
    const TALON = '#e0b04a'
    const STONE = '#ada290'
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 12, 1.4, 'rgba(30,24,36,0.24)')
    const walk = !air && !down && mood === 'calm' ? Math.sin(t * 9) : rush ? Math.sin(t * 22) : 0
    const sq = crouch ? 0.88 : 1
    const drop = out ? 3.2 : mood === 'sleep' ? 2.6 : crouch ? 0.8 : 0
    // kanat açısı: sakinde yukarı (kabartmadaki gibi), toslarken ve dalarken geri yatık, yorgunken yana sarkık
    const wa = diving ? -0.95 : rush ? -0.8 : out ? -1.9 : mood === 'sleep' ? -0.55 : air ? -0.1 + Math.sin(t * 14) * 0.6 : crouch ? Math.sin(t * 30) * 0.06 : 0.08 + Math.sin(t * 2.6) * 0.05
    c.scale(2 - sq, sq)
    if (diving) {
      c.translate(0, -11)
      c.rotate(0.55)
      c.translate(0, 11)
    }
    // toslarken arkasında hız çizgileri
    if (rush) for (const y of [-17, -12, -7]) stroke(c, [-15 - frac(t * 4 + y) * 3, y, -10, y], 0.5, 'rgba(255,236,190,0.6)', false)
    // ucu öne kıvrılan Frig kanadı: omuzdan geriye ve yukarı, altında tüy uçları, ön kenarında krem örtü tüyleri
    const wing = (x: number, s: number, col: string) => {
      c.save()
      c.translate(x, -13.6 + drop)
      c.rotate(wa)
      c.scale(s, s)
      blob(
        c,
        () => {
          c.moveTo(1.6, 0.6)
          c.bezierCurveTo(0.4, -6, -3, -12, -8, -13.6)
          c.quadraticCurveTo(-11.4, -14, -11, -11.2)
          c.quadraticCurveTo(-9, -11.4, -11.2, -9)
          c.quadraticCurveTo(-8.4, -8.4, -10, -6.2)
          c.quadraticCurveTo(-7, -5.8, -8, -3.4)
          c.quadraticCurveTo(-4.4, -3, -4.6, -0.8)
          c.quadraticCurveTo(-1.6, -0.6, 1.6, 0.6)
        },
        col,
        shade(WING_SH),
      )
      stroke(c, [0.6, -1.4, -1.6, -7, -7, -12.4], 0.9, 'rgba(248,232,196,0.85)', false)
      for (const [x0, y0, x1, y1] of [[-3, -3, -9.6, -9.8], [-2, -1.6, -8.4, -6.6], [-1, -0.6, -6.4, -3.6]] as const) stroke(c, [x0, y0, x1, y1], 0.3, 'rgba(78,46,18,0.55)', false)
      // örtü tüylerinde Frig zikzakı
      stroke(c, [-0.6, -4, -1.4, -4.8, -1.8, -3.8, -2.6, -4.8, -3, -3.8], 0.3, 'rgba(184,72,58,0.7)', false)
      c.restore()
    }
    wing(2.2, 0.82, WING_D)
    // püsküllü aslan kuyruğu
    const sw = Math.sin(t * (mad(mood) ? 9 : 2.4)) * 1.4
    if (down) {
      stroke(c, [-9.4, -8 + drop * 0.6, -12.6, -3, -15, -1.6, -16.6, -1.8], 1.1, FUR_D)
      puff(c, -17.4, -2, 1.6, 1.2, 6, 0.9, TUFT)
    } else {
      stroke(c, [-9.6, -11, -12.6, -11.6, -13.6 + sw * 0.3, -15.4, -12.4 + sw, -18], 1.1, FUR_D)
      puff(c, -12.2 + sw, -19, 1.3, 1.6, 6, 0.9, TUFT)
    }
    // bacaklar: arkada aslan pençesi, önde kartal ayağı (uzak çift koyu)
    const leg = (x: number, ph: number, col: string, bird: boolean) => {
      const fx = x + walk * ph * 1.8
      const lift = Math.max(0, walk * ph) * 1.2
      if (bird) {
        stroke(c, [x, -9, x + (fx - x) * 0.5, -5.4], 2.4, col)
        stroke(c, [x + (fx - x) * 0.5, -5.4, fx, -1.4 - lift], 1.2, TALON)
        for (const k of [-0.9, 0.2, 1.3]) stroke(c, [fx, -1.4 - lift, fx + k + 0.8, -0.8 - lift, fx + k + 1.2, -0.2 - lift], 0.4, '#5a4430', false)
      } else {
        stroke(c, [x, -9, fx, -2], 2.6, col)
        ell(c, fx + 0.6, -1.3 - lift, 2, 1.3, col, FUR_SH)
      }
    }
    if (!down) {
      leg(-5.4, -1, FUR_D, false)
      leg(6, 1, FUR_D, true)
    }
    // gövde
    blob(c, () => c.ellipse(-1.4, -10.6 + drop, 9.4, 5, -0.06, 0, Math.PI * 2), FUR, shade(FUR_SH))
    dab(c, -1.4 - LIT * 2.4, -14.2 + drop, 5, 1.2, 'rgba(255,240,200,0.4)')
    dab(c, 0, -6.8 + drop, 7, 1.3, 'rgba(70,50,90,0.18)')
    // kısa aslan tüyü: sağrıda ve karında tutamlar
    for (const [x, y] of [[-8, -11.4], [-5.2, -8.6], [-3.6, -12.2], [-1, -8.2], [-6.6, -13.4]] as const) hair(c, [x - 0.9, y - 0.3 + drop, x, y + 0.5 + drop, x + 0.9, y + drop], 0.35, 'rgba(122,70,26,0.4)')
    // omuzda Frig sarmalı
    c.strokeStyle = 'rgba(122,70,26,0.6)'
    c.lineWidth = 0.4
    c.beginPath()
    for (let a = 0; a < Math.PI * 3.6; a += 0.3) {
      const r = 0.3 + a * 0.24
      const px = 2.6 + Math.cos(a) * r
      const py = -10.4 + drop + Math.sin(a) * r * 0.9
      if (a === 0) c.moveTo(px, py)
      else c.lineTo(px, py)
    }
    c.stroke()
    if (down) {
      // çökmüş: arka but ve öne uzanmış pençeler
      ell(c, -6.4, -3, 3.6, 2.6, FUR_D, FUR_SH)
      for (const x of [6.4, 9.2]) {
        ell(c, x, -1.2, 2, 1.1, TALON, BEAK_SH)
        for (const k of [-0.7, 0.3, 1.3]) stroke(c, [x + k, -0.6, x + k + 0.4, 0], 0.35, '#5a4430', false)
      }
    } else {
      leg(-8, 1, FUR, false)
      leg(3.6, -1, FUR, true)
    }
    // kartal başı ve tüylü boyun
    const hx = 8.6 + (rush ? 1.6 : 0)
    const hy = -18.8 + drop * 0.8 + (rush ? 3.6 : 0) + (mood === 'sleep' ? 2.2 : 0) + (out ? 1 : 0)
    blob(
      c,
      () => {
        c.moveTo(2.4, -14.2 + drop)
        c.quadraticCurveTo(4.6, -19 + drop * 0.5, hx - 1.8, hy - 2.4)
        c.lineTo(hx + 1.6, hy + 2.6)
        c.quadraticCurveTo(8.6, -9 + drop, 5.6, -7.4 + drop)
      },
      FEATHER,
      shade(FEATHER_SH),
    )
    for (const [x, y] of [[4.4, -13.4], [6, -11.6], [5.8, -14.8], [7.4, -13]] as const) stroke(c, [x - 0.8, y + drop * 0.7, x, y + 0.7 + drop * 0.7, x + 0.8, y + drop * 0.7], 0.3, 'rgba(138,114,84,0.6)', false)
    // tepe topuzu ve kulak
    stroke(c, [hx - 0.6, hy - 3.6, hx - 1.4, hy - 6.8], 0.5, FEATHER_SH, false)
    fine(() => ell(c, hx - 1.5, hy - 7.3, 1, 1, BEAK, BEAK_SH))
    fine(() => poly(c, [hx - 3.8, hy - 1.8, hx - 5, hy - 6.2, hx - 1.8, hy - 3.2], FEATHER, FEATHER_SH))
    // baş iri: göz telefonda okunur; ensede tüy tutamları
    ell(c, hx, hy, 4.7, 4.2, FEATHER, FEATHER_SH)
    gloss(c, hx, hy, -1.9, -2.8, 1.7, 0.5)
    for (const [x, y] of [[-3.4, 0.6], [-2.6, 2.4], [-1.2, 3.4]] as const) hair(c, [hx + x - 0.7, hy + y - 0.3, hx + x, hy + y + 0.4, hx + x + 0.7, hy + y - 0.2], 0.3, 'rgba(138,114,84,0.6)')
    // kanca gaga
    blob(
      c,
      () => {
        c.moveTo(hx + 3.4, hy - 2)
        c.quadraticCurveTo(hx + 7.6, hy - 2.6, hx + 7.8, hy + 1.6)
        c.quadraticCurveTo(hx + 7.6, hy + 3.3, hx + 6.5, hy + 3.1)
        c.quadraticCurveTo(hx + 6, hy + 1.3, hx + 3.6, hy + 1.8)
      },
      BEAK,
      shade(BEAK_SH),
    )
    hair(c, [hx + 4.2, hy - 1.3, hx + 6.8, hy - 1.3], 0.35, 'rgba(255,240,190,0.8)')
    dab(c, hx - 0.6, hy + 2.3, 1.2, 0.7, BLUSH)
    eye(c, hx + 0.9, hy - 0.9, mood === 'dizzy' ? 2.45 : 2.2, mood, t)
    mouth(c, hx + 5.2, hy + 2.3, 0.75, mood, t)
    aura(c, mood, t, hx - 3.2, hy - 4.8, hx + 8.2, hy - 1)
    wing(0.4, 0.94, WING)
    // atış: başının üstünde taş titrer
    if (toss) {
      const jx = Math.sin(t * 30) * 0.4
      ell(c, hx - 1 + jx, hy - 10.4, 3.2, 2.6, STONE, '#5a5048')
      stroke(c, [hx - 2.4 + jx, hy - 11.2, hx - 1 + jx, hy - 10.2, hx + 0.2 + jx, hy - 11], 0.35, 'rgba(70,60,52,0.7)', false)
      gloss(c, hx - 1 + jx, hy - 10.4, -1.1, -1.4, 1.1, 0.4)
    }
    c.restore()
  },
  // Divle Obruğu: Karaman ovasında açılan obruk, kalkıp yürüyen yumru bir kaya olmuş; ağzı obruğun mağarası (sarkıt ve
  // dikit dişli, içinde iple sarkan tulum peyniri), sırtında Taşkale ambarları gibi oyuk pencereler, tepesinde buğday
  // başakları. Ağzı ruh hâline göre açılıp kapanır; atışta tepesinde taş titrer, yerden çıkarken çevresine toprak saçar;
  // yorulunca yayılır, dili sarkar
  karaman: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const crouch = b.state === 'warn' && !toss && !air
    const rise = b.move === 'burrow' && b.state === 'attack'
    const ROCK = out ? '#c0a088' : '#b88a68'
    const ROCK_D = '#946446'
    const ROCK_SH = '#5a3424'
    const CAVE = '#2e1a1c'
    const TOOTH = '#ecdcc0'
    const WHEAT = '#e4bc58'
    const WHEAT_D = '#a87a2a'
    const CHEESE = '#f4ecd6'
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 12.4, 1.5, 'rgba(30,24,36,0.26)')
    // yerden çıkarken çevresine toprak saçar
    if (rise)
      for (let i = 0; i < 5; i++) {
        const k = frac(t * 2.2 + i / 5)
        const d = i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 1 - k
        fine(() => ell(c, d * (9 + k * 8 + i), -2 - Math.sin(k * Math.PI) * (7 + i * 1.4), 1.1, 0.9, '#8a6a4c', '#4a3222'))
        c.restore()
      }
    const sq = crouch ? 0.86 : rise ? 1.06 : out ? 0.92 : 1
    const step = !air && mood === 'calm' ? Math.sin(t * 7) : 0
    for (const k of [-1, 1]) ell(c, k * 6, -1.6 - Math.max(0, step * k) * 1.2, 3.4, 2, ROCK_D, ROCK_SH)
    c.save()
    c.scale(2 - sq, sq)
    // yumru kaya gövde
    const body = () => {
      c.moveTo(-11.6, -2)
      c.bezierCurveTo(-13.4, -10, -9.6, -21.8, 0, -22.4)
      c.bezierCurveTo(9.6, -21.8, 13.4, -10, 11.6, -2)
      c.quadraticCurveTo(0, 0.4, -11.6, -2)
    }
    blob(c, body, ROCK, shade(ROCK_SH))
    c.save()
    c.beginPath()
    body()
    c.closePath()
    c.clip()
    // katmanlar, ışık, gölge, liken
    stroke(c, [-13, -16.6, -5, -15.6, 3, -17, 13, -15.8], 0.7, 'rgba(222,182,140,0.55)', false)
    stroke(c, [-13, -4.4, -6, -5.2, 2, -4, 13, -5], 0.6, 'rgba(110,64,40,0.35)', false)
    dab(c, -LIT * 5.4, -17.8, 4.6, 2.4, 'rgba(255,236,206,0.32)')
    dab(c, LIT * 9, -8, 3, 7, 'rgba(60,40,90,0.18)')
    for (const [x, y, r] of [[-9.6, -7.4, 1.2], [7.6, -16.6, 0.9], [-1.4, -20.4, 0.8]] as const) dab(c, x, y, r, r * 0.7, 'rgba(184,180,90,0.6)')
    // tortul damarlar ve gömülü çakıllar
    hair(c, [-12, -10.4, -7.6, -10, -5.4, -11], 0.4, 'rgba(110,64,40,0.3)')
    hair(c, [6.6, -3.2, 9, -2.6, 12, -3.4], 0.4, 'rgba(222,182,140,0.4)')
    for (const [x, y] of [[-8, -3.4], [-10, -15], [10.4, -5.6], [6.4, -20]] as const) {
      dab(c, x, y, 0.8, 0.55, 'rgba(90,52,36,0.4)')
      dab(c, x - LIT * 0.2, y - 0.2, 0.5, 0.3, 'rgba(236,206,170,0.6)')
    }
    c.restore()
    // çatlak
    stroke(c, [9.4, -13, 10.4, -10.6, 9.6, -8.8], 0.4, 'rgba(70,40,30,0.6)', false)
    // Taşkale ambarları: sırtta oyuk pencereler, altlarında açık eşik
    for (const [x, y] of [[-9, -12.6], [-6.8, -18], [7.8, -18.4]] as const) {
      fine(() => blob(c, () => c.roundRect(x - 1, y - 1.5, 2, 2.9, [1, 1, 0.2, 0.2]), CAVE))
      stroke(c, [x - 1.2, y + 1.7, x + 1.2, y + 1.7], 0.4, 'rgba(240,214,180,0.7)', false)
    }
    // tepede buğday başakları
    for (const [i, x] of [-2.2, 0.6, 3.2].entries()) {
      const a = (out ? 0.7 * (i - 1) + 0.4 : Math.sin(t * 2 + i) * 0.15 + (i - 1) * 0.22) + (mad(mood) ? Math.sin(t * 24 + i) * 0.08 : 0)
      c.save()
      c.translate(x, -21.8)
      c.rotate(a)
      stroke(c, [0, 0, 0.3, -3.4], 0.35, WHEAT_D, false)
      fine(() => ell(c, 0.3, -5, 0.9, 1.9, WHEAT, WHEAT_D))
      for (const y of [-6, -4.6]) stroke(c, [-0.4, y, 0.3, y + 0.5, 1, y], 0.25, WHEAT_D, false)
      stroke(c, [0.3, -6.8, 0.1, -8.4], 0.2, WHEAT_D, false)
      c.restore()
    }
    // obruk ağzı: ruh hâline göre açılır
    const o = { calm: 0.65, angry: 1, warn: 0.32, dizzy: 0.75, hurt: 0.55, sleep: 0.16, down: 0.3 }[mood]
    const mx = 1
    const my = -7.6
    const rx = 5.2 + o * 0.9
    const ry = 1 + o * 4
    blob(c, () => c.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2), CAVE)
    dab(c, mx + 0.8, my + ry * 0.2, rx * 0.65, ry * 0.55, 'rgba(84,60,100,0.45)')
    // içerde iple sarkan tulum peyniri
    if (o > 0.5) {
      const sw = Math.sin(t * 2) * 0.6
      stroke(c, [mx + 2, my - ry + 0.4, mx + 2 + sw, my - ry + 2.4], 0.25, '#c8b08a', false)
      fine(() => ell(c, mx + 2 + sw, my - ry + 3.4, 1, 1.3, CHEESE, '#a89878'))
    }
    // dişler: tepeden sarkıt, dipten dikit
    const edge = (x: number) => ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2))
    for (const [x, h] of [[-3.6, 1.6], [-1.2, 2.2], [3.6, 1.8]] as const) {
      const y = my - edge(x) + 0.2
      fine(() => poly(c, [mx + x - 0.9, y, mx + x + 0.9, y, mx + x, y + Math.min(h, ry * 0.8)], TOOTH))
    }
    if (mood !== 'dizzy')
      for (const x of [-2.4, 2.2]) {
        const y = my + edge(x) - 0.2
        fine(() => poly(c, [mx + x - 0.8, y, mx + x + 0.8, y, mx + x, y - Math.min(1.3, ry * 0.6)], TOOTH))
      }
    if (mood === 'dizzy') {
      // soluk soluğa: dil dudaktan sarkar
      const p = Math.sin(t * 11) * 0.3
      blob(
        c,
        () => {
          c.moveTo(mx - 1.8, my + ry - 1.4)
          c.lineTo(mx - 1.4, my + ry + 2.4 + p)
          c.quadraticCurveTo(mx, my + ry + 4 + p, mx + 1.6, my + ry + 2.4 + p)
          c.lineTo(mx + 1.8, my + ry - 1.4)
        },
        TONGUE,
      )
    }
    stroke(c, [mx - rx + 0.6, my - ry * 0.5, mx - rx * 0.4, my - ry - 0.5, mx + rx * 0.3, my - ry - 0.6], 0.45, 'rgba(255,230,196,0.6)', false)
    // gözler, kaya kaşı göze inmez
    stroke(c, [-6.6, -19, -3.6, -19.6, -1, -19], 0.6, ROCK_D, false)
    for (const x of [-7.2, 8.6]) dab(c, x, -11.6, 1.5, 0.9, BLUSH)
    const er = mood === 'dizzy' ? 2.7 : 2.45
    eye(c, -3.8, -15.2, er, mood, t)
    eye(c, 4.8, -15.2, er, mood, t)
    aura(c, mood, t, -8.6, -19.6, mx + rx + 1.6, my - 2)
    c.restore()
    // atış: tepesinde volkan taşı titrer
    if (toss) {
      const jx = Math.sin(t * 30) * 0.4
      ell(c, jx, -30, 3.4, 2.8, '#8a6656', '#4a3028')
      for (const [x, y] of [[-1.2, -30.6], [0.8, -29.2], [1.6, -31]] as const) dab(c, jx + x, y, 0.4, 0.35, 'rgba(50,30,26,0.7)')
      gloss(c, jx, -30, -1.3, -1.5, 1.1, 0.4)
    }
    c.restore()
  },
  // Raman Tulumbası: Raman Dağı'nın petrol kuyusu tulumbası canlanmış; pas kırmızısı çatma ayak, üstünde inip kalkan sarı
  // kiriş, önünde yüzü olan at başı (çekiç kafa), arkada dönen karşı ağırlık, kızağın altında iki tekerlek; at başından
  // kuyu ağzına inen parlak çubuk, sızan ham petrol. Sakinken pompalar; sıçramadan ve yere vurmadan önce kafasını kaldırır,
  // vururken çekiç kafayı yere indirip toz kaldırır, toslarken kafasını koç gibi indirir, atışta kafasının ucunda kara damla
  // titrer; yorulunca kiriş sarkar, kuyudan petrol sızar
  batman: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const lift = b.state === 'warn' && !toss && !air
    const slam = b.move === 'sweep' && b.state === 'attack'
    const FRAME = out ? '#b07a6a' : '#b4483a'
    const BEAM = out ? '#d8bc84' : '#e4aa3a'
    const BEAM_SH = '#7a4a14'
    const STEEL = '#4e4856'
    const STEEL_L = '#9a94a4'
    const STEEL_SH = '#24202a'
    const OIL = '#231a24'
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 12.6, 1.5, 'rgba(30,24,36,0.26)')
    // at başı öne taşar: bütün makine biraz küçülüp geri çekilir, görünüş gövde kutusunda kalır
    c.scale(0.88, 0.88)
    c.translate(-2, 0)
    // yorgunken kuyu ağzının önünde petrol gölü
    if (out && !air) {
      dab(c, 10.6, -0.3, 4.4, 0.9, 'rgba(35,26,36,0.75)')
      dab(c, 9.6, -0.6, 1.6, 0.25, 'rgba(200,170,230,0.4)')
    }
    // pompa evresi: sakinken döner, öfkede hızlanır
    const ph = mood === 'calm' ? t * 2.6 : mad(mood) ? t * 6 : 0.6
    const nod = out ? 0.36 : slam ? 0.42 : mood === 'sleep' ? 0.16 : rush ? 0.3 : lift ? -0.32 + Math.sin(t * 30) * 0.03 : air ? -0.22 : toss ? -0.12 : Math.sin(ph) * 0.2
    if (rush) {
      c.rotate(0.1)
      for (const y of [-14, -9, -4]) stroke(c, [-16 - frac(t * 4 + y) * 3, y, -12, y], 0.5, 'rgba(255,236,190,0.6)', false)
    }
    // yere vuruş: çekiç kafanın indiği yerde iki yana toz
    if (slam)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 2.6 + i / 4)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, 12 + (i % 2 ? 1 : -1) * (1 + k * 7), -1.4 - k * 2.4, 1.4 + k * 1.6, 1 + k, '#e8d8b8')
        c.restore()
      }
    // tekerlekler
    const spin = mood === 'calm' && !air ? t * 6 : rush ? t * 14 : 0
    for (const x of [-8, 8]) {
      ell(c, x, -1.8, 1.9, 1.9, STEEL, STEEL_SH)
      for (const a of [0, Math.PI / 2]) stroke(c, [x + Math.cos(spin + a) * 1.4, -1.8 + Math.sin(spin + a) * 1.4, x - Math.cos(spin + a) * 1.4, -1.8 - Math.sin(spin + a) * 1.4], 0.3, STEEL_L, false)
      dab(c, x, -1.8, 0.45, 0.45, STEEL_L)
    }
    // kızak
    blob(c, () => c.roundRect(-12, -4.6, 24, 2.6, 0.8), STEEL, shade(STEEL_SH))
    stroke(c, [-11.2, -4.2, 11.2, -4.2], 0.35, 'rgba(220,214,230,0.45)', false)
    for (const x of [-10, -3, 4, 10.6]) dab(c, x, -3.3, 0.35, 0.35, STEEL_L)
    // at başının alt ucu (dünya): parlak çubuk kuyu ağzına iner
    const px = 0.4 + Math.cos(nod) * 11.2 - Math.sin(nod) * 11.4
    const py = -17.4 + Math.sin(nod) * 11.2 + Math.cos(nod) * 11.4
    if (py < -6.6) stroke(c, [px, py, 11.4, -6.6], 0.5, STEEL_L)
    fine(() => blob(c, () => c.roundRect(10, -7, 2.8, 2.6, 0.4), STEEL, shade(STEEL_SH)))
    fine(() => ell(c, 13.4, -6, 0.9, 0.9, FRAME))
    // kuyudan damlayan ham petrol
    if (mood !== 'sleep') {
      const d = frac(t * (out ? 0.6 : 1.2))
      c.save()
      c.globalAlpha *= 1 - d * d
      fine(() => ell(c, 12.8, -4.4 + d * 4, 0.55, 0.75, OIL))
      c.restore()
    }
    // dişli kutusu, krank ve dönen karşı ağırlık
    fine(() => blob(c, () => c.roundRect(-10.4, -7.8, 5.4, 3.4, 0.6), STEEL, shade(STEEL_SH)))
    const cx = -7.6
    const cy = -9
    const crank = ph + Math.PI
    c.save()
    c.translate(cx, cy)
    c.rotate(crank)
    blob(
      c,
      () => {
        c.moveTo(-1, 0)
        c.lineTo(-1.6, 2)
        c.arc(0, 2.4, 4.2, Math.PI * 0.85, Math.PI * 0.15, true)
        c.lineTo(1.6, 2)
        c.lineTo(1, 0)
      },
      STEEL,
      shade(STEEL_SH),
    )
    stroke(c, [-2.6, 4.6, 0, 5.6, 2.6, 4.6], 0.6, FRAME, false)
    dab(c, -1.6, 3.4, 1, 0.5, 'rgba(230,224,240,0.45)')
    c.restore()
    const pinX = cx + Math.cos(crank + Math.PI / 2) * 3.4
    const pinY = cy + Math.sin(crank + Math.PI / 2) * 3.4
    dab(c, cx, cy, 0.8, 0.8, STEEL_L)
    // çatma ayak
    stroke(c, [-5.4, -4.6, 0.4, -16.6], 1.5, FRAME)
    stroke(c, [6, -4.6, 0.4, -16.6], 1.5, FRAME)
    stroke(c, [-2.8, -10, 3.6, -10], 0.7, FRAME)
    for (const y of [-7, -13]) stroke(c, [-4.2 - (y + 7) * 0.4, y, -3.2 - (y + 7) * 0.4, y], 0.3, 'rgba(255,220,200,0.5)', false)
    // biyel: krank piminden kirişin arka ucuna
    const rx = 0.4 - Math.cos(nod) * 10.8
    const ry = -17.4 - Math.sin(nod) * 10.8
    stroke(c, [pinX, pinY, rx, ry + 1.2], 0.7, STEEL_L)
    dab(c, pinX, pinY, 0.55, 0.55, STEEL)
    // kiriş ve at başı
    c.save()
    c.translate(0.4, -17.4)
    c.rotate(nod)
    blob(c, () => c.roundRect(-11.8, -1.4, 20.8, 2.8, 0.8), BEAM, shade(BEAM_SH))
    stroke(c, [-11, -1, 8.4, -1], 0.4, 'rgba(255,240,200,0.7)', false)
    for (const x of [-9.6, -4, 3.6]) dab(c, x, 0.3, 0.35, 0.35, BEAM_SH)
    fine(() => ell(c, 0, 0.4, 1.2, 1.2, STEEL, STEEL_SH))
    // at başı: geniş alınlı, yüz ona sığar (telefonda göz ve ağız okunur); ucunda kırmızı bant ve perçinler
    const head = () => {
      c.moveTo(4.4, -4.4)
      c.quadraticCurveTo(14.8, -6.8, 16.3, 1)
      c.quadraticCurveTo(16.9, 8, 12.6, 11.6)
      c.lineTo(9.2, 10.8)
      c.quadraticCurveTo(10.6, 5.6, 4.4, 2.8)
    }
    blob(c, head, BEAM, shade(BEAM_SH))
    hair(c, [10.3, 8.5, 14.3, 8.7], 1, 'rgba(180,72,58,0.8)')
    hair(c, [6, -3.6, 9.2, -4.1, 12.6, -3.4], 0.45, 'rgba(255,244,210,0.85)')
    gloss(c, 10.6, 0, -4.6, -2.4, 1.3, 0.4)
    for (const [x, y] of [[5.6, 1.6], [14.9, -2.6], [11.4, 10.2]]) dab(c, x, y, 0.32, 0.32, BEAM_SH)
    // askı teli
    stroke(c, [11.2, 11.2, 11.2, 12.2], 0.35, STEEL_L, false)
    for (const x of [6.9, 15]) dab(c, x, 3.2, 1.1, 0.7, BLUSH)
    const er = mood === 'dizzy' ? 2.3 : 2.1
    eye(c, 8.5, -0.5, er, mood, t)
    eye(c, 13, -0.7, er, mood, t)
    mouth(c, 11.9, 5.2, 1.2, mood, t)
    aura(c, mood, t, 6.2, -5, 16.4, 4)
    // atış: kafanın ucunda kara damla titrer
    if (toss) {
      const g = 1.6 + Math.abs(Math.sin(t * 9)) * 0.3
      const jx = 18 + Math.sin(t * 30) * 0.3
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(jx, 1.2 - g * 1.6)
            c.quadraticCurveTo(jx + g * 1.1, 1.2, jx, 1.2 + g)
            c.quadraticCurveTo(jx - g * 1.1, 1.2, jx, 1.2 - g * 1.6)
          },
          OIL,
        ),
      )
      dab(c, jx - g * 0.35, 1.2 - g * 0.2, g * 0.25, g * 0.4, 'rgba(210,190,240,0.6)')
    }
    c.restore()
    c.restore()
  },
  // Söğüt Çınarı: Söğüt'ün yaşlı çınarı köklerinden uyanmış; alacalı çınar kabuğu (açık yamalar), gövdede dostça yüz, iki dal kol,
  // beş parmaklı yapraklardan gür taç, tacında asılı Osmaneli ayvaları. Kökleriyle sıçrar (işarette çöker); yağmur işaretinde
  // dallarını kaldırıp tacını silkeler, yaprak ve ayva düşer; atışta kaldırdığı dalın ucunda ayva titrer; yorulunca yaprakları sarkar
  bilecik: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const shake = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const crouch = b.state === 'warn' && !toss && !shake && !air
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const BARK = out ? '#9a7c64' : '#8e603e'
    const BARK_D = out ? '#7a5e48' : '#6c4428'
    const BARK_SH = '#3e2418'
    const LEAF = out ? '#94a062' : '#5e9036'
    const LEAF_D = out ? '#727e4c' : '#3e6c28'
    const LEAF_SH = '#24401a'
    const LEAF_L = out ? 'rgba(226,230,176,0.5)' : 'rgba(206,236,140,0.6)'
    const QUINCE = '#f2c94a'
    const QUINCE_SH = '#a8781e'
    /** beş parmaklı çınar yaprağı */
    const plane = (x: number, y: number, s: number, rot: number, col: string) => {
      c.save()
      c.translate(x, y)
      c.rotate(rot)
      c.scale(s, s)
      fine(() =>
        blob(
          c,
          () => {
            for (let i = 0; i < 5; i++) {
              const a = -Math.PI / 2 + (i - 2) * 0.72
              const a2 = a + 0.36
              c.lineTo(Math.cos(a) * 2, Math.sin(a) * 2)
              if (i < 4) c.lineTo(Math.cos(a2) * 0.9, Math.sin(a2) * 0.9)
            }
            c.lineTo(0.4, 0.8)
            c.lineTo(-0.4, 0.8)
          },
          col,
        ),
      )
      c.restore()
    }
    const quince = (x: number, y: number, r: number) => {
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(x, y - r * 1.05)
            c.bezierCurveTo(x + r * 0.9, y - r * 1.15, x + r * 1.1, y + r * 0.2, x + r * 0.6, y + r * 0.85)
            c.quadraticCurveTo(x, y + r * 1.2, x - r * 0.6, y + r * 0.85)
            c.bezierCurveTo(x - r * 1.1, y + r * 0.2, x - r * 0.9, y - r * 1.15, x, y - r * 1.05)
          },
          QUINCE,
          shade(QUINCE_SH, 0.6, -0.5),
        ),
      )
      gloss(c, x, y, -r * 0.35, -r * 0.35, r * 0.42, 0.65)
      stroke(c, [x, y - r * 1.05, x + r * 0.2, y - r * 1.5], 0.3, '#6a4a24', false)
    }
    c.save()
    c.scale(b.w / 26, b.h / 30)
    if (!air) dab(c, 0, 0, 13, 1.6, 'rgba(30,24,36,0.26)')
    // toslarken köklerin ardında toz
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, -10 - k * 8, -1.4 - k * 2, 1.6 + k * 2, 1.2 + k * 1.4, '#d8ccb0')
        c.restore()
      }
    // kökler: yürürken sırayla kalkar, havada sarkar, çökünce iki yana yayılır
    const step = !air && mood === 'calm' ? Math.sin(t * 6) : rush ? Math.sin(t * 14) : 0
    for (const [k, tx, ph] of [[-1, -10.4, 1], [-1, -5.4, -1], [1, 5.6, 1], [1, 10.6, -1]] as const) {
      const lift = Math.max(0, step * ph) * 1.8
      const spread = crouch ? 1.6 : 0
      const x1 = tx + k * spread
      const y1 = air ? 1.2 : -0.6 - lift
      stroke(c, [k * 3, -4.6, (k * 3 + x1) / 2 + k * 0.6, -2.6 - lift * 0.6, x1, y1], 2.2, BARK_D)
      stroke(c, [x1, y1, x1 + k * 1.6, y1 + (air ? 0.9 : 0.3)], 1, BARK_D)
    }
    const sq = crouch ? 0.88 : out ? 0.94 : 1
    c.save()
    c.rotate(rush ? 0.12 : 0)
    c.scale(2 - sq, sq)
    // gövde: dipte genişleyen boğumlu kütük
    const trunk = () => {
      // kalın gövde: yüz ona sığar (telefonda okunur)
      c.moveTo(-9, -1.2)
      c.quadraticCurveTo(-6.4, -3, -6.7, -8)
      c.quadraticCurveTo(-7.1, -14, -5.8, -18.4)
      c.lineTo(5.8, -18.4)
      c.quadraticCurveTo(7.1, -14, 6.7, -8)
      c.quadraticCurveTo(6.4, -3, 9, -1.2)
      c.quadraticCurveTo(0, 0.6, -9, -1.2)
    }
    blob(c, trunk, BARK, shade(BARK_SH))
    c.save()
    c.beginPath()
    trunk()
    c.closePath()
    c.clip()
    // çınar kabuğu: soyulmuş açık yamalar, dikey damar, sol ılık sağ serin
    for (const [x, y, rx, ry, col] of [[-4.6, -16, 1.6, 1.1, '#c8b48a'], [4.6, -4, 1.8, 1.2, '#b0a874'], [-5.2, -5, 1.2, 0.9, '#a8a070'], [5, -16.6, 1, 0.8, '#c0b080'], [-1.6, -3, 1.4, 0.8, '#b8a67c']] as const) {
      dab(c, x, y, rx, ry, col)
      dab(c, x + LIT * 0.3, y + 0.35, rx, ry * 0.6, 'rgba(62,36,24,0.16)')
    }
    for (const x of [-5.2, 5.4]) hair(c, [x, -18, x + 0.4, -13, x - 0.3, -8, x + 0.2, -2], 0.35, 'rgba(62,36,24,0.4)')
    dab(c, -LIT * 5.6, -11, 1.5, 6, 'rgba(255,226,180,0.22)')
    dab(c, LIT * 6, -9, 1.7, 7, 'rgba(60,40,90,0.2)')
    c.restore()
    // dallar (kollar): ruh hâline göre
    const sw = shake ? Math.sin(t * 34) * 0.8 : mood === 'calm' ? Math.sin(t * 2.4) * 0.4 : 0
    const arms: [number, number, number, number, number][] = [] // yön, dirsek x/y, uç x/y
    for (const k of [-1, 1]) {
      if (shake) arms.push([k, k * 8.6, -19 + sw * k, k * 10.4, -24 - sw * k])
      else if (toss && k > 0) arms.push([k, 9, -19, 8.6, -25])
      else if (rush) arms.push(k > 0 ? [k, 9.6, -15.4, 13, -13.4] : [k, -8.6, -16, -11.4, -18.6])
      else if (out) arms.push([k, k * 8, -12, k * 9.6, -5.6])
      else if (crouch) arms.push([k, k * 9, -13.4, k * 12, -10.6])
      else arms.push([k, k * 8.4, -14.4 + sw, k * 10.4, -10.4 + sw])
    }
    // gövdenin tepesi tacın içine dallanır
    stroke(c, [-2.6, -17.6, -5, -21], 1.4, BARK)
    stroke(c, [2.4, -17.6, 4.6, -21.6], 1.4, BARK)
    c.restore()
    // taç: koyu arka yumak, orta yeşil, sol üstte açık ışık; yağmurda silkelenir, yorgunken sarkar
    const cx = shake ? Math.sin(t * 30) * 0.9 : Math.sin(t * 1.6) * 0.3
    const cy = (out ? -21.6 : crouch ? -22.6 : -23.6) + (shake ? Math.abs(Math.sin(t * 30)) * -0.5 : 0)
    const cry = out ? 4.8 : 5.6
    puff(c, cx + 0.6, cy + 0.6, 10.6, cry, 10, 3.9, LEAF_D, LEAF_SH)
    puff(c, cx - 0.6, cy - 0.4, 9, cry - 1, 9, 3.4, LEAF, LEAF_SH)
    for (const [x, y, rx] of [[-5, -3.6, 2.4], [-1, -4.6, 1.8], [-7.6, -0.6, 1.4]] as const) dab(c, cx + LIT * x, cy + y, rx, rx * 0.55, LEAF_L)
    dab(c, cx + LIT * 5, cy + 2.4, 4.6, 1.8, 'rgba(36,40,80,0.18)')
    for (const [x, y, s, r] of [[-9.6, -1.6, 1, -0.8], [-6.4, -6, 0.9, -0.3], [1, -7.4, 1, 0.1], [7, -5.6, 0.95, 0.5], [10.4, 0.4, 0.9, 1], [-3, 3.6, 0.85, 2.8], [5.6, 3.4, 0.85, 3.4]] as const)
      plane(cx + x, cy + y + (out ? Math.abs(x) * 0.12 : 0), s, r + (out ? Math.sign(x) * 0.5 : 0), r > 2 ? LEAF_D : LEAF)
    // yorgunken taçtan sarkan yaprak saçakları
    if (out)
      for (const x of [-7, -2.4, 3, 7.4]) {
        const l = 3 + Math.abs(Math.sin(x)) * 1.6
        stroke(c, [cx + x, cy + 3.6, cx + x + 0.3, cy + 3.6 + l], 0.35, LEAF_D, false)
        plane(cx + x + 0.3, cy + 4.6 + l, 0.6, Math.PI, LEAF_D)
      }
    // tacında asılı ayvalar
    for (const [x, y] of [[-6, 2.4], [3.6, 3.4], [6.6, -2.6]] as const) {
      if (out && x > 5) continue
      const j = shake ? Math.sin(t * 30 + x) * 0.5 : 0
      quince(cx + x + j, cy + y, 1.6)
    }
    // dal kollar ve parmak sürgünleri
    for (const [k, ex, ey, tx, ty] of arms) {
      stroke(c, [k * 5.8, -14.6, ex, ey, tx, ty], 1.7, BARK)
      stroke(c, [tx, ty, tx + k * 1.4, ty - 1.2], 0.6, BARK_D)
      stroke(c, [tx, ty, tx + k * 1.6, ty + 0.6], 0.6, BARK_D)
      plane(tx + k * 1.6, ty - 1.6, 0.7, k * 0.6, LEAF)
    }
    // yağmurda silkelenen tacından yaprak düşer
    if (shake)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 1.6 + i / 4)
        c.save()
        c.globalAlpha *= 1 - k * k
        plane(cx - 7.5 + i * 5 + Math.sin(k * 6 + i) * 1.4, cy + 4 + k * 14, 0.55, k * 6 + i, i % 2 ? LEAF : LEAF_D)
        c.restore()
      }
    // yüz: kabuğa oyulmuş dostça yüz, sağa bakar
    if (!mad(mood)) {
      hair(c, [-3.6, -15.9, -2, -16.6, -0.4, -16.1], 0.45, BARK_D)
      hair(c, [2.4, -16.1, 4, -16.6, 5.4, -15.9], 0.45, BARK_D)
    }
    for (const x of [-4.2, 6.2]) dab(c, x, -9.6, 1.4, 0.9, BLUSH)
    const er = mood === 'dizzy' ? 2.5 : 2.25
    eye(c, -1.6, -12.6, er, mood, t)
    eye(c, 3.8, -12.6, er, mood, t)
    mouth(c, 1.2, -7.4, 1.65, mood, t)
    aura(c, mood, t, -5.4, -16.4, 5.4, -10.4)
    // atış: kaldırdığı dalın ucunda ayva titrer
    if (toss) quince(9.4 + Math.sin(t * 30) * 0.4, -28, 2.4)
    c.restore()
  },
  // Tuz Golemi: Çankırı Tuz Mağarası'nın kaya tuzundan dev; köşeli tuz kristali gövde, pembe-gri tuz katmanları, tepesinde ve
  // omuzlarında altıgen tuz prizmaları, göğsünde tuz lambası gibi ılık yanan çekirdek, kristal yumruklar. Toslarken yumruklarını
  // öne uzatır, sıçramadan önce yumruklarını yere dayar, yağmurda iki yumruğunu kaldırıp tavanı sarsar, atışta iki eliyle başının üstünde tuz kristali tutar; yorulunca çatlar,
  // çekirdeği söner, tuz taneleri dökülür
  cankiri: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const quake = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const crouch = b.state === 'warn' && !toss && !quake && !air
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const SALT = out ? '#dcd6da' : '#efe8e6'
    const SALT_D = out ? '#bab2ba' : '#d2c4c8'
    const SALT_SH = '#6a5672'
    const PINK = out ? 'rgba(200,170,176,0.5)' : 'rgba(232,160,150,0.55)'
    const CORE = out ? '#c8a088' : '#ffac5e'
    /** altıgen kristal yumruk / taş: (x, y) merkez */
    const gem = (x: number, y: number, r: number, rot: number, fill: string) => {
      blob(
        c,
        () => {
          for (let i = 0; i < 6; i++) {
            const a = rot + (i * Math.PI) / 3
            c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9)
          }
        },
        fill,
        shade(SALT_SH, 0.9, -0.7),
      )
      poly(c, [x - LIT * r * 0.7, y - r * 0.2, x - LIT * r * 0.2, y - r * 0.8, x + LIT * r * 0.3, y - r * 0.5, x - LIT * r * 0.1, y], 'rgba(255,255,255,0.55)')
    }
    /** tuz prizması: tabanı (x, y), boyu h, eğim a */
    const prism = (x: number, y: number, w: number, h: number, a: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      fine(() => poly(c, [-w, 0, -w, -h, 0, -h - w * 1.1, w, -h, w, 0], SALT, SALT_SH))
      c.fillStyle = 'rgba(255,255,255,0.6)'
      c.beginPath()
      c.moveTo(-LIT * (w - 0.25), -0.2)
      c.lineTo(-LIT * (w - 0.25), -h)
      c.lineTo(0, -h - w * 1.1 + 0.4)
      c.lineTo(-LIT * 0.1, -0.2)
      c.fill()
      stroke(c, [0, -0.2, 0, -h - w], 0.25, 'rgba(110,86,120,0.45)', false)
      c.restore()
    }
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 12.6, 1.5, 'rgba(30,24,36,0.26)')
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, -10 - k * 8, -1.4 - k * 2, 1.6 + k * 2, 1.2 + k * 1.4, '#f4f0ee')
        c.restore()
      }
    // yorgunken tuz taneleri dökülür
    if (out)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 0.9 + i / 4)
        c.save()
        c.globalAlpha *= 1 - k
        c.fillStyle = '#fbf8f6'
        c.fillRect(-7 + i * 4.4 + Math.sin(i * 2) * 1.2, -10 + k * 10, 0.7, 0.7)
        c.restore()
      }
    const drop = crouch ? 2.6 : out ? 1.6 : 0
    const step = !air && mood === 'calm' ? Math.sin(t * 5.4) : rush ? Math.sin(t * 13) : 0
    // kısa kristal bacaklar
    for (const k of [-1, 1]) {
      const l = Math.max(0, step * k) * 1.4
      fine(() => poly(c, [k * 2.4, -0.2 - l, k * 7.6, -0.2 - l, k * 7.2, -6.4 + drop * 0.5, k * 2.8, -6.8 + drop * 0.5], SALT_D, SALT_SH))
      stroke(c, [k * 3, -1 - l, k * 7, -1 - l], 0.3, 'rgba(255,255,255,0.6)', false)
    }
    // kollar: ruh hâline göre omuz → yumruk
    const swing = mood === 'calm' ? Math.sin(t * 5.4) * 1.2 : 0
    const fist = (k: number): [number, number] => {
      if (toss) return [k * 3.6 + 1, -28.4]
      // yağmur: iki yumruğunu kaldırıp mağara tavanını sarsar
      if (quake) return [k * 12.4, -24.6 + Math.abs(Math.sin(t * 16 + k)) * -1.6]
      if (rush) return k > 0 ? [14.6, -12.4] : [12, -15]
      if (crouch) return [k * 12.6, -2.6]
      if (out) return [k * 11.6, -4.4]
      return [k * 12.6 + swing * k, -7.6]
    }
    const arm = (k: number) => {
      const [fx, fy] = fist(k)
      const sx = k * 8.6
      const sy = -15 + drop
      stroke(c, [sx, sy, (sx + fx) / 2 + k * 1.2, (sy + fy) / 2 + 0.6, fx, fy], 3.2, SALT_D)
      gem(fx, fy, 2.9, 0.3 + k * 0.2, SALT)
    }
    arm(-1)
    // gövde: köşeli kaya tuzu
    const body = () => {
      c.moveTo(-9.4, -5.4 + drop)
      c.lineTo(-11, -12.6 + drop)
      c.lineTo(-8.4, -19.6 + drop)
      c.lineTo(-1, -21.6 + drop)
      c.lineTo(7.6, -20.2 + drop)
      c.lineTo(10.8, -13 + drop)
      c.lineTo(9.4, -5.6 + drop)
      c.lineTo(0, -4.2 + drop)
    }
    blob(c, body, SALT, shade(SALT_SH))
    c.save()
    c.beginPath()
    body()
    c.closePath()
    c.clip()
    // ışığa bakan yüz, gölgedeki yüz, pembe tuz katmanları
    const FACE_L = 'rgba(255,255,255,0.5)'
    const FACE_D = 'rgba(80,60,110,0.14)'
    poly(c, [-11, -12.6 + drop, -8.4, -19.6 + drop, -1, -21.6 + drop, -3, -14 + drop], LIT > 0 ? FACE_L : FACE_D)
    poly(c, [7.6, -20.2 + drop, 10.8, -13 + drop, 9.4, -5.6 + drop, 5, -12 + drop], LIT > 0 ? FACE_D : FACE_L)
    // alt yüz: karnın altı serin, tuz damarı ince beyaz
    poly(c, [-9.4, -5.4 + drop, -3, -14 + drop, 5, -12 + drop, 9.4, -5.6 + drop, 0, -4.2 + drop], 'rgba(90,70,130,0.07)')
    hair(c, [-8, -10.4 + drop, -3.6, -11.2 + drop, 0.4, -9.8 + drop], 0.3, 'rgba(255,255,255,0.7)')
    for (const [y, a] of [[-17.6, 0.06], [-7.8, -0.05]] as const) {
      c.save()
      c.translate(0, y + drop)
      c.rotate(a)
      c.fillStyle = PINK
      c.fillRect(-12, -0.7, 24, 1.4)
      c.restore()
    }
    stroke(c, [-3, -14 + drop, -1, -21.6 + drop], 0.3, 'rgba(110,86,120,0.4)', false)
    stroke(c, [-3, -14 + drop, -9.4, -5.4 + drop], 0.3, 'rgba(110,86,120,0.35)', false)
    stroke(c, [5, -12 + drop, 7.6, -20.2 + drop], 0.3, 'rgba(110,86,120,0.35)', false)
    // çatlaklar (yorgun)
    if (out) stroke(c, [-6, -18 + drop, -4.6, -14.6 + drop, -6.2, -12 + drop, -4.8, -9 + drop], 0.4, 'rgba(90,70,100,0.7)', false)
    c.restore()
    // göğüste tuz lambası çekirdeği: ılık nabız
    const glow = out ? 0.3 : 0.55 + 0.25 * Math.sin(t * (mad(mood) ? 9 : 3))
    dab(c, -5.4, -8.6 + drop, 3.2, 2.6, `rgba(255,170,90,${(glow * 0.45).toFixed(3)})`)
    fine(() => poly(c, [-6.8, -6.8 + drop, -7.2, -9.2 + drop, -5.4, -10.8 + drop, -3.6, -9.4 + drop, -3.8, -7 + drop], CORE, '#a8542a'))
    gloss(c, -5.4, -8.8 + drop, -0.5, -0.5, 0.7, 0.8)
    // tepede ve omuzlarda tuz prizmaları
    prism(-6.4, -18.8 + drop, 1.2, 3.6, -0.45)
    prism(-1.6, -20.8 + drop, 1.5, 4.6, -0.1)
    prism(3.4, -20.4 + drop, 1.2, 3.2, 0.25)
    prism(9.2, -15.4 + drop, 1, 2.4, 0.8)
    // yüz: kaş yerine ince tuz sırtı, göze inmez
    if (!mad(mood)) stroke(c, [-2.8, -17.4 + drop, 0, -18 + drop, 2.4, -17.8 + drop, 5.6, -17.2 + drop], 0.45, SALT_D, false)
    for (const x of [-4.8, 8]) dab(c, x, -11.4 + drop, 1.5, 0.9, BLUSH)
    const er = mood === 'dizzy' ? 2.7 : 2.4
    eye(c, -1.6, -14.4 + drop, er, mood, t)
    eye(c, 4.8, -14.4 + drop, er, mood, t)
    mouth(c, 1.8, -9.8 + drop, 1.8, mood, t)
    aura(c, mood, t, -6.8, -17.4 + drop, 6.8, -11.6 + drop)
    // atış: başının üstünde iri tuz kristali
    if (toss) {
      const jx = Math.sin(t * 30) * 0.4
      gem(1 + jx, -31.6, 3.4, 0, SALT)
      dab(c, 2.4 + jx, -31.4, 1.6, 1, 'rgba(240,170,160,0.5)')
    }
    arm(1)
    // kristal parıltısı: saate bağlı, iki noktada yanıp söner
    if (!out)
      for (const [x, y, ph] of [[-7.6, -16, 0], [6.4, -9, 0.5]] as const) {
        const k = frac(t * 0.7 + ph)
        if (k < 0.35) {
          const s = Math.sin((k / 0.35) * Math.PI) * 1.6
          c.fillStyle = 'rgba(255,255,255,0.95)'
          c.beginPath()
          c.moveTo(x, y + drop - s)
          c.lineTo(x + s * 0.25, y + drop)
          c.lineTo(x, y + drop + s)
          c.lineTo(x - s * 0.25, y + drop)
          c.moveTo(x - s, y + drop)
          c.lineTo(x, y + drop + s * 0.25)
          c.lineTo(x + s, y + drop)
          c.lineTo(x, y + drop - s * 0.25)
          c.fill()
        }
      }
    c.restore()
  },
  // Ağrı Fırtınası: Ağrı Dağı'nın zirvesinden inen kar bulutu ruhu; kabarık bulut gövde, tepesinde karlı Büyük ve Küçük Ağrı,
  // büyüğünün zirvesinden savrulan kar bayrağı, iki yanda bulut eller, altında kıvrılan rüzgâr ve süzülen kar taneleri.
  // Sakinken salınır; dalıştan ve sıçramadan önce kabarıp kararır, dalarken aşağı uzar, atışta havaya kaldırdığı elinde buz
  // kristali döner; yorulunca söner, ağırlaşıp çiseler
  igdir: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const swell = b.state === 'warn' && !toss
    const plunge = b.move === 'dive' && b.state === 'attack'
    const CLOUD = out ? '#d4d6e2' : mad(mood) ? '#dfe3f2' : '#eef2fa'
    const CLOUD_D = out ? '#a8aac0' : mad(mood) ? '#9ea6c8' : '#c0c8e2'
    const CLOUD_SH = '#4e4c7e'
    const ROCK = '#7c7088'
    const ROCK_SH = '#3e3448'
    const SNOW = '#fbfdff'
    const ICE = '#c4e8ff'
    /** altı kollu kar tanesi */
    const flake = (x: number, y: number, r: number, rot: number, col: string) => {
      c.save()
      c.translate(x, y)
      c.rotate(rot)
      c.strokeStyle = col
      c.lineWidth = Math.max(0.25, r * 0.28)
      c.lineCap = 'round'
      c.beginPath()
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3
        c.moveTo(Math.cos(a) * r, Math.sin(a) * r)
        c.lineTo(-Math.cos(a) * r, -Math.sin(a) * r)
      }
      c.stroke()
      c.restore()
    }
    c.save()
    c.scale(b.w / 24, b.h / 24)
    const hover = !air && mood === 'calm' ? Math.sin(t * 2.4) * 0.8 : 0
    if (!air) dab(c, 0, 0, 11.6 - hover * 0.6, 1.4, 'rgba(30,24,60,0.24)')
    // dalarken arkasında kar izi
    if (plunge)
      for (const x of [-6, -1, 4]) {
        const k = frac(t * 5 + x * 0.1)
        stroke(c, [x, -24 - k * 4, x, -18 - k * 4], 0.6, 'rgba(240,248,255,0.65)', false)
      }
    c.save()
    c.translate(0, -hover)
    if (plunge) {
      c.translate(0, -12)
      c.scale(0.86, 1.16)
      c.translate(0, 12)
    }
    const puffK = swell ? 1.08 + Math.sin(t * 30) * 0.02 : out ? 0.92 : 1
    const ry = out ? 5.6 : 6.8
    // altta kıvrılan rüzgâr kuyrukları
    for (const [k, ph] of [[-1, 0], [1, 0.5]] as const) {
      const w = Math.sin(t * 3 + ph * 6) * 1.2
      stroke(c, [k * 3, -5, k * 5 + w, -2.6, k * 3.4 + w, -0.8, k * 1.6, -1.6], 1.1, CLOUD_D, false)
    }
    // tepede Ağrı'nın iki zirvesi: bulut eteklerini sarar
    const py = -15.6 + (out ? 1.6 : 0)
    const H1 = 16 * puffK
    const H2 = 10.4 * puffK
    poly(c, [-9, py, -1.6, py - H1, 5.6, py], ROCK, ROCK_SH)
    poly(c, [3, py, 7.6, py - H2, 12.4, py], '#8a7e94', ROCK_SH)
    // kayalık yüz: sol yamaç ılık, sağ yamaç serin
    if (LIT > 0) {
      poly(c, [-1.6, py - H1, -5, py - 3, -3, py - 4.6], 'rgba(255,226,196,0.28)')
      poly(c, [-1.6, py - H1, 5.6, py, 1.6, py], 'rgba(40,30,70,0.22)')
    } else {
      poly(c, [-1.6, py - H1, 1.8, py - 3, -0.2, py - 4.6], 'rgba(255,226,196,0.28)')
      poly(c, [-1.6, py - H1, -9, py, -5, py], 'rgba(40,30,70,0.22)')
    }
    // yamaçta kaya olukları
    hair(c, [-3.4, py - H1 * 0.5, -4.4, py - H1 * 0.3, -3.8, py - H1 * 0.12], 0.3, 'rgba(62,52,72,0.5)')
    hair(c, [0.4, py - H1 * 0.46, 1.6, py - H1 * 0.26], 0.3, 'rgba(62,52,72,0.5)')
    // karlı tepeler (kar dili aşağı sarkar)
    fine(() => {
      const s1 = H1 * 0.36
      poly(c, [-1.6 - s1 * 0.46, py - H1 + s1, -1.6, py - H1, -1.6 + s1 * 0.46, py - H1 + s1, -1.6 + s1 * 0.2, py - H1 + s1 * 1.25, -1.4, py - H1 + s1 * 0.85, -1.9, py - H1 + s1 * 1.35, -1.6 - s1 * 0.25, py - H1 + s1 * 0.9], SNOW)
      const s2 = H2 * 0.38
      poly(c, [7.6 - s2 * 0.5, py - H2 + s2, 7.6, py - H2, 7.6 + s2 * 0.5, py - H2 + s2, 7.8, py - H2 + s2 * 1.2, 7.3, py - H2 + s2 * 0.85], SNOW)
    })
    // zirveden savrulan kar bayrağı: incelen, sönen dört bulutçuk
    if (!out)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 0.8 + i / 4)
        c.save()
        c.globalAlpha *= 0.8 * (1 - k)
        dab(c, -2.6 - k * 9, py - H1 - 0.4 + Math.sin(k * 5 + i) * 0.6 - k * 1.2, 1 + k * 1.4, 0.6 + k * 0.6, SNOW)
        c.restore()
      }
    // bulut eller
    const hand = (k: number): [number, number] => {
      if (toss && k > 0) return [9.6, -21.4]
      if (swell) return [k * 13, -12.6 + Math.sin(t * 30) * 0.4]
      if (plunge) return [k * 9.4, -18]
      if (out) return [k * 11.4, -4]
      return [k * 11.8, -8.6 + Math.sin(t * 2.4 + k) * 0.8]
    }
    const [bx, by] = hand(-1)
    puff(c, bx, by, 1.6, 1.4, 5, 1.5, CLOUD_D, CLOUD_SH)
    // gövde: kabarık bulut
    const cloud = () => {
      const n = 11
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        c.arc(Math.cos(a) * 9.6 * puffK, -10.6 + Math.sin(a) * ry * puffK, 4 * puffK, a - 1.25, a + 1.25)
      }
    }
    blob(c, cloud, CLOUD, shade(CLOUD_SH))
    c.save()
    c.beginPath()
    cloud()
    c.closePath()
    c.clip()
    // alt karın serin ve koyu (fırtınada daha koyu), tepe sol üstte ılık ışık
    dab(c, 1, -3.4, 12, 3.4, mad(mood) ? 'rgba(70,72,120,0.34)' : 'rgba(90,96,150,0.22)')
    dab(c, -LIT * 4.6, -16.4, 6, 2.6, 'rgba(255,248,232,0.7)')
    dab(c, LIT * 9, -10, 2.4, 5, 'rgba(70,70,130,0.16)')
    for (const [x, y] of [[-8, -8.4], [-4, -15.6], [9.6, -5.6], [-6.4, -4.2]] as const) hair(c, [x - 2, y, x - 0.6, y - 1.2, x + 1, y - 0.8], 0.35, 'rgba(150,160,200,0.6)')
    c.restore()
    // yüz
    for (const x of [-3.4, 9.2]) dab(c, x, -8, 1.6, 0.95, BLUSH)
    const er = mood === 'dizzy' ? 2.7 : 2.45
    eye(c, 0, -11.2, er, mood, t, '#4a4878')
    eye(c, 6.2, -11.2, er, mood, t, '#4a4878')
    mouth(c, 3.2, -6.4, 1.65, mood, t)
    aura(c, mood, t, -4.2, -15.4, 7.2, -8)
    const [fx, fy] = hand(1)
    puff(c, fx, fy, 1.7, 1.5, 5, 1.6, CLOUD, CLOUD_SH)
    // atış: kaldırdığı elin üstünde dönen buz kristali
    if (toss) {
      const r = 3
      c.save()
      c.translate(fx + Math.sin(t * 30) * 0.3, fy - 5)
      c.rotate(t * 2)
      fine(() =>
        blob(
          c,
          () => {
            for (let i = 0; i < 12; i++) {
              const a = (i * Math.PI) / 6
              const rr = i % 2 ? r * 0.42 : r
              c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
            }
          },
          ICE,
          shade('#4a7ab0', 0.6, -0.5),
        ),
      )
      dab(c, 0, 0, 0.9, 0.9, 'rgba(255,255,255,0.9)')
      c.restore()
    }
    c.restore()
    // süzülen kar taneleri; yorgunken çisenti
    for (let i = 0; i < 4; i++) {
      const k = frac(t * (swell ? 0.9 : 0.45) + i / 4)
      const x = -8 + i * 5.2 + Math.sin(k * 6 + i) * 1.4
      const y = -6 + k * 7
      c.save()
      c.globalAlpha *= Math.min(1, k * 4) * (1 - k)
      if (out) dab(c, x, y, 0.35, 0.6, 'rgba(150,196,236,0.9)')
      else flake(x, y, 0.9, k * 4 + i, 'rgba(255,255,255,0.95)')
      c.restore()
    }
    c.restore()
  },
  // Karatepe Aslanı: Karatepe-Aslantaş'ın kapısındaki bazalt aslan canlanmış; koyu bazalt gövde, oyma yele halkaları, açık
  // kakma iri gözler, açık ağzından dil sarkar (kabartmadaki gibi), böğründe Hitit yazısı işaretleri, sırtında yosun. Toslarken
  // başını indirip dörtnala koşar, sıçramadan önce çöker, atışta başının üstünde bazalt taşı titrer; yorulunca yere yatar
  osmaniye: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const crouch = b.state === 'warn' && !toss && !air
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const lie = out || mood === 'sleep'
    const STONE = out ? '#86828e' : '#6e6a78'
    const STONE_D = out ? '#6e6a78' : '#575362'
    const FACE = out ? '#928e9a' : '#827e8e'
    const STONE_SH = '#26222e'
    const STONE_L = 'rgba(226,216,226,0.7)'
    const RIM = 'rgba(255,222,180,0.6)'
    const MOSS = 'rgba(150,170,90,0.6)'
    const PAW = '#4a4652'
    const leg = (x0: number, y0: number, a1: number, a2: number, col: string) => {
      const kx = x0 + Math.sin(a1) * 4
      const ky = y0 + Math.cos(a1) * 4
      const fx = kx + Math.sin(a2) * 3.6
      const fy = ky + Math.cos(a2) * 3.6
      stroke(c, [x0, y0, kx, ky], 3.4, col)
      stroke(c, [kx, ky, fx, fy], 2.7, col)
      fine(() => ell(c, fx + 0.9, fy - 0.7, 2, 1.1, PAW, STONE_SH))
    }
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 12.4, 1.4, 'rgba(30,24,36,0.28)')
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, -10 - k * 8, -1.4 - k * 2, 1.6 + k * 2, 1.2 + k * 1.4, '#e0cca8')
        c.restore()
      }
    const p = t * 13
    const walk = !air && !rush && !lie && !crouch && !toss ? Math.sin(t * 4.5) * 0.22 : 0
    let L: [number, number][]
    if (air) L = [[-1, 1.3], [1.1, -0.9], [-0.8, 1.4], [1.3, -0.7]]
    else if (lie) L = [[-1.45, 1.55], [1.45, 0.1], [-1.45, 1.55], [1.45, 0.1]]
    else if (crouch) L = [[-0.8, 1], [0.8, -0.6], [-0.7, 1.05], [0.85, -0.55]]
    else if (rush) L = [[Math.sin(p + 1) * 0.7, Math.sin(p + 0.4) * 0.5 - 0.2], [Math.sin(p + 2.4) * 0.7, Math.sin(p + 1.8) * 0.6 - 0.3], [Math.sin(p) * 0.7, Math.sin(p - 0.6) * 0.5 - 0.2], [Math.sin(p + 3.4) * 0.7, Math.sin(p + 2.8) * 0.6 - 0.3]]
    else L = [[-0.08 - walk, 0], [0.08 + walk, 0], [0.06 + walk, 0], [-0.06 - walk, 0]]
    const drop = lie ? 5.6 : crouch ? 2.2 : 0
    const breath = out ? Math.sin(t * 9) * 0.4 : mood === 'sleep' ? Math.sin(t * 1.8) * 0.3 : 0
    const hipY = -8 + drop
    // kuyruk: kıvrık, ucunda püskül
    const tw = Math.sin(t * (mad(mood) ? 9 : 2.4)) * 1.2
    stroke(c, [-9.6, -13 + drop, -12.6, -14 + drop, -14, -17.4 + drop + tw * 0.4, -12.6 + tw * 0.3, -19.6 + drop], 1, STONE_D)
    fine(() => ell(c, -12.4 + tw * 0.3, -20.4 + drop, 1.4, 1.8, STONE_D, STONE_SH, 0.4))
    // uzak bacaklar
    leg(-6.8, hipY, L[0][0], L[0][1], STONE_D)
    leg(4.6, hipY, L[1][0], L[1][1], STONE_D)
    // gövde
    const by = -11.8 + drop
    const body = () => c.ellipse(-1.8, by, 9.4, 4.8 + breath, rush ? 0.08 : 0, 0, Math.PI * 2)
    blob(c, body, STONE, shade(STONE_SH))
    c.save()
    c.beginPath()
    body()
    c.clip()
    // kabartma: böğürde Hitit (Luvi) yazısı işaretleri, karın gölgesi, sırtta ılık ışık ve yosun
    stroke(c, [-8.4, by + 0.6, -7.6, by - 1.2, -6.6, by + 0.4], 0.4, STONE_L, false)
    stroke(c, [-8.6, by + 2.2, -6.4, by + 2.2], 0.4, STONE_L, false)
    stroke(c, [3, by - 1.4, 3, by + 1.6, 4.6, by + 1.6], 0.4, STONE_L, false)
    dab(c, -2, by + 4.6, 9, 1.8, 'rgba(30,26,40,0.3)')
    dab(c, -1.8 - LIT * 2.2, by - 4, 5, 1.4, 'rgba(255,228,190,0.22)')
    dab(c, -6, by - 3.2, 2, 0.9, MOSS)
    // bazaltın gözenekleri ve keski izleri
    for (const [x, y] of [[-4.4, by - 0.6], [-1.6, by + 1.8], [0.6, by - 2.2], [5.6, by + 0.4], [-2.8, by - 2.6]] as const) dab(c, x, y, 0.4, 0.3, 'rgba(30,26,40,0.4)')
    hair(c, [-3.6, by + 0.8, -0.6, by + 0.2], 0.3, 'rgba(30,26,40,0.3)')
    c.restore()
    c.save()
    c.strokeStyle = RIM
    c.lineWidth = 0.55
    c.beginPath()
    c.ellipse(-1.8, by, 8.8, 4.2 + breath, 0, Math.PI * (LIT > 0 ? 1.05 : 1.4), Math.PI * (LIT > 0 ? 1.6 : 1.95))
    c.stroke()
    c.restore()
    // yakın bacaklar
    leg(-5.2, hipY + 0.3, L[2][0], L[2][1], STONE)
    leg(5.8, hipY + 0.4, L[3][0], L[3][1], STONE)
    // baş: toslarken iner, atışta kalkar, yatınca yere konur
    const hx = lie ? 10.2 : rush ? 11.2 : 9.4
    const hy = lie ? -7.8 : rush ? -11.4 : toss ? -18.4 : -16.4 + drop
    const ha = rush ? 0.32 : lie ? 0.12 : toss ? -0.18 : 0
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    c.scale(1.1, 1.1)
    // yele: kabartmadaki gibi iri dilimli oyma yaka; dilimler arasında oluk, sol üst dilimlerde ılık ışık
    const M = 9
    const R = 6.4
    const at = (a: number, r: number): [number, number] => [-1.6 + Math.cos(a) * r, 0.6 + Math.sin(a) * r * 1.04]
    blob(
      c,
      () => {
        for (let i = 0; i <= M; i++) {
          const v = at(((i + 0.5) / M) * Math.PI * 2, R * 0.84)
          if (i === 0) c.moveTo(v[0], v[1])
          else {
            const tip = at((i / M) * Math.PI * 2, R * 1.12)
            c.quadraticCurveTo(tip[0], tip[1], v[0], v[1])
          }
        }
      },
      STONE_D,
      shade(STONE_SH),
    )
    for (let i = 0; i < M; i++) {
      const a = ((i + 0.5) / M) * Math.PI * 2
      const [x0, y0] = at(a, R * 0.45)
      const [x1, y1] = at(a, R * 0.84)
      stroke(c, [x0, y0, x1, y1], 0.4, 'rgba(30,26,36,0.55)', false)
      if (LIT > 0 ? a > Math.PI * 0.95 && a < Math.PI * 1.7 : a > Math.PI * 1.2 && a < Math.PI * 1.95) {
        const [lx, ly] = at(a + Math.PI / M, R * 0.86)
        dab(c, lx, ly, 1.2, 0.7, 'rgba(255,230,196,0.32)')
      }
    }
    // kulaklar
    for (const x of [-2.4, 1.6]) fine(() => ell(c, x, -5, 1.3, 1.2, FACE, STONE_SH))
    // yüz bloğu: kare ve yuvarlatılmış, kabartma gibi; yeleden açık
    blob(c, () => c.roundRect(-2.6, -4.6, 7.8, 8.2, 2.6), FACE, shade(STONE_SH))
    dab(c, 1.3 - LIT * 1.9, -3.4, 2.2, 0.8, 'rgba(255,232,200,0.3)')
    // burun sırtı ve namlu
    fine(() => ell(c, 4.6, 0.9, 2.6, 2, '#9894a2', STONE_SH))
    dab(c, 5.9, -0.2, 0.9, 0.6, '#2a2630')
    stroke(c, [1.6, -3.8, 3.6, -2, 5.4, -0.6], 0.4, STONE_L, false)
    // kabartmanın ağzı: dişler ve aşağı sarkan dil
    const open = mood === 'calm' || mood === 'sleep' ? 0.6 : 1
    fine(() => blob(c, () => c.roundRect(2.6, 2.6, 4.4, 1.6 + open * 1.2, 0.8), '#2e1c26'))
    for (const x of [3.2, 6.4]) poly(c, [x - 0.4, 2.6, x + 0.4, 2.6, x, 3.8], '#e8e0d4')
    if (mood !== 'sleep') {
      const lick = mood === 'dizzy' ? 1.6 + Math.sin(t * 11) * 0.4 : 0
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(4, 3.4)
            c.lineTo(4.1, 5.2 + open + lick)
            c.quadraticCurveTo(4.9, 6.2 + open + lick, 5.7, 5.2 + open + lick)
            c.lineTo(5.8, 3.4)
          },
          out ? TONGUE : '#c86a6e',
        ),
      )
    }
    for (const x of [-0.6, 5.6]) dab(c, x, 0.8, 1.1, 0.6, BLUSH)
    // oyma kaş sırtı: göze inmez
    if (!mad(mood)) stroke(c, [-1.2, -3.2, 0.8, -3.8, 2.8, -3.4], 0.5, STONE_L, false)
    eye(c, 1.2, -1.1, mood === 'dizzy' ? 2.4 : 2.2, mood, t, '#e0d8e4')
    aura(c, mood, t, -2.2, -4.4, 6.6, 0.4)
    c.restore()
    // atış: başının üstünde bazalt taşı
    if (toss) {
      const rx = hx - 1 + Math.sin(t * 30) * 0.4
      const ry = hy - 9.6
      blob(
        c,
        () => {
          c.moveTo(rx - 3.4, ry + 1.4)
          c.lineTo(rx - 2.6, ry - 1.8)
          c.lineTo(rx + 0.4, ry - 2.8)
          c.lineTo(rx + 3.2, ry - 1.4)
          c.lineTo(rx + 3.4, ry + 1.6)
          c.lineTo(rx + 0.6, ry + 2.8)
          c.lineTo(rx - 2, ry + 2.6)
        },
        '#4e4a56',
        shade(STONE_SH),
      )
      for (const [x, y] of [[-1, -0.6], [1.2, 0.8], [0.2, 1.8]] as const) dab(c, rx + x, ry + y, 0.35, 0.3, 'rgba(20,16,24,0.6)')
      dab(c, rx - LIT * 1, ry - 1.6, 1.4, 0.5, 'rgba(255,230,200,0.5)')
    }
    c.restore()
  },
  // Efteni Turnası: Efteni Gölü kuş cennetinde konaklayan dev boz turna; kül grisi gövde, uzun kara boyun, gözün ardından
  // enseye inen beyaz şerit, tepede kırmızı takke, kuyrukta sarkık kara "yelpaze" tüyleri, uzun kara bacaklar. Sıçramadan önce
  // çöküp kanatlarını kaldırır, havada parmaklı kanatlarını açar, dalarken kanatlarını geriye yapıştırıp gagasıyla iner; atışta
  // gagasında Düzce fındığı tutar. Yorulunca kanatları yere sarkar, uykuda tek ayak üstünde başını omzuna gömer
  duzce: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const plunge = b.move === 'dive' && b.state === 'attack'
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const crouch = b.state === 'warn' && !toss && !air
    const spread = air && !plunge && !out
    const GREY = out ? '#b8bec4' : '#aab4be'
    const GREY_D = '#8a94a2'
    const SH = '#464a66'
    const DARK = '#363840'
    const WHITE = '#f6f4ee'
    const CROWN = '#e2423e'
    const LEG = '#4e4852'
    const BEAK = '#d8c896'
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 10.4, 1.3, 'rgba(30,30,56,0.24)')
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, -8 - k * 8, -1.2 - k * 2, 1.4 + k * 2, 1 + k * 1.2, '#e8f0e0')
        c.restore()
      }
    if (plunge) {
      c.translate(0, -12)
      c.rotate(0.62)
      c.translate(0, 12)
    }
    const drop = out ? 3.6 : crouch ? 2.8 : 0
    const hipY = -9.6 + drop
    const by = -13.6 + drop
    const walking = !air && !crouch && !out && !nap && !toss
    const ph = t * (rush ? 13 : 5)
    // uzun kara bacaklar: diz (aslında topuk) geriye kırılır; havada geriye uzanır
    const leg = (x0: number, s: number, col: string, tuck: boolean) => {
      if (air || plunge) {
        stroke(c, [x0, hipY, x0 - 5.4, hipY + 2.4, x0 - 11.4, hipY + 3.2], 0.95, col)
        return
      }
      if (tuck) {
        stroke(c, [x0, hipY, x0 - 1.8, hipY + 2.8, x0 + 0.8, hipY + 3.6], 0.95, col)
        return
      }
      const fx = x0 + s * 3
      const fy = -0.5 - Math.max(0, s) * 2.2
      const kx = (x0 + fx) / 2 - 1.4 - (crouch || out ? 1.8 : 0)
      const ky = (hipY + fy) / 2
      stroke(c, [x0, hipY, kx, ky, fx, fy], 0.95, col)
      stroke(c, [fx - 1.5, fy + 0.4, fx, fy, fx + 2.4, fy + 0.4], 0.6, col)
    }
    leg(-0.4, walking ? Math.sin(ph + Math.PI) * 0.8 : rush ? -0.6 : 0, '#3c3840', nap)
    // açık kanat: omuzdan yukarı, ucu kara parmaklı; k: açı (0 dik, eksi geriye)
    const wing = (ang: number, len: number, col: string) => {
      c.save()
      c.translate(1.4, by - 2.4)
      c.rotate(ang)
      blob(
        c,
        () => {
          c.moveTo(1.6, 0.6)
          c.quadraticCurveTo(2.6, -len * 0.55, 1, -len)
          c.lineTo(-0.6, -len * 0.92)
          c.lineTo(-1.4, -len * 0.97)
          c.lineTo(-2.2, -len * 0.84)
          c.lineTo(-3.2, -len * 0.86)
          c.lineTo(-3.8, -len * 0.7)
          c.quadraticCurveTo(-5, -len * 0.35, -3, 1)
        },
        col,
        shade(SH),
      )
      fine(() => poly(c, [1.5, -len * 0.74, 1, -len, -0.6, -len * 0.92, -1.4, -len * 0.97, -2.2, -len * 0.84, -3.2, -len * 0.86, -3.8, -len * 0.7, -1.2, -len * 0.66], DARK))
      for (const j of [0.3, 0.48]) stroke(c, [1.4, -len * j, -3.6, -len * (j + 0.06)], 0.35, 'rgba(70,74,100,0.5)', false)
      dab(c, 0.6, -len * 0.4, 0.9, len * 0.2, 'rgba(255,246,226,0.32)')
      c.restore()
    }
    const flap = spread ? Math.sin(t * 8) : crouch ? Math.sin(t * 30) * 0.12 : 0
    if (spread) wing(-0.75 + flap * 0.3, 14, GREY_D)
    else if (crouch) wing(-1.2 + flap, 10, GREY_D)
    // kuyruk yelpazesi: sarkık, kıvrık kara-gri tüyler (gövdenin ardında)
    const tw = Math.sin(t * 2.2) * 0.4
    for (const [dx, dy, col] of [[0, 0, GREY_D], [-1.2, 1.6, DARK], [0.6, 2.8, '#4a4c56']] as const)
      blob(
        c,
        () => {
          c.moveTo(-5 + dx, by - 2.6 + dy)
          c.quadraticCurveTo(-11 + dx, by - 3.4 + dy + tw, -13.4 + dx, by + 1.4 + dy + tw)
          c.quadraticCurveTo(-12.2 + dx, by + 3.4 + dy, -10.6 + dx, by + 2.2 + dy + tw)
          c.quadraticCurveTo(-8.6 + dx, by + 1 + dy, -5 + dx, by + 1.4 + dy)
        },
        col,
        shade(SH),
      )
    // gövde
    const body = () => c.ellipse(-1, by, 8.2, 4.8, -0.14, 0, Math.PI * 2)
    blob(c, body, GREY, shade(SH))
    c.save()
    c.beginPath()
    body()
    c.clip()
    dab(c, -1 - LIT * 1.6, by - 3.8, 5.6, 1.6, 'rgba(255,244,226,0.42)')
    dab(c, 0, by + 4, 8, 2, 'rgba(60,62,100,0.26)')
    // göğüs ve karında yumuşak tüy sıraları
    for (const [x, y] of [[3.6, by - 0.4], [5, by + 1.4], [2, by + 2.2], [-1.4, by + 2.8], [-4.6, by + 2.6]] as const) hair(c, [x - 0.9, y - 0.3, x, y + 0.4, x + 0.9, y - 0.3], 0.3, 'rgba(90,96,120,0.4)')
    c.restore()
    // kapalı kanat: sırtta, ucu kara; yorgunken yere sarkar
    if (!spread && !crouch) {
      const sag = out ? 6.4 : plunge ? -1.4 : 0
      blob(
        c,
        () => {
          c.moveTo(4.4, by - 2.8)
          c.quadraticCurveTo(-2, by - 5.6, -10.6, by - 1.4 + sag)
          c.lineTo(-11.6, by + 0.8 + sag)
          c.quadraticCurveTo(-4, by + 2.8 + sag * 0.4, 3.4, by + 1.2)
        },
        '#b4bcc6',
        shade(SH),
      )
      fine(() => poly(c, [-6.6, by - 2.6 + sag * 0.7, -10.6, by - 1.4 + sag, -11.6, by + 0.8 + sag, -7.4, by + 1.4 + sag * 0.7], DARK))
      for (const j of [0, 1, 2]) stroke(c, [-4.6 + j * 2.6, by - 3.2 + j * 0.3 + sag * (0.5 - j * 0.15), -3.6 + j * 2.6, by + 0.6], 0.4, 'rgba(90,96,120,0.6)', false)
      if (out)
        for (let i = 0; i < 2; i++) {
          const d = frac(t * 0.9 + i * 0.5)
          c.save()
          c.globalAlpha *= 1 - d
          dab(c, -10 + i * 2, by + 2 + sag + d * 3, 0.7, 0.35, '#c8ccd2')
          c.restore()
        }
    }
    c.save()
    c.strokeStyle = 'rgba(255,236,206,0.6)'
    c.lineWidth = 0.5
    c.beginPath()
    c.ellipse(-1, by, 7.6, 4.2, -0.14, Math.PI * (LIT > 0 ? 1.08 : 1.45), Math.PI * (LIT > 0 ? 1.55 : 1.92))
    c.stroke()
    c.restore()
    leg(1.6, walking ? Math.sin(ph) * 0.8 : rush ? 0.6 : 0, LEG, false)
    if (spread) wing(-0.35 + flap * 0.36, 15, GREY)
    // boyun ve baş
    let hx = 7.6
    let hy = -25.4 + drop * 0.4
    let ha = 0
    if (rush || plunge) [hx, hy, ha] = [13.2, -16.6, 0.22]
    else if (crouch) [hx, hy, ha] = [8.6, -21.4, 0.08]
    else if (toss) [hx, hy, ha] = [6.6, -27.4, -0.38]
    else if (out) [hx, hy, ha] = [10.6, -10.8 + Math.sin(t * 3) * 0.4, 0.5]
    else if (nap) [hx, hy, ha] = [2.6, by - 5.4, 0.42]
    else if (air) [hx, hy, ha] = [12, -19.6, 0.06]
    if (walking) hx += Math.sin(ph * 2) * 0.7
    const nx = 5.2
    const ny = by - 2.2
    const mx = (nx + hx) / 2 - (nap ? 0 : 1.8)
    const my = (ny + hy) / 2
    stroke(c, [nx, ny, mx, my], 3.4, GREY)
    stroke(c, [mx, my, hx - 0.8, hy + 1], 2.6, DARK)
    stroke(c, [mx - 0.7, my - 0.2, hx - 2.2, hy + 0.6], 0.8, WHITE, false)
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    // baş ve gaga iri çizilir: göz telefonda okunur
    c.scale(1.34, 1.34)
    // gaga: uzun, sivri; öfkede ve yorgunken açılır
    const open = mad(mood) ? 1.3 : mood === 'dizzy' ? 1 : 0
    fine(() => {
      if (open > 0) poly(c, [2, 0, 8.4, 0.4 + open * 0.6, 2, 0.8 + open], GOB)
      poly(c, [2, 0.4 + open * 0.4, 8.8, 0.8 + open, 2.2, 1.4 + open], '#c0ae7a')
      poly(c, [1.8, -1.2, 9.8, 0.1, 2, 0.6], BEAK)
      if (mood === 'dizzy') stroke(c, [4, 1.6, 4.4, 3.6 + Math.sin(t * 11) * 0.5], 0.9, TONGUE)
      if (toss) {
        ell(c, 9.8, 0.4, 1.5, 1.3, '#a8683a', '#5e3418')
        dab(c, 10.1, -0.6, 1.2, 0.5, '#d8b07a')
        dab(c, 9.3, 0, 0.4, 0.3, 'rgba(255,236,200,0.8)')
      }
    })
    stroke(c, [2.6, -0.8, 8.6, -0.1], 0.3, 'rgba(255,248,220,0.7)', false)
    ell(c, 0, 0, 3.2, 2.8, DARK, SH)
    // gözün ardından enseye inen beyaz şerit, tepede kırmızı takke
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(0.4, 0.4)
          c.quadraticCurveTo(-1.4, -0.6, -3.1, 0.1)
          c.quadraticCurveTo(-3.4, 2.2, -1.8, 2.7)
          c.quadraticCurveTo(-0.6, 1.8, 0.4, 0.4)
        },
        WHITE,
      ),
    )
    dab(c, -0.6, -2.2, 1.9, 0.9, CROWN)
    dab(c, -0.6 - LIT * 0.5, -2.5, 0.7, 0.3, 'rgba(255,200,180,0.7)')
    dab(c, -LIT * 1.2, -1.4, 1.2, 0.5, 'rgba(255,240,220,0.18)')
    dab(c, 1.4, 1.6, 0.9, 0.5, BLUSH)
    eye(c, 0.9, -0.4, mood === 'dizzy' ? 1.75 : 1.6, mood, t, '#d8dce6')
    aura(c, mood, t, -2.6, -2.8, 9.8, -0.6)
    c.restore()
    c.restore()
  },
  // Bozkır Hortumu: Kırşehir bozkırında bozlak sesiyle dönen toz hortumu; dipte ince, tepede geniş ağızlı huni, kuşak kuşak
  // dönen toz bantları, içinde savrulan çakıl, saman ve yuvarlanan çalı. Toz kolunda bir bağlama tutar, çevresinde notalar
  // döner. Toslarken tepesi öne yatar, dalarken burnunu yere çevirir, atışta toz kolunu kaldırıp toz topu yoğurur; yorulunca
  // yavaşlar, tozu dibine çöker, bağlaması yere düşer
  kirsehir: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const plunge = b.move === 'dive' && b.state === 'attack'
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const crouch = b.state === 'warn' && !toss && !air
    const DUST = out ? '#d2bc94' : '#e0bc7c'
    const DUST_D = '#b48a52'
    const SH = '#704a36'
    const spin = nap ? 0.5 : out ? 1.3 : mad(mood) ? 9 : 4
    const ph = t * spin
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) {
      dab(c, 0, 0, 9.6, 1.4, 'rgba(80,50,30,0.26)')
      // dipte savrulan toz
      for (let i = 0; i < 4; i++) {
        const a = ph * 0.7 + i * 1.6
        c.save()
        c.globalAlpha *= 0.55
        dab(c, Math.cos(a) * 6.4 - (rush ? 3 : 0), -0.8 + Math.sin(a) * 0.8, 1.6, 0.9, DUST)
        c.restore()
      }
    }
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.4 + i / 3)
        c.save()
        c.globalAlpha *= 0.6 * (1 - k)
        dab(c, -9 - k * 9, -6 - i * 5 - k * 2, 2 + k * 2, 1.2 + k, DUST)
        c.restore()
      }
    if (plunge) {
      c.translate(0, -12)
      c.rotate(0.9)
      c.translate(0, 12)
    }
    // yorgunken dibe çöken toz yığını
    if (out || nap) poly(c, [-9.4, 0, -5, -2.6, 0, -3.4, 5.4, -2.4, 9.6, 0], DUST_D, SH)
    const N = 10
    const squash = crouch ? 0.84 : out ? 0.78 : nap ? 0.86 : 1
    const H = 23 * squash
    const lean = rush ? 0.7 : air && !plunge ? 0.18 : 0
    const ring = (i: number): [number, number, number] => {
      const k = i / N
      const y = -0.8 - (out || nap ? 2.2 : 0) - k * H
      const rx = 1.7 + Math.pow(k, 1.25) * (out ? 9 : 10.4) + (crouch ? k * 1.6 : 0)
      const cx = Math.sin(t * (spin * 0.3 + 0.8) + k * 3.2) * (0.5 + k * 1.3) * (out ? 0.5 : 1) + lean * k * 8 + (out ? k * k * 3 : 0)
      return [cx, y, rx]
    }
    const R: [number, number, number][] = []
    for (let i = 0; i <= N; i++) R.push(ring(i))
    const [tx, ty, trx] = R[N]
    const tRy = trx * 0.26
    // yüz huninin geniş yerinde: iri göz sığar (telefonda okunur)
    const fk = 0.7
    const [fcx, fcy] = ring(fk * N)
    // savrulanlar: dönerken arkadan öne geçer; k: yükseklik, j: tür
    const debris = (front: boolean) => {
      for (let j = 0; j < 5; j++) {
        const a = ph * 0.8 + j * 1.26
        if (Math.sin(a) > 0 !== front) continue
        const [cx, y, rx] = ring((0.25 + j * 0.15) * N)
        const x = cx + Math.cos(a) * (rx + 1.4)
        const yy = y + Math.sin(a) * rx * 0.24
        c.save()
        c.translate(x, yy)
        c.rotate(a * 2)
        if (j === 1) {
          // yuvarlanan çalı
          fine(() => ell(c, 0, 0, 1.7, 1.6, '#9a7444', '#5e4026'))
          stroke(c, [-1.2, -0.6, 1, 0.8, -0.4, 1.2, 0.6, -1.2], 0.3, 'rgba(70,46,26,0.7)', false)
        } else if (j === 3) stroke(c, [-1.6, 0, 1.6, 0.3], 0.45, '#f0d890', false)
        else fine(() => ell(c, 0, 0, 0.8, 0.65, '#9a8a78', '#5a4a40'))
        c.restore()
      }
    }
    debris(false)
    // huni gövde
    const funnel = () => {
      c.moveTo(R[0][0] - R[0][2], R[0][1])
      for (let i = 1; i <= N; i++) c.lineTo(R[i][0] - R[i][2], R[i][1])
      c.ellipse(tx, ty, trx, tRy, 0, Math.PI, Math.PI * 2)
      for (let i = N; i >= 0; i--) c.lineTo(R[i][0] + R[i][2], R[i][1])
    }
    blob(c, funnel, DUST, shade(SH))
    c.save()
    c.beginPath()
    funnel()
    c.closePath()
    c.clip()
    // sol ılık, sağ serin; dönen bantlar ve açık toz çizgileri
    dab(c, tx - LIT * trx * 0.55, ty + 6, trx * 0.4, 10, 'rgba(255,240,206,0.3)')
    dab(c, tx + LIT * trx * 0.8, ty + 9, trx * 0.45, 14, 'rgba(110,70,60,0.22)')
    c.lineCap = 'round'
    for (let i = 1; i < N; i++) {
      const [cx, y, rx] = R[i]
      c.strokeStyle = 'rgba(150,104,60,0.42)'
      c.lineWidth = 0.55
      c.beginPath()
      c.ellipse(cx, y, rx, rx * 0.24, 0, 0.1, Math.PI - 0.1)
      c.stroke()
      const a0 = frac((ph + i * 1.3) / (Math.PI * 2)) * Math.PI * 2
      c.strokeStyle = 'rgba(255,240,200,0.7)'
      c.lineWidth = 0.45
      c.beginPath()
      c.ellipse(cx, y - 0.4, rx * 0.92, rx * 0.22, 0, a0, a0 + 1)
      c.stroke()
    }
    c.restore()
    // tepede kabaran toz tacı: ağzın çevresinde dönen bulutçuklar (arkadakiler koyu, öndekiler ılık)
    for (const front of [false, true])
      for (let i = 0; i < 9; i++) {
        const a = ph * 0.5 + (i / 9) * Math.PI * 2
        if (Math.sin(a) > 0 !== front) continue
        const r = 1.5 + 0.4 * Math.sin(i * 2.3 + t * 2)
        const x = tx + Math.cos(a) * trx * 0.95
        const y = ty + Math.sin(a) * tRy - (front ? 0 : 0.6)
        dab(c, x, y, r, r * 0.7, front ? 'rgba(236,206,150,0.85)' : 'rgba(160,120,70,0.55)')
        if (front) dab(c, x - LIT * r * 0.3, y - r * 0.3, r * 0.5, r * 0.25, 'rgba(255,244,214,0.55)')
      }
    // kenarlardan kopan toz telleri
    for (let i = 0; i < 4; i++) {
      const k = frac(t * (spin * 0.12 + 0.3) + i / 4)
      const [cx, y, rx] = ring((0.3 + i * 0.17) * N)
      const s = i % 2 ? 1 : -1
      c.save()
      c.globalAlpha *= 0.7 * (1 - k)
      stroke(c, [cx + s * (rx + 0.4), y, cx + s * (rx + 2 + k * 4), y - 1 - k * 2], 0.5, DUST_D, false)
      c.restore()
    }
    // yüz
    for (const x of [-3.6, 7]) dab(c, fcx + x, fcy + 2.8, 1.4, 0.8, BLUSH)
    const er = mood === 'dizzy' ? 2.6 : 2.35
    eye(c, fcx - 1, fcy - 0.4, er, mood, t, '#6a4a30')
    eye(c, fcx + 4.6, fcy - 0.4, er, mood, t, '#6a4a30')
    mouth(c, fcx + 1.8, fcy + 4.3, 1.5, mood, t, '#6a4a30')
    aura(c, mood, t, fcx - 5, fcy - 3.8, fcx + 7.6, fcy + 1.6)
    debris(true)
    // toz kolu: önde bağlama tutar; atışta havaya kalkıp toz topu yoğurur
    const [ax, ay, arx] = ring(0.38 * N)
    const hx = toss ? fcx + 9 : out || nap ? 9.6 : ax + arx + 4.6
    const hy = toss ? fcy - 9 : out || nap ? -2 : ay - 1.4 + Math.sin(t * 3) * 0.6
    if (!out && !nap) stroke(c, [ax + arx - 1, ay + 1, (ax + arx + hx) / 2, (ay + hy) / 2 + 1.6, hx, hy], 1.4, DUST)
    if (toss) {
      const r = 3 + Math.sin(t * 30) * 0.2
      puff(c, hx, hy - 2.4, r, r * 0.9, 7, 1.4, DUST, SH)
      stroke(c, [hx - 1.6, hy - 2.6, hx, hy - 3.6, hx + 1.4, hy - 2], 0.4, 'rgba(255,240,200,0.8)', false)
    } else {
      // bağlama: armut gövde, uzun sap, burgu kutusu
      c.save()
      c.translate(hx, hy)
      c.rotate(out || nap ? -0.12 : -0.85 + Math.sin(t * 2) * 0.08)
      stroke(c, [1.4, 0, 11, 0], 0.8, '#6a3e1e')
      for (const x of [4, 5.6, 7.2, 8.8]) stroke(c, [x, -0.45, x, 0.45], 0.2, '#e8d0a0', false)
      fine(() => poly(c, [10.6, -0.7, 12.8, -0.9, 12.8, 0.9, 10.6, 0.7], '#5a3418'))
      fine(() => ell(c, -0.8, 0, 3, 2.2, '#b06a30', '#6a3a18'))
      gloss(c, -0.8, 0, -0.9, -0.9, 1.2, 0.4)
      dab(c, -0.4, 0, 0.6, 0.6, '#3a2010')
      stroke(c, [-3.2, 0, 12.4, 0], 0.15, 'rgba(255,248,230,0.85)', false)
      c.restore()
    }
    // bozlak notaları: hortumun çevresinde yükselir
    if (!out && !nap)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * (mad(mood) ? 0.9 : 0.4) + i / 3)
        const a = k * 7 + i * 2
        const x = Math.cos(a) * (6 + k * 6)
        const y = -6 - k * 20
        c.save()
        c.globalAlpha *= Math.min(1, k * 5) * (1 - k)
        dab(c, x, y, 0.9, 0.7, '#5a3a22')
        stroke(c, [x + 0.8, y, x + 0.8, y - 3, x + 2, y - 2.2], 0.35, '#5a3a22', false)
        c.restore()
      }
    c.restore()
  },
  // Murat Kartalı: Murat Nehri boyunca yaylayı kollayan dev bozkır kartalı; koyu kahve gövde, altın ense, iri sarı gaga
  // (ucu koyu kanca), tüylü "şalvar", sarı pençeler, ensesine sıkıştırılmış kırmızı Muş lalesi. Toslarken kanatlarını yere
  // yakın açıp pençesini öne uzatır, havada beş parmaklı geniş kanatlarını açar, dalarken kanatlarını geriye çekip pençeyle iner;
  // atışta kanadını başının üstüne kaldırır, ucunda altın tüy parlar. Yorulunca kanatları yere sarkar, tüyleri kabarır, tüy dökülür
  mus: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const fling = b.move === 'throw' && b.state === 'attack'
    const plunge = b.move === 'dive' && b.state === 'attack'
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const crouch = b.state === 'warn' && !toss && !air
    const spread = (air && !plunge && !out) || rush
    const BROWN = out ? '#86603e' : '#7a5232'
    const BROWN_D = '#5c3c24'
    const WING = '#6a4428'
    const GOLD = '#dcaa52'
    const SH = '#2e1c16'
    const CERE = '#f4c63e'
    const HOOK = '#3e2e26'
    const FOOT = '#f0c040'
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 10.8, 1.4, 'rgba(36,24,30,0.26)')
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, -10 - k * 8, -1.4 - k * 2, 1.6 + k * 2, 1.1 + k * 1.2, '#eef2f6')
        c.restore()
      }
    if (plunge) {
      c.translate(0, -12)
      c.rotate(0.55)
      c.translate(0, 12)
    }
    const drop = out ? 4 : crouch ? 2.4 : nap ? 1.4 : 0
    const lean = rush ? 0.9 : plunge ? 0.5 : 0.22
    const bx = -0.6
    const by = -11.8 + drop
    const walking = !air && !crouch && !out && !nap && !toss && !rush
    const step = walking ? Math.sin(t * 5) : 0
    // geniş kanat: omuzdan yukarı, beş parmaklı uç; ang 0 dik, eksi geriye
    const wing = (ang: number, len: number, col: string) => {
      c.save()
      c.translate(1.6, by - 4.6)
      c.rotate(ang)
      const F = [[-0.4, 1], [-1.8, 1.02], [-3.2, 0.98], [-4.6, 0.9], [-5.8, 0.8]] as const
      blob(
        c,
        () => {
          c.moveTo(2, 1)
          c.quadraticCurveTo(3.4, -len * 0.5, 1.6, -len * 0.82)
          for (const [x, k] of F) {
            c.lineTo(x + 0.7, -len * k)
            c.lineTo(x - 0.2, -len * (k - 0.1))
          }
          c.quadraticCurveTo(-7.4, -len * 0.4, -3.4, 1.6)
        },
        col,
        shade(SH),
      )
      // örtü tüyleri: açık kenarlı pul sıraları, uç tüyler koyu
      for (const j of [0.3, 0.46]) stroke(c, [1.8, -len * j, -1, -len * (j + 0.02), -5.6, -len * (j - 0.06)], 0.4, 'rgba(230,190,130,0.45)', false)
      for (const [x, k] of F) stroke(c, [x + 0.3, -len * (k - 0.05), x + 0.8, -len * 0.62], 0.35, 'rgba(40,24,16,0.5)', false)
      dab(c, 0.8, -len * 0.36, 1.2, len * 0.18, 'rgba(255,230,190,0.28)')
      c.restore()
    }
    const flap = air ? Math.sin(t * 7) : crouch ? Math.sin(t * 30) * 0.1 : 0
    if (spread) wing(rush ? -1.25 : -0.7 + flap * 0.3, rush ? 13 : 15, '#5a3a22')
    else if (toss) wing(-0.5, 12, '#5a3a22')
    // kuyruk: kama, enine koyu bantlı
    const tail = () => {
      c.moveTo(bx - 4, by + 4)
      c.lineTo(bx - 11.6, by + 9.6 - drop * 0.6)
      c.lineTo(bx - 8.6, by + 11.8 - drop * 0.6)
      c.lineTo(bx - 2, by + 6.4)
    }
    blob(c, tail, BROWN_D, shade(SH))
    for (const k of [0.45, 0.75]) stroke(c, [bx - 4 - 7 * k, by + 4 + 5.4 * k, bx - 2 - 6.6 * k, by + 6.4 + 5 * k], 0.5, 'rgba(30,18,12,0.5)', false)
    // uzak bacak
    const legX = (k: number) => bx + k * 2.4 + (rush ? 3 : 0)
    const leg = (k: number, s: number, col: string) => {
      const x0 = legX(k)
      if (air || plunge) {
        const fx = x0 + (plunge ? 5 : -3)
        const fy = by + 9
        stroke(c, [x0, by + 5, fx, fy], 1.3, FOOT)
        for (const a of [-0.6, 0, 0.6]) stroke(c, [fx, fy, fx + Math.cos(a) * 2, fy + Math.sin(a) * 2 + 0.6], 0.5, HOOK)
        return
      }
      const lift = Math.max(0, s) * 1.6
      const fx = x0 + s * 1.4 + (rush ? 2.6 : 0)
      stroke(c, [x0, by + 6, fx, -1.2 - lift], 1.3, col)
      fine(() => ell(c, fx + 0.6, -0.9 - lift, 1.7, 0.8, col))
      for (const dx of [-0.6, 0.8, 2.2]) stroke(c, [fx + dx, -0.6 - lift, fx + dx + 0.5, 0.1 - lift], 0.45, HOOK, false)
    }
    leg(-1, -step, '#d8a830')
    // gövde: dik duran iri yumurta, öne eğik
    const body = () => c.ellipse(bx, by, 6.8, 8.4 + (out ? 0.6 : 0), lean, 0, Math.PI * 2)
    blob(c, body, BROWN, shade(SH))
    c.save()
    c.beginPath()
    body()
    c.clip()
    // göğüs: açık kahve, ok başı gibi tüy benekleri
    dab(c, bx + 3.4, by - 1, 3.4, 6.4, 'rgba(200,150,96,0.42)')
    for (const [x, y] of [[3, -3], [4.6, 0], [2.6, 1.4], [4, 3.4], [2.4, 4.6]] as const)
      stroke(c, [bx + x - 0.7, by + y - 0.5, bx + x, by + y + 0.4, bx + x + 0.7, by + y - 0.5], 0.35, 'rgba(60,36,20,0.6)', false)
    dab(c, bx - 2.4, by - 6, 4, 1.8, 'rgba(255,226,180,0.3)')
    dab(c, bx + 1, by + 7.6, 7, 2, 'rgba(40,24,40,0.3)')
    c.restore()
    // tüylü şalvar
    if (!air && !plunge) puff(c, bx + 1.2 + (rush ? 2 : 0), by + 6, 3.2, 1.8, 7, 1.3, BROWN_D, SH)
    // kapalı kanat; yorgunken yere sarkar ve tüy döker
    if (!spread && !toss) {
      const sag = out ? 4.6 : 0
      const hold = crouch ? -1.4 + flap * 4 : 0
      blob(
        c,
        () => {
          c.moveTo(bx + 4, by - 6)
          c.quadraticCurveTo(bx - 4.6, by - 7 + hold, bx - 7.4, by + 2 + hold)
          c.lineTo(bx - 10.4, by + 8.4 + sag)
          c.lineTo(bx - 8, by + 8 + sag)
          c.lineTo(bx - 7.4, by + 9.8 + sag)
          c.quadraticCurveTo(bx - 1, by + 6, bx + 3.4, by - 1)
        },
        WING,
        shade(SH),
      )
      for (const j of [0, 1, 2]) {
        const y = by - 4 + j * 2.6
        stroke(c, [bx + 2.6 - j, y, bx - 1 - j, y + 0.8, bx - 4.6 - j, y + 0.2], 0.4, 'rgba(226,186,130,0.5)', false)
      }
      fine(() => poly(c, [bx - 8, by + 4 + sag * 0.5, bx - 10.4, by + 8.4 + sag, bx - 8, by + 8 + sag, bx - 7.4, by + 9.8 + sag, bx - 5.4, by + 6.6 + sag * 0.5], '#3e2818'))
      if (out) {
        const d = frac(t * 0.7)
        c.save()
        c.globalAlpha *= 1 - d
        c.translate(bx - 11 - d * 2, by + 2 + d * 8)
        c.rotate(Math.sin(t * 4) * 0.6)
        fine(() => ell(c, 0, 0, 0.6, 1.8, '#8a6440'))
        c.restore()
      }
    }
    leg(1, step, FOOT)
    if (spread) wing(rush ? -0.95 : -0.3 + flap * 0.36, rush ? 14 : 16, WING)
    // baş
    let hx = 5.2
    let hy = -21.8 + drop
    let ha = 0
    if (rush) [hx, hy, ha] = [11, -15.4, 0.2]
    else if (plunge) [hx, hy, ha] = [8, -19.4, 0.3]
    else if (out) [hx, hy, ha] = [6.6, -13.6 + Math.sin(t * 3) * 0.4, 0.42]
    else if (nap) [hx, hy, ha] = [2.6, -18.4, 0.6]
    else if (crouch) [hx, hy, ha] = [6.4, -19, 0.12]
    else if (toss) [hx, hy, ha] = [4.2, -22.6, -0.2]
    if (walking) hy += Math.abs(step) * -0.5
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    // baş iri çizilir: göz telefonda okunur
    c.scale(1.24, 1.24)
    // ensede savrulan sivri tüyler + sıkıştırılmış lale
    const ruff = mad(mood) ? 1 : out ? 0.6 : 0
    poly(c, [-2.6, -2, -6 - ruff, -1.4, -3.6, 0, -6.4 - ruff, 1.2, -3.4, 1.8, -5.2 - ruff, 3.4, -1.6, 3], GOLD, '#8a5a24')
    stroke(c, [-3.6, -2.6, -5.4, -5.4], 0.4, '#4a7a2a', false)
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(-6.6, -5.4)
          c.lineTo(-6.4, -7.6)
          c.lineTo(-5.6, -6.4)
          c.lineTo(-5, -7.8)
          c.lineTo(-4.4, -6.4)
          c.lineTo(-3.8, -7.4)
          c.quadraticCurveTo(-3.6, -4.8, -5.2, -4.8)
          c.quadraticCurveTo(-6.6, -4.8, -6.6, -5.4)
        },
        '#e0303a',
      ),
    )
    dab(c, -5.6, -6.4, 0.4, 0.6, 'rgba(255,200,180,0.7)')
    // kafa
    ell(c, 0, 0, 3.8, 3.4, GOLD, '#8a5a24')
    gloss(c, 0, 0, -1.4, -2, 1.5, 0.4)
    for (const [x, y] of [[-2.6, 0.2], [-1.8, 1.8], [-0.2, 2.6]] as const) hair(c, [x - 0.6, y - 0.3, x, y + 0.3, x + 0.6, y - 0.2], 0.3, 'rgba(138,90,36,0.6)')
    // gaga: sarı ağız derisi, kalın üst çene kancalı; öfkede açılır
    const open = mad(mood) ? 1.2 : mood === 'dizzy' ? 0.9 : 0
    fine(() => {
      if (open > 0) poly(c, [2.4, 0.6, 6, 1.4 + open, 2.6, 1.8 + open], GOB)
      poly(c, [2.4, 1.2 + open * 0.6, 5.6, 1.6 + open, 2.8, 2.4 + open], '#e8b030')
      if (mood === 'dizzy') stroke(c, [3.6, 2, 3.8, 4 + Math.sin(t * 11) * 0.5], 0.9, TONGUE)
      blob(
        c,
        () => {
          c.moveTo(2, -1.8)
          c.quadraticCurveTo(6, -2.2, 7.4, 0.6)
          c.quadraticCurveTo(7.6, 2.6, 6.4, 3)
          c.quadraticCurveTo(6.6, 1.4, 5.2, 1.2)
          c.lineTo(2.2, 1.4)
        },
        CERE,
      )
      blob(
        c,
        () => {
          c.moveTo(5.6, -1.1)
          c.quadraticCurveTo(7.3, -0.2, 7.4, 0.6)
          c.quadraticCurveTo(7.6, 2.6, 6.4, 3)
          c.quadraticCurveTo(6.6, 1.4, 5.2, 1.2)
        },
        HOOK,
      )
    })
    dab(c, 4, -1.2, 1.2, 0.4, 'rgba(255,250,220,0.7)')
    dab(c, 4.2, -0.2, 0.3, 0.25, '#7a4a18')
    // kaş sırtı: gözün üstünde düz bir çıkıntı, göze inmez
    if (!mad(mood)) stroke(c, [-0.6, -2.6, 1.4, -2.9, 3, -2.4], 0.6, '#b07a34', false)
    dab(c, 1.6, 1.8, 1, 0.55, BLUSH)
    eye(c, 1.1, -0.5, mood === 'dizzy' ? 1.9 : 1.75, mood, t, '#5a3a1e')
    aura(c, mood, t, 2.4, -4.6, 7.8, 0)
    c.restore()
    // atış: kaldırdığı kanadın ucunda parlayan altın tüy
    if (toss || fling) {
      const fx = toss ? 0.6 : 12
      const fy = toss ? by - 18.6 : by - 10
      c.save()
      c.translate(fx + Math.sin(t * 30) * 0.3, fy)
      c.rotate(toss ? -0.3 : 1)
      dab(c, 0, 0, 3.2, 3.2, 'rgba(255,220,120,0.25)')
      fine(() => ell(c, 0, 0, 1.2, 3.4, '#8a5a30', SH))
      stroke(c, [0, 3.6, 0, -3], 0.3, '#f8d880', false)
      dab(c, -0.3, -2, 0.6, 1.2, 'rgba(255,220,120,0.8)')
      c.restore()
    }
    c.restore()
  },
  // Ravanda Mancınığı: Ravanda Kalesi'nin dev ahşap mancınığı canlanmış; tekerlekli kızak, A biçimli çatı, ön kalkanında yüz,
  // tepede mil üstünde uzun atış kolu, kısa ucunda kireç taşı dolu karşı ağırlık sandığı, uzun ucunda sapanda taş gülle.
  // Yürürken tekerlekleri döner; atış işaretinde kolu geriye gerip titrer, atınca kol öne savrulur, sapan boşalır; toslarken
  // kolunu koçbaşı gibi öne indirip tekerlekleri tozutur; sıçramadan önce çöker. Yorulunca kolu yere sarkar, halatı gevşer
  kilis: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const toss = (b.move === 'throw' || b.move === 'volley' || b.move === 'rain') && b.state === 'warn'
    const fired = (b.move === 'throw' || b.move === 'volley' || b.move === 'rain') && b.state === 'attack'
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const crouch = b.state === 'warn' && !toss && !air
    const WOOD = out ? '#b48452' : '#a8743e'
    const WOOD_D = '#7c5028'
    const WOOD_L = 'rgba(255,226,170,0.45)'
    const SH = '#3e2614'
    const IRON = '#5e5652'
    const ROPE = '#d8c08a'
    const STONE = '#e2d6b8'
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 12.4, 1.4, 'rgba(40,26,20,0.28)')
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, -11 - k * 8, -1.4 - k * 2, 1.6 + k * 2, 1.2 + k * 1.4, '#e8d8b4')
        c.restore()
      }
    const sq = crouch ? 2.4 : out ? 1.6 : 0
    const tilt = rush ? 0.08 : out ? -0.06 : 0
    c.rotate(tilt)
    const roll = !air && !out && !nap && !crouch && !toss && !fired ? t * (rush ? 12 : 4) : 0
    const wy = -3.2
    // uzak tekerlek ve çatı bacağı
    const wheel = (x: number, r: number, col: string) => {
      fine(() => ell(c, x, wy, r, r, col, SH))
      for (let i = 0; i < 3; i++) {
        const a = roll + (i * Math.PI) / 3
        stroke(c, [x - Math.cos(a) * r * 0.8, wy - Math.sin(a) * r * 0.8, x + Math.cos(a) * r * 0.8, wy + Math.sin(a) * r * 0.8], 0.45, WOOD_D, false)
      }
      c.save()
      c.strokeStyle = IRON
      c.lineWidth = 0.6
      c.beginPath()
      c.arc(x, wy, r - 0.3, 0, Math.PI * 2)
      c.stroke()
      c.restore()
      dab(c, x, wy, 0.8, 0.8, IRON)
      dab(c, x - LIT * r * 0.4, wy - r * 0.5, r * 0.3, r * 0.16, 'rgba(255,230,190,0.4)')
    }
    const ap = -19.6 + sq
    stroke(c, [-4.4, -5.4, 0.6, ap], 1.6, WOOD_D)
    // kol: mil (0.4, ap); a uzun ucun yönü
    let a = Math.PI + 0.18 + Math.sin(t * 2) * 0.03
    if (toss) a = Math.PI - 0.5 + Math.sin(t * 34) * 0.03
    else if (fired) a = -1.15
    else if (rush) a = -0.2
    else if (out || nap) a = Math.PI - 0.8
    else if (crouch) a = Math.PI + 0.05
    const px = 0.4
    const LX = px + Math.cos(a) * 15
    const LY = ap + Math.sin(a) * 15
    const SX = px - Math.cos(a) * 5.4
    const SY = ap - Math.sin(a) * 5.4
    // karşı ağırlık sandığı: kısa uçtan sarkar, içi kireç taşı
    const box = () => {
      stroke(c, [SX - 1.4, SY, SX - 2, SY + 2, SX + 2, SY + 2, SX + 1.4, SY], 0.4, ROPE, false)
      blob(c, () => c.roundRect(SX - 2.8, SY + 1.8, 5.6, 4.6, 0.8), WOOD_D, shade(SH))
      for (const [x, y] of [[-1.4, 1.8], [0.4, 1.4], [1.6, 2]] as const) fine(() => ell(c, SX + x, SY + y, 1, 0.8, STONE, '#8a7a5a'))
      stroke(c, [SX - 2.8, SY + 4, SX + 2.8, SY + 4], 0.5, IRON, false)
      dab(c, SX - 1.4, SY + 3, 1, 0.5, WOOD_L)
    }
    box()
    stroke(c, [LX, LY, SX, SY], 1.5, WOOD)
    stroke(c, [LX * 0.7 + SX * 0.3, LY * 0.7 + SY * 0.3 - 0.3, SX, SY - 0.3], 0.35, WOOD_L, false)
    // sapan ve gülle
    if (fired) stroke(c, [LX, LY, LX + 1.6, LY - 3.4, LX + 3.4, LY - 4.2], 0.4, ROPE, false)
    else {
      const sw = Math.sin(t * (toss ? 20 : 2.4)) * (toss ? 0.4 : 0.8)
      const gx = LX + sw
      const gy = Math.min(LY + 3.6, -2.4)
      stroke(c, [LX, LY, gx - 1, gy, gx + 1, gy, LX, LY], 0.4, ROPE, false)
      fine(() => ell(c, gx, gy, 1.8, 1.7, STONE, '#8a7a5a'))
      gloss(c, gx, gy, -0.6, -0.6, 0.7, 0.6)
    }
    dab(c, px, ap, 1.1, 1.1, IRON)
    // yakın çatı bacağı: kalkanın ardından tepeye çıkar (yüzü kesmesin)
    stroke(c, [5.4, -6, 0.6, ap], 1.7, WOOD)
    stroke(c, [4.9, -6.8, 1.2, ap + 1.4], 0.35, WOOD_L, false)
    // kızak ve yakın tekerlekler
    wheel(-8.4, 3, WOOD_D)
    wheel(8.4, 3, WOOD_D)
    blob(c, () => c.roundRect(-11.6, -6.6, 23.2, 2.8, 1), WOOD, shade(SH))
    stroke(c, [-11, -6.1, 11, -6.1], 0.35, WOOD_L, false)
    for (const x of [-7, 0, 7]) dab(c, x, -5.2, 0.45, 0.45, IRON)
    // ön kalkan: tahta tahta, yüz burada
    const shield = () => {
      // geniş ve yüksek kalkan: yüz ona sığar (telefonda okunur)
      c.moveTo(-7.6, -6.2)
      c.lineTo(-5.6, -17.2 + sq)
      c.quadraticCurveTo(0.6, -19.8 + sq, 6.8, -17.2 + sq)
      c.lineTo(8.8, -6.2)
    }
    blob(c, shield, WOOD, shade(SH))
    // tahta ek yerleri, tepede perçinli demir kuşak (kırpmasız: kalkanın içinde kalır)
    for (const x of [-3.6, 0.8, 5.2]) hair(c, [x, -17.4 + sq, x + 0.3, -6.8], 0.35, 'rgba(90,54,26,0.5)')
    dab(c, 0.6 - LIT * 4.6, -12 + sq, 1, 3.6, 'rgba(255,226,170,0.3)')
    dab(c, 0.6 + LIT * 5.4, -10, 1.6, 3.4, 'rgba(60,34,30,0.2)')
    hair(c, [-5.3, -16.4 + sq, 0.6, -17.6 + sq, 6.5, -16.4 + sq], 0.9, IRON)
    for (const x of [-4.2, -1.2, 2.4, 5.4]) dab(c, x, -16.9 + sq + Math.abs(x - 0.6) * 0.1, 0.3, 0.3, '#b8b0a8')
    for (const [x, y] of [[-6, -7.6], [7.4, -7.6]] as const) dab(c, x, y, 0.35, 0.35, IRON)
    // yüz
    const fy = -11.8 + sq * 0.7
    for (const x of [-4.6, 6.4]) dab(c, x, fy + 2.4, 1.3, 0.8, BLUSH)
    const er = mood === 'dizzy' ? 2.6 : 2.35
    eye(c, -1.8, fy - 0.8, er, mood, t, '#2e1a10')
    eye(c, 3.8, fy - 0.8, er, mood, t, '#2e1a10')
    mouth(c, 1.1, fy + 3.1, 1.5, mood, t, '#2e1a10')
    aura(c, mood, t, -6, fy - 4.4, 7.2, fy + 1.6)
    // yorgunken gevşeyen halat ucu
    if (out) stroke(c, [7, -14, 9.4, -11 + Math.sin(t * 3) * 0.6, 8.6, -8.4], 0.4, ROPE, false)
    c.restore()
  },
  // Termal Kurnası: Termal hamamının dev mermer kurnası canlanmış; ayaklı kaide üstünde geniş, yuvarlak çanak, ağzında
  // tomurcuk dilimli kalın dudak, gövdesinde lale ve kemer oymaları, ardında pirinç musluk; çanağın içi turkuaz sıcak su,
  // üstünde buhar tüter. İşarette su kaynar, buhar fışkırır; atışta sudan avuç avuç sıcak su sıçrar; yere vururken su iki
  // yana taşar; sıçrarken su havada çalkalanır. Yorulunca buharı söner, su seviyesi düşer, musluk damlar, dili dışarı sarkar
  yalova: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const fling = b.move === 'throw' && b.state === 'attack'
    const slam = b.move === 'sweep' && b.state === 'attack'
    const crouch = b.state === 'warn' && !toss && !air
    const boil = toss || (mood === 'warn' && !crouch)
    const MARBLE = out ? '#e4dcd2' : '#efe6d8'
    const MARBLE_L = '#f8f2e8'
    const MARBLE_SH = '#7e6c66'
    const VEIN = 'rgba(132,118,124,0.5)'
    const CARVE = 'rgba(120,96,84,0.55)'
    const BRASS = '#d6a444'
    const BRASS_SH = '#6e4a16'
    const WATER = '#8fd4e8'
    const WATER_D = '#4e9cba'
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 10.4, 1.4, 'rgba(40,30,40,0.26)')
    // yere vuruş: iki yana taşan sıcak su
    if (slam)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 2.4 + i / 6)
        const s = i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 0.85 * (1 - k)
        fine(() => ell(c, s * (8 + k * 9), -2 - Math.sin(k * Math.PI) * 6, 1.2 - k * 0.4, 1.5 - k * 0.5, WATER, WATER_D))
        c.restore()
      }
    const sq = crouch ? 2.2 : out ? 1.4 : slam ? 1.2 : 0
    const sway = !air && !out && !nap && !crouch && !toss && !slam ? Math.sin(t * 5) * 0.035 : 0
    c.rotate(sway)
    // kaide: basamaklı ayak ve boğaz
    blob(c, () => c.roundRect(-6.8, -2.6, 13.6, 2.6, 0.8), MARBLE, shade(MARBLE_SH))
    stroke(c, [-6, -2.2, 6, -2.2], 0.35, 'rgba(255,250,240,0.7)', false)
    poly(c, [-4.2, -2.4, -3, -5.6 + sq * 0.4, 3, -5.6 + sq * 0.4, 4.2, -2.4], MARBLE, MARBLE_SH)
    hair(c, [-LIT * 2.2, -3, -LIT * 1.8, -4.8], 0.4, 'rgba(255,250,240,0.6)')
    // pirinç musluk: arkadan yükselen boru, kıvrık ağız, üstünde kelebek kol
    const rim = -17.8 + sq
    const tx = -7.2
    stroke(c, [tx, rim + 0.6, tx, rim - 6], 1.5, BRASS)
    stroke(c, [tx, rim - 6, tx + 1.6, rim - 7.4, tx + 3.6, rim - 6.6, tx + 4, rim - 5.2], 1.3, BRASS)
    fine(() => ell(c, tx + 4, rim - 4.9, 0.9, 0.55, BRASS, BRASS_SH))
    const turn = mad(mood) ? Math.sin(t * 18) * 0.5 : 0
    c.save()
    c.translate(tx, rim - 7)
    c.rotate(turn)
    fine(() => blob(c, () => c.roundRect(-2.4, -0.7, 4.8, 1.2, 0.6), BRASS, shade(BRASS_SH)))
    c.restore()
    fine(() => ell(c, tx, rim - 7, 0.8, 0.8, '#e8c068', BRASS_SH))
    dab(c, tx - LIT * 0.3, rim - 3, 0.25, 1.6, 'rgba(255,240,190,0.75)')
    // musluktan akan su: sakinken ince sicim, öfkede gürül gürül, yorgunken damla
    const sx = tx + 4
    const sy = rim - 4.4
    if (out || nap) {
      const d = frac(t * (out ? 0.9 : 0.5))
      c.save()
      c.globalAlpha *= 1 - d * d
      fine(() => ell(c, sx, sy + 0.6 + d * 3.4, 0.45, 0.6, WATER, WATER_D))
      c.restore()
    } else {
      const w = mad(mood) ? 0.95 : 0.5
      stroke(c, [sx, sy, sx + 0.2, rim + 0.4], w, 'rgba(160,222,240,0.85)', false)
      stroke(c, [sx - w * 0.25, sy + 0.4, sx - w * 0.15, rim], 0.2, 'rgba(255,255,255,0.8)', false)
    }
    // çanak: geniş, yuvarlak, kaidenin üstünde
    const bowl = () => {
      // derin çanak: yüz göbeğe sığar (telefonda okunur)
      c.moveTo(-11.4, rim + 0.6)
      c.bezierCurveTo(-11.4, rim + 8.4, -7, -4.8 + sq * 0.4, 0, -4.8 + sq * 0.4)
      c.bezierCurveTo(7, -4.8 + sq * 0.4, 11.4, rim + 8.4, 11.4, rim + 0.6)
    }
    blob(c, bowl, MARBLE, shade(MARBLE_SH))
    c.save()
    c.beginPath()
    bowl()
    c.closePath()
    c.clip()
    // damar: çapraz akan ince gri çizgiler
    stroke(c, [-10, rim + 4, -6.6, rim + 5.6, -4.4, rim + 9, -1, rim + 10.4], 0.3, VEIN, false)
    stroke(c, [4, rim + 9.8, 6.6, rim + 7.6, 9.6, rim + 7.4], 0.25, VEIN, false)
    // oyma: ağzın altında kemer dizisi, ortada lale
    for (let i = -4; i <= 4; i++) {
      const x = i * 2.5
      c.save()
      c.strokeStyle = CARVE
      c.lineWidth = 0.4
      c.beginPath()
      c.arc(x, rim + 3.4, 1.05, Math.PI, 0)
      c.stroke()
      c.strokeStyle = 'rgba(255,250,236,0.75)'
      c.lineWidth = 0.25
      c.beginPath()
      c.arc(x + 0.2, rim + 3.6, 1.05, Math.PI * 1.1, Math.PI * 1.6)
      c.stroke()
      c.restore()
    }
    stroke(c, [-11, rim + 3.6, 11, rim + 3.6], 0.3, CARVE, false)
    for (const s of [-1, 1]) {
      const lx = s * 8.4
      const ly = rim + 7.2
      stroke(c, [lx, ly + 2.4, lx, ly + 0.4], 0.3, CARVE, false)
      blob(
        c,
        () => {
          c.moveTo(lx - 1.2, ly - 1.4)
          c.lineTo(lx - 0.5, ly - 0.6)
          c.lineTo(lx, ly - 1.8)
          c.lineTo(lx + 0.5, ly - 0.6)
          c.lineTo(lx + 1.2, ly - 1.4)
          c.quadraticCurveTo(lx + 1.2, ly + 0.6, lx, ly + 0.6)
          c.quadraticCurveTo(lx - 1.2, ly + 0.6, lx - 1.2, ly - 1.4)
        },
        'rgba(200,184,170,0.55)',
      )
    }
    // ışık sol üstten, gölge sağ altta
    dab(c, 6.4 * LIT, rim + 11.6, 7, 3, 'rgba(70,50,90,0.2)')
    gloss(c, 0, rim + 6.6, -8, -1.6, 1.9, 0.55)
    c.restore()
    // yüz: çanağın göbeğinde, sağa dönük
    const fy = rim + 7.2
    for (const x of [-3.4, 7.4]) dab(c, x, fy + 2.6, 1.4, 0.8, BLUSH)
    const er = mood === 'dizzy' ? 2.5 : 2.25
    eye(c, -0.4, fy, er, mood, t, '#5a4440')
    eye(c, 4.9, fy, er, mood, t, '#5a4440')
    mouth(c, 2.3, fy + 3.7, 1.5, mood, t, '#5a4440')
    aura(c, mood, t, -5.4, fy - 2.6, 8, fy + 1)
    // ağız: kalın dudak, dilimli kenar
    ell(c, 0, rim, 12, 2.5, MARBLE_L, MARBLE_SH)
    for (let i = -5; i <= 5; i++) stroke(c, [i * 2.1, rim + 1.4, i * 2.15, rim + 2.4], 0.25, CARVE, false)
    hair(c, [-LIT * 10.4, rim - 0.9, -LIT * 5, rim - 2.1], 0.35, 'rgba(255,255,250,0.9)')
    // su: yorgunken çekilir, iç cidar görünür
    const lvl = out ? 0.9 : 0
    ell(c, 0.3, rim - 0.1, 10, 1.65, '#c8bcae')
    c.save()
    c.beginPath()
    c.ellipse(0.3, rim - 0.1, 10, 1.65, 0, 0, Math.PI * 2)
    c.clip()
    const slosh = air ? Math.sin(t * 9) * 0.8 : slam ? Math.sin(t * 14) * 0.5 : 0
    dab(c, 0.3 + slosh, rim + lvl * 0.9, 9.6 - lvl * 1.4, 1.5 - lvl * 0.4, WATER)
    dab(c, 3 + slosh, rim + 0.5 + lvl, 6, 0.9, 'rgba(60,140,180,0.45)')
    dab(c, -LIT * 4 + slosh, rim - 0.4 + lvl, 3.4, 0.5, 'rgba(240,255,255,0.65)')
    // halka halka dalga ya da kaynayan kabarcık
    if (boil)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 3 + i * 0.37)
        dab(c, -7 + i * 2.8 + Math.sin(i * 3) * 0.6, rim + 0.2 - k * 0.6, 0.5 + k * 0.5, 0.35 + k * 0.3, 'rgba(240,255,255,0.8)')
      }
    else if (!out) {
      const k = frac(t * 0.8)
      c.strokeStyle = `rgba(240,255,255,${0.7 * (1 - k)})`
      c.lineWidth = 0.25
      c.beginPath()
      c.ellipse(sx + 0.2, rim + 0.3, 0.6 + k * 3.4, 0.2 + k * 0.6, 0, 0, Math.PI * 2)
      c.stroke()
    }
    c.restore()
    // atış: avuç avuç sıcak su yükselir
    if (toss || fling) {
      const h = toss ? 2.6 + Math.sin(t * 22) * 0.6 : 6
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(2, rim)
            c.quadraticCurveTo(2.6, rim - h, 4.4, rim - h - 1.2)
            c.quadraticCurveTo(6.2, rim - h, 6.8, rim)
          },
          WATER,
          shade(WATER_D),
        ),
      )
      dab(c, 3.6, rim - h * 0.6, 0.5, h * 0.25, 'rgba(255,255,255,0.75)')
      if (fling)
        for (const [x, y] of [[8, -2], [9.6, -4.6], [7, -6]] as const) fine(() => ell(c, x, rim - h + y, 0.7, 0.9, WATER, WATER_D))
    }
    // buhar: sakinken tüter, öfkede fışkırır, uykuda ağır, yorgunken söner
    if (!out) {
      const n = boil || mood === 'angry' ? 5 : 3
      const sp = nap ? 0.25 : boil ? 1.1 : 0.5
      for (let i = 0; i < n; i++) {
        const k = frac(t * sp + i / n)
        const x = -6 + (i / Math.max(1, n - 1)) * 11 + Math.sin(t * 1.6 + i * 2) * 1.2 * k
        c.save()
        c.globalAlpha *= (boil ? 0.8 : 0.55) * Math.sin(k * Math.PI)
        // hatsız, iki katmanlı yumuşak bulut: altı serin, üstü ılık beyaz
        const py = rim - 2 - k * (boil ? 13 : 9)
        const r = 1.1 + k * 1.8
        dab(c, x + 0.3, py + 0.3, r * 1.15, r * 0.85, 'rgba(206,214,230,0.75)')
        dab(c, x - r * 0.45, py - r * 0.15, r * 0.7, r * 0.6, 'rgba(255,252,246,0.95)')
        dab(c, x + r * 0.4, py - r * 0.3, r * 0.6, r * 0.5, 'rgba(255,252,246,0.95)')
        c.restore()
      }
    }
    c.restore()
  },
  // Bartın Mavnası: Bartın Irmağı'nın yaşlı ahşap mavnası karaya çıkmış, iki kütük merdane üstünde yürür; boyalı tekne
  // (üstte deniz mavisi bant, beyaz şerit, altta kiremit kırmızısı), düz güverte, kıçta kısa kara baca ve pirinç düdük,
  // pruvada dikilen uzun kürek, güvertede kereste takozları. Toslamadan önce düdük öter, toslarken merdaneler döner, baca
  // tüter; dalgada küreğini kaldırıp pruvanın önüne vurur; atışta takoz zıplar, uçar. Yorulunca bacası söner, kürek
  // güverteye düşer, dili dışarı sarkar
  bartin: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const fling = b.move === 'throw' && b.state === 'attack'
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const blow = b.move === 'charge' && b.state === 'warn'
    const lift = b.move === 'sweep' && b.state === 'warn'
    const slam = b.move === 'sweep' && b.state === 'attack'
    const WOOD = out ? '#d0a066' : '#c89458'
    const WOOD_D = '#8a5a30'
    const TEAL = out ? '#5a98a4' : '#3e8a9a'
    const RED = '#a8452e'
    const SH = '#3a2216'
    const SEAM = 'rgba(70,40,20,0.55)'
    const IRON = '#3e3638'
    const BRASS = '#d6a444'
    c.save()
    c.scale(b.w / 30, b.h / 22)
    if (!air) dab(c, 0, 0, 14.2, 1.3, 'rgba(36,26,30,0.28)')
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 2.6 + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, -14 - k * 8, -1.4 - k * 2, 1.6 + k * 2, 1.1 + k * 1.2, '#e8dcc4')
        c.restore()
      }
    const sq = blow ? 1.2 : out ? 0.8 : 0
    c.rotate(rush ? 0.05 : out ? -0.03 : Math.sin(t * 1.8) * (nap ? 0.01 : 0.02))
    // kütük merdaneler
    const spin = rush ? t * 14 : !out && !nap && !blow ? t * 3 : 0
    for (const x of [-8.4, 6.8]) {
      fine(() => ell(c, x, -1.4, 1.5, 1.4, '#8a6a46', SH))
      for (const a of [0, Math.PI / 2]) stroke(c, [x + Math.cos(spin + a) * 1, -1.4 + Math.sin(spin + a) * 1, x - Math.cos(spin + a) * 1, -1.4 - Math.sin(spin + a) * 1], 0.25, '#5a3e24', false)
    }
    // baca ve düdük (güvertenin arkasında)
    const dk = -14.2 + sq
    blob(c, () => c.roundRect(-8, dk - 6.6, 2.8, 6.8, 0.4), IRON, shade('#18121a'))
    fine(() => blob(c, () => c.roundRect(-8.5, dk - 7.4, 3.8, 1.2, 0.4), IRON, shade('#18121a')))
    blob(c, () => c.rect(-8, dk - 5, 2.8, 1), RED)
    dab(c, -6.6 - LIT * 0.8, dk - 3, 0.35, 1.8, 'rgba(220,220,240,0.35)')
    fine(() => blob(c, () => c.roundRect(-4.6, dk - 4, 1.1, 3.6, 0.4), BRASS, shade('#6e4a16')))
    fine(() => ell(c, -4.05, dk - 4.2, 0.85, 0.5, BRASS, '#6e4a16'))
    // düdük buharı: beyaz fışkırma
    if (blow)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 3.4 + i / 3)
        c.save()
        c.globalAlpha *= 0.9 * (1 - k)
        dab(c, -4 + k * 2, dk - 5 - k * 6, 0.8 + k * 1.6, 0.7 + k * 1.2, 'rgba(255,252,246,0.95)')
        c.restore()
      }
    // baca dumanı: saldırıda kalın, sakinken ince, yorgunken söner
    if (!out) {
      const strong = mad(mood) || rush
      const n = strong ? 4 : 2
      for (let i = 0; i < n; i++) {
        const k = frac(t * (nap ? 0.25 : strong ? 1 : 0.45) + i / n)
        const r = 1 + k * (strong ? 2.6 : 1.6)
        const x = -6.6 - k * (rush ? 7 : 3) + Math.sin(t * 2 + i) * 0.6
        const y = dk - 8.2 - k * (strong ? 9 : 7)
        c.save()
        c.globalAlpha *= (strong ? 0.85 : 0.6) * Math.sin(k * Math.PI)
        dab(c, x + 0.3, y + 0.3, r * 1.1, r * 0.85, 'rgba(120,112,124,0.7)')
        dab(c, x - r * 0.3, y - r * 0.2, r * 0.7, r * 0.6, 'rgba(226,222,224,0.85)')
        c.restore()
      }
    }
    // kereste takozları
    const jig = toss ? Math.abs(Math.sin(t * 24)) * 1.2 : 0
    fine(() => blob(c, () => c.roundRect(-2.6, dk - 2.2, 4.6, 2.4, 0.4), '#b88048', shade(SH)))
    if (!fling) fine(() => blob(c, () => c.roundRect(-1.8, dk - 4.2 - jig, 3.6, 2.1, 0.4), '#d0a060', shade(SH)))
    for (const [x, y] of [[-0.3, dk - 1.1], [0, dk - 3.2 - jig]] as const)
      if (!(fling && y < dk - 2)) {
        c.save()
        c.strokeStyle = 'rgba(110,64,24,0.6)'
        c.lineWidth = 0.25
        c.beginPath()
        c.arc(x + 1.2, y, 0.55, 0, Math.PI * 2)
        c.stroke()
        c.restore()
      }
    if (fling) {
      const k = frac(t * 1.6)
      c.save()
      c.globalAlpha *= 1 - k * k
      c.translate(k * 10, dk - 5 - Math.sin(k * Math.PI) * 6)
      c.rotate(k * 5)
      fine(() => blob(c, () => c.roundRect(-1.8, -1, 3.6, 2.1, 0.4), '#d0a060', shade(SH)))
      c.restore()
    }
    // tekne: düz dipli, küt pruvalı
    const hull = () => {
      c.moveTo(-14.4, -13.8 + sq)
      c.lineTo(13.4, -15 + sq)
      c.quadraticCurveTo(14.8, -5.4, 10.4, -2.6)
      c.lineTo(-12, -2.6)
      c.quadraticCurveTo(-14.6, -3.6, -14.4, -13.8 + sq)
    }
    // borda yüksek: yüz ona sığar (telefonda okunur). Boya bantları kırpmasız, bordanın eğimini izler
    blob(c, hull, WOOD, shade(SH))
    const band = (pts: number[], fill: string) => {
      c.fillStyle = fill
      c.beginPath()
      c.moveTo(pts[0], pts[1])
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
      c.fill()
    }
    band([-14.05, -13.4 + sq, 13.15, -14.6 + sq, 13.6, -11.9 + sq, -14.1, -10.7 + sq], TEAL)
    band([-14.1, -10.7 + sq, 13.6, -11.9 + sq, 13.65, -11.1 + sq, -14.1, -9.9 + sq], '#f2ead8')
    hair(c, [-13.9, -10.8 + sq, 13.4, -12 + sq], 0.35, 'rgba(30,70,80,0.4)')
    band([-13.2, -4.5, 12, -4.5, 10.2, -2.95, -11.9, -2.95], RED)
    hair(c, [-11.4, -3.2, 9.8, -3.2], 0.5, 'rgba(46,26,50,0.3)')
    // kalas dikişleri, çiviler ve aşınmış boya
    for (const y of [-8.6, -6.4]) hair(c, [-13.7, y + sq * 0.5, 13, y - 0.2 + sq * 0.5], 0.3, SEAM)
    for (const [x, y] of [[-5.2, -8.4], [-2, -6.2], [-7.6, -6.2], [11.4, -8.4]] as const) {
      hair(c, [x, y, x, y + 1.6], 0.3, SEAM)
      dab(c, x + 0.5, y + 0.8, 0.22, 0.22, '#4a2c14')
    }
    dab(c, -LIT * 9, -12.4 + sq, 1.8, 0.4, 'rgba(240,250,250,0.4)')
    dab(c, -LIT * 6, -7.8, 4.4, 1.1, 'rgba(255,232,190,0.35)')
    // küpeşte kalası
    stroke(c, [-14.6, -14 + sq, 13.6, -15.2 + sq], 0.9, WOOD_D)
    hair(c, [-13.6, -14.3 + sq, 12.6, -15.5 + sq], 0.3, 'rgba(255,226,180,0.5)')
    // kıçta halatla asılı lastik usturmaça
    hair(c, [-11.2, -13.8 + sq, -11.2, -9.6], 0.35, '#e6d6b0')
    fine(() => ell(c, -11.2, -7.6, 1.9, 1.9, '#3a3438', '#18121a'))
    dab(c, -11.2, -7.6, 0.8, 0.8, WOOD_D)
    // yüz: pruvaya yakın, boyalı bandın altında
    const fy = -7.6 + sq * 0.5
    for (const x of [0.4, 10.6]) dab(c, x, fy + 2.4, 1.3, 0.75, BLUSH)
    const er = mood === 'dizzy' ? 2.4 : 2.2
    eye(c, 3, fy, er, mood, t, '#4a2a16')
    eye(c, 8.2, fy - 0.2, er, mood, t, '#4a2a16')
    mouth(c, 5.7, fy + 3.3, 1.35, mood, t, '#4a2a16')
    aura(c, mood, t, -0.4, fy - 3, 11.4, fy + 0.4)
    // kürek: pruvadan dikilir; dalgada kalkar ve pruvanın önüne iner, yorgunken güverteye düşer
    let oa = -1.95 + Math.sin(t * 1.6) * 0.04
    if (lift) oa = -2.45 + Math.sin(t * 30) * 0.04
    else if (slam) oa = 1.22
    else if (out) oa = -2.98
    else if (rush) oa = -2.3
    else if (nap) oa = -2.6
    const ox = 10.2
    const oy = -15 + sq
    const ex = ox + Math.cos(oa) * 13
    const ey = oy + Math.sin(oa) * 13
    stroke(c, [ox - Math.cos(oa) * 1.2, oy - Math.sin(oa) * 1.2, ex, ey], 0.75, '#b88048')
    c.save()
    c.translate(ex, ey)
    c.rotate(oa)
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(-1.6, 0)
          c.quadraticCurveTo(0, -1.4, 3.4, -1.1)
          c.quadraticCurveTo(4.2, 0, 3.4, 1.1)
          c.quadraticCurveTo(0, 1.4, -1.6, 0)
        },
        '#d8a862',
        shade('#6a4626'),
      ),
    )
    stroke(c, [-0.4, 0, 3, 0], 0.25, 'rgba(255,236,190,0.6)', false)
    c.restore()
    fine(() => ell(c, ox, oy, 0.7, 0.7, IRON))
    if (slam)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 2.6 + i / 4)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, ex + 2 + (i % 2 ? 1 : -1) * (1 + k * 6), -1.2 - k * 2.2, 1.3 + k * 1.5, 0.9 + k, '#e8dcc4')
        c.restore()
      }
    c.restore()
  },
  // Dökümhane Potası: Kırıkkale dökümhanesinin dev döküm potası canlanmış; perçin kuşaklı çelik gövde, yanlarında taşıma
  // pimleri, üç kısa demir ayak, ateş tuğlası ağız ve sağda döküm oluğu; içi kor gibi parlayan eriyik demir, üstünden kıvılcım
  // uçar, arkada menteşeli kapak açık durur. Sıçramadan önce çöker; atışta eriyik kaynar, oluğu kızarır, oluktan eriyik damlası
  // fırlar; toslarken öne eğilir, ardında kıvılcım izi bırakır. Yorulunca ateşi söner (eriyik kabuk bağlar), kapak yarı kapanır,
  // dili dışarı sarkar; uykuda kapak kapalıdır
  kirikkale: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const toss = (b.move === 'throw' || b.move === 'volley') && b.state === 'warn'
    const fling = b.move === 'throw' && b.state === 'attack'
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const crouch = b.state === 'warn' && !toss && !air
    const hot = !out && !nap
    const STEEL = out ? '#7a7880' : '#6c6a74'
    const STEEL_SH = '#262430'
    const STEEL_L = 'rgba(230,226,240,0.4)'
    const BRICK = '#cfae8a'
    const MELT = '#ffa82a'
    const MELT_L = '#fff0a0'
    const CRUST = '#6e3a2e'
    c.save()
    c.scale(b.w / 24, b.h / 24)
    if (!air) dab(c, 0, 0, 10.6, 1.4, 'rgba(36,24,30,0.28)')
    // sıcak hale: eriyiğin ışığı zemine ve gövdeye vurur
    if (hot) dab(c, 0, -19, 12, 6, `rgba(255,150,60,${0.12 + 0.05 * Math.sin(t * 3)})`)
    if (rush)
      for (let i = 0; i < 5; i++) {
        const k = frac(t * 2.2 + i / 5)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -10 - k * 9, -4 - ((i * 5) % 9) - k * 3, 0.5, 0.5, i % 2 ? MELT_L : MELT)
        c.restore()
      }
    const sq = crouch ? 2.2 : out ? 1.2 : 0
    c.rotate(rush ? 0.14 : 0)
    const walking = !air && !crouch && !out && !nap && !toss && !rush && !fling
    const step = walking ? Math.sin(t * 5) : 0
    // ayaklar
    for (const [x, k] of [[-5.6, 1], [5.6, -1], [0.4, 0]] as const) {
      const lift = Math.max(0, step * k) * 1.2
      fine(() => blob(c, () => c.roundRect(x - 1.4, -3.2 - lift, 2.8, 3.2, 0.6), '#4a4652', shade(STEEL_SH)))
    }
    // menteşeli kapak (arkada): açık dikilir, yorgunken yarı kapanır, uykuda kapalı
    const rim = -18.4 + sq
    let la = -2.55 + (hot ? Math.sin(t * 2) * 0.04 : 0)
    if (out) la = -0.4
    else if (nap) la = -0.06
    else if (toss || mad(mood)) la = -2.45 + Math.sin(t * 22) * 0.1
    const lid = () => {
      c.save()
      c.translate(-9.6, rim - 0.4)
      c.rotate(la)
      // yassı disk: açıkken iç yüzü, kapalıyken üstü görünür; ortasında tutamak
      blob(c, () => c.ellipse(9.8, 0, 9.8, 2.4, 0, 0, Math.PI * 2), '#5e5c66', shade(STEEL_SH))
      dab(c, 6.4, -0.8, 4.4, 0.7, 'rgba(230,226,240,0.3)')
      fine(() => blob(c, () => c.roundRect(7.8, -3.4, 4, 1.6, 0.7), '#4a4652', shade(STEEL_SH)))
      c.restore()
      fine(() => ell(c, -9.6, rim - 0.4, 0.9, 0.9, '#4a4652', STEEL_SH))
    }
    const closed = la > -1.2
    if (!closed) lid()
    // gövde: aşağı daralan çelik kova
    const body = () => {
      c.moveTo(-10, rim + 0.4)
      c.lineTo(-8.2, -3.4)
      c.quadraticCurveTo(0, -1.8, 8.2, -3.4)
      c.lineTo(10, rim + 0.4)
    }
    blob(c, body, STEEL, shade(STEEL_SH))
    c.save()
    c.beginPath()
    body()
    c.closePath()
    c.clip()
    // perçin kuşakları
    for (const y of [rim + 2.8, -5.2]) {
      c.fillStyle = 'rgba(40,36,48,0.45)'
      c.fillRect(-11, y, 22, 1.4)
      stroke(c, [-11, y, 11, y], 0.25, STEEL_L, false)
      for (let x = -8; x <= 8; x += 2.6) dab(c, x, y + 0.7, 0.32, 0.32, '#a8a6b4')
    }
    dab(c, -LIT * 6.4, rim + 8, 1.8, 4, 'rgba(240,236,250,0.22)')
    dab(c, LIT * 6.6, -6, 5, 6, 'rgba(30,20,50,0.3)')
    gloss(c, 0, rim + 7, -7.2, -1, 1.5, 0.4)
    // dövme çeliğin çizikleri ve is lekeleri
    hair(c, [-8, -8.6, -6.6, -4.4], 0.3, 'rgba(20,16,28,0.35)')
    hair(c, [6.4, rim + 6, 7.4, rim + 9.4], 0.3, 'rgba(200,196,214,0.3)')
    dab(c, 7, -9, 1.6, 1, 'rgba(20,16,28,0.2)')
    if (hot) dab(c, 0, rim + 0.6, 10, 1.6, 'rgba(255,150,60,0.35)')
    c.restore()
    // taşıma pimi
    fine(() => ell(c, -10.2, rim + 7, 1.4, 1.4, '#4a4652', STEEL_SH))
    dab(c, -10.2 - LIT * 0.4, rim + 6.6, 0.5, 0.4, STEEL_L)
    // yüz: iki perçin kuşağının arasında, iri
    const fy = rim + 8.2
    for (const x of [-4.4, 7.2]) dab(c, x, fy + 2.6, 1.4, 0.8, out ? BLUSH : 'rgba(255,120,80,0.55)')
    const er = mood === 'dizzy' ? 2.65 : 2.4
    eye(c, -1.4, fy, er, mood, t, '#e8e0d8')
    eye(c, 4.4, fy, er, mood, t, '#e8e0d8')
    mouth(c, 1.5, fy + 3.7, 1.55, mood, t, '#e8e0d8')
    aura(c, mood, t, -5.8, fy - 3, 7.4, fy + 0.8)
    // ağız: ateş tuğlası dudak, sağda döküm oluğu
    fine(() => poly(c, [8.6, rim - 1, 13.4, rim - 2.2, 13, rim + 0.4, 9, rim + 1.8], BRICK, '#7a5a40'))
    if (toss) dab(c, 12, rim - 0.8, 1.6, 0.8, `rgba(255,170,60,${0.6 + 0.3 * Math.sin(t * 30)})`)
    ell(c, 0, rim, 10.4, 2.3, BRICK, '#7a5a40')
    for (const x of [-6, -2, 2, 6]) stroke(c, [x, rim + 1.2, x + 0.2, rim + 2.2], 0.25, 'rgba(110,70,44,0.6)', false)
    // eriyik: kaynar, yorgunken kabuk bağlar
    ell(c, 0.2, rim - 0.1, 8.6, 1.5, hot ? MELT : CRUST)
    c.save()
    c.beginPath()
    c.ellipse(0.2, rim - 0.1, 8.6, 1.5, 0, 0, Math.PI * 2)
    c.clip()
    if (hot) {
      dab(c, -1.4, rim - 0.4, 5, 0.7, MELT_L)
      const n = toss || mad(mood) ? 6 : 3
      for (let i = 0; i < n; i++) {
        const k = frac(t * (n > 3 ? 2.6 : 1.2) + i * 0.41)
        dab(c, -6 + i * (12 / n) + Math.sin(i * 2.3) * 0.8, rim - 0.2, 0.5 + k * 0.7, 0.3 + k * 0.4, `rgba(255,252,220,${0.9 * (1 - k)})`)
      }
    } else {
      for (const [x, y] of [[-4, 0.2], [1, -0.4], [4.6, 0.3]] as const) stroke(c, [x - 1.4, rim + y, x, rim + y - 0.3, x + 1.2, rim + y + 0.2], 0.3, out ? 'rgba(255,120,60,0.7)' : 'rgba(30,14,14,0.6)', false)
    }
    c.restore()
    if (closed) lid()
    // kıvılcımlar: eriyiğin üstünden yükselir (konum saatten, rastgele değil)
    if (hot) {
      const n = toss || mad(mood) ? 7 : 4
      for (let i = 0; i < n; i++) {
        const k = frac(t * 0.9 + i / n)
        const x = -6 + ((i * 7) % 12) + Math.sin(t * 3 + i) * 1.4 * k
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, x, rim - 1.5 - k * 9, 0.42, 0.42, i % 2 ? MELT_L : '#ffc040')
        c.restore()
      }
    }
    // atış: oluktan fırlayan eriyik damlası
    if (fling) {
      const k = frac(t * 2)
      c.save()
      c.globalAlpha *= 1 - k * k
      dab(c, 13 + k * 5, rim - 2.6 - Math.sin(k * Math.PI) * 4, 1.8, 1.8, 'rgba(255,170,60,0.35)')
      fine(() => ell(c, 13 + k * 5, rim - 2.6 - Math.sin(k * Math.PI) * 4, 1, 1, MELT, '#b84a14'))
      c.restore()
    }
    // yorgunken sönmüş eriyikten ince duman
    if (out) {
      const k = frac(t * 0.6)
      c.save()
      c.globalAlpha *= 0.6 * Math.sin(k * Math.PI)
      dab(c, 2 + k * 1.5, rim - 2 - k * 7, 1 + k * 1.4, 0.8 + k, 'rgba(150,140,150,0.8)')
      c.restore()
    }
    c.restore()
  },
  // Cudi Gemisi: Cudi Dağı'nın doruğunda karaya oturmuş eski meşe gemi canlanmış; kar tutmuş kayalara oturan kavisli
  // tekne, kalas kalas gövde, küpeşte, güvertede karlı çatılı ahşap ev (yuvarlak pencere, mahyada zeytin dalı), kıçta kalas
  // yığını; yüzü pruvada, eski teknelerin gözü gibi. Sakinken dalgadaymış gibi sallanır; sıçramadan önce çöker; yağmur
  // işaretinde kalaslar zangırdar, saldırıda kalas havalanır; dalgada pruvasını kaldırıp yere vurur, iki yana tufan suyu
  // sıçrar. Yorulunca burnunu yere verip yan yatar, ek yerleri gıcırdar, bir kalas gevşer, dili dışarı sarkar
  sirnak: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const quake = b.move === 'rain' && b.state === 'warn'
    const pour = b.move === 'rain' && b.state === 'attack'
    const slam = b.move === 'sweep' && b.state === 'attack'
    const rock = b.move === 'sweep' && b.state === 'warn'
    const crouch = b.state === 'warn' && !quake && !rock && !air
    const OAK = out ? '#966640' : '#8a5a32'
    const OAK_D = '#5e3a1e'
    const OAK_L = 'rgba(255,222,170,0.42)'
    const SH = '#2e1c12'
    const SEAM = 'rgba(52,28,14,0.6)'
    const ROOF = '#6a4024'
    const ROCK = '#9a9086'
    const SNOW = '#f6f4f0'
    c.save()
    c.scale(b.w / 30, b.h / 24)
    if (!air) dab(c, 0, 0, 14.4, 1.4, 'rgba(36,26,30,0.28)')
    // yere vuruş: iki yana tufan suyu ve toz
    if (slam)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 2.4 + i / 6)
        const s = i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 0.85 * (1 - k)
        if (i % 3 === 0) dab(c, s * (12 + k * 8), -1.4 - k * 2, 1.6 + k * 2, 1 + k, '#e2d6c0')
        else fine(() => ell(c, s * (11 + k * 9), -2 - Math.sin(k * Math.PI) * 6, 1.1 - k * 0.4, 1.4 - k * 0.5, '#8cc8de', '#3e7e9a'))
        c.restore()
      }
    // gövde duruşu: sakinken dalgada gibi sallanır, yorgunken burnunu yere verip yan yatar
    const sq = crouch ? 2 : out ? 0.6 : 0
    let ang = !air && !out && !nap && !crouch ? Math.sin(t * 1.6) * 0.03 : 0
    let px = 0
    if (out) [ang, px] = [0.13 + Math.sin(t * 2.4) * 0.015, 8]
    else if (rock) ang = -0.08 + Math.sin(t * 26) * 0.02
    else if (slam) ang = 0.05
    else if (air) ang = -0.06
    else if (nap) ang = 0.04
    c.translate(px, -1.4)
    c.rotate(ang)
    c.translate(-px, 1.4 + sq)
    // karaya oturduğu kayalar: omurganın altında, üstünde kar
    if (!air) {
      for (const [x, w, h] of [[-9, 3.4, 2.2], [-4.4, 2.4, 1.6], [6.4, 3, 2]] as const) {
        fine(() => ell(c, x, -0.6 - sq, w, h, ROCK, '#4e4842'))
        dab(c, x - LIT * w * 0.3, -1.4 - sq - h * 0.4, w * 0.5, h * 0.3, 'rgba(255,250,240,0.6)')
      }
    }
    // tekne: kıçtan pruvaya kavisli küpeşte, sivri pruva, düz omurga
    const hull = () => {
      c.moveTo(-14.2, -12.6)
      c.quadraticCurveTo(0, -7.4, 14.8, -15)
      c.quadraticCurveTo(13.6, -4.4, 7.4, -1.8)
      c.lineTo(-7.6, -1.8)
      c.quadraticCurveTo(-13.6, -4.2, -14.2, -12.6)
    }
    // güverte evi (arkada kalan çatı ve duvar)
    const hx0 = -9
    const hx1 = 2.6
    const hy = -16.6
    blob(c, () => c.rect(hx0, hy, hx1 - hx0, 7), OAK, shade(SH))
    for (const x of [-6.2, -3.4, -0.6]) stroke(c, [x, hy + 0.2, x, hy + 6.6], 0.3, SEAM, false)
    dab(c, hx0 + 2, hy + 1.6, 2, 1.2, OAK_L)
    // yuvarlak pencere ve ışık
    fine(() => ell(c, -3.2, hy + 2.8, 1.4, 1.4, OAK_D))
    dab(c, -3.2, hy + 2.8, 0.95, 0.95, nap ? '#3a2a2a' : '#f4c870')
    dab(c, -3.2 - LIT * 0.3, hy + 2.5, 0.4, 0.3, 'rgba(255,250,220,0.85)')
    // çatı: iki yana eğik kalas, üstünde Cudi karı, mahyada zeytin dalı
    const peak = hy - 5
    blob(
      c,
      () => {
        c.moveTo(hx0 - 1.8, hy + 0.4)
        c.lineTo((hx0 + hx1) / 2, peak)
        c.lineTo(hx1 + 1.8, hy + 0.4)
      },
      ROOF,
      shade(SH),
    )
    for (const k of [0.33, 0.66]) {
      const mx = (hx0 + hx1) / 2
      stroke(c, [mx + (hx0 - 1.8 - mx) * k, peak + (hy + 0.4 - peak) * k, mx + (hx1 + 1.8 - mx) * k, peak + (hy + 0.4 - peak) * k], 0.3, SEAM, false)
    }
    {
      const mx = (hx0 + hx1) / 2
      blob(
        c,
        () => {
          c.moveTo(mx - 3.6, peak + 2.6)
          c.lineTo(mx, peak - 0.3)
          c.lineTo(mx + 3.8, peak + 2.6)
          c.quadraticCurveTo(mx + 2.6, peak + 3.4, mx + 1.6, peak + 2.6)
          c.quadraticCurveTo(mx + 0.4, peak + 3.6, mx - 1, peak + 2.6)
          c.quadraticCurveTo(mx - 2.4, peak + 3.6, mx - 3.6, peak + 2.6)
        },
        SNOW,
        shade('#8a96b0'),
      )
      dab(c, mx - LIT * 1.2, peak + 1.2, 1, 0.5, 'rgba(255,255,255,0.9)')
      stroke(c, [mx + 0.4, peak - 0.2, mx + 1.6, peak - 2.4], 0.35, '#5a6a2a', false)
      for (const [x, y, a] of [[1.2, -1, -0.6], [1.8, -2, 0.7], [0.8, -1.8, -1.2]] as const) fine(() => ell(c, mx + x, peak + y, 0.75, 0.32, '#7a9a3c', undefined, a))
    }
    // kıçtaki kalas yığını: yağmur işaretinde zangırdar, saldırıda biri havalanır
    for (let i = 0; i < 3; i++) {
      const jig = quake ? Math.abs(Math.sin(t * 28 + i * 1.7)) * 1.2 : 0
      const y = -13.6 - i * 1.1 - jig
      fine(() => blob(c, () => c.roundRect(-13.4 + i * 0.4, y, 4.6, 1, 0.3), i % 2 ? OAK : '#a87446', shade(SH)))
    }
    if (pour) {
      const k = frac(t * 1.6)
      c.save()
      c.globalAlpha *= 1 - k * k
      c.translate(-11, -17 - k * 10)
      c.rotate(k * 4)
      fine(() => blob(c, () => c.roundRect(-2.4, -0.5, 4.8, 1, 0.3), '#a87446', shade(SH)))
      c.restore()
    }
    // tekne gövdesi
    blob(c, hull, OAK, shade(SH))
    c.save()
    c.beginPath()
    hull()
    c.closePath()
    c.clip()
    // kalaslar: küpeşteye koşut kavisli dikişler, şaşırtmalı ek yerleri, çiviler
    for (let i = 1; i <= 4; i++) {
      const d = i * 2.4
      c.strokeStyle = SEAM
      c.lineWidth = 0.35
      c.beginPath()
      c.moveTo(-15, -12.6 + d)
      c.quadraticCurveTo(0, -7.4 + d * 0.86, 15, -15 + d * 1.1)
      c.stroke()
      c.strokeStyle = OAK_L
      c.lineWidth = 0.25
      c.beginPath()
      c.moveTo(-15, -12.2 + d)
      c.quadraticCurveTo(0, -7 + d * 0.86, 15, -14.6 + d * 1.1)
      c.stroke()
      for (let j = 0; j < 3; j++) {
        const x = -11 + j * 9 + (i % 2) * 4.4
        const y = -10.6 + d * 0.92 + ((x / 14) ** 2) * -1.2
        stroke(c, [x, y - 2.2, x, y], 0.3, SEAM, false)
        dab(c, x + 0.6, y - 1.1, 0.25, 0.25, '#3a2414')
      }
    }
    // ışık sol üstten, gölge omurgada
    dab(c, -LIT * 8.6, -8.6, 4.4, 1.6, OAK_L)
    dab(c, 3, -1.4, 14, 3, 'rgba(46,26,50,0.3)')
    // su hattında yosun ve midye izi
    for (const [x, r] of [[-8.4, 1.6], [-3, 1.1], [1.6, 1.4]] as const) dab(c, x, -2.6, r, 0.5, 'rgba(120,150,84,0.5)')
    c.restore()
    // küpeşte: kalın kenar kalası ve pruva ucu
    c.save()
    c.lineCap = 'round'
    c.strokeStyle = OAK_D
    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(-14.2, -12.6)
    c.quadraticCurveTo(0, -7.4, 14.8, -15)
    c.stroke()
    c.strokeStyle = 'rgba(255,224,176,0.55)'
    c.lineWidth = 0.35
    c.beginPath()
    c.moveTo(-13.8, -13.1)
    c.quadraticCurveTo(-4, -9.4, 4, -10.2)
    c.stroke()
    c.restore()
    fine(() => ell(c, 14.9, -15.2, 0.9, 0.9, OAK_D, SH))
    // gıcırtı: yorgunken ek yerlerinden kıvrık çizgiler, gevşeyen kalas
    if (out) {
      for (const [x, y, ph] of [[-10.4, -9, 0], [-2, -5.6, 0.5]] as const) {
        const k = frac(t * 1.4 + ph)
        c.save()
        c.globalAlpha *= 1 - k
        stroke(c, [x - 1, y - k * 2, x - 0.3, y - 0.6 - k * 2, x + 0.4, y - k * 2, x + 1.1, y - 0.6 - k * 2], 0.3, 'rgba(255,236,200,0.9)', false)
        c.restore()
      }
      c.save()
      c.translate(-12.6, -6)
      c.rotate(0.5 + Math.sin(t * 3) * 0.12)
      fine(() => blob(c, () => c.roundRect(-0.5, 0, 1.1, 5, 0.3), '#a87446', shade(SH)))
      dab(c, 0, 0.4, 0.3, 0.3, '#3a2414')
      c.restore()
    }
    // yüz: pruvanın yanında, eski teknelerin gözü gibi
    const fy = -8.2
    dab(c, 1.6, fy + 2.8, 1.4, 0.8, BLUSH)
    dab(c, 11.2, fy + 2.2, 0.9, 0.6, BLUSH)
    const er = mood === 'dizzy' ? 2.5 : 2.3
    eye(c, 4.4, fy, er, mood, t, '#3e2416')
    eye(c, 9.7, fy - 0.8, er, mood, t, '#3e2416')
    mouth(c, 7, fy + 3.7, 1.5, mood, t, '#3e2416')
    aura(c, mood, t, 1, fy - 3, 12.8, fy + 0.6)
    c.restore()
  },
  // Akropolis Baykuşu: eski Atina dört drahmisindeki baykuş canlanmış; gövde profilde, baş sikkedeki gibi önden: iri yuvarlak
  // kehribar halkalı gözler, kulak tüyleri, V biçimli tüy kaşları, kısa kanca gaga; ensesinde sikkedeki zeytin dalı. Sıçramadan
  // önce çöker, havada kanatlarını açar, dalarken kanatlarını geriye yapıştırır; zeytin yağdırırken kanat çırpar. Yorulunca
  // tüyleri kabarır, kanatları sarkar; uykuda başı omzuna gömülür
  atina: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const flap = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const crouch = b.state === 'warn' && !flap && !air
    const FEA = out ? '#a89282' : '#9a8270'
    const FEA_D = '#6e5646'
    const FEA_SH = '#3a2a26'
    const BREAST = '#e8d8bc'
    const DISC = '#f2e6cc'
    const CLAW = '#c8a050'
    const MARK = 'rgba(70,46,36,0.55)'
    c.save()
    c.scale(b.w / 24, b.h / 22)
    if (!air) dab(c, 0, 0, 11, 1.3, 'rgba(36,26,30,0.28)')
    const sq = crouch ? 1.6 : out ? 0.8 : 0
    const puffUp = out ? 1.12 : 1
    let ang = !air && !out && !nap && !crouch ? Math.sin(t * 1.5) * 0.025 : 0
    if (diving) ang = 0.35
    else if (out) ang = Math.sin(t * 2.6) * 0.06
    c.translate(0, -1)
    c.rotate(ang)
    c.translate(0, 1 + sq)
    // kanat: yuvarlak omuzdan sivri uca; üstünde sıra sıra pul tüy, uçta uzun kalem tüyleri
    const wing = (sx: number, sy: number, a: number, len: number, col: string, near: boolean) => {
      c.save()
      c.translate(sx, sy)
      c.rotate(a)
      const shape = () => {
        c.moveTo(0, -2)
        c.quadraticCurveTo(len * 0.55, -3.6, len, -0.4)
        c.lineTo(len * 0.86, 0.6)
        c.lineTo(len * 0.92, 1.4)
        c.lineTo(len * 0.74, 1.8)
        c.lineTo(len * 0.78, 2.8)
        c.lineTo(len * 0.56, 2.9)
        c.quadraticCurveTo(len * 0.25, 3.6, 0, 2.6)
      }
      blob(c, shape, col, shade(FEA_SH))
      for (let i = 0; i < 3; i++) hair(c, [len * (0.3 + i * 0.18), -1.6 + i * 0.3, len * (0.36 + i * 0.18), 2.4], 0.3, MARK)
      for (const [x, y] of [[0.2, -0.4], [0.36, 0.6], [0.5, -0.8], [0.2, 1.4]] as const) dab(c, len * x, y, 0.55, 0.4, near ? 'rgba(250,236,210,0.55)' : 'rgba(250,236,210,0.35)')
      c.restore()
    }
    const spread = air || flap
    const beatA = flap ? Math.sin(t * 16) * 0.5 : air && !diving ? Math.sin(t * 9) * 0.25 : 0
    // uzak kanat (arkada)
    if (spread && !diving) wing(1.6, -13, -0.5 - beatA * 0.7, 12, FEA_D, false)
    else if (diving) wing(-1, -12, -2.7, 10, FEA_D, false)
    // kuyruk
    poly(c, [-5.2, -5.4, -10.4, -1.2 + (out ? 1 : 0), -8.6, -0.4, -4, -2.6], FEA_D, FEA_SH)
    hair(c, [-6.4, -3.6, -9.2, -1.2], 0.3, MARK)
    // ayaklar: tüylü bilek, kehribar pençe
    for (const [x, k] of [[-2.2, 0], [2.2, 1]] as const) {
      const lift = air ? 1.4 + k * 0.6 : 0
      fine(() => ell(c, x, -2.2 - lift, 1.6, 1.8, BREAST, '#9a8a70'))
      for (const dx of [-1, 0, 1]) stroke(c, [x + dx * 0.7, -1.2 - lift, x + dx * 1.1 + 0.4, 0 - lift], 0.55, CLAW, false)
    }
    // gövde: yumurta biçimli, kabarınca yumak
    const by = -9
    const body = () => c.ellipse(-0.6, by, 7.6 * puffUp, 8.2 * puffUp - sq * 0.5, 0, 0, Math.PI * 2)
    if (out) puff(c, -0.6, by, 7.6, 7.8, 14, 1.6, FEA, FEA_SH)
    blob(c, body, FEA, shade(FEA_SH))
    // göğüs: açık krem, yakaya dek; damla damla çizgili
    blob(c, () => c.ellipse(2.4, by + 1, 4.6 * puffUp, 6.4 * puffUp, -0.1, 0, Math.PI * 2), BREAST, shade('#8a7660'))
    for (const [x, y] of [[1.4, -2.6], [3.6, -2], [2.2, 0], [4.4, 0.6], [1.6, 2.4], [3.4, 3], [2.6, 5]] as const) dab(c, x, by + y, 0.42, 0.75, 'rgba(110,80,60,0.6)')
    // yakın kanat (yanda katlı ya da açık)
    if (diving) wing(-2, -12, -2.9, 11, FEA, true)
    else if (spread) wing(-3, -12, -2.7 + beatA * 0.7, 12.5, FEA, true)
    else wing(-5.6, -13.6, out ? 1.55 : 1.32, 10, FEA, true)
    // zeytin dalı: sikkedeki gibi ensede, iki yaprak ve bir zeytin
    stroke(c, [-4.6, -18, -7.4, -20.6, -9.4, -21.2], 0.45, '#6a5034', false)
    for (const [x, y, a] of [[-6.4, -21.2, -0.7], [-8, -19.6, 0.5], [-9.4, -22.2, -0.3]] as const) fine(() => ell(c, x, y, 1.4, 0.5, '#7a9a4a', '#3e5420', a))
    fine(() => ell(c, -7.6, -18.4, 0.85, 1, '#5a2e5a', '#2a1230'))
    // baş: önden, iri yuvarlak; uykuda omzuna gömülür
    const hx = nap ? 1 : 1.8
    const hy = nap ? -14.2 : out ? -15.4 : -16.2
    const tilt = out ? Math.sin(t * 3) * 0.12 : nap ? 0.12 : 0
    c.save()
    c.translate(hx, hy)
    c.rotate(tilt)
    // kulak tüyleri
    for (const s of [-1, 1]) poly(c, [s * 3.4, -3.8, s * 5.6, -7.2 + (out ? 1.2 : 0), s * 5.8, -3.2], FEA_D, FEA_SH)
    blob(c, () => c.ellipse(0, 0, 6.4, 5.6, 0, 0, Math.PI * 2), FEA, shade(FEA_SH))
    // yüz diski: iki yuvarlak ak tabla, ortada kaş sırtı
    for (const s of [-1, 1]) fine(() => ell(c, s * 2.6, 0.4, 3.1, 3, DISC, '#a8926e'))
    // kehribar iris halkası: göz beyazının çevresinde
    const er = mood === 'dizzy' ? 2.4 : 2.25
    if (!nap && mood !== 'hurt' && mood !== 'down') for (const s of [-1, 1]) dab(c, s * 2.6, 0.4, er + 0.75, er + 0.75, '#e8a83a')
    // V tüy kaşı: sakinken diskin üstünde kalır, göze inmez
    if (!mad(mood)) stroke(c, [-5, -2.8, -0.2, -2.2, 0, -1.6, 0.2, -2.2, 5, -2.8], 0.55, 'rgba(250,240,220,0.9)', false)
    eye(c, -2.6, 0.4, er, mood, t, '#3e2a1e')
    eye(c, 2.6, 0.4, er, mood, t, '#3e2a1e')
    // gaga: kısa kanca
    fine(() => poly(c, [-0.9, 2, 0.9, 2, 0.5, 3.4, 0, 4, -0.4, 3.4], '#d8b060', '#7a5a20'))
    dab(c, -0.3, 2.5, 0.3, 0.25, 'rgba(255,250,220,0.85)')
    for (const s of [-1, 1]) dab(c, s * 4.4, 2.6, 0.9, 0.5, BLUSH)
    mouth(c, 0, 4.9, 1.2, mood, t, '#3e2416')
    aura(c, mood, t, -5.2, -3, 1.2, 3.8)
    c.restore()
    // yorgunken savrulan tüyler
    if (out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.8 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        c.translate(-6 + i * 6, -20 - k * 6)
        c.rotate(Math.sin(t * 3 + i) * 0.8)
        fine(() => ell(c, 0, 0, 1.2, 0.45, '#c8b49c', FEA_D))
        c.restore()
      }
    c.restore()
  },
  // Kolezyum Aslanı: Kolezyum'un yeraltından çıkan bronz aslan; altın-bronz gövde, kıvrımlarında yeşil pas, rüzgârda savrulan
  // koyu bronz yele tutamları, püsküllü kuyruk. Toslarken başını indirip dörtnala koşar, sıçramadan önce çöker, kum dalgası
  // için ön pençesini kaldırıp kuma vurur; yorulunca yere yatar, yelesi sarkar
  roma: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const raise = b.move === 'sweep' && b.state === 'warn' && !air
    const slam = b.move === 'sweep' && b.state === 'attack' && !air
    const crouch = b.state === 'warn' && !raise && !air
    const lie = out || mood === 'sleep'
    const BRZ = out ? '#c89a5a' : '#c08a4a'
    const BRZ_D = '#8a5a2e'
    const MANE = out ? '#8e5a30' : '#7e4a26'
    const MANE_L = '#b07440'
    const SH = '#3a2216'
    const PATINA = 'rgba(80,160,140,0.42)'
    const SHINE = 'rgba(255,236,190,0.55)'
    const PAW = '#a8743e'
    const leg = (x0: number, y0: number, a1: number, a2: number, col: string) => {
      const kx = x0 + Math.sin(a1) * 4.4
      const ky = y0 + Math.cos(a1) * 4.4
      const fx = kx + Math.sin(a2) * 3.8
      const fy = ky + Math.cos(a2) * 3.8
      stroke(c, [x0, y0, kx, ky], 3.8, col)
      stroke(c, [kx, ky, fx, fy], 3, col)
      fine(() => ell(c, fx + 1, fy - 0.8, 2.2, 1.2, PAW, SH))
    }
    c.save()
    c.scale(b.w / 30, b.h / 24)
    if (!air) dab(c, 0, 0, 15, 1.4, 'rgba(36,26,30,0.28)')
    // kuma vuruş ve toslama: iki yana / arkaya kum bulutu
    if (slam || rush)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 2.4 + i / 6)
        const s = rush ? -1 : i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 0.8 * (1 - k)
        dab(c, s * (12 + k * 9) + (rush ? -2 : 0), -1.4 - Math.sin(k * Math.PI) * (slam ? 5 : 2), 1.6 + k * 2.2, 1.1 + k * 1.2, i % 3 ? '#e8c890' : '#d4aa6a')
        c.restore()
      }
    const p = t * 13
    const walk = !air && !rush && !lie && !crouch && !raise && !slam ? Math.sin(t * 4.2) * 0.22 : 0
    let L: [number, number][]
    if (air) L = [[-1, 1.3], [1.1, -0.9], [-0.8, 1.4], [1.3, -0.7]]
    else if (lie) L = [[-1.45, 1.55], [1.45, 0.1], [-1.45, 1.55], [1.45, 0.1]]
    else if (crouch) L = [[-0.8, 1], [0.8, -0.6], [-0.7, 1.05], [0.85, -0.55]]
    else if (rush) L = [[Math.sin(p + 1) * 0.7, Math.sin(p + 0.4) * 0.5 - 0.2], [Math.sin(p + 2.4) * 0.7, Math.sin(p + 1.8) * 0.6 - 0.3], [Math.sin(p) * 0.7, Math.sin(p - 0.6) * 0.5 - 0.2], [Math.sin(p + 3.4) * 0.7, Math.sin(p + 2.8) * 0.6 - 0.3]]
    else if (raise) L = [[-0.1, 0], [0.1, 0], [0.05, 0], [1.9 + Math.sin(t * 20) * 0.1, -1.5]]
    else if (slam) L = [[-0.1, 0], [0.1, 0], [0.05, 0], [0.5, -0.2]]
    else L = [[-0.08 - walk, 0], [0.08 + walk, 0], [0.06 + walk, 0], [-0.06 - walk, 0]]
    const drop = lie ? 5.8 : crouch ? 2.2 : 0
    const rear = raise ? -1.6 : 0
    const breath = out ? Math.sin(t * 9) * 0.4 : mood === 'sleep' ? Math.sin(t * 1.8) * 0.3 : 0
    const hipY = -8.4 + drop
    // kuyruk: kıvrık, ucunda püskül
    const tw = Math.sin(t * (mad(mood) ? 9 : 2.4)) * 1.3
    stroke(c, [-11.6, -13.4 + drop, -14.6, -14.4 + drop, -16, -17.6 + drop + tw * 0.4, -14.6 + tw * 0.3, -19.8 + drop], 1.1, BRZ_D)
    fine(() => ell(c, -14.4 + tw * 0.3, -20.6 + drop, 1.5, 2, MANE, SH, 0.4))
    // uzak bacaklar
    leg(-8, hipY, L[0][0], L[0][1], BRZ_D)
    leg(5.4, hipY + rear, L[1][0], L[1][1], BRZ_D)
    // gövde
    const by = -12.2 + drop + rear * 0.5
    const body = () => c.ellipse(-2.4, by, 11, 5 + breath, rush ? 0.08 : raise ? -0.1 : 0, 0, Math.PI * 2)
    blob(c, body, BRZ, shade(SH))
    c.save()
    c.beginPath()
    body()
    c.clip()
    // bronz: sırtta parlak ışık, karında gölge, kıvrımlarda yeşil pas, döküm dikişi
    dab(c, -2.4 - LIT * 3, by - 4, 6.4, 1.3, SHINE)
    dab(c, -2.4, by + 4.8, 10.5, 1.9, 'rgba(40,20,30,0.32)')
    dab(c, -10, by + 1.6, 2.2, 1.4, PATINA)
    dab(c, 3.6, by + 3.2, 2.6, 1, PATINA)
    hair(c, [-8, by - 0.4, -5, by + 1.6, -1, by + 2], 0.35, 'rgba(90,50,24,0.45)')
    hair(c, [4.4, by - 2.6, 5.6, by + 1.4], 0.35, 'rgba(90,50,24,0.45)')
    c.restore()
    // yakın bacaklar
    leg(-6.4, hipY + 0.3, L[2][0], L[2][1], BRZ)
    leg(6.6, hipY + 0.4 + rear, L[3][0], L[3][1], BRZ)
    // baş: toslarken iner, pençe kalkınca dikilir, yatınca yere konur
    const hx = lie ? 11.4 : rush ? 12.4 : 10.4
    const hy = lie ? -8 : rush ? -11.6 : raise ? -18.6 : -16.6 + drop
    const ha = rush ? 0.3 : lie ? 0.12 : raise ? -0.16 : 0
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    c.scale(1.15, 1.15)
    // yele: başın ardında dolgun, yuvarlak bronz kütle; arka kenarından rüzgârda geriye savrulan kıvrık uçlu tutamlar,
    // önde yüzü çevreleyen kısa yaka; yorgunken tutamlar aşağı sarkar
    const gust = rush ? 1.4 : out ? 0.2 : 1
    const sag = out ? 2.4 : 0
    for (let i = 0; i < 6; i++) {
      const k = i / 5
      const a = Math.PI * (0.62 + k * 0.82)
      const wav = Math.sin(t * 5 + i * 1.3) * 0.6 * gust
      const x0 = -2 + Math.cos(a) * 5.4
      const y0 = 0.6 + Math.sin(a) * 5.6
      const tx = x0 - 3.6 * gust - 1.2
      const ty = y0 + 1.6 * (k - 0.4) + sag + wav
      blob(
        c,
        () => {
          c.moveTo(x0 + 0.6, y0 - 2.2)
          c.quadraticCurveTo(tx + 1.2, y0 - 2.4 + wav * 0.5, tx, ty)
          c.quadraticCurveTo(tx + 0.4, ty + 1.8, tx + 1.8, ty + 1.2)
          c.quadraticCurveTo(x0 - 0.6, y0 + 2.2, x0 + 0.6, y0 + 2.2)
        },
        MANE,
        shade(SH),
      )
    }
    puff(c, -2.2, 0.8 + sag * 0.3, 5.6, 5.8, 11, 2.2, MANE, SH)
    // tutam izleri ve ışık: sol üst dilimlerde ılık parıltı
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.55 + (i / 6) * 1.2)
      const x0 = -2.2 + Math.cos(a) * 3.2
      const y0 = 0.8 + Math.sin(a) * 3.4
      hair(c, [x0, y0, x0 + Math.cos(a) * 3.4 - 0.6, y0 + Math.sin(a) * 3.4 + 0.4], 0.45, i < 4 ? MANE_L : 'rgba(60,30,16,0.5)')
    }
    dab(c, -4.6 - LIT * 0.4, -3.6, 2.4, 1.1, 'rgba(255,214,150,0.35)')
    // kulaklar
    for (const x of [-2.4, 1.4]) fine(() => ell(c, x, -4.6, 1.3, 1.2, BRZ, SH))
    // yüz bloğu
    blob(c, () => c.roundRect(-2.6, -4.4, 7.8, 8, 2.8), BRZ, shade(SH))
    dab(c, 1.2 - LIT * 1.9, -3.2, 2.2, 0.8, SHINE)
    // namlu ve burun
    fine(() => ell(c, 4.6, 1, 2.6, 2, '#d4a462', SH))
    poly(c, [5.2, -0.6, 7.2, -0.6, 6.4, 0.8], '#5a3420')
    stroke(c, [1.6, -3.6, 3.6, -1.8, 5.4, -0.6], 0.4, SHINE, false)
    for (const [x, y] of [[4.2, 1.6], [5.2, 2], [4.4, 2.6]] as const) dab(c, x, y, 0.22, 0.22, 'rgba(70,40,20,0.7)')
    for (const x of [-0.6, 5.6]) dab(c, x, 0.8, 1.1, 0.6, BLUSH)
    // bronz kaş sırtı: göze inmez
    if (!mad(mood)) stroke(c, [-1.2, -3.2, 0.8, -3.8, 2.8, -3.4], 0.5, SHINE, false)
    eye(c, 1.2, -1.1, mood === 'dizzy' ? 2.4 : 2.2, mood, t, '#3e2416')
    mouth(c, 4.2, 3.6, 1.5, mood, t, '#3e2416')
    aura(c, mood, t, -2.2, -4.4, 7, 0.4)
    c.restore()
    c.restore()
  },
  // Notre-Dame Gargoyle'ü: kuleden inmiş taş kimera; sıcak kireçtaşı grisi, çatlak ve yosun lekeli, arka ayakları üstünde
  // çömelir, sırtında katlı yarasa kanatları, kısa boynuzlar, sivri kulak, öne uzun namlu. Dalarken kanatlar açılır, taş
  // fırlatırken pençesini kaldırır, yağmurda kanat çırpıp ağzından oluk suyu döker; yorulunca kanatları yere düşer
  paris: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const act = b.state === 'warn' || b.state === 'attack'
    const flap = b.move === 'rain' && act
    const toss = b.move === 'throw' && act && !air
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const crouch = b.state === 'warn' && !flap && !toss && !air
    const ST = out ? '#b0aaa2' : '#a8a29a'
    const ST_D = '#7e7872'
    const SH = '#3a3436'
    const LICHEN = 'rgba(200,190,110,0.45)'
    const MOSS = 'rgba(96,132,68,0.6)'
    const CRACK = 'rgba(60,52,50,0.55)'
    c.save()
    c.scale(b.w / 26, b.h / 24)
    if (!air) dab(c, 0, 0, 12, 1.3, 'rgba(36,26,30,0.28)')
    const sq = crouch ? 1.6 : out ? 1.4 : 0
    let ang = !air && !out && !nap && !crouch ? Math.sin(t * 1.4) * 0.02 : 0
    if (diving) ang = 0.4
    else if (out) ang = Math.sin(t * 2.4) * 0.05
    c.translate(0, -1)
    c.rotate(ang)
    c.translate(0, 1 + sq)
    // yarasa kanadı: omuzdan kemik parmaklar, aralarında içe kavisli zar
    const wing = (sx: number, sy: number, a: number, len: number, col: string, near: boolean) => {
      c.save()
      c.translate(sx, sy)
      c.rotate(a)
      const shape = () => {
        c.moveTo(0, -1.4)
        c.lineTo(len, -2.2)
        c.quadraticCurveTo(len * 0.86, 0.4, len * 0.9, 2.2)
        c.quadraticCurveTo(len * 0.66, 1.2, len * 0.62, 3.6)
        c.quadraticCurveTo(len * 0.42, 2.2, len * 0.3, 4.2)
        c.quadraticCurveTo(len * 0.16, 2.6, 0, 2.2)
      }
      blob(c, shape, col, shade(SH))
      for (const [x, y] of [[0.9, 2.2], [0.62, 3.6], [0.3, 4.2]] as const) hair(c, [0.4, 0, len * x, y - 0.4], 0.35, 'rgba(70,62,60,0.55)')
      hair(c, [0.4, -1.2, len, -2.2], 0.45, near ? 'rgba(240,232,220,0.55)' : 'rgba(240,232,220,0.3)')
      c.restore()
    }
    const spread = air || flap
    const beatA = flap ? Math.sin(t * 15) * 0.45 : air && !diving ? Math.sin(t * 8) * 0.22 : 0
    // uzak kanat
    if (diving) wing(-1, -14, -2.6, 11, ST_D, false)
    else if (spread) wing(1, -15, -1.1 - beatA, 12, ST_D, false)
    else wing(-2, -15, out ? -3.6 : -2.3, 9, ST_D, false)
    // kuyruk: kıvrık, ucu ok
    const tw = Math.sin(t * (mad(mood) ? 8 : 2)) * 0.8
    stroke(c, [-6, -3.4, -9.6, -2.6, -11.4, -5.4 + tw * 0.5, -10, -8 + tw], 1.2, ST_D)
    fine(() => poly(c, [-10, -8 + tw, -11.6, -10 + tw, -8.6, -9.4 + tw], ST_D, SH))
    // uzak pençe
    fine(() => ell(c, 3.8, -1.4, 2.4, 1.4, ST_D, SH))
    // gövde: kambur, göğüs öne
    const by = -9.4
    blob(c, () => c.ellipse(-0.6, by, 7.2, 7.2 - sq * 0.4, -0.15, 0, Math.PI * 2), ST, shade(SH))
    dab(c, 2.4, by + 1.6, 3.2, 4.2, 'rgba(255,246,226,0.22)')
    for (let i = 0; i < 4; i++) hair(c, [0.4, by - 1 + i * 2, 4.6, by - 0.6 + i * 2], 0.3, 'rgba(70,62,60,0.35)')
    hair(c, [-4.6, by - 4.4, -3.2, by - 1.4, -4, by + 1.6], 0.35, CRACK)
    dab(c, -4.8, by + 3.4, 2.2, 1.1, MOSS)
    dab(c, -2.6, by - 5, 1.6, 0.8, LICHEN)
    // arka bacak: çömelmiş kalça, pençe
    blob(c, () => c.ellipse(-3.2, -4.2, 4.4, 3.6, 0.2, 0, Math.PI * 2), ST, shade(SH))
    fine(() => ell(c, -0.6, -1.2, 2.8, 1.4, ST, SH))
    for (const dx of [0.8, 2, 3]) stroke(c, [dx - 1, -0.8, dx, -0.1], 0.5, '#5e5854', false)
    // ön kol: taş atarken yukarı kalkar, dalışta öne uzanır
    const raise = toss ? (b.state === 'warn' ? 1 : 0.4 + Math.sin(t * 14) * 0.2) : 0
    const ax = diving ? 8.6 : 5 + raise * 1.2
    const ay = diving ? -6.4 : -1.6 - raise * 13
    stroke(c, [2.6, -11.6, (2.6 + ax) / 2 + 1.4, (-11.6 + ay) / 2 + (raise ? 0 : 1), ax, ay], 2.6, ST)
    fine(() => ell(c, ax + 0.4, ay - 0.2, 1.9, 1.4, ST, SH))
    for (const k of [-0.7, 0, 0.7]) stroke(c, [ax + 1.4, ay + k * 0.8, ax + 2.4, ay + k * 1.1 + 0.4], 0.45, '#5e5854', false)
    if (toss) fine(() => poly(c, [ax - 0.6, ay - 2.6, ax + 1.6, ay - 3.4, ax + 2.2, ay - 1.6, ax, ay - 1.2], '#c8c0b4', SH))
    // yakın kanat
    if (diving) wing(-2, -13, -2.8, 11.5, ST, true)
    else if (spread) wing(-2.6, -14.6, -2.2 + beatA, 12.5, ST, true)
    else wing(-4.2, -15.2, out ? 2.2 : 1.1, 9, ST, true)
    // baş: kare çeneli taş kafa, kaş çıkıntısı, kısa boynuzlar, sivri kulak, öne namlu; uykuda göğse düşer
    const hx = nap ? 4.2 : out ? 5 : 5.4
    const hy = nap ? -14 : out ? -14.6 : -17.2
    const tilt = out ? 0.2 + Math.sin(t * 3) * 0.06 : nap ? 0.18 : diving ? 0.1 : 0
    c.save()
    c.translate(hx, hy)
    c.rotate(tilt)
    for (const [x, k] of [[-2.6, 1], [0.2, 0.9]] as const) fine(() => poly(c, [x - 0.9, -3.6, x - 1.6 * k, -7.2, x + 0.9, -4], '#8e8880', SH))
    fine(() => poly(c, [-3.8, -1.6, -6.4, -4.4 - (out ? -2 : 0), -3.4, -3.4], ST_D, SH))
    blob(c, () => c.roundRect(-4, -4.4, 7.6, 7.4, 2.6), ST, shade(SH))
    // namlu: geniş burun, burun delikleri, ağız
    fine(() => blob(c, () => c.roundRect(1.6, -1.4, 5.4, 4.2, 1.6), '#b4aea4', shade(SH)))
    dab(c, 5.8, -0.6, 0.4, 0.3, 'rgba(50,40,40,0.75)')
    dab(c, 4.8, -0.8, 0.35, 0.25, 'rgba(50,40,40,0.6)')
    // kaş çıkıntısı: göze inmez
    stroke(c, [-2.6, -3.6, -0.4, -4.2, 1.6, -3.4], 0.7, ST_D, false)
    hair(c, [-3.4, 1.2, -2, 2.6], 0.3, CRACK)
    dab(c, -2.8, -3.4, 1.2, 0.5, MOSS)
    dab(c, -0.4 - LIT * 0.8, -3.1, 1.6, 0.5, 'rgba(255,250,236,0.4)')
    eye(c, 0.2, -1.2, mood === 'dizzy' ? 2.4 : 2.2, mood, t, '#3a3234')
    dab(c, -1.6, 1.4, 0.9, 0.5, BLUSH)
    mouth(c, 4.2, 2, 1.3, mood, t, '#3a3234')
    // yağmurda ağızdan oluk suyu
    if (flap)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 3 + i / 4)
        dab(c, 5.4 + k * 2.4, 2.8 + k * k * 9, 0.6, 0.9, 'rgba(150,210,240,0.8)')
      }
    aura(c, mood, t, -3.6, -3.2, 7, -0.6)
    c.restore()
    // yorgunken dökülen taş tozu
    if (out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.9 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -5 + i * 4, -18 + k * 14, 0.6, 0.5, '#c8c0b4')
        c.restore()
      }
    c.restore()
  },
  // Kanal Balıkçılı: dev gri balıkçıl; ak boyunda kara benek çizgisi, kara tepe tüyü, sarı hançer gaga, uzun ince bacaklar.
  // Koşarken boynu öne uzanır, dalarken kanatları açılır, ringa fırlatmadan önce boynunu S gibi geri çeker; yorulunca çöker,
  // boynu bükülüp sarkar
  amsterdam: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const act = b.state === 'warn' || b.state === 'attack'
    const run = b.move === 'charge' && b.state === 'attack' && !air
    const coil = b.move === 'volley' && b.state === 'warn'
    const fling = b.move === 'volley' && b.state === 'attack'
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const crouch = b.state === 'warn' && !coil && !air
    const sit = out || nap
    const GREY = out ? '#b4bcc4' : '#aab2bc'
    const GREY_D = '#848c98'
    const SH = '#5a6274'
    const WHITE = '#f4f2ec'
    const LEG = '#c8a85a'
    const BEAK = '#f0b83a'
    c.save()
    c.scale(b.w / 24, b.h / 26)
    if (!air) dab(c, 0, 0, 10, 1.2, 'rgba(36,26,30,0.28)')
    // bacaklar: uzun ince, diz arkaya; koşuda sırayla
    const hip = sit ? -4 : crouch ? -9 : -11
    const p = t * 14
    const legAt = (k: number, col: string) => {
      let fx = k ? 1.6 : -1.2
      let fy = 0
      if (run) {
        fx = Math.sin(p + k * Math.PI) * 3.6
        fy = -Math.max(0, Math.cos(p + k * Math.PI)) * 2.4
      } else if (air) {
        fx = -5 - k * 1.4
        fy = hip + 3
      }
      const kx = (fx + (k ? 0.6 : -0.4)) / 2 - (sit ? 3 : 1.6)
      const ky = (hip + fy) / 2
      stroke(c, [k ? 0.6 : -0.4, hip, kx, ky, fx, fy], 0.9, col)
      if (!air) for (const d of [-1, 0.2, 1.4]) stroke(c, [fx, fy - 0.2, fx + d * 1.2, fy + 0.1], 0.4, col, false)
    }
    if (!sit) legAt(1, '#a88a44')
    // kuyruk
    poly(c, [-6, hip - 6.4, -9.6, hip - 4.6, -6.4, hip - 3.6], GREY_D, SH)
    // uzak kanat açıkken
    const spread = air || (act && b.move === 'dive')
    const beatA = air && !diving ? Math.sin(t * 9) * 0.3 : diving ? -0.3 : 0
    const wing = (sx: number, sy: number, a: number, len: number, col: string) => {
      c.save()
      c.translate(sx, sy)
      c.rotate(a)
      blob(
        c,
        () => {
          c.moveTo(0, -2.2)
          c.quadraticCurveTo(len * 0.6, -3.6, len, -1)
          c.lineTo(len * 0.9, 0.4)
          c.lineTo(len * 0.95, 1.4)
          c.lineTo(len * 0.78, 1.8)
          c.quadraticCurveTo(len * 0.3, 3.4, 0, 2.4)
        },
        col,
        shade(SH),
      )
      // kara kalem tüyleri
      fine(() => poly(c, [len * 0.72, -1.6, len, -1, len * 0.95, 1.4, len * 0.78, 1.8], '#3a3e4a'))
      c.restore()
    }
    if (spread) wing(1, hip - 8, -2.4 + beatA, 13, GREY_D)
    // gövde: yatay damla
    const by = hip - 4.4
    blob(c, () => c.ellipse(-1, by, 6.4, 4.2, run ? 0.15 : -0.1, 0, Math.PI * 2), GREY, shade(SH))
    dab(c, -1.6 - LIT * 1.2, by - 2.4, 3.4, 0.9, 'rgba(255,255,255,0.28)')
    dab(c, 3.2, by + 1.6, 2.4, 2, '#e8e6de')
    for (let i = 0; i < 3; i++) hair(c, [2 + i * 1.1, by + 2.6, 2.6 + i * 1.1, by + 3.8], 0.3, 'rgba(60,64,80,0.5)')
    if (!spread) {
      // katlı kanat: sırtta koyu kenar
      blob(c, () => c.ellipse(-2.8, by - 0.6, 4.4, 2.4, -0.12, 0, Math.PI * 2), GREY_D, shade(SH))
      hair(c, [-6.6, by + 0.4, -2, by + 1], 0.6, '#3a3e4a')
      for (let i = 0; i < 3; i++) hair(c, [-5 + i * 1.6, by - 1.8, -4 + i * 1.6, by + 0.2], 0.3, 'rgba(240,244,250,0.45)')
    }
    if (!sit) legAt(0, LEG)
    // boyun: koşuda öne yatık, sarmada S, fırlatmada uzanır, otururken sarkar
    let nk: number[]
    if (run || diving) nk = [3.4, by - 1.4, 7, by - 2.4, 10, by - 3]
    else if (coil) nk = [3.4, by - 1.6, 5.6, by - 5, 2.4, by - 8, 4.4, by - 11]
    else if (fling) nk = [3.4, by - 1.6, 6, by - 6, 6.8, by - 11, 8.4, by - 14]
    else if (sit) nk = [3.2, by - 1.4, 6.2, by - 4, 7.4, by - 1.2, 8.2, by + 0.6]
    else nk = [3.4, by - 1.6, 5.4, by - 5.4, 3.6, by - 9.4, 5.4, by - 12.6]
    stroke(c, nk, 2.4, WHITE)
    for (let i = 2; i < nk.length - 2; i += 2) dab(c, nk[i] + 0.6, nk[i + 1] + 0.4, 0.3, 0.6, 'rgba(40,40,56,0.6)')
    const hx = nk[nk.length - 2]
    const hy = nk[nk.length - 1]
    c.save()
    c.translate(hx, hy)
    c.rotate(run || diving ? 0.15 : sit ? 0.5 : fling ? -0.25 : 0)
    // kara tepe tüyü: sallanır
    const pl = Math.sin(t * 3) * 0.4 + (run ? 1.2 : 0)
    stroke(c, [-1.6, -1.6, -4.6 - pl, -1.4 + pl * 0.3, -6.4 - pl, -0.2], 0.6, '#2a2c36', false)
    blob(c, () => c.ellipse(0, 0, 3.4, 2.8, 0, 0, Math.PI * 2), WHITE, shade('#8a8e98'))
    dab(c, -0.8, -1.8, 2.6, 0.9, '#2a2c36')
    // gaga: uzun hançer; fırlatmada açık, ucunda ringa
    const gape = fling ? 0.9 + Math.sin(t * 16) * 0.3 : mood === 'angry' ? 0.5 : 0
    fine(() => poly(c, [2.2, -0.8, 9.8, 0.2 - gape * 0.6, 2.4, 0.6], BEAK, '#9a6a18'))
    fine(() => poly(c, [2.4, 0.6, 9.2, 0.6 + gape, 2.2, 1.4], '#e0a030', '#9a6a18'))
    if (fling) fine(() => ell(c, 9.4, 0.4, 1.8, 0.7, '#c4d2dc', '#3e6488', 0.3))
    dab(c, 4, -0.5, 1.8, 0.3, 'rgba(255,250,220,0.7)')
    eye(c, 0.4, -0.3, mood === 'dizzy' ? 2.3 : 2.15, mood, t, '#2a2c36')
    dab(c, 0.6, 1.8, 0.8, 0.45, BLUSH)
    if (!fling) mouth(c, 3.4, 2.6, 0.9, mood, t, '#2a2c36')
    aura(c, mood, t, -2.6, -2.4, 9.6, -0.2)
    c.restore()
    // yakın kanat
    if (spread) wing(-1, hip - 7.4, -2.7 - beatA * 0.6, 13.5, GREY)
    c.restore()
  },
  // Prag Golemi: ırmak kilinden yoğrulmuş iri dev; kızıl-kahve kil, parmak izi oyukları, kuruyup çatlamış omuzlar, kare
  // yumruklar, küçük baş; alnında ışıyan harf (yorulunca söner). Sıçramadan önce çöker, yere vururken iki yumruğunu kaldırır,
  // yorulunca oturur, harfi kararır
  prag: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const lift = b.move === 'sweep' && b.state === 'warn' && !air
    const slam = b.move === 'sweep' && b.state === 'attack' && !air
    const crouch = b.state === 'warn' && !lift && !air
    const sit = out || nap
    const CLAY = out ? '#b07a52' : '#a8704a'
    const CLAY_D = '#7e4e32'
    const SH = '#3a2218'
    const DRY = 'rgba(236,208,162,0.5)'
    const CRACK = 'rgba(70,36,22,0.55)'
    const PRINT = 'rgba(90,50,30,0.35)'
    c.save()
    c.scale(b.w / 30, b.h / 30)
    if (!air) dab(c, 0, 0, 14, 1.4, 'rgba(36,26,30,0.3)')
    // yere vuruşta iki yana kil tozu
    if (slam)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 2.4 + i / 6)
        const s = i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 0.8 * (1 - k)
        dab(c, s * (10 + k * 8), -1.4 - Math.sin(k * Math.PI) * 4, 1.6 + k * 2, 1 + k, i % 3 ? '#c89a74' : '#a8704a')
        c.restore()
      }
    const drop = sit ? 7 : crouch ? 3 : 0
    const breath = out ? Math.sin(t * 8) * 0.4 : nap ? Math.sin(t * 1.8) * 0.3 : 0
    // bacaklar: kalın kütük
    if (!sit) {
      for (const [x, col] of [[3.4, CLAY_D], [-3.4, CLAY]] as const) {
        const step = !air && !crouch && !slam && !lift ? Math.sin(t * 3 + (x > 0 ? Math.PI : 0)) * 0.6 : 0
        blob(c, () => c.roundRect(x - 2.8, -9 + drop * 0.5, 5.6, 9 - drop * 0.5 - Math.max(0, step), 1.6), col, shade(SH))
        fine(() => blob(c, () => c.roundRect(x - 3.4, -2.2 - Math.max(0, step), 6.8, 2.4, 1), CLAY_D, shade(SH)))
      }
    } else {
      for (const x of [-6, 6]) blob(c, () => c.ellipse(x, -2.4, 4.6, 2.6, 0, 0, Math.PI * 2), CLAY_D, shade(SH))
    }
    // gövde: geniş, kare omuzlu fıçı
    const top = -27 + drop
    const body = () => c.roundRect(-9, top + 4, 18, 18 - drop * 0.2 + breath, 5)
    blob(c, body, CLAY, shade(SH))
    dab(c, -4 - LIT * 1.4, top + 7, 3.6, 1.4, DRY)
    for (const [x, y] of [[-5, 8], [3, 11], [-2, 15], [5, 16], [0, 9]] as const) dab(c, x, top + y, 0.9, 0.7, PRINT)
    hair(c, [-6.4, top + 5, -5.2, top + 8, -6.2, top + 10.6], 0.4, CRACK)
    hair(c, [6, top + 6, 4.8, top + 8.4], 0.4, CRACK)
    hair(c, [-8, top + 15, 8, top + 15.4], 0.5, 'rgba(70,36,22,0.35)')
    // kollar: dururken yanda, kaldırınca başın üstünde, vururken yerde
    const arm = (s: number, col: string) => {
      const sx = s * 8.6
      const sy = top + 7
      let fx: number
      let fy: number
      if (lift) {
        fx = s * 5
        fy = top - 6 + Math.sin(t * 20) * 0.4
      } else if (slam) {
        fx = s * 11
        fy = -2.4
      } else if (sit) {
        fx = s * 9
        fy = -3
      } else if (crouch) {
        fx = s * 10
        fy = top + 17
      } else {
        fx = s * 10.6
        fy = top + 18 + Math.sin(t * 1.4 + s) * 0.4
      }
      stroke(c, [sx, sy, (sx + fx) / 2 + s * 1.6, (sy + fy) / 2, fx, fy], 4.6, col)
      blob(c, () => c.roundRect(fx - 2.8, fy - 2.4, 5.6, 4.8, 1.6), col, shade(SH))
      hair(c, [fx - 1.6, fy - 0.6, fx + 1.6, fy - 0.6], 0.35, 'rgba(70,36,22,0.45)')
      dab(c, fx - LIT * 1.2, fy - 1.6, 1.4, 0.5, DRY)
    }
    arm(-1, CLAY_D)
    // baş: gövdeye gömük, küçük; alnında harf
    const hx = 1
    const hy = top + 1 + (sit ? 2 : 0)
    const tilt = out ? Math.sin(t * 2.6) * 0.1 + 0.08 : nap ? 0.14 : 0
    c.save()
    c.translate(hx, hy)
    c.rotate(tilt)
    blob(c, () => c.roundRect(-5.6, -5.4, 11.2, 9.8, 3.6), CLAY, shade(SH))
    dab(c, -2.6 - LIT * 0.8, -4.2, 2.6, 0.8, DRY)
    hair(c, [3.4, -4.6, 4.2, -2.6], 0.35, CRACK)
    // alın harfi: uyanıkken ılık altın ışık, yorgunken kararır
    const lit = out || nap ? 0.15 : mad(mood) ? 0.9 + Math.sin(t * 14) * 0.1 : 0.7
    if (lit > 0.3) dab(c, 0, -3.4, 2.6, 1.4, `rgba(255,214,120,${(lit * 0.35).toFixed(3)})`)
    const glyph = lit > 0.3 ? `rgba(255,226,140,${lit.toFixed(3)})` : 'rgba(80,40,24,0.7)'
    hair(c, [-1.4, -4.6, 1.4, -2.2], 0.55, glyph)
    hair(c, [-1.3, -2.4, -0.6, -3.4], 0.5, glyph)
    hair(c, [1.2, -4.4, 0.6, -3.6], 0.5, glyph)
    eye(c, -2.2, -0.4, mood === 'dizzy' ? 2.4 : 2.2, mood, t, '#3a2218')
    eye(c, 2.6, -0.4, mood === 'dizzy' ? 2.4 : 2.2, mood, t, '#3a2218')
    for (const x of [-3.8, 4.2]) dab(c, x, 1.8, 0.9, 0.5, BLUSH)
    face(c, 0.2, 2.6, 1.4, mood, t, -5, -3)
    c.restore()
    arm(1, CLAY)
    // yorgunken omuzdan dökülen kuru kil kırıntıları
    if (out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.8 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -7 + i * 7, top + 6 + k * 16, 0.7, 0.6, '#c89a74')
        c.restore()
      }
    c.restore()
  },
  // Çift Başlı Kartal: saray kapısının armasından inmiş altın kartal; iki baş iki yana bakar, başlarda küçük taç, göğüste
  // kırmızı-ak arma kalkanı, yukarı kalkık arma kanatları, kuyruk yelpazesi. Dalarken kanatlar dümdüz açılır, nota yağdırırken
  // çırpar, yere vururken kanatlarını indirir; yorulunca iki başı birden önüne eğilir
  viyana: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const act = b.state === 'warn' || b.state === 'attack'
    const flap = b.move === 'rain' && act
    const strike = b.move === 'sweep' && b.state === 'attack' && !air
    const raise = b.move === 'sweep' && b.state === 'warn' && !air
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const crouch = b.state === 'warn' && !flap && !raise && !air
    const bow = out || nap
    const GOLD = out ? '#e4b84e' : '#e8b84a'
    const GOLD_D = '#b8862a'
    const SH = '#4a3010'
    const SHINE = 'rgba(255,246,200,0.6)'
    c.save()
    c.scale(b.w / 30, b.h / 26)
    if (!air) dab(c, 0, 0, 12, 1.3, 'rgba(36,26,30,0.28)')
    const sq = crouch ? 1.5 : bow ? 1.2 : 0
    c.translate(0, sq)
    // kanat açısı: arma duruşunda yukarı kalkık; çırpışta iner kalkar; vuruşta aşağı
    let wa = -0.5
    if (air || flap) wa = -0.4 + Math.sin(t * (flap ? 15 : 8)) * 0.45
    if (diving) wa = -0.05
    if (raise) wa = -0.85 + Math.sin(t * 22) * 0.04
    if (strike) wa = 0.45
    if (bow) wa = 0.5
    const wing = (s: number, col: string) => {
      c.save()
      c.translate(s * 4, -13)
      c.scale(s * 1.15, 1.1)
      c.rotate(wa)
      blob(
        c,
        () => {
          c.moveTo(0, -2.4)
          c.quadraticCurveTo(6, -6, 11.6, -4.6)
          c.lineTo(12.4, -2.6)
          c.lineTo(10.6, -1.8)
          c.lineTo(11.8, 0)
          c.lineTo(9.6, 0.6)
          c.lineTo(10.6, 2.6)
          c.lineTo(8, 2.8)
          c.lineTo(8.4, 4.6)
          c.lineTo(5.4, 4.2)
          c.quadraticCurveTo(2.4, 4.4, 0, 2.6)
        },
        col,
        shade(SH),
      )
      for (const [x0, y0, x1, y1] of [[3, -2.6, 10.4, -3.4], [3, -0.6, 9.4, -0.6], [2.6, 1.2, 7.4, 2.2]] as const) hair(c, [x0, y0, x1, y1], 0.35, 'rgba(120,80,20,0.6)')
      hair(c, [0.6, -2.2, 6, -5, 11.2, -4.4], 0.4, SHINE)
      c.restore()
    }
    wing(1, GOLD_D)
    // kuyruk yelpazesi ve pençeler
    poly(c, [-3.4, -6, 3.4, -6, 4.6, -1.6, 2, -2.6, 0, -1, -2, -2.6, -4.6, -1.6], GOLD_D, SH)
    for (const s of [-1, 1]) {
      stroke(c, [s * 2, -6, s * 3.4, -2.6], 1, GOLD_D)
      for (const d of [-0.8, 0, 0.8]) stroke(c, [s * 3.4, -2.6, s * 3.4 + d * 1.2 + s * 0.6, -1.2], 0.45, '#8a5a1a', false)
    }
    // gövde
    const body = () => c.ellipse(0, -11, 5.2, 6.4, 0, 0, Math.PI * 2)
    blob(c, body, GOLD, shade(SH))
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) hair(c, [s * 1.2, -15 + i * 2.2, s * 3.6, -14 + i * 2.2], 0.3, 'rgba(140,90,20,0.45)')
    // arma kalkanı: kırmızı-ak-kırmızı
    fine(() => blob(c, () => {
      c.moveTo(-2.4, -13.4)
      c.lineTo(2.4, -13.4)
      c.lineTo(2.4, -10.4)
      c.quadraticCurveTo(2.2, -8.2, 0, -7.4)
      c.quadraticCurveTo(-2.2, -8.2, -2.4, -10.4)
    }, '#c83a3a'))
    c.fillStyle = '#f8f2e6'
    c.fillRect(-2.3, -11.6, 4.6, 1.3)
    wing(-1, GOLD)
    // iki baş: uzun boyunlar yanlara kıvrılır, her biri dışa bakar; yorgunken önüne eğilir
    const head = (s: number) => {
      const nx = s * 6.2
      const ny = bow ? -15.4 : -18.6
      stroke(c, [s * 1.2, -15.4, s * 3, -19.4, nx, ny], 2.2, GOLD)
      c.save()
      c.translate(nx, ny - 1.4)
      c.scale(s, 1)
      c.rotate(bow ? 0.7 : diving ? 0.25 : 0)
      // taç
      fine(() => poly(c, [-1.8, -2.4, -1.8, -4.4, -0.9, -3.4, 0, -4.8, 0.9, -3.4, 1.8, -4.4, 1.8, -2.4], '#f6d468', SH))
      dab(c, 0, -3.6, 0.35, 0.35, '#c83a3a')
      blob(c, () => c.ellipse(0, 0, 3, 2.8, 0, 0, Math.PI * 2), GOLD, shade(SH))
      dab(c, -1.2, -1.6, 1.4, 0.5, SHINE)
      // kanca gaga; saldırıda açık, kırmızı dil
      const gape = mood === 'angry' ? 0.8 : 0
      if (gape) fine(() => poly(c, [2, 0.6, 4.4, 1.6 + gape, 2.4, 1.8], '#c83a3a'))
      fine(() => poly(c, [1.8, -1.2, 4.2, -0.6, 5, 0.8, 4, 1.2 - gape * 0.4, 2.2, 0.8], '#f0962e', '#7a3a10'))
      eye(c, 0.2, -0.4, mood === 'dizzy' ? 2.3 : 2.15, mood, t, '#3a2410')
      dab(c, -0.6, 1.6, 0.7, 0.4, BLUSH)
      if (!gape) mouth(c, 2.6, 2.2, 0.8, mood, t, '#3a2410')
      c.restore()
    }
    head(-1)
    head(1)
    aura(c, mood, t, -8.6, -22.4, 10.8, -20.4)
    // nota yağdırırken kanatlardan dökülen altın tozu
    if (flap)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 1.6 + i / 4)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, (i % 2 ? 1 : -1) * (6 + i * 2), -16 + k * 12, 0.5, 0.5, '#fff0b0')
        c.restore()
      }
    c.restore()
  },
  // Mozaik Ejder: Park Güell merdivenindeki çeşme semenderi; yassı uzun gövde, kısa yaygın bacaklar, kıvrık kuyruk, sırtta
  // turuncu çini tarak, başı kalkık ve ağzı açık (çeşme ağzı). Pulları trencadís: harç zemininde turkuaz, kobalt, sarı, turuncu,
  // yeşil, kırmızı kırık çini. Toslarken başını indirip pençeleriyle kayar, çini fırlatmadan önce başını geri atar, sıçramadan
  // önce çöker; yorulunca pulları söner, çenesi yere iner, ağzından çeşme suyu damlar
  barselona: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const run = b.move === 'charge' && b.state === 'attack' && !air
    const rear = b.move === 'volley' && b.state === 'warn'
    const spit = b.move === 'volley' && b.state === 'attack'
    const crouch = b.state === 'warn' && !rear && !air
    const low = out || nap
    const GROUT = '#f2e8d2'
    const SH = '#2c3c62'
    // pullar: yorgunken solar (harç zemine çalar)
    const TILE = out ? ['#7ab8b0', '#6a80b0', '#e0cc8a', '#e0a070', '#9ab88a', '#d08a80'] : ['#2fb8b0', '#2c62c8', '#f6c835', '#f08a2a', '#6cbc4a', '#e0443a']
    c.save()
    c.scale(b.w / 30, b.h / 23.4)
    const sq = crouch ? 1.5 : low ? 1.4 : 0
    // bacak: kalça gövdede, dirsek yukarı-dışa (semender duruşu), üç parmak; koşuda sırayla, havada iki yana açılır
    const p = t * 15
    const leg = (x: number, ph: number, col: string, fwd: number) => {
      const hy = -5.4 + sq
      let fx = x + fwd * 1.8
      let fy = 0
      if (run) {
        fx += Math.sin(p + ph) * 2.2
        fy = -Math.max(0, Math.cos(p + ph)) * 1.6
      } else if (air) {
        fx = x + fwd * 3.6
        fy = -3.4
      }
      const kx = (x + fx) / 2 + fwd * 1.4
      const ky = (hy + fy) / 2 - 1
      stroke(c, [x, hy, kx, ky, fx, fy - 0.7], 1.6, col)
      for (const d of [-1, 0, 1]) stroke(c, [fx, fy - 0.6, fx + fwd * 1 + d * 0.9, fy - 0.1], 0.55, col, false)
    }
    // uzak bacaklar ve kuyruk (gövdenin arkasında)
    leg(-5.6, Math.PI * 0.5, '#2a8a86', -1)
    leg(6.6, Math.PI * 1.5, '#2a8a86', 1)
    const tw = Math.sin(t * (mad(mood) ? 7 : 1.8)) * 0.7
    const tl = air ? -2.2 : low ? 1.2 : 0
    stroke(c, [-9.4, -6.6 + sq, -12.4, -5.8 + sq, -14.2 + tw * 0.3, -3.8 + tl], 2.2, '#2fb8b0')
    stroke(c, [-14.2 + tw * 0.3, -3.8 + tl, -15.6 + tw * 0.5, -2.4 + tl, -15.4 + tw * 0.6, -1.2 + tl], 1.1, '#2fb8b0')
    for (const [x, y, k] of [[-11.6, -6, 2], [-13.4, -4.8, 1]] as const) shard(c, x, y + sq, 0.65, x, TILE[k])
    // gövde: harç zemin, üstüne kırık çini, sonra hacim (gölge ve kenar ışığı mozaiğin de üstüne biner)
    const bx = run ? 0.6 : 0
    const body = () => c.ellipse(-2 + bx, -7.2 + sq, 9.8, 4.9 - sq * 0.25, -0.04, 0, Math.PI * 2)
    inkBlob(c, body, GROUT)
    for (const [x, y, s, r, k] of MOSAIC) shard(c, x + bx, y + sq, s, r, TILE[k])
    // karın: açık sarı şerit
    dab(c, -1.6 + bx, -3 + sq, 6.4, 0.8, out ? 'rgba(240,226,170,0.7)' : 'rgba(250,220,110,0.8)')
    volume(c, body, shade(SH))
    // sırt tarağı: turuncu çini yumruları
    for (let i = 0; i < 6; i++) {
      const x = -9.2 + i * 2.9
      const y = -7.2 + sq - 4.9 * Math.sqrt(Math.max(0, 1 - ((x + 2) / 9.8) ** 2)) + 0.4
      fine(() => ell(c, x + bx, y - 0.6, 1.1, 1.3 - (i % 2) * 0.3, out ? '#e8b080' : i % 2 ? '#f6c835' : '#f69434'))
      dab(c, x + bx - LIT * 0.35, y - 1.1, 0.45, 0.3, 'rgba(255,248,220,0.7)')
    }
    // yakın bacaklar
    leg(-7.6, 0, '#38c8bc', -1)
    leg(4.4, Math.PI, '#38c8bc', 1)
    // baş: duruma göre yerini ve açısını alır; boyun gövdeden başa uzanan mozaik şerit
    let hx = 8.6
    let hy = -12.4
    let ha = 0
    if (run) [hx, hy, ha] = [9.8, -9.4, 0.18]
    else if (rear) [hx, hy, ha] = [7.4, -15, -0.4 + Math.sin(t * 22) * 0.03]
    else if (spit) [hx, hy, ha] = [9.4, -13.4, -0.18]
    else if (low) [hx, hy, ha] = [9.6, -5.8, 0.22]
    else if (crouch) [hx, hy, ha] = [8.8, -10.6, 0.08]
    hx += bx
    stroke(c, [5 + bx, -8.4 + sq, (5 + hx) / 2 + 0.6, (hy - 8.4 + sq) / 2 - 0.4, hx - 1.2, hy + 1], 4.4, '#2fb8b0')
    shard(c, (5 + hx) / 2, (hy - 8.4 + sq) / 2 - 0.2, 0.8, 1, TILE[2])
    shard(c, hx - 2, hy + 1.4, 0.7, 2, TILE[1])
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    const HEAD = out ? '#ecd696' : '#fad04a'
    const HEAD_D = '#a8721c'
    const gape = spit ? 1.9 + Math.sin(t * 16) * 0.3 : mood === 'angry' ? 1.5 : 0
    // alt çene: menteşeden açılır
    c.save()
    c.translate(1.2, 0.9)
    c.rotate(gape * 0.2)
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(0, 0)
          c.lineTo(6.2, -0.1)
          c.quadraticCurveTo(5.8, 1.9, 0.6, 1.9)
        },
        out ? '#e0b87a' : '#f0a838',
        shade(HEAD_D),
      ),
    )
    c.restore()
    if (gape) {
      // ağız içi ve çiniden dişler
      fine(() => poly(c, [1.4, 0.6, 7, 0.2, 6.6, 0.9 + gape * 1.1, 1.6, 1.4 + gape * 0.3], GOB))
      dab(c, 4, 1.3 + gape * 0.5, 1.6, 0.4, TONGUE)
      for (const x of [3, 4.6, 6]) poly(c, [x - 0.4, 0.4, x + 0.4, 0.4, x, 1.1], '#fffaf0')
      if (spit) fine(() => poly(c, [6.2, -0.4, 8, 0, 7.6, 1.6, 5.8, 1.2], TILE[0], SH))
    }
    // kafatası ve üst çene (yuvarlak burun)
    blob(
      c,
      () => {
        c.moveTo(-4.4, 0.6)
        c.quadraticCurveTo(-4.6, -3.8, -0.6, -4.2)
        c.quadraticCurveTo(4.2, -4.4, 7.4, -1.8)
        c.quadraticCurveTo(8.4, -0.6, 7.2, 0.6)
        c.lineTo(1, 1.2)
        c.quadraticCurveTo(-3, 2.4, -4.4, 0.6)
      },
      HEAD,
      shade(HEAD_D),
    )
    // başta mavi ve turuncu çini lekeleri (Park Güell ejderinin yüzü)
    for (const [x, y, k] of [[-2.6, -1.2, 1], [-1, 0.2, 3], [2.6, -2.6, 1], [4.4, -1.2, 0], [-3.2, -2.8, 4]] as const) shard(c, x, y, 0.75, x * 2, TILE[k])
    dab(c, 6.6, -1.4, 0.4, 0.3, 'rgba(70,40,10,0.7)')
    gloss(c, 1, -2.6, -2.4, -0.6, 1.4, 0.4)
    // gözün oturduğu tümsek: kafanın üstünde
    fine(() => ell(c, 0.2, -3.6, 2.8, 2.6, HEAD))
    eye(c, 0.4, -3.6, mood === 'dizzy' ? 2.4 : 2.2, mood, t, '#4a2c10')
    dab(c, 2.6, -0.6, 0.9, 0.45, BLUSH)
    if (!gape) mouth(c, 4.6, 1.2, 1.1, mood, t, '#5a3410')
    // yorgunken çeşme ağzından su damlar
    if (out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 1.6 + i / 3)
        dab(c, 7 + k * 0.6, 1.4 + k * k * 5, 0.5, 0.75, 'rgba(150,214,240,0.85)')
      }
    aura(c, mood, t, -3, -4.4, 7.8, -1.4)
    c.restore()
    c.restore()
  },
  // Belém Gergedanı: Belém Kulesi'nin duvarından kopmuş oyma kireçtaşı gergedan (1515'te Lizbon'a gelen ilk gergedanın
  // anısı); güneşte ağarmış sıcak taş, zırh katları Manuel üslubu halat oymasıyla ayrılır, bacaklarda pul kabartma, burunda
  // iri boynuz, omuzda küçük ikinci boynuz, liken ve yosun lekeleri. Toslarken başını indirip dörtnala koşar, çini fırlatmadan
  // önce boynuzunun ucunda azulejo dengeler ve başını yukarı savurur, yere vurmadan önce ön ayağını kaldırır; yorulunca çöker,
  // çenesi ve boynuzu yere iner
  lizbon: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const run = b.move === 'charge' && b.state === 'attack' && !air
    const aim = b.move === 'throw' && b.state === 'warn'
    const toss = b.move === 'throw' && b.state === 'attack'
    const lift = b.move === 'sweep' && b.state === 'warn' && !air
    const stamp = b.move === 'sweep' && b.state === 'attack' && !air
    const crouch = b.state === 'warn' && !aim && !lift && !air
    const low = out || nap
    const ST = out ? '#d4c6a6' : '#dfcca6'
    const ST_D = '#b09a76'
    const SH = '#4e4038'
    const ROPE = 'rgba(150,128,96,0.9)'
    const NOTCH = 'rgba(96,74,50,0.75)'
    const CRACK = 'rgba(96,74,56,0.5)'
    const MOSS = 'rgba(104,128,70,0.55)'
    const LICHEN = 'rgba(214,176,90,0.5)'
    c.save()
    c.scale(b.w / 30, b.h / 24)
    // yere vuruşta iki yana taş tozu
    if (stamp)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 2.4 + i / 6)
        const s = i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 0.8 * (1 - k)
        dab(c, s * (11 + k * 8), -1.4 - Math.sin(k * Math.PI) * 4, 1.6 + k * 2, 1 + k, i % 3 ? '#efe4cc' : '#cbbd9c')
        c.restore()
      }
    const sq = low ? 2.2 : crouch || aim ? 1 : 0
    // yere vurmadan önce arkaya yaslanır (arka ayak yerde kalır)
    if (lift) {
      c.translate(-9, 0)
      c.rotate(-0.07)
      c.translate(9, 0)
    }
    // bacak: kalın taş kütük, tırnaklı ayak; dörtnalda sırayla öne arkaya, havada toplanır
    const p = t * 13
    const leg = (x: number, ph: number, col: string, raise = 0) => {
      let fx = x
      let fy = 0
      if (run) {
        fx += Math.sin(p + ph) * 2.4
        fy = -Math.max(0, Math.cos(p + ph)) * 1.8
      } else if (air) {
        fx += ph < Math.PI ? 1.6 : -1.6
        fy = -2.4
      }
      if (raise) {
        fx += 1.6 * raise
        fy = -5.2 * raise + Math.sin(t * 22) * 0.2
      }
      if (low) {
        // çökmüş: bacaklar gövdenin altına katlanır
        blob(c, () => c.ellipse(x + 0.6, -2.2, 3.4, 2.2, 0, 0, Math.PI * 2), col, shade(SH))
        return
      }
      stroke(c, [x, -8 + sq, (x + fx) / 2 + (raise ? 1.6 : 0), (-8 + sq + fy) / 2, fx, fy - 1.6], 4.2, col)
      fine(() => blob(c, () => c.roundRect(fx - 2.4, fy - 2.4, 4.8, 2.4, 1), col, shade(SH)))
      for (const d of [-1.3, 0, 1.3]) dab(c, fx + d + 0.3, fy - 0.6, 0.55, 0.4, 'rgba(120,100,76,0.7)')
      for (const [ox, oy] of [[-0.6, -4], [0.8, -5.4], [-0.2, -6.4]] as const) dab(c, (x + fx) / 2 + ox, (-8 + sq + fy) / 2 + oy * 0.4, 0.45, 0.45, 'rgba(150,128,96,0.55)')
    }
    leg(-6.4, Math.PI * 0.5, ST_D)
    leg(6.4, Math.PI * 1.5, ST_D)
    // kısa kuyruk, ucu püsküllü
    const tw = Math.sin(t * (mad(mood) ? 9 : 2.2)) * 0.6
    stroke(c, [-11.6, -13 + sq, -13.4, -11.4 + sq + tw, -13.6, -9 + sq + tw], 0.9, ST_D)
    dab(c, -13.6, -8.6 + sq + tw, 0.7, 1, '#8a7a5e')
    // gövde: iri fıçı, sırtta hafif tümsek
    const body = () => {
      c.moveTo(-12, -9 + sq)
      c.quadraticCurveTo(-12.6, -16.4 + sq, -6, -17.6 + sq)
      c.quadraticCurveTo(0, -19.6 + sq, 5.4, -16.6 + sq)
      c.quadraticCurveTo(9.4, -14.4 + sq, 8.8, -9.4 + sq)
      c.quadraticCurveTo(8.2, -4.4 + sq, 1, -4.2 + sq)
      c.lineTo(-6, -4.2 + sq)
      c.quadraticCurveTo(-12, -4.4 + sq, -12, -9 + sq)
    }
    blob(c, body, ST, shade(SH))
    // zırh katları: omuz ve kalça kıvrımı halat oymasıyla, sırt boyunca ince halat
    rope(c, [3.6, -17.4 + sq, 2.2, -13 + sq, 2.6, -8.6 + sq, 4, -4.8 + sq], ROPE, NOTCH)
    rope(c, [-6.4, -17.8 + sq, -7.6, -13.4 + sq, -7.2, -8.6 + sq, -5.6, -4.8 + sq], ROPE, NOTCH)
    rope(c, [-6.2, -15.6 + sq, -0.4, -16.6 + sq, 3, -15.2 + sq], ROPE, NOTCH)
    // kalçada pul kabartma, gövdede çatlak, liken, yosun
    for (const [x, y] of [[-10, -12], [-9, -10], [-10.4, -8.6], [-8.8, -7.6], [-9.6, -14], [-8.4, -12.4]] as const) dab(c, x, y + sq, 0.6, 0.55, 'rgba(150,128,96,0.5)')
    hair(c, [-2.4, -9 + sq, -1.2, -7.4 + sq, -2, -5.8 + sq], 0.35, CRACK)
    dab(c, -3, -16 + sq, 1.8, 0.7, LICHEN)
    dab(c, -10.4, -6 + sq, 1.6, 0.8, MOSS)
    dab(c, -2.4 - LIT * 1.2, -15.4 + sq, 3.4, 1, 'rgba(255,250,232,0.4)')
    // yıllanmış taşın alt yarısında koyu patina
    dab(c, -1.8, -5.8 + sq, 8.6, 1.3, 'rgba(140,110,76,0.22)')
    // omuzdaki küçük ikinci boynuz (oymacının efsanevi gergedanında olduğu gibi)
    fine(() => poly(c, [4.8, -16.8 + sq, 5.4, -20 + sq, 6.8, -16 + sq], '#cfc0a0', SH))
    // yakın bacaklar
    leg(-8, 0, ST)
    leg(4.4, Math.PI, ST, lift ? 1 : 0)
    // baş: duruma göre iner, savrulur ya da yere düşer
    let hx = 10
    let hy = -11.4
    let ha = 0
    if (run) [hx, hy, ha] = [10.6, -9.2, 0.34]
    else if (aim) [hx, hy, ha] = [9.8, -9.4, 0.3]
    else if (toss) [hx, hy, ha] = [9.8, -12.2, -0.42]
    else if (lift) [hx, hy, ha] = [9.8, -12, -0.16]
    else if (stamp) [hx, hy, ha] = [10, -10.4, 0.12]
    else if (out) [hx, hy, ha] = [9.8, -6.2, 0.72]
    else if (nap) [hx, hy, ha] = [9.8, -7, 0.42]
    else if (crouch) [hx, hy, ha] = [10, -10, 0.22]
    hy += sq * 0.4
    c.save()
    c.translate(hx - 0.8, hy)
    c.rotate(ha)
    c.scale(1.16, 1.16)
    // kulak: yaprak biçimi, ara sıra seğirir
    const ear = nap ? 0.5 : Math.sin(t * 3.4) > 0.95 ? -0.3 : 0
    c.save()
    c.translate(-2, -3.8)
    c.rotate(-0.5 + ear)
    fine(() => ell(c, 0, -1.6, 1.1, 2, ST_D, SH))
    dab(c, 0.2, -1.4, 0.45, 1.2, 'rgba(120,96,70,0.6)')
    c.restore()
    // baş: öne inen kama
    blob(
      c,
      () => {
        c.moveTo(-3.6, -2.6)
        c.quadraticCurveTo(-1.6, -5.2, 2.6, -4.4)
        c.quadraticCurveTo(5.8, -3.4, 7.8, 0.2)
        c.quadraticCurveTo(8.8, 2.8, 6, 3.4)
        c.lineTo(0.6, 3.8)
        c.quadraticCurveTo(-3.6, 3.6, -4.2, 0.8)
      },
      ST,
      shade(SH),
    )
    // boyun kıvrımı halat oyması, çene altında pul
    rope(c, [-2.8, -3.4, -3.4, 0, -2.6, 3.2], ROPE, NOTCH)
    dab(c, 1.6 - LIT * 0.8, -3.4, 2.4, 0.6, 'rgba(255,250,232,0.45)')
    dab(c, 6.6, 0.6, 0.45, 0.35, 'rgba(70,52,36,0.75)')
    // burun boynuzu: kalın tabanlı, geriye kıvrık; küçük ikinci boynuz arkasında
    fine(() => poly(c, [3, -4, 3.6, -6.2, 4.6, -4], '#cfc0a0', SH))
    blob(
      c,
      () => {
        c.moveTo(4.4, -2.6)
        c.quadraticCurveTo(5, -6.8, 4.6, -9.6)
        c.quadraticCurveTo(7.4, -6.6, 7.6, -1)
      },
      '#e8dcc0',
      shade(SH),
    )
    hair(c, [4.9, -3, 5.2, -6.4], 0.35, 'rgba(255,252,240,0.6)')
    hair(c, [5.2, -2.2, 7, -3, 5.6, -4.4, 6.6, -5.2], 0.28, 'rgba(120,96,70,0.5)')
    // atmadan önce boynuz ucunda dengelenen mavi-beyaz azulejo
    if (aim) {
      c.save()
      c.translate(4.8, -10.6)
      c.rotate(0.3 - ha + Math.sin(t * 9) * 0.1)
      fine(() => poly(c, [-1.8, -1.8, 1.8, -1.8, 1.8, 1.8, -1.8, 1.8], '#f4f0e4', '#2a4a8a'))
      hair(c, [-1.2, 0, 0, -1.2, 1.2, 0, 0, 1.2, -1.2, 0], 0.45, '#2c5cb0')
      dab(c, 0, 0, 0.45, 0.45, '#2c5cb0')
      c.restore()
    }
    eye(c, 1.4, -1.6, mood === 'dizzy' ? 2.3 : 2.1, mood, t, '#4a3626')
    dab(c, 2.4, 1.4, 0.9, 0.45, BLUSH)
    mouth(c, 5.4, 2.6, 1.1, mood, t, '#4a3626')
    aura(c, mood, t, -2.2, -3.6, 8.4, 0.2)
    c.restore()
    // yorgunken sırttan dökülen kireç tozu
    if (out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.9 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -8 + i * 5, -16 + sq + k * 12, 0.6, 0.5, '#efe4cc')
        c.restore()
      }
    c.restore()
  },
  // Kule Kuzgunu: Londra Kulesi'nin en yaşlı kuzgunu; iri gövde, kama kuyruk, kalın kavisli gaga, gaga dibinde kıl tüyler,
  // boğazda kabarık sakal tüyleri, ayağında kulenin renkli halkası. Tüyler kara değil boyalı: koyu mavi-mor, sırtta lacivert
  // ve deniz mavisi yanardöner parıltı, hat kendi koyusundan. Dalarken kanatlarını geriye yatırır, tüy fırlatmadan önce
  // kabarıp kanadını öne savurur, yağmur yağdırırken kanat çırpıp gagasını açar; yorulunca tüyleri kabarıp darmadağın olur,
  // kanatları yanlara sarkar, başı öne düşer
  londra: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const act = b.state === 'warn' || b.state === 'attack'
    const flap = b.move === 'rain' && act
    const puffUp = b.move === 'volley' && b.state === 'warn'
    const flick = b.move === 'volley' && b.state === 'attack'
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const crouch = b.state === 'warn' && !flap && !puffUp && !air
    const F = out ? '#3c3a5e' : '#302e52'
    const F_D = '#24223e'
    const SH = '#0e0c22'
    const SHEEN = 'rgba(132,150,236,0.5)'
    const TEAL = 'rgba(110,196,214,0.35)'
    const BEAK = '#3e3c52'
    const LEG = '#4a465c'
    const LINE = '#c8c4ec'
    c.save()
    c.scale(b.w / 26, b.h / 24)
    const sq = crouch ? 1.6 : out ? 1.2 : nap ? 0.6 : 0
    let ang = 0
    if (diving) ang = 0.5
    else if (puffUp) ang = -0.08
    else if (out) ang = 0.1 + Math.sin(t * 2.6) * 0.04
    c.translate(0, -6)
    c.rotate(ang)
    c.translate(0, 6 + sq)
    // bacaklar: ince, pullu; yakın ayakta kulenin kırmızı halkası; uçarken geriye toplanır
    const legAt = (x: number, col: string, ringed: boolean) => {
      if (air) {
        stroke(c, [x, -6, x - 3, -4.6, x - 4.4, -4.2], 0.9, col)
        return
      }
      stroke(c, [x, -6 - sq * 0.5, x + 0.4, -3 - sq * 0.3, x + 0.2, -0.6 - sq], 0.9, col)
      for (const d of [-1.2, 0.3, 1.6]) stroke(c, [x + 0.2, -0.6 - sq, x + 0.2 + d, -sq], 0.45, col, false)
      if (ringed) dab(c, x + 0.32, -3.2 - sq * 0.3, 0.75, 0.45, '#e0443a')
    }
    legAt(1.8, '#3a3648', false)
    // kanat: omuzdan, uçta parmak gibi ayrılan birincil tüyler
    const wing = (sx: number, sy: number, a: number, len: number, col: string, near: boolean) => {
      c.save()
      c.translate(sx, sy)
      c.rotate(a)
      blob(
        c,
        () => {
          c.moveTo(0, -1.8)
          c.quadraticCurveTo(len * 0.5, -3.4, len, -1.6)
          c.lineTo(len * 1.04, -0.4)
          c.lineTo(len * 0.9, 0.1)
          c.lineTo(len * 0.95, 1.2)
          c.lineTo(len * 0.8, 1.3)
          c.lineTo(len * 0.82, 2.4)
          c.lineTo(len * 0.64, 2.3)
          c.quadraticCurveTo(len * 0.3, 3.4, 0, 2.2)
        },
        col,
        shade(SH),
      )
      for (const [x, y] of [[0.9, 0.1], [0.8, 1.3], [0.64, 2.3]] as const) hair(c, [len * 0.36, y * 0.6, len * x, y - 0.2], 0.3, 'rgba(14,12,34,0.6)')
      hair(c, [0.6, -1.6, len * 0.5, -3, len * 0.96, -1.5], 0.45, near ? SHEEN : 'rgba(132,150,236,0.25)')
      c.restore()
    }
    const spread = air || flap || out
    const beat2 = flap ? Math.sin(t * 15) * 0.5 : air && !diving ? Math.sin(t * 8) * 0.25 : 0
    if (diving) wing(1, -14, -2.7, 12, F_D, false)
    else if (out) wing(-1, -12, -2.6 + Math.sin(t * 2) * 0.05, 10, F_D, false)
    else if (spread) wing(1.4, -14.4, -1.2 - beat2, 12.5, F_D, false)
    // kama kuyruk
    blob(
      c,
      () => {
        c.moveTo(-4.4, -10.4)
        c.lineTo(-12.2, -6.2)
        c.lineTo(-12, -4.4)
        c.lineTo(-10.6, -4.8)
        c.lineTo(-10.4, -3.6)
        c.lineTo(-4, -6.4)
      },
      F_D,
      shade(SH),
    )
    hair(c, [-5.2, -8.4, -11.4, -5.2], 0.3, 'rgba(132,150,236,0.35)')
    // gövde: öne-yukarı eğik damla; kabarıkken iri
    const pf = puffUp ? 0.9 : out ? 0.5 : 0
    const body = () => c.ellipse(-0.8, -10.6, 7.2 + pf, 5.8 + pf, -0.42, 0, Math.PI * 2)
    blob(c, body, F, shade(SH))
    // sırtta yanardöner parıltı: lacivert ve deniz mavisi iki fırça
    hair(c, [-5.6, -12.4, -2.6, -15, 1.4, -16], 0.9, SHEEN)
    hair(c, [-5, -11.2, -2, -13.4], 0.6, TEAL)
    for (let i = 0; i < 4; i++) hair(c, [1 + i * 0.4, -9 + i * 1.5, 3 + i * 0.3, -8.6 + i * 1.5], 0.3, 'rgba(14,12,34,0.45)')
    // yorgunken kabarmış darmadağın tüyler
    if (out)
      for (let i = 0; i < 7; i++) {
        const a = -2.6 + i * 0.62
        const x = -0.8 + Math.cos(a) * 7.2
        const y = -10.6 + Math.sin(a) * 6
        const w = Math.sin(t * 6 + i) * 0.3
        fine(() => poly(c, [x - Math.sin(a) * 0.9, y + Math.cos(a) * 0.9, x + Math.cos(a + w) * 2.6, y + Math.sin(a + w) * 2.6, x + Math.sin(a) * 0.9, y - Math.cos(a) * 0.9], F))
      }
    legAt(-0.4, LEG, true)
    // yakın kanat: katlıyken gövdenin üstünde, savururken öne, çırpışta yukarı
    if (diving) wing(-1, -13.4, -2.9, 12.5, F, true)
    else if (out) wing(-2, -12.2, 2.5 + Math.sin(t * 2) * 0.05, 10, F, true)
    else if (flick) wing(0.6, -13.6, -0.3 + Math.sin(t * 18) * 0.25, 11, F, true)
    else if (spread) wing(-1.6, -14, -2.3 + beat2, 13, F, true)
    else wing(2.4, -13.4, 2.78, 10, '#36345c', true)
    // baş: kalın gaga, boğazda sakal tüyleri; uykuda göğse gömülür, yorgunken öne düşer
    let hx = 5
    let hy = -16.4
    let ha = 0
    if (nap) [hx, hy, ha] = [4.4, -14.2, 0.5]
    else if (out) [hx, hy, ha] = [5.6, -13.4, 0.42]
    else if (diving) [hx, hy, ha] = [5.6, -15.4, 0.1]
    else if (puffUp) [hx, hy, ha] = [4.6, -17.4, -0.2]
    else if (crouch) [hx, hy, ha] = [5.2, -15.4, 0.1]
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    // boğaz sakalı: kabarınca iri
    const hk = puffUp ? 1.5 : 1
    fine(() => poly(c, [-1.4, 2, 0.2, 2.6 + 1.6 * hk, 0.9, 3.2 + 0.8 * hk, 1.8, 2.8 + 2 * hk, 2.6, 3 + 0.9 * hk, 3.4, 2.2 + 1.4 * hk, 3.6, 1.2, 1.4, 0.6], F_D, SH))
    blob(c, () => c.ellipse(0, 0, 4.2, 3.8, -0.1, 0, Math.PI * 2), F, shade(SH))
    hair(c, [-2.6, -2.4, 0, -3.6, 2.4, -3], 0.6, SHEEN)
    // gaga: kalın, sırtı kavisli; yağmurda ve saldırıda açılır (gaklar)
    const gape = flap ? 0.9 + Math.sin(t * 14) * 0.4 : mood === 'angry' ? 0.6 : 0
    if (gape) fine(() => poly(c, [2.6, 0.4, 8.2, 0.9, 2.8, 1.6 + gape], '#7a3a5a'))
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(2.2, -1.4)
          c.quadraticCurveTo(6, -2.4, 9.2, 0.6)
          c.quadraticCurveTo(8, 0.8, 2.8, 0.8)
        },
        BEAK,
        shade(SH),
      ),
    )
    fine(() => poly(c, [2.8, 0.9 + gape * 0.3, 8.2, 1 + gape, 3, 2 + gape * 0.6], '#34324a', SH))
    hair(c, [3, -1.3, 6, -1.6, 8.4, 0], 0.4, 'rgba(200,204,240,0.6)')
    // gaga dibinde kıl tüyler
    hair(c, [2, -1.6, 3.8, -1.2], 0.5, F_D)
    hair(c, [2, -0.6, 3.6, -0.4], 0.4, F_D)
    eye(c, 0, -0.6, mood === 'dizzy' ? 2.4 : 2.2, mood, t, LINE)
    dab(c, 0.4, 1.8, 0.8, 0.45, 'rgba(240,120,150,0.45)')
    if (!gape) mouth(c, 3.4, 1.6, 0.9, mood, t, LINE)
    aura(c, mood, t, -3, -3.2, 9.4, 0.2)
    c.restore()
    // yağmur yağdırırken kanatlardan dökülen damlalar
    if (flap)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 1.6 + i / 4)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, (i % 2 ? 1 : -1) * (5 + i * 2), -14 + k * 12, 0.45, 0.8, 'rgba(170,200,240,0.9)')
        c.restore()
      }
    // yorgunken dökülen tüy
    if (out)
      for (let i = 0; i < 2; i++) {
        const k = frac(t * 0.7 + i / 2)
        c.save()
        c.globalAlpha *= 1 - k
        c.translate(-4 + i * 7 + Math.sin(k * 9) * 1.4, -16 + k * 14)
        c.rotate(Math.sin(k * 7) * 0.8)
        dab(c, 0, 0, 0.5, 1.6, F)
        c.restore()
      }
    c.restore()
  },
  // Renkli Ayı: Berlin'in Buddy Bear heykeli; iki patisi havada (dostluk selamı) dimdik duran cam elyafı ayı, parlak gök
  // mavisine boyanmış: gövdede sarı yıldızlar ve kırmızı kalpler, karnında beyaz pano üstünde şehrin silueti (Televizyon
  // Kulesi, Brandenburg Kapısı), kollarda renk şeritleri, sarı burun. Toslamadan önce başını indirip patilerini öne alır,
  // Duvar parçası fırlatmadan önce yuvarlak tepeli, grafitili beton dilimini başının üstüne kaldırır, yere vurmadan önce
  // parmak ucunda kollarını göğe dikip iki patisiyle yere çarpar; yorulunca boyası solar, oturup kollarını sarkıtır
  berlin: (c, b, mood, t) => {
    const out = beat(mood)
    const nap = mood === 'sleep'
    const run = b.move === 'charge' && b.state === 'attack'
    const ram = b.move === 'charge' && b.state === 'warn'
    const lift = b.move === 'throw' && b.state === 'warn'
    const hurl = b.move === 'throw' && b.state === 'attack'
    const rise = b.move === 'sweep' && b.state === 'warn'
    const slam = b.move === 'sweep' && b.state === 'attack'
    const sit = out || nap
    const BODY = out ? '#7ea6cc' : '#2f8ae0'
    const BODY_D = out ? '#6a8eb4' : '#2474c4'
    const SH = '#123a72'
    const MUZ = out ? '#ecdcae' : '#ffd23a'
    const STAR = out ? '#ece0b0' : '#ffd84a'
    const HEART = out ? '#dca0a8' : '#ee3a4a'
    const PAD = out ? '#d8b0bc' : '#ff86a4'
    const NAVY = '#1c2a52'
    c.save()
    c.scale(b.w / 30, b.h / 28)
    // yere vuruşta iki yana kalkan toz ve boya pulları
    if (slam)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 2.4 + i / 6)
        const s = i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 0.8 * (1 - k)
        dab(c, s * (12 + k * 8), -1.4 - Math.sin(k * Math.PI) * 4, 1.6 + k * 2, 1 + k, i % 3 ? '#eae2d4' : STAR)
        c.restore()
      }
    // beş köşeli yıldız ve kalp: hatsız boya lekesi
    const star = (x: number, y: number, r: number, rot: number, col: string) => {
      c.fillStyle = col
      c.beginPath()
      for (let k = 0; k < 10; k++) {
        const rr = k % 2 ? r * 0.42 : r
        const an = rot + (k * Math.PI) / 5 - Math.PI / 2
        c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr)
      }
      c.closePath()
      c.fill()
    }
    const heart = (x: number, y: number, r: number, col: string) => {
      c.fillStyle = col
      c.beginPath()
      c.moveTo(x, y + r * 0.9)
      c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.2, x, y - r * 0.45)
      c.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9)
      c.fill()
    }
    // gövde ve başın yeri: dururken dik; toslarken öne eğik, vururken iki büklüm, yorgunken oturmuş
    let tx = 0
    let ty = -12.6
    let trx = 8.4
    let tr = 0
    if (run) [tx, ty, tr] = [1.6, -11.6, 0.2]
    else if (ram) [tx, ty, tr] = [1, -11, 0.16]
    else if (slam) [tx, ty, trx, tr] = [2, -9.6, 9, 0.42]
    else if (rise) [ty, trx] = [-13.8, 8]
    else if (sit) [tx, ty, trx, tr] = [-0.8, -9, 8.8, -0.08]
    const tw = 8.8 - (trx - 8.4) * 0.6
    let hx = 1.8
    let hy = -22.6
    let ha = 0
    if (run) [hx, hy, ha] = [6.4, -19.4, 0.2]
    else if (ram) [hx, hy, ha] = [6, -18.4, 0.32]
    else if (slam) [hx, hy, ha] = [8.4, -14.4, 0.5]
    else if (rise) [hx, hy, ha] = [1.6, -24.4, -0.1]
    else if (lift) [hx, hy, ha] = [2, -22, -0.12]
    else if (hurl) [hx, hy, ha] = [3, -22.2, 0.12]
    else if (out) [hx, hy, ha] = [2.4, -17.2, 0.36 + Math.sin(t * 2.6) * 0.05]
    else if (nap) [hx, hy, ha] = [1.6, -17.6, 0.3]
    // kollar: omuzdan patiye kalın kol, ucunda pembe yastıklı açık pati; dururken selam verir
    const wave = Math.sin(t * 2.4) * 0.8
    let far: number[]
    let near: number[]
    if (run) {
      const p = Math.sin(t * 15)
      far = [tx - 4, ty - 4.6, tx + 7 - p * 2, ty - 1.4]
      near = [tx + 4.6, ty - 5, tx + 11 + p * 2, ty - 2.4]
    } else if (ram) {
      far = [tx - 4, ty - 4.6, tx + 8, ty + 0.4]
      near = [tx + 4.6, ty - 5, tx + 11.4, ty - 0.4]
    } else if (lift) {
      far = [-5.8, -17.4, -4, -29.4]
      near = [6, -17.2, 7.8, -29.6]
    } else if (hurl) {
      far = [-5.6, -17, -11.6, -18.6]
      near = [5.2, -17.6, 12.6, -21.4 + Math.sin(t * 16) * 0.6]
    } else if (rise) {
      far = [-5.4, -18.6, -8.8, -30.4 + wave * 0.3]
      near = [6, -18.4, 10.6, -30.6 - wave * 0.3]
    } else if (slam) {
      far = [tx + 1, ty - 5, tx + 9, -1.8]
      near = [tx + 5.4, ty - 3.4, tx + 12.4, -1.6]
    } else if (sit) {
      far = [tx - 5.6, ty - 4, tx - 9.4, -3.2]
      near = [tx + 5, ty - 4, tx + 9.6, -3 + (out ? Math.sin(t * 2.6) * 0.3 : 0)]
    } else {
      far = [-5.8, -17, -10.8, -25.4 - wave]
      near = [6.2, -16.6, 12.6, -25 + wave]
    }
    const arm = (a: number[], col: string, front: boolean) => {
      const [sx, sy, px, py] = a
      const mx = (sx + px) / 2 + (px > sx ? 0.6 : -0.6)
      const my = (sy + py) / 2 + 0.4
      stroke(c, [sx, sy, mx, my, px, py], 3.6, col)
      // kolda renk şeridi
      const bx = sx + (px - sx) * 0.62
      const by = sy + (py - sy) * 0.62
      if (front) {
        hair(c, [bx - 1.4, by + 0.3, bx + 1.4, by - 0.3], 0.9, STAR)
        hair(c, [bx - 1.3, by + 1.4, bx + 1.3, by + 0.9], 0.8, HEART)
      }
      fine(() => ell(c, px, py, 2.4, 2.2, col, SH))
      dab(c, px + (px > sx ? 0.4 : -0.4), py, 1.1, 0.9, PAD)
      for (const d of [-1, 0, 1]) dab(c, px + d * 0.9, py - 1.3 + Math.abs(d) * 0.2, 0.42, 0.36, PAD)
    }
    // bacak: kısa kalın sütun, yuvarlak taban; koşuda sırayla adım; otururken öne uzanır, taban yastığı görünür
    const p = t * 14
    const leg = (x: number, ph: number, col: string) => {
      if (sit) {
        const fx = x + 6.4
        stroke(c, [x, -4.6, fx, -2.8], 4.8, col)
        fine(() => ell(c, fx + 1, -3, 1.8, 2.8, col, SH))
        dab(c, fx + 1.6, -3, 0.9, 1.6, PAD)
        return
      }
      let fx = x + (slam ? 1 : 0)
      let fy = 0
      if (run) {
        fx += Math.sin(p + ph) * 2.6
        fy = -Math.max(0, Math.cos(p + ph)) * 2
      } else if (rise) fy = -1.2
      const hy0 = ty + 6
      stroke(c, [x, hy0, (x + fx) / 2, (hy0 + fy - 1.4) / 2, fx, fy - 1.8], 4.8, col)
      fine(() => ell(c, fx + 0.8, fy - 1.6, 3.4, 1.8, col, SH))
    }
    // uzak kol ve bacak (gövdenin arkasında)
    leg(-4.6 + tx * 0.4, Math.PI, BODY_D)
    arm(far, BODY_D, false)
    // gövde: armut biçimi; boyanın üstünden gölge ve kenar ışığı geçer
    const body = () => c.ellipse(tx, ty, trx, tw, tr, 0, Math.PI * 2)
    inkBlob(c, body, BODY)
    c.save()
    c.translate(tx, ty)
    c.rotate(tr)
    // karın panosu: beyaz zemin, şehrin silueti (Brandenburg Kapısı, Televizyon Kulesi, ufukta kubbe)
    const pr = 5
    const py0 = 1.6
    blob(c, () => c.ellipse(0.8, py0, pr, pr * 1.04, 0, 0, Math.PI * 2), out ? '#efeadc' : '#fbf8ee')
    c.fillStyle = out ? '#5a6a86' : NAVY
    c.beginPath()
    // zemin şeridi
    c.rect(-3.8, py0 + 2.2, 9.4, 1.5)
    // Brandenburg Kapısı: saçak, atik, sütunlar (aralar zeminden açık), tepede dört atlı araba
    c.rect(-3.6, py0 - 0.9, 5, 0.75)
    c.rect(-2.8, py0 - 1.5, 3.4, 0.6)
    for (const cx of [-3.4, -2.1, -0.8, 0.5]) c.rect(cx, py0 - 0.2, 0.55, 2.4)
    c.rect(-1.6, py0 - 2.3, 1, 0.8)
    // Televizyon Kulesi: ince gövde, top, anten (panonun içinde kalır)
    c.rect(3.3, py0 - 2.8, 0.55, 5)
    c.moveTo(3.58 + 1.1, py0 - 2.6)
    c.arc(3.58, py0 - 2.6, 1.1, 0, Math.PI * 2)
    c.rect(3.46, py0 - 5.4, 0.25, 2.6)
    c.fill()
    dab(c, 3.2, py0 - 3, 0.4, 0.3, 'rgba(255,255,255,0.7)')
    // gövdede yıldızlar ve kalpler (desen pullu kumaş gibi dağınık), boyun çevresinde renk şeridi
    for (const [x, y, r, rot] of [[-5.4, -4, 1.3, 0.2], [5.6, -3.4, 1.1, -0.3], [-6.4, 2.4, 1, 0.5], [6.4, 4.2, 0.9, 0.1], [-2.6, -6.6, 0.8, 0]] as const) star(x, y, r, rot, STAR)
    for (const [x, y, r] of [[-4.6, 5.6, 1], [5.4, 0.6, 0.85], [1.4, -6, 0.9], [-7, -1, 0.7]] as const) heart(x, y, r, HEART)
    hair(c, [-5.6, -6.4, -2, -8.2, 2.4, -8.4, 6, -6.4], 0.9, out ? '#d8b0b8' : '#ff7a3a')
    hair(c, [-5.2, -5.2, -1.6, -7, 2.6, -7.2, 5.8, -5.2], 0.7, out ? '#b8d0a8' : '#6cc04a')
    // yorgunken boya pul pul kalkmış: altından beyaz astar
    if (out) for (const [x, y] of [[-3.6, -2], [6.6, 1.4], [-6.8, 4.6]] as const) dab(c, x, y, 0.8, 0.55, 'rgba(248,244,232,0.85)')
    c.restore()
    volume(c, body, shade(SH))
    // yakın bacak
    leg(4 + tx * 0.4, 0, BODY)
    if (!sit) for (const [x, y] of [[4.4 + tx * 0.4, ty + 8.6]] as const) star(x, y, 0.9, 0.3, STAR)
    // Duvar parçası: yuvarlak boru tepeli beton dilim, üstünde grafiti; kaldırırken başın üstünde, sallanır
    if (lift) {
      c.save()
      c.translate(1.6, -32.4 + Math.sin(t * 9) * 0.3)
      c.rotate(Math.sin(t * 7) * 0.05)
      fine(() => blob(c, () => c.roundRect(-6.6, -3, 13.2, 5.6, 0.6), '#c4c0b8', shade('#6a6660')))
      fine(() => blob(c, () => c.roundRect(-7, -4.4, 14, 1.8, 0.9), '#d4d0c8', shade('#6a6660')))
      hair(c, [-5.4, 0.8, -3.6, -1.2, -1.6, 0.6, 0.4, -1.4], 0.9, '#e8404a')
      hair(c, [1.2, 1, 2.6, -1.4, 4.4, 0.4, 5.6, -1.2], 0.8, '#ffd23a')
      dab(c, -3.2, 1.2, 1.2, 0.6, '#3cb4e8')
      hair(c, [-0.4, 1.4, 3.4, 1.2], 0.6, '#6cc04a')
      hair(c, [-6.4, -0.4, -6.4, 2.2], 0.3, 'rgba(90,86,80,0.6)')
      c.restore()
    }
    // yakın kol: gövdenin önünde, başın arkasında (yüzü örtmez)
    arm(near, BODY, true)
    // baş: yuvarlak, iki yuvarlak kulak, öne çıkan sarı burun; alnında yıldız
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    for (const [ex, ey, col] of [[-3.6, -4.6, BODY_D], [2.8, -5.6, BODY]] as const) {
      fine(() => ell(c, ex, ey, 2.1, 2, col, SH))
      dab(c, ex + 0.2, ey + 0.2, 1, 0.95, PAD)
    }
    blob(c, () => c.ellipse(0, 0, 6, 5.6, 0, 0, Math.PI * 2), BODY, shade(SH))
    star(-3.2, -1.4, 1.1, 0.4, STAR)
    heart(-1, -4, 0.75, HEART)
    // burun: sarı ağızlık, koyu burun ucu
    fine(() => ell(c, 4, 1.4, 3.2, 2.5, MUZ, '#a07a18'))
    fine(() => ell(c, 6.4, 0, 1.3, 1, '#2a2040'))
    dab(c, 6.1, -0.4, 0.45, 0.25, 'rgba(255,255,255,0.7)')
    gloss(c, 0, 0, -2.4, -3, 1.6, 0.42)
    const er = mood === 'dizzy' ? 2.4 : 2.2
    eye(c, -0.4, -1.4, er * 0.86, mood, t, '#14244a')
    eye(c, 3, -1.8, er, mood, t, '#14244a')
    dab(c, 1.4, 1.6, 1, 0.5, BLUSH)
    mouth(c, 4.6, 3, 1.1, mood, t, '#5a3a10')
    aura(c, mood, t, -4.4, -3.6, 7.6, 0.2)
    c.restore()
    c.restore()
  },
  // Cam Ahtapot: Murano fırınından çıkmış saydam cam ahtapot; deniz camı turkuazı, içinde millefiori (bin çiçek) cam
  // pulları, beyaz latticino sarmalları ve altın yaprak kırıntıları; kenarda ışık, yüzeyde kayan parıltı, arkası hafifçe
  // görünür. Sıçramadan önce kollarını toplayıp çöker, havada kolları ardından akar; boncuk atmadan önce şaha kalkıp üç
  // kolunun ucunda üç ışıyan boncuk tutar, sonra kollarını öne savurur; suyu çarpmadan önce iki kolunu kemer gibi kaldırır,
  // sonra yere vurur, damlalar sıçrar; yorulunca camı söner, bulanıklaşır, kolları yere yayılır
  venedik: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const low = out || nap
    const coil = b.move === 'hop' && b.state === 'warn'
    const rear = b.move === 'volley' && b.state === 'warn'
    const fling = b.move === 'volley' && b.state === 'attack'
    const arch = b.move === 'sweep' && b.state === 'warn'
    const slap = b.move === 'sweep' && b.state === 'attack' && !air
    const GLASS = out ? '#9ab4b6' : '#3cbcd2'
    const GLASS_B = out ? '#86a0a4' : '#2a9cbc'
    const SH = out ? '#4a5a62' : '#16467a'
    const LATT = out ? 'rgba(236,240,236,0.45)' : 'rgba(255,255,255,0.72)'
    const GOLD = out ? 'rgba(214,200,160,0.6)' : '#ffd86a'
    const MUR: [string, string][] = out
      ? [['#c09a9c', '#d8cca0'], ['#8a9cc0', '#d8b8a0'], ['#9ab89c', '#d8b0bc'], ['#a898b8', '#d8cca0']]
      : [['#e8404a', '#ffd23a'], ['#2a52cc', '#ff8a2a'], ['#2ea84a', '#ff6aa0'], ['#9a3ad0', '#ffd23a']]
    c.save()
    c.scale(b.w / 28, b.h / 24)
    const sq = low ? 3 : coil ? 2.2 : 0
    const sw = Math.sin(t * (mad(mood) ? 5 : 1.9))
    // dokunaç: orta çizgiden sivrilen boru (konik çokgen), ucunda içe kıvrılan halka; vantuzlar alt yanda
    const arm = (s: number, bx: number, by: number, cx: number, cy: number, ex: number, ey: number, w0: number, col: string, front: boolean, curl = 1.4) => {
      const pts: number[] = []
      for (let i = 0; i <= 9; i++) {
        const u = i / 9
        const v = 1 - u
        pts.push(v * v * bx + 2 * v * u * cx + u * u * ex, v * v * by + 2 * v * u * cy + u * u * ey)
      }
      for (let i = 1; i <= 6 && curl > 0; i++) {
        const a = i * 0.62
        const r = curl * (1 - i * 0.07)
        pts.push(ex + s * r * Math.sin(a) + s * 0.5 * (i / 6), ey - r + r * Math.cos(a))
      }
      const n = pts.length / 2
      const L: number[] = []
      const R: number[] = []
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1)
        const z = Math.min(n - 1, i + 1)
        let dx = pts[z * 2] - pts[a * 2]
        let dy = pts[z * 2 + 1] - pts[a * 2 + 1]
        const l = Math.hypot(dx, dy) || 1
        dx /= l
        dy /= l
        const u = i / (n - 1)
        const w = w0 * Math.pow(1 - u, 0.85) + 0.3 * u
        L.push(pts[i * 2] - dy * w, pts[i * 2 + 1] + dx * w)
        R.push(pts[i * 2] + dy * w, pts[i * 2 + 1] - dx * w)
      }
      // uç yuvarlak: iki kenar yarım dairesiyle kapanır
      const tx0 = pts[n * 2 - 2]
      const ty0 = pts[n * 2 - 1]
      blob(
        c,
        () => {
          c.moveTo(L[0], L[1])
          for (let i = 2; i < L.length; i += 2) c.quadraticCurveTo(L[i - 2], L[i - 1], (L[i - 2] + L[i]) / 2, (L[i - 1] + L[i + 1]) / 2)
          c.arc(tx0, ty0, 0.3, Math.atan2(L[L.length - 1] - ty0, L[L.length - 2] - tx0), Math.atan2(R[R.length - 1] - ty0, R[R.length - 2] - tx0), s < 0)
          for (let i = R.length - 2; i >= 2; i -= 2) c.quadraticCurveTo(R[i], R[i + 1], (R[i] + R[i - 2]) / 2, (R[i + 1] + R[i - 1]) / 2)
          c.lineTo(R[0], R[1])
        },
        col,
        front ? shade(SH) : undefined,
      )
      if (!front) return
      // latticino: kol boyunca beyaz cam ipliği; alt yanda soluk vantuzlar
      const mid: number[] = []
      for (let i = 0; i < 10; i++) mid.push(pts[i * 2] + (L[i * 2] - pts[i * 2]) * 0.4, pts[i * 2 + 1] + (L[i * 2 + 1] - pts[i * 2 + 1]) * 0.4)
      hair(c, mid, 0.38, LATT)
      for (let i = 3; i < 11; i += 1) {
        const k = i / 10
        dab(c, pts[i * 2] + (R[i * 2] - pts[i * 2]) * 0.5, pts[i * 2 + 1] + (R[i * 2 + 1] - pts[i * 2 + 1]) * 0.5, 0.46 - k * 0.2, 0.4 - k * 0.16, out ? 'rgba(220,226,220,0.7)' : 'rgba(255,214,226,0.85)')
      }
    }
    // camın saydamlığı: arkası hafifçe görünür
    const ga = c.globalAlpha
    c.globalAlpha = ga * 0.86
    const by = -7.6 + sq
    // arka kollar (koyu, gölgesiz)
    if (air) {
      for (const s of [-1, 1]) arm(s, s * 2, by, s * 3, by + 5, s * 4 + sw * 0.6, 4.2, 1.5, GLASS_B, false)
    } else if (low) {
      for (const s of [-1, 1]) arm(s, s * 2.6, by, s * 7, -0.6, s * 12.6, -0.8, 1.5, GLASS_B, false, 0.6)
    } else {
      for (const s of [-1, 1]) arm(s, s * 2.6, by, s * 6, -1.4, s * (10.4 - (coil ? 3 : 0)) + sw * 0.4, -1.2, 1.5, GLASS_B, false)
    }
    // üç boncuk tutan kollar (şaha kalkınca), savrulan kollar (atışta)
    const bead = (x: number, y: number, k: number) => {
      const [o, cc] = MUR[k]
      fine(() => ell(c, x, y, 1.9, 1.9, o, SH))
      for (let i = 0; i < 6; i++) dab(c, x + Math.cos(i * 1.05 + t * 2) * 1.15, y + Math.sin(i * 1.05 + t * 2) * 1.15, 0.38, 0.38, '#fff8e8')
      dab(c, x, y, 0.6, 0.6, cc)
      dab(c, x - 0.7, y - 0.8, 0.5, 0.32, 'rgba(255,255,255,0.85)')
    }
    if (rear) {
      arm(-1, -2, -14, -7, -20, -5.4, -27.4, 1.3, GLASS_B, false, 1)
      arm(1, 1.4, -14, 4, -22, 1.2, -28.6, 1.3, GLASS_B, false, 1)
      arm(1, 3.4, -12, 10, -16, 10.4, -24, 1.3, GLASS_B, false, 1)
    } else if (fling) {
      for (const [y0, ex, ey] of [[-13, 13.4, -17], [-11.6, 14, -12.6], [-10, 13, -8.6]] as const) arm(1, 3, y0, 8, y0 - 3, ex + Math.sin(t * 18 + ey) * 0.4, ey, 1.3, GLASS_B, false, 0.9)
    }
    // manto: geriye yatık soğan baş
    let mx = -0.6
    let my = -15.6 + sq
    let mr = -0.24
    let mh = 7.8
    if (rear) [mx, my, mr, mh] = [-1.6, -17.6, -0.42, 8.2]
    else if (fling) [mx, my, mr] = [0.8, -15.6, 0.1]
    else if (coil) mh = 6.8
    else if (low) [mr, mh] = [-0.5, 6.4]
    else my += Math.sin(t * 2.4) * 0.3
    const mantle = () => c.ellipse(mx, my, 7.6, mh, mr, 0, Math.PI * 2)
    inkBlob(c, mantle, GLASS)
    c.globalAlpha = ga
    // camın içi: koyu çekirdek, millefiori pulları, latticino sarmalı, altın kırıntı
    c.save()
    c.translate(mx, my)
    c.rotate(mr)
    dab(c, 0.6, 1.6, 4.6, 4.2, out ? 'rgba(120,140,144,0.35)' : 'rgba(20,90,150,0.3)')
    const sp: number[] = []
    for (let a = 0; a < Math.PI * 3.2; a += 0.35) {
      const r = 0.6 + a * 0.6
      sp.push(Math.cos(a + 0.6) * r * 1.05, 0.8 + Math.sin(a + 0.6) * r * 0.9)
    }
    hair(c, sp, 0.42, LATT)
    for (const [x, y, r, k] of [[-3.4, -3.2, 1.7, 0], [2.2, -4.6, 1.4, 1], [-4.8, 1.8, 1.3, 2], [4.4, -1, 1.2, 3], [-1, -6, 1, 2]] as const) {
      const [o, cc] = MUR[k]
      dab(c, x, y, r, r, o)
      for (let i = 0; i < 6; i++) dab(c, x + Math.cos(i * 1.05) * r * 0.62, y + Math.sin(i * 1.05) * r * 0.62, r * 0.22, r * 0.22, out ? '#e4e0d4' : '#fff8e8')
      dab(c, x, y, r * 0.3, r * 0.3, cc)
    }
    for (const [x, y] of [[0.4, -2.2], [-2.2, -0.2], [3.2, 2.2], [-5.2, -1.6], [1.6, -6.4]] as const) dab(c, x, y, 0.35, 0.25, GOLD)
    c.restore()
    volume(c, mantle, shade(SH))
    if (!out) {
      // cam ışığı kırar: alt içte açık ışık hilali, sol üst kenarda pencere yansıması
      c.save()
      c.translate(mx, my)
      c.rotate(mr)
      c.fillStyle = 'rgba(196,250,255,0.42)'
      c.beginPath()
      c.ellipse(0.6, mh * 0.62, 5, 1.6, 0, 0, Math.PI, false)
      c.ellipse(0.6, mh * 0.5, 5.4, 1.2, 0, Math.PI, 0, true)
      c.fill()
      c.lineCap = 'round'
      c.strokeStyle = 'rgba(255,255,255,0.7)'
      c.lineWidth = 0.6
      c.beginPath()
      c.ellipse(0, 0, 6.2, mh - 1.3, 0, Math.PI * 1.05, Math.PI * 1.42)
      c.stroke()
      c.restore()
    }
    // yorgun cam bulanıklaşır: sütlü örtü
    if (out) dab(c, mx, my + 1, 6.6, mh * 0.82, 'rgba(232,236,230,0.4)')
    // ön kollar: dört kol yere yayılıp uçları kıvrılır; şaha kalkınca, savururken ve kemerde duruma göre
    c.globalAlpha = ga * 0.92
    if (air) {
      for (const [s, k] of [[-1, 0.5], [1, 0.5], [-1, 1], [1, 1]] as const) arm(s, s * 3.4 * k, by + 1, s * 5 * k, by + 5, s * (10.5 * k + 1.5) - sw * 0.6, 2 - k * 2.4, 1.9, GLASS, true, 1.3)
    } else if (arch) {
      // iki uzun kol başın üstünde kemer olur, öbür ikisi yere basar
      for (const s of [-1, 1]) arm(s, s * 4, by - 1, s * 11, -24, s * 13, -17 + Math.sin(t * 20) * 0.4, 1.8, GLASS, true, 1.2)
      for (const s of [-1, 1]) arm(s, s * 1.6, by + 0.6, s * 3, -0.8, s * 6.4, -1, 1.9, GLASS, true, 1)
    } else if (slap) {
      for (const s of [-1, 1]) arm(s, s * 4, by, s * 8, -0.6, s * 15.6, -0.9, 1.9, GLASS, true, 0.5)
      for (const s of [-1, 1]) arm(s, s * 1.6, by + 0.6, s * 3, -0.8, s * 6.4, -1, 1.9, GLASS, true, 1)
    } else {
      const spread = low ? 1.2 : coil ? 0.72 : 1
      for (const [s, bx, L, k] of [[-1, 1.2, 6.6, 2], [1, 1.2, 7, 3], [-1, 4.6, 13, 0], [1, 4.6, 13.4, 1]] as const) {
        const ex = s * L * spread + (k < 2 ? sw * 0.5 : -sw * 0.3)
        arm(s, s * bx, by + 0.4, s * (bx + (k < 2 ? 3.4 : 1.4)), -0.6, ex, -1.1, 1.9, GLASS, true, low ? 0.6 : 1.4)
      }
    }
    // kolların mantoya bağlandığı etek: kol köklerini örter
    blob(c, () => c.ellipse(mx * 0.5, by - 0.2, 5.2, 2.2, 0, 0, Math.PI * 2), GLASS, shade(SH))
    hair(c, [mx * 0.5 - 4, by - 0.4, mx * 0.5, by + 0.6, mx * 0.5 + 4, by - 0.4], 0.38, LATT)
    c.globalAlpha = ga
    // boncuklar: şaha kalkınca üç kolun ucunda ışır
    if (rear) {
      for (const [x, y, k] of [[-5.6, -29.4, 0], [1.4, -30.6, 1], [10.6, -26, 3]] as const) {
        c.save()
        c.globalAlpha *= 0.35 + 0.15 * Math.sin(t * 9 + x)
        dab(c, x, y, 3.2, 3.2, '#fff2b0')
        c.restore()
        bead(x, y, k)
      }
    }
    // suya vuruşta sıçrayan damlalar
    if (slap)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 2.2 + i / 6)
        const s = i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, s * (10 + k * 7 + (i % 3)), -1 - Math.sin(k * Math.PI) * (5 + (i % 3) * 1.5), 0.7, 0.95, 'rgba(160,220,240,0.9)')
        c.restore()
      }
    // yüz: mantonun ön altında iki iri göz, aralarında ağız
    const fx = mx + (rear ? 1.6 : fling ? 1 : 1.2)
    const fy = my + (low ? 2.4 : 3.4)
    const er = mood === 'dizzy' ? 2.4 : 2.2
    eye(c, fx - 2.4, fy - 0.6, er * 0.92, mood, t, '#123a5a')
    eye(c, fx + 2.6, fy - 0.4, er, mood, t, '#123a5a')
    dab(c, fx + 0.2, fy + 2.4, 0.9, 0.45, BLUSH)
    dab(c, fx + 4.4, fy + 1.6, 0.8, 0.4, BLUSH)
    mouth(c, fx + 1, fy + 3, 1.1, mood, t, '#123a5a')
    aura(c, mood, t, mx - 5, my - 4, fx + 4.6, fy + 2.4)
    // parıltı: büyük ışık lekesi ve camın üstünde kayan yıldız ışığı (yorgunken söner)
    if (!out) {
      gloss(c, mx, my, -3, -4, 2.2, 0.6)
      const k = frac(t * 0.6)
      const gx = mx - 5 + k * 10
      const gy = my - 5 + Math.sin(k * Math.PI) * -1.6
      const r = Math.sin(k * Math.PI) * 2
      c.fillStyle = 'rgba(255,255,255,0.95)'
      c.beginPath()
      c.moveTo(gx, gy - r)
      c.quadraticCurveTo(gx, gy, gx + r * 0.7, gy)
      c.quadraticCurveTo(gx, gy, gx, gy + r)
      c.quadraticCurveTo(gx, gy, gx - r * 0.7, gy)
      c.quadraticCurveTo(gx, gy, gx, gy - r)
      c.fill()
      dab(c, mx + 4.6, my + 2.6, 0.5, 0.5, 'rgba(255,255,255,0.8)')
    }
    c.restore()
  },
  // Tuna Yayını: termal havuzun dibinde yaşayan dev Tuna yayın balığı (harcsa); yassı geniş baş, kocaman ağız, üst çenede iki
  // uzun bıyık ve çenede dört kısa bıyık, küçük sırt yüzgeci, karın boyunca uzanan uzun yüzgeç, yuvarlak kuyruk. Islak
  // zeytin-bronz deri, sırtta koyu benekler, karın sarımsı krem, ıslaklık parıltısı; sırtından hep ince buhar tüter. Yerden
  // çıkarken burnunu göğe dikip sudan fırlar, sıcak su fışkırtmadan önce yanaklarını şişirip başını kaldırır, sonra ağzını
  // açar; buhar yağdırmadan önce sırtından buhar bulutu kabarır, kuyruğunu kaldırır; yorulunca yere yayılır, bıyıkları sarkar
  budapeste: (c, b, mood, t) => {
    const out = beat(mood)
    const nap = mood === 'sleep'
    const low = out || nap
    const rise = b.move === 'burrow' && b.state === 'attack'
    const puffUp = b.move === 'volley' && b.state === 'warn'
    const spray = b.move === 'volley' && b.state === 'attack'
    const brew = b.move === 'rain' && b.state === 'warn'
    const blow = b.move === 'rain' && b.state === 'attack'
    const crouch = b.state === 'warn' && !puffUp && !brew
    const SKIN = out ? '#8e8660' : '#887a3c'
    const SKIN_D = '#5e5426'
    const SH = '#262812'
    const BELLY = out ? '#d8ceaa' : '#ead8a2'
    const SPOT = 'rgba(48,54,22,0.5)'
    const BRONZE = out ? 'rgba(220,200,150,0.3)' : 'rgba(240,196,104,0.55)'
    const WHISK = out ? '#6a6440' : '#4e4a26'
    c.save()
    c.scale(b.w / 32, b.h / 20)
    // buhar tülü: sırttan ağır ağır yükselen soluk toplar (yorgunken azalır); yağmurdan önce bulut kabarır
    const vapor = (x: number, y: number, n: number, big: number, speed: number) => {
      for (let i = 0; i < n; i++) {
        const k = frac(t * speed + i / n)
        c.save()
        c.globalAlpha *= (1 - k) * Math.min(1, k * 4) * 0.7
        dab(c, x + Math.sin(k * 5 + i * 2) * 1.6 + (i - n / 2) * 1.6, y - k * (8 + big * 6), 1.2 + k * (1.6 + big * 2), 1 + k * (1.2 + big * 1.6), '#f6f4f0')
        c.restore()
      }
    }
    // yerden fırlarken iki yana sıçrayan sıcak su ve buhar halkası
    if (rise)
      for (let i = 0; i < 8; i++) {
        const k = frac(t * 2.2 + i / 8)
        const s = i % 2 ? 1 : -1
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, s * (6 + k * 10 + (i % 3)), -1 - Math.sin(k * Math.PI) * (6 + (i % 4) * 1.4), 0.8, 1.1, i % 3 ? 'rgba(150,214,236,0.9)' : '#f6f4f0')
        c.restore()
      }
    const sq = low ? 1.8 : crouch ? 1.2 : 0
    // poz: gövde tabanın ortası çevresinde döner (burun yukarı: eksi)
    let ang = 0
    let lift = 0
    if (rise) [ang, lift] = [-0.5 + Math.sin(t * 10) * 0.04, 5]
    else if (puffUp) ang = -0.1
    else if (spray) ang = -0.06
    else if (brew) ang = 0.04
    else if (blow) ang = -0.22
    c.translate(0, -lift)
    c.rotate(ang)
    // kuyruk: yuvarlak yelpaze, saatle salınır; yağmurdan önce kalkar
    const tsw = Math.sin(t * (mad(mood) ? 7 : 2.2)) * (low ? 0.05 : 0.16) + (brew ? -0.45 : 0) + (rise ? 0.3 : 0)
    c.save()
    c.translate(-11.4, -6.6 + sq * 0.5)
    c.rotate(tsw)
    blob(
      c,
      () => {
        c.moveTo(0, -2.8)
        c.quadraticCurveTo(-3.4, -6.6, -6.4, -5.2)
        c.quadraticCurveTo(-7.6, -2.4, -6.6, 0.8)
        c.quadraticCurveTo(-4.6, 3.6, -1.2, 2.2)
        c.lineTo(0, 1.6)
      },
      SKIN_D,
      shade(SH),
    )
    for (const a of [-0.5, 0, 0.5]) hair(c, [-1, 0, -5.8 * Math.cos(a), -1.2 + 4.2 * Math.sin(a)], 0.3, 'rgba(30,32,12,0.45)')
    c.restore()
    // karın yüzgeci: kuyruktan karnın ortasına uzanan dalgalı uzun şerit (gövdenin arkasında)
    blob(
      c,
      () => {
        c.moveTo(-11, -3.2 + sq * 0.4)
        for (let i = 0; i <= 6; i++) c.lineTo(-11 + i * 1.6, -0.2 + Math.sin(t * 5 + i * 1.1) * 0.35 + (i % 2) * 0.4)
        c.lineTo(-1, -2)
      },
      '#6a6232',
    )
    // gövde: yassı geniş baş, kalın gövde, kuyruğa incelir
    const top = -15.8 + sq * (low ? 1.4 : 1)
    const cheek = puffUp ? 1.6 : 0
    const body = () => {
      c.moveTo(-12, -9 + sq * 0.6)
      c.quadraticCurveTo(-6, top + 0.4, 3, top)
      c.quadraticCurveTo(11, top - 0.2 - cheek * 0.4, 14.6, -11 + sq * 0.5)
      c.quadraticCurveTo(16.6 + cheek * 0.4, -8, 15.2, -5.4)
      c.quadraticCurveTo(11, -0.6 + cheek * 0.5, 2, -1)
      c.quadraticCurveTo(-8, -1.2, -12, -4.6 + sq * 0.3)
    }
    inkBlob(c, body, SKIN)
    // karın kremi, sırt benekleri, bronz parıltı
    dab(c, 1.6, -2.6, 11.4, 2.2, BELLY)
    dab(c, 10, -3.6 + cheek * 0.3, 4.6 + cheek, 2 + cheek * 0.6, BELLY)
    for (const [x, y, rx] of [[-8, -9.4, 1.2], [-4.4, -12.2, 1.5], [-0.4, -13.4, 1.3], [3.6, -13.2, 1.6], [-6.2, -6.6, 1], [0.8, -9.8, 1.2], [6.4, -11.6, 1.1], [-2.2, -7.8, 0.9]] as const)
      dab(c, x, y + sq * 0.6, rx, rx * 0.72, SPOT)
    hair(c, [-10.4, -8.6 + sq * 0.5, -5, top + 2.6, 2, top + 1.6, 9, top + 2.2], 0.7, BRONZE)
    // yan çizgi
    hair(c, [-11, -6.4, -4, -7.4, 4, -7.2, 9, -8.6], 0.3, 'rgba(232,220,170,0.45)')
    volume(c, body, shade(SH))
    // sırt yüzgeci: küçük, yuvarlak
    fine(() => blob(c, () => {
      c.moveTo(-3.2, top + 0.6)
      c.quadraticCurveTo(-2.6, top - 3.4, 0.6, top - 2.6)
      c.quadraticCurveTo(1.4, top - 1, 1.2, top + 0.2)
    }, SKIN_D, shade(SH)))
    // göğüs yüzgeci: başın altında, gövdeyi yerden kaldırır gibi
    c.save()
    c.translate(6.4, -3.4)
    c.rotate(low ? 0.5 : Math.sin(t * 3) * 0.12)
    fine(() => blob(c, () => {
      c.moveTo(0.6, -0.6)
      c.quadraticCurveTo(-0.6, 2.8, -3.4, 3.4)
      c.quadraticCurveTo(-5.6, 2.8, -5.4, 1.2)
      c.quadraticCurveTo(-3, 0.6, -1.4, -1.4)
    }, '#6e6230', shade(SH)))
    for (const [x, y] of [[-4.6, 2.2], [-3.4, 2.8], [-2, 2.4]] as const) hair(c, [0, 0, x, y], 0.25, 'rgba(36,32,12,0.5)')
    c.restore()
    // ıslaklık: sırt ve başta parlak leke ve damlalar
    gloss(c, 0, top + 3, -2, 0, 2.6, out ? 0.25 : 0.5)
    gloss(c, 9, top + 3.4, -1, 0, 1.8, out ? 0.2 : 0.45)
    for (let i = 0; i < 2; i++) {
      const k = frac(t * 0.8 + i * 0.5)
      dab(c, -6 + i * 9, top + 3 + k * 8, 0.42, 0.6, `rgba(190,226,236,${(0.8 * (1 - k)).toFixed(3)})`)
    }
    // ağız: geniş dudak çizgisi; fışkırtırken kocaman açılır, su fışkırır
    const gape = spray ? 2.4 + Math.sin(t * 16) * 0.3 : blow ? 1.6 : 0
    if (gape) {
      fine(() => blob(c, () => {
        c.moveTo(9.4, -6.2)
        c.lineTo(15.8, -7.2 - gape * 0.4)
        c.quadraticCurveTo(15.6, -4.4 + gape * 0.6, 12.6, -3.4 + gape * 0.5)
        c.quadraticCurveTo(10, -4.2, 9.4, -6.2)
      }, GOB))
      dab(c, 12.8, -4.4 + gape * 0.4, 1.6, 0.5, TONGUE)
      for (const x of [11, 12.6, 14.2]) dab(c, x, -6.4 - (x - 9.4) * 0.15, 0.4, 0.28, '#fffaf0')
    } else {
      // geniş ağız: koyu dudak çizgisi, altında açık alt dudak
      hair(c, [9.2, -5.6, 12.4, -6.1, 15.6, -6.9], 0.75, '#3a2a14')
      hair(c, [9.6, -5, 12.6, -5.3, 15.2, -6], 0.55, 'rgba(240,214,170,0.75)')
    }
    // sıcak su fışkırması
    if (spray)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 3 + i / 6)
        c.save()
        c.globalAlpha *= 1 - k * 0.8
        dab(c, 16 + k * 9, -6 - k * 4 + k * k * 3 + (i % 2) * 0.8, 0.9 + k * 0.6, 0.7 + k * 0.4, i % 3 ? 'rgba(150,214,236,0.9)' : '#f6f4f0')
        c.restore()
      }
    // göz: başın tepesinde küçük ama okunur; yanak ve şakak işaretleri
    eye(c, 10.8, -11.6 + sq * 0.5, mood === 'dizzy' ? 2.3 : 2.1, mood, t, '#2a2410')
    dab(c, 11.6, -8.2, 0.9, 0.45, BLUSH)
    if (!gape) mouth(c, 13.6, -5.2, 1, mood, t, '#3a2a14')
    aura(c, mood, t, 7.6, -14.4, 16.4, -9)
    // bıyıklar: üst çeneden iki uzun bıyık (ileri, aşağı, ucu yukarı kıvrık), çenede dört kısa; yorgunken yere sarkar
    const ws = Math.sin(t * 2.6) * 0.8
    const whisker = (x: number, y: number, far: boolean) => {
      const f = far ? -0.8 : 0
      let pts: number[]
      if (low) pts = [x, y, x + 2.6, y + 2.2, x + 3.6, y + 5, x + 4.4 + f, -0.6, x + 6.4 + f, -0.3]
      else if (rise) pts = [x, y, x + 1.6, y + 2.2, x + 1 + f, y + 5, x - 0.8 + f + ws * 0.3, y + 7.4]
      else {
        const k = mad(mood) ? Math.sin(t * 14) * 0.6 : ws
        pts = [x, y, x + 2.8, y - 1.6, x + 5.2 + f, y - 1.2 + k * 0.2, x + 6.6 + f, y + 1.2 + k * 0.5, x + 6.2 + f, y + 3.8 + k * 0.8, x + 4.8 + f, y + 5.6 + k]
      }
      hair(c, pts, far ? 0.75 : 0.95, far ? '#3e3a1e' : WHISK)
      hair(c, pts.slice(0, 6), 0.32, 'rgba(220,206,150,0.5)')
    }
    whisker(14, -8.6, true)
    for (const [x, d] of [[11.2, -0.6], [12.4, 0], [13.4, 0.5], [14.4, 1]] as const) {
      const dr = low ? 1.6 : 0.4 + Math.sin(t * 3 + x) * 0.3
      hair(c, [x, -4 + gape * 0.4, x + d, -2.2 + gape * 0.4 + dr * 0.5, x + d * 1.4 + 0.3, -1.2 + gape * 0.4 + dr], 0.38, WHISK)
    }
    whisker(14.8, -7.8, false)
    // buhar: hep ince tüter; yağmurdan önce sırtta bulut kabarır, yağmurda ağızdan göğe üflenir
    if (brew) {
      vapor(-2, top - 1, 6, 1, 1.2)
      for (const [x, y, r] of [[-4, top - 4, 2.6], [0.4, top - 5.6, 3], [4.4, top - 4.2, 2.4]] as const) {
        const p = 1 + Math.sin(t * 6 + x) * 0.08
        dab(c, x, y, r * p, r * 0.8 * p, 'rgba(246,244,240,0.8)')
      }
    } else if (blow) vapor(15.6, -9, 5, 1.2, 1.8)
    else vapor(-2, top, out ? 2 : 3, 0, 0.5)
    c.restore()
  },
  // Sarı Taksi: yuvarlak hatlı eski New York taksisi; farları göz, ızgarası ağız, tepesinde TAXI lambası. Toslarken öne
  // eğilir, tekerleri döner, egzozdan duman; seker; bavul atarken bagajı açılır. Yorulunca kaputundan buhar çıkar.
  newyork: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const run = b.move === 'charge' && b.state === 'attack' && !air
    const toss = b.move === 'throw' && (b.state === 'warn' || b.state === 'attack')
    const low = beat(mood) || mood === 'sleep'
    const YEL = '#f2c232'
    const YEL_D = '#b8861a'
    c.save()
    c.scale(b.w / 30, b.h / 22)
    const sq = low ? 1.6 : 0
    const tilt = run ? 0.06 : air ? -0.05 : 0
    c.rotate(tilt)
    // egzoz dumanı
    if (run || mad(mood))
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 2 + i / 4)
        dab(c, -15 - k * 7, -3 - k * 3, 1.2 + k * 2, 1 + k * 1.4, `rgba(200,200,206,${(0.6 * (1 - k)).toFixed(3)})`)
      }
    // tekerler: dönen jant
    const spin = run ? t * 18 : 0
    for (const x of [-8.6, 8.6]) {
      ell(c, x, -3.2, 3.4, 3.4, '#26262a')
      ell(c, x, -3.2, 1.6, 1.6, '#c8c8d0')
      hair(c, [x + Math.cos(spin) * 1.4, -3.2 + Math.sin(spin) * 1.4, x - Math.cos(spin) * 1.4, -3.2 - Math.sin(spin) * 1.4], 0.4, '#6a6a72')
    }
    // gövde: alçak yuvarlak kasa, kabin
    blob(
      c,
      () => {
        c.moveTo(-14.6, -4.6 + sq)
        c.quadraticCurveTo(-15, -10.6 + sq, -10, -11 + sq)
        c.lineTo(-6.4, -11.2 + sq)
        c.quadraticCurveTo(-4.6, -17.4 + sq, 1.6, -17.4 + sq)
        c.quadraticCurveTo(6.6, -17.4 + sq, 8, -11.2 + sq)
        c.lineTo(12, -10.6 + sq)
        c.quadraticCurveTo(15.4, -9.6 + sq, 14.8, -4.6 + sq)
        c.closePath()
      },
      YEL,
      shade(YEL_D),
    )
    // camlar, damalı şerit, krom tampon
    poly(c, [-4.8, -11.6 + sq, -3.4, -16 + sq, 1, -16 + sq, 1, -11.6 + sq], '#9ec0d4')
    poly(c, [2.2, -11.6 + sq, 2.2, -16 + sq, 5.4, -16 + sq, 7, -11.6 + sq], '#9ec0d4')
    for (let i = 0; i < 9; i++) dab(c, -11 + i * 2.6, -8.4 + sq, 0.6, 0.6, i % 2 ? '#26262a' : '#f8f0d8')
    stroke(c, [-15, -4.2 + sq, 15, -4.2 + sq], 1, '#e4e4ea')
    gloss(c, 0, -14 + sq, -2, -1, 2.4, 0.4)
    // tepe lambası
    fine(() => poly(c, [-1.6, -17.2 + sq, -1.2, -19.4 + sq, 3.4, -19.4 + sq, 3.8, -17.2 + sq], mad(mood) ? '#ffe07a' : '#f8f0d8'))
    // bagaj: bavul atarken açılır
    if (toss) fine(() => poly(c, [-14.4, -10.6 + sq, -16, -15.4, -12.2, -15.6, -10.4, -11 + sq], YEL, YEL_D))
    // farlar göz, ızgara ağız
    eye(c, 11.4, -8.4 + sq, 1.9, mood, t)
    fine(() => poly(c, [9.8, -6.4 + sq, 14.6, -6.4 + sq, 14.2, -4.8 + sq, 10.2, -4.8 + sq], '#c8c8d0'))
    for (let i = 0; i < 3; i++) hair(c, [10.8 + i * 1.3, -6.2 + sq, 10.8 + i * 1.3, -5 + sq], 0.3, '#6a6a72')
    // yorgunken kaputtan buhar
    if (low && mood !== 'sleep')
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 1.4 + i / 3)
        dab(c, 10 + i, -11 - k * 8, 1 + k * 1.6, 0.8 + k, `rgba(240,240,244,${(0.7 * (1 - k)).toFixed(3)})`)
      }
    c.restore()
    aura(c, mood, t, -12, -20, 12, -12)
  },
  // Tüylü Yılan (Quetzalcóatl): piramit basamağındaki taş yılan başı canlanmış; yeşil tüy yakalı, pullu kıvrımlı gövde,
  // turkuaz ve kırmızı boyalı. Toslarken yere yatar, kuyruk vuruşunda kalkar; yeşim atarken ağzını açar.
  meksiko: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const run = b.move === 'charge' && b.state === 'attack' && !air
    const lift = b.move === 'sweep' && b.state === 'warn'
    const spit = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const low = beat(mood) || mood === 'sleep'
    const SC = '#4aa88a'
    const SC_D = '#2a6a5a'
    const FE = ['#3ac46a', '#2a9a4a', '#f2c24a', '#e8467a']
    c.save()
    c.scale(b.w / 30, b.h / 22)
    const wave = (x: number) => Math.sin(x * 0.45 + t * (run ? 14 : 3)) * (low ? 0.6 : 1.6)
    // kuyruk ve gövde: kıvrım kıvrım halkalar (arkadan öne)
    const tailUp = lift ? -6 : 0
    for (let i = 0; i < 8; i++) {
      const x = -13 + i * 2.6
      const y = -3.6 + wave(x) + (i < 3 ? tailUp * (1 - i / 3) : 0)
      ell(c, x, y, 2.6 + i * 0.12, 2.6 + i * 0.12, i % 2 ? SC : '#58b89a', SC_D)
      dab(c, x, y + 1.2, 1.4, 0.6, 'rgba(242,194,74,0.7)')
    }
    // çıngırak ucu
    fine(() => poly(c, [-15.4, -4 + tailUp, -18, -6.4 + tailUp, -17.4, -2.6 + tailUp], '#f2c24a', '#a8862a'))
    // tüy yakası: başın arkasında yelpaze
    const hx = 9.6
    const hy = low ? -6 : run ? -7.4 : -10.6
    const flare = mad(mood) ? 1.25 : low ? 0.7 : 1
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9
      const L = 7.4 * flare
      blob(
        c,
        () => {
          c.ellipse(hx - 1 + Math.cos(a) * L * 0.55, hy + Math.sin(a) * L * 0.55, L * 0.5, 1.3, a, 0, Math.PI * 2)
        },
        FE[i % FE.length],
      )
    }
    // baş: iri taş başı, kare çene, kırmızı boyalı burun
    blob(
      c,
      () => {
        c.moveTo(hx - 5, hy - 4.6)
        c.quadraticCurveTo(hx + 2, hy - 7, hx + 6.6, hy - 3)
        c.lineTo(hx + 7, hy + (spit ? 0.4 : 1.6))
        c.lineTo(hx - 4.4, hy + 3.4)
        c.quadraticCurveTo(hx - 6.4, hy - 0.6, hx - 5, hy - 4.6)
      },
      SC,
      shade(SC_D),
    )
    if (spit) {
      poly(c, [hx + 1, hy + 1.6, hx + 7, hy + 1.2, hx + 6, hy + 4.2, hx - 0.4, hy + 3.4], '#4a1420')
      dab(c, hx + 4, hy + 2.6, 1.2, 0.7, '#7ad8a8')
    }
    dab(c, hx + 5.6, hy - 2.4, 1.2, 0.8, '#d8463a')
    for (const [dx, dy] of [[-2.4, -3.4], [0, -4.6], [-3.4, -0.6]] as const) dab(c, hx + dx, hy + dy, 0.8, 0.5, 'rgba(242,194,74,0.7)')
    fine(() => poly(c, [hx + 6.2, hy + 1.4, hx + 6.8, hy + 3.4, hx + 5.4, hy + 1.6], CREAM))
    eye(c, hx + 2.2, hy - 2.2, 1.7, mood, t)
    c.restore()
    aura(c, mood, t, 2, hy - 14, 16, hy - 4)
  },
  // Malecón Yengeci: dev kara yengeç; kızıl-mor kabuk, iki iri kıskaç, uzun saplı gözler. Yan yan toslar, kıskaçlarını
  // şaklatır; sıçrarken bacaklarını toplar. Yorulunca kabuğundan köpük kabarcıkları çıkar.
  havana: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const run = b.move === 'charge' && b.state === 'attack' && !air
    const low = beat(mood) || mood === 'sleep'
    const SH = '#8a2a3a'
    const SH_L = '#c8465a'
    c.save()
    c.scale(b.w / 28, b.h / 20)
    const sq = low ? 2 : 0
    // bacaklar: dört çift, yürürken sırayla
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1]) {
        const ph = t * 16 + i * 1.3 + (s > 0 ? Math.PI : 0)
        const lift = run ? Math.max(0, Math.sin(ph)) * 1.6 : 0
        const fx = s * (9 + i * 1.6) + (air ? -s * 2 : 0)
        stroke(c, [s * (4 + i * 1.4), -6 + sq, s * (8 + i * 1.6), -8 + sq - lift, fx, (air ? -3 : -0.4) - lift], 1.1, i % 2 ? SH : '#7a2232')
      }
    // kabuk: geniş yassı oval
    blob(c, () => c.ellipse(0, -8 + sq, 10.4, 6.4, 0, 0, Math.PI * 2), SH_L, shade(SH))
    dab(c, -2.4 * LIT, -11 + sq, 4.4, 1.6, 'rgba(255,214,200,0.35)')
    for (const [x, y] of [[-4, -9], [3, -10], [0, -6.6], [5.4, -7.4], [-6, -6.8]] as const) dab(c, x, y + sq, 0.7, 0.5, 'rgba(90,20,40,0.45)')
    // kıskaçlar: şaklar
    const snap = mad(mood) || run ? Math.abs(Math.sin(t * 10)) * 0.5 : 0.15
    for (const s of [-1, 1]) {
      const cx = s * 12.4
      const cy = -10.6 + sq - (run ? 1.2 : 0)
      stroke(c, [s * 7.6, -9 + sq, s * 10, -11 + sq, cx, cy], 1.6, SH)
      ell(c, cx + s * 1.6, cy - 1.2, 3, 2.2, SH_L, SH, -s * 0.3)
      c.save()
      c.translate(cx + s * 3.6, cy - 1.6)
      c.rotate(-s * snap)
      fine(() => poly(c, [0, 0, s * 3.2, -1.6, s * 2.6, 0.4], '#e8c8b0', SH))
      c.restore()
    }
    // saplı gözler
    const sway = Math.sin(t * 3) * 0.4
    for (const s of [-1, 1]) {
      hair(c, [s * 2.2, -13.4 + sq, s * 2.8 + sway, -17 + sq * 1.4], 0.8, SH)
      eye(c, s * 2.8 + sway, -17.6 + sq * 1.4, 1.5, mood, t)
    }
    mouth(c, 0, -6.4 + sq, 1.4, mood, t)
    // yorgunken köpük kabarcıkları
    if (low && mood !== 'sleep')
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 0.9 + i / 4)
        dab(c, -3 + i * 2, -10 - k * 9, 0.8 + k * 0.6, 0.8 + k * 0.6, `rgba(240,250,255,${(0.75 * (1 - k)).toFixed(3)})`)
      }
    c.restore()
    aura(c, mood, t, -8, -22, 8, -14)
  },
  // Urca Saguisi: Şeker Somunu'nun ağaçlarında dolaşan küçük maymun, kocaman. Gri-kahve kırçıllı post, kulaklarında
  // beyaz püskül, alnında beyaz leke, ince halkalı upuzun kuyruk. Sekerken kuyruğu kıvrılır; atarken muzu başının
  // üstüne kaldırır; dalarken dört ayağını toplar. Yorgunken kuyruğunu yere sarkıtır, püskülleri iner
  rio: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const low = beat(mood) || mood === 'sleep'
    const toss = b.move === 'throw' && b.state === 'warn'
    const tuck = air && b.move === 'dive'
    const FUR = '#8a8278'
    const FUR_D = '#5a5048'
    const FUR_L = '#b4aca0'
    const FACE = '#e8cdb0'
    const TUFT = '#fbf8f0'
    c.save()
    c.scale(b.w / 22, b.h / 24)
    const sq = low ? 2.4 : 0
    // kuyruk: arkada S kıvrımı, halka halka; yorgunken yere sarkar
    const sw = Math.sin(t * 3) * 1.4
    const tail = low
      ? [-6, -6 + sq, -10, -3, -14, -0.6, -18, -0.4, -21, -1.4]
      : [-6, -7 + sq, -11, -10 + sw * 0.4, -14, -16 + sw, -12, -21 + sw, -8.4, -22.6 + sw * 0.6]
    stroke(c, tail, 2.4, FUR_D)
    for (let i = 1; i < tail.length / 2 - 1; i++) {
      const x = (tail[i * 2] + tail[i * 2 + 2]) / 2
      const y = (tail[i * 2 + 1] + tail[i * 2 + 3]) / 2
      dab(c, x, y, 1, 1, FUR_L)
    }
    // arka bacaklar: çömelik; dalarken toplanır
    const legY = tuck ? -5 : -2.6
    for (const k of [-1, 1]) {
      ell(c, k * 3.6 - 0.6, legY - 2 + sq * 0.4, 3.2, 3.6, k < 0 ? FUR_D : FUR, FUR_D)
      fine(() => ell(c, k * 3.6 + 1.2, legY + 1.6 - (tuck ? 1 : 0), 2, 1.1, '#3e342e'))
    }
    // gövde: kırçıllı post, sırtta enine soluk çizgiler
    ell(c, -0.6, -10 + sq, 6.4, 6.8, FUR, FUR_D)
    for (const y of [-14, -11.4, -8.8]) hair(c, [-5.6, y + sq, -2.2, y - 0.8 + sq], 0.6, 'rgba(230,224,212,0.55)')
    dab(c, -2.4 * LIT, -13.6 + sq, 2.6, 1.4, 'rgba(255,248,236,0.28)')
    // ön kollar: atarken muz başın üstünde
    const hand: [number, number] = toss ? [3.2, -26 + sq] : low ? [5, -2] : tuck ? [4, -6] : [5.6, -6.4 + sq]
    stroke(c, [2.8, -12 + sq, toss ? 4.4 : 5.4, toss ? -18 + sq : -9 + sq, hand[0], hand[1]], 2, FUR_D)
    if (toss || mood === 'angry') {
      c.save()
      c.translate(hand[0] + 0.6, hand[1] - (toss ? 1.2 : 0.4))
      c.rotate(toss ? -0.6 + Math.sin(t * 12) * 0.2 : 0.4)
      fine(() => {
        blob(
          c,
          () => {
            c.moveTo(-3.6, 0.6)
            c.quadraticCurveTo(0, 3.6, 3.8, -0.8)
            c.quadraticCurveTo(0, 1.4, -3.6, 0.6)
          },
          '#f2d43a',
          shade('#b8941c', 0.6, -0.5),
        )
        ell(c, 3.9, -0.9, 0.6, 0.6, '#5a4418')
      })
      c.restore()
    }
    // baş: yuvarlak, açık ten rengi yüz, alında beyaz leke
    const hx = 3.2
    const hy = -18.6 + sq * 1.2
    // kulak püskülleri: beyaz, kabarık; yorgunken iner
    for (const k of [-1, 1]) {
      const droop = low ? 2.4 : 0
      const fl = Math.sin(t * 5 + k) * 0.3
      puff(c, hx + k * 5.4, hy - 2.4 + droop, 2.6, 2.2 + fl, 6, 1.4, TUFT, '#cfc8bc')
    }
    ell(c, hx, hy, 5, 4.8, FUR_D, '#3a322c')
    ell(c, hx + 0.8, hy + 0.8, 3.4, 3.4, FACE, '#c4a080')
    dab(c, hx + 0.4, hy - 3.6, 1.2, 0.9, TUFT)
    eye(c, hx - 0.6, hy - 0.4, 1.2, mood, t)
    eye(c, hx + 2.4, hy - 0.4, 1.2, mood, t)
    fine(() => ell(c, hx + 1, hy + 1.8, 0.7, 0.45, '#4a3a34'))
    mouth(c, hx + 1, hy + 2.9, 1.2, mood, t)
    gloss(c, hx, hy, -2.2, -2.8, 1.4, 0.35)
    c.restore()
    aura(c, mood, t, hx + 4, hy - 3, hx - 1, hy - 6)
  },
  // Dev Hornero: Arjantin'in milli kuşu fırıncı kuş; kızıl-tarçın sırt, kum rengi karın, bembeyaz gırtlak, gözün üstünde
  // soluk kaş çizgisi, ince hafif kıvrık gaga, uzun ince bacaklar, kısa pas renkli kuyruk. Hat kendi koyusundan. Zıplamadan
  // önce çöküp kuyruğunu diker, dalarken kanatlarını geriye yatırır, çamur topu fırlatmadan önce gagasında çamur tutup
  // kanadını öne savurur; yorulunca tüyleri kabarır, kanatları yanlara sarkar, başı öne düşer
  buenosaires: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const load = b.move === 'volley' && b.state === 'warn'
    const flick = b.move === 'volley' && b.state === 'attack'
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const crouch = b.state === 'warn' && !load && !air
    const F = out ? '#b87a4e' : '#b0683a'
    const F_D = '#8a4e2a'
    const SH = '#4a2414'
    const BELLY = '#ecd2a8'
    const THROAT = '#fbf2e2'
    const BEAK = '#5a4a40'
    const LEG = '#9a8270'
    const LINE = '#f4e2c8'
    const MUD = '#7a5434'
    c.save()
    c.scale(b.w / 26, b.h / 24)
    const sq = crouch ? 1.8 : out ? 1.2 : nap ? 0.6 : 0
    let ang = 0
    if (diving) ang = 0.5
    else if (load) ang = -0.1
    else if (out) ang = 0.12 + Math.sin(t * 2.6) * 0.04
    c.translate(0, -6)
    c.rotate(ang)
    c.translate(0, 6 + sq)
    // bacaklar: uzun, ince; fırıncı kuş yerde yürüyen bir kuştur, uçarken geriye toplanır
    const legAt = (x: number, col: string) => {
      if (air) {
        stroke(c, [x, -7, x - 3.2, -5, x - 4.6, -4.4], 0.8, col)
        return
      }
      stroke(c, [x, -7 - sq * 0.5, x + 0.6, -3.4 - sq * 0.3, x + 0.2, -0.6 - sq], 0.8, col)
      for (const d of [-1.3, 0.3, 1.7]) stroke(c, [x + 0.2, -0.6 - sq, x + 0.2 + d, -sq], 0.4, col, false)
    }
    legAt(2, '#7e6858')
    const wing = (sx: number, sy: number, a: number, len: number, col: string, near: boolean) => {
      c.save()
      c.translate(sx, sy)
      c.rotate(a)
      blob(
        c,
        () => {
          c.moveTo(0, -1.8)
          c.quadraticCurveTo(len * 0.5, -3.2, len, -1.4)
          c.lineTo(len * 1.02, -0.2)
          c.lineTo(len * 0.86, 0.4)
          c.lineTo(len * 0.9, 1.4)
          c.lineTo(len * 0.7, 1.6)
          c.quadraticCurveTo(len * 0.3, 3.2, 0, 2.2)
        },
        col,
        shade(SH),
      )
      // kanat ucunda koyu birincil tüyler, ortasında soluk kanat bandı
      hair(c, [len * 0.62, -1.8, len * 0.98, -0.6], 0.5, 'rgba(60,30,16,0.6)')
      hair(c, [len * 0.3, 0.6, len * 0.62, 0.4], 0.5, near ? 'rgba(240,196,140,0.6)' : 'rgba(240,196,140,0.3)')
      c.restore()
    }
    const spread = air || out
    const beat2 = air && !diving ? Math.sin(t * 9) * 0.3 : 0
    if (diving) wing(1, -14, -2.7, 11.5, F_D, false)
    else if (out) wing(-1, -12, -2.6 + Math.sin(t * 2) * 0.05, 9.5, F_D, false)
    else if (spread) wing(1.4, -14.4, -1.2 - beat2, 12, F_D, false)
    // kısa pas renkli kuyruk: çömelince dikilir
    const tail = crouch ? -0.5 : out ? 0.25 : 0
    c.save()
    c.translate(-5, -9.6)
    c.rotate(tail)
    blob(
      c,
      () => {
        c.moveTo(0, -1)
        c.lineTo(-7.2, 0.4)
        c.lineTo(-7.4, 2.2)
        c.lineTo(0.6, 2.2)
      },
      '#c0703a',
      shade(SH),
    )
    hair(c, [-1, 0.6, -6.6, 1.2], 0.3, 'rgba(74,36,20,0.4)')
    c.restore()
    // gövde: tombul damla; sırtı kızıl, karnı kum rengi
    const pf = load ? 0.6 : out ? 0.6 : 0
    blob(c, () => c.ellipse(-0.6, -10.6, 7 + pf, 5.6 + pf, -0.36, 0, Math.PI * 2), F, shade(SH))
    blob(c, () => c.ellipse(1.4, -8.6, 4.8 + pf, 3.6 + pf * 0.6, -0.5, 0, Math.PI * 2), BELLY)
    hair(c, [-5.2, -12.4, -2.4, -15, 1.2, -15.8], 0.8, 'rgba(240,170,110,0.45)')
    if (out)
      for (let i = 0; i < 6; i++) {
        const a = -2.6 + i * 0.7
        const x = -0.6 + Math.cos(a) * 7
        const y = -10.6 + Math.sin(a) * 5.8
        const w = Math.sin(t * 6 + i) * 0.3
        fine(() => poly(c, [x - Math.sin(a) * 0.9, y + Math.cos(a) * 0.9, x + Math.cos(a + w) * 2.4, y + Math.sin(a + w) * 2.4, x + Math.sin(a) * 0.9, y - Math.cos(a) * 0.9], F))
      }
    legAt(-0.2, LEG)
    if (diving) wing(-1, -13.4, -2.9, 12, F, true)
    else if (out) wing(-2, -12.2, 2.5 + Math.sin(t * 2) * 0.05, 9.5, F, true)
    else if (flick) wing(0.6, -13.6, -0.3 + Math.sin(t * 18) * 0.25, 10.5, F, true)
    else if (spread) wing(-1.6, -14, -2.3 + beat2, 12.5, F, true)
    else wing(2.2, -13.2, 2.78, 9.5, '#a85e32', true)
    // baş: yuvarlak, beyaz gırtlak, soluk kaş; ince kıvrık gaga
    let hx = 5
    let hy = -16.2
    let ha = 0
    if (nap) [hx, hy, ha] = [4.4, -14.2, 0.5]
    else if (out) [hx, hy, ha] = [5.6, -13.4, 0.42]
    else if (diving) [hx, hy, ha] = [5.6, -15.4, 0.1]
    else if (load) [hx, hy, ha] = [4.8, -17.2, -0.15]
    else if (crouch) [hx, hy, ha] = [5.2, -15, 0.1]
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    blob(c, () => c.ellipse(0, 0, 3.9, 3.6, -0.1, 0, Math.PI * 2), F, shade(SH))
    blob(c, () => c.ellipse(1.2, 2, 2.4, 1.6, -0.3, 0, Math.PI * 2), THROAT)
    hair(c, [-2.2, -2.2, 0, -3.3, 2.2, -2.8], 0.5, 'rgba(240,170,110,0.5)')
    // kaş çizgisi
    hair(c, [-1.6, -1.6, 0.6, -2.2, 2.8, -1.4], 0.45, 'rgba(250,236,210,0.85)')
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(2.6, -0.6)
          c.quadraticCurveTo(6, -0.6, 8.4, 1.6)
          c.quadraticCurveTo(6, 0.6, 2.8, 0.7)
        },
        BEAK,
        shade(SH),
      ),
    )
    // gagada çamur topu: fırlatmadan önce
    if (load) {
      ell(c, 8.4, 1.8, 1.5, 1.3, MUD, SH)
      dab(c, 8, 1.3, 0.5, 0.35, 'rgba(220,180,140,0.5)')
    }
    eye(c, 0, -0.6, mood === 'dizzy' ? 2.2 : 2, mood, t, LINE)
    if (!load) mouth(c, 3.2, 1.4, 0.8, mood, t, LINE)
    aura(c, mood, t, -3, -3.2, 8.6, 0.8)
    c.restore()
    // fırlatırken saçılan çamur damlaları
    if (flick)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 2 + i / 4)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, 8 + k * 6 + i, -14 + i * 1.2 + k * 3, 0.6, 0.5, MUD)
        c.restore()
      }
    // yorgunken dökülen tüy
    if (out)
      for (let i = 0; i < 2; i++) {
        const k = frac(t * 0.7 + i / 2)
        c.save()
        c.globalAlpha *= 1 - k
        c.translate(-4 + i * 7 + Math.sin(k * 9) * 1.4, -16 + k * 14)
        c.rotate(Math.sin(k * 7) * 0.8)
        dab(c, 0, 0, 0.5, 1.5, F)
        c.restore()
      }
    c.restore()
  },
  // And Kondoru: dünyanın en iri uçan kuşlarından; kapkara tüy, boynunda kar beyazı yaka, kanadın üstünde geniş beyaz
  // pencere, çıplak gri-kızıl baş, alnında erkek kondorun ibiği, ucu fildişi çengel gaga. Dalarken kanatlarını geriye
  // yatırır, taş yağdırırken kanat çırpar, yere vuracakken iki kanadını birden kaldırıp indirir; yorulunca kanatları
  // yanlara sarkar, yakası darmadağın olur, başı öne düşer
  cusco: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const act = b.state === 'warn' || b.state === 'attack'
    const flap = b.move === 'rain' && act
    const lift = b.move === 'sweep' && b.state === 'warn'
    const slam = b.move === 'sweep' && b.state === 'attack'
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const crouch = b.state === 'warn' && !flap && !lift && !air
    const F = out ? '#2e2a30' : '#242026'
    const F_D = '#18151a'
    const SH = '#060408'
    const WHITE = '#f2ece0'
    const WHITE_D = '#c8beb0'
    const SKIN = out ? '#9c6a66' : '#b06a5e'
    const SKIN_D = '#6e3e3a'
    const COMB = '#7a3a3a'
    const BEAK = '#e8dcc4'
    const BEAK_D = '#3a3236'
    const LEG = '#8e8682'
    const LINE = '#f0e6dc'
    c.save()
    c.scale(b.w / 26, b.h / 24)
    const sq = crouch ? 1.6 : out ? 1.2 : nap ? 0.6 : 0
    let ang = 0
    if (diving) ang = 0.5
    else if (lift) ang = -0.1
    else if (slam) ang = 0.12
    else if (out) ang = 0.1 + Math.sin(t * 2.6) * 0.04
    c.translate(0, -6)
    c.rotate(ang)
    c.translate(0, 6 + sq)
    // bacaklar: kalın, gri; pençe değil yürüyen kuş ayağı; uçarken geriye toplanır
    const legAt = (x: number, col: string) => {
      if (air) {
        stroke(c, [x, -6, x - 3, -4.4, x - 4.6, -4], 1.1, col)
        return
      }
      stroke(c, [x, -6 - sq * 0.5, x + 0.4, -3 - sq * 0.3, x + 0.2, -0.6 - sq], 1.1, col)
      for (const d of [-1.4, 0.3, 1.8]) stroke(c, [x + 0.2, -0.6 - sq, x + 0.2 + d, -sq], 0.55, col, false)
    }
    legAt(1.8, '#6e6662')
    // kanat: omuzdan geniş, üstünde beyaz pencere (ikincil tüyler), uçta parmak gibi ayrılan siyah birinciller
    const wing = (sx: number, sy: number, a: number, len: number, col: string, near: boolean) => {
      c.save()
      c.translate(sx, sy)
      c.rotate(a)
      blob(
        c,
        () => {
          c.moveTo(0, -2)
          c.quadraticCurveTo(len * 0.5, -3.8, len, -1.8)
          c.lineTo(len * 1.06, -0.6)
          c.lineTo(len * 0.92, -0.1)
          c.lineTo(len * 1.0, 1.0)
          c.lineTo(len * 0.86, 1.2)
          c.lineTo(len * 0.9, 2.3)
          c.lineTo(len * 0.74, 2.3)
          c.lineTo(len * 0.76, 3.2)
          c.lineTo(len * 0.6, 3.0)
          c.quadraticCurveTo(len * 0.3, 3.8, 0, 2.4)
        },
        col,
        shade(SH),
      )
      // beyaz pencere: kanadın arka yarısında geniş şerit, tüy uçları tırtıklı
      fine(() =>
        poly(
          c,
          [len * 0.12, 0.6, len * 0.62, 0.2, len * 0.66, 1.4, len * 0.58, 1.6, len * 0.6, 2.6, len * 0.46, 2.4, len * 0.44, 3.1, len * 0.3, 2.8, len * 0.22, 3.0, len * 0.1, 2.2],
          near ? WHITE : WHITE_D,
          near ? WHITE_D : '#8a8278',
        ),
      )
      for (const x of [0.24, 0.36, 0.48]) hair(c, [len * x, 0.7, len * x + 0.4, 2.6], 0.25, 'rgba(120,108,96,0.55)')
      for (const [x, y] of [[0.92, -0.1], [0.86, 1.2], [0.74, 2.3]] as const) hair(c, [len * 0.66, y * 0.4, len * x, y - 0.2], 0.3, 'rgba(6,4,8,0.6)')
      hair(c, [0.6, -1.8, len * 0.5, -3.3, len * 0.98, -1.7], 0.45, near ? 'rgba(170,160,180,0.4)' : 'rgba(170,160,180,0.2)')
      c.restore()
    }
    const spread = air || flap || out || lift || slam
    const beat2 = flap ? Math.sin(t * 13) * 0.5 : air && !diving ? Math.sin(t * 6) * 0.18 : 0
    if (diving) wing(1, -14, -2.7, 13, F_D, false)
    else if (out) wing(-1, -12, -2.6 + Math.sin(t * 2) * 0.05, 11, F_D, false)
    else if (lift) wing(1.4, -14.4, -1.9, 13, F_D, false)
    else if (slam) wing(1.4, -13.6, -0.2, 13, F_D, false)
    else if (spread) wing(1.4, -14.4, -1.2 - beat2, 13.5, F_D, false)
    // kısa, köşeli kuyruk
    blob(
      c,
      () => {
        c.moveTo(-4.6, -10.6)
        c.lineTo(-11, -7.4)
        c.lineTo(-11.2, -5.8)
        c.lineTo(-9.8, -6)
        c.lineTo(-9.6, -4.8)
        c.lineTo(-4.2, -6.4)
      },
      F_D,
      shade(SH),
    )
    // gövde: iri, öne eğik damla
    const pf = out ? 0.5 : lift ? 0.6 : 0
    blob(c, () => c.ellipse(-0.8, -10.6, 7.6 + pf, 6 + pf, -0.38, 0, Math.PI * 2), F, shade(SH))
    hair(c, [-5.6, -12.6, -2.4, -15.2, 1.2, -16.2], 0.8, 'rgba(160,150,176,0.35)')
    for (let i = 0; i < 4; i++) hair(c, [1 + i * 0.4, -9 + i * 1.5, 3 + i * 0.3, -8.6 + i * 1.5], 0.3, 'rgba(6,4,8,0.5)')
    // yorgunken kabarmış darmadağın tüyler
    if (out)
      for (let i = 0; i < 7; i++) {
        const a = -2.6 + i * 0.62
        const x = -0.8 + Math.cos(a) * 7.6
        const y = -10.6 + Math.sin(a) * 6.2
        const w = Math.sin(t * 6 + i) * 0.3
        fine(() => poly(c, [x - Math.sin(a) * 0.9, y + Math.cos(a) * 0.9, x + Math.cos(a + w) * 2.6, y + Math.sin(a + w) * 2.6, x + Math.sin(a) * 0.9, y - Math.cos(a) * 0.9], F))
      }
    legAt(-0.4, LEG)
    // yakın kanat: katlıyken gövdede (beyaz pencere sırtta görünür), çırpışta yukarı, vuruşta iki kanat birden aşağı
    if (diving) wing(-1, -13.4, -2.9, 13.5, F, true)
    else if (out) wing(-2, -12.2, 2.5 + Math.sin(t * 2) * 0.05, 11, F, true)
    else if (lift) wing(-1.4, -14, -2.6, 14, F, true)
    else if (slam) wing(-1, -13.2, 0.5 + Math.sin(t * 20) * 0.08, 13.5, F, true)
    else if (spread) wing(-1.6, -14, -2.3 + beat2, 14, F, true)
    else wing(2.6, -13.6, 2.8, 11, '#2a262c', true)
    // baş
    let hx = 5.2
    let hy = -16.8
    let ha = 0
    if (nap) [hx, hy, ha] = [4.4, -14.4, 0.5]
    else if (out) [hx, hy, ha] = [5.8, -13.6, 0.45]
    else if (diving) [hx, hy, ha] = [5.8, -15.6, 0.1]
    else if (lift) [hx, hy, ha] = [4.8, -17.8, -0.2]
    else if (crouch) [hx, hy, ha] = [5.4, -15.6, 0.1]
    // beyaz yaka: boynun dibinde kabarık halka; yorgunken dağınık
    const ruff = (x: number, y: number) => {
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + i * (Math.PI / 4)
        const r = 2.6 + (out ? Math.sin(t * 5 + i) * 0.5 : 0)
        const px = x + Math.cos(a) * 2.2
        const py = y + Math.sin(a) * 1.4
        fine(() => poly(c, [px - 0.9, py, px + Math.cos(a) * r * 0.55, py + Math.sin(a) * r * 0.4 + 0.6, px + 0.9, py], WHITE, WHITE_D))
      }
      blob(c, () => c.ellipse(x, y, 3.2, 2, 0, 0, Math.PI * 2), WHITE, shade(WHITE_D, 0.8, -0.6))
      hair(c, [x - 2.4, y + 0.6, x, y + 1.4, x + 2.4, y + 0.6], 0.3, 'rgba(150,138,124,0.6)')
    }
    ruff(hx * 0.6 + 0.4, hy * 0.5 - 5.6)
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    // çıplak boyun ve baş: gri-kızıl, kırışık
    fine(() => poly(c, [-2.6, 3.6, -1.6, 1, 1.4, 1, 1.2, 3.8], SKIN, SKIN_D))
    blob(c, () => c.ellipse(0, -0.2, 3.6, 3.2, -0.1, 0, Math.PI * 2), SKIN, shade(SKIN_D))
    for (let i = 0; i < 3; i++) hair(c, [-2.6 + i * 0.4, 1.4 + i * 0.6, -0.8 + i * 0.4, 1.8 + i * 0.6], 0.25, 'rgba(90,40,36,0.5)')
    // ibik: alnın üstünde koyu kızıl, dalgalı
    blob(
      c,
      () => {
        c.moveTo(-1.6, -2.6)
        c.quadraticCurveTo(-1, -5, 0.4, -4)
        c.quadraticCurveTo(1.2, -5, 2, -3.6)
        c.quadraticCurveTo(3, -3.8, 3.2, -1.8)
        c.lineTo(2.6, -1.4)
        c.quadraticCurveTo(0.6, -3, -1.6, -2.2)
      },
      COMB,
      shade(SKIN_D),
    )
    // gaga: dipte koyu, uçta fildişi çengel; taş yağdırırken açılır
    const gape = flap ? 0.8 + Math.sin(t * 12) * 0.35 : mood === 'angry' ? 0.5 : 0
    if (gape) fine(() => poly(c, [2.6, 0.4, 7.4, 1.2, 2.8, 1.6 + gape], '#6a2a3a'))
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(2.4, -1.4)
          c.quadraticCurveTo(5.6, -2, 7.6, -0.4)
          c.quadraticCurveTo(8.4, 0.6, 7.6, 1.6)
          c.quadraticCurveTo(7.4, 0.6, 6.6, 0.6)
          c.lineTo(2.8, 0.8)
        },
        BEAK,
        shade('#a8987e'),
      ),
    )
    fine(() => poly(c, [2.4, -1.4, 4.2, -1.6, 4.4, 0.7, 2.8, 0.8], BEAK_D))
    fine(() => poly(c, [2.8, 0.9 + gape * 0.3, 6.6, 1 + gape, 3, 1.9 + gape * 0.6], '#cfc2a8', '#8a7c66'))
    hair(c, [4.4, -1.4, 6.4, -1.2, 7.8, 0], 0.35, 'rgba(255,250,236,0.7)')
    eye(c, -0.2, -0.6, mood === 'dizzy' ? 2.3 : 2.1, mood, t, LINE)
    dab(c, 0.6, 1.6, 0.8, 0.45, 'rgba(240,120,130,0.45)')
    if (!gape) mouth(c, 3.4, 1.5, 0.8, mood, t, LINE)
    aura(c, mood, t, -3, -4.4, 8.4, 0.2)
    c.restore()
    // taş yağdırırken kanatlardan dökülen andezit kırıntıları
    if (flap)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 1.6 + i / 4)
        c.save()
        c.globalAlpha *= 1 - k
        fine(() => poly(c, [(i % 2 ? 1 : -1) * (5 + i * 2) - 0.6, -14 + k * 12, (i % 2 ? 1 : -1) * (5 + i * 2) + 0.5, -14.4 + k * 12, (i % 2 ? 1 : -1) * (5 + i * 2) + 0.3, -13.4 + k * 12], '#8a8478'))
        c.restore()
      }
    // kanatla yere vururken kalkan toz
    if (slam && !air)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 2.2 + i / 4)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        dab(c, (i % 2 ? 1 : -1) * (6 + k * 8), -1 - k * 2, 1 + k * 1.4, 0.7 + k, 'rgba(200,184,160,0.9)')
        c.restore()
      }
    // yorgunken dökülen tüy: biri siyah, biri beyaz pencereden
    if (out)
      for (let i = 0; i < 2; i++) {
        const k = frac(t * 0.7 + i / 2)
        c.save()
        c.globalAlpha *= 1 - k
        c.translate(-4 + i * 7 + Math.sin(k * 9) * 1.4, -16 + k * 14)
        c.rotate(Math.sin(k * 7) * 0.8)
        dab(c, 0, 0, 0.5, 1.6, i ? WHITE : F)
        c.restore()
      }
    c.restore()
  },
  // Dev Kızıl Fener: Kabukichō'nün meyhane kapısında sallanan kızıl kâğıt fenerlerin en büyüğü, canlanmış bir chōchin-obake.
  // Bambu kaburgalı kızıl kâğıt gövde, kara cilalı üst ve alt halka, tepede ahşap askı; kâğıdın yırtığından ağız açılmış,
  // içinden uzun pembe dil sarkar; içindeki mumun ışığı gövdeyi ortadan aydınlatır; altında küçük takunyalar (geta).
  // Sıçrayacakken çöker; havai fişek yağdıracakken tepesindeki ağızdan alev ve kıvılcım fışkırır; süpürecekken geriye yaslanıp
  // dilini kamçı gibi öne savurur. Yorulunca mumu titreyip söner: kâğıt kararır, buruşur, tepesinden ince duman tüter
  tokyo: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const low = out || nap
    const crouch = b.move === 'hop' && b.state === 'warn' && !air
    const fire = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const lash = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const whip = lash && b.state === 'attack'
    const RED = out ? '#a8382e' : '#d8302a'
    const RED_D = out ? '#5a1a1a' : '#8a1a1a'
    const LAC = '#2a2024'
    const LAC_L = '#5a4a50'
    c.save()
    c.scale(b.w / 26, b.h / 28)
    const sq = crouch ? 2.6 : low ? 1.6 : 0
    // takunyalar (geta): kısa bacaklar, iki dişli ahşap taban; havada sarkar
    for (const k of [-1, 1]) {
      const fy = air ? -1.6 : 0
      const fx = k * 3.6 + (air ? k * 0.6 : 0)
      fine(() => {
        stroke(c, [k * 3, -4.6 + sq * 0.4, fx, fy - 2.2], 1.1, '#3a2a24')
        blob(c, () => c.roundRect(fx - 2.4, fy - 2.2, 4.8, 1.2, 0.4), '#9a6a3e', shade('#5a3a20', 0.6, -0.4))
        for (const d of [-1.3, 1.3]) blob(c, () => c.rect(fx + d - 0.4, fy - 1, 0.8, 1), '#6a4426')
        hair(c, [fx - 0.8, fy - 2.2, fx, fy - 3, fx + 0.8, fy - 2.2], 0.4, '#c8302a')
      })
    }
    c.save()
    const sway = low ? -0.05 : lash ? (whip ? 0.12 : -0.14) : Math.sin(t * 2.2) * 0.05
    c.translate(0, -4 + sq * 0.5)
    c.rotate(sway)
    const rx = 9.8 + sq * 0.5
    const ry = 10.6 - sq * 0.5
    const cy = -ry - 0.4
    // mumun hâlesi (gövdenin arkasında)
    if (!low) {
      dab(c, 0, cy, rx + 4.6, ry + 4.2, fire ? 'rgba(255,170,80,0.2)' : 'rgba(255,170,100,0.12)')
      dab(c, 0, cy, rx + 2.2, ry + 2, 'rgba(255,190,120,0.12)')
    }
    // gövde: kızıl kâğıt
    ell(c, 0, cy, rx, ry, RED, RED_D)
    // içerden yanan mum: gövdenin ortası ılık parlar (sönünce kararır)
    const lit = low ? 0.12 : fire ? 0.62 : 0.42 + Math.sin(t * 9) * 0.05
    dab(c, 0.4, cy + 0.8, rx * 0.62, ry * 0.66, `rgba(255,150,80,${(lit * 0.6).toFixed(3)})`)
    dab(c, 0.4, cy + 1.2, rx * 0.36, ry * 0.4, `rgba(255,226,150,${(lit * 0.7).toFixed(3)})`)
    // bambu kaburgalar: kâğıdın altından yatay yaylar
    for (let i = -4; i <= 4; i++) {
      const y = cy + (i * ry) / 5
      const hw = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)) - 0.3
      hair(c, [-hw, y, 0, y + 0.7, hw, y], 0.32, out ? 'rgba(40,8,10,0.5)' : 'rgba(110,20,20,0.5)')
    }
    // yorgunken buruşuk kâğıt: kırık kıvrım çizgileri
    if (out) {
      hair(c, [-6, cy - 5, -4, cy - 3, -5.4, cy - 0.6, -3.2, cy + 2], 0.45, 'rgba(40,8,10,0.6)')
      hair(c, [5.6, cy + 3, 3.6, cy + 5, 5, cy + 7], 0.45, 'rgba(40,8,10,0.6)')
    }
    gloss(c, 0, cy, -4.6, -5.4, 2.2, low ? 0.2 : 0.4)
    // kara cilalı halkalar ve ahşap askı
    const top = cy - ry
    const bot = cy + ry
    blob(c, () => c.roundRect(-rx * 0.6, top - 1.6, rx * 1.2, 2.8, 1), LAC, shade('#100a0c', 0.6, -0.5))
    blob(c, () => c.roundRect(-rx * 0.6, bot - 1.2, rx * 1.2, 2.8, 1), LAC, shade('#100a0c', 0.6, -0.5))
    hair(c, [-rx * 0.5, top - 0.6, rx * 0.5, top - 0.6], 0.4, LAC_L)
    hair(c, [-rx * 0.5, bot - 0.2, rx * 0.5, bot - 0.2], 0.4, LAC_L)
    fine(() => {
      stroke(c, [0, top - 1.6, 0, top - 3.6], 0.9, '#6a4426')
      hair(c, [-1.6, top - 3.6, 0, top - 5.2, 1.6, top - 3.6], 0.7, '#6a4426')
    })
    // tepedeki ağız: havai fişek atacakken alev ve kıvılcım, yorulunca ince duman
    if (fire) {
      flame(c, 0, top - 1.4, 1.8 + (b.state === 'attack' ? 0.6 : 0), 6 + Math.sin(t * 20), t)
      for (let i = 0; i < 4; i++) {
        const k = frac(t * 2.2 + i / 4)
        const a = -Math.PI / 2 + (i - 1.5) * 0.55
        c.save()
        c.globalAlpha *= 1 - k
        spark(c, Math.cos(a) * (2 + k * 8), top - 3 + Math.sin(a) * (2 + k * 8), 1.1 - k * 0.4, t * 6 + i, i % 2 ? '#ffe68a' : '#ff7a2a')
        c.restore()
      }
    } else if (out) {
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.7 + i / 3)
        c.save()
        c.globalAlpha *= 0.55 * (1 - k)
        dab(c, Math.sin(k * 5 + i) * 1.4, top - 2 - k * 8, 1 + k * 1.6, 0.8 + k * 1.2, '#c8c4cc')
        c.restore()
      }
    }
    // yüz: kâğıda boyanmış iri gözler (ileri bakar), yanaklar
    const fx = 1.6
    eye(c, fx - 2.8, cy - 3, 1.9, mood, t)
    eye(c, fx + 2.6, cy - 3.2, 1.9, mood, t)
    if (mad(mood) && !out) fine(() => {
      for (const x of [fx - 2.8, fx + 2.6]) stroke(c, [x - 1.6, -6.4 + cy + (x < fx ? -0.2 : 0.4), x + 1.4, -5.6 + cy + (x < fx ? 0.4 : -0.2)], 0.6, LAC, false)
    })
    dab(c, fx - 5, cy + 0.4, 1.3, 0.8, BLUSH)
    dab(c, fx + 5.2, cy + 0.2, 1.3, 0.8, BLUSH)
    // yırtık ağız: kâğıdın yarığı, kenarı tırtıklı; içinden uzun pembe dil
    const open = fire || lash || mood === 'angry' || mood === 'warn'
    const my = cy + 2.6
    const mh = open ? 2.6 : out ? 1 : 1.6
    blob(
      c,
      () => {
        c.moveTo(fx - 3.6, my)
        c.lineTo(fx - 2.4, my - 0.6)
        c.lineTo(fx - 1.4, my + 0.1)
        c.lineTo(fx, my - 0.7)
        c.lineTo(fx + 1.4, my)
        c.lineTo(fx + 2.6, my - 0.5)
        c.lineTo(fx + 3.6, my + 0.2)
        c.quadraticCurveTo(fx + 1.6, my + mh * 1.4, fx - 0.6, my + mh)
        c.quadraticCurveTo(fx - 2.6, my + mh * 0.8, fx - 3.6, my)
      },
      GOB,
    )
    if (!nap) {
      // dil: dururken salınarak sarkar; süpürürken kamçı gibi öne uzar
      const wig = Math.sin(t * (open ? 9 : 3.4)) * (open ? 0.9 : 0.6)
      const tip = whip ? [fx + 13 + wig, my + 3.4] : lash ? [fx + 3, my + 7.6] : out ? [fx + 0.4, my + 4.6] : [fx + 1.2 + wig, my + 6.4 + Math.abs(wig) * 0.4]
      const ctl = whip ? [fx + 7, my + 6] : [fx + 2.6 + wig * 0.5, my + 4]
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(fx - 1.2, my + 0.4)
            c.quadraticCurveTo(ctl[0] - 1.2, ctl[1], tip[0] - 0.8, tip[1] + 0.4)
            c.quadraticCurveTo(tip[0] + 1.4, tip[1] + 1.2, tip[0] + 1, tip[1] - 0.8)
            c.quadraticCurveTo(ctl[0] + 1.4, ctl[1] - 1.4, fx + 1.6, my + 0.4)
          },
          TONGUE,
          shade('#d0506a', 0.5, -0.4),
        ),
      )
      hair(c, [fx + 0.2, my + 1, (ctl[0] + fx) / 2, (ctl[1] + my) / 2 + 0.6, tip[0] - 0.2, tip[1]], 0.3, 'rgba(160,40,70,0.55)')
    }
    aura(c, mood, t, fx + 6.4, cy - 5.6, fx + 4.6, my - 1)
    c.restore()
    c.restore()
  },
  // Inari Tilkisi: Fushimi Inari'nin kapısında nöbet tutan taş tilki (kitsune); ak taş post, sivri kulakların içi pembe, boynunda
  // kızıl önlük (yodarekake), ağzında pirinç ambarının altın anahtarı, kalkık gür kuyruğunun ucunda alev biçimli inci (hōju).
  // Hücumdan önce kuyruğunu kabartıp başını eğer, koşarken bacakları çözülür; tilki ateşi savurmadan önce oturup kuyruğunu kaldırır,
  // ucunda üç mavi alev döner; zıplamadan önce çömelir. Yorulunca kulakları düşer, kuyruğu yere serilir, anahtar ağzından sarkar
  kyoto: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const low = out || nap
    const rush = b.move === 'charge' && (b.state === 'warn' || b.state === 'attack') && !air
    const fluff = b.move === 'charge' && b.state === 'warn'
    const call = b.move === 'throw' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn' && !air
    const run = rush && b.state === 'attack' ? Math.sin(t * 24) * 1.5 : 0
    const FUR = '#f2eee4'
    const FUR_D = '#b4ac9e'
    const FUR_L = '#fffcf4'
    const RED = '#d8402c'
    const RED_D = '#8a2418'
    const GOLD = '#e2b84a'
    const GOLD_D = '#8a6414'
    const FIRE = '#7ad0f4'
    const FIRE_L = '#f0fbff'
    c.save()
    c.scale(b.w / 28, b.h / 24)
    const sq = crouch ? 2.4 : low ? 1.8 : call ? -1 : 0
    // kuyruk: gövdenin arkasından yukarı kıvrılan gür bukleler; hücumdan önce kabarır, yorulunca yere serilir
    const sw = Math.sin(t * 3) * 0.7
    const big = fluff ? 1.3 : 1
    const tail: number[] = low
      ? [-8, -7 + sq, -11.4, -5, -14.6, -3.4, -17.4, -2.6]
      : call
        ? [-7.6, -9 + sq, -10.6, -14, -10.4, -19.4 + sw * 0.3, -8.4, -23 + sw]
        : [-8, -8.6 + sq, -11.6, -12.4, -12.4, -17 + sw * 0.4, -10.6, -20.6 + sw]
    for (let i = 0; i < tail.length; i += 2) {
      const k = i / (tail.length - 2)
      puff(c, tail[i], tail[i + 1], (2.2 + k * 1.2) * big, (2 + k * 1) * big, 7, 1.2, k > 0.8 ? FUR_L : FUR, FUR_D)
    }
    const tx = tail[tail.length - 2]
    const ty = tail[tail.length - 1] - (low ? 0.4 : 2.4 * big)
    // kuyruk ucundaki hōju: alev biçimli inci
    fine(() => {
      blob(
        c,
        () => {
          c.moveTo(tx - 1.6, ty + 1)
          c.quadraticCurveTo(tx - 1.8, ty - 1, tx, ty - 2.8)
          c.quadraticCurveTo(tx + 1.8, ty - 1, tx + 1.6, ty + 1)
          c.quadraticCurveTo(tx, ty + 2, tx - 1.6, ty + 1)
        },
        GOLD,
        shade(GOLD_D, 0.6, -0.5),
      )
      dab(c, tx - 0.5, ty - 0.4, 0.5, 0.7, 'rgba(255,248,210,0.8)')
    })
    // tilki ateşi: savurmadan önce kuyruğun ucunda dönen üç mavi alev
    if (call)
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + (i * Math.PI * 2) / 3
        const fx = tx + Math.cos(a) * 4.4
        const fy = ty - 1 + Math.sin(a) * 2.6
        const fl = Math.sin(t * 20 + i) * 0.4
        fine(() => {
          dab(c, fx, fy, 2.6, 2.6, 'rgba(122,208,244,0.25)')
          blob(
            c,
            () => {
              c.moveTo(fx - 1.3, fy + 0.8)
              c.quadraticCurveTo(fx - 1.2, fy - 1.2, fx + fl, fy - 3)
              c.quadraticCurveTo(fx + 1.2, fy - 1.2, fx + 1.3, fy + 0.8)
              c.quadraticCurveTo(fx, fy + 1.8, fx - 1.3, fy + 0.8)
            },
            FIRE,
          )
          dab(c, fx, fy, 0.6, 0.9, FIRE_L)
        })
      }
    // bacaklar: ince, uzun; uzak taraf koyu, pençeler küçük
    const leg = (x: number, near: boolean, ph: number) => {
      const st = run * ph
      const top = -7.4 + sq * 0.6
      const fx = x + st + (fluff ? -0.6 : 0)
      const fy = air ? -2.6 : 0
      stroke(c, [x, top, fx + st * 0.2, top * 0.45 + fy * 0.5, fx, fy - 0.8], 2, near ? FUR : FUR_D)
      fine(() => ell(c, fx + 0.6, fy - 0.7, 1.4, 0.8, near ? FUR_L : FUR, FUR_D))
    }
    leg(-5.6, false, 1)
    leg(4, false, -1)
    // gövde: ince uzun, göğüs öne kalkık; sırtta taşın yağmur izi
    ell(c, -1, -10 + sq, 8, 4.4, FUR, FUR_D, call ? -0.25 : 0)
    hair(c, [-7, -11.6 + sq, -3, -13.4 + sq, 1.6, -13 + sq], 0.5, 'rgba(150,140,124,0.45)')
    dab(c, -3.4 * LIT, -12.4 + sq, 3, 1, 'rgba(255,255,248,0.45)')
    leg(-3.4, true, -1)
    leg(6, true, 1)
    // baş: hücumda eğik ve önde, ateş çağırırken yukarıda; yorulunca öne düşer
    let hx = 7.6
    let hy = -15.6 + sq
    let ha = 0
    if (rush) [hx, hy, ha] = [9.4 + (run ? 0.6 : 0), -12.4, 0.4]
    else if (call) [hx, hy, ha] = [6.6, -18, -0.3]
    else if (low) [hx, hy, ha] = [8.4, -11.8 + sq * 0.4, 0.4]
    // kızıl önlük: boynun altından sarkan yarım ay bez
    fine(() => {
      blob(
        c,
        () => {
          c.moveTo(hx - 5.2, hy + 2.6)
          c.quadraticCurveTo(hx - 2.4, hy + 9, hx + 1.4, hy + 4)
          c.lineTo(hx - 0.4, hy + 2.4)
          c.closePath()
        },
        RED,
        shade(RED_D, 0.6, -0.5),
      )
      hair(c, [hx - 4.6, hy + 3, hx - 2.2, hy + 3.6, hx + 0.6, hy + 3], 0.5, 'rgba(255,190,160,0.7)')
    })
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    // kulaklar: uzun, sivri; içleri pembe, uçları koyu; yorulunca yana düşer
    const ear = (x: number, rot: number) => {
      c.save()
      c.translate(x, -2.6)
      c.rotate(rot + (low ? -0.9 : fluff ? -0.25 : 0))
      poly(c, [-1.6, 0.6, 1.6, 0.6, 0.2, -5.6], x < 0 ? FUR_D : FUR, FUR_D)
      fine(() => poly(c, [-0.8, 0, 0.9, 0, 0.2, -3.8], '#f2a6a6'))
      c.restore()
    }
    ear(-1.6, -0.2)
    ear(1.4, 0.15)
    // yüz: yuvarlak alın, sivri burun; burnun ucu kara
    ell(c, 0, 0, 4.2, 3.6, FUR_L, FUR)
    poly(c, [1.6, -1.6, 7, 1, 6.6, 2, 1.6, 2.6], FUR_L, FUR)
    fine(() => ell(c, 6.8, 1.2, 0.7, 0.6, '#3a2a2a'))
    // gözlerin üstünde kızıl kaş işareti (taş tilkilerin boyalı yüzü)
    fine(() => {
      hair(c, [-2.2, -2.4, -0.8, -2.9], 0.6, RED)
      hair(c, [1.4, -2.6, 2.8, -2.2], 0.6, RED)
    })
    eye(c, -1.3, -1, 1.2, mood, t)
    eye(c, 2.2, -1.2, 1.2, mood, t)
    mouth(c, 3.6, 2.4, 1, mood, t)
    // ağızdaki altın anahtar: yorulunca bir ucu aşağı sarkar
    c.save()
    c.translate(4.2, 2.2)
    c.rotate(low ? 0.7 : call ? -0.15 : 0)
    fine(() => {
      blob(c, () => c.roundRect(-3.2, -0.45, 7, 0.9, 0.4), GOLD, shade(GOLD_D, 0.4, -0.3))
      ell(c, 4.6, 0, 1.3, 1.3, GOLD, GOLD_D)
      dab(c, 4.6, 0, 0.5, 0.5, FUR_L)
      poly(c, [-3.2, 0.3, -2.2, 0.3, -2.2, 1.8, -2.8, 1.8, -2.8, 1, -3.2, 1], GOLD, GOLD_D)
    })
    c.restore()
    dab(c, -2.2, 1.2, 0.9, 0.6, BLUSH)
    gloss(c, 0, 0, -1.8, -2, 1.2, 0.3)
    aura(c, mood, t, -3.4, -4.4, 5.6, 0.6)
    c.restore()
    // hücum ederken ayak dibinde toz
    if (run)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 3 + i / 3)
        c.save()
        c.globalAlpha *= 0.6 * (1 - k)
        dab(c, -9 - k * 5, -1 - k * 2 - i * 0.6, 1.2 + k * 1.4, 0.9 + k, '#efe6d6')
        c.restore()
      }
    c.restore()
  },
  // Taş Haechi: Gwanghwamun'un önünde nöbet tutan, haklıyı haksızdan ayıran efsanevi bekçi; açık gri granit post, kıvır kıvır
  // halkalı yele, alnında tek boynuz, göğsünde pul deseni, boynunda dancheong renkli tasma ve bronz çan, alev gibi kıvrılan
  // kuyruk. Hücumdan önce başını eğip boynuzunu öne verir, kiremit yağdırırken başını kaldırıp kükrer, zıplamadan önce
  // çömelir; yorulunca yelesi sarkar, kuyruğu yere düşer, boynuzu yana yatar
  seul: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const low = out || nap
    const butt = b.move === 'charge' && (b.state === 'warn' || b.state === 'attack') && !air
    const roar = b.move === 'rain' && b.state === 'warn'
    const crouch = b.move === 'hop' && b.state === 'warn' && !air
    const run = butt && b.state === 'attack' ? Math.sin(t * 22) * 1.4 : 0
    const STONE = '#c4bcae'
    const STONE_D = '#8a8274'
    const STONE_L = '#e2dace'
    const MANE = '#aca494'
    const MANE_D = '#7c7466'
    const HORN = '#5a5a62'
    c.save()
    c.scale(b.w / 28, b.h / 24)
    const sq = crouch ? 2.2 : low ? 1.8 : 0
    // kuyruk: arkada alev gibi üç kıvrım; yorulunca yere serilir
    const sw = Math.sin(t * 3.2) * 0.8
    const tb = low ? [-9, -6 + sq, -13, -4, -16, -2.6, -18.6, -3] : [-9, -9 + sq, -12.6, -13 + sw * 0.4, -12, -18 + sw, -9.6, -20.4 + sw]
    stroke(c, tb, 2.6, MANE_D)
    const te = tb.length - 2
    puff(c, tb[te], tb[te + 1] - (low ? 0 : 1), 2.2, 2, 6, 1.3, MANE, MANE_D)
    if (!low) for (const k of [-1, 1]) fine(() => stroke(c, [tb[4], tb[5], tb[4] + k * 2.4, tb[5] - 2.6 + sw], 0.9, MANE, false))
    // arka bacaklar ve pençeler (uzak taraf koyu)
    const leg = (x: number, near: boolean, ph: number) => {
      const st = run * ph
      const top = -7 + sq * 0.6
      const fx = x + st + (butt && !run ? -0.8 : 0)
      const fy = air ? -3 : 0
      blob(c, () => c.roundRect(fx - 1.8, top, 3.6, -top + fy - 1.2, 1.4), near ? STONE : STONE_D, shade(STONE_D, 0.8, -0.6))
      puff(c, fx + 0.6, fy - 1.2, 2.2, 1.2, 5, 1, near ? STONE_L : STONE, STONE_D)
      fine(() => {
        for (const d of [-0.6, 0.6, 1.8]) stroke(c, [fx + d, fy - 1.8, fx + d, fy - 0.6], 0.35, STONE_D, false)
      })
    }
    leg(-6, false, 1)
    leg(4.4, false, -1)
    // gövde: tıknaz granit post, sırtta kıvrık yele halkaları, karında taş damarı
    ell(c, -1.4, -10.4 + sq, 9.2, 5.8, STONE, STONE_D)
    for (let i = 0; i < 4; i++) {
      const x = -7.6 + i * 3.4
      const y = -14.6 + sq + Math.abs(i - 1.5) * 0.5 - (low ? -0.8 : 0)
      fine(() => {
        ell(c, x, y, 1.5, 1.3, MANE, MANE_D)
        stroke(c, [x - 0.6, y + 0.2, x, y - 0.5, x + 0.6, y, x + 0.2, y + 0.6], 0.4, MANE_D, false)
      })
    }
    hair(c, [-7, -8 + sq, -3.4, -7.2 + sq, 0.6, -8 + sq], 0.5, 'rgba(110,100,86,0.45)')
    // omuzda taş oymacının sarmal işareti
    hair(c, [1.6, -10 + sq, 2.6, -11 + sq, 3.6, -10 + sq, 2.8, -8.8 + sq, 1.6, -9.4 + sq, 2.2, -10.2 + sq], 0.6, 'rgba(90,82,70,0.7)')
    dab(c, -3.6 * LIT, -12.6 + sq, 3, 1.2, 'rgba(255,250,238,0.3)')
    leg(-3.6, true, -1)
    leg(6.4, true, 1)
    // baş: hücumda eğik ve önde, kükrerken yukarıda; yorulunca öne düşer
    let hx = 7.6
    let hy = -16.6 + sq
    let ha = 0
    if (butt) [hx, hy, ha] = [9.4 + (run ? 0.6 : 0), -12.6, 0.45]
    else if (roar) [hx, hy, ha] = [7, -18.4, -0.35]
    else if (low) [hx, hy, ha] = [8.2, -12.6 + sq * 0.4, 0.35]
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    // yele: başın çevresinde halka halka kıvırcık bukleler; yorulunca aşağı sarkar
    const droop = low ? 1.6 : 0
    const fl = roar ? Math.sin(t * 24) * 0.4 : Math.sin(t * 4) * 0.15
    for (let i = 0; i < 9; i++) {
      const a = -2.9 + i * 0.62
      const rr = 6.4 + (i % 2) * 0.5
      const x = Math.cos(a) * rr * 0.95 - 0.8
      const y = Math.sin(a) * rr + droop * (0.4 + Math.max(0, Math.sin(a + 1.6)))
      puff(c, x, y + fl, 2, 1.9, 6, 1.15, i % 2 ? MANE : MANE_D, MANE_D)
      fine(() => stroke(c, [x - 0.7, y + 0.3 + fl, x - 0.1, y - 0.6 + fl, x + 0.6, y + fl, x + 0.1, y + 0.6 + fl], 0.4, 'rgba(70,64,54,0.7)', false))
    }
    // tek boynuz: alnın ortasında, kara taş; yorulunca yana yatar
    c.save()
    c.translate(0.4, -4.4)
    c.rotate(low ? 0.9 : butt ? 0.35 : 0)
    fine(() => poly(c, [-1.3, 0.4, 1.3, 0.4, 0.4, -4.4, -0.2, -4.6], HORN, '#2e2e34'))
    hair(c, [-0.6, -0.6, -0.2, -3.6], 0.4, 'rgba(220,220,230,0.5)')
    c.restore()
    // yüz: iri, yuvarlak, kaşları kıvrık bukle
    ell(c, 0.8, 0, 5.4, 4.9, STONE_L, STONE)
    // burun ve geniş ağız bölgesi
    ell(c, 3.6, 2, 2.8, 2.1, '#f2ece0', STONE)
    fine(() => ell(c, 4.4, 0.6, 1.1, 0.8, '#5a4e46'))
    eye(c, -1.2, -1.4, 1.6, mood, t)
    eye(c, 2.8, -1.6, 1.6, mood, t)
    if (!mad(mood) && !out && !nap) {
      for (const x of [-1.2, 2.8]) fine(() => stroke(c, [x - 1.4, -3.2, x - 0.2, -3.9, x + 1.2, -3.4], 0.5, MANE_D, false))
    }
    mouth(c, 3.4, 2.9, roar ? 1.8 : 1.3, roar ? 'angry' : mood, t)
    if (roar || mood === 'angry') fine(() => {
      for (const d of [-1.2, 1.2]) poly(c, [3.4 + d - 0.4, 2.2, 3.4 + d + 0.4, 2.2, 3.4 + d, 3.4], '#fffaf0')
    })
    dab(c, -2.6, 1.4, 1.1, 0.7, BLUSH)
    gloss(c, 0.6, 0, -2.2, -2.6, 1.3, 0.3)
    aura(c, mood, t, -3.6, -5, 6.4, 1.4)
    c.restore()
    // göğüs: pul deseni, dancheong renkli tasma ve bronz çan
    const cx = hx - 2.8
    const cy = hy + 5.2
    for (let r = 0; r < 2; r++)
      for (let k = 0; k < 3 - r; k++) fine(() => stroke(c, [cx - 2 + k * 1.6 + r * 0.8 - 0.7, cy + 1.6 + r * 1.3, cx - 2 + k * 1.6 + r * 0.8, cy + 2.4 + r * 1.3, cx - 2 + k * 1.6 + r * 0.8 + 0.7, cy + 1.6 + r * 1.3], 0.4, STONE_D, false))
    fine(() => {
      stroke(c, [cx - 3, cy - 0.4, cx, cy + 0.6, cx + 3, cy - 0.2], 1.3, '#2e7a6e')
      hair(c, [cx - 2.6, cy - 0.3, cx, cy + 0.6, cx + 2.6, cy - 0.1], 0.4, '#c83a2e')
      const sway = Math.sin(t * (roar ? 18 : 3)) * (roar ? 0.6 : 0.25)
      ell(c, cx + sway, cy + 1.6, 1.2, 1.1, '#c8963a', '#7a5414')
      dab(c, cx + sway - 0.3, cy + 1.2, 0.4, 0.3, 'rgba(255,240,200,0.7)')
    })
    // kükrerken başın üstünden saçılan kiremit kırıkları
    if (roar)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 1.6 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        c.translate(hx - 4 + i * 4, hy - 9 - k * 6)
        c.rotate(k * 4 + i)
        fine(() => poly(c, [-1.2, -0.5, 1.2, -0.5, 1, 0.6, -1, 0.6], '#4a4c54', '#2e3036'))
        c.restore()
      }
    // hücum ederken ayak dibinde toz
    if (run)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 3 + i / 3)
        c.save()
        c.globalAlpha *= 0.6 * (1 - k)
        dab(c, -9 - k * 5, -1 - k * 2 - i * 0.6, 1.2 + k * 1.4, 0.9 + k, '#e8e0d2')
        c.restore()
      }
    c.restore()
  },
  // Ejder Uçurtma: ipini koparıp göğü sahiplenmiş kırkayak uçurtma; önde bambu çatkılı kâğıt ejder başı (kızıl yüz, altın burun,
  // pörtlek gözler, geyik boynuzu, yeşim yele, rüzgârda savrulan bıyıklar), ardında bambu çubuklara gerili kızıl-altın kâğıt
  // diskler dalga dalga kıvrılır; her çubuğun iki ucunda tüy püskülü, kuyrukta kurdeleler, gövdeden kopuk ip sarkar. Dalışta
  // gövde arkada yukarı kalkar, fişek yağdırmadan ve fener savurmadan önce ağzını açıp kükrer. Yorulunca ıslanan kâğıt sarkar,
  // disklerden su damlar, bıyıklar düşer; uyurken diskler yere serilir
  pekin: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const low = out || nap
    const diving = b.move === 'dive' && (b.state === 'attack' || b.state === 'warn') && air
    const roar = (b.move === 'rain' || b.move === 'volley') && (b.state === 'warn' || b.state === 'attack')
    const RED = out ? '#c0483e' : '#d8322a'
    const RED_D = '#7a1414'
    const GOLD = out ? '#d8b05a' : '#f2c040'
    const GOLD_D = '#9a680e'
    const JADE = '#2e9a7a'
    const JADE_D = '#14584a'
    const BAMBOO = '#c8a060'
    c.save()
    c.scale(b.w / 30, b.h / 24)
    if (!air) dab(c, -2, 0, 12, 1.2, 'rgba(40,24,30,0.2)')
    // gövde diskleri: baştan geriye küçülür; uçarken sinüs dalgası, dalışta arkada yukarı kalkar, yerdeyken serilir
    const N = 6
    const spd = mad(mood) ? 7.5 : 3.4
    const wave = low ? 0.15 : diving ? 0.45 : 1
    const pts: [number, number, number][] = []
    for (let i = 0; i < N; i++) {
      const x = 0.6 - i * 3
      const base = low ? -3.4 + (i === 0 ? -0.6 : 0) : diving ? -13 - i * 1.5 : -13.4 + i * 0.7
      const y = base + Math.sin(t * spd - i * 0.95) * 1.9 * wave * (0.45 + i * 0.16)
      pts.push([x, y, 3.5 - i * 0.3])
    }
    // kuyruk kurdeleleri: son diskten geriye, rüzgârda dalgalanır
    const [lx, ly, lr] = pts[N - 1]
    for (const k of [-1, 0, 1]) {
      const f = low ? 0.2 : 1
      stroke(c, [lx - lr + 0.4, ly + k * 0.6, lx - 4, ly + k * 1.3 + Math.sin(t * 6 + k) * 0.9 * f, lx - 6.6, ly + k * 2.2 + Math.sin(t * 6 + k + 1.2) * 1.5 * f + (low ? 1.4 : 0)], 0.75, k === 0 ? GOLD : RED, false)
    }
    // kopuk ip: ikinci diskin altından sarkar, ucu püskül gibi açılmış
    if (!low) {
      const [sx, sy, sr] = pts[1]
      const sw = Math.sin(t * 2.3)
      stroke(c, [sx, sy + sr, sx + sw * 1.2, sy + sr + 4, sx - 0.6 + sw * 2.4, sy + sr + 8], 0.32, '#f4ecdc', false)
      for (const d of [-0.5, 0, 0.5]) stroke(c, [sx - 0.6 + sw * 2.4, sy + sr + 8, sx - 0.6 + sw * 2.6 + d, sy + sr + 9.2], 0.25, '#f4ecdc', false)
    }
    for (let i = N - 1; i >= 0; i--) {
      const [x, y, r] = pts[i]
      // bambu çubuk: diskin içinden dikine geçer, dalgaya göre eğilir; iki ucunda tüy püskülü
      const tilt = low ? 1.35 : Math.sin(t * spd - i * 0.95 + 0.8) * 0.3 * wave
      const ex = Math.sin(tilt) * r * 1.85
      const ey = Math.cos(tilt) * r * 1.85
      fine(() => stroke(c, [x - ex, y - ey, x + ex, y + ey], 0.5, BAMBOO))
      for (const s of [-1, 1]) {
        const px = x + s * ex
        const py = y + s * ey
        fine(() => ell(c, px, py, 0.95, 0.95, s < 0 ? JADE : GOLD, s < 0 ? JADE_D : GOLD_D))
        if (!low) for (const d of [-0.6, 0.6]) stroke(c, [px, py, px - 1.4 + d * 0.4, py + s * 0.4 + d, px - 2.6, py + s * 0.6 + d * 1.6 + Math.sin(t * 8 + i + d) * 0.4], 0.3, s < 0 ? '#8ad0b4' : '#f8e08a', false)
      }
      const odd = i % 2 === 1
      ell(c, x, y, r, r * (low ? 0.8 : 1), odd ? GOLD : RED, odd ? GOLD_D : RED_D)
      // kâğıdın üstünde boyalı pul: iç halka ve üç benek, ışıkta parıltı
      dab(c, x, y, r * 0.56, r * 0.56 * (low ? 0.8 : 1), odd ? 'rgba(216,50,42,0.55)' : 'rgba(242,192,64,0.6)')
      for (let k = 0; k < 3; k++) dab(c, x + Math.cos(k * 2.1 + 0.4) * r * 0.75, y + Math.sin(k * 2.1 + 0.4) * r * 0.75, 0.35, 0.35, odd ? RED_D : '#fff0c0')
      gloss(c, x, y, -r * 0.4, -r * 0.45, r * 0.35, 0.35)
      // ıslanınca disklerden su damlar
      if (out) {
        const k = frac(t * 1.4 + i * 0.37)
        dab(c, x + 0.4, y + r + k * 3.2, 0.35, 0.55, `rgba(150,200,236,${(0.85 * (1 - k)).toFixed(2)})`)
      }
    }
    // baş: ilk diskin önünde; yorulunca öne düşer, uyurken yere yaslanır, kükrerken geriye kalkar
    const hx = pts[0][0] + 6.6
    const hy = pts[0][1] - (low ? 1.6 : 1.4)
    c.save()
    c.translate(hx, hy)
    c.rotate(out ? 0.32 : nap ? 0.18 : diving ? 0.45 : roar ? -0.16 : Math.sin(t * 2.2) * 0.05)
    // yeşim yele: başın arkasında kabarık püskül
    puff(c, -3.6, -0.6, 3.8, 4.4, 9, 1.5, JADE, JADE_D)
    // geyik boynuzları: altın, iki çatallı; yorgunken geriye yatar
    for (const [ox, k] of [[-2.6, 1], [-0.6, 0.85]] as const) {
      const bend = out ? 1.6 : 0
      fine(() => stroke(c, [ox, -4.4, ox - 1.6 - bend, -7.6 * k + bend, ox - 3.4 - bend * 1.6, -9.8 * k + bend * 1.6], 0.95, GOLD))
      fine(() => stroke(c, [ox - 1.4 - bend, -7 * k + bend, ox - 0.2 - bend, -9 * k + bend], 0.7, GOLD))
    }
    // yüz: kızıl kâğıt, bambu çatkının gölgesi, altın kaş kemeri
    ell(c, 0, 0, 5.8, 5.2, RED, RED_D)
    hair(c, [-5.2, 0.6, 5.4, 0.6], 0.28, 'rgba(110,30,16,0.35)')
    hair(c, [-0.6, -5, -0.6, 5], 0.28, 'rgba(110,30,16,0.35)')
    dab(c, -2.4 * LIT, -2.8, 2.2, 1, 'rgba(255,236,214,0.35)')
    // burun: altın top, iki geniş burun deliği
    ell(c, 4.2, 1.2, 3, 2.3, GOLD, GOLD_D)
    dab(c, 5.4, 0.6, 0.5, 0.4, '#6a2a10')
    dab(c, 5.6, 2, 0.5, 0.4, '#6a2a10')
    gloss(c, 4.2, 1.2, -1, -0.9, 0.9, 0.45)
    // ağız: kükrerken açık çene, sıra sıra kâğıt diş; yoksa ortak ağız çizgisi
    if (roar || (mood === 'angry' && !diving)) {
      poly(c, [0.6, 3.4, 6.8, 3.2, 6, 6.4, 1.6, 5.6], '#5a0e12')
      fine(() => {
        for (let k = 0; k < 4; k++) poly(c, [1.6 + k * 1.2, 3.4, 2.2 + k * 1.2, 4.6, 2.8 + k * 1.2, 3.35], '#fff6e6')
      })
      dab(c, 3.4, 5.2, 1.4, 0.6, TONGUE)
      // ağzın içinde fişek kıvılcımı
      if (b.move === 'rain') spark(c, 4.4, 4.6, 1 + Math.sin(t * 30) * 0.3, t * 9, '#ffd86a')
    } else mouth(c, 2.6, 3.6, 1.6, mood, t)
    // pörtlek gözler: ak top, üstünde altın kaş; ortak göz bebeği
    for (const [ex, er] of [[-0.6, 1.7], [1.8, 2]] as const) {
      fine(() => ell(c, ex, -2, er, er, '#fff8ec'))
      eye(c, ex + 0.3, -1.9, er * 0.62, mood, t)
    }
    fine(() => stroke(c, [-2.6, -4, -0.4, -4.6, 1.6, -4.4, 3.8, -3.4], 0.8, GOLD))
    // bıyıklar: burnun iki yanından uzun, rüzgârda kıvrılan; yorgunken yere sarkar
    const wv = Math.sin(t * 5.4)
    for (const [k, y0] of [[1, 1.8], [-1, 2.6]] as const) {
      const droop = out || nap ? 3.4 : 0
      stroke(c, [6, y0, 8 + wv * 0.4, y0 - 1.6 * k + droop * 0.5, 9.6, y0 + 0.6 * k + wv * 0.8 * k + droop, 8.6, y0 + 2.4 * k + droop * 1.2], 0.45, GOLD, false)
    }
    c.restore()
    aura(c, mood, t, hx - 3, hy - 5, hx + 6, hy - 6)
    c.restore()
  },
  // Yeşil Yakşa: Wat Phra Kaew'in kapısını bekleyen dev muhafız heykellerinden; yeşil yüz, yuvarlak pörtlek gözler, ağzın iki
  // köşesinden yukarı kıvrılan fildişi dişler, kat kat sivrilen altın taç (chada), altın-kızıl işlemeli zırh, beline sarılı
  // kızıl kumaş, iki eliyle önünde dikili tuttuğu koca topuz (krabong). Toslarken topuzu omzuna yatırıp öne eğilir; porselen
  // kırığı fırlatmadan önce sol elini kaldırıp mavi-ak kırıkları gösterir; yere vuracakken topuzu başının üstüne kaldırır,
  // vururken önüne indirir. Yorulunca sivri tacı yana kayar, topuzun ucu yere düşer, omuzları çöker
  bangkok: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const rush = b.move === 'charge' && b.state === 'attack'
    const brace = b.move === 'charge' && b.state === 'warn'
    const load = b.move === 'volley' && b.state === 'warn'
    const fling = b.move === 'volley' && b.state === 'attack'
    const lift = b.move === 'sweep' && b.state === 'warn'
    const slam = b.move === 'sweep' && b.state === 'attack'
    const SKIN = out ? '#5aa06a' : '#3e9a5e'
    const SKIN_D = '#1e5a36'
    const GOLD = '#f2c23a'
    const GOLD_D = '#a8761a'
    const RED = '#c8302e'
    const RED_D = '#7a1a1e'
    const IVORY = '#fbf2dc'
    const CHINA = ['#2f6fb4', '#3aa6b4', '#e86a8a']
    c.save()
    // taç kutunun biraz üstüne taşar: heykelin sivri tacı boyunun üçte biri kadardır
    c.scale(b.w / 34, b.h / 40)
    const sq = out ? 2 : nap ? 1 : brace || lift ? 1.2 : 0
    const lean = rush ? 0.2 : brace ? 0.1 : out ? 0.06 : 0
    c.translate(0, -2)
    c.rotate(lean)
    c.translate(0, 2)
    // bacaklar: kalın, dizden bükük; altın halkalı bilekler, kıvrık uçlu ayakkabı
    const step = rush ? Math.sin(t * 16) * 1.6 : 0
    for (const k of [-1, 1]) {
      const fx = k * 4.4 + (k < 0 ? -step : step)
      const ky = air ? -4.4 : 0
      stroke(c, [k * 3.4, -11 + sq, k * 4.6 + step * 0.3 * k, -6 + sq * 0.5, fx, -1.6 + ky], 3.6, k < 0 ? SKIN_D : SKIN)
      fine(() => ell(c, fx, -2.2 + ky, 1.8, 0.7, GOLD, GOLD_D))
      fine(() =>
        blob(
          c,
          () => {
            c.moveTo(fx - 2.6, 0 + ky)
            c.quadraticCurveTo(fx + 1, -1.6 + ky, fx + 3, -1.4 + ky)
            c.quadraticCurveTo(fx + 4.4, -2.6 + ky, fx + 3.8, -3.4 + ky)
            c.quadraticCurveTo(fx + 4.6, -0.4 + ky, fx + 2.6, 0 + ky)
          },
          RED_D,
        ),
      )
    }
    // bel kumaşı (pha nung): kızıl, altın kenarlı, iki yana açılan kanatlı etek
    blob(
      c,
      () => {
        c.moveTo(-6.6, -14 + sq)
        c.lineTo(6.6, -14 + sq)
        c.lineTo(7.8, -9.4 + sq)
        c.quadraticCurveTo(0, -7.6 + sq, -7.8, -9.4 + sq)
      },
      RED,
      shade(RED_D),
    )
    hair(c, [-7.6, -9.6 + sq, 0, -7.9 + sq, 7.6, -9.6 + sq], 0.7, GOLD)
    for (const k of [-1, 1]) {
      const fl = Math.sin(t * 4 + k) * 0.4
      fine(() => poly(c, [k * 7.4, -12 + sq, k * 10.6, -9.8 + sq + fl, k * 9.4, -8.2 + sq + fl, k * 7.6, -9.6 + sq], GOLD, GOLD_D))
    }
    // gövde: altın zırh, ortasında kızıl göğüslük, omuzlarda kalkık altın kanatçıklar (inthanu)
    blob(
      c,
      () => {
        c.moveTo(-6.4, -14 + sq)
        c.quadraticCurveTo(-8, -20 + sq, -6.6, -24 + sq)
        c.lineTo(6.6, -24 + sq)
        c.quadraticCurveTo(8, -20 + sq, 6.4, -14 + sq)
      },
      GOLD,
      shade(GOLD_D),
    )
    blob(c, () => c.ellipse(0, -19.4 + sq, 3.6, 3.4, 0, 0, Math.PI * 2), RED, shade(RED_D))
    // zırhın pul deseni ve göğüsteki porselen kakma
    for (let row = 0; row < 3; row++)
      for (let k = -2; k <= 2; k++) dab(c, k * 2.4 + (row % 2) * 1.2, -15.4 - row * 1.6 + sq, 0.6, 0.4, 'rgba(168,118,26,0.55)')
    fine(() => ell(c, 0, -19.4 + sq, 1.4, 1.4, CHINA[0], '#1a3e6a'))
    dab(c, -0.4, -19.9 + sq, 0.5, 0.35, 'rgba(255,255,255,0.7)')
    for (const k of [-1, 1]) {
      const droop = out ? 1.6 : 0
      fine(() => poly(c, [k * 5.6, -24 + sq, k * 10, -26.4 + sq + droop, k * 9, -23 + sq + droop, k * 6.8, -21.6 + sq], GOLD, GOLD_D))
    }
    // topuz (krabong): kızıl-altın halkalı uzun sap, ucunda yivli altın baş
    let cx = 7.4
    let cy = -2
    let ca = -0.08
    if (brace) [cx, cy, ca] = [4.6, -21, -1.1]
    else if (rush) [cx, cy, ca] = [4.6, -21, -1.25]
    else if (lift) [cx, cy, ca] = [2, -24 + Math.sin(t * 20) * 0.3, 0.1]
    else if (slam) [cx, cy, ca] = [8, -12, 1.95]
    else if (out) [cx, cy, ca] = [8.6, -10, -0.5]
    else if (load || fling) [cx, cy, ca] = [8.4, -3, 0.04]
    const club = () => {
      c.save()
      c.translate(cx, cy)
      c.rotate(ca)
      blob(c, () => c.rect(-0.9, -16, 1.8, 16), RED, shade(RED_D))
      for (let y = -14.4; y < -1; y += 3.2) fine(() => blob(c, () => c.rect(-1.1, y, 2.2, 0.9), GOLD))
      // baş: yivli, sivri tepeli altın gürz
      blob(
        c,
        () => {
          c.moveTo(-2.2, -16)
          c.quadraticCurveTo(-3, -20, -1.6, -22.4)
          c.lineTo(0, -25.4)
          c.lineTo(1.6, -22.4)
          c.quadraticCurveTo(3, -20, 2.2, -16)
        },
        GOLD,
        shade(GOLD_D),
      )
      for (const d of [-1, 0, 1]) hair(c, [d * 1.2, -16.4, d * 1.4, -21.6], 0.35, 'rgba(168,118,26,0.7)')
      dab(c, -1.2 * LIT, -20, 0.5, 1.2, 'rgba(255,250,220,0.6)')
      c.restore()
    }
    // arka kol: topuzu tutar (topuz bedenin önünde çizilir)
    const handB: [number, number] = brace || rush ? [3.2, -22 + sq] : lift ? [-0.4, -28 + sq] : slam ? [7, -13 + sq] : out ? [7, -8] : [6.6, -12 + sq]
    stroke(c, [-5.6, -22.6 + sq, -3.4, -17 + sq, handB[0] - 1.6, handB[1]], 2.6, SKIN_D)
    club()
    // ön kol: topuzu kavrar ya da porselen kırıklarını kaldırır
    const handF: [number, number] = load
      ? [-6, -30 + sq]
      : fling
        ? [-11 + Math.sin(t * 18) * 0.6, -22 + sq]
        : brace || rush
          ? [5.6, -20 + sq]
          : lift
            ? [3.6, -28 + sq]
            : slam
              ? [9.6, -14 + sq]
              : out
                ? [7.8, -6]
                : [7.6, -9 + sq]
    stroke(c, [5.8, -22.6 + sq, load ? 0 : 7.6, load ? -27 + sq : -17 + sq, handF[0], handF[1]], 2.6, SKIN)
    fine(() => ell(c, handF[0], handF[1], 1.5, 1.4, SKIN, SKIN_D))
    fine(() => ell(c, 7.4, -18.4 + sq, 1.3, 0.6, GOLD, GOLD_D))
    if (load)
      for (let i = 0; i < 3; i++) {
        const a = -0.9 + i * 0.9 + Math.sin(t * 10) * 0.05
        const x = handF[0] + Math.cos(a - Math.PI / 2) * 2.6
        const y = handF[1] - 1.6 + Math.sin(a - Math.PI / 2) * 2.2
        fine(() => poly(c, [x - 1, y + 0.6, x - 0.2, y - 1.1, x + 1.1, y - 0.3, x + 0.6, y + 1], i === 1 ? IVORY : CHINA[i], '#1a3e6a'))
      }
    // baş: yeşil, geniş yüz; pörtlek gözler, kalın kaş, kalkık bıyık, köşelerden fildişi dişler
    const hx = 1
    const hy = -27.6 + sq * 1.1
    // kulak: uzun sarkık memeli, altın küpe
    for (const k of [-1, 1]) {
      fine(() => ell(c, hx + k * 4.6, hy + 0.6, 1, 2.2, SKIN, SKIN_D))
      fine(() => ell(c, hx + k * 4.8, hy + 3, 0.9, 1.3, GOLD, GOLD_D))
    }
    ell(c, hx, hy, 4.4, 4.2, SKIN, SKIN_D)
    dab(c, hx - 1.6 * LIT, hy - 2.2, 1.6, 0.9, 'rgba(180,240,190,0.35)')
    // yüzün kızıl-altın süs çizgileri (kaş ve alın)
    hair(c, [hx - 3.4, hy - 2, hx - 0.6, hy - 2.8], 0.8, RED_D)
    hair(c, [hx + 3.4, hy - 2, hx + 0.6, hy - 2.8], 0.8, RED_D)
    fine(() => ell(c, hx, hy - 3.2, 0.6, 0.9, GOLD, GOLD_D))
    eye(c, hx - 1.6, hy - 0.6, 1.3, mood, t)
    eye(c, hx + 1.6, hy - 0.6, 1.3, mood, t)
    // geniş ağız ve dişler
    mouth(c, hx, hy + 2.2, 1.8, mood, t)
    for (const k of [-1, 1])
      fine(() => poly(c, [hx + k * 1.8, hy + 2.4, hx + k * 2.8, hy + 0.2, hx + k * 2.4, hy + 2.6], IVORY, '#c8b894'))
    hair(c, [hx - 3, hy + 1, hx - 1.2, hy + 1.3], 0.5, SKIN_D)
    hair(c, [hx + 3, hy + 1, hx + 1.2, hy + 1.3], 0.5, SKIN_D)
    // taç (chada): altın, kat kat halkalı, sivri; yorgunken yana kayar
    c.save()
    c.translate(hx + (out ? 2 : 0), hy - 3.6 + (out ? 0.8 : 0))
    c.rotate(out ? 0.5 + Math.sin(t * 3) * 0.06 : nap ? 0.12 : 0)
    blob(
      c,
      () => {
        c.moveTo(-4.4, 0.6)
        c.lineTo(4.4, 0.6)
        c.lineTo(3.2, -3)
        c.lineTo(1.4, -9)
        c.lineTo(0, -13.4)
        c.lineTo(-1.4, -9)
        c.lineTo(-3.2, -3)
      },
      GOLD,
      shade(GOLD_D),
    )
    for (const [y, w] of [[-1, 3.6], [-3.6, 2.8], [-6.2, 2], [-8.6, 1.3], [-10.6, 0.8]] as const) {
      hair(c, [-w, y, w, y], 0.6, GOLD_D)
      dab(c, 0, y - 0.9, 0.4, 0.4, RED)
    }
    for (const k of [-1, 1]) fine(() => poly(c, [k * 4.2, 0.4, k * 6.4, -2.2, k * 4.8, -2.6, k * 3.6, -1], GOLD, GOLD_D))
    gloss(c, 0, -5, -1.2, -1, 0.9, 0.45)
    c.restore()
    // tosta yerden sıçrayan toz, vuruşta çatlayan zemin parıltısı
    if (rush)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 3 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -8 - k * 6, -1 - k * 2 - i, 1.2 + k, 0.8 + k * 0.6, 'rgba(220,200,170,0.7)')
        c.restore()
      }
    if (slam)
      for (const k of [-1, 1]) {
        const f = frac(t * 4)
        c.save()
        c.globalAlpha *= 1 - f
        hair(c, [12 + k * f * 4, -1, 12 + k * (2 + f * 6), -3 - f * 2], 0.6, GOLD)
        c.restore()
      }
    c.restore()
    aura(c, mood, t, (hx + 4) * (b.w / 34), (hy - 2) * (b.h / 40), (hx - 3) * (b.w / 34), (hy + 2) * (b.h / 40))
  },
  // Şirdar Kaplanı: Registan'daki Şirdar Medresesi'nin taç kapısından inmiş çini kaplan. Turuncu gövde, siyah kaplan çizgileri,
  // krem karın; her yerinde ince turkuaz derzli çini kareleri seçilir. Sırtında yüzü olan altın güneş taşır. Toslarken başı
  // iner, çini yağdırırken başını kaldırıp kükrer, kıvılcım savururken sırtındaki güneş parlayıp döner; yorulunca yere çöküp
  // dilini çıkarır, güneşin yüzü de uykuya dalar
  semerkant: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const rush = b.move === 'charge' && b.state === 'attack' && !air
    const roar = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack') && !air
    const flare = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const crouch = b.state === 'warn' && b.move === 'charge' && !air
    const lie = out || mood === 'sleep'
    const OR = out ? '#e8a050' : '#f0902a'
    const OR_D = '#b85e18'
    const SH = '#4a2410'
    const STRIPE = '#2a1a14'
    const BELLY = '#fbeedc'
    const GROUT = 'rgba(30,120,140,0.32)'
    const SUN = '#f8d24a'
    const SUN_D = '#c8901a'
    const PAW = '#f6e2c4'
    const leg = (x0: number, y0: number, a1: number, a2: number, col: string) => {
      const kx = x0 + Math.sin(a1) * 4.2
      const ky = y0 + Math.cos(a1) * 4.2
      const fx = kx + Math.sin(a2) * 3.8
      const fy = ky + Math.cos(a2) * 3.8
      stroke(c, [x0, y0, kx, ky], 3.6, col)
      stroke(c, [kx, ky, fx, fy], 2.8, col)
      // bacakta iki çizgi
      hair(c, [kx - 1.2, ky - 1.4, kx + 1.2, ky - 1], 0.6, STRIPE)
      hair(c, [kx + (fx - kx) * 0.5 - 1, ky + (fy - ky) * 0.5, kx + (fx - kx) * 0.5 + 1, ky + (fy - ky) * 0.5 + 0.3], 0.5, STRIPE)
      fine(() => ell(c, fx + 1, fy - 0.8, 2.1, 1.2, PAW, SH))
    }
    c.save()
    c.scale(b.w / 30, b.h / 22)
    if (!air) dab(c, 0, 0, 15, 1.4, 'rgba(36,26,30,0.28)')
    // toslarken arkaya savrulan meydan kumu
    if (rush)
      for (let i = 0; i < 6; i++) {
        const k = frac(t * 2.4 + i / 6)
        c.save()
        c.globalAlpha *= 0.8 * (1 - k)
        dab(c, -12 - k * 10, -1.4 - Math.sin(k * Math.PI) * 2.4, 1.6 + k * 2.2, 1.1 + k * 1.2, i % 3 ? '#ecd2a0' : '#d8b47c')
        c.restore()
      }
    const p = t * 13
    const walk = !air && !rush && !lie && !crouch && !roar ? Math.sin(t * 4.2) * 0.22 : 0
    let L: [number, number][]
    if (air) L = [[-1, 1.3], [1.1, -0.9], [-0.8, 1.4], [1.3, -0.7]]
    else if (lie) L = [[-1.45, 1.55], [1.45, 0.1], [-1.45, 1.55], [1.45, 0.1]]
    else if (crouch) L = [[-0.8, 1], [0.8, -0.6], [-0.7, 1.05], [0.85, -0.55]]
    else if (rush) L = [[Math.sin(p + 1) * 0.7, Math.sin(p + 0.4) * 0.5 - 0.2], [Math.sin(p + 2.4) * 0.7, Math.sin(p + 1.8) * 0.6 - 0.3], [Math.sin(p) * 0.7, Math.sin(p - 0.6) * 0.5 - 0.2], [Math.sin(p + 3.4) * 0.7, Math.sin(p + 2.8) * 0.6 - 0.3]]
    else if (roar) L = [[-0.3, 0.2], [0.35, -0.2], [-0.25, 0.2], [0.4, -0.2]]
    else L = [[-0.08 - walk, 0], [0.08 + walk, 0], [0.06 + walk, 0], [-0.06 - walk, 0]]
    const drop = lie ? 5.6 : crouch ? 2.2 : 0
    const rear = roar ? -1.2 : 0
    const breath = out ? Math.sin(t * 9) * 0.4 : mood === 'sleep' ? Math.sin(t * 1.8) * 0.3 : 0
    const hipY = -7.6 + drop
    // kuyruk: uzun, kıvrık, halka halka çizgili
    const tw = Math.sin(t * (mad(mood) ? 9 : 2.4)) * 1.3
    const tail = [-11.4, -11.6 + drop, -14.6, -12.4 + drop, -16.4, -15.2 + drop + tw * 0.4, -15.4 + tw * 0.3, -18.4 + drop]
    stroke(c, tail, 1.3, OR)
    for (let i = 1; i < 4; i++) {
      const x = tail[i * 2]
      const y = tail[i * 2 + 1]
      dab(c, x, y, 0.7, 0.7, STRIPE)
    }
    dab(c, -15.4 + tw * 0.3, -18.6 + drop, 0.9, 0.9, STRIPE)
    // uzak bacaklar
    leg(-8, hipY, L[0][0], L[0][1], OR_D)
    leg(5.4, hipY + rear, L[1][0], L[1][1], OR_D)
    // gövde
    const by = -11.4 + drop + rear * 0.5
    const body = () => c.ellipse(-2.4, by, 11, 4.8 + breath, rush ? 0.08 : roar ? -0.12 : 0, 0, Math.PI * 2)
    blob(c, body, OR, shade(SH))
    c.save()
    c.beginPath()
    body()
    c.clip()
    // krem karın
    dab(c, -2, by + 4.4, 9.6, 2.2, BELLY)
    // kaplan çizgileri: sırttan karına inen, uçları sivrilen kavisler
    for (let i = 0; i < 7; i++) {
      const x = -11 + i * 3.2
      hair(c, [x, by - 5.2, x + 0.8, by - 2.4, x + 0.2, by + 0.6], 0.9 - (i % 2) * 0.25, STRIPE)
    }
    // çini derzi: küçük kareler, turkuaz harç
    for (let x = -14; x < 10; x += 2.2) hair(c, [x, by - 6, x, by + 6], 0.18, GROUT)
    for (let y = by - 6; y < by + 6; y += 2.2) hair(c, [-14, y, 10, y], 0.18, GROUT)
    dab(c, -2.4 - LIT * 3, by - 3.6, 6.4, 1.1, 'rgba(255,240,210,0.45)')
    c.restore()
    // sırtındaki güneş: yüzlü altın daire, ışınlar; kıvılcım savururken parlayıp döner
    const sx = -3
    const sy = by - 6.6
    const spin = flare ? t * 5 : t * 0.6
    const glow = flare ? 0.55 + 0.25 * Math.sin(t * 18) : 0.25
    dab(c, sx, sy, 7, 7, `rgba(255,214,90,${(glow * 0.5).toFixed(3)})`)
    for (let i = 0; i < 12; i++) {
      const a = spin + (i * Math.PI) / 6
      const r1 = 3.4
      const r2 = i % 2 ? 5 : 6 + (flare ? 0.8 : 0)
      fine(() =>
        poly(c, [sx + Math.cos(a - 0.2) * r1, sy + Math.sin(a - 0.2) * r1, sx + Math.cos(a) * r2, sy + Math.sin(a) * r2, sx + Math.cos(a + 0.2) * r1, sy + Math.sin(a + 0.2) * r1], i % 2 ? SUN_D : SUN),
      )
    }
    fine(() => ell(c, sx, sy, 3.6, 3.6, SUN, SUN_D))
    // güneşin yüzü: Şirdar mozaiğindeki gibi ay yüzlü, sakin; patron yorulunca o da gözlerini yumar
    if (lie) {
      hair(c, [sx - 1.8, sy - 0.4, sx - 0.6, sy - 0.2], 0.35, '#8a5a14')
      hair(c, [sx + 0.6, sy - 0.2, sx + 1.8, sy - 0.4], 0.35, '#8a5a14')
    } else {
      dab(c, sx - 1.2, sy - 0.5, 0.45, 0.55, '#5a3a10')
      dab(c, sx + 1.2, sy - 0.5, 0.45, 0.55, '#5a3a10')
    }
    hair(c, [sx - 1, sy + 1.3, sx, sy + 1.8, sx + 1, sy + 1.3], 0.35, '#8a5a14')
    dab(c, sx - 2, sy + 0.8, 0.6, 0.35, BLUSH)
    dab(c, sx + 2, sy + 0.8, 0.6, 0.35, BLUSH)
    // yakın bacaklar
    leg(-6.4, hipY + 0.3, L[2][0], L[2][1], OR)
    leg(6.6, hipY + 0.4 + rear, L[3][0], L[3][1], OR)
    // baş: toslarken iner, kükrerken kalkar, yatınca pençelerin üstüne konur
    const hx = lie ? 11.6 : rush ? 12.6 : 10.6
    const hy = lie ? -7.2 : rush ? -11.2 : roar ? -18.4 : -16 + drop
    const ha = rush ? 0.3 : lie ? 0.1 : roar ? -0.22 : 0
    c.save()
    c.translate(hx, hy)
    c.rotate(ha)
    c.scale(1.32, 1.32)
    // kulaklar: dışı turuncu, arkası siyah, ortasında beyaz benek
    for (const x of [-2.6, 2.2]) {
      fine(() => ell(c, x, -4.6, 1.6, 1.5, OR, SH))
      dab(c, x, -4.6, 0.8, 0.7, STRIPE)
      dab(c, x, -4.6, 0.35, 0.35, BELLY)
    }
    // yanak tüyü: iki yanda krem favori
    for (const d of [-1, 1]) fine(() => poly(c, [d * 3.4, -0.6, d * 5.2, 1.2, d * 4.6, 1.8, d * 5.4, 2.8, d * 3.2, 3.4], BELLY, SH))
    ell(c, 0, 0, 4.6, 4.4, OR, SH)
    // alında üç çizgi, yanaklarda ikişer
    hair(c, [-1.4, -4.2, -1, -2.6], 0.5, STRIPE)
    hair(c, [0, -4.4, 0, -3], 0.5, STRIPE)
    hair(c, [1.4, -4.2, 1, -2.6], 0.5, STRIPE)
    for (const d of [-1, 1]) {
      hair(c, [d * 4.4, -1.2, d * 3, -0.6], 0.45, STRIPE)
      hair(c, [d * 4.4, 0.6, d * 3.2, 0.8], 0.45, STRIPE)
    }
    // ağız çevresi beyaz, pembe burun
    fine(() => ell(c, 2, 1.8, 2.6, 1.8, BELLY, SH))
    fine(() => poly(c, [1.2, 0.2, 3.4, 0.2, 2.3, 1.3], '#e87a7a'))
    for (const [x, y] of [[1.2, 2], [2.4, 2.4], [3.4, 2]] as const) dab(c, x, y, 0.18, 0.18, 'rgba(60,30,20,0.7)')
    hair(c, [3.6, 1.6, 6.6, 1.2], 0.2, 'rgba(255,255,255,0.8)')
    hair(c, [3.6, 2.2, 6.4, 2.6], 0.2, 'rgba(255,255,255,0.8)')
    eye(c, 0.4, -1.3, mood === 'dizzy' ? 1.9 : 1.7, mood, t, '#3e2416')
    if (out) {
      // yorgun: dil sarkar, soluk soluğa
      fine(() => ell(c, 2.4, 4 + Math.sin(t * 9) * 0.3, 1, 1.6, TONGUE, '#c84a5a'))
      hair(c, [2.4, 3, 2.4, 4.6], 0.25, 'rgba(160,40,60,0.6)')
    } else if (roar) {
      // kükreyen ağız: geniş, iki sivri diş
      fine(() => ell(c, 2.2, 3.2, 1.8, 1.6 + Math.sin(t * 20) * 0.2, GOB))
      fine(() => poly(c, [1, 2, 1.5, 3.2, 1.9, 2], CREAM))
      fine(() => poly(c, [2.6, 2, 3.1, 3.2, 3.5, 2], CREAM))
    } else mouth(c, 2.2, 3.2, 1.2, mood, t, '#3e2416')
    aura(c, mood, t, -0.4, -4.4, 5.6, 0.4)
    c.restore()
    // yorgunken sırttaki çinilerden dökülen turkuaz kırıntılar
    if (out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 0.8 + i / 3)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -8 + i * 5, by - 4 + k * 10, 0.7, 0.7, i % 2 ? '#2ab0bc' : '#24509a')
        c.restore()
      }
    c.restore()
  },
  // Dev Tramvay Zili: Powell Sokağı tramvaylarının bronz zili, dökme demir askısıyla birlikte canlanmış; gövdesinde iki kabartma
  // kuşak, yer yer yeşil pas, burma bıyık. Tokmağı ağzının altında dil gibi sallanır. Sıçramadan önce çöker, yere vururken
  // askısının çevresinde sallanıp çınlar (sarı ses halkaları), jeton atarken ağzı açılır ve kenarında pirinç jetonlar parlar.
  // Yorulunca yana yatar, tokmak dil gibi dışarı sarkar.
  sanfrancisco: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const crouch = b.move === 'hop' && b.state === 'warn' && !air
    const swing = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const toss = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const BR = out ? '#b0803a' : '#c8902e'
    const BR_L = '#f2c866'
    const BR_D = '#6e4210'
    const IRON = '#3a3236'
    const IRON_L = '#6a6066'
    c.save()
    c.scale(b.w / 26, b.h / 28)
    const sq = crouch ? 2.2 : out ? 1 : 0
    // gövde askının çevresinde sallanır: dururken hafif, yere vururken geniş; yorgunken yana yatık
    const ang = swing ? (b.state === 'attack' ? Math.sin(t * 16) * 0.22 : Math.sin(t * 9) * 0.1) : out ? 0.16 : nap ? 0 : Math.sin(t * 1.8) * 0.03
    c.translate(0, -25 + sq)
    c.rotate(ang)
    c.translate(0, 25 - sq)
    c.translate(0, sq * 0.4)
    c.scale(1 + sq * 0.03, 1 - sq * 0.05)
    // dökme demir askı: kavisli kol, perçinler
    fine(() => {
      stroke(c, [-5.4, -22.4, -5.6, -26.4, -2.4, -28.6, 2.4, -28.6, 5.6, -26.4, 5.4, -22.4], 1.5, IRON)
      blob(c, () => c.roundRect(-1.4, -29.8, 2.8, 2.6, 0.8), IRON, shade('#1a1416', 0.4, -0.3))
    })
    hair(c, [-4.8, -26.4, -2.2, -28, 2.2, -28], 0.4, IRON_L)
    // ses halkaları: çınlarken askının iki yanından açılan sarı yaylar
    if (swing && !out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * (b.state === 'attack' ? 2.6 : 1.4) + i / 3)
        c.save()
        c.globalAlpha *= 0.7 * (1 - k)
        for (const d of [-1, 1]) {
          c.beginPath()
          c.arc(0, -12, 13 + k * 9, d < 0 ? Math.PI * 0.82 : -Math.PI * 0.18, d < 0 ? Math.PI * 1.18 : Math.PI * 0.18)
          c.strokeStyle = '#ffd86a'
          c.lineWidth = 1.1 - k * 0.6
          c.stroke()
        }
        c.restore()
      }
    // tokmak: zilin içinden sarkan top, dil gibi sallanır (yorgunken dışarı sarkar)
    const cl = out ? 3.6 : nap ? 0 : swing ? -ang * 14 : Math.sin(t * 2.6) * 0.8
    const cy = out ? 3 : 1
    fine(() => {
      stroke(c, [0, -6, cl * 0.6, cy - 1.4], 0.9, IRON)
      ell(c, cl, cy, 2.2, 2, out ? TONGUE : '#8a6a3a', out ? '#c84a5a' : '#4a3418')
    })
    // zil gövdesi: omuzdan ağza genişleyen bronz çan
    const bell = () => {
      c.moveTo(-12.6, -2.4)
      c.quadraticCurveTo(-9.4, -4.2, -8.4, -10)
      c.quadraticCurveTo(-7.8, -18.6, -6, -21.8)
      c.quadraticCurveTo(0, -26.6, 6, -21.8)
      c.quadraticCurveTo(7.8, -18.6, 8.4, -10)
      c.quadraticCurveTo(9.4, -4.2, 12.6, -2.4)
      c.quadraticCurveTo(0, 0.8, -12.6, -2.4)
    }
    blob(c, bell, BR, shade(BR_D, 1.6, -1))
    // kabartma kuşaklar ve dudak
    hair(c, [-7.9, -17, 0, -18.2, 7.9, -17], 0.9, BR_L)
    hair(c, [-7.9, -16.2, 0, -17.4, 7.9, -16.2], 0.45, BR_D)
    hair(c, [-10.2, -5.4, 0, -6.6, 10.2, -5.4], 0.8, BR_L)
    fine(() => ell(c, 0, -2.2, 12.4, 1.8, BR, BR_D))
    hair(c, [-11.4, -2.8, 0, -3.8, 11.4, -2.8], 0.5, 'rgba(255,230,160,0.6)')
    // yeşil pas lekeleri ve parıltı
    for (const [x, y, r] of [[-6.6, -9, 0.9], [5.8, -14, 0.7], [7.6, -4.4, 0.8]] as const) dab(c, x, y, r, r * 0.7, 'rgba(70,160,136,0.55)')
    gloss(c, 0, -14, -4.2, -4.6, 2.4, out ? 0.25 : 0.5)
    // yüz: iri gözler, burma bıyık; çatık kaş saldırıda
    const fy = -12.6
    eye(c, -3.2, fy, 2.3, mood, t, '#3a2210')
    eye(c, 3.2, fy, 2.3, mood, t, '#3a2210')
    if (mad(mood) && !out)
      fine(() => {
        stroke(c, [-5.2, fy - 3.6, -1.6, fy - 2.6], 0.7, BR_D, false)
        stroke(c, [5.2, fy - 3.6, 1.6, fy - 2.6], 0.7, BR_D, false)
      })
    dab(c, -6, fy + 2.6, 1.2, 0.7, BLUSH)
    dab(c, 6, fy + 2.6, 1.2, 0.7, BLUSH)
    const twirl = Math.sin(t * 3) * 0.3
    fine(() => {
      for (const d of [-1, 1])
        blob(
          c,
          () => {
            c.moveTo(0, fy + 3)
            c.quadraticCurveTo(d * 2.6, fy + 2.2, d * 4.4, fy + 3.4)
            c.quadraticCurveTo(d * 5.8, fy + 4 - twirl, d * 5.4, fy + 2.4 - twirl)
            c.quadraticCurveTo(d * 5, fy + 4.6, d * 2.6, fy + 4)
            c.quadraticCurveTo(d * 1, fy + 4, 0, fy + 3.8)
          },
          '#4a2c18',
        )
    })
    if (toss) {
      // jeton atarken ağız açılır, ağzın kenarında pirinç jetonlar parlar
      fine(() => ell(c, 0, fy + 6.6, 2.2, 1.6 + Math.sin(t * 18) * 0.2, GOB))
      for (let i = 0; i < 3; i++) {
        const a = t * 4 + (i * Math.PI * 2) / 3
        fine(() => ell(c, Math.cos(a) * 9, -1.4 + Math.sin(a) * 0.6, 1.3, 1.3 * Math.abs(Math.cos(t * 6 + i)) + 0.2, '#e8b84a', '#8a5a24'))
      }
    } else if (!out) mouth(c, 0, fy + 6.6, 1.5, mood, t, '#3a2210')
    aura(c, mood, t, 7.4, fy - 5, 6.6, fy + 4, -6.6)
    c.restore()
  },
  // Şahane Tavus: Hawa Mahal'in damında dans eden tavus; lacivert-firuze boyun, başında üç tüylü taç, gözünün çevresi beyaz,
  // sırtta bronz-yeşil uzun kuyruk. Üçlü atıştan önce kuyruğunu ardına dek yelpaze açar (göz benekleri parlar, titrer), tüy
  // savururken boynunu öne atar, sıçramadan önce çömelir. Yorulunca kuyruk yere serilir, tacı yana düşer.
  jaipur: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const crouch = b.move === 'hop' && b.state === 'warn' && !air
    const fan = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const flick = b.move === 'throw' && (b.state === 'warn' || b.state === 'attack')
    const BLUE = out ? '#2a4a8a' : '#1e4aa0'
    const BLUE_D = '#10245a'
    const TEAL = '#1e9a8a'
    const GREEN = '#3a8a4a'
    const GREEN_D = '#1e5230'
    const BRONZE = '#9a8a3a'
    c.save()
    c.scale(b.w / 28, b.h / 26)
    const sq = crouch ? 2 : out ? 1.6 : 0
    // açılan yelpaze: kuyruğun arkasında yarım daire, her tüyün ucunda göz beneği
    const open = fan ? (b.state === 'attack' ? 1 : 0.75 + Math.sin(t * 20) * 0.04) : 0
    if (open > 0) {
      const ox = -3
      const oy = -11 + sq
      const R = 15.5 * open
      const n = 15
      for (let i = 0; i < n; i++) {
        const a = -Math.PI * (0.06 + (i / (n - 1)) * 0.88) + (b.state === 'warn' ? Math.sin(t * 24 + i) * 0.02 : 0)
        const ex = ox + Math.cos(a) * R
        const ey = oy + Math.sin(a) * R * 0.92
        hair(c, [ox, oy, ex, ey], 2.2, i % 2 ? GREEN : '#4a9a52')
        hair(c, [ox, oy, ex, ey], 0.4, '#c8b45a')
      }
      for (let i = 0; i < n; i++) {
        const a = -Math.PI * (0.06 + (i / (n - 1)) * 0.88)
        const ex = ox + Math.cos(a) * R
        const ey = oy + Math.sin(a) * R * 0.92
        dab(c, ex, ey, 1.9, 1.6, BRONZE)
        dab(c, ex, ey, 1.4, 1.2, TEAL)
        dab(c, ex, ey, 0.9, 0.8, '#f2c84a')
        dab(c, ex, ey, 0.55, 0.5, BLUE_D)
      }
      // iç sıra: daha kısa tüyler, ikinci göz halkası
      for (let i = 0; i < n - 3; i++) {
        const a = -Math.PI * (0.12 + (i / (n - 4)) * 0.76)
        const ex = ox + Math.cos(a) * R * 0.62
        const ey = oy + Math.sin(a) * R * 0.58
        dab(c, ex, ey, 1.2, 1, TEAL)
        dab(c, ex, ey, 0.5, 0.45, BLUE_D)
      }
    } else {
      // kapalı kuyruk: sırttan yere uzanan bronz-yeşil uzun tüyler, uçta göz benekleri
      const lie = out || nap ? 1.6 : 0
      blob(
        c,
        () => {
          c.moveTo(-5, -12 + sq)
          c.quadraticCurveTo(-11, -8 + sq + lie, -15.6, -1.6 + lie * 0.4)
          c.lineTo(-14.4, -0.2)
          c.quadraticCurveTo(-9, -3 + sq, -3, -7 + sq)
        },
        GREEN,
        shade(GREEN_D, 0.8, -0.6),
      )
      // tüy sapları ve sıra sıra göz benekleri (bronz halka, firuze, altın, lacivert çekirdek)
      for (let i = 0; i < 3; i++) hair(c, [-4 - i * 0.6, -10.6 + sq + i * 1.2, -14.6 + i * 0.3, -1.4 + lie * 0.4 + i * 0.2], 0.3, 'rgba(200,180,90,0.6)')
      for (const [x, y] of [[-14.4, -1.2], [-12.2, -2.4], [-9.8, -4.4], [-7.4, -6.6], [-11, -1.4], [-8.6, -3.2]] as const) {
        dab(c, x, y + lie * 0.3, 1.1, 0.85, BRONZE)
        dab(c, x, y + lie * 0.3, 0.8, 0.6, TEAL)
        dab(c, x, y + lie * 0.3, 0.45, 0.35, '#f2c84a')
        dab(c, x, y + lie * 0.3, 0.22, 0.2, BLUE_D)
      }
    }
    // bacaklar: ince, toprak rengi; sıçrarken toplanır
    for (const d of [-1.4, 1.6])
      fine(() => {
        const fy = air ? -2 : 0
        stroke(c, [d, -7 + sq * 0.6, d + (air ? -1 : 0.4), fy - 0.4], 0.9, '#a8906a')
        stroke(c, [d + (air ? -1 : 0.4) - 1, fy, d + (air ? -1 : 0.4) + 1.6, fy], 0.6, '#a8906a')
      })
    // gövde: lacivert göğüs, kanatta kahve-bej çizgili örtü tüyleri
    const by = -11.4 + sq
    ell(c, 0, by, 6.4, 5.2 - sq * 0.2, BLUE, BLUE_D)
    // kanat: sırta yatık, pul pul bej-kahve örtü tüyleri (kenarı kendi koyusundan, hat ince), ucunda kızıl-kahve uç tüyler
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(1.4, by - 2.6)
          c.quadraticCurveTo(-3.6, by - 3.8, -6.6, by + 0.6)
          c.quadraticCurveTo(-3, by + 2.6, 1, by + 1.2)
        },
        '#c8b086',
        shade('#7a6040', 0.6, -0.5),
      ),
    )
    for (const [x, y] of [[-1, by - 1.6], [-3, by - 1], [-1.6, by + 0.2], [-4.6, by - 0.2], [-3.4, by + 0.9]] as const) hair(c, [x - 0.7, y - 0.5, x, y + 0.3, x + 0.7, y - 0.5], 0.3, 'rgba(90,60,30,0.6)')
    dab(c, -6, by + 0.8, 1.4, 0.7, '#a8583a')
    gloss(c, 0, by, -2.4, -2.6, 1.6, 0.4)
    // boyun ve baş: tüy savururken öne atılır, yorgunken iner
    const lean = flick ? (b.state === 'attack' ? 2.6 : -1.2) : 0
    const hx = 6 + lean + (out ? 1.6 : 0)
    const hy = -21 + sq + (out ? 6 : 0) + (flick && b.state === 'warn' ? 1 : 0)
    blob(
      c,
      () => {
        c.moveTo(2.2, by - 3)
        c.quadraticCurveTo(3.4, (by + hy) / 2 - 1, hx - 1.8, hy + 1)
        c.lineTo(hx + 1.6, hy + 1.6)
        c.quadraticCurveTo(5.8, (by + hy) / 2 + 1, 5.4, by - 1)
      },
      BLUE,
      shade(BLUE_D, 0.6, -0.5),
    )
    hair(c, [3.2, by - 3.4, hx - 1, hy + 1.6], 0.5, 'rgba(110,220,230,0.55)')
    // taç: üç ince sap, ucunda firuze yelpazecik; yorgunken yana düşer
    const crestT = out ? 0.9 : nap ? 0.3 : Math.sin(t * 2.2) * 0.08
    for (let i = -1; i <= 1; i++) {
      const a = -Math.PI / 2 + i * 0.3 + crestT
      const tx = hx - 0.4 + Math.cos(a) * 5
      const ty = hy - 2.4 + Math.sin(a) * 5
      hair(c, [hx - 0.4, hy - 2.4, tx, ty], 0.35, BLUE_D)
      dab(c, tx, ty, 0.9, 0.8, '#2a7ab8')
      dab(c, tx, ty, 0.4, 0.4, TEAL)
    }
    ell(c, hx, hy, 3.6, 3.3, BLUE, BLUE_D)
    // gözün çevresinde beyaz yüz çizgileri, sarı gaga
    dab(c, hx + 0.8, hy - 0.2, 2.6, 2.2, '#f4f0e8')
    dab(c, hx + 1.2, hy + 1.8, 1.6, 0.5, '#f4f0e8')
    const beakOpen = flick && b.state === 'attack' ? 1 : mood === 'angry' ? 0.6 : 0
    fine(() => poly(c, [hx + 3, hy - 0.4, hx + 6.2, hy + 0.4, hx + 3.2, hy + 1 + beakOpen * 0.4], '#d8b47a', '#8a6a3a'))
    if (beakOpen > 0) fine(() => poly(c, [hx + 3.2, hy + 1.2, hx + 5.6, hy + 1.6 + beakOpen, hx + 3, hy + 1.8 + beakOpen * 0.6], '#c8a06a', '#8a6a3a'))
    // tüy savururken gagada tüy
    if (flick && b.state === 'warn')
      fine(() => {
        stroke(c, [hx + 5, hy + 0.6, hx + 9, hy - 3], 0.5, GREEN_D, false)
        ell(c, hx + 9.4, hy - 3.6, 1.4, 1.2, TEAL, '#10605a')
      })
    eye(c, hx + 1, hy - 0.4, mood === 'dizzy' ? 2.3 : 2.15, mood, t, '#10245a')
    if (mad(mood) && !out) fine(() => stroke(c, [hx - 1.2, hy - 3, hx + 2.8, hy - 2.2], 0.6, BLUE_D, false))
    dab(c, hx - 1.6, hy + 1.4, 1, 0.6, BLUSH)
    aura(c, mood, t, hx - 2.6, hy - 4.4, hx + 6.4, hy - 0.4)
    // yorgunken dökülen tek tük tüy
    if (out)
      for (let i = 0; i < 2; i++) {
        const k = frac(t * 0.7 + i / 2)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -6 + i * 7 + Math.sin(k * 6) * 1.4, -16 + k * 14, 1, 0.5, i ? TEAL : GREEN)
        c.restore()
      }
    c.restore()
  },
  // Buhar Sepeti: Mong Kok'taki dim sum lokantasından kaçan dev bambu buhar sepeti. Bal rengi bambu şeritlerden örülmüş iki katlı
  // gövde (dikey çıtalar, bağ kuşakları), kubbemsi örgü kapak ve tepesinde tutamak; ön kuşakta iri gözler ve pembe yanaklar.
  // Çörek savurmadan önce kapağını kaldırır (içte beyaz çörekler, pembe benekli), buhar yağmurundan önce kapağın kenarından
  // kalın buhar sütunu tüter, sıçramadan önce çöker. Yorulunca kapak yana kayar, buharı söner, tek tük damla.
  hongkong: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const nap = mood === 'sleep'
    const crouch = b.move === 'hop' && b.state === 'warn' && !air
    const lift = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const puffUp = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const BB = out ? '#c09a5a' : '#d8ac62'
    const BB_L = '#f6d892'
    const BB_D = '#7a5426'
    const RIB = '#a87a3a'
    c.save()
    c.scale(b.w / 28, b.h / 24)
    const sq = crouch ? 2 : out ? 0.8 : 0
    c.translate(0, sq * 0.3)
    c.scale(1 + sq * 0.035, 1 - sq * 0.05)
    // buhar: sakin hâlde ince tüten iki tel, yağmurdan önce kalın sütun, yorgunken söner
    const plume = puffUp ? (b.state === 'attack' ? 1.6 : 1.1) : out ? 0 : nap ? 0.25 : 0.5
    if (plume > 0)
      for (let i = 0; i < 5; i++) {
        const k = frac(t * (0.5 + plume * 0.5) + i / 5)
        const sx = (i % 2 ? 4 : -4) * (1 - k * 0.4) + Math.sin(k * 6 + i) * 2
        c.save()
        c.globalAlpha *= (1 - k) * 0.7 * Math.min(1, plume)
        puff(c, sx, -24 - k * 14 * plume, 2.4 + k * 3 * plume, 1.8 + k * 2.2 * plume, 6, 1 + k, '#fbf6ee', '#c8c0c8')
        c.restore()
      }
    // gövde: alt ve üst kat, iki örgü kuşak; taban hafif geniş
    const body = () => {
      c.moveTo(-13.4, -1)
      c.quadraticCurveTo(-13.8, -8, -13, -15.4)
      c.lineTo(13, -15.4)
      c.quadraticCurveTo(13.8, -8, 13.4, -1)
      c.quadraticCurveTo(0, 0.8, -13.4, -1)
    }
    blob(c, body, BB, shade(BB_D, 1.6, -0.8))
    // dikey bambu çıtaları ve kat ayrımı
    for (let x = -11.4; x <= 11.4; x += 2.85) hair(c, [x, -14.6, x * 1.02, -1.6], 0.35, RIB)
    for (let x = -10; x <= 10; x += 2.85) hair(c, [x, -14, x * 1.02, -2.2], 0.3, 'rgba(255,236,190,0.45)')
    for (const y of [-8.4, -2.6]) {
      hair(c, [-13.2, y, 0, y + 0.8, 13.2, y], 1.3, BB_D)
      hair(c, [-13, y - 0.4, 0, y + 0.4, 13, y - 0.4], 0.55, BB_L)
    }
    // ağız kuşağı: üst katın açık renkli sargısı (yüzün durduğu bant)
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(-13.2, -15.4)
          c.lineTo(13.2, -15.4)
          c.lineTo(13.4, -13.2)
          c.quadraticCurveTo(0, -12.2, -13.4, -13.2)
        },
        BB_L,
        shade(RIB, 1, -0.4),
      ),
    )
    // kapak: kalkarken yukarı ve öne açılır, yorgunken yana kayar
    const open = lift ? (b.state === 'attack' ? 5 + Math.sin(t * 18) * 0.6 : 2.6 + Math.sin(t * 30) * 0.5) : 0
    const slide = out ? 3.4 : 0
    const tilt = lift ? -0.22 : out ? 0.18 : nap ? 0 : Math.sin(t * 2.4) * 0.02
    // kapak kalkınca içte buğulu çörekler
    if (open > 0.5) {
      ell(c, 0, -15.6, 12.4, 1.6, '#5a3a1a')
      for (const [x, s] of [[-6.4, 1], [0, 1.15], [6.4, 1]] as const) {
        ell(c, x, -16.6 - open * 0.12, 3.4 * s, 2.6 * s, '#fbf4e6', '#c8b8a8')
        dab(c, x, -18 - open * 0.12, 0.8, 0.5, '#f07a8a')
        gloss(c, x, -16.8, -1.2, -1, 0.9, 0.45)
      }
    }
    c.save()
    c.translate(-12 + slide, -15.6 - open)
    c.rotate(tilt)
    c.translate(12, 0)
    const lid = () => {
      c.moveTo(-13.6, 0.4)
      c.quadraticCurveTo(-13.4, -4.4, -6, -6.6)
      c.quadraticCurveTo(0, -7.8, 6, -6.6)
      c.quadraticCurveTo(13.4, -4.4, 13.6, 0.4)
      c.quadraticCurveTo(0, 1.6, -13.6, 0.4)
    }
    blob(c, lid, BB, shade(BB_D, 1.4, -1))
    // örgü: kapakta çapraz hasır
    for (let k = -10; k <= 10; k += 3.2) {
      hair(c, [k - 2, -0.2, k + 2.2, -5.8], 0.35, RIB)
      hair(c, [k + 2, -0.2, k - 2.2, -5.8], 0.35, RIB)
    }
    hair(c, [-13.2, -0.1, 0, 1, 13.2, -0.1], 1.1, BB_D)
    hair(c, [-12.6, -0.6, 0, 0.4, 12.6, -0.6], 0.5, BB_L)
    // tutamak: kapağın tepesinde bambu halka
    fine(() => ell(c, 0, -7.6, 2.6, 1.2, BB_L, RIB))
    gloss(c, 0, -4, -5, -1.4, 2.2, out ? 0.2 : 0.4)
    c.restore()
    // yüz: ön kuşakta iri gözler, yanaklar, küçük ağız
    const fy = -10.6
    eye(c, -4, fy, 2.4, mood, t, '#3a2410')
    eye(c, 4, fy, 2.4, mood, t, '#3a2410')
    dab(c, -7.6, fy + 2.8, 1.4, 0.8, BLUSH)
    dab(c, 7.6, fy + 2.8, 1.4, 0.8, BLUSH)
    if (lift && !out) fine(() => ell(c, 0, fy + 4.6, 1.6, 1.2 + Math.sin(t * 16) * 0.2, GOB))
    else mouth(c, 0, fy + 4.4, 1.4, mood, t, '#3a2410')
    aura(c, mood, t, 9.4, fy - 4, 5.4, fy + 3, -5.4)
    // yorgunken buğudan damlayan su
    if (out)
      for (let i = 0; i < 2; i++) {
        const k = frac(t * 0.9 + i / 2)
        c.save()
        c.globalAlpha *= 1 - k
        dab(c, -8 + i * 15, -1 + k * 4, 0.6, 0.9, 'rgba(220,236,246,0.9)')
        c.restore()
      }
    c.restore()
  },
  // Ayna Fasulye: Millennium Park'taki Bulut Kapısı uyanmış; dev, cilalı, gökyüzünü yansıtan fasulye. Gövdenin üstünde göğün
  // mavisi, belinde gün batımının ılık şeridi ve kavisle bükülmüş Chicago silueti, altında parkın koyu yansıması; altında
  // içinden geçilen kemer (omphalos). Işık sütunlarından önce parlar (dört kollu parıltılar, yansıma kayar), yuvarlanıp
  // çarpmadan önce yana yatar, sıçramadan önce çöker. Yorulunca parlaklığı söner, matlaşır.
  chicago: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const crouch = b.move === 'hop' && b.state === 'warn' && !air
    const shine = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const roll = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const CH = out ? '#9aa2ae' : '#b8c6d4'
    const CH_D = '#4a5468'
    c.save()
    c.scale(b.w / 30, b.h / 22)
    const sq = crouch ? 1.8 : out ? 1 : 0
    // yuvarlanmadan önce yana yatar, çarparken iki yana sallanır
    const ang = roll ? (b.state === 'attack' ? Math.sin(t * 14) * 0.12 : -0.08 + Math.sin(t * 30) * 0.02) : out ? 0.05 : 0
    c.translate(0, -11)
    c.rotate(ang)
    c.translate(0, 11 + sq * 0.3)
    c.scale(1 + sq * 0.03, 1 - sq * 0.05)
    // fasulye: yassı, iki ucu yuvarlak, altında kemer
    const bean = () => {
      c.moveTo(-9, -0.4)
      c.bezierCurveTo(-14, -0.4, -15.8, -3.4, -15.6, -9)
      c.bezierCurveTo(-15.4, -17.4, -9.6, -21.8, 0, -21.8)
      c.bezierCurveTo(9.6, -21.8, 15.4, -17.4, 15.6, -9)
      c.bezierCurveTo(15.8, -3.4, 14, -0.4, 9, -0.4)
      c.quadraticCurveTo(7.6, -6.8, 0, -7)
      c.quadraticCurveTo(-7.6, -6.8, -9, -0.4)
    }
    blob(c, bean, CH)
    // yansımalar: gövdeye kırpılmış bükük bantlar (gök, ılık ufuk, siluet, park)
    c.save()
    c.beginPath()
    bean()
    c.closePath()
    c.clip()
    const sl = shine ? Math.sin(t * (b.state === 'attack' ? 9 : 5)) * 2.2 : Math.sin(t * 0.8) * 0.6
    const band = (y0: number, y1: number, bow: number, fill: string) => {
      c.beginPath()
      c.moveTo(-17, y0)
      c.quadraticCurveTo(0, y0 + bow, 17, y0)
      c.lineTo(17, y1)
      c.quadraticCurveTo(0, y1 + bow, -17, y1)
      c.closePath()
      c.fillStyle = fill
      c.fill()
    }
    band(-23, -18.4, -2.4, out ? '#6e7e96' : '#6a96c8')
    band(-18.4, -11.6 + sl * 0.2, -2, out ? '#7e8ea4' : '#8cb4da')
    band(-11.6 + sl * 0.2, -9.2 + sl * 0.2, -1.6, out ? '#b8aca4' : '#f4cfa4')
    // kavisle bükülmüş Chicago silueti: Willis'in iki anteni ortada
    c.fillStyle = out ? 'rgba(70,74,92,0.7)' : 'rgba(60,66,96,0.78)'
    for (let x = -15; x < 15; x += 1.6) {
      const k = x / 15
      const h = 0.8 + ((Math.round(x * 3.7) % 5) + 5) % 5 * 0.35 + (Math.abs(x - sl) < 1.6 ? 1.8 : 0)
      const base = -9 + sl * 0.2 - (1 - k * k) * 1.2
      c.fillRect(x + sl * 0.3, base - h * (1 - k * k * 0.6), 1.3, h * (1 - k * k * 0.6) + 1)
    }
    band(-9 + sl * 0.2, -6, -1.2, out ? '#7a8290' : '#8e9cb0')
    band(-6, 2, -1, out ? '#4e5462' : CH_D)
    // parkın yeşili ve kemerin altındaki ılık ışık
    dab(c, -11, -3, 3, 1.4, 'rgba(110,150,100,0.55)')
    dab(c, 11, -3, 3, 1.4, 'rgba(110,150,100,0.55)')
    // gölge ve kenar ışığı: sağ alt serin, sol üst ılık (kırpma içinde düz katman)
    dab(c, 8 * LIT, -4, 10, 6, 'rgba(40,40,80,0.22)')
    dab(c, -10 * LIT, -16, 7, 4, 'rgba(255,250,236,0.28)')
    c.restore()
    // kemerin içi: koyu, kıvrımlı tavan yansıması
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(-8.4, -0.6)
          c.quadraticCurveTo(-7.2, -6.2, 0, -6.4)
          c.quadraticCurveTo(7.2, -6.2, 8.4, -0.6)
          c.quadraticCurveTo(0, -2.6, -8.4, -0.6)
        },
        out ? '#5a606c' : '#6a7486',
      ),
    )
    hair(c, [-6.4, -2, -3, -5, 3, -5, 6.4, -2], 0.5, 'rgba(255,226,180,0.55)')
    hair(c, [-14.2, -14, -10, -19, -3, -20.4], 0.8, 'rgba(255,255,255,0.8)')
    gloss(c, 0, -13, -7.4, -4.6, 3, out ? 0.2 : 0.7)
    // ışık sütunlarından önce: dört kollu parıltılar gövdede gezinir
    if (shine && !out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 1.6 + i / 3)
        const px = -10 + i * 10 + Math.sin(t * 3 + i) * 2
        const py = -17 + Math.sin(k * Math.PI) * 4
        const r = (b.state === 'attack' ? 4.6 : 3.4) * Math.sin(k * Math.PI)
        dab(c, px, py, r * 0.9, r * 0.9, 'rgba(255,250,220,0.35)')
        c.save()
        c.fillStyle = '#ffffff'
        c.beginPath()
        for (let s = 0; s < 8; s++) {
          const rr = s % 2 ? r * 0.25 : r
          const an = (s * Math.PI) / 4 + t
          c.lineTo(px + Math.cos(an) * rr, py + Math.sin(an) * rr)
        }
        c.closePath()
        c.fill()
        c.restore()
      }
    // yüz: iri gözler göğün mavisinde, yanaklar ılık şeritte
    const fy = -14.4
    eye(c, -4.2, fy, 2.4, mood, t, '#1e2a44')
    eye(c, 4.2, fy, 2.4, mood, t, '#1e2a44')
    dab(c, -8, fy + 2.8, 1.4, 0.8, BLUSH)
    dab(c, 8, fy + 2.8, 1.4, 0.8, BLUSH)
    if (shine && b.state === 'attack' && !out) fine(() => ell(c, 0, fy + 4.4, 1.6, 1.3, GOB))
    else mouth(c, 0, fy + 4.2, 1.5, mood, t, '#1e2a44')
    aura(c, mood, t, 9.6, fy - 4, 5.6, fy + 3, -5.6)
    c.restore()
  },
  // Strokkur Gayzeri: Haukadalur'un silis kabuklu havuzu; bal-krem mineral kabuk taşın üstünde yumuşak bir tümsek, tepesinde turkuaz
  // sıcak su ağzı. Yerden kabarıp çıkar; çıkışta ve savurmada ağzından kaynar su sütunu fışkırır, yağmur işaretinde su sütunu
  // gökte ışır, sweep'te yere çöküp buhar dalgası yollar; yorulunca sütun söner, ağzından zayıf buhar tüter
  reykjavik: (c, b, mood, t) => {
    const out = beat(mood)
    const rise = b.move === 'burrow' && b.state === 'attack'
    const glow = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const slump = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const CRUST = out ? '#d8c8a8' : '#e8cf9c'
    const CRUST_SH = '#8a6a3a'
    const ROCK = '#6a6678'
    const ROCK_SH = '#2e2c3a'
    const POOL = out ? '#8cc4cc' : '#4cc2d0'
    const sq = slump ? (b.state === 'attack' ? 0.8 : 0.9) : 1
    dab(c, 0, 0, 14, 1.8, 'rgba(30,30,50,0.26)')
    c.save()
    c.scale(2 - sq, sq)
    // taban: bazalt taşlar
    ell(c, -9, -2.4, 5.6, 3.2, ROCK, ROCK_SH)
    ell(c, 9.4, -2.2, 5, 3, '#5a5668', ROCK_SH)
    ell(c, 0, -2, 8, 3, '#767286', ROCK_SH)
    // gövde: silis kabuğun yumuşak kubbesi
    const dome = () => {
      c.moveTo(-12.4, -1.6)
      c.bezierCurveTo(-13.4, -9, -9.6, -19.4, -4, -21.2)
      c.quadraticCurveTo(0, -22.6, 4, -21.2)
      c.bezierCurveTo(9.6, -19.4, 13.4, -9, 12.4, -1.6)
    }
    blob(c, dome, CRUST, shade(CRUST_SH))
    c.save()
    c.beginPath()
    dome()
    c.closePath()
    c.clip()
    // mineral kabuğun teraslı kıvrımları ve turuncu-yeşil alg şeritleri
    for (const [y, k] of [[-5.4, 1], [-9.2, 0.9], [-13, 0.78], [-16.8, 0.6]] as const) {
      hair(c, [-13 * k, y, -6 * k, y + 1.4, 0, y + 1.8, 6 * k, y + 1.4, 13 * k, y], 0.5, 'rgba(140,100,50,0.4)')
    }
    dab(c, -6, -4, 4, 0.9, 'rgba(230,140,60,0.3)')
    dab(c, 7, -7, 3, 0.8, 'rgba(120,170,110,0.3)')
    dab(c, 7.6 * LIT, -10, 4, 7, 'rgba(70,60,110,0.2)')
    dab(c, -7.4 * LIT, -16, 3.4, 3, 'rgba(255,248,226,0.34)')
    c.restore()
    hair(c, [-10.6, -16, -7.6, -19.6, -3.4, -21], 0.8, 'rgba(255,252,236,0.8)')
    gloss(c, 0, -13, -7.4, -4.6, 2.8, out ? 0.2 : 0.55)
    // su ağzı: turkuaz havuz, kıvrımlı kenar
    fine(() => ell(c, 0, -21.6, 5, 1.7, POOL, '#1e7a8a'))
    hair(c, [-3.8, -21.9, 0, -22.7, 3.8, -21.9], 0.4, 'rgba(236,252,255,0.8)')
    // su sütunu: savurmada yüksek, işarette ışır, bekleyişte ince buhar
    const jet = rise ? 1 : glow ? 0.6 : out ? 0 : 0.25
    if (jet > 0) {
      c.save()
      c.globalAlpha *= out ? 0.4 : 0.9
      for (let i = 0; i < 6; i++) {
        const a = frac(t * 1.6 + i / 6)
        const hh = jet * 8 * a
        dab(c, Math.sin(t * 7 + i * 2) * (0.8 + a * 2), -22.4 - hh, 1.5 - a * 0.6 + 0.4, 1.8, glow ? 'rgba(255,240,170,0.95)' : 'rgba(246,252,255,0.95)')
      }
      c.restore()
    }
    if (out) for (let i = 0; i < 3; i++) dab(c, -3 + i * 3 + Math.sin(t * 2 + i) * 0.8, -24.4 - frac(t * 0.8 + i / 3) * 5, 1.3, 1, 'rgba(240,244,250,0.5)')
    // yüz
    const fy = -11
    eye(c, -4.2, fy, 2.4, mood, t, '#3a2a1a')
    eye(c, 4.2, fy, 2.4, mood, t, '#3a2a1a')
    dab(c, -8, fy + 3, 1.4, 0.8, BLUSH)
    dab(c, 8, fy + 3, 1.4, 0.8, BLUSH)
    if (rise && !out) fine(() => ell(c, 0, fy + 4.8, 1.7, 1.4, GOB))
    else mouth(c, 0, fy + 4.6, 1.6, mood, t, '#3a2a1a')
    aura(c, mood, t, 9, fy - 6, 6, fy + 2, -6)
    c.restore()
  },
  // Pirinç Sousafon: Bourbon Sokağı'nın dev caz borusu; yuvarlak pirinç gövde, üstte geniş çan ağzı, yanda üç valf, sağda küçük ağızlık.
  // Sıçramadan önce çöker, nota atmadan (volley) çanın ağzı ışır ve notalar yükselir, yere vurmadan önce (sweep) iki yana sallanır;
  // yorulunca parlaklığı söner, çanından zayıf bir duman çıkar
  neworleans: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const crouch = b.move === 'hop' && b.state === 'warn' && !air
    const play = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const stomp = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const BR = out ? '#c8aa62' : '#e0b43c'
    const BR_SH = '#7a5410'
    const BR_L = '#f8e08a'
    const sq = crouch ? 0.88 : 1
    if (!air) dab(c, 0, 0, 14, 1.8, 'rgba(40,24,30,0.26)')
    c.save()
    c.scale(2 - sq, sq)
    c.translate(0, 0)
    if (stomp) c.rotate(Math.sin(t * (b.state === 'attack' ? 16 : 28)) * 0.05)
    // ağızlık borusu: soldan gövdeye kıvrılan ince pirinç boru
    hair(c, [-12.6, -9.6, -15, -13, -14.4, -17.6], 1.7, BR_SH)
    hair(c, [-12.6, -9.6, -15, -13, -14.4, -17.6], 1.1, BR)
    ell(c, -14.6, -18.2, 1.6, 0.9, '#c8c0b0', '#6a6258')
    // gövde: yuvarlak, karnı çıkık
    const belly = () => {
      c.moveTo(-11.6, -2)
      c.bezierCurveTo(-14, -6, -13.6, -14.4, -7, -16.4)
      c.lineTo(7, -16.4)
      c.bezierCurveTo(13.6, -14.4, 14, -6, 11.6, -2)
      c.quadraticCurveTo(0, 1, -11.6, -2)
    }
    blob(c, belly, BR, shade(BR_SH))
    // çan: geniş, ağzı bize dönük basık huni, kenarı parlak
    const bell = () => {
      c.moveTo(-6.4, -15)
      c.bezierCurveTo(-12.6, -18.6, -13.4, -22.4, -11.6, -24.4)
      c.quadraticCurveTo(0, -27.8, 11.6, -24.4)
      c.bezierCurveTo(13.4, -22.4, 12.6, -18.6, 6.4, -15)
    }
    blob(c, bell, BR, shade(BR_SH))
    fine(() => ell(c, 0, -24.4, 11.6, 3.2, BR_L, BR_SH))
    fine(() => ell(c, 0, -24.2, 9.6, 2.3, play && !out ? '#ffe9a0' : '#7a4a14'))
    // çan içinde ılık parıltı: oynarken ışır
    if (play && !out) dab(c, 0, -24.2, 6, 1.4, 'rgba(255,250,200,0.8)')
    hair(c, [-10.4, -23.4, -6, -26.4, 0, -27.2], 0.7, 'rgba(255,250,224,0.85)')
    // gövde ışığı ve gölgesi
    dab(c, -7.6 * LIT, -10, 2.4, 4.4, 'rgba(255,246,200,0.4)')
    dab(c, 8 * LIT, -7, 3, 5, 'rgba(90,50,10,0.22)')
    gloss(c, 0, -11, -8.4, -6, 2.4, out ? 0.2 : 0.6)
    // valfler: sağda üç düğme
    for (let i = 0; i < 3; i++) {
      const vx = 6.4 + i * 2.2
      const dn = play && b.state === 'attack' && Math.floor(t * 8) % 3 === i ? 0.8 : 0
      hair(c, [vx, -14 + dn, vx, -11.6 + dn], 1, '#8a7a5a')
      ell(c, vx, -14.4 + dn, 0.9, 0.5, '#f6efe0', '#8a7a5a')
    }
    // notalar: çandan yükselir
    if (play && !out)
      for (let i = 0; i < 3; i++) {
        const k = frac(t * 1.3 + i / 3)
        const nx = -6 + i * 6 + Math.sin(t * 3 + i) * 1.4
        const ny = -27 - k * 5
        c.save()
        c.globalAlpha *= 1 - k * 0.6
        ell(c, nx, ny, 1.5, 1.1, '#2e2230', undefined, -0.4)
        hair(c, [nx + 1.3, ny - 0.2, nx + 1.3, ny - 4.6], 0.5, '#2e2230')
        c.restore()
      }
    if (out) for (let i = 0; i < 3; i++) dab(c, -2 + i * 2.4 + Math.sin(t * 2 + i) * 0.8, -28 - frac(t * 0.8 + i / 3) * 5, 1.3, 1, 'rgba(210,210,220,0.5)')
    // yüz: gövdede
    const fy = -8
    eye(c, -4.2, fy, 2.4, mood, t, '#3a2008')
    eye(c, 4.2, fy, 2.4, mood, t, '#3a2008')
    dab(c, -8, fy + 3, 1.4, 0.8, BLUSH)
    dab(c, 8, fy + 3, 1.4, 0.8, BLUSH)
    if (play && b.state === 'attack' && !out) fine(() => ell(c, 0, fy + 4.4, 1.6, 1.3, GOB))
    else mouth(c, 0, fy + 4.2, 1.5, mood, t, '#3a2008')
    aura(c, mood, t, 10, fy - 6, 6, fy + 2, -6)
    c.restore()
  },
  // Merlion: Marina Körfezi'nin beyaz taş heykeli; aslan başı, kabarık yeleli, balık gövdeli, dalga üstünde. Ağzından su fışkırır
  // (rain'de yukarı yayla, işarette ışır), sweep'te balık kuyruğunu yere çarpar; yorulunca su kesilir, dili dışarı sarkar
  singapur: (c, b, mood, t) => {
    const out = beat(mood)
    const spout = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const slap = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const rise = b.move === 'burrow' && b.state === 'attack'
    const ST = out ? '#d4d4d0' : '#eceae2'
    const ST_SH = '#7a8c94'
    const WAVE = out ? '#8cc4cc' : '#4cb4c4'
    dab(c, 0, 0, 15, 1.8, 'rgba(20,60,70,0.26)')
    c.save()
    // balık gövdesi: kabarık göğüs, pul desenli, kuyruk sağda kıvrılıp yukarı döner
    const body = () => {
      c.moveTo(-9.4, -2)
      c.bezierCurveTo(-12.6, -8, -9, -15, -3.6, -16.4)
      c.lineTo(3.6, -16.4)
      c.bezierCurveTo(10.4, -15, 11.8, -9, 10.4, -5.6)
      c.quadraticCurveTo(8, -2, 0, -1.4)
      c.quadraticCurveTo(-6, -1, -9.4, -2)
    }
    // kuyruk: çarpmada yere iner
    const tl = slap ? (b.state === 'attack' ? 1 : Math.sin(t * 26) * 0.12 + 0.2) : 0
    c.save()
    c.translate(9, -5)
    c.rotate(-0.5 + tl * 0.9)
    blob(c, () => {
      c.moveTo(0, 2)
      c.bezierCurveTo(5, 0, 8, -4, 8.4, -9)
      c.bezierCurveTo(7, -7, 5.4, -6.4, 3.8, -6.2)
      c.bezierCurveTo(5.4, -8, 6, -11, 6, -13)
      c.bezierCurveTo(3.4, -10, 1.4, -6, -0.4, -4)
    }, ST, shade(ST_SH))
    hair(c, [1.6, -2, 4.4, -5, 6.6, -9], 0.4, 'rgba(90,120,130,0.5)')
    c.restore()
    blob(c, body, ST, shade(ST_SH))
    // pullar: ince yay dizileri
    c.save()
    c.beginPath()
    body()
    c.closePath()
    c.clip()
    c.strokeStyle = 'rgba(100,140,150,0.45)'
    c.lineWidth = 0.4
    c.beginPath()
    for (let r = 0; r < 4; r++)
      for (let x = -9 + (r % 2) * 1.8; x < 11; x += 3.6) {
        c.moveTo(x, -4 - r * 3)
        c.arc(x + 1.8, -4 - r * 3, 1.8, Math.PI, 0, true)
      }
    c.stroke()
    dab(c, -6 * LIT, -9, 2.6, 5, 'rgba(255,255,255,0.45)')
    dab(c, 7 * LIT, -6, 3, 6, 'rgba(40,90,110,0.22)')
    c.restore()
    // yele: kabarık, sivri tutamlar; baş çevresinde
    const mane = () => {
      const n = 24
      for (let i = 0; i <= n; i++) {
        const a = Math.PI + (i / n) * Math.PI * 2
        const r = i % 2 ? 9.4 : 11.4
        const px = Math.cos(a) * r
        const py = -19.4 + Math.sin(a) * r * 0.86
        if (i === 0) c.moveTo(px, py)
        else c.lineTo(px, py)
      }
    }
    blob(c, mane, '#dcdad0', shade(ST_SH))
    // baş
    ell(c, 0, -19.4, 7.6, 7.2, ST, ST_SH)
    dab(c, -3.6 * LIT, -22, 3, 2.4, 'rgba(255,255,255,0.5)')
    dab(c, 4.6 * LIT, -17, 2.4, 3, 'rgba(60,100,120,0.2)')
    // kulaklar
    for (const d of [-1, 1]) ell(c, d * 6.6, -25.4, 2, 2, '#dcdad0', ST_SH)
    // yüz
    const fy = -19.8
    eye(c, -3.6, fy, 2.2, mood, t, '#1e3640')
    eye(c, 3.6, fy, 2.2, mood, t, '#1e3640')
    dab(c, -6.4, fy + 2.8, 1.3, 0.8, BLUSH)
    dab(c, 6.4, fy + 2.8, 1.3, 0.8, BLUSH)
    ell(c, 0, fy + 2, 1.3, 0.9, '#5a6a6e')
    if ((spout || rise) && !out) {
      fine(() => ell(c, 0, fy + 4.8, 2, 1.5, GOB))
      // ağızdan su: yukarı doğru kavis ve damlalar
      for (let i = 0; i < 6; i++) {
        const a = frac(t * 1.8 + i / 6)
        const sx = (3.6 + a * 4) * (i % 2 ? -1 : 1)
        dab(c, sx, fy + 4 - a * (spout ? 9 : 5), 1.2 - a * 0.4 + 0.3, 1.5, spout && b.state === 'warn' ? 'rgba(255,248,190,0.95)' : 'rgba(224,250,255,0.95)')
      }
    } else mouth(c, 0, fy + 4.6, 1.6, mood, t, '#1e3640')
    aura(c, mood, t, 8.6, fy - 6, 6.4, fy + 2, -6.4)
    // dalga tabanı: ön plana taşar
    for (let i = 0; i < 5; i++) {
      const wx = -12 + i * 6 + Math.sin(t * 2 + i) * 0.6
      ell(c, wx, -0.8, 3.6, 1.6, WAVE, '#1e7a8a')
      dab(c, wx - 1, -1.4, 1.6, 0.4, 'rgba(240,255,255,0.7)')
    }
    c.restore()
  },
  // Öğle Topu: kale kayalığından inmiş bronz top. İri, yuvarlak namlu (yüz namlunun gövdesinde), tahta lafet ve iki iri teker;
  // throw/volley'de namlu kalkar ve ağzında barut ışığı belirir, sweep'te lafeti yere vurur; yorulunca dumanı tütüp namlu
  // sarkar, yanık barut dumanı yüzünden çıkar
  edinburgh: (c, b, mood, t) => {
    const out = beat(mood)
    const aim = b.state === 'warn' || b.state === 'attack'
    const slam = b.move === 'sweep' && aim
    const lift = b.move === 'volley' && aim ? 0.42 : b.move === 'throw' && aim ? 0.2 : out ? -0.14 : 0
    const BR = out ? '#8a6a3a' : '#c08a3e'
    const BR_L = '#f0cc7c'
    const BR_SH = '#5a3a14'
    const WD = '#7a5030'
    const WD_SH = '#3e2410'
    dab(c, 0, 0, 14, 1.8, 'rgba(30,24,40,0.26)')
    c.save()
    if (slam) c.translate(0, b.state === 'attack' ? 1.4 : -Math.abs(Math.sin(t * 22)) * 0.8)
    // lafet: iki yan levha ve arka kuyruk
    blob(c, () => {
      c.moveTo(-13.4, -3.6)
      c.lineTo(-9, -10.4)
      c.lineTo(7.6, -10.4)
      c.lineTo(9.4, -4.6)
      c.lineTo(5, -3.6)
    }, WD, shade(WD_SH))
    hair(c, [-12, -4.4, -8.4, -9.6], 0.5, 'rgba(240,200,140,0.5)')
    for (let i = 0; i < 3; i++) hair(c, [-6 + i * 5, -10, -6 + i * 5, -4.4], 0.35, 'rgba(40,20,8,0.35)')
    // iri tekerlek: ahşap tekerlek, demir çember, kollar
    const wx = -1.2
    ell(c, wx, -6.2, 6.2, 6.2, '#6a4224', '#2e1a0a')
    ell(c, wx, -6.2, 4.6, 4.6, '#8a5a32')
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3) + (aim ? 0 : 0.2)
      hair(c, [wx, -6.2, wx + Math.cos(a) * 5, -6.2 + Math.sin(a) * 5], 0.6, '#3e2410')
    }
    ell(c, wx, -6.2, 1.5, 1.5, '#caa04a', '#5a3a14')
    hair(c, [wx - 4.6, -8.6, wx - 2, -11, wx + 2, -11.2], 0.6, 'rgba(255,230,170,0.5)')
    // namlu: yuvarlak, kalın, iki kuşaklı; ucu ağız
    c.save()
    c.translate(-3.6, -13.4)
    c.rotate(-lift)
    const barrel = () => {
      c.moveTo(-8.4, -5.6)
      c.bezierCurveTo(-10.6, -4, -10.6, 4, -8.4, 5.6)
      c.lineTo(10.6, 4)
      c.lineTo(10.6, -4)
      c.closePath()
    }
    blob(c, barrel, BR, shade(BR_SH))
    // kuşaklar
    for (const bx of [-2.4, 4.6]) {
      rect(c, bx, -5, 1.2, 10, BR_SH)
      hair(c, [bx, -4.6, bx, 4.6], 0.5, BR_L)
    }
    // ağız: halka ve karanlık delik
    ell(c, 10.6, 0, 1.6, 4.6, BR_SH, '#2e1a08')
    ell(c, 11, 0, 0.9, 3, out ? '#5a5048' : '#1e1410')
    if (aim && !out) dab(c, 11.4, 0, 1.3, 2.6, b.state === 'warn' ? 'rgba(255,214,120,0.9)' : 'rgba(255,170,60,0.95)')
    dab(c, -3 * LIT, -3.4, 6, 1.2, 'rgba(255,240,190,0.55)')
    dab(c, 3 * LIT, 3, 6, 1.1, 'rgba(70,30,6,0.28)')
    gloss(c, 1, -4.4, -5, -2, 2.4, out ? 0.2 : 0.6)
    // yüz: namlunun gövdesinde, arka yarıda
    const fy = -0.4
    eye(c, -5.6, fy - 0.6, 2.2, mood, t, '#2e1a08')
    eye(c, -0.6, fy - 0.6, 2.2, mood, t, '#2e1a08')
    dab(c, -7.8, fy + 2.2, 1.2, 0.8, BLUSH)
    dab(c, 1.4, fy + 2.2, 1.2, 0.8, BLUSH)
    mouth(c, -3.2, fy + 2.8, 1.6, mood, t, '#2e1a08')
    c.restore()
    aura(c, mood, t, 4, -22, 1.6, -15, -9)
    // duman: ağızdan tütün, yorgunken yanık barut dumanı kafadan
    const mx = -3.6 + Math.cos(-lift) * 11
    const my = -13.4 - Math.sin(lift) * 11
    for (let i = 0; i < 3; i++) {
      const k = frac(t * (out ? 0.7 : aim ? 1.6 : 0.45) + i / 3)
      dab(c, mx + 1 + k * 4 + Math.sin(t * 2 + i) * 0.6, my - k * (out ? 8 : 5), 1.2 + k * 1.8, 1 + k * 1.2, out ? `rgba(70,66,70,${(0.55 * (1 - k)).toFixed(2)})` : `rgba(220,216,210,${(0.45 * (1 - k)).toFixed(2)})`)
    }
    if (slam && b.state === 'attack') for (const d of [-1, 1]) dab(c, d * 12, -0.6, 3, 0.9, 'rgba(200,190,170,0.5)')
    c.restore()
  },
  // Dev Tiki: oyma ahşap heykel, boyalı yüz; tepede kırmızı-sarı tüylü taç, iri kaşlar, hindistan cevizi gözler, dişli kare ağız, yanlarda
  // kısa kollar; hop'ta dizleri bükülür, volley'de gözleri parlar ve hindistan cevizi fırlar, sweep'te ayağını vurur.
  // Yorulunca boyası solar (renkler grileşir), gözleri sarmal olur
  honolulu: (c, b, mood, t) => {
    const out = beat(mood)
    const aim = b.state === 'warn' || b.state === 'attack'
    const glow = b.move === 'volley' && aim
    const stomp = b.move === 'sweep' && aim
    const WD = out ? '#8a6e56' : '#8a5430'
    const WD_L = out ? '#a89078' : '#b27644'
    const WD_SH = out ? '#4a3a2e' : '#4a2812'
    const RED = out ? '#a87c70' : '#d0382e'
    const YEL = out ? '#c8b890' : '#f2c030'
    const TEAL = out ? '#7e9a98' : '#2aa0a4'
    dab(c, 0, 0, 14, 1.8, 'rgba(30,20,10,0.28)')
    c.save()
    // ayaklar
    const lf = stomp ? (b.state === 'attack' ? -3.4 : Math.sin(t * 22) * 0.5 + 1.2) : 0
    ell(c, -6.4, -1.4, 4.4, 1.8, WD, WD_SH)
    ell(c, 6.4, -1.4 + Math.min(0, lf) * 0.5 - Math.max(0, lf), 4.4, 1.8, WD, WD_SH)
    // gövde: kalın ahşap kütük, yatay oyma şeritleri
    const trunk = () => {
      c.moveTo(-9.6, -2)
      c.bezierCurveTo(-11, -10, -10.4, -20, -8.4, -24)
      c.lineTo(8.4, -24)
      c.bezierCurveTo(10.4, -20, 11, -10, 9.6, -2)
      c.quadraticCurveTo(0, 0, -9.6, -2)
    }
    blob(c, trunk, WD, shade(WD_SH))
    c.save()
    c.beginPath()
    trunk()
    c.closePath()
    c.clip()
    for (let i = 0; i < 7; i++) hair(c, [-10 + (i % 2), -4 - i * 2.8, 10, -4.4 - i * 2.8 + (i % 3) * 0.3], 0.35, 'rgba(60,30,10,0.3)')
    dab(c, -7 * LIT, -14, 2.6, 9, 'rgba(255,214,150,0.35)')
    dab(c, 8 * LIT, -12, 3, 9, 'rgba(50,20,4,0.25)')
    c.restore()
    // göğüs bandı: kırmızı-turkuaz üçgen oyma boya
    for (let i = 0; i < 5; i++) {
      const bx = -7.6 + i * 3.8
      poly3(c, bx, -3, bx + 3.4, -3, bx + 1.7, -6.4, i % 2 ? RED : TEAL)
    }
    hair(c, [-9.2, -2.8, 9.2, -2.8], 0.5, YEL)
    // kollar: kısa kütük kollar karnın önünde
    const arm = (d: number) => {
      const up = glow ? 0.6 + Math.sin(t * 20) * 0.1 : stomp ? -0.2 : 0
      blob(c, () => {
        c.moveTo(d * 9, -12)
        c.quadraticCurveTo(d * 13.4, -10 + up * -4, d * 12.4, -5 - up * 6)
        c.lineTo(d * 10.2, -5.4 - up * 6)
        c.quadraticCurveTo(d * 10.6, -9, d * 8.4, -9.4)
      }, WD, shade(WD_SH))
    }
    arm(-1)
    arm(1)
    // kafa bandı ve taç: tüyler yelpaze gibi
    const crown = [[-9, -28.6, RED], [-5.6, -31, YEL], [-2, -32.4, TEAL], [2, -32.4, RED], [5.6, -31, YEL], [9, -28.6, TEAL]] as const
    for (const [fx, fyy, col] of crown) {
      const sw = Math.sin(t * 1.6 + fx) * 0.5
      blob(c, () => {
        c.moveTo(fx * 0.55, -24.4)
        c.quadraticCurveTo(fx * 0.9 - 3 + sw, (fyy - 24.4) * 0.5 - 24.4, fx + sw, fyy)
        c.quadraticCurveTo(fx * 0.9 + 3 + sw, (fyy - 24.4) * 0.5 - 24.4, fx * 0.55 + 3.4, -24.4)
      }, col, shade(WD_SH))
      hair(c, [fx * 0.6, -25, fx + sw * 0.7, fyy + 1.4], 0.35, 'rgba(255,250,224,0.55)')
    }
    rect(c, -9.2, -26.2, 18.4, 2.4, YEL)
    for (let i = 0; i < 6; i++) rect(c, -8.4 + i * 3.2, -26, 1.6, 2, i % 2 ? RED : TEAL)
    hair(c, [-9.2, -26.2, 9.2, -26.2], 0.45, 'rgba(255,248,210,0.7)')
    // yüz: iri kaş çıkıntısı, hindistan cevizi gözler, geniş burun, dişli ağız
    const fy = -17.4
    ell(c, 0, fy - 4.4, 9, 1.8, WD_L, WD_SH)
    hair(c, [-8, fy - 4.2, 0, fy - 5.4, 8, fy - 4.2], 0.5, WD_SH)
    for (const d of [-1, 1]) {
      ell(c, d * 4.4, fy, 3.2, 3.2, glow && !out ? '#fff2a0' : '#6a4220', '#2a1608')
      dab(c, d * 4.4 - 1, fy - 1, 1, 0.8, 'rgba(255,240,200,0.55)')
    }
    eye(c, -4.4, fy, 2.2, mood, t, '#1a0e04')
    eye(c, 4.4, fy, 2.2, mood, t, '#1a0e04')
    poly3(c, -1.8, fy + 3.4, 1.8, fy + 3.4, 0, fy - 0.4, WD_L)
    hair(c, [-1.8, fy + 3.4, 0, fy - 0.2, 1.8, fy + 3.4], 0.4, WD_SH)
    // ağız
    if (b.state === 'attack' && !out) {
      fine(() => ell(c, 0, fy + 7.4, 4.6, 2.6, GOB))
      for (let i = 0; i < 5; i++) rect(c, -3.6 + i * 1.6, fy + 5.4, 1.2, 1.5, '#fffaf0')
    } else {
      rect(c, -4.6, fy + 5.8, 9.2, 3, out ? '#5a2a20' : '#3a0e0a')
      for (let i = 0; i < 5; i++) {
        rect(c, -4.4 + i * 1.84, fy + 5.8, 1.4, 1.4, '#fffaf0')
        rect(c, -4.4 + i * 1.84, fy + 7.4, 1.4, 1.4, '#fffaf0')
      }
      if (out) ell(c, 2, fy + 10.4, 1.4, 1.8, TONGUE, '#b04a60')
    }
    // yanak boyası: üç çizgi
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) hair(c, [d * 7.2, fy + 2 + i * 1.2, d * 9.4, fy + 1.2 + i * 1.2], 0.4, RED)
    // gözlerden fırlayacak hindistan cevizi işareti
    if (glow && !out) for (const d of [-1, 1]) dab(c, d * 4.4, fy, 5, 5, 'rgba(255,240,150,0.28)')
    aura(c, mood, t, 9.4, fy - 6, 7, fy + 3, -7)
    c.restore()
  },
  // Yeti: Kathmandu'nun üstündeki Himalaya'dan inen iri, beyaz-gri tüylü dev; omuzlarında kar, tüylerinde buz sarkıtı, gözleri kızınca buz
  // mavisi parlar. charge'ta öne eğilir, rain'de iki kolu havaya kalkar, sweep'te yumruklarını yere indirir; yorulunca karı dökülür
  kathmandu: (c, b, mood, t) => {
    const out = beat(mood)
    const up = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const slam = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const dash = b.move === 'charge' && b.state === 'attack'
    const FUR = out ? '#cfd3dc' : '#eceef4'
    const FUR_SH = '#7e8cac'
    const FUR2 = out ? '#b8bdca' : '#d2d7e4'
    const lean = dash ? 2.6 : 0
    const hit = slam && b.state === 'attack'
    dab(c, 0, 0, 15, 1.8, 'rgba(30,40,70,0.26)')
    c.save()
    c.translate(lean, 0)
    // bacaklar: kalın tüylü, kocaman tabanlar
    for (const d of [-1, 1]) {
      puff(c, d * 5.6, -4.6, 3, 3, 8, 1.4, FUR2, FUR_SH)
      ell(c, d * 6 + lean * 0.2, -0.9, 4.2, 1.7, '#c0c6d6', '#7a86a4')
    }
    // kollar (arkada kalan): işarette havaya, saldırıda aşağıya
    const armY = up ? -27 - Math.sin(t * 14) * (b.state === 'warn' ? 0.7 : 0) : hit ? -3 : -13
    for (const d of [-1, 1]) {
      const ax = d * 11.6
      const sh = up ? -17 : -19
      blob(
        c,
        () => {
          c.moveTo(d * 8, sh)
          c.bezierCurveTo(d * 13, sh + 1, d * 15, (sh + armY) / 2, ax + d * (up ? -1 : 0.6), armY)
          c.lineTo(ax + d * (up ? -4.4 : -3.6), armY + (up ? 1.4 : -1))
          c.bezierCurveTo(d * 10, (sh + armY) / 2, d * 8, sh + 3, d * 6.2, sh + 4)
        },
        FUR2,
        shade(FUR_SH),
      )
      puff(c, ax + d * (up ? -1.6 : -1.2), armY + (up ? -0.2 : 0.4), 2, 1.8, 7, 1.5, FUR, FUR_SH)
      if (!out) for (const k of [-0.9, 0, 0.9]) hair(c, [ax + d * (up ? -1.6 : -1.2) + k, armY + (up ? -2.6 : 2.2), ax + d * (up ? -1.6 : -1.2) + k * 1.2, armY + (up ? -4 : 3.6)], 0.55, '#6a7694')
    }
    // gövde: dolgun, kabarık, göbekte açık tüy
    puff(c, 0, -14, 7.4, 6.4, 14, 3.1, FUR, FUR_SH)
    ell(c, 0, -11.4, 5.2, 5.4, FUR2)
    dab(c, -3.6 * LIT, -16.6, 3.2, 2, 'rgba(255,255,255,0.6)')
    dab(c, 4.6 * LIT, -9, 2.6, 4, 'rgba(70,86,130,0.22)')
    // tüy tutamları ve buz sarkıtları
    for (const [hx, hy] of [[-6, -7.6], [-3, -5.6], [0.4, -5], [3.4, -5.8], [6.4, -7.8]] as const) {
      hair(c, [hx, hy, hx - 0.4, hy + 2.6], 0.7, FUR_SH)
      if (!out) poly(c, [hx - 0.7, hy + 2.2, hx + 0.7, hy + 2.2, hx, hy + 5], '#cdeaf8', '#7ab4d4')
    }
    // omuzlardaki kar
    for (const d of [-1, 1]) {
      dab(c, d * 7.4, -19.6, 3.2, 1.4, 'rgba(255,255,255,0.92)')
      dab(c, d * 6, -20.4, 1.6, 0.8, 'rgba(255,255,255,0.95)')
    }
    // baş
    puff(c, 0, -25.4, 4.4, 3.6, 10, 2, FUR, FUR_SH)
    ell(c, 0, -24.4, 4, 3.4, out ? '#b8c0d0' : '#c4ccdc', '#7e8cac')
    dab(c, -2.6 * LIT, -28.6, 2.4, 1.1, 'rgba(255,255,255,0.7)')
    // kaş çıkıntısı ve yüz
    const fy = -25.2
    ell(c, 0, fy - 1.9, 4.2, 1.1, FUR_SH)
    if (mad(mood)) for (const d of [-1, 1]) dab(c, d * 2.2, fy, 2, 1.7, 'rgba(160,226,255,0.78)')
    eye(c, -2.2, fy, 1.6, mood, t, '#1e2a48')
    eye(c, 2.2, fy, 1.6, mood, t, '#1e2a48')
    ell(c, 0, fy + 1.6, 1.1, 0.8, '#5a6684')
    dab(c, -4, fy + 2, 1, 0.6, BLUSH)
    dab(c, 4, fy + 2, 1, 0.6, BLUSH)
    if (mad(mood) && !out) {
      fine(() => ell(c, 0, fy + 3.6, 2.2, 1.5, GOB))
      for (const d of [-1, 1]) poly(c, [d * 1.8 - 0.5, fy + 2.8, d * 1.8 + 0.5, fy + 2.8, d * 1.8, fy + 4.4], '#ffffff')
    } else mouth(c, 0, fy + 3.5, 1.7, mood, t, '#1e2a48')
    aura(c, mood, t, 6, fy - 4, 5.6, fy + 1.6, -5.6)
    // karın dökülmesi: yorgunken omuzdan toz kar akar; rain ve sweep'te çevresinde kar tozu
    if (out || up || slam) {
      for (let i = 0; i < 5; i++) {
        const a = frac(t * 1.4 + i / 5)
        dab(c, (i - 2) * 4.4 + Math.sin(t * 2 + i) * 0.8, -20 + a * 18, 0.9 - a * 0.4 + 0.2, 0.9, 'rgba(255,255,255,0.85)')
      }
    }
    c.restore()
    if (hit) for (const d of [-1, 1]) dab(c, d * 14, -1.2, 4, 1, 'rgba(255,255,255,0.7)')
  },
  // Kum Akrebi: Petra'nın kızıl kayalarındaki dev akrep; kızıl-altın kabuk, iri kıskaçlar, sırtından aşan boğumlu kuyruk ve ucunda iğne.
  // volley'de kuyruğu kalkıp iğnesi parlar (kum topu atar), charge'ta öne atılır, burrow'dan çıkarken kum dökülür; yorulunca kuyruk sarkar
  petra: (c, b, mood, t) => {
    const out = beat(mood)
    const aim = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const dash = b.move === 'charge' && b.state === 'attack'
    const rise = b.move === 'burrow' && b.state === 'attack'
    const SH = out ? '#b8683a' : '#c8602e'
    const SH_D = '#6e2e12'
    const GOLD = out ? '#c89038' : '#e0a444'
    const lunge = dash ? 2.4 : 0
    dab(c, 0, 0, 16, 1.8, 'rgba(70,34,20,0.28)')
    c.save()
    c.translate(lunge, 0)
    // bacaklar: dört çift, adımla oynar
    for (let i = 0; i < 4; i++) {
      const sw = Math.sin(t * (dash ? 18 : 3.4) + i * 1.6) * (dash ? 1.4 : 0.5)
      const x = -6 + i * 3.6
      hair(c, [x, -5, x - 1.8, -3 + sw * 0.4, x - 2.4 + sw, -0.4], 1.1, SH_D)
      hair(c, [x + 1, -5, x + 3, -3 - sw * 0.4, x + 3.6 - sw, -0.4], 1.1, SH_D)
    }
    // kuyruk: bükülen eğri, boğum boğum, ucu önde aşağı bakan iğne
    const up = aim ? (b.state === 'warn' ? -4 + Math.sin(t * 30) * 0.45 : -2) : out ? 5 : 0
    const sway = Math.sin(t * 2.4) * 0.8
    const P = [[-9.4, -6], [-17, -12 + up * 0.6], [-6 + sway, -23.4 + up], [3.4 + sway * 0.6, -15.6 + up * 0.8]] as const
    const bez = (u: number) => {
      const m = 1 - u
      return [
        m * m * m * P[0][0] + 3 * m * m * u * P[1][0] + 3 * m * u * u * P[2][0] + u * u * u * P[3][0],
        m * m * m * P[0][1] + 3 * m * m * u * P[1][1] + 3 * m * u * u * P[2][1] + u * u * u * P[3][1],
      ] as const
    }
    for (let i = 0; i <= 5; i++) {
      const [x, y] = bez(i / 5)
      ell(c, x, y, 3.1 - i * 0.28, 2.8 - i * 0.26, i % 2 ? GOLD : '#d09038', SH_D)
      dab(c, x - 0.8 * LIT, y - 0.9, 1, 0.6, 'rgba(255,238,180,0.55)')
    }
    const [sx, sy] = bez(1)
    poly(c, [sx - 1.2, sy + 0.4, sx + 1.4, sy + 0.2, sx + 3.2, sy + 3.8, sx + 0.8, sy + 2.6], '#4a1e10', '#2a0e06')
    dab(c, sx + 2.4, sy + 3, 0.5, 0.5, '#fff0c0')
    if (aim) {
      const g = b.state === 'warn' ? 0.55 + 0.35 * Math.sin(t * 22) : 0.9
      dab(c, sx + 1, sy + 2, 3.6, 3.6, `rgba(255,220,120,${(g * 0.45).toFixed(2)})`)
      ell(c, sx + 1, sy + 2, 2, 2, '#e8c070', '#9a6a28')
    }
    // gövde: karapaks (kızıl, sırtta altın çizgiler) ve karın boğumları
    blob(
      c,
      () => {
        c.moveTo(-11, -4)
        c.bezierCurveTo(-12, -10, -7, -12, -1, -11.6)
        c.bezierCurveTo(5, -12, 11, -10, 11.6, -5)
        c.quadraticCurveTo(10, -2, 3, -2)
        c.quadraticCurveTo(-6, -1.6, -11, -4)
      },
      SH,
      shade(SH_D),
    )
    for (const x of [-7, -3.6, -0.2]) hair(c, [x, -10.8, x - 0.4, -4], 0.5, 'rgba(120,50,20,0.55)')
    dab(c, -2 * LIT, -9.6, 5, 1.1, 'rgba(255,214,140,0.5)')
    for (const x of [-6, -2.4, 1.2]) dab(c, x, -8.6, 0.7, 0.6, GOLD)
    // iri kıskaçlar önde: iki kol, kalkık parmaklar, ağızları açılıp kapanır
    for (const [px, py, k] of [[8.6, -7.4, 0], [8, -3.8, 1.6]] as const) {
      const o = 0.5 + 0.5 * Math.sin(t * 3.2 + k)
      hair(c, [5.4, py + 1, px + 2, py - 0.4], 1.8, SH)
      blob(c, () => {
        c.moveTo(px + 1, py - 1.6)
        c.bezierCurveTo(px + 6, py - 4 - o * 1.4, px + 11, py - 2, px + 11, py + 0.6)
        c.bezierCurveTo(px + 8, py + 2.4, px + 4, py + 2.6, px + 1, py + 1.6)
      }, GOLD, shade(SH_D))
      poly(c, [px + 7, py + 0.8, px + 12.6, py + 2 + o * 1.6, px + 9, py + 3], SH, SH_D)
    }
    // göz ve yüz: karapaksın önünde, iri ve sevimli
    const fy = -8.4
    eye(c, 5.2, fy, 2.2, mood, t, '#3a1608')
    eye(c, 1.2, fy - 0.4, 1.8, mood, t, '#3a1608')
    dab(c, 3, fy + 3, 1.2, 0.7, BLUSH)
    if (mad(mood) && !out) fine(() => ell(c, 6.6, fy + 3, 1.2, 0.9, GOB))
    else mouth(c, 6.2, fy + 3, 1.2, mood, t, '#3a1608')
    aura(c, mood, t, 3, fy - 4, 8, fy + 2, -3)
    // kum: yorgunken ve yerden çıkarken kabuktan akar
    if (out || rise) {
      for (let i = 0; i < 6; i++) {
        const a = frac(t * 1.6 + i / 6)
        dab(c, -9 + i * 3.8 + Math.sin(t * 3 + i) * 0.6, -11 + a * 11, 0.9, 0.9, 'rgba(240,200,130,0.88)')
      }
    }
    c.restore()
  },
  // Kurşun Asker: Tivoli'nin raflarından inen tek bacaklı oyuncak muhafız; ahşap kaidenin üstünde tek bacak, lacivert ceket, çapraz beyaz
  // kayışlar, altın düğmeler, kırmızı kalpak ve beyaz tüy. Dinlenirken tüfeği dik tutar (selam), charge'ta süngüyü öne indirip eğilir,
  // volley'de tüfeği yukarı çevirip üç oyuncak gülle atar, hop'ta çömelip sıçrar. Yorulunca boyası çatlar (kurşun gri çıkar), kalpak kayar
  kopenhag: (c, b, mood, t) => {
    const out = beat(mood)
    const lunge = b.move === 'charge' && (b.state === 'warn' || b.state === 'attack')
    const fire = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const shot = b.move === 'volley' && b.state === 'attack'
    const squat = b.move === 'hop' && b.state === 'warn' ? 2.2 : 0
    const BLUE = out ? '#7e8eac' : '#2e5ab0'
    const BLUE_SH = '#14285a'
    const RED = out ? '#b88a84' : '#d8382e'
    const GOLD = out ? '#c8b070' : '#eab83c'
    const LEAD = '#9aa2ac'
    const WOOD = '#8a5a30'
    c.save()
    c.rotate((lunge ? 0.15 : out ? -0.12 + Math.sin(t * 5) * 0.03 : 0) * LIT)
    // wooden base block and the single leg
    ell(c, 0, -1.8, 8.6, 2.6, WOOD, '#4a2c12')
    ell(c, 0, -3, 7.2, 1.5, '#aa7640')
    poly(c, [-2.3, -3.4, 2.3, -3.4, 2, -11 + squat, -2, -11 + squat], out ? '#6a7a9c' : '#223e86', '#10204a')
    hair(c, [0, -4, 0, -10.6 + squat], 0.7, '#f4ecd8')
    ell(c, 0.8, -3.8, 3.2, 1.6, '#2a2230', '#120e16')
    // tunic: navy with crossed white belts, gold buttons and epaulettes
    poly(c, [-5.8, -11 + squat, 5.8, -11 + squat, 6.2, -20 + squat, 4, -22 + squat, -4, -22 + squat, -6.2, -20 + squat], BLUE, BLUE_SH)
    dab(c, -3.4 * LIT, -18 + squat, 1.2, 3.2, 'rgba(160,190,255,0.35)')
    hair(c, [-5, -20.4 + squat, 5, -12 + squat], 1, '#f4ecd8')
    hair(c, [5, -20.4 + squat, -5, -12 + squat], 1, '#f4ecd8')
    for (const by of [-19, -16.4, -13.8]) dab(c, 0, by + squat, 0.7, 0.7, GOLD)
    for (const ex of [-5.8, 5.8]) ell(c, ex, -21.2 + squat, 1.8, 1.1, GOLD, '#8a6a1a')
    if (out) for (const [cx, cy] of [[-2.4, -15], [3, -18], [1, -12.6]] as const) dab(c, cx, cy + squat, 1.1, 0.8, LEAD)
    // far arm behind the body
    ell(c, -6.6, -16.4 + squat, 1.7, 3.6, BLUE, BLUE_SH, 0.1)
    ell(c, -6.9, -12.8 + squat, 1.2, 1.2, '#f2c8a2')
    // rifle: resting upright, lowered into a bayonet charge, or raised to fire
    const rx0 = lunge ? 2 : fire ? 3 : 6.6
    const ry0 = (lunge ? -17.4 : fire ? -17 : -12) + squat
    const rx1 = lunge ? 17 : fire ? 13.4 : 6.6
    const ry1 = lunge ? -15.4 : fire ? -29 : -30
    const len = Math.hypot(rx1 - rx0, ry1 - ry0)
    const ux = (rx1 - rx0) / len
    const uy = (ry1 - ry0) / len
    hair(c, [rx0 - ux * 2, ry0 - uy * 2, rx0 + ux * len * 0.7, ry0 + uy * len * 0.7], 2, WOOD)
    hair(c, [rx0 + ux * len * 0.7, ry0 + uy * len * 0.7, rx1, ry1], 1, '#586270')
    poly(c, [rx1, ry1, rx1 + ux * 3.4 - uy * 0.6, ry1 + uy * 3.4 + ux * 0.6, rx1 - uy * 0.8, ry1 + ux * 0.8], '#d0d8e0', '#6a7482')
    // near arm gripping the rifle
    hair(c, [4.8, -19.6 + squat, rx0 + ux * 2.6, ry0 + uy * 2.6], 2.6, BLUE)
    dab(c, rx0 + ux * 2.8, ry0 + uy * 2.8, 1.5, 1.5, '#f2c8a2')
    if (shot) {
      const k = frac(t * 3)
      dab(c, rx1 + ux * 2, ry1 + uy * 2, 2.6 - k, 2.6 - k, 'rgba(255,224,138,0.9)')
      for (let i = 0; i < 3; i++) dab(c, rx1 + ux * 6 + (i + k) * 3.2, ry1 - (i + k) * 1.6 - 1 + (i + k) * (i + k) * 0.5, 1.6, 1.6, i % 2 ? RED : GOLD)
    }
    // head and kepi
    const hx = out ? 1.6 : 0.6
    const hy = -25.2 + squat + (out ? 1.4 : 0)
    ell(c, hx, hy, 3.7, 3.6, '#f2c8a2', '#a8704c')
    dab(c, hx + 1.2, hy + 1.6, 1.3, 0.7, BLUSH)
    poly(c, [hx + 1.4, hy + 1.2, hx + 4.2, hy + 1.4, hx + 1.4, hy + 2], '#6a4228')
    eye(c, hx + 1.4, hy - 0.8, 1.5, mood, t, '#2a1a10')
    mouth(c, hx + 1.6, hy + 2.8, 0.9, mood, t, '#7a2a20')
    c.save()
    c.translate(hx, hy - 3)
    c.rotate(out ? 0.3 * LIT : 0)
    poly(c, [-4.2, 0.6, 4.2, 0.6, 3.6, -4.2, -3.6, -4.2], RED, '#6a1410')
    rect(c, -4.2, -1, 8.4, 1.1, GOLD)
    poly(c, [-3.8, 0.6, 5.4, 0.8, 3.8, -0.2, -3.8, -0.2], '#2a2230')
    ell(c, 0, -5.4, 1.5, 2.1, '#fbf6ea', '#b8b0a0')
    dab(c, -1.8 * LIT, -2.6, 1.2, 0.6, 'rgba(255,200,180,0.5)')
    c.restore()
    aura(c, mood, t, hx - 3, hy - 3.6, hx + 3.4, hy + 1)
    c.restore()
  },
  // Çeşme Maskaronu: Onofrio Çeşmesi'nin taş yüzlerinden biri Stradun'a inmiş; deniz kabuğu biçimli havuzun üstünde kireçtaşı bir baş
  // (kıvırcık taş sakal, kaşlar, yosun lekeleri), ağzından su akar. throw'da ağzında su topu şişer, rain'de başı geri atıp yukarı su
  // fışkırtır, sweep'te başı yere vurur; yorulunca su kesilir, ağız kurur, baş düşer
  dubrovnik: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string) => b.move === m && (b.state === 'warn' || b.state === 'attack')
    const lob = on('throw')
    const jet = on('rain')
    const slam = on('sweep')
    const hit = slam && b.state === 'attack'
    const ST = out ? '#c8bc9e' : '#e0d3b2'
    const ST_D = '#8a7a5c'
    const BEARD = out ? '#c0b496' : '#d4c6a4'
    const WATER = '#6cc4ee'
    const dip = hit ? 3.6 : slam ? -1.4 : out ? 2.4 : 0
    const back = jet ? -1.6 : 0
    dab(c, 0, 0, 14, 1.8, 'rgba(50,44,36,0.28)')
    // kısa taş ayaklar ve kabuk havuz
    for (const d of [-1, 1]) ell(c, d * 6.6, -1.4, 3.4, 1.7, '#cbbf9e', ST_D)
    blob(
      c,
      () => {
        c.moveTo(-10.6, -3)
        c.bezierCurveTo(-11.6, -8, -9, -10.4, -5, -10.2)
        c.lineTo(5, -10.2)
        c.bezierCurveTo(9, -10.4, 11.6, -8, 10.6, -3)
        c.quadraticCurveTo(0, 1, -10.6, -3)
      },
      '#d4c7a6',
      shade(ST_D),
    )
    for (let i = -3; i <= 3; i++) hair(c, [i * 2.8, -9.4, i * 2.2, -2.4], 0.5, 'rgba(120,102,72,0.5)')
    ell(c, 0, -10, 9.4, 1.9, out ? '#8cc0d8' : WATER, '#3a86b4')
    dab(c, -3 * LIT, -10.4, 3, 0.5, 'rgba(255,255,255,0.6)')
    // baş: kıvırcık saç ve sakal halesi, yüz, yosun
    c.save()
    c.translate(0, dip)
    c.rotate(back * 0.1)
    puff(c, 0, -17.6, 10.6, 9.6, 16, 2.6, BEARD, ST_D)
    ell(c, 0, -17, 8.8, 8.4, ST, ST_D)
    dab(c, -4.4 * LIT, -22, 4, 1.6, 'rgba(255,250,232,0.65)')
    dab(c, 4.6 * LIT, -14, 2.6, 4, 'rgba(90,76,120,0.16)')
    dab(c, -5.6, -21.4, 2.2, 1.1, 'rgba(118,150,84,0.7)')
    dab(c, 5.2, -22, 1.6, 0.9, 'rgba(118,150,84,0.6)')
    // kalın kaşlar, burun, bıyık
    for (const d of [-1, 1]) {
      hair(c, [d * 1.4, -21.2 - (mad(mood) ? 0.4 : 0), d * 4.2, -22.2 + (mad(mood) ? 1.2 : 0), d * 6.4, -21.2 + (mad(mood) ? 1.8 : 0.4)], 1.5, ST_D)
      eye(c, d * 3.4, -19, 2.3, mood, t, '#3a3022')
      ell(c, d * 3.6, -14, 3.2, 1.3, BEARD, ST_D, d * 0.35)
    }
    poly(c, [-1.4, -17.6, 1.4, -17.6, 2.4, -14, -2.4, -14], '#d6c8a6', ST_D)
    dab(c, -0.6 * LIT, -16.6, 0.5, 1.2, 'rgba(255,250,232,0.6)')
    dab(c, -6.2, -15.8, 1.3, 0.8, BLUSH)
    dab(c, 6.2, -15.8, 1.3, 0.8, BLUSH)
    // ağız: su akıtan delik; yorgunken kuru ve düşük
    if (out) mouth(c, 0, -11.4, 1.8, mood, t, '#3a3022')
    else {
      fine(() => ell(c, 0, -11.6, 2.9, lob || jet ? 2.6 : 1.9, GOB))
      dab(c, 0, -10.8, 1.6, 0.8, TONGUE)
    }
    aura(c, mood, t, 6.4, -22, 5.2, -13, -5.2)
    c.restore()
    // su: akıntı, top, fışkırma
    if (!out) {
      if (lob) {
        const g = b.state === 'warn' ? 0.5 + 0.3 * Math.sin(t * 20) : 1
        ell(c, 0, -9.4 + dip, 3 + 2.2 * g, 3 + 2.2 * g, '#7cd0f4', '#3a86b4')
        gloss(c, 0, -9.4 + dip, -1.4, -1.4, 1.8, 0.7)
      } else if (jet) {
        for (let i = 0; i < 7; i++) {
          const a = frac(t * 2.2 + i / 7)
          dab(c, Math.sin(i * 2.3 + t) * (1 + a * 3.4), -12 - a * 15, 1.2 - a * 0.5, 1.6 - a * 0.5, 'rgba(160,220,248,0.9)')
        }
        hair(c, [0, -11, 0, -26], 1.6, 'rgba(120,200,244,0.7)')
      } else {
        const a = frac(t * 1.6)
        hair(c, [0, -10.6 + dip, 0.1, -8.6], 1.1, 'rgba(120,200,244,0.8)')
        dab(c, 0.1, -9.6 + a * 2, 0.6, 0.7, 'rgba(200,238,252,0.9)')
      }
    }
    // sweep: yere vurunca iki yana su sıçraması
    if (hit) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) dab(c, d * (13 + i * 2.4), -2 - i * 1.4, 1.2, 0.8, 'rgba(160,220,248,0.85)')
  },
  // Dev Seta: Metropol Parasol'ün ahşap mantar çatısından süzülen devasa mantar; bal rengi petek kafesli geniş şapka, açık beton gövde,
  // gövdede yüz. hop'ta çömelip fırlar, rain'de şapkasını silker (spor yağar), sweep'te gövdesini yere indirir; yorulunca şapka düşer
  sevilla: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string) => b.move === m && (b.state === 'warn' || b.state === 'attack')
    const crouch = b.move === 'hop' && b.state === 'warn'
    const leap = b.move === 'hop' && b.state === 'attack'
    const shake = on('rain')
    const slam = on('sweep')
    const hit = slam && b.state === 'attack'
    const WOOD = out ? '#c29c62' : '#dcae6a'
    const WOOD_D = '#8a5a28'
    const WOOD_L = '#f2d08e'
    const CON = out ? '#cfc6b4' : '#e2d9c6'
    const CON_D = '#8e8470'
    const sq = crouch ? 0.84 : leap ? 1.1 : hit ? 0.88 : 1
    dab(c, 0, 0, 14, 1.8, 'rgba(70,50,30,0.28)')
    c.save()
    c.scale(1 / sq, sq)
    // gövde: iki yana açılan ayaklı beton sütun, ortası hafif bel
    blob(
      c,
      () => {
        c.moveTo(-7.6, 0)
        c.bezierCurveTo(-5.4, -3, -4.8, -7, -4.6, -13)
        c.lineTo(4.6, -13)
        c.bezierCurveTo(4.8, -7, 5.4, -3, 7.6, 0)
        c.closePath()
      },
      CON,
      shade(CON_D),
    )
    dab(c, -2.6 * LIT, -7, 1.1, 4, 'rgba(255,252,240,0.5)')
    // şapka: yatay petek kafes; yorgunken sarkar ve yana yatar
    const droop = out ? 3.2 : 0
    const sway = shake ? Math.sin(t * 24) * 1.4 : 0
    c.save()
    c.translate(sway, droop)
    c.rotate(out ? 0.14 * LIT : shake ? Math.sin(t * 24) * 0.05 : 0)
    blob(
      c,
      () => {
        c.moveTo(-16, -12.4)
        c.bezierCurveTo(-17, -22, -8, -26.4, 0, -26.4)
        c.bezierCurveTo(8, -26.4, 17, -22, 16, -12.4)
        c.quadraticCurveTo(8, -9.6, 0, -11.6)
        c.quadraticCurveTo(-8, -9.6, -16, -12.4)
      },
      WOOD,
      shade(WOOD_D),
    )
    for (let y = -24.4; y < -12.6; y += 2.4) {
      const hw = 16 * Math.sqrt(Math.max(0, 1 - ((y + 12.4) / 14.2) ** 2)) * 0.94
      hair(c, [-hw, y, hw, y + 0.2], 0.4, 'rgba(112,70,28,0.5)')
    }
    for (let x = -13.5; x <= 13.5; x += 3) hair(c, [x, -12.6, x * 0.92, -25.6 * Math.sqrt(Math.max(0.1, 1 - (x / 16.4) ** 2)) - 0.2], 0.4, 'rgba(112,70,28,0.4)')
    dab(c, -7 * LIT, -22, 5, 1.6, 'rgba(255,240,196,0.6)')
    dab(c, 8 * LIT, -16, 4, 2, 'rgba(110,70,40,0.16)')
    for (const [x, y] of [[-9, -19], [-3, -23], [5, -21], [10, -17]] as const) dab(c, x, y, 1.3, 0.8, WOOD_L)
    c.restore()
    // yüz: gövdenin üstünde, şapkanın altında
    for (const d of [-1, 1]) {
      eye(c, d * 2.8, -9, 2.3, mood, t, '#3a2a1c')
      dab(c, d * 4.2, -6.6, 1.2, 0.7, BLUSH)
    }
    if (mad(mood) && !out) fine(() => ell(c, 0, -5.4, 1.8, 1.3, GOB))
    else mouth(c, 0, -5.6, 1.5, mood, t, '#3a2a1c')
    aura(c, mood, t, 4, -11, 3.4, -4, -3.4)
    c.restore()
    // spor bulutu: şapka silkelenirken ve yorgunken yanlardan dökülür
    if (shake || out) {
      for (let i = 0; i < 7; i++) {
        const a = frac(t * 1.5 + i / 7)
        dab(c, -13 + i * 4.4 + Math.sin(t * 3 + i) * 0.8, -12 + a * 12, 1 + (1 - a) * 0.6, 1, 'rgba(214,170,98,0.85)')
      }
    }
    if (hit) for (const d of [-1, 1]) dab(c, d * 12, -1.2, 4, 1, 'rgba(230,196,130,0.7)')
  },
  // Wawel Ejderi: Ejder İni'nden çıkan yeşil Smok Wawelski; uzun alçak gövde, altın sırt dikenleri, katlı kanatlar, kıvrık kuyruk.
  // charge'ta başı eğip öne atılır, volley'de boynunu kaldırıp ağzında ateş topu toplar, sweep'te kuyruğunu kaldırıp yere çarpar;
  // yorulunca başı yere iner, dilini sarkıtır, burnundan duman tüter
  krakov: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string) => b.move === m && (b.state === 'warn' || b.state === 'attack')
    const dash = b.move === 'charge' && b.state === 'attack'
    const aim = on('volley')
    const tail = on('sweep')
    const hit = tail && b.state === 'attack'
    const GR = out ? '#6e9a5e' : '#58a24a'
    const GR_D = '#24582a'
    const BELLY = '#f0dc96'
    const GOLD = '#e0b43a'
    const lunge = dash ? 2.2 : 0
    dab(c, 0, 0, 16, 1.8, 'rgba(30,50,26,0.3)')
    c.save()
    c.translate(lunge, 0)
    // kuyruk: arkada kıvrılan eğri; sweep'te havaya kalkar, vurunca yere yatar, ucunda kürek
    const lift = tail ? (hit ? 1 : b.state === 'warn' ? -12 + Math.sin(t * 30) * 0.5 : 0) : 0
    const tx = -17
    const ty = hit ? -2 : -9 + lift * 0.9 - (out ? -3 : 0)
    blob(
      c,
      () => {
        c.moveTo(-8, -11)
        c.bezierCurveTo(-13, -12, tx + 3, -6 + lift * 0.4, tx, ty)
        c.bezierCurveTo(tx + 4, ty + 3, -11, -3, -6, -4)
      },
      GR,
      shade(GR_D),
    )
    poly(c, [tx + 1, ty - 1.4, tx - 3.6, ty - 3, tx - 2.4, ty + 0.4, tx - 3.4, ty + 3, tx + 1, ty + 1.6], GOLD, '#9a7418')
    // arka bacaklar ve ayaklar
    for (const [x, d] of [[-5.4, 0], [4.6, 1.2]] as const) {
      const st = dash ? Math.sin(t * 18 + d) * 1.2 : 0
      ell(c, x, -3.6, 2.8, 3.2, GR, shade(GR_D).color)
      ell(c, x + 1.4 + st, -0.9, 3.2, 1.4, '#3e8a3a', GR_D)
      for (const k of [0, 1.1, 2.2]) dab(c, x + 3 + k * 0.5 + st, -0.6, 0.45, 0.5, '#f4eedc')
    }
    // katlı kanat: sırtta, yorgunken sarkar
    const wy = out ? 3 : 0
    blob(
      c,
      () => {
        c.moveTo(-2, -13)
        c.lineTo(-9, -22 + wy)
        c.lineTo(-5.6, -19.6 + wy)
        c.lineTo(-3.6, -23.6 + wy)
        c.lineTo(-1, -19 + wy)
        c.lineTo(1.6, -22 + wy)
        c.lineTo(3, -13)
      },
      '#7ab45c',
      shade(GR_D),
    )
    hair(c, [-1, -13.4, -6, -21 + wy], 0.5, 'rgba(36,88,42,0.6)')
    hair(c, [0.4, -13.4, 1, -20.6 + wy], 0.5, 'rgba(36,88,42,0.6)')
    // gövde ve karın
    ell(c, -0.6, -8.8, 11.4, 6.4, GR, shade(GR_D).color)
    ell(c, 0.6, -6.2, 9.6, 3.2, BELLY, '#b8a458')
    for (let i = -3; i <= 3; i++) hair(c, [i * 2.8 + 0.6, -8.4, i * 2.8 + 0.6, -4.4], 0.4, 'rgba(160,130,50,0.5)')
    dab(c, -5 * LIT, -13, 4.6, 1.2, 'rgba(210,255,170,0.5)')
    // sırt dikenleri
    for (let i = 0; i < 6; i++) {
      const x = -8 + i * 3.4
      poly(c, [x - 1.1, -14.2 + Math.abs(i - 2.5) * 0.36, x + 0.1, -17.4 + Math.abs(i - 2.5) * 0.5, x + 1.3, -14.2 + Math.abs(i - 2.5) * 0.36], GOLD, '#9a7418')
    }
    // boyun ve baş: charge'ta alçak, volley'de yukarıda, yorgunken yerde
    const hx = out ? 11.4 : aim ? 12 : dash ? 14.4 : 12.4
    const hy = out ? -6.4 : aim ? -22.4 : dash ? -10.6 : -16.6
    hair(c, [6, -10.6, (6 + hx) / 2 + 0.4, (-10.6 + hy) / 2 - 1.4, hx - 1, hy + 1.4], 5.4, GR)
    hair(c, [6.6, -9.4, (6.6 + hx) / 2 + 1, (-9.4 + hy) / 2 - 0.6, hx - 0.6, hy + 2.4], 3.2, BELLY)
    ell(c, hx, hy, 4.8, 3.8, GR, shade(GR_D).color)
    // burun uzantısı, burun deliği, çene
    ell(c, hx + 3.4, hy + 0.9, 3.4, 2.3, '#68b254', GR_D)
    dab(c, hx + 5.4, hy + 0.2, 0.5, 0.4, '#2a4a24')
    if (aim || (mad(mood) && !out)) {
      fine(() => ell(c, hx + 3.4, hy + 3.2, 3, 1.1, GOB))
      for (const dx of [1.6, 3.6]) poly(c, [hx + dx - 0.5, hy + 2.4, hx + dx + 0.5, hy + 2.4, hx + dx, hy + 3.6], '#ffffff')
    } else if (out) {
      hair(c, [hx + 2, hy + 2.2, hx + 5.4, hy + 2.8], 0.8, GR_D)
      ell(c, hx + 5.2, hy + 4.4, 1.2, 1.6, TONGUE, '#b8505e')
    } else hair(c, [hx + 1.4, hy + 2.4, hx + 5.6, hy + 2.2], 0.8, GR_D)
    // boynuzlar ve göz
    for (const [dx, dy] of [[-2.4, -3.6], [-0.2, -3.8]] as const) poly(c, [hx + dx - 0.9, hy + dy + 1, hx + dx - 2.4, hy + dy - 2.6, hx + dx + 0.8, hy + dy], '#f0e8cc', '#9a9070')
    dab(c, hx - 1.6 * LIT, hy - 2.4, 2.4, 0.9, 'rgba(210,255,170,0.5)')
    eye(c, hx + 0.8, hy - 0.8, 2.2, mood, t, '#3a2a10')
    hair(c, [hx - 1.4, hy - 2.6 + (mad(mood) ? 0.8 : 0), hx + 2.6, hy - 2.4 - (mad(mood) ? 0.6 : 0)], 0.8, GR_D)
    aura(c, mood, t, hx - 2.6, hy - 3, hx + 6, hy + 0.6)
    // ateş topu ağzın önünde; duman yorgunken burundan
    if (aim) {
      const g = b.state === 'warn' ? 0.5 + 0.4 * Math.sin(t * 22) : 1
      dab(c, hx + 6.6, hy + 1, 3.6 * g + 1.2, 3.6 * g + 1.2, 'rgba(255,140,40,0.35)')
      flame(c, hx + 6.6, hy + 3.4, 1.6 + g * 1.4, 4 + g * 2.4, t)
    }
    if (out) {
      for (let i = 0; i < 3; i++) {
        const a = frac(t * 1.1 + i / 3)
        dab(c, hx + 5.6 + Math.sin(t * 2 + i) * 1, hy - 1 - a * 9, 1 + a * 1.2, 0.8 + a * 1, `rgba(224,224,230,${(0.8 - a * 0.6).toFixed(2)})`)
      }
    }
    c.restore()
    if (hit) for (const d of [-1, 1]) dab(c, d * 15, -1.4, 4, 1.2, 'rgba(255,150,60,0.75)')
  },
  // Karnaval Kardan Adamı: Dufferin Terası'nda canlanan kış karnavalının dev kardan adamı; üç kar topu, kırmızı tuque ve beyaz topuz, kırmızı
  // oku desenli kuşak, havuç burun, dal kollar. hop'ta çömelip sıçrar, throw'da bir kolunu kaldırıp avucundaki kartopunu büyütür ve fırlatır,
  // charge'ta öne yuvarlanır gibi eğilir. Yorulunca başı yana düşer, tuque kayar, altında su birikintisi
  quebec: (c, b, mood, t) => {
    const out = beat(mood)
    const squat = b.move === 'hop' && b.state === 'warn' ? 2.6 : 0
    const wind = b.move === 'throw' && (b.state === 'warn' || b.state === 'attack')
    const lunge = b.move === 'charge' && (b.state === 'warn' || b.state === 'attack')
    const SNOW = out ? '#d4deea' : '#f6faff'
    const SNOW_SH = '#8aa2c8'
    const RED = out ? '#b88a84' : '#d02e2a'
    const RED_SH = '#6a1414'
    const STICK = '#6a4a2c'
    if (out) ell(c, 0, -0.8, 15, 2.2, 'rgba(150,200,236,0.7)', '#6a98c4')
    c.save()
    c.rotate((lunge ? 0.18 : out ? 0.06 : 0) * LIT)
    c.scale(1, 1 - squat * 0.03)
    // snow balls: base, belly, head
    ell(c, 0, -8, 12.6, 8, SNOW, SNOW_SH)
    ell(c, 0, -19.4 + squat, 9.2, 6.2, SNOW, SNOW_SH)
    dab(c, -5 * LIT, -11, 4, 2, 'rgba(255,255,255,0.7)')
    dab(c, 4 * LIT, -6, 5, 3, 'rgba(110,130,190,0.18)')
    // arrow sash (ceinture flechee): red band with a yellow-blue zigzag
    poly(c, [-9, -17 + squat, 9, -15 + squat, 9, -12.4 + squat, -9, -14.4 + squat], RED, RED_SH)
    for (let k = -8; k < 8; k += 3) hair(c, [k, -16.2 + squat + k * 0.1, k + 1.5, -14 + squat + k * 0.1, k + 3, -16 + squat + k * 0.1], 0.6, k % 2 ? '#f2c640' : '#3e68b8')
    poly(c, [6, -13 + squat, 9.4, -9, 7, -8.6, 4.8, -12.6], RED, RED_SH)
    // stick arms
    const armUp = wind ? 1 : 0
    hair(c, [-8.6, -19 + squat, -13.8, armUp ? -26 : -16.4, -15.4, armUp ? -28 : -18.6], 1.5, STICK)
    hair(c, [-13.8, armUp ? -26 : -16.4, -15.8, armUp ? -25 : -15], 0.9, STICK)
    hair(c, [8.6, -19 + squat, 13.4, wind ? -27 : -17, wind ? 15 : 16, wind ? -30 : -15.6], 1.5, STICK)
    hair(c, [13.4, wind ? -27 : -17, 15.6, wind ? -26.6 : -18.4], 0.9, STICK)
    // snowball being wound up and thrown
    if (wind) {
      const g = b.state === 'warn' ? frac(t * 2) : 1
      const bx = b.state === 'attack' ? 17 + frac(t * 4) * 8 : 15
      const by = b.state === 'attack' ? -32 + frac(t * 4) * 6 : -31.4
      ell(c, bx, by, 2 + g * 1.8, 2 + g * 1.8, '#ffffff', SNOW_SH)
    }
    // head
    const hx = out ? 2.4 : 0.4
    const hy = -26.4 + squat
    ell(c, hx, hy, 4.5, 4.1, SNOW, SNOW_SH)
    dab(c, hx - 1.8 * LIT, hy - 2, 2, 0.8, 'rgba(255,255,255,0.8)')
    dab(c, hx + 1.4, hy + 1.8, 1.4, 0.8, 'rgba(240,110,110,0.45)')
    poly(c, [hx + 1.2, hy + 0.2, hx + 6.8, hy + 1.2, hx + 1.2, hy + 1.8], '#f08a2a', '#9a4a10')
    eye(c, hx + 1.6, hy - 0.8, 1.5, mood, t, '#2a2a30')
    for (let k = 0; k < 4; k++) dab(c, hx + 0.2 + k * 1.1, hy + 3 - Math.abs(k - 1.5) * 0.3, 0.45, 0.45, '#2e2a30')
    // tuque: pointed red knit cap with a white band and pompom
    c.save()
    c.translate(hx, hy - 3.2)
    c.rotate(out ? -0.5 * LIT : 0)
    poly(c, [-4.6, 0.8, 4.6, 0.8, 3.2, -4.6, 1.6 * LIT, -7.2, -3.2, -4.6], RED, RED_SH)
    rect(c, -4.8, -0.6, 9.6, 1.9, '#fbf6ea')
    ell(c, 1.6 * LIT, -7.8, 1.5, 1.5, '#ffffff', '#b8c4d8')
    c.restore()
    aura(c, mood, t, hx - 3.4, hy - 3, hx + 5.8, hy + 1)
    c.restore()
  },
  // Kale İguanası: San Felipe Kalesi'nin tünellerinde güneşlenen dev yeşil iguana; sırtında diken sırası, çenesinin altında turuncu sarkık
  // deri, kuyruğunda koyu halkalar, gözü turuncu halkalı. charge'ta başını eğip öne atılır, throw'da ağzını açıp mango çekirdeği fırlatır,
  // sweep'te kuyruğunu kaldırıp yere vurur ve iki yana taş dalgası gider. Yorulunca yere yayılır, dili sarkar
  cartagena: (c, b, mood, t) => {
    const out = beat(mood)
    const head = b.move === 'charge' && (b.state === 'warn' || b.state === 'attack')
    const spit = b.move === 'throw' && (b.state === 'warn' || b.state === 'attack')
    const lash = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const hit = b.move === 'sweep' && b.state === 'attack'
    const GREEN = out ? '#8aa27a' : '#5aa04a'
    const GREEN_L = out ? '#a8bc9a' : '#8cc864'
    const GREEN_SH = '#2a5a2a'
    const BELLY = '#b8d88a'
    const ORANGE = out ? '#d8a070' : '#e8883a'
    const sag = out ? 2 : 0
    // stone wave from the tail slam
    if (hit) {
      const k = frac(t * 3.5)
      for (const d of [-1, 1]) for (let i = 0; i < 3; i++) dab(c, d * (11 + k * 14 + i * 2.4), -1.4 - i * 0.5, 2.2 - k, 1.5, i % 2 ? 'rgba(200,160,110,0.8)' : 'rgba(120,96,70,0.8)')
    }
    // tail: tapering, lifted for the slam, with dark rings
    const tl = lash && b.state === 'warn' ? -9 : hit ? 0 : -1.6
    blob(
      c,
      () => {
        c.moveTo(-6, -8)
        c.bezierCurveTo(-12, -8 + tl * 0.4, -16, -5 + tl, -20, -3 + tl)
        c.lineTo(-20, -2 + tl)
        c.bezierCurveTo(-15, -2 + tl, -11, -1, -5, -2)
      },
      GREEN,
      shade(GREEN_SH),
    )
    for (let k = 0; k < 4; k++) hair(c, [-9 - k * 2.6, -7 + tl * (0.2 + k * 0.2), -9.4 - k * 2.6, -2.6 + tl * (0.2 + k * 0.2)], 0.8, GREEN_SH)
    // legs
    for (const [lx, up] of [[-8, 0], [-3.4, 1], [5, 0], [8.6, 1]] as const) {
      const dy = head && up ? -1.2 : 0
      ell(c, lx, -3 + dy, 2.3, 2.6, up ? GREEN_L : GREEN, GREEN_SH)
      for (const k of [-0.9, 0.2, 1.3]) dab(c, lx + 1.4 + k * 0.5, -0.8 + dy, 0.4, 0.5, '#f4ecd8')
    }
    // body
    ell(c, -1, -8.4 + sag, 11.6, 5.6, GREEN, GREEN_SH)
    ell(c, 0.4, -5.6 + sag, 8.6, 2.6, BELLY)
    dab(c, -4 * LIT, -12.4 + sag, 4.4, 1.2, 'rgba(236,255,190,0.6)')
    for (let k = 0; k < 8; k++) poly(c, [-9 + k * 2.4, -13.4 + sag, -8 + k * 2.4, -17 + sag - (k % 2) * 0.8, -6.6 + k * 2.4, -13.2 + sag], k % 2 ? GREEN_L : GREEN, GREEN_SH)
    for (let k = 0; k < 5; k++) dab(c, -6 + k * 3, -9 + sag + (k % 2), 1.3, 1, 'rgba(42,90,42,0.3)')
    // head: lowered for the charge, open for the spit
    const hx = head ? 14 : 11.6
    const hy = (head ? -6.4 : -10.8) + sag
    ell(c, hx, hy, 5.4, 3.7, GREEN, GREEN_SH)
    dab(c, hx - 1.2 * LIT, hy - 2.4, 2.4, 0.9, 'rgba(236,255,190,0.55)')
    // dewlap
    poly(c, [hx - 2, hy + 2.6, hx + 2, hy + 3.2, hx + 0.4, hy + 8, hx - 3, hy + 6.4], ORANGE, '#9a4a14')
    // jaw
    if (spit) {
      poly(c, [hx + 1, hy + 1.4, hx + 7.4, hy + 3.6, hx + 1.6, hy + 4.2], '#c85a4a', '#6a1a14')
      poly(c, [hx + 1.2, hy - 0.4, hx + 7.6, hy + 0.8, hx + 1, hy + 1.6], GREEN, GREEN_SH)
      const k = frac(t * (b.state === 'attack' ? 4 : 2))
      ell(c, hx + 6 + (b.state === 'attack' ? k * 12 : 0), hy + 2.6 - (b.state === 'attack' ? k * 3 - k * k * 4 : 0), 1.8, 1.2, '#7a4a22', '#3a200c')
    } else {
      mouth(c, hx + 3.2, hy + 1.8, 1.8, mood, t, '#1e3a1a')
      if (out) hair(c, [hx + 4.4, hy + 2.2, hx + 6, hy + 4.6], 0.8, '#e0707a')
    }
    // eye with an orange ring
    ell(c, hx + 1.4, hy - 1.4, 2, 1.8, ORANGE, '#9a4a14')
    eye(c, hx + 1.6, hy - 1.4, 1.5, mood, t, '#1e2a14')
    dab(c, hx + 5, hy - 0.4, 0.4, 0.3, GREEN_SH)
    aura(c, mood, t, hx - 3.4, hy - 3.4, hx + 6, hy)
  },
  // Liman Pelikanı: Valparaíso limanının vinç direğine tünemiş büyük pelikan; kar beyazı gövde, gri-siyah kanat uçları, turuncu-sarı uzun gaga
  // ve altında sarkan torba. dive'da kanatlarını geriye yatırıp gagasıyla aşağı dalar, volley'de torbadaki üç balığı kavisle fırlatır,
  // sweep'te iki kanadını yere doğru açıp çırpar ve iki yana su dalgası gider. Yorulunca kanatlar sarkar, gaga yere düşer
  valparaiso: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const toss = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const beatW = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const hit = b.move === 'sweep' && b.state === 'attack'
    const WHITE = out ? '#d8d6d0' : '#f8f4ea'
    const WHITE_SH = '#8e98a6'
    const GREY = out ? '#8a929c' : '#5a6672'
    const BILL = out ? '#d8b878' : '#f0b030'
    const BILL_SH = '#9a5a10'
    const POUCH = out ? '#d89a78' : '#e8803a'
    // water wave from the wing slap
    if (hit) {
      const k = frac(t * 3.5)
      for (const d of [-1, 1]) for (let i = 0; i < 3; i++) dab(c, d * (11 + k * 14 + i * 2.4), -1.4 - i * 0.6, 2.6 - k, 1.3, i % 2 ? 'rgba(120,200,230,0.75)' : 'rgba(236,250,252,0.85)')
    }
    const by = air ? -13 : -11
    // legs
    if (!air) for (const lx of [-1.6, 2.4]) {
      hair(c, [lx, by + 4, lx - 0.2, -0.8], 1.2, '#8a7a5a')
      hair(c, [lx - 0.2, -0.8, lx + 2.4, -0.4], 1, '#8a7a5a')
    }
    // tail
    poly(c, [-6, by - 1, -13, by + 1.4, -12, by + 4, -5, by + 3.4], GREY, '#2a323a')
    // body
    ell(c, 0, by, 9.4, 6.6, WHITE, WHITE_SH)
    ell(c, 2.4, by + 1.8, 5.4, 3.6, '#fffdf4')
    dab(c, -3.6 * LIT, by - 4.6, 4, 1.2, 'rgba(255,255,255,0.7)')
    // wings: folded along the body, or spread for the dive and the slap
    const spread = diving || beatW
    const wa = diving ? -0.8 : beatW ? (b.state === 'attack' ? 0.9 : -0.9) + Math.sin(t * 14) * 0.1 : 0
    if (spread) {
      for (const d of [-1, 1]) {
        const near = d > 0
        for (let i = 0; i < 4; i++) {
          const a = -0.3 + wa * (1 + i * 0.12) + i * 0.32
          const len = 12 - i * 1.2
          const sx = -1.6
          const sy = by - 3
          const ex = sx - d * len * Math.cos(a) * 0.6 - 2
          const ey = sy - Math.sin(a) * len * 0.9
          blob(
            c,
            () => {
              c.moveTo(sx, sy)
              c.lineTo(ex - 1.4, ey)
              c.lineTo(ex + 1.4, ey + 0.6)
              c.lineTo(sx + 2, sy + 1.6)
            },
            i < 2 ? WHITE : GREY,
            shade(near ? WHITE_SH : '#2a323a'),
          )
        }
      }
    } else {
      blob(
        c,
        () => {
          c.moveTo(-2, by - 4.4)
          c.bezierCurveTo(-9, by - 4, -11.4, by + 2.6, -6, by + 5.4)
          c.bezierCurveTo(-3.6, by + 3.6, -1.6, by + 1, 1, by - 1)
        },
        '#e6e2d6',
        shade(WHITE_SH),
      )
      for (let i = 0; i < 4; i++) dab(c, -6.4 - i * 0.4, by + 0.8 + i * 1.1, 1.5, 0.8, GREY)
    }
    // neck and head
    const hx = diving ? 11.6 : out ? 8.4 : 7.2
    const hy = diving ? by - 3 : out ? by - 5 : by - 10.8
    blob(
      c,
      () => {
        c.moveTo(2, by - 4.6)
        c.quadraticCurveTo(7.4, by - 6 - (out ? 0 : 2), hx - 0.6, hy + 2.4)
        c.lineTo(hx + 2, hy + 1.2)
        c.quadraticCurveTo(7.4, by - 3, 4.4, by - 1.4)
      },
      WHITE,
      shade(WHITE_SH),
    )
    ell(c, hx, hy, 3.4, 3, WHITE, WHITE_SH)
    ell(c, hx - 0.6, hy - 2.4, 2.4, 1.1, '#f2d878')
    // bill, then the pouch below it (holding fish while the volley is on)
    const bl = out ? 10 : 12
    const bdy = out ? 3 : diving ? 1.8 : 0.9
    poly(c, [hx + 2.2, hy - 1, hx + bl, hy + bdy, hx + 2.4, hy + 1.2], BILL, BILL_SH)
    poly(c, [hx + bl - 1.6, hy + bdy - 0.4, hx + bl + 1.2, hy + bdy + 1.2, hx + bl - 2, hy + bdy + 0.6], '#c85a1a')
    const sw = toss ? 3.2 + Math.sin(t * 8) * 0.6 : 1.8
    blob(
      c,
      () => {
        c.moveTo(hx + 2.4, hy + 1.2)
        c.lineTo(hx + bl - 1.4, hy + bdy + 0.4)
        c.quadraticCurveTo(hx + bl * 0.6, hy + bdy + sw + 2.6, hx + 2.4, hy + 3)
      },
      POUCH,
      shade('#8a3a10'),
    )
    if (toss) {
      const k = b.state === 'attack' ? frac(t * 3) : 0
      for (let i = 0; i < 3; i++) {
        const fx = hx + 6 + (b.state === 'attack' ? (i + k) * 4.6 : i * 1.8)
        const fy = hy + bdy + 1.4 + (b.state === 'attack' ? -(i + k) * 2.6 + (i + k) * (i + k) * 0.7 : i * 0.3)
        ell(c, fx, fy, 2, 0.9, i % 2 ? '#a8c4d8' : '#d8e4ee', '#5a7890')
        poly(c, [fx - 1.8, fy, fx - 3.2, fy - 0.9, fx - 3.2, fy + 0.9], '#8aa8c0')
      }
    }
    eye(c, hx + 0.6, hy - 0.6, 1.6, mood, t, '#1e2430')
    dab(c, hx - 0.8, hy + 1.2, 1, 0.6, BLUSH)
    aura(c, mood, t, hx - 2.6, hy - 2.8, hx + 4.4, hy + 0.6)
  },
  // Altın Kaplumbağa: Hoàn Kiếm Gölü'nün efsanevi kaplumbağası; zeytin yeşili derili, kabuğu altın, altıgen pullu ve kenarı bakır.
  // dive'da havaya fırlar, kafa ve ayaklar kabuğa toplanır; volley'de kabuğunun üstünde üç pembe lotus tomurcuğu açılır, sweep'te
  // ön ayaklarını kaldırıp kabuğunu yere vurur ve iki yana göl dalgası gider. Yorulunca kafasını kabuğuna çeker, yalnız dizgin gözü
  // dışarıda kalır; kabuğunun sırtı basılacak yerdir
  hanoi: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const bud = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const slam = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const hit = slam && b.state === 'attack'
    const tuck = out || air
    const SKIN = out ? '#7e9a6a' : '#6e9a4e'
    const SKIN_L = out ? '#9ab486' : '#8cba68'
    const SKIN_SH = '#34522a'
    const GOLD = out ? '#c8a04e' : '#eabc3c'
    const GOLD_SH = '#9a6a16'
    const RIM = out ? '#a87a3a' : '#c88a26'
    const sink = hit ? 1.4 : 0
    // göl dalgası: sweep saldırısında iki yana giden mavi hilal
    if (hit) {
      const k = frac(t * 4)
      for (const d of [-1, 1]) {
        dab(c, d * (12 + k * 12), -1.4, 4 - k * 2, 1.4, 'rgba(120,200,220,0.7)')
        dab(c, d * (12 + k * 12) - d * 2, -0.6, 2.6 - k, 0.7, 'rgba(236,250,250,0.85)')
      }
    }
    c.save()
    c.translate(0, sink)
    // kuyruk
    poly(c, [-12.6, -3.4, -16.4, -2.2, -12.4, -1.2], SKIN, SKIN_SH)
    // bacaklar: kısa, kalın, ön ikisi sweep işaretinde kalkar
    for (const [lx, up] of [[-8.4, 0], [-3.6, 0], [4.6, 1], [9.2, 1]] as const) {
      const raise = slam && b.state === 'warn' && up ? 3.4 : 0
      const sh = tuck ? 0.55 : 1
      ell(c, lx, -2.2 - raise, 2.7 * sh + 0.4, 2.3 * sh + 0.3, SKIN, SKIN_SH)
      if (!tuck) for (const k of [-0.9, 0.2, 1.2]) dab(c, lx + 1.2 + k * 0.6, -0.5 - raise, 0.45, 0.4, '#e8e0c0')
    }
    // boyun ve baş: yorulunca ve havadayken kabuğa çekilir
    const hx = tuck ? 9.4 : 14.6
    const hy = tuck ? -9.6 : -12.4
    if (!tuck) {
      blob(
        c,
        () => {
          c.moveTo(7, -8)
          c.bezierCurveTo(10, -9, 11.6, -13, hx - 2.4, hy - 2.6)
          c.lineTo(hx + 0.4, hy + 3.4)
          c.bezierCurveTo(11, -5.6, 9, -4.6, 7, -4.4)
        },
        SKIN,
        shade(SKIN_SH),
      )
      for (const k of [0, 1, 2]) hair(c, [8.4 + k * 1.2, -7.4 - k * 0.8, 9 + k * 1.2, -6.4 - k * 0.8], 0.4, SKIN_SH)
    }
    // kabuk: kubbe, bakır kenar şeridi, altıgen pullar
    blob(c, () => c.ellipse(-1, -9, 12.6, 8.6, 0, Math.PI, Math.PI * 2), GOLD, shade(GOLD_SH))
    blob(c, () => c.ellipse(-1, -7.2, 13.2, 2.6, 0, 0, Math.PI * 2), RIM, shade('#6a4410'))
    // pullar: ortada altıgen, çevresinde dört pul ve çatlak çizgileri
    const hexp = (px: number, py: number, r: number) => {
      const pts: number[] = []
      for (let i = 0; i < 6; i++) pts.push(px + Math.cos((i * Math.PI) / 3) * r, py + Math.sin((i * Math.PI) / 3) * r * 0.78)
      pts.push(pts[0], pts[1])
      hair(c, pts, 0.55, GOLD_SH)
    }
    hexp(-1, -12.6, 3.6)
    hexp(-8.6, -9.6, 3.2)
    hexp(6.6, -9.6, 3.2)
    for (const [ax, ay, bx, by] of [[-3.8, -10.8, -6.4, -9.6], [2, -10.8, 4.4, -9.6], [-1, -9, -1, -7.6]] as const) hair(c, [ax, ay, bx, by], 0.5, GOLD_SH)
    dab(c, -5.4 * LIT, -15.4, 4.4, 1.5, 'rgba(255,246,200,0.7)')
    dab(c, 6.4 * LIT, -9.6, 2.8, 3.2, 'rgba(120,70,10,0.2)')
    if (!out) gloss(c, -1, -14.2, -4.4, -2.4, 2.6, 0.55)
    // lotus tomurcukları: volley işareti ve atışı boyunca kabuğun üstünde
    if (bud) {
      for (const [lx, lh] of [[-7, 4.6], [-1, 6.4], [5, 4.6]] as const) {
        const sw = Math.sin(t * 9 + lx) * 0.3
        hair(c, [lx, -16.6, lx + sw, -16.6 - lh * 0.7], 0.8, '#4e8a3e')
        poly(c, [lx - 2, -16.8 - lh * 0.7, lx + sw, -16.8 - lh * 1.5, lx + 2, -16.8 - lh * 0.7, lx + sw, -15.8 - lh * 0.6], '#f4a8c0', '#b44a70')
        dab(c, lx + sw - 0.4, -17.6 - lh * 1.1, 0.7, 1.2, 'rgba(255,240,246,0.75)')
      }
    }
    // baş: ön, dingin yüz; yorgunken kabuğun altından göz görünür
    ell(c, hx, hy, 4.4, 3.5, SKIN, SKIN_SH)
    ell(c, hx + 3.6, hy + 0.9, 2.2, 1.7, SKIN_L, SKIN_SH)
    dab(c, hx - 1.2 * LIT, hy - 2.2, 2, 0.8, 'rgba(236,252,200,0.6)')
    // üst çıkıntı ve alın damarı
    hair(c, [hx - 2.6, hy - 2.4, hx, hy - 3, hx + 2, hy - 2.2], 0.5, SKIN_SH)
    eye(c, hx + 1.4, hy - 0.8, 1.9, mood, t, '#1e2a1a')
    dab(c, hx + 0.2, hy + 1.6, 1.2, 0.7, BLUSH)
    dab(c, hx + 5.1, hy + 0.5, 0.4, 0.3, SKIN_SH)
    if (mad(mood) && !out) fine(() => ell(c, hx + 3.8, hy + 2.8, 1.8, 1, GOB))
    else mouth(c, hx + 3.2, hy + 2.5, 1.2, mood, t, '#1e2a1a')
    aura(c, mood, t, hx - 3, hy - 3.4, hx + 5.2, hy + 0.4)
    c.restore()
  },
  // Çini Simurg: Nakş-ı Cihan'ın kubbe çinilerinden doğan efsane kuş; gövdesi turkuaz, göğsünde lacivert-altın çini baklavaları, kanatları
  // lacivert ve altın tüy uçlu, kuyruğu altı gözlü yelpaze, tepesinde üç altın tüylü taç, gagası altın. dive'da kanatları geriye yatıp
  // gagasıyla aşağı süzülür; rain'de iki kanadı yukarı açar ve uçlarından turkuaz çini parçaları dökülür; volley'de kuyruk gözlerinden
  // üç tüyü savurur. Yorulunca tüyleri dökülür, solar, kanatları sarkar
  isfahan: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const rain = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const fling = b.move === 'volley' && (b.state === 'warn' || b.state === 'attack')
    const TQ = out ? '#6aa4ac' : '#22a8b8'
    const TQ_L = out ? '#9ac8cc' : '#6edce0'
    const TQ_SH = '#0e5a6a'
    const LP = out ? '#5a6a98' : '#2a4ea0'
    const LP_SH = '#162a62'
    const GD = out ? '#c8b070' : '#e8c25a'
    const GD_SH = '#8a6a1a'
    const wing = diving ? -0.7 : rain ? Math.sin(t * 16) * 0.12 + 0.5 : out ? -0.5 : Math.sin(t * 2.4) * 0.05
    // kuyruk: altı uzun tüy, uçlarında göz (altın daire, turkuaz, lacivert)
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + 0.12 + i * 0.2 - (out ? 0.2 : 0) + (diving ? -0.2 : 0)
      const len = 13.6 - Math.abs(i - 2.5) * 0.8 - (out ? 2.6 : 0)
      const sx = -5.2
      const sy = -8.4
      const ex = sx + Math.cos(a) * len
      const ey = sy + Math.sin(a) * len * 0.5 + 1 + i * 0.7
      const shot = fling && b.state === 'attack' && i % 2 === 0 && frac(t * 3 + i) < 0.5
      if (shot) continue
      blob(
        c,
        () => {
          c.moveTo(sx, sy - 0.8)
          c.quadraticCurveTo((sx + ex) / 2, (sy + ey) / 2 - 2.4, ex, ey - 0.6)
          c.lineTo(ex, ey + 0.8)
          c.quadraticCurveTo((sx + ex) / 2, (sy + ey) / 2 + 1.6, sx, sy + 0.8)
        },
        i % 2 ? LP : TQ,
        shade(i % 2 ? LP_SH : TQ_SH),
      )
      ell(c, ex, ey, 1.8, 1.5, GD, GD_SH)
      ell(c, ex, ey, 0.9, 0.8, i % 2 ? TQ_L : LP)
    }
    // bacaklar: ince altın, üç tırnak
    if (!air) {
      for (const lx of [-1.8, 2.4]) {
        hair(c, [lx, -4.6, lx - 0.2, -0.8], 1, GD_SH)
        hair(c, [lx - 0.2, -0.8, lx + 1.8, -0.4], 0.8, GD_SH)
        hair(c, [lx - 0.2, -0.8, lx - 1.8, -0.2], 0.8, GD_SH)
      }
    }
    // gövde: turkuaz yumurta, göğüste lacivert-altın çini baklavaları
    const by = air ? -12 : -10.4
    ell(c, 0, by, 8.2, 6.6, TQ, TQ_SH)
    ell(c, 2.6, by + 1.2, 4.8, 4.6, TQ_L)
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 3 - (r === 2 ? 1 : 0); k++) {
        const dx = 0.6 + k * 2.4 + (r % 2) * 1.2
        const dy = by - 1.2 + r * 2.2
        poly(c, [dx, dy - 1.1, dx + 1.1, dy, dx, dy + 1.1, dx - 1.1, dy], (r + k) % 2 ? LP : GD)
      }
    dab(c, -3.4 * LIT, by - 4, 3.6, 1.2, 'rgba(255,255,255,0.45)')
    // kanat: lacivert, üç sıra altın uçlu tüy; kanat yarım katlı yan, rain'de iki kanat yukarı
    const wingPaint = (d: number, near: boolean) => {
      const wa = wing + (near ? 0 : 0.2)
      for (let i = 0; i < 5; i++) {
        const a = -0.2 + wa * (1 + i * 0.1) + i * 0.3
        const len = 10.4 - i * 1
        const sx = -2.4 * d + 0.4
        const sy = by - 1.6
        const ex = sx + Math.cos(Math.PI - a * d * -1) * len * 0.0 - d * Math.sin(a) * len * 0.35 - 3 * d
        const ey = sy + (rain || diving ? -Math.abs(Math.sin(a)) * len * (diving ? -0.3 : 1) : Math.cos(a) * len * 0.9)
        blob(
          c,
          () => {
            c.moveTo(sx, sy)
            c.lineTo(ex - 1.2, ey)
            c.lineTo(ex + 1.2, ey + 0.4)
            c.lineTo(sx + 1.6, sy + 1.4)
          },
          i % 2 ? LP : '#3a64b8',
          shade(LP_SH),
        )
        dab(c, ex, ey, 1, 0.9, GD)
      }
    }
    if (rain || diving) {
      wingPaint(-1, false)
      wingPaint(1, true)
    } else {
      // dinlenirken kanatlar kapalı, gövdeye yatık
      blob(
        c,
        () => {
          c.moveTo(-1.4, by - 3.6)
          c.bezierCurveTo(-8, by - 3.4, -9.6, by + 2.6, -4.4, by + 5)
          c.bezierCurveTo(-3.2, by + 3.6, -1.6, by + 1, 0.6, by - 1)
        },
        LP,
        shade(LP_SH),
      )
      for (let i = 0; i < 4; i++) dab(c, -4.4 - i * 0.4, by + 0.4 + i * 1.1, 1.4, 0.7, GD)
    }
    // boyun ve baş
    const hx = diving ? 11 : 6.4
    const hy = diving ? by - 3 : by - 10.4
    blob(
      c,
      () => {
        c.moveTo(1, by - 4.6)
        c.quadraticCurveTo(7.4, by - 5, hx - 0.4, hy + 2.2)
        c.lineTo(hx + 2.2, hy + 1.2)
        c.quadraticCurveTo(7.2, by - 2.6, 4, by - 1.4)
      },
      TQ,
      shade(TQ_SH),
    )
    ell(c, hx, hy, 3.4, 3, TQ, TQ_SH)
    dab(c, hx - 1 * LIT, hy - 2, 1.6, 0.7, 'rgba(255,255,255,0.5)')
    // taç: üç altın tüy, ucunda lacivert damla
    for (const [dx, dy] of [[-1.8, -3.4], [0, -4.6], [1.8, -3.4]] as const) {
      hair(c, [hx + dx * 0.4, hy - 2.2, hx + dx, hy + dy - 1.6], 0.8, GD_SH)
      ell(c, hx + dx, hy + dy - 2, 0.8, 0.8, out ? '#d0bc80' : '#f4d46a', GD_SH)
    }
    // gaga: altın, kancalı
    poly(c, [hx + 2.4, hy - 1, hx + 6.8, hy + 0.8, hx + 3, hy + 1.6], GD, GD_SH)
    if (mad(mood) && !out) poly(c, [hx + 2.6, hy + 1.6, hx + 5.4, hy + 2.8, hx + 2.4, hy + 3], GD_SH)
    else poly(c, [hx + 2.6, hy + 1.4, hx + 5, hy + 1.6, hx + 2.4, hy + 2.6], GD, GD_SH)
    eye(c, hx + 0.8, hy - 0.6, 1.7, mood, t, '#162a62')
    dab(c, hx - 0.8, hy + 1.2, 1, 0.6, BLUSH)
    aura(c, mood, t, hx - 2.6, hy - 2.8, hx + 4.4, hy + 0.6)
    // çini parçaları: rain boyunca kanat uçlarından dökülür; yorgunken tüyler dökülür
    if (rain || out) {
      for (let i = 0; i < 6; i++) {
        const a = frac(t * 1.3 + i / 6)
        dab(c, (i - 2.5) * 4.6 + Math.sin(t * 3 + i) * 0.8, by - 10 + a * (out ? 14 : 18), 1, 1, i % 2 ? 'rgba(34,168,184,0.9)' : 'rgba(232,194,90,0.9)')
      }
    }
  },
  // Çöl Şahini: Dubai'nin çöl şahini; sırtı kumlu kahve, göğsü krem ve kahve kuşaklı, yanağında koyu "gözyaşı" çizgisi, sarı gaga
  // kökü ve sarı tırnaklar. dive'da kanatlarını geriye yatırıp gagasıyla aşağı süzülür, throw'da bir kanadını kaldırıp tüy savurur,
  // sweep'te iki kanadı yere doğru açıp çırpar ve iki yana kum dalgası gider. Yorulunca kanatları sarkar, kafası öne düşer
  dubai: (c, b, mood, t) => {
    const air = b.y < b.floor - b.h - 2
    const out = beat(mood)
    const diving = b.move === 'dive' && b.state === 'attack' && air
    const toss = b.move === 'throw' && (b.state === 'warn' || b.state === 'attack')
    const beatW = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const hit = b.move === 'sweep' && b.state === 'attack'
    const BR = out ? '#a89078' : '#8a6a46'
    const BR_L = out ? '#c4b098' : '#b08a5c'
    const BR_SH = '#4a3220'
    const CR = out ? '#e4dac4' : '#f6ead0'
    const YL = out ? '#d8c070' : '#f0c42e'
    const DK = '#3a2818'
    // kum dalgası: sweep saldırısında iki yana toz ve kum
    if (hit) {
      const k = frac(t * 3.5)
      for (const d of [-1, 1]) {
        for (let i = 0; i < 4; i++) dab(c, d * (10 + k * 14 + i * 2), -1.6 - i * 0.6, 2.6 - k, 1.2, 'rgba(232,200,140,0.7)')
      }
    }
    // kuyruk: kahve-krem kuşaklı uzun tüyler, geriye ve aşağıya
    const tl = diving ? 5 : 0
    for (let i = 0; i < 3; i++) {
      const ex = -9 - i * 1.4 - tl
      const ey = -6.6 + i * 1.6 + (diving ? -3 : 0)
      blob(
        c,
        () => {
          c.moveTo(-3.6, -9 + i * 0.6)
          c.lineTo(ex, ey - 1.2)
          c.lineTo(ex - 0.8, ey + 1.2)
          c.lineTo(-3.4, -7 + i * 0.6)
        },
        i % 2 ? BR_L : BR,
        shade(BR_SH),
      )
      dab(c, ex + 3, ey, 0.6, 1, CR)
      dab(c, ex + 6, ey - 0.4, 0.6, 1, CR)
    }
    // bacaklar: sarı, kalın, siyah-kahve tırnaklı
    if (!air) {
      for (const lx of [-1.4, 2.4]) {
        hair(c, [lx, -4.2, lx + 0.2, -0.8], 1.3, YL)
        hair(c, [lx + 0.2, -0.8, lx + 2.4, -0.2], 1, YL)
        hair(c, [lx + 0.2, -0.8, lx - 1.6, -0.2], 1, YL)
        dab(c, lx + 2.6, -0.2, 0.6, 0.5, DK)
      }
    }
    // gövde: dik duruş, kumlu sırt (sol), krem göğüs (sağ), göğüste kahve kuşaklar
    const by = air ? -12.4 : -10.6
    const lean = diving ? 0.5 : 0
    c.save()
    c.translate(0, by)
    c.rotate(lean)
    ell(c, 0, 0, 7.2, 8.4, BR, BR_SH)
    ell(c, 2.4, 0.8, 4.6, 6.8, CR, '#b89a6a')
    for (let i = 0; i < 5; i++) hair(c, [0.8 + (i % 2) * 0.4, -3 + i * 2.1, 4.6 - (i % 2) * 0.6, -3.4 + i * 2.1], 0.55, '#8a6a46')
    dab(c, -3.2 * LIT, -5.4, 2.6, 1.4, 'rgba(255,240,200,0.5)')
    c.restore()
    // kanatlar: yerde gövdeye yatık, throw'da öndeki yukarı kalkar, sweep'te iki yana açılır, dalışta geriye süpürür
    const spread = beatW ? 1 : 0
    const wingAt = (d: number) => {
      const sx = -2.2 * d
      const sy = by - 4
      let ex = -9 * d - 3
      let ey = by + 4
      if (diving) {
        ex = -12
        ey = by - 8
      } else if (spread) {
        ex = d * (13 + Math.sin(t * 20) * 2)
        ey = by + 1 + Math.sin(t * 20 + d) * 4
      } else if (toss && d > 0) {
        ex = 6
        ey = by - 15
      } else if (out) ey = by + 8
      blob(
        c,
        () => {
          c.moveTo(sx, sy)
          c.bezierCurveTo(sx + (ex - sx) * 0.4, sy - 4, ex - (ex - sx) * 0.2, ey - 3, ex, ey)
          c.lineTo(ex - d * 1, ey + 3)
          c.bezierCurveTo(ex - (ex - sx) * 0.3, ey + 4, sx + (ex - sx) * 0.4, sy + 6, sx + 1.4 * d, sy + 5)
        },
        d > 0 ? BR_L : BR,
        shade(BR_SH),
      )
      for (let i = 0; i < 3; i++) dab(c, sx + (ex - sx) * (0.45 + i * 0.18), sy + (ey - sy) * (0.45 + i * 0.18), 1.2, 0.6, CR)
      return [ex, ey] as const
    }
    wingAt(-1)
    const [tx, ty] = wingAt(1)
    // fırlatılan tüy: kaldırılan kanadın ucunda
    if (toss) poly(c, [tx, ty - 3, tx + 1, ty - 0.4, tx, ty + 1.6, tx - 1, ty - 0.4], '#f0e0c0', '#8a6a46')
    // baş: şahin profili
    const hx = diving ? 10.4 : 4.6
    const hy = diving ? by - 3.6 : by - 9.6 + (out ? 3 : 0)
    ell(c, hx, hy, 3.6, 3.3, BR_L, BR_SH)
    ell(c, hx + 1.2, hy + 1.2, 2.4, 1.8, CR)
    dab(c, hx - 1.2 * LIT, hy - 2, 1.8, 0.7, 'rgba(255,240,200,0.5)')
    // gözyaşı çizgisi
    hair(c, [hx + 1.4, hy + 0.4, hx + 1.2, hy + 3.6], 0.9, DK)
    // gaga: sarı kök (cere), kancalı koyu uç
    poly(c, [hx + 2.6, hy - 1.4, hx + 6.4, hy + 0.4, hx + 5.6, hy + 2, hx + 2.6, hy + 1.4], '#e8e0cc', '#8a8060')
    poly(c, [hx + 2.4, hy - 1.2, hx + 4, hy - 1.4, hx + 4, hy + 0.6, hx + 2.4, hy + 0.6], YL)
    if (mad(mood) && !out) fine(() => ell(c, hx + 4.2, hy + 2.4, 1.4, 0.8, GOB))
    eye(c, hx + 0.6, hy - 0.8, 1.8, mood, t, DK)
    hair(c, [hx - 1, hy - 2.4, hx + 2.6, hy - 2.2], 0.6, DK)
    aura(c, mood, t, hx - 2.4, hy - 2.6, hx + 5.4, hy + 0.8)
  },
  // Yarım Kalmış Dev (Floransa): Carrara mermerinden, yontulması yarım kalmış dev. Bir yanı cilalı beyaz, öbür yanı kaba kesilmiş blok (keski izleri,
  // omzunda saplı keski); yüzü yalnız yarı oyulmuş. Ayrı parçalar: bacak kütükleri, gövde, uzak kol, yakın kol, baş. swipe'ta yakın kol yukarı kalkar,
  // sonra yere süpürür; crush'ta iki kol yukarı kalkıp yere çakılır; öfkede çatlaklarından altın ışık sızar (teleport)
  floransa: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: string) => b.move === m && b.state === s
    const raiseOne = on('swipe', 'warn')
    const sweepOne = on('swipe', 'attack')
    const raiseTwo = on('crush', 'warn')
    const slamTwo = on('crush', 'attack')
    const fury = !!b.furious
    const MARBLE = out ? '#cfcac0' : '#ece8de'
    const MARBLE_SH = '#7e786c'
    const RAW = out ? '#b0a89a' : '#c6bdac'
    const RAW_SH = '#5e564a'
    const VEIN = '#8a929c'
    const GOLD = '#f0c448'
    // leg stumps: left finished, right still a rough block
    poly(c, [-9, -13, -2, -13, -1.4, 0, -9.6, 0], MARBLE, MARBLE_SH)
    poly(c, [1.4, -13, 9, -13, 9.6, 0, 0.8, 0], RAW, RAW_SH)
    hair(c, [3, -10, 6, -9, 4, -6], 0.4, RAW_SH)
    hair(c, [-7, -11, -6, -3], 0.35, VEIN)
    // far arm (behind the torso): hangs, or rises with the near one for the crush
    const farUp = raiseTwo || slamTwo
    const fax = farUp ? -10 : -11
    const fay = slamTwo ? -3 : farUp ? -33 : -9
    hair(c, [-6, -22, fax, (-22 + fay) / 2 - 1, fax, fay], 4.2, MARBLE)
    ell(c, fax, fay, 3.2, 3.2, MARBLE, MARBLE_SH)
    // torso: tapered block, polished chest on the left, raw on the right
    poly(c, [-9.6, -13, 9.8, -13, 11, -24, 6, -27, -6, -27, -11, -24], MARBLE, MARBLE_SH)
    poly(c, [1.5, -13, 9.8, -13, 11, -24, 6, -27, 1, -27], RAW, RAW_SH)
    dab(c, -6.2 * LIT, -21, 1.6, 4.4, 'rgba(255,255,255,0.55)')
    hair(c, [-8, -16, -4, -19, -5, -24], 0.45, VEIN)
    hair(c, [-3, -14, -1, -17, -2, -21], 0.35, VEIN)
    // chisel marks on the raw side, a chisel left in the shoulder
    for (let i = 0; i < 4; i++) hair(c, [3 + i * 1.8, -15 - i * 0.8, 4.4 + i * 1.8, -17.6 - i * 0.8], 0.4, RAW_SH)
    hair(c, [9, -25, 13, -30.5], 1.1, '#6a6a72')
    rect(c, 12.2, -32.2, 2.6, 1.6, '#8a5a30')
    // glowing cracks when furious
    if (fury && !out) {
      const g = 0.55 + 0.35 * Math.sin(t * 9)
      c.save()
      c.globalAlpha *= g
      hair(c, [-2, -26, -1, -20, -4, -15, -2, -13], 0.8, GOLD)
      hair(c, [6, -24, 4, -19, 7, -15], 0.7, GOLD)
      c.restore()
    }
    // head: left half polished with a carved eye, right half a raw block
    const hx = raiseOne ? 2 : sweepOne ? 4 : 1.6
    const hy = out ? -26 : -27.5
    poly(c, [hx - 5.4, hy + 3.6, hx - 5, hy - 3, hx - 2, hy - 5.4, hx + 3, hy - 5.4, hx + 5.6, hy - 3, hx + 5.8, hy + 3.6], MARBLE, MARBLE_SH)
    poly(c, [hx + 0.4, hy + 3.6, hx + 0.6, hy - 5.4, hx + 3, hy - 5.4, hx + 5.6, hy - 3, hx + 5.8, hy + 3.6], RAW, RAW_SH)
    // carved brow, nose and a laurel band on the polished half
    hair(c, [hx - 4.4, hy - 3.2, hx - 1, hy - 4.2], 0.5, VEIN)
    poly(c, [hx - 0.8, hy - 0.6, hx + 0.6, hy + 1.8, hx - 1.4, hy + 2], MARBLE_SH)
    eye(c, hx - 2.6, hy - 1, 1.5, mood, t, '#3a3a40')
    mouth(c, hx - 2.4, hy + 3, 1.1, mood, t, '#4a4a52')
    hair(c, [hx + 2, hy - 1.6, hx + 4.6, hy - 1.2], 0.4, RAW_SH)
    hair(c, [hx + 2.4, hy + 0.6, hx + 4.8, hy + 1], 0.4, RAW_SH)
    // near arm
    const sx = 8.5
    const sy = -23.5
    let ex = 11.5
    let ey = -7
    if (raiseOne) {
      ex = 13
      ey = -35
    } else if (sweepOne) {
      ex = 26
      ey = -4
    } else if (raiseTwo) {
      ex = 9
      ey = -34
    } else if (slamTwo) {
      ex = 12
      ey = -2
    }
    hair(c, [sx, sy, (sx + ex) / 2 + (sweepOne ? 0 : 2), (sy + ey) / 2 - (sweepOne ? 4 : 0), ex, ey], 4.6, RAW)
    hair(c, [sx - 0.4, sy - 0.8, (sx + ex) / 2 + (sweepOne ? 0 : 1.4), (sy + ey) / 2 - (sweepOne ? 4.4 : 0.6), ex - 0.4, ey - 1], 1.4, '#e8e0d0')
    ell(c, ex, ey, 3.6, 3.4, RAW, RAW_SH)
    aura(c, mood, t, hx - 3, hy - 4, hx + 4, hy + 2)
  },
  // Org Boğası (Salzburg): kale burcunun taş-ahşap boğası; sırtında çıkış borusu gibi dizili pirinç org boruları (buhar üfler), boynuzları kıvrık, burun halkası altın.
  // swipe'ta başını yana savurup boynuzla süpürür, lunge'da çömelir (arka yarısı yükselir) ve atılır; öfkede borulardan gümbürtü halkaları çıkar
  salzburg: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: string) => b.move === m && b.state === s
    const crouch = on('lunge', 'warn')
    const leap = on('lunge', 'attack')
    const hornUp = on('swipe', 'warn')
    const hornSwing = on('swipe', 'attack')
    const rumble = on('quake', 'warn') || on('quake', 'attack') || !!b.furious
    const HIDE = out ? '#7a6258' : '#5e4234'
    const HIDE_SH = '#2c1810'
    const BELLY = '#8a6a52'
    const BRASS = out ? '#c8b070' : '#e8b840'
    const BRASS_SH = '#7a5a14'
    const HORN = '#f0e6cc'
    const lowY = crouch ? 2.6 : 0
    const hy = (hornUp ? -17 : crouch ? -8.6 : leap ? -12 : -13.6) + (out ? 4 : 0)
    const hx = leap ? 19 : crouch ? 15 : 14.5
    // legs: four stout stubs (far pair first), hooves
    for (const lx of [-10.4, 6.4, -6.6, 10.6]) {
      const far = lx === -10.4 || lx === 6.4
      const top = -11 + lowY * (lx < 0 ? -0.6 : 0.8)
      poly(c, [lx - 2, top, lx + 2.2, top, lx + 1.8, -1.4, lx - 1.6, -1.4], far ? '#4a3226' : HIDE, HIDE_SH)
      poly(c, [lx - 2, -1.6, lx + 2, -1.6, lx + 2.6, 0, lx - 2.6, 0], '#20140e')
    }
    // tail
    hair(c, [-14, -15 + lowY, -17.6, -10 + lowY, -16, -6], 1.2, HIDE)
    ell(c, -16, -5.2, 1.5, 2.4, '#2c1810')
    // barrel body
    blob(
      c,
      () => {
        c.moveTo(-15, -11 + lowY * -0.4)
        c.quadraticCurveTo(-14, -21 - lowY * -0.4, -4, -21.4)
        c.quadraticCurveTo(6, -21.6, 11, -18)
        c.lineTo(13, -9)
        c.quadraticCurveTo(0, -6, -12, -7.4)
        c.closePath()
      },
      HIDE,
      shade(HIDE_SH),
    )
    ell(c, 1, -9.4, 9, 2.4, BELLY, HIDE_SH)
    dab(c, -4 * LIT, -18, 5, 1.2, 'rgba(255,220,180,0.32)')
    // organ pipes on the back: a fan of brass tubes in a wooden case
    rect(c, -11, -23.4, 16, 2.6, '#6a4a2a')
    for (let i = 0; i < 6; i++) {
      const ph = [7.4, 10.4, 13, 10, 8, 5.6][i]
      const px = -10 + i * 2.7
      rect(c, px, -23.4 - ph, 1.8, ph + 0.6, BRASS)
      rect(c, px, -23.4 - ph, 0.6, ph + 0.6, '#fff0a8')
      rect(c, px + 1.3, -23.4 - ph, 0.5, ph + 0.6, BRASS_SH)
      ell(c, px + 0.9, -23.6 - ph, 0.7, 0.35, '#3a2810')
      if (rumble && !out) {
        const k = frac(t * 1.7 + i * 0.37)
        c.save()
        c.globalAlpha *= (1 - k) * 0.7
        ell(c, px + 0.9, -26 - ph - k * 6, 1.1 + k * 1.6, 0.7 + k, '#f4f0e8')
        c.restore()
      }
    }
    // neck and head, low: horns curl forward and up
    poly(c, [8, -19, 13, -15, hx + 1, hy + 4.6, hx - 6, hy + 5], HIDE, HIDE_SH)
    ell(c, hx, hy, 5.4, 4.4, HIDE, HIDE_SH)
    ell(c, hx + 4.2, hy + 1.8, 3.4, 2.6, '#7a5a46', HIDE_SH)
    dab(c, hx + 5.6, hy + 1.4, 0.5, 0.6, '#1a0e08')
    // gold nose ring
    c.beginPath()
    c.arc(hx + 6.8, hy + 3.4, 1.4, 0, Math.PI * 2)
    c.strokeStyle = BRASS
    c.lineWidth = 0.6
    c.stroke()
    // horns: tilt up and back for the swipe tell, sweep across for the swipe
    const tilt = hornUp ? -0.7 : hornSwing ? 0.9 : 0
    for (const k of [0, 1]) {
      c.save()
      c.translate(hx - 1.4 + k * 1.8, hy - 3.2)
      c.rotate(tilt)
      const far = k === 0
      poly(c, [-1, 1, 1.2, 1, 3.4, -3, 7.2, -5, 6, -2.6, 3.4, 1.2], far ? '#c8bea6' : HORN, '#8a7a56')
      c.restore()
    }
    eye(c, hx + 2.2, hy - 0.6, 1.5, mood, t, '#2a1a10')
    ell(c, hx - 3, hy - 1.6, 1.6, 1, HIDE, HIDE_SH, -0.4)
    aura(c, mood, t, hx - 2, hy - 3, hx + 6, hy + 1)
  },
  // Fjord Krakeni (Bergen): limanın dibinden çıkan mürekkep-mavi kraken. Dev başı (mantosu) iskeleden yükselir, tüm kolları ayrı çizilir: iki arka kol, dört ön kol;
  // kol uçlarında Bryggen'in ıslak tahtaları. pull'da gövde şişer ve kollar içe toplanır, swipe'ta bir kol geriye gerilip yere süpürür, crush'ta öne çökerek
  // iskeleye çarpar; yorulunca kollar sarkar ve gözler kapanır
  bergen: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: string) => b.move === m && b.state === s
    const inhale = on('pull', 'warn') || on('pull', 'attack')
    const raiseArm = on('swipe', 'warn')
    const sweepArm = on('swipe', 'attack')
    const slam = on('crush', 'warn') || on('crush', 'attack')
    const SKIN = out ? '#6a7a98' : '#3e5a86'
    const SKIN_SH = '#14223e'
    const LIGHT = out ? '#8a98b4' : '#6a8ab8'
    const SUCK = '#e8d8c8'
    const PLANK = '#7a5a38'
    const droop = out ? 1 : 0
    const sway = (i: number, a: number) => Math.sin(t * 2.2 + i * 1.3) * a
    /** one arm: a tapering ribbon along `pts`, suckers on its inner side, a wet plank clamped at the tip */
    const arm = (pts: number[], w0: number, plank: boolean, fill: string) => {
      const n = pts.length / 2
      const left: number[] = []
      const right: number[] = []
      for (let i = 0; i < n; i++) {
        const x = pts[i * 2]
        const y = pts[i * 2 + 1]
        const px = pts[Math.max(0, i - 1) * 2]
        const py = pts[Math.max(0, i - 1) * 2 + 1]
        const nx = pts[Math.min(n - 1, i + 1) * 2]
        const ny = pts[Math.min(n - 1, i + 1) * 2 + 1]
        const dx = nx - px
        const dy = ny - py
        const len = Math.hypot(dx, dy) || 1
        const w = (w0 * (1 - (i / (n - 1)) * 0.85)) / 2
        left.push(x - (dy / len) * w, y + (dx / len) * w)
        right.push(x + (dy / len) * w, y - (dx / len) * w)
      }
      const outline: number[] = [...left]
      for (let i = n - 1; i >= 0; i--) outline.push(right[i * 2], right[i * 2 + 1])
      poly(c, outline, fill, SKIN_SH)
      for (let i = 1; i < n - 1; i += 1) dab(c, pts[i * 2] - 0.2, pts[i * 2 + 1] + 0.6, 0.5, 0.5, SUCK)
      if (plank) {
        const ex = pts[(n - 1) * 2]
        const ey = pts[(n - 1) * 2 + 1]
        poly(c, [ex - 3, ey - 1.2, ex + 3, ey - 1.6, ex + 3.2, ey + 1, ex - 2.8, ey + 1.4], PLANK, '#2a1a0e')
        hair(c, [ex - 2.4, ey - 0.2, ex + 2.6, ey - 0.4], 0.35, '#a8845a')
      }
    }
    // far arms (behind the mantle)
    arm([-4, -10, -9 + sway(0, 1), -7, -14 + sway(1, 1.4), -3, -16, -0.6], 4, false, '#2e4468')
    arm([4, -10, 9 + sway(2, 1), -8, 13 + sway(3, 1.4), -4, 15, -1], 4, false, '#2e4468')
    // near arms: one pair rest on the planks; the swipe arm rears back then sweeps flat along the floor
    const sw = raiseArm ? [-8, -9, -13, -17, -11, -26, -4, -29] : sweepArm ? [-6, -8, 4, -3, 15, -1.6, 27, -1] : [-7, -8, -12 + sway(4, 1), -5, -17 + sway(5, 1.6), -2, -20, -0.6]
    arm(sw, 5, true, SKIN)
    const a2 = inhale ? [-2, -7, 1, -4, 4, -2.4, 7, -1] : slam ? [7, -9, 14, -6, 20, -2, 24, -0.6] : [6, -8, 11 + sway(6, 1.2), -5 + droop, 16 + sway(7, 2), -2, 19, -0.8]
    arm(a2, 5, true, SKIN)
    arm([2, -7, 6 + sway(8, 1), -4 + droop * 1.4, 9, -1.8, 12, -0.4], 3.6, false, SKIN)
    // mantle: a tall bulb that swells for the pull and slumps forward in the slam
    const swell = inhale ? 1.12 : 1
    const lean = slam ? 3 : 0
    blob(
      c,
      () => {
        c.moveTo(-10 * swell, -7)
        c.bezierCurveTo(-12 * swell, -22, -4 + lean, -30, 2 + lean, -30)
        c.bezierCurveTo(10 * swell + lean, -29, 13 * swell, -18, 10 * swell, -7)
        c.quadraticCurveTo(0, -3, -10 * swell, -7)
        c.closePath()
      },
      SKIN,
      shade(SKIN_SH),
    )
    dab(c, -4 * LIT, -23, 2.2, 4.6, 'rgba(180,206,255,0.34)')
    for (const [mx, my, r] of [[-3, -17, 1.1], [3, -22, 0.9], [5, -15, 1], [-1, -26, 0.7]] as const) dab(c, mx, my, r, r * 0.8, LIGHT)
    // brow, big eyes under the mantle, beak between the arm bases
    poly(c, [-8, -11, 9, -11, 8, -8, -7, -8], LIGHT, SKIN_SH)
    for (const [ex, ey] of [[-3.4, -9.6], [3.4, -9.6]] as const) {
      ell(c, ex, ey, 2.4, 2.4, '#f4ecd8', '#6a5a40')
      eye(c, ex + GAZE * 0.4, ey, 1.6, mood, t, '#10182a')
    }
    poly(c, [-1.4, -6, 1.4, -6, 0, -3.8], '#2a1a22')
    aura(c, mood, t, -6, -29, 8, -22)
  },
  // Mahzen Fıçı Devi: Gaia mahzeninin en yaşlı meşe fıçısı, demir çemberleri ve yüzü belinde; dönen çıtalar silindir gibi okunur.
  // lunge'da çömelir (kollar yerde), crush'ta kollar havada kalkıp yere iner, charge'ta kolları sarıp çıtaları döndürerek yuvarlanır,
  // summon'da mantarı fırlar ve köpük taşar; yorulunca çemberi gevşeyip kayar, çıtalar aralanır, musluktan şarap damlar
  porto: (c, b, mood, t) => {
    const out = beat(mood)
    const warn = b.state === 'warn'
    const atk = b.state === 'attack'
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const rearUp = on('crush', 'warn')
    const slam = on('crush', 'attack')
    const crouch = on('lunge', 'warn')
    const leap = on('lunge', 'attack')
    const rolling = on('charge', 'attack')
    const call = b.move === 'summon' && (warn || atk)
    const fury = !!b.furious
    const OAK = out ? '#a8764a' : '#b8803e'
    const OAK_D = '#6e4018'
    const SEAM = '#4a2a0c'
    const IRON = out ? '#5a5c68' : '#3e414c'
    const IRON_L = '#8a8e9c'
    const WINE = '#8a1a34'
    /** barrel half-width at height y (-3 is the foot ring, -27 the lid): a smooth belly */
    const halfW = (y: number) => 9.4 + 3.6 * Math.sin((Math.PI * (-3 - y)) / 24)
    const spin = rolling ? b.x * 0.16 : 0
    const sag = out ? 3 : 0
    // arms: stave-and-iron limbs; the pose follows the move
    const arm = (d: number) => {
      let sx = d * 11.6
      let sy = -19
      let hx = d * 16
      let hy = -10.5
      if (rearUp) (hx = d * 11), (hy = -34 - Math.sin(t * 14) * 0.5)
      else if (slam) (hx = d * 17), (hy = -2.4)
      else if (crouch) (hx = d * 12.4), (hy = -2.6), (sy = -15)
      else if (leap) (hx = d * 13 + 4), (hy = -24), (sy = -21)
      else if (rolling) (hx = d * 9.4), (hy = -12.4)
      else if (call) (hx = d * 18), (hy = -22 - Math.sin(t * 9 + d) * 1.2)
      else if (out) (hx = d * 14), (hy = -4.6)
      const midx = (sx + hx) / 2 + d * 1.8
      const midy = (sy + hy) / 2 + 1.4
      hair(c, [sx, sy, midx, midy, hx, hy], 4.8, OAK_D)
      hair(c, [sx, sy, midx, midy, hx, hy], 3.2, OAK)
      hair(c, [sx - LIT * 0.5, sy - 0.6, midx - LIT * 0.5, midy - 0.6, hx - LIT * 0.5, hy - 0.6], 0.7, 'rgba(255,226,170,0.5)')
      // iron fist ring and the fist itself
      ell(c, hx, hy, 3.1, 2.8, IRON, '#262830')
      dab(c, hx - 1 * LIT, hy - 1, 1.2, 0.8, 'rgba(255,255,255,0.55)')
      for (const k of [-0.9, 0.9]) hair(c, [hx + k, hy - 1.2, hx + k, hy + 1.2], 0.4, '#262830')
    }
    // feet: two oak clogs (tucked in the leap)
    const lift = leap ? 3.4 : 0
    for (const d of [-1, 1]) {
      ell(c, d * (crouch ? 8 : 6.2), -1.6 - lift, 4.2, 2, '#7a4a1c', '#3a1e08')
      dab(c, d * (crouch ? 8 : 6.2) - 1.2 * LIT, -2.4 - lift, 1.6, 0.6, 'rgba(255,214,150,0.55)')
      hair(c, [d * (crouch ? 8 : 6.2) - 3, -1.2 - lift, d * (crouch ? 8 : 6.2) + 3, -1.2 - lift], 0.5, IRON)
    }
    if (out) fine(() => ell(c, 0, -0.5, 14.4, 1.5, 'rgba(150,26,56,0.6)'))
    arm(-1)
    c.save()
    c.translate(0, sag * 0.25)
    // body: the barrel
    const barrel = () => {
      c.moveTo(-9.6, -3)
      c.bezierCurveTo(-14.4, -10, -14.4, -20, -9.6, -27)
      c.lineTo(9.6, -27)
      c.bezierCurveTo(14.4, -20, 14.4, -10, 9.6, -3)
      c.lineTo(-9.6, -3)
    }
    blob(c, barrel, OAK, shade(OAK_D))
    // stave seams: ten staves around the cylinder, foreshortened toward the sides, turning with `spin`
    c.save()
    c.beginPath()
    barrel()
    c.closePath()
    c.clip()
    for (let k = 0; k < 10; k++) {
      const th = k * 0.628 - 1.4 + spin
      const cs = Math.cos(th)
      const wrapped = Math.cos(th)
      if (wrapped <= 0.04) continue
      const sn = Math.sin(th)
      const pts: number[] = []
      for (let i = 0; i <= 6; i++) {
        const y = -27 + (i / 6) * 24
        pts.push(sn * halfW(y), y)
      }
      const gap = out ? 0.9 + Math.sin(t * 5 + k) * 0.15 : fury ? 0.7 : 0.45
      hair(c, pts, gap, fury && !out ? `rgba(255,150,60,${(0.55 + 0.35 * Math.sin(t * 7 + k)).toFixed(2)})` : SEAM)
      if (cs > 0.5 && sn < 0.2) {
        const lp = pts.map((v, i) => (i % 2 === 0 ? v - 0.9 * LIT : v))
        hair(c, lp, 0.6, 'rgba(255,226,170,0.4)')
      }
    }
    // wood grain flecks
    for (let i = 0; i < 9; i++) dab(c, -8 + ((i * 5.3) % 16), -24 + ((i * 7.7) % 20), 0.8, 0.22, 'rgba(70,36,10,0.35)')
    c.restore()
    // iron hoops: foot ring, belt and neck; when tired the neck hoop slips down loose
    const hoop = (y: number, tilt = 0, drop = 0) => {
      c.save()
      c.translate(0, drop)
      c.rotate(tilt)
      const w = halfW(y) + 0.9
      poly(c, [-w, y - 1.3, -w * 0.5, y - 0.2, 0, y + 0.3, w * 0.5, y - 0.2, w, y - 1.3, w, y + 1, w * 0.5, y + 2, 0, y + 2.5, -w * 0.5, y + 2, -w, y + 1], IRON, '#262830')
      hair(c, [-w + 0.6, y - 0.9, -w * 0.4, y + 0.1, 0.2, y + 0.5], 0.5, IRON_L)
      for (const rx of [-w * 0.6, 0, w * 0.6]) dab(c, rx, y + 0.6, 0.45, 0.45, IRON_L)
      c.restore()
    }
    hoop(-4.6)
    hoop(-9.6)
    hoop(-25.4, out ? 0.12 : 0, out ? 6.4 : rearUp ? -0.4 : 0)
    // lid: oak planks, a bung hole with its cork
    const lid = () => c.ellipse(0, -27, 9.8, 2.7, 0, 0, Math.PI * 2)
    blob(c, lid, '#c8904a', shade('#7a4a1c'))
    hair(c, [-6, -28.4, 5, -25.8], 0.4, SEAM)
    hair(c, [-3, -29, 8, -26.6], 0.4, SEAM)
    const popped = call
    ell(c, 4.4, -27.2, 1.6, 0.8, '#2a1408')
    if (popped) {
      const rise = atk ? 5 + Math.abs(Math.sin(t * 12)) * 1.6 : 2 + Math.sin(t * 20) * 0.5
      ell(c, 4.4, -29 - rise, 1.5, 1.1, '#e8c890', '#8a6a3a')
      for (let i = 0; i < 4; i++) {
        const a = frac(t * 1.8 + i / 4)
        dab(c, 4.4 + Math.sin(i * 2.4) * 2.4 * a, -28 - a * 7, 1.3 - a * 0.7, 1.1 - a * 0.5, i % 2 ? 'rgba(255,248,236,0.9)' : 'rgba(168,40,70,0.85)')
      }
    } else ell(c, 4.4, -27.6, 1.5, 0.9, '#e8c890', '#8a6a3a')
    // face on the belly: plank brows, a knothole nose, a gap-toothed mouth
    const fy = -17.4
    const bw = mad(mood) ? 1 : 0
    for (const d of [-1, 1]) {
      poly(c, [d * 1.2, fy - 3.4 - bw * 0.2, d * 6, fy - 4.6 + bw * 1.6 * (d > 0 ? 1 : 1) * 0 - bw * 0.2, d * 6.2, fy - 3.2, d * 1.2, fy - 2.4 + bw * 1.3], '#3a1e08')
    }
    eye(c, -3.6, fy, 2.1, mood, t, '#2a1408')
    eye(c, 3.6, fy, 2.1, mood, t, '#2a1408')
    ell(c, 0, fy + 1.6, 1.2, 1, OAK_D, '#3a1e08')
    dab(c, 0.2, fy + 1.4, 0.5, 0.4, 'rgba(0,0,0,0.5)')
    mouth(c, 0, fy + 5.4, 3, mood, t, '#2a1408')
    dab(c, -6.4, fy + 3.6, 1.2, 0.7, BLUSH)
    dab(c, 6.4, fy + 3.6, 1.2, 0.7, BLUSH)
    // brass tap below the mouth; leaks wine when tired
    poly(c, [-1.2, -9.2, 1.2, -9.2, 1.2, -7.6, -1.2, -7.6], '#c8a040', '#6a4c10')
    poly(c, [-0.6, -7.6, 3.4, -7.6, 3.4, -6.4, -0.6, -6.4], '#d8b050', '#6a4c10')
    hair(c, [-0.2, -9.8, -0.2, -8.6], 0.8, '#8a6a20')
    if (out) {
      for (let i = 0; i < 3; i++) {
        const a = frac(t * 1.3 + i / 3)
        dab(c, 3 - i * 0.3, -6 + a * 5.6, 0.7, 0.9 + a * 0.4, `rgba(${WINE === '#8a1a34' ? '150,26,56' : '150,26,56'},${(0.9 - a * 0.5).toFixed(2)})`)
      }
      for (const k of [-6, 5.4]) {
        const a = frac(t * 0.9 + k)
        dab(c, k, -18 + a * 14, 0.6, 1.2, 'rgba(150,26,56,0.7)')
      }
    }
    aura(c, mood, t, 9, -21, 5, -29.4, -5)
    c.restore()
    arm(1)
    // fury: wine froth boils over the lid
    if (fury && !out) for (let i = 0; i < 3; i++) dab(c, -4 + i * 4.2 + Math.sin(t * 6 + i) * 0.8, -28.6 - Math.abs(Math.sin(t * 5 + i * 1.7)) * 1.4, 1.7, 1, 'rgba(255,244,230,0.85)')
  },
  // Plata Balinası: Rambla dalgakıranına çıkmış dev sağ balina; koyu mavi-gri sırt, açık karın, başında krem nasırlar, kıvrık uzun ağız.
  // swipe'ta kuyruğu sırtının üstüne kalkıp önde yere süpürür, pull'da çenesi açılıp balen taraklar görünür, yorulunca kuyruk yere serilir
  // ve burnundan su fışkırır; sakinken kuyruk dikilmiş, yüzgeci sallanır
  montevideo: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const raise = on('swipe', 'warn')
    const sweep = on('swipe', 'attack')
    const inhale = on('pull', 'warn')
    const gape = on('pull', 'attack')
    const fury = !!b.furious
    const SKIN = out ? '#58667c' : '#4a5870'
    const SKIN_D = '#26324a'
    const BELLY = out ? '#c0c8d0' : '#d4dae0'
    const CALL = '#efe4c8'
    const INNER = '#3a1424'
    const open = gape ? 1 : inhale ? 0.45 : 0
    // tail: a tapering stalk of discs from the root to the tip, then the flukes across the tip
    const rx0 = -11
    const ry0 = -9.4
    let tx = -16.4
    let ty = -15.4
    let dirX = 0
    let dirY = -1
    if (raise) (tx = -3 + Math.sin(t * 16) * 0.4), (ty = -29), (dirX = 1), (dirY = -0.1)
    else if (sweep) (tx = 21), (ty = -3.4), (dirX = 1), (dirY = 0.2)
    else if (out) (tx = -19), (ty = -3.6), (dirX = -1), (dirY = 0.1)
    else (tx = -16.4 + Math.sin(t * 1.6) * 0.8), (ty = -15.4)
    const cx1 = raise ? rx0 - 9 : sweep ? rx0 - 3 : out ? rx0 - 5 : rx0 - 4
    const cy1 = raise ? ry0 - 14 : sweep ? -26 : out ? ry0 + 1 : ry0 - 2
    const N = 9
    for (let i = 0; i <= N; i++) {
      const u = i / N
      const x = (1 - u) * (1 - u) * rx0 + 2 * u * (1 - u) * cx1 + u * u * tx
      const y = (1 - u) * (1 - u) * ry0 + 2 * u * (1 - u) * cy1 + u * u * ty
      ell(c, x, y, 3.4 - u * 1.9, 3.1 - u * 1.8, SKIN, SKIN_D)
    }
    {
      // flukes: two lobes across the tail direction, a notch in the middle
      const ang = Math.atan2(dirY, dirX)
      c.save()
      c.translate(tx, ty)
      c.rotate(ang + Math.PI / 2)
      poly(c, [0, 0.4, -4.6, -1.4, -8.4, 0.6, -6, 2, -2.2, 1.6, 0, 2.6, 2.2, 1.6, 6, 2, 8.4, 0.6, 4.6, -1.4], SKIN, SKIN_D)
      hair(c, [0, 0.4, 0, 2.4], 0.5, SKIN_D)
      dab(c, -4, 0, 2.2, 0.5, 'rgba(255,255,255,0.18)')
      c.restore()
    }
    if (sweep) {
      // motion arc along the floor
      for (let i = 0; i < 3; i++) hair(c, [4 + i * 4, -8 + i * 0.5, 14 + i * 2, -5 + i * 0.4, 22, -3 + i * 0.6], 0.6 - i * 0.12, `rgba(255,255,255,${(0.55 - i * 0.14).toFixed(2)})`)
    }
    // far flipper (behind the body)
    poly(c, [1, -5, 5.6, -5.6, 7.6, -1.2, 3.6, -1.4], '#34425c', '#1e2a40')
    // body
    const bodyPath = () => {
      c.moveTo(-12, -11.6)
      c.bezierCurveTo(-10, -18.4, -3, -19.6, 3, -19)
      c.bezierCurveTo(9, -18.8, 13.6, -17, 15.6, -12)
      c.bezierCurveTo(17.6, -8, 17.8, -4.4, 16, -2.6)
      c.bezierCurveTo(10, -0.6, 0, -0.8, -6, -2)
      c.bezierCurveTo(-10, -3.4, -13, -6.6, -12, -11.6)
    }
    blob(c, bodyPath, SKIN, shade(SKIN_D))
    c.save()
    c.beginPath()
    bodyPath()
    c.closePath()
    c.clip()
    // pale belly and throat, a skin-fold line, scars and barnacle dots
    ell(c, 2, -0.6, 14, 4.6, BELLY)
    ell(c, 3, -3.2, 10, 1.1, 'rgba(120,134,150,0.3)')
    for (let i = 0; i < 5; i++) hair(c, [-3 + i * 3.6, -2.2, -2.6 + i * 3.6, -0.4], 0.35, 'rgba(100,112,130,0.5)')
    for (const [sx, sy, sl] of [[-4, -14, 4.4], [-1, -12.4, 3.2], [5, -15.4, 3.6]] as const) hair(c, [sx, sy, sx + sl, sy + 0.6], 0.5, 'rgba(210,220,232,0.45)')
    dab(c, -4.6 * LIT, -17, 6, 1.6, 'rgba(255,255,255,0.2)')
    c.restore()
    // callosities: the cream bumps on the head and above the lip
    for (const [kx, ky, kr] of [[13.4, -12.6, 1.5], [15.2, -9.6, 1.3], [11.4, -14.8, 1.3], [9.6, -8.2, 1.1], [14, -15, 1.1]] as const) {
      ell(c, kx, ky, kr, kr * 0.8, CALL, '#a89868')
      dab(c, kx - 0.4, ky - 0.4, kr * 0.4, kr * 0.3, 'rgba(255,255,255,0.7)')
    }
    // mouth: a long bowed lip line; open for pull with baleen combs and a tongue
    if (open > 0.05) {
      const jaw = open * 4.8
      const gap = [17.8, -7.6, 8, -8.6, 9, -2.2 + jaw * 0.4, 17.4, -2.6 + jaw]
      poly(c, gap, INNER)
      ell(c, 13, -3.4 + jaw * 0.4, 4.6, 1.2 + open * 0.8, '#e07a8a')
      for (let i = 0; i < 7; i++) hair(c, [9.6 + i * 1.1, -8.4, 9.8 + i * 1.1, -8.4 + (3 + open * 2.6)], 0.5, i % 2 ? '#d8cca4' : '#b8aa7c')
      // lower jaw drops
      poly(c, [8, -2.2 + jaw * 0.4, 17.4, -2.6 + jaw, 17.2, -1.4 + jaw, 9, -0.8 + jaw * 0.4], SKIN, SKIN_D)
    } else {
      hair(c, [17.2, -6.4, 14, -7.6, 10.4, -8.8, 7.6, -7, 6.2, -4.6], 0.7, SKIN_D)
    }
    // eye above the mouth corner, a heavy brow ridge
    const mad_ = mad(mood)
    ell(c, 7.6, -9.4, 2.4, 1, 'rgba(38,50,74,0.55)')
    eye(c, 7.8, -8.6, 1.6, mood, t, '#10182a')
    if (mad_) hair(c, [5.4, -10.8, 10, -9.4], 0.8, '#10182a')
    // near flipper: a broad paddle that sways
    const sw = Math.sin(t * 1.8) * 0.5 + (out ? 1 : 0)
    poly(c, [1.6, -5.6, 7.2, -5, 9.6 + sw, -0.4, 5 + sw, -0.2, 2.6, -1.8], '#3e4e68', '#1e2a40')
    dab(c, 4, -4.6, 1.8, 0.5, 'rgba(255,255,255,0.2)')
    // blowhole: two slits on the crown; a water spout when tired or in fury
    hair(c, [4.6, -19.2, 6.2, -19.8], 0.6, SKIN_D)
    hair(c, [5.8, -18.8, 7.4, -19.4], 0.6, SKIN_D)
    if (out || fury || raise) {
      const n = out ? 6 : 3
      for (let i = 0; i < n; i++) {
        const a = frac(t * 1.5 + i / n)
        const sp = (i - n / 2) * 0.9
        dab(c, 6 + sp * a * 2.4, -20 - Math.sin(a * Math.PI) * (out ? 11 : 7), 1.1 - a * 0.4, 1.3 - a * 0.5, `rgba(214,238,250,${(0.9 - a * 0.5).toFixed(2)})`)
      }
    }
    aura(c, mood, t, 6, -13, 16.6, -9.8)
    if (out) fine(() => ell(c, 0, -0.5, 16, 1.4, 'rgba(150,200,225,0.55)'))
  },
  // Oyma Alebrije: San Martín Tilcajete atölyesinden inmiş turuncu kopal oyması; uzun çizgili kuyruk, noktalı boyalı kanatlar, boynuz.
  // lunge'da çömelir (gövde alçalır, bacaklar kıvrılır) ve havada gerilir, swipe'ta kuyruk sırtının üstüne kalkıp önde yere süpürür,
  // dive'da kanatlar yukarı açılır; yorulunca kanatlar sarkar, boyalı noktalar sönükleşir, dil çıkar
  oaxaca: (c, b, mood, t) => {
    const out = beat(mood)
    const warn = b.state === 'warn'
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const crouch = on('lunge', 'warn')
    const leap = on('lunge', 'attack')
    const raise = on('swipe', 'warn')
    const sweep = on('swipe', 'attack')
    const wingsUp = on('dive', 'warn') || on('dive', 'attack')
    const call = b.move === 'summon' && (warn || b.state === 'attack')
    const fury = !!b.furious
    const BODY = out ? '#c8742e' : '#e8803a'
    const BODY_D = '#7a3a10'
    const BELLY = '#f6e2b0'
    const DOTS = ['#d8467e', '#f4c030', '#38a89a', '#7a4ac0', '#f4f0e0']
    const sag = out ? 2.4 : crouch ? 3.4 : 0
    const air = leap ? 4.4 : 0
    const hy = -12 + sag - air
    // tail: painted stalk from the rump, a diamond tip
    const rx0 = -10
    const ry0 = hy + 1
    let tx = -19
    let ty = hy + 7
    let cx1 = -17
    let cy1 = hy - 2
    if (raise) (tx = -2 + Math.sin(t * 16) * 0.4), (ty = -33), (cx1 = -17), (cy1 = -22)
    else if (sweep) (tx = 22), (ty = -3), (cx1 = -4), (cy1 = -24)
    else if (out) (tx = -20), (ty = -3), (cx1 = -15), (cy1 = hy + 3)
    else (tx = -19 + Math.sin(t * 2.2) * 1.2), (ty = hy + 7 + Math.sin(t * 1.7) * 1.4), (cx1 = -17), (cy1 = hy - 3)
    const N = 18
    let px = rx0
    let py = ry0
    for (let i = 0; i <= N; i++) {
      const u = i / N
      const x = (1 - u) * (1 - u) * rx0 + 2 * u * (1 - u) * cx1 + u * u * tx
      const y = (1 - u) * (1 - u) * ry0 + 2 * u * (1 - u) * cy1 + u * u * ty
      ell(c, x, y, 2.6 - u * 1.5, 2.4 - u * 1.4, i % 4 === 0 ? '#d8467e' : BODY, BODY_D)
      if (i % 3 === 1) dab(c, x, y, 0.5, 0.5, DOTS[i % DOTS.length])
      px = x
      py = y
    }
    poly(c, [px - 2.6, py, px, py - 3.6, px + 2.6, py, px, py + 3.6], '#38a89a', '#1c5a50')
    dab(c, px, py, 0.9, 0.9, '#f4c030')
    if (sweep) for (let i = 0; i < 3; i++) hair(c, [2 + i * 5, -9 + i * 0.6, 12 + i * 3, -6 + i * 0.5, 22, -3 + i * 0.5], 0.6 - i * 0.12, `rgba(255,236,190,${(0.55 - i * 0.14).toFixed(2)})`)
    // far legs
    const leg = (lx: number, back: boolean, far: boolean) => {
      const col = far ? '#a8501c' : BODY
      const bend = crouch ? 2.6 : leap ? (back ? -3.4 : 3.8) : 0
      const top = hy + 3
      const kx = lx + (back ? -1.6 : 1.6) + bend * 0.5
      const fx = lx + bend + (out ? (back ? -1.4 : 1.4) : 0)
      const fy = leap ? -2.2 : -0.9
      hair(c, [lx, top, kx, (top + fy) / 2 + 0.6, fx, fy], 4.2, BODY_D)
      hair(c, [lx, top, kx, (top + fy) / 2 + 0.6, fx, fy], 2.8, col)
      ell(c, fx + 0.8, fy + 0.2, 2.2, 1.1, far ? '#8a3c14' : '#a8501c', BODY_D)
      if (!far) dab(c, lx - LIT * 0.6, top + 1.2, 0.7, 1.8, 'rgba(255,226,170,0.45)')
    }
    leg(-7, true, true)
    leg(5, false, true)
    // wings (behind the body): folded along the back, spread up for the dive, drooping when tired
    const wing = (side: number) => {
      const up = wingsUp || call ? 1 : 0
      const flap = wingsUp ? Math.sin(t * 15) * 0.18 : fury ? Math.sin(t * 3) * 0.1 : 0
      const drop = out ? 1 : 0
      const bx = -2 + side * 3
      const by = hy - 4
      c.save()
      c.translate(bx, by)
      c.rotate((up ? -1.15 - side * 0.35 : drop ? 1.1 : -0.35 - side * 0.12) + flap)
      const f = side ? 0.82 : 1
      poly(c, [0, 0, 5 * f, -2.4 * f, 14 * f, -3.2 * f, 15 * f, 1 * f, 11 * f, 3.4 * f, 4 * f, 3.2 * f], side ? '#6a3aa8' : '#7a4ac0', '#2e1658')
      poly(c, [3 * f, 0.2, 7 * f, -1.6 * f, 13 * f, -2.2 * f, 13.6 * f, 0.4 * f, 9 * f, 2 * f, 3.6 * f, 1.8 * f], side ? '#2e8a82' : '#38a89a', '#1c5a50')
      for (let k = 0; k < 4; k++) dab(c, (4 + k * 2.6) * f, (-0.2 + (k % 2) * 0.6) * f, 0.6, 0.6, out ? 'rgba(244,240,224,0.5)' : DOTS[(k + 3 * side) % DOTS.length])
      for (let k = 0; k < 3; k++) hair(c, [(2 + k * 3.4) * f, 0, (6 + k * 3.2) * f, -1.6 * f], 0.4, 'rgba(40,16,70,0.5)')
      c.restore()
    }
    wing(1)
    // body: a carved barrel of copal, pale belly, painted dots and stripes
    const bodyPath = () => {
      c.moveTo(-11, hy + 1)
      c.bezierCurveTo(-11, hy - 8, -4, hy - 8.4, 3, hy - 8)
      c.bezierCurveTo(9, hy - 7.6, 12, hy - 4, 11, hy + 1)
      c.bezierCurveTo(10, hy + 6, 4, hy + 7, -2, hy + 7)
      c.bezierCurveTo(-8, hy + 7, -11, hy + 5, -11, hy + 1)
    }
    blob(c, bodyPath, BODY, shade(BODY_D))
    c.save()
    c.beginPath()
    bodyPath()
    c.closePath()
    c.clip()
    ell(c, 1, hy + 6, 11, 3.2, BELLY)
    for (let k = 0; k < 5; k++) hair(c, [-8 + k * 4.2, hy - 7.4, -6.4 + k * 4.2, hy + 0.4], 0.8, k % 2 ? '#d8467e' : '#38a89a')
    for (let k = 0; k < 9; k++) {
      const dx = -8.4 + (k % 5) * 4.2 + (k > 4 ? 2 : 0)
      const dy = hy - 3 + Math.floor(k / 5) * 4.4
      dab(c, dx, dy, 0.95, 0.95, out ? 'rgba(244,240,224,0.5)' : DOTS[k % DOTS.length])
      dab(c, dx, dy, 0.4, 0.4, 'rgba(60,20,10,0.5)')
    }
    dab(c, -5 * LIT, hy - 6.6, 5, 1.3, 'rgba(255,240,200,0.4)')
    c.restore()
    wing(0)
    leg(-5, true, false)
    leg(7, false, false)
    // head: a long carved snout, a horn crest, ears, a painted cheek
    const hx = 11 + (leap ? 3 : 0)
    const ho = out ? 4.6 : crouch ? 2 : call ? -4 : 0
    const hyy = hy - 5 + ho * 0.5 + (call ? -2 : 0)
    ell(c, hx, hyy, 5.8, 4.6, BODY, BODY_D)
    poly(c, [hx + 3.6, hyy - 1.6, hx + 11, hyy - 0.2, hx + 11.4, hyy + 2.4, hx + 3.6, hyy + 3.8], BODY, BODY_D)
    const jaw = on('dive', 'warn') || call || leap ? 2.6 : out ? 0 : 0.4
    poly(c, [hx + 3, hyy + 3.2, hx + 11, hyy + 2.6 + jaw, hx + 10, hyy + 4.6 + jaw, hx + 3.4, hyy + 5], '#c8602a', BODY_D)
    if (jaw > 1) poly(c, [hx + 4.4, hyy + 3.4, hx + 10.6, hyy + 2.8, hx + 10.2, hyy + 3 + jaw, hx + 4.6, hyy + 4.4], '#5a1428')
    ell(c, hx + 11.4, hyy + 0.6, 1.2, 1, '#2a1408')
    if (out) poly(c, [hx + 7, hyy + 4.6 + jaw, hx + 9, hyy + 4.6 + jaw, hx + 8.6, hyy + 9, hx + 7.4, hyy + 9], '#e0607a', '#7a1a30')
    // horn crest and ears
    poly(c, [hx - 3.6, hyy - 3, hx - 2.4, hyy - 9.4, hx - 0.8, hyy - 3.6], '#f4c030', '#7a5a10')
    poly(c, [hx - 0.4, hyy - 4, hx + 1.4, hyy - 10.6, hx + 2.8, hyy - 4], '#d8467e', '#6a1030')
    poly(c, [hx + 2.4, hyy - 3.6, hx + 5, hyy - 9, hx + 5.8, hyy - 2.6], '#38a89a', '#1c5a50')
    // painted cheek swirl and brow band
    ell(c, hx + 0.8, hyy + 1.6, 1.6, 1.2, '#d8467e')
    dab(c, hx + 0.8, hyy + 1.6, 0.6, 0.5, '#f4f0e0')
    hair(c, [hx - 3.4, hyy - 1.2, hx + 5.4, hyy - 2.2], 0.7, '#7a4ac0')
    eye(c, hx + 3.4, hyy - 0.6, 1.9, mood, t, '#2a1408')
    dab(c, hx - 2.4 * LIT, hyy - 2.8, 1.8, 0.6, 'rgba(255,240,200,0.5)')
    if (fury && !out) for (let i = 0; i < 3; i++) dab(c, hx - 3 + i * 3.2, hyy - 6 - Math.abs(Math.sin(t * 6 + i)) * 1.6, 0.8, 0.8, `rgba(255,${150 + i * 30},60,0.85)`)
    aura(c, mood, t, hx - 2, hyy - 4, hx + 12, hyy - 1, hx - 5)
  },
  // Kereste Ayısı: Grouse Dağı'ndan inen iri kahverengi ayı; sırtında çam iğneleri ve yosun, kürkü ıslak. crush'ta arka ayaklarına
  // kalkıp pençeleri havada bekler ve yere çöker, lunge'da çömelir ve gerilerek atılır, swipe'ta bir pençeyi yukarı kaldırır ve yerde
  // süpürür; yorulunca burnunu yere düşürür, dil sarkar, fury'de gözleri kızarır, kürkü diken diken olur
  vancouver: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const rear = on('crush', 'warn')
    const slam = on('crush', 'attack')
    const crouch = on('lunge', 'warn')
    const leap = on('lunge', 'attack')
    const raise = on('swipe', 'warn')
    const sweep = on('swipe', 'attack')
    const call = b.move === 'summon' && (b.state === 'warn' || b.state === 'attack')
    const fury = !!b.furious
    const FUR = out ? '#6e4a2c' : '#7e5430'
    const FUR_D = '#3a2412'
    const MUZZLE = '#c8a070'
    const CLAW = '#efe6d2'
    // pose: the whole body pivots around the hips; rear-up lifts it, slam drops it onto the front paws
    const lean = rear ? -0.95 : slam ? 0.16 : crouch ? 0.1 : leap ? -0.3 : out ? 0.2 : call ? -0.45 : 0
    const sag = crouch ? 3.6 : out ? 2.4 : 0
    const air = leap ? 4 : 0
    const pivotX = -7
    const pivotY = -9 + sag - air
    // hind legs stay on the floor: thick pillars with big flat feet
    const hind = (lx: number, far: boolean) => {
      const col = far ? '#5a3a20' : FUR
      const ky = crouch ? -5 : -7
      hair(c, [lx, pivotY, lx + (crouch ? -2 : 0.6), ky, lx + (crouch ? -1 : 0), -1], 6, FUR_D)
      hair(c, [lx, pivotY, lx + (crouch ? -2 : 0.6), ky, lx + (crouch ? -1 : 0), -1], 4.4, col)
      ell(c, lx + 1.8, -1.1 - air * 0.4, 3.6, 1.4, '#4a2e18', FUR_D)
      if (!far) for (let k = 0; k < 3; k++) hair(c, [lx + 4.4 + k * 0.5, -1.2 - air * 0.4, lx + 5.6 + k * 0.5, -1.2 - air * 0.4], 0.5, CLAW)
    }
    hind(-10, true)
    hind(-5, false)
    c.save()
    c.translate(pivotX, pivotY)
    c.rotate(lean)
    c.translate(-pivotX, -pivotY)
    const by = pivotY - 1
    // far arm
    const arm = (side: number) => {
      const far = side === 0
      const sx = 5.4 - (far ? 2 : 0)
      const sy = by + 1
      let ex = sx + 3 + (far ? -2 : 0)
      let ey = -1.2
      if (rear) (ex = sx + 6), (ey = by - 11 - (far ? 0 : 1) + Math.sin(t * 12) * 0.5)
      else if (slam) (ex = sx + 4), (ey = -1.2)
      else if (crouch) (ex = sx + 6), (ey = -1.8)
      else if (leap) (ex = sx + 9), (ey = by - 3)
      else if (out) (ex = sx + 1.4), (ey = -1)
      if (!far && raise) (ex = sx - 6), (ey = by - 17)
      else if (!far && sweep) (ex = sx + 17), (ey = -3.4)
      const mx = (sx + ex) / 2 + 1.4
      const my = (sy + ey) / 2 + (far ? 1.4 : 0.6)
      const col = far ? '#5a3a20' : FUR
      hair(c, [sx, sy, mx, my, ex, ey], 5.6, FUR_D)
      hair(c, [sx, sy, mx, my, ex, ey], 4.2, col)
      if (!far) hair(c, [sx - LIT * 0.7, sy - 0.4, mx - LIT * 0.7, my - 0.4, ex - LIT * 0.5, ey - 0.4], 0.8, 'rgba(255,224,170,0.4)')
      ell(c, ex, ey, 2.8, 2.4, far ? '#4a2e18' : '#6a4424', FUR_D)
      const showClaw = rear || raise || sweep || slam || leap || fury
      for (let k = -1; k <= 1; k++) hair(c, [ex + 1.6, ey + k * 0.9, ex + (showClaw ? 4.6 : 3.4), ey + k * 1.1 + 0.2], 0.55, CLAW)
    }
    arm(0)
    // torso: a heavy barrel with a high shoulder hump
    const bodyPath = () => {
      c.moveTo(-13, by + 2)
      c.bezierCurveTo(-14, by - 7, -7, by - 9, -1, by - 9)
      c.bezierCurveTo(4, by - 14, 11, by - 11, 11, by - 4)
      c.bezierCurveTo(12, by + 3, 7, by + 8, 0, by + 8)
      c.bezierCurveTo(-8, by + 8, -12.6, by + 6.4, -13, by + 2)
    }
    blob(c, bodyPath, FUR, shade(FUR_D))
    c.save()
    c.beginPath()
    bodyPath()
    c.closePath()
    c.clip()
    // wet fur streaks, lighter belly, a cream chest patch
    ell(c, 2, by + 7, 12, 3, '#9a6a3c')
    ell(c, 8, by + 1, 3.2, 3.8, '#d8b684')
    for (let k = 0; k < 8; k++) hair(c, [-11 + k * 3.2, by - 7 + (k % 3), -10.4 + k * 3.2, by - 3 + (k % 3) * 1.4], 0.5, 'rgba(40,22,10,0.35)')
    for (let k = 0; k < 6; k++) hair(c, [-9 + k * 3.6, by - 8.4, -9.4 + k * 3.6, by - 5.6], 0.4, 'rgba(210,160,100,0.45)')
    dab(c, -5 * LIT, by - 7.6, 6, 1.5, 'rgba(255,236,200,0.38)')
    c.restore()
    // moss and pine needles on the back: the timber that rides on it
    for (let k = 0; k < 4; k++) dab(c, -8 + k * 4.4, by - 8.2 - (k % 2) * 0.6, 1.8, 0.9, k % 2 ? '#4a7a4a' : '#5e8a54')
    for (let k = 0; k < 6; k++) {
      const nx = -9 + k * 3.4
      hair(c, [nx, by - 9, nx + 0.8 + (fury && !out ? Math.sin(t * 9 + k) * 0.6 : 0), by - 11.4 - (fury && !out ? 1.6 : 0)], 0.45, '#2e5a3c')
    }
    // a bark log strapped on the back when calm, the "timber"
    if (!out) {
      ell(c, -5, by - 11, 7.6, 1.8, '#8a6034', '#3a2410')
      ell(c, -11.4, by - 11, 1.4, 1.8, '#d8a868', '#6a4420')
      hair(c, [-12, by - 11, -10.8, by - 11], 0.4, '#8a5a2a')
      for (let k = 0; k < 3; k++) hair(c, [-8 + k * 3.4, by - 12.6, -7.4 + k * 3.4, by - 9.6], 0.4, 'rgba(40,24,10,0.45)')
    }
    // head: round skull, small round ears, a pale muzzle with a wet black nose
    const headDown = out ? 4.4 : crouch ? 2.2 : 0
    const hx = 13.4
    const hyy = by - 5 + headDown * 0.5 + (call ? -1 : 0)
    ell(c, hx - 1.6, hyy - 1, 6.4, 5.8, FUR, FUR_D)
    for (const ex of [-3.6, 2.2]) {
      ell(c, hx + ex - 1.2, hyy - 6.4, 2.2, 2.2, ex < 0 ? '#5a3a20' : FUR, FUR_D)
      ell(c, hx + ex - 1.2, hyy - 6.2, 1.1, 1.1, '#c88a6a')
    }
    ell(c, hx + 3.8, hyy + 1.4, 4.6, 3.4, MUZZLE, '#7a5a34')
    const open = on('crush', 'warn') || call || sweep || leap ? 1 : 0
    if (open) {
      poly(c, [hx + 2.2, hyy + 2.6, hx + 7.6, hyy + 2.2, hx + 7, hyy + 6.2, hx + 2.8, hyy + 5.6], '#4a1424')
      for (const tx of [3.4, 6]) poly(c, [hx + tx, hyy + 2.6, hx + tx + 0.8, hyy + 2.6, hx + tx + 0.4, hyy + 4], CLAW)
      ell(c, hx + 5, hyy + 5, 1.8, 0.8, '#d8607a')
    } else hair(c, [hx + 1.2, hyy + 3.2, hx + 4.6, hyy + 3.8, hx + 7, hyy + 2.6], 0.6, FUR_D)
    ell(c, hx + 7.8, hyy + 0.4, 1.5, 1.2, '#1c1410')
    dab(c, hx + 7.4, hyy + 0.1, 0.5, 0.3, 'rgba(255,255,255,0.7)')
    if (out) poly(c, [hx + 4, hyy + 5, hx + 6.4, hyy + 5, hx + 6, hyy + 9.4, hx + 4.6, hyy + 9.4], '#e0607a', '#7a1a30')
    eye(c, hx + 1.4, hyy - 1.6, 1.8, mood, t, '#1c1410')
    if (fury && !out) dab(c, hx + 1.8, hyy - 1.4, 1.1, 1.1, `rgba(255,70,40,${(0.5 + 0.25 * Math.sin(t * 8)).toFixed(2)})`)
    dab(c, hx - 3.4 * LIT, hyy - 3.6, 2.4, 0.7, 'rgba(255,236,200,0.4)')
    aura(c, mood, t, hx - 3, hyy - 6, hx + 9, hyy + 1, hx - 6)
    c.restore()
    arm(1)
    // crush: dust rings at the slam; the cracks themselves are drawn by the engine
    if (slam) for (let i = 0; i < 4; i++) dab(c, -10 + i * 7, -1.2, 2.4, 0.9, `rgba(210,190,150,${(0.5 - i * 0.08).toFixed(2)})`)
  },
  // Bahçe Duvarı Ejderi: Yu Bahçesi'nin ejderha duvarından inen yeşil çini ejder; kıvrılan gövde, kırmızı yele, altın boynuz ve bıyık.
  // pull'da başını geri çekip göğsünü şişirir (ağız açık, yelden rüzgâr), swipe'ta kuyruğu geride yay gibi kaldırıp yerde öne süpürür,
  // lunge'da çöker ve atılır; yorulunca pulları söner (gri-yeşil), başı yere iner. Gövde, baş, bacaklar ve kuyruk ayrı parçalardır
  sanghay: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const inhale = on('pull', 'warn')
    const drag = on('pull', 'attack')
    const raise = on('swipe', 'warn')
    const sweep = on('swipe', 'attack')
    const crouch = on('lunge', 'warn')
    const leap = on('lunge', 'attack')
    const fury = !!b.furious
    const GR = out ? '#6a8c7c' : '#2e9a7a'
    const GR_D = out ? '#2e4a3e' : '#145a4a'
    const GR_L = out ? '#94b4a4' : '#72d4ac'
    const BELLY = out ? '#d8ccb0' : '#f2e4b2'
    const GOLD = out ? '#b8a060' : '#e8b030'
    const RED = out ? '#9a5a50' : '#d8302e'
    const sag = out ? 3.4 : crouch ? 3.2 : 0
    const air = leap ? 5.5 : 0
    const ph = out ? 0 : t * 2.4
    // body centreline: hips -> mid -> shoulder -> neck -> head base (head pose changes with the move)
    const hx = out ? 11 : inhale ? 3 : crouch ? 8 : leap ? 12.5 : drag ? 7 : 8
    const hy = out ? -6.4 : inhale ? -19.5 : crouch ? -11 : leap ? -14 : drag ? -17 : -15 + Math.sin(ph) * 0.5
    const keys: number[][] = [
      [-9.4, -6.6 - sag * 0.6 - air + Math.sin(ph) * 0.5],
      [-3.8, -6 - sag * 0.8 - air + Math.sin(ph + 1) * 0.8],
      [2.6, -7.2 - sag - air + Math.sin(ph + 2) * 0.6],
      [(2.6 + hx) / 2 + (inhale ? -2.6 : 0.8), (-7.2 + hy) / 2 - sag * 0.4 - air * 0.5],
      [hx - 2.2, hy + 2.6],
    ]
    const radii = [3.6, 4.4, 4.2 + (inhale ? 1.5 : 0), 3.4 + (inhale ? 1.4 : 0), 2.8]
    const body = tubeOf(keys, radii)
    // legs: two hind and two front, short and clawed
    const leg = (lx: number, far: boolean) => {
      const col = far ? GR_D : GR
      const ly = -4.4 - sag * 0.4 - air
      ell(c, lx, ly, 2.2, 2.6, col, GR_D)
      ell(c, lx + 0.8, -0.9 - air * 0.5, 3, 1.2, col, GR_D)
      for (let k = -1; k <= 1; k++) hair(c, [lx + 2.6, -0.9 - air * 0.5 + k * 0.5, lx + 4.2, -0.9 - air * 0.5 + k * 0.7], 0.5, GOLD)
    }
    leg(-9.4, true)
    leg(3.4, true)
    // tail: a long tapering tube; calm it trails left with a fin tuft, raise arches over the back, sweep whips along the floor forward
    const tailKeys: number[][] = sweep
      ? [[-9, -7], [-3, -3.4], [6, -2.4], [14, -2.2], [21, -2.4]]
      : raise
        ? [[-9, -7], [-14, -11], [-15.6, -18], [-12, -23], [-6, -23.6]]
        : out
          ? [[-9, -6], [-14, -3.6], [-17, -2.6], [-19.6, -2.4]]
          : [[-9, -7 - air], [-13, -6.4 - air], [-16, -4.4 - air + Math.sin(ph) * 1.2], [-18.4, -6 - air + Math.sin(ph + 1) * 1.6]]
    const tail = tubeOf(tailKeys, [3.4, 2.7, 1.9, 1.2, 0.6].slice(0, tailKeys.length))
    blob(c, () => tubePath(c, tail), GR, shade(GR_D))
    const tip = tailKeys[tailKeys.length - 1]
    for (let k = 0; k < 4; k++) {
      const a = (raise ? -0.5 : sweep ? 0.2 : 2.7) + (k - 1.5) * 0.45 + Math.sin(ph + k) * (out ? 0 : 0.12)
      hair(c, [tip[0], tip[1], tip[0] + Math.cos(a) * 3.8, tip[1] + Math.sin(a) * 3.8], 0.9, k % 2 ? RED : GOLD)
    }
    // trunk
    blob(c, () => tubePath(c, body), GR, shade(GR_D))
    c.save()
    c.beginPath()
    tubePath(c, body)
    c.closePath()
    c.clip()
    // cream belly band, overlapped scale crescents, a bright back line
    c.beginPath()
    for (let i = 0; i < body.P.length; i++) c.lineTo(body.P[i][0] - body.N[i][0] * body.R[i], body.P[i][1] - body.N[i][1] * body.R[i])
    for (let i = body.P.length - 1; i >= 0; i--) c.lineTo(body.P[i][0] - body.N[i][0] * body.R[i] * 0.2, body.P[i][1] - body.N[i][1] * body.R[i] * 0.2)
    c.closePath()
    c.fillStyle = BELLY
    c.fill()
    for (let i = 1; i < body.P.length - 1; i++) {
      const [px, py] = body.P[i]
      const [nx, ny] = body.N[i]
      for (let k = 0; k < 3; k++) {
        const d = (0.55 - k * 0.45) * body.R[i]
        hair(c, [px + nx * d - ny * 0.9, py + ny * d + nx * 0.9, px + nx * d + ny * 0.2 + nx * 0.4, py + ny * d - nx * 0.2 + ny * 0.4, px + nx * d + ny * 0.9, py + ny * d - nx * 0.9], 0.35, k === 0 ? GR_L : GR_D)
      }
      dab(c, px + nx * body.R[i] * 0.78 - LIT * 0.3, py + ny * body.R[i] * 0.78, 0.9, 0.35, 'rgba(210,255,230,0.45)')
    }
    c.restore()
    // dorsal ridge: red and gold spikes along the back, flaring in fury
    for (let i = 1; i < body.P.length; i += 2) {
      const [px, py] = body.P[i]
      const [nx, ny] = body.N[i]
      const r = body.R[i]
      const s = 1.6 + (fury && !out ? 0.9 + Math.sin(t * 9 + i) * 0.4 : 0)
      poly(c, [px + nx * r - ny * 0.9, py + ny * r + nx * 0.9, px + nx * (r + s) - ny * 0.2, py + ny * (r + s) + nx * 0.2, px + nx * r + ny * 0.9, py + ny * r - nx * 0.9], i % 4 === 1 ? RED : GOLD)
    }
    leg(-4.6, false)
    leg(7.6, false)
    // head
    const tilt = out ? 0.5 : inhale ? -0.5 : crouch ? 0.2 : leap ? -0.18 : drag ? -0.3 : 0
    c.save()
    c.translate(hx, hy)
    c.rotate(tilt)
    const open = inhale || drag || leap || on('swipe', 'attack') ? 1 : 0
    const jaw = open ? 3.8 : out ? 1.4 : 0.6
    // whiskers drift behind the head
    for (const [wy, wl] of [[0.4, 9], [1.6, 7]] as const) {
      const sw = out ? 0 : Math.sin(t * 4 + wy) * 1.2
      hair(c, [5.4, wy, 9, wy + 1.4 + sw, 6 + wl * 0.4, wy + 4 + sw * 1.5], 0.45, '#f4e8b8')
    }
    // antler horns and the red mane
    poly(c, [-3, -3.2, -6.8, -8.6, -5.6, -3.4, -8.6, -5.6, -4.4, -2.6, -1.6, -1], GOLD, '#8a5a10')
    for (let k = 0; k < 4; k++) {
      const a = 2.6 + k * 0.32
      const f = fury && !out ? 1.4 + Math.sin(t * 8 + k) * 0.5 : 0
      poly(c, [-3 + k * 0.5, -3.8 + k * 1.2, -3 + k * 0.5 + Math.cos(a) * (5.6 + f), -3.8 + k * 1.2 + Math.sin(a) * (4.4 + f) + 1.8, -2.2 + k * 0.5, -1.2 + k * 1.2], k % 2 ? GOLD : RED)
    }
    // skull and snout
    poly(c, [-4.8, -1, -3.6, -4.2, 1.2, -4.8, 6.8, -3, 9.2, -1.4, 8.8, 0.6, 3, 1.2, -2.4, 2.6, -4.8, 1.6], GR, GR_D)
    // lower jaw drops when open; teeth
    poly(c, [-2.4, 2, 8.2, 0.8, 7.4, 1.8 + jaw, 0.4, 3.6 + jaw, -3, 3], GR_D, '#0a3a30')
    if (open) {
      poly(c, [-1.2, 1.8, 7.6, 0.9, 6.8, 1 + jaw * 0.8, 0, 2.6 + jaw * 0.7], '#5a1420')
      ell(c, 3.2, 1.6 + jaw * 0.6, 2.2, 0.9, '#e0607a')
    }
    for (const tx of [3.4, 5.6, 7.6]) poly3(c, tx, 0.9, tx + 0.7, 0.9, tx + 0.3, 2.4, '#f6ecd0')
    ell(c, 7.8, -1.8, 0.7, 0.5, '#0a3a30')
    // brow ridge, amber eye
    hair(c, [-1.4, -3.4, 1.6, -3.9, 4.6, -3], 0.9, GR_D)
    eye(c, 1.9, -1.6, 1.5, mood, t, '#0a3a30')
    if (!out) dab(c, 2.1, -1.6, 0.9, 0.9, fury ? `rgba(255,60,40,${(0.6 + 0.2 * Math.sin(t * 8)).toFixed(2)})` : 'rgba(255,196,60,0.65)')
    dab(c, -2.6 * LIT, -3.6, 2.2, 0.6, 'rgba(210,255,230,0.5)')
    aura(c, mood, t, 0, -6, 8, 0, -3)
    c.restore()
    // inhale: wind streaks flow toward the open mouth; calm: a gold pearl floats ahead
    if (inhale || drag) {
      for (let k = 0; k < 3; k++) {
        const u = (t * 1.6 + k / 3) % 1
        hair(c, [hx + 16 - u * 9, hy + 1 + k * 2 - 2, hx + 18 - u * 9, hy + 1 + k * 2 - 2], 0.5, 'rgba(236,246,250,0.7)')
      }
    } else if (!out) {
      const py = hy - 4 + Math.sin(t * 3) * 0.6
      ell(c, hx + 11, py, 1.8, 1.8, '#ffd860', '#a87810')
      dab(c, hx + 10.4, py - 0.6, 0.6, 0.5, 'rgba(255,255,255,0.8)')
    }
    if (sweep) for (let i = 0; i < 4; i++) dab(c, 2 + i * 5, -1.2, 2.2, 0.8, `rgba(220,230,210,${(0.5 - i * 0.1).toFixed(2)})`)
  },
  // Uçurtma Hırsızı Makak: gat basamaklarındaki sürünün elebaşı; zeytin-kahve kürk, pembe-kırmızı çıplak yüz, turuncu kuyruk sokumu,
  // soru işareti gibi kıvrık kuyruk. lunge'da çömelip yaya atılır, swipe'ta uzun kolunu yukarı kaldırıp yerde süpürür, fury'de
  // (summon) iki kolu havada bağırır; yorulunca çöküp başı öne düşer, dil sarkar. Baş, gövde, kollar ve kuyruk ayrı parçalardır
  varanasi: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const crouch = on('lunge', 'warn')
    const leap = on('lunge', 'attack')
    const raise = on('swipe', 'warn')
    const sweep = on('swipe', 'attack')
    const call = b.move === 'summon' && (b.state === 'warn' || b.state === 'attack')
    const fury = !!b.furious
    const FUR = out ? '#7a6c52' : '#8a7048'
    const FUR_D = '#3e3020'
    const RUMP = '#c8783a'
    const FACE = out ? '#d89a8a' : '#e27a6a'
    const FACE_D = '#a04a44'
    const sag = out ? 3.6 : crouch ? 3 : 0
    const air = leap ? 6 : 0
    const ph = out ? 0 : t * 2.6
    const bob = out ? 0 : Math.sin(ph) * 0.35
    const lean = crouch ? 0.28 : leap ? -0.4 : out ? 0.34 : call ? -0.22 : 0.08
    // tail: a question mark rising behind the hips
    {
      const k: number[][] = out
        ? [[-6, -7 + sag * 0.4], [-11, -4], [-14.4, -2.6], [-16.4, -3.6]]
        : [[-6, -8 + sag * 0.3 - air], [-11, -10 - air], [-13.4, -15 - air], [-10.4, -19.4 - air + Math.sin(ph) * 0.8]]
      blob(c, () => tubePath(c, tubeOf(k, [1.5, 1.3, 1, 0.6])), FUR, shade(FUR_D))
    }
    // hind legs: squat thighs, big flat feet
    const hind = (lx: number, far: boolean) => {
      const col = far ? '#5e4c30' : FUR
      ell(c, lx, -5.4 + sag * 0.4 - air, 3.6, 3.4, col, FUR_D)
      hair(c, [lx + 1, -3.4 - air * 0.6, lx + 1.6, -1.6 - air * 0.4], 2.6, FUR_D)
      hair(c, [lx + 1, -3.4 - air * 0.6, lx + 1.6, -1.6 - air * 0.4], 1.8, col)
      ell(c, lx + 2.6, -0.9 - air * 0.3, 3, 1.1, far ? '#a07060' : '#c8907a', FUR_D)
    }
    hind(-4, true)
    hind(-1, false)
    c.save()
    const px = -4
    const py = -7 + sag * 0.5 - air
    c.translate(px, py)
    c.rotate(lean)
    c.translate(-px, -py)
    const by = py
    // far arm
    const arm = (far: boolean) => {
      const sx = 2.4 - (far ? 1.6 : 0)
      const sy = by - 5.6
      let ex = sx + 2.6
      let ey = -2.4
      if (crouch) (ex = sx + 5), (ey = -1.4)
      else if (leap) (ex = sx + 9.6), (ey = by - 8.4)
      else if (out) (ex = sx + 2), (ey = -1)
      else if (call) (ex = sx + 4 + (far ? 1 : 0), ey = by - 16 - (far ? 1.4 : 0) + Math.sin(t * 12 + (far ? 1 : 0)) * 0.7)
      if (!far && raise) (ex = sx + 3.6), (ey = by - 17.6)
      else if (!far && sweep) (ex = sx + 15, ey = -2.8)
      const mx = (sx + ex) / 2 + (call ? 1.8 : 1.6)
      const my = (sy + ey) / 2 + (far ? 1.2 : 0.4)
      const col = far ? '#5e4c30' : FUR
      hair(c, [sx, sy, mx, my, ex, ey], 4, FUR_D)
      hair(c, [sx, sy, mx, my, ex, ey], 2.8, col)
      if (!far) hair(c, [sx - LIT * 0.5, sy - 0.4, mx - LIT * 0.5, my - 0.4, ex - LIT * 0.4, ey - 0.4], 0.6, 'rgba(255,236,190,0.4)')
      ell(c, ex, ey, 1.8, 1.5, far ? '#a07060' : '#c8907a', FUR_D)
      for (let k = -1; k <= 1; k++) hair(c, [ex + 1, ey + k * 0.7, ex + 2.6, ey + k * 0.9 + 0.3], 0.5, FUR_D)
    }
    arm(true)
    // torso: a bean leaning forward, orange rump at the back, pale chest
    const bodyPath = () => {
      c.moveTo(-8.6, by + 1.4)
      c.bezierCurveTo(-9.6, by - 5, -5, by - 10, 0.4, by - 11)
      c.bezierCurveTo(4.8, by - 11.6, 7, by - 8, 6.4, by - 3.4)
      c.bezierCurveTo(6, by + 1.6, 1, by + 3.4, -3.4, by + 3.2)
      c.bezierCurveTo(-6.6, by + 3.2, -8.2, by + 2.6, -8.6, by + 1.4)
    }
    blob(c, bodyPath, FUR, shade(FUR_D))
    c.save()
    c.beginPath()
    bodyPath()
    c.closePath()
    c.clip()
    ell(c, -7, by + 0.6, 3.4, 3.2, RUMP)
    ell(c, 4.4, by - 3.4, 3, 4.8, '#d2b886')
    for (let k = 0; k < 7; k++) hair(c, [-6 + k * 1.9, by - 9 + (k % 3), -5.4 + k * 1.9, by - 5.2 + (k % 2)], 0.4, k % 2 ? 'rgba(62,48,32,0.4)' : 'rgba(192,164,112,0.5)')
    dab(c, -2 * LIT, by - 10, 4.6, 1, 'rgba(255,240,200,0.4)')
    c.restore()
    // head: round skull, cap of darker fur, bare red face with a brow ridge and a short muzzle
    const down = out ? 3.4 : crouch ? 1.4 : 0
    const hx = 3.6
    const hy = by - 12.4 + down + bob
    ell(c, hx, hy, 4.6, 4.4, FUR, FUR_D)
    ell(c, hx - 1.2, hy - 2.2, 4, 2.2, '#6a5638')
    for (let k = 0; k < 4; k++) hair(c, [hx - 3 + k * 1.8, hy - 3.8, hx - 3.4 + k * 1.8, hy - 5.6 - (fury && !out ? Math.sin(t * 9 + k) * 0.6 : 0)], 0.5, FUR_D)
    ell(c, hx - 3.8, hy + 0.6, 1.5, 1.8, '#d89a8a', FUR_D)
    ell(c, hx + 1.8, hy + 0.9, 3.4, 3, FACE, FACE_D)
    ell(c, hx + 4.4, hy + 2.2, 2.4, 1.8, '#ee9486', FACE_D)
    const mouthOpen = call || leap || sweep ? 1 : 0
    if (mouthOpen) {
      poly(c, [hx + 3, hy + 3, hx + 6.6, hy + 2.8, hx + 6, hy + 6.2, hx + 3.4, hy + 5.8], '#4a1424')
      for (const tx of [3.8, 5.4]) poly3(c, hx + tx, hy + 3, hx + tx + 0.7, hy + 3, hx + tx + 0.3, hy + 4.2, '#f6ecd0')
      ell(c, hx + 4.8, hy + 5.4, 1.4, 0.6, '#e0607a')
    } else hair(c, [hx + 2.6, hy + 3.6, hx + 4.6, hy + 3.9, hx + 6, hy + 3.2], 0.5, FACE_D)
    if (out) poly(c, [hx + 3.4, hy + 3.6, hx + 5.2, hy + 3.6, hx + 5, hy + 7.4, hx + 3.8, hy + 7.4], '#e0607a', '#7a1a30')
    ell(c, hx + 5.6, hy + 1, 0.5, 0.4, '#3a1814')
    hair(c, [hx - 0.4, hy - 1.2, hx + 2, hy - 1.6, hx + 4, hy - 0.8], 0.9, '#5a3a28')
    eye(c, hx + 2.1, hy - 0.2, 1.3, mood, t, '#2a1408')
    if (fury && !out) dab(c, hx + 2.3, hy - 0.1, 0.8, 0.8, `rgba(255,70,40,${(0.55 + 0.25 * Math.sin(t * 8)).toFixed(2)})`)
    dab(c, hx - 2.6 * LIT, hy - 2.6, 1.8, 0.5, 'rgba(255,240,200,0.4)')
    aura(c, mood, t, hx - 1, hy - 5, hx + 6, hy + 1, hx - 3)
    c.restore()
    arm(false)
    if (sweep) for (let i = 0; i < 4; i++) dab(c, 2 + i * 4.4, -1, 2, 0.7, `rgba(230,200,150,${(0.5 - i * 0.1).toFixed(2)})`)
  },
  // Altın Sönümleyici: Taipei 101'in tepesindeki altın sönümleyici küre; kürenin yüzü fırçalanmış altın plakalar, dört piston ayak,
  // iki çelik halat kol. crush'ta pistonlarla yükselip yere çöker, pull'da ekvator panelleri açılıp nefes çeker, swipe'ta bir halatı
  // yukarı kaldırıp yerde süpürür; yorulunca küre çöker, halatlar yere gevşer, altın söner. Küre, ayaklar ve halatlar ayrı parçalardır
  taipei: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const rearUp = on('crush', 'warn')
    const slam = on('crush', 'attack')
    const inhale = on('pull', 'warn')
    const drag = on('pull', 'attack')
    const raise = on('swipe', 'warn')
    const sweep = on('swipe', 'attack')
    const fury = !!b.furious
    const AU = out ? '#a8944c' : '#e8b830'
    const AU_D = out ? '#5e5224' : '#8a6a10'
    const STEEL = out ? '#6a7480' : '#8a94a0'
    const STEEL_D = '#2e3842'
    const lift = rearUp ? 6 : slam ? -0.6 : 0
    const sag = out ? 3 : 0
    const sway = out ? 0 : Math.sin(t * 1.6) * 0.8
    const cy = -15 - lift + sag
    const R = out ? 10.6 : 10
    // base ring and four piston legs
    const leg = (lx: number, far: boolean) => {
      const col = far ? '#566068' : STEEL
      poly(c, [lx - 1.2, cy + 7, lx + 1.2, cy + 7, lx + 1.8, -1.4, lx - 1.8, -1.4], col, STEEL_D)
      rect(c, lx - 1, -(lift ? 5 : 4.6), 2, 1.6, '#c8d0d8')
      ell(c, lx + 0.4, -0.9, 3, 1.1, '#3a444e', STEEL_D)
    }
    leg(-8, true)
    leg(7.4, true)
    // far rope-arm
    const rope2 = (far: boolean) => {
      const sx = far ? -6.4 : 7.4
      const sy = cy - 1
      let pts: number[]
      if (!far && raise) pts = [sx, sy, sx + 2, sy - 8, sx - 1, sy - 15, sx - 4, sy - 17]
      else if (!far && sweep) pts = [sx, sy, sx + 6, sy + 6, sx + 14, -3, sx + 21, -2.4]
      else if (out) pts = [sx, sy, sx + (far ? -4 : 3), sy + 6, sx + (far ? -8 : 6), -2, sx + (far ? -12 : 10), -1.4]
      else pts = [sx, sy, sx + (far ? -3.4 : 4.4) + sway, sy + 5, sx + (far ? -5 : 6.4), -4.6, sx + (far ? -5.6 : 7), -1.6]
      const wob = out ? 0 : Math.sin(t * 2 + (far ? 1 : 0)) * 0.4
      pts = pts.map((v, i) => (i % 2 === 0 ? v + wob : v))
      hair(c, pts, 2.2, STEEL_D)
      hair(c, pts, 1.5, far ? '#6a7480' : '#b4bec8')
      for (let k = 2; k < pts.length - 2; k += 2) hair(c, [pts[k] - 0.7, pts[k + 1] - 0.4, pts[k] + 0.7, pts[k + 1] + 0.4], 0.4, STEEL_D)
      const ex = pts[pts.length - 2]
      const ey = pts[pts.length - 1]
      poly(c, [ex - 1.8, ey - 1.2, ex + 1.8, ey - 1.2, ex + 1.4, ey + 1.6, ex - 1.4, ey + 1.6], '#d4a838', '#6a4a08')
      rect(c, ex - 0.4, ey - 0.4, 0.8, 1.2, STEEL_D)
    }
    rope2(true)
    // gold sphere of stacked plates with a bolted equatorial flange
    const sphere = () => c.ellipse(sway * 0.3, cy, R, R * (out ? 0.94 : 1), 0, 0, Math.PI * 2)
    blob(c, sphere, AU, shade(AU_D, 1.8, -1.4))
    c.save()
    c.beginPath()
    sphere()
    c.closePath()
    c.clip()
    for (let k = -4; k <= 4; k++) {
      const yy = cy + k * 2.3
      hair(c, [-R, yy, 0, yy + (k > 0 ? -0.5 : 0.5), R, yy], 0.35, k % 2 ? 'rgba(138,106,16,0.5)' : 'rgba(255,240,170,0.45)')
    }
    for (let k = -3; k <= 3; k++) hair(c, [k * 3, cy - R, k * 3.4, cy, k * 3, cy + R], 0.3, 'rgba(138,106,16,0.3)')
    c.restore()
    // equator flange; its vents open on the inhale
    const vent = inhale ? 2.2 : drag ? 1.8 : 0.5
    poly(c, [-R - 0.6, cy - 1.2, R + 0.6, cy - 1.2, R + 0.6, cy + 1.2, -R - 0.6, cy + 1.2], STEEL, STEEL_D)
    for (let k = -3; k <= 3; k++) {
      rect(c, k * 3 - 0.6, cy - vent * 0.5, 1.2, vent, inhale || drag ? '#3a2008' : STEEL_D)
      dab(c, k * 3 + 1.6, cy, 0.4, 0.4, '#d4dce4')
    }
    // face plate: two eyes and a slotted grille mouth on the front of the sphere
    const ex = 4.4
    const ey = cy - 4.4
    ell(c, ex - 0.4, ey, 5.4, 2.6, '#2a323a', STEEL_D)
    eye(c, ex - 2.4, ey, 1.5, mood, t, '#e8d8a0')
    eye(c, ex + 2.8, ey, 1.5, mood, t, '#e8d8a0')
    if (!out) for (const dx of [-2.4, 2.8]) dab(c, ex + dx, ey, 0.9, 0.9, fury ? `rgba(255,60,40,${(0.7 + 0.2 * Math.sin(t * 8)).toFixed(2)})` : 'rgba(255,216,96,0.7)')
    hair(c, [ex - 5, ey - 2.2, ex - 1, ey - (mad(mood) ? 0.4 : 2.4)], 0.8, STEEL_D)
    hair(c, [ex + 6, ey - 2.2, ex + 1.8, ey - (mad(mood) ? 0.4 : 2.4)], 0.8, STEEL_D)
    for (let k = 0; k < 4; k++) hair(c, [ex - 3 + k * 1.9, cy + 4.6, ex - 3 + k * 1.9, cy + 6.2 + (inhale ? 0.8 : 0)], 0.6, '#3a2008')
    dab(c, -R * 0.42 * LIT, cy - R * 0.5, 2.6, 1.6, 'rgba(255,246,196,0.6)')
    dab(c, -R * 0.1 * LIT, cy - R * 0.78, 1.4, 0.6, 'rgba(255,255,255,0.7)')
    // cable stubs from the top: the broken suspension
    for (const dx of [-3.4, 0, 3.4]) {
      const top = cy - R + 0.6
      const sw = out ? 0.6 : Math.sin(t * 3 + dx) * 0.6
      hair(c, [dx, top, dx * 0.7 + sw, top - 3.4, dx * 1.1 + sw * 1.4, top - 6], 1.1, STEEL_D)
      hair(c, [dx, top, dx * 0.7 + sw, top - 3.4, dx * 1.1 + sw * 1.4, top - 6], 0.6, '#b4bec8')
    }
    leg(-4.2, false)
    leg(3.4, false)
    rope2(false)
    // inhale: wind streaks flow into the vents; slam: dust ring
    if (inhale || drag) {
      for (let k = 0; k < 4; k++) {
        const u = (t * 1.7 + k / 4) % 1
        const sd = k % 2 ? -1 : 1
        hair(c, [sd * (R + 11 - u * 9), cy - 4 + k * 2.4, sd * (R + 13 - u * 9), cy - 4 + k * 2.4], 0.5, 'rgba(236,246,250,0.7)')
      }
    }
    if (slam) for (let i = 0; i < 4; i++) dab(c, -10 + i * 7, -1.2, 2.4, 0.9, `rgba(210,200,170,${(0.5 - i * 0.08).toFixed(2)})`)
    aura(c, mood, t, ex, cy - R - 2, ex + 7, cy - 1, ex - 8)
  },
  // The Galleon Lion: a gilded oak figurehead that jumped off a warship's prow: heavy carved mane in curling locks, a small crown, a blue
  // shield with three crowns on the shoulder, gold leaf chipped down to dark oak, a scroll of ship's timber still under its belly.
  // It crouches and stretches for the pounce, lifts and swings one paw, bares its glowing throat to pull; worn out, the gilding goes dull
  // and the tongue hangs. Haunches, body, legs, mane rings, head and tail are separate parts so the shared spine warp keeps them solid
  stokholm: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const coil = on('lunge', 'warn')
    const leap = on('lunge', 'attack')
    const raise = on('swipe', 'warn')
    const swing = on('swipe', 'attack')
    const glowing = b.move === 'squeeze' && (b.state === 'warn' || b.state === 'attack')
    const drag = b.move === 'pull' && (b.state === 'warn' || b.state === 'attack')
    const fury = !!b.furious
    const AU = out ? '#b89a54' : '#e6b03a'
    const AU_D = out ? '#6e5830' : '#96601a'
    const AU_L = out ? '#d4bc80' : '#ffdf80'
    const MANE = out ? '#94713a' : '#c67f24'
    const OAK = '#5c3a26'
    const low = coil ? 3 : out ? 2.4 : 0
    const step = b.state === 'move' ? Math.sin(t * 7) : 0
    const br = Math.sin(t * 2.2) * 0.3
    const by = low
    // tail: an S of carved wood with a leaf-shaped tuft
    const tw = out ? -3 : Math.sin(t * 2.6) * 1.6 + (raise ? 2.4 : 0)
    const tail = tubeOf([[-10, -8 + by], [-15, -8 + by], [-17, -14 + tw * 0.4 + by], [-13.6, -19 + tw + by]], [1.7, 1.5, 1.2, 0.9])
    blob(c, () => tubePath(c, tail), AU, shade(AU_D, 0.6, -0.5))
    poly(c, [-14.4, -17.6 + tw + by, -17.6, -22 + tw + by, -13.8, -25.6 + tw + by, -10.6, -21.6 + tw + by], MANE, AU_D)
    hair(c, [-14, -18.6 + tw + by, -13.8, -23.6 + tw + by], 0.45, AU_L)
    const paw = (x: number, y: number, fill: string) => {
      ell(c, x + 0.8, y - 1.5, 3, 1.8, fill, AU_D)
      for (const k of [0, 1.4, 2.8]) hair(c, [x + k, y - 2.2, x + k + 0.3, y - 0.7], 0.45, AU_D)
    }
    // far legs
    const st = leap ? 4 : 0
    poly(c, [-9.4, -8 + by, -5, -8 + by, -5.4 - st - step, -1.4, -8.4 - st - step, -1.4], MANE, AU_D)
    paw(-7 - st - step, 0, MANE)
    poly(c, [5.4, -9 + by, 9, -9 + by, 10.2 + st + step, -1.4, 7.2 + st + step, -1.4], MANE, AU_D)
    paw(8.4 + st + step, 0, MANE)
    // ship's scroll under the belly: blue strake with a gold edge
    blob(c, () => {
      c.moveTo(-11, -5.4 + by * 0.6)
      c.quadraticCurveTo(-2, -2.2 + by * 0.5, 7, -6 + by * 0.6)
      c.lineTo(6.4, -8.6 + by)
      c.lineTo(-10, -9 + by)
    }, OAK, shade('#33201a', 0, -0.8))
    hair(c, [-10.4, -6.6 + by * 0.7, -2, -4 + by * 0.6, 6.4, -7 + by * 0.7], 1.1, '#3c6aa8')
    // body and haunch
    blob(c, () => {
      c.moveTo(-11.6, -8 + by)
      c.quadraticCurveTo(-13, -15 + by, -6, -15.4 - br + by)
      c.quadraticCurveTo(2, -16.4 - br + by, 8, -18.4 + by)
      c.quadraticCurveTo(12.6, -12 + by, 8, -6.4 + by)
      c.quadraticCurveTo(-2, -4.4 + by, -11.6, -8 + by)
    }, AU, shade(AU_D, 1.6, -1.8))
    ell(c, -7.4, -8.2 + by, 4.8, 4.6, AU, AU_D)
    hair(c, [-10.4, -9.6 + by, -8.2, -11.8 + by, -5.2, -10.6 + by, -5.2, -7.8 + by, -7.2, -7.2 + by, -8, -8.8 + by], 0.6, AU_D)
    dab(c, -8.6 * LIT, -12.6 + by, 2.2, 0.8, AU_L)
    // chipped gilding: oak underneath
    for (const [x, y, q] of [[-3.4, -13.4, 1.1], [-1.4, -8.4, 0.9], [-10.4, -6.4, 0.7]] as const) dab(c, x, y + by, q, q * 0.6, OAK)
    // near hind leg
    poly(c, [-10, -6 + by, -5.4, -6 + by, -6.4 - st * 1.2 + step, -1.4, -10 - st * 1.2 + step, -1.4], AU, AU_D)
    paw(-8.8 - st * 1.2 + step, 0, AU)
    // mane: a back ring of long locks and a front ring of short curls round the face
    const hx = 9 + (leap ? 2 : 0)
    const hy = -17.4 + by * 1.1 + (out ? 1.4 : 0)
    const lock = (a: number, r0: number, r1: number, w: number, fill: string) => {
      const sway = out ? 0 : Math.sin(t * 2.4 + a * 2) * 0.05
      const f = drag ? 0.16 : 0
      const q = a + sway + f
      const px = -Math.sin(q)
      const py = Math.cos(q)
      blob(c, () => {
        c.moveTo(hx + Math.cos(q) * r0 + px * w, hy + Math.sin(q) * r0 + py * w)
        c.quadraticCurveTo(hx + Math.cos(q) * r1 * 0.9 + px * w * 1.5, hy + Math.sin(q) * r1 * 0.9 + py * w * 1.5, hx + Math.cos(q + 0.16) * r1, hy + Math.sin(q + 0.16) * r1)
        c.quadraticCurveTo(hx + Math.cos(q) * r1 * 0.8 - px * w, hy + Math.sin(q) * r1 * 0.8 - py * w, hx + Math.cos(q) * r0 - px * w, hy + Math.sin(q) * r0 - py * w)
      }, fill, shade(AU_D, 0.5, -0.5))
      hair(c, [hx + Math.cos(q) * r0, hy + Math.sin(q) * r0, hx + Math.cos(q + 0.06) * r1 * 0.82, hy + Math.sin(q + 0.06) * r1 * 0.82], 0.45, AU_L)
    }
    for (let k = 0; k < 12; k++) lock(0.5 + (k * Math.PI * 2) / 12, 4, 10.4 + (k % 2), 2.1, MANE)
    ell(c, hx, hy, 7.6, 7.6, MANE)
    for (let k = 0; k < 10; k++) lock(0.2 + (k * Math.PI * 2) / 10, 3.4, 8, 1.7, AU)
    // blue shield with three crowns on the shoulder
    poly(c, [-3.4, -13.4 + by, 2.4, -13.8 + by, 2.2, -9.4 + by, -0.4, -7 + by, -3.2, -9.2 + by], out ? '#5a7090' : '#2f66ae', '#1c3a6a')
    for (const [x, y] of [[-1.8, -11.8], [0.9, -12], [-0.4, -9.4]] as const) poly(c, [x - 0.9, y + 0.5 + by, x - 1, y - 0.8 + by, x - 0.4, y - 0.2 + by, x, y - 1.1 + by, x + 0.4, y - 0.2 + by, x + 1, y - 0.8 + by, x + 0.9, y + 0.5 + by], '#ffd65a')
    // head: broad brow, muzzle to the front, round ears, small crown
    for (const x of [-4, 3.6]) ell(c, hx + x, hy - 5.4, 1.8, 1.7, AU, AU_D)
    ell(c, hx + 0.4, hy - 0.4, 5.8, 5.4, AU, AU_D)
    dab(c, hx - 1.6 * LIT, hy - 3.8, 2.4, 0.9, AU_L)
    const open = drag ? 2.4 : swing || leap ? 1.6 : raise ? 1 : 0
    if (open || out) {
      ell(c, hx + 3, hy + 3.4 + open * 0.4, 2.7, 1.2 + open * 0.9, '#4a1a1c', '#2a0e12')
      if (glowing || drag) dab(c, hx + 3, hy + 3.8 + open * 0.4, 1.7, 0.7 + open * 0.5, fury ? '#ff8a4a' : '#ffd070')
      if (out) ell(c, hx + 3.6, hy + 5.8, 1.2, 2, '#d86a70', '#8a3040')
      else for (const k of [1.4, 4.6]) poly(c, [hx + k - 0.6, hy + 2.4, hx + k + 0.6, hy + 2.4, hx + k, hy + 4.2], '#fff4d8')
    }
    ell(c, hx + 3, hy + 1.6, 3.4, 2.2, AU_L, AU_D)
    ell(c, hx + 4, hy + 0.2, 1.5, 1, '#5a2e1c')
    if (!open && !out) hair(c, [hx + 1, hy + 3, hx + 2.8, hy + 2.4, hx + 3.8, hy + 1.2, hx + 4.4, hy + 2.6, hx + 5.6, hy + 2.8], 0.6, '#5a2e1c')
    for (const x of [-1.4, 4]) eye(c, hx + x, hy - 1.6, 1.6, mood, t, '#4a2614')
    if (glowing && !out) for (const x of [-1.4, 4]) dab(c, hx + x, hy - 1.6, 2.4, 2.2, 'rgba(255,240,170,0.42)')
    poly(c, [hx - 3, hy - 5.2, hx - 3.8, hy - 9.4, hx - 1.6, hy - 7.6, hx + 0.4, hy - 10.4, hx + 2.2, hy - 7.6, hx + 4.4, hy - 9.2, hx + 3.6, hy - 5.2], out ? '#c8b070' : '#ffd250', AU_D)
    for (const x of [-1.6, 0.4, 2.4]) dab(c, hx + x, hy - 6.2, 0.55, 0.55, x === 0.4 ? '#d8443a' : '#3a6ab0')
    // near front leg: planted, raised for the swing, or thrown forward
    if (raise) {
      poly(c, [3.4, -11.4 + by, 5.6, -7 + by, 17.6, -7.6, 18.6, -11.4], AU, AU_D)
      poly(c, [15.4, -9.6, 18.8, -7.6, 22.4, -17.4, 18.8, -18.4], AU, AU_D)
      ell(c, 20.8, -19.4, 3.1, 2.7, AU, AU_D)
      for (const k of [-1.6, 0.4, 2.2]) poly(c, [19.8 + k, -21.2, 20.8 + k, -21.4, 21.2 + k, -23.8], '#fff4d8')
    } else if (swing) {
      poly(c, [4, -11, 7, -7, 17, -3.4, 17.6, -6.4], AU, AU_D)
      ell(c, 18.4, -4.2, 3.2, 2.7, AU, AU_D)
      for (const k of [-1.8, 0, 1.8]) poly(c, [20.6, -4.6 + k, 20.6, -3.6 + k, 23.4, -3.6 + k], '#fff4d8')
      for (const k of [0, 1, 2]) hair(c, [12 + k * 3, -17 + k * 1.6, 18 + k * 2.4, -13 + k * 2, 21 + k * 1.6, -8 + k * 1.8], 0.7, `rgba(255,240,190,${(0.6 - k * 0.15).toFixed(2)})`)
    } else {
      const f = leap ? 5 : coil ? 1.6 : -step
      poly(c, [2.4, -11 + by, 7, -11 + by, 6.8 + f, -1.4, 3.4 + f, -1.4], AU, AU_D)
      hair(c, [4, -9 + by, 4.6 + f * 0.6, -3.6], 0.5, AU_L)
      paw(4.6 + f, 0, AU)
    }
    if (drag) for (let k = 0; k < 4; k++) {
      const u = (t * 1.8 + k / 4) % 1
      hair(c, [hx + 17 - u * 10, hy - 2 + k * 2.4, hx + 13 - u * 8, hy + k * 2], 0.55, 'rgba(255,244,206,0.7)')
    }
    aura(c, mood, t, hx + 1, hy - 11, hx + 9, hy + 1, hx - 9)
  },
  // The Steel Atom: nine polished spheres on tubes, the big one in the middle carries the face; two spheres walk, two swing as fists,
  // the rest float on their struts with rows of little lit windows. It stretches tall and slams flat, blows its spheres apart for the
  // decoy trick, hammers the ground with both fists in the rage; worn out, the frame folds and the steel goes dull
  bruksel: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const rise = on('crush', 'warn') ? 5 : 0
    const slam = on('crush', 'attack')
    const split = b.move === 'decoy' && (b.state === 'warn' || b.state === 'attack')
    const lift = on('quake', 'warn')
    const pound = on('quake', 'attack')
    const fury = !!b.furious
    const ST = out ? '#8a96a2' : '#a6bccc'
    const ST_D = out ? '#4e5a68' : '#4e6a86'
    const ST_L = out ? '#b4bec6' : '#eef8fc'
    const WIN = out ? '#5e6874' : fury ? '#ff7a4a' : '#ffd27a'
    const step = b.state === 'move' ? Math.sin(t * 7) * 1.6 : 0
    const f = (k: number) => (out ? 0 : Math.sin(t * 2.4 + k * 1.3) * 0.5)
    const wide = split ? 1.16 + Math.sin(t * 9) * 0.05 : 1
    const cy = -14 - rise + (out ? 3.4 : slam ? 3 : 0)
    type Ball = [number, number, number]
    const top: Ball = [out ? 3.4 : f(0) * 0.6, cy - 12.4 * wide + (out ? 2.6 : 0), 3.3]
    const shL: Ball = [-9.4 * wide, cy - 7.4 * wide + f(1) + (out ? 4 : 0), 3.2]
    const shR: Ball = [9.4 * wide, cy - 7.4 * wide + f(2) + (out ? 3 : 0), 3.2]
    const arm = (sd: number): Ball => {
      if (lift) return [sd * 11, cy - 14, 3.8]
      if (pound) return [sd * 13, -3.8, 3.8]
      if (out) return [sd * 13.4, -3.6, 3.6]
      if (slam) return [sd * 14, -8, 3.6]
      return [sd * 12.4 * wide, cy + 2.6 + f(sd + 4), 3.6]
    }
    const aL = arm(-1)
    const aR = arm(1)
    const fL: Ball = [-6.2 * (slam || out ? 1.3 : 1) - step, -3.2, 3.2]
    const fR: Ball = [6.2 * (slam || out ? 1.3 : 1) + step, -3.2, 3.2]
    const back: Ball = [0, Math.min(-3.4, cy + 9), 2.8]
    const tube = (a: Ball, q: Ball, w = 2) => {
      hair(c, [a[0], a[1], q[0], q[1]], w + 1, '#34465a')
      hair(c, [a[0], a[1], q[0], q[1]], w, ST_D)
      hair(c, [a[0] - 0.4 * LIT, a[1] - 0.4, q[0] - 0.4 * LIT, q[1] - 0.4], w * 0.36, ST_L)
    }
    const ball = ([x, y, r]: Ball, windows = true) => {
      ell(c, x, y, r, r, ST, ST_D)
      gloss(c, x, y, -r * 0.36 * LIT, -r * 0.42, r * 0.34, out ? 0.3 : 0.8)
      hair(c, [x - r * 0.86, y + r * 0.26, x, y + r * 0.44, x + r * 0.86, y + r * 0.26], 0.35, ST_D)
      if (windows) for (const k of [-0.5, 0, 0.5]) rect(c, x + k * r - 0.35, y + r * (0.62 - Math.abs(k) * 0.16), 0.75, 0.75, WIN)
    }
    const mid: Ball = [0, cy, 7.6]
    // frame behind the core
    tube(top, shL)
    tube(top, shR)
    tube(shL, aL, 1.7)
    tube(shR, aR, 1.7)
    tube(mid, back)
    ball(back)
    tube(mid, fL, 2.4)
    tube(mid, fR, 2.4)
    tube(mid, shL, 2.2)
    tube(mid, shR, 2.2)
    tube(mid, top, 2.2)
    ball(fL)
    ball(fR)
    ball(shL)
    ball(shR)
    ball(top)
    // the antenna on the top sphere
    hair(c, [top[0], top[1] - 3, top[0] + (out ? 2.4 : 0.2), top[1] - 5.6], 0.7, '#34465a')
    dab(c, top[0] + (out ? 2.4 : 0.2), top[1] - 5.8, 0.8, 0.8, fury && !out ? '#ff5a3a' : '#e8483a')
    // the core sphere: riveted seams, a visor band for the eyes, a slotted jaw
    ell(c, 0, cy, 7.6, 7.6, ST, ST_D)
    hair(c, [-6.6, cy - 3.6, 0, cy - 5, 6.6, cy - 3.6], 0.4, ST_D)
    hair(c, [-6.8, cy + 2.8, 0, cy + 4.4, 6.8, cy + 2.8], 0.4, ST_D)
    gloss(c, 0, cy, -2.8 * LIT, -4.6, 2, out ? 0.25 : 0.75)
    for (const k of [-5, -2.4, 2.6, 5.2]) dab(c, k, cy - 4 - (5 - Math.abs(k)) * 0.14, 0.35, 0.35, '#dce8f0')
    const ex = 1.4
    blob(c, () => c.roundRect(ex - 5.6, cy - 2.8, 11.2, 4.6, 2.2), '#22303e')
    eye(c, ex - 2.5, cy - 0.5, 1.8, mood, t, out ? '#c8d4dc' : '#ffe6a8')
    eye(c, ex + 2.7, cy - 0.5, 1.8, mood, t, out ? '#c8d4dc' : '#ffe6a8')
    mouth(c, ex + 0.2, cy + 4.4, 2, mood, t, '#22303e')
    ball(aL)
    ball(aR)
    if (split) for (let k = 0; k < 6; k++) {
      const a = t * 4 + k * 1.047
      dab(c, Math.cos(a) * 16, cy + Math.sin(a) * 11, 0.7, 0.7, k % 2 ? '#ffe6a8' : '#bfe6fa')
    }
    if (slam || pound) for (const sd of [-1, 1]) for (const k of [0, 1]) dab(c, sd * (13 + k * 4), -1.2, 2.4 - k * 0.6, 0.9, `rgba(214,206,190,${0.5 - k * 0.2})`)
    aura(c, mood, t, 6.6, cy - 8, 9, cy + 4, -9)
  },
  // The Bursting Snowman: three packed cotton balls on a scorched hem, a battered top hat with a sputtering fuse, a carrot, a clay pipe and a
  // birch broom. Firecrackers glow through its stitched seams, brighter before the spark rain and in the rage; it squashes low before
  // the leap and stretches in the air. Worn out, the fuse smokes, the hat slips over one eye and the bottom ball melts into a puddle
  zurih: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const crouch = on('lunge', 'warn')
    const air = b.y < b.floor - b.h - 2
    const rain = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const split = b.move === 'decoy' && (b.state === 'warn' || b.state === 'attack')
    const fury = !!b.furious
    const SN = out ? '#d2dbe2' : '#eef4f8'
    const SN_D = out ? '#7c8a9a' : '#8ba0bc'
    const HAT = '#3c3a52'
    const HAT_D = '#1e1c2e'
    const hot = out ? 0 : rain ? 0.75 + Math.sin(t * 22) * 0.25 : fury ? 0.55 + Math.sin(t * 9) * 0.2 : 0.22 + Math.sin(t * 3) * 0.08
    const sq = crouch ? 0.8 : out ? 0.84 : air ? 1.08 : 1 + Math.sin(t * 2.6) * 0.012
    const wide = crouch ? 1.12 : air ? 0.95 : 1
    const sway = b.state === 'move' ? Math.sin(t * 6) * 1 : split ? Math.sin(t * 26) * 0.8 : 0
    // puddle of the melting hem
    if (out) {
      dab(c, 0.6, -0.5, 14, 1.5, 'rgba(150,196,224,0.75)')
      dab(c, -4, -0.8, 5, 0.6, 'rgba(240,250,255,0.8)')
    }
    const by = -6.6 * sq
    const my = -15.4 * sq
    const hy = -22.8 * sq + (out ? 0.8 : 0)
    const hx = 1.4 + sway * 0.7 + (out ? 1.6 : 0)
    // broom behind the back, lifted for the rain
    const up = rain ? 7 : 0
    const bx = -11.4 * wide
    hair(c, [bx + 1, -3 - up * 0.6, bx - 2.6, -20 - up], 2.1, '#5a3a26')
    hair(c, [bx + 0.7, -3 - up * 0.6, bx - 2.9, -20 - up], 0.8, '#c08a54')
    for (const k of [-2.4, -1.2, 0, 1.2, 2.4]) hair(c, [bx - 2.4, -18.6 - up, bx - 3 + k * 1.3, -26 - up - (2.4 - Math.abs(k))], 1, k % 2.4 ? '#a87440' : '#7a5230')
    hair(c, [bx - 4, -20 - up, bx - 1.2, -20.2 - up], 1.1, '#c83a36')
    // twig arms
    hair(c, [-6 * wide, my - 0.6, -9.4 * wide, my + 0.6 - up * 0.3, bx - 0.6, -12 - up * 0.8], 1.5, '#5a3a26')
    const ay = out ? 5 : crouch ? 3 : rain ? -8 : Math.sin(t * 3) * 0.8
    hair(c, [6.4 * wide, my - 0.6, 10 * wide, my + 0.4 + ay * 0.5, 12.6 * wide, my - 1.6 + ay], 1.5, '#5a3a26')
    for (const [dx, dy] of [[1.9, -1.8], [2.4, 0.2], [0.6, -2.6]] as const) hair(c, [12.6 * wide, my - 1.6 + ay, 12.6 * wide + dx, my - 1.6 + ay + dy], 0.9, '#5a3a26')
    const ball = (x: number, y: number, rx: number, ry: number) => {
      ell(c, x, y, rx, ry, SN, SN_D)
      dab(c, x + rx * 0.3 * LIT, y + ry * 0.42, rx * 0.6, ry * 0.42, 'rgba(122,146,184,0.28)')
      gloss(c, x, y, -rx * 0.38 * LIT, -ry * 0.46, rx * 0.3, out ? 0.25 : 0.7)
    }
    /** a stitched seam with embers behind it */
    const seam = (pts: number[]) => {
      if (hot > 0.05) hair(c, pts, 2.6, `rgba(255,150,50,${(hot * 0.5).toFixed(2)})`)
      hair(c, pts, 0.9, hot > 0.3 ? '#ff7a2a' : '#7a5a50')
      if (hot > 0.5) hair(c, pts, 0.4, '#fff0a0')
      for (let i = 0; i + 3 < pts.length; i += 2) {
        const mx = (pts[i] + pts[i + 2]) / 2
        const mz = (pts[i + 1] + pts[i + 3]) / 2
        hair(c, [mx - 0.8, mz - 1, mx + 0.8, mz + 1], 0.45, '#4a3a44')
      }
    }
    ball(sway * 0.2, by, 10.8 * wide * (out ? 1.12 : 1), 6.8 * sq)
    // scorched hem and logs' ash
    for (const k of [-7.4, -3.4, 1, 5.4, 8]) dab(c, k * wide, -1.4 - (Math.abs(k) % 2) * 0.5, 2, 0.9, 'rgba(74,58,66,0.5)')
    seam([-7.6 * wide, by - 2.4, -5 * wide, by + 0.4, -6 * wide, by + 3.2])
    seam([4.4 * wide, by - 3.4, 6.8 * wide, by - 0.8, 5 * wide, by + 2.2, 7 * wide, by + 3.6])
    ball(sway * 0.45, my, 7.9 * wide, 5.6 * sq)
    seam([-5.2 * wide, my - 1.6, -3 * wide, my + 0.8, -4 * wide, my + 3])
    for (const [k, x] of [[-1.8, 2], [1.4, 2.4]] as const) ell(c, x + sway * 0.45, my + k, 0.9, 0.9, '#3c3a52', HAT_D)
    // guild scarf, blue and white, one end flying
    const fly = air ? -3 : Math.sin(t * 3.4) * 0.8
    poly(c, [-4.6 + sway * 0.5, my - 4.6 * sq, -11 + sway * 0.4, my - 2.6 + fly, -10.4 + sway * 0.4, my + 0.6 + fly, -4 + sway * 0.5, my - 2.2 * sq], '#2f6cb4', '#1a3a66')
    hair(c, [-10.7 + sway * 0.4, my - 1 + fly, -4.6 + sway * 0.5, my - 3.4 * sq], 0.9, '#f6f8fa')
    ball(hx, hy, 6.3, 5.7)
    blob(c, () => c.roundRect(hx - 6, hy + 3, 11.6, 2.9, 1.4), '#2f6cb4', shade('#1a3a66', 0.8, -0.8))
    for (const k of [-4, -1, 2, 5]) hair(c, [hx + k - 0.6, hy + 3.2, hx + k - 1.2, hy + 5.6], 0.9, '#f6f8fa')
    // face: coal eyes, carrot, grin, pipe
    eye(c, hx - 0.7, hy - 1.1, 1.65, mood, t)
    eye(c, hx + 3.5, hy - 1.1, 1.65, mood, t)
    mouth(c, hx + 1.6, hy + 2.7, 1.5, mood, t)
    poly(c, [hx + 1.1, hy - 0.1, hx + 7.8, hy + 1 + (out ? 1.4 : 0), hx + 1.3, hy + 1.9], '#f08430', '#a8440e')
    hair(c, [hx + 3, hy + 0.4, hx + 3.2, hy + 1.2], 0.4, '#a8440e')
    dab(c, hx - 3, hy + 1.2, 1.2, 0.8, 'rgba(255,150,140,0.45)')
    if (!out) {
      hair(c, [hx + 3.4, hy + 3, hx + 7, hy + 4], 0.8, '#8a5a3a')
      poly(c, [hx + 6, hy + 1.9, hx + 8.8, hy + 1.9, hx + 8.4, hy + 4.7, hx + 6.4, hy + 4.7], '#a06a40', '#5a3420')
    }
    // the hat: band, dent, fuse
    c.save()
    c.translate(hx - 0.3, hy - 4)
    c.rotate((out ? 0.42 : -0.1) + (split ? Math.sin(t * 24) * 0.05 : 0))
    poly(c, [-4, -0.4, -4.4, -7.6, 4.2, -8, 3.9, -0.4], HAT, HAT_D)
    poly(c, [-4.05, -1, -4.2, -3, 4, -3, 3.95, -1], '#c83a36')
    hair(c, [-2.8 * LIT, -6.8, -2.6 * LIT, -3.6], 0.9, 'rgba(255,236,206,0.4)')
    ell(c, 0, -0.2, 7, 1.5, HAT, HAT_D)
    hair(c, [-5.4, -0.9, 0, -1.4, 4.6, -1], 0.5, 'rgba(255,236,206,0.45)')
    for (const x of [-2.2, 0.2]) poly(c, [x - 0.8, -7.6, x + 0.8, -7.6, x + 0.8, -10.4, x - 0.8, -10.4], '#e0483c', '#7a1a1c')
    const fx = 3.6
    const fy = out ? -10 : -12.6
    hair(c, [2, -7.8, 3.8, -9.4, fx - 0.6, -10.8, fx, fy], 0.8, '#c8b48a')
    if (out) {
      for (const k of [0, 1, 2]) {
        const u = (t * 0.5 + k / 3) % 1
        dab(c, fx + Math.sin(u * 5 + k) * 1.4, fy - 1 - u * 7, 0.8 + u * 1.3, 0.7 + u, `rgba(170,170,184,${(0.6 * (1 - u)).toFixed(2)})`)
      }
    } else {
      const q = 1.5 + Math.sin(t * 27) * 0.4 + hot
      dab(c, fx, fy, q * 1.8, q * 1.8, 'rgba(255,170,60,0.35)')
      for (let k = 0; k < 6; k++) {
        const a = k * 1.047 + t * 5
        hair(c, [fx, fy, fx + Math.cos(a) * q * 1.6, fy + Math.sin(a) * q * 1.6], 0.5, k % 2 ? '#fff0a8' : '#ff8a2a')
      }
      dab(c, fx, fy, 0.9, 0.9, '#fffbe0')
    }
    c.restore()
    if (rain) for (let k = 0; k < 7; k++) {
      const u = (t * 1.5 + k / 7) % 1
      dab(c, hx + (k - 3) * 2.8 * u * 1.5, hy - 12 - u * 9, 0.8 * (1.2 - u), 0.8 * (1.2 - u), k % 2 ? '#fff0a8' : '#ff8a2a')
    }
    aura(c, mood, t, hx + 1, hy - 14, hx + 9, hy + 2, hx - 9)
  },
  // The Stone Gargoyle Lizard: a marine iguana cut from the basilica's grey andesite: low heavy body, a comb of stone spines, chisel scales,
  // moss in the joints and a rain-spout mouth. The tail rears over its back for the lash and comes down in front; for the curtains it lifts
  // its crest and the rose-window colours run through it; in the rage the cracks glow. Worn out, it lies flat with the comb drooping
  kito: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const raise = on('swipe', 'warn')
    const lash = on('swipe', 'attack')
    const rose = b.move === 'squeeze' && (b.state === 'warn' || b.state === 'attack')
    const port = b.move === 'teleport' && (b.state === 'warn' || b.state === 'attack')
    const fury = !!b.furious
    const ST = out ? '#8c7a6a' : '#a87f5c'
    const ST_D = out ? '#4c4648' : '#4a3030'
    const ST_L = out ? '#aca49c' : '#ffe6b8'
    const FAR = '#74543f'
    const MOSS = '#7a9a52'
    const low = out ? 2.6 : 0
    const step = b.state === 'move' ? Math.sin(t * 7) * 1.6 : 0
    const w = Math.sin(t * 2.2)
    // tail
    const keys = raise
      ? [[-9, -7], [-16, -9], [-18, -18], [-11, -26 + w * 0.5], [-3, -27 + w]]
      : lash
        ? [[-9, -8], [-13, -17], [-3, -26], [12, -22], [21, -6]]
        : out
          ? [[-9, -4], [-14, -2.4], [-18, -1.6], [-21, -1.4]]
          : [[-9, -7], [-14, -4], [-18, -6 + w], [-19, -12 + w * 1.6], [-15.4, -14.6 + w * 2]]
    const T = tubeOf(keys, keys.length === 5 ? [3.4, 2.7, 2.1, 1.6, 0.8] : [3.4, 2.4, 1.6, 0.8])
    const drawTail = () => {
      // spines first, so their roots sit under the tube
      for (let i = 4; i < T.P.length - 2; i += 3) {
        const [x, y] = T.P[i]
        const [nx, ny] = T.N[i]
        const r = T.R[i]
        poly(c, [x - ny * 1.1, y + nx * 1.1, x + nx * (r + 2.2), y + ny * (r + 2.2), x + ny * 1.1, y - nx * 1.1], ST_L, ST_D)
      }
      blob(c, () => tubePath(c, T), ST, shade(ST_D, 0.8, -1))
      for (let i = 3; i < T.P.length - 2; i += 2) {
        const [x, y] = T.P[i]
        const [nx, ny] = T.N[i]
        const r = T.R[i] * 0.8
        hair(c, [x + nx * r, y + ny * r, x - nx * r, y - ny * r], 0.35, ST_D)
      }
      // the lit side of the tube
      const rim: number[] = []
      for (let i = 1; i < T.P.length - 1; i++) rim.push(T.P[i][0] + T.N[i][0] * T.R[i] * 0.62, T.P[i][1] + T.N[i][1] * T.R[i] * 0.62)
      hair(c, rim, out ? 0.5 : 0.9, out ? 'rgba(236,220,192,0.4)' : 'rgba(255,232,186,0.75)')
    }
    if (!lash) drawTail()
    const leg = (x: number, front: boolean, fill: string, s: number) => {
      const kx = front ? x + 2.4 : x - 2.4
      poly(c, [x - 2, -7 + low, x + 2, -7 + low, kx + 1.6, -4.4 + low * 0.5, x + s + 1.2, -1.2, x + s - 1.4, -1.2, kx - 1.4, -4.2 + low * 0.5], fill, ST_D)
      ell(c, x + s + 0.8, -1, 2.6, 1.1, fill, ST_D)
      for (const k of [1.4, 2.6, 3.6]) poly(c, [x + s + k - 0.5, -1.5, x + s + k + 0.4, -1.5, x + s + k + 0.9, -0.1], '#3e4454')
    }
    leg(-6, false, FAR, -step)
    leg(6.4, true, FAR, step)
    // comb of stone spines along the back; coloured glass light in the squeeze
    const GLASS = ['#e8564a', '#f2b840', '#4ab8c8', '#8a62d0']
    // at rest the panes are only a tint in the stone
    const GLASS_CALM = ['#ec7c62', '#fac460', '#74d0cc', '#b48ae0']
    for (let k = 0; k < 8; k++) {
      const x = -9.6 + k * 2.5
      const y = -12 - Math.sin(((k + 1) / 9) * Math.PI) * 2.6 + low
      const h = (3 + Math.sin(((k + 1) / 9) * Math.PI) * 3) * (out ? 0.6 : rose || raise ? 1.3 : 1)
      poly(c, [x - 1.5, y + 1.6, x - (out ? 2.6 : 1) + w * 0.12, y - h, x + 1.5, y + 1.4], out ? ST_L : rose ? GLASS[k % 4] : GLASS_CALM[k % 4], ST_D)
    }
    // body
    blob(c, () => {
      c.moveTo(-11.6, -7 + low)
      c.quadraticCurveTo(-9, -13 + low, -1, -14.4 + low - (out ? 0 : w * 0.2))
      c.quadraticCurveTo(7.4, -14.6 + low, 10.4, -9.6 + low)
      c.quadraticCurveTo(9, -3.4 + low * 0.4, 0, -3 + low * 0.4)
      c.quadraticCurveTo(-8, -3 + low * 0.4, -11.6, -7 + low)
    }, ST, shade(ST_D, 1.2, -2.2))
    dab(c, -4 * LIT, -12.4 + low, 4, 0.9, ST_L)
    // rim light along the back and the brow side: keeps the stone apart from the blue cobbles
    hair(c, [-10.6, -8.8 + low, -8, -11.4 + low, -1, -13.6 + low, 6, -13.2 + low], out ? 0.6 : 1, out ? 'rgba(236,220,192,0.4)' : 'rgba(255,232,186,0.85)')
    // chiselled scales
    for (let j = 0; j < 2; j++) for (let k = 0; k < 6; k++) hair(c, [-8 + k * 2.8 + j * 1.4, -10 + j * 2.8 + low, -6.9 + k * 2.8 + j * 1.4, -9 + j * 2.8 + low, -5.8 + k * 2.8 + j * 1.4, -10 + j * 2.8 + low], 0.4, ST_D)
    // cracks: dark, lit from inside in the rage
    const CR = fury && !out ? '#ff8a3a' : '#3e4454'
    hair(c, [-6.4, -12.6 + low, -4.8, -9.6 + low, -6, -7.4 + low, -4.4, -4.8 + low], fury ? 0.9 : 0.5, CR)
    hair(c, [3, -13.6 + low, 1.8, -10.6 + low, 3.4, -8.4 + low], fury ? 0.8 : 0.45, CR)
    for (const [x, y, q] of [[-8.6, -9.8, 1.7], [0.4, -13.6, 2], [5, -5, 1.4]] as const) {
      dab(c, x, y + low, q, q * 0.5, MOSS)
      dab(c, x - q * 0.3 * LIT, y - 0.2 + low, q * 0.5, q * 0.24, '#a4bc74')
    }
    leg(-7.6, false, ST, step)
    leg(4.4, true, ST, -step)
    // head: blunt snout, heavy brow, throat fan
    const hx = 11
    const hy = -14.6 + low * 1.5 + (out ? 2 : w * 0.3) - (rose ? 1 : 0)
    poly(c, [5, -13.6 + low, 8, -17 + low, 12, hy + 2, 9.4, -7.6 + low, 6, -8 + low], ST, ST_D)
    poly(c, [8, hy + 3.4, 12.4, hy + 3.6, 11.6, hy + 7.4, 9.6, hy + 6.4, 8.6, hy + 8.2], rose && !out ? '#e8564a' : FAR, ST_D)
    for (let k = 0; k < 4; k++) poly(c, [hx - 5.4 + k * 1.9, hy - 3.2 - k * 0.3, hx - 5.6 + k * 1.9, hy - 7 + k * 0.4, hx - 3.4 + k * 1.9, hy - 3.8 - k * 0.2], ST_L, ST_D)
    const gape = lash || raise || rose ? 1.6 : out ? 1 : 0.3
    poly(c, [hx - 2, hy + 1.6, hx + 7, hy + 1.8 + gape * 0.6, hx + 6.4, hy + 3.4 + gape, hx - 1, hy + 4], FAR, ST_D)
    if (gape > 0.8) poly(c, [hx, hy + 1.4, hx + 7, hy + 1.4, hx + 6.6, hy + 2.4 + gape * 0.6, hx + 0.6, hy + 2.8], fury ? '#ff8a3a' : '#3a2a3a')
    blob(c, () => {
      c.moveTo(hx - 4.6, hy + 2.6)
      c.quadraticCurveTo(hx - 5.4, hy - 4.4, hx + 0.4, hy - 4.6)
      c.quadraticCurveTo(hx + 4.4, hy - 4.2, hx + 6, hy - 2)
      c.quadraticCurveTo(hx + 8.6, hy - 1, hx + 7.8, hy + 1.8)
      c.quadraticCurveTo(hx + 2, hy + 2.8, hx - 4.6, hy + 2.6)
    }, ST, shade(ST_D, 0.8, -1.2))
    dab(c, hx + 1.4, hy - 3.4, 2, 0.6, ST_L)
    hair(c, [hx - 4, hy - 2, hx - 2.4, hy - 3.8, hx + 0.6, hy - 4, hx + 4, hy - 3.2, hx + 6, hy - 1.6], out ? 0.5 : 0.9, 'rgba(255,232,186,0.75)')
    dab(c, hx + 7, hy - 0.2, 0.55, 0.45, '#3a3a4a')
    dab(c, hx + 5.6, hy - 0.8, 0.45, 0.4, '#3a3a4a')
    for (const k of [0.6, 2.4, 4.2]) poly(c, [hx + k, hy + 2, hx + k + 1, hy + 2, hx + k + 0.5, hy + 3.2], '#e6eaea')
    dab(c, hx - 2.8, hy + 0.8, 1.2, 1.2, ST_D)
    dab(c, hx - 2.9, hy + 0.6, 0.8, 0.8, ST_L)
    eye(c, hx + 3.9, hy - 2.7, 1.4, mood, t, '#2e3040')
    eye(c, hx + 0.4, hy - 1.8, 2, mood, t, '#2e3040')
    // the rain spout still drips
    if (!out) {
      const u = (t * 0.9) % 1
      dab(c, hx + 7, hy + 3.4 + u * 9, 0.5, 0.8, `rgba(170,214,236,${(0.8 * (1 - u)).toFixed(2)})`)
    }
    if (lash) {
      drawTail()
      for (const k of [0, 1, 2]) hair(c, [2 + k * 4, -29 + k * 1.4, 14 + k * 2.6, -25 + k * 2.4, 22 + k * 1.4, -14 + k * 2.6], 0.7, `rgba(230,236,240,${(0.6 - k * 0.15).toFixed(2)})`)
    }
    if (port) for (let k = 0; k < 8; k++) {
      const a = t * 5 + k * 0.785
      const q = 11 + Math.sin(t * 7 + k) * 2
      shard(c, Math.cos(a) * q * 1.2, -9 + Math.sin(a) * q * 0.7, 1.3, a, k % 2 ? ST_L : '#ffb060')
    }
    aura(c, mood, t, hx, hy - 8, hx + 10, hy + 1)
  },
  // The Night Raccoon: a round grey raccoon with a black mask and a fat ringed tail, a dented bin lid on its arm like a shield. It flattens
  // before the pounce, whirls its tail for the split, holds a tied bag overhead before the throw, whistles its kits in the rage with
  // glowing eyes and raised fur. Worn out, it sits with the lid on its head and its tongue out
  toronto: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const crouch = on('lunge', 'warn')
    const lift = on('throw', 'warn')
    const toss = on('throw', 'attack')
    const split = b.move === 'decoy' && (b.state === 'warn' || b.state === 'attack')
    const call = b.move === 'summon' && (b.state === 'warn' || b.state === 'attack')
    const fury = !!b.furious
    const FUR = out ? '#8c8890' : '#948c9a'
    const FUR_D = '#443e50'
    const FUR_L = out ? '#b4b0b6' : '#ccc4cc'
    const MASK = '#2a2634'
    const CREAM = '#f0e6dc'
    const low = crouch ? 3 : out ? 1.6 : 0
    const step = b.state === 'move' ? Math.sin(t * 8) * 1.8 : 0
    const breath = Math.sin(t * 2.6) * 0.3
    // ringed tail: seven tapering bands along a curve
    const w = split ? Math.sin(t * 20) * 2.6 : Math.sin(t * 2.4) * 1.1
    const keys = out ? [[-7, -4], [-12, -2.6], [-17, -2.4], [-21, -3]] : [[-7, -5 + low * 0.5], [-13, -5 + low * 0.4], [-17.4, -10 + w], [-17 + w * 0.5, -17 + w], [-13 + w, -21.4 + w * 0.6]]
    const TT = tubeOf(keys, keys.length === 5 ? [2.6, 3.8, 4.2, 3.6, 1.1] : [2.6, 3.6, 3.4, 1.1])
    blob(c, () => tubePath(c, TT), FUR, shade(FUR_D, 1, -1.2))
    const n = TT.P.length
    for (let i = 3; i < n - 1; i += 4) {
      const j = Math.min(n - 1, i + 2)
      const e = (q: number, sd: number) => [TT.P[q][0] + TT.N[q][0] * TT.R[q] * 0.94 * sd, TT.P[q][1] + TT.N[q][1] * TT.R[q] * 0.94 * sd]
      poly(c, [...e(i, 1), ...e(j, 1), ...e(j, -1), ...e(i, -1)], MASK)
    }
    const rim: number[] = []
    for (let i = 2; i < n - 1; i++) rim.push(TT.P[i][0] + TT.N[i][0] * TT.R[i] * 0.66, TT.P[i][1] + TT.N[i][1] * TT.R[i] * 0.66)
    hair(c, rim, 0.8, 'rgba(255,238,220,0.45)')
    // back leg and far arm
    const foot = (x: number, s: number) => {
      ell(c, x + s, -1.3, 3.2, 1.4, MASK, '#14121c')
      for (const k of [1.6, 2.6]) hair(c, [x + s + k, -1.8, x + s + k + 0.5, -0.6], 0.4, '#6a6478')
    }
    ell(c, -4.4, -4.6 + low * 0.4, 4.2, 4.2, '#7c7484', FUR_D)
    foot(-4 - (crouch ? 1.6 : 0), -step * 0.8)
    foot(4.6 + (crouch ? 1.4 : 0), step * 0.8)
    // body: pear, cream belly, tufts
    blob(c, () => {
      c.moveTo(-8.8, -3.4 + low * 0.4)
      c.quadraticCurveTo(-9.6, -11 + low, -3.6, -14.4 + low - breath)
      c.quadraticCurveTo(2.6, -16.4 + low - breath, 6.4, -12.4 + low)
      c.quadraticCurveTo(9.4, -7.4 + low * 0.6, 7.6, -2.6)
      c.quadraticCurveTo(0, -0.6, -8.8, -3.4 + low * 0.4)
    }, FUR, shade(FUR_D, 1.4, -1.8))
    dab(c, 3, -6.4 + low * 0.6, 4, 4.4, CREAM)
    for (const [x, y] of [[-6.4, -10], [-7, -7], [-4.4, -12.4], [-3.6, -8]] as const) hair(c, [x, y + low * 0.8, x - 1.2, y + 1.7 + low * 0.8], 0.5, FUR_D)
    hair(c, [-8, -9 + low, -5.8, -12.2 + low, -2.6, -14 + low], 1, 'rgba(255,238,220,0.6)')
    if (fury && !out) for (const [x, y] of [[-8, -11], [-5.6, -13.6], [-2.8, -15]] as const) poly(c, [x - 0.8, y + 1.2 + low, x - 2, y - 1.8 + low, x + 1.2, y + 0.2 + low], FUR_L, FUR_D)
    // head: wide cheeks, two ears, mask with cream brows, long snout
    const hx = 3.6 + (crouch ? 2 : 0) + (out ? 0.6 : 0)
    const hy = -15.6 + low * 1.4 + (out ? 1 : 0) - breath * 0.6 - (call ? 1 : 0)
    for (const x of [-4.8, 4]) {
      ell(c, hx + x, hy - 4.8, 2.3, 2.5, FUR, FUR_D)
      dab(c, hx + x + 0.2, hy - 4.5, 1.2, 1.5, '#4e4658')
      hair(c, [hx + x - 1.4, hy - 6.2, hx + x, hy - 7], 0.6, CREAM)
    }
    blob(c, () => {
      c.moveTo(hx - 8.4, hy + 1.8)
      c.quadraticCurveTo(hx - 6.8, hy - 5.8, hx - 0.4, hy - 6)
      c.quadraticCurveTo(hx + 6, hy - 5.8, hx + 7.4, hy + 1.8)
      c.lineTo(hx + 4.8, hy + 2.8)
      c.quadraticCurveTo(hx + 0.4, hy + 6, hx - 4.8, hy + 3.4)
    }, FUR, shade(FUR_D, 1, -1.4))
    poly(c, [hx - 7.4, hy + 0.6, hx - 3.4, hy - 3.6, hx + 5, hy - 3.6, hx + 7, hy + 1.2, hx + 3.4, hy + 2.6, hx - 3.4, hy + 2.6], CREAM)
    blob(c, () => {
      c.moveTo(hx - 7.4, hy + 2)
      c.quadraticCurveTo(hx - 4.8, hy - 3.2, hx - 1.6, hy - 2.6)
      c.lineTo(hx + 0.8, hy - 1.4)
      c.lineTo(hx + 3, hy - 2.6)
      c.quadraticCurveTo(hx + 6, hy - 2.6, hx + 7, hy + 1.6)
      c.quadraticCurveTo(hx + 4, hy + 2.4, hx + 1.8, hy + 1)
      c.quadraticCurveTo(hx - 2, hy + 3, hx - 7.4, hy + 2)
    }, MASK)
    hair(c, [hx + 0.8, hy - 5.4, hx + 0.8, hy - 1.6], 1, MASK)
    ell(c, hx + 2.4, hy + 2.9, 3.1, 2.1, CREAM, '#a89a94')
    ell(c, hx + 4.4, hy + 1.6, 1.2, 0.9, '#1c1822', '#0e0c14')
    dab(c, hx + 4, hy + 1.3, 0.4, 0.25, 'rgba(255,255,255,0.8)')
    if (fury && !out) for (const x of [-2.6, 3]) dab(c, hx + x, hy - 0.4, 2.7, 2.4, 'rgba(255,196,80,0.4)')
    eye(c, hx - 2.6, hy - 0.4, 1.75, mood, t, '#f0e6dc')
    eye(c, hx + 3, hy - 0.6, 1.65, mood, t, '#f0e6dc')
    mouth(c, hx + 2.2, hy + 4.3, call ? 1.7 : 1.3, mood, t)
    for (const k of [0, 1]) hair(c, [hx - 0.6, hy + 3 + k, hx - 3.8, hy + 3.4 + k * 1.3], 0.3, 'rgba(255,250,240,0.8)')
    // the bin lid: a shield on the near arm, a hat when it is worn out
    const lid = (x: number, y: number, rot: number, q = 1) => {
      c.save()
      c.translate(x, y)
      c.rotate(rot)
      c.scale(q, q)
      ell(c, 0, 0, 5.4, 5, '#8f9ca8', '#3e4854')
      hair(c, [-3.4, -2.2, -1.4, -3.6, 1.4, -3.6], 0.9, 'rgba(240,248,252,0.8)')
      ell(c, 0, 0, 3.5, 3.2, '#a8b4be', '#5e6a76')
      hair(c, [-1.6, 0, -1.4, -1.3, 1.4, -1.3, 1.6, 0], 0.9, '#46505c')
      hair(c, [2.4, 1.6, 3.6, 3], 0.5, '#5e6a76')
      c.restore()
    }
    if (out) {
      c.save()
      c.translate(hx - 0.6, hy - 6)
      c.rotate(-0.16)
      ell(c, 0, 0, 7, 1.7, '#8f9ca8', '#3e4854')
      blob(c, () => {
        c.moveTo(-5, -0.6)
        c.quadraticCurveTo(0, -5, 5, -0.6)
      }, '#a8b4be', shade('#5e6a76', 0.8, -0.8))
      hair(c, [-1.2, -2.8, -1, -4, 1, -4, 1.2, -2.8], 0.8, '#46505c')
      c.restore()
      for (const x of [-1, 7]) hair(c, [x, -6, x + 1.6, -2.4], 2.4, FUR_D)
    } else if (lift || toss) {
      // both paws up with a tied bag, or empty after the swing
      const py = lift ? -25 + Math.sin(t * 24) * 0.4 : -13
      const px = lift ? 1.4 : 11
      for (const x of [-3.4, 6]) {
        hair(c, [x, -11, lift ? x - 0.4 : x + 4, lift ? -20 : -13], 2.8, FUR_D)
        ell(c, lift ? x - 0.4 : x + 5, lift ? -21 : -13.2, 1.5, 1.4, MASK, '#14121c')
      }
      if (lift) {
        blob(c, () => {
          c.moveTo(px - 5.6, py + 2.8)
          c.quadraticCurveTo(px - 6.4, py - 3, px - 0.8, py - 4)
          c.quadraticCurveTo(px + 6.4, py - 3.4, px + 5.6, py + 2.8)
          c.quadraticCurveTo(px, py + 4.6, px - 5.6, py + 2.8)
        }, '#4c5a78', shade('#262e46', 1, -1.2))
        poly(c, [px - 1.8, py - 3.8, px - 2.8, py - 6.6, px, py - 5.4, px + 2.4, py - 6.8, px + 1, py - 3.8], '#5e6e90', '#262e46')
        hair(c, [px - 3.4, py - 0.6, px - 2, py - 2.4], 0.8, 'rgba(226,236,250,0.7)')
      }
    } else {
      hair(c, [-3.6, -11 + low, -6.2, -7.4 + low * 0.6, -3, -5.6 + low * 0.4], 2.8, FUR_D)
      hair(c, [6, -10.6 + low, 9.2, -8.6 + low * 0.7], 2.8, FUR_D)
      lid(9.4 + (split ? Math.sin(t * 18) : 0), -7.8 + low * 0.6, split ? t * 8 : 0.12, 0.96)
    }
    if (call) for (const k of [0, 1]) {
      c.beginPath()
      c.arc(hx + 6, hy + 4, 3 + k * 2.4 + (t * 5) % 1.6, -0.7, 0.7)
      c.lineWidth = 0.7
      c.strokeStyle = 'rgba(255,240,200,0.75)'
      c.stroke()
    }
    aura(c, mood, t, hx, hy - (out ? 11 : 8), hx + 10, hy + 1, hx - 10)
  },
  // Aynalı Diablada: Oruro ve La Paz karnavalının dans eden şeytanı: kızıl maske, ayna göz ve ayna döşlük, kıvrık boynuz, tepesinde ejderha
  lapaz: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const air = b.y < b.floor - b.h - 2
    const crouch = (on('crush', 'warn') || on('lunge', 'warn')) && !air
    const beam = b.move === 'squeeze' && (b.state === 'warn' || b.state === 'attack')
    const fury = !!b.furious
    const RED = out ? '#c0504a' : '#e03a32'
    const RED_D = '#7a1424'
    const RED_L = out ? '#e08a78' : '#ff7a5a'
    const GOLD = out ? '#d8b060' : '#f8c23a'
    const GOLD_D = '#8a4e14'
    const TEAL = out ? '#4a9a9c' : '#22b2b4'
    const TEAL_D = '#0e4e5e'
    const PINK = '#f04a90'
    const WHITE = '#fff6e6'
    const MIR = '#d4f0fa'
    const low = crouch ? 3.4 : out ? 2 : 0
    const dance = b.state === 'move' ? Math.sin(t * 9) : 0
    const step = dance * 1.7
    const bob = b.state === 'move' ? Math.abs(Math.cos(t * 9)) * -0.8 : Math.sin(t * 2.4) * 0.3
    const flash = beam ? 0.5 + 0.5 * Math.sin(t * 18) : 0
    /** one mirror disc in a gold ring, light upper left */
    const mirror = (x: number, y: number, r: number) => {
      ell(c, x, y, r, r, GOLD, GOLD_D)
      dab(c, x, y, r * 0.72, r * 0.72, beam ? '#ffffff' : MIR)
      dab(c, x + r * 0.2, y + r * 0.24, r * 0.4, r * 0.36, beam ? '#fff2b0' : '#7ab8d8')
      dab(c, x - r * 0.26, y - r * 0.28, r * 0.24, r * 0.18, '#ffffff')
      if (beam) spark(c, x, y, r * (1.5 + flash), t * 2, 'rgba(255,250,214,0.75)')
    }
    // cape: turquoise with a gold sun hem, swings behind the dance
    const sw = air ? -3 : Math.sin(t * 3) * 0.8 - dance * 0.8
    blob(c, () => {
      c.moveTo(-6, -13 + low)
      c.quadraticCurveTo(-13 + sw, -9 + low * 0.6, -13.4 + sw, air ? -4 : -1.4)
      c.quadraticCurveTo(-9 + sw * 0.6, -2.6, -6, -0.8)
      c.quadraticCurveTo(0, -2.2, 6, -1.2)
      c.lineTo(7, -13 + low)
    }, TEAL, shade(TEAL_D, 1.4, -1.6))
    hair(c, [-12.4 + sw, -3, -9 + sw * 0.6, -4, -6, -2.4], 1, GOLD)
    for (const [x, y] of [[-10.6 + sw, -6.4], [-8.4, -8.6]] as const) ell(c, x, y, 1, 1, PINK, '#8a1a4a')
    // legs: white trousers, red boots with gold bells, one lifted in the dance
    for (const [x, s] of [[-4, 1], [4.4, -1]] as const) {
      const lift = Math.max(0, dance * s) * 2
      hair(c, [x, -7 + low * 0.5, x + s * step * 0.3, -3.6 - lift], 4, WHITE)
      poly(c, [x - 2.4 + step * s * 0.3, -4.6 - lift, x + 2.2 + step * s * 0.3, -4.6 - lift, x + 2.4 + step * s * 0.3, -1.6 - lift, x + 4.8 + step * s * 0.3, -0.2 - lift, x - 2.6 + step * s * 0.3, -0.2 - lift], RED, RED_D)
      for (const k of [-1.6, 0, 1.6]) ell(c, x + k + step * s * 0.3, -4.8 - lift, 0.8, 0.8, GOLD, GOLD_D)
    }
    // tunic: red, tiered fringe in weaving colours, breastplate of mirrors
    blob(c, () => {
      c.moveTo(-6.4, -13.6 + low + bob)
      c.quadraticCurveTo(0, -15 + low + bob, 6.6, -13.6 + low + bob)
      c.lineTo(8, -5 + low * 0.4)
      c.quadraticCurveTo(0, -3 + low * 0.4, -7.8, -5 + low * 0.4)
    }, RED, shade(RED_D, 1.4, -1.6))
    for (let k = 0; k < 8; k++) {
      const x = -7 + k * 1.95
      poly(c, [x, -6.6 + low * 0.4, x + 1.9, -6.6 + low * 0.4, x + 1 + Math.sin(t * 5 + k) * 0.3, -3 + low * 0.4], [PINK, GOLD, TEAL, WHITE][k % 4])
    }
    hair(c, [-7.4, -6.8 + low * 0.4, 0, -6.2 + low * 0.4, 7.6, -6.8 + low * 0.4], 1.3, GOLD)
    mirror(-3.2, -9.2 + low * 0.7, 1.7)
    mirror(3.8, -9.2 + low * 0.7, 1.7)
    // arms: spread wide for the light curtains, up when it jumps, hands on the knees when tired
    const arm = (s: number) => {
      const sx = s * 6.4
      const sy = -12 + low
      const [ex, ey] = out ? [s * 8, -4.4] : beam ? [s * 12.4, -14.6 + flash * 0.6] : air ? [s * 10.4, -19] : [s * 10.6, -8.6 + low * 0.6 + dance * s * 2.4]
      hair(c, [sx, sy, (sx + ex) / 2 + s * 1.4, (sy + ey) / 2 + 0.6, ex, ey], 3.4, RED_D)
      hair(c, [sx, sy, (sx + ex) / 2 + s * 1.4, (sy + ey) / 2 + 0.6, ex, ey], 2.5, s < 0 ? RED : RED_L)
      ell(c, ex, ey, 2, 1.8, WHITE, '#9a8a94')
      ell(c, (sx + ex) / 2 + s * 1.2, (sy + ey) / 2 + 0.4, 1.5, 1.7, GOLD, GOLD_D)
      if (beam) mirror(ex + s * 1.4, ey - 1.6, 2)
    }
    arm(-1)
    arm(1)
    // the mask, big as the body
    const hx = 0.6 + (crouch ? 1.2 : 0)
    const hy = -17.2 + low * 1.5 + bob + (out ? 0.8 : 0)
    c.save()
    c.translate(hx, hy)
    c.rotate(out ? 0.1 + Math.sin(t * 2.4) * 0.03 : dance * 0.05)
    // mane of coloured ribbons round the mask
    for (let k = 0; k < 13; k++) {
      const a = Math.PI * (0.96 + (k / 12) * 1.08)
      const q = Math.sin(t * 4 + k) * 0.4
      poly(c, [Math.cos(a - 0.12) * 7.6, Math.sin(a - 0.12) * 6.4, Math.cos(a) * (11.4 + q), Math.sin(a) * (9.4 + q), Math.cos(a + 0.12) * 7.6, Math.sin(a + 0.12) * 6.4], [PINK, GOLD, TEAL][k % 3], [ '#8a1a4a', GOLD_D, TEAL_D][k % 3])
    }
    // horns: cream, ringed, curling up and out
    for (const s of [-1, 1]) {
      blob(c, () => {
        c.moveTo(s * 3.6, -5)
        c.quadraticCurveTo(s * 10.6, -6.4, s * 11, -12.6)
        c.quadraticCurveTo(s * 10.8, -15, s * 8.6, -15.6)
        c.quadraticCurveTo(s * 9.2, -10.6, s * 6.8, -9.4)
        c.quadraticCurveTo(s * 4.6, -8.6, s * 2.4, -7.4)
      }, WHITE, shade('#b08a6a', 1, -1.2))
      for (const [x0, y0, x1, y1] of [[6, -9, 7, -6], [8.4, -10, 10.2, -8.2], [8.9, -12.4, 11, -12.2]] as const) hair(c, [s * x0, y0, s * x1, y1], 0.9, TEAL)
    }
    // dragon headdress: a small green dragon leaning over the brow
    {
      const G = out ? '#6aa06a' : '#46b45c'
      const GD = '#1c5a3a'
      const n = Math.sin(t * 2.8) * 0.5
      hair(c, [-4.6, -6.4, -5, -9.6, -1.6, -11, 0.6, -9.6 + n * 0.3], 3.6, GD)
      hair(c, [-4.6, -6.4, -5, -9.6, -1.6, -11, 0.6, -9.6 + n * 0.3], 2.7, G)
      for (const [x, y] of [[-6.4, -9.6], [-4.4, -12.4], [-1.4, -13.2]] as const) poly(c, [x - 1, y + 1.4, x - 0.8, y - 1.8, x + 1.2, y + 1], PINK, '#8a1a4a')
      ell(c, 2.2, -10.4 + n, 3, 2.3, G, GD)
      ell(c, 4.6, -9.6 + n, 1.9, 1.3, '#8ada7a', GD)
      dab(c, 5.6, -10.2 + n, 0.4, 0.4, GD)
      dab(c, 2.6, -11.2 + n, 0.9, 0.9, '#fff6d0')
      dab(c, 2.9, -11.1 + n, 0.45, 0.45, '#2a1a24')
      hair(c, [4, -8.6 + n, 6, -8.4 + n], 0.5, GD)
    }
    blob(c, () => {
      c.moveTo(-7.8, -3.4)
      c.quadraticCurveTo(-6, -7.6, 0.4, -7.4)
      c.quadraticCurveTo(7, -7.6, 8.4, -3)
      c.quadraticCurveTo(9.2, 2.4, 5.6, 5)
      c.quadraticCurveTo(0.6, 7.4, -5, 5)
      c.quadraticCurveTo(-8.8, 2.4, -7.8, -3.4)
    }, RED, shade(RED_D, 1.4, -1.8))
    gloss(c, 0, 0, 0, -0.4, 6.6, 0.34)
    // gold brow scrolls, cheek spirals, teal chin
    hair(c, [-6.6, -4, -3.8, -6, -0.6, -4.6], 1.4, GOLD)
    hair(c, [7.4, -4, 4.8, -6, 1.8, -4.6], 1.4, GOLD)
    for (const x of [-5.8, 6.6]) {
      ell(c, x, 2.4, 1.5, 1.4, GOLD, GOLD_D)
      dab(c, x, 2.4, 0.7, 0.6, PINK)
    }
    // mirror eyes: broad ring of facets round the pupil
    for (const x of [-3, 4]) {
      ell(c, x, -1.4, 3.1, 2.9, GOLD, GOLD_D)
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + 0.2
        dab(c, x + Math.cos(a) * 2.35, -1.4 + Math.sin(a) * 2.2, 0.62, 0.62, beam && k % 2 ? '#ffffff' : k > 3 && k < 7 ? '#ffffff' : MIR)
      }
      if (fury && !out) dab(c, x, -1.4, 2.4, 2.2, '#ffd84a')
      eye(c, x, -1.4, 1.75, mood, t)
      if (beam) spark(c, x - 1.6, -3.4, 1.8 + flash, t * 3, '#ffffff')
    }
    // snub nose, wide carnival grin with two friendly tusks
    ell(c, 0.7, 1.2, 1.7, 1.2, RED_L, RED_D)
    if (mood === 'dizzy' || mood === 'hurt' || mood === 'down' || mood === 'sleep') mouth(c, 0.8, 4, 1.8, mood, t)
    else {
      blob(c, () => {
        c.moveTo(-4.4, 2.6)
        c.quadraticCurveTo(0.6, 4.6, 5.8, 2.6)
        c.quadraticCurveTo(5, 6, 0.7, 6.2)
        c.quadraticCurveTo(-3.6, 6, -4.4, 2.6)
      }, '#5a1024')
      poly(c, [-3.8, 3.1, 0.7, 4.1, 5.2, 3.1, 4.8, 4.4, 0.7, 5.2, -3.4, 4.4], WHITE)
      for (const x of [-1.8, -0.2, 1.4, 3]) hair(c, [x, 3.8, x, 4.9], 0.35, '#b08a7a')
    }
    for (const x of [-3.8, 5.2]) poly(c, [x - 0.9, 4.2, x + 0.9, 4.2, x, 1.6], WHITE, '#a88a74')
    c.restore()
    aura(c, mood, t, hx, hy - (out ? 14 : 11), hx + 9, hy + 1, hx - 9)
  },
  // The Giant Pufferfish: a restaurant's paper-lantern fish torn off its bracket: ribbed glowing belly, black lantern rims, a snapped cable
  // spitting sparks, paper fins, stubby spines. It breathes itself bigger before the slam, puckers and drags the air in for the pull,
  // bristles for the rain; when it tires the air goes out and the paper creases. Radius follows one `puffed` value, so every part moves together
  osaka: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const swell = on('crush', 'warn')
    const slam = on('crush', 'attack')
    const suck = b.move === 'pull' && (b.state === 'warn' || b.state === 'attack')
    const bristle = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const beam = b.move === 'squeeze' && (b.state === 'warn' || b.state === 'attack')
    const fury = !!b.furious
    const puffed = out ? 0.86 : swell ? 1.18 : slam ? 1.1 : suck ? 1.08 : 1 + Math.sin(t * 2.2) * 0.02
    const RX = 11.4 * puffed * (out ? 1.12 : slam ? 1.08 : 1)
    const RY = 11 * puffed * (out ? 0.7 : slam ? 0.86 : 1)
    const cy = -RY - 1.8 - (swell ? 2.4 : 0)
    const BACK = out ? '#b08250' : fury ? '#e8743a' : '#eba046'
    const BACK_D = out ? '#6a4a34' : '#9c4e20'
    const BELLY = out ? '#d8c8a4' : beam ? '#fff8d0' : '#ffeebc'
    const RIM_C = '#2c2230'
    const flap = Math.sin(t * (out ? 2 : 9))
    // tail fin
    poly(c, [-RX + 2, cy - 2, -RX - 6.4, cy - 7 + flap, -RX - 4.6, cy + 0.4, -RX - 6.6, cy + 6.6 - flap, -RX + 2, cy + 3], out ? '#a8602e' : '#d8562e', '#7a2416')
    for (const k of [-3.6, 0, 3.4]) hair(c, [-RX + 0.6, cy + k * 0.3, -RX - 4.6, cy + k * 1.2], 0.45, '#ffc07a')
    // spines all round; flat when tired, long when it bristles
    const len = out ? 1.2 : bristle ? 5.4 : swell ? 4.4 : 3
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + 0.1
      if (Math.sin(a) > 0.86) continue
      const x = Math.cos(a)
      const y = Math.sin(a)
      const l = len * (bristle ? 1 + 0.12 * Math.sin(t * 30 + k) : 1)
      const lean = out ? 0.5 : 0
      poly(c, [x * RX * 0.96 - y * 1.2, cy + y * RY * 0.96 + x * 1.2, x * (RX + l) - lean * 2, cy + y * (RY + l) + lean * 2, x * RX * 0.96 + y * 1.2, cy + y * RY * 0.96 - x * 1.2], fury && !out ? '#ffd27a' : '#f4dcae', BACK_D)
    }
    // stubby fin feet
    for (const [x, q] of [[-4.4, 0], [4.8, 1.8]] as const) {
      const s = b.state === 'move' ? Math.sin(t * 8 + q) * 1.2 : 0
      poly(c, [x - 1.6, -3.4, x + 1.6, -3.4, x + 3.6 + s, -0.4, x - 2 + s, -0.4], '#d8562e', '#7a2416')
    }
    // body: paper lantern
    ell(c, 0, cy, RX, RY, BACK, BACK_D)
    ell(c, 1.4, cy + RY * 0.32, RX * 0.8, RY * 0.6, BELLY)
    if (!out) {
      dab(c, 1.4, cy + RY * 0.24, RX * 0.56, RY * 0.4, fury ? 'rgba(255,150,80,0.55)' : 'rgba(255,214,120,0.6)')
      dab(c, 1.4, cy + RY * 0.24, RX * 0.3, RY * 0.22, 'rgba(255,250,220,0.75)')
    }
    // bamboo ribs follow the curve of the ball
    for (const k of [-0.7, -0.42, -0.14, 0.14, 0.42, 0.7]) {
      const q = Math.sqrt(1 - k * k) * 0.97
      const sag = out ? Math.sin(k * 9) * 0.8 : 0
      hair(c, [-RX * q, cy + RY * k, -RX * q * 0.5, cy + RY * (k + 0.05) + sag, 0, cy + RY * (k + 0.07), RX * q * 0.5, cy + RY * (k + 0.05) - sag, RX * q, cy + RY * k], 0.4, 'rgba(110,48,22,0.5)')
    }
    for (const [x, y, q] of [[-6, -0.5, 1.5], [-2.6, -0.76, 1.2], [-8, -0.12, 1.1], [3.4, -0.8, 1.3], [-4.4, -0.24, 0.9]] as const) dab(c, x * puffed, cy + y * RY, q, q * 0.8, '#a8501e')
    gloss(c, 0, cy, -RX * 0.42 * LIT, -RY * 0.6, 2.4, out ? 0.2 : 0.6)
    if (out) for (const x of [-5, -1.6, 6]) hair(c, [x, cy - RY * 0.6, x + 1.4, cy - RY * 0.1, x - 0.4, cy + RY * 0.5], 0.5, BACK_D)
    // lantern rims, the bracket and the torn cable
    blob(c, () => c.roundRect(-4.2, cy - RY - 1.6, 8.4, 2.4, 0.8), RIM_C)
    blob(c, () => c.roundRect(-4, cy + RY - 1, 8, 2, 0.8), RIM_C)
    hair(c, [-3.4, cy - RY - 1, 3.4, cy - RY - 1], 0.4, '#e8b84a')
    const cw = out ? 3 : Math.sin(t * 3) * 1.2
    hair(c, [0, cy - RY - 1.6, -1 + cw * 0.4, cy - RY - 4.4, 2.4 + cw, cy - RY - 6.4], 1.3, RIM_C)
    if (!out && Math.sin(t * 13) > -0.2) spark(c, 2.6 + cw, cy - RY - 6.8, 1.9, t * 5, '#ffe66a')
    // face: big round eyes, painted brows, puckered mouth
    const ey = cy - RY * 0.2
    for (const x of [1, 8]) ell(c, x * (0.7 + puffed * 0.3), ey, 3.1, 3.1, '#fff8e6', '#caa476')
    eye(c, 1.3 * (0.7 + puffed * 0.3), ey, 2.4, mood, t, RIM_C)
    eye(c, 8.2 * (0.7 + puffed * 0.3), ey, 2.4, mood, t, RIM_C)
    const mx = 5.2
    const my = cy + RY * 0.36
    const mr = suck ? 3.2 + Math.sin(t * 16) * 0.3 : swell || bristle ? 1.3 : out ? 2 : 1.7
    ell(c, mx, my, mr + 1.3, mr * (out ? 0.6 : 1) + 1.1, '#e0604a', '#96301e')
    ell(c, mx, my, mr * 0.8, mr * (out ? 0.3 : 0.8), '#4a1420')
    if (!suck && !out) {
      rect(c, mx - 1, my - mr * 0.7, 0.9, 1, '#fffaf0')
      rect(c, mx + 0.1, my - mr * 0.7, 0.9, 1, '#fffaf0')
    }
    if (swell) for (const x of [-0.6, 10.2]) dab(c, x, cy + RY * 0.2, 1.7, 1.1, 'rgba(240,110,90,0.6)')
    // near side fin
    c.save()
    c.translate(-4.6 * puffed, cy + RY * 0.14)
    c.rotate((out ? 0.9 : 0.2) + flap * (out ? 0.04 : 0.24))
    poly(c, [1.4, -2, -5.4, -3.4, -4.4, -0.4, -5.8, 2.4, 1.2, 2.2], out ? '#b06a38' : '#e8663a', '#7a2416')
    for (const k of [-1.4, 0.2, 1.6]) hair(c, [0.4, k * 0.6, -4, k * 1.3], 0.4, '#ffc07a')
    c.restore()
    if (suck) for (let k = 0; k < 5; k++) {
      const u = (t * 1.8 + k / 5) % 1
      hair(c, [mx + 19 - u * 14, my - 6 + k * 3, mx + 14 - u * 10, my - 4 + k * 2.2], 0.6, 'rgba(236,246,255,0.72)')
    }
    if (out) for (let k = 0; k < 2; k++) {
      const u = (t * 0.8 + k * 0.5) % 1
      dab(c, mx + 4 + u * 6, my - u * 3, 0.8 + u * 1.2, 0.7 + u, `rgba(255,248,230,${(0.6 * (1 - u)).toFixed(2)})`)
    }
    if (slam) for (const sd of [-1, 1]) for (const k of [0, 1]) dab(c, sd * (12 + k * 4), -1.2, 2.4 - k * 0.6, 0.9, `rgba(255,214,160,${0.5 - k * 0.2})`)
    aura(c, mood, t, 6, cy - RY - 1, RX + 4, cy + 2, -RX - 3)
  },
  // Bozkır Kurdu: bal kumu post, koyu kestane sırt ve kuyruk ucu, krem göğüs, boynunda rüzgârda uçuşan mavi ipek
  ulanbator: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const air = b.y < b.floor - b.h - 2
    const crouch = on('lunge', 'warn') && !air
    const leap = air && !out
    const howl = b.move === 'summon' && (b.state === 'warn' || b.state === 'attack')
    const rear = on('swipe', 'warn')
    const slash = on('swipe', 'attack')
    const split = b.move === 'decoy' && b.state === 'warn'
    const fury = !!b.furious
    const FUR = out ? '#cdb492' : '#dcb47c'
    const FUR_D = '#6e4630'
    const BACK = out ? '#86695c' : '#85503a'
    const CREAM = '#fff0d2'
    const CREAM_D = '#b08860'
    const PAW = '#f0d6aa'
    const low = crouch ? 3.4 : out ? 2.2 : 0
    const run = b.state === 'move' ? Math.sin(t * 9) : 0
    const br = Math.sin(t * 2.4) * 0.3
    // tail: thick brush with a dark tip, high when angry, dragging when tired
    const tw = Math.sin(t * (split ? 18 : 2.6)) * (split ? 1.6 : 0.9)
    const tail = out ? [[-9, -6], [-14, -3.4], [-19, -2.4]] : leap ? [[-9, -9], [-14.6, -10], [-20, -8 + tw]] : [[-9, -9 + low * 0.6], [-14, -9.4 + low * 0.5 + tw * 0.4], [-17.4 + tw * 0.4, -14 + tw]]
    const TT = tubeOf(tail, [2.4, 4.3, 1.2])
    blob(c, () => tubePath(c, TT), FUR, shade(FUR_D, 1, -1.4))
    const n = TT.P.length
    const tip: number[] = []
    for (let i = n - 4; i < n; i++) tip.push(TT.P[i][0] + TT.N[i][0] * TT.R[i] * 0.9, TT.P[i][1] + TT.N[i][1] * TT.R[i] * 0.9)
    for (let i = n - 1; i >= n - 4; i--) tip.push(TT.P[i][0] - TT.N[i][0] * TT.R[i] * 0.9, TT.P[i][1] - TT.N[i][1] * TT.R[i] * 0.9)
    poly(c, tip, '#54322c')
    // legs, far pair first
    const leg = (x: number, near: boolean, s: number, front: boolean) => {
      const col = near ? FUR : BACK
      let kx = x + s * 1.4
      let ky = -4.4 + low * 0.4
      let fx = x + s * 3
      let fy = -0.8 - Math.max(0, s) * 1.2
      if (leap) {
        kx = x + (front ? 4 : -3)
        ky = -5
        fx = x + (front ? 7.6 : -6.4)
        fy = -4.4
      } else if (crouch) {
        kx = x + (front ? 2.6 : -1.6)
        ky = -2.8
        fx = x + (front ? 4.8 : 1)
      } else if (front && near && rear) {
        kx = x + 4
        ky = -11
        fx = x + 6.6
        fy = -15.6 + Math.sin(t * 22) * 0.4
      } else if (front && near && slash) {
        kx = x + 5
        ky = -6.4
        fx = x + 10
        fy = -3
      }
      hair(c, [x, -8 + low, kx, ky, fx, fy], 4.2, near ? FUR_D : '#4a2c26')
      hair(c, [x, -8 + low, kx, ky, fx, fy], 3.2, col)
      ell(c, fx + 0.9, fy, 2.5, 1.5, PAW, '#6e4630')
      for (const k of [1.6, 2.5]) hair(c, [fx + k, fy - 0.5, fx + k + 0.5, fy + 0.7], 0.4, '#7a5038')
      if ((rear || slash) && front && near) for (const k of [-0.8, 0.5, 1.8]) poly(c, [fx + 2.4, fy + k - 0.5, fx + 5, fy + k + 0.4, fx + 2.4, fy + k + 0.5], CREAM, CREAM_D)
    }
    leg(-6, false, -run, false)
    leg(4.4, false, run, true)
    // body: deep chest, tucked belly
    blob(c, () => {
      c.moveTo(-11, -8 + low * 0.7)
      c.quadraticCurveTo(-11, -13.8 + low - br, -4, -13.8 + low - br)
      c.quadraticCurveTo(3, -14.6 + low, 8.6, -14.8 + low * 0.9)
      c.quadraticCurveTo(11.4, -9 + low * 0.7, 7.4, -4.8 + low * 0.5)
      c.quadraticCurveTo(2, -3.8 + low * 0.5, -3, -5.8 + low * 0.5)
      c.quadraticCurveTo(-10, -4 + low * 0.4, -11, -8 + low * 0.7)
    }, FUR, shade(FUR_D, 1.6, -2))
    // rust saddle in tufts along the back
    blob(c, () => {
      c.moveTo(-10.6, -10.4 + low * 0.8)
      c.quadraticCurveTo(-9, -14 + low - br, -4, -14 + low - br)
      c.quadraticCurveTo(3, -14.8 + low, 7, -14.8 + low)
      c.lineTo(5, -11.4 + low)
      c.lineTo(3, -12.4 + low)
      c.lineTo(1, -10.4 + low)
      c.lineTo(-1.4, -11.8 + low)
      c.lineTo(-3.8, -9.8 + low)
      c.lineTo(-6, -11.4 + low)
      c.lineTo(-8, -9.4 + low)
    }, BACK)
    hair(c, [-9.6, -11.8 + low, -5, -13.4 + low, 1, -13.6 + low], 0.9, 'rgba(255,214,160,0.6)')
    if (fury && !out) for (let k = 0; k < 6; k++) poly(c, [-8 + k * 2.6, -12.8 + low, -9.4 + k * 2.6, -16.6 + low - (k % 2), -5.8 + k * 2.6, -13.2 + low], BACK, FUR_D)
    leg(-7.6, true, run, false)
    leg(6, true, -run, true)
    // cream ruff in three points
    const hx = 9.4 + (crouch ? 2 : 0) + (leap ? 1.6 : 0) - (howl ? 1.6 : 0)
    const hy = -18 + low * 1.7 + (out ? 1.6 : 0) - br * 0.6 - (howl ? 1.6 : 0) + (rear ? -0.6 : 0)
    blob(c, () => {
      c.moveTo(hx - 6, hy + 0.6)
      c.lineTo(hx + 3.4, hy + 3)
      c.lineTo(hx + 2, hy + 8.6)
      c.lineTo(hx - 0.4, hy + 7.4)
      c.lineTo(hx - 2, hy + 10.4)
      c.lineTo(hx - 4, hy + 7.6)
      c.lineTo(hx - 6.6, hy + 7.6)
    }, CREAM, shade(CREAM_D, 1, -1.2))
    // blue silk round the neck, two ends in the wind
    const f = Math.sin(t * 5) * 0.9
    for (const [dy, len, col] of [[0, 7.6, '#1f5cae'], [1.8, 6, '#3a8ee6']] as const) poly(c, [hx - 5.4, hy + 3.6 + dy, hx - 5.4 - len * 0.5, hy + 2.4 + dy + f, hx - 5.4 - len, hy + 3.4 + dy - f, hx - 5 - len, hy + 5.4 + dy - f, hx - 5.4 - len * 0.5, hy + 4.6 + dy + f, hx - 5.2, hy + 5.4 + dy], col, '#123a70')
    hair(c, [hx - 6, hy + 4.6, hx - 1.6, hy + 6, hx + 2.8, hy + 4.8], 2.8, '#123a70')
    hair(c, [hx - 6, hy + 4.6, hx - 1.6, hy + 6, hx + 2.8, hy + 4.8], 2, '#2c78d0')
    hair(c, [hx - 5.4, hy + 4.2, hx - 1.6, hy + 5.4, hx + 2, hy + 4.4], 0.6, '#a8d4fa')
    c.save()
    c.translate(hx, hy)
    c.rotate(howl ? -0.85 : out ? 0.22 : crouch ? 0.1 : leap ? -0.12 : Math.sin(t * 1.6) * 0.03)
    // ears: up, or flat when tired
    for (const [x, col] of [[-3.8, BACK], [1.4, FUR]] as const) {
      const flat = out ? 3.4 : fury ? 1.2 : 0
      poly(c, [x - 2.6, -3.2, x - 1.8 - flat, -8.6 + flat, x - 0.4 - flat, -9 + flat, x + 2.8, -4.2], col, FUR_D)
      poly(c, [x - 1.2, -4.6, x - 1 - flat * 0.8, -7.4 + flat, x + 1.2, -5], '#e8a890')
    }
    // head: broad cheeks with tufts, long muzzle
    blob(c, () => {
      c.moveTo(-9, 1)
      c.lineTo(-6.8, -1)
      c.quadraticCurveTo(-5.8, -5.8, 0, -5.8)
      c.quadraticCurveTo(4, -5.4, 5.2, -1.8)
      c.lineTo(5, 2.4)
      c.quadraticCurveTo(1, 5, -3.4, 4.4)
      c.lineTo(-7.4, 5.2)
      c.lineTo(-6.4, 3.2)
      c.lineTo(-8.8, 3)
      c.lineTo(-7, 1.6)
    }, FUR, shade(FUR_D, 1.2, -1.6))
    poly(c, [-2.2, -5.2, 0.8, -5.4, 2.4, -1.4, 0.6, -0.6, -1, -2], BACK)
    blob(c, () => {
      c.moveTo(1.4, -1)
      c.quadraticCurveTo(7, -2.2, 10, 0)
      c.quadraticCurveTo(11.2, 2.6, 8.8, 3.6)
      c.quadraticCurveTo(3, 4.4, -1.6, 3.8)
      c.quadraticCurveTo(-1, 0.6, 1.4, -1)
    }, CREAM, shade(CREAM_D, 0.9, -1.2))
    poly(c, [2.4, -1.4, 6, -1.9, 9.4, -0.7, 6, 0.3], FUR)
    ell(c, 10.2, -0.1, 1.6, 1.3, '#3a2028', '#1c0e14')
    dab(c, 10, -0.2, 0.5, 0.3, 'rgba(255,255,255,0.8)')
    if (howl) {
      blob(c, () => {
        c.moveTo(4.6, 3.2)
        c.quadraticCurveTo(8, 2.8, 9.4, 3)
        c.quadraticCurveTo(9.4, 6.2, 6.8, 6.6)
        c.quadraticCurveTo(4.8, 6, 4.6, 3.2)
      }, '#6a1e2a')
      dab(c, 7, 5.4, 1.3, 0.8, '#f08a90')
    } else if (out) {
      // tongue out, panting
      const p = Math.sin(t * 7) * 0.5
      blob(c, () => {
        c.moveTo(5.4, 3)
        c.quadraticCurveTo(5, 7 + p, 6.8, 7.8 + p)
        c.quadraticCurveTo(8.8, 7.6 + p, 8.4, 2.8)
      }, '#f27a86', shade('#b03a50', 0.6, -0.8))
      hair(c, [6.9, 3.6, 6.9, 6.4 + p], 0.5, '#b03a50')
      hair(c, [3.6, 3.4, 6, 3, 9.6, 2.6], 0.7, '#6a3622')
    } else {
      hair(c, [2.4, 2.8, 5.6, 3.2, 9.8, 2.2], 0.8, '#6a3622')
      if (mood !== 'calm' && mood !== 'sleep') for (const x of [5.4, 8]) poly(c, [x - 0.6, 2.9, x + 0.7, 2.7, x + 0.2, 4.4], '#ffffff', CREAM_D)
    }
    if (fury && !out) for (const x of [-2.2, 2.6]) dab(c, x, -1.8, 2.7, 2.4, 'rgba(255,206,70,0.55)')
    poly(c, [-8, 1.6, -5, 0.4, -3.4, 3.8, -6.6, 4.4, -6, 3], CREAM)
    dab(c, -2.2, -3.6, 1.5, 0.9, CREAM)
    dab(c, 2.8, -3.7, 1.2, 0.8, CREAM)
    eye(c, -2.2, -1.6, 1.8, mood, t)
    eye(c, 2.6, -1.8, 1.6, mood, t)
    c.restore()
    if (howl) for (const k of [0, 1, 2]) {
      const u = (t * 1.5 + k / 3) % 1
      c.beginPath()
      c.arc(hx + 9, hy - 6, 2.4 + u * 7, -1.5, 0.1)
      c.lineWidth = 0.9
      c.strokeStyle = `rgba(255,244,206,${(0.8 * (1 - u)).toFixed(2)})`
      c.stroke()
    }
    if (slash) for (const k of [0, 1, 2]) hair(c, [13 + k * 1.6, -13 + k, 18 + k, -8 + k * 1.2, 16.6 + k * 0.6, -2 + k * 0.4], 0.9, 'rgba(255,248,226,0.8)')
    aura(c, mood, t, hx, hy - (out ? 9 : 11), hx + 11, hy + 2, hx - 9)
  },
  // The Lantern Tarsier (Manila): a small furry lantern maker with enormous amber eyes, leaf-thin ears, long padded fingers and a tufted
  // tail, in a crimson work apron, holding a lit five-pointed star lantern on a bamboo pole
  manila: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const lift = on('teleport', 'warn') || on('decoy', 'warn')
    const wind = on('volley', 'warn')
    const fling = on('volley', 'attack')
    const sweep = on('sweep', 'warn') || on('sweep', 'attack')
    const FUR = out ? '#c0a08c' : '#c8925c'
    const FUR_D = '#583226'
    const BACK = out ? '#8a6c62' : '#94582e'
    const CREAM = '#ffe9c6'
    const GLOW = fury ? '#ff8a4a' : '#ffd86a'
    const br = Math.sin(t * 2.6) * 0.3
    const sag = out ? 2.6 : 0
    const bob = b.state === 'move' ? Math.abs(Math.sin(t * 8)) * 1.1 : 0
    // tail: long and thin, curling up behind, a brush at the end
    const tw = Math.sin(t * 2.2) * 1.2
    const tail = out ? [[-5, -3], [-12, -1.8], [-19, -2.4]] : [[-5, -3], [-13, -3.4], [-17 + tw * 0.4, -11], [-13.4 + tw, -18]]
    const tx = tail[tail.length - 1][0]
    const ty = tail[tail.length - 1][1]
    hair(c, tail.flat(), 2.5, FUR_D)
    hair(c, tail.flat(), 1.6, BACK)
    for (const [dx, dy, r] of [[0, 0, 2.2], [0.8, -2.4, 1.9], [1.8, -4.4, 1.3]] as const) ell(c, tx + (out ? dy : dx), ty + (out ? dx * 0.4 : dy), r, r, BACK, FUR_D)
    // folded frog legs with long flat feet
    for (const s of [-1, 1]) {
      ell(c, s * 6.4, -4.4 + sag * 0.3, 4.4, 4, s < 0 ? BACK : FUR, FUR_D, s * 0.3)
      hair(c, [s * 6, -1.2, s * 11 + 1, -0.9], 2.6, FUR_D)
      hair(c, [s * 6, -1.3, s * 11 + 1, -1], 1.7, '#e4b48c')
      for (const k of [-1.4, 0.4, 2]) ell(c, s * 11 + 1 + k, -0.8, 0.95, 0.8, '#f4cda8', '#8a5442')
    }
    // the lantern pole: raised to vanish, drawn back to fling, low to sweep
    const hx = out ? 11 : wind ? -9 : fling ? 14 : sweep ? 14 : 11.4
    const hy = out ? -3 : lift ? -19 : wind ? -15 : fling ? -10 : sweep ? -6 : -11 + br
    const lx = hx + (out ? 7 : wind ? -6 : fling ? 8 : sweep ? 7 : 3.4)
    const ly = hy + (out ? 0.4 : lift ? -11 : wind ? -8 : fling ? -2 : sweep ? 2 : -11)
    const sway = out ? 0 : Math.sin(t * 3) * 0.12
    const lit = !out && mood !== 'sleep'
    const sx = lx + (out || sweep ? 1.4 : 0.6)
    const sy = ly + (out || sweep ? 0.6 : 4.6)
    // body: pear shape, cream belly
    blob(c, () => {
      c.moveTo(-7.4, -3.4)
      c.quadraticCurveTo(-8.4, -12 + sag - bob, -4, -15 + sag - bob - br)
      c.lineTo(4.4, -15 + sag - bob - br)
      c.quadraticCurveTo(8.4, -11 + sag - bob, 7.2, -3.4)
      c.quadraticCurveTo(0, -0.4, -7.4, -3.4)
    }, FUR, shade(FUR_D, 1.6, -1.8))
    blob(c, () => {
      c.moveTo(-3.6, -13 + sag - bob)
      c.lineTo(5, -13 + sag - bob)
      c.quadraticCurveTo(6.6, -7, 4.6, -3)
      c.lineTo(-3, -3)
      c.quadraticCurveTo(-5, -8, -3.6, -13 + sag - bob)
    }, CREAM)
    // crimson work apron, gold hem, pocket with paper strips
    poly(c, [-4.6, -10 + sag * 0.7 - bob, 6, -10 + sag * 0.7 - bob, 7, -2.4, -5, -2.4], '#c83648', '#5e1428')
    hair(c, [-4.6, -3.4, 6.6, -3.4], 0.9, '#ffd05c')
    poly(c, [-1.6, -7.6 + sag * 0.4, 3.6, -7.6 + sag * 0.4, 3.2, -4.4, -1.2, -4.4], '#e0586a', '#5e1428')
    for (const [k, col] of [[-0.6, '#ffd05c'], [1, '#54c0b8'], [2.6, '#fff4dc']] as const) hair(c, [k, -7.4 + sag * 0.4, k + 0.4, -9.8 + sag * 0.4], 0.9, col)
    hair(c, [-5, -14 + sag - bob, -4.4, -10 + sag * 0.7 - bob], 1, '#c83648')
    hair(c, [5.4, -14 + sag - bob, 6, -10 + sag * 0.7 - bob], 1, '#c83648')
    // far arm: on the belly, or thrown wide when it splits
    const ax = lift ? -13 : out ? -10 : -7.6
    const ay = lift ? -17 + Math.sin(t * 20) * 0.4 : out ? -2.4 : -6.4
    hair(c, [-5.4, -12.4 + sag - bob, -9.6, lift ? -12 : -9 + sag * 0.6, ax, ay], 3, FUR_D)
    hair(c, [-5.4, -12.4 + sag - bob, -9.6, lift ? -12 : -9 + sag * 0.6, ax, ay], 2, BACK)
    const fingers = (x: number, y: number, up: number) => {
      for (const k of [-1.6, 0, 1.6]) {
        hair(c, [x, y, x + k * 1.1, y - 2.4 * up], 0.9, '#e4b48c')
        ell(c, x + k * 1.2, y - 2.7 * up, 0.85, 0.8, '#ffdcb8', '#8a5442')
      }
    }
    fingers(ax, ay, lift ? 1 : -0.8)
    // head: wide, low, almost all eyes
    c.save()
    c.translate(0.8, -20 + sag * 1.7 - bob - br * 0.6)
    c.rotate(out ? 0.14 : lift ? -0.08 : wind ? -0.12 : fling || sweep ? 0.1 : Math.sin(t * 1.4) * 0.04)
    const tilt = out ? 3 : fury ? -0.8 : Math.sin(t * 5.2) > 0.9 ? 0.9 : 0
    for (const s of [-1, 1]) {
      poly(c, [s * 5, -5, s * 10, -11.4 + tilt, s * 14.4, -9.4 + tilt * 1.5, s * 13.4, -3.4 + tilt, s * 8, -0.6], s < 0 ? BACK : FUR, FUR_D)
      poly(c, [s * 7, -4.4, s * 10.4, -9.4 + tilt, s * 12.8, -8 + tilt * 1.4, s * 12, -4 + tilt, s * 8.4, -2.2], '#f2a894')
      hair(c, [s * 8, -4, s * 11.4, -7.6 + tilt * 1.2], 0.6, '#b8625a')
    }
    blob(c, () => {
      c.moveTo(-10, 0.4)
      c.quadraticCurveTo(-10, -8.4, 0, -8.6)
      c.quadraticCurveTo(10, -8.4, 10, 0.4)
      c.quadraticCurveTo(8, 6.6, 0, 6.8)
      c.quadraticCurveTo(-8, 6.6, -10, 0.4)
    }, FUR, shade(FUR_D, 1.4, -1.8))
    for (const k of [-2, 0, 2]) poly(c, [k - 1.3, -7.8, k * 1.4, -11.2 - (k ? 0 : 1) + (out ? 1.6 : 0), k + 1.3, -7.8], BACK, FUR_D)
    dab(c, 0, 4.4, 4.6, 2.2, CREAM)
    // eyes: two huge amber discs; the shared eye draws the closed and dizzy ones on the dark socket
    for (const s of [-1, 1]) {
      const x = s * 4.9
      ell(c, x, -0.8, 5, 5.1, '#4a2a24', '#2a1418')
      if (out || mood === 'sleep') {
        ell(c, x, -0.8, 4.3, 4.4, '#e8b48a')
        eye(c, x, -0.8, 2.6, mood, t)
        continue
      }
      ell(c, x, -0.8, 4.3, 4.4, fury ? '#ff7a3a' : '#f8a828')
      ell(c, x, 0.6, 3.5, 2.8, fury ? '#ffc05a' : '#ffe07a')
      const look = fling || sweep ? 1.2 : wind ? -0.8 : Math.sin(t * 0.9) * 0.5
      const pr = mood === 'warn' ? 1.5 : mood === 'angry' ? 1.8 : 2.5
      ell(c, x + look, -0.7, pr, pr * 1.1, '#241018')
      dab(c, x + look - 1.1, -2.2, 1.1, 1, '#ffffff')
      dab(c, x + look + 1, 0.7, 0.5, 0.5, '#fff4d0')
      // upper lid: flat and friendly, only a little lower when cross
      const lid = mood === 'angry' || mood === 'warn' ? 1.7 : (t * 0.37 + 0.1) % 1 < 0.035 ? 6 : 0.7
      c.save()
      c.beginPath()
      c.ellipse(x, -0.8, 4.4, 4.5, 0, 0, Math.PI * 2)
      c.clip()
      c.fillStyle = BACK
      c.fillRect(x - 5, -6, 10, lid)
      c.restore()
    }
    ell(c, 0.4, 2.9, 1.3, 0.95, '#d87868', '#6a2a30')
    if (out) mouth(c, 0.4, 5, 1.6, mood, t)
    else if (mood === 'angry' || mood === 'warn') {
      poly(c, [-2.4, 4.3, 3.2, 4.3, 2, 6.3, -1.2, 6.3], '#5a1a24')
      for (const k of [-1.3, 2]) poly(c, [k - 0.5, 4.3, k + 0.6, 4.3, k, 5.5], '#ffffff')
    } else hair(c, [-1.8, 4.4, -0.4, 5.2, 0.4, 4.6, 1.2, 5.2, 2.6, 4.4], 0.7, '#6a2a30')
    c.restore()
    // pole, star, near arm in front of it
    const bx = hx - (lx - hx) * 0.7
    const by = hy - (ly - hy) * 0.7
    hair(c, [bx, by, lx, ly], 2.1, '#5a3c1c')
    hair(c, [bx, by, lx, ly], 1.3, '#d8b45c')
    c.save()
    c.translate(sx, sy)
    c.rotate(sway + (out ? 0.5 : fling ? 0.6 : 0))
    if (!out) hair(c, [lx - sx, ly - sy, 0, -4], 0.6, '#5a3c1c')
    if (lit) {
      const r = lift || wind ? 11 + Math.sin(t * 14) : 8.6 + Math.sin(t * 3) * 0.5
      dab(c, 0, 0, r, r, fury ? 'rgba(255,120,70,0.2)' : 'rgba(255,214,110,0.2)')
      dab(c, 0, 0, r * 0.66, r * 0.66, fury ? 'rgba(255,150,80,0.26)' : 'rgba(255,230,150,0.26)')
    }
    for (const s of [-1, 1]) for (const q of [-0.6, 0.6]) hair(c, [s * 3, 3, s * 3.4 + q + Math.sin(t * 3.4 + s) * 0.6, 8.6], 0.8, s < 0 ? '#f0506a' : '#54c0b8')
    const star = (r: number, fill: string, edge?: string) => {
      const p: number[] = []
      for (let k = 0; k < 10; k++) {
        const an = -Math.PI / 2 + (k * Math.PI) / 5
        p.push(Math.cos(an) * (k % 2 ? r * 0.48 : r), Math.sin(an) * (k % 2 ? r * 0.48 : r))
      }
      poly(c, p, fill, edge)
    }
    star(5.8, lit ? '#f0506a' : '#8a5a68', '#5a1430')
    star(4, lit ? GLOW : '#a88a84')
    dab(c, 0, 0, 1.3, 1.3, lit ? '#fffbe4' : '#c8b0a4')
    c.restore()
    hair(c, [5.4, -12.4 + sag - bob, (5.4 + hx) / 2 + 1.4, (hy - 11) / 2 + 2, hx, hy], 3.1, FUR_D)
    hair(c, [5.4, -12.4 + sag - bob, (5.4 + hx) / 2 + 1.4, (hy - 11) / 2 + 2, hx, hy], 2.1, FUR)
    for (const k of [-1.2, 0.2, 1.6]) ell(c, hx + k * 0.7, hy + k, 1.3, 0.8, '#ffdcb8', '#8a5442')
    if (lift) for (let k = 0; k < 5; k++) {
      const a = t * 2.4 + (k * Math.PI * 2) / 5
      spark(c, Math.cos(a) * 17, -13 + Math.sin(a) * 9, 1.5 + (k % 2) * 0.6, a, GLOW)
    }
    aura(c, mood, t, out ? -9 : 9, -29 + sag, 10, -17 + sag, -9)
  },
  // The Seven-Headed Naga (Siem Reap): jade serpent of the temple causeway; a gold-bellied trunk on two coils, seven necks opening like a
  // lotus, the middle head large with a gilded crest, six small ones round it; the tail with its gold leaf tip does the lashing
  siemreap: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const air = b.y < b.floor - b.h - 2
    const lash = on('swipe', 'attack')
    const wind = on('swipe', 'warn')
    const wide = on('squeeze', 'warn') || on('squeeze', 'attack')
    const pray = on('rain', 'warn') || on('rain', 'attack')
    const JADE = out ? '#7c9c8a' : '#3f9a78'
    const LIGHT = out ? '#a4bcaa' : '#6cc89a'
    const DEEP_J = '#123c3a'
    const GOLD = fury && !out ? '#ff9c4a' : '#f4c452'
    const GOLD_D = '#7a4a18'
    const CREAM = '#fff0c4'
    const br = Math.sin(t * 2.2) * 0.4
    const sag = out ? 5 : air ? 1.5 : 0
    // tail: at rest it curls on the left; it rises before the lash and sweeps out in front
    const tw = Math.sin(t * 2) * 1.2
    const tail = lash ? [[-13, -4], [0, -1.4], [15, -2], [25, -4.4]] : wind ? [[-8, -4], [-17, -7], [-19, -17 + Math.sin(t * 20) * 0.5], [-13, -24]] : out ? [[-8, -3], [-15, -2], [-22, -1.8]] : [[-8, -4], [-16, -3.4], [-20 + tw * 0.4, -9], [-17 + tw, -14]]
    const TT = tubeOf(tail, lash ? [0.8, 3.2, 1] : [3.4, 2.6, 1])
    const drawTail = () => {
      blob(c, () => tubePath(c, TT), JADE, shade(DEEP_J, 1, -1.2))
      const n = TT.P.length
      for (let i = 2; i < n - 2; i += 3) dab(c, TT.P[i][0] + TT.N[i][0] * 0.6, TT.P[i][1] + TT.N[i][1] * 0.6, 0.8, 0.6, LIGHT)
      const [ex, ey] = TT.P[n - 1]
      const [px, py] = TT.P[n - 3]
      const a = Math.atan2(ey - py, ex - px)
      c.save()
      c.translate(ex, ey)
      c.rotate(a)
      poly(c, [-1, 0, 1.6, -3, 7.4, 0, 1.6, 3], GOLD, GOLD_D)
      poly(c, [0, 0, 2, -1.2, 5.4, 0, 2, 1.2], CREAM)
      c.restore()
    }
    if (!lash) drawTail()
    // two coils on the ground
    const coil = (x: number, y: number, rx: number, ry: number) => {
      ell(c, x, y, rx, ry, JADE, DEEP_J)
      dab(c, x - rx * 0.2, y - ry * 0.45, rx * 0.62, ry * 0.26, LIGHT)
      for (let k = -3; k <= 3; k++) poly(c, [x + k * rx * 0.25 - 1.1, y + ry * 0.3, x + k * rx * 0.25, y - ry * 0.12, x + k * rx * 0.25 + 1.1, y + ry * 0.3, x + k * rx * 0.25, y + ry * 0.66], k % 2 ? GOLD : '#2a7a62')
    }
    if (!air) {
      coil(0, -3.4, 14, 3.6)
      coil(1, -8, 10.4, 3.6)
    } else coil(0, -5, 9, 4)
    // hood behind the necks: a lotus-petal fan, opened wide for the light curtains
    const spread = out ? 0.7 : wide ? 0.62 : air ? 0.32 : 0.47 + Math.sin(t * 1.6) * 0.014
    const cx = 1
    const cy = -13 + sag * 0.6
    const head = (k: number) => {
      const i = k - 3
      const a = -Math.PI / 2 + i * spread + (out ? Math.sin(t * 2 + k * 2) * 0.05 : 0)
      const r = (i === 0 ? 13.4 : Math.abs(i) === 1 ? 21.5 : Math.abs(i) === 2 ? 17.4 : 15) - (out ? 2 : 0) + (pray ? 1.2 : 0) + Math.sin(t * 2.6 + k * 0.9) * 0.5
      return [cx + Math.cos(a) * r * 1.12, cy + Math.sin(a) * r + (out ? 3.4 : 0), a] as const
    }
    const H = [0, 1, 2, 3, 4, 5, 6].map(head)
    for (const k of [0, 6, 1, 5, 2, 4]) {
      const [x, y, a] = H[k]
      const [nx, ny] = [-Math.sin(a), Math.cos(a)]
      poly(c, [cx - nx * 2, cy - ny * 2 + 4, x - nx * 5.2 - Math.cos(a) * 3, y - ny * 5.2 - Math.sin(a) * 3, x + Math.cos(a) * 5.6, y + Math.sin(a) * 5.6, x + nx * 5.2 - Math.cos(a) * 3, y + ny * 5.2 - Math.sin(a) * 3, cx + nx * 2, cy + ny * 2 + 4], k % 2 ? '#2a7a62' : '#33886c', DEEP_J)
      hair(c, [cx, cy + 2, x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6], 0.8, GOLD)
    }
    // trunk with gold belly plates
    blob(c, () => {
      c.moveTo(-7, -8)
      c.quadraticCurveTo(-8.4, -15 + sag * 0.6 - br, -5, -20 + sag)
      c.lineTo(7, -20 + sag)
      c.quadraticCurveTo(10.4, -15 + sag * 0.6 - br, 9, -8)
      c.quadraticCurveTo(1, -5.4, -7, -8)
    }, JADE, shade(DEEP_J, 1.6, -1.8))
    for (let k = 0; k < 4; k++) {
      const y = -9 - k * 3 + sag * (k / 5)
      const q = 4.6 - Math.abs(k - 1) * 0.4
      poly(c, [1 - q, y - 2, 1 + q, y - 2, 1 + q * 0.9, y + 0.6, 1, y + 1.5, 1 - q * 0.9, y + 0.6], k % 2 ? '#ffe09a' : GOLD, GOLD_D)
    }
    // six side heads: small, each looks its own way, with a gilded comb
    for (const k of [0, 6, 1, 5, 2, 4]) {
      const [x, y] = H[k]
      const s = k < 3 ? -1 : 1
      const nod = out ? 0.5 * s : Math.sin(t * 2.2 + k * 1.3) * 0.12
      c.save()
      c.translate(x, y)
      c.rotate(nod)
      poly(c, [-2.2, -2.6, -s * 0.8, -6.4, 2.2, -2.6], GOLD, GOLD_D)
      ell(c, 0, 0, 3.7, 3.2, JADE, DEEP_J)
      ell(c, s * 2.2, 0.9, 2.5, 1.8, LIGHT, DEEP_J)
      dab(c, -s * 1, -1.7, 1.4, 0.6, 'rgba(220,255,226,0.6)')
      if (out) hair(c, [s * 0.1, -1.2, s * 1.6, -0.6], 0.8, '#0e2a2c')
      else {
        ell(c, s * 0.8, -0.9, 1.2, 1.2, '#fff8da')
        dab(c, s * 1.1, -0.8, 0.62, 0.75, '#1a1c28')
      }
      if (mood === 'angry' || mood === 'warn') {
        poly(c, [s * 1.4, 1.6, s * 4.2, 1.2, s * 3.4, 3.2, s * 1.8, 3], '#7a1c2c')
        poly(c, [s * 3.2, 1.3, s * 3.8, 1.3, s * 3.5, 2.5], '#ffffff')
      } else hair(c, [s * 1.2, 1.8, s * 3.8, 1.5], 0.6, '#0e2a2c')
      if (!out && (t * 0.5 + k * 0.143) % 1 < 0.13) hair(c, [s * 4.4, 1.6, s * 6.4, 1.8, s * 7.4, 1.2], 0.6, '#e8465a')
      c.restore()
    }
    // the great head
    {
      const [x, y] = [H[3][0] + (out ? 1.4 : 0), H[3][1] + (out ? 3 : 0)]
      c.save()
      c.translate(x, y)
      c.rotate(out ? 0.16 : pray ? -0.12 : lash ? 0.1 : Math.sin(t * 1.5) * 0.03)
      // crest of five gilded flames
      for (const [q, h] of [[-5, 6], [5, 6], [-2.7, 9], [2.7, 9], [0, 12.4]] as const) {
        poly(c, [q - 2.4, -4, q * 1.3 - 0.4, -4.6 - h * 0.6, q * 1.24, -4 - h, q * 1.1 + 1.5, -4.6 - h * 0.5, q + 2.4, -4], GOLD, GOLD_D)
        dab(c, q * 1.12, -5 - h * 0.32, 0.8, h * 0.16, '#fff4c4')
      }
      blob(c, () => {
        c.moveTo(-8, -1)
        c.quadraticCurveTo(-7.6, -6.6, 0, -6.8)
        c.quadraticCurveTo(7.6, -6.6, 8, -1)
        c.quadraticCurveTo(8.2, 3.4, 4.4, 5.6)
        c.quadraticCurveTo(0, 7.6, -4.4, 5.6)
        c.quadraticCurveTo(-8.2, 3.4, -8, -1)
      }, JADE, shade(DEEP_J, 1.4, -1.8))
      poly(c, [-6.6, -4.4, 0, -6, 6.6, -4.4, 0, -3.2], GOLD, GOLD_D)
      ell(c, 0, -4.7, 1.4, 1.3, fury ? '#ff5a3a' : '#e0405a', '#5a1428')
      dab(c, -0.4, -5.1, 0.5, 0.4, '#ffd8dc')
      ell(c, 0.4, 3, 5, 3, LIGHT, DEEP_J)
      for (const s of [-1, 1]) {
        dab(c, 0.4 + s * 1.5, 1.4, 0.5, 0.4, '#123c3a')
        poly(c, [s * 7.4, 0, s * 11, -2.4, s * 10.4, 0.6, s * 11.4, 2.4, s * 7, 3], GOLD, GOLD_D)
        if (fury && !out) dab(c, s * 3.6, -1, 3, 2.6, 'rgba(255,190,70,0.5)')
        eye(c, s * 3.6, -1, 2.1, mood, t)
      }
      if (out) mouth(c, 0.4, 4, 1.8, mood, t)
      else if (mood === 'angry' || mood === 'warn') {
        poly(c, [-3.2, 3, 4, 3, 2.8, 5.8, -2, 5.8], '#7a1c2c')
        for (const q of [-2, 2.8]) poly(c, [q - 0.7, 3, q + 0.7, 3, q, 5], '#ffffff')
        hair(c, [0.4, 5, 0.6, 7.6, -0.6, 9], 0.8, '#e8465a')
        hair(c, [0.6, 7.6, 1.8, 9], 0.8, '#e8465a')
      } else hair(c, [-2.8, 3.6, 0.4, 4.8, 3.6, 3.6], 0.8, '#123c3a')
      c.restore()
      if (pray) for (let k = 0; k < 6; k++) {
        const a = t * 1.8 + (k * Math.PI) / 3
        spark(c, x + Math.cos(a) * 12, y - 12 + Math.sin(a) * 4, 1.3 + (k % 2) * 0.5, a, GOLD)
      }
      if (wide) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) hair(c, [s * (20 + k * 2.4), -20 + k * 1.4, s * (22 + k * 2.4), -12, s * (20 + k * 2.4), -4 - k], 1, `rgba(255,230,140,${(0.75 - k * 0.22).toFixed(2)})`)
      aura(c, mood, t, x + (out ? -9 : 8), y - 10, x + 11, y + 3, x - 11)
    }
    if (lash) drawTail()
  },
  // The Leaning Bell: a tower bell of old bronze that broke loose; it stands on two stubs of the tower's marble colonnettes, always out of
  // plumb, its clapper hangs from the mouth of the bell like a tongue, two lengths of bell rope serve as arms. For the slam it swings back
  // on one stub, for the sound waves it tolls from side to side with ringing arcs; in the rage the inscription glows; worn out, it lies over
  // on its rim with the clapper lolling
  pisa: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const lift = on('crush', 'warn') || on('squeeze', 'warn')
    const slam = on('crush', 'attack')
    const toll = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const BR = out ? '#a48a6c' : '#c98f42'
    const BR_D = '#4e2a22'
    const BR_L = out ? '#d2bea0' : '#f2ca78'
    const PAT = 'rgba(92,164,140,0.55)'
    const step = b.state === 'move' ? Math.sin(t * 7) : 0
    // the lean: never upright
    const lean = out ? 0.3 : lift ? -0.12 : slam ? 0.02 : toll ? 0.12 + Math.sin(t * 13) * 0.13 : 0.15 + Math.sin(t * 1.7) * 0.03 + step * 0.04
    // marble stubs
    for (const s of [-1, 1]) {
      const x = s * 6.6 + (s > 0 ? 0.6 : 0)
      const up = Math.max(0, step * s) * 1.6 + (lift && s > 0 ? 1.8 : 0)
      poly(c, [x - 2.3, -1.4 - up, x + 2.3, -1.4 - up, x + 2, -7.4 - up, x - 2, -7.4 - up], '#e8e0d4', '#7c7684')
      poly(c, [x - 3.2, 0 - up, x + 3.2, 0 - up, x + 2.8, -2 - up, x - 2.8, -2 - up], '#fbf4e6', '#7c7684')
      hair(c, [x + 0.7, -2.4 - up, x + 0.7, -6.6 - up], 0.5, 'rgba(92,88,112,0.5)')
    }
    c.save()
    c.translate(0, out ? -5 : -7.2)
    c.rotate(lean)
    c.scale(0.94, 0.94)
    // rope arms with frayed tassels
    const arm = (s: number) => {
      const w = Math.sin(t * 3 + s) * 0.8
      const p = out
        ? [s * 7, -13, s * 12, -8, s * 13.4, -1.4]
        : lift
          ? [s * 7, -14, s * 12.4, -18 + w, s * 14.4, -24 + w]
          : toll
            ? [s * 7, -14, s * 12.6, -14 + w * 3, s * 15.6, -10 - w * 3]
            : [s * 7, -14, s * 12.2, -11 + w, s * 13.4, -6 + w]
      hair(c, p, 3, '#6a4632')
      hair(c, p, 2, '#e0c08c')
      for (const u of [0.3, 0.6, 0.85]) {
        const k = u < 0.5 ? 0 : 2
        const v = u < 0.5 ? u * 2 : (u - 0.5) * 2
        const x = p[k] + (p[k + 2] - p[k]) * v
        const y = p[k + 1] + (p[k + 3] - p[k + 1]) * v
        hair(c, [x - 0.8, y - 0.8, x + 0.8, y + 0.8], 0.6, '#a87c50')
      }
      ell(c, p[4], p[5], 2.2, 2.1, '#c8463c', '#5e1a1c')
      const d = lift ? -1 : 1
      for (const k of [-1.4, 0, 1.4]) hair(c, [p[4] + k * 0.6, p[5] + d * 1.6, p[4] + k * 1.2, p[5] + d * 4.2], 0.9, '#e88a6a')
    }
    arm(-1)
    // clapper: iron tongue under the rim
    const sw = out ? 6.4 + Math.sin(t * 2) * 0.4 : toll ? -Math.sin(t * 13) * 6 : Math.sin(t * 2.4) * 1.6 + step * 1.6
    const cy = out ? 2.4 : toll ? 3.6 : 4
    hair(c, [0, -4, sw * 0.6, 0, sw, cy - 1], 2.4, '#3a3440')
    ell(c, sw, cy, 3, 2.7, '#9a93a6')
    dab(c, sw + 0.6 * LIT, cy + 0.9, 2, 1.4, 'rgba(48,40,72,0.4)')
    gloss(c, sw, cy, -1, -1, 1, 0.8)
    // oak headstock and the crown loops
    hair(c, [-3.4, -23, -2.8, -26.6, 0, -27.8, 2.8, -26.6, 3.4, -23], 2.8, BR_D)
    hair(c, [-3.4, -23, -2.8, -26.6, 0, -27.8, 2.8, -26.6, 3.4, -23], 1.7, BR)
    poly(c, [-8, -25.2, 7.6, -26, 8.4, -28.4, 4, -29.6, -4.6, -29.2, -8.6, -27.6], '#8a5a3a', '#3e221c')
    hair(c, [-6.6, -27.2, 0, -27.7, 6.4, -27.6], 0.6, '#c89464')
    for (const x of [-3.2, 3]) poly(c, [x - 0.9, -29.7, x + 0.9, -29.7, x + 0.9, -24.8, x - 0.9, -24.8], '#5a5664', '#26222e')
    if (!out) hair(c, [7.6, -27.6, 10.6, -28.8, 12, -26.8], 0.8, '#8a5a3a')
    // the bell
    const bell = () => {
      c.moveTo(-6, -23.4)
      c.quadraticCurveTo(0, -26, 6, -23.4)
      c.quadraticCurveTo(8.6, -20, 9, -13)
      c.quadraticCurveTo(9.6, -5.4, 14, -1.6)
      c.quadraticCurveTo(13.6, 0.8, 11.4, 1)
      c.quadraticCurveTo(0, 3.4, -11.4, 1)
      c.quadraticCurveTo(-13.6, 0.8, -14, -1.6)
      c.quadraticCurveTo(-9.6, -5.4, -9, -13)
      c.quadraticCurveTo(-8.6, -20, -6, -23.4)
    }
    blob(c, bell, BR)
    // verdigris running down from the shoulder and along the rim
    for (const [x, y, rx, ry] of [[-5.6, -21, 2.4, 1.3], [5.4, -19, 1.8, 2.4], [-9.6, -3.4, 2.8, 1], [8.6, -2.4, 3, 1]] as const) dab(c, x, y, rx, ry, PAT)
    for (const [x, y, h] of [[-6.6, -20, 4], [6, -17, 5], [10, -2.6, 2.4]] as const) hair(c, [x, y, x + 0.2, y + h], 0.9, PAT)
    volume(c, bell, shade(BR_D, 1.9, -1.6))
    // cast mouldings and the inscription band
    hair(c, [-7.8, -20.4, 0, -21.6, 7.8, -20.4], 0.8, BR_L)
    hair(c, [-8.2, -18.2, 0, -19.4, 8.2, -18.2], 0.6, BR_D)
    for (let k = -5; k < 6; k++) {
      const x = k * 1.35
      const y = -20.1 + k * k * 0.033
      hair(c, [x, y, x + (k % 2) * 0.4, y + 1], 0.55, fury ? '#ffdc7a' : BR_D)
    }
    if (fury) hair(c, [-7.8, -19.3, 0, -20.5, 7.8, -19.3], 2.4, 'rgba(255,150,60,0.28)')
    hair(c, [-11.6, -3.6, 0, -1.2, 11.6, -3.6], 0.9, BR_L)
    hair(c, [-13, -1.2, 0, 1.4, 13, -1.2], 0.7, BR_D)
    // relief of little arches round the waist
    for (const x of [-8.6, 8.6]) for (const k of [0, 1]) hair(c, [x - 0.9 + k * 0.2, -6.2, x - 0.9, -7.8, x, -8.8, x + 0.9, -7.8, x + 0.9 - k * 0.2, -6.2], 0.5, BR_D)
    hair(c, [-7 * LIT, -18, -7.6 * LIT, -12, -9 * LIT, -7], 1.4, 'rgba(255,244,206,0.6)')
    // the old crack
    hair(c, [4.2, 1.6, 5, -1.2, 3.8, -3, 5, -5], 0.7, fury ? '#ffb04a' : '#3a1e1a')
    // face
    eye(c, -2.4, -13.2, 2.4, mood, t)
    eye(c, 4.4, -13.2, 2.4, mood, t)
    mouth(c, 1.4, -7.6, 2.5, mood, t)
    dab(c, -5.6, -9.6, 1.4, 0.8, BLUSH)
    dab(c, 7, -9.6, 1.2, 0.8, BLUSH)
    arm(1)
    c.restore()
    // ringing: nested arcs on both sides
    if (toll) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const u = (t * 1.6 + k / 3) % 1
      const x = 15 + u * 8
      const h = 5 + u * 3
      hair(c, [s * (x - 2), -10 - h, s * (x - 0.6), -10 - h * 0.55, s * x, -10, s * (x - 0.6), -10 + h * 0.55, s * (x - 2), -10 + h], 1.1, `rgba(255,232,160,${(0.85 * (1 - u)).toFixed(2)})`)
    }
    if (b.move === 'squeeze' && b.state !== 'move' && !out) for (let k = 0; k < 6; k++) {
      const a = t * 1.8 + (k * Math.PI) / 3
      spark(c, Math.cos(a) * 17, -17 + Math.sin(a) * 9, 1.2 + (k % 2) * 0.5, a, '#ffe08a')
    }
    aura(c, mood, t, out ? 10 : 4, -32, 15, -14, -14)
  },
  // The Giant Nutcracker: turned and painted wood, red coat with gold frogging, a tall black hat with a brass plate, cotton-wool hair and
  // beard, and a square lever jaw full of teeth. The jaw drops wide to call the walnuts out, the wooden saber swings on a dowel shoulder;
  // for the slam it stands up on its boots. Worn out, the clockwork key at its back stops and the jaw hangs open
  nurnberg: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const call = b.move === 'summon' && (b.state === 'warn' || b.state === 'attack')
    const wind = on('swipe', 'warn')
    const slash = on('swipe', 'attack')
    const rise = on('crush', 'warn')
    const RED = out ? '#b06a62' : fury ? '#e8342c' : '#d23c34'
    const RED_D = '#5a1420'
    const GOLD = out ? '#c8b07a' : '#f4c654'
    const GOLD_D = '#7c4e1a'
    const SKIN = '#f0c090'
    const SKIN_D = '#93573a'
    const WOOL = '#f8f4ec'
    const WOOL_D = '#a49cae'
    // clockwork walk: stiff alternate legs
    const st = b.state === 'move' ? Math.sin(t * 8) : 0
    const rock = b.state === 'move' ? st * 0.05 : out ? 0.1 : Math.sin(t * 2) * 0.012
    const up = rise ? 1.6 : 0
    const sag = out ? 2.2 : 0
    // key turning at the back
    c.save()
    c.translate(-9.4, -13 + sag)
    hair(c, [3, 0, -1.4, 0], 1.6, '#8a6424')
    const kw = out ? 0.7 : Math.abs(Math.cos(t * (call ? 7 : 3)))
    for (const s of [-1, 1]) ell(c, -2.8, s * 2.4 * kw, 1.5, 0.7 + 1.5 * kw, GOLD, GOLD_D)
    dab(c, -2.8, 0, 0.7, 0.7, GOLD_D)
    c.restore()
    // boots and blue-striped trousers
    for (const s of [-1, 1]) {
      const x = s * 3.8
      const lf = Math.max(0, st * s) * 1.8
      poly(c, [x - 2.6, -10 - lf, x + 2.6, -10 - lf, x + 2.4, -4.6 - lf - up * 0.4, x - 2.4, -4.6 - lf - up * 0.4], '#f4ecdc', '#8a7e96')
      hair(c, [x + 1.2, -9.6 - lf, x + 1.1, -5 - lf], 0.9, '#3f62ac')
      poly(c, [x - 2.8, -5.8 - lf, x + 2.8, -5.8 - lf, x + 3, -1.8 - lf, x + 5, -1 - lf, x + 5, 0 - lf, x - 3, 0 - lf], '#34303e', '#14121c')
      hair(c, [x - 2.4, -5.4 - lf, x + 2.4, -5.4 - lf], 0.9, GOLD)
      dab(c, x - 1.2 * LIT, -3.4 - lf, 0.6, 1.4, 'rgba(255,240,220,0.4)')
    }
    c.save()
    c.translate(0, -8 + sag * 0.5 - up)
    c.rotate(rock)
    /** a turned arm: two dowels, brass shoulder, mitten; returns nothing, draws the saber when asked */
    const limb = (sx: number, sy: number, a: number, bend: number, saber: number | null) => {
      const ex = sx + Math.cos(a) * 6
      const ey = sy + Math.sin(a) * 6
      const hx = ex + Math.cos(a + bend) * 5.6
      const hy = ey + Math.sin(a + bend) * 5.6
      if (saber !== null) {
        const px = Math.cos(saber)
        const py = Math.sin(saber)
        poly(c, [hx - py * 0.9, hy + px * 0.9, hx + px * 10 - py * 1.4, hy + py * 10 + px * 1.4, hx + px * 16, hy + py * 16, hx + px * 10 + py * 0.7, hy + py * 10 - px * 0.7, hx + py * 0.7, hy - px * 0.7], '#e4e8ee', '#5c6680')
        hair(c, [hx + px * 2, hy + py * 2, hx + px * 13, hy + py * 13], 0.5, '#ffffff')
        hair(c, [hx + py * 2.6, hy - px * 2.6, hx - py * 2.6, hy + px * 2.6], 1.5, GOLD)
      }
      hair(c, [sx, sy, ex, ey], 4.8, RED_D)
      hair(c, [sx, sy, ex, ey], 3.6, RED)
      hair(c, [ex, ey, hx, hy], 4.4, RED_D)
      hair(c, [ex, ey, hx, hy], 3.2, RED)
      hair(c, [ex + (hx - ex) * 0.66 - Math.sin(a + bend) * 1.6, ey + (hy - ey) * 0.66 + Math.cos(a + bend) * 1.6, ex + (hx - ex) * 0.66 + Math.sin(a + bend) * 1.6, ey + (hy - ey) * 0.66 - Math.cos(a + bend) * 1.6], 1.4, GOLD)
      dab(c, ex, ey, 0.8, 0.8, RED_D)
      ell(c, hx, hy, 2, 1.9, '#fbf6ea', '#9a90a8')
    }
    // far arm: on the belt, thrown up to call
    limb(-6.6, -10.4, call ? -2.5 + Math.sin(t * 9) * 0.1 : rise ? -2.2 : out ? 1.9 : 2.2, call || rise ? 0.5 : out ? -0.2 : -1.6, null)
    // coat: barrel chest, skirt, gold frogging, white cross belt
    blob(c, () => {
      c.moveTo(-6.6, -12.6)
      c.quadraticCurveTo(0, -14.6, 6.6, -12.6)
      c.lineTo(7, -4)
      c.lineTo(7.8, 0.8)
      c.quadraticCurveTo(0, 2.4, -7.8, 0.8)
      c.lineTo(-7, -4)
    }, RED, shade(RED_D, 1.7, -1.4))
    hair(c, [-7, -3.6, 0, -2.6, 7, -3.6], 2.2, '#fbf6ea')
    poly(c, [-1.6, -4.4, 1.8, -4.4, 1.8, -1.4, -1.6, -1.4], GOLD, GOLD_D)
    for (const y of [-10.6, -8.4, -6.2]) {
      hair(c, [-4.4, y - 0.5, 0, y, 4.4, y - 0.5], 0.9, GOLD)
      for (const x of [-4.4, 4.4]) dab(c, x, y - 0.5, 0.8, 0.8, '#fff0b8')
    }
    hair(c, [-7.4, 0.4, 0, 1.6, 7.4, 0.4], 0.8, GOLD)
    for (const s of [-1, 1]) {
      ell(c, s * 6.6, -12, 2.9, 1.5, GOLD, GOLD_D)
      for (const k of [-1.4, 0, 1.4]) hair(c, [s * 6.6 + k, -11.2, s * 6.6 + k * 1.2, -9.6], 0.6, '#ffe69a')
    }
    // head: a turned block with painted cheeks; the jaw drops on its lever
    c.save()
    c.translate(0.8, -13.4)
    c.rotate(out ? 0.12 : wind ? -0.07 : 0)
    const gape = out ? 3.2 : call ? 3.4 + Math.sin(t * 20) * 0.8 : mood === 'angry' ? 2.4 : fury ? 1.2 + Math.abs(Math.sin(t * 8)) : mood === 'warn' ? 0.5 : 0.8 + Math.max(0, Math.sin(t * 2.4)) * 0.6
    for (const s of [-1, 1]) puff(c, s * 6.6, -6.4, 1.6, 3, 7, 1.6, WOOL, WOOL_D)
    poly(c, [-6, -11.4, 6.4, -11.4, 6.6, -4, 6, -1.4, -5.6, -1.4, -6.2, -4], SKIN, SKIN_D)
    // open mouth, then the jaw block with the beard
    poly(c, [-3.8, -3.6, 5, -3.6, 5, -1 + gape, -3.8, -1 + gape], '#4a1420')
    for (let k = 0; k < 5; k++) rect(c, -3.4 + k * 1.68, -3.6, 1.4, 1.5, '#fffaf0')
    poly(c, [-4.4, -1.4 + gape, 5.6, -1.4 + gape, 5, 1.9 + gape, -3.8, 1.9 + gape], SKIN, SKIN_D)
    for (let k = 0; k < 5; k++) rect(c, -3.2 + k * 1.62, -2.3 + gape, 1.35, 1.3, '#fffaf0')
    for (const x of [-4.6, 5.8]) hair(c, [x, -4, x, 1.4 + gape], 0.6, SKIN_D)
    blob(c, () => {
      c.moveTo(-3.6, 0.6 + gape)
      c.lineTo(4.8, 0.6 + gape)
      c.quadraticCurveTo(5, 4.6 + gape, 2.8, 5.4 + gape)
      c.quadraticCurveTo(1.8, 7.6 + gape, 0.6, 7.8 + gape)
      c.quadraticCurveTo(-0.6, 7.4 + gape, -1.4, 5.4 + gape)
      c.quadraticCurveTo(-3.8, 4.4 + gape, -3.6, 0.6 + gape)
    }, WOOL, shade(WOOL_D, 1.1, -1.1))
    for (const k of [-1.6, 0.6, 2.8]) hair(c, [k, 2 + gape, k * 0.7 + 0.2, 5 + gape], 0.45, WOOL_D)
    // moustache, nose, cheeks, eyes
    for (const s of [-1, 1]) hair(c, [0.8, -4.6, 0.8 + s * 2.8, -4.2, 0.8 + s * 5, -5.6], 1.5, '#3a3040')
    ell(c, 1.4, -6, 1.3, 1.2, '#e89a72', SKIN_D)
    dab(c, -3.8, -5.6, 1.3, 1, 'rgba(232,90,80,0.6)')
    dab(c, 5.2, -5.6, 1, 1, 'rgba(232,90,80,0.6)')
    eye(c, -1.8, -8.4, 2.2, mood, t)
    eye(c, 3.9, -8.4, 2.2, mood, t)
    // hat: lacquered black, brass plate and chain, red plume
    const hb = -10.8
    if (!out) for (const [dx, h, col] of [[-1, 6, '#b82a34'], [1, 6.6, '#f0584a'], [0, 8, '#e0403a']] as const) ell(c, 0.4 + dx + Math.sin(t * 3) * 0.3, hb - 9.4 - h * 0.35, 1.5, h * 0.42, col, '#6a141e')
    else ell(c, 5, hb - 7.6, 3.4, 1.5, '#c05a54', '#6a141e', 0.5)
    blob(c, () => {
      c.moveTo(-6, hb)
      c.lineTo(-6.6, hb - 8.6)
      c.quadraticCurveTo(0, hb - 10.8, 7, hb - 8.6)
      c.lineTo(6.4, hb)
      c.quadraticCurveTo(0, hb + 1.4, -6, hb)
    }, out ? '#5a5666' : '#383444', shade('#12101a', 1.7, -1.4))
    hair(c, [-4.6 * LIT, hb - 8, -4.2 * LIT, hb - 1.6], 1.3, 'rgba(255,238,220,0.42)')
    hair(c, [-6.4, hb - 8.2, 0, hb - 9.8, 6.8, hb - 8.2], 1, GOLD)
    hair(c, [-6, hb - 0.6, 0, hb + 0.6, 6.4, hb - 0.6], 1.6, GOLD)
    poly(c, [0.4, hb - 7.6, 2.8, hb - 5.4, 2, hb - 2.4, 0.4, hb - 1.4, -1.2, hb - 2.4, -2, hb - 5.4], GOLD, GOLD_D)
    dab(c, 0.4, hb - 4.6, 1, 1, '#d23c34')
    c.restore()
    // near arm and the saber
    const sa = wind ? [-1, -0.5, -2.15] : slash ? [0.5, -0.2, 0.32] : call ? [-1.1, -0.4, -1.4] : rise ? [-0.7, -0.7, -1.7] : out ? [0.9, -0.1, 0.2] : [0.9, -1.1, -1.05 + Math.sin(t * 2) * 0.05]
    limb(6.6, -10.4, sa[0], sa[1], sa[2])
    c.restore()
    if (slash) for (const k of [0, 1, 2]) hair(c, [14 + k * 2.4, -22 + k * 2, 23 + k * 1.6, -13 + k, 25, -4 - k], 1, `rgba(255,248,230,${(0.8 - k * 0.22).toFixed(2)})`)
    if (out) for (const k of [0, 1]) {
      const u = (t * 0.6 + k / 2) % 1
      hair(c, [-12 - u * 3, -14 - u * 6, -13.4 - u * 3, -15 - u * 6, -12 - u * 3, -16 - u * 6], 0.8, `rgba(120,90,50,${(0.7 * (1 - u)).toFixed(2)})`)
    }
    aura(c, mood, t, 9.4, -35 + sag, 10, -20, -9)
  },
  // The Flower Clock: a round bed that climbed out of the lakeside lawn: clipped box hedge for a rim, rings of begonias, twelve gilt markers, a
  // marigold heart for a face; its gilded hour and minute hands are the arms, two clods of turf the feet. It winds the hour hand back
  // before the swing, folds into a ring of petals to vanish, lifts both hands to shed blossoms; worn out, the hands droop and petals fall
  cenevre: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const wind = on('swipe', 'warn')
    const slash = on('swipe', 'attack')
    const fade = on('teleport', 'warn')
    const rain = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const LEAF = out ? '#8a9464' : '#4e9a48'
    const LEAF_D = '#1e4630'
    const ROSE = out ? '#c88a92' : fury ? '#ff3e54' : '#ec4a72'
    const PINK = out ? '#dcbcb8' : '#ffb4c4'
    const SUN = out ? '#d8c084' : '#ffce4a'
    const GOLD = out ? '#c4b080' : '#f6cc5a'
    const GOLD_D = '#7a4e18'
    const st = b.state === 'move' ? Math.sin(t * 7) : 0
    const bob = b.state === 'move' ? Math.abs(st) * 1 : Math.sin(t * 2.4) * 0.3
    const cy = out ? -13.4 : rain ? -17 : -15.8 - bob
    // turf feet
    for (const s of [-1, 1]) {
      const x = s * 6.4
      const lf = Math.max(0, st * s) * 1.8
      ell(c, x + 0.8, -1.7 - lf, 4.4, 2, '#8a5c3e', '#3e241c')
      puff(c, x + 0.4, -3 - lf, 2.6, 0.7, 7, 1.3, LEAF, LEAF_D)
    }
    /** a gilded clock hand used as an arm: stem from (x, y) at angle a, spade tip */
    const hand = (x: number, y: number, a: number, len: number, fat: number) => {
      const px = Math.cos(a)
      const py = Math.sin(a)
      const at = (u: number, v: number): [number, number] => [x + px * u - py * v, y + py * u + px * v]
      const flatten = (l: [number, number][]) => l.flat()
      poly(c, flatten([at(0, -1.1 * fat), at(len * 0.6, -0.9 * fat), at(len * 0.6, 0.9 * fat), at(0, 1.1 * fat)]), GOLD)
      poly(c, flatten([at(len * 0.56, 0), at(len * 0.66, -2.5 * fat), at(len * 0.8, -2 * fat), at(len, 0), at(len * 0.8, 2 * fat), at(len * 0.66, 2.5 * fat)]), GOLD)
      hair(c, flatten([at(1, 0.7 * fat), at(len * 0.6, 0.6 * fat), at(len * 0.66, 2 * fat), at(len * 0.78, 1.6 * fat), at(len * 0.95, 0.1)]), 0.7, 'rgba(122,78,24,0.6)')
      hair(c, flatten([at(1, -0.4), at(len * 0.6, -0.4)]), 0.6, '#fff4c4')
      dab(c, ...at(len * 0.74, 0), 0.9 * fat, 0.9 * fat, ROSE)
      ell(c, x, y, 1.9, 1.9, GOLD)
      dab(c, x - 0.5 * LIT, y - 0.5, 0.8, 0.6, '#fff4c4')
    }
    // minute hand behind
    const ma = out ? 2 : rain ? -2.1 + Math.sin(t * 6) * 0.12 : fade ? -2.7 : wind ? 2.8 : 2.5 + Math.sin(t * 2) * 0.12
    hand(-10.6, cy + 2, ma, 13.4, 0.8)
    // bed of the dial: hedge rim
    c.save()
    c.translate(0, cy)
    if (out) c.rotate(0.14)
    const R = fade ? 12.4 + Math.sin(t * 18) * 0.4 : 12.6
    puff(c, 0, 0, R, R, 18, 2.3, LEAF, LEAF_D)
    for (let k = 0; k < 18; k++) {
      const a = k * 0.349 + 0.1
      dab(c, Math.cos(a) * (R + 0.6) - 0.4 * LIT, Math.sin(a) * (R + 0.6) - 0.5, 0.8, 0.6, 'rgba(206,238,150,0.55)')
    }
    ell(c, 0, 0, 11.6, 11.6, out ? '#7c8658' : '#3c8246', LEAF_D)
    // outer ring: rose begonias with light hearts; every third is white like the hour marks
    for (let k = 0; k < 24; k++) {
      const a = (k * Math.PI) / 12 + (fade ? t * 3 : 0)
      const x = Math.cos(a) * 10
      const y = Math.sin(a) * 10
      dab(c, x, y, 1.55, 1.55, k % 2 ? ROSE : PINK)
      dab(c, x - 0.4 * LIT, y - 0.4, 0.6, 0.6, k % 2 ? '#ff9ab0' : '#fff6f2')
    }
    // inner ring of small violet flowers, quarter marks in gilt
    for (let k = 0; k < 20; k++) {
      const a = (k * Math.PI) / 10
      dab(c, Math.cos(a) * 7.9, Math.sin(a) * 7.9, 1, 1, k % 2 ? (out ? '#a89ab4' : '#8a62c8') : out ? '#dcd4c4' : '#fff4e4')
    }
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2
      ell(c, Math.cos(a) * 9.8, Math.sin(a) * 9.8, 1.9, 1.9, '#fff8e8')
      for (const w of [-0.6, 0.6]) hair(c, [Math.cos(a) * 9.8 + w, Math.sin(a) * 9.8 - 1, Math.cos(a) * 9.8 + w, Math.sin(a) * 9.8 + 1], 0.6, GOLD_D)
    }
    // marigold heart: petals, then the face
    puff(c, 0, 0, 5.7, 5.7, 14, 1.35, out ? '#c89a58' : '#f09a34', '#8a441a')
    ell(c, 0, 0, 6.3, 6.3, SUN, '#c07a24')
    gloss(c, 0, 0, -3, -3.6, 1.8, 0.5)
    eye(c, -1.9, -1.4, 2.25, mood, t)
    eye(c, 3.3, -1.4, 2.25, mood, t)
    mouth(c, 1, 3.4, 2, mood, t)
    dab(c, -4.2, 1.6, 1.1, 0.7, BLUSH)
    dab(c, 5.2, 1.6, 0.8, 0.7, BLUSH)
    // a small tuft of tall flowers on top, the second hand's red pin
    for (const [x, h, col] of [[-3, 4.4, PINK], [0, 6, ROSE], [3, 4.6, '#fff4e4']] as const) {
      const wv = out ? x * 0.4 + 2.4 : Math.sin(t * 2.6 + x) * 0.5
      hair(c, [x * 0.8, -12.4, x + wv * 0.4, -14 - h * 0.4], 0.9, LEAF_D)
      ell(c, x + wv, -13.6 - h * (out ? 0.2 : 0.6), 1.7, 1.7, col, '#7a2440')
      dab(c, x + wv, -13.6 - h * (out ? 0.2 : 0.6), 0.6, 0.6, SUN)
    }
    c.restore()
    // hour hand in front: short, fat, the one that hits
    const ha = wind ? -1.45 + Math.sin(t * 22) * 0.05 : slash ? 0.36 : rain ? -1 + Math.sin(t * 6 + 1) * 0.12 : fade ? -0.5 : out ? 1.3 : 0.5 + Math.sin(t * 2.2) * 0.12
    hand(10.6, cy + 2.4, ha, slash ? 14 : 11, 1.25)
    if (slash) for (const k of [0, 1, 2]) hair(c, [14 + k * 2, -26 + k * 2, 23 + k, -17 + k, 25 - k * 0.6, -7 - k], 1, `rgba(255,240,190,${(0.8 - k * 0.22).toFixed(2)})`)
    // loose petals: a ring when it vanishes, a fountain in the rage, a few falling when worn out
    if (fade) for (let k = 0; k < 9; k++) {
      const a = t * 4 + k * 0.698
      ell(c, Math.cos(a) * 17, cy + Math.sin(a) * 15, 1.2, 0.8, k % 2 ? ROSE : PINK, '#7a2440', a)
    }
    if (rain) for (let k = 0; k < 8; k++) {
      const u = (t * 1.1 + k / 8) % 1
      dab(c, (k - 3.5) * 4.6 * (0.4 + u), cy - 16 - Math.sin(u * Math.PI) * 9, 1.1, 0.8, k % 2 ? ROSE : SUN)
    }
    if (out) for (let k = 0; k < 3; k++) {
      const u = (t * 0.5 + k / 3) % 1
      dab(c, -9 + k * 8 + Math.sin(u * 6 + k) * 1.6, -20 + u * 19, 1, 0.7, k % 2 ? ROSE : PINK)
    }
    aura(c, mood, t, out ? 3 : 0, cy - 21, 15, cy + 2, -15)
  },
  // The Empty Spacesuit: a white pressure suit with nobody in it: a big glass helmet full of night, two lit eyes among drifting stars, safety
  // orange stripes, a chest box that still blinks. The gloves float a little away from their cuffs, starlight leaks in the gap. For the pull the
  // visor swings open on a whirl; for the slam it rises weightless; worn out, it runs out of air and folds at the waist
  houston: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const pull = b.move === 'pull' && (b.state === 'warn' || b.state === 'attack')
    const rise = on('crush', 'warn')
    const slam = on('crush', 'attack')
    const rain = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const SUIT = out ? '#d4cedc' : '#f4eee6'
    const SUIT_D = '#5c5880'
    const ORG = out ? '#c89070' : fury ? '#ff6a2a' : '#f08a3e'
    const ORG_D = '#7a3418'
    const STEEL = '#a8b2c8'
    const STEEL_D = '#3c4464'
    const st = b.state === 'move' ? Math.sin(t * 6) : 0
    const float = out ? 0 : rise ? -2 : Math.sin(t * 1.8) * 0.5 - Math.abs(st) * 0.6
    const sag = out ? 3 : slam ? 1.4 : 0
    // life support pack behind
    poly(c, [-10.6, -24 + sag + float, -3, -25 + sag + float, -3, -9.6 + float, -10, -9 + float], '#c6c8d6', STEEL_D)
    for (const k of [0, 1, 2]) hair(c, [-9.4, -20.4 + k * 3 + sag + float, -5, -20.8 + k * 3 + sag + float], 0.8, STEEL)
    hair(c, [-8.4, -24 + sag + float, -8.8, -29 + sag + float], 0.8, STEEL_D)
    dab(c, -8.8, -29.6 + sag + float, 1.1, 1.1, Math.sin(t * 5) > 0 && !out ? '#ff6a4a' : '#8a4a4a')
    // legs: bellows at the knee, heavy boots
    for (const s of [-1, 1]) {
      const x = s * 4.3
      const lf = Math.max(0, st * s) * 2 + (rise ? 1.8 + s * 0.5 : 0)
      const kx = x + s * (out ? 1.6 : 0.4)
      hair(c, [x, -10 + float * 0.5, kx, -6.4 - lf, x, -3.4 - lf], 6.6, SUIT_D)
      hair(c, [x, -10 + float * 0.5, kx, -6.4 - lf, x, -3.4 - lf], 5.4, SUIT)
      hair(c, [x + 1.7 * LIT, -10, kx + 1.8 * LIT, -6.4 - lf, x + 1.6 * LIT, -3.6 - lf], 1.3, 'rgba(70,64,120,0.26)')
      for (const k of [-1, 0.6]) hair(c, [kx - 2.4, -6.4 - lf + k, kx + 2.4, -6.2 - lf + k], 0.5, 'rgba(92,88,128,0.7)')
      blob(c, () => {
        c.moveTo(x - 3, -4 - lf)
        c.lineTo(x + 2.6, -4 - lf)
        c.quadraticCurveTo(x + 5.6, -3 - lf, x + 5.4, -0.9 - lf)
        c.lineTo(x + 5.2, -lf)
        c.lineTo(x - 3.2, -lf)
      }, STEEL, shade(STEEL_D, 1.1, -1))
      hair(c, [x - 3, -0.7 - lf, x + 5.2, -0.7 - lf], 1.2, STEEL_D)
      hair(c, [x - 2.6, -3.6 - lf, x + 2.4, -3.6 - lf], 1, ORG)
    }
    /** a puffed arm from the shoulder; the glove hangs in the air past the cuff with stars in the gap */
    const arm = (s: number, ex: number, ey: number, hx: number, hy: number) => {
      const sx = s * 7
      const sy = -18.6 + sag + float
      const bend = [sx, sy, ex, ey + float, ex + (hx - ex) * 0.62, ey + (hy - ey) * 0.62 + float]
      hair(c, bend, 6.4, SUIT_D)
      hair(c, bend, 5.2, SUIT)
      hair(c, [sx + 0.4, sy + 1.4, ex + 0.4, ey + 1.5 + float], 1.4, 'rgba(70,64,120,0.24)')
      dab(c, ex, ey + float, 1.8, 1.8, ORG)
      const cx = bend[4]
      const cy = bend[5]
      dab(c, cx, cy, 2.7, 2.7, '#20244a')
      dab(c, cx + (hx - ex) * 0.1, cy + (hy - ey) * 0.1, 0.5, 0.5, '#fff6d0')
      const gx = hx + Math.sin(t * 2.4 + s) * 0.4
      const gy = hy + float + Math.cos(t * 2.1 + s) * 0.4
      spark(c, (cx + gx) / 2 + 0.6, (cy + gy) / 2, 0.8, t, '#ffe9a8')
      ell(c, gx, gy, 2.8, 2.6, '#d8dce8', STEEL_D)
      const a = Math.atan2(hy - ey, hx - ex)
      for (const k of [-0.6, 0, 0.6]) hair(c, [gx + Math.cos(a + k) * 1.8, gy + Math.sin(a + k) * 1.8, gx + Math.cos(a + k * 0.8) * 4, gy + Math.sin(a + k * 0.8) * 4], 1.7, '#d8dce8')
      hair(c, [gx + Math.cos(a - 1.4) * 1.4, gy + Math.sin(a - 1.4) * 1.4, gx + Math.cos(a - 1.1) * 3.4, gy + Math.sin(a - 1.1) * 3.4], 1.5, '#d8dce8')
      hair(c, [gx - Math.sin(a) * 2.2, gy + Math.cos(a) * 2.2, gx + Math.sin(a) * 2.2, gy - Math.cos(a) * 2.2], 0.9, ORG)
    }
    const w = Math.sin(t * 2.2) * 0.8
    if (pull) arm(-1, -12.4, -20, -16.4, -25 + w * 2)
    else if (rain) arm(-1, -11.6, -24, -13.4, -31 + w)
    else if (rise) arm(-1, -12.4, -22, -17, -24 + w)
    else if (out) arm(-1, -10.4, -11, -11.6, -4.6)
    else arm(-1, -11.4, -14 + st, -12.4, -8 + st * 1.6 + w)
    // torso
    blob(c, () => {
      c.moveTo(-6.6, -21.6 + sag + float)
      c.quadraticCurveTo(0, -23.6 + sag + float, 6.8, -21.6 + sag + float)
      c.quadraticCurveTo(9.4, -15 + sag * 0.6 + float, 7.8, -8.6 + float)
      c.quadraticCurveTo(0, -6 + float, -7.6, -8.6 + float)
      c.quadraticCurveTo(-9.2, -15 + sag * 0.6 + float, -6.6, -21.6 + sag + float)
    }, SUIT, shade(SUIT_D, 1.7, -1.6))
    hair(c, [-7.6, -10.6 + float, 0, -8.6 + float, 7.8, -10.6 + float], 1.7, ORG)
    for (const s of [-1, 1]) hair(c, [s * 6.4, -20.6 + sag + float, s * 7, -16.4 + sag * 0.7 + float], 1.2, ORG)
    // chest box, hose, lamps
    poly(c, [-3.2, -17 + sag * 0.6 + float, 4.6, -17 + sag * 0.6 + float, 4.2, -11.8 + float + sag * 0.3, -2.8, -11.8 + float + sag * 0.3], '#7c88a8', STEEL_D)
    for (let k = 0; k < 3; k++) dab(c, -1.2 + k * 2, -15.4 + sag * 0.6 + float, 0.75, 0.75, out ? '#6a6480' : [['#ff6a5a', '#ffd86a', '#7ae0a0'][k], '#4a5474'][(Math.floor(t * 3) + k) % 3 ? 0 : 1])
    rect(c, -1.6, -13.8 + sag * 0.5 + float, 4.4, 1.1, '#2a3050')
    hair(c, [-2.6, -13 + float + sag * 0.4, -6.4, -12.6 + float, -7, -17 + sag + float], 1.5, STEEL_D)
    hair(c, [-2.6, -13 + float + sag * 0.4, -6.4, -12.6 + float, -7, -17 + sag + float], 0.8, STEEL)
    // helmet
    c.save()
    c.translate(0.6, -26.4 + sag * 1.5 + float)
    c.rotate(out ? 0.24 : pull ? -0.06 : Math.sin(t * 1.4) * 0.03)
    hair(c, [-5.8, 5.4, 0, 6.8, 5.8, 5.4], 3.2, STEEL_D)
    hair(c, [-5.6, 5.2, 0, 6.6, 5.6, 5.2], 2, STEEL)
    ell(c, 0, -0.6, 10.2, 8.7, SUIT, SUIT_D)
    ell(c, 1, -0.2, 8.6, 7, '#1c2250', '#0c0e28')
    // the night inside: nebula, drifting stars
    dab(c, -2.4, 2.4, 4, 2.2, fury ? 'rgba(240,110,90,0.5)' : 'rgba(120,96,200,0.5)')
    dab(c, 4.6, -3, 2.8, 1.7, fury ? 'rgba(255,170,90,0.4)' : 'rgba(90,150,220,0.42)')
    if (pull) {
      for (let k = 0; k < 3; k++) {
        const a = -t * 7 + (k * Math.PI * 2) / 3
        const p: number[] = []
        for (let i = 0; i < 7; i++) p.push(1 + Math.cos(a + i * 0.5) * (7 - i) * 1, -0.2 + Math.sin(a + i * 0.5) * (7 - i) * 0.82)
        hair(c, p, 0.8, 'rgba(190,214,255,0.75)')
      }
    }
    for (let k = 0; k < 11; k++) {
      const u = frac(k * 0.381 + t * 0.03 * (1 + (k % 3)))
      const y = Math.sin(k * 2.4) * 5
      const m = Math.sqrt(1 - (y / 6.4) ** 2) * 7.6
      const tw = 0.3 + 0.24 * Math.abs(Math.sin(t * 2 + k))
      dab(c, 1 + (u * 2 - 1) * m, -0.2 + y, tw, tw, k % 3 ? '#ffffff' : '#ffe29a')
    }
    const glow = fury ? 'rgba(255,140,80,0.4)' : 'rgba(150,220,255,0.34)'
    if (!out) for (const x of [-2, 4.8]) dab(c, x, -0.8, 3.4, 3.2, glow)
    eye(c, -2, -0.8, 2.4, mood, t, '#d8ecff')
    eye(c, 4.8, -0.8, 2.4, mood, t, '#d8ecff')
    mouth(c, 1.6, 3.9, 1.9, mood, t, '#d8ecff')
    // glass: one long reflection, the visor rim, the lamp
    hair(c, [-6 * LIT, -2.2, -4.6 * LIT, -5, -1.6 * LIT, -6.4], 1.1, 'rgba(255,255,255,0.72)')
    hair(c, [-6.6 * LIT, 0.4, -6.5 * LIT, 1.4], 0.9, 'rgba(255,255,255,0.5)')
    if (out) hair(c, [6.4, -4.6, 4.6, -3, 5.6, -1.6, 3.6, 0.4, 5.8, -1.4, 7.6, -0.8], 0.55, '#eaf4ff')
    poly(c, [-3.6, -8.6, 3.4, -8.6, 2.6, -10.6, -2.8, -10.6], ORG, ORG_D)
    dab(c, 0, -9.8, 1.2, 0.6, out ? '#a89a90' : '#fff6c8')
    c.restore()
    if (pull) arm(1, 12.6, -20, 16.6, -25 - w * 2)
    else if (rain) arm(1, 11.8, -24, 13.8, -31 - w)
    else if (rise) arm(1, 12.6, -22, 17.2, -24 - w)
    else if (out) arm(1, 10.8, -11, 12.4, -4.4)
    else arm(1, 11.6, -14 - st, 13.8, -9.4 - st * 1.6 - w)
    // air drawn in, dust under the weightless boots, air leaking when spent
    if (pull) for (let k = 0; k < 8; k++) {
      const u = 1 - ((t * 1.3 + k / 8) % 1)
      const s = k % 2 ? 1 : -1
      hair(c, [s * (9 + u * 14), -24 + ((k * 5) % 13) * u, s * (12 + u * 17), -24 + ((k * 5) % 13) * u * 1.2], 0.9, `rgba(214,228,255,${(0.8 * (1 - u) + 0.1).toFixed(2)})`)
    }
    if (rise) for (let k = 0; k < 5; k++) dab(c, -8 + k * 4, 0.4 - ((t * 9 + k * 2.3) % 6), 0.7, 0.7, 'rgba(230,224,240,0.6)')
    if (out) for (let k = 0; k < 3; k++) {
      const u = (t * 0.9 + k / 3) % 1
      dab(c, -11 - u * 7, -17 - u * 5, 0.9 + u * 2, 0.8 + u * 1.6, `rgba(240,246,255,${(0.6 * (1 - u)).toFixed(2)})`)
    }
    aura(c, mood, t, out ? 9 : 7, -35 + sag, 13, -23, -12)
  },
  // The Rusty Locomotive: a narrow-gauge engine from the train cemetery: a round smokebox door for a face, a tall flared chimney, a cowcatcher
  // jaw, salt caked along the boiler and the frames. It paws with its wheels before the charge, blows steam from the cylinders for the waves,
  // rears and drops to crack the crust; worn out, the fire dies, the chimney bends and the door hangs askew
  uyuni: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const wind = on('charge', 'warn')
    const rush = on('charge', 'attack')
    const blow = b.move === 'sweep' && (b.state === 'warn' || b.state === 'attack')
    const rear = on('quake', 'warn')
    const RUST = out ? '#a06c5c' : fury ? '#cc5232' : '#b4583a'
    const RUST_D = '#48202a'
    const RUST_L = out ? '#c49a84' : '#e08c58'
    const IRON = '#4c4658'
    const IRON_D = '#1e1a2a'
    const SALT = '#fbf4f4'
    const spin = rush ? t * 22 : wind ? t * 26 : b.state === 'move' ? t * 8 : 0
    const bump = rush ? Math.abs(Math.sin(t * 20)) * 0.7 : b.state === 'move' ? Math.abs(Math.sin(t * 8)) * 0.6 : 0
    c.save()
    c.translate(0, -bump)
    if (rear) {
      c.translate(-12, 0)
      c.rotate(-0.13)
      c.translate(12, 0)
    } else if (out) {
      c.translate(-6, 0)
      c.rotate(0.05)
      c.translate(6, 0)
    } else if (wind) c.translate(Math.sin(t * 30) * 0.4 - 1, 0)
    // cab at the back: bent roof, empty window with dusk in it
    poly(c, [-18, -23, -8, -23, -8, -6, -17.4, -6], RUST, RUST_D)
    poly(c, [-15.8, -20.6, -10.2, -20.6, -10.2, -14.6, -15.6, -14.6], fury && !out ? '#ff9a4a' : '#6a5a8c', IRON_D)
    if (!out) dab(c, -14, -16.4, 1.6, 1.2, fury ? '#ffe07a' : 'rgba(255,200,180,0.6)')
    poly(c, [-20, -23, -6.4, -23.6, -7.4, -26, -13, -27, -19, -25.6], IRON, IRON_D)
    hair(c, [-18.4, -25.2, -13, -26.4, -8, -25.6], 0.8, 'rgba(255,226,206,0.6)')
    for (const [x, y] of [[-16.6, -12.4], [-9.4, -12.4], [-16.4, -8.6], [-9.4, -8.6]] as const) dab(c, x, y, 0.5, 0.5, RUST_L)
    // boiler
    blob(c, () => {
      c.moveTo(-9, -21.4)
      c.lineTo(7, -21.6)
      c.lineTo(7, -6.4)
      c.lineTo(-9, -6.4)
      c.closePath()
    }, RUST, shade(RUST_D, 0.6, -2.4))
    hair(c, [-8.4, -19.4, 3, -19.6], 1.3, 'rgba(255,214,170,0.6)')
    for (const x of [-5.6, 0]) {
      hair(c, [x, -21.2, x, -6.8], 1.5, IRON)
      hair(c, [x - 0.4, -21, x - 0.4, -7], 0.4, 'rgba(240,210,210,0.55)')
      for (const y of [-19, -15.6, -12.2, -8.8]) dab(c, x + 0.1, y, 0.42, 0.42, '#a89aac')
    }
    // eaten patches and rust runs
    for (const [x, y, rx, ry] of [[-3, -11.4, 1.8, 1.1], [-7.4, -16.4, 1.1, 1.6], [2.6, -9, 1.4, 0.8]] as const) dab(c, x, y, rx, ry, 'rgba(70,28,36,0.62)')
    for (const [x, y, h] of [[-3.4, -10.4, 3], [-7.2, -15, 4.4], [-2, -17.6, 3]] as const) hair(c, [x, y, x + 0.2, y + h], 0.7, 'rgba(96,36,30,0.5)')
    // dome, whistle
    ell(c, -3, -22, 3.4, 3, '#d08a4a', RUST_D)
    gloss(c, -3, -22.4, -1.1, -1, 1, 0.5)
    hair(c, [0.8, -21.6, 0.8, -25.4], 1.2, '#d8a860')
    dab(c, 0.8, -26, 1, 0.8, '#f0cc84')
    // salt caked on top
    for (const [x, y, r] of [[-7.4, -21.8, 1.4], [-6, -22.2, 1.1], [3.4, -22, 1.2], [-17, -26.2, 1.3], [-15, -26.8, 1.1]] as const) ell(c, x, y, r * 1.5, r * 0.8, SALT)
    // chimney with a flared crown
    c.save()
    c.translate(6.2, -21.6)
    c.rotate(out ? 0.42 : wind ? -0.05 : 0)
    poly(c, [-2.6, 0.6, 2.6, 0.6, 2.2, -6.4, 4.2, -9.6, -4.2, -9.6, -2.2, -6.4], IRON, IRON_D)
    poly(c, [-4.8, -9.4, 4.8, -9.4, 4.4, -11.2, -4.4, -11.2], RUST, RUST_D)
    hair(c, [-1.4 * LIT, -0.4, -1.2 * LIT, -6.2], 0.9, 'rgba(255,230,220,0.5)')
    if (fury && !out) flame(c, 0, -10.8, 2.4, 5, t)
    c.restore()
    const smoke = out ? 'rgba(196,182,204,' : fury ? 'rgba(110,84,100,' : 'rgba(232,220,232,'
    for (let k = 0; k < 4; k++) {
      const u = (t * (rush || wind ? 2 : 0.8) + k / 4) % 1
      dab(c, (out ? 10.6 : 6.2) - u * (rush ? 22 : 6) + Math.sin(u * 5 + k) * 0.8, -33.6 - u * 9 + (out ? 4 : 0), 1.7 + u * 3.2, 1.5 + u * 2.6, `${smoke}${(0.62 * (1 - u)).toFixed(2)})`)
    }
    // frame, running gear
    poly(c, [-18.4, -7.4, 13, -7.4, 13, -4.6, -18.4, -4.6], IRON, IRON_D)
    hair(c, [-18, -7, 10, -7], 0.6, 'rgba(255,220,210,0.45)')
    for (const [x, r] of [[-13.4, 4.4], [-4, 4.4], [5, 4.4]] as const) {
      ell(c, x, -r, r, r, IRON, IRON_D)
      ell(c, x, -r, r * 0.68, r * 0.68, RUST_L, RUST_D)
      for (let k = 0; k < 3; k++) {
        const a = spin + (k * Math.PI) / 3
        hair(c, [x - Math.cos(a) * r * 0.62, -r - Math.sin(a) * r * 0.62, x + Math.cos(a) * r * 0.62, -r + Math.sin(a) * r * 0.62], 0.9, IRON)
      }
      dab(c, x, -r, 1.2, 1.2, '#e8c0a0')
    }
    {
      const rx = Math.cos(spin) * 2
      const ry = Math.sin(spin) * 2
      hair(c, [-13.4 + rx, -4.4 + ry, 5 + rx, -4.4 + ry], 1.9, IRON_D)
      hair(c, [-13.4 + rx, -4.4 + ry, 5 + rx, -4.4 + ry], 1.1, '#c8bccc')
    }
    // steam cylinder
    poly(c, [5.6, -9.4, 12, -9.4, 12, -5.4, 5.6, -5.4], '#8a7a8c', IRON_D)
    // cowcatcher: a jaw of iron bars
    poly(c, [9.4, -5.4, 17, -5.4, 20.4, 0, 9.8, 0], RUST, RUST_D)
    for (const k of [0, 1, 2, 3]) hair(c, [11 + k * 1.8, -5, 11.6 + k * 2.5, -0.4], 0.8, IRON)
    hair(c, [9.6, -5.2, 17, -5.2], 1.2, RUST_L)
    // smokebox door: the face
    c.save()
    c.translate(9.6, -14.4)
    c.rotate(out ? 0.16 : 0)
    ell(c, 0, 0, 9.4, 9.7, IRON, IRON_D)
    ell(c, 0.5, 0, 8.1, 8.4, RUST, RUST_D)
    hair(c, [-5.6 * LIT, -3.6, -3.6 * LIT, -6.2, -0.6 * LIT, -7.3], 0.9, 'rgba(255,224,190,0.6)')
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5 + 0.3
      dab(c, Math.cos(a) * 8.8, Math.sin(a) * 9.1, 0.55, 0.55, '#a89aac')
    }
    dab(c, 5.6, 4.4, 1.7, 1.2, 'rgba(70,28,36,0.4)')
    // furnace glow behind the teeth in the rage
    if (fury && !out) dab(c, 0.8, 4, 5, 2.8, 'rgba(255,150,50,0.45)')
    eye(c, -2.6, -1.6, 2.6, mood, t)
    eye(c, 4.6, -1.6, 2.6, mood, t)
    mouth(c, 1.2, 4, 2.7, mood, t)
    dab(c, -5, 2, 1.1, 0.8, 'rgba(255,170,120,0.45)')
    hair(c, [-8.6, 1.4, -10.4, 2.4], 1.3, '#a89aac')
    c.restore()
    // headlamp over the door
    ell(c, 11.4, -25 + (out ? 1 : 0), 2.7, 2.5, '#d8a860', RUST_D)
    dab(c, 12.2, -25 + (out ? 1 : 0), 1.7, 1.7, out ? '#8a7a80' : mad(mood) || fury ? '#fff0a0' : '#ffe0b0')
    if (rush && !out) {
      c.fillStyle = 'rgba(255,240,170,0.26)'
      c.beginPath()
      c.moveTo(13.6, -26.4)
      c.lineTo(28, -31)
      c.lineTo(28, -19)
      c.lineTo(13.6, -23.6)
      c.fill()
    }
    // salt grown on the frame
    for (const [x, y, r] of [[-17, -7.6, 1.2], [-9.4, -7.7, 1], [0.6, -7.7, 1.1], [15.4, -5.7, 1.1]] as const) ell(c, x, y, r * 1.5, r * 0.75, SALT)
    c.restore()
    // steam from the cylinders along the ground
    if (blow) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const u = (t * 1.8 + k / 4) % 1
      const x = s > 0 ? 17 + u * 9 : -17 - u * 9
      ell(c, x, -2.4 - u * 2.4, 1.6 + u * 2.6, 1.4 + u * 2, `rgba(250,244,250,${(0.78 * (1 - u)).toFixed(2)})`)
    }
    if (rush) for (let k = 0; k < 3; k++) hair(c, [-21 - k * 2.4, -20 + k * 6, -30 - k * 2, -20 + k * 6], 1, `rgba(255,240,240,${(0.7 - k * 0.18).toFixed(2)})`)
    if (wind) for (let k = 0; k < 5; k++) {
      const u = (t * 3 + k / 5) % 1
      dab(c, -8 - u * 14 + k, -0.8 - Math.sin(u * Math.PI) * 5, 0.9, 0.8, k % 2 ? SALT : '#e0c8d4')
    }
    aura(c, mood, t, out ? 3 : 0, -29, 21, -13)
  },
  // The Line Hummingbird: the great drawing got up and flew. Every part is one cleared line: sand-coloured bands with the pale groove running
  // on through them, finger feathers on wings and tail, a coil on the breast, a long ruled beak; pebbles of dark varnish still drip from its edges. It
  // hangs back with wings high before the leap, burns bright to split in three; worn out, the wings go still and the line breaks into dashes
  nazca: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const coil = on('lunge', 'warn')
    const dart = on('lunge', 'attack')
    const split = b.move === 'decoy' && (b.state === 'warn' || b.state === 'attack')
    const wide = b.move === 'squeeze' && (b.state === 'warn' || b.state === 'attack')
    const SAND = out ? '#cdb494' : fury ? '#f8a854' : '#f0c078'
    const SAND_D = '#5a2028'
    const VARN = '#5a262c'
    const LINE = out ? '#efe0c4' : split || fury ? '#fffbe0' : '#fff0c4'
    const asleep = mood === 'sleep'
    const beatA = asleep ? 0 : out ? Math.sin(t * 3) * 0.05 : Math.sin(t * (dart ? 30 : 24))
    const hov = out ? 4.4 : asleep ? 3.6 : coil ? -1.6 : Math.sin(t * 3) * 0.7 - 0.6
    /** one finger of the drawing: dark edge, sand band, pale groove; the groove breaks when the bird is spent */
    const finger = (p: number[], w: number) => {
      hair(c, p, w + 1.3, SAND_D)
      hair(c, p, w, SAND)
      if (!out) return hair(c, p, w * 0.34, LINE)
      const n = p.length
      for (const u of [0.12, 0.5, 0.84]) {
        const x0 = p[0] + (p[n - 2] - p[0]) * u
        const y0 = p[1] + (p[n - 1] - p[1]) * u
        hair(c, [x0, y0, x0 + (p[n - 2] - p[0]) * 0.13, y0 + (p[n - 1] - p[1]) * 0.13], w * 0.34, LINE)
      }
    }
    /** a wing: five squared fingers in a fan from the shoulder, long in the middle */
    const wing = (x: number, y: number, a: number, spread: number, len: number, w: number) => {
      const L = [0.7, 0.92, 1, 0.9, 0.7]
      const tips: number[] = []
      for (let k = 0; k < 5; k++) {
        const an = a + (k - 2) * spread
        const l = len * L[k]
        const sx = x - (k - 2) * 0.9
        finger([sx, y, sx + Math.cos(an) * l, y + Math.sin(an) * l], w)
        tips.push(sx + Math.cos(an) * l, y + Math.sin(an) * l)
      }
      // blunt joints between neighbouring tips, as the drawing turns from finger to finger
      for (let k = 0; k < 4; k += 2) hair(c, [tips[k * 2], tips[k * 2 + 1], tips[k * 2 + 2], tips[k * 2 + 3]], w * 0.34, LINE)
    }
    c.save()
    c.translate(0, hov)
    c.rotate(out ? 0.16 : coil ? -0.1 : dart ? 0.1 : wide ? -0.08 : Math.sin(t * 1.6) * 0.04)
    // far wing
    const base = out ? 2.5 : asleep ? 2.86 : coil ? -2.05 : dart ? -2.7 : wide ? -2.1 : -1.92
    const amp = out || asleep ? 0 : coil ? 0.16 : 0.34
    const wl = out || asleep ? 11 : 17
    c.save()
    c.globalAlpha *= 0.86
    wing(-0.4, -14, base + 0.62 * (out || asleep ? 0 : 1) - beatA * amp, out || asleep ? 0.07 : 0.17, wl * 0.92, 2.1)
    c.restore()
    // three-finger tail
    for (const [k, l] of [[-1, 11.6], [1, 11.6], [0, 14.4]] as const) {
      const a = Math.PI - 0.28 + k * 0.24 + (out ? 0.1 : Math.sin(t * 3 + k) * 0.03)
      finger([-7, -8.4, -7 + Math.cos(a) * l, -8.4 + Math.sin(a) * l], 2.5)
    }
    // body: breast full and round, narrowing to the tail
    blob(c, () => {
      c.moveTo(-9.6, -7.4)
      c.quadraticCurveTo(-6.4, -15, 1.6, -17.6)
      c.quadraticCurveTo(8.6, -17, 8.4, -11)
      c.quadraticCurveTo(6.6, -3.6, -0.8, -3.6)
      c.quadraticCurveTo(-6.6, -3.8, -9.6, -7.4)
    }, SAND, shade(SAND_D, 1.5, -1.8))
    // the coil on the breast runs out along the flank
    {
      const p: number[] = [-8.4, -7.6, -4.6, -6]
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI * 0.86 - i * 0.56
        const r = 5 - i * 0.215
        p.push(1.2 + Math.cos(a) * r, -9.8 + Math.sin(a) * r * 0.94)
      }
      hair(c, p, 1.9, 'rgba(120,52,44,0.42)')
      if (out) for (let k = 0; k < p.length - 4; k += 6) hair(c, p.slice(k, k + 4), 0.95, LINE)
      else hair(c, p, 0.95, LINE)
    }
    // little feet, tucked in flight
    for (const x of [-1.4, 1.8]) hair(c, out || asleep ? [x, -4, x + 0.6, -hov * 0.9 - 0.4, x + 2.2, -hov * 0.9 - 0.2] : [x, -4, x + 1.2, -2, x - 0.2, -1.2], 0.9, VARN)
    // head and beak
    c.save()
    c.translate(8.6, -17.6)
    c.rotate(out ? 0.3 : coil ? 0.24 : dart ? -0.06 : 0)
    const gape = mood === 'angry' ? 0.17 : mood === 'dizzy' ? 0.1 : mood === 'warn' ? 0.05 : 0
    for (const s of [1, -1]) {
      const a = s * gape + 0.04
      const px = Math.cos(a)
      const py = Math.sin(a)
      poly(c, [4, s * 1.5, 4 + px * 7, py * 7 + s * 0.9, 4 + px * 15.4, py * 15.4 + s * 0.35, 4 + px * 15.4, py * 15.4 - s * 0.1, 4, -s * 0.2], s < 0 ? SAND : '#c88a58', SAND_D)
    }
    if (!out) hair(c, [6, -0.7, 18, 0.2], 0.55, LINE)
    if (mood === 'dizzy') hair(c, [12, 1, 13.4, 3.4 + Math.sin(t * 10) * 0.4], 1, TONGUE)
    // stepped crest
    finger([-3.4, -3.4, -7, -5.6 + Math.sin(t * 3) * 0.3], 1.7)
    finger([-1.6, -5, -4, -8.4 + Math.sin(t * 3 + 1) * 0.3], 1.7)
    ell(c, 0, 0, 6.4, 6, SAND, SAND_D)
    hair(c, [-5, 2.2, -5.2, -1.2, -3.2, -4.2, 0.6, -5, 3.8, -3.6], 0.9, LINE)
    dab(c, -1.6, 3, 1.4, 0.9, BLUSH)
    if (fury && !out) dab(c, 1.6, -0.8, 3.7, 3.5, 'rgba(255,240,170,0.5)')
    eye(c, 1.6, -0.8, 2.8, mood, t)
    c.restore()
    // near wing in front of the back, never over the face
    wing(-3.4, -13, base - (out || asleep ? 0.1 : 0) + beatA * amp, out || asleep ? 0.08 : 0.19, wl, 2.5)
    if (!out && !asleep) for (const k of [1, 2]) {
      // the beat leaves two soft arcs
      const a0 = base + beatA * amp + k * 0.2 * (beatA > 0 ? -1 : 1)
      const p: number[] = []
      for (let i = 0; i < 6; i++) p.push(-3.4 + Math.cos(a0 - 0.4 + i * 0.16) * (wl + 1.4), -13 + Math.sin(a0 - 0.4 + i * 0.16) * (wl + 1.4))
      hair(c, p, 0.8, `rgba(255,240,200,${0.5 - k * 0.16})`)
    }
    c.restore()
    // swept pebbles: drip in the air, ring when it splits, streaks behind the leap
    for (let k = 0; k < 4; k++) {
      const u = (t * 0.7 + k / 4) % 1
      if (!asleep) dab(c, -9 + k * 5.6, -6 + u * 5.4, 0.8 - u * 0.3, 0.6 - u * 0.2, k % 2 ? VARN : SAND)
    }
    if (split) for (let k = 0; k < 9; k++) {
      const a = t * 3.6 + (k * Math.PI * 2) / 9
      ell(c, Math.cos(a) * 19, -13 + Math.sin(a) * 12, 1, 0.8, k % 2 ? VARN : '#fff0c4')
    }
    if (dart) for (let k = 0; k < 3; k++) hair(c, [-20 - k * 2, -16 + k * 4.6, -30 - k * 2, -17 + k * 4.6], 1, `rgba(255,236,190,${(0.75 - k * 0.2).toFixed(2)})`)
    if (wide) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) hair(c, [s * (20 + k * 2.4), -20 + k, s * (21.6 + k * 2.4), -12, s * (20 + k * 2.4), -4 - k], 1, `rgba(255,238,180,${(0.75 - k * 0.22).toFixed(2)})`)
    aura(c, mood, t, 4, -28 + hov, 16, -13 + hov)
  },
  // The Mud Volcano: one of Gobustan's cold grey cones got up on two mud feet: a wet crater for a hat, slow bubbles, runs of fresh mud over a
  // crackled skin, stubby dripping arms. It swells before it rains mud, stamps for the quake; in the rage the gas at its mouth catches fire;
  // worn out, the bubbling stops and it dries pale and cracked
  baku: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const rain = b.move === 'rain' && (b.state === 'warn' || b.state === 'attack')
    const lift = on('crush', 'warn') || on('quake', 'warn')
    const slam = on('crush', 'attack') || on('quake', 'attack')
    const MUD = out ? '#b8b0a4' : fury ? '#8a7274' : '#8c8a94'
    const MUD_D = '#34303e'
    const WET = out ? '#a89e92' : fury ? '#6c5054' : '#66646f'
    const PALE = out ? '#e2d8c4' : '#c4c2c4'
    const st = b.state === 'move' ? Math.sin(t * 6) : 0
    const swell = rain ? 1.1 + Math.sin(t * 16) * 0.02 : lift ? 1.08 : slam ? 0.84 : out ? 0.88 : 1 + Math.sin(t * 2.2) * 0.018
    const wide = 2 - swell
    // splashed foot of wet mud
    ell(c, 0, -0.7, 17.5 * wide, 1.6, WET)
    for (const s of [-1, 1]) {
      const lf = Math.max(0, st * s) * 2
      ell(c, s * 7.4 + 0.8, -2 - lf, 5, 2.6, MUD, MUD_D)
      for (const k of [-1.8, 0.4, 2.6]) dab(c, s * 7.4 + 1 + k, -1 - lf, 0.8, 0.5, WET)
    }
    c.save()
    c.translate(0, -1.4 - Math.abs(st) * 0.5)
    c.scale(wide, swell)
    /** a lump of an arm with a drip at its end */
    const arm = (s: number, hx: number, hy: number) => {
      const sx = s * 10.4
      hair(c, [sx, -10.6, (sx + hx) / 2 + s * 1.2, (-10 + hy) / 2 + 1, hx, hy], 5.8, MUD_D)
      hair(c, [sx, -10.6, (sx + hx) / 2 + s * 1.2, (-10 + hy) / 2 + 1, hx, hy], 4.7, MUD)
      ell(c, hx, hy, 3.4, 3.1, MUD, MUD_D)
      const u = (t * 0.7 + (s > 0 ? 0.4 : 0)) % 1
      if (!out) dab(c, hx + s * 0.8, hy + 2.6 + u * 2.6, 0.9 - u * 0.4, 1.3 - u * 0.4, WET)
    }
    const w = Math.sin(t * 2.4) * 0.7
    if (rain) arm(-1, -15.6, -21 + w)
    else if (lift) arm(-1, -16.4, -15 + w)
    else if (out) arm(-1, -14.4, -3.6)
    else arm(-1, -15, -7.4 - st * 1.6 + w)
    const cone = () => {
      c.moveTo(-15.4, 0)
      c.quadraticCurveTo(-13.4, -7, -9.4, -14)
      c.quadraticCurveTo(-7.4, -20, -7.6, -24.6)
      c.lineTo(7.6, -24.6)
      c.quadraticCurveTo(7.6, -19, 9.8, -13.6)
      c.quadraticCurveTo(13.6, -6.6, 15.4, 0)
      c.quadraticCurveTo(0, 1.6, -15.4, 0)
    }
    blob(c, cone, MUD, shade(MUD_D, 2.6, -2))
    // old flows: soft ledges, a crackled skin that opens when it dries
    for (const [y, r] of [[-19.6, 7.2], [-3.4, 13]] as const) hair(c, [-r, y, -r * 0.4, y + 1.5, r * 0.4, y + 1.4, r, y - 0.2], 0.9, 'rgba(52,44,64,0.26)')
    const crack = out ? 'rgba(60,44,50,0.75)' : 'rgba(52,44,64,0.34)'
    for (const p of [[-12, -2.6, -9.4, -5.6, -10.4, -8.6], [-9.4, -5.6, -6.8, -4.6], [11.4, -3, 9.8, -6.6, 10.4, -9], [9.8, -6.6, 7.4, -5.2], [-7.4, -17.6, -6, -19.6, -6.6, -21.6]]) hair(c, p, out ? 0.8 : 0.55, crack)
    if (out) for (const p of [[-5, -3, -3.4, -5.4, 0, -4.6, 2.6, -6], [-8.4, -13, -6.6, -14.6]]) hair(c, p, 0.75, crack)
    hair(c, [-12.4 * LIT, -4.6, -9.6 * LIT, -10.6, -7.4 * LIT, -16.4], 1.4, 'rgba(255,248,226,0.34)')
    // fresh runs from the lip
    if (!out) for (const [x, l, q] of [[-5.4, 7, 1.5], [6, 9.4, 1.7], [0.6, 3, 1.2]] as const) {
      const g = l + Math.sin(t * 1.3 + x) * 0.8
      hair(c, [x, -23.4, x + Math.sign(x) * g * 0.16, -23.4 + g], q * 2, WET)
      dab(c, x + Math.sign(x) * g * 0.16, -23.2 + g, q * 1.25, q * 1.3, WET)
      dab(c, x + Math.sign(x) * g * 0.16 - 0.5 * LIT, -23.6 + g, 0.45, 0.45, PALE)
    }
    // crater: a thick lip, dark throat, the mud pool with its bubbles
    ell(c, 0, -24.8, 8.8, 3.3, MUD, MUD_D)
    ell(c, 0, -25.2, 6.9, 2.2, '#3a3440')
    dab(c, 0, out ? -24.4 : -25, 6.2, 1.6, fury && !out ? '#a84c34' : WET)
    if (!out) for (let k = 0; k < 4; k++) {
      const u = (t * (rain ? 1.9 : 0.8) + k * 0.27) % 1
      const x = [-3.6, 1.2, 4, -0.8][k]
      const r = 0.7 + u * (rain ? 2.4 : 1.7)
      if (u < 0.86) {
        ell(c, x, -25.4 - r * 0.7, r, r, MUD, MUD_D)
        dab(c, x - r * 0.34 * LIT, -25.8 - r * 0.95, r * 0.28, r * 0.24, '#fbf6ea')
      } else for (const s of [-1, 0, 1]) dab(c, x + s * 2, -28.4 - (1 - Math.abs(s)) * 1.2, 0.6, 0.6, WET)
    }
    if (fury && !out) {
      flame(c, -2.4, -25.4, 2.4, 7.6, t)
      flame(c, 2.4, -25.4, 2.8, 9.6, t + 1)
    }
    if (rain) for (let k = 0; k < 7; k++) {
      const u = (t * 1.5 + k / 7) % 1
      ell(c, (k - 3) * 3.6 * (0.3 + u), -27 - Math.sin(u * Math.PI) * 11, 1.3, 1.5, k % 2 ? MUD : WET, MUD_D)
    }
    // face
    eye(c, -2.6, -13.4, 2.9, mood, t)
    eye(c, 5, -13.4, 2.9, mood, t)
    mouth(c, 1.3, -7.6, 2.9, mood, t)
    if (!out) for (const x of [-6.4, 8.4]) dab(c, x, -9.6, 1.4, 0.8, 'rgba(232,140,120,0.4)')
    if (rain) arm(1, 15.8, -21 - w)
    else if (lift) arm(1, 16.6, -15 - w)
    else if (out) arm(1, 14.8, -3.4)
    else arm(1, 15.4, -8 + st * 1.6 - w)
    c.restore()
    if (slam) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const u = (t * 2.4 + k / 3) % 1
      dab(c, s * (16 + u * 9), -1 - Math.sin(u * Math.PI) * 6, 1.3 - u * 0.5, 1.2 - u * 0.4, k % 2 ? MUD : WET)
    }
    aura(c, mood, t, out ? 6 : 9, -30, 13, -11, -11)
  },
  // The Terracotta Sentinel: a clay soldier of the pit: side topknot tied with a ribbon, moustache, plated armour with pale lacing over a
  // skirted robe, square-toed shoes, specks of the old paint left in the folds. Spear at rest, drawn back for the swing, raised to wake the
  // little ones; worn out, the clay opens in cracks and crumbs fall
  sian: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const wind = on('swipe', 'warn')
    const slash = on('swipe', 'attack')
    const guard = b.move === 'shield' && (b.state === 'warn' || b.state === 'attack')
    const call = b.move === 'summon' && (b.state === 'warn' || b.state === 'attack')
    const CLAY = out ? '#ccb09c' : fury ? '#ec8a58' : '#e09a70'
    const CLAY_L = out ? '#e4d0bc' : '#f8cca4'
    const CLAY_D = '#54261f'
    // slate paint still clings to the plates: the figure stays clear of the amber evening behind it
    const PLATE = out ? '#8c8490' : fury ? '#5c4468' : '#545a78'
    const LACE = out ? '#d8c4b0' : '#f6dcb0'
    const RED = out ? '#b0776c' : '#cc4034'
    const GREEN = out ? '#8c9c8c' : '#5a9a7c'
    const st = b.state === 'move' ? Math.sin(t * 6) : 0
    const sag = out ? 2.6 : guard ? 1.6 : slash ? 1 : 0
    const bob = Math.sin(t * 2) * 0.3 - Math.abs(st) * 0.7
    const lean = out ? 0.1 : wind ? -0.09 : slash ? 0.12 : 0
    // legs: puttees, square shoes
    for (const s of [-1, 1]) {
      const lf = Math.max(0, st * s) * 2
      const x = s * 3.8 + (s > 0 ? st * 1.2 : -st * 1.2)
      hair(c, [s * 3.4, -9, x, -2.6 - lf], 5, CLAY_D)
      hair(c, [s * 3.4, -9, x, -2.6 - lf], 4, CLAY)
      for (const k of [0, 1]) hair(c, [x - 1.9, -5.6 - lf + k * 1.8, x + 1.9, -5 - lf + k * 1.8], 0.6, 'rgba(84,38,31,0.5)')
      poly(c, [x - 2.8, -2.8 - lf, x + 2.4, -2.8 - lf, x + 5, -1.6 - lf, x + 5, -lf, x - 2.8, -lf], PLATE, CLAY_D)
    }
    c.save()
    c.translate(0, -8 + bob)
    c.rotate(lean)
    c.translate(0, 8 + sag)
    /** bent arm in a wide sleeve, fist at (hx, hy) */
    const arm = (s: number, ex: number, ey: number, hx: number, hy: number) => {
      const p = [s * 7, -20.4, ex, ey, hx, hy]
      hair(c, p, 5.6, CLAY_D)
      hair(c, p, 4.5, CLAY)
      hair(c, [s * 7 - 1.2 * LIT, -21, ex - 1.2 * LIT, ey - 0.6], 1, 'rgba(255,226,190,0.4)')
      hair(c, [ex + (hx - ex) * 0.66 - 1.6, ey + (hy - ey) * 0.66 - 1, ex + (hx - ex) * 0.66 + 1.6, ey + (hy - ey) * 0.66 + 1], 1.4, RED)
      ell(c, hx, hy, 2.5, 2.4, CLAY_L, CLAY_D)
    }
    /** the long spear: shaft, bronze leaf blade, red tassel; pivot at the fist */
    const spear = (x: number, y: number, a: number, back: number, len: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      hair(c, [-back, 0, len, 0], 2, '#4a2820')
      hair(c, [-back, 0, len, 0], 1.2, '#a86c44')
      poly(c, [len, -1.4, len + 3, -2.3, len + 8.6, 0, len + 3, 2.3, len, 1.4], '#9cb4a0', '#2e4840')
      hair(c, [len + 1, -0.2, len + 7, 0], 0.7, '#e2ecd4')
      for (const k of [-1, 0, 1]) hair(c, [len - 0.6, 0, len - 2.6 + Math.sin(t * 4 + k) * 0.5, 2.4 + k * 0.7], 1, RED)
      c.restore()
    }
    const far = () => {
      if (call) arm(-1, -11.6, -23, -11, -29)
      else if (out) arm(-1, -9.8, -13.4, -9.4, -7.4)
      else if (guard) arm(-1, -9, -16, -3, -14.6)
      else arm(-1, -10.4, -15 - st, -9.6, -9.6 - st * 1.4)
    }
    far()
    // skirted robe in three folds
    blob(c, () => {
      c.moveTo(-7.4, -13)
      c.lineTo(7.4, -13)
      c.quadraticCurveTo(9.4, -8, 10.8 + st * 0.5, -4.6)
      c.quadraticCurveTo(5, -3.2, 0, -4.4)
      c.quadraticCurveTo(-5, -3.2, -10.8 + st * 0.5, -4.6)
      c.quadraticCurveTo(-9.4, -8, -7.4, -13)
    }, CLAY, shade(CLAY_D, 1.7, -1.4))
    for (const [x0, x1] of [[-4, -5.8], [0, 0.3], [4, 5.8]] as const) hair(c, [x0, -10, x1, -4.8], 0.8, 'rgba(84,38,31,0.42)')
    hair(c, [-10, -5.4, -5, -4.2, 0, -5.2, 5, -4.2, 10, -5.4], 1.1, GREEN)
    // armour: rows of overlapping plates, pale laces
    const coat = () => {
      c.moveTo(-7.4, -23)
      c.quadraticCurveTo(0, -24.6, 7.4, -23)
      c.quadraticCurveTo(9, -16, 8.4, -10.4)
      c.lineTo(3.4, -9)
      c.lineTo(0, -7.6)
      c.lineTo(-3.4, -9)
      c.lineTo(-8.4, -10.4)
      c.quadraticCurveTo(-9, -16, -7.4, -23)
    }
    blob(c, coat, PLATE, shade(CLAY_D, 1.8, -1.5))
    c.save()
    c.beginPath()
    coat()
    c.clip()
    for (let j = 0; j < 5; j++) {
      const y = -20.4 + j * 2.9
      hair(c, [-9, y, 9, y], 0.7, 'rgba(50,20,20,0.55)')
      hair(c, [-9, y + 0.6, 9, y + 0.6], 0.4, 'rgba(255,214,170,0.4)')
      for (let k = -3; k < 4; k++) {
        const x = k * 2.8 + (j % 2) * 1.4
        hair(c, [x, y, x, y + 2.8], 0.45, 'rgba(50,20,20,0.42)')
        rect(c, x + 0.8, y + 1.1, 1, 0.8, LACE)
      }
    }
    c.restore()
    // shoulder guards
    for (const s of [-1, 1]) {
      blob(c, () => {
        c.moveTo(s * 5, -23.8)
        c.quadraticCurveTo(s * 10.4, -23, s * 10.4, -17)
        c.lineTo(s * 6.4, -16.6)
        c.quadraticCurveTo(s * 5.6, -20, s * 5, -23.8)
      }, PLATE, shade(CLAY_D, 1, -1))
      for (const y of [-21, -18.6]) for (const x of [7, 8.8]) rect(c, s * x - 0.45, y, 0.9, 0.7, LACE)
    }
    // scarf
    hair(c, [-4.6, -23.6, 0, -21.8, 4.6, -23.6], 2.9, CLAY_D)
    hair(c, [-4.6, -23.8, 0, -22, 4.6, -23.8], 2, RED)
    // head
    c.save()
    c.translate(0.5, -29.4 + sag * 0.4)
    c.rotate(out ? 0.18 : call ? -0.08 : Math.sin(t * 1.6) * 0.02)
    // hair, braided back, the topknot leaning to one side
    ell(c, -0.6, -1.4, 7.5, 7.1, '#7c4536', '#381612')
    ell(c, 3, -8.6, 3.1, 2.8, '#7c4536', '#381612')
    hair(c, [0.6, -7.2, 5.4, -6.6], 1.5, RED)
    hair(c, [5, -6.8, 8.4, -5.4 + Math.sin(t * 3) * 0.6, 9.6, -3.6 + Math.sin(t * 3 + 1) * 0.7], 1.1, RED)
    hair(c, [1.4 * LIT, -9.8, 3.6 * LIT, -10.4], 0.7, 'rgba(255,214,170,0.55)')
    blob(c, () => {
      c.moveTo(-5.6, -3.6)
      c.quadraticCurveTo(0.6, -6.2, 6.8, -3.4)
      c.quadraticCurveTo(8.2, 1.6, 5.4, 4.6)
      c.quadraticCurveTo(1.4, 7.6, -3, 5)
      c.quadraticCurveTo(-6.6, 1.6, -5.6, -3.6)
    }, CLAY_L, shade(CLAY, 1.8, -1.6))
    ell(c, -6, 0.6, 1.5, 2.1, CLAY_L, CLAY_D)
    for (const k of [-3, -0.4, 2.4]) hair(c, [k, -4.6, k * 0.8 - 0.2, -7.6], 0.5, 'rgba(255,210,170,0.35)')
    if (fury && !out) for (const x of [-1.6, 4.4]) dab(c, x, -0.4, 3.2, 2.9, 'rgba(255,150,60,0.4)')
    eye(c, -1.6, -0.4, 2.4, mood, t)
    eye(c, 4.4, -0.4, 2.4, mood, t)
    for (const s of [-1, 1]) hair(c, [1.6 + s * 0.5, 2.7, 1.6 + s * 2.6, 2.9, 1.6 + s * 4, 2], 0.9, '#6a3428')
    mouth(c, 1.6, 4.6, 1.5, mood, t)
    c.restore()
    // cracks: a hairline always, wide open when spent, ember light in the rage
    const cr = out ? '#3a1816' : fury ? '#ffb05a' : 'rgba(58,24,22,0.55)'
    hair(c, [-6.4, -21.6, -4.4, -19, -5.4, -16.4, -3.2, -14.4], out ? 1 : 0.6, cr)
    if (out || fury) {
      hair(c, [6.6, -14.6, 4.4, -12.6, 5.2, -10.4], 0.8, cr)
      hair(c, [-1, -34.6, -2.2, -32.4, -1, -30.8], 0.7, cr)
    }
    // near hand and the spear
    if (wind) {
      arm(1, 9, -23.6, 4.4, -26.8)
      spear(4.4, -26.8, 2.62, 12, 13)
    } else if (slash) {
      arm(1, 12, -18.4, 16, -14.8)
      spear(16, -14.8, 0.2, 17, 8)
      for (const k of [0, 1, 2]) hair(c, [13 + k * 2, -32 + k * 2, 24 + k, -24 + k, 27 - k, -12, 23 - k, -4 - k], 1.1, `rgba(255,226,180,${(0.8 - k * 0.22).toFixed(2)})`)
    } else if (call) {
      arm(1, 11.6, -22, 12.4, -27)
      spear(12.4, -27 + Math.sin(t * 16) * 0.6, -1.57, 14, 8)
    } else if (out) {
      arm(1, 10.6, -14, 13, -8.6)
      spear(13, -8.6, -0.5, 13, 9)
    } else {
      arm(1, 10.8, -16, 12.6, -13.6)
      spear(12.6, -13.6, -1.5 + Math.sin(t * 2) * 0.02, 12, 17)
    }
    c.restore()
    // crumbs of clay; three wake-up rings on the ground
    if (out) for (let k = 0; k < 4; k++) {
      const u = (t * 0.8 + k / 4) % 1
      ell(c, -8 + k * 5.4, -14 + u * 13.4, 0.9, 0.7, k % 2 ? CLAY : PLATE)
    }
    if (call) for (let k = 0; k < 3; k++) {
      const u = (t * 1.2 + k / 3) % 1
      hair(c, [-10 - u * 9, -0.6, -6 - u * 9, -1.6 + u, 6 + u * 9, -1.6 + u, 10 + u * 9, -0.6], 0.9, `rgba(255,206,140,${(0.8 * (1 - u)).toFixed(2)})`)
    }
    aura(c, mood, t, out ? 9 : 10, -37 + sag, 12, -24, -10)
  },
  // The Gold-Leaf Armor: an empty suit from the ninja temple's hidden doors: black lacquer plates laced in indigo, half its skin already gold
  // leaf, a crescent on the helmet, a whiskered half mask and only two lit eyes in the dark between them. It slips away in a square of leaf,
  // draws a gilt-guarded sword in the rage; worn out, the leaf peels and the helmet slides over its eyes
  kanazawa: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const fade = b.move === 'teleport' && (b.state === 'warn' || b.state === 'attack')
    const split = b.move === 'decoy' && (b.state === 'warn' || b.state === 'attack')
    const wind = on('swipe', 'warn')
    const slash = on('swipe', 'attack')
    const GOLD = out ? '#c8b080' : fury ? '#ffc23a' : '#f0c04a'
    const GOLD_L = out ? '#e4d6b0' : '#fff0b0'
    const GOLD_D = '#6e4416'
    const LACQ = out ? '#5a5260' : '#3a3444'
    const LACQ_D = '#15101c'
    const CORD = out ? '#8a90a0' : fury ? '#c8383c' : '#3c6a9c'
    const st = b.state === 'move' ? Math.sin(t * 5.4) : 0
    const float = out ? 0 : fade ? -1.8 : -0.8 + Math.sin(t * 2.2) * 0.6
    const sag = out ? 3.2 : slash ? 1.2 : 0
    // shin guards, sandals: hollow legs that do not quite touch the body
    for (const s of [-1, 1]) {
      const lf = Math.max(0, st * s) * 2 + (fade ? 0.8 : 0)
      const x = s * 4.2
      poly(c, [x - 2.5, -7.6 - lf, x + 2.5, -7.6 - lf, x + 2, -1.8 - lf, x - 2, -1.8 - lf], s > 0 ? GOLD : LACQ, s > 0 ? GOLD_D : LACQ_D)
      for (const k of [-0.9, 0.9]) hair(c, [x + k, -7 - lf, x + k * 0.8, -2.4 - lf], 0.6, s > 0 ? GOLD_L : '#6c647c')
      hair(c, [x - 2.4, -5 - lf, x + 2.4, -5 - lf], 0.9, CORD)
      poly(c, [x - 2.8, -1.7 - lf, x + 3.4, -1.7 - lf, x + 4.6, -lf, x - 2.8, -lf], LACQ, LACQ_D)
    }
    c.save()
    c.translate(0, float + sag - Math.abs(st) * 0.5)
    c.rotate(out ? 0.08 : wind ? -0.08 : slash ? 0.1 : 0)
    /** lacquer sleeve with a gilt back-plate, dark glove */
    const arm = (s: number, ex: number, ey: number, hx: number, hy: number) => {
      const p = [s * 8, -19.4, ex, ey, hx, hy]
      hair(c, p, 4.9, LACQ_D)
      hair(c, p, 3.8, '#4c5c78')
      for (const u of [0.24, 0.56]) dab(c, ex + (hx - ex) * u, ey + (hy - ey) * u, 1.5, 1.5, GOLD)
      ell(c, hx, hy, 2.4, 2.3, LACQ, LACQ_D)
      dab(c, hx - 0.6 * LIT, hy - 0.8, 0.9, 0.6, GOLD_L)
    }
    const katana = (x: number, y: number, a: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      hair(c, [-6, 0.6, 0, 0], 2.3, LACQ_D)
      for (const k of [-5, -3.2, -1.4]) dab(c, k, 0.4, 0.7, 0.6, GOLD)
      ell(c, 0.8, 0, 1, 2.6, GOLD, GOLD_D)
      blob(c, () => {
        c.moveTo(1.6, -1)
        c.quadraticCurveTo(12, -2.2, 21, 1.6)
        c.quadraticCurveTo(12, 0.8, 1.6, 1)
      }, '#e2eaf0', shade('#5a6a80', 0.2, -0.7))
      hair(c, [3, -0.2, 11, -0.8, 18.6, 0.7], 0.45, '#ffffff')
      c.restore()
    }
    const w = Math.sin(t * 2.2) * 0.8
    if (split) arm(-1, -11.4, -18, -4, -17.4)
    else if (fade) arm(-1, -13.4, -17.6, -16.4, -22 + w)
    else if (out) arm(-1, -10.6, -13, -11, -7)
    else arm(-1, -11.4, -14.4, -10.6 + st, -9 + w)
    // skirt plates (kusazuri), swinging apart
    for (let k = -2; k < 3; k++) {
      const x = k * 3.6
      const sw = k * 0.9 + Math.sin(t * 3 + k) * 0.4 + st * 0.7
      poly(c, [x - 1.8, -11, x + 1.8, -11, x + 2.2 + sw, -4.8, x - 2 + sw, -4.8], k % 2 ? GOLD : LACQ, k % 2 ? GOLD_D : LACQ_D)
      for (const y of [-9, -6.8]) hair(c, [x - 1.6 + sw * 0.4, y, x + 1.7 + sw * 0.5, y], 0.7, CORD)
    }
    // cuirass: lacquer bands, leaf laid over the lit side, indigo lacing
    const chest = () => {
      c.moveTo(-7, -21.6)
      c.quadraticCurveTo(0, -23.4, 7, -21.6)
      c.quadraticCurveTo(9, -16, 7.6, -10.4)
      c.quadraticCurveTo(0, -8.6, -7.6, -10.4)
      c.quadraticCurveTo(-9, -16, -7, -21.6)
    }
    blob(c, chest, LACQ, shade(LACQ_D, 1.7, -1.6))
    c.save()
    c.beginPath()
    chest()
    c.clip()
    poly(c, out ? [-9, -23, -2, -23, -4, -19, -1.6, -16.4, -5, -13, -9, -14] : [-9, -24, 3.6, -24, 1.6, -20.4, 4.4, -17.6, 1.4, -14.6, 3.4, -11, 0, -8, -9, -8], GOLD)
    for (const [x, y, q] of [[-5.4, -20, 2.4], [-1.4, -18, 2.6], [-5, -14.6, 2.6], [-1.6, -12.4, 2]] as const) hair(c, [x - q, y, x, y - q * 0.7, x + q, y], 0.5, 'rgba(255,248,200,0.6)')
    for (let j = 0; j < 4; j++) {
      const y = -19.4 + j * 2.7
      hair(c, [-9, y, 0, y + 0.7, 9, y], 0.7, 'rgba(20,12,24,0.6)')
      for (let k = -3; k < 4; k++) hair(c, [k * 2.3 - 0.5, y - 1.3, k * 2.3 + 0.4, y - 0.4], 0.8, CORD)
    }
    c.restore()
    hair(c, [-7.4, -11, 0, -9.4, 7.4, -11], 1.9, '#7a2430')
    hair(c, [0.6, -9.6, -0.8, -6.6, 1.2, -5.8], 1.1, '#c84450')
    // broad shoulder plates
    for (const s of [-1, 1]) {
      const q = Math.sin(t * 2.2 + s) * 0.04 + (fade ? 0.16 : 0)
      c.save()
      c.translate(s * 6.8, -22)
      c.rotate(-s * q)
      const near = s * LIT < 0
      poly(c, [0, -0.4, s * 5.6, 0.6, s * 6.8, 8, s * 0.6, 8.6], near ? GOLD : LACQ, near ? GOLD_D : LACQ_D)
      for (const k of [1, 2, 3]) hair(c, [s * 0.5, k * 2.1, s * (5.6 + k * 0.3), k * 2 + 0.2], 0.8, k % 2 ? CORD : near ? GOLD_D : '#6c647c')
      c.restore()
    }
    // the dark in the collar
    dab(c, 0.4, -23.2, 4.8, 2.4, LACQ_D)
    // helmet
    c.save()
    c.translate(0.6, -28 + (out ? 1.4 : 0))
    c.rotate(out ? 0.22 : Math.sin(t * 1.7) * 0.025)
    // neck guard flares wide behind the face
    for (let k = 0; k < 3; k++) poly(c, [-7.4 - k * 1.2, -1.6 + k * 1.9, 7.4 + k * 1.2, -1.6 + k * 1.9, 8.6 + k * 1.4, 1.2 + k * 1.9, -8.6 - k * 1.4, 1.2 + k * 1.9], k === 1 ? GOLD : LACQ, k === 1 ? GOLD_D : LACQ_D)
    // nothing inside but night
    ell(c, 0.6, 0.6, 6.4, 5.4, '#120c1c')
    const glow = fury ? 'rgba(255,120,60,0.42)' : 'rgba(255,214,110,0.36)'
    if (!out) for (const x of [-2, 4]) dab(c, x, 0, 3.4, 3, glow)
    eye(c, -2, 0, 2.3, mood, t, '#ffe9a8')
    eye(c, 4, 0, 2.3, mood, t, '#ffe9a8')
    // half mask with silver whiskers
    blob(c, () => {
      c.moveTo(-5.2, 2.4)
      c.quadraticCurveTo(1, 4, 7, 2.4)
      c.quadraticCurveTo(6.6, 6.6, 3.4, 8)
      c.quadraticCurveTo(0.8, 9, -1.8, 8)
      c.quadraticCurveTo(-5, 6.4, -5.2, 2.4)
    }, out ? '#8c5a5c' : '#a8343a', shade('#3a1018', 1, -1))
    for (const s of [-1, 1]) hair(c, [1 + s * 0.7, 4, 1 + s * 3, 3.9, 1 + s * 5, 5.4], 1, '#f0ece4')
    mouth(c, 1, 6, 1.7, mood, t, '#2a0c14')
    // bowl: ridged, leaf on the lit half
    blob(c, () => {
      c.moveTo(-8.2, -1.6)
      c.quadraticCurveTo(-8.4, -9.4, 0.2, -10)
      c.quadraticCurveTo(8.6, -9.6, 8.4, -1.6)
      c.quadraticCurveTo(0, -4.4, -8.2, -1.6)
    }, LACQ, shade(LACQ_D, 1.6, -1.2))
    if (!out) poly(c, [-7.4, -3, -7, -6.6, -4, -9, 0, -9.7, 1.6, -7.4, 0, -5.6, 1, -3.9, -3.4, -3.6], GOLD)
    for (const k of [-5, -2.4, 0.2, 2.8, 5.4]) hair(c, [k, -3.4 - (1 - Math.abs(k) / 9) * 0.8, k * 0.5, -9.5], 0.5, k < 0 && !out ? GOLD_D : '#7c748c')
    blob(c, () => {
      c.moveTo(-8.8, -1)
      c.quadraticCurveTo(0.6, -5.4, 10, -1)
      c.quadraticCurveTo(0.8, -2.8, -8.8, -1)
    }, GOLD, shade(GOLD_D, 0.4, -0.6))
    // crescent crest
    blob(c, () => {
      c.moveTo(-6.4, -12.6)
      c.quadraticCurveTo(-4.6, -5, 0.8, -4.4)
      c.quadraticCurveTo(6.2, -5, 8, -12.6)
      c.quadraticCurveTo(5, -7.6, 0.8, -7.2)
      c.quadraticCurveTo(-3.4, -7.6, -6.4, -12.6)
    }, GOLD_L, shade(GOLD, 0.8, -0.9))
    dab(c, 0.8, -5.8, 1.2, 1.2, '#c84450')
    c.restore()
    if (wind) {
      arm(1, 10, -22, 5.4, -25.6)
      katana(5.4, -25.6, -2.5)
    } else if (slash) {
      arm(1, 12.4, -17.4, 14.8, -13)
      katana(14.8, -13, 0.36)
      for (const k of [0, 1, 2]) hair(c, [11 + k * 2, -33 + k * 2, 24 + k, -25 + k, 28 - k, -13, 24 - k, -3 - k], 1.1, `rgba(255,232,150,${(0.85 - k * 0.24).toFixed(2)})`)
    } else if (split) arm(1, 11.6, -18, 5, -16.4)
    else if (fade) arm(1, 13.6, -17.6, 16.8, -22 - w)
    else if (out) arm(1, 11, -13, 12, -6.6)
    else {
      arm(1, 11.8, -14.8, 11.4 - st, -10 - w)
      if (fury) katana(11.4 - st, -10 - w, 0.8)
    }
    c.restore()
    // loose squares of leaf: a slow drift, a whirl for the hidden door, a shower when it peels
    const n = fade || split ? 12 : out ? 7 : fury ? 6 : 4
    for (let k = 0; k < n; k++) {
      let x: number
      let y: number
      if (fade || split) {
        const a = t * 4.4 + (k * Math.PI * 2) / n
        x = Math.cos(a) * (15 + (k % 3) * 2)
        y = -16 + Math.sin(a) * 15
      } else {
        const u = frac(t * (out ? 0.6 : 0.3) + k * 0.37)
        x = -13 + frac(k * 0.618) * 27 + Math.sin(u * 7 + k) * 1.8
        y = -30 + u * 29
      }
      const f = Math.sin(t * 5 + k * 1.7)
      poly(c, [x - 1.2, y - 0.9 * f, x + 0.8, y - 1.2, x + 1.3, y + 0.8 * f, x - 0.8, y + 1.2], f > 0 ? GOLD_L : GOLD)
    }
    aura(c, mood, t, out ? 10 : 11, -35 + sag, 12, -21, -11)
  },
  // The Nine-Colored Deer: stepped down from the cave painting: a slim cream deer in the mural's soft line, nine mineral colours in its spots,
  // coral-branched pale antlers, a long ribbon that streams like the painted clouds. It bows before the leap, stretches out in the air, lifts
  // its head to call the light, rings itself in colour to split; worn out, the pigments fade to dust and it lies down on folded legs
  dunhuang: (c, b, mood, t) => {
    const out = beat(mood)
    const on = (m: string, s: 'warn' | 'attack') => b.move === m && b.state === s
    const fury = !!b.furious
    const bow = on('lunge', 'warn')
    const leap = on('lunge', 'attack')
    const split = b.move === 'decoy' && (b.state === 'warn' || b.state === 'attack')
    const call = b.move === 'squeeze' && (b.state === 'warn' || b.state === 'attack')
    const FUR = out ? '#d8d0c8' : fury ? '#fff0d0' : '#fbf0dc'
    const FUR_D = '#6a4a54'
    const FAR = out ? '#b8aeac' : '#d8c4b4'
    const HORN = out ? '#c0b4a4' : '#f0d490'
    const HORN_D = '#7a5230'
    const NINE = ['#2cb09a', '#2f62b8', '#d8483c', '#f0b03c', '#8a5cb0', '#e8829a', '#5cb8dc', '#e87a34', '#7cb04a']
    const pig = (k: number) => (out ? ['#a8b0a8', '#a4a8b4', '#bca4a0'][k % 3] : NINE[k % 9])
    const st = b.state === 'move' ? t * 7 : 0
    const walk = b.state === 'move'
    const dy = out ? 6.4 : bow ? 2.6 : leap ? -1.6 : Math.sin(t * 2) * 0.3
    // ribbon behind: two streaming bands
    const ribbon = (x0: number, y0: number, len: number, ph: number, col: string, wd: number) => {
      const p: number[] = []
      for (let i = 0; i < 9; i++) {
        const u = i / 8
        p.push(x0 - u * len, y0 + Math.sin(t * 3 + ph - u * 5) * (1 + u * 2.6) - u * (out ? -4 : leap ? 1 : 5))
      }
      hair(c, p, wd + 0.9, FUR_D)
      hair(c, p, wd, col)
      hair(c, p.slice(0, 14), wd * 0.3, 'rgba(255,250,226,0.6)')
    }
    c.save()
    c.translate(0, dy)
    ribbon(4, -21, 21, 0, pig(0), 1.7)
    ribbon(3, -19.6, 17, 1.7, pig(2), 1.5)
    /** slim leg from hip (x, y): knee and gilded hoof; the foot stays on the ground whatever the body does */
    const leg = (x: number, k: number, far: boolean) => {
      const col = far ? FAR : FUR
      let kx = x + 0.6
      let ky = -5.4
      let fx = x
      let fy = -dy
      if (out) {
        kx = x + (x > 0 ? 4.6 : 4)
        ky = -5.6
        fx = x - 1
        fy = -dy + 0.2
      } else if (leap) {
        kx = x + (x > 0 ? 5.4 : -4)
        ky = x > 0 ? -9 : -6.4
        fx = x + (x > 0 ? 9.6 : -9.6)
        fy = x > 0 ? -4.6 : -3
      } else if (bow) {
        kx = x + (x > 0 ? 2.6 : -1.6)
        ky = -4
      } else if (walk) {
        const s = Math.sin(st + k)
        fx = x + s * 3
        fy = -dy - Math.max(0, Math.cos(st + k)) * 2.4
        kx = x + s * 1.2 + 1
      } else if (call && x > 0 && !far) {
        kx = x + 3.4
        ky = -8.4
        fx = x + 2.6
        fy = -4.4
      }
      hair(c, [x, -10, kx, ky], 3.7, FUR_D)
      hair(c, [kx, ky, fx, fy - 1.2], 2.7, FUR_D)
      hair(c, [x, -10, kx, ky], 2.8, col)
      hair(c, [kx, ky, fx, fy - 1.2], 1.8, col)
      poly(c, [fx - 1.3, fy - 1.9, fx + 1, fy - 1.9, fx + 1.9, fy, fx - 1.3, fy], HORN, HORN_D)
      dab(c, kx, ky, 0.8, 0.8, pig(k > 2 ? 3 : 1))
    }
    leg(-6.4, 3.4, true)
    leg(7, 0.4, true)
    // short tail
    blob(c, () => {
      c.moveTo(-10.4, -15)
      c.quadraticCurveTo(-15, -17.4 + Math.sin(t * 4) * 0.8, -14.6, -12.4 + Math.sin(t * 4) * 0.6)
      c.quadraticCurveTo(-12, -11.6, -10.4, -12.6)
    }, FUR, shade(FUR_D, 0.6, -0.8))
    // body: deep chest, tucked waist
    const body = () => {
      c.moveTo(-11, -14.6)
      c.quadraticCurveTo(-9, -18.8, -2, -17.4)
      c.quadraticCurveTo(4, -17.6, 8.4, -20)
      c.quadraticCurveTo(12.6, -16.4, 10.6, -11)
      c.quadraticCurveTo(7.6, -7.4, 2, -9)
      c.quadraticCurveTo(-3, -10, -7, -8.2)
      c.quadraticCurveTo(-11.8, -9.6, -11, -14.6)
    }
    blob(c, body, FUR, shade('#c89c8c', 1.4, -2.2))
    // the nine colours: painted spots, each with a pale heart
    const S9 = [[-8.4, -14.4, 1.5], [-5.4, -11.6, 1.3], [-4.6, -15.4, 1.6], [-1.4, -12.8, 1.4], [0.4, -15.8, 1.3], [2.8, -12, 1.5], [4.6, -15.6, 1.6], [7.4, -12.4, 1.4], [8.4, -16.4, 1.3]] as const
    S9.forEach(([x, y, r], k) => {
      const q = r * (fury && !out ? 1.12 + Math.sin(t * 6 + k) * 0.1 : 1)
      dab(c, x, y, q, q * 0.92, pig(k))
      dab(c, x - 0.3 * LIT, y - 0.3, q * 0.36, q * 0.32, out ? '#dcd8d0' : '#fff6da')
    })
    leg(-8, 0, false)
    leg(6, 3.6, false)
    // neck
    const hx = out ? 15.6 : bow ? 16.4 : leap ? 17.4 : call ? 10.6 : 12.4
    const hy = out ? -17 : bow ? -18.4 : leap ? -24.6 : call ? -31.6 : -28.4 + Math.sin(t * 2) * 0.4
    const neck = () => {
      c.moveTo(4.4, -18.4)
      c.quadraticCurveTo((4 + hx) / 2 - 1.4, (-20 + hy) / 2 - 1, hx - 3.4, hy - 1)
      c.lineTo(hx + 1, hy + 3)
      c.quadraticCurveTo((12 + hx) / 2 + 0.8, (-14 + hy) / 2 + 1.6, 11, -13)
    }
    blob(c, neck, FUR, shade('#c89c8c', 1.1, -0.8))
    // collar: a bead string with a red tassel
    {
      const x = 5 + (hx - 5) * 0.4
      const y = -17 + (hy + 17) * 0.4
      hair(c, [x - 2.8, y - 1.4, x + 0.4, y + 1.4, x + 3.4, y + 1.2], 1.7, pig(2))
      for (const k of [-1.8, 0.2, 2.2]) dab(c, x + k, y + (k < 0 ? 0 : 1.3), 0.6, 0.6, HORN)
      hair(c, [x + 1.6, y + 2, x + 1.4 + Math.sin(t * 3) * 0.5, y + 5], 1.2, pig(2))
    }
    // head
    c.save()
    c.translate(hx, hy)
    c.rotate(out ? 0.4 : bow ? 0.3 : leap ? -0.12 : call ? -0.34 : Math.sin(t * 1.5) * 0.03)
    const antler = (x: number, y: number, k: number, a: number, col: string) => {
      c.save()
      c.translate(x, y)
      c.scale(k, k)
      c.rotate(a)
      const B: number[][] = [[0, 0, -2.4, -4.6, -1.8, -9.6, -4.4, -14], [-2.4, -4.4, -6, -7, -6.8, -10.4], [-1.9, -8.6, 1.8, -11.4, 1.8, -14.6], [-1, -2.6, 2.4, -4.8, 3.6, -8]]
      for (const p of B) hair(c, p, 2.3, HORN_D)
      for (const p of B) hair(c, p, 1.4, col)
      for (const [q, r] of [[-4.4, -14], [-6.8, -10.4], [1.8, -14.6], [3.6, -8]]) dab(c, q, r, 1.1, 1.1, out ? '#d8d0c0' : '#fff4d0')
      c.restore()
    }
    antler(0.4, -4, 0.86, 0.34, out ? '#aca090' : '#d8b478')
    // ears
    blob(c, () => {
      c.moveTo(-3, -3)
      c.quadraticCurveTo(-8.4, -5.6 + (out ? 3 : 0), -9, -2.6 + (out ? 4 : 0) + Math.sin(t * 5) * 0.3)
      c.quadraticCurveTo(-6, -0.4, -3, -0.6)
    }, FUR, shade(FUR_D, 0.6, -0.8))
    hair(c, [-4, -2, -7.2, -3 + (out ? 3.4 : 0)], 1, '#e8a09c')
    blob(c, () => {
      c.moveTo(-4.4, -1.4)
      c.quadraticCurveTo(-3.4, -5.8, 1.6, -5.4)
      c.quadraticCurveTo(5.6, -4.4, 7.4, -0.6)
      c.quadraticCurveTo(9.6, 1, 8.6, 3)
      c.quadraticCurveTo(6, 4.8, 2, 4.2)
      c.quadraticCurveTo(-4, 4.2, -4.4, -1.4)
    }, FUR, shade('#c89c8c', 1, -1.3))
    antler(-1.6, -4.6, 0.96, -0.06, HORN)
    dab(c, 8, 0.8, 1.2, 0.9, '#7a4650')
    // painted forehead jewel and cheek
    dab(c, 3.2, -4, 0.9, 1.1, pig(2))
    dab(c, 0, 2, 1.5, 0.9, out ? 'rgba(200,170,170,0.4)' : BLUSH)
    if (fury && !out) dab(c, 2, -0.8, 3.8, 3.4, 'rgba(255,214,120,0.5)')
    eye(c, 2, -0.8, 2.6, mood, t)
    mouth(c, 6.4, 2.8, 1.2, mood, t)
    c.restore()
    c.restore()
    // the pigments: a ring for the split, light above the raised head, streaks behind the leap, dust when spent
    if (split) for (let k = 0; k < 9; k++) {
      const a = t * 3.4 + (k * Math.PI * 2) / 9
      ell(c, Math.cos(a) * 20, -16 + Math.sin(a) * 15, 1.6, 1.6, NINE[k])
      dab(c, Math.cos(a) * 20 - 0.4, -16.5 + Math.sin(a) * 15, 0.5, 0.5, '#fff8e0')
    }
    if (call) for (let k = 0; k < 9; k++) {
      const u = (t * 0.9 + k / 9) % 1
      const s = k % 2 ? 1 : -1
      dab(c, 6 + s * (4 + u * 17), -44 + u * 16 + (k % 3) * 2, 1.2 * (1 - u * 0.4), 1.2 * (1 - u * 0.4), NINE[k])
    }
    if (leap) for (let k = 0; k < 5; k++) hair(c, [-14 - k * 1.6, -21 + k * 3.4, -26 - k * 1.4, -20 + k * 3.4], 1.1, NINE[k * 2 % 9])
    if (out) for (let k = 0; k < 6; k++) {
      const u = (t * 0.5 + k / 6) % 1
      dab(c, -10 + k * 4, -9 - u * 9, 0.9 * (1 - u * 0.5), 0.9 * (1 - u * 0.5), NINE[k])
    }
    aura(c, mood, t, out ? 13 : 9, out ? -20 : -37, 19, out ? -9 : -27)
  },
}

/** yerden çıkarken toprak değil sıcak su kabaran şehirler */
const WET_BOSS = new Set<CityKey>(['budapeste', 'reykjavik', 'singapur'])

/** a tapering tube along a Catmull-Rom centreline (serpent bodies, tails): P = samples, N = unit normals (up for a left-to-right path), R = radii */
interface Tube {
  P: number[][]
  N: number[][]
  R: number[]
}
function tubeOf(keys: number[][], radii: number[], per = 5): Tube {
  const P: number[][] = []
  const R: number[] = []
  for (let i = 0; i < keys.length - 1; i++) {
    const p0 = keys[Math.max(0, i - 1)]
    const p1 = keys[i]
    const p2 = keys[i + 1]
    const p3 = keys[Math.min(keys.length - 1, i + 2)]
    for (let k = 0; k < per; k++) {
      const u = k / per
      const u2 = u * u
      const u3 = u2 * u
      const f = (a: number, b: number, c2: number, d: number) => 0.5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u2 + (-a + 3 * b - 3 * c2 + d) * u3)
      P.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
      R.push(radii[i] + (radii[i + 1] - radii[i]) * u)
    }
  }
  P.push(keys[keys.length - 1])
  R.push(radii[keys.length - 1])
  const N = P.map((_p, i) => {
    const a = P[Math.max(0, i - 1)]
    const b2 = P[Math.min(P.length - 1, i + 1)]
    const tx = b2[0] - a[0]
    const ty = b2[1] - a[1]
    const l = Math.hypot(tx, ty) || 1
    return [ty / l, -tx / l]
  })
  return { P, N, R }
}
function tubePath(c: Ctx, T: Tube) {
  for (let i = 0; i < T.P.length; i++) c.lineTo(T.P[i][0] + T.N[i][0] * T.R[i], T.P[i][1] + T.N[i][1] * T.R[i])
  for (let i = T.P.length - 1; i >= 0; i--) c.lineTo(T.P[i][0] - T.N[i][0] * T.R[i], T.P[i][1] - T.N[i][1] * T.R[i])
}

/** Yerden çıkan boss'un işareti: kabaran toprak, sıçrayan çakıllar. Termal havuzlu şehirde (`wet`) toprak yerine fokurdayan
 * sıcak su gölü: kabaran su tümseği, patlayan kabarcıklar, tüten buhar (aynı yer, aynı boy: işaret değişmez). */
function mound(c: Ctx, t: number, strong: boolean, wet = false) {
  const sh = strong ? Math.sin(t * 40) * 0.8 : 0
  if (wet) {
    blob(
      c,
      () => {
        c.moveTo(-11, 0)
        c.quadraticCurveTo(-7 + sh, -5.4, 0, -6 - (strong ? 1.5 : 0))
        c.quadraticCurveTo(7 + sh, -5.4, 11, 0)
      },
      '#5aaec8',
      shade('#1e5a74'),
    )
    hair(c, [-8, -2.2, -3, -4.6, 3, -4.6, 8, -2.2], 0.5, 'rgba(220,248,255,0.7)')
    for (let i = 0; i < 4; i++) {
      const a = frac(t * (strong ? 2.4 : 0.9) + i * 0.27)
      const x = -6 + i * 4
      if (strong || i % 2) {
        c.save()
        c.globalAlpha *= 1 - a
        dab(c, x, -4 - a * (strong ? 10 : 6), 1 + a * 1.6, 0.9 + a * 1.2, '#f6f4f0')
        c.restore()
      }
      if (strong) {
        c.strokeStyle = 'rgba(230,250,255,0.85)'
        c.lineWidth = 0.4
        c.beginPath()
        c.arc(x + 1.6, -3.6 + Math.sin(t * 9 + i) * 0.6, 0.6 + frac(t * 3 + i * 0.4) * 0.8, 0, Math.PI * 2)
        c.stroke()
      }
    }
    return
  }
  blob(
    c,
    () => {
      c.moveTo(-11, 0)
      c.quadraticCurveTo(-7 + sh, -6, 0, -6.6 - (strong ? 1.5 : 0))
      c.quadraticCurveTo(7 + sh, -6, 11, 0)
    },
    '#6a4a34',
    shade('#46301f'),
  )
  if (strong)
    for (let i = 0; i < 4; i++) {
      const a = (t * 9 + i * 1.7) % 1
      ell(c, -8 + i * 5.4, -7 - a * 9, 1.2, 1.2, '#8a6a4c')
    }
}

/** vurulunca tepeden saçılan "güm" çizgileri; p: 0 → 1 */
function thump(c: Ctx, y: number, p: number) {
  c.lineCap = 'round'
  c.globalAlpha = Math.max(0, 1 - p * p)
  for (const [col, lw] of [[DEEP, 2], ['#ffe9a0', 1.1]] as const) {
    c.strokeStyle = col
    c.lineWidth = lw
    c.beginPath()
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.52
      const r0 = 3 + p * 9
      const r1 = r0 + 4.5 - Math.abs(i) * 0.8
      c.moveTo(Math.cos(a) * r0 * 1.5, y + Math.sin(a) * r0)
      c.lineTo(Math.cos(a) * r1 * 1.5, y + Math.sin(a) * r1)
    }
    c.stroke()
  }
  c.globalAlpha = 1
}

/** yenilince sallanan beyaz bayrak */
function whiteFlag(c: Ctx, x: number, y: number, t: number, pop: number) {
  c.save()
  c.translate(x, y)
  c.rotate(Math.sin(t * 11) * 0.28)
  const top = -17 * pop
  const wv = Math.sin(t * 14) * 1.2
  stroke(c, [0, 0, 0, top], 0.9, '#8a5a34')
  if (pop > 0.5)
    fine(() =>
      blob(
        c,
        () => {
          c.moveTo(0.4, top)
          c.quadraticCurveTo(4, top - 1.6 + wv, 8.6, top + 0.4 - wv)
          c.lineTo(8.6, top + 5.4 - wv)
          c.quadraticCurveTo(4, top + 3.6 + wv, 0.4, top + 5.4)
        },
        '#fffdf6',
        shade('#d4d8e0', 0.9, -0.8),
      ),
    )
  c.restore()
}

/** uykuda yükselen Z'ler */
function zzz(c: Ctx, x: number, y: number, t: number) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.45 + i / 3) % 1
    const s = 1.2 + k * 2
    const px = x + k * 9 + Math.sin(k * 6 + i) * 1.2
    const py = y - k * 14
    c.globalAlpha = Math.min(1, k * 5) * (1 - k * k)
    for (const [col, lw] of [['#3a2c5a', 1.7], [CREAM, 0.8]] as const) {
      c.strokeStyle = col
      c.lineWidth = lw
      c.beginPath()
      c.moveTo(px - s, py - s)
      c.lineTo(px + s, py - s)
      c.lineTo(px - s, py + s)
      c.lineTo(px + s, py + s)
      c.stroke()
    }
  }
  c.globalAlpha = 1
}

/**
 * Yerde yumuşak temas gölgesi: geniş soluk halka + dar koyu çekirdek (bulanıklık yok). Boss yükseldikçe küçülür ve solar;
 * dalış işaretinde nabız atar (düşeceği yer: oynanış işareti, eskisi gibi koyu).
 */
function groundShadow(c: Ctx, b: Boss, t: number, fade: number) {
  if (TWIN) return
  const lift = Math.max(0, b.floor - b.h - b.y)
  // İkizler: gerçeği ele veren tek işaret gölgesidir, havada da yerde de geniş ve koyu durur
  if (b.move === 'decoy' && b.twinFrom) {
    c.fillStyle = `rgba(22,10,36,${(0.26 * fade).toFixed(3)})`
    c.beginPath()
    c.ellipse(b.w * 0.12, lift + 1, b.w * 1.15, 5, 0, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = `rgba(22,10,36,${(0.5 * fade).toFixed(3)})`
    c.beginPath()
    c.ellipse(b.w * 0.08, lift + 0.8, b.w * 0.95, 3.6, 0, 0, Math.PI * 2)
    c.fill()
    return
  }
  const k = 1 / (1 + lift / 46)
  // dalışta gölge oynanış işaretidir: yükseklikle küçülmez (eski boyu ve koyuluğu), işarette nabız atar
  const dive = b.move === 'dive' && (b.state === 'warn' || b.state === 'attack' || b.state === 'move')
  const a = (dive ? (b.state === 'warn' ? 0.45 + 0.2 * Math.sin(t * 30) : 0.27) : 0.1 + 0.2 * k) * fade
  const w = dive ? b.w * 0.55 : b.w * (0.36 + 0.14 * k)
  const h = dive ? 2.4 : 0.9 + 1.1 * k
  c.fillStyle = `rgba(28,14,42,${(a * 0.42).toFixed(3)})`
  c.beginPath()
  c.ellipse(0, lift + 0.3, w * 1.4, h * 1.5, 0, 0, Math.PI * 2)
  c.fill()
  // ışık sol üstten: gövdenin gölgesi hafifçe sağa uzanır (ekranda hep sağa; boss dönünce aynalanmaz)
  c.fillStyle = `rgba(28,14,42,${(a * 0.2).toFixed(3)})`
  c.beginPath()
  c.ellipse(b.w * 0.22, lift + 0.5, w * 1.15, h * 1.15, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = `rgba(28,14,42,${a.toFixed(3)})`
  c.beginPath()
  c.ellipse(0, lift + 0.2, w, h, 0, 0, Math.PI * 2)
  c.fill()
}

/** yenilince: açılan ışık halkası, dışa savrulan toz topları ve düşen yıldızlar; tm: yenilgiden beri geçen süre (sn) */
function burst(c: Ctx, b: Boss, tm: number) {
  const cy = -b.h * 0.6
  const reach = b.w * 0.8 + 8
  if (tm < 0.45) {
    const u = tm / 0.45
    c.strokeStyle = `rgba(255,244,214,${(0.75 * (1 - u)).toFixed(3)})`
    c.lineWidth = 0.4 + 2 * (1 - u)
    c.beginPath()
    c.ellipse(0, cy, 5 + u * reach * 1.15, 4 + u * reach * 0.95, 0, 0, Math.PI * 2)
    c.stroke()
  }
  const u = Math.min(1, tm / 0.85)
  if (u < 1) {
    const e = 1 - (1 - u) * (1 - u) * (1 - u)
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3
      const d = e * (reach + (i % 3) * 4)
      const x = Math.cos(a) * d
      const y = cy + Math.sin(a) * d * 0.78 - e * 3
      const r = (3.6 - (i % 3) * 0.7) * (1 - u * 0.55)
      c.globalAlpha = Math.pow(1 - u, 1.4) * 0.9
      dab(c, x + 0.5, y + 0.6, r, r, 'rgba(92,70,128,0.5)')
      dab(c, x, y, r, r, '#fff6e2')
    }
  }
  const v = Math.min(1, tm / 1.15)
  if (v < 1)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.9
      const d = (reach + 8) * (1 - (1 - v) * (1 - v))
      c.globalAlpha = 1 - v * v
      spark(c, Math.cos(a) * d, cy + Math.sin(a) * d * 0.8 + 24 * v * v, 2.6 - v, tm * 7 + i, '#ffd86a')
    }
  c.globalAlpha = 1
}

/** ortak ara tuval: gövde buraya çizilir; omurga bükülmesi, öfke/yorgunluk katmanı, ortak ışık ve beyaz parlama burada uygulanır */
let flashCv: HTMLCanvasElement | null = null

/** gövde hareket durumu (`paintBoss` hesaplar): omurga bükülmesi (dünya px; + = baktığı yön) ve katmanlar */
interface Fx {
  /** gövde ekseninde bükülme: tabandan tepeye doğru artar (omurga) */
  a1: number
  /** yalnız baş bölgesi: oyuncuyu izleme, öne sarkma */
  a2: number
  fury: boolean
  tired: boolean
}

const smooth = (u: number) => u * u * (3 - 2 * u)

/** İkizler hamlesinin sahtesi çiziliyor: yerde gölgesi yok */
let TWIN = false

/** İkizler hamlesinin sahtesi: aynı gövde, gölgesiz; kusuru, oyuncuya sırtını dönüp ters yöne bakmasıdır */
export function drawTwin(c: Ctx, city: CityKey, b: Boss, x: number, y: number, sc: number, t: number, detail: boolean, still: boolean): void {
  TWIN = true
  try {
    drawBoss(c, city, b, x, y, sc, t, detail, still, { dir: b.dir > 0 ? -1 : 1, yaw: 0 })
  } finally {
    TWIN = false
  }
}

/** öfke çatlakları: şehir adından türeyen sabit üç kırık çizgi (gövde kutusuna göre) */
function furyCracks(o: Ctx, city: string, b: Boss, t: number) {
  let h = 7
  for (let i = 0; i < city.length; i++) h = (h * 31 + city.charCodeAt(i)) >>> 0
  const rnd = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296)
  o.lineCap = 'round'
  o.lineJoin = 'round'
  for (let i = 0; i < 3; i++) {
    let x = (rnd() - 0.5) * b.w * 0.8
    let y = -b.h * (0.95 - 0.12 * i)
    const pts: number[] = [x, y]
    for (let k = 0; k < 4; k++) {
      x += (rnd() - 0.5) * b.w * 0.34
      y += b.h * (0.13 + rnd() * 0.1)
      pts.push(x, y)
    }
    const glow = 0.62 + 0.38 * Math.sin(t * 6 + i * 2.1)
    for (const [wd, col] of [[1.5, `rgba(120,22,8,${(0.55 * glow).toFixed(3)})`], [0.65, `rgba(255,190,96,${glow.toFixed(3)})`]] as const) {
      o.strokeStyle = col
      o.lineWidth = wd
      o.beginPath()
      o.moveTo(pts[0], pts[1])
      for (let k = 2; k < pts.length; k += 2) o.lineTo(pts[k], pts[k + 1])
      o.stroke()
    }
  }
}

/** bu karede çizilen yön ve dönüş açısı (`drawBoss` girişte yazar; facing.ts) */
let FACE = 1
let YAW = 0
/** dönüşte kullanılan ikinci ara tuval */
let turnCv: HTMLCanvasElement | null = null

/**
 * Dönen gövde: ara tuvaldeki boyanmış gövdeyi dikey şeritlerle bir silindirin yüzeyindeymiş gibi kaydırır (`BOSS_SHAPE`):
 * yüz ortaya gelir, arka yan toplanır, siluet biraz daralır. (ox: gövde ekseni, r: yarı genişlik, ekran pikseli)
 */
function turnBody(src: HTMLCanvasElement, w: number, h: number, ox: number, r: number, dir: number, yaw: number): HTMLCanvasElement {
  turnCv ??= document.createElement('canvas')
  if (turnCv.width < w || turnCv.height < h) {
    turnCv.width = Math.max(turnCv.width, w)
    turnCv.height = Math.max(turnCv.height, h)
  }
  const o = turnCv.getContext('2d')
  if (!o) return src
  o.clearRect(0, 0, w, h)
  const wide = 1 + BOSS_WIDE * yaw
  const at = (x: number) => {
    const u = ((x - ox) / r) * dir
    return Math.round(ox + (u + (warpUnit(BOSS_SHAPE, u) - u) * yaw) * wide * r * dir)
  }
  const step = Math.max(2, Math.ceil(w / 72))
  let from = 0
  let left = at(0)
  for (let x = step; ; x += step) {
    const x1 = Math.min(w, x)
    const right = at(x1)
    // hedef kenarlar tam piksel ve ortak: şeritler arasında dikiş kalmaz
    if (right > left) {
      o.drawImage(src, from, 0, x1 - from, h, left, 0, right - left, h)
      from = x1
      left = right
    }
    if (x1 >= w) break
  }
  return turnCv
}

/**
 * Gövdeyi çizer: ara tuvale bir kez boyar (şehrin kendi çizimi), siluetin içine ortak katmanları biner (düz yarı saydam: ışık
 * sol üstten, gölge sağda; öfkede kızıl ton ve parlayan çatlaklar; yorgunlukta soluk mavi; `flash` > 0 ise beyaz parlama),
 * sonra ince yatay şeritlerle ekrana basar: şeritler tabandan tepeye artan yatay kaydırılır (omurga bükülmesi, `fx`).
 * Şeritler tam piksele oturur (kayma yuvarlanır): bulanıklaşma ve dikiş yok. Ara tuval kurulamazsa (tarayıcı dışı, çok büyük
 * ölçek) bükülmesiz ve katmansız doğrudan çizilir.
 */
function paintBody(c: Ctx, city: CityKey, b: Boss, mood: Mood, t: number, flash: number, fx: Fx) {
  if (typeof document !== 'undefined') {
    const m = c.getTransform()
    const s = Math.hypot(m.a, m.b)
    const w = Math.ceil((b.w * 2.6 + 36) * s)
    const h = Math.ceil((b.h * 2.1 + 30) * s)
    if (w <= 1024 && h <= 1024) {
      flashCv ??= document.createElement('canvas')
      if (flashCv.width < w || flashCv.height < h) {
        flashCv.width = Math.max(flashCv.width, w)
        flashCv.height = Math.max(flashCv.height, h)
      }
      const o = flashCv.getContext('2d')
      if (o) {
        const ox = w / 2
        const oy = h - 10 * s
        o.setTransform(1, 0, 0, 1, 0, 0)
        o.globalCompositeOperation = 'source-over'
        o.globalAlpha = 1
        o.clearRect(0, 0, w, h)
        o.setTransform(m.a, m.b, m.c, m.d, ox, oy)
        o.lineJoin = 'round'
        PAINT[city](o, b, mood, t)
        // ortak katmanlar siluetin içinde kalır (source-atop). Ekranın sol üstünden ılık ışık, sağ yanda serin gölge
        o.globalCompositeOperation = 'source-atop'
        const side = FACE
        const W = b.w * 1.4
        const H = b.h * 1.3
        o.fillStyle = 'rgba(255,238,200,0.075)'
        o.fillRect(-W, -H, 2 * W, H * 0.34)
        o.fillStyle = 'rgba(52,30,100,0.08)'
        o.fillRect(side > 0 ? b.w * 0.12 : -W, -H, W - b.w * 0.12, H)
        if (fx.fury) {
          o.fillStyle = `rgba(255,60,30,${(0.1 + 0.06 * Math.sin(t * 8)).toFixed(3)})`
          o.fillRect(-W, -H, 2 * W, H)
          furyCracks(o, city, b, t)
        }
        if (fx.tired) {
          o.fillStyle = 'rgba(150,180,255,0.1)'
          o.fillRect(-W, -H, 2 * W, H)
        }
        o.setTransform(1, 0, 0, 1, 0, 0)
        if (flash > 0.02) {
          o.fillStyle = `rgba(255,250,236,${Math.min(0.92, flash).toFixed(3)})`
          o.fillRect(0, 0, w, h)
        }
        o.globalCompositeOperation = 'source-over'
        const src = YAW > 0.01 ? turnBody(flashCv, w, h, ox, b.w * 0.56 * Math.hypot(m.a, m.b), FACE, YAW) : flashCv
        c.save()
        c.setTransform(1, 0, 0, 1, 0, 0)
        const dx0 = Math.round(m.e - ox)
        const dy0 = Math.round(m.f - oy)
        if (Math.abs(fx.a1) + Math.abs(fx.a2) < 0.12) c.drawImage(src, 0, 0, w, h, dx0, dy0, w, h)
        else {
          // omurga: tabandan (u = 0) tepeye (u = 1) artan kayma; baş bölgesi ayrıca öne ya da oyuncuya eğilir
          const bodyH = b.h * 1.2 * s
          const dir = FACE
          const step = 2
          for (let y = 0; y < h; y += step) {
            const u = Math.min(1, Math.max(0, (oy - (y + step / 2)) / bodyH))
            const off = (fx.a1 * Math.pow(u, 1.6) + fx.a2 * smooth(Math.min(1, Math.max(0, (u - 0.5) / 0.5)))) * dir * s
            c.drawImage(src, 0, y, w, Math.min(step, h - y), dx0 + Math.round(off), dy0 + y, w, Math.min(step, h - y))
          }
        }
        c.restore()
        return
      }
    }
  }
  PAINT[city](c, b, mood, t)
}

/**
 * Boss'u ekran pikselinde çizer. (x, y): gövde kutusunun taban ortası, sc: bir dünya pikseli kaç ekran pikseli.
 */
export function drawBoss(c: Ctx, city: CityKey, b: Boss, x: number, y: number, sc: number, t: number, detail = true, still = false, facing?: Facing): void {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineJoin = 'round'
  setInkWidth(BODY_INK)
  const wasSoft = setSoft(true)
  FACE = facing?.dir ?? b.dir
  YAW = facing?.yaw ?? 0
  LIT = FACE
  GAZE = still ? 0 : (b.look ?? 0) * FACE
  relief = detail
  try {
    paintBoss(c, city, b, still ? 0 : t, still)
  } finally {
    relief = true
    LIT = 1
    YAW = 0
    GAZE = 0
    setSoft(wasSoft)
    setInkWidth(3.2)
    c.restore()
  }
}

const MOODS: Record<Boss['state'], Mood> = { sleep: 'sleep', intro: 'calm', move: 'calm', warn: 'warn', attack: 'angry', tired: 'dizzy', hurt: 'hurt', down: 'down' }

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** hamle başına işaret gerilmesi: geriye yaslanma (omurga), boyca uzama, çökme. k: işaretin ilerlemesi 0..1 */
const WINDUP: Partial<Record<Boss['move'], { back: number; rise: number; crouch: number }>> = {
  charge: { back: 3.4, rise: 0, crouch: 1 },
  throw: { back: 3.2, rise: 0.02, crouch: 0.4 },
  volley: { back: 3, rise: 0.04, crouch: 0.4 },
  hop: { back: 2.6, rise: 0, crouch: 1.3 },
  lunge: { back: 4.2, rise: 0, crouch: 1.9 },
  teleport: { back: 1.6, rise: 0.05, crouch: 0.4 },
  sweep: { back: 2.6, rise: 0.08, crouch: 0 },
  crush: { back: 3.8, rise: 0.12, crouch: 0 },
  pull: { back: 2.8, rise: 0.07, crouch: 0 },
  swipe: { back: 3.6, rise: 0.02, crouch: 0.6 },
  rain: { back: 1.2, rise: 0.09, crouch: 0 },
  quake: { back: 1.6, rise: 0.08, crouch: 0.2 },
  dive: { back: 2.6, rise: 0.05, crouch: 0.5 },
  decoy: { back: 0.8, rise: 0.1, crouch: 0 },
  squeeze: { back: 2.2, rise: 0.1, crouch: 0 },
  skip: { back: 1.8, rise: 0.11, crouch: 0 },
  shadow: { back: 1, rise: 0.08, crouch: 0 },
  snare: { back: 3, rise: 0, crouch: 1.6 },
  rally: { back: 3.6, rise: 0.02, crouch: 0.5 },
  shield: { back: 1, rise: 0.08, crouch: 0 },
  summon: { back: 1.2, rise: 0.08, crouch: 0 },
}

function paintBoss(c: Ctx, city: CityKey, b: Boss, t: number, still: boolean) {
  if (b.hidden) {
    if (b.state === 'warn') mound(c, t, true, WET_BOSS.has(city))
    return
  }
  const mood = MOODS[b.state]
  const gone = b.state === 'down' ? clamp01((b.timer - 0.12) / 1.28) : 0
  if (gone < 0.6) groundShadow(c, b, t, 1 - gone / 0.6)
  if (b.move === 'burrow' && b.state !== 'sleep' && b.state !== 'intro') mound(c, t, false, WET_BOSS.has(city))
  c.save()
  // ortak canlılık: sxk/syk gövdenin kendi ekseninde ezilme-uzama (taban yerde kalır), lean öne (+) ya da geriye (-) yatma;
  // a1/a2: omurga bükülmesi (`paintBody`): hamleye yaslanma, öne doğru savrulma, vuruşta geri tepme, yorgunlukta sarkma
  let sxk = 1
  let syk = 1
  let lean = 0
  let hit = -1
  let flash = 0
  let a1 = 0
  let a2 = 0
  const since = still ? 0 : (b.since ?? 0)
  const fury = !!b.furious
  // öfkede soluk hızlanır
  const tb = fury ? t * 1.55 : t
  const fwdLook = still ? 0 : (b.look ?? 0) * FACE
  const mv = still ? 0 : (b.lean ?? 0) * FACE
  switch (b.state) {
    case 'sleep': {
      // derin, yavaş nefes; baş öne düşer
      const br = Math.sin(t * 1.6)
      syk = 1 + 0.024 * br
      sxk = 1 - 0.012 * br
      a1 = 0.3 * br
      a2 = 1.5
      break
    }
    case 'move': {
      const br = Math.sin(tb * 2.7)
      syk = 1 + (fury ? 0.026 : 0.016) * br
      sxk = 1 - (fury ? 0.016 : 0.009) * br
      // yürürken gittiği yöne eğilir; başı oyuncuyu izler
      a1 = 0.4 * br + mv * 2.4
      a2 = fwdLook * 1.6
      break
    }
    case 'intro': {
      const hop = Math.abs(Math.sin(t * 9))
      syk = 1 + hop * 0.08
      sxk = 1 - hop * 0.035
      a2 = fwdLook * 1.6
      break
    }
    case 'warn': {
      // toplanma: işaretin ilk üçte birinde belirgin geri çekilir (uzaktan okunur), sonra gerilim artar, son 0,14 sn'de yay gibi kurulur
      const k = clamp01(since / (since + Math.max(b.timer, 0.001)))
      const wu = WINDUP[b.move] ?? { back: 1.4, rise: 0, crouch: 0.3 }
      const first = 1 - Math.pow(1 - clamp01(k / 0.35), 3)
      const coil = clamp01(1 - b.timer / 0.14)
      const amt = 0.7 * first + 0.3 * k + 0.2 * coil
      if (!still) c.translate(Math.sin(t * (fury ? 58 : 46)) * (0.2 + 0.8 * k * k) - FACE * 0.6 * wu.back * amt, 0)
      syk = 0.985 - 0.05 * amt + wu.rise * amt - 0.045 * wu.crouch * amt + Math.sin(t * 23) * 0.01 * k
      sxk = 1.015 + 0.035 * amt - 0.35 * wu.rise * amt + 0.03 * wu.crouch * amt
      a1 = -1.3 * wu.back * amt
      a2 = fwdLook * 1.8
      if (b.move === 'charge' || b.move === 'throw' || b.move === 'volley' || b.move === 'lunge' || b.move === 'swipe') lean = -0.075 * amt
      break
    }
    case 'attack': {
      const snap = Math.exp(-since * 6)
      if (b.move === 'charge') {
        sxk = 1.07
        syk = 0.95 + Math.sin(t * 20) * 0.015
        lean = 0.07
        a1 = 3.4
        a2 = 1.2
      } else if (b.move === 'dive') {
        const v = clamp01(b.vy / 380)
        syk = 1 + 0.13 * v
        sxk = 1 - 0.07 * v
        a1 = 2.6 * v
      } else if (b.move === 'hop') {
        // kalkışta ve inişte uzar, tepede toparlanır; yükselirken öne, düşerken geriye yatar
        const v = 1 - 2 * clamp01(b.timer / BOSS.hopAir)
        syk = 1 + 0.12 * Math.abs(v)
        sxk = 1 - 0.065 * Math.abs(v)
        if (Math.abs(b.vx) > 8) lean = 0.07 * v
        a1 = 2.8 * v
      } else if (b.move === 'sweep') {
        sxk = 1.1
        syk = 0.88
        a1 = 4 * snap
      } else if (b.move === 'lunge' || b.move === 'snare') {
        // atılış: uzanır, öne doğru okla; iniş anında ezilir
        const u = clamp01(b.timer / Math.max(0.2, b.aux ?? 0.4))
        sxk = 1.14
        syk = 0.9 + 0.06 * Math.sin(u * Math.PI)
        a1 = 4.4 * Math.sin(Math.min(1, u * 1.1) * Math.PI * 0.5 + 0.3)
        a2 = 1.6
        lean = 0.06 - 0.12 * Math.sin(u * Math.PI)
      } else if (b.move === 'swipe') {
        sxk = 1.08
        syk = 0.93
        a1 = 3.8 * snap + 0.8
        a2 = 1.4
        lean = 0.06 * snap
      } else if (b.move === 'crush') {
        const up = 1 - Math.exp(-since * 6)
        sxk = 1.14
        syk = 0.84 + 0.12 * up
        a1 = 5 * snap
        a2 = 1.2 * snap
      } else if (b.move === 'pull') {
        const strain = Math.sin(t * 17)
        sxk = 1.06 + 0.02 * strain
        syk = 1.04 - 0.02 * strain
        a1 = 1.8 + 0.5 * strain
        a2 = 1
      } else if (b.move === 'throw' || b.move === 'volley' || b.move === 'rally') {
        // atış: gövde kırbaç gibi öne savrulur, uzar, sönümlenerek toparlanır
        const whip = snap * Math.cos(since * 11)
        syk = 1 + 0.06 * snap
        sxk = 1 + 0.05 * whip
        lean = 0.1 * whip
        a1 = 5 * whip
        a2 = 1.6 * snap
      } else if (b.move === 'burrow') {
        // yerden fırlar: önce uzar, sonra yaylanıp oturur
        const pop = Math.exp(-since * 6) * Math.cos(since * 17)
        syk = 1 + 0.15 * pop
        sxk = 1 - 0.08 * pop
        a1 = 1.6 * pop
      } else {
        // yağmur, sarsıntı, çağrı, perde: kollarını indirir gibi bir an çöker, sonra uğraşarak nabız gibi atar
        const p = Math.sin(t * 13)
        syk = 1 + 0.03 * p - 0.09 * snap
        sxk = 1 - 0.02 * p + 0.06 * snap
        lean = 0.03
        a1 = 3 * snap
      }
      break
    }
    case 'tired': {
      // soluk soluğa: önce çöker, yalpalar; kalkmasına az kala toparlanmaya başlar (basma penceresi kapanıyor)
      const sink = clamp01(((b.span ?? 2) - b.timer) / 0.22) * (0.45 + 0.55 * clamp01(b.timer / 0.35))
      // soluma: hızlı çeker, yavaş verir; bütün gövde yana sallanır
      const pant = Math.sin(t * 8.4 + 0.5 * Math.sin(t * 8.4))
      sxk = 1 + 0.08 * sink - 0.022 * pant
      syk = 1 - 0.09 * sink + pant * 0.042
      if (!still) c.translate(Math.sin(t * 2.7) * 1.2 * sink, 0)
      c.rotate(Math.sin(t * 2.7) * 0.075 * (0.4 + 0.6 * sink))
      // saldırının devamı: öne doğru sönümlü sallanma, sonra baş öne sarkar ve yalpalar
      a1 = 1.6 * sink + 3.4 * Math.exp(-since * 5) * Math.cos(since * 13)
      a2 = 2.8 * clamp01(since / 0.35) * (0.4 + 0.6 * sink) + Math.sin(t * 2.7 - 0.7) * 1.5
      break
    }
    case 'hurt': {
      // ez, sonra yaylan: önce yassılır, geri gelirken boyu uzar; ilk anda beyaz parlar; omurga geriye tepip toparlanır
      hit = 1 - clamp01(b.timer / (b.span ?? BOSS.hurt))
      const k = hit < 0.25 ? Math.sin((hit / 0.25) * (Math.PI / 2)) : Math.cos(((hit - 0.25) / 0.75) * Math.PI * 2.5) * (1 - hit)
      sxk = 1 + 0.3 * k
      syk = 1 - 0.34 * k
      flash = !still && hit < 0.18 ? 1 - hit / 0.18 : 0
      if (!flash && Math.floor(t * 14) % 2) c.globalAlpha = 0.72
      a1 = -5.5 * Math.exp(-hit * 5) * (1 - 0.35 * Math.cos(hit * 18))
      a2 = -2.4 * Math.exp(-hit * 6)
      if (!still) {
        // darbe geriye iter (yalnız çizim), sarsar; sonra yerine döner
        const back = Math.sin(clamp01(hit / 0.12) * Math.PI * 0.5) * (1 - smooth(clamp01((hit - 0.35) / 0.55)))
        c.translate(-FACE * 6 * back + Math.sin(t * 74) * 1.7 * Math.exp(-hit * 6), 0)
        // öfkelenme anı: sarsıntının ardından dikilip titreyerek kabarır
        const rage = b.rageT === undefined ? 0 : Math.sin(clamp01((b.rageT - 0.28) / 0.6) * Math.PI)
        if (rage > 0) {
          syk += 0.17 * rage
          sxk += 0.05 * rage
          a1 -= 3.2 * rage
          c.globalAlpha = 1
          c.translate(Math.sin(t * 60) * 1.3 * rage, 0)
        }
      }
      break
    }
    case 'down': {
      // veda: bir an şişip parlar, sonra sersemleyip küçülerek kaybolur
      const pop = b.timer < 0.16 ? Math.sin((b.timer / 0.16) * Math.PI) : 0
      flash = !still && b.timer < 0.22 ? 1 - b.timer / 0.22 : 0
      c.globalAlpha = 1 - gone * gone
      if (!still) c.rotate(gone * 1.2 * FACE)
      sxk = syk = 1 - gone * 0.5 + pop * 0.16
      c.translate(0, -gone * 14)
      break
    }
  }
  // vuruş anı: yere inen ya da duvara toslayan gövde ezilir, sönümlenerek geri yaylanır (sonraki işarete ve yorgunluğa taşar)
  if (!still && b.landT !== undefined && b.landT < 0.7 && b.state !== 'hurt' && b.state !== 'down') {
    const q = Math.exp(-6.5 * b.landT) * Math.cos(b.landT * 20)
    syk *= 1 - 0.16 * q
    sxk *= 1 + 0.12 * q
    if (b.move === 'charge') a1 -= 4.5 * q
  }
  if (b.state !== 'hurt' && b.state !== 'down') {
    syk = Math.min(1.15, Math.max(0.8, syk))
    sxk = Math.min(1.18, Math.max(0.88, sxk))
  }
  if (still) a1 = a2 = 0
  const cap = b.w * 0.3
  a1 = Math.max(-cap, Math.min(cap, a1))
  a2 = Math.max(-cap, Math.min(cap, a2))
  c.scale(FACE, 1)
  if (lean) c.rotate(lean)
  // gövde kutusundan biraz büyük çizilir: heybetli dursun
  c.scale(sxk * 1.12, syk * 1.12)
  if (c.globalAlpha > 0.01) paintBody(c, city, b, mood, t, flash, { a1, a2, fury: fury && b.state !== 'down', tired: b.state === 'tired' })
  c.restore()
  const top = -b.h * 1.12
  // kalkanı açıkken dinlenen boss sersemlemiş görünmez: yıldızlar yalnız basılabilen yorgunlukta
  if (b.state === 'tired') stars(c, top - 7, t)
  if (hit >= 0) thump(c, top * syk - 3, hit)
  if (b.state === 'down') {
    burst(c, b, b.timer)
    c.globalAlpha = Math.max(0, 1 - gone * gone * gone)
    whiteFlag(c, -FACE * b.w * 0.3, top * 0.7 - gone * 8, t, Math.min(1, b.timer / 0.18))
    c.globalAlpha = 1
  }
  if (b.state === 'sleep') zzz(c, FACE * 6, top - 3, t)
}
