import type { MetadataRoute } from 'next'
import { ALL_LEVELS } from '@/game/levels'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sek-sek.vercel.app'

/** derleme anında bir kez üretilir (iOS uygulamasının statik dışa aktarımı da bunu ister) */
export const dynamic = 'force-static'

/** Dizinlenen sayfalar: oyun, tanıtım, sıralama, haritalar, düzenleyici ve her şehrin (Türkiye ve yurt dışı defterleri) tanıtım sayfası. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE}/hakkinda`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE}/gizlilik`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE}/kosullar`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE}/destek`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE}/siralama`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${SITE}/haritalar`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${SITE}/duzenle`, changeFrequency: 'monthly', priority: 0.4 },
  ]
  return [...pages, ...ALL_LEVELS.map((l) => ({ url: `${SITE}/sehir/${l.id}`, changeFrequency: 'monthly' as const, priority: 0.7 }))]
}
