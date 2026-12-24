/**
 * Karakterin arkadan tam boy çizimi (yalnız Mağaza döner sahnesi, HeroTurntable). Yan, üç çeyrek ve ön görünüşü `drawHero` (`yaw`) çizer;
 * oyunda sırt hiç görünmediği için arkası burada kurulur: bacak, kol, bot ve ceket oyundaki çizimin iskeleti ve fırçasıdır
 * (`drawRearLimb`, `drawRearTorso`, `drawRearHead`), sırt eşyası yan çizimin aynısı (`drawBackGear`) ve sırtın ortasında
 * durur. Poz yan görünüşün pozudur (game/stance.ts). Birim: boy ~100, ayak tabanı ortası (0, 0), y yukarı eksi.
 */
import { NO_KIT, type AccessoryId, type Kit } from './accessories'
import { blob, drawBackGear, drawRearHead, drawRearLimb, drawRearTorso, groundBob, resolveSkin, setFigure, setSoft, stroke, type Look, type Pose } from './heroDraw'

const TAU = Math.PI * 2
const HIP_Y = -44
const GLINT = 'rgba(255,238,210,0.4)'
const CONTACT = 'rgba(30,16,44,0.13)'
const CAPE = '#4656b0'
const CAPE_S = '#2e3a80'
/** yan çizimde ince duran sırt eşyaları: arkadan bakınca genişler */
const WIDE_BACK: ReadonlySet<AccessoryId> = new Set(['sirtcanta', 'kamp', 'ayi', 'heybe', 'sepet', 'jet', 'okluk'])
/** yan çizimde sırtın gerisinde duran tek parça eşyalar: ortaları sırtın ortasına gelsin diye kayma */
const REACH: Partial<Record<AccessoryId, number>> = { hediye: 20.5, kizak: 17, camsirt: 18, narcanta: 20, termos: 19, bavul: 20, ucurtma: 20 }
/** iki yanda simetrik duran eşyalar: yan çizim aynalanarak ikilenir */
const PAIRED: ReadonlySet<AccessoryId> = new Set(['kanat'])

function fine(c: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx, cy, x1, y1)
  c.strokeStyle = color
  c.lineWidth = w
  c.lineCap = 'round'
  c.stroke()
}

type Skin = ReturnType<typeof resolveSkin>

/** önlüğün bel bağı: sırtta fiyonk, iki ucu sarkar */
function apronBow(c: CanvasRenderingContext2D, x: number, y: number) {
  stroke(c, [x - 9.6, y - 3.4, x + 9.6, y - 3.4], 1.2, '#e8e2d6')
  blob(c, () => c.ellipse(x - 2.4, y - 3.6, 2.4, 1.4, 0.3, 0, TAU), '#f6f2ea')
  blob(c, () => c.ellipse(x + 2.4, y - 3.6, 2.4, 1.4, -0.3, 0, TAU), '#f6f2ea')
  stroke(c, [x - 0.6, y - 3, x - 2.4, y + 4], 1, '#e8e2d6')
  stroke(c, [x + 0.6, y - 3, x + 2.2, y + 4.4], 1, '#e8e2d6')
}

