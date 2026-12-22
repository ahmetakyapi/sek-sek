/**
 * Elle çizilmiş görünümlü oyuncu karakterleri: vektör eğrilerle, ekran çözünürlüğünde.
 * Mürekkep dış hat + düz renk + tek kademe gölge (ışık sol üstten). Kafa, yüz ve gövde aynı
 * yan profilden çizilir; kol ve bacaklar eklem açılarıyla (dikeyden derece, + ileri) döner.
 * Birim: karakter boyu ~100 birim, ayak tabanı orta noktası (0, 0), y yukarı eksi.
 */
import type { CharacterId } from './characters'
import type { Npc } from './types'
import type { Trick } from './heroMoves'
import type { TurnChain } from './turnChain'
import { HEAD_SHAPE, SCARF_SHAPE, TORSO_SHAPE, newYawCtx } from './yawWarp'
import { COVERS_HEAD, NO_KIT, ON_HEAD, type AccessoryId, type Kit } from './accessories'
import { drawFaceItem, drawHeadItem, drawHeroBack, drawHeroBackFront, heroHead, within, yarnPom } from './accessoryDraw'
import { clipUnderHat, drawHairBack, drawHairTop, hatSeat, seatHat } from './hairDraw'
import { BOTTOM_COLORS, EYE_COLORS, HAIR_COLORS, HAIR_STYLES, OUTFIT_COLORS, OWN_HAIR, SKIN_TONES, colorOf, light, lum, shade, tonesOf, type Back, type Expr, type Front, type LookPrefs, type Pattern } from './looks'

export type Look = CharacterId | Npc['look']

const HERO_LOOKS: ReadonlySet<Look> = new Set<Look>(['uktun', 'memo', 'lina', 'teo', 'defne', 'ayaz', 'lale'])
/** oynanabilir yolcu kılıkları (Mağaza görünümü yalnız bunlara işlenir) */
export const isHeroLook = (look: Look) => HERO_LOOKS.has(look)

export interface Pose {
  /** [uyluk açısı, diz bükümü] uzak ve yakın bacak */
  legs: [[number, number], [number, number]]
  /** [üst kol, ön kol] mutlak açılar, uzak ve yakın kol */
  arms: [[number, number], [number, number]]
  lean?: number
  /** yerdeyse taban zemine oturtulur */
  ground?: boolean
  bob?: number
  /** saçın geriye savrulması (0 sarkık .. 1,3 dümdüz geride) */
  hair?: number
  /** üst gövdenin kalçadan öne eğilmesi (radyan, + ileri); bacaklar eğilmez */
  tilt?: number
  /** atkı ucunun ve saç uçlarının dikey savrulması (-1 aşağı çekilir: yükseliş · 1 yukarı kalkar: düşüş) */
  lift?: number
  blink?: boolean
  /** Uzak ve yakın kolun uzunluk çarpanı. Asılma ve dash sırasında her kol bağımsız esner. */
  reach?: [number, number]
  /** Parmakların açılması (0 yumruk, 1 uçuşta açık el). */
  palm?: number
  /** neşeli yüz (amblem, paylaşım görseli ve imza hareketleri): yüksek kavisli kaş, iri göz, açık gülümseme */
  mood?: 'happy'
  /** başın gövdeden bağımsız dönüşü (radyan, + öne): etrafa bakınma, esneme */
  head?: number
  /** bakış yönü -1 geri .. 1 ileri (göz bebekleri kayar) */
  gaze?: number
  /** ağız: 'yawn' esneme (açık ağız, kapalı göz) */
  mouth?: 'yawn'
  /** omuzların kalçaya göre dönüşü (-1..1, + yakın omuz öne): koşuda göğüs adımın tersine döner, kollar omuzdan salınır */
  twist?: number
  /** ayak tabanının zemine göre açısı (derece, + burun aşağı): topuk-parmak basışı; yoksa `footOf` türetir */
  feet?: [number, number]
  /** sırt eşyasının (çanta, saz, kanat, jet) ikincil salınımı: yürürken gövdeyi geriden izler; yoksa yakın uyluktan türer */
  sway?: number
  /**
   * Yolcunun imza bekleme hareketi (stance.ts `SIGNATURE`): 0..1 zarf. Kılığın rol eşyası elde çizilir: kemancıda keman ve yay
   * (notalar süzülür), kuryede fotoğraf makinesi (deklanşörde kısa flaş). 0 ya da yoksa yok
   */
  play?: number
  /** imza hareketinin başından geçen süre (sn): yayın gidip gelişi, notaların ve flaşın saati */
  playT?: number
  /**
   * Standing stance only (stance.ts): hands tucked away so the front and back views can hide them. 'pocket': hands in the hip
   * pockets, 'behind': hands clasped behind the back. Cleared as soon as an idle move or signature takes the arms.
   */
  hands?: 'pocket' | 'behind' | 'hip' | 'cross' | 'chin'
}

export const INK = '#22161f'
/** dış hat kalınlığı (çizim biriminde): boss’lar dünya pikseliyle çizildiği için inceltir */
let inkW = 3.2
export function setInkWidth(w: number) {
  inkW = w
}
/** geçerli dış hat kalınlığı: ölçeklenen alt çizimler (accessoryDraw sırt eşyaları portrede) kalınlığı korusun diye */
export const getInkWidth = () => inkW

interface Skin {
  skin: string
  skinS: string
  blush: string
  hair: string
  hairS: string
  hairL: string
  iris: string
  coat: string
  coatS: string
  coatL: string
  shirt: string
  scarf: string
  scarfS: string
  pants: string
  pantsS: string
  boot: string
  bootS: string
  brow: string
  beard?: string
  beardS?: string
  /** kısa, bakımlı sakal (Memo): çene hattını saran düz tonlu şerit ve ince bıyık; ağız açıkta kalır */
  trim?: string
  trimS?: string
  /** kıvırcık, alna düşen saç (genç) */
  curly?: boolean
  /** perçemli, taranmış saç (Uktun); `front` verilmişse onun yerine geçer */
  fringe?: boolean
  /** kadın yüzü: kirpikli göz, ince kaş (saç stilinden bağımsız) */
  fem?: boolean
  /** Mağaza saç stili: ön saç biçimi ve arka saç; boşsa kılığın kendi saçı */
  front?: Front
  back?: Back
  /** Mağaza ifadesi ve kıyafet deseni (desen rengi `patC`) */
  expr?: Expr
  pat?: Pattern
  patC?: string
  mustache?: string
  hat?: 'kasket' | 'yazma' | 'toque' | 'kalpak' | 'beret'
  hatC?: string
  hatS?: string
  /** atkısız */
  bare?: boolean
  /** kapitone mont: gövdede dilim dikişleri (Uktun) */
  quilt?: boolean
  /** dize kadar inen giysi (etek, cübbe, kepenek) */
  robe?: boolean
  prop?: 'apron' | 'staff' | 'saz'
  /** önlüğün kenar şeridi (Defne): varsa önlük koşarken savrulur */
  apronTrim?: string
  leatherApron?: boolean
  /**
   * rolünü anlatan eşya (sırt yuvası boşken): haritacıda harita tüpü, telefoncuda omuz çantası, kemancıda keman kutusu,
   * kuryede kurye çantası ve boynunda fotoğraf makinesi (makine sırt yuvasından bağımsız hep boyunda), aşçı çırağında
   * kalçada bakır tava, kemençecide sırtta kemençe, ressamda fırçalı bez çanta
   */
  role?: 'tube' | 'satchel' | 'violin' | 'courier' | 'pan' | 'kemence' | 'paint'
  /** kılığın kendi baş eşyası: başa bir şey takılmamışsa çizilir (Defne'de bandana, Lale'de lale tokası) */
  own?: AccessoryId
  /** göğüste gümüş düğme dizisi (Ayaz) */
  silver?: boolean
  /** giyside boya lekeleri (Lale) */
  splat?: boolean
  /** palto eteği: belden uyluğun ortasına iner, önde kruvaze düğmeler (Lina) */
  coatTail?: boolean
}

export const LOOKS: Record<Look, Skin> = {
  uktun: {
    skin: '#fbd3b4', skinS: '#e8a98a', blush: 'rgba(240,120,110,0.45)',
    hair: '#512f27', hairS: '#281b22', hairL: '#a8633e', iris: '#7a4a26',
    coat: '#31787a', coatS: '#204351', coatL: '#80b1a1', shirt: '#fbf3e2',
    scarf: '#e54232', scarfS: '#942229', pants: '#43466a', pantsS: '#2b2c4b',
    boot: '#7a4630', bootS: '#4c2a1c', brow: '#46251f', fringe: true, fem: true, back: 'long', quilt: true, role: 'tube',
  },
  memo: {
    skin: '#e2ad84', skinS: '#c08460', blush: 'rgba(200,110,90,0.3)',
    hair: '#3a2a22', hairS: '#211612', hairL: '#5e4636', iris: '#4a2e1c',
    coat: '#2f8d9a', coatS: '#1f6472', coatL: '#58b8c0', shirt: '#f2eee6',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#3e3e4e', pantsS: '#2a2a36',
    boot: '#6a3e2a', bootS: '#3e2418', brow: '#241612',
    trim: '#5c4234', trimS: '#412c22', role: 'satchel',
  },
  // Avrupa Defteri yolcuları (11 Aralık 2026): Viyanalı kemancı (bordo palto, krem atkı, kestane topuz), Lizbonlu kurye
  // (hardal yağmurluk, deniz mavisi bere, kıvırcık siyah saç)
  lina: {
    skin: '#f9d9c0', skinS: '#e2ad92', blush: 'rgba(238,118,112,0.42)',
    hair: '#7a4128', hairS: '#4e2618', hairL: '#a8643e', iris: '#4f6e8e',
    coat: '#8e2c3e', coatS: '#64202e', coatL: '#b84e5e', shirt: '#f4ead8',
    scarf: '#efe2c2', scarfS: '#c4ad84', pants: '#3c3448', pantsS: '#28222f',
    boot: '#4a2c22', bootS: '#2c1a14', brow: '#5a2e1e', fem: true, front: 'side', back: 'bun', coatTail: true, role: 'violin',
  },
  teo: {
    skin: '#d8a07a', skinS: '#b47a56', blush: 'rgba(196,104,86,0.3)',
    hair: '#231d20', hairS: '#120e10', hairL: '#4c424a', iris: '#4a2e1c',
    coat: '#e0a62a', coatS: '#b07818', coatL: '#f6cc5e', shirt: '#f2eee6',
    scarf: '#3b62b4', scarfS: '#26407e', pants: '#44495a', pantsS: '#2e3240',
    boot: '#5e3a24', bootS: '#3a2216', brow: '#1a1416',
    curly: true, front: 'curly', hat: 'beret', hatC: '#1f7894', hatS: '#145468', role: 'courier',
  },
  // Misafir yolcular (12 Aralık 2026): Antakyalı aşçı çırağı (zeytin yeşili iş ceketi, kırmızı benekli bandana, kenarı
  // kırmızı beyaz önlük, kalçada bakır tava), Trabzonlu kemençeci (lacivert ceket, gümüş düğmeler, bordo keşan atkı,
  // sırtta kemençe), İstanbullu sokak ressamı (kot önlük, boya lekeleri, safran atkı, lale tokası, fırçalı bez çanta)
  defne: {
    skin: '#e9b893', skinS: '#c98d68', blush: 'rgba(214,104,88,0.38)',
    hair: '#3a2420', hairS: '#22140f', hairL: '#5e3a2e', iris: '#5a3a22',
    coat: '#5f7d3a', coatS: '#435a26', coatL: '#86a45a', shirt: '#f4ece0',
    scarf: '#c8553a', scarfS: '#963a26', pants: '#4a3a34', pantsS: '#30241f',
    boot: '#6a3a24', bootS: '#40220f', brow: '#2a1810',
    fem: true, front: 'side', back: 'tail', prop: 'apron', apronTrim: '#c8343a', role: 'pan', own: 'bandana',
  },
  ayaz: {
    skin: '#f1c6a2', skinS: '#d29c78', blush: 'rgba(220,112,96,0.34)',
    hair: '#1e1a1e', hairS: '#0e0c0f', hairL: '#443c46', iris: '#3e5a46',
    coat: '#262b40', coatS: '#161a2a', coatL: '#454c6a', shirt: '#f2eee6',
    scarf: '#b0303a', scarfS: '#7a1e28', pants: '#1e1e26', pantsS: '#121218',
    boot: '#22201f', bootS: '#121010', brow: '#141114',
    front: 'wave', back: 'none', role: 'kemence', silver: true,
  },
  lale: {
    skin: '#f8d6bf', skinS: '#dea98e', blush: 'rgba(240,116,112,0.42)',
    hair: '#1f1a1f', hairS: '#0f0c10', hairL: '#4a424c', iris: '#5a3a24',
    coat: '#3f7fb8', coatS: '#2c5a88', coatL: '#6aa4d6', shirt: '#f6f0e4',
    scarf: '#f0b43a', scarfS: '#c08424', pants: '#35577e', pantsS: '#243c58',
    boot: '#c8463a', bootS: '#8e2e26', brow: '#1a1418',
    fem: true, front: 'side', back: 'bob', role: 'paint', splat: true, own: 'lale',
  },
  // ── şehir insanları: aynı çizgi, başka kılık
  amca: {
    skin: '#eab892', skinS: '#c88e6a', blush: 'rgba(210,110,90,0.3)',
    hair: '#8a8690', hairS: '#5e5a66', hairL: '#b4b0b8', iris: '#4a3424',
    coat: '#5a4a72', coatS: '#3e3252', coatL: '#7c6a96', shirt: '#f2ece0',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#4a4452', pantsS: '#322e3a',
    boot: '#3a2a26', bootS: '#241a18', brow: '#6e6a74',
    mustache: '#8a8690', hat: 'kasket', hatC: '#6a6672', hatS: '#484450', bare: true,
  },
  teyze: {
    skin: '#f0c09c', skinS: '#d09874', blush: 'rgba(230,110,100,0.4)',
    hair: '#5a3a2a', hairS: '#3a241a', hairL: '#7a543c', iris: '#5a3a24',
    coat: '#7a5a9e', coatS: '#583e78', coatL: '#9c7cc0', shirt: '#f4e6c8',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#583e78', pantsS: '#3e2a58',
    boot: '#3a2a26', bootS: '#241a18', brow: '#5a3a2a',
    hat: 'yazma', hatC: '#d0563e', hatS: '#a03a2c', bare: true, robe: true,
  },
  usta: {
    skin: '#e6b088', skinS: '#c48860', blush: 'rgba(210,110,90,0.3)',
    hair: '#3a2a22', hairS: '#241812', hairL: '#5e4636', iris: '#3a2618',
    coat: '#40557e', coatS: '#2c3c5c', coatL: '#6078a4', shirt: '#f6f2ea',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#3e3a48', pantsS: '#2a2632',
    boot: '#3a2a26', bootS: '#241a18', brow: '#2a1c16',
    mustache: '#3a2a22', hat: 'toque', hatC: '#f6f2ea', hatS: '#cfc8ba', bare: true, prop: 'apron',
  },
  zanaatkar: {
    skin: '#e6b088', skinS: '#c48860', blush: 'rgba(210,110,90,0.3)',
    hair: '#332723', hairS: '#241812', hairL: '#765339', iris: '#3a2618',
    coat: '#33496b', coatS: '#25314c', coatL: '#677ea2', shirt: '#fff0d8',
    scarf: '#bd4636', scarfS: '#9e2430', pants: '#3e3a48', pantsS: '#2a2632',
    boot: '#56382c', bootS: '#30211d', brow: '#2a1c16',
    mustache: '#3a2a22', bare: true, prop: 'apron', leatherApron: true,
  },
  rehber: {
    skin: '#f7c9a3', skinS: '#dc9776', blush: 'rgba(225,102,84,0.4)',
    hair: '#723d29', hairS: '#45222a', hairL: '#c87b43', iris: '#784a2c',
    coat: '#db6934', coatS: '#973929', coatL: '#ffac5e', shirt: '#fff2d7',
    scarf: '#ebbc4a', scarfS: '#ba7820', pants: '#3e4963', pantsS: '#222c45',
    boot: '#f9efda', bootS: '#baa68f', brow: '#603026',
    fem: true, front: 'side', back: 'tail', bare: true,
  },
  genc: {
    skin: '#f8d0b0', skinS: '#dca884', blush: 'rgba(235,120,105,0.4)',
    hair: '#a8683a', hairS: '#7a4424', hairL: '#d89c5e', iris: '#4f6b46',
    coat: '#e2674a', coatS: '#b4452e', coatL: '#f49272', shirt: '#f4efe6',
    scarf: '#f2c14e', scarfS: '#c08a24', pants: '#454566', pantsS: '#2e2e48',
    boot: '#e8e2d6', bootS: '#b4ac9c', brow: '#8a5430',
    curly: true, bare: true,
  },
  coban: {
    skin: '#e0a880', skinS: '#be8258', blush: 'rgba(200,100,80,0.3)',
    hair: '#3a2a20', hairS: '#241812', hairL: '#5a4232', iris: '#3a2618',
    coat: '#9a7a50', coatS: '#725638', coatL: '#be9c6c', shirt: '#e8dcc0',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#725638', pantsS: '#523c26',
    boot: '#3a2a26', bootS: '#241a18', brow: '#2a1c16',
    mustache: '#3a2a20', hat: 'kalpak', hatC: '#6a5238', hatS: '#463422', bare: true, robe: true, prop: 'staff',
  },
  ozan: {
    skin: '#e4ac84', skinS: '#c2865e', blush: 'rgba(200,100,80,0.3)',
    hair: '#e6e2da', hairS: '#b4aea2', hairL: '#ffffff', iris: '#3a2618',
    coat: '#7a2e30', coatS: '#561e22', coatL: '#a04a48', shirt: '#f0e6d0',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#561e22', pantsS: '#3c1418',
    boot: '#3a2a26', bootS: '#241a18', brow: '#b4aea2',
    beard: '#f0ece4', beardS: '#c4beb2', hat: 'kalpak', hatC: '#2e2824', hatS: '#1a1614', bare: true, robe: true, prop: 'saz',
  },
}

/** kılığın kendi baş eşyası, başa bir şey takılmamışsa kombine eklenir (önbellekte: kare başına nesne ayrılmaz) */
const ownKits = new WeakMap<Kit, Kit>()
export function withOwnHead(look: Look, kit: Kit): Kit {
  const own = LOOKS[look].own
  if (!own || kit.head !== 'yok') return kit
  let k = ownKits.get(kit)
  if (!k || k.head !== own) {
    k = { ...kit, head: own }
    ownKits.set(kit, k)
  }
  return k
}

/** ön saç biçimi: Mağaza stili ya da kılığın kendi saçı */
export const frontOf = (s: Skin): Front => s.front ?? (s.fringe ? 'fringe' : s.curly ? 'curly' : 'quiff')

interface SkinSlot {
  look: Look
  prefs?: LookPrefs
  scarf?: string
  scarfS?: string
  skin: Skin
}
const skinSlots: SkinSlot[] = []

function buildSkin(look: Look, prefs: LookPrefs | undefined, scarf?: string, scarfS?: string): Skin {
  const b = LOOKS[look]
  const s: Skin = scarf ? { ...b, scarf, scarfS: scarfS ?? b.scarfS } : { ...b }
  if (!prefs || !isHeroLook(look)) return s
  // saç stili: ön saç ve arka saç; 'ozgun' kılığın kendi saçıdır
  const own = OWN_HAIR[look as keyof typeof OWN_HAIR]
  const hs = prefs.hs && prefs.hs !== 'ozgun' ? HAIR_STYLES[prefs.hs] : undefined
  const front = hs?.front ?? own.front
  s.front = front
  s.back = hs ? hs.back : own.back
  s.fringe = front === 'fringe'
  s.curly = front === 'curly'
  const hc = prefs.hc ? HAIR_COLORS[prefs.hc] : undefined
  if (hc) {
    s.hair = hc
    s.hairS = shade(hc, 0.66)
    s.hairL = light(hc, 0.3)
    s.brow = shade(hc, 0.55)
    if (s.trim) {
      s.trim = shade(hc, 0.8)
      s.trimS = shade(hc, 0.56)
    }
  }
  const tone = prefs.sk ? SKIN_TONES[prefs.sk] : undefined
  if (tone) {
    s.skin = tone.skin
    s.skinS = tone.skinS
    s.blush = tone.blush
  }
  const oc = colorOf(OUTFIT_COLORS, prefs.oc)
  if (oc) {
    const t = tonesOf(oc)
    s.coat = oc
    s.coatS = t.shade
    s.coatL = t.light
  }
  const bc = colorOf(BOTTOM_COLORS, prefs.bc)
  if (bc) {
    s.pants = bc
    s.pantsS = tonesOf(bc).shade
  }
  const ey = prefs.ey ? EYE_COLORS[prefs.ey] : undefined
  if (ey) s.iris = ey
  if (prefs.op && prefs.op !== 'duz') {
    s.pat = prefs.op as Pattern
    s.patC = lum(s.coat) > 0.62 ? shade(s.coat, 0.6) : light(s.coat, 0.55)
  }
  if (prefs.ex && prefs.ex !== 'ozgun') s.expr = prefs.ex as Expr
  return s
}

/**
 * Kılığın bu çizimdeki dış görünüşü: Mağaza seçimleri (saç, ten, kıyafet, göz, ifade) ve atkı rengi üstüne işlenir.
 * Sonuç önbellekte (az sayıda yuva; seçimler `normalizeLook`ta tekilleştirilir, kimlik karşılaştırması yeter):
 * kare başına nesne ayrılmaz. Seçim ve atkı yoksa kılığın kendisi.
 */
export function resolveSkin(look: Look, prefs?: LookPrefs, scarf?: string, scarfS?: string): Skin {
  if (!prefs && !scarf) return LOOKS[look]
  for (const sl of skinSlots) if (sl.look === look && sl.prefs === prefs && sl.scarf === scarf && sl.scarfS === scarfS) return sl.skin
  const skin = buildSkin(look, prefs, scarf, scarfS)
  skinSlots.push({ look, prefs, scarf, scarfS, skin })
  if (skinSlots.length > 40) skinSlots.shift()
  return skin
}

const rad = (d: number) => (d * Math.PI) / 180
const THIGH = 21
const SHIN = 18.5
const UPPER = 16
const FORE = 14
const HIP_Y = -44
const TAU = Math.PI * 2
/** kot dikişi (kesik çizgi) ve düz çizgi: sabit diziler, kare başına ayırma yok */
const SEAM_DASH = [1.2, 1]
const NO_DASH: number[] = []
/** başın çizim ölçeği: boyun dönüm noktasından; baş toplam boyun ~1/4,7'si (videodaki gibi gerçekçi oran) */
const HEAD_K = 0.73
/** tam önden bakınca uzak ve yakın omzun, kalçanın yandaki yerinden kayışı (birim): iki yan ortaya göre simetrik durur */
const YAW_ARM_FAR = 14.2
const YAW_ARM_NEAR = 14.2
const YAW_HIP_FAR = 7
const YAW_HIP_NEAR = 6.5
/** baş ve gövdenin dönen yüzeyleri (yawWarp.ts): aynı anda bir karakter boyandığı için tek örnek yeter */
const headYaw = newYawCtx()
const bodyYaw = newYawCtx()
const scarfYaw = newYawCtx()
/** ışığın düştüğü yerde ince vurgu, kumaş ve deri üstünde */
const GLINT = 'rgba(255,238,210,0.4)'
/** ayak altındaki temas gölgesi */
const CONTACT = 'rgba(30,16,44,0.13)'
/** gövdenin kendi üstüne düşen gölgesi (kol, baş, etek): serin mor, yarı saydam */
const CAST = 'rgba(44,22,70,0.3)'

/** `yaw`: gövde bize dönünce öne-arkaya savrulan uzuv yatayda kısalır; `side` ile dirsek ve diz hafifçe dışa açılır */
function joint(x: number, y: number, a1: number, l1: number, a2: number, l2: number, yaw = 0, side = 0) {
  const f = 1 - yaw * 0.86
  const kx = x + Math.sin(rad(a1)) * l1 * f + side * yaw * 1.5
  const ky = y + Math.cos(rad(a1)) * l1
  return { kx, ky, ex: kx + Math.sin(rad(a2)) * l2 * f + side * yaw * 0.4, ey: ky + Math.cos(rad(a2)) * l2 }
}

/** Halat tırmanışında halatın gövdeye göre yeri (çizim biriminde, ileri +): karakter halatın biraz arkasında durur */
export const ROPE_X = 24
export const ROPE_HIGH = -101
const PALM = 3

/** Parmaklar hedefi kavrar. Omuz kayması ve avucun bileğe uzaklığı iki kemiğin hesabına dahildir. */
function grip(out: Pose, arm: 0 | 1, x: number, y: number, elbow: 1 | -1) {
  const dx = x - (arm ? 4 : -4) - (x < 0 ? -1.6 : 1.6)
  const dy = y - (HIP_Y + 1 - 22)
  const distance = Math.hypot(dx, dy)
  const reach = Math.max(1, (distance * 1.055 - PALM) / (UPPER + FORE))
  const upper = UPPER * reach
  const lower = FORE * reach + PALM
  const cos = (upper * upper + distance * distance - lower * lower) / (2 * upper * distance)
  const a = Math.atan2(dx, dy) + elbow * Math.acos(Math.max(-1, Math.min(1, cos)))
  const b = Math.atan2(dx - Math.sin(a) * upper, dy - Math.cos(a) * upper)
  out.arms[arm][0] = a * 180 / Math.PI
  out.arms[arm][1] = b * 180 / Math.PI + Math.round((a - b) / TAU) * 360
  out.reach![arm] = reach
}

/**
 * Halat tırmanışı (yan profil): iki el de önde, halatın üstünde; biri başın üstünde kavrar, öbürü göğüs hizasında
 * çeker. `k` (-1..1) döngünün evresi: eller sırayla yer değiştirir. Eller ters kinematikle (iki kemik) tam halata
 * oturur, kol hedefe hafif bükük varacak kadar uzar (çizgi film esnemesi); dizler öne, halatı sarar.
 */
export function climbPose(k: number, out = newPose()): Pose {
  grip(out, 0, ROPE_X, ROPE_HIGH + 14 * (1 - k), 1)
  grip(out, 1, ROPE_X, ROPE_HIGH + 14 * (1 + k), -1)
  out.legs[0][0] = 38 + 14 * k
  out.legs[0][1] = 78
  out.legs[1][0] = 52 - 14 * k
  out.legs[1][1] = 92
  out.hair = 0.2
  out.lift = 0.1
  out.ground = false
  out.feet![0] = out.feet![1] = 18
  return out
}

/** teleferikte telin gövdeye göre yüksekliği (çizim biriminde, ayak tabanından): saçın üstünden geçer, baş telin altında */
export const CABLE_Y = -104

/**
 * Teleferikte asılma (yan profil; 30 Kasım 2026, kullanıcı: eski poz çok kötüydü). Eski pozda kollar boyunun 2,6 katına
 * uzatılıp düz bir V çiziyordu. Artık iki el de başın üstünde telde, biri önde biri arkada; kollar ters kinematikle (iki
 * kemik) normal boyda ve dirsekleri hafif bükük tele varır (uzak kolun dirseği geriye, yakın kolunki öne). `k` (-1..1)
 * ilerlerken ellerin tel boyunca sırayla kayması; `sway` (-1..1) bacakların sarkaç salınımı. Dizler hafif bükük sarkar.
 */
export function cablePose(k: number, sway: number, rot = 0, slope = 0, curve = 0, out = newPose()): Pose {
  // Avuçları telin eğrisi üzerinde seç, gövdenin sarkaç dönüşünü tersine uygulayarak omuzlara bağla.
  const cos = Math.cos(rot)
  const sin = Math.sin(rot)
  const far = -16 - 5 * k
  const near = 20 + 5 * k
  const fy = far * (slope + curve * far)
  const ny = near * (slope + curve * near)
  grip(out, 0, far * cos + fy * sin, CABLE_Y + fy * cos - far * sin, 1)
  grip(out, 1, near * cos + ny * sin, CABLE_Y + ny * cos - near * sin, -1)
  out.legs[0][0] = -6 + sway * 14
  out.legs[0][1] = 16 + Math.abs(sway) * 6
  out.legs[1][0] = 6 + sway * 10
  out.legs[1][1] = 24
  out.hair = 0.25
  out.lift = 0.12
  out.head = -0.15
  out.ground = false
  out.feet![0] = out.feet![1] = 18
  return out
}

const armReach = (pose: Pose, i: number) => pose.reach?.[i] ?? 1

/** Her tampon kendi dizisini tutar. Anahtar pozlar ve dash izleri bir sonraki kulaçtan etkilenmez. */
export function setArmReach(out: Pose, far: number, near = far) {
  const r = out.reach ?? (out.reach = [1, 1])
  r[0] = far
  r[1] = near
}

/**
 * Pozdaki iki elin yeri (çizim biriminde, ayak tabanı 0,0; çevrilmemiş): asılan karakter ellerini tele / halata
 * oturtmak için. Gövde eğimi (tilt) hesaba katılmaz: asılma pozlarında eğim yoktur.
 */
export function handPos(pose: Pose): { x: number; y: number }[] {
  const tx = (pose.lean ?? 0) * 1.3
  const sY = HIP_Y + (pose.bob ?? 0) + 1 - 22
  const twist = (a: number) => Math.max(-1.6, Math.min(1.6, a * 0.03))
  return pose.arms.map(([a1, a2], i) => {
    const r = armReach(pose, i)
    const j = joint(tx + (i ? 4 : -4) + twist(a1), sY, a1, UPPER * r, a2, FORE * r)
    return { x: j.ex + Math.sin(rad(a2)) * PALM, y: j.ey + Math.cos(rad(a2)) * PALM }
  })
}

/**
 * Ayağın zemine göre açısı (derece, + burun aşağı). Pozda yazılıysa o; yoksa yerde düz basar, havada burun hafifçe
 * aşağı sarkar (gevşek ayak bileği).
 */
export function footOf(p: Pose, i: number): number {
  return p.feet ? p.feet[i] : p.ground ? 0 : 18
}

/** botun tabanı bilekten bu kadar aşağıda; burun ve topuk bilekten bu kadar önde / geride (çizim biriminde) */
const SOLE = 3.4
const TOE = 8.6
const HEEL = 4.5

/**
 * Yerdeki pozda en alttaki tabanın zemine oturması için gereken dikey kayma. Ayağın açısı da sayılır: topuğu
 * kalkmış ayak burnunun ucunda, burnu kalkmış ayak topuğunda durur (gövde ona göre yükselir, ayak zemine gömülmez).
 */
export function groundBob(p: Pose) {
  let low = -Infinity
  for (let i = 0; i < 2; i++) {
    const [t, k] = p.legs[i]
    const ankle = HIP_Y + THIGH * Math.cos(rad(t)) + SHIN * Math.cos(rad(t - k))
    low = Math.max(low, ankle + dropOf(footOf(p, i)))
  }
  return -4.5 - low
}

/**
 * Yumuşak boya kipi: oyundaki karakter ve şehir insanı (drawHero) el boyaması / kil hacmiyle çizilir. Dış hat siyah
 * değil, dolgunun koyu-sıcak tonudur ve incedir; gölgeli şekiller sol üstten ılık ışık alır, gölge iki kademede
 * yumuşayarak serin-mora döner, ışığa bakan kenarda ince parlak hat (kenar ışığı) durur. Boss, düşman ve portre bu
 * kipe girmez (aynı fırçaları kullanırlar ama klasik mürekkep hatla kalırlar). Gradyan ve süzgeç yok: hacim birkaç
 * yarı saydam düz katmanla verilir, kare başına nesne ayrılmaz (koyu ton önbellekte).
 */
let soft = false
/** ışığın geldiği yan (çizimin kendi uzayında): sola bakan karakter aynalanır, ışık ekranda yine sol üstte kalır */
let lit = 1
/**
 * Boyalı görünüme izin (oyun çizicisi kalite kademesine göre verir; Mağaza, portre, föy gibi önizlemeler hep boyalı).
 * Kapalıyken çizimler klasik kalın hatlı, düz renkli kalır: şekil başına kırpma yapmaz, zayıf cihazda kare kaçırmaz
 * (kullanıcı kararı, 25 Kasım 2026: zayıf cihazda karakter sadeleşir, güçlü cihazda boyalı kalır).
 */
let painted = true
/** boyalı görünüme izni aç/kapa (render.ts kalite kademesi) */
export function setPainted(on: boolean) {
  painted = on
}
/** yumuşak boya kipini aç/kapa; önceki değeri döndürür (çağıran sonunda geri yükler) */
export function setSoft(on: boolean): boolean {
  const was = soft
  soft = on && painted
  return was
}
/** yumuşak kipte iç çizgi ve parça hatlarının ortak koyu-sıcak tonu (siyah değil) */
const SOFT_EDGE = 'rgba(58,26,34,0.82)'
/** kenar ışığı (ılık) */
const RIM = 'rgba(255,236,204,0.42)'
/** koyu dolguda (mor cübbe, lacivert ceket) kenar ışığı güçlenir: koyu zeminde siluet ayrılsın */
const RIM_DARK = 'rgba(255,226,196,0.65)'
const darkCache = new Map<string, boolean>()
function isDark(fill: string): boolean {
  let d = darkCache.get(fill)
  if (d !== undefined) return d
  const m = /^#([0-9a-f]{6})$/i.exec(fill)
  d = false
  if (m) {
    const v = parseInt(m[1], 16)
    d = 0.3 * (v >> 16) + 0.55 * ((v >> 8) & 255) + 0.15 * (v & 255) < 95
  }
  darkCache.set(fill, d)
  return d
}
const edgeCache = new Map<string, string>()
/** dolgu renginin koyu-sıcak hattı: klasik kipte mürekkep */
function edgeOf(fill: string): string {
  if (!soft) return INK
  let e = edgeCache.get(fill)
  if (e) return e
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(fill)
  if (!m) e = SOFT_EDGE
  else {
    const h = m[1].length === 3 ? m[1].replace(/./g, (d) => d + d) : m[1]
    const r = parseInt(h.slice(0, 2), 16)
    const g = parseInt(h.slice(2, 4), 16)
    const b = parseInt(h.slice(4, 6), 16)
    e = `rgb(${Math.round(r * 0.32 + 22)},${Math.round(g * 0.26 + 10)},${Math.round(b * 0.3 + 18)})`
  }
  edgeCache.set(fill, e)
  return e
}
/** iç çizgi (saç teli, dikiş, kapama): yumuşak kipte siyah değil */
const line = () => (soft ? SOFT_EDGE : INK)
/** portre için: iç çizgi rengi (kip kapalıyken mürekkep) */
export const inkLine = line
/** dış hat kalınlığı: yumuşak kipte ince */
const edgeW = () => (soft ? inkW * 0.74 : inkW)

export function stroke(c: CanvasRenderingContext2D, pts: number[], w: number, color: string, ink = true) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const path = () => {
    c.beginPath()
    c.moveTo(pts[0], pts[1])
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  }
  if (ink) {
    path()
    c.strokeStyle = edgeOf(color)
    c.lineWidth = w + edgeW()
    c.stroke()
  }
  path()
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
  if (soft && ink && w >= inkW * 1.25) {
    // uzuv hacmi: alt-sağda serin gölge, üst-solda ılık kenar ışığı (ikisi de çizginin içinde kalır)
    c.save()
    c.translate(w * 0.17 * lit, w * 0.17)
    path()
    c.strokeStyle = 'rgba(52,30,96,0.24)'
    c.lineWidth = w * 0.5
    c.stroke()
    c.translate(-w * 0.45 * lit, -w * 0.45)
    path()
    c.strokeStyle = RIM
    c.lineWidth = w * 0.1
    c.stroke()
    c.restore()
  }
}

/**
 * Gölge bandının çerçevesi (x, y, g, y): varsayılan karakter birimine göredir (taban 0, baş yukarıda). Portre gibi kökeni
 * sol üstte olan çizimler kendi kutusunu verir; yoksa çerçevenin altında kalan parça tersine gölgelenir.
 */
let shadeBox: [number, number, number, number] | null = null
export function setShadeBox(b: [number, number, number, number] | null) {
  shadeBox = b
}

/** dolu kapalı yol: önce mürekkep dış hat, sonra renk; gölge isteğe bağlı kırpılarak eklenir */
export function blob(c: CanvasRenderingContext2D, build: () => void, fill: string, shade?: { color: string; dx: number; dy: number }) {
  c.beginPath()
  build()
  c.closePath()
  c.lineJoin = 'round'
  c.strokeStyle = edgeOf(fill)
  c.lineWidth = edgeW()
  c.stroke()
  c.fillStyle = fill
  c.fill()
  if (shade) {
    c.save()
    c.beginPath()
    build()
    c.closePath()
    c.clip()
    // gölge: şeklin kaydırılmış kopyasının dışında kalan kısmı koyulaşır. Doldurulan çerçeve şeklin boyuna yakın
    // tutulur (kırpılan alan küçük: yazılımla boyayan tarayıcıda 400x400'lük çerçeve kareyi yavaşlatıyordu)
    const u = inkW / 3.2
    const R = Math.max(80, 150 * u)
    const box = shadeBox
    const band = (dx: number, dy: number, color: string) => {
      c.save()
      c.translate(dx, dy)
      c.beginPath()
      build()
      c.closePath()
      if (box) c.rect(box[0], box[1], box[2], box[3])
      else c.rect(-R, -R * 1.6, R * 2, R * 2.2)
      c.fillStyle = color
      c.fill('evenodd')
      c.restore()
    }
    if (soft) {
      // yumuşak geçiş: tek gölge bandı (biraz geniş, biraz soluk) ve ışık yanında kenar ışığı. Ayrı geniş soluk bant,
      // serin çekirdek ve parıltı kare maliyetini katlıyordu (verify-perf), görünür farkı azdı
      const prev = c.globalAlpha
      c.globalAlpha = prev * 0.8
      band(shade.dx * 1.3 * lit, shade.dy * 1.3, shade.color)
      c.globalAlpha = prev
      band(1.35 * u * lit, 1.25 * u, isDark(fill) ? RIM_DARK : RIM)
    } else band(shade.dx, shade.dy, shade.color)
    c.restore()
  }
}

