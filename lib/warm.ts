/** Sonradan yüklenen bütün parçalar indiğinde pencereye gönderilir: `PwaRegister` onları service worker'a bildirir */
export const WARM_EVENT = 'seksek:parcalar-indi'

const idle = (fn: () => void) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 4000 }) : window.setTimeout(fn, 300))

/**
 * Parçaları sayfa açıldıktan sonra boşta tek tek indirir (`busy`: koşu sürüyor, bekle). İki işe yarar: ekranlar beklemeden
 * açılır ve bir kez açılan oyun ağsız da her ekranıyla, iki dilde oynanır. İnemeyen parça bağlantı gelince yeniden denenir.
 */
export function warmParts(parts: readonly (() => Promise<unknown>)[], busy: () => boolean): () => void {
  let timer = 0
  let stopped = false
  const left = [...parts]
  const next = (ms: number) => {
    if (!stopped) timer = window.setTimeout(() => idle(step), ms)
  }
  const step = () => {
    if (stopped) return
    if (busy() || !navigator.onLine) return next(3000)
    const part = left.shift()
    if (!part) return void window.dispatchEvent(new Event(WARM_EVENT))
    part().then(
      () => next(60),
      () => {
        left.push(part)
        next(10_000)
      },
    )
  }
  next(1500)
  return () => {
    stopped = true
    window.clearTimeout(timer)
  }
}
