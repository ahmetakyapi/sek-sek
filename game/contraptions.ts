/**
 * Dört düzenek (23 Aralık 2026): çözülen halat köprü (`õ`), jimnastik çubuğu (`°`), vana ve havuz (`ý Ý ù Ù ÿ`), devrilen sütun (`þ`).
 * Sabitler, haritadan kurulum ve durum adımı burada; gövdenin hareketi (tutunma, basma, dash çarpması) sim.ts'te, çizim contraptionDraw.ts'te.
 * Rastgelelik yok: her şey dünya saatiyle (kum saati durdurur) ve gövdelerin yeriyle ilerler; yarım kalan hâl anlık görüntüde taşınır.
 */
import type { Box, Platform, Player, World } from './sim'
import { T } from './types'

/** köprü kalası: örülüyken tek yönlü tahta, kopunca boşluk */
export const SLACK = 46
/** havuz karosu: ortası su yüzünün altındaysa derin su, değilse boşluk */
export const POOL = 47
/** sütun karosu: katılığı `Duzenek.solid`ten (ayakta kendi yeri, devrilince yattığı satır) */
export const PILLAR = 48

/**
 * Çözülen halat köprü: basılan uçtan `warn` sn titrer, sonra kalaslar `speed` px/sn ile sırayla kopar (koşu 100, zayıf oyuncu 92: koşan
 * hep önde kalır, duran düşer). Son kalas da kopunca `empty` sn sonra köprü yeniden örülür. `tremble`: kalas kopmadan önceki titreme (yalnız çizim).
 */
export const ROPE_BRIDGE = { warn: 0.4, speed: 84, empty: 2.5, tremble: 0.45 } as const
/**
 * Jimnastik çubuğu: havadaki yolcu `reach` px yakındaysa tutunur; çubuk yukarıdaysa eller gövde ortasının `hands` px üstünden uzanır (eskiden başı
 * halkanın içindeyken tutmuyordu: Los Angeles ve Chongqing, elle oynandı). `radius` yarıçapla `period` sn'de bir tur döner. Zıplayınca
 * teğet yönünde `launch` px/sn ile çıkar (29 Aralık 2026, kullanıcı: dönüş "çok az" yavaşladı, 1,1 → 1,25), `keep` sn havada az döner. `lock`: bırakılan çubuk bu süre yeniden tutmaz (`regrab` sonra başka çubuk tutar).
 */
export const BAR = { reach: 20, hands: 8, radius: 18, period: 1.25, launch: 360, keep: 0.4, regrab: 0.08, lock: 0.5 } as const
/** yolcunun gövde ortası (cx, cy) çubuğa ne kadar uzak: fizik ve halkanın çizimi aynı ölçüyü kullanır */
export const barGap = (b: { x: number; y: number }, cx: number, cy: number) => Math.hypot(b.x - cx, Math.min(cy - b.y, 0) + Math.max(0, cy - b.y - BAR.hands))
/** Vana ve havuz: su yüzünün en yavaş (uçlarda) ve en hızlı (ortada) hızı, yavaşlamanın başladığı uzaklık; şamandıranın gövdesi */
export const POOLS = { slow: 14, fast: 48, ease: T, buoy: 8 } as const
/** Devrilen sütun: çatırdama, devrilme, yatık bekleme (köprü olmadıysa), doğrulma ve oturma sekmesi süreleri; ucuna çıkış hızı (px/sn); tabanın bu kadar altından gelen vuruş da sayılır (px); boyu (karo) */
export const PILLARS = { crack: 0.25, fall: 0.35, stay: 2, rise: 0.5, settle: 0.4, climb: 220, reach: 14, min: 2, max: 12 } as const

export interface RopeBridge {
  ty: number
  x0: number
  x1: number
  /** 0 örülü · 1 soldan sağa çözülüyor · -1 sağdan sola */
  dir: -1 | 0 | 1
  /** çözülme başlayalı geçen süre (sn) */
  t: number
}

export interface Pool {
  x0: number
  x1: number
  /** dolu ve inik su yüzü, havuzun dibi (px) */
  top: number
  low: number
  bottom: number
  /** şu anki su yüzü (px) */
  y: number
  full: boolean
  start: boolean
  /** son bayraktaki hâli */
  cp: boolean
}

export interface Valve extends Box {
  pool: number
  pressed: boolean
}

