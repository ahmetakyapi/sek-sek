/**
 * Yolcuya özgü hareket üslubu (11 Aralık 2026): bekleme imzaları `stance.ts`te, burada koşu, zıplama, iniş ve dash'in çizimi.
 * Saf poz kodu: nesne ayırmaz, her şey saate ve fizik durumuna bağlıdır (kare hızından bağımsız, rastgelelik yok). Oyuncu ve
 * Co-op eşi (render.ts heroAnim) ve föy (scripts/art/sheet.cjs) aynı kodu çağırır. Fizik ve çarpışma kutusu değişmez.
 *
 * - Lina (kemancı): hafif ve zarif. Koşarken tam zıplamanın tepesinde her seferinde öne takla (`wantsFlip`, `flipAt`), dash'te yatay süzülüş (`GLIDE_DASH`),
 *   inişte sığ çöküş ve küçük bir sekme (`hopAt`), kısa ve sık adım.
 * - Teo (kurye): kalabalığı yararak giden kurye. Dash'te omuz atar gibi öne eğik hamle (`SHOULDER_DASH`), uzun adım, az seken gövde.
 * - Misafir yolcular (12 Aralık 2026) iz bırakır (`trail`, render.ts): Defne'nin dash'inden pul biber, fıstık ve safran
 *   taneleri saçılır, inişte tavadan buhar tüter; Ayaz zıplarken altında iki yay çizgisi kalır, inişi horon gibi tok
 *   basar; Lale'nin dash'i arkasında renk renk boya lekeleri bırakır, inişinde boya damlaları sıçrar.
 */
import { POSES, airPoseInto, lerpPoseInto, type Look, type Pose } from './heroDraw'

export interface MoveStyle {
  /** yüksek zıplamanın tepesinde öne takla */
  flip?: boolean
  /** yatay dash'in pozu */
  dash?: 'glide' | 'shoulder'
  /** adım boyu çarpanı (yalnız çizim) */
  stride: number
  /** koşuda gövdenin sekmesi ve adım basışı çarpanı */
  bob: number
  /** iniş çöküşünün derinliği; `hop` inişte küçük sekme */
  land: number
  hop?: boolean
  /** yolcunun izi (render.ts efektleri): baharat, yay çizgisi ya da boya */
  trail?: 'spice' | 'bow' | 'paint'
}

const PLAIN: MoveStyle = { stride: 1, bob: 1, land: 1 }

/** imzalı yolcular; öbürleri düz üslupla çizilir */
const STYLES: Partial<Record<Look, MoveStyle>> = {
  lina: { flip: true, dash: 'glide', stride: 0.88, bob: 1, land: 0.8, hop: true },
  teo: { dash: 'shoulder', stride: 1.14, bob: 0.5, land: 1.15 },
  defne: { stride: 1, bob: 1.1, land: 1, trail: 'spice' },
  ayaz: { stride: 1.06, bob: 1.3, land: 1.2, trail: 'bow' },
  lale: { stride: 0.96, bob: 1, land: 0.9, trail: 'paint' },
}

export const moveStyle = (look: Look): MoveStyle => STYLES[look] ?? PLAIN

/** taklanın süresi (sn): yüksek zıplamanın tepesinde başlar, inişten önce biter */
export const FLIP_T = 0.36
/** takla için tepede altta en az bu kadar boşluk (dünya px): kısa düşüşte takla yarıda kesilip pozu sıçratmasın */
export const FLIP_ROOM = 30
/** taklanın koşu eşiği (koşu hızının oranı) ve tam zıplama eşiği (kalkış hızının oranı) */
export const FLIP_RUN = 0.6
export const FLIP_FULL = 0.85

/**
 * Takla kuralı (14 Aralık 2026, kullanıcı: neye göre attığı belli değildi, tutarlı olsun): koşarken tam zıplamada her
 * seferinde, durarak ya da kısa zıplamada hiç. Eskiden 1,6 sn bekleme vardı, art arda zıplamada bir atıp bir atmıyordu.
 * run: yatay hızın koşu hızına oranı · full: en hızlı yükselişin kalkış hızına oranı · room: tepede altta kalan boşluk (px)
 */
export const wantsFlip = (run: number, full: number, room: number) => Math.abs(run) >= FLIP_RUN && full >= FLIP_FULL && room >= FLIP_ROOM

/**
 * Takla açısı (radyan, + öne) ve toplanma ağırlığı: başta ve sonda yavaş, ortada hızlı; sonunda iniş pozuna akar.
 * e: taklanın başından beri geçen süre. `out` tamponuna yazar: [açı, toplanma 0..1].
 */
export function flipAt(e: number, out: [number, number]): [number, number] {
  const u = Math.max(0, Math.min(1, e / FLIP_T))
  const s = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)
  out[0] = Math.PI * 2 * s
  out[1] = Math.min(1, 1.6 * Math.sin(Math.PI * Math.min(1, u * 1.1)))
  return out
}

