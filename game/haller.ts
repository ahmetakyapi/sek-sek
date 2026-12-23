/**
 * Altı yeni mekaniğin saf mantığı (22 Aralık 2026): hâl kapıları (ters yerçekimi, küçülme, mıknatıs kutbu), yankı plakası, kum
 * saati ve hafıza taşları. Dünya (`sim.ts`), çizim (`hallerDraw.ts`), çözücü ve testler ölçüleri buradan okur.
 */

/**
 * Yankı: plakaya basan yolcunun hareketi `delay` saniye sonra yankılanır; kapı yankının plakaya bastığı sürece açıktır. Kaç saniye
 * basarsan kapı o kadar açık kalır: önce bekle, sonra koş. İçinde biri varken kapanmaz. Küçülmüş yolcu plakayı bastıramaz.
 */
export const ECHO = { delay: 2.4 }
/** Küçülme: gövde ölçüsü (px) ve çarpanlar (zıplama hızı, düşerken yerçekimi, en yüksek düşüş hızı) */
export const SMALL = { w: 8, h: 9, jump: 0.86, gravity: 0.72, fall: 0.5 }
/** Mıknatıs: etki uzaklığı (karo), itiş/çekiş hızı (px/sn), ivmesi; aşağı iten ya da çeken alanda yerçekimi çarpanı */
export const MAGNET = { range: 6, rise: 150, accel: 1300, heavy: 2 }
/** Kum saati: dünya bu kadar durur, tüp bu kadar sonra dolar (sn); bitmesine `warn` kala uyarır */
export const FREEZE = { time: 3, recharge: 6, warn: 0.8 }
/** Hafıza taşları: `cycle` saniyede bir ilk `show` saniye gerçek taşlar parlar */
export const MEMORY = { cycle: 6, show: 1.3 }

export const memoryGlow = (clock: number) => {
  const t = clock % MEMORY.cycle
  return t < MEMORY.show ? Math.min(1, t / 0.15, (MEMORY.show - t) / 0.35) : 0
}

/** hâl kapısı: `à` yerçekimini, `ò` boyu çevirir; `í` kırmızı, `Í` mavi kutup verir */
export type StateKind = 'flip' | 'size' | 'red' | 'blue'
export const STATE_GATES: Readonly<Record<string, StateKind>> = { à: 'flip', ò: 'size', í: 'red', Í: 'blue' }
export interface StateGate {
  x: number
  y: number
  w: number
  h: number
  kind: StateKind
}

/** Bitişik aynı kapı karoları tek kapıdır: önce dikey sütun, tek karoluksa yatay şerit (geçerken bir kez çevirir) */
export function stateGates(map: readonly string[], T: number): StateGate[] {
  const out: StateGate[] = []
  const used = new Set<string>()
  map.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      const kind = STATE_GATES[row[tx]]
      if (!kind || used.has(`${tx}.${ty}`)) continue
      let h = 1
      while (map[ty + h]?.[tx] === row[tx]) h++
      let w = 1
      if (h === 1) while (row[tx + w] === row[tx] && map[ty + 1]?.[tx + w] !== row[tx]) w++
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) used.add(`${tx + x}.${ty + y}`)
      out.push({ x: tx * T, y: ty * T, w: w * T, h: h * T, kind })
    }
  })
  return out
}

export interface EchoGate {
  /** kapının karoları */
  cells: { tx: number; ty: number }[]
  /** bağlı plakanın sırası, -1 plakasız (hep kapalı) */
  plate: number
  open: boolean
  /** çizim: 0 kapalı, 1 açık */
  slide: number
}

/** Bitişik (dört yön) `Á` karoları tek kapıdır ve en yakın plakaya (`á`) bağlanır */
export function echoGates(map: readonly string[], plates: readonly { tx: number; ty: number }[]): EchoGate[] {
  const out: EchoGate[] = []
  const seen = new Set<string>()
  map.forEach((row, y0) => {
    for (let x0 = 0; x0 < row.length; x0++) {
      if (row[x0] !== 'Á' || seen.has(`${x0}.${y0}`)) continue
      const cells = [{ tx: x0, ty: y0 }]
      seen.add(`${x0}.${y0}`)
      for (let i = 0; i < cells.length; i++)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const c = { tx: cells[i].tx + dx, ty: cells[i].ty + dy }
          const k = `${c.tx}.${c.ty}`
          if (map[c.ty]?.[c.tx] !== 'Á' || seen.has(k)) continue
          seen.add(k)
          cells.push(c)
        }
      const far = plates.map((p) => Math.min(...cells.map((c) => Math.abs(c.tx - p.tx) + Math.abs(c.ty - p.ty))))
      out.push({ cells, plate: far.indexOf(Math.min(...far)), open: false, slide: 0 })
    }
  })
  return out
}

/** Yankı plakası: basılma geçmişi [an, basılı mı]; ilk kayıt yankının şu anki hâlidir, sonrakiler yankılanmayı bekler */
export interface EchoPlate {
  x: number
  y: number
  w: number
  h: number
  pressed: boolean
  log: [number, boolean][]
}

/** Yankının şu an plakada olup olmadığı; süresi geçen kayıtlar atılır */
export function echoNow(p: EchoPlate, clock: number): boolean {
  while (p.log.length > 1 && p.log[1][0] <= clock - ECHO.delay) p.log.shift()
  return p.log[0][1]
}
