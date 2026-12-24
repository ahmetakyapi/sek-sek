/**
 * Danslar: önden (bize dönük) oynanan, vuruşa bağlı döngüler. Yan görünüşün pozu (`Pose.arms`, `Pose.legs`) öne-arkaya savrulur;
 * dans ise yana çalışır: kalça kayar, göğüs ters yana yatar, eller iki yanda gezer. Bu yüzden dansın eklemleri `Pose.front`
 * içinde ekran düzleminde verilir ve `drawHero` onları gövde bize döndükçe (`yaw`) alır.
 *
 * Yerinde kayan adım yandan okunur: dans gövdeyi yan çevirir (`danceYaw`) ve eklemlerini yan pozun açılarına yazar.
 *
 * Her dans yalnız hedef söyler (kalça, ayaklar, eller); dirsek ve diz ters kinematikle bulunur. Basan ayak yerinde kalır, kalça
 * bacağın yettiği kadar alçalır: ayak kaymaz, zemine gömülmez. Hepsi saate bağlıdır, kare hızından bağımsızdır, rastgelelik yok.
 */
import type { FrontPose, Pose } from './heroDraw'
import { spineShift } from './yawWarp'

/** dakikada vuruş: bütün danslar aynı tempoda, döngüleri tam sayıda vuruş (yan yana iki yolcu eş zamanlı oynar) */
export const BPM = 116
/** döngü boyu (vuruş): her dans bunun bir bölenine kapanır */
const LOOP = 16
export const DANCE_LOOP = (LOOP * 60) / BPM

export const DANCE_IDS = ['ters', 'dalga', 'disko', 'zeybek', 'kosan', 'omuz', 'halay', 'degirmen', 'zipzip', 'kasik', 'tavuk', 'robot', 'kayan', 'kement', 'kavak', 'seksek'] as const
export type DanceId = (typeof DANCE_IDS)[number]
export const isDance = (id: string | undefined): id is DanceId => !!id && (DANCE_IDS as readonly string[]).includes(id)

/** dansı durağan karede tanıtan an (sn) */
const MOMENT: Record<DanceId, number> = { ters: 0.5, dalga: 2.5, disko: 4.6, zeybek: 2, kosan: 0.5, omuz: 1, halay: 2, degirmen: 3.3, zipzip: 1, kasik: 1, tavuk: 3, robot: 3.6, kayan: 14.6, kement: 1.25, kavak: 1, seksek: 1.5 }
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

/** `a`..`c` vuruşları arasında yumuşakça kalkıp inen pay (0..1) */
const bump = (p: number, a: number, c: number) => Math.sin(PI * clamp01((p - a) / (c - a))) ** 2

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
  /** işaret parmağı uzar */
  point: [number, number]
  palm: number
  /** omurganın yana kavsi, göğsün dönüşü, bakış, omuz silkme (heroDraw `FrontPose`) */
  bend: number
  twist: number
  look: number
  shrug: [number, number]
  /** dizin yana açılması: + dışa, - içe (kalça vururken boştaki diz içeri kırılır) */
  knee: [number, number]
}
const move: Move = { hip: 0, dip: 0, roll: 0, head: 0, hand: [[0, 0], [0, 0]], elbow: [0, 0], wave: false, foot: [[0, 0], [0, 0]], air: 0, under: [false, false], point: [0, 0], palm: 0, bend: 0, twist: 0, look: 0, shrug: [0, 0], knee: [0, 0] }

export const newFront = (): FrontPose => ({ w: 0, hipX: 0, hipY: 0, roll: 0, head: 0, bend: 0, hem: 0, twist: 0, look: 0, shrug: [0, 0], inset: [0, 0], arms: [[0, 0, 0, 0], [0, 0, 0, 0]], legs: [[0, 0, 0, 0], [0, 0, 0, 0]], under: [false, false], point: [0, 0] })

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

/** vurgudaki sıçrama: vuruşta 1, arada 0'a iner (ağırlık vuruşta yere biner) */
const down = (b: number) => Math.pow(Math.abs(Math.cos(PI * b)), 1.5)

