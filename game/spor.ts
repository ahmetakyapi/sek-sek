/**
 * Spor sınavı (23 Aralık 2026): topla hedef vurup kapı açma. Saf mantık; hareket kancaları sim.ts'te, çizim sporDraw.ts'te.
 *
 * Ortak iskelet her spor türü için aynıdır: bir skor tabelası (`BOARDS`) bir sınavdır (`Sinav`); top, hedef ve kapı en yakın tabelaya
 * bağlanır (karo uzaklığı). Top yerde durur, değen eline alır (`Top.by`), dash tuşu dash yerine topu atar; kaçan top `life` sn sonra ya da
 * suya, dikene, boşluğa düşünce yerine döner. Bütün hedefler vurulunca kapı (`Ð`) kalıcı açılır. Vurulan hedef anahtar gibidir: ölünce de
 * vurulmuş kalır; top ölünce yerine döner. Türün kendine özgü yanı yalnız `TURLER` kaydındadır: topun fiziği, atışın hızı, hedefin sayılması.
 *
 * Her parça kendi türünün en yakın tabelasına bağlanır; `Ð` spor kapısı ve `ķ` gezen engel en yakın tabelaya (türüne bakmadan).
 * Basket: `å` top · `ã` pota (sabit) · `Ã` raylı pota (satırında iki `|` arasında yatay, yoksa sütununda iki `:` arasında dikey) · `Å` tabela.
 *   Pano topun durduğu yerin ters yanındadır.
 * Bowling: `æ` top (dash yuvarlar; faul çizgisinden ileri taşınmaz) · `ł` lobut · `Æ` tabela.
 * Hokey: `ħ` pak (dash ile çarpılır; yukarı çapraz dash kaldırır) · `Ł` kale · `Ħ` tabela.
 * Masa tenisi: `ŧ` robot (masa ve top ondan doğar) · `Ŧ` tabela, genişliği gereken karşılık.
 * Sek sek: `œ` kare (yan yana karolar tek kare; bir karo tek ayak, fazlası çift ayak) · `Œ` tabela, genişliği tur.
 * `ķ` gezen engel (bowlingde takoz, hokeyde kaleci): yalnız topu keser, ray sonları pota gibidir.
 */
import type { Player, World } from './sim'
import { ONEWAY, SPIKE_DOWN, SPIKE_UP, SWIM, WATER } from './sim'
import { T } from './types'

/** spor kapısı: sınavı tamamlanana dek katı */
export const SPORT_GATE = 49

/** topu oyuncunun attığı ya da vurduğu türler */
type TopluTur = 'basket' | 'bowling' | 'hokey'
export type SporTuru = TopluTur | 'tenis' | 'sek'
/** tabela harfi → sınavın türü */
const BOARDS: Readonly<Record<string, SporTuru>> = { Å: 'basket', Æ: 'bowling', Ħ: 'hokey', Ŧ: 'tenis', Œ: 'sek' }
/** parça harfi → türü */
const PARTS: Readonly<Record<string, SporTuru>> = { å: 'basket', ã: 'basket', Ã: 'basket', æ: 'bowling', ł: 'bowling', ħ: 'hokey', Ł: 'hokey', ŧ: 'tenis', œ: 'sek' }
/** bütün spor karoları (düzenleyici ve denetim) */
export const SPOR_CHARS = [...Object.keys(BOARDS), ...Object.keys(PARTS), 'ķ', 'Ð'].join('')

/** yolun ortası, salınım (px), açısal hız ve başlangıç açısı; `up`: ray dikey */
export interface Ray {
  mx: number
  my: number
  amp: number
  omega: number
  a0: number
  up: boolean
}

/** sek sekte ve masa tenisinde hedef gerekli tur ya da karşılıktır: yeri turun bittiği kare, robotun masası */
export interface Hedef extends Ray {
  /** pano hangi yanda */
  back: 1 | -1
  hit: boolean
  /** vurulduğu saat (yalnız çizim) */
  at: number
}

/** sek sek karesi: sütunları (dahil), satırı */
export interface Kare {
  x0: number
  x1: number
  ty: number
}

export interface Sek {
  /** başlangıçtan bitişe sıralı kareler; taşın düşebileceği karelerin sırası */
  kareler: Kare[]
  taslar: number[]
  /** bu turda basılan kare sayısı, oynayan (0 oyuncu, 1 eş), o karede geçen süre (sn) */
  step: number
  by: 0 | 1
  t: number
  /** son hatanın ve son turun saati (yalnız çizim) */
  foul: number
  turn: number
}

export interface Robot {
  /** robotun ortası ve zemini (px); `dir`: oyuncunun durduğu yan */
  x: number
  ground: number
  dir: 1 | -1
}

