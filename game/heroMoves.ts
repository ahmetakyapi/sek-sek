/**
 * Yolcuya özgü hareket üslubu (11 Aralık 2026): bekleme imzaları `stance.ts`te, burada koşu, zıplama, iniş ve dash'in çizimi.
 * Saf poz kodu: nesne ayırmaz, her şey saate ve fizik durumuna bağlıdır (kare hızından bağımsız, rastgelelik yok). Oyuncu ve
 * Co-op eşi (render.ts heroAnim) ve föy (scripts/art/sheet.cjs) aynı kodu çağırır. Fizik ve çarpışma kutusu değişmez.
 *
 * - Lina (kemancı): hafif ve zarif. Koşarken tam zıplamanın tepesinde her seferinde öne takla (`wantsFlip`, `flipAt`), dash'te yatay süzülüş (`GLIDE_DASH`),
 *   inişte sığ çöküş ve küçük bir sekme (`hopAt`), kısa ve sık adım.
 * - Teo (kurye): kalabalığı yararak giden kurye. Dash'te omuz atar gibi öne eğik hamle (`SHOULDER_DASH`), uzun adım, az seken gövde.
 * - 19 Aralık 2026: her yolcunun kendi zincir hamlesi (`chainMoveInto`: Uktun kanat kolu, Memo omuz itişi, Teo omuz hamlesi, Defne yarım dönüş, Ayaz horon dizi,
 *   Lale pirouette; takla yalnız Lina'da), koşu eğimi, omurga, fren ve atkı çarpanları. Fizik herkeste aynıdır.
 * - Misafir yolcular (12 Aralık 2026) iz bırakır (`trail`, render.ts): Defne'nin dash'inden pul biber, fıstık ve safran
 *   taneleri saçılır, inişte tavadan buhar tüter; Ayaz zıplarken altında iki yay çizgisi kalır, inişi horon gibi tok
 *   basar; Lale'nin dash'i arkasında renk renk boya lekeleri bırakır, inişinde boya damlaları sıçrar.
 * - Kapak gösterisi (`trickInto`, 14 Aralık 2026): her yolcunun kendi hamlesi; Lina takla, Teo omuz hamlesi, Ayaz horon sekmesi,
 *   Uktun harita ve pusula gülü, Memo zıplayarak özçekim, Defne künefe çevirme, Lale boya yayı (eşya heroDraw `drawTrickProp`).
 *   `armTo` imza hareketleriyle (stance.ts) ortak ters kinematiktir.
 */
import { POSES, SWIRL_FROM, airPoseInto, copyPose, lerpPoseInto, type Look, type Pose } from './heroDraw'

/** the air move a hero chains on the 2nd and later wall jump / chimney hop (render.ts parkourAct): only Lina somersaults */
export type ChainMove = 'flip' | 'swoop' | 'ram' | 'shoulder' | 'turn' | 'horon' | 'pirouette'

export interface MoveStyle {
  /** yüksek zıplamanın tepesinde öne takla */
  flip?: boolean
  /** yatay dash'in pozu */
  dash?: 'glide' | 'shoulder' | 'wind' | 'ram'
  /** adım boyu çarpanı (yalnız çizim) */
  stride: number
  /** koşuda gövdenin sekmesi ve adım basışı çarpanı */
  bob: number
  /** iniş çöküşünün derinliği; `hop` inişte küçük sekme */
  land: number
  hop?: boolean
  /** yolcunun izi (render.ts efektleri): baharat, yay çizgisi ya da boya */
  trail?: 'spice' | 'bow' | 'paint'
  /** the signature chain move on repeated wall jumps and hops */
  chain?: ChainMove
  /** a dash right after a wall jump or hop spins the body once (corkscrew) */
  cork?: boolean
  /** run: constant forward lean on top of the gait (radians) and the multiplier of the lean while accelerating */
  lean?: number
  accLean?: number
  /** spine kicks of landing and take-off (multiplier), the backward lean while braking (radians) */
  spine?: number
  brake?: number
  /** scarf / hair flow multiplier, chimney hop reach multiplier, wall cling jitter multiplier */
  flow?: number
  baca?: number
  cling?: number
}

const PLAIN: MoveStyle = { stride: 1, bob: 1, land: 1 }