/** dansın `b` vuruşundaki hedefleri. Vurgu tam vuruşta: el, kalça ve bakış o anda yerine varır */
function choreo(m: Move, id: DanceId, b: number) {
  m.hip = m.dip = m.roll = m.head = m.air = m.palm = m.bend = m.twist = m.look = 0
  m.wave = m.under[0] = m.under[1] = false
  m.elbow[0] = m.elbow[1] = 0.5
  m.shrug[0] = m.shrug[1] = m.point[0] = m.point[1] = 0
  m.knee[0] = m.knee[1] = 0.32
  m.foot[0][0] = 7.5
  m.foot[1][0] = -7.5
  m.foot[0][1] = m.foot[1][1] = 0
  const [h0, h1] = m.hand
  const on = down(b)
  switch (id) {
    case 'ters': {
      // kollar düz, ikisi birlikte bir yana; kalça tam ters yana. Karşıya geçen kol bir önden bir belin ardından geçer
      const p = b + 0.5
      const s = hit(PI * p)
      m.hip = -8.5 * s
      m.dip = 1.6 + 2.6 * (1 - s * s)
      m.roll = 0.27 * s
      m.bend = -2.6 * s
      m.head = -0.1 * s
      m.look = 0.34 * s
      m.twist = 0.7 * s
      const lift = 13 * s * s
      h0[0] = 6 + 25 * s
      h1[0] = -6 + 25 * s
      h0[1] = 36 + lift
      h1[1] = 36 + lift
      m.elbow[0] = m.elbow[1] = 0.14
      m.foot[0][0] = 9
      m.foot[1][0] = -9
      // yükü taşıyan bacak düz, öbür diz içeri kırılır
      m.knee[0] = 0.3 - 0.75 * Math.max(0, s)
      m.knee[1] = 0.3 - 0.75 * Math.max(0, -s)
      // kolun sırası ancak kendi yanında, gövdeden açıktayken değişir
      // iki el aynı anda gövdenin ardında kaybolmaz: her geçişte en az biri öndedir
      const q = p % 8
      m.under[0] = q < 2.5 || q >= 6.5
      m.under[1] = q >= 3.5 && q < 5.5
      break
    }
    case 'dalga': {
      // dalga bir elden öbürüne akar: bilek, dirsek, omuz, göğüs, öbür omuz sırayla yükselir; bakış dalgayı izler, dizler alttan sayar
      const u = (b / 4) * PI * 2
      const wv = (k: number) => Math.sin(u - k)
      m.hip = 5.5 * wv(3)
      m.dip = 2.4 + 2.6 * on
      m.roll = 0.16 * wv(1.7)
      m.bend = 3 * wv(2.2)
      m.head = 0.13 * wv(1.9)
      m.look = -0.42 * Math.cos(u - 1.7)
      m.shrug[1] = 2.6 * wv(1.3)
      m.shrug[0] = 2.6 * wv(2.3)
      h1[0] = -38 + m.hip * 0.5
      h1[1] = 65 + 14 * wv(0)
      h0[0] = 38 + m.hip * 0.5
      h0[1] = 65 + 14 * wv(3.6)
      m.wave = true
      m.elbow[1] = -0.95 * wv(0.8)
      m.elbow[0] = 0.95 * wv(2.8)
      m.foot[0][0] = 10
      m.foot[1][0] = -10
      m.palm = 0.85
      break
    }
    case 'disko': {
      // parmak çapraz yukarı, sonra karşı kalçanın dışına; öbür el belde, diz vuruşu sayar. Sekiz vuruşta bir yan değişir
      const side = Math.floor(b / 8) % 2 ? -1 : 1
      const change = b % 8 < 0.9 ? ease((b % 8) / 0.9) : 1
      const up = step(b, [1, 0], 0.6)
      const i: 0 | 1 = side > 0 ? 0 : 1
      const o: 0 | 1 = side > 0 ? 1 : 0
      m.hip = side * lerp(-5, lerp(5, -7, up), change)
      m.dip = 1.2 + 3 * (1 - on) + 2.4 * lerp(1, 1 - up, change)
      m.roll = side * lerp(0.2, lerp(-0.2, 0.2, up), change)
      m.bend = side * lerp(-2.2, lerp(2.2, -3, up), change)
      m.head = side * lerp(0.14, lerp(-0.14, 0.02, up), change)
      m.look = side * lerp(0.4, lerp(-0.4, 0.45, up), change)
      m.twist = side * lerp(0.8, lerp(-0.8, 0.7, up), change)
      m.shrug[i] = 2.4 * up * change
      // işaret eden kol yandan dolanıp kalkar; öbürü belde. Yan değişirken eski kol bele döner, yenisi belden kalkar
      arm(m, i, lerp(0.22, lerp(-0.95, 2.42, up), change), lerp(20, lerp(28.6, 29.4, up), change), lerp(0.9, 0.3, change))
      arm(m, o, lerp(-0.95, 0.22, change), lerp(28.6, 20, change), lerp(0.3, 0.9, change))
      m.point[i] = change
      m.point[o] = 1 - change
      // yan değişirken ayaklar kalkıp yer değiştirir (kaymaz)
      m.foot[i][0] = (i ? -1 : 1) * lerp(7, 12, change)
      m.foot[o][0] = (o ? -1 : 1) * lerp(12, 7, change)
      m.foot[0][1] = m.foot[1][1] = 3 * Math.sin(PI * change)
      m.knee[o] = lerp(0.5, 0.32, change)
      m.knee[i] = lerp(0.32, lerp(0.5, -0.7, up), change)
      break
    }
    case 'omuz': {
      // iki yana adım, çift omuz silkme: omuzlar kulağa kalkıp düşer, eller gevşek savrulur, ağırlık adım atan bacağa biner
      const s = hit(PI * (b / 2 + 0.25), 1.5)
      const pop = Math.pow(0.5 + 0.5 * Math.cos(PI * 2 * b), 1.5)
      const l = Math.pow(0.5 + 0.5 * Math.cos(PI * 2 * (b - 0.12)), 1.5)
      m.hip = 7 * s
      m.dip = 5.5 - 4 * pop
      m.roll = -0.15 * s
      m.bend = 2.6 * s
      m.head = 0.16 * s
      m.look = 0.36 * s
      m.twist = -0.6 * s
      m.shrug[0] = 5.2 * pop * (0.75 - 0.25 * s)
      m.shrug[1] = 5.2 * pop * (0.75 + 0.25 * s)
      arm(m, 0, 0.36 + 0.34 * l + 0.1 * s, 25 - 2.5 * l, 0.5 + 0.25 * l)
      arm(m, 1, 0.36 + 0.34 * l - 0.1 * s, 25 - 2.5 * l, 0.5 + 0.25 * l)
      m.foot[0][0] = 10.5
      m.foot[1][0] = -10.5
      m.foot[0][1] = 4.5 * Math.max(0, -s - 0.3) * pop
      m.foot[1][1] = 4.5 * Math.max(0, s - 0.3) * pop
      m.knee[0] = 0.35 - 0.7 * Math.max(0, -s)
      m.knee[1] = 0.35 - 0.7 * Math.max(0, s)
      m.palm = 0.5 * l
      break
    }
    case 'zeybek': {
      // ağır ve vakur: kollar kartal kanadı gibi açık, diz ağır ağır karna çekilir, sonra yere çöküş; parmaklar vuruşta şıklatır
      const side = Math.floor(b / 8) % 2 ? -1 : 1
      const p = b % 8
      const i: 0 | 1 = side > 0 ? 0 : 1
      const o: 0 | 1 = side > 0 ? 1 : 0
      const up = bump(p, 0.4, 3.6)
      const kneel = bump(p, 3.8, 7.8)
      const sway = Math.sin((PI * b) / 4)
      const click = Math.pow(Math.abs(Math.cos(PI * b)), 6)
      m.hip = -side * 5 * up + side * 3 * kneel
      m.dip = 1.2 + 14 * kneel
      m.roll = side * (-0.1 * up + 0.13 * kneel)
      m.bend = side * (1.8 * up - 2.6 * kneel)
      m.head = side * (0.1 * up - 0.14 * kneel)
      m.look = side * (0.45 * up - 0.4 * kneel)
      m.twist = side * (0.5 * up - 0.6 * kneel)
      m.shrug[0] = m.shrug[1] = 1.8
      arm(m, 0, 1.92 + 0.2 * sway - 0.22 * kneel, 27.4 - 1.2 * click, 0.55)
      arm(m, 1, 1.92 - 0.2 * sway - 0.22 * kneel, 27.4 - 1.2 * click, 0.55)
      m.foot[i][0] = side * (8 + 5 * up)
      m.foot[i][1] = 16 * up
      m.foot[o][0] = -side * 8
      m.knee[i] = 0.32 + 0.6 * up + 0.5 * kneel
      m.knee[o] = 0.32 + 0.5 * kneel
      m.palm = 0.7
      break
    }
    case 'kosan': {
      // yerinde koşan adım: her vuruşta bir diz çekilir, öbür ayak basar; karşı yumruk omuza kalkar
      const w = Math.sin(PI * b)
      const l0 = Math.max(0, w) ** 2
      const l1 = Math.max(0, -w) ** 2
      const s = l0 - l1
      m.hip = -4.5 * s
      m.air = 2.6 * w * w
      m.dip = 4.5 * (1 - w * w) ** 1.5 + 1
      m.roll = -0.11 * s
      m.bend = 2.2 * s
      m.head = 0.1 * s
      m.look = 0.3 * hit((PI * b) / 4, 2)
      m.twist = -0.85 * s
      arm(m, 0, 0.5 + 1.85 * l1, 21 + 3 * l1, 0.95)
      arm(m, 1, 0.5 + 1.85 * l0, 21 + 3 * l0, 0.95)
      m.shrug[0] = 2 * l1
      m.shrug[1] = 2 * l0
      m.foot[0][0] = 6.5 + 4.5 * l0
      m.foot[1][0] = -6.5 - 4.5 * l1
      m.foot[0][1] = 14 * l0
      m.foot[1][1] = 14 * l1
      m.knee[0] = 0.35 + 0.4 * l0
      m.knee[1] = 0.35 + 0.4 * l1
      break
    }
    case 'halay': {
      // halay başı: bir kol havada mendil çevirir, öbürü yana uzanır; dizler yaylanır, her dört vuruşta ayak yana atılır
      const u = 0.5 + 0.5 * hit((PI * (b + 0.5)) / 8, 5)
      const spin = 0.26 * Math.sin(PI * 2 * b)
      const p = b % 4
      const kick = bump(p, 1.3, 2.9)
      const i: 0 | 1 = Math.floor(b / 4) % 2 ? 1 : 0
      const sd = i ? -1 : 1
      const s = hit(PI * (b / 2 + 0.25), 1.4)
      const bounce = 0.5 - 0.5 * Math.cos(PI * 2 * b)
      m.hip = 4 * s * (1 - kick) - sd * 5 * kick
      m.dip = 1.6 + 3.8 * bounce
      m.roll = -0.09 * s + sd * 0.1 * kick
      m.bend = 1.8 * s
      m.head = 0.12 * s
      m.look = 0.45 * (2 * u - 1)
      m.twist = -0.5 * s
      m.shrug[0] = 2.6 * (1 - bounce) + 1.6 * u
      m.shrug[1] = 2.6 * (1 - bounce) + 1.6 * (1 - u)
      arm(m, 0, lerp(1.3, 2.5, u) + spin * u, lerp(27, 28.4, u), lerp(0.4, 0.5, u))
      arm(m, 1, lerp(2.5, 1.3, u) + spin * (1 - u), lerp(28.4, 27, u), lerp(0.5, 0.4, u))
      m.foot[i][0] = sd * (7.5 + 10 * kick)
      m.foot[i][1] = 8 * kick
      m.knee[i] = 0.32 - 0.1 * kick
      m.palm = 0.6
      break
    }
    case 'degirmen': {
      // eller göğsün önünde değirmen gibi döner, dördüncü vuruşta kollar iki yana havaya açılır; ağırlık yandan yana geçer
      const s = hit(PI * (b / 4 + 0.125), 2)
      const p = b % 4
      const o = ease(clamp01((p - 2.3) / 0.7)) * ease(clamp01((4 - p) / 0.65))
      const a = PI * 2 * b
      m.hip = 6.5 * s
      m.dip = 2 + 3.4 * (1 - on) - 1.5 * o
      m.roll = 0.13 * s * (1 - o)
      m.bend = -2.2 * s
      m.head = 0.1 * s
      m.look = 0.42 * s
      m.twist = 0.5 * s + 0.25 * Math.sin(a) * (1 - o)
      m.shrug[0] = m.shrug[1] = 3 * o
      for (const i of [0, 1] as const) {
        const sd = i ? -1 : 1
        // dönen elin omuza göre yeri (dışa +, aşağı +); açılırken omzun çevresinden dolanır, kol katlanmaz
        const x = -7.5 + 5 * sd * Math.cos(a)
        const y = 24 - 6.5 * sd * Math.sin(a)
        arm(m, i, lerp(Math.atan2(x, y), 2.35, o), lerp(Math.hypot(x, y), 29, o), lerp(0.9, 0.35, o))
      }
      m.foot[0][0] = 10.5
      m.foot[1][0] = -10.5
      m.knee[0] = 0.35 - 0.7 * Math.max(0, -s)
      m.knee[1] = 0.35 - 0.7 * Math.max(0, s)
      m.palm = 0.8 * o
      break
    }
    case 'zipzip': {
      // makas zıplama: ayaklar açılıp kapanır, eller başın üstünde buluşur; iniş dizde yumuşar, bir sağa bir sola yatar
      const o = ease(0.5 - 0.5 * Math.cos(PI * b))
      const hop = Math.abs(Math.sin(PI * b))
      const lean = Math.sin((PI * b) / 2)
      m.air = 8.5 * hop
      m.dip = 6 * Math.pow(1 - hop, 2)
      m.roll = 0.09 * lean * o
      m.bend = 1.6 * lean * o
      m.head = 0.12 * lean * o
      m.look = 0.3 * lean * o
      const a = lerp(0.3, 2.92, o)
      m.shrug[0] = m.shrug[1] = 2.6 * o
      arm(m, 0, a, 29, 0.42)
      arm(m, 1, a, 29, 0.42)
      m.foot[0][0] = lerp(4.6, 16.5, o)
      m.foot[1][0] = -m.foot[0][0]
      m.knee[0] = m.knee[1] = 0.6
      m.palm = 0.8 * o
      break
    }
    case 'kasik': {
      // kaşık havası: eller sırayla havada ve göğüste şıklatır, kalça kıvrılır, ayak ucu yana vurur
      const s = hit(PI * (b / 2 + 0.25), 1.4)
      const click = Math.pow(Math.abs(Math.cos(PI * 2 * b)), 3)
      m.hip = -7 * s
      m.dip = 1.6 + 3 * (1 - on)
      m.roll = 0.17 * s
      m.bend = -3 * s
      m.head = 0.1 * s
      m.look = 0.4 * s
      m.twist = 0.6 * s
      const u = 0.5 + 0.5 * s
      m.shrug[0] = 2.2 * u
      m.shrug[1] = 2.2 * (1 - u)
      arm(m, 0, lerp(1, 2.72, u) + 0.09 * click, 25.5 - 2 * click, 0.75)
      arm(m, 1, lerp(2.72, 1, u) + 0.09 * click, 25.5 - 2 * click, 0.75)
      m.foot[0][0] = 7 + 7 * Math.max(0, s)
      m.foot[1][0] = -7 + 7 * Math.min(0, s)
      m.foot[0][1] = 3.4 * Math.max(0, s) * (1 - on)
      m.foot[1][1] = 3.4 * Math.max(0, -s) * (1 - on)
      m.knee[0] = 0.32 + 0.3 * Math.max(0, s)
      m.knee[1] = 0.32 + 0.3 * Math.max(0, -s)
      break
    }
    case 'tavuk': {
      // dört hamle, ikişer vuruş: gaga (eller başın iki yanında açılıp kapanır), kanat, kuyruk (çömelip kalça sallar), el çırpma
      const p = b % 8
      const part = (n: number) => {
        const d = Math.abs(((p - n * 2 - 1 + 12) % 8) - 4)
        return ease(clamp01((1.25 - d) / 0.5))
      }
      const [beak, flap, tail, clap] = [part(0), part(1), part(2), part(3)]
      const quick = 0.5 + 0.5 * Math.cos(PI * 2 * b)
      const s = hit(PI * (b + 0.5))
      const wag = Math.sin(PI * 2 * b)
      m.hip = 3 * s * (1 - tail) + 6.5 * wag * tail
      m.dip = 3 + 2.4 * on + 9 * tail - 1.5 * clap
      m.roll = -0.08 * s * (1 - tail) - 0.1 * wag * tail
      m.bend = 1.6 * s * (1 - tail) + 2.6 * wag * tail
      m.head = 0.13 * s * (1 - tail)
      m.look = 0.4 * hit(PI * (b / 2 + 0.25), 3)
      m.palm = Math.max(beak * quick, 0.9 * clap)
      const sum = beak + flap + tail + clap || 1
      for (const i of [0, 1] as const) {
        const sd = i ? -1 : 1
        m.shrug[i] = 3.4 * quick * flap + 1.5 * beak
        // el çırpma: iki avuç göğsün önünde buluşur, arada açılır
        const cx = lerp(-7.5, 5, 1 - quick)
        const a = (2.28 * beak + lerp(0.2, 0.72, quick) * flap + 0.55 * tail + Math.atan2(cx, 20) * clap) / sum
        const r = (21.5 * beak + 19.5 * flap + 20.5 * tail + Math.hypot(cx, 20) * clap) / sum
        arm(m, i, a, r, lerp(1, 0.75, clap))
        m.foot[i][0] = sd * 12
        m.knee[i] = 0.9
      }
      break
    }
    case 'robot': {
      // vuruşta kilitlenen köşeler: dirsekler dik, ön kollar sırayla iner kalkar; gövde menteşe gibi döner, baş ayrı adımda gelir
      const tr = 0.26
      const a = step(b, [1, 1, 0, 0], tr)
      const c = step(b, [0, 1, 1, 0], tr)
      const f = b - Math.floor(b)
      const tick = Math.exp(-9 * f) * Math.cos(f * 26) * ease(clamp01(f / 0.1))
      m.hip = step(b, [-4.5, -4.5, 4.5, 4.5], tr)
      m.dip = 1.6 + step(b, [0, 3], tr)
      m.roll = step(b, [0.12, -0.12, -0.12, 0.12], tr) + 0.016 * tick
      m.twist = step(b, [0.9, -0.9, -0.9, 0.9], tr)
      m.head = step(b - 0.5, [0.15, 0, -0.15, 0], tr) + 0.02 * tick
      m.look = step(b - 0.5, [0.5, 0.5, -0.5, -0.5], tr)
      m.shrug[0] = 1.6 * a
      m.shrug[1] = 1.6 * c
      arm(m, 0, lerp(0.78, 2.12, a) + 0.04 * tick, 21, 1)
      arm(m, 1, lerp(0.78, 2.12, c) - 0.04 * tick, 21, 1)
      m.foot[0][0] = 9
      m.foot[1][0] = -9
      m.palm = 0.6
      break
    }
    case 'kement': {
      // dörtnala: bir el başın üstünde kement çevirir, öbürü dizgini tutar; ayaklar yandan yana sekerek biner. Sekiz vuruşta el değişir
      const change = ease(clamp01((b % 8) / 0.9))
      const u = Math.floor(b / 8) % 2 ? 1 - change : change
      const a = PI * 2 * b
      const w = Math.sin(PI * b)
      const l0 = Math.max(0, w) ** 2
      const l1 = Math.max(0, -w) ** 2
      const s = l0 - l1
      m.hip = -4.5 * s
      m.air = 3 * w * w
      m.dip = 5.5 * (1 - w * w) + 1.5
      m.roll = 0.09 * (2 * u - 1) - 0.05 * s
      m.bend = 2 * s
      m.head = 0.1 * Math.sin(a / 2)
      m.look = 0.34 * (2 * u - 1)
      m.twist = -0.5 * s
      for (const i of [0, 1] as const) {
        const up = i ? 1 - u : u
        const sd = i ? -1 : 1
        m.shrug[i] = 2.4 * up
        arm(m, i, lerp(-0.12 + 0.12 * Math.sin(a), 2.7 + 0.42 * Math.sin(a), up), lerp(21, 26.8 + 1.8 * Math.cos(a), up), lerp(0.9, 0.55, up))
        const l = i ? l1 : l0
        m.foot[i][0] = sd * (9 + 3.5 * l)
        m.foot[i][1] = 9 * l
        m.knee[i] = 0.6 + 0.3 * l
      }
      break
    }
    case 'kavak': {
      // rüzgârda kavak: iki kol havada birlikte bir yana eğilir, kalça ters yana kaçar, eller en son gelir; ayak ucu yana değer
      const s = hit(PI * (b / 2 + 0.25), 1.6)
      const late = hit(PI * (b / 2 + 0.25) - 0.55, 1.4)
      m.hip = -8 * s
      m.dip = 2 + 3.2 * (1 - on)
      m.roll = 0.24 * s
      m.bend = -3.4 * s
      m.head = 0.1 * late
      m.look = 0.4 * s
      m.twist = 0.55 * s
      m.shrug[0] = 3 + 1.2 * s
      m.shrug[1] = 3 - 1.2 * s
      arm(m, 0, 2.72 - 0.3 * late, 28.2, 0.4)
      arm(m, 1, 2.72 + 0.3 * late, 28.2, 0.4)
      m.palm = 0.9
      m.foot[0][0] = 8 + 7 * Math.max(0, s)
      m.foot[1][0] = -8 + 7 * Math.min(0, s)
      m.foot[0][1] = 2.6 * Math.max(0, s) * (1 - on)
      m.foot[1][1] = 2.6 * Math.max(0, -s) * (1 - on)
      m.knee[0] = 0.32 - 0.8 * Math.max(0, -s)
      m.knee[1] = 0.32 - 0.8 * Math.max(0, s)
      break
    }
    case 'seksek': {
      // sek sek: tek ayak, öbür ayak, iki ayak açık, el çırp. Kollar denge için açık, iki ayağa inince yukarı
      const p = b % 4
      const f = b - Math.floor(b)
      const hop = Math.sin(PI * f)
      // yan, iki ayak yerdeyken değişir
      const side = Math.floor((b + 1.5) / 4) % 2 ? -1 : 1
      const land = (n: number) => {
        const d = Math.abs(((p - n + 6) % 4) - 2)
        return ease(clamp01((0.78 - d) / 0.56))
      }
      const [one, two, both, clap] = [land(0), land(1), land(2), land(3)]
      const s = side * (one - two)
      const k0 = Math.max(0, s)
      const k1 = Math.max(0, -s)
      m.air = 6.5 * hop * hop * (1 - clap)
      m.dip = 1.5 + 5 * (1 - hop) ** 2
      m.hip = -4.5 * s
      m.roll = 0.13 * s
      m.bend = -1.6 * s
      m.head = -0.1 * s
      m.look = 0.38 * s
      m.twist = 0.4 * s
      for (const i of [0, 1] as const) {
        const sd = i ? -1 : 1
        const l = i ? k1 : k0
        const bal = 1.75 + 0.35 * sd * s
        const open = lerp(lerp(bal, 2.5, both), -0.38, clap)
        m.shrug[i] = 2.4 * both
        arm(m, i, open, lerp(lerp(28, 28.8, both), 21, clap), lerp(0.4, 0.8, clap))
        m.foot[i][0] = sd * lerp(lerp(4.6, 13.5, both), 7, clap)
        m.foot[i][1] = 13 * l
        m.knee[i] = 0.4 + 0.55 * l
      }
      m.palm = 0.85
      break
    }
    case 'kayan': {
      // gövdenin önden kısmı: kayıştan sonra bize döner, bir el havada, kalça yana kırılır (kayan adım `glide` içinde)
      const s = clamp01((b - GLIDE_END) / 0.7) * clamp01((LOOP - b) / 0.7)
      const k = ease(s)
      m.hip = -6.5 * k
      m.dip = 1 + 2.4 * (1 - on) * k
      m.roll = 0.19 * k
      m.bend = -2.8 * k
      m.head = -0.06 * k
      m.look = 0.42 * k
      m.twist = 0.6 * k
      m.shrug[0] = 2.4 * k
      m.point[0] = k
      arm(m, 0, lerp(0.3, 2.5, k), lerp(27, 29.4, k), 0.35)
      arm(m, 1, 0.24, lerp(27, 20, k), 0.9)
      m.foot[0][0] = 10
      m.foot[1][0] = -7
      m.knee[0] = 0.32 - 1 * k
      break
    }
  }
}

