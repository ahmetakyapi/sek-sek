/**
 * On şehrin on mekaniği (27 Aralık 2026). Saf mantık; kancaları sim.ts'te, çizimi marvelDraw.ts'te. Haritada parçası yoksa `World.marvel` null'dır.
 *
 * Yolcuyu değiştirenler:
 * `ū` şemsiyelik (Selanik): şemsiyeyi alan `time` sn boyunca düşerken zıplamayı basılı tutunca süzülür; açık şemsiyeyi rüzgâr daha çok iter.
 * `ġ` altın, `Ġ` adak kâsesi, `ņ` ağır plaka, `Ņ` altın kapı (Bogotá): altını taşıyan alçak zıplar, yavaş koşar, rüzgâr ve termal onu oynatmaz;
 *   plakayı yalnız o çökertir (kapı kalıcı açılır), kâseye değince altın bırakılıp yerine döner.
 *
 * Yolcuyu taşıyanlar (`Player.ride` 6 ve 7; dash bırakır, dash yenilenir):
 * `ő` `Ő` balon (Albuquerque): zıplama basılıyken alev yanar ve yükselir, bırakınca alçalır; yatay yönü yükseklik seçer
 *   (`ő`: kalktığı yerin `layer` karo üstünde sağa, altında sola; `Ő`: tersi).
 * `ń` mochi taşı (Nara): yan yüzüne ya da altına değen `time` sn yapışır, zıplayınca kopar; tavanında yürünür.
 *
 * Dünyayı değiştirenler:
 * `ť` kilit taşı (Mostar): yalnız yüksekten düşenin altında kırılır (`need` px hızlı düşüş); kırılınca düşüş hızı korunur.
 * `ļ` dantel makarası (Brugge): art arda değilen iki makara aynı satırdaysa arasına yürünen, aynı sütundaysa tırmanılan ip gerilir; tek ip durur.
 * `Ź` yılanın başı, `ź` yolu (Mérida): başa basılınca `len` karoluk gövde yol boyunca yürür, sonunda bekleyip başa döner.
 * `ĵ` `Ĵ` yay (Paro): saatle ok atar; ok uçarken ve hedefe saplı dururken üstünde durulan tahtadır.
 * `ř` vitray karosu, `Ř` ışığın iki ucu (Şiraz): ışık iki uç arasında gidip gelir, karo yalnız ışık altındayken taşır.
 * `ď` dublör, `Ď` takas yıldızı, `ś` sahne işareti, `Ś` dekor kapısı (Mumbai): yıldıza değen dublörle yer değiştirir; işaretin üstünde biri
 *   (yolcu ya da dublör) dururken kapı açıktır.
 */
import type { Input } from './types'
import type { Box, Platform, Player, World } from './sim'
import { EMPTY, ONEWAY, PHYS, ROPE, SOLID, SWIM } from './sim'
import { T } from './types'

/** haritadaki bütün parçalarımızın tek karo kodu; ne olduğunu ve o anki hâlini `marvelTile` söyler */
export const MARVEL = 60

/** Player.ride: balon ve mochi (0-5 wonders.ts'in) */
export const LIFTED = { balloon: 6, mochi: 7 } as const
/** süre ve son uyarı (sn), süzülüş hızı ve ona varış ivmesi (px/sn, px/sn²), açıkken rüzgârın katı */
export const UMBRELLA = { time: 9, warn: 2, fall: 36, accel: 1500, wind: 5 } as const
/** altını taşıyanın zıplama ve koşu çarpanı */
export const GOLD = { jump: 0.72, run: 0.86 } as const
/** binme yarıçapı, yükseliş, alçalış, ivme, yan hız ve ivmesi, katman sınırı (karo), ömür, geri geliş ve yeniden binme beklemesi (sn) */
export const BALLOON = { reach: 14, rise: 66, sink: 46, accel: 260, drift: 88, turn: 190, layer: 3, time: 9, back: 2, lock: 0.5 } as const
/** yapışma süresi ve son uyarı (sn), altından el uzatma payı (px), tavanda ve duvarda yürüyüş (px/sn), kopunca aynı yüze yeniden yapışma beklemesi (sn) */
export const MOCHI = { time: 4.6, warn: 1.4, reach: 8, crawl: 46, climb: 40, lock: 0.2, keep: 0.22, side: 165 } as const
/** hızlı düşüş sayılan hız (px/sn) ve taşı kıran hızlı düşüş yolu (px): toplam yaklaşık altı karo */
export const KEYSTONE = { fast: 250, need: 58 } as const
/** iki makaranın en uzun aralığı (karo) */
export const LACE = { max: 14 } as const
/** gövde boyu (karo), hızı (karo/sn), yolun sonunda bekleyiş (altından yüzen yolcu yetişsin) ve son uyarı (sn) */
export const SERPENT = { len: 5, speed: 5.2, rest: 5, warn: 0.6 } as const
/** okun hızı (px/sn), saplı duruşu, sönüşü ve sıradaki yayın gecikmesi (sn), boyu (px) */
export const ARROW = { speed: 128, stay: 2.4, warn: 0.6, gap: 0.7, lag: 0.9, w: 30 } as const
/** ışığın hızı (px/sn) ve yarı genişliği (px) */
export const STAINED = { speed: 70, half: 44 } as const

