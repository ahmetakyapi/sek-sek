/**
 * On şehrin on mekaniği (24 Aralık 2026). Saf mantık; hareket kancaları sim.ts'te, çizim wonderDraw.ts'te. Haritada parçası yoksa `World.harika` null'dır.
 *
 * Yolcuyu taşıyanlar (`Player.ride`; dash ya da zıplama bırakır, dash hep yenilenir):
 * `ž` kayak rayı (Oslo): sütun başına bir karo, komşu sütunlarda en çok 2 satır fark; karonun üst kenarları yumuşak bir eğri olur.
 *   İnen kayar, inişte hızlanır, çıkışta yavaşlar ama durmaz; zıplayan ya da ucuna varan teğet hızıyla uçar.
 * `č` sallanan top, `Č` dönen top (Valletta): içine giren bekler, namlu `tick` sn'de bir adım döner, zıplayınca düz uçar.
 * `ē` baloncuk (Karlovy Vary): yavaşça yükselir, yönlendirilir; zıplayınca patlar ve sıçratır, tehlikeye değerse yolcunun yerine patlar.
 * `ŝ` kanca halkası (San José): menzildeyken dash halkaya çeker ve öteye savurur; yerden de olur, dash hakkı harcamaz.
 *
 * Dünyayı değiştirenler:
 * `ī` izafiyet sınırı (Bern): soldan sağa ikişer ikişer eşlenir; arada yolcu yerde dururken saat, platform, düşman ve ok da durur.
 * `ą` kırmızı, `ę` sarı, `į` mavi boya, `ų` çeşme (Guanajuato): boyalar karışır, çeşme yıkar. `Ą` `Ę` `Į` kırmızı, sarı, mavi, `ŏ` turuncu,
 *   `ĝ` yeşil, `ů` mor taş yalnız tam kendi renginde olan yolcuyu geçirir (zemin olarak da: rengine boyanan içinden düşer).
 * `ŵ` rüzgâr gülü (Ushuaia): her değiş yönü çevirir (durgun, sağ, sol). `Ŵ` yelkenli taş satırındaki `|` ya da taş arasında rüzgârla gider.
 * `ĭ` yansı ekseni, `ĩ` nilüfer, `Ĭ` kapı (Agra): yolcunun eksene göre yansısı nilüferlere değince yakar; hepsi yanınca kapı kalıcı açılır.
 * `Ō` buz bloğu, `ō` geri kurma taşı (Harbin): dash ile çarpılan blok engele dek kayar, boşlukta düşer, suda yüzer; dikeni örter.
 * `ŋ` ateş, `Ŋ` dilek feneri (Chiang Mai): ateşi alan `time` sn taşır (dash ve su söndürür); değdiği fener yanar, `:` işaretine dek yükselir.
 */
import type { Input } from './types'
import type { Box, Crate, Platform, Player, World } from './sim'
import { PHYS, SWIM, WATER } from './sim'
import { T } from './types'

/** boyalı taş ve yansı kapısı (karo kodları) */
export const PAINT_WALL = 58
export const TWIN_GATE = 59

/** Player.ride: yolcuyu şu an ne taşıyor */
export const RIDE = { none: 0, rail: 1, cannon: 2, shot: 3, bubble: 4, hook: 5 } as const
/** en az ve en çok hız, tam eğimde ivme (px/sn²), bırakınca hızın korunduğu süre ve aynı raya dönme beklemesi (sn), zıplamanın payı */
export const RAIL = { min: 125, max: 350, pull: 640, keep: 0.42, lock: 0.16, jump: 0.92 } as const
/**
 * Raydaki yolculuğun hızı (px/sn): biriken hız (`rideV`, uçta fırlatan) 125-350 iken yolcu ray boyunca 112-225 ile ilerler
 * (29 Aralık 2026, kullanıcı: "Oslo'daki kayma çok hızlı"; yedi karoluk ray 0,4 sn'de bitiyordu). İvme yola göre alındığından uçtaki
 * hız ve bütün atlayışlar eskisiyle aynıdır, yalnız süre uzar.
 */
