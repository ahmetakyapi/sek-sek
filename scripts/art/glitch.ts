/**
 * Pürüz ölçer: gerçek `World` ve gerçek `Renderer.heroAnim` ile hareketleri 120 Hz'de oynatır, el, ayak ve başın ekrandaki yolunu izler.
 * Pozun bir karede "attığı" yer hız değişimidir: iki komşu karenin adım farkı. Gözle görülmeyen tek karelik sıçramayı sayıyla bulur;
 * tarayıcı istemez, saniyeler sürer. Eşik ve hareketler `tests/glitch.test.ts` ile korunur.
 *
 *   npx tsx scripts/art/glitch.ts [--kim=lina,memo] [--ne=donus,dash] [--n=6] [--iz=60-66]
 */
import { ALL_LEVELS } from '../../game/levels'
import { RHYTHM, World } from '../../game/sim'
import { Renderer } from '../../game/render'
import { CHARACTERS, CHARACTER_IDS, type CharacterId } from '../../game/characters'
import { groundBob, handPos, type Pose } from '../../game/heroDraw'
import { emptyInput, type Input } from '../../game/types'

/** çizimin ölçüleri (heroDraw.ts ve render.ts ile aynı) */
const HERO_SIZE = 31
const HIP = -44
const THIGH = 21
const SHIN = 18.5
const sin = (d: number) => Math.sin((d * Math.PI) / 180)
const cos = (d: number) => Math.cos((d * Math.PI) / 180)

/** `map`: hareketin kendi küçük haritası (raylar, top, kanca); yoksa düz zemin */
type Move = { map?: string[]; clock?: number; len: number; inp: (f: number) => Partial<Input>; solid?: (dx: number, dy: number) => boolean; air?: number }
const line = (parts: Record<number, string>, w = 44) => {
  const r = Array<string>(w).fill(' ')
  for (const [x, s] of Object.entries(parts)) [...s].forEach((c, i) => (r[+x + i] = c))
  return r.join('')
}
/** inen, sonra düzleşen ray; `extra` düz bölümün üstündeki satırlara konur */
const RIDE_MAP = (extra: Record<number, string>) => [
  ...Array.from({ length: 4 }, () => line(extra)),
  line({ 1: 'P', ...extra }), line({ 0: '####ž' }), line({ 5: 'ž' }), line({ 6: 'ž' }), line({ 7: 'žžžžžžžžžžžž' }), line({}), line({ 0: '#'.repeat(44) }),
]
const FLAT_MAP = (rows: Record<number, Record<number, string>>) => [...Array.from({ length: 8 }, (_, y) => line(rows[y] ?? {})), line({ 2: 'P' }), line({ 0: '#'.repeat(44) })]

/** kare 60 Hz'e göredir; `dx` başlangıç sütunundan, `dy` zemin satırından uzaklık */
export const MOVES: Record<string, Move> = {
  kalkis: { len: 50, inp: (f) => ({ right: f >= 20 }) },
  dur: { len: 110, inp: (f) => ({ right: f < 60 }) },
  donus: { len: 120, inp: (f) => ({ right: f < 70, left: f >= 70 }) },
  yavas: { len: 110, inp: (f) => ({ left: f >= 60 }) },
  zipla: { len: 110, inp: (f) => ({ right: true, jump: f >= 58 && f < 80, jumpPressed: f === 58 }) },
  yerinde: { len: 90, inp: (f) => ({ jump: f >= 20 && f < 40, jumpPressed: f === 20 }) },
  kisa: { len: 80, inp: (f) => ({ right: true, jump: f >= 50 && f < 54, jumpPressed: f === 50 }) },
  dash: { len: 110, inp: (f) => ({ right: true, dashPressed: f === 60 }) },
  havadash: { len: 120, inp: (f) => ({ right: true, jump: f >= 50 && f < 66, jumpPressed: f === 50, dashPressed: f === 66 }) },
  yukaridash: { len: 120, inp: (f) => ({ right: f < 50, up: f >= 60, jump: f >= 50 && f < 62, jumpPressed: f === 50, dashPressed: f === 62 }) },
  baca: { len: 120, inp: (f) => ({ jump: true, jumpPressed: f >= 6 && (f - 6) % 14 === 0 }), solid: (dx) => dx <= -2 || dx >= 2 },
  duvar: { len: 100, inp: (f) => ({ right: true, jump: true, jumpPressed: f >= 6 && (f - 6) % 16 === 0 }), solid: (dx) => dx >= 2 },
  ray: { map: RIDE_MAP({ 9: '}' }), len: 200, inp: (f) => ({ right: true, jump: f >= 150 && f < 165, jumpPressed: f === 150 }) },
  rayTutun: { map: RIDE_MAP({ 9: '}' }), clock: RHYTHM.half, len: 160, inp: () => ({ right: true }) },
  top: { map: FLAT_MAP({ 6: { 5: 'č' } }), len: 130, inp: (f) => ({ right: f < 24, jump: f < 22 || f >= 70, jumpPressed: f === 6 || f === 70 }) },
  kanca: { map: FLAT_MAP({ 4: { 8: 'ŝ' } }), len: 110, inp: (f) => ({ right: true, up: f >= 20, jump: f >= 8 && f < 24, jumpPressed: f === 8, dashPressed: f === 22 }) },
  balon: { map: FLAT_MAP({ 6: { 5: 'ē' } }), len: 150, inp: (f) => ({ right: f < 90, jump: f < 22 || f >= 110, jumpPressed: f === 6 || f === 110 }) },
  kay: { len: 130, inp: (f) => ({ right: true, jump: f >= 6 && f < 30, jumpPressed: f === 6 }), solid: (dx) => dx >= 2 },
}

