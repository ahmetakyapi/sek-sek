/**
 * Yolcuya özgü hareket üslubu (11 Aralık 2026): bekleme imzaları `stance.ts`te, burada koşu, zıplama, iniş ve dash'in çizimi.
 * Saf poz kodu: nesne ayırmaz, her şey saate ve fizik durumuna bağlıdır (kare hızından bağımsız, rastgelelik yok). Oyuncu ve
 * Co-op eşi (render.ts heroAnim) ve föy (scripts/art/sheet.cjs) aynı kodu çağırır. Fizik ve çarpışma kutusu değişmez.
 *
 * - Lina (kemancı): hafif ve zarif. Yüksek zıplamanın tepesinde öne takla (`flipAt`), dash'te yatay süzülüş (`GLIDE_DASH`),
 *   inişte sığ çöküş ve küçük bir sekme (`hopAt`), kısa ve sık adım.
 * - Teo (kurye): kalabalığı yararak giden kurye. Dash'te omuz atar gibi öne eğik hamle (`SHOULDER_DASH`), uzun adım, az seken gövde.
 * - Misafir yolcular (12 Aralık 2026) iz bırakır (`trail`, render.ts): Defne'nin dash'inden pul biber, fıstık ve safran
 *   taneleri saçılır, inişte tavadan buhar tüter; Ayaz zıplarken altında iki yay çizgisi kalır, inişi horon gibi tok
 *   basar; Lale'nin dash'i arkasında renk renk boya lekeleri bırakır, inişinde boya damlaları sıçrar.
 */
import type { Look, Pose } from './heroDraw'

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
/** arka arkaya her zıplamada değil: son taklanın başından en az bu kadar sonra (sn) */
export const FLIP_COOL = 1.6
/** takla için tepede altta en az bu kadar boşluk (dünya px): alçak tavanda, kısa düşüşte takla atılmaz */
export const FLIP_ROOM = 30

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
