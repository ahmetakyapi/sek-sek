/**
 * Spor sınavı (23 Aralık 2026): topla hedef vurup kapı açma. Saf mantık; hareket kancaları sim.ts'te, çizim sporDraw.ts'te.
 *
 * Ortak iskelet her spor türü için aynıdır: bir skor tabelası (`BOARDS`) bir sınavdır (`Sinav`); top, hedef ve kapı en yakın tabelaya
 * bağlanır (karo uzaklığı). Top yerde durur, değen eline alır (`Top.by`), dash tuşu dash yerine topu atar; kaçan top `life` sn sonra ya da
 * suya, dikene, boşluğa düşünce yerine döner. Bütün hedefler vurulunca kapı (`Ð`) kalıcı açılır. Vurulan hedef anahtar gibidir: ölünce de
 * vurulmuş kalır; top ölünce yerine döner. Türün kendine özgü yanı yalnız `TURLER` kaydındadır: topun fiziği, atışın hızı, hedefin sayılması.
 *
 * Basket: `å` top · `ã` pota (sabit) · `Ã` raylı pota (satırında iki `|` arasında yatay, yoksa sütununda iki `:` arasında dikey) · `Å` tabela ·
 * `Ð` spor kapısı. Pano topun durduğu yerin ters yanındadır.
 */
import type { Player, World } from './sim'
import { ONEWAY, SPIKE_DOWN, SPIKE_UP, SWIM, WATER } from './sim'
import { T } from './types'

/** spor kapısı: sınavı tamamlanana dek katı */
export const SPORT_GATE = 49

export type SporTuru = 'basket'
/** tabela harfi → sınavın türü */
const BOARDS: Readonly<Record<string, SporTuru>> = { Å: 'basket' }

export interface Hedef {
  /** yolun ortası, salınım (px), açısal hız ve başlangıç açısı; `up`: ray dikey */
  mx: number
  my: number
  amp: number
  omega: number
  a0: number
  up: boolean
  /** pano hangi yanda */
  back: 1 | -1
  hit: boolean
  /** vurulduğu saat (yalnız çizim) */
  at: number
}

export interface Sinav {
  tur: SporTuru
  /** tabelanın sol karosu, satırı ve genişliği (karo) */
  tx: number
  ty: number
  w: number
  hedefler: Hedef[]
  /** kapı karoları (y * cols + x) */
  gates: number[]
  done: boolean
  /** tamamlandığı saat (yalnız çizim) */
  at: number
}

export interface Top {
  sinav: number
  /** merkezi ve durduğu yer (px) */
  x: number
  y: number
  hx: number
  hy: number
  vx: number
  vy: number
  /** 0 yerinde · 1 elde · 2 havada · 3 yerine dönüyor */
  s: 0 | 1 | 2 | 3
  /** elde tutan: 0 oyuncu, 1 eş */
  by: 0 | 1
  /** hâlin süresi (sn); eldeyken dripling evresi */
  t: number
  /** bu atış sayı oldu */
  in: boolean
}

export interface Spor {
  sinavlar: Sinav[]
  toplar: Top[]
  gateOf: Map<number, number>
}

export interface SporSave {
  hits: boolean[][]
  toplar: Array<[number, number, number, number, Top['s'], 0 | 1, number, boolean]>
}

interface Tur {
  /** topun yarıçapı (px), yerçekimi, sekme oranı, en uzun serbest süresi (sn) */
  r: number
  gravity: number
  bounce: number
  life: number
  /** atış hızı (px/sn); yön yolcunun baktığı yandır */
  launch: (p: Player) => [number, number]
  /** top bu adımda hedefi vurdu mu (px, py: adımdan önceki yeri); çember ve pano gibi parçalardan sektirme de burada */
  hit: (w: World, h: Hedef, b: Top, px: number, py: number) => boolean
}

