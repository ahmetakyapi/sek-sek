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

  add(dt: number) {
    if (!(dt > 0) || dt > 0.1) return false
    this.seconds += dt
    this.frames++
    if (dt > 0.025) this.late++
    if (this.seconds < 2) return false
    const slow = this.seconds / this.frames > 0.021 || this.late / this.frames > 0.08
    this.reset()
    return slow
  }
}