export const railPace = (v: number) => 112 + (Math.abs(v) - RAIL.min) * 0.5
/** yakalama yarıçapı, namlunun adım süresi, atış hızı ve düz uçuş süresi, sonra kalan hız oranı, kendiliğinden atış (sn) */
export const CANNON = { reach: 13, tick: 0.5, speed: 300, fly: 0.587, keep: 0.8, wait: 4, lock: 0.4 } as const
/** yükselme ve yana hız, ivme, ömür, yeniden doğma ve patlayınca dokunulmazlık (sn) */
export const BUBBLE = { reach: 15, rise: 54, sink: 8, side: 80, accel: 300, time: 5, back: 2.2, safe: 0.4, lock: 0.3 } as const
/** menzil (px), çekme hızı, savurma hızı, aynı halkanın kilidi (sn), en uzun çekiş (sn) */
export const HOOK = { range: 108, speed: 310, vx: 235, vy: 268, keep: 0.24, lock: 0.45, time: 0.5 } as const
/** esinti (LevelDef.wind ölçeğinde; havada hedef hızı PHYS.windAir katı kadar kaydırır), yelkenli taşın hızı (px/sn) */
export const VANE = { top: 36, push: 480, sail: 64 } as const
/** yansının nilüfere değme payı (px) */
const TWIN = { rx: 11, ry: 15 } as const
/** kayan blok (px/sn) ve geri kurma taşının erişimi (karo) */
const ICE_BLOCK = { speed: 230, reach: 45 } as const
/** ateşin ömrü ve son uyarı, yanan fenerin binilsin diye bekleyişi (binen varsa hemen kalkar), yükselişi, tepede bekleyişi, inişi */
export const FLAME = { time: 7, warn: 2, catch: 0.9, rise: 46, hold: 2.6, fall: 70, climb: 8 } as const

const POTS: Readonly<Record<string, number>> = { ą: 1, ę: 2, į: 4 }
const WALLS: Readonly<Record<string, number>> = { Ą: 1, Ę: 2, Į: 4, ŏ: 3, ĝ: 6, ů: 5 }
/** boyalı taş harfleri (kurucu karoyu bunlarla yazar) */
const PAINT_CHARS = Object.keys(WALLS).join('')
/** bütün harflerimiz (düzenleyici ve denetim) */
export const HARIKA_CHARS = `žčČēŝīąęįų${PAINT_CHARS}ŵŴĭĩĬŌōŋŊ`

export interface Rail {
  /** ilk sütunun sol kenarı ve uzunluk (px); sütun başına karo üstü (px) */
  x: number
  w: number
  ys: number[]
}
export interface Cannon {
  x: number
  y: number
  /** her adımda tam tur (`Č`) ya da yukarıda sallanma (`č`) */
  spin: boolean
}
interface Bubble {
  x: number
  y: number
  active: boolean
  timer: number
}
export interface Spot {
  x: number
  y: number
  /** boyanın rengi; öteki parçalarda 0 */
  n: number
}
interface Twin {
  /** eksenin x'i (px) */
  ax: number
  /** eksen karosunun satırı (çizim) */
  ty: number
  lotus: { x: number; y: number; lit: boolean; at: number }[]
  gates: number[]
  done: boolean
}
export interface Harika {
  rails: Rail[]
  cannons: Cannon[]
  bubbles: Bubble[]
  hooks: Spot[]
  zones: [number, number][]
  pots: Spot[]
  walls: Map<number, number>
  vanes: Spot[]
  /** rüzgârın yönü ve bayraktaki hâli */
  vane: -1 | 0 | 1
  cpVane: -1 | 0 | 1
  cpPaint: number
  twins: Twin[]
  gateOf: Map<number, number>
  resets: Spot[]
  fires: Spot[]
}
export interface HarikaSave {
  bubbles: [boolean, number][]
  vane: -1 | 0 | 1
  cpVane: -1 | 0 | 1
  cpPaint: number
  lit: boolean[][]
}

/** olayın adı (`GameEvent` 'harika') */
export type HarikaKind =
  | 'rail' | 'railOff' | 'railStop' | 'cannon' | 'shot' | 'shotEnd' | 'bubble' | 'pop' | 'hook' | 'fling' | 'paint' | 'wash' | 'vane' | 'lotus' | 'twin' | 'ice' | 'iceStop' | 'reset'
  | 'flame' | 'flameWarn' | 'flameOut' | 'lantern'
/** yolcunun yeni karar verdiği anlar: çözücü makroyu burada keser */
export const RIDE_TURNS: ReadonlySet<HarikaKind> = new Set<HarikaKind>(['rail', 'railOff', 'railStop', 'cannon', 'shotEnd', 'bubble', 'pop', 'fling'])

/* ── Kurulum ─────────────────────────────────────────────── */

