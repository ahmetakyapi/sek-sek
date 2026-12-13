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
export function paintBackdrop(canvas: HTMLCanvasElement, art: Painting) {
  const { image, name } = art
  const sky = name === 'gok'
  if (!sky) canvas.width += Math.round(canvas.width * 0.095)
  const { width, height } = canvas
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const w = image.naturalWidth * scale, h = image.naturalHeight * scale
  const [fx, fy] = focus[name as CityKey] ?? [0.5, 0.5]
  const x = Math.min(0, Math.max(width - w, width / 2 - fx * w))
  const y = Math.min(0, Math.max(height - h, (height - h) * fy))
  const c = canvas.getContext('2d')!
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
    const haze = c.createLinearGradient(0, 0, 0, height)
    haze.addColorStop(0.27, '#28304100')
    haze.addColorStop(0.75, '#28233447')
    haze.addColorStop(1, '#15162b80')
    c.fillStyle = haze
    c.fillRect(0, 0, width, height)
  }
}
