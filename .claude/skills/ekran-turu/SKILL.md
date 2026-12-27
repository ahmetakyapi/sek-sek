---
name: ekran-turu
description: Sek-Sek menülerini, mobil dokunmatik oynanışı ve masaüstü klavye akışını yedi boyutta, TR ve EN denetler (`scripts/audit-menus.cjs`). Tasarım, metin, animasyon, yerleşim, mağaza, mod ya da oyun göstergesi değiştiğinde ve "telefonda nasıl duruyor", "menüyü kontrol et", "taşma var mı", "ekranları tara" dendiğinde kullan.
---

# Sek-Sek ekran turu

Önce [ortak çalışma düzenini](../../../CLAUDE.md#ortak-çalışma), [oyuncu önceliklerini](../../memory/MEMORY.md) ve ilgili konu kurallarını oku.
Kullanıcı kalıcı tarayıcı izni verdi. Masaüstü Chrome bu makinede çökebiliyor.
Playwright'ın başsız Chromium'unu geçici ve izole profille kullanmayı tercih et. Kişisel profil veya gerçek hesap verisi gerekmez.
Ana oturum görsel turu koordine eder. Sunucu, port, ekranlar ve çıktı dizinlerini paylaş. Aynı anda aynı turu çoğaltma.

## Görsel denetim

1. `scripts/audit-menus.cjs` içindeki `SCREENS` ve `SIZES` tanımlarını kontrol et. Yeni ekrana, gerçek düğme veya sekme adlarını izleyen bir senaryo ekle. `?debug` sürüm notunu bastırır. Yeni yolcu kutlaması için ayrıca `heroSeen` kullanılır.
2. Yerel sunucunun bu projeye ve güncel sürüme ait olduğunu doğrula. Playwright bu projede harici bir test aracıdır. Çıktıyı depo dışında her koşuya ayrı dizinde tut. Aşağıdaki örneklerde portu yerel sunucuya uyarla.

```sh
tur="$(mktemp -d)"
mkdir -p "$tur/genel" "$tur/telefon"
PORT=3100 REFLOW=1 SHOT_SIZE=masaustu,dikey,promax node scripts/audit-menus.cjs --goster "$tur/genel"
PORT=3100 SIZE=promax,dikey,yatay ONLY='=ana-menu,hesap,=mola,=sehir-karti' node scripts/audit-menus.cjs --goster "$tur/telefon"
PORT=3100 AUDIT_LANG=en SIZE=dikey node scripts/audit-menus.cjs --goster "$tur/ingilizce"
```

3. İlk komut her akışı tek kez açıp yedi boyuta getirir. Dokunmatik algısı ve koşullu adımlar başlangıç boyuna göre kurulur. Bu yüzden ikinci komutla telefonu doğrudan aç. `ONLY` virgülle ayrılmış kısmi adları kabul eder. Başına eşittir işareti koyarsan yalnız tam ad eşleşir.
4. Yedi boyut 1280×720, 1512×860, 1440×1040, 1024×640, 390×664, 750×342 ve `promax` (iPhone 16 Pro Max yatay, 956×440).
   `promax` çentik ve alt çubuk payını da verir (sol ve sağ 62, alt 21 px; `env(safe-area-inset-*)`): payın altında kalan düğme "çentik ya da alt çubuk altında",
   kayan alanda sağdan kesilen düğme "sağı kesik" diye düşer (24 Aralık 2026: Şehirler listesi ve yenilik penceresi yalnız bu boyutta bozuktu). Çok küçük telefon ve yön değişiminde 320×568 ve 844×390 sınırlarını da değerlendir.
   İlk giriş ve devam eden kaydı ayır. Sunucunun ürettiği ilk HTML hemen tıklanabilir olmayabilir. `?debug` ile `window.__mk.world()` kurulmasını bekle.
   Hızla girip çıkınca eski yanıtların, animasyon ve dinleyicilerin sonraki ekranı etkilemediğini kontrol et.
   Önce adım ve sayfa hatalarını gider. Görüntüden doğru ekrana gelindiğini kontrol et. Ardından panel taşmasını, kesilen metni, dar ekranda kilit açıklamasını ve kendi içinde kaydırılabilen son satırı denetle. Ekran boyu değişince odak veya seçim kaybolmamalı. İngilizce ve Türkçe uzun adları da incele.
5. Oyunda en az bir dikey ve bir yatay telefonda iki parmakla yön, zıplama ve Dash'i dene. Parmağı düğmeler arasında kaydır, sonra dokunmayı iptal et. Zıplamadan hemen sonra (200 ms içinde) Mola'yı aç ve devam et. Menü, süre ve hedef birlikte okunmalı. Masaüstünde Tab, oklar, Enter, Esc ve yeniden atanmış tuşlarla aynı akışa bak.
6. `prefers-reduced-motion` ile ana eylem, saldırı işareti ve seçili durum görünür kalmalı. Performans ölçümünü üretim derlemesinde, ekran turu ve çözücüler bittikten sonra `scripts/verify-perf.cjs` ile yap. Kare sürelerini, koşulan cihaz profilini ve açık kalan denetimleri kaydet.

`taşma:0` tek başına yetmez (23 Aralık 2026): panelden sağa taşan düğmeler ve birbirine binen satırlar turu geçiyordu. Betik artık ezilen
kutuyu ve kendisi taşan kabı da yakalar; yine de `--goster` görsellerini föy yapıp gözle bak. Yük altında "adım tamamlanamadı" diyen ekranı
`ONLY='=ad'` ile yeniden koş, geçerse yük yüzündendir.

## Elle oyna (26 Aralık 2026; "oynandı" demenin tek yolu)

`node scripts/hand-play.mjs` tarayıcıyı açık, saati durmuş tutar: kareye bak, tuşa bas, öl, yeniden dene. Düşman, ok, diken ve boss açıktır; her şey günlüğe yazılır.
Taze bir ajana [oyuncu kâğıdını](player.md) ver (kaynak ve harita ona kapalı), yanına yalnız oyuncu tipi (Yeni, Gezgin, Usta, Dağınık), ekran, şehir ve kapı yaz.
Oynayan üretim derlemesinde oynasın: deponun canlı sunucusu düzenleme sırasında sayfayı yeniler ve koşuyu bozar. Rapordaki her bulguyu kareden doğrula,
sonra kök nedeni ölç. `oynat` aynı tuşları yeniden basar: harita ve fizik aynıysa düzeltme öncesi ile sonrasını yan yana verir. Oynayanın bilmediği şeyi (ne değişti) ona söyleme.

## Oyna ve puanla (23 Aralık 2026, kullanıcı: "ekranda test et, puanla, tekrar oyna, kusursuz olana kadar")

`npx tsx scripts/autoplay.ts <şehir> <çıktı dizini>` çözücünün yolunu gerçek oyun döngüsünde, telefon boyunda baştan sona oynar ve 3 saniyede
bir kareyi numaralı föylere dizer (şehir başına 1-3 dakika; yolu `verify-enemies`'in önbelleğinden alır, yoksa kendisi çözer).
`--masaustu` geniş ekranı, `--ara=1` sık kareyi verir. Çok şehirde: `xargs -P3` ile `node scripts/run.mjs scripts/autoplay.ts <şehir> <dizin> --ara=9` (146 şehir ~40 dk). Her föye bakıp şehri beş başlıkta 10 üzerinden puanla; 9'un altındaki başlık
düzeltilir, düzeltilen şehir yeniden oynatılır:

| Başlık | 10 puanın ölçütü |
|---|---|
| Yön | Her karede sıradaki adım (iniş yeri, kapı, tutamak) kadrajda ya da kenar işaretiyle belli |
| Okunurluk | Yolcu, tehlike ve zemin manzaradan ayrılır; hiçbir kart ya da yazı yolcuyu ve yolu örtmez |
| Çeşit | Parçalar kaplama, fikir ve ritimce birbirinden farklı; aynı süs üst üste gelmez |
| Söz | Kart, bayrak ve kişi sözü durduğu yere uyar, yinelenmez, kesilmez |
| İşçilik | Havada duran nesne, üst üste binen süs, boş ya da düz kalan yüzey yok |

## Node ile ölçüm ve sınırlar

- İlgili kontrolleri [test tablosundan](../../../CLAUDE.md#hedefli-kontroller) seç. Şehir, boyut ve örnek sayısını kaydet.
  Görsel ölçülerini ve şeffaflık kanalını `sharp` ile kontrol edebilirsin.
- Yerel Node Canvas desteği varsa gerçek `World` ve `Renderer` ile aynı şehir ve hareket dizisini karşılaştır.
  DPR, `graphics`, oyuncu sayısı, çizim süresi p95/p99 ve `syncBands` değerini kaydet. Menü ile oynanışı ayrı ölç.
- Ekran başına hangi boyut ve dilde kontrol yapıldığını belirt. Node ölçümünden tarayıcı FPS'i, CSS taşması veya gerçek çoklu dokunma sonucu çıkarma.
  Tarayıcı kullanılamıyorsa kod ve mevcut görüntülerden ilerle. Eski görüntünün sürümünü ve cihazda açık kalan konuları belirt.

## Harita ve hareket kontrolü

- Yolcu galerisinde kilitli ve açık kartı, kıyafet önizlemesini ve PNG dışa aktarımını dene. Yedi yolcunun kapaklarını, tüm tam boy çizimlerde şeffaf payı, rehber ve zanaatkârın defter portresini kontrol et. Telefon paylaşımı iptal edildiğinde dosya indirme de başlamamalı.
- Şehir manzarası değiştiyse küçük kartları yenile. Dikeyde odak noktası, şehir seçimi, arka plan, kapak ve skor kartı aynı durağa ait olmalı.
- Ana menüde ilk açılışın yanında 81/81 tamamlanmış Şırnak kaydını 1799×1013 ve 390×844 boyutlarında da dene. Durak sırasındayken Home, sağ ok ve End ile İstanbul, Edirne ve Şırnak'a geç. Yolcu yalnız bir kez görünmeli. Terasta ayakların taşa bastığını, şehrin plakasını ve hatıra sayısını kontrol et.
- Dört defterde açık, tamamlanmış, sıradaki ve kilitli durakları karşılaştır. Son şehrin bitişi `best` kaydına bağlıdır.
  Harita altlığını ilk ve son şehir açıkken kontrol et. Dar ekranda İstanbul ve Kahramanmaraş adlarını, çok duraklı rotada birbirine yakın işaretleri dene.
  Hızla şehir değiştirince son seçim ve görsel eşleşmeli. Az hareket açıkken içerik ilk karede görünür olmalı.
- Düşüş için Bolu, Gümüşhane, Erzincan ve Hakkari'de asimetrik duvar, diken, kırılan taş, portal ve güvenli platformu ayır.
  Kısa Dash, çapraz Dash, Co-op, ikinci zıplama, uçuş ve süzülüşte yüz, el, ayak ve enerji göstergesini birlikte kontrol et.

## Kayıt ve içerik

Yeni ve ilerlemiş kaydı, misafiri, eşitlenmekte olan hesabı ve çevrimdışı durumu ayır. Testte yerel örnek hesap ve skor kullan. Gerçek hesap oluşturma veya skor gönderme. Formdaki seçili sekme kendisini açan düğmeyle eşleşmeli. Zorunlu bir açıklama yoksa başlığı altta yeniden yazma. Metinleri `lib/ui.en.ts` ile birlikte güncelle.

## Bitti

- `audit-menus.cjs` üç komutu da hatasız koştu (adım ve sayfa hatası 0); çıktı dizini ve baktığın görüntülerin yolları raporda.
- Yeni ekran ya da akış `SCREENS` listesinde; 390 ve 1280 genişlikte, TR ve EN, taşma ve kesik metin yok.
- Dokunmatik denetim (iki parmak, zıplama sonrası Mola) en az bir dikey ve bir yatay telefonda yapıldı ya da "cihazda açık" diye yazıldı.
- Node ölçümü, tarayıcı görüntüsü ve cihazda açık kalan konular ayrı başlıklarda.

## Kaçınılacak Hatalar

- 2026-12-13: zıplamadan hemen sonra Mola'ya dokunma yutuluyordu (belgede art arda `touchend` iptali); zıplama + 200 ms içinde Mola her turda denenir.
- 2026-12-13: iki kare arasında basılıp bırakılan iniş tuşu kaçıyordu (uçurtma, ince platform); Co-op ve Yan Yana Yarış'ta da denenir.
- 2026-12-11: HUD'daki Mola ve Mola'daki Ana Menü yeterince belirgin değildi, belirginleştirildi ("❚❚ Menü", altın çerçeve); ana eylem ilk bakışta bulunur (MEMORY "Oyuncunun öncelikleri").
