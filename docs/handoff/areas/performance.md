# PERFORMANS turu · ayrıntılı notlar (24 Aralık 2026)

Sürüm: d520d68, üretim derlemesi `http://localhost:3200`. Kaynak ağaç yalnız okundu (`git status` temiz).
Bütün yollar bu klasöre göredir: `/tmp/claude-0/s/033278021990/scratchpad/tur/performans/`.

## Puan: 7 / 10

Oyun karesinin kendisi hafif ve dengeli, bellek sızmıyor, zemin önceden hazır. Puanı üç şey düşürüyor:

1. iPhone Düşük Güç Modu'nun 30 karesi "yavaş cihaz" sanılıyor ve görüntü oturum boyunca pikselleşiyor.
2. Menülerde ve Mola'da döngüler hiç durmuyor (ısınma ve pil).
3. Web'de ilk açılışta düğmeler çalışmadan çok önce görünüyor ve ilk dokunuş kayboluyor.

Gerçek iPhone'da hiçbir şey denenmedi. Kare hızı ve ısı için aşağıdaki listeye bakın.

## Ölçüm koşulları

- Makine paylaşılıyordu (4 çekirdek; yük 60'tan 7'ye indi). "Yük altında" yazan süreler şişmiştir.
- Yükten bağımsız ölçüler: iş parçacığı CPU süresi (CDP `threadTicks`), aynı işin en düşük süresi, çağrı sayısı, bayt, sanal saat.
- Tarayıcı yazılımla boyuyor. Gerçek telefonun GPU'su bambaşka davranır; "ms/sn" değerleri ekranlar arası oran için okunmalı.

## Bulgular

### P1 · orta · Düşük Güç Modu'nda görüntü kalıcı olarak bozuluyor
- Deneme: `node dusuk-guc.cjs` (sanal saat, kusursuz 30 Hz, grafik Otomatik, GPU adı "Apple GPU"). İki kez koşuldu, aynı sonuç: `log/guc-30.txt`, `log/guc-30b.txt`.
- 3,8 sn sonra kademe 2 → 1; 5,9 sn sonra "hafif": tuval 2374x1095 (2,60 Mpx) → 1424x657 (0,94 Mpx), ölçek 5 → 3, boyalı karakter kapanıyor.
- 60 Hz'e dönünce 20 sn boyunca ve yeni şehirde (Edirne) geri gelmiyor.
- Görüntü: `img/guc-30-fark.png` (sol ilk hâl, sağ 6 sn sonra: simit arabası ve fener pikselleşiyor, kuşlar ve kıvılcımlar gidiyor).
- Kod: `game/graphics.ts:30-52` (`FramePressure`: ortalama 21 ms üstü = yavaş), `game/render.ts:2050-2057` (yalnız aşağı iner), `tests/perf.test.ts:78` bu davranışı doğru sayıyor.
- WebKit, Düşük Güç Modu'nda rAF'ı bilerek 30 kareye indirir: https://bugs.webkit.org/show_bug.cgi?id=168837 ve https://bugs.webkit.org/show_bug.cgi?id=215745 . Cihazda denenmedi.
- Dikkat: GPU'su yetişmeyen telefon da düzgün 33 ms verir. Yalnız düzgünlüğe bakmak yetmez; sistem temposu boş ekranda (menü, Mola) ölçülmeli.

### P2 · orta · Menülerde ve Mola'da döngüler hiç durmuyor
- `node menu-profil.cjs` → `log/menu-profil.txt`. Ana menüde boşta ana iş parçacığı 142 ms/sn; betiğin payı yalnız 7 ms/sn.
  Kalanı tarayıcının her kareyi baştan geçirmesi: bekleyen herhangi bir `requestAnimationFrame` bunu zorluyor.
- İki döngü var. Yalnız oyun döngüsü (`components/Game.tsx:633`) durunca 140 ms/sn; ikincisi (`components/Game.tsx:1270`, oyun kolu yoklaması) da durunca **12 ms/sn**. Birini durdurmak işe yaramaz.
- `node mola-profil.cjs` → `log/mola-profil.txt`. Mola 327 ms/sn → üç döngü de durunca **3 ms/sn**. Donmuş dünya yeniden çiziliyor (şehirde 5.700-18.400 tuval çağrısı/sn), üstünde tam ekran canlı bulanıklık var (`components/ui.tsx:18`).
- Mola'da arkadaki dünya zaten görünmüyor (`img/isi-14-Mola.jpg`); ilk ve son kare arasında değişen piksel %1,2 (`log/kalan.txt`).

