import { BAMBOO, FLING_CONTROL, PHYS, type World } from './sim'

const T = 16
const DT = 1 / 120

export interface LaunchPath {
  /** gövdenin ortası, her adımda bir (1/120 sn) */
  points: [x: number, y: number][]
  /** tavan dikenine değdi: yol orada biter */
  hit: boolean
}

/**
 * Bambudan `k` eğilmeyle (0..1) fırlayan yolcunun yolu, zıplama ve gidiş yönü basılıyken: sim'in atışıyla aynı hız, havadaki yavaşlama,
 * tavan ve diken kutusu (`tests/launchPath.test.ts` gerçek atışla karşılaştırır). `perfect`: gerilmişken basılan, tam zamanında atış.
 * Yükselen hava, mıknatıs gibi başka mekanikler hesaba girmez. Üstünde durulan bambuda durulan yerden, boş bambuda salın ortasından başlar.
 */
export function launchPath(w: World, pl: World['platforms'][number], k: number, perfect: boolean): LaunchPath {
  const p = w.player
  const boost = perfect ? BAMBOO.perfect : 1
  // bambu eğildikçe geri kayar ve iner, üstündekini de taşır
  const e = k * k * (3 - 2 * k)
  const px = pl.cx! - pl.dir * BAMBOO.sway * e
  let x = px + (p.onPlatform === pl ? p.x + p.w / 2 - pl.x : pl.w / 2)
  let y = pl.cy! + BAMBOO.sink * e - p.h / 2
  let vx = (BAMBOO.sideLo + (BAMBOO.sideHi - BAMBOO.sideLo) * k) * boost
  let vy = -(BAMBOO.upLo + (BAMBOO.upHi - BAMBOO.upLo) * k) * boost
  const half = p.w / 2 - 2
  // şu anki rüzgâr uçuş boyunca sürüyormuş gibi (esinti dalgası öngörülmez)
  const top = PHYS.run + w.windNow * PHYS.windAir * pl.dir
  const wall = (nx: number, ny: number) => {
    const col = Math.floor((nx + (pl.dir * p.w) / 2 - (pl.dir > 0 ? 0.001 : 0)) / T)
    for (let row = Math.floor((ny - p.h / 2) / T); row <= Math.floor((ny + p.h / 2 - 0.001) / T); row++) if (w.isSolid(col, row)) return true
    return false
  }
  const points: LaunchPath['points'] = []
  for (let i = 0; i < 270; i++) {
    const pull = PHYS.accelAir * (i * DT < BAMBOO.keep ? FLING_CONTROL : 1) * DT
    vx = vx > top ? Math.max(top, vx - pull) : Math.min(top, vx + pull)
    // kalkış adımında yerçekimi işlemez
    if (i > 0) vy = Math.min(PHYS.fallMax, vy + PHYS.gravity * DT)
    if (wall(x + pl.dir * vx * DT, y)) vx = 0
    x += pl.dir * vx * DT
    y += vy * DT
    const head = y - p.h / 2
    // tavana çarpan kafa: yükseliş biter, yol oradan düşer
    if (vy < 0 && w.isSolid(Math.floor(x / T), Math.floor(head / T))) {
      y -= vy * DT
      vy = 0
    }
    if (w.isSolid(Math.floor(x / T), Math.floor((y + p.h / 2) / T))) break
    points.push([x, y])
    const row = Math.floor((head + 2) / T)
    if (head < row * T + 7 && [x - half, x + half].some((sx) => w.level.map[row]?.[Math.floor(sx / T)] === 'v')) return { points, hit: true }
  }
  return { points, hit: false }
}
