import { cityImage, cityThumb } from '@/game/paintings'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import Logo from '@/components/Logo'
import SiteHeader from '@/components/SiteHeader'
import { BOSSES } from '@/game/boss'
import { FEATURES } from '@/game/features'
import { ALL_LEVELS, LEVELS, bookPlace, plateOf } from '@/game/levels'
import { SITE } from '@/lib/site'

/** Şehir başına tanıtım sayfası: arama motoru ve paylaşım için; oyuna `?sehir=` ile girer (kilit kuralı oyunda kalır).
 * Türkiye'nin 81 ili ve yurt dışı defterlerinin şehirleri (13 Aralık 2026'ya dek yalnız Türkiye vardı, Paris ve New York 404 veriyordu).
 * Önceki / sonraki şehir aynı defterden: Türkiye rotası `LEVELS`, yurt dışı şehri kendi defterinin sırası. */

const DIFF_COLOR: Record<string, string> = { Kolay: '#7fc97a', Orta: '#ffcc66', Zor: '#f08a4a', 'Çok Zor': '#e5484d' }

const plate = (n: number) => String(n).padStart(2, '0')

/** şehrin ait olduğu sıra (Türkiye rotası ya da defter), sıradaki yeri ve defterin adı */
function placeOf(id: string) {
  const at = bookPlace(id)
  if (at) return { list: at.book.levels, i: at.index, book: at.book.name }
  return { list: LEVELS, i: LEVELS.findIndex((x) => x.id === id), book: undefined }
}

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return ALL_LEVELS.map((l) => ({ id: l.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const l = ALL_LEVELS.find((x) => x.id === id)
  if (!l) return {}
  const title = `${l.name} · ${l.subtitle} · Sek-Sek`
  const image = { url: cityImage(l.id), alt: `${l.name} manzarası` }
  return {
    title,
    description: l.intro,
    alternates: { canonical: `/sehir/${l.id}` },
    openGraph: { title, description: l.intro, type: 'website', locale: 'tr_TR', siteName: 'Sek-Sek', url: `/sehir/${l.id}`, images: [image] },
    twitter: { card: 'summary_large_image', title, description: l.intro, images: [image.url] },
  }
}

export default async function Sehir({ params }: Props) {
  const { id } = await params
  const { list, i, book } = placeOf(id)
  if (i < 0) notFound()
  const l = list[i]
  const prev = list[i - 1]
  const next = list[i + 1]
  const boss = BOSSES[l.city]
  const trail = [['Sek-Sek', '/'], ['Bütün Şehirler', '/hakkinda'], [l.name, `/sehir/${l.id}`]]

  return (
    <div className="landing min-h-dvh bg-ink text-cream">
      <JsonLd data={{ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, path], k) => ({ '@type': 'ListItem', position: k + 1, name, item: SITE + path })) }} />
      <SiteHeader>
        <Link href="/hakkinda#sehirler" className="hidden hover:text-cream sm:block">
          Bütün Şehirler
        </Link>
        <Link href="/siralama" className="hidden hover:text-cream sm:block">
          Sıralama
        </Link>
      </SiteHeader>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-center">
          <figure className="relative overflow-hidden rounded-3xl border border-accent-2/30 bg-panel shadow-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cityImage(l.id)} alt={`${l.name} manzarası`} width={800} height={420} className="block aspect-[40/21] h-auto w-full object-cover" />
            <span className="plate absolute left-3 top-3 text-2xl" data-code={plateOf(l).strip} data-book={plateOf(l).book}>
              <span>{plateOf(l).text}</span>
            </span>
            <span className="absolute right-3 top-3 rounded-lg bg-ink/85 px-2 py-1 text-[12px] font-bold" style={{ color: DIFF_COLOR[l.difficulty] }}>
              {book ? `${book} · ` : ''}
              {plate(i + 1)}. Şehir · {l.difficulty}
            </span>
            <div className="kilim absolute inset-x-0 bottom-0" />
          </figure>

          <div>
            <p className="text-[14px] font-semibold text-accent-2">{l.subtitle}</p>
            <h1 className="mt-2 font-display text-[clamp(32px,9vw,48px)] leading-[1.08] text-cream md:text-[clamp(32px,4.1vw,48px)]">
              {l.name}
              {l.nickname && <span className="block text-2xl text-accent-2 sm:text-3xl">({l.nickname})</span>}
            </h1>
            <p className="mt-4 text-[16px] leading-relaxed text-cream/85">{l.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/?sehir=${l.id}`} className="pixel-btn primary justify-center px-6 py-3 text-lg max-sm:w-full">
                ▶ Bu Şehirde Oyna
              </Link>
            </div>
            <p className="mt-2 text-[12px] text-muted">
              {book
                ? `Şehir ${book}’nde açıldıysa doğrudan oradan başlarsın; defterin şehirleri sırayla açılır.`
                : 'Şehir yolculukta açıldıysa doğrudan oradan başlarsın; açılmadıysa kaldığın yerden.'}
            </p>
          </div>
        </div>

        <section className="mt-10 grid gap-5 md:grid-cols-3" aria-label="Şehirde Neler Var">
          <div className="pixel-panel p-5">
            <h2 className="font-display text-2xl text-cream">Yol Boyunca</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{FEATURES[l.id]?.tr}</p>
            <p className="mt-3 text-[14px] text-gold">◆ Hatıra: {l.item}</p>
          </div>
          <div className="pixel-panel p-5">
            <h2 className="font-display text-2xl text-cream">Meydanın Boss’u</h2>
            <p className="mt-2 font-display text-xl text-accent-2">{boss.name}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{boss.taunt}</p>
          </div>
          <div className="pixel-panel p-5">
            <h2 className="font-display text-2xl text-cream">Gezgin’in Notu</h2>
            <p className="mt-2 text-[14px] italic leading-relaxed text-muted">“{l.note}”</p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-gold/25 bg-gold/5 p-5" aria-label="Defterden Bir Sayfa">
          <p className="text-[14px] font-semibold text-accent-2">Defterden Bir Sayfa</p>
          <h2 className="mt-1 font-display text-2xl text-gold">{l.facts[0].title}</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">{l.facts[0].text}</p>
          <p className="mt-2 text-[12px] text-muted">Diğer iki sayfa ve gizli pulun sayfası oyunda, hatıraları toplayınca açılır.</p>
        </section>

        <nav className="mt-8 grid grid-cols-2 gap-3 max-sm:grid-cols-1" aria-label="Önceki ve Sonraki Şehir">
          {prev ? (
            <Link href={`/sehir/${prev.id}`} className="pixel-btn min-w-0 justify-start py-3 text-sm sm:text-base">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" src={cityThumb(prev.id)} width={76} height={40} loading="lazy" className="shrink-0 rounded-lg" />
              ← {plateOf(prev).text} {prev.name}
            </Link>
          ) : (
            <span className="max-sm:hidden" />
          )}
          {next ? (
            <Link href={`/sehir/${next.id}`} className="pixel-btn min-w-0 justify-end py-3 text-right text-sm sm:text-base">
              {plateOf(next).text} {next.name} →
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" src={cityThumb(next.id)} width={76} height={40} loading="lazy" className="shrink-0 rounded-lg" />
            </Link>
          ) : (
            <span className="max-sm:hidden" />
          )}
        </nav>
      </main>

      <footer className="border-t-2 border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-[12px] text-muted">
          <Logo size={24} />
          <Link href="/hakkinda" className="hover:text-cream">
            Oyun Hakkında
          </Link>
        </div>
      </footer>
    </div>
  )
}
