import { CRUMBLE, SPIKE_DOWN, SPIKE_UP, type World } from './sim'
import { T } from './types'
import { MARVEL } from './marvels'

/** ekranın oranıyla bir dokunmatik düğme: merkezi ve yarıçapı (yarıçap ekran enine göre) */
export interface Disc { x: number; y: number; r: number }
type View = { camX: number; camY: number; viewW: number; viewH: number }

/**
 * Düğmenin arkasında oyuncunun görmesi gereken bir şey var mı: diken, çatlak taş, şehrin düzeneği, düşman ya da alınmamış
 * hatıra, anahtar, pul, nazar. Varsa düğme saydamlaşır (elle oynanan altı şehirde düğmeler hedefi örtüyordu).
 */
export function touchCovers(w: World, v: View, d: Disc): boolean {
  const x = v.camX + d.x * v.viewW
  const y = v.camY + d.y * v.viewH
  const r = d.r * v.viewW
  const near = (b: { x: number; y: number; w: number; h: number }) => Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y) < r + 4
  if (w.pickups.some((p) => !p.taken && near(p)) || w.enemies.some((e) => e.alive && near(e))) return true
  if ((w.keyBox && !w.hasKey && !w.keySpent && near(w.keyBox)) || (w.stampBox && !w.stampTaken && near(w.stampBox)) || (w.charmBox && !w.charmTaken && near(w.charmBox))) return true
  for (let ty = Math.floor((y - r) / T); ty <= Math.floor((y + r) / T); ty++)
    for (let tx = Math.floor((x - r) / T); tx <= Math.floor((x + r) / T); tx++) {
      if (Math.hypot(tx * T + T / 2 - x, ty * T + T / 2 - y) > r) continue
      const k = w.raw(tx, ty)
      if (k === SPIKE_UP || k === SPIKE_DOWN || k === CRUMBLE || k === MARVEL) return true
    }
  return false
}