export interface Pop { hero: string; move: string; frame: number; part: string; jump: number; mode: string }
const PARTS = ['uzak el', 'yakın el', 'uzak ayak', 'yakın ayak', 'baş']

export function stubDom() {
  const g = globalThis as Record<string, unknown>
  if (g.document) return
  const any: unknown = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, set: () => true })
  const canvas = () => ({ width: 300, height: 150, style: {}, addEventListener() {}, getContext: () => any })
  g.document = { createElement: canvas, addEventListener() {}, removeEventListener() {} }
}

type Drawn = { pose: Pose; rot: number; pivot: number; dx: number; dy: number; flip: boolean; kx: number; ky: number; yaw: number; chain: { pm: boolean; py: number } }

/** pozun uçları, ayak tabanı orijinde, boy 100 birim; gövdenin eğilmesi, esnemesi ve dönmesi dahil */
function points(m: Drawn, out: number[][]) {
  const s = m.flip ? -1 : 1
  const u = 100 / HERO_SIZE
  const bob = m.pose.ground ? groundBob(m.pose) : 0
  const tl = m.pose.tilt ?? 0
  const top = (q: { x: number; y: number }) => {
    const hy = HIP
    return { x: q.x * Math.cos(tl) - (q.y - hy) * Math.sin(tl), y: q.x * Math.sin(tl) + (q.y - hy) * Math.cos(tl) + hy }
  }
  const feet = m.pose.legs.map(([t, k]) => ({ x: THIGH * sin(t) + SHIN * sin(t - k), y: HIP + THIGH * cos(t) + SHIN * cos(t - k) }))
  const all = [...handPos(m.pose).map(top), ...feet, top({ x: (m.pose.head ?? 0) * 18, y: HIP - 45 })]
  const pv = m.pivot * u
  return all.map((q, i) => {
    // dönüşte bacaklar göğüsten sonra aynalanır (turnChain `pm`)
    const x = (m.chain.pm && (i === 2 || i === 3) ? -q.x : q.x) * (i === 2 || i === 3 ? 1 - m.chain.py : 1) * m.kx
    const y = (q.y + bob) * m.ky + pv
    const o = (out[i] ??= [])
    o[0] = s * (x * Math.cos(m.rot) - y * Math.sin(m.rot)) + m.dx * u
    o[1] = x * Math.sin(m.rot) + y * Math.cos(m.rot) - pv + m.dy * u
    return o
  })
}