export interface Sinav {
  tur: SporTuru
  /** tabelanın sol karosu, satırı ve genişliği (karo) */
  tx: number
  ty: number
  w: number
  hedefler: Hedef[]
  engeller: Ray[]
  sek: Sek | null
  robot: Robot | null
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
  sek: Array<[number, 0 | 1, number] | null>
}

interface Tur {
  /** topun yarıçapı (px), yerçekimi, sekme oranı, en uzun serbest süresi (sn) */
  r: number
  gravity: number
  bounce: number
  life: number
  /** yere her değişte (yuvarlanırken her adımda) kalan yatay hız oranı */
  drag: number
  /** topun durduğu yerden en çok taşınacağı uzaklık (karo); 0: ele alınmaz */
  carry: number
  /** topun elden çıktığı yer ve atış hızı (px/sn); yön yolcunun baktığı yandır */
  from: (p: Player) => [number, number]
  launch: (p: Player) => [number, number]
  /** vurduğu hedeften sonra kalan hız oranı; yoksa top o atışı bitirir */
  through?: number
  /** top bu adımda hedefi vurdu mu (px, py: adımdan önceki yeri); çember ve pano gibi parçalardan sektirme de burada */
  hit: (w: World, h: Hedef, b: Top, px: number, py: number) => boolean
}

/** çemberin yarı genişliği, panonun çemberin ortasına uzaklığı, üst ve alt payı (px) */
export const POTA = { rim: 13, board: 16, up: 22, down: 5, speed: 34, period: 3 } as const
/** yeniden alınabilme beklemesi, sayıdan sonra ve dönüşte geçen süre (sn), dripling periyodu, yuvarlanan topun durmuş sayıldığı hız */
export const TOP = { again: 0.35, net: 0.7, back: 0.5, dribble: 0.42, still: 16 } as const
/** gezen engel: ortasından yanı, üstü ve altı (px), en yüksek ortalama hızı (px/sn), en kısa gidiş dönüşü (sn) */
export const ENGEL = { side: 6, up: 14, down: 8, speed: 44, period: 2.6 } as const
/** bowling: topun hızı, lobuttan sonra kalan hız oranı, faul çizgisi (karo) */
export const BOWLING = { speed: 260, keep: 0.62, line: 3 } as const
/** hokey: düz ve kaldırma vuruşu (px/sn), dash gövdesine eklenen değme payı (px: yan, alt), aynı dash iki kez vurmasın (sn) */
export const HOKEY = { flat: 330, lift: [210, 230], side: 6, foot: 14, again: 0.25 } as const
/**
 * masa tenisi: servis aralığı ve kurulma süresi (sn), karşılık sayısına göre hız (px/sn), yerçekimi, top yarıçapı; masanın robota uzaklığı,
 * boyu, yüksekliği ve topun masada sektiği oran; oyuncunun durduğu yerin masa ucuna uzaklığı; raketin öne, arkaya ve dikey erişimi (px)
 */
export const TENIS = { period: 2.4, warn: 0.5, speed: [118, 132, 146], gravity: 420, r: 3, gap: 14, table: 96, high: 13, bounce: 0.6, stand: 30, front: 36, behind: 10, tall: 24, back: 190, near: 18 } as const
/** sek sek: tek ayak üstünde durulabilen süre (sn); taşın üstünden atlanan en geniş ara (karo) ve en çok satır farkı */
export const SEK = { balance: 1.5, gap: 3, rise: 1 } as const
/** basket atışı: yerden ve zıplamanın tepesinden hız; tepe payı `soft`..`full` dikey hız arasında dolar */
export const BASKET = { ground: [110, 290], top: [150, 330], soft: 90, full: 300 } as const

/** atışın yüksekliği: 0 yerden, 1 zıplamanın tepesinden */
export const shotLift = (p: Player) => (p.grounded || p.hang ? 0 : Math.max(0, Math.min(1, (BASKET.full - Math.abs(p.vy)) / (BASKET.full - BASKET.soft))))

/** topun elden çıktığı yer: başın üstü, baktığı yan */
const handAt = (p: Player): [number, number] => [p.x + p.w / 2 + p.facing * 5, p.y - 5]

