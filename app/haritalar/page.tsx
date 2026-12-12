import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader, { SiteCover } from '@/components/SiteHeader'
import MapGallery from '@/components/MapGallery'

export const metadata: Metadata = {
  title: 'Topluluk Haritaları · Sek-Sek',
  description: 'Sek-Sek yolcularının Bölüm Düzenleyici’de çizip yayınladığı haritalar: en yeniler, en beğenilenler, en çok oynananlar.',
  alternates: { canonical: '/haritalar' },
}

/** Topluluk Haritaları: düzenleyicide çözücüyle sınanıp yayınlanan haritaların galerisi */
export default function Haritalar() {
  return (
    <div className="landing min-h-dvh bg-ink text-cream">
      <SiteHeader>
        <Link href="/duzenle" className="whitespace-nowrap hover:text-cream">
          Harita Çiz
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <SiteCover city="artvin">
          <p className="text-[14px] font-semibold text-accent-2">Yolcuların Çizdiği</p>
          <h1 className="mt-2 font-display text-4xl text-cream sm:text-5xl">Topluluk Haritaları</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
            Her biri Bölüm Düzenleyici’de çizildi ve çözücüyle bitirilebilir olduğu kanıtlandı. Birini seç, oyna, beğendiysen kalbini bırak.
          </p>
        </SiteCover>
        <div className="mt-6">
          <MapGallery />
        </div>
      </main>
    </div>
  )
}
