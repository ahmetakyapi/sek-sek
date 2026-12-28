import type { NextConfig } from 'next'
import { PHASE_PRODUCTION_BUILD } from 'next/constants.js'
import { mkdir, readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const dev = process.env.NODE_ENV !== 'production'

/**
 * İçerik Güvenliği Politikası: her şey kendi kökenimizden. Inline betik Next'in hidrasyon verisi için gerekir
 * (nonce her sayfayı dinamik yapardı); geliştirmede React eval ister. Vercel Analytics ve Speed Insights üretimde
 * `/_vercel/*` altından aynı kökenden gelir; va.vercel-scripts.com yalnız hata ayıklama betiği için. Görsel ve
 * dosyalar data:/blob: (tuval, Fotoğraf Kipi, kartpostal), worker kendi kökenimizden (çözücü, service worker).
 * Değiştirirsen `npx next start` ile oyunu, /editor ve /maps'ı açıp konsolda CSP ihlali olmadığına bak.
 */
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://vitals.vercel-insights.com${dev ? ' ws: wss:' : ''}`,
  "media-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ')

/**
 * Tek kod tabanı, iki derleme (11 Aralık 2026, App Store):
 * - Web (Vercel): normal Next. Sunucu dosyaları `*.web.ts(x)` uzantılı (API uçları, skor kartı, /score, /player/[name],
 *   `proxy.web.ts`); yalnız bu derleme görür.
 * - iOS (Capacitor): `CAPACITOR_BUILD=1` → statik dışa aktarım (`out/`). `.web` uzantılı dosyalar sayfa uzantısı sayılmaz,
 *   sunucu ve veritabanı kodu bu derlemeye hiç girmez. API çağrıları canlı adrese gider (`lib/native.ts`).
 */
const mobile = process.env.CAPACITOR_BUILD === '1'

/** [eski, yeni]; sorgu kısmı kendiliğinden taşınır. Özel olan genelden önce gelir. */
const OLD_PATHS = [
  ['/hakkinda', '/about'],
  ['/siralama', '/leaderboard'],
  ['/oyuncu/:name', '/player/:name'],
  ['/haritalar', '/maps'],
  ['/oyna', '/'],
  ['/destek', '/support'],
  ['/skor', '/score'],
  ['/skor/kart', '/score/card'],
  ['/kosullar', '/terms'],
  ['/sehir/:id', '/city/:id'],
  ['/gizlilik', '/privacy'],
  ['/duzenle', '/editor'],
  ['/resimler/atolye.webp', '/images/workshop.webp'],
  ['/resimler/defter.webp', '/images/notebook.webp'],
  ['/resimler/dokular.webp', '/images/textures.webp'],
  ['/resimler/gok.webp', '/images/sky.webp'],
  ['/resimler/modlar.webp', '/images/modes.webp'],
  ['/resimler/seyir.webp', '/images/lookout.webp'],
  ['/resimler/sozluk.webp', '/images/glossary.webp'],
  ['/resimler/teras.webp', '/images/terrace.webp'],
  ['/atlas/amerika.webp', '/atlas/americas.webp'],
  ['/atlas/anadolu.webp', '/atlas/anatolia.webp'],
  ['/atlas/asya.webp', '/atlas/asia.webp'],
  ['/atlas/avrupa.webp', '/atlas/europe.webp'],
  ['/resimler/esya/atki.webp', '/images/items/scarf.webp'],
  ['/resimler/esya/kese.webp', '/images/items/pouch.webp'],
  ['/resimler/esya/kupa.webp', '/images/items/cup.webp'],
  ['/resimler/esya/nazar.webp', '/images/items/charm.webp'],
  ['/resimler/esya/pusula.webp', '/images/items/compass.webp'],
  ['/resimler/esya/sandik.webp', '/images/items/chest.webp'],
  ['/resimler/yenilik/dans.webp', '/images/news/dance.webp'],
  ['/resimler/yenilik/gunluk.webp', '/images/news/daily.webp'],
  ['/resimler/yenilik/hareket.webp', '/images/news/motion.webp'],
  ['/resimler/yenilik/kamera.webp', '/images/news/camera.webp'],
  ['/resimler/yenilik/manzara.webp', '/images/news/scenery.webp'],
  ['/resimler/yenilik/mekanik.webp', '/images/news/mechanics.webp'],
  ['/resimler/yenilik/spor.webp', '/images/news/sports.webp'],
  ['/resimler/yenilik/:city-klip.webp', '/images/news/:city.webp'],
  ['/images/news/:city-clip.webp', '/images/news/:city.webp'],
  ['/resimler/yenilik/:file', '/images/news/:file'],
  ['/resimler/hatira/:file', '/images/keepsakes/:file'],
  ['/resimler/kart/:file', '/images/cards/:file'],
  ['/resimler/:path*', '/images/:path*'],
  ['/sehirler/:file', '/cities/:file'],
  ['/portreler/buyuk/:file', '/portraits/large/:file'],
  ['/portreler/:file', '/portraits/:file'],
] as const

const native: NextConfig = {
  poweredByHeader: false,
  output: 'export',
  pageExtensions: ['tsx', 'ts'],
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_APP_SHELL: '1' },
}