/** iç ayrıntı çizgisi (kıvrım, tel, dikiş): dış hattan ince, uçları yuvarlak, tek eğri */
function fine(c: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx, cy, x1, y1)
  c.strokeStyle = color
  c.lineWidth = w
  c.lineCap = 'round'
  c.stroke()
}

/** saçta geniş, yarı saydam ışık tutamı (altına `fine` ile ince parlak tel çekilir): saç kütle gibi değil tutam tutam durur */
function sheen(c: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string) {
  const a = c.globalAlpha
  c.globalAlpha = a * 0.42
  fine(c, x0, y0, cx, cy, x1, y1, w, color)
  c.globalAlpha = a
}

function drawLeg(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, t: number, k: number, near: boolean, foot: number, ground: boolean, yaw = 0) {
  const j = joint(hx, hy, t, THIGH, t - k, SHIN, yaw, near ? -1 : 1)
  // önden bakınca iki yan da ışıktadır
  near ||= yaw > 0.6
  if (ground) {
    // Tabanın ağırlığı topuktan burna geçerken temas gölgesi daralır. Havalanınca silinir.
    const weight = clamp01(1 + (j.ey + 4.5 + dropOf(foot)) / 5)
    if (weight > 0) {
      const roll = Math.max(-1, Math.min(1, foot / 22))
      const center = j.ex + (2 + 5 * roll - rockX(foot)) * (1 - yaw)
      c.beginPath()
      c.ellipse(center, -0.15, 8 - Math.abs(roll) * 3.5, 1.4 * weight, 0, 0, TAU)
      c.fillStyle = 'rgba(42,23,47,0.29)'
      c.fill()
    }
  }
  const pants = near ? s.pants : s.pantsS
  const tl = Math.hypot(j.kx - hx, j.ky - hy) || 1
  const sl = Math.hypot(j.ex - j.kx, j.ey - j.ky) || 1
  const ux = (j.kx - hx) / tl
  const uy = (j.ky - hy) / tl
  const lx = (j.ex - j.kx) / sl
  const ly = (j.ey - j.ky) / sl
  // paça bileğin biraz üstünde biter: yuvarlak uç botun tabanından aşağı taşmaz (eskiden ayağın altında top gibi görünüyordu)
  limb(c, hx, hy, j.kx, j.ky, j.ex - lx * 2.4, j.ey - ly * 2.4, 11.3, 9.2, pants)
  // paça: bileğin üstünde bir kat kıvrılmış kenar (pantolondan biraz geniş)
  stroke(c, [j.ex - lx * 5.4, j.ey - ly * 5.4, j.ex - lx * 3.2, j.ey - ly * 3.2], 11, pants)
  if (near) {
    // ön kenarda tek kademe gölge, yan dikiş (kesik), dizde kıvrım, paça katında ışık
    // Dikiş ve katlar bükülürken dizin dışına, düz bacakta kavalın kenarına oturur.
    const nx = (uy + ly) * 0.5
    const ny = -(ux + lx) * 0.5
    stroke(c, [hx + uy * 2, hy - ux * 2, j.kx + nx * 2, j.ky + ny * 2, j.ex + ly * 1.6 - lx * 5.2, j.ey - lx * 1.6 - ly * 5.2], 2.4, s.pantsS, false)
    c.setLineDash(SEAM_DASH)
    stroke(c, [hx - uy * 1.4, hy + ux * 1.4, j.kx - nx * 1.4, j.ky - ny * 1.4, j.ex - ly * 1.2 - lx * 5.8, j.ey + lx * 1.2 - ly * 5.8], 0.55, 'rgba(255,226,170,0.38)', false)
    c.setLineDash(NO_DASH)
    const crease = Math.min(1, k / 90)
    fine(c, j.kx - uy * 3, j.ky + ux * 3, j.kx + ux * 1.5, j.ky + uy * 1.5, j.kx + uy * 2, j.ky - ux * 2, 0.65 + 0.36 * crease, s.pantsS)
    if (crease > 0.25) fine(c, j.kx - ly * 2, j.ky + lx * 2, j.kx + lx * 3, j.ky + ly * 3, j.kx + ly * 2.2, j.ky - lx * 2.2, 0.8, s.pantsS)
    const px = j.ex - lx * 5.2
    const py = j.ey - ly * 5.2
    fine(c, px - ly * 3, py + lx * 3, px + lx * 1.1, py + ly * 1.1, px + ly * 3, py - lx * 3, 0.9, GLINT)
  }
  // bot: tabanın zemine göre açısıyla döner (topuk-parmak), burnu ileri bakar
  c.save()
  c.translate(j.ex, j.ey)
  c.rotate(rad(foot) * (1 - yaw))
  // önden bakınca burun kısalır ve ayak bileğin altında ortalanır
  if (yaw) {
    c.translate(-1.9 * yaw, 0)
    c.scale(1 - 0.36 * yaw, 1)
  }
  // bot biraz zarif: taban hizası yerinde kalarak küçülür
  c.translate(0, 3.4)
  c.scale(0.9, 0.9)
  c.translate(0, -3.4)
  blob(
    c,
    () => {
      c.moveTo(-4.3, -4)
      c.lineTo(2.8, -4)
      c.quadraticCurveTo(3.6, -1.9, 6.6, -1.2)
      c.quadraticCurveTo(9.6, -0.2, 8.9, 3.4)
      c.lineTo(-4.7, 3.4)
      c.quadraticCurveTo(-5.3, -0.4, -4.3, -4)
    },
    near ? s.boot : s.bootS,
    near ? { color: s.bootS, dx: 0, dy: -1.9 } : undefined,
  )
  // taban: koyu kalın şerit, topukta basamak
  stroke(c, [-4.5, 2.7, 8.6, 2.7], 1.5, 'rgba(28,16,18,0.5)', false)
  fine(c, -4.2, 1.6, 1.8, 2.4, 8, 1.4, 0.85, near ? '#e2b67b' : 'rgba(250,210,170,0.4)')
  if (near) {
    // bağcık çaprazları, konç kıvrımı ve burunda ışık
    stroke(c, [0.6, -3.4, 2.6, -1.8, 1.4, -1.8, 3.4, -0.6], 0.6, 'rgba(255,236,206,0.6)', false)
    fine(c, -3.4, -1.7, -1.6, -1.1, -0.2, -1.9, 0.8, s.bootS)
    fine(c, 4.6, -0.2, 6.2, 0, 7.1, 0.8, 1, GLINT)
  }
  c.restore()
}

/**
 * İki boğumlu uzuv (kol, bacak): üst parça kalın, alt parça ince; önce iki parçanın dış hattı, sonra dolguları
 * (dirsekte ek yeri görünmez). Yumuşak kipte `stroke` gibi alt-sağda serin gölge, üst-solda kenar ışığı.
 */
function limb(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, w1: number, w2: number, color: string) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const seg = (ax: number, ay: number, bx: number, by: number, w: number, col: string) => {
    c.beginPath()
    c.moveTo(ax, ay)
    c.lineTo(bx, by)
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke()
  }
  const edge = edgeOf(color)
  const e = edgeW()
  seg(x0, y0, x1, y1, w1 + e, edge)
  seg(x1, y1, x2, y2, w2 + e, edge)
  seg(x0, y0, x1, y1, w1, color)
  seg(x1, y1, x2, y2, w2, color)
  if (soft) {
    const o = w2 * 0.17
    c.beginPath()
    const ox = o * lit
    c.moveTo(x0 + ox, y0 + o)
    c.lineTo(x1 + ox, y1 + o)
    c.lineTo(x2 + ox, y2 + o)
    c.strokeStyle = 'rgba(52,30,96,0.22)'
    c.lineWidth = w2 * 0.5
    c.stroke()
    const r = w2 * 0.28
    c.beginPath()
    const rx = r * lit
    c.moveTo(x0 - rx, y0 - r)
    c.lineTo(x1 - rx, y1 - r)
    c.lineTo(x2 - rx, y2 - r)
    c.strokeStyle = RIM
    c.lineWidth = w2 * 0.1
    c.stroke()
  }
}

function drawArm(c: CanvasRenderingContext2D, s: Skin, sx: number, sy: number, a1: number, a2: number, near: boolean, reach = 1, palm = 0, yaw = 0, tucked?: Pose['hands']) {
  const j = joint(sx, sy, a1, UPPER * reach, a2, FORE * reach, yaw, near ? -1 : 1)
  near ||= yaw > 0.6
  const fl = Math.hypot(j.ex - j.kx, j.ey - j.ky) || 1
  const ul = Math.hypot(j.kx - sx, j.ky - sy) || 1
  const dx = (j.ex - j.kx) / fl
  const dy = (j.ey - j.ky) / fl
  const ux = (j.kx - sx) / ul
  const uy = (j.ky - sy) / ul
  const coat = near ? s.coat : s.coatS
  // kol: omuzda dolgun (kabarık kol başı), bileğe doğru incelir; dirsek yumuşak bükülür
  limb(c, sx, sy, j.kx, j.ky, j.ex, j.ey, 9.4, 7.8, coat)
  // kol ağzı: bileği saran biraz geniş manşet (koyu bant)
  if (near) {
    stroke(c, [j.ex - dx * 2.2, j.ey - dy * 2.2, j.ex + dx * 0.2, j.ey + dy * 0.2], 8.4, s.coatS)
    // ışığa bakan kenarda vurgu, kol başında parlama
    stroke(c, [sx - 1.5, sy - 0.6, j.kx - 1.4, j.ky - 0.7, j.ex - 1.2 - dx * 3, j.ey - 0.8 - dy * 3], 1.5, s.coatL, false)
    // dirsek büzgüsü: içte üç kısa kıvrım (bükülünce derinleşir)
    const bend = Math.min(1, Math.abs(a2 - a1) / 70)
    const kx = j.kx
    const ky = j.ky
    fine(c, kx - dy * 2.8, ky + dx * 2.8 - 0.4, kx + 0.4, ky + 0.8, kx + dy * 2.6, ky - dx * 2.6 + 0.6, 0.8, s.coatS)
    fine(c, kx - dy * 2.2 + dx * 2.6, ky + dx * 2.2 + dy * 2.6, kx + dx * 3.4, ky + dy * 3.6, kx + dy * 2 + dx * 2.8, ky - dx * 2 + dy * 2.8, 0.7, s.coatS)
    if (bend > 0.25) fine(c, kx - ux * 2.6 - uy * 2.2, ky - uy * 2.6 + ux * 2.2, kx - ux * 1.4, ky - uy * 1.2, kx - ux * 2.4 + uy * 2.2, ky - uy * 2.4 - ux * 2.2, 0.65, s.coatS)
    // manşette dikiş
    fine(c, j.ex - dx * 0.9 - dy * 3.4, j.ey - dy * 0.9 + dx * 3.4, j.ex - dx * 0.6, j.ey - dy * 0.6, j.ex - dx * 0.9 + dy * 3.4, j.ey - dy * 0.9 - dx * 3.4, 0.55, 'rgba(255,240,214,0.35)')
  }
  if (tucked === 'cross') {
    // kollar bağlı: yakın el uzak kolun altında kalır, uzak elin parmakları yakın pazunun üstünde
    if (near) {
      const hx = sx + (j.kx - sx) * 0.62 + 1.6
      const hy = sy + (j.ky - sy) * 0.62
      blob(c, () => c.ellipse(hx, hy, 3.3, 2.7, 0.2, 0, TAU), s.skin, { color: s.skinS, dx: 0.4, dy: -0.6 })
      for (const d of [-0.9, 0.7]) fine(c, hx - 2.8, hy + d, hx - 1.4, hy + d - 0.2, hx - 0.4, hy + d, 0.6, s.skinS)
    }
    return
  }
  if (tucked === 'pocket') {
    // el cebin içinde: manşetin önünde cebin eğik ağzı ve elin kumaştaki kabartısı
    if (near) {
      fine(c, j.ex - 4.6, j.ey + 0.4, j.ex, j.ey + 2.2, j.ex + 4.8, j.ey + 0.2, 1.3, s.pantsS)
      fine(c, j.ex - 3.4, j.ey + 4.8, j.ex + 0.6, j.ey + 7, j.ex + 4.2, j.ey + 4, 0.8, s.pantsS)
    }
    return
  }
  // el: bileğin ucunda yumuk avuç (eldiven biçimi), öne bakan ayrık başparmak, parmak boğumu çizgisi
  const sk = near ? s.skin : s.skinS
  const px = j.ex + dx * (PALM + palm * 1.2)
  const py = j.ey + dy * (PALM + palm * 1.2)
  const tx = px + dy * (2.5 + palm * 0.55) - dx * (0.9 + palm)
  const ty = py - dx * (2.5 + palm * 0.55) - dy * (0.9 + palm)
  const ang = Math.atan2(dy, dx)
  c.beginPath()
  c.ellipse(px, py, 3.5 + palm * 1.5, 2.9 - palm * 0.35, ang, 0, TAU)
  c.moveTo(tx + dx * (1.8 + palm), ty + dy * (1.8 + palm))
  c.ellipse(tx, ty, 1.8 + palm, 1.2, ang - 0.5 - 0.33 * palm, 0, TAU)
  c.strokeStyle = edgeOf(sk)
  c.lineWidth = edgeW()
  c.stroke()
  c.fillStyle = sk
  c.fill()
  if (near) {
    // parmak boğumu (avucun ucunda kısa kavis) ve elin sırtında ışık
    if (palm > 0.5) fine(c, px + dy, py - dx, px + dx * 2 + dy, py + dy * 2 - dx, px + dx * 4, py + dy * 4, 0.75, s.skinS)
    else fine(c, px + dx * 1.3 + dy * 1.4, py + dy * 1.3 - dx * 1.4, px + dx * 2.4, py + dy * 2.4, px + dx * 1.2 - dy * 2, py + dy * 1.2 + dx * 2, 0.7, s.skinS)
    fine(c, px - dx * 1.6 - dy * 1.6, py - dy * 1.6 + dx * 1.6, px - dy * 2.2, py + dx * 2.2, px + dx * 1.4 - dy * 1.8, py + dy * 1.4 + dx * 1.8, 0.8, GLINT)
  }
}

/**
 * Kıyafet deseni: verilen yolun içine kırpılır, `col` renginde. Birim 1 = karakter birimi; (x0, y0) sol üst,
 * (w, h) kutu. Hem oyundaki gövde hem portrenin omuzları çağırır (kare başına ayırma yok: yalnız yol çizimi).
 */
export function drawPattern(c: CanvasRenderingContext2D, pat: Pattern, col: string, x0: number, y0: number, w: number, h: number, u: number, clip: () => void) {
  c.save()
  c.beginPath()
  clip()
  c.clip()
  c.beginPath()
  const sp = 5.2 * u
  switch (pat) {
    case 'cizgili':
      for (let y = y0 + sp * 0.5; y < y0 + h; y += sp) {
        c.moveTo(x0 - 2, y)
        c.lineTo(x0 + w + 2, y)
      }
      c.strokeStyle = col
      c.lineWidth = 1.7 * u
      c.stroke()
      break
    case 'ekose':
      for (let y = y0 + sp * 0.4; y < y0 + h; y += sp * 1.3) {
        c.moveTo(x0 - 2, y)
        c.lineTo(x0 + w + 2, y)
      }
      for (let x = x0 + sp * 0.4; x < x0 + w; x += sp * 1.3) {
        c.moveTo(x, y0 - 2)
        c.lineTo(x, y0 + h + 2)
      }
      c.strokeStyle = col
      c.globalAlpha = 0.55
      c.lineWidth = 1.5 * u
      c.stroke()
      c.globalAlpha = 1
      c.beginPath()
      for (let y = y0 + sp * 0.4 + sp * 0.65; y < y0 + h; y += sp * 1.3) {
        c.moveTo(x0 - 2, y)
        c.lineTo(x0 + w + 2, y)
      }
      c.lineWidth = 0.7 * u
      c.stroke()
      break
    case 'puantiyeli':
      for (let y = y0 + sp * 0.5, r = 0; y < y0 + h + sp; y += sp * 0.9, r++)
        for (let x = x0 + (r % 2 ? sp * 0.5 : 0); x < x0 + w + sp; x += sp) {
          c.moveTo(x + 1.15 * u, y)
          c.arc(x, y, 1.15 * u, 0, TAU)
        }
      c.fillStyle = col
      c.fill()
      break
    case 'yildiz':
      for (let y = y0 + sp * 0.6, r = 0; y < y0 + h + sp; y += sp * 1.05, r++)
        for (let x = x0 + (r % 2 ? sp * 0.6 : 0); x < x0 + w + sp; x += sp * 1.2)
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5
            const rr = (i % 2 ? 0.55 : 1.45) * u
            if (i === 0) c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
            else c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
          }
      c.fillStyle = col
      c.fill()
      break
    case 'kareli': {
      // dama: yarı saydam kareler, satır satır kayar
      const q = sp * 0.8
      for (let y = y0, r = 0; y < y0 + h; y += q, r++) for (let x = x0 + (r % 2) * q; x < x0 + w; x += q * 2) c.rect(x, y, q, q)
      c.fillStyle = col
      c.globalAlpha = 0.6
      c.fill()
      c.globalAlpha = 1
      break
    }
    case 'dalga':
      // yumuşak dalga çizgileri: her satır bir öncekinin yarım dalga kayığı
      for (let y = y0 + sp * 0.5, r = 0; y < y0 + h + sp; y += sp, r++) {
        const ph = r % 2 ? sp * 0.6 : 0
        c.moveTo(x0 - 3 - ph, y)
        for (let x = x0 - 3 - ph, k = 0; x < x0 + w + 3; x += sp * 0.6, k++) c.quadraticCurveTo(x + sp * 0.3, y + (k % 2 ? 1.5 : -1.5) * u, x + sp * 0.6, y)
      }
      c.strokeStyle = col
      c.lineWidth = 1.2 * u
      c.lineCap = 'round'
      c.stroke()
      break
    case 'cini':
      // çini göbeği: dört yapraklı rozet, aralarında küçük noktalar (İznik işi gibi seyrek)
      for (let y = y0 + sp * 0.8, r = 0; y < y0 + h + sp; y += sp * 1.6, r++)
        for (let x = x0 + (r % 2 ? sp * 0.9 : 0); x < x0 + w + sp; x += sp * 1.8) {
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + Math.PI / 4
            c.moveTo(x, y)
            c.ellipse(x + Math.cos(a) * 1.6 * u, y + Math.sin(a) * 1.6 * u, 1.6 * u, 0.8 * u, a, Math.PI, Math.PI * 3)
          }
          c.moveTo(x + sp * 0.9 + 0.6 * u, y + sp * 0.8)
          c.arc(x + sp * 0.9, y + sp * 0.8, 0.6 * u, 0, TAU)
        }
      c.fillStyle = col
      c.fill()
      break
    case 'zigzag':
      for (let y = y0 + sp * 0.5; y < y0 + h + sp; y += sp) {
        c.moveTo(x0 - 2, y)
        for (let x = x0 - 2, k = 0; x < x0 + w + 3; x += 2.2 * u, k++) c.lineTo(x + 2.2 * u, y + (k % 2 ? 1.4 : -1.4) * u)
      }
      c.strokeStyle = col
      c.lineWidth = 1.2 * u
      c.lineJoin = 'round'
      c.stroke()
      break
    case 'cicekli': {
      // beş yapraklı küçük çiçekler, ortaları sıcak sarı; satır satır kayar
      const ctr: number[] = []
      for (let y = y0 + sp * 0.7, r = 0; y < y0 + h + sp; y += sp * 1.25, r++)
        for (let x = x0 + (r % 2 ? sp * 0.75 : 0); x < x0 + w + sp; x += sp * 1.5) {
          for (let i = 0; i < 5; i++) {
            const a = -Math.PI / 2 + (i * TAU) / 5 + r * 0.3
            const px = x + Math.cos(a) * 1.05 * u
            const py = y + Math.sin(a) * 1.05 * u
            c.moveTo(px + 0.75 * u, py)
            c.arc(px, py, 0.75 * u, 0, TAU)
          }
          ctr.push(x, y)
        }
      c.fillStyle = col
      c.fill()
      c.beginPath()
      for (let i = 0; i < ctr.length; i += 2) {
        c.moveTo(ctr[i] + 0.55 * u, ctr[i + 1])
        c.arc(ctr[i], ctr[i + 1], 0.55 * u, 0, TAU)
      }
      c.fillStyle = '#f6c84e'
      c.fill()
      break
    }
    case 'kalpli':
      // küçük kalpler: satır satır kayar
      for (let y = y0 + sp * 0.6, r = 0; y < y0 + h + sp; y += sp * 1.25, r++)
        for (let x = x0 + (r % 2 ? sp * 0.75 : 0); x < x0 + w + sp; x += sp * 1.5) {
          const k = 1.55 * u
          c.moveTo(x, y + k * 0.95)
          c.bezierCurveTo(x - k * 1.5, y + k * 0.1, x - k * 1.1, y - k, x, y - k * 0.35)
          c.bezierCurveTo(x + k * 1.1, y - k, x + k * 1.5, y + k * 0.1, x, y + k * 0.95)
        }
      c.fillStyle = col
      c.fill()
      break
    case 'kilim': {
      // kilim: yatay bantlarda içi boş baklava gözleri (göz motifi), bantların arasında ince zikzak; ikinci renk sıcak kırmızı
      const bh = sp * 1.6
      for (let y = y0 + bh * 0.5, r = 0; y < y0 + h + bh; y += bh, r++)
        for (let x = x0 + (r % 2 ? sp : 0); x < x0 + w + sp; x += sp * 2) {
          const q = sp * 0.62
          c.moveTo(x, y - q)
          c.lineTo(x + q, y)
          c.lineTo(x, y + q)
          c.lineTo(x - q, y)
          c.closePath()
          c.moveTo(x, y - q * 0.45)
          c.lineTo(x - q * 0.45, y)
          c.lineTo(x, y + q * 0.45)
          c.lineTo(x + q * 0.45, y)
          c.closePath()
        }
      c.fillStyle = col
      c.fill('evenodd')
      c.beginPath()
      for (let y = y0 + bh, r = 0; y < y0 + h + bh; y += bh, r++) {
        c.moveTo(x0 - 2, y)
        for (let x = x0 - 2, k = 0; x < x0 + w + 3; x += 1.6 * u, k++) c.lineTo(x + 1.6 * u, y + (k % 2 ? 0.8 : -0.8) * u)
      }
      c.strokeStyle = '#c8402e'
      c.globalAlpha = 0.8
      c.lineWidth = 0.9 * u
      c.lineJoin = 'round'
      c.stroke()
      c.globalAlpha = 1
      break
    }
    case 'baklava': {
      // baklava dilimi (argyle): yarı saydam dolu baklavalar dama gibi dizilir, üstünden ince çapraz dikiş geçer
      const bw = sp * 1.5
      const bh = sp * 2
      for (let y = y0, r = 0; y < y0 + h + bh; y += bh, r++)
        for (let x = x0 + (r % 2 ? bw : 0); x < x0 + w + bw; x += bw * 2) {
          c.moveTo(x, y - bh * 0.5)
          c.lineTo(x + bw * 0.5, y)
          c.lineTo(x, y + bh * 0.5)
          c.lineTo(x - bw * 0.5, y)
          c.closePath()
        }
      c.fillStyle = col
      c.globalAlpha = 0.75
      c.fill()
      c.globalAlpha = 1
      c.beginPath()
      for (let k = -h; k < w + h; k += bw * 2) {
        c.moveTo(x0 + k, y0)
        c.lineTo(x0 + k + h * (bw / bh), y0 + h)
        c.moveTo(x0 + k, y0)
        c.lineTo(x0 + k - h * (bw / bh), y0 + h)
      }
      c.strokeStyle = col
      c.globalAlpha = 0.8
      c.lineWidth = 0.5 * u
      c.stroke()
      c.globalAlpha = 1
      break
    }
    case 'gokkusagi': {
      // gökkuşağı şeritleri: göğüs hizasında yumuşak, yarı saydam altı renk bandı (kumaşın rengi aralarda görünür)
      const cols = ['#e2483c', '#f0902e', '#f2cc3a', '#58b05a', '#3a8ad8', '#8a5ac4']
      const bh = 1.7 * u
      const top = y0 + h * 0.3
      c.globalAlpha = 0.85
      cols.forEach((cl, i) => {
        c.fillStyle = cl
        c.fillRect(x0 - 2, top + i * bh, w + 4, bh * 0.92)
      })
      c.globalAlpha = 1
      break
    }
  }
  c.restore()
}

/** ceketin dış yolu (gövde dolgusu ve gövdeye düşen gölgelerin kırpması aynı yolu kullanır) */
function torsoPath(c: CanvasRenderingContext2D, x: number, y: number, turn: number) {
  const f = turn * 1.3
  c.moveTo(x - 8.5, y - 25)
  c.quadraticCurveTo(x + f * 0.5, y - 28.5, x + 8.5 + f * 0.6, y - 25)
  c.quadraticCurveTo(x + 12.6 + f, y - 14, x + 10.4 + f * 0.6, y + 0.6)
  c.quadraticCurveTo(x + 10.9, y + 2.2, x + 10.2, y + 2.4)
  c.quadraticCurveTo(x, y + 4, x - 10.4, y + 2)
  c.quadraticCurveTo(x - 11, y + 1, x - 10.2, y - 0.2)
  c.quadraticCurveTo(x - 11.8 - f * 0.4, y - 12, x - 8.5, y - 25)
  c.closePath()
}

/**
 * Gövdeye düşen gölgeler (14 Aralık 2026, kullanıcı: karakter kâğıt gibi duruyor): katmanlar arasında mesafe olduğunu
 * gösterir. Yakın kolun ceket üstüne düşen gölgesi (ışık sol üstten: sağ alta kayık), ceket yoluna kırpılır.
 */
function armShadow(c: CanvasRenderingContext2D, x: number, y: number, turn: number, sx: number, sy: number, a1: number, a2: number, reach: number, yaw: number) {
  const j = joint(sx, sy, a1, UPPER * reach, a2, FORE * reach, yaw, -1)
  c.save()
  c.beginPath()
  torsoPath(c, x, y, turn)
  c.clip()
  c.beginPath()
  c.moveTo(sx + 2.4, sy + 1.6)
  c.lineTo(j.kx + 2.4, j.ky + 1.6)
  c.lineTo(j.ex + 2.4, j.ey + 1.6)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.strokeStyle = CAST
  c.lineWidth = 8.6
  c.stroke()
  c.restore()
}

function drawTorso(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, turn = 0) {
  // ceket: omuzdan bele hafif daralan yuvarlak gövde, göğüs biraz önde; etek kalçada hafifçe açılır.
  // turn: göğsün dönüşü (yakın omuz öne +): ön kenar ve önteki ayrıntılar (fermuar, yaka, cep) kayar
  const f = turn * 1.3
  const body = () => torsoPath(c, x, y, turn)
  blob(c, body, s.coat, { color: s.coatS, dx: -3.2, dy: -1 })
  if (s.pat && s.patC) drawPattern(c, s.pat, s.patC, x - 12, y - 29, 25, 34, 1, body)
  const zx = x + f
  // gömlek açıklığı ve yaka
  c.beginPath()
  c.moveTo(zx + 1.5, y - 25)
  c.lineTo(zx + 7.5, y - 25)
  c.lineTo(zx + 5.5, y - 12)
  c.closePath()
  c.fillStyle = s.shirt
  c.fill()
  c.strokeStyle = line()
  c.lineWidth = inkW * 0.45
  c.lineJoin = 'round'
  c.stroke()
  // ön kapama: yakadan eteğe inen fermuar (ince hat + çekeceği)
  fine(c, zx + 5.5, y - 12, zx + 6.8, y - 5, zx + 5.8, y + 2.4, inkW * 0.3, line())
  c.setLineDash(SEAM_DASH)
  fine(c, zx + 4.7, y - 11.6, zx + 5.9, y - 5, zx + 5, y + 1.8, 0.5, s.coatS)
  c.setLineDash(NO_DASH)
  stroke(c, [zx + 6.4, y - 11.4, zx + 6.9, y - 9.2], 1, '#d8d2c4', false)
  // dik yaka: boynu saran kalkık kenar
  blob(
    c,
    () => {
      c.moveTo(x - 6.5, y - 26.6)
      c.quadraticCurveTo(x, y - 30.4, x + 7.4 + f * 0.5, y - 26.4)
      c.lineTo(x + 7.8 + f * 0.5, y - 23.6)
      c.quadraticCurveTo(x, y - 26.4, x - 6.8, y - 23.8)
    },
    s.coat,
    { color: s.coatS, dx: 0, dy: -1.4 },
  )
  // yan cep: kapaklı, dikişli
  const px = x + f * 0.6
  blob(
    c,
    () => {
      c.moveTo(px - 7.4, y - 10.4)
      c.lineTo(px - 0.6, y - 10.6)
      c.lineTo(px - 1, y - 8.4)
      c.quadraticCurveTo(px - 4, y - 7.4, px - 7.2, y - 8.2)
    },
    s.coat,
    { color: s.coatS, dx: 0, dy: -1 },
  )
  fine(c, px - 7.4, y - 6.6, px - 4, y - 3.8, px - 0.8, y - 6.6, 0.6, s.coatS)
  // etek ucu: ribanalı bant (kumaş dokusu)
  c.save()
  c.beginPath()
  body()
  c.clip()
  c.fillStyle = 'rgba(40,20,50,0.16)'
  c.fillRect(x - 13, y - 2, 27, 7)
  c.beginPath()
  for (let i = -8; i <= 8; i += 2) {
    c.moveTo(x + i, y - 1.6)
    c.lineTo(x + i + 0.2, y + 3)
  }
  c.strokeStyle = 'rgba(40,20,50,0.18)'
  c.lineWidth = 0.5
  c.stroke()
  c.restore()
  // etek dikişi; kapitone montta (Uktun) iki dilim dikişi
  fine(c, x - 9, y - 1.2, x - 1, y + 1, x + 5.8, y - 0.4, 0.9, s.coatS)
  if (s.quilt) {
    fine(c, x - 10.2, y - 8.6, x - 2, y - 6.4, x + 5.8 + f * 0.6, y - 8, 0.9, s.coatS)
    fine(c, x - 10.4, y - 16, x - 2, y - 14, x + 5.4 + f * 0.6, y - 15.4, 0.9, s.coatS)
    // dilimlerin kabarığında ışık
    fine(c, x - 8.6, y - 12.6, x - 4, y - 11.6, x + 0.6, y - 12, 0.9, 'rgba(255,240,200,0.32)')
    fine(c, x - 8.4, y - 5.2, x - 4, y - 4.2, x + 0.6, y - 4.6, 0.9, 'rgba(255,240,200,0.28)')
  }
  // kumaş kıvrımları: koltuk altından bele inen çekme kıvrımı, sırtta bel büzgüsü, etekte iki kısa kırışık
  fine(c, x + 2.6 + f * 0.4, y - 21.4, x + 1.4, y - 17, x + 3.2 + f * 0.3, y - 13.4, 0.75, s.coatS)
  fine(c, x - 9.6, y - 6.4, x - 7.8, y - 5.2, x - 6.6, y - 6.8, 0.75, s.coatS)
  fine(c, x - 10, y - 3.8, x - 8.4, y - 2.8, x - 7, y - 3.6, 0.7, s.coatS)
  fine(c, x + 8.2 + f * 0.5, y - 6, x + 9.2 + f * 0.6, y - 3.6, x + 8.6 + f * 0.5, y - 1.4, 0.7, s.coatS)
  // ceket parlaması sol kenarda: omuzda dolgun, bele doğru incelir
  stroke(c, [x - 7.4, y - 22.4, x - 8.8, y - 13], 2.1, s.coatL, false)
  stroke(c, [x - 8.8, y - 11, x - 8.2, y - 4], 1.3, s.coatL, false)
}

// Aynı anda bir karakter boyanır. Kurdele her kare on yeni nokta ayırmasın.
const scarfPoints = Array.from({ length: 10 }, (): [number, number] => [0, 0])

/**
 * Atkı. Arka uç ensedeki düğümden çıkan bir kurdeledir: dururken sırta sarkar ve hafifçe salınır, koşarken geriye
 * uzanıp dalga dalga çırpınır (dalga düğümden uca doğru yürür), düşerken yukarı savrulur. lift: -1 aşağı .. 1 yukarı.
 */
function drawScarf(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, t: number, flow: number, lift: number) {
  const ox = x - 6
  const oy = y - 24.5
  // flow: 0 sarkık .. 1 koşu .. 1,4 dash; ara değerler sürekli (oyunda gecikmeli izler: render.ts heroAnim)
  const f = Math.max(0, Math.min(1, flow))
  const over = Math.max(0, Math.min(0.4, flow - 1))
  // Dash'te gövde öne yatar: atkı gövdeye göre aşağı iner ki dünyada yukarı dikilmesin, gidişin tersine aksın.
  // Rüzgâr dururken de rengi görünür kılar. Sıçrayışta atkı arkada kalır, hareket yönünü kapatmaz.
  const long = s.back === 'long' || s.back === 'tail' || s.back === 'braid' || s.back === 'pigtails'
  const breeze = Math.sin(t * 2.6)
  const ex = (-(long ? 20 : 14) - Math.abs(lift) * 6 + 1.8 * breeze) * (1 - f) - (long ? 37 : 30) * f * (1 + over * 0.32)
  const ey = (12 - lift * 18 + 2.3 * breeze) * (1 - f) + (1 - lift * 13) * f + Math.max(0, over - 0.22) * 178 * (1 - Math.max(0, Math.min(1, lift)))
  const len = Math.hypot(ex, ey)
  const nx = -ey / len
  const ny = ex / len
  // iki dalga karışır: dururken yavaş salınım, koşarken hızlı çırpınma (hız değişince evre sıçramaz)
  const fast = 2.8 * (f + over * 1.5)
  const slow = 0.8 * (1 - f)
  // kurdelenin iki kenarı: u düğümden uca 0..1, side +1 / -1
  let index = 0
  const P = (u: number, side: number) => {
    const wave = Math.sin(t * 13 - u * 5.6)
    const wv = (wave * fast + Math.sin(t * 2.6 - u * 4.4) * slow) * u
    // Dalganın kıvrılan yüzü daralır, serbest uçta savrulma genişler.
    const off = wv + side * (2.65 + u * (1.7 + f * 0.75 * wave))
    const p = scarfPoints[index++]
    p[0] = ox + ex * u + nx * off
    p[1] = oy + ey * u + ny * off - Math.sin(u * Math.PI) * (1.6 - f * (1.6 + 2.2 * lift))
    return p
  }
  const a1 = P(0.34, 1)
  const a2 = P(0.7, 1)
  const a3 = P(1, 1)
  const b1 = P(0.34, -1)
  const b2 = P(0.7, -1)
  const b3 = P(1.06, -1)
  const n = P(0.84, 0)
  c.beginPath()
  c.moveTo(ox + 1, oy - 2.2)
  c.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], a3[0], a3[1])
  c.lineTo(n[0], n[1])
  c.lineTo(b3[0], b3[1])
  c.bezierCurveTo(b2[0], b2[1], b1[0], b1[1], ox + 1.5, oy + 2.6)
  c.closePath()
  c.strokeStyle = edgeOf(s.scarf)
  c.lineWidth = edgeW() * 0.94
  c.lineJoin = 'round'
  c.stroke()
  c.fillStyle = s.scarf
  c.fill()
  // Üst kenardaki ipek parıltısı ve örgü ucundaki açık şerit dalgayla gezer.
  c.beginPath()
  c.moveTo(ox, oy - 1.4)
  c.bezierCurveTo(a1[0] - nx, a1[1] - ny, a2[0] - nx, a2[1] - ny, a3[0] - nx, a3[1] - ny)
  c.strokeStyle = GLINT
  c.lineWidth = 1
  c.stroke()
  // kurdelenin alt yarısı gölgede
  const m1 = P(0.34, -0.5)
  const m2 = P(0.7, -0.5)
  const m3 = P(0.98, -0.52)
  c.beginPath()
  c.moveTo(ox, oy + 1.2)
  c.bezierCurveTo(m1[0], m1[1], m2[0], m2[1], m3[0], m3[1])
  c.strokeStyle = s.scarfS
  c.lineWidth = 2.1
  c.lineCap = 'butt'
  c.stroke()
  fine(c, a2[0] - nx, a2[1] - ny, (a2[0] + b2[0]) * 0.5, (a2[1] + b2[1]) * 0.5, b2[0] + nx, b2[1] + ny, 1.15, 'rgba(255,243,205,0.65)')
  // boyun sargısı
  blob(
    c,
    () => {
      c.moveTo(x - 8, y - 28)
      c.quadraticCurveTo(x, y - 31, x + 8.5, y - 27.5)
      c.lineTo(x + 8, y - 22.5)
      c.quadraticCurveTo(x, y - 25, x - 8, y - 23)
    },
    s.scarf,
    { color: s.scarfS, dx: 0, dy: -2.2 },
  )
  fine(c, x - 5.4, y - 27.4, x - 1, y - 28.6, x + 3, y - 28, 1.1, GLINT)
  // önden düşen uç: adımla hafifçe sallanır
  const sw = Math.sin(t * 13 + 1.3) * 1.1 * f + Math.sin(t * 2.6 + 1.3) * 0.3 * (1 - f)
  c.beginPath()
  c.moveTo(x + 2.5, y - 24)
  c.lineTo(x + 6.5, y - 24)
  c.lineTo(x + 6.2 + sw, y - 12.6)
  c.lineTo(x + 4 + sw, y - 14.6)
  c.lineTo(x + 2 + sw, y - 12.4)
  c.closePath()
  c.strokeStyle = edgeOf(s.scarf)
  c.lineWidth = edgeW()
  c.stroke()
  c.fillStyle = s.scarf
  c.fill()
  stroke(c, [x + 5.6, y - 22.6, x + 5.3 + sw, y - 14.6], 1.3, s.scarfS, false)
}

