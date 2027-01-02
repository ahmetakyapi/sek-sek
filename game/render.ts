import { BLUNT_BUDGET, bluntHelps, budgetFor, Coverage, fitSurface, FramePressure, limitedDevice, PHONE_BUDGET, PIXEL_BUDGET, SlowTwice, type Graphics } from './graphics'
import { drawBalloon } from './balloonDraw'
import { dropMechCache, drawDancers, drawDeck, drawFrostWater, drawIsland, drawPlates, drawPoisonWater, drawRail, drawSignposts, drawSwitchTiles, drawTalkMark, drawTidePools, drawTray, drawUpdraft, drawWaterfall, paintTideBed, type View } from './mechDraw'
import { dropSpaCache, SpaRoom } from './spaDraw'
import { drawBreathFace, drawScale, type BreathLook, type ScaleLook } from './balanceDraw'
import { townPaint } from './townStreet'
import { propPicture } from './propPaint'
import { drawCityAir } from './cityAir'
import { SCENE_DOWN, SCENE_UP, SCENE_W, scenePaint } from './streetScenes'
import { IndoorWalls } from './interiors'
import { drawBeamBend, drawBeamGate, drawBeamLamp, drawBeamMirror, drawBeamRay, drawBeamReceiver, drawSeesaw } from './beamDraw'
import { CHIME_COLORS, drawChimeBell, drawChimeBoard, drawChimeGate, drawGuardStone } from './guardDraw'
import { ECHO } from './states'
import { drawHaller, drawHallerOver, drawEchoHalo, drawSmallLight } from './stateDraw'
import { drawDuzenek, drawPoolFront, type Frame } from './contraptionDraw'
import { fillCaustics, warmCaustics } from './waterLight'
import { BAR, POOL } from './contraptions'
import { drawSpor, drawSporOver } from './sportDraw'
import { drawHeldGold, drawHeldUmbrella, drawMarvel, drawMarvelOver } from './marvelDraw'
import { BALLOON, LIFTED } from './marvels'
import { BOARD_T, HOOK_ARM, cannonAim, drawHarika, drawHarikaOver, drawTorch, dropHarikaCache, paintOf } from './wonderDraw'
import { RAIL, RIDE as CARRY, railSlope, twinOf } from './wonders'
import type { SporTuru } from './sports'
import { APRICOT, drawSimitCart, drawTree } from './marketArt'
import { bossArt, keepsakeArt, loadArt, backdropGlide, backdropPan, backdropRoom, backdropShot, backdropStarts, paintBackdrop, painting, type Frame as Crop } from './paintings'
import { CITY, LAYER_H, LAYER_W, buildLayers, disc, enemySpecies, rect, setHiCtx, type Ctx, type Layers } from './art'
import { BOSS_LINES, memoBadge, memoryLine } from './bossLines'
import type { BossMemo } from '../lib/bossMemory'
import { capsName } from '../lib/capsName'
import { LEVELS, WORLD_BOOKS } from './levels'
import { drawPortal, drawSquareArrival, drawSquareGate } from './portalDraw'
import { PAZ_CABLE, QUITO_CABLE, SANDIA_CABLE, REALM_COLORS, drawBamboo, drawBelt, drawBeltCar, drawKite, drawFuniRail, drawFuniCabin, drawSwingRope, drawFireLadder, drawGear, drawMillSails, drawWaterWheel, drawPrayerWheel, drawStoneWheel, drawWaltz, drawRealmGate, drawRealmStone, drawRealmGateTokyo, drawRealmStoneTokyo, drawBridgeStone, drawDrawbridge, drawVehicle, drawChaseDog, drawEnemy, drawFriend, drawKeepsake, drawThing } from './enemyDraw'
import { CHARACTERS, isCharacterId, type CharacterDef } from './characters'
import { BOSS, BOSSES, bossCues, bossTwins, type Boss } from './boss'
import { bossStuff, bossTones, drawBoss, drawTwin, dropBossLight, warmBossLight } from './bossDraw'
import { drawChips, edgeTone, stepChips, throwChips, type Chip } from './debris'
import { drawBossAura, drawBossCues, drawBossShots } from './bossFx'
import { TURN_SEC, facingOf } from './facing'
import { BACA_KICK, BACA_LEAN, BACA_PLANT, BACA_T, barPoseInto, DANGLE, STUCK, basketInto, bubbleInto, CORK_WIN, FLIP_T, GLIDE_DASH, KONG, LOADED, PARKOUR_WIN, PUSH, RAM_DASH, RIDE, SHOT, SHOULDER_DASH, TUCK, VAULT, WIND_DASH, bacaAt, chainMoveInto, flipAt, hopAt, mirrorPose, moveStyle, newChainFx, skiInto, teeterInto, wallRunInto, wantsFlip, type MoveStyle } from './heroMoves'
import { TURN_A, TURN_F, TURN_B, T_AF, T_ALL, newChain, stepChain, type TurnChain } from './turnChain'
import { baseSkin, CABLE_Y, INK, LOOKS, POSES, ROPE_HIGH, ROPE_X, setPainted, airPoseInto, dashPoseInto, soarInto, wingBeatInto, cablePose, climbPose, copyPose, drawHero, gaitInto, handPos, heldInto, lerpPoseInto, newPose, shiftSole, soleGap, soleX, strideLength, swimStrokeInto, swimTreadInto, type Look, type Pose } from './heroDraw'
import { drawDisco } from './discoLight'
import { BPM, danceInto, danceYaw, isDance, mixFront, newFront, nextDance, syncBeat, type DanceId } from './dances'
import { axisDef } from './looks'
import { idlePose, landInto, signatureOf } from './stance'
import { NO_KIT, type Kit } from './accessories'
import { TerrainHD, dropTerrainCaches, groundCap, loadSurfaces } from './terrainDraw'
import { drawPortrait } from './portraitDraw'
import { Atmosphere, Clouds, journeyLight, paintLayer } from './atmosphere'
import { cb, cbc, type CbMode } from './colorBlind'
import { drawEdgeHints, drawTargetHint, dropHints, edgeHints, targetHint, type EdgeRun } from './edgeHints'
import { CAM, approach, camYRange, clampCam, cutTarget, kickShift, layerShift, observe, pixelSnap, shakeOffset, startCamera, stepCamera, widen, type CamState } from './camera'
import { DashTrail } from './dashTrail'
import { GHOST_HZ, type GhostRun } from './ghost'
import type { CoachCue } from './coach'
import type { Player, Portal } from './sim'
import { launchPath } from './launchPath'
import { ARROW_TRAP, BREATH, BREATH_L, SCALE, breathPhase, CHIMNEY, AIR, AUNT, BELT, FUNI, SEESAW, SWING, swingAt, FLIGHT, GLIDE, WING, CABLE, CRUMBLE, CRYSTAL_RECHARGE, ONEWAY, DRAW_CYCLE, EMPTY, FALLS, FIRE_ESCAPE, GEAR, HAMMER, HAMMER_CYCLE, HEAVY, KITE, GUARD_A, GUARD_B, MOUSE_HOLE, SKY_ROWS, LADDER, MOON, NITRO, NO_MERCY, PHYS, POWER_PULSE, REALM_SHADE, REALM_SUN, ROPE, SPIKE_DOWN, SPIKE_UP, SWIM, VEHICLE, WATER, auntFacing, drawPhase, gearPhase, waltzPhase, hammerState, tideFill, type World } from './sim'
import { T, type CityKey, type GameEvent, type Vakit } from './types'
import { SIGN_GATE, readSeconds, signGate, splitSentences, talkPages, turnPage } from './signGate'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  color: string
  size: number
  grav: number
}

/**
 * Kısa ömürlü boyalı efekt (ana tuvalde, ekran çözünürlüğünde vektör; düz yarı saydam katman, gradyan ve filtre yok).
 * Hepsi renderer saatine bağlıdır (`at` + `life`): her tazeleme hızında aynı sürer, kare başına rastgelelik yok.
 * puff: sert inişte yana açılan toz bulutu · ring: bayrak göndere çekilince ılık ışık halkası · ripple: su yüzünde
 * halka dalga · print: karda ayak izi · glint: bulunan şeyden HUD'a uçan pırıltı (x, y başlangıç dünya pikseli;
 * tx, ty hedef tuval pikseli) · splat: Lale'nin dash'inin bıraktığı boya lekesi (dir: dönüş)
 */
interface Fx {
  kind: 'puff' | 'ring' | 'ripple' | 'print' | 'glint' | 'streak' | 'splat'
  x: number
  y: number
  at: number
  life: number
  /** puff: savrulma yönü; print: sol/sağ ayak; glint: yay yönü */
  dir: number
  size: number
  color: string
  tx: number
  ty: number
}
/** misafir yolcuların izlerinin renkleri: Defne'nin baharatı (pul biber, fıstık, safran), Lale'nin boyaları */
const SPICE = ['#d8432c', '#8ab84a', '#f2b43a', '#b8321e']
const PAINTS = ['224,64,90', '242,193,78', '47,179,192', '240,138,160', '79,154,74']
/** aynı anda en çok efekt (eskisi düşer): çizim yükü sınırlı kalır */
/** Havana: araba olarak çizilecek en kısa bant (karo); daha kısası ya da iki yanı taşa dayalı olan düz bant kalır */
const BELT_CAR_MIN = 4
/** bandın ait olduğu araba: ilk karosu, boyu, tekerleri suda mı; araba sığmıyorsa null */
function beltCarRun(w: World, idx: number, dir: 1 | -1): { first: number; n: number; wet: boolean } | null {
  const ty = Math.floor(idx / w.cols)
  const row = ty * w.cols
  let a = idx
  let b = idx
  while (a > row && w.belts.get(a - 1) === dir) a--
  while (b < row + w.cols - 1 && w.belts.get(b + 1) === dir) b++
  const n = b - a + 1
  if (n < BELT_CAR_MIN || w.isSolid(a - row - 1, ty) || w.isSolid(b - row + 1, ty)) return null
  const side = w.tile(a - row - 1, ty + 1)
  return { first: a, n, wet: side === WATER || side === SWIM }
}
/** the moving belt's coat: Mardin's running water, El Alto's porter carts, Gobi's loose sand (Havana's cars: `drawBeltCar`) */
const BELT_SKIN: Partial<Record<CityKey, 'water' | 'cart' | 'sand'>> = { mardin: 'water', lapaz: 'cart', ulanbator: 'sand', nazca: 'sand', dunhuang: 'sand' }
/** La Paz: the scale by road part: herb seller's straw pans, station counterweight, logs on the Yungas road; the square's is stone */
const PAZ_SCALE: Partial<Record<number, ScaleLook>> = { 0: 'straw', 2: 'steel', 5: 'log' }
/** Manila: breathing walls by road part: capiz window, stone loophole, folding shop shutter, pier hatch */
const MANILA_BREATH: Partial<Record<number, BreathLook>> = { 0: 'capiz', 1: 'loophole', 3: 'folding', 5: 'hatch' }
/** road part under a world x; -1 on the square road */
const partAt = (w: World, x: number) => (w.arrival && x >= w.arrival.x - 8 * T ? -1 : (w.level.parts ?? []).filter((c) => c * T <= x).length)
const FX_MAX = 48
/** tabanın dünyadaki yeri: ters yerçekiminde ayaklar tavandadır */
const soleOf = (p: Player) => (p.inv ? p.y : p.y + p.h)
/** karda ayak izleri arası dünya pikseli (mesafeye göre bırakılır) ve izin ömrü (sn) */
const PRINT_GAP = 7
const PRINT_LIFE = 5

/** yüzülen su: açık turkuaz (yüzey, derin, dalga) — öldüren suyla karışmasın */
const SWIM_COLORS = ['#5cc4cf', '#3fa9b8', '#a8eef2']
/** Öldüren suyun başka bir sıvı olduğu yol parçası (`part`: 1 = ikinci parça; `last`: birden çok parça sürüyorsa sonuncusu). Yalnız renk ve ağır kabarcık değişir; düz yüzey ve sivri
 *  dişler aynı kalır, öldürdüğü her şehirde aynı biçimden okunur. */
const THICK: Partial<Record<CityKey, { part: number; last?: number; body: string; deep: string; vein: string; sheen: string; crust: string; tooth: string; bubble: string }>> = {
  // Vezüv'ün lavı: aşağı doğru koyulaşan kızıl gövde, kor damarları
  napoli: { part: 5, body: '#d0562c', deep: 'rgba(70,18,34,0.26)', vein: 'rgba(255,168,88,0.6)', sheen: 'rgba(246,146,70,0.72)', crust: 'rgba(66,24,34,0.7)', tooth: '#ffb868', bubble: '#e8783c' },
  // La Brea katranı: mor-kara gövde, üstünde yağ parıltısı, kemik rengi diş
  losangeles: { part: 4, body: '#3a2c40', deep: 'rgba(14,8,22,0.26)', vein: 'rgba(150,124,164,0.34)', sheen: 'rgba(146,112,140,0.6)', crust: 'rgba(222,176,132,0.42)', tooth: '#dcc4a4', bubble: '#54405a' },
  // Vřídlo'nun kaynar suyu: demirli taş kabuğun kızılı, üstünde sütlü buhar (iki parça sonraki yüzülen havuzla karışmaz)
  karlovyvary: { part: 1, last: 2, body: '#e2824e', deep: 'rgba(66,22,30,0.24)', vein: 'rgba(255,206,160,0.42)', sheen: 'rgba(255,214,176,0.66)', crust: 'rgba(92,36,32,0.6)', tooth: '#fff0dc', bubble: '#e0a078' },
  // hotpot kazanı: kırmızı biber yağı, üstünde altın yağ halkası
  chongqing: { part: 4, body: '#a83222', deep: 'rgba(60,12,20,0.26)', vein: 'rgba(255,190,96,0.42)', sheen: 'rgba(255,196,104,0.7)', crust: 'rgba(110,24,24,0.6)', tooth: '#ffd48a', bubble: '#d8602e' },
}
/** suyun derinlik bantları: yüzeyden kaç px aşağıda başlar (drawWaterHD) */
const DEPTH_BANDS = [8, 17, 27, 39, 54]

/** kanat zıplamasında kanat çırpma pozunun süresi (sn) */
const FLAP_T = 0.36

interface Ambient {
  x: number
  y: number
  vx: number
  vy: number
  phase: number
  size: number
}

const GROUND_Y = 20 * T
/** süs imgesi ölçü tuvali ve süsün taban noktasının tuvaldeki yeri (dünya pikseli) */
const PROP_W = 176
const PROP_H = 144
const PROP_OX = 80
const PROP_OY = 134
/** karede süs resmi boyamaya ayrılan süre (ms) */
const PROP_MS = 3
/** Arka plan katmanında ekranın tepesine denk gelen en alçak satır (uzak plan imgeleri bunun altına çizilir). */
const LAYER_TOP = 125
/** hava perspektifi: uzak katmandan sonra 0,07, orta katmandan sonra 0,04 gök rengi örtüsü */
const AERIAL = [0.07, 0.04]

/** Ana tuvale basılan paralaks katmanı (`Renderer.drawParallax`): görsel, ilk dolu satır, tam opak tabanın ilk satırı, alt dolgu */
type Strip = { cv: HTMLCanvasElement; top: number; solid: number; fill: string }

/**
 * Katman görselinin satır taraması (RGBA): `top` herhangi bir pikseli görünen ilk satır, `solid` kendisinden aşağı bütün
 * satırları tam opak olan ilk satır (yoksa yükseklik). `drawParallax` boş satırları basmaz ve yakın katmanın opak tabanının
 * arkasında kalanı (tampon, uzak ve orta katman) hiç çizmez.
 */
export function opaqueRows(data: ArrayLike<number>, width: number, height: number) {
  let top = height
  for (let y = 0; y < height && top === height; y++) {
    for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 0) { top = y; break }
  }
  let solid = height
  for (let y = height - 1; y >= 0; y--) {
    let full = true
    for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] < 255) { full = false; break }
    if (!full) break
    solid = y
  }
  return { top, solid }
}

/** Rengi (#rgb, #rrggbb, rgb(), rgba()) `to` rengine `a` kadar yaklaştırır, saydamlığı korur: üstüne serilen örtüyle aynı sonuç */
export function tintCss(color: string, to: string, a: number) {
  let r: number, g: number, bl: number, al = 1
  if (color[0] === '#') {
    const h = color.length === 4 ? color.slice(1).split('').map((d) => d + d).join('') : color.slice(1, 7)
    const n = parseInt(h, 16)
    r = (n >> 16) & 255
    g = (n >> 8) & 255
    bl = n & 255
  } else {
    const v = color.match(/[\d.]+/g)!.map(Number)
    ;[r, g, bl] = v
    if (v.length > 3) al = v[3]
  }
  const t = parseInt(to.slice(1), 16)
  const mix = (v: number, sh: number) => Math.round(v + (((t >> sh) & 255) - v) * a)
  return `rgba(${mix(r, 16)},${mix(g, 8)},${mix(bl, 0)},${al})`
}

/** bayraktaki beş köşeli yıldız (5x5) */

/** Sekmeye dönülünce bütün çizicilerin nöbetçi tuvaline bakılır (tek dinleyici; kapanan çizici zayıf bağla düşer). */
const watched = new Set<WeakRef<Renderer>>()
function watchVisibility(r: Renderer) {
  if (typeof document === 'undefined') return
  r.checkLost()
  if (!watched.size)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return
      for (const ref of watched) {
        const x = ref.deref()
        if (x) x.checkLost()
        else watched.delete(ref)
      }
    })
  watched.add(new WeakRef(r))
}

/** how much of a street picture above the ground line counts as its feet (px) */
const FEET = 6
/** feet may stick out this much in all (px) before a picture is left out */
const FEET_LOOSE = 14
/** painted span of a street picture just above the ground line, px from its middle */
function feetOf(cv: HTMLCanvasElement): readonly [number, number] {
  const small = document.createElement('canvas')
  small.width = SCENE_W
  small.height = FEET
  const c = small.getContext('2d', { willReadFrequently: true })!
  c.drawImage(cv, 0, (SCENE_UP - FEET) * 3, SCENE_W * 3, FEET * 3, 0, 0, SCENE_W, FEET)
  const px = c.getImageData(0, 0, SCENE_W, FEET).data
  let l = SCENE_W
  let r = -1
  for (let i = 3; i < px.length; i += 4) {
    if (px[i] < 90) continue
    const x = ((i - 3) / 4) % SCENE_W
    if (x < l) l = x
    if (x > r) r = x
  }
  return r < 0 ? [0, 0] : [l - SCENE_W / 2, r + 1 - SCENE_W / 2]
}

/** evren kapısının adı; Shinjuku'nun tabelası gece ile gündüzü anlatır, kapı da öyle der */
function realmName(city: string, shade: boolean, en: boolean): string {
  if (city === 'tokyo') return shade ? (en ? 'Night' : 'Gece') : en ? 'Day' : 'Gündüz'
  return shade ? (en ? 'Shadow Realm' : 'Gölge Evreni') : en ? 'Sun Realm' : 'Gün Evreni'
}

export class Renderer {
  private canvas: HTMLCanvasElement
  private ctx: Ctx
  private buf: HTMLCanvasElement
  private b: Ctx
  /** ön katman: su, hareketli nesneler, canlılar, parçacıklar (zeminin üstünde) */
  private fbuf: HTMLCanvasElement
  private f: Ctx
  private terrain: TerrainHD | null = null
  private world: World | null = null
  /** son fizik adımından önceki konumlar: çizim adımlar arasında ara değerlenir */
  private prev = new WeakMap<object, { x: number; y: number; realX: number; realY: number }>()
  private moved: { x: number; y: number }[] = []
  private layers: Layers | null = null
  private layerFor = ''
  private bk = 1
  /** bu karede süs resmi boyamaya giden süre (ms) */
  private propMs = 0
  private props = new WeakMap<object, { live: boolean; at: number; shots: number; cv: HTMLCanvasElement | null; dx: number; dy: number; w: number; h: number }>()
  private propCtx: Ctx | null = null
  /** arka tamponun bu karede dolu yeri ve kadrajın dünya konumu (`Coverage`) */
  private readonly back = new Coverage()
  private backX = 0
  private backY = 0
  private city: CityKey = 'istanbul'
  private particles: Particle[] = []
  /** tumbling pieces: boss material, ground thrown up by a hard landing (debris.ts) */
  private chips: Chip[] = []
  private readonly dashTrail = new DashTrail()
  private readonly partnerTrail = new DashTrail()
  /** Her kapı kendi geçişini tutar. İki oyuncunun aynı karede ayrı çiftleri kullanması mümkündür. */
  private portalCrossings = new WeakMap<Portal, { at: number; outward: boolean }>()
  private warpAt = -9
  /** son evren geçişinin anı (ton ve taşlar yumuşakça döner) */
  private realmAt = -9
  /** hazine sandığının açıldığı an (renderer saati): kapak açılır, köprü taşları belirir; -9: oyunda değil (anında açık) */
  private chestAt = -9
  /** son nitro alev kıvılcımının çıktığı yer */
  private nitroAt: [number, number] | null = null
  private streakN = 0
  private ambient: Ambient[] = []
  /** el boyaması ışık, renk tonu ve süzülenler (game/atmosphere.ts) */
  private atmo: Atmosphere | null = null
  private clouds: Clouds | null = null
  /** bu karede görünen fenerlerin ışık merkezleri (dünya tamponu pikseli; x, y çiftleri): atmosferde sıcak hale */
  private lamps: number[] = []
  private shake = 0
  private flash = 0
  /** son dash itmesi: başladığı an ve yönü (kickOffset) */
  private kick = { t: -1, dx: 0, dy: 0 }
  scale = 4
  viewW = 320
  viewH = 180
  /** derin inişte kadrajın genişlemesi (camera.ts `widen`; 1: olağan kadraj). Tuval ve çizim ölçeği değişmez: dünya çizimleri `view()` ile
   * küçülerek basılır, manzara ve ışık ekrana bağlı kalır. */
  private wide = 1
  /** olağan görüş alanı (dünya pikseli) */
  private baseW = 320
  private baseH = 180

  /** dünya çizimlerinin gördüğü tuval boyu (genişleyen kadrajda tuvalden büyük) */
  private get W() {
    return this.canvas.width * this.wide
  }

  private get H() {
    return this.canvas.height * this.wide
  }

  /** ana tuvalin dönüşümü: `setTransform` yerine bu çağrılır, genişleyen kadraj payı içindedir */
  private view(a: number, b: number, c: number, d: number, e: number, f: number) {
    const k = 1 / this.wide
    this.ctx.setTransform(a * k, b * k, c * k, d * k, e * k, f * k)
  }
  camX = 0
  camY = 0
  /** kadraj dışındaki karşı yüzeyin işaretleri ve görünürlüğü (edgeHints.ts) */
  private edgeRuns: EdgeRun[] = []
  private edgeK = 0
  /** kadraj dışındaki spor hedefinin işareti ve görünürlüğü */
  private targetAt: ReturnType<typeof targetHint> = null
  private targetK = 0
  /** kameranın kare arası durumu (basılan yükseklik, yumuşatılmış bakış payları) */
  private cam: CamState = { x: 0, y: 0 }
  /** ekranda dokunmatik tuşlar var (boss kadrajı zemini tuşların üstünde tutar) */
  pads = false
  private t = 0
  character: CharacterDef = CHARACTERS.uktun
  /** oyuncunun seçtiği atkı rengi (yoksa karakterin kendi atkısı) */
  scarf: { color: string; shade: string } | null = null
  /** Mağaza'dan takılan aksesuar (game/accessories.ts) */
  accessory: Kit = NO_KIT
  /** en iyi koşunun hayaleti (yoksa null) */
  ghostRun: GhostRun | null = null
  /** hayaletin poz tamponu: oyuncuyla aynı poz kodu (heroDraw gaitInto / airPoseInto, stance idlePose), kare başına ayırma yok */
  private ghostPose: Pose = newPose()
  private echoPose: Pose = newPose()
  /** boss'u çizilen şehir (özel haritada başka şehrin boss'u olabilir) */
  bossCity: CityKey = 'istanbul'
  bossCity2: CityKey = 'istanbul'
  /** Van gölünün canavarının dolaştığı su yüzeyleri (dünya pikseli) */
  private lakeRuns: { x0: number; x1: number; y: number }[] = []
  /** ekran sarsıntısı çarpanı: 0 = kapalı (ayarlar ya da "hareketi azalt"); yalnız tek kişilik oyun açar, ortak ekranlar bilerek sarsılmaz */
  shakeScale = 0
  /** 1 right after the camera cut to a far spot, fades to 0 over CAM.cutFade seconds */
  private cutFade = 0
  /** Kolaylık: hayalet koşunun görünürlüğü (0.25 soluk, 0.46 normal, 0.8 belirgin) */
  ghostAlpha = 0.46
  /** Kolaylık: karakterin üstünde dash hakkı halkası */
  dashMeter = false
  /** Kolaylık: renk körü paleti (yalnız çizim; `game/colorBlind.ts`) */
  get colorBlind(): CbMode {
    return cb.mode
  }
  set colorBlind(m: CbMode) {
    if (cb.mode === m) return
    cb.mode = m
    // zemin önbelleği (diken rengi) yeniden kurulur
    this.terrain = null
  }
  /** Kolaylık: kamera yakınlığı çarpanı (Dar Kadraj'ın `zoom`uyla çarpılır) */
  userZoom = 1
  /** Deprem (zor mod): kadraj hiç durmadan sarsılır (sarsıntı ayarı kapalıysa etkisiz) */
  quake = false
  /** Karanlık Yol (zor mod): karakterin çevresindeki küçük ışığın ötesi karanlık */
  dark = false
  /** Görünmez Dikenler (zor mod): dikenler zemin önbelleğine çizilmez */
  hiddenSpikes = false
  /** Görünmez Dikenler: düşülen yerler (dünya pikseli) */
  private deathMarks: { x: number; y: number }[] = []
  private marksFor = ''
  /** Hayalet Zemin (zor mod): oyuncunun çevresi dışı sisle örtülür */
  ghostGround = false
  /** Dar Kadraj (zor mod): çizim ölçeği bu katla büyür (kamera yaklaşır) */
  zoom = 1
  /** boss girişindeki "İşareti Gör" kartlarının alt kenarı (sayfa yüksekliğine oran, 0: kart yok): ad etiketi altlarında başlar */
  coachBottom = 0
  /** tuş işareti bu ekranda çıkıyor mu (yalnız tek kişilik oyun, Ayarlar "Tuş İşaretleri" açıkken): çıkmıyorsa yerine kısa yazı yazılır */
  coachOn = false
  /** fotoğraf kipi: kamera oyuncuyu bırakır, oyuncunun kaydırdığı yere bakar (dünya pikseli) */
  photo: { x: number; y: number } | null = null
  /** sahnedeki yazıların dili */
  lang: 'tr' | 'en' = 'tr'
  /** yüzen kısa yazılar: kombo, duvar zinciri, +1 */
  private pops: Pop[] = []
  private stompChain = 0
  private wallChain = 0
  /** havadaki en yüksek düşüş hızı: sert inişte toz ve sarsıntı */
  private airVy = 0
  /** kısa ömürlü boyalı efektler (Fx) */
  private fx: Fx[] = []
  /** karda son ayak izinin bırakıldığı yer ve sıradaki ayak */
  private printAt: [number, number] | null = null
  private printFoot = 1
  /** oyuncu son karede yüzüyor muydu (sudan çıkışta küçük halka) */
  private wasSwim = false
  /** işletim sisteminde "hareketi azalt" açık: pırıltı HUD'a uçmaz, halkalar küçük kalır */
  private still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  private keepsake: ReturnType<typeof loadArt> = null
  private bossPortrait: ReturnType<typeof loadArt> = null
  /** boss’un uyandığı an: adı kısa süre yazılır */
  private bossWoke = -99
  /** boss'un konuşma balonu: ne dedi, ne zaman */
  private bossSay: { text: string; at: number; hold: number } | null = null
  /** boss hafızası (Game.tsx yazar; lib/bossMemory.ts): uyanış ve ilk yorgunluk lafı, adın altındaki etiket */
  bossMemo: BossMemo | null = null
  /** bu dövüşte ilk yorgunluk lafı söylendi mi (hafıza lafı yalnız ilkinde) */
  private bossTiredSaid = false
  private bossWas = ''
  /** gece-gündüz geçişinin yumuşak değeri (0 gündüz, 1 gece) */
  private nightK = 0
  /** oyuncunun seçtiği vakit (şehir kartında; yalnız görünüş, fizik ve süre aynı): Game.tsx yazar */
  vakit: Vakit = 'gunduz'
  /** vakitlerin yumuşak geçişi: gün batımı ve gece (0..1) */
  private duskV = 0
  private nightV = 0
  /** bu karede çizilecek karakterler (hayalet, dash izi, oyuncu): dünya tamponundan sonra ana tuvalde */
  private heroes: HeroDraw[] = []

  private graphics: Graphics = 'auto'
  private light = false
  private resizeNextFrame = false
  private surface: [number, number, number] | null = null
  private pressure = new FramePressure()
  private slow = new SlowTwice()
  /** ekranın boştaki temposu (sn), oyun döngüsü yazar (`ScreenBeat`) */
  private beat = 1 / 60

  constructor(canvas: HTMLCanvasElement, mode: Graphics = 'auto', private readonly split = false) {
    loadSurfaces()
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.buf = document.createElement('canvas')
    this.b = this.buf.getContext('2d')!
    this.fbuf = document.createElement('canvas')
    this.f = this.fbuf.getContext('2d')!
    this.setGraphics(mode)
    // GPU sıfırlanınca (sekme arka planda, bellek darlığı, sürücü) tarayıcı bütün 2D tuvallerin içini siler. Önceden
    // çizilmiş manzara, katman, süs ve zemin boş kalır; ekran temizlenmediği için ışık üst üste binip parlak sise, hareket
    // eden her şey ize dönüşüyordu (16 Aralık 2026, kullanıcı ekran görüntüsü). Geri gelince her şey yeniden kurulur.
    canvas.addEventListener('contextrestored', () => this.recover())
    // Olayı göndermeyen tarayıcılar için: sekmeye dönünce bir pikselli nöbetçi tuvale bakılır, içi silinmişse yeniden kurulur.
    watchVisibility(this)
  }

  private sentinel: CanvasRenderingContext2D | null = null
  /** Sekmeye dönülünce `watchVisibility` çağırır. */
  checkLost() {
    if (this.sentinelLost()) this.recover()
  }
  /** Tek pikselli nöbetçi: kurulurken boyanır; GPU sıfırlanmışsa okunduğunda saydam döner. */
  private sentinelLost() {
    if (!this.sentinel) {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 1
      this.sentinel = cv.getContext('2d')
      if (!this.sentinel) return false
      this.sentinel.fillStyle = '#fff'
      this.sentinel.fillRect(0, 0, 1, 1)
      return false
    }
    const lost = this.sentinel.getImageData(0, 0, 1, 1).data[3] === 0
    if (lost) this.sentinel = null
    return lost
  }

  /** Bütün önbellekli tuvalleri bırakır; bir sonraki karede baştan çizilirler. */
  recover() {
    dropTerrainCaches()
    dropMechCache()
    dropSpaCache()
    dropHarikaCache()
    dropBossLight()
    this.skyCache = null
    this.lit = null
    this.layers = null
    this.layerFor = ''
    this.props = new WeakMap()
    this.sceneArt.clear()
    this.walls.clear()
    this.streetArt.clear()
    this.terrain = null
    this.clouds = null
    this.tideBeds = null
    this.dlgFace = null
    this.npcCache.clear()
    if (this.atmo) this.atmo = new Atmosphere(this.city, CITY[this.city])
  }

  setGraphics(mode: Graphics) {
    if (this.surface && mode === this.graphics) return
    this.resizeNextFrame = false
    this.graphics = mode
    this.light = mode === 'smooth' || (mode === 'auto' && limitedDevice())
    if (!this.light && mode === 'auto' && Renderer.probed === null) this.probeTier()
    this.tier = this.light ? 1 : mode === 'rich' ? 2 : Renderer.probed ?? 1
    this.sharp = this.tier === 2
    this.blunt = false
    this.pressure.reset()
    if (this.surface) this.resize(...this.surface)
  }

  resize(cssW: number, cssH: number, deviceDpr: number) {
    if (cssW <= 0 || cssH <= 0) return
    this.surface = [cssW, cssH, deviceDpr]
    // görüş alanı cihazın başladığı bütçeden: çözünürlük oyun sırasında düşerse görünen dünya aynı kalır
    const full = budgetFor(cssW, cssH, this.sharp)
    const { w, h, base } = surfaceLayout(cssW, cssH, deviceDpr, this.zoom * this.userZoom, full)
    const { width, height, scale } = fitSurface(w, h, base, this.light, this.split, this.blunt ? Math.min(full, BLUNT_BUDGET) : full)
    this.dpr = width / cssW
    const scaleChanged = this.scale !== scale
    if (!scaleChanged && this.canvas.width === width && this.canvas.height === height &&
      this.baseW === Math.ceil(w / base) + 1 && this.baseH === Math.ceil(h / base) + 1) return
    const oldW = this.viewW
    const oldH = this.viewH
    // Pırıltının çıkışı dünyada, varışı HUD üzerindedir. Yalnız varış noktası piksel ölçeğiyle taşınır.
    for (const q of this.fx) {
      if (q.kind !== 'glint') continue
      q.tx *= width / Math.max(1, this.canvas.width)
      q.ty *= height / Math.max(1, this.canvas.height)
    }
    this.canvas.width = width
    this.canvas.height = height
    this.scale = scale
    // Ölçek değişse de kesirli kamera ve görüş alanı aynı kalsın.
    this.viewW = this.baseW = Math.ceil(w / base) + 1
    this.viewH = this.baseH = Math.ceil(h / base) + 1
    this.wide = 1
    this.cam.wide = this.cam.wideV = undefined
    this.fitBack()
    this.fbuf.width = this.viewW
    this.fbuf.height = this.viewH
    if (scaleChanged && !this.terrain?.reduceScale(scale)) this.terrain = null
    if (this.world && (oldW !== this.viewW || oldH !== this.viewH)) {
      this.camX += (oldW - this.viewW) / 2
      this.camY += (oldH - this.viewH) / 2
      this.clampCam(this.world)
      this.cam.x = this.camX
      this.cam.y = this.camY
      // ön süzgeç ve sıçrama algısı eski görüş alanına göre kurulmuştu: yeni hedeften baştan kurulur (inceleme, 19 Aralık 2026)
      this.cam.ftx = undefined
      this.cam.fty = undefined
      this.cam.lastTx = undefined
      this.cam.bossTx = undefined
    }
  }

  /** kadraj kesilince olağan boydan başlar */
  private narrow() {
    this.wide = 1
    this.viewW = this.baseW
    this.viewH = this.baseH
  }

  /** Far respawn or portal: the camera cuts to the player (short fade in), nearby targets glide on the spring instead. */
  private cutCamera(w: World, near: number) {
    const to = this.withCamPlayer(w, () => cutTarget(w, this.cam, this.baseW, this.baseH, near, this.still))
    if (!to) return
    this.narrow()
    ;[this.camX, this.camY] = to
    this.cam = { x: this.camX, y: this.camY }
    this.cutFade = 1
    // manzara da keser: yolcu yeni yerdeyken arkada kaymaz
    this.scenes = null
  }

  /** Her fizik adımından ÖNCE çağrılır: hareketli her şeyin konumunu saklar. */
  capture(w: World) {
    // kameranın yola bağlı durumu (basılan yükseklik, ölü bölge, bakış yönü) fizik adımında da izlenir: düşük Hz'de bir adımlık
    // yere değiş kaçmaz, kadraj her Hz'de aynı yoldan gider (game/camera.ts observe)
    if (!this.photo) this.withCamPlayer(w, () => observe(w, this.cam, this.viewW))
    const keep = (o: { x: number; y: number }) => {
      const q = this.prev.get(o)
      if (q) {
        q.x = o.x
        q.y = o.y
      } else this.prev.set(o, { x: o.x, y: o.y, realX: o.x, realY: o.y })
    }
    keep(w.player)
    if (w.partner) keep(w.partner)
    for (const o of w.platforms) keep(o)
    for (const o of w.enemies) keep(o)
    for (const o of w.projectiles) keep(o)
    for (const o of w.crates) keep(o)
    for (const o of w.kites) keep(o)
    if (w.boss) keep(w.boss)
    if (w.boss2) keep(w.boss2)
  }

  /** Konumları iki adım arasına çeker. Işınlanmada (doğuş, kapı) ara değerleme yok. */
  private blend(w: World, alpha: number) {
    if (alpha === 1) return
    const mix = (o: { x: number; y: number }) => {
      const q = this.prev.get(o)
      if (!q || (q.x === o.x && q.y === o.y) || Math.abs(o.x - q.x) > 24 || Math.abs(o.y - q.y) > 24) return
      q.realX = o.x
      q.realY = o.y
      this.moved.push(o)
      o.x = q.x + (o.x - q.x) * alpha
      o.y = q.y + (o.y - q.y) * alpha
    }
    mix(w.player)
    if (w.partner) mix(w.partner)
    for (const o of w.platforms) mix(o)
    for (const o of w.enemies) mix(o)
    for (const o of w.projectiles) mix(o)
    for (const o of w.crates) mix(o)
    for (const o of w.kites) mix(o)
    if (w.boss) mix(w.boss)
    if (w.boss2) mix(w.boss2)
  }

  private unblend() {
    for (const o of this.moved) {
      const q = this.prev.get(o)!
      o.x = q.realX
      o.y = q.realY
    }
    this.moved.length = 0
  }

  setLevel(world: World) {
    this.pressure.reset()
    this.dlgHeld = null
    this.dialogUp = false
    this.bossSay = null
    this.bossWoke = -99
    this.bossWas = ''
    this.bossTiredSaid = false
    const prevCity = this.city
    const prevArt = this.art?.name ?? ''
    this.city = world.level.city
    // düşüş işaretleri aynı bölümde kalır (Tek Can'da baştan başlansa da öğrenilen yer unutulmaz)
    if (this.marksFor !== world.level.id) this.deathMarks = []
    this.marksFor = world.level.id
    this.bossCity = world.level.bossOf ?? world.level.city
    this.bossCity2 = world.level.bossOf2 ?? this.bossCity
    // Van: gölün canavarı geniş su yüzeylerinde (en az 6 karo) dolaşır; yüzeyler bir kez bulunur
    this.lakeRuns = []
    if (this.city === 'van')
      for (let ty = 1; ty < world.rows; ty++) {
        let s0 = -1
        for (let tx = 0; tx <= world.cols; tx++) {
          const top = world.tile(tx, ty) === WATER && world.tile(tx, ty - 1) !== WATER && world.tile(tx, ty - 1) !== SWIM
          if (top && s0 < 0) s0 = tx
          if (!top && s0 >= 0) {
            if (tx - s0 >= 6) this.lakeRuns.push({ x0: s0 * T, x1: tx * T, y: ty * T + 6 })
            s0 = -1
          }
        }
      }
    // a restart or retry of the same city with the same backdrop keeps its parallax layers (identical pixels, ~40 ms saved)
    const prevLayers = this.layers
    this.layers = null
    this.warmStage = 0
    this.warmWait = 0
    this.warmList = null
    this.atmo = new Atmosphere(this.city, CITY[this.city])
    this.levelAt = this.t
    this.npcCache.clear()
    this.npcTurn.clear()
    loadSurfaces()
    this.art = painting(this.city)
    if (prevLayers && prevCity === this.city && prevArt === (this.art?.name ?? '')) this.layers = prevLayers
    this.keepsake = world.pickups.length ? loadArt(keepsakeArt(this.city)) : null
    this.bossPortrait = world.boss && !world.boss2 ? loadArt(bossArt(this.bossCity)) : null
    this.clouds = null
    // sahne ve iç duvar resimleri şehre özgüdür: gezilen her şehirde birikip telefonun belleğini doldurmaz
    if (prevCity !== this.city) {
      this.sceneArt.clear()
      this.walls.clear()
    }
    // boya hacmi: kenar ışığı, tepede ılık, dipte gölge, fırça dokusu (katman başına bir kez)
    if (!this.layers) this.layerFor = ''
    this.props = new WeakMap()
    this.world = world
    this.terrain = null
    this.particles = []
    this.fx = []
    this.printAt = null
    this.wasSwim = false
    this.pops = []
    this.stompChain = 0
    this.wallChain = 0
    this.raised.clear()
    this.dashTrail.clear()
    this.partnerTrail.clear()
    this.nitroAt = null
    this.initAmbient()
    // bölüm takip kadrajıyla açılır: ilk saniyede kadraj ortadan yerine kaymaz (camera.ts startCamera)
    this.narrow()
    ;[this.camX, this.camY] = this.withCamPlayer(world, () => startCamera(world, this.viewW, this.viewH, this.still))
    this.cam = { x: this.camX, y: this.camY }
    this.cutFade = 0
  }

  /** bayrak göndere çekildiği an (index → t) */
  private raised = new Map<number, number>()

  private art: ReturnType<typeof painting> = null
  private skyCache: { key: string; cv: HTMLCanvasElement } | null = null
  /** manzaranın yol ışığı vurmuş kadrajı (`litSky`) */
  private lit: { cv: HTMLCanvasElement; from: HTMLCanvasElement | null; key: string } | null = null

  /**
   * Arka tampon `bk` katı çözünürlükte tutulur: katmanlar o katta çizilir (`buildLayers(city, k)`), ekrana basarken bulanmaz.
   * Zengin kademede 3 kat (26 Aralık 2026: 2 katta tezgâh ve saksılar keskin zeminin yanında bulanık duruyordu; ekrana artık
   * yalnız dolu yer basılır, `Coverage`), Akıcı kademede 2 kat (27 Aralık 2026: 1 katta tezgâh, kemer ve lamba yumuşak çizimin
   * yanında kare kare duruyordu). Katmanlar en çok 2 katta boyanır (kuruluş süresi); kademe düşünce yeniden kurulmazlar.
   */
  private fitBack() {
    const bk = Math.min(this.tier === 2 ? 3 : 2, this.scale)
    // genişleyen kadrajda tampon bir kez en geniş boya çıkar, her karede yeniden kurulmaz
    if (bk === this.bk && this.buf.width >= this.viewW * bk && this.buf.height >= this.viewH * bk) return
    const room = this.wide > 1 ? CAM.wideMax : 1
    if (bk !== this.bk) {
      this.bk = bk
      this.props = new WeakMap()
    }
    this.buf.width = Math.ceil(this.baseW * room) * bk
    this.buf.height = Math.ceil(this.baseH * room) * bk
  }

  /** kurulmuş ama henüz boyanmamış katmanlar (`ensureLayers`) */
  private layerJobs: (() => void)[] = []

  /** Katmanlar şehir ve tampon katına göre bir kez kurulur (ekran boyu değişip kat değişirse yeniden). `stepwise`: açılış
   * ısınmasında çağrı başına tek iş (kurmak, sonra katman katman boyamak); bitince true. */
  private ensureLayers(stepwise = false): boolean {
    const k = Math.min(2, this.bk)
    const key = `${this.city}:${k}`
    if (!this.atmo) return true
    if (this.layerFor !== key) {
      this.layerFor = key
      this.layerJobs = []
      // resimli şehirde katmanların hiçbiri çizilmez: kurulmaz da
      if (this.art?.ready && this.art.name !== 'sky') return true
      const mood = this.atmo.mood
      const layers = buildLayers(this.city, k)
      this.layerJobs = [() => paintLayer(layers.far, mood, 0, 11, k), () => paintLayer(layers.mid, mood, 0.5, 23, k), () => paintLayer(layers.near, mood, 1, 37, k)]
      this.layers = layers
      if (stepwise) return false
    }
    while (this.layerJobs.length) {
      this.layerJobs.shift()!()
      if (stepwise && this.layerJobs.length) return false
    }
    return true
  }

  /** Ana tuvale basılan katmanlar (`drawParallax`): hava perspektifi işlenmiş kopya, ilk dolu satır, tam opak taban */
  private strips: { of: object; far: Strip; mid: Strip; near: Strip } | null = null
  /** hava perspektifiyle tonlanmış bulut görselleri (`drawParallax`) */
  private cloudLook = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>()

  /**
   * Katman başına bir kez: uzak katman eski sıradaki iki hava perspektifi örtüsünü (0,07 ve 0,04), orta katman ikincisini
   * kendi pikselinde taşır (`source-atop`; saydamlık korunur, örtüyü sonradan sermekle aynı renk). Satır taraması ekranda
   * boş satırları basmamak ve yakın katmanın tam opak tabanının arkasını çizmemek için (`opaqueRows`).
   */
  private parallaxStrips() {
    const L = this.layers
    if (!L) return null
    if (this.strips?.of === L) return this.strips
    const sky = CITY[this.city].sky[2]
    const s = CITY[this.city]
    const make = (cv: HTMLCanvasElement, tints: number[], fill: string): Strip => {
      let out = cv
      if (tints.length) {
        out = document.createElement('canvas')
        out.width = cv.width
        out.height = cv.height
        const g = out.getContext('2d')!
        g.drawImage(cv, 0, 0)
        g.globalCompositeOperation = 'source-atop'
        for (const a of tints) {
          g.fillStyle = hexA(sky, a)
          g.fillRect(0, 0, out.width, out.height)
        }
      }
      const k = cv.width / LAYER_W
      const { top, solid } = opaqueRows(cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height)
      return { cv: out, top: Math.floor(top / k), solid: Math.ceil(solid / k), fill: tints.reduce((col, a) => tintCss(col, sky, a), fill) }
    }
    this.strips = { of: L, far: make(L.far, AERIAL, s.far), mid: make(L.mid, AERIAL.slice(1), s.mid), near: make(L.near, [], s.near) }
    return this.strips
  }

  private tintedCloud(cv: HTMLCanvasElement, sky: string) {
    let out = this.cloudLook.get(cv)
    if (out) return out
    out = document.createElement('canvas')
    out.width = cv.width
    out.height = cv.height
    const g = out.getContext('2d')!
    g.drawImage(cv, 0, 0)
    g.globalCompositeOperation = 'source-atop'
    for (const a of AERIAL) {
      g.fillStyle = hexA(sky, a)
      g.fillRect(0, 0, out.width, out.height)
    }
    this.cloudLook.set(cv, out)
    return out
  }

  /**
   * Akıcı ve Otomatik-hafif kademede (tampon 2 kat) resimsiz şehrin gök
   * ardı. Katman tampona çizilirse ekrandaki yeri ancak tampon pikseline (ölçek kadar cihaz pikseli) oturabilir: yuvarlayınca
   * kare adım hatası 3-4 px, kesirli yumuşak örnekleyince kenar 3-5 cihaz pikselik bloklar hâlinde kırpışıyordu. Burada:
   *
   * 1. tampon (gök, huzme) hava perspektifiyle örtülüp ana tuvale yalnız yakın katmanın tam opak tabanına dek basılır,
   * 2. bulut ana tuvalde ekran çözünürlüğünde, kesirli konumda yumuşak; güneş ekran pikseline oturmuş,
   * 3. uzak, orta, yakın katman ana tuvale ekran pikseline oturmuş (`layerShift` ile aynı yer): yumuşak büyüse de
   *    örnekleme payı hep aynı kalır, katman katı kayar ve kırpışmaz,
   * 4. tampon temizlenir; süs, ortam, vakit ve gece örtüsü ikinci geçişte saydam tampondan basılır (kaynak-üstü birleşim
   *    birleşmeli olduğundan eski tek geçişle aynı sonuç).
   *
   * Maliyet: tam ekran ön dolgu yok, tampon kısmen basılır, uzak/orta katmanın yakın katman arkasında kalan satırları çizilmez.
   */
  private drawParallax(w: World, s: (typeof CITY)[CityKey], hdX: number, hdY: number, camRef: number, drop: number, offX: number, offY: number) {
    const st = this.parallaxStrips()
    if (!st) return
    const b = this.b
    const c = this.ctx
    const sc = this.scale
    const W = this.W
    const H = this.H
    const fx = offX / sc
    const layerY = (fy: number, dy: number) => GROUND_Y - camRef - (hdY - camRef) * fy - LAYER_H + 22 + dy
    const nearY = Math.round(layerY(0.32, 0) * sc)
    // yakın katmanın tam opak tabanı ve altındaki dolgu ekranın bu satırından aşağısını örter
    const cut = Math.max(0, Math.min(H, nearY + st.near.solid * sc))
    // orta katmanın opak tabanı da arkasındaki göğü ve uzak katmanı örter
    const midY = Math.round(layerY(0.18, Math.round(drop * 0.6)) * sc)
    const farCut = Math.min(cut, Math.max(0, midY + st.mid.solid * sc))
    for (const a of AERIAL) {
      b.fillStyle = hexA(s.sky[2], a)
      b.fillRect(0, 0, this.viewW, this.viewH)
    }
    this.view(1, 0, 0, 1, 0, 0)
    c.imageSmoothingEnabled = true
    const rows = Math.min(this.viewH, Math.ceil((farCut + offY) / sc))
    if (rows > 0) c.drawImage(this.buf, 0, 0, this.viewW * this.bk, rows * this.bk, -offX, -offY, this.viewW * sc, rows * sc)
    const sky = s.sky[2]
    if (this.clouds && !w0Indoor(w)) {
      const k = sc * this.wide
      this.view(k, 0, 0, k, 0, 0)
      this.clouds.draw(c, this.baseW, this.baseH, this.t, hdX, (cv) => this.tintedCloud(cv, sky))
    }
    if (s.sun) {
      const sunX = this.viewW * s.sun.x
      const sunY = layerY(0.05, 0) + LAYER_H * 0.2 + s.sun.y * 60
      const r = Math.round(s.sun.r * 0.6)
      // disk dünya pikseline yuvarlanır; öteleme onu ekran pikseline taşır
      this.view(sc, 0, 0, sc, Math.round(sunX * sc) - Math.round(sunX) * sc, Math.round(sunY * sc) - Math.round(sunY) * sc)
      const tint = (col: string) => AERIAL.reduce((q, a) => tintCss(q, sky, a), col)
      disc(c, sunX, sunY, r + 7, tint(s.sun.glow))
      disc(c, sunX, sunY, r + 3, tint(s.sun.glow))
      disc(c, sunX, sunY, r, tint(s.sun.color))
      if (this.city === 'bayburt') disc(c, sunX + 3, sunY - 2, r - 1, tint(s.sky[0]))
    }
    this.view(1, 0, 0, 1, 0, 0)
    c.imageSmoothingEnabled = true
    const LW = LAYER_W * sc
    const put = (strip: Strip, f: number, fy: number, dy: number, clip: number) => {
      const y = Math.round(layerY(fy, dy) * sc)
      const X = Math.round((layerShift(hdX, f, sc) - fx) * sc)
      const k = strip.cv.width / LAYER_W
      const r1 = Math.min(LAYER_H, Math.ceil((clip - y) / sc))
      if (r1 > strip.top) {
        for (let x = X - LW * Math.ceil(X / LW); x < W; x += LW) {
          c.drawImage(strip.cv, 0, strip.top * k, strip.cv.width, (r1 - strip.top) * k, x, y + strip.top * sc, LW, (r1 - strip.top) * sc)
        }
      }
      const below = y + LAYER_H * sc
      if (below < clip) {
        c.fillStyle = strip.fill
        c.fillRect(0, below, W, clip - below)
      }
    }
    put(st.far, 0.12, 0.08, drop, farCut)
    put(st.mid, 0.25, 0.18, Math.round(drop * 0.6), cut)
    put(st.near, 0.45, 0.32, 0, H)
    b.clearRect(0, 0, this.viewW, this.viewH)
  }

  /** warm-up progress of the first-frame caches (see `warmStep`); reset by `setLevel` */
  private warmStage = 0
  private warmWait = 0
  get warming() {
    return this.warmStage > 0 && this.warmStage < 5
  }
  private warmList: (() => void)[] | null = null

  /**
   * Builds the first-frame caches (sky fill, parallax layers, sky backdrop) one step per call, so a city start is
   * a few 15-40 ms frames instead of one 120+ ms freeze (measured: kopenhag 130 ms at 1x CPU, 315 ms at 4x).
   * The title screen calls it while idle; menu screens call it before drawing a freshly loaded level and skip the
   * draw until it returns true. `render` builds the very same caches on demand, so skipping or interrupting the
   * warm-up never changes pixels. Waits (bounded) for the painting so the caches are built in their final form.
   */
  warmStep(): boolean {
    const w = this.world
    if (this.warmStage >= 5 || !w || !this.atmo || this.photo) return true
    if (this.warmStage === 0 && this.art && !this.art.ready && this.warmWait++ < 90) return false
    if (this.warmStage === 4) {
      // pictures of the road parts further on: painted here, a few per call, instead of in the frame that first shows them
      const t0 = performance.now()
      this.warmList ??= [...new Set(w.decor.map((d) => this.sceneAt(w, d.ch, d.tx)))].flatMap((p) => (p ? [() => void this.sceneShot(p)] : [])).concat(this.light ? [] : [() => void warmCaustics(), () => void warmBossLight(this.city)], this.walls.warmers(w, this.city), w.tidePools.length ? [() => void this.tideBedsOf(w)] : [])
      while (this.warmList.length && performance.now() - t0 < 8) this.warmList.pop()!()
      if (this.warmList.length) return false
      this.warmList = null
      this.warmStage++
      return true
    }
    const stage = this.warmStage++
    if (stage === 0) {
      // the canvas keeps the previous screen until the first real frame: show the new city's sky colour meanwhile
      this.ctx.setTransform(1, 0, 0, 1, 0, 0)
      this.ctx.globalAlpha = 1
      this.ctx.globalCompositeOperation = 'source-over'
      this.ctx.fillStyle = CITY[this.city].sky[1]
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
    } else if (stage === 1) {
      this.fitBack()
      if (!this.ensureLayers(true)) this.warmStage = stage
    } else if (stage === 2) {
      this.skyCanvas(CITY[this.city].sky)
      // Akıcı kademede ana tuvale basılan katman kopyaları ve satır taraması (`drawParallax`)
      if (this.tier < 2 && !(this.art?.ready && this.art.name !== 'sky')) this.parallaxStrips()
    }
    // zemin hücreleri: ilk karenin en ağır işi (70 kadar hücre), birkaç kareye bölünür
    else if (!this.ensureTerrain(w).prime(this.camX, this.camY, this.canvas.width, this.canvas.height, 8)) this.warmStage = stage
    // a still frame primes the per-prop caches (propShot, props) the first real frame would build while the player waits
    else this.render(w, 0, 1, false)
    return false
  }

  private ensureTerrain(w: World) {
    if (this.terrain && this.world === w) return this.terrain
    this.world = w
    return (this.terrain = new TerrainHD(w, this.city, this.scale, this.hiddenSpikes, this.tier === 2))
  }

  /** sahne başlangıçları (sütun), yaşayan sahne, kaymanın çıktığı kadraj ve kalan payı (`drawBackdrop`) */
  private scenes: { of: World; starts: number[]; i: number; from: Crop | null; seen: Crop; left: number } | null = null

  /**
   * Resimli manzara: her yol parçası resmin kendi kadrajını görür (`backdropShot`); parça değişince kadraj 2,4 saniyede yenisine
   * kayar. (İlk sürüm iki kadrajı üst üste karıştırıyordu: aynı anıt bir an çift görünüyordu; elle oynanan Bangkok.)
   * Sınırda ileri geri yürüyünce kadraj gidip gelmesin diye geri dönüşte 5 karo pay vardır. Hareketi azalt'ta tek kadraj kalır.
   */
  private drawBackdrop(w: World, backdrop: HTMLCanvasElement, skyTop: string, hdX: number, hdY: number, dt: number) {
    const { width: W, height: H } = this.canvas
    const col = (hdX + this.viewW / 2) / T
    const at = (starts: number[], x: number) => starts.filter((a) => a <= x).length
    let sc = this.scenes
    if (sc?.of !== w) {
      // kısa parkur haritası şehrin `parts` kaydını miras alır ama sütunları ona uymaz: orada yedek sınırlar
      const starts = this.still ? [] : backdropStarts(w.cols, w.arrival ? w.level.parts : undefined, w.arrival ? Math.floor(w.arrival.x / T) - 8 : null)
      sc = this.scenes = { of: w, starts, i: at(starts, col), from: null, seen: [0, 0, 1, 1], left: 0 }
    }
    const { starts } = sc
    const room = backdropRoom(W, H)
    const slack = [room[0] - W, room[1] - H] as const
    const next = at(starts, col)
    if (next > sc.i || (next < sc.i && at(starts, col + 5) < sc.i)) Object.assign(sc, { i: next, from: sc.seen, left: 1 })
    const a = sc.i ? starts[sc.i - 1] : 0
    const len = ((starts[sc.i] ?? w.cols) - a) * T
    // hareketi azalt: manzara ortasında durur
    const pan = this.still ? ([slack[0] / 2, slack[1]] as const) : backdropPan((col - a) * T, camYRange(w.rows * T, this.viewW, this.viewH)[1] - hdY, len, slack, this.scale)
    // zengin kademede kesirli kayar: manzara koşuda saniyede birkaç tam piksel ilerler, yuvarlanınca bütün arka plan
    // o sıklıkta "tık tık" atlıyordu (26 Aralık 2026)
    const [x, y] = this.tier === 2 ? pan : [Math.round(pan[0]), Math.round(pan[1])]
    const way = Math.max(0, Math.min(1, hdX / Math.max(1, w.cols * T - this.viewW)))
    // manzara tuvalinin eni kaç ekran (boyu kadrajın boyudur)
    const shot = backdropShot(sc.i, starts.length + 1, this.art?.image.naturalWidth, (backdrop.width / backdrop.height) * (room[1] / W))
    const goal: Crop = [shot[0] + (x / room[0]) * shot[2], shot[1] + (y / room[1]) * shot[3], (shot[2] * W) / room[0], (shot[3] * H) / room[1]]
    sc.left = Math.max(0, sc.left - dt / 2.4)
    if (!sc.left || !sc.from) {
      sc.from = null
      sc.seen = goal
      this.ctx.drawImage(this.litSky(backdrop, skyTop, way, shot, room), -x, -y)
      return
    }
    // kayarken kadraj doğrudan resimden kesilir, ışığı üstüne sürülür
    sc.seen = backdropGlide(sc.from, goal, 1 - sc.left)
    const [sx, sy, sw, sh] = sc.seen
    const c = this.ctx
    c.drawImage(backdrop, sx * backdrop.width, sy * backdrop.height, sw * backdrop.width, sh * backdrop.height, 0, 0, W, H)
    c.save()
    c.translate(0, -y)
    this.wayLight(c, skyTop, Math.round(way * LIGHT_STEPS), W, room[1])
    c.restore()
  }

  /** yol ışığı (atmosphere.ts `journeyLight`): yukarıdan aşağı renk geçişi, manzaranın üstüne */
  private wayLight(c: CanvasRenderingContext2D, skyTop: string, step: number, w: number, h: number) {
    if (!this.atmo) return
    const { op, stops } = journeyLight(this.atmo.mood, skyTop, step / LIGHT_STEPS)
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, stops[0])
    g.addColorStop(0.62, stops[1])
    g.addColorStop(1, stops[2])
    c.globalCompositeOperation = op
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  }

  /**
   * Işığı sürülmüş kadraj yolun her 1/48'inde bir kez yenilenir: kare başına tam ekran karışım sayısı üçte kalır. Basamak renkte
   * bir iki birimdir, görünmez. Hareketi azalt'ta da var, çünkü yolcuyla yürür.
   */
  private litSky(backdrop: HTMLCanvasElement, skyTop: string, way: number, shot: readonly [number, number, number, number], room: readonly [number, number]) {
    const step = Math.round(way * LIGHT_STEPS)
    const key = `${step}:${shot[0]}:${shot[2]}`
    const lit = (this.lit ??= { cv: document.createElement('canvas'), from: null, key: '' })
    if (lit.from === backdrop && lit.key === key) return lit.cv
    if (lit.cv.width !== room[0] || lit.cv.height !== room[1]) Object.assign(lit.cv, { width: room[0], height: room[1] })
    const c = lit.cv.getContext('2d', { alpha: false })
    if (!c) return backdrop
    lit.from = backdrop
    lit.key = key
    c.globalCompositeOperation = 'copy'
    c.imageSmoothingEnabled = true
    // yalnız büyütür: 'high' süzgeç burada yavaş cihazda 50 ms'lik tek kareler çıkarıyordu, farkı görünmez
    c.imageSmoothingQuality = 'low'
    c.drawImage(backdrop, shot[0] * backdrop.width, shot[1] * backdrop.height, shot[2] * backdrop.width, shot[3] * backdrop.height, 0, 0, room[0], room[1])
    this.wayLight(c, skyTop, step, lit.cv.width, lit.cv.height)
    return lit.cv
  }

  private skyCanvas(sky: [string, string, string]) {
    const art = this.art?.ready ? this.art : null
    // Manzarayı dünya tamponuna küçültüp 4–8 kat büyütmek, özellikle temel kademede
    // evleri ve ağaçları karelere ayırır. Ana tuvalin piksel bütçesinde bir kez hazırla.
    const target = art && art.name !== 'sky' ? this.canvas : this.buf
    const key = `${art?.name ?? ''}:${target.width}x${target.height}:${sky.join()}:${this.atmo?.mood.key.join() ?? ''}`
    if (this.skyCache?.key === key) return this.skyCache.cv
    const cv = document.createElement('canvas')
    cv.width = target.width
    cv.height = target.height
    if (art && art.name !== 'sky') {
      paintBackdrop(cv, art, CITY[this.city].tile)
      this.skyCache = { key, cv }
      return cv
    }
    const c = cv.getContext('2d')!
    const N = 12
    const at = (t: number) => (t < 0.6 ? mixHex(sky[0], sky[1], t / 0.6) : mixHex(sky[1], sky[2], (t - 0.6) / 0.4))
    // boyalı gök: bantlar biraz daha doygun, ufuk şehrin ışık rengine ısınır (game/atmosphere.ts)
    const glow: number[] = this.atmo?.mood.key ?? [255, 210, 160]
    const bands = Array.from({ length: N }, (_, i) => {
      const [r, g, bl] = at(i / (N - 1)).match(/\d+/g)!.map(Number)
      const L = r * 0.3 + g * 0.59 + bl * 0.11
      const warm = Math.max(0, i / (N - 1) - 0.55) * 0.35
      return [r, g, bl].map((v, j) => Math.max(0, Math.min(255, Math.round((L + (v - L) * 1.45) * 0.95 * (1 - warm) + glow[j] * warm))))
    })
    // boyalı gök: bantlar arası yumuşak geçiş (tampon çözünürlüğünde tek gradyan, bir kez çizilir)
    const g = c.createLinearGradient(0, 0, 0, cv.height)
    bands.forEach((col, i) => g.addColorStop(i / (N - 1), `rgb(${col[0]},${col[1]},${col[2]})`))
    c.fillStyle = g
    c.fillRect(0, 0, cv.width, cv.height)
    if (art) paintBackdrop(cv, art, CITY[this.city].tile)
    this.skyCache = { key, cv }
    return cv
  }

  /* ── Statik tile katmanı ──────────────────────────────────── */
  handle(e: GameEvent, w: World) {
    const p = w.player
    const s = CITY[this.city]
    switch (e.type) {
      case 'jump':
        // yerden itiş: itilen ayağın arkasında küçük yumuşak toz (koşarken geriye, dururken iki yana)
        if (!this.still && !p.swim && this.groundBelow(p) < 3) {
          const back = Math.abs(p.vx) > 40 ? -Math.sign(p.vx) : 0
          for (const d of back ? [back] : [-1, 1]) this.addFx({ kind: 'puff', x: p.x + p.w / 2 + d * 2, y: soleOf(p), ty: p.inv ? -1 : 0, life: 0.34, dir: d, size: back ? 2.6 : 2, color: this.dustTone() })
        }
        // Ayaz: yükselirken altında kemençe yayı gibi iki ince çizgi kalır (reçine kremi ve atkı rengi)
        if (!this.still && this.trail() === 'bow')
          for (let i = 0; i < 2; i++) this.addFx({ kind: 'streak', x: p.x + p.w / 2 + (i ? 3 : -3), y: p.y + p.h * 0.45, life: 0.3, dir: i ? 0.8 : 1.1, size: 15 - i * 3, color: i ? rgbOf(this.scarf?.color ?? LOOKS.ayaz.scarf) : '250,240,214', tx: 0, ty: -1 }, i * 0.04)
        break
      case 'walljump': {
        // duvardan itiş: tabanın duvara değdiği yerde küçük toz ve yumuşak bir halka (duvar, gidişin tersinde)
        const side = -Math.sign(p.vx) || p.facing
        const wx = side > 0 ? p.x + p.w : p.x
        this.burst(wx, soleOf(p) + (p.inv ? 3 : -3), 6, 'rgba(240,230,210,0.8)', 32, 1)
        this.addFx({ kind: 'ring', x: wx, y: soleOf(p) + (p.inv ? 4 : -4), life: 0.24, dir: 0, size: 5, color: this.dustTone() })
        this.wallChain++
        if (this.wallChain >= 3) this.pop(p.x + p.w / 2, p.y - 6, this.wallChain === 3 ? (this.lang === 'en' ? 'Wall Master!' : 'Duvar Ustası!') : `×${this.wallChain}`, '#7ad8ff')
        break
      }
      case 'flow': {
        // flow chain from the 5th link: soft gold speed lines trail behind the move (two at 5+, three at 8+); calm, one burst per link
        if (this.still || e.tier < 2) break
        const sp = Math.hypot(p.vx, p.vy) || 1
        const ux = p.vx / sp
        const uy = p.vy / sp
        const lines = e.tier === 3 ? 3 : 2
        for (let i = 0; i < lines; i++) {
          const off = (i - (lines - 1) / 2) * 5
          this.addFx({ kind: 'streak', x: p.x + p.w / 2 - uy * off, y: p.y + p.h * 0.5 + ux * off, life: 0.34, dir: 0.9 - i * 0.12, size: 20 + i * 4, color: e.tier === 3 ? '255,226,150' : '255,240,205', tx: ux, ty: uy }, i * 0.03)
        }
        break
      }
      case 'land': {
        const hard = this.airVy > 260
        this.burst(p.x + p.w / 2, soleOf(p), hard ? 10 : 4, 'rgba(240,230,210,0.7)', hard ? 45 : 25, 1)
        if (hard) this.shake = Math.max(this.shake, 1.2)
        // inişte iki yana açılan yumuşak toz bulutu: boyu ve ömrü düşüş hızıyla sürekli büyür (küçük sekişte minik,
        // yüksekten inişte geniş); koşarak inişte gidişin tersine yatan bulut daha büyük
        if (this.airVy > 110 && !p.swim) {
          const f = Math.min(1, (this.airVy - 110) / 260)
          const run = Math.abs(p.vx) > 40 ? Math.sign(p.vx) : 0
          for (const d of [-1, 1]) {
            const k = run === 0 ? 1 : d === run ? 0.7 : 1.2
            this.addFx({ kind: 'puff', x: p.x + p.w / 2 + d * 3, y: soleOf(p), ty: p.inv ? -1 : 0, life: 0.36 + 0.32 * f, dir: d, size: (1.8 + 4 * f) * k, color: this.dustTone() })
          }
        }
        if (!this.still && this.airVy > 160 && !p.swim) this.trailLand(p)
        if (hard && !this.still && !p.swim) this.kickGround(p)
        this.airVy = 0
        this.stompChain = 0
        this.wallChain = 0
        break
      }
      case 'death':
        // Görünmez Dikenler: düşülen yer kırmızı çarpıyla işaretlenir (bölüm boyunca)
        if (this.hiddenSpikes && this.deathMarks.length < 60) this.deathMarks.push({ x: e.x, y: e.y })
        this.shake = 6
        this.burst(e.x, e.y, 22, '#d6403a', 120, 2)
        this.burst(e.x, e.y, 12, s.accent, 90, 2)
        break
      case 'collect':
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 18, '#ffd36a', 90, 1)
        this.pop(p.x + p.w / 2, p.y - 6, '+1', '#ffd36a')
        this.glints(p.x + p.w / 2, p.y + p.h / 2, '#ffd36a', this.hudTarget(e.index))
        break
      case 'checkpoint': {
        this.raised.set(e.index, this.t)
        const cp = w.checkpoints.find((c) => c.index === e.index)
        // Yurt dışında yerel palet, Türkiye'de ay yıldızın kırmızı ve beyazı.
        if (cp && !this.still) {
          this.burst(cp.x + 4, cp.y + cp.h - 28, 16, w.level.book ? s.accent : '#e30a17', 80, 1)
          this.burst(cp.x + 4, cp.y + cp.h - 28, 10, '#ffffff', 70, 1)
          // bez göndere varırken direğin tepesinden ılık ışık halkası açılır (iki halka, ikincisi biraz geç)
          const fx = cp.x + 12
          const fy = cp.y + cp.h - 31
          this.addFx({ kind: 'ring', x: fx, y: fy, life: 1.1, dir: 0, size: 30, color: '255,214,140' })
          this.addFx({ kind: 'ring', x: fx, y: fy, life: 0.9, dir: 0, size: 18, color: '255,240,205' }, 0.18)
        }
        this.burst(p.x + p.w / 2, p.y, 8, s.accent, 60, 1)
        break
      }
      case 'spring': {
        // olay kimin bastığını söylemez: co-op'ta yeni ezilmiş bir yaya en yakın olan (oyuncu ya da eş) sekmiştir
        let who = p
        let best = Infinity
        for (const q of w.partner && !w.partner.dead ? [p, w.partner] : [p])
          for (const sp of w.springs) {
            const d = Math.hypot(q.x + q.w / 2 - (sp.x + sp.w / 2), q.y + q.h - sp.y) - (sp.squash > 0 ? 1000 : 0)
            if (d < best) {
              best = d
              who = q
            }
          }
        this.burst(who.x + who.w / 2, who.y + who.h, 8, '#ffd36a', 50, 1)
        break
      }
      case 'bite':
        this.shake = Math.max(this.shake, 3)
        this.burst(e.x, e.y, 12, '#f4f0e6', 70, 1)
        this.pop(e.x, e.y - 12, this.lang === 'en' ? 'Woof!' : 'Hav!', '#ffd36a', true)
        break
      case 'shoulder':
        this.burst(e.x, e.y, 10, '#7ee0d2', 60, 1)
        this.pop(e.x, e.y - 14, this.lang === 'en' ? 'Boost!' : 'Omuz!', '#7ee0d2')
        break
      case 'stomp': {
        this.shake = Math.max(this.shake, 2)
        this.burst(e.x, e.y, 12, '#f4f0e6', 70, 1)
        // yere değmeden art arda ezdikçe yazı büyür
        this.stompChain++
        const words = this.lang === 'en' ? ['Hop!', 'Double!', 'Triple!'] : ['Hop!', 'Çifte!', 'Üçleme!']
        const n = this.stompChain
        this.pop(e.x, e.y - 8, n <= 3 ? words[n - 1] : `${this.lang === 'en' ? 'Legend' : 'Efsane'} ×${n}`, n >= 3 ? '#ffd36a' : '#f4f0e6', n >= 2)
        break
      }
      case 'bossWake':
        this.bossWoke = this.t
        this.say('wake', 2.4)
        this.shake = Math.max(this.shake, 3)
        break
      case 'bossSlam':
        this.shake = Math.max(this.shake, 3.5)
        this.burst(e.x, e.y, 12, 'rgba(240,230,210,0.8)', 70, 1)
        break
      case 'bossHit':
        this.say('ouch', 1.5)
        this.shake = Math.max(this.shake, 4)
        this.flash = 0.08
        this.burst(e.x, e.y, 10, '#ffd36a', 110, 2)
        this.breakOff(e.x, e.y, 14, 150)
        this.pop(e.x, e.y - 10, e.hp === 1 ? (this.lang === 'en' ? 'One more!' : 'Bir tane daha!') : this.lang === 'en' ? 'Got it!' : 'Tam isabet!', '#ffd36a', true)
        break
      case 'bossRage':
        // öfke anı: kırmızı kıvılcım, uzun sarsıntı, üstte "Öfkelendi!" (hamleleri arası kısalacak; boss bu sırada zararsız)
        this.shake = Math.max(this.shake, 5)
        this.burst(e.x, e.y + 6, 18, '#ff5a3c', 90, 2)
        // ikinci evre aynı vuruşta başladıysa "Öfke Evresi!" zaten yazdı
        if (!this.world?.boss?.furious && !this.world?.boss2?.furious) this.pop(e.x, e.y - 22, this.lang === 'en' ? 'It’s furious!' : 'Öfkelendi!', '#ff6a4a', true)
        break
      case 'bossFx': {
        // yeni hamlelerin genel efektleri (bossFx.ts çizer; burada yalnız kıvılcım ve yazı)
        const en = this.lang === 'en'
        if (e.what === 'shieldUp') this.burst(e.x, e.y + 8, 12, 'rgba(180,230,255,0.9)', 60, 1)
        else if (e.what === 'shieldBreak') {
          this.shake = Math.max(this.shake, 5)
          this.burst(e.x, e.y + 8, 26, 'rgba(190,235,255,0.95)', 120, 2)
          this.pop(e.x, e.y - 14, en ? 'Shield Broken!' : 'Kalkan Kırıldı!', '#9fe3ff', true)
        } else if (e.what === 'summon') {
          // yürüyüşün her yaratığı yerden çıkarken toz; yazı yalnız ilkinde (sıra başı)
          this.burst(e.x, e.y - 4, 10, 'rgba(255,240,200,0.9)', 50, 1)
          if (!this.world?.projectiles.some((q) => q.kind === 'minion' && Math.abs(q.x + q.w / 2 - e.x) > 8)) this.pop(e.x, e.y - 30, en ? 'Stomp One, Launch It!' : 'Birine Bas, Boss’a Fırlat!', '#ffe6a8')
        } else if (e.what === 'summonKick') this.burst(e.x, e.y, 12, 'rgba(255,230,160,0.95)', 90, 2)
        else if (e.what === 'summonHit') {
          this.shake = Math.max(this.shake, 5)
          this.burst(e.x, e.y + 8, 26, 'rgba(255,222,130,0.95)', 120, 2)
          this.pop(e.x, e.y - 18, en ? 'Bullseye!' : 'Tam İsabet!', '#ffe08a', true)
        } else if (e.what === 'quake') this.shake = Math.max(this.shake, 4.5)
        else if (e.what === 'crush') {
          this.shake = Math.max(this.shake, 5)
          this.burst(e.x, e.y - 2, 18, 'rgba(210,190,160,0.9)', 90, 1)
        } else if (e.what === 'lunge') this.burst(e.x, e.y + 14, 10, 'rgba(230,220,200,0.8)', 60, 1)
        else if (e.what === 'decoy') this.burst(e.x, e.y, 18, 'rgba(255,240,200,0.9)', 90, 1)
        else if (e.what === 'decoyPop') this.burst(e.x, e.y, 16, 'rgba(255,246,226,0.9)', 80, 2)
        else if (e.what === 'squeeze') this.burst(e.x, e.y - 4, 8, 'rgba(255,240,200,0.8)', 50, 1)
        else if (e.what === 'snare') this.burst(e.x, e.y - 4, 10, 'rgba(255,224,150,0.85)', 60, 1)
        else if (e.what === 'snared') {
          this.shake = Math.max(this.shake, 5)
          this.burst(e.x, e.y - 6, 24, 'rgba(255,214,120,0.95)', 110, 2)
          this.pop(e.x, e.y - 52, en ? 'Caught!' : 'Yakalandı!', '#ffe08a', true)
        } else if (e.what === 'rallyBack') {
          this.shake = Math.max(this.shake, 2.5)
          this.burst(e.x, e.y, 16, 'rgba(190,245,255,0.95)', 110, 2)
          this.pop(e.x, e.y - 22, en ? 'Knocked Back!' : 'Geri Sektirdin!', '#a8f0ff')
        } else if (e.what === 'swipe') this.burst(e.x, e.y - 3, 8, 'rgba(235,225,205,0.85)', 50, 1)
        else if (e.what === 'vanish') this.burst(e.x, e.y + 10, 16, 'rgba(217,196,255,0.9)', 80, 1)
        else if (e.what === 'appear') this.burst(e.x, e.y + 14, 16, 'rgba(217,196,255,0.9)', 90, 1)
        else if (e.what === 'fury') {
          this.shake = Math.max(this.shake, 6)
          this.burst(e.x, e.y + 6, 24, '#ff6a3c', 110, 2)
          this.pop(e.x, e.y - 24, en ? 'Fury Phase!' : 'Öfke Evresi!', '#ff7a4a', true)
        }
        break
      }
      case 'bossDown':
        this.shake = 6
        this.flash = 0.14
        this.burst(e.x, e.y, 20, '#ffd36a', 150, 2)
        this.burst(e.x, e.y, 12, s.accent, 120, 2)
        this.breakOff(e.x, e.y, 34, 210)
        this.burst(e.x, e.y, 16, '#f4ead8', 90, 1)
        this.pop(e.x, e.y - 14, this.lang === 'en' ? 'The square is yours!' : 'Meydan senin!', '#ffd36a', true)
        break
      case 'warp':
        this.dashTrail.clear()
        this.partnerTrail.clear()
        // Kamera meydana kesilir (takip hedefinin kendisine: kesmeden sonra kadraj bir de kaymaz). Ekran flaşı yerine kapının
        // ışığı varış noktasında açılır.
        this.cutCamera(w, 0)
        this.cutFade = 0
        this.warpAt = this.t
        // kapının öbür yanında kalan insanın sözü yolcuyla gelmez
        this.dlgHeld = null
        break
      case 'charm':
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 26, '#4ab0e8', 110, 2)
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 14, '#f4f8ff', 80, 1)
        this.pop(p.x + p.w / 2, p.y - 8, this.lang === 'en' ? 'Evil eye, begone!' : 'Nazar değmesin!', '#aee8ff', true)
        this.flash = 0.08
        this.glints(p.x + p.w / 2, p.y + p.h / 2, '#7ad8ff', this.toastTarget())
        break
      case 'swim': {
        // kulaç: yüzeye yakınsa su sıçrar, derindeyse kabarcık bulutu
        const head = this.world?.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y - 4) / T))
        if (head !== SWIM) this.burst(p.x + p.w / 2, p.y + 2, 8, '#e8fbff', 70, 1)
        else this.burst(p.x + p.w / 2, p.y + 4, 5, 'rgba(235,252,255,0.8)', 30, 1)
        break
      }
      case 'splash':
        // şelaleye girildi: açık turkuaz ve beyaz damlalar
        this.burst(e.x, e.y, 7, '#e8fbff', 60, 1)
        this.burst(e.x, e.y, 4, 'rgba(160,226,232,0.85)', 45, 1)
        break
      case 'thud':
        // boss atışı yere düştü: iki yana küçük toz ve birkaç kıvılcım (şehrin vurgu renginde)
        for (const d of [-1, 1]) this.addFx({ kind: 'puff', x: e.x + d * 2, y: e.y, life: 0.4, dir: d, size: 0.7, color: this.dustTone() })
        // çarpma: yerde açılan küçük ışık halkası ve vurgu renginde kıvılcım
        this.addFx({ kind: 'ring', x: e.x, y: e.y - 1, life: 0.28, dir: 0, size: 7, color: rgbOf(s.accent) })
        this.burst(e.x, e.y - 2, 5, s.accent, 55, 1)
        break
      case 'dip': {
        // yüzülen suya dalış: yüzeyde iki halka dalga ve birkaç damla (yüzey: yukarı doğru son su karosu)
        const sy = this.surfaceY(w, e.x, e.y)
        if (sy === null) break
        this.burst(e.x, sy, 6, '#e8fbff', 55, 1)
        this.addFx({ kind: 'ripple', x: e.x, y: sy, life: 1, dir: 0, size: 24, color: '235,252,255' })
        this.addFx({ kind: 'ripple', x: e.x, y: sy, life: 0.85, dir: 0, size: 14, color: '235,252,255' }, 0.18)
        break
      }
      case 'breath':
        // nefes azalıyor: ağızdan kabarcık kaçar, gösterge bir kez nabız atar
        this.breathPulse = 1
        this.burst(p.x + p.w / 2 + p.facing * 4, p.y + 3, 3 + (3 - e.left) * 2, 'rgba(235,252,255,0.9)', 34, 1)
        break
      case 'drown':
        // nefes bitti: büyük kabarcık bulutu ve açık bir söz (düşüşten ayrı anlaşılsın)
        this.burst(p.x + p.w / 2, p.y + 2, 22, '#d8f6ff', 80, 1.4)
        this.flash = 0.12
        this.pop(p.x + p.w / 2, p.y - 12, this.lang === 'en' ? 'Out of Breath!' : 'Nefesin Bitti!', '#bfefff', true)
        break
      case 'respawn': {
        // uzaktan doğuşta kamera bölümü boydan boya taramaz: yeni yere sıçrar (yakınsa yumuşakça kayar)
        this.cutCamera(w, 0.6)
        // düşerken doğan yazı yeni doğana takılıp gelmez
        this.pops = this.pops.filter((n) => n.follow !== p)
        // ters ölen düz başlar: doğuşta takla olmaz
        const anim = this.anims.get(p)
        if (anim && !p.inv) anim.inv = 0
        this.stompChain = 0
        this.wallChain = 0
        break
      }
      case 'crumble':
        break
      case 'perfect':
        // tam zamanında yay: altın kıvılcım ve yazı
        this.burst(p.x + p.w / 2, p.y + p.h, 14, '#ffd36a', 110, 1)
        this.pop(p.x + p.w / 2, p.y - 6, this.lang === 'en' ? 'Perfect!' : 'Tam Zamanında!', '#ffd36a')
        break
      case 'portal': {
        if (e.partner) this.partnerTrail.clear()
        else this.dashTrail.clear()
        // Giriş ve çıkış dalgası aynı karede başlar. Zemin ve tehlikelerin önüne parçacık saçılmaz.
        if (!this.still) {
          const target = w.portals.find((q) => e.tx >= q.x && e.tx < q.x + q.w && e.ty >= q.y && e.ty < q.y + q.h)
          if (target && target.to >= 0) {
            this.portalCrossings.set(w.portals[target.to], { at: this.t, outward: false })
            this.portalCrossings.set(target, { at: this.t, outward: true })
          }
        }
        if (!e.partner) this.cutCamera(w, 0.35)
        break
      }
      case 'feather': {
        const owner = e.partner ? w.partner : p
        if (!owner) break
        // uçuş tüyü alındı: açık mavi tüy kıvılcımı ve yazı
        if (!this.still) this.burst(e.x, e.y, 8, '#cfe6f8', 60, 1)
        // kalkışta oyuncunun çevresinde açılan iki gök mavisi halka (11 Aralık 2026, kullanıcı: uçuş güzel animasyonla başlasın)
        const x = owner.x + owner.w / 2
        const y = owner.y + owner.h / 2
        this.addFx({ kind: 'ring', x, y, life: 0.4, dir: 0, size: 16, color: '143,212,255' })
        this.addFx({ kind: 'ring', x, y, life: 0.6, dir: 0, size: 26, color: '74,166,236' })
        // tuş işareti (coach.ts 'fly') oyuncuya aynı sözü başının üstünde söyler: iki yazı üst üste binmez
        if (owner !== p || !this.coachOn) this.pop(e.x, e.y, this.lang === 'en' ? 'Hold jump to rise' : 'Yükselmek için Zıpla’yı basılı tut', '#9fd8ff', false, owner)
        // alınca hemen havalanır (sim): kollar bir kanat vuruşuyla açılır, ardından çırpışa akar
        this.flapAt.set(owner, this.t)
        break
      }
      case 'stateGate': {
        const en = this.lang === 'en'
        const col = e.kind === 'flip' ? '#b9a2ff' : e.kind === 'size' ? '#9be8b4' : e.kind === 'red' ? '#ff9a88' : '#9cc6ff'
        this.burst(e.x, e.y, 16, col, 90, 1)
        const name = e.blocked ? (en ? 'No Room to Grow' : 'Büyüyecek Yer Yok') : e.kind === 'flip' ? (e.on ? (en ? 'On the Ceiling' : 'Tavandasın') : en ? 'Back on the Ground' : 'Yerdesin') : e.kind === 'size' ? (e.on ? (en ? 'Tiny' : 'Küçüldün') : en ? 'Full Size' : 'Büyüdün') : e.kind === 'red' ? (en ? 'Red Pole +' : 'Kırmızı Kutup +') : en ? 'Blue Pole −' : 'Mavi Kutup −'
        // yazı yolcuyla gider: kapıda kalınca yolcu tavana varırken okunmuyordu
        const q = this.world?.partner
        const me = this.world?.player
        const who = me && q && Math.hypot(q.x - e.x, q.y - e.y) < Math.hypot(me.x - e.x, me.y - e.y) ? q : me
        this.pop(e.x, e.y - 14, name, e.kind === 'flip' ? '#efe8ff' : col, !e.blocked, who, 1.5)
        break
      }
      case 'echoPress':
        this.burst(e.x, e.y, 6, '#f2dfae', 40, 1)
        break
      case 'echoGate':
        if (e.open) this.burst(e.x, e.y, 8, '#f2dfae', 50, 1)
        break
      case 'timeStop':
        this.burst(e.x, e.y, 20, '#ffe08a', 110, 1)
        this.pop(e.x, e.y - 14, this.lang === 'en' ? 'Time Stands Still' : 'Zaman Durdu', '#ffe08a', true)
        break
      case 'memory':
        this.burst(e.x, e.y, e.real ? 6 : 12, e.real ? '#ffd86a' : '#b9ab98', 60, 1)
        break
      case 'realm': {
        // evren kapısı: yeni evrenin renginde kıvılcım ve evrenin adı; dönemediyse (içinde taş var) kısa uyarı
        const [col, , light] = REALM_COLORS[e.realm]
        if (!e.blocked) this.realmAt = this.t
        this.burst(e.x, e.y, 18, col, 90, 1)
        this.burst(e.x, e.y, 8, light, 60, 1)
        const name = e.blocked ? (this.lang === 'en' ? 'Blocked: step clear of the stone' : 'Dönmedi: taştan uzaklaş') : realmName(w.level.city, e.realm === 1, this.lang === 'en')
        this.pop(e.x, e.y - 14, name, light, !e.blocked)
        if (!e.blocked) this.flash = Math.max(this.flash, 0.05)
        break
      }
      case 'wing': {
        const owner = e.partner ? w.partner : p
        if (!owner) break
        // kanat halkasından geçildi: altın tüy kıvılcımı ve yazı
        this.burst(e.x, e.y, 12, '#ffe7a0', 70, 1)
        this.pop(e.x, e.y, this.lang === 'en' ? 'Jump again in midair' : 'Havada tekrar zıpla', '#f0c04a', false, owner)
        break
      }
      case 'wingJump': {
        const owner = e.partner ? w.partner : p
        if (!owner) break
        // havada zıplandı: ayak altında açılan kanat tozu ve yumuşak bir hava halkası; karakter kollarıyla kanat çırpar (heroAnim)
        this.burst(e.x, e.y, 10, '#fbf4e4', 60, 1)
        this.burst(e.x, e.y, 6, '#f0c04a', 50, 1)
        this.addFx({ kind: 'ring', x: e.x, y: e.y - 1, life: 0.3, dir: 0, size: 8, color: '255,244,214' })
        this.flapAt.set(owner, this.t)
        break
      }
      case 'chimeHit':
        // doğru çan: kendi renginde kısa ışıltı ve açılan ses halkası; zaten yanan çan yalnız sallanır
        if (e.again) break
        this.burst(e.x, e.y, 10, CHIME_COLORS[e.kind], 60, 1)
        this.addFx({ kind: 'ring', x: e.x, y: e.y, life: 0.5, dir: 0, size: 14, color: '255,224,150' })
        break
      case 'ropeCreak':
        this.burst(e.x, e.y, 6, '#d8b07a', 40, 1)
        break
      case 'ropeSnap':
        this.burst(e.x, e.y, 5, '#c79a58', 45, 1)
        break
      case 'barGrab':
        this.burst(e.x, e.y, 8, '#fff2d8', 55, 1)
        break
      case 'barLaunch':
        this.addFx({ kind: 'ring', x: e.x, y: e.y, life: 0.35, dir: 0, size: 14, color: '255,236,180' })
        this.burst(e.x, e.y, 10, '#ffe08a', 80, 1)
        break
      case 'valve':
        this.burst(e.x, e.y, 12, '#a8ecff', 70, 1)
        this.pop(e.x, e.y - 14, e.up ? (this.lang === 'en' ? 'Water rising' : 'Su yükseliyor') : this.lang === 'en' ? 'Water falling' : 'Su iniyor', '#bff2ff')
        break
      case 'pillarCrack':
        this.shake = Math.max(this.shake, 2)
        this.burst(e.x, e.y + 8, 12, '#d8c8ac', 60, 1)
        break
      case 'pillarFall':
        this.shake = Math.max(this.shake, 4)
        this.burst(e.x, e.y - 6, 22, '#d8c8ac', 90, 2)
        if (e.rest) this.pop(e.x, e.y - 26, this.lang === 'en' ? 'A bridge!' : 'Köprü oldu!', '#ffd36a', true)
        break
      case 'pillarStuck': {
        const en = this.lang === 'en'
        this.pop(e.x, e.y - 30, e.other ? (en ? 'Hit it from the other side' : 'Öbür yandan vur') : en ? 'Something blocks it' : 'Önü kapalı', '#ffe9b8')
        break
      }
      case 'pillarBack':
        this.burst(e.x, e.y + 8, 8, '#d8c8ac', 45, 1)
        break
      case 'ballPick':
        this.burst(e.x, e.y, 8, '#ffb070', 55, 1)
        break
      case 'ballBounce':
        if (e.power > 0.4) this.burst(e.x, e.y + 4, 3, '#e8d8bc', 30, 1)
        break
      case 'ballRim':
        this.burst(e.x, e.y, 5, '#ffd36a', 50, 1)
        break
      case 'ballFoul':
        this.pop(e.x, e.y - 26, this.lang === 'en' ? 'Too Far With the Ball, Throw With Dash' : 'Topla Çok Uzaklaştın, Dash ile At', '#ffd0b0')
        break
      case 'ballScore':
        if (e.tur === 'hokey') this.goalAt = this.t
        // altın ve mor konfeti
        this.burst(e.x, e.y, 18, '#ffcf4a', 110, 2)
        this.burst(e.x, e.y, 18, '#8a4fd8', 110, 2)
        this.pop(e.x, e.y - 22, SCORE_WORDS[e.tur][e.left ? 0 : 1][this.lang === 'en' ? 1 : 0], '#ffd36a', true)
        break
      case 'tableTick':
        this.burst(e.x, e.y, 3, '#fff0d0', 30, 1)
        break
      case 'sekStep':
        this.burst(e.x, e.y, 6, '#fff0d0', 45, 1)
        break
      case 'sekFoul':
        // tur bozuldu: neden bozulduğu yazıyla da okunur
        this.pop(e.x, e.y - 30, FOUL_WORDS[e.why][this.lang === 'en' ? 1 : 0], '#ffd0b0')
        break
      case 'sportDone':
        this.burst(e.x, e.y, 26, '#ffcf4a', 120, 2)
        this.burst(e.x, e.y, 26, '#8a4fd8', 120, 2)
        this.flash = Math.max(this.flash, 0.06)
        this.pop(p.x + p.w / 2, p.y - 14, this.lang === 'en' ? 'The gate is open!' : 'Kapı açıldı!', '#ffd36a', true)
        break
      case 'marvel':
        this.marvelFx(e, w)
        break
      case 'harika':
        this.harikaFx(e, w)
        break
      case 'chimeWrong':
        // sıra bozuldu: ne olduğu yazıyla da okunur
        this.pop(e.x, e.y - 12, this.lang === 'en' ? 'Start the order again' : 'Sıra baştan', '#ffd0b0')
        break
      case 'chimeOpen':
        this.burst(e.x, e.y, 18, '#ffd98a', 90, 2)
        this.pop(p.x + p.w / 2, p.y - 12, this.lang === 'en' ? 'The gate is open!' : 'Kapı açıldı!', '#ffd36a', true)
        break
      case 'chest':
        // hazine sandığı açıldı: altın ışık, yazı; köprü taşları yumuşakça belirir
        this.chestAt = this.t
        this.burst(e.x, e.y, 22, '#ffd36a', 100, 2)
        this.burst(e.x, e.y, 10, '#fff4c8', 70, 1)
        this.pop(e.x, e.y - 12, this.lang === 'en' ? 'The way is open!' : 'Yol açıldı!', '#ffd36a', true)
        this.flash = Math.max(this.flash, 0.08)
        break
      case 'nitro':
        // nitro tüpü alındı: turuncu kıvılcım, yazı; alev izi koşu boyunca drawParticles öncesinde eklenir
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 16, '#ff9a3c', 100, 1)
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 8, '#ffe27a', 70, 1)
        this.pop(p.x + p.w / 2, p.y - 6, this.lang === 'en' ? 'Nitro! Run fast' : 'Nitro! Hızlı koş', '#ff9a3c')
        this.kick = { t: this.t, dx: p.facing, dy: 0 }
        break
      case 'crystal':
        // dash halkasından geçildi: halkanın renginde kıvılcım, dash'in yenilendiği yazıyla da okunur
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 14, '#ff8a70', 90, 1)
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 8, '#ffffff', 70, 1)
        this.pop(p.x + p.w / 2, p.y - 6, 'Dash!', '#ff8a70')
        this.flash = 0.05
        break
      case 'key':
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 20, '#f2c14e', 100, 2)
        this.shake = Math.max(this.shake, 2)
        break
      case 'stamp':
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 30, '#f4ead8', 120, 2)
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 16, s.accent, 90, 2)
        this.flash = 0.1
        this.glints(p.x + p.w / 2, p.y + p.h / 2, '#f4ead8', this.toastTarget())
        break
      case 'switch':
        this.shake = Math.max(this.shake, 1.5)
        break
      case 'pet':
        for (let i = 0; i < 6; i++) this.particles.push({ x: e.x - 4 + Math.random() * 8, y: e.y - 2, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 25, life: 1.1, max: 1.1, color: i % 2 ? '#ff6a8a' : '#ffb0c0', size: 2, grav: -8 })
        this.petTimer = 0.5
        break
      default:
        break
    }
  }

  /** on şehrin mekanikleri (wonders.ts): tutma, fırlama, patlama, boyanma, yanma */
  private harikaFx(e: Extract<GameEvent, { type: 'harika' }>, w: World) {
    const { x, y, n } = e
    const ring = (size: number, life: number, color: string, delay = 0) => this.addFx({ kind: 'ring', x, y, life, dir: 0, size, color }, delay)
    const puffs = (color: string, size: number, low: number) => {
      for (const d of [-1, 1]) this.addFx({ kind: 'puff', x: x + d * 3, y: y + low, life: 0.42, dir: d, size, color })
    }
    switch (e.kind) {
      case 'rail':
        puffs('250,253,255', 3, 0)
        this.burst(x, y - 1, 8, '#ffffff', 50, 1)
        break
      case 'railStop':
        // engele yumuşak dokunuş: ayağın önünde kısa bir kar kabarması
        puffs('250,253,255', 2.4, 2)
        break
      case 'railOff':
        this.burst(x, y + 7, 8, '#ffffff', 60, 1)
        break
      case 'cannon':
        ring(16, 0.3, '255,224,150')
        break
      case 'shot': {
        // namlu ağzında duman halkası ve iki yana dağılan duman; kısa, yumuşak sarsıntı
        const s = Math.hypot(w.player.vx, w.player.vy) || 1
        const [ux, uy] = [w.player.vx / s, w.player.vy / s]
        this.shake = Math.max(this.shake, 2)
        for (let i = 0; i < 3; i++) this.addFx({ kind: 'ring', x: x + ux * (14 + i * 9), y: y + uy * (14 + i * 9), life: 0.34 + i * 0.09, dir: 0, size: 9 + i * 5, color: '244,236,224' }, i * 0.04)
        for (const d of [-1, 1]) this.addFx({ kind: 'puff', x: x + ux * 15 - uy * d * 3, y: y + uy * 15 + ux * d * 3 + 3, life: 0.5, dir: d, size: 4.4, color: '236,228,220' })
        this.burst(x + ux * 14, y + uy * 14, 8, '#ffca66', 90, 1)
        break
      }
      case 'bubble':
        ring(17, 0.35, '206,240,255')
        break
      case 'pop':
        ring(20, 0.26, '226,246,255')
        this.burst(x, y, 9, '#dff6ff', 95, 1)
        this.burst(x, y, 5, '#ffc4e0', 80, 1)
        break
      case 'hook':
        ring(13, 0.3, '255,226,140')
        this.burst(x, y, 6, '#ffe39a', 50, 1)
        break
      case 'fling':
        puffs('255,240,205', 2.2, 4)
        break
      case 'paint':
        ring(16, 0.4, rgbOf(paintOf(n).light))
        this.burst(x, y - 4, 16, paintOf(n).base, 90, 2)
        break
      case 'wash':
        ring(16, 0.4, '196,240,252')
        this.burst(x, y - 4, 14, '#bdeefc', 80, 1)
        break
      case 'vane':
        ring(15, 0.4, '255,226,140')
        break
      case 'lotus':
        ring(20, 0.6, '255,214,150')
        this.burst(x, y, 12, '#ffd0dc', 60, 1)
        this.burst(x, y, 6, '#ffe07a', 50, 1)
        break
      case 'twin':
        this.burst(x, y, 18, '#ffe6b0', 100, 2)
        this.pop(w.player.x + w.player.w / 2, w.player.y - 14, this.lang === 'en' ? 'The gate is open!' : 'Kapı açıldı!', '#ffd36a', true)
        break
      case 'ice':
        this.addFx({ kind: 'puff', x: x - n * 8, y: y + 8, life: 0.4, dir: -n, size: 3.6, color: '246,250,255' })
        this.burst(x - n * 8, y, 8, '#e4f4ff', 70, 1)
        break
      case 'iceStop':
        this.shake = Math.max(this.shake, 1)
        puffs('246,250,255', 2.8, 8)
        this.burst(x, y + 4, 8, '#e4f4ff', 60, 1)
        break
      case 'reset':
        ring(15, 0.45, '196,230,252')
        this.burst(x, y - 6, 8, '#d2f2ff', 55, 1)
        break
      case 'flame':
      case 'lantern':
        ring(e.kind === 'flame' ? 14 : 26, 0.45, '255,206,120')
        this.burst(x, y - 4, 10, '#ffc45e', 60, 1)
        break
      case 'flameOut':
        this.addFx({ kind: 'puff', x: x + w.player.facing * 9, y: y - 4, life: 0.6, dir: w.player.facing, size: 2, color: '206,198,204' })
        break
      default:
        break
    }
  }

  private marvelFx(e: Extract<GameEvent, { type: 'marvel' }>, w: World) {
    const { x, y, n } = e
    const ring = (size: number, life: number, color: string) => this.addFx({ kind: 'ring', x, y, life, dir: 0, size, color })
    const puffs = (color: string, size: number, low: number) => {
      for (const d of [-1, 1]) this.addFx({ kind: 'puff', x: x + d * 4, y: y + low, life: 0.45, dir: d, size, color })
    }
    switch (e.kind) {
      case 'umbrella':
      case 'bobbin':
        ring(15, 0.35, '255,238,206')
        break
      case 'umbrellaOpen':
        puffs('255,248,232', 2.4, 2)
        break
      case 'gold':
      case 'offer':
        ring(19, 0.45, '255,214,110')
        this.burst(x, y, 12, '#ffd05a', 70, 1)
        break
      case 'goldGate':
        this.burst(x, y, 18, '#ffd98a', 100, 2)
        this.pop(w.player.x + w.player.w / 2, w.player.y - 14, this.lang === 'en' ? 'The gate is open!' : 'Kapı açıldı!', '#ffd36a', true)
        break
      case 'balloon':
        ring(24, 0.45, '255,224,160')
        break
      case 'balloonOff':
        puffs('255,240,214', 2.6, 6)
        break
      case 'cling':
      case 'peel':
        puffs('255,240,240', e.kind === 'cling' ? 2.4 : 3, -4)
        break
      case 'slam':
        // kırılan taş: toz iki yana, parçalar yukarı; kısa sarsıntı
        this.shake = Math.max(this.shake, 3)
        ring(26, 0.32, '255,240,206')
        puffs('226,210,180', 5, 4)
        this.burst(x, y, 20, '#d8c6a0', 130, 3)
        break
      case 'lace':
        ring(20, 0.45, '255,250,240')
        this.burst(x, y, 10, '#fff6e6', 60, 1)
        break
      case 'snake':
      case 'snakeEnd':
        this.shake = Math.max(this.shake, 1)
        puffs('206,212,190', 3.6, 10)
        break
      case 'bowHit':
        this.burst(x, y + 2, 7, '#e8c890', 60, 1)
        break
      case 'swap': {
        // n: takası eş yaptı
        const who = n && w.partner ? w.partner : w.player
        ;(who === w.player ? this.dashTrail : this.partnerTrail).clear()
        // uzak takasta kamera kayarak değil kesilerek yetişir (kapıdaki gibi)
        if (who === w.player && Math.abs(who.x - x) > 14 * T) this.cutCamera(w, 0.35)
        // iki uçta aynı halka: nereye gittiği görünür
        ring(22, 0.4, '255,226,140')
        this.burst(x, y, 12, '#ffd05a', 90, 1)
        this.addFx({ kind: 'ring', x: who.x + who.w / 2, y: who.y + who.h / 2, life: 0.5, dir: 0, size: 26, color: '255,226,140' })
        break
      }
      case 'stage':
        if (n) ring(18, 0.35, '242,206,250')
        break
      default:
        break
    }
  }

  private sizeHintAt = -9
  /** Boy yetmeyince neden olmadığını söyler: küçükken basılmayan plaka, büyükken girilmeyen fare deliği */
  private sizeHint(w: World) {
    const p = w.player
    if (!w.hasHaller || p.dead || p.inv || !p.grounded || Math.abs(p.vx) > 8 || this.t - this.sizeHintAt < 4) return
    const en = this.lang === 'en'
    let say = ''
    if (p.small) {
      if ([...w.plates, ...w.echoPlates].some((q) => p.x < q.x + q.w && p.x + p.w > q.x && p.y + p.h + 2 > q.y && p.y < q.y + q.h && !q.pressed)) say = en ? 'Too Light, Grow First' : 'Çok Hafifsin, Önce Büyü'
    } else if (w.raw(Math.floor((p.facing > 0 ? p.x + p.w + 2 : p.x - 2) / T), Math.floor((p.y + p.h - 4) / T)) === MOUSE_HOLE) say = en ? 'Too Big, Shrink First' : 'Sığmıyorsun, Önce Küçül'
    if (!say) return
    this.sizeHintAt = this.t
    this.pop(p.x, p.y, say, '#d9ffe4', false, p, 1.8)
  }

  private pop(x: number, y: number, text: string, color: string, big = false, follow?: Player, life = 0.9) {
    // aynı anda aynı yerde doğan yazılar üst üste binmez: yenisi öncekinin üstüne dizilir ("Tam isabet!" + "Öfke Evresi!")
    if (!follow) {
      const near = this.pops.filter((q) => !q.follow && q.max - q.life < 0.4 && Math.abs(q.x - x) < 40)
      for (const q of near.sort((m, n) => n.y - m.y)) if (Math.abs(q.y - y) < POP_GAP) y = q.y - POP_GAP
    } else this.pops = this.pops.filter((q) => q.follow !== follow) // yolcuyla giden yazı tektir: eskisi yenisinin altında kalmaz
    this.pops.push({ x, y, text, color, life, max: life, big, follow })
    if (this.pops.length > 6) this.pops.shift()
  }

  private burst(x: number, y: number, n: number, color: string, speed: number, size: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const v = speed * (0.3 + Math.random() * 0.7)
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.3, life: 0.5 + Math.random() * 0.4, max: 0.9, color, size, grav: 260 })
    }
  }

  /** pieces of the boss's own material and colours fly off and land in the arena; reduced motion keeps only the sparks */
  private breakOff(x: number, y: number, n: number, speed: number) {
    if (this.still) return
    throwChips(this.chips, bossStuff(this.city), x, y, this.light ? n >> 1 : n, speed, this.world?.boss?.floor ?? y + 20, bossTones(this.city))
  }

  /** a landing from high up throws the ground itself to both sides: grass blades, straw, snow clods or stone crumbs */
  private kickGround(p: Player) {
    if (p.inv || p.onWet || p.onPlatform) return
    const s = CITY[this.city]
    const cap = groundCap(this.city)
    const snow = s.weather === 'snow' || cap === 'snow'
    const stuff = snow ? 'snow' : cap === 'grass' || cap === 'dry' ? 'blade' : 'stone'
    const tones: [string, string][] = snow ? [['#f6faff', '#a9bcd6'], ['#dfe9f8', '#a9bcd6']]
      : cap === 'grass' ? [['#7fb04e', '#3c6430'], ['#a2c860', '#4c7434']]
        : cap === 'dry' ? [['#d8b868', '#8a6a34'], ['#c29a4c', '#7a5a2c']] : [[s.tileLight, edgeTone(70, 56, 48, 1)], [s.tile, edgeTone(70, 56, 48, 1)]]
    const x = p.x + p.w / 2
    const k = Math.min(1, (this.airVy - 260) / 160)
    for (const d of [-1, 1]) throwChips(this.chips, stuff, x + d * 4, p.y + p.h - 2, (this.light ? 2 : 3) + Math.round(k * 2), 60 + 45 * k, p.y + p.h, tones, -Math.PI / 2 + d * 0.85, 0.9, 0.62)
  }

  /** oyuncunun yolcusunun izi (heroMoves.ts `trail`) */
  private trail() {
    return moveStyle(this.character.id).trail
  }

  /** yolcuya özgü iniş: Defne'nin tavasından buhar, Ayaz'ın horon basışı, Lale'nin boya damlaları */
  private trailLand(p: Player) {
    const trail = this.trail()
    const x = p.x + p.w / 2
    const y = soleOf(p)
    const up = p.inv ? -1 : 1
    if (trail === 'spice') this.addFx({ kind: 'puff', x: x - p.facing * 5, y: y - 8 * up, life: 0.6, dir: -p.facing, size: 2.2, color: '255,252,246' })
    else if (trail === 'bow') {
      this.addFx({ kind: 'ring', x, y: y - up, life: 0.26, dir: 0, size: 9, color: rgbOf(this.scarf?.color ?? LOOKS.ayaz.scarf) })
      this.addFx({ kind: 'ring', x, y: y - up, life: 0.2, dir: 0, size: 5, color: '250,240,214' }, 0.08)
    } else if (trail === 'paint')
      for (let i = 0; i < 6; i++) {
        const d = i % 2 ? 1 : -1
        this.particles.push({ x: x + d * 2, y: y - 2 * up, vx: d * (24 + i * 9), vy: (-50 - (i % 3) * 22) * up, life: 0.55, max: 0.55, color: `rgb(${PAINTS[i % PAINTS.length]})`, size: i % 3 === 0 ? 2 : 1, grav: 260 * up })
      }
  }

  /* ── Kısa ömürlü boyalı efektler (Fx) ─────────────────────── */
  private addFx(o: Omit<Fx, 'at' | 'tx' | 'ty'> & { tx?: number; ty?: number }, delay = 0) {
    this.fx.push({ ...o, at: this.t + delay, tx: o.tx ?? 0, ty: o.ty ?? 0 })
    if (this.fx.length > FX_MAX) {
      // önce en eski ayak izi düşer (halka ve pırıltı yarıda kesilmesin)
      const i = this.fx.findIndex((q) => q.kind === 'print')
      this.fx.splice(i >= 0 ? i : 0, 1)
    }
  }

  /** iniş tozunun rengi: karda soğuk beyaz, başka yerde ılık toprak */
  private dustTone() {
    return CITY[this.city].weather === 'snow' ? '246,250,255' : '236,224,202'
  }

  /** yüzülen suyun yüzeyi (dünya pikseli): noktadan yukarı son su karosu; nokta suda değilse null */
  private surfaceY(w: World, x: number, y: number): number | null {
    const tx = Math.floor(x / T)
    let ty = Math.floor(y / T)
    if (w.tile(tx, ty) !== SWIM) return null
    if (w.raw(tx, ty) === POOL) return w.duzenek!.pools[w.duzenek!.poolOf.get(ty * w.cols + tx)!].y
    while (ty > 0 && w.tile(tx, ty - 1) === SWIM) ty--
    return ty * T + 6
  }

  /** bulunan şeyden hedefe (tuval pikseli) uçan dört pırıltı; "hareketi azalt" açıksa uçmaz */
  private glints(x: number, y: number, color: string, [tx, ty]: [number, number]) {
    if (this.still) return
    for (let i = 0; i < 4; i++) this.addFx({ kind: 'glint', x, y, life: 0.75 + i * 0.03, dir: i % 2 ? 1 : -1, size: 0, color, tx, ty }, i * 0.06)
  }

  /** HUD'daki i. hatıra simgesinin merkezi (tuval pikseli); HUD yoksa sağ üst köşe */
  private hudTarget(index: number): [number, number] {
    const cr = typeof document !== 'undefined' ? this.canvas.getBoundingClientRect() : null
    const k = cr && cr.width > 0 ? this.canvas.width / cr.width : 1
    const el = cr ? document.querySelector('[data-hud-items]')?.children[index] : null
    if (cr && el) {
      const r = el.getBoundingClientRect()
      return [(r.left + r.width / 2 - cr.left) * k, (r.top + r.height / 2 - cr.top) * k]
    }
    return [this.canvas.width - 210 * k, 26 * k]
  }

  /** pul ve nazar HUD'da yok: pırıltı üstte ortada açılan "bulundu" kartına uçar */
  private toastTarget(): [number, number] {
    const cr = typeof document !== 'undefined' ? this.canvas.getBoundingClientRect() : null
    const k = cr && cr.width > 0 ? this.canvas.width / cr.width : 1
    return [this.canvas.width / 2, 80 * k]
  }

  /**
   * Dünyaya bağlı efektler, ekran çözünürlüğünde: `under` karakterlerin altında (karda ayak izi, ışık halkası), değilse üstünde
   * (toz, su halkası). Süresi biten efekt burada düşer.
   */
  private drawFx(cx: number, cy: number, under: boolean) {
    if (!this.fx.length) return
    const c = this.ctx
    const sc = this.scale
    const now = this.t
    c.save()
    for (const q of this.fx) {
      if (q.kind === 'glint' || (q.kind === 'print' || q.kind === 'ring') !== under) continue
      const age = now - q.at
      if (age < 0 || age > q.life) continue
      const k = age / q.life
      const ease = 1 - (1 - k) * (1 - k)
      const X = (x: number) => (x - cx) * sc
      const Y = (y: number) => (y - cy) * sc
      if (q.kind === 'print') {
        // karda ayak izi: serin gölgeli çukur, altında ince ışık; son 1,5 sn'de solar
        // zeminin üst kenarındaki kar bandına basılır (kenar çizgisinin hemen altı)
        const a = 0.4 * Math.min(1, (q.life - age) / 1.5)
        c.fillStyle = `rgba(96,118,160,${a.toFixed(3)})`
        c.beginPath()
        c.ellipse(X(q.x), Y(q.y + 1.6), 2.2 * sc, 0.85 * sc, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = `rgba(255,255,255,${(a * 0.9).toFixed(3)})`
        c.fillRect(X(q.x - 1.5), Y(q.y + 2.5), 3 * sc, 0.45 * sc)
      } else if (q.kind === 'puff') {
        // yumuşak toz bulutu: iki üst üste kabarık leke, sol üstte ılık ışık; yana savrulup yükselerek solar
        const a = 0.4 * Math.pow(1 - k, 1.4)
        const r = q.size * (0.5 + 0.7 * ease)
        const px = q.x + q.dir * (4 + 10 * ease)
        // tavanda yürüyenin tozu tavandan aşağı kabarır
        const up = q.ty < 0 ? -1 : 1
        const lift = 2.5 * ease
        // üç kabarık top, dışa doğru küçülür; tabanları yere oturur (yükseldikçe yerden ayrılır)
        c.fillStyle = `rgba(${q.color},${a.toFixed(3)})`
        c.beginPath()
        for (let i = 0; i < 3; i++) {
          const rr = r * (1 - i * 0.24)
          const lx = px + q.dir * (i - 0.6) * r * 0.75
          c.moveTo(X(lx + rr), Y(q.y - (rr * 0.75 + lift) * up))
          c.arc(X(lx), Y(q.y - (rr * 0.75 + lift) * up), rr * sc, 0, Math.PI * 2)
        }
        c.fill()
        // sol üstten ışık: ilk topun tepesinde açık leke; altında serin gölge payı
        c.fillStyle = `rgba(255,250,240,${(a * 0.7).toFixed(3)})`
        c.beginPath()
        c.ellipse(X(px - q.dir * r * 0.45 - r * 0.2), Y(q.y - (r * 0.75 + lift) * up - r * 0.4), r * 0.42 * sc, r * 0.26 * sc, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = `rgba(120,110,150,${(a * 0.35).toFixed(3)})`
        c.beginPath()
        c.ellipse(X(px), Y(q.y - (r * 0.2 + lift) * up), r * 1.1 * sc, r * 0.22 * sc, 0, 0, Math.PI * 2)
        c.fill()
      } else if (q.kind === 'ring') {
        // ılık ışık halkası: genişlerken incelir ve solar; içi çok soluk hale
        const e3 = 1 - Math.pow(1 - k, 3)
        const r = 3 + q.size * (this.still ? 0.5 : 1) * e3
        const a = Math.pow(1 - k, 1.5)
        c.fillStyle = `rgba(${q.color},${(0.12 * a).toFixed(3)})`
        c.beginPath()
        c.arc(X(q.x), Y(q.y), r * 0.8 * sc, 0, Math.PI * 2)
        c.fill()
        c.strokeStyle = `rgba(${q.color},${(0.6 * a).toFixed(3)})`
        c.lineWidth = sc * (0.4 + 1.4 * (1 - k))
        c.beginPath()
        c.arc(X(q.x), Y(q.y), r * sc, 0, Math.PI * 2)
        c.stroke()
      } else if (q.kind === 'streak') {
        // dash hız çizgisi: doğduğu yerde kalır, kuyruğu dash yönünün tersine uzar, inceler ve solar (tx, ty: birim yön)
        // fırça darbesi gibi: başı dolgun, kuyruğu sivri bir damla; içinde ince açık bir öz çizgi
        const len = q.size * (0.55 + 0.45 * ease)
        const a = Math.pow(1 - k, 1.2)
        const hw = sc * q.dir * 0.62 * (1 - 0.6 * k)
        const hx = X(q.x)
        const hy = Y(q.y)
        const ex = X(q.x - q.tx * len)
        const ey = Y(q.y - q.ty * len)
        const mx = hx + (ex - hx) * 0.22
        const my = hy + (ey - hy) * 0.22
        c.fillStyle = `rgba(${q.color},${(0.8 * a).toFixed(3)})`
        c.beginPath()
        c.moveTo(hx + q.tx * hw * 1.6, hy + q.ty * hw * 1.6)
        c.quadraticCurveTo(hx - q.ty * hw * 1.5, hy + q.tx * hw * 1.5, mx - q.ty * hw, my + q.tx * hw)
        c.lineTo(ex, ey)
        c.lineTo(mx + q.ty * hw, my - q.tx * hw)
        c.quadraticCurveTo(hx + q.ty * hw * 1.5, hy - q.tx * hw * 1.5, hx + q.tx * hw * 1.6, hy + q.ty * hw * 1.6)
        c.fill()
        c.strokeStyle = `rgba(255,252,240,${(0.7 * a).toFixed(3)})`
        c.lineWidth = Math.max(1, hw * 0.5)
        c.lineCap = 'round'
        c.beginPath()
        c.moveTo(hx, hy)
        c.lineTo(hx + (ex - hx) * 0.55, hy + (ey - hy) * 0.55)
        c.stroke()
      } else if (q.kind === 'splat') {
        // boya lekesi: bir anda açılır, yanında iki küçük sıçrama damlası; sol üstünde ıslak parıltı, yavaşça solar
        const a = 0.82 * Math.pow(1 - k, 1.5)
        const r = q.size * (k < 0.1 ? 0.45 + 5.5 * k : 1)
        const cs = Math.cos(q.dir)
        const sn = Math.sin(q.dir)
        c.fillStyle = `rgba(${q.color},${a.toFixed(3)})`
        c.beginPath()
        c.ellipse(X(q.x), Y(q.y), r * sc, r * 0.74 * sc, q.dir, 0, Math.PI * 2)
        c.moveTo(X(q.x + cs * r * 1.6), Y(q.y + sn * r * 1.6))
        c.arc(X(q.x + cs * r * 1.6), Y(q.y + sn * r * 1.6), r * 0.3 * sc, 0, Math.PI * 2)
        c.moveTo(X(q.x - sn * r * 1.3), Y(q.y + cs * r * 1.3))
        c.arc(X(q.x - sn * r * 1.3), Y(q.y + cs * r * 1.3), r * 0.2 * sc, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = `rgba(255,255,255,${(a * 0.55).toFixed(3)})`
        c.beginPath()
        c.ellipse(X(q.x - r * 0.35), Y(q.y - r * 0.3), r * 0.32 * sc, r * 0.18 * sc, -0.5, 0, Math.PI * 2)
        c.fill()
      } else {
        // su halkası: yüzeyde yassı elips, genişleyip solar
        const rx = 2 + q.size * ease
        const a = 0.85 * Math.pow(1 - k, 1.3)
        // açık suda okunsun: altında koyu turkuaz gölge çizgisi, üstünde köpük beyazı
        c.lineWidth = sc * (1.3 - 0.6 * k)
        c.strokeStyle = `rgba(30,110,130,${(a * 0.45).toFixed(3)})`
        c.beginPath()
        c.ellipse(X(q.x), Y(q.y + 0.7), rx * sc, rx * 0.3 * sc, 0, 0, Math.PI * 2)
        c.stroke()
        c.strokeStyle = `rgba(${q.color},${a.toFixed(3)})`
        c.beginPath()
        c.ellipse(X(q.x), Y(q.y), rx * sc, rx * 0.3 * sc, 0, 0, Math.PI * 2)
        c.stroke()
      }
    }
    c.restore()
    if (!under) {
      // süresi biten düşer (yerinde sıkıştırma: kare başına yeni dizi yok)
      let n = 0
      for (const q of this.fx) if (now - q.at <= q.life) this.fx[n++] = q
      this.fx.length = n
    }
  }

  /** HUD'a uçan pırıltılar (ekran uzayı): bulunduğu yerden yay çizerek hedefe hızlanır, varırken söner */
  private drawGlints(cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    let any = false
    for (const q of this.fx) {
      if (q.kind !== 'glint') continue
      const age = this.t - q.at
      if (age < 0 || age > q.life) continue
      if (!any) {
        c.save()
        any = true
      }
      const sx = (q.x - cx) * sc
      const sy = (q.y - cy) * sc
      const [tx, ty] = [q.tx * this.wide, q.ty * this.wide]
      // yay: önce hafif yana ve yukarı kalkar, sonra hedefe kıvrılır; ekranın üstünden taşmaz (HUD kartının altında söner)
      const kx = sx + (tx - sx) * 0.45 + q.dir * 26 * sc
      const ky = Math.max(ty + 14 * sc, sy - 30 * sc)
      const at = (u: number): [number, number] => {
        const e = u * u * (3 - 2 * u)
        const m = 1 - e
        return [m * m * sx + 2 * m * e * kx + e * e * tx, m * m * sy + 2 * m * e * ky + e * e * ty]
      }
      {
        const k = age / q.life
        // varırken söner: hedefin içine "çekilir"
        const fade = Math.min(1, (1 - k) / 0.15)
        // kısa kuyruk: iki soluk iz
        for (const [lag, al] of [[0.08, 0.25], [0.04, 0.45]] as const) {
          if (k - lag <= 0) continue
          const [x, y] = at(k - lag)
          c.globalAlpha = al * fade
          c.fillStyle = q.color
          c.beginPath()
          c.arc(x, y, sc * 0.9, 0, Math.PI * 2)
          c.fill()
        }
        const [x, y] = at(k)
        const r = sc * (3.2 - 1.2 * k)
        c.globalAlpha = 0.28 * fade
        c.fillStyle = q.color
        c.beginPath()
        c.arc(x, y, r * 0.9, 0, Math.PI * 2)
        c.fill()
        // dört köşeli yıldız: iki ince eşkenar dörtgen, yavaşça döner
        c.globalAlpha = fade
        const rot = this.t * 3 + q.dir
        c.beginPath()
        for (let i = 0; i < 8; i++) {
          const a = rot + (i * Math.PI) / 4
          const rr = i % 2 ? r * 0.28 : r
          c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
        }
        c.closePath()
        c.fill()
        c.fillStyle = '#fffaf0'
        c.beginPath()
        c.arc(x, y, sc * 0.7, 0, Math.PI * 2)
        c.fill()
      }
    }
    if (any) c.restore()
  }

  private initAmbient() {
    this.ambient = []
    const n = 70
    for (let i = 0; i < n; i++) this.ambient.push({ x: Math.random() * 600, y: Math.random() * 400, vx: 0, vy: 0, phase: Math.random() * 10, size: Math.random() < 0.3 ? 2 : 1 })
  }

  /** doğrulama sayaçları (?debug): kare içinde tek seferde çizilmek zorunda kalan zemin bandı */
  get stats() {
    return { syncBands: this.terrain?.syncBands ?? 0, graphics: this.graphics, tier: this.tier, light: this.light }
  }

  /** ekran pikselinin CSS pikseline oranı: baloncuk yazısı her ekranda aynı okunur boyda */
  private dpr = 1

  /**
   * Konuşma: yakındaki şehir insanının ya da tabelanın sözü (metni arayüz verir, dili seçilmiş). Başının üstünde
   * kuyruklu baloncuk olarak çizilir: ekranın ortasını kaplamaz, karakterin üstüne binmez, kimin konuştuğu belli olur.
   */
  dialog: { kind: 'npc' | 'sign'; name?: string; text: string } | null = null
  /** tuş işareti (`coach.ts`): yolcunun başının üstünde ne yapılacağı; `keys` klavyede tuş adı, dokunmatikte null; `card` ekranda ipucu kartı var */
  coach: { cue: CoachCue; keys: { jump: string; dash: string; left: string; right: string } | null; card: boolean } | null = null
  /** işaretin belirme payı (0-1) ve son çizilen kimliği */
  private coachIn = 0
  private coachKey = ''
  private coachUnder = false
  private coachLast = 0
  private dlgKey = ''
  /** konuşma baloncuğunun satır düzeni ve kelime genişlikleri: söz ve yazı ölçüsü değişmedikçe bir kez ölçülür (`drawDialog`) */
  /** kolaylık "Büyük Yazı": tabela ve konuşma balonu da büyür (sığmazsa yine bir basamak iner) */
  bigText = false
  private dlgLayout: DlgLayout | null = null
  /** tabela balonu gecikmeli açılır: yanında geçen sakin süre ve bir kez okunmuş tabelalar (boss tabelası her doğuşta göz yormasın) */
  private dlgWait = 0
  private dlgLast = 0
  private readSigns = new Set<string>()
  private dlgAt = 0
  /** ekrandaki söz ve nereye kadar duracağı (`pickDialog`); sonuna dek okunmuş söz yanından ayrılınca hemen kalkar */
  private dlgHeld: HeldDialog | null = null
  /** "aşağı"yla kapatılan söz (yanından ayrılınca unutulur) ve tuşun önceki hâli */
  private dlgShut = ''
  private dlgDown = false
  /** "aşağı"nın sözü ilerlettiğini öğrendi: işaretin yanındaki yazı kalkar */
  private dlgTaught = false
  /** sözün "Devam" tuşunun yeri (tuval pikseli) ve ona dokunuldu mu */
  private dlgKeyBox: [number, number, number, number] | null = null
  private dlgTap = false
  /** burada "aşağı" platformdan indirir: balon ilerletme oku göstermez */
  private dlgDrop = false
  private heard = new Set<string>()
  /** kişinin sözünde kalınan sayfa */
  private talkPage = new Map<string, number>()
  /** üst sırada ipucu kartı var: konuşma balonu onun altından başlar */
  topBusy: false | 'short' | 'long' | 'tall' = false
  /** ekranda konuşma ya da tabela balonu var: ipucu kartı sırasını bekler */
  dialogUp = false

  /** son karenin süresi: kare başına olasılıklar buna göre ölçeklenir */
  private frameDt = 1 / 60
  /** gelgitin çizim saati (fizik saatinin ara değerlenmiş hâli) */
  private tideT = 0
  /** gelgit havuzlarının dibi: havuz başına bir kez çizilen ıslak kum (dünya değişince yeniden) */
  /** bütünü iç mekân olan bölüm (termal otel): duvar, çini, büfe */
  private readonly spa = new SpaRoom()
  private tideBeds: { w: World; beds: ReturnType<typeof paintTideBed>[] } | null = null

  /** 60 Hz'de kare başına p olasılığı, her kare hızında saniyede aynı sıklık verir (yüksek Hz'de parçacık yığılmaz) */
  private chance(p60: number) {
    return Math.random() < 1 - Math.pow(1 - Math.min(0.999, p60), this.frameDt * 60)
  }

  /* ── Kamera (hesabı game/camera.ts) ─────────────────────── */
  /** fotoğraf kipine girerken kameranın şu anki yeri; görünür alanın boyu (dünya pikseli) */
  photoStart() {
    this.photo = { x: this.camX, y: this.camY }
    return { w: this.viewW, h: this.viewH }
  }

  /** co-op: kamera iki oyuncunun ortasına bakar (oyuncu kaydı bu hesap için geçici olarak orta noktaya çekilir) */
  private withCamPlayer<R>(w: World, fn: () => R): R {
    const q = w.partner
    const p = w.player
    if (!q || q.dead || p.dead) return fn()
    const keepX = p.x
    const keepY = p.y
    p.x = (p.x + q.x) / 2
    p.y = Math.min(p.y, q.y) + Math.abs(p.y - q.y) * 0.35
    try {
      return fn()
    } finally {
      p.x = keepX
      p.y = keepY
    }
  }

  private clampCam(w: World) {
    ;[this.camX, this.camY] = clampCam(w, this.camX, this.camY, this.viewW, this.viewH)
  }

  /* ── Çizim ────────────────────────────────────────────────── */
  /** alpha: son fizik adımından bu yana geçen sürenin adıma oranı (0..1); her tazeleme hızında akıcı çizim için */
  render(w: World, dt: number, alpha = 1, measure = true) {
    // Tuval boyutunu değiştirmek bütün pikselleri siler. Geçişi çizmeden hemen önce yap.
    if (this.resizeNextFrame) {
      this.resizeNextFrame = false
      if (this.surface) this.resize(...this.surface)
    }
    this.t += dt
    this.propMs = 0
    // boyalı karakter, boss ve canlılar yalnız zengin kademede (kare sonunda önizlemeler için yeniden açılır)
    setPainted(this.tier === 2)
    this.frameDt = dt
    // gelgit saati de iki fizik adımı (1/120 sn) arasına çekilir: su yüzü her tazeleme hızında akıcı iner çıkar
    this.tideT = w.clock - (1 - alpha) / 120
    this.blend(w, alpha)
    const b = this.b
    const s = CITY[this.city]

    // kamera: saate bağlı (game/camera.ts), kare hızından bağımsız
    if (this.photo) {
      // fotoğraf kipi: kamera sınırlar içinde serbest; yumuşak yaklaşım (üstel, kare hızından bağımsız)
      const [px, py] = clampCam(w, this.photo.x, this.photo.y, this.viewW, this.viewH)
      this.photo.x = px
      this.photo.y = py
      const k = 1 - Math.pow(0.0005, dt)
      this.camX += (px - this.camX) * k
      this.camY += (py - this.camY) * k
    } else {
      this.cam.x = this.camX
      this.cam.y = this.camY
      this.cam.pads = this.pads
      // iki ekranda, eşle, Dar Kadraj'da, karanlıkta ve konuşurken kadraj olağan boyunda kalır
      const free = !this.split && !w.partner && this.zoom === 1 && !this.dark && !this.dialogUp
      this.withCamPlayer(w, () => {
        this.wide = widen(w, this.cam, dt, this.baseH, free, this.still)
        stepCamera(w, this.cam, dt, this.baseW * this.wide, this.baseH * this.wide, this.still)
      })
      this.viewW = Math.ceil(this.baseW * this.wide)
      this.viewH = Math.ceil(this.baseH * this.wide)
      this.camX = this.cam.x
      this.camY = this.cam.y
    }
    // sarsıntı üstel söner (doğrusal sönme kuyrukta birden kesiliyordu); düşük kortizol (25 Kasım 2026): olayların
    // sarsıntısı CAM.shakeGain kadar kısık
    this.shake = this.shake < 0.05 ? 0 : this.shake * Math.pow(CAM.shakeKeep, dt)
    if (this.quake) this.shake = Math.max(this.shake, 2.2)
    // küçük ekranda büyütme oranı yüksek: aynı sarsıntı ekranda daha büyük görünür, orana göre küçülür
    const small = Math.min(1, this.viewW / 420)
    // hareketi azalt tercihinde sarsıntı yok (dash itmesi gibi; ikinci tur)
    let [sx, sy] = shakeOffset(this.t, this.still ? 0 : this.shake, (this.quake ? 1 : CAM.shakeGain) * this.shakeScale * small)
    const [kx, ky] = kickShift(this.t - this.kick.t, this.kick.dx, this.kick.dy, this.still ? 0 : this.shakeScale * small)
    sx += kx
    sy += ky
    // kamera kesirli kayar: düşük çözünürlüklü katmanlar tam piksele çizilir, ekrana basılırken kesir kadar ötelenir
    const [cx, cy, offX, offY, hdX, hdY] = pixelSnap(this.camX + sx, this.camY + sy, this.scale)
    // tampon ekrana bu kesir kadar ötelenerek basılır: ekrana bağlı (güneş, huzme, bulut, kuş, yağmur) ve paralaks çizimler bu
    // payı geri ekler. İkinci tur: eskiden eklenmiyordu; kamera her dünya pikselinde güneş, bulut ve kuşlar bir ekran ölçeği
    // (4-5 cihaz pikseli) testere dişi çizip geri sıçrıyordu (kamera izi: katman adım hatası 3-4 px → ≤1 px)
    const fx = hdX - cx
    const fyOff = hdY - cy

    // arka tampon bk katı çözünürlükte; çizimler dünya pikseliyle konuşur
    this.fitBack()
    b.setTransform(this.bk, 0, 0, this.bk, 0, 0)
    this.ensureLayers()
    setHiCtx(this.bk > 1 ? b : null)
    // gökyüzü: yumuşak geçişli boyalı gök
    const backdrop = this.skyCanvas(s.sky)
    const painted = this.art?.ready && this.art.name !== 'sky'
    // Akıcı kademede resimsiz şehirde güneş, bulut ve paralaks katmanları ana tuvale ekran pikseline oturarak basılır
    // (`drawParallax`); İstanbul'un Boğaz şeridi uzak ile orta katman arasında tampona çizildiği için eski yolda kalır
    const hdSky = this.tier < 2 && !painted && this.city !== 'istanbul' && !!this.layers
    this.view(1, 0, 0, 1, 0, 0)
    this.ctx.globalAlpha = 1
    this.ctx.globalCompositeOperation = 'source-over'
    // Manzara ya da gök tuvali boş kalsa bile ekran her karede temizlenir: önceki kare asla üst üste binmez. Ana tuvale
    // basılan katmanlı yolda temizlik tamponda yapılır (gök tamponu opak basılır, tam ekran dolgu boşa gitmez)
    this.ctx.fillStyle = s.sky[1]
    if (!hdSky) this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
    if (painted) {
      this.ctx.imageSmoothingEnabled = true
      // manzara genişleyen kadrajda da yerinde durur
      this.ctx.setTransform(1, 0, 0, 1, 0, 0)
      this.drawBackdrop(w, backdrop, s.sky[0], hdX, hdY, dt)
      this.view(1, 0, 0, 1, 0, 0)
      b.clearRect(0, 0, this.viewW, this.viewH)
    } else {
      if (hdSky) {
        b.fillStyle = s.sky[1]
        b.fillRect(0, 0, this.viewW, this.viewH)
      }
      b.drawImage(backdrop, 0, 0, this.viewW, this.viewH)
    }
    // güneşli şehirlerde süzülen ışık huzmeleri
    if (!painted && s.sun) {
      const sunX = this.viewW * s.sun.x
      b.save()
      b.translate(fx, fyOff)
      for (let i = 0; i < 5; i++) {
        const a = -0.9 + i * 0.42 + Math.sin(this.t * 0.15 + i) * 0.05
        const len = this.viewH * 1.4
        b.fillStyle = `rgba(255,232,190,${0.035 + (i % 2) * 0.015})`
        b.beginPath()
        b.moveTo(sunX, 20)
        b.lineTo(sunX + Math.sin(a - 0.05) * len, 20 + Math.cos(a - 0.05) * len)
        b.lineTo(sunX + Math.sin(a + 0.05) * len, 20 + Math.cos(a + 0.05) * len)
        b.closePath()
        b.fill()
      }
      b.restore()
    }

    if (painted) this.clouds = null
    else if (!w0Indoor(w) && this.atmo) {
      this.clouds ??= new Clouds(this.city, s, this.atmo.mood)
      if (!hdSky) {
        b.save()
        b.translate(fx, fyOff)
        b.scale(this.wide, this.wide)
        this.clouds.draw(b, this.baseW, this.baseH, this.t, hdX)
        b.restore()
      }
    }

    const lh = w.rows * T
    // katmanların tabanı bölümün zemin çizgisine (satır 20) oturur, dikeyde parallax
    const camRef = camYRange(lh, this.viewW, this.viewH)[1]
    const layerY = (f: number) => GROUND_Y - camRef - (hdY - camRef) * f - LAYER_H + 22
    // uzak ve orta katman kadraja göre aşağı iner: kamera yakınlaşınca (25 Kasım 2026) 16:9 ekranda katmanın yalnız alt
    // ~120 pikseli görünüyor, Ilgaz'ın karlı tepesi ve Nemrut'un tümülüsü ekranın üstünde kalıyordu. Ekranın tepesine
    // katmanın LAYER_TOP satırı denk gelsin; uzun ekranda (4:3, dikey) kayma sıfıra iner. En çok 30 piksel; orta katman
    // bunun 0,6'sı kadar iner: tabanındaki göl ve dere (Bingöl'ün yüzen adaları) yakın katmanın arkasına gömülmesin
    const drop = Math.max(0, Math.min(30, LAYER_H - 22 - (GROUND_Y - camRef) - LAYER_TOP))
    if (!painted && s.sun && !hdSky) {
      const sunX = this.viewW * s.sun.x
      const sunY = layerY(0.05) + LAYER_H * 0.2 + s.sun.y * 60
      const r = Math.round(s.sun.r * 0.6)
      b.save()
      b.translate(fx, fyOff)
      disc(b, sunX, sunY, r + 7, s.sun.glow)
      disc(b, sunX, sunY, r + 3, s.sun.glow)
      disc(b, sunX, sunY, r, s.sun.color)
      if (this.city === 'bayburt') disc(b, sunX + 3, sunY - 2, r - 1, s.sky[0])
      b.restore()
    }

    // parallax katmanlar. Resimli şehirde çizilmezler (%44 saydam basılınca resmin üstünde hayalet ev ve ağaç lekesi bırakıyordu,
    // 13 Aralık 2026); manzara sonradan yüklendiyse tuvalleri bırak
    if (painted) {
      this.layers = null
      this.layerJobs = []
    }
    if (this.layers) {
      // katmanlar kesirli konuma, yumuşak örneklenerek çizilir: tam piksele yuvarlanınca kamera kesirli kayarken her
      // katman 4-5 ekran pikseli adımlarla ve farklı hızlarda zıplıyordu, zemin pürüzsüz aktığı için ekran sallanıyor
      // gibi görünüyordu (25 Kasım 2026). Tampon ekrana (hdX - cx) kadar ötelenerek basıldığından o pay eklenir.
      // İkinci tur (19 Aralık 2026): katman zemin gibi ekran pikseline oturur (`layerShift`); eskiden tampon pikseline
      // (1/bk dünya pikseli) yuvarlanıyordu, görseli olmayan şehirde Akıcı ve Otomatik-hafif kademede (bk = 1) bu 4-5 cihaz
      // pikseli düzensiz adım demekti. Ekran pikseli tampon ızgarasına düşmüyorsa küçük tamponda yumuşak örneklenir
      // Paralaks turu (19 Aralık 2026): Akıcı kademede (tier < 2) katmanlar, bulut ve güneş tampona değil ana tuvale, ekran
      // pikseline oturarak basılır (`drawParallax`): adım hatası ≤ 1 px, örnekleme payı sabit. Aşağıdaki yol zengin kademe
      // ve İstanbul için
      if (hdSky) this.drawParallax(w, s, hdX, hdY, camRef, drop, offX, offY)
      const sub = this.bk < this.scale
      // katman en çok 2 kat boyanır: 3 katlık tampona yumuşak büyür
      b.imageSmoothingEnabled = sub || this.bk > 2
      const sc = this.scale
      const bk = this.bk
      const drawLayer = (cv: HTMLCanvasElement, f: number, fy: number, dy: number) => {
        const yWorld = GROUND_Y - camRef - (hdY - camRef) * fy - LAYER_H + 22 + dy
        const y = sub ? Math.round(yWorld * sc) / sc + fyOff : Math.round((yWorld + fyOff) * bk) / bk
        const raw = sub ? layerShift(hdX, f, sc) : Math.round((-hdX * f + fx) * bk) / bk
        let x = raw - LAYER_W * Math.ceil(raw / LAYER_W)
        for (; x < this.viewW; x += LAYER_W) b.drawImage(cv, x, y, LAYER_W, LAYER_H)
        if (y + LAYER_H < this.viewH) {
          b.fillStyle = cv === this.layers!.near ? s.near : cv === this.layers!.mid ? s.mid : s.far
          b.fillRect(0, y + LAYER_H, this.viewW, this.viewH - y - LAYER_H)
        }
      }
      if (!hdSky) {
        drawLayer(this.layers.far, 0.12, 0.08, drop)
        // hava perspektifi: uzak katman gökyüzünün rengine yaslanır
        b.fillStyle = hexA(s.sky[2], 0.07)
        b.fillRect(0, 0, this.viewW, this.viewH)
        if (this.city === 'istanbul') {
          b.save()
          b.translate(fx, fyOff)
          b.scale(this.wide, this.wide)
          this.drawBosphorus(b, (layerY(0.13) + drop + LAYER_H - 70) / this.wide, hdX)
          b.restore()
        }
        drawLayer(this.layers.mid, 0.25, 0.18, Math.round(drop * 0.6))
        b.fillStyle = hexA(s.sky[2], 0.04)
        b.fillRect(0, 0, this.viewW, this.viewH)
      }
      if (!hdSky) drawLayer(this.layers.near, 0.45, 0.32, 0)
      b.imageSmoothingEnabled = false
    }

    // Resimli şehirde ve Akıcı kademenin ikinci geçişinde tampon buradan sonra saydam başlar: ne çizildiği yazılır, ekrana
    // yalnız dolu yer basılır
    const back = this.back
    back.reset(this.viewW, this.viewH)
    if (!painted && !hdSky) back.all()
    b.save()
    b.translate(fx, fyOff)
    // hava ekrana bağlıdır: genişleyen kadrajda yer değiştirmez
    if (this.wide > 1) back.all()
    b.scale(this.wide, this.wide)
    this.drawAmbient(b, dt, hdX, hdY, w)
    b.restore()

    // dünya, arka: süsler zeminin arkasında kalır
    this.backX = cx
    this.backY = cy
    this.lamps.length = 0
    b.save()
    b.translate(-cx, -cy)
    if (w.hasTide) this.drawTideBeds(b, w, cx)
    this.walls.draw(b, w, this.city, cx, this.viewW, this.still ? undefined : this.t - this.goalAt)
    for (const r of this.walls.runsOf(w, this.city)) back.add(r.a * T - cx, 0, (r.b + 1 - r.a) * T, this.viewH)
    if (w.level.indoor) {
      back.all()
      this.spa.draw(b, w, cx, this.viewW, this.popFont())
    } else if (this.city === 'istanbul') this.drawCistern(b, w, cx)
    this.drawDecor(b, w, cx, cy)
    b.restore()

    // gece-gündüz şehirlerinde düğme geceyi getirir: gök kararır, yıldızlar çıkar
    const night = SWITCH_SKIN[this.city] === 'daynight' && w.switchOn
    this.nightK += ((night ? 1 : 0) - this.nightK) * Math.min(1, dt * 5)
    // oyuncunun seçtiği vakit: gökte güneş ya da ay, yıldızlar; zemin ve su sonra tek örtüyle tonlanır
    const ease = Math.min(1, dt * 3)
    this.duskV += ((this.vakit === 'aksam' ? 1 : 0) - this.duskV) * ease
    this.nightV += ((this.vakit === 'gece' ? 1 : 0) - this.nightV) * ease
    if (this.duskV > 0.01 || this.nightV > 0.01) {
      back.all()
      // no sun disc or stars on an indoor wall
      b.save()
      this.walls.clipOutside(b, w, this.city, cx, cy, 1, this.viewW, this.viewH)
      b.scale(this.wide, this.wide)
      this.drawVakitSky(b)
      b.restore()
    }
    if (this.nightK > 0.01) {
      back.all()
      b.fillStyle = `rgba(16,20,56,${(0.55 * this.nightK).toFixed(3)})`
      b.fillRect(0, 0, this.viewW, this.viewH)
      b.fillStyle = `rgba(255,255,240,${(0.9 * this.nightK).toFixed(3)})`
      for (let i = 0; i < 40; i++) b.fillRect(((i * 97 + 13) % this.baseW) * this.wide, ((i * 53 + 7) % Math.round(this.baseH * 0.55)) * this.wide, 1, 1)
    }

    const c = this.ctx
    // arka tampon yumuşak büyütülür: piksel katmanlar boya gibi yumuşar, uzak plan hafifçe odak dışında kalır
    c.imageSmoothingEnabled = true
    c.imageSmoothingQuality = 'medium'
    back.each((x, y, vw, vh) =>
      c.drawImage(this.buf, x * this.bk, y * this.bk, vw * this.bk, vh * this.bk, x * this.scale - offX, y * this.scale - offY, vw * this.scale, vh * this.scale),
    )

    // zemin ve duvarlar: ekran çözünürlüğünde, elle çizilmiş
    const fresh = !this.terrain || this.world !== w
    const ground = this.ensureTerrain(w)
    if (fresh) ground.prime(hdX, hdY, this.W, this.H)
    ground.draw(c, hdX, hdY, this.W, this.H, this.still)
    if (this.ghostGround) this.drawFog(w, hdX, hdY)

    this.drawFront(w, dt, cx, cy, hdX, hdY, offX, offY)
    // vakit örtüsü: gök, zemin, su ve düşmanlar tonlanır; karakterler, boss ve toplananlar üstte kalır (okunur)
    if (this.duskV > 0.01 || this.nightV > 0.01) this.drawVakitTint()

    if (w.hasGear) this.drawGearsHD(w, hdX, hdY)
    this.drawRopesHD(w, hdX, hdY)
    if (w.hasDraw) this.drawDrawbridgesHD(w, hdX, hdY)
    if (w.hasLadder) this.drawLaddersHD(w, hdX, hdY, dt)
    if (w.hasVehicle) this.drawVehiclesHD(w, hdX, hdY)
    if (w.hasBamboo) this.drawBamboosHD(w, hdX, hdY)
    if (w.hasKite) this.drawKitesHD(w, hdX, hdY)
    if (w.hasFuni) this.drawFunicularsHD(w, hdX, hdY)
    if (w.hasSwing) this.drawSwingsHD(w, hdX, hdY)
    if (w.hasSeesaw) this.drawSeesawsHD(w, hdX, hdY)
    if (w.hasBeam) this.drawBeamsHD(w, hdX, hdY)
    if (w.hasGuard) this.drawGuardsHD(w, hdX, hdY)
    if (w.hasChime) this.drawChimesHD(w, hdX, hdY)
    if (w.hasBreath) this.drawBreathsHD(w, hdX, hdY)
    if (w.hasScale) this.drawScalesHD(w, hdX, hdY)
    if (w.duzenek) this.inWorld(w, hdX, hdY, (g, f) => drawDuzenek(g, w, f, this.city, !this.light))
    if (w.spor) this.inWorld(w, hdX, hdY, (g, f) => drawSpor(g, w, f, this.city))
    if (w.harika) this.inWorld(w, hdX, hdY, (g, f) => drawHarika(g, w, f, this.scale))
    if (w.marvel) this.inWorld(w, hdX, hdY, (g, f) => drawMarvel(g, w, f, this.scale))
    if (w.hasHaller) drawHaller(this.ctx, w, hdX, hdY, this.scale, this.viewW, this.viewH, this.still ? 0 : this.t, this.city)
    // Kapılar düşmanlardan ve oyunculardan önce çizilir. Geçiş anında da gövde seçilir.
    if (w.hasPortal) this.drawPortalsHD(w, hdX, hdY)
    if (w.arrival && !this.still && this.warpAt >= this.levelAt && this.t - this.warpAt < 0.42) {
      drawSquareArrival(this.ctx, (w.arrival.x + w.player.w / 2 - hdX) * this.scale, (w.arrival.y + w.player.h / 2 - hdY) * this.scale, this.scale, 1 - (this.t - this.warpAt) / 0.42, this.tier === 2)
    }
    this.drawThingsHD(w, hdX, hdY)
    this.drawCratesHD(w, hdX, hdY)
    this.drawBossHD(w, hdX, hdY)
    if (w.chaser) this.drawChaserHD(w, hdX, hdY, alpha)
    this.drawFx(hdX, hdY, true)
    if (w.hasFeather || w.level.glide) this.drawFlyAura(w, hdX, hdY)
    this.dashTrail.draw(c, this.t, hdX, hdY, this.scale, this.scarf?.color ?? LOOKS[this.character.id].scarf)
    if (w.partner) this.partnerTrail.draw(c, this.t, hdX, hdY, this.scale, this.partnerScarf?.color ?? baseSkin(this.partnerLook).scarf)
    this.sizeHint(w)
    if (w.level.power) {
      this.drawPower(w.player, w.level.power, hdX, hdY)
      if (w.partner) this.drawPower(w.partner, w.level.power, hdX, hdY)
    }
    for (const p of [w.player, w.partner]) if (p?.small && !p.dead) drawSmallLight(this.ctx, (p.x + p.w / 2 - hdX) * this.scale, (p.y + p.h / 2 - hdY) * this.scale, this.scale)
    this.drawHeld(w, hdX, hdY)
    this.drawHeroes(hdX, hdY)
    if (w.hasVehicle) this.drawRideFront(w, hdX, hdY)
    for (const say of this.bossTalk.splice(0)) say()
    this.drawDiscoHD(hdX, hdY, true)
    if (w.realmGates.length) this.drawRealmGatesHD(w, hdX, hdY)
    if (w.hasHaller) drawHallerOver(this.ctx, w, hdX, hdY, this.scale, this.viewW, this.viewH, this.still ? 0 : this.t)
    if (w.spor) this.inWorld(w, hdX, hdY, (g, f) => drawSporOver(g, w, f, this.city))
    if (w.harika) this.inWorld(w, hdX, hdY, (g, f) => drawHarikaOver(g, w, f))
    if (w.marvel) this.inWorld(w, hdX, hdY, (g, f) => drawMarvelOver(g, w, f))
    if (this.dashMeter) this.drawDashMeter(w, hdX, hdY)
    this.drawBreath(w, hdX, hdY)
    this.drawSwimHD(w, hdX, hdY)
    if (w.duzenek?.pools.length) this.inWorld(w, hdX, hdY, (g, f) => drawPoolFront(g, w, f))
    this.drawFx(hdX, hdY, false)
    // ışık, renk tonu, süzülenler ve vinyet: dünyanın üstünde, yazıların altında
    if (this.atmo) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0)
      if (this.tier === 2) this.atmo.overlay(this.ctx, this.canvas.width, this.canvas.height)
      // it does not snow indoors
      const shelter = CITY[this.city].weather === 'snow' && this.walls.runsOf(w, this.city).length ? (x: number, y: number) => this.walls.shelter(w, this.city, x, y) : undefined
      this.atmo.front(this.ctx, this.canvas.width, this.canvas.height, this.t, hdX, hdY, this.scale, this.wide, this.dpr, Math.max(this.nightK, this.nightV), this.tier === 2, shelter)
      this.view(1, 0, 0, 1, 0, 0)
    }
    // önüne bilerek bir şey çizilen yolcu ikinci kez basılmaz: suda, topun namlusunda, baloncukta, kancada, balonda, Gölge Evreni'nde
    const p = w.player
    const covered = this.seated(p) || p.swim || p.ride !== 0 || w.hasRealm || w.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h - 1) / T)) === SWIM
    if (this.clearHero && this.atmo && this.tier === 2 && !covered) {
      this.ctx.globalAlpha = HERO_CLEAR
      this.ctx.drawImage(this.clearHero.cv, this.clearHero.x, this.clearHero.y)
      this.ctx.globalAlpha = 1
    }
    this.clearHero = null
    if (this.dark) this.drawDarkness(w, hdX, hdY)
    // ekrana bağlı işaret: vinyet ve karanlık onu soldurmaz
    // Görünmez Dikenler ve Hayalet Zemin'de kuralın sakladığını göstermez
    if (!this.hiddenSpikes && !this.ghostGround && !this.photo) {
      const flips = w.stateGates.length ? edgeHints(w, hdX, hdY, this.viewW, this.viewH) : []
      const hints = flips.length ? flips : dropHints(w, hdY, this.viewH, this.cam.feet, this.cam.descent)
      if (hints.length) this.edgeRuns = hints
      this.edgeK = approach(this.edgeK, hints.length ? 1 : 0, dt, 0.0005)
      if (this.edgeK > 0.02) drawEdgeHints(this.ctx, this.edgeRuns, hdX, this.scale, this.H, this.edgeK)
    }
    if (w.spor) {
      const h = targetHint(w, hdX, hdY, this.viewW, this.viewH)
      if (h) this.targetAt = h
      this.targetK = approach(this.targetK, h ? 1 : 0, dt, 0.0005)
      if (this.targetAt && this.targetK > 0.02) drawTargetHint(this.ctx, this.targetAt, this.scale, this.targetK)
    }
    this.drawGlints(hdX, hdY)
    this.drawLabels(w, hdX, hdY)
    this.unblend()
    setPainted(true)
    // Menüler, ilk yükleme ve vuruş anındaki bilinçli yavaşlama performans örneği değildir.
    if (measure && this.graphics === 'auto' && !Renderer.forced && !this.light && this.t - this.levelAt >= 3 && this.pressure.add(dt, this.beat) && this.slow.hit(this.t)) {
      this.drops++
      // önce çözünürlük (fazla pikseli olan ekranda), sonra ışık, en son hafif çizim
      if (this.sharp && !this.blunt && bluntHelps(this.canvas.width * this.canvas.height * (this.split ? 2 : 1))) {
        this.blunt = true
        this.resizeNextFrame = true
      } else if (this.tier === 2) this.tier = 1
      else {
        this.light = true
        this.resizeNextFrame = true
      }
    }
  }

  /** ekran kartı olan cihaz: tuval ekranın kendi pikselinde başlar */
  private sharp = false
  /** cihaz ekranın tam çözünürlüğüne yetişemedi: tuval `BLUNT_BUDGET`e indi */
  private blunt = false

  /** ölçümün düşürdüğü kademe sayısı */
  private drops = 0

  /** Ekranın temposu. Düşük Güç Modu oyun sırasında açıldıysa 30 Hz önce yavaşlık sanılıp kalite düşmüştür: tempo mola ya da
   * şehir kartında anlaşılınca düşen kademeler geri verilir. */
  setBeat(beat: number) {
    if (beat > 1 / 45 && this.beat <= 1 / 45 && this.drops && this.graphics === 'auto') {
      // hafif kipte ölçüm yapılmaz: düşen kademe varken hafifse onu ölçüm düşürmüştür
      if (this.light) {
        this.light = false
        this.resizeNextFrame = true
      }
      if (this.blunt) {
        this.blunt = false
        this.resizeNextFrame = true
      }
      this.tier = Renderer.probed ?? this.tier
      this.drops = 0
      this.levelAt = this.t
    }
    this.beat = beat
  }

  /** 1 temel ışık, 2 tam çözünürlükte ışık ve çift çözünürlüklü dekor. */
  private tier: 1 | 2 = 1
  private levelAt = 0

  private probeTier() {
    // tanıtım görselleri (şehir kartı, README) yazılımla boyayan tarayıcıda çekilir: `?zengin` zengin kademeyi zorlar
    if (typeof location !== 'undefined' && /[?&]zengin\b/.test(location.search)) {
      this.tier = Renderer.probed = 2
      Renderer.forced = true
      return
    }
    // GPU'su olan her cihaz zengin kademeyle başlar; yalnız yazılımla boyayan tarayıcı (SwiftShader, llvmpipe) temel
    // kademede kalır. Eskiden tam ekran çizim + piksel okumasıyla ölçülüyordu: piksel okuma GPU'lu cihazda da birkaç ms
    // tutuyor, güçlü Mac'ler bile temel kademeye düşüp arka planı keskin piksel ve titreşimli görüyordu (25 Kasım 2026).
    // Gerçekten zorlanan cihaz süre ölçümüne göre kademeyi düşürür.
    let soft = true
    try {
      const gl = document.createElement('canvas').getContext('webgl')
      const info = gl?.getExtension('WEBGL_debug_renderer_info')
      const name = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : ''
      soft = !gl || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      soft = true
    }
    Renderer.probed = soft ? 1 : 2
    this.tier = Renderer.probed
  }

  /** sayfa başına bir kez ölçülen kademe (null: henüz ölçülmedi) */
  private static probed: 1 | 2 | null = null
  /** `?zengin` ile zorlandı: kare aralığına bakılıp inilmez */
  private static forced = false

  private drawBosphorus(b: Ctx, y: number, cx: number) {
    const s = CITY.istanbul
    rect(b, 0, y, this.baseW, this.baseH, s.water[1])
    for (let i = 0; i < 40; i++) {
      const wx = ((i * 53 - cx * 0.2 + Math.sin(this.t * 0.8 + i) * 6) % this.baseW + this.baseW) % this.baseW
      rect(b, wx, y + 4 + ((i * 7) % 40), 6 + (i % 4) * 3, 1, 'rgba(255,200,150,0.35)')
    }
    // İki katlı vapur ve geride açılan dümen suyu. Kıyıyla aynı paralaks hızında kayar.
    const t = this.still ? 0 : this.t
    const period = this.baseW + 170
    const fx = ((t * 9 - cx * 0.2 + 140) % period + period) % period - 70
    if (fx < -38 || fx > this.baseW + 50) return
    b.save()
    b.translate(fx, y + 14 + Math.sin(t * 1.7) * .62)
    b.fillStyle = 'rgba(255,237,188,.48)'
    b.beginPath()
    b.moveTo(29, 6)
    b.quadraticCurveTo(1, 8, -40, 6 + Math.sin(t * 2))
    b.lineTo(3, 4.5)
    b.fill()
    for (let i = 0; i < 4; i++) b.fillRect(3 - (i * 8 + t * 6) % 32, 7 + (i % 3) * 1.3, 7 - i, .65)
    b.fillStyle = '#f4efe6'
    b.beginPath()
    b.moveTo(-1, 0)
    b.quadraticCurveTo(15, 1, 36, -1)
    b.lineTo(31, 5)
    b.lineTo(2, 5)
    b.fill()
    b.fillRect(5, -4.8, 22, 5)
    b.fillRect(19, -7, 6, 3)
    b.fillStyle = '#2a2236'
    b.fillRect(2, 4.5, 29, 1.8)
    b.fillRect(3.8, -5.3, 24, .8)
    b.fillRect(12, -11, 3, 6)
    b.fillStyle = '#ed8c4c'
    b.fillRect(12, -10, 3, 2.5)
    b.fillStyle = '#415575'
    for (let i = 0; i < 5; i++) b.fillRect(7 + i * 4, -3.5, 2.4, 2.6)
    for (let i = 0; i < 8; i++) b.fillRect(3 + i * 3.8, 1.5, 1.7, 1.3)
    b.restore()
  }

  /** Uçlar gövdeden sonra döner. Orta kanat yayı süzülürken bile korunur. */
  private bird(b: Ctx, x: number, y: number, span: number, phase: number, color: string) {
    this.back.add(x - span - 1, y - span - 1, span * 2 + 2, span * 2 + 2)
    const tip = span * (.41 * Math.sin(phase - .55) - .13)
    const elbow = span * (.26 * Math.sin(phase) - .36)
    b.fillStyle = color
    b.beginPath()
    b.moveTo(x - span, y + tip)
    b.quadraticCurveTo(x - span * .5, y + elbow - .9, x, y - .45)
    b.quadraticCurveTo(x + span * .5, y + elbow - .9, x + span, y + tip)
    b.quadraticCurveTo(x + span * .45, y + elbow + .3, x, y + span * .23)
    b.quadraticCurveTo(x - span * .45, y + elbow + .3, x - span, y + tip)
    b.fill()
  }

  private drawAmbient(b: Ctx, dt: number, cx: number, cy: number, w: World) {
    const s = CITY[this.city]
    const W = this.baseW
    const Hh = this.baseH
    const wind = w.windNow
    const t = this.still ? 0 : this.t
    if (this.city === 'mardin') {
      // Sürü kenardan kaybolmadan diğer uca geçmez.
      const ox = ((W * .62 + 64 - cx * .05) % (W + 128) + W + 128) % (W + 128) - 64
      for (let i = 0; i < 9; i++) {
        const a = t * .6 + i * .7
        this.bird(b, ox + Math.cos(a) * (40 + i % 3 * 8), 46 + Math.sin(a) * 14 + i % 2 * 4, 3 + Math.sin(a) * .6, t * 10 + i, '#4a3a4a')
      }
    }
    if (this.city === 'corum') {
      const a = t * .25 + cx * .00055
      this.bird(b, W * .42 + Math.cos(a) * 90, 40 + Math.sin(a * 2) * 10, 9, .3 + Math.sin(t * 2) * .32, '#3a2a24')
    }
    const ownAir = drawCityAir(b, this.city, { W, H: Hh, cx, t, box: (x, y, bw, bh) => this.back.add(x, y, bw, bh) })
    if (s.weather === 'gulls') {
      if (ownAir) return
      for (let i = 0; i < 5; i++) {
        const gx = ((i * 137 + t * (12 + i * 3) - cx * .3) % (W + 40) + W + 40) % (W + 40) - 20
        const gy = 30 + ((i * 41) % 60) + Math.sin(t * 1.5 + i) * 4
        this.bird(b, gx, gy, 3.6 + i % 3 * .62, t * 5.5 + i * 2.1, '#fff6e0')
      }
      return
    }
    // kar, yaprak, taç yaprağı ve toz artık atmosferde (ekran çözünürlüğünde, üç derinlikte) süzülür
    if (s.weather !== 'rain' && s.weather !== 'storm') return
    this.back.all()
    for (const a of this.ambient) {
      a.phase += dt
      const rain = s.weather === 'rain'
      a.vx = rain ? -30 : -90 - a.size * 40 + wind * 0.2
      a.vy = rain ? 180 + a.size * 40 : 30 + a.size * 10
      a.x += a.vx * dt
      a.y += a.vy * dt
      const px = (((a.x - cx * 0.6) % W) + W) % W
      const py = (((a.y - cy * 0.6) % Hh) + Hh) % Hh
      if (rain) rect(b, px, py, 1, 4 + a.size * 2, 'rgba(190,215,235,0.55)')
      else rect(b, px, py, a.size, a.size, 'rgba(255,255,255,0.8)')
    }
    if (s.weather === 'storm') {
      // ikinci, daha yoğun kar katmanı
      for (let i = 0; i < 90; i++) {
        const px = ((((i * 97 - this.t * (160 + (i % 5) * 30)) % W) + W) % W)
        const py = (((i * 61 + this.t * (40 + (i % 3) * 12)) % Hh) + Hh) % Hh
        rect(b, px, py, i % 7 === 0 ? 2 : 1, 1, 'rgba(235,240,255,0.7)')
      }
    }
  }

  private drawWind(b: Ctx, w: World) {
    const strength = Math.abs(w.windNow) / 210
    b.strokeStyle = `rgba(236,240,255,${0.16 + strength * 0.22})`
    b.lineCap = 'round'
    b.lineWidth = 0.9
    b.beginPath()
    for (let i = 0; i < 14; i++) {
      const len = 10 + (i % 4) * 8
      const x = ((((i * 131 - this.t * (220 + i * 10)) % (this.baseW + 60)) + this.baseW + 60) % (this.baseW + 60)) - 30
      const y = (i * 53) % this.baseH
      const reach = len * (0.4 + strength)
      b.moveTo(x, y)
      b.quadraticCurveTo(x + reach * 0.5, y - 1.4, x + reach, y)
    }
    b.stroke()
  }

  /**
   * Sokak süsü imgesi: çizim ölçü tuvalinde bir kez denenip kutusu bulunur, sonra `propPicture` aynı çizimi hacimli ve dış hatlı
   * boyar. Çizim saate bağlıysa (iki ayrı anda farklı çıkıyorsa) saniyede 12 kez yenilenir; ölçü tuvaline sığmayan süs doğrudan çizilir.
   * Karede en çok `PROP_MS` harcanır: sırası gelmeyen yeni süs o kare doğrudan çizilir, canlı süs eski resmiyle kalır.
   */
  private prop(b: Ctx, key: object, x: number, bot: number, draw: (c: Ctx) => void) {
    let e = this.props.get(key)
    if (this.propMs < PROP_MS && (!e || (e.live && this.t - e.at > 1 / 12))) {
      const t0 = performance.now()
      // piksel geri okuma pahalıdır: süsün kutusu ilk bir saniyede ve sonra saniyede bir ölçülür, arada bilinen kutuyla boyanır
      const known = e && e.cv && e.shots > 12 && e.shots % 12 ? { x0: e.dx + PROP_OX, y0: e.dy + PROP_OY, w: e.w, h: e.h, hash: 0 } : null
      const r0 = known ?? this.propShot(x, bot, draw)
      if (!e) {
        // saate bağlı mı: 0,37 sn sonrası farklı çıkıyorsa canlı
        const t = this.t
        this.t = t + 0.37
        const r1 = this.propShot(x, bot, draw)
        this.t = t
        e = { live: !!r0 && r1?.hash !== r0.hash, at: 0, shots: 0, cv: r0 && document.createElement('canvas'), dx: 0, dy: 0, w: 0, h: 0 }
        this.props.set(key, e)
      }
      if (r0 && e.cv) {
        // kutu yalnız büyür: salınan bayrak, ölçülmeyen karede kenarından kesilmez
        const x0 = e.shots ? Math.min(e.dx + PROP_OX, r0.x0) : r0.x0
        const y0 = e.shots ? Math.min(e.dy + PROP_OY, r0.y0) : r0.y0
        const x1 = Math.max(r0.x0 + r0.w, e.shots ? e.dx + PROP_OX + e.w : 0)
        const y1 = Math.max(r0.y0 + r0.h, e.shots ? e.dy + PROP_OY + e.h : 0)
        Object.assign(e, { dx: x0 - PROP_OX, dy: y0 - PROP_OY, w: x1 - x0, h: y1 - y0, shots: e.shots + 1 })
        e.at = this.t
        propPicture(draw, x + e.dx, bot + e.dy, e.w, e.h, this.bk + 1, e.cv)
      }
      this.propMs += performance.now() - t0
    }
    if (!e?.cv) {
      this.back.all()
      return draw(b)
    }
    const smooth = b.imageSmoothingEnabled
    b.imageSmoothingEnabled = true
    b.drawImage(e.cv, x + e.dx, bot + e.dy, e.w, e.h)
    b.imageSmoothingEnabled = smooth
    this.back.add(x + e.dx - this.backX, bot + e.dy - this.backY, e.w, e.h)
  }

  /** Süsü ölçü tuvaline çizer; dolu alanın kutusunu ve özetini verir (kenara taşıyorsa null: imgeye sığmıyor) */
  private propShot(x: number, bot: number, draw: (c: Ctx) => void) {
    if (!this.propCtx) {
      const cv = document.createElement('canvas')
      cv.width = PROP_W
      cv.height = PROP_H
      this.propCtx = cv.getContext('2d', { willReadFrequently: true })!
    }
    const c = this.propCtx
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, PROP_W, PROP_H)
    c.setTransform(1, 0, 0, 1, PROP_OX - x, PROP_OY - bot)
    draw(c)
    const d = new Uint32Array(c.getImageData(0, 0, PROP_W, PROP_H).data.buffer)
    let x0 = PROP_W
    let y0 = PROP_H
    let x1 = -1
    let y1 = -1
    let hash = 2166136261
    for (let y = 0, i = 0; y < PROP_H; y++)
      for (let xx = 0; xx < PROP_W; xx++, i++) {
        const v = d[i]
        if (!v) continue
        hash = Math.imul(hash ^ v ^ i, 16777619)
        if (xx < x0) x0 = xx
        if (xx > x1) x1 = xx
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    if (x1 < 0) return { x0: 0, y0: 0, w: 1, h: 1, hash }
    if (x0 === 0 || y0 === 0 || x1 === PROP_W - 1 || y1 === PROP_H - 1) return null
    return { x0: x0 - 1, y0: y0 - 1, w: x1 - x0 + 3, h: y1 - y0 + 3, hash }
  }

  private streetArt = new Map<'simit' | 'kayisi', HTMLCanvasElement>()

  private streetProp(b: Ctx, id: 'simit' | 'kayisi', x: number, bot: number) {
    let cv = this.streetArt.get(id)
    if (!cv) {
      cv = document.createElement('canvas')
      cv.width = cv.height = 42 * 3
      const brush = cv.getContext('2d')!
      brush.scale(3, 3)
      if (id === 'simit') drawSimitCart(brush, 12, 38)
      else {
        brush.translate(20, 38)
        drawTree(brush, undefined, APRICOT)
      }
      this.streetArt.set(id, cv)
    }
    const smooth = b.imageSmoothingEnabled
    b.imageSmoothingEnabled = true
    b.drawImage(cv, x - 12, bot - 38, 42, 42)
    this.back.add(x - 12 - this.backX, bot - 38 - this.backY, 42, 42)
    b.imageSmoothingEnabled = smooth
  }

  /** indoor back walls of single road parts (interiors.ts) */
  private walls = new IndoorWalls()
  /** last hockey goal (renderer clock): the stands of Montreal's ice hall rise */
  private goalAt = -Infinity

  /** cached vector street scenery (streetScenes.ts), one canvas per picture; empty after a GPU reset (`recover`) */
  private sceneArt = new Map<object, HTMLCanvasElement>()
  /** left and right edge of each picture's feet, px from its middle: `sceneShift` keeps them on the ground */
  private sceneFeet = new Map<object, readonly [number, number]>()
  /** where each picture stands, per world and decor tile: measured once, so a cracked stone breaking beside it never moves the building */
  private sceneSpots = new WeakMap<World, Map<number, number | null>>()

  private sceneAt(w: World, ch: string, tx: number) {
    const square = !!w.arrival && tx * T >= w.arrival.x - 8 * T
    let part = 0
    for (const p of w.level.parts ?? []) if (tx >= p) part++
    // Malatya'nın meyveli kayısısı aşağıda kendi çizimiyle kalır
    return scenePaint(this.city, ch, part, square) ?? (ch === 't' && this.city === 'malatya' ? undefined : townPaint(this.city, ch, part))
  }

  /** the city's own stall, lamp, tree or landmark for this road part; false: the older drawing is used */
  private sceneProp(b: Ctx, w: World, ch: string, tx: number, x: number, bot: number) {
    const paint = this.sceneAt(w, ch, tx)
    if (!paint) return false
    const cv = this.sceneShot(paint)
    const smooth = b.imageSmoothingEnabled
    b.imageSmoothingEnabled = true
    let spots = this.sceneSpots.get(w)
    if (!spots) this.sceneSpots.set(w, (spots = new Map()))
    const ty = Math.round(bot / T) - 1
    const spot = ty * w.cols + tx
    let shift = spots.get(spot)
    if (shift === undefined) spots.set(spot, (shift = this.sceneShift(w, paint, tx, ty)))
    if (shift === null) return true
    const left = x + T / 2 - SCENE_W / 2 + shift
    b.drawImage(cv, left, bot - SCENE_UP, SCENE_W, SCENE_UP + SCENE_DOWN)
    this.back.add(left - this.backX, bot - SCENE_UP - this.backY, SCENE_W, SCENE_UP + SCENE_DOWN)
    b.imageSmoothingEnabled = smooth
    return true
  }

  /**
   * Wide pictures slide inwards when their feet would hang over an edge or run into a wall (Los Angeles observatory, played by hand).
   * null: the ground is far narrower than the picture, it would float on both sides (Napoli's three-tile rock), so nothing is drawn.
   */
  private sceneShift(w: World, paint: NonNullable<ReturnType<typeof scenePaint>>, tx: number, ty: number): number | null {
    const [l, r] = this.sceneFeet.get(paint) ?? [0, 0]
    const stands = (c: number) => w.isSolid(c, ty + 1) && !w.isSolid(c, ty)
    const reach = Math.ceil((r - l) / T) + 1
    let a = tx
    let z = tx
    while (tx - a < reach && stands(a - 1)) a--
    while (z - tx < reach && stands(z + 1)) z++
    // how far the picture may move left and right with its feet on the ground
    const mid = tx * T + T / 2
    const lo = a * T - (mid + l)
    const hi = (z + 1) * T - (mid + r)
    if (lo > hi) return lo - hi > FEET_LOOSE ? null : (lo + hi) / 2
    return Math.min(hi, Math.max(lo, 0))
  }

  private sceneShot(paint: NonNullable<ReturnType<typeof scenePaint>>) {
    let cv = this.sceneArt.get(paint)
    if (!cv) {
      cv = document.createElement('canvas')
      cv.width = SCENE_W * 3
      cv.height = (SCENE_UP + SCENE_DOWN) * 3
      const brush = cv.getContext('2d')!
      brush.scale(3, 3)
      brush.translate(SCENE_W / 2, SCENE_UP)
      brush.lineCap = 'round'
      brush.lineJoin = 'round'
      paint(brush)
      this.sceneArt.set(paint, cv)
      this.sceneFeet.set(paint, feetOf(cv))
    }
    return cv
  }

  private drawDecor(b: Ctx, w: World, cx: number, cy: number) {
    const s = CITY[this.city]
    for (const d of w.decor) {
      const x = d.tx * T
      const y = d.ty * T
      if (x < cx - 48 || x > cx + this.viewW + 48 || y < cy - 48 || y > cy + this.viewH + 48) continue
      // otelin içinde sokak feneri ve ağaç olmaz (duvarda lamba var)
      if (w.level.indoor && (d.ch === 'l' || d.ch === 't') && this.spa.inside(w, d.tx)) continue
      if (this.city === 'istanbul' && 'ltqz'.includes(d.ch) && this.inCistern(w, d.tx)) continue
      const bot = y + T
      if (d.ch === 'l') {
        this.lamps.push(x + 8 - cx, bot - 35 - cy)
        disc(b, x + 8, bot - 35, 13, 'rgba(255,210,120,0.09)')
        disc(b, x + 8, bot - 35, 8, 'rgba(255,210,120,0.12)')
        this.back.add(x - 6 - cx, bot - 49 - cy, 28, 28)
      }
      if (this.sceneProp(b, w, d.ch, d.tx, x, bot)) continue
      if (d.ch === 's' && this.city === 'istanbul') {
        this.streetProp(b, 'simit', x, bot)
        continue
      }
      if (d.ch === 't' && this.city === 'malatya') {
        this.streetProp(b, 'kayisi', x, bot)
        continue
      }
      const paint = (b: Ctx) => {
      switch (d.ch) {
        case 'k': {
          this.friends.push({ x: x + 8, bot })
          const pl = w.player
          const near = Math.abs(pl.x + pl.w / 2 - (x + 8)) < 22 && Math.abs(pl.y + pl.h - bot) < 6
          if (near && pl.grounded && Math.abs(pl.vx) < 5 && !pl.dead && this.chance(0.05))
            this.particles.push({ x: x + 6 + Math.random() * 6, y: bot - 12, vx: (Math.random() - 0.5) * 10, vy: -28, life: 1, max: 1, color: '#ff6a8a', size: 2, grav: -10 })
          break
        }
        case 'z':
          this.drawLandmarkProp(b, x, bot)
          break
        case 'q':
          this.drawCityProp(b, x, bot)
          break
        case 'w': {
          rect(b, x + 4, bot - 12, 8, 10, s.tileDark)
          disc(b, x + 8, bot - 12, 4, s.tileDark, true)
          rect(b, x + 5, bot - 11, 6, 8, '#3a2a3a')
          rect(b, x + 7, bot - 14, 2, 11, s.tileDark)
          break
        }
        case 'a': {
          rect(b, x - 6, bot - 22, 28, 22, s.tileDark)
          rect(b, x - 4, bot - 20, 24, 20, s.tile)
          rect(b, x + 1, bot - 12, 14, 12, '#3a2a28')
          disc(b, x + 8, bot - 12, 7, '#3a2a28', true)
          rect(b, x - 4, bot - 21, 24, 2, s.tileLight)
          break
        }
        case 'o': {
          rect(b, x + 1, bot - 10, 14, 10, '#8a5a35')
          rect(b, x + 1, bot - 10, 14, 1, '#b07a48')
          rect(b, x + 1, bot - 5, 14, 1, '#6b4428')
          for (let i = 0; i < 6; i++) disc(b, x + 3 + i * 2, bot - 11, 1, i % 2 ? '#f39a2e' : '#ffb84a')
          break
        }
        case 's':
          this.drawStall(b, x, bot)
          break
        case 'm': {
          // kayısı serme: damda/yerde kurutulan kayısılar
          rect(b, x, bot - 2, T, 2, '#c9a46a')
          for (let i = 0; i < 7; i++) {
            rect(b, x + 1 + i * 2, bot - 3 - (i % 2), 2, 2, i % 3 ? '#e8832a' : '#f4a640')
          }
          break
        }
        case 'b': {
          // direkte Türk bayrağı
          rect(b, x + 3, bot - 34, 1, 34, '#d8d8d8')
          const wave = Math.round(Math.sin(this.t * 4) * 1)
          rect(b, x + 4, bot - 34 + wave * 0, 16, 10, '#e30a17')
          rect(b, x + 20, bot - 33 + wave, 1, 9, '#e30a17')
          disc(b, x + 9, bot - 29, 3, '#ffffff')
          disc(b, x + 10, bot - 29, 2, '#e30a17')
          rect(b, x + 13, bot - 30, 1, 3, '#ffffff')
          rect(b, x + 12, bot - 29, 3, 1, '#ffffff')
          break
        }
        default:
          break
      }
      }
      // dost hayvan çizim listesine eklenir (yan etki): imgeye alınmaz
      if (d.ch === 'k') paint(b)
      else this.prop(b, d, x, bot, paint)
    }
    // tabelalar
    // şehir insanları
    w.npcs.forEach((n, i) => {
      const look = w.level.npcs[i]?.look ?? 'amca'
      // oyuncuya döner; hafifçe nefes alır
      const br = 2 + 4 * (0.5 + 0.5 * Math.sin(this.t * 2.2 + i * 1.7))
      const pose: Pose = { ...POSES.idle, legs: [[POSES.idle.legs[0][0], POSES.idle.legs[0][1] + br - 2], [POSES.idle.legs[1][0], POSES.idle.legs[1][1] + br - 2]], blink: (this.t + i * 1.3) % 3.8 < 0.12 }
      // oyuncu yanından geçince bize doğru dönerek öbür yana açılır; dururken hafif üç çeyrek durur
      let flip = w.player.x < n.x
      let turn = this.npcTurn.get(i)
      if (!turn) this.npcTurn.set(i, (turn = { flip, at: -9 }))
      else if (turn.flip !== flip) {
        turn.flip = flip
        turn.at = this.still ? -9 : this.t
      }
      const u = (this.t - turn.at) / NPC_TURN
      const turning = u >= 0 && u < 1
      const yaw = turning ? NPC_YAW + (1 - NPC_YAW) * smooth01(1 - Math.abs(2 * u - 1)) : NPC_YAW
      if (turning && u < 0.5) flip = !flip
      this.heroes.push({ look, pose, x: n.x + T / 2, y: n.y + T, flip, alpha: 1, ghost: false, moving: false, sx: 1, sy: 1, size: NPC_SIZE, cache: i, yaw })
    })
  }

  /** Şehrin tezgâhı: simit arabası, mırra, kayısı, leblebi kazanı, Sivas halısı, saman ve kopuz */
  private drawStall(b: Ctx, x: number, bot: number) {
    switch (this.city) {
      case 'edirne': {
        // tava ciğeri tezgâhı: kazan, ipe dizili kuru biberler
        rect(b, x - 4, bot - 9, 26, 9, '#6a4a32')
        rect(b, x - 6, bot - 12, 30, 3, '#d8ccb4')
        rect(b, x, bot - 18, 12, 6, '#3a3440')
        rect(b, x, bot - 18, 12, 1, '#6a6474')
        for (let i = 0; i < 4; i++) rect(b, x + 2 + i * 2, bot - 20, 2, 2, '#8a4a24')
        rect(b, x - 6, bot - 26, 32, 1, '#6a4a32')
        for (let i = 0; i < 7; i++) rect(b, x - 4 + i * 4, bot - 25, 2, 4, i % 2 ? '#c8302a' : '#a8201c')
        rect(b, x - 6, bot - 26, 1, 14, '#6a4a32')
        rect(b, x + 25, bot - 26, 1, 14, '#6a4a32')
        break
      }
      case 'bursa': {
        // İskender tezgâhı: dikey döner, bakır tabak
        rect(b, x - 4, bot - 9, 26, 9, '#5e4634')
        rect(b, x - 6, bot - 12, 30, 3, '#c8743a')
        rect(b, x + 3, bot - 26, 2, 14, '#8a8e98')
        for (let i = 0; i < 5; i++) rect(b, x + 1 - (i < 2 ? i : 4 - i), bot - 24 + i * 2, 6 + (i < 2 ? i : 4 - i) * 2, 2, i % 2 ? '#8a4a24' : '#a8602e')
        disc(b, x + 16, bot - 13, 4, '#e8a85a', true)
        rect(b, x + 12, bot - 13, 9, 1, '#f6ecd8')
        rect(b, x - 6, bot - 28, 32, 2, '#3a7a5a')
        rect(b, x - 6, bot - 26, 1, 14, '#5e4634')
        rect(b, x + 25, bot - 26, 1, 14, '#5e4634')
        break
      }
      case 'antalya': {
        // portakal tezgâhı: piramit dizili portakallar, sıkma makinesi
        rect(b, x - 4, bot - 8, 26, 8, '#7a5234')
        rect(b, x - 6, bot - 11, 30, 3, '#f6ecd8')
        for (const [dx, dy] of [[0, 0], [5, 0], [10, 0], [2, -4], [7, -4], [5, -8]] as const) disc(b, x + dx + 2, bot - 14 + dy, 2, '#f08a2a')
        rect(b, x + 17, bot - 20, 5, 9, '#c8ccd4')
        disc(b, x + 19, bot - 21, 2, '#f08a2a')
        rect(b, x - 6, bot - 27, 32, 2, '#f08a2a')
        rect(b, x - 6, bot - 25, 1, 14, '#7a5234')
        rect(b, x + 25, bot - 25, 1, 14, '#7a5234')
        break
      }
      case 'sanliurfa': {
        // çiğ köfte sinisi ve mırra cezvesi
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 6, bot - 10, 30, 2, '#c8743a')
        for (let i = 0; i < 6; i++) rect(b, x - 3 + i * 4, bot - 12, 3, 2, '#8a3a24')
        rect(b, x + 20, bot - 17, 4, 7, '#b8862a')
        rect(b, x + 24, bot - 15, 3, 1, '#b8862a')
        rect(b, x - 6, bot - 26, 32, 2, '#c8302a')
        for (let i = 0; i < 8; i++) rect(b, x - 5 + i * 4, bot - 24, 2, 2, '#f2c14e')
        rect(b, x - 6, bot - 24, 1, 14, '#6a4a32')
        rect(b, x + 25, bot - 24, 1, 14, '#6a4a32')
        break
      }
      case 'rize': {
        // çay ocağı: tezgâhta ince belli bardaklar, köşede pirinç semaver, yeşil beyaz tente
        rect(b, x - 4, bot - 9, 26, 9, '#6a4a32')
        rect(b, x - 4, bot - 9, 26, 1, '#8e6a4a')
        rect(b, x - 6, bot - 11, 30, 2, '#f4ead8')
        for (let i = 0; i < 4; i++) {
          rect(b, x - 3 + i * 4, bot - 15, 3, 4, '#c0301e')
          rect(b, x - 3 + i * 4, bot - 15, 3, 1, '#f4f8fa')
          rect(b, x - 2 + i * 4, bot - 13, 1, 1, '#8a1e12')
          rect(b, x - 4 + i * 4, bot - 11, 5, 1, '#d8dce4')
        }
        rect(b, x + 15, bot - 21, 7, 10, '#c8683a')
        rect(b, x + 15, bot - 21, 2, 10, '#e08a5a')
        rect(b, x + 15, bot - 17, 7, 1, '#e8b84a')
        rect(b, x + 14, bot - 12, 9, 1, '#d8a83a')
        rect(b, x + 22, bot - 16, 2, 1, '#d8a83a')
        rect(b, x + 16, bot - 24, 5, 3, '#f8f6f0')
        rect(b, x + 17, bot - 23, 1, 1, '#3a8ac8')
        rect(b, x + 18, bot - 28 - Math.round(Math.sin(this.t * 3)), 1, 3, 'rgba(255,255,255,0.5)')
        rect(b, x - 6, bot - 30, 1, 19, '#5a3c26')
        rect(b, x + 25, bot - 30, 1, 19, '#5a3c26')
        for (let i = 0; i < 8; i++) {
          const col = i % 2 ? '#f4ead8' : '#4a8a4a'
          rect(b, x - 7 + i * 4, bot - 32, 4, 3, col)
          rect(b, x - 6 + i * 4, bot - 29, 2, 1, col)
        }
        break
      }
      case 'artvin': {
        // bal tezgâhı: kavanoz kavanoz bal, süzme petek, üstünde gezinen arı
        rect(b, x - 4, bot - 9, 26, 9, '#6e5038')
        rect(b, x - 4, bot - 9, 26, 1, '#94704e')
        rect(b, x - 6, bot - 11, 30, 2, '#8a6a4a')
        for (let i = 0; i < 4; i++) {
          rect(b, x - 3 + i * 5, bot - 17, 4, 6, '#e8a826')
          rect(b, x - 3 + i * 5, bot - 17, 1, 6, '#f6d06a')
          rect(b, x - 3 + i * 5, bot - 18, 4, 1, i % 2 ? '#c8302a' : '#f4ead8')
        }
        rect(b, x + 17, bot - 16, 7, 5, '#f2b232')
        for (let i = 0; i < 3; i++) rect(b, x + 18 + i * 2, bot - 15 + (i % 2), 1, 1, '#b8761a')
        rect(b, x + 19, bot - 11, 1, 2, '#f2b232')
        const bx = x + 8 + Math.round(Math.sin(this.t * 2.4) * 6)
        const by = bot - 22 + Math.round(Math.sin(this.t * 5) * 1.5)
        rect(b, bx, by, 2, 1, '#f2c14e')
        rect(b, bx + 1, by, 1, 1, '#2a2420')
        rect(b, bx, by - 1, 1, 1, 'rgba(255,255,255,0.7)')
        rect(b, x - 6, bot - 28, 1, 17, '#5a3c26')
        rect(b, x + 25, bot - 28, 1, 17, '#5a3c26')
        rect(b, x - 7, bot - 30, 34, 2, '#6a8a3a')
        rect(b, x - 7, bot - 28, 34, 1, '#4e6a2a')
        break
      }
      case 'kars': {
        // peynir tezgâhı: üst üste gravyer tekerlekleri, biri kesik, delikleri görünür
        rect(b, x - 4, bot - 8, 26, 8, '#6a4c34')
        rect(b, x - 6, bot - 10, 30, 2, '#e6edf6')
        for (const [dx, dy] of [[-3, 0], [6, 0], [1, -5]] as const) {
          rect(b, x + dx, bot - 15 + dy, 9, 5, '#e8c45a')
          rect(b, x + dx, bot - 15 + dy, 9, 1, '#f6dc8a')
          rect(b, x + dx, bot - 11 + dy, 9, 1, '#b88a2a')
        }
        rect(b, x + 16, bot - 15, 7, 5, '#f6d468')
        for (const [dx, dy] of [[17, -14], [20, -12], [18, -11]] as const) rect(b, x + dx, bot + dy, 1, 1, '#c09030')
        rect(b, x + 16, bot - 15, 1, 5, '#c88a2a')
        rect(b, x - 6, bot - 28, 1, 18, '#5a3c26')
        rect(b, x + 25, bot - 28, 1, 18, '#5a3c26')
        rect(b, x - 7, bot - 30, 34, 2, '#c8302a')
        rect(b, x - 7, bot - 31, 34, 1, '#f6f9fd')
        for (let i = 0; i < 8; i++) rect(b, x - 6 + i * 4, bot - 28, 2, 1, '#c8302a')
        break
      }
      case 'bitlis': {
        // büryan kuyusu: taş ağızlı ocak çukuru, kapağından tüten duman; yanında pide tablası
        rect(b, x - 4, bot - 6, 16, 6, '#8a7462')
        rect(b, x - 5, bot - 8, 18, 2, '#a89078')
        for (let i = 0; i < 4; i++) rect(b, x - 3 + i * 4, bot - 5, 1, 4, '#5c4a3e')
        rect(b, x - 1, bot - 10, 10, 2, '#4e3a34')
        rect(b, x + 3, bot - 12, 2, 2, '#4e3a34')
        for (let k = 0; k < 3; k++) {
          const ph = (((this.t * 0.8 + k / 3) % 1) + 1) % 1
          rect(b, x + 3 + Math.round(Math.sin(this.t * 2 + k) * 2), bot - 14 - Math.round(ph * 14), 2 + Math.round(ph * 2), 2, `rgba(220,214,206,${(0.6 * (1 - ph)).toFixed(2)})`)
        }
        rect(b, x + 14, bot - 7, 12, 7, '#6e4c34')
        rect(b, x + 13, bot - 9, 14, 2, '#f4f0e6')
        rect(b, x + 15, bot - 12, 10, 3, '#e8b86a')
        rect(b, x + 16, bot - 14, 7, 2, '#a8542a')
        rect(b, x + 17, bot - 14, 2, 1, '#d88a54')
        break
      }
      case 'giresun': {
        // kiraz tezgâhı: sepet sepet parlak kiraz, kefede yaprak; yeşil beyaz çizgili tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8e6a4a')
        for (const dx of [-3, 6, 15]) {
          rect(b, x + dx, bot - 13, 8, 5, '#b8884e')
          rect(b, x + dx, bot - 11, 8, 1, '#8a6034')
          for (let i = 0; i < 4; i++) rect(b, x + dx + i * 2, bot - 15 + (i % 2), 2, 2, i % 2 ? '#a81e30' : '#d8283c')
          rect(b, x + dx + 1, bot - 15, 1, 1, '#ff9aa4')
          rect(b, x + dx + 5, bot - 16, 2, 1, '#5a9a3a')
        }
        rect(b, x - 6, bot - 28, 1, 20, '#5a3c26')
        rect(b, x + 25, bot - 28, 1, 20, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 31, 4, 3, i % 2 ? '#f4f0e6' : '#3e8a4a')
        for (let i = 0; i < 8; i++) rect(b, x - 6 + i * 4, bot - 28, 2, 1, i % 2 ? '#f4f0e6' : '#3e8a4a')
        break
      }
      case 'tokat': {
        // yazma tezgâhı: ipte köşesinden asılı yazmalar sallanır, tezgâhta katlı yığın ve tahta kalıp
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        for (const [dy, col] of [[0, '#f4ead8'], [-2, '#2e4a9a'], [-4, '#b8302a']] as const) rect(b, x - 2, bot - 10 + dy, 14, 2, col)
        rect(b, x + 1, bot - 14, 2, 1, '#b8302a')
        rect(b, x + 7, bot - 12, 2, 1, '#f4ead8')
        rect(b, x + 14, bot - 12, 7, 4, '#a8763e')
        rect(b, x + 14, bot - 9, 7, 1, '#2e4a9a')
        rect(b, x + 16, bot - 14, 3, 2, '#8a5a2e')
        rect(b, x - 6, bot - 31, 1, 31, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 31, '#5a3c26')
        rect(b, x - 6, bot - 31, 32, 1, '#5a3c26')
        for (let i = 0; i < 3; i++) {
          const sw = Math.round(Math.sin(this.t * 1.5 + i * 1.3) * 0.8)
          const cx = x + 1 + i * 9 + sw
          const ground = i === 1 ? '#2e4a9a' : '#f4ead8'
          const print = i === 1 ? '#f4ead8' : '#b8302a'
          // köşesinden asılı kare yemeni: baklava
          for (let k = 0; k < 4; k++) rect(b, cx - k, bot - 30 + k, k * 2 + 1, 1, ground)
          for (let k = 0; k < 4; k++) rect(b, cx - 3 + k, bot - 26 + k, 7 - k * 2, 1, ground)
          rect(b, cx, bot - 27, 1, 1, print)
          rect(b, cx - 2, bot - 26, 1, 1, print)
          rect(b, cx + 2, bot - 26, 1, 1, print)
          rect(b, cx, bot - 25, 1, 1, print)
          rect(b, cx, bot - 22, 1, 2, '#e8d8b0')
          rect(b, cx - 2, bot - 23, 1, 2, '#e8d8b0')
          rect(b, cx + 2, bot - 23, 1, 2, '#e8d8b0')
        }
        break
      }
      case 'aydin': {
        // incir ve zeytinyağı tezgâhı: sepet sepet mor incir, yanında yeşil-altın zeytinyağı şişeleri; mor beyaz çizgili tente
        rect(b, x - 4, bot - 8, 26, 8, '#7a5a38')
        rect(b, x - 4, bot - 8, 26, 1, '#9a7a52')
        for (const dx of [-3, 5]) {
          rect(b, x + dx, bot - 13, 7, 5, '#b8884e')
          rect(b, x + dx, bot - 11, 7, 1, '#8a6034')
          for (let i = 0; i < 3; i++) rect(b, x + dx + i * 2, bot - 15 + (i % 2), 2, 2, i % 2 ? '#6a3a7a' : '#8a5a9a')
          rect(b, x + dx + 2, bot - 16, 2, 1, '#5a9a3a')
        }
        for (const dx of [14, 17, 20]) {
          rect(b, x + dx, bot - 14, 2, 6, '#9ab24a')
          rect(b, x + dx, bot - 14, 1, 6, '#c8d878')
          rect(b, x + dx, bot - 15, 2, 1, '#5a4a2a')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#7a4a8c')
        for (let i = 0; i < 3; i++) {
          const sw = Math.round(Math.sin(this.t * 1.4 + i * 1.7) * 0.8)
          rect(b, x + 3 + i * 8 + sw, bot - 29, 1, 3, '#4e8a2a')
          rect(b, x + 2 + i * 8 + sw, bot - 26, 3, 3, '#7a4a8c')
        }
        break
      }
      case 'mersin': {
        // tantuni tezgâhı: büyük sacda cızırdayan et, yanında dürülmüş lavaşlar, limon ve maydanoz; tentede portakal
        rect(b, x - 4, bot - 8, 26, 8, '#8a5a32')
        rect(b, x - 4, bot - 8, 26, 1, '#aa7a4e')
        rect(b, x - 2, bot - 11, 13, 3, '#3a3a40')
        rect(b, x - 3, bot - 11, 15, 1, '#5a5a62')
        for (let i = 0; i < 5; i++) rect(b, x + i * 2, bot - 12 + (i % 2), 2, 1, '#9a4a2a')
        const hiss = Math.floor(this.t * 6) % 3
        rect(b, x + 2 + hiss * 2, bot - 15, 1, 2, 'rgba(240,240,240,0.55)')
        rect(b, x + 7 - hiss, bot - 16, 1, 2, 'rgba(240,240,240,0.45)')
        for (let i = 0; i < 3; i++) {
          rect(b, x + 13 + i * 3, bot - 12, 3, 4, '#f2e2b8')
          rect(b, x + 13 + i * 3, bot - 12, 3, 1, '#c8a46a')
        }
        rect(b, x + 13, bot - 14, 2, 2, '#f2dc3a')
        rect(b, x + 16, bot - 14, 3, 2, '#3e8a2e')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3a22')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3a22')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#e8582e')
        for (let i = 0; i < 3; i++) {
          const sw = Math.round(Math.sin(this.t * 1.4 + i * 1.7) * 0.8)
          rect(b, x + 3 + i * 8 + sw, bot - 29, 1, 3, '#4e8a2a')
          rect(b, x + 2 + i * 8 + sw, bot - 26, 3, 3, '#f29a2a')
        }
        break
      }
      case 'balikesir': {
        // höşmerimci: tepside altın sarısı höşmerim kâseleri (üstü ceviz), yanında zeytinyağı tenekeleri; zeytin yeşili tente
        rect(b, x - 4, bot - 8, 26, 8, '#7a5a38')
        rect(b, x - 4, bot - 8, 26, 1, '#9a7a52')
        rect(b, x - 3, bot - 10, 15, 2, '#c8ccd4')
        rect(b, x - 3, bot - 10, 15, 1, '#eef0f4')
        for (const dx of [-2, 3, 8]) {
          rect(b, x + dx, bot - 13, 4, 3, '#b8603a')
          rect(b, x + dx, bot - 15, 4, 2, '#f2c24a')
          rect(b, x + dx + 1, bot - 16, 2, 1, '#f2c24a')
          rect(b, x + dx + 1, bot - 15, 1, 1, '#8a5226')
        }
        for (const dx of [14, 19]) {
          rect(b, x + dx, bot - 16, 5, 8, '#c8b048')
          rect(b, x + dx, bot - 16, 1, 8, '#ecd878')
          rect(b, x + dx + 1, bot - 13, 3, 3, '#4e7a3a')
          rect(b, x + dx + 3, bot - 17, 1, 1, '#5a5a5a')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#5e7a3a')
        for (let i = 0; i < 8; i++) rect(b, x - 6 + i * 4, bot - 29, 2, 1, i % 2 ? '#f4f0e6' : '#5e7a3a')
        break
      }
      case 'afyon': {
        // kaymakçı: tepside kaymak tabakları (rulo kaymak, üstünde bal), bal kavanozları; tentede sucuk dizisi
        rect(b, x - 4, bot - 8, 26, 8, '#7a5236')
        rect(b, x - 4, bot - 8, 26, 1, '#9a7250')
        rect(b, x - 3, bot - 10, 16, 2, '#c8ccd4')
        rect(b, x - 3, bot - 10, 16, 1, '#eef0f4')
        for (const dx of [-2, 3, 8]) {
          rect(b, x + dx - 1, bot - 11, 6, 1, '#f4f6f8')
          rect(b, x + dx - 1, bot - 11, 1, 1, '#4a7ab8')
          rect(b, x + dx + 4, bot - 11, 1, 1, '#4a7ab8')
          rect(b, x + dx, bot - 13, 4, 2, '#fbf3dc')
          rect(b, x + dx, bot - 13, 4, 1, '#f2dfa8')
          rect(b, x + dx + 3, bot - 13, 1, 2, '#e4d4ac')
          rect(b, x + dx + 1, bot - 14, 2, 1, '#f2b42a')
        }
        for (const dx of [15, 20]) {
          rect(b, x + dx, bot - 14, 4, 6, '#f2a82a')
          rect(b, x + dx, bot - 14, 1, 6, '#ffd060')
          rect(b, x + dx, bot - 15, 4, 1, '#d04a3a')
          rect(b, x + dx + 1, bot - 12, 2, 2, '#fff4d8')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#3ab8c4')
        for (let i = 0; i < 4; i++) {
          const sw = Math.round(Math.sin(this.t * 1.3 + i * 1.5) * 0.7)
          const cx = x + 1 + i * 6 + sw
          rect(b, cx, bot - 29, 1, 1, '#e8dcc0')
          rect(b, cx - 1, bot - 28, 3, 7, '#8a2a24')
          rect(b, cx - 1, bot - 28, 1, 7, '#a8443a')
          rect(b, cx, bot - 21, 1, 1, '#5a1a18')
        }
        break
      }
      case 'bingol': {
        // balcı: rafta altın sarısı bal kavanozları (bez kapaklı), dikili petek çerçeveleri, direkte asılı arıcı şapkası; bal sarısı tente
        rect(b, x - 4, bot - 8, 26, 8, '#7a5234')
        rect(b, x - 4, bot - 8, 26, 1, '#9a7250')
        for (const dx of [-3, 1, 5, 9]) {
          rect(b, x + dx, bot - 12, 3, 4, '#f2b42a')
          rect(b, x + dx, bot - 12, 1, 4, '#ffd870')
          rect(b, x + dx, bot - 13, 3, 1, dx % 2 ? '#d04a3a' : '#f4f0e6')
        }
        rect(b, x - 3, bot - 15, 15, 1, '#6a4a2e')
        for (const dx of [-2, 3, 8]) {
          rect(b, x + dx, bot - 19, 3, 4, '#f2b42a')
          rect(b, x + dx, bot - 19, 1, 4, '#ffd870')
          rect(b, x + dx, bot - 20, 3, 1, '#e8dcc0')
        }
        for (const dx of [14, 19]) {
          rect(b, x + dx, bot - 17, 5, 9, '#8a5a32')
          rect(b, x + dx + 1, bot - 16, 3, 7, '#e8a826')
          for (let k = 0; k < 3; k++) rect(b, x + dx + 1 + (k % 2) * 2, bot - 15 + k * 2, 1, 1, '#ffd060')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#e8a43a')
        const sw = Math.round(Math.sin(this.t * 1.2) * 0.6)
        rect(b, x + 22 + sw, bot - 28, 7, 1, '#f4f0e6')
        rect(b, x + 23 + sw, bot - 30, 5, 2, '#f4f0e6')
        rect(b, x + 22 + sw, bot - 27, 7, 4, 'rgba(60,60,70,0.55)')
        const bz = this.t * 3
        rect(b, x + 6 + Math.round(Math.cos(bz) * 6), bot - 24 + Math.round(Math.sin(bz * 1.7) * 2), 1, 1, '#2a1a12')
        rect(b, x + 12 + Math.round(Math.sin(bz * 0.8) * 5), bot - 22 + Math.round(Math.cos(bz * 1.3) * 2), 1, 1, '#f2c040')
        break
      }
      case 'adiyaman': {
        // çiğköfteci: bakır tepside isotlu çiğ köfte yığını ve marul yaprakları, kasede kızıl isot, limonlar; isot kızılı tente
        rect(b, x - 4, bot - 8, 26, 8, '#7a4e30')
        rect(b, x - 4, bot - 8, 26, 1, '#9a6c48')
        rect(b, x - 3, bot - 10, 16, 2, '#c8843a')
        rect(b, x - 3, bot - 10, 16, 1, '#e8a85a')
        rect(b, x - 1, bot - 13, 11, 3, '#b8432c')
        rect(b, x + 1, bot - 15, 7, 2, '#a83a26')
        rect(b, x + 1, bot - 15, 3, 1, '#d8664a')
        for (const dx of [0, 3, 6]) rect(b, x + dx, bot - 12, 1, 1, '#7a2418')
        rect(b, x - 3, bot - 12, 3, 2, '#7cc04a')
        rect(b, x + 10, bot - 12, 3, 2, '#6aa83e')
        rect(b, x - 3, bot - 12, 1, 1, '#b8e88a')
        rect(b, x + 14, bot - 11, 5, 3, '#e8dcc8')
        rect(b, x + 15, bot - 12, 3, 1, '#c8301e')
        rect(b, x + 14, bot - 11, 5, 1, '#d84a2a')
        for (const dx of [20, 22]) {
          rect(b, x + dx, bot - 10, 2, 2, '#f2dc3a')
          rect(b, x + dx, bot - 10, 1, 1, '#fff4a0')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#c8402a')
        // tentede sallanan kuru biber dizisi
        for (let i = 0; i < 3; i++) {
          const sw = Math.round(Math.sin(this.t * 1.3 + i * 1.9) * 0.7)
          const cx = x + 2 + i * 9 + sw
          rect(b, cx, bot - 29, 1, 1, '#e8dcc0')
          for (let k = 0; k < 4; k++) rect(b, cx - (k % 2), bot - 28 + k * 2, 2, 2, k % 2 ? '#a82a1e' : '#d0402a')
        }
        break
      }
      case 'kastamonu': {
        // etli ekmekçi: kubbeli taş fırın, ağzında kor; önünde uzun kürekte bir metrelik etli ekmek; tezgâhta dilimler
        rect(b, x - 4, bot - 8, 26, 8, '#6a4c34')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        rect(b, x + 8, bot - 20, 14, 12, '#c4b8a0')
        disc(b, x + 15, bot - 20, 7, '#c4b8a0', true)
        rect(b, x + 8, bot - 20, 2, 12, '#ddd2ba')
        disc(b, x + 13, bot - 22, 3, '#ddd2ba', true)
        rect(b, x + 20, bot - 20, 2, 12, '#968a74')
        for (const [dx, dy] of [[11, -16], [17, -13], [13, -11]] as const) rect(b, x + dx, bot + dy, 3, 1, 'rgba(90,80,64,0.35)')
        rect(b, x + 12, bot - 14, 7, 6, '#2a1a14')
        disc(b, x + 15, bot - 14, 3, '#2a1a14', true)
        const glow = Math.floor(this.t * 5) % 2
        rect(b, x + 13, bot - 10, 5, 2, glow ? '#f28a2a' : '#e8642a')
        rect(b, x + 14, bot - 11, 2, 1, '#ffd060')
        rect(b, x + 21, bot - 30, 3, 9, '#8a7c6a')
        const k = (this.t * 0.6) % 1
        disc(b, x + 22 + Math.round(Math.sin(this.t * 1.5) * 1.5), bot - 32 - Math.round(k * 8), 1 + Math.round(k * 2), `rgba(240,240,244,${(0.55 * (1 - k)).toFixed(2)})`)
        // kürekte uzun etli ekmek
        rect(b, x - 6, bot - 11, 18, 1, '#8a6440')
        rect(b, x - 5, bot - 13, 15, 2, '#e2a85a')
        rect(b, x - 4, bot - 13, 13, 1, '#a8482a')
        for (const dx of [-3, 1, 5]) rect(b, x + dx, bot - 13, 1, 1, '#c8603a')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x - 6, bot - 31, 8, 1, '#5a3c26')
        for (let i = 0; i < 2; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#d8a84a')
        break
      }
      case 'kutahya': {
        // çinici: tezgâhta dizili lale desenli tabaklar, ayakta bir vazo; arkada sehpada dik duran büyük tabak; firuze-beyaz tente
        rect(b, x - 4, bot - 8, 26, 8, '#7a5236')
        rect(b, x - 4, bot - 8, 26, 1, '#9a7050')
        for (let i = 0; i < 4; i++) rect(b, x - 2 + i * 6, bot - 4, 4, 1, i % 2 ? '#2f6fb4' : '#3aa6b4')
        for (const dx of [-1, 6]) {
          rect(b, x + dx, bot - 10, 6, 2, '#f2ede0')
          rect(b, x + dx, bot - 10, 6, 1, '#2f62b0')
          rect(b, x + dx + 2, bot - 10, 2, 1, '#d8402e')
        }
        disc(b, x + 7, bot - 19, 5, '#f2ede0')
        disc(b, x + 7, bot - 19, 4, '#2f62b0')
        disc(b, x + 7, bot - 19, 3, '#f2ede0')
        rect(b, x + 7, bot - 19, 1, 3, '#3e8a4a')
        rect(b, x + 6, bot - 21, 3, 2, '#d8402e')
        rect(b, x + 5, bot - 22, 1, 1, 'rgba(255,255,255,0.8)')
        rect(b, x + 6, bot - 14, 2, 4, '#6a4a30')
        // vazo: dar boyun, şişkin gövde, firuze şerit
        rect(b, x + 17, bot - 18, 2, 2, '#2f62b0')
        rect(b, x + 16, bot - 19, 4, 1, '#2f62b0')
        rect(b, x + 15, bot - 16, 6, 6, '#f2ede0')
        rect(b, x + 14, bot - 14, 8, 3, '#f2ede0')
        rect(b, x + 14, bot - 13, 8, 1, '#3aa6b4')
        rect(b, x + 17, bot - 15, 2, 1, '#d8402e')
        rect(b, x + 14, bot - 14, 1, 3, '#ffffff')
        rect(b, x + 21, bot - 14, 1, 3, '#b8b2b0')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#3aa6b4')
        break
      }
      case 'samsun': {
        // pideci: taş fırının ağzında kor, uzun kürekte bir Bafra pidesi; tezgâhta dilim dilim pideler, ayran
        rect(b, x - 4, bot - 8, 26, 8, '#6a4c34')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        rect(b, x + 10, bot - 20, 13, 12, '#b4aa98')
        disc(b, x + 16, bot - 20, 6, '#b4aa98', true)
        rect(b, x + 10, bot - 20, 2, 12, '#d0c6b2')
        rect(b, x + 21, bot - 20, 2, 12, '#867c6c')
        rect(b, x + 13, bot - 14, 7, 6, '#2a1a14')
        const glow = Math.floor(this.t * 5) % 2
        rect(b, x + 14, bot - 10, 5, 2, glow ? '#f28a2a' : '#e8642a')
        rect(b, x + 15, bot - 11, 2, 1, '#ffd060')
        // kürekte uzun kapalı pide: kızarık kabuk, ortasında koyu yarık
        rect(b, x - 7, bot - 11, 22, 1, '#8a6440')
        rect(b, x - 6, bot - 13, 18, 2, '#e2a858')
        rect(b, x - 7, bot - 12, 1, 1, '#c8843a')
        rect(b, x + 12, bot - 12, 1, 1, '#c8843a')
        rect(b, x - 3, bot - 13, 12, 1, '#9a3e24')
        rect(b, x - 5, bot - 13, 2, 1, '#f4d08a')
        // ayran bardağı
        rect(b, x + 1, bot - 16, 3, 3, '#f8f6ee')
        rect(b, x + 1, bot - 16, 3, 1, '#ffffff')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#2a8a8a')
        break
      }
      case 'isparta': {
        // gülcü: tezgâhta pembe reçel kavanozları (bez kapaklı), rafta altın gül yağı şişeleri, önde gül dolu sepet; pembe tente
        rect(b, x - 4, bot - 8, 26, 8, '#7a5236')
        rect(b, x - 4, bot - 8, 26, 1, '#9a7050')
        for (let i = 0; i < 4; i++) rect(b, x - 2 + i * 6, bot - 4, 4, 1, '#e8708e')
        for (const dx of [-2, 4, 10]) {
          rect(b, x + dx, bot - 13, 5, 5, '#d43c66')
          rect(b, x + dx, bot - 13, 1, 5, '#f07a98')
          rect(b, x + dx - 1, bot - 15, 7, 2, '#fbf2ea')
          rect(b, x + dx + 1, bot - 15, 1, 2, '#e8708e')
          rect(b, x + dx + 4, bot - 15, 1, 2, '#e8708e')
        }
        // raf: ince boyunlu gül yağı şişeleri
        rect(b, x - 4, bot - 21, 26, 1, '#6a4a30')
        for (const dx of [-2, 3, 8, 13, 18]) {
          rect(b, x + dx, bot - 26, 3, 5, '#f2c060')
          rect(b, x + dx, bot - 26, 1, 5, '#ffe6a0')
          rect(b, x + dx + 1, bot - 28, 1, 2, '#e8dcc8')
          rect(b, x + dx + 1, bot - 29, 1, 1, '#d8607e')
        }
        // gül sepeti
        rect(b, x + 16, bot - 13, 7, 5, '#b88a4e')
        rect(b, x + 16, bot - 13, 7, 1, '#d8aa66')
        for (let i = 0; i < 4; i++) rect(b, x + 16 + i * 2, bot - 15 + (i % 2), 2, 2, i % 2 ? '#f6a6ba' : '#e8708e')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#fbf2ea' : '#e8708e')
        break
      }
      case 'kahramanmaras': {
        // dondurmacı: bakır kazanlı tezgâh, kazandan uzayan dövme dondurma ve uzun tokmak; yanda külah yığını; kırmızı tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4632')
        rect(b, x - 4, bot - 8, 26, 1, '#8a644a')
        // bakır kazan: yuvarlak gövde, perçinli ağız
        rect(b, x + 3, bot - 15, 13, 7, '#c8763a')
        disc(b, x + 9, bot - 10, 6, '#c8763a')
        rect(b, x + 3, bot - 15, 2, 6, '#f2b070')
        rect(b, x + 14, bot - 15, 2, 6, '#94502c')
        rect(b, x + 2, bot - 16, 15, 2, '#94502c')
        for (let i = 0; i < 4; i++) rect(b, x + 4 + i * 3, bot - 16, 1, 1, '#f2b070')
        // kazandan çekilen beyaz dondurma ve tokmak (yavaşça kalkıp iner)
        const up = Math.round((Math.sin(this.t * 2.4) * 0.5 + 0.5) * 4)
        rect(b, x + 8, bot - 19 - up, 4, 4 + up, '#fbf6ea')
        rect(b, x + 8, bot - 19 - up, 1, 4 + up, '#ffffff')
        rect(b, x + 7, bot - 30 - up, 2, 13, '#8a6444')
        rect(b, x + 7, bot - 30 - up, 1, 13, '#a88058')
        rect(b, x + 6, bot - 21 - up, 4, 3, '#6a4a30')
        // külah yığını
        for (let i = 0; i < 3; i++) {
          rect(b, x - 2, bot - 11 - i * 2, 4, 2, i % 2 ? '#c88a48' : '#d8a05a')
        }
        rect(b, x - 1, bot - 9, 2, 1, '#9a6a32')
        rect(b, x + 18, bot - 12, 3, 4, '#d8a05a')
        rect(b, x + 18, bot - 14, 3, 2, '#fbf6ea')
        rect(b, x + 19, bot - 15, 1, 1, '#7aa84a')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#c8382a')
        break
      }
      case 'manisa': {
        // mesirci: tezgâhta renkli kâğıda sarılı mesir yığını (iki ucu bükük), rafta bez kapaklı kehribar macun kavanozları; mor tente
        rect(b, x - 4, bot - 8, 26, 8, '#6e4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8e6a4a')
        for (let i = 0; i < 4; i++) rect(b, x - 2 + i * 6, bot - 4, 4, 1, '#c89a3a')
        // sarılı mesirler: küçük kâğıt paketler, uçları bükülmüş
        for (const [dx, dy, col] of [[-2, 0, '#f4ecd8'], [3, 0, '#f2c860'], [8, 0, '#f4ecd8'], [0, -2, '#e88a6a'], [5, -2, '#f4ecd8'], [2, -4, '#f2c860']] as const) {
          rect(b, x + dx, bot - 10 + dy, 4, 2, col)
          rect(b, x + dx - 1, bot - 10 + dy, 1, 1, col)
          rect(b, x + dx + 4, bot - 9 + dy, 1, 1, col)
          rect(b, x + dx, bot - 10 + dy, 4, 1, 'rgba(255,255,255,0.45)')
        }
        // raf ve macun kavanozları
        rect(b, x - 4, bot - 21, 26, 1, '#5a3c26')
        for (const dx of [-2, 4, 10, 16]) {
          rect(b, x + dx, bot - 27, 5, 6, '#a8622a')
          rect(b, x + dx, bot - 27, 1, 6, '#d8904a')
          rect(b, x + dx + 2, bot - 25, 2, 2, 'rgba(255,220,150,0.5)')
          rect(b, x + dx - 1, bot - 29, 7, 2, dx % 4 ? '#7a3a78' : '#f4ecd8')
        }
        // tepsi dolusu mesir: yanda hasır tepsi
        rect(b, x + 14, bot - 10, 9, 2, '#b88a4e')
        for (let i = 0; i < 4; i++) rect(b, x + 15 + i * 2, bot - 12, 2, 2, i % 2 ? '#f2c860' : '#f4ecd8')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ecd8' : '#7a3a78')
        break
      }
      case 'bolu': {
        // Mengen aşçısı: taş ocakta kor, üstünde buharı tüten bakır kazan ve kepçe; tezgâhta yaldızlı kâğıtlı çikolatalar
        rect(b, x - 4, bot - 8, 26, 8, '#6a4632')
        rect(b, x - 4, bot - 8, 26, 1, '#8a644a')
        // taş ocak
        rect(b, x + 1, bot - 13, 14, 5, '#8a8480')
        rect(b, x + 1, bot - 13, 14, 1, '#b0aaa4')
        for (const dx of [2, 7, 12]) rect(b, x + dx, bot - 11, 1, 2, '#5e5854')
        const glow = Math.floor(this.t * 5) % 2
        rect(b, x + 5, bot - 11, 6, 2, glow ? '#f28a2a' : '#e8642a')
        rect(b, x + 7, bot - 12, 2, 1, '#ffd060')
        // bakır kazan
        rect(b, x + 2, bot - 20, 12, 7, '#c8763a')
        rect(b, x + 2, bot - 20, 2, 7, '#f2b070')
        rect(b, x + 12, bot - 20, 2, 7, '#94502c')
        rect(b, x + 1, bot - 21, 14, 2, '#94502c')
        rect(b, x, bot - 18, 1, 3, '#94502c')
        rect(b, x + 15, bot - 18, 1, 3, '#94502c')
        // kepçe: sapı kazandan çıkar
        rect(b, x + 11, bot - 30, 1, 10, '#8a6444')
        rect(b, x + 10, bot - 31, 3, 1, '#a88058')
        // buhar: yavaşça yükselip söner
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.45 + i * 0.5) % 1
          disc(b, x + 6 + i * 3 + Math.round(Math.sin(this.t * 1.3 + i) * 1.5), bot - 23 - Math.round(k * 9), 1 + Math.round(k * 2), `rgba(244,240,236,${(0.6 * (1 - k)).toFixed(2)})`)
        }
        // çikolatalar: kahverengi kalıp, yarısı yaldızlı kâğıtta
        for (const dx of [16, 19]) {
          rect(b, x + dx, bot - 12, 3, 4, '#5a3424')
          rect(b, x + dx, bot - 12, 1, 4, '#7a4a34')
          rect(b, x + dx, bot - 10, 3, 2, '#e8c050')
          rect(b, x + dx, bot - 10, 1, 1, '#fff0a0')
        }
        rect(b, x - 3, bot - 10, 4, 2, '#5a3424')
        rect(b, x - 3, bot - 10, 4, 1, '#8a5a40')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f0e6' : '#c83a34')
        break
      }
      case 'erzincan': {
        // pestilci: askıda koyu kırmızı dut pestili yaprakları ve cevizli köme dizileri, tezgâhta rulo pestil ve dut sepeti; dut moru tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4430')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6248')
        // askı çubuğu
        rect(b, x - 5, bot - 27, 30, 1, '#5a3c26')
        for (const dx of [-3, 9]) {
          rect(b, x + dx, bot - 26, 7, 8, '#7a3432')
          rect(b, x + dx, bot - 26, 7, 1, '#a85a4c')
          rect(b, x + dx, bot - 26, 1, 8, '#94463e')
          rect(b, x + dx + 2, bot - 23, 3, 2, 'rgba(255,190,170,0.3)')
        }
        // köme: düğüm düğüm ceviz dizisi, hafifçe sallanır
        const sw = Math.round(Math.sin(this.t * 1.1))
        for (const dx of [6, 18, 21]) for (let k = 0; k < 5; k++) rect(b, x + dx + Math.round((k / 5) * sw), bot - 26 + k * 2, 2, 2, k % 2 ? '#6a4228' : '#8a5a34')
        // rulo pestiller
        for (const dx of [-2, 3]) {
          rect(b, x + dx, bot - 11, 4, 3, '#7a3432')
          rect(b, x + dx, bot - 11, 4, 1, '#a85a4c')
          rect(b, x + dx + 3, bot - 10, 1, 1, '#4a2020')
        }
        // dut sepeti: mor ve beyaz dut
        rect(b, x + 10, bot - 12, 10, 4, '#b88a4e')
        rect(b, x + 10, bot - 12, 10, 1, '#d8aa66')
        for (let i = 0; i < 5; i++) rect(b, x + 11 + i * 2, bot - 14 + (i % 2), 2, 2, i % 2 ? '#f2e6dc' : '#5a2a52')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ece2' : '#6a2a5a')
        break
      }
      case 'tekirdag': {
        // köfteci: mangalda közde cızırdayan uzun köfteler, yanında piyaz kâsesi, közlenmiş biber ve ekmek; duman yükselir; kırmızı tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4632')
        rect(b, x - 4, bot - 8, 26, 1, '#8a644a')
        // mangal: koyu sac hazne, közler yavaşça soluk alır
        rect(b, x - 2, bot - 13, 14, 5, '#4a4448')
        rect(b, x - 2, bot - 13, 14, 1, '#7a7478')
        rect(b, x + 10, bot - 13, 2, 5, '#2e2a2e')
        const glow = Math.floor(this.t * 4) % 2
        rect(b, x - 1, bot - 12, 11, 2, glow ? '#e8642a' : '#f28a2a')
        for (let i = 0; i < 4; i++) rect(b, x + i * 3 + glow, bot - 12, 1, 1, '#ffd060')
        rect(b, x - 2, bot - 14, 14, 1, '#9a9aa2')
        // köfteler: uzun, ızgara izli
        for (const dx of [-1, 3, 7]) {
          rect(b, x + dx, bot - 16, 3, 2, '#7a3a22')
          rect(b, x + dx, bot - 16, 3, 1, '#a85a34')
          rect(b, x + dx + 1, bot - 15, 1, 1, '#4a2014')
        }
        // duman: yavaşça yükselip söner
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.4 + i * 0.5) % 1
          disc(b, x + 3 + i * 4 + Math.round(Math.sin(this.t * 1.2 + i) * 1.5), bot - 19 - Math.round(k * 9), 1 + Math.round(k * 2), `rgba(232,226,222,${(0.55 * (1 - k)).toFixed(2)})`)
        }
        // piyaz: beyaz kâsede fasulye, mor soğan, maydanoz
        rect(b, x + 14, bot - 11, 8, 3, '#f0ece4')
        rect(b, x + 14, bot - 11, 1, 3, '#ffffff')
        rect(b, x + 21, bot - 11, 1, 3, '#c8c0b4')
        rect(b, x + 15, bot - 12, 6, 1, '#f4e8d0')
        rect(b, x + 16, bot - 13, 1, 1, '#a8507a')
        rect(b, x + 19, bot - 12, 1, 1, '#a8507a')
        rect(b, x + 18, bot - 13, 1, 1, '#5a9a3a')
        // közlenmiş biber ve ekmek
        rect(b, x + 22, bot - 10, 2, 2, '#c8382a')
        rect(b, x + 22, bot - 10, 1, 1, '#ee6a4a')
        rect(b, x + 23, bot - 11, 1, 1, '#4a6a2a')
        rect(b, x - 3, bot - 10, 4, 2, '#d8a050')
        rect(b, x - 3, bot - 10, 4, 1, '#f0c47a')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6f0e4' : '#d8442c')
        break
      }
      case 'gumushane': {
        // pestil ve köme: askıda uzun cevizli köme dizileri, tezgâhta katlanmış açık kahve dut pestili yığını ve ceviz sepeti; yeşil tente
        rect(b, x - 4, bot - 8, 26, 8, '#5e4230')
        rect(b, x - 4, bot - 8, 26, 1, '#7e6048')
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        // köme: boğum boğum, uca doğru incelir, hafifçe sallanır
        for (const [dx, len] of [[-2, 14], [3, 17], [8, 12], [19, 15]] as const) {
          const sw = Math.round(Math.sin(this.t * 1.1 + dx) * 0.8)
          rect(b, x + dx, bot - 27, 1, 1, '#e8dcc0')
          for (let k = 0; k < len; k += 2) {
            const ox = Math.round((k / len) * sw)
            rect(b, x + dx - 1 + ox, bot - 26 + k, 3, 2, k % 4 ? '#7a4a2a' : '#94603a')
            rect(b, x + dx - 1 + ox, bot - 26 + k, 1, 1, '#b07a4c')
          }
        }
        // katlanmış pestil yığını
        for (let i = 0; i < 4; i++) {
          rect(b, x - 2 + (i % 2), bot - 10 - i * 2, 9, 2, i % 2 ? '#a8703e' : '#b88048')
          rect(b, x - 2 + (i % 2), bot - 10 - i * 2, 9, 1, '#d4a06a')
        }
        // ceviz sepeti
        rect(b, x + 12, bot - 12, 9, 4, '#a07440')
        rect(b, x + 12, bot - 12, 9, 1, '#c8985a')
        for (let i = 0; i < 4; i++) {
          rect(b, x + 13 + i * 2, bot - 14 + (i % 2), 2, 2, '#8a6038')
          rect(b, x + 13 + i * 2, bot - 14 + (i % 2), 1, 1, '#b48a58')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f2eee2' : '#3e7a4c')
        break
      }
      case 'tunceli': {
        // balcı: tezgâhta altın bal kavanozları, çerçevede petek, yanında küçük kovan; başında arılar döner; bal sarısı tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a30')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a48')
        // kavanozlar: ışığı geçiren kehribar bal, bez kapak
        for (const dx of [-3, 2]) {
          rect(b, x + dx, bot - 14, 4, 6, '#d88a1a')
          rect(b, x + dx, bot - 14, 1, 6, '#f8c44a')
          rect(b, x + dx + 3, bot - 14, 1, 6, '#a8600e')
          rect(b, x + dx - 1, bot - 16, 6, 2, '#f2ead6')
          rect(b, x + dx - 1, bot - 16, 6, 1, '#c8302a')
        }
        // petekli çerçeve: tahta kenar, altıgen gözler, damlayan bal
        rect(b, x + 7, bot - 26, 10, 12, '#8a6444')
        rect(b, x + 8, bot - 25, 8, 10, '#e8a82a')
        for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) rect(b, x + 8 + k * 2 + (r % 2), bot - 25 + r * 2, 1, 1, '#b8761a')
        rect(b, x + 8, bot - 25, 8, 1, '#ffd870')
        const drip = Math.floor(this.t * 1.5) % 4
        rect(b, x + 12, bot - 15, 1, 1 + drip, '#f0a828')
        // küçük kovan
        rect(b, x + 18, bot - 15, 6, 7, '#3a7ac0')
        rect(b, x + 18, bot - 15, 1, 7, '#6aa4e0')
        rect(b, x + 17, bot - 16, 8, 1, '#f2e6cc')
        rect(b, x + 20, bot - 10, 2, 1, '#2a2018')
        // arılar: kovanın çevresinde yavaşça döner
        for (let i = 0; i < 3; i++) {
          const a = this.t * 1.8 + i * 2.1
          const bx = x + 21 + Math.round(Math.cos(a) * 5)
          const by = bot - 20 + Math.round(Math.sin(a * 1.3) * 3)
          rect(b, bx, by, 2, 1, '#f2c040')
          rect(b, bx + 1, by, 1, 1, '#2a2018')
          rect(b, bx, by - 1, 1, 1, 'rgba(255,255,255,0.7)')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6f0e0' : '#e8a82a')
        break
      }
      case 'burdur': {
        // ceviz ezmecisi: tezgâhta uzun ceviz ezmesi kalıpları ve dilimleri, tepsi dolusu ceviz içi, kırık kabuklar; flamingo pembesi tente
        rect(b, x - 4, bot - 8, 26, 8, '#6e4c34')
        rect(b, x - 4, bot - 8, 26, 1, '#8e6a4a')
        // ceviz ezmesi: kahverengi, damarlı uzun kalıp; önde kesilmiş dilimler
        for (const [dx, w] of [[-3, 12], [-2, 10]] as const) {
          const yy = dx === -3 ? bot - 11 : bot - 14
          rect(b, x + dx, yy, w, 3, '#7a4a2c')
          rect(b, x + dx, yy, w, 1, '#a46a40')
          for (let k = 1; k < w; k += 3) rect(b, x + dx + k, yy + 1, 1, 1, '#c8945e')
        }
        for (let i = 0; i < 3; i++) {
          rect(b, x + 10 + i * 3, bot - 11, 2, 3, '#7a4a2c')
          rect(b, x + 10 + i * 3, bot - 11, 1, 1, '#c8945e')
        }
        // ceviz tepsisi: bakır tepsi, ceviz içleri
        rect(b, x + 16, bot - 10, 8, 2, '#c8763a')
        rect(b, x + 16, bot - 10, 8, 1, '#f2b070')
        for (let i = 0; i < 3; i++) {
          rect(b, x + 17 + i * 2, bot - 12 + (i % 2), 2, 2, '#b4824e')
          rect(b, x + 17 + i * 2, bot - 12 + (i % 2), 1, 1, '#dcae78')
        }
        // askıda ceviz torbası, hafifçe sallanır
        const sw = Math.round(Math.sin(this.t * 1.1))
        rect(b, x + 20, bot - 30, 1, 6, '#5a3c26')
        rect(b, x + 18 + sw, bot - 24, 5, 6, '#d8c4a0')
        rect(b, x + 18 + sw, bot - 24, 1, 6, '#f2e4c4')
        rect(b, x + 19 + sw, bot - 21, 1, 1, '#8a6038')
        rect(b, x + 21 + sw, bot - 20, 1, 1, '#8a6038')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f8f2e6' : '#f07a8a')
        break
      }
      case 'aksaray': {
        // halı tezgâhı: dikey dokuma tezgâhı, yarısı dokunmuş kökboya kırmızısı Taşpınar halısı, gergin çözgü ipleri; yanında yün yumakları
        rect(b, x - 4, bot - 8, 26, 8, '#6a4632')
        rect(b, x - 4, bot - 8, 26, 1, '#8a644a')
        // tezgâh çerçevesi
        rect(b, x - 2, bot - 28, 2, 20, '#7a5234')
        rect(b, x + 16, bot - 28, 2, 20, '#7a5234')
        rect(b, x - 2, bot - 28, 1, 20, '#a07450')
        rect(b, x - 3, bot - 29, 22, 2, '#8a6040')
        rect(b, x - 3, bot - 29, 22, 1, '#b08458')
        // çözgü: üstte açık ipler
        for (let k = 1; k < 16; k += 2) rect(b, x + k, bot - 27, 1, 8, '#efe2c8')
        // dokunmuş yarı: kırmızı zemin, lacivert göbek, krem kenar, sarı motif
        rect(b, x, bot - 19, 16, 10, '#b8302e')
        rect(b, x, bot - 19, 16, 1, '#f0e0c0')
        rect(b, x, bot - 19, 1, 10, '#f0e0c0')
        rect(b, x + 15, bot - 19, 1, 10, '#f0e0c0')
        rect(b, x + 4, bot - 17, 8, 6, '#2e3a6a')
        rect(b, x + 7, bot - 15, 2, 2, '#f0c45a')
        for (const dx of [2, 13]) rect(b, x + dx, bot - 15, 1, 2, '#f0c45a')
        // dokuyucunun mekiği: atkı ipi satırda gidip gelir
        const sh = Math.round((Math.sin(this.t * 1.6) * 0.5 + 0.5) * 12)
        rect(b, x + 1 + sh, bot - 20, 3, 1, '#c8562e')
        // yün yumakları
        for (const [dx, col, lit] of [[19, '#c8302e', '#ee6a5a'], [21, '#2e4a8a', '#5a7ac0'], [20, '#e8b83a', '#fad870']] as const) {
          const yy = dx === 20 ? bot - 13 : bot - 10
          disc(b, x + dx, yy, 2, col)
          rect(b, x + dx - 1, yy - 1, 1, 1, lit)
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ecdc' : '#b8302e')
        break
      }
      case 'hakkari': {
        // kilimci: askıda göz göz desenli yün kilimler, tezgâhta katlı kilim yığını ve boyalı yün çileleri; kilim kırmızısı tente
        rect(b, x - 4, bot - 8, 26, 8, '#5e4230')
        rect(b, x - 4, bot - 8, 26, 1, '#7e6048')
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        // asılı kilimler: hafifçe dalgalanır; baklava (göz) motifleri
        const kilim = (kx: number, w: number, field: string, motif: string, edge: string) => {
          const sw = Math.round(Math.sin(this.t * 1.2 + kx) * 0.6)
          rect(b, x + kx, bot - 27, w, 12, field)
          rect(b, x + kx, bot - 27, w, 1, edge)
          rect(b, x + kx, bot - 16, w, 1, edge)
          for (let k = 0; k < 2; k++) {
            const my = bot - 24 + k * 5
            const mx = x + kx + (w >> 1)
            rect(b, mx, my - 1, 1, 1, motif)
            rect(b, mx - 1, my, 3, 1, motif)
            rect(b, mx, my + 1, 1, 1, motif)
          }
          for (let k = 0; k < w; k += 2) rect(b, x + kx + k + sw, bot - 15, 1, 2, edge)
        }
        kilim(-3, 8, '#c8402e', '#f2d27a', '#2e2a3a')
        kilim(7, 7, '#2e4a7a', '#f2e6cc', '#c8402e')
        kilim(16, 8, '#e0862a', '#2e2a3a', '#f2e6cc')
        // katlı kilim yığını
        for (let i = 0; i < 3; i++) {
          rect(b, x - 2 + (i % 2), bot - 10 - i * 2, 10, 2, ['#c8402e', '#2e4a7a', '#e0862a'][i])
          rect(b, x - 2 + (i % 2), bot - 10 - i * 2, 10, 1, ['#ee7a5a', '#5a7ab0', '#f8b45a'][i])
        }
        // yün çileleri
        for (const [dx, col] of [[12, '#6a2a5a'], [16, '#3a7a4a'], [20, '#e8b83a']] as const) {
          rect(b, x + dx, bot - 12, 3, 4, col)
          rect(b, x + dx, bot - 12, 1, 4, 'rgba(255,255,255,0.3)')
          rect(b, x + dx, bot - 10, 3, 1, 'rgba(0,0,0,0.2)')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f2e6cc' : '#c8402e')
        break
      }
      case 'sakarya': {
        // köfteci: kömür mangalında sıra sıra köfte, közden tüten duman; yanında domates soslu ıslama ekmek tepsisi, köz biber; yeşil-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // mangal: uzun sac kutu, içinde nabız gibi atan kor
        rect(b, x - 3, bot - 13, 14, 5, '#3a3438')
        rect(b, x - 3, bot - 13, 14, 1, '#6a6470')
        rect(b, x - 2, bot - 9, 1, 1, '#2a2428')
        for (let k = 0; k < 6; k++) rect(b, x - 2 + k * 2, bot - 12, 2, 1, Math.sin(this.t * 3 + k * 1.7) > 0 ? '#ff9a4a' : '#e0502a')
        // ızgara teli ve köfteler: koyu kızarmış kabuk, ışıkta parlak yağ
        rect(b, x - 3, bot - 14, 14, 1, '#9a9aa2')
        for (let k = 0; k < 4; k++) {
          rect(b, x - 2 + k * 3, bot - 16, 3, 2, '#6e3a20')
          rect(b, x - 2 + k * 3, bot - 16, 2, 1, '#a85a32')
          rect(b, x - 2 + k * 3, bot - 16, 1, 1, '#e09a60')
        }
        // duman: yukarı süzülüp dağılır
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.45 + i / 3) % 1
          const a = (0.55 * (1 - k)).toFixed(2)
          rect(b, x + 1 + i * 3 + Math.round(Math.sin(k * 6 + i) * 1.5), bot - 18 - Math.round(k * 11), 2 + Math.round(k * 2), 2, `rgba(236,232,226,${a})`)
        }
        // ıslama ekmek tepsisi: bakır tepsi, sosa batmış ekmek dilimleri
        rect(b, x + 12, bot - 10, 11, 2, '#c8763a')
        rect(b, x + 12, bot - 10, 11, 1, '#f2b070')
        for (let k = 0; k < 3; k++) {
          rect(b, x + 13 + k * 3, bot - 13, 3, 3, '#e8c088')
          rect(b, x + 13 + k * 3, bot - 13, 3, 1, '#c8402a')
          rect(b, x + 15 + k * 3, bot - 12, 1, 2, 'rgba(120,60,30,0.35)')
        }
        // köz biber ve yeşil biber
        rect(b, x + 13, bot - 15, 4, 1, '#3e8a3a')
        rect(b, x + 17, bot - 15, 1, 1, '#2a5a28')
        rect(b, x + 18, bot - 16, 4, 1, '#b8302a')
        rect(b, x + 18, bot - 16, 2, 1, '#e8584a')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ecda' : '#3e8a4a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'usak': {
        // halıcı: kirişte asılı madalyonlu Uşak halısı (kökboya kırmızısı zemin, çivit göbek, sarı göz), tezgâhta katlı halılar, dokuma
        // tarağı (kirkit); yan sırıkta kökboya çileleri hafifçe sallanır; kırmızı-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4632')
        rect(b, x - 4, bot - 8, 26, 1, '#8a644a')
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        // asılı halı: kenar suyu, göbek madalyon, köşe çeyrekleri, saçak
        const sw = Math.round(Math.sin(this.t * 1.1) * 0.6)
        rect(b, x - 3, bot - 27, 16, 15, '#a8262e')
        rect(b, x - 3, bot - 27, 16, 1, '#f0e0c0')
        rect(b, x - 3, bot - 13, 16, 1, '#f0e0c0')
        rect(b, x - 3, bot - 27, 1, 15, '#f0e0c0')
        rect(b, x + 12, bot - 27, 1, 15, '#f0e0c0')
        rect(b, x - 2, bot - 26, 14, 1, '#24305e')
        rect(b, x - 2, bot - 14, 14, 1, '#24305e')
        for (let i = -4; i <= 4; i++) rect(b, x + 5 - (5 - Math.abs(i)), bot - 20 + i, (5 - Math.abs(i)) * 2, 1, '#24305e')
        rect(b, x + 3, bot - 21, 4, 3, '#e8b83a')
        rect(b, x + 4, bot - 20, 2, 1, '#a8262e')
        for (const [qx, qy] of [[-2, -25], [10, -25], [-2, -17], [10, -17]] as const) rect(b, x + qx, bot + qy, 2, 2, '#24305e')
        rect(b, x - 2, bot - 25, 1, 11, 'rgba(255,230,200,0.25)')
        for (let k = 0; k < 16; k += 2) rect(b, x - 3 + k + sw, bot - 12, 1, 2, '#efe0c4')
        // katlı halı yığını
        for (let i = 0; i < 3; i++) {
          rect(b, x + 14 + (i % 2), bot - 10 - i * 2, 9, 2, ['#a8262e', '#24305e', '#c8862a'][i])
          rect(b, x + 14 + (i % 2), bot - 10 - i * 2, 9, 1, ['#d8544a', '#4a5a96', '#f0b45a'][i])
        }
        // kirkit: tahta sap, demir dişler
        rect(b, x + 1, bot - 9, 6, 1, '#9a6a3e')
        for (let k = 0; k < 4; k++) rect(b, x + 1 + k * 2, bot - 10, 1, 1, '#8a8a92')
        // sırıkta çileler
        for (const [dx, col] of [[16, '#b82a36'], [19, '#2e3e7a'], [22, '#e8b02a']] as const) {
          const s2 = Math.round(Math.sin(this.t * 1.3 + dx) * 0.7)
          rect(b, x + dx + s2, bot - 27, 2, 9, col)
          rect(b, x + dx + s2, bot - 27, 1, 9, 'rgba(255,240,220,0.35)')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ead8' : '#a8262e')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'nigde': {
        // gazozcu: tahta kasada sıra sıra yeşil cam şişeler, buzlu teneke leğende soğuyan gazoz, açık şişede yükselen kabarcıklar;
        // mavi-beyaz tente
        rect(b, x - 4, bot - 8, 26, 8, '#6e4c34')
        rect(b, x - 4, bot - 8, 26, 1, '#8e6a4a')
        // kasa: iki sıra şişe, kapakları kırmızı
        rect(b, x - 3, bot - 13, 13, 5, '#b48a5a')
        rect(b, x - 3, bot - 13, 13, 1, '#dcb684')
        rect(b, x - 3, bot - 10, 13, 1, '#8a6440')
        for (let k = 0; k < 4; k++) {
          const bx = x - 2 + k * 3
          rect(b, bx, bot - 19, 2, 6, '#3e8a5a')
          rect(b, bx, bot - 19, 1, 6, '#8ad0a0')
          rect(b, bx, bot - 21, 2, 2, '#4a9a68')
          rect(b, bx, bot - 22, 2, 1, '#d0382e')
          rect(b, bx + 1, bot - 16, 1, 2, 'rgba(255,255,255,0.5)')
        }
        // buzlu leğen: teneke, buz parçaları, içinde şişe boyunları
        rect(b, x + 11, bot - 12, 10, 4, '#a8b0ba')
        rect(b, x + 11, bot - 12, 10, 1, '#e4eaf0')
        rect(b, x + 11, bot - 9, 10, 1, '#7a828c')
        for (const dx of [12, 15, 18]) {
          rect(b, x + dx, bot - 15, 2, 3, '#3e8a5a')
          rect(b, x + dx, bot - 16, 2, 1, '#d0382e')
        }
        for (const dx of [11, 14, 17, 20]) rect(b, x + dx, bot - 13, 2, 1, '#eef8ff')
        // açık şişe: kapak yanda, kabarcıklar yükselir
        rect(b, x + 21, bot - 18, 3, 8, '#3e8a5a')
        rect(b, x + 21, bot - 18, 1, 8, '#9ad8aa')
        rect(b, x + 22, bot - 21, 1, 3, '#4a9a68')
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.9 + i / 3) % 1
          rect(b, x + 22 + Math.round(Math.sin(k * 9 + i) * 0.8), bot - 21 - Math.round(k * 7), 1, 1, `rgba(236,250,255,${(0.9 * (1 - k)).toFixed(2)})`)
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4f6fa' : '#3a6ab0')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'siirt': {
        // büryancı: yere gömülü taş ağızlı kuyu fırın, içinde kor ışığı ve titreyen sıcak hava; çengelde kuzu, bakır tepside büryan ve
        // lavaş yığını; bakır-krem tente
        // kuyunun taş ağzı: alçak halka, ağzından turuncu ışık
        rect(b, x - 4, bot - 6, 14, 6, '#8a6a58')
        rect(b, x - 4, bot - 6, 14, 1, '#c4a48a')
        rect(b, x - 4, bot - 6, 1, 6, '#a88a74')
        for (let k = 0; k < 14; k += 4) rect(b, x - 4 + k, bot - 4, 1, 4, '#6a4e42')
        rect(b, x - 2, bot - 7, 10, 1, '#3a2420')
        const glow = Math.sin(this.t * 2.2) > 0
        rect(b, x - 1, bot - 7, 8, 1, glow ? '#ff9a3a' : '#e8642a')
        rect(b, x + 1, bot - 8, 4, 1, 'rgba(255,170,80,0.55)')
        // sıcak hava ve duman
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.5 + i / 3) % 1
          rect(b, x + 1 + i * 2 + Math.round(Math.sin(k * 7 + i) * 1.2), bot - 10 - Math.round(k * 12), 2, 2, `rgba(240,226,210,${(0.5 * (1 - k)).toFixed(2)})`)
        }
        // çengel direği ve asılı kuzu (kuyuya inmeyi bekler)
        rect(b, x + 9, bot - 28, 1, 22, '#4a3a30')
        rect(b, x + 3, bot - 28, 7, 1, '#4a3a30')
        rect(b, x + 4, bot - 27, 1, 3, '#8a8a92')
        rect(b, x + 2, bot - 24, 5, 7, '#b8603a')
        rect(b, x + 2, bot - 24, 2, 7, '#d8845a')
        rect(b, x + 6, bot - 24, 1, 7, '#8a4028')
        rect(b, x + 3, bot - 17, 3, 1, '#a8502e')
        // tezgâh, büryan tepsisi ve lavaş
        rect(b, x + 11, bot - 8, 13, 8, '#6a4a32')
        rect(b, x + 11, bot - 8, 13, 1, '#8a6a4a')
        rect(b, x + 12, bot - 10, 11, 2, '#c8763a')
        rect(b, x + 12, bot - 10, 11, 1, '#f2b070')
        for (let k = 0; k < 3; k++) {
          rect(b, x + 13 + k * 3, bot - 12, 3, 2, '#8a3e22')
          rect(b, x + 13 + k * 3, bot - 12, 2, 1, '#c8703e')
        }
        for (let i = 0; i < 3; i++) {
          rect(b, x + 14 + (i % 2), bot - 15 - i, 8, 1, i % 2 ? '#e6c48a' : '#f2d8a4')
          rect(b, x + 16 + i, bot - 15 - i, 1, 1, '#b8844a')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ead4' : '#c8562e')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'kirklareli': {
        // hardaliyeci: tezgâhta mor-kırmızı hardaliye dolu cam şişeler ve büyük cam damacana (içinde üzüm ve vişne yaprağı), salkım
        // üzüm, sepette hardal tohumu, dolu bardak; kirişte asılı üzüm salkımı sallanır; mor-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // damacana: yuvarlak cam gövde, içi koyu mor, yüzeyde yaprak, ışıkta parlak kenar
        disc(b, x + 2, bot - 14, 6, '#b8d4d0')
        disc(b, x + 2, bot - 13, 5, '#6a1e38')
        rect(b, x - 2, bot - 16, 8, 1, '#8a2a48')
        rect(b, x + 1, bot - 15, 3, 1, '#4e8a3a')
        rect(b, x + 3, bot - 16, 1, 1, '#6aa84a')
        rect(b, x - 2, bot - 14, 1, 4, 'rgba(255,255,255,0.45)')
        rect(b, x + 1, bot - 22, 3, 3, '#b8d4d0')
        rect(b, x + 1, bot - 23, 3, 1, '#8a6a4a')
        // sıra sıra şişeler: uzun boyun, mantar tıpa
        for (let k = 0; k < 3; k++) {
          const bx = x + 10 + k * 3
          rect(b, bx, bot - 15, 2, 7, '#7a2440')
          rect(b, bx, bot - 15, 1, 7, '#b04a6a')
          rect(b, bx, bot - 18, 2, 3, '#b8d4d0')
          rect(b, bx, bot - 19, 2, 1, '#c8a070')
        }
        // dolu bardak ve üzüm salkımı
        rect(b, x + 19, bot - 12, 3, 4, '#8a2a48')
        rect(b, x + 19, bot - 12, 3, 1, '#e8a0b0')
        rect(b, x + 19, bot - 12, 1, 4, 'rgba(255,255,255,0.4)')
        for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [3, 1], [1, 2], [2, 3]] as const) rect(b, x + 15 + dx, bot - 12 + dy, 2, 2, (dx + dy) % 2 ? '#5a2a5e' : '#7a3a7a')
        rect(b, x + 16, bot - 13, 2, 1, '#4e8a3a')
        // kirişte asılı salkım
        const sw = Math.round(Math.sin(this.t * 1.2) * 0.7)
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        for (const cx of [x + 7, x + 18]) {
          rect(b, cx + sw, bot - 27, 1, 2, '#6a4a30')
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [-1, 2], [1, 2], [0, 3], [0, 4]] as const) rect(b, cx + sw + dx, bot - 25 + dy, 2, 1, dy % 2 ? '#7a3a7a' : '#5a2a5e')
          rect(b, cx + sw + 1, bot - 26, 2, 1, '#5a9a3e')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ead8' : '#7a2a4a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'yozgat': {
        // aşçı: odun ateşi üstünde bakır arabaşı kazanı, köpüklü kırmızı tavuklu çorba, buğu; yanında tepside donmuş hamur
        // kareleri, kâsede arabaşı ve kepçe; yeşil-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // ocak: taş ayaklar, alev nabız gibi
        rect(b, x - 3, bot - 11, 2, 3, '#6a6260')
        rect(b, x + 9, bot - 11, 2, 3, '#6a6260')
        const fl = Math.sin(this.t * 4) > 0
        rect(b, x, bot - 10, 8, 2, fl ? '#ff9a3a' : '#e8642a')
        rect(b, x + 2, bot - 11, 4, 1, fl ? '#ffd27a' : '#ff9a3a')
        // bakır kazan: geniş gövde, kulplar, ağzında kırmızı çorba
        rect(b, x - 3, bot - 19, 14, 8, '#b8642e')
        rect(b, x - 3, bot - 19, 3, 8, '#e8945a')
        rect(b, x + 9, bot - 19, 2, 8, '#8a4220')
        rect(b, x - 4, bot - 20, 16, 2, '#d88a50')
        rect(b, x - 3, bot - 20, 14, 1, '#c8402a')
        rect(b, x - 5, bot - 17, 1, 2, '#8a4220')
        rect(b, x + 12, bot - 17, 1, 2, '#8a4220')
        // buğu
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.45 + i / 3) % 1
          rect(b, x + 1 + i * 3 + Math.round(Math.sin(k * 6 + i) * 1.5), bot - 22 - Math.round(k * 9), 2 + Math.round(k * 2), 2, `rgba(244,240,234,${(0.55 * (1 - k)).toFixed(2)})`)
        }
        // hamur tepsisi: donmuş hamur kareleri
        rect(b, x + 13, bot - 10, 10, 2, '#a8a0a0')
        rect(b, x + 13, bot - 10, 10, 1, '#dcd6d2')
        for (let k = 0; k < 3; k++) {
          rect(b, x + 14 + k * 3, bot - 12, 2, 2, '#f2dca0')
          rect(b, x + 14 + k * 3, bot - 12, 1, 1, '#fff2c8')
        }
        // kâse ve kepçe
        rect(b, x + 15, bot - 16, 7, 3, '#f0e8da')
        rect(b, x + 16, bot - 13, 5, 1, '#c8bcaa')
        rect(b, x + 16, bot - 16, 5, 1, '#c8402a')
        rect(b, x + 17, bot - 16, 1, 1, '#f0b060')
        rect(b, x + 21, bot - 22, 1, 7, '#8a8a92')
        rect(b, x + 20, bot - 23, 3, 1, '#b4b4bc')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ecd8' : '#4a7a3a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'karaman': {
        // peynirci: kirişte asılı keçi derisi tulumlar (obrukta olgunlaşmış Divle peyniri), tezgâhta kesilmiş tulumun ufalanan ak-krem
        // peyniri, kesme tahtası ve bıçak, peynir dilimli tabak; hardal-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        // asılı tulumlar: şişkin deri torba, bağlı boyun, hafifçe sallanır
        for (const [dx, h] of [[-2, 11], [5, 9]] as const) {
          const sw = Math.round(Math.sin(this.t * 1.1 + dx) * 0.6)
          const tx = x + dx + sw
          rect(b, tx + 2, bot - 27, 1, 2, '#c8b48a')
          rect(b, tx, bot - 25, 6, h, '#8a5a36')
          rect(b, tx - 1, bot - 23, 8, h - 4, '#8a5a36')
          rect(b, tx - 1, bot - 23, 2, h - 4, '#b07a4c')
          rect(b, tx + 6, bot - 23, 1, h - 4, '#5e3a22')
          rect(b, tx + 1, bot - 26, 4, 1, '#6a4428')
          for (let k = 0; k < 3; k++) rect(b, tx + 1 + k * 2, bot - 21 + k * 2, 1, 1, '#d8c8a8')
        }
        // tezgâhta açılmış tulum ve ufalanan peynir
        rect(b, x - 2, bot - 12, 10, 4, '#8a5a36')
        rect(b, x - 2, bot - 12, 10, 1, '#b07a4c')
        rect(b, x - 1, bot - 13, 8, 2, '#f2ead2')
        for (let k = 0; k < 4; k++) rect(b, x + k * 2, bot - 14, 1, 1, k % 2 ? '#e6d8b4' : '#fff8e6')
        rect(b, x + 1, bot - 13, 1, 1, '#7a9a6a')
        // kesme tahtası, peynir dilimi ve bıçak
        rect(b, x + 11, bot - 10, 12, 2, '#c8965a')
        rect(b, x + 11, bot - 10, 12, 1, '#e8b87a')
        rect(b, x + 12, bot - 14, 5, 4, '#f4ecd6')
        rect(b, x + 12, bot - 14, 5, 1, '#fffaee')
        rect(b, x + 16, bot - 14, 1, 4, '#d8ccac')
        rect(b, x + 13, bot - 12, 1, 1, '#e0d0aa')
        rect(b, x + 18, bot - 11, 5, 1, '#c8ccd4')
        rect(b, x + 18, bot - 11, 2, 1, '#5a3c26')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecd4' : '#c8902a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'batman': {
        // dolmacı: bakır tepside fırından çıkmış kaburga dolması (kızarmış kaburga kemikleri arasından taşan baharatlı pilav), buğu;
        // yanında bulgur pilavı tenceresi, ayran ve isot; nar kırmızısı-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // bakır tepsi
        rect(b, x - 3, bot - 10, 16, 2, '#c8763a')
        rect(b, x - 3, bot - 10, 16, 1, '#f2b070')
        // kaburga: kızarmış yassı et, sıra sıra kemik uçları, ağzından taşan pilav
        rect(b, x - 1, bot - 15, 12, 5, '#8a3e22')
        rect(b, x - 1, bot - 15, 12, 1, '#c8703e')
        rect(b, x - 1, bot - 14, 3, 3, '#a8502e')
        for (let k = 0; k < 4; k++) {
          rect(b, x + k * 3, bot - 17, 1, 2, '#f2e6cc')
          rect(b, x + k * 3, bot - 17, 1, 1, '#fffaf0')
        }
        for (let k = 0; k < 5; k++) rect(b, x + 10 + (k % 2), bot - 13 + (k >> 1), 2, 1, k % 2 ? '#e8c890' : '#f4dca8')
        rect(b, x + 12, bot - 12, 1, 1, '#c8402a')
        // buğu
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.5 + i / 3) % 1
          rect(b, x + 1 + i * 3 + Math.round(Math.sin(k * 6 + i) * 1.4), bot - 19 - Math.round(k * 10), 2 + Math.round(k * 2), 2, `rgba(242,236,228,${(0.5 * (1 - k)).toFixed(2)})`)
        }
        // pilav tenceresi, ayran tası ve isot kâsesi
        rect(b, x + 14, bot - 15, 8, 7, '#8a8a94')
        rect(b, x + 14, bot - 15, 2, 7, '#c4c4cc')
        rect(b, x + 13, bot - 16, 10, 1, '#a8a8b2')
        rect(b, x + 15, bot - 17, 6, 1, '#e8c890')
        rect(b, x + 23, bot - 12, 1, 1, '#a8a8b2')
        rect(b, x + 19, bot - 11, 4, 3, '#f6f2ea')
        rect(b, x + 19, bot - 11, 4, 1, '#ffffff')
        rect(b, x + 14, bot - 10, 4, 2, '#c8a070')
        rect(b, x + 14, bot - 11, 4, 1, '#a8261e')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ead4' : '#b8302a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'bilecik': {
        // ayva tatlısı ustası: bakır tepside şurupta pişmiş yakut kırmızısı ayva yarımları, ortalarında kaymak ve ceviz; buğulu
        // bakır tencere, sepette sarı Osmaneli ayvaları; ayva sarısı-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // tepsi ve ayva yarımları
        rect(b, x - 3, bot - 10, 15, 2, '#c8763a')
        rect(b, x - 3, bot - 10, 15, 1, '#f2b070')
        for (let k = 0; k < 3; k++) {
          const ax = x - 2 + k * 5
          rect(b, ax, bot - 13, 4, 3, '#a8261e')
          rect(b, ax, bot - 13, 4, 1, '#d8503a')
          rect(b, ax, bot - 12, 1, 2, '#c83a2a')
          rect(b, ax + 1, bot - 14, 2, 1, '#fffaf0')
          rect(b, ax + 1, bot - 13, 2, 1, '#f4ecd8')
          if (k !== 1) rect(b, ax + 2, bot - 15, 1, 1, '#8a5a34')
        }
        // bakır tencere ve buğu
        rect(b, x + 14, bot - 15, 8, 7, '#b8642e')
        rect(b, x + 14, bot - 15, 2, 7, '#e8945a')
        rect(b, x + 13, bot - 16, 10, 1, '#d88a50')
        rect(b, x + 15, bot - 16, 6, 1, '#8a1e18')
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.5 + i / 2) % 1
          rect(b, x + 16 + i * 3 + Math.round(Math.sin(k * 6 + i) * 1.2), bot - 19 - Math.round(k * 8), 2, 2, `rgba(244,238,230,${(0.5 * (1 - k)).toFixed(2)})`)
        }
        // ayva sepeti: kirişte asılı, hafifçe sallanır
        const sw = Math.round(Math.sin(this.t * 1.1) * 0.7)
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        rect(b, x + 9 + sw, bot - 27, 1, 3, '#6a4a30')
        rect(b, x + 5 + sw, bot - 24, 9, 4, '#a0703e')
        rect(b, x + 5 + sw, bot - 24, 9, 1, '#c8945a')
        for (let k = 0; k < 4; k++) {
          rect(b, x + 5 + sw + k * 2, bot - 26 + (k % 2), 2, 2, '#e8c43a')
          rect(b, x + 5 + sw + k * 2, bot - 26 + (k % 2), 1, 1, '#fff08a')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecd4' : '#e0b028')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'cankiri': {
        // tuz ustası: tezgâhta pembe-ak kaya tuzu kalıpları, içinden ışık vuran tuz lambaları (ılık pembe, nabız gibi), tuz çuvalı ve
        // kepçe; pembe-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // tuz kalıpları
        for (const [dx, w, h] of [[-3, 6, 4], [3, 5, 3]] as const) {
          rect(b, x + dx, bot - 8 - h, w, h, '#ead6d2')
          rect(b, x + dx, bot - 8 - h, w, 1, '#fffaf8')
          rect(b, x + dx + w - 1, bot - 8 - h, 1, h, '#c8a8a8')
        }
        // tuz lambaları: yontulmuş kristal, içten ılık ışık
        const p = 0.5 + 0.5 * Math.sin(this.t * 1.4)
        for (const [dx, h] of [[10, 9], [17, 7]] as const) {
          const lx = x + dx
          rect(b, lx - 1, bot - 9, 6, 1, '#6a4a32')
          for (let i = 0; i < h; i++) {
            const w = Math.max(1, Math.round(4 - Math.abs(i - h * 0.55) * 0.6))
            rect(b, lx + 2 - w, bot - 9 - h + i, w * 2, 1, i < 2 ? '#f8d8c8' : '#f0a888')
          }
          rect(b, lx + 1, bot - 9 - h + 2, 1, h - 3, '#fff2e0')
          rect(b, lx - 2, bot - 11 - h, 8, h + 2, `rgba(255,170,130,${(0.1 + 0.14 * p).toFixed(2)})`)
        }
        // kirişte asılı tuz torbası
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        rect(b, x + 1, bot - 27, 1, 3, '#6a4a30')
        rect(b, x - 1, bot - 24, 5, 6, '#e8dcc8')
        rect(b, x - 1, bot - 24, 1, 6, '#fffaf0')
        rect(b, x - 1, bot - 25, 5, 1, '#a8946e')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f8eee8' : '#d88a8a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'igdir': {
        // kayısıcı: kasa kasa turuncu taze Iğdır kayısısı, kirişte ipe dizili kuru kayısı (sallanır), tezgâhta kantar; kayısı-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        for (const dx of [-3, 6]) {
          rect(b, x + dx, bot - 13, 9, 5, '#c89a5a')
          rect(b, x + dx, bot - 11, 9, 1, '#8a6034')
          rect(b, x + dx, bot - 13, 1, 5, '#e2b87a')
          for (let i = 0; i < 4; i++) {
            rect(b, x + dx + i * 2, bot - 15 + (i % 2), 2, 2, i % 2 ? '#f08a2a' : '#ffa848')
            rect(b, x + dx + i * 2, bot - 15 + (i % 2), 1, 1, '#ffd08a')
          }
          rect(b, x + dx + 3, bot - 16, 1, 1, '#5a8a3a')
        }
        // kantar: kefe ve gösterge
        rect(b, x + 17, bot - 11, 6, 3, '#8a8a94')
        rect(b, x + 17, bot - 11, 6, 1, '#c4c4cc')
        rect(b, x + 16, bot - 13, 8, 1, '#b4b4bc')
        rect(b, x + 18, bot - 15, 2, 2, '#ffa848')
        rect(b, x + 19, bot - 10, 1, 1, '#2e2622')
        // ipe dizili kuru kayısı
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        for (const cx of [x + 2, x + 10, x + 18]) {
          const sw = Math.round(Math.sin(this.t * 1.2 + cx) * 0.7)
          for (let j = 0; j < 5; j++) rect(b, cx + sw, bot - 27 + j * 2, 2, 2, j % 2 ? '#c8641e' : '#e07a2a')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ead4' : '#e8822a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'osmaniye': {
        // fıstıkçı: odun ateşi üstünde kavurma tavası, içinde kabuklu yer fıstığı (kepçe karıştırır), buğu; tezgâhta ağzı açık fıstık
        // çuvalı ve külah; kırmızı-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // ocak ve alev
        rect(b, x - 3, bot - 11, 2, 3, '#6a6260')
        rect(b, x + 10, bot - 11, 2, 3, '#6a6260')
        const fl = Math.sin(this.t * 4) > 0
        rect(b, x, bot - 10, 9, 2, fl ? '#ff9a3a' : '#e8642a')
        rect(b, x + 2, bot - 11, 5, 1, fl ? '#ffd27a' : '#ff9a3a')
        // geniş kavurma tavası ve kabuklu fıstıklar
        rect(b, x - 4, bot - 14, 17, 3, '#4a4448')
        rect(b, x - 4, bot - 14, 17, 1, '#7a7478')
        rect(b, x + 13, bot - 13, 4, 1, '#5a3c26')
        for (let k = 0; k < 6; k++) {
          rect(b, x - 3 + k * 3 - (k % 2), bot - 16 + (k % 2), 3, 2, k % 2 ? '#c89a62' : '#d8ae74')
          rect(b, x - 2 + k * 3 - (k % 2), bot - 16 + (k % 2), 1, 1, '#a8784a')
        }
        // kepçe: ağır ağır karıştırır
        const sx = x + 4 + Math.round(Math.sin(this.t * 1.6) * 3)
        rect(b, sx, bot - 23, 1, 8, '#8a6440')
        rect(b, sx - 1, bot - 16, 3, 1, '#9a9aa2')
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.5 + i / 2) % 1
          rect(b, x + 1 + i * 5 + Math.round(Math.sin(k * 6 + i) * 1.3), bot - 19 - Math.round(k * 8), 2, 2, `rgba(240,232,220,${(0.45 * (1 - k)).toFixed(2)})`)
        }
        // fıstık çuvalı ve kâğıt külah
        rect(b, x + 16, bot - 15, 7, 7, '#d8c49a')
        rect(b, x + 16, bot - 15, 2, 7, '#f0e0ba')
        rect(b, x + 16, bot - 16, 7, 1, '#a8946e')
        for (let k = 0; k < 3; k++) rect(b, x + 17 + k * 2, bot - 17, 2, 1, '#c89a62')
        rect(b, x + 13, bot - 11, 2, 3, '#f4ecd8')
        rect(b, x + 13, bot - 12, 2, 1, '#d8ae74')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecd8' : '#c8402a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'duzce': {
        // mısır ekmekçisi: tezgâhta kara lahana yaprağı üstünde kızarmış yuvarlak mısır ekmekleri, biri kesik (sarı, gözenekli iç);
        // yanında buğusu tüten kara lahana çorbası kazanı, kirişte asılı sarı mısır koçanları; yeşil-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        rect(b, x - 3, bot - 10, 14, 2, '#2e5a44')
        rect(b, x - 3, bot - 10, 14, 1, '#4a8a62')
        for (const dx of [-2, 4]) {
          rect(b, x + dx, bot - 14, 6, 4, '#b8742e')
          rect(b, x + dx + 1, bot - 15, 4, 1, '#c8843a')
          rect(b, x + dx, bot - 14, 6, 1, '#e0a050')
          rect(b, x + dx + 1, bot - 12, 1, 1, '#7a4a20')
        }
        rect(b, x + 7, bot - 14, 2, 4, '#f2c64a')
        rect(b, x + 7, bot - 13, 1, 1, '#d8a434')
        // çorba kazanı ve buğu
        rect(b, x + 13, bot - 15, 9, 7, '#4a4448')
        rect(b, x + 13, bot - 15, 2, 7, '#7a7478')
        rect(b, x + 12, bot - 16, 11, 1, '#6a6468')
        rect(b, x + 14, bot - 17, 7, 1, '#3e6a42')
        rect(b, x + 16, bot - 17, 2, 1, '#e8b040')
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.5 + i / 2) % 1
          rect(b, x + 15 + i * 3 + Math.round(Math.sin(k * 6 + i) * 1.2), bot - 20 - Math.round(k * 8), 2, 2, `rgba(242,238,230,${(0.5 * (1 - k)).toFixed(2)})`)
        }
        // kirişte mısır koçanları: hafifçe sallanır
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        for (const cx of [x, x + 6, x + 12]) {
          const sw = Math.round(Math.sin(this.t * 1.1 + cx) * 0.6)
          rect(b, cx + sw, bot - 27, 1, 2, '#c8b48a')
          rect(b, cx + sw - 1, bot - 25, 3, 6, '#f0c040')
          rect(b, cx + sw - 1, bot - 25, 1, 6, '#fff08a')
          rect(b, cx + sw + 1, bot - 24, 1, 5, '#d0a02a')
          rect(b, cx + sw - 2, bot - 26, 1, 3, '#d8c890')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ecd8' : '#3a8a4a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'kirsehir': {
        // saz ustası: kirişte asılı dut tekneli bağlamalar (hafifçe sallanır), tezgâhta oyulmakta olan tekne ve keski, burgu kutusu;
        // firuze-krem tente (Cacabey çinisi)
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // oyulan tekne: içi açık armut gövde, yanında keski ve talaş
        for (let i = 0; i < 5; i++) {
          const hw = Math.round(4 * Math.sin(((i + 1) / 6) * Math.PI))
          rect(b, x + 2 - hw, bot - 9 - i, hw * 2 + 1, 1, '#a8683a')
          rect(b, x + 2 - hw, bot - 9 - i, 1, 1, '#d89a5a')
        }
        rect(b, x, bot - 12, 5, 2, '#5a3420')
        rect(b, x + 9, bot - 9, 6, 1, '#c8ccd4')
        rect(b, x + 9, bot - 9, 2, 1, '#6a4428')
        for (let k = 0; k < 3; k++) rect(b, x + 15 + k * 2, bot - 9, 1, 1, '#e8c890')
        // burgu kutusu
        rect(b, x + 17, bot - 12, 6, 4, '#8a5a36')
        rect(b, x + 17, bot - 12, 6, 1, '#b07a4c')
        for (let k = 0; k < 3; k++) rect(b, x + 18 + k * 2, bot - 13, 1, 1, '#f2e6cc')
        // asılı bağlamalar: armut gövde, ince uzun sap, ses deliği
        rect(b, x - 5, bot - 30, 30, 1, '#5a3c26')
        for (const [dx, col] of [[1, '#a8683a'], [11, '#8a5430']] as const) {
          const sw = Math.round(Math.sin(this.t * 0.9 + dx) * 0.6)
          const bx = x + dx + sw
          rect(b, bx + 2, bot - 29, 1, 9, '#5a3420')
          rect(b, bx + 1, bot - 29, 3, 1, '#e8dcc0')
          for (let i = 0; i < 6; i++) {
            const hw = Math.round(3 * Math.sin(((i + 1) / 7) * Math.PI))
            rect(b, bx + 2 - hw, bot - 20 + i, hw * 2 + 1, 1, col)
            rect(b, bx + 2 - hw, bot - 20 + i, 1, 1, '#e0a868')
          }
          rect(b, bx + 2, bot - 17, 1, 1, '#2e2420')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecd8' : '#3aa0a8')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'mus': {
        // kilim dokuyucu: arkada dikey tezgâhta yarısı dokunmuş kırmızı-lacivert kilim (lale motifli), mekik gidip gelir; tezgâhta
        // dürülmüş kilimler ve küpte kırmızı Muş laleleri; lale kırmızısı-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // dokuma tezgâhı: iki dikme, üst levent, gergin çözgü, dokunmuş kilim
        rect(b, x + 7, bot - 29, 1, 21, '#6a4428')
        rect(b, x + 22, bot - 29, 1, 21, '#6a4428')
        rect(b, x + 7, bot - 29, 16, 1, '#8a5a36')
        for (let k = 0; k < 7; k++) rect(b, x + 8 + k * 2, bot - 28, 1, 8, '#e8dcc4')
        rect(b, x + 8, bot - 20, 14, 9, '#b8302a')
        rect(b, x + 8, bot - 20, 14, 1, '#2e3a6a')
        rect(b, x + 8, bot - 12, 14, 1, '#2e3a6a')
        for (const lx of [x + 11, x + 18]) {
          rect(b, lx, bot - 17, 3, 2, '#f2d6a0')
          rect(b, lx + 1, bot - 15, 1, 2, '#3e6a3a')
          rect(b, lx, bot - 18, 1, 1, '#f2d6a0')
          rect(b, lx + 2, bot - 18, 1, 1, '#f2d6a0')
        }
        const sh = x + 9 + Math.round((Math.sin(this.t * 1.3) * 0.5 + 0.5) * 10)
        rect(b, sh, bot - 21, 3, 1, '#c8a060')
        // dürülmüş kilimler
        for (const [dx, col] of [[-3, '#b8302a'], [1, '#2e3a6a']] as const) {
          rect(b, x + dx, bot - 12, 4, 4, col)
          rect(b, x + dx, bot - 12, 4, 1, '#f2d6a0')
          rect(b, x + dx + 1, bot - 11, 2, 2, 'rgba(255,240,220,0.35)')
        }
        // küpte laleler
        rect(b, x - 3, bot - 16, 5, 4, '#b8744a')
        rect(b, x - 3, bot - 16, 1, 4, '#dc9a68')
        for (const [dx, h] of [[-2, 5], [0, 7], [2, 5]] as const) {
          rect(b, x + dx, bot - 16 - h, 1, h, '#4a7a34')
          rect(b, x + dx - 1, bot - 18 - h, 3, 2, '#d8302a')
          rect(b, x + dx - 1, bot - 18 - h, 1, 1, '#f46a50')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecd8' : '#c8302a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'kilis': {
        // tavacı: kemerli taş fırının ağzında köz (nabız gibi), tezgâhta bakır tavada kıymalı tava kebabı (köfte dilimleri, domates,
        // sivri biber) ve buğusu, yanında üst üste bakır tavalar; bakır-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // taş fırın
        rect(b, x + 13, bot - 22, 11, 14, '#dccaa4')
        rect(b, x + 13, bot - 22, 2, 14, '#f6e6c4')
        rect(b, x + 22, bot - 22, 2, 14, '#ae9a7c')
        disc(b, x + 18, bot - 22, 5, '#dccaa4', true)
        rect(b, x + 16, bot - 15, 5, 5, '#2e2224')
        disc(b, x + 18, bot - 15, 2, '#2e2224', true)
        const p = 0.5 + 0.5 * Math.sin(this.t * 2.2)
        rect(b, x + 16, bot - 12, 5, 2, p > 0.5 ? '#ff9a3a' : '#e8642a')
        rect(b, x + 17, bot - 13, 3, 1, `rgba(255,210,120,${(0.4 + 0.5 * p).toFixed(2)})`)
        // bakır tava ve kebap
        rect(b, x - 3, bot - 11, 14, 3, '#b8642e')
        rect(b, x - 3, bot - 11, 14, 1, '#e8945a')
        rect(b, x - 5, bot - 10, 2, 1, '#8a4a22')
        rect(b, x + 11, bot - 10, 2, 1, '#8a4a22')
        for (let k = 0; k < 5; k++) {
          rect(b, x - 2 + k * 3, bot - 13, 2, 2, k % 2 ? '#c8302a' : '#7a3e22')
          rect(b, x - 2 + k * 3, bot - 13, 1, 1, k % 2 ? '#f0604a' : '#a85a34')
        }
        rect(b, x + 1, bot - 14, 4, 1, '#5a9a3a')
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.5 + i / 2) % 1
          rect(b, x + 1 + i * 4 + Math.round(Math.sin(k * 6 + i) * 1.2), bot - 17 - Math.round(k * 8), 2, 2, `rgba(244,238,230,${(0.5 * (1 - k)).toFixed(2)})`)
        }
        // üst üste tavalar (kirişte asılı)
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        for (const [dx, r] of [[0, 4], [7, 3]] as const) {
          rect(b, x + dx + r, bot - 27, 1, 2, '#6a4a30')
          disc(b, x + dx + r, bot - 22, r, '#b8642e')
          disc(b, x + dx + r - 1, bot - 23, r - 1, '#d88a50')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecd4' : '#c8762a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'yalova': {
        // fideci: tezgâhta sıra sıra saksıda fide ve çiçek (karanfil, kasımpatı, petunya), kovada kesme çiçek demeti (hafifçe
        // salınır), sulama kabının ağzından damla düşer; kirişte asılı sepetten sarkan sardunya; çiçek pembesi-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        const FLW = ['#e8463a', '#f2c040', '#f06a9a', '#f4f0ea']
        for (let k = 0; k < 4; k++) {
          const px = x - 3 + k * 4
          rect(b, px, bot - 11, 3, 3, '#b8643a')
          rect(b, px, bot - 11, 1, 3, '#dc8a5a')
          rect(b, px - 1, bot - 12, 5, 1, '#9a4e2e')
          rect(b, px + 1, bot - 15, 1, 3, '#3e7a36')
          rect(b, px, bot - 14, 1, 1, '#4e8a40')
          rect(b, px, bot - 17, 3, 2, FLW[k])
          rect(b, px, bot - 17, 1, 1, '#ffffff')
        }
        // kovada kesme çiçek
        rect(b, x + 13, bot - 14, 6, 6, '#8a929a')
        rect(b, x + 13, bot - 14, 2, 6, '#b4bcc4')
        rect(b, x + 12, bot - 15, 8, 1, '#6a727a')
        const sw = Math.round(Math.sin(this.t * 1.2) * 0.7)
        for (const [dx, h, col] of [[14, 7, '#f2c040'], [16, 9, '#e8463a'], [18, 6, '#f06a9a']] as const) {
          rect(b, x + dx + sw, bot - 15 - h, 1, h, '#3e7a36')
          rect(b, x + dx - 1 + sw, bot - 17 - h, 3, 2, col)
          rect(b, x + dx - 1 + sw, bot - 17 - h, 1, 1, '#fff4e0')
        }
        // sulama kabı ve damla
        rect(b, x + 20, bot - 12, 5, 4, '#3a8a6a')
        rect(b, x + 20, bot - 12, 1, 4, '#5aaa88')
        rect(b, x + 25, bot - 13, 2, 1, '#3a8a6a')
        rect(b, x + 27, bot - 14, 1, 1, '#3a8a6a')
        const dk = (this.t * 1.1) % 1
        rect(b, x + 27, bot - 13 + Math.round(dk * 5), 1, 1, `rgba(150,210,230,${(0.9 * (1 - dk)).toFixed(2)})`)
        // asılı sepette sardunya
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        const hs = Math.round(Math.sin(this.t * 0.9) * 0.6)
        rect(b, x + 4 + hs, bot - 27, 1, 3, '#c8b48a')
        rect(b, x + 1 + hs, bot - 24, 7, 3, '#b08a54')
        rect(b, x + 1 + hs, bot - 24, 7, 1, '#d4ae74')
        for (let k = 0; k < 4; k++) {
          rect(b, x + 1 + k * 2 + hs, bot - 26 + (k % 2), 2, 2, '#4e8a40')
          rect(b, x + 1 + k * 2 + hs, bot - 21 + (k % 2) * 2, 1, 2, '#3e7a36')
          rect(b, x + 1 + k * 2 + hs, bot - 27 + (k % 2), 1, 1, '#e8463a')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecdc' : '#e8708e')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'bartin': {
        // Amasra salatacısı: tezgâhta ahşap kâsede mor lahana, havuç, roka ve marul salatası; kasada roka ve tere demetleri,
        // zeytinyağı şişesi ve yarım limon; kirişte asılı Amasra oyması ahşap kepçeler (hafifçe sallanır); kırmızı-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // salata kâsesi
        for (let i = 0; i < 5; i++) {
          const hw = 7 - Math.round(i * i * 0.3)
          rect(b, x + 4 - hw, bot - 13 + i, hw * 2 + 1, 1, i === 0 ? '#c8945a' : '#a8703e')
        }
        rect(b, x - 3, bot - 13, 3, 1, '#d8a868')
        for (let k = 0; k < 7; k++) {
          const lx = x - 2 + k * 2
          rect(b, lx, bot - 15 - (k % 2), 2, 2, ['#8a3a8a', '#5aa040', '#f08a2a', '#7ac04a', '#a84aa0', '#e87a2a', '#4e9a3a'][k])
        }
        rect(b, x + 1, bot - 17, 2, 1, '#9ad05a')
        // yeşillik kasası
        rect(b, x + 13, bot - 12, 8, 4, '#a07a50')
        rect(b, x + 13, bot - 12, 8, 1, '#c49a6a')
        for (let k = 0; k < 4; k++) {
          rect(b, x + 13 + k * 2, bot - 16 + (k % 2), 1, 4, '#3e8a3a')
          rect(b, x + 13 + k * 2, bot - 17 + (k % 2), 2, 2, k % 2 ? '#5aaa48' : '#4a9a3e')
        }
        // zeytinyağı şişesi, limon
        rect(b, x + 22, bot - 15, 3, 7, '#9aa83a')
        rect(b, x + 22, bot - 15, 1, 7, '#c8d460')
        rect(b, x + 23, bot - 17, 1, 2, '#6a5a3a')
        rect(b, x + 9, bot - 10, 3, 2, '#f2d84a')
        rect(b, x + 9, bot - 10, 3, 1, '#fff4a0')
        // asılı ahşap kepçeler
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        for (const dx of [0, 6, 12, 18]) {
          const s2 = Math.round(Math.sin(this.t * 1.1 + dx) * 0.6)
          const lx = x + dx + s2
          rect(b, lx + 1, bot - 27, 1, 6, '#c8945a')
          rect(b, lx, bot - 21, 3, 3, '#b07a44')
          rect(b, lx, bot - 21, 1, 2, '#dcae72')
          rect(b, lx + 1, bot - 20, 1, 1, '#7a4e2a')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecdc' : '#d8463a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'kirikkale': {
        // tornacı: tezgâhta küçük torna (aynası döner, kesiciden kıvılcım ve kıvrık talaş sıçrar), mengene ve yağdanlık; kirişte
        // halkalı dişli çark anahtarlıkları sallanır; çelik mavisi-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#4a4448')
        rect(b, x - 4, bot - 8, 26, 1, '#7a7478')
        // torna: gövde, fener mili kutusu, ayna, iş parçası, punta
        rect(b, x - 3, bot - 10, 18, 2, '#3a5a7a')
        rect(b, x - 3, bot - 10, 18, 1, '#5a7a9a')
        rect(b, x - 3, bot - 17, 5, 7, '#3a5a7a')
        rect(b, x - 3, bot - 17, 1, 7, '#6a8aaa')
        disc(b, x + 4, bot - 14, 3, '#8a8e98')
        const sp = this.t * 9
        rect(b, x + 4 + Math.round(Math.cos(sp) * 2), bot - 14 + Math.round(Math.sin(sp) * 2), 1, 1, '#2e2a30')
        rect(b, x + 4 - Math.round(Math.cos(sp) * 2), bot - 14 - Math.round(Math.sin(sp) * 2), 1, 1, '#2e2a30')
        rect(b, x + 7, bot - 15, 6, 2, '#c8ccd4')
        rect(b, x + 7, bot - 15, 6, 1, '#f0f2f6')
        rect(b, x + 13, bot - 16, 3, 6, '#3a5a7a')
        rect(b, x + 9, bot - 12, 2, 2, '#5a5458')
        // kıvılcım ve talaş
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 1.6 + i / 3) % 1
          const sx = x + 10 - Math.round(k * 7) - i
          const sy = bot - 13 - Math.round(Math.sin(k * Math.PI) * 6) + Math.round(k * 4)
          rect(b, sx, sy, 1, 1, k < 0.5 ? '#ffe08a' : `rgba(255,140,60,${(1 - k).toFixed(2)})`)
        }
        rect(b, x + 9, bot - 9, 3, 1, '#d8b878')
        rect(b, x + 12, bot - 10, 1, 1, '#d8b878')
        // mengene ve yağdanlık
        rect(b, x + 18, bot - 12, 6, 4, '#5a6a7a')
        rect(b, x + 18, bot - 12, 6, 1, '#8a9aaa')
        rect(b, x + 20, bot - 14, 2, 2, '#3a4048')
        rect(b, x + 16, bot - 11, 2, 3, '#c8402a')
        rect(b, x + 15, bot - 13, 1, 2, '#9a9aa2')
        // kirişte dişli anahtarlıklar
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        for (const dx of [1, 8, 15, 21]) {
          const s2 = Math.round(Math.sin(this.t * 1.3 + dx) * 0.7)
          const gx = x + dx + s2
          rect(b, gx, bot - 27, 1, 3, '#c8a040')
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + this.t * 0.4
            rect(b, gx + Math.round(Math.cos(a) * 3), bot - 21 + Math.round(Math.sin(a) * 3), 1, 1, '#8a8e98')
          }
          disc(b, gx, bot - 21, 2, '#b4b8c2')
          rect(b, gx, bot - 21, 1, 1, '#3e3a40')
          rect(b, gx - 1, bot - 23, 1, 1, '#f0f2f6')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecdc' : '#3a5a7a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'sirnak': {
        // Şal Şapik dokumacısı: dar dokuma tezgâhında tiftik yününden çizgili şerit kumaş (mekik gidip gelir), kirişte asılı
        // kahve-bej çizgili şal û şapik ceketi ve kuşak (sallanır), tezgâhta dürülmüş top kumaş ve yün yumakları; kızıl-krem tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4a')
        // dar tezgâh: iki dikme, gergin çözgü, dokunmuş şerit
        rect(b, x + 13, bot - 26, 1, 18, '#6a4428')
        rect(b, x + 23, bot - 26, 1, 18, '#6a4428')
        rect(b, x + 13, bot - 26, 11, 1, '#8a5a36')
        for (let k = 0; k < 5; k++) rect(b, x + 15 + k * 2, bot - 25, 1, 6, '#e8dcc4')
        for (let i = 0; i < 9; i++) rect(b, x + 15, bot - 19 + i, 8, 1, i % 3 === 0 ? '#6a4a34' : i % 3 === 1 ? '#c8b08a' : '#9a7a58')
        const sh = x + 14 + Math.round((Math.sin(this.t * 1.4) * 0.5 + 0.5) * 7)
        rect(b, sh, bot - 20, 3, 1, '#c8a060')
        // top kumaş ve yumaklar
        for (const [dx, col] of [[-3, '#8a6a4a'], [2, '#c8b08a']] as const) {
          rect(b, x + dx, bot - 12, 5, 4, col)
          rect(b, x + dx, bot - 12, 5, 1, '#f2e2c4')
          rect(b, x + dx + 1, bot - 11, 1, 3, 'rgba(60,40,30,0.35)')
        }
        disc(b, x + 9, bot - 10, 2, '#c83a2a')
        disc(b, x + 9, bot - 10, 1, '#e86a4a')
        // asılı şal û şapik: kısa ceket ve uzun kuşak
        rect(b, x - 5, bot - 28, 18, 1, '#5a3c26')
        const s2 = Math.round(Math.sin(this.t * 0.9) * 0.6)
        for (let i = 0; i < 9; i++) {
          const w = i < 3 ? 9 : 7
          rect(b, x - 3 + s2 + (9 - w) / 2, bot - 27 + i, w, 1, i % 2 ? '#7a5a40' : '#9a7a56')
        }
        rect(b, x - 4 + s2, bot - 26, 1, 5, '#7a5a40')
        rect(b, x + 6 + s2, bot - 26, 1, 5, '#7a5a40')
        rect(b, x + 1 + s2, bot - 27, 1, 9, '#5a3c2a')
        rect(b, x + 9 + s2, bot - 27, 2, 12, '#c83a2a')
        rect(b, x + 9 + s2, bot - 27, 1, 12, '#e86a4a')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecdc' : '#c83a2a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'atina': {
        // Plaka'nın zeytinci tezgâhı: tahta kâselerde yeşil ve mor zeytin, altın yeşili zeytinyağı şişeleri ve teneke, kirişte
        // sallanan zeytin dalı; Ege mavisi-beyaz çizgili tente
        rect(b, x - 4, bot - 8, 26, 8, '#8a6440')
        rect(b, x - 4, bot - 8, 26, 1, '#b08660')
        rect(b, x - 4, bot - 5, 26, 1, 'rgba(60,40,24,0.35)')
        // zeytin kâseleri
        for (const [dx, col, lit] of [[-3, '#7e9a3a', '#b4c860'], [5, '#4a2a4a', '#8a5a8a']] as const) {
          for (let i = 0; i < 3; i++) rect(b, x + dx + i, bot - 11 + i, 7 - i * 2, 1, i === 0 ? '#c8945a' : '#a8703e')
          for (let k = 0; k < 4; k++) rect(b, x + dx + k * 2 - (k > 2 ? 1 : 0), bot - 13 + (k % 2), 2, 2, k % 2 ? col : lit)
          rect(b, x + dx + 1, bot - 13, 1, 1, '#fff8e0')
        }
        // zeytinyağı şişeleri ve teneke
        for (const dx of [13, 16]) {
          rect(b, x + dx, bot - 15, 2, 7, '#a8b440')
          rect(b, x + dx, bot - 15, 1, 7, '#d4dc70')
          rect(b, x + dx, bot - 17, 1, 2, '#6a5a3a')
        }
        rect(b, x + 19, bot - 13, 4, 5, '#c8b070')
        rect(b, x + 19, bot - 12, 4, 2, '#2a6ab8')
        rect(b, x + 19, bot - 13, 1, 5, '#ecd8a0')
        // kirişte zeytin dalı
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        for (const dx of [2, 13]) {
          const s2 = Math.round(Math.sin(this.t * 1.1 + dx) * 0.6)
          for (let i = 0; i < 6; i++) rect(b, x + dx + s2 + (i % 2 ? 1 : -1), bot - 27 + i, 2, 1, i % 2 ? '#7a9a4a' : '#a4b878')
          rect(b, x + dx + s2, bot - 27, 1, 7, '#6a5034')
          rect(b, x + dx + s2 + 1, bot - 21, 1, 1, '#4a2a4a')
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6f2ea' : '#2a6ab8')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'roma': {
        // gelato arabası: tekerlekli pastel araba, cam altında renk renk dondurma tepeleri, külah yığını; üstünde pembe-krem
        // çizgili şemsiye, ucunda flama sallanır
        rect(b, x - 2, bot - 13, 24, 9, '#f2c4c8')
        rect(b, x - 2, bot - 13, 24, 1, '#fff0f0')
        rect(b, x - 2, bot - 13, 2, 9, '#fbe0e0')
        rect(b, x + 20, bot - 13, 2, 9, '#c8949a')
        rect(b, x + 2, bot - 10, 16, 3, '#e8a0aa')
        for (let k = 0; k < 4; k++) rect(b, x + 3 + k * 4, bot - 9, 2, 1, '#fff8f0')
        // tekerlekler
        for (const dx of [2, 17]) {
          disc(b, x + dx, bot - 3, 3, '#4a3a3a')
          disc(b, x + dx, bot - 3, 1, '#c8b49a')
        }
        // cam vitrin ve dondurma tepeleri
        rect(b, x - 1, bot - 18, 22, 5, 'rgba(220,240,250,0.55)')
        rect(b, x - 1, bot - 18, 22, 1, '#ffffff')
        const scoops = ['#bcd88a', '#f6b4c4', '#fff2c8', '#8a5a3a', '#f2d26a']
        scoops.forEach((col, k) => {
          disc(b, x + 2 + k * 4, bot - 14, 2, col)
          rect(b, x + 1 + k * 4, bot - 15, 1, 1, '#ffffff')
        })
        // külah yığını
        for (let i = 0; i < 3; i++) {
          rect(b, x + 23, bot - 13 - i * 2, 3, 2, '#d8a058')
          rect(b, x + 24, bot - 11 - i * 2, 1, 1, '#a8703a')
        }
        // şemsiye
        rect(b, x + 10, bot - 30, 1, 12, '#8a8a8a')
        for (let i = 0; i < 5; i++) {
          const w = 6 + i * 4
          for (let k = 0; k < w; k++) rect(b, x + 10 - w / 2 + k, bot - 34 + i, 1, 1, Math.floor((k / w) * 6) % 2 ? '#fff4ec' : '#e87a96')
        }
        rect(b, x - 7, bot - 30, 34, 1, 'rgba(60,30,40,0.3)')
        const fl = Math.round(Math.sin(this.t * 2.2) * 1)
        rect(b, x + 10, bot - 37, 1, 3, '#8a8a8a')
        rect(b, x + 11, bot - 37 + (fl > 0 ? 1 : 0), 3, 1, '#3a8a4a')
        rect(b, x + 11, bot - 36, 3, 1, '#f6f2ea')
        rect(b, x + 11, bot - 35 - (fl < 0 ? 1 : 0), 3, 1, '#c83a2a')
        break
      }
      case 'paris': {
        // boulangerie tezgâhı: hasır sepetlerde dik baget, tepside sıra sıra altın kruvasan, cam fanusta pain au chocolat;
        // kirişte sallanan kâğıt torba; lacivert-krem çizgili tente
        rect(b, x - 4, bot - 8, 26, 8, '#7a5a3e')
        rect(b, x - 4, bot - 8, 26, 1, '#a07a56')
        rect(b, x - 4, bot - 5, 26, 1, 'rgba(60,40,24,0.35)')
        // baget sepeti
        rect(b, x - 3, bot - 13, 7, 5, '#c8a060')
        for (let i = 0; i < 3; i++) rect(b, x - 3, bot - 12 + i * 2, 7, 1, '#a07a40')
        for (const [dx, h] of [[-2, 9], [0, 11], [2, 8]] as const) {
          rect(b, x + dx, bot - 12 - h, 2, h, '#d89a4a')
          rect(b, x + dx, bot - 12 - h, 1, h, '#f0c070')
          for (let k = 2; k < h; k += 3) rect(b, x + dx + 1, bot - 12 - h + k, 1, 1, '#a86a2a')
        }
        // kruvasan tepsisi
        rect(b, x + 6, bot - 9, 11, 1, '#9a7a5a')
        for (const dx of [6, 10, 14]) {
          rect(b, x + dx, bot - 11, 3, 2, '#e0a04e')
          rect(b, x + dx + 1, bot - 12, 2, 1, '#f0c070')
          rect(b, x + dx, bot - 10, 1, 1, '#a86a2a')
          rect(b, x + dx + 3, bot - 10, 1, 1, '#c8843a')
        }
        // cam fanus
        rect(b, x + 18, bot - 15, 6, 7, 'rgba(220,236,244,0.55)')
        rect(b, x + 18, bot - 15, 6, 1, '#ffffff')
        rect(b, x + 19, bot - 11, 4, 2, '#c88a4a')
        rect(b, x + 20, bot - 11, 2, 1, '#4a2a1e')
        // kirişte kâğıt torba
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        const s2 = Math.round(Math.sin(this.t * 1.2) * 0.6)
        rect(b, x + 10 + s2, bot - 27, 1, 3, '#5a3c26')
        rect(b, x + 8 + s2, bot - 24, 5, 6, '#e8d4ac')
        rect(b, x + 8 + s2, bot - 24, 1, 6, '#f6e6c4')
        rect(b, x + 9 + s2, bot - 22, 3, 1, '#2e4e96')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6ecdc' : '#2e4e96')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'amsterdam': {
        // stroopwafel tezgâhı: sıcak demir kalıp, tepside üst üste dizili gofretler, karamel kavanozu, yanında kova dolusu lale;
        // turuncu-beyaz çizgili tente
        rect(b, x - 4, bot - 8, 26, 8, '#5e4432')
        rect(b, x - 4, bot - 8, 26, 1, '#8a6a4e')
        // gofret kalıbı: iki demir plaka, aradan buhar
        rect(b, x - 3, bot - 11, 8, 3, '#3a3a40')
        rect(b, x - 3, bot - 11, 8, 1, '#6a6a72')
        rect(b, x - 2, bot - 13, 6, 2, '#2a2a30')
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.5 + i / 2) % 1
          disc(b, x + 1 + Math.round(Math.sin(k * 6 + i) * 1.5), bot - 14 - Math.round(k * 9), 1 + Math.round(k * 2), `rgba(250,248,244,${(0.55 * (1 - k)).toFixed(2)})`)
        }
        // gofret yığını
        for (let i = 0; i < 5; i++) {
          rect(b, x + 7, bot - 9 - i * 2, 7, 1, '#d8a050')
          rect(b, x + 7, bot - 10 - i * 2, 7, 1, i % 2 ? '#a8541e' : '#b8642a')
          rect(b, x + 7, bot - 9 - i * 2, 2, 1, '#f0c070')
        }
        rect(b, x + 8, bot - 19, 5, 1, '#e8b060')
        // karamel kavanozu
        rect(b, x + 15, bot - 13, 4, 5, '#c0661e')
        rect(b, x + 15, bot - 13, 1, 5, '#e08a3a')
        rect(b, x + 15, bot - 14, 4, 1, '#f4ece0')
        // lale kovası
        rect(b, x + 20, bot - 12, 5, 4, '#8a9aa8')
        rect(b, x + 20, bot - 12, 1, 4, '#b8c4ce')
        for (const [dx, col] of [[20, '#d8384a'], [22, '#f2c84a'], [24, '#e874a0']] as const) {
          rect(b, x + dx + 0, bot - 17, 1, 5, '#4e7a34')
          rect(b, x + dx, bot - 19, 2, 2, col)
        }
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6f2ea' : '#e8762a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'prag': {
        // trdelník tezgâhı: kor üstünde dönen şişlere sarılı hamur boruları (sarmal izi döner), tepside şekerli ve dolgulu
        // trdelník; kırmızı-beyaz çizgili tente
        rect(b, x - 4, bot - 8, 26, 8, '#6a4630')
        rect(b, x - 4, bot - 8, 26, 1, '#8e6a4a')
        // kor ızgarası
        rect(b, x - 3, bot - 11, 14, 3, '#3a2a26')
        for (let k = 0; k < 6; k++) rect(b, x - 2 + k * 2, bot - 10, 1, 1, (Math.floor(this.t * 5) + k) % 3 ? '#e8682a' : '#ffc060')
        // dönen şişler
        for (const [dy, ph] of [[-15, 0], [-20, 1.3]] as const) {
          rect(b, x - 4, bot + dy + 1, 16, 1, '#8a8a90')
          rect(b, x - 1, bot + dy - 1, 10, 4, '#c8843a')
          rect(b, x - 1, bot + dy - 1, 10, 1, '#e8a85a')
          const sh = Math.floor((this.t * 4 + ph) % 3)
          for (let k = 0; k < 4; k++) rect(b, x + sh + k * 3 - 1, bot + dy, 1, 2, '#8a4e1e')
          for (let k = 0; k < 3; k++) rect(b, x + k * 3 + 1, bot + dy - 1, 1, 1, '#fbf0d8')
        }
        // tepside trdelník: biri kremli
        for (const dx of [13, 18]) {
          rect(b, x + dx, bot - 14, 4, 6, '#c8843a')
          rect(b, x + dx, bot - 14, 1, 6, '#e8a85a')
          rect(b, x + dx + 1, bot - 12, 2, 1, '#8a4e1e')
          rect(b, x + dx + 1, bot - 10, 2, 1, '#8a4e1e')
        }
        disc(b, x + 20, bot - 15, 2, '#fbf6ea')
        rect(b, x + 20, bot - 17, 1, 1, '#e0384a')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6f2ea' : '#c8402e')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'viyana': {
        // Konditorei tezgâhı: cam vitrinde Sachertorte ve dilimleri, krem şantili fincan, üç katlı pasta standı; kirişte
        // sallanan altın zil; kırmızı-beyaz-kırmızı tente
        rect(b, x - 4, bot - 8, 26, 8, '#7a5636')
        rect(b, x - 4, bot - 8, 26, 1, '#a07a50')
        // vitrinde bütün Sachertorte
        rect(b, x - 2, bot - 18, 13, 10, 'rgba(220,236,244,0.5)')
        rect(b, x - 2, bot - 18, 13, 1, '#ffffff')
        rect(b, x, bot - 12, 9, 4, '#3a2018')
        rect(b, x, bot - 12, 9, 1, '#5a3424')
        rect(b, x, bot - 10, 9, 1, '#e88a2a')
        rect(b, x + 4, bot - 13, 2, 1, '#e8b84a')
        // dilim ve krem
        rect(b, x + 13, bot - 11, 5, 3, '#3a2018')
        rect(b, x + 13, bot - 10, 5, 1, '#e88a2a')
        for (let i = 0; i < 3; i++) rect(b, x + 13 + i, bot - 12 - i, 5 - i * 2 + 2, 1, '#2e1810')
        disc(b, x + 19, bot - 10, 1, '#fbf6ea')
        // fincan
        rect(b, x + 20, bot - 12, 4, 4, '#f4f0e8')
        rect(b, x + 24, bot - 11, 1, 2, '#f4f0e8')
        rect(b, x + 20, bot - 13, 4, 1, '#fbf6ea')
        // altın zil
        rect(b, x - 5, bot - 28, 30, 1, '#5a3c26')
        const sw = Math.round(Math.sin(this.t * 1.6) * 1)
        rect(b, x + 10 + sw, bot - 27, 1, 2, '#5a3c26')
        rect(b, x + 9 + sw, bot - 25, 3, 3, '#e8b84a')
        rect(b, x + 9 + sw, bot - 25, 1, 3, '#fbe090')
        rect(b, x + 10 + sw, bot - 22, 1, 1, '#a8781e')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i === 3 || i === 4 ? '#f6f2ea' : '#c8323a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'barselona': {
        // xurrería arabası: iki tekerlekli krem araba, kızgın yağ tavasında kabarcıklar, tepside yıldız yivli altın churros,
        // fincanda koyu sıcak çikolata; sarı-kırmızı çizgili tente
        rect(b, x - 4, bot - 12, 26, 8, '#f0e2c4')
        rect(b, x - 4, bot - 12, 3, 8, '#fff4dc')
        rect(b, x - 4, bot - 12, 26, 1, '#fff4dc')
        rect(b, x - 4, bot - 9, 26, 1, '#c8323a')
        rect(b, x - 4, bot - 5, 26, 1, '#c8a878')
        for (const dx of [1, 17]) {
          disc(b, x + dx, bot - 3, 3, '#4a3428')
          disc(b, x + dx, bot - 3, 1, '#e8b84a')
        }
        // yağ tavası: kabarcıklar ve buhar
        rect(b, x - 3, bot - 15, 10, 3, '#3a3438')
        rect(b, x - 2, bot - 15, 8, 1, '#e8a83a')
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 1.4 + i / 3) % 1
          rect(b, x - 1 + i * 3, bot - 16 - Math.round(k * 2), 1, 1, `rgba(255,232,170,${(1 - k).toFixed(2)})`)
        }
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.5 + i / 2) % 1
          disc(b, x + 2 + Math.round(Math.sin(k * 6 + i) * 1.5), bot - 18 - Math.round(k * 9), 1 + Math.round(k * 2), `rgba(250,246,238,${(0.5 * (1 - k)).toFixed(2)})`)
        }
        // churros: yivli altın çubuklar, üstünde şeker
        rect(b, x + 8, bot - 13, 11, 1, '#9a7a5a')
        for (let i = 0; i < 3; i++) {
          rect(b, x + 8, bot - 15 - i * 2, 11, 2, '#d8943a')
          rect(b, x + 8, bot - 15 - i * 2, 11, 1, '#f2c26a')
          for (let k = 0; k < 4; k++) rect(b, x + 9 + k * 3 + (i % 2), bot - 15 - i * 2, 1, 1, '#fbf2dc')
        }
        // sıcak çikolata
        rect(b, x + 19, bot - 16, 3, 4, '#f8f4ec')
        rect(b, x + 22, bot - 15, 1, 2, '#f8f4ec')
        rect(b, x + 19, bot - 16, 3, 1, '#4a2418')
        rect(b, x - 6, bot - 31, 1, 19, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 19, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#c8323a' : '#f2c232')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'lizbon': {
        // pastelaria tezgâhı: önü mavi-beyaz azulejo çinili, tepside fırından yeni çıkmış pastel de nata (kıtır kenar, yanık
        // lekeli muhallebi), tarçın serpme kutusu, fincanda bica; mavi-beyaz tente
        rect(b, x - 4, bot - 9, 26, 9, '#f4f0e6')
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 2; j++) {
            const tx = x - 3 + i * 4
            const ty = bot - 8 + j * 4
            rect(b, tx, ty, 3, 3, '#f8f6f0')
            rect(b, tx + 1, ty, 1, 3, '#2e5aa8')
            rect(b, tx, ty + 1, 3, 1, '#2e5aa8')
            rect(b, tx + 1, ty + 1, 1, 1, '#f2c84a')
          }
        rect(b, x - 5, bot - 10, 28, 2, '#8a5a36')
        rect(b, x - 5, bot - 10, 28, 1, '#b4825a')
        // tepside pastéis
        rect(b, x - 2, bot - 11, 17, 1, '#a8a8b0')
        for (const [dx, dy] of [[0, 0], [4, 0], [8, 0], [12, 0], [2, -3], [6, -3], [10, -3]] as const) {
          disc(b, x + dx, bot - 13 + dy, 2, '#c87a2a')
          disc(b, x + dx, bot - 13 + dy, 1, '#f8d47a')
          rect(b, x + dx - 1 + ((dx / 2) % 2), bot - 14 + dy, 1, 1, '#7a3e1a')
        }
        // tarçın kutusu ve bica
        rect(b, x + 15, bot - 16, 3, 5, '#ece6da')
        rect(b, x + 15, bot - 17, 3, 1, '#9a9aa4')
        rect(b, x + 16, bot - 14, 1, 2, '#a8643a')
        rect(b, x + 19, bot - 13, 3, 3, '#f8f4ec')
        rect(b, x + 22, bot - 12, 1, 1, '#f8f4ec')
        rect(b, x + 18, bot - 11, 5, 1, '#e8e2d6')
        rect(b, x + 19, bot - 13, 3, 1, '#5a3420')
        const k = (this.t * 0.6) % 1
        rect(b, x + 20 + Math.round(Math.sin(k * 6) * 1), bot - 15 - Math.round(k * 6), 1, 2, `rgba(250,246,238,${(0.6 * (1 - k)).toFixed(2)})`)
        rect(b, x - 6, bot - 31, 1, 21, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 21, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f6f2ea' : '#2e5aa8')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'buenosaires': {
        // alfajor kioskosu: koyu yeşil tahta tezgâh, fileteado kıvrımlı kenar, üst üste dizili çikolatalı alfajorlar, cam
        // kavanozda dulce de leche, oyma mate kabağı ve gümüş bombilla; gök mavisi-beyaz çizgili tente
        rect(b, x - 4, bot - 9, 26, 9, '#2e5a46')
        rect(b, x - 4, bot - 9, 3, 9, '#4a7e62')
        rect(b, x - 4, bot - 10, 26, 1, '#e8c46a')
        for (let i = 0; i < 4; i++) {
          rect(b, x - 1 + i * 6, bot - 7, 3, 1, '#e8c46a')
          rect(b, x + i * 6, bot - 6, 1, 2, '#d83a3a')
          rect(b, x + 1 + i * 6, bot - 4, 2, 1, '#e8c46a')
        }
        // alfajor yığını: çikolata, dulce de leche bandı
        for (let i = 0; i < 3; i++) {
          rect(b, x - 2, bot - 13 - i * 3, 8, 2, '#5a3422')
          rect(b, x - 2, bot - 13 - i * 3, 8, 1, '#7a4a30')
          rect(b, x - 1, bot - 11 - i * 3, 6, 1, '#d89a4a')
        }
        rect(b, x + 7, bot - 13, 8, 2, '#5a3422')
        rect(b, x + 8, bot - 11, 6, 1, '#d89a4a')
        rect(b, x + 7, bot - 13, 8, 1, '#f4ece0')
        // dulce de leche kavanozu
        rect(b, x + 16, bot - 16, 5, 6, 'rgba(220,236,240,0.7)')
        rect(b, x + 16, bot - 14, 5, 4, '#c8843a')
        rect(b, x + 16, bot - 17, 5, 1, '#d83a3a')
        // mate kabağı ve bombilla
        disc(b, x + 11, bot - 17, 2.6, '#8a5a34')
        rect(b, x + 9, bot - 20, 5, 1, '#c8c4bc')
        rect(b, x + 12, bot - 24, 1, 5, '#d8d4cc')
        rect(b, x + 10, bot - 18, 2, 1, '#b4844a')
        rect(b, x - 6, bot - 31, 1, 21, '#4a3a30')
        rect(b, x + 25, bot - 31, 1, 21, '#4a3a30')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#fbf8f0' : '#74acdf')
        rect(b, x + 7, bot - 33, 3, 1, '#f2c84a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'newyork': {
        // bagel arabası: gümüş paslanmaz tezgâh, camlı vitrinde susamlı ve haşhaşlı bageller, yanında kahve kabı; sarı-mavi
        // şemsiye, iki tekerlek
        rect(b, x - 4, bot - 12, 26, 9, '#c8ccd4')
        rect(b, x - 4, bot - 12, 26, 1, '#eef0f4')
        rect(b, x - 4, bot - 12, 2, 9, '#e4e8ee')
        rect(b, x + 20, bot - 12, 2, 9, '#8a8e98')
        for (const d of [0, 17]) {
          disc(b, x + d, bot - 2, 2, '#2a2a2e')
          disc(b, x + d, bot - 2, 1, '#9a9ea8')
        }
        rect(b, x - 2, bot - 19, 16, 7, 'rgba(210,230,240,0.55)')
        rect(b, x - 2, bot - 19, 16, 1, '#eef0f4')
        for (const [dx, dy] of [[0, 0], [5, 0], [10, 0], [2.5, -3], [7.5, -3]] as const) {
          disc(b, x + dx + 1, bot - 14 + dy, 2, '#c8803a')
          disc(b, x + dx + 1, bot - 14 + dy, 0.8, '#5a3a24')
          rect(b, x + dx, bot - 16 + dy, 1, 1, (dx / 2.5) % 2 ? '#2a2224' : '#f8ecc8')
        }
        rect(b, x + 16, bot - 18, 4, 6, '#3a3a40')
        rect(b, x + 16, bot - 18, 1, 6, '#6a6a72')
        rect(b, x + 17, bot - 20, 2, 2, '#c8323a')
        const k = (this.t * 0.6) % 1
        rect(b, x + 18 + Math.round(Math.sin(k * 6)), bot - 22 - Math.round(k * 6), 1, 2, `rgba(250,246,238,${(0.6 * (1 - k)).toFixed(2)})`)
        rect(b, x + 9, bot - 33, 1, 14, '#6a6a72')
        for (let i = 0; i < 4; i++) rect(b, x - 4 + i * 2, bot - 33 - i, 28 - i * 4, 1, i % 2 ? '#2e6ab8' : '#f2c232')
        for (let i = 0; i < 7; i++) rect(b, x - 4 + i * 4, bot - 32, 4, 2, i % 2 ? '#2e6ab8' : '#f2c232')
        break
      }
      case 'bangkok': {
        // mangolu pirinç arabası: paslanmaz çelik tezgâh, camlı vitrinde dizili altın sarısı mangolar, buharda yapışkan pirinç
        // sepeti (huad), muz yaprağı tabaklar; tepede kızıl-beyaz dilimli koca sokak şemsiyesi
        rect(b, x - 4, bot - 10, 26, 8, '#b4bcc4')
        rect(b, x - 4, bot - 10, 26, 1, '#e4eaf0')
        rect(b, x - 4, bot - 4, 26, 1, '#8a929a')
        for (const d of [-1, 19]) {
          disc(b, x + d, bot - 2, 2, '#2a2a2e')
          disc(b, x + d, bot - 2, 0.8, '#9a9ea8')
        }
        // camlı vitrin ve mangolar
        rect(b, x - 2, bot - 18, 15, 8, 'rgba(210,232,240,0.5)')
        rect(b, x - 2, bot - 18, 15, 1, '#eef4f8')
        rect(b, x - 2, bot - 18, 1, 8, '#c8d0d8')
        rect(b, x + 12, bot - 18, 1, 8, '#c8d0d8')
        for (const [dx, dy] of [[0, 0], [4, 0], [8, 0], [2, -3], [6, -3]] as const) {
          rect(b, x + dx, bot - 13 + dy, 3, 2, '#f4b02e')
          rect(b, x + dx, bot - 13 + dy, 2, 1, '#f8d45a')
          rect(b, x + dx + 3, bot - 12 + dy, 1, 1, '#8ac43a')
        }
        // bambu sepette buharda pirinç, üstünden tüten buhar
        rect(b, x + 15, bot - 17, 6, 7, '#c8a05a')
        for (let i = 0; i < 3; i++) rect(b, x + 15, bot - 16 + i * 2, 6, 1, '#a8803e')
        rect(b, x + 14, bot - 18, 8, 1, '#8a6a34')
        const k = (this.t * 0.7) % 1
        rect(b, x + 17 + Math.round(Math.sin(k * 6)), bot - 20 - Math.round(k * 6), 1, 2, `rgba(250,246,238,${(0.6 * (1 - k)).toFixed(2)})`)
        // muz yaprağı tabaklar
        rect(b, x - 3, bot - 11, 6, 1, '#3e9a4a')
        rect(b, x + 4, bot - 11, 6, 1, '#3e9a4a')
        rect(b, x - 2, bot - 12, 3, 1, '#f6f0e2')
        // şemsiye: direk ve dilimli kubbe
        rect(b, x + 9, bot - 33, 1, 15, '#6a6a72')
        for (let i = 0; i < 4; i++) rect(b, x - 4 + i * 2, bot - 33 - i, 28 - i * 4, 1, i % 2 ? '#c8282a' : '#f8f4ec')
        for (let i = 0; i < 7; i++) rect(b, x - 4 + i * 4, bot - 32, 4, 2, i % 2 ? '#c8282a' : '#f8f4ec')
        break
      }
      case 'sanfrancisco': {
        // Fisherman's Wharf fırıncısı: krem tahta tezgâh, sepetlerde ekşi mayalı yuvarlak somunlar (çizikli, unlu), bir de ayı
        // biçimli somun; yanda istiridye kabuğu gibi oyulmuş somun kâsede clam chowder buharı; tepede kırmızı-beyaz çizgili tente
        rect(b, x - 4, bot - 9, 26, 9, '#e8dcc4')
        rect(b, x - 4, bot - 9, 3, 9, '#f6ecd8')
        rect(b, x - 4, bot - 10, 26, 1, '#8a5e3e')
        for (let i = 0; i < 4; i++) rect(b, x - 1 + i * 6, bot - 7, 4, 5, '#d4c4a4')
        // hasır sepet ve somunlar
        rect(b, x - 3, bot - 13, 14, 3, '#b48a4a')
        for (let i = 0; i < 4; i++) rect(b, x - 3 + i * 3.5, bot - 13, 1, 3, '#8a6430')
        for (const [dx, dy] of [[0, 0], [5, 0], [10, 0], [2.5, -3], [7.5, -3]] as const) {
          disc(b, x + dx, bot - 14 + dy, 2.4, '#b8702e')
          rect(b, x + dx - 1.4, bot - 15 + dy, 2.8, 0.6, '#ecd0a0')
          rect(b, x + dx - 1, bot - 16 + dy, 1, 0.6, '#fbf2e2')
        }
        // ayı somun
        disc(b, x + 16, bot - 13, 2.6, '#b8702e')
        disc(b, x + 14.4, bot - 15.4, 1, '#a8642a')
        disc(b, x + 17.6, bot - 15.4, 1, '#a8642a')
        rect(b, x + 15, bot - 13, 0.6, 0.6, '#3a2010')
        rect(b, x + 16.6, bot - 13, 0.6, 0.6, '#3a2010')
        // somun kâsede çorba ve buharı
        disc(b, x + 21, bot - 12, 2.4, '#c47a34')
        rect(b, x + 19, bot - 13.4, 4, 1, '#f4ead4')
        const k = (this.t * 0.6) % 1
        rect(b, x + 21 + Math.round(Math.sin(k * 6)), bot - 16 - Math.round(k * 6), 1, 2, `rgba(250,246,238,${(0.6 * (1 - k)).toFixed(2)})`)
        rect(b, x - 6, bot - 31, 1, 21, '#6a4a32')
        rect(b, x + 25, bot - 31, 1, 21, '#6a4a32')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f8f2e6' : '#c8343a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'jaipur': {
        // Jaipur'un mavi çömlekçisi ve lak bilezikçisi: önü bandhani (benekli boyama) örtülü tezgâh, üstünde kobalt-firuze çiçekli
        // ak testiler ve kâseler, çubuğa dizili renkli lak bilezikler; tepede safran-pembe tente
        rect(b, x - 4, bot - 9, 26, 9, '#d83a5a')
        for (let i = 0; i < 12; i++) rect(b, x - 3 + (i % 6) * 4.2 + (i > 5 ? 2 : 0), bot - 7 + (i > 5 ? 3 : 0), 1, 1, '#f8e8c8')
        rect(b, x - 5, bot - 10, 28, 1, '#8a5a34')
        // testiler: ak gövde, kobalt kuşak, firuze çiçek
        for (const [dx, h] of [[0, 8], [7, 6], [13, 9]] as const) {
          rect(b, x + dx - 2.5, bot - 10 - h, 5, h, '#f4f0e6')
          rect(b, x + dx - 1.2, bot - 12 - h, 2.4, 2, '#f4f0e6')
          rect(b, x + dx - 1.6, bot - 12.6 - h, 3.2, 0.8, '#2a4e9a')
          rect(b, x + dx - 2.5, bot - 10 - h * 0.6, 5, 1, '#2a4e9a')
          rect(b, x + dx - 0.6, bot - 10 - h * 0.35, 1.2, 1.2, '#2aa8b8')
          rect(b, x + dx - 2.5, bot - 10 - h, 1, h, '#ffffff')
        }
        // lak bilezik çubuğu
        rect(b, x + 19, bot - 22, 1, 12, '#6a4a32')
        for (let i = 0; i < 7; i++) rect(b, x + 17.6, bot - 21 + i * 1.5, 3.8, 1, ['#d8302a', '#f2b020', '#2a8a4a', '#2a6ab8', '#c83a8a', '#f2d040', '#e8602a'][i])
        rect(b, x - 6, bot - 31, 1, 21, '#6a4a32')
        rect(b, x + 25, bot - 31, 1, 21, '#6a4a32')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#e8467a' : '#f0a020')
        for (let i = 0; i < 8; i++) disc(b, x - 5 + i * 4, bot - 28.6, 1, i % 2 ? '#e8467a' : '#f0a020')
        break
      }
      case 'chicago': {
        // Chicago sosisli arabası: kırmızı-krem araba, haşhaşlı ekmekte "Chicago usulü" sosisli (sarı hardal, yeşil turşu sosu, salatalık
        // turşusu dilimi, domates); yanda tavada buhar; tepede sarı-kırmızı dilimli şemsiye
        rect(b, x - 3, bot - 10, 24, 8, '#c8342a')
        rect(b, x - 3, bot - 10, 24, 1, '#f0e2c4')
        rect(b, x - 3, bot - 4, 24, 1, '#8a2018')
        rect(b, x - 1, bot - 8, 10, 3, '#f0e2c4')
        rect(b, x, bot - 7, 8, 1, '#c8342a')
        for (const d of [1, 16]) disc(b, x + d, bot - 1.6, 1.6, '#2a2228')
        for (const [dx, dy] of [[0, 0], [8, 0], [4, -2.6]] as const) {
          rect(b, x + dx, bot - 12.4 + dy, 7, 2, '#e8b86a')
          rect(b, x + dx, bot - 12.4 + dy, 7, 0.5, '#f6dca0')
          rect(b, x + dx + 0.5, bot - 13 + dy, 6, 1, '#b8523a')
          rect(b, x + dx + 1, bot - 13.4 + dy, 5, 0.5, '#f2d020')
          rect(b, x + dx + 2, bot - 13.8 + dy, 1, 0.6, '#3ab04a')
          rect(b, x + dx + 4, bot - 13.8 + dy, 1, 0.6, '#e8402a')
        }
        rect(b, x + 14, bot - 12, 6, 2, '#5a5a62')
        rect(b, x + 14, bot - 12, 6, 0.6, '#9a9aa2')
        const k = (this.t * 0.6) % 1
        rect(b, x + 16 + Math.round(Math.sin(k * 6)), bot - 15 - Math.round(k * 6), 1, 2, `rgba(250,246,238,${(0.6 * (1 - k)).toFixed(2)})`)
        rect(b, x + 9, bot - 32, 1, 22, '#6a6a72')
        for (let i = 0; i < 4; i++) rect(b, x - 4 + i * 2, bot - 33 - i, 28 - i * 4, 1, i % 2 ? '#c8342a' : '#f2c030')
        for (let i = 0; i < 7; i++) rect(b, x - 4 + i * 4, bot - 32, 4, 2, i % 2 ? '#c8342a' : '#f2c030')
        break
      }
      case 'edinburgh': {
        // Skoç kurabiyesi tezgâhı: kırmızı-yeşil tartan örtülü masa, üstünde dilimlenmiş shortbread yığını ve bir dilim kek; tepede
        // tartan tente ve yanında nane çayı gibi tüten kupa
        rect(b, x - 4, bot - 9, 26, 9, '#7a1e2e')
        for (let i = 0; i < 6; i++) rect(b, x - 4 + i * 4.4, bot - 9, 1.6, 9, '#1e5a3a')
        for (let i = 0; i < 3; i++) rect(b, x - 4, bot - 7 + i * 3, 26, 0.7, 'rgba(240,220,150,0.55)')
        rect(b, x - 5, bot - 10, 28, 1.4, '#e8d8a8')
        for (let i = 0; i < 4; i++) {
          rect(b, x + i * 4, bot - 13 - (i % 2), 4, 3, '#e8c27a')
          rect(b, x + i * 4, bot - 13 - (i % 2), 4, 1, '#f8e2a4')
          rect(b, x + i * 4 + 1, bot - 12 - (i % 2), 0.6, 1.6, '#b88a44')
        }
        rect(b, x + 17, bot - 14, 4, 4, '#f4ecd8')
        rect(b, x + 17, bot - 14, 4, 1, '#c8302a')
        rect(b, x - 6, bot - 28, 1, 18, '#5a4636')
        rect(b, x + 25, bot - 28, 1, 18, '#5a4636')
        for (let i = 0; i < 8; i++) {
          rect(b, x - 6 + i * 4, bot - 29, 4, 3, i % 2 ? '#7a1e2e' : '#1e5a3a')
          rect(b, x - 6 + i * 4, bot - 27, 4, 1.2, '#e8d8a8')
        }
        const k = (this.t * 0.55) % 1
        rect(b, x + 20 + Math.round(Math.sin(k * 6)), bot - 17 - Math.round(k * 6), 1, 2, `rgba(250,246,238,${(0.55 * (1 - k)).toFixed(2)})`)
        break
      }
      case 'honolulu': {
        // buzlu şurup (shave ice) arabası: dik direkte şemsiye, sıralı renkli şurup şişeleri, tezgâhta kâğıt konide pembe ve mavi buz
        rect(b, x - 4, bot - 9, 26, 9, '#f4ecd2')
        rect(b, x - 4, bot - 9, 3, 9, '#fffaf0')
        rect(b, x - 5, bot - 10, 28, 1.4, '#3ab0b8')
        for (let i = 0; i < 5; i++) {
          rect(b, x + i * 3.4, bot - 17, 2, 7, ['#ee4e6e', '#fcd04a', '#38b8c4', '#8a5ad0', '#58c25a'][i])
          rect(b, x + i * 3.4 + 0.4, bot - 18.4, 1.2, 1.6, '#f4f0e6')
        }
        for (const [dx, col] of [[16, '#f8a0c0'], [20, '#9ad4f4']] as const) {
          for (let i = 0; i < 5; i++) rect(b, x + dx + i * 0.4, bot - 10 - 4 + i * 0.8, 4 - i * 0.8, 1, '#f4f0e6')
          disc(b, x + dx + 2, bot - 15, 2.6, col, true)
          disc(b, x + dx + 1.4, bot - 15.8, 1, 'rgba(255,255,255,0.5)', true)
        }
        rect(b, x + 9, bot - 34, 1.2, 25, '#7a5a3a')
        for (let i = 0; i < 6; i++) rect(b, x - 5 + i, bot - 33 + i * 0.4, 30 - i * 2, 1.2, i % 2 ? '#fffaf0' : '#ee4e6e')
        for (let i = 0; i < 7; i++) rect(b, x - 5 + i * 4.4, bot - 30.6, 2.4, 1.4, i % 2 ? '#fffaf0' : '#ee4e6e')
        break
      }
      case 'hongkong': {
        // dai pai dong: yeşil boyalı çelik sokak tezgâhı; camekânda kancaya asılı kızarmış kazlar ve char siu, kalıpta yumurtalı
        // waffle (gai daan jai); tepede kırmızı neonlu tabela
        rect(b, x - 4, bot - 10, 26, 10, '#2e6a4e')
        rect(b, x - 4, bot - 10, 3, 10, '#4e9a6e')
        rect(b, x - 5, bot - 11, 28, 1, '#1e4a36')
        rect(b, x - 1, bot - 7, 8, 4, '#d8d4cc')
        rect(b, x + 10, bot - 7, 8, 4, '#d8d4cc')
        // camekân ve asılı kızarmış etler
        rect(b, x - 3, bot - 26, 24, 15, 'rgba(255,226,170,0.35)')
        rect(b, x - 3, bot - 26, 24, 1, '#8a8a92')
        rect(b, x - 3, bot - 24, 24, 0.6, '#5a5a62')
        for (const dx of [0, 6, 12]) {
          rect(b, x + dx + 1, bot - 24, 0.6, 2, '#5a5a62')
          rect(b, x + dx, bot - 22, 3, 6, '#b8562a')
          rect(b, x + dx, bot - 22, 1, 6, '#e08a48')
          rect(b, x + dx + 0.5, bot - 16, 2, 1, '#8a3a1a')
        }
        rect(b, x + 17, bot - 22, 3, 4, '#c83a2a')
        rect(b, x + 17, bot - 22, 3, 1, '#e86a4a')
        // yumurtalı waffle: kabarcıklı altın tabaka
        rect(b, x + 1, bot - 14, 8, 3, '#e8b040')
        for (let i = 0; i < 4; i++) disc(b, x + 2 + i * 2, bot - 13, 0.8, '#f6d070')
        // neon tabela
        rect(b, x - 5, bot - 32, 30, 5, '#2a1e2a')
        rect(b, x - 4, bot - 31, 28, 0.6, '#ff5a7a')
        rect(b, x - 4, bot - 28.6, 28, 0.6, '#ff5a7a')
        for (let i = 0; i < 4; i++) rect(b, x - 1 + i * 7, bot - 30.4, 3, 1.6, i % 2 ? '#ffd25a' : '#ff7a9a')
        rect(b, x - 6, bot - 33, 32, 7, `rgba(255,90,122,${(0.12 + 0.05 * Math.sin(this.t * 3)).toFixed(2)})`)
        break
      }
      case 'semerkant': {
        // Siyob Pazarı'nın nan tezgâhı: önü suzani örtülü masa (krem zemin, kırmızı yuvarlak çiçekler), üstünde damgalı ortası
        // ve kabarık kenarıyla yığılmış Semerkant nanları; yanda ağzında köz parlayan kil tandır; tepede turkuaz-beyaz tente
        rect(b, x - 4, bot - 9, 22, 9, '#f2e6cc')
        for (let i = 0; i < 4; i++) {
          disc(b, x - 1 + i * 5.5, bot - 5, 1.8, '#c8323a')
          rect(b, x - 1 + i * 5.5, bot - 5, 1, 1, '#f2c232')
          rect(b, x + 1.5 + i * 5.5, bot - 2, 2, 1, '#2e8a5a')
        }
        rect(b, x - 5, bot - 10, 24, 1, '#7a5434')
        // nan yığını: kenar koyu altın, orta açık, damga noktası
        for (const [dx, dy] of [[0, 0], [6, 0], [12, 0], [3, -3], [9, -3], [6, -6]] as const) {
          rect(b, x + dx - 1, bot - 13 + dy, 7, 3, '#c47a2e')
          rect(b, x + dx + 1, bot - 13 + dy, 3, 2, '#e8b86a')
          rect(b, x + dx + 2, bot - 12 + dy, 1, 1, '#8a4e1a')
          rect(b, x + dx - 1, bot - 13 + dy, 7, 1, '#dca052')
        }
        // tandır: kil kubbe, ağızda titreyen köz
        rect(b, x + 19, bot - 12, 7, 12, '#b0603a')
        rect(b, x + 20, bot - 14, 5, 2, '#b0603a')
        rect(b, x + 23, bot - 12, 2, 12, '#d08a5a')
        rect(b, x + 21, bot - 15, 3, 1, '#6a3a22')
        const gl = Math.sin(this.t * 7) > 0 ? '#f8a03a' : '#e8642a'
        rect(b, x + 21, bot - 14, 3, 1, gl)
        const k = (this.t * 0.5) % 1
        rect(b, x + 22 + Math.round(Math.sin(k * 6)), bot - 17 - Math.round(k * 7), 1, 2, `rgba(240,232,220,${(0.5 * (1 - k)).toFixed(2)})`)
        // tente
        rect(b, x - 6, bot - 31, 1, 21, '#5a3c26')
        rect(b, x + 17, bot - 31, 1, 21, '#5a3c26')
        for (let i = 0; i < 6; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ecd8' : '#1e94a8')
        for (let i = 0; i < 6; i++) rect(b, x - 6 + i * 4, bot - 29, 2, 1, i % 2 ? '#f4ecd8' : '#1e94a8')
        rect(b, x - 7, bot - 28, 26, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'pekin': {
        // tanghulu tezgâhı: kızıl lakeli tahta araba, camlı vitrinde dizili şişler; arabaya dikili saman demetine (cao bazi)
        // batırılmış şekerli alıç şişleri yelpaze gibi açılır; şekerin camsı parıltısı, tepede kızıl fener
        rect(b, x - 4, bot - 10, 26, 10, '#9a2e24')
        rect(b, x - 4, bot - 10, 26, 1, '#c8584a')
        rect(b, x - 4, bot - 4, 26, 1, '#e8b030')
        for (const dx of [-2, 18]) {
          disc(b, x + dx + 1, bot - 1, 2, '#3a2a24')
          rect(b, x + dx + 1, bot - 1, 1, 1, '#a8a49c')
        }
        // camlı vitrin: içinde yatırılmış şişler
        rect(b, x + 7, bot - 16, 14, 6, 'rgba(220,236,240,0.55)')
        rect(b, x + 7, bot - 16, 14, 1, '#f4f8fa')
        rect(b, x + 7, bot - 16, 1, 6, '#6a2a22')
        rect(b, x + 20, bot - 16, 1, 6, '#6a2a22')
        for (let r = 0; r < 2; r++) {
          rect(b, x + 9, bot - 12 - r * 2, 10, 1, '#d8b878')
          for (let k = 0; k < 4; k++) rect(b, x + 10 + k * 2 + r, bot - 13 - r * 2, 2, 2, k % 2 ? '#c8221e' : '#e0342a')
        }
        // saman demeti ve şişler
        rect(b, x + 1, bot - 30, 1, 20, '#6a4a2e')
        rect(b, x - 2, bot - 24, 7, 8, '#d8b45a')
        rect(b, x - 2, bot - 24, 7, 1, '#f2d88a')
        for (let i = 0; i < 3; i++) rect(b, x - 2, bot - 22 + i * 2, 7, 1, '#b8923a')
        const SK = [[-6, -30], [-3, -32], [1, -33], [5, -32], [8, -29], [-7, -25], [9, -24]] as const
        for (const [dx, dy] of SK) {
          const ex = x + 1 + dx
          const ey = bot + dy
          const sx = x + 1 + Math.round(dx * 0.35)
          const sy = bot - 22 + Math.round((dy + 22) * 0.2)
          for (let k = 0; k <= 4; k++) rect(b, Math.round(sx + ((ex - sx) * k) / 4), Math.round(sy + ((ey - sy) * k) / 4), 1, 1, '#e8d4a4')
          for (let k = 2; k <= 4; k++) {
            const bx = Math.round(sx + ((ex - sx) * k) / 4)
            const by = Math.round(sy + ((ey - sy) * k) / 4)
            disc(b, bx, by, 1, '#d42a24')
          }
          rect(b, ex - 1, ey - 1, 1, 1, '#ffe8d8')
        }
        // şekerin parıltısı: şişlerden birinde gezinen ışık
        const g = Math.floor(this.t * 1.5) % SK.length
        rect(b, x + 1 + SK[g][0], bot + SK[g][1] - 1, 1, 1, '#ffffff')
        // tepede kızıl fener
        rect(b, x + 22, bot - 30, 1, 20, '#6a4a2e')
        rect(b, x + 22, bot - 30, 4, 1, '#6a4a2e')
        rect(b, x + 25, bot - 29, 1, 2, '#3a2a24')
        disc(b, x + 25, bot - 25, 2, '#e0402e')
        rect(b, x + 23, bot - 26, 1, 2, 'rgba(255,220,170,0.6)')
        rect(b, x + 25, bot - 22, 1, 2, '#e8b030')
        break
      }
      case 'tokyo': {
        // taiyaki arabası (yatai): ahşap gövde ve tekerler, lacivert noren üstünde ak balık, demir kalıpta kızaran balık kekleri,
        // saçakta sallanan kızıl kâğıt fener, buhar
        rect(b, x - 4, bot - 11, 26, 9, '#8a5a34')
        rect(b, x - 4, bot - 11, 26, 1, '#b4824e')
        for (let i = 0; i < 6; i++) rect(b, x - 2 + i * 4, bot - 10, 1, 8, '#6a4226')
        for (const wx of [x, x + 18]) {
          disc(b, wx, bot - 2, 2, '#3a2a20')
          rect(b, wx, bot - 2, 1, 1, '#8a6a4a')
        }
        rect(b, x - 2, bot - 13, 20, 2, '#2e2c30')
        rect(b, x - 2, bot - 13, 20, 1, '#5a5860')
        for (let i = 0; i < 4; i++) {
          rect(b, x + i * 5, bot - 15, 4, 2, '#c8822e')
          rect(b, x + 3 + i * 5, bot - 16, 1, 2, '#c8822e')
          rect(b, x + i * 5, bot - 15, 2, 1, '#f0b860')
        }
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.7 + i / 3) % 1
          rect(b, x + 3 + i * 6 + Math.round(Math.sin(k * 6 + i)), bot - 18 - Math.round(k * 8), 1, 2, `rgba(255,255,255,${(0.55 * (1 - k)).toFixed(2)})`)
        }
        rect(b, x - 5, bot - 32, 1, 21, '#5a3a24')
        rect(b, x + 22, bot - 32, 1, 21, '#5a3a24')
        rect(b, x - 7, bot - 34, 32, 3, '#4a3020')
        rect(b, x - 7, bot - 34, 32, 1, '#7a5a3a')
        for (let i = 0; i < 4; i++) {
          rect(b, x - 4 + i * 7, bot - 31, 6, 8, '#24346a')
          rect(b, x - 4 + i * 7, bot - 31, 1, 8, '#34488a')
        }
        rect(b, x + 5, bot - 28, 7, 2, '#f4f0e8')
        rect(b, x + 12, bot - 29, 2, 4, '#f4f0e8')
        rect(b, x + 6, bot - 28, 1, 1, '#24346a')
        const sw = Math.round(Math.sin(this.t * 2.4))
        rect(b, x + 25 + sw, bot - 30, 1, 2, '#2a2026')
        rect(b, x + 23 + sw, bot - 28, 5, 6, '#d8302a')
        rect(b, x + 24 + sw, bot - 29, 3, 8, '#d8302a')
        rect(b, x + 24 + sw, bot - 27, 1, 4, '#ff9a6a')
        rect(b, x + 24 + sw, bot - 29, 3, 1, '#2a2026')
        rect(b, x + 24 + sw, bot - 22, 3, 1, '#2a2026')
        break
      }
      case 'kyoto': {
        // yatsuhashi dükkânı: koyu ahşap tezgâh, lacivert noren perde (tarçın dalı ve beyaz hilal), tepside üçgen katlanmış krem,
        // matcha yeşili ve sakura pembesi yatsuhashiler, kavisli fırınlanmış olanlar; yanında kızıl kâğıt şemsiye (nodategasa)
        rect(b, x - 4, bot - 10, 26, 10, '#5e3e2a')
        rect(b, x - 4, bot - 10, 26, 1, '#8a6040')
        for (let i = 0; i < 26; i += 3) rect(b, x - 4 + i, bot - 9, 1, 9, '#4a2e1e')
        rect(b, x - 5, bot - 11, 28, 1, '#d8ccb0')
        rect(b, x - 2, bot - 12, 16, 1, '#2a2224')
        for (let i = 0; i < 4; i++) {
          const c = ['#ecd6a6', '#a2bc6a', '#f4b8c8', '#ecd6a6'][i]
          const bx = x - 1 + i * 4
          rect(b, bx, bot - 13, 3, 1, c)
          rect(b, bx + 1, bot - 14, 1, 1, c)
          rect(b, bx, bot - 12, 3, 1, '#6e2a2c')
        }
        rect(b, x + 1, bot - 16, 6, 1, '#c8843a')
        rect(b, x + 2, bot - 17, 4, 1, '#c8843a')
        rect(b, x - 6, bot - 31, 1, 20, '#4a2e1e')
        rect(b, x + 25, bot - 31, 1, 20, '#4a2e1e')
        rect(b, x - 7, bot - 32, 34, 2, '#45464c')
        rect(b, x - 7, bot - 32, 34, 1, '#7e7c80')
        for (let i = 0; i < 4; i++) {
          const sway = Math.round(Math.sin(this.t * 1.4 + i) * 0.6)
          rect(b, x - 5 + i * 8, bot - 30, 7, 9 + sway, '#2e3a68')
          rect(b, x - 5 + i * 8, bot - 30, 7, 1, '#1e2648')
        }
        rect(b, x + 6, bot - 27, 5, 1, '#f4eee0')
        rect(b, x + 7, bot - 26, 3, 1, '#c8843a')
        rect(b, x + 28, bot - 24, 1, 24, '#2a2224')
        for (let i = 0; i < 4; i++) rect(b, x + 21 + i, bot - 27 - i, 15 - i * 2, 1, '#d8402c')
        rect(b, x + 21, bot - 26, 15, 1, '#a82e1e')
        for (const dx of [23, 27, 31]) rect(b, x + dx, bot - 26, 1, 1, '#f4eee0')
        break
      }
      case 'seul': {
        // hotteok arabası (pojangmacha): turuncu branda, paslanmaz tezgâh, ızgarada kızaran hotteoklar, kâğıt bardaklar, buhar
        rect(b, x - 4, bot - 10, 26, 10, '#b8bcc4')
        rect(b, x - 4, bot - 10, 26, 1, '#e4e8ee')
        rect(b, x - 4, bot - 5, 26, 1, '#8a8e96')
        rect(b, x, bot - 12, 18, 2, '#3a3436')
        for (let i = 0; i < 4; i++) {
          rect(b, x + 1 + i * 4, bot - 14, 3, 2, '#c8823a')
          rect(b, x + 1 + i * 4, bot - 14, 2, 1, '#e8b46a')
        }
        for (const dx of [19, 22]) {
          rect(b, x + dx, bot - 14, 2, 4, '#f4ecd8')
          rect(b, x + dx, bot - 14, 2, 1, '#c83a2e')
        }
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.8 + i / 3) % 1
          rect(b, x + 3 + i * 5 + Math.round(Math.sin(k * 6 + i)), bot - 16 - Math.round(k * 7), 1, 2, `rgba(255,255,255,${(0.55 * (1 - k)).toFixed(2)})`)
        }
        rect(b, x - 6, bot - 31, 1, 21, '#5a5a62')
        rect(b, x + 25, bot - 31, 1, 21, '#5a5a62')
        rect(b, x - 7, bot - 32, 34, 3, '#e8782a')
        rect(b, x - 7, bot - 32, 34, 1, '#f49a5a')
        rect(b, x - 7, bot - 29, 34, 1, 'rgba(40,20,10,0.3)')
        // tabela: hangeul yerine iki sıcak renk şerit
        rect(b, x + 4, bot - 28, 12, 4, '#f4ecd8')
        rect(b, x + 5, bot - 27, 4, 1, '#c83a2e')
        rect(b, x + 10, bot - 27, 5, 1, '#3a3436')
        rect(b, x + 5, bot - 25.5, 8, 1, '#3a3436')
        break
      }
      case 'rio': {
        // brigadeiro tezgâhı: önü yeşil boyalı tahta, sarı şerit; tepside kâğıt kapsüllerde çikolata kırıntılı brigadeirolar,
        // yanında pipetli yeşil hindistancevizi; yeşil-sarı çizgili tente
        rect(b, x - 4, bot - 9, 26, 9, '#2a8a4e')
        rect(b, x - 4, bot - 9, 3, 9, '#4aac6a')
        rect(b, x - 4, bot - 5, 26, 1, '#f2c232')
        rect(b, x - 5, bot - 10, 28, 1, '#e8dcc0')
        // tepsi ve brigadeirolar
        rect(b, x - 2, bot - 11, 14, 1, '#c8ccd4')
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 2; j++) {
            const bx = x - 1 + i * 3 + j
            const by = bot - 13 - j * 2
            rect(b, bx, by + 1, 3, 1, j ? '#2a8a4e' : '#f2c232')
            disc(b, bx + 1, by, 1.3, '#4a2618')
            rect(b, bx, by - 1, 1, 1, '#8a5a3a')
          }
        // hindistancevizi: yeşil kabuk, kesik tepe, pembe pipet
        disc(b, x + 17, bot - 13, 3, '#5ab048')
        rect(b, x + 15, bot - 15, 2, 2, '#8ad06a')
        rect(b, x + 16, bot - 16, 3, 1, '#f4ecd2')
        rect(b, x + 18, bot - 21, 1, 5, '#f28cb4')
        rect(b, x + 18, bot - 21, 2, 1, '#f28cb4')
        rect(b, x - 6, bot - 31, 1, 21, '#6a4a34')
        rect(b, x + 25, bot - 31, 1, 21, '#6a4a34')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f2c232' : '#2a8a4e')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'londra': {
        // çay tezgâhı: koyu yeşil tahta tezgâh, musluklu gümüş çay kazanı (buhar), örgü kılıflı demlik, mavi bantlı fincan,
        // pasta tabağında kaymak ve çilek reçelli scone'lar; yeşil-krem çizgili tente
        rect(b, x - 4, bot - 9, 26, 9, '#2e5a3e')
        rect(b, x - 4, bot - 9, 3, 9, '#4e7e5a')
        rect(b, x - 4, bot - 10, 26, 1, '#c8b48a')
        for (let i = 0; i < 5; i++) rect(b, x - 2 + i * 5, bot - 7, 3, 5, '#264c34')
        // çay kazanı
        rect(b, x - 3, bot - 20, 7, 10, '#b4b8c0')
        rect(b, x - 3, bot - 20, 2, 10, '#e4e8ee')
        rect(b, x + 3, bot - 20, 1, 10, '#7a7e88')
        rect(b, x - 2, bot - 21, 5, 1, '#8a8e98')
        rect(b, x, bot - 22, 1, 1, '#2a2a30')
        rect(b, x + 4, bot - 13, 2, 1, '#7a7e88')
        rect(b, x + 5, bot - 12, 1, 1, '#7a7e88')
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.45 + i / 2) % 1
          disc(b, x + Math.round(Math.sin(k * 6 + i) * 1.5), bot - 23 - Math.round(k * 8), 1 + Math.round(k * 2), `rgba(246,246,250,${(0.5 * (1 - k)).toFixed(2)})`)
        }
        // örgü kılıflı demlik ve fincan
        disc(b, x + 9, bot - 13, 3, '#c8323a')
        rect(b, x + 6, bot - 13, 7, 3, '#c8323a')
        rect(b, x + 7, bot - 14, 1, 3, '#f4ece0')
        rect(b, x + 10, bot - 14, 1, 3, '#f4ece0')
        rect(b, x + 9, bot - 17, 1, 1, '#f4ece0')
        rect(b, x + 13, bot - 12, 2, 1, '#c8323a')
        rect(b, x + 15, bot - 13, 3, 3, '#f8f6f0')
        rect(b, x + 15, bot - 12, 3, 1, '#2e5aa8')
        rect(b, x + 18, bot - 12, 1, 1, '#f8f6f0')
        // scone tabağı: kabarık altın scone, üstünde kaymak ve reçel
        rect(b, x + 19, bot - 11, 6, 1, '#f4f0e8')
        rect(b, x + 21, bot - 19, 1, 8, '#c8b06a')
        for (const [dx, dy] of [[19, -13], [23, -13], [21, -21]] as const) {
          disc(b, x + dx, bot + dy, 2, '#d8a04a')
          rect(b, x + dx - 1, bot + dy - 2, 3, 1, '#fbf2dc')
          rect(b, x + dx, bot + dy - 2, 1, 1, '#c8243a')
        }
        rect(b, x + 19, bot - 19, 5, 1, '#f4f0e8')
        rect(b, x - 6, bot - 31, 1, 21, '#3a2a22')
        rect(b, x + 25, bot - 31, 1, 21, '#3a2a22')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f2ead4' : '#2e5a3e')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'berlin': {
        // Currywurst büfesi (Imbiss): krem saç büfe, ızgarada cızırdayan sucuklar (buhar), kâğıt tabakta dilimli currywurst
        // (kırmızı-turuncu körili ketçap, sarı köri tozu, tahta çatal), kâğıt külahta patates; sarı-kırmızı çizgili tente
        rect(b, x - 4, bot - 10, 26, 10, '#e8e2d2')
        rect(b, x - 4, bot - 10, 3, 10, '#f8f4ea')
        rect(b, x + 20, bot - 10, 2, 10, '#b4ae9e')
        rect(b, x - 4, bot - 6, 26, 2, '#d8302a')
        for (let i = 0; i < 4; i++) rect(b, x - 1 + i * 6, bot - 6, 3, 1, '#f2c232')
        rect(b, x - 5, bot - 11, 28, 1.4, '#8a8478')
        rect(b, x - 5, bot - 11, 28, 0.6, '#b8b2a4')
        // ızgara ve sucuklar
        rect(b, x - 3, bot - 13, 10, 2, '#3a3438')
        rect(b, x - 3, bot - 13, 10, 0.6, '#6a6470')
        for (let i = 0; i < 3; i++) {
          rect(b, x - 2 + i * 3, bot - 15, 2, 2, '#b4643a')
          rect(b, x - 2 + i * 3, bot - 15, 2, 0.6, '#d88a5a')
        }
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 0.5 + i / 2) % 1
          disc(b, x + 2 + Math.round(Math.sin(k * 6 + i) * 1.5), bot - 17 - Math.round(k * 9), 1 + Math.round(k * 2), `rgba(250,246,238,${(0.5 * (1 - k)).toFixed(2)})`)
        }
        // kâğıt tabakta currywurst
        rect(b, x + 9, bot - 13, 8, 2, '#f8f6f0')
        rect(b, x + 9, bot - 12, 8, 1, '#d8d4cc')
        for (let i = 0; i < 4; i++) rect(b, x + 9.6 + i * 1.8, bot - 14, 1.4, 1.4, '#a85a34')
        rect(b, x + 9.4, bot - 14.4, 7.4, 1, '#e0442a')
        for (let i = 0; i < 3; i++) rect(b, x + 10 + i * 2.4, bot - 14.6, 0.6, 0.6, '#f2c232')
        rect(b, x + 15, bot - 17, 0.6, 3, '#d8b888')
        // patates külahı
        rect(b, x + 18, bot - 15, 4, 4, '#f8f6f0')
        rect(b, x + 18, bot - 13, 4, 1, '#d8302a')
        for (let i = 0; i < 4; i++) rect(b, x + 18 + i, bot - 17 + (i % 2), 0.8, 2.4, '#f2c24a')
        rect(b, x - 6, bot - 31, 1, 20, '#4a4a52')
        rect(b, x + 25, bot - 31, 1, 20, '#4a4a52')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#d8302a' : '#f2c232')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        // tabela: kırmızı zeminde altın sucuk
        rect(b, x + 4, bot - 28, 12, 4, '#d8302a')
        rect(b, x + 6, bot - 27, 8, 2, '#f2c232')
        rect(b, x + 7, bot - 26.6, 6, 1.2, '#b4643a')
        break
      }
      case 'venedik': {
        // bacaro tezgâhı: koyu ceviz tezgâh, camlı vitrinde cicchetti (baccalà mantecato, sopressa, ançüez ve zeytinli ekmek
        // dilimleri), kadehte turuncu spritz (zeytinli) ve bir ombra kırmızı şarap; bordo-krem çizgili tente, ak fener
        rect(b, x - 4, bot - 10, 26, 10, '#5a3424')
        rect(b, x - 4, bot - 10, 3, 10, '#7a4a34')
        for (let i = 0; i < 3; i++) rect(b, x - 1 + i * 8, bot - 8, 6, 6, '#4a2a1c')
        rect(b, x - 5, bot - 11, 28, 1.4, '#efe6d6')
        // cam vitrin
        rect(b, x - 3, bot - 17, 17, 6, 'rgba(200,226,232,0.45)')
        rect(b, x - 3, bot - 17, 17, 0.6, '#f4f8fa')
        rect(b, x - 3, bot - 17, 0.6, 6, '#f4f8fa')
        const CI: [string, string][] = [['#f6eedc', '#e8dcc0'], ['#c8505a', '#e8b4a0'], ['#5a7a3a', '#3a3030'], ['#f6eedc', '#d8a83a'], ['#c8505a', '#e8b4a0']]
        CI.forEach(([top, top2], i) => {
          rect(b, x - 2 + i * 3.2, bot - 13.4, 2.8, 1.4, '#e2b46a')
          rect(b, x - 2 + i * 3.2, bot - 14.6, 2.8, 1.2, top)
          rect(b, x - 1.4 + i * 3.2, bot - 15.2, 1, 0.6, top2)
        })
        // spritz ve ombra
        rect(b, x + 16, bot - 16, 3, 4, 'rgba(240,130,50,0.85)')
        rect(b, x + 16, bot - 16, 3, 0.8, '#fbe0c0')
        rect(b, x + 17, bot - 12, 1, 1, '#e8ecf0')
        disc(b, x + 18, bot - 17, 0.8, '#5a7a3a')
        rect(b, x + 20.4, bot - 14.4, 2, 2.4, '#8a1e2a')
        rect(b, x + 20.4, bot - 14.4, 0.6, 2.4, '#c84a5a')
        rect(b, x + 21, bot - 12, 0.8, 1, '#e8ecf0')
        rect(b, x - 6, bot - 31, 1, 20, '#3a2418')
        rect(b, x + 25, bot - 31, 1, 20, '#3a2418')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f2ead4' : '#8a1e2a')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        // tentenin altında asılı ak fener
        const gl = 0.75 + 0.25 * Math.sin(this.t * 1.3)
        rect(b, x + 10, bot - 29, 1, 3, '#3a2418')
        rect(b, x + 8.6, bot - 26, 3.8, 4, `rgba(255,226,150,${gl.toFixed(2)})`)
        rect(b, x + 8.6, bot - 26, 1, 4, '#fff4d0')
        rect(b, x + 8, bot - 26.6, 5, 0.8, '#3a2418')
        rect(b, x + 8, bot - 22, 5, 0.8, '#3a2418')
        break
      }
      case 'budapeste': {
        // kürtőskalács tezgâhı: kor üstünde dönen şiş, sarmal hamur altın-kahve kızarır ve şeker parlar; tezgâhta dik duran
        // tarçınlı ve cevizli bacalı kekler; kırmızı-beyaz-yeşil tente
        rect(b, x - 4, bot - 9, 26, 9, '#7a4e30')
        rect(b, x - 4, bot - 9, 3, 9, '#9a6a44')
        for (let i = 0; i < 5; i++) rect(b, x - 2 + i * 5, bot - 7, 0.6, 6, '#5a3820')
        rect(b, x - 5, bot - 10, 28, 1.4, '#e8dcc4')
        // kor yatağı ve dönen şiş
        rect(b, x - 3, bot - 13, 12, 3, '#3a3034')
        for (let i = 0; i < 5; i++) {
          const gl = 0.6 + 0.4 * Math.sin(this.t * 3 + i * 1.7)
          rect(b, x - 2 + i * 2.2, bot - 12, 1.6, 1, `rgba(255,${Math.round(110 + 60 * gl)},40,${gl.toFixed(2)})`)
        }
        rect(b, x - 4, bot - 18, 1, 6, '#5a5a62')
        rect(b, x + 10, bot - 18, 1, 6, '#5a5a62')
        rect(b, x - 4, bot - 17, 15, 0.8, '#9a9aa4')
        rect(b, x - 1, bot - 20, 9, 6, '#c8843a')
        const sp = (this.t * 2) % 2
        for (let k = 0; k < 5; k++) {
          const sx = x - 1 + ((k * 2 + sp) % 9)
          rect(b, sx, bot - 20, 0.8, 6, '#8a4e22')
        }
        rect(b, x - 1, bot - 20, 9, 1.2, '#e8b05a')
        for (let i = 0; i < 4; i++) rect(b, x + i * 2, bot - 19.6, 0.6, 0.6, '#fff4dc')
        // tezgâhta dik duran kekler
        for (const [dx, top] of [[12, '#8a5a34'], [16, '#d8a050'], [20, '#a86a3a']] as const) {
          rect(b, x + dx, bot - 17, 3, 7, '#c8843a')
          rect(b, x + dx, bot - 17, 3, 1, top)
          rect(b, x + dx, bot - 15, 3, 0.6, '#8a4e22')
          rect(b, x + dx, bot - 12.6, 3, 0.6, '#8a4e22')
          rect(b, x + dx, bot - 17, 0.8, 7, '#e8b05a')
        }
        // tarçın buharı
        const k = (this.t * 0.6) % 1
        disc(b, x + 3 + Math.round(Math.sin(k * 6) * 1.5), bot - 22 - Math.round(k * 7), 1 + Math.round(k * 1.5), `rgba(250,244,232,${(0.5 * (1 - k)).toFixed(2)})`)
        rect(b, x - 6, bot - 31, 1, 21, '#4a2e1c')
        rect(b, x + 25, bot - 31, 1, 21, '#4a2e1c')
        const TR = ['#c8323a', '#f6f2ea', '#2e7a4a']
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, TR[i % 3])
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
        break
      }
      case 'elazig': {
        // orcikçi: askıda sallanan kayısı rengi orcik dizileri, tezgâhta kayısı kasaları ve kuru kayısı
        rect(b, x - 4, bot - 8, 26, 8, '#6e4c34')
        rect(b, x - 4, bot - 8, 26, 1, '#8e6a4a')
        for (const dx of [-3, 7]) {
          rect(b, x + dx, bot - 13, 9, 5, '#c89a5a')
          rect(b, x + dx, bot - 11, 9, 1, '#8a6034')
          for (let i = 0; i < 4; i++) rect(b, x + dx + i * 2, bot - 15 + (i % 2), 2, 2, i % 2 ? '#e08a3a' : '#f2a650')
        }
        rect(b, x + 17, bot - 12, 7, 4, '#b07a3e')
        rect(b, x + 18, bot - 13, 5, 1, '#9a5a2e')
        rect(b, x - 6, bot - 31, 1, 31, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 31, '#5a3c26')
        rect(b, x - 6, bot - 31, 32, 1, '#5a3c26')
        for (let i = 0; i < 5; i++) {
          const sw = Math.round(Math.sin(this.t * 1.3 + i * 1.1) * 0.7)
          const cx = x - 2 + i * 6 + sw
          const len = 9 + (i % 3) * 2
          rect(b, cx, bot - 30, 1, 2, '#e8dcc0')
          rect(b, cx - 1, bot - 28, 3, len, '#d8742a')
          rect(b, cx - 1, bot - 28, 1, len, '#f2a24a')
          for (let k = 3; k < len; k += 3) rect(b, cx - 1, bot - 28 + k, 3, 1, '#a8541c')
          rect(b, cx, bot - 28 + len, 1, 1, '#a8541c')
        }
        break
      }
      case 'karabuk': {
        // safranlı lokum tezgâhı: pudra şekerli lokum küpleri, safran kavanozu, tentede mor-krem şeritler
        rect(b, x - 4, bot - 8, 26, 8, '#7a4e2c')
        rect(b, x - 4, bot - 8, 26, 1, '#9a6e48')
        for (let i = 0; i < 5; i++) {
          rect(b, x - 2 + i * 4, bot - 12, 3, 4, i % 2 ? '#f2c24a' : '#e8a8c0')
          rect(b, x - 2 + i * 4, bot - 12, 3, 1, '#fffaf0')
        }
        rect(b, x + 18, bot - 15, 4, 7, '#d8e4e8')
        rect(b, x + 19, bot - 12, 2, 4, '#e8451c')
        rect(b, x + 18, bot - 16, 4, 1, '#8a5a32')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3a22')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3a22')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#f4ecd8' : '#8a52a8')
        for (let i = 0; i < 3; i++) {
          const sw = Math.round(Math.sin(this.t * 1.4 + i * 1.7) * 0.8)
          rect(b, x + 2 + i * 8 + sw, bot - 29, 3, 3, '#8a52a8')
          rect(b, x + 3 + i * 8 + sw, bot - 26, 1, 3, '#e8451c')
        }
        break
      }
      case 'zonguldak': {
        // madenci tezgâhı: tezgâhta lambalı baretler ve kömür sepeti, tentede sallanan madenci lambaları
        rect(b, x - 4, bot - 8, 26, 8, '#5a3e2a')
        rect(b, x - 4, bot - 8, 26, 1, '#7a5a40')
        for (const [dx, col] of [[-3, '#f2c232'], [4, '#f4f2ea']] as const) {
          rect(b, x + dx, bot - 12, 6, 4, col)
          rect(b, x + dx + 1, bot - 13, 4, 1, col)
          rect(b, x + dx - 1, bot - 9, 8, 1, col)
          rect(b, x + dx + 4, bot - 12, 2, 2, '#ffe28a')
        }
        rect(b, x + 12, bot - 13, 9, 5, '#6a4a30')
        rect(b, x + 12, bot - 11, 9, 1, '#4a3220')
        for (let i = 0; i < 4; i++) rect(b, x + 12 + i * 2, bot - 15 + (i % 2), 2, 2, '#1c1c22')
        rect(b, x + 15, bot - 15, 1, 1, '#9aa4c0')
        rect(b, x - 6, bot - 31, 1, 23, '#3a2a1e')
        rect(b, x + 25, bot - 31, 1, 23, '#3a2a1e')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#2a2a30' : '#f2a12e')
        for (let i = 0; i < 3; i++) {
          const sw = Math.round(Math.sin(this.t * 1.6 + i * 1.4) * 0.8)
          const lx = x + 1 + i * 8 + sw
          rect(b, lx + 1, bot - 29, 1, 4, '#3a2a1e')
          rect(b, lx, bot - 25, 3, 1, '#c8963a')
          rect(b, lx, bot - 24, 3, 3, '#ffd04a')
          rect(b, lx + 1, bot - 23, 1, 1, '#fff6c0')
          rect(b, lx, bot - 21, 3, 1, '#c8963a')
        }
        break
      }
      case 'denizli': {
        // havlu tezgâhı: üst üste katlı çizgili havlular, askıda sallanan saçaklı peştamallar
        rect(b, x - 4, bot - 8, 26, 8, '#7a5a3e')
        rect(b, x - 4, bot - 8, 26, 1, '#9a7a5a')
        for (const [dy, col, band] of [[0, '#9ad0e8', '#2e6aa0'], [-3, '#fbfaf4', '#d0402a'], [-6, '#f2d27a', '#c8742a']] as const) {
          rect(b, x - 2, bot - 11 + dy, 13, 3, col)
          rect(b, x + 1, bot - 11 + dy, 1, 3, band)
          rect(b, x + 8, bot - 11 + dy, 1, 3, band)
        }
        rect(b, x + 13, bot - 11, 8, 3, '#fbfaf4')
        rect(b, x + 13, bot - 10, 8, 1, '#3a8ac8')
        rect(b, x - 6, bot - 31, 1, 23, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 23, '#5a3c26')
        rect(b, x - 6, bot - 31, 32, 1, '#5a3c26')
        for (let i = 0; i < 3; i++) {
          const sw = Math.round(Math.sin(this.t * 1.3 + i * 1.6) * 0.7)
          const tx = x - 3 + i * 10 + sw
          const col = ['#fbfaf4', '#5cc8d4', '#e86a5a'][i]
          rect(b, tx, bot - 30, 7, 11, col)
          rect(b, tx, bot - 30, 7, 1, 'rgba(255,255,255,0.6)')
          for (const dy of [-27, -24]) rect(b, tx, bot + dy, 7, 1, i === 0 ? '#3a8ac8' : '#f4f0e6')
          for (let k = 0; k < 4; k++) rect(b, tx + k * 2, bot - 19, 1, 2, '#e8e0d0')
        }
        break
      }
      case 'agri': {
        // kilim tezgâhı: ipte sallanan desenli kilimler, tezgâhta katlı yığın
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        for (const [dy, col] of [[0, '#b8302a'], [-2, '#2e5a8a'], [-4, '#d8a03a']] as const) {
          rect(b, x - 2, bot - 10 + dy, 22, 2, col)
          rect(b, x + 2, bot - 10 + dy, 2, 1, '#f4ead8')
          rect(b, x + 12, bot - 10 + dy, 2, 1, '#f4ead8')
        }
        rect(b, x - 6, bot - 30, 1, 30, '#5a3c26')
        rect(b, x + 25, bot - 30, 1, 30, '#5a3c26')
        rect(b, x - 6, bot - 30, 32, 1, '#5a3c26')
        for (let i = 0; i < 2; i++) {
          const sw = Math.round(Math.sin(this.t * 1.4 + i * 1.7) * 0.8)
          const kx = x - 2 + i * 14 + sw
          const col = i ? '#2e5a8a' : '#b8302a'
          rect(b, kx, bot - 29, 10, 13, col)
          rect(b, kx + 1, bot - 28, 8, 1, '#f2c14e')
          rect(b, kx + 1, bot - 18, 8, 1, '#f2c14e')
          rect(b, kx + 4, bot - 26, 2, 1, '#f4ead8')
          rect(b, kx + 3, bot - 25, 4, 2, '#f4ead8')
          rect(b, kx + 4, bot - 23, 2, 1, '#f4ead8')
          rect(b, kx + 4, bot - 25, 2, 2, i ? '#b8302a' : '#2e5a8a')
          for (let k = 0; k < 5; k++) rect(b, kx + 1 + k * 2, bot - 16, 1, 2, '#e8d8b0')
        }
        break
      }
      case 'van': {
        // Van kahvaltısı: tabak tabak peynir, bal, kaymak; semaver
        rect(b, x - 4, bot - 8, 26, 8, '#6a4a32')
        rect(b, x - 6, bot - 10, 30, 2, '#f6ecd8')
        for (const [dx, col] of [[-3, '#f8f4e8'], [2, '#e8b84a'], [7, '#6aa84a'], [12, '#e24a48']] as const) {
          rect(b, x + dx, bot - 12, 4, 2, col)
          rect(b, x + dx - 1, bot - 10, 6, 1, '#c8ccd4')
        }
        rect(b, x + 19, bot - 20, 5, 10, '#c8a050')
        rect(b, x + 20, bot - 23, 3, 3, '#a87a30')
        rect(b, x + 21, bot - 26 - Math.round(Math.sin(this.t * 3)), 1, 3, 'rgba(255,255,255,0.5)')
        break
      }
      case 'kayseri': {
        // pastırma askısı: çemenli pastırma ve sucuk dizisi, tezgâhta dilimler
        rect(b, x - 4, bot - 9, 26, 9, '#5e4634')
        rect(b, x - 6, bot - 12, 30, 3, '#e8dcc0')
        for (let i = 0; i < 4; i++) rect(b, x - 2 + i * 5, bot - 14, 4, 2, i % 2 ? '#a8302a' : '#c8402e')
        rect(b, x - 6, bot - 30, 32, 1, '#6a4a32')
        rect(b, x - 6, bot - 30, 1, 18, '#6a4a32')
        rect(b, x + 25, bot - 30, 1, 18, '#6a4a32')
        for (let i = 0; i < 4; i++) {
          const sw = Math.round(Math.sin(this.t * 2 + i) * 0.6)
          rect(b, x - 2 + i * 6 + sw, bot - 29, 1, 2, '#c8b48a')
          rect(b, x - 3 + i * 6 + sw, bot - 27, 4, 9, '#9a2a1e')
          rect(b, x - 3 + i * 6 + sw, bot - 27, 4, 2, '#c87a3a')
          rect(b, x - 3 + i * 6 + sw, bot - 21, 1, 3, '#6e1a14')
        }
        break
      }
      case 'hatay': {
        // künefe tepsisi ve defne sabunu yığını
        rect(b, x - 4, bot - 9, 26, 9, '#6a4a32')
        rect(b, x - 6, bot - 12, 30, 3, '#e8dcc0')
        rect(b, x - 4, bot - 15, 14, 3, '#c8743a')
        rect(b, x - 3, bot - 16, 12, 1, '#f2a43a')
        for (let i = 0; i < 4; i++) rect(b, x - 2 + i * 3, bot - 16, 1, 1, '#6aa840')
        if (Math.sin(this.t * 3) > -0.3) rect(b, x + 2, bot - 20 - Math.round(Math.sin(this.t * 3)), 1, 3, 'rgba(255,255,255,0.5)')
        for (const [dx, dy] of [[13, 0], [18, 0], [15, -3]] as const) {
          rect(b, x + dx, bot - 15 + dy, 5, 3, '#8a9a4a')
          rect(b, x + dx, bot - 15 + dy, 5, 1, '#b0c070')
        }
        break
      }
      case 'amasya': {
        // elma tezgâhı: iki sıra misket elması dolu tahta kasa, yeşil krem çizgili saçaklı tente, sallanan terazi
        rect(b, x - 4, bot - 9, 26, 9, '#7a5234')
        rect(b, x - 4, bot - 9, 26, 1, '#a07a4c')
        for (let i = 0; i < 6; i++) rect(b, x - 4 + i * 5, bot - 8, 1, 8, '#5a3c26')
        rect(b, x - 4, bot - 4, 26, 1, '#5a3c26')
        rect(b, x - 5, bot - 11, 28, 2, '#8a6a4a')
        rect(b, x - 5, bot - 11, 28, 1, '#b08a5a')
        for (let i = 0; i < 8; i++) {
          const al = i % 3 === 1
          disc(b, x - 2 + i * 3, bot - 13, 1, al ? '#d8402e' : '#ecc84e')
          rect(b, x - 3 + i * 3, bot - 14, 1, 1, al ? '#f08a70' : '#fff0b0')
          if (!al) rect(b, x - 1 + i * 3, bot - 13, 1, 1, '#e0603e')
        }
        for (let i = 0; i < 7; i++) {
          disc(b, x - 1 + i * 3, bot - 15, 1, i % 3 ? '#ecc84e' : '#d8402e')
          rect(b, x - 1 + i * 3, bot - 17, 1, 1, '#4e7a3a')
        }
        rect(b, x - 5, bot - 27, 1, 27, '#5a3c26')
        rect(b, x + 22, bot - 27, 1, 27, '#5a3c26')
        rect(b, x - 7, bot - 31, 32, 1, '#2e7a5e')
        for (let i = 0; i < 8; i++) {
          const col = i % 2 ? '#f4ead8' : '#4a9a7a'
          rect(b, x - 7 + i * 4, bot - 30, 4, 4, col)
          rect(b, x - 6 + i * 4, bot - 26, 2, 1, col)
        }
        {
          const sw = Math.round(Math.sin(this.t * 1.6) * 1)
          rect(b, x + 17, bot - 26, 1, 3, '#c8b48a')
          rect(b, x + 14, bot - 23, 7, 1, '#d8b04a')
          rect(b, x + 14, bot - 22, 1, 2 + sw, '#c8b48a')
          rect(b, x + 20, bot - 22, 1, 2 - sw, '#c8b48a')
          rect(b, x + 13, bot - 20 + sw, 3, 1, '#d8b04a')
          rect(b, x + 19, bot - 20 - sw, 3, 1, '#d8b04a')
          rect(b, x + 14, bot - 21 + sw, 1, 1, '#d8402e')
        }
        break
      }
      case 'mugla': {
        // süngerci tezgâhı: mavi beyaz kayık gövdesi, ipe dizili sallanan süngerler, pirinç dalgıç başlığı, direkte begonvil
        rect(b, x - 4, bot - 7, 24, 7, '#3f7fd0')
        rect(b, x - 4, bot - 4, 24, 1, '#2a5ea8')
        rect(b, x - 5, bot - 9, 26, 2, '#f8f5ea')
        rect(b, x - 7, bot - 10, 3, 1, '#f8f5ea')
        rect(b, x - 3, bot - 2, 22, 2, '#2a5ea8')
        rect(b, x + 3, bot - 6, 5, 1, '#f8f5ea')
        disc(b, x, bot - 11, 2, '#e8c66a')
        rect(b, x - 1, bot - 12, 1, 1, '#a87a2a')
        rect(b, x + 1, bot - 10, 1, 1, '#a87a2a')
        disc(b, x + 5, bot - 11, 2, '#d8b04a')
        rect(b, x + 5, bot - 12, 1, 1, '#a87a2a')
        disc(b, x + 14, bot - 13, 3, '#d8a23a')
        rect(b, x + 12, bot - 15, 1, 2, '#f4d27a')
        rect(b, x + 13, bot - 14, 3, 3, '#33465a')
        rect(b, x + 13, bot - 14, 1, 1, '#bfe4f8')
        rect(b, x + 11, bot - 10, 7, 1, '#b07a2a')
        rect(b, x - 5, bot - 28, 1, 28, '#f4f0e4')
        rect(b, x + 20, bot - 28, 1, 28, '#f4f0e4')
        rect(b, x - 6, bot - 27, 28, 1, '#8a6a4a')
        for (let i = 0; i < 5; i++) {
          const sw = Math.round(Math.sin(this.t * 1.8 + i * 1.3) * 0.7)
          const sy = bot - 22 - (i % 2)
          rect(b, x - 1 + i * 5, bot - 26, 1, 2 - (i % 2), '#c8b48a')
          disc(b, x - 1 + i * 5 + sw, sy, 2, i % 2 ? '#e8c66a' : '#d8b04a')
          rect(b, x - 2 + i * 5 + sw, sy - 1, 1, 1, '#fff0b4')
          rect(b, x + i * 5 + sw, sy, 1, 1, '#a87a2a')
        }
        for (const [dx, dy, k] of [[-6, -29, 0], [-4, -30, 1], [-7, -26, 1], [-5, -24, 0], [-3, -28, 0]] as const) rect(b, x + dx, bot + dy, 2, 2, k ? '#ee7ab4' : '#d8408a')
        rect(b, x - 6, bot - 22, 1, 2, '#4e8a3a')
        break
      }
      case 'eskisehir': {
        // çibörek tavası: kızgın yağda yarım ay çibörekler
        rect(b, x - 4, bot - 6, 26, 6, '#5e4634')
        rect(b, x - 2, bot - 11, 22, 5, '#3a3440')
        rect(b, x - 2, bot - 11, 22, 1, '#6a6474')
        rect(b, x - 1, bot - 10, 20, 1, '#e8b84a')
        rect(b, x + 20, bot - 10, 6, 1, '#3a3440')
        for (let i = 0; i < 3; i++) {
          const bob = Math.sin(this.t * 7 + i * 2) > 0 ? 1 : 0
          disc(b, x + 3 + i * 6, bot - 11 - bob, 3, '#e8b456', true)
          rect(b, x + 1 + i * 6, bot - 12 - bob, 1, 1, '#b87628')
        }
        for (let i = 0; i < 2; i++) rect(b, x + 4 + i * 8, bot - 17 - Math.round(Math.sin(this.t * 3 + i)), 1, 3, 'rgba(255,255,255,0.5)')
        break
      }
      case 'erzurum': {
        // cağ kebabı: yatay döner, önünde odun ateşi
        rect(b, x - 4, bot - 6, 26, 6, '#5e4634')
        rect(b, x - 2, bot - 18, 2, 12, '#8a8e98')
        rect(b, x + 20, bot - 18, 2, 12, '#8a8e98')
        rect(b, x - 2, bot - 17, 24, 1, '#8a8e98')
        for (let i = 0; i < 5; i++) rect(b, x + 1 + i * 4, bot - 20, 3, 7, i % 2 ? '#8a4a24' : '#a8602e')
        for (let i = 0; i < 4; i++) rect(b, x + 3 + i * 5, bot - 9 - (Math.sin(this.t * 9 + i) > 0 ? 2 : 0), 2, 3, i % 2 ? '#f2c14e' : '#e8794a')
        break
      }
      case 'canakkale': {
        // peynir helvası tezgâhı: tepside altın kızarmış dilimler, yanında seramik testi
        rect(b, x - 4, bot - 9, 26, 9, '#7a5234')
        rect(b, x - 6, bot - 12, 30, 3, '#e8dcc0')
        for (let i = 0; i < 5; i++) {
          rect(b, x - 3 + i * 5, bot - 15, 4, 3, '#e8b85a')
          rect(b, x - 3 + i * 5, bot - 15, 4, 1, '#c8843a')
        }
        rect(b, x + 22, bot - 20, 4, 8, '#5a8a4a')
        rect(b, x + 23, bot - 22, 2, 2, '#a86a34')
        rect(b, x - 6, bot - 25, 32, 2, '#d6403a')
        rect(b, x - 6, bot - 23, 1, 11, '#7a5234')
        rect(b, x + 25, bot - 23, 1, 11, '#7a5234')
        break
      }
      case 'sinop': {
        // mantı ve nokul tezgâhı: buğusu tüten sini
        rect(b, x - 4, bot - 9, 26, 9, '#5e4634')
        rect(b, x - 6, bot - 12, 30, 3, '#c8ccd4')
        for (let i = 0; i < 6; i++) rect(b, x - 3 + i * 4, bot - 14, 3, 2, '#f0e4c8')
        for (let i = 0; i < 3; i++) rect(b, x + 1 + i * 7, bot - 18 - Math.round(Math.sin(this.t * 3 + i) * 1), 1, 3, 'rgba(255,255,255,0.5)')
        rect(b, x - 6, bot - 25, 32, 2, '#2a6a86')
        rect(b, x - 6, bot - 23, 1, 11, '#5e4634')
        rect(b, x + 25, bot - 23, 1, 11, '#5e4634')
        break
      }
      case 'diyarbakir': {
        // karpuz sergisi: üst üste dizili koca karpuzlar, biri yarılmış
        rect(b, x - 6, bot - 3, 32, 3, '#6a4a32')
        for (const [dx, dy] of [[-2, 0], [8, 0], [18, 0], [3, -8], [13, -8]] as const) {
          disc(b, x + dx + 4, bot - 8 + dy, 5, '#2e6a30')
          rect(b, x + dx + 2, bot - 11 + dy, 1, 6, '#1e4a22')
          rect(b, x + dx + 5, bot - 12 + dy, 1, 7, '#1e4a22')
        }
        disc(b, x + 8, bot - 23, 5, '#e24a48', true)
        rect(b, x + 3, bot - 23, 11, 1, '#e8f0d0')
        break
      }
      case 'trabzon': {
        // hamsi tezgâhı: tepside sıra sıra gümüş balık, limon
        rect(b, x - 4, bot - 9, 26, 9, '#6a4a32')
        rect(b, x - 6, bot - 12, 30, 3, '#3a6a8a')
        for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 7; i++) {
          const fx = x - 4 + i * 4 + r2 * 2
          const fy = bot - 15 - r2 * 3
          rect(b, fx, fy, 3, 1, '#c8d4e0')
          rect(b, fx + 3, fy, 1, 1, '#7a8a9a')
        }
        disc(b, x + 22, bot - 15, 2, '#f2d34a')
        rect(b, x - 6, bot - 24, 30, 2, '#d6403a')
        rect(b, x - 6, bot - 22, 1, 10, '#6a4a32')
        rect(b, x + 23, bot - 22, 1, 10, '#6a4a32')
        break
      }
      case 'konya': {
        // etli ekmek fırını: taş fırın, uzun kürek, ekmek
        rect(b, x - 4, bot - 18, 24, 18, '#8a6a4a')
        disc(b, x + 8, bot - 18, 12, '#8a6a4a', true)
        rect(b, x + 3, bot - 12, 10, 8, '#2a1a14')
        disc(b, x + 8, bot - 12, 5, '#2a1a14', true)
        rect(b, x + 4, bot - 8, 8, 2, '#f28c28')
        rect(b, x + 5, bot - 9, 6, 1, '#ffd36a')
        rect(b, x + 14, bot - 6, 18, 1, '#a07a58')
        rect(b, x + 26, bot - 8, 10, 3, '#e0a860')
        rect(b, x + 27, bot - 8, 8, 1, '#c86a3a')
        break
      }
      case 'nevsehir': {
        // Avanos çömlekçisi: çark ve testiler
        rect(b, x - 2, bot - 6, 14, 6, '#6a4a3a')
        disc(b, x + 5, bot - 8, 5, '#3a2a24')
        rect(b, x + 2, bot - 16, 6, 8, '#c8603a')
        rect(b, x + 3, bot - 18, 4, 2, '#a84a2a')
        for (let i = 0; i < 3; i++) {
          rect(b, x + 14 + i * 6, bot - 9, 5, 9, '#c8603a')
          rect(b, x + 15 + i * 6, bot - 11, 3, 2, '#a84a2a')
          rect(b, x + 14 + i * 6, bot - 6, 5, 1, '#f0c890')
        }
        break
      }
      case 'gaziantep': {
        // baklava tepsisi ve fıstık çuvalı
        rect(b, x - 4, bot - 10, 24, 10, '#5a3c26')
        rect(b, x - 4, bot - 10, 24, 1, '#7a5638')
        disc(b, x + 8, bot - 13, 11, '#b8682e', true)
        for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) rect(b, x - 1 + i * 2 + j, bot - 15 + j * 2, 2, 2, (i + j) % 2 ? '#eab24a' : '#86c040')
        rect(b, x + 22, bot - 12, 10, 12, '#c8a878')
        rect(b, x + 23, bot - 14, 8, 3, '#86c040')
        rect(b, x + 22, bot - 12, 10, 1, '#a88858')
        break
      }
      case 'kocaeli': {
        // pişmaniye tezgâhı: pembe kutular
        rect(b, x - 4, bot - 10, 26, 10, '#7a5a40')
        rect(b, x - 4, bot - 10, 26, 1, '#a07a58')
        for (let i = 0; i < 4; i++) {
          rect(b, x - 2 + i * 6, bot - 16, 5, 6, '#e88aa0')
          rect(b, x - 1 + i * 6, bot - 15, 3, 3, '#fbf6ec')
        }
        for (let i = 0; i < 3; i++) {
          rect(b, x + 1 + i * 6, bot - 21, 5, 5, '#d8708a')
          rect(b, x + 2 + i * 6, bot - 20, 3, 2, '#fbf6ec')
        }
        rect(b, x - 6, bot - 28, 30, 3, '#e86a8a')
        for (let i = 0; i < 30; i += 6) rect(b, x - 6 + i, bot - 25, 3, 2, '#fbf6ec')
        break
      }
      case 'ordu': {
        // fındık çuvalları ve harman
        rect(b, x - 8, bot - 2, 34, 2, '#7a8a9a')
        for (let i = 0; i < 14; i++) rect(b, x - 6 + i * 2, bot - 4 - (i % 2), 2, 2, i % 3 ? '#a8682c' : '#7a4418')
        for (const sx of [x + 14, x + 20]) {
          rect(b, sx, bot - 12, 6, 10, '#c8b48a')
          rect(b, sx + 1, bot - 13, 4, 1, '#a8682c')
        }
        break
      }
      case 'adana': {
        // kebap mangalı ve şalgam şişeleri
        const fl = Math.floor(this.t * 8) % 2
        rect(b, x - 2, bot - 10, 22, 4, '#3a3440')
        rect(b, x, bot - 6, 2, 6, '#2a2430')
        rect(b, x + 16, bot - 6, 2, 6, '#2a2430')
        for (let i = 0; i < 5; i++) rect(b, x + i * 4, bot - 11 - fl, 3, 1, i % 2 ? '#f28c28' : '#ffd36a')
        for (let i = 0; i < 3; i++) {
          rect(b, x - 1, bot - 14 - i * 2, 22, 1, '#9aa3b5')
          rect(b, x + 3 + i * 2, bot - 15 - i * 2, 10, 2, '#8a3a24')
        }
        for (let k = 0; k < 4; k++) rect(b, x + 6 + k * 2, bot - 20 - k * 3 - fl, 2, 2, 'rgba(230,230,230,0.45)')
        for (let i = 0; i < 2; i++) {
          rect(b, x + 24 + i * 4, bot - 10, 3, 10, '#6a1a3a')
          rect(b, x + 25 + i * 4, bot - 12, 1, 2, '#6a1a3a')
        }
        break
      }
      case 'ardahan': {
        // odun yığını ve semaver
        for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) {
          disc(b, x + i * 6 + r * 3, bot - 3 - r * 5, 3, '#6a4a30')
          rect(b, x + i * 6 + r * 3, bot - 3 - r * 5, 1, 1, '#c8a070')
        }
        rect(b, x - 2, bot - 18, 26, 2, '#f6faff')
        rect(b, x + 26, bot - 14, 8, 14, '#c88a3a')
        rect(b, x + 27, bot - 18, 6, 4, '#a86a24')
        rect(b, x + 29, bot - 21, 2, 3, '#a86a24')
        rect(b, x + 34, bot - 8, 3, 1, '#a86a24')
        break
      }
      case 'izmir': {
        // boyoz tezgâhı: tepsiler, yumurtalar, çay
        rect(b, x - 4, bot - 12, 24, 3, '#8a6a4a')
        rect(b, x - 2, bot - 9, 2, 9, '#5a3c26')
        rect(b, x + 16, bot - 9, 2, 9, '#5a3c26')
        rect(b, x - 3, bot - 15, 22, 3, '#c8c4cc')
        for (let i = 0; i < 6; i++) disc(b, x + i * 3, bot - 16, 1, '#e0a040')
        for (let i = 0; i < 3; i++) rect(b, x + 1 + i * 3, bot - 19, 2, 3, '#f4efe6')
        rect(b, x + 13, bot - 20, 3, 4, 'rgba(200,60,40,0.9)')
        rect(b, x + 13, bot - 20, 3, 1, '#f4efe6')
        break
      }
      case 'ankara': {
        // Kale kuruyemişçisi: çuvallar
        const cols = ['#c87a3a', '#e0b050', '#8a4a2a', '#d8c8a0']
        for (let i = 0; i < 4; i++) {
          const sx = x - 6 + i * 8
          rect(b, sx, bot - 10, 7, 10, '#b8a078')
          rect(b, sx, bot - 11, 7, 2, cols[i])
          rect(b, sx + 1, bot - 12, 5, 1, cols[i])
        }
        rect(b, x - 7, bot - 24, 34, 2, '#c8302a')
        for (let i = 0; i < 34; i += 6) rect(b, x - 7 + i, bot - 22, 3, 2, '#f4efe6')
        break
      }
      case 'mardin': {
        rect(b, x - 6, bot - 2, 28, 2, '#a83a2a')
        for (let i = 0; i < 28; i += 4) rect(b, x - 6 + i, bot - 2, 2, 1, '#f2c14e')
        rect(b, x - 2, bot - 9, 20, 2, '#7a4a24')
        rect(b, x, bot - 7, 2, 5, '#5a3c26')
        rect(b, x + 14, bot - 7, 2, 5, '#5a3c26')
        // cezve ve mırra fincanları
        rect(b, x + 2, bot - 14, 5, 5, '#c87a3a')
        rect(b, x + 7, bot - 13, 3, 1, '#c87a3a')
        rect(b, x + 11, bot - 11, 2, 2, '#f4efe6')
        rect(b, x + 14, bot - 11, 2, 2, '#f4efe6')
        // buhar
        const t = Math.floor(this.t * 3) % 3
        rect(b, x + 4, bot - 17 - t, 1, 2, 'rgba(255,255,255,0.5)')
        // telkari vitrin
        rect(b, x - 8, bot - 26, 10, 14, '#5a3c26')
        rect(b, x - 7, bot - 25, 8, 12, '#2a2236')
        for (let i = 0; i < 3; i++) rect(b, x - 5 + (i % 2) * 3, bot - 23 + i * 4, 2, 2, '#e6ebf2')
        break
      }
      case 'malatya': {
        rect(b, x - 6, bot - 24, 30, 3, '#d9741a')
        for (let i = 0; i < 30; i += 6) rect(b, x - 6 + i, bot - 21, 3, 2, '#f4efe6')
        rect(b, x - 5, bot - 21, 2, 21, '#7a4a24')
        rect(b, x + 21, bot - 21, 2, 21, '#7a4a24')
        for (let k = 0; k < 3; k++) {
          const cx = x - 2 + k * 8
          rect(b, cx, bot - 8, 7, 8, '#a86a38')
          rect(b, cx, bot - 8, 7, 1, '#d29a5a')
          for (let i = 0; i < 4; i++) disc(b, cx + 1 + i * 2, bot - 9, 1, i % 2 ? '#f39a2e' : '#ffb84a')
        }
        for (let i = 0; i < 5; i++) disc(b, x + 1 + i * 4, bot - 13, 1, '#e8832a')
        break
      }
      case 'corum': {
        // leblebi kazanı + çuvallar
        const fl = Math.floor(this.t * 8) % 2
        rect(b, x, bot - 4, 14, 4, '#3a2a22')
        rect(b, x + 3, bot - 7 - fl, 2, 3 + fl, '#f28c28')
        rect(b, x + 8, bot - 6 + fl, 2, 2 + fl, '#ffd36a')
        rect(b, x - 1, bot - 12, 16, 5, '#b87333')
        rect(b, x - 2, bot - 13, 18, 1, '#d8955a')
        for (let i = 0; i < 6; i++) rect(b, x + 1 + i * 2, bot - 14, 1, 1, '#f2e2b4')
        for (const sx of [x + 17, x + 23]) {
          rect(b, sx, bot - 10, 6, 10, '#c9b27a')
          rect(b, sx + 1, bot - 11, 4, 1, '#a88a52')
          rect(b, sx + 1, bot - 12, 4, 1, '#f2e2b4')
        }
        break
      }
      case 'sivas': {
        // Sivas halısı askıda
        rect(b, x - 4, bot - 28, 24, 1, '#5a3c26')
        rect(b, x - 4, bot - 28, 1, 28, '#5a3c26')
        rect(b, x + 19, bot - 28, 1, 28, '#5a3c26')
        rect(b, x - 1, bot - 26, 18, 18, '#8a1e2a')
        rect(b, x + 1, bot - 24, 14, 14, '#1d3f6a')
        rect(b, x + 3, bot - 22, 10, 10, '#c9a24a')
        rect(b, x + 6, bot - 19, 4, 4, '#8a1e2a')
        for (let i = 0; i < 18; i += 2) rect(b, x - 1 + i, bot - 8, 1, 2, '#e8dcc0')
        rect(b, x - 1, bot - 26, 18, 1, '#f4f8ff')
        break
      }
      case 'bayburt': {
        rect(b, x - 4, bot - 10, 14, 10, '#c9a24a')
        rect(b, x - 4, bot - 10, 14, 1, '#e8c86a')
        rect(b, x - 4, bot - 6, 14, 1, '#a8822a')
        rect(b, x - 4, bot - 11, 14, 2, '#e6edf7')
        rect(b, x + 12, bot - 12, 14, 2, '#7a5a40')
        rect(b, x + 12, bot - 7, 14, 2, '#7a5a40')
        for (let i = 0; i < 3; i++) rect(b, x + 12 + i * 6, bot - 14, 2, 14, '#5e4634')
        break
      }
    }
  }

  /** Şehrin ikinci simge nesnesi: tramvay, telkari vitrini, güneş kursu, çay ocağı */
  private drawCityProp(b: Ctx, x: number, bot: number) {
    switch (this.city) {
      case 'istanbul': {
        // nostaljik tramvay: kırmızı-krem gövde, pantograf, raylar
        rect(b, x - 16, bot - 1, 48, 1, '#5a5a66')
        rect(b, x - 14, bot - 20, 44, 16, '#c8302a')
        rect(b, x - 14, bot - 20, 44, 2, '#e8564a')
        rect(b, x - 14, bot - 10, 44, 3, '#f4ead8')
        for (let i = 0; i < 5; i++) rect(b, x - 11 + i * 8, bot - 17, 6, 5, '#cfe4f0')
        rect(b, x - 14, bot - 4, 44, 2, '#3a2a2a')
        for (const wx of [x - 8, x + 20]) disc(b, wx, bot - 2, 2, '#2a2222')
        rect(b, x + 6, bot - 26, 1, 6, '#3a3a40')
        rect(b, x + 2, bot - 26, 9, 1, '#3a3a40')
        rect(b, x + 1, bot - 18, 4, 2, '#f2c14e')
        break
      }
      case 'mardin': {
        // telkari vitrini: ahşap raf, ışıkta parlayan gümüş işler
        rect(b, x - 2, bot - 22, 20, 22, '#6a4a32')
        rect(b, x, bot - 20, 16, 18, '#2a2028')
        const glint = Math.floor(this.t * 3) % 4
        for (let i = 0; i < 4; i++) {
          const gx = x + 2 + (i % 2) * 8
          const gy = bot - 18 + Math.floor(i / 2) * 8
          disc(b, gx + 2, gy + 2, 2, '#c8d0dc')
          rect(b, gx + 2, gy + 2, 1, 1, i === glint ? '#ffffff' : '#8a96a8')
        }
        rect(b, x - 2, bot - 23, 20, 1, '#8a6a4a')
        break
      }
      case 'corum': {
        // Hitit güneş kursu: taş kaide üstünde tunç halka ve geyik
        rect(b, x + 3, bot - 6, 10, 6, '#9a8a6a')
        rect(b, x + 7, bot - 10, 2, 4, '#7a5a2a')
        for (let a = 0; a < 20; a++) {
          const ang = Math.PI + (a / 19) * Math.PI
          rect(b, x + 8 + Math.round(Math.cos(ang) * 7), bot - 14 + Math.round(Math.sin(ang) * 7), 1, 1, '#c8862e')
        }
        rect(b, x + 6, bot - 16, 4, 3, '#a86a24')
        rect(b, x + 5, bot - 19, 1, 3, '#a86a24')
        rect(b, x + 10, bot - 19, 1, 3, '#a86a24')
        for (const dx of [1, 8, 15]) rect(b, x + dx, bot - 14 - (dx === 8 ? 7 : 3), 1, 1, '#f2c14e')
        break
      }
      case 'trabzon': {
        // çay ocağı: semaver, ince belli bardak
        rect(b, x + 3, bot - 4, 10, 4, '#5e4634')
        rect(b, x + 5, bot - 16, 6, 12, '#c8a050')
        rect(b, x + 6, bot - 19, 4, 3, '#a87a30')
        rect(b, x + 11, bot - 10, 3, 1, '#a87a30')
        rect(b, x + 15, bot - 8, 2, 4, 'rgba(220,240,255,0.7)')
        rect(b, x + 15, bot - 7, 2, 2, '#a8301e')
        if (Math.sin(this.t * 2) > 0) rect(b, x + 7, bot - 22, 1, 2, 'rgba(255,255,255,0.5)')
        break
      }
      default:
        this.drawLandmarkProp(b, x, bot)
    }
  }

  /** Şehrin kendine özgü küçük nesnesi: bölümü her yerde o şehre bağlar. */
  private drawLandmarkProp(b: Ctx, x: number, bot: number) {
    switch (this.city) {
      case 'edirne': {
        // Kırkpınar'ın altın kemeri, kaidede
        rect(b, x + 2, bot - 6, 12, 6, '#8a7a5e')
        rect(b, x + 1, bot - 7, 14, 1, '#b4a48a')
        rect(b, x + 2, bot - 14, 12, 5, '#f2c14e')
        rect(b, x + 2, bot - 14, 12, 1, '#fff0b0')
        rect(b, x + 6, bot - 15, 4, 7, '#c8922a')
        rect(b, x + 7, bot - 13, 2, 3, '#d6403a')
        break
      }
      case 'bursa': {
        // Karagöz perdesi: iki sopanın arasında aydınlık bez, arkasında suret
        rect(b, x - 2, bot - 26, 1, 26, '#5e4634')
        rect(b, x + 17, bot - 26, 1, 26, '#5e4634')
        rect(b, x - 1, bot - 25, 18, 16, '#f6e8c0')
        disc(b, x + 5, bot - 18, 2, '#3a2a44')
        rect(b, x + 4, bot - 16, 3, 6, '#3a2a44')
        rect(b, x + 3, bot - 21, 4, 1, '#3a2a44')
        disc(b, x + 12, bot - 18, 2, '#3a2a44')
        rect(b, x + 11, bot - 16, 3, 6, '#3a2a44')
        rect(b, x + 10, bot - 22, 5, 2, '#3a2a44')
        break
      }
      case 'antalya': {
        // Hadrian Kapısı'ndan bir kemer parçası
        rect(b, x, bot - 20, 4, 20, '#d8c8a8')
        rect(b, x + 12, bot - 20, 4, 20, '#d8c8a8')
        rect(b, x - 1, bot - 24, 18, 4, '#e8dcc0')
        rect(b, x - 1, bot - 25, 18, 1, '#b8a888')
        disc(b, x + 8, bot - 20, 4, '#b8a888', true)
        rect(b, x, bot - 2, 4, 2, '#b8a888')
        rect(b, x + 12, bot - 2, 4, 2, '#b8a888')
        break
      }
      case 'sanliurfa': {
        // Göbeklitepe dikilitaşı: T biçimli, üstünde tilki kabartması
        rect(b, x + 5, bot - 22, 6, 22, '#c8a878')
        rect(b, x + 1, bot - 27, 14, 6, '#d8b888')
        rect(b, x + 1, bot - 27, 14, 1, '#f0d8a8')
        rect(b, x + 6, bot - 16, 3, 2, '#8a6a44')
        rect(b, x + 7, bot - 14, 1, 6, '#8a6a44')
        rect(b, x + 9, bot - 17, 1, 1, '#8a6a44')
        break
      }
      case 'rize': {
        // koca pirinç semaver, taş kaidede; tepesinde demlik, buğusu tüter
        rect(b, x + 1, bot - 3, 14, 3, '#8a8478')
        rect(b, x + 1, bot - 3, 14, 1, '#aaa496')
        rect(b, x + 5, bot - 5, 6, 2, '#d8a83a')
        rect(b, x + 3, bot - 17, 10, 12, '#c8683a')
        rect(b, x + 2, bot - 15, 12, 8, '#c8683a')
        rect(b, x + 3, bot - 16, 2, 10, '#e08a5a')
        rect(b, x + 12, bot - 15, 2, 8, '#9a4a26')
        rect(b, x + 2, bot - 14, 12, 1, '#e8b84a')
        rect(b, x + 2, bot - 9, 12, 1, '#e8b84a')
        rect(b, x, bot - 14, 2, 1, '#d8a83a')
        rect(b, x, bot - 14, 1, 4, '#d8a83a')
        rect(b, x + 14, bot - 10, 2, 1, '#d8a83a')
        rect(b, x + 15, bot - 10, 1, 2, '#d8a83a')
        rect(b, x + 5, bot - 19, 6, 2, '#d8a83a')
        rect(b, x + 5, bot - 23, 6, 4, '#f8f6f0')
        rect(b, x + 6, bot - 22, 1, 1, '#3a8ac8')
        rect(b, x + 9, bot - 21, 1, 1, '#3a8ac8')
        rect(b, x + 11, bot - 22, 2, 1, '#f8f6f0')
        rect(b, x + 7, bot - 24, 2, 1, '#f8f6f0')
        if (Math.sin(this.t * 2.5) > -0.2) rect(b, x + 13, bot - 27 - Math.round(Math.sin(this.t * 2.5)), 1, 3, 'rgba(255,255,255,0.55)')
        break
      }
      case 'artvin': {
        // karakovan: oyulmuş kütük kovan, direğe asılı; ağzında arılar
        rect(b, x + 7, bot - 14, 2, 14, '#5a4030')
        rect(b, x + 1, bot - 26, 14, 1, '#5a4030')
        rect(b, x + 3, bot - 25, 1, 2, '#c8b48a')
        rect(b, x + 12, bot - 25, 1, 2, '#c8b48a')
        rect(b, x + 1, bot - 23, 14, 9, '#8a6a46')
        rect(b, x + 1, bot - 23, 14, 1, '#a8885a')
        rect(b, x + 1, bot - 15, 14, 1, '#6a4e32')
        for (const dy of [-20, -17]) rect(b, x + 1, bot + dy, 14, 1, '#6e5236')
        rect(b, x, bot - 22, 1, 7, '#5a4030')
        rect(b, x + 15, bot - 22, 1, 7, '#5a4030')
        rect(b, x + 7, bot - 18, 2, 2, '#2a1e16')
        for (let k = 0; k < 2; k++) {
          const a = this.t * 3 + k * 3
          const bx = x + 8 + Math.round(Math.cos(a) * 5)
          const by = bot - 17 + Math.round(Math.sin(a * 1.3) * 3)
          rect(b, bx, by, 2, 1, '#f2c14e')
          rect(b, bx + 1, by, 1, 1, '#2a2420')
        }
        rect(b, x + 4, bot - 1, 8, 1, '#4a3424')
        break
      }
      case 'kars': {
        // Ani'den bir taş: kızıl tüften küçük kilise maketi, konik kubbe, üstünde kar
        rect(b, x + 1, bot - 2, 14, 2, '#6c6a72')
        rect(b, x + 2, bot - 13, 12, 11, '#9a5a4a')
        rect(b, x + 2, bot - 13, 2, 11, '#b8786a')
        rect(b, x + 12, bot - 13, 2, 11, '#7a4236')
        rect(b, x + 5, bot - 18, 6, 5, '#9a5a4a')
        for (let i = 0; i < 4; i++) rect(b, x + 5 + i, bot - 19 - i, 6 - i * 2, 1, '#8a4a3e')
        rect(b, x + 6, bot - 22, 4, 1, '#f6f9fd')
        rect(b, x + 1, bot - 14, 14, 1, '#f6f9fd')
        rect(b, x + 7, bot - 9, 2, 7, '#3a2420')
        rect(b, x + 7, bot - 10, 2, 1, '#3a2420')
        rect(b, x + 4, bot - 11, 1, 3, '#5a3028')
        rect(b, x + 11, bot - 11, 1, 3, '#5a3028')
        break
      }
      case 'bitlis': {
        // Ahlat mezar taşı: ince uzun, sivri tepeli, oyma kuşaklı; dibinde ot
        rect(b, x + 5, bot - 24, 6, 24, '#8a6a58')
        rect(b, x + 5, bot - 24, 1, 24, '#a8887a')
        rect(b, x + 10, bot - 24, 1, 24, '#6a4e40')
        for (let i = 0; i < 3; i++) rect(b, x + 5 + i, bot - 25 - i, 6 - i * 2, 1, '#8a6a58')
        rect(b, x + 6, bot - 21, 4, 1, '#5a4236')
        rect(b, x + 7, bot - 19, 2, 3, '#5a4236')
        rect(b, x + 6, bot - 15, 4, 1, '#5a4236')
        for (let i = 0; i < 3; i++) rect(b, x + 6 + (i % 2) * 2, bot - 13 + i * 3, 2, 1, '#5a4236')
        rect(b, x + 3, bot - 2, 10, 2, '#6a5244')
        for (const [dx, h] of [[3, 2], [4, 3], [12, 2]] as const) rect(b, x + dx, bot - 2 - h, 1, h, '#6a7a3a')
        break
      }
      case 'giresun': {
        // karaya çekilmiş Karadeniz kayığı: kalkık burun, boyalı tekne, takozların üstünde; yanında kürek
        rect(b, x + 2, bot - 3, 3, 3, '#5a3c26')
        rect(b, x + 13, bot - 3, 3, 3, '#5a3c26')
        rect(b, x - 2, bot - 13, 2, 4, '#c8402e')
        rect(b, x + 18, bot - 12, 2, 3, '#c8402e')
        for (let i = 0; i < 7; i++) {
          const ins = Math.round(i * 0.4 + (i > 4 ? i - 4 : 0))
          rect(b, x - 1 + ins, bot - 10 + i, 21 - ins * 2, 1, i === 0 ? '#f4efe2' : i === 2 ? '#f4efe2' : i === 6 ? '#2e2620' : '#2e6aa0')
        }
        rect(b, x + 1, bot - 9, 17, 1, '#4a3a2e')
        rect(b, x + 3, bot - 7, 1, 1, '#f2c14e')
        rect(b, x + 22, bot - 16, 1, 16, '#8a6a46')
        rect(b, x + 21, bot - 4, 3, 4, '#a8885a')
        break
      }
      case 'tokat': {
        // Saat Kulesi: kesme taş gövde, dört yüzlü saat, kurşun külah; ibreleri saate bağlı döner
        rect(b, x + 3, bot - 2, 10, 2, '#7a6a5a')
        rect(b, x + 4, bot - 22, 8, 20, '#c8b49a')
        rect(b, x + 4, bot - 22, 2, 20, '#e0d0b8')
        rect(b, x + 10, bot - 22, 2, 20, '#9a8670')
        for (const dy of [-8, -15]) rect(b, x + 4, bot + dy, 8, 1, '#a8927a')
        rect(b, x + 7, bot - 6, 2, 4, '#4a3a3e')
        rect(b, x + 3, bot - 23, 10, 1, '#8a7660')
        for (let i = 0; i < 6; i++) rect(b, x + 4 + i * 0.6, bot - 24 - i, 8 - i * 1.2, 1, '#5a6070')
        rect(b, x + 7, bot - 31, 2, 2, '#f2c14e')
        disc(b, x + 8, bot - 19, 2, '#f4ead8')
        const a = this.t * 0.6
        rect(b, x + 8 + Math.round(Math.cos(a) * 1.4), bot - 19 + Math.round(Math.sin(a) * 1.4), 1, 1, '#2a2420')
        rect(b, x + 8, bot - 19, 1, 1, '#2a2420')
        break
      }
      case 'aydin': {
        // Selçuk'taki tek Artemis sütunu: yivli mermer gövde, kaide ve başlık; tepesinde dal yığınından leylek yuvası ve bir leylek
        rect(b, x + 1, bot - 3, 14, 3, '#cfc8b8')
        rect(b, x + 2, bot - 5, 12, 2, '#e4ded0')
        rect(b, x + 4, bot - 34, 8, 29, '#f0ece2')
        rect(b, x + 4, bot - 34, 1, 29, '#fffcf4')
        rect(b, x + 10, bot - 34, 2, 29, '#c4beb0')
        for (let i = 0; i < 3; i++) rect(b, x + 6 + i * 2, bot - 32, 1, 26, 'rgba(120,112,98,0.28)')
        rect(b, x + 2, bot - 37, 12, 3, '#f0ece2')
        rect(b, x + 1, bot - 38, 14, 1, '#c4beb0')
        for (let i = 0; i < 7; i++) rect(b, x + 1 + i * 2, bot - 41 - (i % 3), 3, 2, '#7a5a3a')
        rect(b, x + 6, bot - 49, 2, 7, '#f6f2ec')
        rect(b, x + 6, bot - 50, 5, 1, '#e8582e')
        rect(b, x + 9, bot - 51, 1, 1, '#1c1a20')
        if (Math.sin(this.t * 1.7) > 0.7) rect(b, x + 5, bot - 48, 1, 4, '#1c1a20')
        break
      }
      case 'mersin': {
        // Kızkalesi'nin burcu: dalgaların vurduğu kaya üstünde mazgallı taş kule, tepede kırmızı sancak
        rect(b, x, bot - 4, 16, 4, '#6a5a44')
        rect(b, x + 3, bot - 26, 10, 22, '#d8c8a4')
        rect(b, x + 3, bot - 26, 2, 22, '#efe2c4')
        rect(b, x + 11, bot - 26, 2, 22, '#a8946e')
        for (let i = 0; i < 3; i++) rect(b, x + 3 + i * 4, bot - 29, 2, 3, '#d8c8a4')
        rect(b, x + 7, bot - 18, 2, 4, '#3e3226')
        rect(b, x + 6, bot - 9, 4, 5, '#3e3226')
        rect(b, x + 8, bot - 37, 1, 8, '#4a3a2e')
        const fl = Math.round(Math.sin(this.t * 3) * 0.8)
        rect(b, x + 9, bot - 37 + fl, 4, 3, '#d0402a')
        const surf = Math.floor(this.t * 3) % 4
        rect(b, x - 1 + surf, bot - 2, 3, 1, 'rgba(240,250,255,0.85)')
        rect(b, x + 14 - surf, bot - 3, 3, 1, 'rgba(240,250,255,0.85)')
        break
      }
      case 'balikesir': {
        // Saat Kulesi: Galata'yı andıran yuvarlak kesme taş gövde, saat yüzü, sivri külah; ibresi saate bağlı döner
        rect(b, x + 1, bot - 3, 14, 3, '#7a6a58')
        rect(b, x + 1, bot - 3, 14, 1, '#9a8a76')
        rect(b, x + 3, bot - 28, 10, 25, '#d4c09c')
        rect(b, x + 3, bot - 28, 2, 25, '#ead8b6')
        rect(b, x + 11, bot - 28, 2, 25, '#a8946e')
        for (const dy of [-10, -17]) rect(b, x + 3, bot + dy, 10, 1, '#b4a07c')
        rect(b, x + 7, bot - 7, 2, 4, '#4a3a2e')
        rect(b, x + 6, bot - 14, 1, 2, '#4a3a2e')
        rect(b, x + 9, bot - 14, 1, 2, '#4a3a2e')
        rect(b, x + 2, bot - 29, 12, 1, '#8a7660')
        rect(b, x + 2, bot - 31, 12, 2, '#d4c09c')
        for (let i = 0; i < 3; i++) rect(b, x + 2 + i * 4, bot - 32, 2, 1, '#d4c09c')
        for (let i = 0; i < 10; i++) rect(b, x + 3 + Math.round(i * 0.45), bot - 33 - i, 10 - Math.round(i * 0.9), 1, i % 3 ? '#5a6478' : '#6e788c')
        rect(b, x + 8, bot - 46, 1, 3, '#f2c14e')
        disc(b, x + 8, bot - 22, 2, '#f4ead8')
        const a = this.t * 0.6
        rect(b, x + 8 + Math.round(Math.cos(a) * 1.4), bot - 22 + Math.round(Math.sin(a) * 1.4), 1, 1, '#2a2420')
        rect(b, x + 8, bot - 22, 1, 1, '#2a2420')
        break
      }
      case 'afyon': {
        // termal otelin kaplıca çeşmesi: mermer havuz başı, kurşun kubbeli küçük köşk, lüleden akan sıcak su ve tüten buhar
        rect(b, x - 1, bot - 4, 18, 4, '#e6e2da')
        rect(b, x - 1, bot - 4, 18, 1, '#ffffff')
        rect(b, x + 15, bot - 3, 2, 3, '#b8b4ac')
        rect(b, x, bot - 3, 16, 1, '#3ab8c4')
        rect(b, x + 2, bot - 18, 12, 14, '#ece6da')
        rect(b, x + 2, bot - 18, 2, 14, '#fffaf0')
        rect(b, x + 12, bot - 18, 2, 14, '#bcb4a6')
        rect(b, x + 5, bot - 14, 6, 7, '#5a6878')
        disc(b, x + 8, bot - 14, 3, '#5a6878', true)
        rect(b, x + 7, bot - 10, 2, 1, '#d8a050')
        rect(b, x + 8, bot - 9, 1, 5, 'rgba(160,226,240,0.85)')
        rect(b, x + 1, bot - 19, 14, 1, '#a8a094')
        disc(b, x + 8, bot - 19, 6, '#8a96a4', true)
        rect(b, x + 5, bot - 23, 2, 1, '#a8b4c2')
        rect(b, x + 8, bot - 29, 1, 4, '#f2c14e')
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.5 + i / 3) % 1
          const sx = x + 3 + i * 5 + Math.round(Math.sin(this.t * 1.6 + i * 2) * 1.5)
          const sy = bot - 6 - Math.round(k * 26)
          const r = 1 + Math.round(k * 2)
          disc(b, sx, sy, r, `rgba(250,250,252,${(0.6 * (1 - k)).toFixed(2)})`)
        }
        break
      }
      case 'bingol': {
        // yayla arı kovanları: taş üstünde üst üste iki renkli tahta kutu kovan, beyaz kapak, uçuş deliği; çevresinde vızıldayan arılar
        rect(b, x, bot - 3, 16, 3, '#7a6a58')
        rect(b, x, bot - 3, 16, 1, '#9a8a76')
        rect(b, x + 2, bot - 13, 12, 10, '#4a8ac8')
        rect(b, x + 2, bot - 13, 2, 10, '#6aa6dc')
        rect(b, x + 12, bot - 13, 2, 10, '#2e6aa0')
        rect(b, x + 6, bot - 6, 4, 1, '#1e1a16')
        rect(b, x + 2, bot - 22, 12, 9, '#e8c24a')
        rect(b, x + 2, bot - 22, 2, 9, '#f6dc7a')
        rect(b, x + 12, bot - 22, 2, 9, '#b8922a')
        rect(b, x + 2, bot - 14, 12, 1, '#6a5a3e')
        rect(b, x + 1, bot - 25, 14, 3, '#f0ece2')
        rect(b, x + 1, bot - 25, 14, 1, '#ffffff')
        rect(b, x + 13, bot - 24, 2, 2, '#c4beb0')
        rect(b, x + 7, bot - 17, 2, 1, '#1e1a16')
        for (let i = 0; i < 4; i++) {
          const a = this.t * (2.2 + i * 0.4) + i * 1.6
          const bx = x + 8 + Math.round(Math.cos(a) * (6 + i * 2))
          const by = bot - 18 + Math.round(Math.sin(a * 1.3) * (4 + i))
          rect(b, bx, by, 2, 1, '#f2c040')
          rect(b, bx + 1, by, 1, 1, '#2a1a12')
          rect(b, bx, by - 1, 1, 1, 'rgba(240,248,255,0.8)')
        }
        break
      }
      case 'adiyaman': {
        // Nemrut'tan düşmüş taş baş: kireçtaşı yüz, sivri külah (tiara), iri gözler ve burun; yanına yaslanmış, dibinde çakıl
        rect(b, x - 1, bot - 2, 18, 2, '#9a8468')
        for (let i = 0; i < 5; i++) rect(b, x + i * 4, bot - 3, 2, 1, '#c8b08c')
        rect(b, x + 2, bot - 16, 12, 14, '#dcc6a2')
        rect(b, x + 2, bot - 16, 4, 14, '#f0dfbe')
        rect(b, x + 12, bot - 16, 2, 14, '#a88e6e')
        for (let i = 0; i < 12; i++) {
          const w = Math.max(2, 12 - Math.round(i * 0.85))
          rect(b, x + 2 + Math.round(i * 0.55), bot - 17 - i, w, 1, i % 4 === 0 ? '#b49a78' : i < 6 ? '#dcc6a2' : '#e8d4b0')
        }
        rect(b, x + 2, bot - 17, 12, 1, '#a88e6e')
        rect(b, x + 4, bot - 12, 3, 1, '#7a6248')
        rect(b, x + 9, bot - 12, 3, 1, '#7a6248')
        rect(b, x + 5, bot - 11, 1, 1, '#4a3a2e')
        rect(b, x + 10, bot - 11, 1, 1, '#4a3a2e')
        rect(b, x + 7, bot - 11, 2, 4, '#c4ac88')
        rect(b, x + 8, bot - 11, 1, 4, '#a88e6e')
        rect(b, x + 6, bot - 5, 4, 1, '#8a7258')
        rect(b, x + 4, bot - 8, 1, 4, '#a88e6e')
        rect(b, x + 13, bot - 9, 1, 3, '#e0a03a')
        rect(b, x + 3, bot - 23, 2, 1, '#e0a03a')
        break
      }
      case 'kastamonu': {
        // Hasırcılar Çarşısı'nın sepeti: örgülü hasır gövde, kulp; içinde Taşköprü sarımsakları
        rect(b, x + 1, bot - 12, 14, 12, '#d8b464')
        for (let ky = bot - 12; ky < bot; ky += 2) rect(b, x + 1, ky, 14, 1, '#b88e40')
        for (let kx = x + 2; kx < x + 15; kx += 3) for (let ky = bot - 12; ky < bot; ky += 4) rect(b, kx, ky + ((kx - x) % 2) * 2, 1, 2, '#ecd08a')
        rect(b, x + 1, bot - 12, 1, 12, '#ecd08a')
        rect(b, x + 14, bot - 12, 1, 12, '#9a7432')
        rect(b, x, bot - 13, 16, 2, '#a88038')
        for (const [dx, h] of [[3, 3], [7, 4], [11, 3]] as const) {
          disc(b, x + dx + 1, bot - 14, 2, '#f4eee4', true)
          rect(b, x + dx, bot - 14, 1, 1, '#ffffff')
          rect(b, x + dx + 2, bot - 15, 1, 1, '#a86aa8')
          rect(b, x + dx + 1, bot - 15 - h, 1, h - 1, '#d8c49a')
        }
        for (let i = 0; i < 8; i++) {
          const ang = (i / 7) * Math.PI
          rect(b, x + 8 - Math.round(Math.cos(ang) * 8), bot - 13 - Math.round(Math.sin(ang) * 10), 1, 1, i % 2 ? '#a88038' : '#c89a4a')
        }
        break
      }
      case 'kutahya': {
        // çini fırını: kubbeli tuğla fırın, ağzında kor; yanında tuğla baca ve ince duman; önünde sırlanmayı bekleyen tabaklar
        rect(b, x, bot - 2, 18, 2, '#8a6448')
        rect(b, x + 1, bot - 13, 13, 11, '#b4603e')
        disc(b, x + 7, bot - 13, 6, '#b4603e', true)
        rect(b, x + 1, bot - 13, 2, 11, '#d07c54')
        disc(b, x + 5, bot - 15, 2, '#d07c54', true)
        rect(b, x + 12, bot - 13, 2, 11, '#7a3c28')
        for (const [dx, dy] of [[4, -10], [9, -7], [5, -5]] as const) rect(b, x + dx, bot + dy, 3, 1, 'rgba(90,40,24,0.4)')
        rect(b, x + 5, bot - 8, 5, 6, '#2a1a14')
        const glow = Math.floor(this.t * 4) % 2
        rect(b, x + 6, bot - 5, 3, 2, glow ? '#f28a2a' : '#e8642a')
        rect(b, x + 14, bot - 24, 3, 22, '#a8583a')
        rect(b, x + 14, bot - 24, 1, 22, '#c8704c')
        rect(b, x + 13, bot - 25, 5, 1, '#6e3626')
        const k = (this.t * 0.5) % 1
        disc(b, x + 15 + Math.round(Math.sin(this.t * 1.4) * 1.5), bot - 27 - Math.round(k * 8), 1 + Math.round(k * 2), `rgba(236,232,236,${(0.55 * (1 - k)).toFixed(2)})`)
        rect(b, x - 2, bot - 4, 4, 2, '#f2ede0')
        rect(b, x - 2, bot - 4, 4, 1, '#3aa6b4')
        break
      }
      case 'samsun': {
        // gemi çapası: ıslak kıyı taşına yaslanmış kara demir çapa, halkasından sarkan kalın halat; tırnaklarında yosun
        rect(b, x, bot - 2, 18, 2, '#6a7270')
        rect(b, x, bot - 2, 18, 1, '#8a9490')
        rect(b, x + 8, bot - 24, 2, 21, '#3a3e44')
        rect(b, x + 8, bot - 24, 1, 21, '#5e646c')
        rect(b, x + 4, bot - 20, 10, 2, '#3a3e44')
        rect(b, x + 4, bot - 20, 10, 1, '#5e646c')
        rect(b, x + 7, bot - 28, 4, 1, '#3a3e44')
        rect(b, x + 7, bot - 25, 4, 1, '#3a3e44')
        rect(b, x + 7, bot - 28, 1, 4, '#3a3e44')
        rect(b, x + 10, bot - 28, 1, 4, '#3a3e44')
        for (let i = 0; i < 7; i++) {
          rect(b, x + 7 - i, bot - 4 - Math.round(Math.sqrt(i) * 2.4), 2, 2, '#3a3e44')
          rect(b, x + 9 + i, bot - 4 - Math.round(Math.sqrt(i) * 2.4), 2, 2, '#3a3e44')
        }
        rect(b, x + 1, bot - 12, 2, 2, '#3a3e44')
        rect(b, x + 15, bot - 12, 2, 2, '#3a3e44')
        rect(b, x + 1, bot - 10, 2, 1, '#5e8a4a')
        rect(b, x + 15, bot - 10, 2, 1, '#5e8a4a')
        for (let i = 0; i < 6; i++) rect(b, x + 11 + Math.round(Math.sin(i * 0.9) * 1.5), bot - 25 + i * 3, 2, 3, i % 2 ? '#c8a86a' : '#a8884a')
        break
      }
      case 'isparta': {
        // gül sepeti: hasır örgü sepet, ağzına dek taze gül; yanında dökülmüş yapraklar
        rect(b, x, bot - 2, 18, 2, '#8a7a5e')
        rect(b, x + 2, bot - 12, 14, 10, '#b88a4e')
        for (let i = 0; i < 14; i += 2) rect(b, x + 2 + i, bot - 12, 1, 10, '#946a38')
        for (let y = bot - 10; y < bot - 2; y += 3) rect(b, x + 2, y, 14, 1, '#d8aa66')
        rect(b, x + 2, bot - 12, 2, 10, '#d8aa66')
        rect(b, x + 1, bot - 13, 16, 1, '#7a5430')
        // kulp
        for (let i = 0; i <= 12; i++) {
          const ang = (i / 12) * Math.PI
          rect(b, x + 9 - Math.round(Math.cos(ang) * 7), bot - 13 - Math.round(Math.sin(ang) * 9), 1, 1, i % 2 ? '#946a38' : '#b88a4e')
        }
        for (const [dx, dy, col] of [[2, -15, '#e8708e'], [5, -16, '#f6a6ba'], [8, -15, '#d8607e'], [11, -16, '#e8708e'], [14, -15, '#f6a6ba'], [4, -14, '#3e6a3e'], [12, -14, '#3e6a3e']] as const) {
          rect(b, x + dx, bot + dy, 3, 2, col)
          rect(b, x + dx, bot + dy, 1, 1, 'rgba(255,230,236,0.7)')
        }
        for (const dx of [-2, 19, 21]) rect(b, x + dx, bot - 3, 2, 1, '#f49ab2')
        break
      }
      case 'kahramanmaras': {
        // kırmızı biber dizisi: duvara çakılı çivide sallanan, ipe dizilmiş kuru biberler; altında bakır cezve
        rect(b, x + 8, bot - 30, 2, 2, '#5a4434')
        const sw = Math.round(Math.sin(this.t * 1.2) * 1)
        for (let i = 0; i < 9; i++) {
          const yy = bot - 28 + i * 3
          const xx = x + 8 + Math.round((i / 9) * sw)
          rect(b, xx - 1, yy, 2, 3, i % 3 === 1 ? '#a82a20' : '#c8382a')
          rect(b, xx + 1, yy + 1, 2, 2, i % 2 ? '#c8382a' : '#d84a34')
          rect(b, xx - 2, yy + 1, 1, 2, '#9a2a1e')
          rect(b, xx - 1, yy, 1, 1, '#e86a50')
        }
        rect(b, x + 9 + sw, bot - 2, 1, 1, '#3e6a2e')
        // bakır cezve: koni gövde, uzun sap
        rect(b, x + 13, bot - 6, 6, 6, '#c8763a')
        rect(b, x + 12, bot - 2, 8, 2, '#c8763a')
        rect(b, x + 13, bot - 6, 1, 6, '#f2b070')
        rect(b, x + 18, bot - 6, 2, 6, '#94502c')
        rect(b, x + 12, bot - 7, 8, 1, '#94502c')
        rect(b, x + 20, bot - 6, 6, 1, '#6a4a30')
        break
      }
      case 'manisa': {
        // Lidya sikkesi: taş kaidede dikili büyük elektrum sikke, üstünde kükreyen aslan başı; kenarında ılık pırıltı
        rect(b, x + 2, bot - 4, 14, 4, '#d4c4a2')
        rect(b, x + 6, bot - 7, 6, 3, '#b8a888')
        rect(b, x + 2, bot - 4, 14, 1, '#f2e6c8')
        rect(b, x + 14, bot - 4, 2, 4, '#a8987a')
        disc(b, x + 9, bot - 15, 9, '#a8782a')
        disc(b, x + 9, bot - 15, 8, '#e0b048')
        disc(b, x + 8, bot - 16, 6, '#eec460')
        // aslan başı (sağa bakar): yele tutamları, alın, açık ağız
        for (const [dx, dy] of [[-4, -4], [-5, -1], [-4, 2], [-2, -6], [1, -6]] as const) rect(b, x + 9 + dx, bot - 15 + dy, 2, 2, '#b07e26')
        rect(b, x + 7, bot - 18, 5, 4, '#c8922e')
        rect(b, x + 11, bot - 17, 3, 2, '#c8922e')
        rect(b, x + 10, bot - 17, 1, 1, '#5a3a14')
        rect(b, x + 11, bot - 14, 3, 1, '#c8922e')
        rect(b, x + 12, bot - 15, 2, 1, '#7a4a18')
        rect(b, x + 7, bot - 14, 4, 3, '#c8922e')
        rect(b, x + 4, bot - 22, 3, 1, '#fff2c0')
        const tw = (Math.sin(this.t * 2) * 0.5 + 0.5) * 0.8
        rect(b, x + 3, bot - 21, 1, 3, `rgba(255,248,214,${tw.toFixed(2)})`)
        rect(b, x + 2, bot - 20, 3, 1, `rgba(255,248,214,${tw.toFixed(2)})`)
        break
      }
      case 'bolu': {
        // aşçı şapkası ve kepçe: ahşap askıda pileli beyaz aşçı şapkası, kancada bakır kepçe; dibinde karlı odun
        rect(b, x, bot - 2, 18, 2, '#8a7a6a')
        rect(b, x, bot - 3, 18, 1, '#f4f8fc')
        rect(b, x + 8, bot - 22, 2, 20, '#7a5236')
        rect(b, x + 8, bot - 22, 1, 20, '#9a7050')
        rect(b, x + 5, bot - 3, 8, 1, '#6a4630')
        // şapka: bant, kabarık tepe, dikey pliler
        rect(b, x + 4, bot - 26, 10, 3, '#eceef2')
        rect(b, x + 4, bot - 26, 10, 1, '#ffffff')
        disc(b, x + 6, bot - 29, 3, '#f8f8fa')
        disc(b, x + 11, bot - 29, 3, '#e8eaf0')
        disc(b, x + 9, bot - 31, 3, '#ffffff')
        for (const dx of [6, 9, 12]) rect(b, x + dx, bot - 30, 1, 4, '#c8ccd8')
        // kepçe: kancada sallanır
        const sw = Math.round(Math.sin(this.t * 1.4))
        rect(b, x + 10, bot - 18, 3, 1, '#5a3c26')
        rect(b, x + 13 + sw, bot - 18, 1, 9, '#a86a3a')
        rect(b, x + 11 + sw, bot - 9, 5, 3, '#c8763a')
        rect(b, x + 11 + sw, bot - 9, 1, 2, '#f2b070')
        rect(b, x + 12 + sw, bot - 6, 3, 1, '#94502c')
        break
      }
      case 'erzincan': {
        // tulum peyniri: tahta üstünde ağzı bağlı keçi derisi tulum, önünde kesilmiş beyaz peynir dilimi ve birkaç dut
        rect(b, x, bot - 3, 18, 3, '#8a6444')
        rect(b, x, bot - 3, 18, 1, '#a88058')
        disc(b, x + 8, bot - 10, 7, '#d8c4a4')
        disc(b, x + 7, bot - 11, 6, '#e8d8bc')
        disc(b, x + 5, bot - 13, 3, '#f4ead6')
        rect(b, x + 12, bot - 9, 3, 6, '#b8a080')
        // bağlı boyun
        rect(b, x + 6, bot - 20, 4, 3, '#d8c4a4')
        rect(b, x + 5, bot - 18, 6, 1, '#7a4a2e')
        rect(b, x + 6, bot - 21, 4, 1, '#c4ae8c')
        for (let i = 0; i < 6; i++) rect(b, x + 2 + ((i * 5) % 11), bot - 12 + ((i * 3) % 7), 1, 1, '#c0aa88')
        // peynir dilimi
        rect(b, x + 14, bot - 6, 4, 3, '#fbf8ee')
        rect(b, x + 14, bot - 6, 4, 1, '#ffffff')
        rect(b, x + 15, bot - 5, 1, 1, '#e8e0cc')
        for (const [dx, col] of [[-2, '#5a2a52'], [0, '#f2e6dc'], [1, '#5a2a52']] as const) rect(b, x + dx, bot - 5, 2, 2, col)
        break
      }
      case 'tekirdag': {
        // deniz feneri: kaya kaidede kızıl-beyaz kuşaklı kule, balkon, feneri yavaşça parlayıp söner
        const cx = x + 9
        rect(b, x, bot - 3, 18, 3, '#8a7e74')
        rect(b, x, bot - 3, 18, 1, '#b4a898')
        rect(b, x + 15, bot - 3, 3, 3, '#6a5e56')
        for (let i = 0; i < 24; i++) {
          const w = 8 - Math.floor(i / 8)
          const lx = cx - (w >> 1)
          const band = Math.floor(i / 6) % 2
          rect(b, lx, bot - 4 - i, w, 1, band ? '#d0402e' : '#f6efe4')
          rect(b, lx, bot - 4 - i, 1, 1, band ? '#f07052' : '#ffffff')
          rect(b, lx + w - 1, bot - 4 - i, 1, 1, band ? '#962a20' : '#c4b8ae')
        }
        rect(b, cx - 1, bot - 9, 2, 5, '#5a3a2a')
        rect(b, cx - 4, bot - 29, 9, 1, '#3a3036')
        const on = Math.sin(this.t * 1.6) * 0.5 + 0.5
        disc(b, cx, bot - 32, 5, `rgba(255,226,150,${(0.15 + on * 0.3).toFixed(2)})`)
        rect(b, cx - 2, bot - 34, 5, 5, on > 0.5 ? '#fff0b0' : '#f2d27a')
        rect(b, cx - 2, bot - 34, 1, 5, '#fff8dc')
        rect(b, cx - 3, bot - 35, 7, 1, '#962a20')
        rect(b, cx - 2, bot - 36, 5, 1, '#962a20')
        rect(b, cx, bot - 38, 1, 2, '#3a3036')
        break
      }
      case 'gumushane': {
        // gümüş cevheri: tahta altlıkta gri taş yığını, damarlarında pırıltı; yanında kazma ve madenci feneri
        rect(b, x - 1, bot - 2, 20, 2, '#7a5636')
        rect(b, x - 1, bot - 2, 20, 1, '#9a7650')
        for (let i = 0; i < 6; i++) {
          const w = 14 - i * 2
          rect(b, x + 1 + i, bot - 3 - i, w, 1, i % 2 ? '#7e8088' : '#90929a')
          rect(b, x + 1 + i, bot - 3 - i, 2, 1, '#b8bcc6')
        }
        rect(b, x + 4, bot - 5, 3, 1, '#dce4ee')
        rect(b, x + 9, bot - 4, 2, 1, '#dce4ee')
        rect(b, x + 7, bot - 7, 2, 1, '#dce4ee')
        const tw = Math.floor(this.t * 2) % 3
        const [gx, gy] = tw === 0 ? [5, -6] : tw === 1 ? [10, -5] : [8, -8]
        rect(b, x + gx, bot + gy - 1, 1, 3, 'rgba(255,255,255,0.85)')
        rect(b, x + gx - 1, bot + gy, 3, 1, 'rgba(255,255,255,0.85)')
        // kazma: yığına yaslı sap, gri demir baş
        for (let k = 0; k < 10; k++) rect(b, x + 14 + Math.round(k * 0.3), bot - 3 - k, 1, 1, '#9a7048')
        rect(b, x + 13, bot - 14, 7, 1, '#6a6a74')
        rect(b, x + 13, bot - 14, 2, 1, '#a4a8b2')
        // madenci feneri: kulplu, sıcak ışık
        rect(b, x - 3, bot - 8, 4, 6, '#5a5a62')
        rect(b, x - 2, bot - 7, 2, 4, '#ffd27a')
        rect(b, x - 2, bot - 10, 2, 1, '#5a5a62')
        rect(b, x - 3, bot - 9, 1, 1, '#5a5a62')
        rect(b, x, bot - 9, 1, 1, '#5a5a62')
        disc(b, x - 1, bot - 5, 4, 'rgba(255,214,130,0.18)')
        break
      }
      case 'tunceli': {
        // Munzur gözesi: yosunlu kayanın kovuğundan fışkıran berrak su, dipte küçük göl ve damlalar
        rect(b, x - 2, bot - 3, 22, 3, '#3aa6a2')
        rect(b, x - 2, bot - 3, 22, 1, '#cff4ec')
        disc(b, x + 5, bot - 6, 7, '#a2947e', true)
        disc(b, x + 4, bot - 8, 5, '#c8b898', true)
        rect(b, x + 1, bot - 12, 4, 2, '#e2d4b4')
        rect(b, x + 2, bot - 13, 3, 2, '#5a7a4a')
        rect(b, x + 8, bot - 10, 3, 3, '#2a2c2a')
        rect(b, x + 7, bot - 11, 2, 1, '#6a8a4a')
        // su: kovuktan öne kavis çizip göle düşer
        for (let k = 0; k < 9; k++) {
          const dx = Math.round(Math.sqrt(k) * 2)
          rect(b, x + 10 + dx, bot - 9 + k, 2, 1, '#f2fbfa')
          rect(b, x + 12 + dx, bot - 9 + k, 1, 1, '#a8dcdc')
        }
        const k = (this.t * 1.4) % 1
        rect(b, x + 18 + Math.round(k * 2), bot - 4 - Math.round(Math.sin(k * Math.PI) * 3), 1, 1, '#ffffff')
        rect(b, x + 14 - Math.round(k * 2), bot - 4 - Math.round(Math.sin(k * Math.PI) * 2), 1, 1, '#e8fafa')
        rect(b, x + 15, bot - 3, 4, 1, '#ffffff')
        break
      }
      case 'burdur': {
        // Sagalassos: kaidede iki mermer sütun ve üstünde arşitrav parçası, dibinde Antoninler Çeşmesi'nin turkuaz havuzu; su şırıldar
        rect(b, x - 2, bot - 3, 22, 3, '#3cb8bc')
        rect(b, x - 2, bot - 3, 22, 1, '#d8f8f2')
        rect(b, x - 2, bot - 4, 22, 1, '#e6d6b4')
        for (const dx of [2, 12]) {
          rect(b, x + dx - 1, bot - 6, 6, 2, '#d8c8a6')
          rect(b, x + dx, bot - 24, 4, 18, '#ecdcbc')
          rect(b, x + dx, bot - 24, 1, 18, '#fff6e2')
          rect(b, x + dx + 3, bot - 24, 1, 18, '#b4a084')
          for (let y = bot - 22; y < bot - 7; y += 3) rect(b, x + dx + 2, y, 1, 2, '#d0bf9e')
          rect(b, x + dx - 1, bot - 26, 6, 2, '#e4d2b0')
          rect(b, x + dx - 1, bot - 26, 6, 1, '#fff2d8')
        }
        rect(b, x, bot - 30, 18, 4, '#e6d6b4')
        rect(b, x, bot - 30, 18, 1, '#fff4dc')
        rect(b, x, bot - 27, 18, 1, '#b4a084')
        for (let k = 2; k < 18; k += 4) rect(b, x + k, bot - 29, 2, 1, '#c8b694')
        // çeşme ağzından su
        const k = (this.t * 1.5) % 1
        rect(b, x + 9, bot - 12, 1, 8, 'rgba(220,250,246,0.85)')
        rect(b, x + 8 + Math.round(k * 3), bot - 3 - Math.round(Math.sin(k * Math.PI) * 2), 1, 1, '#ffffff')
        break
      }
      case 'aksaray': {
        // Sultanhanı taçkapısı: kesme taş çerçeve, sivri kemerli niş, mukarnas sıraları, geometrik bordür, kara kapı
        rect(b, x, bot - 3, 18, 3, '#a88a68')
        rect(b, x, bot - 3, 18, 1, '#c8a880')
        rect(b, x + 1, bot - 32, 16, 29, '#dcbc96')
        rect(b, x + 1, bot - 32, 2, 29, '#f6e0ba')
        rect(b, x + 15, bot - 32, 2, 29, '#a88a68')
        rect(b, x + 1, bot - 32, 16, 1, '#fae6c4')
        // bordür: kesik kesik geometrik şerit
        for (let y = bot - 30; y < bot - 3; y += 2) {
          rect(b, x + 3, y, 1, 1, '#b08e6a')
          rect(b, x + 14, y + 1, 1, 1, '#b08e6a')
        }
        // sivri kemerli niş
        rect(b, x + 5, bot - 22, 8, 19, '#a07c5c')
        for (let i = 0; i < 5; i++) rect(b, x + 5 + Math.ceil(i * 0.8), bot - 27 + i, 8 - Math.ceil(i * 0.8) * 2 > 0 ? 8 - Math.ceil(i * 0.8) * 2 : 1, 1, '#a07c5c')
        for (let row = 0; row < 3; row++) for (let k = 0; k < 4 - row; k++) rect(b, x + 6 + row + k * 2, bot - 22 + row * 2, 1, 1, '#ead0aa')
        rect(b, x + 7, bot - 13, 4, 10, '#4a3428')
        rect(b, x + 7, bot - 13, 1, 10, '#6a4a36')
        break
      }
      case 'hakkari': {
        // ters lale: kayanın dibinde uzun saplı, tepesi yaprak taçlı, altına sarkan turuncu-kırmızı çanlar; hafif rüzgârda sallanır
        rect(b, x + 1, bot - 3, 16, 3, '#4a4452')
        rect(b, x + 1, bot - 3, 16, 1, '#8a8296')
        for (const [dx, h, ph] of [[5, 22, 0], [12, 17, 1.7]] as const) {
          const sw = Math.round(Math.sin(this.t * 1.3 + ph) * 1)
          const top = bot - 3 - h
          for (let k = 0; k < h; k++) rect(b, x + dx + (k > h * 0.6 ? sw : 0), bot - 4 - k, 1, 1, '#4e7a34')
          const tx = x + dx + sw
          // yaprak tacı
          rect(b, tx - 3, top - 2, 3, 1, '#6aa048')
          rect(b, tx + 1, top - 2, 3, 1, '#6aa048')
          rect(b, tx - 2, top - 3, 1, 1, '#8ac05a')
          rect(b, tx + 2, top - 3, 1, 1, '#8ac05a')
          rect(b, tx, top - 4, 1, 3, '#6aa048')
          // sarkan çanlar
          for (const cx of [-2, 0, 2]) {
            rect(b, tx + cx, top, 1, 1, '#4e7a34')
            rect(b, tx + cx - (cx ? 0 : 1), top + 1, cx ? 2 : 3, 3, cx ? '#e0562a' : '#f07a3a')
            rect(b, tx + cx, top + 1, 1, 1, '#ffb070')
            rect(b, tx + cx, top + 4, 1, 1, '#b83a22')
          }
        }
        // sap dibinde birkaç yaprak
        rect(b, x + 3, bot - 6, 3, 1, '#5a8a3e')
        rect(b, x + 13, bot - 5, 3, 1, '#5a8a3e')
        break
      }
      case 'sakarya': {
        // Beşköprü: Justinianus Köprüsü'nün iki yarım daire kemeri, kireçtaşı sıraları, yosunlu korkuluk; altından dere akar
        rect(b, x - 2, bot - 3, 22, 3, '#4e8282')
        rect(b, x - 2, bot - 3, 22, 1, '#c0deda')
        for (let cx = x - 2; cx < x + 20; cx++) {
          const l = (cx - x + 2) % 11
          const dx = l - 6.5
          const ay = l >= 2 ? Math.round(bot - 9 - Math.sqrt(Math.max(0, 20 - dx * dx))) : bot - 2
          rect(b, cx, bot - 20, 1, ay - (bot - 20), l < 1 ? '#e8d4ac' : l === 1 ? '#957f5e' : '#c8b088')
          if (l >= 2) {
            rect(b, cx, ay - 1, 1, 1, cx % 2 ? '#8a7458' : '#a08a66')
            rect(b, cx, ay, 1, 1, 'rgba(30,44,44,0.45)')
          }
        }
        for (let y = bot - 17; y < bot - 13; y += 3) rect(b, x - 2, y, 22, 1, 'rgba(110,86,60,0.3)')
        rect(b, x - 3, bot - 23, 24, 3, '#d4bc94')
        rect(b, x - 3, bot - 23, 24, 1, '#f2dcb4')
        rect(b, x + 1, bot - 24, 3, 1, '#6a8c48')
        rect(b, x + 12, bot - 24, 4, 1, '#88a858')
        break
      }
      case 'usak': {
        // boyahane küpü: kökboya kırmızısı dolu toprak küp, üstünde sırıkta kuruyan renkli yün çileleri; küpten buğu tüter
        rect(b, x + 1, bot - 26, 1, 26, '#6a4a30')
        rect(b, x + 16, bot - 26, 1, 26, '#6a4a30')
        rect(b, x, bot - 26, 18, 2, '#8a6440')
        rect(b, x, bot - 26, 18, 1, '#b08458')
        for (const [dx, col] of [[3, '#b82a36'], [6, '#2e3e7a'], [9, '#e8b02a'], [12, '#4a7a3a']] as const) {
          const sw = Math.round(Math.sin(this.t * 1.2 + dx) * 0.6)
          rect(b, x + dx + sw, bot - 24, 2, 8, col)
          rect(b, x + dx + sw, bot - 24, 1, 8, 'rgba(255,240,220,0.35)')
        }
        disc(b, x + 9, bot - 6, 6, '#b06a44')
        rect(b, x + 3, bot - 6, 13, 6, '#b06a44')
        disc(b, x + 7, bot - 8, 3, '#d88a5a')
        rect(b, x + 4, bot - 12, 11, 2, '#8a5034')
        rect(b, x + 5, bot - 12, 9, 1, '#b82a36')
        rect(b, x + 13, bot - 9, 2, 8, 'rgba(70,30,20,0.3)')
        const k = (this.t * 0.6) % 1
        rect(b, x + 8 + Math.round(Math.sin(k * 6) * 1.5), bot - 14 - Math.round(k * 6), 2, 1, `rgba(240,230,226,${(0.5 * (1 - k)).toFixed(2)})`)
        break
      }
      case 'nigde': {
        // Hüdavend Hatun Kümbeti: sekizgen taş gövde, oyma kuşak, sivri kemerli pencere, külah dam
        rect(b, x + 1, bot - 3, 16, 3, '#a89078')
        rect(b, x + 1, bot - 3, 16, 1, '#d4bc9c')
        rect(b, x + 3, bot - 19, 12, 16, '#d0b896')
        rect(b, x + 3, bot - 19, 3, 16, '#ecd6b2')
        rect(b, x + 12, bot - 19, 3, 16, '#a08a70')
        rect(b, x + 6, bot - 19, 1, 16, 'rgba(255,240,214,0.4)')
        rect(b, x + 11, bot - 19, 1, 16, 'rgba(90,60,50,0.25)')
        // oyma kuşak
        rect(b, x + 3, bot - 18, 12, 2, '#b89c7c')
        for (let k = 0; k < 12; k += 2) rect(b, x + 3 + k, bot - 18, 1, 1, '#f0dcb8')
        // pencere
        rect(b, x + 8, bot - 13, 2, 5, '#4a3a36')
        rect(b, x + 8, bot - 14, 2, 1, '#4a3a36')
        rect(b, x + 7, bot - 14, 1, 1, '#e4cca8')
        rect(b, x + 10, bot - 14, 1, 1, '#e4cca8')
        // külah
        for (let i = 0; i < 9; i++) {
          const w = Math.max(1, 14 - Math.round(i * 1.6))
          rect(b, x + 9 - (w >> 1), bot - 20 - i, w, 1, i === 0 ? '#8a7462' : '#b8a088')
          rect(b, x + 9 - (w >> 1), bot - 20 - i, 1, 1, '#dcc8a8')
        }
        break
      }
      case 'siirt': {
        // Tillo: İbrahim Hakkı türbesinin kubbesi; tepedeki ışık deliğinden kubbeye düşen ince ışık demeti nabız gibi parlar
        rect(b, x, bot - 3, 18, 3, '#9a5444')
        rect(b, x, bot - 3, 18, 1, '#d8906a')
        rect(b, x + 2, bot - 13, 14, 10, '#e2c8a0')
        rect(b, x + 2, bot - 13, 2, 10, '#f8e4bc')
        rect(b, x + 14, bot - 13, 2, 10, '#ae9070')
        disc(b, x + 9, bot - 13, 7, '#d4b892', true)
        disc(b, x + 7, bot - 15, 4, '#ecd4ac', true)
        rect(b, x + 9, bot - 22, 1, 2, '#c8a050')
        rect(b, x + 7, bot - 9, 4, 6, '#5a4034')
        disc(b, x + 9, bot - 9, 2, '#5a4034', true)
        const p = 0.5 + 0.5 * Math.sin(this.t * 1.6)
        for (let k = 0; k < 9; k++) rect(b, x + 1 + k, bot - 27 + k, 1, 1, `rgba(255,228,150,${(0.25 + 0.45 * p * (k / 9)).toFixed(2)})`)
        rect(b, x + 10, bot - 18, 1, 1, `rgba(255,236,170,${(0.5 + 0.5 * p).toFixed(2)})`)
        break
      }
      case 'kirklareli': {
        // Dupnisa'nın ağzı: yosunlu kireçtaşı kemer, karanlık içte sarkıt ve dikit; sarkıtın ucundan damla düşüp dikite vurur
        rect(b, x - 1, bot - 3, 20, 3, '#6e7a5a')
        rect(b, x - 1, bot - 3, 20, 1, '#9aaa72')
        rect(b, x, bot - 22, 18, 19, '#b0a68e')
        rect(b, x, bot - 22, 3, 19, '#d0c6aa')
        rect(b, x + 15, bot - 22, 3, 19, '#857c6a')
        rect(b, x + 1, bot - 23, 16, 1, '#d8ceb2')
        for (const [dx, w] of [[2, 4], [9, 5], [14, 3]] as const) rect(b, x + dx, bot - 24, w, 1, '#6e9a4a')
        rect(b, x + 4, bot - 16, 10, 13, '#2a2628')
        disc(b, x + 9, bot - 16, 5, '#2a2628', true)
        // sarkıtlar ve dikitler
        for (const [dx, len] of [[5, 3], [8, 5], [11, 2], [13, 3]] as const) for (let j = 0; j < len; j++) rect(b, x + dx, bot - 19 + j + (dx === 8 ? 0 : 1), 1, 1, j === 0 ? '#d8ceb2' : '#a89e88')
        for (const [dx, h] of [[6, 3], [8, 2], [12, 4]] as const) for (let j = 0; j < h; j++) rect(b, x + dx, bot - 4 - j, 1, 1, '#9a907c')
        const k = (this.t * 0.8) % 1
        rect(b, x + 8, bot - 14 + Math.round(k * 9), 1, 1, `rgba(200,230,240,${(0.9 - k * 0.5).toFixed(2)})`)
        rect(b, x + 5, bot - 4, 8, 1, 'rgba(120,170,180,0.45)')
        break
      }
      case 'yozgat': {
        // Çapanoğlu saat kulesi: kesme taş kare gövde, kuşaklar, ak kadranda ağır ağır dönen yelkovan, köşk ve sivri külah
        rect(b, x + 2, bot - 3, 14, 3, '#9a8468')
        rect(b, x + 2, bot - 3, 14, 1, '#c8b08c')
        rect(b, x + 5, bot - 30, 8, 27, '#d8c2a0')
        rect(b, x + 5, bot - 30, 2, 27, '#f2dcb8')
        rect(b, x + 11, bot - 30, 2, 27, '#a08868')
        for (let y = bot - 27; y < bot - 3; y += 4) rect(b, x + 5, y, 8, 1, 'rgba(120,96,70,0.25)')
        rect(b, x + 4, bot - 12, 10, 1, '#c8b08c')
        rect(b, x + 8, bot - 9, 2, 6, '#4a3a32')
        disc(b, x + 9, bot - 24, 3, '#f6f0e2')
        rect(b, x + 9, bot - 26, 1, 2, '#2e2622')
        const a = this.t * 0.4
        rect(b, x + 9 + Math.round(Math.cos(a) * 2), bot - 24 + Math.round(Math.sin(a) * 2), 1, 1, '#2e2622')
        rect(b, x + 4, bot - 31, 10, 1, '#ead6b2')
        rect(b, x + 6, bot - 35, 6, 4, '#cdb894')
        rect(b, x + 7, bot - 34, 1, 3, '#4a3a32')
        rect(b, x + 10, bot - 34, 1, 3, '#4a3a32')
        for (let i = 0; i < 6; i++) rect(b, x + 5 + Math.ceil(i * 0.7), bot - 36 - i, Math.max(1, 8 - Math.ceil(i * 0.7) * 2), 1, i < 2 ? '#6a6070' : '#80788a')
        rect(b, x + 9, bot - 44, 1, 2, '#d8a840')
        break
      }
      case 'karaman': {
        // Taşkale ambarı: tüf kayaya oyulmuş iki kat ambar ağzı, tahta kapak, kayaya dayalı sırık merdiven; ağızdan buğday taneleri
        rect(b, x - 1, bot - 3, 20, 3, '#9a6a52')
        rect(b, x - 1, bot - 3, 20, 1, '#c89474')
        rect(b, x, bot - 28, 18, 25, '#c8967a')
        rect(b, x, bot - 28, 3, 25, '#e6b496')
        rect(b, x + 15, bot - 28, 3, 25, '#9a6e5a')
        for (const yy of [bot - 22, bot - 15, bot - 8]) rect(b, x, yy, 18, 1, 'rgba(120,70,56,0.25)')
        rect(b, x + 1, bot - 29, 16, 1, '#f2c8a8')
        // ağızlar
        rect(b, x + 4, bot - 24, 5, 5, '#4a2e2a')
        rect(b, x + 3, bot - 19, 7, 1, '#f2c8a4')
        rect(b, x + 11, bot - 15, 4, 5, '#8a5a36')
        rect(b, x + 11, bot - 15, 1, 5, '#b07a4c')
        rect(b, x + 10, bot - 10, 6, 1, '#f2c8a4')
        // sırık merdiven
        for (let j = 0; j < 14; j++) rect(b, x + 9 + (j >> 2), bot - 18 + j, 1, 1, '#6a4a30')
        for (let j = 1; j < 14; j += 3) rect(b, x + 8 + (j >> 2), bot - 18 + j, 3, 1, '#8a6440')
        const k = (this.t * 0.9) % 1
        rect(b, x + 6, bot - 19 + Math.round(k * 4), 1, 1, '#f2cc64')
        break
      }
      case 'batman': {
        // Malabadi Köprüsü: kamburlu taş yol, tek dev sivri kemer, yan selyaran; altından Batman Çayı akar, suda pırıltı kayar
        rect(b, x - 3, bot - 3, 24, 3, '#3a9e96')
        rect(b, x - 3, bot - 3, 24, 1, '#c8f0e2')
        for (let cx = x - 3; cx < x + 21; cx++) {
          const d = Math.abs(cx - (x + 9)) / 8
          const top = Math.round(bot - 20 - 5 * Math.cos(((cx - (x + 9)) / 24) * Math.PI))
          const arch = d < 1 ? Math.round(bot - 3 - 13 * Math.pow(1 - d, 0.62)) : bot - 2
          rect(b, cx, top, 1, arch - top, cx < x + 1 ? '#e6c292' : cx > x + 17 ? '#b08a62' : '#d4ae7e')
          rect(b, cx, top - 1, 1, 1, '#fde6bc')
          if (d < 1) rect(b, cx, arch - 1, 1, 1, '#a8805a')
        }
        for (let y = bot - 18; y < bot - 6; y += 3) rect(b, x - 3, y, 3, 1, 'rgba(110,74,46,0.3)')
        rect(b, x - 1, bot - 12, 2, 3, '#4a3428')
        rect(b, x + 18, bot - 12, 2, 3, '#4a3428')
        const k = (this.t * 0.6) % 1
        rect(b, x + 3 + Math.round(k * 12), bot - 2, 3, 1, 'rgba(255,240,200,0.8)')
        break
      }
      case 'bilecik': {
        // Ertuğrul Gazi Türbesi: sekizgen kesme taş gövde, kasnak, kurşun kubbe ve alem; yanında rüzgârda salınan servi
        rect(b, x - 1, bot - 3, 20, 3, '#9a8a6a')
        rect(b, x - 1, bot - 3, 20, 1, '#c8b68e')
        rect(b, x + 3, bot - 15, 12, 12, '#e2d0ae')
        rect(b, x + 3, bot - 15, 2, 12, '#f8e8c8')
        rect(b, x + 13, bot - 15, 2, 12, '#a8947a')
        rect(b, x + 6, bot - 15, 1, 12, 'rgba(150,120,90,0.3)')
        rect(b, x + 11, bot - 15, 1, 12, 'rgba(150,120,90,0.3)')
        rect(b, x + 8, bot - 9, 2, 6, '#5a4234')
        rect(b, x + 2, bot - 16, 14, 1, '#f2e4c8')
        rect(b, x + 5, bot - 19, 8, 3, '#d8c6a2')
        disc(b, x + 9, bot - 19, 5, '#8a96a2', true)
        disc(b, x + 8, bot - 20, 3, '#aeb8c2', true)
        rect(b, x + 9, bot - 27, 1, 3, '#d8a840')
        const sw = Math.sin(this.t * 0.9) * 0.8
        for (let i = 0; i < 20; i++) {
          const k = i / 20
          const hw = Math.max(1, Math.round(2.5 * Math.min(1, Math.sqrt(k * 1.8))))
          rect(b, x - 2 - hw + Math.round(sw * (1 - k)), bot - 23 + i, hw * 2, 1, i % 3 ? '#2e4a32' : '#4e6e44')
        }
        break
      }
      case 'cankiri': {
        // Tuz Mağarası'nın vagonu: rayda ahşap kasa, ağzına dek pembe-ak kaya tuzu; kristallerde sırayla parlayan yıldız pırıltısı
        rect(b, x - 3, bot - 2, 24, 1, '#5e5a64')
        for (let i = 0; i < 6; i++) rect(b, x - 2 + i * 4, bot - 1, 2, 1, '#6a4a32')
        rect(b, x + 1, bot - 11, 16, 7, '#7a5a3e')
        rect(b, x + 1, bot - 11, 16, 1, '#a07a52')
        rect(b, x + 1, bot - 11, 1, 7, '#a07a52')
        rect(b, x + 2, bot - 7, 14, 1, '#5a3e2a')
        disc(b, x + 9, bot - 11, 6, '#ead6d2', true)
        disc(b, x + 7, bot - 13, 3, '#fffaf8', true)
        for (const [dx, h] of [[4, 4], [12, 5], [15, 3]] as const) {
          rect(b, x + dx, bot - 11 - h, 2, h, '#f0dcd8')
          rect(b, x + dx, bot - 11 - h, 1, h, '#ffffff')
        }
        disc(b, x + 4, bot - 3, 2, '#3a3438')
        disc(b, x + 14, bot - 3, 2, '#3a3438')
        const k = Math.floor(this.t * 1.5) % 3
        const [gx, gy] = ([[5, -15], [13, -16], [9, -17]] as const)[k]
        rect(b, x + gx - 1, bot + gy, 3, 1, 'rgba(255,255,255,0.9)')
        rect(b, x + gx, bot + gy - 1, 1, 3, 'rgba(255,255,255,0.9)')
        break
      }
      case 'igdir': {
        // Iğdır Şehitler Anıtı: basamaklı kaide, uçları tepede buluşan beş kılıç; kılıçların üstünden ağır ağır ışık kayar
        rect(b, x - 1, bot - 3, 20, 3, '#9a8e88')
        rect(b, x - 1, bot - 3, 20, 1, '#d4c8c0')
        rect(b, x + 2, bot - 5, 14, 2, '#b0a49c')
        const glow = (this.t * 0.35) % 1
        for (const bx of [-6, -3, 0, 3, 6]) {
          const h = 34 - Math.abs(bx)
          for (let i = 0; i < h; i++) {
            const f = i / h
            const lit = Math.abs(f - glow) < 0.06
            rect(b, x + 9 + Math.round(bx * (1 - f)), bot - 5 - i, f > 0.8 ? 1 : 2, 1, lit ? '#fff6e6' : bx < 0 ? '#e4dcd8' : bx > 0 ? '#a49ca4' : '#ccc4c4')
          }
          rect(b, x + 8 + bx, bot - 11, 3, 1, '#7a6e6a')
        }
        break
      }
      case 'osmaniye': {
        // Karatepe kapı aslanı: bazalt bloktan öne çıkan baş, kabartma yele, açık ağız, ak taş kakma göz arada bir parlar
        rect(b, x - 1, bot - 3, 20, 3, '#5a5660')
        rect(b, x - 1, bot - 3, 20, 1, '#8a8490')
        rect(b, x + 8, bot - 22, 10, 19, '#3e3a42')
        rect(b, x + 8, bot - 22, 2, 19, '#6a6472')
        rect(b, x + 8, bot - 22, 10, 1, '#8a8490')
        for (let k = 0; k < 4; k++) rect(b, x + 11, bot - 18 + k * 3, 5, 1, '#56505a')
        disc(b, x + 6, bot - 18, 6, '#4e4852')
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2
          rect(b, x + 6 + Math.round(Math.cos(a) * 5), bot - 18 + Math.round(Math.sin(a) * 5), 2, 2, '#6a6472')
        }
        rect(b, x + 1, bot - 22, 8, 8, '#46424a')
        rect(b, x + 1, bot - 22, 8, 1, '#9a94a0')
        rect(b, x + 1, bot - 22, 1, 8, '#7a7480')
        rect(b, x + 1, bot - 17, 4, 3, '#1e1a22')
        rect(b, x + 1, bot - 17, 1, 1, '#f4ead8')
        rect(b, x + 1, bot - 15, 1, 1, '#f4ead8')
        const blink = Math.sin(this.t * 0.8) > 0.85
        rect(b, x + 3, bot - 20, 1, 1, blink ? '#ffffff' : '#e8dcc8')
        rect(b, x + 1, bot - 7, 6, 4, '#46424a')
        rect(b, x + 1, bot - 7, 6, 1, '#8a8490')
        break
      }
      case 'duzce': {
        // Güzeldere Şelalesi: yosunlu kaya basamağından dökülen ak su (aşağı kayan çizgiler), köpüklü havuz, kenarda eğrelti
        rect(b, x - 2, bot - 4, 22, 4, '#5ea4b4')
        rect(b, x - 2, bot - 4, 22, 1, '#d6f0f0')
        rect(b, x, bot - 26, 7, 22, '#7a786a')
        rect(b, x, bot - 26, 2, 22, '#a4a08a')
        rect(b, x + 12, bot - 22, 7, 18, '#6a685e')
        rect(b, x + 12, bot - 22, 2, 18, '#8e8a78')
        rect(b, x - 1, bot - 28, 9, 3, '#5e9446')
        rect(b, x + 11, bot - 24, 9, 3, '#4e8a40')
        rect(b, x + 6, bot - 27, 7, 1, '#4e8a40')
        for (let y = bot - 26; y < bot - 4; y++) {
          rect(b, x + 7, y, 5, 1, '#bfe2e6')
          rect(b, x + 8, y, 2, 1, '#f2fbfb')
        }
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 1.4 + i / 3) % 1
          rect(b, x + 8 + (i % 2) * 2, bot - 26 + Math.round(k * 21), 1, 2, 'rgba(130,190,200,0.8)')
        }
        for (let k = 0; k < 4; k++) disc(b, x + 6 + k * 2, bot - 4 - (k % 2), 1, 'rgba(250,254,254,0.85)')
        for (let k = -2; k <= 2; k++) rect(b, x + 18 + k, bot - 7 - Math.abs(k), 1, 3, '#5aa048')
        break
      }
      case 'kirsehir': {
        // Cacabey Medresesi: mukarnaslı taç kapı, firuze çinili tuğla minare, açık gözlü kubbe; kubbenin üstünde bir yıldız yanıp söner
        rect(b, x - 1, bot - 3, 20, 3, '#9a8462')
        rect(b, x - 1, bot - 3, 20, 1, '#c8b08a')
        disc(b, x + 13, bot - 17, 6, '#c4ae88', true)
        disc(b, x + 12, bot - 18, 4, '#dcc6a0', true)
        rect(b, x + 12, bot - 24, 2, 1, '#4a3a3a')
        rect(b, x + 4, bot - 22, 11, 19, '#e6d0a6')
        rect(b, x + 4, bot - 22, 2, 19, '#fbeac4')
        rect(b, x + 13, bot - 22, 2, 19, '#ae9472')
        rect(b, x + 5, bot - 21, 1, 18, '#3a9aa4')
        for (let i = 0; i < 9; i++) {
          const hw = Math.round(3 * Math.sqrt(Math.min(1, i / 4)))
          rect(b, x + 9 - hw, bot - 19 + i, hw * 2, 1, i % 3 ? '#8a6e56' : '#c8aa84')
        }
        rect(b, x + 7, bot - 9, 4, 6, '#3a2a28')
        rect(b, x, bot - 34, 3, 31, '#b4643e')
        rect(b, x, bot - 34, 1, 31, '#d4845a')
        for (const yy of [bot - 30, bot - 22, bot - 14]) rect(b, x, yy, 3, 1, '#3aa0a8')
        rect(b, x - 1, bot - 26, 5, 1, '#c8b08a')
        rect(b, x + 1, bot - 36, 1, 2, '#6a7a8a')
        const tw = 0.5 + 0.5 * Math.sin(this.t * 1.7)
        const sa = `rgba(255,244,214,${(0.35 + 0.6 * tw).toFixed(2)})`
        rect(b, x + 12, bot - 32, 1, 3, sa)
        rect(b, x + 11, bot - 31, 3, 1, sa)
        break
      }
      case 'mus': {
        // Malazgirt anıtı: basamaklı kaide, yükselen üç taş sütun; tepedeki altın topa ağır ağır ışık vurur; kaidede Muş laleleri
        rect(b, x - 1, bot - 3, 20, 3, '#c8bca6')
        rect(b, x - 1, bot - 3, 20, 1, '#f2e8d4')
        rect(b, x + 2, bot - 5, 14, 2, '#dcd0ba')
        rect(b, x + 2, bot - 5, 14, 1, '#fff6e2')
        for (const [dx, h] of [[-4, 22], [0, 32], [4, 22]] as const) {
          for (let i = 0; i < h; i++) {
            const w = i > h * 0.6 ? 1 : 2
            rect(b, x + 9 + dx - (w >> 1), bot - 6 - i, w, 1, dx < 0 ? '#f2e8d2' : dx > 0 ? '#c4b49c' : '#e2d6be')
          }
        }
        const g = 0.5 + 0.5 * Math.sin(this.t * 0.9)
        disc(b, x + 9, bot - 39, 2, '#e0b040')
        rect(b, x + 8, bot - 40, 1, 1, `rgba(255,246,200,${(0.4 + 0.6 * g).toFixed(2)})`)
        for (const dx of [0, 3, 15, 18]) {
          rect(b, x + dx, bot - 5, 1, 2, '#4a7a34')
          rect(b, x + dx - 1, bot - 7, 2, 2, '#d8302a')
        }
        break
      }
      case 'kilis': {
        // Oylum Höyük kazısı: kat kat açılmış höyük kesiti, ızgara ipleri, kesitten çıkan bir küp; küpün ağzında arada bir pırıltı
        rect(b, x - 2, bot - 3, 22, 3, '#8a6448')
        rect(b, x - 2, bot - 3, 22, 1, '#b48a64')
        const L = ['#c8a07a', '#a87a56', '#d8b48a', '#946a4a', '#c09470']
        for (let k = 0; k < 5; k++) {
          const w = 20 - k * 3
          rect(b, x - 1 + Math.round(k * 1.5), bot - 6 - k * 4, w, 4, L[k])
          rect(b, x - 1 + Math.round(k * 1.5), bot - 6 - k * 4, w, 1, '#f2dcb4')
        }
        rect(b, x + 4, bot - 26, 10, 1, '#c8a44a')
        for (const dx of [-1, 7, 16]) rect(b, x + dx, bot - 24, 1, 21, 'rgba(240,230,210,0.7)')
        rect(b, x + 10, bot - 13, 4, 5, '#b8744a')
        rect(b, x + 10, bot - 13, 1, 5, '#dc9a68')
        rect(b, x + 11, bot - 14, 2, 1, '#8a4e30')
        if (Math.sin(this.t * 1.2) > 0.8) {
          rect(b, x + 11, bot - 17, 1, 3, 'rgba(255,250,220,0.9)')
          rect(b, x + 10, bot - 16, 3, 1, 'rgba(255,250,220,0.9)')
        }
        break
      }
      case 'yalova': {
        // Termal'in Kurşunlu hamamı: krem taş gövde, kurşun kubbede fil gözü pencereleri; kubbeden ağır ağır buhar tüter
        rect(b, x - 1, bot - 3, 20, 3, '#a89676')
        rect(b, x - 1, bot - 3, 20, 1, '#d4c4a0')
        rect(b, x + 1, bot - 15, 16, 12, '#dccaa8')
        rect(b, x + 1, bot - 15, 2, 12, '#f6e6c4')
        rect(b, x + 15, bot - 15, 2, 12, '#ae9a7a')
        rect(b, x + 7, bot - 10, 4, 7, '#4a3a34')
        disc(b, x + 9, bot - 10, 2, '#4a3a34', true)
        disc(b, x + 9, bot - 15, 7, '#8e96a2', true)
        disc(b, x + 7, bot - 16, 4, '#aab2bc', true)
        for (const dx of [-4, 0, 4]) rect(b, x + 9 + dx, bot - 19 + Math.abs(dx) / 2, 1, 1, '#f4eeda')
        rect(b, x + 9, bot - 24, 1, 2, '#c8a040')
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.35 + i / 3) % 1
          disc(b, x + 9 + Math.round(Math.sin(k * 5 + i) * 2 + k * 4), bot - 24 - Math.round(k * 16), 1 + Math.round(k * 3), `rgba(252,250,246,${(0.55 * (1 - k)).toFixed(2)})`)
        }
        break
      }
      case 'bartin': {
        // Amasra'nın Kemere Köprüsü: kesme taş tek kemer, korkuluk dişleri; kemerin altında dalgacık parıldar
        rect(b, x - 2, bot - 4, 22, 4, '#3a7e92')
        rect(b, x - 2, bot - 4, 22, 1, '#dcf0ec')
        rect(b, x - 2, bot - 18, 22, 14, '#b4a480')
        rect(b, x - 2, bot - 18, 22, 2, '#dccea6')
        rect(b, x - 2, bot - 18, 2, 14, '#d0c29c')
        for (let dx = -6; dx <= 6; dx++) {
          const h = Math.round(9 * Math.sqrt(1 - (dx * dx) / 49))
          rect(b, x + 9 + dx, bot - 4 - h, 1, h, '#2e4a52')
        }
        for (let dx = -6; dx <= 6; dx += 3) rect(b, x + 9 + dx, bot - 13 + Math.round((dx * dx) / 12), 2, 1, '#8a7a5a')
        for (let k = -2; k < 22; k += 4) rect(b, x + k, bot - 20, 2, 2, '#c4b48a')
        const sh = Math.round(((this.t * 0.8) % 1) * 10)
        rect(b, x + 4 + sh, bot - 3, 3, 1, 'rgba(240,250,250,0.85)')
        break
      }
      case 'kirikkale': {
        // fabrika bacası: isli tuğla gövde, kuşaklar, ağır ağır tüten duman; dibinde yavaşça dönen dişli çark
        rect(b, x - 1, bot - 3, 20, 3, '#6a5a52')
        rect(b, x - 1, bot - 3, 20, 1, '#9a8a80')
        for (let i = 0; i < 34; i++) {
          const w = 6 - Math.floor(i / 14)
          rect(b, x + 4 + Math.floor(i / 14) / 2, bot - 4 - i, w, 1, i % 6 === 0 ? '#5a3028' : '#9a5a44')
          rect(b, x + 4 + Math.floor(i / 14) / 2, bot - 4 - i, 1, 1, '#c47a5e')
        }
        rect(b, x + 4, bot - 40, 6, 2, '#3a2a2a')
        for (let i = 0; i < 3; i++) {
          const k = (this.t * 0.3 + i / 3) % 1
          disc(b, x + 7 + Math.round(k * 8), bot - 42 - Math.round(k * 14), 1 + Math.round(k * 3), `rgba(150,136,144,${(0.6 * (1 - k)).toFixed(2)})`)
        }
        const a0 = this.t * 0.8
        for (let k = 0; k < 8; k++) {
          const a = a0 + (k / 8) * Math.PI * 2
          rect(b, x + 15 + Math.round(Math.cos(a) * 4), bot - 8 + Math.round(Math.sin(a) * 4), 1, 1, '#6a6670')
        }
        disc(b, x + 15, bot - 8, 3, '#a8a4ae')
        rect(b, x + 15, bot - 8, 1, 1, '#3a3640')
        break
      }
      case 'sirnak': {
        // Cizre'nin Kırmızı Medrese'si: kızıl taç kapı, sivri kemerli niş, yanında küçük kubbe; nişte kandil titrer
        rect(b, x - 1, bot - 3, 20, 3, '#8a6a52')
        rect(b, x - 1, bot - 3, 20, 1, '#b8946e')
        rect(b, x + 3, bot - 26, 14, 23, '#b8604a')
        rect(b, x + 3, bot - 26, 2, 23, '#dc826a')
        rect(b, x + 15, bot - 26, 2, 23, '#8a4434')
        rect(b, x + 2, bot - 27, 16, 1, '#7a3a2e')
        rect(b, x + 7, bot - 17, 6, 14, '#4a2e2a')
        for (let i = 0; i < 4; i++) rect(b, x + 7 + Math.round(i * 0.8), bot - 17 - i, 6 - Math.round(i * 1.6), 1, '#4a2e2a')
        for (let y = bot - 24; y < bot - 4; y += 4) rect(b, x + 5, y, 1, 2, '#f2c890')
        disc(b, x + 1, bot - 13, 4, '#c4a888', true)
        rect(b, x - 3, bot - 13, 8, 10, '#a8806a')
        const fl = 0.6 + 0.4 * Math.sin(this.t * 3.1) * Math.sin(this.t * 1.7)
        rect(b, x + 9, bot - 11, 2, 2, `rgba(255,200,110,${fl.toFixed(2)})`)
        rect(b, x + 9, bot - 12, 1, 1, '#fff0c0')
        break
      }
      case 'atina': {
        // Antik Agora'dan yıkık dor sütunu: yivli mermer gövde, yastık başlık, kırık tepe; dibinde zeytinyağı amforası
        rect(b, x - 1, bot - 3, 20, 3, '#c8b494')
        rect(b, x - 1, bot - 3, 20, 1, '#ecdcbc')
        rect(b, x + 1, bot - 5, 12, 2, '#e2d0ae')
        rect(b, x + 2, bot - 26, 10, 21, '#ecdcbc')
        rect(b, x + 2, bot - 26, 3, 21, '#fff4dc')
        rect(b, x + 10, bot - 26, 2, 21, '#bca688')
        for (const dx of [5, 7, 9]) rect(b, x + 2 + dx - 2, bot - 26, 1, 21, 'rgba(150,120,90,0.4)')
        rect(b, x + 1, bot - 28, 12, 2, '#e2d0ae')
        rect(b, x, bot - 31, 14, 3, '#ecdcbc')
        rect(b, x, bot - 31, 14, 1, '#fff4dc')
        rect(b, x + 9, bot - 32, 5, 1, '#ecdcbc')
        rect(b, x + 3, bot - 18, 2, 3, 'rgba(120,150,80,0.6)')
        // amfora
        disc(b, x + 17, bot - 6, 3, '#b4603a')
        rect(b, x + 16, bot - 6, 1, 2, '#d8875a')
        rect(b, x + 16, bot - 12, 2, 3, '#9a4e30')
        rect(b, x + 15, bot - 12, 4, 1, '#c8704a')
        rect(b, x + 14, bot - 10, 1, 3, '#9a4e30')
        rect(b, x + 19, bot - 10, 1, 3, '#9a4e30')
        rect(b, x + 16, bot - 7, 3, 1, '#2a1a14')
        break
      }
      case 'roma': {
        // nasone: Roma'nın dökme demir yeşil sokak çeşmesi; kıvrık musluktan ızgaraya akan ince su, sıçrayan damlalar
        rect(b, x + 1, bot - 3, 18, 3, '#8a8a84')
        for (let k = 2; k < 18; k += 3) rect(b, x + 1 + k, bot - 3, 1, 3, '#3a3a38')
        rect(b, x + 1, bot - 3, 18, 1, '#b4b2a8')
        rect(b, x + 3, bot - 24, 8, 21, '#2e5a3e')
        rect(b, x + 3, bot - 24, 2, 21, '#4e8a5e')
        rect(b, x + 10, bot - 24, 1, 21, '#1e3a2a')
        rect(b, x + 2, bot - 26, 10, 2, '#3a6a4a')
        rect(b, x + 3, bot - 27, 8, 1, '#5a9a6a')
        rect(b, x + 5, bot - 18, 4, 4, '#3e6e4e')
        rect(b, x + 6, bot - 17, 2, 2, '#c8b060')
        // kıvrık musluk ve akan su
        rect(b, x + 11, bot - 14, 3, 2, '#2e5a3e')
        rect(b, x + 13, bot - 13, 2, 1, '#2e5a3e')
        for (let i = 0; i < 9; i++) rect(b, x + 15 + Math.round(i * 0.22), bot - 12 + i, 1, 1, i % 3 === Math.floor(this.t * 9) % 3 ? '#ffffff' : '#9ad4ec')
        for (let i = 0; i < 2; i++) {
          const k = (this.t * 1.7 + i / 2) % 1
          rect(b, x + 16 + (i ? 1 : -1) * Math.round(k * 3), bot - 4 - Math.round(Math.sin(k * Math.PI) * 2), 1, 1, `rgba(200,236,250,${(1 - k).toFixed(2)})`)
        }
        break
      }
      case 'paris': {
        // Guimard metro girişi: iki kıvrık yeşil dökme demir sap, uçlarında turuncu fener, aralarında krem "Métropolitain"
        // levhası; aşağı inen merdivenin korkuluğu; fenerler ağır ağır soluk alır
        rect(b, x - 1, bot - 3, 22, 3, '#8a8478')
        rect(b, x - 1, bot - 3, 22, 1, '#b4ae9e')
        rect(b, x + 3, bot - 2, 14, 2, '#3a3436')
        for (const [sx, dir] of [[2, -1], [18, 1]] as const) {
          for (let i = 0; i < 26; i++) {
            const curl = i > 18 ? Math.round((i - 18) * 0.5) * dir : 0
            rect(b, x + sx + curl, bot - 3 - i, 2, 1, '#2e5a3e')
            if (i < 18) rect(b, x + sx, bot - 3 - i, 1, 1, '#4e8a5e')
          }
          const fx = x + sx + 4 * dir
          const gl = 0.75 + 0.25 * Math.sin(this.t * 1.6 + sx)
          rect(b, fx - 1, bot - 32, 3, 4, `rgba(240,120,50,${gl.toFixed(2)})`)
          rect(b, fx - 1, bot - 32, 1, 4, '#ffc080')
          rect(b, fx, bot - 33, 1, 1, '#2e5a3e')
        }
        rect(b, x + 3, bot - 26, 16, 5, '#2e5a3e')
        rect(b, x + 4, bot - 25, 14, 3, '#f0e2b8')
        for (let k = 0; k < 6; k++) rect(b, x + 5 + k * 2, bot - 24, 1, 1, '#2e5a3e')
        for (let i = 0; i < 8; i++) rect(b, x + 4 + i * 2, bot - 12, 1, 9, '#2e5a3e')
        rect(b, x + 3, bot - 12, 16, 1, '#2e5a3e')
        break
      }
      case 'amsterdam': {
        // laterna (draaiorgel): oymalı, renkli boyalı tekerlekli org; önde altın borular, figürler, tepede dönen kol; ağzından
        // nota uçar
        rect(b, x - 1, bot - 3, 22, 3, '#6a5a4e')
        rect(b, x - 1, bot - 3, 22, 1, '#9a8a7a')
        for (const dx of [3, 17]) {
          disc(b, x + dx, bot - 3, 3, '#3a2a24')
          disc(b, x + dx, bot - 3, 1, '#e8b84a')
        }
        rect(b, x, bot - 22, 20, 16, '#c8323a')
        rect(b, x, bot - 22, 3, 16, '#e85a5a')
        rect(b, x + 18, bot - 22, 2, 16, '#8a1e24')
        rect(b, x + 2, bot - 20, 16, 9, '#2e4a6a')
        for (let k = 0; k < 7; k++) {
          const h = 3 + Math.abs(3 - k)
          rect(b, x + 3 + k * 2, bot - 12 - h, 1, h, '#f2c84a')
          rect(b, x + 3 + k * 2, bot - 12 - h, 1, 1, '#fff0b0')
        }
        rect(b, x + 2, bot - 10, 16, 3, '#f4e8c8')
        for (let k = 0; k < 4; k++) rect(b, x + 4 + k * 4, bot - 9, 2, 1, k % 2 ? '#e8762a' : '#3a6aa8')
        for (let i = 0; i < 4; i++) rect(b, x + 2 + i * 0.5, bot - 23 - i, 16 - i, 1, i % 2 ? '#e8b84a' : '#c8323a')
        disc(b, x + 10, bot - 27, 2, '#e8b84a')
        const a = this.t * 2
        rect(b, x + 21 + Math.round(Math.cos(a) * 2), bot - 15 + Math.round(Math.sin(a) * 2), 2, 1, '#3a2a24')
        rect(b, x + 20, bot - 15, 1, 1, '#3a2a24')
        const k = (this.t * 0.6) % 1
        rect(b, x + 22 + Math.round(k * 6), bot - 24 - Math.round(k * 10), 1, 3, `rgba(42,36,48,${(1 - k).toFixed(2)})`)
        rect(b, x + 21 + Math.round(k * 6), bot - 22 - Math.round(k * 10), 2, 1, `rgba(42,36,48,${(1 - k).toFixed(2)})`)
        break
      }
      case 'prag': {
        // astronomik saat (Orloj): gotik taş kule parçası, mavi-altın kadran, burç halkası, dönen altın akrep; tepede iki pencere
        // ve kara sivri külah
        rect(b, x - 1, bot - 3, 22, 3, '#6e6a64')
        rect(b, x - 1, bot - 3, 22, 1, '#9a948a')
        rect(b, x + 1, bot - 34, 18, 31, '#b4a488')
        rect(b, x + 1, bot - 34, 4, 31, '#d4c4a4')
        rect(b, x + 17, bot - 34, 2, 31, '#8a7a64')
        const cx = x + 10
        const cy = bot - 18
        disc(b, cx, cy, 7, '#c8a040')
        disc(b, cx, cy, 6, '#3a5a9a')
        disc(b, cx, cy + 2, 4, '#c87a3a', true)
        disc(b, cx, cy, 3, '#2a2a3a')
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2
          rect(b, cx + Math.round(Math.cos(ang) * 5.5), cy + Math.round(Math.sin(ang) * 5.5), 1, 1, '#f2d26a')
        }
        const h = this.t * 0.25
        for (let r = 1; r <= 5; r++) rect(b, cx + Math.round(Math.cos(h) * r), cy + Math.round(Math.sin(h) * r), 1, 1, '#f6e08a')
        disc(b, cx + Math.round(Math.cos(h) * 5), cy + Math.round(Math.sin(h) * 5), 1, '#ffe8a0')
        rect(b, cx, cy, 1, 1, '#f6e08a')
        for (const dx of [5, 13]) {
          rect(b, x + dx, bot - 31, 3, 4, '#3a3036')
          rect(b, x + dx, bot - 31, 3, 1, '#f2c84a')
        }
        for (let i = 0; i < 9; i++) rect(b, x + 1 + i, bot - 35 - i, 18 - i * 2, 1, '#3e3a40')
        rect(b, cx, bot - 46, 1, 2, '#e0c060')
        break
      }
      case 'barselona': {
        // Plaça Reial'in Gaudí feneri: taş kaide, kızıl-bronz gövde, kıvrık kollarda camlı fenerler, tepede Hermes'in kanatlı
        // miğferi; fenerler ağır ağır soluk alır
        rect(b, x - 1, bot - 3, 22, 3, '#b8a488')
        rect(b, x - 1, bot - 3, 22, 1, '#dcc8a8')
        rect(b, x + 5, bot - 8, 10, 5, '#c8b496')
        rect(b, x + 5, bot - 8, 3, 5, '#e4d2b4')
        rect(b, x + 8, bot - 33, 4, 25, '#9a3a2a')
        rect(b, x + 8, bot - 33, 1, 25, '#c8604a')
        rect(b, x + 11, bot - 33, 1, 25, '#6a2418')
        for (const y of [12, 20, 28]) rect(b, x + 7, bot - y, 6, 1, '#c89a4a')
        for (const [dx, dy] of [[-8, -31], [8, -31], [-5, -37], [5, -37]] as const) {
          const lx = x + 10 + dx
          const ly = bot + dy
          rect(b, Math.min(lx, x + 10), ly + 4, Math.abs(dx), 1, '#6a2418')
          rect(b, lx, ly + 3, 1, 2, '#6a2418')
          const gl = 0.75 + 0.25 * Math.sin(this.t * 1.5 + dx)
          rect(b, lx - 1, ly - 1, 3, 4, `rgba(255,214,130,${gl.toFixed(2)})`)
          rect(b, lx - 1, ly - 1, 1, 4, '#fff0c0')
          rect(b, lx - 2, ly - 2, 5, 1, '#4a2a22')
        }
        // kanatlı miğfer
        disc(b, x + 10, bot - 39, 3, '#c89a4a', true)
        rect(b, x + 9, bot - 41, 1, 1, '#f2d27a')
        for (const d of [-1, 1]) {
          rect(b, x + 10 + d * 4 - (d < 0 ? 2 : 0), bot - 42, 3, 1, '#e8c070')
          rect(b, x + 10 + d * 5 - (d < 0 ? 1 : 0), bot - 43, 2, 1, '#e8c070')
        }
        rect(b, x + 7, bot - 39, 7, 1, '#8a6a2a')
        break
      }
      case 'lizbon': {
        // Santa Justa Asansörü: oyma demir neo-gotik kule, kat kat sivri kemerli açıklıklar, içinde inip çıkan ahşap kabin,
        // tepede korkuluklu teras ve seyir köşkü; ayakta siyah-beyaz calçada
        rect(b, x - 1, bot - 3, 22, 3, '#ece6d8')
        for (let k = 0; k < 7; k++) rect(b, x + k * 3, bot - 2 + (k % 2), 2, 1, '#2e2a2e')
        rect(b, x + 3, bot - 41, 14, 38, '#5e5a66')
        rect(b, x + 3, bot - 41, 2, 38, '#8e8a98')
        rect(b, x + 15, bot - 41, 2, 38, '#46424e')
        for (let j = 0; j < 4; j++) {
          const y0 = bot - 6 - j * 9
          rect(b, x + 3, y0, 14, 1, '#46424e')
          for (let k = 0; k < 3; k++) {
            rect(b, x + 5 + k * 4, y0 - 6, 2, 5, '#b8c4d4')
            rect(b, x + 5 + k * 4, y0 - 7, 1, 1, '#b8c4d4')
          }
        }
        const cy = bot - 12 - Math.round((0.5 + 0.5 * Math.sin(this.t * 0.5)) * 22)
        rect(b, x + 6, cy, 8, 6, '#b4783a')
        rect(b, x + 6, cy, 8, 1, '#d8a060')
        rect(b, x + 7, cy + 2, 2, 2, '#ffe4a0')
        rect(b, x + 11, cy + 2, 2, 2, '#ffe4a0')
        rect(b, x + 1, bot - 43, 18, 2, '#46424e')
        rect(b, x + 1, bot - 46, 18, 1, '#5e5a66')
        for (let i = 0; i < 9; i++) rect(b, x + 1 + i * 2, bot - 45, 1, 2, '#5e5a66')
        rect(b, x - 1, bot - 39, 4, 2, '#46424e')
        rect(b, x + 7, bot - 50, 6, 4, '#5e5a66')
        rect(b, x + 7, bot - 50, 2, 4, '#8e8a98')
        disc(b, x + 10, bot - 50, 3, '#5e5a66', true)
        rect(b, x + 10, bot - 55, 1, 2, '#c8a040')
        break
      }
      case 'buenosaires': {
        // tango köşesi: hasır oturaklı tahta sandalye üstünde körüğü açılıp kapanan bandoneon, arkada fileteado porteño
        // tabela (siyah zemin, kırmızı-sarı kıvrımlar, kenarda gök mavisi çerçeve)
        rect(b, x + 2, bot - 34, 18, 12, '#74acdf')
        rect(b, x + 3, bot - 33, 16, 10, '#1a1a22')
        for (let i = 0; i < 4; i++) {
          rect(b, x + 4 + i * 4, bot - 31 + (i % 2) * 3, 2, 2, i % 2 ? '#e8c43a' : '#d83a3a')
          rect(b, x + 5 + i * 4, bot - 29 + (i % 2) * 3, 1, 2, '#3a9a5a')
        }
        rect(b, x + 7, bot - 27, 8, 1, '#f4ece0')
        rect(b, x + 10, bot - 22, 1, 3, '#4a3a30')
        rect(b, x + 12, bot - 22, 1, 3, '#4a3a30')
        // sandalye
        rect(b, x + 4, bot - 9, 12, 2, '#c8a46a')
        rect(b, x + 4, bot - 9, 12, 1, '#e4c88a')
        rect(b, x + 4, bot - 7, 1, 7, '#6a4a30')
        rect(b, x + 15, bot - 7, 1, 7, '#6a4a30')
        rect(b, x + 4, bot - 19, 1, 10, '#6a4a30')
        rect(b, x + 4, bot - 17, 1, 1, '#8a6a48')
        // bandoneon: iki tahta kapak arasında kıvrımlı körük
        const bel = Math.round(2 + 2 * Math.sin(this.t * 2.4))
        rect(b, x + 5, bot - 16, 3, 7, '#2a1a16')
        rect(b, x + 5, bot - 16, 3, 1, '#4a3428')
        for (let i = 0; i < 3; i++) rect(b, x + 6, bot - 15 + i * 2, 1, 1, '#f4ece0')
        for (let i = 0; i < bel + 2; i++) rect(b, x + 8 + i, bot - 15, 1, 5, i % 2 ? '#1a1a1e' : '#a83a3a')
        rect(b, x + 10 + bel, bot - 16, 3, 7, '#2a1a16')
        rect(b, x + 10 + bel, bot - 16, 3, 1, '#4a3428')
        for (let i = 0; i < 3; i++) rect(b, x + 11 + bel, bot - 15 + i * 2, 1, 1, '#f4ece0')
        break
      }
      case 'newyork': {
        // kırmızı yangın musluğu ve metro girişinin yeşil küre feneri; ayakta beton kaldırım
        rect(b, x - 1, bot - 3, 22, 3, '#b8b4ac')
        rect(b, x - 1, bot - 3, 22, 1, '#dedad2')
        rect(b, x + 2, bot - 12, 6, 9, '#c8282a')
        rect(b, x + 2, bot - 12, 2, 9, '#e85a5a')
        rect(b, x + 1, bot - 13, 8, 2, '#a81a1e')
        rect(b, x + 3, bot - 15, 4, 2, '#c8282a')
        rect(b, x, bot - 9, 2, 2, '#a81a1e')
        rect(b, x + 8, bot - 9, 2, 2, '#a81a1e')
        rect(b, x + 4, bot - 5, 2, 2, '#e8c46a')
        rect(b, x + 15, bot - 34, 2, 31, '#2e5a3a')
        rect(b, x + 15, bot - 34, 1, 31, '#4e7e5a')
        rect(b, x + 13, bot - 6, 6, 3, '#2e5a3a')
        const gl = 0.75 + 0.25 * Math.sin(this.t * 1.4)
        disc(b, x + 16, bot - 37, 3, `rgba(106,208,138,${gl.toFixed(2)})`)
        rect(b, x + 15, bot - 39, 1, 1, '#d4f8e0')
        break
      }
      case 'bangkok': {
        // ruh evi (san phra phum): ak sütun üstünde minik altın-kızıl tapınak, kat kat damı ve chofa boynuzları; önünde çiçek
        // çelengi (phuang malai), kamışlı kırmızı gazoz şişeleri ve küçük fil heykelcikleri
        rect(b, x + 7, bot - 18, 3, 18, '#ece4d4')
        rect(b, x + 7, bot - 18, 1, 18, '#fffaf0')
        rect(b, x + 2, bot - 19, 13, 2, '#d8c8a8')
        rect(b, x + 4, bot - 26, 9, 7, '#f4ecd8')
        rect(b, x + 7, bot - 25, 3, 6, '#c8302e')
        rect(b, x + 7, bot - 25, 3, 1, '#f2c23a')
        for (let i = 0; i < 3; i++) rect(b, x + 3 + i, bot - 27 - i * 2, 11 - i * 2, 2, i === 0 ? '#2e8a5a' : '#d84a32')
        for (const d of [2, 14]) rect(b, x + d, bot - 29, 1, 2, '#f2c23a')
        rect(b, x + 8, bot - 34, 1, 4, '#f2c23a')
        // çiçek çelengi: yasemin beyazı, kadife sarısı, gül kırmızısı
        for (let i = 0; i < 6; i++) rect(b, x + 3 + i * 2, bot - 18, 1, 2, ['#f8f4ec', '#f2c232', '#e83a4a'][i % 3])
        // kırmızı gazoz şişeleri, kamışlar
        for (const d of [-3, 17]) {
          rect(b, x + d, bot - 6, 2, 6, '#e8283a')
          rect(b, x + d, bot - 6, 1, 6, '#f86a7a')
          rect(b, x + d + 1, bot - 9, 1, 3, '#f8f4ec')
        }
        // fil heykelcikleri
        for (const d of [0, 13]) {
          rect(b, x + d, bot - 4, 4, 2, '#d8d0c0')
          rect(b, x + d, bot - 2, 1, 2, '#d8d0c0')
          rect(b, x + d + 3, bot - 2, 1, 2, '#d8d0c0')
          rect(b, x + d + (d ? -1 : 4), bot - 4, 1, 3, '#d8d0c0')
        }
        // tütsü dumanı
        const k = (this.t * 0.5) % 1
        rect(b, x + 8 + Math.round(Math.sin(k * 5)), bot - 21 - Math.round(k * 8), 1, 2, `rgba(240,236,228,${(0.5 * (1 - k)).toFixed(2)})`)
        break
      }
      case 'sanfrancisco': {
        // tramvay dönüş levhası başında bir cable car zili: dökme demir direkte bronz zil, altında sallanan tokmak; yanında
        // kırmızı sis düdüğü direği ve "Powell & Market" tabelası
        rect(b, x + 4, bot - 26, 1.4, 26, '#3a3236')
        rect(b, x + 4, bot - 26, 0.5, 26, '#6a6066')
        rect(b, x + 2, bot - 2, 5.4, 2, '#3a3236')
        rect(b, x + 4, bot - 27, 8, 1.2, '#3a3236')
        const sw = Math.round(Math.sin(this.t * 1.6) * 0.6)
        rect(b, x + 10.6 + sw, bot - 26, 0.6, 2, '#3a3236')
        for (let i = 0; i < 6; i++) rect(b, x + 11 - 1 - i * 0.55 + sw, bot - 24 + i, 2 + i * 1.1, 1, i < 2 ? '#e0a440' : i % 2 ? '#c8902e' : '#b07a24')
        rect(b, x + 7 + sw, bot - 18, 8, 0.8, '#7a4a14')
        disc(b, x + 11 + sw * 2, bot - 16.6, 0.9, '#5a3a1a')
        rect(b, x + 9 + sw, bot - 23, 1, 3, '#f8dc8a')
        // tabela
        rect(b, x - 2, bot - 14, 12, 4, '#2e5a3a')
        rect(b, x - 2, bot - 14, 12, 0.6, '#e8d8a8')
        rect(b, x - 1, bot - 12.4, 10, 0.6, '#f4ead4')
        // sis düdüğü direği
        rect(b, x + 18, bot - 16, 2, 16, '#c8432c')
        rect(b, x + 18, bot - 16, 0.6, 16, '#e8784e')
        rect(b, x + 16.6, bot - 19, 4.8, 3, '#8a8890')
        rect(b, x + 16.6, bot - 19, 4.8, 0.8, '#c8c6cc')
        break
      }
      case 'jaipur': {
        // Hawa Mahal'den bir cumba (jharokha): pembe kumtaşı kaide üstünde kubbeli, kafesli, beyaz bordürlü pencere köşkü; içinde
        // ılık ışık, kubbede altın alem; yanında içi kadife çiçeği dolu pirinç tas
        rect(b, x + 1, bot - 5, 18, 5, '#c4806a')
        rect(b, x + 1, bot - 5, 18, 1, '#f4e4cc')
        rect(b, x + 3, bot - 7, 14, 2, '#9a5446')
        rect(b, x + 3, bot - 20, 14, 13, '#d4846c')
        rect(b, x + 3, bot - 20, 2, 13, '#eeac90')
        rect(b, x + 5, bot - 18, 10, 10, '#f8ecdc')
        rect(b, x + 6, bot - 17, 8, 8, `rgba(255,${200 + Math.round(Math.sin(this.t * 2) * 10)},130,0.95)`)
        for (let i = 0; i < 4; i++) rect(b, x + 6.8 + i * 2, bot - 17, 0.5, 8, 'rgba(154,84,70,0.7)')
        for (let i = 0; i < 3; i++) rect(b, x + 6, bot - 15 + i * 2.4, 8, 0.4, 'rgba(154,84,70,0.6)')
        rect(b, x + 2, bot - 21, 16, 1.2, '#f8ecdc')
        disc(b, x + 10, bot - 21, 6, '#d4846c', true)
        disc(b, x + 8, bot - 23, 2.4, '#eeac90', true)
        rect(b, x + 9.5, bot - 30, 1, 3, '#e8c060')
        disc(b, x + 10, bot - 30, 0.8, '#e8c060')
        // kadife çiçekli tas
        rect(b, x + 21, bot - 4, 6, 4, '#c8963a')
        rect(b, x + 21, bot - 4, 6, 1, '#f2d07a')
        for (let i = 0; i < 4; i++) disc(b, x + 22 + i * 1.4, bot - 5, 1, i % 2 ? '#f2a020' : '#e8602a')
        break
      }
      case 'chicago': {
        // Chicago Tiyatrosu'nun dikey tabelası: kırmızı gövde, ampul dizili harfler, altında üçgen marki; ampuller sırayla yanar
        rect(b, x + 7, bot - 34, 6, 26, '#c8302a')
        rect(b, x + 7, bot - 34, 1.4, 26, '#e8604a')
        rect(b, x + 6, bot - 35, 8, 1.4, '#f2c040')
        for (let i = 0; i < 6; i++) {
          const on = (Math.floor(this.t * 4) + i) % 3 !== 0
          rect(b, x + 8.6, bot - 32 + i * 4, 2.8, 2.6, on ? '#fff0b0' : '#e8c070')
        }
        for (let i = 0; i < 9; i++) disc(b, x + 7.4 + (i % 2) * 5.2, bot - 33 + i * 3, 0.5, (Math.floor(this.t * 6) + i) % 2 ? '#fff6c8' : '#f2b040')
        for (let i = 0; i < 5; i += 0.5) rect(b, x + 2 + i, bot - 8 + i * 0.6, 16 - i * 2, 0.5, i < 1 ? '#f2c040' : '#a8282a')
        rect(b, x + 2, bot - 6, 16, 1, '#3a2228')
        rect(b, x + 9, bot - 5, 2, 5, '#3a2e34')
        disc(b, x + 10, bot - 20, 9, 'rgba(255,214,140,0.1)')
        break
      }
      case 'edinburgh': {
        // volan: kalın demir kaidede dönen pirinç çark; sekiz parmaklı, ağır, yavaşça döner; kenarında ışık, ortasında kırmızı göbek
        rect(b, x + 2, bot - 5, 12, 5, '#4a4650')
        rect(b, x + 2, bot - 5, 12, 1, '#8a8690')
        rect(b, x + 6, bot - 12, 4, 7, '#5a5660')
        const wc = bot - 20
        const ang = this.t * 0.6
        for (let a = 0; a < Math.PI * 2; a += 0.12) rect(b, x + 8 + Math.cos(a + ang) * 9, wc + Math.sin(a + ang) * 9, 1.6, 1.6, a < 3.2 ? '#e0b45a' : '#a8782e')
        for (let i = 0; i < 8; i++) {
          const a = ang + (i / 8) * Math.PI * 2
          for (let k = 2; k < 9; k += 1) rect(b, x + 8 + Math.cos(a) * k, wc + Math.sin(a) * k, 1, 1, i % 2 ? '#c89a44' : '#d8b058')
          rect(b, x + 7 + Math.cos(a) * 9.4, wc - 1 + Math.sin(a) * 9.4, 2, 2, '#f4dc98')
        }
        disc(b, x + 8, wc, 2.6, '#c8302a')
        disc(b, x + 7.4, wc - 0.6, 1, '#f08a7a')
        break
      }
      case 'honolulu': {
        // tiki meşalesi: oyma ahşap direk, tepede yüz maskesi ve titreyen alev; yanında kaideye dayalı sörf tahtası
        rect(b, x + 5, bot - 30, 5, 30, '#6a4228')
        rect(b, x + 5, bot - 30, 1.6, 30, '#9a6a40')
        rect(b, x + 3, bot - 28, 9, 7, '#7a4a2a')
        rect(b, x + 4.4, bot - 26.6, 2, 1.6, '#f4ead0')
        rect(b, x + 8.6, bot - 26.6, 2, 1.6, '#f4ead0')
        rect(b, x + 5.4, bot - 23.4, 4.4, 1.4, '#c8302a')
        rect(b, x + 4, bot - 20, 7, 1.2, '#3a2418')
        rect(b, x + 4, bot - 16, 7, 1.2, '#3a2418')
        const fl = Math.sin(this.t * 9)
        disc(b, x + 7.5, bot - 33, 4.4 + fl * 0.3, '#ff9a2e', true)
        disc(b, x + 7.5, bot - 33.6, 2.6, '#ffd860', true)
        rect(b, x + 7 + fl * 0.4, bot - 39 - fl, 1.6, 4, '#ffb04a')
        disc(b, x + 7.5, bot - 32, 10, 'rgba(255,180,90,0.1)')
        // sörf tahtası: mercan pembesi, ortada beyaz şerit
        for (let i = 0; i < 26; i++) {
          const bx = x + 15 + i * 0.12
          const hw = Math.sin((i / 25) * Math.PI) * 2.4 + 0.4
          rect(b, bx - hw, bot - 1 - i, hw * 2, 1, '#f0607a')
          rect(b, bx - 0.3, bot - 1 - i, 0.6, 1, '#fffaf0')
        }
        break
      }
      case 'hongkong': {
        // Yuen Po kuş bahçesinden bir bambu kuş kafesi: direkte asılı kubbeli kafes, içinde sarı bir kuş; yanında taş kaidede
        // kırmızı tütsü sarmalı (Man Mo tapınağı) ve tüten duman
        rect(b, x + 4, bot - 30, 1, 30, '#6a5a44')
        rect(b, x + 4, bot - 30, 8, 1, '#6a5a44')
        rect(b, x + 11, bot - 29, 0.6, 3, '#6a5a44')
        disc(b, x + 11.3, bot - 20, 5, '#c8a05a', true)
        disc(b, x + 11.3, bot - 20, 4, 'rgba(255,236,190,0.25)', true)
        for (let i = 0; i < 5; i++) rect(b, x + 7.4 + i * 2, bot - 24 + Math.abs(i - 2) * 0.8, 0.5, 9 - Math.abs(i - 2) * 0.8, '#a8803e')
        rect(b, x + 6, bot - 16, 10.6, 1.2, '#8a6a34')
        disc(b, x + 11, bot - 19, 1.4, '#f2c030')
        rect(b, x + 12, bot - 19.4, 1, 0.6, '#e87a2a')
        rect(b, x + 18, bot - 6, 7, 6, '#9a948c')
        rect(b, x + 18, bot - 6, 7, 1, '#c8c2b8')
        for (let i = 0; i < 4; i++) rect(b, x + 19 + i * 0.6, bot - 14 + i * 2, 5 - i * 1.2, 1, '#c8302a')
        const k = (this.t * 0.5) % 1
        rect(b, x + 21 + Math.round(Math.sin(k * 5)), bot - 16 - Math.round(k * 8), 1, 2, `rgba(240,236,228,${(0.5 * (1 - k)).toFixed(2)})`)
        break
      }
      case 'semerkant': {
        // Şah-ı Zinde'den bir türbe kapısı: kobalt ve turkuaz çinili taç kapı, sivri kemerli oyukta oymalı ceviz kapı, tepede
        // küçük turkuaz kubbe; ayakta sırlı bir su testisi
        rect(b, x, bot - 26, 20, 26, '#d8b47c')
        rect(b, x + 14, bot - 26, 6, 26, '#f0d4a0')
        rect(b, x + 2, bot - 26, 16, 26, '#24509a')
        rect(b, x + 13, bot - 26, 5, 26, '#2e62b0')
        rect(b, x + 2, bot - 26, 2, 26, '#2ab0bc')
        rect(b, x + 16, bot - 26, 2, 26, '#2ab0bc')
        for (let i = 0; i < 8; i++) {
          rect(b, x + 2.5, bot - 25 + i * 3, 1, 1, '#f4ecd8')
          rect(b, x + 16.5, bot - 25 + i * 3, 1, 1, '#f4ecd8')
        }
        rect(b, x + 2, bot - 26, 16, 2, '#2ab0bc')
        for (let i = 0; i < 5; i++) rect(b, x + 3 + i * 3, bot - 25.5, 1.5, 1, '#f4ecd8')
        // sivri kemerli oyuk
        for (const [dy, hw] of [[-21, 0.5], [-20, 1.5], [-19, 2.5], [-18, 3.5], [-17, 4], [-16, 4.5]] as const) rect(b, x + 10 - hw, bot + dy, hw * 2, 1, '#1e3458')
        rect(b, x + 5.5, bot - 15, 9, 15, '#1e3458')
        for (let i = 0; i < 3; i++) rect(b, x + 7 + i * 2.5, bot - 18 + (i === 1 ? -1 : 0), 1, 1, '#7ee0e0')
        // oymalı kapı
        rect(b, x + 7, bot - 12, 6, 12, '#6a4428')
        rect(b, x + 7, bot - 12, 6, 1, '#8a5e38')
        rect(b, x + 9.8, bot - 12, 0.6, 12, '#3a2414')
        for (let i = 0; i < 3; i++) {
          rect(b, x + 8, bot - 10 + i * 3.5, 1, 1, '#c8a060')
          rect(b, x + 11, bot - 10 + i * 3.5, 1, 1, '#c8a060')
        }
        // kubbe
        disc(b, x + 10, bot - 27, 5, '#2ab0bc', true)
        rect(b, x + 11, bot - 31, 2, 3, '#7ee0e0')
        rect(b, x + 9.5, bot - 35, 1, 4, '#e8c860')
        // su testisi
        rect(b, x + 21, bot - 7, 5, 7, '#1e94a8')
        rect(b, x + 22, bot - 9, 3, 2, '#1e94a8')
        rect(b, x + 21, bot - 7, 1, 7, '#5ac4d0')
        rect(b, x + 21, bot - 4, 5, 1, '#f2c232')
        break
      }
      case 'pekin': {
        // taş aslan (shishi): oyma kaide üstünde oturan erkek aslan, kıvırcık yele düğümleri, ön ayağının altında işlenmiş top;
        // boynunda çan, tepesinde rüzgârın getirdiği söğüt pamuğu
        rect(b, x - 1, bot - 5, 18, 5, '#a8a49c')
        rect(b, x - 1, bot - 5, 18, 1, '#d0ccc2')
        rect(b, x, bot - 3, 16, 1, '#8a867e')
        for (let k = 0; k < 4; k++) rect(b, x + 1 + k * 4, bot - 4, 2, 1, '#bcb8ae')
        // gövde ve arka bacak
        rect(b, x + 3, bot - 13, 10, 8, '#b8b4aa')
        rect(b, x + 3, bot - 13, 2, 8, '#d4d0c6')
        rect(b, x + 11, bot - 9, 3, 4, '#9e9a90')
        // ön ayak ve top
        rect(b, x + 4, bot - 9, 2, 4, '#c4c0b6')
        disc(b, x + 2, bot - 7, 2, '#a8a49c')
        rect(b, x + 1, bot - 8, 1, 1, '#d4d0c6')
        rect(b, x + 1, bot - 7, 3, 1, '#8a867e')
        // baş ve yele düğümleri
        rect(b, x + 2, bot - 21, 9, 8, '#c4c0b6')
        rect(b, x + 2, bot - 21, 9, 1, '#e0dcd2')
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 2; j++) rect(b, x + 3 + i * 2, bot - 20 + j * 2, 1, 1, '#8a867e')
        rect(b, x + 1, bot - 15, 6, 2, '#d4d0c6')
        rect(b, x + 2, bot - 16, 1, 1, '#3a3836')
        rect(b, x + 5, bot - 16, 1, 1, '#3a3836')
        rect(b, x + 1, bot - 14, 4, 1, '#7a7670')
        // boyundaki çan ve kızıl kurdele
        rect(b, x + 3, bot - 13, 7, 1, '#c8302a')
        disc(b, x + 6, bot - 11, 1, '#d8a838')
        // kuyruk: yukarı kıvrık taş püskül
        rect(b, x + 13, bot - 16, 2, 5, '#a8a49c')
        rect(b, x + 12, bot - 17, 3, 2, '#bcb8ae')
        break
      }
      case 'tokyo': {
        // Hachikō: Shibuya İstasyonu önünde granit kaide üstünde oturan tunç Akita; dik kulaklar, sırtına kıvrık kuyruk
        rect(b, x + 1, bot - 8, 16, 8, '#8a8490')
        rect(b, x + 1, bot - 8, 16, 1, '#b4aebc')
        rect(b, x + 4, bot - 5, 10, 2, '#6e6876')
        rect(b, x + 6, bot - 17, 8, 9, '#5a4a3a')
        rect(b, x + 5, bot - 15, 10, 7, '#5a4a3a')
        rect(b, x + 4, bot - 24, 6, 8, '#5a4a3a')
        rect(b, x + 2, bot - 21, 3, 2, '#5a4a3a')
        rect(b, x + 4, bot - 26, 2, 2, '#4a3c30')
        rect(b, x + 8, bot - 26, 2, 2, '#4a3c30')
        rect(b, x + 4, bot - 13, 2, 5, '#4a3c30')
        rect(b, x + 14, bot - 18, 3, 3, '#4a3c30')
        rect(b, x + 15, bot - 19, 2, 1, '#4a3c30')
        rect(b, x + 5, bot - 23, 1, 7, '#8a7458')
        rect(b, x + 7, bot - 16, 1, 6, '#8a7458')
        rect(b, x + 2, bot - 21, 1, 1, '#2a2020')
        rect(b, x + 6, bot - 22, 1, 1, '#2a2020')
        break
      }
      case 'kyoto': {
        // Fushimi Inari'nin kızıl toriisi (Senbon Torii'nin bir halkası): iki karo genişliğinde; kalkık uçlu kara kasagi, altında
        // kızıl shimaki ve nuki, ortada gakuzuka; direk dipleri kara, ön direkte bağışçının adı (koyu dikey yazı)
        const V = '#e0482e'
        const VL = '#f2765a'
        const VD = '#a82e1e'
        const K = '#2a2224'
        for (const px of [x + 3, x + 25]) {
          rect(b, px, bot - 38, 4, 38, V)
          rect(b, px, bot - 38, 1, 38, VL)
          rect(b, px + 3, bot - 38, 1, 38, VD)
          rect(b, px - 1, bot - 4, 6, 4, K)
        }
        for (let i = 0; i < 5; i++) rect(b, x + 5, bot - 26 + i * 3, 1, 2, '#3a1a14')
        rect(b, x, bot - 31, 32, 3, V)
        rect(b, x, bot - 31, 32, 1, VL)
        rect(b, x + 14, bot - 37, 4, 6, K)
        rect(b, x - 1, bot - 39, 34, 2, V)
        rect(b, x - 1, bot - 39, 34, 1, VL)
        rect(b, x - 3, bot - 42, 38, 3, K)
        rect(b, x - 4, bot - 43, 3, 2, K)
        rect(b, x + 33, bot - 43, 3, 2, K)
        rect(b, x - 2, bot - 42, 36, 1, '#4e4448')
        break
      }
      case 'seul': {
        // onggi küpleri: avluda sıra sıra sırlı kahverengi kimchi küpleri, kapakları ve sırın parıltısı
        for (const [dx, w, h] of [[0, 7, 9], [7, 9, 12], [17, 6, 7]] as const) {
          rect(b, x + dx + 1, bot - h, w - 2, h, '#6a3e24')
          rect(b, x + dx, bot - h + 2, w, h - 4, '#6a3e24')
          rect(b, x + dx + 1, bot - h + 2, 1, h - 4, '#9a6440')
          rect(b, x + dx + 2, bot - h - 1, w - 4, 1, '#4a2a18')
          rect(b, x + dx + w / 2 - 1, bot - h - 2, 2, 1, '#4a2a18')
          rect(b, x + dx + 1, bot - h + 3, w - 2, 1, '#8a5432')
        }
        break
      }
      case 'rio': {
        // Copacabana kaldırımı: siyah-beyaz dalga desenli taş döşeme parçası, üstünde çizgili plaj şemsiyesi ve kum
        rect(b, x - 1, bot - 3, 22, 3, '#f4f0e6')
        for (let i = 0; i < 22; i++) {
          const wy = Math.round(Math.sin(i * 0.75) * 1)
          rect(b, x - 1 + i, bot - 2 + wy, 1, 1, '#2a2a30')
        }
        rect(b, x + 1, bot - 5, 9, 2, '#ecd29a')
        rect(b, x + 5, bot - 22, 1, 17, '#e8e4dc')
        for (let i = 0; i < 4; i++) rect(b, x - 2 + i * 3, bot - 22 + Math.abs(i - 1.5) * 1, 3, 3, i % 2 ? '#f8f4ec' : '#e8463a')
        rect(b, x, bot - 24, 11, 2, '#e8463a')
        rect(b, x + 3, bot - 25, 5, 1, '#e8463a')
        // hindistancevizi, pipetiyle
        disc(b, x + 15, bot - 6, 2.4, '#5ab048')
        rect(b, x + 14, bot - 8, 2, 1, '#f4ecd2')
        rect(b, x + 16, bot - 12, 1, 4, '#f28cb4')
        break
      }
      case 'londra': {
        // K6 kırmızı telefon kulübesi: kubbeli tepe, taç, beyaz TELEPHONE bandı, sık kayıtlı camlar, içinde ılık ışık; yanında
        // altın armalı silindir posta kutusu
        rect(b, x - 1, bot - 3, 22, 3, '#8a8478')
        rect(b, x - 1, bot - 3, 22, 1, '#b4ae9e')
        rect(b, x + 1, bot - 4, 14, 1, '#8a1418')
        rect(b, x + 2, bot - 31, 12, 27, '#c8202a')
        rect(b, x + 2, bot - 31, 2, 27, '#e84a4a')
        rect(b, x + 12, bot - 31, 2, 27, '#8a1418')
        rect(b, x + 3, bot - 30, 10, 2, '#f4f0e6')
        for (let k = 0; k < 4; k++) rect(b, x + 4 + k * 2, bot - 29, 1, 1, '#3a3a40')
        const gl = 0.8 + 0.2 * Math.sin(this.t * 1.2)
        for (let row = 0; row < 6; row++)
          for (let col = 0; col < 3; col++) rect(b, x + 4 + col * 3, bot - 26 + row * 3, 2, 2, `rgba(255,226,150,${(gl - (col === 2 ? 0.2 : 0)).toFixed(2)})`)
        for (let i = 0; i < 3; i++) rect(b, x + 2 + i, bot - 32 - i, 12 - i * 2, 1, i === 0 ? '#e84a4a' : '#c8202a')
        rect(b, x + 7, bot - 37, 2, 2, '#e8b84a')
        rect(b, x + 16, bot - 14, 5, 11, '#c8202a')
        rect(b, x + 16, bot - 14, 1, 11, '#e84a4a')
        rect(b, x + 20, bot - 14, 1, 11, '#8a1418')
        rect(b, x + 15, bot - 15, 7, 1, '#a81820')
        rect(b, x + 16, bot - 16, 5, 1, '#c8202a')
        rect(b, x + 17, bot - 17, 3, 1, '#c8202a')
        rect(b, x + 17, bot - 12, 3, 1, '#2a1a1a')
        rect(b, x + 17, bot - 9, 3, 2, '#f2c84a')
        break
      }
      case 'berlin': {
        // Ampelmännchen: Doğu Berlin'in yaya lambası; gri direk, sarı-kara kutu, üstte şapkalı kırmızı duran adam, altta yürüyen
        // yeşil adam; ışık ağır ağır sırayla yanar (yeşil yanınca adım atar)
        rect(b, x + 2, bot - 3, 16, 3, '#9a968c')
        rect(b, x + 2, bot - 3, 16, 1, '#c4c0b4')
        rect(b, x + 9, bot - 26, 2, 23, '#6a6e74')
        rect(b, x + 9, bot - 26, 1, 23, '#9aa0a8')
        for (const y of [10, 18]) rect(b, x + 8, bot - y, 4, 1, '#f2c232')
        rect(b, x + 5, bot - 41, 10, 16, '#2a2a30')
        rect(b, x + 5, bot - 41, 1, 16, '#4a4a54')
        rect(b, x + 4, bot - 42, 12, 1.4, '#f2c232')
        rect(b, x + 4, bot - 25.4, 12, 1.4, '#f2c232')
        const green = Math.sin(this.t * 0.9) > 0
        // kırmızı: şapkalı, kolları açık duran adam
        const R = green ? '#5a2a2a' : '#ff4a3a'
        rect(b, x + 6, bot - 40, 8, 7, green ? '#1e1e24' : 'rgba(255,80,60,0.25)')
        rect(b, x + 8, bot - 39.4, 4, 0.8, R)
        rect(b, x + 9, bot - 40, 2, 0.8, R)
        disc(b, x + 10, bot - 38, 0.9, R)
        rect(b, x + 9, bot - 37, 2, 2.6, R)
        rect(b, x + 7, bot - 36.6, 6, 0.9, R)
        rect(b, x + 9, bot - 34.4, 0.8, 1.2, R)
        rect(b, x + 10.2, bot - 34.4, 0.8, 1.2, R)
        // yeşil: yürüyen adam
        const G = green ? '#6aff7a' : '#1e4a2a'
        const st = green && Math.sin(this.t * 6) > 0 ? 1 : 0
        rect(b, x + 6, bot - 32, 8, 7, green ? 'rgba(90,255,110,0.25)' : '#1e1e24')
        rect(b, x + 8, bot - 31.4, 4, 0.8, G)
        rect(b, x + 9, bot - 32, 2, 0.8, G)
        disc(b, x + 10, bot - 30, 0.9, G)
        rect(b, x + 9.4, bot - 29, 1.6, 2.4, G)
        rect(b, x + 8 + st, bot - 28.4, 1.6, 0.8, G)
        rect(b, x + 10.6 - st, bot - 28.4, 1.6, 0.8, G)
        rect(b, x + 8.6 - st, bot - 26.6, 0.8, 1.4, G)
        rect(b, x + 11 + st, bot - 26.6, 0.8, 1.4, G)
        break
      }
      case 'venedik': {
        // palina ve fener: ak Istria taşı kaideli, mavi-beyaz sarmal boyalı bağlama kazığı, altın topuz; demir kolda asılı
        // camlı Venedik feneri ağır ağır soluk alır; ayağında halatlı taş baba
        rect(b, x + 1, bot - 3, 18, 3, '#e8e0d0')
        rect(b, x + 1, bot - 3, 18, 1, '#faf4e8')
        for (let y = 0; y < 34; y++) rect(b, x + 6, bot - 4 - y, 4, 1, Math.floor(y / 3) % 2 ? '#2e5aa8' : '#f4f0e6')
        rect(b, x + 6, bot - 37, 1, 33, 'rgba(255,255,255,0.35)')
        rect(b, x + 9, bot - 37, 1, 33, 'rgba(30,30,60,0.25)')
        disc(b, x + 8, bot - 39, 2, '#d8b04a')
        rect(b, x + 7, bot - 40, 1, 1, '#fbe090')
        // fener kolu ve fener
        rect(b, x + 10, bot - 33, 6, 1, '#2a2430')
        rect(b, x + 15, bot - 33, 1, 3, '#2a2430')
        const gl = 0.75 + 0.25 * Math.sin(this.t * 1.4)
        rect(b, x + 13, bot - 30, 5, 6, '#2a2430')
        rect(b, x + 14, bot - 29, 3, 4, `rgba(255,214,130,${gl.toFixed(2)})`)
        rect(b, x + 14, bot - 29, 1, 4, '#fff0c0')
        rect(b, x + 12, bot - 31, 7, 1, '#2a2430')
        rect(b, x + 14, bot - 32, 3, 1, '#2a2430')
        rect(b, x + 14, bot - 24, 3, 1, '#2a2430')
        // taş baba ve halat
        rect(b, x + 13, bot - 8, 5, 5, '#d8d0c0')
        rect(b, x + 13, bot - 8, 1, 5, '#f2ecdc')
        rect(b, x + 12, bot - 9, 7, 1, '#e8e0d0')
        for (let i = 0; i < 6; i++) rect(b, x + 7 + i, bot - 12 + Math.round(Math.sin(i / 2) * 1.5), 1, 1, '#c8a878')
        break
      }
      case 'budapeste': {
        // Zsolnay çeşmesi: eozin sırlı (yeşil-altın yanardöner) çini kaide ve kurna, ortada sütun, tepede çini kubbe; dört
        // ağızdan akan su ışıl ışıl kurnaya düşer
        rect(b, x, bot - 3, 20, 3, '#c8b898')
        rect(b, x, bot - 3, 20, 1, '#ece0c2')
        rect(b, x + 1, bot - 10, 18, 7, '#2e7a5a')
        rect(b, x + 1, bot - 10, 18, 1, '#e8c04a')
        for (let i = 0; i < 6; i++) {
          rect(b, x + 2 + i * 3, bot - 8, 2, 2, i % 2 ? '#e8c04a' : '#4aa07a')
          rect(b, x + 2.5 + i * 3, bot - 7.5, 1, 1, i % 2 ? '#c8502e' : '#e8c04a')
        }
        rect(b, x + 1, bot - 5, 18, 1, '#1e5a42')
        rect(b, x + 1, bot - 10, 2, 7, 'rgba(255,255,255,0.25)')
        rect(b, x + 2, bot - 11, 16, 1, 'rgba(150,210,230,0.85)')
        // sütun
        rect(b, x + 8, bot - 26, 4, 15, '#3e8a6a')
        rect(b, x + 8, bot - 26, 1, 15, '#7ac0a0')
        for (const y of [14, 19, 24]) rect(b, x + 7, bot - y, 6, 1, '#e8c04a')
        rect(b, x + 7, bot - 18, 6, 2, '#c8502e')
        // çini kubbe
        rect(b, x + 6, bot - 27, 8, 1, '#e8c04a')
        for (let i = 0; i < 4; i++) rect(b, x + 7 + i * 0.5, bot - 28 - i, 6 - i, 1, i % 2 ? '#c8502e' : '#2e7a5a')
        rect(b, x + 9.5, bot - 33, 1, 2, '#e8c04a')
        // su: dört ağızdan kurnaya
        for (const [sx, d] of [[8, -1], [12, 1]] as const)
          for (let i = 0; i < 6; i++) {
            const k = (this.t * 1.6 + i / 6) % 1
            const px = x + sx + d * k * 4
            const py = bot - 22 + k * k * 11
            rect(b, Math.round(px), Math.round(py), 1, 1, `rgba(200,236,250,${(0.9 - k * 0.4).toFixed(2)})`)
          }
        if (Math.sin(this.t * 5) > 0) rect(b, x + 4, bot - 12, 1, 1, '#ffffff')
        else rect(b, x + 15, bot - 12, 1, 1, '#ffffff')
        break
      }
      case 'viyana': {
        // Stadtpark'ın yaldızlı Strauss heykeli: ak mermer kemer altında kemanlı altın figür; kemerin ardında güller, kemanın
        // yayı ağır ağır iner kalkar
        rect(b, x - 1, bot - 3, 22, 3, '#c8bca8')
        rect(b, x - 1, bot - 3, 22, 1, '#ece2d0')
        rect(b, x + 1, bot - 32, 3, 29, '#ece4d4')
        rect(b, x + 1, bot - 32, 1, 29, '#fbf6ea')
        rect(b, x + 16, bot - 32, 3, 29, '#d8ccb8')
        for (let dx = -6; dx <= 6; dx++) {
          const hh = Math.round(5 * Math.sqrt(1 - (dx * dx) / 49))
          rect(b, x + 10 + dx, bot - 32 - hh, 1, hh + 2, '#ece4d4')
        }
        rect(b, x + 4, bot - 30, 12, 27, 'rgba(70,90,60,0.55)')
        for (let k = 0; k < 6; k++) rect(b, x + 5 + ((k * 5) % 10), bot - 27 + k * 4, 2, 2, k % 2 ? '#d8485a' : '#f4c2c8')
        rect(b, x + 6, bot - 7, 8, 4, '#d8ccb8')
        // altın figür
        rect(b, x + 8, bot - 18, 4, 11, '#d8a838')
        rect(b, x + 8, bot - 18, 1, 11, '#fbe090')
        disc(b, x + 10, bot - 21, 2, '#e8b84a')
        rect(b, x + 9, bot - 22, 1, 1, '#fff0b0')
        rect(b, x + 11, bot - 17, 3, 2, '#c8902a')
        const bow = Math.round(Math.sin(this.t * 1.8) * 1.5)
        rect(b, x + 6, bot - 17 + bow, 7, 1, '#f2c84a')
        break
      }
      case 'elazig': {
        // Harput Ulu Camii'nin eğri minaresi: kalın tuğla gövde sağa yatık, tuğla örgü kuşakları, kısa külah
        rect(b, x, bot - 3, 16, 3, '#8a7462')
        rect(b, x, bot - 3, 16, 1, '#a89078')
        for (let i = 0; i < 26; i++) {
          const lean = Math.round(i * 0.12)
          const y = bot - 4 - i
          rect(b, x + 4 + lean, y, 8, 1, i % 4 === 0 ? '#8a4a2e' : '#b4643e')
          rect(b, x + 4 + lean, y, 2, 1, i % 4 === 0 ? '#9a5a3a' : '#cc7c52')
          rect(b, x + 10 + lean, y, 2, 1, '#8a4a2e')
          if (i % 4 === 2) rect(b, x + 7 + lean + (i % 8 === 2 ? 0 : 1), y, 1, 1, '#e8b48a')
        }
        rect(b, x + 6, bot - 31, 10, 2, '#cc7c52')
        rect(b, x + 6, bot - 30, 10, 1, '#8a4a2e')
        for (let i = 0; i < 7; i++) rect(b, x + 8 + Math.round(i / 2), bot - 32 - i, 7 - i, 1, '#6a6a74')
        rect(b, x + 11, bot - 42, 1, 3, '#f2c14e')
        rect(b, x + 8, bot - 18, 2, 3, '#3a2420')
        break
      }
      case 'karabuk': {
        // Safranbolu konağı: beyaz sıvalı, koyu kirişli, çıkmalı üst katı ve kiremit çatısıyla
        rect(b, x - 2, bot - 14, 18, 14, '#ece0c8')
        rect(b, x - 5, bot - 26, 24, 12, '#d8c4a0')
        for (let k = 0; k <= 22; k += 6) rect(b, x - 5 + k, bot - 26, 1, 12, '#5a3e28')
        rect(b, x - 5, bot - 15, 24, 1, '#5a3e28')
        rect(b, x + 1, bot - 24, 3, 4, '#3a3a4a')
        rect(b, x + 9, bot - 24, 3, 4, '#3a3a4a')
        rect(b, x + 5, bot - 8, 4, 8, '#5a3e28')
        for (let i = 0; i < 6; i++) rect(b, x - 7 + i * 1, bot - 27 - i, 28 - i * 2, 1, i % 2 ? '#a8402a' : '#b94c32')
        break
      }
      case 'zonguldak': {
        // Uzun Mehmet anıtı: taş kaidede tunç madenci, elinde havaya kaldırdığı kara elmas, omzunda kazma
        rect(b, x + 2, bot - 7, 12, 7, '#8a8a84')
        rect(b, x + 2, bot - 7, 12, 1, '#b0b0a8')
        rect(b, x + 1, bot - 1, 14, 1, '#5e5e58')
        rect(b, x + 5, bot - 5, 6, 1, '#d8a548')
        rect(b, x + 6, bot - 12, 2, 5, '#4a3e30')
        rect(b, x + 9, bot - 12, 2, 5, '#4a3e30')
        rect(b, x + 5, bot - 20, 7, 8, '#5a4a38')
        rect(b, x + 5, bot - 20, 1, 8, '#7a6a52')
        rect(b, x + 6, bot - 24, 4, 4, '#5a4a38')
        rect(b, x + 6, bot - 25, 4, 1, '#3e3428')
        rect(b, x + 12, bot - 24, 1, 5, '#5a4a38')
        rect(b, x + 12, bot - 27, 2, 3, '#1c1c22')
        rect(b, x + 13, bot - 27, 1, 1, '#9aa4c0')
        rect(b, x + 3, bot - 22, 1, 10, '#6a4a30')
        rect(b, x + 1, bot - 23, 5, 1, '#8e939c')
        rect(b, x + 1, bot - 22, 1, 1, '#8e939c')
        if (Math.sin(this.t * 2.2) > 0.6) rect(b, x + 14, bot - 28, 1, 1, '#ffffff')
        break
      }
      case 'denizli': {
        // Denizli horozu heykeli: uzun bacaklı, iri ibikli, orak kuyruklu; taş kaidede
        rect(b, x + 1, bot - 5, 14, 5, '#d8d0bc')
        rect(b, x + 1, bot - 5, 14, 1, '#f4eee0')
        rect(b, x + 1, bot - 1, 14, 1, '#a89e88')
        rect(b, x + 7, bot - 10, 1, 5, '#d8a240')
        rect(b, x + 10, bot - 10, 1, 5, '#d8a240')
        rect(b, x + 5, bot - 16, 8, 6, '#6a2e22')
        rect(b, x + 6, bot - 15, 5, 2, '#8a3a22')
        rect(b, x + 1, bot - 22, 2, 8, '#1e2e2c')
        rect(b, x + 3, bot - 24, 3, 2, '#1e2e2c')
        rect(b, x + 2, bot - 23, 1, 6, '#2a4a42')
        rect(b, x + 3, bot - 17, 2, 3, '#1e2e2c')
        rect(b, x + 11, bot - 21, 3, 6, '#c8642a')
        rect(b, x + 11, bot - 24, 4, 3, '#c8642a')
        rect(b, x + 11, bot - 26, 1, 2, '#e2262a')
        rect(b, x + 13, bot - 27, 1, 3, '#e2262a')
        rect(b, x + 12, bot - 25, 3, 1, '#e2262a')
        rect(b, x + 15, bot - 23, 2, 1, '#f2c04a')
        rect(b, x + 14, bot - 21, 1, 2, '#e2262a')
        rect(b, x + 13, bot - 23, 1, 1, '#1a1410')
        break
      }
      case 'agri': {
        // dokuma tezgâhı: iki direk arasında yarısı dokunmuş kilim, gergin çözgü ipleri
        rect(b, x + 1, bot - 26, 2, 26, '#6a4a32')
        rect(b, x + 13, bot - 26, 2, 26, '#6a4a32')
        rect(b, x, bot - 26, 16, 2, '#7a5a40')
        rect(b, x, bot - 4, 16, 2, '#7a5a40')
        for (let i = 0; i < 5; i++) rect(b, x + 4 + i * 2, bot - 24, 1, 10, '#e8d8b0')
        rect(b, x + 3, bot - 14, 10, 10, '#b8302a')
        rect(b, x + 3, bot - 14, 10, 1, '#f2c14e')
        rect(b, x + 7, bot - 12, 2, 1, '#f4ead8')
        rect(b, x + 6, bot - 11, 4, 2, '#2e5a8a')
        rect(b, x + 7, bot - 9, 2, 1, '#f4ead8')
        rect(b, x + 3, bot - 6, 10, 1, '#2e5a8a')
        const sh = Math.round(Math.sin(this.t * 2) * 3)
        rect(b, x + 7 + sh, bot - 15, 3, 1, '#d8a03a')
        break
      }
      case 'van': {
        // Urartu çivi yazılı taş
        rect(b, x + 2, bot - 18, 12, 18, '#8a8490')
        rect(b, x + 2, bot - 18, 12, 1, '#b0aab6')
        for (let r2 = 0; r2 < 4; r2++) for (let i = 0; i < 4; i++) rect(b, x + 4 + i * 2 + (r2 % 2), bot - 15 + r2 * 3, 1, 2, '#4e4a56')
        rect(b, x + 1, bot - 2, 14, 2, '#6e6874')
        break
      }
      case 'kayseri': {
        // Döner Kümbet: on iki köşeli taş gövde, kör kemerler, sivri külah
        rect(b, x + 2, bot - 18, 12, 18, '#8a8698')
        rect(b, x + 2, bot - 18, 2, 18, '#a8a4b6')
        rect(b, x + 12, bot - 18, 2, 18, '#6a6678')
        for (const dx of [5, 9]) {
          rect(b, x + dx, bot - 14, 2, 8, '#5a5668')
          rect(b, x + dx, bot - 15, 1, 1, '#5a5668')
        }
        rect(b, x + 1, bot - 19, 14, 1, '#b4b0c2')
        for (let i = 0; i < 8; i++) rect(b, x + 1 + i * 0.9, bot - 20 - i, 14 - i * 1.8, 1, i % 3 ? '#7a7688' : '#9a96a8')
        rect(b, x + 1, bot - 2, 14, 2, '#5a5668')
        break
      }
      case 'hatay': {
        // Asi'nin su dolabı: dönen tahta çark, kovalardan damlayan su
        rect(b, x - 2, bot - 3, 22, 3, '#3a8aa0')
        rect(b, x + 8, bot - 12, 2, 10, '#5a4030')
        rect(b, x + 4, bot - 3, 10, 1, '#5a4030')
        const rot = this.t * 0.8
        for (let a = 0; a < 56; a++) {
          const an = (a / 56) * Math.PI * 2
          rect(b, x + 9 + Math.round(Math.cos(an) * 9), bot - 12 + Math.round(Math.sin(an) * 9), 1, 1, '#6a4a32')
        }
        for (let k = 0; k < 3; k++) {
          const an = rot + (k * Math.PI) / 3
          for (let r2 = -8; r2 <= 8; r2++) rect(b, x + 9 + Math.round(Math.cos(an) * r2), bot - 12 + Math.round(Math.sin(an) * r2), 1, 1, '#8a6a4a')
        }
        for (let k = 0; k < 6; k++) {
          const an = rot + (k * Math.PI) / 3
          rect(b, x + 8 + Math.round(Math.cos(an) * 10), bot - 13 + Math.round(Math.sin(an) * 10), 2, 2, '#4a3424')
        }
        rect(b, x + 8, bot - 13, 2, 2, '#3a2a1a')
        rect(b, x + 19, bot - 9 + (Math.floor(this.t * 6) % 3), 1, 2, '#8ad0f0')
        break
      }
      case 'amasya': {
        // kral kaya mezarı: yalçın kayaya oyulmuş kemerli oyuk, açık renk söve, önünde iki basamak, tepesinde ot
        const tops = [5, 3, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 2, 3, 5, 8]
        for (let i = 0; i < 16; i++) rect(b, x + i, bot - 23 + tops[i], 1, 23 - tops[i], i < 3 ? '#a8a8a0' : i > 12 ? '#72727a' : '#8c8c88')
        rect(b, x + 3, bot - 22, 6, 1, '#b4b4aa')
        rect(b, x + 1, bot - 8, 2, 1, '#72727a')
        rect(b, x + 13, bot - 14, 2, 1, '#5e5e66')
        rect(b, x + 14, bot - 9, 1, 4, '#5e5e66')
        rect(b, x + 3, bot - 14, 11, 12, '#bcbcb0')
        disc(b, x + 8, bot - 14, 5, '#bcbcb0', true)
        rect(b, x + 4, bot - 14, 9, 12, '#3a3a40')
        disc(b, x + 8, bot - 14, 4, '#3a3a40', true)
        rect(b, x + 6, bot - 11, 5, 9, '#24242a')
        rect(b, x + 4, bot - 14, 1, 12, '#4c4c54')
        rect(b, x + 2, bot - 3, 13, 1, '#c8c4b4')
        rect(b, x + 1, bot - 2, 15, 2, '#b8b4a4')
        rect(b, x + 1, bot - 1, 15, 1, '#9a9688')
        for (const [dx, h] of [[4, 2], [5, 3], [10, 2], [11, 1]] as const) rect(b, x + dx, bot - 22 - h, 1, h, '#5a8a4a')
        rect(b, x + 6, bot - 26, 1, 1, '#e8c44a')
        break
      }
      case 'mugla': {
        // sualtı müzesinden bir amfora: sivri dipli, çift kulplu, midye tutmuş; demir sehpada, taş kaidede
        const rows = [6, 4, 4, 4, 6, 8, 10, 10, 10, 10, 8, 8, 6, 6, 4, 4, 2]
        for (let i = 0; i < rows.length; i++) {
          const w = rows[i]
          const y = bot - 22 + i
          rect(b, x + 8 - w / 2, y, w, 1, '#c8743a')
          rect(b, x + 8 - w / 2, y, w > 4 ? 2 : 1, 1, '#e89a5a')
          rect(b, x + 7 + w / 2, y, 1, 1, '#a0562a')
        }
        rect(b, x + 5, bot - 22, 6, 1, '#f0b078')
        rect(b, x + 4, bot - 15, 8, 1, '#8a4a22')
        rect(b, x + 5, bot - 12, 6, 1, '#f0d8b0')
        for (const k of [0, 1]) {
          const hx = k ? x + 12 : x + 3
          rect(b, hx, bot - 20, 1, 4, '#a0562a')
          rect(b, hx + (k ? -1 : 1), bot - 21, 1, 1, '#a0562a')
          rect(b, hx + (k ? -1 : 1), bot - 16, 1, 1, '#a0562a')
        }
        rect(b, x + 9, bot - 14, 1, 1, '#f4f0e4')
        rect(b, x + 10, bot - 10, 1, 1, '#f4f0e4')
        rect(b, x + 6, bot - 9, 1, 1, '#f4f0e4')
        rect(b, x + 3, bot - 7, 10, 1, '#4a4a54')
        rect(b, x + 3, bot - 7, 1, 5, '#4a4a54')
        rect(b, x + 12, bot - 7, 1, 5, '#4a4a54')
        rect(b, x + 1, bot - 2, 14, 2, '#d8cdb8')
        rect(b, x + 1, bot - 2, 14, 1, '#f0e8d6')
        break
      }
      case 'eskisehir': {
        // lületaşı pipo, taş kaidede
        rect(b, x + 1, bot - 4, 14, 4, '#8a7a6a')
        rect(b, x, bot - 5, 16, 1, '#b4a48a')
        rect(b, x + 3, bot - 15, 6, 10, '#f6f0e2')
        rect(b, x + 3, bot - 15, 1, 10, '#ffffff')
        rect(b, x + 8, bot - 15, 1, 10, '#cfc4ac')
        rect(b, x + 3, bot - 16, 6, 1, '#5a3a24')
        rect(b, x + 5, bot - 12, 2, 1, '#b8a888')
        rect(b, x + 4, bot - 9, 3, 1, '#b8a888')
        rect(b, x + 9, bot - 9, 4, 2, '#c8862a')
        rect(b, x + 13, bot - 10, 2, 2, '#7a4a20')
        if (Math.sin(this.t * 2) > 0) rect(b, x + 5, bot - 20, 1, 3, 'rgba(255,255,255,0.5)')
        break
      }
      case 'erzurum': {
        // cirit: yere saplı iki değnek ve bayrak
        rect(b, x + 3, bot - 24, 1, 24, '#6a4a2e')
        rect(b, x + 11, bot - 20, 1, 20, '#6a4a2e')
        rect(b, x + 4, bot - 24, 6, 4, '#d6403a')
        rect(b, x + 4, bot - 22, 4, 1, '#f4f9ff')
        rect(b, x + 12, bot - 20, 5, 3, '#2e6aa8')
        rect(b, x + 1, bot - 2, 14, 2, '#f4f9ff')
        break
      }
      case 'canakkale': {
        // Çimenlik Kalesi'nin eski topu: tekerlekli kundak, bronz namlu
        disc(b, x + 4, bot - 4, 4, '#5a3c26')
        disc(b, x + 4, bot - 4, 2, '#8a6240')
        rect(b, x + 1, bot - 9, 12, 3, '#6a4a32')
        rect(b, x + 3, bot - 13, 16, 4, '#8a7a4a')
        rect(b, x + 3, bot - 13, 16, 1, '#c8b46a')
        rect(b, x + 18, bot - 14, 2, 6, '#6a5a34')
        for (const dx of [20, 24]) disc(b, x + dx, bot - 2, 2, '#3a3440')
        break
      }
      case 'sinop': {
        // Diyojen'in feneri: taş kaide üstünde yanan fener
        rect(b, x + 3, bot - 6, 10, 6, '#6a6e78')
        rect(b, x + 2, bot - 7, 12, 1, '#8a8e98')
        rect(b, x + 5, bot - 16, 6, 9, '#3a3440')
        rect(b, x + 6, bot - 15, 4, 7, Math.sin(this.t * 5) > 0 ? '#ffd36a' : '#f2b84a')
        rect(b, x + 4, bot - 17, 8, 1, '#3a3440')
        rect(b, x + 7, bot - 20, 2, 3, '#3a3440')
        disc(b, x + 8, bot - 12, 8, 'rgba(255,220,140,0.14)')
        break
      }
      case 'diyarbakir': {
        // Dört Ayaklı Minare: dört sütun üstünde bazalt gövde
        for (const dx of [2, 5, 9, 12]) rect(b, x + dx, bot - 8, 2, 8, '#8e8a96')
        rect(b, x + 1, bot - 10, 14, 2, '#34303c')
        rect(b, x + 3, bot - 30, 10, 20, '#56525e')
        for (let k = 0; k < 4; k++) rect(b, x + 3, bot - 28 + k * 5, 10, 1, '#e8dcc0')
        rect(b, x + 2, bot - 32, 12, 2, '#34303c')
        rect(b, x + 5, bot - 38, 6, 6, '#56525e')
        rect(b, x + 7, bot - 42, 2, 4, '#34303c')
        break
      }
      case 'trabzon': {
        // tabure üstünde kemençe ve yayı
        rect(b, x + 2, bot - 6, 12, 2, '#5e4634')
        rect(b, x + 3, bot - 4, 2, 4, '#5e4634')
        rect(b, x + 11, bot - 4, 2, 4, '#5e4634')
        rect(b, x + 6, bot - 20, 4, 14, '#8a4a24')
        rect(b, x + 7, bot - 23, 2, 3, '#5a2e14')
        rect(b, x + 6, bot - 14, 4, 1, '#f0c890')
        rect(b, x + 7, bot - 19, 1, 9, '#e8dcc0')
        const sway = Math.round(Math.sin(this.t * 6) * 2)
        rect(b, x + 1 + sway, bot - 16, 14, 1, '#d8c8a0')
        break
      }
      case 'konya': {
        // dönen semazen: tennure açılır kapanır
        const k = Math.sin(this.t * 6)
        const skirt = 5 + Math.round(Math.abs(k) * 3)
        rect(b, x + 7, bot - 22, 3, 6, '#c8a070')
        rect(b, x + 7, bot - 16, 3, 3, '#f0d0b0')
        rect(b, x + 6, bot - 13, 5, 5, '#f4f0e8')
        rect(b, x + 8 - skirt, bot - 8, skirt * 2 + 1, 8, '#f4f0e8')
        rect(b, x + 8 - skirt, bot - 1, skirt * 2 + 1, 1, '#d8d0c4')
        rect(b, x + 2, bot - 14 - Math.round(k), 4, 1, '#f4f0e8')
        rect(b, x + 11, bot - 14 + Math.round(k), 4, 1, '#f4f0e8')
        break
      }
      case 'nevsehir': {
        // güvercinlik: kaya duvarına oyulmuş boyalı delikler
        rect(b, x, bot - 20, 16, 20, '#c89a7a')
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
          rect(b, x + 2 + i * 5, bot - 17 + j * 8, 3, 4, '#3a2420')
          rect(b, x + 1 + i * 5, bot - 18 + j * 8, 5, 1, j ? '#e8604a' : '#f4ead8')
        }
        rect(b, x + 6, bot - 22 + Math.round(Math.sin(this.t * 4)), 3, 2, '#c8ccd8')
        break
      }
      case 'gaziantep': {
        // bakır kazan ve cezve
        disc(b, x + 7, bot - 6, 6, '#c8682e')
        rect(b, x + 1, bot - 6, 13, 6, '#c8682e')
        rect(b, x + 1, bot - 12, 13, 1, '#e8904a')
        rect(b, x + 3, bot - 10, 3, 5, '#f0a868')
        rect(b, x + 14, bot - 7, 4, 1, '#8a4a20')
        break
      }
      case 'istanbul': {
        // çay masası: ince belli bardaklar
        rect(b, x + 1, bot - 9, 14, 2, '#8a5a3a')
        rect(b, x + 7, bot - 7, 2, 7, '#5a3c26')
        for (const cx of [x + 3, x + 10]) {
          rect(b, cx, bot - 14, 3, 5, 'rgba(230,240,255,0.6)')
          rect(b, cx, bot - 12, 3, 3, '#b8381e')
          rect(b, cx - 1, bot - 10, 5, 1, '#e8e2d8')
        }
        break
      }
      case 'kocaeli':
        for (let i = 0; i < 3; i++) {
          disc(b, x + 4 + i * 5, bot - 4, 4, '#f2ece0')
          disc(b, x + 4 + i * 5, bot - 4, 1, '#a8a090')
        }
        disc(b, x + 7, bot - 11, 4, '#e8e0d0')
        disc(b, x + 7, bot - 11, 1, '#a8a090')
        break
      case 'izmir':
        // Kordon bankı
        rect(b, x - 2, bot - 8, 20, 2, '#8a5a3a')
        rect(b, x - 2, bot - 12, 20, 2, '#8a5a3a')
        rect(b, x, bot - 6, 2, 6, '#3a3440')
        rect(b, x + 14, bot - 6, 2, 6, '#3a3440')
        break
      case 'ankara':
        // taş çeşme
        rect(b, x, bot - 18, 16, 18, '#a6887e')
        rect(b, x + 3, bot - 15, 10, 9, '#5c4844')
        disc(b, x + 8, bot - 15, 5, '#5c4844', true)
        rect(b, x + 7, bot - 9, 2, 3, '#9aa3b5')
        rect(b, x + 7, bot - 6 + (Math.floor(this.t * 6) % 2), 1, 3, '#8ad0f0')
        rect(b, x - 1, bot - 19, 18, 2, '#c2b0a6')
        break
      case 'adana':
        // pamuk balyası yığını
        for (const [dx, dy] of [[0, 0], [9, 0], [4, 7]] as const) {
          rect(b, x + dx, bot - 7 - dy, 9, 7, '#f4f2ec')
          rect(b, x + dx, bot - 5 - dy, 9, 1, '#c8b48a')
          rect(b, x + dx + 3, bot - 7 - dy, 1, 7, '#c8b48a')
        }
        break
      case 'mardin':
        // asılı kilim
        rect(b, x, bot - 26, 16, 1, '#5a3c26')
        rect(b, x + 1, bot - 25, 14, 20, '#a8302a')
        rect(b, x + 3, bot - 23, 10, 16, '#e0a23a')
        rect(b, x + 6, bot - 19, 4, 8, '#2a3a6a')
        for (let i = 1; i < 15; i += 2) rect(b, x + i, bot - 5, 1, 2, '#e8dcc0')
        break
      case 'malatya':
        for (let i = 0; i < 3; i++) {
          rect(b, x + i * 5, bot - 6, 4, 6, '#a86a38')
          disc(b, x + 2 + i * 5, bot - 7, 1, '#f39a2e')
        }
        break
      case 'corum':
        // Hitit stelinde güneş kursu
        rect(b, x + 3, bot - 22, 10, 22, '#8a7a5a')
        rect(b, x + 2, bot - 2, 12, 2, '#6e6250')
        disc(b, x + 8, bot - 15, 4, '#b8a058')
        disc(b, x + 8, bot - 15, 2, '#8a7a5a')
        for (let i = 0; i < 4; i++) rect(b, x + 5 + i * 2, bot - 8, 1, 4, '#6e6250')
        break
      case 'ordu':
        for (const dx of [0, 7]) {
          rect(b, x + dx, bot - 10, 7, 10, '#c8b48a')
          rect(b, x + dx + 1, bot - 11, 5, 1, '#a8682c')
          rect(b, x + dx + 2, bot - 12, 3, 1, '#7a4418')
        }
        break
      case 'sivas':
        // Divriği taş işlemesi pano
        rect(b, x, bot - 20, 16, 20, '#9a9fb0')
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) disc(b, x + 3 + i * 3.5, bot - 16 + j * 4, 1, '#555a6a')
        rect(b, x - 1, bot - 21, 18, 2, '#f4f8ff')
        break
      case 'ardahan':
        // kardan adam
        disc(b, x + 8, bot - 5, 5, '#f6faff')
        disc(b, x + 8, bot - 13, 4, '#f6faff')
        rect(b, x + 7, bot - 14, 1, 1, '#1d1a22')
        rect(b, x + 9, bot - 14, 1, 1, '#1d1a22')
        rect(b, x + 10, bot - 13, 3, 1, '#f28c28')
        rect(b, x + 4, bot - 10, 9, 2, '#d6403a')
        rect(b, x + 5, bot - 20, 7, 3, '#2a2420')
        break
      case 'bayburt':
        // tabure üstünde kopuz
        rect(b, x + 2, bot - 6, 12, 2, '#5e4634')
        rect(b, x + 3, bot - 4, 2, 4, '#5e4634')
        rect(b, x + 11, bot - 4, 2, 4, '#5e4634')
        disc(b, x + 6, bot - 10, 4, '#a8693a')
        rect(b, x + 9, bot - 18, 2, 8, '#7a4a24')
        break
    }
  }

  /** Haritanın altı (dikey ekranda görünür): taş sütunları HD zemin sürdürür; burada su derinleşir, çukur uçuruma döner */
  private drawUnderground(b: Ctx, w: World, cx: number, cy: number) {
    const lh = w.rows * T
    if (cy + this.viewH <= lh) return
    const s = CITY[this.city]
    const h = cy + this.viewH - lh
    const x0 = Math.max(0, Math.floor(cx / T))
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T))
    // çukur: arka plan görünür, aşağı indikçe karanlığa gömülür
    const pit = b.createLinearGradient(0, lh, 0, lh + Math.min(h, 96))
    pit.addColorStop(0, 'rgba(11,9,16,0)')
    pit.addColorStop(1, 'rgba(11,9,16,0.96)')
    for (let tx = x0; tx <= x1; tx++) {
      const t = w.tile(tx, w.rows - 1)
      if (t === WATER) rect(b, tx * T, lh, T, h, s.water[1])
      else if (t === SWIM) rect(b, tx * T, lh, T, h, SWIM_COLORS[1])
      else if (t === EMPTY || t === SPIKE_UP) {
        b.fillStyle = pit
        b.fillRect(tx * T, lh, T, h)
      }
    }
    // derinleştikçe kararan örtü (taşın üstüne de düşer)
    const g = b.createLinearGradient(0, lh, 0, lh + h)
    g.addColorStop(0, 'rgba(10,8,16,0)')
    g.addColorStop(1, 'rgba(10,8,16,0.6)')
    b.fillStyle = g
    b.fillRect(cx, lh, this.viewW, h)
  }

  /** İstanbul'un Yerebatan Sarnıcı: tepeye dayanan en az 6 sütunluk tavanın altı (dünya başına bir kez) */
  private cistern: { w: World | null; runs: [number, number, number][] } = { w: null, runs: [] }
  private cisternOf(w: World) {
    if (this.cistern.w === w) return this.cistern.runs
    const runs: [number, number, number][] = []
    let a = -1
    let top = 0
    for (let tx = 0; tx <= w.cols; tx++) {
      let r = -1
      if (tx < w.cols && w.isSolid(tx, 0)) {
        r = 1
        while (r < w.rows && w.isSolid(tx, r)) r++
        if (r >= w.rows - 4) r = -1
      }
      if (r >= 0 && a < 0) {
        a = tx
        top = r
      } else if ((r < 0 || r !== top) && a >= 0) {
        if (tx - a >= 6) runs.push([a, tx - 1, top])
        a = r >= 0 ? tx : -1
        top = r
      }
    }
    this.cistern = { w, runs }
    return runs
  }

  /** sarnıçta sokak süsü (fener, ağaç, tramvay, simge) çizilmez */
  private inCistern(w: World, tx: number) {
    return this.cisternOf(w).some(([a, z]) => tx >= a && tx <= z)
  }

  /**
   * Yerebatan Sarnıcı'nın içi (arka tampon, gök yerine): loş tuğla tonoz, ardı ardına sütun sıraları ve aralarında kemerler,
   * sütun diplerinde kızıl ışık (sarnıcın bilinen ışığı), suya dökülen yansıma şeridi; suya basan ilk iki sütunun dibinde
   * Medusa başları (biri ters, biri yan). Saate bağlı, yalnız görünen sütunlar.
   */
  private drawCistern(b: Ctx, w: World, cx: number) {
    const x0 = Math.floor(cx / T) - 1
    const x1 = Math.ceil((cx + this.viewW) / T) + 1
    const t = w.clock
    for (const [a, z, top] of this.cisternOf(w)) {
      if (z < x0 || a > x1) continue
      this.back.add(a * T - 24 - cx, 0, (z + 1 - a) * T + 48, this.viewH)
      const y0 = top * T
      const y1 = w.rows * T
      const left = a * T
      const right = (z + 1) * T
      // tonozun karanlığı: üstte koyu, aşağı doğru sıcak loş
      rect(b, left, y0, right - left, y1 - y0, '#2a1e26')
      rect(b, left, y0 + 3 * T, right - left, y1 - y0 - 3 * T, '#33242a')
      rect(b, left, y0, right - left, 3, '#140e14')
      // uzak sütun sırası: ince, soluk, sık
      for (let x = left + 6; x < right - 2; x += 18) {
        rect(b, x, y0 + 10, 3, y1 - y0, '#3e2c30')
        rect(b, x - 1, y0 + 8, 5, 2, '#46323a')
      }
      // yakın sütun sırası ve kemerler (her 3 karoda bir)
      const cols: number[] = []
      for (let tx = a + 1; tx <= z - 1; tx++) if (tx % 3 === 0) cols.push(tx * T + 8)
      for (let i = 0; i + 1 < cols.length; i++) {
        const mx = (cols[i] + cols[i + 1]) / 2
        // kemer: taş bant, altı oyuk
        rect(b, cols[i], y0 + 2, cols[i + 1] - cols[i], 14, '#5a4240')
        disc(b, mx, y0 + 18, 20, '#2e2128', true)
        rect(b, cols[i], y0 + 2, cols[i + 1] - cols[i], 1, '#7a5c52')
      }
      for (const x of cols) {
        if (x < cx - 24 || x > cx + this.viewW + 24) continue
        // dibi: suyun ya da taşın ilk satırı
        const tx = Math.floor(x / T)
        let ty = top
        while (ty < w.rows && w.tile(tx, ty) === EMPTY) ty++
        const foot = ty * T
        // gövde: sol yüz ılık, sağ yüz serin; başlık ve kaide
        rect(b, x - 4, y0 + 12, 8, foot - y0 - 12, '#6a4e46')
        rect(b, x - 4, y0 + 12, 2, foot - y0 - 12, '#8a6a5a')
        rect(b, x + 2, y0 + 12, 2, foot - y0 - 12, '#4a3438')
        rect(b, x - 6, y0 + 10, 12, 3, '#7a5c52')
        rect(b, x - 5, y0 + 13, 10, 1, '#4a3438')
        // kızıl taban ışığı: hafif nabız (saatten)
        const k = 0.75 + 0.25 * Math.sin(t * 1.3 + x * 0.05)
        disc(b, x, foot - 6, 14, `rgba(255,110,60,${(0.1 * k).toFixed(3)})`)
        disc(b, x, foot - 4, 8, `rgba(255,140,80,${(0.16 * k).toFixed(3)})`)
        rect(b, x - 3, foot - 10, 6, 8, `rgba(255,170,110,${(0.22 * k).toFixed(3)})`)
      }
      // Medusa başları: suya basan ilk iki yakın sütunun dibinde
      const wet = cols.filter((x) => {
        const tx = Math.floor(x / T)
        let ty = top
        while (ty < w.rows && w.tile(tx, ty) === EMPTY) ty++
        return w.tile(tx, ty) === SWIM
      })
      wet.slice(0, 2).forEach((x, i) => {
        if (x < cx - 30 || x > cx + this.viewW + 30) return
        const tx = Math.floor(x / T)
        let ty = top
        while (ty < w.rows && w.tile(tx, ty) === EMPTY) ty++
        this.drawMedusa(b, x, ty * T - 7, i === 0 ? Math.PI : Math.PI / 2)
      })
    }
  }

  /** Medusa başı (taş kabartma): yüz, kapalı gözler, yılan saçları; `rot` yönünde döndürülmüş (ters ya da yan) */
  private drawMedusa(b: Ctx, x: number, y: number, rot: number) {
    b.save()
    b.translate(x, y)
    b.rotate(rot)
    // yılan saçlar: başın çevresinde kıvrılan kısa halkalar
    for (let i = 0; i < 9; i++) {
      const ang = Math.PI + (i / 8) * Math.PI
      const sx = Math.cos(ang) * 9
      const sy = Math.sin(ang) * 9
      disc(b, sx, sy, 2, i % 2 ? '#6a6a56' : '#7a7a62')
      rect(b, sx + Math.cos(ang) * 2, sy + Math.sin(ang) * 2, 1, 1, '#4a4a3a')
    }
    // yüz: soluk mermer, alt yanı gölgede
    disc(b, 0, 0, 7, '#a89a86')
    disc(b, 1, 2, 5, '#968874')
    disc(b, -1, -1, 4, '#bcae98')
    // kaşlar, gözler (oyma), burun ve ağız
    rect(b, -5, -3, 3, 1, '#5a4c40')
    rect(b, 2, -3, 3, 1, '#5a4c40')
    rect(b, -4, -1, 2, 1, '#3a3028')
    rect(b, 2, -1, 2, 1, '#3a3028')
    rect(b, 0, 0, 1, 3, '#7a6c5c')
    rect(b, -2, 4, 4, 1, '#5a4c40')
    b.restore()
  }

  /** vakit göğü (arka tampon, düşük çözünürlük): gün batımında ufukta alçak güneş, gecede ay ve göz kırpan yıldızlar */
  private drawVakitSky(b: Ctx) {
    const W = this.baseW
    const H = this.baseH
    const d = this.duskV
    const n = this.nightV
    if (d > 0.01) {
      const g = b.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, `rgba(255,150,96,${(0.3 * d).toFixed(3)})`)
      g.addColorStop(0.55, `rgba(255,186,120,${(0.22 * d).toFixed(3)})`)
      g.addColorStop(1, `rgba(150,70,110,${(0.16 * d).toFixed(3)})`)
      b.fillStyle = g
      b.fillRect(0, 0, W, H)
      const sx = W * 0.78
      const sy = H * 0.42
      const halo = b.createRadialGradient(sx, sy, 2, sx, sy, H * 0.5)
      halo.addColorStop(0, `rgba(255,236,170,${(0.55 * d).toFixed(3)})`)
      halo.addColorStop(0.18, `rgba(255,170,90,${(0.28 * d).toFixed(3)})`)
      halo.addColorStop(1, 'rgba(255,140,80,0)')
      b.fillStyle = halo
      b.fillRect(0, 0, W, H)
      b.fillStyle = `rgba(255,244,214,${(0.85 * d).toFixed(3)})`
      b.beginPath()
      b.arc(sx, sy, Math.max(6, H * 0.05), 0, Math.PI * 2)
      b.fill()
    }
    if (n > 0.01) {
      b.fillStyle = `rgba(14,18,52,${(0.5 * n).toFixed(3)})`
      b.fillRect(0, 0, W, H)
      // yıldızlar: sabit yerlerde, yavaş göz kırpar (azaltılmış harekette durgun)
      const top = Math.round(H * 0.6)
      for (let i = 0; i < 70; i++) {
        const tw = this.still ? 0.8 : 0.55 + 0.45 * Math.sin(this.t * (0.6 + (i % 5) * 0.23) + i * 1.7)
        b.fillStyle = `rgba(255,252,236,${(0.9 * n * tw).toFixed(3)})`
        const big = i % 11 === 0 ? 2 : 1
        b.fillRect((i * 97 + 13) % W, (i * 53 + 7) % top, big, big)
      }
      const mx = W * 0.8
      const my = H * 0.16
      const r = Math.max(5, H * 0.045)
      const glow = b.createRadialGradient(mx, my, r * 0.6, mx, my, r * 5)
      glow.addColorStop(0, `rgba(230,236,255,${(0.34 * n).toFixed(3)})`)
      glow.addColorStop(1, 'rgba(230,236,255,0)')
      b.fillStyle = glow
      b.fillRect(mx - r * 5, my - r * 5, r * 10, r * 10)
      b.fillStyle = `rgba(246,244,226,${n.toFixed(3)})`
      b.beginPath()
      b.arc(mx, my, r, 0, Math.PI * 2)
      b.fill()
      // hilal: ayın bir yanı gece rengine gömülür
      b.fillStyle = `rgba(40,46,92,${(0.85 * n).toFixed(3)})`
      b.beginPath()
      b.arc(mx + r * 0.45, my - r * 0.2, r * 0.86, 0, Math.PI * 2)
      b.fill()
    }
  }

  /** vakit örtüsü (ana tuval): gece mavi-mor çarpma, gün batımında sıcak çarpma ve ufukta hafif parıltı */
  private drawVakitTint() {
    const c = this.ctx
    const W = this.W
    const H = this.H
    c.save()
    c.globalCompositeOperation = 'multiply'
    if (this.nightV > 0.01) {
      c.globalAlpha = this.nightV
      c.fillStyle = '#6a72b4'
      c.fillRect(0, 0, W, H)
    }
    if (this.duskV > 0.01) {
      c.globalAlpha = this.duskV
      c.fillStyle = '#ffd2b0'
      c.fillRect(0, 0, W, H)
      c.globalCompositeOperation = 'lighter'
      const g = c.createLinearGradient(0, H * 0.35, 0, H)
      g.addColorStop(0, 'rgba(255,150,80,0)')
      g.addColorStop(1, 'rgba(255,120,60,0.07)')
      c.globalAlpha = this.duskV
      c.fillStyle = g
      c.fillRect(0, 0, W, H)
    }
    c.restore()
  }

  /** Ortası açık kalır. Sıcak yansıma yalnız kaya yüzünde, ton geçişi diken uçlarına kadar. */
  private pitHaze?: CanvasGradient
  private drawPitsHD(cx: number, cy: number) {
    const c = this.ctx
    const w = this.world!
    const sc = this.scale
    const t = this.still ? 0 : this.t
    if (!this.pitHaze) {
      const haze = c.createLinearGradient(0, 0, 0, 1)
      haze.addColorStop(0, 'rgba(60,31,63,0)')
      haze.addColorStop(0.46, 'rgba(79,35,60,0.15)')
      haze.addColorStop(0.78, 'rgba(180,52,44,0.27)')
      haze.addColorStop(0.92, 'rgba(255,107,49,0.36)')
      haze.addColorStop(1, 'rgba(255,130,55,0)')
      this.pitHaze = haze
    }
    for (const p of this.terrain!.pitRuns) {
      const x = p.a * T
      const top = p.top * T
      if (x > cx + this.viewW || (p.b + 1) * T < cx || top > cy + this.viewH) continue
      const tips = p.h * T + (p.h < w.rows ? 9 : 0)
      const depth = tips - top
      if (tips <= cy || depth <= 0) continue
      const width = (p.b - p.a + 1) * T
      c.save()
      this.view(sc, 0, 0, sc, (x - cx) * sc, (top - cy) * sc)
      c.save()
      c.scale(width, depth)
      c.fillStyle = this.pitHaze
      // A side whose wall is missing or starts well below the haze, with no neighbouring pit, fades out in steps, so the haze never ends in a straight vertical line.
      const near = (col: number) => this.terrain!.pitRuns.some((q) => q !== p && q.a <= col && q.b >= col)
      const fade = Math.min(1 / 3, 26 / width)
      const open = (lip: number) => lip < 0 || lip > p.top + 1
      const fl = open(p.leftTop) && !near(p.a - 1) ? fade : 0
      const fr = open(p.rightTop) && !near(p.b + 1) ? fade : 0
      c.fillRect(fl, 0, 1 - fl - fr, 1)
      for (let i = 0; i < 8 && fl + fr > 0; i++) {
        c.globalAlpha = (i + 0.5) / 8
        if (fl) c.fillRect((fl * i) / 8, 0, fl / 8, 1)
        if (fr) c.fillRect(1 - (fr * (i + 1)) / 8, 0, fr / 8, 1)
      }
      c.restore()
      let exposed = false
      for (let edge = 0; edge < 2; edge++) {
        const lip = edge ? p.rightTop : p.leftTop
        // Kırılan ve faz değiştiren taşlar çalışma sırasında açılıp kapanabilir.
        if (lip < 0 || w.isSolid(edge ? p.b + 1 : p.a - 1, lip - 1)) continue
        exposed = true
        const h = Math.min(27, (tips - lip * T) * 0.8)
        c.save()
        c.translate(0, lip * T - top)
        if (edge) {
          c.translate(width, 0)
          c.scale(-1, 1)
        }
        c.fillStyle = 'rgba(255,101,60,0.32)'
        c.beginPath()
        c.moveTo(-1.5, 0.5)
        c.bezierCurveTo(5, 3, 4, h * 0.42, 0, h)
        c.lineTo(-1.5, 0.5)
        c.fill()
        c.fillStyle = cb.mode === 'yok' ? '#ff8156' : cbc('#e5484d')
        c.beginPath()
        c.moveTo(-1.6, 0.3)
        c.lineTo(1, 1.2)
        c.lineTo(0, h * 0.74)
        c.fill()
        c.fillStyle = '#ffdc9b'
        c.fillRect(-0.8, 1.2, 1, 3.5)
        c.restore()
      }
      if (!this.still && exposed) {
        // Sabit evreler. Derin çukurda dip kadraj dışındayken de birkaç kıvılcım görünür.
        const n = Math.min(14, Math.ceil(width / 13) + (depth > 54 ? 4 : 1))
        c.fillStyle = '#ffcc87'
        for (let i = 0; i < n; i++) {
          const phase = (t * (0.24 + (i % 3) * 0.043) + (i + p.a) * 0.618) % 1
          const sy = depth * (1 - phase * 0.98)
          if (top + sy < cy || top + sy > cy + this.viewH) continue
          const sx = 3 + ((i * 19.2 + p.a * 5.1) % (width - 6)) + Math.sin(t * 2 + i) * 1.7
          c.globalAlpha = Math.sin(phase * Math.PI) * 0.87
          c.beginPath()
          c.ellipse(sx, sy, 0.48, 1.35 - phase * 0.65, 0.32, 0, Math.PI * 2)
          c.fill()
        }
      }
      c.restore()
    }
  }

  /**
   * Derin su (yüzülen, açık turkuaz) ve öldüren su (şehrin koyu suyu), ekran çözünürlüğünde boyalı (4 Aralık 2026). Sütun sütun
   * su koşuları tek yolda toplanır, her katman tek dolgu: gövde, derinlikte koyulaşan üç yarı saydam bant (gradyan yok), yüzeyin
   * hemen altında gök yansıması, kayan güneş pırıltıları, derinde ışık ağı, dalga tepesinde açık sırt ve köpük, kıyıya vuran
   * köpük. Öldüren su düz yüzlü, koyu ve sivri köpük dişlidir (yüzülen suyun yuvarlak dalgasından ayrı okunur). Her şey saatten
   * ve sütundan; kare başına rastgele yok. Ön tampondan önce çizilir: nesneler, ada ve parçacıklar suyun üstünde kalır.
   */
  private drawWaterHD(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const s = CITY[this.city]
    const t = this.t
    const x0 = Math.max(0, Math.floor(cx / T) - 1)
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T) + 1)
    const yMax = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T) + 1)
    const X = (x: number) => (x - cx) * sc
    const Y = (y: number) => (y - cy) * sc
    // yüzülen suyun dalgası drawSwimHD'nin önündeki örtüyle aynı: ikisi üst üste oturur
    const wave = (x: number) => Math.sin(t * 3 + x * 0.35) * 1.1
    const P = () => ({ body: new Path2D(), d: [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()], sky: new Path2D(), crest: new Path2D(), foam: new Path2D(), tip: new Path2D(), glint: new Path2D(), deep: new Path2D(), any: false, surf: false })
    const swim = P()
    const kill = P()
    const thick = P()
    const pops = new Path2D()
    const gleam = new Path2D()
    const look = THICK[this.city]
    const thickA = look ? (w.level.parts?.[look.part - 1] ?? w.cols) : w.cols
    const thickB = look ? (w.level.parts?.[look.last ?? look.part] ?? w.cols) : w.cols
    const isWater = (tx: number, ty: number) => {
      const k = w.tile(tx, ty)
      return (k === WATER || k === SWIM) && !w.isTide(tx, ty) && w.raw(tx, ty) !== POOL && !w.poison.has(ty * w.cols + tx)
    }
    const floats = (tx: number, ty: number) => {
      if (ty < 0 || w.raw(tx, ty) !== CRUMBLE) return false
      let a = tx - 1
      let b = tx + 1
      while (w.raw(a, ty) === CRUMBLE) a--
      while (w.raw(b, ty) === CRUMBLE) b++
      return isWater(a, ty) && isWater(b, ty)
    }
    for (let tx = x0; tx <= x1; tx++) {
      let ty = 0
      while (ty <= yMax) {
        if (!isWater(tx, ty)) {
          ty++
          continue
        }
        const kind = w.tile(tx, ty)
        const start = ty
        while (ty < w.rows && w.tile(tx, ty) === kind && isWater(tx, ty)) ty++
        // taşın kıyısındaki su (kalın sütunda birkaç karo ötede) daha yüksekse burası taşın altındaki batık geçittir: yüzey değil, su taşa değer
        const open = kind === SWIM ? sunken(w, tx, start) : -1
        const sunk = open >= 0
        // suda yüzen çatlak taş: su taşın altında bir karo aşağıda bitmez, taşın dibine dek çıkar; taş düşünce yandaki yüzeyle birleşir
        const lid = floats(tx, start - 1)
        const surface = !sunk && !lid && (start === 0 || !isWater(tx, start - 1))
        const g = kind === SWIM ? swim : tx >= thickA && tx < thickB ? thick : kill
        g.any = true
        const top = lid ? start * T - (w.isSolid(tx, start - 1) ? 4 : T - 6) : start * T + (surface ? 6 : 0)
        const bot = ty * T
        if (Y(bot) < 0 || Y(top) > this.H) continue
        const xl = X(tx * T)
        const xr = X(tx * T + T) + 0.6
        const yb = Y(bot) + 0.6
        // gövde: yüzülen suyun üst kenarı dalga, öldüren suyunki düz
        if (surface && kind === SWIM) {
          g.body.moveTo(xl, Y(top + wave(tx * T)))
          for (let i = 2; i <= T; i += 2) g.body.lineTo(X(tx * T + i), Y(top + wave(tx * T + i)))
          g.body.lineTo(xr, Y(top + wave(tx * T + T)))
        } else {
          g.body.moveTo(xl, Y(top))
          g.body.lineTo(xr, Y(top))
        }
        g.body.lineTo(xr, yb)
        g.body.lineTo(xl, yb)
        g.body.closePath()
        // derinlik: yüzeyden aşağı beş ince koyu bant (üst üste biner, gradyansız yumuşak koyulaşır)
        const s0 = surface ? start * T : sunk ? open * T : start * T - 16
        const band = (pth: Path2D, d: number) => {
          const yy = Math.max(top, s0 + d)
          if (yy < bot) pth.rect(xl, Y(yy), xr - xl, yb - Y(yy))
        }
        DEPTH_BANDS.forEach((d, k) => band(g.d[k], d))
        if (surface) {
          g.surf = true
          // yüzeyin hemen altında gök yansıması: iki ince bant, üstteki parlak
          g.sky.rect(xl, Y(top + 1.6), xr - xl, 2.2 * sc)
          g.sky.rect(xl, Y(top + 4.6), xr - xl, 1.2 * sc)
          if (kind === SWIM) {
            // dalga sırtı: tepe noktalarında kısa köpük
            for (let i = 0; i < T; i += 2) {
              const a = wave(tx * T + i)
              if (a < -0.55) {
                g.foam.moveTo(X(tx * T + i), Y(top + a))
                g.foam.lineTo(X(tx * T + i + 2), Y(top + wave(tx * T + i + 2)))
              }
            }
            g.crest.moveTo(xl, Y(top + wave(tx * T)))
            for (let i = 2; i <= T; i += 2) g.crest.lineTo(X(tx * T + i), Y(top + wave(tx * T + i)))
          } else {
            // sivri köpük dişleri: sağa kayan, ucu öne kıvrılan kısa kırık dalgalar; biri uzun biri kısa (girilmez su tek bakışta
            // okunur, diken gibi düz üçgen değil). Dünya kafesine oturur: sütun sınırında kopmaz, kıyıda duvara taşmaz
            const off = (t * 5) % 12
            const openL = isWater(tx - 1, start)
            const openR = isWater(tx + 1, start)
            for (let m = Math.ceil((tx * T - off) / 6) * 6 + off; m < tx * T + T; m += 6) {
              const tall = Math.round((m - off) / 6) % 2 === 0
              const h = tall ? 4.4 : 2.8
              const l = openL ? m - 3.4 : Math.max(tx * T, m - 3.4)
              const r = openR ? m + 3 : Math.min(tx * T + T, m + 3)
              if (r - l < 2.5) continue
              const base = top + 1
              g.foam.moveTo(X(l), Y(base))
              g.foam.quadraticCurveTo(X(m - 0.6), Y(base - h * 0.55), X(m + 0.7), Y(base - h))
              g.foam.quadraticCurveTo(X(m + 0.3), Y(base - h * 0.4), X(r), Y(base))
              g.foam.closePath()
              // köpük yalnız sırtta ve kıvrılan uçta: gövde suyun kendi renginde kalır
              g.tip.moveTo(X(l + 0.4), Y(base - 0.3))
              g.tip.quadraticCurveTo(X(m - 0.5), Y(base - h * 0.55), X(m + 0.7), Y(base - h))
              g.tip.lineTo(X(m + 0.5), Y(base - h * 0.62))
            }
            g.crest.rect(xl, Y(top + 1), xr - xl, 0.9 * sc)
          }
          // koyu sıvıda ağır kabarcık: her üçüncü karoda yavaşça şişer, söner
          if (g === thick && tx % 3 === 0) {
            const ph = this.still ? 0.6 : (t * 0.22 + tx * 0.287) % 1
            const q = 3.6 * Math.sin(Math.min(1, ph * 1.15) * Math.PI * 0.62) * (ph > 0.9 ? (1 - ph) * 10 : 1)
            if (q > 0.6) {
              const bx = X(tx * T + 8)
              const by = Y(top + 1.6)
              pops.moveTo(bx - q * sc, by)
              pops.ellipse(bx, by, q * sc, q * 0.86 * sc, 0, Math.PI, Math.PI * 2)
              pops.closePath()
              gleam.moveTo(bx, by - q * 0.5 * sc)
              gleam.ellipse(bx - q * 0.34 * sc, by - q * 0.46 * sc, q * 0.24 * sc, q * 0.16 * sc, -0.5, 0, Math.PI * 2)
            }
          }
          // kayan pırıltılar: yansıma bandında, sütuna göre fazlı; yanıp söner
          for (let k = 0; k < 2; k++) {
            const on = Math.sin(t * (1.3 + k * 0.4) + tx * 2.17 + k * 1.9)
            if (on < 0.2) continue
            const gx = tx * T + ((t * (6 + k * 3) + tx * 37 + k * 7) % 14)
            const len = 1.5 + on * 3
            g.glint.rect(X(gx), Y(top + 2 + k * 2.6), len * sc, (kind === SWIM ? 0.9 : 0.7) * sc)
          }
          // kıyıya vuran köpük
          if (kind === SWIM) {
            const surfK = (Math.sin(t * 2.2 + tx) + 1) * 1.6
            for (const side of [-1, 1]) {
              const nb = w.tile(tx + side, start)
              if (nb === kind || nb === EMPTY || isWater(tx + side, start)) continue
              const fx = side < 0 ? tx * T : tx * T + T
              const rx = 2 + surfK
              g.foam.moveTo(X(fx), Y(top - 1))
              g.foam.ellipse(X(fx - side * rx * 0.4), Y(top + 0.4), rx * sc, 1.3 * sc, 0, 0, Math.PI * 2)
            }
          }
        }
        // derinde ışık ağı: yüzeyden süzülen kırık ışık çizgileri (seyrek, saatle kayar)
        for (let yy = start + (surface ? 1 : 0); yy < ty; yy++) {
          if (((tx * 7 + yy * 3 + Math.floor(t * 0.9)) % 4) !== 0) continue
          const lx = tx * T + ((t * 5 + tx * 11 + yy * 5) % 12)
          const ly = yy * T + 4 + ((tx + yy) % 3) * 3
          g.deep.moveTo(X(lx), Y(ly))
          g.deep.quadraticCurveTo(X(lx + 2), Y(ly - 1.4), X(lx + 4), Y(ly))
          g.deep.quadraticCurveTo(X(lx + 5.5), Y(ly + 1.2), X(lx + 7), Y(ly + 0.2))
        }
      }
    }
    if (!swim.any && !kill.any && !thick.any) return
    c.save()
    const paint = (g: ReturnType<typeof P>, pal: readonly [string, string, string] | readonly string[], killer: boolean) => {
      if (!g.any) return
      c.fillStyle = pal[0]
      c.fill(g.body)
      // öldüren su yüzülen sudan koyu ve bulanık
      if (killer) {
        c.fillStyle = 'rgba(10,8,28,0.32)'
        c.fill(g.body)
      }
      // dipte dalgalanan ışık ağı: iki kat ters yöne kayar, derine indikçe üstüne binen bantlar onu söndürür
      if (!this.light) fillCaustics(c, g.body, t, killer ? 0.1 : 0.34, X(0), Y(0), sc)
      // beş basamak, her biri ince: kenarı göze çarpmaz; en dipteki serin-koyu
      c.fillStyle = hexA(pal[1], 0.16)
      for (let k = 0; k < 4; k++) c.fill(g.d[k])
      c.fillStyle = killer ? 'rgba(10,8,30,0.12)' : 'rgba(12,30,60,0.12)'
      c.fill(g.d[4])
      c.strokeStyle = killer ? 'rgba(220,240,255,0.06)' : 'rgba(225,252,255,0.16)'
      c.lineWidth = sc * 0.8
      c.lineCap = 'round'
      c.stroke(g.deep)
      if (!g.surf) return
      c.fillStyle = hexA(s.sky[2], killer ? 0.16 : 0.3)
      c.fill(g.sky)
      c.fillStyle = killer ? 'rgba(255,244,220,0.42)' : 'rgba(255,250,232,0.78)'
      c.fill(g.glint)
      if (killer) {
        c.fillStyle = 'rgba(10,8,28,0.55)'
        c.fill(g.crest)
        c.fillStyle = pal[0]
        c.fill(g.foam)
        c.fillStyle = hexA(pal[2], 0.34)
        c.fill(g.foam)
        c.strokeStyle = 'rgba(248,252,255,0.96)'
        c.lineWidth = sc * 1.1
        c.lineJoin = 'round'
        c.stroke(g.tip)
      } else {
        c.strokeStyle = pal[2]
        c.lineWidth = sc * 1.3
        c.lineJoin = 'round'
        c.stroke(g.crest)
        c.strokeStyle = 'rgba(248,253,255,0.9)'
        c.lineWidth = sc * 0.9
        c.stroke(g.foam)
        c.fillStyle = 'rgba(244,252,255,0.7)'
        c.fill(g.foam)
      }
    }
    paint(swim, SWIM_COLORS, false)
    paint(kill, s.water, true)
    if (look && thick.any) {
      c.fillStyle = look.body
      c.fill(thick.body)
      c.fillStyle = look.deep
      for (const d of thick.d) c.fill(d)
      c.strokeStyle = look.vein
      c.lineWidth = sc * 1.3
      c.lineCap = 'round'
      c.stroke(thick.deep)
      c.fillStyle = look.sheen
      c.fill(thick.sky)
      c.fill(thick.crest)
      c.fillStyle = look.crust
      c.fill(thick.glint)
      c.fillStyle = look.tooth
      c.fill(thick.foam)
      c.fillStyle = look.bubble
      c.fill(pops)
      c.fillStyle = look.tooth
      c.fill(gleam)
    }
    // renk körü: öldüren su dikey çizgili (yüzülen suyla renkten bağımsız ayrılır)
    for (const g of [kill, thick]) {
      if (!g.any || cb.mode === 'yok') continue
      c.save()
      c.clip(g.body)
      c.fillStyle = 'rgba(255,236,190,0.3)'
      const left = Math.floor(cx / 4) * 4 + 1
      for (let x = left; x < cx + this.viewW + 4; x += 4) c.fillRect(X(x), 0, sc, this.H)
      c.restore()
    }
    c.restore()
  }

  /**
   * Zehirli su karosu: koyu, bulanık yeşil gövde; parlayan köpüklü yüzey; dipten yükselip yüzeyde patlayan kabarcıklar;
   * üstte soluk buhar. Çimenle karışmasın diye gövde koyu ve mor gölgeli, yüzey kıvrak. Her şey saate bağlı.
   */
  /**
   * Zeminin önündeki dünya, eski katman sırasıyla ve ekran çözünürlüğünde (22 Aralık 2026): mekanik karolar, su, ray ve binilen
   * platformlar, basınç plakaları, karakter izleri, parçacıklar. Çizimleri `mechDraw.ts`'te; hareketsiz parçalar önbellekten
   * basılır. Eskiden bunlar dünya pikseli çözünürlüğündeki ön tampondaydı ve kaba kare görünüyordu. Ön tamponda yalnız yumuşak
   * tam ekran örtüler kaldı (parıltı, kararma, evren tonu, temel kademenin ışığı); örtü yoksa tampon hiç basılmaz.
   */
  private drawFront(w: World, dt: number, cx: number, cy: number, hdX: number, hdY: number, offX: number, offY: number) {
    const c = this.ctx
    const sc = this.scale
    // Van gölünün canavarı sudan önce: su gövdesinin altını örter, hörgüçler sudan çıkar
    if (this.lakeRuns.length) this.drawLakeMonster(hdX, hdY)
    this.drawWaterHD(w, hdX, hdY)
    if (this.terrain?.pitRuns.length) this.drawPitsHD(hdX, hdY)
    this.drawFlagsHD(w, hdX, hdY)
    this.drawExitHD(w.exit, hdX, hdY)
    if (w.warp) this.drawExitHD(w.warp, hdX, hdY, true)

    const v: View = { x: hdX, y: hdY, w: this.viewW, h: this.viewH, sc, t: this.still ? 0 : this.t, still: this.still }
    c.save()
    // hdX * sc tam sayıdır: dünya koordinatı zeminle aynı ekran ızgarasına oturur
    this.view(sc, 0, 0, sc, -Math.round(hdX * sc), -Math.round(hdY * sc))
    this.drawUnderground(c, w, cx, cy)
    drawSignposts(c, v, w)
    w.npcs.forEach((n, i) => {
      // "konuşacak" işareti; konuşma açıkken baloncuk kendisi görünür, işaret çekilir
      const near = w.nearNpc === i
      if ((near && this.dialog?.kind === 'npc') || n.x + T < hdX || n.x > hdX + this.viewW) return
      drawTalkMark(c, v, n.x + 3, n.y + T - NPC_SIZE - 11 - (near ? 0 : Math.sin(v.t * 3 + i)), near)
    })
    drawSwitchTiles(c, v, w, SWITCH_SKIN[this.city])
    if (w.hasLift) drawUpdraft(c, v, w, this.tideT, this.city === 'bogota' || this.city === 'toronto')
    drawPoisonWater(c, v, w)
    if (w.hasFalls) drawWaterfall(c, v, w, this.tideT)
    if (w.hasFrost) drawFrostWater(c, v, w)
    if (w.hasTide) drawTidePools(c, v, w, this.tideT, !this.light)
    this.drawRides(c, v, w)
    drawPlates(c, v, w)
    c.restore()
    this.drawGhostRun(w)
    if (w.echoPlates.length) this.drawEchoSelf(w, hdX, hdY)
    this.updateDash(w.player, this.dashTrail, this.character.id, this.scarf?.color)
    if (w.partner) this.updateDash(w.partner, this.partnerTrail, this.partnerLook, this.partnerScarf?.color)
    this.drawPlayer(w, dt, hdX, hdY)
    this.drawPartner(w)
    c.save()
    this.view(sc, 0, 0, sc, -Math.round(hdX * sc), -Math.round(hdY * sc))
    this.drawParticles(c, dt)
    if (this.deathMarks.length) {
      c.beginPath()
      for (const m of this.deathMarks) {
        c.moveTo(m.x - 3, m.y - 3)
        c.lineTo(m.x + 3, m.y + 3)
        c.moveTo(m.x + 3, m.y - 3)
        c.lineTo(m.x - 3, m.y + 3)
      }
      c.lineCap = 'round'
      c.strokeStyle = 'rgba(40,12,20,0.5)'
      c.lineWidth = 2.6
      c.stroke()
      c.strokeStyle = cbc('#e5484d')
      c.lineWidth = 1.5
      c.stroke()
    }
    // fırtına / rüzgâr çizgileri önde
    if (this.city === 'bayburt' || w.level.wind) {
      const k = sc * this.wide
      this.view(k, 0, 0, k, 0, 0)
      this.drawWind(c, w)
    }
    c.restore()

    // tam ekran örtüler: dünya pikseli çözünürlüğündeki ön tampon yeter (yumuşak ışık), ekrana tek kez basılır
    const f = this.f
    let used = false
    let veils: HTMLCanvasElement | null = null
    const veil = (col: string) => {
      if (!used) f.clearRect(0, 0, this.viewW, this.viewH)
      used = true
      f.fillStyle = col
      f.fillRect(0, 0, this.viewW, this.viewH)
    }
    if (this.flash > 0) {
      // parıltı birden sönmez, kısa sürede solar (art arda dash'te göz kırpması gibi yanıp sönmesin)
      // 26 Kasım 2026: çok kısık (en çok %4): yanıp sönen tam ekran ışık göz yoruyordu
      veil(`rgba(255,255,255,${Math.min(0.04, this.flash * 0.4).toFixed(3)})`)
      this.flash -= dt
    }
    // far respawn / portal cut: the new spot fades in from dark (time based, never a hard pop)
    if (this.cutFade > 0) {
      veil(`rgba(8,6,12,${Math.min(0.85, this.cutFade * 0.85).toFixed(3)})`)
      this.cutFade = Math.max(0, this.cutFade - dt / CAM.cutFade)
    }
    // Gölge Evreni'nde dünya mor-laciverde çalar, geçişte yumuşakça
    if (w.hasRealm) {
      const k = Math.min(1, (this.t - this.realmAt) / 0.35)
      const a = (w.realm === 1 ? k : 1 - k) * 0.27
      if (a > 0.002) veil(`rgba(52,30,120,${a.toFixed(3)})`)
    }
    // atmosferin ışık örtüsü (ışık, ılık ton, vinyet, fener halesi) düşük çözünürlükte kurulur; temel kademede ön
    // tampona biner (ek tam ekran karışım yok), zengin kademede karakterlerin de üstüne tam çözünürlükte basılır
    if (this.atmo) {
      const me = w.player
      const z = this.wide
      this.atmo.light(this.baseW, this.baseH, this.t, Math.max(this.nightK, this.nightV), z > 1 ? this.lamps.map((q) => q / z) : this.lamps, (me.x + me.w / 2 - hdX) / z, (me.y - hdY) / z, this.tier === 2)
      if (this.tier < 2) {
        // örtü yoksa ön tampona uğramaz, harita doğrudan büyütülür (aynı pikseller, bir geçiş eksik)
        if (used) f.drawImage(this.atmo.map, 0, 0)
        else veils = this.atmo.map
      }
    }
    if (used) veils = this.fbuf
    if (!veils) return
    c.imageSmoothingEnabled = false
    c.drawImage(veils, 0, 0, this.baseW, this.baseH, -offX, -offY, this.viewW * sc, this.viewH * sc)
  }

  /**
   * Binilen platformlar: önce bütün raylar, sonra tahtalar (ray başka bir tahtanın üstüne binmez). Balon, sema tepsisi, yüzen
   * ada ve halka oyunu kendi çizimiyle; araç, dişli, bambu, fünikiler ve terazi kefesi kendi HD katmanında çizilir.
   */
  private drawRides(c: Ctx, v: View, w: World) {
    const seen = (pl: World['platforms'][number], up: number, down: number) =>
      pl.x + pl.w + 40 > v.x && pl.x - 40 < v.x + v.w && pl.y + down > v.y && pl.y - up < v.y + v.h
    // Gidip geldiği yol (13 Aralık 2026, kullanıcı: engeller belirgin olsun): tahtanın nereye döneceği binmeden görülür.
    // Teleferiğin kendi teli, servis arabasının mutfağı var
    if (this.city !== 'ordu' && !w.level.indoor)
      for (const pl of w.platforms) {
        if (pl.axis === 'x' ? pl.max + pl.w > v.x && pl.min < v.x + v.w && pl.y + 6 > v.y && pl.y < v.y + v.h : pl.axis === 'y' && seen(pl, pl.y - pl.min + 4, pl.max - pl.y + 8)) drawRail(c, pl)
      }
    for (const pl of w.platforms) {
      if (pl.axis === 'b') {
        if (!seen(pl, 49, 7)) continue
        c.save()
        c.translate(pl.x + pl.w / 2, pl.y)
        drawBalloon(c, pl.w, pl.dy < -0.05, v.t)
        c.restore()
      } else if (pl.axis === 'h') {
        // koçaride yere ağır vuruşun tozu
        if (pl.dance === 'kocari' && pl.max - pl.y < 1 && this.chance(0.3)) this.particles.push({ x: pl.x + Math.random() * pl.w, y: pl.max + 30, vx: (Math.random() - 0.5) * 30, vy: -20, life: 0.3, max: 0.3, color: 'rgba(200,190,170,0.7)', size: 1, grav: 60 })
        if (seen(pl, 4, 48)) drawDancers(c, v, pl)
      } else if (pl.axis === 'f') {
        if (seen(pl, 16, 16)) drawIsland(c, v, pl, w.clock, this.city === 'manila' ? 'hyacinth' : this.city === 'siemreap' ? 'garden' : undefined)
      } else if (pl.axis === 'o') drawTray(c, v, pl)
      else if ((pl.axis === 'x' || pl.axis === 'y') && seen(pl, 40, 44)) drawDeck(c, v, pl, this.city, CITY[this.city].plank, !!w.level.indoor, this.waterline(w, pl))
    }
  }

  /** İstanbul vapurunun oturduğu su hattı: güvertenin altındaki ilk su ya da taş satırı (yoksa kısa tekne) */
  private waterline(w: World, pl: { x: number; y: number; w: number }) {
    if (this.city !== 'istanbul' || pl.w < 5 * T) return 0
    const tx = Math.floor((pl.x + pl.w / 2) / T)
    let row = Math.floor((pl.y + 6) / T) + 1
    while (row < w.rows && w.tile(tx, row) === EMPTY) row++
    return Math.min(pl.y + 40, Math.max(pl.y + 18, row * T + 2))
  }

  /**
   * Bayraklar, ekran çözünürlüğünde boyalı (4 Aralık 2026; eskiden ön tamponda piksel piksel): yumuşak temas gölgeli taş kaide,
   * ışıklı sol yüzü olan direk, parlak altın topuz. Bez göndere 0,6 sn'de çekilir ve dalgalanır: dalga direkte sıfır, uca doğru
   * büyür; kıvrımın ışığa bakan yüzü açık, öbürü koyu (iki yarı saydam katman), ay ve yıldız kıvrımla birlikte oynar.
   * İnik bayrak yarıda, soluk ve sarkık. Ön tampondan önce çizilir (oklar, parçacıklar önünde kalır).
   */
  private drawFlagsHD(w: World, cx: number, cy: number) {
    if (!w.checkpoints.length) return
    const c = this.ctx
    const sc = this.scale
    const X = (x: number) => (x - cx) * sc
    const Y = (y: number) => (y - cy) * sc
    c.save()
    c.lineJoin = 'round'
    c.lineCap = 'round'
    const lowFlag = w.level.book ? COUNTRY_FLAG[w.level.country ?? ''] : undefined
    for (const cp of w.checkpoints) {
      if (cp.x < cx - 30 || cp.x > cx + this.viewW + 30) continue
      const x = cp.x
      const bot = cp.y + cp.h
      const top = bot - 37
      if (cp.active) {
        const glow = 0.1 + Math.sin(this.t * 2.4 + cp.index) * 0.04
        c.fillStyle = `rgba(255,190,110,${(glow * 0.7).toFixed(3)})`
        c.beginPath()
        c.ellipse(X(x + 4.5), Y(bot - 3), 13 * sc, 9 * sc, 0, 0, Math.PI * 2)
        c.ellipse(X(x + 4.5), Y(bot - 2), 8 * sc, 5 * sc, 0, 0, Math.PI * 2)
        c.fill()
      }
      // temas gölgesi ve kaide: üstü ışıklı, sağ yüzü serin
      c.fillStyle = 'rgba(20,12,30,0.28)'
      c.beginPath()
      c.ellipse(X(x + 4.5), Y(bot + 0.2), 6.5 * sc, 1.4 * sc, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#5a5068'
      c.beginPath()
      c.roundRect(X(x + 0.3), Y(bot - 3.4), 8.4 * sc, 3.4 * sc, 1.2 * sc)
      c.fill()
      c.fillStyle = 'rgba(30,20,50,0.35)'
      c.fillRect(X(x + 6.2), Y(bot - 2.6), 2.4 * sc, 2.6 * sc)
      c.fillStyle = '#9a8fa6'
      c.beginPath()
      c.roundRect(X(x + 0.8), Y(bot - 3.4), 7.2 * sc, 1.1 * sc, 0.5 * sc)
      c.fill()
      // direk: orta ton, solunda ince ışık, sağında serin gölge
      c.fillStyle = '#c4bdc6'
      c.fillRect(X(x + 3), Y(top), 2 * sc, 34 * sc)
      c.fillStyle = '#f4efe4'
      c.fillRect(X(x + 3), Y(top), 0.7 * sc, 34 * sc)
      c.fillStyle = '#857e90'
      c.fillRect(X(x + 4.4), Y(top), 0.6 * sc, 34 * sc)
      // topuz
      c.fillStyle = '#c8902a'
      c.beginPath()
      c.arc(X(x + 4), Y(top - 1), 1.9 * sc, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#f6cf5a'
      c.beginPath()
      c.arc(X(x + 3.8), Y(top - 1.2), 1.45 * sc, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#fff4c8'
      c.beginPath()
      c.arc(X(x + 3.4), Y(top - 1.7), 0.6 * sc, 0, Math.PI * 2)
      c.fill()
      if (!cp.active) {
        // yarıya inik, soluk bayrak: uzaktan da "bayrak" okunur (fenerle karışmaz); dokununca göndere çekilir
        const fy = top + 14
        const sag = (i: number) => (i / 9) * (i / 9) * 1.6
        c.beginPath()
        c.moveTo(X(x + 5), Y(fy))
        for (let i = 1; i <= 9; i++) c.lineTo(X(x + 5 + i), Y(fy + sag(i)))
        for (let i = 9; i >= 0; i--) c.lineTo(X(x + 5 + i), Y(fy + 6 + sag(i) * 0.6))
        c.closePath()
        c.fillStyle = '#9a3a40'
        c.fill()
        c.strokeStyle = '#6e2228'
        c.lineWidth = 0.6 * sc
        c.stroke()
        if (lowFlag) {
          // yurt dışında yarıya inik bayrak da ülkenin bayrağıdır: soluk, sarkmayı izleyen dörtgenler
          clothFlag(c, lowFlag, 9, 6, (i) => X(x + 5 + i), sc, (j, t) => Y(fy + sag(j) + t * (6 - sag(j) * 0.4)))
          c.fillStyle = 'rgba(60,52,72,0.38)'
          c.beginPath()
          c.moveTo(X(x + 5), Y(fy))
          for (let i = 1; i <= 9; i++) c.lineTo(X(x + 5 + i), Y(fy + sag(i)))
          for (let i = 9; i >= 0; i--) c.lineTo(X(x + 5 + i), Y(fy + 6 + sag(i) * 0.6))
          c.closePath()
          c.fill()
          continue
        }
        c.fillStyle = 'rgba(255,200,190,0.22)'
        c.fillRect(X(x + 5), Y(fy + 0.4), 9 * sc, 1 * sc)
        c.fillStyle = '#e2cfc8'
        c.beginPath()
        c.arc(X(x + 9), Y(fy + 3.2), 1.8 * sc, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#9a3a40'
        c.beginPath()
        c.arc(X(x + 9.5), Y(fy + 3.2), 1.45 * sc, 0, Math.PI * 2)
        c.fill()
        continue
      }
      // göndere çekiliş: 0,6 sn'de aşağıdan yukarı (yumuşak duruş)
      const since = this.raised.has(cp.index) ? this.t - this.raised.get(cp.index)! : 9
      const k = this.still ? 1 : Math.min(1, since / 0.6)
      const y0 = top + 1 + (1 - k) * (1 - k) * 20
      const FW = FLAG_W
      const FH = FLAG_H
      const ph = (i: number) => (this.still ? 0 : this.t * 6) - i * 0.55
      // dalga direkte sıfır, uca doğru büyür; uç hafifçe sarkar
      const off = (i: number) => Math.sin(ph(i)) * (i / FW) * 2 + (i / FW) * (i / FW) * 0.8
      const fx = x + 5
      c.beginPath()
      c.moveTo(X(fx), Y(y0))
      for (let i = 1; i <= FW; i++) c.lineTo(X(fx + i), Y(y0 + off(i)))
      for (let i = FW; i >= 0; i--) c.lineTo(X(fx + i), Y(y0 + FH + off(i) * 1.15))
      c.closePath()
      c.fillStyle = '#e30a17'
      c.fill()
      // Avrupa Defteri'nde bayrak o ülkenin bayrağıdır: kumaş sütun sütun, kıvrımı izleyen dörtgenlerle boyanır
      const flagOf = w.level.book ? COUNTRY_FLAG[w.level.country ?? ''] : undefined
      if (flagOf) clothFlag(c, flagOf, FW, FH, (i) => X(fx + i), sc, (j, t) => Y(y0 + off(j) + t * (FH + off(j) * 0.15)))
      // ay ve yıldız (TS 2994 oranları küçültülmüş): kıvrımla birlikte iner çıkar
      const mo = off(6)
      if (!flagOf) {
      c.fillStyle = '#ffffff'
      c.beginPath()
      c.arc(X(fx + 6), Y(y0 + 5.5 + mo), 3.6 * sc, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#e30a17'
      c.beginPath()
      c.arc(X(fx + 6.9), Y(y0 + 5.5 + off(6.9)), 2.9 * sc, 0, Math.PI * 2)
      c.fill()
      const so = off(10.6)
      c.fillStyle = '#ffffff'
      c.beginPath()
      for (let p = 0; p < 10; p++) {
        // bir ucu aya bakar
        const a = Math.PI + (p * Math.PI) / 5
        const r = p % 2 ? 0.75 : 1.85
        const px = X(fx + 10.6 + Math.cos(a) * r)
        const py = Y(y0 + 5.5 + so + Math.sin(a) * r)
        if (p === 0) c.moveTo(px, py)
        else c.lineTo(px, py)
      }
      c.closePath()
      c.fill()
      }
      // kıvrımın ışığı: eğim ışığa dönükse açık, sırtı dönükse koyu (sütun sütun dörtgen, iki katman)
      const lit = new Path2D()
      const shade = new Path2D()
      for (let i = 1; i < FW; i++) {
        const sl = Math.cos(ph(i + 0.5)) * (i / FW)
        if (Math.abs(sl) < 0.18) continue
        const q = sl > 0 ? lit : shade
        q.moveTo(X(fx + i), Y(y0 + off(i)))
        q.lineTo(X(fx + i + 1), Y(y0 + off(i + 1)))
        q.lineTo(X(fx + i + 1), Y(y0 + FH + off(i + 1) * 1.15))
        q.lineTo(X(fx + i), Y(y0 + FH + off(i) * 1.15))
        q.closePath()
      }
      c.fillStyle = 'rgba(255,170,140,0.26)'
      c.fill(lit)
      c.fillStyle = 'rgba(90,0,20,0.26)'
      c.fill(shade)
      // alt etek koyu, üst kenarda ince ışık, dış hat kendi koyusundan
      c.beginPath()
      for (let i = 0; i <= FW; i++) {
        if (i === 0) c.moveTo(X(fx + i), Y(y0 + FH - 0.6 + off(i) * 1.15))
        else c.lineTo(X(fx + i), Y(y0 + FH - 0.6 + off(i) * 1.15))
      }
      c.strokeStyle = 'rgba(120,0,14,0.55)'
      c.lineWidth = 1 * sc
      c.stroke()
      c.beginPath()
      for (let i = 0; i <= FW; i++) {
        if (i === 0) c.moveTo(X(fx + i), Y(y0 + 0.5 + off(i)))
        else c.lineTo(X(fx + i), Y(y0 + 0.5 + off(i)))
      }
      c.strokeStyle = 'rgba(255,200,180,0.5)'
      c.lineWidth = 0.7 * sc
      c.stroke()
      // pırıltı: topuzda kısa dört kollu yıldız
      const tw = Math.sin(this.t * 3.1 + cp.index * 1.7)
      if (k === 1 && tw > 0.9) {
        const r = (tw - 0.9) * 30 * sc
        c.fillStyle = 'rgba(255,250,230,0.9)'
        c.beginPath()
        c.moveTo(X(x + 4), Y(top - 1) - r)
        c.lineTo(X(x + 4) + r * 0.22, Y(top - 1))
        c.lineTo(X(x + 4), Y(top - 1) + r)
        c.lineTo(X(x + 4) - r * 0.22, Y(top - 1))
        c.closePath()
        c.moveTo(X(x + 4) - r, Y(top - 1))
        c.lineTo(X(x + 4), Y(top - 1) - r * 0.22)
        c.lineTo(X(x + 4) + r, Y(top - 1))
        c.lineTo(X(x + 4), Y(top - 1) + r * 0.22)
        c.closePath()
        c.fill()
      }
    }
    c.restore()
  }

  /**
   * Kapı: bölümün çıkışı; meydan kapısı (warp) aynı kemer, kilim rengi ışıkla. Ekran çözünürlüğünde boyalı (4 Aralık 2026;
   * eskiden ön tamponda piksel kutu): şehrin taşından kemer, kilit taşı ve kemer taşları, sol söve ılık sağ söve serin, içi
   * nabız gibi atan sıcak ışık, yere vuran ışık ve içinde yükselen zerreler (saatten). Meydan kapısının alnında kilim saçağı.
   */
  private drawExitHD(e: { x: number; y: number; h: number }, cx: number, cy: number, warp = false) {
    const s = CITY[this.city]
    const xc = e.x + T / 2
    if (xc < cx - 40 || xc > cx + this.viewW + 40) return
    const c = this.ctx
    const sc = this.scale
    const X = (x: number) => (x - cx) * sc
    const Y = (y: number) => (y - cy) * sc
    const bot = e.y + e.h
    const gateTime = warp && this.still ? 0 : this.t
    const pulse = 0.25 + Math.sin(gateTime * 3) * 0.1
    const hot = warp ? '#f0a08a' : '#ffe2a0'
    const core = warp ? '#bc4150' : '#fff4d0'
    const glowRgb = warp ? '255,170,140' : '255,220,140'
    // kemer biçimi: düz söveler, üstü basık yarım elips
    const arch = (hw: number, spring: number, rise: number, y1 = bot) => {
      c.beginPath()
      c.moveTo(X(xc - hw), Y(y1))
      c.lineTo(X(xc - hw), Y(bot - spring))
      c.ellipse(X(xc), Y(bot - spring), hw * sc, rise * sc, 0, Math.PI, 0)
      c.lineTo(X(xc + hw), Y(y1))
      c.closePath()
    }
    c.save()
    c.lineJoin = 'round'
    // hale üç halkada: kenarı sert daire gibi okunmaz
    c.fillStyle = `rgba(${glowRgb},${(pulse * 0.13).toFixed(3)})`
    for (const r of [26, 20, 14]) {
      c.beginPath()
      c.ellipse(X(xc), Y(bot - 18), r * sc, r * sc * 0.95, 0, 0, Math.PI * 2)
      c.fill()
    }
    // temas gölgesi
    c.fillStyle = 'rgba(20,12,30,0.3)'
    c.beginPath()
    c.ellipse(X(xc), Y(bot + 0.3), 17 * sc, 2 * sc, 0, 0, Math.PI * 2)
    c.fill()
    // taş kemer: dış koyu, iç şehrin taşı
    arch(14.5, 29, 10)
    c.fillStyle = s.tileDark
    c.fill()
    arch(13, 29, 8.8)
    c.fillStyle = s.tile
    c.fill()
    // kemer taşları: açıklığın çevresinde ışınsal derzler, tepede açık kilit taşı
    c.strokeStyle = hexA(s.tileDark, 0.75)
    c.lineWidth = 0.8 * sc
    c.beginPath()
    for (let i = 1; i < 8; i++) {
      const a = Math.PI + (i * Math.PI) / 8
      c.moveTo(X(xc + Math.cos(a) * 8.6), Y(bot - 26 + Math.sin(a) * 8.6))
      c.lineTo(X(xc + Math.cos(a) * 13), Y(bot - 29 + Math.sin(a) * 8.8))
    }
    for (let yy = bot - 22; yy > bot - 4; yy -= 6) {
      c.moveTo(X(xc - 13), Y(yy))
      c.lineTo(X(xc - 8.5), Y(yy))
      c.moveTo(X(xc + 8.5), Y(yy + 3))
      c.lineTo(X(xc + 13), Y(yy + 3))
    }
    c.stroke()
    c.fillStyle = s.tileLight
    c.beginPath()
    c.moveTo(X(xc - 2.2), Y(bot - 37.6))
    c.lineTo(X(xc + 2.2), Y(bot - 37.6))
    c.lineTo(X(xc + 1.5), Y(bot - 33.4))
    c.lineTo(X(xc - 1.5), Y(bot - 33.4))
    c.closePath()
    c.fill()
    // ışık sol üstten: sol söve ve kemer sırtı ılık, sağ söve serin
    c.fillStyle = hexA(s.tileLight, 0.55)
    c.fillRect(X(xc - 13), Y(bot - 29), 1.4 * sc, 29 * sc)
    c.strokeStyle = hexA(s.tileLight, 0.7)
    c.lineWidth = 1.1 * sc
    c.beginPath()
    c.ellipse(X(xc), Y(bot - 29), 13.4 * sc, 9.2 * sc, 0, Math.PI * 1.02, Math.PI * 1.55)
    c.stroke()
    c.fillStyle = 'rgba(40,30,80,0.22)'
    c.fillRect(X(xc + 10), Y(bot - 29), 3 * sc, 29 * sc)
    // açıklık: sıcak ışık, içte daha açık çekirdek
    arch(8, 24, 8)
    c.fillStyle = hot
    c.fill()
    arch(6, 22, 6)
    c.fillStyle = core
    c.fill()
    c.fillStyle = `rgba(255,255,250,${(0.25 + pulse * 0.6).toFixed(3)})`
    arch(3.2, 18, 3.4)
    c.fill()
    if (warp) drawSquareGate(c, X(xc), Y(bot - 15), sc, gateTime, this.tier === 2)
    // açıklığın üst kenarında ince gölge (taşın kalınlığı)
    c.strokeStyle = hexA(s.tileDark, 0.5)
    c.lineWidth = 1 * sc
    c.beginPath()
    c.ellipse(X(xc), Y(bot - 24), 8 * sc, 8 * sc, 0, Math.PI, 0)
    c.stroke()
    // içeride yükselen ışık zerreleri ve yere vuran ışık
    c.fillStyle = 'rgba(255,255,240,0.8)'
    c.beginPath()
    for (let i = 0; i < 4; i++) {
      const u = (gateTime * 0.35 + i / 4) % 1
      const px = xc + Math.sin(gateTime * 1.3 + i * 2.1) * 3.6
      const py = bot - 2 - u * 26
      const r = (1 - Math.abs(u - 0.5) * 2) * 0.8 * sc
      if (r <= 0.05) continue
      c.moveTo(X(px) + r, Y(py))
      c.arc(X(px), Y(py), r, 0, Math.PI * 2)
    }
    c.fill()
    c.fillStyle = `rgba(${glowRgb},${(0.3 + pulse * 0.5).toFixed(3)})`
    c.beginPath()
    c.ellipse(X(xc), Y(bot), 11 * sc, 1.8 * sc, 0, 0, Math.PI * 2)
    c.fill()
    if (warp) {
      // kemerin alnında kilim saçağı: buradan meydana çıkılır (kırmızı-altın baklava, altında püsküller)
      const kx = xc - 12
      const ky = bot - 42
      c.fillStyle = '#d83c36'
      c.beginPath()
      c.roundRect(X(kx), Y(ky), 24 * sc, 3.6 * sc, 0.8 * sc)
      c.fill()
      c.fillStyle = '#f2c14e'
      c.beginPath()
      for (let i = 0; i < 6; i++) {
        const mx = kx + 2 + i * 4
        c.moveTo(X(mx), Y(ky + 0.5))
        c.lineTo(X(mx + 1.3), Y(ky + 1.8))
        c.lineTo(X(mx), Y(ky + 3.1))
        c.lineTo(X(mx - 1.3), Y(ky + 1.8))
        c.closePath()
      }
      c.fill()
      c.strokeStyle = '#f2c14e'
      c.lineWidth = 0.7 * sc
      c.lineCap = 'round'
      c.beginPath()
      for (let i = 0; i < 7; i++) {
        const sw = Math.sin(gateTime * 2 + i) * 0.4
        c.moveTo(X(kx + 1 + i * 3.7), Y(ky + 3.6))
        c.lineTo(X(kx + 1 + i * 3.7 + sw), Y(ky + 5.2))
      }
      c.stroke()
      c.fillStyle = 'rgba(255,230,200,0.35)'
      c.fillRect(X(kx + 0.6), Y(ky + 0.3), 22.8 * sc, 0.8 * sc)
      c.restore()
      return
    }
    if (this.city === 'corum') {
      // Aslanlı Kapı aslanları: sövenin iki yanında oturan taş aslan
      for (const side of [-1, 1]) {
        const lx = xc + side * 16
        c.fillStyle = '#8a7a5a'
        c.beginPath()
        c.roundRect(X(lx - 2.2), Y(bot - 11), 4.4 * sc, 11 * sc, 1.2 * sc)
        c.fill()
        c.fillStyle = '#a8956e'
        c.beginPath()
        c.ellipse(X(lx + side * 0.8), Y(bot - 12.5), 2.8 * sc, 2.5 * sc, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#c8b68c'
        c.beginPath()
        c.ellipse(X(lx - side * 0.2), Y(bot - 13.4), 1.2 * sc, 0.9 * sc, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = 'rgba(40,30,20,0.3)'
        c.fillRect(X(side > 0 ? lx + 0.8 : lx - 2.2), Y(bot - 10), 1.4 * sc, 10 * sc)
      }
    }
    if (this.city === 'sivas') {
      // Çifte Minare'nin çini düğmeleri kemer boyunca
      c.fillStyle = s.tileLight
      c.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = Math.PI + ((i + 0.5) * Math.PI) / 6
        const px = X(xc + Math.cos(a) * 11)
        const py = Y(bot - 29 + Math.sin(a) * 7.4)
        c.moveTo(px + 0.9 * sc, py)
        c.arc(px, py, 0.9 * sc, 0, Math.PI * 2)
      }
      c.fill()
    }
    c.restore()
  }

  /** Yankı: yolcunun ECHO.delay sn önceki hâli (halka tampon: saat, x, ayak, vx, vy, yön, yerde, boy, ters) */
  private echoTrail: number[][] = []
  /** yankının duruşu: 1 düz, -1 baş aşağı; kapıda gövde ortasından yumuşak döner (bir anda dönünce başı zemine gömülüyordu) */
  private echoTurn = 1
  private echoTurnAt = 0
  /** bu bölümde yankının adı söylendi mi */
  private echoNamed: World | null = null

  /** Yankılı haritada yolcunun saydam yankısı onu gecikmeyle izler; plakaların ve kapıların 26 karo yakınında görünür. */
  private drawEchoSelf(w: World, cx: number, cy: number) {
    const p = w.player
    const q = this.echoTrail
    if (p.dead || (q.length && w.clock < q[q.length - 1][0])) q.length = 0
    if (p.dead) return
    if (!q.length || w.clock > q[q.length - 1][0]) q.push([w.clock, p.x + p.w / 2, p.y + p.h, p.vx, p.vy, p.facing, +p.grounded, +p.small, +p.inv])
    while (q.length > 1 && q[1][0] <= w.clock - ECHO.delay) q.shift()
    const [at, x, y, vx, vy, facing, grounded, small, inv] = q[0]
    const near = (tx: number) => Math.abs(tx - x) < 26 * T
    if (at > w.clock - ECHO.delay || (!w.echoPlates.some((e) => near(e.x)) && !w.echoGates.some((g) => near(g.cells[0].tx * T)))) return
    const cyc = (facing < 0 ? -x : x) / ((strideLength(1) * HERO_SIZE) / 100)
    const pose = !grounded ? airPoseInto(this.echoPose, vy, this.t) : Math.abs(vx) > 5 ? gaitInto(this.echoPose, cyc - Math.floor(cyc), Math.min(1.6, Math.abs(vx) / PHYS.run)) : idlePose(this.echoPose, undefined, 0, this.t, signatureOf(this.character.id))
    const k = small ? 0.55 : 1
    const dt = w.clock - this.echoTurnAt
    this.echoTurnAt = w.clock
    const want = inv ? -1 : 1
    this.echoTurn = dt < 0 || dt > 0.5 ? want : Math.max(-1, Math.min(1, this.echoTurn + (want * dt * 2) / 0.24))
    const turn = this.echoTurn
    const half = small ? 4.5 : 7
    const close = Math.hypot(x - p.x, y - p.y - p.h) < 12
    if (!close && this.echoNamed !== w) {
      this.echoNamed = w
      this.pop(x, y - 26, this.lang === 'en' ? 'Your Echo: It Repeats You' : 'Yankın: Seni Tekrarlar', '#f2dfae', false, undefined, 2.6)
    }
    // çizimin ayağı; halka gövdenin ortasında kalır (baş aşağıyken ayakların çevresinde kalıyordu)
    const foot = y - half + half * turn
    if (!close) drawEchoHalo(this.ctx, (x - cx) * this.scale, (foot - (small ? 7 : 13) * turn - cy) * this.scale, this.scale, this.still ? 0 : this.t)
    this.heroes.push({ look: this.character.id, pose, x, y: foot, flip: facing < 0, alpha: close ? 0.12 : 0.55, ghost: true, scarf: '#f2c23c', scarfS: '#b98a1e', moving: Math.abs(vx) > 5, sx: k, sy: k * turn })
  }

  /** En iyi koşunun soluk mavi hayaleti: zamanlayıcıyla aynı anda, aynı yerden geçer. */
  private drawGhostRun(w: World) {
    const g = this.ghostRun
    if (!g || !w.started) return
    const n = g.data.length / 3
    // uzun koşunun hayaleti seyreltilmiş olabilir (step: örnek başına kaç kayıt adımı)
    const f = (w.time * GHOST_HZ) / (g.step ?? 1)
    const i = Math.floor(f)
    if (i >= n - 1) return
    const k = f - i
    // kapıdan geçiş anı: iki örnek arası ışınlanma, çizme
    if (Math.abs(g.data[i * 3 + 3] - g.data[i * 3]) > 48 * (g.step ?? 1)) return
    const x = g.data[i * 3] + (g.data[i * 3 + 3] - g.data[i * 3]) * k
    const y = g.data[i * 3 + 1] + (g.data[i * 3 + 4] - g.data[i * 3 + 1]) * k
    // oyuncuyla üst üste binince silikleşir, göz yormasın
    const near = Math.hypot(x - w.player.x, y - w.player.y)
    const alpha = near < 10 ? Math.min(0.15, this.ghostAlpha) : this.ghostAlpha
    const code = g.data[i * 3 + 2]
    const pose = code & 7
    // hayalet hız yazmaz: ardışık örneklerden (iki yanın ortalaması, adımlar arasında ara değerlenir)
    const sdt = (g.step ?? 1) / GHOST_HZ
    const d = g.data
    const a0 = Math.max(0, i - 1)
    const b0 = Math.min(n - 1, i + 1)
    const a1 = i
    const b1 = Math.min(n - 1, i + 2)
    const w0 = b0 > a0 ? 1 / ((b0 - a0) * sdt) : 0
    const w1 = b1 > a1 ? 1 / ((b1 - a1) * sdt) : 0
    const vx0 = (d[b0 * 3] - d[a0 * 3]) * w0
    const vy0 = (d[b0 * 3 + 1] - d[a0 * 3 + 1]) * w0
    const vx = vx0 + ((d[b1 * 3] - d[a1 * 3]) * w1 - vx0) * k
    const vy = vy0 + ((d[b1 * 3 + 1] - d[a1 * 3 + 1]) * w1 - vy0) * k
    // oyuncuyla aynı pozlar (heroAnim): koşu adımı katedilen yoldan (ayak kaymaz), havada dikey hıza göre, dash eğik ve gergin
    let body: Pose = POSES.idle
    let rot = 0
    let sx = 1
    let sy = 1
    if (pose === 4 && Math.abs(vy) > Math.abs(vx) * 1.2) {
      body = vy < 0 ? POSES.rocket : POSES.stomp
      sx = 0.9
      sy = 1.14
    } else if (pose === 4) {
      body = POSES.dash
      rot = 0.3
      sx = 1.14
      sy = 0.9
    } else if (pose === 2 || pose === 3) {
      body = airPoseInto(this.ghostPose, vy, this.t)
      const up = Math.max(0, Math.min(1, -vy / PHYS.jumpV)) * 0.14
      sx = 1 - up * 0.75
      sy = 1 + up
    } else if (pose === 1) {
      // sola koşarken yol ters yönde birikir: evre yine ileri aksın
      const cyc = (code >= 8 ? -x : x) / ((strideLength(1) * HERO_SIZE) / 100)
      body = gaitInto(this.ghostPose, cyc - Math.floor(cyc), Math.min(1.6, Math.abs(vx) / PHYS.run))
    } else {
      // bekleme pozu: oyuncuyla aynı kod; kıpırdamadan geçen süre kayıttan geriye sayılır (en çok 12 sn)
      let still = 0
      for (let j = i; j > 0 && still < 12 * GHOST_HZ / (g.step ?? 1) && (g.data[j * 3 + 2] & 7) === 0; j--) still++
      body = idlePose(this.ghostPose, undefined, this.still ? 0 : (still * (g.step ?? 1)) / GHOST_HZ, this.t, signatureOf(g.hero))
    }
    this.heroes.push({ look: isCharacterId(g.hero) ? g.hero : 'uktun', pose: body, x: x + 6, y: y + 14, flip: code >= 8, alpha, ghost: true, scarf: GHOST_SCARF, scarfS: GHOST_SCARF_SHADE, moving: pose === 1 || pose === 4, sx, sy, rot, pivot: pose === 4 ? DASH_PIVOT : 0, flow: Math.min(1.3, Math.hypot(vx, vy * 0.6) / PHYS.run) })
  }

  /** İtilebilen sandıklar: tahta kasa, çapraz kuşak; oyundaki öbür vektör çizimlerle aynı mürekkep hat. */
  /** dost hayvanların bu karedeki yerleri (süs döngüsü doldurur, HD katman çizer) */
  private friends: { x: number; bot: number }[] = []

  /**
   * Halat (dikey, örgülü kenevir) ve teleferik halatı (yatay çelik tel): ekran çözünürlüğünde, mürekkep dış hatlı.
   * Halatın ucu saatle hafifçe salınır; tutunan oyuncunun altındaki kısım onunla birlikte durur.
   */
  private drawRopesHD(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const x0 = Math.max(0, Math.floor(cx / T) - 1)
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T) + 1)
    const y0 = Math.max(0, Math.floor(cy / T) - 1)
    const y1 = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T) + 1)
    const X = (x: number) => (x - cx) * sc
    const Y = (y: number) => (y - cy) * sc
    c.save()
    c.lineCap = 'round'
    for (let tx = x0; tx <= x1; tx++) {
      for (let ty = y0; ty <= y1; ty++) {
        // koşunun başı görüş alanının üstünde kalsa da halat çizilir: ilk görünen hücreden tepeye yürü
        // yangın merdiveni (LADDER) de inikken halat gibi tutunulur ama kendi çizimi var (drawLaddersHD)
        if (w.tile(tx, ty) !== ROPE || w.raw(tx, ty) === LADDER || (ty > y0 && w.tile(tx, ty - 1) === ROPE)) continue
        let start = ty
        while (start > 0 && w.tile(tx, start - 1) === ROPE) start--
        let end = ty
        while (w.tile(tx, end + 1) === ROPE) end++
        const top = start * T
        const bot = (end + 1) * T - 2
        const mx = tx * T + T / 2
        const sway = this.ropeSway(tx)
        const path = () => {
          c.beginPath()
          c.moveTo(X(mx), Y(top))
          c.quadraticCurveTo(X(mx + sway * 0.4), Y((top + bot) / 2), X(mx + sway), Y(bot))
        }
        const root = this.city === 'siemreap'
        path()
        c.strokeStyle = root ? '#5c5a50' : INK
        c.lineWidth = sc * (root ? 4 : 3.4)
        c.stroke()
        path()
        c.strokeStyle = root ? '#d4ccb4' : '#c49a5a'
        c.lineWidth = sc * (root ? 2.8 : 2)
        c.stroke()
        // örgü: çapraz kısa çizgiler
        c.strokeStyle = root ? '#8e8872' : '#8a6434'
        c.lineWidth = sc * 0.7
        // Ta Prohm's hanging root: knots at uneven steps and a hair rootlet beside each
        if (root)
          for (let y = top + 7, i = 0; y < bot - 4; y += 11 + (i % 3) * 3, i++) {
            const k = (y - top) / Math.max(1, bot - top)
            const ox = mx + sway * k * (0.8 + 0.2 * k)
            const s = i % 2 ? 1 : -1
            c.fillStyle = '#e8e0c8'
            c.beginPath()
            c.ellipse(X(ox), Y(y), sc * 2.1, sc * 1.4, 0, 0, Math.PI * 2)
            c.fill()
            c.beginPath()
            c.moveTo(X(ox + s * 1.6), Y(y))
            c.lineTo(X(ox + s * 3.6), Y(y + 3))
            c.lineTo(X(ox + s * 3.2), Y(y + 6))
            c.stroke()
          }
        else for (let y = top + 3; y < bot - 2; y += 4) {
          const k = (y - top) / Math.max(1, bot - top)
          const ox = mx + sway * k * (0.8 + 0.2 * k)
          c.beginPath()
          c.moveTo(X(ox - 0.9), Y(y))
          c.lineTo(X(ox + 0.9), Y(y + 1.6))
          c.stroke()
        }
        // tepede bağ, uçta düğüm
        c.fillStyle = root ? '#c4bca4' : '#8a6434'
        c.strokeStyle = root ? '#5c5a50' : INK
        c.lineWidth = sc * 0.8
        for (const [px, py, r] of [
          [mx, top + 1, 2.2],
          [mx + sway, bot, 1.9],
        ] as const) {
          c.beginPath()
          c.arc(X(px), Y(py), r * sc, 0, Math.PI * 2)
          c.fill()
          c.stroke()
        }
      }
      // teleferik: yataydaki halat koşuları soldan sağa bir kez çizilir
      for (let ty = y0; ty <= y1; ty++) {
        // başı ekranın solunda kalan tel de çizilir (eskiden kamera kayınca tel yok olup geri geliyordu)
        if (w.tile(tx, ty) !== CABLE || (tx > x0 && w.tile(tx - 1, ty) === CABLE)) continue
        let start = tx
        while (start > 0 && w.tile(start - 1, ty) === CABLE) start--
        let end = tx
        while (w.tile(end + 1, ty) === CABLE) end++
        const yy = ty * T + 8
        const a = start * T
        const b = (end + 1) * T
        const sag = Math.min(4, (b - a) / 40)
        const line = () => {
          c.beginPath()
          c.moveTo(X(a), Y(yy))
          c.quadraticCurveTo(X((a + b) / 2), Y(yy + sag * 2), X(b), Y(yy))
        }
        // kalın çelik tel: mürekkep hat, gövde, üstte ince parıltı (açık gökte de seçilsin)
        line()
        c.strokeStyle = INK
        c.lineWidth = sc * 2.8
        c.stroke()
        line()
        c.strokeStyle = '#7d8592'
        c.lineWidth = sc * 1.5
        c.stroke()
        c.save()
        c.translate(0, -sc * 0.4)
        line()
        c.strokeStyle = 'rgba(232,240,248,0.75)'
        c.lineWidth = sc * 0.5
        c.stroke()
        c.restore()
        // uçlarda makara
        c.fillStyle = '#5a5f6a'
        c.strokeStyle = INK
        c.lineWidth = sc * 0.8
        for (const px of [a + 2, b - 2]) {
          c.beginPath()
          c.arc(X(px), Y(yy), 2.4 * sc, 0, Math.PI * 2)
          c.fill()
          c.stroke()
        }
      }
    }
    c.restore()
  }

  /** Hayalet Zemin: zeminin üstüne sis; oyuncunun çevresi (~6 karo) açık, kenara doğru yumuşakça kapanır */
  private drawFog(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const p = w.player
    const x = (p.x + p.w / 2 - cx) * sc
    const y = (p.y + p.h / 2 - cy) * sc
    const r = 100 * sc
    const sky = CITY[this.city].sky[1]
    const g = c.createRadialGradient(x, y, r * 0.45, x, y, r)
    g.addColorStop(0, hexA(sky, 0))
    g.addColorStop(1, hexA(sky, 0.96))
    c.fillStyle = g
    c.fillRect(0, 0, this.viewW * sc, this.viewH * sc)
  }

  /**
   * Karanlık Yol: ekran karanlık, karakterin çevresinde yumuşak kenarlı bir ışık (yarıçap ~5 karo; nefes alır gibi hafifçe
   * büyüyüp küçülür, saate bağlı). Tek bir radyal dolgu: kare başına ek katman yok.
   */
  private drawDarkness(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const p = w.player
    const x = (p.x + p.w / 2 - cx) * sc
    const y = (p.y + p.h / 2 - cy) * sc
    const r = (78 + Math.sin(this.t * 1.7) * 3) * sc
    const g = c.createRadialGradient(x, y, r * 0.35, x, y, r)
    g.addColorStop(0, 'rgba(6,5,16,0)')
    g.addColorStop(0.7, 'rgba(6,5,16,0.75)')
    g.addColorStop(1, 'rgba(6,5,16,0.97)')
    c.fillStyle = g
    c.fillRect(0, 0, this.viewW * sc, this.viewH * sc)
  }

  private tideBedsOf(w: World) {
    if (this.tideBeds?.w !== w) this.tideBeds = { w, beds: w.tidePools.map((_, id) => paintTideBed(w, id)) }
    return this.tideBeds.beds
  }

  /** Gelgit havuzlarının dibi (arka tampon, zeminin arkası): önbellekteki ıslak kum, görünen havuzlar için tek drawImage. */
  private drawTideBeds(b: Ctx, w: World, cx: number) {
    for (const bed of this.tideBedsOf(w)) if (bed.x1 >= cx && bed.x <= cx + this.viewW) {
      b.drawImage(bed.cv, bed.x, bed.y, bed.w, bed.h)
      this.back.add(bed.x - cx, 0, bed.w, this.viewH)
    }
  }

  /**
   * Gelgit suyunun yarı saydam önü (ekran çözünürlüğünde): yüzen yolcu suyun içinde görünür, yüz akıcı iner çıkar.
   * Sütun başına tek dikdörtgen (havuz karo karo değil, bitişik karolar birlikte) ve bütün yüz çizgileri tek yol: büyük
   * havuzda yüzlerce yarı saydam boyama kare kaçırtıyordu.
   */
  private drawTideHD(w: World, cx: number, cy: number, x0: number, x1: number, y0: number, y1: number) {
    const c = this.ctx
    const sc = this.scale
    const fill = tideFill(this.tideT)
    c.fillStyle = 'rgba(70,180,200,0.34)'
    const wave = new Path2D()
    let waves = false
    for (let tx = x0; tx <= x1; tx++) {
      let ty = y0
      while (ty <= y1) {
        if (!w.isTide(tx, ty)) {
          ty++
          continue
        }
        const start = ty
        while (ty <= y1 && w.isTide(tx, ty)) ty++
        const surf = w.tideSurface(w.tideOf[start * w.cols + tx], fill)
        const top = Math.max(start * T, surf)
        const bottom = ty * T
        if (top >= bottom) continue
        c.fillRect((tx * T - cx) * sc, (top - cy) * sc, T * sc + 0.5, (bottom - top) * sc + 0.5)
        if (surf >= start * T - 0.5 && surf < bottom) {
          for (let i = 0; i <= 16; i += 2) {
            const yy = top + Math.sin(this.t * 3 + (tx * T + i) * 0.35) * 1.1
            if (i === 0) wave.moveTo((tx * T + i - cx) * sc, (yy - cy) * sc)
            else wave.lineTo((tx * T + i - cx) * sc, (yy - cy) * sc)
          }
          waves = true
        }
      }
    }
    if (waves) {
      c.strokeStyle = 'rgba(235,252,255,0.7)'
      c.lineWidth = sc * 0.9
      c.stroke(wave)
    }
  }

  /** Yüzülen suyun yüzü ve içi karakterin önünde yarı saydam: yüzen yolcu suyun içinde görünür. */
  private drawSwimHD(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const x0 = Math.max(0, Math.floor(cx / T) - 1)
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T) + 1)
    const y0 = Math.max(0, Math.floor(cy / T) - 1)
    const y1 = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T) + 1)
    let any = false
    for (let tx = x0; tx <= x1 && !any; tx++) for (let ty = y0; ty <= y1; ty++) if (w.tile(tx, ty) === SWIM) {
      any = true
      break
    }
    if (!any) return
    // yüzeydeki yüzen adanın karesine su örtüsü çizilmez: ada suyun üstünde görünsün (gömülünce örtü yine çizilir)
    let isl: Set<number> | null = null
    if (w.hasFloat)
      for (const pl of w.platforms)
        if (pl.axis === 'f' && !pl.under) for (let k = Math.floor(pl.x / T); k < Math.ceil((pl.x + pl.w) / T); k++) (isl ??= new Set()).add(Math.floor(pl.min / T) * w.cols + k)
    c.save()
    for (let tx = x0; tx <= x1; tx++) {
      for (let ty = y0; ty <= y1; ty++) {
        if (w.tile(tx, ty) !== SWIM || w.isTide(tx, ty) || w.raw(tx, ty) === POOL) continue
        if (isl?.has(ty * w.cols + tx)) continue
        // taşın altındaki batık geçitte yüzey yok (bkz. su karosu çizimi)
        const sunk = sunken(w, tx, ty) >= 0
        const surface = !sunk && w.tile(tx, ty - 1) !== SWIM
        const top = ty * T + (surface ? 6 : 0)
        c.fillStyle = 'rgba(70,180,200,0.34)'
        c.fillRect((tx * T - cx) * sc, (top - cy) * sc, T * sc + 0.5, (ty * T + T - top) * sc + 0.5)
        if (surface) {
          c.strokeStyle = 'rgba(235,252,255,0.7)'
          c.lineWidth = sc * 0.9
          c.beginPath()
          for (let i = 0; i <= 16; i += 2) {
            const yy = top + Math.sin(this.t * 3 + (tx * T + i) * 0.35) * 1.1
            if (i === 0) c.moveTo((tx * T + i - cx) * sc, (yy - cy) * sc)
            else c.lineTo((tx * T + i - cx) * sc, (yy - cy) * sc)
          }
          c.stroke()
        }
      }
    }
    if (w.hasTide) this.drawTideHD(w, cx, cy, x0, x1, y0, y1)
    // berrak su: dipten yükselen ışık huzmeleri ve kendi kendine çıkan kabarcıklar (saate bağlı, sütuna göre sabit).
    // Huzmeler üç parlaklık kademesinde, kabarcıklar tek yolda toplanır: karo başına ayrı boyama büyük suda kare kaçırtıyordu
    const beams = [new Path2D(), new Path2D(), new Path2D()]
    const used = [false, false, false]
    const bubbles = new Path2D()
    let anyBubble = false
    for (let tx = x0; tx <= x1; tx++) {
      for (let ty = y0; ty <= y1; ty++) {
        if (w.tile(tx, ty) !== SWIM) continue
        const lx = (tx * T - cx) * sc
        const ly = (ty * T - cy) * sc
        const band = Math.sin(this.t * 0.8 + tx * 0.9 + ty * 0.35)
        if (band > 0.55) {
          const k = Math.min(2, Math.floor((band - 0.55) / 0.15))
          const pth = beams[k]
          used[k] = true
          pth.moveTo(lx + 3 * sc, ly)
          pth.lineTo(lx + 9 * sc, ly)
          pth.lineTo(lx + 6 * sc, ly + T * sc)
          pth.lineTo(lx, ly + T * sc)
          pth.closePath()
        }
        if ((tx * 13 + ty * 7) % 6 === 0) {
          const ph = (this.t * 0.35 + ((tx * 31 + ty * 17) % 10) / 10) % 1
          const bx = tx * T + 4 + ((tx * 5) % 8) + Math.sin(this.t * 2 + tx) * 1.5
          const by = ty * T + T - ph * T
          if (w.tile(Math.floor(bx / T), Math.floor(by / T)) === SWIM) {
            const px = (bx - cx) * sc
            const py = (by - cy) * sc
            bubbles.moveTo(px + sc * 0.9, py)
            bubbles.arc(px, py, sc * 0.9, 0, Math.PI * 2)
            anyBubble = true
          }
        }
      }
    }
    beams.forEach((pth, k) => {
      if (!used[k]) return
      c.fillStyle = `rgba(220,252,255,${(0.012 + k * 0.024).toFixed(3)})`
      c.fill(pth)
    })
    if (anyBubble) {
      c.strokeStyle = 'rgba(235,252,255,0.55)'
      c.lineWidth = sc * 0.6
      c.stroke(bubbles)
    }
    // yüzenlerin ayak izi: ilerlerken arkada çırpınma kabarcıkları
    for (const q of [w.player, w.partner]) {
      if (!q || q.dead || !q.swim || Math.abs(q.vx) < 22) continue
      c.fillStyle = 'rgba(240,253,255,0.7)'
      for (let i = 0; i < 4; i++) {
        const age = (this.t * 2.2 + i / 4) % 1
        const bx = q.x + q.w / 2 - Math.sign(q.vx) * (8 + age * 14)
        const by = q.y + q.h * 0.6 - age * 4 + Math.sin(this.t * 9 + i) * 1.5
        if (w.tile(Math.floor(bx / T), Math.floor(by / T)) !== SWIM) continue
        c.beginPath()
        c.arc((bx - cx) * sc, (by - cy) * sc, sc * (1.1 - age * 0.6), 0, Math.PI * 2)
        c.fill()
      }
    }
    // yüzen oyuncunun kabarcıkları (saatle yükselir, rastgele değil)
    const p = w.player
    if (p.swim && !p.dead) {
      c.strokeStyle = 'rgba(235,252,255,0.8)'
      c.lineWidth = sc * 0.7
      for (let i = 0; i < 3; i++) {
        const ph = (this.t * 0.9 + i / 3) % 1
        const bx = p.x + p.w / 2 + Math.sin(this.t * 4 + i * 2) * 2 + (i - 1) * 2
        const by = p.y - ph * 14
        if (w.tile(Math.floor(bx / T), Math.floor(by / T)) !== SWIM) continue
        c.beginPath()
        c.arc((bx - cx) * sc, (by - cy) * sc, (0.8 + i * 0.3) * sc, 0, Math.PI * 2)
        c.stroke()
      }
    }
    c.restore()
  }

  /** Tokmağın başı ve uçan engeller temas kutusuna oturur. Ara değerlenmiş konumu tam dünya pikseline yuvarlama. */
  private drawHazardsHD(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const right = cx + this.viewW
    const bottom = cy + this.viewH
    const danger = cbc('#ff4a3a')
    c.save()
    this.view(sc, 0, 0, sc, -cx * sc, -cy * sc)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    for (const h of w.hammers) {
      if (h.x + T + 6 < cx || h.x - 6 > right || h.bottom + T < cy) continue
      const st = hammerState(h, w.clock)
      const warn = st.phase === 1
      const live = st.phase >= 2 // Geri kalkarken de başa dokunulmaz.
      const x = h.x + 1 + (warn && !this.still ? Math.sin(this.t * 52) * 0.5 : 0)
      const y = st.y + 2
      const d = T - 2
      const mid = x + d / 2
      let ceiling = h.top - T
      while (ceiling > 0 && !w.isSolid(Math.floor(h.x / T), Math.floor(ceiling / T))) ceiling -= T
      const stem = ceiling + T
      if (stem < bottom) {
        c.fillStyle = '#412633'
        c.fillRect(mid - 1.65, stem, 3.3, y - stem + 1)
        c.fillStyle = '#b66c3e'
        c.fillRect(mid - 0.85, stem, 1.45, y - stem)
        c.fillStyle = '#542e31'
        c.fillRect(mid - 3.3, stem, 6.6, 1.65)
      }
      const phase = (w.clock + h.offset) % HAMMER_CYCLE
      if (warn || st.phase === 2) {
        // Kızan zeminin genişliği, tokmağın vurduğu aralıktır. Sarsıntı kapalıyken de okunur.
        const k = Math.min(1, (phase - HAMMER.rest) / HAMMER.warn)
        const floor = h.bottom + T
        c.fillStyle = '#422235'
        c.beginPath()
        c.ellipse(h.x + T / 2, floor - 0.55, d * 0.5, 1.15, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = danger
        c.fillRect(h.x + 1, floor - 1.6, d, 1.35)
        c.fillStyle = '#ffedbd'
        c.fillRect(h.x + 1, floor - 1.55, k * d / 2, 0.8)
        c.fillRect(h.x + T - 1 - k * d / 2, floor - 1.55, k * d / 2, 0.8)
      }
      if (y > bottom || y + d < cy) continue
      // Dövülmüş bakır, kararmış sağ yüz, sol üstte aşınmış bir ışık kenarı.
      c.beginPath()
      c.roundRect(x + 0.5, y + 0.5, d - 1, d - 1, 1.8)
      c.fillStyle = '#9c452d'
      c.fill()
      c.strokeStyle = '#391e2a'
      c.lineWidth = 1
      c.stroke()
      c.fillStyle = '#dc7c3e'
      c.fillRect(x + 1, y + 1.5, d - 3.5, d - 4.8)
      c.fillStyle = '#ffc77e'
      c.fillRect(x + 1.6, y + 1.2, d - 3.8, 0.82)
      c.fillRect(x + 2, y + 2.4, 1.6, 5.7)
      c.fillStyle = '#ffebaf'
      c.fillRect(x + 2, y + 2.4, 1.6, 1.1)
      c.fillStyle = '#572734'
      c.fillRect(x + 0.6, y + d - 4.2, d - 1.2, 3.2)
      c.fillStyle = warn || live ? danger : '#a25734'
      c.fillRect(x + 1, y + d - 3.55, d - 2, 1.85)
      c.fillStyle = '#ffe8b1'
      c.fillRect(x + 1.3, y + d - 3.5, 2.25, 0.75)
      if (warn || live) {
        c.strokeStyle = '#501f29'
        c.lineWidth = 2.25
        c.beginPath()
        c.moveTo(mid, y + 3.9)
        c.lineTo(mid, y + 6.1)
        c.moveTo(mid, y + 8.5)
        c.lineTo(mid, y + 8.55)
        c.stroke()
        c.lineWidth = 1.35
        c.strokeStyle = '#fff1cc'
        c.stroke()
      }
      // İlk temasta kısa kıvılcım. Hangi karede çizildiğine ya da parçacık havuzuna bağlı değil.
      if (st.phase === 3 && !this.still) {
        const k = (phase - HAMMER.rest - HAMMER.warn - HAMMER.fall) / 0.24
        if (k < 1) {
          c.fillStyle = '#ffda83'
          for (let i = 0; i < 4; i++) {
            const dx = d / 2 + k * (i < 2 ? 6 : 3)
            const dy = k * (i < 2 ? 12 : 19) * (1 - k)
            c.fillRect(mid + (i % 2 ? dx : -dx) - 0.5, y + d - dy - 1, 1.3 - k, 1.4 - k)
          }
        }
      }
    }
    for (const tr of w.turrets) {
      if (tr.timer >= 0.5) continue
      const x = tr.tx * T
      const y = tr.ty * T
      if (x + T < cx || x > right || y + T < cy || y > bottom) continue
      const k = 1 - tr.timer / 0.5
      const width = 2 + 7 * k
      // Dolan yarık, beklerken de görünen sabit çentiğin yönünü izler.
      c.fillStyle = danger
      c.fillRect(x + (tr.dir > 0 ? 3.5 : 12.5 - width), y + 7, width, 2)
      c.fillStyle = '#fff4c0'
      c.fillRect(x + (tr.dir > 0 ? 2.5 + width : 12.5 - width), y + 7, 1, 2)
    }
    for (const pr of w.projectiles) {
      if (!pr.towel && pr.w > 6) continue // Boss atışlarını drawBossShots çizer.
      if (pr.x + pr.w + 6 < cx || pr.x - 6 > right || pr.y + pr.h < cy || pr.y > bottom) continue
      c.save()
      c.translate(pr.x + pr.w / 2, pr.y + pr.h / 2)
      if (pr.vx < 0) c.scale(-1, 1)
      if (pr.life !== undefined) c.globalAlpha = Math.min(1, pr.life / ARROW_TRAP.fade) // yolunun sonunda söner
      c.strokeStyle = '#251627'
      c.lineWidth = 0.8
      if (pr.towel) {
        // 10×6'lık kat açılıp kapanır. Dönen şerit ışığı taşır, çarpışma alanı dönmez.
        const roll = this.still ? 0 : Math.sin(this.t * 13 + pr.x * 0.05)
        const x = -pr.w / 2 + 0.4
        const y = -pr.h / 2 + 0.4
        c.fillStyle = '#fff3da'
        c.beginPath()
        c.roundRect(x, y, -2 * x, -2 * y, 1.3)
        c.fill()
        c.stroke()
        c.beginPath()
        for (let i = -1; i <= 1; i++) {
          c.moveTo(i * 3 - roll, y + 0.6)
          c.quadraticCurveTo(i * 3 + roll, 0, i * 3, -y - 0.7)
        }
        c.strokeStyle = danger
        c.lineWidth = 1.05
        c.stroke()
        c.fillStyle = 'rgba(76,23,46,0.32)'
        c.fillRect(x + 0.7, -y - 1.15, pr.w - 2.2, 0.9)
      } else {
        // Kırmızı uç ve tüyler 6×4 kutunun içinde. Arkasında sönen kırmızı iz ve düşmanlardaki kırmızı hale: küçük ekranda da seçilir
        // (27 Aralık 2026: Montreal'i dikey telefonda oynayan, oku görmeden öldü).
        const tail = c.createLinearGradient(-20, 0, 0, 0)
        tail.addColorStop(0, 'rgba(229,72,77,0)')
        tail.addColorStop(1, danger)
        c.fillStyle = tail
        c.beginPath()
        c.moveTo(-20, 0)
        c.lineTo(-1, -1.5)
        c.lineTo(-1, 1.5)
        c.fill()
        c.strokeStyle = danger
        c.lineWidth = 2.6
        c.lineJoin = 'round'
        c.beginPath()
        c.moveTo(-2.6, -1.3)
        c.lineTo(-0.25, -1.6)
        c.lineTo(2.6, 0)
        c.lineTo(-0.25, 1.6)
        c.lineTo(-2.6, 1.3)
        c.closePath()
        c.stroke()
        c.strokeStyle = '#251627'
        c.lineWidth = 0.8
        c.fillStyle = '#fff1b7'
        c.beginPath()
        c.moveTo(-2.6, -1.3)
        c.lineTo(-1.15, -0.62)
        c.lineTo(-0.25, -0.62)
        c.lineTo(-0.25, -1.6)
        c.lineTo(2.6, 0)
        c.lineTo(-0.25, 1.6)
        c.lineTo(-0.25, 0.62)
        c.lineTo(-1.15, 0.62)
        c.lineTo(-2.6, 1.3)
        c.closePath()
        c.fill()
        c.stroke()
        c.fillStyle = danger
        c.beginPath()
        c.moveTo(-0.1, -1.25)
        c.lineTo(2.2, 0)
        c.lineTo(-0.1, 1.25)
        c.fill()
      }
      c.restore()
    }
    c.restore()
  }

  /** Yalnız düşüş doğrultusu tabla ile kesişip basış tamponu yetiştiğinde tabla ışık alır. */
  private springCue(w: World, p: Player, sp: World['springs'][number]): number {
    if (p.dead || p.grounded || p.hang || p.lift || p.swim || p.fly > 0 || p.gliding || p.dashTime > 0 || p.vy <= 0) return 0
    // Duvar, kanat ve kenar payı basışı yaydan önce tüketir.
    if (p.wallDir || p.coyote > 0 || p.wing || (w.level.wingAlways && p.airJump)) return 0
    const gap = sp.y - p.y - p.h
    if (gap < 0 || gap > T * 2.5 || p.x >= sp.x + sp.w || p.x + p.w <= sp.x) return 0
    const buffer = w.level.noMercy ? NO_MERCY.buffer : PHYS.buffer
    const g = PHYS.gravity * (w.level.lowGravity ? MOON.gravity : 1) * (w.level.heavy ? HEAVY.gravity : 1) * (p.falls ? FALLS.gravity : 1)
    const maxV = PHYS.fallMax * (w.level.lowGravity ? MOON.fall : 1) * (p.falls ? FALLS.fallMax : 1)
    const accelerating = Math.max(0, (maxV - p.vy) / g)
    const dist = (p.vy + maxV) * accelerating * 0.5
    const eta = gap > dist ? accelerating + (gap - dist) / maxV : (Math.sqrt(p.vy * p.vy + 2 * g * gap) - p.vy) / g
    if (eta >= buffer) return 0
    const x = p.x + p.vx * eta
    if (x >= sp.x + sp.w || x + p.w <= sp.x || this.groundBelow(p, true) < gap) return 0
    return p.buffer > eta ? 1 : 0.85 - 0.5 * eta / buffer
  }

  /** Toplananlar, yaylar, dost hayvanlar ve düşmanlar: ekran çözünürlüğünde, vektör (enemyDraw.ts). */
  private drawThingsHD(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const t = this.still ? 0 : this.t
    const X = (x: number) => (x - cx) * sc
    const Y = (y: number) => (y - cy) * sc
    const seen = (x: number, y: number) => x > cx - 28 && x < cx + this.viewW + 28 && y > cy - 28 && y < cy + this.viewH + 28
    const accent = CITY[this.city].accent
    if (w.hammers.length || w.turrets.length || w.projectiles.length) this.drawHazardsHD(w, cx, cy)
    for (const sp of w.springs) if (seen(sp.x, sp.y)) {
      const k = this.still ? 0 : smooth01(sp.squash / 0.2)
      const cue = Math.max(this.springCue(w, w.player, sp), w.partner ? this.springCue(w, w.partner, sp) : 0)
      drawThing(c, 'spring', X(sp.x + 7), Y(sp.y + 4), sc, t, { squash: k, charge: cue, accent, crate: this.city === 'malatya', fountain: this.city === 'manila' ? 'marble' : this.city === 'dubai' })
    }
    const keepsake = this.keepsake?.ready ? this.keepsake.image : undefined
    for (const p of w.pickups) if (!p.taken && seen(p.x, p.y)) {
      const bob = this.still ? 0 : Math.sin(t * 3 + p.index) * 1.5
      drawKeepsake(c, this.city, X(p.x + 5), Y(p.y + 5 + bob), sc, t, keepsake)
    }
    for (const f of this.friends) if (seen(f.x, f.bot)) drawFriend(c, CITY[this.city].animal, X(f.x), Y(f.bot), sc, t, this.petTimer > 0)
    this.friends.length = 0
    const ready = !w.player.canDash
    for (const k of w.crystals)
      if (seen(k.x, k.y)) drawThing(c, 'crystal', X(k.x + 5), Y(k.y + 5 + Math.sin(t * 3 + k.x) * 1.5), sc, t, { active: k.active, ready, charge: 1 - k.timer / CRYSTAL_RECHARGE })
    for (const n of w.nitros) if (seen(n.x, n.y)) drawThing(c, 'nitro', X(n.x + 5), Y(n.y + 8), sc, t, { active: n.active, charge: 1 - n.timer / NITRO.recharge })
    for (const f of w.feathers) if (seen(f.x, f.y)) drawThing(c, 'feather', X(f.x + 5), Y(f.y + 6), sc, t, { active: f.active, charge: 1 - f.timer / FLIGHT.recharge })
    const wingReady = (!w.player.dead && !w.player.hang && !w.player.wing) || !!(w.partner && !w.partner.dead && !w.partner.hang && !w.partner.wing)
    for (const r of w.wings)
      if (seen(r.x, r.y)) drawThing(c, 'wing', X(r.x + 6), Y(r.y + 6), sc, t, { active: r.active, ready: wingReady, charge: 1 - r.timer / WING.recharge, parol: this.city === 'manila' })
    if (w.hasBelt) this.drawBeltsHD(w, cx, cy)
    if (w.hasWaltz) this.drawWaltzHD(w, cx, cy)
    if (w.hasRealm) this.drawRealmStonesHD(w, cx, cy)
    if (w.hasBridge) this.drawBridgesHD(w, cx, cy)
    if (w.chestBox && seen(w.chestBox.x, w.chestBox.y)) {
      const open = w.chestOpen ? (this.still || this.chestAt < 0 ? 1 : Math.min(1, (t - this.chestAt) / 0.35)) : 0
      drawThing(c, 'chest', X(w.chestBox.x + 7), Y(w.chestBox.y + 6), sc, t, { open, lacquer: this.city === 'manila' })
    }
    if (w.keyBox && !w.hasKey && !w.keySpent && seen(w.keyBox.x, w.keyBox.y)) drawThing(c, 'key', X(w.keyBox.x + 5), Y(w.keyBox.y + 5 + Math.sin(t * 3) * 2), sc, t)
    if (w.stampBox && !w.stampTaken && seen(w.stampBox.x, w.stampBox.y)) drawThing(c, 'stamp', X(w.stampBox.x + 6), Y(w.stampBox.y + 6 + Math.sin(t * 2) * 1.5), sc, t, { accent })
    if (w.charmBox && !w.charmTaken && seen(w.charmBox.x, w.charmBox.y)) drawThing(c, 'charm', X(w.charmBox.x + 5), Y(w.charmBox.y + 5), sc, t)
    // Kanat, kuyruk ve işaret payı dahil. Ekran dışındaki canlıya iki çizim geçişi ayırma.
    const visible = (e: World['enemies'][number]) =>
      e.alive && e.x + e.w > cx - 16 && e.x < cx + this.viewW + 16 && e.y + e.h > cy - 6 && e.y < cy + this.viewH + 24
    for (const e of w.enemies) {
      if (!visible(e)) continue
      // Teyzenin dönüşü saldırı sayacına değil, kendi saatine bağlı.
      const left = e.kind === 'aunt' && e.state === 'windup' ? auntFacing(w.clock, e.phase0 ?? 0).left : e.timer
      // yüzü teyzenin görüş yönüdür, köpekbalığı uzundur: ikisi anında döner
      const dir = e.dir > 0 ? 1 : -1
      const f = this.still || e.kind === 'aunt' || e.kind === 'shark' ? null : facingOf(e, dir, this.t, TURN_SEC.enemy)
      drawEnemy(c, enemySpecies(e.kind, this.city), e, X(e.x + e.w / 2), Y(e.y + e.h), sc, f?.dir ?? dir, t, this.still, left, f?.yaw)
    }
    // havuz teyzesi: dönmeden önce "Hı?", görünce "Aaaa!" (konuşma balonu başının üstünde)
    for (const e of w.enemies)
      if (e.kind === 'aunt' && e.state !== 'idle' && visible(e)) {
        // söz teyzeye ve döneme göre seçilir (bir bağırış boyunca aynı kalır); Memo'ya telefon sözü daha sık
        const lines = e.state === 'charge' ? AUNT_SHOUT : AUNT_HM
        let k = (Math.floor(e.ox / T) * 7 + Math.floor(w.clock / AUNT.turn)) % lines.length
        if (e.state === 'charge' && this.character.id === 'memo' && k % 3 === 0) k = 2
        this.auntBubble(X(e.x + e.w / 2), Y(e.y) - sc * 6, lines[k][this.lang === 'en' ? 1 : 0], e.state === 'charge')
      }
  }

  /** evren taşları: kendi evreninde katı taş, öbüründe hayalet; geçişte 0,35 sn'de yumuşakça döner (görünür alanla sınırlı) */
  private drawRealmStonesHD(w: World, cx: number, cy: number) {
    const k = Math.min(1, (this.t - this.realmAt) / 0.35)
    const x0 = Math.max(0, Math.floor(cx / T) - 1)
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T) + 1)
    const y0 = Math.max(0, Math.floor(cy / T) - 1)
    const y1 = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T) + 1)
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        const r = w.raw(tx, ty)
        if (r !== REALM_SUN && r !== REALM_SHADE) continue
        const own: 0 | 1 = r === REALM_SUN ? 0 : 1
        const on = own === w.realm
        ;(this.city === 'tokyo' ? drawRealmStoneTokyo : drawRealmStone)(this.ctx, (tx * T - cx) * this.scale, (ty * T - cy) * this.scale, this.scale, this.t, own, on ? k : 1 - k)
      }
  }

  /** evren kapıları: karakterlerin önünde dönen iki renkli oval */
  private drawRealmGatesHD(w: World, cx: number, cy: number) {
    const flash = Math.max(0, 1 - (this.t - this.realmAt) / 0.4)
    for (const q of w.realmGates) {
      if (q.x < cx - 2 * T || q.x > cx + this.viewW + T || q.y < cy - 2 * T || q.y > cy + this.viewH + T) continue
      ;(this.city === 'tokyo' ? drawRealmGateTokyo : drawRealmGate)(this.ctx, (q.x + T / 2 - cx) * this.scale, (q.y + T / 2 - cy) * this.scale, this.scale, this.t, w.realm, flash)
    }
  }

  /** yürüyen bantlar: taşın üst yüzünde kayan şerit (görünür alanla sınırlı, saatten) */
  private drawBeltsHD(w: World, cx: number, cy: number) {
    for (const [idx, dir] of w.belts) {
      const x = (idx % w.cols) * T
      const y = Math.floor(idx / w.cols) * T
      if (this.city === 'havana') {
        const run = beltCarRun(w, idx, dir)
        if (run) {
          if (run.first !== idx || x + run.n * T < cx - T || x > cx + this.viewW + T || y < cy - 2 * T || y > cy + this.viewH + T) continue
          drawBeltCar(this.ctx, (x - cx) * this.scale, (y - cy) * this.scale, this.scale, this.t, dir, run.n, BELT.speed, Math.floor(idx % w.cols / 3), run.wet)
          continue
        }
      }
      if (x < cx - T || x > cx + this.viewW || y < cy - T || y > cy + this.viewH) continue
      // üstü kapalı bant (taşın içinde kalan) çizilmez
      if (w.isSolid(idx % w.cols, Math.floor(idx / w.cols) - 1)) continue
      const left = w.belts.get(idx - 1) !== dir
      const right = w.belts.get(idx + 1) !== dir
      // Mardin'de bant Kasımiye'nin akan su kanalı (selsebil) olarak çizilir; kural aynı
      drawBelt(this.ctx, (x - cx) * this.scale, (y - cy) * this.scale, this.scale, this.t, dir, left, right, BELT.speed, BELT_SKIN[this.city])
    }
  }

  /** vals pistleri: taşın üstünde balıksırtı parke, yönü ve vuruşu ara değerli saatten (tideT; görünür alanla sınırlı) */
  private drawWaltzHD(w: World, cx: number, cy: number) {
    const ph = waltzPhase(this.tideT)
    for (const idx of w.waltz) {
      const tx = idx % w.cols
      const ty = Math.floor(idx / w.cols)
      const x = tx * T
      const y = ty * T
      if (x < cx - T || x > cx + this.viewW || y < cy - T || y > cy + this.viewH) continue
      if (w.isSolid(tx, ty - 1)) continue
      const opt = { dir: ph.dir, beat: ph.beat, u: ph.u, warn: ph.warn, tx, left: !w.waltz.has(idx - 1), right: !w.waltz.has(idx + 1), speed: BELT.speed }
      drawWaltz(this.ctx, (x - cx) * this.scale, (y - cy) * this.scale, this.scale, this.t, opt)
    }
  }

  /**
   * Saat dişlileri (sim GEAR): kadran, dönen dişli, kollar ve tepsiler ekran çözünürlüğünde (enemyDraw drawGear). Dönüş ara
   * değerli saatten (tideT): tepsiler fizikteki yerleriyle aynı formülden çizilir, titremez.
   */
  private drawGearsHD(w: World, cx: number, cy: number) {
    const gp = gearPhase(this.tideT)
    const warnK = gp.warn ? (gp.ph - (GEAR.rest - GEAR.warn)) / GEAR.warn : -1
    for (const g of w.gears) {
      const m = g.r + g.w
      if (g.cx + m < cx || g.cx - m > cx + this.viewW || g.cy + m < cy || g.cy - m > cy + this.viewH) continue
      const paint = this.city === 'kathmandu' ? drawPrayerWheel : this.city === 'chongqing' ? drawStoneWheel : this.city === 'brugge' ? drawMillSails : this.city === 'nara' ? drawWaterWheel : drawGear
      paint(this.ctx, (g.cx - cx) * this.scale, (g.cy - cy) * this.scale, this.scale, this.t, { r: g.r, w: g.w, ang: g.dir * gp.turned, warnK, station: this.city === 'zurih' })
    }
  }

  /** şehir kılığı seçer (Londra otobüsü telsiz, Lizbon 28, nehir tekneleri); tel ve ray drawVehicle içinde çizilir */
  private paintVehicle(pl: World['platforms'][number], cx: number, cy: number) {
    const sc = this.scale
    const moving = pl.vs === 2 || pl.vs === 4
    drawVehicle(this.ctx, pl.look ?? 'boat', (pl.x - cx) * sc, (pl.y - cy) * sc, sc, this.t, pl.w, { wire: [pl.min - pl.x, pl.max + pl.w - pl.x], moving, ready: pl.vs === 1 || ((pl.vs === 2 || pl.vs === 3) && pl.vl! > VEHICLE.lonely - VEHICLE.ring), dir: pl.dir, city: this.city })
  }

  /** yolcu Bangkok'un kapalı aracının içinde mi */
  private seated(p: Player) {
    return this.city === 'bangkok' && p.onPlatform?.axis === 'v' && p.onPlatform.look === 'tram'
  }

  /** Kapalı aracın alt yarısı yolcunun önüne yeniden basılır: yolcu içinde oturur (Bangkok'un tuk-tuk'u ve havarayı, elle oynandı) */
  private drawRideFront(w: World, cx: number, cy: number) {
    const c = this.ctx
    for (const p of [w.player, w.partner]) {
      if (!p || !this.seated(p)) continue
      const pl = p.onPlatform!
      c.save()
      c.beginPath()
      c.rect((pl.x - 4 - cx) * this.scale, (pl.y - 13 - cy) * this.scale, (pl.w + 8) * this.scale, 18 * this.scale)
      c.clip()
      this.paintVehicle(pl, cx, cy)
      c.restore()
    }
  }

  /**
   * Binilen araçlar (sim VEHICLE): kanal teknesi ya da tramvay, ekran çözünürlüğünde vektör (enemyDraw drawVehicle). Konum
   * blend() ile ara değerli; tekne çizimde saatle sallanır (fizik sabit). Tramvayın hattı boyunca havai tel çizilir.
   */
  private drawVehiclesHD(w: World, cx: number, cy: number) {
    for (const pl of w.platforms) {
      if (pl.axis !== 'v') continue
      if (pl.max + pl.w < cx - 3 * T || pl.min > cx + this.viewW + 3 * T || pl.y < cy - 4 * T || pl.y > cy + this.viewH + 4 * T) continue
      this.paintVehicle(pl, cx, cy)
      this.drawBoardCue(w, pl, cx, cy)
    }
  }

  /**
   * Biniş ipucu (17 Aralık 2026, kullanıcı: "araca atlama deneyimi daha iyi olsun"): durakta bekleyen araca yaklaşınca güvertenin
   * üstünde aşağı bakan oklar sallanır ve güverteye gidiş yönünde akan ok izi çizilir (nereye gideceği okunur); binince kalkış
   * sayacı güverte boyunca dolan ışık çizgisidir (0,4 sn: "tutun"), kalkınca ipucu söner. Yalnız çizim, fizik değişmez.
   */
  private drawBoardCue(w: World, pl: World['platforms'][number], cx: number, cy: number, board = VEHICLE.board) {
    const p = w.player
    const c = this.ctx
    const sc = this.scale
    const midX = pl.x + pl.w / 2
    const near = !p.dead && Math.abs(p.x + p.w / 2 - midX) < pl.w / 2 + 8 * T && Math.abs(p.y + p.h - pl.y) < 8 * T
    const x0 = (pl.x - cx) * sc
    const x1 = (pl.x + pl.w - cx) * sc
    const y = (pl.y - cy) * sc
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    if (pl.vs === 1) {
      const k = 1 - Math.max(0, Math.min(1, (pl.vt ?? 0) / board))
      c.strokeStyle = 'rgba(255,236,170,0.95)'
      c.lineWidth = Math.max(2, sc * 1.6)
      c.beginPath()
      c.moveTo(x0, y - sc * 1.5)
      c.lineTo(x0 + (x1 - x0) * k, y - sc * 1.5)
      c.stroke()
    } else if ((pl.vs === 0 || pl.vs === 4) && near && !(p.onPlatform === pl)) {
      const pulse = 0.55 + 0.45 * Math.sin(this.t * 5)
      // gidiş yönünde akan oklar
      c.strokeStyle = `rgba(255,236,170,${0.55 * pulse + 0.2})`
      c.lineWidth = Math.max(1.5, sc * 1.1)
      const n = Math.max(2, Math.round(pl.w / (T * 0.9)))
      for (let i = 0; i < n; i++) {
        const u = (((this.t * 0.9 + i / n) % 1) + 1) % 1
        const ax = pl.dir > 0 ? x0 + (x1 - x0) * u : x1 - (x1 - x0) * u
        const ay = y - sc * 4
        const d = pl.dir * sc * 2.4
        c.beginPath()
        c.moveTo(ax - d, ay - sc * 2.4)
        c.lineTo(ax + d * 0.4, ay)
        c.lineTo(ax - d, ay + sc * 2.4)
        c.stroke()
      }
      // "buraya in" oku
      const bob = Math.sin(this.t * 6) * sc * 2
      const mx = (midX - cx) * sc
      c.fillStyle = `rgba(255,236,170,${0.8 * pulse + 0.2})`
      c.strokeStyle = 'rgba(70,45,20,0.85)'
      c.lineWidth = Math.max(1, sc * 0.7)
      c.beginPath()
      c.moveTo(mx - sc * 4, y - sc * 16 + bob)
      c.lineTo(mx + sc * 4, y - sc * 16 + bob)
      c.lineTo(mx, y - sc * 9 + bob)
      c.closePath()
      c.fill()
      c.stroke()
    }
    c.restore()
  }

  /** bambu yaylarının boyu (px): salın dik duruştaki üstünden altındaki ilk katı karoya; harita değişmez, bölümde bir kez ölçülür */
  private bambooLen = new WeakMap<object, number>()

  /**
   * Bambu yayları (sim BAMBOO, Platform axis `k`): boğumlu yeşil bambu, salın konumu blend() ile ara değerli. Eğilme (bend)
   * gövdeyi yayar, dolu bekleyişte (bt > 0) titrer; fırlatmadan sonra (vt) gövde savrulup durulur. Şerit fırlatma yönünü gösterir.
   */
  private drawBamboosHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    for (const pl of w.platforms) {
      if (pl.axis !== 'k') continue
      if (pl.x + 4 * T < cx || pl.x - 4 * T > cx + this.viewW || pl.y - 3 * T > cy + this.viewH || pl.y + 8 * T < cy) continue
      let len = this.bambooLen.get(pl)
      if (len === undefined) {
        const tx = Math.floor((pl.cx! + T / 2) / T)
        let ty = Math.floor(pl.cy! / T) + 1
        while (ty < w.rows && ty - pl.cy! / T < 12 && !w.isSolid(tx, ty)) ty++
        len = Math.max(T, ty * T - pl.cy!)
        this.bambooLen.set(pl, len)
      }
      const bend = pl.bend ?? 0
      drawBamboo(this.ctx, (pl.x + pl.w / 2 - cx) * sc, (pl.y - cy) * sc, sc, this.t, {
        maple: w.level.id === 'montreal',
        dir: pl.dir > 0 ? 1 : -1,
        len,
        ox: pl.x - pl.cx!,
        oy: pl.y - pl.cy!,
        bend,
        taut: (pl.bt ?? 0) > 0,
        since: pl.vt ?? 9,
      })
      this.drawLaunchArc(w, pl, cx, cy)
    }
  }

  /**
   * Fırlatma yayı (17 Aralık 2026, kullanıcı: "bir şeyle başka yere fırlatma daha anlaşılır olsun"): bambunun üstündeyken iki nokta
   * dizisi çizilir: parlak olan "şimdi zıplarsan" (o anki eğilmeyle), soluk olan "dolunca kendiliğinden" yolu; ikisinin de iniş
   * yeri bir halkayla işaretlenir. Yakındaki boş bambuda yalnız soluk tam-dolu yay görünür (nereye attığı önceden okunur).
   * Yol gerçek atıştan hesaplanır (`launchPath`); tavan dikenine değecekse orada kırmızı çarpıyla biter (Pisa, elle oynandı: tam
   * gerilen atış dikene çarpıyordu, noktalar temiz geçiyor gösteriyordu).
   */
  private drawLaunchArc(w: World, pl: World['platforms'][number], cx: number, cy: number) {
    const p = w.player
    const standing = !p.dead && p.grounded && p.onPlatform === pl
    if (!standing && (Math.abs(p.x - pl.x) > 14 * T || Math.abs(p.y - pl.y) > 9 * T)) return
    const c = this.ctx
    const sc = this.scale
    const trace = (k: number, alpha: number, mark: boolean, perfect = false) => {
      const { points, hit } = launchPath(w, pl, k, perfect)
      const last = points.at(-1)
      points.forEach(([x, y], i) => {
        // yol 1/120 sn adımlıdır: altı adımda bir nokta
        if (i % 6 !== 5) return
        const r = sc * (1.5 - i / 450)
        c.fillStyle = `rgba(40,30,20,${alpha * 0.55})`
        c.beginPath()
        c.arc((x - cx) * sc, (y - cy) * sc, r + sc * 0.5, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = `rgba(255,244,190,${alpha})`
        c.beginPath()
        c.arc((x - cx) * sc, (y - cy) * sc, r, 0, Math.PI * 2)
        c.fill()
      })
      if (hit && last) {
        const [hx, hy, r] = [(last[0] - cx) * sc, (last[1] - p.h / 2 - cy) * sc, sc * 3]
        c.strokeStyle = `rgba(255,90,80,${Math.min(1, alpha + 0.3)})`
        c.lineWidth = Math.max(2, sc * 1.6)
        c.beginPath()
        c.moveTo(hx - r, hy - r)
        c.lineTo(hx + r, hy + r)
        c.moveTo(hx + r, hy - r)
        c.lineTo(hx - r, hy + r)
        c.stroke()
      } else if (mark && last) {
        c.strokeStyle = `rgba(255,244,190,${Math.min(1, alpha + 0.15)})`
        c.lineWidth = Math.max(1.5, sc * 1.2)
        c.beginPath()
        c.ellipse((last[0] - cx) * sc, (last[1] + p.h / 2 - cy) * sc, sc * 5.5, sc * 2.2, 0, 0, Math.PI * 2)
        c.stroke()
      }
    }
    c.save()
    if (standing) {
      trace(1, 0.4, true)
      trace(Math.min(1, pl.bend ?? 0), 0.95, true, (pl.bt ?? 0) > 0)
    } else trace(1, 0.55, false)
    c.restore()
  }

  /**
   * Uçurtmalar (sim KITE): tutamak konumu blend() ile ara değerli. Yolcusu yokken evinde dururken ya da dönerken ipi sarkık,
   * terk edilip dönmeden önceki son 0,6 sn kanatları pırpır eder. Hat boyunca ince kesikli bir rüzgâr izi yolu gösterir.
   */
  private drawKitesHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    const c = this.ctx
    for (const k of w.kites) {
      const lo = Math.min(k.home, k.end)
      const hi = Math.max(k.home, k.end)
      if (hi + 4 * T < cx || lo - 4 * T > cx + this.viewW || k.y0 - 6 * T > cy + this.viewH || k.y0 + 3 * T < cy) continue
      // yol izi: evden hat sonuna yayın üstünde seyrek noktalar (uzaktan nereye taşıyacağı okunur)
      c.save()
      c.fillStyle = 'rgba(255,255,255,0.32)'
      const span = Math.max(1, Math.abs(k.end - k.home))
      for (let d = 10; d < span; d += 14) {
        const a = d / span
        const px = k.home + k.dir * d
        const py = k.y0 - KITE.swell * Math.sin(Math.PI * a)
        c.beginPath()
        c.arc((px - cx) * sc, (py - cy) * sc, sc * 0.7, 0, Math.PI * 2)
        c.fill()
      }
      c.restore()
      const ride = (w.player.hang === 3 && w.kites[w.player.kite] === k) || (!!w.partner && w.partner.hang === 3 && w.kites[w.partner.kite] === k)
      // bırakılmış uçurtma dönmeden son 0,6 sn pırpır eder (lonely yolcusuz geçen süre, KITE.lonely'de döner)
      const warn = k.s === 2 ? Math.max(0, (k.lonely - (KITE.lonely - 0.6)) / 0.6) : 0
      drawKite(c, (k.x - cx) * sc, (k.y - cy) * sc, sc, this.t, { dir: k.dir, ride, v: k.v, back: k.s === 3, warn, look: this.city === 'lapaz' ? 'kestrel' : this.city === 'ulanbator' ? 'eagle' : undefined })
      if (!ride) this.drawKiteCue(w, k, cx, cy)
      else if (Math.abs(k.end - k.x) < 1) this.drawLetGo((k.x - cx) * sc, (k.y + 15 - cy) * sc, k.dir)
    }
  }

  /** duran uçurtmada bırakma yönü: yönsüz zıplayan yolcu aynı tutamağa geri düşüyordu (elle oynanan Beijing) */
  private drawLetGo(x: number, y: number, dir: 1 | -1) {
    const c = this.ctx
    const sc = this.scale
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    for (let i = 0; i < 2; i++) {
      const a = this.still ? 0.85 : 0.45 + 0.45 * Math.sin(this.t * 5 - i * 1.1)
      const px = x + dir * sc * (13 + i * 6)
      c.beginPath()
      c.moveTo(px, y - sc * 3.6)
      c.lineTo(px + dir * sc * 3.4, y)
      c.lineTo(px, y + sc * 3.6)
      c.strokeStyle = `rgba(40,28,20,${a * 0.6})`
      c.lineWidth = sc * 2.8
      c.stroke()
      c.strokeStyle = `rgba(255,240,170,${a})`
      c.lineWidth = sc * 1.4
      c.stroke()
    }
    c.restore()
  }

  /**
   * Uçurtma tutunma ipucu (17 Aralık 2026, kullanıcı: "uçurtmaya tutunma daha kolay olsun, anlaşılsın"): tutamağın çevresinde nabız
   * gibi atan halka elin varacağı yeri gösterir; gerçek alan (`KITE.reachX/reachUp/reachDown`, gövdenin üstüne göre) ondan geniştir.
   * (Halka eskiden alanın kendisi kadardı: gövdesi halkadan geçen ama eli üstünde kalan oyuncu tutunacağını sanıp düşüyordu; elle
   * oynanan Jaipur.) Oyuncu havada alana girince halka parlar ve dolar ("şimdi tutunur"), yaklaşırken yukarı bakan oklar "zıpla, tutun" der. Yalnız çizim.
   */
  private drawKiteCue(w: World, k: World['kites'][number], cx: number, cy: number) {
    const p = w.player
    if (p.dead || p.hang) return
    const dx = p.x + p.w / 2 - k.x
    const dy = p.y - k.y
    if (Math.abs(dx) > 9 * T || dy < -9 * T || dy > 6 * T) return
    const c = this.ctx
    const sc = this.scale
    const inReach = Math.abs(dx) <= KITE.reachX && dy >= -KITE.reachUp && dy <= KITE.reachDown
    const pulse = 0.5 + 0.5 * Math.sin(this.t * 5.5)
    const x = (k.x - cx) * sc
    const y = (k.y - cy) * sc
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    // tutamağın çevresinde küçük halka
    c.strokeStyle = inReach ? 'rgba(255,240,170,0.95)' : `rgba(255,255,255,${0.28 + 0.3 * pulse})`
    c.lineWidth = Math.max(1.5, sc * (inReach ? 1.6 : 1))
    c.beginPath()
    c.ellipse(x, y - sc * 1, sc * (7 + pulse * 1.5), sc * (7 + pulse * 1.5), 0, 0, Math.PI * 2)
    c.stroke()
    if (inReach) {
      c.fillStyle = 'rgba(255,240,170,0.2)'
      c.fill()
    } else {
      // yukarı bakan oklar: tutamağın altından yukarı süzülür
      const bob = ((this.t * 1.3) % 1) * sc * 5
      c.fillStyle = `rgba(255,255,255,${0.55 + 0.35 * pulse})`
      c.strokeStyle = 'rgba(60,40,20,0.7)'
      c.lineWidth = Math.max(1, sc * 0.6)
      c.beginPath()
      c.moveTo(x, y + sc * 12 - bob)
      c.lineTo(x - sc * 3.6, y + sc * 18 - bob)
      c.lineTo(x + sc * 3.6, y + sc * 18 - bob)
      c.closePath()
      c.fill()
      c.stroke()
    }
    c.restore()
  }

  /** funicular trestle heights (px) under each tie, measured once per line (the map does not change) */
  private funiLegs = new WeakMap<object, number[]>()

  /**
   * Funiculars (sim FUNI, Platform axis `n`): rail with ties and trestle posts, the cabin (position blended like the other platforms),
   * and the cues: while idle and close, gold chevrons flow along the line (where it goes) and the usual "get on here" arrow shows;
   * once boarded the deck's light line fills (the departure count) and a faint ghost cabin marks where the line ends. Only drawing.
   */
  private drawFunicularsHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    const c = this.ctx
    let rank = -1
    for (const pl of w.platforms) {
      if (pl.axis !== 'n') continue
      rank++
      // La Paz: the lines change colour in riding order, red then yellow
      const cable = this.city === 'kito' ? QUITO_CABLE : this.city === 'albuquerque' ? SANDIA_CABLE : this.city === 'lapaz' ? PAZ_CABLE[rank % PAZ_CABLE.length] : undefined
      const run = pl.run ?? 0
      const x0 = Math.min(pl.home!, pl.home! + pl.dir * run)
      const x1 = Math.max(pl.home!, pl.home! + pl.dir * run) + pl.w
      const y0 = Math.min(pl.hy!, pl.hy! + pl.rise! * run) - 6 * T
      const y1 = Math.max(pl.hy!, pl.hy! + pl.rise! * run) + 6 * T
      if (x1 < cx - 3 * T || x0 > cx + this.viewW + 3 * T || y1 < cy - 2 * T || y0 > cy + this.viewH + 2 * T) continue
      let legs = this.funiLegs.get(pl)
      if (!legs) {
        const n = Math.floor(run / T) + 1
        legs = []
        for (let i = 0; i < n; i++) {
          const px = pl.home! + pl.w / 2 + pl.dir * i * T
          const py = pl.hy! + 7 + pl.rise! * i * T
          let ty = Math.floor((py + 2) / T)
          while (ty < w.rows && !w.isSolid(Math.floor(px / T), ty)) ty++
          const len = Math.max(0, ty * T - py)
          // çok yüksekte her dört direkten biri iner ama yere değer: hepsi 12 karoda kesilince havada bitiyordu (Tiflis, elle oynandı)
          legs.push(len <= 12 * T || i % 4 === 0 ? len : 0)
        }
        this.funiLegs.set(pl, legs)
      }
      const busy = pl.vs === 1 || pl.vs === 2
      if (run > 0) drawFuniRail(c, (pl.home! - cx) * sc, (pl.hy! - cy) * sc, sc, this.t, { ex: pl.dir * run, ey: pl.rise! * run, w: pl.w, legs, warm: busy, cable })
      drawFuniCabin(c, (pl.x - cx) * sc, (pl.y - cy) * sc, sc, this.t, { w: pl.w, ready: pl.vs === 1, moving: pl.vs === 2 || pl.vs === 4, look: Math.round(Math.abs(pl.home!) / T), cable, red: this.city === 'zurih' })
      if (run > 0) this.drawFuniCue(w, pl, cx, cy)
    }
  }

  /** funicular cue: direction chevrons along the line, a ghost cabin at the end and the shared boarding cue (count line + arrow) */
  private drawFuniCue(w: World, pl: World['platforms'][number], cx: number, cy: number) {
    const p = w.player
    const c = this.ctx
    const sc = this.scale
    const run = pl.run!
    const riding = !p.dead && p.onPlatform === pl
    const near = !p.dead && Math.abs(p.x + p.w / 2 - (pl.x + pl.w / 2)) < pl.w / 2 + 8 * T && Math.abs(p.y + p.h - pl.y) < 8 * T
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    if ((pl.vs === 0 || pl.vs === 4) && near && !riding) {
      const pulse = 0.55 + 0.45 * Math.sin(this.t * 5)
      const n = Math.max(3, Math.round(run / (3 * T)))
      for (let i = 0; i < n; i++) {
        const u = (((this.t * 0.35 + i / n) % 1) + 1) % 1
        const ax = (pl.home! + pl.w / 2 + pl.dir * run * u - cx) * sc
        const ay = (pl.hy! - 12 + pl.rise! * run * u - cy) * sc
        const ux = pl.dir
        const uy = pl.rise!
        const d = sc * 3
        c.strokeStyle = `rgba(255,236,170,${(0.5 * pulse + 0.2) * Math.sin(u * Math.PI)})`
        c.lineWidth = Math.max(1.5, sc * 1.1)
        c.beginPath()
        c.moveTo(ax - ux * d - uy * d * 0.7, ay - uy * d + ux * d * 0.7)
        c.lineTo(ax + ux * d * 0.6, ay + uy * d * 0.6)
        c.lineTo(ax - ux * d + uy * d * 0.7, ay - uy * d - ux * d * 0.7)
        c.stroke()
      }
    }
    if ((riding || pl.vs === 1 || pl.vs === 2) && pl.vs !== 3) {
      // ghost cabin at the end of the line: where this ride lands
      const gx = (pl.home! + pl.dir * run - cx) * sc
      const gy = (pl.hy! + pl.rise! * run - cy) * sc
      c.setLineDash([sc * 2.4, sc * 2.4])
      c.strokeStyle = `rgba(255,240,170,${0.45 + 0.2 * Math.sin(this.t * 4)})`
      c.lineWidth = Math.max(1.5, sc * 1.1)
      c.strokeRect(gx, gy - 14 * sc, pl.w * sc, 14 * sc)
      c.setLineDash([])
    }
    c.restore()
    this.drawBoardCue(w, pl, cx, cy, FUNI.board)
  }

  /**
   * Swinging ropes (sim SWING): the rope is drawn from the interpolated clock with the same formula as the physics (`swingAt`), so
   * it never jitters at any refresh rate. Cues: a faint dotted arc of the whole swing range, the grab area around the handle (pulsing
   * ring, lights up when you are inside it, little up arrows while you approach) and, while hanging, the arc of where you land if
   * you let go now (bright dots, ring at the landing).
   */
  /** Seesaws (SEESAW): flat boards at their current heights, a quick settle after a tip, a shake while a soft tip creaks. */
  private drawSeesawsHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    for (const see of w.seesaws) {
      const x = see.px * T
      const reach = (SEESAW.maxHalf + 1) * T
      if (x + reach < cx || x - reach > cx + this.viewW || see.ty * T + 3 * T < cy || see.ty * T - 3 * T > cy + this.viewH) continue
      const ease = Math.max(0, Math.min(1, (see.kick - 0.3) / 0.1))
      const creak = see.creak > 0 ? Math.min(1, 0.4 + see.creak / SEESAW.creak) : 0
      drawSeesaw(this.ctx, (x - cx) * sc, (see.ty * T - cy) * sc, sc, this.t, see, ease, creak, this.city === 'siemreap')
    }
  }

  /** Teraziler (SCALE): kefelerin yeri blend() ile ara değerli; zincir ve makaralar kefeden türer. */
  private drawScalesHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    for (const s of w.scales) {
      const [a, b] = [w.platforms[s.a], w.platforms[s.b]]
      if (Math.max(a.x + a.w, b.x + b.w) + T < cx || Math.min(a.x, b.x) - T > cx + this.viewW || s.beam - T > cy + this.viewH || Math.max(a.max, b.max) + T < cy) continue
      const view = (pl: World['platforms'][number]) => {
        const left = pl.max - pl.y
        const near = pl.dy > 0 && left > 0 && left <= SCALE.creak && s.d !== 0
        return { x: pl.x, y: pl.y, w: pl.w, min: pl.min, max: pl.max, warn: near && !this.still ? 1 - (left / SCALE.creak) * 0.5 : 0 }
      }
      // dengeye dönerken inen kefe (eşi boşalmış) uyarmaz: yalnız yüklü kefe titrer
      const [va, vb] = [view(a), view(b)]
      if (s.d < 0) va.warn = 0
      else vb.warn = 0
      drawScale(this.ctx, -cx * sc, -cy * sc, sc, this.t, [va, vb], s.beam, a.y - s.y0, this.city === 'lapaz' ? PAZ_SCALE[partAt(w, a.x)] ?? 'stone' : this.city === 'manila' ? (partAt(w, a.x) === 5 ? 'net' : 'market') : this.city === 'siemreap' ? 'naga' : undefined)
    }
  }

  /** Nefes bacaları (BREATH): aynı sütunda art arda yüzler tek parça; içinde biri varken taş ona dek çıkar (fizik de orada boş). */
  private drawBreathsHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    const held = (k: number) => w.breathHold.has(k)
    for (const [k, off] of w.breaths) {
      const tx = k % w.cols
      const ty = Math.floor(k / w.cols)
      const x = tx * T
      if (x + T < cx || x > cx + this.viewW || ty * T > cy + this.viewH) continue
      const kind = w.raw(tx, ty)
      const joined = (q: number) => w.breaths.get(q) === off && w.raw(tx, Math.floor(q / w.cols)) === kind && held(q) === held(k)
      if (ty > 0 && joined(k - w.cols)) continue
      let n = 1
      while (joined(k + n * w.cols)) n++
      if ((ty + n) * T < cy) continue
      const ph = breathPhase(Math.max(0, this.tideT), off)
      const side = kind === BREATH_L ? 1 : -1
      // katılaştığı an tam çıkmış, boşaldıktan sonra çekiliyor
      let ext = ph.shut ? 1 : ph.left < BREATH.slide ? 1 - smooth01(ph.left / BREATH.slide) : ph.since < BREATH.slide ? 1 - smooth01(ph.since / BREATH.slide) : 0
      if (held(k))
        for (const b of [w.player, w.partner])
          if (b && !b.dead && b.x < x + T && b.x + b.w > x && b.y < (ty + n) * T && b.y + b.h > ty * T) ext = Math.min(ext, Math.max(0, (side > 0 ? b.x - x : x + T - b.x - b.w) - 3) / 13)
      const warn = !ph.shut && ph.left < BREATH.warn ? 1 - (ph.left / BREATH.warn) * 0.5 : 0
      const fade = ph.shut && ph.left < BREATH.warn ? 1 - ph.left / BREATH.warn : 0
      drawBreathFace(this.ctx, (x - cx) * sc, (ty * T - cy) * sc, sc, this.still ? 0 : this.t, n, side, ext, warn, fade, breathLook(this.city, w, tx))
    }
  }

  /** Nöbet taşları (GUARD_A / GUARD_B): dolu takım ile çerçeve; tepeye dayanan sütun (sim onu göğe dek katı sayar) göğe dek çizilir. */
  private drawGuardsHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    const k = Math.max(0, Math.min(1, (w.clock - w.guardAt) / 0.15))
    const x0 = Math.max(0, Math.floor(cx / T))
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T))
    const y0 = Math.max(-SKY_ROWS, Math.floor(cy / T))
    const y1 = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T))
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        const t = w.raw(tx, Math.max(0, ty))
        if (t !== GUARD_A && t !== GUARD_B) continue
        const solid = w.isSolid(tx, Math.max(0, ty))
        // göğe uzanan pay yalnız katıyken vardır
        if (ty < 0 && !solid) continue
        drawGuardStone(this.ctx, (tx * T - cx) * sc, (ty * T - cy) * sc, sc, t === GUARD_B, solid, k, this.city === 'osaka' ? 'neon' : this.city === 'siemreap' ? 'temple' : this.city === 'sian' ? 'clay' : this.city === 'baku' ? 'fire' : undefined)
      }
  }

  /** Çan sırası (chimes.ts): kapılar, panolar, çanlar. */
  private drawChimesHD(w: World, cx: number, cy: number) {
    const skin = this.city === 'ulanbator' ? 'steppe' : this.city === 'siemreap' ? 'khmer' : 'brass'
    const sc = this.scale
    const c = this.ctx
    const seen = (tx: number, ty: number, pad: number) => tx * T + T + pad >= cx && tx * T - pad <= cx + this.viewW && ty * T + T + pad >= cy && ty * T - pad <= cy + this.viewH
    for (const g of w.chimes) {
      const k = g.solved ? Math.max(0, Math.min(1, (w.clock - g.openAt) / 0.7)) : 0
      const is = (tx: number, ty: number) => g.gates.some((q) => q.tx === tx && q.ty === ty)
      for (const q of g.gates) {
        // tepeye dayanan kapı göğe dek sürer
        for (let ty = q.ty === 0 ? -SKY_ROWS : q.ty; ty <= q.ty; ty++) {
          if (!seen(q.tx, ty, 0)) continue
          const above = ty < 0 || is(q.tx, ty - 1)
          drawChimeGate(c, (q.tx * T - cx) * sc, (ty * T - cy) * sc, sc, k, above, ty < 0 || is(q.tx, ty + 1), ty % 3 === 0, skin)
        }
      }
      if (seen(g.x0, g.ty, 6 * T)) drawChimeBoard(c, (((g.x0 + g.x1 + 1) / 2) * T - cx) * sc, ((g.ty + 0.5) * T - cy) * sc, sc, this.t, g.order, g.progress, g.solved, g.feet, skin)
    }
    for (const b of w.chimeBells) {
      if (!seen(b.tx, b.ty, T + b.cord * T)) continue
      const g = w.chimes[b.puzzle]
      drawChimeBell(c, (b.tx * T - cx) * sc, (b.ty * T - cy) * sc, sc, this.t, b.kind, g.solved || g.order.indexOf(b.kind) < g.progress, b.ring, b.wrong, b.cord, skin)
    }
  }

  /** Light beam (BEAM): gates, lamps, mirrors, receivers, then the traced beams on top (the glow reads over the blocks). */
  private drawBeamsHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    const c = this.ctx
    const seen = (tx: number, ty: number) => tx * T + T >= cx - T && tx * T <= cx + this.viewW + T && ty * T + T >= cy - T && ty * T <= cy + this.viewH + T
    w.gateCells.forEach((cells, r) => {
      for (const k of cells) {
        const tx = k % w.cols
        const ty = Math.floor(k / w.cols)
        if (!seen(tx, ty)) continue
        drawBeamGate(c, (tx * T - cx) * sc, (ty * T - cy) * sc, sc, this.t, w.gateOpen[r], cells.includes(k - w.cols), cells.includes(k + w.cols), tx + ty)
      }
    })
    for (const l of w.lamps) if (seen(l.tx, l.ty)) drawBeamLamp(c, (l.tx * T - cx) * sc, (l.ty * T - cy) * sc, sc, this.t, l.dir)
    w.receivers.forEach((q, r) => seen(q.tx, q.ty) && drawBeamReceiver(c, (q.tx * T - cx) * sc, (q.ty * T - cy) * sc, sc, this.t, w.lit[r]))
    for (const m of w.mirrors) if (seen(m.tx, m.ty)) drawBeamMirror(c, (m.tx * T - cx) * sc, (m.ty * T - cy) * sc, sc, this.t, m)
    w.beams.forEach((path, i) => {
      drawBeamRay(c, cx, cy, sc, this.t, path, i)
      for (let k = 2; k < path.length - 2; k += 2) if (seen(Math.floor(path[k] / T), Math.floor(path[k + 1] / T))) drawBeamBend(c, (path[k] - cx) * sc, (path[k + 1] - cy) * sc, sc, this.t)
    })
  }

  /** tuvali dünya birimine kurup çizer (zeminle aynı ekran ızgarası) */
  private inWorld(w: World, cx: number, cy: number, draw: (c: Ctx, f: Frame) => void) {
    const c = this.ctx
    const sc = this.scale
    c.save()
    this.view(sc, 0, 0, sc, -Math.round(cx * sc), -Math.round(cy * sc))
    draw(c, { x: cx, y: cy, w: this.viewW, h: this.viewH, t: this.still ? 0 : this.t, lag: this.tideT - w.clock })
    c.restore()
  }

  private drawSwingsHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    const c = this.ctx
    const clock = this.still ? 0 : this.tideT
    w.swings.forEach((s, i) => {
      if (s.x + s.len + 5 * T < cx || s.x - s.len - 5 * T > cx + this.viewW || s.y + s.len + 5 * T < cy || s.y - 4 * T > cy + this.viewH) return
      const st = swingAt(s, clock)
      const ride = (w.player.hang === 4 && w.player.swing === i) || (!!w.partner && w.partner.hang === 4 && w.partner.swing === i)
      const av = (Math.hypot(st.vx, st.vy) / s.len) * Math.sign(st.vx)
      const p = w.player
      const near = !p.dead && Math.abs(p.x + p.w / 2 - s.x) < s.len + 10 * T && p.y > s.y - 4 * T && p.y < s.y + s.len + 8 * T
      if (near && !ride) {
        c.save()
        c.fillStyle = 'rgba(255,255,255,0.28)'
        for (let k = -9; k <= 9; k++) {
          const a = (k / 9) * SWING.amp
          c.beginPath()
          c.arc((s.x + s.len * Math.sin(a) - cx) * sc, (s.y + s.len * Math.cos(a) - cy) * sc, sc * 0.7, 0, Math.PI * 2)
          c.fill()
        }
        c.restore()
      }
      drawSwingRope(c, (s.x - cx) * sc, (s.y - cy) * sc, sc, { len: s.len, ang: st.ang, av: this.still ? 0 : av, ride, opposite: s.phase !== 0, skin: this.city === 'manila' ? 'cable' : this.city === 'siemreap' ? 'trapeze' : this.city === 'pisa' ? 'lamp' : this.city !== 'ulanbator' ? undefined : partAt(w, s.x) === 1 ? 'chain' : 'wool' })
      if (ride) this.drawSwingArc(w, s, cx, cy)
      else if (near) this.drawSwingCue(w, st, cx, cy)
    })
  }

  /** grab-area cue of a swinging rope handle at (st.hx, st.hy) */
  private drawSwingCue(w: World, st: { hx: number; hy: number }, cx: number, cy: number) {
    const p = w.player
    if (p.dead || p.hang) return
    const dx = p.x + p.w / 2 - st.hx
    const dy = p.y - st.hy
    if (Math.abs(dx) > 9 * T || dy < -9 * T || dy > 6 * T) return
    const c = this.ctx
    const sc = this.scale
    const inReach = Math.abs(dx) <= SWING.reachX && dy >= -SWING.reachUp && dy <= SWING.reachDown
    const pulse = 0.5 + 0.5 * Math.sin(this.t * 5.5)
    const x = (st.hx - cx) * sc
    const y = (st.hy - cy) * sc
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.strokeStyle = inReach ? 'rgba(255,240,170,0.95)' : `rgba(255,255,255,${0.28 + 0.3 * pulse})`
    c.lineWidth = Math.max(1.5, sc * (inReach ? 1.6 : 1))
    c.beginPath()
    c.ellipse(x, y - sc * 1, sc * (SWING.reachX + pulse * 1.5), sc * ((SWING.reachUp + SWING.reachDown) / 2 + pulse * 1.5), 0, 0, Math.PI * 2)
    c.stroke()
    if (inReach) {
      c.fillStyle = 'rgba(255,240,170,0.2)'
      c.fill()
    } else {
      const bob = ((this.t * 1.3) % 1) * sc * 5
      c.fillStyle = `rgba(255,255,255,${0.55 + 0.35 * pulse})`
      c.strokeStyle = 'rgba(60,40,20,0.7)'
      c.lineWidth = Math.max(1, sc * 0.6)
      c.beginPath()
      c.moveTo(x, y + sc * 12 - bob)
      c.lineTo(x - sc * 3.6, y + sc * 18 - bob)
      c.lineTo(x + sc * 3.6, y + sc * 18 - bob)
      c.closePath()
      c.fill()
      c.stroke()
    }
    c.restore()
  }

  /** release arc while hanging: where you fly if you jump now (same equation as the physics: tangential velocity + boost, gravity, no air control) */
  private drawSwingArc(w: World, s: World['swings'][number], cx: number, cy: number) {
    const p = w.player.hang === 4 ? w.player : w.partner
    if (!p || p.dead) return
    const c = this.ctx
    const sc = this.scale
    let x = s.hx
    let y = s.hy + SWING.hang + p.h / 2
    let vx = s.vx
    let vy = s.vy - SWING.boost
    let last: [number, number] | null = null
    c.save()
    for (let i = 1; i <= 80; i++) {
      const dt = 1 / 40
      vy += PHYS.gravity * dt
      x += vx * dt
      y += vy * dt
      if (w.isSolid(Math.floor(x / T), Math.floor((y + p.h / 2) / T))) break
      last = [x, y]
      if (i % 2 === 0) {
        const r = sc * (1.5 - i / 160)
        c.fillStyle = 'rgba(40,30,20,0.5)'
        c.beginPath()
        c.arc((x - cx) * sc, (y - cy) * sc, r + sc * 0.5, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = 'rgba(255,244,190,0.92)'
        c.beginPath()
        c.arc((x - cx) * sc, (y - cy) * sc, r, 0, Math.PI * 2)
        c.fill()
      }
    }
    if (last) {
      c.strokeStyle = 'rgba(255,244,190,0.9)'
      c.lineWidth = Math.max(1.5, sc * 1.2)
      c.beginPath()
      c.ellipse((last[0] - cx) * sc, (last[1] + p.h / 2 - cy) * sc, sc * 5.5, sc * 2.2, 0, 0, Math.PI * 2)
      c.stroke()
    }
    c.restore()
  }

  /** yangın merdivenlerinin çizilen inik uzunluğu (px): fizik adımına değil zamana yaklaşır, her Hz'de akıcı */
  private ladderShow: number[] = []

  /**
   * Yangın merdivenleri (sim LADDER, FIRE_ESCAPE): dökme demir merdiven, inik uzunluğu zamanla ara değerlenir. İnmeden önce
   * (tıngırdarken) ve toplanmadan `rattle` saniye önce titrer.
   */
  private drawLaddersHD(w: World, cx: number, cy: number, dt: number) {
    const sc = this.scale
    const F = FIRE_ESCAPE
    w.ladders.forEach((l, i) => {
      const prev = this.ladderShow[i] ?? l.ext
      const show = Math.abs(l.ext - prev) < 0.5 ? l.ext : prev + (l.ext - prev) * Math.min(1, dt * 30)
      this.ladderShow[i] = show
      const x = l.tx * T
      const y = l.top * T
      const n = l.bottom - l.top + 1
      if (x + T < cx - 2 * T || x > cx + this.viewW + 2 * T || y + n * T < cy - 2 * T || y > cy + this.viewH + 2 * T) return
      const fold = Math.min(F.fold, n) * T
      const warn = l.shake > 0 ? 1 : l.ext > fold && l.idle >= F.stay - F.rattle && l.idle < F.stay ? 1 : 0
      drawFireLadder(this.ctx, (x - cx) * sc, (y - cy) * sc, sc, this.t, n, show, fold, warn, this.city === 'siemreap')
    })
  }

  /**
   * Açılır köprüler (sim DRAWBRIDGE, DRAW_CYCLE): inikken tahta güverte, kalkarken iki kanat uçlarından dikilir. Kalkmadan önce
   * ve üstündeki oyuncuyu beklerken köprü başlarındaki sarı ışık yanıp söner. Saat ara değerli (tideT).
   */
  private drawDrawbridgesHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    const clock = this.tideT
    const { ph, up, warn } = drawPhase(clock)
    const period = DRAW_CYCLE.down + DRAW_CYCLE.up
    for (const s of w.drawSpans) {
      const x = s.x0 * T
      const y = s.ty * T
      const n = s.x1 - s.x0 + 1
      if (x + n * T < cx - 3 * T || x > cx + this.viewW + 3 * T || y < cy - 6 * T || y > cy + this.viewH + 2 * T) continue
      let open = 0
      if (s.up) {
        const rise = s.at < 0 ? 1 : Math.min(1, Math.max(0, (clock - s.at) / DRAW_CYCLE.swing))
        const lower = ph >= DRAW_CYCLE.down ? Math.min(1, (period - ph) / DRAW_CYCLE.swing) : 1
        open = Math.min(rise, lower)
      }
      drawDrawbridge(this.ctx, (x - cx) * sc, (y - cy) * sc, sc, this.t, n, open, warn || (up && !s.up))
    }
  }

  /** gizli köprü taşları: sandık kapalıyken hayalet, açılınca belirir (görünür alanla sınırlı, saatten) */
  private drawBridgesHD(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const k = !w.chestOpen ? 0 : this.chestAt < 0 ? 1 : Math.min(1, (this.t - this.chestAt) / 0.5)
    for (const idx of w.bridges) {
      const x = (idx % w.cols) * T
      const y = Math.floor(idx / w.cols) * T
      if (x < cx - T || x > cx + this.viewW || y < cy - T || y > cy + this.viewH) continue
      drawBridgeStone(c, (x - cx) * sc, (y - cy) * sc, sc, this.t, w.bridgeHold.has(idx) ? 0 : k, this.city === 'manila')
    }
  }

  /** Aynı çifti fazı ve nokta sayısı eşler. Kapının konumu sabit, dalga girişte içeri, çıkışta dışarı akar. */
  private drawPortalsHD(w: World, cx: number, cy: number) {
    const t = this.still ? 0 : this.t
    const sc = this.scale
    for (const q of w.portals) {
      if (q.x < cx - 2 * T || q.x > cx + this.viewW + T || q.y < cy - 2 * T || q.y > cy + this.viewH + T) continue
      const event = this.portalCrossings.get(q)
      const transfer = event && !this.still ? (event.outward ? 1 : -1) * Math.max(0, 1 - (t - event.at) / 0.38) : 0
      drawPortal(this.ctx, q.pair, (q.x + T / 2 - cx) * sc, (q.y + T / 2 - cy) * sc, sc, t, transfer, this.tier === 2, q.to >= 0)
    }
  }

  /** Uçuş ve süzülüş süresi. Yüzü kesmemesi için halka karakterin arkasında, bitiş noktası açıkta sağda. */
  private drawFlyAura(w: World, cx: number, cy: number) {
    const c = this.ctx
    for (let i = 0; i < (w.partner ? 2 : 1); i++) {
      const p = i ? w.partner! : w.player
      if (p.dead) continue
      // Süzülüş kuralı: havada güç harcandıkça yalnız kalan gücün yayı (açık yeşil, yerde dolunca kaybolur)
      if (p.fly <= 0 && w.level.glide && !p.grounded && p.glide < GLIDE.time) {
        const r = 13 * this.scale
        const gx = (p.x + p.w / 2 - cx) * this.scale
        const gy = (p.y + p.h / 2 - 5 - cy) * this.scale
        const end = (p.glide / GLIDE.time) * Math.PI * 2
        c.save()
        c.lineCap = 'round'
        // altta boşalan gücün koyu yatağı, üstte kalan güç ve ucunda parlak nokta: ne kadar kaldığı açık zeminde de okunur
        c.beginPath()
        c.ellipse(gx, gy, r * 0.9, r, 0, 0, Math.PI * 2)
        c.strokeStyle = 'rgba(24,52,44,0.32)'
        c.lineWidth = Math.max(2.5, this.scale * 1.7)
        c.stroke()
        c.beginPath()
        c.ellipse(gx, gy, r * 0.9, r, 0, 0, end)
        c.strokeStyle = '#a6efb6'
        c.lineWidth = Math.max(1.5, this.scale)
        c.stroke()
        c.beginPath()
        c.arc(gx + Math.cos(end) * r * 0.9, gy + Math.sin(end) * r, Math.max(1.8, this.scale * 1.1), 0, Math.PI * 2)
        c.fillStyle = '#f4fff0'
        c.fill()
        c.restore()
      }
      if (p.fly <= 0) continue
      const warn = p.fly <= FLIGHT.warn
      // Süre azalırken renk altına döner. Kalan süre yayı düşük harekette de okunur.
      const pulse = warn && !this.still ? 0.87 + 0.13 * Math.cos(p.fly * Math.PI * 5) : 1
      const x = (p.x + p.w / 2 - cx) * this.scale
      const y = (p.y + p.h / 2 - 5 - cy) * this.scale
      const r = (this.still ? 13 : 13 + Math.sin(this.t * 6) * 0.55) * this.scale
      c.save()
      // yumuşak gök mavisi hale ve çevresinde dönen iki küçük tüy: uçtuğu tek bakışta okunur
      c.globalAlpha = 0.14 * pulse
      c.fillStyle = warn ? '#ffd36a' : '#8fd4ff'
      c.beginPath()
      c.ellipse(x, y, r * 0.95, r * 1.15, 0, 0, Math.PI * 2)
      c.fill()
      if (!this.still) {
        for (let k = 0; k < 2; k++) {
          const ang = this.t * 2.6 + k * Math.PI
          const fx = x + Math.cos(ang) * r * 1.05
          const fy = y + Math.sin(ang) * r * 0.55 + Math.sin(this.t * 5 + k) * this.scale
          const behind = Math.sin(ang) < 0
          c.globalAlpha = (behind ? 0.45 : 0.95) * pulse
          c.save()
          c.translate(fx, fy)
          c.rotate(ang + Math.PI / 2 + Math.sin(this.t * 4 + k) * 0.3)
          const fs = this.scale * (behind ? 0.85 : 1)
          c.beginPath()
          c.ellipse(0, 0, 1.6 * fs, 4.2 * fs, 0, 0, Math.PI * 2)
          c.fillStyle = warn ? '#ffe29a' : '#bfe6ff'
          c.fill()
          c.lineWidth = Math.max(0.8, 0.5 * fs)
          c.strokeStyle = warn ? '#b07a1c' : '#2f7fc0'
          c.stroke()
          c.beginPath()
          c.moveTo(0, -4.2 * fs)
          c.lineTo(0, 5.4 * fs)
          c.stroke()
          c.restore()
        }
      }
      // Boş kısım sabit ve soluk kalır. Son anda yalnız kalan süre yayı parlar.
      c.globalAlpha = 0.24
      c.beginPath()
      c.ellipse(x, y, r * 0.9, r, 0, 0, Math.PI * 2)
      c.strokeStyle = warn ? '#ffd36a' : '#9fd8ff'
      c.lineWidth = Math.max(1, this.scale * 0.7)
      c.stroke()
      c.globalAlpha = pulse
      c.beginPath()
      c.ellipse(x, y, r * 0.9, r, 0, 0, (p.fly / FLIGHT.time) * Math.PI * 2)
      c.lineWidth = Math.max(1.5, this.scale * (warn ? 1.4 : 1))
      c.stroke()
      c.restore()
    }
  }

  /** teyzenin balonu: beyaz, mürekkep hatlı, kuyruğu aşağı; çığlıkta büyük ve titrek */
  private auntBubble(x: number, y: number, text: string, loud: boolean) {
    const c = this.ctx
    const sc = this.scale
    const size = Math.round(sc * (loud ? 6.5 : 5.5))
    c.save()
    c.font = `800 ${size}px ${this.popFont()}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const w = c.measureText(text).width + sc * 6
    const h = size + sc * 4
    const jx = loud ? Math.sin(this.t * 60) * sc * 0.6 : 0
    c.translate(x + jx, y - h / 2)
    c.fillStyle = '#fffaf0'
    c.strokeStyle = '#1a1424'
    c.lineWidth = Math.max(1.5, sc * 0.7)
    c.beginPath()
    c.roundRect(-w / 2, -h / 2, w, h, h / 2)
    c.moveTo(-sc * 2, h / 2)
    c.lineTo(0, h / 2 + sc * 3)
    c.lineTo(sc * 2, h / 2)
    c.fill()
    c.stroke()
    c.fillStyle = loud ? '#d8342a' : '#1a1424'
    c.fillText(text, 0, 0)
    c.restore()
  }

  private drawCratesHD(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    for (const k of w.crates) {
      // buz bloğunu wonderDraw.ts çizer
      if (k.sunk > 0 || k.ice) continue
      const x = (k.x - cx) * sc
      const y = (k.y - cy) * sc
      if (x < -T * sc || x > this.W) continue
      const s = T * sc
      c.save()
      c.translate(x, y)
      c.lineJoin = 'round'
      c.fillStyle = '#b8824a'
      c.strokeStyle = '#5a3418'
      c.lineWidth = sc * 0.9
      c.beginPath()
      c.roundRect(sc * 0.6, sc * 0.6, s - sc * 1.2, s - sc * 1.2, sc * 1.8)
      c.fill()
      c.stroke()
      // sol üstten ışık, alt sağdan gölge
      c.fillStyle = 'rgba(255,236,200,0.28)'
      c.fillRect(sc * 1.4, sc * 1.4, s - sc * 2.8, sc * 1.6)
      c.fillStyle = 'rgba(40,20,30,0.22)'
      c.fillRect(sc * 1.4, s - sc * 3.4, s - sc * 2.8, sc * 2)
      // kuşaklar
      c.strokeStyle = '#7a4e24'
      c.lineWidth = sc * 1.3
      c.beginPath()
      c.moveTo(sc * 2.6, sc * 2.6)
      c.lineTo(s - sc * 2.6, s - sc * 2.6)
      c.moveTo(s - sc * 2.6, sc * 2.6)
      c.lineTo(sc * 2.6, s - sc * 2.6)
      c.stroke()
      c.restore()
    }
  }

  /** Boss ve canları: zeminin üstünde, oyuncunun arkasında. Uyanınca adı kısa süre başının üstünde yazar. */
  private say(kind: 'wake' | 'tired' | 'ouch', hold: number) {
    const en = this.lang === 'en'
    // boss hafızası: uyanışta ve dövüşün ilk yorgunluğunda kayda göre genel kalıp (ilk karşılaşmada şehrin kendi lafı)
    if (kind === 'wake') this.bossTiredSaid = false
    const ask = kind === 'wake' || (kind === 'tired' && !this.bossTiredSaid)
    if (kind === 'tired') this.bossTiredSaid = true
    const def = BOSSES[this.bossCity]
    const memo = ask ? memoryLine(kind as 'wake' | 'tired', this.bossMemo, en ? def.nameEn : def.name, en) : null
    this.bossSay = { text: memo ?? BOSS_LINES[this.bossCity][kind][en ? 1 : 0], at: this.t, hold }
  }

  /** Boss'un adı, sayacı ve sözü için ölçek: dikey telefonda dünya küçülünce yazı 9 px'e iniyor, satırları iç içe geçiyordu */
  private labelScale() {
    return Math.max(this.scale, 2.4 * this.dpr * this.wide)
  }

  /** Konuşma balonu: beyaz kâğıt, mürekkep hat, alt ucunda kuyruk; (x, y) kuyruğun ucu. */
  private bubble(text: string, x: number, y: number, k: number) {
    const c = this.ctx
    const sc = this.labelScale()
    const size = Math.round(sc * 5.2)
    c.font = `700 ${size}px ${this.popFont()}`
    const w = Math.min(this.W - sc * 4, c.measureText(text).width + sc * 7)
    const h = size + sc * 5
    // ekrandan taşmasın
    const bx = Math.min(this.W - w - sc * 2, Math.max(sc * 2, x - w * 0.3))
    const by = y - sc * 5 - h
    if (by < 0) return
    c.save()
    c.translate(x, y)
    c.scale(k, k)
    c.translate(-x, -y)
    c.lineJoin = 'round'
    c.lineWidth = Math.max(2, sc * 1.1)
    c.strokeStyle = '#22161f'
    c.fillStyle = '#fffaf0'
    c.beginPath()
    c.roundRect(bx, by, w, h, sc * 2.4)
    c.moveTo(x - sc * 2, by + h - 1)
    c.lineTo(x, y)
    c.lineTo(x + sc * 3, by + h - 1)
    c.stroke()
    c.fill()
    c.fillStyle = '#22161f'
    c.textAlign = 'left'
    c.textBaseline = 'middle'
    c.fillText(text, bx + sc * 3.5, by + h / 2 + sc * 0.3, w - sc * 7)
    c.restore()
  }

  /** Kovalamaca'nın Kangal'ı: ana tuvalde vektör; adımlar arası ara değerlenir (ışınlanmada değil) */
  private drawChaserHD(w: World, cx: number, cy: number, alpha: number) {
    const d = w.chaser!
    const jump = Math.abs(d.x - d.px) > 24 || Math.abs(d.y - d.py) > 24
    const x = jump ? d.x : d.px + (d.x - d.px) * alpha
    const y = jump ? d.y : d.py + (d.y - d.py) * alpha
    const sc = this.scale
    const sx = (x - cx) * sc
    const sy = (y - cy) * sc
    const W = this.W
    if (sx > -40 * sc && sx < W + 40 * sc) drawChaseDog(this.ctx, sx, sy, sc, this.t, d.facing < 0, d.state)
    // ekran dışındaysa kenarda işaret: yaklaştıkça kırmızılaşır ve atar (saate bağlı)
    if ((sx < 0 || sx > W) && d.state !== 'wait') {
      const c = this.ctx
      const left = sx < 0
      const near = Math.max(0, Math.min(1, 1 - (d.gap - 0.4) / 2.6))
      const r = (6 + near * 3 + (near > 0.6 ? Math.sin(this.t * 14) * 1.2 : 0)) * sc
      const ex = left ? r + 4 * sc : W - r - 4 * sc
      const ey = Math.max(r + 40 * sc, Math.min(this.H - r - 8 * sc, sy - 8 * sc))
      c.save()
      c.fillStyle = near > 0.6 ? cbc('#e5534b') : near > 0.3 ? cbc('#e8a33d') : '#f4f0e6'
      c.strokeStyle = '#1b1530'
      c.lineWidth = 1.5 * sc
      c.beginPath()
      c.arc(ex, ey, r, 0, Math.PI * 2)
      c.moveTo(ex + (left ? -r - 4 * sc : r + 4 * sc), ey)
      c.lineTo(ex + (left ? -r * 0.4 : r * 0.4), ey - r * 0.8)
      c.lineTo(ex + (left ? -r * 0.4 : r * 0.4), ey + r * 0.8)
      c.closePath()
      c.fill()
      c.stroke()
      drawChaseDog(c, ex, ey + r * 0.55, sc * 0.45, this.t, !left, 'run')
      c.restore()
    }
  }

  private drawBossHD(w: World, cx: number, cy: number) {
    // işaretin okunur hedefleri boss'un arkasında, yerde (bossFx.ts)
    for (const b of [w.boss, w.boss2]) if (b && (b.state === 'warn' || (b.state === 'attack' && (b.move === 'hop' || b.move === 'volley' || b.move === 'crush' || b.move === 'decoy' || b.move === 'squeeze' || b.move === 'snare' || (b.move === 'teleport' && b.hidden))))) drawBossCues(this.ctx, b, bossCues(b, w), cx, cy, this.scale, this.still ? 0 : this.t)
    for (const b of [w.boss, w.boss2]) if (b) drawBossAura(this.ctx, b, cx, cy, this.scale, this.still ? 0 : this.t, false)
    this.drawOneBoss(w.boss, this.bossCity, cx, cy, true)
    // Co-op Boss Kapışması: ikinci boss kendi şehrinin çizimiyle (konuşma balonu birincinin)
    if (w.boss2) this.drawOneBoss(w.boss2, this.bossCity2, cx, cy, false)
    for (const b of [w.boss, w.boss2]) if (b) drawBossAura(this.ctx, b, cx, cy, this.scale, this.still ? 0 : this.t, true)
    if (w.projectiles.length) drawBossShots(this.ctx, w.projectiles, cx, cy, this.scale, this.t, this.bossCity, CITY[this.city].accent, CITY[this.city].weather === 'snow')
  }

  private drawOneBoss(b: Boss | null, city: CityKey, cx: number, cy: number, main: boolean) {
    if (!b) return
    // İkizler: yazı gerçeğin değil üçünün ortasında durur, yerini ele vermez
    const twins = bossTwins(b)
    if (main) {
      if (b.state === 'tired' && this.bossWas !== 'tired' && !twins.length) this.say('tired', 1.8)
      this.bossWas = b.state
    }
    if (b.state === 'down' && b.timer > 1.4) return
    const c = this.ctx
    const sc = this.scale
    const bodyX = (b.x + b.w / 2 - cx) * sc
    const x = b.twinFrom && b.twinTo ? ((b.min + b.max + b.w) / 2 - cx) * sc : bodyX
    const y = (b.y + b.h - cy) * sc
    if (x < -200 * sc || x > this.W + 200 * sc) return
    const f = this.still || b.state === 'down' ? undefined : facingOf(b, b.dir > 0 ? 1 : -1, this.t, TURN_SEC.boss)
    for (const q of twins) drawTwin(c, city, b, (q.x + b.w / 2 - cx) * sc, y, sc, this.t, !this.light, this.still)
    drawBoss(c, city, b, bodyX, y, sc, this.t, !this.light, this.still, f)
    if (b.state === 'sleep' || b.state === 'down') return
    // canlar: dolu kalp kırmızı, giden kalp boş; ikizler varken çizilmez (ortadakinin sanılıyordu)
    // ikizlerde ortadaki eşin başına yapışmasın, üçünün ortak yazısı gibi dursun (elle oynanan Bern: sahte, gerçek sanıldı)
    const top = b.hidden ? (b.floor - 16 - cy) * sc : (b.y - (twins.length ? 21 : 12) - cy) * sc
    // ışınlanıp kaybolan boss'un canları boşlukta asılı kalmaz (elle oynanan Cenevre)
    const n = twins.length || (b.hidden && b.move === 'teleport') ? 0 : b.def.hp
    for (let i = 0; i < n; i++) {
      const hx = x + (i - (n - 1) / 2) * 7 * sc
      c.save()
      c.translate(hx, top)
      c.scale(sc * 0.3, sc * 0.3)
      c.beginPath()
      c.moveTo(0, 7)
      c.bezierCurveTo(-13, -2, -7, -11, 0, -4)
      c.bezierCurveTo(7, -11, 13, -2, 0, 7)
      c.closePath()
      c.fillStyle = i < b.hp ? '#e23a3a' : 'rgba(30,20,40,0.55)'
      c.fill()
      c.strokeStyle = '#22161f'
      c.lineWidth = 3
      c.lineJoin = 'round'
      c.stroke()
      c.restore()
    }
    // söz ve etiket yolcunun üstüne çizilir: kirişte duran yolcu "Uyandı, Çekil!" yazısını örtüyordu (Paro, elle oynandı)
    this.bossTalk.push(() => this.drawBossTalk(b, x, top, main))
  }

  private bossTalk: (() => void)[] = []
  private bossTagA = 1
  /** boss'un etiketi ve sözü (`x`, `top`: tuval pikseli) */
  private drawBossTalk(b: Boss, x: number, top: number, main: boolean) {
    const c = this.ctx
    const sc = this.scale
    // Çifte arenada iki etiket birbirinin üzerine binebilir. Saldırıda yalnız işaret ve canlar kalır.
    const age = this.t - this.bossWoke
    const waking = age < 3 && !this.world?.boss2 && (b.state === 'intro' || b.state === 'move')
    const tired = b.state === 'tired' && !b.hidden
    // Kalkan havadayken ne yapılacağı boss'un üstünde yazar (21 Aralık 2026, kullanıcı: "yukarı çıkınca nasıl öleceğini
    // anlamıyorum"): boss plakanın yanında asılıdır; basılınca yere çöker ve "Şimdi Bas!" gelir
    const guard = !waking && !tired && b.shield && b.move === 'shield' && !b.hidden
    // ayılırken yanında duran yolcu uyarılır; gövde `soft` bitince yakar
    // son kademe iki kez ışınlanır: kaçıncısı olduğu yazar, ilkinden sonra üstüne koşulmaz (elle oynanan Kanazawa, Cenevre)
    const port = !waking && b.move === 'teleport' && b.def.tier === 3 && !b.hidden && (b.state === 'warn' || b.state === 'attack')
    const rising = !waking && !b.hidden && !b.twinFrom && ((b.state === 'hurt' && b.timer < 0.4) || !!b.soft)
    // "Uyandı, Çekil!" kaçma anıdır: vuruşun kutlaması altında kalmaz (elle oynanan Agra)
    if (rising && this.pops.length) this.pops = this.pops.filter((q) => !q.big || q.follow)
    let up = sc * 6
    if ((waking || tired || guard || rising || port) && x >= 0 && x <= this.W) {
      const en = this.lang === 'en'
      const left = Math.max(0, b.timer)
      // inişin dalgası daha yoldayken "Şimdi Bas!" demek oyuncuyu dalganın üstüne yolluyordu (26 Aralık 2026, elle oynanan Atina)
      const wave = tired && !b.twinFrom && !!this.world?.projectiles.some((q) => (q.kind === 'wave' && (this.world!.player.x - q.x) * q.vx > 0) || (!q.kind && q.g === BOSS.waveG))
      // havada kalan top da öyle: yazıya güvenip koşan oyuncu gölgesindeki topa değdi (Guanajuato, 27 Aralık 2026)
      const ball = tired && !wave && !!this.world?.projectiles.some((q) => q.land !== undefined && q.kind !== 'minion' && q.kind !== 'back' && q.kind !== 'thrown')
      const label = rising ? (en ? 'It’s Up, Move!' : 'Uyandı, Çekil!') : ball ? (en ? 'Mind the Ball!' : 'Topa Dikkat!') : wave ? (en ? 'Jump the Wave!' : 'Dalgayı Atla!') : tired ? (b.twinFrom ? (en ? 'Find the Shadow!' : 'Gölgesi Olana Bas!') : en ? 'Stomp Now!' : 'Şimdi Bas!') : guard ? (en ? 'Step on the Plate!' : 'Plakaya Bas!') : port ? (b.state === 'attack' ? `${en ? 'Jump the Wave!' : 'Dalgayı Atla!'} ${b.n}/2` : `${en ? 'Leave the Ring!' : 'Halkadan Çekil!'} ${Math.min(2, b.n + 1)}/2`) : en ? b.def.nameEn : b.def.name
      const badge = waking ? memoBadge(this.bossMemo, en) : null
      const portrait = waking && this.bossPortrait?.ready ? this.bossPortrait.image : null
      const ls = this.labelScale()
      const face = portrait ? ls * 14 : 0
      const font = `700 ${Math.max(10, Math.round(ls * 5.8))}px ${this.popFont()}`
      const small = `700 ${Math.max(9, Math.round(ls * 4.5))}px ${this.popFont()}`
      c.save()
      c.font = font
      let textWidth = c.measureText(label).width + (tired ? ls * 14 : 0)
      if (badge) {
        c.font = small
        textWidth = Math.max(textWidth, c.measureText(badge).width)
      }
      const width = Math.min(this.W - 6 * ls, textWidth + 7 * ls + face)
      const height = (tired ? 13 : portrait || badge ? 16 : 10) * ls
      const bx = Math.max(ls * 3, Math.min(x - width / 2, this.W - width - 3 * ls))
      const above = top - ls * 5 - height
      // uçan boss tepedeyken ad etiketi üstteki "İşareti Gör" kartlarının altında kalmaz: boss'un altına iner
      const cards = waking && this.coachBottom ? this.coachBottom * this.H + 2 * ls : 0
      // boss tepedeyken (kalkanla asılı, yorgun, ayılırken) söz üst göstergenin altında kaybolmaz: o da boss'un altına iner
      const bar = !waking && above < 64 * this.wide * (this.canvas.height / Math.max(1, this.surface?.[1] ?? this.canvas.height))
      const low = bar || (cards > 0 && above < cards + 14 * ls)
      const by = low ? Math.max(cards, top + b.h * sc + 14 * ls) : above
      if (by >= 0) {
        if (!low) up = height + ls * 6
        // üstüne basmaya gelen yolcu yazının arkasında kaybolmaz: örtünce yazı saydamlaşır (elle oynanan Mérida ve Bogotá)
        const pl = this.world?.player
        const px = pl ? x + (pl.x + pl.w / 2 - b.x - b.w / 2) * sc : 0
        const py = pl ? top + (pl.y + pl.h / 2 - b.y) * sc : 0
        const near = 12 * sc
        // "Tam İsabet!" boss'u yorduğu anda doğar: "Şimdi Bas!" kutusunun üstüne çıkar (elle oynanan Şian)
        if (tired && !low) {
          const roof = b.y - 12 + (by - top) / sc - 3
          for (const q of this.pops) if (!q.follow && Math.abs(q.x - b.x - b.w / 2) < 70) q.y = Math.min(q.y, roof + (q.max - q.life) * 16)
        }
        const over = !!pl && !waking && px > bx - near && px < bx + width + near && py > by - near && py < by + height + near
        this.bossTagA = approach(this.bossTagA, over ? 0.3 : 1, this.frameDt, 0.0005)
        c.globalAlpha = waking ? Math.min(1, (3 - age) * 2) : this.bossTagA
        c.beginPath()
        c.roundRect(bx, by, width, height, 3 * ls)
        c.fillStyle = 'rgba(18,23,40,0.94)'
        c.fill()
        c.strokeStyle = rising ? cbc('#ff7965') : tired ? '#ffdc84' : guard ? '#7ad8ff' : '#b58856'
        c.lineWidth = Math.max(1, ls * 0.45)
        c.stroke()
        if (portrait) {
          c.save()
          c.beginPath()
          c.roundRect(bx + ls, by + ls, face, face, ls * 2.4)
          c.clip()
          c.imageSmoothingEnabled = true
          c.drawImage(portrait, bx + ls, by + ls, face, face)
          c.restore()
        }
        const tx = bx + ls * 3.5 + face
        const span = width - ls * 7 - face
        c.textAlign = 'left'
        c.textBaseline = 'middle'
        c.font = font
        c.fillStyle = guard ? '#cfefff' : '#ffdc84'
        c.fillText(label, tx, by + height / 2 - (tired ? 1.5 : badge ? 2.5 : 0) * ls, span - (tired ? 14 * ls : 0))
        if (badge) {
          c.font = small
          c.fillStyle = '#ffefd9'
          c.fillText(badge, tx, by + height * 0.72, span)
        }
        if (tired) {
          const k = b.span ? Math.min(1, left / b.span) : 1
          const bar = by + height - ls * 3.4
          c.fillStyle = '#47536b'
          c.fillRect(tx, bar, span, 1.65 * ls)
          c.fillStyle = k > 0.25 ? '#ffdc84' : cbc('#ff7965')
          c.fillRect(tx, bar, span * k, 1.65 * ls)
          c.textAlign = 'right'
          c.fillText((Math.ceil(left * 10) / 10).toFixed(1), tx + span, by + ls * 5, ls * 12)
        }
      }
      c.restore()
    }
    const s = this.bossSay
    // "Öfke Evresi!" ve "Bir tane daha!" okunurken sözü bekler: üst üste binmesinler (elle oynanan Harbin)
    const loud = this.pops.some((q) => q.big && !q.follow)
    // tepesine zıplayan yolcuyu balon örtmez: söz hemen söner (elle oynanan Hanoi)
    const hp = this.world?.player
    if (s && hp && b.state === 'tired' && !hp.grounded && hp.y < b.y && Math.abs(hp.x + hp.w / 2 - b.x - b.w / 2) < 60) s.hold = Math.min(s.hold, this.t - s.at + 0.12)
    if (main && s && !loud && this.t - s.at < s.hold && !b.hidden && b.state !== 'warn' && b.state !== 'attack') {
      const age = this.t - s.at
      const k = Math.min(1, age / 0.12) * Math.min(1, (s.hold - age) / 0.15)
      this.bubble(s.text, x + b.w * sc * 0.25, top - up, k)
    }
  }

  /**
   * Van Gölü'nün canavarı (süs, zararsız): her geniş su yüzeyinde ~11 sn'lik turla ortaya çıkar, üç hörgüç ve başıyla
   * yüzeyde süzülür, göz kırpar, sonra batar. Vektör, mürekkep hatlı; suyun altındaki yarısını su katmanı örter.
   */
  private drawLakeMonster(cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    // canavarın boyu: karakterden iri, gölün sahibi
    const zs = sc * 1.6
    for (const [i, r] of this.lakeRuns.entries()) {
      const span = r.x1 - r.x0
      if ((r.x1 - cx) * sc < -40 * sc || (r.x0 - cx) * sc > this.W + 40 * sc) continue
      const period = 11
      const u = ((this.t + i * 3.7) % period) / period
      // yükselip batma: turun ortasında tam yüzeyde, uçlarda su altında
      const rise = Math.max(0, Math.sin(u * Math.PI)) ** 0.6
      if (rise < 0.04) continue
      const dir = Math.floor((this.t + i * 3.7) / period) % 2 ? -1 : 1
      const len = Math.min(96, span * 0.8)
      const lead = r.x0 + 8 + (span - 16 - len) * (dir > 0 ? u : 1 - u) + (dir > 0 ? len : 0)
      const y = (r.y - cy) * sc
      const body = '#2f7a6a'
      const dark = '#1f5a4e'
      c.save()
      c.lineJoin = 'round'
      c.lineWidth = Math.max(1.5, sc * 0.9)
      c.strokeStyle = '#120f1a'
      // üç hörgüç: baştan kuyruğa küçülür, dalga gibi sırayla iner kalkar
      for (let k = 0; k < 3; k++) {
        const hx = (lead - dir * (24 + k * 22) - cx) * sc
        const h = (7 - k * 1.4) * zs * rise * (0.75 + 0.25 * Math.sin(this.t * 3 + k * 1.3))
        const rw = (6 - k) * zs
        c.beginPath()
        c.ellipse(hx, y + zs, rw, h, 0, Math.PI, 0)
        c.fillStyle = k % 2 ? dark : body
        c.fill()
        c.stroke()
        // sırt dikeni
        c.beginPath()
        c.moveTo(hx - rw * 0.3, y + zs - h * 0.9)
        c.lineTo(hx, y + zs - h - zs * 2 * rise)
        c.lineTo(hx + rw * 0.3, y + zs - h * 0.9)
        c.fillStyle = '#e0b84a'
        c.fill()
        c.stroke()
      }
      // baş: boyun yayı + yuvarlak kafa, göz ve burun deliği
      const nx = (lead - cx) * sc
      const nh = 11 * zs * rise
      c.beginPath()
      c.moveTo(nx - dir * 5 * zs, y + zs)
      c.quadraticCurveTo(nx - dir * 4 * zs, y - nh, nx + dir * 2 * zs, y - nh)
      c.lineTo(nx + dir * 2 * zs, y - nh + 4 * zs)
      c.quadraticCurveTo(nx, y - nh * 0.4, nx + dir * zs, y + zs)
      c.closePath()
      c.fillStyle = body
      c.fill()
      c.stroke()
      c.beginPath()
      c.ellipse(nx + dir * 4 * zs, y - nh + zs, 5 * zs, 3.6 * zs, 0, 0, Math.PI * 2)
      c.fillStyle = body
      c.fill()
      c.stroke()
      // göz: arada bir kırpar
      const blink = (this.t * 0.9 + i) % 3 < 0.12
      c.beginPath()
      c.ellipse(nx + dir * 4.5 * zs, y - nh, 1.7 * zs, blink ? 0.3 * zs : 1.7 * zs, 0, 0, Math.PI * 2)
      c.fillStyle = '#fff6d8'
      c.fill()
      c.stroke()
      if (!blink) {
        c.beginPath()
        c.arc(nx + dir * 5.1 * zs, y - nh, 0.8 * zs, 0, Math.PI * 2)
        c.fillStyle = '#120f1a'
        c.fill()
      }
      c.fillStyle = dark
      c.beginPath()
      c.arc(nx + dir * 8 * zs, y - nh + 1.6 * zs, 0.5 * zs, 0, Math.PI * 2)
      c.fill()
      c.restore()
    }
  }

  /** nefes uyarısında bir kez atan nabız (1 → 0) */
  private breathPulse = 0

  /**
   * Nefes göstergesi: derin suda başın üstünde kabarcık simgeli bir çubuk; nefes azaldıkça boşalır. Son 2,5 saniyede
   * kızarır, yanıp söner, kabarcığın içinde kalan saniye yazar ve ekranın kenarı koyu maviyle nabız gibi atar.
   * Altı küçük boncuk telefonda okunmuyordu: boğulma "neden öldüm" diye şaşırtıyordu.
   */
  /** Kolaylık: dash hakkı halkası: hak varken dolu turkuaz, yokken içi boş soluk; renge ek olarak biçimle de ayrışır */
  private drawDashMeter(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    for (const p of [w.player, w.partner]) {
      if (!p || p.dead || p.dashTime > 0) continue
      const x = (p.x + p.w / 2 - cx) * sc
      const y = (p.y - 7 - cy) * sc
      const r = 2.1 * sc
      c.save()
      c.lineWidth = Math.max(1.5, sc * 0.7)
      c.strokeStyle = '#120f1a'
      c.beginPath()
      c.arc(x, y, r + c.lineWidth * 0.5, 0, Math.PI * 2)
      c.stroke()
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      if (w.dashReady(p)) {
        c.fillStyle = '#7fe8d6'
        c.fill()
      } else {
        c.strokeStyle = 'rgba(160,172,196,0.85)'
        c.stroke()
      }
      c.restore()
    }
  }

  /** Elmas doluyken hak var. Adımın izi basılan noktada, ikinci dash'in halkaları çıkışta kalır. */
  private drawPower(p: Player, power: 'step' | 'echo', cx: number, cy: number) {
    if (p.dead) return
    const c = this.ctx
    const sc = this.scale
    const step = power === 'step'
    const color = step ? '#ffdc84' : '#80f1e1'
    c.save()
    c.scale(sc, sc)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    const x = p.x + p.w / 2 - cx
    const y = p.y + p.h - HERO_SIZE - 6 - cy
    c.beginPath()
    c.moveTo(x, y - 3.1)
    c.lineTo(x + 2.5, y)
    c.lineTo(x, y + 3.1)
    c.lineTo(x - 2.5, y)
    c.closePath()
    c.lineWidth = 1.8
    c.strokeStyle = '#131d30'
    c.stroke()
    c.fillStyle = p.powerReady ? color : '#17243d'
    c.fill()
    if (!p.powerReady) {
      c.strokeStyle = color
      c.lineWidth = 0.65
      c.stroke()
    }
    if (p.powerPulse > 0 && !this.still) {
      const t = 1 - p.powerPulse / POWER_PULSE
      const r = 1 - (1 - t) ** 3
      c.translate(p.powerX - cx, p.powerY - cy - (step ? 0 : 12))
      if (!step) c.rotate(Math.atan2(p.dashDir[1], p.dashDir[0]))
      c.globalAlpha = 1 - t * t
      c.lineWidth = 1.6 - t
      c.strokeStyle = color
      c.beginPath()
      if (step) {
        c.ellipse(0, 0, 5 + 11 * r, 1 + 2 * r, 0, 0, Math.PI * 2)
        for (let side = -1; side <= 1; side += 2) {
          c.moveTo(4 * side, 0)
          c.quadraticCurveTo(14 * side, 0, (10 + 9 * r) * side, -9 * r)
          c.lineTo((8 + 5 * r) * side, -3 * r)
        }
      } else {
        c.ellipse(0, 0, 2 + 3 * r, 6 + 10 * r, 0, 0, Math.PI * 2)
        c.moveTo(8 + 6 * r, 0)
        c.ellipse(6 + 6 * r, 0, 2, 4 + 7 * r, 0, 0, Math.PI * 2)
      }
      c.stroke()
      if (this.tier === 2) {
        c.fillStyle = '#fff8df'
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4
          c.fillRect(Math.cos(a) * (6 + 15 * r), Math.sin(a) * (6 + 11 * r), 1.4, 1.4)
        }
      }
    }
    c.restore()
  }

  private drawBreath(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    this.breathPulse = Math.max(0, this.breathPulse - this.frameDt * 2.5)
    for (const p of [w.player, w.partner]) {
      if (!p || p.dead || p.air >= AIR.max) continue
      const frac = Math.max(0, p.air / AIR.max)
      const warn = p.air < AIR.warn
      const blink = warn && Math.sin(this.t * 14) > 0
      const r = 4.2 * sc
      const bw = 20 * sc
      const bh = 4.6 * sc
      const mx = (p.x + p.w / 2 - cx) * sc
      const my = (p.y - 17 - cy) * sc
      const k = warn ? 1.08 + Math.sin(this.t * 10) * 0.05 + this.breathPulse * 0.25 : 1 + this.breathPulse * 0.15
      const lw = Math.max(1.5, sc * 0.75)
      c.save()
      c.translate(mx, my)
      c.scale(k, k)
      const x0 = -(bw + r * 2 + sc) / 2
      // çubuk: koyu yuva, içinde dolum
      c.lineWidth = lw
      c.strokeStyle = '#120f1a'
      c.fillStyle = 'rgba(18,15,26,0.78)'
      c.beginPath()
      c.roundRect(x0 + r * 1.4, -bh / 2, bw + r * 0.6, bh, bh / 2)
      c.fill()
      c.stroke()
      const inner = (bw - sc) * frac
      if (inner > 0.5) {
        c.fillStyle = warn ? (blink ? cbc('#ffb0a4') : cbc('#ff5f52')) : frac < 0.6 ? '#ffd36a' : '#8fe8ff'
        c.beginPath()
        c.roundRect(x0 + r * 2 + sc * 0.2, -bh / 2 + sc * 0.9, inner, bh - sc * 1.8, (bh - sc * 1.8) / 2)
        c.fill()
      }
      // kabarcık simgesi: son saniyelerde içinde kalan saniye
      c.beginPath()
      c.arc(x0 + r, 0, r, 0, Math.PI * 2)
      c.fillStyle = warn ? (blink ? cbc('#ffd4cc') : cbc('#ff8a7c')) : '#cdf3ff'
      c.fill()
      c.stroke()
      if (warn) {
        c.fillStyle = '#120f1a'
        c.font = `800 ${Math.round(r * 1.5)}px ${this.popFont()}`
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(String(Math.max(1, Math.ceil(p.air))), x0 + r, r * 0.08)
      } else {
        c.fillStyle = 'rgba(255,255,255,0.9)'
        c.beginPath()
        c.arc(x0 + r * 0.7, -r * 0.35, r * 0.28, 0, Math.PI * 2)
        c.fill()
      }
      c.restore()
      // ekranın kenarı: nefes azaldıkça koyulaşan, nabız gibi atan mavi (yalnız 1. oyuncu; dört ince şerit, tam ekran katman değil)
      if (warn && p === w.player) {
        const a = (0.25 + (1 - p.air / AIR.warn) * 0.45) * (0.7 + 0.3 * Math.sin(this.t * 7)) + this.breathPulse * 0.15
        const W = this.W
        const H = this.H
        const d = Math.min(W, H) * 0.16
        const edge = (x: number, y: number, ww: number, hh: number, gx0: number, gy0: number, gx1: number, gy1: number) => {
          const g = c.createLinearGradient(gx0, gy0, gx1, gy1)
          g.addColorStop(0, `rgba(8,22,58,${a.toFixed(3)})`)
          g.addColorStop(1, 'rgba(8,22,58,0)')
          c.fillStyle = g
          c.fillRect(x, y, ww, hh)
        }
        c.save()
        this.view(1, 0, 0, 1, 0, 0)
        edge(0, 0, W, d, 0, 0, 0, d)
        edge(0, H - d, W, d, 0, H, 0, H - d)
        edge(0, 0, d, H, 0, 0, d, 0)
        edge(W - d, 0, d, H, W, 0, W - d, 0)
        c.restore()
      }
    }
  }

  /** dans ışığı: `front` kapalıyken yolcunun arkasındaki küre ve huzmeler, açıkken yolcunun üstüne düşen renk (discoLight.ts) */
  private drawDiscoHD(hdX: number, hdY: number, front: boolean) {
    const d = this.disco
    if (d.k <= 0) return
    const c = this.ctx
    c.save()
    this.view(this.scale, 0, 0, this.scale, -Math.round(hdX * this.scale), -Math.round(hdY * this.scale))
    drawDisco(c, d.x, d.y, HERO_SIZE, d.t, (d.t * BPM) / 60, smooth01(d.k), front, this.tier > 0)
    c.restore()
  }

  /** Karakterler büyütülmüş ana tuvalde, ekran çözünürlüğünde: oyun dünyası piksel, karakter elle çizilmiş */
  /**
   * Elde taşınan şemsiye, ateş ve altın: yolcudan önce, elin çizildiği noktaya basılır; parmaklar sapın üstünde kalır (29 Aralık 2026,
   * kullanıcı: "şemsiye tam elde durmuyor"). Kolu `heldInto` uzatır.
   */
  private drawHeld(w: World, cx: number, cy: number) {
    for (const p of [w.player, w.partner]) {
      if (!p || p.dead || (p.flame <= 0 && p.brolly <= 0 && !p.load)) continue
      const h = this.heroes.find((q) => (p === w.player ? q.self : q.rim === 'partner'))
      const a = this.anims.get(p)
      if (!h || !a) continue
      const dir = h.flip ? -1 : 1
      const far = this.gripAt(h, 0)
      const near = this.gripAt(h, 1)
      this.inWorld(w, cx, cy, (c, f) => {
        if (p.load) {
          // tutunurken ya da suda eller serbest kalır, altın başın üstünde durur
          const k = Math.min(a.upK, a.farK)
          const at = (i: 0 | 1, rest: number) => rest + ((near[i] + far[i]) / 2 - rest) * k
          drawHeldGold(c, at(0, h.x), at(1, h.y - (h.size ?? HERO_SIZE)))
        }
        if (p.brolly > 0 && !p.ride) drawHeldUmbrella(c, near[0], near[1], dir, a.upK * a.roomK, this.still ? 0 : p.vx / PHYS.run)
        if (p.flame > 0) drawTorch(c, p, f, near[0], near[1], dir)
      })
    }
  }

  /** `i` elinin (0 uzak, 1 yakın) dünyadaki yeri: poz, gövde eğimi, ölçek ve dönüşlerle */
  private gripAt(h: HeroDraw, i: 0 | 1): [number, number] {
    const q = handPos(h.pose)[i]
    const u = (h.size ?? HERO_SIZE) / 100
    const tilt = h.pose.tilt ?? 0
    // gövde kalçadan eğilir (çizim biriminde -44)
    const up = q.y + 44
    const lx = q.x * Math.cos(tilt) - up * Math.sin(tilt)
    const ly = -44 + up * Math.cos(tilt) + q.x * Math.sin(tilt)
    let x = lx * u * h.sx * (1 - (h.yaw ?? 0)) * (h.flip ? -1 : 1)
    let y = ly * u * h.sy
    const spin = (r: number, pivot: number) => {
      const s = Math.sin(r)
      const k = Math.cos(r)
      const dy = y + pivot
      ;[x, y] = [x * k - dy * s, x * s + dy * k - pivot]
    }
    if (h.rot) spin(h.flip ? -h.rot : h.rot, h.pivot ?? 0)
    if (h.turn) spin(h.turn, h.axis ?? 0)
    return [h.x + x, h.y + y]
  }

  private drawHeroes(cx: number, cy: number) {
    // Duran şehir insanlarından bu karede yalnız en bayatı yeniden boyanır (`NPC_REPAINTS`); öbürleri hazır görüntüden basılır
    this.npcFresh.length = 0
    // Kadrajın dışındaki şehir insanı ne boyanır ne basılır: eskiden bölümdeki herkes her kare işleniyordu
    const half = NPC_SIZE
    const right = cx + this.W / this.scale + half
    const low = cy + this.H / this.scale + half * 1.4
    let kept = 0
    for (const h of this.heroes) if (h.cache === undefined || (h.x > cx - half && h.x < right && h.y > cy - half && h.y < low)) this.heroes[kept++] = h
    this.heroes.length = kept
    const every = this.tier === 2 ? NPC_REFRESH.rich : NPC_REFRESH.basic
    for (const h of this.heroes) {
      if (h.cache === undefined) continue
      const e = this.npcCache.get(h.cache)
      const age = !e || e.at > this.t ? Infinity : this.t - e.at
      if (!e || e.flip !== h.flip || e.yaw !== h.yaw || e.px !== (h.size ?? HERO_SIZE) * this.scale) this.npcFresh.push(h.cache)
      else if (age > every) this.npcStale.push([h.cache, age])
    }
    this.npcStale.sort((a, b) => b[1] - a[1])
    for (let i = 0; i < this.npcStale.length && i < NPC_REPAINTS; i++) this.npcFresh.push(this.npcStale[i][0])
    this.npcStale.length = 0
    for (const h of this.heroes) {
      if (h.cache !== undefined) {
        this.drawCached(h, cx, cy, this.npcFresh.includes(h.cache))
        continue
      }
      this.drawScratch(h, cx, cy)
    }
    this.heroes.length = 0
  }

  /** bu karede yeniden boyanacak şehir insanları ve bayat olanlar (yaşıyla): kare başına ayırma yapılmasın diye kalıcı */
  private npcFresh: number[] = []
  private npcStale: [number, number][] = []

  /** karakterlerin ara tuvalleri (sırayla kullanılır) */
  private scratch: HTMLCanvasElement[] = []
  private scratchN = 0

  /**
   * Karakter önce kendi boyunda küçük bir ara tuvale çizilir, sonra tek seferde basılır. Boyalı fırça şekil başına
   * kırpma yapar; kırpma büyük ana tuval üzerinde pahalıdır (yazılımla boyayan tarayıcıda tek karakter ~8 ms tutuyordu,
   * verify-perf), küçük tuvalde ucuzdur. Dönüş (yüzme, telde salınma) ara tuvalin içinde yapılır.
   */
  /** oyuncunun bu karede çizilen resmi ve yeri: ışık örtüsünün üstüne yarı saydam bir kez daha basılır (`HERO_CLEAR`) */
  private clearHero: { cv: HTMLCanvasElement; x: number; y: number } | null = null
  private drawScratch(h: HeroDraw, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    let cv = this.scratch[this.scratchN % 3]
    if (!cv) cv = this.scratch[this.scratchN % 3] = document.createElement('canvas')
    this.scratchN++
    const oy = this.paintHero(h, cv)
    if (h.tint) {
      const g = cv.getContext('2d')!
      g.globalCompositeOperation = 'source-atop'
      g.fillStyle = h.tint
      g.fillRect(0, 0, cv.width, cv.height)
      g.globalCompositeOperation = 'source-over'
    }
    // hayalet koşu soluk (saydam, gri atkı): canvas filter kullanılmaz (kare kaçırtır)
    c.globalAlpha = h.alpha
    const x = Math.round((h.x - cx) * sc - cv.width / 2)
    const y = Math.round((h.y - cy) * sc - oy)
    c.drawImage(cv, x, y)
    if (h.self) this.clearHero = { cv, x, y }
    c.globalAlpha = 1
  }

  /** karakteri kendi boyundaki tuvale çizer (ayak tabanı tuvalin ortasında, dönen ayak çizgisi); ayak çizgisini döndürür */
  private paintHero(h: HeroDraw, cv: HTMLCanvasElement) {
    const sc = this.scale
    const px = (h.size ?? HERO_SIZE) * sc
    // ellerinden dönen gövde (jimnastik çubuğu) tam tur atar: tuval avuçların çevresinde her yöne yeter
    const hand = (h.pivot ?? 0) * sc
    const round = hand > px && Math.abs(h.rot ?? 0) > 0.9
    const W = Math.ceil(px * (round ? 3 : 2))
    const H = W
    // baş aşağı çizilen gövde ayaktan aşağı uzar: ayak çizgisi tuvalde yukarı alınır
    const over = h.sy < 0
    const oy = Math.round(round ? H / 2 + hand : px * (over ? 0.55 : h.turn ? 1.2 : 1.45))
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    } else cv.getContext('2d')!.clearRect(0, 0, W, H)
    const g = cv.getContext('2d')!
    g.save()
    if (h.turn) {
      const py = oy - (h.axis ?? 0) * sc
      g.translate(W / 2, py)
      g.rotate(h.turn)
      g.translate(-W / 2, -py)
    }
    if (h.rot) {
      const py = oy - (h.pivot ?? 0) * sc
      g.translate(W / 2, py)
      g.rotate(h.flip ? -h.rot : h.rot)
      g.translate(-W / 2, -py)
    }
    const o = this.heroOpts
    o.part = 'body'
    o.moving = h.moving
    o.sx = h.sx * HERO_WIDE
    o.sy = h.sy
    o.scarf = h.scarf
    o.scarfS = h.scarfS
    o.acc = h.acc
    o.flow = h.flow
    o.yaw = h.yaw
    o.chain = h.chain
    drawHero(g, h.look, h.pose, W / 2, oy, px, h.flip, this.t, o)
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    this.paintRimLite(g, cv, W, H, px, over || h.turn ? null : oy, h.rim ? RIM[h.rim] : RIM.light, !h.rot && (h.flow ?? 0) < 1.1)
    g.restore()
    if (h.pose.ground) {
      // yer gölgesi en altta: ışık ve kenar hattı ona binmez (binince ayağın altında parlayan bir altlık duruyordu)
      g.globalCompositeOperation = 'destination-over'
      o.part = 'shadow'
      drawHero(g, h.look, h.pose, W / 2, oy, px, h.flip, this.t, o)
    }
    g.restore()
    return oy
  }
  /** drawHero ayarları: kare başına nesne ayrılmaz */
  private heroOpts: NonNullable<Parameters<typeof drawHero>[8]> = {}

  /** silüet, halka ve iç ışık tuvalleri */
  private rimLite: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] | null = null

  /**
   * Gövdenin tek ışığı ve çevreden ayrımı (22 Aralık 2026, kullanıcı: "karakter kâğıt gibi hissetmesin"). Parçalar ayrı ayrı boyanır,
   * burada bütün figür tek hacim olarak ışık alır: sağ alt kenar boyunca içeride serin çekirdek gölge, sol üst kenarda
   * içeride ılık kenar ışığı, üstüne baştan ayağa sönen ortak ışık (`formLight`). Dışarıda yalnız ince soluk hat ve yumuşak koyu hale
   * kalır; kalın dış hat figürü makasla kesilmiş çıkartma gibi gösteriyordu. `filter` ve gradyan yok. Silüet zengin kademede tam
   * çözünürlüktedir (28 Aralık 2026, kullanıcı: "çok daha net olsun, puslu gibi olmasın": yarım silüet büyüyünce karakterin çevresinde
   * bulanık bir hale kalıyordu), öbür kademelerde ucuz olsun diye yarım. Işık ekran uzayındadır: gövde dönse, takla atsa da sol üstten gelir.
   */
  private paintRimLite(g: CanvasRenderingContext2D, cv: HTMLCanvasElement, W: number, H: number, px: number, oy: number | null, light: string, tight: boolean) {
    // dik duran gövdenin kutusu dardır; yatan ya da dönen gövde (dash, takla, yüzme) geniş kutuyu ister
    const side = px * (tight ? 0.6 : 0.72)
    const x0 = Math.max(0, Math.floor(W / 2 - side))
    const y0 = oy === null ? 0 : Math.max(0, Math.floor(oy - px * 1.28))
    const w = Math.min(W, Math.ceil(W / 2 + side)) - x0
    const h = oy === null ? H : Math.min(H, Math.ceil(oy + px * (tight ? 0.12 : 0.3))) - y0
    const half = this.tier === 2 ? 1 : 2
    const hw = Math.ceil(w / half)
    const hh = Math.ceil(h / half)
    const r = Math.max(1, (RIM.w * this.scale) / half)
    const pad = Math.ceil(r * 2.5)
    const [sil, ring, form] = (this.rimLite ??= [document.createElement('canvas'), document.createElement('canvas'), document.createElement('canvas')])
    // Tuvaller tam bu boyda olmalı, büyükse küçülür: kaydırılmış kopyalar (`drawImage(sil, dx, dy)`) tuvalin tamamını basar.
    // Eskiden yalnız büyüyordu; çözünürlük düşünce (kalite ayarı ölçeği 5'ten 3'e indirince) temizlenen bölgenin dışında eski
    // büyük silüetin koyu boyası kalıyor, sola/yukarı kaydırılan kopya onu halkanın sağ ve alt kenarına taşıyordu: karakterle
    // birlikte gezen sabit, siyah bir L çizgisi (19 Aralık 2026, kamera kareleri)
    for (const c of [sil, ring, form]) sizeExact(c, hw + pad * 2, hh + pad * 2)
    const a = sil.getContext('2d')!
    const b = ring.getContext('2d')!
    const f = form.getContext('2d')!
    const cw = hw + pad * 2
    const ch = hh + pad * 2
    for (const q of [a, b, f]) q.clearRect(0, 0, cw, ch)
    a.drawImage(cv, x0, y0, w, h, pad, pad, hw, hh)
    a.globalCompositeOperation = 'source-atop'
    /** içerideki hilal: silüetten kaydırılmış kopyası çıkınca ışığa yakın (ya da uzak) kenar kalır */
    const crescent = (q: CanvasRenderingContext2D, wide: number, alpha: number, steps = 1) => {
      q.globalAlpha = alpha
      q.drawImage(sil, 0, 0)
      q.globalCompositeOperation = 'destination-out'
      // `steps` kademede söner: tek kademenin keskin sınırı yüzün ortasından geçen koyu bir kama gibi duruyordu (29 Aralık 2026)
      for (let i = steps; i > 0; i--) {
        const d = ((wide * i) / steps) * (px / (100 * half))
        q.globalAlpha = 1 / i
        q.drawImage(sil, Math.round(d), Math.round(d * 0.8))
      }
      q.globalAlpha = 1
      q.globalCompositeOperation = 'source-over'
    }
    // ılık boya: dışta ince hat (halka), içte kenar ışığı
    a.fillStyle = light
    a.fillRect(0, 0, cw, ch)
    b.globalAlpha = RIM.lightA
    b.drawImage(sil, Math.round(-0.6 * r), Math.round(-0.6 * r))
    // küçük çizimde (düşük yoğunluk) hilal piksele yuvarlanınca göreli genişler: saçı ve yüzü soldurmasın diye hafifler
    crescent(f, half === 1 ? 0.9 : 1.7, 0.5 * Math.min(1, px / 190))
    // koyu boya: dışta yumuşak hale, içte serin çekirdek gölge
    a.fillStyle = RIM.dark
    a.fillRect(0, 0, cw, ch)
    a.globalCompositeOperation = 'source-over'
    b.globalCompositeOperation = 'destination-over'
    b.globalAlpha = RIM.darkA
    for (const [dx, dy] of RIM_DIAG) b.drawImage(sil, Math.round(dx * r * RIM.darkW), Math.round(dy * r * RIM.darkW))
    b.globalAlpha = 1
    b.globalCompositeOperation = 'source-over'
    const at = [0, 0, cw, ch, x0 - pad * half, y0 - pad * half, cw * half, ch * half] as const
    g.globalCompositeOperation = 'destination-over'
    g.drawImage(ring, ...at)
    b.clearRect(0, 0, cw, ch)
    crescent(b, half === 1 ? -4.4 : -2.4, half === 1 ? 0.26 : 0.2, half === 1 ? 5 : 1)
    f.drawImage(ring, 0, 0)
    f.drawImage(formLight(), 0, 0, FORM.size, FORM.size, pad, pad, hw, hh)
    // iç ışık tek katmanda toplanır, figüre bir kez basılır
    g.globalCompositeOperation = 'source-atop'
    g.drawImage(form, ...at)
    g.globalCompositeOperation = 'source-over'
  }

  /** şehir insanlarının önbelleği: sıra → tuval, çizildiği an, yönü ve boyu */
  private npcCache = new Map<number, { cv: HTMLCanvasElement; at: number; flip: boolean; px: number; yaw?: number }>()
  /** şehir insanının baktığı yön ve son dönüşün başladığı an */
  private npcTurn = new Map<number, { flip: boolean; at: number }>()

  /**
   * Duran şehir insanı kendi küçük tuvaline çizilir, arada hazır görüntü basılır. Boyalı karakter çizimi şekil başına birkaç
   * kırpılmış dolgu yapar; ekranda dört beş insan varken her karede yeniden çizmek yazılımla boyayan cihazda kareyi kaçırtıyordu
   * (verify-perf, Erzurum). 13 Aralık 2026 profili: altı insan saniyede 30 kez boyanınca DPR 2'de kare başına ~10 ms (bütün çizimin
   * yarısı). Artık kare başına en çok `NPC_REPAINTS` insan, en bayatı önce (`drawHeroes` seçer); nefes ve göz kırpma bu hızda da okunur.
   */
  private drawCached(h: HeroDraw, cx: number, cy: number, repaint: boolean) {
    const sc = this.scale
    const px = (h.size ?? HERO_SIZE) * sc
    const W = Math.ceil(px * 1.5)
    const H = Math.ceil(px * 1.4)
    const oy = Math.round(px * 1.28)
    let e = this.npcCache.get(h.cache!)
    if (!e || e.px !== px) {
      const cv = document.createElement('canvas')
      cv.width = W
      cv.height = H
      e = { cv, at: -1, flip: h.flip, px }
      this.npcCache.set(h.cache!, e)
    }
    if (repaint || e.at < 0) {
      const g = e.cv.getContext('2d')!
      g.clearRect(0, 0, W, H)
      drawHero(g, h.look, h.pose, W / 2, oy, px, h.flip, this.t, { moving: false, sx: HERO_WIDE, sy: 1, yaw: h.yaw })
      e.at = this.t
      e.flip = h.flip
      e.yaw = h.yaw
    }
    this.ctx.drawImage(e.cv, Math.round((h.x - cx) * sc - W / 2), Math.round((h.y - cy) * sc - oy))
  }

  private ropeSway(tx: number) {
    return this.still ? 0 : Math.sin(this.t * 1.6 + tx) * 1.6
  }

  /** Asılma tamponları her oyuncunun kendi animasyonuna kopyalanır. */
  private cableGrip = newPose()
  private ropeGrip = newPose()

  /** Telin iki ucunda da avuçlar hat üzerinde kalır. Eğri drawRopesHD ile aynıdır. */
  private onCable(p: Player, phase: number, rot: number, moving: boolean) {
    const w = this.world
    const x = p.x + p.w / 2
    const ty = Math.floor((p.y + 1) / T)
    const tx = Math.floor(x / T)
    let start = tx
    while (start > 0 && w?.tile(start - 1, ty) === CABLE) start--
    let end = tx
    while (w?.tile(end + 1, ty) === CABLE) end++
    const a = start * T
    const b = (end + 1) * T
    const span = b - a
    const center = Math.min(b - T / 2, Math.max(a + T / 2, x))
    const u = (center - a) / span
    const arch = 4 * Math.min(4, span / 40)
    const slope = p.facing * arch * (1 - 2 * u) / span
    const curve = -arch * (HERO_SIZE / 100) / (span * span)
    const pose = cablePose(phase, this.still ? 0 : phase, rot, slope, curve, this.cableGrip)
    const pivot = -CABLE_Y * HERO_SIZE / 100
    const dy = ty * T + 8 + arch * u * (1 - u) + pivot - (p.y + p.h)
    return { pose, rot, pivot, dy, dx: center - x, moving }
  }

  /** asılma ve yüzme pozlarının evresi (oyuncu başına): yalnız hareket ederken ilerler */
  private holdPhase = new WeakMap<Player, { x: number; y: number; ph: number; rot: number; at: number; k: number; up: number; surf: number; back: number }>()
  /** yüzme pozunun ara tamponları (kulaç ve suda durma): sonuç aynı çağrıda oyuncunun kendi tamponuna kopyalanır */
  private swimA = newPose()
  private swimB = newPose()

  /**
   * Halatta, teleferikte, uçurtmada ve suda poz. Teleferikte eller tam tele oturur (karakter pozun el yüksekliği kadar aşağı çizilir),
   * ilerlerken eller sırayla tele uzanır, gövde ve bacaklar salınır. Halatta eller sırayla tırmanır, bacaklar halatı kavrar.
   * Suda ilerlerken gövde yatar ve serbest stil kulaç atar (kollar sırayla döner, bacaklar çırpar); dururken dik durup
   * kollarıyla suyu iter. Saate bağlı; evre yalnız hareket ederken ilerler.
   */
  private holdPose(p: Player, anim: HeroAnim): { pose: Pose; rot: number; pivot: number; dy: number; dx?: number; moving: boolean } | null {
    if (p.ride) return this.carryPose(p, anim)
    if (p.hang === 4) {
      // Swinging rope: both hands on the toggle; the body hangs along the rope (feet trail to the side the rope leans to).
      const rope = this.world?.swings[p.swing]
      const rot = this.still || !rope ? 0 : -rope.ang * p.facing * 0.9
      const dx = rope ? rope.hx - (p.x + p.w / 2) : 0
      const dy = (rope?.hy ?? p.y - SWING.hang) + KITE_REACH - (p.y + p.h)
      // pumping legs: they swing out ahead on the forward half of the swing and tuck behind on the way back (rope speed from its angle)
      const sp = this.swingPose
      copyPose(sp, KITE_GRIP)
      const dt = Math.min(0.1, this.frameDt)
      const ang = rope?.ang ?? 0
      if (anim.mode !== 'hold') anim.ang = ang + (anim.angV = 0)
      if (dt > 0) anim.angV += (((ang - anim.ang) / dt) - anim.angV) * (1 - Math.exp(-dt / 0.06))
      anim.ang = ang
      const v = this.still ? 0 : Math.max(-1, Math.min(1, (anim.angV * p.facing) / 2.4))
      const tgt = v > 0 ? SWING_REACH : SWING_TUCK
      const k = Math.abs(v)
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) sp.legs[i][j] += (tgt[i][j] - sp.legs[i][j]) * k
      sp.head = (sp.head ?? 0) - 0.12 * v
      sp.hair = (sp.hair ?? 0) + 0.3 * k
      sp.lift = (sp.lift ?? 0) - 0.3 * v
      return { pose: sp, rot, pivot: KITE_REACH, dx, dy, moving: true }
    }
    if (p.hang === 5) {
      // jimnastik çubuğu: avuçlar çubukta, gövde salınım açısına yatar, bacaklar yükselirken öne katlanır
      const bar = this.world?.duzenek?.bars[p.bar]
      const dx = bar ? bar.x - (p.x + p.w / 2) : 0
      const dy = (bar?.y ?? p.y + p.h / 2 - BAR.radius) + KITE_REACH - (p.y + p.h)
      const pose = barPoseInto(this.barGrip, KITE_GRIP, p.barAng * p.barSpin, p.barSpin * p.facing)
      return { pose, rot: -p.barAng * p.facing, pivot: KITE_REACH, dx, dy, moving: true }
    }
    if (p.hang === 3) {
      // İki avuç küçük makarayı birlikte kavrar. Rüzgâr ayakları geriye savururken eller yerinde kalır.
      const kite = this.world?.kites[p.kite]
      const speed = Math.min(1, (kite?.v ?? 0) / KITE.speed)
      const rot = this.still ? 0 : (kite?.dir ?? p.facing) * p.facing * (0.22 * speed + 0.035 * Math.sin(this.t * 3))
      const dx = kite ? kite.x - (p.x + p.w / 2) : 0
      const dy = (kite?.y ?? p.y - KITE.hang) + KITE_REACH - (p.y + p.h)
      return { pose: KITE_GRIP, rot, pivot: KITE_REACH, dx, dy, moving: speed > 0 }
    }
    // suda: yüzerken ya da başı suyun içindeyken (dibe bassa da) yüzme pozu
    const under = p.swim && this.world?.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + 1) / T)) === SWIM
    if (!p.hang && !(p.swim && (!p.grounded || under))) return null
    let st = this.holdPhase.get(p)
    if (!st) this.holdPhase.set(p, (st = { x: p.x, y: p.y, ph: 0, rot: 0, at: -9, k: 0, up: 0, surf: 0, back: 0 }))
    const first = anim.mode !== 'hold'
    const travel = first ? 0 : p.hang === 2 ? p.x - st.x : st.y - p.y
    const moved = Math.abs(travel) > 0.005
    st.x = p.x
    st.y = p.y
    const dt = Math.min(0.1, this.frameDt)
    const size = HERO_SIZE
    if (p.hang === 2) {
      if (first) st.ph = anim.ang = anim.angV = anim.cvx = 0
      st.ph += Math.abs(travel) * 0.15
      // Teleferikte simülasyon hız yazmaz. Konum farkı sarkacı ve atkıyı sürer.
      if (dt > 0) anim.cvx += (travel / dt - anim.cvx) * (1 - Math.exp(-dt / 0.06))
      const target = Math.max(-1, Math.min(1, anim.cvx / PHYS.cableMove)) * 0.22
      for (let left = dt; left > 1e-6; left -= 1 / 240) {
        const h = Math.min(left, 1 / 240)
        anim.angV += (-58 * (anim.ang - target) - 6.8 * anim.angV) * h
        anim.ang += anim.angV * h
      }
      return this.onCable(p, Math.sin(st.ph), this.still ? 0 : p.facing * anim.ang, moved)
    }
    if (p.hang === 1) {
      if (first) st.ph = 0.65
      st.ph += travel * 0.17
      const pose = climbPose(Math.sin(st.ph), this.ropeGrip)
      // halatın tepesinde eller boşta kalmasın: en yüksek el halatın ucunun biraz altında tutulur (yalnız çizim)
      const w = this.world
      let dy = 0
      let dx = -p.facing * ROPE_X * size / 100
      if (w) {
        const x = p.x + p.w / 2
        let tx = Math.floor(x / T)
        // halatın tepesi: ayak hizasından (oyuncu halatın ucunun üstüne taşmış olabilir) yukarı doğru
        let ty = Math.floor((p.y + p.h - 2) / T)
        // İlk ara karede fizik merkezde, çizim hâlâ bir önceki sütunda olabilir.
        const next = tx + (x % T > T / 2 ? 1 : -1)
        if (w.tile(tx, ty) !== ROPE && w.tile(next, ty) === ROPE) tx = next
        while (ty > 0 && w.tile(tx, ty - 1) === ROPE) ty--
        const top = ty * T
        dx += tx * T + T / 2 - x
        dy = Math.max(0, top + 2 - (p.y + p.h + ROPE_HIGH * size / 100))
        if (w.raw(tx, ty) !== LADDER && !this.still) {
          while (w.tile(tx, ty + 1) === ROPE) ty++
          const u = Math.max(0, Math.min(1, (p.y + p.h + dy - size * 0.87 - top) / ((ty + 1) * T - 2 - top)))
          dx += this.ropeSway(tx) * u * (0.8 + 0.2 * u)
        }
      }
      // karakter halatın arkasında: halat yüzünün önünden geçsin
      return { pose, rot: 0, pivot: 0, dy, dx, moving: moved }
    }
    // su: kulaç ile suda durma arasında ağırlıkla (`st.k`) geçilir, gövdenin yatışı (`st.rot`) hedefini gecikmeyle izler:
    // durunca, yeniden yüzünce, suya girince poz ve gövde sıçramaz (sudan çıkışı heroAnim `swimRot` ile taşır)
    if (this.t - st.at > 0.15) {
      // suya yeni girdi: dik başlar, yatış ve kulaç ağırlığı sıfırdan büyür
      st.rot = 0
      st.k = 0
      st.up = 0
      st.surf = 0
      st.back = 0
    }
    st.at = this.t
    const speed = Math.hypot(p.vx, p.vy)
    const stroking = Math.abs(p.vx) > 22 || (speed > 50 && p.vy > 0)
    const ease = (tau: number) => 1 - Math.exp(-dt / tau)
    st.k += ((stroking ? 1 : 0) - st.k) * ease(0.1)
    st.up += ((!stroking && p.vy < -60 ? 1 : 0) - st.up) * ease(0.08)
    // baş suyun üstünde mi (yüzeyde bekleme): başın biraz üstündeki karo su değilse
    const open = this.world?.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y - 5) / T)) !== SWIM
    st.surf += ((open ? 1 : 0) - st.surf) * ease(0.22)
    // Serbest stil (yan profil): kollar sırayla döner (öne uzan, gövdenin altından yay çizerek çek, sırtın üstünden geri
    // getir), bacaklar sürekli çırpar. Tam döngü ~1,4 sn, hızlandıkça ~1,05 sn. Gövde gidiş yönüne yumuşakça döner
    // (yatay ~66°: yüz dibe değil ileri bakar; dalarken daha dik, yüzeye çıkarken daha yatık); kulaçla gelen ani hız gövdeyi titretmez.
    st.ph += dt * (3.2 + st.k * (1.2 + Math.min(1.6, Math.abs(p.vx) / 90)))
    const dive = Math.atan2(p.vy, Math.max(30, Math.abs(p.vx)))
    const target = stroking ? Math.max(0.62, Math.min(1.95, 1.16 + dive * 0.55)) : 0
    st.rot += (target - st.rot) * ease(stroking ? 0.2 : 0.13)
    // suda durma: su altında dik, kollar önde yatay kürek çeker, bacaklar sırayla çırpar; yüzeyde sakin (kollar su
    // üstünde ağır ağır süzer); yükselirken kollar aşağı iter
    let pose = swimTreadInto(this.swimA, st.ph, st.surf)
    if (st.up > 0.004) pose = lerpPoseInto(pose, pose, POSES.swimUp, smooth01(st.up))
    if (st.k > 0.004) {
      const crawl = swimStrokeInto(this.swimB, st.ph / (Math.PI * 2))
      if (st.k > 0.996) pose = crawl
      else {
        // dönen kol duran kola en kısa yoldan karışır
        for (let i = 0; i < 2; i++)
          for (let j = 0; j < 2; j++) {
            const d = crawl.arms[i][j] - pose.arms[i][j]
            crawl.arms[i][j] -= Math.round(d / 360) * 360
          }
        pose = lerpPoseInto(pose, pose, crawl, smooth01(st.k))
      }
    }
    // gövde her kol çekişinde bir kez dalgalanır (uzanışta ileri süzülür, çekişte göğüs kalkar); dururken su üstünde
    // hafifçe iner kalkar. "Hareketi azalt" açıkken dalgalanma yok
    const live = this.still ? 0 : 1
    // the head lifts to breathe once per stroke cycle
    if (st.k > 0.004) pose.head = (pose.head ?? 0) + 0.16 * Math.max(0, Math.sin(st.ph + 1.3)) * st.k * live
    const wave = Math.sin(st.ph * 2 - 0.9) * st.k * live
    const float = Math.sin(this.t * (2.6 - 0.9 * st.surf) + p.x * 0.05) * (1.3 - 0.5 * st.surf) * live
    // Yatan gövde çarpışma kutusundan (10 px) uzundur: önü duvarsa baş ve eller taşa girmesin diye çizim geri kayar, arkası da
    // duvarsa kalan pay kadar dikleşir (Harbin, Chiang Mai ve Agra'da üç oyuncu gördü, 27 Aralık 2026). Yalnız çizim
    const lean = Math.sin(Math.min(Math.PI / 2, Math.max(0, st.rot)))
    const need = Math.max(0, size * SWIM_REACH * lean - this.swimRoom(p, p.facing))
    const free = Math.max(0, this.swimRoom(p, p.facing > 0 ? -1 : 1) - size * 0.29 * lean)
    // pay dünya yönünde tutulur: duvar dibinde dönünce yön bir karede değişir, gövde ise yumuşakça geçer; taşa doğru hiç kaymaz
    const back = -p.facing * Math.min(need, free)
    st.back = this.still ? back : st.back + (back - st.back) * ease(Math.abs(back) > Math.abs(st.back) ? 0.04 : 0.14)
    const wall = this.swimRoom(p, st.back > 0 ? 1 : -1)
    st.back = Math.max(-wall, Math.min(wall, st.back))
    const rot = need > free ? st.rot * Math.max(0.2, 1 - (need - free) / (size * SWIM_REACH)) : st.rot
    return { pose, rot: rot - wave * 0.045, pivot: size * 0.29, dx: st.back, dy: (2 + float) * (1 - st.k) + (-2 - wave * 0.7) * st.k, moving: true }
  }

  /** yüzen gövdenin ortasından `dir` yanındaki ilk taşa uzaklık (px, en çok üç karo) */
  private swimRoom(p: Player, dir: number): number {
    const w = this.world
    const x = p.x + p.w / 2
    if (!w) return 3 * T
    const ty = Math.floor((p.y + p.h / 2) / T)
    for (let k = 0; k <= 3; k++) {
      const tx = Math.floor(x / T) + dir * k
      if (w.isSolid(tx, ty)) return Math.max(0, dir > 0 ? tx * T - x : x - (tx + 1) * T)
    }
    return 3 * T
  }

  private carryBuf: Pose = newPose()
  /**
   * wonders.ts'in taşıdığı yolcu: rayda eğime yatan kayak çömelişi, topta namlu boyunca (yalnız baş dışarıda kalır), toptan gidiş yönüne
   * gergin uçuş, baloncuğun ortasında bağdaş, kancada ellerinden asılı. Açı taşıyana binince ve yön değişince kısa gecikmeyle oturur.
   */
  private carryPose(p: Player, anim: HeroAnim) {
    if (p.ride === LIFTED.balloon || p.ride === LIFTED.mochi) return this.liftPose(p, anim)
    const h = this.world!.harika!
    const t = this.still ? 0 : this.t
    const foot = p.y + p.h
    let pose: Pose = SHOT
    let to = 0
    let pivot = DASH_PIVOT
    let dx = 0
    let dy = 0
    let moving = true
    if (p.ride === CARRY.rail) {
      const m = railSlope(h.rails[p.rideI], p.x + p.w / 2)
      to = Math.atan(m) * p.facing
      // çömeliş hızla ve eğimle yumuşakça derinleşir; engelde doğrulup tutunur
      const down = Math.max(0, Math.min(1, Math.max(to * 1.1, (Math.abs(p.rideV) - RAIL.min) / (RAIL.max - RAIL.min))))
      const ease = 1 - Math.exp(-Math.min(0.1, this.frameDt) / 0.09)
      const fresh = anim.mode !== 'hold'
      anim.crouch = fresh ? 0 : anim.crouch + (down - anim.crouch) * ease
      anim.held = fresh ? 0 : anim.held + ((p.vx === 0 ? 1 : 0) - anim.held) * ease
      pose = skiInto(this.carryBuf, anim.crouch, t, anim.held)
      pivot = 0
    } else if (p.ride === CARRY.cannon) {
      to = cannonAim(h, p.rideI, this.tideT) * p.facing
      pose = LOADED
      pivot = LOADED_AT
      dy = LOADED_AT - p.h / 2
      moving = false
    } else if (p.ride === CARRY.shot) {
      to = Math.atan2(p.vx, -p.vy) * p.facing
      dy = DASH_PIVOT - p.h / 2
    } else if (p.ride === CARRY.bubble) {
      const steer = Math.max(-1, Math.min(1, (p.vx * p.facing) / 80))
      pose = bubbleInto(this.carryBuf, steer, t)
      to = 0.16 * steer
      dy = 7.5
    } else {
      // eller ipte, gövde çekilişin gerisinde
      const q = h.hooks[p.rideI]
      const x = q.x - (p.x + p.w / 2)
      const y = q.y - (p.y + p.h / 2)
      const d = Math.max(1, Math.hypot(x, y))
      const hand = Math.min(HOOK_ARM, d)
      to = Math.atan2(x, -y) * p.facing
      pose = KITE_GRIP
      pivot = KITE_REACH
      dx = (x / d) * hand
      dy = p.y + p.h / 2 + (y / d) * hand + KITE_REACH - foot
    }
    const from = anim.mode === 'hold' ? anim.carry : 0
    const gap = to - from
    // en kısa yoldan döner; topun içinde namluyla birebir (baş namludan ayrılmaz)
    // rayda gövde eğimi daha ağır izler: basamaklı inişte titremez
    const k = p.ride === CARRY.cannon ? 1 : 1 - Math.exp(-Math.min(0.1, this.frameDt) / (p.ride === CARRY.rail ? 0.07 : 0.035))
    anim.carry = from + (gap - Math.round(gap / (Math.PI * 2)) * Math.PI * 2) * k
    return { pose, rot: anim.carry, pivot, dx, dy, moving }
  }

  /** marvels.ts'in taşıdığı yolcu: sepette ayakta, mochinin altında ellerinden asılı, yan yüzünde sırtı hamurda */
  private liftPose(p: Player, anim: HeroAnim) {
    const t = this.still ? 0 : this.t
    let pose = STUCK
    let to = 0
    let pivot = 0
    let dy = 0
    if (p.ride === LIFTED.balloon) {
      pose = basketInto(this.carryBuf, Math.max(0, Math.min(1, -p.vy / BALLOON.rise)), t)
      to = (p.vx / BALLOON.drift) * 0.1 * p.facing
    } else if (p.rideV === 2) {
      pose = DANGLE
      pivot = DANGLE_REACH
      dy = DANGLE_REACH - p.h
      to = 0.07 * Math.sin(t * 2.4)
    }
    const from = anim.mode === 'hold' ? anim.carry : 0
    anim.carry = from + (to - from) * (1 - Math.exp(-Math.min(0.1, this.frameDt) / 0.05))
    return { pose, rot: anim.carry, pivot, dx: 0, dy, moving: false }
  }

  /** co-op eşinin karakteri (öbür kılık) */
  partnerLook: Look = 'memo'
  partnerScarf: { color: string; shade: string } | null = null
  /** eşin kombini (Mağaza: her yolcunun kendi kombini) */
  partnerAcc: Kit = NO_KIT

  private anims = new WeakMap<Player, HeroAnim>()
  /** takla açısı ve toplanma (heroMoves flipAt tamponu: kare başına dizi ayrılmaz) */
  private flipTmp: [number, number] = [0, 0]
  private chainFx = newChainFx()
  /** swinging-rope hold pose buffer (rewritten every frame) */
  private swingPose: Pose = newPose()
  private barGrip = newPose()
  /** baktığı yöndeki duvara uzaklık (px); baca genişliği içinde duvar yoksa 0 */
  private wallAhead(p: Player) {
    const wd = this.world
    if (!wd) return 0
    const ty = Math.floor((p.y + p.h / 2) / T)
    for (let d = 1; d <= CHIMNEY.gap; d += 2) if (wd.isSolid(Math.floor((p.facing > 0 ? p.x + p.w + d : p.x - d) / T), ty)) return d
    return 0
  }
  private bacaTmp: [number, number, number, number] = [0, 0, 0, 0]

  /**
   * Oyuncunun (ve co-op eşinin) bu karedeki pozu. Her şey fizik durumundan ve saatten türer, kare hızından bağımsızdır:
   * koşu adımı katedilen yoldan ilerler (ayak kaymaz), kalkışta itiş ve kısa bir esneme, havada poz dikey hıza göre
   * akar (yükseliş → tepe → düşüş), yere yaklaşırken bacaklar inişe uzanır, iniş sönümlü yayla çöker ve hafifçe uzar.
   * Ters yöne basınca fren pozu; yön değişince gövde kâğıt gibi daralıp döner. Duvarda yüz duvara döner, el ve taban
   * duvara sürtünür; duvardan sekişte arka bacak iter, ardışık sekmelerde kollar sırayla atılır. Dash kısa bir
   * toplanmayla başlar, yöne göre ayrı pozla (yatay, çapraz yukarı, yukarı, çapraz aşağı, aşağı) uzar, bitince gövde
   * hafif bir salınımla dikilir. Kip değişince poz son çizilen pozdan yumuşakça geçer (tek karede sıçrayan poz yok).
   * Teleferikte gövde sarkaç gibi geride kalır. Atkı, saç ve savrulma hedefi gecikmeyle izler.
   */
  /** dans tuşuyla istenen dans: duruşta oynar, ilk harekette biter (Game.tsx sürerken dans müziğini açar) */
  dance: DanceId | null = null
  /** dans ışığının açılışı (0..1), yeri ve saati */
  private disco = { k: 0, x: 0, y: 0, t: 0 }
  /** dans müziğinin geçen süresi (sn); müzik kapalıyken null: adım vuruşa bununla oturur */
  danceSong: number | null = null
  /** dans tuşuna basılalı kalan süre (sn): duran yolcu hemen, durmak üzere olan yolcu durunca başlar; koşarken istek düşer */
  private danceWait = 0
  /** dans tuşu: her basış sıradaki dansa geçer */
  pressDance() {
    this.danceWait = 0.4
  }
  /** sıradaki dansı başlatır, adı başının üstünde bir an görünür */
  private startDance(w: World) {
    this.dance = nextDance(this.dance, this.accessory.look?.dn)
    const o = axisDef('dn').options.find((x) => x.id === this.dance)!
    this.pop(w.player.x, w.player.y - 8, this.lang === 'en' ? o.nameEn : o.name, '#ffd98a', false, w.player, 1.3)
  }
  private heroAnim(p: Player, self: boolean) {
    let a = this.anims.get(p)
    if (!a) {
      a = {
        flow: 0, lift: 0, hair: 0, liftV: 0, hairV: 0, ang: 0, angV: 0, cvx: 0, holdDx: 0, holdDy: 0, holdRot: 0, holdPivot: 0, carry: 0, crouch: 0, held: 0, rode: 0, boardT: 1, boardX: 0, boardY: 0, boardRot: 0, bodyX: p.x, bodyY: p.y, bodyRot: 0, rec: 0, recPose: newPose(), recRot: 0, recK: [1, 1], airMax: 0, hard: 0.5, grounded: p.grounded,
        out: newPose(), tmp: newPose(), from: newPose(), prev: newPose(), idleT: 0, landT: 9, ph: 0, mode: 'idle', xf: 1, xfDur: 0, airT: 0, jumped: false, wall: 0, pvy: 0,
        wjT: 9, wjN: 0, wjDir: 0, hopN: p.hop, hopT: 9, hopX: 0, hopD: 0, hopYaw: 0, hopRot: 0, dashT: 0, vflip: p.facing < 0, turnT: 9, acc: 0, lvx: p.vx, stopT: 9, stopV: 0, wingPh: 0, fly: 0, swimRot: 0, soar: 0, skid: 0,
        jv: 0, flipT0: -9, flipped: false, brk: 0, brakeT: 9, wig: 0, tsp: 0, tsv: 0, rest: 0, spd: 0, accS: 0, sc: 0, scv: 0, sh: 0, shv: 0, chain: newChain(), hem: 0, hemV: 0, bendK: 0, size: p.small ? SMALL_K : 1, sizeV: 0, inv: p.inv ? 1 : 0, invDir: 0, fit: false, low: 0, plant: { flip: p.facing < 0, base: null, on: [false, false], at: [0, 0], off: [0, 0] },
        pkN: 0, pkT: 9, pkKind: 0, fxK: 0, fxT: 0, fxAng: 0, fxRes: 0, fxKx: 1, fxYaw: 0, dnK: 0, dnT: 0, dnId: 'ters', dnX: 1, dnP: 'ters', dnPT: 0, front: newFront(), frontP: newFront(), spin: false, dashAge: 9, dashDx: 0, vault: 0, wr: 0, wrPh: 0, edge: 0, edgeSide: 1, push: 0, ride: 0, foreK: 0, upK: 0, roomK: 1, farK: 0, climb: 0, hopDx: 0, fxPose: newPose(),
      }
      this.anims.set(p, a)
    }
    const dt = Math.min(0.1, this.frameDt)
    const ease = (tau: number) => 1 - Math.exp(-dt / tau)
    // ters yerçekiminde poz aynı fiziğin baş aşağı hâlidir: tavandan aşağı sıçrayış yükseliş, tavana dönüş düşüş gibi oynar
    const vy = p.inv ? -p.vy : p.vy
    const dashing = p.dashTime > 0
    const hold = dashing ? null : this.holdPose(p, a)
    // geçen karede çizilen poz: kip değişirse geçiş buradan başlar (yeni poz aynı tampona yazılmadan önce saklanır)
    copyPose(a.prev, a.out)
    // yolcunun hareket üslubu (Lina takla atar ve süzülür, Teo omuz atar: game/heroMoves.ts)
    const mv = moveStyle(self ? this.character.id : this.partnerLook)
    // iniş sertliği: havadaki en büyük düşüş hızından
    if (!p.grounded) a.airMax = Math.max(a.airMax, vy)
    else if (!a.grounded) {
      // Yüksekten koşarak inişte yere takla yok (21 Aralık 2026, kullanıcı: "karakter yerde takla atıyor yukarıdan düşünce"):
      // iniş çökme pozu ve toz yeter, gövde yerde dönmez
      a.hard = Math.max(0.45, Math.min(1, (a.airMax - 60) / 220))
      a.airMax = 0
      a.landT = 0
      // omurga: inişin darbesi göğsü öne, başı daha geç öne iter (sert inişte çok)
      if (!this.still) a.scv += SPINE_LAND * a.hard * (mv.spine ?? 1)
    }
    if (p.grounded) {
      a.landT += dt
      a.hopRot = a.hopDx = 0
    }
    a.pkT += dt
    a.dashAge = dashing ? 0 : a.dashAge + dt
    if (p.grounded && a.landT > 0.25) a.pkN = 0
    // kalkış: yerden zıplayarak mı koptu (yürüyüp kenardan düşmek kalkış sayılmaz)
    // Yay, havada ikinci zıplama ve kenardan son anda sıçrama yerde kare geçirmeyebilir.
    const rebound = !dashing && a.mode !== 'dash' && !hold && vy < -0.85 * PHYS.jumpV && a.pvy - vy > 145
    if (!p.grounded && (a.grounded || rebound)) {
      a.jumped = !dashing && vy < -120
      a.airT = 0
      a.jv = 0
      a.airMax = 0
      a.flipped = false
      if (a.jumped) a.rec = 0
      // kalkışta kalça önden fırlar, göğüs bir an geride kalır
      if (a.jumped && !this.still) a.scv -= SPINE_LIFT * (mv.spine ?? 1)
      if (rebound && a.mode === 'air') {
        // İkinci sıçramada kip değişmez. Vuruş önceki düşüş pozundan açılsın.
        copyPose(a.from, a.prev)
        a.xf = 0
        a.xfDur = 0.065
      }
    }
    // havadaki en hızlı yükseliş: yüksek zıplama mı (takla yalnız onda)
    if (!p.grounded) a.jv = Math.min(a.jv, vy)
    a.airT = p.grounded ? 0 : a.airT + dt
    // duvardan sekme: önceki karede duvara yaslıydı, şimdi duvardan uzağa doğru hızla yükseliyor
    // bacada (bu adımda ya da az önce sim baca sekmesi saydıysa) değen duvar ayrıca duvar sekmesi sayılmaz: her sekmede
    // kanat açma / takla gibi zincir hamlesi araya giriyor, gövde bacada yatay uçuyordu (21 Aralık 2026, kullanıcı)
    if (a.wall !== 0 && !p.grounded && a.pvy > -150 && vy < -200 && Math.sign(p.vx) === -a.wall && p.hop === a.hopN && a.hopT >= BACA_T) {
      a.wjT = 0
      a.wjDir = a.wall
      a.wjN++
      this.parkourAct(a, 1, mv)
    } else a.wjT += dt
    // baca sekmesi (sim sayar): itiş pozu ve parkur hamlesi; değen duvar sekmesi yukarıda zaten itiş saydıysa yinelenmez
    if (p.hop !== a.hopN) {
      a.hopN = p.hop
      a.hopT = 0
      a.hopX = p.x
      a.hopD = this.wallAhead(p)
      a.flipT0 = -9
      // yön çevrildi: önceki sekişin geri yatışı ekranda aynı açıda kalıp yeni yönde öne yatış olur
      if ((p.facing < 0) !== a.vflip) a.hopRot = -a.hopRot
      this.parkourAct(a, 2, mv)
      if (a.wjT > 0) {
        a.wjT = 0
        a.wjN++
      }
    } else a.hopT += dt
    a.wall = p.grounded || p.hang ? 0 : p.wallDir
    a.pvy = vy
    // ivme (yön ve hızlanma eğimi için), kısa gecikmeyle
    if (dt > 0) a.acc += ((p.vx - a.lvx) / dt - a.acc) * ease(0.05)
    a.lvx = p.vx
    // bekleme süresi: yerde, duran ve dash atmayan oyuncu için
    a.idleT = p.grounded && Math.abs(p.vx) < 5 && p.dashTime <= 0 ? a.idleT + dt : 0
    const look = (self ? this.accessory : this.partnerAcc).look
    a.grounded = p.grounded
    let pose: Pose
    let mode: AnimMode
    let rot = 0
    let pivot = 0
    let dx = 0
    let dy = 0
    let flip = p.facing < 0
    let kx = 1
    let ky = 1
    let brake = false
    let flyT = 0
    let skidT = 0
    // tam koşuda atkı iyice açılır (1,15), yürürken sarkık kalır
    let flowT = Math.min(1.3, (Math.hypot(p.vx, vy * 0.6) / PHYS.run) * 1.15)
    if (dashing) {
      mode = 'dash'
      // Kısa Dash kuralında da vuruş, gerilme ve çözülme aynı sırayla tamamlanır.
      a.dashT = a.mode === 'dash' ? a.dashT + dt : Math.min(dt * 0.5, 0.018)
      const ddx = p.dashDir[0]
      const ddy = p.inv ? -p.dashDir[1] : p.dashDir[1]
      if (ddx !== 0) flip = ddx < 0
      const fx = Math.abs(ddx)
      // gerilme zarfı (yön boyunca uzar, hacim korunur): hazırlıktan çıkınca hızla en uzuna varır (~%30), sonuna doğru
      // toparlanmaya başlar; "hareketi azalt" açıkken gerilme yarıya iner
      const u = p.dashTime / (a.dashT + p.dashTime)
      const e = 1 - u
      const st = (0.07 + 0.2 * smooth01(e / 0.3) * (1 - 0.6 * smooth01((e - 0.45) / 0.55))) * (this.still ? 0.5 : 1)
      let target: Pose
      if (Math.abs(ddy) < 0.35) {
        target = POSES.dash
        // gövde yöne yatar: en yatık an gerilmenin tepesinde, çıkışa doğru dikleşmeye başlar
        rot = 0.3 + 0.16 * u + 0.5 * st
        kx = 1 + st
        ky = 1 - st * 0.7
        if (mv.dash === 'glide') {
          // süzülüş: gövde yatay, kollar önde ("hareketi azalt"ta yarı yatık)
          target = GLIDE_DASH
          rot = (this.still ? 0.7 : 1.22) + 0.1 * u + 0.2 * st
          // Yatay süzülüşte hareket yönüne dönen eksen gövdenin boyudur.
          kx = 1 - st * 0.5
          ky = 1 + st * 0.68
        } else if (mv.dash === 'wind') {
          // Uktun: forward-slanted, arms swept back like wings, long stretch
          target = WIND_DASH
          rot = (this.still ? 0.3 : 0.78) + 0.1 * u + 0.3 * st
          kx = 1 + st * 0.9
          ky = 1 - st * 0.55
        } else if (mv.dash === 'ram') {
          // Memo: low, both fists forward, short heavy stretch
          target = RAM_DASH
          rot = 0.2 + 0.08 * u + 0.25 * st
          kx = 1 + st * 0.45
          ky = 1 - st * 0.3
        } else if (mv.dash === 'shoulder') {
          // omuz hamlesi: öne eğik, gövde az yatar, kısa ve tok gerilme
          target = SHOULDER_DASH
          rot = 0.16 + 0.1 * u + 0.3 * st
          kx = 1 + st * 0.6
          ky = 1 - st * 0.4
        }
      } else {
        // yukarı: roket, çapraz yukarı: yöne uzanan kol · aşağı: ayakla, çapraz aşağı: kayan tekme
        if (ddy < 0) target = fx > 0.3 ? POSES.dashUp : POSES.rocket
        else target = fx > 0.3 ? POSES.dashDown : POSES.stomp
        // Çaprazda üstte öndeki yumruk, altta uzanan kaval gidiş doğrultusundadır.
        rot = ddy < 0 ? Math.atan2(fx, -ddy) * 0.76 : Math.atan2(-fx, ddy) * 0.5
        kx = 1 - st * 0.7
        ky = 1 + st
      }
      // ilk birkaç kare: gövde top gibi toplanır, sonra yöne fırlar (görsel; dash fizikte zaten başladı)
      const g = this.still ? 0 : 1 - smooth01(e * PHYS.dashTime / DASH_GATHER)
      pose = dashPoseInto(a.out, target, e, g, this.still)
      kx += (1.1 - kx) * g
      ky += (0.88 - ky) * g
      rot *= 1 - 0.6 * g
      // hazırlık: gövde bir an yönün tersine çekilir (yalnız çizim; fizik ve kamera etkilenmez)
      if (!this.still) {
        dx = -ddx * 1.6 * g
        dy = -ddy * 1.6 * g
      }
      pivot = DASH_PIVOT
      flowT = 1.4
      a.rec = DASH_RECOVER
      a.recRot = rot
      a.recK[0] = kx
      a.recK[1] = ky
      a.dashDx = ddx
      // corkscrew: the body rolls once about its travel axis. The volume turns (yaw comes to the front, the drawing mirrors there), the
      // width is never squeezed to a sliver: that read as a spinning paper card
      if (a.spin && !this.still) {
        const cs = Math.cos(Math.PI * 2 * e)
        a.fxYaw = 1 - Math.abs(cs)
        kx *= (cs < 0 ? -1 : 1) * (1 - 0.14 * a.fxYaw)
        pose.twist = (pose.twist ?? 0) + Math.sin(Math.PI * 2 * e) * 0.8
      }
    } else if (hold) {
      mode = 'hold'
      pose = hold.pose
      rot = hold.rot
      pivot = hold.pivot
      dx = hold.dx ?? 0
      dy = hold.dy
      flowT = p.hang === 1 ? 0.15 : p.ride === CARRY.rail || p.ride === CARRY.shot ? 1.25 : hold.moving ? 0.7 : 0.25
      a.swimRot = p.hang || p.ride ? 0 : hold.rot
      if (p.hang === 2) flowT = Math.min(1, Math.abs(a.cvx) / PHYS.cableMove) * 0.8
    } else if (!p.grounded) {
      // bacada sekerken karşı duvara değilen kısa an duvara yapışma pozuna geçmez (21 Aralık 2026, kullanıcı: "sağ solda üst üste
      // zıplama daha akıcı olsun"): sekişler arasında gövde bir kare duvara dönüp geri çevriliyor, baca parkuru titriyordu.
      // Basmayı bırakıp duvarda kayan yapışır (son sekişten `CHIMNEY_CLING` sn sonra)
      if (p.wallDir !== 0 && vy > 0 && a.hopT >= CHIMNEY_CLING) {
        // yüz duvara döner, el ve taban duvara yaslanır (gövde duvardan biraz geri çizilir); kayarken el ve taban
        // duvara sürtünüp titrer, gövde hafifçe sarsılır (saate bağlı)
        mode = 'wall'
        pose = copyPose(a.out, POSES.wall)
        const sl = Math.min(1, vy / PHYS.wallSlideMax) * (mv.cling ?? 1)
        const j = Math.sin(this.t * 41) * sl
        const j2 = Math.sin(this.t * 29 + 1.3) * sl
        pose.arms[1][0] += j * 3
        pose.arms[1][1] += j * 4
        pose.arms[0][1] += j2 * 3
        pose.legs[1][0] += j2 * 2.5
        pose.tilt = (pose.tilt ?? 0) - 0.03 * sl + j * 0.01
        flip = p.wallDir < 0
        dx = -p.wallDir * (2.5 + j2 * 0.15)
        flowT = 0.35
      } else {
        mode = 'air'
        const fwd = Math.max(-1, Math.min(1.5, (p.vx * p.facing) / PHYS.run))
        pose = airPoseInto(a.out, vy, this.t, fwd, this.still)
        // Uçuşta güç dikey hızla sürekli değişir. Termalde eller açık, tüy ve
        // Süzülüş'te ivmelenen vuruşların evresi hız değişiminde sıçramaz.
        const soarT = p.lift || p.fly > 0 || p.gliding ? 1 : 0
        a.soar += (soarT - a.soar) * ease(0.09)
        if (a.soar < 0.01 && soarT === 0) a.soar = 0
        if (a.soar > 0) {
          const power = !p.lift && (p.gliding || p.fly > 0) ? smooth01(-vy / (p.gliding ? GLIDE.rise : FLIGHT.rise)) : 0
          const glide = Math.min(1, Math.max(0, fwd))
          a.wingPh = (a.wingPh + dt * (3.4 + 5.2 * power)) % (Math.PI * 2)
          soarInto(pose, a.wingPh, a.soar, power, glide, this.still)
          flyT = soarT ? glide * a.soar * (1 - 0.3 * power) : 0
          flowT += (1 + 0.14 * glide - flowT) * a.soar
        }
        pose.tilt = (pose.tilt ?? 0) + 0.07 * fwd * (1 - a.soar)
        // kalkış: arka bacak iter, kollar yukarı savrulur; ilk anlar sonra yükseliş pozuna akar
        if (a.jumped && a.airT < AIR_LAUNCH) lerpPoseInto(pose, pose, POSES.launch, 1 - smooth01(a.airT / AIR_LAUNCH))
        // kanat zıplaması: kollar bir an yukarı kalkar, sonra kanat gibi aşağı vurur (dizler toplanır), ardından havaya akar
        const ft = this.t - (this.flapAt.get(p) ?? -9)
        if (ft >= 0 && ft < FLAP_T) wingBeatInto(pose, a.tmp, ft / FLAP_T, this.still)
        // duvardan sekme: itiş pozu kısa tutulur, sonra havaya akar; ardışık sekmelerde kollar sırayla atılır
        // (bacada her sekiş aynalandığı için tek poz yeter: ayrıca değiştirmek kolu her ikinci sekişte tam tur döndürüyordu)
        const climb = a.wjT < 0.32 && a.hopT > a.wjT && p.facing === a.wjDir
        // aynı duvara tırmanış: ayaklar önündeki duvara basar, gövde geri yatar, sonra eller yukarı uzanıp duvara yetişir
        a.climb = climb ? 1 : a.climb < 0.02 ? 0 : a.climb * Math.exp(-dt / 0.07)
        if (a.climb) lerpPoseInto(pose, pose, POSES.wall, 0.75 * smooth01(a.wjT / 0.26) * a.climb)
        if (climb) {
          lerpPoseInto(pose, pose, BACA_PLANT, 1 - smooth01((a.wjT - 0.05) / 0.15))
          rot -= 0.22 * Math.sin(Math.PI * Math.min(1, a.wjT / 0.3))
          if (!pivot) pivot = DASH_PIVOT
        } else if (a.wjT < 0.32) lerpPoseInto(pose, pose, a.hopT <= a.wjT ? BACA_KICK : a.wjN % 2 ? POSES.kick2 : POSES.kick, 1 - smooth01((a.wjT - 0.09) / 0.23))
        // baca parkuru: gidişe yatar, dizler yarı toplanır, sonunda ayaklar karşı duvara uzanır (hareketi azaltta yalnız itiş)
        if (a.hopT < BACA_T && !this.still) {
          // yolun oranı: duvar varsa alınan yol (en geç `BACA_T` sonunda biter), yoksa yalnız süre
          const u = a.hopD > 0 ? Math.max(Math.abs(p.x - a.hopX) / a.hopD, a.hopT / BACA_T - 0.4) : (a.hopT / BACA_T) * 0.5
          const [ang, tuck, plant, turn] = bacaAt(u, this.bacaTmp)
          lerpPoseInto(pose, pose, TUCK, tuck)
          lerpPoseInto(pose, pose, BACA_PLANT, plant)
          const lean = mv.baca ?? 1
          a.hopRot += (ang * (Math.abs(ang) > BACA_LEAN ? lean : 1) - a.hopRot) * ease(0.022)
          a.hopYaw = Math.max(a.hopYaw, turn)
          // ayaklar duvara basarken gövde duvardan bacak boyu geride çizilir (sekişte yön dönünce sıçramadan karşıya kayar)
          a.hopDx += (-p.facing * 3 * plant - a.hopDx) * ease(0.03)
        } else {
          a.hopRot *= Math.exp(-dt / 0.05)
          a.hopDx = Math.abs(a.hopDx) < 0.02 ? 0 : a.hopDx * Math.exp(-dt / 0.05)
        }
        dx += a.hopDx
        if (Math.abs(a.hopRot) > 0.002 && !this.still) {
          rot += a.hopRot
          pivot = DASH_PIVOT
        } else a.hopRot = 0
        // yere yaklaşırken (düşüşte) bacaklar inişe uzanır, kollar öne açılır
        if (vy > 60) {
          const reach = 8 + vy * 0.1
          const g = this.groundBelow(p)
          if (g < reach) lerpPoseInto(pose, pose, POSES.preland, smooth01(1 - g / reach) * Math.min(1, (vy - 60) / 120))
        }
        // yükselişte incelip uzar (kalkışta en çok), hızlı düşüşte hafifçe uzar; tepede (asılı an) yuvarlaklaşır
        const up = Math.max(0, Math.min(1, -vy / PHYS.jumpV)) * 0.14
        const down = Math.max(0, Math.min(1, (vy - 150) / 150)) * 0.07
        const apex = Math.max(0, 1 - Math.abs(vy) / 110)
        const squash = (this.still ? 0.35 : 1) * (1 - a.soar * 0.85)
        kx = 1 + (0.05 * apex - (up + down) * 0.75) * squash
        ky = 1 + (up + down - 0.04 * apex) * squash
        // kalkışın ilk iki karesi: çömelmeden fırlıyormuş gibi kısa bir basılma (sonra esneme)
        if (!this.still && a.jumped && a.airT < 0.055) {
          // yumuşak çözülür: basılmadan uzamaya geçiş tek karede sıçramaz
          const q = 1 - smooth01(a.airT / 0.055)
          kx += 0.1 * q
          ky -= 0.16 * q
        }
        // duvardan sekiş: itişin ilk anında gövde gidiş boyunca uzar, sonra oturur
        if (!this.still && a.wjT < 0.14) {
          const q = 1 - smooth01(a.wjT / 0.14)
          kx -= 0.07 * q
          ky += 0.1 * q
        }
      }
    } else {
      const speed = Math.abs(p.vx)
      a.brakeT += dt
      if (speed > 35 && Math.sign(p.vx) !== p.facing && !p.swim) {
        // fren: eski yöne bakar, geriye yaslanıp kayar
        mode = 'brake'
        // çok hızlı sağ sol: ikinci frenden sonra kollar savrulmaz, belde kalır (27 Aralık 2026, kullanıcı)
        if (a.mode !== 'brake') a.wig = a.brakeT < WIGGLE ? 1 : 0
        a.brakeT = 0
        pose = a.wig ? POSES.skid : POSES.brake
        flip = p.vx < 0
        brake = true
      } else if (speed > 8 || (a.mode === 'run' && a.turnT < T_ALL && !p.swim)) {
        // A reversal passes through |vx| < 8 for a frame or two: stay in the run pose then, otherwise the body flickers
        // run -> idle -> run (cross-fade pops, the stride phase restarts) in the middle of the turn.
        mode = 'run'
        const k = Math.min(1.6, speed / PHYS.run)
        // ilk adım: dururken yakın bacak yerden kalkar; inişte öne uzanan yakın bacağın topuğu değer
        if (a.mode !== 'run') a.ph = a.mode === 'air' || a.mode === 'wall' ? 0.02 : 0.36
        a.ph = (a.ph + (speed * dt) / ((strideLength(k, look?.rs) * mv.stride * HERO_SIZE * a.size) / 100)) % 1
        pose = gaitInto(a.out, a.ph, k, look?.rs, mv.stride)
        // hızlanırken gövde öne eğilir (ilk adımlar ve dönüşten sonraki itiş okunur)
        pose.tilt = (pose.tilt ?? 0) + 0.13 * (mv.accLean ?? 1) * Math.max(0, Math.min(1, (a.acc * p.facing) / PHYS.accelGround)) + (mv.lean ?? 0) * Math.min(1, k)
        // follow-through: the head, hair and forearms trail the stride (a beat behind the hips), more at speed
        if (!this.still) {
          const ft = Math.sin(Math.PI * 4 * (a.ph - 0.25)) * Math.min(1, k)
          pose.head = (pose.head ?? 0) + 0.025 * ft
          pose.lift = (pose.lift ?? 0) + 0.12 * ft
          pose.arms[0][1] += 5 * Math.sin(Math.PI * 2 * (a.ph - 0.4)) * Math.min(1, k)
          pose.arms[1][1] -= 5 * Math.sin(Math.PI * 2 * (a.ph - 0.4)) * Math.min(1, k)
        }
        // adımın ağırlığı: topuk değdikten hemen sonra gövde bir tık basılır, itişte uzar (hacim korunur; evreye bağlı,
        // yürüyüşte yok denecek kadar az). "Hareketi azalt" açıkken yok
        if (!this.still) {
          const sq = Math.cos(Math.PI * 4 * (a.ph - 0.07)) * RUN_SQUASH * mv.bob * Math.min(1, Math.max(0, (k - 0.35) / 0.65))
          kx += sq * 0.7
          ky -= sq
        }
        // tuş bırakılınca (sert yavaşlama): kısa bir kayma; gövde geriye yaslanır, ön topuk frenler
        skidT = speed > 20 && a.acc * p.facing < -PHYS.decelGround * 0.5 ? 1 : 0
      } else {
        mode = 'idle'
        // bekleme: seçili duruş, nefes, göz kırpma ve bir süre kıpırdamayınca küçük hareketler (bakınma, ayak oynatma, esneme, el sallama)
        pose = idlePose(a.out, look?.st, this.still ? 0 : a.idleT, this.t + (self ? 0 : 1.9), signatureOf(self ? this.character.id : this.partnerLook))
        // durunca gövde biraz öne gider, hafifçe geri gelip oturur (denge)
        if (a.mode === 'run') a.stopT = 0
        if (a.stopT < 0.6) pose.tilt = (pose.tilt ?? 0) + 0.11 * Math.exp(-a.stopT / 0.13) * Math.cos((a.stopT * Math.PI * 2) / 0.42)
        // ağırlık durunca hemen bitmez: dizler çöküp kalkar, kollar sarkaç gibi öne savrulup geriler (ön kol ve baş bir tık geç)
        if (a.mode === 'run') a.stopV = Math.min(1, a.spd / PHYS.run)
        if (a.stopT < STOP_SWAY && !this.still) {
          const t = a.stopT
          const w = a.stopV * (1 - smooth01((t - STOP_SWAY + 0.3) / 0.3))
          const sway = (late: number) => (t > late ? Math.exp(-(t - late) / 0.3) * Math.sin((t - late) * 10.5) : 0) * w
          pose = landInto(a.tmp, pose, 0.34 * w * Math.exp(-t / 0.16) * Math.sin(Math.PI * Math.min(1, t / 0.34)))
          pose.arms[0][0] += 34 * sway(0)
          pose.arms[0][1] += 52 * sway(0.05)
          pose.arms[1][0] += 27 * sway(0.04)
          pose.arms[1][1] += 44 * sway(0.09)
          pose.head = (pose.head ?? 0) + 0.13 * sway(0.07)
          pose.sway = (pose.sway ?? 0) + 0.5 * sway(0.08)
          pose.hands = undefined
        }
        // nefes: gövde çok hafif genişleyip uzar (hacim korunur); küçük ekranda da karakter canlı durur
        if (!this.still) {
          const br = Math.sin(this.t * 2.6 + (self ? 0.9 : 2.8)) * 0.012
          kx -= br * 0.7
          ky += br
        }
      }
      // kayma pozu: hızla girer, durunca yumuşakça çözülür (bekleme pozuna karışır)
      const skid0 = a.skid
      a.skid += (skidT - a.skid) * ease(skidT > a.skid ? 0.045 : 0.12)
      // kayma başlarken ön topuğun önünde küçük bir toz (bir kez)
      if (self && skid0 < 0.5 && a.skid >= 0.5) this.addFx({ kind: 'puff', x: p.x + p.w / 2 + p.facing * 4, y: soleOf(p), ty: p.inv ? -1 : 0, life: 0.3, dir: p.facing, size: 1.8, color: this.dustTone() })
      if (a.skid > 0.01 && !brake) {
        pose = lerpPoseInto(a.out, pose, POSES.skid, a.skid)
        pose.tilt = (pose.tilt ?? 0) - (mv.brake ?? 0) * a.skid
        if (!this.still) {
          kx += 0.05 * a.skid
          ky -= 0.06 * a.skid
        }
      }
      if (a.landT < 0.5 && !brake) {
        // iniş: sönümlü yay; yere değdiği an düz başlar, ~45 ms'de en derine çöker (sertlikle derinleşir), sonra
        // hafifçe uzayıp oturur (squash ve stretch; hacim korunur). Koşarak inişte çöküş daha sığ.
        const sq = a.hard * 1.85 * mv.land * Math.exp(-11 * a.landT) * Math.sin(26 * a.landT) * (mode === 'run' ? 0.6 : 1)
        if (sq > 0) pose = landInto(a.tmp, pose, Math.min(1, sq))
        kx = 1 + 0.18 * sq
        ky = 1 - 0.15 * sq
        if (mv.hop && !this.still && a.hard > 0.5) dy -= hopAt(a.landT) * a.hard
      }
    }
    // Parkour flourishes and in-character poses (visual only; see heroMoves.ts). Targets come from the hero's own state and the
    // tiles around it, weights ease on the virtual clock, nothing is allocated (shared pose buffers).
    if (!this.still) {
      // vault / kong: airborne at run speed over a lone one-tile obstacle
      const vaultT = mode === 'air' && a.jumped && a.soar === 0 && Math.abs(p.vx) >= 0.7 * PHYS.run && vy > -200 && this.bumpUnder(p) ? 1 : 0
      a.vault += (vaultT - a.vault) * ease(vaultT ? 0.035 : 0.07)
      if (a.vault < 0.01 && !vaultT) a.vault = 0
      if (a.vault > 0.01 && mode === 'air') {
        lerpPoseInto(pose, pose, Math.abs(p.vx) >= 0.95 * PHYS.run ? KONG : VAULT, smooth01(a.vault))
        rot += 0.14 * a.vault
        if (!pivot) pivot = DASH_PIVOT
      } else if (mode !== 'air') a.vault = 0
      // wall-run hint: sliding up a wall right after a dash into it (or straight up it)
      const intoWall = Math.abs(a.dashDx) < 0.35 || a.dashDx * p.wallDir > 0
      const wrT = mode === 'air' && p.wallDir !== 0 && vy < -25 && a.dashAge < 0.5 && intoWall ? 1 : 0
      a.wr += (wrT - a.wr) * ease(wrT ? 0.03 : 0.08)
      if (a.wr < 0.01 && !wrT) a.wr = 0
      if (a.wr > 0.01 && mode === 'air') {
        a.wrPh = (a.wrPh - (vy * dt) / WALLRUN_STEP) % 1
        lerpPoseInto(pose, pose, wallRunInto(a.fxPose, a.wrPh), smooth01(a.wr))
        if (a.wr > 0.5) {
          flip = p.wallDir < 0
          dx = -p.wallDir * 2.5 * a.wr
        }
      } else if (mode !== 'air') a.wr = 0
      if (p.grounded && !hold && !dashing) {
        const wd = this.world
        // ledge teeter: standing with one foot over the edge (only one of the two outer foot columns has ground under it)
        let edgeT = 0
        if (wd && mode === 'idle' && a.idleT > 0.2 && !p.onPlatform && !p.swim) {
          const row = Math.floor((p.inv ? p.y - 1 : p.y + p.h + 1) / T)
          const lo = wd.isSolid(Math.floor((p.x + 1) / T), row)
          const hi = wd.isSolid(Math.floor((p.x + p.w - 2) / T), row)
          if (lo !== hi) {
            edgeT = 1
            a.edgeSide = (hi ? -1 : 1) * p.facing
          }
        }
        a.edge += (edgeT - a.edge) * ease(edgeT ? 0.08 : 0.12)
        if (a.edge < 0.01 && !edgeT) a.edge = 0
        if (a.edge > 0.01 && mode === 'idle') teeterInto(pose, pose, this.t, a.edgeSide, smooth01(a.edge))
        // wall push: just ran into a wall and stopped (the renderer has no input; the leftover speed marks the arrival)
        let pushT = 0
        if (wd && mode === 'idle' && a.spd > 20 && wd.isSolid(Math.floor((p.x + (p.facing > 0 ? p.w + 1 : -1)) / T), Math.floor((p.y + p.h / 2) / T))) pushT = 1
        a.push += (pushT - a.push) * ease(pushT ? 0.05 : 0.1)
        if (a.push < 0.01 && !pushT) a.push = 0
        if (a.push > 0.01 && mode === 'idle') {
          lerpPoseInto(pose, pose, PUSH, smooth01(a.push))
          pose.tilt = (pose.tilt ?? 0) + 0.012 * Math.sin(this.t * 31) * a.push
        }
        // funicular cabin under way: braced stance, one hand out
        const pf = p.onPlatform
        const rideT = pf && pf.axis === 'n' && (pf.vs === 2 || pf.vs === 4) ? 1 : 0
        a.ride += (rideT - a.ride) * ease(rideT ? 0.12 : 0.15)
        if (a.ride < 0.01 && !rideT) a.ride = 0
        if (a.ride > 0.01 && mode === 'idle') {
          lerpPoseInto(pose, pose, RIDE, smooth01(a.ride))
          ky *= 1 + 0.006 * Math.sin(this.t * 37) * a.ride
          rot += 0.018 * Math.sin(this.t * 6.5) * a.ride
        }
      } else a.edge = a.push = a.ride = 0
    }
    // flourish flips on the 2nd and later chained air actions (visual only; cancelled the moment the body touches a wall or dashes)
    if (a.fxK === 1 || a.fxK === 2) {
      if (dashing || hold || mode !== 'air' || a.soar > 0 || this.still) {
        a.fxRes = a.fxAng - Math.PI * 2 * Math.round(a.fxAng / (Math.PI * 2))
        a.fxK = 0
        a.fxAng = 0
      } else {
        a.fxT += dt
        if (a.fxT >= FX_FLIP_T) {
          a.fxK = 0
          a.fxAng = 0
        } else {
          const [ang, tuck] = flipAt(a.fxT * (FLIP_T / FX_FLIP_T), this.flipTmp)
          a.fxAng = ang
          rot += ang
          pivot = DASH_PIVOT
          pose = lerpPoseInto(a.tmp, pose, TUCK, tuck * (a.fxK === 2 ? 1 : 0.55))
        }
      }
    }
    // signature chain move (everyone but Lina; heroMoves chainMoveInto): the same cancel rules as the flip, a leftover width eases back
    if (a.fxK === 5) {
      if (dashing || hold || mode !== 'air' || a.soar > 0 || this.still) {
        a.fxK = 0
        a.fxKx = this.chainFx.kx
        a.fxRes = a.fxAng
        a.fxAng = 0
      } else {
        a.fxT += dt
        if (a.fxT >= FX_FLIP_T) a.fxK = 0
        else {
          const cf = this.chainFx
          pose = chainMoveInto(mv.chain ?? 'horon', a.fxT / FX_FLIP_T, a.pkN % 2 === 1, pose, a.fxPose, cf)
          a.fxAng = cf.rot
          a.fxYaw = cf.yaw
          rot += cf.rot
          kx *= cf.kx
          ky *= cf.ky
          dy += cf.dy
          dx += cf.dx * (flip ? -1 : 1)
          pivot = DASH_PIVOT
        }
      }
    }
    if (a.fxK !== 5 && a.fxYaw) {
      a.fxYaw *= Math.exp(-dt / 0.05)
      if (a.fxYaw < 0.01) a.fxYaw = 0
    }
    if (a.fxKx !== 1) {
      a.fxKx += (1 - a.fxKx) * ease(0.05)
      if (Math.abs(1 - a.fxKx) < 0.01) a.fxKx = 1
      else kx *= a.fxKx
    }
    if (a.fxRes) {
      a.fxRes *= Math.exp(-dt / 0.06)
      if (Math.abs(a.fxRes) < 0.01) a.fxRes = 0
      else {
        rot += a.fxRes
        if (!pivot) pivot = DASH_PIVOT
      }
    }
    // takla (Lina): koşarken tam zıplamanın tepesinde her seferinde öne, yalnız çizim (`wantsFlip`); duvardan sekişte,
    // dash'te, tutunurken, uçarken ve "hareketi azalt"ta yok
    if (mv.flip && !this.still && mode === 'air' && !a.flipped && a.jumped && a.soar === 0 && a.wjT > 0.4 && vy > -140 && vy < 60 && wantsFlip(p.vx / PHYS.run, -a.jv / PHYS.jumpV, this.groundBelow(p, true))) {
      a.flipT0 = this.t
      a.flipped = true
    }
    if (this.t - a.flipT0 < FLIP_T) {
      if (dashing || hold || mode !== 'air' || a.soar > 0 || this.still) a.flipT0 = -9
      else {
        const [ang, tuck] = flipAt(this.t - a.flipT0, this.flipTmp)
        rot += ang
        pivot = DASH_PIVOT
        pose = lerpPoseInto(a.tmp, pose, TUCK, tuck)
      }
    }
    a.stopT += dt
    if (mode !== 'air') a.soar = 0
    if (!p.grounded || dashing || hold) a.skid = 0
    if (!dashing) a.spin = false
    // uçuş: ileri giderken bütün gövde yöne yatar (bacaklar geride akar); uçuştan çıkınca yumuşakça dikilir
    a.fly += (flyT - a.fly) * ease(mode === 'air' ? 0.16 : 0.05)
    if (a.fly > 0.004 && !dashing && !hold) {
      rot += (this.still ? 0.24 : 0.56) * a.fly
      pivot = DASH_PIVOT
    }
    // sudan çıkış: yüzerken yatık duran gövde birkaç karede dikilir (tek karede dikleşmez)
    if (dashing) a.swimRot = 0
    else if (!hold && a.swimRot !== 0) {
      a.swimRot *= Math.exp(-dt / 0.07)
      if (Math.abs(a.swimRot) < 0.01) a.swimRot = 0
      rot += a.swimRot
      if (!pivot) pivot = HERO_SIZE * 0.29
    }
    // dash bitti: gövde birkaç kare içinde dikilir; dönüş dikin biraz ötesine salınıp oturur, esneme söner
    // Yere temas ve duvar tutuşu havadaki hamlenin sonundan önce gelebilir.
    // a steeply tilted dash (Lina's near-horizontal glide) straightens up over more frames: 75 degrees in 3 frames read as a snap
    if (!dashing) a.rec = Math.max(0, a.rec - dt * (p.grounded || mode === 'wall' || hold ? 1.8 / Math.max(1, Math.abs(a.recRot) / 0.8) : 1))
    if (!dashing && !hold && a.rec > 0) {
      const r = a.rec / DASH_RECOVER
      const k = smooth01(r)
      pose = lerpPoseInto(a.tmp, pose, a.recPose, k)
      rot += a.recRot * (k - (this.still ? 0 : 0.2 * Math.sin(Math.PI * r) * (1 - r)))
      pivot = DASH_PIVOT
      // esneme sıfırın biraz ötesine geçer: çıkışta gövde yön boyunca bir an basılır (fren), sonra oturur
      const ks = k - (this.still ? 0 : 0.9 * Math.sin(Math.PI * r) * (1 - r))
      kx += (a.recK[0] - 1) * ks
      ky += (a.recK[1] - 1) * ks
    }
    // kip değişti: son çizilen pozdan yeni poza yumuşak geçiş (dash'ten çıkışı yukarıdaki toparlanma taşır)
    if (mode !== a.mode) {
      if (mode === 'dash') this.parkourAct(a, 3, mv)
      const d = XFADE[mode]
      a.xfDur = a.mode === 'dash' && mode !== 'hold' ? 0 : a.mode === 'air' && mode !== 'wall' ? Math.min(d, 0.07) : d
      a.xf = 0
      copyPose(a.from, a.prev)
      // Teli ya da suyu bırakırken dirseğin ±180° sınırını geçmesi tam tura dönüşmesin.
      if (a.mode === 'hold') {
        for (let i = 0; i < 2; i++)
          for (let j = 0; j < 2; j++)
            a.from.arms[i][j] += Math.round((pose.arms[i][j] - a.from.arms[i][j]) / 360) * 360
      }
      a.mode = mode
    }
    // taşıyan değişti (raya biniş, topa giriş ve atılış, kanca, baloncuk): poz, gövdenin yeri ve açısı son çizilenden akar
    if (p.ride !== a.rode) {
      a.rode = p.ride
      if (p.ride) {
        a.xf = 0
        a.xfDur = BOARD_T
        copyPose(a.from, a.prev)
        for (let i = 0; i < 2; i++)
          for (let j = 0; j < 2; j++) a.from.arms[i][j] += Math.round((pose.arms[i][j] - a.from.arms[i][j]) / 360) * 360
        a.boardT = 0
      }
    }
    const side = flip ? -1 : 1
    // gövde ortasının dünyadaki yeri: dönme noktasından `reach` kadar uzakta
    const reach = pivot - HERO_SIZE / 2
    let bodyX = p.x + p.w / 2 + dx - side * reach * Math.sin(rot)
    let bodyY = p.y + p.h + dy - pivot + reach * Math.cos(rot)
    if (p.ride && a.boardT < BOARD_T && !this.still) {
      if (a.boardT === 0) {
        a.boardX = a.bodyX - bodyX
        a.boardY = a.bodyY - bodyY
        const turn = a.bodyRot * side - rot
        a.boardRot = turn - Math.round(turn / (Math.PI * 2)) * Math.PI * 2
        // ışınlanma ya da yeniden doğuş: kayarak getirilmez
        if (Math.hypot(a.boardX, a.boardY) > 2 * T) a.boardX = a.boardY = a.boardRot = 0
      }
      a.boardT += dt
      const left = 1 - smooth01(Math.min(1, a.boardT / BOARD_T))
      bodyX += a.boardX * left
      bodyY += a.boardY * left
      rot += a.boardRot * left
      dx = bodyX - p.x - p.w / 2 + side * reach * Math.sin(rot)
      dy = bodyY - p.y - p.h + pivot - reach * Math.cos(rot)
    }
    a.bodyX = bodyX
    a.bodyY = bodyY
    a.bodyRot = rot * side
    // Tutuşta avuçlar ilk kareden itibaren sabit. Bırakınca kutu gövdeye yetişene kadar
    // düşüş kadar pay al, aşağı basarak inen oyuncu yukarı sıçramasın.
    if (p.hang || p.ride) {
      if (p.hang) a.xf = a.xfDur
      a.vflip = flip
      a.turnT = TURN_A + TURN_F + TURN_B
      a.holdDx = dx
      a.holdDy = dy
      a.holdRot = p.ride ? Math.atan2(Math.sin(rot), Math.cos(rot)) : rot
      a.holdPivot = p.ride ? pivot : (-CABLE_Y * HERO_SIZE) / 100
    } else if (a.holdDy || a.holdDx || a.holdRot) {
      a.holdDy = mode === 'air' ? Math.max(0, a.holdDy - (vy < 0 ? 160 : vy) * dt) : 0
      if (a.holdDy) dy += Math.min(a.holdDy, this.groundBelow(p, true))
      if (mode === 'air' && a.xf < a.xfDur) {
        const remaining = 1 - smooth01((a.xf + dt) / a.xfDur)
        dx += a.holdDx * remaining
        if (a.holdRot) {
          rot += a.holdRot * remaining
          pivot = a.holdPivot
        }
      } else a.holdDx = a.holdRot = 0
    }
    if (a.xf < a.xfDur) {
      a.xf += dt
      pose = lerpPoseInto(a.tmp, a.from, pose, smooth01(a.xf / a.xfDur))
    }
    // Yön değişimi gövdeyi gerçekten döndürür (21 Aralık 2026): `yaw` 0 yandan 1 öne gider, çizim tam önde simetriktir ve o anda
    // aynalanır, sonra yeni yöne açılır (heroDraw `YawCtx`: ezme değil, yüzeyde kayma). Yavaşken kısa bir an önde kalır (`front`),
    // koşarken durmadan geçer; dash anında döner, yalnız açılması görünür.
    a.spd = Math.max(Math.abs(p.vx), a.spd - a.spd * ease(0.3))
    const front = !hold && !p.swim && mode !== 'wall' && Math.abs(rot) < 0.05 && a.spd < TURN_FRONT_V
    const narrow = front ? TURN_K : TURN_K_RUN
    // baca sekmesi yönü her basışta çevirir: üç evreli dönüş ve savrulma her sekmede baştan başlayıp gövdeyi titretiyordu
    // (21 Aralık 2026, kullanıcı). Sekmede dash gibi hemen döner, yalnız kısa açılma görünür; yatış görünür açısını korur
    const hopTurn = flip !== a.vflip && a.hopT < 0.06 && !p.grounded
    if (hopTurn) {
      a.vflip = flip
      a.turnT = T_AF + TURN_B * 0.2
      if (a.hopT > 0) {
        if (mode === 'air') rot -= 2 * a.hopRot
        a.hopRot = -a.hopRot
      }
      a.hopYaw = 0
      // önceki kare ekranda yerinde kalarak yeni itişe açılır
      mirrorPose(a.from, a.prev)
      a.xfDur = 0.07
      // geçiş bu karede başlar: sonraki kareye kalırsa yeni poz bir kare aynasız görünüp geri sıçrıyordu
      a.xf = dt
      pose = lerpPoseInto(a.tmp, a.from, pose, smooth01(a.xf / a.xfDur))
      a.chain.sh = a.chain.sc = a.chain.sp = (flip ? -1 : 1) * 0.1
    } else if (flip !== a.vflip && a.turnT >= T_AF) {
      if (dashing) {
        a.vflip = flip
        a.turnT = T_AF + TURN_B * 0.5
      } else {
        // açılırken geri dönülürse aynı açıdan döner (gövde sıçramaz)
        const uB = a.turnT < T_AF + TURN_B ? (a.turnT - T_AF) / TURN_B : 1
        a.turnT = TURN_A * Math.max(1 - uB, a.brk)
        a.brk = 0
        // dönüşün itkisi: üst gövde, saç, atkı ve çanta eski yöne doğru geride kalır, yayla toparlanır
        a.tsv += TURN_KICK * (0.45 + 0.55 * Math.min(1, Math.abs(p.vx) / PHYS.run))
      }
    }
    let yaw = 0
    if (a.turnT < T_AF + TURN_B) {
      if (a.turnT < TURN_A && flip === a.vflip) a.turnT = T_AF + TURN_B * (1 - a.turnT / TURN_A)
      a.turnT += dt
      if (a.turnT < TURN_A) {
        yaw = smooth01(a.turnT / TURN_A)
        kx *= 1 - narrow * yaw
      } else if (a.turnT < T_AF && front) {
        yaw = 1
      } else {
        if (a.turnT < T_AF) a.turnT = T_AF
        if (a.vflip !== flip) {
          a.vflip = flip
          // Ayna yakın ve uzak yanı değiştirir: aynı kol ve bacak ekranda yerinde kalsın diye koşu evresi yarım adım kayar
          if (mode === 'run' && (pose === a.out || pose === a.tmp)) {
            a.ph = (a.ph + 0.5) % 1
            swapPair(pose.arms)
            swapPair(pose.legs)
            if (pose.feet) pose.feet.reverse()
            // sürmekte olan geçişin çıkış pozu da yan değiştirir, yoksa sonraki karede uzuvlar eski yanından gelir
            if (a.xf < a.xfDur) {
              swapPair(a.from.arms)
              swapPair(a.from.legs)
              if (a.from.feet) a.from.feet.reverse()
            }
          }
        }
        yaw = 1 - smooth01((a.turnT - T_AF) / TURN_B)
        kx *= 1 - narrow * yaw
      }
    } else a.vflip = flip
    flip = a.vflip
    if (a.fxYaw > yaw) yaw = a.fxYaw
    if (mode !== 'air' || a.hopT >= BACA_T) a.hopYaw *= Math.exp(-dt / 0.06)
    if (a.hopYaw < 0.004) a.hopYaw = 0
    if (a.hopYaw > yaw) yaw = a.hopYaw
    // Braking against the old direction already starts the turn: the torso comes around while the feet still slide
    // (the turn then continues from this angle, see `a.brk` above).
    const brkT = mode === 'brake' && !this.still && !dashing ? BRAKE_YAW : 0
    a.brk += (brkT - a.brk) * ease(brkT > a.brk ? 0.06 : 0.05)
    if (a.brk < 0.002) a.brk = 0
    if (a.brk > 0 && mode === 'brake') {
      yaw = smooth01(a.brk)
      kx *= 1 - narrow * yaw
    }
    // beklerken gövde bize doğru üç çeyreğe yarı döner (yalnız yan görünüş kâğıt gibi duruyordu); yürüyünce yana döner
    // imza hareketi çalarken gövde yana döner: üç çeyrekte omuz kayıp el eşyadan (yay, makine, tabak) ayrılıyordu
    // koşarken göğüs adımla birlikte hafifçe açılıp kapanır, zıplamanın tepesinde bize döner (yan görünüş düz kalmasın)
    const held = p.flame > 0 || p.brolly > 0 || p.load
    const restT = hold || held || this.still || dashing || pose.play ? 0
      : mode === 'idle' ? (a.idleT > 0.35 ? REST_YAW : 0)
      : mode === 'run' ? RUN_YAW * (1 + 0.5 * Math.sin(Math.PI * 2 * a.ph))
      : mode === 'air' && a.hopT >= BACA_T ? RUN_YAW + AIR_YAW * Math.max(0, 1 - Math.abs(vy) / 200) : 0
    a.rest += (restT - a.rest) * ease(restT > a.rest ? 0.3 : 0.08)
    if (a.rest > yaw) {
      kx *= 1 - TURN_K * 0.5 * (a.rest - yaw)
      yaw = a.rest
    }
    // dans: bölüm bitince, dans tuşuyla (M) ya da uzun beklemede; kıpırdayınca hemen bırakır
    const able = p.grounded && !hold && !dashing && !p.swim && !this.still && !p.inv && mode === 'idle' && a.idleT > 0 && a.push === 0 && a.ride === 0
    if (self) {
      if (!able) this.dance = null
      else if (this.danceWait > 0 && this.world) {
        this.danceWait = 0
        this.startDance(this.world)
      }
      this.danceWait = Math.max(0, this.danceWait - dt)
    }
    const asked = self ? this.dance : null
    const wait = a.idleT % DANCE_EVERY
    const dancing = !!asked || (p.grounded && !hold && !dashing && !p.swim && !this.still && !p.small && !p.inv
      && (this.world?.complete || (able && a.edge === 0 && wait > DANCE_FROM && wait < DANCE_FROM + DANCE_FOR)))
    const own = asked ?? (isDance(look?.dn) ? look.dn : 'ters')
    if (dancing && a.dnK === 0) {
      a.dnT = 0
      a.dnId = own
      a.dnX = 1
    } else if (dancing && a.dnX === 1 && a.dnId !== own) {
      // danstan dansa: eskisi sürerken yenisi üstüne açılır; geçiş bitmeden yeni geçiş başlamaz
      a.dnP = a.dnId
      a.dnPT = a.dnT
      a.dnId = own
      a.dnT %= 60 / BPM
      a.dnX = 0
    }
    a.dnX = Math.min(1, a.dnX + dt / 0.3)
    a.dnK = dancing ? Math.min(1, a.dnK + dt / 0.22) : Math.max(0, a.dnK - dt / 0.12)
    if (a.dnK > 0) {
      a.dnT += dt
      a.dnPT += dt
      if (asked && this.danceSong !== null) a.dnT = syncBeat(a.dnT, this.danceSong, dt)
      const u = smooth01(a.dnX)
      yaw += (danceYaw(a.dnId, a.dnT) * u + (u < 1 ? danceYaw(a.dnP, a.dnPT) * (1 - u) : 0) - yaw) * smooth01(a.dnK)
    }
    // dönüş yayı (sönümlü, kapalı adımlarla; kare hızından bağımsız)
    for (let n = 0, h = dt / 3; n < 3; n++) {
      a.tsv += (-TURN_W * TURN_W * a.tsp - 2 * TURN_Z * TURN_W * a.tsv) * h
      a.tsp += a.tsv * h
    }
    if (this.still) a.tsp = a.tsv = 0
    // Spine-like turn chain: head leads, chest follows the timeline above, hips trail; arms and tail settle on springs
    stepChain(a.chain, dt, a.vflip ? -1 : 1, yaw, front, a.turnT, a.tsp, this.still)
    // burguda bütün parçalar birlikte döner (gecikme aynalama anında sıçratırdı)
    if (a.spin && dashing) a.chain.hy = a.chain.py = a.chain.ay = yaw
    // bacaklar göğüsten sonra aynalanır: o ana dek eski yanlarında kalırlar
    if (a.chain.pm && mode === 'run' && a.turnT < T_ALL && (pose === a.out || pose === a.tmp)) {
      swapPair(pose.legs)
      if (pose.feet) pose.feet.reverse()
    }
    // Omurga: kalça bir kütle gibi hızlanınca göğüs geride kalır, başı göğüsten de geç izler (iki sönümlü yay zinciri).
    // Sürücü ivmenin ani değişimidir (yavaş ortalamadan farkı): sabit koşuda gövde kendi pozuyla durur, kalkışta,
    // fren yaparken ve yön değişince salınıp oturur. Dash, tutunma ve dönüş kendi pozunu taşır; orada yalnız söner.
    a.accS += (a.acc - a.accS) * ease(SPINE_SLOW)
    const drive = dashing || hold || p.swim || a.turnT < T_ALL || this.still ? 0
      : Math.max(-SPINE_CAP, Math.min(SPINE_CAP, ((a.acc - a.accS) * p.facing) / PHYS.accelGround))
    for (let n = 0, h = dt / 3; n < 3; n++) {
      a.scv += (-SPINE_G * drive - SPINE_W * SPINE_W * a.sc - 2 * SPINE_Z * SPINE_W * a.scv) * h
      a.sc += a.scv * h
      a.shv += (-HEAD_W * HEAD_W * (a.sh - a.sc) - 2 * HEAD_Z * HEAD_W * a.shv) * h
      a.sh += a.shv * h
    }
    a.sc = Math.max(-SPINE_MAX, Math.min(SPINE_MAX, a.sc))
    if (this.still) a.sc = a.scv = a.sh = a.shv = 0
    // gecikmeli izleme: atkı hızla açılır, yavaş söner; saç ve savrulma kısa gecikmeyle
    flowT *= mv.flow ?? 1
    a.flow += (flowT - a.flow) * ease(flowT > a.flow ? 0.05 : 0.22)
    // scarf and hair hang on loose springs: they overshoot on landing, on a stop and at the top of a jump, then settle
    if (this.still) {
      a.lift += ((pose.lift ?? 0) - a.lift) * ease(0.09)
      a.hair += ((pose.hair ?? 0) - a.hair) * ease(0.07)
      a.liftV = a.hairV = 0
    } else
      for (let n = 0, h = dt / 4; n < 4; n++) {
        a.liftV += (TAIL_W * TAIL_W * ((pose.lift ?? 0) - a.lift) - 2 * TAIL_Z * TAIL_W * a.liftV) * h
        a.lift = Math.max(-1.25, Math.min(1.25, a.lift + a.liftV * h))
        a.hairV += (TAIL_W * TAIL_W * ((pose.hair ?? 0) - a.hair) - 2 * TAIL_Z * TAIL_W * a.hairV) * h
        a.hair = Math.max(-0.5, Math.min(1.45, a.hair + a.hairV * h))
      }
    // sonuç, bu oyuncuya ait tampona yazılır (kare başına nesne ayrılmaz)
    if (pose !== a.out) copyPose(a.out, pose)
    a.out.lift = a.lift
    a.out.hair = a.hair
    if (a.tsp) {
      // geride kalan üst gövde geriye yaslanır; saç ve çanta (kuyruk yayı `tq`: kollardan da geç) eski yöne savrulur
      const tq = a.chain.tq
      a.out.tilt = (a.out.tilt ?? 0) - 0.07 * a.tsp
      a.out.hair = Math.min(1.3, a.hair + Math.abs(a.tsp) * 0.25 + Math.abs(tq) * 0.4)
      a.out.sway = (a.out.sway ?? 0) + a.tsp * 0.4 + tq * 0.7
    }
    if ((a.chain.aq || a.chain.tq) && !hold && !dashing) {
      // kollar göğüsten sonra, öbür kol (uzak) bir evre daha geç: omurga gibi sırayla yerleşir (derece)
      const near = a.chain.aq * TURN_ARM_SWING
      const far = a.chain.tq * TURN_ARM_SWING
      a.out.arms[1][0] -= near
      a.out.arms[1][1] -= near * 0.6
      a.out.arms[0][0] -= far
      a.out.arms[0][1] -= far * 0.6
    }
    if (a.sc || a.sh) {
      // göğüs kalçadan eğilir, baş göğsün gerisinde kalıp yetişir; saç ve sırt eşyası salınımı izler
      a.out.tilt = (a.out.tilt ?? 0) + a.sc
      a.out.head = (a.out.head ?? 0) + (a.sh - a.sc) * HEAD_LAG
      a.out.sway = (a.out.sway ?? 0) + a.sc * 1.2
      a.out.hair = Math.min(1.3, (a.out.hair ?? 0) + Math.abs(a.shv) * 0.05)
    }
    // omurga eğrisi: göğüs geride kalınca bel öne çıkar, öne düşünce sırt yuvarlanır. Bel altındaki kumaş hızın gerisinden gelir, durunca
    // öne savrulup oturur
    const hemT = this.still || dashing || hold ? 0 : Math.max(-1.4, Math.min(1.4, (p.vx * (flip ? -1 : 1)) / PHYS.run)) * -1.7
    for (let n = 0, h = dt / 3; n < 3; n++) {
      a.hemV += (HEM_W * HEM_W * (hemT - a.hem) - 2 * HEM_Z * HEM_W * a.hemV) * h
      a.hem += a.hemV * h
    }
    if (this.still) a.hem = a.hemV = 0
    // dizler karına gelince sırt yuvarlanır, bacaklar geride kalınca göğüs açılır. Tutunurken omuz yerindedir: eller tel ve halattan ayrılmaz
    a.bendK = hold ? 0 : a.bendK + (1 - a.bendK) * ease(0.1)
    a.out.bend = Math.max(-3.4, Math.min(2.6, 0.6 - a.sc * 13 - (a.out.legs[0][0] + a.out.legs[1][0]) * 0.0225)) * a.bendK
    a.out.hem = a.hem
    // a lying swimmer's scarf streams back along the body, a little above it, instead of standing on the neck like a flag
    a.out.trail = a.swimRot > SCARF_FLOAT ? SCARF_FLOAT - a.swimRot : 0
    a.out.front = undefined
    if (a.dnK > 0) {
      const k = smooth01(a.dnK)
      const u = smooth01(a.dnX)
      if (u < 1) danceInto(a.out, a.frontP, a.dnP, a.dnPT, k * (1 - u))
      danceInto(a.out, a.front, a.dnId, a.dnT, k * u)
      a.front.w = k
      if (u < 1) mixFront(a.front, a.frontP, u)
    }
    const free = !hold && !dashing && !p.swim && mode !== 'wall'
    const armTo = (k: number, on: boolean) => (this.still ? +(on && free) : k + (+(on && free) - k) * ease(on && free ? 0.05 : 0.07))
    a.foreK = armTo(a.foreK, held && !p.load && !p.canopy)
    a.upK = armTo(a.upK, p.canopy || p.load)
    a.farK = armTo(a.farK, p.load)
    // tavanın ya da duvarın dibinde kubbe yarı kapanır: rafın içine çiziliyordu (elle oynanan Selanik)
    if (a.upK > 0) {
      const row = Math.floor((p.y - 16) / T)
      const shut = [-13, 0, 13].some((d) => this.world!.isSolid(Math.floor((p.x + p.w / 2 + d) / T), row))
      a.roomK += ((shut ? 0.5 : 1) - a.roomK) * ease(0.07)
    }
    heldInto(a.out, a.foreK, a.upK, a.farK)
    this.plantFeet(p, a, flip, kx, yaw, dx, dt)
    // Çok erken kesilen hamle de ekranda görülen son pozdan açılır.
    if (dashing) copyPose(a.recPose, a.out)
    pose = a.out
    const moving = hold ? hold.moving : Math.abs(p.vx) > 40 || !p.grounded
    // Küçülme ve büyüme: yaylı ölçek, ayak yerinde. Tutunurken eller yerinde kalır (pivot kadar pay)
    const small = p.small ? SMALL_K : 1
    for (let n = 0, h = dt / 4; n < 4; n++) {
      a.sizeV += (SIZE_W * SIZE_W * (small - a.size) - 2 * (this.still ? 1 : SIZE_Z) * SIZE_W * a.sizeV) * h
      a.size += a.sizeV * h
    }
    if (Math.abs(small - a.size) < 0.002 && Math.abs(a.sizeV) < 0.02) {
      a.size = small
      a.sizeV = 0
    }
    dx *= a.size
    if (p.hang > 1) dy -= (1 - a.size) * pivot
    else dy *= a.size
    // Yerçekimi dönünce havada öne takla: gövde kutusunun ortasında yarım tur döner, tam önden göründüğü anda aynalanır; sonunda baş aşağı
    // ama aynı yöne bakar, ayaklar tavandadır
    const target = p.inv ? 1 : 0
    if (a.inv !== target) a.fit = true
    if (a.inv !== target) a.inv = this.still ? target : Math.max(0, Math.min(1, a.inv + (target ? dt : -dt) / INV_T))
    let turn = 0
    if (a.inv > 0) {
      const e = smooth01(a.inv)
      // dönüş yönü tur başlarkenki yüze göre sabit kalır: yarıda yön tuşu gövdeyi ters savurmaz
      if (a.inv < 1 && a.invDir === 0) a.invDir = flip ? -1 : 1
      turn = (a.invDir || 1) * Math.PI * e
      if (a.inv === 1) a.invDir = 0
      const side = 1 - Math.abs(1 - 2 * e)
      if (side > yaw) {
        yaw = side
        a.chain.hy = a.chain.py = a.chain.ay = side
      }
      const curl = Math.sin(Math.PI * e)
      if (curl > 0.01) lerpPoseInto(pose, pose, TUCK, 0.85 * curl)
      if (e > 0.5) flip = !flip
      // pozun dikey payı gövdeyle birlikte ters döner
      dy *= Math.cos(Math.PI * e)
    } else a.invDir = 0
    // Takladan çıkan gövde henüz öbür yüzeye varmadı: baş, terk edilen zemine (tavana) gömülmesin diye çizim uzaklaşana dek kaydırılır
    if (a.fit) {
      const out = this.headFit(p, HERO_SIZE * a.size) * (target ? smooth01(a.inv) : 1 - smooth01(a.inv))
      dy += out
      if (a.inv === target && out === 0) a.fit = false
    }
    // alçak tavan: çarpışma kutusu 14 px, çizim 31 px. Zıplarken baş taşa girmesin diye gövde toplanır ve payı kadar alçalır (yalnız çizim)
    const into = !a.fit && !p.grounded && !p.inv && a.inv === 0 && !p.hang && p.ride !== LIFTED.mochi && !p.swim ? Math.max(0, this.headFit(p, HERO_SIZE * a.size)) : 0
    a.low = this.still ? into : a.low + (into - a.low) * (1 - Math.exp(-dt * (into > a.low ? LOW_IN : LOW_OUT)))
    let shrink = 1
    if (a.low > 0.05) {
      const k = Math.min(1, a.low / LOW_FULL)
      pose = lerpPoseInto(a.tmp, pose, TUCK, 0.85 * k)
      dy += Math.min(a.low * 0.72, this.groundBelow(p, true))
      shrink = 1 - 0.1 * k
    }
    return { pose, rot, pivot: pivot * a.size, dx, dy, flip, kx, ky, moving, flow: a.flow + Math.abs(a.chain.tq) * 0.9, brake, yaw, chain: a.chain, size: HERO_SIZE * a.size * shrink, turn, axis: p.h / 2 }
  }

  /**
   * Basan ayak yerinde kalır (22 Aralık 2026): koşu döngüsü tabanı zemine zaten kilitler, ama kalkışta, durmada ve poz geçişinde karışan
   * pozlar ayağı sürüklüyordu. Taban yere değdiği anda dünyadaki yeri saklanır, bacak ters kinematikle oraya uzanır; ayak kalkınca fark
   * söner. Kayması gereken yerde (fren, buz, bant, dönüş) kilit yoktur.
   */
  private plantFeet(p: Player, a: HeroAnim, flip: boolean, kx: number, yaw: number, dx: number, dt: number) {
    const q = a.plant
    const on = p.grounded && (a.mode === 'run' || a.mode === 'idle') && a.turnT >= T_ALL && !p.swim && !p.onIce && !p.belt && a.skid < 0.2
    // aynalanınca yakın ayak uzak ayağın yerine geçer
    if (q.flip !== flip || q.base !== p.onPlatform) {
      if (q.flip !== flip) q.off.reverse()
      q.flip = flip
      q.base = p.onPlatform
      q.on[0] = q.on[1] = false
    }
    const dir = a.chain.pm ? -1 : 1
    const f = 1 - a.chain.py * 0.86
    const u = (flip ? -1 : 1) * kx * a.size * (HERO_SIZE / 100)
    const at = p.x - (p.onPlatform?.x ?? 0) + dx + u * (a.out.lean ?? 0) * (1 - yaw)
    for (let i = 0; i < 2; i++) {
      if (on && soleGap(a.out, i) < 1.3) {
        const x = at + u * dir * (a.chain.py * (i ? -6.5 : 7) + soleX(a.out, i) * f)
        if (!q.on[i]) {
          q.on[i] = true
          q.at[i] = x + q.off[i]
        }
        q.off[i] = Math.max(-PLANT_MAX, Math.min(PLANT_MAX, q.at[i] - x))
        // beklerken duruş yavaşça kendi yerine oturur; çok geride kalan ayak sürüklenir
        q.at[i] = x + q.off[i] * (a.mode === 'idle' ? Math.exp(-dt / 0.7) : 1)
      } else {
        q.on[i] = false
        q.off[i] *= Math.exp(-dt / 0.1)
      }
      // bacak boyunun yetmediği kadarı kilitten düşer: fark birikip ayağı sonradan sıçratmaz
      if (Math.abs(q.off[i]) > 0.02) q.off[i] = shiftSole(a.out, i, q.off[i] / (u * dir * f)) * u * dir * f
    }
  }

  /**
   * Parkour flow, derived from the hero's own air actions (wall jump, chimney hop, dash): the chain grows while each action
   * follows the last within `PARKOUR_WIN`, and resets when the hero stands on the ground again. The 2nd and later wall jumps
   * or hops get the hero's own move (a flip for Lina only); a dash right after a wall jump or hop gets a corkscrew. (When the sim exposes `World.flow`, this can
   * read it instead.)
   */
  private parkourAct(a: HeroAnim, kind: number, mv: MoveStyle) {
    if (a.pkT < 0.04) return
    const gap = a.pkT
    const prev = a.pkKind
    a.pkN = gap < PARKOUR_WIN ? a.pkN + 1 : 1
    a.pkT = 0
    a.pkKind = kind
    if (this.still) return
    if (kind === 3) a.spin = !!mv.cork && (prev === 1 || prev === 2) && gap < CORK_WIN
    // baca sekmesinde (kind 2) araya takla ya da imza hamlesi girmez (21 Aralık 2026, kullanıcı: "üst üste basınca animasyon
    // hiç iyi hissettirmiyor"): sekmeler 0,2-0,35 sn arayla gelir, her ikincide bir takla gövdeyi karmakarışık gösteriyordu
    else if (kind !== 2 && a.hopT >= PARKOUR_WIN && a.pkN >= 2 && a.fxK === 0 && mv.chain) {
      // only Lina somersaults; every other traveller chains their own move (heroMoves chainMoveInto)
      a.fxK = mv.chain === 'flip' ? (a.pkN % 2 ? 1 : 2) : 5
      a.fxT = 0
      a.fxAng = 0
    }
  }

  /** The row of the first solid tile at or below the feet row in column `tx` (99: none within 3 rows) */
  private groundRow(tx: number, r0: number): number {
    const w = this.world
    if (!w) return 99
    for (let ty = r0; ty <= r0 + 3; ty++) if (w.isSolid(tx, ty)) return ty
    return 99
  }

  /** The hero is just above a lone one- or two-tile-wide obstacle that is exactly one tile higher than the ground on both sides */
  private bumpUnder(p: Player): boolean {
    if (p.inv) return false
    const r0 = Math.floor((p.y + p.h - 2) / T)
    const cx = Math.floor((p.x + p.w / 2) / T)
    for (let tx = cx - 1; tx <= cx + 1; tx++) {
      const s = this.groundRow(tx, r0)
      if (s === 99) continue
      const gap = s * T - (p.y + p.h)
      if (gap < -3 || gap > 26) continue
      if (this.groundRow(tx - 1, r0) - s !== 1) continue
      const a1 = this.groundRow(tx + 1, r0)
      if (a1 - s === 1 || (a1 === s && this.groundRow(tx + 2, r0) - s === 1)) return true
    }
    return false
  }

  /** ayakları `p`nin bastığı yöndeki yüzünde, boyu `size` olan çizimin başı arkasındaki taşa ne kadar giriyor (px; + aşağı kaydır) */
  private headFit(p: Player, size: number): number {
    const w = this.world
    if (!w) return 0
    const tx = Math.floor((p.x + p.w / 2) / T)
    if (p.inv) {
      for (let ty = Math.floor((p.y + p.h - 1) / T); ty * T < p.y + size; ty++) if (w.isSolid(tx, ty)) return ty * T - p.y - size
    } else for (let ty = Math.floor(p.y / T); (ty + 1) * T > p.y + p.h - size; ty--) if (w.isSolid(tx, ty)) return (ty + 1) * T - (p.y + p.h - size)
    return 0
  }

  /** İniş pozu ve toz yalnız basılacak yüzeyde. Takla içinse tehlikeye kadar olan boşluğu ölç. */
  private groundBelow(p: Player, clearance = false): number {
    const w = this.world
    if (!w || (!clearance && (p.swim || p.lift))) return 99
    if (p.inv) {
      // baş aşağı: ayağın "altı" tavandır
      for (let ty = Math.floor((p.y - 0.01) / T), n = 0; n < 5; ty--, n++)
        for (let tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w - 1) / T); tx++) if (w.isSolid(tx, ty)) return Math.max(0, p.y - (ty + 1) * T)
      return 99
    }
    const foot = p.y + p.h
    const tx0 = Math.floor(p.x / T)
    const tx1 = Math.floor((p.x + p.w - 0.001) / T)
    const ty0 = Math.floor(foot / T)
    let surface = foot + 99
    let stop = Infinity
    for (let ty = ty0; ty <= ty0 + 2 && ty * T < Math.min(surface, stop); ty++) {
      const top = ty * T
      for (let tx = tx0; tx <= tx1; tx++) {
        const tile = w.tile(tx, ty)
        if (w.isSolid(tx, ty) || (tile === ONEWAY && p.dropTimer <= 0 && foot <= top + 0.5)) surface = top
        // Diken ve suda World.interactions yanlardan iki piksel bağışlar.
        if (p.x + 2 >= (tx + 1) * T || p.x + p.w - 2 <= tx * T) continue
        if (tile === WATER) stop = Math.min(stop, top + 6)
        else if (tile === SWIM) stop = Math.min(stop, top)
        else if (!this.hiddenSpikes && tile === SPIKE_UP) stop = Math.min(stop, top + 9)
        else if (!this.hiddenSpikes && tile === SPIKE_DOWN) stop = Math.min(stop, top)
      }
    }
    if (p.dropTimer <= 0 && surface > foot) {
      for (const c of w.crates)
        if (c.vy === 0 && c.sunk <= 0 && c.y < surface && foot <= c.y + 0.5 && p.x < c.x + c.w && p.x + p.w > c.x) surface = c.y
      platforms: for (const pl of w.platforms) {
        if (pl.under || pl.y >= surface || foot > pl.y + Math.abs(pl.dy) + 1 || p.x >= pl.x + pl.w || p.x + p.w <= pl.x) continue
        // Dönen tepsi taşa gömülmüşken basılamaz (World.landingAt).
        if (pl.axis === 'g') {
          for (let ty = Math.floor((pl.y - p.h) / T); ty * T < pl.y; ty++)
            for (let tx = tx0; tx <= tx1; tx++) if (w.isSolid(tx, ty)) continue platforms
        }
        surface = pl.y
      }
    }
    if (stop < surface) return clearance ? Math.max(0, stop - foot) : 99
    return Math.max(0, surface - foot)
  }

  /** Simülasyonun ortak dash sesi tek olaydır. Görsel efekt her oyuncunun kendi hareketinden doğar. */
  private updateDash(p: Player, path: DashTrail, look: Look, scarf?: string) {
    if (this.still || p.dead) {
      path.clear()
      return
    }
    const moving = path.active
    if (!path.sample(p, this.t)) {
      if (moving && !path.active && p.grounded && !p.swim)
        this.addFx({ kind: 'puff', x: p.x + p.w / 2, y: soleOf(p), ty: p.inv ? -1 : 0, life: 0.25, dir: p.facing, size: 2.1, color: this.dustTone() })
      return
    }
    const cx = p.x + p.w / 2
    const cy = p.y + p.h / 2
    const [dx, dy] = p.dashDir
    if (path === this.dashTrail) this.kick = { t: this.t, dx, dy }
    const tint = scarf ?? baseSkin(look).scarf
    this.addFx({ kind: 'ring', x: cx - dx * 3, y: cy - dy * 3, life: 0.2, dir: 0, size: 9, color: rgbOf(tint) })
    if (!p.swim && (p.grounded || this.groundBelow(p) < 2))
      this.addFx({ kind: 'puff', x: cx - dx * 5, y: soleOf(p), ty: p.inv ? -1 : 0, life: 0.36, dir: dx < 0 ? 1 : -1, size: 3.2, color: this.dustTone() })
    const trail = moveStyle(look).trail
    if (trail === 'paint') {
      // Lale: dash'in gerisinde sırayla açılan renk renk boya lekeleri
      for (let i = 0; i < 5; i++) {
        const side = (i % 2 ? 1 : -1) * (2 + (i % 3))
        this.addFx({ kind: 'splat', x: cx - dx * (3 + i * 7) - dy * side, y: cy - dy * (3 + i * 7) + dx * side, life: 0.9, dir: i * 1.3, size: 2.2 + (i % 3) * 0.7, color: PAINTS[i % PAINTS.length] }, i * 0.035)
      }
    } else if (trail === 'spice') {
      // Defne: geriye pul biber, fıstık ve safran taneleri saçılır
      for (let i = 0; i < 9; i++) {
        const a = Math.atan2(-dy, -dx) + (i / 8 - 0.5) * 1.6
        const v = 50 + (i % 3) * 30
        this.particles.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0.5, max: 0.5, color: SPICE[i % SPICE.length], size: i % 3 === 0 ? 2 : 1, grav: 160 })
      }
    }
  }

  /** Co-op eşi: oyuncuyla aynı pozlar; dash hakkı bitince atkısı soluklaşır */
  private drawPartner(w: World) {
    const q = w.partner
    if (!q || q.dead) return
    const m = this.heroAnim(q, false)
    if ((this.t + 1.7) % 3.4 < 0.12) m.pose.blink = true
    const spent = !w.dashReady(q)
    this.heroes.push({ look: this.partnerLook, pose: m.pose, x: q.x + q.w / 2 + m.dx, y: q.y + q.h + m.dy, flip: m.flip, alpha: 1, ghost: false, moving: m.moving, sx: m.kx, sy: m.ky, rot: m.rot, pivot: m.pivot, size: m.size, turn: m.turn, axis: m.axis, flow: m.flow, scarf: spent ? '#7f8ca8' : q.paint ? paintOf(q.paint).base : this.partnerScarf?.color, scarfS: spent ? '#5a6680' : q.paint ? paintOf(q.paint).deep : this.partnerScarf?.shade, acc: this.partnerAcc, rim: 'partner', yaw: m.yaw, chain: m.chain })
  }

  private drawPlayer(w: World, dt: number, hdX: number, hdY: number) {
    const p = w.player
    const look = this.character.id
    // sert iniş için düşüş hızı izlenir (bekleme süresi heroAnim'de: duruşun canlı hareketleri onunla başlar)
    if (!p.grounded) this.airVy = Math.max(this.airVy, p.inv ? -p.vy : p.vy)
    const m = p.dead ? null : this.heroAnim(p, true)
    // nitro alev izi: koştukça ayakların arkasından turuncu kıvılcım (mesafeye göre, kare hızından bağımsız)
    // Hızlı Koşu kuralında aynı iz seyrek ve serin: yalnız hızın normal koşuyu geçtiği anlarda, açık esinti çizgileri
    const fast = p.nitro <= 0 && !!w.level.fastRun && Math.abs(p.vx) > PHYS.run + 4
    if (!this.still && (p.nitro > 0 || fast) && !p.dead && Math.abs(p.vx) > 20) {
      const at = this.nitroAt
      if (!at || Math.hypot(p.x - at[0], p.y - at[1]) >= (fast ? 9 : 5)) {
        const n = (this.streakN = (this.streakN + 1) % 6)
        const back = -Math.sign(p.vx)
        if (fast) this.particles.push({ x: p.x + p.w / 2 + back * 6, y: soleOf(p) - (5 + (n % 3) * 4) * (p.inv ? -1 : 1), vx: back * 55, vy: -4, life: 0.24, max: 0.24, color: n % 2 ? 'rgba(235,248,255,0.8)' : 'rgba(170,225,255,0.75)', size: 1, grav: 0 })
        else this.particles.push({ x: p.x + p.w / 2 + back * 5, y: soleOf(p) - (4 + (n % 3) * 3) * (p.inv ? -1 : 1), vx: back * 40, vy: -18 - (n % 2) * 14, life: 0.3, max: 0.3, color: n % 3 === 0 ? '#ffe27a' : '#ff9a3c', size: n % 2 ? 1 : 2, grav: -40 })
        this.nitroAt = [p.x, p.y]
      }
    } else this.nitroAt = null
    // sudan sıçrayarak çıkış: yüzeyde küçük halka (dalışınki sim olayıyla, sesli)
    if (this.wasSwim && !p.swim && !p.dead && p.vy < 0) {
      const sy = this.surfaceY(w, p.x + p.w / 2, p.y + p.h - 1)
      if (sy !== null) this.addFx({ kind: 'ripple', x: p.x + p.w / 2, y: sy, life: 0.7, dir: 0, size: 12, color: '235,252,255' })
    }
    this.wasSwim = p.swim && !p.dead
    // karlı şehirde ayak izi: yalnız sabit zeminde, mesafeye göre (kare hızından bağımsız), sol-sağ sırayla
    if (m && p.grounded && !p.swim && Math.abs(p.vx) > 15 && !w.level.indoor && CITY[this.city].weather === 'snow') {
      const fx = p.x + p.w / 2
      const fy = p.y + p.h
      const at = this.printAt
      if ((!at || Math.abs(fx - at[0]) >= PRINT_GAP || at[1] !== fy) && w.isSolid(Math.floor(fx / T), Math.floor((fy + 1) / T))) {
        this.printFoot = -this.printFoot
        this.addFx({ kind: 'print', x: fx + this.printFoot * 1.2, y: fy, life: PRINT_LIFE, dir: this.printFoot, size: 1, color: '' })
        this.printAt = [fx, fy]
      }
    }
    if (!m) return

    // göz kırpma: oyuncunun kendi saati (bekleme pozu zaten kırpar; koşarken de ara sıra)
    const pose = m.pose
    if (this.t % 3.4 < 0.12) pose.blink = true
    const footX = p.x + p.w / 2
    const footY = p.y + p.h
    // dans ışığı: dans tuşuyla ya da bölüm bitince yakılır; kıpırdayınca yolcudan önce değil, onunla birlikte söner
    const a = this.anims.get(p)!
    const lit = a.dnK > 0 && (this.dance !== null || w.complete)
    if (lit) this.disco = { k: this.disco.k, x: footX, y: footY, t: a.dnT }
    this.disco.k = lit ? Math.min(1, this.disco.k + dt / 0.5) : Math.max(0, this.disco.k - dt / 0.22)
    this.drawDiscoHD(hdX, hdY, false)
    // Agra: eksene göre ters aynalı, soğuk tonlu yansı (bulmaca onunla çözülür)
    const twin = w.harika?.twins.length ? twinOf(w.harika, p) : null
    if (twin) this.heroes.push({ look, pose, x: twin.x - m.dx, y: footY + m.dy, flip: !m.flip, alpha: 0.95, ghost: true, moving: m.moving, sx: m.kx, sy: m.ky, scarf: '#8fb8f0', scarfS: '#5f86c8', acc: this.accessory, rot: m.rot, pivot: m.pivot, size: m.size, turn: -m.turn, axis: m.axis, flow: m.flow, yaw: m.yaw, chain: m.chain, tint: 'rgba(48,88,200,0.42)' })
    // dash hakkı bitince atkı soluklaşır: ne zaman yeniden dash atabileceğin görünür
    const spent = !w.dashReady(p)
    this.heroes.push({ self: true, look, pose, x: footX + m.dx, y: footY + m.dy, flip: m.flip, alpha: 1, ghost: false, moving: m.moving, sx: m.kx, sy: m.ky, scarf: spent ? '#7f8ca8' : p.paint ? paintOf(p.paint).base : this.scarf?.color, scarfS: spent ? '#5a6680' : p.paint ? paintOf(p.paint).deep : this.scarf?.shade, acc: this.accessory, rot: m.rot, pivot: m.pivot, size: m.size, turn: m.turn, axis: m.axis, flow: m.flow, rim: 'light', yaw: m.yaw, chain: m.chain })

    this.petTimer = Math.max(0, this.petTimer - dt)
    // koşu tozu ve duvar kayma kıvılcımı
    this.dustTimer -= dt
    if (!this.still && this.dustTimer <= 0) {
      // ters yerçekiminde ayaklar tavandadır: toz oradan çıkar ve aşağı savrulur
      const up = p.inv ? -1 : 1
      const sole = p.inv ? p.y : footY
      if (m.brake) {
        // fren tozu: kayan ayağın önünden, kayış yönüne savrulur
        const d = Math.sign(p.vx)
        this.particles.push({ x: footX + d * 5, y: sole - up, vx: d * (30 + (this.streakN = (this.streakN + 1) % 6) * 6), vy: -22 * up, life: 0.3, max: 0.3, color: 'rgba(230,220,200,0.75)', size: this.streakN % 2 ? 1 : 2, grav: 60 * up })
        this.dustTimer = 0.035
      } else if (p.grounded && Math.abs(p.vx) > 60) {
        // the step kicks up what the ground is made of: snow powder, wet-stone droplets, grass blades, plain dust elsewhere
        const kick = this.groundKick(w, footX, p.inv ? sole - 2 : footY, p.onWet)
        this.particles.push({ x: footX - p.facing * 5, y: sole - up, vx: -p.facing * 20, vy: kick.vy * up, life: kick.life, max: kick.life, color: kick.color, size: kick.size, grav: kick.grav * up })
        if (p.onWet) this.addFx({ kind: 'ripple', x: footX - p.facing * 3, y: sole - 0.5 * up, life: 0.38, dir: 0, size: 4.5, color: '205,232,250' })
        this.dustTimer = 0.09
      } else if (!p.grounded && p.wallDir !== 0 && p.vy > 20) {
        this.particles.push({ x: p.wallDir > 0 ? p.x + p.w : p.x, y: p.y + 4, vx: -p.wallDir * 15, vy: 10, life: 0.3, max: 0.3, color: 'rgba(255,240,200,0.8)', size: 1, grav: 60 })
        this.dustTimer = 0.06
      }
    }
  }

  private dustTimer = 0

  /** run-dust look by ground: fixed table, no allocation beyond the particle itself (the caller pushes it) */
  private groundKick(w: World, x: number, y: number, wet: boolean) {
    if (wet) return { color: 'rgba(190,226,248,0.8)', size: 1, life: 0.3, vy: -26, grav: 90 }
    const cap = groundCap(this.city)
    const solid = w.isSolid(Math.floor(x / T), Math.floor((y + 1) / T))
    if (!solid) return { color: 'rgba(230,220,200,0.7)', size: 1, life: 0.35, vy: -18, grav: 40 }
    if (CITY[this.city].weather === 'snow' || cap === 'snow') return { color: 'rgba(246,250,255,0.85)', size: 2, life: 0.4, vy: -14, grav: 30 }
    if (cap === 'grass') return { color: 'rgba(122,168,82,0.85)', size: 1, life: 0.42, vy: -24, grav: 55 }
    if (cap === 'dry') return { color: 'rgba(214,184,108,0.85)', size: 1, life: 0.4, vy: -22, grav: 50 }
    return { color: 'rgba(230,220,200,0.7)', size: 1, life: 0.35, vy: -18, grav: 40 }
  }
  /** Uçuşa geçiş vuruşunun zamanı her yolcu için ayrı tutulur. */
  private readonly flapAt = new WeakMap<Player, number>()
  private petTimer = 0
  private drawParticles(b: Ctx, dt: number) {
    stepChips(this.chips, dt)
    drawChips(b, this.chips)
    // Canlı parçaları sırayı koruyarak aynı diziye sıkıştır. Boş sahnede dizi ayrılmaz.
    let live = 0
    for (const pt of this.particles) {
      pt.life -= dt
      pt.vy += pt.grav * dt
      pt.x += pt.vx * dt
      pt.y += pt.vy * dt
      if (pt.life <= 0) continue
      this.particles[live++] = pt
      b.globalAlpha = Math.min(1, pt.life / 0.4)
      // yuvarlak zerre: aynı kütle, köşesiz
      const r = pt.size * 0.58
      b.beginPath()
      b.arc(pt.x + pt.size / 2, pt.y + pt.size / 2, r, 0, Math.PI * 2)
      b.fillStyle = pt.color
      b.fill()
    }
    b.globalAlpha = 1
    this.particles.length = live
    live = 0
    for (const pp of this.pops) {
      pp.life -= dt
      if (pp.life > 0) this.pops[live++] = pp
    }
    this.pops.length = live
  }

  private popFamily: string | null = null
  /** sayfanın başlık fontu (next/font değişkeni); bulunamazsa sistem yazısı */
  private popFont() {
    if (this.popFamily === null) {
      const v = typeof document !== 'undefined' ? getComputedStyle(document.body).getPropertyValue('--font-title').trim() : ''
      this.popFamily = v ? `${v}, system-ui, sans-serif` : 'system-ui, sans-serif'
    }
    return this.popFamily
  }

  /** Kombo ve +1 yazıları: büyüyerek belirir, süzülerek kaybolur; ana tuvalde net çizilir */
  private drawPops(c: Ctx, cx: number, cy: number, sc: number) {
    if (!this.pops.length) return
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    for (const pp of this.pops) {
      const age = pp.max - pp.life
      const grow = Math.min(1, age / 0.12)
      const size = Math.round(sc * (pp.big ? 6 : 4.5) * (0.6 + 0.4 * grow + (age < 0.18 ? 0.15 * Math.sin((age / 0.18) * Math.PI) : 0)))
      const hero = pp.follow
      if (hero?.dead) continue
      const x = ((hero ? hero.x + hero.w * 0.5 : pp.x) - cx) * sc
      const y = ((hero ? (hero.inv ? hero.y + hero.h + 25 : hero.y - (hero.small ? 16 : 25)) : pp.y - age * 16) - cy) * sc
      c.globalAlpha = Math.min(1, pp.life / 0.3)
      c.font = `700 ${size}px ${this.popFont()}`
      c.lineWidth = Math.max(2, sc * 1.1)
      c.strokeStyle = '#120f1a'
      c.strokeText(pp.text, x, y)
      c.fillStyle = pp.color
      c.fillText(pp.text, x, y)
    }
    c.globalAlpha = 1
  }

  private nextFor = ''
  private nextName: string | null = null
  /** Dünya koordinatındaki etiketler net görünsün diye ana tuvalde çizilir */
  private drawLabels(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const e = w.exit
    if (this.nextFor !== w.level.city) [this.nextFor, this.nextName] = [w.level.city, nextCity(w.level.city)]
    const next = this.nextName
    const ex = (e.x + T / 2 - cx) * sc
    const ey = (e.y + e.h - 46 - cy) * sc
    this.drawPops(c, cx, cy, sc)
    if (w.warp) this.sign(c, (w.warp.x + T / 2 - cx) * sc, (w.warp.y + w.warp.h - 48 - cy) * sc, sc, this.lang === 'en' ? 'TOWN SQUARE →' : 'MEYDAN →', '#8e2630')
    this.sign(c, ex, ey, sc, next ? `${next} →` : this.lang === 'en' ? 'LAST STOP' : 'SON DURAK', '#1d4f91')
    this.drawDialog(w, cx, cy)
    this.drawCoach(w, cx, cy)
  }

  /** Tuş işareti: koyu hap içinde tuş (üst üste basılacaksa vuruşla iner) ve iki üç kelime; "bekle"de kalan süre halkası. */
  private drawCoach(w: World, cx: number, cy: number) {
    const k = this.coach
    const dt = Math.min(0.1, Math.max(0, this.t - this.coachLast))
    this.coachLast = this.t
    if (!k || w.player.dead || this.dialogUp) {
      this.coachIn = 0
      return
    }
    const { cue, keys } = k
    if (cue.id !== this.coachKey) this.coachIn = 0
    this.coachKey = cue.id
    this.coachIn = Math.min(1, this.coachIn + dt * 6)
    const c = this.ctx
    const u = Math.max(0.75, this.dpr) * this.wide
    const small = this.H / u < 520 || this.W / u < 500
    const size = Math.round((small ? 13 : 15) * u)
    const box = Math.round((small ? 24 : 28) * u)
    const pad = 8 * u
    const text = this.lang === 'en' ? cue.textEn : cue.text
    const wait = cue.act === 'wait'
    const label = wait ? '' : cue.act === 'go' ? (cue.dir === 1 ? '→' : '←') : !keys ? (cue.act === 'dash' ? '»' : '↑') : cue.act === 'stay' || cue.act === 'climb' || (cue.id === 'rope' && cue.act === 'hold') ? '↑' : cue.act === 'dash' ? keys.dash : keys.jump
    // basılı görünme payı: üst üste 4 vuruş/sn, tek basışta 1,2 sn'de bir, tutarken hep basılı
    const beat = cue.act === 'mash' ? (this.t * 4) % 1 : (this.t / 1.2) % 1
    const down = cue.act === 'stay' ? 0 : cue.act === 'hold' || cue.act === 'climb' ? 1 : cue.act === 'mash' ? (beat < 0.45 ? 1 : 0) : cue.act === 'go' ? 0 : beat < 0.16 ? 1 : 0
    c.save()
    c.textBaseline = 'middle'
    c.textAlign = 'left'
    const keyFont = `700 ${size}px ${this.textFont()}`
    c.font = keyFont
    const kw = Math.max(box, label ? c.measureText(label).width + 14 * u : 0)
    c.font = `600 ${size}px ${this.textFont()}`
    const tw = c.measureText(text).width
    const W = pad + kw + pad + tw + pad * 1.4
    const H = box + pad * 1.3
    const p = w.player
    const px = (p.x + p.w / 2 - cx) * this.scale
    const top = (p.y + p.h - HERO_SIZE - 6 - cy) * this.scale
    const x = Math.round(Math.max(8 * u, Math.min(this.W - W - 8 * u, px - W / 2)))
    // kısa ekranda ipucu kartı yolcunun başına dek iner; ekranın tepesindeki yolcunun üstünde de yer yoktur: işaret o sırada ayağının altında durur
    // (yer değiştirmesi için 24 px pay: üst üste zıplarken bir üste bir alta atlamaz)
    this.coachUnder = (small && k.card) || top - H - 4 * u < (this.coachUnder && this.coachIn > 0.2 ? 88 : 64) * u
    const under = this.coachUnder
    const y0 = under ? Math.min(this.H - H - 8 * u, (p.y + p.h - cy) * this.scale + 6 * u) : Math.max(64 * u, top - H - 4 * u)
    const y = Math.round(y0 + (1 - this.coachIn) * 6 * u)
    c.globalAlpha = this.coachIn
    c.fillStyle = 'rgba(16,18,46,0.9)'
    c.beginPath()
    c.roundRect(x, y, W, H, H / 2)
    c.fill()
    c.lineWidth = Math.max(1, 1.5 * u)
    c.strokeStyle = wait ? 'rgba(246,244,255,0.35)' : '#f2c14e'
    c.stroke()
    const kx = x + pad
    const ky = y + (H - box) / 2
    if (wait) {
      const left = breathPhase(w.clock, cue.off ?? 0).left / BREATH.half
      const r = box * 0.36
      const mx = kx + kw / 2
      const my = ky + box / 2
      c.lineWidth = 3.5 * u
      c.strokeStyle = 'rgba(246,244,255,0.25)'
      c.beginPath()
      c.arc(mx, my, r, 0, Math.PI * 2)
      c.stroke()
      c.strokeStyle = '#f2c14e'
      c.beginPath()
      c.arc(mx, my, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left)
      c.stroke()
    } else {
      const edge = 3 * u
      const dy = down * edge
      const rr = keys ? 6 * u : box / 2
      c.fillStyle = '#a8701c'
      c.beginPath()
      c.roundRect(kx, ky + edge, kw, box - edge, rr)
      c.fill()
      c.fillStyle = down ? '#ffe29a' : '#f2c14e'
      c.beginPath()
      c.roundRect(kx, ky + dy, kw, box - edge, rr)
      c.fill()
      c.font = keyFont
      c.fillStyle = '#3a2208'
      c.textAlign = 'center'
      c.fillText(label, kx + kw / 2, ky + dy + (box - edge) / 2 + u)
      if (cue.act === 'stay') {
        c.lineWidth = 3 * u
        c.lineCap = 'round'
        c.strokeStyle = cbc('#e5484d')
        c.beginPath()
        c.moveTo(kx + 4 * u, ky + box - 6 * u)
        c.lineTo(kx + kw - 4 * u, ky + 4 * u)
        c.stroke()
      }
    }
    c.textAlign = 'left'
    c.font = `600 ${size}px ${this.textFont()}`
    c.fillStyle = '#f6f4ff'
    c.fillText(text, kx + kw + pad, y + H / 2 + u)
    c.restore()
  }

  /**
   * Bu karede çizilecek söz: yanında durulanınki; oyuncu ilk dinleyişte yürüyüp giderse sözü okunacak süre daha durur
   * (26 Aralık 2026: "Peynirci Espen'in sözü yürüyünce yarıda kesiliyor"). Ölünce, boss uyanınca ve ikinci dinleyişte beklemez.
   */
  private pickDialog(w: World): HeldDialog | null {
    const since = Math.min(0.1, Math.max(0, this.t - this.dlgLast))
    this.dlgLast = this.t
    const d = this.dialog
    // dik telefonda ipucu kartı açıkken yeni konuşma başlamaz: ikisi birden yolu örtüyordu (elle oynanan Panama)
    const waits = d?.kind === 'npc' && this.topBusy === 'tall' && !this.dlgHeld
    const at = !d || waits ? -1 : d.kind === 'npc' ? w.nearNpc : w.nearSign
    const bs = w.boss?.state
    const bossAwake = !!bs && bs !== 'sleep' && bs !== 'down'
    const turn = this.dlgTap || (w.downHeld && !this.dlgDown && w.player.grounded && Math.abs(w.player.vx) < SIGN_GATE.still)
    this.dlgTap = false
    this.dlgDown = w.downHeld
    this.dlgDrop = w.standingOnOneway()
    if (!d) this.dlgWait = 0
    if (d && at >= 0) {
      const key = `${d.kind}:${d.text}`
      if (key !== this.dlgKey) {
        this.dlgKey = key
        this.dlgShut = ''
        this.dlgWait = 0
        this.dlgAt = d.kind === 'npc' ? this.t : Infinity
      }
      // tabela hemen açılmaz: koşarak geçene hiç, okunmuşu yalnız yanında bekleyene; boss uyanıkken susar (`signGate.ts`)
      if (d.kind === 'sign' && (this.dlgAt === Infinity || bossAwake)) {
        const p = w.player
        const g = signGate(this.dlgWait, since, { seen: this.readSigns.has(d.text), grounded: p.grounded, vx: p.vx, bossAwake })
        this.dlgWait = g.wait
        this.dlgAt = g.open ? this.t : Infinity
        if (g.open) this.readSigns.add(d.text)
      }
      if (this.dlgAt !== Infinity) {
        let h = this.dlgHeld
        if (turn && (this.dlgShut || h?.key === key)) {
          this.dlgTaught = true
          const next = turnPage(h?.page ?? 0, h?.pages.length ?? 1, !!this.dlgShut)
          this.dlgShut = next.shut ? key : ''
          this.talkPage.set(key, next.page)
          if (next.shut) this.heard.add(key)
          this.dlgAt = this.t
        }
        if (this.dlgShut) return (this.dlgHeld = null)
        if (h?.key !== key || h.from !== this.dlgAt) {
          const pages = d.kind === 'npc' ? talkPages(d.text) : [d.text]
          const page = Math.min(this.talkPage.get(key) ?? 0, pages.length - 1)
          this.dlgHeld = h = { key, d: { ...d, text: pages[page] }, at, pages, page, from: this.dlgAt, until: this.heard.has(key) ? 0 : this.dlgAt + readSeconds(pages[page]), left: false }
        }
        h.left = false
        // sayfa okunacak kadar durdu: yanında bekleyene sıradaki açılır, giden dönünce kaldığı yerden dinler
        if (this.t >= h.from + readSeconds(h.d.text)) {
          const more = h.page < h.pages.length - 1
          this.talkPage.set(key, more ? h.page + 1 : 0)
          if (!more) this.heard.add(key)
          else if (Math.abs(w.player.vx) < SIGN_GATE.still) this.dlgAt = this.t
        }
        return h
      }
    } else if (!waits) {
      this.dlgKey = ''
    }
    const h = this.dlgHeld
    if (h && this.t < h.until && !w.player.dead && !bossAwake) {
      h.left = true
      return h
    }
    if (h && this.t >= h.until && h.pages.length === 1) this.heard.add(h.key)
    else if (h && this.t >= h.until && h.until > 0 && h.page < h.pages.length - 1) this.talkPage.set(h.key, h.page + 1)
    this.dlgHeld = null
    return null
  }

  /** Sözün "Devam" tuşuna dokunuldu mu (sayfa koordinatı): öyleyse söz ilerler. Parmak payı tuşun çevresinde en az 44 px'lik alan bırakır.
   *  Yalnız yolcu dururken: telefonda tuş zıplama bölgesine düşebilir, koşanın zıplayışı yutulmaz. */
  tapDialog(px: number, py: number, p: Player): boolean {
    const k = this.dlgKeyBox
    if (!k || !this.dialogUp || !p.grounded || Math.abs(p.vx) >= SIGN_GATE.still) return false
    const r = this.canvas.getBoundingClientRect()
    const x = ((px - r.left) / r.width) * this.W
    const y = ((py - r.top) / r.height) * this.H
    const m = 14 * Math.max(0.75, this.dpr)
    if (x < k[0] - m || x > k[0] + k[2] + m || y < k[1] - m || y > k[1] + k[3] + m) return false
    return (this.dlgTap = true)
  }

  /** Konuşma baloncuğu: kişinin (ya da tabelanın) üstünde, kuyruğu ona dönük; yazı daktilo gibi akar. */
  private drawDialog(w: World, cx: number, cy: number) {
    const say = this.pickDialog(w)
    this.dialogUp = !!say
    this.dlgKeyBox = null
    if (!say) return
    const { d, left } = say
    const sc = this.scale
    // çapa: konuşan kişinin başı ya da tabelanın tepesi
    let ax: number
    let ay: number
    let look: Look | null = null
    if (d.kind === 'npc') {
      const n = w.npcs.find((q) => q.index === say.at)
      if (!n) return
      look = w.level.npcs[say.at]?.look ?? 'amca'
      ax = n.x + T / 2
      ay = n.y + T - NPC_SIZE - 3
    } else {
      const s = w.signs.find((q) => q.index === say.at)
      if (!s) return
      ax = s.x + T / 2
      ay = s.y - 1
    }
    // baloncuk karakterin başına da binmesin: ikisinin de üstünde açılır (oyuncu gittiyse balon konuşanda kalır)
    const heroTop = w.player.y + w.player.h - HERO_SIZE - 3
    const lift = left ? 0 : Math.max(0, ay - heroTop)
    ay -= lift
    const c = this.ctx
    const u = Math.max(0.75, this.dpr)
    const W = this.W
    const small = this.canvas.height / u < 520 || this.canvas.width / u < 500
    // okunaklı: gövde 13/15 px, satır aralığı geniş, satır en çok ~42 harf
    // Uzun tabela kısa ekrana sığmazsa önce genişler, sonra yazısı bir basamak iner (alt satırlar ekranın dışında kalıyordu)
    const big = this.bigText ? 1.2 : 1
    const dims = (fit: number) => {
      const size = Math.round((small ? [14, 14, 13, 13, 12] : [16, 16, 15, 14, 13])[fit] * u * big)
      return { size, lh: Math.round(size * 1.4), maxW: Math.min(W - 24 * u, (small ? [290, 370, 430, 500, 560] : [400, 480, 540, 600, 640])[fit] * u) }
    }
    const nameSize = Math.round((small ? 11.5 : 13) * u * big)
    const pad = Math.round((small ? 10 : 13) * u)
    const sign = d.kind === 'sign'
    const loc = this.lang === 'en' ? 'en' : 'tr'
    // şehir insanının balonunda solda küçük vesikalık: kimin konuştuğu ilk bakışta belli (26 Kasım 2026)
    const pw = look ? Math.round((small ? 40 : 50) * u) : 0
    const ox = pw ? pw + Math.round(10 * u) : 0
    // Satır düzeni ve her kelimenin genişliği söz ile yazı ölçüsü değişmedikçe aynıdır: bir kez ölçülür. Her karede kelime kelime
    // `measureText` (yazı tipi değiştirip) yüzlerce çağrı yapıyordu, balon açıkken kare başına 5-14 ms (18 Aralık 2026 profili).
    // Yazı tipi yüklenirken ölçü değişir: anahtara `document.fonts.status` girer, yüklenince bir kez yeniden ölçülür.
    const lkey = `${d.kind}|${d.text}|${d.name ?? ''}|${pw}|${small}|${u}|${big}|${this.canvas.width}x${this.canvas.height}|${this.pads}|${loc}|${this.textFont()}|${this.popFont()}|${document.fonts?.status ?? ''}`
    let L = this.dlgLayout
    // dokunmatikte sağ alttaki düğmeler yazıyı örtmesin
    const floorY = this.H - (this.pads && small ? 86 * u : 0)
    const stale = L?.key !== lkey
    for (let fit = 0; stale && fit < 5 && (!fit || L!.bh > floorY - 76 * u); fit++) {
      const { size, lh, maxW } = dims(fit)
      const body = `500 ${size}px ${this.textFont()}`
      const bold = `700 ${size}px ${this.textFont()}`
      // tabela: cümle cümle maddeler; yapılacak eylem (iki noktadan sonrası, ünlemle biten cümle) kalın ve renkli.
      // Uzun boss tabelası tek paragraf hâlinde okunmuyordu (25 Kasım 2026)
      // noktalı virgülle ayrılan adım kendi cümlesi olur: büyük harfle başlar, noktayla biter
      const paras = sign
        ? splitSentences(d.text)
            .filter(Boolean)
            .map((q) => q.charAt(0).toLocaleUpperCase(loc) + q.slice(1).replace(/;$/, '.'))
        : [d.text]
      const bullets = sign && paras.length > 1
      const indent = bullets ? Math.round(size * 1.35) : 0
      const lines: DlgLine[] = []
      paras.forEach((para, pi) => {
        const colon = para.lastIndexOf(':')
        const loud = sign && para.endsWith('!')
        let pos = 0
        let cur: DlgLine = { words: [], first: true, gap: pi > 0, n: 0 }
        let curW = 0
        for (const word of para.split(' ')) {
          const hi = sign && (loud || (colon >= 0 && pos > colon))
          pos += word.length + 1
          c.font = hi ? bold : body
          const ww = c.measureText(word + ' ').width
          if (curW + ww > maxW - pad * 2 - indent - ox && cur.words.length) {
            lines.push(cur)
            cur = { words: [], first: false, gap: false, n: 0 }
            curW = 0
          }
          cur.words.push({ w: word, hi, ww, wn: c.measureText(word).width })
          cur.n += word.length + 1
          curW += ww
        }
        if (cur.words.length) lines.push(cur)
      })
      // tabelanın başlığı (simgeyle): balon ne olduğunu ilk bakışta söyler
      const title = d.name ?? (sign ? (this.lang === 'en' ? 'Signpost' : 'Tabela') : undefined)
      const iconW = sign ? Math.round(nameSize * 1.5) : 0
      const paraGap = bullets ? Math.round(size * 0.35) : 0
      let tw = Math.max(...lines.map((l) => l.words.reduce((a, q) => a + q.ww, 0) + indent))
      let titleW = 0
      if (title) {
        c.font = `700 ${nameSize}px ${this.popFont()}`
        titleW = c.measureText(title).width
        tw = Math.max(tw, titleW + iconW + (sign ? 0 : nameSize))
      }
      const bw = Math.ceil(tw + pad * 2 + ox)
      const head = title ? Math.round(nameSize * 2) : 0
      const gaps = lines.filter((l) => l.gap).length * paraGap
      const bh = Math.max(pw + pad * 2, Math.ceil(pad * 2 + head + lines.length * lh - (lh - size) + gaps))
      L = this.dlgLayout = { key: lkey, size, lh, lines, bullets, indent, title, iconW, titleW, paraGap, bw, head, bh, total: lines.reduce((a, l) => a + l.n, 0) }
    }
    if (!L) return
    const { size, lh, lines, bullets, indent, title, iconW, titleW, paraGap, bw, head, bh, total } = L
    const body = `500 ${size}px ${this.textFont()}`
    const bold = `700 ${size}px ${this.textFont()}`
    const tail = Math.round(8 * u)
    const tipX = (ax - cx) * sc
    const tipY = (ay - cy) * sc
    // kuyruk konuşana dek uzar (tabela alçaksa karakterin yanından iner)
    const reach = lift * sc
    // karakterin ekrandaki kutusu (baş dahil): baloncuk buna hiçbir durumda binmez
    const pl = w.player
    const hero = { x0: (pl.x - 4 - cx) * sc, x1: (pl.x + pl.w + 4 - cx) * sc, y0: (pl.y + pl.h - HERO_SIZE - 4 - cy) * sc, y1: (pl.y + pl.h - cy) * sc }
    const [bx, by] = placeBubble({ tipX, tipY, bw, bh, tail, W, H: floorY, top: (this.topBusy === 'long' ? 102 : this.topBusy === 'short' ? 88 : 64) * u, edge: 12 * u, gap: 8 * u }, left ? null : hero)
    // yumuşak açılış: 0,3 sn'de belirir (eskisi 0,16 sn'de birden çıkıyordu); geride kalan söz de öyle söner
    const k0 = Math.min(1, (this.t - say.from) / 0.3, left ? (say.until - this.t) / 0.3 : 1)
    // dikeyde ipucu kartı daha aşağıdadır: geride kalan söz onun altına girerse yerini karta bırakır (kart konuşanın adını örtüyordu)
    const covers = left && ((this.topBusy === 'tall' && by < TALL_CARD * u) || (bx < hero.x1 && bx + bw > hero.x0 && by < hero.y1 && by + bh > hero.y0))
    // geride kalan söz yolcunun üstüne bir kez bindiyse ya da tabelası ekrandan çıktıysa kapanır: soluklaşıp yeniden opaklaşınca
    // zıplanacak yeri örtüyordu (Oslo'yu elle oynayan hakem, altı yerde)
    if (covers || (left && sign && (tipX < 0 || tipX > W))) say.until = Math.min(say.until, this.t + 0.3)
    const k = k0 * k0 * (3 - 2 * k0)
    // daktilo: saniyede ~130 harf; kutu yazılan satır kadar büyür (genişlik baştan tam: titremez, boş kâğıt kalmaz)
    const typed = left ? total : Math.floor((this.t - say.from) * 130)
    let started = 0
    let startedGaps = 0
    for (let i = 0, at = 0; i < lines.length; i++) {
      if (typed > at) {
        started = i + 1
        if (lines[i].gap) startedGaps += paraGap
      }
      at += lines[i].n
    }
    const shownH = Math.max(pw + pad * 2, Math.ceil(pad * 2 + head + Math.max(1, started) * lh - (lh - size) + startedGaps))
    // balon konuşanın üstündeyse alt kenarı sabit kalır (yukarı büyür), altındaysa üst kenarı
    const above = tipY - tail > by + bh - 1
    const top = above ? by + bh - shownH : by
    c.save()
    c.globalAlpha = k
    c.translate(0, (1 - k0) * 6 * u)
    const r = 10 * u
    // yumuşak gölge
    c.fillStyle = 'rgba(10,6,20,0.3)'
    c.beginPath()
    c.roundRect(bx + 3 * u, top + 5 * u, bw, shownH, r)
    c.fill()
    c.lineJoin = 'round'
    c.lineWidth = Math.max(2, 2.5 * u)
    const tx = Math.max(bx + 16 * u, Math.min(bx + bw - 16 * u, tipX))
    const shape = () => {
      c.beginPath()
      c.roundRect(bx, top, bw, shownH, r)
      if (above && tipX > bx && tipX < bx + bw) {
        c.moveTo(tx - 7 * u, top + shownH - 1)
        c.lineTo(tipX, tipY + Math.min(reach, 4 * u))
        c.lineTo(tx + 7 * u, top + shownH - 1)
      }
    }
    if (sign) {
      // ahşap tabela: sıcak tahta geçişi, açık kenar, köşelerde çivi, tahta damarı
      const g = c.createLinearGradient(0, top, 0, top + shownH)
      g.addColorStop(0, '#5a3e28')
      g.addColorStop(1, '#3a281b')
      shape()
      c.strokeStyle = '#1e140e'
      c.lineWidth = Math.max(3, 4 * u)
      c.stroke()
      c.fillStyle = g
      c.fill()
      c.lineWidth = Math.max(1, 1.5 * u)
      c.strokeStyle = 'rgba(240,200,130,0.55)'
      c.beginPath()
      c.roundRect(bx + 3 * u, top + 3 * u, bw - 6 * u, shownH - 6 * u, r - 3 * u)
      c.stroke()
      c.strokeStyle = 'rgba(20,12,8,0.18)'
      for (let gy = top + 14 * u; gy < top + shownH - 8 * u; gy += 11 * u) {
        c.beginPath()
        c.moveTo(bx + 10 * u, gy)
        c.bezierCurveTo(bx + bw * 0.35, gy + 2 * u, bx + bw * 0.65, gy - 2 * u, bx + bw - 10 * u, gy)
        c.stroke()
      }
      c.fillStyle = '#c9a46a'
      for (const [nx, ny] of [[bx + 8 * u, top + 8 * u], [bx + bw - 8 * u, top + 8 * u], [bx + 8 * u, top + shownH - 8 * u], [bx + bw - 8 * u, top + shownH - 8 * u]]) {
        c.beginPath()
        c.arc(nx, ny, 1.8 * u, 0, Math.PI * 2)
        c.fill()
      }
    } else {
      // krem kâğıt: üstte ılık açık, altta bir ton koyu; ince sıcak koyu hat
      const g = c.createLinearGradient(0, top, 0, top + shownH)
      g.addColorStop(0, '#fffcf4')
      g.addColorStop(1, '#f4ead8')
      shape()
      c.strokeStyle = '#3a2430'
      c.stroke()
      c.fillStyle = g
      c.fill()
      // konuşanın vesikalığı (konuşma başına bir kez çizilir, önbellekten basılır)
      if (look && pw) {
        const pk = `${look}:${pw}`
        if (this.dlgFace?.key !== pk) {
          const cv = document.createElement('canvas')
          cv.width = cv.height = pw
          drawPortrait(cv.getContext('2d')!, look, pw, pw, 0, { face: true, still: true })
          this.dlgFace = { key: pk, cv }
        }
        const px0 = bx + pad
        const py0 = top + pad
        c.fillStyle = '#d9a441'
        c.beginPath()
        c.roundRect(px0 - 2 * u, py0 - 2 * u, pw + 4 * u, pw + 4 * u, 8 * u)
        c.fill()
        c.drawImage(this.dlgFace.cv, px0, py0)
      }
    }
    c.textAlign = 'left'
    c.textBaseline = 'top'
    let y = top + pad
    if (title) {
      c.font = `700 ${nameSize}px ${this.popFont()}`
      if (sign) {
        // küçük tabela simgesi: direk ve levha
        const ix = bx + pad
        const iy = y - 1 * u
        c.fillStyle = '#c79a62'
        c.fillRect(ix + nameSize * 0.45, iy + nameSize * 0.55, nameSize * 0.16, nameSize * 0.65)
        c.beginPath()
        c.roundRect(ix, iy, nameSize * 1.05, nameSize * 0.7, 2 * u)
        c.fill()
        c.fillStyle = '#3a281b'
        c.fillRect(ix + nameSize * 0.2, iy + nameSize * 0.3, nameSize * 0.65, Math.max(1, 1.2 * u))
        c.fillStyle = '#f0d49a'
        c.fillText(title, ix + iconW, y)
      } else {
        // ad etiketi: renkli şerit içinde
        const tw2 = titleW
        c.fillStyle = '#9a3e22'
        c.beginPath()
        c.roundRect(bx + pad + ox - 5 * u, y - 3 * u, tw2 + 10 * u, nameSize + 6 * u, 5 * u)
        c.fill()
        c.fillStyle = '#fffaf0'
        c.fillText(title, bx + pad + ox, y)
      }
      y += head
    }
    let rest = typed
    let step = 0
    for (const l of lines) {
      if (rest <= 0) break
      if (l.gap) y += paraGap
      let x = bx + pad + indent + ox
      if (bullets && l.first) {
        // adım numarası: altın daire
        const rr = size * 0.52
        const ccx = bx + pad + rr
        const ccy = y + size * 0.5
        c.fillStyle = '#f0b84a'
        c.beginPath()
        c.arc(ccx, ccy, rr, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#3a281b'
        c.font = `800 ${Math.round(size * 0.7)}px ${this.textFont()}`
        c.textAlign = 'center'
        c.fillText(String(++step), ccx, ccy - size * 0.36)
        c.textAlign = 'left'
      }
      for (const q of l.words) {
        if (rest <= 0) break
        const part = q.w.slice(0, rest)
        c.font = q.hi ? bold : body
        c.fillStyle = q.hi ? (sign ? '#ffd36a' : '#9a3e22') : sign ? '#fbf3e4' : '#221a28'
        c.fillText(part, x, y)
        this.caretX = x + (part.length === q.w.length ? q.wn : c.measureText(part).width) + 1
        x += q.ww
        rest -= q.w.length + 1
      }
      y += lh
    }
    // sözün devamı var: sayfa noktaları (dolu olan bu sayfa)
    if (say.pages.length > 1) {
      for (let i = 0; i < say.pages.length; i++) {
        c.fillStyle = i === say.page ? '#9a3e22' : 'rgba(154,62,34,0.28)'
        c.beginPath()
        c.arc(bx + bw - pad - (say.pages.length - 1 - i) * 8 * u, top + pad + 1 * u, 2.4 * u, 0, Math.PI * 2)
        c.fill()
      }
    }
    // "aşağı" ilerletir ya da kapatır: alt kenara oturan küçük tuş; ilk kez basılana dek ne yaptığı yanında yazar
    // (27 Aralık 2026: üç şehirde elle oynayanlar yalnız oku görüp sözün geçilebildiğini anlamadı)
    if (!left && typed >= total && !this.dlgDrop) {
      const more = say.page < say.pages.length - 1
      const label = this.dlgTaught ? '' : this.lang === 'en' ? (more ? 'Next' : 'Close') : more ? 'Devam' : 'Kapat'
      const kh = 17 * u
      c.font = `700 ${11 * u}px ${this.textFont()}`
      const lw = label ? c.measureText(label).width + 5 * u : 0
      const kw = kh + lw + (label ? 5 * u : 0)
      const kx = bx + bw - kw - 10 * u
      const ky = top + shownH - kh * 0.55
      this.dlgKeyBox = [kx, ky, kw, kh]
      c.fillStyle = sign ? '#ffd36a' : '#9a3e22'
      c.beginPath()
      c.roundRect(kx, ky, kw, kh, 5 * u)
      c.fill()
      c.strokeStyle = c.fillStyle = sign ? '#3a2208' : '#fff6e6'
      if (label) {
        const base = c.textBaseline
        c.textBaseline = 'middle'
        c.fillText(label, kx + 6 * u, ky + kh / 2 + u * 0.5)
        c.textBaseline = base
      }
      const ax1 = kx + kw - kh / 2
      const ay1 = ky + kh / 2 + Math.sin(this.t * 3.5) * u
      c.lineWidth = 1.8 * u
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.beginPath()
      c.moveTo(ax1, ay1 - 4 * u)
      c.lineTo(ax1, ay1 + 4 * u)
      c.moveTo(ax1 - 3.4 * u, ay1 + 0.8 * u)
      c.lineTo(ax1, ay1 + 4 * u)
      c.lineTo(ax1 + 3.4 * u, ay1 + 0.8 * u)
      c.stroke()
    }
    // yazı akarken satır sonunda yanıp sönen imleç (söz bitince kalkar)
    if (typed < total && Math.floor(this.t * 4) % 2 === 0) {
      c.fillStyle = sign ? '#ffd36a' : '#9a3e22'
      c.fillRect(this.caretX, y - lh + size * 0.1, Math.max(1.5, 2 * u), size * 0.9)
    }
    c.restore()
  }

  /** konuşma balonundaki vesikalığın önbelleği ve imlecin son yeri */
  private dlgFace: { key: string; cv: HTMLCanvasElement } | null = null
  private caretX = 0

  private textFamily: string | null = null

  /** gövde yazısı: arayüzle aynı (Figtree) */
  private textFont() {
    if (this.textFamily === null) {
      const v = typeof document !== 'undefined' ? getComputedStyle(document.body).getPropertyValue('--font-body').trim() : ''
      this.textFamily = v ? `${v}, system-ui, sans-serif` : 'system-ui, sans-serif'
    }
    return this.textFamily
  }

  /** Yol levhası: emaye boyalı, köşeleri yuvarlak, ince krem çerçeveli; yazı oyunun başlık yazısıyla. */
  private sign(c: Ctx, x: number, y: number, sc: number, label: string, color: string) {
    if (x < -200 || x > this.W + 200) return
    c.save()
    c.font = `700 ${(sc * 5.4).toFixed(1)}px ${this.popFont()}`
    const w = c.measureText(label).width + sc * 9
    const h = sc * 9.6
    const x0 = Math.round(x - w / 2)
    const y0 = Math.round(y - sc * 6.4)
    const plate = (inset: number, r: number) => {
      c.beginPath()
      c.roundRect(x0 + inset, y0 + inset, w - inset * 2, h - inset * 2, r)
    }
    plate(0, sc * 2.4)
    c.fillStyle = color
    c.fill()
    c.strokeStyle = 'rgba(28,14,30,0.6)'
    c.lineWidth = sc * 0.7
    c.stroke()
    // üstte ılık ışık, altta gölge, içte krem çerçeve
    c.fillStyle = 'rgba(255,236,200,0.2)'
    c.beginPath()
    c.roundRect(x0 + sc * 0.6, y0 + sc * 0.5, w - sc * 1.2, sc * 2.6, sc * 1.8)
    c.fill()
    c.fillStyle = 'rgba(20,8,30,0.2)'
    c.beginPath()
    c.roundRect(x0 + sc * 0.6, y0 + h - sc * 2.4, w - sc * 1.2, sc * 1.9, sc * 1.6)
    c.fill()
    plate(sc * 1.15, sc * 1.5)
    c.strokeStyle = '#f8ecd2'
    c.lineWidth = sc * 0.5
    c.stroke()
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = 'rgba(20,8,30,0.45)'
    c.fillText(label, x, y0 + h / 2 + sc * 0.75)
    c.fillStyle = '#fffaf0'
    c.fillText(label, x, y0 + h / 2 + sc * 0.3)
    c.restore()
  }
}

/**
 * Konuşma baloncuğunun yeri (ekran pikseli): önce konuşanın üstüne (kuyruğu ona dönük), ekrandan ve üstteki HUD'dan
 * taşmadan. Böyle yerleşince karakterin kutusuyla çakışıyorsa (yukarıda yer yok) karakterin yanına, boş tarafa geçer.
 */
/** iç mekân bölümünde gök (ve bulut) görünmez */
/** what a breathing block is made of: organ pipes in Stockholm's Blue Hall; in Toronto shop shutters, sliding glass doors, iron valves */
function breathLook(city: CityKey, w: World, tx: number): BreathLook {
  if (city === 'manila') return MANILA_BREATH[partAt(w, tx * T)] ?? 'loophole'
  if (city !== 'stokholm' && city !== 'toronto') return 'stone'
  if (w.arrival && tx * T >= w.arrival.x - 8 * T) return city === 'stokholm' ? 'organ' : 'valve'
  if (city === 'stokholm') return 'stone'
  const part = (w.level.parts ?? []).filter((p) => p <= tx).length
  return (['shutter', 'shutter', 'glass', 'valve'] as const)[part] ?? 'stone'
}

function w0Indoor(w: World) {
  return !!w.level.indoor
}

/** dikey telefonda üç satırlık ipucu kartının alt kenarı (px) */
const TALL_CARD = 210

export function placeBubble(
  o: { tipX: number; tipY: number; bw: number; bh: number; tail: number; W: number; H: number; top: number; edge: number; gap: number },
  hero: { x0: number; y0: number; x1: number; y1: number } | null,
): [number, number] {
  const clampX = (x: number) => Math.max(o.edge, Math.min(o.W - o.bw - o.edge, x))
  let bx = clampX(o.tipX - o.bw * 0.4)
  let by = Math.max(o.top, o.tipY - o.tail - o.bh)
  const hits = (x: number, y: number) => !!hero && x < hero.x1 && x + o.bw > hero.x0 && y < hero.y1 && y + o.bh > hero.y0
  if (hero && hits(bx, by)) {
    // yanına, baş hizasında: önce arkasına. Yol sağa gider; sağa açılan kutu zıplanacak yeri örtüyordu (Chongqing, iki oyuncu)
    const behind = hero.x0 - o.gap - o.bw
    bx = behind >= o.edge ? behind : clampX(hero.x1 + o.gap)
    by = Math.max(o.top, Math.min(o.H - o.bh - o.edge, hero.y0))
    // iki yanda da yer yoksa (çok dar ekran) karakterin altına
    if (hits(bx, by)) by = Math.min(o.H - o.bh - o.edge, hero.y1 + o.gap)
  }
  return [bx, by]
}

/** kare başına çizilecek en çok piksel (tuvalin arka çözünürlüğü): aşağı yukarı 1080p */
export { PIXEL_BUDGET }


/** Ara tuvali tam istenen boya getirir (büyükse küçültür); boy değişince tuval de temizlenir. Boy aynıysa dokunmaz. */
export function sizeExact(c: { width: number; height: number }, w: number, h: number) {
  if (c.width === w && c.height === h) return false
  c.width = w
  c.height = h
  return true
}
/**
 * Tuvalin arka çözünürlük oranı: ekranın yoğunluğu (deviceDpr) ama kare başına PIXEL_BUDGET'ı aşmadan, en az 1.
 * Retina, 4K ve DPR 3 telefonlarda tam yoğunlukta çizmek boyama yükünü 2-3 katına çıkarıp kare kaçırtıyordu.
 * Kanıt: tests/perf.test.ts (bilinen ekranlar) ve scripts/verify-perf.cjs (üretim derlemesinde kare kaçırma).
 *
 * Tam sayı eşleşme (19 Aralık 2026): bütçeye sığmayan ekranda kesirli oran (1440×900 Retina'da 1,42) tuvali tarayıcıya
 * kesirli büyütürdü; kamera her kare bir tuval pikseli kayarken kenarlar bir keskin bir yumuşak (1-2 ara ton piksel) çizilip
 * kaydırmada pırıldıyordu. Yoğunluğun tam böleni (2 → 1, 3 → 1,5) bütçenin en az %40ını kullanıyorsa o seçilir: bir tuval
 * pikseli tam 2×2 cihaz pikseli, kaydırma pürüzsüz. Bölen bütçenin %40ından azına düşüyorsa (DPR 3 telefon yatay) keskinlik için kesirli oran kalır.
 */
/**
 * Tuvalin arka tampon boyutu ve dünya pikseli ölçeği. Tam sayı oran (`backingDpr`) yalnız görüş alanını değiştirmiyorsa
 * seçilir: ölçek basamağı kayınca Retina dizüstünde ve iPad'de görünen dünya %9-10 daralıp genişliyordu (19 Aralık 2026,
 * inceleme). Görüş alanı = w / base dünya pikseli.
 */
export function surfaceLayout(cssW: number, cssH: number, deviceDpr: number, zoom = 1, budget: number = PIXEL_BUDGET): { dpr: number; w: number; h: number; base: number } {
  // telefonda tuval büyüdü, görünen dünya eski bütçedekinden dar olmaz (28 Aralık 2026: 844×390'da önü %11 daralıyordu)
  if (budget === PHONE_BUDGET) {
    const old = surfaceLayout(cssW, cssH, deviceDpr, zoom)
    const dpr = Math.max(1, Math.min(deviceDpr, Math.sqrt(budget / Math.max(1, cssW * cssH))))
    const w = Math.round(cssW * dpr)
    return { dpr, w, h: Math.round(cssH * dpr), base: Math.max(1, Math.floor((w / old.w) * old.base * 1.03)) }
  }
  const portrait = cssH > cssW
  const layout = (d: number) => {
    const w = Math.round(cssW * d)
    const h = Math.round(cssH * d)
    const target = portrait ? Math.min(w / (13 * T), h / (21 * T)) : Math.min(w / (21 * T), h / (13 * T))
    const z = target * zoom
    return { dpr: d, w, h, base: Math.max(1, portrait ? Math.floor(z) : Math.round(z)) }
  }
  const fit = layout(Math.max(1, Math.min(deviceDpr, Math.sqrt(budget / Math.max(1, cssW * cssH)))))
  const snap = layout(backingDpr(cssW, cssH, deviceDpr, budget))
  const sameView = Math.abs(snap.w / snap.base / (fit.w / fit.base) - 1) <= 0.03 &&
    Math.abs(snap.h / snap.base / (fit.h / fit.base) - 1) <= 0.03
  return snap.dpr !== fit.dpr && !sameView ? fit : snap
}

export function backingDpr(cssW: number, cssH: number, deviceDpr: number, budget: number = PIXEL_BUDGET) {
  const area = Math.max(1, cssW * cssH)
  const fit = Math.max(1, Math.min(deviceDpr, Math.sqrt(budget / area)))
  if (fit >= deviceDpr) return fit
  for (let k = 2; deviceDpr / k >= 1; k++) {
    const d = deviceDpr / k
    if (d * d * area <= budget) return d * d * area >= budget * 0.4 ? d : fit
  }
  return fit
}

/** Ayaklar 12×14 çarpışma kutusunun tabanında kalır. İki karoluk açıklığın yüksekliği 32. */
const HERO_SIZE = 32

/** Makarada avuçlar birbirine yakın, iki diz de kalkıştaki zeminin üzerinde kalacak kadar kırık. */
const KITE_GRIP: Pose = {
  arms: [[-158, 156], [158, -156]], reach: [1.32, 1.32], legs: [[8, 66], [40, 80]],
  head: -0.12, hair: 0.55, lift: 0.18,
}
const DANGLE_REACH = -handPos(DANGLE)[0].y * HERO_SIZE / 100
const KITE_REACH = -handPos(KITE_GRIP)[0].y * HERO_SIZE / 100
/** swinging rope: leg targets for the forward half (legs reach out) and the back half (legs tucked behind) of the swing */
const SWING_REACH: [[number, number], [number, number]] = [[34, 14], [48, 22]]
const SWING_TUCK: [[number, number], [number, number]] = [[-18, 76], [-4, 96]]

/** yatay çarpan: 30 Kasım 2026'da 1,14'ten 1'e (kullanıcı: karakter inceltilsin) */
const HERO_WIDE = 1

/** yol ışığının basamak sayısı (`litSky`) */
const LIGHT_STEPS = 48

/** şehir insanları oyuncudan bir tık kısa */
const NPC_SIZE = 27

/** ekrandaki söz: kimin (`at` kişi ya da tabela sırası), ne zaman açıldı, nereye kadar durur; `left` oyuncu yanından ayrıldı */
interface HeldDialog { key: string; d: { kind: 'npc' | 'sign'; name?: string; text: string }; at: number; pages: string[]; page: number; from: number; until: number; left: boolean }
/** konuşma baloncuğunun ölçülmüş düzeni: kelime genişlikleri (`ww` boşluklu, `wn` boşluksuz) bir kez hesaplanır */
interface DlgLine { words: { w: string; hi: boolean; ww: number; wn: number }[]; first: boolean; gap: boolean; n: number }
interface DlgLayout { key: string; size: number; lh: number; lines: DlgLine[]; bullets: boolean; indent: number; title: string | undefined; iconW: number; titleW: number; paraGap: number; bw: number; head: number; bh: number; total: number }

/**
 * Oyuncu (ve Co-op ortağı) çevreden ayrılsın diye silüetin çevresine ince açık hat, dışına yumuşak koyu gölge çizilir
 * (30 Kasım 2026, kullanıcı: karakter çevreden belirgin olsun). Şehir insanlarında yoktur: kim oynanıyor tek bakışta okunur.
 * Ara tuvalde silüetin kaydırılmış kopyaları (`paintRimLite`); `filter` ve `shadowBlur` yok
 */
/** Duran şehir insanının en çok bu aralıkla tazelenmesi (sn) ve bir karede en çok kaç insanın yeniden boyanacağı */
const NPC_REFRESH = { rich: 1 / 15, basic: 1 / 12 }
const NPC_REPAINTS = 1
const RIM = { light: '#ffe9b4', partner: '#aeffef', lightA: 0.4, dark: '#1a1026', darkA: 0.5, darkW: 1.05, w: 0.26 }
/** ışık örtüsünün üstünde yolcunun kendi renginin geri gelme payı: sisli ve gece şehirde de net okunur */
const HERO_CLEAR = 0.85
/** figürün ortak ışık dokusunun kenarı (px) */
const FORM = { size: 64 }
let formCv: HTMLCanvasElement | null = null
/** baştan ayağa ışık dokusu: sol üstte ılık, sağ altta ve ayaklarda serin; bir kez boyanır, her karede yalnız basılır */
function formLight(): HTMLCanvasElement {
  if (formCv) return formCv
  const n = FORM.size
  const cv = (formCv = document.createElement('canvas'))
  cv.width = cv.height = n
  const c = cv.getContext('2d')!
  const warm = c.createRadialGradient(n * 0.3, n * 0.12, 0, n * 0.3, n * 0.12, n * 0.62)
  warm.addColorStop(0, 'rgba(255,232,186,0.13)')
  warm.addColorStop(1, 'rgba(255,226,172,0)')
  const cool = c.createLinearGradient(n * 0.36, n * 0.4, n * 0.72, n)
  cool.addColorStop(0, 'rgba(36,24,84,0)')
  cool.addColorStop(1, 'rgba(34,20,52,0.2)')
  for (const g of [cool, warm]) {
    c.fillStyle = g
    c.fillRect(0, 0, n, n)
  }
  return cv
}
// Koyu ayrım her yönde eşit ve soluk bir hale: tek yöne kayınca (sağ alt) karakter karton kalınlığında bir kesik gibi okunuyordu
const RIM_DIAG: [number, number][] = [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]

interface HeroDraw {
  /** oyuncunun kendisi */
  self?: boolean
  look: Look
  size?: number
  pose: Pose
  /** ayak tabanı orta noktası (dünya) */
  x: number
  y: number
  flip: boolean
  alpha: number
  ghost: boolean
  moving: boolean
  sx: number
  sy: number
  scarf?: string
  scarfS?: string
  acc?: Kit
  /** bütün gövdenin dönüşü (radyan, ileri +): yüzerken yatar, telde salınır; `pivot` ayak tabanından yukarı (dünya px) */
  rot?: number
  pivot?: number
  /** baş aşağı dönüş (ekranda, radyan; ters yerçekiminde π) ve ekseninin ayak tabanından yüksekliği (gövde kutusunun ortası, dünya px) */
  turn?: number
  axis?: number
  /** atkının savrulması (0 sarkık .. 1,4 dash), gecikmeli izler */
  flow?: number
  /** şehir insanının sırası: duran insan önbellekten basılır (`drawCached`) */
  cache?: number
  /** oynanan karakter: açık kenar hattıyla çizilir (`RIM`) */
  rim?: 'light' | 'partner'
  /** dönüş açısı: 0 yan .. 1 yüzü bize dönük */
  yaw?: number
  /** spine-like turn chain of this hero (heroAnim state, rewritten every frame) */
  chain?: TurnChain
  /** bütün figürün üstüne binen ton (Agra'nın soğuk yansısı) */
  tint?: string
}

/** scarf and hair spring: natural frequency (rad/s) and damping; and how far a swimmer's scarf floats above the body line (radians) */
const TAIL_W = 17
const TAIL_Z = 0.46
const SCARF_FLOAT = 0.55

/** oyuncu başına çizim durumu (render.ts heroAnim): gecikmeler, sarkaç, dash toparlanması, iniş sertliği */
interface HeroAnim {
  /** progress (0..1 of the first turn phase) of the early turn while braking against the old direction */
  brk: number
  /** son frenden beri geçen süre (sn) ve arka arkaya fren (1: kollar savrulmaz) */
  brakeT: number
  wig: number
  flow: number
  /** kanat çırpışının evresi (radyan; yalnız uçarken ilerler) */
  wingPh: number
  /** uçarken gövdenin yöne yatması (0 dik .. 1 tam yatık), gecikmeli izler: uçuşa girip çıkarken gövde sıçramaz */
  fly: number
  /** yüzerken gövdenin son yatışı: sudan çıkınca sıfıra söner (gövde tek karede dikleşmez) */
  swimRot: number
  /** kanat pozunun ağırlığı (0..1): uçuşa girerken ve uçuş bitince poz tek karede değişmez */
  soar: number
  /** duruşa geçişte kayma pozunun ağırlığı (0..1) */
  skid: number
  lift: number
  hair: number
  /** speeds of the two springs above */
  liftV: number
  hairV: number
  /** teleferikte sarkaç açısı (dünya, saat yönü +) ve açısal hızı */
  ang: number
  angV: number
  /** teleferikte ilerleme hızı (konumdan; teleferik vx yazmaz) */
  cvx: number
  /** Tutamak ve kutu arasındaki fark, bırakınca yumuşakça kapanır. */
  holdDx: number
  holdDy: number
  holdRot: number
  holdPivot: number
  /** taşınan yolcunun (wonders.ts) gecikmeli açısı */
  carry: number
  /** raydaki çömelişin derinliği ve engele tutunuşun ağırlığı (0..1) */
  crouch: number
  held: number
  /** son kareki taşıyan; binişin yaşı (sn) ve son çizilen gövdeden kalan fark (px, radyan) */
  rode: number
  boardT: number
  boardX: number
  boardY: number
  boardRot: number
  /** son çizilen gövde ortası (dünya, px) ve açısı (saat yönü +) */
  bodyX: number
  bodyY: number
  bodyRot: number
  /** dash bitince toparlanma süresi, dash'in son pozu ve dönüşü */
  rec: number
  recPose: Pose
  recRot: number
  recK: [number, number]
  airMax: number
  hard: number
  grounded: boolean
  /** kare başına ayırmamak için poz tamponları: sonuç ve ara karışım */
  out: Pose
  tmp: Pose
  /** kıpırdamadan geçen süre (bekleme duruşunun canlı hareketleri) ve inişten beri geçen süre (sönümlü yay) */
  idleT: number
  landT: number
  /** koşu döngüsünün evresi (katedilen yoldan ilerler) */
  ph: number
  /** poz kipi ve kip değişince geçişin başladığı poz, geçen süre ve geçiş süresi */
  mode: AnimMode
  from: Pose
  prev: Pose
  xf: number
  xfDur: number
  /** havada geçen süre, zıplayarak mı kalktı, önceki karede yaslandığı duvar ve dikey hız */
  airT: number
  jumped: boolean
  wall: number
  pvy: number
  /** son duvar sekmesinden beri geçen süre ve sekme sayısı (ardışık sekmelerde poz sırayla değişir) */
  wjT: number
  wjN: number
  /** sekilen duvarın yönü: yüz hâlâ ona dönükse aynı duvara tırmanıştır */
  wjDir: number
  /** son görülen baca sekmesi sayacı ve hamlenin başından beri geçen süre */
  hopN: number
  hopT: number
  /** sekişin başladığı x, karşı duvara uzaklık (px; duvar yoksa 0) ve varışta gövdenin bize dönüşü */
  hopX: number
  hopD: number
  hopYaw: number
  /** baca yatışının çizilen açısı (yayla hedefe akar; yön dönünce işareti çevrilir, gövde tek karede dikleşmez) */
  hopRot: number
  /** dash başladığından beri geçen süre */
  dashT: number
  /** çizilen yön ve dönüşün başından beri geçen süre */
  vflip: boolean
  turnT: number
  /** yatay ivme (yumuşatılmış) ve önceki yatay hız */
  acc: number
  lvx: number
  /** koşudan durmaya geçtiğinden beri geçen süre (denge salınımı) */
  stopT: number
  /** duruştan önceki koşu hızı (0..1): savrulmanın gücü */
  stopV: number
  /** havadaki en hızlı yükseliş (yüksek zıplama mı), son taklanın başladığı an ve bu havada takla atıldı mı */
  jv: number
  flipT0: number
  flipped: boolean
  /** dönüş yayı: üst gövdenin, saçın ve çantanın dönüşte geride kalışı (+ eski yöne) ve hızı */
  tsp: number
  tsv: number
  /** yakın geçmişin en yüksek yatay hızı (yavaş söner): frende hız sıfırdan geçerken de dönüşün koşu dönüşü olduğu bilinsin */
  spd: number
  /** beklerken üç çeyreğe dönüşün ağırlığı */
  rest: number
  /** omurga: ivmenin yavaş ortalaması, göğsün kalçaya göre eğilmesi (+ öne) ve hızı, başın mutlak açısı ve hızı */
  accS: number
  sc: number
  scv: number
  sh: number
  shv: number
  /** bel altındaki kumaşın savrulması (birim, ileri +) ve hızı */
  hem: number
  hemV: number
  /** omurga eğrisinin ağırlığı (tutunurken 0) */
  bendK: number
  /** çizim ölçeği (küçülünce `SMALL_K`) ve hızı; baş aşağı dönüşün oranı (0 ayak yerde .. 1 ayak tavanda) ve taklanın yönü */
  size: number
  sizeV: number
  inv: number
  invDir: number
  /** takladan sonra baş, terk edilen yüzeyden çıkana dek açık (`headFit`) */
  fit: boolean
  /** alçak tavanda çizimin taşa girecek payı (px, yumuşatılmış): gövde o kadar toplanır */
  low: number
  /** basan ayakların kilidi (`plantFeet`): dünyadaki yeri ve çizimin ondan farkı (px) */
  plant: { flip: boolean; base: Player['onPlatform']; on: [boolean, boolean]; at: [number, number]; off: [number, number] }
  /** turn chain (game/turnChain.ts): head, chest and hip azimuths, lagged arm yaw and the arm and tail springs */
  chain: TurnChain
  /** dans: 0..1 giriş, başından geçen süre (sn), önden poz tamponu (dances.ts) */
  dnK: number
  dnT: number
  front: ReturnType<typeof newFront>
  /** oynanan dans; danstan dansa geçişin ilerleyişi (1 bitti), bırakılan dans, onun saati ve tamponu */
  dnId: DanceId
  dnX: number
  dnP: DanceId
  dnPT: number
  frontP: ReturnType<typeof newFront>
  /** parkour flow (derived from the hero's own wall-jump, hop and dash events): chain length, time since the last air action and its kind (1 wall jump, 2 hop, 3 dash) */
  pkN: number
  pkT: number
  pkKind: number
  /** flourish in progress: 0 none, 1 open flip, 2 tuck flip, 4 landing roll; its clock, its current angle and the leftover angle that decays after a cancel */
  fxK: number
  fxT: number
  fxAng: number
  fxRes: number
  /** width scale left over from a cancelled chain move (decays back to 1) */
  fxKx: number
  /** three-quarter yaw of a chain move (decays after a cancel) */
  fxYaw: number
  /** the current dash is a corkscrew (a dash right after a wall jump or hop) */
  spin: boolean
  /** time since the last dash frame and that dash's horizontal direction */
  dashAge: number
  dashDx: number
  /** weights (0..1) of the vault / kong, the wall-run hint, the ledge teeter, the wall push and the funicular ride, plus the wall-run step phase and which side hangs over the ledge */
  vault: number
  /** elde taşınanın kolları (`heldInto`): önde, yakın kol yukarıda, uzak kol yukarıda (0..1) */
  foreK: number
  upK: number
  /** açık şemsiyenin üstündeki yer: 1 açık gök, dar yerde yarı kapanır */
  roomK: number
  farK: number
  wr: number
  wrPh: number
  edge: number
  edgeSide: number
  push: number
  ride: number
  /** weight of the wall-climb pose, fades out after the hop */
  climb: number
  /** chimney: how far the body is drawn back from the wall it braces on (px) */
  hopDx: number
  fxPose: Pose
}

/** iki fren arası bundan kısaysa oyuncu hızla sağ sol yapıyordur (sn) */
const WIGGLE = 0.35

/** poz kipleri: kip değişince poz son çizilen pozdan yumuşakça geçer */
type AnimMode = 'idle' | 'run' | 'brake' | 'air' | 'wall' | 'dash' | 'hold'
/** kipe girerken geçiş süresi (sn) */
const XFADE: Record<AnimMode, number> = { idle: 0.16, run: 0.1, brake: 0.07, air: 0.08, wall: 0.09, dash: 0.03, hold: 0.1 }
const smooth01 = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u))
/** koşuda adım başına gövdenin basılıp uzaması (boyun oranı): hissedilir ama lastik gibi değil */
const RUN_SQUASH = 0.028
/** dash'in başındaki görsel toplanma süresi (sn) */
const DASH_GATHER = 0.045
/** zıplamada kalkış pozunun süresi (sn) */
const AIR_LAUNCH = 0.13
/** bacada son sekişten bu kadar (sn) sonra duvara değen yapışma pozuna geçer: sekişler arası kısa değiş titretmesin */
const CHIMNEY_CLING = 0.4
/** yön değişimi: üç çeyreğe dönüş, önden görünüş, yeni yönde açılış (sn) */
/** how far the torso has come around (0..1 of the first turn phase) by the end of a brake skid */
const BRAKE_YAW = 0.45
/** üç çeyrekte gövdenin yan genişliğinden kaybı (uzak omuz öne gelir, gövde tümden daralmaz) */
const TURN_K = 0.03
/** koşarken dönüşte (ön görüş yok) gövdenin kenardan görünene dek incelmesi ve ön görüşün üst hız sınırı (px/sn) */
const TURN_K_RUN = 0.05
const TURN_FRONT_V = 60
/** dönüş yayı: açısal sıklık, sönüm oranı ve dönüşün itkisi (koşuda tam) */
const TURN_W = 15
const TURN_Z = 0.38
const TURN_KICK = 9
/**
 * Omurga yayları (14 Aralık 2026, kullanıcı: "kâğıt gibi durmasın, gerçekten bir omurgası, fiziği olsun"). Göğüs: sıklık, sönüm,
 * ivme değişiminin itkisi (tam kalkışta ~0,07 rad geride kalır, frende öne düşer), sürücünün sınırı ve en büyük eğilme. Baş göğsü izler.
 * İniş ve kalkış göğse açısal hız verir (rad/sn). Yavaş ortalama: sabit ivme sürücü sayılmasın.
 */
/** how many degrees the arms trail per unit of the arm / tail spring after a turn */
const TURN_ARM_SWING = 34
/** parkour flip duration (s; the flip curve is `flipAt`, time-scaled to fit the gap between two wall jumps) and the wall-run step length (px of climb per leg cycle) */
const FX_FLIP_T = 0.3
const WALLRUN_STEP = 20
const SPINE_W = 11
const SPINE_Z = 0.42
const SPINE_G = 22
const SPINE_CAP = 1.5
const SPINE_MAX = 0.3
const SPINE_SLOW = 0.22
const SPINE_LAND = 2.6
const SPINE_LIFT = 1.7
/** etek ve ceket ucunun yayı; basan ayağın pozdan en çok ayrılacağı uzaklık (dünya px) */
const HEM_W = 13
const HEM_Z = 0.28
const PLANT_MAX = 2.6
/** küçülmüş yolcunun çizim ölçeği, geçişin yayı (~0,25 sn, bir kez hafifçe taşar) ve yerçekimi dönünce atılan taklanın süresi (sn) */
const SMALL_K = 0.55
const SIZE_W = 20
const SIZE_Z = 0.62
const INV_T = 0.22
/** alçak tavan: toplanmanın ve açılmanın hızı (1/sn), tam toplandığı pay (px) */
const LOW_IN = 70
const LOW_OUT = 18
const LOW_FULL = 13
const HEAD_W = 8.5
const HEAD_Z = 0.4
const HEAD_LAG = 0.9
/** iki kolun ya da bacağın açılarını yer değiştirir (kare başına nesne ayrılmaz) */
function swapPair(p: Pose['arms']) {
  for (let i = 0; i < 2; i++) {
    const q = p[0][i]
    p[0][i] = p[1][i]
    p[1][i] = q
  }
}
/** şehir insanının bize doğru dönerek yön değiştirme süresi (sn) ve dururken üç çeyrek açısı */
const NPC_TURN = 0.26
const NPC_YAW = 0.3
/** beklerken üç çeyrek dönüş (yaw) */
const REST_YAW = 0.5
/** uzun beklemede kısa dans (sn): bu aralıkla bir, dilimin bu anında başlar, bu kadar sürer */
const DANCE_EVERY = 26.4
const DANCE_FROM = 16.2
const DANCE_FOR = 6.2
/** duruşta kolların ve dizlerin sönen salınımı (sn) */
const STOP_SWAY = 1.1
/** koşuda ve zıplamanın tepesinde göğsün hafif açılması (yaw) */
const RUN_YAW = 0.12
const AIR_YAW = 0.18
/** dash'in ardından gövdenin toparlanma süresi (sn) */
const DASH_RECOVER = 0.2
/** dash ve toparlanmada gövdenin döndüğü nokta: ayak tabanından yukarı (dünya px) */
const DASH_PIVOT = HERO_SIZE / 2
/** topun içindeki gövdenin namlu ortasına gelen yeri (ayaktan yukarı, px): baş ağızdan çıkar */
const LOADED_AT = 6.5

/** aynı anda doğan iki yazının en az dikey aralığı (dünya pikseli; büyük yazı 6 px) */
const POP_GAP = 9
/** suda yatan yolcunun ekseninden parmak ucuna uzanışı (boyunun oranı) */
const SWIM_REACH = 0.82

interface Pop {
  follow?: Player
  x: number
  y: number
  text: string
  color: string
  life: number
  max: number
  big: boolean
}

/** Renkli blokların şehre özgü kılığı: mantık aynı (plaka rengi değiştirir), görüntü şehre göre */
const SWITCH_SKIN: Partial<Record<CityKey, 'shadow' | 'daynight'>> = { bursa: 'shadow', van: 'daynight', cusco: 'daynight' }

/** hayalet atkısı: soluk, gri-mavi (filtre yerine) */
const GHOST_SCARF = '#aab6cc'
const GHOST_SCARF_SHADE = '#7f8ca8'

/** taşın altındaki batık geçitse kıyısındaki suyun yüzey satırı, değilse -1: aynı sıradaki su, kalın sütunun ötesinde de olsa, daha yükseğe çıkar */
function sunken(w: World, tx: number, ty: number): number {
  if (ty < 1 || !w.isSolid(tx, ty - 1)) return -1
  for (const dir of [-1, 1])
    for (let x = tx + dir; w.tile(x, ty) === SWIM; x += dir) {
      let up = ty
      while (up > 0 && w.tile(x, up - 1) === SWIM) up--
      if (up < ty) return up
    }
  return -1
}

/** kapının ardındaki şehir: defterin sırasından, haritadaki adıyla (son durakta null) */
const nextCity = (id: string) => {
  const book = WORLD_BOOKS.find((b) => b.levels.some((l) => l.id === id))?.levels ?? LEVELS
  const next = book[book.findIndex((l) => l.id === id) + 1]
  return next ? capsName(next.name) : null
}

/** '#rrggbb' → 'r,g,b' (Fx renkleri bu biçimde) */
function rgbOf(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

function mixHex(hex: string, to: string, t: number) {
  if (hex[0] !== '#' || hex.length !== 7) return hex
  const a = parseInt(hex.slice(1), 16)
  const b = parseInt(to.slice(1), 16)
  const ch = (sh: number) => Math.round(((a >> sh) & 255) + ((((b >> sh) & 255) - ((a >> sh) & 255)) * t))
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`
}

/** havuz teyzesinin çığlık sözleri [TR, EN]: görünce bağırıp havlu fırlatırken (komik, kısa; balonda okunur) */
/** spor sınavında başarının yazısı [TR, EN]: ara sayı, sonuncusu */
const SCORE_WORDS: Record<SporTuru, [[string, string], [string, string]]> = {
  basket: [['Sayı!', 'Score!'], ['Hepsi girdi!', 'All in!']],
  bowling: [['Devrildi!', 'Knocked down!'], ['Lobut kalmadı!', 'All pins down!']],
  hokey: [['Gol!', 'Goal!'], ['Gol!', 'Goal!']],
  tenis: [['Güzel karşılık!', 'Nice return!'], ['Seti aldın!', 'You won the set!']],
  sek: [['Tur tamam, şimdi geri!', 'Round done, now back!'], ['Bütün turlar tamam!', 'All rounds done!']],
}
/** sek sek turunun neden bozulduğu [TR, EN] */
const FOUL_WORDS: Record<'denge' | 'zemin' | 'tas' | 'kare', [string, string]> = {
  denge: ['Tek ayakta çok durdun', 'Too long on one foot'],
  zemin: ['Çizginin dışına bastın', 'You stepped outside'],
  tas: ['Taşlı kareye bastın', 'You stepped on the stone'],
  kare: ['Sıra bozuldu', 'Wrong square'],
}

const AUNT_SHOUT: [string, string][] = [
  ['Aaaa! Bakma!', 'Eeek! Don’t look!'],
  ['Burası bizim!', 'This pool is ours!'],
  ['Telefonu bırak!', 'Put that phone down!'],
  ['Çek o kamerayı!', 'Get that camera away!'],
  ['Utanmaz! Al sana havlu!', 'Shameless! Have a towel!'],
  ['Bone tak, bone!', 'Swim cap, please!'],
  ['Terliksiz mi girdin?!', 'No slippers?! Really?!'],
  ['Story mi atıyorsun?!', 'Are you posting a story?!'],
  ['Kaymağımı mı yedin?!', 'Did you eat my kaymak?!'],
  ['Saat dokuz, bizim saat!', 'It’s nine, it’s our hour!'],
  ['Annen biliyor mu?!', 'Does your mother know?!'],
  ['Havlu geliyor, eğil!', 'Towel incoming, duck!'],
]
/** dönmeden önceki şüphe sözleri [TR, EN] */
const AUNT_HM: [string, string][] = [
  ['Hı?', 'Hm?'],
  ['Kim var orada?', 'Who’s there?'],
  ['Bir ses mi geldi?', 'Did I hear something?'],
  ['Kim o?', 'Who is it?'],
  ['Terlik sesi mi o?', 'Was that a slipper?'],
  ['Çay demlendi mi?', 'Is the tea ready?'],
  ['Biri mi dikiziyor?', 'Is someone peeking?'],
]

/** Yurt dışı defterlerinde checkpoint bayrağı: ülkenin bayrağı, kumaşın (u yatay, v dikey; 0..1) bir noktasının rengi.
 *  Her defter şehrinin `country`si burada olmalı (yoksa Türk bayrağı çizilir; `tests/books.test.ts` bekler). */
const FLAG_W = 17
const FLAG_H = 11

/** ülke bayrağının kareleri renge göre toplanmış: aynı sütunda alt alta aynı renk tek şerittir (sütun, ilk satır, son satır) */
const clothCells = new WeakMap<(u: number, v: number) => string, Map<number, [string, [number, number, number][]][]>>()

/**
 * Dalgalanan ülke bayrağı: renk başına tek dolgu. Kare kare boyamak bayrak başına 187 ayrı dolguydu, yurt dışı şehrinde karedeki
 * bütün dolguların yarısı (22 Aralık 2026 sayımı).
 */
function clothFlag(c: Ctx, flag: (u: number, v: number) => string, cols: number, rows: number, X: (i: number) => number, sc: number, Y: (i: number, t: number) => number) {
  let sizes = clothCells.get(flag)
  if (!sizes) clothCells.set(flag, (sizes = new Map()))
  let cells = sizes.get(cols * 64 + rows)
  if (!cells) {
    const by = new Map<string, [number, number, number][]>()
    for (let i = 0; i < cols; i++)
      for (let r = 0; r < rows; ) {
        const color = flag((i + 0.5) / cols, (r + 0.5) / rows)
        let end = r + 1
        while (end < rows && flag((i + 0.5) / cols, (end + 0.5) / rows) === color) end++
        const strips = by.get(color)
        if (strips) strips.push([i, r, end])
        else by.set(color, [[i, r, end]])
        r = end
      }
    sizes.set(cols * 64 + rows, (cells = [...by]))
  }
  for (const [color, strips] of cells) {
    c.fillStyle = color
    c.beginPath()
    for (const [i, r0, r1] of strips) {
      const x0 = X(i)
      const x1 = x0 + 1.05 * sc
      c.moveTo(x0, Y(i, r0 / rows))
      c.lineTo(x1, Y(i + 1, r0 / rows))
      c.lineTo(x1, Y(i + 1, r1 / rows))
      c.lineTo(x0, Y(i, r1 / rows))
      c.closePath()
    }
    c.fill()
  }
}
/** kumaşta (cu, cv) merkezli, dünya pikseli yarıçaplı daire */
const dot = (u: number, v: number, cu: number, cv: number, r: number) => ((u - cu) * FLAG_W) ** 2 + ((v - cv) * FLAG_H) ** 2 < r * r
const tri = (a: string, b: string, c: string) => (t: number) => (t < 1 / 3 ? a : t < 2 / 3 ? b : c)
export const COUNTRY_FLAG: Record<string, (u: number, v: number) => string> = {
  Malta: (u, v) => (u < 0.5 ? (dot(u, v, 0.14, 0.24, 1) ? '#b8bcc0' : '#ffffff') : '#cf142b'),
  'Kosta Rika': (_u, v) => (v < 1 / 6 || v > 5 / 6 ? '#002b7f' : v < 1 / 3 || v > 2 / 3 ? '#ffffff' : '#ce1126'),
  İsveç: (u, v) => (Math.abs(u - 0.36) < 0.07 || Math.abs(v - 0.5) < 0.11 ? '#fecc02' : '#006aa7'),
  'Bosna-Hersek': (u, v) => (u > 0.3 && u < 0.78 && v < (u - 0.3) / 0.48 ? '#fecb00' : u > 0.16 && u < 0.3 && Math.floor(v * 8) % 2 === 0 ? '#ffffff' : '#002395'),
  Butan: (u, v) => (dot(u, v, 0.4, 0.56, 1.1) || dot(u, v, 0.52, 0.48, 1.1) || dot(u, v, 0.63, 0.4, 1.1) ? '#ffffff' : u + v < 1 ? '#ffd520' : '#ff4e12'),
  Belçika: (u) => tri('#1d1d1d', '#fdda24', '#ef3340')(u),
  İsviçre: (u, v) => {
    const x = Math.abs(u - 0.5) * FLAG_W
    const y = Math.abs(v - 0.5) * FLAG_H
    return (x < 1.1 && y < 3.3) || (y < 1.1 && x < 3.3) ? '#ffffff' : '#da291c'
  },
  Ekvador: (u, v) => (dot(u, v, 0.5, 0.48, 1.7) ? '#6b4a2a' : v < 0.5 ? '#ffd100' : v < 0.75 ? '#0072ce' : '#ef3340'),
  Bolivya: (u, v) => (dot(u, v, 0.5, 0.5, 1.4) ? '#8a5a2b' : tri('#da291c', '#f4e400', '#007a33')(v)),
  Moğolistan: (u, v) => {
    // kırmızı-mavi-kırmızı; gönder yanında altın soyombo (alev, daire, iki sütun)
    if (dot(u, v, 1 / 6, 0.2, 0.7) || dot(u, v, 1 / 6, 0.42, 1) || (v > 0.55 && v < 0.84 && Math.abs(Math.abs(u - 1 / 6) - 0.07) < 0.03)) return '#f9cf02'
    return tri('#da2031', '#0066b3', '#da2031')(u)
  },
  Azerbaycan: (u, v) => {
    // mavi-kırmızı-yeşil, ortada beyaz ay yıldız
    if ((dot(u, v, 0.46, 0.5, 1.5) && !dot(u, v, 0.5, 0.5, 1.2)) || dot(u, v, 0.57, 0.5, 0.7)) return '#ffffff'
    return tri('#0092bc', '#e4002b', '#00af66')(v)
  },
  Filipinler: (u, v) => (dot(u, v, 0.15, 0.5, 1.2) ? '#fcd116' : u < 0.48 * (1 - Math.abs(v - 0.5) * 2) ? '#f4f5f0' : v < 0.5 ? '#0038a8' : '#ce1126'),
  Kamboçya: (u, v) => {
    // mavi-kırmızı-mavi, ortada üç kuleli beyaz Angkor Vat
    const x = Math.abs(u - 0.5) * FLAG_W
    if (v > 0.6 && v < 0.7 && x < 3.4) return '#f4f5f0'
    if ((x < 0.75 && v > 0.32 && v < 0.6) || (Math.abs(x - 2.3) < 0.65 && v > 0.42 && v < 0.6)) return '#f4f5f0'
    return v < 0.25 || v > 0.75 ? '#032ea1' : '#e00025'
  },
  Yunanistan: (u, v) => (u < 0.4 && v < 0.5 ? (Math.abs(u - 0.2) < 0.05 || Math.abs(v - 0.25) < 0.09 ? '#ffffff' : '#0d5eaf') : Math.floor(v * 6) % 2 ? '#ffffff' : '#0d5eaf'),
  İtalya: (u) => tri('#009246', '#f4f5f0', '#ce2b37')(u),
  Fransa: (u) => tri('#0055a4', '#f4f5f0', '#ef4135')(u),
  Hollanda: (_u, v) => tri('#ae1c28', '#f4f5f0', '#21468b')(v),
  Çekya: (u, v) => (u < 0.5 * (1 - Math.abs(v - 0.5) * 2) ? '#11457e' : v < 0.5 ? '#f4f5f0' : '#d7141a'),
  Avusturya: (_u, v) => tri('#c8102e', '#f4f5f0', '#c8102e')(v),
  İspanya: (_u, v) => (v < 0.25 || v > 0.75 ? '#aa151b' : '#f1bf00'),
  Portekiz: (u, v) => (dot(u, v, 0.4, 0.5, 2.6) ? '#ffcc00' : u < 0.4 ? '#006600' : '#ff0000'),
  'Birleşik Krallık': (u, v) => {
    const x = u * FLAG_W
    const y = v * FLAG_H
    const cx = Math.abs(x - FLAG_W / 2)
    const cy = Math.abs(y - FLAG_H / 2)
    if (cx < 0.9 || cy < 0.9) return '#c8102e'
    if (cx < 1.7 || cy < 1.7) return '#f4f5f0'
    const k = FLAG_H / FLAG_W
    const d = Math.min(Math.abs(y - x * k), Math.abs(y - (FLAG_H - x * k))) / Math.hypot(1, k)
    return d < 0.5 ? '#c8102e' : d < 1.2 ? '#f4f5f0' : '#012169'
  },
  Almanya: (_u, v) => tri('#1d1d1d', '#dd0000', '#ffce00')(v),
  Macaristan: (_u, v) => tri('#ce2939', '#f4f5f0', '#477050')(v),
  ABD: (u, v) => (u < 0.42 && v < 7 / 13 ? (Math.floor(u * FLAG_W) % 2 === 0 && Math.floor(v * FLAG_H) % 2 === 0 ? '#d9dbe8' : '#3c3b6e') : Math.floor(v * 13) % 2 ? '#f4f5f0' : '#b22234'),
  Meksika: (u, v) => (dot(u, v, 0.5, 0.5, 1.6) ? '#8a5a2b' : tri('#006847', '#f4f5f0', '#ce1126')(u)),
  Küba: (u, v) => (dot(u, v, 0.15, 0.5, 1.5) ? '#f4f5f0' : u < 0.45 * (1 - Math.abs(v - 0.5) * 2) ? '#cf142b' : Math.floor(v * 5) % 2 ? '#f4f5f0' : '#002a8f'),
  Brezilya: (u, v) => (dot(u, v, 0.5, 0.5, 2.6) ? '#002776' : Math.abs(u - 0.5) * FLAG_W / 7.4 + Math.abs(v - 0.5) * FLAG_H / 4.4 < 1 ? '#ffdf00' : '#009c3b'),
  Arjantin: (u, v) => (dot(u, v, 0.5, 0.5, 1.4) ? '#f6b40e' : tri('#74acdf', '#f4f5f0', '#74acdf')(v)),
  Peru: (u) => tri('#d91023', '#f4f5f0', '#d91023')(u),
  Japonya: (u, v) => (dot(u, v, 0.5, 0.5, 3.3) ? '#bc002d' : '#f4f5f0'),
  'Güney Kore': (u, v) => {
    if (dot(u, v, 0.5, 0.5, 2.8)) return v < 0.5 ? '#cd2e3a' : '#0047a0'
    const ax = Math.abs(u - 0.5) * FLAG_W
    const ay = Math.abs(v - 0.5) * FLAG_H
    return ax > 4.6 && ax < 6.6 && ay > 2.2 && ay < 4.4 ? '#1d1d1d' : '#f4f5f0'
  },
  Çin: (u, v) => (dot(u, v, 0.18, 0.27, 1.7) || [[0.36, 0.1], [0.42, 0.22], [0.42, 0.38], [0.36, 0.5]].some(([a, b]) => dot(u, v, a, b, 0.6)) ? '#ffde00' : '#ee1c25'),
  Tayland: (_u, v) => (v < 1 / 6 || v > 5 / 6 ? '#a51931' : v < 1 / 3 || v > 2 / 3 ? '#f4f5f8' : '#2d2a4a'),
  Hindistan: (u, v) => (dot(u, v, 0.5, 0.5, 1.8) && !dot(u, v, 0.5, 0.5, 1.1) ? '#000080' : tri('#ff9933', '#f4f5f0', '#138808')(v)),
  İzlanda: (u, v) => {
    const ax = Math.abs(u - 0.36)
    const ay = Math.abs(v - 0.5)
    if (ax < 0.05 || ay < 0.09) return '#d72828'
    return ax < 0.11 || ay < 0.19 ? '#f4f5f0' : '#02529c'
  },
  Singapur: (u, v) => {
    if (v >= 0.5) return '#f4f5f0'
    if (dot(u, v, 0.18, 0.26, 2.2) && !dot(u, v, 0.24, 0.26, 1.9)) return '#f4f5f0'
    return [[0.34, 0.12], [0.42, 0.22], [0.4, 0.36], [0.3, 0.36], [0.28, 0.22]].some(([a, b]) => dot(u, v, a, b, 0.55)) ? '#f4f5f0' : '#ed2939'
  },
  Nepal: (u, v) => {
    // çifte flama: iki üçgen, koyu kırmızı zemin ve mavi kenar; üstte beyaz ay, altta beyaz güneş
    const in1 = (m: number) => v < 0.46 - m * 0.6 && u <= (0.58 * v) / 0.46 - m
    const in2 = (m: number) => v > 0.42 + m * 0.6 && u <= (0.8 * (1 - v)) / 0.58 - m
    if (!in1(0) && !in2(0)) return 'rgba(0,0,0,0)'
    if (dot(u, v, 0.13, 0.34, 0.9) && !dot(u, v, 0.18, 0.3, 0.8)) return '#f4f5f0'
    if (dot(u, v, 0.2, 0.7, 1.3)) return '#f4f5f0'
    return in1(0.08) || in2(0.08) ? '#dc143c' : '#003893'
  },
  Ürdün: (u, v) => {
    if (u < 0.5 * (1 - Math.abs(v - 0.5) * 2)) return dot(u, v, 0.15, 0.5, 1.1) ? '#f4f5f0' : '#ce1126'
    return v < 1 / 3 ? '#1d1d1d' : v < 2 / 3 ? '#f4f5f0' : '#007a3d'
  },
  Danimarka: (u, v) => (Math.abs(u - 0.32) < 0.065 || Math.abs(v - 0.5) < 0.1 ? '#f4f5f0' : '#c8102e'),
  Hırvatistan: (u, v) => {
    // kırmızı-beyaz-mavi şerit, ortada kırmızı-beyaz damalı arma
    if (Math.abs(u - 0.5) * FLAG_W < 1.6 && Math.abs(v - 0.5) * FLAG_H < 1.9) return (Math.floor(u * FLAG_W) + Math.floor(v * FLAG_H)) % 2 ? '#f4f5f0' : '#d9232d'
    return tri('#ff0000', '#f4f5f0', '#171796')(v)
  },
  Polonya: (_u, v) => (v < 0.5 ? '#f4f5f0' : '#dc143c'),
  Kanada: (u, v) => {
    // kırmızı kenarlar, ortada beyaz alanda kırmızı yaprak (baklava ve sap)
    const x = Math.abs(u - 0.5) * FLAG_W
    const y = (v - 0.5) * FLAG_H
    return u < 0.25 || u > 0.75 || x + Math.abs(y) < 2.6 || (x < 0.5 && y > 0 && y < 3) ? '#d52b1e' : '#f4f5f0'
  },
  İrlanda: (u) => tri('#169b62', '#f4f5f0', '#ff883e')(u),
  Panama: (u, v) => {
    // dört çeyrek: beyaz (mavi yıldız), kırmızı, mavi, beyaz (kırmızı yıldız)
    if (u < 0.5 && v < 0.5) return dot(u, v, 0.25, 0.25, 1.1) ? '#005293' : '#f4f5f0'
    if (u >= 0.5 && v >= 0.5) return dot(u, v, 0.75, 0.75, 1.1) ? '#d21034' : '#f4f5f0'
    return u < 0.5 ? '#005293' : '#d21034'
  },
  Endonezya: (_u, v) => (v < 0.5 ? '#ce1126' : '#f4f5f0'),
  Gürcistan: (u, v) => {
    // büyük haç ve dört köşede küçük haç
    if (Math.abs(u - 0.5) < 0.09 || Math.abs(v - 0.5) < 0.12) return '#e8112d'
    return dot(u, v, 0.21, 0.2, 0.8) || dot(u, v, 0.79, 0.2, 0.8) || dot(u, v, 0.21, 0.8, 0.8) || dot(u, v, 0.79, 0.8, 0.8) ? '#e8112d' : '#f4f5f0'
  },
  Malezya: (u, v) => {
    if (u < 0.5 && v < 0.56) return dot(u, v, 0.22, 0.28, 1.5) && !dot(u, v, 0.29, 0.28, 1.1) ? '#ffcc00' : '#010066'
    return Math.floor(v * 8) % 2 ? '#f4f5f0' : '#cc0001'
  },
  Kolombiya: (_u, v) => (v < 0.5 ? '#fcd116' : v < 0.75 ? '#003893' : '#ce1126'),
  Şili: (u, v) => {
    if (v >= 0.5) return '#d52b1e'
    if (u >= 0.33) return '#f4f5f0'
    return dot(u, v, 0.165, 0.25, 0.9) ? '#f4f5f0' : '#0039a6'
  },
  Vietnam: (u, v) => {
    // kırmızı zemin, ortada sarı yıldız (beş loblu yarıçap işlevi)
    const x = (u - 0.5) * FLAG_W
    const y = (v - 0.5) * FLAG_H
    return Math.hypot(x, y) < 2.1 + 1.1 * Math.cos(5 * Math.atan2(x, -y)) ? '#ffff00' : '#da251d'
  },
  İran: (u, v) => (dot(u, v, 0.5, 0.5, 1.1) ? '#da0000' : tri('#239f40', '#f4f5f0', '#da0000')(v)),
  'Birleşik Arap Emirlikleri': (u, v) => (u < 0.25 ? '#ff0000' : tri('#00732f', '#f4f5f0', '#000000')(v)),
  Norveç: (u, v) => {
    // kırmızı zemin, beyaz kenarlı mavi İskandinav haçı
    const ax = Math.abs(u - 0.4) * FLAG_W
    const ay = Math.abs(v - 0.5) * FLAG_H
    return ax < 0.8 || ay < 0.8 ? '#002868' : ax < 1.7 || ay < 1.7 ? '#f4f5f0' : '#ba0c2f'
  },
  Uruguay: (u, v) => {
    // dokuz yatay şerit (beyaz-mavi), sol üstte güneşli beyaz kare
    if (u < 0.4 && v < 5 / 9) return dot(u, v, 0.2, 0.27, 1.5) ? '#fcd116' : '#f4f5f0'
    return Math.floor(v * 9) % 2 ? '#0038a8' : '#f4f5f0'
  },
  Tayvan: (u, v) => (u < 0.5 && v < 0.5 ? (dot(u, v, 0.25, 0.25, 1.6) ? '#f4f5f0' : '#000095') : '#fe0000'),
  Özbekistan: (u, v) => (v < 0.32 ? (dot(u, v, 0.16, 0.16, 1) ? '#f4f5f0' : '#0099b5') : v < 0.38 || (v > 0.62 && v < 0.68) ? '#ce1126' : v < 0.62 ? '#f4f5f0' : '#1eb53a'),
}
