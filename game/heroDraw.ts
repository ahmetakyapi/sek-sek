/**
 * Elle çizilmiş görünümlü oyuncu karakterleri: vektör eğrilerle, ekran çözünürlüğünde.
 * Mürekkep dış hat + düz renk + tek kademe gölge (ışık sol üstten). Kafa, yüz ve gövde aynı
 * yan profilden çizilir; kol ve bacaklar eklem açılarıyla (dikeyden derece, + ileri) döner.
 * Birim: karakter boyu ~100 birim, ayak tabanı orta noktası (0, 0), y yukarı eksi.
 */
import type { CharacterId } from './characters'
import { folkSkin } from './folk'
import type { Npc, StockLook } from './types'
import type { Trick } from './heroMoves'
import type { TurnChain } from './turnChain'
import { HEAD_SHAPE, SCARF_SHAPE, TORSO_SHAPE, newYawCtx, spineShift } from './yawWarp'
import { dropOf, HEEL, PELVIS_X, SOLE, TOE } from './bones'
import { COVERS_HEAD, NO_KIT, ON_HEAD, type AccessoryId, type Kit } from './accessories'
import { drawFaceItem, drawHeadItem, drawHeroBack, drawHeroBackFront, heroHead, heroHeadFront, within, yarnPom } from './accessoryDraw'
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
  /** omurganın eğrisi (belde ileri +, birim) ve bel altındaki kumaşın savrulması (ileri +): render.ts heroAnim */
  bend?: number
  hem?: number
  /** yerdeyse taban zemine oturtulur */
  ground?: boolean
  bob?: number
  /** saçın geriye savrulması (0 sarkık .. 1,3 dümdüz geride) */
  hair?: number
  /** üst gövdenin kalçadan öne eğilmesi (radyan, + ileri); bacaklar eğilmez */
  tilt?: number
  /** atkı ucunun ve saç uçlarının dikey savrulması (-1 aşağı çekilir: yükseliş · 1 yukarı kalkar: düşüş) */
  lift?: number
  /** turns the flying end of the scarf about the neck (radians, in the body's own frame): a swimmer's scarf streams behind */
  trail?: number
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
  /** önden oynanan hareket (dances.ts): gövde bize döndükçe eklemler buradan gelir */
  front?: FrontPose
}

/** ekran düzleminde poz. [0] izleyenin sağındaki uzuv, [1] solundaki. Kol ve bacak: [boğum x, y, uç x, y], kökünden uzaklık */
export interface FrontPose {
  /** 0..1 ağırlık (yaw ile çarpılır) */
  w: number
  hipX: number
  /** kalçanın yer seviyesindeki duruşa göre inmesi (+ aşağı) */
  hipY: number
  /** göğsün ve başın yatması (radyan, + sağa; baş ekrana göre) */
  roll: number
  head: number
  /** omurganın yana kavsi (birim, + sağa: belde en çok, omuzda ve kalçada sıfır) ve etek ucunun geride kalması */
  bend: number
  hem: number
  /** göğsün kendi çevresinde dönmesi (-1..1, + soldaki omuz öne) ve başın bakışı (-1 sola .. 1 sağa) */
  twist: number
  look: number
  /** leğen kemiğinin yana eğimi (radyan, + sağ kalça yukarıda): yükü taşıyan kalça kalkar, boştaki düşer */
  pelvis: number
  /** topuğun kalkması (derece, burun yerde): yükten kurtulan ve yere değmek üzere olan ayak */
  heel: [number, number]
  /** omuz silkme (birim, + yukarı) */
  shrug: [number, number]
  /** karşıya uzanan kolda omzun gövdeye toplanması (birim) */
  inset: [number, number]
  arms: [Bones, Bones]
  legs: [Bones, Bones]
  /** kol gövdenin ardından geçer */
  under: [boolean, boolean]
  /** işaret parmağının uzaması (0..1) */
  point: [number, number]
}
type Bones = [number, number, number, number]

export const INK = '#22161f'
/** dış hat kalınlığı (çizim biriminde): boss’lar dünya pikseliyle çizildiği için inceltir */
let inkW = 3.2
export function setInkWidth(w: number) {
  inkW = w
}
/** geçerli dış hat kalınlığı: ölçeklenen alt çizimler (accessoryDraw sırt eşyaları portrede) kalınlığı korusun diye */
export const getInkWidth = () => inkW

export interface Skin {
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
  /** bıyığın biçimi: pala (dolgun, uçları aşağı), ince (kısa, düzgün), burma (uçları yukarı kıvrık); boşsa sade fırça */
  tache?: 'pala' | 'ince' | 'burma'
  /** yüzün alt yarısı: + geniş ve dolgun, - ince ve uzun çene */
  jaw?: number
  /** burun biçimi (`NOSES`); boşsa düz */
  nose?: 'duz' | 'kalkik' | 'kemerli' | 'yuvarlak'
  /** kaş: [kalınlık çarpanı, kavis (+ düz, - kemerli)] */
  browK?: readonly [number, number]
  /** yaşlı yüz: göz kenarı ve gülüş çizgisi, inik kapak (yalnız büyük boyda) */
  aged?: boolean
  /** kişisel izler (yalnız büyük boyda): çil, ben (yeri [yan x, ön x, y]), yanakta boya lekesi */
  freckles?: boolean
  mole?: readonly [number, number, number]
  stain?: string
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
  /** şehir insanının kendi eşyası (`folk.ts`: şapka, gözlük) */
  kit?: Kit
  /** göğüste gümüş düğme dizisi (Ayaz) */
  silver?: boolean
  /** giyside boya lekeleri (Lale) */
  splat?: boolean
  /** palto eteği: belden uyluğun ortasına iner, önde kruvaze düğmeler (Lina) */
  coatTail?: boolean
}

export const LOOKS: Record<CharacterId | StockLook, Skin> = {
  uktun: {
    nose: 'kalkik',
    skin: '#fbd3b4', skinS: '#e8a98a', blush: 'rgba(240,120,110,0.45)',
    hair: '#512f27', hairS: '#281b22', hairL: '#a8633e', iris: '#7a4a26',
    coat: '#31787a', coatS: '#204351', coatL: '#80b1a1', shirt: '#fbf3e2',
    scarf: '#e54232', scarfS: '#942229', pants: '#43466a', pantsS: '#2b2c4b',
    boot: '#7a4630', bootS: '#4c2a1c', brow: '#46251f', fringe: true, fem: true, back: 'long', quilt: true, role: 'tube',
    freckles: true,
  },
  memo: {
    nose: 'kemerli',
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
    nose: 'duz',
    skin: '#f9d9c0', skinS: '#e2ad92', blush: 'rgba(238,118,112,0.42)',
    hair: '#7a4128', hairS: '#4e2618', hairL: '#a8643e', iris: '#4f6e8e',
    coat: '#8e2c3e', coatS: '#64202e', coatL: '#b84e5e', shirt: '#f4ead8',
    scarf: '#efe2c2', scarfS: '#c4ad84', pants: '#3c3448', pantsS: '#28222f',
    boot: '#4a2c22', bootS: '#2c1a14', brow: '#5a2e1e', fem: true, front: 'side', back: 'bun', coatTail: true, role: 'violin',
    mole: [8.4, -7.2, 10.6],
  },
  teo: {
    nose: 'yuvarlak',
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
    nose: 'kalkik',
    skin: '#f8d6bf', skinS: '#dea98e', blush: 'rgba(240,116,112,0.42)',
    hair: '#1f1a1f', hairS: '#0f0c10', hairL: '#4a424c', iris: '#5a3a24',
    coat: '#3f7fb8', coatS: '#2c5a88', coatL: '#6aa4d6', shirt: '#f6f0e4',
    scarf: '#f0b43a', scarfS: '#c08424', pants: '#35577e', pantsS: '#243c58',
    boot: '#c8463a', bootS: '#8e2e26', brow: '#1a1418',
    fem: true, front: 'side', back: 'bob', role: 'paint', splat: true, own: 'lale',
    mole: [10.6, -3.4, 13], stain: '#35b8c8',
  },
  // ── düzenleyici haritalarının insanları: aynı çizgi, sekiz hazır kılık (oyunun şehirlerindekiler `folk.ts` koduyla çizilir)
  amca: {
    nose: 'kemerli',
    skin: '#eab892', skinS: '#c88e6a', blush: 'rgba(210,110,90,0.3)',
    hair: '#8a8690', hairS: '#5e5a66', hairL: '#b4b0b8', iris: '#4a3424',
    coat: '#5a4a72', coatS: '#3e3252', coatL: '#7c6a96', shirt: '#f2ece0',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#4a4452', pantsS: '#322e3a',
    boot: '#3a2a26', bootS: '#241a18', brow: '#9a959e',
    mustache: '#8a8690', hat: 'kasket', hatC: '#6a6672', hatS: '#484450', bare: true,
    aged: true, jaw: 0.5, browK: [1.35, 0.4],
  },
  teyze: {
    skin: '#f0c09c', skinS: '#d09874', blush: 'rgba(230,110,100,0.4)',
    hair: '#8c7f78', hairS: '#655a55', hairL: '#b3a8a0', iris: '#5a3a24',
    coat: '#7a5a9e', coatS: '#583e78', coatL: '#9c7cc0', shirt: '#f4e6c8',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#583e78', pantsS: '#3e2a58',
    boot: '#3a2a26', bootS: '#241a18', brow: '#a39488',
    hat: 'yazma', hatC: '#d0563e', hatS: '#a03a2c', bare: true, robe: true,
    aged: true, jaw: 0.35, browK: [1, 0.5],
  },
  usta: {
    nose: 'yuvarlak',
    skin: '#efbb96', skinS: '#cd9270', blush: 'rgba(226,100,84,0.46)',
    hair: '#3a2a22', hairS: '#241812', hairL: '#5e4636', iris: '#3a2618',
    coat: '#40557e', coatS: '#2c3c5c', coatL: '#6078a4', shirt: '#f6f2ea',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#3e3a48', pantsS: '#2a2632',
    boot: '#3a2a26', bootS: '#241a18', brow: '#2a1c16',
    mustache: '#3a2a22', hat: 'toque', hatC: '#f6f2ea', hatS: '#cfc8ba', bare: true, prop: 'apron',
    tache: 'pala', jaw: 1, browK: [1.6, -0.3],
  },
  zanaatkar: {
    skin: '#d79f74', skinS: '#b37a52', blush: 'rgba(210,110,90,0.3)',
    hair: '#332723', hairS: '#241812', hairL: '#765339', iris: '#3a2618',
    coat: '#33496b', coatS: '#25314c', coatL: '#677ea2', shirt: '#fff0d8',
    scarf: '#bd4636', scarfS: '#9e2430', pants: '#3e3a48', pantsS: '#2a2632',
    boot: '#56382c', bootS: '#30211d', brow: '#2a1c16',
    mustache: '#3a2a22', bare: true, prop: 'apron', leatherApron: true,
    tache: 'ince', jaw: -1, browK: [0.85, 1.5],
  },
  rehber: {
    nose: 'kalkik',
    skin: '#f7c9a3', skinS: '#dc9776', blush: 'rgba(225,102,84,0.4)',
    hair: '#723d29', hairS: '#45222a', hairL: '#c87b43', iris: '#784a2c',
    coat: '#db6934', coatS: '#973929', coatL: '#ffac5e', shirt: '#fff2d7',
    scarf: '#ebbc4a', scarfS: '#ba7820', pants: '#3e4963', pantsS: '#222c45',
    boot: '#f9efda', bootS: '#baa68f', brow: '#603026',
    fem: true, front: 'side', back: 'tail', bare: true,
    freckles: true,
  },
  genc: {
    nose: 'kalkik',
    skin: '#f8d0b0', skinS: '#dca884', blush: 'rgba(235,120,105,0.4)',
    hair: '#a8683a', hairS: '#7a4424', hairL: '#d89c5e', iris: '#4f6b46',
    coat: '#e2674a', coatS: '#b4452e', coatL: '#f49272', shirt: '#f4efe6',
    scarf: '#f2c14e', scarfS: '#c08a24', pants: '#454566', pantsS: '#2e2e48',
    boot: '#e8e2d6', bootS: '#b4ac9c', brow: '#8a5430',
    curly: true, bare: true,
  },
  coban: {
    nose: 'yuvarlak',
    skin: '#cf8f64', skinS: '#a86a44', blush: 'rgba(190,74,56,0.36)',
    hair: '#3a2a20', hairS: '#241812', hairL: '#5a4232', iris: '#3a2618',
    coat: '#9a7a50', coatS: '#725638', coatL: '#be9c6c', shirt: '#e8dcc0',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#725638', pantsS: '#523c26',
    boot: '#3a2a26', bootS: '#241a18', brow: '#2a1c16',
    mustache: '#3a2a20', hat: 'kalpak', hatC: '#6a5238', hatS: '#463422', bare: true, robe: true, prop: 'staff',
    tache: 'burma', jaw: 0.2, browK: [1.35, -1.2],
  },
  ozan: {
    nose: 'kemerli',
    skin: '#e4ac84', skinS: '#c2865e', blush: 'rgba(200,100,80,0.3)',
    hair: '#e6e2da', hairS: '#b4aea2', hairL: '#ffffff', iris: '#3a2618',
    coat: '#7a2e30', coatS: '#561e22', coatL: '#a04a48', shirt: '#f0e6d0',
    scarf: '#d83c36', scarfS: '#9e2430', pants: '#561e22', pantsS: '#3c1418',
    boot: '#3a2a26', bootS: '#241a18', brow: '#d8d2c6',
    beard: '#f0ece4', beardS: '#c4beb2', hat: 'kalpak', hatC: '#2e2824', hatS: '#1a1614', bare: true, robe: true, prop: 'saz',
    aged: true, jaw: -0.4, browK: [1.5, 0.2],
  },
}

/** kılığın yalın görünüşü: hazır kalıp ya da şehir insanının kodu */
export const baseSkin = (look: Look): Skin => (LOOKS as Partial<Record<Look, Skin>>)[look] ?? folkSkin(look)

/** kılığın kendi baş eşyası, başa bir şey takılmamışsa kombine eklenir (önbellekte: kare başına nesne ayrılmaz) */
const ownKits = new WeakMap<Kit, Kit>()
export function withOwnHead(look: Look, kit: Kit): Kit {
  const base = baseSkin(look)
  if (base.kit && kit === NO_KIT) return base.kit
  const own = base.own
  if (!own || kit.head !== 'yok') return kit
  let k = ownKits.get(kit)
  if (!k || k.head !== own) {
    k = { ...kit, head: own }
    ownKits.set(kit, k)
  }
  return k
}

/** ön saç biçimi: Mağaza stili ya da kılığın kendi saçı */
const frontOf = (s: Skin): Front => s.front ?? (s.fringe ? 'fringe' : s.curly ? 'curly' : 'quiff')

interface SkinSlot {
  look: Look
  prefs?: LookPrefs
  scarf?: string
  scarfS?: string
  skin: Skin
}
const skinSlots: SkinSlot[] = []

function buildSkin(look: Look, prefs: LookPrefs | undefined, scarf?: string, scarfS?: string): Skin {
  const b = baseSkin(look)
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
  if (!prefs && !scarf) return baseSkin(look)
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
const YAW_ARM_FAR = 14.3
const YAW_ARM_NEAR = 14.3
const YAW_HIP_FAR = 7.2
const YAW_HIP_NEAR = 6.7
/** baş ve gövdenin dönen yüzeyleri (yawWarp.ts): aynı anda bir karakter boyandığı için tek örnek yeter */
const headYaw = newYawCtx()
const headAim = newYawCtx()
const bodyYaw = newYawCtx()
const scarfYaw = newYawCtx()
/** ışığın düştüğü yerde ince vurgu, kumaş ve deri üstünde */
const GLINT = 'rgba(255,238,210,0.4)'
/** uzvun ışıktan uzak yanındaki serin çekirdek gölge */
const LIMB_CORE = 'rgba(40,24,88,0.3)'
/** gölgedeki kenara çevreden yansıyan serin ışık */
const BOUNCE = 'rgba(176,190,255,0.2)'
/** ayak altındaki temas gölgesi */
const CONTACT = 'rgba(30,16,44,0.13)'
/** pantolonun ışığa bakan kenarı */
const LEG_LIGHT = 'rgba(214,210,255,0.2)'
/** gövdenin kendi üstüne düşen gölgesi (kol, baş, etek): serin mor, yarı saydam */
const CAST = 'rgba(44,22,70,0.3)'

/** bize doğru gelen parça biraz büyür ve aşağıda, uzağa giden biraz küçülür ve yukarıda görünür (hafif üstten bakış) */
const NEAR_K = 0.011
const NEAR_Y = 0.1
/**
 * İki boğumlu uzvun boğum ve uç yeri. `yaw`: gövde bize dönünce öne-arkaya savrulan uzuv yatayda kısalır, açtığı yol derinliğe (`kz`, `ez`)
 * geçer. `side` hangi yan (+1 izleyenin sağı), `s1` / `s2`: boğumun ve ucun önden dışa açılması.
 */
/** arkadan çizim (heroTurn.ts): öne savrulan uzuv bizden uzaklaşır, botun topuğu görünür */
let rear = false
/** önden küçük adım derinlik yazmaz: dururken iki bot aynı hizada ve boyda, koşuda bize gelen ayak büyür */
const shallow = (z: number) => (z * z * z) / (z * z + 90)
function joint(x: number, y: number, a1: number, l1: number, a2: number, l2: number, yaw = 0, side = 0, s1 = 1.5, s2 = 0.4) {
  const f = 1 - yaw * 0.9
  const f1 = Math.sin(rad(a1)) * l1
  const f2 = Math.sin(rad(a2)) * l2
  const z = rear ? -yaw : yaw
  const kz = f1 * z
  const ez = shallow(kz + f2 * z)
  const kx = x + f1 * f + side * yaw * s1
  const ky = y + Math.cos(rad(a1)) * l1
  return { kx, ky: ky + kz * NEAR_Y, ex: kx + f2 * f + side * yaw * s2, ey: ky + Math.cos(rad(a2)) * l2 + ez * NEAR_Y, kz, ez }
}
/** bacak önden: yük taşımayan (bükük) bacağın dizi ve ayağı dışa açılır */
const legOut = (k: number) => clamp01(k / 45)
const legJoint = (hx: number, hy: number, t: number, k: number, yaw: number, side: number) => {
  const j = joint(hx, hy, t, THIGH, t - k, SHIN, yaw, side, 0.8 + 2.6 * legOut(k), 0.9 + 0.5 * legOut(k))
  // önden: geriye katlanan baldır kısalır ama bot dizin altında okunur (uyluğun üstüne katlanmaz)
  const low = j.ky + 8.5
  if (yaw && !rear && j.ey < low) j.ey += (low - j.ey) * yaw
  return j
}
/** iskeletten gelen boğumu önden pozun boğumuna `w` kadar götürür */
const blendFront = (j: ReturnType<typeof joint>, x: number, y: number, b: Bones | undefined, w: number) => {
  if (!b || w <= 0) return j
  j.kx = mix(j.kx, x + b[0], w)
  j.ky = mix(j.ky, y + b[1], w)
  j.ex = mix(j.ex, x + b[2], w)
  j.ey = mix(j.ey, y + b[3], w)
  j.kz *= 1 - w
  j.ez *= 1 - w
  return j
}
/** kol önden: dirsek gövdeden açılır, öne gelen ön kol içeri, geriye giden dışarı döner; kalkan el yüzün önüne değil yanına gelir */
const armJoint = (sx: number, sy: number, a1: number, a2: number, reach: number, yaw: number, side: number, tucked?: Pose['hands']) => {
  const j = armBones(sx, sy, a1, a2, reach, yaw, side, tucked)
  // önden koşu: dirsekten bükülüp öne gelen yumruk bize uzanır, çeneye kalkmaz; göğüs hizasında ve gövdenin dış yanında durur
  const pump = tucked ? 0 : yaw * clamp01(-Math.cos(rad(a2)) * 2) * clamp01((96 - a1) / 26)
  if (pump > 0) {
    j.ey += pump * (0.62 * FORE * reach * -Math.cos(rad(a2)) + 3)
    j.ex += side * pump * 3.4
  }
  return j
}
const armBones = (sx: number, sy: number, a1: number, a2: number, reach: number, yaw: number, side: number, tucked?: Pose['hands']) => {
  const f = Math.sin(rad(a2))
  // kollar bağlıyken ön kollar karnın önünde çaprazlanır, düşünürken el çenenin altına, arkada birleşirken belin ardına gider
  if (tucked === 'cross') return joint(sx, sy, a1, UPPER * reach, a2, FORE * reach, yaw, side, 3.2, side < 0 ? -15.5 : -13.5)
  if (tucked === 'chin') return joint(sx, sy, a1, UPPER * reach, a2, FORE * reach, yaw, side, 3, side < 0 ? -9.6 : -13)
  if (tucked === 'behind') return joint(sx, sy, a1, UPPER * reach, a2, FORE * reach, yaw, side, 3.8, -8)
  const up = clamp01((1 - Math.cos(rad(a1)) * UPPER - Math.cos(rad(a2)) * FORE) / 8)
  if (up > 0) return joint(sx, sy, a1, UPPER * reach, a2, FORE * reach, yaw, side, 1.7 + 5.7 * up, mix(f > 0 ? -1.2 - 3.2 * f : -1.2 - 1.2 * f, 2.6, up))
  // sarkan kol: dirsek gövdeden açılır, ön kol yeniden içeri iner (boru gibi düz inmez)
  return joint(sx, sy, a1, UPPER * reach, a2, FORE * reach, yaw, side, 1.7, f > 0 ? -1.2 - 3.2 * f : -1.2 - 1.2 * f)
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

/** elde taşınanların kolları: `up` baş üstünde (açık şemsiye yakın kolda, altın iki kolda), `fore` önde (ateş, kapalı şemsiye) */
const HELD_UP = newPose()
grip(HELD_UP, 0, -15, -96, 1)
grip(HELD_UP, 1, 15, -98, -1)
const HELD_FORE = newPose()
grip(HELD_FORE, 1, 29, -60, -1)

/** Taşınan eşyanın kolu poza `k` kadar karışır; bacaklar ve öbür kol hareketini sürdürür. */
export function heldInto(out: Pose, fore: number, near: number, far: number) {
  const mix = (arm: 0 | 1, from: Pose, k: number) => {
    if (k <= 0) return
    const r = out.reach ?? (out.reach = [1, 1])
    for (const j of [0, 1] as const) out.arms[arm][j] += (from.arms[arm][j] - out.arms[arm][j]) * k
    r[arm] += (from.reach![arm] - r[arm]) * k
  }
  mix(1, HELD_FORE, fore)
  mix(1, HELD_UP, near)
  mix(0, HELD_UP, far)
  const k = Math.max(fore, near, far)
  if (k > 0.3) out.hands = undefined
  // eşya elde dururken gövde az yatar: el eşyadan ayrılmaz
  out.bend = (out.bend ?? 0) * (1 - k)
  out.twist = (out.twist ?? 0) * (1 - k)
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
const rimCache = new Map<string, string>()
const rimOldCache = new Map<string, string>()
/** yolcu ve şehir insanı çiziliyor: koyu kumaş ve saçın kenar ışığı kendi tonundadır; boss ve düşmanlar ılık kenar ışığını korur */
let figure = false
export function setFigure(on: boolean): boolean {
  const was = figure
  figure = on
  return was
}
/** kenar ışığı: açık dolguda ılık saydam, koyu dolguda (saç, bot, lacivert ceket) figürde dolgunun kendi açık tonu; siluet ayrılır, bej bant durmaz */
function rimOf(fill: string): string {
  const cache = figure ? rimCache : rimOldCache
  let v = cache.get(fill)
  if (v) return v
  const m = /^#([0-9a-f]{6})$/i.exec(fill)
  v = RIM
  if (m) {
    const n = parseInt(m[1], 16)
    const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255]
    const lum = 0.3 * r + 0.55 * g + 0.15 * b
    if (!figure && lum < 95) v = 'rgba(255,226,196,0.65)'
    else if (figure && lum < 140) v = `rgb(${Math.round(r * 0.8 + 56)},${Math.round(g * 0.82 + 42)},${Math.round(b * 0.84 + 32)})`
  }
  cache.set(fill, v)
  return v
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
const farCache = new Map<string, string>()
/**
 * Uzak uzvun rengi: gölge tonu ayrıca serin ve puslu bir mora çalar, yakın uzuv ılık kalır; kol ve bacak gövdenin önünde ya da
 * ardında olduğu renkten okunur. `k` 0 uzak .. 1 yakın (dönerken uzak uzuv öne gelir): sekiz basamak, renk bir karede atlamaz.
 */
function depthTone(near: string, far: string, k: number): string {
  if (k >= 1 || !soft) return k >= 1 ? near : far
  const q = Math.round(k * 8)
  const key = near + far + q
  let v = farCache.get(key)
  if (v) return v
  if (!/^#[0-9a-f]{6}$/i.test(near) || !/^#[0-9a-f]{6}$/i.test(far)) v = far
  else {
    const n = parseInt(near.slice(1), 16)
    const f = parseInt(far.slice(1), 16)
    const ch = (sh: number, haze: number) => {
      const a = (n >> sh) & 255
      const b = (((f >> sh) & 255) * 0.76 + haze * 0.24)
      return Math.round(b + (a - b) * (q / 8))
    }
    v = '#' + ((1 << 24) | (ch(16, 62) << 16) | (ch(8, 54) << 8) | ch(0, 96)).toString(16).slice(1)
  }
  farCache.set(key, v)
  return v
}
/** portre kipi: at kuyruğu omuza düşer; `detail` büyük boyda saç telleri, örgü ve dikiş ekler (küçük boyda okunmaz, kareden çalar) */
let bust = false
let detail = false
/** yüz izleri (çil, ben, yaş çizgisi) yalnız figür bu boydan (piksel) büyükken çizilir: oyunda küçük boyda leke gibi durur */
const MARK_SIZE = 200
let marks = false
/** ince iç hatlar (kıvrım, bağcık, parmak arası) bu boyun altında çizilmez: seçilmez, kareden çalar */
const FINE_SIZE = 110
let lod = true
export function setBust(on: boolean, fine = false) {
  bust = on
  detail = on && fine
}
/** iç çizgi (saç teli, dikiş, kapama): yumuşak kipte siyah değil */
const line = () => (soft ? SOFT_EDGE : INK)
/** dış hat kalınlığı: yumuşak kipte ince */
const edgeW = () => (soft ? inkW * 0.6 : inkW)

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
 * Gölge bandının çerçevesi (x, y, g, y): varsayılan karakter birimine göredir (taban 0, baş yukarıda). Portrenin sırt eşyası gibi kökeni
 * sol üstte olan çizimler kendi kutusunu verir; yoksa çerçevenin altında kalan parça tersine gölgelenir.
 */
let shadeBox: [number, number, number, number] | null = null
export function setShadeBox(b: [number, number, number, number] | null) {
  shadeBox = b
}

/**
 * Dolu kapalı yol: önce mürekkep dış hat, sonra renk; gölge isteğe bağlı kırpılarak eklenir. `rimless`: kenar ışığını figürün ortak
 * ışığından ya da kendi vurgu çizgisinden alan büyük parça (gövde, etek, atkı); ikinci kırpılmış dolgu yapılmaz.
 */
export function blob(c: CanvasRenderingContext2D, build: () => void, fill: string, shade?: { color: string; dx: number; dy: number; rimless?: boolean }) {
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
      if (!shade.rimless) band(1.35 * u * lit, 1.25 * u, rimOf(fill))
    } else band(shade.dx, shade.dy, shade.color)
    c.restore()
  }
}

/** iç ayrıntı çizgisi (kıvrım, tel, ışık): fırça izi gibi ortada `w` kalın, iki ucu incelip kaybolur */
function fine(c: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1
  const nx = ((y1 - y0) / l) * w * 1.15
  const ny = ((x0 - x1) / l) * w * 1.15
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx + nx, cy + ny, x1, y1)
  c.quadraticCurveTo(cx - nx, cy - ny, x0, y0)
  c.fillStyle = color
  c.fill()
}

/** kenardan kenara düz şerit (atkı ucu, kuşak, etek bordürü): kalınlığı boyunca aynı, uçları küt */
function band(c: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx, cy, x1, y1)
  c.strokeStyle = color
  c.lineWidth = w
  c.lineCap = 'butt'
  c.stroke()
}

/** saçta geniş, yarı saydam ışık tutamı (altına `fine` ile ince parlak tel çekilir): saç kütle gibi değil tutam tutam durur */
function sheen(c: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string) {
  const a = c.globalAlpha
  c.globalAlpha = a * 0.42
  fine(c, x0, y0, cx, cy, x1, y1, w, color)
  c.globalAlpha = a
}

/**
 * Basan tabanın temas gölgesi: ağırlık topuktan burna geçerken daralır, ayak havalanınca silinir. Karakterden ayrı çizilir ki
 * kenar ışığı ona binmesin (yer gölgesi karakterle birlikte parlayınca ayağın altında bir altlık duruyordu).
 */
function contact(c: CanvasRenderingContext2D, hx: number, hy: number, leg: [number, number], foot: number, yaw: number, side: number, m: number, fk?: Bones, fw = 0) {
  const j = blendFront(legJoint(0, hy, leg[0], leg[1], yaw, side), 0, hy, fk, fw)
  const weight = clamp01(1 + (j.ey - j.ez * NEAR_Y + 4.5 + dropOf(foot)) / 5)
  if (weight <= 0) return
  const roll = Math.max(-1, Math.min(1, foot / 22))
  c.beginPath()
  c.ellipse(hx + m * (j.ex + (2 + 5 * roll - rockX(foot)) * (1 - yaw)), -0.15 + j.ez * NEAR_Y, 8 - Math.abs(roll) * 3.5 - 1.6 * yaw, 1.4 * weight, 0, 0, TAU)
  c.fillStyle = 'rgba(42,23,47,0.29)'
  c.fill()
}

