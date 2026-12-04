/**
 * Şehir boss'larının çizimi: oyuncu karakterleriyle aynı dil (mürekkep dış hat, düz renk, tek kademe gölge).
 * Birim dünya pikseli; (0, 0) gövdenin taban ortası, y yukarı eksi. Her boss sağa bakar, sola dönünce aynalanır.
 * Ruh hâli bütün boss'larda aynı okunur (ortak komedi katmanı):
 *   işaret   titreme + çatık kaş + sıkılmış diş + öfke damarı + burundan buhar
 *   saldırı  çatık kaş + bağıran ağız
 *   yorgun   sarmal göz + yıldız + sarkan dil + ter damlaları + yalpalama
 *   vurulmuş ezilip yaylanma + "güm" çizgileri + şaşkın ağız
 *   yenilmiş çarpı göz + sallanan beyaz bayrak
 *   uyku     kapalı göz + burun balonu + Zzz
 */
import type { Boss } from './boss'
import { INK, blob, setInkWidth, setSoft, stroke } from './heroDraw'
import type { CityKey } from './types'

type Ctx = CanvasRenderingContext2D
type Mood = 'calm' | 'angry' | 'warn' | 'dizzy' | 'sleep' | 'hurt' | 'down'

const BODY_INK = 1.15
const FINE_INK = 0.7
const CREAM = '#f4ead8'
const GOB = '#4a1420'
const TONGUE = '#ff8fa0'

const mad = (m: Mood) => m === 'angry' || m === 'warn'
const beat = (m: Mood) => m === 'dizzy' || m === 'hurt' || m === 'down'

const shade = (color: string, dx = 1.4, dy = -1.1) => ({ color, dx, dy })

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
  c.beginPath()
  c.arc(x + r * 0.3, y + r * (glare ? 0.2 : 0.1), r * (glare ? 0.4 : 0.5), 0, Math.PI * 2)
  c.fillStyle = INK
  c.fill()
  c.beginPath()
  c.arc(x + r * 0.05, y - r * 0.25, r * 0.2, 0, Math.PI * 2)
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
    c.strokeStyle = INK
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
    c.strokeStyle = INK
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
  c.strokeStyle = INK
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

