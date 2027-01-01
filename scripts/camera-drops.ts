/**
 * Aşağı atlayış ölçümü (30 Aralık 2026, kullanıcı: "bazı aşağıya atlanan şeylerde kamera aşağıyı tam göstermiyor, kalıcı düzelt"):
 * şehirlerin gerçek haritalarında, en az 3 karo aşağı inilen her kenara koşulur ve atlanır. Kadraj, yolcunun gerçekten bastığı
 * yeri karar anında gösteriyor mu?
 *   kosarken : kenara hiç durmadan koşup atlayan, ayağı yerden kesildiği an iniş yerini görmüyor (%)
 *   dururken : kenarda 0,8 sn duran görmüyor (%)
 *   havada   : düşerken iniş yerinin görünmediği karelerin oranı (%)
 *
 *   npx tsx scripts/camera-drops.ts [şehir…] [--her 6] [--ayrinti] [--derin 8]     (--her n: her n'inci şehir; harita değişmez, bölüm oynanmaz)
 */
import { observe, stepCamera, widen, type CamState } from '../game/camera'
import { ALL_LEVELS } from '../game/levels'
import { ONEWAY, World, restore, snapshot } from '../game/sim'
import { T, emptyInput, type LevelDef } from '../game/types'
import { SCREENS as TRACE, viewFor } from './camera-trace'

const STEP = 1 / 120
/** dik telefon, yatay telefon, masaüstü */
export const SCREENS = { dikey: TRACE.telefon, yatay: viewFor(956, 440, 3), masaustu: TRACE.masaustu }
export interface Drop {
  city: string
  tx: number
  ty: number
  dir: 1 | -1
  screen: keyof typeof SCREENS
  /** iniş kaç karo aşağıda */
  deep: number
  run: boolean
  still: boolean
  air: number
  /** atlayış anında iniş yeri kadrajın dibinin kaç px altında (eksi: içeride) */
  miss: number
  /** o an yolcunun ekrandaki yüksekliği (oran) */
  at: number
}

/** kenarın üstünde durulan hücreler: yanı 3 karo boş, en az 3 karo yaklaşma yolu var */
function edges(w: World): [number, number, 1 | -1][] {
  const out: [number, number, 1 | -1][] = []
  const stand = (x: number, y: number) => (w.isSolid(x, y) || w.tile(x, y) === ONEWAY) && !w.isSolid(x, y - 1) && !w.isSolid(x, y - 2)
  for (let y = 3; y < w.rows - 3; y++)
    for (let x = 6; x < w.cols - 6; x++)
      for (const d of [1, -1] as const) {
        if (![0, 1, 2, 3].every((k) => stand(x - d * k, y))) continue
        if ([1, 2].every((k) => [-2, -1, 0, 1, 2].every((r) => !w.isSolid(x + d * k, y + r) && w.tile(x + d * k, y + r) !== ONEWAY))) out.push([x, y, d])
      }
  return out
}