export interface Pillar {
  tx: number
  /** en alt karosunun satırı */
  ty: number
  n: number
  /** 0 ayakta · 1 çatırdıyor · 2 devriliyor · 3 yatıyor · 4 doğruluyor · 5 taşa çarptı, geri geliyor */
  s: 0 | 1 | 2 | 3 | 4 | 5
  dir: 1 | -1
  t: number
  /** kalıcı köprü olduğu yön (0: değil) ve son bayraktaki hâli */
  rest: -1 | 0 | 1
  cp: -1 | 0 | 1
}

export interface Duzenek {
  bridges: RopeBridge[]
  bridgeOf: Map<number, RopeBridge>
  bars: { x: number; y: number }[]
  pools: Pool[]
  poolOf: Map<number, number>
  valves: Valve[]
  pillars: Pillar[]
  /** sütunların şu an katı olan karoları ve içinde gövde kaldığı için bekletilenler */
  solid: Set<number>
  hold: Set<number>
}

export interface DuzenekSave {
  bridges: Array<[-1 | 0 | 1, number]>
  pools: Array<[number, boolean, boolean]>
  valves: boolean[]
  pillars: Array<[Pillar['s'], 1 | -1, number, -1 | 0 | 1, -1 | 0 | 1]>
  hold: number[]
}

/* ── Kurulum ─────────────────────────────────────────────────── */

/** Haritadan düzenekler; hiçbiri yoksa null. Şamandıralar platform olduğundan ayrıca `buildBuoys` ile eklenir. */
export function buildDuzenek(map: string[], cols: number): Duzenek | null {
  if (!map.some((r) => /[õ°ùÙýÝÿþ]/.test(r))) return null
  const at = (tx: number, ty: number) => map[ty]?.[tx] ?? ' '
  const d: Duzenek = { bridges: [], bridgeOf: new Map(), bars: [], pools: [], poolOf: new Map(), valves: [], pillars: [], solid: new Set(), hold: new Set() }
  const valves: { tx: number; ty: number; full: boolean }[] = []
  for (let ty = 0; ty < map.length; ty++)
    for (let tx = 0; tx < cols; tx++) {
      const ch = at(tx, ty)
      if (ch === 'õ' && at(tx - 1, ty) !== 'õ') {
        let x1 = tx
        while (at(x1 + 1, ty) === 'õ') x1++
        const b: RopeBridge = { ty, x0: tx, x1, dir: 0, t: 0 }
        d.bridges.push(b)
        for (let x = tx; x <= x1; x++) d.bridgeOf.set(ty * cols + x, b)
      } else if (ch === '°') d.bars.push({ x: tx * T + T / 2, y: ty * T + T / 2 })
      else if (ch === 'ý' || ch === 'Ý') valves.push({ tx, ty, full: ch === 'Ý' })
      else if (ch === 'þ' && at(tx, ty + 1) !== 'þ') {
        let n = 1
        while (n < PILLARS.max && at(tx, ty - n) === 'þ') n++
        d.pillars.push({ tx, ty, n, s: 0, dir: 1, t: 0, rest: 0, cp: 0 })
      }
    }
  buildPools(d, at, map.length, cols)
  for (const v of valves) {
    const pool = nearestPool(d, v.tx, v.ty, cols)
    d.valves.push({ x: v.tx * T + 2, y: v.ty * T + 1, w: 12, h: 15, pool, pressed: false })
    if (v.full && pool >= 0) {
      const q = d.pools[pool]
      Object.assign(q, { full: true, start: true, cp: true, y: q.top })
    }
  }
  settleSolid(d, cols)
  return d
}

