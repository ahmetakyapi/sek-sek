/**
 * Hile önleme (sunucu): bir koşunun süresi ve hayaleti fiziğe sığıyor mu. Saf işlevler; skor ve hayalet uçları kullanır,
 * tests/antiCheat.test.ts kanıtlar (her şehrin çözücü süresi alt sınırın üstünde: gerçek oyuncu reddedilmez).
 *
 * Alt sınır: oyuncu yatayda hiçbir anda dash hızını (PHYS.dashSpeed) geçemez. Dash sırasında platform taşımaz,
 * yürürken en hızlı platform (sema halkası ~43 px/sn) ve rüzgâr eklense de dash hızının altında kalınır. Bölüm
 * başlangıçtan meydan kapısına (@) ve varıştan (&) çıkışa yatay mesafe ister; bu mesafeyi dash hızıyla kesintisiz
 * koşmak bile bu kadar sürer. Üstüne güvenlik payı (SAFETY): boss, bekleme ve tırmanış hiç sayılmaz.
 * Kuralsız tam şehirde ölçülmüş çözücü süresinin yarısı daha sıkı bir sınırdır (`cityFloorMs`).
 */
import { GHOST_HZ } from '@/game/ghost'
import { UMBRELLA } from '@/game/marvels'
import { RAIL, VANE } from '@/game/wonders'
import { ALL_CHALLENGES, challengeLevel } from '@/game/challenges'
import { gunlukParkur } from '@/game/dailyCourses'
import { ALL_LEVELS, LEVELS, FIRST_BOOK } from '@/game/levels'
import { FLOOR_TIME, SOLVER_TIME } from '@/game/medals'
import { PHYS, World } from '@/game/sim'
import { T, type LevelDef } from '@/game/types'
import { dailyMini, dailyRun, tournamentV2 } from './extras'
import { GAUNTLET_SIZE, harvestCity, isParkur, plusOfHead, plusOpen } from './dailyPlus'

/** topun ve kancanın 29 Aralık 2026'dan önceki hızı (px/sn): önbellekteki eski sürümle koşulan rekor da kabul edilir */
const OLD_FAST = { cannon: 400, hook: 420 } as const

/** oyuncunun yatayda erişebileceği en yüksek hız (px/sn) */
export const VMAX_X = PHYS.dashSpeed
/** dikeyde: yay fırlatışı en hızlısı (düşüş 300, dash 285) */
const VMAX_Y = PHYS.springV
/** fiziksel en kısa sürenin bu kadarı alt sınırdır */
const SAFETY = 0.6

interface Geo {
  start: { x: number; y: number }
  /** yeniden doğulabilecek ya da ışınlanılabilecek yerler: başlangıç, bayraklar, meydan kapısının varışı */
  spawns: { x: number; y: number }[]
  /** ışınlanma kapıları: girilen ve varılan yer (gövdenin sol üstü) */
  portals: { from: { x: number; y: number }; to: { x: number; y: number } }[]
  exit: { x: number; y: number; w: number; h: number }
  /** başlangıçtan çıkışa zorunlu yatay mesafe (px) */
  dist: number
  /** hayalette görülebilecek en yüksek yatay hız: top, kanca ve ray dash'ten hızlı taşır (`minTimeMs` bunu kullanmaz: sınır gevşemez) */
  vmax: number
  /** meydan kapısı var mı (bir ışınlanma da ondan) */
  warp: boolean
}

const geoCache = new Map<string, Geo>()

