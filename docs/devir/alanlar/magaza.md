# App Store hazırlığı · Tur 1 (24 Aralık 2026, sürüm d520d68)

Puan: **6/10**. Oyun kabuğu sunucusuz açılıyor, oynanıyor ve yedekten dönüyor; ama bugünkü paket mağazaya yüklenemez ya da incelemede takılır.
Bütün tarayıcı denemeleri iOS kabuğunu taklit eden Chromium'da yapıldı (sunucu.mjs = Capacitor yönlendiricisi). WebKit ve gerçek iPhone denenmedi.
Kanıt kökü: /tmp/claude-0/s/033278021990/scratchpad/tur/magaza/ (betikler t1…t22, görüntüler shots/, indirilen Apple sayfaları apple/).

## 1. Yüklemeden önce şart
1. PrivacyInfo.xcprivacy yok (@capacitor/preferences UserDefaults kullanıyor, gerekçe CA92.1). Hazır yama: onerilen-ios.patch.
2. Gizlilik sayfası uygulamada kaymıyor: belge 3318 px, ekran 393 px, iletişim y=1602 (shots/07-gizlilik-iphone17.png). Önerilen kapla parmakla kaydı (t20: 1890 px).
3. NSPhotoLibraryAddUsageDescription yok (Fotoğraf Kipi, portre → Görüntüyü Kaydet). Cihazda denenmedi; Apple anahtarı şart koşuyor. Yamada var.
4. Kullanıcı içeriği (1.2): koşul metni ve onayı yok, misafir şikâyet edemiyor, engel sunucuya bildirilmiyor, inceleme düzeni yok.
5. iOS 15.0-16.3'te kurulabiliyor ama açılış ekranında kalıyor (t11 benzetimi). Hedef 16.4 olmalı. Yamada var.
6. Destek: Support URL gerçek iletişim bilgisi istiyor; bugün yalnız GitHub Issues var, /destek ve /kosullar 404.

## 2. Hazır yama
onerilen-ios.patch: PrivacyInfo.xcprivacy, tr/en InfoPlist.strings, fotoğraf izni, arm64, LSSupportsGameMode, kategori, hedef iOS 16.4, bölge tr.
Doğrulama: plistlib iki dosyayı okudu; node_modules/xcode projeyi çözdü, 8 kaynağın tümü bağlı; kopyada `npx cap sync ios` başarılı, Package.swift .iOS(.v16) oldu.
Xcode'da derlenmedi. UIRequiresFullScreen ve ~ipad anahtarlarına dokunmaz.
Uygulama: `patch -p1 -d ios/App < onerilen-ios.patch`

## 3. Çevrimdışı durum
Çalışan: ilk açılış, girişsiz oyun, mola, yedek, şehir kartı, Görevler, Atölye, Düzenleyici, Ayarlar, Hakkında; skor ekranı hatayı söylüyor ve Tekrar Dene veriyor.
Ağsız biten şehir kaybolmuyor: bağlantı gelince kayıt ve skor gönderildi (t17). Web sürümü de ilk ziyaretten sonra ağsız açılıp oynandı (t18).
Çalışmayan: Topluluk Haritaları "Henüz Harita Yok" diyor (yanlış); Paylaş sekmesinde kırık görsel.
Denenmedi: Günlük Meydan Okuma'yı ağsız oynamak (Modlar ekranı açılıyor).

## 4. Sahibinin yapacakları (Mac, Xcode, App Store Connect)
- Xcode 27.3 kur (en az Xcode 26 / iOS 26 SDK şart; Nisan 2027'den sonra iOS 27 SDK şart). Takımı seç, `npm run build:ios`, Archive, TestFlight.
- 13 Ekim 2026 tarihli geliştirici sözleşmesini kabul et; AB DSA satıcı durumunu bildir.
- Ülkeler: ilk sürümde Çin (oyun onay numarası) ve Vietnam (oyun lisansı) kapalı kalsın.
- iPad uyumluluk kipi, Mac ve Vision Pro'da dağıtım: denemediğin yerin işaretini kaldır (iPad kaldırılamaz, dene).
- İnceleme notu: oyunun fikri, para modeli (yok), dış hizmetler (Vercel, Neon), denenen cihazlar, deneme hesabı, uluslararası biçimde telefon.
- Yaş soruları: kullanıcı içeriği evet; yarışmalar evet; çizgi film şiddeti evet; reklam, kumar, sandık, konum, flört hayır. Sık yarışma ya da sosyal medya "evet" ise 13+ çıkar.
- Gizlilik etiketi: User ID, Gameplay Content, Other User Content; kimliğe bağlı, izleme yok, amaç App Functionality. Saatlik IP özeti için "Other Data" kararını ver.
- Hukukçuya sor: KVKK veri sorumlusu adı; 5651 değişikliği (1 Kasım 2026) topluluk galerisini kapsıyor mu; yaş doğrulama yasaları (Teksas, Kaliforniya, Brezilya).

## 5. Mağaza metni ve görsel
Taslak: magaza-metni.json (TR + EN). Betikle ölçüldü: ad 29 ve 28/30, alt başlık 27/30, anahtar 94 ve 89/100 BAYT (Türkçe harf 2 bayt), tanıtım 160 ve 162/170, açıklama 898 ve 947/4000.
Adın App Store'da boş olup olmadığı bakılmadı. Co-op telefonda iki oyun kolu istediği için metne yazılmadı.
Görsel: 1-10 adet, saydamlıksız. Bu kapta tam ölçüde üretildi: 2556×1179 (01-ilk-acilis.png) ve 2868×1320 (magaza-ornek-promax.png).
iPhone Duo görselleri (2034×1398, 2853×2007) Nisan 2027'de şart. Öneri: 6 görsel × 2 dil, yarıdan çoğu oyun içi, uydurma adlarla.

## 6. Düzeltilen eski notlarım
- iPhone Duo iç ekranda menünün dip sırası "kaydırılamıyor" değil: 19 px kesik açılıyor, parmakla kayınca geliyor (t19).

## 7. Kaynaklar
developer.apple.com: app-store/review/guidelines, news/upcoming-requirements, news/?id=k1mtkt1k, help/app-store-connect/reference/screenshot-specifications,
help/app-review/guideline-reference/5-1-1-purpose-strings, help/app-review/before-submitting-for-review/complete-review, app-store/app-privacy-details, forums/thread/807358, forums/thread/121527 (4 MiB tercih sınırı, geliştirici bildirimi).
Doğrulanamadı: Erişilebilirlik etiketlerinin zorunlu olup olmadığı.