export const TURLER: Record<TopluTur, Tur> = {
  bowling: {
    r: 6,
    gravity: 620,
    bounce: 0.25,
    life: 3.2,
    drag: 0.9985,
    carry: BOWLING.line,
    through: BOWLING.keep,
    from: (p) => [p.x + p.w / 2 + p.facing * 5, p.y + p.h - 6.5],
    launch: (p) => [p.facing * BOWLING.speed, 0],
    hit: (_, h, b) => !h.hit && Math.abs(b.x - h.mx) < 10 && b.y > h.my - 14 && b.y < h.my + 9,
  },
  hokey: {
    r: 4,
    gravity: 620,
    bounce: 0.75,
    life: 3,
    drag: 0.996,
    carry: 0,
    from: handAt,
    launch: (p) => (p.dashDir[1] < -0.3 ? [Math.sign(p.dashDir[0]) * HOKEY.lift[0], -HOKEY.lift[1]] : [Math.sign(p.dashDir[0]) * HOKEY.flat, 0]),
    hit: (w, h, b, px, py) => {
      const front = h.mx - h.back * 8
      const far = h.mx + h.back * 8
      const top = h.my - 24
      if (b.y > h.my + 9) return false
      // gol: ağızdan içeri; arkadan ve üstten gelen filede seker
      if (b.y > top) {
        if ((px - front) * h.back <= 0 && (b.x - front) * h.back > 0) return !h.hit
        if ((px - far) * h.back < 0 || (b.x - far) * h.back >= 0) return false
        b.x = px
        b.vx *= -0.5
      } else {
        if (py + 4 > top || b.y + 4 < top || b.vy <= 0 || Math.abs(b.x - h.mx) > 10) return false
        b.y = top - 4
        b.vy *= -0.5
      }
      w.events.push({ type: 'ballRim', x: b.x, y: b.y })
      return false
    },
  },
  basket: {
    r: 5,
    gravity: 620,
    bounce: 0.62,
    life: 3,
    drag: 0.86,
    carry: 40,
    from: handAt,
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

const toplu = (tur: SporTuru): tur is TopluTur => tur in TURLER
/** topun yarıçapı (px) */
export const topR = (tur: SporTuru) => (toplu(tur) ? TURLER[tur].r : TENIS.r)

/** hedefin (çemberin ortası) ya da engelin o saatteki yeri */
export function hedefAt(h: Ray, clock: number): [number, number] {
  const off = h.amp ? -h.amp * Math.cos(h.omega * clock + h.a0) : 0
  return h.up ? [h.mx, h.my + off] : [h.mx + off, h.my]
}

/** sek sek karesinin karosu: altı ya da ucu taşsa taş, havadaysa tek yönlü tahta */
export function sekSolid(map: readonly string[], tx: number, ty: number) {
  const at = (x: number, y: number) => map[y]?.[x] ?? ' '
  let a = tx
  let b = tx
  while (at(a - 1, ty) === 'œ') a--
  while (at(b + 1, ty) === 'œ') b++
  return at(tx, ty + 1) === '#' || at(a - 1, ty) === '#' || at(b + 1, ty) === '#'
}

/** Haritadan spor sınavları; tabela yoksa null (kendi türünden tabelası olmayan parça kurulmaz: `sporProblem` söyler). */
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
        sinavlar.push({ tur, tx, ty, w, hedefler: [], engeller: [], sek: null, robot: null, gates: [], done: false, at: -9 })
      } else if (ch === 'Ð' || ch === 'ķ' || PARTS[ch]) cells.push({ ch, tx, ty })
    }
  })
  if (!sinavlar.length) return null
  const gap = (s: Sinav, tx: number, ty: number) => Math.max(0, s.tx - tx, tx - s.tx - s.w + 1) + Math.abs(s.ty - ty)
  /** en yakın tabela; `tur` verilirse yalnız o türden (yoksa -1) */
  const nearest = (tx: number, ty: number, tur?: SporTuru) =>
    sinavlar.reduce((best, s, i) => ((!tur || s.tur === tur) && (best < 0 || gap(s, tx, ty) < gap(sinavlar[best], tx, ty)) ? i : best), -1)
  const spor: Spor = { sinavlar, toplar: [], gateOf: new Map() }
  const ball = (sinav: number, x: number, y: number) => spor.toplar.push({ sinav, x, y, hx: x, hy: y, vx: 0, vy: 0, s: 0, by: 0, t: 0, in: false })
  const own = cells.flatMap((c) => {
    const sinav = nearest(c.tx, c.ty, PARTS[c.ch])
    return sinav < 0 ? [] : [{ ...c, sinav, x: c.tx * T + T / 2, y: c.ty * T + T / 2 }]
  })
  for (const c of own) if ('åæħ'.includes(c.ch)) ball(c.sinav, c.x, (c.ty + 1) * T - topR(sinavlar[c.sinav].tur))
  // kapı sütunu bütün hâlinde bağlanır: en yakın karosunun tabelası
  const gates = new Set(cells.filter((c) => c.ch === 'Ð').map((c) => c.ty * cols + c.tx))
  for (const start of [...gates]) {
    if (!gates.delete(start)) continue
    const group = [start]
    for (let i = 0; i < group.length; i++) for (const n of [group[i] - 1, group[i] + 1, group[i] - cols, group[i] + cols]) if (gates.delete(n)) group.push(n)
    const near = group.map((k) => {
      const at = [k % cols, Math.floor(k / cols)] as const
      const s = nearest(...at)
      return { s, d: gap(sinavlar[s], ...at) }
    })
    const { s } = near.reduce((a, b) => (b.d < a.d ? b : a))
    sinavlar[s].gates.push(...group)
    for (const k of group) spor.gateOf.set(k, s)
  }
  const at = (tx: number, ty: number) => map[ty]?.[tx] ?? ' '
  const still = (x: number, y: number): Ray => ({ mx: x, my: y, amp: 0, omega: 0, a0: 0, up: false })
  for (const c of own) {
    const s = sinavlar[c.sinav]
    if (c.ch === 'ķ') s.engeller.push(rail(still(c.x, c.y), c.tx, c.ty, at, map.length, cols, mirror, ENGEL))
    if (c.ch === 'ŧ' && !s.robot) {
      const gate = s.gates.length ? s.gates[0] % cols : mirror ? -1 : cols
      s.robot = { x: c.x, ground: (c.ty + 1) * T, dir: gate > c.tx ? -1 : 1 }
      const [x, y] = muzzle(s.robot)
      ball(c.sinav, x, y)
      for (let i = 0; i < s.w; i++) s.hedefler.push({ ...still(tableEnd(s.robot), c.y), back: 1, hit: false, at: -9 })
    }
    if (!'ãÃłŁ'.includes(c.ch)) continue
    const from = spor.toplar.find((b) => b.sinav === c.sinav)
    const back = (from && from.hx !== c.x ? (c.x > from.hx ? 1 : -1) : mirror ? -1 : 1) as 1 | -1
    const h: Hedef = { ...still(c.x, c.y), back, hit: false, at: -9 }
    if (c.ch === 'Ã') rail(h, c.tx, c.ty, at, map.length, cols, mirror, POTA)
    s.hedefler.push(h)
  }
  sinavlar.forEach((s, i) => {
    if (s.tur === 'sek') buildSek(s, own.filter((c) => c.sinav === i && c.ch === 'œ'), mirror)
    else s.hedefler.sort((a, b) => a.mx - b.mx || a.my - b.my)
  })
  return spor
}