/** havuz: dört yönden değen `ù Ù ÿ` karoları; içinde kalan vana, çubuk ve toplanacak şeyler de (en az iki yanı havuzsa) sudur */
function buildPools(d: Duzenek, at: (tx: number, ty: number) => string, rows: number, cols: number) {
  const wet = new Set<number>()
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) if ('ùÙÿ'.includes(at(tx, ty))) wet.add(ty * cols + tx)
  for (let ty = 0; ty < rows; ty++)
    for (let tx = 0; tx < cols; tx++) {
      const ch = at(tx, ty)
      // üç yanı havuz olan boş karo havuzun içidir
      const need = ch === ' ' ? 3 : 'ýÝ°C$!K*'.includes(ch) ? 2 : 5
      if ([at(tx - 1, ty), at(tx + 1, ty), at(tx, ty - 1), at(tx, ty + 1)].filter((c) => 'ùÙÿ'.includes(c)).length >= need) wet.add(ty * cols + tx)
    }
  for (const first of wet) {
    if (d.poolOf.has(first)) continue
    const id = d.pools.length
    const stack = [first]
    d.poolOf.set(first, id)
    const q = { x0: Infinity, x1: -Infinity, top: Infinity, bottom: -Infinity, deep: Infinity }
    while (stack.length) {
      const k = stack.pop()!
      const tx = k % cols
      const ty = Math.floor(k / cols)
      q.x0 = Math.min(q.x0, tx)
      q.x1 = Math.max(q.x1, tx)
      q.top = Math.min(q.top, ty * T)
      q.bottom = Math.max(q.bottom, ty * T + T)
      if (at(tx, ty) === 'Ù') q.deep = Math.min(q.deep, ty * T)
      for (const n of [tx > 0 ? k - 1 : -1, tx < cols - 1 ? k + 1 : -1, k - cols, k + cols])
        if (wet.has(n) && !d.poolOf.has(n)) {
          d.poolOf.set(n, id)
          stack.push(n)
        }
    }
    const low = Math.min(q.deep, q.bottom)
    d.pools.push({ x0: q.x0, x1: q.x1, top: q.top, low, bottom: q.bottom, y: low, full: false, start: false, cp: false })
  }
}

/** vana en yakın havuzu yönetir (karo uzaklığı: yatay + dikey; eşitlikte soldaki, sonra üstteki) */
function nearestPool(d: Duzenek, tx: number, ty: number, cols: number) {
  let best = -1
  let far = Infinity
  for (const [k, id] of d.poolOf) {
    const gap = Math.abs((k % cols) - tx) + Math.abs(Math.floor(k / cols) - ty)
    const q = d.pools[id]
    const b = d.pools[best]
    if (gap < far || (gap === far && (q.x0 < b.x0 || (q.x0 === b.x0 && q.top < b.top)))) {
      best = id
      far = gap
    }
  }
  return best
}

/** şamandıralar (`ÿ`; bitişik karolar tek platform): su yüzüyle gider, dibe ya da tavanına gelince durur */
export function buildBuoys(d: Duzenek, map: string[], cols: number): Platform[] {
  const out: Platform[] = []
  map.forEach((row, ty) => {
    for (let tx = 0; tx < cols; tx++) {
      if (row[tx] !== 'ÿ' || row[tx - 1] === 'ÿ') continue
      let n = 1
      while (row[tx + n] === 'ÿ') n++
      const pool = d.poolOf.get(ty * cols + tx)!
      const inPool = (y: number) => Array.from({ length: n }, (_, i) => d.poolOf.get(y * cols + tx + i) === pool).every(Boolean)
      let y0 = ty
      while (inPool(y0 - 1)) y0--
      let y1 = ty
      while (inPool(y1 + 1)) y1++
      const pl: Platform = { x: tx * T, y: 0, w: n * T, h: POOLS.buoy, axis: 'w', pool, min: y0 * T, max: (y1 + 1) * T - POOLS.buoy, dir: 1, speed: 0, dx: 0, dy: 0 }
      pl.y = buoyY(pl, d)
      out.push(pl)
    }
  })
  return out
}

export const buoyY = (pl: Platform, d: Duzenek) => Math.max(pl.min, Math.min(pl.max, d.pools[pl.pool!].y))

/* ── Halat köprü ─────────────────────────────────────────────── */

const planks = (b: RopeBridge) => b.x1 - b.x0 + 1
/** kalasın kopma anı (çözülme başından sn) */
export const plankAt = (b: RopeBridge, tx: number) => ROPE_BRIDGE.warn + (((b.dir < 0 ? b.x1 - tx : tx - b.x0) + 1) * T) / ROPE_BRIDGE.speed
/** kalas yerinde mi */
export const plankOn = (b: RopeBridge, tx: number) => b.dir === 0 || b.t < plankAt(b, tx)
/** köprünün boşaldığı ve yeniden örüldüğü an */
export const bridgeEnd = (b: RopeBridge) => ROPE_BRIDGE.warn + (planks(b) * T) / ROPE_BRIDGE.speed