/** haritanın ışınlanma noktaları ve zorunlu yatay mesafesi (bölüm başına bir kez hesaplanır) */
function geo(level: LevelDef): Geo {
  const hit = geoCache.get(level.id)
  if (hit) return hit
  const w = new World(level)
  const p = w.player
  const start = { x: p.x, y: p.y }
  // kutuya değmek yeter: oyuncunun genişliği ve hedef karonun genişliği mesafeden düşer
  const leg = (a: number, b: number) => Math.max(0, Math.abs(b - a) - (T + p.w))
  const dist = w.warp && w.arrival ? leg(start.x, w.warp.x) + leg(w.arrival.x, w.exit.x) : leg(start.x, w.exit.x)
  const spawns = [start, ...w.checkpoints.map((c) => ({ x: c.x + (T - p.w) / 2, y: c.y + T * 2 - p.h })), ...(w.arrival ? [w.arrival] : [])]
  const inGate = (q: { x: number; y: number }) => ({ x: q.x + (T - p.w) / 2, y: q.y + (T - p.h) / 2 })
  const portals = w.portals.filter((q) => q.to >= 0).map((q) => ({ from: inGate(q), to: inGate(w.portals[q.to]) }))
  // takas yıldızı da ışınlar: yıldızdan dublörün durabileceği her yere
  for (const d of w.marvel?.stunts ?? []) for (const i of d.stars) for (const to of d.spots) portals.push({ from: inGate({ x: w.marvel!.stars[i].x - T / 2, y: w.marvel!.stars[i].y - T / 2 }), to })
  // açık şemsiyeyi rüzgâr beş kat iter: koşu hızının üstüne biner
  const gale = Math.max(Math.abs(level.wind ?? 0), w.harika?.vanes.length ? VANE.push : 0)
  const glide = w.marvel?.umbrellas.length ? PHYS.run + gale * PHYS.windAir * UMBRELLA.wind : 0
  const vmax = Math.max(VMAX_X, glide, w.harika?.cannons.length ? OLD_FAST.cannon : 0, w.harika?.hooks.length ? OLD_FAST.hook : 0, w.harika?.rails.length ? RAIL.max : 0)
  const g = { start, spawns, portals, exit: { ...w.exit }, dist, vmax, warp: !!(w.warp && w.arrival) }
  geoCache.set(level.id, g)
  return g
}

/** bölümün kabul edilen en kısa süresi (ms) */
export const minTimeMs = (level: LevelDef) => Math.floor(((geo(level).dist / VMAX_X) * SAFETY) * 1000)

/** kuralsız tam şehirde alt sınır: çözücü süresinin bu kadarı (24 Aralık 2026: canlıdaki 341 kaydın en hızlısı 0,88 katıydı) */
const CITY_SAFETY = 0.5
/**
 * Şehrin baştan sona, kuralsız koşulduğu tabloların alt sınırı (ms): dash sınırı engeli, beklemeyi ve boss'u saymadığı için gerçek
 * koşunun çok altındadır. Kural fiziği yolu kısaltabilir: kurallı, günlük, aynalı ve kesit tablolar `minTimeMs` ile kalır.
 */
export const cityFloorMs = (level: LevelDef) => Math.max(minTimeMs(level), Math.floor((FLOOR_TIME[level.id] ?? SOLVER_TIME[level.id] ?? 0) * CITY_SAFETY * 1000))

const pickCache = new Map<string, { items: number; stamp: boolean; charm: boolean }>()
/**
 * Şehirde toplanabilecekler: hatıra sayısı, gizli pul ve nazar boncuğu var mı. Net süreli tablolarda (günlük, Turnuva 2.0)
 * istemcinin bildirdiği toplananlar bundan fazla olamaz.
 */
export function pickupsOf(level: LevelDef): { items: number; stamp: boolean; charm: boolean } {
  const hit = pickCache.get(level.id)
  if (hit) return hit
  const w = new World(level)
  const p = { items: Math.min(3, w.pickups.length), stamp: !!w.stampBox, charm: !!w.charmBox }
  pickCache.set(level.id, p)
  return p
}

/** bir boss arenasının kabul edilen en kısa süresi: her boss işaret, saldırı ve yorgunluk evresini bekler */
export const BOSS_FLOOR_MS = 6000

const byId = new Map(ALL_LEVELS.map((l) => [l.id, l]))

/**
 * Skor tablosu anahtarının alt sınırı (ms). Kuralsız tam şehir (`istanbul@s`, `yuzde`, `haftasehir`, `ayin`, Turnuva 2.0, `tur` toplamı):
 * `cityFloorMs`; ötekiler `minTimeMs`. Mücadele (`mucadele:<id>`) ve eski turnuva
 * (`turnuva:<hafta>:<id>`): kesilen harita. Günlük (`gunluk:<gün>`): o günün şehri (skor süre + ceza, süreden kısa
 * olamaz; Hızlı Dünya yalnız duvar saatini hızlandırır, oyun süresini değil). Bilinmeyen anahtar: 0 (yalnız genel sınır).
 */