/** çemberin yarı genişliği, panonun çemberin ortasına uzaklığı, üst ve alt payı (px) */
export const POTA = { rim: 13, board: 16, up: 22, down: 5, speed: 34, period: 3 } as const
/** yeniden alınabilme beklemesi, sayıdan sonra ve dönüşte geçen süre (sn), topun en çok taşınacağı uzaklık (karo), dripling periyodu */
export const TOP = { again: 0.35, net: 0.7, back: 0.5, range: 40, dribble: 0.42 } as const
/** basket atışı: yerden ve zıplamanın tepesinden hız; tepe payı `soft`..`full` dikey hız arasında dolar */
export const BASKET = { ground: [110, 290], top: [150, 330], soft: 90, full: 300 } as const

/** atışın yüksekliği: 0 yerden, 1 zıplamanın tepesinden */
export const shotLift = (p: Player) => (p.grounded || p.hang ? 0 : Math.max(0, Math.min(1, (BASKET.full - Math.abs(p.vy)) / (BASKET.full - BASKET.soft))))

export const TURLER: Record<SporTuru, Tur> = {
  basket: {
    r: 5,
    gravity: 620,
    bounce: 0.62,
    life: 3,
    launch: (p) => {
      const k = shotLift(p)
      const mix = (i: 0 | 1) => BASKET.ground[i] + (BASKET.top[i] - BASKET.ground[i]) * k
      return [p.facing * mix(0), -mix(1)]
    },
    hit: (w, h, b, px, py) => {
      const [hx, hy] = hedefAt(h, w.clock)
      const r = TURLER.basket.r
      // sayı: merkez çember çizgisini yukarıdan aşağı, çemberin içinden geçer
      if (!h.hit && py < hy && b.y >= hy && b.vy > 0 && Math.abs(b.x - hx) < POTA.rim - 2) return true
      // pano: yan yüzünden sektirir
      const bx = hx + h.back * POTA.board
      const side = Math.sign(px - bx)
      if (b.y > hy - POTA.up && b.y < hy + POTA.down && Math.abs(b.x - bx) < r && b.vx * side < 0) {
        b.vx *= -0.55
        b.x = bx + side * r
        w.events.push({ type: 'ballRim', x: b.x, y: b.y })
      }
      // çemberin iki ucu
      for (const e of [-1, 1]) {
        const dx = b.x - (hx + e * POTA.rim)
        const dy = b.y - hy
        const d = Math.hypot(dx, dy)
        const into = d > 0 ? (b.vx * dx + b.vy * dy) / d : 0
        if (d >= r - 1 || d === 0 || into >= 0) continue
        b.vx -= 1.6 * into * (dx / d)
        b.vy -= 1.6 * into * (dy / d)
        w.events.push({ type: 'ballRim', x: b.x, y: b.y })
      }
      return false
    },
  },
}

/** hedefin o saatteki yeri (çemberin ortası) */
export function hedefAt(h: Hedef, clock: number): [number, number] {
  const off = h.amp ? -h.amp * Math.cos(h.omega * clock + h.a0) : 0
  return h.up ? [h.mx, h.my + off] : [h.mx + off, h.my]
}