const web: NextConfig = {
  poweredByHeader: false,
  pageExtensions: ['tsx', 'ts', 'web.tsx', 'web.ts'],
  // Skor kartı yalnızca kartın ölçülerine göre hazırlanmış görselleri ve fontları okur.
  outputFileTracingIncludes: { '/score/card': ['./assets/fonts/**', './assets/card/**', './.score-card/**'] },
  // Vercel fonksiyonları küçük kalsın (23 Kasım 2026: /score/card 80 MB'tı). sharp Next'in isteğe bağlı görsel kütüphanesi:
  // görsel iyileştirmesi Vercel'de, skor kartı next/og (resvg) ile çizilir, hiçbir fonksiyon sharp'ı çağırmaz. README görselleri,
  // betikler, testler ve iOS uygulaması (ios/, out/) sunucuda okunmaz; dinamik `readFile(join(process.cwd(), …))` izleyiciye bunları da katıyordu.
  outputFileTracingExcludes: {
    '*': ['node_modules/@img/**', 'node_modules/sharp/**', 'docs/**', 'scripts/**', 'tests/**', '.claude/**', 'ios/**', 'out/**', 'README.md', 'AGENTS.md', 'CLAUDE.md', 'tsconfig.tsbuildinfo'],
    '/score/card': ['public/cities/**', 'public/images/**', 'public/atlas/**', 'public/portraits/**', 'assets/cities/**', 'app/**', 'components/**', 'game/**', 'lib/**', 'drizzle/**'],
  },
  // eski Türkçe adresler (27 Aralık 2026): paylaşılmış bağlantılar, mağaza kaydı ve açık kalmış sekmeler çalışmaya devam etsin
  async redirects() {
    return OLD_PATHS.map(([source, destination]) => ({ source, destination, permanent: true }))
  },
  async headers() {
    return [
      // şehir görselleri ve portreler: adı sabit, içeriği seyrek değişir; bir gün önbellek, arka planda tazeleme
      {
        source: '/(cities|portraits|images|atlas)/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
      // service worker: tarayıcı her açılışta yeni sürümü sorsun (eski worker eski önbellekte takılı kalmasın)
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: CSP },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), fullscreen=(self)' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
    ]
  },
}

// next/og için arka planı küçük JPEG, portreyi basıldığı boyda PNG olarak hazırla.
// Kaynakları ve oyun içindeki yüksek çözünürlüklü portreleri koru. sharp yalnız derlemede çalışır.
async function prepareScoreCard() {
  const { default: sharp } = await import('sharp')
  const focus: Record<string, number[]> = JSON.parse(await readFile('game/sceneFocus.json', 'utf8'))
  for (const [source, target] of [['assets/cities', 'cities'], ['public/portraits', 'portraits']]) {
    const dir = join('.score-card', target)
    await mkdir(dir, { recursive: true })
    const files = (await readdir(source)).filter((name) => name.endsWith('.png'))
    await Promise.all(files.map(async (file) => {
      const id = file.slice(0, -4)
      if (target === 'portraits') {
        return sharp(join(source, file)).resize(152, 180, { fit: 'fill' }).png({ palette: true }).toFile(join(dir, file))
      }
      // Boyalı manzarası olmayan şehir (San Francisco, Jaipur) kendi şehir kartından kırpılır
      if (!focus[id]) {
        return sharp(join(source, file)).resize(612, 502, { fit: 'cover' }).jpeg({ quality: 74, mozjpeg: true }).toFile(join(dir, `${id}.jpg`))
      }
      const scene = sharp(join('public/images', `${id}.webp`))
      const { width, height } = await scene.metadata()
      const w = Math.min(width, Math.round(height * 720 / 590))
      // Otomatik kırpma kuleleri ve köprüleri kesebiliyor. Oyunla aynı odak noktasını kullan.
      const left = Math.min(width - w, Math.max(0, Math.round(width * focus[id][0] - w / 2)))
      return scene.extract({ left, top: 0, width: w, height }).resize(612, 502)
        .jpeg({ quality: 74, mozjpeg: true }).toFile(join(dir, `${id}.jpg`))
    }))
  }
}

export default async function config(phase: string) {
  if (mobile) return native
  if (phase === PHASE_PRODUCTION_BUILD) await prepareScoreCard()
  return web
}