/** the seven travellers, each with their own gait, chain move and spine (visual only; physics is identical for everyone) */
const STYLES: Partial<Record<Look, MoveStyle>> = {
  // Uktun: wind-swept cartographer, long light stride, leans into the wind, scarf streams, arms spread like wings in the air
  uktun: { dash: 'wind', chain: 'swoop', cork: true, stride: 1.05, bob: 0.8, land: 0.9, lean: 0.05, accLean: 1.35, spine: 1.15, brake: -0.02, flow: 1.25, baca: 1.15, cling: 1.1 },
  // Memo: heavy, planted; shoulders through the crowd, stiff grip on the wall, deep landing
  memo: { dash: 'ram', chain: 'ram', stride: 0.95, bob: 1.35, land: 1.3, lean: -0.01, accLean: 0.75, spine: 1.3, brake: 0.09, flow: 0.85, baca: 0.85, cling: 0.5 },
  lina: { flip: true, chain: 'flip', cork: true, dash: 'glide', stride: 0.88, bob: 1, land: 0.8, hop: true, lean: 0.02, accLean: 1.1, spine: 0.9, brake: 0.03, flow: 1.1, cling: 1.3 },
  teo: { dash: 'shoulder', chain: 'shoulder', stride: 1.14, bob: 0.5, land: 1.15, lean: 0.07, accLean: 1.2, spine: 1.0, brake: 0.06, flow: 0.9, baca: 0.95, cling: 0.8 },
  defne: { chain: 'turn', cork: true, stride: 1, bob: 1.1, land: 1, trail: 'spice', lean: 0.03, accLean: 1.15, spine: 0.95, brake: 0.02, flow: 1.05, baca: 1.1, cling: 1.2 },
  ayaz: { chain: 'horon', stride: 1.06, bob: 1.3, land: 1.2, trail: 'bow', lean: 0, accLean: 0.9, spine: 1.1, brake: 0.05, flow: 0.95, baca: 1, cling: 0.9 },
  lale: { chain: 'pirouette', cork: true, stride: 0.96, bob: 1, land: 0.9, trail: 'paint', lean: -0.01, accLean: 1, spine: 0.85, brake: 0.01, flow: 1.2, baca: 1.05, cling: 1.15 },
}

export const moveStyle = (look: Look): MoveStyle => STYLES[look] ?? PLAIN

/** taklanın süresi (sn): yüksek zıplamanın tepesinde başlar, inişten önce biter */
export const FLIP_T = 0.36
/** takla için tepede altta en az bu kadar boşluk (dünya px): kısa düşüşte takla yarıda kesilip pozu sıçratmasın */
export const FLIP_ROOM = 30
/** taklanın koşu eşiği (koşu hızının oranı) ve tam zıplama eşiği (kalkış hızının oranı) */
const FLIP_RUN = 0.6
const FLIP_FULL = 0.85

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
  // Gerçek takla (14 Aralık 2026, kullanıcı: "takla animasyonunu iyileştir"): toplanınca dönüş hızlanır (açısal momentum),
  // açılınca yavaşlar; açı yumuşak başlar, ortada hızlı, sonda yavaş biter (smootherstep). Toplanma hızla gelir, ortada sıkı
  // kalır, son üçte birde gövde açılıp ayaklar yere uzanır: iniş pozuna kopmadan akar.
  out[0] = Math.PI * 2 * u * u * u * (u * (u * 6 - 15) + 10)
  const sm = (x: number) => x * x * (3 - 2 * x)
  out[1] = u < 0.2 ? sm(u / 0.2) : u < 0.66 ? 1 : 1 - sm((u - 0.66) / 0.34)
  return out
}

/** karşı duvar bulunmazsa (ya da oyuncu tuşu bırakıp yavaşlarsa) baca hamlesinin en uzun süresi (sn) */
export const BACA_T = 0.36

/** karşı duvara varış: ayaklar öne açılıp duvara basar (taban duvarda, dizler bükük), eller duvara yaslanır */
export const BACA_PLANT: Pose = { legs: [[52, 26], [82, 34]], arms: [[128, 158], [66, 96]], tilt: -0.04, head: 0.1, hair: 0.5, lift: 0.5, feet: [-42, -58], twist: 0.3, gaze: 0.3 }
/** bacadan itiş: yakın el arkada kalan duvarı iter, uzak kol öne açılır; hiçbir kol yüzün önünden geçmez */
export const BACA_KICK: Pose = { legs: [[-44, 6], [56, 92]], arms: [[92, 116], [-74, -46]], lean: 0.6, tilt: 0.12, hair: 0.95, lift: -0.8, feet: [56, 22] }

/**
 * Baca parkuru (21 Aralık 2026, ikinci geçiş): iki duvar arasında üst üste basınca duvardan duvara seken parkur. Eskiden hamle saate
 * bağlıydı; sekiş 0,2 sn'de bittiği için ayaklar duvara hiç varmıyor, gövde bacanın ortasında yüzüyordu. Artık `u` yolun kendisidir
 * (0 eski duvar, 1 karşı duvar), 2 karo ve 4 karo geniş bacada aynı hamle tam duvarda biter: itiş (gidişe yatar), orta yol (dizler
 * toplanır), varış (gövde geri yatar, önce ayaklar basar). Varış açısı aynalanınca bir sonraki itişin başlangıç açısıdır: sekişler
 * tek parça salınım gibi akar. `out`: [yatış (radyan, + öne), toplanma 0..1, ayak basışı 0..1, bize dönüş (yaw) 0..1].
 */
export function bacaAt(u: number, out: [number, number, number, number]): [number, number, number, number] {
  const c = Math.max(0, Math.min(1, u))
  const sm = (x: number) => x * x * (3 - 2 * x)
  const plant = c < 0.5 ? 0 : sm((c - 0.5) / 0.5)
  out[0] = c < 0.25 ? BACA_LEAN + (0.5 - BACA_LEAN) * sm(c / 0.25) : 0.5 - (0.5 + BACA_LEAN) * sm((c - 0.25) / 0.75)
  out[1] = c < 0.15 || c > 0.8 ? 0 : 0.7 * Math.sin((Math.PI * (c - 0.15)) / 0.65)
  out[2] = plant
  out[3] = 0.42 * plant
  return out
}
/** varışta geri yatış, itişin başında aynı açıyla öne yatış (radyan) */
export const BACA_LEAN = 0.24

