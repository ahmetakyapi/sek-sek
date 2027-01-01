import coordinates from './sceneFocus.json'
import type { CityKey } from './types'

/** Sahnenin odak noktası, kırpılmadan önceki resmin genişlik ve yüksekliğine göre. Resmi henüz gelmeyen şehir burada yoktur
 *  (yerel katmanlarla çizilir); resim gelince `public/images/<şehir>.webp` + buraya odak. */
const focus: Partial<Record<CityKey, number[]>> = coordinates

export const hasPainting = (city: string): city is CityKey => Object.hasOwn(focus, city)
// Dar kapakta sabit bir merkez, soldaki minare ya da kuleyi kırpar.
export function scenePosition(name: string) {
  if (!hasPainting(name)) return undefined
  const [x, y] = focus[name]!
  return `${x * 100}% ${y * 100}%`
}

export const keepsakeArt = (city: CityKey) => `keepsakes/${city}`
export const bossArt = (city: CityKey) => `boss/${city}`
export const cityThumb = (city: string) => hasPainting(city) ? `/images/cards/${city}.webp` : cityImage(city)
export const cityImage = (city: string) => `/${hasPainting(city) ? 'images' : 'cities'}/${city}.webp`

/** Ayrı bir yükleme ekranı yok. Görsel çözülene kadar ve çevrimdışıysa yerel katmanlar çalışır. */
type Painting = { image: HTMLImageElement; ready: boolean; name: string }
const cache = new Map<string, Painting>()
export function painting(city: string): Painting | null {
  return loadArt(hasPainting(city) ? city : 'sky')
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
      entry.name = 'sky'
      image.src = '/images/sky.webp'
    }
  }
  image.onload = () => {
    if (image.decode) void image.decode().then(ready, ready)
    else ready()
  }
  image.src = `/images/${name}.webp`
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

/** Manzara tuvalinin ekrana oranı (en, boy); kadraj (`backdropShot`) bunun içinden kesilir. Dikey ekranda resmin bütün eni alınır. */
const SPAN = [1.36, 1.08] as const
const spanOf = (aspect: number, w: number, h: number) => Math.max(SPAN[0], Math.min(3.2, (aspect * h * SPAN[1]) / w))
/** kadrajın ekrandan taşan payı (en, boy): yolcu yürüdükçe ve tırmandıkça bu kadar kayar */
const ROOM = [1.1, 1.08] as const
/** manzaranın kameraya göre en yüksek hızı (kısa parçada da sakin kalır) */
const DRIFT = 0.1
/** parçaların yakınlığı: ilk parça geniş açı, ara parçalar bir yakın bir geniş, son parça resmin öbür ucunda */
const CLOSE = [1.58, 1.15] as const
const LAST = 1.35

/** Manzara sahnelerinin başladığı sütunlar: yol parçaları ve meydan yolu; parça kaydı olmayan haritada ~72 sütunda bir. */
export function backdropStarts(cols: number, parts: readonly number[] | undefined, square: number | null): number[] {
  const end = square ?? cols
  const road = parts ?? Array.from({ length: Math.max(0, Math.round(end / 72) - 1) }, (_, i) => (i + 1) * 72)
  return [...road.filter((x) => x > 0 && x < end - 24), ...(square === null ? [] : [square])]
}

/**
 * Sahnenin kadrajı, manzara tuvalinin oranı olarak [x, y, en, boy]. Aynı resim parçadan parçaya geniş ve yakın, soldan sağa
 * gezilir: eskiden bir anıt baştan sona ekranın aynı yerinde duruyordu (elle oynanan her şehirde yazıldı, 1 Ocak 2027).
 */
export function backdropShot(i: number, n: number, natural = 1600, span: number = SPAN[0]): [number, number, number, number] {
  const near = i === 0 ? 1 : i === n - 1 ? LAST : CLOSE[(i - 1) % CLOSE.length]
  // küçük çözünürlüklü resim o kadar yaklaştırılmaz (bulanır); dikey ekranda sahneyi yakınlık değil yer ayırır
  const zoom = 1 + (near - 1) * (span > 1.8 ? 0.1 : natural < 1200 ? 0.4 : 1)
  const w = ROOM[0] / span / zoom, h = 1 / zoom
  return [(1 - w) * (n > 1 ? i / (n - 1) : 0.5), (1 - h) * 0.55, w, h]
}

/**
 * Kadrajın içinde kayma (cihaz pikseli). `x`: parçanın başından, `y`: en alçak kadrajdan uzaklık; `range`: parçanın boyu (dünya
 * pikseli); `slack`: kadrajın ekrandan taşan eni ve boyu. Yerde resmin altı, tırmanınca üstü görünür.
 */
export function backdropPan(x: number, y: number, range: number, slack: readonly [number, number], scale: number): [number, number] {
  const way = Math.max(0, Math.min(1, x / Math.max(1, range)))
  return [way * Math.min(slack[0], range * DRIFT * scale), slack[1] - Math.max(0, Math.min(slack[1], y * DRIFT * scale))]
}

/** ekranda görünen kadraj, manzara tuvalinin oranı: [x, y, en, boy] */
export type Frame = [number, number, number, number]

/** Parça değişirken kadrajın yolu (`k` 0..1): yumuşak kalkar, yumuşak durur; iki ucu da resmin içinde olduğundan yol da içindedir. */
export function backdropGlide(from: Frame, to: Frame, k: number): Frame {
  const e = k * k * k * (k * (6 * k - 15) + 10)
  return from.map((v, i) => v + (to[i] - v) * e) as Frame
}

/** Kadraj tuvalinin boyu (cihaz pikseli) */
export const backdropRoom = (w: number, h: number): [number, number] => [Math.round(w * ROOM[0]), Math.round(h * ROOM[1])]

export function paintBackdrop(canvas: HTMLCanvasElement, art: Painting, tile = '#9a7a5a') {
  const { image, name } = art
  const sky = name === 'sky'
  if (!sky) {
    // resmin kendi çözünürlüğünden büyük tuval netlik katmaz, yalnız bellek yer
    const span = spanOf(image.naturalWidth / image.naturalHeight, canvas.width, canvas.height)
    const k = Math.min(1, Math.max(image.naturalWidth / (canvas.width * span), image.naturalHeight / (canvas.height * SPAN[1])))
    Object.assign(canvas, { width: Math.round(canvas.width * span * k), height: Math.round(canvas.height * SPAN[1] * k) })
  }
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