/** her hareketin en büyük tek karelik hız değişimleri (boyun yüzdesi) */
export function pops(heroes: readonly CharacterId[], moves: string[], hz = 120, onFrame?: (f: number, m: Drawn, a: { mode: string; xf: number; hopT: number; wjT: number }, p: World['player']) => void): Pop[] {
  stubDom()
  const level = ALL_LEVELS[0]
  const found: Pop[] = []
  for (const hero of heroes)
    for (const name of moves) {
      const mv = MOVES[name]
      const w = new World(mv.map ? { ...level, map: mv.map, wind: 0 } : level)
      if (mv.clock) w.clock = mv.clock
      w.enemies.length = w.turrets.length = 0
      const r = new Renderer(document.createElement('canvas') as HTMLCanvasElement, 'smooth') as unknown as {
        character: unknown; world: World; t: number; frameDt: number; heroAnim: (p: World['player'], self: boolean) => Drawn; anims: WeakMap<object, { mode: string; xf: number; hopT: number; wjT: number }>
      }
      r.character = CHARACTERS[hero]
      r.world = w
      const p = w.player
      const y0 = Math.floor((p.y + p.h) / 16 + 0.01)
      const x0 = Math.floor((p.x + p.w / 2) / 16)
      if (!mv.map) w.tile = (x: number, y: number) => ((y >= y0 || mv.solid?.(x - x0, y0 - y) ? 1 : 0) as never)
      const hist: number[][][] = []
      let flip = false
      let pm = false
      const steps = 120 / hz
      for (let n = 0; n < mv.len * (hz / 60); n++) {
        for (let k = 0; k < steps; k++) {
          const f = (n * steps + k) / 2
          w.step(1 / 120, { ...emptyInput(), ...mv.inp(Math.floor(f)), ...(f % 1 ? { jumpPressed: false, dashPressed: false } : {}) })
        }
        r.t += 1 / hz
        r.frameDt = 1 / hz
        const m = r.heroAnim(p, true)
        onFrame?.(n * (60 / hz), m, r.anims.get(p)!, p)
        // taşıyana binen yolcunun kutusu yerine atlar, çizimi akar: orada uçların dünyadaki yolu ölçülür
        const [ox, oy] = mv.map ? [(p.x * 100) / HERO_SIZE, ((p.y + p.h) * 100) / HERO_SIZE] : [0, 0]
        const at = points(m, []).map((q) => [q[0] + ox, q[1] + oy])
        // yerde dönüşte gövde tam öndeyken aynalanır (uçlar yüzeyde kayar, burada ölçülmez); havada yön bir karede çevrilir, ölçülür
        if (m.flip !== flip && p.grounded) hist.length = 0
        // havada aynalanınca yakın uzuv ekranda uzak uzvun yerine geçer: aynı el ve ayak izlensin
        else if (m.flip !== flip) for (const h of hist) h.splice(0, 4, h[1], h[0], h[3], h[2])
        // kalça önden geçerken bacaklar yan değiştirir (ekranda aynı bacak)
        if (m.chain.pm !== pm && m.flip === flip) for (const h of hist) h.splice(2, 2, h[3], h[2])
        pm = m.chain.pm
        flip = m.flip
        hist.push(at)
        if (hist.length < 3) continue
        const [a, b, c] = hist.slice(-3)
        for (let i = 0; i < PARTS.length; i++) {
          const j = Math.hypot(c[i][0] - 2 * b[i][0] + a[i][0], c[i][1] - 2 * b[i][1] + a[i][1])
          found.push({ hero, move: name, frame: n * (60 / hz), part: PARTS[i], jump: j, mode: r.anims.get(p)!.mode })
        }
      }
    }
  return found
}

/** bir hareketin iki kare arasındaki pozu, satır satır */
function trace(h: CharacterId, m: string, a: number, b: number) {
  const r = (x: number) => Math.round(x)
  pops([h], [m], 120, (f, q, an, p) => {
    if (f < a || f > b) return
    console.log([f, an.mode, q.flip ? '<' : '>', 'kol', q.pose.arms.map((z: number[]) => z.map(r).join('/')).join(' '), 'bacak', q.pose.legs.map((z: number[]) => z.map(r).join('/')).join(' '), 'rot', q.rot.toFixed(2), 'tilt', (q.pose.tilt ?? 0).toFixed(2), 'k', q.kx.toFixed(2), q.ky.toFixed(2), 'yaw', q.yaw.toFixed(2), 'xf', an.xf.toFixed(3), 'hopT', an.hopT.toFixed(3), 'wjT', an.wjT.toFixed(3), 'wall', p.wallDir, 'v', r(p.vx), r(p.vy), 'pm', q.chain.pm].join(' '))
  })
}

if (process.argv[1]?.endsWith('glitch.ts')) {
  const val = (k: string, d: string) => (process.argv.find((x) => x.startsWith(`--${k}=`)) ?? `=${d}`).split('=')[1]
  const who = val('kim', CHARACTER_IDS.join(',')).split(',') as CharacterId[]
  const what = val('ne', Object.keys(MOVES).join(',')).split(',')
  const n = Number(val('n', '4'))
  const [from, to] = val('iz', '').split('-').map(Number)
  if (to) for (const h of who) for (const m of what) trace(h, m, from, to)
  const all = pops(who, what)
  for (const m of what) {
    const top: Pop[] = []
    for (const q of all.filter((x) => x.move === m).sort((a, b) => b.jump - a.jump)) if (top.length < n && !top.some((t) => t.hero === q.hero && Math.abs(t.frame - q.frame) < 4)) top.push(q)
    console.log(`${m.padEnd(11)} ${top.map((t) => `${t.jump.toFixed(1)} ${t.hero} @${t.frame} ${t.mode} ${t.part}`).join(' · ')}`)
  }
}

