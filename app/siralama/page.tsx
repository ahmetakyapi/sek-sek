import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader, { SiteCover } from '@/components/SiteHeader'
import { LEVELS } from '@/game/levels'
import PublicBoard from './PublicBoard'

export const metadata: Metadata = {
  title: 'Sıralama · Sek-Sek',
  description: 'Sek-Sek’te şehir rekorlarına, en çok hatıra toplayan yolculara ve Günlük Meydan Okuma sonuçlarına göz at.',
  alternates: { canonical: '/siralama' },
}

/** Herkese açık skor tablosu: oyuna girmeden bakılır, paylaşılır. Oyundaki tabloyla aynı bileşen. */
export default function Siralama() {
  return (
    <div className="landing min-h-dvh bg-ink text-cream">
      <SiteHeader>
        <Link href="/hakkinda" className="hidden hover:text-cream sm:block">
          Oyun Hakkında
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-4xl px-4 py-6">
        <SiteCover city="istanbul">
          <p className="text-[14px] font-semibold text-accent-2">Yolcular Arasında</p>
          <h1 className="mt-2 font-display text-5xl text-cream">Sıralama</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            {LEVELS.length} şehirde en hızlılar, en az düşenler, en çok hatıra toplayanlar ve bugünün meydan okuması. Bir ada dokun, yolcunun defterini aç.
          </p>
        </SiteCover>
        <div className="pixel-panel mt-6 flex h-[min(720px,calc(100dvh-140px))] min-h-[420px] flex-col p-4 sm:p-5">
          <PublicBoard />
        </div>
      </main>
    </div>
  )
}
