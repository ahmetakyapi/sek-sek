import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import ProfileActions from '@/components/ProfileActions'
import ProfileView from '@/components/ProfileView'
import SiteHeader, { SiteCover } from '@/components/SiteHeader'
import { LEVELS } from '@/game/levels'
import { bestCity } from '@/lib/profile'
import { adOf, loadProfile } from '@/lib/profileServer'
import { LIMITS, hit, ipKey } from '@/lib/rateLimit'
import { shareQuery } from '@/lib/share'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ name: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = adOf((await params).name)
  return { title: `${name} · Sek-Sek Yolcusu`, description: `${name} adlı yolcunun Sek-Sek’te geçtiği şehirler, süreleri ve hatıraları.`, robots: { index: false } }
}

export default async function PlayerPage({ params }: Props) {
  // IP başına saatte 600 (oyun içi yolcu ayrıntısıyla ortak sayaç): adları toplu taramayı keser
  if (await hit(LIMITS.profile, ipKey({ headers: await headers() }))) {
    return (
      <div className="landing min-h-dvh bg-ink text-cream">
        <SiteHeader />
        <main className="mx-auto max-w-4xl px-4 py-10">
          <SiteCover city="izmir">
            <h1 className="font-display text-4xl">Çok Fazla Profil Açıldı</h1>
            <p className="mt-3 text-muted">Biraz sonra yeniden dene.</p>
          </SiteCover>
        </main>
      </div>
    )
  }
  const data = await loadProfile(adOf((await params).name))
  if (!data) notFound()
  const best = bestCity(data)
  const level = best && LEVELS.find((l) => l.id === best.id)
  // skor kartı: en iyi sıradaki şehrin koşusu (kart bağlantısı adı ve atkıyı taşır)
  const cardQuery = best ? shareQuery({ level: best.id, timeMs: best.timeMs, deaths: best.deaths, items: best.items, character: data.hero, name: data.name, scarf: data.scarf }) : null
  return (
    <div className="landing min-h-dvh bg-ink text-cream">
      <SiteHeader>
        <Link href="/leaderboard" className="hidden hover:text-cream sm:block">
          Sıralama
        </Link>
      </SiteHeader>
      <main className="mx-auto max-w-5xl px-4 pb-10 pt-5 sm:pt-8" style={{ paddingBottom: 'max(40px, env(safe-area-inset-bottom))' }}>
        <nav className="mb-3 text-[14px]">
          <Link href="/leaderboard" className="inline-flex min-h-11 items-center rounded-xl border border-teal/30 bg-teal/10 px-4 font-semibold text-teal hover:bg-teal/20">
            ← Sıralamaya Dön
          </Link>
        </nav>
        <ProfileView data={data} headingLevel={1} actions={<ProfileActions name={data.name} raceCity={level ? level.id : null} cardQuery={cardQuery} />} />
      </main>
    </div>
  )
}
