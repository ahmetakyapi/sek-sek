import type { Metadata } from 'next'
import SiteHeader, { SiteCover } from '@/components/SiteHeader'
import { CONTACT_EMAIL, CONTACT_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Gizlilik · Sek-Sek',
  description: 'Sek-Sek hangi bilgiyi tutar, neden tutar ve hesabını nasıl silersin.',
  alternates: { canonical: '/gizlilik' },
}

/** güncellenince tarihi de değiştir */
const UPDATED = { tr: '11 Aralık 2026', en: '11 December 2026' }

/**
 * Gizlilik politikası (App Store kuralı 5.1.1(i): uygulamanın içinden ve mağaza sayfasından erişilir). Türkçe ve İngilizce aynı
 * sayfada. Tutulan her bilgi kodda bir yere karşılık gelir: şema `lib/schema.ts`, hız sınırı `lib/rateLimit.ts`, ölçüm
 * `components/Telemetry.tsx`. Yeni bir bilgi toplanırsa bu sayfa ve App Store gizlilik etiketi birlikte güncellenir.
 */
const TR: Array<[string, string[]]> = [
  ['Kısaca', ['Sek-Sek’te reklam yok, seni izleyen bir araç yok, bilgin kimseye satılmaz ya da verilmez. Hesap açmadan da oynayabilirsin: o zaman ilerlemen yalnız kendi cihazında durur.']],
  [
    'Hesap Açarsan Tuttuklarımız',
    [
      'Kullanıcı adın ve şifren. Şifren düz hâliyle saklanmaz, yalnız geri çevrilemeyen özeti (scrypt) durur.',
      'Oyun ilerlemen (açılan şehirler, süreler, hatıralar, pullar, rozetler): her cihazda kaldığın yerden devam edebilmen için.',
      'Skorların ve en iyi koşunun hayaleti: skor tablolarında kullanıcı adınla herkese görünür.',
      'Yayınladığın topluluk haritaları ve beğenilerin: haritalar adınla herkese görünür.',
      'Gönderdiğin şikâyetler: içeriği incelemek için.',
      'Oturum anahtarı: giriş yaptığın cihazı tanımak için. Tarayıcıda bir oturum çerezi (seksek_oturum) olarak da durur; başka bir amaçla kullanılmaz.',
    ],
  ],
  ['Kötüye Kullanımı Önlemek İçin', ['Aynı bağlantıdan çok fazla deneme olmasın diye IP adresinin geri çevrilemeyen özeti bir saatlik sayaçlarda tutulur, süresi dolan sayaçlar silinir. IP adresinin kendisi saklanmaz.']],
  ['Web Sitesinde Ölçüm', ['Yalnız web sitesinde, sayfa görüntülenme sayıları ve hız ölçümleri Vercel Analytics ile toplanır; çerez kullanmaz ve seni tanımlamaz. Adreslerdeki ad ve harita bilgisi gönderilmeden silinir. iOS uygulamasında bu ölçüm yoktur.']],
  ['Bilgin Nerede Durur', ['Site ve sunucu Vercel’de, veritabanı Neon’da (PostgreSQL) çalışır. Bu hizmetler bilgini yalnız Sek-Sek adına saklar ve işler.']],
  [
    'Hesabını Silmek',
    [
      'Oyunda Hesap ekranının altındaki “Hesabı Sil” ile hesabını istediğin an kalıcı olarak silebilirsin. Hesabın, ilerlemen, skorların, hayaletlerin, haritaların, beğenilerin ve şikâyetlerin hemen silinir; geri alınamaz.',
      'Hesap açmadan oynadıysan ilerlemen yalnız cihazındadır: uygulamayı silmek ya da tarayıcı verisini temizlemek onu da siler.',
    ],
  ],
  ['Şikâyet ve Engelleme', ['Uygunsuz bir kullanıcı adını ya da haritayı “Şikâyet Et” ile bildirebilir, “Engelle” ile o yolcuyu kendi ekranından kaldırabilirsin. Engellediğin adlar yalnız senin cihazında tutulur. Şikâyetler incelenir; birden çok yolcunun şikâyet ettiği harita galeriden kalkar.']],
  ['Çocuklar', ['Sek-Sek her yaşa uygundur ve kullanıcı adından başka kişisel bilgi istemez. Gerçek adını kullanıcı adı yapmamanı öneririz.']],
]

