import coordinates from './sceneFocus.json'
import type { CityKey } from './types'

/** Sahnenin odak noktası, kırpılmadan önceki resmin genişlik ve yüksekliğine göre. Resmi henüz gelmeyen şehir burada yoktur
 *  (yerel katmanlarla çizilir); resim gelince `public/resimler/<şehir>.webp` + buraya odak. */
const focus: Partial<Record<CityKey, number[]>> = coordinates

export const hasPainting = (city: string): city is CityKey => Object.hasOwn(focus, city)
// Dar kapakta sabit bir merkez, soldaki minare ya da kuleyi kırpar.
export function scenePosition(name: string) {
  if (!hasPainting(name)) return undefined
  const [x, y] = focus[name]!
  return `${x * 100}% ${y * 100}%`
}

export const keepsakeArt = (city: CityKey) => `hatira/${city}`
export const bossArt = (city: CityKey) => `boss/${city}`
export const cityThumb = (city: string) => hasPainting(city) ? `/resimler/kart/${city}.webp` : cityImage(city)
export const cityImage = (city: string) => `/${hasPainting(city) ? 'resimler' : 'sehirler'}/${city}.webp`

/** Ayrı bir yükleme ekranı yok. Görsel çözülene kadar ve çevrimdışıysa yerel katmanlar çalışır. */
type Painting = { image: HTMLImageElement; ready: boolean; name: string }
const cache = new Map<string, Painting>()
export function painting(city: string): Painting | null {
  return loadArt(hasPainting(city) ? city : 'gok')
}

export function loadArt(name: string): Painting | null {
  if (typeof Image === 'undefined' || typeof window === 'undefined') return null
  const cached = cache.get(name)
  if (cached) {
    cache.delete(name)
    cache.set(name, cached)
    return cached
  }
  const image = new Image()
  const entry = { image, ready: false, name }
  const ready = () => { entry.ready = image.naturalWidth > 0 }
  image.decoding = 'async'
  image.onerror = () => {
    if (cache.get(name) === entry) cache.delete(name)
    // Çevrimdışı ilk kez açılan durakta, kabukta saklanan ortak gök ve yerel kent katmanları kalır.
    if (hasPainting(entry.name)) {
      entry.name = 'gok'
      image.src = '/resimler/gok.webp'
    }
  }
  image.onload = () => {
    if (image.decode) void image.decode().then(ready, ready)
    else ready()
  }
  image.src = `/resimler/${name}.webp`
  cache.set(name, entry)
  if (cache.size > 3) cache.delete(cache.keys().next().value!)
  return entry
}

/** Ağır kırpma ve renklendirme yalnızca boyut veya resim değişince yapılır. */
/** manzara ile zeminin ayrımı: renk uzaklığı bunun altındaysa pus güçlenir (0..441, RGB uzaklığı) */
const SEPARATE = 150
/** manzaranın zemin hizasındaki koyu örtüsü (r, g, b, saydamlık) */
const GROUND_VEIL = [40, 35, 52, 0.28] as const

/**
 * Hava perspektifi (14 Aralık 2026, kullanıcı: arka plan göz yoruyor, zemin ve engellerle aynı renkte): manzara biraz
 * soldurulur ve açık bir pusla geri itilir. Ne kadar güçlü olduğu şehre göre hesaplanır: manzaranın oynanılan alt yarısının
 * ortalaması zeminin taş rengine (`tile`) yakınsa pus güçlenir ve taşın tersine çalar (sıcak taşa serin mavi, serin taşa ılık
 * krem). Saf işlev: `tests/backdrop.test.ts`.
 */
