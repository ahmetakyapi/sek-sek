/**
 * Paints the older street props (`render.ts` drawStall, drawLandmarkProp, drawCityProp, lamps, trees) in the language of the vector scenery:
 * the same `rect` / `disc` calls land as rounded volumes, then the whole object gets one own-dark outline, light from the upper left and
 * a cool lower right side. The recipes stay as they are, clock included.
 */
import { setVolCtx, type Ctx } from './art'

const make = (w: number, h: number) => {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  return cv
}

/** outline radius in world pixels */
const INK = 0.62
let work: HTMLCanvasElement | null = null
let mask: HTMLCanvasElement | null = null
let tiny: HTMLCanvasElement | null = null

const sized = (cv: HTMLCanvasElement | null, w: number, h: number) => {
  cv ??= make(w, h)
  if (cv.width < w || cv.height < h) {
    cv.width = Math.max(cv.width, w)
    cv.height = Math.max(cv.height, h)
  }
  const c = cv.getContext('2d', { willReadFrequently: true })!
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.globalCompositeOperation = 'source-over'
  c.globalAlpha = 1
  c.clearRect(0, 0, cv.width, cv.height)
  return [cv, c] as const
}

/** `draw` paints around its own origin; (x0, y0, w, h) is the part of that space to keep, `k` device pixels per world pixel */
export function propPicture(draw: (c: Ctx) => void, x0: number, y0: number, w: number, h: number, k: number, out = make(w * k, h * k)) {
  const W = w * k
  const H = h * k
  if (out.width !== W) out.width = W
  if (out.height !== H) out.height = H
  const [body, b] = sized(work, W, H)
  work = body
  b.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  setVolCtx(b)
  draw(b)
  b.setTransform(1, 0, 0, 1, 0, 0)
  const [edge, e] = sized(mask, W, H)
  mask = edge
  // one-pixel steps of roofs and arms melt into slopes: the body shrinks to one pixel per unit, grows back soft and its alpha is sharpened
  const [small, s] = sized(tiny, w, h)
  tiny = small
  s.imageSmoothingQuality = 'high'
  s.drawImage(body, 0, 0, W, H, 0, 0, w, h)
  e.imageSmoothingEnabled = true
  e.imageSmoothingQuality = 'high'
  e.drawImage(small, 0, 0, w, h, 0, 0, W, H)
  const im = e.getImageData(0, 0, W, H)
  const px = im.data
  for (let i = 3; i < px.length; i += 4) px[i] = Math.max(0, Math.min(255, (px[i] - 112) * 4 + 112))
  e.putImageData(im, 0, 0)
  e.globalCompositeOperation = 'source-atop'
  e.globalAlpha = 0.72
  e.drawImage(body, 0, 0, W, H, 0, 0, W, H)
  e.globalAlpha = 1
  b.clearRect(0, 0, W, H)
  b.drawImage(edge, 0, 0, W, H, 0, 0, W, H)
  const put = (c: Ctx, src: HTMLCanvasElement, dx = 0, dy = 0) => c.drawImage(src, 0, 0, W, H, dx, dy, W, H)

  // rim: what the body keeps when its own shadow, moved toward the light (or away from it), is cut out
  for (const [d, col, a] of [[0.9, '#fff2cc', 0.42], [-1.1, '#2a1c4a', 0.34]] as const) {
    e.clearRect(0, 0, W, H)
    e.globalCompositeOperation = 'source-over'
    put(e, body)
    e.globalCompositeOperation = 'destination-out'
    put(e, body, d * k, d * k)
    e.globalCompositeOperation = 'source-in'
    e.fillStyle = col
    e.fillRect(0, 0, W, H)
    b.globalCompositeOperation = 'source-atop'
    b.globalAlpha = a
    put(b, edge)
  }
  b.globalAlpha = 1

  // outline: the object's own colours pushed outward, then darkened
  e.globalCompositeOperation = 'source-over'
  e.clearRect(0, 0, W, H)
  for (let i = 0; i < 12; i++) put(e, body, Math.cos((i * Math.PI) / 6) * INK * k, Math.sin((i * Math.PI) / 6) * INK * k)
  e.globalCompositeOperation = 'source-atop'
  e.fillStyle = 'rgba(38,20,44,0.72)'
  e.fillRect(0, 0, W, H)
  const o = out.getContext('2d')!
  o.clearRect(0, 0, W, H)
  put(o, edge)
  put(o, body)
  o.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  setVolCtx(o, true)
  draw(o)
  setVolCtx(null)
  o.setTransform(1, 0, 0, 1, 0, 0)
  return out
}
