/**
 * Kamera sahneleri (21 Aralık 2026, kullanıcı: "atlarken kamera çok aşağı iniyor, çok hareket ediyor; alttaki engeli, ineceği yeri
 * göstermiyor; yerin o kadar altını göstermeye gerek yok; yukarı çıkarken yukarıyı tam göstermiyor"). Yapay haritada oyun döngüsüyle
 * (sabit adım + kare başına `stepCamera`) dört hareket oynatılır ve kadrajın gösterdiği ölçülür:
 *   in     : 4'er karo alçalan basamaklardan atlayış — yer altı dolgusu (karo), inişten sonra aşım (px), iniş yeri ekranda mı
 *   cik    : 2'şer karo yükselen basamaklara atlayış — yükselirken başın üstünde görünen karo
 *   cukur  : aynı yükseklikteki karşıya, dikenli çukurun üstünden atlayış — kadrajın dikey oynaması, çukur dibi ekranda mı
 *   baca   : 3 karo geniş bacada üst üste sekme — başın üstünde görünen karo
 *
 *   npx tsx scripts/camera-scenes.ts [--hz 60]
 */
import { observe, stepCamera, type CamState } from '../game/camera'
import { LEVELS } from '../game/levels'
import { World } from '../game/sim'
import { T, emptyInput, type Input } from '../game/types'

const STEP = 1 / 120
const ROWS = 80
const grid = (cols: number, f: (x: number, y: number) => string) => Array.from({ length: ROWS }, (_, y) => Array.from({ length: cols }, (_, x) => f(x, y)).join(''))
const lv = (map: string[]) => ({ ...LEVELS[0], map, hints: [], npcs: [], finaleAt: undefined, wind: 0 }) as (typeof LEVELS)[0]

/** her basamak `len` karo, bir öncekinden `dy` karo aşağıda (eksi: yukarıda); dolgu haritanın dibine dek */
export function stairs(dy: number, len = 9, n = 8, top = 40) {
  return lv(grid(len * n + 40, (x, y) => {
    const i = Math.min(n - 1, Math.floor(x / len))
    const floor = top + i * dy
    if (y >= floor) return '#'
    if (x === 2 && y === floor - 1) return 'P'
    return ' '
  }))
}

/** düz yol, ortada `w` karo geniş, `d` karo derin dikenli çukurlar */
export function pits(w = 3, d = 5) {
  return lv(grid(200, (x, y) => {
    const inPit = x >= 20 && (x - 20) % 16 < w
    if (y === 49 && x === 2) return 'P'
    if (!inPit) return y >= 50 ? '#' : ' '
    if (y === 50 + d - 1) return '^'
    return y >= 50 + d ? '#' : ' '
  }))
}

/** 3 karo geniş, 30 karo yüksek baca */
export function chimney() {
  return lv(grid(40, (x, y) => {
    if (y >= 70) return '#'
    if (y === 69 && x === 20) return 'P'
    if (y >= 38 && (x === 18 || x === 22)) return '#'
    return ' '
  }))
}

export interface Shot {
  t: number
  cy: number
  /** karakter ayakları, başı (dünya pikseli) */
  feet: number
  head: number
  vy: number
  grounded: boolean
  /** karakter ortası (x) ve ölü mü: kare anındaki değer (`w` son durumu tutar) */
  px: number
  dead: boolean
  w: World
}

export function play(level: (typeof LEVELS)[0], secs: number, view: [number, number], hz: number, input: (s: number, w: World) => Partial<Input>): Shot[] {
  const [vw, vh] = view
  const w = new World(level)
  const cam: CamState = { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }
  for (let i = 0; i < 90; i++) {
    observe(w, cam, vw)
    stepCamera(w, cam, STEP, vw, vh)
  }
  const out: Shot[] = []
  let acc = 0
  let s = 0
  for (let t = 0; t < secs; t += 1 / hz) {
    acc += 1 / hz
    while (acc >= STEP) {
      observe(w, cam, vw)
      w.step(STEP, { ...emptyInput(), ...input(s, w) })
      w.events.length = 0
      s++
      acc -= STEP
    }
    stepCamera(w, cam, 1 / hz, vw, vh)
    const p = w.player
    out.push({ t, cy: cam.y, feet: p.y + p.h, head: p.y, vy: p.vy, grounded: p.grounded, px: p.x + p.w / 2, dead: p.dead, w })
  }
  return out
}

/** karakter sütununda ayaktan aşağıdaki ilk katı yüzey */
const ground = (w: World, x: number, feet: number) => {
  let ty = Math.floor(feet / T)
  while (ty < w.rows && !w.isSolid(Math.floor(x / T), ty)) ty++
  return ty * T
}