Boşta ekranlar (`log/isi-4.txt`, yük ~10, yazılımla boyama):

| Ekran | dünya çizimi/sn | ana iş parçacığı ms/sn |
|---|---|---|
| Ana menü | 0 | 152 |
| Ana menü, döngüler durmuş | 0 | 14 |
| Ayarlar | 0 | 125 |
| Yol Defteri | 0 | 207 |
| Mağaza | 0 | 227 |
| Karakter | 0 | 246 |
| Skorlar | 9,9 | 359 |
| Mola | 9,7 | 379 |
| Modlar | 13,2 | 390 |
| Bölüm sonu | 14,6 | 398 |
| Şehir kartı | 10,9 | 454 |
| Avrupa Defteri | 16,4 | 462 |
| Oyun, oyuncu duruyor | 17,0 | 467 |
| Oyun, koşuyor | 14,3 | 468 |
| Türkiye Defteri | 21,0 | 572 |

### P3 · orta · Web'de ilk açılış: düğme görünüyor ama çalışmıyor
- `node yavas-ag.cjs <Mbps> <ms>`, yeni oyuncu, boş önbellek, yük ~10:
  - 9 Mbps / 85 ms: düğme 0,7 sn'de görünür, **4,3 sn'de** çalışır (`log/yavas-9b.txt`).
  - 1,6 Mbps / 150 ms: 1,9 sn'de görünür, **17,8 sn'de** çalışır (`log/yavas-1.6b.txt`; tekrarı 17,4).
  - İkisinde de aradaki "Yolculuğa Başla" dokunuşu yok oldu, ekranda bekleme işareti yok (`img/yavas-1.6-once.jpg`).
- İkinci ziyaret, önbellekten, 1,6 Mbps: 1,1 sn görünür, 5,2 sn çalışır (yük altında, `log/yavas-ikinci.txt`).
- Uygulamada dosyalar yereldir, bu bulgu web içindir.

