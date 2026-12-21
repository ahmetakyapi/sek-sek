import { fitSurface, FramePressure, limitedDevice, PIXEL_BUDGET, type Graphics } from './graphics'
import { drawBalloon } from './balloonDraw'
import { drawBeamBend, drawBeamGate, drawBeamLamp, drawBeamMirror, drawBeamRay, drawBeamReceiver, drawSeesaw } from './beamDraw'
import { drawSimitCart, drawTree } from './marketArt'
import { bossArt, keepsakeArt, loadArt, paintBackdrop, painting } from './paintings'
import { CITY, LAYER_H, LAYER_W, buildLayers, disc, enemySpecies, rect, setHiCtx, type Ctx, type Layers } from './art'
import { BOSS_LINES, memoBadge, memoryLine } from './bossLines'
import type { BossMemo } from '../lib/bossMemory'
import { drawPortal, drawSquareArrival, drawSquareGate } from './portalDraw'
import { REALM_COLORS, drawBamboo, drawBelt, drawKite, drawFuniRail, drawFuniCabin, drawSwingRope, drawFireLadder, drawGear, drawPrayerWheel, drawWaltz, drawRealmGate, drawRealmStone, drawRealmGateTokyo, drawRealmStoneTokyo, drawBridgeStone, drawDrawbridge, drawVehicle, drawChaseDog, drawEnemy, drawFriend, drawKeepsake, drawThing } from './enemyDraw'
import { CHARACTERS, isCharacterId, type CharacterDef } from './characters'
import { BOSSES, bossCues, type Boss } from './boss'
import { drawBoss } from './bossDraw'
import { drawBossAura, drawBossCues, drawBossShots } from './bossFx'
import { drawHeroTurn } from './heroTurn'
import { BACA_T, CORK_WIN, FLIP_T, GLIDE_DASH, KONG, PARKOUR_WIN, PUSH, RAM_DASH, RIDE, SHOULDER_DASH, TUCK, VAULT, WIND_DASH, bacaAt, chainMoveInto, flipAt, hopAt, moveStyle, newChainFx, teeterInto, wallRunInto, wantsFlip, type MoveStyle } from './heroMoves'
import { TURN_A, TURN_F, TURN_B, T_AF, T_ALL, newChain, stepChain, type TurnChain } from './turnChain'
import { CABLE_Y, INK, LOOKS, POSES, ROPE_HIGH, ROPE_X, setPainted, airPoseInto, dashPoseInto, soarInto, wingBeatInto, cablePose, climbPose, copyPose, drawHero, gaitInto, handPos, lerpPoseInto, newPose, strideLength, swimStrokeInto, swimTreadInto, type Look, type Pose } from './heroDraw'
import { idlePose, landInto, signatureOf } from './stance'
import { NO_KIT, type Kit } from './accessories'
import { TerrainHD, dropTerrainCaches, groundCap, loadSurfaces } from './terrainDraw'
import { drawPortrait } from './portraitDraw'
import { Atmosphere, Clouds, paintLayer, upscaleInto } from './atmosphere'
import { cb, cbc, type CbMode } from './colorBlind'
import { CAM, camYRange, clampCam, cutTarget, kickShift, layerShift, observe, pixelSnap, shakeOffset, startCamera, stepCamera, type CamState } from './camera'
import { DashTrail } from './dashTrail'
import { GHOST_HZ, type GhostRun } from './ghost'
import type { Player, Portal } from './sim'
import { AIR, AUNT, BAMBOO, BELT, FUNI, SEESAW, SWING, swingAt, BLOCK_A, FLIGHT, GLIDE, WING, BLOCK_B, BOSS_GATE, CABLE, CRYSTAL_RECHARGE, ONEWAY, DOOR, DRAW_CYCLE, EMPTY, FALLS, FIRE_ESCAPE, GEAR, HAMMER, HAMMER_CYCLE, HEAVY, KITE, FROST_CYCLE, LADDER, ICE, MOON, NITRO, NO_MERCY, PHYS, POWER_PULSE, RHYTHM, RHYTHM_A, RHYTHM_B, REALM_SHADE, REALM_SUN, ROPE, SPIKE_DOWN, SPIKE_UP, SWIM, TIDE_CYCLE, VEHICLE, WATER, auntFacing, drawPhase, gearPhase, waltzPhase, hammerState, tideFill, tidePhase, type World } from './sim'
import { T, type CityKey, type GameEvent, type Vakit } from './types'
import { signGate } from './signGate'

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
const FX_MAX = 48
/** karda ayak izleri arası dünya pikseli (mesafeye göre bırakılır) ve izin ömrü (sn) */
const PRINT_GAP = 7
const PRINT_LIFE = 5

