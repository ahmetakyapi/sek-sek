import { BREATH_L, BREATH_R, CRUMBLE, GUARD_A, GUARD_B, MEM_FAKE, MEM_REAL, RHYTHM_A, RHYTHM_B, SPIKE_DOWN, SPIKE_UP, SWING, TURRET, type World } from './sim'
import { T } from './types'
import { BOSS, platePoints } from './boss'
import { MARVEL } from './marvels'

/** ekranın oranıyla bir dokunmatik düğme: merkezi ve yarıçapı (yarıçap ekran enine göre) */
export interface Disc { x: number; y: number; r: number }
type View = { camX: number; camY: number; viewW: number; viewH: number }

/** saati ya da sırrı olan taşlar da görünmeli: hafıza taşının gözü, ritim ve nöbet taşının sırası, ok kutusu (elle oynanan Dublin) */
const WATCH: ReadonlySet<number> = new Set([SPIKE_UP, SPIKE_DOWN, CRUMBLE, MARVEL, TURRET, RHYTHM_A, RHYTHM_B, GUARD_A, GUARD_B, MEM_REAL, MEM_FAKE])

/** üstteki kart için yalnız okunacak bulmaca: saatli, hafızalı ve soluk alan taş (düşman, diken ve ok kartı titretmesin) */
const PUZZLE: ReadonlySet<number> = new Set([RHYTHM_A, RHYTHM_B, GUARD_A, GUARD_B, MEM_REAL, MEM_FAKE, BREATH_L, BREATH_R])

/** kart bir bulmaca taşını ya da çözülmemiş çan panosunu örtüyor mu (elle oynanan Dunhuang: pano tam sayacın altındaydı); kart ekran oranıyla */
export function cardCovers(w: World, v: View, c: { x0: number; y0: number; x1: number; y1: number }): boolean {
  const [x0, x1] = [v.camX + c.x0 * v.viewW, v.camX + c.x1 * v.viewW]
  const [y0, y1] = [v.camY + c.y0 * v.viewH, v.camY + c.y1 * v.viewH]
  if (w.chimes.some((g) => !g.solved && g.x0 * T < x1 && (g.x1 + 1) * T > x0 && (g.ty - 1) * T < y1 && (g.ty + 2) * T > y0)) return true
  for (let ty = Math.floor(y0 / T); ty <= Math.floor(y1 / T); ty++)
    for (let tx = Math.floor(x0 / T); tx <= Math.floor(x1 / T); tx++) if (PUZZLE.has(w.raw(tx, ty))) return true
  return false
}

/**
 * Kartın örteceği şeylerin ağırlığı: bulmaca taşı ve pano her şeyden önce, sonra halatın ucu, halka ve tekne, sonra diken, ok kutusu, çatlak ve saatli taş. Kart, üst ve alt
 * yerinden ağırlığı az olana oturur (elle oynanan Hanoi, Isfahan, Kathmandu: kart tam anlattığı okun ya da düşülecek dikenin üstündeydi).
 */
export function cardLoad(w: World, v: View, c: { x0: number; y0: number; x1: number; y1: number }): number {
  let n = cardCovers(w, v, c) ? 1000 : 0
  const [x0, x1] = [v.camX + c.x0 * v.viewW, v.camX + c.x1 * v.viewW]
  const [y0, y1] = [v.camY + c.y0 * v.viewH, v.camY + c.y1 * v.viewH]
  for (let ty = Math.floor(y0 / T); ty <= Math.floor(y1 / T); ty++)
    for (let tx = Math.floor(x0 / T); tx <= Math.floor(x1 / T); tx++) if (WATCH.has(w.raw(tx, ty))) n++
  // tutulacak ve binilecek şeyler: halatın ucu salınımının tümüyle, kanat halkası, tekne (elle oynanan Oaxaca, Montevideo, Tokyo)
  const over = (b: { x: number; y: number; w: number; h: number }) => b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0
  for (const s of w.swings) {
    const reach = s.len * Math.sin(SWING.amp)
    if (over({ x: s.x - reach, y: s.y + s.len * Math.cos(SWING.amp), w: reach * 2, h: s.len * (1 - Math.cos(SWING.amp)) + T })) n += 20
  }
  for (const r of w.wings) if (over(r)) n += 20
  for (const q of w.platforms) if (q.look && over(q)) n += 20
  return n
}

/**
 * Düğmenin arkasında oyuncunun görmesi gereken bir şey var mı: diken, çatlak taş, saatli taş, ok, şehrin düzeneği, düşman ya da alınmamış
 * hatıra, anahtar, pul, nazar, dövüşte boss ya da basılacak plaka. Varsa düğme saydamlaşır (elle oynanan altı şehirde düğmeler hedefi örtüyordu).
 */
export function touchCovers(w: World, v: View, d: Disc): boolean {
  const x = v.camX + d.x * v.viewW
  const y = v.camY + d.y * v.viewH
  const r = d.r * v.viewW
  const near = (b: { x: number; y: number; w: number; h: number }) => Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y) < r + 4
  if (w.pickups.some((p) => !p.taken && near(p)) || w.enemies.some((e) => e.alive && near(e)) || w.projectiles.some(near)) return true
  if ((w.keyBox && !w.hasKey && !w.keySpent && near(w.keyBox)) || (w.stampBox && !w.stampTaken && near(w.stampBox)) || (w.charmBox && !w.charmTaken && near(w.charmBox))) return true
  // dövüşte boss'un kendisi ve kalkanın basılacak plakası (elle oynanan Cartagena: plaka joystick'in altındaydı)
  for (const b of [w.boss, w.boss2]) {
    if (!b || b.state === 'sleep' || b.state === 'down') continue
    if (!b.hidden && near(b)) return true
    if (b.move === 'shield' && platePoints(b).some((px) => near({ x: px - BOSS.plateReach, y: b.floor - 8, w: BOSS.plateReach * 2, h: 8 }))) return true
  }
  for (let ty = Math.floor((y - r) / T); ty <= Math.floor((y + r) / T); ty++)
    for (let tx = Math.floor((x - r) / T); tx <= Math.floor((x + r) / T); tx++) {
      if (Math.hypot(tx * T + T / 2 - x, ty * T + T / 2 - y) > r) continue
      if (WATCH.has(w.raw(tx, ty))) return true
    }
  return false
}