/** bütün harflerimiz (düzenleyici ve denetim) */
export const MARVEL_CHARS = 'ūġĠņŅőŐńťļŹźĵĴřŘďĎśŚ'

export interface Spot {
  x: number
  y: number
}
interface Balloon extends Spot {
  /** üst katmanın yönü */
  dir: 1 | -1
  active: boolean
  timer: number
}
export interface Serpent {
  /** yol boyunca karolar */
  cells: { tx: number; ty: number }[]
  /** başın yoldaki yeri (karo); -1: başta bekliyor */
  head: number
  rest: number
}
export interface Bow {
  dir: 1 | -1
  /** okun sol kenarının ilk ve son yeri, tahtanın üstü (px) */
  x0: number
  x1: number
  y: number
  lag: number
}
interface Sweep {
  x0: number
  x1: number
  y: number
}
interface GoldGate {
  plate: Box
  cells: number[]
  done: boolean
}
export interface Stunt {
  /** duruş yerleri (gövdenin sol üstü): ilki evi, sonrakiler yıldızların dibi */
  spots: Spot[]
  /** `spots`un ilki dışında her biri bir yıldızın (World.marvel.stars) */
  stars: number[]
  at: number
  cp: number
}
interface StageGate {
  mark: Box
  cells: number[]
  open: boolean
}
type Cell = { k: 'mochi' | 'bow' | 'bobbin' } | { k: 'stone' | 'gold' | 'stage' | 'sweep'; i: number } | { k: 'snake'; i: number; n: number }

export interface Marvel {
  cells: Map<number, Cell>
  umbrellas: Spot[]
  golds: Spot[]
  bowls: Spot[]
  goldGates: GoldGate[]
  balloons: Balloon[]
  /** kilit taşı öbekleri: karolar ve kırık mı */
  /** `wet`: altı derin su olan karolar; taş kırılınca su oraya yükselir */
  stones: { cells: number[]; broken: boolean; wet: Set<number> }[]
  bobbins: Spot[]
  /** son değilen makara ve gerili ip (makara sıraları) */
  last: number
  lace: [number, number] | null
  cpLast: number
  cpLace: [number, number] | null
  laceCells: Map<number, 'walk' | 'climb'>
  snakes: Serpent[]
  bows: Bow[]
  sweeps: Sweep[]
  stunts: Stunt[]
  stars: Spot[]
  stageGates: StageGate[]
  cpLoad: boolean
}
export interface MarvelSave {
  gold: boolean[]
  balloons: [boolean, number][]
  stones: boolean[]
  last: number
  lace: [number, number] | null
  cpLast: number
  cpLace: [number, number] | null
  snakes: [number, number][]
  stunts: [number, number][]
  stage: boolean[]
  cpLoad: boolean
}

/** olayın adı (`GameEvent` 'marvel') */
export type MarvelKind =
  | 'umbrella' | 'umbrellaOpen' | 'umbrellaWarn' | 'umbrellaOff' | 'gold' | 'offer' | 'goldGate' | 'balloon' | 'balloonOff' | 'cling' | 'peel' | 'slam' | 'bobbin' | 'lace'
  | 'snake' | 'snakeEnd' | 'bow' | 'bowHit' | 'swap' | 'stage'
/** yolcunun yeni karar verdiği anlar: çözücü makroyu burada keser */
export const MARVEL_TURNS: ReadonlySet<MarvelKind> = new Set<MarvelKind>(['balloon', 'balloonOff', 'cling', 'peel', 'swap'])

/* ── Kurulum ─────────────────────────────────────────────── */

const center = (tx: number, ty: number): Spot => ({ x: tx * T + T / 2, y: ty * T + T / 2 })