/**
 * Yön bir karede çevrilirken (baca sekmesi) ekrandaki poz: aynalanınca kol ve bacak yerinde kalsın diye yakın ve uzak yan yer
 * değiştirir, açılar ters işaretlenir. İki açı aynı turda kalır: önkol tek başına dolanırsa dirsek 200° ters döner.
 */
export function mirrorPose(out: Pose, src: Pose): Pose {
  copyPose(out, src)
  for (let i = 0; i < 2; i++) {
    const [up, fore] = src.arms[1 - i]
    out.arms[i][0] = -up
    out.arms[i][1] = -fore
    for (let j = 0; j < 2; j++) out.legs[i][j] = -src.legs[1 - i][j]
  }
  if (out.tilt) out.tilt = -out.tilt
  return out
}

/** İnişte hafif sekme: yere değdikten sonra küçük, sönen bir zıplayış (dünya px, yukarı +) */
export function hopAt(landT: number): number {
  if (landT < 0.06 || landT > 0.42) return 0
  const u = (landT - 0.06) / 0.36
  return Math.sin(Math.PI * u) * 2.2 * (1 - u * 0.4)
}

/** takla sırasında toplanma pozu: dizler göğse, kollar dizleri sarar */
export const TUCK: Pose = { legs: [[112, 162], [124, 166]], arms: [[74, 128], [96, 136]], tilt: 0.45, hair: 1, lift: 0.4, head: 0.32, feet: [34, 28] }

/** süzülüş dash'i: gövde yatay (heroAnim ~70° yatırır), kollar başın önünden ileri uzanır, bacaklar geride birleşik */
export const GLIDE_DASH: Pose = { legs: [[-8, 6], [2, 14]], arms: [[122, 134], [150, 158]], lean: -1, tilt: 0, hair: 1.3, head: -0.55, reach: [1, 1.06], feet: [64, 60] }

/** omuz dash'i: öne eğik hamle, yakın kol göğse kıvrık (omuz önde), uzak kol geride */
export const SHOULDER_DASH: Pose = { legs: [[-44, 10], [24, 70]], arms: [[-60, -40], [40, -70]], lean: -1.8, tilt: 0.55, hair: 1, head: 0.12, twist: 1, feet: [50, 30] }

/** omuzdan bileğe iki kemikli ters kinematik (heroDraw ile aynı uzunluklar, `r` kolun kısalması): [üst kol, ön kol] açısı, derece */
const UPPER = 16
const FORE = 14
function reachArm(sx: number, sy: number, hx: number, hy: number, elbow: 1 | -1, r: number, out: [number, number]) {
  const up = UPPER * r
  const fo = FORE * r
  const dx = hx - sx
  const dy = hy - sy
  const d = Math.max(Math.abs(up - fo) + 0.5, Math.min(up + fo - 0.3, Math.hypot(dx, dy)))
  const cosA = Math.max(-1, Math.min(1, (up * up + d * d - fo * fo) / (2 * up * d)))
  const a1 = Math.atan2(dx, dy) + elbow * Math.acos(cosA)
  const ex = sx + Math.sin(a1) * up
  const ey = sy + Math.cos(a1) * up
  out[0] = (a1 * 180) / Math.PI
  out[1] = (Math.atan2(hx - ex, hy - ey) * 180) / Math.PI
  return out
}
const ikBuf: [number, number] = [0, 0]
/** omuz yüksekliği (heroDraw drawHero: bel hizasına göre; omuz dönüşü kolun açısıyla en çok 1,6 birim kayar) */
const SHOULDER_Y = -22
/**
 * Kolu bel hizasına göre (hx, hy) bileğine `u` ağırlığıyla götürür (imza hareketi ve kapak gösterisi). shift: omzun ileri
 * kayması (göğüs dönüşü), r: kolun kısalması (bize doğru uzanan kol).
 */
export function armTo(out: [number, number], near: boolean, hx: number, hy: number, elbow: 1 | -1, u: number, shift = 0, r = 1) {
  reachArm((near ? 5.6 : -2.4) + shift, SHOULDER_Y, hx, hy, elbow, r, ikBuf)
  out[0] += (ikBuf[0] - out[0]) * u
  out[1] += (ikBuf[1] - out[1]) * u
}

/**
 * Kapaktaki gösteri (14 Aralık 2026, kullanıcı: "karakterler kendi detayları olabilir, Lina'nın taklası çok havalı"; aynı gün
 * ikinci geçiş: "her karakterin kendi hareketi olsun"): terastaki yolcu döngüde bir kez kendi hamlesini yapar.
 * - Lina çömelip yükselir ve havada öne takla atar; Teo omuz hamlesiyle öne atılıp yerine döner; Ayaz horon gibi iki kısa,
 *   tok sekme yapar.
 * - Uktun (Haritacı) zıplarken haritayı önünde açar, ayağının altında pusula gülü belirir, iğnesi dönüp ileriyi gösterir (`map`).
 * - Memo zıplayıp telefonu havaya kaldırır, tepede flaşla bir özçekim yapar, öbür eliyle zafer işareti (`selfie`).
 * - Defne künefe tavasını bir silker: künefe havada bir tur döner, tavaya geri oturur (`pan`).
 * - Lale fırçayı arkadan öne, başının üstüne doğru savurur; ardında dört renkli bir boya yayı kalır, inişte damlalar (`swirl`).
 * Oyundaki pozlar (`POSES`, `TUCK`, `SHOULDER_DASH`) kullanılır; eşya ve iz heroDraw `drawTrickProp`ta. Saate bağlı,
 * rastgelelik yok, tampona yazar. dy, dx: boyun oranı (yukarı ve ileri +).
 */
