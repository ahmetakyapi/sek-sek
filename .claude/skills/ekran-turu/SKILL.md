---
name: ekran-turu
description: Sek-Sek menülerini, mobil dokunmatik oynanışı ve masaüstü klavye akışını denetler. Tasarım, metin, animasyon, yerleşim, mağaza, mod veya oyun göstergesi değiştiğinde kullan.
---

# Sek-Sek ekran turu

Önce `CLAUDE.md`, `.claude/memory/MEMORY.md` ve ilgili konu kurallarını oku. Tarayıcı çalıştırma iznini o oturumun talimatlarından belirle. İzin yoksa görüntü adımlarını çalıştırma. Hangi ekranların yalnız kod üzerinden incelendiğini raporla.

## Görsel denetim

1. `scripts/audit-menus.cjs` içindeki `SCREENS` ve `SIZES` tanımlarını kontrol et. Yeni ekrana, gerçek düğme veya sekme adlarını izleyen bir senaryo ekle. `?debug` sürüm notunu bastırır. Yeni yolcu kutlaması için ayrıca `heroSeen` kullanılır.
2. İzin varsa yerel sunucuyu aç. Playwright bu projede harici bir test aracıdır. Çıktıyı depo dışında tut. Aşağıdaki örneklerde portu yerel sunucuya uyarla.

```sh
PORT=3100 REFLOW=1 SHOT_SIZE=masaustu,dikey,yatay node scripts/audit-menus.cjs --goster /tmp/sek-tur
PORT=3100 SIZE=dikey,yatay ONLY='=ana-menu,hesap,=mola,=sehir-karti' node scripts/audit-menus.cjs --goster /tmp/sek-dokunma
```

3. İlk komut her akışı tek kez açıp altı boyuta getirir. Dokunmatik algısı ve koşullu adımlar başlangıç boyuna göre kurulur. Bu yüzden ikinci komutla telefonu doğrudan aç. `ONLY` virgülle ayrılmış kısmi adları kabul eder. Başına eşittir işareti koyarsan yalnız tam ad eşleşir.
4. Önce adım ve sayfa hatalarını gider. Görüntüden doğru ekrana gelindiğini kontrol et. Ardından panel taşmasını, kesilen metni, dar ekranda kilit açıklamasını ve kendi içinde kaydırılabilen son satırı denetle. Ekran boyu değişince odak veya seçim kaybolmamalı. İngilizce ve Türkçe uzun adları da incele.
5. Oyunda en az bir dikey ve bir yatay telefonda iki parmakla yön, zıplama ve Dash'i dene. Parmağı düğmeler arasında kaydır, sonra dokunmayı iptal et. Zıplamadan hemen sonra (200 ms içinde) Mola'yı aç ve devam et. Menü, süre ve hedef birlikte okunmalı. Masaüstünde Tab, oklar, Enter, Esc ve yeniden atanmış tuşlarla aynı akışa bak.
6. `prefers-reduced-motion` ile ana eylem, saldırı işareti ve seçili durum görünür kalmalı. Performans ölçümünü üretim derlemesinde, ekran turu ve çözücüler bittikten sonra `scripts/verify-perf.cjs` ile yap. Kare sürelerini, koşulan cihaz profilini ve açık kalan denetimleri kaydet.

## Harita ve hareket kontrolü

- Yolcu galerisinde kilitli ve açık kartı, kıyafet önizlemesini ve PNG dışa aktarımını dene. Yedi yolcunun kapaklarını, tüm tam boy çizimlerde şeffaf payı, rehber ve zanaatkârın defter portresini kontrol et. Telefon paylaşımı iptal edildiğinde dosya indirme de başlamamalı.
- Şehir manzarası değiştiyse küçük kartları yenile. Dikeyde odak noktası, şehir seçimi, arka plan, kapak ve skor kartı aynı durağa ait olmalı.
- Dört defterde açık, tamamlanmış, sıradaki ve kilitli durakları karşılaştır. Son şehrin bitişi `best` kaydına bağlıdır.
  Harita altlığını ilk ve son şehir açıkken kontrol et. Dar ekranda İstanbul ve Kahramanmaraş adlarını, çok duraklı rotada birbirine yakın işaretleri dene.
  Hızla şehir değiştirince son seçim ve görsel eşleşmeli. Az hareket açıkken içerik ilk karede görünür olmalı.
- Düşüş için Bolu, Gümüşhane, Erzincan ve Hakkari'de asimetrik duvar, diken, kırılan taş, portal ve güvenli platformu ayır.
  Kısa Dash, çapraz Dash, Co-op, ikinci zıplama, uçuş ve süzülüşte yüz, el, ayak ve enerji göstergesini birlikte kontrol et.
- Tarayıcı çalıştırılamıyorsa gerçek `World` ve `Renderer` ile yerel Canvas üzerinden oyun karelerini inceleyebilirsin.
  Böyle bir ölçüm HTML ve dokunmatik denetimlerin ya da tarayıcı kare süresinin yerine geçmez.

## Kayıt ve içerik

Yeni ve ilerlemiş kaydı, misafiri, eşitlenmekte olan hesabı ve çevrimdışı durumu ayır. Testte yerel örnek hesap ve skor kullan. Gerçek hesap oluşturma veya skor gönderme. Formdaki seçili sekme kendisini açan düğmeyle eşleşmeli. Zorunlu bir açıklama yoksa başlığı altta yeniden yazma. Metinleri `lib/ui.en.ts` ile birlikte güncelle.