function buildSek(s: Sinav, cells: { tx: number; ty: number }[], mirror: boolean) {
  const kareler: Kare[] = []
  for (const { tx, ty } of cells) {
    const last = kareler[kareler.length - 1]
    if (last && last.ty === ty && last.x1 === tx - 1) last.x1 = tx
    else kareler.push({ x0: tx, x1: tx, ty })
  }
  kareler.sort((a, b) => (mirror ? b.x1 - a.x1 : a.x0 - b.x0) || b.ty - a.ty)
  // taş yalnız iki komşusunun arası tek zıplayışla geçilen, ucta olmayan kareye düşer
  const taslar = kareler.flatMap((_, i) => {
    if (i === 0 || i === kareler.length - 1) return []
    const [a, b] = [kareler[i - 1], kareler[i + 1]]
    return Math.max(b.x0 - a.x1, a.x0 - b.x1) - 1 <= SEK.gap && Math.abs(a.ty - b.ty) <= SEK.rise ? [i] : []
  })
  s.sek = { kareler, taslar, step: 0, by: 0, t: 0, foul: -9, turn: -9 }
  if (!kareler.length) return
  for (let i = 0; i < s.w; i++) {
    const k = kareler[i % 2 ? 0 : kareler.length - 1]
    s.hedefler.push({ mx: ((k.x0 + k.x1 + 1) / 2) * T, my: k.ty * T, amp: 0, omega: 0, a0: 0, up: false, back: 1, hit: false, at: -9 })
  }
}

/** taşın durduğu kare (tur başına değişir), yoksa -1 */
export const tasAt = (k: Sek, tur: number) => (k.taslar.length ? k.taslar[(tur + (k.taslar.length >> 1)) % k.taslar.length] : -1)

/** turun kare sırası: çift turlar baştan sona, tek turlar sondan başa; taşlı kare atlanır */
export function sekOrder(k: Sek, tur: number): number[] {
  const tas = tasAt(k, tur)
  const all = k.kareler.map((_, i) => i).filter((i) => i !== tas)
  return tur % 2 ? all.reverse() : all
}

