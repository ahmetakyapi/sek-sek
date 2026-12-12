import type { MetadataRoute } from 'next'
import { gameDescription } from '@/lib/game-description'

/** derleme anında bir kez üretilir (iOS uygulamasının statik dışa aktarımı da bunu ister) */
export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Sek-Sek · Şehir Şehir Anadolu',
    short_name: 'Sek-Sek',
    description: gameDescription,
    start_url: '/',
    display: 'fullscreen',
    orientation: 'any',
    background_color: '#0c142b',
    theme_color: '#0c142b',
    lang: 'tr',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
