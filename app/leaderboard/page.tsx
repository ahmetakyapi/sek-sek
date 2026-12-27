import Link from 'next/link'
import SiteHeader, { SiteCover } from '@/components/SiteHeader'
import { pageMeta } from '@/lib/pageMeta'
import PublicBoard from './PublicBoard'

export const metadata = pageMeta({
  title: 'Sıralama · Sek-Sek',
  description: 'Sek-Sek’te şehir rekorlarına, en çok hatıra toplayan yolculara ve Günlük Meydan Okuma sonuçlarına göz at.',
  path: '/leaderboard',
})

/** Herkese açık skor tablosu: oyuna girmeden bakılır, paylaşılır. Oyundaki tabloyla aynı bileşen. */
export default function LeaderboardPage() {
  return (
    <div className="landing min-h-dvh bg-ink text-cream">
      <SiteHeader>
        <Link href="/about" className="hidden hover:text-cream sm:block">
          Oyun Hakkında
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-4xl px-4 py-6">
        <SiteCover city="istanbul">
          <p className="text-[14px] font-semibold text-accent-2">Yolcular Arasında</p>
          <h1 className="mt-2 font-display text-5xl text-cream">Sıralama</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Şehir rekorlarını ve günlük sonuçları karşılaştır. Ayrıntılar için bir yolcu seç.
          </p>
        </SiteCover>
        <div className="pixel-panel mt-6 flex h-[min(720px,calc(100dvh-140px))] min-h-[580px] flex-col p-4 sm:min-h-[420px] sm:p-5">
          <PublicBoard />
        </div>
      </main>
    </div>
  )
}