export function buildHarika(map: readonly string[], cols: number): Harika | null {
  const h: Harika = {
    rails: [], cannons: [], bubbles: [], hooks: [], zones: [], pots: [], walls: new Map(), vanes: [], vane: 0, cpVane: 0, cpPaint: 0, twins: [], gateOf: new Map(), resets: [], fires: [],
  }
  let any = false
  const rails = new Map<number, number[]>()
  const edges: number[] = []
  const lotus: Spot[] = []
  const gates: Spot[] = []
  map.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      const ch = row[tx]
      if (!HARIKA_CHARS.includes(ch)) continue
      any = true
      const at: Spot = { x: tx * T + T / 2, y: ty * T + T / 2, n: 0 }
      if (ch === 'ž') rails.set(tx, [...(rails.get(tx) ?? []), ty])
      else if (ch === 'č' || ch === 'Č') h.cannons.push({ x: at.x, y: at.y, spin: ch === 'Č' })
      else if (ch === 'ē') h.bubbles.push({ x: at.x, y: at.y, active: true, timer: 0 })
      else if (ch === 'ŝ') h.hooks.push(at)
      else if (ch === 'ī') edges.push(at.x)
      else if (POTS[ch] || ch === 'ų') h.pots.push({ ...at, n: POTS[ch] ?? 0 })
      else if (WALLS[ch]) h.walls.set(ty * cols + tx, WALLS[ch])
      else if (ch === 'ŵ') h.vanes.push(at)
      else if (ch === 'ĭ') h.twins.push({ ax: at.x, ty, lotus: [], gates: [], done: false })
      else if (ch === 'ĩ') lotus.push(at)
      else if (ch === 'Ĭ') gates.push({ ...at, n: ty * cols + tx })
      else if (ch === 'ō') h.resets.push(at)
      else if (ch === 'ŋ') h.fires.push(at)
    }
  })
  if (!any) return null
  // ray: soldan sağa, en yakın satırdaki karoyla uzar
  const left = [...rails].sort((a, b) => a[0] - b[0]).flatMap(([tx, tys]) => tys.map((ty) => ({ tx, ty })))
  while (left.length) {
    const chain = [left.shift()!]
    for (;;) {
      const last = chain[chain.length - 1]
      const next = left.filter((c) => c.tx === last.tx + 1 && Math.abs(c.ty - last.ty) <= 2).sort((a, b) => Math.abs(a.ty - last.ty) - Math.abs(b.ty - last.ty))[0]
      if (!next) break
      left.splice(left.indexOf(next), 1)
      chain.push(next)
    }
    h.rails.push({ x: chain[0].tx * T, w: chain.length * T, ys: chain.map((c) => c.ty * T) })
  }
  edges.sort((a, b) => a - b)
  for (let i = 0; i + 1 < edges.length; i += 2) h.zones.push([edges[i], edges[i + 1]])
  const nearest = (x: number) => h.twins.reduce((best, t, i) => (best < 0 || Math.abs(t.ax - x) < Math.abs(h.twins[best].ax - x) ? i : best), -1)
  if (h.twins.length) {
    for (const l of lotus) h.twins[nearest(l.x)].lotus.push({ x: l.x, y: l.y, lit: false, at: -9 })
    for (const g of gates) {
      const i = nearest(g.x)
      h.twins[i].gates.push(g.n)
      h.gateOf.set(g.n, i)
    }
  }
  return h
}

/** Kurulamayan ya da işe yaramayan parça (düzenleyici ve tasarım denetimi); sorun yoksa null. Metinler lib/ui.en.ts'te çevrilir. */
export function harikaProblem(map: readonly string[]): string | null {
  const h = buildHarika(map, Math.max(0, ...map.map((r) => r.length)))
  if (!h) return null
  const has = (ch: string) => map.some((r) => r.includes(ch))
  if (h.rails.some((r) => r.ys.length < 4)) return 'Kayak rayı en az dört karo uzun olur; komşu sütunlarda en çok iki satır iner ya da çıkar.'
  if (map.join('').split('ī').length % 2 === 0) return 'İzafiyet sınırları ikişer ikişer konur: solda biri, sağda biri.'
  const mix = h.pots.reduce((m, p) => m | p.n, 0)
  if ([...h.walls.values()].some((n) => (n & mix) !== n)) return 'Boyalı taşın rengini verecek boya kabı yok.'
  if (has('Ŵ') && !has('ŵ')) return 'Yelkenli taşı yürütecek bir rüzgâr gülü yok.'
  if ((has('ĩ') || has('Ĭ')) && !h.twins.length) return 'Nilüferin ve yansı kapısının bir yansı ekseni olmalı.'
  if (h.twins.some((t) => !t.lotus.length || !t.gates.length)) return 'Yansı eksenine en az bir nilüfer ve bir yansı kapısı gerekir.'
  if (has('ō') && !has('Ō')) return 'Geri kurma taşının kuracağı bir buz bloğu yok.'
  if (has('Ŋ') && !has('ŋ')) return 'Dilek fenerini yakacak bir ateş yok.'
  return null
}

/* ── Ray ve namlu geometrisi ─────────────────────────────── */

/** rayın verilen x'teki yüksekliği (px): sütun ortalarından geçen Catmull-Rom eğrisi */
export function railY(r: Rail, x: number): number {
  const f = Math.max(0, Math.min(r.ys.length - 1, (x - r.x) / T - 0.5))
  const i = Math.min(r.ys.length - 1, Math.floor(f))
  const u = f - i
  const at = (k: number) => r.ys[Math.max(0, Math.min(r.ys.length - 1, k))]
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
}
/** rayın eğimi (dy/dx; + sağa inen) */
export const railSlope = (r: Rail, x: number) => railY(r, x + 1) / 2 - railY(r, x - 1) / 2

