/**
 * Defter haritasının (BookMap.tsx) görünüm hesabı: kadraj, yakınlaşma, kaydırma ve şehir adlarının yerleşimi. Saf işlevler
 * (`tests/mapView.test.ts`); ölçüler harita birimidir, `u` bir ekran pikselinin kaç birim olduğudur.
 */
export type Pt = [number, number]
export interface View { x: number; y: number; w: number; h: number }
export interface Box { x0: number; y0: number; x1: number; y1: number }
export type Side = 'up' | 'down' | 'left' | 'right'

export const MAX_ZOOM = 4

/** başlık yazısının yaklaşık eni (yazı boyunun katı) */
export const textWidth = (text: string) => [...text].reduce((n, c) => n + ('ıilİ'.includes(c) ? 0.32 : 'mwMW'.includes(c) ? 0.93 : 'rstfj'.includes(c) ? 0.46 : 0.64), 0)

/** Bir eksende aralığı sınırın içine çek; sınırdan genişse fazlanın `slack` payı başa düşer. */
const settle = (at: number, size: number, lo: number, hi: number, slack = 0.5) => (size >= hi - lo ? lo - (size - hi + lo) * slack : Math.max(lo, Math.min(hi - size, at)))

/**
 * Bütün durakları (kenar payıyla) gösteren, kutunun oranındaki en yakın kadraj; elden geldiğince haritanın içinde. Kutu haritadan
 * genişse fazlalık açık denize düşer (`slack`: 1 batı, 0 doğu), karanın kesildiği kenar kutunun kenarına oturur.
 */
export function fitView(pts: Pt[], aspect: number, w: number, h: number, pad: number, slack = 0.5): View {
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const edge = pad * 0.4
  const x0 = Math.max(-edge, Math.min(...xs) - pad)
  const x1 = Math.min(w + edge, Math.max(...xs) + pad)
  const y0 = Math.max(-edge, Math.min(...ys) - pad)
  const y1 = Math.min(h + edge, Math.max(...ys) + pad)
  const vw = Math.max(x1 - x0, (y1 - y0) * aspect)
  const vh = vw / aspect
  return { x: settle((x0 + x1 - vw) / 2, vw, Math.min(0, x0), Math.max(w, x1), slack), y: settle((y0 + y1 - vh) / 2, vh, Math.min(0, y0), Math.max(h, y1)), w: vw, h: vh }
}

/** `base` kadrajını `at` noktası ekranda yerinden oynamadan `zoom` kata getir (at: 0-1 kutu içi oran, `from` şimdiki görünüm). */
export function zoomView(base: View, from: View, zoom: number, at: Pt = [0.5, 0.5]): View {
  const z = Math.max(1, Math.min(MAX_ZOOM, zoom))
  const w = base.w / z
  const h = base.h / z
  return clampView(base, { x: from.x + at[0] * (from.w - w), y: from.y + at[1] * (from.h - h), w, h })
}

export const clampView = (base: View, v: View): View => ({ ...v, x: settle(v.x, v.w, base.x, base.x + base.w), y: settle(v.y, v.h, base.y, base.y + base.h) })

export interface LabelPin {
  id: string
  name: string
  x: number
  y: number
  /** işaretin yarıçapı ve (damla iğnede) yukarı taşan boyu */
  r: number
  tall: number
  /** küçük olan önce yerleşir; 0: adı her zaman yazılır */
  rank: number
  side?: Side
}
export interface PlacedLabel { x: number; y: number; anchor: 'start' | 'middle' | 'end'; box: Box }

const hits = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0

/**
 * Şehir adları birbirine, işaretlere, `blocked` kutulara (yakınlaştırma düğmeleri) ve kadraj kenarına değmeden yerleşir; sığmayan ad yazılmaz (işareti durur, yakınlaşınca,
 * üstüne gelince ya da seçilince açılır). Seçili ve sıradaki şehrin adı önce yer alır.
 */
export function placeLabels(pins: LabelPin[], fs: number, view: View, blocked: Box[] = []): Map<string, PlacedLabel> {
  const gap = fs * 0.32
  const dots = pins.map((p) => ({ id: p.id, x0: p.x - p.r, x1: p.x + p.r, y0: p.y - p.r - p.tall, y1: p.y + p.r }))
  const used: Box[] = [...blocked]
  const out = new Map<string, PlacedLabel>()
  for (const p of [...pins].sort((a, b) => a.rank - b.rank)) {
    if (p.x < view.x || p.x > view.x + view.w || p.y < view.y || p.y > view.y + view.h) continue
    const w = textWidth(p.name) * fs
    const top = p.y - p.r - p.tall - gap
    const spots: Record<Side, [number, number, PlacedLabel['anchor']][]> = {
      right: [[p.x + p.r + gap, p.y + fs * 0.35, 'start'], [p.x + p.r + gap, p.y - fs * 0.35, 'start'], [p.x + p.r + gap, p.y + fs, 'start']],
      left: [[p.x - p.r - gap, p.y + fs * 0.35, 'end'], [p.x - p.r - gap, p.y - fs * 0.35, 'end'], [p.x - p.r - gap, p.y + fs, 'end']],
      up: [[p.x, top, 'middle'], [p.x - p.r, top, 'start'], [p.x + p.r, top, 'end']],
      down: [[p.x, p.y + p.r + gap + fs * 0.8, 'middle'], [p.x - p.r, p.y + p.r + gap + fs * 0.8, 'start'], [p.x + p.r, p.y + p.r + gap + fs * 0.8, 'end']],
    }
    const first = p.side ?? 'right'
    const order: Side[] = [first, ...(['right', 'left', 'up', 'down'] as Side[]).filter((s) => s !== first)]
    let spare: PlacedLabel | null = null
    for (const [x, y, anchor] of [0, 1, 2].flatMap((k) => order.map((s) => spots[s][k]))) {
      const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2
      const box = { x0, x1: x0 + w, y0: y - fs * 0.82, y1: y + fs * 0.24 }
      const m = fs * 0.4
      if (box.x0 < view.x + m || box.x1 > view.x + view.w - m || box.y0 < view.y + m || box.y1 > view.y + view.h - m) continue
      const placed = { x, y, anchor, box }
      if (used.some((b) => hits(b, box))) continue
      if (dots.some((d) => d.id !== p.id && hits(d, box))) {
        spare ??= placed
        continue
      }
      spare = placed
      out.set(p.id, placed)
      break
    }
    if (p.rank === 0 && spare) out.set(p.id, spare)
    const got = out.get(p.id)
    if (got) used.push({ x0: got.box.x0 - gap, x1: got.box.x1 + gap, y0: got.box.y0 - gap * 0.4, y1: got.box.y1 + gap * 0.4 })
  }
  return out
}

/** Tamamlanan durağın yıldızı: 15 birimlik damganın içinde */
export const STAR = 'M0 -9L2.6 -3.4 8.7 -2.7 4.2 1.5 5.4 7.5 0 4.5 -5.4 7.5 -4.2 1.5 -8.7 -2.7 -2.6 -3.4Z'
