'use client'

import { useEffect } from 'react'
import { WARM_EVENT } from '@/lib/warm'

/**
 * Çevrimdışı oynanış için service worker kaydı (public/sw.js). Yalnız üretimde: geliştirmede önbellek
 * sıcak yeniden yüklemeyi bozar. Kayıttan önce indirilmiş statik dosyaları da worker'a bildirir.
 */
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    const report = (reg: ServiceWorkerRegistration) => {
      const urls = performance
        .getEntriesByType('resource')
        .map((e) => e.name)
        .filter((u) => u.startsWith(location.origin))
      reg.active?.postMessage({ type: 'cache-urls', urls })
    }
    const register = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => {
          report(reg)
          // sonradan inen ekranlar ve öbür dil: ilk ziyarette worker sayfayı denetlemeye başlamadan inmiş olabilir
          window.addEventListener(WARM_EVENT, () => report(reg), { once: true })
        })
        .catch(() => {})
    }
    // tarayıcı en çok 250 kaynak kaydı tutar: menü görselleri parçaların kaydını düşürmesin
    performance.setResourceTimingBufferSize?.(1000)
    if (document.readyState === 'complete') register()
    else window.addEventListener('load', register, { once: true })
  }, [])
  return null
}
