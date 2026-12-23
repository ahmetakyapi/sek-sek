/**
 * Arka tampondan ekrana yalnız dolu bildirilen yer basılır (`Coverage`, `Renderer.render`): bu geçitte tampona çizip
 * `this.back.add(…)` demeyen süs ekranda yarım ya da hiç görünmez. Burada bütün şehirlerin arka çizimleri kaydedici bir
 * bağlamla koşulur; çizilen her kutu bildirilen alanın içinde olmalı.
 */
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { ALL_LEVELS } from '../game/levels'
import { Coverage } from '../game/graphics'
import { Renderer } from '../game/render'
import { World } from '../game/sim'

const W = 476
const H = 220
type Box = [number, number, number, number]

/** Çizimi boyamak yerine ekrandaki kutusunu toplayan 2B bağlam */
function recorder(out: { box: Box; at: string }[], trace = false) {
  let m = [1, 0, 0, 1, 0, 0]
  const stack: number[][] = []
  let path: Box | null = null
  const grow = (a: Box | null, x: number, y: number): Box => {
    const px = m[0] * x + m[2] * y + m[4]
    const py = m[1] * x + m[3] * y + m[5]
    return a ? [Math.min(a[0], px), Math.min(a[1], py), Math.max(a[2], px), Math.max(a[3], py)] : [px, py, px, py]
  }
  const mul = (a: number, b: number, c: number, d: number, e: number, f: number) => {
    m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]
  }
  const put = (box: Box | null) => {
    if (box) out.push({ box, at: trace ? (new Error().stack!.split('\n').find((l) => /render\.ts/.test(l))?.trim() ?? '') : '' })
  }
  const rectOf = (x: number, y: number, w: number, h: number) => grow(grow(grow(grow(null, x, y), x + w, y), x, y + h), x + w, y + h)
  const ctx: Record<string, unknown> = {
    save: () => stack.push(m),
    restore: () => void (m = stack.pop() ?? m),
    translate: (x: number, y: number) => mul(1, 0, 0, 1, x, y),
    scale: (x: number, y: number) => mul(x, 0, 0, y, 0, 0),
    rotate: (a: number) => mul(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0),
    beginPath: () => void (path = null),
    moveTo: (x: number, y: number) => void (path = grow(path, x, y)),
    lineTo: (x: number, y: number) => void (path = grow(path, x, y)),
    rect: (x: number, y: number, w: number, h: number) => void (path = grow(grow(path, x, y), x + w, y + h)),
    arc: (x: number, y: number, r: number) => void (path = grow(grow(path, x - r, y - r), x + r, y + r)),
    ellipse: (x: number, y: number, a: number, b: number) => void (path = grow(grow(path, x - a, y - b), x + a, y + b)),
    // hazır yolun (Path2D) kutusu bilinmez: yalnız küçük imge tuvallerinde kullanılıyor
    fill: (p?: unknown) => typeof p !== 'object' && put(path),
    stroke: (p?: unknown) => typeof p !== 'object' && put(path),
    fillRect: (x: number, y: number, w: number, h: number) => put(rectOf(x, y, w, h)),
    drawImage: (_: unknown, ...a: number[]) => put(a.length >= 8 ? rectOf(a[4], a[5], a[6], a[7]) : a.length >= 4 ? rectOf(a[0], a[1], a[2], a[3]) : null),
    measureText: () => ({ width: 10 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  }
  return new Proxy(ctx, { get: (o, k) => (k in o ? o[k as string] : () => {}), set: (o, k, v) => ((o[k as string] = v), true) }) as unknown as CanvasRenderingContext2D
}
const canvas = () => {
  const ctx = recorder([])
  return { width: 1, height: 1, style: {}, getContext: () => ctx, addEventListener() {} } as unknown as HTMLCanvasElement
}

/** `Renderer`ın yalnız arka geçidi: `render`daki sıra */
interface Pass {
  back: Coverage
  backX: number
  backY: number
  viewW: number
  viewH: number
  t: number
  city: string
  lamps: number[]
  prop: (...a: unknown[]) => void
  drawAmbient(b: unknown, dt: number, x: number, y: number, w: World): void
  drawTideBeds(b: unknown, w: World, x: number): void
  drawCistern(b: unknown, w: World, x: number): void
  drawDecor(b: unknown, w: World, x: number, y: number): void
}

beforeAll(() => {
  vi.stubGlobal('document', { createElement: canvas, addEventListener() {}, hidden: false })
  vi.stubGlobal('window', { addEventListener() {}, matchMedia: () => ({ matches: false }), devicePixelRatio: 1 })
  vi.stubGlobal('Path2D', class {})
  vi.stubGlobal('Image', class { decode = () => Promise.resolve() })
})
afterAll(() => vi.unstubAllGlobals())

/** bu geçidin bildirilmemiş çizimleri; `trace`: nereden çizildiği de (yavaş, yalnız eksik bulununca) */
function missed(r: Pass, w: World, cx: number, cy: number, trace = false) {
  const out: { box: Box; at: string }[] = []
  const b = recorder(out, trace)
  r.back.reset(W, H)
  Object.assign(r, { backX: cx, backY: cy, viewW: W, viewH: H, city: w.level.city, t: 3.3 })
  r.lamps.length = 0
  r.drawAmbient(b, 1 / 60, cx, cy, w)
  b.save()
  b.translate(-cx, -cy)
  if (w.hasTide) r.drawTideBeds(b, w, cx)
  if (w.level.city === 'istanbul') r.drawCistern(b, w, cx)
  r.drawDecor(b, w, cx, cy)
  b.restore()
  const told: Box[] = []
  r.back.each((x, y, vw, vh) => told.push([x, y, x + vw, y + vh]))
  return out.filter(({ box: [x0, y0, x1, y1] }) => {
    const [a, c, d, e] = [Math.max(0, x0), Math.max(0, y0), Math.min(W, x1), Math.min(H, y1)]
    if (d - a < 0.5 || e - c < 0.5) return false
    // bitişik şeritler birleşik döner: kutu tek bir alanın içinde kalmalı
    return !told.some((k) => a >= k[0] - 0.5 && c >= k[1] - 0.5 && d <= k[2] + 0.5 && e <= k[3] + 0.5)
  })
}

const make = () => {
  const r = new Renderer(canvas(), 'smooth') as unknown as Pass
  // süs imgeleri `prop`ta ölçülüp kendileri bildirir; ölçüm gerçek piksel ister
  r.prop = () => {}
  return r
}

it('arka tampona çizilen her şey dolu alan olarak bildirilir (bütün şehirler)', () => {
  const r = make()
  const bad = new Set<string>()
  let drawn = 0
  for (const level of ALL_LEVELS) {
    const w = new World(level)
    for (let cx = 0; cx < w.cols * 16; cx += W) for (const cy of [0, Math.max(0, w.rows * 16 - H)]) {
      if (missed(r, w, cx, cy).length) for (const m of missed(r, w, cx, cy, true)) bad.add(`${level.id} ${m.at}`)
      drawn += r.lamps.length
    }
  }
  expect(drawn).toBeGreaterThan(500)
  expect([...bad].slice(0, 10)).toEqual([])
})

it('bildirimi unutan çizimi yakalar', () => {
  const r = make()
  const level = ALL_LEVELS.find((l) => l.id === 'istanbul')!
  const w = new World(level)
  const real = r.back.add
  r.back.add = () => {}
  const seen = Array.from({ length: Math.ceil((w.cols * 16) / W) }, (_, i) => missed(r, w, i * W, Math.max(0, w.rows * 16 - H)).length)
  r.back.add = real
  expect(Math.max(...seen)).toBeGreaterThan(0)
})