export function buildMarvel(map: readonly string[], cols: number, solidAt: (tx: number, ty: number) => boolean): Marvel | null {
  const found = new Map<string, { tx: number; ty: number }[]>()
  map.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) if (MARVEL_CHARS.includes(row[tx])) found.set(row[tx], [...(found.get(row[tx]) ?? []), { tx, ty }])
  })
  if (!found.size) return null
  /** soldan sağa, sonra yukarıdan aşağı */
  const all = (ch: string) => (found.get(ch) ?? []).sort((a, b) => a.tx - b.tx || a.ty - b.ty)
  const spots = (ch: string) => all(ch).map((c) => center(c.tx, c.ty))
  const key = (tx: number, ty: number) => ty * cols + tx
  const nearest = (list: readonly { x: number }[], x: number) => list.reduce((best, q, i) => (best < 0 || Math.abs(q.x - x) < Math.abs(list[best].x - x) ? i : best), -1)
  const m: Marvel = {
    cells: new Map(), umbrellas: spots('ū'), golds: spots('ġ'), bowls: spots('Ġ'), goldGates: [], balloons: [], stones: [], bobbins: spots('ļ'), last: -1, lace: null, cpLast: -1, cpLace: null,
    laceCells: new Map(), snakes: [], bows: [], sweeps: [], stunts: [], stars: spots('Ď'), stageGates: [], cpLoad: false,
  }
  const plate = (c: { tx: number; ty: number }): Box => ({ x: c.tx * T + 1, y: c.ty * T + 8, w: T - 2, h: 8 })
  m.goldGates = all('ņ').map((c) => ({ plate: plate(c), cells: [], done: false }))
  m.stageGates = all('ś').map((c) => ({ mark: plate(c), cells: [], open: false }))
  for (const [ch, kind, gates] of [['Ņ', 'gold', m.goldGates], ['Ś', 'stage', m.stageGates]] as const)
    for (const c of all(ch)) {
      const i = nearest(gates.map((g) => ('plate' in g ? g.plate : g.mark)), c.tx * T)
      if (i >= 0) gates[i].cells.push(key(c.tx, c.ty))
      m.cells.set(key(c.tx, c.ty), { k: kind, i })
    }
  for (const ch of ['ő', 'Ő']) for (const q of spots(ch)) m.balloons.push({ ...q, dir: ch === 'ő' ? 1 : -1, active: true, timer: 0 })
  for (const c of all('ń')) m.cells.set(key(c.tx, c.ty), { k: 'mochi' })
  for (const c of all('ļ')) m.cells.set(key(c.tx, c.ty), { k: 'bobbin' })
  // kilit taşları: dört yönden değenler tek öbektir, birlikte kırılır
  const left = new Set(all('ť').map((c) => key(c.tx, c.ty)))
  for (const first of [...left]) {
    if (!left.has(first)) continue
    const cells: number[] = []
    const stack = [first]
    left.delete(first)
    while (stack.length) {
      const k = stack.pop()!
      cells.push(k)
      m.cells.set(k, { k: 'stone', i: m.stones.length })
      for (const n of [k - 1, k + 1, k - cols, k + cols]) if (left.delete(n)) stack.push(n)
    }
    m.stones.push({ cells, broken: false, wet: new Set(cells.filter((k) => map[Math.floor(k / cols) + 1]?.[k % cols] === 'W')) })
  }
  // yılan: baştan başlayıp yan yana karolarla uzar (geldiği yöne önce)
  const road = new Set(all('ź').map((c) => key(c.tx, c.ty)))
  for (const c of all('Ź')) {
    const cells = [c]
    let [dx, dy] = [1, 0]
    for (;;) {
      const at = cells[cells.length - 1]
      const next = ([[dx, dy], [1, 0], [0, -1], [0, 1], [-1, 0]] as const).find(([x, y]) => road.has(key(at.tx + x, at.ty + y)))
      if (!next) break
      ;[dx, dy] = next
      cells.push({ tx: at.tx + dx, ty: at.ty + dy })
      road.delete(key(at.tx + dx, at.ty + dy))
    }
    cells.forEach((q, n) => m.cells.set(key(q.tx, q.ty), { k: 'snake', i: m.snakes.length, n }))
    m.snakes.push({ cells, head: -1, rest: 0 })
  }
  // yay: ok satırdaki ilk taşa saplanır
  for (const c of [...all('ĵ').map((q) => ({ ...q, dir: 1 as const })), ...all('Ĵ').map((q) => ({ ...q, dir: -1 as const }))].sort((a, b) => a.tx - b.tx)) {
    let end = c.tx + c.dir
    while (end > 0 && end < cols - 1 && !solidAt(end, c.ty)) end += c.dir
    const x0 = c.dir > 0 ? (c.tx + 1) * T : c.tx * T - ARROW.w
    const x1 = c.dir > 0 ? end * T - ARROW.w + 4 : (end + 1) * T - 4
    m.cells.set(key(c.tx, c.ty), { k: 'bow' })
    m.bows.push({ dir: c.dir, x0, x1, y: c.ty * T + 6, lag: m.bows.length * ARROW.lag })
  }
  const ends = [...(found.get('Ř') ?? [])].sort((a, b) => a.ty - b.ty || a.tx - b.tx)
  for (let i = 0; i + 1 < ends.length; i += 2) m.sweeps.push({ x0: ends[i].tx * T + T / 2, x1: ends[i + 1].tx * T + T / 2, y: ends[i].ty * T + T / 2 })
  for (const c of all('ř')) {
    const x = c.tx * T + T / 2
    const in_ = m.sweeps.map((s, i) => ({ s, i })).filter(({ s }) => x >= s.x0 && x <= s.x1).sort((a, b) => Math.abs(a.s.y - c.ty * T) - Math.abs(b.s.y - c.ty * T))[0]
    m.cells.set(key(c.tx, c.ty), { k: 'sweep', i: in_ ? in_.i : -1 })
  }
  // dublör: yıldızın dibindeki ilk zemine yerleşir
  const base = (c: { tx: number; ty: number }): Spot => {
    let ty = c.ty
    while (ty + 1 < map.length && !solidAt(c.tx, ty + 1) && map[ty + 1][c.tx] !== '=') ty++
    return { x: c.tx * T + 2, y: (ty + 1) * T - 14 }
  }
  m.stunts = all('ď').map((c) => ({ spots: [base(c)], stars: [], at: 0, cp: 0 }))
  if (m.stunts.length)
    all('Ď').forEach((c, i) => {
      const d = m.stunts[nearest(m.stunts.map((q) => q.spots[0]), c.tx * T)]
      d.spots.push(base(c))
      d.stars.push(i)
    })
  return m
}