const BOOT: Morph = {
  ops: 'MLQQQLQQ',
  side: [-4.2, -7, 3.5, -7, 3.4, -3.6, 5.6, -1.9, 9.7, -1, 9.8, 2.3, 9.8, 2.6, 9.4, 2.6, -4.9, 2.6, -5.5, 0.2, -4.6, -1.8, -4, -4, -4.2, -7],
  front: [-4, -7, 4, -7, 4.1, -3.4, 4.9, -1.2, 6.2, 0.6, 6, 2.3, 5.9, 2.8, 5.2, 2.8, -5.2, 2.8, -6.3, 1.6, -4.9, -1.2, -4.1, -3.4, -4, -7],
}
const LACE = '#ecd3a4'
/** burun kıvrımının altında ve tabana yakın gölge */
const BOOT_SHADE: Morph = {
  ops: 'MQQLL',
  side: [-4.9, 0.4, -1, 1.7, 3.4, 0.9, 7.4, 0.2, 9.6, 1.5, 9.3, 2.5, -4.9, 2.5],
  front: [-5.8, 0.9, -3, 2, 0, 1.9, 3, 2, 5.8, 0.9, 5.4, 2.7, -5.4, 2.7],
}
/** taban: burunda kalkık, ökçede basamaklı */
const BOOT_SOLE: Morph = {
  ops: 'MQQLLLQ',
  side: [-5.1, 1.9, 2, 2.5, 9.9, 1.7, 10.4, 3.4, 8.8, 3.4, 1.4, 3.4, 0.6, 2.9, -5.1, 3.4, -5.4, 2.8, -5.1, 1.9],
  front: [-6.1, 1.8, 0, 3, 6.1, 1.8, 6.4, 3.4, 5.2, 3.4, 2, 3.5, -2, 3.5, -5.2, 3.4, -6.4, 3.4, -6.1, 1.8],
}

function drawBoot(c: CanvasRenderingContext2D, s: Skin, ex: number, ey: number, foot: number, near: boolean, front: number, yaw: number, side: number, ze: number, swing = 0) {
  // bot: tabanın zemine göre açısıyla döner (topuk-parmak), burnu ileri bakar
  c.save()
  c.translate(ex, ey)
  c.rotate(rad(foot) * (1 - yaw) + swing)
  if (yaw) {
    // önden: burun hafif dışa döner; topuğu kalkan ayağın üstü uzar, burnu kalkanın tabanı görünür
    c.rotate(-0.07 * side * yaw)
    c.scale(rear ? ze * 0.84 : ze, ze)
    const p = Math.sin(rad(foot))
    const drop = SOLE * Math.cos(rad(foot)) + Math.abs(p) * (p > 0 ? TOE : HEEL)
    c.translate(0, -4)
    c.scale(1, mix(1, (drop + 4) / 7.4, rear ? 0.4 : yaw))
    c.translate(0, 4)
  }
  // bot biraz zarif: taban hizası yerinde kalarak küçülür
  c.translate(0, 3.4)
  c.scale(0.9, 0.9)
  c.translate(0, -3.4)
  const tone = depthTone(s.boot, s.bootS, front)
  blob(c, () => morph(c, BOOT, yaw, 0, 0), tone)
  if (rear) {
    // topuk: orta dikiş, konç kenarı ve alçak ökçe
    c.beginPath()
    c.rect(-4.6, 1.2, 9.2, 2.2)
    c.fillStyle = s.bootS
    c.fill()
    fine(c, 0, -3.6, 0.3, -1.4, 0, 1.2, 0.7, s.bootS)
    fine(c, -3.8, -2.6, 0, -1.6, 3.8, -2.6, 0.7, s.bootS)
    fine(c, -4.4, 2.7, 0, 3.2, 4.4, 2.7, 1.2, 'rgba(28,16,18,0.5)')
    fine(c, -3.4 * lit, 0.2, -3.8 * lit, -1, -3 * lit, -2, 1, GLINT)
    c.restore()
    return
  }
  // burnun ve tabanın gölgesi (kırpmasız: şeklin içinde kalan tek dolgu)
  c.beginPath()
  morph(c, BOOT_SHADE, yaw, 0, 0)
  c.closePath()
  c.fillStyle = near ? s.bootS : 'rgba(30,16,40,0.28)'
  c.fill()
  // taban: açık kenar şeridi ve ökçe
  c.beginPath()
  morph(c, BOOT_SOLE, yaw, 0, 0)
  c.closePath()
  c.fillStyle = near ? '#d9b07a' : '#8d6f58'
  c.fill()
  c.strokeStyle = edgeOf(tone)
  c.lineWidth = edgeW() * 0.55
  c.stroke()
  if (lod && near) {
    // iki sıra bağcık (küt şerit: küçük boyda da okunur), önden kavisli
    band(c, mix(1, -2.1, yaw), mix(-4.3, -4, yaw), mix(2.4, 0, yaw), mix(-3.5, -3.3, yaw), mix(3.7, 2.1, yaw), mix(-4, -4, yaw), 0.95, LACE)
    band(c, mix(1.7, -2.3, yaw), mix(-2.2, -1.9, yaw), mix(3.3, 0, yaw), mix(-1.3, -1.1, yaw), mix(4.9, 2.3, yaw), mix(-2.2, -1.9, yaw), 0.95, LACE)
  }
  c.restore()
}

function drawLeg(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, t: number, k: number, near: boolean, foot: number, yaw = 0, capped = false, fk?: Bones, fw = 0) {
  const side = near ? -1 : 1
  const j = blendFront(legJoint(hx, hy, t, k, yaw, side), hx, hy, fk, fw)
  const zk = 1 + j.kz * NEAR_K
  const ze = 1 + j.ez * NEAR_K
  const front = near ? 1 : smooth(clamp01((yaw - 0.1) / 0.5))
  // önden bakınca iki yan da ışıktadır
  near ||= yaw > 0.6
  const pants = depthTone(s.pants, s.pantsS, front)
  const sl = Math.hypot(j.ex - j.kx, j.ey - j.ky) || 1
  const lx = (j.ex - j.kx) / sl
  const ly = (j.ey - j.ky) / sl
  // bot önce: paça botun koncunun üstüne iner
  // önden: yerden kesilen ayak bileğinden kaval kemiğini izler (yerdeki taban düz kalır), tekmede bot havada dik asılı durmaz
  const swing = fk ? fw * clamp01((-7 - j.ey) / 9) * Math.max(-1.1, Math.min(1.1, Math.atan2(-lx, Math.max(0.15, ly)))) * 0.72 : 0
  drawBoot(c, s, j.ex, j.ey, foot, near, front, yaw, side, ze, swing)
  // eteğin önüne geçen uyluk kumaşın altından çıkar: kökü yarı yoldadır, kalçada yuvarlak leke kalmaz
  // önden: uyluğun kökü eteğin altında başlar, belin yanından pantolon köşesi çıkmaz
  const cut = capped ? 0.42 : 0.2 * yaw + (fk ? 0.12 * fw : 0)
  const ox = j.ex - lx * 5.5
  const oy = j.ey - ly * 5.5
  if (fk && fw > 0.5) LB.jk = 0.6
  limb(c, hx + (j.kx - hx) * cut, hy + (j.ky - hy) * cut, j.kx, j.ky, ox, oy, 6 - 0.3 * yaw, (4.9 - 0.1 * yaw) * zk, (4.75 - 0.05 * yaw) * ze, pants, LEG_LIGHT, near ? s.pantsS : LIMB_CORE, 0, 0, true, capped)
  LB.jk = 1
  if (!near || !lod) return
  // dizde tek yumuşak iz (bükülünce derinleşir), paçanın üstünde kumaşın yığıldığı kısa kıvrım
  const bend = Math.min(1, k / 70)
  const kn = mix(1, 0, yaw)
  fine(c, j.kx - LB.my * 3.4 + LB.mx * 1.6, j.ky + LB.mx * 3.4 + LB.my * 1.6, j.kx + LB.mx * (2.2 + kn * bend), j.ky + LB.my * (2.2 + kn * bend), j.kx + LB.my * 1.6 - LB.mx * 0.2, j.ky - LB.mx * 1.6 - LB.my * 0.2, 0.55 + 0.4 * bend, s.pantsS)
  fine(c, ox - ly * 3.9 * ze - lx * 2.6, oy + lx * 3.9 * ze - ly * 2.6, ox - lx * 1.2, oy - ly * 1.2, ox + ly * 1.4 - lx * 2.4, oy - lx * 1.4 - ly * 2.4, 0.7, s.pantsS)
}

/** bezier parçasının t'den sonraki kısmı (hattın kumaşta kaybolarak başladığı yer) */
function bezTail(c: CanvasRenderingContext2D, t: number, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
  const ax = x0 + (x1 - x0) * t
  const ay = y0 + (y1 - y0) * t
  const bx = x1 + (x2 - x1) * t
  const by = y1 + (y2 - y1) * t
  const ex = x2 + (x3 - x2) * t
  const ey = y2 + (y3 - y2) * t
  const dx = ax + (bx - ax) * t
  const dy = ay + (by - ay) * t
  const fx = bx + (ex - bx) * t
  const fy = by + (ey - by) * t
  c.moveTo(dx + (fx - dx) * t, dy + (fy - dy) * t)
  c.bezierCurveTo(fx, fy, ex, ey, x3, y3)
}

/** uzvun ekseni: kök, boğum, uç ve oralardaki yön; `jk` boğumun yumuşaklığı (1 kavis, küçüldükçe köşe) (tek uzuv aynı anda çizilir, kare başına ayırma yok) */
const LB = { x0: 0, y0: 0, x1: 0, y1: 0, x2: 0, y2: 0, ux: 0, uy: 0, mx: 0, my: 0, vx: 0, vy: 0, h0: 0, h1: 0, jk: 1, yk: 0, ys: 0, yx: 0, yy: 0, top: 0, low: 0 }
/**
 * Eksenin yanındaki kenar eğrisi (e: +1 / -1 yan; r0, r1, r2: kök, boğum, uç uzaklığı). `mode` 0 baştan uca, 1 uçtan başa (yol sürer),
 * 2 kökten `from` payı kadar aşağıda başlayan dış hat.
 */
function rail(c: CanvasRenderingContext2D, e: number, r0: number, r1: number, r2: number, mode: 0 | 1 | 2, from = 0) {
  // önden omuz: hat boyundan yana gider (SA..SD), omuz başında döner, kol oradan düz iner
  const yoke = LB.yk > 0 && e === LB.ys
  if (yoke) shoulderArc(e, r0)
  const ax = yoke ? SH[6] : LB.x0 + LB.uy * r0 * e
  const ay = yoke ? SH[7] : LB.y0 - LB.ux * r0 * e
  const bx = LB.x1 + LB.my * r1 * e
  const by = LB.y1 - LB.mx * r1 * e
  const ex = LB.x2 + LB.vy * r2 * e
  const ey = LB.y2 - LB.vx * r2 * e
  const tx = LB.ux * LB.h0
  const ty = LB.uy * LB.h0
  const px = bx - LB.mx * LB.h0 * LB.jk
  const py = by - LB.my * LB.h0 * LB.jk
  const qx = bx + LB.mx * LB.h1 * LB.jk
  const qy = by + LB.my * LB.h1 * LB.jk
  if (mode === 1) {
    c.bezierCurveTo(ex - LB.vx * LB.h1, ey - LB.vy * LB.h1, qx, qy, bx, by)
    c.bezierCurveTo(px, py, ax + tx, ay + ty, ax, ay)
    if (yoke) c.bezierCurveTo(SH[4], SH[5], SH[2], SH[3], SH[0], SH[1])
    return
  }
  if (yoke) {
    if (mode === 2 && from > 0) bezTail(c, from, SH[0], SH[1], SH[2], SH[3], SH[4], SH[5], ax, ay)
    else {
      if (mode === 2) c.moveTo(SH[0], SH[1])
      else c.lineTo(SH[0], SH[1])
      c.bezierCurveTo(SH[2], SH[3], SH[4], SH[5], ax, ay)
    }
    c.bezierCurveTo(ax + tx, ay + ty, px, py, bx, by)
  } else if (mode === 2 && from > 0) bezTail(c, from, ax, ay, ax + tx, ay + ty, px, py, bx, by)
  else {
    if (mode === 2) c.moveTo(ax, ay)
    else c.lineTo(ax, ay)
    c.bezierCurveTo(ax + tx, ay + ty, px, py, bx, by)
  }
  c.bezierCurveTo(qx, qy, ex - LB.vx * LB.h1, ey - LB.vy * LB.h1, ex, ey)
}

/** omuz yayının dört noktası (x, y): boyun dibi, iki tutamak, omuz başının kola döndüğü yer */
const SH = [0, 0, 0, 0, 0, 0, 0, 0]
function shoulderArc(e: number, r0: number) {
  const k = LB.yk
  const x = LB.x0 + LB.uy * r0 * e
  const y = LB.y0 - LB.ux * r0 * e
  SH[0] = x + (LB.yx - x) * k
  SH[1] = y + (LB.yy - y) * k
  SH[6] = x + LB.ux * 2.2 * k
  SH[7] = y + LB.uy * 2.2 * k
  SH[2] = SH[0] + e * 6 * k
  SH[3] = SH[1] + 0.9 * k
  SH[4] = SH[6] - LB.ux * 4 * k
  SH[5] = SH[7] - LB.uy * 4 * k
}

/**
 * İki boğumlu uzuv (kol, bacak): kökten uca incelen, boğumda yuvarlanan tek kumaş. Dış hat kökte yoktur: kol omuza, bacak kalçaya
 * karışır; `cut` iki kenarın hattının kökten ne kadar aşağıda belirdiğini söyler (koltuk altı). Hacim iki incelen hilalle verilir: ışığa bakan
 * kenarda açık ton, öbür kenarda gölge; uzuv ışığa paralel olunca ikisi de söner.
 */
function limb(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, r0: number, r1: number, r2: number, color: string, light: string, dark: string, cutP: number, cutM: number, hem = false, capped = false, crown = false) {
  const l0 = Math.hypot(x1 - x0, y1 - y0) || 1
  const l1 = Math.hypot(x2 - x1, y2 - y1) || 1
  LB.x0 = x0
  LB.y0 = y0
  LB.x1 = x1
  LB.y1 = y1
  LB.x2 = x2
  LB.y2 = y2
  LB.ux = (x1 - x0) / l0
  LB.uy = (y1 - y0) / l0
  LB.vx = (x2 - x1) / l1
  LB.vy = (y2 - y1) / l1
  let mx = LB.ux + LB.vx
  let my = LB.uy + LB.vy
  const ml = Math.hypot(mx, my)
  if (ml < 0.08) {
    mx = LB.ux
    my = LB.uy
  } else {
    mx /= ml
    my /= ml
  }
  LB.mx = mx
  LB.my = my
  LB.h0 = l0 * 0.36
  LB.h1 = l1 * 0.36
  const an = Math.atan2(-LB.ux, LB.uy)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.beginPath()
  rail(c, 1, r0, r1, r2, 2, cutP)
  if (hem) c.quadraticCurveTo(x2 + LB.vx * r2 * 0.5, y2 + LB.vy * r2 * 0.5, x2 - LB.vy * r2, y2 + LB.vx * r2)
  rail(c, -1, r0, r1, r2, 2, cutM)
  // giysinin önünde duran uzuvda (taklada karına çekilen bacak) kök de hatlıdır
  if (capped) c.arc(x0, y0, r0, an + Math.PI, an + TAU)
  if (LB.top) {
    // dansta kalkan omuz: üst kenarın hattı omuz başını dönüp atkının altına girer, açıkta kesik uç kalmaz
    const s0 = LB.top > 0 ? an - 1.35 * (1 - 2 * LB.yk) : an + Math.PI
    const s1 = LB.top > 0 ? an : an + Math.PI + 1.35 * (1 - 2 * LB.yk)
    c.moveTo(x0 + Math.cos(s0) * r0, y0 + Math.sin(s0) * r0)
    c.arc(x0, y0, r0, s0, s1)
  }
  if (LB.low > 0) {
    // koltuk altı: kalkan kolun alt kenarı omuz başını alttan dönüp gövdeye girer
    const s0 = LB.top > 0 ? an + Math.PI : an
    c.moveTo(x0 + Math.cos(s0) * r0, y0 + Math.sin(s0) * r0)
    c.arc(x0, y0, r0, s0, s0 + LB.top * 1.1 * LB.low, LB.top < 0)
  }
  if (crown && !LB.top && LB.yk < 0.5) {
    // dönerken gövdenin dışında kalan omuz başı: hattı tepeden dış kenara iner
    const x = x0 + LB.uy * r0
    const y = y0 - LB.ux * r0
    const tx = x0 - LB.ux * r0 * 0.8
    const ty = y0 - LB.uy * r0 * 0.8
    c.moveTo(tx + (LB.yx - tx) * LB.yk * 2, ty + (LB.yy - ty) * LB.yk * 2)
    c.quadraticCurveTo(x - LB.ux * r0 * 0.75 * (1 - 2 * LB.yk), y - LB.uy * r0 * 0.75 * (1 - 2 * LB.yk), x + (LB.yx - x) * LB.yk, y + (LB.yy - y) * LB.yk)
  }
  c.strokeStyle = edgeOf(color)
  c.lineWidth = edgeW()
  c.stroke()
  if (lod && cutP + cutM > 0) {
    // kumaşta kaybolarak başlayan hattın ucu incelir
    if (cutP) lead(c, 1, r0, r1, cutP, edgeOf(color))
    if (cutM) lead(c, -1, r0, r1, cutM, edgeOf(color))
  }
  c.beginPath()
  limbPath(c, r0, r1, r2, r0 * (cutP + cutM > 0 && !capped ? 1.05 : 1.33))
  c.fillStyle = color
  c.fill()
  if (!soft) return
  // boğumdaki kenarın ışığa (sol üst) dönüklüğü: -1..1, sıfırdan yumuşak geçer
  const m = (mx - my * lit) * 0.7071
  const pow = Math.abs(m) / (Math.abs(m) + 0.18)
  const e = m > 0 ? 1 : -1
  const ga = c.globalAlpha
  c.globalAlpha = ga * pow
  crescent(c, -e, r0, r1, r2, 0.98, -0.06, dark)
  if (lod) {
    crescent(c, e, r0, r1, r2, 0.8, 0.5, light)
    // gölge yanının en kenarında ince, serin yansıma
    crescent(c, -e, r0, r1, r2, 0.97, 0.74, BOUNCE)
  }
  c.globalAlpha = ga
}

/** uzvun kapalı yolu (LB'deki eksenden); `cap` kökün kabarıklığı */
function limbPath(c: CanvasRenderingContext2D, r0: number, r1: number, r2: number, cap: number) {
  // kök: yandan alçak yuvarlak omuz başı; önden omuz hattı boyundan geldiği için yuvarlak kapanmaz
  const yp = LB.yk > 0 ? LB.yk : 0
  const rx = LB.uy * r0
  const ry = -LB.ux * r0
  const px = LB.x0 + rx + (LB.ys > 0 ? (LB.yx - LB.x0 - rx) * yp : 0)
  const py = LB.y0 + ry + (LB.ys > 0 ? (LB.yy - LB.y0 - ry) * yp : 0)
  const qx = LB.x0 - rx + (LB.ys < 0 ? (LB.yx - LB.x0 + rx) * yp : 0)
  const qy = LB.y0 - ry + (LB.ys < 0 ? (LB.yy - LB.y0 + ry) * yp : 0)
  const kh = cap * (1 - yp)
  c.moveTo(qx, qy)
  c.bezierCurveTo(qx - LB.ux * kh, qy - LB.uy * kh, px - LB.ux * kh, py - LB.uy * kh, px, py)
  rail(c, 1, r0, r1, r2, 0)
  c.quadraticCurveTo(LB.x2 + LB.vx * r2 * 0.5, LB.y2 + LB.vy * r2 * 0.5, LB.x2 - LB.vy * r2, LB.y2 + LB.vx * r2)
  rail(c, -1, r0, r1, r2, 1)
  c.closePath()
}