const SWEEP = [-60, -30, 0, 30, 60, 30, 0, -30] as const
/** namlunun o saatteki yönü (birim vektör) */
export function cannonDir(c: Cannon, clock: number): [number, number] {
  const k = Math.floor(clock / CANNON.tick + 1e-6)
  const a = ((c.spin ? (k % 8) * 45 : SWEEP[k % 8]) * Math.PI) / 180
  return [Math.sin(a), -Math.cos(a)]
}

/* ── Yolcunun hareketi ───────────────────────────────────── */

const emit = (w: World, kind: HarikaKind, x: number, y: number, n = 0) => w.events.push({ type: 'harika', kind, x, y, n })
const mid = (p: Box): [number, number] => [p.x + p.w / 2, p.y + p.h / 2]
const near = (p: Player, x: number, y: number, r: number) => Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) <= r

function board(p: Player, ride: Player['ride'], i: number) {
  Object.assign(p, { ride, rideI: i, rideT: 0, hang: 0, onPlatform: null, grounded: false, coyote: 0, buffer: 0, dashTime: 0, dashQueued: 0, canDash: true, wallDir: 0, wallCo: 0, fling: 0 })
}

/** taşıyandan ayrılır; `lock` sn boyunca aynısı yeniden tutmaz */
function leave(w: World, p: Player, kind: HarikaKind, lock: number, vx: number, vy: number, keep: number) {
  Object.assign(p, { ride: RIDE.none, rideLock: lock, vx, vy, fling: keep, canDash: true, buffer: 0 })
  if (Math.abs(vx) > 10) p.facing = vx > 0 ? 1 : -1
  emit(w, kind, ...mid(p))
}

/** dash yönündeki en yakın kanca halkası: menzilde, arada taş yok */
export function hookAt(w: World, h: Harika, p: Player, ix: number, iy: number): number {
  const [cx, cy] = mid(p)
  const [ux, uy] = ix || iy ? [ix, iy] : [p.facing, 0]
  const ul = Math.hypot(ux, uy)
  let best = -1
  let score = Infinity
  h.hooks.forEach((q, i) => {
    const dx = q.x - cx
    const dy = q.y - cy
    const d = Math.hypot(dx, dy)
    if (d > HOOK.range || d < 10 || (i === p.rideI && p.rideLock > 0)) return
    const dot = (dx * ux + dy * uy) / (d * ul)
    if (dot < 0.15 || d / (0.4 + dot) >= score) return
    for (let s = 8; s < d; s += 8) if (w.isSolid(Math.floor((cx + (dx * s) / d) / T), Math.floor((cy + (dy * s) / d) / T))) return
    best = i
    score = d / (0.4 + dot)
  })
  return best
}

function tryBoard(w: World, h: Harika, p: Player, dt: number) {
  const free = (i: number, ride: number) => !(p.rideLock > 0 && p.rideI === i && p.rideWas === ride)
  const [cx] = mid(p)
  const c = h.cannons.findIndex((q, i) => free(i, RIDE.cannon) && near(p, q.x, q.y, CANNON.reach))
  if (c >= 0) {
    board(p, RIDE.cannon, c)
    return emit(w, 'cannon', h.cannons[c].x, h.cannons[c].y)
  }
  if (p.ride !== RIDE.none) return
  const b = h.bubbles.findIndex((q) => q.active && near(p, q.x, q.y, BUBBLE.reach))
  if (b >= 0) {
    board(p, RIDE.bubble, b)
    p.rideT = BUBBLE.time
    // düşerek girenin hızı içeride söner: baloncuk onunla birlikte dibe batmaz
    p.vy = Math.min(p.vy, BUBBLE.sink)
    h.bubbles[b].active = false
    h.bubbles[b].timer = BUBBLE.back
    return emit(w, 'bubble', h.bubbles[b].x, h.bubbles[b].y)
  }
  if (p.vy < 0 || p.dashTime > 0 || p.dropTimer > 0) return
  const feet = p.y + p.h
  const r = h.rails.findIndex((q, i) => {
    if (cx < q.x || cx > q.x + q.w || !free(i, RIDE.rail)) return false
    const y = railY(q, cx)
    return feet >= y - 1 && feet - p.vy * dt <= y + 3 + Math.abs(railSlope(q, cx) * p.vx * dt)
  })
  if (r < 0) return
  const m = railSlope(h.rails[r], cx)
  const len = Math.hypot(1, m)
  const v = (p.vx + p.vy * m) / len
  const dir = Math.abs(p.vx) > 20 ? Math.sign(p.vx) : Math.abs(m) > 0.1 ? Math.sign(m) : p.facing
  board(p, RIDE.rail, r)
  p.rideV = dir * Math.max(RAIL.min, Math.min(RAIL.max, Math.abs(v)))
  emit(w, 'rail', cx, feet)
}