/** atkı arkadan: boynu saran sargı ve ensedeki düğümden inen iki uç; koşarken yana savrulur */
function scarf(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, t: number, flow: number) {
  const f = Math.max(0, Math.min(1, flow))
  const sw = Math.sin(t * 13 + 1.3) * 1.1 * f + Math.sin(t * 2.6 + 1.3) * 0.4 * (1 - f)
  blob(
    c,
    () => {
      c.moveTo(x - 7, y - 28.4)
      c.quadraticCurveTo(x, y - 31.4, x + 7, y - 28.4)
      c.quadraticCurveTo(x + 9.6, y - 25.4, x + 7.8, y - 22.4)
      c.quadraticCurveTo(x, y - 19.4, x - 7.8, y - 22.4)
      c.quadraticCurveTo(x - 9.6, y - 25.4, x - 7, y - 28.4)
    },
    s.scarf,
    { color: s.scarfS, dx: 0, dy: -2.2, rimless: true },
  )
  fine(c, x - 5.6, y - 27.4, x - 2.6, y - 28.6, x + 1.4, y - 28.8, 1.1, GLINT)
  fine(c, x - 6.8, y - 25.4, x, y - 22.4, x + 6.8, y - 25.4, 0.9, s.scarfS)
  for (const sd of [-1, 1]) {
    const ox = x + sd * 1.2
    const ex = ox + sd * (2.4 + f * 5) + sw
    blob(
      c,
      () => {
        c.moveTo(ox - 1.8, y - 23)
        c.lineTo(ox + 1.8, y - 23)
        c.lineTo(ex + 2.4, y - 10.4 - f * 3 + sd)
        c.lineTo(ex, y - 12.2 - f * 3 + sd)
        c.lineTo(ex - 2.4, y - 10 - f * 3 + sd)
      },
      s.scarf,
      { color: s.scarfS, dx: sd * 1.2, dy: 0 },
    )
    fine(c, ex - 2, y - 13.4 - f * 3 + sd, ex, y - 14 - f * 3 + sd, ex + 2, y - 13.6 - f * 3 + sd, 1, 'rgba(255,243,205,0.65)')
  }
  // düğüm
  blob(c, () => c.ellipse(x, y - 22.6, 2.8, 2.2, 0, 0, TAU), s.scarf, { color: s.scarfS, dx: 0, dy: -0.9 })
}

/** pelerin arkadan: sırtı örter */
function cape(c: CanvasRenderingContext2D, x: number, y: number, t: number, flow: number) {
  const f = Math.max(0, Math.min(1.4, flow))
  const w = 13.5 + f * 2.4
  const wave = Math.sin(t * (f > 0.3 ? 9 : 1.8)) * (0.6 + f * 1.4)
  const hem = y + 26 - f * 4
  const path = () => {
    c.moveTo(x - 9, y - 26)
    c.quadraticCurveTo(x, y - 28.6, x + 9, y - 26)
    c.quadraticCurveTo(x + w, y, x + w + 1 + wave, hem)
    c.quadraticCurveTo(x + w * 0.5, hem + 2 - wave, x, hem)
    c.quadraticCurveTo(x - w * 0.5, hem + 2 + wave, x - w - 1 - wave, hem)
    c.quadraticCurveTo(x - w, y, x - 9, y - 26)
  }
  blob(c, path, CAPE, { color: CAPE_S, dx: -3, dy: -1 })
  // etek ucunda altın sırma ve kıvrımlar
  stroke(c, [x - w - wave, hem - 1.4, x, hem - 1, x + w + wave, hem - 1.4], 1.2, '#e8c050', false)
  fine(c, x - 4, y - 18, x - 5.6 + wave * 0.5, y + 4, x - 6 + wave, hem - 2, 1, CAPE_S)
  fine(c, x + 4, y - 18, x + 5.6 + wave * 0.5, y + 4, x + 6 + wave, hem - 2, 1, CAPE_S)
  stroke(c, [x - 7.4, y - 22, x - 9.4, y - 4], 1.6, 'rgba(190,205,255,0.55)', false)
}

export interface TurnOpts {
  moving?: boolean
  sx?: number
  sy?: number
  scarf?: string
  scarfS?: string
  acc?: Kit
  flow?: number
}

