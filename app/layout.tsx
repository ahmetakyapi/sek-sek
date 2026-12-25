import type { Metadata, Viewport } from 'next'
import { Figtree, Rubik } from 'next/font/google'
import NativeShell from '@/components/NativeShell'
import PwaRegister from '@/components/PwaRegister'
import Spotlight from '@/components/Spotlight'
import Telemetry from '@/components/Telemetry'
import { gameDescription } from '@/lib/game-description'
import { erkenDokunusScript } from '@/lib/erkenDokunus'
import { langWaitScript } from '@/lib/langWait'
import { IS_APP, SITE } from '@/lib/site'
import './globals.css'

/**
 * Yazı dili: başlıklar Rubik (yuvarlak köşeli, harfleri aynı tabanda ve boyda; Türkçe harfleri ve rakamları net), gövde Figtree
 * (okunaklı, eş genişlikli rakam desteği var). Piksel font (Pixelify Sans) küçük boyda yoruyordu, 2/5/8 karışıyordu;
 * oyunun çizimi de piksel değil, mürekkep hatlı vektör. Grandstander (5 Aralık 2026'ya dek) harfleri bilerek zıplatıyordu:
 * kullanıcı "büyüklü küçüklü duruyor, tam okunmuyor" dedi; sakin ve okunaklı olan Rubik seçildi (Fredoka'da İ, Ş, Ğ yok).
 */
const title = Rubik({ subsets: ['latin', 'latin-ext'], variable: '--font-title', weight: ['500', '600', '700', '800'] })
const body = Figtree({ subsets: ['latin', 'latin-ext'], variable: '--font-body', weight: ['400', '500', '600', '700'] })

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'Sek-Sek · Şehir Şehir Anadolu',
  keywords: ['platform oyunu', 'iki kişilik oyun', 'Türkiye şehirleri', 'mobil oyun', 'tarayıcı oyunu', 'Anadolu', 'Avrupa', 'Amerika', 'Asya'],
  alternates: { canonical: '/' },
  twitter: {
    card: 'summary_large_image',
    title: 'Sek-Sek · Şehir Şehir Anadolu',
    description: gameDescription,
  },
  description: gameDescription,
  applicationName: 'Sek-Sek',
  openGraph: {
    title: 'Sek-Sek · Şehir Şehir Anadolu',
    description: gameDescription,
    locale: 'tr_TR',
    type: 'website',
    siteName: 'Sek-Sek',
    url: '/',
  },
  appleWebApp: { capable: true, title: 'Sek-Sek', statusBarStyle: 'black-translucent' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#0c142b',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${title.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `${langWaitScript};${erkenDokunusScript}` }} />
        {/* iOS durum çubuğunun altı düz renk: Safari oraya kayan içeriği bulanıklaştırmasın */}
        <div className="status-cover" aria-hidden />
        <NativeShell>{children}</NativeShell>
        {/* uygulamada service worker yok (oyun zaten pakette); Vercel ölçümü yalnız web sitesinde */}
        {!IS_APP && <PwaRegister />}
        <Spotlight />
        {!IS_APP && <Telemetry />}
      </body>
    </html>
  )
}