/** Alevin ve alev korumasının süresi: yolcu balonda ya da hamurda taşınırken de işler, dash orada da söndürür. */
export function tickFlame(w: World, p: Player, dt: number, input: Input) {
  p.safe = Math.max(0, p.safe - dt)
  if (p.flame > 0) {
    const before = p.flame
    p.flame = input.dashPressed || p.swim ? 0 : Math.max(0, p.flame - dt)
    if (p.flame === 0) emit(w, 'flameOut', ...mid(p))
    else if (before > FLAME.warn && p.flame <= FLAME.warn) emit(w, 'flameWarn', ...mid(p))
  }
}

/** Taşınan yolcunun adımı; olağan fizik bu adımda atlanacaksa true. `movePlayer` başında, halattan önce çağrılır. */
export function moveHarika(w: World, h: Harika, p: Player, dt: number, input: Input, ix: number, iy: number): boolean {
  p.rideLock = Math.max(0, p.rideLock - dt)
  tickFlame(w, p, dt, input)
  if (input.dashPressed && h.hooks.length && p.ride !== RIDE.cannon && p.ride !== RIDE.hook) {
    const i = hookAt(w, h, p, ix, iy)
    if (i >= 0) {
      const dx = h.hooks[i].x - mid(p)[0]
      board(p, RIDE.hook, i)
      p.rideV = Math.abs(dx) > 14 ? Math.sign(dx) : ix
      emit(w, 'hook', h.hooks[i].x, h.hooks[i].y)
    }
  }
  if (p.ride === RIDE.none || p.ride === RIDE.shot) tryBoard(w, h, p, dt)
  if (p.ride === RIDE.none) {
    // ray ucunu az önce geçen yolcunun geç basışı da raydan zıplayıştır: her kenardaki pay (PHYS.coyote) burada yoktu, iki oyuncu
    // Oslo'da aynı uçtan düştü. Nöbet taşını çevirmez: raydan bırakış sayılmaz
    if (p.rideWas === RIDE.rail && p.rideT > 0) {
      p.rideT = p.grounded || p.wallDir !== 0 || p.dashTime > 0 ? 0 : p.rideT - dt
      if (p.rideT > 0 && p.buffer > 0) {
        leave(w, p, 'railOff', RAIL.lock, p.vx, -PHYS.jumpV * RAIL.jump, RAIL.keep)
        p.rideT = 0
      }
    }
    // yere basan artık raydan gelmiyor (düşüş ipucu buna bakar); kilit sürerken son taşıyan bilinmeli
    if (p.grounded && p.rideLock <= 0) p.rideWas = RIDE.none
    return false
  }
  // toptan uçan, çıktığı topa hemen geri girmesin: son taşıyan top sayılır
  if (p.ride !== RIDE.shot) p.rideWas = p.ride
  const blocked = (x: number, y: number) => w.boxHitsSolid(x, y, p.w, p.h)
  const lift = p.buffer > 0
  p.grounded = false
  p.runTime = 0

  if (p.ride === RIDE.rail) {
    const r = h.rails[p.rideI]
    const cx = p.x + p.w / 2
    const m = railSlope(r, cx)
    const len = Math.hypot(1, m)
    const dir = Math.sign(p.rideV)
    const was = Math.abs(p.rideV)
    const v = Math.max(RAIL.min, Math.min(RAIL.max, was + ((RAIL.pull * dir * m * dt) / len) * (railPace(was) / was)))
    // bırakınca kazanılan hız; ray boyunca yolcu daha ağır ilerler (`railPace`)
    const vx = (dir * v) / len
    const vy = vx * m
    if (input.dashPressed || iy > 0) {
      leave(w, p, 'railOff', RAIL.lock, vx, Math.max(0, vy), 0)
      return false
    }
    p.rideV = dir * v
    const go = railPace(v) / v
    if (lift) {
      leave(w, p, 'railOff', RAIL.lock, vx, vy * 0.5 - PHYS.jumpV * RAIL.jump, RAIL.keep)
      return true
    }
    const nx = cx + vx * go * dt
    if (nx <= r.x || nx >= r.x + r.w) {
      leave(w, p, 'railOff', RAIL.lock, vx, vy, RAIL.keep)
      p.rideT = w.level.noMercy ? 0 : PHYS.coyote
      return false
    }
    const ny = railY(r, nx) - p.h
    if (blocked(nx - p.w / 2, ny)) {
      // yol kapalı (perde, nöbet taşı): yolcu raydan düşmez, engelin önünde tutunur; açılınca kazandığı hızla sürer, isterse zıplar
      // (29 Aralık 2026, kullanıcı: "kayarken engele çarpınca ölmesin"; eskiden kopup alttaki suya düşüyordu)
      if (p.vx !== 0) emit(w, 'railStop', cx + dir * 6, p.y + p.h - 4)
      Object.assign(p, { rideV: dir * was, vx: 0, vy: 0, facing: dir })
      return true
    }
    Object.assign(p, { x: nx - p.w / 2, y: ny, vx: vx * go, vy: vy * go, facing: dir })
    return true
  }

  if (p.ride === RIDE.cannon) {
    const c = h.cannons[p.rideI]
    p.rideT += dt
    Object.assign(p, { x: c.x - p.w / 2, y: c.y - p.h / 2, vx: 0, vy: 0 })
    if (!lift && !input.dashPressed && p.rideT < CANNON.wait) return true
    const [dx, dy] = cannonDir(c, w.clock)
    Object.assign(p, { ride: RIDE.shot, rideLock: CANNON.lock, rideT: 0, buffer: 0, vx: dx * CANNON.speed, vy: dy * CANNON.speed })
    if (Math.abs(dx) > 0.1) p.facing = dx > 0 ? 1 : -1
    emit(w, 'shot', c.x, c.y)
    return true
  }

  if (p.ride === RIDE.shot) {
    p.rideT += dt
    // uçarken dash: düz uçuşu keser, dash olağan yoldan atılır
    if (input.dashPressed) {
      leave(w, p, 'shotEnd', CANNON.lock, p.vx, p.vy, 0)
      return false
    }
    const nx = p.x + p.vx * dt
    const ny = p.y + p.vy * dt
    if (blocked(nx, ny)) {
      leave(w, p, 'shotEnd', CANNON.lock, blocked(nx, p.y) ? 0 : p.vx * CANNON.keep, blocked(p.x, ny) ? 0 : p.vy * CANNON.keep, 0)
      return true
    }
    p.x = nx
    p.y = ny
    if (p.rideT >= CANNON.fly) leave(w, p, 'shotEnd', CANNON.lock, p.vx * CANNON.keep, p.vy * CANNON.keep, 0.2)
    return true
  }

  if (p.ride === RIDE.bubble) {
    p.rideT -= dt
    if (lift || input.dashPressed || p.rideT <= 0) {
      leave(w, p, 'pop', BUBBLE.lock, p.vx, lift ? -PHYS.jumpV : 0, 0)
      return !input.dashPressed
    }
    const to = (v: number, goal: number) => (v < goal ? Math.min(goal, v + BUBBLE.accel * dt) : Math.max(goal, v - BUBBLE.accel * dt))
    p.vx = to(p.vx, ix * BUBBLE.side)
    p.vy = to(p.vy, iy > 0 ? BUBBLE.sink : -BUBBLE.rise)
    if (blocked(p.x + p.vx * dt, p.y)) p.vx = 0
    p.x += p.vx * dt
    if (blocked(p.x, p.y + p.vy * dt)) p.vy = 0
    p.y += p.vy * dt
    return true
  }

  const q = h.hooks[p.rideI]
  const [cx, cy] = mid(p)
  const d = Math.hypot(q.x - cx, q.y - cy)
  const go = HOOK.speed * dt
  p.rideT += dt
  p.vx = ((q.x - cx) / Math.max(1, d)) * HOOK.speed
  p.vy = ((q.y - cy) / Math.max(1, d)) * HOOK.speed
  if (d <= go + 3) {
    leave(w, p, 'fling', HOOK.lock, p.rideV * HOOK.vx, -HOOK.vy, HOOK.keep)
    return true
  }
  const nx = p.x + p.vx * dt
  const ny = p.y + p.vy * dt
  if (blocked(nx, ny) || p.rideT > HOOK.time) leave(w, p, 'fling', HOOK.lock, p.vx * 0.4, Math.min(0, p.vy * 0.4), 0)
  else Object.assign(p, { x: nx, y: ny })
  return true
}