/** yerdeki gövdenin bastığı köprü çözülmeye başlar: gövdeye yakın uçtan (tam ortada soldan) */
export function treadBridge(w: World, d: Duzenek, p: Player) {
  const ty = Math.floor((p.y + p.h + 1) / T)
  for (let tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w - 0.001) / T); tx++) {
    const b = tx >= 0 && tx < w.cols ? d.bridgeOf.get(ty * w.cols + tx) : undefined
    if (!b || b.dir !== 0) continue
    const off = p.x + p.w / 2 - ((b.x0 + b.x1 + 1) / 2) * T
    b.dir = off < 0.01 ? 1 : -1
    b.t = 0
    w.events.push({ type: 'ropeCreak', x: (b.dir > 0 ? b.x0 : b.x1 + 1) * T, y: b.ty * T })
  }
}

function stepBridges(w: World, d: Duzenek, dt: number) {
  for (const b of d.bridges) {
    if (b.dir === 0) continue
    const before = b.t
    b.t += dt
    for (let tx = b.x0; tx <= b.x1; tx++) {
      const at = plankAt(b, tx)
      if (before < at && b.t >= at) w.events.push({ type: 'ropeSnap', x: tx * T + T / 2, y: b.ty * T })
    }
    if (b.t < bridgeEnd(b) + ROPE_BRIDGE.empty) continue
    b.dir = 0
    b.t = 0
  }
}

/* ── Vana ve havuz ───────────────────────────────────────────── */

export const poolMoving = (q: Pool) => q.y !== (q.full ? q.top : q.low)

function stepPools(w: World, d: Duzenek, dt: number) {
  const bodies = [w.player, w.partner].filter((b): b is Player => !!b && !b.dead)
  for (const v of d.valves) {
    const on = bodies.some((b) => b.x < v.x + v.w && b.x + b.w > v.x && b.y < v.y + v.h && b.y + b.h > v.y)
    if (on && !v.pressed && v.pool >= 0) {
      const q = d.pools[v.pool]
      q.full = !q.full
      w.events.push({ type: 'valve', x: v.x + v.w / 2, y: v.y + v.h / 2, up: q.full })
    }
    v.pressed = on
  }
  for (const q of d.pools) {
    if (!poolMoving(q)) continue
    const edge = Math.min(q.y - q.top, q.low - q.y)
    const v = POOLS.slow + (POOLS.fast - POOLS.slow) * Math.min(1, Math.max(0, edge) / POOLS.ease)
    q.y = q.full ? Math.max(q.top, q.y - v * dt) : Math.min(q.low, q.y + v * dt)
  }
}

/** şamandıranın yanında ya da altında mı: açık suda kulaç oradan üstüne çıkarır */
export function buoyBeside(w: World, p: Player) {
  return w.platforms.some((pl) => pl.axis === 'w' && p.x < pl.x + pl.w + 2 * T && p.x + p.w > pl.x - 2 * T && Math.abs(p.y - pl.y) < 1.5 * T)
}

/* ── Devrilen sütun ──────────────────────────────────────────── */

/** sütunun çizim açısı: 0 dik, 1 yatık (`dir` yönüne); çatırdarken hafif titrer */
export function pillarLean(q: Pillar) {
  if (q.s === 2) return (q.t / PILLARS.fall) ** 2
  // oturunca kısa, sönen iki sekme: ağırlığı okunur; ucu en çok 2-3 piksel kalkar, üstündekinin bacağına girmez
  if (q.s === 3) return 1 - Math.min(0.05, 1.6 / (q.n * T)) * Math.abs(Math.sin((Math.PI * q.t) / 0.16)) * Math.max(0, 1 - q.t / PILLARS.settle)
  if (q.s === 4) return 1 - (1 - (1 - q.t / PILLARS.rise) ** 2)
  if (q.s === 5) return 0.14 * Math.sin(Math.PI * Math.min(1, q.t / PILLARS.rise))
  return 0
}

/** devrilirken süpürdüğü çeyrek daire boş mu */
function clearSwing(w: World, q: Pillar, dir: 1 | -1) {
  for (let dy = 0; dy < q.n; dy++)
    for (let dx = 1; dx <= q.n; dx++) if (Math.hypot(dx, dy) <= q.n && w.isSolid(q.tx + dir * dx, q.ty - dy)) return false
  return true
}

/** yatınca köprü olur mu: ucu katı bir karoya oturur ve altında en az bir boşluk vardır (düz zemine yatan sütun geri kalkar, yolu bozmaz) */
function spans(w: World, q: Pillar, dir: 1 | -1) {
  if (!w.isSolid(q.tx + dir * q.n, q.ty + 1)) return false
  for (let i = 1; i < q.n; i++) if (!w.isSolid(q.tx + dir * i, q.ty + 1)) return true
  return false
}

