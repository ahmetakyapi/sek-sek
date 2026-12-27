/**
 * Kadraj içeriği ölçümü (21 Aralık 2026, kullanıcı: "atlarken kamera çok aşağı iniyor, yerin o kadar altını göstermeye gerek yok,
 * alttaki engel ve iniş yeri görünmüyor; yukarı çıkarken yukarıyı tam göstermiyor"). `camera-trace` kaydını oynatır ve her karede
 * kadrajın NE gösterdiğini sayar:
 *   dolgu   : karakterin altındaki zeminden ekranın altına dek görünen kesintisiz katı (karo) — yer altı dolgusu
 *   inis    : düşerken ineceği zemin ekranın alt %8'inde ya da dışında kalan karelerin oranı (%)
 *   ust     : yükselirken (vy < -60) karakterin üstünde görünen karo sayısı (en az / %5)
 *   dalis   : aynı yüksekliğe dönen zıplayışta kadrajın başlangıca göre en çok aşağı inişi (px)
 *   asim    : inişten sonra kadrajın oturacağı yerden daha aşağı inişi (px)
 *
 *   npx tsx scripts/camera-framing.ts [senaryo…] [--hz 60] [--ekran telefon,masaustu]
 */
import { SCENARIOS, SCREENS, replay, type Frame } from './camera-trace'
import { World } from '../game/sim'
import { T } from '../game/types'

export interface Kadraj {
  dolguP95: number
  dolguMax: number
  havaDolguP95: number
  inisGizli: number
  ustMin: number
  ustP5: number
  dalisMax: number
  dalisP95: number
  asimMax: number
}

const pct = (a: number[], q: number) => {
  if (!a.length) return 0
  const s = [...a].sort((x, y) => x - y)
  return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))]
}

/** karakter sütununda ayaktan aşağı ilk katı satır ve altında ekran dibine dek süren katı satır sayısı */
function under(w: World, f: Frame, vh: number): { surf: number; fill: number } | null {
  const tx = Math.floor(f.px / T)
  const feet = f.py + w.player.h / 2
  const bottom = f.y + vh
  let ty = Math.floor(feet / T)
  const end = Math.ceil(bottom / T) + 1
  while (ty < end && !w.isSolid(tx, ty)) ty++
  if (ty >= end) return null
  const surf = ty * T
  let k = ty
  while (k * T < bottom && w.isSolid(tx, k)) k++
  // katı ekranın dibine dek sürüyorsa görünen dolgu; arada boşluk varsa dolgu o boşluğa dek
  return { surf, fill: Math.max(0, Math.min(bottom, k * T) - surf) / T }
}

export function kadraj(f: Frame[], w: World, vh: number, hz: number): Kadraj {
  const fill: number[] = []
  const airFill: number[] = []
  const above: number[] = []
  let hidden = 0
  let falls = 0
  const dips: number[] = []
  const over: number[] = []
  let air: { y0: number; feet0: number; max: number } | null = null
  for (let i = 0; i < f.length; i++) {
    const q = f[i]
    if (q.dead || q.cut || q.tags & (1 << 9)) {
      air = null
      continue
    }
    const u = under(w, q, vh)
    if (u) {
      fill.push(u.fill)
      if (!q.grounded) airFill.push(u.fill)
      if (!q.grounded && q.vy > 150) {
        falls++
        if ((u.surf - q.y) / vh > 0.92) hidden++
      }
    }
    if (!q.grounded && q.vy < -60) above.push((q.py - q.y) / T)
    const feet = q.py + w.player.h / 2
    if (!q.grounded) {
      if (!air && i > 0 && f[i - 1].grounded) air = { y0: f[i - 1].y, feet0: f[i - 1].py + w.player.h / 2, max: q.y }
      if (air) air.max = Math.max(air.max, q.y)
    } else if (air) {
      if (Math.abs(feet - air.feet0) < T) dips.push(air.max - air.y0)
      else if (feet > air.feet0 + 2 * T) {
        // aşağı iniş: inişten sonraki 1,5 sn'de kadrajın en aşağısı ile oturduğu yer
        const end = f.findIndex((r, j) => j > i && r.t > q.t + 1.5)
        if (end > 0 && f.slice(i, end).every((r) => r.grounded && !r.dead)) {
          const lo = Math.max(...f.slice(i - Math.round(hz * 0.4), end).map((r) => r.y))
          over.push(lo - f[end].y)
        }
      }
      air = null
    }
  }
  return {
    dolguP95: pct(fill, 0.95), dolguMax: Math.max(0, ...fill), havaDolguP95: pct(airFill, 0.95),
    inisGizli: falls ? (100 * hidden) / falls : 0,
    ustMin: above.length ? Math.min(...above) : 99, ustP5: above.length ? pct(above, 0.05) : 99,
    dalisMax: Math.max(0, ...dips), dalisP95: pct(dips, 0.95), asimMax: Math.max(0, ...over),
  }
}

if (process.argv[1]?.endsWith('camera-framing.ts')) {
  const args = process.argv.slice(2)
  const opt = (k: string) => {
    const i = args.indexOf(k)
    return i >= 0 ? args.splice(i, 2)[1] : undefined
  }
  const hz = Number(opt('--hz') ?? 60)
  const screens = (opt('--ekran') ?? 'telefon,masaustu').split(',') as (keyof typeof SCREENS)[]
  const ids = args.length ? args.map((a) => Object.keys(SCENARIOS).find((k) => k.includes(a)) ?? a) : Object.keys(SCENARIOS).filter((k) => !k.startsWith('boss') && !k.startsWith('ileri') && !k.startsWith('yuru'))
  void (async () => {
    console.log(['senaryo'.padEnd(16), 'ekran'.padEnd(9), 'dolgu95', 'dolguMx', 'hava95', 'inis%', 'ustMin', 'ust5', 'dalisMx', 'dalis95', 'asimMx'].join(' '))
    for (const id of ids) {
      const rec = await SCENARIOS[id]()
      for (const sc of screens) {
        const view = SCREENS[sc]
        const f = replay(rec, hz, view)
        const m = kadraj(f, new World(rec.level), view.vh, hz)
        console.log([id.padEnd(16), sc.padEnd(9), ...Object.values(m).map((v) => v.toFixed(1).padStart(7))].join(' '))
      }
    }
  })()
}