export const TRICK_T = 1.4
type TrickFx = 'map' | 'selfie' | 'pan' | 'swirl'
export interface Trick {
  dy: number
  dx: number
  rot: number
  /** havada mı (iz çizimi): 0 yerde .. 1 tepe */
  air: number
  /** iniş anı (0..1, boya ve ayak sesi gibi izler için) */
  land: number
  /** yolcunun gösteri eşyası (yoksa eşyasız) ve eşyanın zarfı 0..1 */
  fx?: TrickFx
  w: number
  /** eşyanın yeri (bel hizasına göre, çizim birimi), açısı (radyan) ve eşyaya özgü değer (harita açılışı, flaş, künefenin yüksekliği, boya yayının saydamlığı) */
  px: number
  py: number
  pa: number
  pk: number
}
export const newTrick = (): Trick => ({ dy: 0, dx: 0, rot: 0, air: 0, land: 0, w: 0, px: 0, py: 0, pa: 0, pk: 0 })
const FX: Partial<Record<Look, TrickFx>> = { uktun: 'map', memo: 'selfie', defne: 'pan', lale: 'swirl' }
/** zıplayışın yüksekliği (boyun oranı) */
const HIGH: Record<TrickFx, number> = { map: 0.2, selfie: 0.3, pan: 0, swirl: 0.22 }
/** çömelme, havada kalış ve iniş dilimleri (sn) */
const CROUCH_T = 0.2
const AIR_T = 0.8
const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))
const bell = (u: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, u)))
const clamp01 = (u: number) => Math.max(0, Math.min(1, u))
const smooth = (u: number) => u * u * (3 - 2 * u)
/** Lale'nin fırça kolu: dümdüz, arkadan (`SWIRL_FROM`) öne ve yukarı savrulur; derece, 0 aşağı, + ileri */
const SWIRL_TO = 140
/** Defne: künefe bu anlar arasında havada, tepesi tavadan bu kadar yukarıda (çizim birimi) */
const TOSS_AT = 0.32
const CATCH_AT = 1.06
const TOSS_H = 40

export function trickInto(look: Look, e: number, base: Pose, tmp: Pose, out: Trick): Pose {
  const mv = moveStyle(look)
  const fx = FX[look]
  out.dy = 0
  out.dx = 0
  out.rot = 0
  out.air = 0
  out.land = 0
  out.fx = fx
  out.w = 0
  out.pk = 0
  if (e <= 0 || e >= TRICK_T) return base
  let body: Pose
  const tail = e - CROUCH_T - AIR_T
  const u = (e - CROUCH_T) / AIR_T
  if (e < CROUCH_T) {
    // hazırlık: dizler bükülür
    body = lerpPoseInto(tmp, base, POSES.land, 0.8 * bell(e / CROUCH_T / 2))
  } else if (tail >= 0) {
    // iniş: çöküş söner
    out.land = 1 - tail / (TRICK_T - CROUCH_T - AIR_T)
    body = lerpPoseInto(tmp, base, POSES.land, 0.9 * Math.exp(-7 * tail) * bell(0.5 + tail * 2))
  } else if (mv.dash === 'shoulder') {
    // Teo: kalabalığı yaran omuz hamlesi; öne atılır, ağır ağır yerine döner
    const k = u < 0.35 ? ease(u / 0.35) : 1 - ease((u - 0.35) / 0.65)
    out.dx = 0.22 * k
    return lerpPoseInto(tmp, base, SHOULDER_DASH, Math.min(1, k * 1.3))
  } else if (mv.trail === 'bow') {
    // Ayaz: horon gibi iki kısa, tok sekme; her sekmede bir diz kalkar, kollar iki yana aşağı uzanıp omuzla titrer
    // (imzadaki horonun aynısı, eller yüzün önünden geçmez)
    const v = (u * 2) % 1
    const hop = u < 0.5 ? 0 : 1
    out.dy = 0.13 * 4 * v * (1 - v)
    out.air = 4 * v * (1 - v)
    const b = airPoseInto(tmp, (2 * v - 1) * 320, e)
    const sh = Math.sin(e * Math.PI * 2 * 7)
    const k = smooth(clamp01(Math.min(u / 0.15, (1 - u) / 0.12)))
    armTo(b.arms[0], false, -13 + sh * 0.6, -4 + sh * 1.8, 1, k)
    armTo(b.arms[1], true, 18 + sh * 0.6, -4 - sh * 1.8, -1, k)
    const leg = b.legs[hop]
    leg[0] += (34 - leg[0]) * out.air
    leg[1] += (70 - leg[1]) * out.air
    b.twist = 0.6 * sh * k
    b.mood = 'happy'
    return b
  } else if (fx === 'pan') {
    // Defne yerinde kalır: tavayı silkip künefeyi izler
    body = lerpPoseInto(tmp, base, POSES.land, 0.25 * bell(u * 3))
  } else {
    const high = fx ? HIGH[fx] : mv.flip ? 0.46 : 0.28
    out.dy = high * 4 * u * (1 - u)
    out.air = 4 * u * (1 - u)
    body = airPoseInto(tmp, (2 * u - 1) * 360, e)
    if (mv.flip) {
      // Lina: tepeye doğru toplanır, havada tam bir öne takla, inişe açılır
      const v = Math.max(0, Math.min(1, (u - 0.14) / 0.72))
      out.rot = Math.PI * 2 * ease(v)
      return lerpPoseInto(tmp, tmp, TUCK, Math.min(1, 1.7 * bell(v)))
    }
  }
  if (!fx) {
    // eşyasız neşeli zıplayış: kollar göğe açılır
    if (e >= CROUCH_T && tail < 0) {
      body.arms[0][0] += 110 * out.air
      body.arms[1][0] -= 30 * out.air
      body.arms[1][1] -= 20 * out.air
      body.mood = 'happy'
    }
    return body
  }
  return propInto(fx, e, body, out)
}