export function minScoreMs(key: string): number {
  const [head, ...rest] = key.split(':')
  if (head === 'gunluk') {
    const l = byId.get(dailyRun(rest[0], ALL_LEVELS).levelId)
    return l ? minTimeMs(l) : 0
  }
  // Günün Mücadelesi: o günün kesiti; Günün Boss'u arenada boss'un üç işareti için sabit alt sınır; Boss Rush boss başına aynı
  if (head === 'gunluk-m') {
    const c = ALL_CHALLENGES.find((x) => x.id === dailyMini(rest[0]))
    return c ? minTimeMs(challengeLevel(c)) : 0
  }
  if (head === 'gunluk-b') return BOSS_FLOOR_MS
  // Günün Çeşitleri (lib/dailyPlus.ts): Boss Üçlüsü üç arena için sabit alt sınır; Çeşni günün şehrinin,
  // Hasat kendi şehrinin yolu; Günün Parkurları o gün üretilen haritanın yolu. Çeşit açılmadan önceki gün ya da havuz boşken 0 değil Infinity: hiçbir süre kabul edilmez
  const plus = plusOfHead(head)
  if (plus) {
    if (!plusOpen(rest[0])) return Infinity
    if (isParkur(plus)) return minTimeMs(challengeLevel(gunlukParkur(plus, rest[0])))
    if (plus === 'boss3') return BOSS_FLOOR_MS * GAUNTLET_SIZE
    const id = plus === 'hasat' ? harvestCity(rest[0], ALL_LEVELS) : dailyRun(rest[0], ALL_LEVELS).levelId
    const l = byId.get(id)
    return l ? minTimeMs(l) : Infinity
  }
  if (head === 'bossrush') return BOSS_FLOOR_MS * (Number(rest[1]) || 1)
  // Kurallı Koşu ve Sinir Bozucu: şehrin kendi yolu (skor süreden kısa olamaz). Süre oyun saatidir: Turbo dünyayı hızlandırır
  // ama oyun süresi de aynı katla akar, fiziksel en kısa süre değişmez. Haftanın Etkinliği (`etkinlik:<hafta>:<şehir>`) aynısı.
  if (head === 'kural' || head === 'etkinlik') {
    const l = byId.get(head === 'kural' ? rest[0] : rest[1])
    return l ? minTimeMs(l) : 0
  }
  // Haftanın Şehri (`haftasehir:<hafta>:<şehir>`) ve Ayın Gezgini (`ayin:<ay>:<şehir>`) kuralsız şehir koşusundan türer
  if (head === 'haftasehir' || head === 'ayin') {
    const l = byId.get(rest[1])
    return l ? cityFloorMs(l) : 0
  }
  // Turnuva 2.0 (`turnuva:<hafta>:<şehir>`): kuralsız tam şehir; satırdaki net süre değil ham süre sınanır
  if (head === 'turnuva' && tournamentV2(rest[0])) {
    const l = byId.get(rest[1])
    return l ? cityFloorMs(l) : 0
  }
  if (head === 'mucadele' || head === 'turnuva') {
    const c = ALL_CHALLENGES.find((x) => x.id === rest[rest.length - 1])
    return c ? minTimeMs(challengeLevel(c)) : 0
  }
  // %100 koşusu şehir koşusundan kısa olamaz; tam turlar ilk defterin bütün şehirlerinin toplamından
  if (head === 'yuzde') {
    const l = byId.get(rest[0])
    return l ? cityFloorMs(l) : 0
  }
  // Kum Saati: satır kesit sayısı + toplam süredir (lib/hourglass.ts kumEncode); alt sınır yazımdan önce kumCheck'te, kesit kesit
  if (head === 'kumsaati') return 0
  if (head === 'tur') return LEVELS.slice(0, FIRST_BOOK).reduce((a, l) => a + cityFloorMs(l), 0)
  const l = byId.get(key.split('@')[0])
  return l ? cityFloorMs(l) : 0
}