/** Kurulamayan ya da işe yaramayan parça (düzenleyici ve tasarım denetimi); sorun yoksa null. Metinler lib/ui.en.ts'te çevrilir. */
export function marvelProblem(map: readonly string[]): string | null {
  const m = buildMarvel(map, Math.max(0, ...map.map((r) => r.length)), (tx, ty) => map[ty]?.[tx] === '#')
  if (!m) return null
  const has = (ch: string) => map.some((r) => r.includes(ch))
  if ((has('ņ') || has('Ņ')) && !(has('ņ') && has('Ņ') && has('ġ'))) return 'Ağır plakanın bir altını ve bir altın kapısı olmalı.'
  if (has('ġ') && !has('Ġ')) return 'Altını bırakacak bir adak kâsesi yok.'
  if (m.bobbins.length === 1) return 'Dantel ipi iki makara arasına gerilir: bir makara daha koy.'
  if (has('ź') && !has('Ź')) return 'Yılan yolunun bir başı yok.'
  if (m.snakes.some((s) => s.cells.length <= SERPENT.len)) return 'Yılan yolu başıyla birlikte en az altı karo olmalı.'
  if ([...map.join('')].filter((c) => c === 'ź').length !== m.snakes.reduce((n, s) => n + s.cells.length - 1, 0)) return 'Yılan yolu tek parça olmalı: çatallanan ya da kopuk karo var.'
  if (m.bows.some((b) => Math.abs(b.x1 - b.x0) < 5 * T)) return 'Yayın önünde en az yedi karo boşluk olmalı.'
  if ([...map.join('')].filter((c) => c === 'Ř').length % 2) return 'Işığın iki ucu olur: aynı satıra bir uç daha koy.'
  if ([...m.cells.values()].some((c) => c.k === 'sweep' && c.i < 0)) return 'Bu vitray karosuna hiçbir ışık uğramıyor.'
  if ((has('Ď') || has('ś') || has('Ś')) && !has('ď')) return 'Yer değiştirecek bir dublör yok.'
  if (has('ď') && !has('Ď')) return 'Dublörle yer değiştirmek için bir takas yıldızı gerekir.'
  if (has('Ś') !== has('ś')) return 'Dekor kapısının bir sahne işareti olmalı.'
  return null
}

/* ── Karonun o anki hâli ─────────────────────────────────── */

/** ışığın o saatteki ortası (px) */
export function sweepX(s: Sweep, clock: number): number {
  const d = s.x1 - s.x0
  const u = (clock * STAINED.speed) % (2 * d)
  return s.x0 + (u <= d ? u : 2 * d - u)
}
/** yılanın gövdesi yolun `n` karosunda mı */
export const snakeOn = (s: Serpent, n: number) => (s.head < 0 ? n < SERPENT.len : n <= Math.floor(s.head) && n > Math.floor(s.head) - SERPENT.len)

/** MARVEL karosunun fizikteki hâli (`World.tile`) */
export function marvelTile(m: Marvel, k: number, cols: number, clock: number): number {
  const lace = m.laceCells.get(k)
  if (lace) return lace === 'walk' ? ONEWAY : ROPE
  const c = m.cells.get(k)
  if (!c) return EMPTY
  switch (c.k) {
    case 'mochi':
    case 'bow':
      return SOLID
    case 'stone':
      return !m.stones[c.i].broken ? SOLID : m.stones[c.i].wet.has(k) ? SWIM : EMPTY
    case 'gold':
      return m.goldGates[c.i]?.done ? EMPTY : SOLID
    case 'stage':
      return m.stageGates[c.i]?.open ? EMPTY : SOLID
    case 'snake':
      return snakeOn(m.snakes[c.i], c.n) ? ONEWAY : EMPTY
    case 'sweep':
      return c.i >= 0 && Math.abs((k % cols) * T + T / 2 - sweepX(m.sweeps[c.i], clock)) <= STAINED.half ? ONEWAY : EMPTY
    default:
      return EMPTY
  }
}

/** yayın o saatteki hâli: okun sol kenarı ve evresi (0 yok, 1 uçuyor, 2 saplı) */
export function arrowAt(b: Bow, clock: number): { x: number; s: 0 | 1 | 2; left: number } {
  const fly = Math.abs(b.x1 - b.x0) / ARROW.speed
  const cycle = fly + ARROW.stay + ARROW.gap
  const u = (((clock - b.lag) % cycle) + cycle) % cycle
  if (u < fly) return { x: b.x0 + b.dir * ARROW.speed * u, s: 1, left: fly - u }
  return u < fly + ARROW.stay ? { x: b.x1, s: 2, left: fly + ARROW.stay - u } : { x: b.x0, s: 0, left: cycle - u }
}
/** ok yokken tahtası haritanın çok üstünde bekler */
const AWAY = -4000