export function backdropHaze(avg: readonly [number, number, number], tile: readonly [number, number, number]) {
  const dist = Math.hypot(avg[0] - tile[0], avg[1] - tile[1], avg[2] - tile[2])
  const near = Math.max(0, Math.min(1, 1 - dist / SEPARATE))
  const warmTile = tile[0] + tile[1] * 0.3 > tile[2] * 1.45
  // renk yetmez, ışık da ayrılır (24 Aralık 2026: Denizli'de beyaz taş beyaz travertene karışıyordu): pus koyulur ya da açılır,
  // hangisi manzarayı taştan daha uzağa düşürüyorsa o
  // gri taşın karşısında ayıran şey manzaranın rengidir: orada renk korunur (24 Aralık 2026: Edinburgh ve Taipei griye boğuluyordu)
  const hue = Math.min(1, (Math.max(...tile) - Math.min(...tile)) / 60)
  const fade = 0.18 + 0.18 * hue + 0.16 * near * hue, air = 0.2 + 0.12 * near
  const gray = avg[0] * 0.3 + avg[1] * 0.59 + avg[2] * 0.11
  const base = warmTile ? [184, 198, 228] : [236, 222, 196]
  // pusun üstüne zemin hizasında koyu örtü de biner (GROUND_VEIL): ayrım onunla birlikte ölçülür
  const [vr, vg, vb, va] = GROUND_VEIL
  const veil = [vr, vg, vb]
  const gap = (tint: number[]) => Math.hypot(...tint.map((v, i) => ((avg[i] + (gray - avg[i]) * fade) * (1 - air) + v * air) * (1 - va) + veil[i] * va - tile[i]))
  const tints = [0.45, 1, 1.12].map((k) => base.map((v) => Math.min(255, Math.round(v * (1 + (k - 1) * near)))))
  const tint = tints.reduce((best, next) => (gap(next) > gap(best) ? next : best))
  return { fade, air, tint: tint as [number, number, number] }
}

const hexRgb = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function paintBackdrop(canvas: HTMLCanvasElement, art: Painting, tile = '#9a7a5a') {
  const { image, name } = art
  const sky = name === 'gok'
  if (!sky) canvas.width += Math.round(canvas.width * 0.095)
  const { width, height } = canvas
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const w = image.naturalWidth * scale, h = image.naturalHeight * scale
  const [fx, fy] = focus[name as CityKey] ?? [0.5, 0.5]
  const x = Math.min(0, Math.max(width - w, width / 2 - fx * w))
  const y = Math.min(0, Math.max(height - h, (height - h) * fy))
  // manzara tuvali saydamsızdır: ekrana karışımsız kopyalanır
  const c = canvas.getContext('2d', { alpha: sky })!
  c.save()
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  if (sky) {
    // Renkler şehrin paletinden, ışık ve fırça izi resimden gelir.
    c.globalCompositeOperation = 'soft-light'
    c.drawImage(image, x, y, w, h)
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 0.16
  }
  c.drawImage(image, x, y, w, h)
  c.restore()
  if (!sky) {
    // manzaranın alt yarısının ortalaması (zemin orada durur): küçük tuvale indirilip ortalanır, kurulumda tek sefer
    const probe = document.createElement('canvas')
    probe.width = 24
    probe.height = 12
    const pc = probe.getContext('2d', { willReadFrequently: true })!
    pc.imageSmoothingQuality = 'high'
    pc.drawImage(canvas, 0, height * 0.45, width, height * 0.55, 0, 0, 24, 12)
    const px = pc.getImageData(0, 0, 24, 12).data
    const avg: [number, number, number] = [0, 0, 0]
    for (let i = 0; i < px.length; i += 4) for (let j = 0; j < 3; j++) avg[j] += px[i + j] / 288
    const { fade, air, tint } = backdropHaze(avg, hexRgb(tile))
    c.globalCompositeOperation = 'saturation'
    // renk gökte kalır, oynanan alt yarıda geri çekilir (24 Aralık 2026: bütün kare aynı ölçüde solunca gök griye kaçıyordu)
    const pale = c.createLinearGradient(0, 0, 0, height)
    pale.addColorStop(0, `rgba(128,128,128,${fade * 0.3})`)
    pale.addColorStop(0.62, `rgba(128,128,128,${fade})`)
    c.fillStyle = pale
    c.fillRect(0, 0, width, height)
    c.globalCompositeOperation = 'source-over'
    const [r, g, b] = tint
    const veil = c.createLinearGradient(0, 0, 0, height)
    veil.addColorStop(0, `rgba(${r},${g},${b},${air * 0.35})`)
    veil.addColorStop(0.62, `rgba(${r},${g},${b},${air})`)
    veil.addColorStop(1, `rgba(${r - 30},${g - 30},${b - 20},${air * 0.7})`)
    c.fillStyle = veil
    c.fillRect(0, 0, width, height)
    const haze = c.createLinearGradient(0, 0, 0, height)
    haze.addColorStop(0.27, '#28304100')
    haze.addColorStop(0.75, '#28233447')
    haze.addColorStop(1, '#15162b80')
    c.fillStyle = haze
    c.fillRect(0, 0, width, height)
  }
}