/** kolun açılarından avucun yeri (bel hizasına göre; heroDraw drawArm: bilekten PALM 3 ileride). Tampona yazar */
const palmBuf: [number, number] = [0, 0]
function palmOf(arm: readonly [number, number], near: boolean, shift = 0) {
  const r1 = (arm[0] * Math.PI) / 180
  const r2 = (arm[1] * Math.PI) / 180
  palmBuf[0] = (near ? 5.6 : -2.4) + shift + Math.sin(r1) * UPPER + Math.sin(r2) * (FORE + 3)
  palmBuf[1] = SHOULDER_Y + Math.cos(r1) * UPPER + Math.cos(r2) * (FORE + 3)
  return palmBuf
}

/** gösteri eşyası: kollar eşyaya gider (bütün gösteri boyunca yumuşak zarfla), eşyanın yeri ve değeri `out`a yazılır */
function propInto(fx: TrickFx, e: number, p: Pose, out: Trick): Pose {
  const w = smooth(clamp01(Math.min(e / 0.22, (TRICK_T - e) / 0.22)))
  out.w = w
  const [far, near] = p.arms
  if (fx === 'map') {
    // harita iki elin arasında, göğsün önünde açılır (yüzün altında kalır); pusula gülü yerde belirir, iğne döner
    const open = smooth(clamp01((e - 0.22) / 0.36)) * w
    armTo(far, false, 10.4, -16.4, -1, w)
    armTo(near, true, 12 + 15 * open, -18 - 5 * open, -1, w)
    const [fx0, fy0] = palmOf(far, false)
    const [nx, ny] = palmOf(near, true)
    out.px = (fx0 + nx) / 2
    out.py = (fy0 + ny) / 2 - 2
    out.pa = Math.atan2(ny - fy0, Math.max(4, nx - fx0)) * open
    out.pk = open
    p.head = (p.head ?? 0) + 0.16 * w
    p.gaze = 0.7 * w
    if (open > 0.6) p.mood = 'happy'
  } else if (fx === 'selfie') {
    // yakın kol telefonu öne-yukarı kaldırır, ekran yüze dönük; tepede flaş; uzak el arkada zafer işareti
    const up = smooth(clamp01((e - 0.12) / 0.3))
    armTo(near, true, 13 + 12 * up, -30 - 16 * up, -1, w)
    armTo(far, false, -11, -30 - 10 * up, 1, w)
    const [hx, hy] = palmOf(near, true)
    out.px = hx + 1
    out.py = hy - 3.4
    out.pa = -0.5 - 0.4 * up
    out.pk = Math.max(0, 1 - Math.abs(e - 0.62) / 0.1)
    p.head = (p.head ?? 0) - 0.12 * up * w
    p.gaze = 0.8 * w
    if (out.pk > 0.3) p.blink = true
    if (e > 0.5) p.mood = 'happy'
  } else if (fx === 'pan') {
    // iki el tavada; silkişte tava kalkar, künefe havada bir tur döner (yandan bakınca ince bir çizgiye döner), tavaya oturur
    const jerk = bell((e - TOSS_AT + 0.08) / 0.2) - 0.5 * bell((e - CATCH_AT + 0.04) / 0.2)
    const fly = clamp01((e - TOSS_AT) / (CATCH_AT - TOSS_AT))
    armTo(far, false, 11.6, -17 - 3 * jerk, -1, w)
    armTo(near, true, 15.6, -18.4 - 4 * jerk, -1, w)
    const [hx, hy] = palmOf(near, true)
    out.px = hx + 7.6
    out.py = hy - 1.4
    // künefe havada bir tur döner (pa), tepesi pk; baharat havada saçılır
    out.pa = fly > 0 && fly < 1 ? Math.PI * 2 * ease(fly) : 0
    out.pk = fly > 0 && fly < 1 ? TOSS_H * 4 * fly * (1 - fly) : 0
    out.air = out.pk / TOSS_H
    p.head = (p.head ?? 0) + (0.12 - 0.34 * out.air) * w
    p.gaze = 0.6 * w
    if (e > CATCH_AT) p.mood = 'happy'
  } else {
    // dümdüz kol arkadan öne-yukarı savrulur; uzak kol dengede geride
    const sw = smooth(clamp01((e - 0.12) / 0.86))
    const a = SWIRL_FROM + (SWIRL_TO - SWIRL_FROM) * sw
    near[0] += (a - near[0]) * w
    near[1] += (a - near[1]) * w
    armTo(far, false, -15, -12, 1, w)
    out.pa = a
    out.pk = clamp01(Math.min(sw * 6, (TRICK_T - e) / 0.4))
    p.head = (p.head ?? 0) - 0.1 * sw * w
    p.gaze = 0.6 * w
    if (sw > 0.4) p.mood = 'happy'
  }
  return p
}