/** Ölüm yerine patlayan baloncuk: yolcuyu `safe` sn korur. Boşluğa düşeni kurtarmaz. */
export function bubbleSaves(w: World, p: Player): boolean {
  if (p.y > w.rows * T) return false
  if (p.ride === RIDE.bubble) {
    leave(w, p, 'pop', BUBBLE.lock, p.vx, -PHYS.jumpV * 0.6, 0)
    p.safe = BUBBLE.safe
  }
  return p.safe > 0
}

/* ── Dünya ───────────────────────────────────────────────── */

/** izafiyet: ayakta olan herkes bölgenin içinde, yerde ve duruyorsa dünya bekler */
export const timeHolds = (h: Harika, bodies: readonly Player[]) =>
  bodies.length > 0 && bodies.every((p) => p.grounded && Math.abs(p.vx) <= 8 && p.dashTime <= 0 && h.zones.some(([a, b]) => p.x + p.w / 2 >= a && p.x + p.w / 2 <= b))

/** yolcunun yansısının ortası (en yakın eksene göre); eksen 24 sütundan uzaksa null */
export function twinOf(h: Harika, p: Box): { i: number; x: number; y: number } | null {
  const [cx, cy] = mid(p)
  let i = -1
  h.twins.forEach((t, k) => {
    if (Math.abs(t.ax - cx) <= 24 * T && (i < 0 || Math.abs(t.ax - cx) < Math.abs(h.twins[i].ax - cx))) i = k
  })
  return i < 0 ? null : { i, x: 2 * h.twins[i].ax - cx, y: cy }
}