export const bowPlatforms = (m: Marvel): Platform[] =>
  m.bows.map((b, bow) => ({ bow, x: b.x0, y: AWAY, w: ARROW.w, h: 6, axis: 'a', min: Math.min(b.x0, b.x1), max: Math.max(b.x0, b.x1), dir: b.dir, speed: ARROW.speed, dx: 0, dy: 0 }))

/** Okun (`a`) bu adımdaki yeri; yolcuyu sim.ts taşır. Kaybolan ok yolcusunu bırakır. */
export function moveArrow(w: World, m: Marvel, pl: Platform): [number, number] {
  const b = m.bows[pl.bow!]
  const at = arrowAt(b, w.clock)
  const was = pl.vs ?? 0
  pl.vs = at.s as Platform['vs']
  const cx = w.player.x
  if (at.s !== was && at.s > 0 && cx > pl.min - 8 * T && cx < pl.max + 8 * T) emit(w, at.s === 1 ? 'bow' : 'bowHit', at.s === 1 ? b.x0 : b.x1 + (b.dir > 0 ? ARROW.w : 0), b.y, b.dir)
  return [at.x, at.s ? b.y : AWAY]
}

/* ── Yolcunun hareketi ───────────────────────────────────── */

const emit = (w: World, kind: MarvelKind, x: number, y: number, n = 0) => w.events.push({ type: 'marvel', kind, x, y, n })
const mid = (p: Box): [number, number] => [p.x + p.w / 2, p.y + p.h / 2]

const isMochi = (w: World, m: Marvel, x: number, y: number) => m.cells.get(Math.floor(y / T) * w.cols + Math.floor(x / T))?.k === 'mochi'
/**
 * Yolcunun el uzatıp tutunacağı hamur altı (gövdenin yeni yeri) ya da null: baş birkaç piksel kala da tutar, köşesine gelen altına çekilir.
 * Elle oynanan Nara: baş hamura değmiş görünürken tutmuyordu (14 ölümün altısı).
 */
function mochiAbove(w: World, m: Marvel, p: Player): { x: number; y: number } | null {
  for (const [cx, up] of [[p.x + p.w / 2, MOCHI.reach], [p.x + p.w, 1.5], [p.x, 1.5]] as const) {
    if (!isMochi(w, m, cx, p.y - up)) continue
    const tx = Math.floor(cx / T)
    const x = Math.max(tx * T + 1 - p.w / 2, Math.min((tx + 1) * T - 1 - p.w / 2, p.x))
    const y = (Math.floor((p.y - up) / T) + 1) * T
    if (y <= p.y + 0.01 && !w.boxHitsSolid(x, y, p.w, p.h)) return { x, y }
  }
  return null
}
/** gövdenin değdiği mochi yüzü: 2 tavan, 1 sağ duvar, -1 sol duvar, 0 yok */
function mochiSide(w: World, m: Marvel, p: Player): -1 | 0 | 1 | 2 {
  const cy = p.y + p.h / 2
  if (mochiAbove(w, m, p)) return 2
  if (p.vy < -140) return 0
  if (isMochi(w, m, p.x + p.w + 1, cy)) return 1
  return isMochi(w, m, p.x - 1, cy) ? -1 : 0
}

function board(p: Player, ride: Player['ride'], i: number, v: number, t: number) {
  Object.assign(p, { ride, rideI: i, rideV: v, rideT: t, hang: 0, onPlatform: null, grounded: false, coyote: 0, buffer: 0, dashTime: 0, dashQueued: 0, canDash: true, wallDir: 0, wallCo: 0, fling: 0, vx: 0, vy: 0, runTime: 0 })
}
function leave(w: World, p: Player, kind: MarvelKind, lock: number, vx: number, vy: number, keep = 0) {
  Object.assign(p, { ride: 0, rideWas: p.ride, rideLock: lock, vx, vy, fling: keep, canDash: true, buffer: 0 })
  if (Math.abs(vx) > 10) p.facing = vx > 0 ? 1 : -1
  emit(w, kind, ...mid(p))
}