/**
 * Parkour flourishes and in-character poses (18 Dec 2026, visual only: no physics or hitbox change). Pure pose data and
 * allocation-free helpers; render.ts `heroAnim` picks them from the hero state, so every hero and outfit shares them.
 */
/** how long a chain of air actions stays alive (s): wall jump to wall jump, chimney hop, dash after a wall jump */
export const PARKOUR_WIN = 1.15
/** corkscrew: a dash within this long after a wall jump or hop spins the body about its travel axis once */
export const CORK_WIN = 0.5

/** kong vault: both hands planted ahead and low, knees driven through, head up toward the landing */
export const KONG: Pose = { legs: [[98, 132], [114, 136]], arms: [[80, 62], [94, 70]], tilt: 0.5, hair: 0.9, lift: -0.2, head: -0.3, feet: [34, 28], reach: [1.08, 1.08], gaze: 0.5 }
/** side vault: near hand planted on the obstacle, near leg swings over, far leg trails behind */
export const VAULT: Pose = { legs: [[-30, 66], [86, 128]], arms: [[-46, -20], [54, 30]], tilt: 0.36, hair: 0.9, lift: -0.2, head: -0.2, twist: 0.5, feet: [30, 24], gaze: 0.4 }
/** pushing against a wall on the ground: arms straight ahead at shoulder height, rear leg driving */
export const PUSH: Pose = { legs: [[-36, 16], [24, 34]], arms: [[92, 96], [102, 104]], lean: 1.4, tilt: 0.3, head: -0.06, feet: [44, 0], ground: true, hair: 0.2, reach: [1.04, 1.04] }
/** standing on a moving funicular cabin: wide braced stance, one hand out for balance, one gripping */
export const RIDE: Pose = { legs: [[16, 30], [-12, 24]], arms: [[-58, -26], [24, 10]], tilt: -0.06, head: 0.02, ground: true, hair: 0.3, feet: [0, 0] }

/**
 * Wall-run hint (sliding up the wall after a dash into it): legs take alternating quick steps on the wall, arms reach up.
 * `ph` is the step phase (cycles); `out` gets the wall pose with the alternation on top.
 */
export function wallRunInto(out: Pose, ph: number): Pose {
  copyPose(out, POSES.wall)
  const s = Math.sin(ph * Math.PI * 2)
  out.legs[0][0] = 44 + 32 * s
  out.legs[0][1] = 70 - 22 * s
  out.legs[1][0] = 44 - 32 * s
  out.legs[1][1] = 70 + 22 * s
  out.arms[0][0] += 8 * s
  out.arms[1][0] -= 10 * s
  out.tilt = 0.08
  return out
}

/**
 * Teetering at a ledge: arms windmill, weight rocks back from the drop. `side` is +1 when the front foot hangs over the edge,
 * -1 when the back foot does. `t` is the clock (s).
 */
export function teeterInto(out: Pose, base: Pose, t: number, side: number, k: number): Pose {
  const a = Math.sin(t * 8.4)
  out.legs[0][0] += (-8 * side - out.legs[0][0]) * k * 0.5
  out.legs[1][0] += (14 * side - out.legs[1][0]) * k * 0.5
  out.arms[0][0] += (72 + 46 * a - out.arms[0][0]) * k
  out.arms[0][1] += (34 + 18 * a - out.arms[0][1]) * k
  out.arms[1][0] += (72 - 46 * a - out.arms[1][0]) * k
  out.arms[1][1] += (34 - 18 * a - out.arms[1][1]) * k
  out.tilt = (base.tilt ?? 0) + (-0.2 * side + 0.05 * a) * k
  out.head = (base.head ?? 0) + (0.12 * side + 0.04 * a) * k
  out.gaze = (base.gaze ?? 0) + 0.5 * side * k
  out.hair = Math.max(out.hair ?? 0, 0.5 * k)
  return out
}

/**
 * Jimnastik çubuğu (contraptions.ts BAR): eller `grip`teki gibi çubukta. `ang` dönüş yönünde ölçülen açı (rad, 0 çubuğun altı, artı ileri), `fwd` 1:
 * yüzü dönüş yönünde. Alttan geçerken gövde gerilir, yükselirken bacaklar öne katlanır (ayaklar çeker), tepede düzleşir, inerken geride kalır.
 */
