/**
 * Kenar işareti (23 Aralık 2026, kullanıcı: "aşağıda düşülecek yer, geçilecek yer belli olmuyor"): ters yerçekiminde yolcu bir
 * yüzeyden karşıdakine düşer; ikisinin arası çoğu yerde ekrandan yüksektir (Houston 1. parça: 19 karo, ekran 15). Kadrajın
 * dışında kalan karşı yüzey, düşülen kenarda sütun sütun gösterilir: diken/boşluk kırmızı diş, basılacak yer açık çizgi.
 * 26 Aralık 2026: aynı işaret uçurumda da (`dropHints`). Telefonda kenarda bakan yolcu 10 karodan derin çukurun dibini göremiyordu.
 */
import { sportTargets } from './camera'
import { CRUMBLE, MEM_FAKE, MEM_REAL, ONEWAY, PHYS, SPIKE_DOWN, SPIKE_UP, SWIM, WATER, type World } from './sim'
import { T } from './types'

/** kapıya bu kadar karo kala işaret görünür (ters yürürken hep) */
const NEAR = 8

export interface EdgeRun {
  side: 'down' | 'up'
  danger: boolean
  /** basılınca çöken taş: çizgi kesik kesiktir (elle oynanan Mumbai) */
  crack: boolean
  /** ilk ve son sütun (dahil) */
  a: number
  b: number
}

/** Kadrajın dışında kalan karşı yüzeyler. Değilecek yüzeyi kadrajda görünen sütunda işaret yoktur. */
export function edgeHints(w: World, camX: number, camY: number, vw: number, vh: number): EdgeRun[] {
  const p = w.player
  const pcx = p.x + p.w / 2
  if (p.dead || !(p.inv || w.stateGates.some((g) => g.kind === 'flip' && Math.abs(g.x + g.w / 2 - pcx) < NEAR * T))) return []
  const row = Math.floor((p.y + p.h / 2) / T)
  const out: EdgeRun[] = []
  for (const side of ['down', 'up'] as const) {
    const step = side === 'down' ? 1 : -1
    const edge = Math.floor((side === 'down' ? camY + vh - 1 : camY) / T)
    for (let tx = Math.max(0, Math.floor(camX / T)); tx <= Math.min(w.cols - 1, Math.floor((camX + vw) / T)); tx++) {
      const hit = beyond(w, tx, row, edge, step)
      if (!hit) continue
      const { danger, crack } = hit
      const last = out[out.length - 1]
      if (last && last.side === side && last.danger === danger && last.crack === crack && last.b === tx - 1) last.b = tx
      else out.push({ side, danger, crack, a: tx, b: tx })
    }
  }
  return out
}

/** uçurum işaretinin genişliği (sütun) ve kenarın aranacağı uzaklık (karo) */
const DROP = { width: 8, reach: 3, run: 6 }

/**
 * Uçurumun kadraja sığmayan dibi: kenarda durup bakınca önündeki sütunlar, düşerken (`feet`: son basılan yükseklik, px) altındakiler.
 * Koşarken ve sıradan zıplayışta işaret yoktur; dibi görünen çukurda da. Önündeki iniş hiçbir kadraja sığmayacak kadar derinse
 * (`deep`, px: kameranın ölçtüğü `CamState.descent`) koşarken ve havada da vardır: kör atlanmaz (30 Aralık 2026).
 */