export function stepHarika(w: World, h: Harika, wdt: number) {
  // arenada horoz yok: yoldan kalan rüzgâr boss uyanınca diner, vuruşu oyuncunun elinden almaz
  if (h.vane && w.boss && w.boss.state !== 'sleep') {
    h.vane = 0
    emit(w, 'vane', w.boss.x + w.boss.w / 2, w.boss.y, 0)
  }
  for (const b of h.bubbles) {
    if (b.active || w.bodies().some((p) => p.ride === RIDE.bubble && h.bubbles[p.rideI] === b)) continue
    b.timer = Math.max(0, b.timer - wdt)
    if (b.timer === 0) b.active = true
  }
  for (const p of w.bodies()) {
    const at = (q: Spot) => Math.abs(p.x + p.w / 2 - q.x) < 13 && Math.abs(p.y + p.h / 2 - q.y) < 17
    for (const q of h.pots) {
      const next = q.n ? p.paint | q.n : 0
      if (next === p.paint || !at(q)) continue
      const was = p.paint
      p.paint = next
      // rengi değişince içinde bulunduğu taş katılaşacaksa boya bekler
      if (w.inSolid(p)) p.paint = was
      else emit(w, q.n ? 'paint' : 'wash', q.x, q.y, next)
    }
    // havada asılı gülün tepesindeki kuşa değmek de sayılır (elle oynanan Selanik: kuşun içinden geçildi, gül dönmedi). Yerdekinin üstünden
    // atlanır; yelkenli taşlı şehirde (Ushuaia) güle değmeden üstünden geçmek bulmacanın kendisidir, orada pay yoktur
    const tall = !w.platforms.some((pl) => pl.axis === 's')
    const v = h.vanes.findIndex((q) => at(q) || (tall && Math.abs(p.x + p.w / 2 - q.x) < 13 && p.y + p.h / 2 < q.y && p.y + p.h / 2 > q.y - VANE.top && !w.isSolid(Math.floor(q.x / T), Math.floor(q.y / T) + 1)))
    if (v >= 0 && p.vaneOn !== v) {
      h.vane = (h.vane === 0 ? 1 : h.vane === 1 ? -1 : 0) as -1 | 0 | 1
      emit(w, 'vane', h.vanes[v].x, h.vanes[v].y, h.vane)
    }
    p.vaneOn = v
    for (const q of h.fires)
      if (at(q) && !p.swim && p.dashTime <= 0) {
        if (p.flame === 0) emit(w, 'flame', q.x, q.y)
        p.flame = FLAME.time
      }
    const twin = h.twins.length ? twinOf(h, p) : null
    if (twin && !h.twins[twin.i].done) {
      const t = h.twins[twin.i]
      for (const l of t.lotus)
        if (!l.lit && Math.abs(l.x - twin.x) < TWIN.rx && Math.abs(l.y - twin.y) < TWIN.ry) {
          l.lit = true
          l.at = w.clock
          emit(w, 'lotus', l.x, l.y)
        }
      if (t.lotus.length && t.lotus.every((l) => l.lit)) {
        t.done = true
        emit(w, 'twin', t.ax, t.ty * T)
      }
    }
    for (const q of h.resets) {
      if (!at(q)) continue
      const far = w.crates.filter((c) => c.ice && Math.abs(c.hx! - q.x) < ICE_BLOCK.reach * T && (c.x !== c.hx || c.y !== c.hy))
      // yolcunun durduğu yere blok konmaz: çekilince kurulur
      if (!far.length || far.some((c) => w.bodies().some((b) => b.x < c.hx! + c.w && b.x + b.w > c.hx! && b.y < c.hy! + c.h && b.y + b.h > c.hy!))) continue
      for (const c of far) Object.assign(c, { x: c.hx, y: c.hy, rx: c.hx, ry: c.hy, vx: 0, vy: 0, sunk: 0 })
      emit(w, 'reset', q.x, q.y)
    }
  }
}

/** Dash ile çarpılan buz bloğu kaymaya başlar (sim.ts `moveX`) */
export function strikeIce(w: World, c: Crate, dir: 1 | -1) {
  c.vx = dir * ICE_BLOCK.speed
  emit(w, 'ice', c.x + c.w / 2, c.y + c.h / 2, dir)
}