/** Yolcunun adımından önce: şemsiye, düşüş sayacı, balon ve mochi. Olağan fizik bu adımda atlanacaksa true (sim.ts `movePlayer`). */
export function moveMarvel(w: World, m: Marvel, p: Player, dt: number, input: Input, ix: number, iy: number): boolean {
  if (!w.harika) p.rideLock = Math.max(0, p.rideLock - dt)
  if (p.brolly > 0) {
    const before = p.brolly
    p.brolly = p.swim ? 0 : Math.max(0, p.brolly - dt)
    if (p.brolly === 0) emit(w, 'umbrellaOff', ...mid(p))
    else if (before > UMBRELLA.warn && p.brolly <= UMBRELLA.warn) emit(w, 'umbrellaWarn', ...mid(p))
  }
  const open = p.brolly > 0 && !p.grounded && !p.swim && !p.hang && p.ride === 0 && p.dashTime <= 0 && input.jump && p.vy > 0
  if (open && !p.canopy) emit(w, 'umbrellaOpen', ...mid(p))
  p.canopy = open
  // hızlı düşüş yolu: kilit taşının üstüne bu kadarla inen onu kırar ve hızını kaybetmez
  p.drop = !p.grounded && p.vy >= KEYSTONE.fast ? p.drop + p.vy * dt : 0
  if (p.drop >= KEYSTONE.need && m.stones.length) {
    const ty = Math.floor((p.y + p.h + p.vy * dt + 1) / T)
    for (const tx of [Math.floor(p.x / T), Math.floor((p.x + p.w - 0.001) / T)]) {
      const c = m.cells.get(ty * w.cols + tx)
      if (c?.k !== 'stone' || m.stones[c.i].broken) continue
      m.stones[c.i].broken = true
      emit(w, 'slam', tx * T + T / 2, ty * T, c.i)
    }
  }
  if (p.ride === 0 && !p.hang && !p.swim) {
    const i = p.rideLock > 0 && p.rideWas === LIFTED.balloon ? -1 : m.balloons.findIndex((q) => q.active && Math.hypot(p.x + p.w / 2 - q.x, p.y + p.h / 2 - q.y) <= BALLOON.reach)
    if (i >= 0) {
      board(p, LIFTED.balloon, i, 0, BALLOON.time)
      Object.assign(m.balloons[i], { active: false, timer: BALLOON.back })
      emit(w, 'balloon', m.balloons[i].x, m.balloons[i].y)
    } else if (!p.grounded && p.rideLock <= 0) {
      const side = mochiSide(w, m, p)
      if (side) {
        board(p, LIFTED.mochi, -1, side, MOCHI.time)
        if (side === 2) Object.assign(p, mochiAbove(w, m, p))
        else p.facing = -side as 1 | -1
        emit(w, 'cling', ...mid(p), side)
      }
    }
  }
  if (p.ride !== LIFTED.balloon && p.ride !== LIFTED.mochi) return false
  const blocked = (x: number, y: number) => w.boxHitsSolid(x, y, p.w, p.h)
  p.rideT -= dt
  p.grounded = false
  p.runTime = 0

  if (p.ride === LIFTED.balloon) {
    if (input.dashPressed || p.rideT <= 0) {
      leave(w, p, 'balloonOff', BALLOON.lock, p.vx, 0)
      return !input.dashPressed
    }
    const to = (v: number, goal: number, a: number) => (v < goal ? Math.min(goal, v + a * dt) : Math.max(goal, v - a * dt))
    const b = m.balloons[p.rideI]
    p.vy = to(p.vy, input.jump ? -BALLOON.rise : BALLOON.sink, BALLOON.accel)
    p.vx = to(p.vx, balloonDrift(b, p.y + p.h / 2), BALLOON.turn)
    if (blocked(p.x + p.vx * dt, p.y)) p.vx = 0
    p.x += p.vx * dt
    if (p.y < -T && p.vy < 0) p.vy = 0
    const ny = p.y + p.vy * dt
    if (p.vy > 0 && (blocked(p.x, ny) || w.landsOn(p.x, ny, p.y + p.h))) {
      leave(w, p, 'balloonOff', BALLOON.lock, p.vx, 0)
      return false
    }
    if (blocked(p.x, ny)) p.vy = 0
    else p.y = ny
    return true
  }

  const side = p.rideV
  if (input.dashPressed) {
    leave(w, p, 'peel', MOCHI.lock, 0, 0)
    return false
  }
  if (p.buffer > 0) {
    if (side === 2) leave(w, p, 'peel', MOCHI.lock, ix * MOCHI.side, 40, ix ? MOCHI.keep : 0)
    // duvara doğru basan aynı yüzde yükselir, basmayan karşıya sıçrar
    else leave(w, p, 'peel', MOCHI.lock, ix === side ? -side * 62 : -side * PHYS.wallJumpVX, -PHYS.wallJumpVY)
    return true
  }
  if (p.rideT <= 0) {
    leave(w, p, 'peel', MOCHI.lock * 2, 0, 0)
    return false
  }
  const [cx, cy] = mid(p)
  if (side === 2) {
    const nx = p.x + ix * MOCHI.crawl * dt
    if (ix) p.facing = ix > 0 ? 1 : -1
    if (ix && !blocked(nx, p.y) && isMochi(w, m, nx + p.w / 2, p.y - 1.5)) p.x = nx
    p.vx = p.vy = 0
  } else {
    const ny = p.y + iy * MOCHI.climb * dt
    if (iy && !blocked(p.x, ny) && isMochi(w, m, cx + side * (p.w / 2 + 1), cy + iy * MOCHI.climb * dt)) p.y = ny
    else if (iy >= 0 && (iy > 0 || ix === side) && !isMochi(w, m, cx + side * (p.w / 2 + 1), cy + (iy > 0 ? T / 2 : T))) {
      // yüzün dibine kayan ya da en alt karoda hamura doğru basan, elini bırakmadan altına döner
      const tx = Math.floor((cx + side * (p.w / 2 + 1)) / T)
      const [x, y] = [side > 0 ? tx * T + 1 - p.w / 2 : (tx + 1) * T - 1 - p.w / 2, (Math.floor(cy / T) + 1) * T]
      if (isMochi(w, m, x + p.w / 2, y - 1.5) && !blocked(x, y)) Object.assign(p, { x, y, rideV: 2 })
    }
    p.vx = p.vy = 0
  }
  return true
}