/** şu an devrilse kalıcı köprü olur mu (çizimdeki ipucu) */
export const landsAt = (w: World, q: Pillar, dir: 1 | -1) => clearSwing(w, q, dir) && spans(w, q, dir)

/**
 * Sütunun katı karoları. Devrilirken (`s` 2) ayak yeri katı kalır: köprü oturana dek yolcu önündeki boşluğa giremez
 * (28 Aralık 2026, kullanıcı: "tutarsız, bazen yere düşülüyor").
 */
function pillarCells(q: Pillar, cols: number) {
  if (q.s === 3) return Array.from({ length: q.n }, (_, i) => q.ty * cols + q.tx + q.dir * (i + 1))
  if (q.s === 4) return []
  return Array.from({ length: q.n }, (_, i) => (q.ty - i) * cols + q.tx)
}

function settleSolid(d: Duzenek, cols: number) {
  d.solid.clear()
  for (const q of d.pillars) for (const k of pillarCells(q, cols)) d.solid.add(k)
}

/** Hâli değişen sütunun karoları yeniden kurulur; yeni katılaşan karo bir gövdenin içindeyse o çıkana dek boştur. */
function resolid(w: World, d: Duzenek) {
  const before = new Set(d.solid)
  settleSolid(d, w.cols)
  for (const k of d.solid) if (!before.has(k) && inBody(w, k)) d.hold.add(k)
  for (const k of [...d.hold]) if (!d.solid.has(k)) d.hold.delete(k)
}

function inBody(w: World, k: number) {
  const x = (k % w.cols) * T
  const y = Math.floor(k / w.cols) * T
  const bodies: Box[] = [w.player, w.partner].filter((b): b is Player => !!b && !b.dead)
  return [...bodies, ...w.crates.filter((c) => c.sunk <= 0)].some((b) => b.x < x + T && b.x + b.w > x && b.y < y + T && b.y + b.h > y)
}

/**
 * Yatan sütun zeminden bir karo yüksektir: ucuna yürüyen yolcu takılmaz, basamak çıkar gibi üstüne yükselir (`PILLARS.climb` px/sn).
 * `nx`: bu adımda varılacak yer. Yükselirken true: yatay hız korunur.
 */
export function climbPillar(w: World, d: Duzenek, p: Player, nx: number, dir: 1 | -1, dt: number): boolean {
  const ty = Math.floor((p.y + p.h - 1) / T)
  const tx = Math.floor((dir > 0 ? nx + p.w - 0.001 : nx) / T)
  if (p.vy < 0 || !d.pillars.some((q) => q.s === 3 && q.ty === ty && (tx - q.tx) * q.dir >= 1 && (tx - q.tx) * q.dir <= q.n)) return false
  const top = ty * T - p.h
  if (w.boxHitsSolid(nx, top, p.w, p.h) || w.boxHitsSolid(p.x, top, p.w, p.h)) return false
  p.y = Math.max(top, p.y - PILLARS.climb * dt)
  p.vy = 0
  return true
}

/** Oturan köprünün içinde kalan yolcu üstüne çıkarılır; üstü doluysa karolar o çıkana dek boş kalır (`hold`). */
function liftOnto(w: World, q: Pillar) {
  const x0 = (q.dir > 0 ? q.tx + 1 : q.tx - q.n) * T
  const top = q.ty * T
  for (const p of [w.player, w.partner]) {
    if (!p || p.dead || p.x + p.w <= x0 || p.x >= x0 + q.n * T || p.y + p.h <= top || p.y >= top + T || w.boxHitsSolid(p.x, top - p.h, p.w, p.h)) continue
    p.y = top - p.h
    p.vy = Math.min(p.vy, 0)
  }
}

/** Yatay (ya da çapraz) dash'in çarptığı ayakta sütun çatırdamaya başlar. `x`: çarpılan yüzün hemen ötesi.
 * Gövde kutusu çizilen yolcunun alt yarısıdır: ayaklı sütuna alttan zıplayanın eli sütuna değerken kutusu ayağa çarpar. Vuruş yine sayılır
 * (`PILLARS.reach`; 29 Aralık 2026, kullanıcı: "Napoli'de buraya da vurulmuyor atladıktan sonra").
 */