/** yerinde kayan adımın bittiği vuruş: kalan sürede yolcu bize döner ve poz verir */
const GLIDE_END = 12
/** dansın gövde dönüşü: 1 bize dönük, 0 yandan. Çağıran `yaw`ı buna götürür */
export function danceYaw(id: DanceId, t: number): number {
  if (id !== 'kayan') return 1
  const b = (((t % DANCE_LOOP) + DANCE_LOOP) % DANCE_LOOP) * (BPM / 60)
  return ease(clamp01((b - GLIDE_END) / 0.6)) * ease(clamp01((LOOP - b) / 0.6))
}

const DEG = 180 / PI
/**
 * Yandan kayan adım: düz tabanlı ayak yerde geriye kayar, öbürü parmak ucunda dizi bükük öne gelir; yarım döngüde yer
 * değiştirirler. Kollar gevşek ve adımın tersine, gövde hafif geride, baş vuruşu sayar.
 */
function glide(out: Pose, b: number, k: number, front: number) {
  const feet = out.feet ?? (out.feet = [0, 0])
  const nod = down(b)
  for (const i of [0, 1] as const) {
    const u = PI * (b / 2 + (i ? 0 : 1))
    const x = 12.5 * Math.cos(u)
    // öne gelirken topuk kalkar
    const up = Math.pow(Math.max(0, -Math.sin(u)), 0.75)
    const lift = 7.5 * up
    const y = HIP - ANKLE - 1.6 - lift
    const d = Math.min(THIGH + SHIN - 0.3, Math.hypot(x, y))
    const base = Math.atan2(x, y)
    const hipA = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d))
    const kneeA = PI - Math.acos((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN))
    const leg = out.legs[i]
    leg[0] = lerp(leg[0], (base + hipA) * DEG, k)
    leg[1] = lerp(leg[1], kneeA * DEG, k)
    feet[i] = lerp(feet[i], 46 * up * (1 - front), k)
    const sw = -Math.cos(u)
    const arm = out.arms[i]
    arm[0] = lerp(arm[0], 4 + 30 * sw, k)
    arm[1] = lerp(arm[1], 26 + 40 * sw, k)
  }
  out.twist = lerp(out.twist ?? 0, -0.6 * Math.cos(PI * (b / 2)), k)
  out.tilt = lerp(out.tilt ?? 0, -0.1 + 0.04 * nod, k)
  out.head = lerp(out.head ?? 0, 0.04 + 0.1 * nod, k)
  out.lean = lerp(out.lean ?? 0, 1, k)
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
  f.bend = m.bend
  f.twist = m.twist
  f.look = m.look
  // etek ucu kalçanın ters yanına savrulur
  f.hem = -0.22 * m.hip
  const chest = spineShift(22, m.bend, 0)
  const cos = Math.cos(m.roll)
  const sin = Math.sin(m.roll)
  for (const i of [0, 1] as const) {
    const sd = i ? -1 : 1
    // el: dünyadan yatık göğsün çerçevesine
    const wx = m.hand[i][0] - m.hip
    const wy = HIP - dip - m.hand[i][1]
    // gövdenin önünden ya da ardından karşıya geçen kolda omuz da içeri gelir: yanda yuvarlak omuz başı kalmaz
    const ax0 = wx * cos + wy * sin - sd * SHOULDER_X - chest
    f.inset[i] = 4.6 * ease(clamp01((-sd * ax0) / 18))
    const ax = ax0 + sd * f.inset[i]
    const ay = wy * cos - wx * sin + SHOULDER_Y + m.shrug[i]
    // el aşağıdayken dirsek dışa ve yukarı, el havadayken dışa ve aşağı bakar: kol yüzün önünden geçmez
    const side = m.wave ? 1 : -sd * Math.tanh((2.6 * ay) / (Math.hypot(ax, ay) || 1))
    bones(f.arms[i], ax, ay, UPPER, FORE, m.elbow[i] * side)
    bones(f.legs[i], m.foot[i][0] - m.hip - sd * HIP_X, HIP - dip - ANKLE - m.foot[i][1], THIGH, SHIN, -sd * (m.knee[i] + 0.03 * m.foot[i][1]))
    f.shrug[i] = m.shrug[i]
    f.under[i] = m.under[i]
    f.point[i] = m.point[i]
  }
  if (id === 'kayan') glide(out, b, k, danceYaw(id, t))
  out.front = f
  out.ground = true
  out.hands = undefined
  out.play = 0
  out.palm = lerp(out.palm ?? 0, m.palm, k)
  out.gaze = 0
  if (k > 0.5) {
    // robot ifadesizdir, zeybek vakurdur; öbür danslarda yüz güler
    out.mood = id === 'robot' || id === 'zeybek' ? undefined : 'happy'
    out.mouth = undefined
  }
  // saç ve atkı kalçanın ve zıplayışın ardından gelir
  const beat = PI * b
  out.hair = (out.hair ?? 0) + (0.12 * Math.abs(Math.sin(beat - 0.6)) + 0.03 * m.air) * k
  out.lift = (out.lift ?? 0) + (0.12 * Math.sin(beat - 0.9) + 0.04 * m.air) * k
  return out
}