export function dropHints(w: World, camY: number, vh: number, feet = 0, deep = 0): EdgeRun[] {
  const p = w.player
  if (p.dead || p.inv || p.hang || p.ride || p.swim) return []
  const cx = Math.floor((p.x + p.w / 2) / T)
  const row = Math.floor((p.y + p.h + 1) / T)
  const edge = Math.floor((camY + vh - 1) / T)
  const cols: number[] = []
  const blind = deep > vh * 0.6
  if (p.grounded) {
    const fast = Math.abs(p.vx) > PHYS.run * 0.5
    if (fast && !blind) return []
    const mem = (tx: number) => w.tile(tx, row) === MEM_REAL || w.tile(tx, row) === MEM_FAKE
    const open = (tx: number) => !mem(tx) && tx >= 0 && tx < w.cols && !w.isSolid(tx, row) && !w.isSolid(tx, row - 1) && w.tile(tx, row) !== ONEWAY
    // kenarın ucunda gövdenin ortası boşluğun üstüne geçmiş olabilir: o sütun da sayılır
    let tx = open(cx) ? cx : cx + p.facing
    while (!open(tx) && Math.abs(tx - cx) < (fast ? DROP.run : DROP.reach) && !w.isSolid(tx, row - 1) && !mem(tx)) tx += p.facing
    for (; open(tx) && cols.length < DROP.width; tx += p.facing) cols.push(tx)
  } else if (blind || (p.vy > 0 && p.y + p.h > feet + T)) for (let tx = cx - 1; tx <= cx + 1; tx++) if (tx >= 0 && tx < w.cols) cols.push(tx)
  // önündeki sütunlardan birinde basılacak güvenli yer kadrajdaysa öbür yarıkların "buraya in" işareti şaşırtır (elle oynanan Seul)
  const near = p.grounded && cols.some((tx) => {
    for (let ty = row; ty < edge && ty < w.rows; ty++) {
      const t = w.tile(tx, ty)
      if (t === SPIKE_UP || t === SPIKE_DOWN || t === WATER) return false
      if (w.isSolid(tx, ty) || t === ONEWAY) return t !== MEM_REAL && t !== CRUMBLE
    }
    return false
  })
  const out: EdgeRun[] = []
  for (const tx of cols.sort((a, b) => a - b)) {
    // ters yerçekimi kapısının üstüne işaret binmez: kapının kendi oku söyler, düşülen yer de artık orası değildir (elle oynanan Uyuni)
    const px = tx * T + T / 2
    // küçülme kapısı da öyle; küçükken ince hava tutar, dipteki dikene düşülmez (elle oynanan Bakü)
    if (w.stateGates.some((g) => (g.kind === 'flip' || g.kind === 'size') && px >= g.x && px < g.x + g.w && g.y >= row * T)) continue
    if (p.small && held(w, tx, row)) continue
    const hit = beyond(w, tx, row, edge, 1)
    if (!hit || (near && !hit.danger)) continue
    const { danger, crack } = hit
    const last = out[out.length - 1]
    if (last && last.danger === danger && last.crack === crack && last.b === tx - 1) last.b = tx
    else out.push({ side: 'down', danger, crack, a: tx, b: tx })
  }
  return out
}

/** bu sütunda düşerken ilk rastlanan şey yükselen hava mı */
function held(w: World, tx: number, row: number) {
  for (let ty = row; ty < w.rows && !w.isSolid(tx, ty); ty++) if (w.isLift(tx, ty)) return true
  return false
}

/** Yolcunun hizasından düşünce değilecek ilk yüzey tehlikeli mi; o yüzey kadrajda görünüyorsa (ya da kenar taşın içindeyse) null */
function beyond(w: World, tx: number, row: number, edge: number, step: number): Pick<EdgeRun, 'danger' | 'crack'> | null {
  // yolcunun hizası bu sütunda taşsa (sarkan duvar) kenardan bakılır
  for (let ty = w.isSolid(tx, row) ? edge : row; ty >= 0 && ty < w.rows; ty += step) {
    const t = w.tile(tx, ty)
    // hafıza taşlarının gerçeği ve sahtesi ayırt edilmez: işaret bulmacanın cevabını vermez
    if (t === MEM_REAL || t === MEM_FAKE) return null
    // üstüne basılmayan düşman da dikendir: kirpinin durduğu yer "buraya in" diye gösterilmez (Stockholm, elle oynandı)
    const spike = (step > 0 && w.enemies.some((e) => e.alive && e.kind === 'spiky' && Math.floor((e.y + e.h + 2) / T) === ty && Math.abs(e.x + e.w / 2 - (tx + 0.5) * T) < T * 1.5)) || t === SPIKE_UP || t === SPIKE_DOWN || t === WATER
    if (spike || w.isSolid(tx, ty) || t === SWIM || (t === ONEWAY && step > 0)) return (ty - edge) * step <= 0 ? null : { danger: spike, crack: t === CRUMBLE }
  }
  // dipsiz çukur da açık gök de öldürür (World.step: göğe düşen yolcu bölümden çıkar)
  return { danger: true, crack: false }
}