/** Haritadan spor sınavları; tabela yoksa null (top, hedef ve kapı bağsız kalmasın: `sporProblem` söyler). */
export function buildSpor(map: readonly string[], cols: number, mirror = false): Spor | null {
  const sinavlar: Sinav[] = []
  const cells: { ch: string; tx: number; ty: number }[] = []
  map.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      const ch = row[tx]
      const tur = BOARDS[ch]
      if (tur && row[tx - 1] !== ch) {
        let w = 1
        while (row[tx + w] === ch) w++
        sinavlar.push({ tur, tx, ty, w, hedefler: [], gates: [], done: false, at: -9 })
      } else if ('åãÃÐ'.includes(ch)) cells.push({ ch, tx, ty })
    }
  })
  if (!sinavlar.length) return null
  const nearest = (tx: number, ty: number) => {
    const gap = (s: Sinav) => Math.max(0, s.tx - tx, tx - s.tx - s.w + 1) + Math.abs(s.ty - ty)
    return sinavlar.reduce((best, s, i) => (gap(s) < gap(sinavlar[best]) ? i : best), 0)
  }
  const spor: Spor = { sinavlar, toplar: [], gateOf: new Map() }
  for (const c of cells) {
    if (c.ch !== 'å') continue
    const sinav = nearest(c.tx, c.ty)
    const x = c.tx * T + T / 2
    const y = (c.ty + 1) * T - TURLER[sinavlar[sinav].tur].r
    spor.toplar.push({ sinav, x, y, hx: x, hy: y, vx: 0, vy: 0, s: 0, by: 0, t: 0, in: false })
  }
  // kapı sütunu bütün hâlinde bağlanır: en yakın karosunun tabelası
  const gates = new Set(cells.filter((c) => c.ch === 'Ð').map((c) => c.ty * cols + c.tx))
  for (const start of [...gates]) {
    if (!gates.delete(start)) continue
    const group = [start]
    for (let i = 0; i < group.length; i++) for (const n of [group[i] - 1, group[i] + 1, group[i] - cols, group[i] + cols]) if (gates.delete(n)) group.push(n)
    const near = group.map((k) => ({ s: nearest(k % cols, Math.floor(k / cols)), k }))
    const gap = ({ s, k }: { s: number; k: number }) => Math.abs(sinavlar[s].tx - (k % cols)) + Math.abs(sinavlar[s].ty - Math.floor(k / cols))
    const { s } = near.reduce((a, b) => (gap(b) < gap(a) ? b : a))
    sinavlar[s].gates.push(...group)
    for (const k of group) spor.gateOf.set(k, s)
  }
  const at = (tx: number, ty: number) => map[ty]?.[tx] ?? ' '
  for (const c of cells) {
    if (c.ch !== 'ã' && c.ch !== 'Ã') continue
    const sinav = nearest(c.tx, c.ty)
    const x = c.tx * T + T / 2
    const y = c.ty * T + T / 2
    const ball = spor.toplar.find((b) => b.sinav === sinav)
    const back = (ball && ball.hx !== x ? (x > ball.hx ? 1 : -1) : mirror ? -1 : 1) as 1 | -1
    const h: Hedef = { mx: x, my: y, amp: 0, omega: 0, a0: 0, up: false, back, hit: false, at: -9 }
    if (c.ch === 'Ã') rail(h, c.tx, c.ty, at, map.length, cols, mirror)
    sinavlar[sinav].hedefler.push(h)
  }
  for (const s of sinavlar) s.hedefler.sort((a, b) => a.mx - b.mx || a.my - b.my)
  return spor
}

/** raylı hedef: `|` … `|` arasında yatay, yoksa `:` … `:` arasında dikey; yazıldığı yerden başlar, ayna haritada aynasını izler */
function rail(h: Hedef, tx: number, ty: number, at: (tx: number, ty: number) => string, rows: number, cols: number, mirror: boolean) {
  const seek = (dx: number, dy: number, mark: string) => {
    for (let x = tx + dx, y = ty + dy; x >= 0 && x < cols && y >= 0 && y < rows; x += dx, y += dy) {
      if (at(x, y) === mark) return dx ? x : y
      if (at(x, y) === '#') return null
    }
    return null
  }
  const flat = [seek(-1, 0, '|'), seek(1, 0, '|')]
  const tall = [seek(0, -1, ':'), seek(0, 1, ':')]
  h.up = flat[0] === null || flat[1] === null
  const [a, b] = h.up ? tall : flat
  if (a === null || b === null) return
  const lo = (a + 1) * T + T / 2
  const hi = (b - 1) * T + T / 2
  if (hi <= lo) return
  const own = h.up ? h.my : h.mx
  const sign = mirror && !h.up ? -1 : 1
  h.amp = (sign * (hi - lo)) / 2
  h.omega = Math.min(POTA.speed / ((hi - lo) / 2), (Math.PI * 2) / POTA.period)
  if (h.up) h.my = (lo + hi) / 2
  else h.mx = (lo + hi) / 2
  h.a0 = Math.acos(Math.max(-1, Math.min(1, ((lo + hi) / 2 - own) / h.amp)))
}