/** raylı hedef: `|` … `|` arasında yatay, yoksa `:` … `:` arasında dikey; yazıldığı yerden başlar, ayna haritada aynasını izler */
function rail<R extends Ray>(h: R, tx: number, ty: number, at: (tx: number, ty: number) => string, rows: number, cols: number, mirror: boolean, pace: { speed: number; period: number }): R {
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
  if (a === null || b === null) return h
  const lo = (a + 1) * T + T / 2
  const hi = (b - 1) * T + T / 2
  if (hi <= lo) return h
  const own = h.up ? h.my : h.mx
  const sign = mirror && !h.up ? -1 : 1
  h.amp = (sign * (hi - lo)) / 2
  h.omega = Math.min(pace.speed / ((hi - lo) / 2), (Math.PI * 2) / pace.period)
  if (h.up) h.my = (lo + hi) / 2
  else h.mx = (lo + hi) / 2
  h.a0 = Math.acos(Math.max(-1, Math.min(1, ((lo + hi) / 2 - own) / h.amp)))
  return h
}

/** Haritadaki ilk spor sınavı sorunu (Türkçe, arayüz t() ile çevirir); yoksa null */
export function sporProblem(map: readonly string[]): string | null {
  const text = map.join('')
  if (![...SPOR_CHARS].some((ch) => text.includes(ch))) return null
  const boards = new Set(Object.keys(BOARDS).flatMap((ch) => (text.includes(ch) ? [BOARDS[ch]] : [])))
  if (Object.keys(PARTS).some((ch) => text.includes(ch) && !boards.has(PARTS[ch])) || !boards.size) return 'Spor parçası var ama o sporun skor tabelası yok.'
  const spor = buildSpor(map, Math.max(...map.map((r) => r.length)))!
  const solid = (x: number, y: number) => '#œ'.includes(map[y]?.[x] ?? '#')
  for (const [i, s] of spor.sinavlar.entries()) {
    const ball = spor.toplar.some((b) => b.sinav === i)
    if (s.tur === 'basket' && !(ball && s.hedefler.length)) return 'Basket tabelasına en az bir top ve bir pota gerekir (en yakın tabelaya bağlanır).'
    if (s.tur === 'bowling' && !(ball && s.hedefler.length)) return 'Bowling tabelasına en az bir top ve bir lobut gerekir.'
    if (s.tur === 'hokey' && !(ball && s.hedefler.length)) return 'Hokey tabelasına en az bir pak ve bir kale gerekir.'
    if (s.robot) {
      const { x, ground, dir } = s.robot
      const row = ground / T
      for (let k = 0; k < 11; k++) {
        const tx = Math.floor(x / T) + dir * k
        if (!solid(tx, row) || [1, 2, 3].some((up) => solid(tx, row - up))) return 'Masa tenisi robotunun önünde on karo düz zemin ve üç karo boşluk gerekir.'
      }
    } else if (s.tur === 'tenis') return 'Masa tenisi tabelasına bir robot gerekir.'
    if (s.sek) {
      if (s.sek.kareler.length < 5) return 'Sek sek tabelasına en az beş kare gerekir (yan yana karolar tek karedir).'
      if (s.sek.taslar.length < 2) return 'Sek sekte taşın düşeceği en az iki kare gerekir: komşu karelerin arası üç karoyu, yüksekliği bir satırı geçmesin.'
    }
    if (s.engeller.some((e) => !e.amp)) return 'Gezen engelin iki ray sonu yok.'
    if (!s.gates.length) return 'Skor tabelasının açacağı bir spor kapısı yok.'
  }
  return null
}

export const score = (s: Sinav) => s.hedefler.filter((h) => h.hit).length

/** yolcunun elindeki top */
export const heldBall = (w: World, p: Player) => w.spor?.toplar.find((b) => b.s === 1 && b.by === (p === w.partner ? 1 : 0))

/** eldeki topun yeri: basket topunu yerde sektirir, havada göğsünde tutar (`t` dripling evresi); bowling topu yanında durur */
export function heldAt(p: Player, t: number, tur: SporTuru): [number, number] {
  const r = topR(tur)
  if (tur === 'bowling') return [p.x + p.w / 2 + p.facing * 8, p.y + 8]
  const u = (t / TOP.dribble) % 1
  return [p.x + p.w / 2 + p.facing * (p.grounded ? 9 : 6), p.grounded ? p.y + p.h - r - 9 * Math.abs(2 * u - 1) : p.y + 1]
}

/** Spor sınavında dash tuşu: eldeki topu atar ya da gelen masa tenisi topuna vurur. İşe yaradıysa true (dash atılmaz). */
export function sporDash(w: World, p: Player): boolean {
  const spor = w.spor!
  for (const b of spor.toplar) if (paddle(w, spor.sinavlar[b.sinav], b, p)) return true
  const b = heldBall(w, p)
  const tur = b && spor.sinavlar[b.sinav].tur
  if (!b || !tur || !toplu(tur)) return false
  ;[b.x, b.y] = TURLER[tur].from(p)
  ;[b.vx, b.vy] = TURLER[tur].launch(p)
  Object.assign(b, { s: 2, t: 0, in: false })
  w.events.push({ type: 'ballThrow', x: b.x, y: b.y, tur })
  return true
}