/** yorgunken başın üstünde dönen yıldızlar */
function stars(c: Ctx, y: number, t: number) {
  for (let i = 0; i < 3; i++) {
    const a = t * 4 + (i * Math.PI * 2) / 3
    const x = Math.cos(a) * 9
    const yy = y + Math.sin(a) * 2.4
    c.save()
    c.translate(x, yy)
    c.rotate(t * 3 + i)
    c.beginPath()
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 1.1 : 2.6
      const an = (k * Math.PI) / 5
      c.lineTo(Math.cos(an) * r, Math.sin(an) * r)
    }
    c.closePath()
    c.fillStyle = '#ffd86a'
    c.strokeStyle = INK
    c.lineWidth = 0.6
    c.fill()
    c.stroke()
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
    ell(c, 0, -22.6, 3.6, 2.8, '#a8763e', '#6e4622')
    dab(c, -1.2, -23.6, 1.2, 0.6, '#d0a068')
    // gövde: kalın tahta blok, damarları görünür
    blob(c, () => c.roundRect(-11.4, -17.6, 22.8, 14.4, 1.6), WOOD, shade(WOOD_SH))
    for (const [y, k] of [[-15.4, 1], [-5.6, -1]] as const) stroke(c, [-10, y, -4, y + k * 0.6, 3, y - k * 0.4, 9.6, y + k * 0.3], 0.4, '#946a40', false)
    stroke(c, [-11, -16.8, 10.6, -16.8], 0.5, '#d8b07a', false)
    // alt yüz: oyulmuş desen boyaya batmış; kabartmalar aşağı taşar
    blob(c, () => c.roundRect(-11.4, -3.6, 22.8, 3.4, 0.8), BLUE)
    fine(() => {
      for (const x of [-8, -2.6, 2.8, 8.2]) {
        ell(c, x, -1.9, 1.6, 1.2, RED)
        dab(c, x, -1.9, 0.5, 0.4, '#f2c14e')
      }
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
    // tüy uçları kabarınca dışarı fırlar
    if (out) for (const [x, y, a] of [[-9, -15, -2.2], [4, -15, -1], [-11, -4, 2.6], [8, -6, 0.4]] as const) fine(() => poly(c, [x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, x + Math.cos(a + 0.6) * 1.6, y + Math.sin(a + 0.6) * 1.6], '#f4f2ec'))
    // boyun
    stroke(c, [4, -12, hx - 2, hy + 6, hx, hy + 1], 4.4, '#f4f2ec')
    stroke(c, [hx - 1.6, hy + 4.6, hx - 0.6, hy + 2], 0.5, '#c8c8cc', false)
    // baş
    ell(c, hx, hy, 4, 3.6, '#f4f2ec', '#c8c8cc')
    dab(c, hx - 1.2, hy - 2.4, 2.4, 0.8, '#d0d2d8')
    // gaga: kalın, alnında topuz; tıslarken açılır
    const open = mad(mood) || mood === 'dizzy' ? 1 : 0
    fine(() => {
      poly(c, [hx + 2.6, hy + 0.6, hx + 7.6, hy + 1.2 + open * 2.6, hx + 2.6, hy + 2.6 + open], '#d8742a')
      if (mood === 'dizzy') stroke(c, [hx + 4, hy + 1.6, hx + 5.4, hy + 5.4 + Math.sin(t * 11) * 0.5], 1.3, TONGUE)
      else if (open) stroke(c, [hx + 3.4, hy + 1.6, hx + 6.6, hy + 2.2], 1, TONGUE, false)
    })
    poly(c, [hx + 2.4, hy - 1.8, hx + 8.6, hy + 0.2, hx + 2.6, hy + 1.2], '#f6962e', '#c05e1c')
    fine(() => ell(c, hx + 2.6, hy - 1.8, 1.2, 1, '#f6962e'))
    dab(c, hx + 5.8, hy - 0.4, 0.3, 0.25, INK)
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
    // yüzeyde gözenekler
    for (const [x, y] of [[-7, -3], [-4.6, 6.4], [6.6, 4.6], [8.4, -4], [-9, 4]] as const) dab(c, x, y, 0.8, 0.6, cool ? '#2a2a30' : '#2e2222')
    // çatlaklar: kor ışık ya da soğumuş gri
    const crack = cool ? '#5a5a62' : '#ffb03a'
    const lines: number[][] = [
      [-8.4, -7.6, -6, -3.6, -7.6, 0.4, -5, 4],
      [6.6, -9, 4.6, -6, 6, -3],
      [11.4, 6, 7.4, 4.4, 5.6, 7.6],
      [-6, 10.4, -3.4, 7.4],
    ]
    for (const ln of lines) {
      if (!cool) stroke(c, ln, 1.9, '#ff6a2a', false)
      stroke(c, ln, cool ? 0.6 : 0.8, crack, false)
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
    const cr = (x: number, h: number, w: number, a: number) => poly(c, [x - w, -9.6, x + Math.sin(a) * h * 0.25, -9.6 - h, x + w, -9.6], '#d4f0fc', '#8cc8e8')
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
    dab(c, -6, -7, 2.6, 1.4, '#ffffff')
    c.restore()
    if (roll) return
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
    const flap = air ? Math.sin(t * 16) * 6 : 0
    const out = beat(mood)
    poly(c, [-9, -9, -17, -13 - flap, -13, -7], '#8e98a8', '#5e6878')
    ell(c, 0, -9, 10.5, 7.5, '#f6f4ee', '#c8ccd4')
    poly(c, [-3, -11, -12, -17 - flap * 1.2, -1, -6], '#a8b2c0', '#6e7888')
    ell(c, 7, -14.6, 5.8, 5.4, '#f6f4ee', '#c8ccd4')
    // maske: kara bant, ensede uçuşan düğüm
    const fl = Math.sin(t * 9) * 0.9
    stroke(c, [1.8, -16.4, -2, -19 + fl], 1.2, INK, false)
    stroke(c, [1.8, -15.8, -2.4, -14.8 - fl], 1.2, INK, false)
    stroke(c, [3, -16.2, 11, -16.2], 4, INK, false)
    if (out) simit(c, 16, -3.4, 2.8)
    else simit(c, 15.8, -9.4, 3)
    // gaga: saldırırken ve yorulunca açılır
    const open = out || mood === 'angry' ? 1 : 0
    fine(() => {
      poly(c, [11.6, -13.8, 16.2, -13 + open * 2, 11.6, -11.6 + open], '#d8942a')
      if (mood === 'dizzy') stroke(c, [12.8, -12.2, 14.2, -9.2 + Math.sin(t * 11) * 0.5], 1.3, TONGUE)
    })
    poly(c, [11.4, -16.4, 18.2, -14.2, 11.4, -13], '#f2b23a', '#c07e1c')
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
    // fıstık serpintisi
    for (const [x, y] of [[-6, -8], [-1.6, -10.4], [3.4, -9.6], [-8.6, -3.6], [7.4, -6.4]]) dab(c, x, y, 0.9, 0.6, '#7ab04a')
    // kurdele
    fine(() => {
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
    c.strokeStyle = '#1e4e22'
    c.lineWidth = 1.5
    for (const sx of [-8, -3.4, 1.4, 6.4]) {
      c.beginPath()
      c.moveTo(sx, -12)
      c.bezierCurveTo(sx - 2.4, -5, sx + 2.4, 5, sx, 12)
      c.stroke()
    }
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
    ell(c, 0, 0, 11.8, 11.8, '#c8302a', '#8e1c1a')
    ell(c, 0, 0, 9, 9, '#f2e2c0', '#d4c098')
    // gergi ipleri
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      stroke(c, [Math.cos(a) * 9, Math.sin(a) * 9, Math.cos(a + 0.39) * 11.4, Math.sin(a + 0.39) * 11.4], 0.6, '#f2c14e', false)
    }
    // zeytinyağı parıltısı
    stroke(c, [-6.4, -3.6, -4.4, -6.4], 1.1, '#ffffff', false)
    dab(c, -6.9, -1.4, 0.6, 0.6, '#ffffff')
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
    // tokmak: yorulunca yere düşer
    if (beat(mood)) {
      stroke(c, [11, -1.4, 17, -1.8], 1.1, '#8a5a34')
      ell(c, 18, -1.9, 1.9, 1.9, '#6a3a24')
    } else {
      const sw = b.state === 'warn' ? Math.sin(t * 22) * 2.4 : 0
      stroke(c, [10, -11, 14.6, -18 + sw], 1.1, '#8a5a34')
      ell(c, 15.2, -19.4 + sw, 2.2, 2.2, '#6a3a24')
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
    // defne çelengi
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.1 + i * 0.133)
      ell(c, Math.cos(a) * 10.4, -19 + Math.sin(a) * 6.6, 2.4, 1.1, i % 2 ? '#4e8a3a' : '#6aa84a', undefined, a + 1.2)
    }
    eye(c, -4.4, -16, 2.8, mood, t)
    eye(c, 4.4, -16, 2.8, mood, t)
    // oyma burun, yanak çatlağı
    stroke(c, [0, -14, -0.8, -11.4, 0.8, -11.2], 0.6, '#8a7a5e', false)
    stroke(c, [7, -12, 8.4, -9.4, 7.4, -7], 0.6, '#8a7a5e', false)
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
    // çatlak ve yosun
    stroke(c, [8.6, -27.6, 7.4, -25.4, 8.6, -23.6], 0.5, '#8a6a44', false)
    dab(c, -8.6, -21.4, 1.6, 0.8, '#7a9a4a')
    dab(c, 4.4, -2.8, 1.5, 0.7, '#7a9a4a')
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
    ell(c, 11.6 + w, -22.6, 5.6, 4.2, '#44b4c4', '#2a7a8a')
    dab(c, 15.6 + w, -23.6, 0.45, 0.45, INK)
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
      dab(c, x + w * 0.8, -2.6, 0.6, 0.6, '#ffd8ec')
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
    for (const [x, y] of [[-7.4, -13.6], [-8, -9.6]]) dab(c, x, y, 1.1, 1.1, 'rgba(255,220,240,0.5)')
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
    ell(c, 0.5, -8, 8.6, 6.6, '#8e8a92', '#625e68')
    dab(c, 2.4, -5.4, 4, 2.6, '#c8c4cc')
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
    for (const dy of [-1, 0.2, 1.4]) stroke(c, [12, -10.6 + dy * 0.3, 16, -11 + dy * 1.3], 0.35, INK, false)
    ell(c, 12.4, -11, 1.3, 1.1, '#e8788a')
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
    // baş: geniş, yassı; çatal dil saldırıda ve işarette
    if (mad(mood)) {
      const fl = Math.sin(t * 30) * 0.6
      stroke(c, [hx + 4.6, hy + 1.2, hx + 8, hy + 1.6 + fl, hx + 9.6, hy + 0.6 + fl], 0.55, '#e23a4a', false)
      stroke(c, [hx + 8, hy + 1.6 + fl, hx + 9.6, hy + 2.8 + fl], 0.55, '#e23a4a', false)
    }
    ell(c, hx, hy, 5.6, 4, '#62b84a', '#3a7a2a')
    dab(c, hx - 1.4, hy - 2.2, 2.2, 0.8, '#9ade7a')
    dab(c, hx + 3.2, hy + 1.6, 1.4, 0.8, BLUSH)
    eye(c, hx + 0.8, hy - 1.4, 1.9, mood, t)
    mouth(c, hx + 3.2, hy + 1.6, 1.3, mood, t)
    if (mood === 'dizzy') stroke(c, [hx + 4, hy + 2.2, hx + 5.4, hy + 5.2], 1, TONGUE, false)
    aura(c, mood, t, hx - 4, hy - 4, hx + 6.6, hy - 1)
    // hasır sepet: ağzı geniş, örgü çizgileri; içinde üzüm ve portakal
    fine(() => {
      for (let i = 0; i < 5; i++) ell(c, -6.4 + i * 1.5, -9.4 + (i % 2) * 1.2, 1.3, 1.3, '#7a3a8a', '#4e2060')
      ell(c, 5.6, -9.2, 2.4, 2.4, '#f29a2a', '#b8641a')
      stroke(c, [5.8, -11.6, 6.6, -12.8], 0.5, '#4e8a2a', false)
    })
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
    // sap: kalın tahta, halkalı
    blob(c, () => c.roundRect(-3, -19, 6, 17, 1.4), '#a8743e', shade('#6e4622'))
    for (const y of [-14, -8]) stroke(c, [-3, y, 3, y], 0.6, '#6e4622', false)
    stroke(c, [-2, -18, -2, -4], 0.4, '#d0a068', false)
    // başlık: iri çelik blok, perçinli
    blob(c, () => c.roundRect(-13, -29 + squash, 26, 13 - squash, 2), STEEL, shade(STEEL_SH))
    blob(c, () => c.roundRect(-14.4, -27.6 + squash, 3.4, 10.2 - squash, 1), STEEL_SH)
    blob(c, () => c.roundRect(11, -27.6 + squash, 3.4, 10.2 - squash, 1), STEEL_SH)
    stroke(c, [-11.6, -28 + squash, 11.6, -28 + squash], 0.6, cold ? '#d4dae4' : '#e8c8b8', false)
    for (const x of [-10, 10]) for (const y of [-26.4, -19]) dab(c, x, y + squash * 0.5, 0.6, 0.6, '#d8dee8')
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
    ell(c, 0, 0, 11.6, 11, '#f6a23c', '#d0742a')
    stroke(c, [-1, -10.4, -3.4, -6, -3.6, -1], 0.9, '#d0742a', false)
    dab(c, -6.4, 3.4, 3.4, 2.4, 'rgba(240,90,60,0.45)')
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
    stroke(c, [0.6, -21, -0.6, -18.4], 0.7, '#d09a62', false)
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
    dab(c, nx + 0.2, ny + 0.5, 0.8, 0.8, INK)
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
    for (const [x, y] of [[-5, 1], [-1.6, 2.4], [-4, 4], [1.6, 0.6]]) {
      c.beginPath()
      c.arc(x, y, 1.5, 0.3, Math.PI - 0.3)
      c.stroke()
    }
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
    stroke(c, [hx - 4.2, hy - 1.8, hx - 0.6, hy - 3.4, hx + 3, hy - 2.8], 1.3, '#f4ead8')
    ell(c, hx - 0.8, hy - 7.6, 1.7, 1.7, '#f8fcff', '#c8ccd2')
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
    if (!limp) dab(c, -4.6, -9, 2.2, 0.8, 'rgba(255,250,220,0.6)')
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
}

/** Yerden çıkan boss'un işareti: kabaran toprak, sıçrayan çakıllar. */
function mound(c: Ctx, t: number, strong: boolean) {
  const sh = strong ? Math.sin(t * 40) * 0.8 : 0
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
  for (const [col, lw] of [[INK, 2], ['#ffe9a0', 1.1]] as const) {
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
    for (const [col, lw] of [[INK, 1.7], [CREAM, 0.8]] as const) {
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
 * Boss'u ekran pikselinde çizer. (x, y): gövde kutusunun taban ortası, sc: bir dünya pikseli kaç ekran pikseli.
 */
export function drawBoss(c: Ctx, city: CityKey, b: Boss, x: number, y: number, sc: number, t: number): void {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineJoin = 'round'
  setInkWidth(BODY_INK)
  const wasSoft = setSoft(true)
  try {
    paintBoss(c, city, b, t)
  } finally {
    setSoft(wasSoft)
    setInkWidth(3.2)
    c.restore()
  }
}

const MOODS: Record<Boss['state'], Mood> = { sleep: 'sleep', intro: 'calm', move: 'calm', warn: 'warn', attack: 'angry', tired: 'dizzy', hurt: 'hurt', down: 'down' }

function paintBoss(c: Ctx, city: CityKey, b: Boss, t: number) {
  if (b.hidden) {
    if (b.state === 'warn') mound(c, t, true)
    return
  }
  const mood = MOODS[b.state]
  // dalış işareti: yere düşecek gölge
  if (b.move === 'dive' && (b.state === 'warn' || b.state === 'attack' || b.state === 'move')) {
    const hgt = b.floor - b.h - b.y
    c.fillStyle = `rgba(20,10,30,${b.state === 'warn' ? 0.45 + 0.2 * Math.sin(t * 30) : 0.25})`
    c.beginPath()
    c.ellipse(0, hgt, b.w * 0.55, 2.4, 0, 0, Math.PI * 2)
    c.fill()
  }
  if (b.move === 'burrow' && b.state !== 'sleep' && b.state !== 'intro') mound(c, t, false)
  c.save()
  let sxk = 1
  let syk = 1
  let hit = -1
  if (b.state === 'warn') c.translate(Math.sin(t * 46) * 0.7, 0)
  if (b.state === 'tired') {
    // soluk soluğa: çöker, yalpalar
    sxk = 1.08
    syk = 0.9 + Math.sin(t * 11) * 0.025
    c.rotate(Math.sin(t * 3.2) * 0.05)
  }
  if (b.state === 'hurt') {
    // ez, sonra yaylan: önce yassılır, geri gelirken boyu uzar
    hit = 1 - Math.min(1, Math.max(0, b.timer / 0.9))
    const k = hit < 0.25 ? Math.sin((hit / 0.25) * (Math.PI / 2)) : Math.cos(((hit - 0.25) / 0.75) * Math.PI * 2.5) * (1 - hit)
    sxk = 1 + 0.3 * k
    syk = 1 - 0.34 * k
    if (Math.floor(t * 20) % 2) c.globalAlpha = 0.6
  }
  if (b.state === 'intro') syk = 1 + Math.abs(Math.sin(t * 9)) * 0.08
  let bye = 0
  if (b.state === 'down') {
    // veda: sersemleyip küçülerek kaybolur
    bye = Math.min(1, b.timer / 1.4)
    c.globalAlpha = 1 - bye * bye
    c.rotate(bye * 1.2 * b.dir)
    sxk = syk = 1 - bye * 0.5
    c.translate(0, -bye * 14)
  }
  c.scale(sxk * b.dir, syk)
  // gövde kutusundan biraz büyük çizilir: heybetli dursun
  c.scale(1.12, 1.12)
  if (c.globalAlpha > 0.01) PAINT[city](c, b, mood, t)
  c.restore()
  const top = -b.h * 1.12
  if (b.state === 'tired') stars(c, top - 7, t)
  if (hit >= 0) thump(c, top * syk - 3, hit)
  if (b.state === 'down') {
    c.globalAlpha = Math.max(0, 1 - bye * bye * bye)
    whiteFlag(c, -b.dir * b.w * 0.3, top * 0.7 - bye * 8, t, Math.min(1, b.timer / 0.18))
    c.globalAlpha = 1
  }
  if (b.state === 'sleep') zzz(c, b.dir * 6, top - 3, t)
}
