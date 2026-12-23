/**
 * Danslar: önden (bize dönük) oynanan, vuruşa bağlı döngüler. Yan görünüşün pozu (`Pose.arms`, `Pose.legs`) öne-arkaya savrulur;
 * dans ise yana çalışır: kalça kayar, göğüs ters yana yatar, eller iki yanda gezer. Bu yüzden dansın eklemleri `Pose.front`
 * içinde ekran düzleminde verilir ve `drawHero` onları gövde bize döndükçe (`yaw`) alır.
 *
 * Her dans yalnız hedef söyler (kalça, ayaklar, eller); dirsek ve diz ters kinematikle bulunur. Basan ayak yerinde kalır, kalça
 * bacağın yettiği kadar alçalır: ayak kaymaz, zemine gömülmez. Hepsi saate bağlıdır, kare hızından bağımsızdır, rastgelelik yok.
 */
import type { FrontPose, Pose } from './heroDraw'

/** dakikada vuruş: bütün danslar aynı tempoda, döngüleri tam sayıda vuruş (yan yana iki yolcu eş zamanlı oynar) */
const BPM = 116
/** döngü boyu (vuruş): her dans bunun bir bölenine kapanır */
const LOOP = 16
export const DANCE_LOOP = (LOOP * 60) / BPM

export const DANCE_IDS = ['ters', 'dalga', 'disko', 'omuz', 'zipzip', 'kasik', 'tavuk', 'robot', 'kayan'] as const
export type DanceId = (typeof DANCE_IDS)[number]
export const isDance = (id: string | undefined): id is DanceId => !!id && (DANCE_IDS as readonly string[]).includes(id)

/** dansı durağan karede tanıtan an (sn) */
const MOMENT: Record<DanceId, number> = { ters: 0.5, dalga: 2.5, disko: 4.6, omuz: 1.5, zipzip: 0.8, kasik: 1, tavuk: 3.5, robot: 3.6, kayan: 0.5 }
export const danceMoment = (id: DanceId) => (MOMENT[id] * 60) / BPM

const PI = Math.PI
const UPPER = 16
const FORE = 14
const THIGH = 21
const SHIN = 18.5
/** kalçadan yere ve bileğin yerden yüksekliği (heroDraw HIP_Y, groundBob) */
const HIP = 44
const ANKLE = 4.5
/** omuz ve kalça eklemlerinin ortadan uzaklığı; omzun kalçadan yüksekliği */
const SHOULDER_X = 10.3
const SHOULDER_Y = 19.6
const HIP_X = 4.7

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const ease = (u: number) => u * u * (3 - 2 * u)
const lerp = (a: number, b: number, u: number) => a + (b - a) * u
/** vuruşta sertçe varıp kısa bekleyen salınım (-1..1): sinüsün tepesi genişler, geçiş hızlanır */
const hit = (x: number, k = 1.9) => Math.tanh(k * Math.sin(x)) / Math.tanh(k)
/** `n` basamaklı tur: her vuruşta bir sonraki değere kısa sürede geçer */
const step = (b: number, xs: readonly number[], travel = 0.5) => {
  const n = xs.length
  const i = ((Math.floor(b) % n) + n) % n
  return lerp(xs[(i + n - 1) % n], xs[i], ease(clamp01((b - Math.floor(b)) / travel)))
}

/** dansın hedefleri: x sağa +, y yerden yukarı +; [0] izleyenin sağındaki, [1] solundaki uzuv */
interface Move {
  /** kalçanın yana kayması ve çökmesi (+ aşağı) */
  hip: number
  dip: number
  /** göğsün kalçadan yatması (radyan, + sağa) ve başın ekrana göre yatması */
  roll: number
  head: number
  hand: [[number, number], [number, number]]
  /** dirseğin dışa açılması 0..1 (kalanı bize doğru kısalır); `wave` açıkken işaretli: dirsek çizginin üstüne ya da altına geçer */
  elbow: [number, number]
  wave: boolean
  foot: [[number, number], [number, number]]
  /** iki ayağın birlikte yerden kesilmesi */
  air: number
  under: [boolean, boolean]
  palm: number
}
const move: Move = { hip: 0, dip: 0, roll: 0, head: 0, hand: [[0, 0], [0, 0]], elbow: [0, 0], wave: false, foot: [[0, 0], [0, 0]], air: 0, under: [false, false], palm: 0 }

