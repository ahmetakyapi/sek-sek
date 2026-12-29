import { AM_COMPASS, AM_COUNTRY, AM_EQUATOR, AM_INSETS, AM_LABELS, AM_LAKES, AM_LAND, AM_MAP_H, AM_MAP_W, AM_ORIGIN, AM_PEAKS, AM_PIN } from '@/components/amMap'
import { AS_COUNTRY, AS_INSETS, AS_LABELS, AS_LAKES, AS_LAND, AS_MAP_H, AS_MAP_W, AS_ORIGIN, AS_PEAKS, AS_PIN, AS_SILK } from '@/components/asMap'
import { EU_COUNTRY, EU_LAND, EU_MAP_H, EU_MAP_W, EU_PIN } from '@/components/euMap'
import type { BookId } from '@/game/types'

type Pt = [number, number]
/** şehir adının iğneye göre yeri */
type LabelAt = 'up' | 'down' | 'left' | 'right'

/**
 * Yurt dışı defterinin haritası (defter ekranı `BookMap.tsx` ve defter sonu `BookEnding.tsx` ortak kullanır). Kara ve
 * plandaki ülkeler (`country`, kısaltma → yol: ülkede biten/açık şehre göre boyanır), şehir iğneleri, yolculuğun
 * çıktığı yer (İstanbul: haritadaysa iğne, değilse kenarda ok) ve süsler. Avrupa Natural Earth'ten (`euMap.ts`),
 * Amerika ve Asya elle (`scripts/art/continent-maps.mjs` → `amMap.ts`, `asMap.ts`).
 */
export interface BookMap {
  w: number
  h: number
  land: string
  relief: string
  country: Record<string, string>
  lakes?: string
  pin: Record<string, [number, number, LabelAt?]>
  /** İstanbul: `edge` yoksa haritadaki iğne, varsa o kenarda ok */
  origin: { at: Pt; edge?: 'w' | 'e' }
  /** haritadaki evin ülkesi (Avrupa'da Türkiye): kendi renginde */
  home?: string
  /** rota bükümü: 0 düz çizgi (Avrupa), üstü yay (bacak boyunun oranı) */
  bend: number
  /** kutu haritadan genişse fazlalığın batıya düşen payı (açık deniz yanı): 1 batı, 0 doğu */
  slack: number
  /** yakınlaştırma düğmelerinin durduğu, şehirsiz köşe */
  corner: 'ne' | 'sw' | 'se'
  /** dağ sırtı tepecikleri */
  peaks?: Pt[]
  /** harita kutusunun dışındaki şehirlerin küçük ekleri (Hawai'i, Ürdün): çerçeve [x, y, genişlik, yükseklik] */
  insets?: [number, number, number, number][]
  /** deniz ve yol adları: [Türkçe metin (`t()` anahtarı), x, y, punto] */
  labels?: [string, number, number, number][]
  /** ekvator çizgisi (y) */
  equator?: number
  /** açık denizdeki yelkenliler (su çizgisi) */
  ships?: Pt[]
  /** pusula gülü süsü (merkez) */
  compass?: Pt
  /** İpek Yolu kervan çizgisi */
  silk?: Pt[]
}

/** defterin haritası; haritası olmayan defter (ileride yenisi) kart listesiyle açılır */
export const BOOK_MAPS: Partial<Record<BookId, BookMap>> = {
  avrupa: {
    relief: '/atlas/europe.webp',
    w: EU_MAP_W,
    h: EU_MAP_H,
    land: EU_LAND,
    country: EU_COUNTRY,
    pin: EU_PIN,
    origin: { at: EU_PIN.istanbul },
    home: 'TR',
    bend: 0,
    slack: 1,
    corner: 'ne',
    labels: [['Atlas Okyanusu', 140, 450, 24], ['Kuzey Denizi', 392, 168, 18], ['Akdeniz', 430, 668, 24], ['Karadeniz', 928, 540, 18]],
    compass: [66, 560],
    ships: [[62, 262]],
  },
  amerika: {
    relief: '/atlas/americas.webp',
    w: AM_MAP_W,
    h: AM_MAP_H,
    land: AM_LAND,
    country: AM_COUNTRY,
    lakes: AM_LAKES,
    pin: AM_PIN,
    origin: AM_ORIGIN,
    bend: 0.2,
    slack: 0.5,
    corner: 'sw',
    peaks: AM_PEAKS,
    labels: AM_LABELS,
    insets: AM_INSETS,
    equator: AM_EQUATOR,
    compass: AM_COMPASS,
    ships: [[600, 330], [235, 690]],
  },
  asya: {
    relief: '/atlas/asia.webp',
    w: AS_MAP_W,
    h: AS_MAP_H,
    land: AS_LAND,
    country: AS_COUNTRY,
    lakes: AS_LAKES,
    pin: AS_PIN,
    origin: AS_ORIGIN,
    bend: 0.18,
    slack: 0,
    corner: 'se',
    peaks: AS_PEAKS,
    labels: AS_LABELS,
    insets: AS_INSETS,
    silk: AS_SILK,
    ships: [[900, 420]],
  },
}

/** defterin kapak sınıfı (`globals.css`): Avrupa `.eu-book`un kendisi, öbürleri renk değişkenlerini değiştirir */
export const BOOK_CLASS: Record<BookId, string> = { avrupa: '', amerika: 'bk-amerika', asya: 'bk-asya' }

/** iki nokta arası bacak: düz (bend 0) ya da yukarı (kuzeye) bükülen yay; bütün yol `M`/`L`/`Q` */
function leg([x0, y0]: Pt, [x1, y1]: Pt, bend: number, first: boolean) {
  const head = first ? `M${x0} ${y0}` : ''
  if (!bend) return `${head}L${x1} ${y1}`
  const dx = x1 - x0
  const dy = y1 - y0
  const len = Math.hypot(dx, dy) || 1
  let px = dy / len
  let py = -dx / len
  if (py > 0 || (py === 0 && px < 0)) {
    px = -px
    py = -py
  }
  const k = bend * len
  const cx = Math.round((x0 + x1) / 2 + px * k)
  const cy = Math.round((y0 + y1) / 2 + py * k)
  return `${head}Q${cx} ${cy} ${x1} ${y1}`
}

/** rota yolu (noktalar sırasıyla); Avrupa'da eskisi gibi düz çizgiler */
export function routeD(pts: Pt[], bend: number) {
  if (!bend) return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')
  return pts.slice(1).map((p, i) => leg(pts[i], p, bend, i === 0)).join('')
}

/** tek bacak (kağıt uçağın süzüldüğü, defter sonunda parça parça çizilen) */
export const legD = (a: Pt, b: Pt, bend: number) => leg(a, b, bend, true)