/** Haritadaki ilk spor sınavı sorunu (Türkçe, arayüz t() ile çevirir); yoksa null */
export function sporProblem(map: readonly string[]): string | null {
  const cols = Math.max(0, ...map.map((r) => r.length))
  const spor = buildSpor(map, cols)
  if (!spor) return map.some((r) => /[åãÃÐ]/.test(r)) ? 'Top, pota ya da spor kapısı var ama skor tabelası yok.' : null
  for (const [i, s] of spor.sinavlar.entries()) {
    if (!s.hedefler.length || !spor.toplar.some((b) => b.sinav === i)) return 'Her skor tabelasına en az bir top ve bir pota gerekir (en yakın tabelaya bağlanır).'
    if (!s.gates.length) return 'Skor tabelasının açacağı bir spor kapısı yok.'
  }
  return null
}

export const score = (s: Sinav) => s.hedefler.filter((h) => h.hit).length

/** yolcunun elindeki top */
export const heldBall = (w: World, p: Player) => w.spor?.toplar.find((b) => b.s === 1 && b.by === (p === w.partner ? 1 : 0))

/** eldeki topun yeri: yerde sektirir, havada göğsünde tutar (`t` dripling evresi, `r` topun yarıçapı) */
export function heldAt(p: Player, t: number, r: number): [number, number] {
  const u = (t / TOP.dribble) % 1
  return [p.x + p.w / 2 + p.facing * (p.grounded ? 9 : 6), p.grounded ? p.y + p.h - r - 9 * Math.abs(2 * u - 1) : p.y + 1]
}

/** topun elden çıktığı yer: başın üstü, baktığı yan */
const handAt = (p: Player): [number, number] => [p.x + p.w / 2 + p.facing * 5, p.y - 5]

/** Elinde top olan yolcunun dash tuşu: topu atar. Atıldıysa true (dash atılmaz). */
export function throwBall(w: World, p: Player): boolean {
  const b = heldBall(w, p)
  if (!b) return false
  ;[b.x, b.y] = handAt(p)
  ;[b.vx, b.vy] = TURLER[w.spor!.sinavlar[b.sinav].tur].launch(p)
  Object.assign(b, { s: 2, t: 0, in: false })
  w.events.push({ type: 'ballThrow', x: b.x, y: b.y })
  return true
}

/** atış önizlemesi: şu an atılsa topun yolu (yalnız çizim; `n` nokta, nokta başına 0,05 sn) */
export function aimPath(w: World, p: Player, n: number): [number, number][] {
  const b = heldBall(w, p)
  if (!b) return []
  const tur = TURLER[w.spor!.sinavlar[b.sinav].tur]
  const [x, y] = handAt(p)
  const [vx, vy] = tur.launch(p)
  const out: [number, number][] = []
  for (let i = 1; i <= n; i++) {
    const t = i * 0.05
    const q: [number, number] = [x + vx * t, y + vy * t + (tur.gravity * t * t) / 2]
    if (w.boxHitsSolid(q[0] - 2, q[1] - 2, 4, 4)) break
    out.push(q)
  }
  return out
}

function home(b: Top) {
  Object.assign(b, { x: b.hx, y: b.hy, vx: 0, vy: 0, s: 0, t: 0, in: false })
}

function fly(w: World, b: Top, dt: number) {
  const s = w.spor!.sinavlar[b.sinav]
  const tur = TURLER[s.tur]
  const px = b.x
  const py = b.y
  b.vy += tur.gravity * dt
  const solid = (x: number, y: number) => w.boxHitsSolid(x - tur.r, y - tur.r, tur.r * 2, tur.r * 2)
  const thump = (v: number) => {
    if (Math.abs(v) > 60) w.events.push({ type: 'ballBounce', x: b.x, y: b.y, power: Math.min(1, Math.abs(v) / 320) })
  }
  b.x += b.vx * dt
  if (solid(b.x, b.y)) {
    b.x = px
    thump(b.vx)
    b.vx *= -tur.bounce
  }
  b.y += b.vy * dt
  const row = Math.floor((b.y + tur.r) / T)
  const deck = b.vy > 0 && w.tile(Math.floor(b.x / T), row) === ONEWAY && py + tur.r <= row * T + 0.5
  if (deck || solid(b.x, b.y)) {
    b.y = py
    thump(b.vy)
    b.vy *= -tur.bounce
    b.vx *= 0.86
    if (Math.abs(b.vy) < 24) b.vy = 0
  }
  for (const h of s.hedefler) {
    if (!tur.hit(w, h, b, px, py)) continue
    h.hit = true
    h.at = w.clock
    Object.assign(b, { in: true, t: 0, vx: b.vx * 0.15, vy: 70 })
    const left = s.hedefler.length - score(s)
    w.events.push({ type: 'ballScore', x: b.x, y: b.y, left })
    if (left === 0) {
      s.done = true
      s.at = w.clock
      const k = s.gates[Math.floor(s.gates.length / 2)] ?? 0
      w.events.push({ type: 'sportDone', x: (k % w.cols) * T + T / 2, y: Math.floor(k / w.cols) * T + T / 2 })
    }
  }
}