function eye(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, w: number, blink: boolean, happy: boolean, lash: boolean, ex: Expr = 'ozgun', gaze = 0) {
  c.lineCap = 'round'
  if ((ex === 'sevecen' || ex === 'kahkaha') && !blink) {
    // kapalı, yukarı kavisli gülen göz (^ ^)
    c.beginPath()
    c.moveTo(x - w - 0.2, y + 1.6)
    c.quadraticCurveTo(x, y - 4, x + w + 0.2, y + 1.6)
    c.strokeStyle = INK
    c.lineWidth = 1.3
    c.stroke()
    if (lash) {
      c.beginPath()
      c.moveTo(x - w - 0.2, y + 1.6)
      c.lineTo(x - w - 1.6, y + 0.4)
      c.lineWidth = 1.3
      c.stroke()
    }
    return
  }
  if (blink) {
    c.beginPath()
    c.moveTo(x - w, y + 0.5)
    c.quadraticCurveTo(x, y + 2.4, x + w, y + 0.5)
    if (lash) {
      c.moveTo(x - w, y + 0.5)
      c.lineTo(x - w - 1.3, y + 1.5)
    }
    c.strokeStyle = INK
    c.lineWidth = 1.2
    c.stroke()
    return
  }
  // küçük badem göz (videodaki gibi sade): koyu iris, minik parıltı, ince üst kapak. Şaşkında iri ve yuvarlak,
  // neşelide biraz dolgun; bakış irisi göz içinde kaydırır
  const rx = w * (ex === 'saskin' ? 0.66 : 0.56)
  const ry = happy ? 2.8 : ex === 'saskin' ? 3 : 2.6
  const gx = w * 0.12 + gaze * w * 0.22
  c.beginPath()
  c.ellipse(x + gx, y + 0.2, rx, ry, 0, 0, TAU)
  c.fillStyle = s.iris
  c.fill()
  c.beginPath()
  c.ellipse(x + gx + rx * 0.12, y + 0.35, rx * 0.66, ry * 0.7, 0, 0, TAU)
  c.fillStyle = INK
  c.fill()
  // iki parıltı: büyüğü sol üstte (ışık), küçüğü sağ altta; göz canlı ve sevimli durur
  c.beginPath()
  c.arc(x + gx - rx * 0.28, y - ry * 0.3, Math.max(0.5, rx * 0.42), 0, TAU)
  c.moveTo(x + gx + rx * 0.42 + Math.max(0.3, rx * 0.17), y + ry * 0.42)
  c.arc(x + gx + rx * 0.42, y + ry * 0.42, Math.max(0.3, rx * 0.17), 0, TAU)
  c.fillStyle = '#ffffff'
  c.fill()
  // uykulu ve kurnaz bakış: üst kapak gözün yarısına (kurnazda üçte birine) iner
  if (ex === 'uykulu' || ex === 'kurnaz') {
    const ly = y - ry + ry * (ex === 'uykulu' ? 1.1 : 0.7)
    c.save()
    c.beginPath()
    c.ellipse(x + gx, y + 0.2, rx + 0.5, ry + 0.5, 0, 0, TAU)
    c.clip()
    c.beginPath()
    c.rect(x - w - 2, y - ry - 4, w * 2 + 4, ly - (y - ry - 4))
    c.fillStyle = s.skin
    c.fill()
    c.restore()
    c.beginPath()
    c.moveTo(x + gx - rx - 0.8, ly + 0.3)
    c.quadraticCurveTo(x + gx, ly + 1, x + gx + rx + 0.8, ly)
    c.strokeStyle = INK
    c.lineWidth = 1.1
    c.stroke()
    return
  }
  // üst kapak: gözün üstünde ince yay; kadında dış uçta kısa kirpik
  c.beginPath()
  c.moveTo(x + gx - rx - 0.7, y - ry * 0.25)
  c.quadraticCurveTo(x + gx, y - ry - (happy ? 1.6 : 1.1), x + gx + rx + 0.7, y - ry * 0.35)
  if (lash) {
    c.moveTo(x + gx - rx - 0.7, y - ry * 0.25)
    c.lineTo(x + gx - rx - 1.9, y - ry * 0.75)
  }
  c.strokeStyle = INK
  c.lineWidth = 1.3
  c.stroke()
}

/** kaş: buruna bakan ucu dolgun, dış ucu incelen fırça izi */
function brow(c: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, th: number, color: string) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx, cy, x1, y1)
  c.lineTo(x1 + 0.1, y1 + th)
  c.quadraticCurveTo(cx, cy + th * 1.5, x0, y0)
  c.closePath()
  c.fillStyle = color
  c.fill()
  c.strokeStyle = color
  c.lineWidth = 0.7
  c.lineJoin = 'round'
  c.stroke()
}

/** başın ardındaki saç: Mağaza arka saçı ve omuza dökülen uzun saç; başlık takılıysa başlık hattının altı */
function drawBackHair(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, hf: ReturnType<typeof heroHead>, seat: ReturnType<typeof hatSeat> | null, hair: number, lift: number, t: number, moving: boolean) {
  c.save()
  if (seat) clipUnderHat(c, hf, seat)
  // Mağaza arka saçı (at kuyruğu, örgü, küt kesim): omuzdan önce, başın arkasında
  drawHairBack(c, s.back ?? 'none', hf, { t, moving, hair, lift }, s, !!seat)
  // arka saç (uzun): omuzların arkasından sırta dökülür, uçları tutam tutam ayrılır; savruldukça uçlar gecikerek izler
  if (s.back === 'long') {
    // Karışım gecikmeli saç hızından gelir. Hız eşiğinde iki ayrı saatin evresi birden atlamaz.
    const fl = clamp01(hair)
    const sw = hair * 4.3 + Math.sin(t * 11) * 0.66 * fl + Math.sin(t * 1.7) * 0.24 * (1 - fl)
    // uçların gecikmeli salınımı ve düşerken yukarı kalkışı
    const tp = Math.sin(t * 11 - 1.4) * 1.9 * fl + Math.sin(t * 1.7 - 1.4) * 0.45 * (1 - fl)
    const up = lift * 7 + tp * 0.45
    blob(
      c,
      () => {
        c.moveTo(hx - 5, hy - 20)
        c.bezierCurveTo(hx - 21, hy - 19, hx - 24 - sw * 0.4, hy - 2, hx - 20 - sw, hy + 14 - up * 0.3)
        c.quadraticCurveTo(hx - 21 - sw * 1.6, hy + 23 - up * 0.7, hx - 24.5 - sw * 2.2 - tp, hy + 30 - up)
        c.quadraticCurveTo(hx - 19 - sw * 1.6, hy + 28 - up * 0.8, hx - 17.5 - sw * 1.5, hy + 23.5 - up * 0.6)
        c.quadraticCurveTo(hx - 16.5 - sw * 1.6, hy + 29 - up * 0.8, hx - 15.5 - sw * 1.8 - tp, hy + 33.5 - up)
        c.quadraticCurveTo(hx - 11.5 - sw * 1.2, hy + 29.5 - up * 0.7, hx - 11 - sw, hy + 24 - up * 0.5)
        c.quadraticCurveTo(hx - 9 - sw * 1.1, hy + 28 - up * 0.6, hx - 6.5 - sw * 1.2 - tp * 0.7, hy + 30.5 - up * 0.8)
        c.quadraticCurveTo(hx - 3.5 - sw * 0.5, hy + 22 - up * 0.3, hx - 4, hy + 12)
        c.lineTo(hx + 1, hy + 2)
      },
      s.hair,
      { color: s.hairS, dx: -3.2, dy: -1.2 },
    )
    // tutam ayrımları (ince mürekkep), akışı izleyen tel ve sırtta ışık şeridi
    fine(c, hx - 16.4, hy + 6, hx - 16.6 - sw * 0.9, hy + 15 - up * 0.3, hx - 17.5 - sw * 1.5, hy + 23.5 - up * 0.6, inkW * 0.3, line())
    fine(c, hx - 10.4, hy + 10, hx - 10.2 - sw * 0.7, hy + 17 - up * 0.3, hx - 11 - sw, hy + 24 - up * 0.5, inkW * 0.3, line())
    fine(c, hx - 13.4, hy - 4, hx - 14 - sw * 0.4, hy + 6, hx - 13.4 - sw * 0.9, hy + 14 - up * 0.2, 0.9, s.hairS)
    sheen(c, hx - 19, hy - 9, hx - 21.4 - sw * 0.6, hy + 4, hx - 20.2 - sw * 1.3, hy + 17 - up * 0.4, 4.4, s.hairL)
    sheen(c, hx - 9, hy + 2, hx - 8.6 - sw * 0.6, hy + 12, hx - 8.8 - sw, hy + 21 - up * 0.4, 3, s.hairL)
    fine(c, hx - 20, hy - 7, hx - 22.4 - sw * 0.6, hy + 5, hx - 21.4 - sw * 1.3, hy + 16 - up * 0.4, 1.9, s.hairL)
    fine(c, hx - 13.8 - sw * 0.5, hy + 12 - up * 0.2, hx - 14.2 - sw * 1.1, hy + 20 - up * 0.5, hx - 15.4 - sw * 1.6 - tp * 0.6, hy + 28 - up * 0.8, 0.9, s.hairL)
    fine(c, hx - 20.6 - sw * 1.6, hy + 20 - up * 0.6, hx - 21 - sw * 1.8, hy + 23 - up * 0.7, hx - 22.4 - sw * 2 - tp * 0.8, hy + 26.4 - up * 0.9, 1.1, s.hairL)
  }
  c.restore()
}

function drawHead(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, blink: boolean, hair: number, lift: number, t: number, moving: boolean, happy = false, kit: Kit = NO_KIT, gaze = 0, mouth?: 'yawn', yaw = 0) {
  const acc = kit.head
  const ex = s.expr ?? 'ozgun'
  // neşeli ifade: markanın neşeli yüzüyle aynı (iri göz, yüksek kaş, açık gülüş)
  if (ex === 'neseli' || ex === 'kahkaha') happy = true
  // utangaç: bakış yana kaçar
  if (ex === 'utangac') gaze -= 0.75
  // neşeli yüzde perçem uçları kaşı örtmesin diye biraz yukarıda biter
  const fr = happy ? 3.4 : 0
  const hx = x + 1.5
  const hy = y - 47
  const fem = !!s.fem || s.hat === 'yazma'
  const front = frontOf(s)
  const hf = heroHead(hx, hy)
  // başı örten başlık saç hacmine oturur: başlık hattının üstündeki saç başlığın altında kalır (hairDraw `hatSeat`)
  const seat = COVERS_HEAD.has(acc) ? hatSeat(acc, front, s.back ?? 'none', true) : null
  const headFlat = c
  if (yaw > 0.02) {
    // dönen baş: arka saç başın ardında ortalanır, yüz ve ön saç kürenin üstünde kayar
    const flat = c
    const back = s.back ?? 'none'
    // tek parça toplanan saç (at kuyruğu, örgü) ensenin ardına kayar; omuza dökülen saç iki yandan görünür
    const single = back === 'tail' || back === 'braid' || back === 'hightail'
    if (!single && back !== 'none') {
      flat.save()
      flat.translate(hx + 1, 0)
      flat.scale(-yaw, 1)
      flat.translate(-(hx + 1), 0)
      drawBackHair(headYaw.begin(flat, HEAD_SHAPE, hx + 1, hy, 16.6, yaw), s, hx, hy, hf, seat, hair, lift, t, moving)
      flat.restore()
    }
    flat.save()
    if (single) flat.translate(15 * yaw, 0)
    drawBackHair(single ? flat : headYaw.begin(flat, HEAD_SHAPE, hx + 1, hy, 16.6, yaw), s, hx, hy, hf, seat, hair, lift, t, moving)
    flat.restore()
    c = headYaw.begin(flat, HEAD_SHAPE, hx + 1, hy, 16.6, yaw)
    // uzak kulak yüzün ardından çıkar
    if (s.hat !== 'yazma' && yaw > 0.3) {
      const out = (yaw - 0.3) / 0.7
      blob(flat, () => flat.ellipse(hx + 14.4 + 2.4 * out, hy + 1.6, 2.4, 3.5, -0.2, 0, TAU), s.skinS)
    }
  } else drawBackHair(c, s, hx, hy, hf, seat, hair, lift, t, moving)
  // boyun: çenenin gölgesinde
  stroke(c, [hx - 1, hy + 14, hx - 1, hy + 19], 6.5, s.skinS)
  // kafa: hafif oval, çene öne doğru
  const skull = () => {
    c.moveTo(hx - 15, hy - 2)
    c.bezierCurveTo(hx - 16, hy - 19, hx + 14, hy - 22, hx + 17, hy - 4)
    c.bezierCurveTo(hx + 18.5, hy + 4, hx + 15, hy + 13, hx + 6, hy + 15.5)
    c.bezierCurveTo(hx - 3, hy + 17.5, hx - 14, hy + 12, hx - 15, hy - 2)
  }
  blob(c, skull, s.skin, { color: s.skinS, dx: -1.5, dy: -2.3 })
  // saçın (ya da başlığın) alna düşen gölgesi
  c.beginPath()
  if (front === 'fringe') {
    c.moveTo(hx + 1, hy - 14)
    c.lineTo(hx + 15.6, hy - 11)
    c.lineTo(hx + 15.8, hy - 7.6 - fr)
    c.quadraticCurveTo(hx + 9, hy - 9.4 - fr, hx + 1.6, hy - 11.6)
  } else if (s.hat !== 'yazma') {
    c.moveTo(hx - 2, hy - 12.5)
    c.lineTo(hx + 15.2, hy - 12)
    c.lineTo(hx + 15.5, hy - 8.8)
    c.quadraticCurveTo(hx + 7, hy - 10.8, hx - 1, hy - 8.6)
    c.quadraticCurveTo(hx - 4.6, hy - 4, hx - 5.6, hy + 1.6)
    c.lineTo(hx - 7.4, hy + 1)
  }
  c.closePath()
  c.fillStyle = s.skinS
  c.fill()
  // yanaklar
  c.fillStyle = s.blush
  c.beginPath()
  c.ellipse(hx + 2.6, hy + 7.6, 3.3, 1.9, 0, 0, TAU)
  c.ellipse(hx + 14.3, hy + 7.2, 1.9, 1.7, 0, 0, TAU)
  c.fill()
  if (ex === 'utangac') {
    // utangaç: yanaklar kızarır, yakın yanakta üç kısa kızarıklık çizgisi
    c.fillStyle = s.blush
    c.beginPath()
    c.ellipse(hx + 2.4, hy + 7.4, 4.2, 2.5, 0, 0, TAU)
    c.ellipse(hx + 14.3, hy + 7.2, 2.3, 2, 0, 0, TAU)
    c.fill()
    for (const d of [-1.8, 0, 1.8]) fine(c, hx + 1.6 + d, hy + 6.4, hx + 1.2 + d, hy + 7.6, hx + 0.8 + d, hy + 8.6, 0.7, 'rgba(200,70,80,0.55)')
  }
  c.beginPath()
  c.ellipse(hx + 1.6, hy + 6.7, 1.1, 0.6, -0.4, 0, TAU)
  c.fillStyle = GLINT
  c.fill()
  // gözler: yakın göz büyük, uzak göz yüz kenarında dar
  const shut = blink || mouth === 'yawn'
  // göz kırpan: yakın göz gülerek kapanır, uzak göz açık
  eye(c, s, hx + 5, hy + 1.4, 3.3, shut, happy, fem, ex === 'gozkirp' ? 'sevecen' : ex, gaze)
  eye(c, s, hx + 13.3, hy + 1.1, 2.3, shut, happy, false, ex, gaze)
  // kaşlar: gözün epey üstünde ve yukarı kavisli (yüz yumuşak ve meraklı baksın); buruna bakan uç dolgun
  const th = fem ? 0.8 : s.beard ? 1.25 : 1.05
  if (happy || ex === 'saskin') {
    const up = ex === 'saskin' ? -1.6 : 0
    brow(c, hx + 0.8, hy - 7.8 + up, hx + 4.8, hy - 12.6 + up, hx + 8.8, hy - 9.2 + up, th, s.brow)
    brow(c, hx + 16.2, hy - 8 + up, hx + 13.8, hy - 11.8 + up, hx + 11.5, hy - 9.4 + up, th * 0.9, s.brow)
  } else if (ex === 'uykulu') {
    brow(c, hx + 0.9, hy - 4.8, hx + 4.6, hy - 6.6, hx + 8.5, hy - 5.8, th, s.brow)
    brow(c, hx + 16, hy - 5.6, hx + 13.9, hy - 7.4, hx + 11.5, hy - 6.2, th * 0.9, s.brow)
  } else if (ex === 'kurnaz') {
    // yakın kaş çatık, uzak kaş havada
    brow(c, hx + 0.9, hy - 4.4, hx + 4.6, hy - 7.2, hx + 8.5, hy - 8.4, th, s.brow)
    brow(c, hx + 16.2, hy - 9.4, hx + 13.9, hy - 13.2, hx + 11.5, hy - 10.4, th * 0.9, s.brow)
  } else if (ex === 'kararli') {
    // kararlı: kaşlar düz ve biraz alçak, iç uç hafif iner ama gözün epey üstünde kalır (dostça)
    brow(c, hx + 0.9, hy - 6.6, hx + 4.6, hy - 8.6, hx + 8.5, hy - 7.2, th * 1.1, s.brow)
    brow(c, hx + 16, hy - 7.6, hx + 13.9, hy - 9, hx + 11.5, hy - 7.6, th, s.brow)
  } else if (ex === 'gozkirp') {
    // göz kırpan: kapanan gözün kaşı yumuşakça iner, öbürü kalkar
    brow(c, hx + 0.9, hy - 5.8, hx + 4.6, hy - 9.4, hx + 8.5, hy - 7.6, th, s.brow)
    brow(c, hx + 16.2, hy - 8.6, hx + 13.9, hy - 12.4, hx + 11.5, hy - 9.8, th * 0.9, s.brow)
  } else if (ex === 'sevecen' || ex === 'utangac') {
    brow(c, hx + 0.9, hy - 6.8, hx + 4.6, hy - 10.8, hx + 8.5, hy - 8.8, th, s.brow)
    brow(c, hx + 16, hy - 7.4, hx + 13.9, hy - 10.4, hx + 11.5, hy - 8.8, th * 0.9, s.brow)
  } else {
    brow(c, hx + 0.9, hy - 6.2, hx + 4.6, hy - 10.4, hx + 8.5, hy - 8.3, th, s.brow)
    brow(c, hx + 16, hy - 7, hx + 13.9, hy - 10, hx + 11.5, hy - 8.4, th * 0.9, s.brow)
  }
  // burun: profilde küçük bir kıvrım
  fine(c, hx + 10.5, hy + 3.8, hx + 12.3, hy + 6.9, hx + 10.2, hy + 7.5, 1.4, s.skinS)
  // sakal (ozan): çene hattını sarar, bıyıkla ağzı çerçeveler
  if (s.beard) {
    blob(
      c,
      () => {
        c.moveTo(hx - 9, hy + 2)
        c.quadraticCurveTo(hx - 8, hy + 12, hx - 1, hy + 15)
        c.quadraticCurveTo(hx + 7, hy + 19, hx + 13.5, hy + 13)
        c.quadraticCurveTo(hx + 16.5, hy + 9, hx + 16.6, hy + 6)
        c.quadraticCurveTo(hx + 12, hy + 7, hx + 9, hy + 7.2)
        c.quadraticCurveTo(hx + 3, hy + 7.5, hx - 2, hy + 9)
        c.quadraticCurveTo(hx - 5, hy + 6, hx - 6, hy + 1.5)
      },
      s.beard,
      { color: s.beardS!, dx: -1.6, dy: -1.8 },
    )
    // sakal telleri
    fine(c, hx - 4.6, hy + 9, hx - 2.6, hy + 12.4, hx + 0.6, hy + 13.8, 0.9, s.beardS!)
    fine(c, hx + 3.4, hy + 11.4, hx + 5.4, hy + 14.4, hx + 8.4, hy + 15, 0.9, s.beardS!)
  }
  // kısa sakal (Memo): çene hattında koyu şerit, favoriye bağlı; ağzın üstünde ince bıyık
  if (s.trim) {
    c.save()
    c.beginPath()
    skull()
    c.clip()
    c.beginPath()
    c.moveTo(hx - 10, hy + 2)
    c.lineTo(hx - 6.2, hy + 1.5)
    c.quadraticCurveTo(hx - 5, hy + 8.6, hx + 1.6, hy + 11.4)
    c.quadraticCurveTo(hx + 4.4, hy + 9.6, hx + 6.6, hy + 9.4)
    c.quadraticCurveTo(hx + 6.4, hy + 12.6, hx + 9, hy + 13.2)
    c.quadraticCurveTo(hx + 12.6, hy + 13.6, hx + 19, hy + 11.6)
    c.lineTo(hx + 19, hy + 20)
    c.lineTo(hx - 12, hy + 20)
    c.closePath()
    c.fillStyle = s.trim
    c.fill()
    // çene altında tek kademe gölge
    c.beginPath()
    c.moveTo(hx - 4, hy + 20)
    c.quadraticCurveTo(hx + 4, hy + 13.4, hx + 19, hy + 14.2)
    c.lineTo(hx + 19, hy + 20)
    c.closePath()
    c.fillStyle = s.trimS!
    c.fill()
    c.restore()
    // bıyık
    fine(c, hx + 6.6, hy + 9.6, hx + 10.4, hy + 7.4, hx + 14.8, hy + 8.4, 1.7, s.trim)
    // sakalın örttüğü çene hattı yeniden çekilir
    c.beginPath()
    skull()
    c.closePath()
    c.strokeStyle = edgeOf(s.skin)
    c.lineWidth = edgeW()
    c.stroke()
  }
  // ağız
  if (mouth === 'yawn') {
    // esneme: iri, yuvarlak açık ağız; içinde dil
    const yawn = () => {
      c.beginPath()
      c.ellipse(hx + 10.6, hy + 11.2, 2.6, 3.5, 0.1, 0, TAU)
    }
    yawn()
    c.fillStyle = '#7a2036'
    c.fill()
    c.save()
    yawn()
    c.clip()
    c.beginPath()
    c.ellipse(hx + 10.8, hy + 13.6, 2.3, 1.6, 0, 0, TAU)
    c.fillStyle = '#e8687a'
    c.fill()
    c.restore()
    yawn()
    c.strokeStyle = INK
    c.lineWidth = 1.15
    c.stroke()
  } else if (happy) {
    // açık gülümseme: burnun altında küçük, yuvarlak hatlı "D"; üst hat köşelerde hafif kalkık, içinde dil.
    // Uzak köşe yüz kenarına değmez (profilde kama gibi görünüyordu).
    // Kısa sakallıda (Memo) ağız sakalın ağız boşluğunu tam doldurur: yoksa yanında ten rengi bir şerit açık kalır.
    // kahkahada ağız daha geniş ve derin açılır
    const big = ex === 'kahkaha' ? 1.6 : 0
    const x0 = (s.trim ? 6.7 : 8.1) - big * 0.5
    const mouth = () => {
      c.moveTo(hx + x0, hy + 9.5 - big * 0.3)
      c.quadraticCurveTo(hx + 10.4, hy + 10.5 - big * 0.2, hx + 13.2 + big * 0.3, hy + 9.1 - big * 0.4)
      c.bezierCurveTo(hx + 13.3 + big * 0.3, hy + 12.4 + big, hx + 11.6, hy + 13.6 + big, hx + 10.2, hy + 13.5 + big)
      c.bezierCurveTo(hx + x0 + 1, hy + 13.4 + big, hx + x0 - 0.1, hy + 12, hx + x0, hy + 9.5 - big * 0.3)
    }
    c.beginPath()
    mouth()
    c.closePath()
    c.fillStyle = '#7a2036'
    c.fill()
    c.save()
    c.clip()
    c.beginPath()
    c.ellipse(hx + 10.7, hy + 13.4 + big, 2.1 + big * 0.3, 1.5 + big * 0.3, 0, 0, TAU)
    c.fillStyle = '#e8687a'
    c.fill()
    c.restore()
    c.beginPath()
    mouth()
    c.closePath()
    c.strokeStyle = INK
    c.lineWidth = 1.15
    c.lineJoin = 'round'
    c.stroke()
  } else if (ex === 'saskin') {
    // şaşkın: küçük, yuvarlak "o"
    c.beginPath()
    c.ellipse(hx + 10.8, hy + 11.8, 1.8, 2.4, 0, 0, TAU)
    c.fillStyle = '#7a2036'
    c.fill()
    c.strokeStyle = INK
    c.lineWidth = 1.1
    c.stroke()
  } else if (ex === 'uykulu') {
    c.beginPath()
    c.moveTo(hx + 8.6, hy + 10.9)
    c.quadraticCurveTo(hx + 10.8, hy + 11.9, hx + 13, hy + 10.5)
    c.strokeStyle = s.beard ? '#e8b8a0' : fem ? '#b8384e' : '#8e3a3c'
    c.lineWidth = 1.3
    c.lineCap = 'round'
    c.stroke()
  } else if (ex === 'utangac') {
    // utangaç: küçük, kısa, hafif dalgalı gülümseme
    c.beginPath()
    c.moveTo(hx + 9.2, hy + 10.8)
    c.quadraticCurveTo(hx + 10.4, hy + 11.9, hx + 11.4, hy + 11)
    c.quadraticCurveTo(hx + 12.3, hy + 11.7, hx + 13, hy + 10.5)
    c.strokeStyle = s.beard ? '#e8b8a0' : fem ? '#b8384e' : '#8e3a3c'
    c.lineWidth = 1.3
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.stroke()
  } else if (ex === 'kararli') {
    // kararlı: kapalı, kendinden emin kısa gülüş; uzak köşe biraz kalkık
    c.beginPath()
    c.moveTo(hx + 8.4, hy + 10.6)
    c.quadraticCurveTo(hx + 11, hy + 12, hx + 13.8, hy + 9.8)
    c.strokeStyle = s.beard ? '#e8b8a0' : fem ? '#b8384e' : '#8e3a3c'
    c.lineWidth = 1.5
    c.lineCap = 'round'
    c.stroke()
    fine(c, hx + 13.8, hy + 9.8, hx + 14.6, hy + 10.4, hx + 14.4, hy + 11.4, 0.8, s.skinS)
  } else if (ex === 'kurnaz') {
    // tek yana kıvrılan sırıtış; uzak köşede gamze
    c.beginPath()
    c.moveTo(hx + 7.6, hy + 11)
    c.quadraticCurveTo(hx + 11.6, hy + 12.4, hx + 14.6, hy + 7.8)
    c.strokeStyle = s.beard ? '#e8b8a0' : fem ? '#b8384e' : '#8e3a3c'
    c.lineWidth = 1.6
    c.lineCap = 'round'
    c.stroke()
    fine(c, hx + 14.6, hy + 7.8, hx + 15.6, hy + 8.6, hx + 15.2, hy + 10, 0.9, s.skinS)
  } else {
    // gülümseme: geniş, uzak köşe yukarıda; altında dudak gölgesi
    const wide = ex === 'sevecen' || ex === 'gozkirp' ? 1.7 : 0
    c.beginPath()
    c.moveTo(hx + 7.6 - wide * 0.4, hy + 10)
    c.quadraticCurveTo(hx + 10.8, hy + 12.9 + wide, hx + 14 + wide * 0.3, hy + 9.5)
    c.strokeStyle = s.beard ? '#e8b8a0' : fem ? '#b8384e' : '#8e3a3c'
    c.lineWidth = 1.4
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.stroke()
    if (!s.beard) fine(c, hx + 9.8, hy + 13.2, hx + 11.2, hy + 13.9, hx + 12.5, hy + 12.9, 0.9, s.trim ? s.trimS! : s.skinS)
  }
  // bıyık (sakalsız): ağzın üstünde iki yana sarkan kalın fırça
  if (s.mustache && !s.beard) {
    c.strokeStyle = INK
    c.lineWidth = 2.4 + inkW * 0.62
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(hx + 6.4, hy + 9.2)
    c.quadraticCurveTo(hx + 10.6, hy + 6.6, hx + 15, hy + 9)
    c.stroke()
    c.strokeStyle = s.mustache
    c.lineWidth = 2.4
    c.stroke()
  }
  const hsh = { color: s.hairS, dx: -2.8, dy: -2.2 }
  // ön saç: başlık takılıysa başlık hattının altı
  c.save()
  if (seat) clipUnderHat(c, hf, seat)
  if (front === 'fringe') {
    // tepe: kabarık; yana taranmış iki uçlu perçem; şakaktan kulağın önüne inen ince bir tutam.
    // Kulak, boyun ve çene açıkta kalır: saç yüzü sarmaz, arkaya dökülür.
    blob(
      c,
      () => {
        c.moveTo(hx - 15.5, hy + 5)
        c.bezierCurveTo(hx - 21, hy - 14, hx - 8, hy - 28, hx + 5, hy - 25)
        c.bezierCurveTo(hx + 13, hy - 24, hx + 19, hy - 17, hx + 18.4, hy - 10.5)
        // perçem uçları
        c.quadraticCurveTo(hx + 18.8, hy - 9.6 - fr * 0.6, hx + 16.4, hy - 9.4 - fr)
        c.quadraticCurveTo(hx + 15, hy - 12.4 - fr * 0.7, hx + 11.4, hy - 13.8 - fr * 0.5)
        c.quadraticCurveTo(hx + 11, hy - 11.4 - fr, hx + 8, hy - 10.6 - fr)
        c.quadraticCurveTo(hx + 6.4, hy - 13.6 - fr * 0.5, hx + 1, hy - 14.6)
        // şakak: geriye taranır, kulağın önünde sivri bir tutamla biter
        c.quadraticCurveTo(hx - 3.6, hy - 9.6, hx - 4.4, hy - 2)
        c.quadraticCurveTo(hx - 3.8, hy + 5, hx - 5.6, hy + 10.5)
        c.quadraticCurveTo(hx - 8.4, hy + 5, hx - 8, hy - 2.4)
        c.quadraticCurveTo(hx - 11.6, hy - 1, hx - 13, hy + 5.6)
      },
      s.hair,
      hsh,
    )
    // ayrım ve tutam çizgileri (ince mürekkep), tel ve tepede ışık şeridi
    fine(c, hx + 1.2, hy - 14.6, hx - 1.6, hy - 20, hx - 8.6, hy - 22.8, inkW * 0.3, line())
    fine(c, hx + 11.4, hy - 13.8, hx + 12.6, hy - 17.6, hx + 10, hy - 21, inkW * 0.3, line())
    fine(c, hx - 9.6, hy - 9, hx - 12.4, hy - 6, hx - 13.4, hy - 1.6, 0.9, s.hairS)
    sheen(c, hx - 14.4, hy - 6, hx - 11.6, hy - 19, hx + 1, hy - 21.6, 5, s.hairL)
    sheen(c, hx + 4.6, hy - 21, hx + 11, hy - 20, hx + 14.6, hy - 15.4, 3.4, s.hairL)
    fine(c, hx - 15, hy - 9, hx - 12.6, hy - 19.4, hx - 2, hy - 22.6, 2.3, s.hairL)
    fine(c, hx + 5, hy - 22, hx + 11.4, hy - 21, hx + 15, hy - 16.4, 1.5, s.hairL)
    fine(c, hx + 3.6, hy - 17, hx + 5.6, hy - 16.6, hx + 7, hy - 15.2, 1.1, s.hairL)
  } else if (front === 'curly') {
    // kıvırcık: tepede ve ensede lüle lüle, alna düşen iki bukle; favori yok
    blob(
      c,
      () => {
        c.moveTo(hx - 15, hy + 2.5)
        c.quadraticCurveTo(hx - 20.5, hy - 3, hx - 17.4, hy - 9.6)
        c.quadraticCurveTo(hx - 20, hy - 17, hx - 12.4, hy - 20)
        c.quadraticCurveTo(hx - 10.4, hy - 26.6, hx - 3, hy - 24.4)
        c.quadraticCurveTo(hx + 2, hy - 29, hx + 8, hy - 24.8)
        c.quadraticCurveTo(hx + 14.4, hy - 26.4, hx + 16.6, hy - 20.4)
        c.quadraticCurveTo(hx + 21.4, hy - 16.4, hx + 18.2, hy - 12)
        c.quadraticCurveTo(hx + 16, hy - 9.8, hx + 12.6, hy - 12)
        c.quadraticCurveTo(hx + 10, hy - 9.8, hx + 6, hy - 12)
        c.quadraticCurveTo(hx + 2, hy - 10.4, hx - 2, hy - 12.4)
        c.quadraticCurveTo(hx - 6, hy - 8.4, hx - 7.4, hy - 3.4)
        c.quadraticCurveTo(hx - 10.4, hy - 0.6, hx - 11, hy + 3)
        c.quadraticCurveTo(hx - 13, hy + 4.8, hx - 15, hy + 2.5)
      },
      s.hair,
      hsh,
    )
    // bukle kıvrımları (tek yolda) ve lülelerin sırtında ışık
    c.beginPath()
    for (const [bx, by, r] of [[-11, -16, 3.4], [-1.6, -20.4, 3.6], [8.4, -20.6, 3.4], [-13.4, -5.4, 2.8], [14.4, -15.4, 2.6], [-5.4, -13.4, 2.6], [3.6, -15, 2.4]]) {
      c.moveTo(hx + bx + r, hy + by)
      c.arc(hx + bx, hy + by, r, 0, Math.PI * 0.9)
    }
    c.strokeStyle = s.hairS
    c.lineWidth = 0.9
    c.lineCap = 'round'
    c.stroke()
    fine(c, hx - 16, hy - 11.6, hx - 14.6, hy - 17, hx - 9.4, hy - 19.4, 1.9, s.hairL)
    fine(c, hx - 6, hy - 22, hx - 2, hy - 25, hx + 2.6, hy - 24.4, 1.7, s.hairL)
    fine(c, hx + 8.6, hy - 23.6, hx + 11.6, hy - 24, hx + 13.6, hy - 22.2, 1.5, s.hairL)
  } else if (s.hat !== 'yazma') {
    if (s.hat) {
      // kılığın kendi şapkasının altında kalan saç: yalnız yanlar ve ense
      blob(
        c,
        () => {
          c.moveTo(hx - 15.5, hy + 4)
          c.bezierCurveTo(hx - 19.6, hy - 8, hx - 13, hy - 19, hx + 1, hy - 18.5)
          c.lineTo(hx + 15, hy - 14.5)
          c.quadraticCurveTo(hx + 12, hy - 13.5, hx + 7, hy - 12)
          c.quadraticCurveTo(hx + 2, hy - 14.5, hx - 2, hy - 11)
          c.quadraticCurveTo(hx - 5.5, hy - 7, hx - 7, hy - 1)
          c.lineTo(hx - 7.2, hy + 5)
          c.quadraticCurveTo(hx - 11, hy + 7, hx - 15.5, hy + 4)
        },
        s.hair,
        hsh,
      )
    } else if (front === 'buzz') {
      drawBuzz(c, s, hx, hy, skull)
    } else if (front === 'messy') {
      drawMessy(c, s, hx, hy)
    } else if (front === 'side') {
      drawSidePart(c, s, hx, hy)
    } else if (front === 'wave') {
      drawWave(c, s, hx, hy)
    } else {
      // kısa saç (Memo): yanlar kısa, tepe hacimli; öne ve yukarı kabaran üç tutam
      // kısa kesim (Mağaza): aynı saç, tepesi alçak ve düz
      if (front === 'short') {
        c.save()
        c.translate(hx, hy - 11)
        c.scale(1, 0.6)
        c.translate(-hx, -(hy - 11))
      }
      blob(
        c,
        () => {
          c.moveTo(hx - 15.5, hy + 4)
          c.bezierCurveTo(hx - 20, hy - 12, hx - 13, hy - 25.5, hx - 1.4, hy - 23.6)
          c.quadraticCurveTo(hx + 2.4, hy - 28.8, hx + 7.6, hy - 24.2)
          c.quadraticCurveTo(hx + 12.4, hy - 27.6, hx + 14.8, hy - 21.8)
          c.quadraticCurveTo(hx + 20, hy - 20.4, hx + 18.4, hy - 14.4)
          c.quadraticCurveTo(hx + 19.6, hy - 11.8, hx + 16.5, hy - 10.8)
          c.quadraticCurveTo(hx + 12, hy - 13.8, hx + 7, hy - 12.2)
          c.quadraticCurveTo(hx + 2, hy - 14.6, hx - 2, hy - 11)
          c.quadraticCurveTo(hx - 5.5, hy - 7, hx - 7, hy - 1)
          // favori sakala bağlanır
          c.lineTo(hx - 7.2, hy + 5)
          c.quadraticCurveTo(hx - 11, hy + 7, hx - 15.5, hy + 4)
        },
        s.hair,
        hsh,
      )
      // tutam aralarında ince mürekkep, tepede ışık şeridi
      fine(c, hx + 7.6, hy - 24.2, hx + 6.6, hy - 20.4, hx + 2.6, hy - 18.4, inkW * 0.3, line())
      fine(c, hx + 14.8, hy - 21.8, hx + 13.6, hy - 18.4, hx + 10, hy - 16.6, inkW * 0.3, line())
      fine(c, hx + 7, hy - 12.2, hx + 6.4, hy - 14.6, hx + 4, hy - 15.8, 0.9, s.hairS)
      sheen(c, hx - 2, hy - 21, hx + 2.6, hy - 24.6, hx + 6, hy - 22.6, 3.6, s.hairL)
      fine(c, hx - 0.6, hy - 22, hx + 2.6, hy - 25.6, hx + 5.4, hy - 23.8, 1.5, s.hairL)
      fine(c, hx + 9.4, hy - 23.4, hx + 12, hy - 24.6, hx + 13.4, hy - 22, 1.3, s.hairL)
      if (front === 'short') c.restore()
    }
    if (front !== 'buzz') {
      sheen(c, hx - 14.6, hy - 4, hx - 12.8, hy - 16, hx - 3, hy - 19.4, 4.6, s.hairL)
      fine(c, hx - 15.4, hy - 6, hx - 13.6, hy - 16.4, hx - 4, hy - 20.4, 2.1, s.hairL)
      // favoride kısa kesim telleri
      fine(c, hx - 11.4, hy - 4, hx - 12.4, hy - 0.6, hx - 12, hy + 3, 0.9, s.hairS)
    }
  } else {
    // yazmanın altından görünen ortadan ayrık saç
    c.beginPath()
    c.moveTo(hx - 3.6, hy - 6.4)
    c.quadraticCurveTo(hx + 6, hy - 11.8, hx + 16.4, hy - 7.6)
    c.quadraticCurveTo(hx + 7, hy - 10.4, hx - 3.2, hy - 4)
    c.closePath()
    c.fillStyle = s.hair
    c.fill()
  }
  c.restore()
  if (yaw > 0.3 && s.hat !== 'yazma') {
    // uzak şakaktaki saç: yüz bize dönünce öbür yanı da çerçeveler
    const out = (yaw - 0.3) / 0.7
    const x0 = hx + 17.6
    headFlat.beginPath()
    headFlat.moveTo(x0 - 1.2 - 3.2 * out, hy - 13)
    headFlat.quadraticCurveTo(x0 - 1.4 * out, hy - 7, x0 - 1.6 - 1.8 * out, hy + 3)
    headFlat.quadraticCurveTo(x0 + 0.6, hy - 1, x0 + 0.8, hy - 12)
    headFlat.closePath()
    headFlat.fillStyle = s.hair
    headFlat.fill()
  }
  // kulak: saçın arasından görünür (yazma kapatır); içinde kıvrım çizgisi
  if (s.hat !== 'yazma') {
    c.beginPath()
    c.ellipse(hx - 9.6, hy + 1.6, 2.6, 3.6, 0.2, 0, TAU)
    c.strokeStyle = edgeOf(s.skin)
    c.lineWidth = edgeW()
    c.stroke()
    c.fillStyle = s.skin
    c.fill()
    fine(c, hx - 10.4, hy - 0.2, hx - 8, hy + 1.2, hx - 9.6, hy + 3.4, 0.9, s.skinS)
  }
  if (kit.face === 'gozluk') drawGlasses(c, hx, hy)
  if (kit.face === 'gunes') drawShades(c, hx, hy)
  if (kit.face !== 'yok') {
    const hf = heroHead(hx, hy)
    // sakallı yüzde yanak parçası sakalın üstüne çıkar
    if (s.trim || s.beard) hf.beard = true
    drawFaceItem(c, kit.face, hf, { t, moving, hair, lift })
  }
  // topuz: başlık takılıysa altta kalır
  drawHairTop(c, s.back ?? 'none', hf, { t, moving, hair, lift }, s, !!seat || (!!s.hat && s.hat !== 'yazma' && !ON_HEAD.has(acc)))
  // başa takılan aksesuar kılığın şapkasının yerine geçer; yazma örtüdür, kalır ve başlık üstüne oturur
  if (s.hat && (s.hat === 'yazma' || !ON_HEAD.has(acc))) drawHat(c, s, hx, hy)
  // kayak bandı ve kulaklık yazmanın üstünden geçer; kulaklığın kabı kayak bandını örter
  if (kit.face === 'kayak') drawGoggles(c, hx, hy, s.fringe || s.hat === 'yazma' ? -18.6 : -16.4)
  if (acc === 'kulaklik') drawPhones(c, hx, hy, s.fringe ? -25 : s.hat === 'yazma' ? -25.5 : -27)
  if (seat) seatHat(c, hf, seat, () => drawHeadAcc(c, acc, hx, hy + (s.hat === 'yazma' ? -1.5 : 0), t, moving, hair, lift))
  else if (ON_HEAD.has(acc)) drawHeadAcc(c, acc, hx, hy + (s.fringe ? -2.5 : s.hat === 'yazma' ? -1.5 : 0), t, moving, hair, lift)
}