/** İşaretleri ekran çözünürlüğünde çizer: `alpha` yumuşak giriş ve çıkış. Çağıranın dönüşümü korunur (genişleyen kadraj, render.ts `view`) */
export function drawEdgeHints(c: CanvasRenderingContext2D, runs: EdgeRun[], camX: number, scale: number, height: number, alpha: number) {
  const u = scale
  c.save()
  c.globalAlpha = alpha
  c.lineJoin = c.lineCap = 'round'
  for (const r of runs) {
    c.save()
    // yukarı kenar aynı çizimin aynası; üst göstergenin altında kalmasın diye biraz içeride
    if (r.side === 'up') c.translate(0, 1 * u)
    else c.transform(1, 0, 0, -1, 0, height - 1 * u)
    const x0 = (r.a * T - camX) * u
    const x1 = ((r.b + 1) * T - camX) * u
    if (r.danger) {
      const n = (r.b - r.a + 1) * 2
      const s = (x1 - x0) / n
      c.beginPath()
      for (let i = 0; i < n; i++) {
        c.moveTo(x0 + i * s + s * 0.14, 0)
        c.lineTo(x0 + (i + 0.5) * s, 6 * u)
        c.lineTo(x0 + (i + 1) * s - s * 0.14, 0)
        c.closePath()
      }
      c.fillStyle = '#d8453a'
      c.strokeStyle = '#2a1420'
      c.lineWidth = 1 * u
      c.stroke()
      c.fill()
    } else {
      const y = 2 * u
      const bar = (width: number, colour: string) => {
        c.strokeStyle = colour
        c.lineWidth = width
        c.beginPath()
        if (r.crack)
          for (let tx = r.a; tx <= r.b; tx++)
            for (const k of [3, 10]) {
              c.moveTo((tx * T - camX + k) * u, y)
              c.lineTo((tx * T - camX + k + 3) * u, y)
            }
        else {
          c.moveTo(x0 + 3 * u, y)
          c.lineTo(Math.max(x0 + 3 * u, x1 - 3 * u), y)
        }
        // ortada düşülecek yönü gösteren ok
        const m = (x0 + x1) / 2
        c.moveTo(m - 3.5 * u, y + 7 * u)
        c.lineTo(m, y + 4 * u)
        c.lineTo(m + 3.5 * u, y + 7 * u)
        c.stroke()
      }
      bar(3.6 * u, '#2a1f33')
      bar(1.9 * u, '#ffe9b0')
    }
    c.restore()
  }
  c.restore()
}

/** Spor sınavının vurulmamış bir hedefi kadrajın dışındaysa kenarda onu gösteren halka ve ok (dünya pikseli, kadraja göre); içerideyse null */
export function targetHint(w: World, camX: number, camY: number, vw: number, vh: number): { x: number; y: number; angle: number } | null {
  const out = (h: { x: number; y: number }) => h.x < camX || h.x > camX + vw || h.y < camY || h.y > camY + vh
  const h = w.player.dead ? undefined : sportTargets(w).filter(out).sort((a, b) => a.near - b.near)[0]
  if (!h) return null
  const [dx, dy] = [h.x - camX, h.y - camY]
  // üstte göstergelerin altında, yanlarda kenardan içeride
  const x = Math.max(16, Math.min(vw - 16, dx))
  const y = Math.max(32, Math.min(vh - 16, dy))
  return { x, y, angle: Math.atan2(dy - y, dx - x) }
}

export function drawTargetHint(c: CanvasRenderingContext2D, h: { x: number; y: number; angle: number }, scale: number, alpha: number) {
  c.save()
  c.transform(scale, 0, 0, scale, h.x * scale, h.y * scale)
  c.globalAlpha = alpha
  c.lineJoin = c.lineCap = 'round'
  c.fillStyle = 'rgba(28,20,44,0.82)'
  c.strokeStyle = '#ffd27a'
  c.lineWidth = 1.2
  c.beginPath()
  c.arc(0, 0, 7, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  c.beginPath()
  c.arc(0, 0, 2.4, 0, Math.PI * 2)
  c.stroke()
  c.rotate(h.angle)
  c.fillStyle = '#ffd27a'
  c.beginPath()
  c.moveTo(13, 0)
  c.lineTo(9, -3.4)
  c.lineTo(9, 3.4)
  c.closePath()
  c.fill()
  c.restore()
}