export const newFront = (): FrontPose => ({ w: 0, hipX: 0, hipY: 0, roll: 0, head: 0, arms: [[0, 0, 0, 0], [0, 0, 0, 0]], legs: [[0, 0, 0, 0], [0, 0, 0, 0]], under: [false, false] })

/** iki kemik: kökten (dx, dy) ucuna; `bend` orta boğumun yanı ve ne kadarının ekranda göründüğü */
function bones(out: [number, number, number, number], dx: number, dy: number, l1: number, l2: number, bend: number) {
  const d0 = Math.hypot(dx, dy) || 1
  const d = Math.min(l1 + l2 - 0.4, Math.max(Math.abs(l1 - l2) + 0.6, d0))
  const ux = dx / d0
  const uy = dy / d0
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend
  out[0] = ux * a - uy * h
  out[1] = uy * a + ux * h
  out[2] = ux * d
  out[3] = uy * d
}

/**
 * Eli omuzdan açı ve uzaklıkla koyar: `a` 0 sarkık, PI/2 yana, PI tepede (eksi: gövdenin önünden karşıya). El omuza `ARM_MIN`den
 * çok yaklaşmaz: dirsek dik açıdan fazla katlanıp kolu halkaya çevirmez. Kalça, çökme ve yatma yazıldıktan sonra çağrılır.
 */
const ARM_MIN = 19.5
function arm(m: Move, i: 0 | 1, a: number, r: number, elbow: number) {
  const sd = i ? -1 : 1
  const d = Math.max(ARM_MIN, r)
  const x = sd * (SHOULDER_X + Math.sin(a) * d)
  const y = SHOULDER_Y - Math.cos(a) * d
  m.hand[i][0] = m.hip + x * Math.cos(m.roll) + y * Math.sin(m.roll)
  m.hand[i][1] = HIP - m.dip + y * Math.cos(m.roll) - x * Math.sin(m.roll)
  m.elbow[i] = elbow
}

