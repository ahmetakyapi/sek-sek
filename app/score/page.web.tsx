import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader, { SiteCover } from '@/components/SiteHeader'
import { ALL_LEVELS, LEVELS } from '@/game/levels'
import { parseShare, shareQuery } from '@/lib/share'
import { formatTime } from '@/lib/storage'
import BtnIcon from '@/components/BtnIcon'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const d = parseShare(await searchParams)
  if (!d) return { title: 'Skor Kartı · Sek-Sek', robots: { index: false } }
  const l = ALL_LEVELS.find((x) => x.id === d.level)!
  const title = `${d.name || 'Bir yolcu'} · ${l.name} · ${formatTime(d.timeMs)} · Sek-Sek`
  const description = `${d.deaths} düşüş, ${d.items}/3 hatıra. İstanbul’dan Pamukkale’ye ${LEVELS.length} şehirlik platform oyunu: sen de dene!`
  const image = `/score/card?${shareQuery(d)}`
  // kökten gelen asıl adres (`/`) kalırsa paylaşım botu onu izleyip ana sayfanın kartını gösterir
  const url = `/score?${shareQuery(d)}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [{ url: image, width: 1200, height: 630, alt: `${l.name} skor kartı` }], type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    robots: { index: false },
  }
}

export default async function ScorePage({ searchParams }: Props) {
  const d = parseShare(await searchParams)
  const l = d ? ALL_LEVELS.find((x) => x.id === d.level)! : null
  return (
    <div className="landing min-h-dvh bg-ink text-cream">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        {d && l ? (
          <>
            <p className="text-[14px] font-semibold text-accent-2">Skor Kartı</p>
            <h1 className="mt-2 font-display text-4xl text-cream">
              {d.name || 'Bir Yolcu'} {l.name} Şehrini Geçti
            </h1>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/score/card?${shareQuery(d)}`} alt={`${l.name}: ${formatTime(d.timeMs)}, ${d.deaths} düşüş, ${d.items}/3 hatıra`} width={1200} height={630} className="mt-6 h-auto w-full rounded-2xl border border-accent-2/30 shadow-xl" />
            <div className="mt-6 flex flex-wrap gap-3">
              {d.name ? (
                <Link href={`/?yaris=${l.id}~${encodeURIComponent(d.name)}`} className="pixel-btn primary px-6 py-3">
                  ◌ {d.name} Hayaletiyle Yarış
                </Link>
              ) : (
                <Link href={`/?sehir=${l.id}`} className="pixel-btn primary px-6 py-3">
                  ▶ {l.name} Rekorunu Kır
                </Link>
              )}
              <Link href="/about" className="pixel-btn px-6 py-3">
                <BtnIcon kind="book" />Oyunu Tanı
              </Link>
            </div>
          </>
        ) : (
          <SiteCover city="izmir">
            <h1 className="font-display text-4xl">Bu Skor Kartı Açılamadı</h1>
            <p className="mt-3 text-muted">Bağlantı eksik ya da bozuk olabilir. Oyuna buradan başlayabilirsin.</p>
            <Link href="/" className="pixel-btn primary mt-6 px-6 py-3">
              ▶ Hemen Oyna
            </Link>
          </SiteCover>
        )}
      </main>
    </div>
  )
}