export function barPoseInto(out: Pose, grip: Pose, ang: number, fwd: number): Pose {
  copyPose(out, grip)
  const up = Math.sin(ang) * fwd
  const pike = Math.max(0, up)
  const trail = Math.max(0, -up)
  out.legs[0][0] = 2 + 26 * pike - 26 * trail
  out.legs[0][1] = 8 + 10 * pike + 30 * trail
  out.legs[1][0] = 8 + 34 * pike - 18 * trail
  out.legs[1][1] = 12 + 26 * pike + 38 * trail
  out.head = -0.1 + 0.22 * pike - 0.14 * trail
  out.hair = 0.75
  out.lift = -0.3 * Math.cos(ang)
  return out
}

/** wonders.ts: rayda kayak çömelişi (kollar geride dengede), topun içinde dimdik, toptan uçarken gergin gövde, baloncukta bağdaş */
const SKI: Pose = { legs: [[40, 84], [54, 92]], arms: [[-66, -34], [40, 84]], tilt: 0.36, head: -0.2, ground: true, hair: 1.1, lift: 0.1, feet: [0, 0], gaze: 0.6 }
export const LOADED: Pose = { legs: [[-2, 2], [3, 4]], arms: [[-3, 3], [6, 10]], tilt: 0, head: -0.06, hair: 0.2, feet: [30, 30], gaze: 0.5 }
export const SHOT: Pose = { legs: [[-8, 4], [6, 16]], arms: [[134, 172], [-20, -30]], twist: -0.6, hair: 1.3, lift: -1, tilt: 0, head: -0.14, reach: [1.24, 1], feet: [60, 54], gaze: 0.8 }
const LOTUS_SIT: Pose = { legs: [[66, 138], [84, 128]], arms: [[-34, 46], [30, 78]], tilt: 0.02, head: -0.04, hair: 0.35, lift: -0.3, feet: [40, 30], palm: 1, mood: 'happy' }

/** Rayda yolu kapanan yolcu: doğrulur, topuklarına yaslanır, bir eli engelde */
const SKI_HELD: Pose = { legs: [[-10, 14], [30, 40]], arms: [[-30, 14], [74, 88]], tilt: -0.1, head: -0.04, ground: true, hair: 0.4, feet: [0, 0], gaze: 0.6, palm: 1 }

/** Kayan yolcu: inişte (`down` 0..1) gövde alçalıp öne uzanır, çıkışta doğrulur; kollar dengede ağır ağır salınır. `held` (0..1): engele tutunuş */
export function skiInto(out: Pose, down: number, t: number, held = 0): Pose {
  copyPose(out, SKI)
  const w = Math.sin(t * 3)
  out.legs[0][0] += 14 * down
  out.legs[0][1] += 26 * down
  out.legs[1][0] += 12 * down
  out.legs[1][1] += 22 * down
  out.arms[0][0] += 7 * w - 12 * down
  out.arms[0][1] += 9 * w
  out.arms[1][0] -= 6 * w
  out.tilt = 0.36 + 0.16 * down
  return held > 0.01 ? lerpPoseInto(out, out, SKI_HELD, held) : out
}

/** Balon sepetindeki yolcu: bir eli sepetin kenarında, öteki alevin ipinde; alev yanarken (`burn` 0..1) ipi çeker */
export function basketInto(out: Pose, burn: number, t: number): Pose {
  copyPose(out, BASKET)
  const w = Math.sin(t * 1.9)
  out.arms[1][0] += 3 * w - 16 * burn
  out.arms[1][1] += 3 * w - 22 * burn
  out.arms[0][0] += 4 * w
  out.head = -0.1 - 0.12 * burn
  return out
}
const BASKET: Pose = { legs: [[-4, 4], [6, 10]], arms: [[-34, 38], [152, 172]], tilt: 0.02, head: -0.1, hair: 0.3, feet: [4, 4] }
/** Mochinin altında: iki eli başının üstünde hamura gömülü, bacaklar sarkar */
export const DANGLE: Pose = { legs: [[-6, 26], [16, 44]], arms: [[164, 174], [-166, -174]], reach: [1.15, 1.15], tilt: 0.02, head: -0.16, hair: 0.3, feet: [44, 36], palm: 1 }
/** Mochinin yan yüzünde: sırtı hamurda, dizler toplu, kollar geride; sıçramaya hazır */
export const STUCK: Pose = { legs: [[38, 74], [58, 92]], arms: [[-58, -36], [-34, -14]], tilt: 0.1, head: 0.02, hair: 0.4, feet: [30, 26], palm: 1 }

/** Baloncuktaki yolcu: bağdaş kurar, elleri dizlerinde açık, ağır ağır salınır; dönmek isteyince (`steer` -1..1) o yana uzanır */
export function bubbleInto(out: Pose, steer: number, t: number): Pose {
  copyPose(out, LOTUS_SIT)
  const w = Math.sin(t * 2.1)
  out.arms[0][0] -= 5 * w
  out.arms[1][0] += 5 * w + 26 * Math.max(0, steer)
  out.arms[1][1] += 14 * Math.max(0, steer)
  out.tilt = 0.02 + 0.12 * steer
  out.head = -0.04 + 0.05 * w
  return out
}