/** balonun o yükseklikte sürüklendiği hız (px/sn) */
export const balloonDrift = (b: Balloon, y: number) => (b.y - y > BALLOON.layer * T ? b.dir : -b.dir) * BALLOON.drift

/* ── Dünya ───────────────────────────────────────────────── */

function setLace(w: World, m: Marvel, lace: [number, number] | null) {
  m.lace = lace
  for (const k of m.laceCells.keys()) if (!m.cells.has(k)) w.tiles[k] = EMPTY
  m.laceCells.clear()
  if (!lace) return
  const [a, b] = lace.map((i) => m.bobbins[i])
  const [x0, x1, y0, y1] = [Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.y, b.y), Math.max(a.y, b.y)].map((v) => Math.floor(v / T))
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++) {
      m.laceCells.set(ty * w.cols + tx, y0 === y1 ? 'walk' : 'climb')
      w.tiles[ty * w.cols + tx] = MARVEL
    }
}

/** iki makara arasına ip gerilir mi: aynı satır ya da sütun, menzilde, arası boş */
export function laceFits(w: World, m: Marvel, i: number, j: number): boolean {
  const [a, b] = [m.bobbins[i], m.bobbins[j]]
  const [dx, dy] = [(b.x - a.x) / T, (b.y - a.y) / T]
  const n = Math.abs(dx + dy)
  if (i === j || (dx !== 0 && dy !== 0) || n > LACE.max) return false
  for (let s = 1; s < n; s++) {
    const k = (Math.floor(a.y / T) + Math.sign(dy) * s) * w.cols + Math.floor(a.x / T) + Math.sign(dx) * s
    if (w.tiles[k] !== EMPTY && !m.laceCells.has(k)) return false
  }
  return true
}

export function stepMarvel(w: World, m: Marvel, wdt: number) {
  const bodies = w.bodies()
  for (const [i, b] of m.balloons.entries()) {
    if (b.active || bodies.some((p) => p.ride === LIFTED.balloon && p.rideI === i)) continue
    b.timer = Math.max(0, b.timer - wdt)
    if (b.timer === 0) b.active = true
  }
  for (const [i, s] of m.snakes.entries()) {
    if (s.head < 0) {
      const on = bodies.some((p) => p.grounded && [p.x + 1, p.x + p.w - 1].some((x) => {
        const c = m.cells.get(Math.floor((p.y + p.h + 1) / T) * w.cols + Math.floor(x / T))
        return c?.k === 'snake' && c.i === i
      }))
      if (!on) continue
      s.head = SERPENT.len - 1
      s.rest = SERPENT.rest
      emit(w, 'snake', s.cells[0].tx * T + T / 2, s.cells[0].ty * T, i)
    } else if (s.head < s.cells.length - 1) s.head = Math.min(s.cells.length - 1, s.head + SERPENT.speed * wdt)
    else {
      s.rest = Math.max(0, s.rest - wdt)
      if (s.rest > 0) continue
      s.head = -1
      emit(w, 'snakeEnd', s.cells[s.cells.length - 1].tx * T, s.cells[s.cells.length - 1].ty * T, i)
    }
  }
  for (const p of bodies) {
    const at = (q: Spot, up = 18) => Math.abs(p.x + p.w / 2 - q.x) < 13 && Math.abs(p.y + p.h / 2 - q.y) < up
    for (const q of m.umbrellas)
      if (at(q) && p.brolly < UMBRELLA.time - 0.5) {
        // altında bekleyenin süresi sessizce tazelenir
        if (p.brolly < UMBRELLA.time - 1) emit(w, 'umbrella', q.x, q.y)
        p.brolly = UMBRELLA.time
      }
    if (!p.load) {
      const q = m.golds.find((g) => at(g))
      if (q) {
        p.load = true
        emit(w, 'gold', q.x, q.y)
      }
    } else {
      const q = m.bowls.find((g) => at(g))
      if (q) {
        p.load = false
        emit(w, 'offer', q.x, q.y)
      }
      for (const g of m.goldGates) {
        if (g.done || !p.grounded || p.x >= g.plate.x + g.plate.w || p.x + p.w <= g.plate.x || p.y + p.h < g.plate.y || p.y >= g.plate.y + g.plate.h) continue
        g.done = true
        const k = g.cells[0] ?? 0
        emit(w, 'goldGate', (k % w.cols) * T + T / 2, Math.floor(k / w.cols) * T)
      }
    }
    const i = m.bobbins.findIndex((q) => at(q, 24))
    if (i >= 0 && i !== m.last) {
      const fits = m.last >= 0 && laceFits(w, m, m.last, i)
      if (fits) setLace(w, m, [m.last, i])
      emit(w, fits ? 'lace' : 'bobbin', m.bobbins[i].x, m.bobbins[i].y, i)
      m.last = i
    }
    const star = m.stars.findIndex((q) => at(q))
    if (star >= 0 && p.starOn !== star) {
      const d = m.stunts.find((q) => q.stars.includes(star))
      const here = d ? d.stars.indexOf(star) + 1 : 0
      if (d && d.at !== here && !p.swim) {
        const to = d.spots[d.at]
        const from = mid(p)
        // Kovalamaca: köpek de vardığın yerden sürer
        if (p === w.player) w.resetChaser(to.x + 6, to.y + 14)
        Object.assign(p, { x: to.x, y: to.y + 14 - p.h, vx: 0, vy: 0, dashTime: 0, canDash: true, onPlatform: null, hang: 0, buffer: 0, ride: 0 })
        // vardığı yer de bir yıldızsa ayrılana dek onu geri almaz
        p.starOn = d.at ? d.stars[d.at - 1] : -1
        d.at = here
        w.events.push({ type: 'marvel', kind: 'swap', x: from[0], y: from[1], n: p === w.partner ? 1 : 0 })
        continue
      }
    }
    if (star !== p.starOn && (star < 0 || p.starOn < 0)) p.starOn = star
  }
  const hits = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  for (const g of m.stageGates) {
    const double = m.stunts.some((d) => hits({ ...d.spots[d.at], w: 12, h: 14 }, g.mark))
    const want = double || bodies.some((p) => p.grounded && hits(p, g.mark))
    const open = want || (g.open && g.cells.some((k) => bodies.some((p) => hits(p, { x: (k % w.cols) * T, y: Math.floor(k / w.cols) * T, w: T, h: T }))))
    if (open !== g.open && g.cells.length) emit(w, 'stage', (g.cells[0] % w.cols) * T + T / 2, Math.floor(g.cells[0] / w.cols) * T + T, open ? 1 : 0)
    g.open = open
  }
}

