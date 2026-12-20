import { IS_APP } from '@/lib/site'

/**
 * Oyun kökünün yüksekliği: ekranın gerçek görünür yüksekliği.
 *
 * 20 Aralık 2026 (iPhone 16 Pro Max, ana ekran uygulaması, yatay): iOS 26 ana ekran uygulamasını bazen bir durum çubuğu boyu
 * (59-62 px) kısa başlatıyor; kısa kalan bant sayfanın boyayamadığı bir alan. 19 Aralık'taki düzeltme kökü ekranın kısa
 * kenarına (screen) uzatıyordu: kök görünür alandan uzun kalınca alt sıra (Şehir Seç, hesap satırı) bandın altında kesildi.
 * Artık kök yalnız ölçülen alanı (innerHeight, visualViewport) doldurur: içerik hiçbir kurulumda kesilmez. Bandı kapatmak için
 * ana ekran uygulamasında belge `100lvh` boyunda kurulur (globals.css `data-standalone`): iOS uygulamayı o zaman tam boya
 * büyütür, `resize` gelir, kök yeni boya uzar.
 */
export type ViewportSample = {
  innerHeight: number
  /** visualViewport.height × scale (yoksa undefined) */
  visual?: number
}

export function appHeight(s: ViewportSample): number {
  return Math.round(Math.max(s.innerHeight, s.visual ?? 0))
}

/** ana ekran uygulaması (display-mode standalone/fullscreen, navigator.standalone) ya da Capacitor kabuğu */
export function isStandalone(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean }
  return IS_APP || nav.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches
}

function sample(): ViewportSample {
  const vv = window.visualViewport
  return { innerHeight: window.innerHeight, visual: vv ? vv.height * (vv.scale || 1) : undefined }
}

/** Döndürmeden ve çubuk kaymasından sonra ölçüler birkaç kare geç oturur: hemen, üç kare boyunca ve kısa aralıklarla yeniden ölç */
const SETTLE_MS = [120, 350, 700]

/**
 * `--app-h` değişkenini `<html>` üzerinde tutar; temizleyici döner (oyun kökü kalkınca değişken de kalkar).
 */
export function watchAppHeight(): () => void {
  const root = document.documentElement
  if (isStandalone()) root.dataset.standalone = ''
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
    delete root.dataset.standalone
  }
}