### P4 · düşük · İki ses de kapalıyken ses motoru çalışıyor
- `node ses-cpu.cjs` → `log/ses-kapali.txt`, `log/ses-kapali-2.txt`. Bağlam `running`, 50 ms zamanlayıcı saniyede 20 kez.
- Askıya alınınca CPU 40-57 ms/sn azalıyor (bu makinede bir çekirdeğin %4-6'sı).
- `game/audio.ts:377` askıya alan tek yer sekme gizlenmesi; `:1198` zamanlayıcı.

### P5 · orta · Deponun üç hız betiği yurt dışı şehirlerinde yanlış şehri ölçüyor
- `verify-perf.cjs`, `verify-frames.cjs`: istenen kualalumpur, montreal, tokyo → açılan **sirnak**; çıktı istenen adı ve "OK" yazıyor (`log/hangi2.txt`). `profile-render.cjs` 24 eski yurt dışı şehrini açabiliyor, yenilerde yine sirnak (`log/hangi.txt`).
- Kök neden: `?sehir=` yurt dışı şehirde yalnız ilk dünyayı kurar; "Devam Et" `resumeIdx`'i açar ve o yalnız Türkiye'dir (`components/Game.tsx:581-588`).
- Yani 85 yurt dışı şehri için bu betiklerle alınmış bütün "geçti" sonuçları Şırnak'a ait.
- Düzeltilmiş kopyam: `verify-frames-dogru.cjs` (defterden açar, `world().level.id` denetler).

### P6 · düşük · Ana sayfa 404 sayfasının resimlerini de indiriyor
- `resimler/nevsehir.webp` (248 KB) ve `logo-emblem.png` (82 KB) ana sayfanın HTML'inde `preload`; ana sayfada hiç kullanılmıyor (`log/ana.html`, `log/acilis-ozet.txt`).
- Kaynak: `app/not-found.tsx:9`, `components/SiteHeader.tsx:11`, `components/Logo.tsx:4`. React, `loading="lazy"` olmayan her `<img>` için ön yükleme yazar.
- İkisi engellenince 1,6 Mbps'te çalışır olma 17,4-17,8 → 16,4 sn (`log/yavas-1.6-engelli-1.txt`, `-2.txt`).

### P7 · düşük · Boyalı şehirde hiç çizilmeyen yakın katman kuruluyor
- `node yakin.cjs` → `log/yakin.txt`, `log/yakin-ilk-1.txt`, `log/yakin-ilk-2.txt`. 12 farklı şehirde 20 karede 0 kez çizildi.
- Bedel: en az 21-113 ms, şehre ilk girişte çoğunlukla 36-236 ms tek iş, 2,9 MB tuval (yazılımla boyama, yük altında).
- Kod: `game/render.ts:642-645` kuruyor, `:1907` boyalı şehirde çizmiyor. 166 şehrin hepsinin resmi var.

### P8 · düşük · Hareketli sokak süsleri saniyede 10-12 kez yazılımla baştan boyanıyor (DÜZELDİ, 30 Aralık 2026: ölçü yalnız ilk 12 karede, sonra her 12. karede bir okunur; yeniden ölçülmedi)
- `node susler.cjs …` → `log/susler.txt`. Paris, Londra, Roma, Venedik, Barselona, Amsterdam, Berlin, New York, Nevşehir, Trabzon ve Ankara'da yolun %37-73'ünde ekranda böyle bir süs var.
- En kalabalık yerde 10-24 yenileme/sn; biri en az 0,8-2,3 ms; toplam 26-134 ms/sn (yük altında), 1-3 MB/sn piksel geri okuma. Oyuncu dururken de sürüyor.
- Kod: `game/render.ts:2224-2290` (`prop`, `propShot`), `game/propPaint.ts`.
- En yeni şehirlerde (Kuala Lumpur, Tiflis, Ulan Batur) bu tür süs yok.

### P9 · iyileştirme · Kare başına 170-330 KB çöp
- `node cop.cjs` → `log/cop.txt`: kualalumpur 326 KB/kare (19 MB/sn), ulanbator 250 (15), istanbul 169 (10).
- Başlıca: `drawWaterHD` 19,7 KB (ekranda su yokken de `Path2D` kuruyor, `game/render.ts:8246`), `drawRopesHD` 9,6 (`:9139`), `heroAnim` 6-8.
- Bugün çöp toplama oyun süresinin yalnız %0,8'i (`log/hud.txt`); bu bir pay bırakma işidir.

### P10 · iyileştirme · Açılışta 562 ms süren tek iş
- `log/acilis-iphone-1x-eski.txt`: ana iş parçacığı 1141 ms (dönen oyuncu), 1437 ms (yeni oyuncu); en uzunu 562 ms (sayfanın canlanması ve bütün oyunun bağlanması).
- İlk ekranda 30 JS dosyası 8181 KB ham / 2092 KB gzip iniyor, yüklenen kodun %59'u çalışıyor. Yedek arka plan çizimleri (`art.ts` parçası) 861 KB'ın 70 KB'ını çalıştırıyor.

## İyi çıkanlar

- **Sızıntı yok.** Aynı iki şehre 14 giriş, iki yığın görüntüsü (`log/sizinti.txt`, `log/sizinti-fark.txt`): artışın tamamı sonradan yüklenen 51 kod dosyasının metni ve derlenmiş hâli. Düz nesneler 10 ziyarette 66 KB, kopuk DOM düğümü 201 → 199.
  - 13 farklı şehir, 13 ziyaret (`log/oturum-uzun2.txt`; 18'lik liste süre dolunca kesildi): yığın 16,5 → 31,5 MB, son 7 ziyarette 30,5-31,5 arası. Tuval 60-91 MB arasında gidip geliyor, büyümüyor. ImageBitmap 0.
  - Üç şehre dörder giriş (`log/oturum-yeniden.txt`): tuval belleği düz (51-90 MB).
  - Beş menü turu (`log/oturum-menu.txt`): dinleyici 462, düğüm 755, tuval 215'te sabit.
  - Sesli oturum (`log/oturum-sesli2.txt`): ses düğümü 147-215 arasında, eğilim yok.
- **Şehirler dengeli.** Kare başına betik en az 0,41, ortanca 0,79, en çok 1,42 ms.
- **Zemin yetişiyor.** Dash hızında sabit 60 karede 8 şehirde 4000 px ve 6 şehirde iki ayrı yolda 0 hazır olmayan hücre; 30 ve 20 karede en çok 1 (`log/zemin-dugum.txt`, `log/zemin-hz.txt`). Tarayıcıda, yük altında kualalumpur 3, montreal 1, tiflis 0 (`log/verify-frames-dogru.txt`). Tek hücrenin betik payı en çok 0,87 ms (`log/hucre.txt`).
- **Yeniden doğuş takılmıyor.** 5 şehirde 62 bayrak arası: dönüş karesinde ortanca 0, en çok 23 hücre (`log/donus.txt`).
- **React oyunu yavaşlatmıyor.** Oynarken payı %1,6 (`log/hud.txt`).
- **Sekme gizlenince** Mola açılıyor ve ses askıya alınıyor (`log/kalan.txt`; gizlenme benzetildi).
- Oyun tuvalinde gölge ve bulanıklık süzgeci kullanılmıyor (166 şehirde 0).

## Kare başına işe göre en ağır on şehir

Node'da, 8 yerin ortalaması, tekrarların en düşüğü. Boyama bedelini ve canlı süsleri içermez.

| # | Şehir | ort. ms | en ağır yer ms | çizim çağrısı ort./en çok | tuval MB |
|---|---|---|---|---|---|
| 1 | Tiflis | 1,42 | 1,73 | 544 / 757 | 86,5 |
| 2 | Ulan Batur | 1,31 | 1,97 | 537 / 739 | 88,3 |
| 3 | Napoli | 1,25 | 1,92 | 502 / 765 | 82,3 |
| 4 | Kanazawa | 1,17 | 1,71 | 538 / 909 | 101,9 |
| 5 | Petra | 1,16 | 1,82 | 438 / 654 | 79,1 |
| 6 | Katmandu | 1,16 | 1,48 | 424 / 766 | 75,5 |
| 7 | Toronto | 1,14 | 1,89 | 536 / 688 | 86,6 |
| 8 | Kuala Lumpur | 1,11 | 1,27 | 592 / 806 | 85,7 |
| 9 | Stokholm | 1,10 | 1,57 | 506 / 864 | 85,3 |
| 10 | Montevideo | 1,09 | 1,48 | 553 / 701 | 72,6 |

Dublin iki koşuda ilk üçe girip beşinci tekrarda 1,03'e indi; sıradaki farklar ölçüm gürültüsüne yakındır.
Çizim çağrısına göre en kalabalık: Afyon 841, Chongqing 721, Cenevre 683, Siem Reap 679, Iğdır 672.
Oyun içinde en çok tuval belleği (çöp toplanmadan): Chongqing 132, Panama 126, Yogyakarta 120, Napoli 116 MB (`log/oturum-oyun.txt`).

## İnen veri

| | dosya | ham | gzip |
|---|---|---|---|
| JS (ilk ekran) | 30 | 8181 KB | 2092 KB |
| CSS | 3 | 358 KB | 65 KB |
| Yazı tipi | 4 | 83 KB | 83 KB |
| Resim (ilk ekran) | 13-17 | | 990-1343 KB |

İlk oyuna girerken ek inen 1 KB (hepsi boşta önceden iniyor). Yeni şehir başına bir manzara resmi: ortanca 99 KB, en çok 512 KB (Eskişehir).

## Denenmeyen ya da sonuç vermeyen

- Mutlak kare hızı: makine dolu ve boyama yazılımla, ölçülmedi. `verify-perf.cjs` bu yüzden koşulmadı.
- Önerilen düzeltmelerin hiçbiri kodda denenmedi; P6'nın kazancı istek engellenerek, P2'ninki döngüler durdurularak ölçüldü.
- Mağaza, Defter ve öteki alt ekranların döngüleri tek tek ayrılmadı.
- Android ve eski iPhone denenmedi.

## Ana oturuma notlar

- Alan dışı: kayıtta `best[<şehir>].items` dizi değil sayı olursa uygulama açılışta çöküyor ("s.items.filter is not a function").
- Hafızaya değer olabilir (kaynağı bu turun ölçümleri): hız betikleri yurt dışı şehirlerinde Şırnak'ı ölçüyor; menü yükü betikten değil bekleyen rAF'tan geliyor, iki döngü birlikte durmalı.
- Hafızadan kullanılan tek bilgi: yanıtların Türkçe yazılması tercihi.