/** dansın `b` vuruşundaki hedefleri */
function choreo(m: Move, id: DanceId, b: number) {
  m.hip = m.dip = m.roll = m.head = m.air = m.palm = 0
  m.wave = m.under[0] = m.under[1] = false
  m.elbow[0] = m.elbow[1] = 0.5
  m.foot[0][0] = 7.5
  m.foot[1][0] = -7.5
  m.foot[0][1] = m.foot[1][1] = 0
  const [h0, h1] = m.hand
  const bounce = Math.abs(Math.sin(PI * b))
  switch (id) {
    case 'ters': {
      // kollar düz, ikisi birlikte bir yana; kalça tam ters yana. Karşıya geçen kol bir önden bir belin ardından geçer
      const s = hit(PI * b)
      m.hip = -7 * s
      m.dip = 1.2 + 1.4 * (1 - s * s)
      m.roll = 0.25 * s
      m.head = -0.06 * s
      const lift = 9 * s * s
      h0[0] = 7 + 21 * s
      h1[0] = -7 + 21 * s
      h0[1] = 37 + lift
      h1[1] = 37 + lift
      m.elbow[0] = m.elbow[1] = 0.12
      // kolun sırası ancak kendi yanında, gövdeden açıktayken değişir
      m.under[0] = Math.floor((b - 0.5) / 2) % 2 === 0
      m.under[1] = Math.floor((b - 1.5) / 2) % 2 !== 0
      break
    }
    case 'dalga': {
      // dalga bir elden öbürüne akar: bilek, dirsek, omuz, göğüs sırayla yükselir; kalça dalgayı alttan izler
      const u = (b / 4) * PI * 2
      const wv = (k: number) => Math.sin(u - k)
      m.hip = 3.4 * wv(2.4)
      m.dip = 2 + 1.6 * (0.5 + 0.5 * Math.cos(u * 2))
      m.roll = 0.13 * wv(1.6)
      m.head = 0.1 * wv(2)
      h1[0] = -36
      h1[1] = 64 + 11 * wv(0)
      h0[0] = 36
      h0[1] = 64 + 11 * wv(3.4)
      m.wave = true
      m.elbow[1] = -0.75 * wv(0.8)
      m.elbow[0] = 0.75 * wv(2.6)
      m.palm = 0.8
      break
    }
    case 'disko': {
      // parmak çapraz yukarı, sonra karşı kalçaya; öbür el belde, diz vuruşu sayar. Dört vuruşta bir yan değişir
      const side = Math.floor(b / 8) % 2 ? -1 : 1
      const change = b % 8 < 0.5 ? ease((b % 8) / 0.5) : 1
      const up = step(b, [1, 0], 0.62)
      const i: 0 | 1 = side > 0 ? 0 : 1
      m.hip = side * lerp(-3.8, lerp(3.8, -4.4, up), change)
      m.dip = 1 + 2 * (1 - bounce)
      m.roll = side * lerp(0.12, lerp(-0.12, 0.17, up), change)
      m.head = side * lerp(0.08, lerp(-0.08, 0.12, up), change)
      // işaret eden kol yandan dolanıp kalkar; öbürü belde. Yan değişirken eski kol bele döner, yenisi belden kalkar
      arm(m, i, lerp(0.2, lerp(-0.62, 2.5, up), change), lerp(20, lerp(25, 29, up), change), lerp(0.85, 0.4, change))
      arm(m, i ? 0 : 1, lerp(-0.62, 0.2, change), lerp(25, 20, change), lerp(0.4, 0.85, change))
      m.foot[i][1] = 3.6 * Math.max(0, up - 0.35) * bounce
      m.foot[0][0] = 8.5
      m.foot[1][0] = -8.5
      break
    }
    case 'omuz': {
      // iki yana adım, çift omuz silkme: eller önde gevşek, göğüs her yarım vuruşta sekip oturur
      const s = hit((PI * b) / 2, 1.5)
      const pop = Math.pow(Math.abs(Math.sin(PI * b)), 1.6)
      m.hip = 5 * s
      m.dip = 4.4 - 3.4 * pop
      m.roll = -0.1 * s + 0.05 * Math.sin(PI * 2 * b)
      m.head = 0.12 * s
      arm(m, 0, 0.34 + 0.3 * pop + 0.12 * s, 23 - 2.5 * pop, 0.55 + 0.35 * pop)
      arm(m, 1, 0.34 + 0.3 * pop - 0.12 * s, 23 - 2.5 * pop, 0.55 + 0.35 * pop)
      m.foot[0][0] = 9.5
      m.foot[1][0] = -9.5
      m.foot[0][1] = 3.4 * Math.max(0, -s - 0.3) * pop
      m.foot[1][1] = 3.4 * Math.max(0, s - 0.3) * pop
      break
    }
    case 'zipzip': {
      // makas zıplama: ayaklar açılıp kapanır, eller başın üstünde buluşur; iniş dizde yumuşar
      const open = 0.5 - 0.5 * Math.cos(PI * b)
      const o = ease(open)
      const hop = Math.abs(Math.sin(PI * b))
      m.air = 6.5 * hop
      m.dip = 3.6 * Math.pow(1 - hop, 2)
      m.head = 0.06 * Math.sin((PI * b) / 2)
      const a = lerp(0.35, 2.85, o)
      const r = 28.5
      h0[0] = SHOULDER_X + Math.sin(a) * r
      h1[0] = -h0[0]
      h0[1] = h1[1] = HIP + SHOULDER_Y - Math.cos(a) * r - m.dip
      m.elbow[0] = m.elbow[1] = 0.35
      m.foot[0][0] = lerp(4.6, 15, o)
      m.foot[1][0] = -m.foot[0][0]
      m.palm = 0.7 * o
      break
    }
    case 'kasik': {
      // kaşık havası: eller sırayla havada ve göğüste şıklatır, kalça kıvrılır, ayak ucu yana vurur
      const s = hit((PI * b) / 2, 1.4)
      const click = Math.pow(Math.abs(Math.sin(PI * 2 * b)), 3)
      m.hip = -4.6 * s
      m.dip = 1.4 + 2.2 * (1 - bounce)
      m.roll = 0.13 * s
      m.head = 0.13 * s
      const u = 0.5 + 0.5 * s
      arm(m, 0, lerp(0.95, 2.72, u) + 0.07 * click, 24.5 - 1.5 * click, 0.75)
      arm(m, 1, lerp(2.72, 0.95, u) + 0.07 * click, 24.5 - 1.5 * click, 0.75)
      m.foot[0][0] = 7 + 5 * Math.max(0, s)
      m.foot[1][0] = -7 + 5 * Math.min(0, s)
      m.foot[0][1] = 2.6 * Math.max(0, s) * bounce
      m.foot[1][1] = 2.6 * Math.max(0, -s) * bounce
      break
    }
    case 'tavuk': {
      // eller koltuk altında, dirsekler kanat; dizler açılıp kapanır, çömelip kalkar
      const flap = 0.5 - 0.5 * Math.cos(PI * 2 * b)
      const low = 0.5 - 0.5 * Math.cos((PI * b) / 4)
      m.hip = 2.6 * hit(PI * b)
      m.dip = 3 + 7 * low + 1.6 * (1 - bounce)
      m.roll = -0.07 * hit(PI * b)
      m.head = 0.1 * hit(PI * b)
      for (const i of [0, 1] as const) {
        const sd = i ? -1 : 1
        arm(m, i, lerp(0.02, 0.5, flap), 19.5, lerp(0.5, 1, flap))
        m.foot[i][0] = sd * 11
      }
      break
    }
    case 'robot': {
      // vuruşta kilitlenen köşeler: dirsekler dik, ön kollar sırayla iner kalkar; gövde menteşe gibi döner
      const tr = 0.26
      const a = step(b, [1, 1, 0, 0], tr)
      const c = step(b, [0, 1, 1, 0], tr)
      const tick = Math.exp(-9 * (b - Math.floor(b))) * Math.cos((b - Math.floor(b)) * 26)
      m.hip = step(b, [-3, -3, 3, 3], tr)
      m.dip = 1.6 + step(b, [0, 1.6], tr)
      m.roll = step(b, [0.08, -0.08, -0.08, 0.08], tr) + 0.012 * tick
      m.head = step(b, [0.13, 0, -0.13, 0], tr) + 0.02 * tick
      arm(m, 0, lerp(0.78, 2.12, a) + 0.03 * tick, 21, 1)
      arm(m, 1, lerp(0.78, 2.12, c) - 0.03 * tick, 21, 1)
      m.palm = 0.6
      break
    }
    case 'kayan': {
      // yerinde kayan adım: bir ayak yana kayarken öbür diz kalkar, kollar karşıt çalışır
      const s = hit(PI * b, 1.3)
      const r = Math.max(0, s)
      const l = Math.max(0, -s)
      m.hip = -3.4 * s
      m.dip = 2.4 - 1.4 * bounce
      m.roll = 0.1 * s
      m.head = -0.06 * s
      m.foot[0][0] = 6 + 5 * l
      m.foot[1][0] = -6 - 5 * r
      m.foot[0][1] = 13 * r
      m.foot[1][1] = 13 * l
      // koşar gibi: kalkan dizin karşısındaki yumruk göğüs hizasına çıkar, öbürü kalçanın yanına iner
      arm(m, 0, lerp(0.42, 1.95, ease(l)), 21, 0.8)
      arm(m, 1, lerp(0.42, 1.95, ease(r)), 21, 0.8)
      break
    }
  }
}