/** Karakteri arkadan çizer (x, y ayak tabanı ortası; size boy). Yan görünüşün pozuyla canlıdır. */
export function drawHeroRear(c: CanvasRenderingContext2D, look: Look, pose: Pose, x: number, y: number, size: number, t: number, opts: TurnOpts = {}) {
  const kit = opts.acc ?? NO_KIT
  const s = resolveSkin(look, kit.look, opts.scarf, opts.scarfS)
  const moving = !!opts.moving
  const flow = opts.flow ?? (moving ? 1 : 0)
  const wasSoft = setSoft(true)
  const wasFigure = setFigure(true)
  c.save()
  c.translate(x, y)
  const k = size / 100
  c.scale(k * (opts.sx ?? 1), k * (opts.sy ?? 1))
  const fr = pose.front
  const fw = fr?.w ?? 0
  const mix = (a: number, b: number) => a + (b - a) * fw
  const bob = mix((pose.bob ?? 0) + (pose.ground ? groundBob(pose) : 0), fr?.hipY ?? 0)
  const [fl, nl] = pose.legs
  // ağırlık ön görünüşle aynı: dizi düz olan bacak yükü taşır, kalça onun üstüne kayar, omuzlar ters yana yatar
  const wt = -Math.max(-1, Math.min(1, (fl[1] - nl[1]) / 30))
  const hipX = mix(-wt * 1.9, -(fr?.hipX ?? 0))
  const hipY = HIP_Y + bob
  const ty = hipY + 1
  const breath = pose.ground && !moving ? Math.sin(t * 2.6 + 0.9) * 0.45 : 0
  const sY = ty - 20.6 + breath
  if (pose.ground) {
    c.fillStyle = CONTACT
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.ellipse(0, -0.4, 16 - i * 3.4, 3 - i * 0.6, 0, 0, TAU)
      c.fill()
    }
  }
  const lift = pose.lift ?? 0
  const sw = moving && pose.ground ? (pose.sway ?? -nl[0] * 0.028) : Math.sin(t * 2.2) * 0.3 + (pose.ground ? 0 : lift * 2)
  const back = kit.back
  /** sırt eşyası: yan çizimin sırt noktası (tx - 9; geniş çantada ortası tx - 13) gövdenin ortasına gelir */
  const gear = (part: 'back' | 'front', mirror: boolean, wide: number) => {
    c.save()
    c.translate(hipX, 0)
    if (mirror) c.scale(-1, 1)
    c.scale(wide, 1)
    // genişleyen çanta yan çizimde sırtın gerisine taşar: ortası sırtın ortasına gelsin
    c.translate((part === 'back' && REACH[back]) || (wide > 1 ? 13 : 9), 0)
    drawBackGear(c, look, kit, part, 0, ty, t, sw, flow, lift)
    c.restore()
  }
  // yakın uzuv izleyenin sağındadır; geriye giden bacak bize yakındır, üstte çizilir
  const leg = (i: 0 | 1) => drawRearLimb(c, s, 'leg', pose, i, !i, hipX + (i ? 5 : -5), hipY)
  const first = nl[0] * 2 - nl[1] > fl[0] * 2 - fl[1] ? 1 : 0
  leg(first)
  leg(first ? 0 : 1)
  c.save()
  c.translate(hipX, hipY)
  c.rotate(mix(-wt * 0.05, -(fr?.roll ?? 0)))
  c.translate(-hipX, -hipY)
  const arms = () => {
    drawRearLimb(c, s, 'arm', pose, 0, true, hipX - 11.7, sY)
    drawRearLimb(c, s, 'arm', pose, 1, false, hipX + 11.7, sY)
  }
  /** göğüste bağlı kollar ve çenedeki el gövdenin öbür yüzünde kalır */
  const hidden = pose.hands === 'cross' || pose.hands === 'chin'
  if (hidden) arms()
  drawRearTorso(c, s, hipX, ty + breath * 0.3)
  if (s.prop === 'apron') apronBow(c, hipX, ty)
  // askı sırtı çaprazlar (aynalı), eşya sırtın ortasında; pelerin sırtı örter
  if (back !== 'pelerin' && back !== 'yok') gear('front', true, 1)
  if (!hidden) arms()
  if (!s.bare) scarf(c, s, hipX, ty + breath, t, flow)
  if (back === 'pelerin') cape(c, hipX, ty + breath, t, flow)
  else if (back !== 'yok' || s.role) {
    gear('back', false, WIDE_BACK.has(back) ? 1.6 : 1)
    if (PAIRED.has(back)) gear('back', true, 1)
    if (back === 'yok' && (s.role === 'satchel' || s.role === 'courier' || s.role === 'pan' || s.role === 'paint')) gear('front', true, 1)
  }
  drawRearHead(c, look, kit, hipX, ty - 28 + breath, mix(wt * 0.07, (fr?.roll ?? 0) - (fr?.head ?? 0)), t, moving, pose.hair ?? 0, lift, opts)
  c.restore()
  c.restore()
  setSoft(wasSoft)
  setFigure(wasFigure)
}