/** kökü kumaşta kaybolan hattın incelen başı: `t` hattın belirdiği yer */
function lead(c: CanvasRenderingContext2D, e: number, r0: number, r1: number, t: number, color: string) {
  const k = LB.yk > 0 && e === LB.ys ? LB.yk : 0
  const w = edgeW()
  // kenar eğrisinin ilk parçası (rail ile aynı noktalar)
  const x0 = LB.x0 + LB.uy * r0 * e
  const y0 = LB.y0 - LB.ux * r0 * e
  if (k > 0.5) {
    // önden hat boyun dibinde incelerek başlar
    shoulderArc(e, r0)
    fine(c, SH[0], SH[1], SH[0] + (SH[2] - SH[0]) * 0.6, SH[1] + (SH[3] - SH[1]) * 0.6, SH[0] + (SH[2] - SH[0]) * 1.05, SH[1] + (SH[3] - SH[1]) * 1.6, w, color)
  } else if (k < 0.05) {
    // hattın kendi eğrisini izler: kol dirsekten bükülünce uç kumaştan dışarı taşmaz
    const hx = LB.h0 * LB.jk
    const x3 = LB.x1 + LB.my * r1 * e
    const y3 = LB.y1 - LB.mx * r1 * e
    const x1 = x0 + LB.ux * LB.h0
    const y1 = y0 + LB.uy * LB.h0
    const x2 = x3 - LB.mx * hx
    const y2 = y3 - LB.my * hx
    const from = Math.max(0, t - 0.3)
    c.beginPath()
    for (let n = 0; n <= 8; n++) {
      const back = n > 4
      const u = (back ? 8 - n : n) / 4
      const q = from + (t + 0.03 - from) * u
      const p = 1 - q
      const h = w * 0.5 * u * (back ? -1 : 1)
      const tx = p * p * (x1 - x0) + 2 * p * q * (x2 - x1) + q * q * (x3 - x2)
      const ty = p * p * (y1 - y0) + 2 * p * q * (y2 - y1) + q * q * (y3 - y2)
      const tl = Math.hypot(tx, ty) || 1
      const x = p * p * p * x0 + 3 * p * p * q * x1 + 3 * p * q * q * x2 + q * q * q * x3 - (ty / tl) * h
      const y = p * p * p * y0 + 3 * p * p * q * y1 + 3 * p * q * q * y2 + q * q * q * y3 + (tx / tl) * h
      if (n) c.lineTo(x, y)
      else c.moveTo(x, y)
    }
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
}

/** uzvun bir kenarını izleyen, iki ucu incelen hilal: `o` dış, `i` iç uzaklık (yarıçap payı) */
function crescent(c: CanvasRenderingContext2D, e: number, r0: number, r1: number, r2: number, o: number, i: number, color: string) {
  c.beginPath()
  rail(c, e, r0 * o, r1 * o, r2 * o, 2)
  rail(c, e, r0 * o, r1 * i, r2 * (o < 0.9 ? o : i), 1)
  c.closePath()
  c.fillStyle = color
  c.fill()
}

/**
 * El: bilekten çıkan sırt, üç parmağın yumuşak bölünmesi, öne bakan ayrı baş parmak. (ax, ay) elin yönü, `th` baş parmağın yanı
 * (-1..1), `curl` yumruğa kapanma, `palm` açık el. Küçük boyda yalnız dış biçim çizilir.
 */
function drawHand(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, ax: number, ay: number, len: number, k: number, th: number, curl: number, palm: number, front: number, near: boolean, point = 0) {
  const sk = depthTone(s.skin, s.skinS, front)
  c.save()
  // u kolun boyunca, v baş parmağa doğru
  c.transform(ax * k, ay * k, ay * k, -ax * k, x, y)
  const L = (7.3 - 1.5 * curl + 1.3 * palm) * len
  const w = 2.75 + 0.25 * palm
  const d = th < 0 ? -1 : 1
  const q = Math.abs(th)
  const o = 0.35 * q
  // baş parmak elin sırtıyla aynı yönde sarılır: üst üste binince delik açılmaz
  const T = (u0: number, v0: number, u1: number, v1: number, u2: number, v2: number) => c.bezierCurveTo(u0, v0 * d, u1, v1 * d, u2, v2 * d)
  c.beginPath()
  c.moveTo(-1.4, -1.9 * d)
  T(0.6, -2.2, 1, -w - 0.25 + o, L * 0.5, -w - 0.1 + o)
  T(L * 0.8, -w + o, L * 0.94, -w + 0.3 + o, L * 0.9, -w * 0.36 + o)
  T(L * 1.04, -w * 0.36 + o, L * 1.05, w * 0.34 + o, L * 0.95, w * 0.36 + o)
  T(L * 0.97, w * 0.94 + o, L * 0.8, w + o, L * 0.56, w * 0.98 + o)
  T(L * 0.3, w + o, 0.6, 2.2, -1.4, 1.9)
  if (point > 0.05) {
    // işaret parmağı: baş parmağın yanındaki ilk parmak yumruktan uzar, ucu yuvarlak
    const v = w * 0.42 + o
    const tip = L * 0.8 + 6.2 * point
    c.moveTo(L * 0.45, (v - 1.3) * d)
    c.lineTo(tip, (v - 1.15) * d)
    T(tip + 1.6, v - 1, tip + 1.6, v + 1, tip, v + 1.15)
    c.lineTo(L * 0.45, (v + 1.3) * d)
  }
  const t0 = 1.75 * q
  const tl = L * (0.6 + 0.12 * palm - 0.06 * curl)
  const tv = (3.75 + 0.9 * palm - 0.5 * curl) * q
  c.moveTo(1.2, t0 * 0.2 * d)
  c.lineTo(tl - 0.5, (tv - 1.8 * q) * d)
  T(tl + 0.9, tv - 1.9 * q, tl + 1.3, tv - 0.3 * q, tl, tv + 0.1 * q)
  T(tl * 0.5, tv + 0.55 * q, 0.9, t0 + 1.1 * q, 0.5, t0 * 0.7)
  c.lineJoin = 'round'
  c.strokeStyle = edgeOf(sk)
  c.lineWidth = edgeW() / k
  c.stroke()
  c.fillStyle = sk
  c.fill()
  if (near && lod) {
    // parmak araları, baş parmağın kökü ve elin sırtında ışık
    const g = curl > 0.5 ? 0.62 : 0.56
    fine(c, L * 0.97, (-w * 0.36 + o) * d, L * 0.76, (-w * 0.4 + o) * d, L * g, (-w * 0.3 + o) * d, 0.42, s.skinS)
    fine(c, L, (w * 0.35 + o) * d, L * 0.8, (w * 0.32 + o) * d, L * (g + 0.02), (w * 0.34 + o) * d, 0.42, s.skinS)
    fine(c, 1.1, t0 * 0.5 * d, tl * 0.62, t0 * 1.14 * d, tl - 0.1, (tv - 1.75 * q) * d, 0.5, s.skinS)
  }
  c.restore()
}

/** kolun deseni: gövdedekiyle aynı motif, pazuda ve ön kolda kolun kendi eksenine yatar (limb'in son ekseni) */
function sleevePattern(c: CanvasRenderingContext2D, pat: Pattern, col: string, r0: number, r1: number, r2: number) {
  c.save()
  c.beginPath()
  limbPath(c, r0, r1, r2, r0 * 1.05)
  c.clip()
  const l0 = LB.h0 / 0.36
  const l1 = LB.h1 / 0.36
  const { x0, y0, x1, y1, ux, uy, vx, vy } = LB
  c.save()
  c.transform(uy, -ux, ux, uy, x0, y0)
  drawPattern(c, pat, col, -5.4, -4, 10, l0 + 3, 1)
  c.restore()
  c.transform(vy, -vx, vx, vy, x1, y1)
  drawPattern(c, pat, col, -5.4, 0.6, 10, l1 - 1, 1)
  c.restore()
}

function drawArm(c: CanvasRenderingContext2D, s: Skin, sx: number, sy: number, a1: number, a2: number, near: boolean, reach = 1, palm = 0, yaw = 0, tucked?: Pose['hands'], fk?: Bones, fw = 0, under = false, point = 0) {
  const side = near ? -1 : 1
  const j = blendFront(armJoint(sx, sy, a1, a2, reach, yaw, side, tucked), sx, sy, fk, fw)
  if (fk && fw > 0.5) {
    // omuz, dirsek kıvrımı ve yumruk açıyı ekrandaki koldan okur
    a1 = (Math.atan2(j.kx - sx, j.ky - sy) * 180) / Math.PI
    a2 = a1 + (((Math.atan2(j.ex - j.kx, j.ey - j.ky) * 180) / Math.PI - a1 + 540) % 360) - 180
  }
  // düz sarkan kolda bile dirsek hafif geride durur (yalnız çizim, elin yeri değişmez)
  if (!tucked) j.kx -= 1.5 * (1 - yaw) * clamp01(1 - Math.abs(a2 - a1) / 34) * clamp01(Math.cos(rad(a1)) * 2 - 1)
  const zk = 1 + j.kz * NEAR_K
  const ze = Math.min(1.3, 1 + j.ez * NEAR_K * 1.3)
  const front = near ? 1 : smooth(clamp01((yaw - 0.1) / 0.5))
  near ||= yaw > 0.6
  // bize uzanan ön kol kısalır: yönü kısa parçadan değil, en az bu boydan ölçülür (el savrulmaz)
  const raw = Math.hypot(j.ex - j.kx, j.ey - j.ky)
  const fl = Math.max(raw, 7 * yaw) || 1
  const dx = (j.ex - j.kx) / fl
  const dy = (j.ey - j.ky) / fl
  const ul = Math.hypot(j.kx - sx, j.ky - sy) || 1
  const down = (j.ky - sy) / ul
  const coat = depthTone(s.coat, s.coatS, front)
  // yandan omuz gövdenin üst hattının altında başlar: kol başı atkının ve yakanın üstüne taşmaz
  const ry = sy + 2.5 * (1 - yaw) * clamp01(down * 2 + 0.6)
  // önden: dış kenar boyundan omza akar; kol kalktıkça omuz kendi yuvarlağına döner
  LB.yk = smooth(clamp01((yaw - 0.58) / 0.27)) * smooth(clamp01((down - 0.05) / 0.55)) * (1 - smooth(clamp01((Math.abs(a1) - 16) / 26)))
  LB.ys = side
  LB.yx = sx - side * 6.6
  LB.yy = sy - 5
  // hattın belirdiği yer: gövdenin üstünde kalan kenar koltuk altından başlar, dışarıda kalan kenar baştan
  const free = !!fk && fw > 0.5
  // kalkan kolda koltuk altı gövdenin dışına taşar: alt kenarın hattı da kökten başlar
  const inner = free && under ? 0 : 0.42 * (free ? smooth(clamp01((down + 0.35) / 0.8)) : 1)
  const crown = side > 0 && yaw > 0.2 && LB.yk < 0.5
  const outer = crown || free ? 0 : mix(0.36, 0.2, smooth(clamp01((yaw - 0.3) / 0.4)))
  // dansta dirsek köşelenir; gövdenin ardından ya da önünden karşıya geçen kolun omuz başı da hatlıdır
  const cap = free && LB.yk < 0.3 && (under || side * (j.kx - sx) < -4)
  if (free) LB.jk = 0.55
  LB.top = free && !cap && LB.yk < 0.5 ? side : 0
  LB.low = LB.top ? smooth(clamp01((0.25 - down) / 0.5)) : 0
  limb(c, sx, ry, j.kx, j.ky, j.ex, j.ey, 4.9 - 0.2 * yaw, (3.8 - 0.05 * yaw) * zk, (2.9 - 0.05 * yaw) * ze, coat, s.coatL, near ? s.coatS : LIMB_CORE, side < 0 ? inner : outer, side < 0 ? outer : inner, false, cap, crown)
  LB.jk = 1
  LB.top = LB.low = 0
  if (s.pat && s.patC) sleevePattern(c, s.pat, s.patC, 4.9 - 0.2 * yaw, (3.8 - 0.05 * yaw) * zk, (2.9 - 0.05 * yaw) * ze)
  LB.yk = 0
  if (near && lod) {
    // kol yeri: omzun önünde kısa kıvrım; dirsek içinde bükülünce derinleşen tek kıvrım
    const bend = Math.min(1, Math.abs(a2 - a1) / 60)
    const e = side * yaw + (1 - yaw)
    if (down > 0.3) fine(c, sx + mix(3.6, -side * 1.2, yaw), ry - mix(1.6, 2.6, yaw), sx + mix(4.9, -side * 4, yaw), ry + 1.4, sx + mix(4, -side * 4.2, yaw), ry + 4.8, mix(0.95, 0.5, yaw), s.coatS)
    const ix = j.kx + dy * 3.3 * (a2 >= a1 ? 1 : -1) * (yaw > 0.5 ? -side : e)
    const iy = j.ky - dx * 3.3 * (a2 >= a1 ? 1 : -1) * (yaw > 0.5 ? -side : e)
    fine(c, ix, iy, mix(ix, j.kx, 0.5) + dx * 1.1, mix(iy, j.ky, 0.5) + dy * 1.1, j.kx - (ix - j.kx) * 0.15 - dx * 0.4, j.ky - (iy - j.ky) * 0.15 - dy * 0.4, 0.9 + 0.3 * bend, s.coatS)
  }
  const skipHand = tucked === 'pocket' || (tucked === 'cross' && (yaw < 0.6 || side > 0))
  const nl = Math.hypot(dx, dy) || 1
  const ax = dx / nl
  const ay = dy / nl
  // bize uzanan ön kolda yumruk manşetin önündedir, sarkan kolda manşet elin kökünü örter
  const toward = yaw > 0.6 && raw < 9.4
  const hand = () => {
    const th = near && side < 0 ? 1 : 1 - 2 * yaw
    // koşuda ve tutunurken yumruk, sarkan kolda gevşek el
    const curl = Math.max(point, clamp01((Math.abs(a2 - a1) - 22) / 26) * (1 - palm))
    drawHand(c, s, j.ex + ax * (toward ? 1.6 : 0.4 * nl), j.ey + ay * (toward ? 1.6 : 0.4 * nl), ax, ay, Math.max(0.74, nl), ze * 0.94, th, curl, palm * (1 - point), front, near, point)
  }
  if (!skipHand && !toward) hand()
  // manşet: bileği saran bant, elin kökünü örter
  const cw = 3.55 * ze
  const cx = ax * Math.max(0.8, nl)
  const cy = ay * Math.max(0.8, nl)
  const cuff = () => {
    const bx = j.ex - cx * 2.9
    const by = j.ey - cy * 2.9
    const gx = j.ex + cx * 0.7
    const gy = j.ey + cy * 0.7
    c.moveTo(bx + ay * cw, by - ax * cw)
    c.quadraticCurveTo((bx + gx) / 2 + ay * (cw + 0.5), (by + gy) / 2 - ax * (cw + 0.5), gx + ay * (cw - 0.1), gy - ax * (cw - 0.1))
    c.quadraticCurveTo(gx + ax * 1.2, gy + ay * 1.2, gx - ay * (cw - 0.1), gy + ax * (cw - 0.1))
    c.quadraticCurveTo((bx + gx) / 2 - ay * (cw + 0.5), (by + gy) / 2 + ax * (cw + 0.5), bx - ay * cw, by + ax * cw)
    c.quadraticCurveTo(bx + ax * 1.1, by + ay * 1.1, bx + ay * cw, by - ax * cw)
  }
  blob(c, cuff, near ? s.coatS : coat)
  if (!skipHand && toward) hand()
  if (near && detail) sleeveSeam(c, s, sx, sy, side)
  if (tucked === 'cross' && skipHand) {
    // kollar bağlı: yakın el uzak kolun altında kalır, uzak elin parmakları yakın pazunun üstünde
    if (near && side < 0) {
      const hx = sx + (j.kx - sx) * 0.62 + 1.6
      const hy = sy + (j.ky - sy) * 0.62
      blob(c, () => c.ellipse(hx, hy, 3.3, 2.7, 0.2, 0, TAU), s.skin, { color: s.skinS, dx: 0.4, dy: -0.6 })
      for (const d of [-0.9, 0.7]) fine(c, hx - 2.8, hy + d, hx - 1.4, hy + d - 0.2, hx - 0.4, hy + d, 0.6, s.skinS)
    }
  } else if (tucked === 'pocket' && near && yaw < 0.5) {
    // el cebin içinde: manşetin önünde cebin eğik ağzı ve elin kumaştaki kabartısı
    fine(c, j.ex - 4.6, j.ey + 0.4, j.ex, j.ey + 2.2, j.ex + 4.8, j.ey + 0.2, 1.3, s.pantsS)
    fine(c, j.ex - 3.4, j.ey + 4.8, j.ex + 0.6, j.ey + 7, j.ex + 4.2, j.ey + 4, 0.8, s.pantsS)
  }
}

/**
 * Kıyafet deseni: verilen yolun içine kırpılır, `col` renginde. Birim 1 = karakter birimi; (x0, y0) sol üst,
 * (w, h) kutu. Yandan ve önden gövde çağırır (kare başına ayırma yok: yalnız yol çizimi).
 */
function drawPattern(c: CanvasRenderingContext2D, pat: Pattern, col: string, x0: number, y0: number, w: number, h: number, u: number, clip?: () => void) {
  c.save()
  if (clip) {
    c.beginPath()
    clip()
    c.clip()
  }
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
      for (let y = y0 + sp * 0.5, r = 0; y < y0 + h + 2 * u; y += sp * 0.9, r++)
        for (let x = x0 + (r % 2 ? sp * 0.5 : 0); x < x0 + w + 2 * u; x += sp) {
          c.moveTo(x + 1.15 * u, y)
          c.arc(x, y, 1.15 * u, 0, TAU)
        }
      c.fillStyle = col
      c.fill()
      break
    case 'yildiz':
      for (let y = y0 + sp * 0.6, r = 0; y < y0 + h + 2 * u; y += sp * 1.05, r++)
        for (let x = x0 + (r % 2 ? sp * 0.6 : 0); x < x0 + w + 2 * u; x += sp * 1.2)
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
      for (let y = y0 + sp * 0.7, r = 0; y < y0 + h + 2 * u; y += sp * 1.25, r++)
        for (let x = x0 + (r % 2 ? sp * 0.75 : 0); x < x0 + w + 2 * u; x += sp * 1.5) {
          // tek kapalı yol: yaprak başına bir eğri (beş ayrı daire kare süresini uzatıyordu)
          for (let i = 0; i <= 5; i++) {
            const a = -Math.PI / 2 + ((i - 0.5) * TAU) / 5 + r * 0.3
            const px = x + Math.cos(a) * 1.05 * u
            const py = y + Math.sin(a) * 1.05 * u
            if (i) c.bezierCurveTo(x + Math.cos(a - 1.2) * 2.3 * u, y + Math.sin(a - 1.2) * 2.3 * u, x + Math.cos(a - 0.06) * 2.3 * u, y + Math.sin(a - 0.06) * 2.3 * u, px, py)
            else c.moveTo(px, py)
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
      for (let y = y0 + sp * 0.6, r = 0; y < y0 + h + 2 * u; y += sp * 1.25, r++)
        for (let x = x0 + (r % 2 ? sp * 0.75 : 0); x < x0 + w + 2 * u; x += sp * 1.5) {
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

/** ceketin dış yolu: yandan sırt kürek kemiğinde yuvarlak, belde içeri çukur, göğüs önde; tahta gibi düz inmez (gövde dolgusu ve gövdeye düşen gölgelerin kırpması aynı yolu kullanır) */
const TORSO: Morph = {
  ops: 'MQQQQQQQ',
  side: [-8.5, -25, 0, -28.5, 8.5, -25, 12.8, -15, 9.8, 0.6, 10.9, 2.2, 10.2, 2.4, 0, 4, -10.4, 2, -11, 1, -10.2, -0.2, -8.7, -6.6, -10, -12.6, -11.5, -19.6, -8.5, -25],
  front: [-9.4, -21.4, 0, -29.8, 9.4, -21.4, 7.6, -9.6, 9.8, 0, 10.8, 2, 10, 2.8, 0, 4.8, -10, 2.8, -10.8, 2, -9.8, 0, -8.7, -4.8, -8.6, -10.2, -8.5, -15.5, -9.4, -21.4],
}
/** göğüs dönünce yandan ön kenar, önden bütün omuz hattı kayar (etek ucu geride kalır) */
const TORSO_TURN = [0, 0, 0.5, 0, 0.6, 0, 1, 0, 0.6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -0.2, 0, -0.2, 0, -0.2, 0, 0, 0]
const TORSO_FRONT_TURN = [0.8, 0, 0.8, 0, 0.8, 0, 0.3, 0, -0.3, 0, -0.4, 0, -0.4, 0, -0.4, 0, -0.4, 0, -0.4, 0, -0.3, 0, 0, 0, 0.28, 0, 0.55, 0, 0.8, 0]
const TORSO_LIFT = TORSO_TURN.map((v) => -v)
const TORSO_FRONT_LIFT = TORSO_FRONT_TURN.map((v) => -v)
const TORSO_M: Morph = { ...TORSO, lift: TORSO_LIFT }
const TORSO_FM: Morph = { ...TORSO, lift: TORSO_FRONT_LIFT }
function torsoPath(c: CanvasRenderingContext2D, x: number, y: number, turn: number, yaw = 0) {
  morph(c, yaw > 0.5 ? TORSO_FM : TORSO_M, yaw, x, y, turn * 1.3)
  c.closePath()
}

/**
 * Gövdeye düşen gölgeler (14 Aralık 2026, kullanıcı: karakter kâğıt gibi duruyor): katmanlar arasında mesafe olduğunu
 * gösterir. Yakın kolun ceket üstüne düşen gölgesi (ışık sol üstten: sağ alta kayık), ceket yoluna kırpılır.
 */
function armShadow(c: CanvasRenderingContext2D, x: number, y: number, turn: number, sx: number, sy: number, a1: number, a2: number, reach: number, yaw: number, bodyYawK: number) {
  const j = armJoint(sx, sy, a1, a2, reach, yaw, -1)
  const o = 2.4 * mix(1, lit, yaw)
  c.save()
  c.beginPath()
  torsoPath(c, x, y, turn, bodyYawK)
  c.clip()
  c.beginPath()
  c.moveTo(sx + o + (j.kx - sx) * 0.4, sy + 1.6 + (j.ky - sy) * 0.4)
  c.lineTo(j.kx + o, j.ky + 1.6)
  c.lineTo(j.ex + o, j.ey + 1.6)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.strokeStyle = CAST
  c.lineWidth = 8.6
  c.stroke()
  c.restore()
}

const COLLAR: Morph = { ops: 'MQLQ', side: [-6.5, -26.6, 0, -30.4, 7.4, -26.4, 7.8, -23.6, 0, -26.4, -6.8, -23.8], front: [-6.6, -26.8, 0, -29.6, 6.6, -26.8, 7.4, -23.2, 0, -25.2, -7.4, -23.2], lift: [0, 0, 0, 0, -0.5, 0, -0.5, 0, 0, 0, 0, 0] }
const POCKET: Morph = { ops: 'MLLQ', side: [-7.4, -10.4, -0.6, -10.6, -1, -8.4, -4, -7.4, -7.2, -8.2], front: [-7.6, -9.6, -2.4, -9.2, -2.5, -7, -5, -6.2, -7.5, -7.3] }
const HEM: Morph = { ops: 'MLQQ', side: [-10.6, -2, 10.8, -2, 10.9, 2, 10.2, 2.4, 0, 4, -10.4, 2], front: [-10, -1.4, 10, -1.4, 10.8, 2, 10, 2.8, 0, 4.8, -10, 2.8] }

function drawTorso(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, turn = 0, yaw = 0) {
  // ceket: omuzdan bele hafif daralan yuvarlak gövde, göğüs biraz önde; etek kalçada hafifçe açılır.
  // turn: göğsün dönüşü (yakın omuz öne +): ön kenar ve önteki ayrıntılar (fermuar, yaka, cep) kayar
  const f = turn * 1.3
  const body = () => torsoPath(c, x, y, turn, yaw)
  /** yandaki ve öndeki yer; göğüs dönünce üstteki parçalar etekten çok kayar */
  const X = (a: number, b: number) => x + mix(a, b, yaw)
  /** kumaş çizgisi: yandaki eğriden öndekine */
  const crease = (a: readonly number[], b: readonly number[], w: number, color: string) => {
    if (w > 0.05) fine(c, X(a[0], b[0]), y + mix(a[1], b[1], yaw), X(a[2], b[2]), y + mix(a[3], b[3], yaw), X(a[4], b[4]), y + mix(a[5], b[5], yaw), w, color)
  }
  blob(c, body, s.coat, { color: s.coatS, dx: -3.2, dy: -1, rimless: true })
  if (s.pat && s.patC) drawPattern(c, s.pat, s.patC, x - 12, y - 29, 25, 34, 1, body)
  const fz = f * (1 - yaw * 0.2)
  const fb = f * (1 - yaw * 1.3)
  // gömlek açıklığı ve yaka
  c.beginPath()
  c.moveTo(X(1.5, -3.6) + fz, y - 25)
  c.lineTo(X(7.5, 3.6) + fz, y - 25)
  c.lineTo(X(5.5, 0) + fz, y - 12 - 2.4 * yaw)
  c.closePath()
  c.fillStyle = s.shirt
  c.fill()
  c.strokeStyle = line()
  c.lineWidth = inkW * 0.45
  c.lineJoin = 'round'
  c.stroke()
  // ön kapama: yakadan eteğe inen fermuar (ince hat + çekeceği)
  fine(c, X(5.5, 0) + fz, y - 12 - 2.4 * yaw, X(6.8, 0.3) + f * (1 - yaw), y - 5, X(5.8, 0) + fb, y + mix(2.4, 3.6, yaw), inkW * 0.3, line())
  c.setLineDash(SEAM_DASH)
  band(c, X(4.7, -1) + fz, y - 11.6 - 2 * yaw, X(5.9, -0.7) + f * (1 - yaw), y - 5, X(5, -1) + fb, y + mix(1.8, 3, yaw), 0.5, s.coatS)
  c.setLineDash(NO_DASH)
  // çekecek: yandan yakın kolun kenarında ışık lekesi gibi durmasın
  if (yaw > 0.1) stroke(c, [X(6.4, 0.5) + fz, y - 11.4 - 2 * yaw, X(6.9, 0.7) + fz, y - 9.2 - 2 * yaw], clamp01((yaw - 0.1) * 5), '#d8d2c4', false)
  // dik yaka: boynu saran kalkık kenar
  blob(c, () => morph(c, COLLAR, yaw, x, y, f), s.coat)
  crease([-6, -24.6, 0, -27.4, 7.2 + f * 0.5, -24.4], [-6.8, -24.2, 0, -26.4, 6.8, -24.2], 1.1, s.coatS)
  crease([-5.6, -26.7, -1, -28.8, 4, -27.6], [-5, -27, 0, -28.6, 5, -27], 0.8, RIM)
  // yan cep: kapaklı, dikişli; önden öbür yanda eşi kenardan açılır
  const pf = mix(f * 0.6, f * 0.1, yaw)
  const pocket = () => {
    blob(c, () => morph(c, POCKET, yaw, x + pf, y), s.coat)
    crease([-6.8 + pf, -8.9, -4 + pf, -8.2, -1.4 + pf, -9], [-7 + pf, -7.9, -5 + pf, -7, -3 + pf, -7.7], 0.9, s.coatS)
  }
  pocket()
  const open = smooth(clamp01((yaw - 0.45) / 0.45))
  if (open > 0.05) {
    c.save()
    c.translate(x + 9.6 * (1 - open), 0)
    c.scale(-open, 1)
    c.translate(-x, 0)
    pocket()
    c.restore()
  }
  // etek ucu: ribanalı bant (kumaş dokusu), ceketin alt kenarını izler
  c.beginPath()
  morph(c, HEM, yaw, x - f * 0.5 * yaw, y)
  c.closePath()
  c.fillStyle = 'rgba(40,20,50,0.16)'
  c.fill()
  c.beginPath()
  for (let i = -8; i <= 8; i += 2) {
    const sag = yaw * (1 - (i * i) / 81)
    c.moveTo(x + i * (1 + 0.08 * yaw) - f * 0.5 * yaw, y - 1.6 + sag)
    c.lineTo(x + i * (1 + 0.08 * yaw) - f * 0.5 * yaw + 0.2, y + 2.2 + sag * 1.4)
  }
  c.strokeStyle = 'rgba(40,20,50,0.18)'
  c.lineWidth = 0.5
  c.stroke()
  // etek dikişi; kapitone montta (Uktun) iki dilim dikişi
  crease([-9, -1.2, -1, 1, 5.8, -0.4], [-9.6, -1.2, 0, 0.6, 9.6, -1.2], 0.9, s.coatS)
  if (s.quilt) {
    crease([-10.2, -8.6, -2, -6.4, 5.8 + f * 0.6, -8], [-9.2, -11.4, 0, -9.4, 9.2, -11.4], 0.9, s.coatS)
    crease([-10.4, -16, -2, -14, 5.4 + f * 0.6, -15.4], [-9.2, -17.4, 0, -15.2, 9.2, -17.4], 0.9, s.coatS)
  }
  // kumaş kıvrımları: koltuk altından bele inen çekme kıvrımı, sırtta bel büzgüsü, etekte iki kısa kırışık
  crease([2.6 + f * 0.4, -21.4, 1.4, -17, 3.2 + f * 0.3, -13.4], [7.2, -19.6, 5.4, -17.4, 5, -14.4], 0.75 * (1 - yaw), s.coatS)
  crease([-10, -4.4, -8.2, -3.2, -6.4, -4.2], [-9.4, -4, -7.8, -2.8, -6, -3.2], 0.8, s.coatS)
  // ışık ceketin ışığa bakan kenarını izler, bele inerken incelip kaybolur (önden o kenar kolun ardındadır)
  if (yaw < 0.7) fine(c, x - 7.6, y - 23, x - 10.2, y - 14, x - 8.6, y - 5, 1.7 * (1 - yaw / 0.7), s.coatL)
}

// Aynı anda bir karakter boyanır. Kurdele her kare on yeni nokta ayırmasın.
const scarfPoints = Array.from({ length: 10 }, (): [number, number] => [0, 0])

/**
 * Atkı. Arka uç ensedeki düğümden çıkan bir kurdeledir: dururken sırta sarkar ve hafifçe salınır, koşarken geriye
 * uzanıp dalga dalga çırpınır (dalga düğümden uca doğru yürür), düşerken yukarı savrulur. lift: -1 aşağı .. 1 yukarı.
 */
const WRAP: Morph = {
  ops: 'MQQQQQQ',
  side: [-7.4, -30.6, 0.6, -27.8, 8, -30, 11, -28, 9.8, -24, 7, -20.4, 1, -20.6, -4.6, -21, -8.4, -24.2, -9.4, -26, -9, -28, -8.6, -29.6, -7.4, -30.6],
  front: [-7.8, -29.8, 0, -25.6, 7.8, -29.8, 11, -27.8, 9.6, -24, 6.6, -19.4, 0, -19.2, -6.6, -19.4, -9.6, -24, -10.6, -26, -9.6, -28.2, -9, -29.4, -7.8, -29.8],
}
/** üst kat: önde öbürünün üstüne biner */
const WRAP_TOP: Morph = {
  ops: 'MQQQQ',
  side: [-7.4, -30.6, 0.6, -27.8, 8, -30, 10.4, -28.6, 10, -26.4, 4, -22.6, -2, -24.2, -7, -25.6, -9.2, -28.2, -8.6, -29.6, -7.4, -30.6],
  front: [-7.8, -29.8, 0, -25.6, 7.8, -29.8, 10.4, -28.2, 9.8, -26.4, 4, -21.8, -2.4, -23.8, -8, -25.4, -10, -27.8, -9, -29.4, -7.8, -29.8],
}
const SCARF_END: Morph = { ops: 'MLLLL', side: [2.5, -24, 6.5, -24, 6.2, -12.6, 4, -14.6, 2, -12.4], front: [-2.5, -22.6, 2.5, -22.6, 3.2, -9.6, 0.2, -11.6, -2.7, -9.2], lift: [0, 0, 0, 0, -1, 0, -1, 0, -1, 0] }

function drawScarf(c: CanvasRenderingContext2D, flat: CanvasRenderingContext2D, s: Skin, x: number, y: number, t: number, flow: number, lift: number, yaw: number, tail: boolean, over: boolean, trail: number) {
  if (tail) scarfTail(c, s, x, y, t, flow, lift, trail)
  else scarfWrap(flat, s, x, y, t, flow, yaw, over)
}

/** ensedeki düğümden arkaya uçan uç */
function scarfTail(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, t: number, flow: number, lift: number, trail: number) {
  const ox = x - 6
  const oy = y - 24.5
  // flow: 0 sarkık .. 1 koşu .. 1,4 dash; ara değerler sürekli (oyunda gecikmeli izler: render.ts heroAnim)
  const f = Math.max(0, Math.min(1, flow))
  const over = Math.max(0, Math.min(0.4, flow - 1))
  // Dash'te gövde öne yatar: atkı gövdeye göre aşağı iner ki dünyada yukarı dikilmesin, gidişin tersine aksın.
  // Rüzgâr dururken de rengi görünür kılar. Sıçrayışta atkı arkada kalır, hareket yönünü kapatmaz.
  const long = s.back === 'long' || s.back === 'tail' || s.back === 'braid' || s.back === 'pigtails'
  const breeze = Math.sin(t * 2.6)
  const ex0 = (-(long ? 20 : 14) - Math.abs(lift) * 6 + 1.8 * breeze) * (1 - f) - (long ? 37 : 30) * f * (1 + over * 0.32)
  const ey0 = (12 - lift * 18 + 2.3 * breeze) * (1 - f) + (1 - lift * 13) * f + Math.max(0, over - 0.22) * 178 * (1 - Math.max(0, Math.min(1, lift)))
  const ct = Math.cos(trail)
  const st = Math.sin(trail)
  const ex = ex0 * ct - ey0 * st
  const ey = ex0 * st + ey0 * ct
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
  band(c, a2[0] - nx, a2[1] - ny, (a2[0] + b2[0]) * 0.5, (a2[1] + b2[1]) * 0.5, b2[0] + nx, b2[1] + ny, 1.15, 'rgba(255,243,205,0.65)')
}

/** boynu saran sargı ve göğse düşen uç: önden sargı bir halka gibi sarkar, ucu ortadan (ışık yanının tersine hafif kayık) iner */
function scarfWrap(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, t: number, flow: number, yaw: number, over: boolean) {
  const f = Math.max(0, Math.min(1, flow))
  // adımla hafifçe sallanır
  const sw = Math.sin(t * 13 + 1.3) * 1.1 * f + Math.sin(t * 2.6 + 1.3) * 0.3 * (1 - f)
  const o = x + 1.8 * lit * yaw
  const end = () => {
    blob(c, () => morph(c, SCARF_END, yaw, o, y, sw), s.scarf)
    stroke(c, [o + mix(5.6, 1.5, yaw), y - 22.6, o + mix(5.3, 1.9, yaw) + sw, y - mix(14.6, 11.8, yaw)], 1.3, s.scarfS, false)
    if (yaw > 0.5) band(c, o - 2.4 + sw * 0.8, y - 12.6, o + 0.2 + sw * 0.8, y - 13.4, o + 2.9 + sw * 0.8, y - 13, 1.1 * yaw, 'rgba(255,243,205,0.65)')
  }
  // uç sargının altından çıkar; sargı kalkan kolun üstüne yinelenirken uç bir daha çizilmez
  if (!over) end()
  // iki kat: alttaki gölgede, üstteki onun üstüne çapraz biner; kıvrımlar düğüme doğru toplanır
  blob(c, () => morph(c, WRAP, yaw, x, y), s.scarfS)
  c.beginPath()
  morph(c, WRAP_TOP, yaw, x, y)
  c.closePath()
  c.fillStyle = s.scarf
  c.fill()
  if (detail) knit(c, s, x, y, yaw)
  fine(c, x + mix(-9.2, -10, yaw), y - 28.2, x + mix(-1, 0, yaw), y - mix(21.2, 20.4, yaw), x + mix(10, 9.8, yaw), y - 26.4, 1.1, edgeOf(s.scarf))
  fine(c, x + mix(-7.4, -7.8 * lit, yaw), y - 28.6, x + mix(-4, -4.4 * lit, yaw), y - 26.4, x + mix(1.4, 0.6 * lit, yaw), y - 26, 1.3, GLINT)
  if (lod) {
    fine(c, x - 6.4, y - 26.8, x, y - 24, x + 5.4, y - 26, 0.8, s.scarfS)
    fine(c, x - 7, y - 23.6, x - 2, y - 20.6, x + 3.4, y - 21.2, 0.9, s.scarf)
  }
}

/** `lash`: kirpiğin boyu ve yanı (+ sol uçta, - sağ uçta, 0 yok); `ahead`: bakışın öne kayması (yandan 1, tam önden 0) */
function eye(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, w: number, blink: boolean, happy: boolean, lash: number, ex: Expr = 'ozgun', gaze = 0, ahead = 1) {
  const ld = lash < 0 ? -1 : 1
  const ll = Math.abs(lash)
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
      c.moveTo(x - (w + 0.2) * ld, y + 1.6)
      c.lineTo(x - (w + 0.2 + 1.4 * ll) * ld, y + 1.6 - 1.2 * ll)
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
      c.moveTo(x - w * ld, y + 0.5)
      c.lineTo(x - (w + 1.3 * ll) * ld, y + 0.5 + ll)
    }
    c.strokeStyle = INK
    c.lineWidth = 1.2
    c.stroke()
    return
  }
  // küçük badem göz (videodaki gibi sade): koyu iris, minik parıltı, ince üst kapak. Şaşkında iri ve yuvarlak,
  // neşelide biraz dolgun; bakış irisi göz içinde kaydırır
  // yandan (`side`) iris daralır, kapak önde dik, arkada göz köşesine iner
  const side = ahead * ahead
  const rx = w * (ex === 'saskin' ? 0.72 : 0.66) * (1 - 0.2 * side)
  const ry = happy ? 3.2 : ex === 'saskin' ? 3.5 : 3.1
  const gx = w * 0.12 * ahead + gaze * w * 0.22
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
  // yaşlı göz: kapak biraz iner, üstünde ince kat izi kalır
  const sag = s.aged && marks ? 1.5 : 0
  if (sag) {
    c.save()
    c.beginPath()
    c.ellipse(x + gx, y + 0.2, rx + 0.4, ry + 0.4, 0, 0, TAU)
    c.clip()
    c.beginPath()
    c.moveTo(x - w - 2, y - ry - 2)
    c.lineTo(x - w - 2, y - ry * 0.25)
    c.lineTo(x + gx - rx - 0.7, y - ry * 0.25)
    c.quadraticCurveTo(x + gx, y - ry - 1.1 + sag, x + gx + rx + 0.7, y - ry * 0.35)
    c.lineTo(x + w + 2, y - ry - 2)
    c.closePath()
    c.fillStyle = s.skin
    c.fill()
    c.restore()
    fine(c, x + gx - rx - 0.5, y - ry * 0.7, x + gx, y - ry - 1.7, x + gx + rx + 0.5, y - ry * 0.8, 0.6, s.skinS)
  }
  // üst kapak: gözün üstünde ince yay; kadında dış uca doğru akan tek çizgi, ucunda yumuşak kirpik (ayrı çizgi "V" olup kızgın bakıyordu)
  c.beginPath()
  if (lash) {
    const ox = x + gx - (rx + 0.6) * ld
    const top = y - ry - 1.5 - (happy ? 0.4 : 0) + sag
    c.moveTo(x + gx + (rx + 0.3) * ld, y - ry * 0.45)
    c.bezierCurveTo(x + gx + rx * 0.7 * ld, top, x + gx - rx * 0.7 * ld, top, ox, y - ry * 0.3)
    c.quadraticCurveTo(ox - 0.5 * ll * ld, y - ry * 0.14, ox - 1.4 * ll * ld, y - ry * 0.42)
  } else {
    c.moveTo(x + gx - rx - 0.7 - 0.4 * side, y - ry * 0.25 + 0.3 * side)
  c.quadraticCurveTo(x + gx + 0.3 * side, y - ry - (happy ? 1.6 : 1.1) + sag, x + gx + rx + 0.7 - 0.3 * side, y - ry * (0.35 + 0.2 * side))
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
function drawBackHair(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, hf: ReturnType<typeof heroHead>, seat: ReturnType<typeof hatSeat> | null, hair: number, lift: number, t: number, moving: boolean, yaw = 0) {
  c.save()
  if (seat) clipUnderHat(c, hf, seat)
  // Mağaza arka saçı (at kuyruğu, örgü, küt kesim): omuzdan önce, başın arkasında
  drawHairBack(c, s.back ?? 'none', hf, { t, moving, hair, lift }, s, !!seat)
  // arka saç (uzun): omuzların arkasından sırta dökülür, uçları tutam tutam ayrılır; savruldukça uçlar gecikerek izler
  if (s.back === 'long') {
    // Karışım gecikmeli saç hızından gelir. Hız eşiğinde iki ayrı saatin evresi birden atlamaz.
    const fl = clamp01(hair)
    // falling lifts the whole fall of hair off the back and spreads it; rising pulls it down along the spine
    const air = Math.max(0, lift)
    const sw = hair * 4.3 + air * 2.6 + Math.sin(t * 11) * 0.66 * fl + Math.sin(t * 1.7) * 0.24 * (1 - fl)
    // uçların gecikmeli salınımı ve düşerken yukarı kalkışı
    const tp = Math.sin(t * 11 - 1.4) * 1.9 * fl + Math.sin(t * 1.7 - 1.4) * 0.45 * (1 - fl)
    const up = lift * 7 + air * 6 + tp * 0.45
    const locks = () => {
      c.moveTo(hx - 5, hy - 20)
      c.bezierCurveTo(hx - 21.6, hy - 20, hx - 25.4 - sw * 0.4, hy - 2, hx - 22.6 - sw, hy + 14 - up * 0.3)
      c.bezierCurveTo(hx - 22 - sw * 1.4, hy + 21 - up * 0.6, hx - 25.6 - sw * 2 - tp, hy + 27 - up * 0.9, hx - 21.6 - sw * 2.1 - tp, hy + 33 - up)
      c.quadraticCurveTo(hx - 17.4 - sw * 1.7, hy + 30.6 - up * 0.8, hx - 17 - sw * 1.5, hy + 26 - up * 0.6)
      c.quadraticCurveTo(hx - 17.4 - sw * 1.7, hy + 32 - up * 0.8, hx - 12.6 - sw * 1.8 - tp, hy + 36 - up)
      c.quadraticCurveTo(hx - 9 - sw * 1.3, hy + 32 - up * 0.7, hx - 9.6 - sw, hy + 26 - up * 0.5)
      c.quadraticCurveTo(hx - 8.4 - sw * 1.1, hy + 31 - up * 0.6, hx - 4.2 - sw * 1.2 - tp * 0.7, hy + 32 - up * 0.8)
      c.quadraticCurveTo(hx - 1.6 - sw * 0.5, hy + 22 - up * 0.3, hx - 3, hy + 12)
      c.lineTo(hx + 1, hy + 2)
    }
    blob(c, locks, s.hair, { color: s.hairS, dx: -3.2, dy: -1.2 })
    if (yaw) {
      // önden iki yanda daralan saçın ışığı dışına taşmasın
      c.beginPath()
      locks()
      c.closePath()
      c.clip()
    }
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

const mix = (a: number, b: number, k: number) => a + (b - a) * k

/**
 * İki anahtar çizim: aynı noktaların yandaki ve öndeki yeri. Arası yaw kadar kayar, böylece ön görünüş kendi çizimidir (yanın çekiştirilmişi
 * değil) ama dönüşte hiçbir hat atlamaz. Ön anahtar başın ortasına (hx + 1) göre simetriktir: aynalama tam önde olur, saç sıçramaz.
 * Önde yeni çıkan hatların (uzak şakak) yandaki noktaları üst üste durur. `lift`: neşeli yüzde kalkan perçem uçlarının payı.
 */
interface Morph {
  ops: string
  side: readonly number[]
  front: readonly number[]
  lift?: readonly number[]
}
const MV = [0, 0, 0, 0, 0, 0]
function morph(c: CanvasRenderingContext2D, m: Morph, k: number, ox: number, oy: number, fr = 0) {
  let i = 0
  for (const op of m.ops) {
    const n = op === 'B' ? 6 : op === 'Q' ? 4 : 2
    // yandan boyu sıfır olan parça (yalnız önden açılan tutam) çizilmez: köşede iz bırakmasın
    if (!k && i && m.side[i] === m.side[i - 2] && m.side[i + 1] === m.side[i - 1] && m.side[i + n - 2] === m.side[i] && m.side[i + n - 1] === m.side[i + 1]) {
      i += n
      continue
    }
    for (let j = 0; j < n; j++, i++) MV[j] = (j % 2 ? oy : ox) + (k ? mix(m.side[i], m.front[i], k) : m.side[i]) - (fr && m.lift ? m.lift[i] * fr : 0)
    if (op === 'M') c.moveTo(MV[0], MV[1])
    else if (op === 'L') c.lineTo(MV[0], MV[1])
    else if (op === 'Q') c.quadraticCurveTo(MV[0], MV[1], MV[2], MV[3])
    else c.bezierCurveTo(MV[0], MV[1], MV[2], MV[3], MV[4], MV[5])
  }
}

/**
 * Kafatası: yandan yuvarlak, tek akıcı hat (alın, küçük burun, geriye yuvarlanan çene; dudak ve kaş girintisi yok); önden aynı
 * noktalar yuvarlak yüze yatar. Burun `lift` payıdır (`NOSES`): ucu yüzün kenarını geçtiği sürece hattın kendisidir, dönünce içeri kayar.
 */
/** yolcu tam yandan yürürken de yüzü bu kadar oyuncuya döner: iki göz ve yuvarlak yanak görünür (23 Aralık 2026, kullanıcı: sert yan profil "çok kötü") */
const FACE_MIN = 0.4
const FACE_SIDE = [-15, -2, -16, -20, 16, -22.4, 17, -7, 16.8, -5, 14.8, -4, 14.4, -2, 14.1, -0.4, 16.8, 1, 18, 3.2, 18.8, 4.8, 18.7, 6.2, 18, 7.2, 17.4, 8.2, 16.6, 9, 15.7, 9.7]
const SKULL = {
  ops: 'MBBBBBBBB',
  side: [...FACE_SIDE, 14.9, 10.2, 14.4, 11.2, 13.7, 12.1, 12.2, 14.2, 9.8, 15.8, 6.8, 16, 1.6, 16.2, -13, 10.6, -15, -2],
  front: [-14.8, -3, -16.4, -21.6, 18.4, -21.6, 16.8, -3, 16.9, -1.33, 16.77, 0.31, 16.44, 1.88, 16.1, 3.45, 15.57, 4.96, 14.88, 6.37, 14.19, 7.78, 13.33, 9.08, 12.35, 10.25, 11.37, 11.42, 10.26, 12.44, 9.05, 13.3, 7.85, 14.15, 6.55, 14.82, 5.2, 15.29, 3.84, 15.75, 2.43, 16, 1, 16, -7.6, 16, -15.4, 7, -14.8, -3],
}
/** dolgun yanaklı, geniş çene */
const SKULL_WIDE = {
  ops: 'MBBBBBBBB',
  side: [...FACE_SIDE, 15.1, 10.4, 14.8, 11.6, 14.2, 12.6, 12.9, 15, 10.2, 16.8, 7, 16.9, 1.6, 17.1, -13.6, 12, -15, -2],
  front: [-14.8, -3, -16.4, -21.6, 18.4, -21.6, 16.8, -3, 17.1, -1, 17.17, 0.88, 17.02, 2.62, 16.87, 4.36, 16.51, 5.96, 15.95, 7.41, 15.39, 8.87, 14.63, 10.17, 13.7, 11.3, 12.77, 12.43, 11.66, 13.4, 10.39, 14.19, 9.11, 14.97, 7.69, 15.57, 6.11, 15.98, 4.54, 16.39, 2.83, 16.6, 1, 16.6, -10, 16.6, -16.6, 9, -14.8, -3],
}
/** ince, uzun çene */
const SKULL_LEAN = {
  ops: 'MBBBBBBBB',
  side: [...FACE_SIDE, 14.7, 10.4, 14, 11.8, 13.2, 12.9, 11.6, 15.2, 9.6, 17, 6.8, 17.1, 2, 17.2, -12, 10.4, -15, -2],
  front: [-14.8, -3, -16.4, -21.6, 18.4, -21.6, 16.8, -3, 16.67, -1.43, 16.31, 0.17, 15.78, 1.76, 15.25, 3.35, 14.55, 4.92, 13.73, 6.41, 12.9, 7.91, 11.95, 9.33, 10.93, 10.62, 9.9, 11.92, 8.8, 13.08, 7.67, 14.05, 6.55, 15.03, 5.4, 15.81, 4.27, 16.36, 3.14, 16.9, 2.03, 17.2, 1, 17.2, -5.2, 17.2, -14, 6.4, -14.8, -3],
}
/**
 * Burun biçimi: profil hattına eklenen pay (burun kökü tutamağı, sırt tutamağı, uç, uç altı, burun altı tutamağı; x, y) ve önden kanat
 * genişliği. Hepsi küçük ve yuvarlak uçlu: çıkıntı en çok 3 birim (23 Aralık 2026, kullanıcı: "burunlar çok uzun"). düz; kalkık: ucu yukarıda;
 * kemerli: sırtı dolgun; yuvarlak: dolgun uç.
 */
const NOSES = {
  duz: { d: [0, 0.6, 0.5, 0.5, 1.4, -0.1, 2.5, -0.3, 2.3, 0.9], w: 1 },
  kalkik: { d: [-0.2, 0.7, 0.4, 0.7, 1.3, -0.7, 2.4, -1.2, 2.1, 0.4], w: 0.9 },
  kemerli: { d: [0.4, 0.2, 0.6, 0.1, 1.7, -0.6, 2.7, -0.4, 2.5, 0.9], w: 1.05 },
  yuvarlak: { d: [0, 0.7, 0.4, 0.3, 1.6, -0.5, 3, -0.3, 2.8, 1.1], w: 1.25 },
} as const
type Nose = keyof typeof NOSES
/** çene × burun: kafatası hattı önceden kurulur, kare başına nesne ayrılmaz */
const withNoses = (m: Morph): Record<Nose, Morph> => {
  const of = (n: Nose): Morph => ({ ...m, lift: m.side.map((_, i) => (i >= 14 && i < 24 ? -NOSES[n].d[i - 14] : 0)) })
  return { duz: of('duz'), kalkik: of('kalkik'), kemerli: of('kemerli'), yuvarlak: of('yuvarlak') }
}
const SKULLS = [withNoses(SKULL_LEAN), withNoses(SKULL), withNoses(SKULL_WIDE)]
/** iki gözün yeri: uzak göz burun kökünün ardından çabuk çıkar, üç çeyrekte yüz hattına yapışmaz (kaş, gözlük ve yüz parçası da bunları izler) */
const farTurn = (yaw: number) => 1 - Math.pow(1 - yaw, 1.4)
const nearEyeX = (yaw: number) => mix(8.4, -4.8, yaw)
const farEyeX = (yaw: number) => mix(15.6, 6.8, farTurn(yaw))
/** iki gözün ortası ve burun ucu: uç yüzden öndedir, dönerken gözlerden hızlı kayar; hattın dışından içeri girer, tam önde ortada */
const faceMid = (yaw: number) => (nearEyeX(yaw) + farEyeX(yaw)) / 2
const noseX = (yaw: number) => faceMid(yaw) + 6.8 * (1 - smooth(clamp01(yaw / 0.75)))
/** burnun profil hattından taşan payı: koşu ve zıplama açılarında (0,06-0,3) hâlâ hattadır, üç çeyrekte içeridedir */
const noseOut = (yaw: number) => 1 - smooth(clamp01(yaw / 0.38))
/** alna düşen saç gölgesi: perçemli ve öbür saçlar */
const BROW_SHADE: Morph = {
  ops: 'MLLQQL',
  side: [-2, -12.5, 15.2, -12, 15.5, -8.8, 7, -10.8, -1, -8.6, -4.6, -4, -5.6, 1.6, -7.4, 1],
  front: [-12.6, -14, 14.6, -14, 13.8, -7.6, 1, -15, -11.8, -7.6, -12.2, -2, -12, 2, -14, 2],
}
const FRINGE: Morph = {
  ops: 'MBBQQQQQQQQQQQ',
  side: [-15.5, 5, -21, -14, -8, -28, 5, -25, 13, -24, 19, -17, 18.4, -10.5, 18.4, -10.5, 18.4, -10.5, 18.4, -10.5, 18.4, -10.5, 18.4, -10.5, 18.4, -10.5,
    18.8, -9.6, 16.4, -9.4, 15, -12.4, 11.4, -13.8, 11, -11.4, 8, -10.6, 6.4, -13.6, 1, -14.6, -3.6, -9.6, -4.4, -2, -3.8, 5, -5.6, 10.5, -8.4, 5, -8, -1.6, -12.4, -3.4, -13.6, 5.6],
  front: [-16.4, 6, -21.4, -13, -13.6, -26.4, 1, -26.4, 15.6, -26.4, 23.4, -13, 18.4, 6, 18, 9.4, 15.6, 11.6, 16, 2, 14, -6.6, 12.8, -12.4, 9.8, -15,
    9, -12, 5.4, -10.4, 4, -13.4, 1, -16.6, -2, -13.4, -3.4, -10.4, -7, -12, -7.8, -15, -10.8, -12.4, -12, -6.6, -14, 2, -13.6, 11.6, -15, 9.4, -15.6, 8, -16, 7, -16.4, 6],
  lift: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0, 1, 0, 0.7, 0, 0.5, 0, 1, 0, 1, 0, 0.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
}
/** omuza dökülen saçın önü: dolgun üç tutam perçem ve yüzü çerçeveleyip kulağı örten yan tutam (29 Aralık 2026, kullanıcı: "saçı kötü duruyor") */
const FRINGE_LONG: Morph = {
  ops: 'MBBQQQQQQQQQQQQ',
  side: [-16.17, 8, -22.57, -13, -10.67, -28.4, 2.67, -26.73, 12.67, -26.73, 17.9, -24.6, 18.2, -22, 17.9, -19.4, 16.6, -17.6, 16.2, -16, 14.9, -12.4, 13, -12.23, 12.07, -12.6, 12, -9.93, 9.07, -6.03, 11.07, -11.07, 9.33, -11.8, 7.93, -7.73, 2.93, -4.37, 6.33, -10.6, 4.6, -10.6, 2.33, -6.4, 0.93, 0, 1.07, 7.33, 0.6, 15.67, -5.6, 11.27, -6.47, 4.67, -7.73, 14.93, -13.6, 21.8, -16.2, 15.13, -16.17, 8],
  front: [-17, 8, -22.4, -13, -14, -27.4, 1, -27.4, 16, -27.4, 24.4, -13, 19, 8, 19.6, 13, 16.4, 16.5, 16.6, 4, 14.4, -5, 13, -10.4, 10.4, -12.6, 9, -8.6, 5.4, -5.9, 2.4, -9.4, 1, -12.8, -0.4, -9.4, -3.4, -5.9, -7, -8.6, -8.4, -12.6, -11, -10.4, -12.4, -5, -14.6, 4, -14.4, 16.5, -15.6, 15.6, -16.3, 14, -16.9, 12.6, -17.1, 11.3, -17.2, 9.8, -17, 8],
  lift: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0, 1, 0, 0.6, 0, 0, 0, 0.6, 0, 1, 0, 0.6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
}
/** `FRINGE_LONG` içindeki teller: perçem aralarından ayrıma, yan tutamda aşağı; [yandan, önden, kalınlık, ışık mı] */
const LONG_STRANDS: ReadonlyArray<readonly [readonly number[], readonly number[], number, boolean]> = [
  [[11.4, -12.6, 11.4, -17.6, 7.6, -21.4], [10.4, -12.6, 10, -18, 5.4, -21.6], 0.9, false],
  [[6, -12.2, 5.4, -17.4, 2, -21.4], [1, -12.8, 1, -17, 1, -21], 0.8, false],
  [[-0.6, -11.4, -1.6, -16.8, -4.6, -20.6], [-8.4, -12.6, -8, -18, -3.4, -21.6], 0.9, false],
  [[-8.4, 10, -10.8, -2, -7.4, -13.4], [-14.6, 9, -15.4, -2, -12, -13], 0.9, false],
  [[-13.6, 6, -17, -6, -12.4, -16], [-15.8, 8, -17.6, -4, -13.6, -15], 1.2, true],
]
const CURLY: Morph = {
  ops: 'MQQQQQQQQQQQQQQ',
  side: [-15, 2.5, -20.5, -3, -17.4, -9.6, -20, -17, -12.4, -20, -10.4, -26.6, -3, -24.4, 2, -29, 8, -24.8, 14.4, -26.4, 16.6, -20.4, 21.4, -16.4, 18.2, -12, 18.2, -12, 18.2, -12, 18.2, -12, 18.2, -12,
    16, -9.8, 12.6, -12, 10, -9.8, 6, -12, 2, -10.4, -2, -12.4, -6, -8.4, -7.6, -2.6, -12.6, -3.6, -13.6, 2.8, -14, 5, -15, 2.5],
  front: [-15.4, 3, -20.6, -2, -17.8, -8.6, -21.4, -15.6, -14, -19.6, -12.4, -26, -5.4, -24.8, 1, -30, 7.4, -24.8, 14.4, -26, 16, -19.6, 23.4, -15.6, 19.8, -8.6, 22.6, -2, 17.4, 3, 14.2, 4.6, 14.2, -2,
    14.6, -8, 10, -10.4, 7.6, -7.8, 4.4, -10.8, 1, -8.4, -2.4, -10.8, -5.6, -7.8, -8, -10.4, -12.6, -8, -12.2, -2, -12.2, 4.6, -15.4, 3],
}
/** bukle kıvrımları: yandaki x, y, yarıçap, öndeki x */
const CURLS = [[-11, -16, 3.4, -9], [-1.6, -20.4, 3.6, 1], [8.4, -20.6, 3.4, 10.6], [-13.4, -5.4, 2.8, -15.2], [14.4, -15.4, 2.6, 16.6], [-5.4, -13.4, 2.6, -4], [3.6, -15, 2.4, 5.6]]
/** kılığın kendi şapkasının altında kalan saç */
const HAT_HAIR: Morph = {
  ops: 'MBLQQQQQLQQ',
  side: [-15.5, 4, -19.6, -8, -13, -19, 1, -18.5, 15, -14.5, 15, -14.5, 15, -14.5, 15, -14.5, 15, -14.5, 12, -13.5, 7, -12, 2, -14.5, -2, -11, -5.5, -7, -7, -1, -7.8, 1.6, -9.6, -4.2, -13.4, 0.4, -13.9, 4.6, -12.8, 8, -15.5, 4],
  front: [-15, 4, -19, -8, -15, -19, 1, -18.5, 18.6, -13, 19.6, -3, 17, 4, 15.2, 3, 14.2, -3.4, 13.6, -10, 8.4, -11, 1, -13.4, -6.4, -11, -11.6, -10, -12.2, -3.4, -12.8, 1, -13, 2.4, -13.4, 3.2, -14.2, 4, -15, 4],
}
const QUIFF: Morph = {
  ops: 'MBQQQQQQQQQLQQ',
  side: [-15.5, 4, -20, -12, -13, -25.5, -1.4, -23.6, 2.4, -28.8, 7.6, -24.2, 12.4, -27.6, 14.8, -21.8, 20, -20.4, 18.4, -14.4, 19.6, -11.8, 16.5, -10.8, 16.5, -10.8, 16.5, -10.8,
    12, -13.8, 7, -12.2, 7, -12.2, 7, -12.2, 2, -14.6, -2, -11, -5.5, -7, -7, -1, -7.8, 1.6, -9.6, -4.2, -13.4, 0.4, -13.9, 4.6, -12.8, 8, -15.5, 4],
  front: [-15, 4, -20, -11, -16, -23, -9, -23.6, -5, -28.8, 1, -25.6, 7, -28.8, 11, -23.6, 19.6, -22.6, 19, -8, 19, -1, 17, 4, 15, 2, 14.2, -4,
    13.8, -10, 9.4, -11.6, 5, -13.6, 1, -10.4, -3, -13.6, -7.4, -11.6, -11.8, -10, -12.2, -4, -12.8, 1, -13, 2.4, -13.4, 3.2, -14.2, 4, -15, 4],
}
const MESSY: Morph = {
  ops: 'MQLQLQLQLQLQLQLQQQLQQLQQLQQ',
  side: [-15.5, 4, -19, -3, -18.6, -8, -23, -11.6, -18.4, -13.6, -17, -17, -19.4, -23.4, -13, -21.6, -10.4, -23, -10.6, -30.4, -5, -25.6, -1.6, -25.6, 2.4, -32.2, 5, -26, 8, -25,
    14.4, -29, 13.6, -23, 15.6, -21, 22.4, -20.4, 18, -17, 18.6, -13.6, 18.2, -10.6, 18.2, -10.6, 18.2, -10.6, 18.2, -10.6, 18.2, -10.6, 15.6, -12.4, 13.6, -12.2, 11.4, -10.4, 9.6, -13.4, 6.4, -12.8,
    2, -14.6, -2, -11, -2, -11, -2, -11, -2, -11, -5.5, -7, -7, -1, -7.8, 1.6, -9.6, -4.2, -13.4, 0.4, -13.9, 4.6, -12.8, 8, -15.5, 4],
  front: [-15, 4, -18, -2, -17.8, -7, -22, -10.4, -17.8, -12.6, -16.6, -16, -19.8, -22, -13.4, -20.8, -10.6, -22.6, -11.4, -29.6, -5.4, -25.6, -2.6, -25.6, 1, -32, 4.6, -25.6, 7.6, -25,
    13.4, -29.6, 12.6, -22.6, 18.6, -16, 24, -10.4, 20, -7, 19.4, -4, 19, -1, 18.4, 2, 17, 4, 15, 2, 14.2, -4, 13.2, -9, 11, -11.6, 7.6, -7.8, 6, -11.4, 3, -12.8,
    1, -13.4, -1, -12.8, -4, -11.4, -5.6, -7.8, -9, -11.6, -11.2, -9, -12.2, -4, -12.8, 1, -13, 2.4, -13.4, 3.2, -14.2, 4, -15, 4],
}
const WAVE: Morph = {
  ops: 'MQQQQQQQQQQQQQQQLQQ',
  side: [-15.5, 4, -20.4, -2, -18.8, -8, -22.8, -13, -18.6, -18.4, -17.4, -25.4, -10, -24.8, -5, -29.6, 1, -25.8, 7, -29.2, 11.6, -24.6, 18.2, -24.4, 18.8, -18, 22, -13.6, 18.8, -10.4, 18.8, -10.4, 18.8, -10.4, 18.8, -10.4, 18.8, -10.4,
    17.2, -8.8, 15.2, -10.4, 13.4, -12.8, 10.2, -11.6, 6, -14.4, 2, -12.4, 2, -12.4, 2, -12.4, -2, -12.6, -4, -8, -6, -4, -7, -1, -7.8, 1.6, -9.6, -4.2, -13.4, 0.4, -13.9, 4.6, -12.8, 8, -15.5, 4],
  front: [-15, 4, -19.4, -1, -17.6, -7, -22, -12, -17.4, -17.6, -17, -25, -9.4, -24.8, -5, -29.8, 1, -26.2, 7, -29.8, 11.4, -24.8, 19, -25, 19.4, -17.6, 24, -12, 19.6, -7, 21.4, -1, 17, 4, 15, 2, 14.2, -4,
    13.4, -11, 9.8, -12, 8.6, -8, 5, -8.6, 2.6, -9.4, 1, -12.8, -0.6, -9.4, -3, -8.6, -6.6, -8, -7.8, -12, -11.4, -11, -12.2, -4, -12.8, 1, -13, 2.4, -13.4, 3.2, -14.2, 4, -15, 4],
}
const SIDE_PART: Morph = {
  ops: 'MLQLBBQQQQQQQLQQ',
  side: [-15.5, 4, -18.2, 2.6, -17.4, 0.4, -17.8, -1.4, -20, -2.6, -21, -14, -12, -26, 2, -25.4, 12.6, -25.4, 20.6, -19.6, 19.6, -12.6, 19.2, -9.8, 16.8, -9.6, 16.8, -9.6, 16.8, -9.6, 16.4, -11.8, 14.4, -12.4,
    13.4, -10.6, 11.4, -10.6, 10.6, -13.2, 8.4, -13.4, 2, -14.2, -2, -11, -5.5, -7, -7, -1, -7.8, 1.6, -9.6, -4.2, -13.4, 0.4, -13.9, 4.6, -12.8, 8, -15.5, 4],
  front: [-14.6, 6, -16.4, 5, -16.2, 2.4, -17, 0.6, -18.2, -0.6, -21, -16, -13, -26.2, 1, -26.2, 15, -26.2, 23, -16, 20.2, -0.6, 18.4, 2.4, 16.6, 6, 15.6, 0.6, 14.8, -6, 13.4, -9.8, 10.2, -10.8,
    4.4, -12.2, 1, -16.6, -2.4, -12.2, -8.2, -10.8, -11.4, -9.8, -12.8, -6, -12.8, -1, -13, 1.6, -13.4, 4, -13.6, 4.8, -13.8, 5, -14.2, 5.6, -14.6, 6],
}
const BUZZ: Morph = {
  ops: 'MLLLLQQQL',
  side: [-17, 2, -17, -30, 20, -30, 19.4, -11.4, 19.4, -11.4, 19.4, -11.4, 19.4, -11.4, 9, -13.6, 0.6, -10.4, -5.6, -7.6, -7.6, -1.4, -8.6, 4.2],
  front: [-17, 3, -17, -30, 20, -30, 19.4, 3, 14, 3, 13.8, -7, 8, -11, 1, -13, -6, -11, -11.8, -7, -12, 3, -12.4, 3],
}
const TRIM: Morph = {
  ops: 'MLQQQQQQLLL',
  side: [-10, 2, -6.2, 1.5, -4.4, 8.4, 3.6, 10.8, 7.8, 9.4, 11, 8.6, 10.4, 11.8, 12.8, 12.5, 15, 12.9, 19, 11.6, 19, 11.6, 19, 11.6, 19, 11.6, 19, 11.6, 19, 11.6, 19, 20, -12, 20],
  front: [-16, 1, -12.6, 1, -11.6, 7.6, -7, 9.8, -4.4, 8.4, -3, 8.8, -3.2, 13.2, 1, 13.4, 5.2, 13.2, 5, 8.8, 6.4, 8.4, 9, 9.8, 13.6, 7.6, 14.6, 1, 19, 1, 19, 20, -16, 20],
}
const BEARD: Morph = {
  ops: 'MQQQQQQ',
  side: [-9, 2, -7.6, 12, 1, 15.6, 10.4, 21, 16.8, 14, 18.6, 10.4, 16.8, 7.2, 14, 6.8, 11, 7.4, 4, 8, -2, 9, -5, 6, -6, 1.5],
  front: [-14.6, 1, -14, 11.6, -7, 15.4, 1, 21, 9, 15.4, 16, 11.6, 16.6, 1, 12, 8, 7, 7.8, 1, 6.4, -5, 7.8, -10, 8, -12.4, 1],
}

/** iç tel (kıvrım, parıltı): yandaki eğriden öndekine kayar; ışık yönlü olanlar (`light`) önde ekranın ışık yanında kalır */
function strand(c: CanvasRenderingContext2D, hx: number, hy: number, k: number, a: readonly number[], b: readonly number[], w: number, color: string, wide = false, light = true) {
  if (light && lit < 0 && k) {
    // aynalı yüzde ışık öbür yandadır: tel alnın ortasından geçmez, bir yanda incelip öbür yanda kalınlaşır
    w *= Math.abs(1 - 2 * k)
    if (w < 0.05) return
  }
  const m = light && lit < 0 && k >= 0.5 ? -1 : 1
  const X = (i: number) => hx + (k ? (m < 0 ? 2 - b[i] : mix(a[i], b[i], k)) : a[i])
  const Y = (i: number) => hy + (k ? mix(a[i], b[i], k) : a[i])
  ;(wide ? sheen : fine)(c, X(0), Y(1), X(2), Y(3), X(4), Y(5), w, color)
}

/** kendi önden çizimi olan başlıklar (accessoryDraw `drawHeadItem`, yüz ekseni ortada) */
const FRONT_HATS: ReadonlySet<AccessoryId> = new Set<AccessoryId>(['kiraz', 'kep', 'ressam', 'kaptan', 'kelebek', 'tac', 'bandana', 'kovboy', 'asci', 'kedikulak', 'tavsan', 'melon', 'kask', 'yuzucu', 'kova', 'sarik', 'pullu', 'kece', 'takke', 'oya', 'kasket', 'karbere', 'yilkulah', 'boynuz', 'manson', 'camtaci', 'piyango', 'kartac', 'gondolcu', 'bambu', 'sombrero'])
/** önden çizimi ayrı yazılmayan başlığın kendi eğikliği: tam önde düzelir */
const LEVEL: Partial<Record<AccessoryId, number>> = { fes: 0.13, hasir: 0.12, bere: 0.08, papatya: 0.08, defne: 0.08 }
/** saça takılan küçük parçalar: önden bakınca kayma payı (lalenin sapı kaşa değmesin diye yukarı çıkar) */
const CLIPS: Partial<Record<AccessoryId, readonly [number, number]>> = { fiyonk: [1.3, 0], lale: [-1.6, -5.2] }

/** iki yanı ağzın ortasına göre aynalı bıyık biçimleri (x: ortadan dışa, y: göz hattından aşağı); yandan uzak yarı dar durur */
const TACHES = {
  pala: [0, 6.7, 3.4, 5.9, 6.2, 8.6, 6.8, 12.6, 5, 12.9, 4.4, 10, 0, 9.9],
  ince: [0, 7.9, 1.8, 7.1, 3.4, 7.8, 4.4, 9.4, 3.2, 9.3, 1.8, 8.9, 0, 9.1],
  burma: [0, 7.3, 3, 6.6, 5, 10.4, 7.8, 6.2, 8, 10.2, 4.8, 11.4, 0, 9.4],
} as const
function mustache(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number) {
  if (!s.tache) {
    c.strokeStyle = INK
    c.lineWidth = 2.4 + inkW * 0.62
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(hx + mix(10, -3.8, yaw), hy + 9.2)
    c.quadraticCurveTo(hx + mix(13.6, 1, yaw), hy + 6.6, hx + mix(17, 5.8, yaw), hy + mix(9, 9.2, yaw))
    c.stroke()
    c.strokeStyle = s.mustache!
    c.lineWidth = 2.4
    c.stroke()
    return
  }
  const d = TACHES[s.tache]
  const o = hx + mix(15.4, 1, yaw)
  const near = -mix(0.8, 1, yaw)
  const far = mix(0.24, 1, yaw)
  const half = (k: number) => {
    c.moveTo(o, hy + d[1])
    c.bezierCurveTo(o + d[2] * k, hy + d[3], o + d[4] * k, hy + d[5], o + d[6] * k, hy + d[7])
    c.bezierCurveTo(o + d[8] * k, hy + d[9], o + d[10] * k, hy + d[11], o, hy + d[13])
    c.closePath()
  }
  c.beginPath()
  half(near)
  half(far)
  c.lineJoin = 'round'
  c.strokeStyle = INK
  c.lineWidth = inkW * 0.62
  c.stroke()
  c.fillStyle = s.mustache!
  c.fill()
  if (marks) for (const k of [near, far]) fine(c, o + 0.9 * k, hy + d[1] + 1.2, o + d[4] * 0.6 * k, hy + (d[3] + d[5]) / 2 + 0.7, o + d[6] * 0.72 * k, hy + (d[7] + d[11]) / 2, 0.5, s.hairL)
}

/** çilin yerleri: yanağın ortasına göre */
const FRECKLES = [-2.6, -1.8, -0.9, -2.7, 0.9, -2, 2.4, -2.8, -1.7, -0.3, 0.2, -0.7, 1.9, -0.5] as const
/** kişisel izler ve yaş çizgileri: yandan yakın yüzde, önden iki yanda; uzak yan yüz döndükçe belirir */
function faceMarks(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number) {
  const a = c.globalAlpha
  const far = clamp01(yaw * 2 - 0.6)
  if (s.freckles) {
    c.fillStyle = 'rgba(168,82,54,0.6)'
    for (const k of far ? [0, 1] : [0]) {
      const x = hx + (k ? mix(14.3, 9.2, yaw) : mix(6.2, -7.2, yaw))
      c.globalAlpha = a * (k ? far : 1)
      c.beginPath()
      for (let i = 0; i < FRECKLES.length; i += 2) {
        const px = x + FRECKLES[i] * (k ? -1 : 1)
        const py = hy + 8 + FRECKLES[i + 1]
        c.moveTo(px + 0.5, py)
        c.arc(px, py, 0.42 + 0.1 * (i % 3), 0, TAU)
      }
      c.fill()
    }
    c.globalAlpha = a
  }
  if (s.mole) {
    c.beginPath()
    c.arc(hx + mix(s.mole[0], s.mole[1], yaw), hy + s.mole[2], 0.62, 0, TAU)
    c.fillStyle = '#5a2e26'
    c.fill()
  }
  if (s.stain) {
    // fırçadan sıçramış boya: kısa bir sürüş ve yanında damla
    const x = hx + mix(4, -8.8, yaw)
    stroke(c, [x - 1.5, hy + 10.6, x + 0.2, hy + 9.7, x + 1.9, hy + 9.9], 1.25, s.stain, false)
    c.beginPath()
    c.arc(x - 2.4, hy + 9.1, 0.5, 0, TAU)
    c.fillStyle = s.stain
    c.fill()
  }
  if (!s.aged) return
  for (const k of far ? [0, 1] : [0]) {
    const d = k ? 1 : -1
    // göz kenarı: dış uçtan açılan iki kısa çizgi; yanak: burundan ağız köşesine gülüş çizgisi
    const ex = hx + (k ? mix(16.4, 11, yaw) : mix(4, -9, yaw))
    const nx = hx + (k ? mix(14.4, 4.8, yaw) : mix(11.6, -2.8, yaw))
    c.globalAlpha = a * (k ? far : 1)
    fine(c, ex, hy + 1.2, ex + d * 1.2, hy + 0.7, ex + d * 2.4, hy - 0.2, 0.65, s.skinS)
    fine(c, ex - d * 0.1, hy + 2.7, ex + d * 1.2, hy + 2.8, ex + d * 2.3, hy + 3.3, 0.65, s.skinS)
    fine(c, ex - d * 6.4, hy + 5.1, ex - d * 4, hy + 6.1, ex - d * 1.6, hy + 5, 0.55, s.skinS)
    if (!s.beard) fine(c, nx, hy + 6.9, nx + d * 2.7, hy + 8.2, nx + d * 2.9, hy + 12, 0.8, s.skinS)
  }
  c.globalAlpha = a
}

/**
 * Kulak: gözle burun altı arasında, hafif arkaya yatık; üstü geniş, altı lob. Ön kenarında hat yoktur, yanağa karışır; saç üstünü ve
 * arkasını sarar (saçtan önce çizilir). `side` +1 yakın, -1 uzak kulak: aynı biçimin aynası.
 */
function ear(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, side: number, yaw: number) {
  // önden bakınca kulak kısalır, kepçesi yana açılır
  const w = side * mix(1.1, 0.88, yaw)
  const X = (u: number) => x + u * w
  /** kepçenin tepesinden lobun altına: hattı çekilen kenar */
  const rim = () => {
    c.bezierCurveTo(X(-0.2), y - 4.5, X(-1.4), y - 4.2, X(-2.3), y - 3.5)
    c.bezierCurveTo(X(-3.8), y - 2.2, X(-3.1), y + 0.2, X(-2.1), y + 1.7)
    c.bezierCurveTo(X(-1.4), y + 2.7, X(-1.3), y + 4, X(0), y + 4.1)
  }
  c.beginPath()
  c.moveTo(X(0.7), y - 4)
  rim()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.strokeStyle = edgeOf(s.skin)
  c.lineWidth = edgeW() * 0.92
  c.stroke()
  c.beginPath()
  c.moveTo(X(2.7), y + 0.2)
  c.quadraticCurveTo(X(2.4), y - 3.4, X(0.7), y - 4)
  rim()
  c.quadraticCurveTo(X(2), y + 4, X(2.7), y + 0.2)
  c.fillStyle = s.skin
  c.fill()
  // kepçenin içi: kıvrımın gölgesi üstten lobun başına sarar, ortada çukur
  c.beginPath()
  c.moveTo(X(1.3), y - 2)
  c.bezierCurveTo(X(0.7), y - 3.6, X(-1.2), y - 3.7, X(-1.9), y - 2.6)
  c.bezierCurveTo(X(-2.6), y - 1.3, X(-1.8), y + 0.4, X(-0.7), y + 2)
  c.bezierCurveTo(X(0.5), y + 2.4, X(1.2), y + 1.4, X(0.9), y + 0.5)
  c.bezierCurveTo(X(-0.4), y + 0.8, X(-1), y - 0.4, X(-0.5), y - 1.4)
  c.bezierCurveTo(X(0), y - 2.4, X(0.8), y - 2.2, X(1.3), y - 2)
  c.closePath()
  c.fillStyle = s.skinS
  c.fill()
}

/** yakın kulak yüzle birlikte kenara kayar */
const nearEar = (c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number) => {
  if (s.hat !== 'yazma') ear(c, s, hx + mix(-9.9, -15.6, yaw), hy + mix(2.4, 2, yaw), 1, yaw)
}
/** uzak kulak yanağın ardından doğar (kafatasından önce çizilir); tam önde yakının eşidir, yanağa o zaman karışır */
const farEar = (c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number, over: boolean) => {
  if (s.hat === 'yazma') return
  const a = over ? smooth(clamp01((yaw - 0.74) / 0.26)) : yaw > 0.12 ? 1 : 0
  if (!a) return
  const ga = c.globalAlpha
  c.globalAlpha = ga * a
  ear(c, s, hx + mix(11.4, 17.6, smooth(clamp01((yaw - 0.45) / 0.55))), hy + 2, -1, yaw)
  c.globalAlpha = ga
}

/**
 * Burun: ucu `noseX`tedir. Yandan profil hattının parçasıdır, içeride yalnız kanadı ve alt gölgesi kalır; dönünce sırtın gölge yanı ve
 * ucun yuvarlağı yüzün içinde belirir, önden yumuşak bir uca iner. Yüzün gölgesi burnun uzak yanındadır.
 */
function drawNose(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number) {
  const n = NOSES[s.nose ?? 'duz']
  const x = hx + noseX(yaw)
  const y = hy + 4.2 + mix(n.d[5], 1.2 + n.d[5] * 0.5, yaw)
  // içeride kalan uç: yüz hattını geçerken belirir
  const inn = smooth(clamp01((yaw - 0.18) / 0.2))
  const side = 1 - yaw
  if (inn) {
    const a = c.globalAlpha
    // sırtın uzak yanı: köke doğru kaybolan yumuşak gölge; üç çeyrekte burnun kenar çizgisidir, önden silikleşir
    const m = hx + faceMid(yaw)
    const bx = m + (x - m) * 0.22 + 0.9 * yaw
    c.globalAlpha = a * inn * mix(1, 0.22, yaw)
    fine(c, bx, hy - 2, bx - 0.2 * side + 0.3, hy + 2.2, x + 1.3, y - 0.4, 1.2 + 0.5 * yaw, s.skinS)
    fine(c, x + 0.9, y - 1.2, x + 2.8, y + 0.8, x + 0.9, y + 2.2, 1.3, s.skinS)
    if (side > 0.06) {
      // üç çeyrekte ucun yuvarlağı yüzün üstünde kendi ince hattıyla okunur
      c.globalAlpha = a * inn * 0.4 * side
      fine(c, x + 0.7, y - 1.6, x + 3, y + 1.4, x - 0.6, y + 2.5, 0.9, edgeOf(s.skin))
    }
    // ucun altı: tek kıvrım, kanattan kanada
    c.globalAlpha = a * inn
    fine(c, x - mix(2.6, 2.1 * n.w, yaw), y + 1.6, x + mix(0.6, 0, yaw), y + 3.6, x + mix(1.9, 2.1 * n.w, yaw), y + mix(1, 1.6, yaw), mix(1, 1.15, yaw), s.skinS)
    c.globalAlpha = a
  }
  // kanat: yandan küçük kıvrım, dönerken incelir
  if (side > 0.06) {
    const w = n.w
    fine(c, x - 2.6 - 0.8 * w, y + 0.2, x - 4.8 - 0.4 * w, y + 2, x - 2.5, y + 2.7, 1.1 * side, s.skinS)
    // burun altı gölgesi: üst dudağa yumuşak iner
    if (!inn) {
      const a = c.globalAlpha
      c.globalAlpha = a * 0.5
      fine(c, x - 3, y + 2.6, x - 1.8, y + 3.2, x - 0.6, y + 2.2, 1.1, s.skinS)
      c.globalAlpha = a
    }
  }
  // ucunda ve sırtında ışık
  c.beginPath()
  c.ellipse(Math.min(x, hx + 16 + 2.6 * noseOut(yaw)) - mix(1.6, 0.4 * lit, yaw), y - mix(0.4, 0.2, yaw), 1, 0.7, 0.4 * side, 0, TAU)
  c.fillStyle = GLINT
  c.fill()
}

/** yüzün hacmi: çene kemiğinin altında yumuşak gölge (düz yarı saydam katman, kırpma yok) */
function faceForm(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number) {
  const a = c.globalAlpha
  const X = (p: number, q: number) => hx + mix(p, q, yaw)
  c.fillStyle = s.skinS
  c.globalAlpha = a * mix(0.42, 0.2, yaw)
  // çene kemiği: kulağın altından çeneye, yüz hattına oturan hilal
  c.beginPath()
  c.moveTo(X(10, 1), hy + mix(16.2, 15.9, yaw))
  c.bezierCurveTo(X(4.6, -7.6), hy + mix(16, 15.9, yaw), X(-12.6, -15), hy + mix(10.6, 7, yaw), X(-14.2, -14.5), hy)
  c.quadraticCurveTo(X(-7, -10), hy + 11.4, X(10, 1), hy + mix(16.2, 15.9, yaw))
  c.fill()
  c.globalAlpha = a
}

/** boyun: gövdeden önce çizilir, dibi atkının (ya da yakanın) içine gömülür; atkının ense katı ardında görünür */
function drawNeck(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, yaw: number) {
  if (!s.bare) {
    c.beginPath()
    c.ellipse(x + 0.6 * (1 - yaw), y - 29.4, 7.4 + 0.6 * yaw, 2.8, 0, 0, TAU)
    c.strokeStyle = edgeOf(s.scarfS)
    c.lineWidth = edgeW()
    c.stroke()
    c.fillStyle = s.scarfS
    c.fill()
  }
  const w = 3 + 0.3 * yaw
  const nx = x + 1.2 * (1 - yaw)
  blob(
    c,
    () => {
      c.moveTo(nx - w, y - 33)
      c.lineTo(nx + w, y - 33)
      c.quadraticCurveTo(nx + w - 0.2, y - 28, nx + w + 1, y - 24)
      c.lineTo(nx - w - 1, y - 24)
      c.quadraticCurveTo(nx - w + 0.2, y - 28, nx - w, y - 33)
    },
    s.skinS,
  )
}

/** omuza dökülen arka saçlar */
const DOWN: ReadonlySet<Back> = new Set<Back>(['long', 'straight', 'wavy', 'bob'])
function drawHead(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, blink: boolean, hair: number, lift: number, t: number, moving: boolean, happy = false, kit: Kit = NO_KIT, gaze = 0, mouth?: 'yawn', yaw = 0, aim = 0) {
  if (aim) c = headAim.aim(c, x + 2.5, y - 47, 16.6, aim)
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
  /** başlığın önden çizimine geçiş payı ve önden oturuşu */
  const turned = yaw > 0.52 && FRONT_HATS.has(acc) ? clamp01((yaw - 0.52) / 0.06) : 0
  const seatF = turned && seat ? hatSeat(acc, front, s.back ?? 'none', false) : null
  const headFlat = c
  if (yaw > 0.02) {
    // dönen baş: arka saç başın ardında ortalanır, yüz ve ön saç kürenin üstünde kayar
    const flat = c
    const back = s.back ?? 'none'
    // tek parça toplanan saç (at kuyruğu, örgü) ensenin ardına kayar; omuza dökülen saç iki yandan görünür
    const single = back === 'tail' || back === 'braid' || back === 'hightail'
    // küt kesim önden de dolgun durur: iki yanda yüzü çerçeveler
    const full = back === 'bob' ? 1 + 0.17 * yaw : 1
    if (!single && back !== 'none' && yaw > 0.48) {
      flat.save()
      // öbür yandan inen saç ensenin ardından çıkar: küçük açıda boynun önünde ince şerit durmaz
      const r = smooth(clamp01((yaw - 0.42) / 0.58))
      flat.translate(hx + 1 + 8 * (1 - r), 0)
      flat.scale(-r * full, 1)
      flat.globalAlpha *= clamp01((r - 0.05) / 0.12)
      flat.translate(-(hx + 1), 0)
      drawBackHair(headYaw.begin(flat, HEAD_SHAPE, hx + 1, hy, 16.6, yaw), s, hx, hy, hf, seat, hair, lift, t, moving, yaw)
      flat.restore()
    }
    flat.save()
    // oyunda ortada (aynalama tam önde olur, kuyruk yan değiştirmesin), portrede omzun üstünde
    if (single) {
      if (!bust && yaw > 0.5) {
        // tam dönünce kuyruk sırtın ardındadır: atkının üstünde görünmez
        flat.beginPath()
        flat.rect(hx - 60, hy - 60, 120, 60 + mix(60, 13, smooth(clamp01((yaw - 0.5) / 0.35))))
        flat.clip()
      }
      flat.translate((bust ? 1.5 : 15) * yaw, 0)
    }
    if (full > 1) {
      flat.translate(hx + 1, 0)
      flat.scale(full, 1)
      flat.translate(-(hx + 1), 0)
    }
    drawBackHair(single ? flat : headYaw.begin(flat, HEAD_SHAPE, hx + 1, hy, 16.6, yaw), s, hx, hy, hf, seat, hair, lift, t, moving, yaw)
    flat.restore()
    c = headYaw.begin(flat, HEAD_SHAPE, hx + 1, hy, 16.6, yaw)
  } else drawBackHair(c, s, hx, hy, hf, seat, hair, lift, t, moving)
  if (s.hat === 'yazma' && ownFront(s, yaw) > 0.5) {
    // yazmanın boynu arkadan saran katı
    blob(
      headFlat,
      () => {
        headFlat.moveTo(hx - 15.6, hy + 4)
        headFlat.quadraticCurveTo(hx - 14, hy + 17, hx - 6, hy + 22)
        headFlat.lineTo(hx + 8, hy + 22)
        headFlat.quadraticCurveTo(hx + 16, hy + 17, hx + 17.6, hy + 4)
      },
      s.hatS!,
    )
    stroke(headFlat, [hx + 1, hy + 14, hx + 1, hy + 19], 7.3, s.skinS)
  }
  // kafa: hafif oval, çene öne doğru
  // dudak çıkıntısı dönüşün başında yatar: üç çeyrekte yanak hattı pürüzsüzdür
  const skullYaw = 1 - (1 - yaw) * (1 - yaw)
  const skullM = SKULLS[!s.jaw ? 1 : s.jaw > 0 ? 2 : 0][s.nose ?? 'duz']
  const out = noseOut(yaw)
  const skull = () => morph(headFlat, skullM, skullYaw, hx, hy, out)
  farEar(headFlat, s, hx, hy, yaw, false)
  blob(headFlat, skull, s.skin, { color: s.skinS, dx: -1.5, dy: -2.3 })
  // saçın (ya da başlığın) alna düşen gölgesi
  const fringe = DOWN.has(s.back ?? 'none') ? FRINGE_LONG : FRINGE
  headFlat.save()
  if (front === 'fringe') {
    // perçemin kendi biçimi biraz aşağıda: gölge her tutamı izler
    headFlat.beginPath()
    skull()
    headFlat.clip()
  }
  headFlat.beginPath()
  if (front === 'fringe') morph(headFlat, fringe, yaw, hx + 0.5, hy + 2, fr)
  else if (s.hat !== 'yazma') morph(headFlat, BROW_SHADE, yaw, hx, hy)
  headFlat.closePath()
  headFlat.fillStyle = s.skinS
  headFlat.fill()
  headFlat.restore()
  if (soft && lod) faceForm(headFlat, s, hx, hy, yaw)
  // yanaklar
  // yüz düz tuvale çizilir: her parçanın yandaki ve öndeki yeri ayrı yazılıdır, önde iki yan eşittir
  const wc = c
  c = headFlat
  const nearX = hx + mix(5.8, -8, yaw)
  /** uzak yarının açılması: yandan ve koşuda (yaw 0,18'e dek) burun kökünün ardındadır, dönünce ince bir dilimden tam boya büyür */
  const seen = smooth(clamp01((yaw - 0.18) / 0.26))
  const farX = hx + mix(13.4, 10, yaw)
  c.fillStyle = s.blush
  c.beginPath()
  c.ellipse(nearX, hy + mix(7.6, 7.4, yaw), mix(3.3, 3, yaw), 1.9, 0, 0, TAU)
  c.ellipse(farX, hy + mix(7.2, 7.4, yaw), mix(1.4, 3, yaw) * seen, mix(1.6, 1.9, yaw), 0, 0, TAU)
  c.fill()
  if (ex === 'utangac') {
    // utangaç: yanaklar kızarır, yakın yanakta üç kısa kızarıklık çizgisi
    c.fillStyle = s.blush
    c.beginPath()
    c.ellipse(nearX - 0.2, hy + 7.4, mix(4.2, 3.8, yaw), 2.5, 0, 0, TAU)
    c.ellipse(farX, hy + 7.3, mix(2, 3.8, yaw) * seen, mix(2, 2.5, yaw), 0, 0, TAU)
    c.fill()
    for (const d of [-1.8, 0, 1.8]) fine(c, nearX - 1 + d, hy + 6.4, nearX - 1.4 + d, hy + 7.6, nearX - 1.8 + d, hy + 8.6, 0.7, 'rgba(200,70,80,0.55)')
  }
  c.beginPath()
  c.ellipse(nearX - 1, hy + 6.7, 1.1, 0.6, -0.4, 0, TAU)
  c.fillStyle = GLINT
  c.fill()
  if (marks) faceMarks(c, s, hx, hy, yaw)
  drawNose(c, s, hx, hy, yaw)
  // gözler: yakın göz büyük, uzak göz burnun ardında dar
  const shut = blink || mouth === 'yawn'
  // göz kırpan: yakın göz gülerek kapanır, uzak göz açık
  // önden iki göz eştir: aynı boy, aynı hiza, kirpik iki dış uçta
  eye(c, s, hx + nearEyeX(yaw), hy + 1.4, 3.7, shut, happy, fem ? 1 : 0, ex === 'gozkirp' ? 'sevecen' : ex, gaze, 1 - yaw)
  const ga = c.globalAlpha
  c.globalAlpha = ga * clamp01(seen * 7)
  if (seen) eye(c, s, hx + farEyeX(yaw), hy + mix(1.1, 1.4, yaw), mix(1, 3.7, Math.pow(yaw, 0.55)), shut, happy, fem ? -Math.max(0, yaw * 1.6 - 0.6) : 0, ex, gaze, 1 - yaw)
  c.globalAlpha = ga
  // kaşlar: gözün epey üstünde ve yukarı kavisli (yüz yumuşak ve meraklı baksın); buruna bakan uç dolgun
  /** kaş: noktaları yandan yazılır; önden gözün üstüne ortalanır, uzak kaş yakının aynası kadar açılır */
  const browAt = (far: boolean, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, w: number, up = 0) => {
    const o = far ? hx + 6.8 : hx - 4.8
    const d = far ? -1 : 1
    if (far) {
      if (!seen) return
      c.globalAlpha = ga * clamp01(seen * 7)
    }
    // yandan: yakın kaş profil gözün üstünde, uzak kaş alnın kenarında kısa
    const e = far ? 14.8 : 8.4
    x0 = e + (x0 - (far ? 13.8 : 4.8)) * (far ? 0.45 : 0.8)
    x1 = e + (x1 - (far ? 13.8 : 4.8)) * (far ? 0.45 : 0.8)
    x2 = e + (x2 - (far ? 13.8 : 4.8)) * (far ? 0.45 : 0.8)
    const k = far ? farTurn(yaw) : yaw
    brow(c, mix(hx + x0, o - d * 4.6, k), hy + y0 + up, mix(hx + x1, o - d * 0.8, k), hy + y1 + up + (s.browK?.[1] ?? 0), mix(hx + x2, o + d * 3.4, k), hy + y2 + up, w, s.brow)
    c.globalAlpha = ga
  }
  const th = (fem ? 0.8 : 1.05) * (s.browK?.[0] ?? 1)
  if (happy || ex === 'saskin') {
    const up = ex === 'saskin' ? -1.6 : 0
    browAt(false, 0.8, -7.8, 4.8, -12.6, 8.8, -9.2, th, up)
    browAt(true, 16.2, -8, 13.8, -11.8, 11.5, -9.4, th * 0.9, up)
  } else if (ex === 'uykulu') {
    browAt(false, 0.9, -4.8, 4.6, -6.6, 8.5, -5.8, th)
    browAt(true, 16, -5.6, 13.9, -7.4, 11.5, -6.2, th * 0.9)
  } else if (ex === 'kurnaz') {
    // yakın kaş çatık, uzak kaş havada
    browAt(false, 0.9, -4.4, 4.6, -7.2, 8.5, -8.4, th)
    browAt(true, 16.2, -9.4, 13.9, -13.2, 11.5, -10.4, th * 0.9)
  } else if (ex === 'kararli') {
    // kararlı: kaşlar düz ve biraz alçak, iç uç hafif iner ama gözün epey üstünde kalır (dostça)
    browAt(false, 0.9, -6.6, 4.6, -8.6, 8.5, -7.2, th * 1.1)
    browAt(true, 16, -7.6, 13.9, -9, 11.5, -7.6, th)
  } else if (ex === 'gozkirp') {
    // göz kırpan: kapanan gözün kaşı yumuşakça iner, öbürü kalkar
    browAt(false, 0.9, -5.8, 4.6, -9.4, 8.5, -7.6, th)
    browAt(true, 16.2, -8.6, 13.9, -12.4, 11.5, -9.8, th * 0.9)
  } else if (ex === 'sevecen' || ex === 'utangac') {
    browAt(false, 0.9, -6.8, 4.6, -10.8, 8.5, -8.8, th)
    browAt(true, 16, -7.4, 13.9, -10.4, 11.5, -8.8, th * 0.9)
  } else {
    browAt(false, 0.9, -6.2, 4.6, -10.4, 8.5, -8.3, th)
    browAt(true, 16, -7, 13.9, -10, 11.5, -8.4, th * 0.9)
  }
  // sakal (ozan): çene hattını sarar, bıyıkla ağzı çerçeveler
  if (s.beard) {
    blob(
      c,
      () => morph(c, BEARD, yaw, hx, hy),
      s.beard,
      { color: s.beardS!, dx: -1.6, dy: -1.8 },
    )
    // sakal telleri
    strand(c, hx, hy, yaw, [-4.6, 9, -2.6, 12.4, 0.6, 13.8], [-9.4, 9, -8, 12.6, -4, 14.6], 0.9, s.beardS!, false, false)
    strand(c, hx, hy, yaw, [3.4, 11.4, 5.4, 14.4, 8.4, 15], [5, 14.4, 9, 12.6, 11, 9], 0.9, s.beardS!, false, false)
  }
  // kısa sakal (Memo): çene hattında koyu şerit, favoriye bağlı; ağzın üstünde ince bıyık
  if (s.trim) {
    c.save()
    c.beginPath()
    skull()
    c.clip()
    c.beginPath()
    morph(c, TRIM, yaw, hx, hy)
    c.closePath()
    c.fillStyle = s.trim
    c.fill()
    // çene altında tek kademe gölge
    c.beginPath()
    c.moveTo(hx + mix(-4, -9, yaw), hy + 20)
    c.quadraticCurveTo(hx + mix(4, 1, yaw), hy + 13.4, hx + mix(19, 11, yaw), hy + mix(14.2, 20, yaw))
    c.lineTo(hx + 19, hy + 20)
    c.closePath()
    c.fillStyle = s.trimS!
    c.fill()
    c.restore()
    // bıyık
    strand(c, hx, hy, yaw, [10.4, 9, 13, 7.3, 16.6, 8.2], [-3.4, 9.4, 1, 7.2, 5.4, 9.4], 1.7, s.trim, false, false)
    // sakalın örttüğü çene hattı yeniden çekilir
    c.beginPath()
    skull()
    c.closePath()
    c.strokeStyle = edgeOf(s.skin)
    c.lineWidth = edgeW()
    c.stroke()
  }
  // ağız: önden yüzün ortasına gelir, iki köşesi aynı hizaya döner
  c.save()
  const lip = s.trim || s.beard ? 0 : 1
  {
    // yandan ağzın yarısı görünür: dudak hattın kıvrımında başlar, köşesi yanağa kalkar
    const half = smooth(clamp01(yaw / 0.45))
    c.translate(hx + faceMid(yaw) + (1 + 0.2 * lip) * (1 - yaw), hy + 10.6 + 0.4 * half)
    c.rotate(mix(0.2, 0.078 * yaw, half))
    c.scale(mix(0.66, 1, half), 1)
    c.translate(-(hx + 10.8), -(hy + 11))
  }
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
    if (!s.beard) fine(c, hx + 9.6, hy + 13, hx + 11, hy + 13.7, hx + 12.3, hy + 12.7, 0.8, s.trim ? s.trimS! : s.skinS)
  }
  c.restore()
  // bıyık (sakalsız): ağzın üstünde; biçimi kişiye özgü
  if (s.mustache && !s.beard) mustache(c, s, hx, hy, yaw)
  // kulaklar saçın altından çıkar
  farEar(c, s, hx, hy, yaw, true)
  nearEar(c, s, hx, hy, yaw)
  const hsh = { color: s.hairS, dx: -1.7, dy: -1.3 }
  // ön saç: başlık takılıysa başlık hattının altı
  c.save()
  if (seatF && turned > 0.5) clipUnderHat(c, heroHeadFront(hx, hy), seatF)
  else if (seat) clipUnderHat(c, hf, seat)
  if (front === 'fringe') {
    // tepe kabarık, alında perçem. Saç toplu ya da kısaysa kulak açıkta kalır; omuza dökülüyorsa yan tutam onu örter (`FRINGE_LONG`)
    blob(
      c,
      () => morph(c, fringe, yaw, hx, hy, fr),
      s.hair,
      hsh,
    )
    // ayrım ve tutam çizgileri (ince mürekkep), tel ve tepede ışık şeridi
    if (detail) hairFan(c, s, fringe, hx, hy, yaw, fr)
    if (fringe === FRINGE_LONG) for (const [a, b, w, light] of LONG_STRANDS) strand(c, hx, hy, yaw, a, b, w, light ? s.hairL : s.hairS, false, light)
    else {
    strand(c, hx, hy, yaw, [1.2, -14.6, -1.6, -20, -8.6, -22.8], [0, -14.6, -0.4, -20, -7.4, -22.8], inkW * 0.3, line())
    strand(c, hx, hy, yaw, [11.4, -13.8, 12.6, -17.6, 10, -21], [10.2, -13.8, 11.4, -17.6, 8.8, -21], inkW * 0.3, line())
    strand(c, hx, hy, yaw, [-9.6, -9, -12.4, -6, -13.4, -1.6], [-13.4, -12, -14.6, -8, -15.2, -2], 0.9, s.hairS)
    }
    strand(c, hx, hy, yaw, [-14.4, -6, -11.6, -19, 1, -21.6], [-13.2, -6, -10.4, -19, -0.2, -21.6], 5, s.hairL, true)
    strand(c, hx, hy, yaw, [4.6, -21, 11, -20, 14.6, -15.4], [3.4, -21, 9.8, -20, 13.4, -15.4], 3.4, s.hairL, true)
    strand(c, hx, hy, yaw, [-15, -9, -12.6, -19.4, -2, -22.6], [-13.8, -9, -11.4, -19.4, -0.8, -22.6], 2.3, s.hairL)
    strand(c, hx, hy, yaw, [5, -22, 11.4, -21, 15, -16.4], [3.8, -22, 10.2, -21, 13.8, -16.4], 1.5, s.hairL)
  } else if (front === 'curly') {
    // kıvırcık: tepede ve ensede lüle lüle, alna düşen iki bukle; favori yok
    blob(
      c,
      () => morph(c, CURLY, yaw, hx, hy),
      s.hair,
      hsh,
    )
    // bukle kıvrımları (tek yolda) ve lülelerin sırtında ışık
    c.beginPath()
    for (const [ax, by, r, fx] of CURLS) {
      const bx = mix(ax, fx, yaw)
      c.moveTo(hx + bx + r, hy + by)
      c.arc(hx + bx, hy + by, r, 0, Math.PI * 0.9)
    }
    c.strokeStyle = s.hairS
    c.lineWidth = 0.9
    c.lineCap = 'round'
    c.stroke()
    strand(c, hx, hy, yaw, [-16, -11.6, -14.6, -17, -9.4, -19.4], [-14.8, -11.6, -13.4, -17, -8.2, -19.4], 1.9, s.hairL)
    strand(c, hx, hy, yaw, [-6, -22, -2, -25, 2.6, -24.4], [-4.8, -22, -0.8, -25, 1.4, -24.4], 1.7, s.hairL)
    strand(c, hx, hy, yaw, [8.6, -23.6, 11.6, -24, 13.6, -22.2], [7.4, -23.6, 10.4, -24, 12.4, -22.2], 1.5, s.hairL)
  } else if (s.hat !== 'yazma') {
    if (s.hat) {
      // kılığın kendi şapkasının altında kalan saç: yalnız yanlar ve ense
      blob(
        c,
        () => morph(c, HAT_HAIR, yaw, hx, hy),
        s.hair,
        hsh,
      )
    } else if (front === 'buzz') {
      drawBuzz(c, s, hx, hy, skull, yaw)
    } else if (front === 'messy') {
      drawMessy(c, s, hx, hy, yaw)
    } else if (front === 'side') {
      drawSidePart(c, s, hx, hy, yaw)
    } else if (front === 'wave') {
      drawWave(c, s, hx, hy, yaw)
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
        () => morph(c, QUIFF, yaw, hx, hy),
        s.hair,
        hsh,
      )
      if (detail) hairFan(c, s, QUIFF, hx, hy, yaw)
      // tutam aralarında ince mürekkep, tepede ışık şeridi
      strand(c, hx, hy, yaw, [7.6, -24.2, 6.6, -20.4, 2.6, -18.4], [6.4, -24.2, 5.4, -20.4, 1.4, -18.4], inkW * 0.3, line())
      strand(c, hx, hy, yaw, [14.8, -21.8, 13.6, -18.4, 10, -16.6], [13.6, -21.8, 12.4, -18.4, 8.8, -16.6], inkW * 0.3, line())
      strand(c, hx, hy, yaw, [7, -12.2, 6.4, -14.6, 4, -15.8], [5.8, -12.2, 5.2, -14.6, 2.8, -15.8], 0.9, s.hairS)
      strand(c, hx, hy, yaw, [-2, -21, 2.6, -24.6, 6, -22.6], [-0.8, -21, 1.4, -24.6, 4.8, -22.6], 3.6, s.hairL, true)
      strand(c, hx, hy, yaw, [-0.6, -22, 2.6, -25.6, 5.4, -23.8], [0.6, -22, 1.4, -25.6, 4.2, -23.8], 1.5, s.hairL)
      strand(c, hx, hy, yaw, [9.4, -23.4, 12, -24.6, 13.4, -22], [8.2, -23.4, 10.8, -24.6, 12.2, -22], 1.3, s.hairL)
      if (front === 'short') c.restore()
    }
    if (front !== 'buzz') {
      strand(c, hx, hy, yaw, [-14.6, -4, -12.8, -16, -3, -19.4], [-13.4, -4, -11.6, -16, -1.8, -19.4], 4.6, s.hairL, true)
      strand(c, hx, hy, yaw, [-15.4, -6, -13.6, -16.4, -4, -20.4], [-14.2, -6, -12.4, -16.4, -2.8, -20.4], 2.1, s.hairL)
    }
  } else {
    if (ownFront(s, yaw) > 0.5) {
      // önden: alnın iki yanına ayrılan saç
      c.beginPath()
      c.moveTo(hx - 13, hy - 3)
      c.quadraticCurveTo(hx - 8, hy - 9, hx + 1, hy - 12.4)
      c.quadraticCurveTo(hx + 10, hy - 9, hx + 15, hy - 3)
      c.quadraticCurveTo(hx + 16, hy - 15, hx + 1, hy - 18)
      c.quadraticCurveTo(hx - 14, hy - 15, hx - 13, hy - 3)
      c.closePath()
      c.fillStyle = s.hair
      c.fill()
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
  }
  c.restore()
  // kısa ve kazınmış saç kulağı örtmez
  if (front === 'buzz' || front === 'short') nearEar(c, s, hx, hy, yaw)
  // gözlük ve yüz parçası gözleri izler: çerçevesi gözlerin o anki yerinden kurulur, önden eşit iki cam olur
  if (kit.face === 'gozluk') drawGlasses(c, hx, hy, yaw)
  if (kit.face === 'gunes') drawShades(c, hx, hy, yaw)
  if (kit.face !== 'yok') {
    const ff = heroHead(hx, hy)
    if (yaw) {
      const f = faceMid(yaw)
      // çizim yandaki kalıptan öndekine yüz ekseni 4'ü geçince değişir; o ana dek gözler hiç yerinden oynamaz
      ff.sx = ff.sy = mix(1, 1.2, yaw)
      ff.f = f / ff.sx
      ff.e = (farEyeX(yaw) - nearEyeX(yaw)) / 2 / ff.sx
      ff.fw = mix(ff.fw, 1, yaw)
      ff.nx = noseX(yaw) / ff.sx
      ff.ny = mix(ff.ny, 5, yaw) / ff.sy
      ff.mx = mix(ff.mx, 1, yaw) / ff.sx
      ff.mw = mix(ff.mw, 3.8, yaw) / ff.sx
      ff.mouth /= ff.sy
      ff.chin = mix(ff.chin, 15.1, yaw) / ff.sy
    }
    // sakallı yüzde yanak parçası sakalın üstüne çıkar
    if (s.trim || s.beard) ff.beard = true
    drawFaceItem(c, kit.face, ff, { t, moving, hair, lift })
  }
  // topuz: başlık takılıysa altta kalır
  const bun = yaw > 0 && s.back === 'bun'
  drawHairTop(bun ? c : wc, s.back ?? 'none', bun ? { ...hf, cx: hx + 4.4 * yaw } : hf, { t, moving, hair, lift }, s, !!seat || (!!s.hat && s.hat !== 'yazma' && !ON_HEAD.has(acc)))
  // kayak bandı yazmanın üstünden geçer; kulaklığın kabı kayak bandını örter
  if (kit.face === 'kayak') drawGoggles(c, hx, hy, s.fringe || s.hat === 'yazma' ? -18.6 : -16.4, yaw)
  drawHeadGear(c, wc, s, acc, hx, hy, yaw, turned, seat, seatF, { t, moving, hair, lift })
}

/** başlık, taç, toka, kulaklık: `c` düz tuval, `wc` başın dönen yüzeyi; `turned` önden çizimin payı. Arkadan görünüş de bunu (aynalı) çağırır */
function drawHeadGear(c: CanvasRenderingContext2D, wc: CanvasRenderingContext2D, s: Skin, acc: AccessoryId, hx: number, hy: number, yaw: number, turned: number, seat: ReturnType<typeof hatSeat> | null, seatF: ReturnType<typeof hatSeat> | null, an: { t: number; moving: boolean; hair: number; lift: number }) {
  const { t, moving, hair, lift } = an
  // başa takılan aksesuar kılığın şapkasının yerine geçer; yazma örtüdür, kalır ve başlık üstüne oturur
  if (s.hat && (s.hat === 'yazma' || !ON_HEAD.has(acc))) {
    const f = ownFront(s, yaw)
    if (f < 1) drawHat(wc, s, hx, hy)
    if (f > 0) {
      const alpha = c.globalAlpha
      c.globalAlpha = alpha * f
      drawHatFront(c, s, hx, hy)
      c.globalAlpha = alpha
    }
  }
  if (acc === 'kulaklik') drawPhones(c, hx, hy, s.fringe ? -25 : s.hat === 'yazma' ? -25.5 : -27, yaw)
  const down = s.fringe ? -2.5 : s.hat === 'yazma' ? -1.5 : 0
  if (yaw && CLIPS[acc] !== undefined) {
    // saça takılan küçük parça kürenin üstünde ezilmez, yerine kayar
    c.save()
    c.translate(CLIPS[acc]![0] * yaw, CLIPS[acc]![1] * yaw)
    drawHeadAcc(c, acc, hx, hy + down, t, moving, hair, lift)
    c.restore()
  } else if (ON_HEAD.has(acc)) {
    // başlığın yandan ve önden iki çizimi vardır; dönüşün ortasında öndeki yandakinin üstünde belirir
    if (turned < 1) {
      const level = yaw * (LEVEL[acc] ?? 0)
      if (level) {
        c.save()
        c.translate(hx + 1, hy - 12)
        c.rotate(level)
        c.translate(-hx - 1, 12 - hy)
      }
      const side = () => drawHeadAcc(wc, acc, hx, hy + (seat ? Math.max(down, -1.5) * (s.fringe ? 0 : 1) : down), t, moving, hair, lift)
      if (seat) seatHat(wc, heroHead(hx, hy), seat, side)
      else side()
      if (level) c.restore()
    }
    if (turned > 0) {
      const alpha = c.globalAlpha
      c.globalAlpha = alpha * turned
      const h = heroHeadFront(hx, hy + (seat ? 0 : down))
      h.rear = rear
      const front = () => void drawHeadItem(c, acc, h, an)
      if (seatF) seatHat(c, h, seatF, front)
      else front()
      c.globalAlpha = alpha
    }
  }
}

/** portrede ön saçın ince telleri: tepeden aşağı yelpaze, saçın kendi hattına kırpılır */
function hairFan(c: CanvasRenderingContext2D, s: Skin, m: Morph, hx: number, hy: number, yaw: number, fr = 0) {
  c.save()
  c.beginPath()
  morph(c, m, yaw, hx, hy, fr)
  c.closePath()
  c.clip()
  const x = hx + 1
  const a = c.globalAlpha
  for (const light of [false, true]) {
    c.beginPath()
    for (let i = 0; i < 26; i++) {
      if ((i % 3 === 1) !== light) continue
      // tellerin aralığı ve boyu biraz değişir: tarak izi gibi, düzenli çizgi değil
      const u = (i - 12.5) / 12.5 + 0.03 * Math.sin(i * 7.3)
      const px = x + u * 3.4
      const py = hy - 25 + Math.abs(u) * 2.4
      const ex = x + u * 19.4
      const ey = hy - 9 + 8 * u * u + 2 * Math.sin(i * 4.1)
      c.moveTo(px, py)
      c.quadraticCurveTo(x + u * 15.6, hy - 24 + 5 * u * u, ex, ey)
    }
    c.globalAlpha = a * (light ? 0.4 : 0.55)
    c.strokeStyle = light ? s.hairL : s.hairS
    c.lineWidth = light ? 0.42 : 0.5
    c.lineCap = 'round'
    c.stroke()
  }
  c.globalAlpha = a
  c.restore()
}

/** portrede kumaş: kolun üstünde iki yumuşak kıvrım */
function sleeveSeam(c: CanvasRenderingContext2D, s: Skin, sx: number, sy: number, side: number) {
  fine(c, sx - 3.4, sy + 5, sx, sy + 6.8, sx + 3.4, sy + 5, 0.6, s.coatS)
  fine(c, sx + side * 3.8, sy + 9, sx + side * 1.4, sy + 10.6, sx - side * 0.6, sy + 10.2, 0.6, s.coatS)
}

/** portrede atkının örgüsü: sargıyı izleyen ince ilmek sıraları */
function knit(c: CanvasRenderingContext2D, s: Skin, x: number, y: number, yaw: number) {
  c.save()
  c.beginPath()
  morph(c, WRAP, yaw, x, y)
  c.closePath()
  c.clip()
  const a = c.globalAlpha
  c.globalAlpha = a * 0.5
  c.beginPath()
  for (let i = -8; i <= 8; i++) {
    const px = x + i * 1.15
    const sag = 3.4 * (1 - (i * i) / 72)
    c.moveTo(px, y - 28.4 + sag * 0.3)
    c.quadraticCurveTo(px + i * 0.12, y - 25.6 + sag * 0.7, px - i * 0.05, y - 22.2 + sag)
  }
  c.strokeStyle = s.scarfS
  c.lineWidth = 0.42
  c.lineCap = 'round'
  c.stroke()
  c.globalAlpha = a
  c.restore()
}

/** dağınık kısa: tepede her yöne kalkan sivri tutamlar, alna düşen iki kısa uç; favori kısa */
function drawMessy(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number) {
  blob(
    c,
    () => morph(c, MESSY, yaw, hx, hy),
    s.hair,
    { color: s.hairS, dx: -1.7, dy: -1.3 },
  )
  if (detail) hairFan(c, s, MESSY, hx, hy, yaw)
  // tutam dipleri (ince mürekkep) ve tutamların sırtında ışık
  strand(c, hx, hy, yaw, [-10.4, -23, -9.4, -19.6, -6.6, -18], [-9.2, -23, -8.2, -19.6, -5.4, -18], inkW * 0.3, line())
  strand(c, hx, hy, yaw, [-1.6, -25.6, -0.8, -21.6, 2, -19.4], [-0.4, -25.6, 0.4, -21.6, 0.8, -19.4], inkW * 0.3, line())
  strand(c, hx, hy, yaw, [8, -25, 8.4, -21, 10.6, -18.6], [6.8, -25, 7.2, -21, 9.4, -18.6], inkW * 0.3, line())
  strand(c, hx, hy, yaw, [15.6, -21, 14.6, -17.4, 12, -16], [14.4, -21, 13.4, -17.4, 10.8, -16], inkW * 0.3, line())
  strand(c, hx, hy, yaw, [-15, -9, -14.4, -16, -9.6, -21], [-13.8, -9, -13.2, -16, -8.4, -21], 2, s.hairL)
  strand(c, hx, hy, yaw, [-4.6, -22.6, -1, -26, 1.4, -28.6], [-3.4, -22.6, 0.2, -26, 0.2, -28.6], 1.4, s.hairL)
  strand(c, hx, hy, yaw, [5.4, -23.4, 9, -24.4, 12.2, -26.4], [4.2, -23.4, 7.8, -24.4, 11, -26.4], 1.2, s.hairL)
}

/** kısa dalgalı: tepede yuvarlak dalgalar, öne doğru kıvrılıp alnın üstünde biten bir bukle; yanlar kısa */
function drawWave(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number) {
  blob(
    c,
    () => morph(c, WAVE, yaw, hx, hy),
    s.hair,
    { color: s.hairS, dx: -1.7, dy: -1.3 },
  )
  if (detail) hairFan(c, s, WAVE, hx, hy, yaw)
  // dalga araları (S kıvrımlı koyu tel) ve dalga sırtlarında ışık
  strand(c, hx, hy, yaw, [-10, -24.8, -8.6, -20, -11.6, -15.6], [-8.8, -24.8, -7.4, -20, -10.4, -15.6], inkW * 0.3, line())
  strand(c, hx, hy, yaw, [1, -25.8, 2.4, -21, -0.6, -16.8], [-0.2, -25.8, 1.2, -21, 0.6, -16.8], inkW * 0.3, line())
  strand(c, hx, hy, yaw, [11.6, -24.6, 12.6, -19.4, 10, -15.4], [10.4, -24.6, 11.4, -19.4, 8.8, -15.4], inkW * 0.3, line())
  strand(c, hx, hy, yaw, [18.8, -18, 16, -15.6, 16.2, -12.4], [17.6, -18, 14.8, -15.6, 15, -12.4], 0.9, s.hairS)
  strand(c, hx, hy, yaw, [-17.6, -11, -14.4, -13.4, -13.6, -9], [-15.6, -11, -13.2, -13.4, -12.4, -9], 0.9, s.hairS)
  strand(c, hx, hy, yaw, [-15.4, -6, -15.6, -14.6, -12.4, -20.6], [-14.2, -6, -14.4, -14.6, -11.2, -20.6], 2, s.hairL)
  strand(c, hx, hy, yaw, [-7.6, -24.4, -4.6, -27, -1.4, -26], [-6.4, -24.4, -3.4, -27, -0.2, -26], 1.6, s.hairL)
  strand(c, hx, hy, yaw, [3.6, -25.8, 6.6, -27.6, 9.6, -25.8], [2.4, -25.8, 5.4, -27.6, 8.4, -25.8], 1.4, s.hairL)
  strand(c, hx, hy, yaw, [14.6, -22.4, 17.4, -21, 18.6, -17.6], [13.4, -22.4, 16.2, -21, 17.4, -17.6], 1.2, s.hairL)
}

/** yan tarama: ayrım tepenin arkasında, saç öne doğru taranır ve alnın üstünde yuvarlak bir dalgayla biter */
function drawSidePart(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, yaw: number) {
  blob(
    c,
    () => morph(c, SIDE_PART, yaw, hx, hy),
    s.hair,
    { color: s.hairS, dx: -1.7, dy: -1.3 },
  )
  if (detail) hairFan(c, s, SIDE_PART, hx, hy, yaw)
  // ayrım çizgisi ve öne taranan teller
  strand(c, hx, hy, yaw, [-3, -24.6, -8.6, -22, -11.4, -17.4], [-1.8, -24.6, -7.4, -22, -10.2, -17.4], inkW * 0.34, line())
  strand(c, hx, hy, yaw, [-6.4, -18, 4, -22.6, 15.6, -16.4], [-5.2, -18, 2.8, -22.6, 14.4, -16.4], 0.9, s.hairS)
  strand(c, hx, hy, yaw, [-3.6, -14.4, 6, -18.4, 16.6, -12.4], [-2.4, -14.4, 4.8, -18.4, 15.4, -12.4], 0.9, s.hairS)
  strand(c, hx, hy, yaw, [-15.4, -6, -14.4, -18, -4, -22.6], [-14.2, -6, -13.2, -18, -2.8, -22.6], 2.1, s.hairL)
  strand(c, hx, hy, yaw, [3.6, -23.4, 11.4, -23.6, 16.6, -18.6], [2.4, -23.4, 10.2, -23.6, 15.4, -18.6], 1.5, s.hairL)
}

/** kazıma: kafatasına oturan ince saç; alın çizgisi, şakakta ve kulak arkasında inen kıl (iç ton, yumuşak) */
function drawBuzz(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number, skull: () => void, yaw: number) {
  c.save()
  c.beginPath()
  skull()
  c.clip()
  c.beginPath()
  morph(c, BUZZ, yaw, hx, hy)
  c.closePath()
  c.fillStyle = s.hairS
  c.fill()
  // tepede hafif ışık: kısa kıl üstte açık
  c.beginPath()
  c.ellipse(hx + mix(-3, 1, yaw), hy - 21, 11, 5, -0.12 * (1 - yaw), 0, TAU)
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
  strand(c, hx, hy, yaw, [14.6, -12.2, 7.6, -13.4, 0.6, -10.4], [8, -11, 1, -13, -6, -11], 0.8, s.hairS, false, false)
  c.beginPath()
  skull()
  c.closePath()
  c.strokeStyle = edgeOf(s.skin)
  c.lineWidth = edgeW()
  c.stroke()
}

/** kılığın kendi şapkasının önden çizimine geçiş payı */
const ownFront = (s: Skin, yaw: number) => (s.hat && yaw > 0.52 ? clamp01((yaw - 0.52) / 0.06) : 0)

/** kılığın kendi şapkası önden: yüz eksenine (hx + 1) göre dengeli; arkadan görünüşte siper ve düğüm çizilmez */
function drawHatFront(c: CanvasRenderingContext2D, s: Skin, hx: number, hy: number) {
  const col = s.hatC!
  const dark = s.hatS!
  const sh = { color: dark, dx: -3, dy: -2.2 }
  const x = hx + 1
  switch (s.hat) {
    case 'kasket':
      blob(
        c,
        () => {
          c.moveTo(x - 17.4, hy - 8.6)
          c.bezierCurveTo(x - 22, hy - 21, x - 12, hy - 28, x, hy - 28)
          c.bezierCurveTo(x + 12, hy - 28, x + 22, hy - 21, x + 17.4, hy - 8.6)
          c.quadraticCurveTo(x, hy - 13.4, x - 17.4, hy - 8.6)
        },
        col,
        sh,
      )
      fine(c, x, hy - 27.4, x - 7.4, hy - 22, x - 8.6, hy - 11.6, 0.9, dark)
      fine(c, x, hy - 27.4, x + 7.4, hy - 22, x + 8.6, hy - 11.6, 0.9, dark)
      if (!rear) {
        blob(
          c,
          () => {
            c.moveTo(x - 14.6, hy - 11)
            c.quadraticCurveTo(x, hy - 15.4, x + 14.6, hy - 11)
            c.quadraticCurveTo(x + 13, hy - 5.8, x, hy - 6.4)
            c.quadraticCurveTo(x - 13, hy - 5.8, x - 14.6, hy - 11)
          },
          dark,
          { color: '#2c2a34', dx: 0, dy: -1.4 },
        )
      }
      blob(c, () => c.ellipse(x, hy - 28, 2, 1.2, 0, 0, TAU), dark)
      fine(c, x - 15.8 * lit, hy - 14, x - 14.6 * lit, hy - 22, x - 6.4 * lit, hy - 25.6, 1.8, s.hairL)
      break
    case 'toque':
      blob(
        c,
        () => {
          c.moveTo(x - 15, hy - 15)
          c.bezierCurveTo(x - 27, hy - 20, x - 22, hy - 35, x - 10.6, hy - 31.6)
          c.bezierCurveTo(x - 7, hy - 39, x + 7, hy - 39, x + 10.6, hy - 31.6)
          c.bezierCurveTo(x + 22, hy - 35, x + 27, hy - 20, x + 15, hy - 15)
        },
        col,
        sh,
      )
      fine(c, x - 10, hy - 31, x - 8.4, hy - 25, x - 9.4, hy - 19.4, 1, dark)
      fine(c, x + 10, hy - 31, x + 8.4, hy - 25, x + 9.4, hy - 19.4, 1, dark)
      fine(c, x, hy - 34, x + 0.8, hy - 27, x, hy - 20, 0.8, dark)
      blob(
        c,
        () => {
          c.moveTo(x - 16.2, hy - 18.4)
          c.quadraticCurveTo(x, hy - 21.6, x + 16.2, hy - 18.4)
          c.lineTo(x + 16.6, hy - 9.6)
          c.quadraticCurveTo(x, hy - 14, x - 16.6, hy - 9.6)
        },
        col,
        { color: dark, dx: -2, dy: -1.6 },
      )
      break
    case 'beret':
      blob(
        c,
        () => {
          c.moveTo(x - 16.6, hy - 10.8)
          c.quadraticCurveTo(x, hy - 16.4, x + 16.6, hy - 10.8)
          c.bezierCurveTo(x + 25.4, hy - 15, x + 19, hy - 30, x + 0.6, hy - 30)
          c.bezierCurveTo(x - 18, hy - 30, x - 26, hy - 16, x - 16.6, hy - 10.8)
        },
        col,
        sh,
      )
      band(c, x - 16.2, hy - 12.4, x, hy - 17.4, x + 16.2, hy - 12.4, 1.4, dark)
      fine(c, x - 16.6 * lit, hy - 18.4, x - 6 * lit, hy - 22.6, x + 7 * lit, hy - 22, 0.8, dark)
      fine(c, x - 17 * lit, hy - 20.6, x - 13.4 * lit, hy - 27, x - 3 * lit, hy - 28.2, 1.8, 'rgba(255,240,214,0.42)')
      stroke(c, [x, hy - 29.6, x + 0.8, hy - 32.4], 1.4, dark)
      break
    case 'kalpak':
      blob(
        c,
        () => {
          c.moveTo(x - 17.8, hy - 8.8)
          c.lineTo(x - 17, hy - 25.6)
          c.quadraticCurveTo(x, hy - 33, x + 17, hy - 25.6)
          c.lineTo(x + 17.8, hy - 8.8)
          c.quadraticCurveTo(x, hy - 14.4, x - 17.8, hy - 8.8)
        },
        col,
        sh,
      )
      c.beginPath()
      for (const [dx, dy] of [[-12, -23.6], [-5, -26.4], [2.4, -26], [9.4, -24.4], [-8.4, -19], [-1, -20.6], [6, -20], [12.6, -18.6], [-13, -14.6], [-5, -15.6], [2.6, -16.4], [10, -14.4]]) {
        c.moveTo(x + dx, hy + dy)
        c.quadraticCurveTo(x + dx + 1.5, hy + dy + 1.4, x + dx + 0.5, hy + dy + 3.2)
      }
      c.strokeStyle = dark
      c.lineWidth = 1
      c.lineCap = 'round'
      c.stroke()
      fine(c, x - 14.6 * lit, hy - 13, x - 15 * lit, hy - 19, x - 14 * lit, hy - 24, 1.5, GLINT)
      break
    case 'yazma': {
      // alnı ve yanakları saran örtü; arkadan bütün başı kapatır
      const wrap = () => {
        c.moveTo(x - 16.6, hy + 12.6)
        c.bezierCurveTo(x - 22, hy - 8, x - 17, hy - 27, x, hy - 27)
        c.bezierCurveTo(x + 17, hy - 27, x + 22, hy - 8, x + 16.6, hy + 12.6)
        if (rear) c.quadraticCurveTo(x, hy + 25, x - 16.6, hy + 12.6)
        else {
          c.quadraticCurveTo(x + 15.6, hy - 4, x + 9.4, hy - 9.6)
          c.quadraticCurveTo(x, hy - 16.4, x - 9.4, hy - 9.6)
          c.quadraticCurveTo(x - 15.6, hy - 4, x - 16.6, hy + 12.6)
        }
      }
      blob(c, wrap, col, sh)
      fine(c, x - 15.6, hy + 4, x - 17, hy - 8, x - 9.4, hy - 16, 0.9, dark)
      fine(c, x + 15.6, hy + 4, x + 17, hy - 8, x + 9.4, hy - 16, 0.9, dark)
      fine(c, x - 17.4 * lit, hy - 6, x - 16 * lit, hy - 19, x - 5.4 * lit, hy - 24, 1.7, GLINT)
      c.fillStyle = '#f6d98a'
      c.beginPath()
      for (const [dx, dy] of [[-13, -13.4], [-6, -20.4], [4, -21.6], [12.4, -15.6], [-17.2, -1.4], [17.2, -1.4], [0, -17.4]]) {
        c.moveTo(x + dx + 1, hy + dy)
        c.arc(x + dx, hy + dy, 1, 0, TAU)
      }
      c.fill()
      if (rear) break
      // yüz kenarında oya
      c.fillStyle = '#fff3d0'
      c.beginPath()
      for (const [dx, dy] of [[-14.8, 0], [-13, -5], [-9.6, -9], [-5, -12.2], [0, -13.4], [5, -12.2], [9.6, -9], [13, -5], [14.8, 0]]) {
        c.moveTo(x + dx + 0.7, hy + dy)
        c.arc(x + dx, hy + dy, 0.7, 0, TAU)
      }
      c.fill()
      // çenenin altında düğüm
      for (const sd of [-1, 1]) {
        blob(
          c,
          () => {
            c.moveTo(x, hy + 17.6)
            c.quadraticCurveTo(x + sd * 6.4, hy + 16.6, x + sd * 9.4, hy + 23.4)
            c.quadraticCurveTo(x + sd * 5.4, hy + 23.4, x + sd * 4, hy + 26.6)
            c.quadraticCurveTo(x + sd, hy + 22.4, x, hy + 20)
          },
          col,
          { color: dark, dx: -1.4, dy: -1.4 },
        )
      }
      blob(c, () => c.ellipse(x, hy + 18, 2.7, 2.3, 0, 0, TAU), col, { color: dark, dx: -0.8, dy: -0.8 })
      break
    }
  }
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
      band(c, hx - 16, hy - 16.8, hx, hy - 20.6, hx + 16, hy - 16.6, 1.4, dark)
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
function drawGlasses(c: CanvasRenderingContext2D, hx: number, hy: number, yaw: number) {
  const nx = hx + nearEyeX(yaw)
  const nr = mix(3.9, 4.7, yaw)
  const fx = hx + farEyeX(yaw)
  const fr = mix(0.9, 4.7, yaw)
  const fy = hy + mix(1, 1.3, yaw)
  const ry = mix(4.4, 4.6, yaw)
  const rimPath = () => {
    c.beginPath()
    c.ellipse(nx, hy + 1.3, nr, 4.6, 0, 0, TAU)
    c.moveTo(fx + fr, fy)
    c.ellipse(fx, fy, fr, ry, 0, 0, TAU)
    c.moveTo(nx + nr, hy + 0.6)
    c.quadraticCurveTo((nx + nr + fx - fr) / 2, hy - 0.6 - 0.4 * yaw, fx - fr, hy + mix(0.4, 0.6, yaw))
    c.moveTo(nx - nr, hy + 0.4)
    c.lineTo(hx + mix(-8.2, -14.6, yaw), hy - 0.6)
    if (yaw > 0.3) {
      c.moveTo(fx + fr, hy + 0.4)
      c.lineTo(hx + mix(17.4, 16.6, yaw), hy - 0.6)
    }
  }
  // cam: çok hafif mavi, sol üstte ışık
  c.beginPath()
  c.ellipse(nx, hy + 1.3, nr, 4.6, 0, 0, TAU)
  c.ellipse(fx, fy, fr, ry, 0, 0, TAU)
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
  fine(c, nx - 2.8, hy - 0.8, nx - 2, hy - 2.4, nx - 0.2, hy - 2.6, 1, 'rgba(255,255,255,0.75)')
}

/** güneş gözlüğü: koyu cam, dış üst köşesi hafif kanatlı kalın çerçeve; yakın camda tek beyaz parıltı */
function drawShades(c: CanvasRenderingContext2D, hx: number, hy: number, yaw: number) {
  const n = hx + mix(3, -9.8, yaw)
  const X = (a: number, b: number) => hx + mix(a, b, yaw)
  const lenses = () => {
    // yakın cam: üstü düz, dış (sol) üst köşe kanat gibi kalkar, altı yuvarlak
    c.moveTo(n - 0.6, hy - 3.4)
    c.lineTo(n + 9.6, hy - 2.4)
    c.quadraticCurveTo(n + 10, hy + 4.6, n + 5.6, hy + 5.4)
    c.quadraticCurveTo(n + 0.6, hy + 5.6, n - 0.2, hy - 0.4)
    c.closePath()
    // uzak cam: yandan dar, kanadı yüzün kenarında; önden yakının eşi
    c.moveTo(X(14.2, 2.2), hy - 2.4)
    c.lineTo(X(17.2, 12.4), hy - mix(3.2, 3.4, yaw))
    c.quadraticCurveTo(X(17, 11.6), hy + mix(4.8, 5.4, yaw), X(15.4, 6.8), hy + mix(5, 5.5, yaw))
    c.quadraticCurveTo(X(14, 1.8), hy + mix(4.6, 5, yaw), X(14.2, 2.2), hy - 2.4)
    c.closePath()
  }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  // köprü ve kulağa uzanan sap
  stroke(c, [n + 9.6, hy - 1.6, X(14.2, 2.2), hy - 1.6], 1.1, '#3a2c3a')
  stroke(c, [n - 0.4, hy - 2.4, X(-8.4, -14.6), hy - 1.4], 1.2, '#3a2c3a')
  if (yaw > 0.3) stroke(c, [X(16, 12), hy - 2.4, X(17, 16.6), hy - 1.4], 1.2, '#3a2c3a')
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
  fine(c, n + 1.8, hy + 3.4, n + 5, hy + 4.6, n + 8.2, hy + 2.8, 1, '#5a4a78')
  fine(c, n + 1.6, hy + 1.2, n + 2.6, hy - 0.6, n + 4.4, hy - 1.4, 1.1, 'rgba(255,255,255,0.9)')
}

/**
 * kayak gözlüğü: iki gözü birden örten tek parça ayna cam (turuncudan mora), kalın çerçeve; lastik bant başın
 * çevresinden (kulağın üstünden) arkaya geçer. back: bandın arkada bittiği yer (saçın dış kenarı)
 */
function drawGoggles(c: CanvasRenderingContext2D, hx: number, hy: number, back: number, yaw: number) {
  const X = (p: number, q: number) => hx + mix(p, q, yaw)
  // bant: çerçevenin dış kenarından ensenin arkasına
  stroke(c, [X(1.8, -10), hy - 0.4, X(-6, -12.6), hy - 1.6, X(back + 1.2, -15.6), hy - 2.6], 4.4, '#4a3a7a')
  if (yaw > 0.4) stroke(c, [X(16, 12), hy - 0.4, X(17, 17.6), hy - 2.6], 4.4, '#4a3a7a')
  stroke(c, [X(0.6, -11), hy - 1.6, X(-6.6, -13), hy - 2.6, X(back + 2, -15.6), hy - 3.6], 0.9, '#f08a3a', false)
  const rimPath = () => {
    c.moveTo(X(1, -11), hy - 4.6)
    c.quadraticCurveTo(X(9.6, 1), hy - 6.4, X(17.4, 13), hy - mix(5, 4.6, yaw))
    c.quadraticCurveTo(X(18.8, 14.2), hy + mix(-1, 1, yaw), X(17.4, 12.4), hy + mix(2, 5.6, yaw))
    c.quadraticCurveTo(X(16.6, 7), hy + mix(2.2, 6.6, yaw), X(15.8, 3), hy + mix(2.8, 5.4, yaw))
    // burun çentiği
    c.quadraticCurveTo(X(14.8, 1), hy + mix(3.8, 2.8, yaw), X(13, -1), hy + 5.4)
    c.quadraticCurveTo(X(6, -5), hy + mix(7.4, 6.6, yaw), X(1.6, -10.4), hy + 5.6)
    c.quadraticCurveTo(X(-0.2, -12.2), hy + mix(0.6, 1, yaw), X(1, -11), hy - 4.6)
  }
  blob(c, rimPath, '#3a3446')
  // cam: çerçevenin içinde biraz küçük, turuncudan mora
  c.save()
  c.translate(X(9.4, 1), hy + 0.2)
  c.scale(mix(0.84, 0.88, yaw), 0.72)
  c.translate(-X(9.4, 1), -(hy + 0.2))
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
  const n = hx + mix(2.6, -9.4, yaw)
  fine(c, n + 1.4, hy + 1.6, n + 2.6, hy - 1, n + 4.8, hy - 2.6, 1.3, 'rgba(255,255,255,0.85)')
  fine(c, n + 4.4, hy + 2.6, n + 5.4, hy + 0.6, n + 7, hy - 0.8, 0.8, 'rgba(255,255,255,0.6)')
}

/** kulaklık: tepeden geçen bant, kulağın üstünde yastıklı yuvarlak kap (uzak kap başın arkasında kalır). top: bandın tepesi */
function drawPhones(c: CanvasRenderingContext2D, hx: number, hy: number, top: number, yaw: number) {
  const X = (p: number, q: number) => hx + mix(p, q, yaw)
  const col = '#2fb3a6'
  const dark = '#1d7f78'
  // bant: yakın kulaktan tepeye, oradan yüzün uzak kenarına (başın arkasına geçer)
  c.beginPath()
  c.moveTo(X(-10.4, -17), hy - 3)
  c.bezierCurveTo(X(-12, -17.6), hy + mix(top + 4, top - 3.4, yaw), X(8, 19.6), hy + mix(top - 2, top - 3.4, yaw), X(15.6, 19), hy - mix(10, 3, yaw))
  c.strokeStyle = INK
  c.lineWidth = 3 + inkW
  c.lineCap = 'round'
  c.stroke()
  c.strokeStyle = dark
  c.lineWidth = 3
  c.stroke()
  // bandın içinde yastık şeridi ve ışık
  c.beginPath()
  c.moveTo(X(-9.4, -10), hy + top + mix(6, 4, yaw))
  c.bezierCurveTo(X(-7, -7), hy + top + mix(1.4, 1.6, yaw), X(-1, -3), hy + top, X(3, 1), hy + top + mix(0.4, 0, yaw))
  c.strokeStyle = '#7fd6cc'
  c.lineWidth = 1
  c.stroke()
  // yakın kap: dış kabuk (renkli) ve yastık
  const cup = (x: number, side: number) => {
    blob(c, () => c.ellipse(x, hy + 1.2, mix(5.2, 3.6, yaw), 6.4, 0.15 * side * (1 - yaw), 0, TAU), col, { color: dark, dx: -1.6, dy: -1.4 })
    blob(c, () => c.ellipse(x + mix(1.2, 2.4, yaw) * side, hy + 1.2, mix(2.6, 1.7, yaw), mix(4, 5, yaw), 0.15 * side * (1 - yaw), 0, TAU), '#3a3446')
  }
  cup(X(-10.4, -17.4), 1)
  if (yaw > 0.6) cup(hx + 19.4, -1)
  const n = hx - 6 * yaw
  fine(c, n - 13.6, hy + 0.4, n - 13.4, hy - 2.6, n - 11, hy - 4, 1.2, 'rgba(255,255,255,0.6)')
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
      band(c, hx - 10, hy - 30.2, hx - 1, hy - 32, hx + 8, hy - 31.8, 1.2, dark)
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
/** gövdeyi dolanan kayış: uçları gövdenin dış hattında biter (küt uç), arkaya geçtiği okunur */
function sash(c: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, color: string, light?: string) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo(cx, cy, x1, y1)
  c.lineCap = 'butt'
  c.strokeStyle = edgeOf(color)
  c.lineWidth = w + edgeW() * 0.8
  c.stroke()
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
  if (light && lod) fine(c, x0 + (cx - x0) * 0.5, y0 + (cy - y0) * 0.5 - w * 0.2, cx, cy - w * 0.4, x1 + (cx - x1) * 0.3, y1 + (cy - y1) * 0.3 - w * 0.2, w * 0.3, light)
}

function drawStrap(c: CanvasRenderingContext2D, tx: number, ty: number) {
  stroke(c, [tx - 9.6, ty - 14, tx - 8.4, ty - 21.6, tx - 4, ty - 26.4], 2.1, '#7a4a2a')
  sash(c, tx - 4.6, ty - 26, tx + 3, ty - 19.6, tx + 11.4, ty - 7, 2.3, '#7a4a2a', 'rgba(255,220,180,0.5)')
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
  blob(c, () => c.roundRect(-2.8, -26, 5.6, 38, 2.4), '#d7a25e', { color: '#a8743c', dx: -1.6, dy: 0, rimless: true })
  blob(c, () => c.roundRect(-3.3, -27.4, 6.6, 4.4, 1.6), '#7a4a2a', { color: '#52301a', dx: -1.2, dy: -0.8, rimless: true })
  blob(c, () => c.roundRect(-3.3, 9, 6.6, 4, 1.6), '#7a4a2a', { color: '#52301a', dx: -1.2, dy: -0.8, rimless: true })
  stroke(c, [-2.6, -8, 2.6, -8], 0.7, '#a8743c', false)
  stroke(c, [-1.2, -20, -1.2, 6], 0.7, GLINT, false)
  c.restore()
}

/** çantanın göğüsten geçen askısı */
function drawRoleStrap(c: CanvasRenderingContext2D, tx: number, ty: number, col: string, turn: number, yaw = 0) {
  c.save()
  c.beginPath()
  torsoPath(c, tx, ty, turn, yaw)
  c.clip()
  sash(c, tx - mix(6.5, 8, yaw), ty - mix(25, 23.6, yaw), tx + mix(3.4, 0.4, yaw), ty - mix(18.6, 13.4, yaw), tx + mix(14, 11.6, yaw), ty - mix(7, 1.4, yaw), 2, col, 'rgba(255,226,190,0.4)')
  c.restore()
}

/** Telefoncunun omuz çantası: kalçada, kapaklı, tokalı; askı karşı omuzdan çapraz iner */
function drawSatchel(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  stroke(c, [tx + 6.2, ty - 25, tx - 1, ty - 14, tx - 7, ty - 5], 1.5, '#5a3418')
  c.save()
  c.translate(tx - 7.4, ty - 4 + Math.abs(sw) * 0.4)
  c.rotate(sw * 0.05)
  blob(c, () => c.roundRect(-5.6, -3.6, 10.4, 8.4, 2.2), '#9a6234', { color: '#6c3e1e', dx: -1.6, dy: -1.6, rimless: true })
  blob(
    c,
    () => {
      c.moveTo(-5.8, -3.8)
      c.lineTo(5, -3.8)
      c.lineTo(5, 0.6)
      c.quadraticCurveTo(-0.4, 2.6, -5.8, 0.6)
    },
    '#7e4c26',
    { color: '#5a3418', dx: 0, dy: -1, rimless: true },
  )
  blob(c, () => c.roundRect(-1.2, 0.2, 2.4, 2.2, 0.6), '#e4c060', { color: '#a88830', dx: -0.6, dy: -0.6, rimless: true })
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
    { color: CASE_S, dx: -1.8, dy: 0, rimless: true },
  )
  // kapak dikişi, kilitler ve tutma kulpu; ışık sol kenarda
  fine(c, -3.8, -1, -4.6, 6, -2.6, 10.2, 0.6, 'rgba(255,214,170,0.35)')
  stroke(c, [-1.6, -20, -1.8, -6, -3.4, 4], 0.8, 'rgba(255,226,196,0.4)', false)
  blob(c, () => c.roundRect(-1.1, 2.6, 2.2, 1.8, 0.5), BRASS, { color: '#9a7430', dx: -0.5, dy: -0.5, rimless: true })
  blob(c, () => c.roundRect(-1, -15.4, 2, 1.6, 0.5), BRASS, { color: '#9a7430', dx: -0.5, dy: -0.5, rimless: true })
  c.restore()
}

/** Kuryenin çantası: kalçada, kapaklı kanvas, kapakta yansıtıcı şerit; askı yakın omuzdan çapraz iner */
function drawCourierBag(c: CanvasRenderingContext2D, tx: number, ty: number, sw: number) {
  stroke(c, [tx + 6.4, ty - 25, tx - 1, ty - 14, tx - 7.4, ty - 5], 1.9, '#3e4a2c')
  c.save()
  c.translate(tx - 8.2, ty - 2.4 + Math.abs(sw) * 0.5)
  c.rotate(sw * 0.06)
  blob(c, () => c.roundRect(-7, -4.8, 13.2, 10.6, 2.4), '#6f7a44', { color: '#4c5630', dx: -1.8, dy: -1.6, rimless: true })
  blob(
    c,
    () => {
      c.moveTo(-7.2, -5)
      c.lineTo(6.4, -5)
      c.lineTo(6.4, 1.4)
      c.quadraticCurveTo(-0.4, 3.2, -7.2, 1.4)
    },
    '#5c6638',
    { color: '#3e4a2c', dx: 0, dy: -1, rimless: true },
  )
  // yansıtıcı şerit ve toka
  stroke(c, [-6.2, -1.6, 5.4, -1.6], 1.1, '#e8e2c8', false)
  blob(c, () => c.roundRect(-1.3, 0.8, 2.6, 2.2, 0.6), '#c8c2b4', { color: '#8a8478', dx: -0.6, dy: -0.6, rimless: true })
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
  blob(c, () => c.ellipse(0, 10, 5.8, 5.6, 0, 0, TAU), COPPER, { color: COPPER_S, dx: -1.6, dy: -1.2, rimless: true })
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
  blob(c, () => c.roundRect(-1.6, -21.4, 3.2, 10.4, 0.9), '#6a3018', { color: '#45200f', dx: -0.8, dy: 0, rimless: true })
  for (const py of [-24.6, -22.6, -20.6]) stroke(c, [-2.2, py, -4.4, py - 0.4], 1, '#2a1810')
  blob(c, () => c.roundRect(-2.4, -26.2, 4.8, 6.2, 1.8), MULBERRY, { color: MULBERRY_S, dx: -1, dy: -0.6, rimless: true })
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
    { color: MULBERRY_S, dx: -1.7, dy: 0, rimless: true },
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
  blob(c, () => c.roundRect(-6.4, -4.6, 12.4, 10.8, 2), '#ece2c8', { color: '#c4b48e', dx: -1.6, dy: -1.4, rimless: true })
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
function drawSilver(c: CanvasRenderingContext2D, x: number, ty: number, yaw: number) {
  const tx = x - 0.6 * yaw
  for (const [dx, dy] of SILVER_AT) {
    blob(c, () => c.arc(tx + dx, ty + dy, 1.05, 0, TAU), '#dfe3ea', { color: '#8a909c', dx: 0.4, dy: 0.4 })
    c.fillStyle = 'rgba(255,255,255,0.9)'
    c.beginPath()
    c.arc(tx + dx - 0.35, ty + dy - 0.35, 0.35, 0, TAU)
    c.fill()
  }
  // önden dizinin eşi öbür önde
  if (yaw > 0.5) for (const [dx, dy] of SILVER_AT) blob(c, () => c.arc(x - (dx - 0.6) * (yaw * 2 - 1), ty + dy, 1.05, 0, TAU), '#dfe3ea', { color: '#8a909c', dx: 0.4, dy: 0.4 })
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
  band(c, 1, -1, 6, -10, 9, -5, 1.1, '#995338')
  band(c, 9, -5, 12, -2, 15, -6, 1.1, '#995338')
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
function drawCamera(c: CanvasRenderingContext2D, x: number, y: number, rot: number, k = 1, yaw = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(k, k)
  blob(c, () => c.roundRect(-3.6, -3.2, 7.2, 6.4, 1.4), '#2e2a30', { color: '#18151a', dx: -1, dy: -1 })
  blob(c, () => c.roundRect(-3.6, -3.4, 7.2, 2.4, 1), '#d2cdc2', { color: '#9a958c', dx: -0.6, dy: -0.6 })
  blob(c, () => c.roundRect(mix(3.2, -2.2, yaw), mix(-1.6, -1.5, yaw), mix(3.4, 4.4, yaw), mix(4, 4.4, yaw), mix(1, 2.2, yaw)), '#3a3640', { color: '#1c1a20', dx: -0.8, dy: -0.6 })
  // objektifin camı ve deklanşör düğmesi
  c.beginPath()
  c.ellipse(mix(6.6, 0, yaw), mix(0.4, 0.7, yaw), mix(0.8, 1.3, yaw), mix(1.6, 1.3, yaw), 0, 0, TAU)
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
  stroke(c, [tx - 9.4, ty - 12, tx - 8, ty - 21.6, tx - 3.6, ty - 26.4], 2.2, '#b0302e')
  sash(c, tx - 4.2, ty - 26, tx + 3, ty - 19.4, tx + 11.3, ty - 6, 2.4, '#b0302e')
  c.setLineDash([1.2, 1.6])
  c.beginPath()
  c.moveTo(tx - 4.2, ty - 26)
  c.quadraticCurveTo(tx + 3, ty - 19.4, tx + 11.3, ty - 6)
  c.strokeStyle = '#f2c45a'
  c.lineWidth = 0.8
  c.stroke()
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
 * opts.part: yalnız gövde ya da yalnız yer gölgesi (render.ts ışığı gövdeye uygulayıp gölgeyi altına basar); boşsa ikisi.
 * flip: sola bakar. t: saniye (atkı ve saç salınımı, nefes). opts.flow: atkının savrulması (0 sarkık .. 1,4 dash).
 */
export function drawHero(c: CanvasRenderingContext2D, look: Look, pose: Pose, x: number, y: number, size: number, flip: boolean, t: number, opts: { moving?: boolean; sx?: number; sy?: number; scarf?: string; scarfS?: string; acc?: Kit; flow?: number; yaw?: number; chain?: TurnChain; part?: 'body' | 'shadow' } = {}) {
  marks = size > MARK_SIZE || (bust && detail)
  lod = size > FINE_SIZE
  // başa bir şey takılmamışsa kılığın kendi baş eşyası (bandana, toka) aksesuar gibi çizilir
  const kit = withOwnHead(look, opts.acc ?? NO_KIT)
  // Mağaza görünümü (saç, ten, kıyafet, göz, ifade) kombinle birlikte gelir; sonuç önbellekte
  const s = resolveSkin(look, kit.look, opts.scarf, opts.scarfS)
  const moving = !!opts.moving
  const wasSoft = soft
  const wasFigure = setFigure(true)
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
  lit = flip !== (opts.sx ?? 1) < 0 ? -1 : 1
  const lean = (pose.lean ?? 0) * (1 - yaw)
  // önden poz (dans): gövdeninki `fw`, kolların ve bacakların ağırlığı kendi dönüşlerinden
  const fr = pose.front
  const fg = fr ? fr.w * damp : 0
  const fw = fg * yaw
  const headTurn = FACE_MIN + (1 - FACE_MIN) * (ch ? ch.hy * damp : yaw)
  const bob = mix((pose.bob ?? 0) + (pose.ground ? groundBob(pose) : 0), fr?.hipY ?? 0, fw)
  // ağırlık (önden): dizi düz olan bacak yükü taşır, kalça onun üstüne kayar, omuzlar ters yana yatar. Oyundaki dönüşte tam önde
  // sıfırdır: aynalama o anda olur, gövde yana sıçramaz. Menüde ve portrede (dönüş zinciri yok) ağırlık hep hafifçe bir bacaktadır
  const wt = yaw ? Math.max(-1, Math.min(1, (pose.legs[0][1] - pose.legs[1][1]) / 30)) * yaw * (ch ? Math.min(1, 4 * (1 - yaw)) : 1) + (ch || !pose.ground ? 0 : 0.4 * yaw) : 0
  const roll = mix(-wt * 0.05, fr?.roll ?? 0, fw)
  const hipX = mix(lean - wt * 1.9, fr?.hipX ?? 0, fw)
  const hipY = HIP_Y + bob
  const tx = hipX + lean * 0.3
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
  const twist0 = pose.twist ?? 0
  const tw = twist0 * (1 - yaw)
  /** gövdenin kendi dönüşü: önden omuz hattı kalçanın tersine kayar */
  const chest = mix(twist0 * (1 - 0.4 * yaw) * (ch ? 1 - yaw : 1), fr?.twist ?? 0, fw)
  // uzak omuz dönüşün başında öne çıkar: üç çeyrekte kolun tamamı gövdenin önünden okunur
  const armFar = (1 - (1 - armYaw) * (1 - armYaw)) * YAW_ARM_FAR
  const armNear = -armYaw * YAW_ARM_NEAR
  const hipFar = hipYaw * YAW_HIP_FAR
  // leğen kemiği: yükü taşıyan kalçanın eklemi yukarıda, öbürü aşağıda (önden poz bacakları bu köklerden çözer)
  const pelvis = Math.sin(fr?.pelvis ?? 0) * PELVIS_X * fg * hipYaw
  const hipYFar = hipY - pelvis
  const hipYNear = hipY + pelvis
  const footFar = mix(footOf(pose, 0), fr?.heel[0] ?? 0, fg * hipYaw)
  const footNear = mix(footOf(pose, 1), fr?.heel[1] ?? 0, fg * hipYaw)
  const hipNear = -hipYaw * YAW_HIP_NEAR
  const legMirror = !!ch && ch.pm && damp > 0.5
  const headMirror = !!ch && ch.hm && damp > 0.5
  // baş: gövde eğilince yüz ileriye bakmayı sürdürür (yürürken başın gecikmeli sallanışı pozun `head`inde)
  const nod = (-tilt * 0.45 + (pose.head ?? 0)) * (1 - headTurn)
  // omurga: gövde kalçayla omuz arasında bükülür (tek parça tahta gibi dönmez); eşya tutan imza hareketinde düz durur
  const bend = mix((pose.bend ?? 0) * (1 - yaw * 0.7) * damp, fr?.bend ?? 0, fw)
  const hem = mix((pose.hem ?? 0) * (1 - yaw), fr?.hem ?? 0, fw)
  const shoulder = spineShift(22, bend, 0)
  const shrugFar = (fr?.shrug[0] ?? 0) * fw
  const shrugNear = (fr?.shrug[1] ?? 0) * fw
  /** üst gövde kalçadan eğilir; bacaklar eğilmez */
  const upper = () => {
    c.translate(hipX, hipY)
    c.rotate(tilt + roll)
    c.translate(-hipX, -hipY)
  }
  if (pose.ground && opts.part !== 'body') {
    // Yumuşak gövde gölgesi ve tek tek tabanların teması
    c.fillStyle = CONTACT
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.ellipse(lean * 0.5, -0.4, 16 - i * 3.4, 3 - i * 0.6, 0, 0, TAU)
      c.fill()
    }
    const m = legMirror ? -1 : 1
    contact(c, hipX + m * (hipFar - 2.5), hipYFar, fl, footFar, hipYaw, 1, m, fr?.legs[0], fg * hipYaw)
    contact(c, hipX + m * (hipNear + 2), hipYNear, nl, footNear, hipYaw, -1, m, fr?.legs[1], fg * hipYaw)
  }
  if (opts.part === 'shadow') {
    c.restore()
    soft = wasSoft
    figure = wasFigure
    lit = 1
    return
  }
  // uzak kol ve bacak önce, gövde, yakın bacak, atkı, kafa, yakın kol (pelerin hepsinin arkasında)
  c.save()
  upper()
  /** gövdenin dönen yüzeyine çizer (her çağrı temiz dönüşümle başlar) */
  const body = () => (yaw > 0.02 || bend || hem ? bodyYaw.begin(c, TORSO_SHAPE, tx + 0.4, ty, 11.2, yaw, 0.08, bend, hem) : c)
  /** aynı gövde, kaydırmasız: kendi ön anahtarı olan parçalar (`Morph`) dönüşü kendileri çizer, yalnız omurga eğrisi kalır */
  const plain = () => (bend || hem ? bodyYaw.begin(c, TORSO_SHAPE, tx + 0.4, ty, 11.2, 0, 0, bend, hem) : c)
  /** kalça çantası: önden yana kayar, askısı karşı omza uzanır */
  const hipBag = (draw: (g: CanvasRenderingContext2D) => void) => {
    if (yaw < 0.02) return draw(body())
    c.save()
    c.translate(tx - 0.8 * yaw, 0)
    c.scale(1 + 0.2 * yaw, 1)
    c.translate(-tx, 0)
    draw(c)
    c.restore()
  }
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
  // vesikalıkta sırt eşyası omzun arkasında portrenin kendi yerindedir (portraitDraw); kanat ve saz oyundaki çizimin aynısıdır
  const gear = !bust || kit.back === 'kanat' || kit.back === 'saz'
  if (gear && kit.back === 'pelerin') behind(true, () => drawCape(c, tx, ty + breath, t, opts.flow ?? (moving ? 1 : 0), lift))
  /** gövde bize dönünce iki kol da gövdenin önünde, saçın ve atkının ardındadır (iki yan eşit dursun); yakın kol tek anda geçer, kesik omuz görünmez */
  const fore = armYaw > 0.66
  const foreFar = clamp01((armYaw - 0.6) / 0.3)
  const farArm = () => drawArm(c, s, tx - 4 + shoulder + armFar + twist(fa[0]) - tw * 2.4 - (fr?.inset[0] ?? 0) * fw, sY + Math.abs(tw) * 0.4 + (1.4 - chest) * armYaw - shrugFar, fa[0], fa[1], false, armReach(pose, 0), pose.palm, armYaw, pose.hands, fr?.arms[0], fg * armYaw, !!fr?.under[0], (fr?.point[0] ?? 0) * fw)
  const nearArm = () => drawArm(c, s, tx + 4 + shoulder + armNear + twist(na[0]) + tw * 2.8 + (fr?.inset[1] ?? 0) * fw, sY + (1.4 + chest) * armYaw - shrugNear, na[0], na[1], true, armReach(pose, 1), pose.palm, armYaw, pose.hands, fr?.arms[1], fg * armYaw, !!fr?.under[1], (fr?.point[1] ?? 0) * fw)
  /** elleri arkada birleşen kollar önden gövdenin ardında kalır */
  const hidden = pose.hands === 'behind'
  /** uzak kol gövdenin kenarını dönüp öne geçer: göğsün üstünde dış kenardan içe doğru açılır (yarı saydam hayalet yok) */
  const farOver = () => {
    if (foreFar <= 0) return
    c.save()
    if (foreFar < 1) {
      c.beginPath()
      c.rect(tx + mix(12, -14, foreFar), ty - 120, 120, 240)
      c.clip()
    }
    farArm()
    c.restore()
  }
  /** önden pozda kol gövdenin ardından geçiyor mu */
  const farUnder = hidden || (fw > 0.5 && fr!.under[0])
  const nearUnder = hidden || (fw > 0.5 && fr!.under[1])
  if (foreFar < 1 || farUnder) farArm()
  if (nearUnder && fore) nearArm()
  c.restore()
  if (legMirror) {
    c.save()
    c.translate(hipX, 0)
    c.scale(-1, 1)
    c.translate(-hipX, 0)
    lit = -lit
  }
  const farLeg = () => drawLeg(c, s, hipX - 2.5 + hipFar, hipYFar, fl[0], fl[1], false, footFar, hipYaw, false, fr?.legs[0], fg * hipYaw)
  // önden: bize yakın olan bacak üstte
  const over = hipYaw > 0.6 && Math.sin(rad(fl[0])) + Math.sin(rad(fl[0] - fl[1])) > Math.sin(rad(nl[0])) + Math.sin(rad(nl[0] - nl[1]))
  if (fw > 0) {
    // dansta bacaklar açılır: iki uyluğun arasını kapatan ağ (eteğin altında boşluk kalmaz)
    c.fillStyle = s.pants
    c.beginPath()
    c.ellipse(hipX, hipY + 2.4, 8 * fw, 5.6, 0, 0, TAU)
    c.fill()
  }
  if (!over) farLeg()
  drawLeg(c, s, hipX + 2 + hipNear, hipYNear, nl[0], nl[1], true, footNear, hipYaw, false, fr?.legs[1], fg * hipYaw)
  if (over) farLeg()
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
    if (gear && kit.back === 'heybe') drawBag(c, tx, ty, bagSw)
    if (kit.back === 'saz') drawBackSaz(c, tx, ty, bagSw)
    if (gear) drawHeroBack(c, kit.back, tx, ty, t, bagSw, opts.flow ?? (moving ? 1 : 0), lift)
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
  drawNeck(c, s, tx, ty + breath, yaw)
  drawTorso(plain(), s, tx, ty, chest, yaw)
  if (s.silver) drawSilver(plain(), tx, ty, yaw)
  if (s.splat) drawSplats(body(), tx, ty)
  if (s.coatTail) drawCoatTail(plain(), s, tx, ty, opts.flow ?? (moving ? 1 : 0), nl[0], fl[0], yaw)
  if (s.coatTail && nl[0] > 92 && !legMirror) {
    // taklada karına çekilen yakın bacak eteğin önündedir (yoksa bacaklar paltonun içinde kaybolur)
    c.save()
    c.translate(hipX, hipY)
    c.rotate(-tilt)
    c.translate(-hipX, -hipY)
    drawLeg(c, s, hipX + 2 + hipNear, hipY, nl[0], nl[1], true, footOf(pose, 1), hipYaw, true)
    c.restore()
  }
  if (role === 'tube') drawRoleStrap(plain(), tx, ty, '#6a3e24', chest, yaw)
  if (role === 'violin') drawRoleStrap(plain(), tx, ty, '#3a221a', chest, yaw)
  if (role === 'kemence') drawRoleStrap(plain(), tx, ty, '#7a1e28', chest, yaw)
  if (role === 'satchel') hipBag((g) => drawSatchel(g, tx, ty, bagSw))
  if (role === 'courier') hipBag((g) => drawCourierBag(g, tx, ty, bagSw))
  if (role === 'paint') hipBag((g) => drawPaintTote(g, tx, ty, bagSw))
  if (role === 'pan') hipBag((g) => drawPan(g, tx, ty, bagSw))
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
    band(c, tx - 9, ty - 4.6, tx, ty - 3.2, tx + 6, ty - 4.4, 1.5, s.coatS)
    fine(c, tx - 9.4, ty + 2, tx - 10.6, ty + 12, tx - 9.8, -bob - 9, 1.2, GLINT)
  }
  if (s.prop === 'apron') {
    const g = plain()
    const side = 1 - yaw
    const ax = (a: number, b: number) => tx + mix(a, b, yaw)
    // önlük: göğüsten dize; şeritli önlük (Defne) koşarken etek ucundan geriye savrulur
    const seam = s.leatherApron ? '#683224' : '#cfc8ba'
    const fl = s.apronTrim ? (opts.flow ?? (moving ? 1 : 0)) * (-1.8 + Math.sin(t * 11) * 0.9 - 1.1 * lift) * (1 - yaw * 0.8) : 0
    blob(
      g,
      () => {
        g.moveTo(ax(-3, -6), ty - 20)
        g.lineTo(ax(8.5, 6), ty - 20)
        g.quadraticCurveTo(ax(9.25, 6.4) + fl * 0.2, ty - 5.5, ax(10, 8.8) + fl * 0.4, ty + 9)
        g.quadraticCurveTo(ax(3, 0) + fl, ty + 11 + yaw, ax(-4.5, -8.8) + fl * 1.5, ty + 9 - fl * 0.3)
        // yandan sol kenar yakın kolun altında düz iner
        if (side < 1) g.quadraticCurveTo(ax(-3.75, -6.4) + fl * 0.75 * side, ty - 5.5 - fl * 0.15 * side, ax(-3, -6), ty - 20)
        g.closePath()
      },
      s.leatherApron ? '#aa5e35' : '#f6f2ea',
      { color: seam, dx: -2, dy: 0, rimless: true },
    )
    // bel bağı ve cep
    fine(g, ax(-4, -7), ty - 5, ax(2, 0), ty - 4, ax(7.6, 7), ty - 5.2, 0.9, seam)
    fine(g, ax(-1.6, -3.6), ty + 1, ax(1.6, 0), ty + 3.4, ax(5, 3.6), ty + 1, 0.9, seam)
    if (s.apronTrim) {
      // kırmızı kenar şeridi (üstte ve etek ucunda), bel bağının sarkan ucu
      band(g, ax(10, 8.8) + fl * 0.4, ty + 8.4, ax(3, 0) + fl, ty + 10.4 + yaw, ax(-4.3, -8.8) + fl * 1.5, ty + 8.4 - fl * 0.3, 1.4, s.apronTrim)
      stroke(g, [ax(-2.8, -5.8), ty - 19.4, ax(8.4, 5.8), ty - 19.4], 1.2, s.apronTrim, false)
      if (yaw < 0.5) stroke(g, [tx - 4.6, ty - 4.8, tx - 7 + fl * 0.6, ty + 1.4, tx - 6.2 + fl, ty + 4.6], 0.9, '#e8e2d6')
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
  if (soft && !s.robe && fore && !pose.hands) armShadow(c, tx, ty, chest, tx + 4 + shoulder + armNear + twist(na[0]), sY + 1.4, na[0], na[1], armReach(pose, 1), armYaw, yaw)
  // önden göğse kalkan yumruk atkının ve saçın önündedir
  const raised = (a: [number, number], k: number) => armYaw > 0.6 && Math.sin(rad(a[1])) > 0 && Math.cos(rad(a[0])) * UPPER + Math.cos(rad(a[1])) * FORE * k < 9
  const farUp = fw > 0.5 ? fr!.arms[0][3] < -3 : raised(fa, armReach(pose, 0))
  const nearUp = fw > 0.5 ? fr!.arms[1][3] < -3 : raised(na, armReach(pose, 1)) || (pose.hands === 'chin' && armYaw > 0.6)
  /** atkı: arkaya uçan uç (`tail`) önden kolun ardında, sargı ve göğse inen uç kolun önündedir */
  const scarf = (tail: boolean, over = false) => {
    if (!s.bare && (!tail || yaw < 0.9)) drawScarf(yaw > 0.02 ? scarfYaw.begin(c, SCARF_SHAPE, tx + 0.4, ty, 11.2, yaw) : c, c, s, tx, ty + breath, t, opts.flow ?? (moving ? 1 : 0), lift, yaw, tail, over, pose.trail ?? 0)
  }
  if (fore) scarf(true)
  if (!farUp && !farUnder) farOver()
  if (fore && !nearUp && !nearUnder) nearArm()
  if (!fore) scarf(true)
  scarf(false)
  const held = play > 0.35
  // kuryenin boynundaki fotoğraf makinesi (imza hareketinde göze kalkar); askı boyundan iner
  const down = s.role === 'courier' && play > 0 ? photoDown(playT) : 0
  const shoot = s.role === 'courier' && play > 0.35 && down < 0.5
  const cam = s.role === 'courier' ? (shoot ? CAM_EYE : CAM_CHEST) : null
  if (cam && yaw > 0.3) stroke(c, [tx + 5.4 * yaw, ty - 24 + breath, tx + 2.8, ty + cam[1] - 1.8 + breath], 0.7 * yaw, '#3a2a24', false)
  if (cam) stroke(c, [tx + mix(0.4, -5.4, yaw), ty - 26 + 2 * yaw + breath, tx + cam[0] * (1 - yaw) - 2.6, ty + cam[1] - 2.8 + (shoot ? 0 : breath)], 0.7, '#3a2a24', false)
  const bowing = s.role === 'violin' && play > 0.35
  // keman çenenin altında: baştan önce çizilir (çene ve boyun kuyruk ucunu örter), uzak elin parmakları sapın üstünde
  if (bowing) drawViolinPlay(c, tx, ty)
  if (bowing) drawViolinFingers(c, s, tx, ty)
  const chinShade = () => {
    // çenenin boyna ve atkıya düşen gölgesi
    c.fillStyle = CAST
    c.beginPath()
    c.ellipse(tx + 2 * (1 - yaw), ty - (s.bare ? 29.2 : 28.6) + breath, s.bare ? 4 : 6, s.bare ? 1.5 : 2.2, 0, 0, TAU)
    c.fill()
  }
  if (soft) chinShade()
  // kafa boyuna göre biraz büyük: sevimli oran
  c.save()
  c.translate(tx + 1 - yaw, ty - 28 + breath)
  c.rotate(mix((headMirror ? -nod : nod) - roll * 1.4, (fr?.head ?? 0) - roll, fw))
  c.scale(headMirror ? -HEAD_K : HEAD_K, HEAD_K)
  // tam önde kafatasının ortası boynun üstündedir (yandan bakınca yüz öndedir)
  c.translate(-(tx + 1) - 2.5 * headTurn, -(ty - 28))
  if (headMirror) lit = -lit
  drawHead(c, s, tx + 1, ty, !!pose.blink, pose.hair ?? 0, lift, t, moving, pose.mood === 'happy', kit, pose.gaze ?? 0, pose.mouth, headTurn, (fr?.look ?? 0) * fw * (headMirror ? -1 : 1))
  if (headMirror) lit = -lit
  c.restore()
  if (held && s.role === 'tube') drawFieldMap(c, tx, ty, playT, play)
  if (held && s.role === 'satchel') drawPhone(c, tx, ty, playT, play)
  // makine göze kalkınca yüzün önünde, ellerin arasında (yakın el altından tutar)
  if (!fore) {
    if (soft && !s.robe) armShadow(c, tx, ty, tw, tx + 4 + shoulder + armNear + twist(na[0]) + tw * 2.8, sY, na[0], na[1], armReach(pose, 1), armYaw, yaw)
    if (!nearUp || hidden) nearArm()
  }
  if (farUp && !farUnder) farOver()
  if (nearUp && !nearUnder) nearArm()
  if ((farUp || nearUp) && !hidden && !s.bare && pose.hands !== 'chin') {
    // kalkan kolun omzu atkının altında kalır
    c.save()
    c.beginPath()
    c.moveTo(tx - 14, ty - 28)
    c.quadraticCurveTo(tx, ty - 33.6 + breath, tx + 14, ty - 28)
    c.lineTo(tx + 14, ty - 14)
    c.lineTo(tx - 14, ty - 14)
    c.closePath()
    c.clip()
    scarf(false, true)
    if (soft) chinShade()
    c.restore()
  }
  // boyunda asılı makine göğsün önünde, yakın kolun önünde sallanır
  if (cam && !shoot) drawCamera(c, tx + CAM_CHEST[0] * (1 - yaw), ty + CAM_CHEST[1] + breath + yaw, 0.1 * (1 - yaw) + bagSw * 0.04, 1, yaw)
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
  figure = wasFigure
  lit = 1
}

const mirrored: Bones = [0, 0, 0, 0]
/** önden poz arkadan bakınca ters yana çalışır */
const mirrorBones = (b: Bones) => {
  mirrored[0] = -b[0]
  mirrored[1] = b[1]
  mirrored[2] = -b[2]
  mirrored[3] = b[3]
  return mirrored
}
/** arkadan görünüşün bir uzvu, oyundaki iskelet ve fırçayla: `left` izleyenin solundaki; (x, y) kalça ya da omuz */
export function drawRearLimb(c: CanvasRenderingContext2D, s: Skin, kind: 'arm' | 'leg', pose: Pose, i: 0 | 1, left: boolean, x: number, y: number) {
  rear = true
  const fr = pose.front
  if (kind === 'leg') drawLeg(c, s, x, y, pose.legs[i][0], pose.legs[i][1], left, footOf(pose, i), 1, false, fr && mirrorBones(fr.legs[i]), fr?.w)
  else drawArm(c, s, x, y, pose.arms[i][0], pose.arms[i][1], left, armReach(pose, i), pose.palm, 1, pose.hands, fr && mirrorBones(fr.arms[i]), fr?.w, false, (fr?.point[i] ?? 0) * (fr?.w ?? 0))
  rear = false
}

/** arka saçın ucu: [yarı genişlik, boy, sivri tutam sayısı] (göz hattından aşağı); yazılmayan saç ensede biter */
const REAR_HAIR: Partial<Record<Back, readonly [number, number, number]>> = { long: [16, 31, 5], wavy: [18, 32, 5], straight: [15, 42, 4], bob: [18.6, 14.5, 0] }
/** dalgalı, kıvırcık ve dağınık saçın tepesindeki kabarıklar: [açı (derece, 0 tepe), yarıçap] */
const REAR_CURLS: ReadonlyArray<readonly [number, number]> = [[-84, 5.4], [-60, 6], [-36, 5.6], [-12, 6.2], [12, 5.8], [36, 6.2], [60, 5.6], [84, 5.4]]

/** saçın önüne ya da şakağa takılan küçük parçalar: arkadan saçın ardında kalır */
const REAR_CLIPS: ReadonlySet<AccessoryId> = new Set<AccessoryId>(['kiraz', 'lale', 'kelebek', 'fiyonk'])

/**
 * Başın arkası: ön görünüşle aynı kafatası, aynı saç boyu, aynı fırça (hat, gölge, tutam teli, tepede ışık). (x, y) ensedeki dönüm
 * noktası. Kulaklar iki yandan taşar; topuz, örgü ve başlık öndeki çizimin aynalanmışıdır (tek yana takılan toka doğru yanda kalır).
 */
export function drawRearHead(c: CanvasRenderingContext2D, look: Look, kit0: Kit, x: number, y: number, rot: number, t: number, moving: boolean, hair: number, lift: number, opts: { scarf?: string; scarfS?: string } = {}) {
  const kit = withOwnHead(look, kit0)
  const s = resolveSkin(look, kit.look, opts.scarf, opts.scarfS)
  const acc = kit.head
  const back = s.back ?? 'none'
  const front = frontOf(s)
  const an = { t, moving, hair, lift }
  const f = clamp01(hair)
  // savrulan uçlar: saat ve hızdan
  const sw = Math.sin(t * (moving ? 11 : 1.7)) * (moving ? 1.4 : 0.4)
  const up = lift * 7 + f * 3
  const seat = COVERS_HEAD.has(acc) ? hatSeat(acc, front, back, true) : null
  const turned = FRONT_HATS.has(acc) ? 1 : 0
  const seatF = seat && turned ? hatSeat(acc, front, back, false) : null
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(HEAD_K, HEAD_K)
  // yerel birim: göz hattı 0, baş ortası x = 0
  c.translate(0, -19)
  // boyun: atkılıda atkının içine gömülür
  stroke(c, [0, 12, 0, s.bare ? 19 : 13.4], 7.3, s.skinS)
  for (const sd of [-1, 1]) {
    // kulağın arkası: ten rengi kepçe, saça değdiği yerde gölge
    blob(c, () => c.ellipse(16.6 * sd, 2, 3.4, 5, 0.12 * sd, 0, TAU), s.skin, { color: s.skinS, dx: -1 * sd, dy: -1 })
    fine(c, 15.6 * sd, -1, 17 * sd, 1.6, 15.8 * sd, 5, 0.9, s.skinS)
  }
  const mirrored = (draw: () => void) => {
    c.save()
    c.scale(-1, 1)
    lit = -lit
    draw()
    lit = -lit
    c.restore()
  }
  // öne ve şakağa takılan toka saçın arkasındadır: yalnız başın dışına taşan ucu görünür
  if (REAR_CLIPS.has(acc)) mirrored(() => drawHeadGear(c, c, s, acc, -1, 0, 1, turned, seat, seatF, an))
  // başlık altındaki kabarık saç: tepesi başlığın içinde ezilir, iki yanda ve ensede yumuşak taşar
  if (back === 'afro' && seat) blob(c, () => c.ellipse(0, 4.6, 23, 11.4, 0, 0, TAU), s.hair, { color: s.hairS, dx: -3.4, dy: -2.2 })
  c.save()
  if (seatF) {
    c.scale(-1, 1)
    clipUnderHat(c, heroHeadFront(-1, 0), seatF)
    c.scale(-1, 1)
  } else if (seat || (s.hat && s.hat !== 'yazma' && !ON_HEAD.has(acc))) {
    // önden çizimi olmayan başlık: saç kenar hattının altında kalır, yanlarda başlığa doğru yuvarlanır
    c.beginPath()
    c.moveTo(-60, 107)
    c.lineTo(-60, 0)
    c.lineTo(-22, 0)
    c.quadraticCurveTo(-20, -12, -9, -15)
    c.lineTo(9, -15)
    c.quadraticCurveTo(20, -12, 22, 0)
    c.lineTo(60, 0)
    c.lineTo(60, 107)
    c.closePath()
    c.clip()
  }
  if (back === 'afro' && !seat) drawHairBack(c, 'afro', heroHeadFront(0, 0), an, s, false)
  const spec = REAR_HAIR[back]
  const [w, len, tips] = spec ?? [12.6, 12.5, 5]
  const buzz = front === 'buzz' && !spec
  const bumps = front === 'curly' || front === 'messy' || front === 'wave' || front === 'quiff'
  const big = front === 'curly' ? 1 : front === 'quiff' ? 0.55 : 0.75
  const top = buzz ? -23 : -25.4
  const wide = buzz ? 16.6 : 17.8
  const mass = () => {
    c.moveTo(-wide, 1)
    if (bumps) {
      let px = -wide
      let py = 1
      for (const [deg, rr] of REAR_CURLS) {
        const a = rad(deg + 12)
        const nx = Math.sin(a) * wide
        const ny = -9 - Math.cos(a) * 16
        const k = (rr * big) / Math.hypot(nx - px || 1, ny - py)
        c.quadraticCurveTo((px + nx) / 2 + (ny - py) * k * 1.3, (py + ny) / 2 - (nx - px) * k * 1.3, nx, ny)
        px = nx
        py = ny
      }
      c.lineTo(wide, 1)
    } else {
      c.bezierCurveTo(-wide - 1.6, -14, -13, top, 0, top)
      c.bezierCurveTo(13, top, wide + 1.6, -14, wide, 1)
    }
    if (!tips) {
      // küt kesim: çene hizasında, köşeleri yuvarlak
      c.bezierCurveTo(wide + 1.4, 6, w + 1, len - 5, w - 1 + sw * 0.3, len - 0.6)
      c.quadraticCurveTo(sw * 0.4, len + 2.6, -w + 1 + sw * 0.3, len - 0.6)
      c.bezierCurveTo(-w - 1, len - 5, -wide - 1.4, 6, -wide, 1)
      return
    }
    if (!spec) {
      // kısa ya da toplanmış saç: ense çizgisi yuvarlak ve temiz; sivri uçlar yüzün önündeki sakal gibi okunuyordu
      const tidy = buzz || back !== 'none'
      c.bezierCurveTo(wide + 0.4, 6.4, 13.8, 9.6, 9.8 + sw * 0.4, 11.4)
      if (tidy) c.quadraticCurveTo(0, 15, -9.8 + sw * 0.4, 11.4)
      else {
        c.quadraticCurveTo(7.4 + sw, 14.2, 3.4 + sw * 0.6, 12.9)
        c.quadraticCurveTo(0.6 + sw, 15.2, -3.4 + sw * 0.6, 12.9)
        c.quadraticCurveTo(-6.6 + sw, 14.4, -9.8 + sw * 0.4, 11.4)
      }
      c.bezierCurveTo(-13.8, 9.6, -wide - 0.4, 6.4, -wide, 1)
      return
    }
    const y1 = len - up
    const wv = back === 'wavy' ? 3 : 0
    c.bezierCurveTo(wide + 0.8 + wv, len * 0.35, w + 1.4 - wv, len * 0.7, w + sw, y1 - 1.6)
    // sivri uçlar: her tutamın ucu biraz başka boyda, araları kısa
    const step = (w * 2) / tips
    for (let i = 0; i < tips; i++) {
      const xr = w - i * step
      const drop = i % 2 ? 2.8 : 1
      if (i) c.lineTo(xr + sw, y1 - 3)
      c.quadraticCurveTo(xr - step * 0.3 + sw, y1 + drop * 0.4, xr - step * 0.62 + sw * 1.3, y1 + drop + 1.2)
      c.quadraticCurveTo(xr - step * 0.86 + sw, y1 + drop * 0.2 - 1, xr - step + sw, y1 - (i === tips - 1 ? 1.6 : 3))
    }
    c.bezierCurveTo(-w - 1.4 + wv, len * 0.7, -wide - 0.8 - wv, len * 0.35, -wide, 1)
  }
  blob(c, mass, buzz ? s.hairS : s.hair, { color: s.hairS, dx: -3.4, dy: -2.2 })
  if (!buzz) {
    const gather = back === 'tail' || back === 'braid' || back === 'hightail' || back === 'bun' || back === 'buns' || back === 'crown'
    const gy = back === 'tail' || back === 'braid' ? -5 : -19
    if (gather) {
      // toplanmış saç: teller bağın olduğu yere akar
      for (const [dx, dy] of [[-15, 4], [-8, 11], [8, 11], [15, 4], [-14.6, -9], [14.6, -9]]) fine(c, dx, dy, dx * 0.62, (dy + gy) / 2 - 1.4, dx * 0.12, gy, 0.8, s.hairS)
    } else {
      // tepedeki girdaptan inen tutamlar
      fine(c, 2.4, -19, 0, -21, -1.6, -18.4, inkW * 0.3, line())
      for (const u of [-0.72, -0.3, 0.16, 0.6]) fine(c, u * 6, -18, u * wide * 1.24, len * 0.1 - 6, u * w + sw * 0.8, len - (spec ? 5.4 : 2.6) - up, u === -0.3 || u === 0.6 ? inkW * 0.3 : 0.9, u === -0.3 || u === 0.6 ? line() : s.hairS)
    }
    // ışık sol üstte: tepeden inen geniş parıltı, içinde ince parlak tel
    const L = lit
    sheen(c, -13.2 * L, -5, -12.4 * L, -17, -2 * L, -21, 5, s.hairL)
    sheen(c, 5 * L, -20.6, 11 * L, -18.4, 13.6 * L, -11, 3.2, s.hairL)
    fine(c, -14.8 * L, -5, -13.6 * L, -17.6, -4 * L, -22, 2.1, s.hairL)
    fine(c, 5.6 * L, -21.6, 11.2 * L, -19.4, 14.4 * L, -12.4, 1.3, s.hairL)
    if (spec) {
      sheen(c, -13 * L, 2, -13.6 * L, len * 0.45, (-w + 4) * L + sw, len - 9 - up, 3.4, s.hairL)
      fine(c, -14.6 * L, 3, -15 * L, len * 0.45, (-w + 2) * L + sw, len - 8 - up, 1.4, s.hairL)
      fine(c, 5 * L, 1, 6.4 * L, len * 0.5, 6 * L + sw, len - 8 - up, 1, s.hairL)
    }
  }
  const tail = back === 'tail' || back === 'hightail'
  if (tail || back === 'braid') {
    // at kuyruğu ve örgü sırtın ortasına iner; koşarken yana savrulur
    const ty = back === 'hightail' && !seat ? -19 : -5
    const end = ty + 38 - up * 1.4
    const tx = sw * 2.2
    if (tail) {
      blob(c, () => {
        c.moveTo(-3.4, ty)
        c.bezierCurveTo(-8, ty + 9, -6.6 + tx * 0.5, ty + 22, -2.4 + tx, end - 3)
        c.quadraticCurveTo(-1 + tx, end, 0.4 + tx * 1.2, end + 3)
        c.quadraticCurveTo(1.6 + tx, end - 1, 3 + tx, end - 4)
        c.bezierCurveTo(6.8 + tx * 0.5, ty + 22, 7.6, ty + 9, 3.4, ty)
      }, s.hair, { color: s.hairS, dx: -1.8, dy: -1 })
      fine(c, 1, ty + 3, 2.4, ty + 16, 1 + tx * 0.9, end - 3, inkW * 0.3, line())
      fine(c, -2.8 * lit, ty + 4, -4.6 * lit + tx * 0.3, ty + 14, -2.2 * lit + tx * 0.7, end - 9, 1.6, s.hairL)
    } else {
      for (let i = 0; i < 6; i++) blob(c, () => c.ellipse(tx * (i / 6), ty + 3 + i * 5.6, 4.2 - i * 0.22, 3.7, i % 2 ? 0.45 : -0.45, 0, TAU), i % 2 ? s.hairS : s.hair, i % 2 ? undefined : { color: s.hairS, dx: -1.4, dy: -0.8 })
      band(c, tx, ty + 37, tx * 1.1 - 1, ty + 41, tx * 1.2, ty + 43, 2.4, s.hair)
      blob(c, () => c.ellipse(tx, ty + 35.6, 2.6, 2.2, 0, 0, TAU), '#e0566a')
    }
    blob(c, () => c.ellipse(0, ty, 4, 2.3, 0, 0, TAU), '#e0566a')
  }
  c.restore()
  if (seat && (back === 'bun' || back === 'buns')) {
    // başlığın altında topuz enseye iner
    // toka görünmez: topuzun ortasında pembe bir çizgi ağız gibi duruyordu; sarımı saçın kendi tonunda döner
    blob(c, () => c.ellipse(0, 5.6, 7.4, 6.2, 0, 0, TAU), s.hair, { color: s.hairS, dx: -1.8, dy: -1.3 })
    fine(c, -5.4, 6.8, -2, 0.6, 4.4, 3.4, 0.9, s.hairS)
    fine(c, 5.2, 5.4, 3, 10.4, -2.8, 9, 0.9, s.hairS)
    fine(c, -4.4 * lit, 3, -2 * lit, 0.8, 1.4 * lit, 1, 1.4, s.hairL)
  }
  mirrored(() => {
    // öndeki çizimin ortası göz hattının 1 birim önündedir
    c.translate(-1, 0)
    const hatOn = !!seat || (!!s.hat && s.hat !== 'yazma' && !ON_HEAD.has(acc))
    drawHairTop(c, back, back === 'bun' ? { ...heroHead(0, 0), cx: 4.4 } : heroHeadFront(0, 0), an, s, hatOn)
    rear = true
    if (!REAR_CLIPS.has(acc)) drawHeadGear(c, headYaw.begin(c, HEAD_SHAPE, 1, 0, 16.6, 1), s, acc, 0, 0, 1, turned, seat, seatF, an)
    rear = false
  })
  c.restore()
}

/** arkadan ceket: önden gövdenin aynı dış hattı; omuz arası dikişi, orta dikiş, kapitone dilimleri, riban */
export function drawRearTorso(c: CanvasRenderingContext2D, s: Skin, x: number, y: number) {
  const body = () => torsoPath(c, x, y, 0, 1)
  blob(c, body, s.coat, { color: s.coatS, dx: -3.2, dy: -1, rimless: true })
  if (s.pat && s.patC) drawPattern(c, s.pat, s.patC, x - 12, y - 29, 25, 34, 1, body)
  fine(c, x - 9, y - 19.6, x, y - 17, x + 9, y - 19.6, 0.9, s.coatS)
  c.setLineDash(SEAM_DASH)
  band(c, x, y - 18.2, x + 0.3, y - 9, x, y + 2, 0.6, s.coatS)
  c.setLineDash(NO_DASH)
  if (s.quilt) {
    fine(c, x - 9.2, y - 11.4, x, y - 9.4, x + 9.2, y - 11.4, 0.9, s.coatS)
    fine(c, x - 7.6, y - 14.2, x - 4.6, y - 13.2, x - 1.6, y - 13.2, 0.9, 'rgba(255,240,200,0.32)')
    fine(c, x - 8, y - 5.8, x - 5, y - 4.6, x - 1.6, y - 4.4, 0.9, 'rgba(255,240,200,0.28)')
  }
  // koltuk altı ve bel kıvrımları, etek ucu
  for (const sd of [-1, 1]) {
    fine(c, x + 7.2 * sd, y - 19.6, x + 5.4 * sd, y - 17.4, x + 5 * sd, y - 14.4, 0.75, s.coatS)
    fine(c, x + 9.2 * sd, y - 6.4, x + 6.8 * sd, y - 5, x + 4.4 * sd, y - 5.4, 0.75, s.coatS)
  }
  c.beginPath()
  morph(c, HEM, 1, x, y)
  c.closePath()
  c.fillStyle = 'rgba(40,20,50,0.16)'
  c.fill()
  fine(c, x - 9.6, y - 1.2, x, y + 0.6, x + 9.6, y - 1.2, 0.9, s.coatS)
  blob(c, () => morph(c, COLLAR, 1, x, y), s.coat)
  stroke(c, [x - 7, y - 21.4, x - 8, y - 13], 1.6, s.coatL, false)
  stroke(c, [x - 8, y - 11, x - 7.6, y - 4], 1.3, s.coatL, false)
  if (s.coatTail) drawCoatTail(c, s, x, y, 0, 0, 0, 1)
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
function drawCoatTail(c: CanvasRenderingContext2D, s: Skin, tx: number, ty: number, flow: number, near: number, far: number, yaw: number) {
  const side = 1 - yaw
  const fw = Math.max(0, near) * 0.07 * side
  const bk = (flow * 2.6 + Math.max(0, -far) * 0.05) * side
  // önden: öne gelen uyluk kendi yanının ucunu kaldırır
  const kn = Math.max(0, near) * 0.05 * yaw
  const kf = Math.max(0, far) * 0.05 * yaw
  // takla ve dizler karına çekilince etek belde toplanır: bacaklar eteğin içinde kaybolmaz
  const up = Math.max(0, Math.min(1, (Math.min(near, far) - 45) / 50)) * 11.5
  const tail = () => {
    c.moveTo(tx - 10.2, ty - 1.4)
    c.lineTo(tx + 10.4, ty - 1.4)
    c.quadraticCurveTo(tx + 11.8, ty + 6 - up * 0.5, tx + 12 + fw - up * 0.2, ty + 14 - up - kf)
    c.quadraticCurveTo(tx + side, ty + 16.4 + yaw - up, tx - 12.4 + 0.4 * yaw - bk, ty + 14 - bk * 0.6 - up * mix(0.7, 1, yaw) - kn)
    c.quadraticCurveTo(tx - 11.8, ty + 6 - up * 0.3, tx - 10.2, ty - 1.4)
  }
  blob(c, tail, s.coat, { color: s.coatS, dx: -3, dy: -0.6, rimless: true })
  if (s.pat && s.patC) drawPattern(c, s.pat, s.patC, tx - 14, ty - 2, 28, 19, 1, tail)
  // yırtmaç, etek ucunda ışık, kuşak
  fine(c, tx + mix(4.6, 0, yaw), ty + 3 - up * 0.3, tx + mix(4.4, 0.4, yaw), ty + 9 - up * 0.6, tx + mix(5.2, 0, yaw), ty + 15 - up, 0.8, s.coatS)
  if (yaw > 0.4) for (const sd of [-1, 1]) fine(c, tx + 5.4 * sd, ty + 1, tx + 6.4 * sd, ty + 7 - up * 0.5, tx + 7 * sd, ty + 13.4 - up, 0.7 * yaw, s.coatS)
  fine(c, tx - 10.6, ty + 2, tx - 11.4, ty + 8 - up * 0.4, tx - 11.2 - bk * 0.6, ty + 12.6 - up * 0.7, 1.1, s.coatL)
  stroke(c, [tx - 10.4, ty - 3, tx + 10.6, ty - 3], 1.8, s.coatS, false)
  // kruvaze düğmeler: iki sıra
  c.fillStyle = '#e8c88a'
  c.beginPath()
  for (const [dx, dy] of [[3.4, -19], [7.6, -19], [3.6, -13], [7.8, -13], [3.8, -7], [8, -7]]) {
    // önden iki sıra fermuarın iki yanındadır
    const bx = tx + mix(dx, dx < 6 ? -5 : 5, yaw)
    c.moveTo(bx + 0.85, ty + dy)
    c.arc(bx, ty + dy, 0.85, 0, TAU)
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
  const role = kit.back === 'yok' ? baseSkin(look).role : undefined
  if (part === 'back') {
    if (kit.back === 'pelerin') drawCape(c, tx, ty, t, flow, lift)
    if (kit.back === 'heybe') drawBag(c, tx, ty, sw)
    if (kit.back === 'saz') drawBackSaz(c, tx, ty, sw)
    drawHeroBack(c, kit.back, tx, ty, t, sw, flow, lift)
    if (role === 'tube') drawTube(c, tx, ty, sw)
    if (role === 'violin') drawViolinCase(c, tx, ty, sw)
    if (role === 'kemence') drawKemence(c, tx, ty, sw)
  } else {
    if (role === 'tube') drawRoleStrap(c, tx, ty, '#6a3e24', 0)
    if (role === 'violin') drawRoleStrap(c, tx, ty, '#3a221a', 0)
    if (role === 'kemence') drawRoleStrap(c, tx, ty, '#7a1e28', 0)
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
  out.bend = src.bend
  out.hem = src.hem
  out.trail = src.trail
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
  out.front = src.front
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
/** tabanın yere değen noktasının kalçaya göre yatayı (yuvarlanma payı çıkmış: topuk ya da burunda dönerken yerinde durur) */
export function soleX(p: Pose, i: number): number {
  const [t, k] = p.legs[i]
  return THIGH * Math.sin(rad(t)) + SHIN * Math.sin(rad(t - k)) - rockX(footOf(p, i))
}

/** tabanın yerden yüksekliği (birim) */
export function soleGap(p: Pose, i: number): number {
  const [t, k] = p.legs[i]
  return -4.5 - (p.bob ?? 0) - groundBob(p) - (HIP_Y + THIGH * Math.cos(rad(t)) + SHIN * Math.cos(rad(t - k)) + dropOf(footOf(p, i)))
}

/** basan ayağı yatayda `d` birim kaydırır, bileğin yüksekliği korunur (bacak iki kemikli ters kinematikle yetişir); gerçekten kaydığı kadarı döner */
export function shiftSole(p: Pose, i: number, d: number): number {
  const leg = p.legs[i]
  const dy = THIGH * Math.cos(rad(leg[0])) + SHIN * Math.cos(rad(leg[0] - leg[1]))
  const lim = Math.sqrt(Math.max(0, REACH * REACH - dy * dy))
  const dx = THIGH * Math.sin(rad(leg[0])) + SHIN * Math.sin(rad(leg[0] - leg[1]))
  const to = Math.max(Math.min(-lim, dx), Math.min(Math.max(lim, dx), dx + d))
  if (to !== dx) reachLeg(leg, to, dy)
  return to - dx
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
  out.bend = m(a.bend ?? 0, b.bend ?? 0)
  out.hem = m(a.hem ?? 0, b.hem ?? 0)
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
  idle: { legs: [[14, 10], [-12, 3]], arms: [[10, 24], [-17, 7]], ground: true, tilt: -0.05, head: 0.05 },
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
  wave: { legs: [[-4, 3], [6, 10]], arms: [[-14, -4], [105, 140]], ground: true, tilt: -0.05, head: 0.05 },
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
    band(c, -7, 4, -1, -2, 3, 2, 1.1, '#995338')
    band(c, 3, 2, 6, 5, 7.6, -3, 1.1, '#995338')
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