/* ── Bayrak, ölüm, görüntü ───────────────────────────────── */

export function saveMarvel(m: Marvel, bodies: Player[]) {
  // Co-op'ta bayrağa altınsız olan önce değerse öbürünün yükü kaybolmasın
  m.cpLoad = bodies.some((p) => p.load)
  m.cpLast = m.last
  m.cpLace = m.lace && [...m.lace]
  for (const d of m.stunts) d.cp = d.at
}

/** Ölünce (ya da `fresh`: meydan kapısından geçince) her şey bayraktaki hâline döner; açılmış altın kapı açık kalır. */
export function resetMarvel(w: World, m: Marvel, fresh: boolean) {
  if (fresh) {
    Object.assign(m, { cpLoad: false, cpLast: -1, cpLace: null })
    for (const d of m.stunts) d.cp = 0
  }
  w.player.load = m.cpLoad
  m.last = m.cpLast
  setLace(w, m, m.cpLace && [...m.cpLace])
  for (const b of m.balloons) Object.assign(b, { active: true, timer: 0 })
  for (const s of m.stones) s.broken = false
  for (const s of m.snakes) Object.assign(s, { head: -1, rest: 0 })
  for (const d of m.stunts) d.at = d.cp
  for (const g of m.stageGates) g.open = false
}

export const packMarvel = (m: Marvel): MarvelSave => ({
  gold: m.goldGates.map((g) => g.done),
  balloons: m.balloons.map((b) => [b.active, b.timer]),
  stones: m.stones.map((s) => s.broken),
  last: m.last,
  lace: m.lace && [...m.lace],
  cpLast: m.cpLast,
  cpLace: m.cpLace && [...m.cpLace],
  snakes: m.snakes.map((s) => [s.head, s.rest]),
  stunts: m.stunts.map((d) => [d.at, d.cp]),
  stage: m.stageGates.map((g) => g.open),
  cpLoad: m.cpLoad,
})

export function unpackMarvel(w: World, m: Marvel, s: MarvelSave) {
  s.gold.forEach((done, i) => (m.goldGates[i].done = done))
  s.balloons.forEach(([active, timer], i) => Object.assign(m.balloons[i], { active, timer }))
  s.stones.forEach((broken, i) => (m.stones[i].broken = broken))
  if (String(m.lace) !== String(s.lace)) setLace(w, m, s.lace && [...s.lace])
  Object.assign(m, { last: s.last, cpLast: s.cpLast, cpLace: s.cpLace && [...s.cpLace], cpLoad: s.cpLoad })
  s.snakes.forEach(([head, rest], i) => Object.assign(m.snakes[i], { head, rest }))
  s.stunts.forEach(([at, cp], i) => Object.assign(m.stunts[i], { at, cp }))
  s.stage.forEach((open, i) => (m.stageGates[i].open = open))
}
