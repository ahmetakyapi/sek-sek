import SiteHeader, { SiteCover } from '@/components/SiteHeader'
import { CONTACT_EMAIL, CONTACT_URL, IS_APP } from '@/lib/site'

export type DocSection = [title: string, lines: string[]]
export interface Doc {
  title: string
  updated: string
  sections: DocSection[]
}

function Part({ lang, city, title, updated, sections }: { lang: 'tr' | 'en'; city: string; title: string; updated: string; sections: DocSection[] }) {
  return (
    <section lang={lang} className="grid gap-6">
      <SiteCover city={city}>
        <h1 className="font-display text-4xl text-cream sm:text-5xl">{title}</h1>
        <p className="mt-2 text-[13px] text-muted">{lang === 'tr' ? `Son güncelleme: ${updated}` : `Last updated: ${updated}`}</p>
      </SiteCover>
      {sections.map(([h, ps]) => (
        <div key={h} className="grid gap-2">
          <h2 className="font-display text-2xl text-gold">{h}</h2>
          {ps.length > 1 ? (
            <ul className="grid list-disc gap-1.5 pl-5 text-[15px] leading-relaxed text-cream/90">
              {ps.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] leading-relaxed text-cream/90">{ps[0]}</p>
          )}
        </div>
      ))}
      <div className="grid gap-2">
        <h2 className="font-display text-2xl text-gold">{lang === 'tr' ? 'İletişim' : 'Contact'}</h2>
        <p className="text-[15px] leading-relaxed text-cream/90">
          {CONTACT_EMAIL && (
            <>
              <a className="text-accent-2 underline underline-offset-4 hover:text-cream" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
              {' · '}
            </>
          )}
          <a className="text-accent-2 underline underline-offset-4 hover:text-cream" href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
            {lang === 'tr' ? 'GitHub üzerinden yaz' : 'Write to us on GitHub'}
          </a>
        </p>
      </div>
    </section>
  )
}

/** Okuma sayfası (Gizlilik, Koşullar, Destek): Türkçe ve İngilizce aynı sayfada, sonunda iletişim. iOS kabuğunda kök belge kaymaz
 * (`scrollEnabled: false`), bu yüzden orada sayfanın kendisi kayan kaptır. */
export default function DocPage({ city, tr, en }: { city: string; tr: Doc; en: Doc }) {
  return (
    <div className={`landing bg-ink text-cream ${IS_APP ? 'h-dvh overflow-y-auto overscroll-contain' : 'min-h-dvh'}`}>
      <SiteHeader>
        <a href="#en" className="hover:text-cream">
          English
        </a>
      </SiteHeader>
      <main className="mx-auto grid max-w-3xl gap-16 px-4 py-10" style={{ paddingLeft: 'max(1rem, env(safe-area-inset-left))', paddingRight: 'max(1rem, env(safe-area-inset-right))', paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))' }}>
        <Part lang="tr" city={city} {...tr} />
        <div id="en" className="scroll-mt-20 border-t-2 border-line pt-12">
          <Part lang="en" city={city} {...en} />
        </div>
      </main>
    </div>
  )
}