/** atış önizlemesi: şu an atılsa topun yolu (yalnız çizim; `n` nokta, nokta başına 0,05 sn); yuvarlanan top yerde sürer */
export function aimPath(w: World, p: Player, n: number): [number, number][] {
  const b = heldBall(w, p)
  const name = b && w.spor!.sinavlar[b.sinav].tur
  if (!name || !toplu(name)) return []
  const tur = TURLER[name]
  const [x, y] = tur.from(p)
  const [vx, vy] = tur.launch(p)
  const out: [number, number][] = []
  let ground = Infinity
  for (let i = 1; i <= n; i++) {
    const t = i * 0.05
    const q: [number, number] = [x + vx * t, Math.min(ground, y + vy * t + (tur.gravity * t * t) / 2)]
    if (w.boxHitsSolid(q[0] - 2, q[1] - 2, 4, 4)) {
      if (!tur.through || ground < Infinity) break
      ground = q[1] = Math.floor((q[1] + 2) / T) * T - tur.r
    }
    out.push(q)
  }
  return out
}

/* ── Masa tenisi ── */

/** topun robottan çıktığı yer; masanın oyuncu yanındaki ucu (px) */
export const muzzle = (r: Robot): [number, number] => [r.x + r.dir * 8, r.ground - 22]
export const tableEnd = (r: Robot) => r.x + r.dir * (TENIS.gap + TENIS.table)

/** `dx` kadar yolu `vx` hızıyla alırken `dy` kadar inen atışın dikey hızı */
const lob = (dx: number, dy: number, vx: number) => {
  const t = Math.abs(dx / vx)
  return (dy - (TENIS.gravity * t * t) / 2) / t
}

/** masanın ardındaki yolcunun raketi topa erişiyor mu */
export function inReach(r: Robot, b: Top, p: Player) {
  const cx = p.x + p.w / 2
  const front = (cx - b.x) * r.dir
  return (cx - tableEnd(r)) * r.dir >= -4 && front <= TENIS.front && front >= -TENIS.behind && Math.abs(b.y - p.y - 4) <= TENIS.tall
}

/** gelen top raketin erişimindeyse karşılar: sayı olur, top robota döner */
function paddle(w: World, s: Sinav, b: Top, p: Player): boolean {
  const r = s.robot
  if (!r || s.done || b.s !== 2 || b.in || p.inv || p.dead || !inReach(r, b, p)) return false
  const [x, y] = muzzle(r)
  Object.assign(b, { in: true, t: 0, vx: -r.dir * TENIS.back, vy: lob(x - b.x, y - b.y, TENIS.back) })
  p.facing = -r.dir as 1 | -1
  gain(w, s, s.hedefler.find((h) => !h.hit)!, b.x, b.y)
  return true
}

function stepTenis(w: World, s: Sinav, b: Top, dt: number) {
  const r = s.robot!
  const [x, y] = muzzle(r)
  const fires = Math.floor(w.clock / TENIS.period) !== Math.floor((w.clock - dt) / TENIS.period)
  if (fires && !s.done && [w.player, w.partner].some((p) => p && Math.abs(p.x + p.w / 2 - r.x) < TENIS.near * T)) {
    const vx = r.dir * TENIS.speed[Math.min(score(s), TENIS.speed.length - 1)]
    const land = TENIS.gap + TENIS.table * TENIS.bounce - 8
    Object.assign(b, { x, y, vx, vy: lob(land, r.ground - TENIS.high - TENIS.r - y, vx), s: 2, t: 0, in: false })
    w.events.push({ type: 'serve', x, y })
    return
  }
  if (b.s !== 2) return
  b.t += dt
  b.vy += TENIS.gravity * dt
  b.x += b.vx * dt
  b.y += b.vy * dt
  const far = (b.x - r.x) * r.dir
  if (b.in ? far < 8 : b.t > TENIS.period - TENIS.warn) return home(b)
  const onTable = far > TENIS.gap && far < TENIS.gap + TENIS.table
  const floor = r.ground - TENIS.r - (onTable ? TENIS.high : 0)
  if (b.y < floor || b.vy <= 0) return
  b.y = floor
  // masadan sekip oyuncunun göğsüne gelir; yere düşen kaçmıştır
  b.vy = onTable ? lob(TENIS.gap + TENIS.table + TENIS.stand - far, -2, b.vx) : -b.vy * 0.5
  w.events.push({ type: 'tableTick', x: b.x, y: b.y })
}

/* ── Sek sek ── */