/** İnişte hafif sekme: yere değdikten sonra küçük, sönen bir zıplayış (dünya px, yukarı +) */
export function hopAt(landT: number): number {
  if (landT < 0.06 || landT > 0.42) return 0
  const u = (landT - 0.06) / 0.36
  return Math.sin(Math.PI * u) * 2.2 * (1 - u * 0.4)
}

/** takla sırasında toplanma pozu: dizler göğse, kollar dizleri sarar */
export const TUCK: Pose = { legs: [[96, 150], [108, 158]], arms: [[62, 140], [80, 150]], tilt: 0.35, hair: 0.9, lift: 0.4, head: 0.2, feet: [30, 24] }

/** süzülüş dash'i: gövde yatay (heroAnim ~70° yatırır), kollar başın önünden ileri uzanır, bacaklar geride birleşik */
export const GLIDE_DASH: Pose = { legs: [[-8, 6], [2, 14]], arms: [[150, 160], [166, 172]], lean: -1, tilt: 0, hair: 1.3, head: -0.55, reach: [1, 1.06], feet: [64, 60] }

/** omuz dash'i: öne eğik hamle, yakın kol göğse kıvrık (omuz önde), uzak kol geride */
export const SHOULDER_DASH: Pose = { legs: [[-44, 10], [24, 70]], arms: [[-60, -40], [40, -70]], lean: -1.8, tilt: 0.55, hair: 1, head: 0.12, twist: 1, feet: [50, 30] }

/**
 * Kapaktaki gösteri (14 Aralık 2026, kullanıcı: "karakterler kendi detayları olabilir, Lina'nın taklası çok havalı"):
 * terastaki yolcu döngüde bir kez kendi hamlesini yapar. Lina çömelip yükselir ve havada öne takla atar, Teo omuz hamlesiyle
 * öne atılıp yerine döner, Ayaz horon gibi iki kısa sekme yapar, öbürleri kollarını açıp neşeyle zıplar. Oyundaki
 * pozlar (`POSES`, `TUCK`, `SHOULDER_DASH`) kullanılır; saate bağlı, rastgelelik yok. dy, dx: boyun oranı (yukarı ve ileri +).
 */
const TRICK_T = 1.4
export interface Trick {
  dy: number
  dx: number
  rot: number
  /** havada mı (iz çizimi): 0 yerde .. 1 tepe */
  air: number
  /** iniş anı (0..1, boya ve ayak sesi gibi izler için) */
  land: number
}
/** çömelme, havada kalış ve iniş dilimleri (sn) */
const CROUCH_T = 0.2
const AIR_T = 0.8
const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))
const bell = (u: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, u)))

export function trickInto(look: Look, e: number, base: Pose, tmp: Pose, out: Trick): Pose {
  const mv = moveStyle(look)
  out.dy = 0
  out.dx = 0
  out.rot = 0
  out.air = 0
  out.land = 0
  if (e <= 0 || e >= TRICK_T) return base
  // hazırlık: dizler bükülür
  if (e < CROUCH_T) return lerpPoseInto(tmp, base, POSES.land, 0.8 * bell(e / CROUCH_T / 2))
  const tail = e - CROUCH_T - AIR_T
  if (tail >= 0) {
    // iniş: çöküş söner
    out.land = 1 - tail / (TRICK_T - CROUCH_T - AIR_T)
    return lerpPoseInto(tmp, base, POSES.land, 0.9 * Math.exp(-7 * tail) * bell(0.5 + tail * 2))
  }
  const u = (e - CROUCH_T) / AIR_T
  if (mv.dash === 'shoulder') {
    // Teo: kalabalığı yaran omuz hamlesi; öne atılır, ağır ağır yerine döner
    const k = u < 0.35 ? ease(u / 0.35) : 1 - ease((u - 0.35) / 0.65)
    out.dx = 0.22 * k
    return lerpPoseInto(tmp, base, SHOULDER_DASH, Math.min(1, k * 1.3))
  }
  if (mv.trail === 'bow') {
    // Ayaz: horon gibi iki kısa, tok sekme
    const v = (u * 2) % 1
    out.dy = 0.13 * 4 * v * (1 - v)
    out.air = 4 * v * (1 - v)
    return airPoseInto(tmp, (2 * v - 1) * 320, e)
  }
  const high = mv.flip ? 0.46 : 0.28
  out.dy = high * 4 * u * (1 - u)
  out.air = 4 * u * (1 - u)
  airPoseInto(tmp, (2 * u - 1) * 360, e)
  if (mv.flip) {
    // Lina: tepeye doğru toplanır, havada tam bir öne takla, inişe açılır
    const v = Math.max(0, Math.min(1, (u - 0.14) / 0.72))
    out.rot = Math.PI * 2 * ease(v)
    return lerpPoseInto(tmp, tmp, TUCK, Math.min(1, 1.7 * bell(v)))
  }
  // neşeli zıplayış: kollar göğe açılır
  tmp.arms[0][0] += 110 * out.air
  tmp.arms[1][0] -= 30 * out.air
  tmp.arms[1][1] -= 20 * out.air
  tmp.mood = 'happy'
  return tmp
}
