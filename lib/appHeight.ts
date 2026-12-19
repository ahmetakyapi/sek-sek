import { IS_APP } from '@/lib/site'

/**
 * Oyun kökünün yüksekliği: ekranın gerçek görünür yüksekliği (19 Aralık 2026, yatay iPhone'da alttaki boş bant).
 *
 * iOS ana ekran uygulamasında ve Capacitor WKWebView'da döndürmeden sonra sabit konumlu katmanların kutusu (`inset: 0`,
 * `100%`, `100dvh`) görünür alandan kısa kalabiliyor (2000×921 ekran görüntüsünde 393 yerine ~337 CSS px); `innerHeight`
 * de geç güncelleniyor. Bu yüzden yükseklik birkaç kaynaktan ölçülür, en büyüğü alınır, CSS `max(100%, var(--app-h))`
 * ile kökü hiç kısaltmaz:
 * - `innerHeight` ve `visualViewport` (tarayıcıda araç çubuğu açıkken görünür alan; Safari'de kontroller çubuğun altına inmez)
 * - yalnız iOS'ta ve tam ekran kipinde (ana ekran uygulaması, Capacitor): pencere ekranın tamamını kaplıyorsa ekranın o
 *   yöndeki kısa ya da uzun kenarı. iOS `screen.width/height`ı yönden bağımsız dikey verir; Android'de ekran ölçüsü sistem
 *   çubuklarını da sayar, orada kullanılmaz. iPad Bölünmüş Görünüm'de pencere ekrandan dardır, yine kullanılmaz.
 */
export type ViewportSample = {
  innerWidth: number
  innerHeight: number
  /** visualViewport.height × scale (yoksa undefined) */
  visual?: number
  screenWidth: number
  screenHeight: number
  ios: boolean
  /** ana ekran uygulaması (display-mode standalone/fullscreen, navigator.standalone) ya da Capacitor kabuğu */
  standalone: boolean
}

/** Pencere genişliği ekran kenarına bu kadar yakınsa pencere tam ekrandır (yuvarlama payı) */
const EDGE_SLACK = 2

export function appHeight(s: ViewportSample): number {
  const measured = Math.max(s.innerHeight, s.visual ?? 0)
  if (!s.ios || !s.standalone || !s.screenWidth || !s.screenHeight) return Math.round(measured)
  const short = Math.min(s.screenWidth, s.screenHeight)
  const long = Math.max(s.screenWidth, s.screenHeight)
  const landscape = s.innerWidth > s.innerHeight
  // yalnız yatay: bant yalnız döndürmeden sonra görüldü; dikeyde WebView gerçekten kısalırsa (klavye, inset) alt kontroller ekran dışına itilmez
  if (!landscape) return Math.round(measured)
  const fullWidth = Math.abs(s.innerWidth - long) <= EDGE_SLACK
  return Math.round(fullWidth ? Math.max(measured, short) : measured)
}

function sample(): ViewportSample {
  const vv = window.visualViewport
  const nav = navigator as Navigator & { standalone?: boolean }
  const ios = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.userAgent.includes('Macintosh') && nav.maxTouchPoints > 1)
  const standalone =
    IS_APP || nav.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches
  return {
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    visual: vv ? vv.height * (vv.scale || 1) : undefined,
    screenWidth: screen.width,
    screenHeight: screen.height,
    ios,
    standalone,
  }
}

/** Döndürmeden ve çubuk kaymasından sonra ölçüler birkaç kare geç oturur: hemen, üç kare boyunca ve kısa aralıklarla yeniden ölç */
const SETTLE_MS = [120, 350, 700]

/**
 * `--app-h` değişkenini `<html>` üzerinde tutar; temizleyici döner (oyun kökü kalkınca değişken de kalkar).
 */
export function watchAppHeight(): () => void {
  const root = document.documentElement
  let last = ''
  const apply = () => {
    const h = `${appHeight(sample())}px`
    if (h !== last) {
      last = h
      root.style.setProperty('--app-h', h)
    }
  }
  const timers: number[] = []
  let raf = 0
  const settle = () => {
    apply()
    cancelAnimationFrame(raf)
    let frames = 3
    const step = () => {
      apply()
      if (--frames > 0) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    timers.splice(0).forEach(clearTimeout)
    for (const ms of SETTLE_MS) timers.push(window.setTimeout(apply, ms))
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') settle()
  }
  settle()
  window.addEventListener('resize', settle)
  window.addEventListener('orientationchange', settle)
  window.addEventListener('pageshow', settle)
  window.visualViewport?.addEventListener('resize', settle)
  screen.orientation?.addEventListener('change', settle)
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    cancelAnimationFrame(raf)
    timers.forEach(clearTimeout)
    window.removeEventListener('resize', settle)
    window.removeEventListener('orientationchange', settle)
    window.removeEventListener('pageshow', settle)
    window.visualViewport?.removeEventListener('resize', settle)
    screen.orientation?.removeEventListener('change', settle)
    document.removeEventListener('visibilitychange', onVisible)
    root.style.removeProperty('--app-h')
  }
}
