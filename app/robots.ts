import type { MetadataRoute } from 'next'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sek-sek.vercel.app'

/** derleme anında bir kez üretilir (iOS uygulamasının statik dışa aktarımı da bunu ister) */
export const dynamic = 'force-static'

/**
 * API ve oyuncu sayfaları taranmaz. Skor kartı sayfası (/score) burada yasaklanmaz: paylaşım botları robots.txt'ye uyar, yasaklanınca
 * bağlantının kartı boş çıkıyordu. Dizine girmemesini sayfadaki noindex sağlar (bot onu ancak sayfayı okuyabilirse görür).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/player/'] },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  }
}