/** danstan dansa geçiş: `f` (yeni dans) `from`dan (eski dans) `u` kadar açılır; eklemler ekranda düz yoldan gider, sıçramaz */
export function mixFront(f: FrontPose, from: FrontPose, u: number) {
  for (const k of ['hipX', 'hipY', 'roll', 'head', 'bend', 'hem', 'twist', 'look'] as const) f[k] = lerp(from[k], f[k], u)
  for (const i of [0, 1] as const) {
    for (const j of [0, 1, 2, 3] as const) {
      f.arms[i][j] = lerp(from.arms[i][j], f.arms[i][j], u)
      f.legs[i][j] = lerp(from.legs[i][j], f.legs[i][j], u)
    }
    f.shrug[i] = lerp(from.shrug[i], f.shrug[i], u)
    f.inset[i] = lerp(from.inset[i], f.inset[i], u)
    f.point[i] = lerp(from.point[i], f.point[i], u)
    if (u < 0.5) f.under[i] = from.under[i]
  }
}

/** dans tuşu: ilk basış yolcunun kendi dansı, sonraki her basış sıradaki dans (hepsi bitince başa döner) */
export function nextDance(now: DanceId | null, own: string | undefined): DanceId {
  if (!now) return isDance(own) ? own : 'ters'
  return DANCE_IDS[(DANCE_IDS.indexOf(now) + 1) % DANCE_IDS.length]
}