/** dağınık kısa: tepede her yöne kalkan sivri tutamlar, alna düşen iki kısa uç; favori kısa */
function drawMessy(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number) {
  blob(
    c,
    () => {
      c.moveTo(hx - 15.5, hy + 4)
      c.quadraticCurveTo(hx - 19, hy - 3, hx - 18.6, hy - 8)
      // ense ve tepe: geriye, yukarıya ve öne kalkan tutamlar
      c.lineTo(hx - 23, hy - 11.6)
      c.quadraticCurveTo(hx - 18.4, hy - 13.6, hx - 17, hy - 17)
      c.lineTo(hx - 19.4, hy - 23.4)
      c.quadraticCurveTo(hx - 13, hy - 21.6, hx - 10.4, hy - 23)
      c.lineTo(hx - 10.6, hy - 30.4)
      c.quadraticCurveTo(hx - 5, hy - 25.6, hx - 1.6, hy - 25.6)
      c.lineTo(hx + 2.4, hy - 32.2)
      c.quadraticCurveTo(hx + 5, hy - 26, hx + 8, hy - 25)
      c.lineTo(hx + 14.4, hy - 29)
      c.quadraticCurveTo(hx + 13.6, hy - 23, hx + 15.6, hy - 21)
      c.lineTo(hx + 22.4, hy - 20.4)
      c.quadraticCurveTo(hx + 18, hy - 17, hx + 18.6, hy - 13.6)
      // alına düşen iki kısa uç (kaşın üstünde biter)
      c.lineTo(hx + 18.2, hy - 10.6)
      c.quadraticCurveTo(hx + 15.6, hy - 12.4, hx + 13.6, hy - 12.2)
      c.lineTo(hx + 11.4, hy - 10.4)
      c.quadraticCurveTo(hx + 9.6, hy - 13.4, hx + 6.4, hy - 12.8)
      c.quadraticCurveTo(hx + 2, hy - 14.6, hx - 2, hy - 11)
      c.quadraticCurveTo(hx - 5.5, hy - 7, hx - 7, hy - 1)
      c.lineTo(hx - 7.2, hy + 5)
      c.quadraticCurveTo(hx - 11, hy + 7, hx - 15.5, hy + 4)
    },
    s.hair,
    { color: s.hairS, dx: -2.8, dy: -2.2 },
  )
  // tutam dipleri (ince mürekkep) ve tutamların sırtında ışık
  fine(c, hx - 10.4, hy - 23, hx - 9.4, hy - 19.6, hx - 6.6, hy - 18, inkW * 0.3, line())
  fine(c, hx - 1.6, hy - 25.6, hx - 0.8, hy - 21.6, hx + 2, hy - 19.4, inkW * 0.3, line())
  fine(c, hx + 8, hy - 25, hx + 8.4, hy - 21, hx + 10.6, hy - 18.6, inkW * 0.3, line())
  fine(c, hx + 15.6, hy - 21, hx + 14.6, hy - 17.4, hx + 12, hy - 16, inkW * 0.3, line())
  fine(c, hx - 15, hy - 9, hx - 14.4, hy - 16, hx - 9.6, hy - 21, 2, s.hairL)
  fine(c, hx - 4.6, hy - 22.6, hx - 1, hy - 26, hx + 1.4, hy - 28.6, 1.4, s.hairL)
  fine(c, hx + 5.4, hy - 23.4, hx + 9, hy - 24.4, hx + 12.2, hy - 26.4, 1.2, s.hairL)
}

/** kısa dalgalı: tepede yuvarlak dalgalar, öne doğru kıvrılıp alnın üstünde biten bir bukle; yanlar kısa */
function drawWave(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number) {
  blob(
    c,
    () => {
      c.moveTo(hx - 15.5, hy + 4)
      c.quadraticCurveTo(hx - 20.4, hy - 2, hx - 18.8, hy - 8)
      c.quadraticCurveTo(hx - 22.8, hy - 13, hx - 18.6, hy - 18.4)
      c.quadraticCurveTo(hx - 17.4, hy - 25.4, hx - 10, hy - 24.8)
      c.quadraticCurveTo(hx - 5, hy - 29.6, hx + 1, hy - 25.8)
      c.quadraticCurveTo(hx + 7, hy - 29.2, hx + 11.6, hy - 24.6)
      c.quadraticCurveTo(hx + 18.2, hy - 24.4, hx + 18.8, hy - 18)
      // öne kıvrılan bukle: ucu içe döner, kaşın üstünde kalır
      c.quadraticCurveTo(hx + 22, hy - 13.6, hx + 18.8, hy - 10.4)
      c.quadraticCurveTo(hx + 17.2, hy - 8.8, hx + 15.2, hy - 10.4)
      c.quadraticCurveTo(hx + 13.4, hy - 12.8, hx + 10.2, hy - 11.6)
      c.quadraticCurveTo(hx + 6, hy - 14.4, hx + 2, hy - 12.4)
      c.quadraticCurveTo(hx - 2, hy - 12.6, hx - 4, hy - 8)
      c.quadraticCurveTo(hx - 6, hy - 4, hx - 7, hy - 1)
      c.lineTo(hx - 7.2, hy + 5)
      c.quadraticCurveTo(hx - 11, hy + 7, hx - 15.5, hy + 4)
    },
    s.hair,
    { color: s.hairS, dx: -2.8, dy: -2.2 },
  )
  // dalga araları (S kıvrımlı koyu tel) ve dalga sırtlarında ışık
  fine(c, hx - 10, hy - 24.8, hx - 8.6, hy - 20, hx - 11.6, hy - 15.6, inkW * 0.3, line())
  fine(c, hx + 1, hy - 25.8, hx + 2.4, hy - 21, hx - 0.6, hy - 16.8, inkW * 0.3, line())
  fine(c, hx + 11.6, hy - 24.6, hx + 12.6, hy - 19.4, hx + 10, hy - 15.4, inkW * 0.3, line())
  fine(c, hx + 18.8, hy - 18, hx + 16, hy - 15.6, hx + 16.2, hy - 12.4, 0.9, s.hairS)
  fine(c, hx - 17.6, hy - 11, hx - 14.4, hy - 13.4, hx - 13.6, hy - 9, 0.9, s.hairS)
  fine(c, hx - 15.4, hy - 6, hx - 15.6, hy - 14.6, hx - 12.4, hy - 20.6, 2, s.hairL)
  fine(c, hx - 7.6, hy - 24.4, hx - 4.6, hy - 27, hx - 1.4, hy - 26, 1.6, s.hairL)
  fine(c, hx + 3.6, hy - 25.8, hx + 6.6, hy - 27.6, hx + 9.6, hy - 25.8, 1.4, s.hairL)
  fine(c, hx + 14.6, hy - 22.4, hx + 17.4, hy - 21, hx + 18.6, hy - 17.6, 1.2, s.hairL)
}

/** yan tarama: ayrım tepenin arkasında, saç öne doğru taranır ve alnın üstünde yuvarlak bir dalgayla biter */
function drawSidePart(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number) {
  blob(
    c,
    () => {
      c.moveTo(hx - 15.5, hy + 4)
      // ense: iki kısa uç
      c.lineTo(hx - 18.2, hy + 2.6)
      c.quadraticCurveTo(hx - 17.4, hy + 0.4, hx - 17.8, hy - 1.4)
      c.lineTo(hx - 20, hy - 2.6)
      c.bezierCurveTo(hx - 21, hy - 14, hx - 12, hy - 26, hx + 2, hy - 25.4)
      c.bezierCurveTo(hx + 12.6, hy - 25.4, hx + 20.6, hy - 19.6, hx + 19.6, hy - 12.6)
      // dalga iki tutamla alna doğru kıvrılır, kaşın üstünde kalır
      c.quadraticCurveTo(hx + 19.2, hy - 9.8, hx + 16.8, hy - 9.6)
      c.quadraticCurveTo(hx + 16.4, hy - 11.8, hx + 14.4, hy - 12.4)
      c.quadraticCurveTo(hx + 13.4, hy - 10.6, hx + 11.4, hy - 10.6)
      c.quadraticCurveTo(hx + 10.6, hy - 13.2, hx + 8.4, hy - 13.4)
      c.quadraticCurveTo(hx + 2, hy - 14.2, hx - 2, hy - 11)
      c.quadraticCurveTo(hx - 5.5, hy - 7, hx - 7, hy - 1)
      c.lineTo(hx - 7.2, hy + 5)
      c.quadraticCurveTo(hx - 11, hy + 7, hx - 15.5, hy + 4)
    },
    s.hair,
    { color: s.hairS, dx: -2.8, dy: -2.2 },
  )
  // ayrım çizgisi ve öne taranan teller
  fine(c, hx - 3, hy - 24.6, hx - 8.6, hy - 22, hx - 11.4, hy - 17.4, inkW * 0.34, line())
  fine(c, hx - 6.4, hy - 18, hx + 4, hy - 22.6, hx + 15.6, hy - 16.4, 0.9, s.hairS)
  fine(c, hx - 3.6, hy - 14.4, hx + 6, hy - 18.4, hx + 16.6, hy - 12.4, 0.9, s.hairS)
  fine(c, hx + 14.4, hy - 12.4, hx + 14.6, hy - 16, hx + 11.6, hy - 19, inkW * 0.3, line())
  fine(c, hx - 15.4, hy - 6, hx - 14.4, hy - 18, hx - 4, hy - 22.6, 2.1, s.hairL)
  fine(c, hx + 3.6, hy - 23.4, hx + 11.4, hy - 23.6, hx + 16.6, hy - 18.6, 1.5, s.hairL)
}

/** kazıma: kafatasına oturan ince saç; alın çizgisi, şakakta ve kulak arkasında inen kıl (iç ton, yumuşak) */
function drawBuzz(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, skull: () => void) {
  c.save()
  c.beginPath()
  skull()
  c.clip()
  c.beginPath()
  c.moveTo(hx - 17, hy + 2)
  c.lineTo(hx - 17, hy - 30)
  c.lineTo(hx + 20, hy - 30)
  c.lineTo(hx + 19.4, hy - 11.4)
  c.quadraticCurveTo(hx + 9, hy - 13.6, hx + 0.6, hy - 10.4)
  c.quadraticCurveTo(hx - 5.6, hy - 7.6, hx - 7.6, hy - 1.4)
  c.lineTo(hx - 8.6, hy + 4.2)
  c.closePath()
  c.fillStyle = s.hairS
  c.fill()
  // tepede hafif ışık: kısa kıl üstte açık
  c.beginPath()
  c.ellipse(hx - 3, hy - 21, 11, 5, -0.12, 0, TAU)
  c.fillStyle = s.hair
  c.fill()
  c.beginPath()
  for (let i = 0; i < 16; i++) {
    const a = 0.7 + i * 0.37
    const px = hx - 11 + ((i * 7) % 24)
    const py = hy - 22 + ((i * 5) % 11) + Math.sin(a) * 1.3
    c.moveTo(px, py)
    c.lineTo(px + 0.5, py + 1.1)
  }
  c.strokeStyle = s.hairL
  c.lineWidth = 0.55
  c.lineCap = 'round'
  c.stroke()
  c.restore()
  // hat: alın çizgisinde ince, kenar çizgisi kafatasında yeniden
  fine(c, hx + 19.4, hy - 11.4, hx + 9, hy - 13.6, hx + 0.6, hy - 10.4, 0.8, s.hairS)
  c.beginPath()
  skull()
  c.closePath()
  c.strokeStyle = edgeOf(s.skin)
  c.lineWidth = edgeW()
  c.stroke()
}

/** kılığın kendi şapkasının başa oturuşu: [aşağı kayma, dönme] (arkası enseye alçalır) */
const HAT_SIT: Record<string, readonly [number, number]> = { kasket: [1, -0.05], toque: [4, -0.08], beret: [5.2, -0.1], kalpak: [1.6, -0.05], yazma: [0, 0] }

function drawHat(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number) {
  const [down, rot] = HAT_SIT[s.hat!]
  c.save()
  c.translate(hx, hy - 12 + down)
  c.rotate(rot)
  c.translate(-hx, -(hy - 12))
  hatShape(c, s, hx, hy)
  c.restore()
}

function hatShape(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number) {
  const col = s.hatC!
  const dark = s.hatS!
  const sh = { color: dark, dx: -3, dy: -2.2 }
  switch (s.hat) {
    case 'kasket':
      // sekiz köşe kasket: yayvan tepe, öne uzanan siper
      blob(
        c,
        () => {
          c.moveTo(hx - 17, hy - 9)
          c.bezierCurveTo(hx - 18, hy - 24, hx + 12, hy - 27, hx + 17, hy - 13)
          c.lineTo(hx + 24, hy - 10.5)
          c.quadraticCurveTo(hx + 24.5, hy - 8, hx + 22, hy - 7.6)
          c.quadraticCurveTo(hx + 4, hy - 12.5, hx - 17, hy - 9)
        },
        col,
        sh,
      )
      // dilim dikişleri, tepe düğmesi, siperin kökü ve ışık
      fine(c, hx - 2, hy - 23, hx - 8, hy - 19, hx - 9.6, hy - 11.6, 0.9, dark)
      fine(c, hx - 2, hy - 23, hx + 6, hy - 20, hx + 8.4, hy - 13.4, 0.9, dark)
      fine(c, hx + 17, hy - 13, hx + 13, hy - 12.6, hx + 9, hy - 12.9, inkW * 0.3, line())
      c.beginPath()
      c.ellipse(hx - 2, hy - 23.2, 1.9, 1.1, -0.1, 0, TAU)
      c.fillStyle = INK
      c.fill()
      fine(c, hx - 13.6, hy - 13, hx - 11.6, hy - 18.6, hx - 6, hy - 21, 1.8, s.hairL)
      break
    case 'toque':
      // usta kalfası: beyaz bant, üstünde kabarık tepe
      blob(
        c,
        () => {
          c.moveTo(hx - 14, hy - 12)
          c.bezierCurveTo(hx - 24, hy - 22, hx - 14, hy - 36, hx - 3, hy - 30)
          c.bezierCurveTo(hx + 2, hy - 38, hx + 14, hy - 36, hx + 13, hy - 28)
          c.bezierCurveTo(hx + 22, hy - 26, hx + 20, hy - 15, hx + 15.5, hy - 13)
          c.quadraticCurveTo(hx, hy - 16.5, hx - 14, hy - 12)
        },
        col,
        sh,
      )
      // bant ve kabarıkların arasındaki kıvrımlar
      fine(c, hx - 13.4, hy - 15.4, hx, hy - 19.6, hx + 15, hy - 16.4, 1.1, dark)
      fine(c, hx - 3, hy - 30, hx - 4.4, hy - 25.6, hx - 3.4, hy - 20.6, 1, dark)
      fine(c, hx + 13, hy - 28, hx + 9.6, hy - 25, hx + 8.6, hy - 20, 1, dark)
      break
    case 'kalpak':
      // yün kalpak: silindir, üstü hafif bombeli
      blob(
        c,
        () => {
          c.moveTo(hx - 16, hy - 9)
          c.lineTo(hx - 15, hy - 26)
          c.quadraticCurveTo(hx, hy - 32, hx + 15.5, hy - 26)
          c.lineTo(hx + 17.5, hy - 10)
          c.quadraticCurveTo(hx, hy - 15, hx - 16, hy - 9)
        },
        col,
        sh,
      )
      // yün dokusu: kısa kıvrık teller (tek yolda); sol kenarda ışık
      c.beginPath()
      for (const [dx, dy] of [[-9, -24], [-2, -26.4], [5, -25], [-6, -18.4], [1.6, -20], [8.6, -19], [-10.4, -13.6], [-2.4, -15.4]]) {
        c.moveTo(hx + dx, hy + dy)
        c.quadraticCurveTo(hx + dx + 1.5, hy + dy + 1.4, hx + dx + 0.5, hy + dy + 3.2)
      }
      c.strokeStyle = dark
      c.lineWidth = 1
      c.lineCap = 'round'
      c.stroke()
      fine(c, hx - 12.4, hy - 13, hx - 12.6, hy - 19, hx - 11.8, hy - 24.4, 1.5, GLINT)
      break
    case 'beret':
      // bere (Lizbonlu kurye): tepeye yayvan oturan yumuşak keçe, ensede taşar, öne hafif eğik; tepede küçük sap
      blob(
        c,
        () => {
          c.moveTo(hx - 16.4, hy - 15.4)
          c.quadraticCurveTo(hx, hy - 19.6, hx + 16.4, hy - 15)
          c.bezierCurveTo(hx + 24, hy - 20, hx + 15, hy - 34.4, hx - 1, hy - 33.6)
          c.bezierCurveTo(hx - 17, hy - 33, hx - 28, hy - 25, hx - 21.4, hy - 18)
          c.quadraticCurveTo(hx - 18.6, hy - 16, hx - 16.4, hy - 15.4)
        },
        col,
        sh,
      )
      // bant (alt kenarda koyu şerit), keçe kıvrımı ve tepede ışık
      fine(c, hx - 16, hy - 16.8, hx, hy - 20.6, hx + 16, hy - 16.6, 1.4, dark)
      fine(c, hx - 18, hy - 21, hx - 6, hy - 23.6, hx + 8, hy - 22.8, 0.8, dark)
      fine(c, hx - 15, hy - 26, hx - 9, hy - 31.4, hx + 1, hy - 32, 1.8, 'rgba(255,240,214,0.42)')
      stroke(c, [hx - 0.6, hy - 33.4, hx + 0.6, hy - 36], 1.4, dark)
      break
    case 'yazma':
      // yazma: başı sarar, enseden omuza düşer, çenenin altında düğümlenir
      blob(
        c,
        () => {
          c.moveTo(hx + 17, hy - 8)
          c.bezierCurveTo(hx + 14, hy - 26, hx - 18, hy - 27, hx - 18, hy - 2)
          c.quadraticCurveTo(hx - 19, hy + 14, hx - 12, hy + 21)
          c.quadraticCurveTo(hx - 5, hy + 19, hx - 4, hy + 13)
          c.quadraticCurveTo(hx - 9, hy + 2, hx - 4, hy - 7)
          c.quadraticCurveTo(hx + 6, hy - 12, hx + 17, hy - 8)
        },
        col,
        sh,
      )
      // kumaş kıvrımları ve tepede ışık
      fine(c, hx - 8, hy - 3, hx - 12.6, hy + 6, hx - 10.4, hy + 16.4, 0.9, dark)
      fine(c, hx - 4, hy - 7, hx - 9, hy - 10.4, hx - 12.4, hy - 8, 0.9, dark)
      fine(c, hx - 15, hy - 6, hx - 14, hy - 17, hx - 5, hy - 21.6, 1.7, GLINT)
      // oya ve puantiye
      c.fillStyle = '#f6d98a'
      c.beginPath()
      for (const [dx, dy] of [[-12, -9], [-6, -16.4], [4, -18], [-14, 7], [11, -13.6], [-9.4, 13]]) {
        c.moveTo(hx + dx + 1.1, hy + dy)
        c.arc(hx + dx, hy + dy, 1.1, 0, TAU)
      }
      c.fill()
      break
  }
}

// ── Mağaza aksesuarları (game/accessories.ts) ─────────────────────

/** papatya: sekiz beyaz yaprak, sarı göbek; yaprakların hepsi tek yolda (önce mürekkep, sonra beyaz) */
function daisy(c: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = rot + (i * TAU) / 8
    const px = x + Math.cos(a) * r * 0.62
    const py = y + Math.sin(a) * r * 0.62
    c.moveTo(px + Math.cos(a) * r * 0.42, py + Math.sin(a) * r * 0.42)
    c.ellipse(px, py, r * 0.42, r * 0.2, a, 0, TAU)
  }
  c.strokeStyle = INK
  c.lineWidth = inkW * 0.55
  c.lineJoin = 'round'
  c.stroke()
  c.fillStyle = '#fffaf0'
  c.fill()
  blob(c, () => c.arc(x, y, r * 0.34, 0, TAU), '#f2b33a', { color: '#c97f1c', dx: -0.6, dy: -0.6 })
}

/** yuvarlak gözlük: ince altın çerçeve, camda ışık; uzak cam yüz döndüğü için dar, sap kulağa uzanır */
function drawGlasses(c: CanvasRenderingContext2D, hx: number, hy: number) {
  const rimPath = () => {
    c.beginPath()
    c.ellipse(hx + 5, hy + 1.3, 4.7, 4.6, 0, 0, TAU)
    c.moveTo(hx + 15.9, hy + 1)
    c.ellipse(hx + 13.6, hy + 1, 2.3, 4.4, 0, 0, TAU)
    c.moveTo(hx + 9.7, hy + 0.6)
    c.quadraticCurveTo(hx + 10.5, hy - 0.6, hx + 11.3, hy + 0.4)
    c.moveTo(hx + 0.3, hy + 0.4)
    c.lineTo(hx - 8.2, hy - 0.6)
  }
  // cam: çok hafif mavi, sol üstte ışık
  c.beginPath()
  c.ellipse(hx + 5, hy + 1.3, 4.7, 4.6, 0, 0, TAU)
  c.ellipse(hx + 13.6, hy + 1, 2.3, 4.4, 0, 0, TAU)
  c.fillStyle = 'rgba(200,228,255,0.22)'
  c.fill()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  rimPath()
  c.strokeStyle = INK
  c.lineWidth = 2.5
  c.stroke()
  rimPath()
  c.strokeStyle = '#d6a23a'
  c.lineWidth = 1.05
  c.stroke()
  fine(c, hx + 2.2, hy - 0.8, hx + 3, hy - 2.4, hx + 4.8, hy - 2.6, 1, 'rgba(255,255,255,0.75)')
}

/** güneş gözlüğü: koyu cam, dış üst köşesi hafif kanatlı kalın çerçeve; yakın camda tek beyaz parıltı */
function drawShades(c: CanvasRenderingContext2D, hx: number, hy: number) {
  const lenses = () => {
    // yakın cam: üstü düz, dış (sol) üst köşe kanat gibi kalkar, altı yuvarlak
    c.moveTo(hx - 0.6, hy - 3.4)
    c.lineTo(hx + 9.6, hy - 2.4)
    c.quadraticCurveTo(hx + 10, hy + 4.6, hx + 5.6, hy + 5.4)
    c.quadraticCurveTo(hx + 0.6, hy + 5.6, hx - 0.2, hy - 0.4)
    c.closePath()
    // uzak cam: yüz döndüğü için dar, kanadı yüzün kenarında
    c.moveTo(hx + 11.4, hy - 2.4)
    c.lineTo(hx + 16.6, hy - 3.2)
    c.quadraticCurveTo(hx + 16.4, hy + 4.8, hx + 13.4, hy + 5)
    c.quadraticCurveTo(hx + 11.2, hy + 4.6, hx + 11.4, hy - 2.4)
    c.closePath()
  }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  // köprü ve kulağa uzanan sap
  stroke(c, [hx + 9.6, hy - 1.6, hx + 11.4, hy - 1.6], 1.1, '#3a2c3a')
  stroke(c, [hx - 0.4, hy - 2.4, hx - 8.4, hy - 1.4], 1.2, '#3a2c3a')
  c.beginPath()
  lenses()
  c.strokeStyle = INK
  c.lineWidth = 1.4 + inkW
  c.stroke()
  c.strokeStyle = '#3a2c3a'
  c.lineWidth = 1.4
  c.stroke()
  c.fillStyle = '#2a2236'
  c.fill()
  // camın altında hafif mor yansıma, yakın camda tek parıltı
  fine(c, hx + 1.8, hy + 3.4, hx + 5, hy + 4.6, hx + 8.2, hy + 2.8, 1, '#5a4a78')
  fine(c, hx + 1.6, hy + 1.2, hx + 2.6, hy - 0.6, hx + 4.4, hy - 1.4, 1.1, 'rgba(255,255,255,0.9)')
}

/**
 * kayak gözlüğü: iki gözü birden örten tek parça ayna cam (turuncudan mora), kalın çerçeve; lastik bant başın
 * çevresinden (kulağın üstünden) arkaya geçer. back: bandın arkada bittiği yer (saçın dış kenarı)
 */
function drawGoggles(c: CanvasRenderingContext2D, hx: number, hy: number, back: number) {
  // bant: çerçevenin dış kenarından ensenin arkasına
  stroke(c, [hx - 0.6, hy - 0.4, hx - 6, hy - 1.6, hx + back + 1.2, hy - 2.6], 4.4, '#4a3a7a')
  stroke(c, [hx - 2, hy - 1.6, hx - 6.6, hy - 2.6, hx + back + 2, hy - 3.6], 0.9, '#f08a3a', false)
  const rimPath = () => {
    c.moveTo(hx - 1.6, hy - 4.6)
    c.quadraticCurveTo(hx + 8, hy - 6.4, hx + 17.6, hy - 5)
    c.quadraticCurveTo(hx + 18.6, hy + 1, hx + 17, hy + 5.6)
    c.quadraticCurveTo(hx + 13.4, hy + 6.6, hx + 11.6, hy + 5.4)
    // burun çentiği
    c.quadraticCurveTo(hx + 10.4, hy + 3.4, hx + 9, hy + 5.4)
    c.quadraticCurveTo(hx + 3, hy + 7.6, hx - 1, hy + 5.6)
    c.quadraticCurveTo(hx - 2.8, hy + 0.6, hx - 1.6, hy - 4.6)
  }
  blob(c, rimPath, '#3a3446')
  // cam: çerçevenin içinde biraz küçük, turuncudan mora
  c.save()
  c.translate(hx + 8, hy + 0.4)
  c.scale(0.84, 0.72)
  c.translate(-(hx + 8), -(hy + 0.4))
  c.beginPath()
  rimPath()
  c.closePath()
  const g = c.createLinearGradient(hx, hy - 5, hx + 4, hy + 6)
  g.addColorStop(0, '#ffb347')
  g.addColorStop(0.5, '#e8603c')
  g.addColorStop(1, '#7a4ab0')
  c.fillStyle = g
  c.fill()
  c.restore()
  // ayna camda iki çapraz parıltı
  fine(c, hx + 1.4, hy + 1.6, hx + 2.6, hy - 1, hx + 4.8, hy - 2.6, 1.3, 'rgba(255,255,255,0.85)')
  fine(c, hx + 4.4, hy + 2.6, hx + 5.4, hy + 0.6, hx + 7, hy - 0.8, 0.8, 'rgba(255,255,255,0.6)')
}

/** kulaklık: tepeden geçen bant, kulağın üstünde yastıklı yuvarlak kap (uzak kap başın arkasında kalır). top: bandın tepesi */
function drawPhones(c: CanvasRenderingContext2D, hx: number, hy: number, top: number) {
  const col = '#2fb3a6'
  const dark = '#1d7f78'
  // bant: yakın kulaktan tepeye, oradan yüzün uzak kenarına (başın arkasına geçer)
  c.beginPath()
  c.moveTo(hx - 10.4, hy - 3)
  c.bezierCurveTo(hx - 12, hy + top + 4, hx + 8, hy + top - 2, hx + 15.6, hy - 10)
  c.strokeStyle = INK
  c.lineWidth = 3 + inkW
  c.lineCap = 'round'
  c.stroke()
  c.strokeStyle = dark
  c.lineWidth = 3
  c.stroke()
  // bandın içinde yastık şeridi ve ışık
  c.beginPath()
  c.moveTo(hx - 9.4, hy + top + 6)
  c.bezierCurveTo(hx - 7, hy + top + 1.4, hx - 1, hy + top, hx + 3, hy + top + 0.4)
  c.strokeStyle = '#7fd6cc'
  c.lineWidth = 1
  c.stroke()
  // yakın kap: dış kabuk (renkli) ve yastık
  blob(c, () => c.ellipse(hx - 10.4, hy + 1.2, 5.2, 6.4, 0.15, 0, TAU), col, { color: dark, dx: -1.6, dy: -1.4 })
  blob(c, () => c.ellipse(hx - 9.2, hy + 1.2, 2.6, 4, 0.15, 0, TAU), '#3a3446')
  fine(c, hx - 13.6, hy + 0.4, hx - 13.4, hy - 2.6, hx - 11, hy - 4, 1.2, 'rgba(255,255,255,0.6)')
}