/**
 * Dansı poza yazar. `t` dansın başından geçen süre (sn), `k` 0..1 girişi ve çıkışı (duruşla karışır), `f` çağıranın tamponu.
 * Yan görünüşün eklemleri yerinde kalır: gövde bize dönmeden dans okunmaz, çağıran `yaw`ı 1'e götürür.
 */
export function danceInto(out: Pose, f: FrontPose, id: DanceId, t: number, k = 1): Pose {
  const m = move
  const b = (((t % DANCE_LOOP) + DANCE_LOOP) % DANCE_LOOP) * (BPM / 60)
  choreo(m, id, b)
  // basan ayağa bacak yetsin: kalça gerektiği kadar iner
  let dip = m.dip
  for (let i = 0; i < 2; i++) {
    const dx = m.foot[i][0] - m.hip - (i ? -HIP_X : HIP_X)
    const v = Math.sqrt(Math.max(1, (THIGH + SHIN - 0.5) ** 2 - dx * dx))
    dip = Math.max(dip, HIP - ANKLE - m.foot[i][1] - v)
  }
  f.w = k
  f.hipX = m.hip
  f.hipY = dip - m.air
  f.roll = m.roll
  f.head = m.head
  const cos = Math.cos(m.roll)
  const sin = Math.sin(m.roll)
  for (const i of [0, 1] as const) {
    const sd = i ? -1 : 1
    // el: dünyadan yatık göğsün çerçevesine
    const wx = m.hand[i][0] - m.hip
    const wy = HIP - dip - m.hand[i][1]
    const ax = wx * cos + wy * sin - sd * SHOULDER_X
    const ay = wy * cos - wx * sin + SHOULDER_Y
    // el aşağıdayken dirsek dışa ve yukarı, el havadayken dışa ve aşağı bakar: kol yüzün önünden geçmez
    const side = m.wave ? 1 : -sd * Math.tanh((2.6 * ay) / (Math.hypot(ax, ay) || 1))
    bones(f.arms[i], ax, ay, UPPER, FORE, m.elbow[i] * side)
    // diz bize doğru bükülür, az dışa bakar; kalkan ve çömelen bacakta daha çok açılır
    const splay = id === 'tavuk' ? 0.85 : 0.2 + 0.03 * m.foot[i][1]
    bones(f.legs[i], m.foot[i][0] - m.hip - sd * HIP_X, HIP - dip - ANKLE - m.foot[i][1], THIGH, SHIN, -sd * splay)
    f.under[i] = m.under[i]
  }
  out.front = f
  out.ground = true
  out.hands = undefined
  out.play = 0
  out.palm = lerp(out.palm ?? 0, m.palm, k)
  out.gaze = 0
  if (k > 0.5) {
    out.mood = 'happy'
    out.mouth = undefined
  }
  // saç ve atkı kalçanın ve zıplayışın ardından gelir
  const beat = PI * b
  out.hair = (out.hair ?? 0) + (0.12 * Math.abs(Math.sin(beat - 0.6)) + 0.03 * m.air) * k
  out.lift = (out.lift ?? 0) + (0.12 * Math.sin(beat - 0.9) + 0.04 * m.air) * k
  return out
}

/** aynalanmış çizimde (sola bakan yolcu, arkadan görünüş) aynı dansın ekranda aynı kalması için */
export function mirrorFront(out: FrontPose, src: FrontPose): FrontPose {
  out.w = src.w
  out.hipX = -src.hipX
  out.hipY = src.hipY
  out.roll = -src.roll
  out.head = -src.head
  for (const i of [0, 1] as const) {
    for (const j of [0, 1, 2, 3] as const) {
      const s = j % 2 ? 1 : -1
      out.arms[i][j] = s * src.arms[1 - i][j]
      out.legs[i][j] = s * src.legs[1 - i][j]
    }
    out.under[i] = src.under[1 - i]
  }
  return out
}