/* ── Hayalet ─────────────────────────────────────────────────────────────── */

/**
 * Örnekler kare başına eklenir (game/ghost.ts record): bir karede dünya en çok 0,05 sn (Game.tsx dt sınırı) ve
 * artakalan bir adım ilerler, Hızlı Dünya'da 1,2 katı; yani bir örnek kendi anından bu kadar geç yazılmış olabilir.
 * İki örnek arası en çok 1/GHOST_HZ + FRAME_LAG saniyelik yol taşır.
 */
const FRAME_LAG = 0.07
/** yuvarlama, köşe ve kenar yardımı (px) */
const SLACK = 6

/**
 * Hayalet fiziğe sığıyor mu: örnekler arası yol en yüksek hızı aşmıyor, sıçramalar (ölüm, meydan kapısı) yalnız
 * yeniden doğulabilen yere ve en çok düşüş sayısı (+ meydan kapısı) kadar (ışınlanma kapısından kapısına serbest), koşu başlangıçta başlayıp çıkışın yanında bitiyor.
 * Sorun yoksa null, varsa kısa neden döner.
 */
export function ghostProblem(level: LevelDef, data: number[], deaths: number): string | null {
  const n = Math.floor(data.length / 3)
  if (n < 2) return 'Hayalet çok kısa'
  const g = geo(level)
  const at = (i: number) => ({ x: data[i * 3], y: data[i * 3 + 1] })
  const near = (a: { x: number; y: number }, b: { x: number; y: number }, r: number) => Math.abs(a.x - b.x) <= r && Math.abs(a.y - b.y) <= r
  const step = 1 / GHOST_HZ + FRAME_LAG
  const maxDx = g.vmax * step + SLACK
  const maxDy = VMAX_Y * step + SLACK
  // ilk örnek ilk hareketten en çok bir kare sonra yazılır
  if (!near(at(0), g.start, VMAX_X * FRAME_LAG + T)) return 'Hayalet başlangıçta başlamıyor'
  let jumps = 0
  for (let i = 1; i < n; i++) {
    const a = at(i - 1)
    const b = at(i)
    if (Math.abs(b.x - a.x) <= maxDx && Math.abs(b.y - a.y) <= maxDy) continue
    // ışınlanma kapısı: çiftinin birinin yanından ötekinin yanına, istendiği kadar (iki yönlüdür, düşüş sayılmaz)
    const beside = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.abs(p.x - q.x) <= maxDx + T && Math.abs(p.y - q.y) <= maxDy + T
    if (g.portals.some((q) => beside(a, q.from) && beside(b, q.to))) continue
    // ışınlanma: ölüp bayrakta doğmak ya da meydan kapısından geçmek (doğduğu kareden sonra biraz yürümüş olabilir)
    if (!g.spawns.some((s) => near(b, s, maxDx))) return 'Hayalet fizikten hızlı'
    jumps++
  }
  if (jumps > deaths + (g.warp ? 1 : 0)) return 'Hayalet düşüş sayısıyla uyuşmuyor'
  // son örnek çıkışa varmadan önceki son karededir
  const last = at(n - 1)
  const e = g.exit
  const pad = maxDx + T
  if (last.x < e.x - pad || last.x > e.x + e.w + pad || last.y < e.y - pad || last.y > e.y + e.h + pad) return 'Hayalet çıkışta bitmiyor'
  // ortalama hız: her saniyelik pencere en çok `vmax` kadar yatay yol taşır
  const win = GHOST_HZ
  for (let i = win; i < n; i++) {
    let path = 0
    let teleported = false
    for (let k = i - win + 1; k <= i; k++) {
      const d = Math.abs(data[k * 3] - data[(k - 1) * 3])
      if (d > maxDx) teleported = true
      path += d
    }
    if (!teleported && path > g.vmax * (1 + FRAME_LAG) + SLACK) return 'Hayalet fizikten hızlı'
  }
  return null
}