export function strikePillar(w: World, d: Duzenek, p: Player, dir: 1 | -1) {
  const tx = Math.floor((dir > 0 ? p.x + p.w + T / 2 : p.x - T / 2) / T)
  const q = d.pillars.find((c) => c.tx === tx && c.s === 0 && p.y < (c.ty + 1) * T + PILLARS.reach && p.y + p.h > (c.ty - c.n + 1) * T)
  if (!q) return
  Object.assign(q, { s: 1, dir, t: 0 })
  w.events.push({ type: 'pillarCrack', x: q.tx * T + T / 2, y: q.ty * T })
}

function stepPillars(w: World, d: Duzenek, dt: number) {
  let changed = false
  for (const q of d.pillars) {
    if (q.s === 0 || (q.rest !== 0 && q.t >= PILLARS.settle)) continue
    q.t += dt
    const to = (s: Pillar['s']) => {
      Object.assign(q, { s, t: 0 })
      changed = true
    }
    if (q.s === 1 && q.t >= PILLARS.crack) {
      const free = clearSwing(w, q, q.dir)
      to(free ? 2 : 5)
      if (!free) w.events.push({ type: 'pillarStuck', x: q.tx * T + T / 2, y: q.ty * T, other: landsAt(w, q, -q.dir as 1 | -1) })
    }
    else if (q.s === 2 && q.t >= PILLARS.fall) {
      if (spans(w, q, q.dir)) q.rest = q.dir
      liftOnto(w, q)
      to(3)
      w.events.push({ type: 'pillarFall', x: (q.tx + q.dir * q.n) * T + T / 2, y: (q.ty + 1) * T, rest: q.rest !== 0 })
    } else if (q.s === 3 && !q.rest && q.t >= PILLARS.stay) {
      to(4)
      w.events.push({ type: 'pillarBack', x: q.tx * T + T / 2, y: q.ty * T })
    } else if ((q.s === 4 || q.s === 5) && q.t >= PILLARS.rise) to(0)
  }
  if (changed) resolid(w, d)
  for (const k of [...d.hold]) if (!inBody(w, k)) d.hold.delete(k)
}

/* ── Adım, doğuş, kayıt ──────────────────────────────────────── */

export function stepDuzenek(w: World, d: Duzenek, dt: number) {
  stepBridges(w, d, dt)
  stepPools(w, d, dt)
  if (d.pillars.length) stepPillars(w, d, dt)
}

/** bayrak: havuzların istenen seviyesi ve yatık köprüler saklanır */
export function saveDuzenek(d: Duzenek) {
  for (const q of d.pools) q.cp = q.full
  for (const q of d.pillars) q.cp = q.rest
}

/** ölünce son bayraktaki hâle, meydan kapısından geçince (`fresh`) yazıldığı hâle döner; köprüler örülür */
export function resetDuzenek(w: World, d: Duzenek, fresh: boolean) {
  for (const b of d.bridges) Object.assign(b, { dir: 0, t: 0 })
  for (const q of d.pools) {
    if (fresh) q.cp = q.start
    q.full = q.cp
    q.y = q.full ? q.top : q.low
  }
  for (const v of d.valves) v.pressed = false
  for (const q of d.pillars) {
    if (fresh) q.cp = 0
    Object.assign(q, { s: q.cp ? 3 : 0, dir: q.cp || 1, t: q.cp ? PILLARS.settle : 0, rest: q.cp })
  }
  for (const pl of w.platforms) if (pl.axis === 'w') Object.assign(pl, { y: buoyY(pl, d), dy: 0 })
  resolid(w, d)
}

export const packDuzenek = (d: Duzenek): DuzenekSave => ({
  bridges: d.bridges.map((b) => [b.dir, b.t]),
  pools: d.pools.map((q) => [q.y, q.full, q.cp]),
  valves: d.valves.map((v) => v.pressed),
  pillars: d.pillars.map((q) => [q.s, q.dir, q.t, q.rest, q.cp]),
  hold: [...d.hold],
})

export function unpackDuzenek(d: Duzenek, s: DuzenekSave, cols: number) {
  s.bridges.forEach(([dir, t], i) => Object.assign(d.bridges[i], { dir, t }))
  s.pools.forEach(([y, full, cp], i) => Object.assign(d.pools[i], { y, full, cp }))
  s.valves.forEach((pressed, i) => (d.valves[i].pressed = pressed))
  s.pillars.forEach(([q, dir, t, rest, cp], i) => Object.assign(d.pillars[i], { s: q, dir, t, rest, cp }))
  settleSolid(d, cols)
  d.hold = new Set(s.hold)
}