export function sceneDown(view: [number, number], hz: number) {
  const [, vh] = view
  const shots = play(stairs(4), 7, view, hz, (s, w) => ({ right: true, jumpPressed: w.player.grounded && s % 30 === 0, jump: s % 30 < 20 }))
  let fill = 0
  let hidden = 0
  let over = 0
  for (let i = 0; i < shots.length; i++) {
    const q = shots[i]
    // görünen dolgu: ekranın dibi ile karakterin altındaki zemin arası (karo)
    if (!q.grounded) {
      const g = ground(q.w, q.px, q.feet)
      fill = Math.max(fill, (q.cy + vh - g) / T)
      if (q.vy > 100 && (g - q.cy) / vh > 0.92) hidden++
    }
  }
  // her inişte kadrajın oturacağı yerin altına inişi
  for (let i = 1; i < shots.length; i++) {
    if (!(shots[i].grounded && !shots[i - 1].grounded)) continue
    const end = shots.findIndex((r, k) => k > i && r.t > shots[i].t + 0.6)
    if (end < 0 || !shots.slice(i, end).every((r) => r.grounded)) continue
    const lo = Math.max(...shots.slice(Math.max(0, i - hz), end).map((r) => r.cy))
    over = Math.max(over, lo - shots[end].cy)
  }
  return { fill, hidden, over }
}

export function sceneUp(view: [number, number], hz: number) {
  const shots = play(stairs(-2), 7, view, hz, (s, w) => ({ right: true, jumpPressed: w.player.grounded && s % 40 === 0, jump: s % 40 < 30 }))
  let above = 99
  for (const q of shots) if (!q.grounded && q.vy < 0) above = Math.min(above, (q.head - q.cy) / T)
  const climbed = (shots[0].feet - shots[shots.length - 1].feet) / T
  return { above, climbed }
}

export function scenePit(view: [number, number], hz: number) {
  const [, vh] = view
  const shots = play(pits(), 6, view, hz, (_s, w) => {
    const x = (w.player.x + w.player.w / 2) / T
    const k = (x - 20 + 16 * 10) % 16
    return { right: true, jumpPressed: w.player.grounded && k > 14.6, jump: true }
  })
  const air = shots.filter((q) => q.t > 0.5 && !q.dead)
  const ys = air.map((q) => q.cy)
  let bottomHidden = 0
  let n = 0
  for (const q of air) {
    if (q.grounded) continue
    n++
    // çukurun dikeni (ayak hizasının 5 karo altı) ekranın alt %8'inin üstünde mi
    if ((50 * T + 4 * T - q.cy) / vh > 0.92) bottomHidden++
  }
  // oturmuş kadrajda (ilk çukurdan sonra) havadayken kadrajın dikey oynaması
  const steady = air.filter((q) => q.t > 3.5 && !q.grounded).map((q) => q.cy)
  return {
    move: Math.max(...ys) - Math.min(...ys),
    airMove: steady.length ? Math.max(...steady) - Math.min(...steady) : 0,
    spikeHidden: n ? (100 * bottomHidden) / n : 0,
    deaths: shots.filter((q, i) => q.dead && !shots[i - 1]?.dead).length,
  }
}

export function sceneChimney(view: [number, number], hz: number) {
  const shots = play(chimney(), 5, view, hz, (s) => ({ jumpPressed: s % 22 === 0, jump: s % 22 < 14 }))
  let above = 99
  for (const q of shots) if (!q.grounded && q.t > 0.5 && q.head > 38 * T) above = Math.min(above, (q.head - q.cy) / T)
  return { above, rose: (70 * T - Math.min(...shots.map((q) => q.feet))) / T }
}

if (process.argv[1]?.endsWith('camera-scenes.ts')) {
  const at = process.argv.indexOf('--hz')
  const hz = at > 0 ? Number(process.argv[at + 1]) : 60
  const views: Record<string, [number, number]> = { masaustu: [341, 214], telefonYatay: [458, 208], telefonDikey: [221, 476] }
  for (const [name, v] of Object.entries(views)) {
    const d = sceneDown(v, hz)
    const u = sceneUp(v, hz)
    const p = scenePit(v, hz)
    const c = sceneChimney(v, hz)
    console.log(name.padEnd(13), `in: dolgu ${d.fill.toFixed(1)} karo, aşım ${d.over.toFixed(1)} px, iniş gizli ${d.hidden} kare | cik: üst ${u.above.toFixed(1)} karo (${u.climbed.toFixed(0)} karo çıktı) | cukur: oynama ${p.move.toFixed(1)} px (havada ${p.airMove.toFixed(1)}), diken gizli %${p.spikeHidden.toFixed(0)}, ölüm ${p.deaths} | baca: üst ${c.above.toFixed(1)} karo (${c.rose.toFixed(0)} karo)`)
  }
}