/** yüzülen su: açık turkuaz (yüzey, derin, dalga) — öldüren suyla karışmasın */
const SWIM_COLORS = ['#5cc4cf', '#3fa9b8', '#a8eef2']
/** suyun derinlik bantları: yüzeyden kaç px aşağıda başlar (drawWaterHD) */
const DEPTH_BANDS = [8, 17, 27, 39, 54]
/** zehirli su (kükürtlü çukur): asit yeşili, koyu dip, açık köpük; öldüren mavi su ve yüzülen turkuazla karışmasın */
const POISON_COLORS = ['#a6e04a', '#4c8a2e', '#eaff9e']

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
  private layers: Layers | Pick<Layers, 'near'> | null = null
  private layerFor = ''
  private bk = 1
  private props = new WeakMap<object, { big: boolean; live: boolean; at: number; cv: HTMLCanvasElement | null; dx: number; dy: number; w: number; h: number }>()
  private propCtx: Ctx | null = null
  private city: CityKey = 'istanbul'
  private particles: Particle[] = []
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
  camX = 0
  camY = 0
  /** kameranın kare arası durumu (basılan yükseklik, yumuşatılmış bakış payları) */
  private cam: CamState = { x: 0, y: 0 }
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
  /** ekran sarsıntısı çarpanı: 0 = kapalı (ayarlar ya da "hareketi azalt") */
  /** boss'u çizilen şehir (özel haritada başka şehrin boss'u olabilir) */
  bossCity: CityKey = 'istanbul'
  bossCity2: CityKey = 'istanbul'
  /** Van gölünün canavarının dolaştığı su yüzeyleri (dünya pikseli) */
  private lakeRuns: { x0: number; x1: number; y: number }[] = []
  shakeScale = 1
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
    this.skyCache = null
    this.layers = null
    this.layerFor = ''
    this.props = new WeakMap()
    this.terrain = null
    this.clouds = null
    this.tideBeds = null
    this.tilePat = null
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
    this.pressure.reset()
    if (this.surface) this.resize(...this.surface)
  }

  resize(cssW: number, cssH: number, deviceDpr: number) {
    if (cssW <= 0 || cssH <= 0) return
    this.surface = [cssW, cssH, deviceDpr]
    const { w, h, base } = surfaceLayout(cssW, cssH, deviceDpr, this.zoom * this.userZoom)
    const { width, height, scale } = fitSurface(w, h, base, this.light, this.split)
    this.dpr = width / cssW
    const scaleChanged = this.scale !== scale
    if (!scaleChanged && this.canvas.width === width && this.canvas.height === height &&
      this.viewW === Math.ceil(w / base) + 1 && this.viewH === Math.ceil(h / base) + 1) return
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
    this.viewW = Math.ceil(w / base) + 1
    this.viewH = Math.ceil(h / base) + 1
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

  /** Far respawn or portal: the camera cuts to the player (short fade in), nearby targets glide on the spring instead. */
  private cutCamera(w: World, near: number) {
    const to = this.withCamPlayer(w, () => cutTarget(w, this.cam, this.viewW, this.viewH, near, this.still))
    if (!to) return
    ;[this.camX, this.camY] = to
    this.cam = { x: this.camX, y: this.camY }
    this.cutFade = 1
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
    this.atmo = new Atmosphere(this.city, CITY[this.city])
    this.levelAt = this.t
    this.npcCache.clear()
    this.npcTurn.clear()
    loadSurfaces()
    this.art = w0Indoor(world) ? null : painting(this.city)
    if (prevLayers && prevCity === this.city && prevArt === (this.art?.name ?? '')) this.layers = prevLayers
    this.keepsake = world.pickups.length ? loadArt(keepsakeArt(this.city)) : null
    this.bossPortrait = world.boss && !world.boss2 ? loadArt(bossArt(this.bossCity)) : null
    this.clouds = null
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
    ;[this.camX, this.camY] = this.withCamPlayer(world, () => startCamera(world, this.viewW, this.viewH, this.still))
    this.cam = { x: this.camX, y: this.camY }
    this.cutFade = 0
  }

  /** bayrak göndere çekildiği an (index → t) */
  private raised = new Map<number, number>()

  private art: ReturnType<typeof painting> = null
  private skyCache: { key: string; cv: HTMLCanvasElement } | null = null

  /**
   * Arka tampon `bk` katı çözünürlükte tutulur: katmanlar o katta çizilir (`buildLayers(city, k)`), ekrana basarken bulanmaz.
   * Zengin kademede 2 kat (ölçüm, yazılımla boyamada: 3 kat p99'u ~3 ms, 2 kat ~1 ms artırıyor), zayıf kademede 1 kat
   * (eski maliyet). Kademe oyun içinde düşerse tampon da küçülür.
   */
  private fitBack() {
    const bk = this.tier === 2 ? Math.min(2, this.scale) : 1
    if (bk === this.bk && this.buf.width === this.viewW * bk && this.buf.height === this.viewH * bk) return
    if (bk !== this.bk) {
      this.bk = bk
      this.layerFor = ''
      this.props = new WeakMap()
    }
    this.buf.width = this.viewW * bk
    this.buf.height = this.viewH * bk
  }

  /** Katmanlar şehir ve tampon katına göre bir kez kurulur (ekran boyu değişip kat değişirse yeniden) */
  private ensureLayers() {
    const key = `${this.city}:${this.bk}`
    if (this.layerFor === key || !this.atmo) return
    this.layerFor = key
    const k = this.bk
    const layers = buildLayers(this.city, k, !!this.art?.ready && this.art.name !== 'gok')
    if ('far' in layers) {
      paintLayer(layers.far, this.atmo.mood, 0, 11, k)
      paintLayer(layers.mid, this.atmo.mood, 0.5, 23, k)
    }
    paintLayer(layers.near, this.atmo.mood, 1, 37, k)
    this.layers = layers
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
    if (!L || !('far' in L)) return null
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
   * Akıcı ve Otomatik-hafif kademede (tampon dünya çözünürlüğünde, ekrana en yakın komşuyla büyür) resimsiz şehrin gök
   * ardı. Katman tampona çizilirse ekrandaki yeri ancak tampon pikseline (ölçek kadar cihaz pikseli) oturabilir: yuvarlayınca
   * kare adım hatası 3-4 px, kesirli yumuşak örnekleyince kenar 3-5 cihaz pikselik bloklar hâlinde kırpışıyordu. Burada:
   *
   * 1. tampon (gök, huzme) hava perspektifiyle örtülüp ana tuvale yalnız yakın katmanın tam opak tabanına dek basılır,
   * 2. bulut ana tuvalde ekran çözünürlüğünde, kesirli konumda yumuşak; güneş ekran pikseline oturmuş,
   * 3. uzak, orta, yakın katman ana tuvale ekran pikseline oturmuş (`layerShift` ile aynı yer) ve en yakın komşuyla:
   *    dünya pikseli ölçek × ölçek blok olarak katı kayar, karışım yok,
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
    const W = this.canvas.width
    const H = this.canvas.height
    const fx = offX / sc
    const layerY = (fy: number, dy: number) => GROUND_Y - camRef - (hdY - camRef) * fy - LAYER_H + 22 + dy
    const nearY = Math.round(layerY(0.32, 0) * sc)
    // yakın katmanın tam opak tabanı ve altındaki dolgu ekranın bu satırından aşağısını örter
    const cut = Math.max(0, Math.min(H, nearY + st.near.solid * sc))
    for (const a of AERIAL) {
      b.fillStyle = hexA(s.sky[2], a)
      b.fillRect(0, 0, this.viewW, this.viewH)
    }
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.imageSmoothingEnabled = false
    const rows = Math.min(this.viewH, Math.ceil((cut + offY) / sc))
    if (rows > 0) c.drawImage(this.buf, 0, 0, this.buf.width, rows * this.bk, -offX, -offY, this.viewW * sc, rows * sc)
    const sky = s.sky[2]
    if (this.clouds && !w0Indoor(w)) {
      c.setTransform(sc, 0, 0, sc, 0, 0)
      this.clouds.draw(c, this.viewW, this.viewH, this.t, hdX, (cv) => this.tintedCloud(cv, sky))
    }
    if (s.sun) {
      const sunX = this.viewW * s.sun.x
      const sunY = layerY(0.05, 0) + LAYER_H * 0.2 + s.sun.y * 60
      const r = Math.round(s.sun.r * 0.6)
      // disk dünya pikseline yuvarlanır; öteleme onu ekran pikseline taşır
      c.setTransform(sc, 0, 0, sc, Math.round(sunX * sc) - Math.round(sunX) * sc, Math.round(sunY * sc) - Math.round(sunY) * sc)
      const tint = (col: string) => AERIAL.reduce((q, a) => tintCss(q, sky, a), col)
      disc(c, sunX, sunY, r + 7, tint(s.sun.glow))
      disc(c, sunX, sunY, r + 3, tint(s.sun.glow))
      disc(c, sunX, sunY, r, tint(s.sun.color))
      if (this.city === 'bayburt') disc(c, sunX + 3, sunY - 2, r - 1, tint(s.sky[0]))
    }
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.imageSmoothingEnabled = false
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
    put(st.far, 0.12, 0.08, drop, cut)
    put(st.mid, 0.25, 0.18, Math.round(drop * 0.6), cut)
    put(st.near, 0.45, 0.32, 0, H)
    b.clearRect(0, 0, this.viewW, this.viewH)
  }

  /** warm-up progress of the first-frame caches (see `warmStep`); reset by `setLevel` */
  private warmStage = 0
  private warmWait = 0

  /**
   * Builds the first-frame caches (sky fill, parallax layers, sky backdrop) one step per call, so a city start is
   * a few 15-40 ms frames instead of one 120+ ms freeze (measured: kopenhag 130 ms at 1x CPU, 315 ms at 4x).
   * The title screen calls it while idle; menu screens call it before drawing a freshly loaded level and skip the
   * draw until it returns true. `render` builds the very same caches on demand, so skipping or interrupting the
   * warm-up never changes pixels. Waits (bounded) for the painting so the caches are built in their final form.
   */
  warmStep(): boolean {
    const w = this.world
    if (this.warmStage >= 4 || !w || !this.atmo || this.photo) return true
    if (this.warmStage === 0 && this.art && !this.art.ready && this.warmWait++ < 90) return false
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
      this.ensureLayers()
    } else if (stage === 2) {
      this.skyCanvas(CITY[this.city].sky)
      // Akıcı kademede ana tuvale basılan katman kopyaları ve satır taraması (`drawParallax`)
      if (this.tier < 2 && !(this.art?.ready && this.art.name !== 'gok')) this.parallaxStrips()
    }
    // a still frame primes the per-prop caches (propShot, props) the first real frame would build while the player waits
    else this.render(w, 0, 1, false)
    return this.warmStage >= 4
  }

  private skyCanvas(sky: [string, string, string]) {
    const art = this.art?.ready ? this.art : null
    // Manzarayı dünya tamponuna küçültüp 4–8 kat büyütmek, özellikle temel kademede
    // evleri ve ağaçları karelere ayırır. Ana tuvalin piksel bütçesinde bir kez hazırla.
    const target = art && art.name !== 'gok' ? this.canvas : this.buf
    const key = `${art?.name ?? ''}:${target.width}x${target.height}:${sky.join()}:${this.atmo?.mood.key.join() ?? ''}`
    if (this.skyCache?.key === key) return this.skyCache.cv
    const cv = document.createElement('canvas')
    cv.width = target.width
    cv.height = target.height
    if (art && art.name !== 'gok') {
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
          for (const d of back ? [back] : [-1, 1]) this.addFx({ kind: 'puff', x: p.x + p.w / 2 + d * 2, y: p.y + p.h, life: 0.34, dir: d, size: back ? 2.6 : 2, color: this.dustTone() })
        }
        // Ayaz: yükselirken altında kemençe yayı gibi iki ince çizgi kalır (reçine kremi ve atkı rengi)
        if (!this.still && this.trail() === 'bow')
          for (let i = 0; i < 2; i++) this.addFx({ kind: 'streak', x: p.x + p.w / 2 + (i ? 3 : -3), y: p.y + p.h * 0.45, life: 0.3, dir: i ? 0.8 : 1.1, size: 15 - i * 3, color: i ? rgbOf(this.scarf?.color ?? LOOKS.ayaz.scarf) : '250,240,214', tx: 0, ty: -1 }, i * 0.04)
        break
      case 'walljump': {
        // duvardan itiş: tabanın duvara değdiği yerde küçük toz ve yumuşak bir halka (duvar, gidişin tersinde)
        const side = -Math.sign(p.vx) || p.facing
        const wx = side > 0 ? p.x + p.w : p.x
        this.burst(wx, p.y + p.h - 3, 6, 'rgba(240,230,210,0.8)', 32, 1)
        this.addFx({ kind: 'ring', x: wx, y: p.y + p.h - 4, life: 0.24, dir: 0, size: 5, color: this.dustTone() })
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
        this.burst(p.x + p.w / 2, p.y + p.h, hard ? 10 : 4, 'rgba(240,230,210,0.7)', hard ? 45 : 25, 1)
        if (hard) this.shake = Math.max(this.shake, 1.2)
        // inişte iki yana açılan yumuşak toz bulutu: boyu ve ömrü düşüş hızıyla sürekli büyür (küçük sekişte minik,
        // yüksekten inişte geniş); koşarak inişte gidişin tersine yatan bulut daha büyük
        if (this.airVy > 110 && !p.swim) {
          const f = Math.min(1, (this.airVy - 110) / 260)
          const run = Math.abs(p.vx) > 40 ? Math.sign(p.vx) : 0
          for (const d of [-1, 1]) {
            const k = run === 0 ? 1 : d === run ? 0.7 : 1.2
            this.addFx({ kind: 'puff', x: p.x + p.w / 2 + d * 3, y: p.y + p.h, life: 0.36 + 0.32 * f, dir: d, size: (1.8 + 4 * f) * k, color: this.dustTone() })
          }
        }
        if (!this.still && this.airVy > 160 && !p.swim) this.trailLand(p)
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
        this.burst(e.x, e.y, 20, '#ffd36a', 110, 2)
        this.pop(e.x, e.y - 10, e.hp === 1 ? (this.lang === 'en' ? 'One more!' : 'Bir tane daha!') : this.lang === 'en' ? 'Got it!' : 'Tam isabet!', '#ffd36a', true)
        break
      case 'bossRage':
        // öfke anı: kırmızı kıvılcım, uzun sarsıntı, üstte "Öfkelendi!" (hamleleri arası kısalacak; boss bu sırada zararsız)
        this.shake = Math.max(this.shake, 5)
        this.burst(e.x, e.y + 6, 18, '#ff5a3c', 90, 2)
        this.pop(e.x, e.y - 22, this.lang === 'en' ? 'It’s furious!' : 'Öfkelendi!', '#ff6a4a', true)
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
          if (!this.world?.projectiles.some((q) => q.kind === 'minion' && Math.abs(q.x + q.w / 2 - e.x) > 8)) this.pop(e.x, e.y - 30, en ? 'Jump Over Them!' : 'Üstlerinden Atla!', '#ffe6a8')
        } else if (e.what === 'quake') this.shake = Math.max(this.shake, 4.5)
        else if (e.what === 'crush') {
          this.shake = Math.max(this.shake, 5)
          this.burst(e.x, e.y - 2, 18, 'rgba(210,190,160,0.9)', 90, 1)
        } else if (e.what === 'lunge') this.burst(e.x, e.y + 14, 10, 'rgba(230,220,200,0.8)', 60, 1)
        else if (e.what === 'swipe') this.burst(e.x, e.y - 3, 8, 'rgba(235,225,205,0.85)', 50, 1)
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
        this.burst(e.x, e.y, 34, '#ffd36a', 150, 2)
        this.burst(e.x, e.y, 24, s.accent, 120, 2)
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
        break
      case 'charm':
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 26, '#4ab0e8', 110, 2)
        this.burst(p.x + p.w / 2, p.y + p.h / 2, 14, '#f4f8ff', 80, 1)
        this.pop(p.x + p.w / 2, p.y - 8, this.lang === 'en' ? 'Evil eye, begone!' : 'Nazar değmesin!', '#7ad8ff', true)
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
        this.pop(e.x, e.y, this.lang === 'en' ? 'Hold jump to rise' : 'Yükselmek için Zıpla’yı basılı tut', '#9fd8ff', false, owner)
        // alınca hemen havalanır (sim): kollar bir kanat vuruşuyla açılır, ardından çırpışa akar
        this.flapAt.set(owner, this.t)
        break
      }
      case 'realm': {
        // evren kapısı: yeni evrenin renginde kıvılcım ve evrenin adı; dönemediyse (içinde taş var) kısa uyarı
        const [col, , light] = REALM_COLORS[e.realm]
        if (!e.blocked) this.realmAt = this.t
        this.burst(e.x, e.y, 18, col, 90, 1)
        this.burst(e.x, e.y, 8, light, 60, 1)
        const name = e.blocked ? (this.lang === 'en' ? 'Blocked: step clear of the stone' : 'Dönmedi: taştan uzaklaş') : e.realm === 1 ? (this.lang === 'en' ? 'Shadow Realm' : 'Gölge Evreni') : this.lang === 'en' ? 'Sun Realm' : 'Gün Evreni'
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

  private pop(x: number, y: number, text: string, color: string, big = false, follow?: Player) {
    this.pops.push({ x, y, text, color, life: 0.9, big, follow })
    if (this.pops.length > 6) this.pops.shift()
  }

  private burst(x: number, y: number, n: number, color: string, speed: number, size: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const v = speed * (0.3 + Math.random() * 0.7)
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.3, life: 0.5 + Math.random() * 0.4, max: 0.9, color, size, grav: 260 })
    }
  }

  /** oyuncunun yolcusunun izi (heroMoves.ts `trail`) */
  private trail() {
    return moveStyle(this.character.id).trail
  }

  /** yolcuya özgü iniş: Defne'nin tavasından buhar, Ayaz'ın horon basışı, Lale'nin boya damlaları */
  private trailLand(p: Player) {
    const trail = this.trail()
    const x = p.x + p.w / 2
    const y = p.y + p.h
    if (trail === 'spice') this.addFx({ kind: 'puff', x: x - p.facing * 5, y: y - 8, life: 0.6, dir: -p.facing, size: 2.2, color: '255,252,246' })
    else if (trail === 'bow') {
      this.addFx({ kind: 'ring', x, y: y - 1, life: 0.26, dir: 0, size: 9, color: rgbOf(this.scarf?.color ?? LOOKS.ayaz.scarf) })
      this.addFx({ kind: 'ring', x, y: y - 1, life: 0.2, dir: 0, size: 5, color: '250,240,214' }, 0.08)
    } else if (trail === 'paint')
      for (let i = 0; i < 6; i++) {
        const d = i % 2 ? 1 : -1
        this.particles.push({ x: x + d * 2, y: y - 2, vx: d * (24 + i * 9), vy: -50 - (i % 3) * 22, life: 0.55, max: 0.55, color: `rgb(${PAINTS[i % PAINTS.length]})`, size: i % 3 === 0 ? 2 : 1, grav: 260 })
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
        const lift = 2.5 * ease
        // üç kabarık top, dışa doğru küçülür; tabanları yere oturur (yükseldikçe yerden ayrılır)
        c.fillStyle = `rgba(${q.color},${a.toFixed(3)})`
        c.beginPath()
        for (let i = 0; i < 3; i++) {
          const rr = r * (1 - i * 0.24)
          const lx = px + q.dir * (i - 0.6) * r * 0.75
          c.moveTo(X(lx + rr), Y(q.y - rr * 0.75 - lift))
          c.arc(X(lx), Y(q.y - rr * 0.75 - lift), rr * sc, 0, Math.PI * 2)
        }
        c.fill()
        // sol üstten ışık: ilk topun tepesinde açık leke; altında serin gölge payı
        c.fillStyle = `rgba(255,250,240,${(a * 0.7).toFixed(3)})`
        c.beginPath()
        c.ellipse(X(px - q.dir * r * 0.45 - r * 0.2), Y(q.y - r * 1.15 - lift), r * 0.42 * sc, r * 0.26 * sc, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = `rgba(120,110,150,${(a * 0.35).toFixed(3)})`
        c.beginPath()
        c.ellipse(X(px), Y(q.y - r * 0.2 - lift), r * 1.1 * sc, r * 0.22 * sc, 0, 0, Math.PI * 2)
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
      // yay: önce hafif yana ve yukarı kalkar, sonra hedefe kıvrılır; ekranın üstünden taşmaz (HUD kartının altında söner)
      const kx = sx + (q.tx - sx) * 0.45 + q.dir * 26 * sc
      const ky = Math.max(q.ty + 14 * sc, sy - 30 * sc)
      const at = (u: number): [number, number] => {
        const e = u * u * (3 - 2 * u)
        const m = 1 - e
        return [m * m * sx + 2 * m * e * kx + e * e * q.tx, m * m * sy + 2 * m * e * ky + e * e * q.ty]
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
  private dlgKey = ''
  /** konuşma baloncuğunun satır düzeni ve kelime genişlikleri: söz ve yazı ölçüsü değişmedikçe bir kez ölçülür (`drawDialog`) */
  private dlgLayout: DlgLayout | null = null
  /** tabela balonu gecikmeli açılır: yanında geçen sakin süre ve bir kez okunmuş tabelalar (boss tabelası her doğuşta göz yormasın) */
  private dlgWait = 0
  private dlgLast = 0
  private readSigns = new Set<string>()
  private dlgAt = 0

  /** son karenin süresi: kare başına olasılıklar buna göre ölçeklenir */
  private frameDt = 1 / 60
  /** gelgitin çizim saati (fizik saatinin ara değerlenmiş hâli) */
  private tideT = 0
  /** gelgit havuzlarının dibi: havuz başına bir kez çizilen ıslak kum (dünya değişince yeniden) */
  private tideBeds: { w: World; beds: { cv: HTMLCanvasElement; x: number; y: number; x1: number }[] } | null = null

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
      this.withCamPlayer(w, () => stepCamera(w, this.cam, dt, this.viewW, this.viewH, this.still))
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
    let [sx, sy] = shakeOffset(this.t, this.still ? 0 : this.shake * (this.quake ? 1 : CAM.shakeGain) * this.shakeScale * small)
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
    const painted = this.art?.ready && this.art.name !== 'gok'
    // Akıcı kademede resimsiz şehirde güneş, bulut ve paralaks katmanları ana tuvale ekran pikseline oturarak basılır
    // (`drawParallax`); İstanbul'un Boğaz şeridi uzak ile orta katman arasında tampona çizildiği için eski yolda kalır
    const hdSky = this.tier < 2 && !painted && this.city !== 'istanbul' && !!this.layers && 'far' in this.layers
    this.ctx.setTransform(1, 0, 0, 1, 0, 0)
    this.ctx.globalAlpha = 1
    this.ctx.globalCompositeOperation = 'source-over'
    // Manzara ya da gök tuvali boş kalsa bile ekran her karede temizlenir: önceki kare asla üst üste binmez. Ana tuvale
    // basılan katmanlı yolda temizlik tamponda yapılır (gök tamponu opak basılır, tam ekran dolgu boşa gitmez)
    this.ctx.fillStyle = s.sky[1]
    if (!hdSky) this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
    if (painted) {
      const trip = this.still ? 0 : Math.max(0, Math.min(1, hdX / Math.max(1, w.cols * T - this.viewW)))
      const pan = Math.round((backdrop.width - this.canvas.width) * trip)
      this.ctx.drawImage(backdrop, -pan, 0)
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
        this.clouds.draw(b, this.viewW, this.viewH, this.t, hdX)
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

    // parallax katmanlar
    if (this.layers) {
      // Manzara sonradan yüklendiyse görünmez olan tuvalleri bırak.
      if (painted && 'far' in this.layers) this.layers = { near: this.layers.near }
      // katmanlar kesirli konuma, yumuşak örneklenerek çizilir: tam piksele yuvarlanınca kamera kesirli kayarken her
      // katman 4-5 ekran pikseli adımlarla ve farklı hızlarda zıplıyordu, zemin pürüzsüz aktığı için ekran sallanıyor
      // gibi görünüyordu (25 Kasım 2026). Tampon ekrana (hdX - cx) kadar ötelenerek basıldığından o pay eklenir.
      // İkinci tur (19 Aralık 2026): katman zemin gibi ekran pikseline oturur (`layerShift`); eskiden tampon pikseline
      // (1/bk dünya pikseli) yuvarlanıyordu, görseli olmayan şehirde Akıcı ve Otomatik-hafif kademede (bk = 1) bu 4-5 cihaz
      // pikseli düzensiz adım demekti. Ekran pikseli tampon ızgarasına düşmüyorsa küçük tamponda yumuşak örneklenir
      // İnceleme (19 Aralık 2026): Akıcı ve Otomatik-hafif kademede (tier < 2) tampon dünya çözünürlüğünde ve ekrana en yakın
      // komşuyla büyütülüyor; kesirli konumda yumuşak örneklenen katmanın kenar pikselleri her karede başka karışım alıp
      // 3-5 cihaz pikselik bloklar hâlinde kırpışıyordu. Tampon pikseline yuvarlamak da 3-4 px adım hatası bırakıyordu.
      // Paralaks turu (19 Aralık 2026): o kademede katmanlar, bulut ve güneş tampona değil ana tuvale, ekran pikseline
      // oturarak ve en yakın komşuyla basılır (`drawParallax`): adım hatası ≤ 1 px, örnekleme karışımı yok. Aşağıdaki yol
      // zengin kademe, resimli şehir (yalnız yakın katman) ve İstanbul için
      if (hdSky) this.drawParallax(w, s, hdX, hdY, camRef, drop, offX, offY)
      const sub = this.tier === 2 && this.bk < this.scale
      b.imageSmoothingEnabled = sub
      const sc = this.scale
      const bk = this.bk
      const drawLayer = (cv: HTMLCanvasElement, f: number, fy: number, dy: number) => {
        const yWorld = GROUND_Y - camRef - (hdY - camRef) * fy - LAYER_H + 22 + dy
        const y = sub ? Math.round(yWorld * sc) / sc + fyOff : Math.round((yWorld + fyOff) * bk) / bk
        const raw = sub ? layerShift(hdX, f, sc) : Math.round((-hdX * f + fx) * bk) / bk
        let x = raw - LAYER_W * Math.ceil(raw / LAYER_W)
        for (; x < this.viewW; x += LAYER_W) b.drawImage(cv, x, y, LAYER_W, LAYER_H)
        if (y + LAYER_H < this.viewH) {
          b.fillStyle = cv === this.layers!.near ? s.near : this.layers && 'mid' in this.layers && cv === this.layers.mid ? s.mid : s.far
          b.fillRect(0, y + LAYER_H, this.viewW, this.viewH - y - LAYER_H)
        }
      }
      if (!painted && !hdSky && 'far' in this.layers) {
        drawLayer(this.layers.far, 0.12, 0.08, drop)
        // hava perspektifi: uzak katman gökyüzünün rengine yaslanır
        b.fillStyle = hexA(s.sky[2], 0.07)
        b.fillRect(0, 0, this.viewW, this.viewH)
        if (this.city === 'istanbul') {
          b.save()
          b.translate(fx, fyOff)
          this.drawBosphorus(b, layerY(0.13) + drop + LAYER_H - 70, hdX)
          b.restore()
        }
        drawLayer(this.layers.mid, 0.25, 0.18, Math.round(drop * 0.6))
        b.fillStyle = hexA(s.sky[2], 0.04)
        b.fillRect(0, 0, this.viewW, this.viewH)
      }
      // Resimli şehirde yerel yakın katman çizilmez: %44 saydam basıldığında resmin üstünde hayalet ev ve ağaç lekesi
      // bırakıyordu (13 Aralık 2026: İstanbul'da denizin üstünde evler, New York'ta nehrin üstünde yeşil leke)
      if (!painted && !hdSky) drawLayer(this.layers.near, 0.45, 0.32, 0)
      b.imageSmoothingEnabled = false
    }

    b.save()
    b.translate(fx, fyOff)
    this.drawAmbient(b, dt, hdX, hdY, w)
    b.restore()

    // dünya, arka: süsler zeminin arkasında kalır
    this.lamps.length = 0
    b.save()
    b.translate(-cx, -cy)
    if (w.hasTide) this.drawTideBeds(b, w, cx)
    if (w.level.indoor) this.drawInterior(b, w, cx)
    else if (this.city === 'istanbul') this.drawCistern(b, w, cx)
    this.drawDecor(b, w, cx, cy)
    b.restore()

    // gece-gündüz şehirlerinde düğme geceyi getirir: gök kararır, yıldızlar çıkar
    const night = SWITCH_SKIN[this.city] === 'daynight' && w.switchOn
    this.nightK += ((night ? 1 : 0) - this.nightK) * Math.min(1, dt * 5)
    // oyuncunun seçtiği vakit: gökte güneş ya da ay, yıldızlar; zemin ve su sonra tek örtüyle tonlanır
    const ease = Math.min(1, dt * 3)
    this.duskV += ((this.vakit === 'aksam' ? 1 : 0) - this.duskV) * ease
    this.nightV += ((this.vakit === 'gece' ? 1 : 0) - this.nightV) * ease
    if (this.duskV > 0.01 || this.nightV > 0.01) this.drawVakitSky(b)
    if (this.nightK > 0.01) {
      b.fillStyle = `rgba(16,20,56,${(0.55 * this.nightK).toFixed(3)})`
      b.fillRect(0, 0, this.viewW, this.viewH)
      b.fillStyle = `rgba(255,255,240,${(0.9 * this.nightK).toFixed(3)})`
      for (let i = 0; i < 40; i++) b.fillRect((i * 97 + 13) % this.viewW, (i * 53 + 7) % Math.round(this.viewH * 0.55), 1, 1)
    }

    const c = this.ctx
    // arka tampon yumuşak büyütülür: piksel katmanlar boya gibi yumuşar, uzak plan hafifçe odak dışında kalır
    c.imageSmoothingEnabled = this.tier === 2
    c.imageSmoothingQuality = 'medium'
    c.drawImage(this.buf, 0, 0, this.buf.width, this.buf.height, -offX, -offY, this.viewW * this.scale, this.viewH * this.scale)

    // zemin ve duvarlar: ekran çözünürlüğünde, elle çizilmiş
    if (!this.terrain || this.world !== w) {
      this.world = w
      this.terrain = new TerrainHD(w, this.city, this.scale, this.hiddenSpikes, this.tier === 2)
      this.terrain.prime(hdX, hdY, this.canvas.width, this.canvas.height)
    }
    this.terrain.draw(c, hdX, hdY, this.canvas.width, this.canvas.height, this.still)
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
    if (w.partner) this.partnerTrail.draw(c, this.t, hdX, hdY, this.scale, this.partnerScarf?.color ?? LOOKS[this.partnerLook].scarf)
    if (w.level.power) {
      this.drawPower(w.player, w.level.power, hdX, hdY)
      if (w.partner) this.drawPower(w.partner, w.level.power, hdX, hdY)
    }
    this.drawHeroes(hdX, hdY)
    if (w.realmGates.length) this.drawRealmGatesHD(w, hdX, hdY)
    if (this.dashMeter) this.drawDashMeter(w, hdX, hdY)
    this.drawBreath(w, hdX, hdY)
    this.drawSwimHD(w, hdX, hdY)
    this.drawFx(hdX, hdY, false)
    // ışık, renk tonu, süzülenler ve vinyet: dünyanın üstünde, yazıların altında
    if (this.atmo) {
      if (this.tier === 2) this.atmo.overlay(this.ctx, this.canvas.width, this.canvas.height)
      this.atmo.front(this.ctx, this.canvas.width, this.canvas.height, this.t, hdX, hdY, this.scale, this.dpr, Math.max(this.nightK, this.nightV), this.tier === 2)
    }
    if (this.dark) this.drawDarkness(w, hdX, hdY)
    this.drawGlints(hdX, hdY)
    this.drawLabels(w, hdX, hdY)
    this.unblend()
    setPainted(true)
    // Menüler, ilk yükleme ve vuruş anındaki bilinçli yavaşlama performans örneği değildir.
    if (measure && this.graphics === 'auto' && !Renderer.forced && !this.light && this.t - this.levelAt >= 3 && this.pressure.add(dt)) {
      if (this.tier === 2) this.tier = 1
      else {
        this.light = true
        this.resizeNextFrame = true
      }
    }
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
    rect(b, 0, y, this.viewW, this.viewH, s.water[1])
    for (let i = 0; i < 40; i++) {
      const wx = ((i * 53 - cx * 0.2 + Math.sin(this.t * 0.8 + i) * 6) % this.viewW + this.viewW) % this.viewW
      rect(b, wx, y + 4 + ((i * 7) % 40), 6 + (i % 4) * 3, 1, 'rgba(255,200,150,0.35)')
    }
    // İki katlı vapur ve geride açılan dümen suyu. Kıyıyla aynı paralaks hızında kayar.
    const t = this.still ? 0 : this.t
    const period = this.viewW + 170
    const fx = ((t * 9 - cx * 0.2 + 140) % period + period) % period - 70
    if (fx < -38 || fx > this.viewW + 50) return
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
    const W = this.viewW
    const Hh = this.viewH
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
    if (s.weather === 'gulls') {
      for (let i = 0; i < 5; i++) {
        const gx = ((i * 137 + t * (12 + i * 3) - cx * .3) % (W + 40) + W + 40) % (W + 40) - 20
        const gy = 30 + ((i * 41) % 60) + Math.sin(t * 1.5 + i) * 4
        this.bird(b, gx, gy, 3.6 + i % 3 * .62, t * 5.5 + i * 2.1, '#fff6e0')
      }
      return
    }
    // kar, yaprak, taç yaprağı ve toz artık atmosferde (ekran çözünürlüğünde, üç derinlikte) süzülür
    if (s.weather !== 'rain' && s.weather !== 'storm') return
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
    b.fillStyle = `rgba(230,236,255,${0.12 + strength * 0.2})`
    for (let i = 0; i < 14; i++) {
      const len = 10 + (i % 4) * 8
      const x = ((((i * 131 - this.t * (220 + i * 10)) % (this.viewW + 60)) + this.viewW + 60) % (this.viewW + 60)) - 30
      const y = (i * 53) % this.viewH
      b.fillRect(Math.round(x), y, Math.round(len * (0.4 + strength)), 1)
    }
  }

  /**
   * Sokak süsü imgesi: piksel çizim küçük bir tuvale bir kez çizilir, kenarları yuvarlatılarak büyütülür (`upscaleInto`)
   * ve arka tampona keskin basılır. Çizim saate bağlıysa (iki ayrı anda farklı çıkıyorsa) saniyede 12 kez yenilenir;
   * tuvale sığmayan büyük süs eskisi gibi doğrudan çizilir. Tampon tek katsa (bk = 1) hiç araya girmez.
   */
  private prop(b: Ctx, key: object, x: number, bot: number, draw: (c: Ctx) => void) {
    if (this.bk === 1) return draw(b)
    let e = this.props.get(key)
    if (e?.big) return draw(b)
    if (!e || (e.live && this.t - e.at > 1 / 12)) {
      const first = !e
      const r0 = this.propShot(x, bot, draw)
      if (!r0) {
        this.props.set(key, { big: true, live: false, at: 0, cv: null, dx: 0, dy: 0, w: 0, h: 0 })
        return draw(b)
      }
      e ??= { big: false, live: false, at: 0, cv: document.createElement('canvas'), dx: 0, dy: 0, w: 0, h: 0 }
      if (first) {
        // saate bağlı mı: 0,37 sn sonrası farklı çıkıyorsa canlı
        const t = this.t
        this.t = t + 0.37
        const r1 = this.propShot(x, bot, draw)
        this.t = t
        e.live = !r1 || r1.hash !== r0.hash
        if (e.live) this.propShot(x, bot, draw)
      }
      const { x0, y0, w, h } = r0
      const src = new Uint32Array(this.propCtx!.getImageData(x0, y0, w, h).data.buffer)
      upscaleInto(src, w, h, this.bk, false, e.cv!)
      e.dx = x0 - PROP_OX
      e.dy = y0 - PROP_OY
      e.w = w
      e.h = h
      e.at = this.t
      this.props.set(key, e)
    }
    b.drawImage(e.cv!, x + e.dx, bot + e.dy, e.w, e.h)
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

  private streetArt = new Map<'simit' | 'kayisi' | 'agac', HTMLCanvasElement>()

  private streetProp(b: Ctx, id: 'simit' | 'kayisi' | 'agac', x: number, bot: number) {
    let cv = this.streetArt.get(id)
    if (!cv) {
      cv = document.createElement('canvas')
      cv.width = cv.height = 42 * 3
      const brush = cv.getContext('2d')!
      brush.scale(3, 3)
      if (id === 'simit') drawSimitCart(brush, 12, 38)
      else drawTree(brush, 12, 38, id === 'kayisi')
      this.streetArt.set(id, cv)
    }
    const smooth = b.imageSmoothingEnabled
    b.imageSmoothingEnabled = true
    b.drawImage(cv, x - 12, bot - 38, 42, 42)
    b.imageSmoothingEnabled = smooth
  }

  private drawDecor(b: Ctx, w: World, cx: number, cy: number) {
    const s = CITY[this.city]
    for (const d of w.decor) {
      const x = d.tx * T
      const y = d.ty * T
      if (x < cx - 48 || x > cx + this.viewW + 48 || y < cy - 48 || y > cy + this.viewH + 48) continue
      // otelin içinde sokak feneri ve ağaç olmaz (duvarda lamba var)
      if (w.level.indoor && (d.ch === 'l' || d.ch === 't') && this.roomOf(w).top[d.tx] >= 0) continue
      if (this.city === 'istanbul' && 'ltqz'.includes(d.ch) && this.inCistern(w, d.tx)) continue
      const bot = y + T
      if (d.ch === 'l') {
        this.lamps.push(x + 8 - cx, bot - 35 - cy)
        disc(b, x + 8, bot - 35, 13, 'rgba(255,210,120,0.09)')
        disc(b, x + 8, bot - 35, 8, 'rgba(255,210,120,0.12)')
      }
      if (d.ch === 's' && this.city === 'istanbul') {
        this.streetProp(b, 'simit', x, bot)
        continue
      }
      if (d.ch === 't' && this.city !== 'izmir' && this.city !== 'adana' && this.city !== 'kyoto' &&
          this.city !== 'sivas' && this.city !== 'bayburt' && this.city !== 'ardahan') {
        this.streetProp(b, this.city === 'malatya' ? 'kayisi' : 'agac', x, bot)
        continue
      }
      const paint = (b: Ctx) => {
      switch (d.ch) {
        case 'l': {
          if (this.city === 'kyoto') {
            // Gion'un kâğıt feneri (chōchin): taş ayaklı koyu ahşap direk, küçük kiremit şapka, kola asılı kızıl fener; üstte ve
            // altta siyah halka, ortasında ışığın vurduğu kâğıt kaburgaları
            const K = '#2a2224'
            rect(b, x + 4, bot - 3, 8, 3, '#8e8a80')
            rect(b, x + 4, bot - 3, 8, 1, '#b8b4aa')
            rect(b, x + 3, bot - 44, 2, 41, K)
            rect(b, x + 3, bot - 44, 1, 41, '#5a4636')
            rect(b, x + 1, bot - 46, 6, 2, '#45464c')
            rect(b, x + 3, bot - 43, 9, 1, K)
            rect(b, x + 8, bot - 42, 1, 1, K)
            rect(b, x + 5, bot - 41, 7, 1, K)
            rect(b, x + 4, bot - 40, 9, 10, '#d8402c')
            rect(b, x + 5, bot - 41, 7, 12, '#d8402c')
            rect(b, x + 5, bot - 39, 2, 8, '#f47a5a')
            for (let i = 0; i < 4; i++) rect(b, x + 4, bot - 38 + i * 2, 9, 1, 'rgba(255,220,170,0.35)')
            rect(b, x + 6, bot - 37, 5, 3, '#fff0d0')
            rect(b, x + 5, bot - 29, 7, 1, K)
            rect(b, x + 8, bot - 28, 1, 2, '#c8a43a')
            break
          }
          // sokak feneri: ayak, direk, camlı fener, şapka; bayrak direğiyle (kırmızı bez, altın topuz) karışmasın
          const K = '#2a2236'
          rect(b, x + 5, bot - 2, 6, 2, K)
          rect(b, x + 7, bot - 31, 2, 29, K)
          rect(b, x + 6, bot - 14, 4, 1, K)
          rect(b, x + 5, bot - 32, 6, 1, K)
          // cam: koyu çerçeve, sıcak ışık, ortada ince kayıt
          rect(b, x + 4, bot - 39, 8, 7, K)
          rect(b, x + 5, bot - 38, 6, 5, '#ffd27a')
          rect(b, x + 5, bot - 38, 2, 5, '#fff0b8')
          rect(b, x + 8, bot - 38, 1, 5, '#c9902e')
          // şapka ve tepe topuzu
          rect(b, x + 3, bot - 40, 10, 1, K)
          rect(b, x + 4, bot - 41, 8, 1, K)
          rect(b, x + 6, bot - 42, 4, 1, K)
          rect(b, x + 7, bot - 44, 2, 2, K)
          break
        }
        case 't': {
          if (this.city === 'izmir' || this.city === 'adana') {
            for (let i = 0; i < 26; i++) rect(b, x + 7 + Math.round(Math.sin(i / 9) * 2), bot - i, 2, 1, '#6a4a30')
            for (const [dx, dy] of [[-1, 0], [1, 0], [-1, 0.6], [1, 0.6], [-0.3, -0.7], [0.3, -0.7]] as const)
              for (let k = 0; k < 10; k++) rect(b, x + 8 + dx * k, bot - 26 + dy * k + (k * k) / 22, 2, 1, '#3f7a3a')
          } else if (this.city === 'kyoto') {
            // sakura: kara, eğri gövde ve iki dal; pembe çiçek öbekleri, açık pembe ışık, dibine dökülen taç yaprakları
            const TR = '#4a3238'
            for (let i = 0; i < 16; i++) rect(b, x + 7 + Math.round(Math.sin(i / 5) * 1.5), bot - i, 3, 1, TR)
            for (let k = 0; k < 6; k++) {
              rect(b, x + 7 - k, bot - 16 - k, 2, 1, TR)
              rect(b, x + 9 + k, bot - 15 - k, 2, 1, TR)
            }
            disc(b, x + 8, bot - 25, 10, '#e89ab0')
            disc(b, x + 3, bot - 24, 6, '#f4b8c8')
            disc(b, x + 13, bot - 23, 6, '#eaa2b6')
            disc(b, x + 6, bot - 30, 6, '#f8c8d6')
            disc(b, x + 4, bot - 31, 3, '#fde2ea')
            for (let i = 0; i < 7; i++) rect(b, x - 2 + ((i * 7) % 20), bot - 1 - (i % 2), 2, 1, i % 2 ? '#f4b8c8' : '#fde2ea')
          } else if (this.city === 'sivas' || this.city === 'bayburt' || this.city === 'ardahan') {
            for (let i = 0; i < 26; i++) {
              const hw = Math.floor((i / 26) * 9)
              rect(b, x + 8 - hw, bot - 30 + i, hw * 2 + 1, 1, '#2f4a3e')
              if (i % 6 === 2) rect(b, x + 8 - hw, bot - 30 + i, hw * 2 + 1, 1, '#e8f0fa')
            }
            rect(b, x + 7, bot - 4, 3, 4, '#3b2a1e')
          }
          break
        }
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
    for (const sg of w.signs) {
      const x = sg.x
      const bot = sg.y + T
      this.prop(b, sg, x, bot, (b) => {
        rect(b, x + 7, bot - 10, 2, 10, '#5a3c26')
        rect(b, x + 1, bot - 16, 14, 9, '#8a5a35')
        rect(b, x + 2, bot - 15, 12, 7, '#c79a62')
        rect(b, x + 7, bot - 14, 2, 3, '#3a2a1e')
        rect(b, x + 7, bot - 10, 2, 1, '#3a2a1e')
      })
      if (w.nearSign === sg.index) rect(b, x + 1, bot - 17, 14, 1, '#ffd36a')
    }
    // şehir insanları
    w.npcs.forEach((n, i) => {
      const look = w.level.npcs[i]?.look ?? 'amca'
      // oyuncuya döner; hafifçe nefes alır
      const br = 2 + 4 * (0.5 + 0.5 * Math.sin(this.t * 2.2 + i * 1.7))
      const pose: Pose = { ...POSES.idle, legs: [[POSES.idle.legs[0][0], POSES.idle.legs[0][1] + br - 2], [POSES.idle.legs[1][0], POSES.idle.legs[1][1] + br - 2]], blink: (this.t + i * 1.3) % 3.8 < 0.12 }
      // oyuncu yanından geçince bir an önden görünerek döner (anında aynalanmaz)
      const flip = w.player.x < n.x
      let turn = this.npcTurn.get(i)
      if (!turn) this.npcTurn.set(i, (turn = { flip, at: -9 }))
      else if (turn.flip !== flip) {
        turn.flip = flip
        turn.at = this.still ? -9 : this.t
      }
      const u = (this.t - turn.at) / NPC_TURN
      const front = u >= 0 && u < 1 ? 0.82 + 0.18 * Math.sin(Math.PI * u) : 0
      this.heroes.push({ look, pose, x: n.x + T / 2, y: n.y + T, flip, alpha: 1, ghost: false, moving: false, sx: 1, sy: 1, size: NPC_SIZE, cache: i, front })
      // "konuşacak" işareti; konuşma açıkken baloncuk kendisi görünür, işaret çekilir
      const near = w.nearNpc === i
      if (near && this.dialog?.kind === 'npc') return
      const by = n.y + T - NPC_SIZE - 10 - (near ? 0 : Math.round(Math.sin(this.t * 3 + i)))
      rect(b, n.x + 3, by, 10, 7, near ? '#ffd36a' : '#f4ead8')
      rect(b, n.x + 6, by + 7, 2, 2, near ? '#ffd36a' : '#f4ead8')
      for (let d = 0; d < 3; d++) rect(b, n.x + 5 + d * 2, by + 3, 1, 1, '#2a2236')
    })
  }

  /** Horon ve koçari halkası: kol kola oyuncular, eller yukarıda kenetli; oyuncu ellerin üstüne basar */
  private drawHoron(b: Ctx, pl: { x: number; y: number; w: number; max: number; dance?: 'horon' | 'kocari' }) {
    const kocari = pl.dance === 'kocari'
    const lift = pl.max - pl.y
    const n = Math.max(2, Math.round(pl.w / 11))
    const step = pl.w / n
    const shimmy = kocari ? 0 : Math.round(Math.sin(this.t * 40) * 0.6)
    const skin = '#e0a880'
    for (let i = 0; i < n; i++) {
      const dx = Math.round(pl.x + i * step + step / 2 - 4 + (i % 2 ? shimmy : -shimmy))
      const top = pl.y + 5
      // kollar: omuzdan kenetli ellere
      rect(b, dx, top + 1, 1, 6, kocari ? '#f4ead8' : '#1d1a22')
      rect(b, dx + 8, top + 1, 1, 6, kocari ? '#f4ead8' : '#1d1a22')
      rect(b, dx, pl.y + 2, 1, 2, skin)
      rect(b, dx + 8, pl.y + 2, 1, 2, skin)
      // baş: horoncuda siyah kolay, koçaride renkli puşi
      rect(b, dx + 2, top + 1, 5, 5, skin)
      if (kocari) {
        rect(b, dx + 1, top, 7, 2, i % 2 ? '#d6403a' : '#3f8f5a')
        rect(b, dx + 2, top + 2, 5, 1, '#f2c14e')
      } else rect(b, dx + 2, top, 5, 2, '#1a1418')
      rect(b, dx + 3, top + 3, 1, 1, '#1d1a22')
      rect(b, dx + 5, top + 3, 1, 1, '#1d1a22')
      // gövde
      if (kocari) {
        rect(b, dx + 1, top + 6, 7, 11, '#f4ead8')
        rect(b, dx + 2, top + 6, 5, 9, '#a8302a')
        rect(b, dx + 4, top + 7, 1, 7, '#f2c14e')
        rect(b, dx + 1, top + 14, 7, 2, '#3a2a24')
      } else {
        rect(b, dx + 1, top + 6, 7, 11, '#1d1a22')
        rect(b, dx + 3, top + 8, 3, 1, '#c8d0dc')
        rect(b, dx + 3, top + 10, 3, 1, '#c8d0dc')
        rect(b, dx + 1, top + 14, 7, 1, '#c8a050')
      }
      // bacaklar: horonda kesik kesik titrer, koçaride yere ağır vurur
      const up = lift > 6
      const l1 = kocari ? (up ? 3 : 0) : up ? 2 : 0
      const l2 = kocari ? 0 : up ? 0 : 2
      rect(b, dx + 2, top + 17, 2, 8 - l1, '#2a2a36')
      rect(b, dx + 5, top + 17, 2, 8 - l2, '#2a2a36')
      rect(b, dx + 1, top + 25 - l1, 3, 1, '#0d0b10')
      rect(b, dx + 5, top + 25 - l2, 3, 1, '#0d0b10')
    }
    // kenetli eller: ince halka, düğüm yerlerinde ten rengi
    rect(b, pl.x, pl.y, pl.w, 2, kocari ? '#f4ead8' : '#2a2430')
    for (let i = 0; i <= n; i++) rect(b, Math.round(pl.x + i * step - 1), pl.y, 3, 2, skin)
    // yere vuruşta toz
    if (lift < 1 && kocari && this.chance(0.3)) this.particles.push({ x: pl.x + Math.random() * pl.w, y: pl.max + 30, vx: (Math.random() - 0.5) * 30, vy: -20, life: 0.3, max: 0.3, color: 'rgba(200,190,170,0.7)', size: 1, grav: 60 })
    rect(b, pl.x + 2 + lift / 4, pl.max + 30, pl.w - 4 - lift / 2, 1, 'rgba(0,0,0,0.35)')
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
      case 'cusco': {
        // San Pedro Pazarı'nın dokuma tezgâhı: önü çizgili aguayo örtülü masa, üstünde katlı alpaka battaniyeleri, ipte sallanan
        // kulaklıklı chullolar (ponponlu örgü başlık); tepede kırmızı-sarı-yeşil çizgili And tentesi
        rect(b, x - 4, bot - 9, 26, 9, '#c8323a')
        const AG = ['#f2c232', '#2e8a5a', '#e8467a', '#2e5aa8', '#f8f4ec']
        for (let i = 0; i < 5; i++) rect(b, x - 4, bot - 8 + i * 2, 26, 1, AG[i])
        for (let i = 0; i < 6; i++) rect(b, x - 2 + i * 4, bot - 7, 1, 1, '#1e1a24')
        rect(b, x - 5, bot - 10, 28, 1, '#8a5a36')
        // katlı battaniyeler
        const ST = ['#a8643a', '#e8e2d6', '#c8323a', '#5a7ab0']
        for (let i = 0; i < 4; i++) {
          rect(b, x - 2, bot - 12 - i * 2, 10, 2, ST[i])
          rect(b, x - 2, bot - 12 - i * 2, 10, 1, 'rgba(255,255,255,0.25)')
        }
        // ipte üç chullo, rüzgârda hafif sallanır
        rect(b, x - 5, bot - 26, 30, 1, '#5a3c26')
        const CH = [['#c8323a', '#f2c232'], ['#2e5aa8', '#f8f4ec'], ['#2e8a5a', '#e8467a']]
        for (let i = 0; i < 3; i++) {
          const cx = x + 1 + i * 8 + Math.round(Math.sin(this.t * 1.3 + i * 1.7) * 0.6)
          const [m, s] = CH[i]
          rect(b, cx, bot - 25, 5, 4, m)
          rect(b, cx, bot - 23, 5, 1, s)
          rect(b, cx - 1, bot - 21, 2, 3, m)
          rect(b, cx + 4, bot - 21, 2, 3, m)
          disc(b, cx - 1, bot - 17, 1, s)
          disc(b, cx + 6, bot - 17, 1, s)
          rect(b, cx + 2, bot - 26, 1, 1, s)
        }
        rect(b, x + 13, bot - 15, 6, 5, '#8a5a36')
        rect(b, x + 13, bot - 15, 6, 1, '#b4825a')
        rect(b, x + 14, bot - 14, 4, 3, '#e8e2d6')
        rect(b, x - 6, bot - 31, 1, 21, '#5a3c26')
        rect(b, x + 25, bot - 31, 1, 21, '#5a3c26')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, ['#c8323a', '#f2c232', '#2e8a5a'][i % 3])
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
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
      case 'meksiko': {
        // alebrije tezgâhı: boyalı ahşap masa, üstünde nokta nokta boyalı kanatlı jaguar, boynuzlu balık ve kedi; tepede papel
        // picado (renkli delikli kâğıt bayraklar) sallanır
        rect(b, x - 4, bot - 9, 26, 9, '#2a8a6a')
        rect(b, x - 4, bot - 9, 3, 9, '#4aaa8a')
        for (let i = 0; i < 6; i++) rect(b, x - 2 + i * 4, bot - 6, 2, 2, ['#f2c24a', '#e8467a', '#46a8d8'][i % 3])
        rect(b, x - 5, bot - 10, 28, 1, '#f2c24a')
        // kanatlı jaguar
        rect(b, x - 1, bot - 15, 7, 4, '#f4a43a')
        rect(b, x + 5, bot - 17, 3, 3, '#f4a43a')
        rect(b, x + 1, bot - 19, 3, 4, '#a85ad0')
        for (const d of [0, 2, 4]) rect(b, x + d, bot - 14, 1, 1, '#2a2224')
        // boynuzlu balık
        rect(b, x + 9, bot - 14, 6, 3, '#46a8d8')
        rect(b, x + 15, bot - 15, 2, 5, '#e8467a')
        rect(b, x + 10, bot - 16, 1, 2, '#f2d43a')
        rect(b, x + 13, bot - 16, 1, 2, '#f2d43a')
        // kedi
        rect(b, x + 18, bot - 16, 3, 6, '#e8467a')
        rect(b, x + 18, bot - 17, 1, 1, '#e8467a')
        rect(b, x + 20, bot - 17, 1, 1, '#e8467a')
        rect(b, x + 19, bot - 13, 1, 1, '#f2d43a')
        rect(b, x - 6, bot - 31, 1, 21, '#7a4a2e')
        rect(b, x + 25, bot - 31, 1, 21, '#7a4a2e')
        rect(b, x - 6, bot - 31, 32, 1, '#4a3a3a')
        const sw = Math.round(Math.sin(this.t * 1.6))
        for (let i = 0; i < 7; i++) {
          const col = ['#e8467a', '#f4a43a', '#46a8d8', '#8ac43a', '#a85ad0', '#f2d43a', '#e8467a'][i]
          rect(b, x - 5 + i * 4.4, bot - 30 + (i % 2 ? sw : 0), 4, 4, col)
          rect(b, x - 4 + i * 4.4, bot - 29 + (i % 2 ? sw : 0), 2, 1, 'rgba(255,255,255,0.45)')
        }
        break
      }
      case 'havana': {
        // marakas tezgâhı: pastel turkuaz tahta masa, sepette kırmızı-sarı marakaslar, mango ve ananas; pembe-beyaz çizgili tente
        rect(b, x - 4, bot - 9, 26, 9, '#4ab0c4')
        rect(b, x - 4, bot - 9, 3, 9, '#7ac8d8')
        for (let i = 0; i < 5; i++) rect(b, x - 2 + i * 5, bot - 8, 1, 8, '#3a8a9a')
        rect(b, x - 5, bot - 10, 28, 1, '#f2e8d2')
        // sepet ve marakaslar
        rect(b, x - 2, bot - 14, 10, 4, '#b4844a')
        for (let i = 0; i < 4; i++) rect(b, x - 2 + i * 3, bot - 13, 1, 3, '#8a5a2a')
        for (const [dx, col] of [[0, '#d83a3a'], [3, '#f2c232'], [6, '#d83a3a']] as const) {
          rect(b, x + dx + 1, bot - 18, 1, 4, '#8a5a34')
          disc(b, x + dx + 1, bot - 19, 2, col)
          rect(b, x + dx, bot - 20, 1, 1, '#fff6dc')
        }
        // mango ve ananas
        disc(b, x + 12, bot - 12, 2, '#f4a43a')
        disc(b, x + 15, bot - 12, 2, '#e8762a')
        rect(b, x + 18, bot - 15, 3, 5, '#d8a43a')
        for (let i = 0; i < 2; i++) rect(b, x + 18 + i, bot - 13 + i, 1, 1, '#8a6a1a')
        rect(b, x + 18, bot - 18, 1, 3, '#4a8a3a')
        rect(b, x + 20, bot - 18, 1, 3, '#4a8a3a')
        rect(b, x - 6, bot - 31, 1, 21, '#6a4a34')
        rect(b, x + 25, bot - 31, 1, 21, '#6a4a34')
        for (let i = 0; i < 8; i++) rect(b, x - 7 + i * 4, bot - 32, 4, 3, i % 2 ? '#fbf4ea' : '#f29ab4')
        rect(b, x - 7, bot - 29, 32, 1, 'rgba(40,30,20,0.3)')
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
      case 'cusco': {
        // Hatunrumiyoc'un on iki köşeli taşı: harçsız İnka duvarında komşularına kusursuz oturan iri andezit; ayakta bir saksı
        // kırmızı sardunya
        rect(b, x - 1, bot - 26, 22, 26, '#4e4a4c')
        for (const [dx, dy, w, h] of [[0, -26, 7, 6], [8, -26, 12, 5], [0, -19, 4, 9], [17, -20, 4, 10], [0, -9, 9, 9], [10, -9, 11, 9]] as const) {
          rect(b, x + dx, bot + dy, w, h, '#7a746e')
          rect(b, x + dx, bot + dy, w, 1, '#9a948c')
        }
        // on iki köşe: kademeli kenarlarla çokgen
        for (const [dx, dy, w] of [[7, -20, 7], [5, -19, 11], [5, -18, 12], [4, -17, 13], [4, -16, 13], [5, -15, 12], [4, -14, 13], [4, -13, 13], [5, -12, 11], [6, -11, 9], [8, -10, 6]] as const)
          rect(b, x + dx, bot + dy, w, 1, '#8a847a')
        rect(b, x + 7, bot - 20, 7, 1, '#b4ac9e')
        rect(b, x + 5, bot - 19, 2, 1, '#b4ac9e')
        rect(b, x + 4, bot - 17, 1, 3, '#b4ac9e')
        rect(b, x + 14, bot - 15, 2, 4, '#5e5852')
        rect(b, x + 8, bot - 11, 6, 1, '#5e5852')
        rect(b, x + 8, bot - 17, 2, 1, '#a49c90')
        // sardunya saksısı
        rect(b, x + 21, bot - 5, 5, 5, '#b8643a')
        rect(b, x + 21, bot - 5, 5, 1, '#d8885a')
        rect(b, x + 22, bot - 8, 1, 3, '#3e7a3a')
        rect(b, x + 24, bot - 9, 1, 4, '#3e7a3a')
        disc(b, x + 22, bot - 9, 1.4, '#e8323a')
        disc(b, x + 24.5, bot - 10, 1.4, '#e8323a')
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
      case 'meksiko': {
        // Ölüler Günü sunağı: mor örtülü basamak, şeker kafatası, turuncu cempasúchil, titreyen mum
        rect(b, x, bot - 8, 20, 8, '#7a3a8a')
        rect(b, x, bot - 8, 20, 1, '#e8467a')
        rect(b, x + 3, bot - 14, 14, 6, '#8a4a9a')
        rect(b, x + 3, bot - 14, 14, 1, '#f4a43a')
        disc(b, x + 10, bot - 17, 3, '#f8f4ec')
        rect(b, x + 8, bot - 18, 1, 1, '#3a3040')
        rect(b, x + 11, bot - 18, 1, 1, '#3a3040')
        rect(b, x + 9, bot - 15, 3, 1, '#e8467a')
        for (const dx of [1, 4, 15, 18]) {
          disc(b, x + dx, bot - 10, 1.6, '#f49a1a')
          rect(b, x + dx, bot - 10, 1, 1, '#fcd27a')
        }
        for (const dx of [5, 15]) {
          rect(b, x + dx, bot - 20, 1, 6, '#f8f4ec')
          const f = Math.sin(this.t * 9 + dx) > 0 ? 1 : 0
          rect(b, x + dx, bot - 22 - f, 1, 2, '#ffd27a')
        }
        break
      }
      case 'havana': {
        // eski Amerikan arabası: pembe yuvarlak gövde, krom tampon, beyaz yanaklı tekerler
        rect(b, x - 1, bot - 12, 22, 6, '#f29ab4')
        rect(b, x + 4, bot - 16, 12, 4, '#f29ab4')
        rect(b, x + 5, bot - 15, 4, 3, '#bcd4e0')
        rect(b, x + 11, bot - 15, 4, 3, '#bcd4e0')
        rect(b, x - 1, bot - 12, 22, 1, '#f8c4d4')
        rect(b, x - 2, bot - 7, 24, 1, '#e4e4ea')
        rect(b, x + 19, bot - 10, 2, 1, '#fff2c8')
        for (const dx of [4, 16]) {
          disc(b, x + dx, bot - 3, 3, '#222226')
          disc(b, x + dx, bot - 3, 1.4, '#f4f4f0')
        }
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

  private drawDynamicTiles(b: Ctx, w: World, cx: number, cy: number) {
    const x0 = Math.max(0, Math.floor(cx / T))
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T))
    // haritanın üstü: tepeye dayanan blok sütunu (ilk üç satırı aynı karo) göğe dek sürer; sim de onu (katıyken) göğe kadar katı sayar
    const y0 = Math.min(0, Math.floor(cy / T))
    const y1 = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T))
    const pillar = (tx: number) => {
      const t = w.raw(tx, 0)
      return SKY_PILLAR.has(t) && w.raw(tx, 1) === t && w.raw(tx, 2) === t ? t : EMPTY
    }
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        const t = ty < 0 ? pillar(tx) : w.tile(tx, ty)
        if (t === EMPTY) continue
        const x = tx * T
        const y = ty * T
        if (t === DOOR) {
          if (w.doorPassable) {
            b.globalAlpha = 0.15
            rect(b, x + 2, y, 12, T, '#c88a3a')
            b.globalAlpha = 1
          } else {
            rect(b, x + 1, y, 14, T, '#7a4a24')
            rect(b, x + 2, y, 2, T, '#9a6a3a')
            rect(b, x + 7, y, 2, T, '#9a6a3a')
            rect(b, x + 12, y, 2, T, '#9a6a3a')
            rect(b, x + 1, y + 6, 14, 2, '#3a3440')
            if (w.tile(tx, ty - 1) !== DOOR) {
              rect(b, x + 5, y + 9, 6, 5, '#f2c14e')
              rect(b, x + 7, y + 10, 2, 3, '#120f1a')
            }
          }
        }
        if (t === BOSS_GATE && w.isSolid(tx, ty)) {
          // meydan kapısı: demir parmaklık, boss yenilince kalkar
          rect(b, x, y, T, T, 'rgba(18,12,26,0.45)')
          for (let i = 1; i < T; i += 5) {
            rect(b, x + i, y, 3, T, '#4a4654')
            rect(b, x + i, y, 1, T, '#8a8694')
          }
          rect(b, x, y + 6, T, 2, '#2e2a38')
          rect(b, x, y + 6, T, 1, '#6a6674')
        }
        if (t === RHYTHM_A || t === RHYTHM_B) {
          // ritim bloğu: kiremit (önce) ve turkuaz (sonra) takımlar; kaybolmadan önce yanıp söner, belirmeden önce
          // kesik çerçevesi dolmaya başlar (dörtte bir vuruş). Hepsi saatten: her Hz'de aynı
          const on = w.rhythmOn(t)
          const left = RHYTHM.half - (w.clock % RHYTHM.half)
          const col = t === RHYTHM_A ? '#ff9a7a' : '#5ad6c6'
          const deep = t === RHYTHM_A ? '#b8503a' : '#2a8a7e'
          if (on) {
            const blink = left < RHYTHM.warn && Math.floor(left * 12) % 2 === 0
            b.globalAlpha = blink ? 0.45 : 1
            rect(b, x, y, T, T, deep)
            rect(b, x + 1, y + 1, T - 2, T - 2, col)
            rect(b, x + 1, y + 1, T - 2, 1, 'rgba(255,255,255,0.5)')
            rect(b, x + 5, y + 5, 6, 6, deep)
            // vuruş göstergesi: ortadaki kare kalan süreyle küçülür
            const k = Math.max(0, Math.round((left / RHYTHM.half) * 4))
            rect(b, x + 8 - k, y + 8 - k, k * 2, k * 2, 'rgba(255,255,255,0.55)')
            b.globalAlpha = 1
          } else {
            const soon = left < RHYTHM.warn
            for (let i = 0; i < T; i += 4) {
              rect(b, x + i, y, 2, 1, col)
              rect(b, x + i, y + T - 1, 2, 1, col)
              rect(b, x, y + i, 1, 2, col)
              rect(b, x + T - 1, y + i, 1, 2, col)
            }
            if (soon) rect(b, x + 2, y + 2, T - 4, T - 4, t === RHYTHM_A ? 'rgba(255,154,122,0.35)' : 'rgba(90,214,198,0.35)')
          }
        }
        if (t === BLOCK_A || t === BLOCK_B) {
          const solid = t === BLOCK_A ? !w.switchOn : w.switchOn
          const skin = SWITCH_SKIN[this.city]
          // gölge oyunu: perde rengi ve siyah suret · gece-gündüz: güneş taşı ve ay taşı
          const col = skin === 'shadow' ? (t === BLOCK_A ? '#f0dca8' : '#3a2a44') : skin === 'daynight' ? (t === BLOCK_A ? '#f2c14e' : '#8ab4e8') : cbc(t === BLOCK_A ? '#e8794a' : '#4aa8e0')
          const inner = skin === 'shadow' ? (t === BLOCK_A ? '#c8ac6c' : '#1e1426') : skin === 'daynight' ? (t === BLOCK_A ? '#c8922a' : '#4a6ea8') : cbc(t === BLOCK_A ? '#c8582a' : '#2a7ab0')
          if (solid) {
            rect(b, x, y, T, T, col)
            rect(b, x + 1, y + 1, T - 2, T - 2, inner)
            rect(b, x + 3, y + 3, T - 6, T - 6, col)
            if (skin === 'daynight') disc(b, x + 8, y + 8, 3, t === BLOCK_A ? '#fff4c8' : '#e8f0ff')
            if (skin === 'daynight' && t === BLOCK_B) disc(b, x + 10, y + 7, 3, col)
            if (skin === 'shadow') rect(b, x + 5, y + 5, 6, 6, inner)
            rect(b, x + 1, y + 1, T - 2, 1, 'rgba(255,255,255,0.35)')
          } else {
            for (let i = 0; i < T; i += 4) {
              rect(b, x + i, y, 2, 1, col)
              rect(b, x + i, y + T - 1, 2, 1, col)
              rect(b, x, y + i, 1, 2, col)
              rect(b, x + T - 1, y + i, 1, 2, col)
            }
          }
          // renk körü: renge ek ikinci işaret, A bloğu daire, B bloğu üçgen (açıkken dolu, kapalıyken soluk)
          if (cb.mode !== 'yok' && !skin) this.drawBlockMark(b, x, y, t === BLOCK_A, solid)
        }
      }
  }

  /** renk körü: blok türünü renksiz gösteren simge (A: daire, B: üçgen) */
  private drawBlockMark(b: Ctx, x: number, y: number, isA: boolean, solid: boolean) {
    const col = solid ? '#14121f' : 'rgba(255,255,255,0.55)'
    if (isA) disc(b, x + 8, y + 8, 2, col)
    else for (let r = 0; r < 4; r++) rect(b, x + 8 - r, y + 6 + r, 1 + r * 2, 1, col)
  }

  /** iç mekânın sütunları (dünya başına bir kez): tavanın altı (ilk boş satır); tavansız sütun -1 */
  private room: { w: World | null; top: Int16Array; buf: Int16Array; runs: [number, number][] } = { w: null, top: new Int16Array(0), buf: new Int16Array(0), runs: [] }

  /** çini lambrinin deseni (16x16, bir kez çizilir): turkuaz zemin, beyaz baklavalar şaşırtmalı; dünya koordinatına oturur */
  private tilePat: CanvasPattern | null = null
  private tilePattern(b: Ctx): CanvasPattern | string {
    if (this.tilePat) return this.tilePat
    if (typeof document === 'undefined') return '#2f8f9a'
    const cv = document.createElement('canvas')
    cv.width = T
    cv.height = T
    const c = cv.getContext('2d')
    if (!c) return '#2f8f9a'
    c.fillStyle = '#2f8f9a'
    c.fillRect(0, 0, T, T)
    c.fillStyle = '#e8f6f4'
    for (const [ox, oy] of [[0, 0], [8, 8]]) {
      c.fillRect(ox + 3, oy + 2, 2, 1)
      c.fillRect(ox + 2, oy + 3, 4, 1)
      c.fillRect(ox + 3, oy + 4, 2, 1)
    }
    this.tilePat = b.createPattern(cv, 'repeat')
    return this.tilePat ?? '#2f8f9a'
  }

  private roomOf(w: World) {
    if (this.room.w === w) return this.room
    const top = new Int16Array(w.cols).fill(-1)
    for (let tx = 0; tx < w.cols; tx++) {
      if (!w.isSolid(tx, 0)) continue
      let r = 1
      while (r < w.rows && w.isSolid(tx, r)) r++
      if (r < w.rows - 4) top[tx] = r
    }
    // açık büfe: tavanlı sütunların altında kızgın tepsi (diken) varsa orası büfe salonudur; duvara uzun tezgâh çizilir
    const buf = new Int16Array(w.cols).fill(-1)
    const runs: [number, number][] = []
    let start = -1
    for (let tx = 0; tx <= w.cols; tx++) {
      let hot = false
      if (tx < w.cols && top[tx] >= 0) for (let ty = top[tx]; ty < w.rows && !hot; ty++) hot = w.raw(tx, ty) === SPIKE_UP
      if (hot && start < 0) start = tx
      if (!hot && start >= 0) {
        if (tx - start >= 6) {
          runs.push([start, tx - 1])
          for (let k = start; k < tx; k++) buf[k] = k - start
        }
        start = -1
      }
    }
    this.room = { w, top, buf, runs }
    return this.room
  }

  /**
   * Açık büfe (termal otelin kahvaltı salonu): duvar boyu mermer tezgâh, üstünde sırayla büyük ve tanınır kahvaltılıklar
   * (benmari kapları, sucuklu yumurta, menemen, simit kulesi, semaver ve çay, kaymak ve bal, peynir, zeytin, domates,
   * kakaolu süt kutuları, bebe bisküvisi, lokum, portakal suyu), tepede piksel yazılı "AÇIK BÜFE" tabelası. Arka tampona,
   * yalnız görünen sütunlar; buhar saatten.
   */
  private drawBuffet(b: Ctx, w: World, a: number, z: number, from: number, to: number) {
    const top = this.room.top
    const cy = (w.rows - 7) * T // tezgâhın üstü: çini lambrinin hizası
    const t = w.clock
    const ITEMS = 14
    for (let tx = from; tx <= to; tx++) {
      const x = tx * T
      const k = tx - a
      // tezgâh: mermer üst, ahşap ön, pirinç şerit
      rect(b, x, cy - 3, T, 3, '#f4f0ea')
      rect(b, x, cy - 3, T, 1, '#ffffff')
      rect(b, x + ((k * 5) % 11), cy - 2, 4, 1, '#d8d0c8')
      // ön yüz soluk: arka plandır, üstüne basılmaz (çini lambri arasından görünür)
      rect(b, x, cy, T, 12, 'rgba(176,136,96,0.55)')
      rect(b, x, cy, T, 1, 'rgba(120,84,52,0.6)')
      if (k % 2 === 0) rect(b, x + 3, cy + 3, 10, 6, 'rgba(150,110,74,0.45)')
      if (tx === a || tx === z) continue
      const ix = x
      const iy = cy - 3 // eşyaların oturduğu çizgi
      switch ((k - 1) % ITEMS) {
        case 0: // benmari: gümüş kap, kapağı açık, içinde sucuklu yumurta
        case 7: {
          rect(b, ix + 1, iy - 6, 14, 6, '#aab2bc')
          rect(b, ix + 1, iy - 6, 14, 1, '#e4e8ee')
          rect(b, ix + 2, iy - 7, 12, 1, '#fff4e0')
          for (const dx of [3, 7, 11]) rect(b, ix + dx, iy - 8, 2, 2, '#fff8ee')
          for (const dx of [4, 8, 12]) rect(b, ix + dx, iy - 8, 1, 1, '#f2a81e')
          for (const dx of [5, 10]) rect(b, ix + dx, iy - 8, 1, 1, '#b8402e')
          // kapak arkada açık durur
          rect(b, ix + 2, iy - 14, 12, 2, '#c8ced6')
          rect(b, ix + 7, iy - 15, 2, 1, '#8a929c')
          break
        }
        case 1: // menemen tavası, sapı yana
          rect(b, ix + 1, iy - 4, 12, 4, '#2a2630')
          rect(b, ix + 2, iy - 5, 10, 1, '#e8582e')
          rect(b, ix + 3, iy - 5, 2, 1, '#f2c14e')
          rect(b, ix + 8, iy - 5, 2, 1, '#f2c14e')
          rect(b, ix + 6, iy - 6, 1, 1, '#5aa83e')
          rect(b, ix + 13, iy - 3, 3, 1, '#2a2630')
          break
        case 2: // simit kulesi
          for (let r = 0; r < 4; r++) {
            const ox = r % 2 ? 4 : 2
            rect(b, ix + ox, iy - 3 - r * 3, 10, 3, '#b8743a')
            rect(b, ix + ox + 3, iy - 2 - r * 3, 4, 1, '#7a4a22')
            rect(b, ix + ox + 1, iy - 3 - r * 3, 2, 1, '#f4e6c0')
          }
          break
        case 3: { // semaver: buhar tüter
          rect(b, ix + 4, iy - 14, 8, 14, '#c8a050')
          rect(b, ix + 4, iy - 14, 2, 14, '#f0d080')
          rect(b, ix + 6, iy - 17, 4, 3, '#a87a30')
          rect(b, ix + 12, iy - 8, 3, 1, '#a87a30')
          rect(b, ix + 3, iy - 2, 10, 2, '#8a6420')
          const ph = (t * 0.8) % 1
          b.globalAlpha = 0.6 * (1 - ph)
          rect(b, ix + 7, Math.round(iy - 19 - ph * 8), 2, 2, '#ffffff')
          b.globalAlpha = 1
          break
        }
        case 4: // ince belli çay bardakları, tabakta
          for (const dx of [1, 6, 11]) {
            rect(b, dx + ix, iy - 1, 4, 1, '#e4e8ee')
            rect(b, dx + ix, iy - 6, 4, 5, '#c84a1e')
            rect(b, dx + ix + 1, iy - 4, 2, 1, '#e8742e')
            rect(b, dx + ix, iy - 6, 4, 1, '#f4e6c0')
          }
          break
        case 5: // kaymak tabağı ve bal peteği (şehrin hatırası)
          rect(b, ix + 1, iy - 2, 14, 2, '#e4e8ee')
          rect(b, ix + 2, iy - 6, 7, 4, '#fff8e8')
          rect(b, ix + 3, iy - 7, 5, 1, '#fffdf6')
          rect(b, ix + 10, iy - 6, 5, 4, '#e8a43a')
          rect(b, ix + 11, iy - 5, 1, 1, '#f8d070')
          rect(b, ix + 13, iy - 4, 1, 1, '#f8d070')
          break
        case 6: // tekerlek peynir, bir dilimi kesik
          rect(b, ix + 2, iy - 7, 12, 7, '#f4dc8a')
          rect(b, ix + 2, iy - 7, 12, 1, '#fff0b0')
          rect(b, ix + 10, iy - 7, 4, 3, '#eadcc0')
          rect(b, ix + 5, iy - 4, 1, 1, '#d8b860')
          rect(b, ix + 8, iy - 2, 1, 1, '#d8b860')
          break
        case 8: // kakaolu süt kutuları (markasız): kahverengi kutu, sarı şerit, pipet
          for (const dx of [1, 6, 11]) {
            rect(b, ix + dx, iy - 9, 4, 9, '#7a4a2a')
            rect(b, ix + dx, iy - 9, 4, 1, '#a87a52')
            rect(b, ix + dx, iy - 6, 4, 2, '#f2c14e')
            rect(b, ix + dx + 2, iy - 12, 1, 3, '#f2f2f2')
          }
          break
        case 9: // bebe bisküvisi paketi ve tabakta bisküviler (markasız)
          rect(b, ix + 1, iy - 8, 8, 8, '#f2d24e')
          rect(b, ix + 2, iy - 6, 6, 2, '#e8794a')
          rect(b, ix + 3, iy - 8, 4, 1, '#ffffff')
          rect(b, ix + 9, iy - 1, 7, 1, '#e4e8ee')
          for (const [dx, dy] of [[10, 3], [13, 3], [11, 5]]) rect(b, ix + dx, iy - dy, 3, 2, '#e4b46a')
          break
        case 10: // zeytin kâsesi ve domates salatalık
          rect(b, ix + 1, iy - 4, 7, 4, '#ffffff')
          rect(b, ix + 2, iy - 5, 5, 1, '#2a2430')
          rect(b, ix + 3, iy - 6, 2, 1, '#4a5a2a')
          rect(b, ix + 9, iy - 4, 3, 3, '#d8342a')
          rect(b, ix + 9, iy - 5, 1, 1, '#4a8a2a')
          rect(b, ix + 12, iy - 3, 4, 2, '#6aae4a')
          rect(b, ix + 12, iy - 3, 4, 1, '#c8e8a8')
          break
        case 11: // portakal suyu sürahisi ve bardak
          rect(b, ix + 2, iy - 11, 7, 11, '#d8eef4')
          rect(b, ix + 3, iy - 9, 5, 8, '#f29a2e')
          rect(b, ix + 9, iy - 8, 2, 4, '#d8eef4')
          rect(b, ix + 12, iy - 5, 3, 5, '#d8eef4')
          rect(b, ix + 12, iy - 4, 3, 4, '#f29a2e')
          break
        case 12: // lokum tepsisi
          rect(b, ix + 1, iy - 2, 14, 2, '#c8a060')
          for (const [dx, c] of [[2, '#f2a8c0'], [6, '#ffffff'], [10, '#f2a8c0']] as const) {
            rect(b, ix + dx, iy - 5, 3, 3, c)
            rect(b, ix + dx + 2, iy - 8, 3, 3, c === '#ffffff' ? '#f2a8c0' : '#ffffff')
          }
          break
        default: // tabak kulesi ve çatal bıçak
          for (let r = 0; r < 5; r++) rect(b, ix + 2, iy - 1 - r * 2, 9, 1, r % 2 ? '#dfe4ea' : '#ffffff')
          rect(b, ix + 13, iy - 9, 1, 9, '#aab2bc')
          rect(b, ix + 15, iy - 8, 1, 8, '#aab2bc')
      }
    }
    // tabela: tezgâhın ortasında, tavandan iki zincirle; içinde piksel "AÇIK BÜFE"
    const mid = Math.floor((a + z) / 2)
    if (mid >= from - 3 && mid <= to + 3 && top[mid] >= 0) {
      const text = 'AÇIK BÜFE'
      const tw = text.length * 4 - 1
      const bw = tw + 8
      const bx = mid * T + T / 2 - Math.round(bw / 2)
      // tezgâhın biraz üstünde asılı (telefonda üst gösterge altında kalmasın)
      const by = Math.max(top[mid] * T + 22, cy - 46)
      rect(b, bx + 3, top[mid] * T + 4, 1, by - top[mid] * T - 4, '#5a4a3a')
      rect(b, bx + bw - 4, top[mid] * T + 4, 1, by - top[mid] * T - 4, '#5a4a3a')
      rect(b, bx - 1, by - 1, bw + 2, 13, '#5a3a20')
      rect(b, bx, by, bw, 11, '#2f5a4a')
      rect(b, bx, by, bw, 1, '#4a7a66')
      let px = bx + 4
      for (const ch of text) {
        const g = PIX_FONT[ch]
        if (g) for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) if (g[r][c] === '#') rect(b, px + c, by + 2 + r, 1, 1, '#f8e8b8')
        px += 4
      }
    }
  }

  /**
   * Termal otelin içi (LevelDef.indoor): tavanlı sütunlarda gök yerine duvar. Krem sıva, altta turkuaz çini lambri (beyaz
   * baklava), ahşap pervaz; aralıklı kemerli pencere (dışarıda buhar) ve tavandan sarkan lamba. Büfe masalarında (altı su
   * olmayan tek yönlü tahta) yemek tepsileri, havuz yüzünde buhar. Otelin içinde sokak feneri ve ağaç süsü çizilmez. Arka tampona, saate bağlı (her Hz'de aynı), yalnız görünen sütunlar.
   */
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

  private drawInterior(b: Ctx, w: World, cx: number) {
    const { top, buf, runs } = this.roomOf(w)
    const x0 = Math.max(0, Math.floor(cx / T) - 1)
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T) + 1)
    const t = w.clock
    for (let tx = x0; tx <= x1; tx++) {
      if (top[tx] < 0) continue
      const x = tx * T
      const y0 = top[tx] * T
      // duvar haritanın dibine dek: taş, seki ve su önde çizilir (araya giren seki altında gök kalmaz)
      const y1 = w.rows * T
      rect(b, x, y0, T, y1 - y0, '#eadcc0')
      // sıva dokusu: birkaç ince yatay iz
      for (let k = 0; k < 4; k++) rect(b, x + ((tx * 5 + k * 7) % 9), y0 + 9 + k * 23 + (tx % 3) * 4, 4, 1, 'rgba(160,130,90,0.12)')
      // tavan pervazı
      rect(b, x, y0, T, 3, '#8a6a48')
      rect(b, x, y0 + 3, T, 1, '#c8a060')
      // çini lambri: bütün odada aynı hizada (yürünen satırın iki karo üstü), zemine dek
      const wy = Math.max(y0 + 4, (w.rows - 7) * T)
      b.fillStyle = this.tilePattern(b)
      b.fillRect(x, wy, T, y1 - wy)
      rect(b, x, wy, T, 2, '#c8a060')
      // tavan lambası
      if (tx % 7 === 1) {
        rect(b, x + 7, y0 + 4, 1, 7, '#5a4a3a')
        rect(b, x + 4, y0 + 11, 7, 3, '#e8b04a')
        rect(b, x + 5, y0 + 14, 5, 1, 'rgba(255,232,170,0.9)')
        rect(b, x + 2, y0 + 15, 11, 4, 'rgba(255,232,170,0.18)')
      }
      // büfe masası: tek yönlü tahtanın üstünde tepsi ve yemek
      for (let ty = top[tx]; ty < w.rows; ty++) {
        // havuzun üstündeki ızgara masa değildir (altı su)
        if (w.raw(tx, ty) !== ONEWAY || w.isSolid(tx, ty - 1) || w.tile(tx, ty + 1) === SWIM) continue
        const by = ty * T
        rect(b, x + 1, by - 2, T - 2, 2, '#c8ccd4')
        rect(b, x + 1, by - 1, T - 2, 1, '#9aa0aa')
        // kahvaltı büfesi: masa masa başka yemek (sütuna göre sabit)
        switch (tx % 9) {
          case 0: // sucuklu yumurta tavası
            rect(b, x + 3, by - 4, 10, 2, '#3a3440')
            rect(b, x + 4, by - 5, 8, 1, '#fff4e0')
            rect(b, x + 6, by - 5, 2, 1, '#f2b134')
            for (const dx of [4, 9]) rect(b, x + dx, by - 5, 2, 1, '#b8402e')
            rect(b, x + 13, by - 4, 2, 1, '#3a3440')
            break
          case 1: // rulo kaymak ve bal
            rect(b, x + 4, by - 5, 8, 3, '#fff8e8')
            rect(b, x + 9, by - 5, 2, 1, '#e8a43a')
            rect(b, x + 11, by - 3, 1, 1, '#e8a43a')
            break
          case 2: // simit
            rect(b, x + 4, by - 5, 7, 3, '#b87a3a')
            rect(b, x + 6, by - 4, 3, 1, '#c8ccd4')
            rect(b, x + 5, by - 5, 1, 1, '#f4e6c0')
            break
          case 3: // ince belli çay bardakları
            for (const dx of [4, 9]) {
              rect(b, x + dx, by - 6, 3, 4, '#c8502a')
              rect(b, x + dx, by - 6, 3, 1, '#f4e6c0')
            }
            break
          case 4: // menemen tavası
            rect(b, x + 3, by - 4, 10, 2, '#3a3440')
            rect(b, x + 4, by - 5, 8, 1, '#e8582e')
            rect(b, x + 5, by - 5, 2, 1, '#f2c14e')
            rect(b, x + 9, by - 5, 1, 1, '#6aae4a')
            break
          case 5: // peynir ve zeytin tabağı
            rect(b, x + 3, by - 4, 5, 2, '#fffaf0')
            for (const dx of [9, 11, 13]) rect(b, x + dx, by - 4, 1, 1, '#2a2430')
            rect(b, x + 10, by - 5, 1, 1, '#4a5a2a')
            break
          case 6: // kakaolu süt kutusu (markasız), yanında bardak
            rect(b, x + 4, by - 9, 5, 7, '#7a4a2a')
            rect(b, x + 4, by - 9, 5, 1, '#f4e6c0')
            rect(b, x + 5, by - 6, 3, 2, '#f2c14e')
            rect(b, x + 10, by - 5, 3, 3, '#a87a52')
            rect(b, x + 10, by - 5, 3, 1, '#fff4e8')
            break
          case 7: // bebe bisküvisi paketi (markasız) ve tabakta bisküviler
            rect(b, x + 3, by - 6, 6, 4, '#f2d24e')
            rect(b, x + 4, by - 5, 4, 1, '#e8794a')
            for (const dx of [10, 12]) rect(b, x + dx, by - 3, 2, 1, '#e4b46a')
            rect(b, x + 11, by - 4, 2, 1, '#e4b46a')
            break
          default: // domates, salatalık ve lokum
            rect(b, x + 3, by - 4, 3, 2, '#d8342a')
            rect(b, x + 7, by - 4, 3, 2, '#6aae4a')
            rect(b, x + 7, by - 4, 3, 1, '#c8e8a8')
            rect(b, x + 11, by - 4, 3, 2, '#f2a8c0')
        }
      }
    }
    for (const [a, z] of runs) if (z >= x0 - 2 && a <= x1 + 2) this.drawBuffet(b, w, a, z, Math.max(a, x0 - 1), Math.min(z, x1 + 1))
    // kemerli pencereler: duvarlardan sonra (iki karo genişliğinde, komşu sütunun duvarı üstüne binmesin); oda yeterince yüksekse
    for (let tx = x0; tx <= x1; tx++) {
      if (tx % 9 !== 3 || top[tx] < 0 || top[tx + 1] < 0 || buf[tx] >= 0 || buf[tx + 1] >= 0) continue
      const y0 = top[tx] * T
      const wt = y0 + T + 2
      const wh = Math.min((w.rows - 7) * T - wt - T, 3 * T)
      if (wh < T * 2) continue
      const wx = tx * T + 6
      const ww = 2 * T - 12
      rect(b, wx - 2, wt - 2, ww + 4, wh + 4, '#8a6a48')
      rect(b, wx, wt, ww, wh, '#bfe2ee')
      // kemer: üst köşeler pervaz renginde yuvarlatılır
      rect(b, wx, wt, 3, 2, '#8a6a48')
      rect(b, wx + ww - 3, wt, 3, 2, '#8a6a48')
      rect(b, wx, wt + 2, 1, 2, '#8a6a48')
      rect(b, wx + ww - 1, wt + 2, 1, 2, '#8a6a48')
      rect(b, wx + 3, wt + 3, ww - 6, 2, '#d8eef4')
      // dışarıda geçen buhar bulutu
      const sx = (t * 5 + tx * 13) % (ww + 8)
      rect(b, Math.round(wx - 4 + sx), wt + wh - 10, 7, 3, 'rgba(255,255,255,0.75)')
      rect(b, wx + Math.floor(ww / 2), wt, 1, wh, '#8a6a48')
      rect(b, wx, wt + Math.floor(wh / 2), ww, 1, '#8a6a48')
    }
    // sıcak havuz: yüzeyden tüten buhar (tavanlı sütunlarda)
    for (let tx = x0; tx <= x1; tx++) {
      if (top[tx] < 0) continue
      for (let ty = top[tx]; ty < w.rows; ty++) {
        if (w.tile(tx, ty) !== SWIM || w.tile(tx, ty - 1) === SWIM) continue
        // havuz kenarı duvarında askıda çizgili havlu (dört sütunda bir; renkleri sırayla)
        if (tx % 4 === 0) {
          const hy = (w.rows - 7) * T - 10
          const col = ['#f08aa8', '#7ac8d8', '#f2c14e'][Math.floor(tx / 4) % 3]
          rect(b, tx * T + 6, hy, 4, 1, '#8a6a48')
          rect(b, tx * T + 5, hy + 1, 6, 8, '#fffaf4')
          rect(b, tx * T + 5, hy + 3, 6, 2, col)
          rect(b, tx * T + 5, hy + 7, 6, 1, col)
        }
        for (let k = 0; k < 2; k++) {
          const ph = (t * 0.7 + tx * 0.37 + k * 0.5) % 1
          const yy = ty * T - 2 - ph * 14
          const xx = tx * T + 3 + k * 7 + Math.round(Math.sin(t * 2 + tx + k) * 2)
          b.globalAlpha = 0.5 * (1 - ph)
          rect(b, xx, Math.round(yy), 3, 2, '#ffffff')
          b.globalAlpha = 1
        }
        break
      }
    }
  }

  /**
   * Yükselen hava (V): sütunun içi sıcak, yarı saydam bir hava; içinde yukarı akan çizgiler, tüyler ve kuru yapraklar.
   * Sütunun tepesinde dalgalı bir kenar: oyuncu nereye dek taşınacağını görür. Hepsi saatten (her Hz'de aynı).
   */
  private drawLift(b: Ctx, w: World, cx: number, cy: number) {
    const x0 = Math.floor(cx / T) - 1
    const x1 = Math.ceil((cx + this.viewW) / T) + 1
    const y0 = Math.max(0, Math.floor(cy / T) - 1)
    const y1 = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T) + 1)
    const t = this.still ? 0 : w.clock
    for (let tx = x0; tx <= x1; tx++)
      for (let ty = y0; ty <= y1; ty++) {
        if (!w.isLift(tx, ty)) continue
        const x = tx * T
        const y = ty * T
        const top = !w.isLift(tx, ty - 1)
        // ılık turuncu sütun, kenarlarında ışık (1 Aralık 2026, kullanıcı: yukarı taşıyan hava ile aşağı iten şelale
        // belirgin değildi): sütun her zeminde okunur, şelalenin serin turkuazıyla karışmaz
        rect(b, x, y, T, T, top ? 'rgba(255,186,96,0.2)' : 'rgba(255,186,96,0.3)')
        const leftEdge = !w.isLift(tx - 1, ty)
        if (leftEdge) rect(b, x, y, 1, T, 'rgba(255,214,140,0.7)')
        if (!w.isLift(tx + 1, ty)) rect(b, x + T - 1, y, 1, T, 'rgba(255,214,140,0.7)')
        // Yukarı kayan ok başları: her sütunda kendi evresinde, alt uçta belirip tepede söner (durağan hâli de ok olarak okunur)
        this.flowChevron(b, w, tx, ty, true, t)
        // yukarı kıvrılan hava şeritleri: iki ince sinüs, başı parlak kuyruğu soluk (dünya y'sine bağlı: karo sınırında kopmaz)
        for (let k = 0; k < 2; k++) {
          const period = 5 * T
          const len = 34
          const head = (t * (50 + k * 14) + (tx * 41 + k * 77)) % period
          for (let yy = y; yy < y + T; yy += 2) {
            const d = ((head - (-yy) % period) % period + period) % period
            if (d >= len) continue
            const sx = x + 8 + (k ? 3 : -3) + Math.round(Math.sin(yy * 0.13 - t * 4 + k * 2.4 + tx) * 4)
            b.globalAlpha = (1 - d / len) * 0.8
            rect(b, sx, yy, 2, 2, d < 5 ? '#ffffff' : '#fff1c2')
          }
          b.globalAlpha = 1
        }
        // arada bir yukarı süzülen tüy ya da yaprak
        const f = (t * 0.9 + ((tx * 13 + ty * 7) % 11) * 0.37) % 4
        if (f < 1) {
          const fy = y + T - f * T
          const fx = x + 8 + Math.sin(t * 3 + tx) * 3
          rect(b, Math.round(fx), Math.round(fy), 2, 1, (tx + ty) % 3 === 0 ? '#e8b04a' : '#ffffff')
          rect(b, Math.round(fx) + 1, Math.round(fy) - 1, 1, 1, 'rgba(255,255,255,0.7)')
        }
        if (top) {
          // tepe kenarı: dalgalı, hafif parlayan çizgi
          for (let i = 0; i < T; i += 2) rect(b, x + i, y + Math.round(1.5 + Math.sin(t * 4 + (x + i) * 0.4) * 1.5), 2, 1, 'rgba(255,244,214,0.6)')
          // tepede sütunun söndüğü yeri gösteren, yukarı dağılan sıcak buğu topakları
          for (let k = 0; k < 2; k++) {
            const m = (t * 0.6 + k * 0.5 + tx * 0.17) % 1
            b.globalAlpha = 0.55 * (1 - m)
            rect(b, Math.round(x + 3 + k * 6 + Math.sin(t * 2 + k + tx) * 2), Math.round(y - 2 - m * 9), 4, 2, '#fff3d6')
            b.globalAlpha = 1
          }
        }
        if (!w.isLift(tx, ty + 1)) {
          // sütunun doğduğu yer: ılık parlayan ızgara ve üstünde yükselen toz, hava buradan fışkırır
          rect(b, x, y + T - 8, T, 5, 'rgba(255,214,140,0.22)')
          rect(b, x, y + T - 3, T, 3, 'rgba(98,52,36,0.55)')
          for (let i = 1; i < T; i += 4) rect(b, x + i, y + T - 3, 2, 3, 'rgba(255,226,168,0.8)')
        }
      }
  }

  /**
   * Akım yönünü gösteren ok başı: yukarı (sıcak hava) ya da aşağı (şelale) akar; her sütunda ayrı evrede ve üç karoda bir.
   * Saate bağlıdır (her Hz'de aynı); sütunun ucunda söner/belirir. Durgun modda tek karede sabit durur.
   */
  private flowChevron(b: Ctx, w: World, tx: number, ty: number, up: boolean, t: number) {
    const P = 4 * T
    const speed = up ? 38 : 64
    const pos = (t * speed + tx * 29) % P
    const y = ty * T
    const n = up ? Math.ceil((y + pos) / P) : Math.ceil((y - pos) / P)
    const Y = up ? n * P - pos : n * P + pos
    if (Y < y || Y >= y + T) return
    const has = up ? (a: number, c: number) => w.isLift(a, c) : (a: number, c: number) => w.isFalls(a, c)
    let a = 0.95
    const f = (Y - y) / T
    if (!has(tx, ty - 1)) a *= up ? f : 1 - f
    if (!has(tx, ty + 1)) a *= up ? 1 - f : f
    if (a <= 0.05) return
    const mid = tx * T + T / 2
    const dark = up ? '#945036' : '#286784'
    const bright = up ? '#fff1c2' : '#f2ffff'
    b.globalAlpha = a
    // iki üst üste ok başı (ᐱᐱ / ᐯᐯ): tek çentikten çok daha belirgin, yönü akışla birlikte okutur
    for (let c = 0; c < 2; c++) {
      const base = Math.round(Y) + (up ? c * 6 : -c * 6)
      b.globalAlpha = a * (c ? 0.7 : 1)
      for (let j = 0; j < 7; j++) {
        const dy = base + (up ? j : -j)
        rect(b, mid - 2 - j, dy + 1, 3, 3, dark)
        rect(b, mid + j - 1, dy + 1, 3, 3, dark)
        rect(b, mid - 2 - j, dy, 3, 3, bright)
        rect(b, mid + j - 1, dy, 3, 3, bright)
      }
    }
    b.globalAlpha = 1
  }

  /**
   * Şelale (`;`): yarı saydam açık turkuaz su perdesi; içinde aşağı akan beyaz ve turkuaz şeritler (sütuna göre kaymış, ayrı
   * hızlarda), sol kenarda ılık parıltı, sağ kenarda serin gölge (ışık sol üstten). Tepede kayadan dökülen parlak dudak, dipte
   * kabaran köpük ve yukarı süzülen sis. Hepsi ara değerlenmiş saatten (`tideT`: her Hz'de aynı, titremez); karo sabit
   * olduğundan capture/blend gerekmez. Kare başına nesne ayrılmaz, döngü görünür alanla sınırlı.
   */
  private drawFalls(b: Ctx, w: World, cx: number, cy: number) {
    const x0 = Math.floor(cx / T) - 1
    const x1 = Math.ceil((cx + this.viewW) / T) + 1
    const y0 = Math.max(0, Math.floor(cy / T) - 1)
    const y1 = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T) + 1)
    const t = this.still ? 0 : this.tideT
    for (let tx = x0; tx <= x1; tx++)
      for (let ty = y0; ty <= y1; ty++) {
        if (!w.isFalls(tx, ty)) continue
        const x = tx * T
        const y = ty * T
        const top = !w.isFalls(tx, ty - 1)
        const bottom = !w.isFalls(tx, ty + 1)
        const leftEdge = !w.isFalls(tx - 1, ty)
        const rightEdge = !w.isFalls(tx + 1, ty)
        // dibinde su varsa perde su yüzeyine dek iner (yüzey karonun 6 px altında çizilir), köpük oraya biner
        const below = bottom ? w.tile(tx, ty + 1) : EMPTY
        const h = bottom && (below === SWIM || below === WATER) ? T + 6 : T
        // su perdesi: iki kademe (ortası daha dolu), kenarlarda ışık ve gölge
        rect(b, x, y, T, h, 'rgba(150,218,226,0.46)')
        rect(b, x + 3, y, T - 6, h, 'rgba(206,242,244,0.22)')
        if (leftEdge) rect(b, x, y, 1, h, 'rgba(255,250,232,0.65)')
        if (rightEdge) rect(b, x + T - 1, y, 1, h, 'rgba(70,140,168,0.5)')
        // aşağı akan şeritler: her biri kendi hızında, sütuna göre kaymış (karo sınırında kesintisiz: konum dünya y'sinden)
        for (let k = 0; k < 6; k++) {
          const lane = (tx * 7 + k * 5) % 15
          const speed = 120 + ((tx * 11 + k * 29) % 5) * 22
          const len = 5 + ((k + tx) % 3) * 2
          const period = 3 * T
          const head = (t * speed + (tx * 41 + k * 67)) % period
          // şeridin başı sütun boyunca period aralıklarla tekrar eder: bu karoya düşen parçayı çiz
          const off = (((head - y) % period) + period) % period
          for (let i = -1; i <= 0; i++) {
            const sy = y + off + i * period
            const a = Math.max(y, sy - len)
            const z = Math.min(y + T, sy)
            if (z > a) rect(b, x + 1 + Math.min(lane, 13), a, k % 3 === 0 ? 2 : 1, z - a, k % 2 ? 'rgba(255,255,255,0.62)' : 'rgba(214,248,250,0.5)')
          }
        }
        if (top) {
          // kayadan dökülen dudak: kalın, parlak ve hafif dalgalı
          rect(b, x, y, T, 2, 'rgba(240,253,255,0.7)')
          for (let i = 0; i < T; i += 2) rect(b, x + i, y + 2 + Math.round(1 + Math.sin(t * 5 + (x + i) * 0.5)), 2, 1, 'rgba(255,255,255,0.55)')
        }
        this.flowChevron(b, w, tx, ty, false, t)
        // ivmelenerek düşen damlalar: yukarıda yavaş, aşağıda hızlı (ağırlık hissi); arkasında kısa iz
        for (let k = 0; k < 2; k++) {
          const P = 3 * T
          const tau = (t * 0.7 + k * 0.5 + ((tx * 13 + k * 7) % 10) * 0.1) % 1
          const Y = Math.floor(y / P) * P + tau * tau * P
          if (Y < y || Y >= y + T) continue
          const dx = x + 3 + ((tx * 5 + k * 7) % 10)
          rect(b, dx, Math.round(Y) - 4, 1, 3, 'rgba(255,255,255,0.35)')
          rect(b, dx - 1, Math.round(Y) - 1, 3, 2, 'rgba(244,255,255,0.95)')
          rect(b, dx, Math.round(Y) + 1, 1, 1, 'rgba(150,218,226,0.9)')
        }
        // Boşluğa akan perdenin sonunda sahte bir iniş yüzeyi oluşturma.
        if (bottom && (below === SWIM || below === ONEWAY || w.isSolid(tx, ty + 1))) {
          const by = y + h
          for (let i = -4; i < T + 4; i += 3) {
            const puff = 1.5 + Math.sin(t * 6 + (x + i) * 0.7) * 1.2 + Math.sin(t * 2.3 + i) * 0.6
            const ph = Math.max(1, Math.round(puff + (i < 0 || i >= T ? -1 : 1)))
            rect(b, x + i, by - ph - 1, 3, ph + 1, 'rgba(250,255,255,0.8)')
          }
          rect(b, x - 2, by - 1, T + 4, 1, 'rgba(232,251,255,0.65)')
          for (let k = 0; k < 3; k++) {
            const m = (t * 0.7 + k * 0.33 + (tx % 5) * 0.21) % 1
            const mx = x + 2 + ((k * 6 + tx * 3) % 12) + Math.round(Math.sin(t * 1.3 + k) * 2)
            b.globalAlpha = 0.4 * (1 - m)
            rect(b, mx, Math.round(by - 3 - m * 14), 3, 2, '#ffffff')
          }
          b.globalAlpha = 1
        }
      }
  }

  /**
   * Donan su (Z): buzken açık mavi buz (kenarı beyaz, içinde kabarcık), erimeden önce çatlaklar büyür ve yanıp söner;
   * suyken suyu drawWater çizer, donmadan önce yüzeyde kırağı çizgisi belirir. Hepsi saatten (her Hz'de aynı).
   */
  private drawFrost(b: Ctx, w: World, cx: number, cy: number) {
    const x0 = Math.floor(cx / T) - 1
    const x1 = Math.ceil((cx + this.viewW) / T) + 1
    const y0 = Math.max(0, Math.floor(cy / T) - 1)
    const y1 = Math.min(w.rows - 1, Math.ceil((cy + this.viewH) / T) + 1)
    const left = FROST_CYCLE.half - (w.clock % FROST_CYCLE.half)
    const soon = left < FROST_CYCLE.warn
    const crack = soon ? 1 - left / FROST_CYCLE.warn : 0
    for (let tx = x0; tx <= x1; tx++)
      for (let ty = y0; ty <= y1; ty++) {
        if (!w.isFrost(tx, ty)) continue
        const x = tx * T
        const y = ty * T
        const ice = w.tile(tx, ty) === ICE
        const top = !w.isFrost(tx, ty - 1) && !w.isSolid(tx, ty - 1)
        if (ice) {
          const blink = soon && Math.floor(left * 12) % 2 === 0
          b.globalAlpha = blink ? 0.6 : 1
          rect(b, x, y, T, T, '#9fd4ec')
          rect(b, x, y, T, top ? 3 : 1, '#e8f8ff')
          rect(b, x + 3 + ((tx * 5) % 7), y + 6 + ((ty * 3) % 5), 2, 2, 'rgba(255,255,255,0.7)')
          rect(b, x + 10 - ((tx * 3) % 5), y + 10, 1, 1, 'rgba(255,255,255,0.8)')
          if (!w.isFrost(tx, ty + 1)) rect(b, x, y + T - 1, T, 1, '#6aa6c8')
          if (crack > 0) {
            // çatlak: erimeye yaklaştıkça uzar
            const n = Math.ceil(crack * 8)
            for (let i = 0; i < n; i++) rect(b, x + 3 + i, y + 4 + ((i * 7 + tx) % 3) + (i > 4 ? i - 4 : 0), 1, 1, '#3a6e94')
          }
          b.globalAlpha = 1
        } else if (soon && top) {
          // donacak yüzey: kırağı kenardan ortaya yürür
          const k = Math.ceil(crack * (T / 2))
          rect(b, x, y, k, 2, 'rgba(240,252,255,0.85)')
          rect(b, x + T - k, y, k, 2, 'rgba(240,252,255,0.85)')
        }
      }
  }

  /** Ön tamponda yalnız zehirli su (Afyon ve benzeri) kalır; derin ve öldüren su ekran çözünürlüğünde boyanır (`drawWaterHD`). */
  private drawWater(b: Ctx, w: World, cx: number) {
    if (!w.poison.size) return
    const x0 = Math.floor(cx / T)
    const x1 = Math.ceil((cx + this.viewW) / T)
    for (let tx = x0; tx <= x1; tx++) {
      for (let ty = 0; ty < w.rows; ty++) {
        if (!w.poison.has(ty * w.cols + tx) || w.isTide(tx, ty)) continue
        const kind = w.tile(tx, ty)
        if (kind !== WATER && kind !== SWIM) continue
        const above = w.tile(tx, ty - 1)
        this.drawPoison(b, tx * T, ty * T, tx, (above !== WATER && above !== SWIM) || w.isTide(tx, ty - 1))
      }
    }
  }

  /** vakit göğü (arka tampon, düşük çözünürlük): gün batımında ufukta alçak güneş, gecede ay ve göz kırpan yıldızlar */
  private drawVakitSky(b: Ctx) {
    const W = this.viewW
    const H = this.viewH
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
    const W = this.canvas.width
    const H = this.canvas.height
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
      c.setTransform(sc, 0, 0, sc, (x - cx) * sc, (top - cy) * sc)
      c.save()
      c.scale(width, depth)
      c.fillStyle = this.pitHaze
      c.fillRect(0, 0, 1, 1)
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
    const P = () => ({ body: new Path2D(), d: [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()], sky: new Path2D(), crest: new Path2D(), foam: new Path2D(), glint: new Path2D(), deep: new Path2D(), any: false, surf: false })
    const swim = P()
    const kill = P()
    const isWater = (tx: number, ty: number) => {
      const k = w.tile(tx, ty)
      return (k === WATER || k === SWIM) && !w.isTide(tx, ty) && !w.poison.has(ty * w.cols + tx)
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
        const surface = start === 0 || !isWater(tx, start - 1)
        const g = kind === SWIM ? swim : kill
        g.any = true
        const top = start * T + (surface ? 6 : 0)
        const bot = ty * T
        if (Y(bot) < 0 || Y(top) > this.canvas.height) continue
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
        const s0 = surface ? start * T : start * T - 16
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
            const off = (t * 5) % 8
            const openL = isWater(tx - 1, start)
            const openR = isWater(tx + 1, start)
            for (let m = Math.ceil((tx * T - off) / 4) * 4 + off; m < tx * T + T; m += 4) {
              const tall = Math.round((m - off) / 4) % 2 === 0
              const h = tall ? 3.4 : 1.9
              const l = openL ? m - 2.2 : Math.max(tx * T, m - 2.2)
              const r = openR ? m + 2.2 : Math.min(tx * T + T, m + 2.2)
              if (r - l < 2.5) continue
              const base = top + 1
              g.foam.moveTo(X(l), Y(base))
              g.foam.quadraticCurveTo(X(m - 0.6), Y(base - h * 0.55), X(m + 0.7), Y(base - h))
              g.foam.quadraticCurveTo(X(m + 0.3), Y(base - h * 0.4), X(r), Y(base))
              g.foam.closePath()
            }
            g.crest.rect(xl, Y(top + 1), xr - xl, 0.9 * sc)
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
    if (!swim.any && !kill.any) return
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
        c.fillStyle = 'rgba(244,248,255,0.95)'
        c.fill(g.foam)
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
    // renk körü: öldüren su dikey çizgili (yüzülen suyla renkten bağımsız ayrılır)
    if (kill.any && cb.mode !== 'yok') {
      c.save()
      c.clip(kill.body)
      c.fillStyle = 'rgba(255,236,190,0.3)'
      const left = Math.floor(cx / 4) * 4 + 1
      for (let x = left; x < cx + this.viewW + 4; x += 4) c.fillRect(X(x), 0, sc, this.canvas.height)
      c.restore()
    }
    c.restore()
  }

  /**
   * Zehirli su karosu: koyu, bulanık yeşil gövde; parlayan köpüklü yüzey; dipten yükselip yüzeyde patlayan kabarcıklar;
   * üstte soluk buhar. Çimenle karışmasın diye gövde koyu ve mor gölgeli, yüzey kıvrak. Her şey saate bağlı.
   */
  private drawPoison(b: Ctx, x: number, y: number, tx: number, surface: boolean) {
    const top = surface ? 5 : 0
    rect(b, x, y + top, T, T - top, POISON_COLORS[1])
    rect(b, x, y + top + 5, T, T - top - 5, 'rgba(40,20,50,0.45)')
    rect(b, x, y + T - 3, T, 3, 'rgba(30,12,40,0.4)')
    if (!surface) return
    for (let i = 0; i < 16; i++) {
      const h = Math.round(Math.sin(this.t * 2.4 + (x + i) * 0.45) * 1.2)
      rect(b, x + i, y + 5 + h, 1, 2, POISON_COLORS[0])
      if (h < 0) rect(b, x + i, y + 5 + h, 1, 1, POISON_COLORS[2])
    }
    // kabarcıklar: dipten yükselir, yüzeye varınca patlar (karoya göre ayrı faz)
    for (let k = 0; k < 3; k++) {
      const ph = (this.t * (0.6 + k * 0.22) + tx * 0.37 + k * 0.33) % 1
      const bx = x + 2 + ((tx * 5 + k * 5) % 11)
      if (ph < 0.82) {
        const by = Math.round(y + 14 - (ph / 0.82) * 8)
        const r = k === 0 ? 3 : 2
        rect(b, bx, by, r, r, POISON_COLORS[0])
        rect(b, bx, by, 1, 1, POISON_COLORS[2])
      } else {
        // yüzeyde patlama: sıçrayan damlalar
        const up = Math.round((ph - 0.82) * 30)
        rect(b, bx - 1, y + 4 - up, 1, 1, POISON_COLORS[2])
        rect(b, bx + 2, y + 4 - up, 1, 1, POISON_COLORS[2])
        rect(b, bx, y + 5, 2, 1, POISON_COLORS[2])
      }
    }
    // zehir buharı: yükselip solar
    for (let k = 0; k < 2; k++) {
      const vap = (this.t * 0.45 + tx * 0.29 + k * 0.5) % 1
      const vx = x + ((tx * 3 + k * 7) % 12) + Math.round(Math.sin(this.t + tx + k) * 1.5)
      rect(b, vx, Math.round(y + 3 - vap * 14), 3, 2, `rgba(170,230,90,${(0.4 * (1 - vap)).toFixed(2)})`)
    }
  }

  /**
   * Yüzen ada (Bingöl): kök ve turba gövdeli, üstü çimenli, kamışlı sazlık ada. Battıkça sallanır ve koyulaşır; gömülmeye az
   * kala kabarcık çıkar; suyun altındayken yalnız soluk gölgesi ve kabarcıklar görünür. Hepsi saatten ve adanın hâlinden.
   */
  private drawIsland(b: Ctx, pl: { x: number; y: number; w: number; min: number; max: number; under?: number }, t: number) {
    const sink = (pl.y - pl.min) / Math.max(1, pl.max - pl.min)
    const x = Math.round(pl.x)
    const y = Math.round(pl.y)
    if (pl.under) {
      b.globalAlpha = 0.35
      rect(b, x + 1, y + 2, pl.w - 2, 5, '#1e4a3a')
      b.globalAlpha = 1
      for (let i = 0; i < 3; i++) {
        const ph = (t * 1.6 + i * 0.33 + pl.x * 0.01) % 1
        rect(b, x + 4 + ((i * 11) % Math.max(4, pl.w - 6)), Math.round(y - ph * 8), 2, 2, 'rgba(230,250,255,0.75)')
      }
      return
    }
    // sallantı: batarken iki yana yatar (saatle)
    const wob = sink > 0.05 ? Math.round(Math.sin(t * 18) * sink * 1.5) : 0
    // gövde suya gömülü: turba suyun içine dek iner (su yüzü adanın 4 px altında), altta su rengine karışan kök
    rect(b, x - 1, y + 2, pl.w + 2, 9, 'rgba(14,20,24,0.35)')
    rect(b, x, y + 1, pl.w, 7, sink > 0.6 ? '#4a3a26' : '#5e4a2e')
    rect(b, x, y + 5, pl.w, 3, '#3a2c1c')
    rect(b, x + 1, y + 8, pl.w - 2, 3, 'rgba(58,44,28,0.55)')
    for (let i = 3; i < pl.w; i += 6) rect(b, x + i, y + 10, 1, 3, 'rgba(58,44,28,0.5)')
    // su yüzünde adanın çevresinde ince köpük halkası
    rect(b, x - 2, y + 4, 2, 1, 'rgba(230,250,255,0.7)')
    rect(b, x + pl.w, y + 4, 2, 1, 'rgba(230,250,255,0.7)')
    // çimen örtüsü
    rect(b, x, y, pl.w, 2, sink > 0.6 ? '#4f8a3e' : '#6aae4a')
    rect(b, x, y, pl.w, 1, '#9ad06a')
    // kamış ve saz başları
    for (let i = 2; i < pl.w - 1; i += 5) {
      const h = 4 + ((i * 7 + x) % 4)
      const lean = wob + (((i + x) % 3) - 1)
      rect(b, x + i + Math.round(lean / 2), y - h, 1, h, '#5e9a3e')
      if ((i + x) % 2 === 0) rect(b, x + i + lean, y - h - 2, 1, 3, '#7a5432')
    }
    // gömülmeye az kala kabarcık
    if (sink > 0.7) for (let i = 0; i < 2; i++) rect(b, x + 3 + i * (pl.w - 8), y + 6 - Math.round(((t * 3 + i) % 1) * 4), 2, 1, 'rgba(230,250,255,0.8)')
  }

  /**
   * Ön tampon (dünya pikseli) ve ekran çözünürlüğündeki binilen platformlar, eski katman sırasıyla. Platform tahtası ekran
   * pikseline oturduğu için ana tuvale basılır (`drawPlanksHD`); onun altında kalması gerekenler (yeraltı, dinamik karolar,
   * asansör, su, şelale, buz, gelgit, ray ve duraklar) ön tamponun ilk geçişinde, üstünde kalması gerekenler (basınç plakaları,
   * hayalet, karakter izleri, parçacıklar, ölüm işaretleri, rüzgâr, örtüler) ikinci geçişte çizilir. Ekranda platform yoksa
   * tek geçiş (ek blit yok). Kaynak-üstü (source-over) birleşim birleşmeli olduğundan iki geçiş tek geçişle aynı pikselleri verir
   * (19 Aralık 2026, inceleme: tahta ana tuvale ön tampondan önce basılınca ray noktaları ve su tahtanın üstüne biniyordu).
   */
  private drawFront(w: World, dt: number, cx: number, cy: number, hdX: number, hdY: number, offX: number, offY: number) {
    const c = this.ctx
    const f = this.f
    const blit = () => {
      c.imageSmoothingEnabled = false
      c.drawImage(this.fbuf, 0, 0, this.viewW, this.viewH, -offX, -offY, this.viewW * this.scale, this.viewH * this.scale)
    }
    // ekran çözünürlüğündeki alt katmanlar ön tamponun altında kalır (ön tampon en sonda basılır)
    // Van gölünün canavarı ön tampondan (su) önce: su gövdesinin altını örter, hörgüçler sudan çıkar
    if (this.lakeRuns.length) this.drawLakeMonster(hdX, hdY)
    this.drawWaterHD(w, hdX, hdY)
    if (this.terrain?.pitRuns.length) this.drawPitsHD(hdX, hdY)
    this.drawFlagsHD(w, hdX, hdY)
    this.drawExitHD(w.exit, hdX, hdY)
    if (w.warp) this.drawExitHD(w.warp, hdX, hdY, true)

    // dünya, ön: su, hareketli nesneler, canlılar, parçacıklar
    f.clearRect(0, 0, this.viewW, this.viewH)
    f.save()
    f.translate(-cx, -cy)
    this.drawUnderground(f, w, cx, cy)
    this.drawDynamicTiles(f, w, cx, cy)
    if (w.hasLift) this.drawLift(f, w, cx, cy)
    this.drawWater(f, w, cx)
    if (w.hasFalls) this.drawFalls(f, w, cx, cy)
    if (w.hasFrost) this.drawFrost(f, w, cx, cy)
    if (w.hasTide) this.drawTide(f, w, cx)
    this.drawEntities(f, w, hdX, hdY)
    if (this.hdPlanks.length) {
      // ilk geçiş basılır, tahta üstüne, ikinci geçiş temiz ön tampona
      f.restore()
      blit()
      this.drawPlanksHD(w, hdX, hdY)
      f.clearRect(0, 0, this.viewW, this.viewH)
      f.save()
      f.translate(-cx, -cy)
    }
    this.drawPlates(f, w)
    this.drawGhostRun(w)
    this.updateDash(w.player, this.dashTrail, this.character.id, this.scarf?.color)
    if (w.partner) this.updateDash(w.partner, this.partnerTrail, this.partnerLook, this.partnerScarf?.color)
    this.drawPlayer(w, dt)
    this.drawPartner(w)
    this.drawParticles(f, dt)
    for (const m of this.deathMarks) {
      const x = Math.round(m.x)
      const y = Math.round(m.y)
      for (let k = -3; k <= 3; k++) {
        rect(f, x + k, y + k, 1, 1, cbc('#e5484d'))
        rect(f, x + k, y - k, 1, 1, cbc('#e5484d'))
      }
    }
    f.restore()

    // fırtına / rüzgâr çizgileri önde
    if (this.city === 'bayburt' || w.level.wind) this.drawWind(f, w)

    if (this.flash > 0) {
      // parıltı birden sönmez, kısa sürede solar (art arda dash'te göz kırpması gibi yanıp sönmesin)
      // 26 Kasım 2026: çok kısık (en çok %4): yanıp sönen tam ekran ışık göz yoruyordu
      f.fillStyle = `rgba(255,255,255,${Math.min(0.04, this.flash * 0.4).toFixed(3)})`
      this.flash -= dt
      f.fillRect(0, 0, this.viewW, this.viewH)
    }
    // far respawn / portal cut: the new spot fades in from dark (time based, never a hard pop)
    if (this.cutFade > 0) {
      f.fillStyle = `rgba(8,6,12,${Math.min(0.85, this.cutFade * 0.85).toFixed(3)})`
      f.fillRect(0, 0, this.viewW, this.viewH)
      this.cutFade = Math.max(0, this.cutFade - dt / CAM.cutFade)
    }

    if (w.hasRealm) this.drawRealmTint(f, w)
    // atmosferin ışık örtüsü (ışık, ılık ton, vinyet, fener halesi) düşük çözünürlükte kurulur; temel kademede ön
    // tampona biner (ek tam ekran karışım yok), zengin kademede karakterlerin de üstüne tam çözünürlükte basılır
    if (this.atmo) {
      const me = w.player
      this.atmo.light(this.viewW, this.viewH, this.t, Math.max(this.nightK, this.nightV), this.lamps, me.x + me.w / 2 - hdX, me.y - hdY)
      if (this.tier < 2) {
        this.atmo.overlay(f, this.viewW, this.viewH)
      }
    }
    blit()
  }

  /** ekran çözünürlüğünde çizilecek hareketli platformlar (drawEntities toplar, drawPlanksHD çizer) */
  private hdPlanks: World['platforms'] = []

  /**
   * Hareketli platformlar (ray üstünde gidip gelen tahta, teleferik kabini, servis arabası) ekran pikseline oturur (19 Aralık
   * 2026, ikinci tur). Eskiden ön tamponda tam dünya pikseline yuvarlanıyordu, üstündeki karakter ise ekran pikseline: binince
   * ayaklar tahtaya 1-2 cihaz pikseli gömülüp kalkıyordu (kamera izi: p95 1-2,3 px → ≤0,5 px). Biçim aynı: tahta kendi
   * pikselleriyle çizilir, yalnız başlangıcı zeminle aynı ızgaraya kayar. Ön tamponun iki geçişi arasında basılır (`drawFront`).
   */
  private drawPlanksHD(w: World, hdX: number, hdY: number) {
    if (!this.hdPlanks.length) return
    const c = this.ctx
    const sc = this.scale
    c.save()
    c.imageSmoothingEnabled = false
    for (const pl of this.hdPlanks) {
      if (pl.x + pl.w + 40 < hdX || pl.x - 40 > hdX + this.viewW || pl.y + 24 < hdY || pl.y - 40 > hdY + this.viewH) continue
      // rect() dünya pikseline yuvarlar: round(pl.x) ekranda round((pl.x - hdX) * sc)'ye düşsün
      c.setTransform(sc, 0, 0, sc, Math.round((pl.x - hdX) * sc) - Math.round(pl.x) * sc, Math.round((pl.y - hdY) * sc) - Math.round(pl.y) * sc)
      this.drawPlank(c, w, pl)
    }
    c.restore()
    this.hdPlanks.length = 0
  }

  /** Gidip gelen tahtanın gövdesi (dünya pikseli): ray ve duraklar drawEntities'te, ön tamponun ilk geçişinde */
  private drawPlank(b: Ctx, w: World, pl: World['platforms'][number]) {
    const s = CITY[this.city]
    rect(b, pl.x - 1, pl.y + 1, pl.w + 2, 6, 'rgba(18,12,26,0.55)')
    rect(b, pl.x, pl.y, pl.w, 6, s.plank)
    rect(b, pl.x, pl.y, pl.w, 1, lighten(s.plank))
    rect(b, pl.x, pl.y + 5, pl.w, 1, 'rgba(0,0,0,0.45)')
    rect(b, pl.x, pl.y + 6, pl.w, 2, 'rgba(0,0,0,0.18)')
    for (let i = 8; i < pl.w; i += 8) rect(b, pl.x + i, pl.y + 1, 1, 4, 'rgba(0,0,0,0.3)')
    for (let i = 3; i < pl.w; i += 8) rect(b, pl.x + i, pl.y + 2, 1, 1, 'rgba(255,240,210,0.55)')
    if (this.city === 'ordu') {
      // teleferik kabini: askı ve kırmızı gövde
      rect(b, pl.x + pl.w / 2 - 1, pl.y - 30, 2, 30, '#2a3a30')
      rect(b, pl.x - 30, pl.y - 31, pl.w + 60, 1, '#2a3a30')
      rect(b, pl.x + 4, pl.y + 6, pl.w - 8, 10, '#d6403a')
      rect(b, pl.x + 7, pl.y + 8, pl.w - 14, 4, '#cfe8f0')
    }
    if (w.level.indoor) {
      // servis arabası: paslanmaz ayaklar, tekerlek, alt rafta çaydanlık ve tabaklar
      rect(b, pl.x + 1, pl.y + 6, 2, 12, '#9aa2ac')
      rect(b, pl.x + pl.w - 3, pl.y + 6, 2, 12, '#9aa2ac')
      rect(b, pl.x + 1, pl.y + 14, pl.w - 2, 2, '#c8ced6')
      disc(b, pl.x + 3, pl.y + 19, 2, '#2a2630')
      disc(b, pl.x + pl.w - 3, pl.y + 19, 2, '#2a2630')
      rect(b, pl.x + 6, pl.y + 9, 6, 5, '#d8d0c8')
      rect(b, pl.x + 7, pl.y + 8, 4, 1, '#aab2bc')
      rect(b, pl.x + 12, pl.y + 10, 2, 1, '#aab2bc')
      for (let i = 18; i < pl.w - 6; i += 8) {
        rect(b, pl.x + i, pl.y + 12, 6, 2, '#ffffff')
        rect(b, pl.x + i + 1, pl.y + 11, 4, 1, '#f2c14e')
      }
    }
    if (this.city === 'istanbul' && pl.w >= 5 * T) {
      // Şehir Hatları vapuru (5 karo ve üstü): güverte tahtası yürünen yer; altında beyaz tekne, lacivert su hattı,
      // lomboz sırası, kıç ve baş kavisli; güvertede ince korkuluk ve kıçta bayrak (yürüme yolunu kapatmaz)
      const x = Math.round(pl.x)
      const y = Math.round(pl.y)
      const hw = pl.w
      // su hattı: platformun altındaki ilk su satırı (yoksa kısa tekne)
      const ptx = Math.floor((pl.x + hw / 2) / T)
      let wr = Math.floor((pl.y + 6) / T) + 1
      while (wr < w.rows && w.tile(ptx, wr) === EMPTY) wr++
      const wl = Math.min(y + 40, Math.max(y + 18, wr * T + 2))
      const mid = y + 6 + Math.round((wl - y - 6) * 0.6)
      rect(b, x - 3, y + 6, hw + 6, mid - y - 6, '#f2ece2')
      rect(b, x - 3, y + 6, hw + 6, 1, '#ffffff')
      rect(b, x - 3, mid - 3, hw + 6, 1, 'rgba(120,110,100,0.35)')
      rect(b, x - 1, mid, hw + 2, wl - mid, '#24324e')
      rect(b, x - 1, mid, hw + 2, 1, '#c8302a')
      rect(b, x - 5, y + 6, 2, 5, '#e8e0d2')
      rect(b, x + hw + 3, y + 6, 2, 5, '#e8e0d2')
      for (let i = 6; i < hw - 4; i += 8) {
        disc(b, x + i, y + 11, 1, '#3a5a7a')
        rect(b, x + i, y + 10, 1, 1, '#cfe8f4')
      }
      // korkuluk: ince dikmeler ve üst tırabzan
      for (let i = 1; i < hw; i += 6) rect(b, x + i, y - 5, 1, 5, 'rgba(244,236,222,0.75)')
      rect(b, x, y - 6, hw, 1, 'rgba(244,236,222,0.85)')
      // kıçta bayrak direği
      rect(b, x + 1, y - 16, 1, 11, '#d8d8d8')
      const fl = Math.round(Math.sin(this.t * 4) * 1)
      rect(b, x + 2, y - 16 + fl, 7, 5, '#e30a17')
      rect(b, x + 4, y - 15 + fl, 2, 2, '#ffffff')
      // su hattında köpük
      const fo = Math.floor(this.t * 6) % 3
      rect(b, x - 6 + fo, wl - 2, 4, 1, 'rgba(230,250,255,0.75)')
      rect(b, x + hw + 2 - fo, wl - 2, 4, 1, 'rgba(230,250,255,0.75)')
    } else if (this.city === 'istanbul') {
      // iskele dubaları
      rect(b, pl.x + 2, pl.y + 6, 6, 3, '#e8794a')
      rect(b, pl.x + pl.w - 8, pl.y + 6, 6, 3, '#e8794a')
    }
  }

  private drawEntities(b: Ctx, w: World, cx: number, cy: number) {
    // platformlar
    for (const pl of w.platforms) {
      if (pl.axis === 'b') {
        const center = pl.x + pl.w / 2
        const r = Math.max(pl.w / 2, 19)
        if (center + r >= cx && center - r <= cx + this.viewW && pl.y + 7 >= cy && pl.y - 49 <= cy + this.viewH) {
          const c = this.ctx
          c.save()
          c.scale(this.scale, this.scale)
          c.translate(center - cx, pl.y - cy)
          drawBalloon(c, pl.w, pl.dy < -0.05, this.still ? 0 : this.t)
          c.restore()
        }
        continue
      }
      if (pl.axis === 'h') {
        this.drawHoron(b, pl)
        continue
      }
      if (pl.axis === 'f') {
        this.drawIsland(b, pl, w.clock)
        continue
      }
      // binilen araç (tekne, tramvay), saat dişlisinin tepsileri ve bambu yayları ekran çözünürlüğünde çizilir: drawVehiclesHD, drawGearsHD, drawBamboosHD
      if (pl.axis === 'v' || pl.axis === 'g' || pl.axis === 'k') continue
      if (pl.axis === 'o') {
        // sema halkası: merkeze ince ip, turkuaz dönen tepsi
        const cx = Math.round(pl.cx!)
        const cy = Math.round(pl.cy!)
        disc(b, cx, cy, 2, '#f2c14e')
        const n = 8
        for (let k = 1; k < n; k++) rect(b, cx + ((pl.x + pl.w / 2 - cx) * k) / n, cy + ((pl.y + 3 - cy) * k) / n, 1, 1, 'rgba(244,234,216,0.55)')
        rect(b, pl.x, pl.y, pl.w, 5, '#2f9a94')
        rect(b, pl.x, pl.y, pl.w, 1, '#7ad8cc')
        rect(b, pl.x, pl.y + 4, pl.w, 1, '#1e6a66')
        for (let i = 2; i < pl.w; i += 5) rect(b, pl.x + i, pl.y + 2, 2, 1, '#f4ead8')
        continue
      }
      // Gidip geldiği yol: soluk noktalı ray ve iki uçta durak (13 Aralık 2026, kullanıcı: engeller belirgin olsun). Oyuncu
      // tahtanın nereye döneceğini binmeden görür. Teleferiğin kendi teli, servis arabasının mutfağı var.
      if ((pl.axis === 'x' || pl.axis === 'y') && this.city !== 'ordu' && !w.level.indoor) {
        const dot = 'rgba(255,238,200,0.34)'
        const post = 'rgba(46,28,34,0.5)'
        if (pl.axis === 'x') {
          const ry = Math.round(pl.y + 2)
          for (let x = pl.min + 1; x < pl.max + pl.w - 1; x += 4) rect(b, Math.round(x), ry, 2, 1, dot)
          rect(b, Math.round(pl.min), ry - 2, 1, 5, post)
          rect(b, Math.round(pl.max + pl.w) - 1, ry - 2, 1, 5, post)
        } else {
          const rx = Math.round(pl.x + pl.w / 2)
          for (let y = pl.min + 1; y < pl.max + 5; y += 4) rect(b, rx, Math.round(y), 1, 2, dot)
          rect(b, rx - 2, Math.round(pl.min), 5, 1, post)
          rect(b, rx - 2, Math.round(pl.max + 6), 5, 1, post)
        }
      }
      // binilen platform (İstanbul vapuru dahil) ekran pikseline oturur: drawPlanksHD, ön tamponun iki geçişi arasında
      this.hdPlanks.push(pl)
    }
  }

  /** basınç plakaları (ön tampon; binilen platformların üstünde, eski sırayla) */
  private drawPlates(b: Ctx, w: World) {
    for (const pl of w.plates) {
      rect(b, pl.x, pl.y + (pl.pressed ? 2 : 0), pl.w, pl.pressed ? 2 : 4, cbc(w.switchOn ? '#4aa8e0' : '#e8794a'))
      rect(b, pl.x - 1, pl.y + 3, pl.w + 2, 1, '#2a2438')
    }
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
          for (let i = 0; i < 9; i++)
            for (let r = 0; r < 6; r++) {
              const yA = (j: number, t: number) => Y(fy + sag(j) + t * (6 - sag(j) * 0.4))
              c.fillStyle = lowFlag((i + 0.5) / 9, (r + 0.5) / 6)
              c.beginPath()
              c.moveTo(X(x + 5 + i), yA(i, r / 6))
              c.lineTo(X(x + 6.05 + i), yA(i + 1, r / 6))
              c.lineTo(X(x + 6.05 + i), yA(i + 1, (r + 1) / 6))
              c.lineTo(X(x + 5 + i), yA(i, (r + 1) / 6))
              c.closePath()
              c.fill()
            }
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
      if (flagOf) {
        const ROWS = FH
        for (let i = 0; i < FW; i++)
          for (let r = 0; r < ROWS; r++) {
            const t0 = r / ROWS
            const t1 = (r + 1) / ROWS
            const yA = (j: number, t: number) => Y(y0 + off(j) + t * (FH + off(j) * 0.15))
            c.fillStyle = flagOf((i + 0.5) / FW, (r + 0.5) / ROWS)
            c.beginPath()
            c.moveTo(X(fx + i), yA(i, t0))
            c.lineTo(X(fx + i + 1.05), yA(i + 1, t0))
            c.lineTo(X(fx + i + 1.05), yA(i + 1, t1))
            c.lineTo(X(fx + i), yA(i, t1))
            c.closePath()
            c.fill()
          }
      }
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
        path()
        c.strokeStyle = INK
        c.lineWidth = sc * 3.4
        c.stroke()
        path()
        c.strokeStyle = '#c49a5a'
        c.lineWidth = sc * 2
        c.stroke()
        // örgü: çapraz kısa çizgiler
        c.strokeStyle = '#8a6434'
        c.lineWidth = sc * 0.7
        for (let y = top + 3; y < bot - 2; y += 4) {
          const k = (y - top) / Math.max(1, bot - top)
          const ox = mx + sway * k * (0.8 + 0.2 * k)
          c.beginPath()
          c.moveTo(X(ox - 0.9), Y(y))
          c.lineTo(X(ox + 0.9), Y(y + 1.6))
          c.stroke()
        }
        // tepede bağ, uçta düğüm
        c.fillStyle = '#8a6434'
        c.strokeStyle = INK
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

  /**
   * Gelgit suyu (ön tampon): havuzun düz su yüzü ara değerlenen saatle akıcı iner çıkar. Su gövdesi derinleştikçe koyulaşır,
   * yüzünde dalga ve köpük. Çekilen suyun bıraktığı ıslak iz kumda koyu kalır; havuzun dolacağı çizgide hep soluk bir
   * deniz izi durur. Uyarı: değişimden TIDE_CYCLE.warn sn önce, alçak suda varılacak çizgide köpük yanıp söner;
   * yüksek suda yüzey köpürür ve kenarlarda çekilme okları belirir.
   */
  /** Gelgit havuzlarının dibi (arka tampon, zeminin arkası): önbellekteki ıslak kum, görünen havuzlar için tek drawImage. */
  private drawTideBeds(b: Ctx, w: World, cx: number) {
    if (this.tideBeds?.w !== w) this.tideBeds = { w, beds: w.tidePools.map((_, id) => this.paintTideBed(w, id)) }
    for (const bed of this.tideBeds.beds) if (bed.x1 >= cx && bed.x <= cx + this.viewW) b.drawImage(bed.cv, bed.x, bed.y)
  }

  /**
   * Bir havuzun dibi: koyu ıslak kum (havuzun ağzı gölgede, dibe doğru açılır), kum dalgacıkları, benekler; tabanda açık kum
   * şeridi, çakıl, deniz kabuğu ve ara sıra deniz yıldızı. Desen karo koordinatından türer (sabit, her açılışta aynı).
   */
  private paintTideBed(w: World, id: number) {
    const q = w.tidePools[id]
    const ox = q.x0 * T
    const oy = q.top
    const cv = document.createElement('canvas')
    cv.width = (q.x1 - q.x0 + 1) * T
    cv.height = q.bottom - q.top
    const g = cv.getContext('2d')!
    const hh = q.bottom - q.top
    const solid = (tx: number, ty: number) => !w.isTide(tx, ty) && w.isSolid(tx, ty)
    for (let tx = q.x0; tx <= q.x1; tx++) {
      for (let ty = q.top / T; ty < q.bottom / T; ty++) {
        if (w.tideOf[ty * w.cols + tx] !== id) continue
        const x = tx * T - ox
        const y = ty * T - oy
        const h = tideHash(tx, ty)
        // gövde: ağızda koyu, dipte ıslak kum
        for (let r = 0; r < T; r++) rect(g, x, y + r, T, 1, mixHex('#54432f', '#8a6d48', Math.min(1, (y + r) / Math.max(T, hh - 4))))
        // kum dalgacıkları: dalgalı koyu çizgiler, karo başına kayık
        for (let r = (h % 7) + 2; r < T; r += 8)
          for (let i = 0; i < T; i++) {
            const gx = tx * T + i
            if (Math.sin(gx * 0.45 + ty * 1.7) > -0.3) rect(g, x + i, y + r + Math.round(Math.sin(gx * 0.3) * 0.8), 1, 1, 'rgba(30,20,12,0.2)')
          }
        // benekler
        for (let k = 0; k < 4; k++) {
          const v = tideHash(tx * 7 + k, ty * 13 - k)
          rect(g, x + (v % T), y + ((v >> 4) % T), 1, 1, k % 2 ? 'rgba(255,232,196,0.22)' : 'rgba(24,16,10,0.3)')
        }
        // sol duvarın gölgesi (ışık sol üstten)
        if (solid(tx - 1, ty)) rect(g, x, y, 2, T, 'rgba(16,10,6,0.28)')
        if (solid(tx, ty - 1)) rect(g, x, y, T, 2, 'rgba(16,10,6,0.25)')
        if (!solid(tx, ty + 1)) continue
        // taban: açık ıslak kum şeridi ve üstünde çakıl, kabuk, ara sıra deniz yıldızı
        rect(g, x, y + T - 4, T, 4, '#a3855a')
        for (let i = 0; i < T; i++) if (Math.sin((tx * T + i) * 0.7) > 0.2) rect(g, x + i, y + T - 5, 1, 1, '#a3855a')
        rect(g, x, y + T - 4, T, 1, 'rgba(255,236,200,0.22)')
        const px = x + 1 + (h % 9)
        if (h % 4 === 0) {
          // yassı çakıl: açık tepe, koyu alt
          rect(g, px + 1, y + T - 8, 4, 1, '#9c978c')
          rect(g, px, y + T - 7, 6, 2, '#77736b')
          rect(g, px + 1, y + T - 7, 2, 1, '#c4bfb2')
          rect(g, px, y + T - 5, 6, 1, '#3e3a34')
        } else if (h % 4 === 1) {
          rect(g, px + 2, y + T - 6, 3, 2, '#86817a')
          rect(g, px + 2, y + T - 6, 1, 1, '#c4bfb2')
          rect(g, px + 2, y + T - 4, 3, 1, '#3e3a34')
        }
        const sx = x + 2 + ((h >> 5) % 9)
        if ((h >> 3) % 3 === 0) {
          // tarak kabuğu: yelpaze, kaburgalı
          rect(g, sx + 1, y + T - 8, 3, 1, '#f6d6bc')
          rect(g, sx, y + T - 7, 5, 2, '#f2c6a6')
          rect(g, sx + 1, y + T - 7, 1, 2, '#c4876a')
          rect(g, sx + 3, y + T - 7, 1, 2, '#c4876a')
          rect(g, sx + 1, y + T - 5, 3, 1, '#8a5440')
        } else if (h % 13 === 7) {
          // deniz yıldızı
          rect(g, sx + 2, y + T - 9, 1, 2, '#e07a3e')
          rect(g, sx, y + T - 7, 5, 1, '#e07a3e')
          rect(g, sx + 1, y + T - 6, 1, 1, '#e07a3e')
          rect(g, sx + 3, y + T - 6, 1, 1, '#e07a3e')
          rect(g, sx + 2, y + T - 7, 1, 1, '#f8c08a')
        }
      }
    }
    // havuzun ağzı gökyüzüne yumuşakça açılır: üst kenar sert bir duvar çizgisi olmasın
    const fade = g.createLinearGradient(0, 0, 0, 28)
    fade.addColorStop(0, 'rgba(0,0,0,0.9)')
    fade.addColorStop(1, 'rgba(0,0,0,0)')
    g.globalCompositeOperation = 'destination-out'
    g.fillStyle = fade
    g.fillRect(0, 0, cv.width, 28)
    g.globalCompositeOperation = 'source-over'
    return { cv, x: ox, y: oy, x1: (q.x1 + 1) * T }
  }

  private drawTide(b: Ctx, w: World, cx: number) {
    const fill = tideFill(this.tideT)
    const { phase, next } = tidePhase(this.tideT)
    const warn = (phase === 'high' || phase === 'low') && next < TIDE_CYCLE.warn
    const blink = warn && Math.floor(next * 8) % 2 === 0
    // su çekilirken kum ıslak parlar; alçak suda kurudukça söner
    const wet = phase === 'ebb' ? 1 : phase === 'low' ? next / TIDE_CYCLE.hold : phase === 'flood' ? 0.45 : 0
    const x0 = Math.max(0, Math.floor(cx / T))
    const x1 = Math.min(w.cols - 1, Math.ceil((cx + this.viewW) / T))
    for (let tx = x0; tx <= x1; tx++) {
      for (let ty = 0; ty < w.rows; ty++) {
        if (!w.isTide(tx, ty)) continue
        const pool = w.tideOf[ty * w.cols + tx]
        const surf = w.tideSurface(pool, fill)
        const x = tx * T
        const y = ty * T
        const top = Math.max(y, Math.round(surf))
        const isTop = !w.isTide(tx, ty - 1)
        const floor = !w.isTide(tx, ty + 1) && w.isSolid(tx, ty + 1)
        const hv = tideHash(tx, ty)
        // yosun: tabanda, suyun içinde salınır, su çekilince kuma yatar
        if (floor && hv % 3 === 0) {
          const under = surf < y + T - 8
          for (let s = 0; s < 2; s++) {
            const bx = x + 3 + ((hv >> (2 + s * 3)) % 10)
            const len = under ? 6 + ((hv >> s) % 4) : 3
            for (let r = 0; r < len; r++) {
              const sway = Math.round(Math.sin(this.t * 1.6 + tx + s * 2 + r * 0.5) * (under ? r / 4 : 0) + (under ? 0 : r * 0.7))
              rect(b, bx + sway, y + T - 5 - r, 1, 1, r % 3 === 1 ? '#6fae5e' : '#3c7a46')
            }
          }
        }
        // ıslak iz: suyun hemen üstünde koyu ıslak kum ve yanıp sönen parıltılar
        if (wet > 0.02 && surf > y) {
          const band0 = Math.max(y, Math.round(surf) - 10)
          const band1 = Math.min(y + T, Math.round(surf))
          if (band1 > band0) {
            rect(b, x, band0, T, band1 - band0, `rgba(20,30,40,${(0.16 * wet).toFixed(2)})`)
            for (let i = 0; i < T; i++) {
              // suyun bıraktığı parlak çizgi (kesik kesik), üstünde seyrek parıltı
              const sy = Math.round(surf) - 2
              if (sy >= band0 && sy < band1 && Math.sin((x + i) * 0.5) > -0.2) rect(b, x + i, sy, 1, 1, `rgba(220,245,250,${(0.45 * wet).toFixed(2)})`)
              const v = tideHash(x + i, ty)
              if (v % 9 !== 0) continue
              const gy = Math.round(surf) - 1 - ((v >> 3) % 9)
              const a = wet * (0.35 + 0.35 * Math.sin(this.t * 5 + (v % 17)))
              if (gy >= band0 && gy < band1 && a > 0.05) rect(b, x + i, gy, 1, 1, `rgba(236,250,255,${a.toFixed(2)})`)
            }
          }
        }
        // deniz izi: havuzun en üst çizgisi (su oraya dek dolar), su çekilince soluk noktalar; alçak suda uyarıyla parlar
        if (isTop && surf > y + 2) {
          const strong = warn && phase === 'low'
          for (let i = 0; i < T; i++) if ((x + i) % 4 === 0 || (strong && (x + i + Math.floor(this.t * 12)) % 6 < 4)) rect(b, x + i, y, 1, strong ? 2 : 1, strong ? (blink ? 'rgba(255,255,255,0.95)' : 'rgba(170,236,242,0.75)') : 'rgba(210,244,248,0.35)')
          if (strong) {
            // dolacak suyun yönü: aşağıdan yukarı küçük oklar
            const ay = y + 4 + ((Math.floor(this.t * 6) + tx) % 3)
            if (tx % 3 === 0) {
              rect(b, x + 7, ay, 1, 3, 'rgba(255,255,255,0.8)')
              rect(b, x + 6, ay + 1, 3, 1, 'rgba(255,255,255,0.8)')
            }
          }
        }
        // çekilen suyun ıslak izi: suyun bir zaman kapladığı kum koyu kalır (alt kenarda, zemine değen yerde)
        if (top > y && !w.isTide(tx, ty + 1) && surf > y + T - 1) rect(b, x, y + T - 2, T, 2, 'rgba(30,60,70,0.22)')
        if (top >= y + T) continue
        const h = y + T - top
        // dibe yakın su berrak: kum, çakıl ve yosun altından görünür
        const toFloor = floor ? 0 : !w.isTide(tx, ty + 2) ? 1 : 2
        rect(b, x, top, T, h, hexA(SWIM_COLORS[ty % 2 ? 1 : 0], [0.58, 0.78, 0.9][toFloor]))
        const depth = (y + T / 2 - surf) / T
        const dk = Math.min(0.42, Math.max(0, depth - 0.5) * 0.11)
        if (dk > 0) rect(b, x, top, T, h, `rgba(8,14,36,${dk.toFixed(2)})`)
        // yüz: karonun içinde kalıyorsa dalga ve köpük çizgisi
        if (surf >= y - 0.5 && surf < y + T) {
          const churn = warn && phase === 'high'
          for (let i = 0; i < 16; i++) {
            const hh = Math.round(Math.sin(this.t * 3 + (x + i) * 0.35) * 1.2)
            rect(b, x + i, top + hh, 1, 2, SWIM_COLORS[2])
            if (hh < 0 || (churn && (i + Math.floor(this.t * 10)) % 3 === 0)) rect(b, x + i, top + hh, 1, 1, churn && blink ? '#ffffff' : 'rgba(240,250,255,0.75)')
          }
          if (churn) {
            // çekilecek: yüzeyde aşağı bakan küçük oklar
            const ay = top + 3 + ((Math.floor(this.t * 6) + tx) % 3)
            if (tx % 3 === 1 && ay + 3 < y + T) {
              rect(b, x + 7, ay, 1, 3, 'rgba(255,255,255,0.75)')
              rect(b, x + 6, ay + 2, 3, 1, 'rgba(255,255,255,0.75)')
            }
          }
          // kıyıya vuran köpük
          const shore = (dx: number) => !w.isTide(tx + dx, ty) && w.isSolid(tx + dx, ty)
          const surfw = Math.round((Math.sin(this.t * 2.2 + tx) + 1) * 1.5)
          if (shore(-1)) rect(b, x, top - 1, 2 + surfw, 2, 'rgba(240,250,255,0.7)')
          if (shore(1)) rect(b, x + T - 2 - surfw, top - 1, 2 + surfw, 2, 'rgba(240,250,255,0.7)')
        }
      }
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
        if (w.tile(tx, ty) !== SWIM || w.isTide(tx, ty)) continue
        if (isl?.has(ty * w.cols + tx)) continue
        const surface = w.tile(tx, ty - 1) !== SWIM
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
    c.setTransform(sc, 0, 0, sc, -cx * sc, -cy * sc)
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
        // Kırmızı uç ve tüyler 6×4 kutunun içinde. İnce soluk iz yön gösterir.
        c.fillStyle = 'rgba(255,245,211,0.56)'
        c.fillRect(-8, -0.35, 5.2, 0.7)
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
      drawThing(c, 'spring', X(sp.x + 7), Y(sp.y + 4), sc, t, { squash: k, charge: cue, accent, crate: this.city === 'malatya', fountain: this.city === 'dubai' })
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
      if (seen(r.x, r.y)) drawThing(c, 'wing', X(r.x + 6), Y(r.y + 6), sc, t, { active: r.active, ready: wingReady, charge: 1 - r.timer / WING.recharge })
    if (w.hasBelt) this.drawBeltsHD(w, cx, cy)
    if (w.hasWaltz) this.drawWaltzHD(w, cx, cy)
    if (w.hasRealm) this.drawRealmStonesHD(w, cx, cy)
    if (w.hasBridge) this.drawBridgesHD(w, cx, cy)
    if (w.chestBox && seen(w.chestBox.x, w.chestBox.y)) {
      const open = w.chestOpen ? (this.still || this.chestAt < 0 ? 1 : Math.min(1, (t - this.chestAt) / 0.35)) : 0
      drawThing(c, 'chest', X(w.chestBox.x + 7), Y(w.chestBox.y + 6), sc, t, { open })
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
      const left = e.kind === 'aunt' && e.state === 'windup' ? auntFacing(w.clock, e.phase0 ?? 0, !!w.level.mirror).left : e.timer
      drawEnemy(c, enemySpecies(e.kind, this.city), e, X(e.x + e.w / 2), Y(e.y + e.h), sc, e.dir > 0 ? 1 : -1, t, this.still, left)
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

  /** Gölge Evreni'nde dünya mor-laciverde çalar (düşük çözünürlüklü ön tamponda tek dolgu; geçişte yumuşakça) */
  private drawRealmTint(f: CanvasRenderingContext2D, w: World) {
    const k = Math.min(1, (this.t - this.realmAt) / 0.35)
    const a = (w.realm === 1 ? k : 1 - k) * 0.27
    if (a <= 0.002) return
    f.fillStyle = `rgba(52,30,120,${a.toFixed(3)})`
    f.fillRect(0, 0, this.viewW, this.viewH)
  }

  /** yürüyen bantlar: taşın üst yüzünde kayan şerit (görünür alanla sınırlı, saatten) */
  private drawBeltsHD(w: World, cx: number, cy: number) {
    for (const [idx, dir] of w.belts) {
      const x = (idx % w.cols) * T
      const y = Math.floor(idx / w.cols) * T
      if (x < cx - T || x > cx + this.viewW || y < cy - T || y > cy + this.viewH) continue
      // üstü kapalı bant (taşın içinde kalan) çizilmez
      if (w.isSolid(idx % w.cols, Math.floor(idx / w.cols) - 1)) continue
      const left = w.belts.get(idx - 1) !== dir
      const right = w.belts.get(idx + 1) !== dir
      // Mardin'de bant Kasımiye'nin akan su kanalı (selsebil) olarak çizilir; kural aynı
      drawBelt(this.ctx, (x - cx) * this.scale, (y - cy) * this.scale, this.scale, this.t, dir, left, right, BELT.speed, this.city === 'mardin', this.city === 'havana')
    }
  }

  /** vals pistleri: taşın üstünde balıksırtı parke, yönü ve vuruşu ara değerli saatten (tideT; görünür alanla sınırlı) */
  private drawWaltzHD(w: World, cx: number, cy: number) {
    const ph = waltzPhase(this.tideT, w.level.mirror)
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
      const paint = this.city === 'kathmandu' ? drawPrayerWheel : drawGear
      paint(this.ctx, (g.cx - cx) * this.scale, (g.cy - cy) * this.scale, this.scale, this.t, { r: g.r, w: g.w, ang: g.dir * gp.turned, warnK })
    }
  }

  /**
   * Binilen araçlar (sim VEHICLE): kanal teknesi ya da tramvay, ekran çözünürlüğünde vektör (enemyDraw drawVehicle). Konum
   * blend() ile ara değerli; tekne çizimde saatle sallanır (fizik sabit). Tramvayın hattı boyunca havai tel çizilir.
   */
  private drawVehiclesHD(w: World, cx: number, cy: number) {
    const sc = this.scale
    for (const pl of w.platforms) {
      if (pl.axis !== 'v') continue
      if (pl.max + pl.w < cx - 3 * T || pl.min > cx + this.viewW + 3 * T || pl.y < cy - 4 * T || pl.y > cy + this.viewH + 4 * T) continue
      const moving = pl.vs === 2 || pl.vs === 4
      // şehir kılığı seçer (Londra otobüsü telsiz, Lizbon 28, nehir tekneleri); tel ve ray drawVehicle içinde çizilir
      drawVehicle(this.ctx, pl.look ?? 'boat', (pl.x - cx) * sc, (pl.y - cy) * sc, sc, this.t, pl.w, { wire: [pl.min - pl.x, pl.max + pl.w - pl.x], moving, ready: pl.vs === 1, dir: pl.dir, city: this.city })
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
   * Hava denetimi ve çarpmasız, düz atış (BAMBOO ile aynı denklem): ipucu, fizik değil.
   */
  private drawLaunchArc(w: World, pl: World['platforms'][number], cx: number, cy: number) {
    const p = w.player
    const standing = !p.dead && p.grounded && p.onPlatform === pl
    if (!standing && (Math.abs(p.x - pl.x) > 14 * T || Math.abs(p.y - pl.y) > 9 * T)) return
    const c = this.ctx
    const sc = this.scale
    const trace = (k: number, alpha: number, mark: boolean) => {
      const vx = pl.dir * (BAMBOO.sideLo + (BAMBOO.sideHi - BAMBOO.sideLo) * k)
      const vy = -(BAMBOO.upLo + (BAMBOO.upHi - BAMBOO.upLo) * k)
      let x = pl.x + pl.w / 2
      let y = pl.y - p.h / 2
      let last: [number, number] | null = null
      c.fillStyle = `rgba(255,244,190,${alpha})`
      for (let i = 1; i <= 90; i++) {
        const t = i / 40
        x = pl.x + pl.w / 2 + vx * t
        y = pl.y - p.h / 2 + vy * t + 0.5 * PHYS.gravity * t * t
        if (w.isSolid(Math.floor(x / T), Math.floor((y + p.h / 2) / T))) break
        last = [x, y]
        if (i % 2 === 0) {
          const r = sc * (1.5 - i / 150)
          c.fillStyle = `rgba(40,30,20,${alpha * 0.55})`
          c.beginPath()
          c.arc((x - cx) * sc, (y - cy) * sc, r + sc * 0.5, 0, Math.PI * 2)
          c.fill()
          c.fillStyle = `rgba(255,244,190,${alpha})`
          c.beginPath()
          c.arc((x - cx) * sc, (y - cy) * sc, r, 0, Math.PI * 2)
          c.fill()
        }
      }
      if (mark && last) {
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
      trace(Math.min(1, pl.bend ?? 0), 0.95, true)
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
      drawKite(c, (k.x - cx) * sc, (k.y - cy) * sc, sc, this.t, { dir: k.dir, ride, v: k.v, back: k.s === 3, warn })
      if (!ride) this.drawKiteCue(w, k, cx, cy)
    }
  }

  /**
   * Uçurtma tutunma ipucu (17 Aralık 2026, kullanıcı: "uçurtmaya tutunma daha kolay olsun, anlaşılsın"): tutamağın çevresinde nabız
   * gibi atan halka tutulabilen alanı (`KITE.reachX/reachUp/reachDown`) gösterir; oyuncu havada alana girince halka parlar ve
   * dolar ("şimdi tutunur"), yaklaşırken yukarı bakan oklar "zıpla, tutun" der. Yalnız çizim.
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
    // tutulabilen alan: yumuşak oval halka
    c.strokeStyle = inReach ? 'rgba(255,240,170,0.95)' : `rgba(255,255,255,${0.28 + 0.3 * pulse})`
    c.lineWidth = Math.max(1.5, sc * (inReach ? 1.6 : 1))
    c.beginPath()
    c.ellipse(x, y - sc * 1, sc * (KITE.reachX + pulse * 1.5), sc * ((KITE.reachUp + KITE.reachDown) / 2 + pulse * 1.5), 0, 0, Math.PI * 2)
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
    for (const pl of w.platforms) {
      if (pl.axis !== 'n') continue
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
          while (ty < w.rows && ty * T - py < 12 * T && !w.isSolid(Math.floor(px / T), ty)) ty++
          legs.push(Math.max(0, ty * T - py))
        }
        this.funiLegs.set(pl, legs)
      }
      const busy = pl.vs === 1 || pl.vs === 2
      if (run > 0) drawFuniRail(c, (pl.home! - cx) * sc, (pl.hy! - cy) * sc, sc, this.t, { ex: pl.dir * run, ey: pl.rise! * run, w: pl.w, legs, warm: busy })
      drawFuniCabin(c, (pl.x - cx) * sc, (pl.y - cy) * sc, sc, this.t, { w: pl.w, ready: pl.vs === 1, moving: pl.vs === 2 || pl.vs === 4, look: Math.round(Math.abs(pl.home!) / T) })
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
      drawSeesaw(this.ctx, (x - cx) * sc, (see.ty * T - cy) * sc, sc, this.t, see, ease, creak)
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
          const a = (k / 9) * SWING.amp * s.sign
          c.beginPath()
          c.arc((s.x + s.len * Math.sin(a) - cx) * sc, (s.y + s.len * Math.cos(a) - cy) * sc, sc * 0.7, 0, Math.PI * 2)
          c.fill()
        }
        c.restore()
      }
      drawSwingRope(c, (s.x - cx) * sc, (s.y - cy) * sc, sc, { len: s.len, ang: st.ang, av: this.still ? 0 : av, ride, opposite: s.phase !== 0 })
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
      drawFireLadder(this.ctx, (x - cx) * sc, (y - cy) * sc, sc, this.t, n, show, fold, warn)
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
      drawBridgeStone(c, (x - cx) * sc, (y - cy) * sc, sc, this.t, w.bridgeHold.has(idx) ? 0 : k)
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
        c.save()
        c.globalAlpha = 0.75
        c.beginPath()
        c.ellipse((p.x + p.w / 2 - cx) * this.scale, (p.y + p.h / 2 - 5 - cy) * this.scale, r * 0.9, r, 0, 0, (p.glide / GLIDE.time) * Math.PI * 2)
        c.strokeStyle = '#bff0c8'
        c.lineWidth = Math.max(1.5, this.scale)
        c.stroke()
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
      if (k.sunk > 0) continue
      const x = (k.x - cx) * sc
      const y = (k.y - cy) * sc
      if (x < -T * sc || x > this.canvas.width) continue
      const s = T * sc
      c.save()
      c.translate(x, y)
      c.lineJoin = 'round'
      c.fillStyle = '#b8824a'
      c.strokeStyle = '#22161f'
      c.lineWidth = sc * 1.1
      c.beginPath()
      c.roundRect(sc * 0.6, sc * 0.6, s - sc * 1.2, s - sc * 1.2, sc * 1.2)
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

  /** Konuşma balonu: beyaz kâğıt, mürekkep hat, alt ucunda kuyruk; (x, y) kuyruğun ucu. */
  private bubble(text: string, x: number, y: number, k: number) {
    const c = this.ctx
    const sc = this.scale
    const size = Math.round(sc * 5.2)
    c.font = `700 ${size}px ${this.popFont()}`
    const w = Math.min(this.canvas.width - sc * 4, c.measureText(text).width + sc * 7)
    const h = size + sc * 5
    // ekrandan taşmasın
    const bx = Math.min(this.canvas.width - w - sc * 2, Math.max(sc * 2, x - w * 0.3))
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
    const W = this.canvas.width
    if (sx > -40 * sc && sx < W + 40 * sc) drawChaseDog(this.ctx, sx, sy, sc, this.t, d.facing < 0, d.state)
    // ekran dışındaysa kenarda işaret: yaklaştıkça kırmızılaşır ve atar (saate bağlı)
    if ((sx < 0 || sx > W) && d.state !== 'wait') {
      const c = this.ctx
      const left = sx < 0
      const near = Math.max(0, Math.min(1, 1 - (d.gap - 0.4) / 2.6))
      const r = (6 + near * 3 + (near > 0.6 ? Math.sin(this.t * 14) * 1.2 : 0)) * sc
      const ex = left ? r + 4 * sc : W - r - 4 * sc
      const ey = Math.max(r + 40 * sc, Math.min(this.canvas.height - r - 8 * sc, sy - 8 * sc))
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
    for (const b of [w.boss, w.boss2]) if (b && (b.state === 'warn' || (b.state === 'attack' && (b.move === 'hop' || (b.move === 'teleport' && b.hidden))))) drawBossCues(this.ctx, b, bossCues(b, w), cx, cy, this.scale, this.still ? 0 : this.t)
    for (const b of [w.boss, w.boss2]) if (b) drawBossAura(this.ctx, b, cx, cy, this.scale, this.still ? 0 : this.t, false)
    this.drawOneBoss(w.boss, this.bossCity, cx, cy, true)
    // Co-op Boss Kapışması: ikinci boss kendi şehrinin çizimiyle (konuşma balonu birincinin)
    if (w.boss2) this.drawOneBoss(w.boss2, this.bossCity2, cx, cy, false)
    for (const b of [w.boss, w.boss2]) if (b) drawBossAura(this.ctx, b, cx, cy, this.scale, this.still ? 0 : this.t, true)
    if (w.projectiles.length) drawBossShots(this.ctx, w.projectiles, cx, cy, this.scale, this.t, this.bossCity, CITY[this.city].accent, CITY[this.city].weather === 'snow')
  }

  private drawOneBoss(b: Boss | null, city: CityKey, cx: number, cy: number, main: boolean) {
    if (!b) return
    if (main) {
      if (b.state === 'tired' && this.bossWas !== 'tired') this.say('tired', 1.8)
      this.bossWas = b.state
    }
    if (b.state === 'down' && b.timer > 1.4) return
    const c = this.ctx
    const sc = this.scale
    const x = (b.x + b.w / 2 - cx) * sc
    const y = (b.y + b.h - cy) * sc
    if (x < -200 * sc || x > this.canvas.width + 200 * sc) return
    drawBoss(c, city, b, x, y, sc, this.t, !this.light, this.still)
    if (b.state === 'sleep' || b.state === 'down') return
    // canlar: dolu kalp kırmızı, giden kalp boş
    const top = b.hidden ? (b.floor - 16 - cy) * sc : (b.y - 12 - cy) * sc
    const n = b.def.hp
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
    // Çifte arenada iki etiket birbirinin üzerine binebilir. Saldırıda yalnız işaret ve canlar kalır.
    const age = this.t - this.bossWoke
    const waking = age < 3 && !this.world?.boss2 && (b.state === 'intro' || b.state === 'move')
    const tired = b.state === 'tired' && !b.hidden
    // Kalkan havadayken ne yapılacağı boss'un üstünde yazar (21 Aralık 2026, kullanıcı: "yukarı çıkınca nasıl öleceğini
    // anlamıyorum"): boss plakanın yanında asılıdır; basılınca yere çöker ve "Şimdi Bas!" gelir
    const guard = !waking && !tired && b.shield && b.move === 'shield' && !b.hidden
    let up = sc * 6
    if ((waking || tired || guard) && x >= 0 && x <= this.canvas.width) {
      const en = this.lang === 'en'
      const left = Math.max(0, b.timer)
      const label = tired ? (en ? 'Stomp Now!' : 'Şimdi Bas!') : guard ? (en ? 'Step on the Plate!' : 'Plakaya Bas!') : en ? b.def.nameEn : b.def.name
      const badge = waking ? memoBadge(this.bossMemo, en) : null
      const portrait = waking && this.bossPortrait?.ready ? this.bossPortrait.image : null
      const face = portrait ? sc * 14 : 0
      const font = `700 ${Math.max(10, Math.round(sc * 5.8))}px ${this.popFont()}`
      const small = `700 ${Math.max(9, Math.round(sc * 4.5))}px ${this.popFont()}`
      c.save()
      c.font = font
      let textWidth = c.measureText(label).width + (tired ? sc * 14 : 0)
      if (badge) {
        c.font = small
        textWidth = Math.max(textWidth, c.measureText(badge).width)
      }
      const width = Math.min(this.canvas.width - 6 * sc, textWidth + 7 * sc + face)
      const height = (tired ? 13 : portrait || badge ? 16 : 10) * sc
      const bx = Math.max(sc * 3, Math.min(x - width / 2, this.canvas.width - width - 3 * sc))
      // havadaki kalkanlı boss ekranın tepesine yakınsa yazı ekranın içinde kalır
      const by = guard ? Math.max(sc * 2, top - sc * 5 - height) : top - sc * 5 - height
      if (by >= 0) {
        up = height + sc * 6
        if (waking) c.globalAlpha = Math.min(1, (3 - age) * 2)
        c.beginPath()
        c.roundRect(bx, by, width, height, 3 * sc)
        c.fillStyle = 'rgba(18,23,40,0.94)'
        c.fill()
        c.strokeStyle = tired ? '#ffdc84' : guard ? '#7ad8ff' : '#b58856'
        c.lineWidth = Math.max(1, sc * 0.45)
        c.stroke()
        if (portrait) {
          c.save()
          c.beginPath()
          c.roundRect(bx + sc, by + sc, face, face, sc * 2.4)
          c.clip()
          c.imageSmoothingEnabled = true
          c.drawImage(portrait, bx + sc, by + sc, face, face)
          c.restore()
        }
        const tx = bx + sc * 3.5 + face
        const span = width - sc * 7 - face
        c.textAlign = 'left'
        c.textBaseline = 'middle'
        c.font = font
        c.fillStyle = guard ? '#cfefff' : '#ffdc84'
        c.fillText(label, tx, by + height / 2 - (tired ? 1.5 : badge ? 2.5 : 0) * sc, span - (tired ? 14 * sc : 0))
        if (badge) {
          c.font = small
          c.fillStyle = '#ffefd9'
          c.fillText(badge, tx, by + height * 0.72, span)
        }
        if (tired) {
          const k = b.span ? Math.min(1, left / b.span) : 1
          const bar = by + height - sc * 3.4
          c.fillStyle = '#47536b'
          c.fillRect(tx, bar, span, 1.65 * sc)
          c.fillStyle = k > 0.25 ? '#ffdc84' : cbc('#ff7965')
          c.fillRect(tx, bar, span * k, 1.65 * sc)
          c.textAlign = 'right'
          c.fillText((Math.ceil(left * 10) / 10).toFixed(1), tx + span, by + sc * 5, sc * 12)
        }
      }
      c.restore()
    }
    const s = this.bossSay
    if (main && s && this.t - s.at < s.hold && !b.hidden && b.state !== 'warn' && b.state !== 'attack') {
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
      if ((r.x1 - cx) * sc < -40 * sc || (r.x0 - cx) * sc > this.canvas.width + 40 * sc) continue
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
        const W = this.canvas.width
        const H = this.canvas.height
        const d = Math.min(W, H) * 0.16
        const edge = (x: number, y: number, ww: number, hh: number, gx0: number, gy0: number, gx1: number, gy1: number) => {
          const g = c.createLinearGradient(gx0, gy0, gx1, gy1)
          g.addColorStop(0, `rgba(8,22,58,${a.toFixed(3)})`)
          g.addColorStop(1, 'rgba(8,22,58,0)')
          c.fillStyle = g
          c.fillRect(x, y, ww, hh)
        }
        c.save()
        c.setTransform(1, 0, 0, 1, 0, 0)
        edge(0, 0, W, d, 0, 0, 0, d)
        edge(0, H - d, W, d, 0, H, 0, H - d)
        edge(0, 0, d, H, 0, 0, d, 0)
        edge(W - d, 0, d, H, W, 0, W - d, 0)
        c.restore()
      }
    }
  }

  /** Karakterler büyütülmüş ana tuvalde, ekran çözünürlüğünde: oyun dünyası piksel, karakter elle çizilmiş */
  private drawHeroes(cx: number, cy: number) {
    // Duran şehir insanlarından bu karede yalnız en bayatı yeniden boyanır (`NPC_REPAINTS`); öbürleri hazır görüntüden basılır
    this.npcFresh.length = 0
    const every = this.tier === 2 ? NPC_REFRESH.rich : NPC_REFRESH.basic
    for (const h of this.heroes) {
      if (h.cache === undefined) continue
      const e = this.npcCache.get(h.cache)
      const age = !e || e.at > this.t ? Infinity : this.t - e.at
      if (!e || e.flip !== h.flip || e.front || h.front || e.px !== (h.size ?? HERO_SIZE) * this.scale) this.npcFresh.push(h.cache)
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
  private drawScratch(h: HeroDraw, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    let cv = this.scratch[this.scratchN % 3]
    if (!cv) cv = this.scratch[this.scratchN % 3] = document.createElement('canvas')
    this.scratchN++
    const oy = this.paintHero(h, cv)
    // hayalet koşu soluk (saydam, gri atkı): canvas filter kullanılmaz (kare kaçırtır)
    c.globalAlpha = h.alpha
    c.drawImage(cv, Math.round((h.x - cx) * sc - cv.width / 2), Math.round((h.y - cy) * sc - oy))
    c.globalAlpha = 1
  }

  /** karakteri kendi boyundaki tuvale çizer (ayak tabanı tuvalin ortasında, dönen ayak çizgisi); ayak çizgisini döndürür */
  private paintHero(h: HeroDraw, cv: HTMLCanvasElement) {
    const sc = this.scale
    const px = (h.size ?? HERO_SIZE) * sc
    const W = Math.ceil(px * 2)
    const H = Math.ceil(px * 2)
    const oy = Math.round(px * 1.45)
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    } else cv.getContext('2d')!.clearRect(0, 0, W, H)
    const g = cv.getContext('2d')!
    g.save()
    if (h.rot) {
      const py = oy - (h.pivot ?? 0) * sc
      g.translate(W / 2, py)
      g.rotate(h.flip ? -h.rot : h.rot)
      g.translate(-W / 2, -py)
    }
    if (h.front) drawHeroTurn(g, h.look, 'front', h.pose, W / 2, oy, px, this.t, { moving: h.moving, sx: h.front * HERO_WIDE, sy: h.sy, scarf: h.scarf, scarfS: h.scarfS, acc: h.acc, flow: h.flow, chain: h.chain })
    else drawHero(g, h.look, h.pose, W / 2, oy, px, h.flip, this.t, { moving: h.moving, sx: h.sx * HERO_WIDE, sy: h.sy, scarf: h.scarf, scarfS: h.scarfS, acc: h.acc, flow: h.flow, yaw: h.yaw, chain: h.chain })
    g.restore()
    // Zengin kademede keskin hat; temel kademede yarım çözünürlükte yumuşak hat (tam boyu kare kaçırtıyordu, verify-perf)
    if (h.rim) {
      if (this.tier === 2) this.paintRim(g, cv, W, H, px, oy, RIM[h.rim])
      else this.paintRimLite(g, cv, W, H, px, oy, RIM[h.rim])
    }
    return oy
  }

  /** kenar hattının silüet tuvali */
  private rimCv: HTMLCanvasElement | null = null

  /**
   * Karakterin arkasına açık hat ve dışına yumuşak koyu gölge: silüet bir kez ayrı tuvale kopyalanır, rengi değiştirilir,
   * kaydırılmış kopyaları `destination-over` ile karakterin arkasına basılır. Yalnız karakterin durduğu bölge işlenir ve
   * tuvalin tamamına dokunan karışım kipleri (`copy`, `source-in`) kullanılmaz: yazılımla boyayan cihazda 16 tam tuval
   * kopyası kareyi kaçırtıyordu (verify-perf)
   */
  private paintRim(g: CanvasRenderingContext2D, cv: HTMLCanvasElement, W: number, H: number, px: number, oy: number, light: string) {
    const r = Math.max(1, RIM.w * this.scale)
    const pad = Math.ceil(r * 2.5)
    const x0 = Math.max(0, Math.floor(W / 2 - px * 0.72))
    const y0 = Math.max(0, Math.floor(oy - px * 1.28))
    const w = Math.min(W, Math.ceil(W / 2 + px * 0.72)) - x0
    const h = Math.min(H, Math.ceil(oy + px * 0.3)) - y0
    const s = (this.rimCv ??= document.createElement('canvas'))
    if (s.width !== W || s.height !== H) {
      s.width = W
      s.height = H
    }
    const k = s.getContext('2d')!
    k.clearRect(x0 - pad, y0 - pad, w + pad * 2, h + pad * 2)
    k.drawImage(cv, x0, y0, w, h, x0, y0, w, h)
    k.globalCompositeOperation = 'source-atop'
    g.globalCompositeOperation = 'destination-over'
    for (const [color, alpha, d, dirs] of [[light, RIM.lightA, r, RIM_SIDE], [RIM.dark, RIM.darkA, r * 1.8, RIM_DIAG]] as const) {
      k.fillStyle = color
      k.fillRect(x0, y0, w, h)
      g.globalAlpha = alpha
      // Kaydırma tam piksele yuvarlanır: kesirli kaydırmada her kopya çift doğrusal süzgeçten geçiyor, yazılımla boyamada kopya başına
      // birkaç kat pahalı (13 Aralık 2026 profili). Kenar ışığı 1-2 px kalınlığını korur.
      for (const [dx, dy] of dirs) g.drawImage(s, x0, y0, w, h, x0 + Math.round(dx * d), y0 + Math.round(dy * d), w, h)
    }
    g.globalAlpha = 1
    k.globalCompositeOperation = 'source-over'
    g.globalCompositeOperation = 'source-over'
  }

  /** yarım çözünürlüklü kenar hattının silüet ve halka tuvalleri */
  private rimLite: [HTMLCanvasElement, HTMLCanvasElement] | null = null

  /**
   * Temel kademenin kenar hattı: silüet yarım çözünürlükte renklenir, halka orada kurulur ve karakterin arkasına tek kez
   * büyütülerek basılır. Kopyaların hedef alanı dörtte bir, tam boyda yalnız bir basım kalır (13 Aralık 2026 profili:
   * yazılımla boyamada keskin yolun ~üçte biri). Hat biraz yumuşar; kim oynanıyor her cihazda okunur.
   */
  private paintRimLite(g: CanvasRenderingContext2D, cv: HTMLCanvasElement, W: number, H: number, px: number, oy: number, light: string) {
    const x0 = Math.max(0, Math.floor(W / 2 - px * 0.72))
    const y0 = Math.max(0, Math.floor(oy - px * 1.28))
    const w = Math.min(W, Math.ceil(W / 2 + px * 0.72)) - x0
    const h = Math.min(H, Math.ceil(oy + px * 0.3)) - y0
    const hw = Math.ceil(w / 2)
    const hh = Math.ceil(h / 2)
    const r = Math.max(1, (RIM.w * this.scale) / 2)
    const pad = Math.ceil(r * 2.5)
    const [sil, ring] = (this.rimLite ??= [document.createElement('canvas'), document.createElement('canvas')])
    // Tuvaller tam bu boyda olmalı, büyükse küçülür: kaydırılmış kopyalar (`drawImage(sil, dx, dy)`) tuvalin tamamını basar.
    // Eskiden yalnız büyüyordu; çözünürlük düşünce (kalite ayarı ölçeği 5'ten 3'e indirince) temizlenen bölgenin dışında eski
    // büyük silüetin koyu boyası kalıyor, sola/yukarı kaydırılan kopya onu halkanın sağ ve alt kenarına taşıyordu: karakterle
    // birlikte gezen sabit, siyah bir L çizgisi (19 Aralık 2026, kamera kareleri)
    for (const c of [sil, ring]) sizeExact(c, hw + pad * 2, hh + pad * 2)
    const a = sil.getContext('2d')!
    const b = ring.getContext('2d')!
    a.clearRect(0, 0, hw + pad * 2, hh + pad * 2)
    b.clearRect(0, 0, hw + pad * 2, hh + pad * 2)
    a.drawImage(cv, x0, y0, w, h, pad, pad, hw, hh)
    a.globalCompositeOperation = 'source-atop'
    for (const [color, alpha, d, dirs, op] of [
      [light, RIM.lightA, r, RIM_SIDE, 'source-over'],
      [RIM.dark, RIM.darkA, r * 1.8, RIM_DIAG, 'destination-over'],
    ] as const) {
      a.fillStyle = color
      a.fillRect(0, 0, hw + pad * 2, hh + pad * 2)
      b.globalCompositeOperation = op
      b.globalAlpha = alpha
      for (const [dx, dy] of dirs) b.drawImage(sil, Math.round(dx * d), Math.round(dy * d))
    }
    a.globalCompositeOperation = 'source-over'
    b.globalAlpha = 1
    b.globalCompositeOperation = 'source-over'
    g.globalCompositeOperation = 'destination-over'
    g.drawImage(ring, 0, 0, hw + pad * 2, hh + pad * 2, x0 - pad * 2, y0 - pad * 2, (hw + pad * 2) * 2, (hh + pad * 2) * 2)
    g.globalCompositeOperation = 'source-over'
  }

  /** şehir insanlarının önbelleği: sıra → tuval, çizildiği an, yönü ve boyu */
  private npcCache = new Map<number, { cv: HTMLCanvasElement; at: number; flip: boolean; px: number; front: boolean }>()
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
      e = { cv, at: -1, flip: h.flip, px, front: false }
      this.npcCache.set(h.cache!, e)
    }
    if (repaint || e.at < 0) {
      const g = e.cv.getContext('2d')!
      g.clearRect(0, 0, W, H)
      if (h.front) drawHeroTurn(g, h.look, 'front', h.pose, W / 2, oy, px, this.t, { sx: h.front * HERO_WIDE, sy: 1 })
      else drawHero(g, h.look, h.pose, W / 2, oy, px, h.flip, this.t, { moving: false, sx: HERO_WIDE, sy: 1 })
      e.at = this.t
      e.flip = h.flip
      e.front = !!h.front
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
  private holdPhase = new WeakMap<Player, { x: number; y: number; ph: number; rot: number; at: number; k: number; up: number; surf: number }>()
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
    if (!st) this.holdPhase.set(p, (st = { x: p.x, y: p.y, ph: 0, rot: 0, at: -9, k: 0, up: 0, surf: 0 }))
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
    return { pose, rot: st.rot - wave * 0.045, pivot: size * 0.29, dy: (2 + float) * (1 - st.k) + (-2 - wave * 0.7) * st.k, moving: true }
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
  private bacaTmp: [number, number, number] = [0, 0, 0]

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
  private heroAnim(p: Player, self: boolean) {
    let a = this.anims.get(p)
    if (!a) {
      a = {
        flow: 0, lift: 0, hair: 0, ang: 0, angV: 0, cvx: 0, holdDx: 0, holdDy: 0, holdRot: 0, rec: 0, recPose: newPose(), recRot: 0, recK: [1, 1], airMax: 0, hard: 0.5, grounded: p.grounded,
        out: newPose(), tmp: newPose(), from: newPose(), prev: newPose(), idleT: 0, landT: 9, ph: 0, mode: 'idle', xf: 1, xfDur: 0, airT: 0, jumped: false, wall: 0, pvy: p.vy,
        wjT: 9, wjN: 0, hopN: p.hop, hopT: 9, hopRot: 0, dashT: 0, vflip: p.facing < 0, turnT: 9, acc: 0, lvx: p.vx, stopT: 9, wingPh: 0, fly: 0, swimRot: 0, soar: 0, skid: 0,
        jv: 0, flipT0: -9, flipped: false, brk: 0, tsp: 0, tsv: 0, rest: 0, spd: 0, accS: 0, sc: 0, scv: 0, sh: 0, shv: 0, chain: newChain(),
        pkN: 0, pkT: 9, pkKind: 0, fxK: 0, fxT: 0, fxAng: 0, fxRes: 0, fxKx: 1, fxYaw: 0, spin: false, dashAge: 9, dashDx: 0, vault: 0, wr: 0, wrPh: 0, edge: 0, edgeSide: 1, push: 0, ride: 0, fxPose: newPose(),
      }
      this.anims.set(p, a)
    }
    const dt = Math.min(0.1, this.frameDt)
    const ease = (tau: number) => 1 - Math.exp(-dt / tau)
    const dashing = p.dashTime > 0
    const hold = dashing ? null : this.holdPose(p, a)
    // geçen karede çizilen poz: kip değişirse geçiş buradan başlar (yeni poz aynı tampona yazılmadan önce saklanır)
    copyPose(a.prev, a.out)
    // yolcunun hareket üslubu (Lina takla atar ve süzülür, Teo omuz atar: game/heroMoves.ts)
    const mv = moveStyle(self ? this.character.id : this.partnerLook)
    // iniş sertliği: havadaki en büyük düşüş hızından
    if (!p.grounded) a.airMax = Math.max(a.airMax, p.vy)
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
      a.hopRot = 0
    }
    a.pkT += dt
    a.dashAge = dashing ? 0 : a.dashAge + dt
    if (p.grounded && a.landT > 0.25) a.pkN = 0
    // kalkış: yerden zıplayarak mı koptu (yürüyüp kenardan düşmek kalkış sayılmaz)
    // Yay, havada ikinci zıplama ve kenardan son anda sıçrama yerde kare geçirmeyebilir.
    const rebound = !dashing && a.mode !== 'dash' && !hold && p.vy < -0.85 * PHYS.jumpV && a.pvy - p.vy > 145
    if (!p.grounded && (a.grounded || rebound)) {
      a.jumped = !dashing && p.vy < -120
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
    if (!p.grounded) a.jv = Math.min(a.jv, p.vy)
    a.airT = p.grounded ? 0 : a.airT + dt
    // duvardan sekme: önceki karede duvara yaslıydı, şimdi duvardan uzağa doğru hızla yükseliyor
    // bacada (bu adımda ya da az önce sim baca sekmesi saydıysa) değen duvar ayrıca duvar sekmesi sayılmaz: her sekmede
    // kanat açma / takla gibi zincir hamlesi araya giriyor, gövde bacada yatay uçuyordu (21 Aralık 2026, kullanıcı)
    if (a.wall !== 0 && !p.grounded && a.pvy > -150 && p.vy < -200 && Math.sign(p.vx) === -a.wall && p.hop === a.hopN && a.hopT >= BACA_T) {
      a.wjT = 0
      a.wjN++
      this.parkourAct(a, 1, mv)
    } else a.wjT += dt
    // baca sekmesi (sim sayar): itiş pozu ve parkur hamlesi; değen duvar sekmesi yukarıda zaten itiş saydıysa yinelenmez
    if (p.hop !== a.hopN) {
      a.hopN = p.hop
      a.hopT = 0
      a.flipT0 = -9
      this.parkourAct(a, 2, mv)
      if (a.wjT > 0) {
        a.wjT = 0
        a.wjN++
      }
    } else a.hopT += dt
    a.wall = p.grounded || p.hang ? 0 : p.wallDir
    a.pvy = p.vy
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
    let flowT = Math.min(1.3, (Math.hypot(p.vx, p.vy * 0.6) / PHYS.run) * 1.15)
    if (dashing) {
      mode = 'dash'
      // Kısa Dash kuralında da vuruş, gerilme ve çözülme aynı sırayla tamamlanır.
      a.dashT = a.mode === 'dash' ? a.dashT + dt : Math.min(dt * 0.5, 0.018)
      const [ddx, ddy] = p.dashDir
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
      // corkscrew: the body rolls once about its travel axis (the width squeezes to a sliver, the sprite mirrors on the back half)
      if (a.spin && !this.still) {
        const cs = Math.cos(Math.PI * 2 * e)
        kx *= (cs < 0 ? -1 : 1) * Math.max(0.22, Math.abs(cs))
        pose.twist = (pose.twist ?? 0) + Math.sin(Math.PI * 2 * e) * 0.8
      }
    } else if (hold) {
      mode = 'hold'
      pose = hold.pose
      rot = hold.rot
      pivot = hold.pivot
      dx = hold.dx ?? 0
      dy = hold.dy
      flowT = p.hang === 1 ? 0.15 : hold.moving ? 0.7 : 0.25
      a.swimRot = p.hang ? 0 : hold.rot
      if (p.hang === 2) flowT = Math.min(1, Math.abs(a.cvx) / PHYS.cableMove) * 0.8
    } else if (!p.grounded) {
      // bacada sekerken karşı duvara değilen kısa an duvara yapışma pozuna geçmez (21 Aralık 2026, kullanıcı: "sağ solda üst üste
      // zıplama daha akıcı olsun"): sekişler arasında gövde bir kare duvara dönüp geri çevriliyor, baca parkuru titriyordu.
      // Basmayı bırakıp duvarda kayan yapışır (son sekişten `CHIMNEY_CLING` sn sonra)
      if (p.wallDir !== 0 && p.vy > 0 && a.hopT >= CHIMNEY_CLING) {
        // yüz duvara döner, el ve taban duvara yaslanır (gövde duvardan biraz geri çizilir); kayarken el ve taban
        // duvara sürtünüp titrer, gövde hafifçe sarsılır (saate bağlı)
        mode = 'wall'
        pose = copyPose(a.out, POSES.wall)
        const sl = Math.min(1, p.vy / PHYS.wallSlideMax) * (mv.cling ?? 1)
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
        pose = airPoseInto(a.out, p.vy, this.t, fwd, this.still)
        // Uçuşta güç dikey hızla sürekli değişir. Termalde eller açık, tüy ve
        // Süzülüş'te ivmelenen vuruşların evresi hız değişiminde sıçramaz.
        const soarT = p.lift || p.fly > 0 || p.gliding ? 1 : 0
        a.soar += (soarT - a.soar) * ease(0.09)
        if (a.soar < 0.01 && soarT === 0) a.soar = 0
        if (a.soar > 0) {
          const power = !p.lift && (p.gliding || p.fly > 0) ? smooth01(-p.vy / (p.gliding ? GLIDE.rise : FLIGHT.rise)) : 0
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
        if (a.wjT < 0.32) lerpPoseInto(pose, pose, a.wjN % 2 ? POSES.kick2 : POSES.kick, 1 - smooth01((a.wjT - 0.09) / 0.23))
        // baca parkuru: gidişe yatar, dizler yarı toplanır, sonunda ayaklar karşı duvara uzanır (hareketi azaltta yalnız itiş)
        if (a.hopT < BACA_T && !this.still) {
          const [ang, tuck, reach] = bacaAt(a.hopT, this.bacaTmp)
          lerpPoseInto(pose, pose, TUCK, tuck)
          lerpPoseInto(pose, pose, POSES.wall, reach * 0.8)
          a.hopRot += (ang * (mv.baca ?? 1) - a.hopRot) * ease(0.035)
        } else a.hopRot *= Math.exp(-dt / 0.05)
        if (Math.abs(a.hopRot) > 0.002 && !this.still) {
          rot += a.hopRot
          pivot = DASH_PIVOT
        } else a.hopRot = 0
        // yere yaklaşırken (düşüşte) bacaklar inişe uzanır, kollar öne açılır
        if (p.vy > 60) {
          const reach = 8 + p.vy * 0.1
          const g = this.groundBelow(p)
          if (g < reach) lerpPoseInto(pose, pose, POSES.preland, smooth01(1 - g / reach) * Math.min(1, (p.vy - 60) / 120))
        }
        // yükselişte incelip uzar (kalkışta en çok), hızlı düşüşte hafifçe uzar; tepede (asılı an) yuvarlaklaşır
        const up = Math.max(0, Math.min(1, -p.vy / PHYS.jumpV)) * 0.14
        const down = Math.max(0, Math.min(1, (p.vy - 150) / 150)) * 0.07
        const apex = Math.max(0, 1 - Math.abs(p.vy) / 110)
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
      if (speed > 35 && Math.sign(p.vx) !== p.facing && !p.swim) {
        // fren: eski yöne bakar, geriye yaslanıp kayar
        mode = 'brake'
        pose = POSES.brake
        flip = p.vx < 0
        brake = true
      } else if (speed > 8 || (a.mode === 'run' && a.turnT < T_ALL && !p.swim)) {
        // A reversal passes through |vx| < 8 for a frame or two: stay in the run pose then, otherwise the body flickers
        // run -> idle -> run (cross-fade pops, the stride phase restarts) in the middle of the turn.
        mode = 'run'
        const k = Math.min(1.6, speed / PHYS.run)
        // ilk adım: dururken yakın bacak yerden kalkar; inişte öne uzanan yakın bacağın topuğu değer
        if (a.mode !== 'run') a.ph = a.mode === 'air' || a.mode === 'wall' ? 0.02 : 0.36
        a.ph = (a.ph + (speed * dt) / ((strideLength(k, look?.rs) * mv.stride * HERO_SIZE) / 100)) % 1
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
        // nefes: gövde çok hafif genişleyip uzar (hacim korunur); küçük ekranda da karakter canlı durur
        if (!this.still) {
          const br = Math.sin(this.t * 2.6 + (self ? 0.9 : 2.8)) * 0.012
          kx -= br * 0.7
          ky += br
        }
      }
      // kayma pozu: hızla girer, durunca yumuşakça çözülür (bekleme pozuna karışır)
      const skid0 = a.skid
      a.skid += (skidT - a.skid) * ease(skidT > a.skid ? 0.025 : 0.12)
      // kayma başlarken ön topuğun önünde küçük bir toz (bir kez)
      if (self && skid0 < 0.5 && a.skid >= 0.5) this.addFx({ kind: 'puff', x: p.x + p.w / 2 + p.facing * 4, y: p.y + p.h, life: 0.3, dir: p.facing, size: 1.8, color: this.dustTone() })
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
      const vaultT = mode === 'air' && a.jumped && a.soar === 0 && Math.abs(p.vx) >= 0.7 * PHYS.run && p.vy > -200 && this.bumpUnder(p) ? 1 : 0
      a.vault += (vaultT - a.vault) * ease(vaultT ? 0.035 : 0.07)
      if (a.vault < 0.01 && !vaultT) a.vault = 0
      if (a.vault > 0.01 && mode === 'air') {
        lerpPoseInto(pose, pose, Math.abs(p.vx) >= 0.95 * PHYS.run ? KONG : VAULT, smooth01(a.vault))
        rot += 0.14 * a.vault
        if (!pivot) pivot = DASH_PIVOT
      } else if (mode !== 'air') a.vault = 0
      // wall-run hint: sliding up a wall right after a dash into it (or straight up it)
      const intoWall = Math.abs(a.dashDx) < 0.35 || a.dashDx * p.wallDir > 0
      const wrT = mode === 'air' && p.wallDir !== 0 && p.vy < -25 && a.dashAge < 0.5 && intoWall ? 1 : 0
      a.wr += (wrT - a.wr) * ease(wrT ? 0.03 : 0.08)
      if (a.wr < 0.01 && !wrT) a.wr = 0
      if (a.wr > 0.01 && mode === 'air') {
        a.wrPh = (a.wrPh - (p.vy * dt) / WALLRUN_STEP) % 1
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
          const row = Math.floor((p.y + p.h + 1) / T)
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
    if (mv.flip && !this.still && mode === 'air' && !a.flipped && a.jumped && a.soar === 0 && a.wjT > 0.4 && p.vy > -140 && p.vy < 60 && wantsFlip(p.vx / PHYS.run, -a.jv / PHYS.jumpV, this.groundBelow(p, true))) {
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
    if (!dashing) a.rec = Math.max(0, a.rec - dt * (p.grounded || mode === 'wall' || hold ? 2.8 / Math.max(1, Math.abs(a.recRot) / 0.8) : 1))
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
    // Tutuşta avuçlar ilk kareden itibaren sabit. Bırakınca kutu gövdeye yetişene kadar
    // düşüş kadar pay al, aşağı basarak inen oyuncu yukarı sıçramasın.
    if (p.hang) {
      a.xf = a.xfDur
      a.vflip = flip
      a.turnT = TURN_A + TURN_F + TURN_B
      a.holdDx = dx
      a.holdDy = dy
      a.holdRot = rot
    } else if (a.holdDy || a.holdDx || a.holdRot) {
      a.holdDy = mode === 'air' ? Math.max(0, a.holdDy - (p.vy < 0 ? 160 : p.vy) * dt) : 0
      if (a.holdDy) dy += Math.min(a.holdDy, this.groundBelow(p, true))
      if (mode === 'air' && a.xf < a.xfDur) {
        const remaining = 1 - smooth01((a.xf + dt) / a.xfDur)
        dx += a.holdDx * remaining
        if (a.holdRot) {
          rot += a.holdRot * remaining
          pivot = -CABLE_Y * HERO_SIZE / 100
        }
      } else a.holdDx = a.holdRot = 0
    }
    if (a.xf < a.xfDur) {
      a.xf += dt
      pose = lerpPoseInto(a.tmp, a.from, pose, smooth01(a.xf / a.xfDur))
    }
    // Yön değişimi gövdeyi gerçekten döndürür (14 Aralık 2026, kullanıcı: kâğıt gibi çevriliyordu): önce eski yöne bakarken
    // uzak omuz ve kalça öne gelir (üç çeyrek, `yaw`), sonra bir an önden görünür (`heroTurn` ön görüşü), ardından yeni yönde
    // açılır. Dash anında döner, yalnız açılması görünür; duvarda, suda, tutunmada ve dönen gövdede ön görüş atlanır.
    // Koşarken ani dönüşte ön görüş atlanır (14 Aralık 2026, kullanıcı: "sola gidince dağılacak gibi"): koşu pozundan bir anlık
    // dik ön duruşa geçip geri dönmek gövdeyi kopuk gösteriyordu. Koşuda gövde koşu pozunu bırakmadan yana doğru incelir
    // (uzak omuz öne gelir, kenardan görünür) ve tam o incelikte yeni yöne açılır; ön görüş yalnız yavaşken.
    a.spd = Math.max(Math.abs(p.vx), a.spd - a.spd * ease(0.3))
    const front = !hold && !p.swim && mode !== 'wall' && Math.abs(rot) < 0.05 && a.spd < TURN_FRONT_V
    // reduced motion: the turn squash is much milder (kx stays >= 0.85)
    const narrow = (front ? TURN_K : TURN_K_RUN) * (this.still ? 0.35 : 1)
    // baca sekmesi yönü her basışta çevirir: üç evreli dönüş ve savrulma her sekmede baştan başlayıp gövdeyi titretiyordu
    // (21 Aralık 2026, kullanıcı). Sekmede dash gibi hemen döner, yalnız kısa açılma görünür; yatış görünür açısını korur
    const hopTurn = flip !== a.vflip && a.hopT < 0.06 && !p.grounded
    if (hopTurn) {
      a.vflip = flip
      a.turnT = T_AF + TURN_B * 0.6
      if (mode === 'air') rot -= 2 * a.hopRot
      a.hopRot = -a.hopRot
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
    let frontK = 0
    if (a.turnT < T_AF + TURN_B) {
      if (a.turnT < TURN_A && flip === a.vflip) a.turnT = T_AF + TURN_B * (1 - a.turnT / TURN_A)
      a.turnT += dt
      if (a.turnT < TURN_A) {
        yaw = smooth01(a.turnT / TURN_A)
        kx *= 1 - narrow * yaw
      } else if (a.turnT < T_AF && front) {
        // önden: dar başlar, ortada tam genişlik, dar biter
        frontK = 0.8 + 0.2 * Math.sin(Math.PI * (a.turnT - TURN_A) / TURN_F)
      } else {
        if (a.turnT < T_AF) a.turnT = T_AF
        a.vflip = flip
        yaw = 1 - smooth01((a.turnT - T_AF) / TURN_B)
        kx *= 1 - narrow * yaw
      }
    } else a.vflip = flip
    flip = a.vflip
    if (a.fxYaw > yaw && frontK === 0) yaw = a.fxYaw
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
    const restT = mode === 'idle' && a.idleT > 0.35 && !hold && !this.still && !pose.play ? REST_YAW : 0
    a.rest += (restT - a.rest) * ease(restT > a.rest ? 0.3 : 0.08)
    if (a.rest > yaw) {
      kx *= 1 - TURN_K * 0.5 * (a.rest - yaw)
      yaw = a.rest
    }
    // dönüş yayı (sönümlü, kapalı adımlarla; kare hızından bağımsız)
    for (let n = 0, h = dt / 3; n < 3; n++) {
      a.tsv += (-TURN_W * TURN_W * a.tsp - 2 * TURN_Z * TURN_W * a.tsv) * h
      a.tsp += a.tsv * h
    }
    if (this.still) a.tsp = a.tsv = 0
    // Spine-like turn chain: head leads, chest follows the timeline above, hips trail; arms and tail settle on springs
    stepChain(a.chain, dt, a.vflip ? -1 : 1, yaw, frontK > 0, front, a.turnT, narrow, a.tsp, this.still)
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
    a.lift += ((pose.lift ?? 0) - a.lift) * ease(0.09)
    a.hair += ((pose.hair ?? 0) - a.hair) * ease(0.07)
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
    // Çok erken kesilen hamle de ekranda görülen son pozdan açılır.
    if (dashing) copyPose(a.recPose, a.out)
    pose = a.out
    const moving = hold ? hold.moving : Math.abs(p.vx) > 40 || !p.grounded
    return { pose, rot, pivot, dx, dy, flip, kx, ky, moving, flow: a.flow + Math.abs(a.chain.tq) * 0.9, brake, yaw, frontK, chain: a.chain }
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

  /** İniş pozu ve toz yalnız basılacak yüzeyde. Takla içinse tehlikeye kadar olan boşluğu ölç. */
  private groundBelow(p: Player, clearance = false): number {
    const w = this.world
    if (!w || (!clearance && (p.swim || p.lift))) return 99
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
        this.addFx({ kind: 'puff', x: p.x + p.w / 2, y: p.y + p.h, life: 0.25, dir: p.facing, size: 2.1, color: this.dustTone() })
      return
    }
    const cx = p.x + p.w / 2
    const cy = p.y + p.h / 2
    const [dx, dy] = p.dashDir
    if (path === this.dashTrail) this.kick = { t: this.t, dx, dy }
    const tint = scarf ?? LOOKS[look].scarf
    this.addFx({ kind: 'ring', x: cx - dx * 3, y: cy - dy * 3, life: 0.2, dir: 0, size: 9, color: rgbOf(tint) })
    if (!p.swim && (p.grounded || this.groundBelow(p) < 2))
      this.addFx({ kind: 'puff', x: cx - dx * 5, y: p.y + p.h, life: 0.36, dir: dx < 0 ? 1 : -1, size: 3.2, color: this.dustTone() })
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
    this.heroes.push({ look: this.partnerLook, pose: m.pose, x: q.x + q.w / 2 + m.dx, y: q.y + q.h + m.dy, flip: m.flip, alpha: 1, ghost: false, moving: m.moving, sx: m.kx, sy: m.ky, rot: m.rot, pivot: m.pivot, flow: m.flow, scarf: spent ? '#7f8ca8' : this.partnerScarf?.color, scarfS: spent ? '#5a6680' : this.partnerScarf?.shade, acc: this.partnerAcc, rim: 'partner', yaw: m.yaw, front: m.frontK, chain: m.chain })
  }

  private drawPlayer(w: World, dt: number) {
    const p = w.player
    const look = this.character.id
    // sert iniş için düşüş hızı izlenir (bekleme süresi heroAnim'de: duruşun canlı hareketleri onunla başlar)
    if (!p.grounded) this.airVy = Math.max(this.airVy, p.vy)
    const m = p.dead ? null : this.heroAnim(p, true)
    // nitro alev izi: koştukça ayakların arkasından turuncu kıvılcım (mesafeye göre, kare hızından bağımsız)
    // Hızlı Koşu kuralında aynı iz seyrek ve serin: yalnız hızın normal koşuyu geçtiği anlarda, açık esinti çizgileri
    const fast = p.nitro <= 0 && !!w.level.fastRun && Math.abs(p.vx) > PHYS.run + 4
    if (!this.still && (p.nitro > 0 || fast) && !p.dead && Math.abs(p.vx) > 20) {
      const at = this.nitroAt
      if (!at || Math.hypot(p.x - at[0], p.y - at[1]) >= (fast ? 9 : 5)) {
        const n = (this.streakN = (this.streakN + 1) % 6)
        const back = -Math.sign(p.vx)
        if (fast) this.particles.push({ x: p.x + p.w / 2 + back * 6, y: p.y + p.h - 5 - (n % 3) * 4, vx: back * 55, vy: -4, life: 0.24, max: 0.24, color: n % 2 ? 'rgba(235,248,255,0.8)' : 'rgba(170,225,255,0.75)', size: 1, grav: 0 })
        else this.particles.push({ x: p.x + p.w / 2 + back * 5, y: p.y + p.h - 4 - (n % 3) * 3, vx: back * 40, vy: -18 - (n % 2) * 14, life: 0.3, max: 0.3, color: n % 3 === 0 ? '#ffe27a' : '#ff9a3c', size: n % 2 ? 1 : 2, grav: -40 })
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
    // dash hakkı bitince atkı soluklaşır: ne zaman yeniden dash atabileceğin görünür
    const spent = !w.dashReady(p)
    this.heroes.push({ look, pose, x: footX + m.dx, y: footY + m.dy, flip: m.flip, alpha: 1, ghost: false, moving: m.moving, sx: m.kx, sy: m.ky, scarf: spent ? '#7f8ca8' : this.scarf?.color, scarfS: spent ? '#5a6680' : this.scarf?.shade, acc: this.accessory, rot: m.rot, pivot: m.pivot, flow: m.flow, rim: 'light', yaw: m.yaw, front: m.frontK, chain: m.chain })

    this.petTimer = Math.max(0, this.petTimer - dt)
    // koşu tozu ve duvar kayma kıvılcımı
    this.dustTimer -= dt
    if (!this.still && this.dustTimer <= 0) {
      if (m.brake) {
        // fren tozu: kayan ayağın önünden, kayış yönüne savrulur
        const d = Math.sign(p.vx)
        this.particles.push({ x: footX + d * 5, y: footY - 1, vx: d * (30 + (this.streakN = (this.streakN + 1) % 6) * 6), vy: -22, life: 0.3, max: 0.3, color: 'rgba(230,220,200,0.75)', size: this.streakN % 2 ? 1 : 2, grav: 60 })
        this.dustTimer = 0.035
      } else if (p.grounded && Math.abs(p.vx) > 60) {
        // the step kicks up what the ground is made of: snow powder, wet-stone droplets, grass blades, plain dust elsewhere
        const kick = this.groundKick(w, footX, footY, p.onWet)
        this.particles.push({ x: footX - p.facing * 5, y: footY - 1, vx: -p.facing * 20, vy: kick.vy, life: kick.life, max: kick.life, color: kick.color, size: kick.size, grav: kick.grav })
        if (p.onWet) this.addFx({ kind: 'ripple', x: footX - p.facing * 3, y: footY - 0.5, life: 0.38, dir: 0, size: 4.5, color: '205,232,250' })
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
      rect(b, pt.x, pt.y, pt.size, pt.size, pt.color)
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
      const age = 0.9 - pp.life
      const grow = Math.min(1, age / 0.12)
      const size = Math.round(sc * (pp.big ? 6 : 4.5) * (0.6 + 0.4 * grow + (age < 0.18 ? 0.15 * Math.sin((age / 0.18) * Math.PI) : 0)))
      const hero = pp.follow
      if (hero?.dead) continue
      const x = ((hero ? hero.x + hero.w * 0.5 : pp.x) - cx) * sc
      const y = ((hero ? hero.y - 25 : pp.y - age * 16) - cy) * sc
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

  /** Dünya koordinatındaki etiketler net görünsün diye ana tuvalde çizilir */
  private drawLabels(w: World, cx: number, cy: number) {
    const c = this.ctx
    const sc = this.scale
    const e = w.exit
    const next = NEXT_CITY[w.level.city]
    const ex = (e.x + T / 2 - cx) * sc
    const ey = (e.y + e.h - 46 - cy) * sc
    this.drawPops(c, cx, cy, sc)
    if (w.warp) this.sign(c, (w.warp.x + T / 2 - cx) * sc, (w.warp.y + w.warp.h - 48 - cy) * sc, sc, this.lang === 'en' ? 'TOWN SQUARE →' : 'MEYDAN →', '#8e2630')
    this.sign(c, ex, ey, sc, next ? `${next} →` : this.lang === 'en' ? 'LAST STOP' : 'SON DURAK', '#1d4f91')
    this.drawDialog(w, cx, cy)
  }

  /** Konuşma baloncuğu: kişinin (ya da tabelanın) üstünde, kuyruğu ona dönük; yazı daktilo gibi akar. */
  private drawDialog(w: World, cx: number, cy: number) {
    const d = this.dialog
    const since = Math.min(0.1, Math.max(0, this.t - this.dlgLast))
    this.dlgLast = this.t
    if (!d) {
      this.dlgKey = ''
      this.dlgWait = 0
      return
    }
    const sc = this.scale
    // çapa: konuşan kişinin başı ya da tabelanın tepesi; yanından ayrılınca baloncuk kalkar
    let ax: number
    let ay: number
    let look: Look | null = null
    if (d.kind === 'npc') {
      const n = w.npcs.find((q) => q.index === w.nearNpc)
      if (!n) return
      look = w.level.npcs[w.nearNpc]?.look ?? 'amca'
      ax = n.x + T / 2
      ay = n.y + T - NPC_SIZE - 3
    } else {
      const s = w.signs.find((q) => q.index === w.nearSign)
      if (!s) return
      ax = s.x + T / 2
      ay = s.y - 1
      // tabela hemen açılmaz: koşarak geçene hiç, okunmuşu yalnız yanında bekleyene; boss uyanıkken susar (`signGate.ts`)
      const key = `sign:${d.text}`
      if (key !== this.dlgKey) {
        this.dlgKey = key
        this.dlgWait = 0
        this.dlgAt = Infinity
      }
      const bs = w.boss?.state
      const bossAwake = !!bs && bs !== 'sleep' && bs !== 'down'
      if (this.dlgAt === Infinity || bossAwake) {
        const p = w.player
        const g = signGate(this.dlgWait, since, { seen: this.readSigns.has(d.text), grounded: p.grounded, vx: p.vx, bossAwake })
        this.dlgWait = g.wait
        if (!g.open) {
          this.dlgAt = Infinity
          return
        }
        this.dlgAt = this.t
        this.readSigns.add(d.text)
      }
    }
    // baloncuk karakterin başına da binmesin: ikisinin de üstünde açılır
    const sign0 = d.kind === 'sign'
    const heroTop = w.player.y + w.player.h - HERO_SIZE - 3
    const lift = Math.max(0, ay - heroTop)
    ay = Math.min(ay, heroTop)
    const key = `${d.kind}:${d.text}`
    if (key !== this.dlgKey && !sign0) {
      this.dlgKey = key
      this.dlgAt = this.t
    }
    const c = this.ctx
    const u = Math.max(0.75, this.dpr)
    const W = this.canvas.width
    const small = this.canvas.height / u < 520 || this.canvas.width / u < 500
    // okunaklı: gövde 13/15 px, satır aralığı geniş, satır en çok ~42 harf
    const size = Math.round((small ? 14 : 16) * u)
    const nameSize = Math.round((small ? 11.5 : 13) * u)
    const pad = Math.round((small ? 10 : 13) * u)
    const lh = Math.round(size * 1.4)
    const maxW = Math.min(W - 24 * u, (small ? 290 : 400) * u)
    const body = `500 ${size}px ${this.textFont()}`
    const bold = `700 ${size}px ${this.textFont()}`
    const sign = d.kind === 'sign'
    const loc = this.lang === 'en' ? 'en' : 'tr'
    // şehir insanının balonunda solda küçük vesikalık: kimin konuştuğu ilk bakışta belli (26 Kasım 2026)
    const pw = look ? Math.round((small ? 40 : 50) * u) : 0
    const ox = pw ? pw + Math.round(10 * u) : 0
    // Satır düzeni ve her kelimenin genişliği söz ile yazı ölçüsü değişmedikçe aynıdır: bir kez ölçülür. Her karede kelime kelime
    // `measureText` (yazı tipi değiştirip) yüzlerce çağrı yapıyordu, balon açıkken kare başına 5-14 ms (18 Aralık 2026 profili).
    // Yazı tipi yüklenirken ölçü değişir: anahtara `document.fonts.status` girer, yüklenince bir kez yeniden ölçülür.
    const lkey = `${d.kind}|${d.text}|${d.name ?? ''}|${pw}|${size}|${nameSize}|${pad}|${maxW}|${loc}|${this.textFont()}|${this.popFont()}|${document.fonts?.status ?? ''}`
    let L = this.dlgLayout
    if (!L || L.key !== lkey) {
      // tabela: cümle cümle maddeler; yapılacak eylem (iki noktadan sonrası, ünlemle biten cümle) kalın ve renkli.
      // Uzun boss tabelası tek paragraf hâlinde okunmuyordu (25 Kasım 2026)
      // noktalı virgülle ayrılan adım kendi cümlesi olur: büyük harfle başlar, noktayla biter
      const paras = sign
        ? d.text
            .split(/(?<=[.;!?])\s+/)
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
      L = this.dlgLayout = { key: lkey, lines, bullets, indent, title, iconW, titleW, paraGap, bw, head, bh, total: lines.reduce((a, l) => a + l.n, 0) }
    }
    const { lines, bullets, indent, title, iconW, titleW, paraGap, bw, head, bh, total } = L
    const tail = Math.round(8 * u)
    const tipX = (ax - cx) * sc
    const tipY = (ay - cy) * sc
    // kuyruk konuşana dek uzar (tabela alçaksa karakterin yanından iner)
    const reach = lift * sc
    // karakterin ekrandaki kutusu (baş dahil): baloncuk buna hiçbir durumda binmez
    const pl = w.player
    const hero = { x0: (pl.x - 4 - cx) * sc, x1: (pl.x + pl.w + 4 - cx) * sc, y0: (pl.y + pl.h - HERO_SIZE - 4 - cy) * sc, y1: (pl.y + pl.h - cy) * sc }
    const [bx, by] = placeBubble({ tipX, tipY, bw, bh, tail, W, H: this.canvas.height, top: 64 * u, edge: 12 * u, gap: 8 * u }, hero)
    // yumuşak açılış: 0,3 sn'de belirir (eskisi 0,16 sn'de birden çıkıyordu)
    const k0 = Math.min(1, (this.t - this.dlgAt) / 0.3)
    const k = k0 * k0 * (3 - 2 * k0)
    // daktilo: saniyede ~130 harf; kutu yazılan satır kadar büyür (genişlik baştan tam: titremez, boş kâğıt kalmaz)
    const typed = Math.floor((this.t - this.dlgAt) * 130)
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
    c.translate(0, (1 - k) * 6 * u)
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
          this.dlgFace = { key: pk, cv, art: loadArt('yolcu/' + look) }
        }
        // Ağ ve çözme beklenmeden önce vektör yüz görünür. Kalıcı tuval yalnız bir kere güncellenir.
        const face = this.dlgFace
        if (face.art?.ready) {
          const g = face.cv.getContext('2d')!
          g.clearRect(0, 0, pw, pw)
          g.save()
          g.beginPath()
          g.roundRect(0, 0, pw, pw, 6 * u)
          g.clip()
          g.drawImage(face.art.image, 0, 0, pw, pw)
          g.restore()
          face.art = null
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
    let left = typed
    let step = 0
    for (const l of lines) {
      if (left <= 0) break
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
        if (left <= 0) break
        const part = q.w.slice(0, left)
        c.font = q.hi ? bold : body
        c.fillStyle = q.hi ? (sign ? '#ffd36a' : '#9a3e22') : sign ? '#fbf3e4' : '#221a28'
        c.fillText(part, x, y)
        this.caretX = x + (part.length === q.w.length ? q.wn : c.measureText(part).width) + 1
        x += q.ww
        left -= q.w.length + 1
      }
      y += lh
    }
    // yazı akarken satır sonunda yanıp sönen imleç (söz bitince kalkar)
    if (typed < total && Math.floor(this.t * 4) % 2 === 0) {
      c.fillStyle = sign ? '#ffd36a' : '#9a3e22'
      c.fillRect(this.caretX, y - lh + size * 0.1, Math.max(1.5, 2 * u), size * 0.9)
    }
    c.restore()
  }

  /** konuşma balonundaki vesikalığın önbelleği ve imlecin son yeri */
  private dlgFace: { key: string; cv: HTMLCanvasElement; art: ReturnType<typeof loadArt> } | null = null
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

  /** Yol tabelası: renkli levha, beyaz çerçeve, ortalanmış yazı. */
  private sign(c: Ctx, x: number, y: number, sc: number, label: string, color: string) {
    if (x < -200 || x > this.canvas.width + 200) return
    c.font = `700 ${Math.round(sc * 5)}px ui-monospace, monospace`
    const tw = c.measureText(label).width
    const pad = sc * 3
    c.fillStyle = color
    c.fillRect(x - tw / 2 - pad, y - sc * 6, tw + pad * 2, sc * 9)
    c.strokeStyle = '#f4f4f4'
    c.lineWidth = Math.max(1, sc * 0.6)
    c.strokeRect(x - tw / 2 - pad + sc, y - sc * 5, tw + pad * 2 - sc * 2, sc * 7)
    c.fillStyle = '#ffffff'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(label, x, y - sc * 1.5)
  }
}

/**
 * Konuşma baloncuğunun yeri (ekran pikseli): önce konuşanın üstüne (kuyruğu ona dönük), ekrandan ve üstteki HUD'dan
 * taşmadan. Böyle yerleşince karakterin kutusuyla çakışıyorsa (yukarıda yer yok) karakterin yanına, boş tarafa geçer.
 */
/** iç mekân bölümünde gök (ve bulut) görünmez */
function w0Indoor(w: World) {
  return !!w.level.indoor
}

export function placeBubble(
  o: { tipX: number; tipY: number; bw: number; bh: number; tail: number; W: number; H: number; top: number; edge: number; gap: number },
  hero: { x0: number; y0: number; x1: number; y1: number },
): [number, number] {
  const clampX = (x: number) => Math.max(o.edge, Math.min(o.W - o.bw - o.edge, x))
  let bx = clampX(o.tipX - o.bw * 0.4)
  let by = Math.max(o.top, o.tipY - o.tail - o.bh)
  const hits = (x: number, y: number) => x < hero.x1 && x + o.bw > hero.x0 && y < hero.y1 && y + o.bh > hero.y0
  if (hits(bx, by)) {
    // yanına: sağda yer varsa sağa, yoksa sola; baş hizasında
    const right = o.W - o.edge - (hero.x1 + o.gap)
    bx = right >= o.bw ? hero.x1 + o.gap : clampX(hero.x0 - o.gap - o.bw)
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
export function surfaceLayout(cssW: number, cssH: number, deviceDpr: number, zoom = 1) {
  const portrait = cssH > cssW
  const layout = (d: number) => {
    const w = Math.round(cssW * d)
    const h = Math.round(cssH * d)
    const target = portrait ? Math.min(w / (13 * T), h / (21 * T)) : Math.min(w / (21 * T), h / (13 * T))
    const z = target * zoom
    return { dpr: d, w, h, base: Math.max(1, portrait ? Math.floor(z) : Math.round(z)) }
  }
  const fit = layout(Math.max(1, Math.min(deviceDpr, Math.sqrt(PIXEL_BUDGET / Math.max(1, cssW * cssH)))))
  const snap = layout(backingDpr(cssW, cssH, deviceDpr))
  const sameView = Math.abs(snap.w / snap.base / (fit.w / fit.base) - 1) <= 0.03 &&
    Math.abs(snap.h / snap.base / (fit.h / fit.base) - 1) <= 0.03
  return snap.dpr !== fit.dpr && !sameView ? fit : snap
}

export function backingDpr(cssW: number, cssH: number, deviceDpr: number) {
  const area = Math.max(1, cssW * cssH)
  const fit = Math.max(1, Math.min(deviceDpr, Math.sqrt(PIXEL_BUDGET / area)))
  if (fit >= deviceDpr) return fit
  for (let k = 2; deviceDpr / k >= 1; k++) {
    const d = deviceDpr / k
    if (d * d * area <= PIXEL_BUDGET) return d * d * area >= PIXEL_BUDGET * 0.4 ? d : fit
  }
  return fit
}

/** Ayaklar 12×14 çarpışma kutusunun tabanında kalır. İki karoluk açıklığın yüksekliği 32. */
const HERO_SIZE = 31

/** Makarada avuçlar birbirine yakın, iki diz de kalkıştaki zeminin üzerinde kalacak kadar kırık. */
const KITE_GRIP: Pose = {
  arms: [[-158, 156], [158, -156]], reach: [1.32, 1.32], legs: [[8, 66], [40, 80]],
  head: -0.12, hair: 0.55, lift: 0.18,
}
const KITE_REACH = -handPos(KITE_GRIP)[0].y * HERO_SIZE / 100
/** swinging rope: leg targets for the forward half (legs reach out) and the back half (legs tucked behind) of the swing */
const SWING_REACH: [[number, number], [number, number]] = [[34, 14], [48, 22]]
const SWING_TUCK: [[number, number], [number, number]] = [[-18, 76], [-4, 96]]

/** yatay çarpan: 30 Kasım 2026'da 1,14'ten 1'e (kullanıcı: karakter inceltilsin) */
const HERO_WIDE = 1

/** şehir insanları oyuncudan bir tık kısa */
const NPC_SIZE = 27

/** konuşma baloncuğunun ölçülmüş düzeni: kelime genişlikleri (`ww` boşluklu, `wn` boşluksuz) bir kez hesaplanır */
interface DlgLine { words: { w: string; hi: boolean; ww: number; wn: number }[]; first: boolean; gap: boolean; n: number }
interface DlgLayout { key: string; lines: DlgLine[]; bullets: boolean; indent: number; title: string | undefined; iconW: number; titleW: number; paraGap: number; bw: number; head: number; bh: number; total: number }

/**
 * Oyuncu (ve Co-op ortağı) çevreden ayrılsın diye silüetin çevresine ince açık hat, dışına yumuşak koyu gölge çizilir
 * (30 Kasım 2026, kullanıcı: karakter çevreden belirgin olsun). Şehir insanlarında yoktur: kim oynanıyor tek bakışta okunur.
 * Ara tuvalde silüetin kaydırılmış kopyaları (`paintRim`); `filter` ve `shadowBlur` yok
 */
/** Duran şehir insanının en çok bu aralıkla tazelenmesi (sn) ve bir karede en çok kaç insanın yeniden boyanacağı */
const NPC_REFRESH = { rich: 1 / 20, basic: 1 / 12 }
const NPC_REPAINTS = 1
const RIM = { light: '#ffe9b4', partner: '#aeffef', lightA: 0.6, dark: '#190f25', darkA: 0.3, w: 0.42 }
/**
 * Açık hat yalnız ışığın geldiği yandadır (sol üst): eskiden dört yöne eşit basılıyordu, karakter kâğıttan kesilmiş çıkartma
 * gibi duruyordu (14 Aralık 2026, kullanıcı: "karakter kâğıt gibi durmasın"). Tek yanlı kenar ışığı hacim okutur, sağ alttaki koyu
 * ayrım gölgesiyle karakter çevreden yine ayrılır. Kopya sayısı da bir az.
 */
const RIM_SIDE: [number, number][] = [[-1, 0], [0, -1], [-0.7, -0.7]]
// Koyu ayrım her yönde eşit ve soluk bir hale: tek yöne kayınca (sağ alt) karakter karton kalınlığında bir kesik gibi okunuyordu
const RIM_DIAG: [number, number][] = [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]

interface HeroDraw {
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
  /** atkının savrulması (0 sarkık .. 1,4 dash), gecikmeli izler */
  flow?: number
  /** şehir insanının sırası: duran insan önbellekten basılır (`drawCached`) */
  cache?: number
  /** oynanan karakter: açık kenar hattıyla çizilir (`RIM`) */
  rim?: 'light' | 'partner'
  /** dönüşte üç çeyrek (0 yan .. 1 yüzü bize dönük); `front` > 0 ise o genişlikte önden çizilir (`heroTurn`) */
  yaw?: number
  front?: number
  /** spine-like turn chain of this hero (heroAnim state, rewritten every frame) */
  chain?: TurnChain
}

/** oyuncu başına çizim durumu (render.ts heroAnim): gecikmeler, sarkaç, dash toparlanması, iniş sertliği */
interface HeroAnim {
  /** progress (0..1 of the first turn phase) of the early turn while braking against the old direction */
  brk: number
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
  /** teleferikte sarkaç açısı (dünya, saat yönü +) ve açısal hızı */
  ang: number
  angV: number
  /** teleferikte ilerleme hızı (konumdan; teleferik vx yazmaz) */
  cvx: number
  /** Tutamak ve kutu arasındaki fark, bırakınca yumuşakça kapanır. */
  holdDx: number
  holdDy: number
  holdRot: number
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
  /** son görülen baca sekmesi sayacı ve hamlenin başından beri geçen süre */
  hopN: number
  hopT: number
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
  /** turn chain (game/turnChain.ts): head, chest and hip azimuths, lagged arm yaw and the arm and tail springs */
  chain: TurnChain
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
  wr: number
  wrPh: number
  edge: number
  edgeSide: number
  push: number
  ride: number
  fxPose: Pose
}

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
const TURN_K = 0.22
/** koşarken dönüşte (ön görüş yok) gövdenin kenardan görünene dek incelmesi ve ön görüşün üst hız sınırı (px/sn) */
const TURN_K_RUN = 0.38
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
const HEAD_W = 8.5
const HEAD_Z = 0.4
const HEAD_LAG = 0.9
/** şehir insanının önden görünerek dönüşü (sn) */
const NPC_TURN = 0.13
/** beklerken üç çeyrek dönüş (yaw) */
const REST_YAW = 0.42
/** dash'in ardından gövdenin toparlanma süresi (sn) */
const DASH_RECOVER = 0.2
/** dash ve toparlanmada gövdenin döndüğü nokta: ayak tabanından yukarı (dünya px) */
const DASH_PIVOT = HERO_SIZE / 2

interface Pop {
  follow?: Player
  x: number
  y: number
  text: string
  color: string
  life: number
  big: boolean
}

/** Renkli blokların şehre özgü kılığı: mantık aynı (plaka rengi değiştirir), görüntü şehre göre */
/** haritanın tepesine dayanınca göğe dek süren (çizilen) değişken karolar: sim'de o an katıysa göğe kadar katıdır */
const SKY_PILLAR = new Set<number>([BLOCK_A, BLOCK_B, RHYTHM_A, RHYTHM_B, DOOR, BOSS_GATE])
const SWITCH_SKIN: Partial<Record<CityKey, 'shadow' | 'daynight'>> = { bursa: 'shadow', van: 'daynight', cusco: 'daynight' }

/** hayalet atkısı: soluk, gri-mavi (filtre yerine) */
const GHOST_SCARF = '#aab6cc'
const GHOST_SCARF_SHADE = '#7f8ca8'

const NEXT_CITY: Record<CityKey, string | null> = {
  istanbul: 'EDİRNE',
  edirne: 'KOCAELİ',
  kocaeli: 'BURSA',
  bursa: 'ESKİŞEHİR',
  eskisehir: 'ÇANAKKALE',
  canakkale: 'İZMİR',
  izmir: 'ANTALYA',
  antalya: 'ANKARA',
  ankara: 'KONYA',
  konya: 'NEVŞEHİR',
  nevsehir: 'KAYSERİ',
  kayseri: 'ADANA',
  adana: 'HATAY',
  hatay: 'GAZİANTEP',
  gaziantep: 'ŞANLIURFA',
  sanliurfa: 'DİYARBAKIR',
  diyarbakir: 'MARDİN',
  mardin: 'MALATYA',
  malatya: 'ÇORUM',
  corum: 'SİNOP',
  sinop: 'ORDU',
  ordu: 'TRABZON',
  trabzon: 'SİVAS',
  sivas: 'VAN',
  van: 'ERZURUM',
  erzurum: 'ARDAHAN',
  ardahan: 'AMASYA',
  amasya: 'MUĞLA',
  mugla: 'BAYBURT',
  bayburt: 'RİZE',
  rize: 'ARTVİN',
  artvin: 'KARS',
  kars: 'BİTLİS',
  bitlis: 'AĞRI',
  agri: 'GİRESUN',
  giresun: 'TOKAT',
  tokat: 'DENİZLİ',
  denizli: 'ZONGULDAK',
  zonguldak: 'MERSİN',
  mersin: 'KARABÜK',
  karabuk: 'AYDIN',
  aydin: 'BALIKESİR',
  balikesir: 'ELAZIĞ',
  elazig: 'AFYON',
  afyon: 'BİNGÖL',
  bingol: 'ADIYAMAN',
  adiyaman: 'KASTAMONU',
  kastamonu: 'KÜTAHYA',
  kutahya: 'SAMSUN',
  samsun: 'ISPARTA',
  isparta: 'KAHRAMANMARAŞ',
  kahramanmaras: 'MANİSA',
  manisa: 'BOLU',
  bolu: 'ERZİNCAN',
  erzincan: 'TEKİRDAĞ',
  tekirdag: 'GÜMÜŞHANE',
  gumushane: 'TUNCELİ',
  tunceli: 'BURDUR',
  burdur: 'AKSARAY',
  aksaray: 'HAKKARİ',
  hakkari: 'SAKARYA',
  sakarya: 'UŞAK',
  usak: 'NİĞDE',
  nigde: 'SİİRT',
  siirt: 'KIRKLARELİ',
  kirklareli: 'YOZGAT',
  yozgat: 'KARAMAN',
  karaman: 'BATMAN',
  batman: 'BİLECİK',
  bilecik: 'ÇANKIRI',
  cankiri: 'IĞDIR',
  igdir: 'OSMANİYE',
  osmaniye: 'DÜZCE',
  duzce: 'KIRŞEHİR',
  kirsehir: 'MUŞ',
  mus: 'KİLİS',
  kilis: 'YALOVA',
  yalova: 'BARTIN',
  bartin: 'KIRIKKALE',
  kirikkale: 'ŞIRNAK',
  sirnak: null,
  atina: 'ROMA',
  roma: 'PARİS',
  paris: 'AMSTERDAM',
  amsterdam: 'PRAG',
  prag: 'VİYANA',
  viyana: 'BARSELONA',
  barselona: 'LİZBON',
  lizbon: 'LONDRA',
  londra: 'BERLİN',
  berlin: 'VENEDİK',
  venedik: 'BUDAPEŞTE',
  budapeste: 'REYKJAVİK',
  reykjavik: 'EDİNBURGH',
  edinburgh: 'KOPENHAG',
  kopenhag: 'DUBROVNİK',
  dubrovnik: 'SEVİLLA',
  sevilla: 'KRAKOV',
  krakov: 'FLORANSA',
  floransa: 'SALZBURG',
  salzburg: 'BERGEN',
  bergen: 'PORTO',
  porto: null,
  newyork: 'MEKSİKO',
  meksiko: 'HAVANA',
  havana: 'RİO DE JANEİRO',
  rio: 'BUENOS AİRES',
  buenosaires: 'CUSCO',
  cusco: 'SAN FRANCİSCO',
  sanfrancisco: 'CHICAGO',
  chicago: 'NEW ORLEANS',
  neworleans: 'HONOLULU',
  honolulu: 'QUÉBEC',
  quebec: 'CARTAGENA',
  cartagena: 'VALPARAÍSO',
  valparaiso: 'MONTEVİDEO',
  montevideo: 'OAXACA',
  oaxaca: 'VANCOUVER',
  vancouver: null,
  tokyo: 'KYOTO',
  kyoto: 'SEUL',
  seul: 'PEKİN',
  pekin: 'BANGKOK',
  bangkok: 'SEMERKANT',
  semerkant: 'JAİPUR',
  jaipur: 'HONG KONG',
  hongkong: 'SİNGAPUR',
  singapur: 'KATHMANDU',
  kathmandu: 'PETRA',
  petra: 'HANOİ',
  hanoi: 'İSFAHAN',
  isfahan: 'DUBAİ',
  dubai: 'ŞANGHAY',
  sanghay: 'VARANASİ',
  varanasi: 'TAİPEİ',
  taipei: null,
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

function lighten(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.min(255, ((n >> 16) & 255) + 40)
  const g = Math.min(255, ((n >> 8) & 255) + 40)
  const b = Math.min(255, (n & 255) + 40)
  return `rgb(${r},${g},${b})`
}

/** karo koordinatından sabit desen sayısı (gelgit dibinin çakılı, kabuğu, yosunu) */
function tideHash(a: number, b: number) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return (h ^ (h >>> 16)) >>> 0
}

/** tabela yazısı için 3×7 piksel harfler (üstte iki satır nokta/şapka payı) */
const PIX_FONT: Record<string, string[]> = {
  A: ['...', '...', '###', '#.#', '###', '#.#', '#.#'],
  Ç: ['...', '...', '###', '#..', '#..', '###', '.#.'],
  I: ['...', '...', '###', '.#.', '.#.', '.#.', '###'],
  K: ['...', '...', '#.#', '##.', '#..', '##.', '#.#'],
  B: ['...', '...', '##.', '#.#', '##.', '#.#', '##.'],
  Ü: ['...', '#.#', '...', '#.#', '#.#', '#.#', '###'],
  F: ['...', '...', '###', '#..', '##.', '#..', '#..'],
  E: ['...', '...', '###', '#..', '##.', '#..', '###'],
}

/** havuz teyzesinin çığlık sözleri [TR, EN]: görünce bağırıp havlu fırlatırken (komik, kısa; balonda okunur) */
const AUNT_SHOUT: [string, string][] = [
  ['Aaaa! Bakma!', 'Eeek! Don’t look!'],
  ['Bizi dikizleme!', 'Stop peeking at us!'],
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
export const FLAG_W = 17
export const FLAG_H = 11
/** kumaşta (cu, cv) merkezli, dünya pikseli yarıçaplı daire */
const dot = (u: number, v: number, cu: number, cv: number, r: number) => ((u - cu) * FLAG_W) ** 2 + ((v - cv) * FLAG_H) ** 2 < r * r
const tri = (a: string, b: string, c: string) => (t: number) => (t < 1 / 3 ? a : t < 2 / 3 ? b : c)
export const COUNTRY_FLAG: Record<string, (u: number, v: number) => string> = {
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
  Küba: (u, v) => (dot(u, v, 0.15, 0.5, 1.1) ? '#f4f5f0' : u < 0.45 * (1 - Math.abs(v - 0.5) * 2) ? '#cf142b' : Math.floor(v * 5) % 2 ? '#f4f5f0' : '#002a8f'),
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
