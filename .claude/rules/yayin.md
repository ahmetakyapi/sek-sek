---
paths:
  - "next.config.ts"
  - "public/sw.js"
  - "components/PwaRegister.tsx"
  - "components/Telemetry.tsx"
  - ".github/workflows/**"
  - "app/skor/kart/**"
  - "package.json"
  - "scripts/art/banners.cjs"
  - "lib/useInstallPrompt.ts"
  - "capacitor.config.ts"
  - "ios/**"
  - "lib/native.ts"
  - "lib/site.ts"
  - "components/NativeShell.tsx"
  - "proxy.web.ts"
---

# Yayın, iOS uygulaması, çevrimdışı, izleme, fonksiyon boyutu

<!-- CLAUDE.md'den taşındı (26 Kasım 2026): bu dosya yalnız ilgili dosyalar okununca yüklenir. -->

## Çevrimdışı ve izleme

- `public/sw.js` (kaydı `components/PwaRegister.tsx`, yalnız üretimde): `/_next/static` önce önbellekten; harita altlıkları, şehir
  görselleri ve portreler önbellekten gösterilip arkada tazelenir; sayfalar önce ağdan (3,5 sn'de yanıt yoksa ya da çevrimdışında önbellekten), `/api/*` hiç önbelleğe girmez. Önbelleğe giren yolların
  davranışını değiştirirsen `VERSION`ı artır. "Ana Ekrana Ekle" `lib/useInstallPrompt.ts` → Ayarlar.
- **İlk yük ve geç parçalar (22 Aralık 2026).** Menü ekranları (`components/lazyScreens.tsx`), diyaloglar (`game/stories`) ve İngilizce metin
  (`lib/english.ts`) ilk sayfayla inmez: gerekince ya da sayfa boşa çıkınca (`lib/warm.ts`; koşu sürerken bekler) iner, bitince `PwaRegister`
  adreslerini worker'a bildirir; bir kez açılan oyun ağsız da her ekranıyla iki dilde oynanır. Yeni ekranı `lazyScreens`e ekle (tam ekransa bir çıkış propu taşır, kartın içine gömülüyse `inline`; inemeyen parça 5 sn'de bir yeniden istenir); `Game.tsx` ondan
  yalnız `import type` alır, ortak yardımcı `lib/`ye çıkar (`tests/lazyScreens.test.ts`). İlk JS (sıkışık) 2397 → 1851 KB (İngilizcede 2123).
  27 Aralık 2026: Yol Defteri, defter haritaları, defter sonu ve Mücadeleler de geç iner (ana sayfanın JS + CSS'i 2328 → 2178 KB). Kayda "görüldü" yazan geç ekran işareti
  ancak kendisi çizilince koydurur (`BookEnding` `onSeen`); koşu bitince açılan sonuç ekranı koşu başlarken istenir (`loadCourses`).
  Türkçe sayfa İngilizce oynayana görünmez (`lib/langWait.ts` örtüsü); İngilizce metni eşzamanlı okuyan test önce `await loadEnglish()` der.
- Vercel Analytics + Speed Insights `components/Telemetry.tsx`: adresin sorgu kısmı silinerek gönderilir (`?yaris=` ad, `?ozel=` harita taşır).
- CI (`.github/workflows/ci.yml`): tek iş; typecheck → city-check → etkilenen testler (`scripts/degisen.ts --test --taban <PR tabanı>`;
  yapılandırma, CI ya da seçici değiştiyse ya da elle "hepsi" ile bütün testler) → build → yalnız değişen şehirlerde (motor değiştiyse
  her defterden bir nöbetçi şehir; `scripts/ci-cities.ts`) verify-levels → verify-respawn → bossbot → verify-chase. Şehir listesi tutulmaz.
  Bütün şehir taraması yalnız elle (workflow_dispatch, `hepsi`). Dakika bütçesi kuralı CLAUDE.md "CI ve test bütçesi"nde.

## Yayın boyutu (kalıcı kural, 23 Kasım 2026)

Skor kartı için `next.config.ts` üretim derlemesinde `.score-card/` altına 612×502 JPEG sahne ve 152×180 PNG portre hazırlar.
Geliştirme sunucusu özgün `assets/cities` ve `public/portreler` dosyalarını okur. `sharp` derleme bağımlılığıdır.
`outputFileTracingIncludes` kartın fontlarını, kâğıt ve çerçeve görsellerini ve üretilen küçük kopyaları dahil eder.
`outputFileTracingExcludes` kaynak sahneleri, büyük portreleri, sharp ve @img paketlerini fonksiyonun dışında bırakır.
Sunucuda dosya okuyan yeni bir yer ya da ağır paket eklersen ölç: `npm run build` sonra `.next/server/**/*.nft.json` dosyalarının boyutu
(betik: her nft dosyasındaki `files` yollarının boyutunu topla); bir fonksiyon 15 MB'ı geçmesin.

## iOS uygulaması (Capacitor 8, 11 Aralık 2026)

Aynı kod iki derleme verir. Web: her zamanki `next build` (Vercel). iOS: `npm run build:ios` (`CAPACITOR_BUILD=1` → statik dışa aktarım
`out/` → `cap sync ios`), `npm run ios` Xcode'u açar (Mac + Xcode 26+). Şimdilik yalnız App Store ve ücretsiz (kullanıcı kararı); Android yok.
- **Yalnız sunucuda çalışan dosyalar `.web.ts(x)` uzantılı**: `app/api/**/route.web.ts`, `app/skor/kart/route.web.tsx`, `/skor`, `/oyna`,
  `/oyuncu/[ad]` sayfaları, `proxy.web.ts`. iOS derlemesinin `pageExtensions`ı bunları almaz. **Yeni API ucu `route.web.ts` olur.**
  Manifest, robots, sitemap `force-static` (metadata yolları `.web` uzantısını tanımaz).
- `lib/site.ts`: `IS_APP` derleme anında sabit (`NEXT_PUBLIC_APP_SHELL`, yalnız iOS derlemesinde); `siteOrigin()` paylaşılan bağlantının kökü,
  `remote()` sunucuda üretilen adres. Bağlantı kurarken `location.origin` yazma, `siteOrigin()` kullan.
- `lib/native.ts`: uygulamada `fetch('/api/…')` ve `/skor/kart` canlı siteye gider; yerel depo `@capacitor/preferences`e yedeklenir
  (`seksek:yedek`, 1,5 sn gecikmeli, arka plana geçişte hemen) ve açılışta depo boşsa geri yüklenir (`NativeShell` geri yükleme bitene dek
  çizmez); titreşim Taptic Engine (`haptic()` → `tapticPattern`), açılış ekranı ve durum çubuğu. Uygulamada service worker, Vercel ölçümü,
  "Ana Ekrana Ekle", kart indirme ve `/oyuncu` sayfasına gitme yok.
- Oturum uygulamada yalnız anahtarla (gövde ya da `x-seksek-oyuncu`): çerez paylaşılmaz. `proxy.web.ts` CORS'u yalnız `capacitor://localhost`a
  açar, `crossSite` bu kökeni geçirir (`tests/appCors.test.ts`).
- Gezinme `<Link>` ya da `router.push`: Capacitor uzantısız her yolu kök `index.html`e çevirir, `/`dan başka sayfaya tam yeniden yükleme yapma.
- `appId` `com.ahmetakyapi.seksek` ilk yüklemeden sonra değişmez. Yalnız iPhone, yatay. İkon ve açılış görseli `scripts/art/icons.cjs --ios`.