/** `deepest`: bundan derin inişler ölçülmez */
export function drops(level: LevelDef, screens: (keyof typeof SCREENS)[] = ['dikey', 'yatay', 'masaustu'], deepest = 99): Drop[] {
  const w = new World(level)
  const zero = snapshot(w)
  const out: Drop[] = []
  for (const [tx, ty, dir] of edges(w)) {
    restore(w, zero)
    let back = 0
    while (back < 12 && (w.isSolid(tx - dir * (back + 1), ty) || w.tile(tx - dir * (back + 1), ty) === ONEWAY) && !w.isSolid(tx - dir * (back + 1), ty - 1) && !w.isSolid(tx - dir * (back + 1), ty - 2)) back++
    const p = w.player
    p.x = (tx - dir * back) * T + (T - p.w) / 2
    p.y = ty * T - p.h
    p.facing = dir
    for (const e of w.enemies) e.alive = false
    w.step(STEP, emptyInput())
    if (!p.grounded || p.dead) continue
    const from = snapshot(w)
    for (const screen of screens) {
      const base = SCREENS[screen]
      const shot = (still: boolean) => {
        restore(w, from)
        let { vw, vh } = base
        const frame = () => {
          const k = widen(w, cam, 1 / 60, base.vh)
          vw = base.vw * k
          vh = base.vh * k
          stepCamera(w, cam, 1 / 60, vw, vh)
        }
        const cam: CamState = { x: p.x - vw / 2, y: p.y - vh / 2, pads: screen !== 'masaustu' }
        // kadraj oturur: dünya donukken (saat ilerlemez, aşağı bakış açılmaz), sonra inişin ardından 0,3 sn'lik duruş
        for (let i = 0; i < 126; i++) {
          observe(w, cam, vw)
          if (i >= 90) w.step(STEP, emptyInput())
          if (i < 90 || i % 2) frame()
        }
        w.events.length = 0
        const feet = p.y + p.h
        const ys: number[] = []
        let off = -1
        let wait = still ? 96 : 0
        for (let i = 0; i < 900; i++) {
          const edge = (dir > 0 ? (tx + 1) * T - (p.x + p.w) : p.x - tx * T) < 5
          const stop = off < 0 && edge && wait-- > 0
          const jump = off < 0 && edge && !stop
          observe(w, cam, vw)
          w.step(STEP, { ...emptyInput(), right: dir > 0 && !stop, left: dir < 0 && !stop, jump: jump || off >= 0, jumpPressed: jump })
          w.events.length = 0
          if (i % 2) frame()
          if (off < 0 && !p.grounded) {
            if (p.y + p.h > feet + T || p.dead || p.hang || p.ride) return null
            off = i
          }
          if (off >= 0) {
            ys.push(cam.y + vh, p.y)
            if (p.dead || p.grounded || p.swim) break
            if (p.hang || p.wallDir || p.ride || p.inv) return null
          }
        }
        const land = p.y + p.h
        if (off < 0 || !ys.length || p.dead || land - feet < 3 * T || land > w.rows * T) return null
        const need = land + 6
        let hid = 0
        for (let i = 0; i < ys.length; i += 2) if (need > ys[i]) hid++
        return { deep: (land - feet) / T, miss: need - ys[0], air: (2 * hid) / ys.length, at: 1 - (ys[0] - ys[1]) / vh }
      }
      const r = shot(false)
      const s = r && Math.round(r.deep) <= deepest && shot(true)
      // yolcunun yolu kadraja bağlı değildir: bir ekranda elenen kenar öbürlerinde de elenir
      if (!r || !s) break
      out.push({ city: level.id, tx, ty, dir, screen, deep: Math.round(r.deep), run: r.miss > 0, still: s.miss > 0, air: r.air, miss: r.miss, at: r.at })
    }
  }
  return out
}

export function summary(d: Drop[]) {
  const pc = (k: (x: Drop) => number) => (d.length ? (100 * d.reduce((a, x) => a + k(x), 0)) / d.length : 0)
  return { kenar: d.length, kosarken: pc((x) => +x.run), dururken: pc((x) => +x.still), havada: pc((x) => x.air) }
}

if (process.argv[1]?.endsWith('camera-drops.ts') || process.argv[1]?.includes('camera-drops')) {
  const args = process.argv.slice(2)
  const opt = (k: string) => {
    const i = args.indexOf(k)
    return i >= 0 ? Number(args.splice(i, 2)[1]) : undefined
  }
  const every = opt('--her') ?? 1
  const only = opt('--derin')
  const detail = args.includes('--ayrinti')
  const ids = args.filter((a) => !a.startsWith('--'))
  const all: Drop[] = []
  for (const [k, l] of ALL_LEVELS.entries()) if (ids.length ? ids.includes(l.id) : k % every === 0) all.push(...drops(l))
  for (const sc of ['dikey', 'yatay', 'masaustu'] as const)
    for (const [ad, lo, hi] of [['3-5 karo', 3, 5], ['6-8 karo', 6, 8], ['9-12 karo', 9, 12], ['13+ karo', 13, 99], ['hepsi', 3, 99]] as const) {
      const s = summary(all.filter((d) => d.screen === sc && d.deep >= lo && d.deep <= hi))
      console.log(sc.padEnd(9), ad.padEnd(9), `kenar ${String(s.kenar).padStart(5)} · koşarken görünmez %${s.kosarken.toFixed(0).padStart(3)} · dururken %${s.dururken.toFixed(0).padStart(3)} · havada %${s.havada.toFixed(0).padStart(3)}`)
    }
  if (detail) for (const d of all.filter((x) => x.run && x.deep <= (only ?? 99)).sort((a, b) => b.miss - a.miss).slice(0, 20)) console.log(d.city, `${d.tx},${d.ty}`, d.dir > 0 ? '→' : '←', d.screen, `${d.deep} karo`, `${Math.round(d.miss)} px altta · yolcu %${Math.round(d.at * 100)}`, d.still ? 'dururken de' : '')
}