/** başa takılan aksesuar (baş koordinatında). hair: geriye savrulma, lift: dikey savrulma (püskül ve ponpon izler) */
function drawHeadAcc(c: CanvasRenderingContext2D, acc: AccessoryId, hx: number, hy: number, t: number, moving: boolean, hair: number, lift: number) {
  if (drawHeadItem(c, acc, heroHead(hx, hy), { t, moving, hair, lift })) return
  const sway = Math.sin(t * (moving ? 11 : 1.8) - 0.8) * (moving ? 1.2 : 0.5)
  switch (acc) {
    case 'fes': {
      // kırmızı keçe fes: tepesi hafif geriye yatık kesik koni; tepeden geriye siyah püskül sarkar
      const col = '#c7302f'
      const dark = '#8c1c24'
      blob(
        c,
        () => {
          c.moveTo(hx - 13.6, hy - 10.6)
          c.quadraticCurveTo(hx, hy - 15.8, hx + 13.4, hy - 14.4)
          c.lineTo(hx + 8.4, hy - 33.4)
          c.quadraticCurveTo(hx - 1.6, hy - 35.6, hx - 10.6, hy - 31)
        },
        col,
        { color: dark, dx: -3, dy: -1.2 },
      )
      // tepe yüzü (koyu), ışık ve kenar dikişi
      fine(c, hx - 10, hy - 30.2, hx - 1, hy - 32, hx + 8, hy - 31.8, 1.2, dark)
      fine(c, hx - 9.2, hy - 13.4, hx - 10, hy - 21, hx - 8, hy - 28, 1.7, 'rgba(255,190,170,0.5)')
      fine(c, hx - 12.4, hy - 13.6, hx, hy - 18.4, hx + 12.4, hy - 17.4, 0.9, dark)
      // püskül: düğümden kordon, ucunda saçaklı demet
      const ax = hx - 1
      const ay = hy - 33.6
      const ex = ax - 9 - hair * 4 + sway * 0.6
      const ey = ay + 13 - hair * 7 - lift * 4 + sway * 0.4
      stroke(c, [ax, ay, (ax + ex) / 2 - 1.5, (ay + ey) / 2 - 2.5, ex, ey], 1.2, '#2e2430')
      const da = Math.atan2(ey - ay, ex - ax) - Math.PI / 2
      c.save()
      c.translate(ex, ey)
      c.rotate(da * 0.6)
      blob(
        c,
        () => {
          c.moveTo(-1.1, -0.6)
          c.lineTo(1.1, -0.6)
          c.quadraticCurveTo(2.8, 4, 2.6, 6.8)
          c.lineTo(-2.6, 6.8)
          c.quadraticCurveTo(-2.8, 4, -1.1, -0.6)
        },
        '#3a2c3a',
      )
      stroke(c, [-0.9, 2.2, -1.2, 6.2], 0.6, '#7a6478', false)
      stroke(c, [0.8, 2.2, 1, 6.2], 0.6, '#7a6478', false)
      c.restore()
      c.beginPath()
      c.arc(ax, ay, 1.4, 0, TAU)
      c.fillStyle = '#2e2430'
      c.fill()
      break
    }
    case 'hasir': {
      // hasır şapka: geniş kenar, yuvarlak tepe, kırmızı kurdele; örgü çizgileri
      const col = '#e9c46c'
      const dark = '#b98d3c'
      const lite = '#fae3a4'
      blob(
        c,
        () => {
          c.ellipse(hx + 1.5, hy - 12.6, 26, 4.6, -0.1, 0, TAU)
        },
        col,
        { color: dark, dx: 0, dy: -2.2 },
      )
      fine(c, hx - 20, hy - 12, hx - 12, hy - 15, hx - 4, hy - 15.6, 1.2, lite)
      const crown = () => {
        c.moveTo(hx - 11.6, hy - 12.2)
        c.bezierCurveTo(hx - 13.4, hy - 29, hx + 12.6, hy - 31.6, hx + 13.6, hy - 14.6)
        c.quadraticCurveTo(hx + 1, hy - 15.4, hx - 11.6, hy - 12.2)
      }
      blob(c, crown, col, { color: dark, dx: -3, dy: -1.4 })
      // kurdele
      blob(
        c,
        () => {
          c.moveTo(hx - 11.8, hy - 12.4)
          c.quadraticCurveTo(hx + 1, hy - 15.6, hx + 13.6, hy - 14.8)
          c.lineTo(hx + 13.2, hy - 19.2)
          c.quadraticCurveTo(hx + 1, hy - 20.2, hx - 12.2, hy - 16.6)
        },
        '#c8343a',
        { color: '#8e2028', dx: 0, dy: -1.2 },
      )
      // örgü: tepe ve kenarda kısa kıvrımlar, tepede ışık
      within(c, crown, () => {
        fine(c, hx - 10, hy - 21.6, hx + 1, hy - 23.4, hx + 13, hy - 21.4, 0.8, dark)
        fine(c, hx - 8, hy - 24.4, hx + 1, hy - 26, hx + 10, hy - 24.4, 0.7, dark)
        fine(c, hx - 9.4, hy - 18.6, hx - 8.8, hy - 22.6, hx - 4.4, hy - 25, 1.6, lite)
      })
      fine(c, hx + 16, hy - 13.6, hx + 21, hy - 13.4, hx + 25, hy - 14.6, 0.9, dark)
      break
    }
    case 'bere': {
      // örgü bere: başı tepeden saran kubbe, kıvrık kenar, tepede ponpon
      const col = '#4c6ab4'
      const dark = '#33498a'
      const lite = '#7c98d8'
      const px = hx - 3.5 - hair * 3.2 + sway * 0.4
      const py = hy - 31.5 + lift * 1.5
      yarnPom(c, px, py, 5.4, '#f4ead2', '#cdbd9a')
      const dome = () => {
        c.moveTo(hx - 16.6, hy - 7.4)
        c.bezierCurveTo(hx - 19.4, hy - 31, hx + 16, hy - 33, hx + 17.6, hy - 11.6)
        c.quadraticCurveTo(hx + 1, hy - 14, hx - 16.6, hy - 7.4)
      }
      blob(c, dome, col, { color: dark, dx: -3, dy: -1.6 })
      // örgü dokusu: tepeye doğru toplanan ilmek sıraları
      within(c, dome, () => {
        fine(c, hx - 8, hy - 15.4, hx - 7.4, hy - 22, hx - 3.6, hy - 27.4, 0.9, dark)
        fine(c, hx + 1.6, hy - 17, hx + 2.4, hy - 22.6, hx + 1.6, hy - 28.4, 0.9, dark)
        fine(c, hx + 10, hy - 16, hx + 10.4, hy - 21, hx + 7.6, hy - 26, 0.9, dark)
        fine(c, hx - 13.4, hy - 14, hx - 12.4, hy - 20.4, hx - 7, hy - 23.4, 1.7, lite)
      })
      // kıvrık kenar: ayrı bant, üstünde fitil çizgileri
      blob(
        c,
        () => {
          c.moveTo(hx - 17, hy - 6.6)
          c.quadraticCurveTo(hx + 1, hy - 13.6, hx + 18, hy - 11)
          c.lineTo(hx + 17.4, hy - 16.4)
          c.quadraticCurveTo(hx + 1, hy - 18.4, hx - 17.4, hy - 11.6)
        },
        col,
        { color: dark, dx: 0, dy: -1.8 },
      )
      c.beginPath()
      for (let i = 0; i < 8; i++) {
        const u = i / 7
        const x0 = hx - 14.6 + u * 29
        const y0 = hy - 8.6 - Math.sin(u * 2.3) * 3.6
        c.moveTo(x0, y0)
        c.lineTo(x0 + 0.3, y0 - 4.4)
      }
      c.strokeStyle = dark
      c.lineWidth = 0.8
      c.lineCap = 'round'
      c.stroke()
      break
    }
    case 'lale': {
      // lale tokası: kulağın üstünde saça takılı kırmızı lale; sap ve yaprak saçın içine iner, çiçek geriye yatık
      const lx = hx - 13.4 + sway * 0.15
      const ly = hy - 13.6
      stroke(c, [hx - 7.4, hy - 5.4, hx - 9.4, hy - 9, lx + 1.6, ly + 2.6], 1.2, '#4f8f3a')
      c.save()
      c.translate(hx - 8.6, hy - 7.4)
      c.rotate(-1.1)
      c.scale(0.85, 0.85)
      blob(
        c,
        () => {
          c.moveTo(0, 0)
          c.quadraticCurveTo(-1.6, -4, 0.4, -7.6)
          c.quadraticCurveTo(2.4, -3.6, 0, 0)
        },
        '#6eae48',
        { color: '#4f8f3a', dx: -0.8, dy: 0 },
      )
      c.restore()
      c.save()
      c.translate(lx, ly)
      c.rotate(-0.75)
      c.scale(1.3, 1.3)
      // çanak: üç sivri taçyaprak, ortadaki öne biner
      blob(
        c,
        () => {
          c.moveTo(-3.4, -1)
          c.lineTo(-3.8, -6.4)
          c.lineTo(-1.6, -4)
          c.lineTo(0, -7)
          c.lineTo(1.6, -4)
          c.lineTo(3.8, -6.4)
          c.lineTo(3.4, -1)
          c.quadraticCurveTo(3, 2.6, 0, 2.8)
          c.quadraticCurveTo(-3, 2.6, -3.4, -1)
        },
        '#d8343a',
        { color: '#9a1f2a', dx: -1.2, dy: -0.6 },
      )
      fine(c, 0, 2.4, -0.2, -1, 0, -4.4, 0.8, '#9a1f2a')
      fine(c, -2.4, 0.4, -2.6, -2, -2.4, -4, 0.9, 'rgba(255,220,210,0.7)')
      c.restore()
      break
    }
    case 'papatya':
    case 'defne': {
      // papatya tacı: başın üstünden geçen ince yeşil sap, arada yapraklar ve beş papatya.
      // defne tacı (usta mühürleriyle açılır): aynı sap altın, çiçek yerine sık altın yapraklar
      const laurel = acc === 'defne'
      const P = (u: number): [number, number] => {
        const a = (1 - u) * (1 - u)
        const b = 2 * u * (1 - u)
        const d = u * u
        return [a * (hx - 16) + b * (hx - 5) + d * (hx + 15.5), a * (hy - 7.5) + b * (hy - 28) + d * (hy - 16.6)]
      }
      c.beginPath()
      const s0 = P(0)
      c.moveTo(s0[0], s0[1])
      c.quadraticCurveTo(hx - 5, hy - 28, hx + 15.5, hy - 16.6)
      c.strokeStyle = INK
      c.lineWidth = 1.6 + inkW * 0.6
      c.lineCap = 'round'
      c.stroke()
      c.strokeStyle = laurel ? '#c9922a' : '#5c9a3e'
      c.lineWidth = 1.6
      c.stroke()
      // yapraklar: sapın iki yanına sivri damlalar (defnede iki kat sık)
      const leaves: number[][] = laurel
        ? [0.06, 0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9].flatMap((u) => [[u, 1], [u + 0.05, -1]])
        : [[0.18, 1], [0.4, -1], [0.62, 1], [0.84, -1]]
      for (const [u, side] of leaves) {
        const [lx, ly] = P(u)
        const a = u * 1.6 - 1.4 + side * 0.9
        c.save()
        c.translate(lx, ly)
        c.rotate(a)
        blob(
          c,
          () => {
            c.moveTo(0, 0)
            c.quadraticCurveTo(2.2, -2.2, 5, 0)
            c.quadraticCurveTo(2.2, 2.2, 0, 0)
          },
          laurel ? '#f0c050' : '#6eae48',
        )
        c.restore()
      }
      if (!laurel)
        for (const [u, r] of [[0.04, 3.6], [0.27, 4.2], [0.5, 4.6], [0.73, 4.3], [0.95, 3.8]]) {
          const [dx, dy] = P(u)
          daisy(c, dx, dy, r, u * 2)
        }
      break
    }
  }
}

/** kilim heybe: kalçada, gövdenin arkasında sallanır (gövdeden önce çizilir); uzun saçın altında kalmaz */
function drawBag(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  c.save()
  c.translate(tx - 9, ty - 15)
  c.rotate(sw * 0.04)
  const bag = () => {
    c.moveTo(1.5, 0)
    c.lineTo(-8, 0.2)
    c.quadraticCurveTo(-12.6, 0.4, -12.6, 4.6)
    c.lineTo(-12.2, 15.4)
    c.quadraticCurveTo(-12, 19, -8, 19)
    c.lineTo(1.5, 18.6)
  }
  blob(c, bag, '#ad3430', { color: '#7a2024', dx: -2.6, dy: 0 })
  // kilim deseni: hardal bant ve içinde lacivert zikzak, kapak çizgisi, alt uçta püsküller
  c.save()
  c.beginPath()
  bag()
  c.closePath()
  c.clip()
  c.fillStyle = '#e8b04a'
  c.fillRect(-14, 8, 16, 5.4)
  c.beginPath()
  c.moveTo(-14, 10.7)
  for (let i = 0; i < 7; i++) c.lineTo(-12.4 + i * 2.3, i % 2 ? 9 : 12.4)
  c.strokeStyle = '#2c4a7a'
  c.lineWidth = 1.3
  c.lineJoin = 'miter'
  c.stroke()
  c.restore()
  fine(c, -12.4, 5, -6, 5.8, 1.4, 5.2, inkW * 0.32, line())
  fine(c, -10.8, 2.4, -11.2, 7, -10.8, 16, 1.2, 'rgba(255,200,170,0.45)')
  stroke(c, [-9.6, 19, -10, 22.4], 1.1, '#e8b04a')
  stroke(c, [-6, 19, -6.2, 22.6], 1.1, '#e8b04a')
  stroke(c, [-2.4, 18.9, -2.4, 22.4], 1.1, '#e8b04a')
  c.restore()
}

/** heybenin askısı: heybeden sırta, omzun üstünden göğsü çaprazlama geçer (gövdeden sonra çizilir) */
function drawStrap(c: CanvasRenderingContext2D, tx: number, ty: number) {
  stroke(c, [tx - 9.6, ty - 14, tx - 8.4, ty - 21.6, tx - 4, ty - 26.4, tx + 1, ty - 22, tx + 9.2, ty - 6.4], 2.1, '#7a4a2a')
  stroke(c, [tx - 3.4, ty - 25.6, tx + 1.2, ty - 21.6], 0.8, 'rgba(255,220,180,0.5)', false)
}

/** sırtta bağlama: tekne belin arkasında, sap sırttan çaprazlama yukarı-geriye uzanır, burgular başın arkasından görünür (gövdeden önce) */
function drawBackSaz(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  c.save()
  c.translate(tx - 9, ty - 5)
  c.rotate(-0.34 + sw * 0.03)
  // sap ve burguluk
  stroke(c, [0, -6, 0, -54], 2.8, '#7a4a24')
  stroke(c, [0, -53, -1.6, -62], 3.4, '#5e3a1c')
  for (const y of [-55, -58, -61]) stroke(c, [-1.4 + (y + 53) * 0.18, y, -4.4 + (y + 53) * 0.18, y - 0.6], 0.9, '#e0b878')
  // perdeler: sapta kısa enine çizgiler
  c.beginPath()
  for (const y of [-14, -20, -26, -31, -36, -41, -46]) {
    c.moveTo(-1.4, y)
    c.lineTo(1.4, y)
  }
  c.strokeStyle = '#e0b878'
  c.lineWidth = 0.6
  c.stroke()
  // tekne: armut biçimli, göğüs tahtası açık, ses deliği ve teller
  blob(
    c,
    () => {
      c.moveTo(-2.4, -9)
      c.bezierCurveTo(-8.6, -6, -9, 7, 0, 8.6)
      c.bezierCurveTo(9, 7, 8.6, -6, 2.4, -9)
    },
    '#b4733c',
    { color: '#7a4a24', dx: -2, dy: -1.2 },
  )
  c.beginPath()
  c.arc(0, -1, 1.3, 0, TAU)
  c.fillStyle = INK
  c.fill()
  stroke(c, [-2.2, 5.4, 2.2, 5.4], 1, '#5e3a1c', false)
  c.beginPath()
  c.moveTo(-0.5, 5.4)
  c.lineTo(-0.5, -53)
  c.moveTo(0.5, 5.4)
  c.lineTo(0.5, -53)
  c.strokeStyle = 'rgba(255,240,210,0.7)'
  c.lineWidth = 0.35
  c.stroke()
  fine(c, -5.6, 2, -5.6, -3, -2.6, -6.6, 1.2, GLINT)
  c.restore()
}

/** bağlamanın askısı: dokuma kayış, sırttan omzun üstünden göğsü çaprazlama geçer (gövdeden sonra) */
/** Haritacının harita tüpü: sırtta çapraz, kapakları koyu deri; omuzun üstünden ucu görünür */
function drawTube(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  c.save()
  c.translate(tx - 8, ty - 15)
  c.rotate(-0.55 + sw * 0.02)
  blob(c, () => c.roundRect(-2.8, -26, 5.6, 38, 2.4), '#d7a25e', { color: '#a8743c', dx: -1.6, dy: 0 })
  blob(c, () => c.roundRect(-3.3, -27.4, 6.6, 4.4, 1.6), '#7a4a2a', { color: '#52301a', dx: -1.2, dy: -0.8 })
  blob(c, () => c.roundRect(-3.3, 9, 6.6, 4, 1.6), '#7a4a2a', { color: '#52301a', dx: -1.2, dy: -0.8 })
  stroke(c, [-2.6, -8, 2.6, -8], 0.7, '#a8743c', false)
  stroke(c, [-1.2, -20, -1.2, 6], 0.7, GLINT, false)
  c.restore()
}

/** çantanın göğüsten geçen askısı */
function drawRoleStrap(c: CanvasRenderingContext2D, tx: number, ty: number, col: string) {
  stroke(c, [tx - 6.5, ty - 25, tx + 1, ty - 15, tx + 8.4, ty - 4.4], 1.5, col)
}

/** Telefoncunun omuz çantası: kalçada, kapaklı, tokalı; askı karşı omuzdan çapraz iner */
function drawSatchel(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  stroke(c, [tx + 6.2, ty - 25, tx - 1, ty - 14, tx - 7, ty - 5], 1.5, '#5a3418')
  c.save()
  c.translate(tx - 7.4, ty - 4 + Math.abs(sw) * 0.4)
  c.rotate(sw * 0.05)
  blob(c, () => c.roundRect(-5.6, -3.6, 10.4, 8.4, 2.2), '#9a6234', { color: '#6c3e1e', dx: -1.6, dy: -1.6 })
  blob(
    c,
    () => {
      c.moveTo(-5.8, -3.8)
      c.lineTo(5, -3.8)
      c.lineTo(5, 0.6)
      c.quadraticCurveTo(-0.4, 2.6, -5.8, 0.6)
    },
    '#7e4c26',
    { color: '#5a3418', dx: 0, dy: -1 },
  )
  blob(c, () => c.roundRect(-1.2, 0.2, 2.4, 2.2, 0.6), '#e4c060', { color: '#a88830', dx: -0.6, dy: -0.6 })
  c.setLineDash(SEAM_DASH)
  stroke(c, [-4.8, 3.8, 4, 3.8], 0.45, 'rgba(255,226,180,0.5)', false)
  c.setLineDash(NO_DASH)
  c.restore()
}

/** Kemancının keman kutusu: sırtta çapraz, alt ucu geniş, boynu dar; pirinç kilitler, kenarda ince ışık */
const CASE = '#4a3026'
const CASE_S = '#2e1c16'
const BRASS = '#d8aa52'
function drawViolinCase(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  c.save()
  c.translate(tx - 8.6, ty - 12)
  c.rotate(-0.5 + sw * 0.02)
  blob(
    c,
    () => {
      c.moveTo(-2.4, -26)
      c.quadraticCurveTo(0, -28.6, 2.4, -26)
      c.lineTo(2.9, -13)
      c.quadraticCurveTo(5.6, -8, 4.8, -1)
      c.quadraticCurveTo(6.2, 6.6, 3.6, 11.4)
      c.quadraticCurveTo(0, 13.4, -3.6, 11.4)
      c.quadraticCurveTo(-6.2, 6.6, -4.8, -1)
      c.quadraticCurveTo(-5.6, -8, -2.9, -13)
    },
    CASE,
    { color: CASE_S, dx: -1.8, dy: 0 },
  )
  // kapak dikişi, kilitler ve tutma kulpu; ışık sol kenarda
  fine(c, -3.8, -1, -4.6, 6, -2.6, 10.2, 0.6, 'rgba(255,214,170,0.35)')
  stroke(c, [-1.6, -20, -1.8, -6, -3.4, 4], 0.8, 'rgba(255,226,196,0.4)', false)
  blob(c, () => c.roundRect(-1.1, 2.6, 2.2, 1.8, 0.5), BRASS, { color: '#9a7430', dx: -0.5, dy: -0.5 })
  blob(c, () => c.roundRect(-1, -15.4, 2, 1.6, 0.5), BRASS, { color: '#9a7430', dx: -0.5, dy: -0.5 })
  c.restore()
}

/** Kuryenin çantası: kalçada, kapaklı kanvas, kapakta yansıtıcı şerit; askı yakın omuzdan çapraz iner */
function drawCourierBag(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  stroke(c, [tx + 6.4, ty - 25, tx - 1, ty - 14, tx - 7.4, ty - 5], 1.9, '#3e4a2c')
  c.save()
  c.translate(tx - 8.2, ty - 2.4 + Math.abs(sw) * 0.5)
  c.rotate(sw * 0.06)
  blob(c, () => c.roundRect(-7, -4.8, 13.2, 10.6, 2.4), '#6f7a44', { color: '#4c5630', dx: -1.8, dy: -1.6 })
  blob(
    c,
    () => {
      c.moveTo(-7.2, -5)
      c.lineTo(6.4, -5)
      c.lineTo(6.4, 1.4)
      c.quadraticCurveTo(-0.4, 3.2, -7.2, 1.4)
    },
    '#5c6638',
    { color: '#3e4a2c', dx: 0, dy: -1 },
  )
  // yansıtıcı şerit ve toka
  stroke(c, [-6.2, -1.6, 5.4, -1.6], 1.1, '#e8e2c8', false)
  blob(c, () => c.roundRect(-1.3, 0.8, 2.6, 2.2, 0.6), '#c8c2b4', { color: '#8a8478', dx: -0.6, dy: -0.6 })
  c.restore()
}

/** Aşçı çırağının bakır tavası: kalçada kemer kancasından asılı (sap yukarıda), adımla sallanır */
const COPPER = '#c8743a'
const COPPER_S = '#8a4a22'
const COPPER_L = 'rgba(255,206,160,0.8)'
function drawPan(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  c.save()
  c.translate(tx - 8.6, ty - 5.4 + Math.abs(sw) * 0.4)
  c.rotate(0.14 + sw * 0.08)
  // kanca ve demir sap
  c.beginPath()
  c.arc(0, -3.2, 1.3, 0, TAU)
  c.strokeStyle = '#3a3034'
  c.lineWidth = 0.8
  c.stroke()
  stroke(c, [0, -1.8, 0, 4.4], 2.1, '#3a3034')
  // tava: kalçaya yaslı, önden görünen yuvarlak tas; kalın kenar, içte koyu taban, sol üstte ışık
  blob(c, () => c.ellipse(0, 10, 5.8, 5.6, 0, 0, TAU), COPPER, { color: COPPER_S, dx: -1.6, dy: -1.2 })
  c.beginPath()
  c.ellipse(0.5, 10.5, 3.7, 3.5, 0, 0, TAU)
  c.fillStyle = 'rgba(110,52,22,0.42)'
  c.fill()
  fine(c, -4.4, 8.6, -3.8, 5.6, -1, 5, 1.1, COPPER_L)
  c.fillStyle = 'rgba(255,240,220,0.75)'
  c.beginPath()
  c.arc(-2.4, 8.2, 0.7, 0, TAU)
  c.fill()
  c.restore()
}

/** Kemençecinin kemençesi: sırtta çapraz, armut gövde (dut ağacı), kısa sap, üç burgulu kafa; ince teller ve ses delikleri */
const MULBERRY = '#8a4426'
const MULBERRY_S = '#5a2814'
function drawKemence(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  c.save()
  c.translate(tx - 8.4, ty - 13.4)
  c.rotate(-0.44 + sw * 0.02)
  // sap ve burgu kafası gövdenin arkasında
  blob(c, () => c.roundRect(-1.6, -21.4, 3.2, 10.4, 0.9), '#6a3018', { color: '#45200f', dx: -0.8, dy: 0 })
  for (const py of [-24.6, -22.6, -20.6]) stroke(c, [-2.2, py, -4.4, py - 0.4], 1, '#2a1810')
  blob(c, () => c.roundRect(-2.4, -26.2, 4.8, 6.2, 1.8), MULBERRY, { color: MULBERRY_S, dx: -1, dy: -0.6 })
  blob(
    c,
    () => {
      c.moveTo(-2.2, -12)
      c.quadraticCurveTo(-4.8, -6, -4.6, 2)
      c.quadraticCurveTo(-4.4, 9.6, 0, 11)
      c.quadraticCurveTo(4.4, 9.6, 4.6, 2)
      c.quadraticCurveTo(4.8, -6, 2.2, -12)
    },
    MULBERRY,
    { color: MULBERRY_S, dx: -1.7, dy: 0 },
  )
  // ses delikleri (iki ince kavis), köprü, teller ve gövdede ışık
  fine(c, -2.4, -5, -3.1, -1.8, -2.3, 1.4, 0.75, '#2a1208')
  fine(c, 2.4, -5, 3.1, -1.8, 2.3, 1.4, 0.75, '#2a1208')
  stroke(c, [-1.9, 3.6, 1.9, 3.6], 0.9, '#f0dcb0', false)
  stroke(c, [-0.7, -24, -0.7, 9], 0.32, 'rgba(255,240,210,0.75)', false)
  stroke(c, [0.7, -24, 0.7, 9], 0.32, 'rgba(255,240,210,0.75)', false)
  fine(c, -3.6, -6, -4, 0, -3.2, 6.4, 1, GLINT)
  c.restore()
}

/** Ressamın bez çantası: kalçada, ağzından boyalı fırçalar çıkar; askı yakın omuzdan çapraz iner */
const TOTE_BRUSHES: Array<[number, number, string]> = [
  [-3.4, -0.28, '#e0405a'],
  [-0.4, 0.04, '#f2c14e'],
  [2.6, 0.32, '#2fb3c0'],
]
function drawPaintTote(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  stroke(c, [tx + 6.2, ty - 25, tx - 1, ty - 14, tx - 7, ty - 5], 1.5, '#b8a882')
  c.save()
  c.translate(tx - 7.8, ty - 3 + Math.abs(sw) * 0.4)
  c.rotate(sw * 0.06)
  for (const [x, a, col] of TOTE_BRUSHES) {
    c.save()
    c.translate(x, -3.6)
    c.rotate(a)
    stroke(c, [0, 0, 0, -7.4], 1.3, '#c89a5e')
    stroke(c, [0, -7.2, 0, -8.4], 1.5, '#b8bcc4')
    blob(c, () => c.ellipse(0, -10, 0.95, 1.9, 0, 0, TAU), col)
    c.restore()
  }
  blob(c, () => c.roundRect(-6.4, -4.6, 12.4, 10.8, 2), '#ece2c8', { color: '#c4b48e', dx: -1.6, dy: -1.4 })
  // çantada boya lekeleri ve ağzın dikişi
  blob(c, () => c.ellipse(1.6, 2.2, 1.5, 1.05, 0.3, 0, TAU), '#e0405a')
  c.fillStyle = '#2fb3c0'
  c.beginPath()
  c.arc(-3, 3.6, 0.7, 0, TAU)
  c.arc(3.8, -0.6, 0.45, 0, TAU)
  c.fill()
  c.setLineDash(SEAM_DASH)
  stroke(c, [-5.4, -3, 5, -3], 0.45, '#a89a76', false)
  c.setLineDash(NO_DASH)
  c.restore()
}

/** Kemençecinin ceketinde göğüs boyunca gümüş düğmeler (Karadeniz işi), her birinde küçük ışık */
const SILVER_AT: Array<[number, number]> = [[6.8, -19], [6.9, -15], [7, -11], [7.1, -7]]
function drawSilver(c: CanvasRenderingContext2D, tx: number, ty: number) {
  for (const [dx, dy] of SILVER_AT) {
    blob(c, () => c.arc(tx + dx, ty + dy, 1.05, 0, TAU), '#dfe3ea', { color: '#8a909c', dx: 0.4, dy: 0.4 })
    c.fillStyle = 'rgba(255,255,255,0.9)'
    c.beginPath()
    c.arc(tx + dx - 0.35, ty + dy - 0.35, 0.35, 0, TAU)
    c.fill()
  }
  // düğme dizisinin iki yanında ince gümüş işleme
  fine(c, tx + 5.2, ty - 20, tx + 4.8, ty - 13, tx + 5.4, ty - 6, 0.5, 'rgba(214,220,232,0.7)')
}

/** Ressamın önlüğünde boya lekeleri: sabit yerlerde, farklı renkte birkaç damla */
const SPLATS: Array<[number, number, number, string]> = [
  [-4.6, -9, 1.3, '#f2c14e'],
  [5.4, -14.4, 1, '#e0405a'],
  [1.4, -4.2, 1.1, '#2fb3c0'],
  [-6.6, -16.4, 0.8, '#f08aa0'],
  [3.4, -18.2, 0.6, '#f6f0e4'],
]
function drawSplats(c: CanvasRenderingContext2D, tx: number, ty: number) {
  for (const [dx, dy, r, col] of SPLATS) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(tx + dx, ty + dy, r, r * 0.8, 0.4, 0, TAU)
    c.arc(tx + dx + r * 1.3, ty + dy + r * 0.5, r * 0.3, 0, TAU)
    c.arc(tx + dx - r * 0.9, ty + dy - r * 1.1, r * 0.22, 0, TAU)
    c.fill()
  }
}

// Uktun ve Memo'nun eli, haritanın kıvrımı ve telefonun ışığı aynı saatten ilerler.
export function mapFold(sec: number) {
  return smooth(clamp01(Math.min((sec - 0.54) / 0.6, (2.98 - sec) / 0.35)))
}

export function phoneTap(sec: number) {
  return smooth(clamp01(1 - Math.min(Math.abs(sec - 1.15), Math.abs(sec - 1.95)) / 0.32))
}

/** Üç kırımlı harita. Uktun'un iki eli arasında açılır, son kıvrımdan kırmızı iğne çıkar. */
function drawFieldMap(c: CanvasRenderingContext2D, x: number, y: number, sec: number, env: number) {
  const f = mapFold(sec)
  c.save()
  c.globalAlpha *= smooth(clamp01((env - 0.74) / 0.26))
  c.translate(x + 11.8, y - 11)
  c.rotate(-0.08 * f)
  // föyde ve kartta okunsun: bir boy büyük (14 Aralık 2026)
  c.scale((0.38 + 0.62 * f) * 1.3, 1.3)
  blob(c, () => {
    c.moveTo(-1, -10)
    c.lineTo(6, -12.5)
    c.lineTo(12, -10.5)
    c.lineTo(19, -13)
    c.lineTo(19, 1)
    c.lineTo(12, 3.5)
    c.lineTo(6, 1.5)
    c.lineTo(-1, 4)
  }, '#ffe8ae')
  // Kıyı ve kat izi
  c.fillStyle = '#75c9c4'
  c.beginPath()
  c.moveTo(-1, -10)
  c.lineTo(6, -12.5)
  c.bezierCurveTo(3, -9, 10, -8, 4, -7)
  c.quadraticCurveTo(0, -7.5, -1, -3.5)
  c.fill()
  c.fillStyle = 'rgba(130,67,52,0.24)'
  c.beginPath()
  c.moveTo(6, -12.5)
  c.lineTo(12, -10.5)
  c.lineTo(12, 3.5)
  c.lineTo(6, 1.5)
  c.fill()
  c.setLineDash(SEAM_DASH)
  fine(c, 1, -1, 6, -10, 9, -5, 1.1, '#995338')
  fine(c, 9, -5, 12, -2, 15, -6, 1.1, '#995338')
  c.setLineDash(NO_DASH)
  // yol bulununca iğne tepeden düşüp batar, çevresinde bir halka açılır
  const pin = clamp01((sec - 2.05) / 0.25)
  const drop = pin < 1 ? (1 - pin) * (1 - pin) * 7 : 0
  if (pin <= 0) {
    c.restore()
    return
  }
  if (sec < 2.9) {
    const r = clamp01((sec - 2.3) / 0.5)
    c.strokeStyle = `rgba(206,66,69,${(0.7 * (1 - r)).toFixed(3)})`
    c.lineWidth = 0.7
    c.beginPath()
    c.ellipse(15, -7.5, 2 + r * 5, 1 + r * 2.4, 0, 0, TAU)
    c.stroke()
  }
  stroke(c, [15, -7.5 - drop, 15, -11.5 - drop], 0.5, '#5e5a66', false)
  blob(c, () => c.arc(15, -11.8 - drop, 2.1, 0, TAU), '#ce4245')
  c.restore()
}

/** Memo'nun eski telefonu. İkinci dokunuşta ekranda kayıt işareti belirir. */
function drawPhone(c: CanvasRenderingContext2D, x: number, y: number, sec: number, env: number) {
  const tap = phoneTap(sec)
  c.save()
  c.globalAlpha *= smooth(clamp01((env - 0.74) / 0.26))
  c.translate(x + 23, y - 17)
  c.rotate(0.21 + tap * 0.06)
  blob(c, () => {
    c.moveTo(-4.3, -11)
    c.quadraticCurveTo(-4.3, -13, -2.5, -13)
    c.lineTo(2.5, -13)
    c.quadraticCurveTo(4.3, -13, 4.3, -11)
    c.lineTo(4.3, 1)
    c.quadraticCurveTo(4.3, 3, 2, 3)
    c.lineTo(-2, 3)
    c.quadraticCurveTo(-4.3, 3, -4.3, 1)
  }, '#393959')
  c.fillStyle = '#6ecac6'
  c.fillRect(-3.2, -10.8, 6.4, 10)
  c.fillStyle = '#fff2cf'
  c.fillRect(-1.3, -12.3, 2.6, 0.7)
  c.fillRect(-0.8, 0.3, 1.6, 1.4)
  c.globalAlpha *= 0.22 + 0.45 * tap
  c.fillRect(-3.2, -10.8, 6.4, 10)
  c.restore()
  if (env > 0.95 && sec > 2.08) stroke(c, [x + 22, y - 23, x + 23.3, y - 21.5, x + 26.5, y - 24.2], 1.2, '#214457', false)
}

/** imza hareketlerinin anahtar kareleri: [sn, değerler...] düz dizide; aralar yumuşak geçer */
function keyAt(keys: readonly number[], n: number, sec: number, out: number[]) {
  const w = n + 1
  const last = keys.length / w - 1
  let i = 0
  while (i < last && keys[(i + 1) * w] <= sec) i++
  if (i >= last || sec <= keys[0]) {
    const j = sec <= keys[0] ? 0 : last
    for (let k = 0; k < n; k++) out[k] = keys[j * w + 1 + k]
    return out
  }
  const t0 = keys[i * w]
  const t1 = keys[(i + 1) * w]
  const u = (sec - t0) / (t1 - t0)
  const e = u * u * (3 - 2 * u)
  for (let k = 0; k < n; k++) out[k] = keys[i * w + 1 + k] + (keys[(i + 1) * w + 1 + k] - keys[i * w + 1 + k]) * e
  return out
}

/**
 * Künefe imzası (Defne): çatalı tutan elin yeri (bel hizasına göre) ve çatalın açısı (derece, 0 yukarı, + ileri);
 * çatal tabaktan ağza iki kez gider. Dördüncü değer ağza yakınlık 0..1 (stance.ts başı ve gözü buna göre oynatır)
 */
const FORK_KEYS = [
  0, 18, -21.5, 200,
  0.8, 18, -21.5, 200,
  1.05, 17.4, -20.2, 206,
  1.75, 16.7, -30.8, 305,
  2.15, 16.7, -30.8, 305,
  2.6, 17.4, -20.2, 206,
  3.3, 16.7, -30.8, 305,
  3.65, 16.7, -30.8, 305,
  4.05, 18, -21.5, 200,
]
const forkBuf = [0, 0, 0, 0]
export function forkAt(sec: number): readonly number[] {
  keyAt(FORK_KEYS, 3, sec, forkBuf)
  forkBuf[3] = Math.max(0, Math.min(1, (-forkBuf[1] - 21.5) / 9.3))
  return forkBuf
}
/** künefenin tabağı (bel hizasına göre): uzak el altından tutar */
export const PLATE: readonly [number, number] = [14.4, -15.4]

