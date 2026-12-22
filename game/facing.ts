/**
 * Canlıların dönüş saati (21 Aralık 2026): boss ve düşman yön değiştirince tek karede aynalanmaz; önce öne döner (yaw 0 → 1),
 * orada aynalanır, sonra yeni yöne açılır (1 → 0). Yalnız çizim: simülasyondaki `dir` hemen değişir, çarpışma ve hamle etkilenmez.
 * Dönüş oynanışı geciktirmesin diye kısadır ve yarısında yeni yön görünür. Yarıda geri dönerse kaldığı açıdan geri sarar.
 */
export const TURN_SEC = { enemy: 0.16, boss: 0.22 } as const

interface Turn {
  /** varılacak yön */
  dir: 1 | -1
  /** dönüşün başladığı çizim anı (sn) */
  t0: number
}

export interface Facing {
  /** çizilecek yön */
  dir: 1 | -1
  /** 0 yan, 1 tam ön */
  yaw: number
}

const turns = new WeakMap<object, Turn>()
const out: Facing = { dir: 1, yaw: 0 }

/** `who` için bu karede çizilecek yön ve açı. `t`: çizim saati (sn), `sec`: dönüşün süresi. Dönen nesne paylaşılır, saklama. */
export function facingOf(who: object, dir: 1 | -1, t: number, sec: number): Facing {
  out.dir = dir
  out.yaw = 0
  let s = turns.get(who)
  if (!s) {
    turns.set(who, (s = { dir, t0: -1e9 }))
    return out
  }
  let k = (t - s.t0) / sec
  if (s.dir !== dir) {
    // yarıda geri dönüş: aynı açıdan geri sarar
    k = k >= 0 && k < 1 ? 1 - k : 0
    s.dir = dir
    s.t0 = t - k * sec
  }
  if (k < 0 || k >= 1) return out
  const u = k < 0.5 ? k * 2 : 2 - k * 2
  out.yaw = u * u * (3 - 2 * u)
  if (k < 0.5) out.dir = dir > 0 ? -1 : 1
  return out
}