/** dans saatini şarkının vuruşuna yaklaştırır (`song`: şarkının geçen süresi, sn): en yakın vuruşa, saati geri almadan */
export function syncBeat(t: number, song: number, dt: number): number {
  const beat = 60 / BPM
  const off = (((song - t) % beat) + beat * 1.5) % beat - beat / 2
  return t + Math.max(-0.4 * dt, Math.min(0.4 * dt, off))
}

/** aynalanmış çizimde (sola bakan yolcu, arkadan görünüş) aynı dansın ekranda aynı kalması için */
export function mirrorFront(out: FrontPose, src: FrontPose): FrontPose {
  out.w = src.w
  out.hipX = -src.hipX
  out.hipY = src.hipY
  out.roll = -src.roll
  out.head = -src.head
  out.bend = -src.bend
  out.hem = -src.hem
  out.twist = -src.twist
  out.look = -src.look
  for (const i of [0, 1] as const) {
    for (const j of [0, 1, 2, 3] as const) {
      const s = j % 2 ? 1 : -1
      out.arms[i][j] = s * src.arms[1 - i][j]
      out.legs[i][j] = s * src.legs[1 - i][j]
    }
    out.shrug[i] = src.shrug[1 - i]
    out.inset[i] = src.inset[1 - i]
    out.under[i] = src.under[1 - i]
    out.point[i] = src.point[1 - i]
  }
  return out
}