/** tabakta künefe: tel kadayıfın kızarmış turuncusu, yan yüzü koyu, üstünde antep fıstığı; tepesinden buhar tüter */
function drawKunefe(c: CanvasRenderingContext2D, tx: number, ty: number, playT: number, env: number) {
  const x = tx + PLATE[0]
  const y = ty + PLATE[1]
  blob(c, () => c.ellipse(x, y, 7.6, 1.9, -0.04, 0, TAU), '#f6f2ea', { color: '#cfc6b4', dx: 0, dy: 0.9 })
  stroke(c, [x - 6.4, y - 0.7, x + 5.6, y - 1.1], 0.5, 'rgba(70,110,170,0.6)', false)
  blob(c, () => c.roundRect(x - 4.8, y - 3, 9.6, 2.6, 1.1), '#c4661e', { color: '#94481a', dx: 0, dy: 0.8 })
  blob(c, () => c.ellipse(x, y - 3, 4.8, 1.15, 0, 0, TAU), '#ef9a32')
  c.fillStyle = '#8ab84a'
  c.beginPath()
  for (const [a, b] of [[-2.4, -3.1], [-0.6, -3.4], [1.2, -2.9], [2.8, -3.2], [0.2, -2.6]]) {
    c.moveTo(x + a + 0.55, y + b)
    c.arc(x + a, y + b, 0.55, 0, TAU)
  }
  c.fill()
  // buhar: iki ince kıvrım yükselir, sallanarak söner
  c.lineCap = 'round'
  for (let i = 0; i < 2; i++) {
    const u = ((playT * 0.7 + i * 0.5) % 1)
    const a = Math.sin(Math.PI * u) * 0.55 * env
    const bx = x - 1.6 + i * 3
    const by = y - 4.4 - u * 5
    c.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`
    c.lineWidth = 0.8
    c.beginPath()
    c.moveTo(bx, by)
    c.bezierCurveTo(bx - 1.4, by - 1.6, bx + 1.4, by - 2.6, bx + Math.sin(playT * 3 + i) * 0.8, by - 4.4)
    c.stroke()
  }
}

/** çatal: elden geriye sap, ucu çataldır; ilk lokmalarda uçtan tabağa uzayan peynir teli kopana dek incelir */
function drawFork(c: CanvasRenderingContext2D, tx: number, ty: number, playT: number) {
  const f = forkAt(playT)
  const gx = tx + f[0]
  const gy = ty + f[1]
  const r = (f[2] * Math.PI) / 180
  const dx = Math.sin(r)
  const dy = -Math.cos(r)
  const ex = gx + dx * 4.4
  const ey = gy + dy * 4.4
  // peynir teli: çatal kalkarken uzar, sarkar, incelir ve kopar
  for (const at of [1.05, 2.6]) {
    const u = (playT - at) / 0.55
    if (u <= 0 || u >= 1) continue
    const px = tx + PLATE[0] + 0.6
    const py = ty + PLATE[1] - 3.2
    const tipX = ex + dx * 1.6
    const tipY = ey + dy * 1.6
    c.strokeStyle = `rgba(250,236,180,${(0.95 * (1 - u * 0.5)).toFixed(3)})`
    c.lineWidth = 1.1 * (1 - u) + 0.25
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(px, py)
    c.quadraticCurveTo((px + tipX) / 2 + 1.4, (py + tipY) / 2 + 2.4 * u, tipX, tipY)
    c.stroke()
  }
  stroke(c, [gx - dx * 3.4, gy - dy * 3.4, ex, ey], 1, '#d8d4cc')
  const nx = -dy
  const ny = dx
  for (const k of [-0.8, 0, 0.8]) stroke(c, [ex + nx * k * 0.6, ey + ny * k * 0.6, ex + dx * 2 + nx * k, ey + dy * 2 + ny * k], 0.45, '#e8e4dc', false)
  // çatalın ucunda künefe lokması (ağza varana dek)
  if (f[3] > 0.05 && f[3] < 0.97) blob(c, () => c.ellipse(ex + dx * 2.2, ey + dy * 2.2, 1.3, 1, r, 0, TAU), '#ef9a32')
}

/**
 * Resim imzası (Lale): fırçanın ucu havada beş vuruşla küçük bir lale çizer (üç taç yaprağı, sap, yaprak); arada boyaya
 * banar. Uç noktası bel hizasına göre; stance.ts yakın eli buna götürür
 */
const BRUSH_KEYS = [
  0, 16, -18.4,
  0.7, 16, -18.4,
  1.0, 27.7, -43.2,
  1.35, 32.3, -43.2,
  1.7, 30, -45.8,
  2.05, 30, -40.9,
  2.5, 16.4, -18.6,
  2.9, 30, -39.2,
  3.2, 30.6, -27.9,
  3.5, 27.8, -31.9,
  3.95, 16, -18.4,
]
const brushBuf = [0, 0]
export function brushAt(sec: number): readonly number[] {
  return keyAt(BRUSH_KEYS, 2, sec, brushBuf)
}
/** fırçanın yönü (uçtan sapa doğru birim): ileri ve yukarı tutulur */
export const BRUSH_DIR: readonly [number, number] = [-0.7, 0.7]

/** palet: uzak elde, ahşap böbrek biçimi, üstünde boya topakları */
const PALETTE: readonly [number, number] = [13.6, -16.6]
function drawPalette(c: CanvasRenderingContext2D, tx: number, ty: number) {
  const x = tx + PALETTE[0]
  const y = ty + PALETTE[1]
  blob(
    c,
    () => {
      c.moveTo(x - 7, y)
      c.bezierCurveTo(x - 7, y - 3, x + 6, y - 3.6, x + 7.2, y - 0.6)
      c.bezierCurveTo(x + 8, y + 1.8, x + 2, y + 2.8, x - 1, y + 1.6)
      c.quadraticCurveTo(x - 3, y + 0.8, x - 4, y + 2)
      c.quadraticCurveTo(x - 7, y + 2.6, x - 7, y)
    },
    '#d8a868',
    { color: '#a8743c', dx: 0, dy: 0.9 },
  )
  c.beginPath()
  c.ellipse(x - 4.4, y + 0.4, 1, 0.55, 0, 0, TAU)
  c.fillStyle = '#7a4e22'
  c.fill()
  for (const [a, b, col] of [[-1.6, -1.4, '#e0405a'], [0.8, -1.8, '#f2c14e'], [3.2, -1.6, '#2fb3c0'], [5.2, -0.6, '#4f9a4a'], [-0.2, 0.2, '#f6f0e4']] as const) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x + a, y + b, 1.1, 0.6, 0, 0, TAU)
    c.fill()
  }
}

/** fırça: sapı elde, ucu boyalı (taç yapraklarında kırmızı, sapta yeşil) */
function drawBrush(c: CanvasRenderingContext2D, tx: number, ty: number, playT: number) {
  const [bx, by] = brushAt(playT)
  const x = tx + bx
  const y = ty + by
  const [ux, uy] = BRUSH_DIR
  stroke(c, [x + ux * 2.2, y + uy * 2.2, x + ux * 10, y + uy * 10], 1.1, '#c89a5e')
  stroke(c, [x + ux * 1.4, y + uy * 1.4, x + ux * 2.6, y + uy * 2.6], 1.3, '#b8bcc4', false)
  blob(c, () => c.ellipse(x + ux * 0.6, y + uy * 0.6, 0.8, 1.5, Math.atan2(uy, ux) + Math.PI / 2, 0, TAU), playT < 2.3 ? '#e0405a' : '#4f9a4a')
}

/** havada beliren lale: her vuruşta bir taç yaprağı (küçük pıtırcık açılır), sonra sap ve yaprak; imza bitince solar */
const TULIP: Array<[number, number, number, string, number]> = [
  [1.0, 25.4, -41.6, '#e0405a', 1.9],
  [1.35, 28.6, -41.6, '#e0405a', 1.9],
  [1.7, 27, -43.4, '#f0687a', 1.8],
  [2.05, 27, -40, '#c8303e', 2],
]
function drawTulip(c: CanvasRenderingContext2D, tx: number, ty: number, playT: number, env: number) {
  // lale bir buçuk boy büyük ve yüzden biraz önde çizilir (fırçanın anahtar kareleri aynı dönüşümle: TULIP_K, +3 ileri)
  c.save()
  c.translate(tx + 30, ty - 38)
  c.scale(TULIP_K, TULIP_K)
  c.translate(-(tx + 27), -(ty - 38))
  c.globalAlpha = Math.max(0, Math.min(1, env))
  const st = Math.max(0, Math.min(1, (playT - 2.9) / 0.3))
  if (st > 0) stroke(c, [tx + 27, ty - 38.8, tx + 27 + 0.4 * st, ty - 38.8 + 7.8 * st], 1.1, '#4f9a4a', false)
  if (playT > 3.5) {
    const g = Math.min(1, (playT - 3.5) / 0.12)
    c.fillStyle = '#5aae4a'
    c.beginPath()
    c.ellipse(tx + 25.4, ty - 33.8, 2.3 * g, 0.95 * g, -0.6, 0, TAU)
    c.fill()
  }
  for (const [at, x, y, col, r0] of TULIP) {
    if (playT < at) continue
    const g = Math.min(1, (playT - at) / 0.12)
    const r = r0 * (g < 1 ? 0.6 + 0.6 * g : 1)
    c.fillStyle = col
    c.beginPath()
    c.ellipse(tx + x, ty + y, r * 0.85, r * 1.2, 0, 0, TAU)
    c.fill()
    // vuruş anında küçük sıçrama damlaları
    if (g < 1) {
      c.beginPath()
      c.arc(tx + x + r * 1.4, ty + y - r * 0.8, 0.35, 0, TAU)
      c.arc(tx + x - r * 1.2, ty + y + r, 0.3, 0, TAU)
      c.fill()
    }
  }
  if (playT > 2.05) {
    c.fillStyle = 'rgba(255,255,255,0.7)'
    c.beginPath()
    c.ellipse(tx + 26.2, ty - 42.4, 0.5, 0.9, 0.3, 0, TAU)
    c.fill()
  }
  c.restore()
}
const TULIP_K = 1.45

/** Eski fotoğraf makinesi (yan görünüş): gümüş üst kapak, deri gövde, öne çıkan objektif; (x, y) gövdenin ortası */
function drawCamera(c: CanvasRenderingContext2D, x: number, y: number, rot: number, k = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(k, k)
  blob(c, () => c.roundRect(-3.6, -3.2, 7.2, 6.4, 1.4), '#2e2a30', { color: '#18151a', dx: -1, dy: -1 })
  blob(c, () => c.roundRect(-3.6, -3.4, 7.2, 2.4, 1), '#d2cdc2', { color: '#9a958c', dx: -0.6, dy: -0.6 })
  blob(c, () => c.roundRect(3.2, -1.6, 3.4, 4, 1), '#3a3640', { color: '#1c1a20', dx: -0.8, dy: -0.6 })
  // objektifin camı ve deklanşör düğmesi
  c.beginPath()
  c.ellipse(6.6, 0.4, 0.8, 1.6, 0, 0, TAU)
  c.fillStyle = '#7ab4d8'
  c.fill()
  blob(c, () => c.roundRect(1, -4.6, 1.8, 1.3, 0.4), '#d2cdc2')
  c.restore()
}

/**
 * Keman tutuşu (14 Aralık 2026, ikinci geçiş; kullanıcı: "keman hareketi hiç olmamış"): eskiden gövde ağzın ve burnun önündeydi,
 * iki kol göğüste toplanıyor, yay başın arkasında kalıyordu (yemek yer gibi okunuyordu). Şimdi gerçek tutuş, yandan:
 * kemanın kuyruk ucu uzak (sol) omuzda, çenenin altında (baş kemandan sonra çizilir, çene dayağını örter); sap öne ve ~13° yukarı.
 * Uzak kol öne uzanıp sapı salyangozun yanında kavrar, parmaklar klavyenin üstüne kıvrılır. Kemanın yerel ekseni: kuyruk ucu 0,
 * salyangoz ~37,6; birimler bel hizasına göre (tx, ty).
 */
const VIO_X = 3
const VIO_Y = -25
const VIO_A = -0.2
const VIO_C = Math.cos(VIO_A)
const VIO_S = Math.sin(VIO_A)
/** kemanın ekseninde `u` birimdeki nokta (bel hizasına göre); `out`a yazar */
function violinPt(u: number, out: [number, number]) {
  out[0] = VIO_X + VIO_C * u
  out[1] = VIO_Y + VIO_S * u
  return out
}
/** uzak elin bileği: sapın salyangoza yakın yerinin hemen altında (avuç sapın arkasında kalır) */
export const VIOLIN_HAND: readonly [number, number] = [VIO_X + VIO_C * 27.2 - 2.6, VIO_Y + VIO_S * 27.2 + 2.2]
/** yayın teli kestiği yer: köprü ile klavyenin ucu arasında */
const BOW_AT = violinPt(15, [0, 0])

function drawViolinPlay(c: CanvasRenderingContext2D, tx: number, ty: number) {
  c.save()
  c.translate(tx + VIO_X, ty + VIO_Y)
  c.rotate(VIO_A)
  // gövdenin üst kapağı bize hafifçe dönük: dikine biraz basık
  c.scale(1, 0.84)
  const body = () => {
    c.moveTo(0.5, -2.4)
    c.quadraticCurveTo(1.2, -5, 5, -5)
    c.quadraticCurveTo(8.8, -5, 9.8, -3.6)
    c.quadraticCurveTo(11.2, -2.7, 12.6, -3.6)
    c.quadraticCurveTo(13.8, -4.3, 16.6, -4.2)
    c.quadraticCurveTo(21.3, -3.9, 21.3, 0)
    c.quadraticCurveTo(21.3, 3.9, 16.6, 4.2)
    c.quadraticCurveTo(13.8, 4.3, 12.6, 3.6)
    c.quadraticCurveTo(11.2, 2.7, 9.8, 3.6)
    c.quadraticCurveTo(8.8, 5, 5, 5)
    c.quadraticCurveTo(1.2, 5, 0.5, 2.4)
    c.quadraticCurveTo(-0.3, 0, 0.5, -2.4)
  }
  // sap ve burgu kutusu gövdenin altından çıkar
  stroke(c, [20, 0, 31.4, 0], 2.6, '#9a5222')
  stroke(c, [31.4, 0, 35, -0.2], 2.2, '#a85a26')
  for (const px of [32.3, 34]) stroke(c, [px, -2.6, px, 2.6], 0.8, '#2b1d19', false)
  blob(c, () => c.arc(36, -0.4, 1.7, 0, TAU), '#a85a26', { color: '#5e2a10', dx: 0.4, dy: 0.5 })
  fine(c, 36.9, -0.4, 36.2, 0.9, 35.4, -0.2, 0.5, '#5e2a10')
  blob(c, body, '#b8642a', { color: '#7e3c16', dx: -1, dy: -1.2 })
  // cilanın ışığı: üst kenarda ılık bant (ışık sol üstten), alt kenarda koyu; kenar süsü (purfling)
  c.save()
  c.beginPath()
  body()
  c.clip()
  c.fillStyle = 'rgba(255,200,124,0.4)'
  c.fillRect(-1, -5.2, 23, 2.2)
  c.fillStyle = 'rgba(70,24,8,0.3)'
  c.fillRect(-1, 2.6, 23, 2.6)
  c.restore()
  fine(c, 2, -3.7, 5, -4.5, 8.6, -4, 0.5, '#e09a5a')
  // çene dayağı ve kuyruk takımı (abanoz)
  blob(c, () => c.ellipse(2, -1.6, 2.2, 1.9, 0, 0, TAU), '#2b1d19')
  blob(c, () => {
    c.moveTo(1.4, -1.1)
    c.lineTo(7, -1.7)
    c.lineTo(7, 1.7)
    c.lineTo(1.4, 1.1)
  }, '#2b1d19')
  // f delikleri
  for (const s of [-1, 1]) fine(c, 9.6, s * 3, 10.8, s * 2, 12, s * 2.9, 0.5, '#3d1a0a')
  // klavye (gövdenin üstüne taşar), köprü, dört tel
  blob(c, () => {
    c.moveTo(16.6, -1.5)
    c.lineTo(31.4, -1)
    c.lineTo(31.4, 1)
    c.lineTo(16.6, 1.5)
  }, '#231816')
  stroke(c, [12.4, -2.5, 12.4, 2.5], 1.1, '#f0dcb0', false)
  for (const y of [-0.9, -0.3, 0.3, 0.9]) stroke(c, [7, y * 1.3, 31.4, y * 0.75], 0.18, 'rgba(255,244,220,0.9)', false)
  fine(c, 15, -3.4, 17.6, -4.1, 20, -3.2, 0.9, GLINT)
  c.restore()
}

/** uzak elin parmakları sapın üstüne kıvrılır (avuç sapın arkasında): kemandan sonra çizilir */
function drawViolinFingers(c: CanvasRenderingContext2D, s: Skin, tx: number, ty: number) {
  const p = violinPt(26.6, vbuf)
  const x = tx + p[0]
  const y = ty + p[1]
  for (let i = 0; i < 3; i++) {
    const fx = x - 1.2 + i * 1.5
    const fy = y - 1.6 - i * 0.35
    stroke(c, [fx - 0.3, fy + 2.4, fx, fy, fx + 0.9, fy - 0.2], 1.3, s.skinS)
  }
}
const vbuf: [number, number] = [0, 0]

/**
 * Yay: kurbağası yakın elde, çubuk teli köprü ile klavye arasında keser ve kemana dik yakın bir açıyla öne-yukarı uzanır
 * (yüzün önünde boş havada okunur; gerçekte uç başın arkasına düşer, yandan görünmez). Uzun vuruşla kendi ekseni boyunca
 * gidip gelir: kurbağa tele yaklaşınca el kemanın altına kalkar, uca gidince aşağı-geri iner (dirsek onunla iner kalkar).
 */
const BOW_U: readonly [number, number] = [Math.cos(-1.14), Math.sin(-1.14)]
const BOW_LEN = 34
const frogBuf: [number, number] = [0, 0]
/** yayın evresi 0..1 için kurbağanın yeri (bel hizasına göre); stance.ts yakın eli buraya götürür. Tampona yazar */
export function bowFrog(bow: number): readonly [number, number] {
  const k = 4 + 14 * bow
  frogBuf[0] = BOW_AT[0] - BOW_U[0] * k
  frogBuf[1] = BOW_AT[1] - BOW_U[1] * k
  return frogBuf
}
function drawBow(c: CanvasRenderingContext2D, tx: number, ty: number, bow: number) {
  const f = bowFrog(bow)
  const fx = tx + f[0]
  const fy = ty + f[1]
  const [ux, uy] = BOW_U
  const ex = fx + ux * BOW_LEN
  const ey = fy + uy * BOW_LEN
  // kıl şeridi çubuğun ışığa uzak yanında (sağ alt), çubuk hafif kavisli ve koyu
  stroke(c, [fx + 1.1, fy + 0.4, ex + 0.9, ey + 0.6], 0.7, '#f6efe0', false)
  stroke(c, [fx, fy, fx + ux * BOW_LEN * 0.5 - uy * 0.8, fy + uy * BOW_LEN * 0.5 + ux * 0.8, ex, ey], 1.1, '#5e3418')
  blob(c, () => c.ellipse(fx + ux * 1.2 + 0.6, fy + uy * 1.2 + 0.2, 1.1, 2, Math.atan2(uy, ux), 0, TAU), '#231816')
  blob(c, () => c.ellipse(ex + 0.3, ey + 0.2, 0.8, 1.3, Math.atan2(uy, ux), 0, TAU), '#efe2c4')
}

/** keman notaları: sapın üstünden yükselir, salınarak söner (imza hareketinin saatine bağlı; tek ve çift sekizlik) */
function drawNotes(c: CanvasRenderingContext2D, tx: number, ty: number, playT: number, env: number) {
  for (let i = 0; i < 5; i++) {
    const at = 0.5 + i * 0.66
    const u = (playT - at) / 1.9
    if (u <= 0 || u >= 1) continue
    const a = Math.sin(Math.PI * u) * env
    const x = tx + 34 + (i % 3) * 2.4 + Math.sin(u * 5 + i) * 2.6 + u * 6
    const y = ty - 37 - u * 24
    const k = 1.15 + 0.25 * Math.sin(Math.PI * u)
    c.globalAlpha = a
    const head = (hx: number, hy: number) => blob(c, () => c.ellipse(hx, hy, 2 * k, 1.5 * k, -0.4, 0, TAU), '#f6d98a', { color: '#c9962e', dx: 0.5, dy: 0.5 })
    head(x, y)
    stroke(c, [x + 1.8 * k, y - 0.4, x + 1.8 * k, y - 8 * k], 0.9, '#8a5e1c', false)
    if (i % 2) {
      // çift sekizlik: ikinci baş ve kiriş
      head(x + 5 * k, y - 1.2)
      stroke(c, [x + 6.8 * k, y - 1.6, x + 6.8 * k, y - 9.2 * k], 0.9, '#8a5e1c', false)
      stroke(c, [x + 1.8 * k, y - 8 * k, x + 6.8 * k, y - 9.2 * k], 1.3, '#8a5e1c', false)
    } else stroke(c, [x + 1.8 * k, y - 8 * k, x + 4.6 * k, y - 5.4 * k], 0.9, '#8a5e1c', false)
  }
  c.globalAlpha = 1
}

function drawSazStrap(c: CanvasRenderingContext2D, tx: number, ty: number) {
  stroke(c, [tx - 9.4, ty - 12, tx - 8, ty - 21.6, tx - 3.6, ty - 26.4, tx + 1.4, ty - 22, tx + 9.4, ty - 5], 2.2, '#b0302e')
  c.setLineDash([1.2, 1.6])
  stroke(c, [tx - 3.6, ty - 26.4, tx + 1.4, ty - 22, tx + 9.4, ty - 5], 0.8, '#f2c45a', false)
  c.setLineDash([])
}

/**
 * pelerin (çivit, etek ucu altın sırmalı): omuzlardan sarkar; koşarken ve dash'te geriye savrulup dalgalanır, düşerken kalkar (saate bağlı).
 * flow: 0 sarkık .. 1 koşu .. 1,4 dash; lift: -1 yükseliş .. 1 düşüş. Her şeyin arkasında çizilir.
 */
const CAPE = '#4656b0'
const CAPE_S = '#2e3a80'
const CAPE_L = 'rgba(190,205,255,0.55)'
function drawCape(c: CanvasRenderingContext2D, tx: number, ty: number, t: number, flow: number, lift: number) {
  const f = Math.max(0, Math.min(1.4, flow))
  const wave = Math.sin(t * (f > 0.1 ? 13 : 1.8)) * (0.025 + f * 0.05)
  const th = Math.max(0.05, Math.min(1.5, 0.14 + f * 0.95 + lift * 0.35 + wave))
  const bx = tx - 8
  const by = ty - 25
  const dx = -Math.sin(th)
  const dy = Math.cos(th)
  const nx = Math.cos(th)
  const ny = Math.sin(th)
  const L = 44 - f * 3
  const at = (u: number, v: number): [number, number] => [bx + dx * u + nx * v, by + dy * u + ny * v]
  // dalga dökümden uca doğru yürür (iki kenar farklı evrede)
  const w1 = Math.sin(t * 12 - 1) * f * 2.6
  const w2 = Math.sin(t * 12 - 2.4) * f * 2.6
  const w3 = Math.sin(t * 12 - 3.2) * (0.6 + f * 2.2)
  const [h1x, h1y] = at(L, -6.5)
  const [h2x, h2y] = at(L + 1.5, 12)
  const [c1x, c1y] = at(L * 0.5, -4.6 + w1)
  const [mx, my] = at(L + 2.5 + w3, 4)
  const [c2x, c2y] = at(L * 0.5, 11 + w2)
  const cape = () => {
    c.moveTo(tx + 2, ty - 27.6)
    c.quadraticCurveTo(tx - 4, ty - 29, bx, by)
    c.quadraticCurveTo(c1x, c1y, h1x, h1y)
    c.quadraticCurveTo((h1x + mx) / 2 + dx * 1.5, (h1y + my) / 2 + dy * 1.5, mx, my)
    c.quadraticCurveTo((mx + h2x) / 2 - dx * 1, (my + h2y) / 2 - dy * 1, h2x, h2y)
    c.quadraticCurveTo(c2x, c2y, tx + 2, ty - 27.6)
  }
  blob(c, cape, CAPE, { color: CAPE_S, dx: -3, dy: -1 })
  // etek ucunda altın sırma
  c.beginPath()
  c.moveTo(h1x, h1y)
  c.quadraticCurveTo((h1x + mx) / 2 + dx * 1.5, (h1y + my) / 2 + dy * 1.5, mx, my)
  c.quadraticCurveTo((mx + h2x) / 2 - dx * 1, (my + h2y) / 2 - dy * 1, h2x, h2y)
  c.strokeStyle = '#e8b04a'
  c.lineWidth = 1.3
  c.stroke()
  // kıvrımlar: omuzdan etek ucuna, ve sol kenarda ışık
  const [k1x, k1y] = at(L * 0.55, 3 + w1 * 0.5)
  const [e1x, e1y] = at(L, 1.5 + w3 * 0.5)
  fine(c, bx + 1.4, by + 2, k1x, k1y, e1x, e1y, 1, CAPE_S)
  const [k2x, k2y] = at(L * 0.5, 7.5 + w2 * 0.5)
  const [e2x, e2y] = at(L + 1, 8 + w3 * 0.3)
  fine(c, bx + 4, by, k2x, k2y, e2x, e2y, 0.9, CAPE_S)
  const [l1x, l1y] = at(6, -1.6)
  const [l2x, l2y] = at(L * 0.45, -1.4 + w1)
  const [l3x, l3y] = at(L * 0.8, -1.8 + w1 * 0.6)
  fine(c, l1x, l1y, l2x, l2y, l3x, l3y, 1.4, CAPE_L)
}

/**
 * Karakteri çizer. (x, y): ayak tabanı orta noktası ekran pikselinde, size: karakter boyu pikselde.
 * flip: sola bakar. t: saniye (atkı ve saç salınımı, nefes). opts.flow: atkının savrulması (0 sarkık .. 1,4 dash).
 */
export function drawHero(c: CanvasRenderingContext2D, look: Look, pose: Pose, x: number, y: number, size: number, flip: boolean, t: number, opts: { moving?: boolean; sx?: number; sy?: number; scarf?: string; scarfS?: string; acc?: Kit; flow?: number; yaw?: number; chain?: TurnChain } = {}) {
  // başa bir şey takılmamışsa kılığın kendi baş eşyası (bandana, toka) aksesuar gibi çizilir
  const kit = withOwnHead(look, opts.acc ?? NO_KIT)
  // Mağaza görünümü (saç, ten, kıyafet, göz, ifade) kombinle birlikte gelir; sonuç önbellekte
  const s = resolveSkin(look, kit.look, opts.scarf, opts.scarfS)
  const moving = !!opts.moving
  const wasSoft = soft
  soft = painted
  c.save()
  c.translate(x, y)
  const k = size / 100
  c.scale(k * (flip ? -1 : 1) * (opts.sx ?? 1), k * (opts.sy ?? 1))
  // Dönüş gerçek bir dönüştür (yawWarp.ts): yaw 0 yan, 1 tam ön. Tam önde her şey ortaya göre simetrik durur, eğilme ve öne
  // kayma sıfırlanır; aynalama o anda olduğu için hiçbir parça sıçramaz. İmza hareketinde eşya ve eller yan görünüşe göre
  // yerleşir, dönüş zarfla söner. Baş, kollar ve kalça kendi saatleriyle döner (turnChain.ts)
  const damp = 1 - Math.min(1, pose.play ?? 0)
  const yaw = (opts.yaw ?? 0) * damp
  const ch = opts.chain
  const armYaw = ch ? ch.ay * damp : yaw
  const hipYaw = ch ? ch.py * damp : yaw
  const headTurn = ch ? ch.hy * damp : yaw
  lit = flip ? -1 : 1
  const lean = (pose.lean ?? 0) * (1 - yaw)
  const bob = (pose.bob ?? 0) + (pose.ground ? groundBob(pose) : 0)
  const hipX = lean
  const hipY = HIP_Y + bob
  const tx = lean * 1.3
  const ty = hipY + 1
  const [fa, na] = pose.arms
  const [fl, nl] = pose.legs
  const tilt = (pose.tilt ?? 0) * (1 - yaw)
  const lift = pose.lift ?? 0
  // nefes: dururken omuzlar ve baş çok hafif iner kalkar (saate bağlı)
  const breath = pose.ground && !moving ? Math.sin(t * 2.6 + 0.9) * 0.7 : 0
  const sY = ty - 22 + breath
  // omuz dönüşü: öne savrulan kolun omzu da biraz öne gelir
  const twist = (a: number) => Math.max(-1.6, Math.min(1.6, a * 0.03)) * (1 - armYaw)
  // göğüs dönüşü: yakın omuz öne gelince uzak omuz geride kalır (koşuda adımın tersine)
  const tw = (pose.twist ?? 0) * (1 - yaw)
  const armFar = armYaw * YAW_ARM_FAR
  const armNear = -armYaw * YAW_ARM_NEAR
  const hipFar = hipYaw * YAW_HIP_FAR
  const hipNear = -hipYaw * YAW_HIP_NEAR
  const legMirror = !!ch && ch.pm && damp > 0.5
  const headMirror = !!ch && ch.hm && damp > 0.5
  // baş: gövde eğilince yüz ileriye bakmayı sürdürür (yürürken başın gecikmeli sallanışı pozun `head`inde)
  const nod = (-tilt * 0.45 + (pose.head ?? 0)) * (1 - headTurn)
  /** üst gövde kalçadan eğilir; bacaklar eğilmez */
  const upper = () => {
    c.translate(hipX, hipY)
    c.rotate(tilt)
    c.translate(-hipX, -hipY)
  }
  if (pose.ground) {
    // Yumuşak gövde gölgesi, tek tek tabanların teması drawLeg'de.
    c.fillStyle = CONTACT
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.ellipse(lean * 0.5, -0.4, 16 - i * 3.4, 3 - i * 0.6, 0, 0, TAU)
      c.fill()
    }
  }
  // uzak kol ve bacak önce, gövde, yakın bacak, atkı, kafa, yakın kol (pelerin hepsinin arkasında)
  c.save()
  upper()
  /** gövdenin dönen yüzeyine çizer (her çağrı temiz dönüşümle başlar) */
  const body = () => (yaw > 0.02 ? bodyYaw.begin(c, TORSO_SHAPE, tx + 0.4, ty, 11.2, yaw, 0.08) : c)
  /** sırttakini çizer: gövde bize dönünce ensenin ardına kayar; iki yana açılan (pelerin, kanat) öbür yanda da belirir */
  const behind = (paired: boolean, draw: () => void) => {
    if (yaw < 0.02) return draw()
    if (paired) {
      c.save()
      c.translate(tx, 0)
      c.scale(-yaw, 1)
      c.translate(-tx, 0)
      draw()
      c.restore()
    }
    c.save()
    if (!paired) c.translate(9 * yaw, 0)
    draw()
    c.restore()
  }
  if (kit.back === 'pelerin') behind(true, () => drawCape(c, tx, ty + breath, t, opts.flow ?? (moving ? 1 : 0), lift))
  drawArm(c, s, tx - 4 + armFar + twist(fa[0]) - tw * 2.4, sY + Math.abs(tw) * 0.4, fa[0], fa[1], false, armReach(pose, 0), pose.palm, armYaw, pose.hands)
  c.restore()
  if (legMirror) {
    c.save()
    c.translate(hipX, 0)
    c.scale(-1, 1)
    c.translate(-hipX, 0)
    lit = -lit
  }
  drawLeg(c, s, hipX - 2.5 + hipFar, hipY, fl[0], fl[1], false, footOf(pose, 0), !!pose.ground, hipYaw)
  drawLeg(c, s, hipX + 2 + hipNear, hipY, nl[0], nl[1], true, footOf(pose, 1), !!pose.ground, hipYaw)
  if (legMirror) {
    c.restore()
    lit = -lit
  }
  c.save()
  upper()
  if (s.prop === 'staff') {
    // çoban değneği: arkada, yere basar
    stroke(c, [tx - 15, ty - 44, tx - 13.5, -1.5], 2.6, '#6a4a2e')
    stroke(c, [tx - 15, ty - 44, tx - 11, ty - 48, tx - 8.5, ty - 44.5], 2.6, '#6a4a2e')
    stroke(c, [tx - 15.6, ty - 40, tx - 14.5, ty - 12], 0.9, '#9a744a', false)
  }
  // çanta ve tüp: koşarken adımla birlikte sallanır (yakın uyluğun tersine), dururken ağır ağır, havada savrulmayla
  const bagSw = pose.sway ?? (moving && pose.ground ? -nl[0] * 0.028 : Math.sin(t * 2.2) * 0.3 + (pose.ground ? 0 : lift * 2))
  const role = kit.back === 'yok' ? s.role : undefined
  const play = pose.play ?? 0
  const playT = pose.playT ?? 0
  behind(kit.back === 'kanat', () => {
    if (kit.back === 'heybe') drawBag(c, tx, ty, bagSw)
    if (kit.back === 'saz') drawBackSaz(c, tx, ty, bagSw)
    drawHeroBack(c, kit.back, tx, ty, t, bagSw, opts.flow ?? (moving ? 1 : 0), lift)
    if (role === 'tube') drawTube(c, tx, ty, bagSw)
    if (role === 'violin') drawViolinCase(c, tx, ty, bagSw)
    if (role === 'kemence') drawKemence(c, tx, ty, bagSw)
  })
  if (soft && !s.robe) {
    // ceket eteğinin pantolona düşen gölgesi: kalçanın üstünde ince, yumuşak bant
    c.fillStyle = CAST
    c.beginPath()
    c.ellipse(tx - 0.4, ty + 3.4, 8.6, 2.2, 0, 0, TAU)
    c.fill()
  }
  drawTorso(body(), s, tx, ty, tw)
  if (s.silver) drawSilver(body(), tx, ty)
  if (s.splat) drawSplats(body(), tx, ty)
  if (s.coatTail) drawCoatTail(body(), s, tx, ty, opts.flow ?? (moving ? 1 : 0), nl[0], fl[0])
  if (s.coatTail && nl[0] > 70 && !legMirror) {
    // taklada karına çekilen yakın bacak eteğin önündedir (yoksa bacaklar paltonun içinde kaybolur)
    c.save()
    c.translate(hipX, hipY)
    c.rotate(-tilt)
    c.translate(-hipX, -hipY)
    drawLeg(c, s, hipX + 2 + hipNear, hipY, nl[0], nl[1], true, footOf(pose, 1), !!pose.ground, hipYaw)
    c.restore()
  }
  if (role === 'tube') drawRoleStrap(body(), tx, ty, '#6a3e24')
  if (role === 'violin') drawRoleStrap(body(), tx, ty, '#3a221a')
  if (role === 'kemence') drawRoleStrap(body(), tx, ty, '#7a1e28')
  if (role === 'satchel') drawSatchel(body(), tx, ty, bagSw)
  if (role === 'courier') drawCourierBag(body(), tx, ty, bagSw)
  if (role === 'paint') drawPaintTote(body(), tx, ty, bagSw)
  if (role === 'pan') drawPan(body(), tx, ty, bagSw)
  if (s.robe) {
    // etek / cübbe: belden bileğe, hafif açılarak iner
    blob(
      c,
      () => {
        c.moveTo(tx - 9.5, ty - 6)
        c.lineTo(tx + 9.5, ty - 6)
        c.quadraticCurveTo(tx + 12.5, ty + 10, tx + 11.5, -bob - 6)
        c.quadraticCurveTo(tx, -bob - 4, tx - 11.5, -bob - 6)
        c.quadraticCurveTo(tx - 12.5, ty + 10, tx - 9.5, ty - 6)
      },
      s.pants,
      { color: s.pantsS, dx: -3, dy: -0.5 },
    )
    // pililer, kuşak ve etek ucunda ışık
    fine(c, tx - 4, ty - 1, tx - 5.4, ty + 12, tx - 5, -bob - 7.5, 1, s.pantsS)
    fine(c, tx + 3, ty + 1, tx + 4.6, ty + 12, tx + 4.4, -bob - 7.5, 1, s.pantsS)
    fine(c, tx - 9, ty - 4.6, tx, ty - 3.2, tx + 6, ty - 4.4, 1.5, s.coatS)
    fine(c, tx - 9.4, ty + 2, tx - 10.6, ty + 12, tx - 9.8, -bob - 9, 1.2, GLINT)
  }
  if (s.prop === 'apron') {
    const g = body()
    // önlük: göğüsten dize; şeritli önlük (Defne) koşarken etek ucundan geriye savrulur
    const seam = s.leatherApron ? '#683224' : '#cfc8ba'
    const fl = s.apronTrim ? (opts.flow ?? (moving ? 1 : 0)) * (-1.8 + Math.sin(t * 11) * 0.9 - 1.1 * lift) : 0
    blob(
      g,
      () => {
        g.moveTo(tx - 3, ty - 20)
        g.lineTo(tx + 8.5, ty - 20)
        g.lineTo(tx + 10 + fl * 0.4, ty + 9)
        g.quadraticCurveTo(tx + 3 + fl, ty + 11, tx - 4.5 + fl * 1.5, ty + 9 - fl * 0.3)
        g.closePath()
      },
      s.leatherApron ? '#aa5e35' : '#f6f2ea',
      { color: seam, dx: -2, dy: 0 },
    )
    // bel bağı ve cep
    fine(g, tx - 4, ty - 5, tx + 2, ty - 4, tx + 7.6, ty - 5.2, 0.9, seam)
    fine(g, tx - 1.6, ty + 1, tx + 1.6, ty + 3.4, tx + 5, ty + 1, 0.9, seam)
    if (s.apronTrim) {
      // kırmızı kenar şeridi (üstte ve etek ucunda), bel bağının sarkan ucu
      fine(g, tx + 10 + fl * 0.4, ty + 8.4, tx + 3 + fl, ty + 10.4, tx - 4.3 + fl * 1.5, ty + 8.4 - fl * 0.3, 1.4, s.apronTrim)
      stroke(g, [tx - 2.8, ty - 19.4, tx + 8.4, ty - 19.4], 1.2, s.apronTrim, false)
      stroke(g, [tx - 4.6, ty - 4.8, tx - 7 + fl * 0.6, ty + 1.4, tx - 6.2 + fl, ty + 4.6], 0.9, '#e8e2d6')
    }
  }
  if (kit.back === 'heybe') drawStrap(body(), tx, ty)
  if (kit.back === 'saz') drawSazStrap(body(), tx, ty)
  drawHeroBackFront(body(), kit.back, tx, ty)
  if (s.prop === 'saz') {
    // bağlama: gövde belde, sap omuza doğru
    stroke(c, [tx + 2, ty - 8, tx + 22, ty - 30], 2.4, '#7a4a24')
    stroke(c, [tx + 20.4, ty - 30.6, tx + 23.4, ty - 28.4], 1.5, INK, false)
    blob(
      c,
      () => {
        c.ellipse(tx + 1, ty - 6, 8.5, 6.2, -0.75, 0, TAU)
      },
      '#b4733c',
      { color: '#7a4a24', dx: -2, dy: -2 },
    )
    c.fillStyle = INK
    c.beginPath()
    c.arc(tx + 2, ty - 7, 1.3, 0, TAU)
    c.fill()
    fine(c, tx - 4.6, ty - 5.4, tx - 3.4, ty - 9.4, tx + 0.4, ty - 11, 1.2, GLINT)
  }
  if (!s.bare) drawScarf(yaw > 0.02 ? scarfYaw.begin(c, SCARF_SHAPE, tx + 0.4, ty, 11.2, yaw) : c, s, tx, ty + breath, t, opts.flow ?? (moving ? 1 : 0), lift)
  const held = play > 0.35
  // kuryenin boynundaki fotoğraf makinesi (imza hareketinde göze kalkar); askı boyundan iner
  const down = s.role === 'courier' && play > 0 ? photoDown(playT) : 0
  const shoot = s.role === 'courier' && play > 0.35 && down < 0.5
  const cam = s.role === 'courier' ? (shoot ? CAM_EYE : CAM_CHEST) : null
  if (cam) stroke(c, [tx + 0.4, ty - 26 + breath, tx + cam[0] * (1 - 0.7 * yaw) - 2.6, ty + cam[1] - 2.8 + (shoot ? 0 : breath)], 0.7, '#3a2a24', false)
  const bowing = s.role === 'violin' && play > 0.35
  // keman çenenin altında: baştan önce çizilir (çene ve boyun kuyruk ucunu örter), uzak elin parmakları sapın üstünde
  if (bowing) drawViolinPlay(c, tx, ty)
  if (bowing) drawViolinFingers(c, s, tx, ty)
  if (soft) {
    // çenenin boyna ve atkıya düşen gölgesi
    c.fillStyle = CAST
    c.beginPath()
    c.ellipse(tx + 2.6, ty - 25.4 + breath, 5.8, 2.3, -0.12, 0, TAU)
    c.fill()
  }
  // kafa boyuna göre biraz büyük: sevimli oran
  c.save()
  c.translate(tx + 1 - yaw, ty - 28 + breath)
  c.rotate(headMirror ? -nod : nod)
  c.scale(headMirror ? -HEAD_K : HEAD_K, HEAD_K)
  // tam önde kafatasının ortası boynun üstündedir (yandan bakınca yüz öndedir)
  c.translate(-(tx + 1) - 2.5 * headTurn, -(ty - 28))
  if (headMirror) lit = -lit
  drawHead(c, s, tx + 1, ty, !!pose.blink, pose.hair ?? 0, lift, t, moving, pose.mood === 'happy', kit, pose.gaze ?? 0, pose.mouth, headTurn)
  if (headMirror) lit = -lit
  c.restore()
  if (held && s.role === 'tube') drawFieldMap(c, tx, ty, playT, play)
  if (held && s.role === 'satchel') drawPhone(c, tx, ty, playT, play)
  // makine göze kalkınca yüzün önünde, ellerin arasında (yakın el altından tutar)
  if (soft && !s.robe) armShadow(c, tx, ty, tw, tx + 4 + armNear + twist(na[0]) + tw * 2.8, sY, na[0], na[1], armReach(pose, 1), armYaw)
  drawArm(c, s, tx + 4 + armNear + twist(na[0]) + tw * 2.8, sY, na[0], na[1], true, armReach(pose, 1), pose.palm, armYaw, pose.hands)
  // boyunda asılı makine göğsün önünde, yakın kolun önünde sallanır
  if (cam && !shoot) drawCamera(c, tx + CAM_CHEST[0] * (1 - 0.7 * yaw), ty + CAM_CHEST[1] + breath, 0.1 + bagSw * 0.04)
  // göze kalkan makine yakın elin önünde (eli altından kavrar, işaret parmağı deklanşörde); fotoğraf yakın elde
  if (shoot) {
    drawCamera(c, tx + CAM_EYE[0], ty + CAM_EYE[1], 0, 1.3)
    stroke(c, [tx + CAM_EYE[0] + 0.6, ty + CAM_EYE[1] - 5.2, tx + CAM_EYE[0] + 2.4, ty + CAM_EYE[1] - 4.6 + (Math.abs(playT - FLASH_AT) < 0.15 ? 0.6 : 0)], 1.4, s.skin)
  }
  if (down > 0 && play > 0.35) drawPrint(c, tx, ty, playT, down)
  // yay yakın elde, kemanın ve elin önünde
  if (bowing) drawBow(c, tx, ty, bowAt(playT))
  if (s.role === 'violin' && play > 0) drawNotes(c, tx, ty, playT, play)
  // imza hareketinde uzak elde künefe tabağı ya da palet: göğsün önünde, yakın kolun önünde (kol arkasında kalınca tabak
  // görünmüyordu); çatal ve fırça yakın elde, tabağın ve paletin üstünde; fırçanın havaya çizdiği lale yüzün önünde
  if (held && s.role === 'pan') drawKunefe(c, tx, ty, playT, play)
  if (held && s.role === 'paint') drawPalette(c, tx, ty)
  if (held && s.role === 'pan') drawFork(c, tx, ty, playT)
  if (held && s.role === 'paint') drawBrush(c, tx, ty, playT)
  if (s.role === 'paint' && play > 0) drawTulip(c, tx, ty, playT, play)
  if (shoot) drawFlash(c, tx + CAM_EYE[0] + 0.6, ty + CAM_EYE[1] - 3.8, playT)
  c.restore()
  c.restore()
  soft = wasSoft
  lit = 1
}

/** yayın evresi 0..1 (imza hareketinin saatinden; stance.ts aynı işlevle yakın eli kurbağaya götürür) */
export const bowAt = (playT: number) => 0.5 + 0.5 * Math.sin(playT * Math.PI * 2 * 0.95)

/** fotoğraf makinesinin yeri (bel hizasına göre): göğüste asılı ve göze kalkmış */
const CAM_CHEST: [number, number] = [11.4, -15]
const CAM_EYE: [number, number] = [14.2, -41.2]
/** çekimden sonra makine göğse iner (0 gözde .. 1 göğüste), yakın el fotoğrafı kaldırır */
export const photoDown = (sec: number) => {
  const u = Math.max(0, Math.min(1, (sec - 1.95) / 0.4))
  return u * u * (3 - 2 * u)
}
/** fotoğrafı tutan yakın bilek (bel hizasına göre) ve fotoğrafın ortası */
export const PRINT_HAND: readonly [number, number] = [17.6, -21.6]
const PRINT: readonly [number, number] = [22.2, -27.4]
/**
 * Teo'nun çektiği kare: beyaz kenarlı küçük fotoğraf, elde belirir ve koyu griden gün ışığına açılır (banyo olur gibi):
 * gök, güneş, Lizbon'un kırmızı tramvayı. Yarım saniyede bir hafifçe sallanır (kurusun diye)
 */
function drawPrint(c: CanvasRenderingContext2D, tx: number, ty: number, playT: number, down: number) {
  const dev = Math.max(0, Math.min(1, (playT - 2.3) / 0.7))
  c.save()
  c.translate(tx + PRINT[0], ty + PRINT[1])
  c.rotate(0.12 + 0.08 * Math.sin(playT * 9) * (1 - dev))
  c.scale(down, down)
  blob(c, () => c.roundRect(-4.4, -5, 8.8, 10.4, 0.6), '#f8f4ea', { color: '#cfc6b4', dx: -0.8, dy: -0.8 })
  c.fillStyle = '#3a3440'
  c.fillRect(-3.4, -4, 6.8, 6.6)
  c.globalAlpha = dev
  c.fillStyle = '#8fd0e8'
  c.fillRect(-3.4, -4, 6.8, 6.6)
  c.fillStyle = '#f6d36a'
  c.beginPath()
  c.arc(1.8, -2.2, 1.1, 0, TAU)
  c.fill()
  c.fillStyle = '#7fb069'
  c.fillRect(-3.4, 1.2, 6.8, 1.4)
  c.fillStyle = '#e0453a'
  c.fillRect(-2.6, -0.6, 3.6, 2)
  c.fillStyle = '#fff2cf'
  c.fillRect(-2.2, -0.2, 0.9, 0.8)
  c.fillRect(-0.8, -0.2, 0.9, 0.8)
  c.restore()
}
/** deklanşör anında makinenin üstünde kısa beyaz flaş: küçük ışık halesi ve dört ışın (yalnız karakterin çevresinde) */
const FLASH_AT = 1.45
function drawFlash(c: CanvasRenderingContext2D, x: number, y: number, playT: number) {
  const u = (playT - FLASH_AT) / 0.18
  if (u < 0 || u > 1) return
  const a = 1 - u
  c.fillStyle = `rgba(255,255,250,${0.22 * a})`
  c.beginPath()
  c.arc(x, y, 7 + 6 * u, 0, TAU)
  c.fill()
  c.fillStyle = `rgba(255,255,255,${0.9 * a})`
  c.beginPath()
  c.arc(x, y, 2.2 + u, 0, TAU)
  c.fill()
  c.strokeStyle = `rgba(255,252,236,${0.8 * a})`
  c.lineWidth = 0.9
  c.lineCap = 'round'
  c.beginPath()
  for (let i = 0; i < 4; i++) {
    const ang = i * (Math.PI / 2) + 0.4
    c.moveTo(x + Math.cos(ang) * (3.4 + u * 2), y + Math.sin(ang) * (3.4 + u * 2))
    c.lineTo(x + Math.cos(ang) * (6.4 + u * 5), y + Math.sin(ang) * (6.4 + u * 5))
  }
  c.stroke()
}

/** palto eteği (Lina): belden uyluğun ortasına; koşarken arka kenarı savrulur, önde kruvaze düğmeler ve bel kuşağı */
function drawCoatTail(c: CanvasRenderingContext2D, s: Skin, tx: number, ty: number, flow: number, near: number, far: number) {
  const fw = Math.max(0, near) * 0.07
  const bk = flow * 2.6 + Math.max(0, -far) * 0.05
  // takla ve dizler karına çekilince etek belde toplanır: bacaklar eteğin içinde kaybolmaz
  const up = Math.max(0, Math.min(1, (Math.min(near, far) - 45) / 50)) * 11.5
  const tail = () => {
    c.moveTo(tx - 10.2, ty - 1.4)
    c.lineTo(tx + 10.4, ty - 1.4)
    c.quadraticCurveTo(tx + 11.8, ty + 6 - up * 0.5, tx + 12 + fw - up * 0.2, ty + 14 - up)
    c.quadraticCurveTo(tx + 1, ty + 16.4 - up, tx - 12.4 - bk, ty + 14 - bk * 0.6 - up * 0.7)
    c.quadraticCurveTo(tx - 11.8, ty + 6 - up * 0.3, tx - 10.2, ty - 1.4)
  }
  blob(c, tail, s.coat, { color: s.coatS, dx: -3, dy: -0.6 })
  if (s.pat && s.patC) drawPattern(c, s.pat, s.patC, tx - 14, ty - 2, 28, 19, 1, tail)
  // yırtmaç, etek ucunda ışık, kuşak
  fine(c, tx + 4.6, ty + 3 - up * 0.3, tx + 4.4, ty + 9 - up * 0.6, tx + 5.2, ty + 15 - up, 0.8, s.coatS)
  fine(c, tx - 10.6, ty + 2, tx - 11.4, ty + 8 - up * 0.4, tx - 11.2 - bk * 0.6, ty + 12.6 - up * 0.7, 1.1, s.coatL)
  stroke(c, [tx - 10.4, ty - 3, tx + 10.6, ty - 3], 1.8, s.coatS, false)
  // kruvaze düğmeler: iki sıra
  c.fillStyle = '#e8c88a'
  c.beginPath()
  for (const [dx, dy] of [[3.4, -19], [7.6, -19], [3.6, -13], [7.8, -13], [3.8, -7], [8, -7]]) {
    c.moveTo(tx + dx + 0.85, ty + dy)
    c.arc(tx + dx, ty + dy, 0.85, 0, TAU)
  }
  c.fill()
}

/**
 * Sırt eşyası tek başına (Mağaza döner sahnesi, heroTurn.ts): oyundaki yan çizimin aynısı, gövdesiz. `back` sırta
 * takılan kısım (pelerin, heybe, bağlama, sırt aksesuarı ya da rol eşyası), `front` askı ve öne düşen kısım.
 */
export function drawBackGear(c: CanvasRenderingContext2D, look: Look, kit: Kit, part: 'back' | 'front', tx: number, ty: number, t: number, sw: number, flow: number, lift: number) {
  const wasSoft = soft
  soft = painted
  const role = kit.back === 'yok' ? LOOKS[look].role : undefined
  if (part === 'back') {
    if (kit.back === 'pelerin') drawCape(c, tx, ty, t, flow, lift)
    if (kit.back === 'heybe') drawBag(c, tx, ty, sw)
    if (kit.back === 'saz') drawBackSaz(c, tx, ty, sw)
    drawHeroBack(c, kit.back, tx, ty, t, sw, flow, lift)
    if (role === 'tube') drawTube(c, tx, ty, sw)
    if (role === 'violin') drawViolinCase(c, tx, ty, sw)
    if (role === 'kemence') drawKemence(c, tx, ty, sw)
  } else {
    if (role === 'tube') drawRoleStrap(c, tx, ty, '#6a3e24')
    if (role === 'violin') drawRoleStrap(c, tx, ty, '#3a221a')
    if (role === 'kemence') drawRoleStrap(c, tx, ty, '#7a1e28')
    if (role === 'satchel') drawSatchel(c, tx, ty, sw)
    if (role === 'courier') drawCourierBag(c, tx, ty, sw)
    if (role === 'paint') drawPaintTote(c, tx, ty, sw)
    if (role === 'pan') drawPan(c, tx, ty, sw)
    if (kit.back === 'heybe') drawStrap(c, tx, ty)
    if (kit.back === 'saz') drawSazStrap(c, tx, ty)
    drawHeroBackFront(c, kit.back, tx, ty)
  }
  soft = wasSoft
}

/** Yürüme / koşu döngüsünün pozu, yeni nesne döner (föy ve önizleme); kare içinde `gaitInto` (anahtar pozlar orada) */
export function gait(phase: number, speed = 1): Pose {
  return gaitInto(newPose(), phase, speed)
}

/** Boş poz: kare başına ayırmamak için çağıranın tuttuğu, her karede üstüne yazılan tampon */
export function newPose(): Pose {
  return { legs: [[0, 0], [0, 0]], arms: [[0, 0], [0, 0]], lean: 0, tilt: 0, bob: 0, hair: 0, lift: 0, ground: true, reach: [1, 1], palm: 0, head: 0, gaze: 0, twist: 0, blink: false, mouth: undefined, mood: undefined, feet: [0, 0], sway: undefined, play: 0, playT: 0 }
}

/** `src` pozunu `out` tamponuna kopyalar (yeni nesne ayırmaz); `out` döner */
export function copyPose(out: Pose, src: Pose): Pose {
  out.legs[0][0] = src.legs[0][0]
  out.legs[0][1] = src.legs[0][1]
  out.legs[1][0] = src.legs[1][0]
  out.legs[1][1] = src.legs[1][1]
  out.arms[0][0] = src.arms[0][0]
  out.arms[0][1] = src.arms[0][1]
  out.arms[1][0] = src.arms[1][0]
  out.arms[1][1] = src.arms[1][1]
  out.lean = src.lean ?? 0
  out.tilt = src.tilt ?? 0
  out.bob = src.bob ?? 0
  out.hair = src.hair ?? 0
  out.lift = src.lift ?? 0
  out.ground = src.ground
  out.palm = src.palm ?? 0
  setArmReach(out, armReach(src, 0), armReach(src, 1))
  out.head = src.head ?? 0
  out.gaze = src.gaze ?? 0
  out.twist = src.twist ?? 0
  out.blink = !!src.blink
  out.mouth = src.mouth
  out.mood = src.mood
  out.play = src.play ?? 0
  out.playT = src.playT ?? 0
  out.sway = src.sway
  out.hands = src.hands
  const f = out.feet ?? (out.feet = [0, 0])
  const f0 = footOf(src, 0)
  f[1] = footOf(src, 1)
  f[0] = f0
  return out
}

/** koşu tarzı ayarları: adım boyu, diz, kol salınımı, dirsek, eğim, sekme, ön eğim, tek kol */
interface RunCfg {
  stride: number
  knee: number
  swing: number
  elbow: number
  tilt: number
  hop: number
  lean: number
  tuck?: boolean
  /** kollar gövdenin arkasında, düz (ninja koşusu) */
  trail?: boolean
}
const RUN_CFG: Record<string, RunCfg> = {
  normal: { stride: 1, knee: 1, swing: 1, elbow: 1, tilt: 0, hop: 1, lean: 0 },
  // sportif: uzun adım, yüksek diz, dirsekler 90 derece bükük ve güçlü kol salınımı, gövde öne eğik
  sportif: { stride: 1.2, knee: 1.12, swing: 1.16, elbow: 1.05, tilt: 0.05, hop: 1.3, lean: 0.8 },
  // tırıs: kısa, sık adımlar (adım boyu yarısı: aynı yolda iki kat adım, ayak yerde kaymaz), dirsekler gövdeye yakın, yaylanan sekme
  tirisa: { stride: 0.5, knee: 0.7, swing: 0.5, elbow: 0.85, tilt: -0.02, hop: 1.8, lean: 0 },
  // tek omuz: gövde bir omzu öne verir, uzak kol göğse toplanır, yakın kol salınır
  omuz: { stride: 1, knee: 1, swing: 0.6, elbow: 1, tilt: 0.2, hop: 1, lean: 2.2, tuck: true },
  // ninja: gövde iyice öne eğik, iki kol da düz ve geride, uzun alçak adımlar
  ninja: { stride: 1.12, knee: 1.1, swing: 0, elbow: 1, tilt: 0.16, hop: 0.6, lean: 2.6, trail: true },
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const deg = (r: number) => (r * 180) / Math.PI

/**
 * Koşu döngüsünün bir turunda (iki adım) katedilen yol, çizim biriminde (100 = boy). Çağıran evreyi yoldan ilerletir:
 * evre += yol / strideLength. Yavaşta kısa (yürüyüş), tam koşuda uzun, nitroda daha uzun. Yerdeki ayak tam bu yolla
 * geriye kayar (`gaitInto` ayağı zemine kilitler), bu yüzden ayak yerde kaymaz.
 */
export function strideLength(speed: number, style?: string): number {
  const cfg = RUN_CFG[style ?? 'normal'] ?? RUN_CFG.normal
  const k = Math.max(0.3, Math.min(1.6, speed))
  return (62 + 82 * smooth(clamp01((k - 0.3) / 0.7))) * (1 + 0.35 * Math.max(0, k - 1)) * cfg.stride
}

/*
 * Yürüme ve koşu: elle yazılmış anahtar pozlar (Richard Williams, "Animator's Survival Kit").
 *
 * Döngü iki adımdır; evre 0'da yakın bacağın topuğu yere değer, 0,5'te uzak bacağınki. Bir adımın (yarım tur) gövdesi
 * dört pozla anlatılır, öbür adım aynısıdır (sol ve sağ yer değiştirir):
 *   yürüme  Contact → Down (yükü alır, en alçak) → Passing (öbür bacak geçer) → Up (parmak ucunda, en yüksek)
 *   koşu    Contact → Down (yük, diz derin) → Push-off (arka bacak uzanır, parmak iter) → Flight (iki ayak havada, en yüksek)
 * Zamanlama eşit değil: Down kısa ve serttir, Passing / Flight uzun. Anahtarlar arası Catmull-Rom (eşit olmayan aralıklı
 * Hermite): poz poza yumuşak akar, doğrusal değil.
 *
 * Yerdeki bacak ayrıca çözülür: ayak temas anından itişe dek zemine kilitlidir (topuk değer, taban oturur, topuk kalkar,
 * parmak ucundan döner); kalça yolla ilerlerken ayak tam `strideLength` kadar geriye kayar, bacak iki kemikli ters
 * kinematikle ayağa uzanır (diz önde). Kalça yüksekliği anahtarlardan gelir ama yerdeki bacağın boyunu aşamaz: bacak
 * yetişmezse kalça yumuşakça iner (ayak kaymaz, zemine gömülmez). Havadaki bacak itişte bıraktığı açıdan başlar,
 * kendi anahtar pozlarından geçip temas açısına varır.
 *
 * Kollar bacağın tersine, bir tık geriden salınır (dirsek önde bükük, arkada açık); göğüs kollarla döner; baş, atkı,
 * saç ve sırt eşyası gövdenin iniş çıkışını biraz geriden izler. Hız yürüme ve koşu tablolarını karıştırır.
 */

/** bir adımın gövde anahtarı. t: adım içindeki an (0 temas .. 1 öbür ayağın teması), d: kalça yüksekliği (çizim birimi, + yukarı, 0 dik duruş), tilt: üst gövdenin öne eğimi (radyan) */
interface StepKey {
  name: string
  t: number
  d: number
  tilt: number
}
/** yerdeki ayağın açısı. v: yerde kalma süresinin oranı (0 temas .. 1 itiş), a: derece (+ burun aşağı) */
interface FootKey {
  name: string
  v: number
  a: number
}
/** havadaki bacağın anahtarı. u: bacağın kendi evresi (0 temas, s itiş .. 1 yeniden temas), uyluk / diz bükümü / ayak (derece) */
interface SwingKey {
  name: string
  u: number
  thigh: number
  knee: number
  foot: number
}
/** yakın kolun anahtarı (yakın bacağın evresinde; uzak kol yarım tur geriden). upper: üst kol, fore: ön kol (mutlak açı, + ileri) */
interface ArmKey {
  name: string
  u: number
  upper: number
  fore: number
}
interface Cycle {
  /** yerde kalma oranı (bacak başına) */
  stance: number
  /** temas anında ayağın kalçanın önünde kaldığı pay (yerdeki yolun oranı) */
  front: number
  step: StepKey[]
  foot: FootKey[]
  swing: SwingKey[]
  arms: ArmKey[]
}

const WALK: Cycle = {
  stance: 0.62,
  front: 0.46,
  step: [
    // topuk önde yere değer, iki ayak da yerde: bacaklar açık olduğu için kalça biraz alçak
    { name: 'contact', t: 0, d: -2, tilt: 0.03 },
    // yükü alır: diz yumuşar, gövde çöker (kısa ve sert gelir)
    { name: 'down', t: 0.16, d: -3, tilt: 0.05 },
    // yerdeki bacak dikey, öbürü dizden bükük geçer
    { name: 'passing', t: 0.44, d: -0.8, tilt: 0.03 },
    // arka ayak parmak ucunda iter, gövde en yüksekte
    { name: 'up', t: 0.72, d: -0.2, tilt: 0.022 },
  ],
  foot: [
    { name: 'strike', v: 0, a: -20 },
    { name: 'flat', v: 0.16, a: 0 },
    { name: 'heel-off', v: 0.5, a: 0 },
    { name: 'toe-off', v: 1, a: 38 },
  ],
  swing: [
    // parmak kalkar, diz bükülerek öne toplanır
    { name: 'lift', u: 0.7, thigh: -6, knee: 50, foot: 30 },
    // ayak gövdenin altından yerden yüksekte geçer
    { name: 'passing', u: 0.79, thigh: 14, knee: 60, foot: 12 },
    // baldır öne savrulur
    { name: 'reach', u: 0.88, thigh: 28, knee: 30, foot: -4 },
    // bacak uzanır, topuk öne, burun kalkık
    { name: 'extend', u: 0.95, thigh: 26, knee: 7, foot: -14 },
  ],
  arms: [
    // yakın bacak önde basarken yakın kol geride, dirsek açık (en geriye temastan bir tık sonra varır)
    { name: 'back', u: 0.03, upper: -30, fore: -20 },
    { name: 'fall', u: 0.28, upper: -4, fore: 10 },
    // öbür bacak basarken kol önde, dirsek bükük
    { name: 'forward', u: 0.53, upper: 28, fore: 56 },
    { name: 'return', u: 0.78, upper: 2, fore: 16 },
  ],
}

// kalça iniş çıkışı boyun ~%6'sı, yürümede ~%4'ü (26 Kasım 2026; ~%9 iken koşarken karakter zıplıyor, ekran sallanıyor
// gibi görünüyordu: oyunlarda koşu sekmesi küçüktür)
const RUN: Cycle = {
  stance: 0.34,
  front: 0.42,
  step: [
    // ayak gövdenin biraz önünde, tabana yakın basar
    { name: 'contact', t: 0, d: -4, tilt: 0.15 },
    // yük: diz derin bükülür, gövde en alçakta ve biraz daha eğik (kısa, ağır)
    { name: 'down', t: 0.14, d: -5.6, tilt: 0.18 },
    // arka bacak dümdüz uzanır, parmak ucu iter, gövde yükselir
    { name: 'push-off', t: 0.62, d: -2, tilt: 0.15 },
    // iki ayak havada, en yüksek an; ön diz yukarı sürülür
    { name: 'flight', t: 0.84, d: 0.3, tilt: 0.14 },
  ],
  foot: [
    { name: 'strike', v: 0, a: -7 },
    { name: 'flat', v: 0.12, a: 0 },
    { name: 'heel-off', v: 0.3, a: 2 },
    { name: 'toe-off', v: 1, a: 52 },
  ],
  swing: [
    // öbür ayak basarken arka topuk kalçaya doğru kıvrılır
    { name: 'kick', u: 0.47, thigh: -24, knee: 92, foot: 52 },
    // topuk kalçanın altında, diz öne geçer
    { name: 'passing', u: 0.64, thigh: 16, knee: 128, foot: 36 },
    // diz yukarı sürülür, baldır sarkar
    { name: 'drive', u: 0.8, thigh: 54, knee: 98, foot: 14 },
    // baldır öne açılır; temastan önce bacak geri çekilir (pençe)
    { name: 'reach', u: 0.92, thigh: 44, knee: 38, foot: -2 },
  ],
  arms: [
    // omuzdan geniş salınım (5 Aralık 2026 ikinci geçiş: -46 / 48 iken kollar gövdeye yapışık okunuyordu)
    { name: 'back', u: 0.05, upper: -56, fore: -14 },
    { name: 'pass', u: 0.3, upper: -6, fore: 62 },
    // önde dirsek ~90 derece, el çene hizasına kalkar
    { name: 'forward', u: 0.55, upper: 57, fore: 146 },
    { name: 'pass2', u: 0.8, upper: 6, fore: 74 },
  ],
}

/** bacağın en uzun hâli (diz kilitlenmez: dümdüz bacak çizimde çubuk gibi durur) */
const REACH = THIGH + SHIN - 0.5
/** dümdüz bacakta kalçadan bileğe dikey: bilek zeminin (groundBob'un -4,5'i) bu kadar altında */
const LEG_Y = THIGH + SHIN
/** itişten sonra ve temastan önce kalçanın bacağa göre yumuşakça bırakıldığı / toplandığı evre payı */
const EDGE = 0.06

// karışık tablo, kare başına ayırmamak için sabit tamponlarda (tek iş parçacığı: gaitInto her çağrıda baştan doldurur)
const BT = new Float64Array(4)
const BD = new Float64Array(4)
const BTL = new Float64Array(4)
const FV = new Float64Array(4)
const FA = new Float64Array(4)
const AT = new Float64Array(4)
const AU = new Float64Array(4)
const AF = new Float64Array(4)
const SW_U = new Float64Array(4)
const SW_T = new Float64Array(4)
const SW_K = new Float64Array(4)
const SW_F = new Float64Array(4)
/** havadaki bacağın tam yolu: itiş, dört anahtar, temas */
const ST = new Float64Array(6)
const STH = new Float64Array(6)
const SKN = new Float64Array(6)
const SFT = new Float64Array(6)
const LEG_TMP: [number, number] = [0, 0]
/** çağrının karışık değerleri: yerde kalma oranı, tur yolu, temas anında bileğin önde kaldığı yol */
let gS = 0.5
let gStride = 100
let gA0 = 20

/** Döngüsel Catmull-Rom. Kolun ilk anahtarı ayaktan sonra gelir. Dönemi ilk anahtarda kapat. */
function cyc(ts: Float64Array, vs: Float64Array, x: number): number {
  const n = ts.length
  x -= Math.floor(x - ts[0])
  let i = n - 1
  for (let j = 0; j < n - 1; j++)
    if (x < ts[j + 1]) {
      i = j
      break
    }
  const ip = (i + n - 1) % n
  const i1 = (i + 1) % n
  const i2 = (i + 2) % n
  const t0 = ts[i]
  const t1 = i + 1 < n ? ts[i1] : 1 + ts[0]
  const tp = i > 0 ? ts[ip] : ts[ip] - 1
  const tn = i + 2 < n ? ts[i2] : ts[i2] + 1
  return hermite(x, tp, t0, t1, tn, vs[ip], vs[i], vs[i1], vs[i2])
}

/** açık uçlu Catmull-Rom (Hermite): uçlarda tek yönlü eğim */
function open(ts: Float64Array, vs: Float64Array, x: number): number {
  const n = ts.length
  if (x <= ts[0]) return vs[0]
  if (x >= ts[n - 1]) return vs[n - 1]
  let i = 0
  while (i < n - 2 && x >= ts[i + 1]) i++
  const ip = Math.max(0, i - 1)
  const i2 = Math.min(n - 1, i + 2)
  return hermite(x, ts[ip], ts[i], ts[i + 1], ts[i2], vs[ip], vs[i], vs[i + 1], vs[i2])
}

function hermite(x: number, tp: number, t0: number, t1: number, tn: number, vp: number, v0: number, v1: number, vn: number): number {
  const h = t1 - t0
  const s = (x - t0) / h
  const m0 = tp < t0 ? ((v1 - vp) / (t1 - tp)) * h : v1 - v0
  const m1 = tn > t1 ? ((vn - v0) / (tn - t0)) * h : v1 - v0
  const s2 = s * s
  const s3 = s2 * s
  return (2 * s3 - 3 * s2 + 1) * v0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * v1 + (s3 - s2) * m1
}

/** yerdeki ayağın açısı (v: yerde kalma oranı): anahtarlar arası yumuşak, aşmasız */
function footAt(v: number): number {
  if (v <= 0) return FA[0]
  if (v >= 1) return FA[3]
  let i = 0
  while (i < 2 && v >= FV[i + 1]) i++
  return FA[i] + (FA[i + 1] - FA[i]) * smooth((v - FV[i]) / (FV[i + 1] - FV[i]))
}

/** tabanın en alt noktasının bilekten aşağı ek düşüşü (groundBob ile aynı ölçü) */
function dropOf(a: number) {
  const r = rad(a)
  const sa = Math.sin(r)
  return Math.max(TOE * sa, -HEEL * sa) + SOLE * Math.cos(r) - SOLE
}

/** ayak topuğunda (burun kalkık) ya da parmak ucunda (topuk kalkık) dönerken bileğin düz basışa göre ileri kayması */
function rockX(a: number) {
  const r = rad(a)
  return a < 0 ? -HEEL + HEEL * Math.cos(r) + SOLE * Math.sin(r) : TOE - TOE * Math.cos(r) + SOLE * Math.sin(r)
}

/** yerdeki ayağın bileği, kalçaya göre yatay (u: bacağın evresi, 0..s): dünyada sabit, kalça ilerledikçe geriye kayar */
const stanceX = (u: number, a: number) => gA0 - gStride * u + rockX(a)

/** bacak bu bilek yatayında yere basıyorsa kalçanın çıkabileceği en yüksek yer (d) */
function capOf(ax: number, a: number) {
  const q = REACH * REACH - ax * ax
  return (q > 0 ? Math.sqrt(q) : 0) - LEG_Y + dropOf(a)
}

/** yumuşak en küçük: iki sınır birbirine yaklaşınca köşe yuvarlanır (kalça sekmez) */
function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

/** kalça yüksekliği (d, + yukarı) evrenin bir anında: anahtar pozlardan, yerdeki bacağın boyuyla sınırlı */
function hipLift(ph: number, hop: number, dm: number): number {
  let d = dm + (cyc(BT, BD, 2 * ph) - dm) * hop
  const s = gS
  for (let j = 0; j < 2; j++) {
    let u = ph + (j ? 0 : 0.5)
    u -= Math.floor(u)
    let cap: number
    if (u < s) {
      const a = footAt(u / s)
      cap = capOf(stanceX(u, a), a)
    } else if (u > 1 - EDGE) cap = capOf(stanceX(0, FA[0]), FA[0]) + ((1 - u) / EDGE) * 10
    else if (u < s + EDGE) cap = capOf(stanceX(s, FA[3]), FA[3]) + ((u - s) / EDGE) * 10
    else continue
    d = smin(d, cap, 1.2)
  }
  return d
}

/** iki kemikli ters kinematik: kalçaya göre bileğe (dx ileri, dy aşağı) uzanan uyluk açısı ve diz bükümü, diz önde */
function reachLeg(leg: [number, number], dx: number, dy: number) {
  const D = Math.max(6, Math.min(REACH, Math.hypot(dx, dy)))
  const ca = (THIGH * THIGH + D * D - SHIN * SHIN) / (2 * THIGH * D)
  const cb = (THIGH * THIGH + SHIN * SHIN - D * D) / (2 * THIGH * SHIN)
  leg[0] = deg(Math.atan2(dx, dy) + Math.acos(Math.max(-1, Math.min(1, ca))))
  leg[1] = 180 - deg(Math.acos(Math.max(-1, Math.min(1, cb))))
}

/**
 * Yürüme / koşu pozu, `out` tamponuna yazılır (ayırma yok). phase: döngü evresi (0..1, katedilen yoldan:
 * `strideLength`), speed: tam koşuya oran (0,3 yürüme .. 1 koşu .. 1,6 nitro), style: koşu tarzı (game/looks.ts RUN_STYLES).
 */
export function gaitInto(out: Pose, phase: number, speed = 1, style?: string, strideScale = 1): Pose {
  const cfg = RUN_CFG[style ?? 'normal'] ?? RUN_CFG.normal
  const k = Math.max(0.3, Math.min(1.6, speed))
  const fast = Math.max(0, k - 1)
  // 0 yürüme .. 1 koşu
  const w = smooth(clamp01((k - 0.35) / 0.5))
  const ph = phase - Math.floor(phase)
  const mix = (a: number, b: number) => a + (b - a) * w
  for (let i = 0; i < 4; i++) {
    BT[i] = mix(WALK.step[i].t, RUN.step[i].t)
    BD[i] = mix(WALK.step[i].d, RUN.step[i].d)
    BTL[i] = mix(WALK.step[i].tilt, RUN.step[i].tilt)
    FV[i] = mix(WALK.foot[i].v, RUN.foot[i].v)
    FA[i] = mix(WALK.foot[i].a, RUN.foot[i].a)
    AT[i] = mix(WALK.arms[i].u, RUN.arms[i].u)
    AU[i] = mix(WALK.arms[i].upper, RUN.arms[i].upper)
    AF[i] = mix(WALK.arms[i].fore, RUN.arms[i].fore)
    SW_U[i] = mix(WALK.swing[i].u, RUN.swing[i].u)
    SW_T[i] = mix(WALK.swing[i].thigh, RUN.swing[i].thigh)
    SW_K[i] = mix(WALK.swing[i].knee, RUN.swing[i].knee) * (1 + (cfg.knee - 1) * w)
    SW_F[i] = mix(WALK.swing[i].foot, RUN.swing[i].foot)
  }
  // Evre hangi yolcuya göre ilerliyorsa taban da aynı yolu geri alır. Uzun adımda yerde kalma
  // süresini kısalt: koşucu nitroda öne uzanmak için kalçasını aniden yere indirmesin.
  BD[3] += 1.2 * fast
  gStride = strideLength(k, style) * strideScale
  gS = smin(mix(WALK.stance, RUN.stance) - 0.03 * fast, 51.5 / gStride, 0.012)
  gA0 = gS * gStride * mix(WALK.front, RUN.front)
  // tarzın sekmesi kalçanın iniş çıkışını büyütür (yarı yarıya: kısa adımlı tırısta bile gövde zıplamaz)
  const hop = 1 + (cfg.hop - 1) * 0.5
  const dm = (BD[0] + BD[1] + BD[2] + BD[3]) / 4
  const s = gS
  const feet = out.feet ?? (out.feet = [0, 0])
  const d = hipLift(ph, hop, dm)
  // İki bacak aynı yayı yarım tur arayla izler. Uçuşta bile yolun iki ucunu yalnız bir kez çöz.
  let swingReady = false
  for (let i = 0; i < 2; i++) {
    // uzak bacak (0) yarım tur geriden
    let u = ph + (i ? 0 : 0.5)
    u -= Math.floor(u)
    const leg = out.legs[i]
    if (u < s) {
      // yerde: ayak zemine kilitli, bacak ona uzanır
      const a = footAt(u / s)
      reachLeg(leg, stanceX(u, a), LEG_Y + d - dropOf(a))
      feet[i] = a
    } else {
      if (!swingReady) {
        swingReady = true
        reachLeg(LEG_TMP, stanceX(s, FA[3]), LEG_Y + hipLift(s, hop, dm) - dropOf(FA[3]))
        ST[0] = s
        STH[0] = LEG_TMP[0]
        SKN[0] = LEG_TMP[1]
        SFT[0] = FA[3]
        reachLeg(LEG_TMP, stanceX(0, FA[0]), LEG_Y + hipLift(0, hop, dm) - dropOf(FA[0]))
        ST[5] = 1
        STH[5] = LEG_TMP[0]
        SKN[5] = LEG_TMP[1]
        SFT[5] = FA[0]
        for (let j = 0; j < 4; j++) {
          ST[j + 1] = Math.max(s + 0.02 * (j + 1), SW_U[j])
          STH[j + 1] = SW_T[j]
          SKN[j + 1] = SW_K[j]
          SFT[j + 1] = SW_F[j]
        }
      }
      leg[0] = open(ST, STH, u)
      leg[1] = Math.max(2, open(ST, SKN, u))
      feet[i] = open(ST, SFT, u)
      // Kısa adımda diz çözülürken ön ayak zemini kesmesin. Yalnız bileği kaldır, kalça ve
      // yük taşıyan öbür ayağı oynatma.
      const thigh = rad(leg[0])
      const shin = rad(leg[0] - leg[1])
      const floor = LEG_Y + d - dropOf(feet[i])
      if (THIGH * Math.cos(thigh) + SHIN * Math.cos(shin) > floor) {
        reachLeg(leg, THIGH * Math.sin(thigh) + SHIN * Math.sin(shin), floor)
      }
    }
  }
  // kollar: bacağın tersine, tablo zaten bir tık geriden; tarz salınımı ve dirseği ölçekler
  const sa = cfg.swing * (1 + fast * 0.2)
  const umax = mix(30, 56) * sa + 1e-6
  for (let i = 0; i < 2; i++) {
    const u = ph + (i ? 0 : 0.5)
    const up = cyc(AT, AU, u)
    const fo = cyc(AT, AF, u)
    out.arms[i][0] = up * sa
    out.arms[i][1] = up * sa + (fo - up) * cfg.elbow
  }
  // göğüs kollarla döner: yakın kol öndeyken yakın omuz da önde
  out.twist = cfg.trail ? 0 : ((out.arms[1][0] - out.arms[0][0]) / (2 * umax)) * (0.55 + 0.35 * w) * (cfg.tuck ? 0.4 : 1) * Math.min(1, cfg.swing + 0.3)
  if (cfg.trail) {
    // kollar arkaya uzanır, adımla hafifçe titrer
    const sn = Math.sin(Math.PI * 4 * ph)
    out.arms[0][0] = -62 + sn * 4
    out.arms[0][1] = -74 + sn * 4
    out.arms[1][0] = -56 - sn * 4
    out.arms[1][1] = -68 - sn * 4
  }
  if (cfg.tuck) {
    // uzak kol göğse toplanır (hafif nefesle oynar)
    const sn = Math.sin(Math.PI * 2 * ph)
    out.arms[0][0] = 16 + sn * 3
    out.arms[0][1] = 118 + sn * 4
  }
  // ikincil hareket: omuz, baş, atkı, saç ve sırt eşyası gövdeyi geriden izler
  const lagD = hipLift(ph - 0.045, hop, dm)
  const vel = (hipLift(ph - 0.03, hop, dm) - hipLift(ph - 0.06, hop, dm)) / 0.03
  out.lean = 1.2 + 0.5 * w + cfg.lean
  // omuz bir tık geriden çöker
  out.tilt = cyc(BT, BTL, 2 * ph - 0.08) + 0.07 * fast + cfg.tilt
  out.ground = true
  // kalça yüksekliği mutlak: yere oturtma kaymasını (groundBob) geri al
  out.bob = -d - groundBob(out)
  // gövde inince baş biraz geriden öne düşer, kalkınca dikilir
  out.head = -0.005 * (lagD - dm) - 0.012 + (cfg.tuck ? 0.05 : 0)
  // atkı ve saç ucu: gövde inerken kalkar, yükselirken düşer (gecikmeli)
  const lf = Math.max(-0.45, Math.min(0.45, -vel * 0.006))
  out.lift = lf
  out.hair = 0.4 + 0.42 * w + 0.12 * fast + 0.25 * lf
  // sırt eşyası kolların salınımını geriden izler
  out.sway = (cyc(AT, AU, ph - 0.12) / mix(30, 56)) * Math.min(1, sa + 0.3) + lf * 0.8
  setArmReach(out, 1)
  out.palm = 0
  out.gaze = 0
  out.blink = false
  out.mouth = undefined
  out.mood = undefined
  out.play = 0
  out.playT = 0
  return out
}

/** iki poz arasında doğrusal geçiş (eklem açıları, eğim, savrulma); u = 0 a, 1 b. Yeni nesne döner: kare içinde `lerpPoseInto` */
export function lerpPose(a: Pose, b: Pose, u: number): Pose {
  return lerpPoseInto(newPose(), a, b, u)
}

/** `lerpPose`, `out` tamponuna (ayırma yok); `out` a ya da b ile aynı nesne olabilir */
export function lerpPoseInto(out: Pose, a: Pose, b: Pose, u: number): Pose {
  const m = (x: number, y: number) => x + (y - x) * u
  const grd = u < 0.5 ? a.ground : b.ground
  // Yer ve hava farklı başlangıç noktaları kullanır. Kip değişirken kalçanın gerçek yüksekliğini
  // karıştır, yoksa geçişin ortasında taban hizası bir karede başa kadar sıçrama olarak yansır.
  const crosses = !!a.ground !== !!b.ground
  const bob = m((a.bob ?? 0) + (crosses && a.ground ? groundBob(a) : 0), (b.bob ?? 0) + (crosses && b.ground ? groundBob(b) : 0))
  const blink = !!a.blink
  const mouth = a.mouth
  const mood = a.mood
  // imza hareketi (keman, fotoğraf) yalnız ilk pozdan gelir, karışımla söner (iniş ve kayma onu bitirir)
  const play = (a.play ?? 0) * (1 - u)
  const playT = a.playT ?? 0
  const gz = m(a.gaze ?? 0, b.gaze ?? 0)
  const sw = a.sway === undefined || b.sway === undefined ? (u < 0.5 ? a.sway : b.sway) : m(a.sway, b.sway)
  // ayak açıları önce okunur: out a ya da b ile aynı nesne olabilir
  const fa0 = m(footOf(a, 0), footOf(b, 0))
  const fa1 = m(footOf(a, 1), footOf(b, 1))
  for (let i = 0; i < 2; i++) {
    out.legs[i][0] = m(a.legs[i][0], b.legs[i][0])
    out.legs[i][1] = m(a.legs[i][1], b.legs[i][1])
    out.arms[i][0] = m(a.arms[i][0], b.arms[i][0])
    out.arms[i][1] = m(a.arms[i][1], b.arms[i][1])
  }
  out.lean = m(a.lean ?? 0, b.lean ?? 0)
  out.tilt = m(a.tilt ?? 0, b.tilt ?? 0)
  out.hair = m(a.hair ?? 0, b.hair ?? 0)
  out.lift = m(a.lift ?? 0, b.lift ?? 0)
  out.head = m(a.head ?? 0, b.head ?? 0)
  out.gaze = gz
  out.twist = m(a.twist ?? 0, b.twist ?? 0)
  out.sway = sw
  out.ground = grd
  out.palm = m(a.palm ?? 0, b.palm ?? 0)
  setArmReach(out, m(armReach(a, 0), armReach(b, 0)), m(armReach(a, 1), armReach(b, 1)))
  const f = out.feet ?? (out.feet = [0, 0])
  f[0] = fa0
  f[1] = fa1
  out.bob = bob - (crosses && grd ? groundBob(out) : 0)
  out.blink = blink
  out.mouth = mouth
  out.mood = mood
  out.play = play
  out.playT = playT
  out.hands = u < 0.5 ? a.hands : b.hands
  return out
}

const smooth = (u: number) => u * u * (3 - 2 * u)

/**
 * Havada poz, dikey hıza göre sürekli: yükselişte gövde uzar, yakın diz toplanır, öndeki kol yukarı uzanır →
 * tepede (asılı an) dizler hafifçe açılır, kollar yana açılır → düşüşte kollar dengeye açılır, bacaklar inişe uzanır.
 * vy: px/sn (+ aşağı). t: saniye (düşerken kollar ağır ağır dengelenir).
 */
export function airPose(vy: number, t = 0): Pose {
  return airPoseInto(newPose(), vy, t)
}

/** `airPose`, `out` tamponuna (kare içinde: ayırma yok) */
export function airPoseInto(out: Pose, vy: number, t = 0, forward = 0, still = false): Pose {
  const rise = smooth(clamp01(-vy / 295))
  const fall = smooth(clamp01(vy / 285))
  const apex = 1 - rise - fall
  if (vy < 0) lerpPoseInto(out, POSES.apex, POSES.rise, rise)
  else lerpPoseInto(out, POSES.apex, POSES.fall, fall)

  // Dize ayak bileği, omza dirsek biraz geriden yetişir. Hızlı bir atlayışta
  // arkadaki ayak geriye uzanır, öndeki topuk daha ileride iniş arar.
  const run = clamp01(forward)
  const stretch = smooth(clamp01((-vy - 300) / 170))
  const arch = apex * (1 - run * 0.5)
  out.legs[0][0] -= run * (12 + 9 * apex)
  out.legs[0][1] += 16 * arch - stretch * 8
  out.legs[1][0] += 12 * arch + run * (5 + fall * 6)
  out.legs[1][1] += 11 * arch - 10 * fall * run - stretch * 20
  out.feet![0] += 14 * (run + stretch)
  out.feet![1] += 10 * rise - 13 * run * fall
  out.arms[0][1] += 22 * rise * apex + 9 * stretch
  out.arms[1][1] += 30 * rise * apex
  out.twist = (out.twist ?? 0) - 0.15 * run * rise
  out.palm = 0.16 + 0.57 * apex + 0.84 * fall
  out.sway = -1.5 * rise + 1.7 * fall + (still ? 0 : 0.35 * Math.sin(t * 6.5))
  if (!still && fall > 0) {
    const w = Math.sin(t * 4.6) * 6 * fall
    out.arms[0][0] -= w
    out.arms[0][1] -= w * 1.4
    out.arms[1][0] += w
    out.arms[1][1] += w * 1.4
    const k = Math.sin(t * 3.8 + 1) * 4 * fall
    out.legs[0][0] += k
    out.legs[1][0] -= k
    out.feet![0] -= k
    out.feet![1] += k
  }
  return out
}

/** Hızlanan kanat vuruşunda omuz yön değiştirir, dirsek ve el onu izler.
 * Termalde kollar daha az hareket eder. Çıkarken vuruş ve bacaklar birlikte söner. */
export function soarInto(out: Pose, phase: number, weight: number, power: number, forward: number, still = false): Pose {
  if (weight <= 0) return out
  lerpPoseInto(out, out, POSES.soar, weight)
  const glide = clamp01(forward) * weight
  const wave = (still ? 0 : 0.34 + 0.66 * power) * weight
  const shoulder = Math.sin(phase) * wave
  const elbow = Math.sin(phase - 0.77) * wave
  const tip = Math.sin(phase - 1.32) * wave
  const pressure = Math.max(0, -Math.cos(phase)) * wave
  out.arms[0][0] -= 27 * shoulder - 7 * glide
  out.arms[0][1] -= 39 * elbow + 6 * glide
  out.arms[1][0] += 23 * shoulder + 9 * glide
  out.arms[1][1] += 35 * elbow + 15 * glide
  out.twist = (out.twist ?? 0) + 0.32 * glide + 0.17 * elbow
  out.tilt = (out.tilt ?? 0) + 0.052 * tip
  out.head = (out.head ?? 0) - 0.22 * glide + 0.048 * elbow
  out.bob = (out.bob ?? 0) - 2.6 * pressure
  out.lift = (out.lift ?? 0) + (0.73 - 0.52 * power) * weight + 0.22 * tip
  out.sway = (out.sway ?? 0) * (1 - weight) + 1.6 * tip - glide
  const kick = Math.sin(phase * 2 + 0.6) * 7 * wave
  out.legs[0][0] += -18 * glide + kick
  out.legs[0][1] += 8 * glide + kick * 0.6
  out.legs[1][0] += -3 * glide - kick
  out.legs[1][1] += 16 * glide - kick * 0.6
  out.feet![0] += 22 * glide - kick
  out.feet![1] += 15 * glide + kick
  return out
}

/** Kanatlı kuralı, kanat halkası ve uçuş tüyündeki ilk güçlü vuruş. */
export function wingBeatInto(out: Pose, tmp: Pose, phase: number, still = false): Pose {
  if (phase <= 0 || phase >= 1) return out
  const draw = smooth(clamp01(phase / 0.19))
  const push = smooth(clamp01((phase - 0.19) / 0.37))
  const release = smooth(clamp01((phase - 0.56) / 0.44))
  lerpPoseInto(tmp, POSES.spread, POSES.beat, push)
  const lag = push - smooth(clamp01((phase - 0.28) / 0.37))
  tmp.arms[0][1] -= 42 * lag
  tmp.arms[1][1] += 42 * lag
  return lerpPoseInto(out, out, tmp, draw * (1 - release) * (still ? 0.46 : 1))
}

/** Fırlamada omuz ve kalça önce açılır, bilekler sonradan uzanır.
 * Çıkışta gerideki diz çözülmeye başlar. Anahtar pozlar değişmeden kalır. */
export function dashPoseInto(out: Pose, target: Pose, phase: number, gather: number, still = false): Pose {
  const hold = still ? 0 : gather
  lerpPoseInto(out, target, POSES.gather, hold * 0.85)
  const lag = hold * (1 - hold) * 0.74
  for (let i = 0; i < 2; i++) {
    out.arms[i][1] += (POSES.gather.arms[i][1] - target.arms[i][1]) * lag
    out.legs[i][1] += (POSES.gather.legs[i][1] - target.legs[i][1]) * lag
  }
  const settle = still ? 0 : smooth(clamp01((phase - 0.58) / 0.42))
  out.legs[0][1] += 11 * settle
  out.legs[1][1] += 6 * settle
  out.head = (out.head ?? 0) - 0.06 * settle
  out.sway = -1.5 * (1 - hold) + settle * 1.4
  out.gaze = 0.9 - 0.5 * hold
  return out
}

export const POSES: Record<string, Pose> = {
  idle: { legs: [[-5, 4], [10, 26]], arms: [[-14, -4], [12, 30]], ground: true, tilt: -0.05, head: 0.05 },
  jump: { legs: [[-16, 14], [52, 96]], arms: [[-50, -30], [115, 140]], hair: 0.7, lift: -0.5, tilt: 0.04 },
  /**
   * kalkış (yerden kopan ilk an): arka bacak itişten dümdüz, parmak ucu sivri; ön diz kalkar. Kollar bacağın tersine
   * (koşudaki gibi): kalkan yakın dizin karşısında uzak kol öne-yukarı atılır, yakın kol geride kalır; yüz açıkta
   */
  launch: { legs: [[-14, 4], [40, 58]], arms: [[132, 156], [-46, -20]], hair: 0.55, lift: -0.9, tilt: 0.06, feet: [52, 30], bob: -4, head: -0.12, twist: -0.55, gaze: 0.55 },
  /** yükseliş: gövde uzun, yakın diz göğse, uzak kol başın ardından göğe uzanır, yakın kol geride; arka bacak itişten düz kalır */
  rise: { legs: [[-20, 12], [64, 102]], arms: [[140, 166], [-40, -12]], hair: 0.75, lift: -0.7, tilt: 0.03, feet: [40, 26], head: -0.11, twist: -0.7, gaze: 0.6 },
  /** tepe: asılı an; dizler toplanır (yakın diz yüksekte), gövde hafif öne kıvrılır, yakın kol önde dirsekten bükük, uzak kol geride */
  apex: { legs: [[20, 72], [60, 106]], arms: [[-38, 24], [50, 102]], hair: 0.55, lift: 0.2, bob: -2, tilt: 0.07, feet: [24, 18], head: 0.03, twist: 0.44, gaze: 0.65 },
  /**
   * düşüş: uzak kol yukarı-geriye kalkar, yakın kol önde dirsekten bükük dengede (yüzün ve sırttaki saçın önünden geçmez:
   * telefonda saç üstünde şerit gibi duruyordu), bacaklar açılıp inişe uzanır
   */
  fall: { legs: [[-4, 34], [28, 52]], arms: [[-150, -116], [62, 112]], hair: 0.95, lift: 1, tilt: -0.04, feet: [16, 8], head: 0.14, twist: 0.62, gaze: 0.35 },
  /** Kanatlar geriye açılır, ayak uçları geride kalır. */
  spread: { legs: [[-19, 12], [33, 62]], arms: [[-138, -154], [116, 143]], hair: 0.8, lift: 0.15, tilt: -0.06, feet: [44, 28], head: -0.12, palm: 1 },
  /** kanat zıplamasının vuruşu: kollar kanat gibi aşağı-yana iner, dizler toplanır, gövde öne kıvrılır (render.ts önce kolları kaldırır) */
  beat: { legs: [[30, 84], [58, 104]], arms: [[-44, -22], [34, 14]], hair: 0.8, lift: -0.8, tilt: 0.18, feet: [30, 20], palm: 0.82, twist: 0.36, head: -0.11, bob: -2 },
  /** inişe az kala: yakın bacak öne uzanır (topuk hazır), kollar öne-yana dengeye açılır, gövde hafif geride */
  preland: { legs: [[-6, 20], [26, 12]], arms: [[-72, -38], [70, 36]], hair: 0.85, lift: 1, tilt: -0.06, feet: [10, -8], head: 0.17, twist: 0.4, gaze: 0.15 },
  /** iniş: dizler bükük, kollar dengeye açılır (squash render.ts'te) */
  land: { legs: [[26, 78], [47, 77]], arms: [[-36, -8], [52, 86]], ground: true, hair: 0.5, lift: 0.55, tilt: 0.16, feet: [0, 0], head: 0.1, twist: 0.24, sway: 1.2 },
  /**
   * duvar kayması: yüz duvara dönük; uzak el başın üstünde duvarda, yakın el göğüs hizasında duvara yaslanır,
   * yakın dizin tabanı duvara basar (sürtünür), uzak bacak sarkar; gövde duvardan hafifçe geri yaslanır
   */
  wall: { legs: [[-4, 18], [58, 66]], arms: [[150, 172], [52, 104]], lean: 1.2, lift: 0.75, hair: 0.25, tilt: -0.05, head: -0.06, feet: [30, -62] },
  /** duvardan sekme (yeni yöne bakar): duvar taraftaki bacak itişten dümdüz, ön diz kalkar, yakın kol öne-yukarı atılır */
  kick: { legs: [[-44, 6], [56, 92]], arms: [[-62, -34], [138, 158]], lean: 0.6, tilt: 0.12, hair: 0.95, lift: -0.8, feet: [56, 22] },
  /** ardışık sekmenin öbür adımı: kollar yer değiştirir (uzak kol öne-yukarı, yakın kol geriye), diz biraz daha yüksek */
  kick2: { legs: [[-38, 10], [66, 104]], arms: [[150, 170], [-50, -18]], lean: 0.6, tilt: 0.1, hair: 0.95, lift: -0.8, feet: [52, 26] },
  /** duruşa geçişte kısa kayma (yüz gidiş yönünde): gövde geriye yaslanır, yakın bacak önde düz, topuk frenler; kollar önde dengede */
  skid: { legs: [[-16, 44], [36, 5]], arms: [[34, 78], [-30, 14]], lean: -1.4, tilt: -0.17, ground: true, hair: 0.1, lift: 0.45, head: 0.04, feet: [8, -22] },
  /** fren: eski yöne bakar, geriye yaslanır; yakın bacak önde dümdüz kayar (topukta), kollar savrulur */
  brake: { legs: [[-24, 52], [40, 4]], arms: [[150, 128], [96, 112]], lean: -2.2, tilt: -0.3, ground: true, hair: 0.05, lift: 0.5, feet: [10, -24] },
  /** dash'in kalkışı (çok kısa hazırlık): gövde yay gibi toplanır, dirsekler geride, dizler karında; sonra yöne fırlar */
  gather: { legs: [[40, 92], [66, 112]], arms: [[-56, 30], [-44, 46]], tilt: 0.26, hair: 0.5, lift: 0.3, head: 0.06, feet: [30, 26] },
  /**
   * yatay dash: hamle; yakın kol çenenin altından yöne uzanır (yumruk önde), uzak kol gövde boyunca geride akar, uzak bacak
   * dümdüz geride, yakın diz bükük (render.ts gövdeyi yöne yatırır ve yön boyunca gerer)
   */
  dash: { legs: [[-56, 4], [6, 74]], arms: [[-42, -54], [131, 141]], lean: -2.5, tilt: 0.4, hair: 1.3, head: -0.04, reach: [1, 1.12], feet: [58, 46] },
  /** çapraz yukarı dash: uzak kol başın ardından yöne uzanır (yüz açık), yakın kol geride akar, yakın diz kalkık, arka bacak itişten düz */
  dashUp: { legs: [[-24, 4], [40, 86]], arms: [[132, 168], [-40, -56]], lean: -1, tilt: 0.06, twist: -0.65, head: -0.28, hair: 1.25, lift: -0.8, reach: [1.28, 1], feet: [56, 40] },
  /**
   * yukarı dash: roket; uzak kol başın ardından dümdüz göğe uzanır (yumruk saçın üstünde: hamlenin yönü tek bakışta okunur; eskiden
   * kol 38° öne açılıydı, çapraz dash gibi duruyordu), baş yukarı bakar, yakın kol gövde boyunca geride, bacaklar toplu, parmak uçları sivri (kalem gibi ince siluet)
   */
  rocket: { legs: [[-12, 4], [16, 40]], arms: [[129, 174], [-16, -28]], twist: -0.65, hair: 1.2, lift: -1, tilt: -0.02, head: -0.1, reach: [1.36, 1], feet: [56, 46] },
  /** çapraz aşağı dash: uçan tekme; yakın bacak öne dümdüz (topuk önde), uzak diz karına toplu, uzak kol geride, yakın kol göğüste bükük (yüz açık) */
  dashDown: { legs: [[42, 111], [27, 5]], arms: [[-112, -132], [-34, 58]], tilt: -0.06, twist: -0.58, head: 0.35, hair: 0.6, lift: 1, feet: [12, -14] },
  /** aşağı dash: ayakla iner; yakın bacak dümdüz aşağı, uzak diz bükük, uzak kol yukarıda kalır, yakın kol geride savrulur */
  stomp: { legs: [[28, 74], [4, 3]], arms: [[140, 164], [-66, -92]], reach: [1.25, 1], hair: 0.1, lift: 1, tilt: 0.03, feet: [6, -6] },
  wave: { legs: [[-5, 4], [10, 26]], arms: [[-14, -4], [105, 140]], ground: true, tilt: -0.05, head: 0.05 },
  /** suda yükselirken (kulaç atmadan): kollar aşağı iter, bacaklar birlikte vurur */
  swimUp: { arms: [[-38, -16], [34, 14]], legs: [[-12, 18], [14, 22]], hair: 0.5, lift: -0.7, tilt: 0.06 },
  /** sıcak havada süzülme (yükselen hava): kollar kanat gibi yana açık, dirsekler hafif bükük; bacaklar gevşek sarkar, saç ve atkı yukarı akar */
  soar: { legs: [[-8, 16], [10, 30]], arms: [[-104, -84], [104, 84]], hair: 1.1, lift: -0.6, tilt: 0.02, head: -0.08, feet: [26, 20], palm: 1, gaze: 0.65 },
}

/**
 * Serbest stil kulaç (f: 0..1, bir tam döngü; 5 Aralık 2026 ikinci geçiş: eski kurbağalamada çekişte yakın kol aşağı
 * sarkıyor, gövde tahta gibi duruyordu). Kollar sırayla döner: el öne uzanır, gövdenin altından (karın yanı) kalçaya
 * kadar yay çizerek çeker, sırtın üstünden dirsek önde geri gelir; öbür kol yarım döngü geriden izler. El yolu omuz
 * çevresinde bir elipstir, kol iki kemikli ters kinematikle oturur (dirsek hep aynı yanda: döngü boyunca sıçrama yok).
 * Bacaklar sürekli çırpar (kulaç başına üç vuruş), omuzlar uzanan kola döner (`twist`), gövde ve baş her kulaçta
 * dalgalanır; yakın kol geri gelirken baş nefese kalkar. Açılar gövde ekseninde: render.ts gövdeyi yüzüş yönüne yatırır.
 */
const SWIM_PULL = 0.58
function swimArm(arm: [number, number], f: number, fwd: number): number {
  // çekiş (suyun içinde) döngünün %58'i, geri geliş (sırtın üstünden) daha hızlı
  const th = f < SWIM_PULL ? (f / SWIM_PULL) * Math.PI : Math.PI * (1 + (f - SWIM_PULL) / (1 - SWIM_PULL))
  const co = Math.cos(th)
  const si = Math.sin(th)
  // öne uzanınca kol hafifçe esner (süzülme), kalçada normal boyda
  const r = 1 + 0.2 * Math.max(0, co) * Math.max(0, co)
  const l1 = UPPER * r
  const l2 = FORE * r
  // el yolu: ileri-geri uzun, çekişte derin (karın yanı, +x), geri gelişte sırtın üstünde sığ
  // öne uzanan el omzun hizasında değil biraz karın yanında durur (`fwd`): yakın kol çenenin altından uzanır, yüz açık kalır
  const hx = (si > 0 ? 26 : 17) * si + fwd * Math.max(0, co) * Math.max(0, co)
  const hy = -(l1 + l2) * 0.985 * co
  const d = Math.max(4, Math.hypot(hx, hy))
  const a1 = Math.atan2(hx, hy) - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
  const a2 = Math.atan2(hx - Math.sin(a1) * l1, hy - Math.cos(a1) * l1)
  // açılar (-180, 180] aralığında: başka pozla karışırken kol en çok yarım tur döner
  const d1 = (a1 * 180) / Math.PI
  arm[0] = d1 <= -180 ? d1 + 360 : d1
  arm[1] = (a2 * 180) / Math.PI
  return r
}

export function swimStroke(f: number): Pose {
  return swimStrokeInto(newPose(), f)
}

/** `swimStroke`, `out` tamponuna (kare içinde: ayırma yok) */
export function swimStrokeInto(out: Pose, f: number): Pose {
  f -= Math.floor(f)
  const w = f * TAU
  const rn = swimArm(out.arms[1], f, 13)
  const rf = swimArm(out.arms[0], (f + 0.5) % 1, -3)
  setArmReach(out, rf, rn)
  out.palm = 1
  // çırpış: kalçadan, sürekli; aşağı vuran bacağın dizi hafifçe bükülür, ayak burnu sivri
  const k = Math.sin(w * 3)
  out.legs[0][0] = -5 + 15 * k
  out.legs[0][1] = 7 + 13 * Math.max(0, -Math.sin(w * 3 - 0.9))
  out.legs[1][0] = -3 - 15 * k
  out.legs[1][1] = 7 + 13 * Math.max(0, Math.sin(w * 3 - 0.9))
  const feet = out.feet ?? (out.feet = [0, 0])
  feet[0] = 52 - 10 * k
  feet[1] = 52 + 10 * k
  // omuzlar uzanan kola döner (yakın kol öndeyken yakın omuz önde)
  out.twist = 0.85 * Math.cos(w)
  // gövde her kol çekişinde bir kez dalgalanır; baş yakın kol sırtın üstündeyken nefese kalkar
  out.tilt = 0.03 + 0.045 * Math.sin(w * 2 - 0.6)
  const breathe = Math.max(0, Math.sin((f - SWIM_PULL) / (1 - SWIM_PULL) * Math.PI))
  out.head = -0.2 - 0.035 * Math.sin(w * 2 - 1.5) - (f > SWIM_PULL ? 0.1 * breathe : 0)
  out.hair = 1.1 + 0.12 * Math.sin(w * 2 - 1)
  out.lift = 0.15 + 0.12 * Math.sin(w * 2 - 2)
  out.lean = 0
  out.bob = 0
  out.ground = false
  out.gaze = 0
  out.sway = undefined
  out.blink = false
  out.mouth = undefined
  out.mood = undefined
  out.play = 0
  return out
}

/**
 * Suda durma (f: evre, radyan; surf 0 su altında .. 1 yüzeyde). Su altında dik: kollar önde yatay kürek çeker,
 * bacaklar sırayla çırpar. Yüzeyde sakin: kollar önde, su üstünde ağır ağır kürek çeker, bacaklar yavaş ve küçük
 * çırpar, baş hafif kalkık (yüzeyde bekleme ayrı ve dingin okunur).
 */
export function swimTreadInto(out: Pose, f: number, surf: number): Pose {
  const k = Math.sin(f)
  const k2 = Math.sin(f + 1.4)
  const m = (a: number, b: number) => a + (b - a) * surf
  out.arms[0][0] = m(64 + k * 16, 44 + k * 9)
  out.arms[0][1] = m(92 + k * 26, 78 + k2 * 12)
  out.arms[1][0] = m(-58 - k * 16, 66 - k * 9)
  out.arms[1][1] = m(-86 - k * 26, 98 - k2 * 12)
  out.legs[0][0] = m(22 + k * 20, 10 + k * 9)
  out.legs[0][1] = m(62 + k2 * 22, 30 + k2 * 10)
  out.legs[1][0] = m(6 - k * 20, 8 - k * 9)
  out.legs[1][1] = m(56 - k2 * 22, 34 - k2 * 10)
  const feet = out.feet ?? (out.feet = [0, 0])
  feet[0] = m(18, 34)
  feet[1] = m(18, 34)
  setArmReach(out, 1)
  out.palm = 0.8
  out.twist = 0
  out.tilt = m(0.05, -0.03 + 0.02 * k2)
  out.head = m(0, -0.08 + 0.02 * k)
  out.hair = m(0.55, 0.3)
  out.lift = m(0.35, 0.25 + 0.1 * k)
  out.lean = 0
  out.bob = 0
  out.ground = false
  out.gaze = 0
  out.sway = undefined
  out.blink = false
  out.mouth = undefined
  out.mood = undefined
  out.play = 0
  return out
}

/** bel hizasına göre bir noktayı (imza ve gösteri eşyası) çizim birimine çevirir: gövdenin eğimi ve basılması sayılır */
function torsoPt(pose: Pose, px: number, py: number, out: [number, number]) {
  const lean = pose.lean ?? 0
  const hipY = HIP_Y + (pose.bob ?? 0) + (pose.ground ? groundBob(pose) : 0)
  const x = lean * 0.3 + px
  const y = 1 + py
  const tl = pose.tilt ?? 0
  out[0] = lean + x * Math.cos(tl) - y * Math.sin(tl)
  out[1] = hipY + x * Math.sin(tl) + y * Math.cos(tl)
  return out
}
const propBuf: [number, number] = [0, 0]
const RIBBON = ['#e2574c', '#f0c23a', '#5fb27a', '#3f8fd2']

/**
 * Kapak gösterisinin eşyası ve izi (heroMoves `trickInto`): `back` katı karakterden önce (pusula gülü, boya yayı), `front`
 * katı sonra (harita, telefon ve flaş, künefe tavası, fırça). (x, y) drawHero'ya verilen ayak tabanı, `size` boy.
 */
export function drawTrickProp(c: CanvasRenderingContext2D, k: Trick, pose: Pose, x: number, y: number, size: number, layer: 'back' | 'front') {
  if (!k.fx || k.w <= 0.01) return
  const wasSoft = soft
  soft = painted
  c.save()
  c.translate(x, y)
  c.scale(size / 100, size / 100)
  const tl = pose.tilt ?? 0
  if (k.fx === 'map' && layer === 'back') {
    // pusula gülü yerde (basık), iğne üç tur dönüp ileriyi gösterir
    c.globalAlpha = k.w * 0.9
    c.save()
    c.scale(1, 0.3)
    c.beginPath()
    c.arc(0, 0, 24, 0, TAU)
    c.strokeStyle = 'rgba(255,236,190,0.8)'
    c.lineWidth = 1.6
    c.stroke()
    c.fillStyle = 'rgba(255,236,190,0.22)'
    c.fill()
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      const r = i % 2 ? 11 : 20
      c.beginPath()
      c.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      c.lineTo(Math.cos(a + 0.5) * 4, Math.sin(a + 0.5) * 4)
      c.lineTo(Math.cos(a - 0.5) * 4, Math.sin(a - 0.5) * 4)
      c.closePath()
      c.fillStyle = i % 2 ? 'rgba(232,200,138,0.7)' : 'rgba(255,240,206,0.85)'
      c.fill()
    }
    const nd = (1 - k.pk) * Math.PI * 6
    c.rotate(nd)
    stroke(c, [-15, 0, 17, 0], 2.2, '#ce4245')
    stroke(c, [-15, 0, 0, 0], 2.2, '#e8e2d6', false)
    c.restore()
  } else if (k.fx === 'map') {
    const [mx, my] = torsoPt(pose, k.px, k.py, propBuf)
    c.translate(mx, my)
    c.rotate(k.pa + tl)
    c.scale(0.25 + 0.75 * k.pk, 1)
    c.globalAlpha = smooth(clamp01(k.w * 2 - 0.6))
    blob(c, () => {
      c.moveTo(-11, -7)
      c.lineTo(-3.6, -8.4)
      c.lineTo(3.6, -7)
      c.lineTo(11, -8.4)
      c.lineTo(11, 7)
      c.lineTo(3.6, 8.4)
      c.lineTo(-3.6, 7)
      c.lineTo(-11, 8.4)
    }, '#ffe8ae', { color: '#e0b874', dx: -1, dy: -1 })
    c.fillStyle = '#75c9c4'
    c.beginPath()
    c.moveTo(-11, -7)
    c.lineTo(-3.6, -8.4)
    c.bezierCurveTo(-6, -3, 0, -2, -5, 1)
    c.quadraticCurveTo(-9, 2, -11, 6)
    c.fill()
    c.fillStyle = 'rgba(130,67,52,0.2)'
    c.fillRect(-3.6, -7.6, 7.2, 15.2)
    c.setLineDash(SEAM_DASH)
    fine(c, -7, 4, -1, -2, 3, 2, 1.1, '#995338')
    fine(c, 3, 2, 6, 5, 7.6, -3, 1.1, '#995338')
    c.setLineDash(NO_DASH)
    if (k.pk > 0.85) blob(c, () => c.arc(7.6, -3.6, 1.8 + 0.8 * Math.sin(Math.PI * (k.pk - 0.85) / 0.15), 0, TAU), '#ce4245')
  } else if (k.fx === 'selfie' && layer === 'front') {
    const [mx, my] = torsoPt(pose, k.px, k.py, propBuf)
    c.translate(mx, my)
    c.rotate(k.pa + tl)
    c.globalAlpha = smooth(clamp01(k.w * 2 - 0.6))
    blob(c, () => c.roundRect(-2.8, -5.4, 5.6, 10.8, 1.4), '#393959', { color: '#22223a', dx: -0.8, dy: -0.8 })
    c.fillStyle = '#c8cad8'
    c.beginPath()
    c.arc(-0.6, -3.4, 1, 0, TAU)
    c.fill()
    if (k.pk > 0) {
      // flaş: yumuşak ışık halesi ve dört ışın
      c.fillStyle = `rgba(255,255,245,${(0.45 * k.pk).toFixed(3)})`
      c.beginPath()
      c.arc(-0.6, -3.4, 8 + 6 * (1 - k.pk), 0, TAU)
      c.fill()
      c.fillStyle = `rgba(255,255,255,${(0.95 * k.pk).toFixed(3)})`
      c.beginPath()
      c.arc(-0.6, -3.4, 3.6, 0, TAU)
      c.fill()
      c.strokeStyle = `rgba(255,250,230,${(0.85 * k.pk).toFixed(3)})`
      c.lineWidth = 1.4
      c.lineCap = 'round'
      c.beginPath()
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + 0.4
        c.moveTo(-0.6 + Math.cos(a) * 4, -3.4 + Math.sin(a) * 4)
        c.lineTo(-0.6 + Math.cos(a) * (10 + 5 * (1 - k.pk)), -3.4 + Math.sin(a) * (10 + 5 * (1 - k.pk)))
      }
      c.stroke()
    }
  } else if (k.fx === 'pan' && layer === 'front') {
    const [mx, my] = torsoPt(pose, k.px, k.py, propBuf)
    c.translate(mx, my)
    c.rotate(tl)
    c.scale(1.3, 1.3)
    c.globalAlpha = smooth(clamp01(k.w * 2 - 0.6))
    // künefe: tavadan kalkar, havada yandan bakınca bir tur döner (gözleme gibi), tavaya oturur
    c.save()
    c.translate(0.4, -2.6 - k.pk / 1.3)
    c.rotate(k.pa)
    blob(c, () => c.roundRect(-4.4, -1.3, 8.8, 2.6, 1.2), '#c4661e', { color: '#94481a', dx: 0, dy: 0.8 })
    stroke(c, [-3.8, -1.2, 3.8, -1.2], 0.9, '#ef9a32', false)
    c.fillStyle = '#8ab84a'
    c.beginPath()
    for (const a of [-2.4, 0, 2.2]) {
      c.moveTo(a + 0.5, -1.7)
      c.arc(a, -1.7, 0.5, 0, TAU)
    }
    c.fill()
    c.restore()
    // tava (yandan): sığ bakır tas, kısa iki kulp
    blob(c, () => {
      c.moveTo(-6.4, -1.6)
      c.lineTo(6.4, -1.6)
      c.quadraticCurveTo(6, 2, 3.6, 2.2)
      c.lineTo(-3.6, 2.2)
      c.quadraticCurveTo(-6, 2, -6.4, -1.6)
    }, COPPER, { color: COPPER_S, dx: -1, dy: -0.8 })
    stroke(c, [-6.4, -1.6, 6.4, -1.6], 0.9, COPPER_L, false)
    stroke(c, [-6.6, -0.8, -8.6, -0.4], 1.2, '#3a3034')
    fine(c, -4.6, -0.6, -2, 0.6, 1.4, 0.4, 0.8, COPPER_L)
  } else if (k.fx === 'swirl') {
    const [sx, sy] = torsoPt(pose, 5.6, -22, propBuf)
    const a1 = Math.PI / 2 - (k.pa * Math.PI) / 180 + tl
    if (layer === 'back') {
      // boya yayı: fırçanın ucunun geçtiği yol, dört renk yan yana; uçtan geriye incelir
      const a0 = Math.PI / 2 - (SWIRL_FROM * Math.PI) / 180 + tl
      c.globalAlpha = k.pk * 0.9
      c.lineCap = 'round'
      for (let i = 0; i < RIBBON.length; i++) {
        c.strokeStyle = RIBBON[i]
        c.lineWidth = 2.2
        c.beginPath()
        c.arc(sx, sy, 30.5 + i * 2, a1, a0)
        c.stroke()
      }
    } else {
      // fırça elde, kolun doğrultusunda; ucu boyalı
      const dx = Math.cos(a1)
      const dy = Math.sin(a1)
      const hx = sx + dx * 31
      const hy = sy + dy * 31
      stroke(c, [hx - dx * 4, hy - dy * 4, hx + dx * 6, hy + dy * 6], 1.2, '#c89a5e')
      stroke(c, [hx + dx * 6, hy + dy * 6, hx + dx * 7.6, hy + dy * 7.6], 1.4, '#b8bcc4', false)
      blob(c, () => c.ellipse(hx + dx * 9, hy + dy * 9, 1.8, 1, a1, 0, TAU), RIBBON[0])
    }
  }
  c.restore()
  soft = wasSoft
}
/** kapak gösterisinde Lale'nin dümdüz fırça kolunun başladığı açı (derece, 0 aşağı, + ileri; heroMoves savurur) */
export const SWIRL_FROM = -30