/** Sınavların adımı: `dt` yolcunun, `wdt` dünyanın adımı (kum saati havadaki topu durdurur) */
export function stepSpor(w: World, spor: Spor, dt: number, wdt: number) {
  const bodies = [w.player, w.partner]
  for (const b of spor.toplar) {
    const s = spor.sinavlar[b.sinav]
    if (b.s === 1) {
      const p = bodies[b.by]
      if (!p || p.dead) {
        home(b)
        continue
      }
      if (s.done || p.swim || p.inv || Math.abs(p.x - b.hx) > TOP.range * T) {
        Object.assign(b, { s: 3, t: 0 })
        continue
      }
      const beat = Math.floor(b.t / TOP.dribble + 0.5)
      b.t += dt
      ;[b.x, b.y] = heldAt(p, b.t, TURLER[s.tur].r)
      if (p.grounded && Math.floor(b.t / TOP.dribble + 0.5) > beat) w.events.push({ type: 'ballDribble', x: b.x, y: p.y + p.h })
      continue
    }
    if (b.s === 2) {
      b.t += wdt
      if (wdt > 0) fly(w, b, wdt)
      const t = w.tile(Math.floor(b.x / T), Math.floor(b.y / T))
      const lost = b.y > w.rows * T + 20 || t === WATER || t === SWIM || t === SPIKE_UP || t === SPIKE_DOWN
      if (lost || b.t > (b.in ? TOP.net : TURLER[s.tur].life)) Object.assign(b, { s: 3, t: 0 })
    } else if (b.s === 3) {
      b.t += dt
      if (b.t >= TOP.back) home(b)
    }
    if (s.done || b.in || !(b.s === 0 || (b.s === 2 && b.t > TOP.again))) continue
    const r = TURLER[s.tur].r + 1
    const who = bodies.findIndex((p) => p && !p.dead && !p.swim && !p.inv && !heldBall(w, p) && b.x + r > p.x && b.x - r < p.x + p.w && b.y + r > p.y - 8 && b.y - r < p.y + p.h)
    if (who < 0) continue
    bodies[who]!.dashQueued = 0
    Object.assign(b, { s: 1, by: who, t: 0, vx: 0, vy: 0 })
    w.events.push({ type: 'ballPick', x: b.x, y: b.y })
  }
}

/** ölünce ve meydan kapısında toplar yerine döner; vurulmuş hedefler ve açık kapılar kalır */
export const resetSpor = (spor: Spor) => spor.toplar.forEach(home)

export const packSpor = (spor: Spor): SporSave => ({
  hits: spor.sinavlar.map((s) => s.hedefler.map((h) => h.hit)),
  toplar: spor.toplar.map((b) => [b.x, b.y, b.vx, b.vy, b.s, b.by, b.t, b.in]),
})

export function unpackSpor(spor: Spor, save: SporSave) {
  save.hits.forEach((hits, i) => {
    const s = spor.sinavlar[i]
    hits.forEach((hit, k) => (s.hedefler[k].hit = hit))
    s.done = s.hedefler.length > 0 && hits.every(Boolean)
  })
  save.toplar.forEach(([x, y, vx, vy, s, by, t, inn], i) => Object.assign(spor.toplar[i], { x, y, vx, vy, s, by, t, in: inn }))
}