/** Kayan bloğun adımı: taşa ya da başka bloğa dayanınca karoya oturur (sim.ts `updateCrates`, düşüşten önce) */
export function slideIce(w: World, c: Crate, dt: number) {
  if (!c.vx || c.vy !== 0) return
  const nx = c.x + c.vx * dt
  const other = w.crates.find((o) => o !== c && o.sunk <= 0 && nx < o.x + o.w && nx + c.w > o.x && c.y < o.y + o.h && c.y + c.h > o.y)
  if (!other && nx >= 0 && nx + c.w <= w.cols * T && !w.boxHitsSolid(nx, c.y, c.w, c.h)) {
    c.x = nx
    return
  }
  c.x = other ? (c.vx > 0 ? other.x - c.w : other.x + other.w) : c.vx > 0 ? Math.floor((nx + c.w) / T) * T - c.w : Math.ceil(nx / T) * T
  c.vx = 0
  emit(w, 'iceStop', c.x + c.w / 2, c.y + c.h / 2)
}

/** Yelkenli taş (`s`) ve dilek feneri (`l`): platformun bu adımdaki yeri. Yolcuyu sim.ts taşır. */
export function moveSail(w: World, h: Harika, pl: Platform, dt: number): [number, number] {
  if (pl.axis === 's') return [Math.max(pl.min, Math.min(pl.max, pl.x + h.vane * VANE.sail * dt)), pl.y]
  pl.vt = Math.max(0, pl.vt! - dt)
  if (pl.vs === 0 || pl.vs === 3) {
    if (w.bodies().some((b) => b.flame > 0 && b.x < pl.x + pl.w + 3 && b.x + b.w > pl.x - 3 && b.y < pl.y + 12 && b.y + b.h > pl.y - 3)) {
      Object.assign(pl, { vs: 1, vt: FLAME.catch })
      emit(w, 'lantern', pl.x + pl.w / 2, pl.y)
    }
  }
  if (pl.vs === 1) {
    // kenarına değen feneri kaçırmaz: ateş kâğıdı doldurana dek bekler, üstüne basılınca kalkar
    if (pl.vt > 0 && !w.bodies().some((b) => b.grounded && b.x < pl.x + pl.w && b.x + b.w > pl.x && Math.abs(b.y + b.h - pl.y) < 2)) return [pl.x, pl.y]
    pl.vt = 0
    const y = Math.max(pl.min, pl.y - FLAME.rise * dt)
    if (y === pl.min) Object.assign(pl, { vs: 2, vt: FLAME.hold })
    return [pl.x, y]
  }
  if (pl.vs === 2 && pl.vt === 0) pl.vs = 3
  if (pl.vs !== 3) return [pl.x, pl.y]
  const y = Math.min(pl.max, pl.y + FLAME.fall * dt)
  if (y === pl.max) pl.vs = 0
  return [pl.x, y]
}

/** blok suyun en üst karosunda yüzer: altındaki karo su, onun üstü de suysa zemindir */
export const floatsOn = (w: World, tx: number, ty: number) => {
  const wet = (y: number) => w.tile(tx, y) === SWIM || w.tile(tx, y) === WATER
  return wet(ty) && wet(ty - 1)
}

/* ── Bayrak, ölüm, görüntü ───────────────────────────────── */

export function saveHarika(h: Harika, p: Player) {
  h.cpVane = h.vane
  h.cpPaint = p.paint
}

/** Ölünce (ya da `fresh`: meydan kapısından geçince) rüzgâr, boya, baloncuk, fener ve yelkenli taş. Yanan nilüfer kalır. */
export function resetHarika(w: World, h: Harika, fresh: boolean) {
  if (fresh) h.cpVane = h.cpPaint = 0
  h.vane = h.cpVane
  w.player.paint = h.cpPaint
  for (const b of h.bubbles) Object.assign(b, { active: true, timer: 0 })
  for (const pl of w.platforms) {
    if (pl.axis === 's') pl.x = pl.home!
    else if (pl.axis === 'l') Object.assign(pl, { y: pl.max, vs: 0, vt: 0 })
  }
}

export const packHarika = (h: Harika): HarikaSave => ({
  bubbles: h.bubbles.map((b) => [b.active, b.timer]),
  vane: h.vane,
  cpVane: h.cpVane,
  cpPaint: h.cpPaint,
  lit: h.twins.map((t) => t.lotus.map((l) => l.lit)),
})

export function unpackHarika(h: Harika, s: HarikaSave) {
  s.bubbles.forEach(([active, timer], i) => Object.assign(h.bubbles[i], { active, timer }))
  Object.assign(h, { vane: s.vane, cpVane: s.cpVane, cpPaint: s.cpPaint })
  s.lit.forEach((lit, i) => {
    const t = h.twins[i]
    lit.forEach((on, k) => (t.lotus[k].lit = on))
    t.done = lit.length > 0 && lit.every(Boolean)
  })
}
