/** Cihaz tercihi. Kayda girer, başka bir cihaza taşınmaz. */
export type Graphics = 'auto' | 'smooth' | 'rich'

export const PIXEL_BUDGET = 2_600_000
const LIGHT_BUDGET = 1_250_000

/** Bütçeyi uygularken tam sayı ölçeğini ve görünen dünya genişliğini birlikte koru.
 * DPR 1 bile 4K'da sekiz milyon piksel eder. Ekranı bölüşen iki tuval bütçeyi de paylaşır. */
export function fitSurface(width: number, height: number, scale: number, light: boolean, split: boolean) {
  const budget = (light ? LIGHT_BUDGET : PIXEL_BUDGET) / (split ? 2 : 1)
  // DPR hesabı genişlik ve yüksekliği en yakın piksele yuvarlar. Yarım piksellik taşma
  // yüzünden 1440×900 ekranda bir ölçek basamağını kaybetmeyelim.
  if ((width - 0.5) * (height - 0.5) <= budget) return { width, height, scale }
  const allowed = Math.sqrt(budget / Math.max(1, width * height))
  const pixels = Math.max(1, Math.floor(scale * Math.min(1, allowed)))
  const ratio = pixels / scale
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)), scale: pixels }
}

/** Otomatik ayarda çok zayıf cihazın önce birkaç saniye takılmasını bekleme.
 * Donanım bilgisi bulunmayan cihazlar olağan bütçeyle başlar. */
export function limitedDevice() {
  if (typeof navigator === 'undefined') return false
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return (memory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2
}

/** Tekil takılmalar yerine iki saniye boyunca yinelenen gecikmeyi ölçer.
 * Yüksek Hz ekranlarda kısa karelerin ortalaması, araya giren uzun kareleri gizleyebilir. */
export class FramePressure {
  private seconds = 0
  private late = 0
  private frames = 0

  reset() {
    this.seconds = this.late = this.frames = 0
  }

  /** `beat`: ekranın kendi temposu. Düşük Güç Modu kareyi 30'a sabitler; o tempoya uyan cihaz yavaş sayılmaz. */
  add(dt: number, beat = 1 / 60) {
    if (!(dt > 0) || dt > 0.1) return false
    this.seconds += dt
    this.frames++
    if (dt > Math.max(0.025, beat * 1.4)) this.late++
    if (this.seconds < 2) return false
    const slow = this.seconds / this.frames > Math.max(0.021, beat * 1.26) || this.late / this.frames > 0.08
    this.reset()
    return slow
  }
}

/** Boşta (menüde) gelen kare aralıklarından ekranın temposu (sn): çeyreklik, araya giren uzun karelerden etkilenmez. */
export class ScreenBeat {
  private gaps: number[] = []
  beat = 1 / 60

  add(ms: number) {
    if (!(ms > 0) || ms > 100) return
    this.gaps.push(ms)
    if (this.gaps.length < 40) return
    this.beat = Math.max(1 / 60, Math.min(1 / 30, [...this.gaps].sort((a, b) => a - b)[10] / 1000))
    this.gaps.length = 0
  }
}

/** Arka tamponun dolu yeri: ana tuvale yalnız burası büyütülür. Resimli şehirde tamponda birkaç sokak süsü vardır; bütün
 * tamponu yumuşak büyütmek saydam pikseller için tam ekran doldurma demekti. Kayıt dünya pikselinde, `CELL` genişlikte
 * sütunlarla tutulur; komşu dolu sütunlar tek dikdörtgen verir (dikdörtgenler hiç örtüşmez, saydam çizim iki kez binmez). */
const CELL = 16
export class Coverage {
  private lo: number[] = []
  private hi: number[] = []
  private w = 0
  private h = 0

  reset(w: number, h: number) {
    this.w = w
    this.h = h
    const n = Math.ceil(w / CELL)
    this.lo.length = this.hi.length = n
    this.lo.fill(h)
    this.hi.fill(0)
  }

  /** Kenarda bir piksel saydam pay kalır: yumuşak örnekleme dolu alanın kenarını kesmez. */
  add(x: number, y: number, w: number, h: number) {
    const y0 = Math.max(0, Math.floor(y) - 1)
    const y1 = Math.min(this.h, Math.ceil(y + h) + 1)
    if (y1 <= y0) return
    const last = Math.min(this.lo.length - 1, Math.floor((x + w + 1) / CELL))
    for (let i = Math.max(0, Math.floor((x - 1) / CELL)); i <= last; i++) {
      if (y0 < this.lo[i]) this.lo[i] = y0
      if (y1 > this.hi[i]) this.hi[i] = y1
    }
  }

  all() {
    this.lo.fill(0)
    this.hi.fill(this.h)
  }

  each(paint: (x: number, y: number, w: number, h: number) => void) {
    for (let i = 0; i < this.lo.length; i++) {
      if (this.hi[i] <= this.lo[i]) continue
      const from = i
      let y0 = this.lo[i]
      let y1 = this.hi[i]
      while (i + 1 < this.lo.length && this.hi[i + 1] > this.lo[i + 1]) {
        i++
        y0 = Math.min(y0, this.lo[i])
        y1 = Math.max(y1, this.hi[i])
      }
      const x = from * CELL
      paint(x, y0, Math.min(this.w, (i + 1) * CELL) - x, y1 - y0)
    }
  }
}