/** yolcunun bastığı kare (ucuna değmek yeter), yoksa -1 */
function kareUnder(k: Sek, p: Player) {
  const row = Math.floor((p.y + p.h + 1) / T)
  return k.kareler.findIndex((q) => q.ty === row && p.x + p.w > q.x0 * T && p.x < (q.x1 + 1) * T)
}

function stepSek(w: World, s: Sinav, k: Sek, dt: number) {
  if (s.done) return
  const bodies = [w.player, w.partner]
  const order = sekOrder(k, score(s))
  if (k.step === 0) {
    const i = bodies.findIndex((p) => p && !p.dead && p.grounded && kareUnder(k, p) === order[0])
    if (i < 0) return
    Object.assign(k, { step: 1, by: i, t: 0 })
    w.events.push({ type: 'sekStep', x: bodies[i]!.x + 6, y: bodies[i]!.y + 14, step: 1 })
    return
  }
  const p = bodies[k.by]
  if (!p || p.dead) {
    k.step = 0
    return
  }
  if (!p.grounded) return
  const at = kareUnder(k, p)
  const x = p.x + p.w / 2
  const y = p.y + p.h
  if (at === order[k.step]) {
    k.step++
    k.t = 0
    if (k.step < order.length) {
      w.events.push({ type: 'sekStep', x, y, step: k.step })
      return
    }
    // tur bitti: durulan kare dönüş turunun ilk karesidir
    k.step = 1
    k.turn = w.clock
    gain(w, s, s.hedefler.find((h) => !h.hit)!, x, y)
    return
  }
  const q = k.kareler[at]
  if (at === order[k.step - 1]) {
    k.t += dt
    if (q.x0 !== q.x1 || k.step === 1 || k.t < SEK.balance) return
  }
  if (k.step > 1) {
    k.foul = w.clock
    w.events.push({ type: 'sekFoul', x, y, why: at === order[k.step - 1] ? 'denge' : at < 0 ? 'zemin' : at === tasAt(k, score(s)) ? 'tas' : 'kare' })
  }
  k.step = 0
}

/** hedef tamam: sayı yazılır, sonuncusuysa kapı açılır */
function gain(w: World, s: Sinav, h: Hedef, x: number, y: number) {
  h.hit = true
  h.at = w.clock
  const left = s.hedefler.length - score(s)
  w.events.push({ type: 'ballScore', x, y, left, tur: s.tur })
  if (left) return
  s.done = true
  s.at = w.clock
  const k = s.gates[Math.floor(s.gates.length / 2)] ?? 0
  w.events.push({ type: 'sportDone', x: (k % w.cols) * T + T / 2, y: Math.floor(k / w.cols) * T + T / 2 })
}

function home(b: Top) {
  Object.assign(b, { x: b.hx, y: b.hy, vx: 0, vy: 0, s: 0, t: 0, in: false })
}

function fly(w: World, s: Sinav, tur: Tur, b: Top, dt: number) {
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
    b.vx *= tur.drag
    if (Math.abs(b.vy) < 24) b.vy = 0
  }
  for (const e of s.engeller) {
    const [ex, ey] = hedefAt(e, w.clock)
    const reach = ENGEL.side + tur.r
    if (Math.abs(b.x - ex) >= reach || b.y + tur.r <= ey - ENGEL.up || b.y - tur.r >= ey + ENGEL.down) continue
    // geldiği yana sektirir; üstüne inen engel de yana iter
    const side = Math.sign(px - ex) || -Math.sign(b.vx) || 1
    if (!solid(ex + side * reach, b.y)) b.x = ex + side * reach
    b.vx = side * Math.max(50, Math.abs(b.vx) * 0.7)
    w.events.push({ type: 'ballRim', x: b.x, y: b.y })
  }
  for (const h of s.hedefler) {
    if (!tur.hit(w, h, b, px, py)) continue
    if (tur.through) b.vx *= tur.through
    else Object.assign(b, { in: true, t: 0, vx: b.vx * 0.15, vy: 70 })
    gain(w, s, h, b.x, b.y)
  }
}

/** hokey: dash atan gövde paka değdiyse vurur */
function strike(w: World, b: Top) {
  if (b.in || b.s === 3 || (b.s === 2 && b.t < HOKEY.again)) return
  const { r, launch } = TURLER.hokey
  for (const p of [w.player, w.partner]) {
    if (!p || p.dead || p.inv || p.dashTime <= 0 || Math.abs(p.dashDir[0]) < 0.3) continue
    const side = r + HOKEY.side
    if (b.x + side <= p.x || b.x - side >= p.x + p.w || b.y + r <= p.y || b.y - r >= p.y + p.h + HOKEY.foot) continue
    ;[b.vx, b.vy] = launch(p)
    Object.assign(b, { s: 2, t: 0 })
    w.events.push({ type: 'ballThrow', x: b.x, y: b.y, tur: 'hokey' })
    return
  }
}