/** swoop (Uktun): arms spread like wings, body stretched along the wind, legs trailing */
const SWOOP: Pose = { legs: [[-26, 20], [-8, 40]], arms: [[-125, -105], [138, 112]], lean: -0.6, tilt: 0.34, hair: 1.3, head: -0.2, lift: 0.6, feet: [50, 44], reach: [1.05, 1.08], palm: 1 }
/** ram (Memo): compact, fists forward, knees driving, head down behind the shoulders */
const RAM: Pose = { legs: [[52, 78], [10, 44]], arms: [[84, 108], [96, 118]], tilt: 0.42, hair: 0.7, head: 0.18, lean: -0.8, feet: [30, 24], palm: 0 }
/** turn (Defne): one leg kicks out, arms open, the shoulders swing round toward us */
const TURN: Pose = { legs: [[58, 48], [-40, 36]], arms: [[-78, -52], [86, 60]], tilt: 0.12, hair: 1.1, head: -0.1, twist: 1, feet: [36, 40], mood: 'happy', palm: 1 }
/** horon (Ayaz): near knee up, the far leg planted, arms down and shaking, a grin */
const HORON: Pose = { legs: [[4, 18], [106, 108]], arms: [[-14, -6], [16, -6]], tilt: 0, hair: 0.5, head: 0.04, feet: [44, 8], mood: 'happy' }
/** pirouette (Lale): arms overhead in a ring, one leg tucked to the knee, on the toes */
const PIROUETTE: Pose = { legs: [[-4, 6], [64, 84]], arms: [[162, 170], [-168, -176]], tilt: -0.02, hair: 1, head: -0.1, feet: [62, 54], mood: 'happy', palm: 1 }
/** wind dash (Uktun): the body slants forward (heroAnim adds ~55°), chin up, arms and scarf stream straight back, legs trail */
export const WIND_DASH: Pose = { legs: [[-26, 10], [2, 30]], arms: [[-62, -44], [-44, -24]], lean: -1.2, tilt: 0.04, hair: 1.3, head: -0.5, lift: -1.2, feet: [54, 40], palm: 1 }
/** ram dash (Memo): both fists forward, wide driving stance */
export const RAM_DASH: Pose = { legs: [[-52, 10], [30, 62]], arms: [[88, 104], [98, 108]], lean: -1.4, tilt: 0.5, hair: 0.8, head: 0.14, feet: [48, 26], palm: 0 }

/** result of a chain move: extra rotation (rad, + forward), width and height scale, dy (px up -), dx (px) */
export interface ChainFx {
  rot: number
  kx: number
  ky: number
  dy: number
  dx: number
  /** volumetric three-quarter turn (0 side .. 1, drawHero `yaw`); the width never drops below 0.78 */
  yaw: number
}
export const newChainFx = (): ChainFx => ({ rot: 0, kx: 1, ky: 1, dy: 0, dx: 0, yaw: 0 })

/**
 * The signature move of `kind` at progress `u` (0..1): blends `pose` toward the move's pose into `out` (never aliases `pose`) and
 * writes the body effect to `fx`. `odd` alternates the side on repeated moves. Pure and allocation-free; the envelope is zero at both
 * ends so the move starts from and returns to the underlying air pose without a pop.
 */
export function chainMoveInto(kind: ChainMove, u: number, odd: boolean, pose: Pose, out: Pose, fx: ChainFx): Pose {
  const b = bell(u)
  const w = smooth(clamp01(Math.min(u / 0.25, (1 - u) / 0.3)))
  const s = odd ? 1 : -1
  fx.rot = 0
  fx.kx = 1
  fx.ky = 1
  fx.dy = 0
  fx.dx = 0
  fx.yaw = 0
  switch (kind) {
    case 'swoop':
      fx.rot = 0.5 * b
      fx.kx = 1 + 0.08 * b
      fx.ky = 1 - 0.05 * b
      return lerpPoseInto(out, pose, SWOOP, w)
    case 'ram':
      fx.rot = 0.22 * b
      fx.kx = 1 + 0.06 * b
      fx.ky = 1 - 0.1 * b
      return lerpPoseInto(out, pose, RAM, w)
    case 'shoulder':
      fx.rot = 0.34 * b
      fx.dx = 1.2 * b
      fx.kx = 1 + 0.1 * b
      return lerpPoseInto(out, pose, SHOULDER_DASH, w * 0.9)
    case 'turn':
      // swings round to a three-quarter view and back (volumetric yaw, never a sliver), the lean sways with it
      fx.rot = 0.28 * s * Math.sin(Math.PI * u)
      fx.yaw = b
      fx.kx = 1 - 0.2 * b
      return lerpPoseInto(out, pose, TURN, w)
    case 'horon':
      fx.dy = -2.2 * b
      fx.rot = 0.05 * s * Math.sin(Math.PI * 4 * u) * w
      lerpPoseInto(out, pose, HORON, w)
      out.arms[0][0] += 7 * Math.sin(u * Math.PI * 14) * w
      out.arms[1][0] -= 7 * Math.sin(u * Math.PI * 14) * w
      return out
    case 'pirouette': {
      // two spins: the body comes round to three quarters and back twice (volumetric yaw, width stays >= 78%, no mirror flip)
      const sp = 0.5 - 0.5 * Math.cos(Math.PI * 4 * u)
      fx.yaw = sp
      fx.kx = 1 - 0.22 * sp
      fx.dy = -1.6 * b
      return lerpPoseInto(out, pose, PIROUETTE, w)
    }
    default:
      return copyPose(out, pose)
  }
}