const EN: Array<[string, string[]]> = [
  ['In Short', ['Sek-Sek has no ads and no tracking, and your information is never sold or given to anyone. You can play without an account; your progress then stays only on your own device.']],
  [
    'What We Keep If You Create an Account',
    [
      'Your username and password. Your password is never stored as is, only its one-way hash (scrypt).',
      'Your game progress (unlocked cities, times, keepsakes, stamps, badges), so you can continue on any device.',
      'Your scores and the ghost of your best run: shown publicly with your username on the leaderboards.',
      'Community maps you publish and your likes: maps are shown publicly with your username.',
      'Reports you send, so the content can be reviewed.',
      'A session key to recognise the device you signed in on. In a browser it is also kept as a session cookie (seksek_oturum) and used for nothing else.',
    ],
  ],
  ['To Prevent Abuse', ['To limit repeated attempts from one connection, a one-way hash of your IP address is kept in hourly counters, which are deleted once they expire. The IP address itself is not stored.']],
  ['Measurement on the Website', ['On the website only, page view counts and speed measurements are collected with Vercel Analytics, which uses no cookies and does not identify you. Names and map codes are removed from addresses before they are sent. The iOS app has no such measurement.']],
  ['Where Your Information Is Kept', ['The site and server run on Vercel, the database on Neon (PostgreSQL). These services store and process your information only on behalf of Sek-Sek.']],
  [
    'Deleting Your Account',
    [
      'Use “Delete Account” at the bottom of the Account screen in the game to delete your account permanently at any time. Your account, progress, scores, ghosts, maps, likes and reports are deleted immediately and cannot be recovered.',
      'If you play without an account, your progress is only on your device: deleting the app or clearing browser data removes it.',
    ],
  ],
  ['Reporting and Blocking', ['You can report an inappropriate username or map with “Report” and remove that traveller from your own screen with “Block”. Blocked names are kept only on your device. Reports are reviewed; a map reported by several travellers is removed from the gallery.']],
  ['Children', ['Sek-Sek is suitable for all ages and asks for no personal information other than a username. We recommend not using your real name as your username.']],
]

function Part({ lang, title, sections, contact }: { lang: 'tr' | 'en'; title: string; sections: Array<[string, string[]]>; contact: string }) {
  return (
    <section lang={lang} className="grid gap-6">
      <SiteCover city="amasya">
        <h1 className="font-display text-4xl text-cream sm:text-5xl">{title}</h1>
        <p className="mt-2 text-[13px] text-muted">{lang === 'tr' ? `Son güncelleme: ${UPDATED.tr}` : `Last updated: ${UPDATED.en}`}</p>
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
        <h2 className="font-display text-2xl text-gold">{contact}</h2>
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

export default function Gizlilik() {
  return (
    <div className="landing min-h-dvh bg-ink text-cream">
      <SiteHeader>
        <a href="#en" className="hover:text-cream">
          English
        </a>
      </SiteHeader>
      <main className="mx-auto grid max-w-3xl gap-16 px-4 py-10" style={{ paddingLeft: 'max(1rem, env(safe-area-inset-left))', paddingRight: 'max(1rem, env(safe-area-inset-right))' }}>
        <Part lang="tr" title="Gizlilik" sections={TR} contact="İletişim" />
        <div id="en" className="scroll-mt-20 border-t-2 border-line pt-12">
          <Part lang="en" title="Privacy" sections={EN} contact="Contact" />
        </div>
      </main>
    </div>
  )
}