/** Sınavların adımı: `dt` yolcunun, `wdt` dünyanın adımı (kum saati havadaki topu durdurur) */
export function stepSpor(w: World, spor: Spor, dt: number, wdt: number) {
  const bodies = [w.player, w.partner]
  for (const s of spor.sinavlar) if (s.sek) stepSek(w, s, s.sek, dt)
  for (const b of spor.toplar) {
    const s = spor.sinavlar[b.sinav]
    if (!toplu(s.tur)) {
      // dash ile topa doğru atılan da karşılar
      for (const p of bodies) if (p && p.dashTime > 0 && p.dashDir[0] * s.robot!.dir < 0) paddle(w, s, b, p)
      if (wdt > 0) stepTenis(w, s, b, wdt)
      continue
    }
    const tur = TURLER[s.tur]
    if (s.tur === 'hokey' && !s.done) strike(w, b)
    if (b.s === 1) {
      const p = bodies[b.by]
      if (!p || p.dead) {
        home(b)
        continue
      }
      if (s.done || p.swim || p.inv || Math.abs(p.x + p.w / 2 - b.hx) > tur.carry * T) {
        if (!s.done && !p.swim && !p.inv) w.events.push({ type: 'ballFoul', x: b.x, y: b.y })
        Object.assign(b, { s: 3, t: 0 })
        continue
      }
      const beat = Math.floor(b.t / TOP.dribble + 0.5)
      b.t += dt
      ;[b.x, b.y] = heldAt(p, b.t, s.tur)
      if (s.tur === 'basket' && p.grounded && Math.floor(b.t / TOP.dribble + 0.5) > beat) w.events.push({ type: 'ballDribble', x: b.x, y: p.y + p.h })
      continue
    }
    if (b.s === 2) {
      b.t += wdt
      if (wdt > 0) fly(w, s, tur, b, wdt)
      const t = w.tile(Math.floor(b.x / T), Math.floor(b.y / T))
      const lost = b.y > w.rows * T + 20 || t === WATER || t === SWIM || t === SPIKE_UP || t === SPIKE_DOWN
      // yuvarlanan top durunca beklemeden döner
      const stopped = s.tur !== 'basket' && !b.in && b.vy === 0 && Math.abs(b.vx) < TOP.still
      if (lost || stopped || b.t > (b.in ? TOP.net : tur.life)) Object.assign(b, { s: 3, t: 0 })
    } else if (b.s === 3) {
      b.t += dt
      if (b.t >= TOP.back) home(b)
    }
    if (!tur.carry || s.done || b.in || !(b.s === 0 || (b.s === 2 && b.t > TOP.again))) continue
    const r = tur.r + 1
    const who = bodies.findIndex((p) => p && !p.dead && !p.swim && !p.inv && !heldBall(w, p) && b.x + r > p.x && b.x - r < p.x + p.w && b.y + r > p.y - 8 && b.y - r < p.y + p.h)
    if (who < 0) continue
    bodies[who]!.dashQueued = 0
    Object.assign(b, { s: 1, by: who, t: 0, vx: 0, vy: 0 })
    w.events.push({ type: 'ballPick', x: b.x, y: b.y })
  }
}

/** ölünce ve meydan kapısında toplar yerine, sek sek turunun başına döner; vurulmuş hedefler ve açık kapılar kalır */
export const resetSpor = (spor: Spor) => {
  spor.toplar.forEach(home)
  for (const s of spor.sinavlar) if (s.sek) s.sek.step = 0
}

export const packSpor = (spor: Spor): SporSave => ({
  hits: spor.sinavlar.map((s) => s.hedefler.map((h) => h.hit)),
  toplar: spor.toplar.map((b) => [b.x, b.y, b.vx, b.vy, b.s, b.by, b.t, b.in]),
  sek: spor.sinavlar.map((s) => s.sek && [s.sek.step, s.sek.by, s.sek.t]),
})

export function unpackSpor(spor: Spor, save: SporSave) {
  save.hits.forEach((hits, i) => {
    const s = spor.sinavlar[i]
    hits.forEach((hit, k) => (s.hedefler[k].hit = hit))
    s.done = s.hedefler.length > 0 && hits.every(Boolean)
  })
  save.toplar.forEach(([x, y, vx, vy, s, by, t, inn], i) => Object.assign(spor.toplar[i], { x, y, vx, vy, s, by, t, in: inn }))
  save.sek.forEach((q, i) => {
    if (q) [spor.sinavlar[i].sek!.step, spor.sinavlar[i].sek!.by, spor.sinavlar[i].sek!.t] = q
  })
}
