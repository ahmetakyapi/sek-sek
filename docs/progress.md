# İlerleme: Sek-Sek’i 10 Üzerinden 10’a Taşıma

Tek ilerleme dosyası. Kapsam: beş defterin bütün şehirleri (81 il, Avrupa, Amerika, Asya), bütün mekanikler, düşmanlar ve ekranlar.
Sıra (kullanıcı, 24 Aralık 2026): önce en son eklenen şehirler, sonra geriye doğru; 81 il en sonda.

- **Puan** ekranda oynatılan kareler ve ölçüm okunarak verilir; `-` henüz bakılmadı demektir, geçti demek değildir.
- **Kanıt** harfleri doğrulama zincirinin adımlarıdır: **L** bölüm çözülür, **Y** her bayraktan yeniden doğulur, **B** boss geçilir,
  **E** her şeye erişilir, **T** zayıf oyuncu her şeyi toplar, **D** düşmanlar açıkken geçilir, **O** gerçek oyunda baştan sona oynatıldı.
- Ölçü sütunları ve listeler `npx tsx scripts/report-card.ts --yaz` ile tazelenir; puan, kanıt ve not elle yazılır ve korunur.
- Bitiş ölçütü: her şehir bitirilebilir · her alan kanıtla en az 9,5 · kritik ve orta hata yok · art arda iki tam tur yeni önemli sorun çıkarmaz.

## 1. Alan Puanları

Puanlar Tur 1 ajanlarının raporlarındandır; "Şimdi" ancak düzeltme yeniden ölçülünce yazılır (- : yeniden ölçülmedi).

| Alan | Başlangıç (24 Aralık 2026) | Şimdi | Kanıt |
|---|---|---|---|
| Oynanış hissi | 8,3 | 9,1 | `docs/handoff/areas/feel.md` |
| Bölüm tasarımı ve zorluk eğrisi | puan verilmedi | - | `docs/handoff/areas/difficulty.md` |
| Şehir kimliği ve metin | şehir başına 7-10 | - | `docs/handoff/metin/` |
| Düşman, engel ve boss | 6,5 | - | `docs/handoff/areas/enemies.md` |
| İlerleme ve kayıt | 6,5 | 7,5 | `docs/handoff/areas/save.md` |
| Dokunmatik ve ekran uyumu | 7,3 | 8,7 | `docs/handoff/areas/screen.md` |
| Ses ve geri bildirim | 6,5 | 8 | `docs/handoff/areas/audio.md` |
| Arayüz ve ilk açılış | 6,5 | 8 | `docs/handoff/areas/interface.md` |
| Performans | 7 | 7,5 | `docs/handoff/areas/performance.md` |
| Bilerek bozma (8 şehir) | 8 | 8,9 | `docs/handoff/areas/breaking.md` |
| App Store hazırlığı | 6 | 7 | `docs/handoff/areas/shop.md` |

## 2. Açık Sorunlar

Öncelik sırasıyla `docs/roadmap.md` "Kaldığımız yer" bölümünde; burada yinelenmez.

## 3. Tur Günlüğü

**UX turu (30 Aralık 2026).** Oyunu ilk kez gören hakem on beş sürtünme buldu; on ikisi düzeltildi, biri (düğmenin tehlikeyi örtmesi) düğme yerleştirme ayarıyla oyuncuya
bırakıldı, ikisi (ilk açılışta hikâye, konuşma balonunun kalması) olduğu gibi bırakıldı. Denetim: menüler dört boyda, TR ve EN.

**Tur 1 (24 Aralık 2026, d520d68 üstünde).** Yapılanlar: yarım kalan koşu son bayraktan sürer (`lib/pausedRun.ts`) · iPhone'da kesintiden sonra ses geri gelir,
boss vuruşu hoparlörde duyulur, efektler müziğin tonuna oturur · 859 şehir insanı adına ve işine uyar (`game/folk.ts`) · 2.600'den fazla metin ve bilgi düzeltmesi ·
Krakov'un son perdesi · iOS gizlilik bildirimi, fotoğraf izni, iOS 16.4 hedefi · yenilikler ve künye ekranı.
Haritalar: 166 şehirden yalnız Krakov değişti (`cityVersion` karşılaştırması), yalnız o yeniden doğrulandı.

**Tur 1 düzeltmeleri (25 Aralık 2026, 8396f82 üstünde).** Alan puanları yeniden ölçülünce yazılır. Yapılanlar: bayrakta doğar doğmaz ölme döngüsü (düşman doğuş
yerine 2,5 karodan çok yaklaşmaz) · ölünce dokunuşla hemen dönüş · iki parmağın her basışı sayılır, 3-2-1'de konan parmak kaybolmaz · dash son basılan yöne gider ·
telefonda boss ve uzun tabela tuşların altında kalmaz · kenarda bakınca aşağısı görünür · bütün defterlerin hatırası, pulu ve boss'u sayılır · Rahat Mod rekoru ezmez ·
bozuk kayıt saklanır, yazılamayan kayıt söylenir · hesapta yeni şifre · tarayıcının geri düğmesi Mola'yı açar · "Baştan Başla" ve çift dokunuş sorulmadan silmez ·
günlük hak yola çıkınca harcanır · ilk açılış cihazın dilinde · Düşük Güç Modu görüntüyü bozmaz. Haritalar ve `PHYS` değişmedi.

**Tur 1 düzeltmeleri, ikinci paket (25 Aralık 2026, 348de11 üstünde).** Alçak tavanda baş taşa girmez (Nevşehir'de üç yerde en çok 2,8 px; önce 17 px) · boss saldırmadan önce kısa bir
işaret sesi verir, boş köşesi yakmaz, uzakta biten toslamadan sonra daha uzun yorulur · menüde boş döngü durdu (yaklaşık 150 yerine 20 ms/sn), Mola'daki sürekli döngüler
sayaca alındı · Co-op'ta oyun kolu "Hazırım" der ve molayı kapatır (ekranda denenmedi) · Kullanım Koşulları ve Destek sayfaları · parmakla oynarken odak çerçevesi çizilmez ·
telefonda Co-op önerilmez · İstanbul tabelası klavye tuşu söylemez. Haritalar ve `PHYS` değişmedi.
Kanıt: tip denetimi temiz · etkilenen 60 test dosyası, 1.948 test geçti (13 çözücü testi yük altında süreye takıldı, uzun süreyle yeniden koşunca geçti) · üretim derlemesi geçti ·
`bossbot` Bayburt, Ağrı, Meksiko, Jaipur, Roma, Kocaeli OK (öbür boss'lar yeniden koşulmadı, kullanıcı kararı) · menü denetimi: taşma 0. Üretimde `NEXT_PUBLIC_CONTACT_EMAIL` boş:
destek sayfası herkese açık GitHub sayfasına yolluyor, App Store'dan önce e-posta girilmeli.

**Tur 1 düzeltmeleri, üçüncü paket (25 Aralık 2026, 74ec45e üstünde).** Yavaş ağda ana düğmeye erken dokunuş kaybolmaz (kod 6 sn geciktirilerek denendi: düğme bekler, oyun kendiliğinden açılır) ·
ağ yokken Topluluk Haritaları "Yüklenemedi, Yeniden Dene" der, Paylaş'ta kırık resim yok · telefonda zafer ekranında yolcu dans eder · hız betikleri istenen şehri açar,
açamazsa düşer (85 yurt dışı şehri için eski sonuçlar Şırnak'ı ölçmüştü, geçersiz) · öbür sayfaların resimleri ana sayfada indirilmez.

**Dördüncü paket (25 Aralık 2026).** Yatay telefonda Şehirler başlığında dört süzgeç; şehir kartında hatıra, pul, nazar ve boss durumu (874 ve 667 px genişlikte bakıldı) ·
efekt ve müzik kapalıyken ses motoru durur, biri açılınca döner (tarayıcıda bağlam durumu ölçüldü) · resimli şehirde hiç çizilmeyen katmanlar kurulmaz · Defter'in Şehirler sekmesi yatayda taşmaz.

**On yeni şehir (25 Aralık 2026).** Oslo, Valletta, Bern, Karlovy Vary, Guanajuato, Ushuaia, San José, Agra, Harbin, Chiang Mai; her biri kendi mekaniğiyle (`game/wonders.ts`).
Altı adım (çözücü, yeniden doğuş, boss, erişim, eşya, düşman) onunda da geçti; düşman adımı onunda da son sürümde üç tohumla koşuldu (bir parçada en çok 2 ölüm).
Düşman botu düzeldi: izini kaybedince kısa yolda dönüp durmak yerine sıradaki bayrağa yol arar. Yanında: raylı, toplu ve kancalı şehirde gerçek hayalet reddedilmez · eş boyayı da alır · bir yanı açık dikende kızıl perde yok ·
menüde "Yol Defteri" ve "Hakkında" ekranla aynı adı taşır. Eski şehirlerin haritaları ve `PHYS` değişmedi.

**Yedinci paket (26 Aralık 2026, d19e9de üstünde).** Uçurum kenarında dip işareti: yatay telefonda 745 derin kenarın 744'ünde dibi görünür ya da işaretli (kalan: Guanajuato 67,9) ·
674 tabela kısaldı (ortalama 17 söz) · düşmansız 35 şehre 3-4'er düşman (final düşmanı olan Guanajuato dışında) · 23 zayıf şehirde kopya ya da boş parça yenilendi:
San Francisco, Semerkant, Meksiko, Rio, Aksaray, Bolu, Tokat, Karabük, Denizli, Yozgat, Kırşehir, Uşak, Osmaniye, Çankırı, Yalova, Sakarya, Şırnak, Siirt, Hakkâri, Muş, Bitlis, Iğdır, Ordu.
Haritası değişen şehrin `cityVersion`'ı değişir: rekoru, hatırası ve sıralaması yerinde kalır; kartta "Yenilendi" rozeti çıkar, eski hayalet gösterilmez (`.claude/rules/server.md` "Harita sürümü"). `PHYS` değişmedi.
Kanıt: 23 şehirde LEVELS, RESPAWN, REACH, ITEMS geçti; boss'lara dokunulmadı, BOSS yinelenmedi · bu 23 şehirde ENEMIES baştan sona geçti (tohum 7, parçada en çok 1 ölüm) ·
düşman eklenen öbür şehirlerde yalnız düşmanlı parçalar oynandı (`--dusmanli`, tohum 7, hepsi geçti; Kito'nun 4. parçasında bot tohum 7'de düşmansızken de takılıyor, 19 ve 31'de ölümsüz geçti) ·
bütün testler (88 dosya, 2.371) ve üretim derlemesi geçti. Gerçek iPhone'da hiçbiri denenmedi. İnceleme iki önemli kusur buldu, ikisi de düzeldi: dip işareti hafıza taşının sahtesini
gösteriyordu (Dunhuang, Kanazawa) ve hızlı düşman kipi devriyeyi saymıyordu. Bir şehirde yürüyen, sıçrayan ve toslayan artık hep ayrı hayvan (`tests/enemies.test.ts`).

**Tur 2, ilk paket (26 Aralık 2026, a837210 üstünde).** Kamera adımı kesirli ve düz, harekette görüntü bulanmaz; Düşük Güç Modu'nda düşen kalite geri gelir · Yolda Neler Değişti
vitrini (on mekaniğin klibi, sahne klip oranında) · şehir kartında bütün boss portresi, Başla ile yolcular arasında boşluk · yolu yenilenen dünya şehri notta ve defter kartında
"Yenilendi" der, ara süreler yeni yoldan yazılır · "Baştan Başla" iki basış ister · yavaş ağda EN ziyaretçi boş ekran yerine menünün kutularını görür · Agra nilüferinin çizim hatası.
Denetçi puanları (düzeltmeden önce ölçüldü): ses 8 · performans 7,5 · kayıt 7,5 · arayüz 8 · mağaza 7. His 9,1 · dokunmatik 8,7 · bozma 8,9 (176 şehirde 3.996 yarım koşu kaydı doğru döndü).
Co-op ve Düello'da tarayıcının geri düğmesi önce Mola'yı açar. Haritalar ve `PHYS` değişmedi.
Gerçek cihazda denenmedi: 120 Hz ekranda kamera ve netlik hissi, Düşük Güç Modu.

**Elle oynama, tur 1 (26-27 Aralık 2026, d029c56 üstünde; `scripts/hand-play.mjs`).** Kareye bakıp tuşa basan taze oyuncular; harita ve kaynak onlara kapalı. Komut en çok 1200 ms sürer, 200 ms'de bir kare alınır, her tuş 200 ms geç işler.

| Şehir | Oyuncu, ekran | Sonuç | Yön · Okunurluk · Çeşit · Söz · İşçilik · Adillik · Anladım · Boss · Yeniden |
|---|---|---|---|
| Atina | Yeni, 956x440 | bitti, 3:27, 4 ölüm | 9 · 7 · 7 · 8 · 8 · 7 · 9 · 8 · 8 (ilk açılış 8) |
| Oslo | Gezgin, 844x390 | bitti, 4:25, 7 ölüm | 8 · 5 · 9 · 6 · 7 · 7 · 9 · 7 · 8 |
| San José | Usta, 956x440 | bitti, 4:59, 14 ölüm | 8 · 6 · 9 · 8 · 7 · 8 · 9 · 7 · 8 |
| Kyoto | Dağınık, 390x664 | bitti, 3:24, 4 ölüm | 8 · 6 · 7 · 7 · 6 · 7 · 8 · 8 · 7 |
| Oslo (düzeltilmiş, taze hakem) | Gezgin, 844x390 | bitti, 5:12, 6 ölüm | 9 · 7 · 8 · 8 · 7 · 7 · 9 · 8 · 8 |
| Paris | Yeni, 1280x720 klavye | bitti, 3:27, 1 ölüm | 9 · 8 · 8 · 7 · 7 · 9 · 8 · 8 · 8 |
| Valletta | Dağınık, 390x664 | **bitmedi**: Büyük Liman'da 8 ölüm, boss görülmedi | 7 · 5 · 8 · 7 · 8 · 4 · 9 · - · 5 |
| Guanajuato | Gezgin, 844x390 | bitti, 6:50, 7 boss ölümü, 1 bayrağa dönüş | 9 · 7 · 9 · 9 · 7 · 7 · 9 · 7 · 8 |
| Harbin | Usta, 956x440 | bitti, 4:21, 6 ölüm | 8 · 7 · 7 · 8 · 7 · 7 · 9 · 8 · 7 |
| Valletta (düzeltilmiş, taze) | Dağınık, 390x664 | bitti, 4:12, 4 ölüm | 8 · 6 · 9 · 6 · 7 · 7 · 9 · 8 · 8 |
| Chiang Mai | Usta, 956x440 | bitti, 5:45, 4 ölüm | 8 · 7 · 7 · 8 · 7 · 9 · 9 · 8 · 8 |
| Ushuaia | Gezgin, 844x390 | bitti, 7:47, 11 ölüm | 7 · 6 · 9 · 8 · 7 · 6 · 9 · 8 · 7 |
| Bern | Yeni, 844x390 | **bitmedi**: saat kulesinde 8 ölüm, boss görülmedi | 8 · 5 · 9 · 8 · 8 · 5 · 9 · - · 5 |
| Bern (düzeltilmiş, taze) | Yeni, 844x390 | bitti, 10:03, 24 ölüm, 3/3 hatıra, pul ve nazar | 7 · 6 · 9 · 7 · 8 · 6 · 9 · 7 · 7 |
| Agra | Gezgin, 956x440 | bitti, 4:07, 0 ölüm, 3/3 hatıra, pul ve nazar | 8 · 7 · 9 · 8 · 7 · 8 · 9 · 8 · 8 |
| Karlovy Vary | Dağınık, 390x664 dikey | bitti, 4:42, 6 ölüm, 3/3 hatıra, pul ve nazar | 8 · 6 · 9 · 7 · 8 · 7 · 9 · 8 · 7 |
| Karlovy Vary (düzeltilmiş, taze) | Yeni, 844x390 | bitti, 4:12, 6 ölüm, 3/3 hatıra, pul ve nazar | 8 · 7 · 9 · 7 · 9 · 6 · 9 · 9 · 8 |
| San Francisco | Usta, 1280x720 klavye | bitti, 3:22, 5 ölüm, 3/3 hatıra, pul ve nazar | 9 · 7 · 6 · 7 · 7 · 7 · 6 · 8 · 7 |
| Kuala Lumpur | Gezgin, 844x390 | **bitmedi**: Vinç Halatı'nda 8 ölüm, boss görülmedi | 8 · 6 · 9 · 8 · 8 · 4 · 7 · - · 6 |
| Montreal | Dağınık, 390x664 dikey | bitti, 5:24, 4 ölüm, 2/3 hatıra, pul ve nazar | 8 · 6 · 9 · 8 · 8 · 7 · 9 · 9 · 8 |
| Kuala Lumpur (düzeltilmiş, taze) | Yeni, 956x440 | bitti, 7:41, 15 ölüm, 3/3 hatıra, pul ve nazar, boss ilk denemede | 8 · 6 · 9 · 8 · 8 · 5 · 9 · 9 · 7 |
| Kuala Lumpur (yayındaki sürüm, taze) | Dağınık, 844x390 | bitti, 4:37, 9 ölüm, 3/3 hatıra, pul ve nazar, boss'ta ölüm yok | 9 · 6 · 10 · 8 · 8 · 6 · 9 · 8 · 8 |
| Tiflis | Usta, 1280x720 klavye | bitti, 7:38, 19 ölüm (7'si boss, 5'i balkonlar), 3/3 hatıra, pul ve nazar | 8 · 7 · 9 · 8 · 7 · 6 · 8 · 8 · 7 |
| Panama | Gezgin, 390x664 dik | bitmedi: ilk bayraktan önce 8 ölüm (5'i ritim çukuru, 3'ü iguana) | yalnız ilk parça: Yön 8, Okunurluk 6, Söz 7, İşçilik 7, Adillik 5, Anladım 6, İstek 4 |
| Panama (ilk düzeltmeden sonra, taze) | Gezgin, 390x664 dik | bitti, 7:56, 8 ölüm, 3/3 hatıra, pul ve nazar, boss ilk denemede | 7 · 6 · 9 · 9 · 7 · 6 · 8 · 8 · 7 |
| Yogyakarta | Yeni, 956x440 | bitti, 5:56, 8 ölüm (4'ü Gölge Oyunu, 2'si boss), 3/3 hatıra, pul ve nazar | 8 · 6 · 9 · 8 · 8 · 7 · 9 · 8 · 7 |
| Yogyakarta (düzeltilmiş, taze) | Gezgin, 956x440 | bitti, 4:32, 5 ölüm, 3/3 hatıra, pul ve nazar, boss ilk denemede | 9 · 7 · 9 · 7 · 8 · 8 · 9 · 8 · 8 |
| Nara | Gezgin, 956x440 | bitmedi, Wakakusa'nın ilk hamurunda 8 ölüm; 4:29, 14 ölüm, 3/3 hatıra, pul (düzeltildi) | 7 · 5 · 8 · 5 · 7 · 3 · 8 · – · 4 |
| Nara (ikinci) | Gezgin, 956x440 | bitmedi, meydanın hamurunda 8 ölüm; 5:58, 20 ölüm, 3/3 hatıra, pul, nazar (düzeltildi, yeniden oynanacak) | 8 · 6 · 9 · 6 · 7 · 5 · 9 · – · 6 |
| Nara (düzeltilmiş, taze) | Gezgin, 956x440 | bitti 5:27.9, 10 ölüm, boss 3. denemede, 3/3 hatıra, pul, nazar | 8 · 7 · 9 · 7 · 7 · 7 · 9 · 8 · 7 |
| Paro | Gezgin, 956x440 | bitti 7:25.8, 10 ölüm, boss'ta 0, 3/3 nişan, pul, nazar | 8 · 7 · 9 · 7 · 7 · 7 · 9 · 8 · 7 |
| Albuquerque | Gezgin, 956x440 | bitti 6:00.7, 10 ölüm (1'i boss), 3/3 ristra, pul, nazar | 8 · 7 · 9 · 8 · 8 · 7 · 7 · 8 · 8 |
| Bogotá | Gezgin, 956x440 | bitti 6:37.1, 8 ölüm, 3/3 sal, pul, nazar | 9 · 7 · 8 · 9 · 7 · 7 · 9 · 9 · 8 |
| Mérida | Gezgin, 956x440 | bitti 5:51.3, 9 ölüm, boss ilk denemede, 3/3 hatıra, pul, nazar | 9 · 7 · 9 · 7 · 8 · 7 · 5 · 8 · 8 |
| Mostar | Gezgin, 956x440 | bitti 5:27, 7 ölüm, madalyaya 37 sn kala | 8 · 6 · 9 · 9 · 7 · 6 · 9 · 8 · 8 |
| Brugge | Gezgin, 956x440 | bitti 6:20, 12 ölüm (4'ü terazide), pul ve nazar kaçtı | 8 · 7 · 9 · 9 · 7 · 6 · 9 · 8 · 8 |
| Selanik | Gezgin, 956x440 | bitti 7:18.3, 20 ölüm (14'ü iki kulede), 3/3 hatıra, nazar | 7 · 6 · 9 · 8 · 7 · 6 · 9 · 8 · 7 |
| Şiraz | Gezgin, 956x440 | bitti, 8:27, 13 ölüm, 3/3 hatıra, pul ve nazar, boss 4. denemede | 8 · 7 · 9 · 8 · 8 · 7 · 9 · 8 · 8 |
| Mumbai | Gezgin, 956x440 | bitti, 5:39, 13 ölüm (4'ü kendi hatam dedi), 3/3 hatıra, pul ve nazar, boss 3. denemede | 8 · 7 · 9 · 8 · 7 · 6 · 9 · 9 · 8 |

İlk dört satır düzeltmeden **önceki** sürümündür. Hakemin bulduğu altı kusur da düzeldi (geri gelen balon, meydan bayrağı, çarktan sonra bayrak, geç kalan çark ipucu, Akerselva'nın son boşluğu, raya uymayan ölüm ipucu); yeniden oynanmadı. En sık kusur okunurluk: kart, ipucu ve balon dört şehirde de yolu örttü.
Düzelen (ortak kod): kart ve ipucu yatayda üst sırada, kısa söz · kişi sözü yürüyünce kaybolmaz, sayfalanır · boss'un omzuna inen basış sayılır · iniş dalgası sürerken "Dalgayı Atla!" ·
ray ucunda geç zıplama payı · yüksek ve dar yerde yolcu göstergenin altına girmez · düşman ilk görülünce nasıl geçileceği söylenir · kuyuya düşerken "Tırman" denmez · boss adı ve sözü dikeyde okunur ·
yurt dışı şehrinden "Şehirler" kendi defterini açar · "Bayraktan Sür" kesilmez, menü yarım koşuyu söyler · karakter ekranında asıl düğme altın.
Guanajuato'nun boss bulguları ortak kodda düzeldi (bütün defterler): seni izleyen halka kesik çizgili, kilitlenince dolu ve oklu · havada top varken "Şimdi Bas!" yerine "Topa Dikkat!" ·
atıştan uzağa kaçana yorgunluk yetişecek kadar uzar (en çok 1,2 sn) · boss ayılırken "Uyandı, Çekil!" der ve gövdesi yarım saniye yakmaz · Atış kartı düz gelen topu da söyler. Yeniden oynanmadı.
Valletta ikinci tur: "St. Elmo" artık bölünmüyor (58 söz) · namluda ve devrilen sütunun yanında yanlış ipucu çıkmıyor · kapan, çekim ve namlu kartları ekranda görülenle aynı şeyi söylüyor. Açık: dikeyde balonlar namluyu örtüyor, St. John's'un ikinci topunun hedefi ekran dışında.
Harbin: blok bulmacası ile ok bacası arasına bayrak · ikinci sıçramanın işareti 0,7 sn · büyük yazı sürerken boss sözü bekler · nefes uyarısı sudan çıkınca kalkar · "CHIANG MAI" doğru yazılır. Açık: altı parçanın sonu aynı (blok, dash, üç karoluk baca).
Ushuaia: yoldan kalan rüzgâr boss uyanınca diner · yarı can çatlağının işareti dikenin çıkacağı yerin tamamını boyar (küçük halkayı tehlikenin hepsi sanıp ölmüştü; bütün boss'larda) · sarkaç atlayışına yarım karo pay · Tadeo yolu doğru söyler.
İpuçları artık horozun üç hâlini, karşı damın uzaklığını ve buzlu suyu söyler (30 Aralık 2026). Açık: beyaz rüzgâr çizgileri yoruyor. Yeniden oynanmadı.
Bern: saat kulesinin ilk iki taşının altı dikensiz, ipucu dash'i söyler, nazar taşı tavan olmaktan çıktı · tabela okurken vuran okun önüne duvar · Gül Kemeri koridorundan sonra bayrak, sincap koridora giremez.
Açık: Son Baca'da uygun an seyrek, zaman bölgesinin sınırı belli değil.
Chiang Mai: kenarına değilen fener 0,9 sn bekler, üstüne basılınca kalkar (dört kez yolcusuz kaçmıştı). Açık: 2, 4 ve 6. parçaların sonu aynı, alevsiz kalana "geri dön" diyen yok, çanın açtığı kapı ekran dışında. Yeniden oynanmadı.
Paket incelemesi (kodu yazmayan ajan): Bern'in altıncı parçasında bir satır bir karakter kısaydı, gerisi sola kaymıştı; `tests/roadRows.test.ts` artık yakalar · dönen tekne ve tramvaya karşıdan binen durağa döner, durak yanından binen ileri gider · Chicago büyük harfte noktasız.
Bern ikinci oynayış: saat kulesinde ölüm kalmadı, boss görüldü ve yenildi. Düzelen: iki bacanın tabelası ve ipucu girmenin gerçek anını söyler (yüzler açıkken), duran saatte "bekle" demez, geride kalan bacaya ok çıkmaz ·
halat kartı "ayağına varırken" der · ikizler varken kalp ve söz ortadaki sahtenin üstünde durmaz · yatay telefonda madalya hedefi kesilmez · "Bayrağa Dokun" yalnız bayrak ekrandayken. Harita değişmedi, yeniden oynanmadı.
Açık: Lauben'in üç taş çifti hep baştan (6 ölüm), mahzen oku fıçının önünde kayboluyor, Nydegg'de boş bekleme, çiçekli balkon basılacak gibi, "Bern" diyen menünün İstanbul açması yalnız test kipinde (`?debug`).
Agra: yüzen gövde duvara girmiyor (ortak çizim; Harbin ve Chiang Mai'de de görülmüştü) · "Uyandı, Çekil!" kutlama yazısının altında kalmaz · Adalet Zinciri'nin tabelası çan yerine kapıyı ve ikizi söyler · gölge hamlesinde boss 84 px yüksekte durur (135'ti), göstergenin ardına girmez (Agra, Dublin, Montreal, Yogyakarta; boss botu dördünde de geçti; kadrajı yükseltmek denendi, yolcu tuşların altında kaldığı için elendi) · madalyaya kalan süre, bitiş süresi gibi kesilerek yazılır.
Açık: terazinin pulu için aynı tırmanış ikinci kez, Büyük Kapı'nın çatlak tavanı üstündeki dikeni göstermiyor, konuşma sürerken madalya süresi işliyor.
Karlovy Vary: üçlü atışın halkaları mermiler havadayken de durur ve açık hatla koyu zeminde seçilir (bütün boss'lar; eskiden atış anında siliniyordu) · Vřídlo'nun kaynar suyu kızıl çizilir, tabelası suya değmemeyi söyler · üst üste diken cam levhalı billur perde olarak okunur · balonun yanında düşene "kenara kadar koş" denmez, balon anlatılır · dikey sonuç ekranında hatıranın adı kesilmez.
Açık: nefes bacasının tepesinde çıkış (4 kez dibe), konuşma kutusu balonu ve vanayı örtüyor, vananın etkisi görünmüyor, balon tavana giriyor, ızgara çıkışında patlat ve dash öğretilmiyor. İstek: gayzer yolcuyu gerçekten fırlatsın.
Yayınlandı (`1ee78ba`). Agra 224,20'deki "alçak tavanlı çukur" uyarısı yanlış alarmdı (30 Aralık 2026): orası ters yerçekimi bölgesi, tavandan yürünür; denetim artık ayırt eder, harita aynı.
San Francisco: pagodanın çıkışına bayrak (dört sınav tek bayrağa bağlıydı) · ritim taşlarından önce başa çarpan çıkıntı kısaldı · ilk tahta bir karo yakın · ikinci somun Lombard'ın sözünü açar · meydan Golden Gate'in turuncu çeliği (`LOOK2`).
Karlovy Vary tekrarı: üçlü atış ve billur perde şikâyeti kalmadı, boss 9. Düşerek girilen baloncuk batmaz · füniküler altındaki dere de kaynar su · yaban domuzunun sivri kılları düz yele oldu (kirpi sanılıyordu; 19 şehir) · bacadan inerken "tırman" denmez.
Açık: San Francisco'nun ilk tramvayı koşudan yavaş, meydanın ilk ritim çukuru atlanıyor, boss'un basma payı 1,0-1,5 sn arası değişiyor, tramvay zili süsü düğme sanılıyor. Karlovy Vary'nin çarkları atlanabiliyor, fırının son çıkıntısı yukarı dash istiyor ama söylemiyor, Květa'nın sözü tabelayı kapatıyor.
San Francisco ve Karlovy Vary son haliyle altı adımdan temiz geçti (27 Aralık 2026).
Ortak kod: uzun konuşma süreyi yiyor ve tabelayı, vanayı, baloncuğu örtüyordu (birçok şehirde). Yanında dururken "aşağı" sözü ilerletir, sonda kapatır; köşedeki ok bunu gösterir. Elenen: konuşurken saati durdurmak (sıralamadaki süreler birbiriyle ölçülemez olurdu).
Kuala Lumpur: hava akımının tepesi halatın ucundan iki karo yüksekti, "tepede bekle" diyen tabelaya uyan düşüyordu. Akım halatın geldiği yere alındı; bekleyen 60 denemede 60 kez tutundu · dam üstündeki diken arası üç karo · Kamariah öğüdünü gonglardan önce verir · gong tabelası çözümü baştan söylemez.
Montreal: ok kırmızı haleli ve izli, okla ölünce nedeni yazar (bütün şehirler; "Buz çatırdadı" sözü yanıltmıştı) · dikeyde geride kalan söz ipucu kartının altına girince kapanır · bölüm sonunda sıradaki şehrin adı kesilmez.
Açık: Kuala Lumpur'da ışıklı taş içindeyken dolunca içinden düşülüyor, "cam" kule çelik görünüyor. Montreal'de Fernande konuşurken pak ipucu gecikiyor, sola bakınca kaleci ekrandan çıkıyor, ritim duvarının gelişi ile gidişi aynı görünüyor. Keyif ayrıntısı: buz salonunda gol olunca tribün dalga dalga kalkar, atkılar açılır.
Kuala Lumpur tekrarı: halatta ölüm yok. Gök köprüsünde 7 ölüm: ok, ritim taşı ve çatlak taş üç ayrı saatle işliyordu; ok kalktı, köprünün başına bayrak geldi · iki akımın dibi güvenli zemin oldu, üçüncüsü iki karo genişledi · tokmaklı bant bir karo kısaldı, Azlan bandın dışında konuşur · topu çizgiden taşıyana neden döndüğü söylenir (bütün top sınavları).
Hızlı sağ sol (kullanıcı, 27 Aralık 2026): Mac'in ekran kartında 60 kare, kamera titremesi 0; art arda dönüşte kollar savrulmuyor. iPhone'da denenmedi.
Takılana ipucu artık son bayrağın gerisindeki ya da düşme nedeniyle ilgisiz tabelayı yinelemez (bütün şehirler).
Düzeldi (29 Aralık 2026): boss tepedeyken "Şimdi Bas" yazısı boss'un altına iner.
Kuala Lumpur son haliyle altı adımdan temiz geçti (27 Aralık 2026).
Kuala Lumpur üçüncü oyun: gök köprüsünde ölüm yok. Meydandaki kanat halkası küçülmüş yolcunun düz zıplayışıyla hiç tutulmuyordu (ölçüm: 6 denemede 0); halka bir karo indi, yaprak bir karo uzadı (6'da 6) · boynuzgaga bambunun fırlattığı yaydan çıkarıldı.
Bütün şehirler: telefon yatayda dövüşürken zemin tuşların üstüne çıkar (`CAM.padLift`), yolcu ve yorulan boss joystick'in altında kalmaz; gölge ve ikizler hamlesi olan 11 boss'ta kadraj eskisi gibi. Üç adımlı dövüş şeridi göstergenin hemen altına alındı.
Açık (Kuala Lumpur): takozlu kulvarın tabelası takozu örtüyor, ikinci bayrak çatlak taştan inerken kaçıyor, ağaçtaki süs köprü basılır sanılıyor.
Tiflis: Metekhi salı ekran dışında dönüyordu, tabelaya uyan geç kalıyordu. Sal artık bankın dibinden kalkar, "yola çıkınca koş" denen anda 1,4 sn pay var, bankın üstüne bayrak geldi · balkonda ritim taşı dört karo oldu, üstündeki tavan bir karo kalktı.
Bütün şehirler: füniküler direkleri yere değer · yüksekten dikene düşene diken değil tutunduğu şey anlatılır · yere dalga salan boss'ta ikinci ipucu "dalga senden hızlı, üstünden zıpla" · sonuç ekranında Defter telefonda ve alçak masaüstünde kendi sekmesinde, yedi boyutta kart içi kaydırma yok (`audit-menus` artık kart içi taşmayı da ölçer).
Tiflis altı adımdan temiz geçti (27 Aralık 2026). Açık: ilk bacanın tepesindeki ok kadraj dışında, terazide çatı görünmüyor, 0296 ritim atlanabiliyor, "Yeni Mekanik" kartı kabini örtüyor.
Panama: her düşüş bacayı ve iguanayı yineletiyordu; iguanadan sonra çatıya bayrak geldi, ikinci tente dört karo oldu. "Su seni kaldırırdı" düşme sözü su olmayan yerde yanlış yol gösteriyordu, değişti (düşme sözü öğüt vermez, laf atar).
Bütün şehirler: dik telefonda ipucu kartı açıkken yeni konuşma balonu bekler · düşman ipucu "iyice yaklaşınca dash at" der. "Kusursuz Akış" övgüsü 29 Aralık 2026'da bütünüyle kalktı. Açık: balonun aşağı yönle ilerlediği yazmıyor.
Yogyakarta: küreden sonraki gün taşı dört karo oldu (alçak zıplayış 5-10 piksel kısa kalıyordu, 2 ölüm) · Borobudur'un üç turluk sek sekinden sonra bayrak geldi.
Bütün şehirler: boss girişindeki üç kural 9 saniye sonra kalkar (havadaki boss'u örtüyordu) · %100 koşuda sonuç ekranının ödül çipleri tek satırda kalır, puan kutuları kesilmez (`bolum-sonu-tam` denetimi eski sürümde 16 piksel taşma buldu). Dokunmatikte yol üstünde ritim, hafıza, sek sek, evren ya da çatlak taş varsa kadraj biraz kalkar, taşlar DASH ve ZIPLA'nın üstünde kalır (`padTiles`, camera.ts; genel yürüyüş çizgisi değişmedi). Sek sek ipucu taşlı kareyi dash ile geçmeyi söyler (30 Aralık 2026). Açık: Batik'te üçüncü sütun tabeladan görünmüyor · zıplayınca kayığın kaydığı yazmıyor.
Panama ikinci oyun: iki parçanın birleştiği yerde hayvan komşu parçanın bayrağına ve kişisine yürüyordu (1 haksız ölüm), ikisi kalktı · baraj kapakları tabeladaki gibi ters yönde çalışır (ölçüldü, ikisi birlikte inip çıkıyordu) · nazar penceresi dışarı açılmaz, son çan atlanmıyor (çözücü de atlıyormuş: meydan yolu 22 → 37 sn, altın sınırı aynı) · gemi kasaları soğuk renkte, kırmızı ok kaybolmuyor.
Açık (Panama): gizli puldan sonra sağ kıyıya çıkış belirsiz · dik ekranda sarkaç halat geç görünüyor · uzaklaşınca kapanmayan balon oku ve çanı örtüyor.
Buenos Aires (Dağınık, 844x390): 3:43,7, 8 düşüş. Yön 9 · Okunurluk 7 · Çeşit 8 · Söz 8 · İşçilik 7 · Adillik 8 · Anladım 8 · Boss 8 · İstek 8. Düzelen (bütün şehirler): boss ipucu kartı alçak yatay ekranda dövüşün altına iner · dash sırasında halat ve çubuk tutulmadığını ipucu söyler.
Açık (Buenos Aires): ilk tramvay güvenli çukurun üstünden koşmaktan yavaş · halatlar boşlukta başlıyor. İstek: dans eden çift, La Boca evleri.
Chongqing (Usta, 1280x720): 5:04,8, 11 düşüş. Yön 8 · Okunurluk 6 · Çeşit 9 · Söz 8 · İşçilik 7 · Adillik 6 · Anladım 9 · Boss 8 · İstek 8.
Açık (Chongqing): nehir teleferiğinin tutma halkası yanlış yeri gösteriyor ve "dash at" sözü yanıltıyor (5 ölüm) · Büyük Kazan tabelası çubuğu örtüyor, ipucu buhardan söz ediyor (3 ölüm) · Kıskaç'ın sıra noktaları küçük ve soluk · mutfak bandı tepede dash ile atlanıyor · sisli köprüde söylenen iki taştan biri görünüyor.
Sadeleşme (kullanıcı, 27 Aralık 2026): Ayna Yolu, Ayna Tam Tur, Günün Aynası, Parkur Zinciri ve Gezgin Turu kaldırıldı, kayıtları oyuncu kaydından silinir (`dropRetired`); Mücadeleler dört başlık · kullanılmayan kod, betik ve taslaklar silindi · dosya, klasör ve sayfa adları İngilizce, eski adresler yönlendirilir (`next.config.ts` `OLD_PATHS`) · oyun içinde yolcunun adı.
**`1cd8042` üstüne:** çubuğun kesikli halkası gövdenin kenarına göre çizilir ve dash sürerken sönükleşir (halkaya değen tutunduğunu sanıyordu) · Kıskaç'ın iki perdesi 1 ve 2 rozetiyle sıralanır, ikincisi işarette soluktur.
Los Angeles (Usta, 1280x720): 5:40,0, 7 düşüş. Yön 8 · Okunurluk 7 · Çeşit 9 · Söz 8 · İşçilik 8 · Adillik 7 · Anladım 9 · Boss 8 · İstek 8. Düzelen: tutunma çubuğu, sudaki duba, sarsıntıda dar cep, suda yüzen taşın altındaki boşluk.
Aynı pakette (27 Aralık 2026): tam çözünürlük (M4'te 1512×860, kare 1,8 ms, kaçan kare yok), danslar ve disko ışığı, şehir bilgileri, karşılama penceresi, şehir şeridi, kabartmalı görseller. Los Angeles, Valensiya ve Chongqing altı adım ✓; sarsıntılı 13 boss OK. Düzeltilen LA ve Chongqing taze oyuncuyla yeniden oynanmadı.

Chongqing yeniden (Dağınık, 1280x720): 4:36,5, 13 düşüş (6'sı Büyük Kazan). Yön 7 · Okunurluk 6 · Çeşit 9 · Söz 9 · İşçilik 7 · Adillik 6 · Anladım 8 · Boss 8 · İstek 8. Düzelen: ilk çubuk bir karo yaklaştı, buhar sütunu üç karo, tabela kutusu yolcunun arkasına açılır (bütün şehirler), skor "3/3", köprünün asılı kalan direği, üç tabela sözü, çukura sarkan masa, Avrupa saatine benzeyen çark Dazu taşı oldu.
Los Angeles yeniden (Gezgin, 1280x720): 7:43, 2 düşüş, bütün toplananlar. Yön 8 · Okunurluk 7 · Çeşit 9 · Söz 8 · İşçilik 8 · Adillik 8 · Anladım 9 · Boss 9 · İstek 8. Düzelen: ilk çubuğun kalkış yeri (tutan kalkış payı bir karodan bir buçuk karoya, kısa basış da tutar), hafıza çukurunda bölme (düşen hiç taşa basmadan geçemez), gerçek sanılan dekor potası, yere uymayan iki bilgi kartı, yarısı boşlukta duran gözlemevi (kök neden ortak: `render.ts` `sceneShift`).
BIRAK (Los Angeles): tavan potası (motorda ölçüldü, koltuktan atış payı 175-300 ms; kaçıran, aracın 200 ms gecikmesi) · mamutun platform altında yorulması (kapanın yerini oyuncu seçer) · konuşurken süreyi durdurmak (rekorları ve madalyaları değiştirir) · "Checkpoint" sözü (kalıcı metin kuralı).
Araç: menüde yolcunun arkasındaki siyah dikdörtgen oyunun değil `hand-play.mjs`'in kusuruydu (saydam tuval jpeg'e çevriliyordu), düzeldi.
Oynanmış şehirlerin kalanları: Buenos Aires'in halatlarından önce bayrak, Panama'da dolu havuzun kıyısında geri bastırmayan su, "Vals Pisti" adı "Dans Pisti". Ortak: hatıra kartları 52 şehirde bulunduğu yeri anlatacak sıraya girdi.
Havana (Yeni, 1280x720): 3:06,6, 5 düşüş, bütün toplananlar. Yön 9 · Okunurluk 7 · Çeşit 7 · Söz 7 · İşçilik 6 · Adillik 9 · Anladım 8 · Boss 8 · İstek 7.
Açık (Havana): El Morro surunda ve son iki bayrak arasında yapacak iş yok · "arabaların tavanı kayar" denen bantlar arabaya benzemiyor, yönleri okunmuyor · aynı pembe araba her parçada · meydan yolu 14 saniye · boss sözündeki dalga görünmüyor, "kara yengeci" renk sanılıyor · bantla boss arasında üç ölüm aynı düşmandan. İstek: farklı renkte arabaların tavanında kaymak, fenerde bir iş, gerçekten gelen dalga.
Karar (Havana): DÜZELT + EKLE. Bantlar üstü açık 1950'ler arabası oldu (`drawBeltCar`, beş renk, burnu gidilen yöne bakar), dördü su basmış sokakta. El Morro parçası La Cabaña kalesi oldu: iki top (`č`) yolcuyu surun üstüne ve hendeğin karşısına atar; dayanağı her gece atılan dokuz topu. Şehrin kendi sokak sahneleri çizildi (`streetScenes.ts`), piksel araba ve tezgâh kalktı. Elenen: boss'a gelen dalga (Kolay kademede bilerek yok; ipucu düzeltildi), meydan yolunu uzatmak (çalgıcı köşesi yeterli mi, yeni oyuncu söyleyecek).
Havana yeniden (Yeni, 1280x720): 4:05,1, 3 düşüş, bütün toplananlar. Yön 8 · Okunurluk 8 · Çeşit 9 · Söz 8 · İşçilik 7 · Adillik 9 · Anladım 9 · Boss 8 · İstek 8. Bulgusu: topa nasıl girileceği anlaşılmadı, ikinci atışın hedefi görünmüyordu, meydan sonunda boş yürüyüş. Üçü de düzeltildi (top yürünen satırda, hendek dar, meydan yolu 56 sütun).
Doğrulama (Havana): city-quick temiz, altı adım ✓, çözücü 89,7 sn.
Meksiko (Gezgin, 1280x720): 3:49,0, 3 düşüş, bütün toplananlar. Yön 9 · Okunurluk 8 · Çeşit 6 · Söz 8 · İşçilik 7 · Adillik 8 · Anladım 7 · Boss 9 · İstek 7. Bulgusu: aynı basamaklı piramit üç kez, Mavi Ev'den kör iniş, akrep tabelayı bölüyor, hatıra kartları yerini tutmuyor, evren kapısı seçim istemiyor.
Karar (Meksiko): DÜZELT + EKLE. Güneş Piramidi'nin tepesine sıcak hava balonu (`B`; piramitlerin üstünde her sabah balon uçar), Ay Piramidi'nin basamakları gölge taşı: kapıya dokun, geri dön, çık. Akreplerin önüne taş, ikinci alebrije Xochimilco köprüsünde, altı sokak sahnesi. Elenen: güneş ışığı ve ayna (Varanasi ile Floransa'da var), ritim taşlı basamak (komşu Havana'da var).
Doğrulama (Meksiko): city-quick temiz, altı adım ✓, çözücü 104,2 sn.
Ortak kod: söz balonunun "aşağı" işareti küçük bir tuş oldu, ilk basışa dek "Devam" ya da "Kapat" yazar; öbür evrenin taşı dolgulu ve işaretli, boyalı manzarada seçilir.
Havana telefonda (Gezgin, 844x390): 3:36,1, 1 düşüş, bütün toplananlar. Yön 9 · Okunurluk 6 · Çeşit 8 · Söz 9 · İşçilik 7 · Adillik 8 · Anladım 6 · Boss 8 · İstek 7. Bulgusu: DASH ve ZIPLA en az on karede düşmanı, çukuru ve arabaların yönünü örtüyor; "Devam"a dokununca söz ilerlemiyor; ikinci top hâlâ kör.
Ortak kod: telefonda yürüyüş çizgisinde düşman, bant, top, çıkış ya da dikenli çukur varken kadraj kalkar (`camera.ts` `padTiles`; düz yolda çizgi masaüstüyle aynı, 20 Aralık kararı korunur). "Devam" tuşuna dokunulur (`tapDialog`). İkinci top hendeğin kıyısına geldi.
Meksiko ikinci oynayış (Dağınık, 1280x720): 3:12,7, 5 düşüş. Yön 9 · Okunurluk 8 · Çeşit 7 · Söz 8 · İşçilik 7 · Adillik 9 · Anladım 6 · Boss 8 · İstek 8. Bulgusu: tabela Ay Piramidi'nin çözümünü söylüyor, aynı dikenli yarık iki kez, yer dalgasının birden çok geldiği yazmıyor, soluk taşın hilali "C" gibi okunuyor.
Karar: DÜZELT. Tabela artık soruyu soruyor, dördüncü parçanın yarığı kalktı, hilal dolu; yer dalgası ipucu bütün boss'larda düzeldi. Altı adım ✓, çözücü 104,4 sn.
Cusco ilk oynayış (Usta, 1280x720): 3:28,1, 6 düşüş (haksızı yok), bütün toplananlar. Yön 9 · Okunurluk 8 · Çeşit 6 · Söz 9 · İşçilik 7 · Adillik 9 · Anladım 8 · Boss 7 · İstek 7. Bulgusu: 4 karoluk yarık dört kez, zikzak raf iki parçada, uçuştan sonra 7 sn boş yol, plakalar sınamıyor, gri niş taşı mekanizma sanılıyor.
Karar (Cusco): DÜZELT + EKLE. Üç yarığın yerine Rodadero kaydırağı (`ž`; surların karşısındaki gerçek cilalı kaya, çocuklar bugün de kayar), raflar yerine çan halatı, uçuşun ortasında sivri kaya, setler kısaldı; Qorikancha'da art arda iki plaka: ikincisine basmamak gerekir. Kendi sokak sahneleri. Mekanik kartı şehrin adını söyler (`LOCAL_TITLE`: Taş Kaydırak, Eski Arabalar).
Elenen (Cusco): itilen İnka taşı (taş yüksekliği kıl payı atlayış istiyor), gece/gündüzün boss'a girmesi (meydan yolunun fikrini harcar), boss girişini kısaltmak (giriş 1,3 sn; kalanı ilk dalış, işaretiyle birlikte).
Doğrulama (Cusco): city-quick temiz, altı adım ✓, çözücü 82,7 sn. "Devam" tuşu dokunmatik oturumda denendi: üstüne dokununca söz ilerler, başka yere dokununca ilerlemez.

Cusco ikinci oynayış (Yeni, yatay telefon): 4:19,8, 8 düşüş (4'ü boss), bütün toplananlar. Yön 9 · Okunurluk 6 · Çeşit 8 · Söz 7 · İşçilik 7 · Adillik 7 · Anladım 9 · Boss 7 · İstek 8. Bulgusu: boss ders kutuları kondoru ve işaretini örtüyor, kaydırağın ucu geç görünüyor, tuşlar tahtayı, tüyü ve plakayı örtüyor, yılan iki karoluk iniş yerinde.
Karar: DÜZELT (ortak kod). Yatay telefonda ders kutuları iki tuş takımının arasına indi; inen rayda kadraj ucu gösterir (`railDip`); `padTiles` tahta, ray, tüy ve plakayı da sayar ve yolcu yer değiştirmeden inmez (`underStay`; aşağıdaki düşmanı gösteren eski kural da aynı tutmaya bağlı: 8 şehirde 170 noktada salınım 12'den 0'a). Yılan geniş kata alındı. BIRAK: dalış dalgası (130 px/sn, uyarısı yazıyor; araç gecikmesi 200 ms), kondorun boyu. Düzeltmeler karede görüldü, taze oyuncuyla yeniden oynanmadı.

Paket (Havana, Meksiko, Cusco): check.sh hepsi geçti (1193 test), üretim derlemesi temiz, menü denetimi (orta, dikey) taşma 0, bağımsız inceleme iki tur; duran yolcuda kadraj salınımı 14 şehirde 332 noktada 0 (eski kamerada 13).

Tiflis yeniden oynandı (Gezgin, yatay telefon): 9:42,5, 22 düşüş (6'sı boss; 1 haksız, 5 sınırda), bütün toplananlar. Yön 7 · Okunurluk 6 · Çeşit 9 · Söz 8 · İşçilik 7 · Adillik 6 · Anladım 9 · Boss 8 · İstek 7. Bulgusu: ilk havuzun dibindeki dikenler görünmeden öldürüyor, ikinci sarmaşıkta baş tavana çarpıyor, keçi tam iniş yerinde, koç havada yürüyor, son bacada ölünce 18 sn tekrar.
Karar: DÜZELT. Havuz dibi düz, sarmaşığın tavanı iki karo yükseldi ve ip uzadı, keçi kalktı, koçun yerine kuş, son bacadan önce bayrak; telefonda terazi ve saat çarkı da tuşların üstüne kalkar. Altı adım ✓, çözücü 132,5 sn. Düzeltmeler taze oyuncuyla yeniden oynanmadı.
Düzeldi (29 Aralık 2026): dalıştan kalkan boss yakmaz. Açık (Tiflis): ölüm sözleri nedenle ilgisiz, pul oyuğunun çıkışı belirsiz, ilk karşılaşma kartları ok atıcısını örtüyor.
Paket (Tiflis): check.sh hepsi geçti, üretim derlemesi temiz, beş şehirde duran yolcuda kadraj salınımı 151 noktada 0; bağımsız kod incelemesi yapılmadı (küçük fark).

**Sıradaki ilk adım:** yeni on şehir bitti; geriye doğru Avrupa, Amerika ve Asya'nın elle oynanmamış şehirleri, Tiflis'in boss'u; Cusco'nun kaydırağı ve boss'u bir sonraki telefon oynayışında yeniden bakılacak.
Açık kalan: ikizler kartı havadaki ikizleri örtüyor · renk odasında kapı arkadan kapanınca menüden dönmek gerekiyor · düğmeler dikeni ve kabı örtebiliyor · füniküler ilk binişte yolcusuz kalkabiliyor.
Düzelen (harita): Oslo'da ilk rayın çıkışındaki tilki kalktı, çarktan sonra bayrak geldi, perde sözü doğrulandı ve perde kadife çizildi; Kyoto'da kurbağa bambunun önüne varamaz.

**Elle oynama ve kaçış taraması (30 Aralık 2026, 09f60c8 üstünde).** Yogyakarta ve Mumbai oynandı, bulguları düzeldi: tünelden geçen boş tren uyarmadan geri dönüyor, dönen trene binen
duvara sıyrılıyordu; artık tünelde beklerken dönmez, dönmeden 0,9 sn önce zil çalıp titrer, binen yolcu ileri gider (tüneli olan dört şehir) · Yogyakarta'nın Gong Yolu tabelası yanlış anı söylüyordu
(o anda çıkan 160 denemenin hiçbiri geçmiyor; yeni sözün söylediği anda hepsi geçiyor) · çıkış kapısı "TİFLİS", "FLORANSA" gibi Türkçe adlar yazıyordu, ad artık defterden gelir · bacadan inerken
"Üst Üste Zıpla, Tırman" çıkmaz · kenar işareti çatlak taşta kesik çizgidir · bayrak sözü kendi parçasında söylenir · bitiş kartının son satırı kesik görünmez.
**Kaçış taraması** (`scripts/skip-check.ts`): şehrin mekaniği haritadan kalkınca geçilen kesit var mı. Brugge'nin değirmeninde vardı (makaraya dokunmadan 4,2 sn), Mostar'ın son kuyusunda (kilit taşını kırmadan yanından) ve Selanik'in
Aristotelous'unda (şemsiyesiz, iki kısa zıplayış ve dash) da; üçü de kapandı. Yeni ondan kalan "kaçılıyor" satırları düz yol kesitleridir.
**Nara:** baş hamura değmiş görünürken tutmuyordu; artık 8 piksel kala tutar, yanından aşağı kayan altına döner, ilk hamurlar bir karo yakın, Sanjo-dori'nin ortasında bayrak var, Isuien'in çarkı
**Nara, ikinci oyun:** hamur 3,4 yerine 4,6 sn tutar, kalan süre yolcunun yanında halkayla görünür; yanındayken hamura doğru basmak da altına döndürür, aşağı tuşu artık düşürmez. Meydanın son taşına ulaşan zamanlama ölçülen 32 denemede 2 idi, taş bir karo yaklaşıp alçalınca 21 oldu. Bekleyince değişmeyen mekaniklerde "bir tur bekle", alçak tavanda "zıplamayı basılı tut" ipucu çıkmaz. Şehir insanının sözü noktalı virgülde bölünmez.
**Nara, üçüncü oyun:** bitti. Anahtara dönen bambu rafa hiç yetişmiyordu (ölçüldü, 6 duruşta 0), iki karo sola alındı (6'da 6); Naramachi'nin fare deliği çıkışına tavansız bir karo eklendi. Esnek dal ve su çarkı ipucu yeniden yazıldı, geçilmiş fenerler geri çağırmaz, bitiş kartı "Bronz 2,9 sn uzakta" der. Mücadele altınları en hızlı koşudan ölçüldü (Nara 6,2 sn, Paro 10,6, Brugge 5,0, Şiraz 13,2).
**Paro:** köprüde zıplayışı kesen yay kutusu geri çekildi; Chele La'da rüzgârın tavanı geçitle aynı hizada, pul oyuğu bir karo yüksek; meydan kulesinin ortasında bayrak var. İnce tavanın (bir iki karo) üstü gökyüzü deliği gibi duruyordu, 41 şehirde duvar yukarı sürer. Boss'un sözü yolcunun önünde yazılır, şehir girişinin üst satırı koyu şeritte okunur, bitiş kartı "Bronza 2:15.8 kaldı" der, tuzak okuyla ölene dost yay anlatılmaz. Açık: rehber Kinley'nin portresi uzun, sahnedeki saçı kısa; toslama kirişe ulaşmıyor.
**Albuquerque:** Kavaklık'ta kanodan binilen balonla ters balona dokunmadan geçiliyordu; duvar indi, ters balon şart. Boss kapanının yakalama alanı baştan parlak, sözü "iki adım ötesinde dur" (yedi boss). Göstergede eldeki anahtar durur, yolcu üst yarıdayken ilk kartlar aşağıda açılır (bütün şehirler). Açık: ilk balon duvardan sekerek de geçilir (güvenli ders), sepetteyken ok değmez ama inince değer.
Prag saatinden su değirmenine döndü.
**Şiraz:** derin inişin dibinde ekranda görünmeyen okçu vuruyordu; beş dünya şehrinde daha aynı kuyu vardı. Okçu artık yukarıdan inecek yolcu varken ateşini tutar (`ARROW_TRAP`) · çarşının ok koridoru üç karo
yüksek ve önünde bayrak var · Eram tabelası doğru anı söyler (ışık sola gelirken) · kalın sütunun altındaki batık geçitte su yüzeyi ve renk basamağı çizilmiyor · boss dalgasının kırmızı hattı kalınlaştı.
Şiraz'da açık: öfkedeki ikinci ışınlanmanın işareti 0,6 sn (2 ölüm), sersem bossun kuyruğuna iniş sayılmıyor, mekanik kartı zıplarken feneri örtebiliyor.
**Kendi hatamız, incelemede yakalandı:** tünel düzeltmesi Montreal'in hattı taşın altında biten tramvayını uçta donduruyordu; araç yalnız yoldayken bekler, testi var.
**Kayıt:** ilk gününde Chicago ya da Hong Kong'da ilerleyen yeni yolcunun ilerlemesi siliniyordu, düzeldi · ileri tarihli cihaz görevleri kabul edilmez · uzun yola ara başarımlar (yedi bölge, defterde on şehir, 25-150 şehir).
**Ses:** şehir başına kuş ötüşü ve rüzgâr, su tonu. Dinlenerek denenmedi.
Mumbai'de açık: nöbet taşlarının hangisinin dolu olduğu kıyıdan görünmüyor (2 ölüm), tuşların altında kalan taşlar, meydanda yıldızı kaçırınca 20 sn dönüş.

**Bogotá:** Ciclovía'da altınla banttan atlayış bir karo daraldı, ritim taşlarından sonra bayrak kondu, tilki bir taşla durduruldu; terazinin sahanlığı bir karo indi; sönen ritim taşının arasında sis artık kaldırıyor (`inLift`; Reykjavík ve Chongqing'de de); Nubia'nın sözü yere uydu, Jairo'nun baretini kasket aldı. Açık: uzak fon her bölümde aynı sokak, Monserrate'de sis yolcuyu ekranın üstüne çıkarıyor.

**Mérida:** meydan yolunda dıştan çıkan kaçak yol kapandı; Homún'da karşı kıyı iki karo yükseldi, yılan yolun sonunda 5 sn bekler (`SERPENT.rest`); kancalar arasındaki ok kalktı, Uxmal'daki çift okun biri bacaya indi; tabelalar tarif değil ipucu; içine çeken boss menzil dışındaki yolcuya yürür (`pullWalk`, 14 boss'ta denendi). "Şimdi Bas!" yolcuyu örtünce saydamlaşır. Açık: yarış kaçınca dönüş uzun, düğmeler alttaki yılanı örtüyor.

**Mostar, Brugge, Selanik (30 Aralık 2026):** üçü de elle oynandı (yukarıdaki puanlar düzeltmeden öncedir), bulgular düzeltildi, yeniden elle oynanmadı.
Mostar: Eski Köprü'nün atlama sahanlığı üç karo indi (su atlamadan görünür), pazarın ikinci taşı dört karo, kırılan taşın yerini alttaki su doldurur.
Brugge: terazinin çıkıntısı bir karo indi, yukarı dash tabelada yazıyor, Minnewater'ın asılı taşı bir karo alçak, Yeraltı Borusu artık kapalı mekân (`beerpipe`), kilit kapağının merdiveni boru oldu.
Selanik: Beyaz Kule'nin ve vinç kulesinin tepesine bayrak, asılı gülün tepesindeki kuşa değmek de sayılır (Ushuaia'da değil: orada değmeden geçmek bulmaca), iniş yerindeki yengeç taşındı, Ladadika'nın ikinci buharı dikene dek iner, dar yerde şemsiye yarı kapanır.
Ortak: arkasında tehlike ya da hedef olan DASH ve ZIPLA saydamlaşır (`game/touchCover.ts`) · çökme işaretleri dikene dek yerde kalır · savurmanın son dalgası yavaşladı · yorgun boss'un iki yanında 14 px basış payı · düşerken ipucu kartı solar.
Açık: Liman'da ve ritim kapağında karşı kıyı kalkarken görünmüyor (uçuş ekrandan uzun; yolu tabela anlatır).

**Valencia, Dublin, Napoli (31 Aralık 2026):** üçü de elle oynandı (Valencia 7:41 ve 19 ölüm, Dublin 7:26 ve 15, Napoli 6:24 ve 12; üçünde de madalya çıkmadı), bulgular düzeltildi, yeniden elle oynanmadı.
Valencia: boss'un İkizler'i arenadaki sahanlığın altına inmez (`Boss.perch`; Manisa, Brüksel ve Paro'da da), ilk dikenli çubuk bir karo yakın, kuleden atlarken ineceği taş görünür, yukarı dash tabelada.
Dublin: bar mahzenine ve kanal kuyusunun dibine bayrak, son bacanın ağzındaki ok yuvası iki karo geri. Napoli: İspanyol Mahallesi'nin oklu bacasının tepesine bayrak, Mozaik Zemin'in basamağı üç karo.
Ortak: joystick de saydamlaşır; saatli ve hafızalı taş ile uçan ok da düğmeyi saydamlaştırır · tabela, kart ya da kişi konuşurken bayrakta yalnız "Checkpoint" yazar · halatta ve atışta kalan tur noktayla,
düz gelen topta "zıpla" oku · kapan ipucu ayracı söyler.
Açık: Dublin'de boss'un halatı her ölümde baştan (~12 sn); Napoli'de bacanın dibinden ok yuvası görünmüyor; Mozaik Zemin'de camı yanarken önizleme sola devirmeyi gösteriyor; "Dikene çok yakın" ipucu tavana çarpana da çıkıyor.

**Kanazawa, Dunhuang (31 Aralık 2026):** ikisi de elle oynandı (Kanazawa 8:17 ve 20 ölüm, madalya yok; Dunhuang 5:21 ve 7 ölüm, bronz), bulgular düzeltildi, yeniden elle oynanmadı.
Kanazawa: Ninja Tapınağı'nda üçüncü basamağın üstündeki direk ve giriş lentosu yükseldi, terazinin altına ikinci dal geldi, yukarı dash tabelada, halattan sonraki diken basamak oldu.
Dunhuang: tavandaki kum saati koşarken alınır, terazinin önündeki duvar bir karo kısa, bacadan sonraki dikenli çukur tek karo, göl tabelası dipteki dikeni söyler; kum tepeleri ve toz kum renginde (beyazı kar sanılıyordu).
Ortak: üst kart, Dans ve Menü bulmaca taşının ve çan panosunun önünden çekilir (`cardCovers`) · alttaki ipucu kartı ezberlenecek taşın üstüne inmez · "21. Yüzyıl" bölünmez · çölde yaprak uçmaz.
Araç: `hand-play` kaydırmaya bağlı animasyonda duruyordu, bitiş ekranı bu yüzden "0:00.0" görünüyordu (oyunda yoktu).
Açık: Kanazawa'da bayraktan hemen önceki iki diken ve oklu baca yineleniyor, tilki dar damda; boss'un ikinci ışınlanması daha çabuk; Haruno'nun portresi ile sahnedeki saçı farklı.

**Uyuni, Nazca (31 Aralık 2026):** ikisi de elle oynandı (Uyuni 7:31 ve 19 ölüm; Nazca 8:12 ve 13 ölüm; ikisinde de madalya yok), bulgular düzeltildi, yeniden elle oynanmadı.
Uyuni: tabela ve ipucu "aynaya geri dönersen yine çevirir" der, dörtlü diken dizileri ikişere indi, Tuz Oteli'nin basamağı ve taş sanılan tuz duvarı kalktı, boss tabelası öfkenin ilk vuruştan sonra geldiğini söyler.
Nazca: örümcek kulesinin oku son sıçrayışın katında, kule çıkışındaki dikenin yerine hafıza taşlı kuyu, bacanın ağzındaki kertenkele kalktı; uçurtma, kum ve halat tabelaları dipteki dikeni ve yön tuşunu söyler.
Ortak: bırakılan sarkaç halat 0,6 sn yeniden tutmaz (`SWING.lock`) · ters ölen doğuşta düz durur · ters yerçekimi kapısının üstüne dip işareti binmez · tepedeki yolcunun tuş işareti ayağının altına iner · halatta ve uçurtmada ipucu kartı soluklaşır.
Açık: Uyuni'de Incahuasi asansörü ~7 sn bekletiyor, boss'un buharı orta tahtaya ulaşmıyor, yankı plakasının değme payı dar; Nazca'da Büyük Piramit her ölümde aynı üç işi yineletiyor, boss'ta gerçek kuş hep ortaya indi, merdiven tepesinde zıplamak gerektiği belli değil.

**Siem Reap, Manila (31 Aralık 2026):** ikişer kez elle oynandı. İlk turda ikisi de bitirilemedi (sirkteki halka, pazar terazisi); düzeltmeden sonra ikisi de bitti: Siem Reap 4:21, 2 ölüm, %100 koşu (boss 9, meydan 7); Manila 8:29, 26 ölüm (12'si körfez terazisinde; boss 9, meydan 9). İkinci turun bulguları da düzeltildi, o düzeltmeler yeniden elle oynanmadı.
Siem Reap: kanat halkası tahterevallinin fırlattığı yolun dışındaydı (dash'siz hiçbir basış yetmiyordu), şimdi yolun üstünde ve taşlar beş karo; Ta Prohm'un ilk kökü iki karo uzadı.
Manila: asma tahta bir karo alçaldı ve bir karo genişledi (yalnız yükselen kefeden varılır, 40 denemede çapraz dash'le 23 yerine 40); jeepney durağındaki ve faytonun önündeki diken kalktı.
Ortak: halatın ve merdivenin alt ucuna ucu ucuna tutunan yolcu yukarı basınca kımıldamıyordu, düzeldi · ok 28 karo uçup söner (`ARROW_TRAP.run`; yüz karo öteden gelip konuşan yolcuyu vuruyordu) · "Yangın Merdiveni" kartı "İnen Merdiven" oldu · çatlak taşta inecek yolcuya "tırman" denmez.
`city-check` artık bir parçanın satırları eşit değilse düşer (Siem Reap’te fazladan bir karakter zeminde görünmez yarık açmıştı).
İkinci tur, Siem Reap: bacadaki ok tuzağı görünen yere, bacanın içine indi; sirk kapısının lentosu yükseldi; dev taşları bir karo alçak ve dört karo, tabela yukarı dash'i söyler. Manila: pazar terazisinin bayrağı ve tabelası ok hattından bloğun üstüne çıktı; körfezde üst tahta bir karo alçak ve üç karo; parkta kapının ardındaki diken kalktı; fener, kale ve boss sözleri düzeldi.
Açık: ipucu kutuları sirkte ve körfezde oynanan yeri örtüyor, trapez inişinde yarasa yakın, Manila'da vapur ~8 sn bekletiyor, "Esnek Dal" kartı bambu salı anlatmıyor, Valletta 1. parçada bir tabela boşlukta duruyor, erken atlayana "çok yakından zıplıyorsun" denebiliyor.

**Osaka, Ulaanbaatar (1 Ocak 2027):** ikisi de baştan sona elle oynandı (Osaka 6:46, 10 ölüm, meydan 9, boss 9; Ulaanbaatar 6:47, 14 ölüm, meydan 9, boss 9; ikisinde de madalya yok), bulgular düzeltildi, yeniden elle oynanmadı.
Osaka: kalede anahtardan önceki dört karoluk son boşluk üç karoya indi; bayrak asansörlerden hemen sonraya, dikenlerin önüne geldi; balon balığının ısırığı artık çekişinden ayrı yüzle gelir (dişli ağız); tabelalar düşünce sayının baştan başladığını ve teknenin havadaki yolcuyu taşımadığını söyler; "Bir zıplayış eksik saydın" ölüm sözü yanlış sebep verdiği için değişti; Umeda bilgisi Dotonbori'ye döndü (ilk hatıra orada alınıyor).
Ulaanbaatar: su donarken yüzeyde yüzen buzun üstüne çıkar (`liftOnIce`, `Z` geçen bütün şehirler); Tuul'un ilk tahtası üç karo; Tuul, Gobi ve boss sözleri düzeldi, "Buz çatladı" ölüm sözü değişti.
Açık: Osaka'da fon semtten semte değişmiyor, göstergeler neon perdelerin üstünde siliniyor, kutular üst üste çıkabiliyor. Ulaanbaatar'da ölünce yarım çan sırası siliniyor, uçurtmanın altında ~3 sn iniş yeri görünmüyor, savurmanın son dalgasının uyarısı geç, DASH/ZIPLA dikeni ve çanı örtüyor, ikizler hep aynı yer değişimini yapıyor. Osaka 4. parçada (gökteki tabelalar) düşmanlı tam bot tohum 7’de 237,3’te takılıyor (eski sürümde de; tohum 1-3 ve zayıf bot geçiyor). Harbin’in ITEMS adımı ~1450 sn sürüyor: `ADIM_SURE=2000` ister.

**Derin inişte iniş yeri görünür (1 Ocak 2027, kullanıcı):** yatay telefonda ve masaüstünde 9 karo ve derin inişlerin hiçbirinde iniş yeri atlamadan önce sığmıyordu (`camera-drops`: %93-100 görünmez). Kadraj kenara yaklaşırken yumuşakça genişliyor, inince daralıyor. Her beşinci şehirde 9-12 karo: koşarken ve dururken görünmeyen %0-14; kalanların hepsi yolun tersine, çıkılmış kuleye bakan kenarlar. 13-17 karo: dururken görünür, koşarak atlayan Prag'da 13 px eksik görür. Gerçek telefonda denenmedi.

**Manzara yol boyunca değişir (1 Ocak 2027):** elle oynanan her şehirde yazılan "arka plan hiç değişmiyor" kökten çözüldü. Resim bütün şehir boyunca ekranın %9'u kadar kayıyordu; artık her yol parçası resmin kendi kadrajını görür (geniş, yakın, soldan sağa), parça değişince 2,4 saniyede yenisine kayar (ilk sürüm iki kadrajı karıştırıyordu, anıt bir an çift görünüyordu), tırmanınca göğe açılır. Dikey telefonda resmin bütün eni gezilir. Jaipur'un gökte asılı sarı çubuğu resimden silindi. Kare süresi eskisiyle aynı düzeyde (`verify-perf` semerkant, paris: p95 16,8 ms; masaüstü koşuları iki sürümde de sınırın iki yanında oynuyor; ölçüm ilk, karışımlı geçişindir). Gerçek telefonda bakılmadı.

**Jaipur, Samarkand (1 Ocak 2027):** ikisi de elle oynandı (Jaipur 2:55, 1 ölüm, gümüş; yön 9, boss 8, çeşit 7, anladım 6. Samarkand 3:57, 3 ölüm, bronz; yön 9, boss 9, çeşit 7), bulgular düzeltildi, yeniden elle oynanmadı.
Jaipur: uçurtma artık ilk damın ardında öğretiliyor, güneş saatinin merdiveni kadranlı ritim taşları oldu, ardındaki diken uçurtmayla geçiliyor. Karlı görünüm gitti (taş üstleri, resimdeki beyaz çizgiler, yapraklar ve ışık zerreleri sıcak renkte; zerre kararı bütün sıcak şehirlerde geçerli). Uçurtma halkası küçüldü: eski halka gövdesi içinden geçen oyuncuya tutunacağını sandırıyordu. Samarkand: deve kazıkların üstünde, kendisiyle giden tahtada yürür (boydan boya tahta köprü oyuncuyu taşımadığı için yanıltırdı), ilk araba yolu kısaldı, kervansaraya yaylarla, taç kapıya çatlak tuğlalarla çıkılır, plaka tabelası sadeleşti. Bütün şehirlerde: boss kartı kademeye göre konuşur (toslamanın duvardan dönüşünü, sıçrayışın dalgasını yalnız yapan boss'ta söyler).
Altın süre: 25 dünya şehrinde `SOLVER_TIME` meydan yolunu saymıyor ya da kısa kalıyordu; 105 şehir yeniden ölçüldü, kısa olanlar toplama çekildi (madalya yalnız bollaştı); Samarkand eski, uzun süresini korur. Hile sınırı Cartagena, Oaxaca ve Porto'da eski süreden hesaplanır (`FLOOR_TIME`). Beş boss'un sözü yapmadığı dönüşü ya da dalgayı anlatıyordu (Adıyaman, Athens, Amsterdam, Barcelona, Bangkok), düzeldi. Kanıt: iki şehirde `verify-all` TEMİZ, düşmanlı parçalarda ölüm 0.
Açık: Jaipur'da kahraman konuştuğu kişiyi örtüyor, kuyu derin durmuyor. Samarkand'da plaka bulmacası düz, üst şerit iki ödülü örtebiliyor.

**Québec (2 Ocak 2027):** boss dahil bitti: 8:35, 15 ölüm, 3/3 ve nazar, pul kaçtı (yön 9, okunurluk 7, çeşit 6, söz 8, işçilik 8, adillik 7, "anladım" 8, boss 9, tekrar 7). Düzeltilmiş hâli yeniden oynanmadı.
- Surlarda üç dakikalık bayraksız yol vardı: kulenin ve açılır köprünün ardına bayrak geldi, arka arkaya duran üç bayraktan biri kalktı.
- Kano zıplayanı taşımaz; tabela artık kanonun gittiği yöne zıplamayı söylüyor.
- Ritim taşının kısa sözü duvar gibi duran ritim kapısına da uyuyor; yardımcıların kısa sözü dash'i de söylüyor (bütün şehirler).
- Açık: aynı "asılı duvar + tek ok" bacası beş kez; arenada sol lambanın dışına boss gelemiyor; ok ipucu kutusu ve sayaç bacanın okunu örtebiliyor.

**Cartagena (1 Ocak 2027):** ana yol ve meydan yolu bitti (18 ölüm), boss 5 canın sonuncusunda 20. ölümle kaldı; 3/3, pul ve nazar (yön 8, okunurluk 7, çeşit 9, söz 7, işçilik 7, adillik 7, "anladım" 8, boss 9, tekrar 8). Düzeltilmiş hâli yeniden oynanmadı.
- San Felipe girişi 6 ölüm aldı: ritim taşlarının önündeki diken kalktı.
- Limanın ikinci halatının önünden geçen ok bir satır yükseldi, artık yalnız bacayı tarıyor.
- Dövüşte boss ya da kalkanın plakası düğmenin veya joystick'in altında kalınca düğme saydamlaşır (bütün şehirler, `game/touchCover.ts`).
- Söz: Kaptan limanı geçtikten sonra limanı anlatmıyor, "fayton" çizimdeki elektrikli araca döndü, Yolanda'nın tası çizilmediği için söz ona uydu.
- Test seçici: şehir verisi değişince sürüm notu, şehir bilgisi, bayrak ve boss sözü, madalya testleri de koşar (`DATA_TESTS`; fazla uzun bir not canlıya çıkmıştı).
- **Yeniden oynandı (2 Ocak 2027): boss dahil bitti, 5:24, 13 ölüm, gümüş; 3/3, pul ve nazar** (yön 8, okunurluk 6, çeşit 7, söz 9, işçilik 8, adillik 6, "anladım" 7, boss 9, tekrar 7). Ölümlerin 7'si ritim taşlarında. Aşağıdakiler bu turdan sonra düzeldi, yeniden oynanmadı:
- Baca ağzı (bütün şehirler, `CHIMNEY.lip`): yön bir duvara basılıyken ağızdaki sekme o duvarın üstüne taşır. Eskiden karşıya itiyordu; ölçüm (yön basılı, 0,2 sn basış, 104 deneme): geri düşme 3 karoda 10'dan 0'a, 4 karoda 30'dan 0'a, 2 karoda 4'ten 2'ye indi. Çok kısa basışta (0,08 sn) geri düşme sürüyor.
- Ritim taşı (bütün şehirler): değişimden hemen önce sönen ve gelen taş aynı yarı dolulukta çiziliyordu; gelen artık çerçeve kalır, sönen dolu görünür.
- San Felipe: kuyu bacasının oku taşların üstünden geçmiyor, taşların ardında bayrak var. Limanın son vincinin üstünden kestirme kapandı, son halatın inişindeki kurbağa kabin çukurunun ardına geçti.
- "Üst Üste Zıpla" balonu üçüncü sekmeden sonra susar (bacanın ağzındaki ok tuzağını örtüyordu).
- Altın yüklüyken ağız kuralı kapalıdır (Bogotá): alçalan sekme üste yetmiyordu.
- Günün Parkurları: uçurtmalı beş parça başka parçaların ardına gelince uçurtma geriye uçuyor, parkur bitmiyordu (9 Ocak gecesi kesin; eski günleri taramadım). `dik` artık uçurtmanın soluna hat sonu koyar, testi `tests/dailyCourses.test.ts`.
- Açık (Kanazawa): gizli pul zayıf oyuncu botuyla alınamıyor (516,10); eski motorda da öyle.
- Açık: Çöken Zemin üç kez art arda gelebiliyor ve sahanlık tam güvenli; anahtarın açtığı kapı soluk; bitiş ekranında fotoğraf "Sıralama" sekmesini örtüyor.

**Valparaíso (1 Ocak 2027):** boss dahil bitti: 6:52, 16 ölüm, 3/3, pul ve nazar (yön 8, okunurluk 6, çeşit 6, söz 7, işçilik 8, adillik 6, "anladım" 7, boss 9, tekrar 7). Düzeltilmiş hâli yeniden oynandı: 4:42, 7 ölüm, bronz; meydan yolunda ve boss'ta ölüm yok (yön 8, okunurluk 7, çeşit 7, söz 8, işçilik 8, adillik 7, "anladım" 7, boss 9, tekrar 8).
- Limana inen kabin hiç kalkmıyordu: hattın sonu (`İ`) köşegende değildi, istasyonun altı da taştı. Bütün şehirlerde tarandı, başka duran kabin yok; `tests/mechanicsRope.test.ts` artık duran kabini düşürür.
- Asılı bloğun dibindeki üç dörtlü diken: başını çarpan dikene düşüyordu; biri kalktı, biri geri çekildi, dar bacanınki çatlak taşa döndü. Başını çarpıp dikene düşene ipucu artık "alçak zıpla" der (bütün şehirler, `lib/stuckHint.ts`).
- Son bacanın bloğu 4 karo yükseldi, limanın anahtar çatısına bayrak geldi, arı yerden dash ile ezilecek yüksekliğe indi.
- Meydan yolu: renkli kapı, plakası sütunun tepesinde; nazar ritim taşlarının ucunda.
- Kanıt: `verify-all` ve `check.sh` temiz, bağımsız inceleme yapıldı.
- Açık: ipucu kutusu ok tuzağını ve iniş yerini, düğmeler alttaki yolu örtebiliyor; boss balonu göstergeye biniyor; dörtlü diken ve oklu baca çok yineleniyor.

**Montevideo ve ortak düzeltmeler (1 Ocak 2027):** Montevideo elle oynandı; ilk tur bitmedi (15 ölüm, meydan yolunda durdu), düzeltilmiş hâliyle boss dahil bitti: 5:46, 9 ölüm, 3/3, pul ve nazar (yön 9, okunurluk 8, çeşit 9, söz 9, işçilik 8, adillik 8, "anladım" 8, boss 8, tekrar 8).
- Montevideo: Palacio Salvo'da asılı blok 2 karo yükseldi (zıplayan başını çarpıp dikene düşüyordu), Ciudad Vieja'da bir diken çifti kalktı, meydan basamağındaki dörtlü diken ikiye indi, tahterevalli sözü duvarda sekmeyi söylüyor.
- Ayna (motor): gövdenin ortası boşta, ucu aynadayken de döner. Boss dalışı: son 0,2 sn yeri sabit (`BOSS.diveLock`; 0,35 Muş'ta insan paylı botu düşürdü).
- Oaxaca: kapı raylı çukurun önüne geldi (kuleden atlayıp geçiliyordu; artık 2340 denemenin 232'si aşıyor, eskiden 1927), ışık kapısı önündeki tavşan kalktı, son tabela çözümü söylemiyor (Rufino ipucu verir).
- İpucu kartı yer seçerken halatın ucunu, kanat halkasını ve tekneyi de sayar.
- Montevideo'da açık: ışınlanmanın iniş dalgası (130 px/sn) savurmanınkinden (108) biraz hızlı ve yolcunun yakınında doğuyor, öfkede hız artmıyor (ölçüldü); ilk tahterevalli fırlatmayı öğretmiyor; halatın sağ ucu, üst halkalar ve nazar göstergenin, meydan kapısı DASH düğmesinin altında kalabiliyor; tramvaydaki iki tokmak kadrajın üst kenarında bekliyor.

**Vancouver, Oaxaca (1 Ocak 2027):** elle oynandı, bulgular düzeltildi, yeniden elle oynanmadı.
- Vancouver: 5:13, 11 ölüm, bronz, boss geçildi (yön 9, boss 9, çeşit 6, adillik 6). Martı Gölü 6 ölüm almıştı: halkalar aynı boya indi, bir karo yaklaştı, dörtten üçe düştü, göl 4 karo daraldı; 0,15 sn geç basan da geçiyor. Fraser'ın ikinci tahterevallisi yerine iki halkalı ders geldi (halka sınavdan önce öğretilir, tahterevalli dörtten üçe indi). Tekne yolu 6 karo kısaldı. Ayının sıçraması, toslaması yok: yeni oklar bu boss'ta çıkmaz.
- Oaxaca: ilk tur bitmedi, 14 ölüm; 8'i şelaleden sonraki halatta. Halat bayraklı kıyıdan hiçbir anda tutulamıyordu (400 denemede 0; çözücü üst basamaktan atlayarak geçiyordu): 2 karo alçaldı, kıyı 2 karo uzadı; Günün Parkurları'ndaki kopyası (`oaxaca-10`) da onarıldı. İlk parçaya bayrak eklendi. İkinci tur düzeltilmiş hâliyle bitti: 3:56, 2 ölüm, altın (yön 9, söz 9, boss 8, "anladım" 7); halat ilk denemede tutuldu.
- Bütün halatlı şehirler kıyıdan tutulma için tarandı: kalan iki "tutulamaz" halat üstten (Oaxaca üst yol) ya da tam altından (Bergen) alınıyor.
- Kanıt: `verify-all` vancouver TEMİZ; oaxaca'da beş adım tek koşuda, düşman adımı `--parcali` ile üç koşuda (tek koşu 20 dk sınırını aştı) geçti. Çözücü 129,4 ve 172,2 sn.
Açık: halka ve halat tutma alanı göründüğünden küçük; Oaxaca'da plaka köprüsü düz yürüyünce çözülüyor; Grouse'ta kar yok.

**Tokyo (1 Ocak 2027):** elle oynandı (3:44, 5 ölüm, gümüş; yön 9, boss 9, kamera sakin, söz 7, işçilik 7), bulgular düzeltildi, yeniden elle oynanmadı. Ritim taşlarının sonundaki sıçan ilk trenin altındaki çukura indi; Shinkansen ve su otobüsü koşan yolcudan hızlı, Sumida 8 karo kısaldı; kapı "Gece / Gündüz" diyor. Boss'un sıçrayış oku elle oynanışta okundu; toslaması yok.
Kanıt: `verify-all` tokyo TEMİZ · çözücü 107,4 sn. Açık: öfkeli boss'un ikinci yer dalgası yakındakinin inişine rastlıyor (kural süresi 0,85 sn, değişmedi); "Derin Su" kartı biniş anında tekneyi örtüyor; arkada Skytree yok; yolcu trenin çatısında değil önünde.

**Kyoto (1 Ocak 2027):** elle oynandı (3:55, 4 ölüm, bronz; yön 9, boss 9, kalanlar 8, anladım 7), bulgular düzeltildi, yeniden elle oynanmadı. Beş alçak taş kurbağaları tabela, bayrak ve inişlerden uzak tutuyor; son kapının önünde iki döşeme var (ikisine de basan kapıyı kapatır); Kamo taşları iki karoya dek inip çıkıyor, dokuz eş atlayış altıya indi; Gion ritim taşları fener çizimli; sahneye uymayan sözler düzeldi. Ortak: bütün boss'larda toslama ve sıçrayış ok işaretiyle ayrılıyor.
Kanıt: `verify-all` kyoto TEMİZ · çözücü 105,1 sn · son kapıda düz yürüyen takılıyor. Açık: düşen, suyu yüzüp duvardan sekerek ritim bulmacasını atlayabiliyor; basamak inişinde bir sonraki zemin geç görünüyor; düğmeler ilk nehir taşlarını örtüyor; tek arka plan.

**Seoul (1 Ocak 2027):** elle oynandı (4:16, 4 ölüm, bronz; yön 8, boss 8, söz 9, işçilik 7, anladım 6), bulgular düzeltildi, yeniden elle oynanmadı. İlk sincaptan önce bayrak; su taksisi 9 karo kısaldı; pazarın tezgâhı 4 karo, tente ondan uzak: yürüyüp zıplayan sandıksız geçemez (dash ve duvar sekmesiyle hâlâ aşılır); çiçekli kiraz yerine ginkgo. Ortak kod: döküm duvar (`cast`) Seoul dahil yedi şehirde beyaz çizgili yamalı dikdörtgenler yerine tek tonlu; görünen güvenli basamağın yanındaki yarığa "buraya in" işareti konmaz; iniş yerinin en çok iki karo altındaki diken ve yürüyüp düşülen derin yer artık kadraja giriyor (kenar bakışlarının %0,6'sında kadraj derinleşti, hiçbirinde daralmadı).
Kanıt: `verify-all` seul TEMİZ · düşmanlı parçalar 0 ölüm · çözücü 105,2 sn. Açık: tek arka plan resmi (Myeongdong, Namsan Kulesi, Banpo yok); gelgit havuzu tek ve sonuçsuz; düğmeler yerdeki sincabı örtüyor; ders kartı, tuş işareti ve Checkpoint yazısı halatın başında çakışıyor.

**Bangkok, Beijing (1 Ocak 2027):** ikisi de elle oynandı (Bangkok 4:11, 3 ölüm, bronz; yön 9, boss 9, anladım 9, işçilik 6. Beijing 3:50, 1 ölüm, gümüş; yön 9, boss 8, çeşit 6), bulgular düzeltildi, yeniden elle oynanmadı.
Bangkok: nehir teknesi ve Skytrain hattı kısaldı; tabela tuk-tukun içine zıplanacağını söylüyor, yolcu aracın içinde oturuyor, tuk-tukun altında levha ve kazıklı hat var; düğmeli taşlar yazıdaki gibi altın ve kırmızı, plakaların ardında gong asılı; kertenkele meydan kapısından uzak. Su ipucu renk değil dişli köpük diyor (bütün şehirler).
Beijing: iki uzun uçurtma hattı kısaldı; duran uçurtmada bırakma yönünü ok gösteriyor (bütün uçurtmalı şehirler); düğmeli taşlar yanan kâğıt fener; üçüncü hatıra bulunduğu yeri (Cennet Tapınağı) anlatıyor; iki kişi artık tabelayı yinelemiyor.
Kanıt: `verify-all` bangkok, pekin TEMİZ · düşmanlı parçalar 0 ölüm · çözücü 102,9 ve 117,4 sn (altın süre eski, uzun değerde).
Açık: iki şehirde de tek arka plan resmi var (neon sokağı, hutong, Sur yok); Beijing'de ana yol kolay, boss'un Yağmur ve Üçlü Atış hamleleri aynı cevabı istiyor; su kıyısında iskele dokunmatik düğmelerin altında kalıyor.

**Singapore, Hong Kong (1 Ocak 2027):** ikisi de elle oynandı (Singapore 6:32, 8 ölümün 5'i boss'ta, bronz; yön 9, söz 9, çeşit 7. Hong Kong 4:16, 3 ölüm, bronz; yön 9, boss 8, çeşit 7), bulgular düzeltildi, yeniden elle oynanmadı.
Singapore: üç oklu baca kalktı; Clarke Quay'e yaylı kuleler, Çiçek Kubbesi'ne çatlak camlar geldi, teleferik kısaldı, metro MRT oldu, Merlion tabelası dalış dalgasını söyler, meydan tabelası çözümü söylemez. Hong Kong: liman ve tramvay yolu kısaldı, ortadaki yürüyen merdiven ters akar, iki bacadan ok kalktı, Star Ferry ve Peak Tram kendi çizimini aldı. Bütün şehirlerde: bacadan uzun sekişlerle çıkan da tırmanmayı öğrenmiş sayılır, "Üst Üste Zıpla" balonu okların üstüne yeniden çıkmaz.
Kanıt: verify-all ikisinde temiz (bölüm, doğuş, boss, erişim, eşya), düşmanlı bacaklarda 0 ölüm. Açık: ikisinde de fon yol boyunca aynı; Çiçek Kubbesi camlar yerine yukarı dash ve duvar sekmesiyle de tırmanılabilir (denenmedi); Hong Kong'da boss bayrağın yanında rahat geçiliyor, tramvay yokuş çıkmıyor; iki dalga türünün hızı farklı ama görünüşü aynı.

**Petra, Kathmandu (1 Ocak 2027):** ikisi de elle oynandı (Petra 7:35, 8 ölüm, bronz; yön 9, boss 8, çeşit 6, "anladım" 6. Kathmandu 15 ölümle boss'ta kaldı; söz 9, yön 8, çeşit 5), bulgular düzeltildi, yeniden elle oynanmadı.
Kathmandu: on bir ok tuzağının altısı kalktı; yerine dikenli çukurun üstünde fener merdiveni, dibi dikenli ikinci dua çarkı ve çöken basamaklarla iniş geldi, ilk bayrak öne alındı, çift bacanın tepesine bayrak kondu, araç Safa Tempo oldu, boss tabelası ikinci koşuyu söyler. Petra: Siq'in on iki bacası altıya indi, ortasına bayrak geldi, Hazine'nin çözümünü artık tabela ve baharatçı söylemez, boss tabelası ve "Toprağa Dalış" kartı savrulan kumu anlatır. Yatay telefonda bütün şehirlerde: ipucu kartı üst ve alt yerinden dikeni, oku, bulmaca taşını az örtene oturur (`cardLoad`), düşünce açılan kart yerini bayrakta seçer.
Açık: ikisinde de fon yol boyunca aynı, Petra'da Tiyatro basamakları sandıksız aşılabiliyor, çatlak taş ile ok zamanlaması dar, Kathmandu'da anahtar kapıyı ekran dışında açıyor.

**Hanoi, Isfahan (1 Ocak 2027):** ikisi de boss dahil elle oynandı (Hanoi 5:17, 5 ölüm, bronz; boss 8, adillik 8, söz 6, çeşit 6. Isfahan 5:58, 11 ölüm, madalya yok; boss 9, söz 8, adillik 7, çeşit 6), bulgular düzeltildi, yeniden elle oynanmadı.
Hanoi: ritim taşlarının altı dikenli, Long Biên'de güneş taşından önce iki küre (ikisine de giren geri döner), kurbağa baca ağzından indi, "kılıç" yerine anahtar, Tren Sokağı bilgisi. Isfahan: minare bacasının inişi genişledi, köprü girişindeki duvar yükseldi, havadaki diken taşa indi, Büyük Çarşı bilgisi. Bütün boss'larda: inişin dalgası 0,2 sn kabarıp yola çıkar (`BOSS.waveRise`), ışınlanan boss ikinci halkayı geç açar (`tpHold`), tepesine zıplayan oyuncuyu söz balonu örtmez, boss'a yenilene yol sözü söylenmez, kalkanlı boss daha alçakta asılır (`shieldHover` 135 → 72), plaka telefonda düğmelerin üstünde kalır.
Açık: ikisinde de fon ve baca tekrarı, "Yeni Mekanik" kartları anlattığı şeyi örtebiliyor, Hanoi'de tren ve tekne ~4 sn bekletiyor, Isfahan'da ikinci dalın hedef halkası dikeni gösteriyor.

**Dubai (1 Ocak 2027):** boss dahil elle oynandı (7:26, 23 ölüm, madalya yok; "anladım" 8, boss 8, adillik 6, okunurluk 6, çeşit 6, söz 6), bulgular düzeltildi, yeniden elle oynanmadı.
Çeşme yayları bastıkları taşın bütününü kaplar, ilk çukur üç karo, tabela "basılı in, havada dash at" der; Deira'da baca önüne bayrak, keçinin yolundaki ve bayrağın dibindeki dikenler kalktı, havada duran iki diken taşa indi; ok kutuları bir karo aşağıda; ikinci hatıra Deira'yı, bayrak sözleri kendi parçasını anlatır; parça süsleri yazıldı (`PART_PROPS`), yıldız fener alçak ayaklı; şahin havada kanat çırpar, yerden giden dalga bütün kum rengi boss'larda parlak ve kalın hatlı.
Açık: bütün yolda aynı ufuk, cam köprü çatlak taş gibi, Burj tepesindeki plakanın açtığı perde görünmüyor, ok kutusu bacanın dibinden bakınca hâlâ göstergeye yakın, gece evreninde güneş duruyor, bitiş kartında polaroid sekmeyi örtüyor.

**Shanghai (1 Ocak 2027):** boss dahil elle oynandı (6:00, 9 ölüm, bronz 25 sn ile kaçtı; yön 8, söz 8, "anladım" 8, adillik 6), bulgular düzeltildi, yeniden elle oynanmadı.
Kulenin tepesindeki kurbağanın yerine kenardan inmeyen düşman; tokmaklar göstergenin altına indi; maglev kendi çizimiyle ve iki kata yakın hızla gider (`VEHICLE_SPEED`); üçüncü mantı Yu Bahçesi'nde, hatıra bilgileri yerlerine uydu (Shanghai Kulesi yeni); sıçrayan ejderin ayakları gövdesinde; para kesesi, levha ve flama sanılan süsler kalktı. Bütün şehirlerde geride kalan halkaya çağrılmaz.
Açık: fon ve tuğla yol boyunca aynı, aynı tür baca altı kez, dash halkası kırmızı olduğundan ilk bakışta tehlike sanılabiliyor, ejder kapıya dayanan oyuncuyu çekemiyor.

**Varanasi (1 Ocak 2027):** boss dahil elle oynandı (7:38, 22 ölüm, madalya yok; boss 9, söz 8, çeşit 6, adillik 6), bulgular düzeltildi, yeniden elle oynanmadı.
Son ikiz kulenin yerine uçurtma; ikinci halatın iniş yeri ve kör inişin dibi boş, inişin arasında çatlak basamaklar; çatı bacasının çıkışına ve dokumacıların başına bayrak, keçiyle bayrağın arasında taş; gökte daha iri uçurtmalar. Bütün şehirlerde: halat yakınken halka etiketi çıkmaz, çatlak taşın yanındaki dikene düşene diken anlatılır, savurma kartı boss'un her savuruşta yaklaştığını söyler.
Açık: duvar ağzında yön bırakılınca geri kayma (elle denenmeli), anahtarın açtığı kapı görünmüyor, fon yol boyunca aynı, dikenli ikiz kule iki kez daha geçiyor.

**Taipei (1 Ocak 2027):** boss dahil elle oynandı (9:18, 21 ölüm, madalya yok; yön 8, söz 8, boss 8, okunurluk 6, çeşit 6), bulgular düzeltildi, yeniden elle oynanmadı.
Meydan yolu: son kapı suyun ötesinde, tahterevalliyle fırlanır (ölçüler 1. parçanınkiyle aynı), nazar üst durakta; teleferik terasına bayrak; altı diken kalktı; "usulca basarsan fırlatmaz" ilk tabelada; hatıra bilgileri yerine uydu (Jiufen).
Açık: ritim taşları duvardan atlanabiliyor, çatlak dizisi 3-3-2 iki kez, vapur beklemesi ~5,5 sn, öldüren su kartı geç çıkıyor, fon semtten semte değişmiyor, teleferik kabini tramvay gibi.

**Stockholm (1 Ocak 2027):** boss dahil elle oynandı (8:34, 17 ölüm, madalya yok; çeşit 9, söz 9, boss 9, adillik 6), bulgular düzeltildi, yeniden elle oynanmadı.
Asılı iki bacada sol duvar çıkıntı hizasına uzadı: son sekme sola değil çıkıntıya atar (8 ölüm); vapur bacasının tepesine bayrak; Skansen basamağındaki kirpi kalktı; Slussen tabelası plakanın ne yaptığını söyler. Bütün şehirlerde: kadraj altındaki iniş işareti, üstüne basılmayan düşmanın yerini de kırmızı gösterir.
Açık: trende yolcu havada duruyor gibi, kırmızı teker diken sanılıyor, Vasa kapısının açılışı görünmüyor, ipucu kartı baca tepesini örtebiliyor.

**Brussels (1 Ocak 2027):** boss dahil elle oynandı (5:38, 13 ölüm, bronz; yön 9, çeşit 9, okunurluk 7, adillik 7, boss 8), bulgular düzeltildi, yeniden elle oynanmadı.
Mont des Arts terasının başına bayrak ve oku kesen taş (her ölüm 20-25 sn yineletiyordu); Galeriler çıkışındaki diken bayraktan uzaklaştı; Grand-Place'ta alçak sütunun dibindeki diken bacanın öbür yanına geçti; kuş meydan tabelasının arkasına girmez; üçüncü waffle'ın bilgisi ve bayrak cümleleri kendi yerini anlatır. Bütün şehirlerde: dikenin üstüne yukarıdan düşene "bir adım geriden" denmez, boss'un çatlak şeridinin açık çerçevesi var.
Açık: arka plan 3. parçadan boss'a dek aynı; çizgi roman duvarında çizgi roman karesi yok; sera yalnız arenada.

**Zürich (1 Ocak 2027):** boss dahil elle oynandı (8:29, 20 ölüm, madalya yok; çeşit 10, söz 9, boss 9, adillik 6), bulgular düzeltildi, yeniden elle oynanmadı.
Lindenhof ve Uetliberg'de alçak duvarın dibindeki dikenler geri çekildi ya da kalktı (3 ölüm); Uetliberg'in girişine ve Grossmünster'in balkonuna bayrak; balkon bir karo alçak, dikensiz; gözetleme kulesinin ışık kapısından sonraki iki diken kalktı (ölünce kule baştan çıkılıyordu); Kasa tabelası çapraz dash'i, tramvay tabelası gidiş yönüne zıplamayı söyler; satranç taşları artık göründüğü gibi altın ve mor.
Açık: ayna kenarına sürtünce bazen dönüyor bazen dönmüyor, ışık kaynağı ile alıcısı aynı görünüyor, kule plakasının açtığı uzak kapı görünmüyor, sincap nehir dibinde yürüyor. Öneri: Böögg yenilince arkasındaki odun yığını tutuşsun.

**Quito (1 Ocak 2027):** elle oynandı, her şeyiyle bitti (5:46, 10 ölüm, bronz; "Anladım" 9, boss 8), bulgular düzeltildi, yeniden elle oynanmadı.
Mahzenin dar inişindeki tavşan kalktı (3 ölüm); gölge duvarından bayrağa kadar üç diken öbeği yerine iki tek diken var; kabin ve halat kartlarının adı ayrıldı; tabela mahzene ikinci boşluktan inildiğini söyler. Ortak: ışınlanan boss'un ikinci işareti 0,5 yerine 0,8 sn · nöbet taşından kapaklı kuyuda aşağı inene "tırman" denmez.
Açık: meydan yolunda arkada hâlâ bazilika var (Pichincha'ya özgü fon yok), balon uçurtma tutamağını ve baca kapağını örtüyor, göstergeler perdelerin üstünde siliniyor, kulenin üst sahanlığı dar, düşmanlı tam bot 2. parçada mahzen bayrağında (36,19) takılıyor (önceki sürümde de; zayıf bot geçiyor).

**La Paz, Toronto (1 Ocak 2027):** ikisi de boss dahil baştan sona elle oynandı (La Paz 6:25, 17 ölüm, adillik 7, boss 9; Toronto 9:14, 22 ölüm, adillik 5, boss 9; ikisinde de madalya yok), bulgular düzeltildi, yeniden elle oynanmadı.
La Paz: karşı ağırlıkta kırmızı kabin kefeye yaklaştı ve tabelası kefeyi dibe batırıp yukarı dash'i söyler; meydanda terazi tahtası üç karo, uçurtma bir karo alçak; üç parçanın giriş dikeni duvarın dibinden çıktı, son bacanın üstündeki diken kaydı.
Toronto: EdgeWalk'ta bacadan sonraki terasa bayrak ve ok siperi; damıtımevi, meydan kapısı ve Niagara duvarının ardındaki "iş bitti" dikenleri kalktı; ikinci şelalenin adası bir karo uzadı; sis kum sarısı değil sis rengi; PATH ve kule sözleri düzeldi.
Ortak: meydan kapısından geçince eski konuşma balonu kapanır · boss'un izleyen nişan halkası kehribar ve koyu altlıklı · uçuş tüyü tüy biçiminde · şelaledeki tek karoluk boşluk kapalı çizilir · sarkaç halatı kaçırana baca değil halat anlatılır · dibinde ışınlanma kapısı olan kuyuda "tırman" denmez · ok uyarısı "biri geçince hemen ilerle" der.
Açık: La Paz'da fon parçadan parçaya değişmiyor, nazar boncuğu meydanın girişinden görünüyor, teleferiğin okları duran yolcuya hiç değmiyor. Toronto'da kaz kapanan kepengin içinden yürüyor, ipucu kutusu halatın üstünü ve oyun çubuğu sol uçtaki boss'u örtüyor, tadım odası boş bir çıkmaz, Norman Kulesi'nin ilk bayrağına ok hattından atlanıyor, halat güvenli yerde bir kez öğretilmiyor.

**Pisa (31 Aralık 2026):** elle oynandı (5:24, 11 ölüm, bronz), bulgular düzeltildi, yeniden elle oynanmadı.
Haksız ölüm: tam gerilen bambu atışı tavan dikenine çarpıyordu, noktalı yay ise temiz geçiyor gösteriyordu; o dikenler kalktı ve yay artık gerçek kalkış yerinden, tam zamanında basışın hızıyla ve gövdeyle ölçülür, dikene değecek yol kırmızı çarpıyla biter (bütün bambulu şehirler).
Bahçedeki tavan dikeni iki karo ileride, kulenin orta katındaki tek karo oldu. Tavanda dikene değene ipucu kapıyı değil dikeni anlatır; sarkaç ipucu dash'siz tutunmayı söyler; boss'un üç adım kartında üçüncü adım "şimdi" gibi sarı yanmaz.
Vaftizhane'de yankı plakası kapıya üç karo yaklaştı (yavaş oyuncuya 0,4 sn kalıyordu), kapının ardındaki hücum eden düşman yürüyen oldu. Yer dalgası kullanan bütün boss'lar basıldıktan sonra ilk dalgayı 0,35 sn geç yollar. Boss botu bulduğu güvenli planı bir sonraki dilimde de dener (unutup düşüyordu).
Açık: baca ağzında son sekme 2-3 piksel kısa kalabiliyor (üç baca aynı biçimde bitiyor).

**Nürnberg (31 Aralık 2026):** elle oynandı (4:37, 5 ölüm, gümüş, %100 koşu), bulgular düzeltildi, yeniden elle oynanmadı.
Oyuncak Rafı'nda inişler genişledi, vagondaki pasta bir karo alçaldı, saatçideki ikinci pastanın önündeki diken kalktı, bacadaki ok tuzağı ekrana girdi; tabelalar plakanın her basışta çevirdiğini ve kuyuda kapıya değip geri çekilmeyi söyler.
Ortak: takılınca çıkan ipucu çukurun dibindeki dikene düşene "bir adım geriden koş" demez, küçük yolcuya dash'i söyler · madalya temposu noktası renk değiştirince bir an büyür (altının sessizce gümüşe dönmesi).
Açık: DASH ve ZIPLA dört yerde bulmacanın parçasını örtüyor (fare delikleri, Dürer Evi'nin alt katları, kuyudaki plaka).

**Şian, Bakü (31 Aralık 2026):** ikisi de elle oynandı (Şian 4:36 ve 7 ölüm, bronz; Bakü 3:58 ve 0 ölüm, gümüş), bulgular düzeltildi, yeniden elle oynanmadı.
Şian: ilk plakanın üstündeki alçak tavan kalktı, Çan Kulesi'nin sekme bacası iki karo aşağı uzadı, Mıknatıslı Kapı'nın taşları iki karo alçaldı (düz zıplayış yetişir).
Bakü: harita aynı; tabelalar ince havadan aşağı basarak inildiğini ve Son Kule'nin plakasının yerini söyler.
Ortak: dash düşmanın dibinde bitse de ezer (`DASH_WAKE`) · tabela ile kişi yan yanaysa yakın olan konuşur · boss savurmasında kaç savurma kaldığı noktayla görünür, bölgesi çerçeveli · kalkanla yukarıda duran boss'un yazısı üst kartın altında kalmaz · yolcuyla giden yazı tektir · küçülme kapısının ve (küçükken) ince havanın üstüne diken işareti binmez.
Açık: Bakü'de yankı kapısının ötesindeki zemin atlamadan görünmüyor; Şian'da DASH düğmesi boss'un sağdaki plakasını örtüyor, kuyunun dibindeki silah rafı öldürücü sanılıyor.

**Houston, Cenevre (31 Aralık 2026):** ikisi de elle oynandı (Houston 6:30 ve 16 ölüm, madalya yok; Cenevre 5:05 ve 11 ölüm, bronz), bulgular düzeltildi, yeniden elle oynanmadı.
Houston: üç baca çıkışındaki diken kalktı (ilki ritim taşlı kuyu, ikisi çatlak taş), tabelanın dibindeki kurbağa gitti, feribot suya oturdu, tabelalar dash'i ve vinçlerdeki taşların sırasını söyler.
Cenevre: vapurların önündeki sahanlık iki karo alçaldı (ok bayrağın ve tabelanın üstünden geçiyordu); tabelalar duran okun da yaktığını, tramvaya üstten binildiğini söyler.
Ortak: son kademe boss'un ışınlanması "1/2, 2/2" diye sayılır ve kaybolunca canları havada kalmaz · tırmanılan bacaya "Şimdi İçine Gir" diye geri çağrılmaz · Valletta ve Ushuaia boss tabelası öfkenin ilk vuruşta geldiğini söyler.
Açık: Cenevre'de mıknatıs kapıları düğmelerin ve üst kartın altında kalıyor, iki vapurun süresi farklı; Houston'da üst kart tavan taşlarını örtüyor, "Aşağı bas, bırak" ipucu anlaşılmadı, kişinin balonu tabelanın önüne geçiyor.

**On yeni şehir (28 Aralık 2026, 613c609 üstünde).** Selanik, Mostar, Brugge, Mérida, Bogotá, Albuquerque, Paro, Şiraz, Mumbai, Nara: hepsi Çok Zor, her biri kendi mekaniği
(`game/marvels.ts`), özelliği ve mücadelesiyle. Kanıt: onu da `verify-all` altı adımından geçti (L Y B E T D); otomatik oynatmanın kareleri okundu, hiçbiri elle oynanmadı.
Eski haritalardan yalnız Bakü ile Valparaíso değişti (doğuş yanına basamak), ikisi yeniden doğrulandı, çözücü süreleri aynı.
**Netlik ve devrilen sütun (aynı gün, kullanıcı).** Telefonda tuval ekranın kendi pikselinde, karakterin çevresindeki bulanık hale kalktı, ışık örtüsü yolcuyu
soldurmuyor. Devrilen sütunda düşme giderildi, köprünün ucuna yürüyerek çıkılıyor, vuruş ilk engelde hayaletle gösteriliyor; Napoli, Valletta ve Los Angeles yeniden doğrulandı.
Napoli'nin düşman denetimi önce düştü: oyun değil bot takılıyordu (kısa yoldan sonra izini kaybediyordu), düzeltildi; ikinci sütunda insan payı 0,6 sn.
İncelemede düzelenler: Co-op'ta kaybolan ok eşi göğe ışınlıyordu, bayrakta altın yük kayboluyordu, şemsiyeli hayalet reddediliyordu, hamurda alev duruyordu, hareketi azalt açıkken uyarı görünmüyordu.

## 4. iPhone’da Denenecekler (Burada Denenemedi)

1. Kulaklığı çıkar, telefon ya da Siri gelsin, uygulamadan çıkıp dön: müzik ve efektler geri geliyor mu? Sessiz anahtarı açıkken ne oluyor?
2. Şehrin ortasında uygulamayı kapat, yeniden aç: kart "Bayraktan Sür" diyor mu, süre ve hatıralar duruyor mu?
3. Boss vuruşu ve doğa sesi telefon hoparlöründe duyuluyor mu, rahatsız ediyor mu?
4. Alt kenardan yukarı iterken ana ekrana dönüyor mu; köşede Denetim Merkezi açılıyor mu?
5. Zıplama ve dash parmağa anında cevap veriyor mu; 10 dakikada başparmak yoruluyor mu?
6. Çentik, alt çubuk, sağa ve sola yatırma: kesilen yazı ya da düğme var mı (Şehirler listesi, yenilik notu)?
7. Fotoğraf Kipi → Görüntüyü Kaydet: izin sorusu çıkıyor mu, kayıt oluyor mu?
8. Yirmi dakika oyunda ısınma ve pil; uçak kipinde açılış ve bir şehri bitirme.
9. Xcode: arşiv ve TestFlight (gizlilik bildirimi yalnız dosya olarak denetlendi, derlenmedi).
10. Düşük Güç Modu açıkken görüntü keskin kalıyor mu? İki başparmak aynı anda, 3-2-1 sayımında basılı tutarak: hepsi sayılıyor mu?
11. Ana menüde ve Mola'da beş dakika bekle: telefon ısınıyor mu?
12. Uygulamada Ayarlar → Gizlilik ve Destek: üç sayfa da kayıyor ve geri dönülebiliyor mu?
13. Boss'un saldırı öncesi sesi hoparlörde duyuluyor mu?
14. On yeni şehrin mekanikleri parmakla: San José'de kancaya dash, Valletta'da topta yön seçme, Harbin'de bloğa dash, Chiang Mai'de alevi yetiştirme rahat mı?
15. Alt ya da yan kenardan bir kez çekince oyun kapanmamalı, ikinci çekişte kapanmalı (`SceneDelegate.swift`; Xcode'da da derlenmedi).
16. Uçurum kenarında durunca ekranın altında dip işareti (kırmızı diş: diken, açık çizgi: basılacak yer) okunuyor mu, tuşların altında kalıyor mu?
17. Son on şehrin mekanikleri parmakla: Selanik'te şemsiyeyi basılı tutmak, Albuquerque'de balonun alevi, Nara'da hamurdan sıçramak, Şiraz'da ışıkla yürümek rahat mı?

## 5. Kalan Riskler

- Gerçek iPhone, iki kişilik Co-op ve veritabanıyla hayalet yarışı denenmedi.
- 166 şehrin toplu erişim, toplama ve düşman kanıtı yok (kullanıcı kararı); eski şehirlerin haritası değişmediği için önceki kanıtları geçerli.
- Alan raporlarındaki bulgular tek gözden geçti, ikinci bir göz çürütmeye çalışmadı.

**Commit öncesi kanıt (düzeltmeler):** tip denetimi temiz · etkilenen testler 65 dosya, 2.081 geçti · üretim derlemesi geçti · Krakov `verify-all` altı adım TEMİZ (215 sn) ·
olumsuz deneme: Rahat Mod'da başlayıp ayarı kapatarak bitirilen yarım koşu kayda `relaxed: true` yazıldı.

## 6. Şehirler (En Yeniden Eskiye)

<!-- sehirler:basla -->
| # | Şehir | Puan | Kanıt | Zayıf yan ve yapılan | Ölçü |
|---|---|---|---|---|---|
| 1 | Nara (Asya, Çok Zor) `nara` | - | - | - | 445 sütun · bayrak 8 (en uzun ara 63) · düz 16 · düşman 3, ok 3 · zamanlama 123/15 tür · çözücü 110.1 sn · boss 22 sn |
| 2 | Mumbai (Asya, Çok Zor) `mumbai` | - | - | - | 436 sütun · bayrak 9 (en uzun ara 64) · düz 16 · düşman 2, ok 1 · zamanlama 51/7 tür · çözücü 108.2 sn · boss 36 sn |
| 3 | Şiraz (Asya, Çok Zor) `siraz` | - | - | - | 370 sütun · bayrak 7 (en uzun ara 64) · düz 12 · düşman 2, ok 4 · zamanlama 161/8 tür · çözücü 111.4 sn · boss 24 sn |
| 4 | Paro (Asya, Çok Zor) `paro` | - | - | - | 386 sütun · bayrak 7 (en uzun ara 67) · düz 14 · düşman 2, ok 4 · zamanlama 48/8 tür · çözücü 105.8 sn · boss 26 sn |
| 5 | Albuquerque (Amerika, Çok Zor) `albuquerque` | - | - | - | 411 sütun · bayrak 10 (en uzun ara 52) · düz 15 · düşman 0, ok 5 · zamanlama 55/10 tür · çözücü 115.3 sn · boss 28 sn |
| 6 | Bogotá (Amerika, Çok Zor) `bogota` | - | - | - | 424 sütun · bayrak 8 (en uzun ara 62) · düz 15 · düşman 2, ok 6 · zamanlama 55/9 tür · çözücü 117.8 sn · boss 32 sn |
| 7 | Mérida (Amerika, Çok Zor) `merida` | - | - | - | 470 sütun · bayrak 7 (en uzun ara 70) · düz 15 · düşman 2, ok 8 · zamanlama 66/8 tür · çözücü 102.3 sn · boss 21 sn |
| 8 | Brugge (Avrupa, Çok Zor) `brugge` | - | - | - | 337 sütun · bayrak 7 (en uzun ara 52) · düz 14 · düşman 2, ok 3 · zamanlama 48/7 tür · çözücü 90.7 sn · boss 29 sn |
| 9 | Mostar (Avrupa, Çok Zor) `mostar` | - | - | - | 354 sütun · bayrak 9 (en uzun ara 48) · düz 16 · düşman 2, ok 2 · zamanlama 88/7 tür · çözücü 98.2 sn · boss 22 sn |
| 10 | Selanik (Avrupa, Çok Zor) `selanik` | - | - | - | 452 sütun · bayrak 12 (en uzun ara 57) · düz 16 · düşman 1, ok 2 · zamanlama 48/7 tür · çözücü 112 sn · boss 28 sn |
| 11 | Chiang Mai (Asya, Çok Zor) `chiangmai` | - | altı adım yeni haritayla (27 Aralık 2026; eşyalar bayrak bayrak, düşmanlar üç tohumda ayrı koştu) · gözle oynandı | - | 494 sütun · bayrak 10 (en uzun ara 61) · düz 16 · düşman 6, ok 4 · zamanlama 69/7 tür · çözücü 134.6 sn · boss 22 sn |
| 12 | Harbin (Asya, Çok Zor) `harbin` | - | altı adım yeni haritayla (27 Aralık 2026) · gözle oynandı | - | 361 sütun · bayrak 9 (en uzun ara 47) · düz 15 · düşman 4, ok 2 · zamanlama 45/7 tür · çözücü 103.1 sn · boss 27 sn |
| 13 | Agra (Asya, Çok Zor) `agra` | - | verify-all altı adım (25 Aralık 2026) · gözle oynandı (27 Aralık 2026) | - | 365 sütun · bayrak 8 (en uzun ara 56) · düz 16 · düşman 4, ok 2 · zamanlama 48/7 tür · çözücü 104.2 sn · boss 28 sn |
| 14 | San José (Amerika, Çok Zor) `sanjose` | - | verify-all altı adım (25 Aralık 2026) · gözle oynandı (27 Aralık 2026) | - | 598 sütun · bayrak 16 (en uzun ara 53) · düz 16 · düşman 3, ok 2 · zamanlama 177/10 tür · çözücü 102.5 sn · boss 36 sn |
| 15 | Ushuaia (Amerika, Çok Zor) `ushuaia` | - | altı adım yeni haritayla (27 Aralık 2026; eşyalar bayrak bayrak) · gözle oynandı | - | 453 sütun · bayrak 9 (en uzun ara 68) · düz 16 · düşman 3, ok 4 · zamanlama 59/7 tür · çözücü 107.3 sn · boss 18 sn |
| 16 | Guanajuato (Amerika, Çok Zor) `guanajuato` | - | verify-all altı adım (25 Aralık 2026) · gözle oynandı (27 Aralık 2026) | - | 418 sütun · bayrak 9 (en uzun ara 72) · düz 14 · düşman 0, ok 1 · zamanlama 43/7 tür · çözücü 105.8 sn · boss 30 sn |
| 17 | Karlovy Vary (Avrupa, Çok Zor) `karlovyvary` | - | verify-all altı adım (25 Aralık 2026) · gözle oynandı (27 Aralık 2026) | - | 379 sütun · bayrak 12 (en uzun ara 49) · düz 16 · düşman 4, ok 2 · zamanlama 95/7 tür · çözücü 116.2 sn · boss 30 sn |
| 18 | Bern (Avrupa, Çok Zor) `bern` | - | altı adım yeni haritayla (27 Aralık 2026) · gözle oynandı | - | 485 sütun · bayrak 14 (en uzun ara 55) · düz 14 · düşman 2, ok 5 · zamanlama 155/11 tür · çözücü 102.4 sn · boss 25 sn |
| 19 | Valletta (Avrupa, Çok Zor) `valletta` | - | altı adım yeni haritayla (27 Aralık 2026; düşmanlar üç tohumda 0 ölüm) · gözle oynandı | - | 403 sütun · bayrak 9 (en uzun ara 66) · düz 16 · düşman 7, ok 1 · zamanlama 59/10 tür · çözücü 121.9 sn · boss 21 sn |
| 20 | Oslo (Avrupa, Çok Zor) `oslo` | - | verify-all altı adım (25 Aralık 2026) · gözle oynandı (27 Aralık 2026) | - | 451 sütun · bayrak 9 (en uzun ara 73) · düz 16 · düşman 0, ok 3 · zamanlama 106/11 tür · çözücü 86.6 sn · boss 29 sn |
| 21 | Kuala Lumpur (Asya, Çok Zor) `kualalumpur` | - | gözle oynandı (27 Aralık 2026) | - | 541 sütun · bayrak 17 (en uzun ara 66) · düz 16 · düşman 3, ok 3 · zamanlama 80/11 tür · çözücü 124.6 sn · boss 18 sn |
| 22 | Tiflis (Asya, Çok Zor) `tiflis` | - | gözle oynandı (27 Aralık 2026) | - | 555 sütun · bayrak 18 (en uzun ara 54) · düz 16 · düşman 2, ok 4 · zamanlama 133/14 tür · çözücü 132.5 sn · boss 44 sn |
| 23 | Yogyakarta (Asya, Çok Zor) `yogyakarta` | - | gözle oynandı (27 Aralık 2026) | - | 489 sütun · bayrak 15 (en uzun ara 57) · düz 16 · düşman 4, ok 1 · zamanlama 144/13 tür · çözücü 116.3 sn · boss 27 sn |
| 24 | Chongqing (Asya, Çok Zor) `chongqing` | - | gözle oynandı (27 Aralık 2026) | - | 544 sütun · bayrak 17 (en uzun ara 65) · düz 16 · düşman 4, ok 3 · zamanlama 79/11 tür · çözücü 121.5 sn · boss 30 sn |
| 25 | Montreal (Amerika, Çok Zor) `montreal` | - | gözle oynandı (27 Aralık 2026) | - | 541 sütun · bayrak 14 (en uzun ara 55) · düz 16 · düşman 1, ok 2 · zamanlama 109/9 tür · çözücü 124.9 sn · boss 29 sn |
| 26 | Panama (Amerika, Çok Zor) `panama` | - | gözle oynandı (27 Aralık 2026) | - | 566 sütun · bayrak 16 (en uzun ara 53) · düz 16 · düşman 5, ok 4 · zamanlama 67/12 tür · çözücü 135.1 sn · boss 26 sn |
| 27 | Los Angeles (Amerika, Çok Zor) `losangeles` | - | gözle oynandı (27 Aralık 2026) | - | 610 sütun · bayrak 16 (en uzun ara 60) · düz 16 · düşman 2, ok 2 · zamanlama 96/11 tür · çözücü 136.8 sn · boss 25 sn |
| 28 | Valensiya (Avrupa, Çok Zor) `valensiya` | - | - | - | 687 sütun · bayrak 19 (en uzun ara 52) · düz 16 · düşman 1, ok 0 · zamanlama 211/13 tür · çözücü 130.4 sn · boss 40 sn |
| 29 | Dublin (Avrupa, Çok Zor) `dublin` | - | - | - | 487 sütun · bayrak 15 (en uzun ara 53) · düz 15 · düşman 3, ok 5 · zamanlama 83/14 tür · çözücü 121.4 sn · boss 30 sn |
| 30 | Napoli (Avrupa, Çok Zor) `napoli` | - | - | - | 515 sütun · bayrak 16 (en uzun ara 54) · düz 16 · düşman 2, ok 5 · zamanlama 75/9 tür · çözücü 127.9 sn · boss 35 sn |
| 31 | Dunhuang (Asya, Çok Zor) `dunhuang` | - | - | - | 575 sütun · bayrak 15 (en uzun ara 71) · düz 15 · düşman 2, ok 2 · zamanlama 226/12 tür · çözücü 133.8 sn · boss 32 sn |
| 32 | Kanazawa (Asya, Çok Zor) `kanazawa` | - | - | - | 681 sütun · bayrak 23 (en uzun ara 42) · düz 16 · düşman 4, ok 3 · zamanlama 280/11 tür · çözücü 139.4 sn · boss 24 sn |
| 33 | Şian (Asya, Çok Zor) `sian` | - | - | - | 556 sütun · bayrak 17 (en uzun ara 57) · düz 16 · düşman 3, ok 3 · zamanlama 256/13 tür · çözücü 124 sn · boss 26 sn |
| 34 | Bakü (Asya, Çok Zor) `baku` | - | - | - | 503 sütun · bayrak 15 (en uzun ara 54) · düz 16 · düşman 3, ok 3 · zamanlama 139/11 tür · çözücü 135 sn · boss 26 sn |
| 35 | Nazca (Amerika, Çok Zor) `nazca` | - | - | - | 593 sütun · bayrak 14 (en uzun ara 58) · düz 16 · düşman 1, ok 2 · zamanlama 295/13 tür · çözücü 116 sn · boss 25 sn |
| 36 | Uyuni (Amerika, Çok Zor) `uyuni` | - | - | - | 548 sütun · bayrak 15 (en uzun ara 52) · düz 16 · düşman 1, ok 2 · zamanlama 234/7 tür · çözücü 126.7 sn · boss 21 sn |
| 37 | Houston (Amerika, Çok Zor) `houston` | - | - | - | 668 sütun · bayrak 12 (en uzun ara 73) · düz 14 · düşman 3, ok 0 · zamanlama 475/7 tür · çözücü 137.3 sn · boss 24 sn |
| 38 | Cenevre (Avrupa, Çok Zor) `cenevre` | - | - | - | 544 sütun · bayrak 15 (en uzun ara 55) · düz 16 · düşman 1, ok 1 · zamanlama 263/11 tür · çözücü 130.9 sn · boss 25 sn |
| 39 | Nürnberg (Avrupa, Çok Zor) `nurnberg` | - | - | - | 481 sütun · bayrak 14 (en uzun ara 49) · düz 16 · düşman 4, ok 1 · zamanlama 157/12 tür · çözücü 135.5 sn · boss 28 sn |
| 40 | Pisa (Avrupa, Çok Zor) `pisa` | - | - | - | 619 sütun · bayrak 15 (en uzun ara 63) · düz 16 · düşman 4, ok 0 · zamanlama 244/10 tür · çözücü 128.9 sn · boss 25 sn |
| 41 | Siem Reap (Asya, Çok Zor) `siemreap` | - | - | - | 512 sütun · bayrak 13 (en uzun ara 55) · düz 16 · düşman 4, ok 1 · zamanlama 134/9 tür · çözücü 111.7 sn · boss 30 sn |
| 42 | Manila (Asya, Çok Zor) `manila` | - | - | - | 569 sütun · bayrak 16 (en uzun ara 60) · düz 15 · düşman 6, ok 4 · zamanlama 130/13 tür · çözücü 124.5 sn · boss 23 sn |
| 43 | Ulan Batur (Asya, Çok Zor) `ulanbator` | - | - | - | 552 sütun · bayrak 14 (en uzun ara 61) · düz 14 · düşman 6, ok 2 · zamanlama 53/8 tür · çözücü 139.6 sn · boss 35 sn |
| 44 | Osaka (Asya, Çok Zor) `osaka` | - | - | - | 686 sütun · bayrak 15 (en uzun ara 70) · düz 16 · düşman 2, ok 1 · zamanlama 312/8 tür · çözücü 137.3 sn · boss 29 sn |
| 45 | La Paz (Amerika, Çok Zor) `lapaz` | - | - | - | 557 sütun · bayrak 18 (en uzun ara 60) · düz 16 · düşman 3, ok 1 · zamanlama 109/10 tür · çözücü 122.3 sn · boss 26 sn |
| 46 | Toronto (Amerika, Çok Zor) `toronto` | - | - | - | 553 sütun · bayrak 16 (en uzun ara 72) · düz 16 · düşman 4, ok 6 · zamanlama 292/12 tür · çözücü 127.2 sn · boss 26 sn |
| 47 | Kito (Amerika, Çok Zor) `kito` | - | - | - | 593 sütun · bayrak 16 (en uzun ara 66) · düz 16 · düşman 3, ok 2 · zamanlama 244/8 tür · çözücü 133.4 sn · boss 29 sn |
| 48 | Zürih (Avrupa, Çok Zor) `zurih` | - | - | - | 587 sütun · bayrak 18 (en uzun ara 47) · düz 16 · düşman 4, ok 2 · zamanlama 65/12 tür · çözücü 136.4 sn · boss 22 sn |
| 49 | Brüksel (Avrupa, Çok Zor) `bruksel` | - | - | - | 442 sütun · bayrak 10 (en uzun ara 75) · düz 16 · düşman 4, ok 3 · zamanlama 54/11 tür · çözücü 135.1 sn · boss 39 sn |
| 50 | Stokholm (Avrupa, Çok Zor) `stokholm` | - | - | - | 557 sütun · bayrak 18 (en uzun ara 52) · düz 16 · düşman 3, ok 1 · zamanlama 200/11 tür · çözücü 133 sn · boss 27 sn |
| 51 | Taipei (Asya, Çok Zor) `taipei` | - | - | - | 789 sütun · bayrak 20 (en uzun ara 71) · düz 15 · düşman 4, ok 0 · zamanlama 136/12 tür · çözücü 125.6 sn · boss 19 sn |
| 52 | Varanasi (Asya, Çok Zor) `varanasi` | - | - | - | 715 sütun · bayrak 23 (en uzun ara 66) · düz 13 · düşman 4, ok 0 · zamanlama 94/7 tür · çözücü 137.3 sn · boss 22 sn |
| 53 | Shanghai (Asya, Çok Zor) `sanghay` | - | - | - | 675 sütun · bayrak 20 (en uzun ara 66) · düz 15 · düşman 4, ok 0 · zamanlama 119/11 tür · çözücü 110.6 sn · boss 20 sn |
| 54 | Dubai (Asya, Çok Zor) `dubai` | - | - | - | 672 sütun · bayrak 17 (en uzun ara 75) · düz 12 · düşman 4, ok 8 · zamanlama 136/11 tür · çözücü 109.5 sn · boss 38 sn |
| 55 | İsfahan (Asya, Çok Zor) `isfahan` | - | - | - | 609 sütun · bayrak 21 (en uzun ara 46) · düz 16 · düşman 7, ok 5 · zamanlama 169/13 tür · çözücü 90.4 sn · boss 30 sn |
| 56 | Hanoi (Asya, Çok Zor) `hanoi` | - | - | - | 617 sütun · bayrak 23 (en uzun ara 44) · düz 15 · düşman 4, ok 10 · zamanlama 148/12 tür · çözücü 101.5 sn · boss 22 sn |
| 57 | Petra (Asya, Çok Zor) `petra` | - | - | - | 669 sütun · bayrak 22 (en uzun ara 63) · düz 15 · düşman 4, ok 16 · zamanlama 177/10 tür · çözücü 116.5 sn · boss 37 sn |
| 58 | Katmandu (Asya, Çok Zor) `kathmandu` | - | - | - | 862 sütun · bayrak 23 (en uzun ara 75) · düz 16 · düşman 4, ok 6 · zamanlama 204/13 tür · çözücü 139.9 sn · boss 32 sn |
| 59 | Singapur (Asya, Çok Zor) `singapur` | - | - | - | 852 sütun · bayrak 20 (en uzun ara 70) · düz 16 · düşman 2, ok 7 · zamanlama 201/13 tür · çözücü 135.2 sn · boss 28 sn |
| 60 | Hong Kong (Asya, Zor) `hongkong` | - | - | - | 659 sütun · bayrak 13 (en uzun ara 72) · düz 29 · düşman 4, ok 7 · zamanlama 71/9 tür · çözücü 102.1 sn · boss 20 sn |
| 61 | Jaipur (Asya, Orta) `jaipur` | - | - | - | 533 sütun · bayrak 10 (en uzun ara 73) · düz 79 · düşman 5, ok 0 · zamanlama 14/2 tür · çözücü 88.5 sn · boss 27 sn · **düz yol** |
| 62 | Semerkant (Asya, Zor) `semerkant` | - | - | - | 585 sütun · bayrak 12 (en uzun ara 71) · düz 67 · düşman 5, ok 0 · zamanlama 88/7 tür · çözücü 106.2 sn · boss 34 sn · **düz yol** |
| 63 | Bangkok (Asya, Orta) `bangkok` | - | - | - | 609 sütun · bayrak 12 (en uzun ara 72) · düz 58 · düşman 7, ok 0 · zamanlama 128/8 tür · çözücü 104.5 sn · boss 23 sn · **düz yol** |
| 64 | Pekin (Asya, Zor) `pekin` | - | - | - | 683 sütun · bayrak 15 (en uzun ara 65) · düz 62 · düşman 6, ok 0 · zamanlama 74/4 tür · çözücü 124.7 sn · boss 33 sn · **düz yol** |
| 65 | Seul (Asya, Orta) `seul` | - | - | - | 651 sütun · bayrak 12 (en uzun ara 72) · düz 87 · düşman 10, ok 0 · zamanlama 17/3 tür · çözücü 104.3 sn · boss 19 sn · **düz yol** |
| 66 | Kyoto (Asya, Kolay) `kyoto` | - | gözle oynandı (1 Ocak 2027) | - | 621 sütun · bayrak 13 (en uzun ara 72) · düz 67 · düşman 9, ok 0 · zamanlama 46/7 tür · çözücü 105.1 sn · boss 27 sn · **düz yol** |
| 67 | Tokyo (Asya, Orta) `tokyo` | - | - | - | 657 sütun · bayrak 13 (en uzun ara 66) · düz 74 · düşman 8, ok 0 · zamanlama 22/5 tür · çözücü 107.4 sn · boss 25 sn · **düz yol** |
| 68 | Vancouver (Amerika, Çok Zor) `vancouver` | - | gözle oynandı (1 Ocak 2027) | - | 753 sütun · bayrak 29 (en uzun ara 60) · düz 16 · düşman 3, ok 0 · zamanlama 146/9 tür · çözücü 129.4 sn · boss 22 sn |
| 69 | Oaxaca (Amerika, Çok Zor) `oaxaca` | - | gözle oynandı (1 Ocak 2027) | - | 713 sütun · bayrak 24 (en uzun ara 52) · düz 16 · düşman 3, ok 0 · zamanlama 108/11 tür · çözücü 172.2 sn · boss 25 sn |
| 70 | Montevideo (Amerika, Çok Zor) `montevideo` | - | gözle oynandı (1 Ocak 2027) | - | 749 sütun · bayrak 27 (en uzun ara 55) · düz 16 · düşman 4, ok 0 · zamanlama 157/12 tür · çözücü 127 sn · boss 20 sn |
| 71 | Valparaíso (Amerika, Çok Zor) `valparaiso` | - | gözle oynandı (1 Ocak 2027) | - | 572 sütun · bayrak 18 (en uzun ara 42) · düz 16 · düşman 4, ok 7 · zamanlama 126/10 tür · çözücü 115 sn · boss 27 sn |
| 72 | Cartagena (Amerika, Çok Zor) `cartagena` | - | gözle oynandı, boss bitti (2 Ocak 2027) | - | 635 sütun · bayrak 20 (en uzun ara 64) · düz 16 · düşman 4, ok 14 · zamanlama 131/10 tür · çözücü 192.8 sn · boss 41 sn |
| 73 | Québec (Amerika, Çok Zor) `quebec` | - | gözle oynandı, boss bitti (2 Ocak 2027) | - | 586 sütun · bayrak 18 (en uzun ara 56) · düz 16 · düşman 4, ok 7 · zamanlama 83/11 tür · çözücü 104.6 sn · boss 29 sn |
| 74 | Honolulu (Amerika, Çok Zor) `honolulu` | - | - | - | 989 sütun · bayrak 22 (en uzun ara 72) · düz 14 · düşman 13, ok 7 · zamanlama 119/12 tür · çözücü 167.6 sn · boss 33 sn |
| 75 | New Orleans (Amerika, Çok Zor) `neworleans` | - | - | - | 575 sütun · bayrak 15 (en uzun ara 56) · düz 13 · düşman 3, ok 8 · zamanlama 212/12 tür · çözücü 108.5 sn · boss 54 sn · **uzun boss** |
| 76 | Chicago (Amerika, Zor) `chicago` | - | - | - | 557 sütun · bayrak 13 (en uzun ara 64) · düz 21 · düşman 6, ok 6 · zamanlama 77/6 tür · çözücü 104.8 sn · boss 54 sn · **uzun boss** |
| 77 | San Francisco (Amerika, Zor) `sanfrancisco` | - | gözle oynandı (27 Aralık 2026) | - | 525 sütun · bayrak 11 (en uzun ara 70) · düz 76 · düşman 4, ok 0 · zamanlama 34/3 tür · çözücü 88.4 sn · boss 51 sn · **düz yol, uzun boss** |
| 78 | Cusco (Amerika, Zor) `cusco` | - | - | - | 497 sütun · bayrak 10 (en uzun ara 73) · düz 58 · düşman 6, ok 0 · zamanlama 71/4 tür · çözücü 82.7 sn · boss 30 sn · **düz yol** |
| 79 | Buenos Aires (Amerika, Zor) `buenosaires` | - | gözle oynandı (27 Aralık 2026) | - | 525 sütun · bayrak 11 (en uzun ara 57) · düz 55 · düşman 6, ok 0 · zamanlama 51/3 tür · çözücü 87 sn · boss 47 sn · **düz yol, uzun boss** |
| 80 | Rio de Janeiro (Amerika, Orta) `rio` | - | - | - | 621 sütun · bayrak 10 (en uzun ara 74) · düz 43 · düşman 8, ok 0 · zamanlama 26/3 tür · çözücü 100.9 sn · boss 27 sn · **düz yol** |
| 81 | Havana (Amerika, Kolay) `havana` | - | - | - | 569 sütun · bayrak 12 (en uzun ara 66) · düz 77 · düşman 7, ok 0 · zamanlama 56/6 tür · çözücü 89.7 sn · boss 16 sn · **düz yol** |
| 82 | Meksiko (Amerika, Orta) `meksiko` | - | - | - | 613 sütun · bayrak 13 (en uzun ara 68) · düz 104 · düşman 6, ok 0 · zamanlama 6/1 tür · çözücü 104.4 sn · boss 18 sn · **düz yol** |
| 83 | New York (Amerika, Orta) `newyork` | - | - | - | 599 sütun · bayrak 10 (en uzun ara 72) · düz 38 · düşman 8, ok 0 · zamanlama 48/5 tür · çözücü 102.2 sn · boss 21 sn |
| 84 | Porto (Avrupa, Çok Zor) `porto` | - | - | - | 605 sütun · bayrak 21 (en uzun ara 57) · düz 15 · düşman 4, ok 0 · zamanlama 115/9 tür · çözücü 120.7 sn · boss 32 sn |
| 85 | Bergen (Avrupa, Çok Zor) `bergen` | - | - | - | 603 sütun · bayrak 23 (en uzun ara 56) · düz 16 · düşman 4, ok 0 · zamanlama 93/10 tür · çözücü 99.5 sn · boss 21 sn |
| 86 | Salzburg (Avrupa, Çok Zor) `salzburg` | - | - | - | 715 sütun · bayrak 28 (en uzun ara 53) · düz 16 · düşman 3, ok 2 · zamanlama 110/13 tür · çözücü 123 sn · boss 21 sn |
| 87 | Floransa (Avrupa, Çok Zor) `floransa` | - | - | - | 721 sütun · bayrak 21 (en uzun ara 48) · düz 16 · düşman 4, ok 0 · zamanlama 83/10 tür · çözücü 120.2 sn · boss 21 sn |
| 88 | Krakov (Avrupa, Çok Zor) `krakov` | - | - | - | 652 sütun · bayrak 22 (en uzun ara 44) · düz 15 · düşman 4, ok 8 · zamanlama 200/12 tür · çözücü 109.7 sn · boss 30 sn |
| 89 | Sevilla (Avrupa, Çok Zor) `sevilla` | - | - | - | 633 sütun · bayrak 20 (en uzun ara 61) · düz 16 · düşman 4, ok 14 · zamanlama 159/12 tür · çözücü 114.8 sn · boss 28 sn |
| 90 | Dubrovnik (Avrupa, Çok Zor) `dubrovnik` | - | - | - | 678 sütun · bayrak 23 (en uzun ara 60) · düz 16 · düşman 27, ok 6 · zamanlama 189/12 tür · çözücü 112.6 sn · boss 28 sn |
| 91 | Kopenhag (Avrupa, Çok Zor) `kopenhag` | - | - | - | 498 sütun · bayrak 13 (en uzun ara 62) · düz 15 · düşman 3, ok 6 · zamanlama 124/13 tür · çözücü 87.2 sn · boss 28 sn |
| 92 | Edinburgh (Avrupa, Çok Zor) `edinburgh` | - | - | - | 949 sütun · bayrak 22 (en uzun ara 70) · düz 12 · düşman 4, ok 12 · zamanlama 267/12 tür · çözücü 163.4 sn · boss 43 sn |
| 93 | Reykjavik (Avrupa, Çok Zor) `reykjavik` | - | - | - | 637 sütun · bayrak 15 (en uzun ara 65) · düz 16 · düşman 2, ok 11 · zamanlama 136/10 tür · çözücü 121.8 sn · boss 27 sn |
| 94 | Budapeşte (Avrupa, Zor) `budapeste` | - | - | - | 543 sütun · bayrak 12 (en uzun ara 72) · düz 33 · düşman 6, ok 0 · zamanlama 9/3 tür · çözücü 97.9 sn · boss 30 sn |
| 95 | Venedik (Avrupa, Orta) `venedik` | - | - | - | 531 sütun · bayrak 12 (en uzun ara 60) · düz 51 · düşman 5, ok 0 · zamanlama 22/3 tür · çözücü 86.3 sn · boss 24 sn · **düz yol** |
| 96 | Berlin (Avrupa, Zor) `berlin` | - | - | - | 571 sütun · bayrak 11 (en uzun ara 64) · düz 86 · düşman 7, ok 0 · zamanlama 25/4 tür · çözücü 119.5 sn · boss 32 sn · **düz yol** |
| 97 | Londra (Avrupa, Zor) `londra` | - | - | - | 535 sütun · bayrak 9 (en uzun ara 70) · düz 48 · düşman 4, ok 0 · zamanlama 28/4 tür · çözücü 90.3 sn · boss 36 sn · **düz yol** |
| 98 | Lizbon (Avrupa, Orta) `lizbon` | - | - | - | 491 sütun · bayrak 11 (en uzun ara 63) · düz 45 · düşman 5, ok 0 · zamanlama 32/4 tür · çözücü 87.1 sn · boss 23 sn · **düz yol** |
| 99 | Barselona (Avrupa, Orta) `barselona` | - | - | - | 537 sütun · bayrak 12 (en uzun ara 63) · düz 44 · düşman 5, ok 0 · zamanlama 88/6 tür · çözücü 100.9 sn · boss 20 sn · **düz yol** |
| 100 | Viyana (Avrupa, Zor) `viyana` | - | - | - | 439 sütun · bayrak 7 (en uzun ara 68) · düz 38 · düşman 1, ok 0 · zamanlama 99/7 tür · çözücü 79.7 sn · boss 32 sn |
| 101 | Prag (Avrupa, Zor) `prag` | - | - | - | 483 sütun · bayrak 9 (en uzun ara 72) · düz 68 · düşman 2, ok 0 · zamanlama 28/4 tür · çözücü 90.5 sn · boss 25 sn · **düz yol** |
| 102 | Amsterdam (Avrupa, Orta) `amsterdam` | - | - | - | 481 sütun · bayrak 9 (en uzun ara 74) · düz 35 · düşman 4, ok 0 · zamanlama 70/2 tür · çözücü 75.6 sn · boss 25 sn |
| 103 | Paris (Avrupa, Orta) `paris` | - | gözle oynandı (27 Aralık 2026) | - | 545 sütun · bayrak 10 (en uzun ara 75) · düz 77 · düşman 6, ok 0 · zamanlama 37/4 tür · çözücü 92.3 sn · boss 30 sn · **düz yol** |
| 104 | Roma (Avrupa, Zor) `roma` | - | - | - | 439 sütun · bayrak 9 (en uzun ara 70) · düz 47 · düşman 1, ok 1 · zamanlama 34/4 tür · çözücü 72.6 sn · boss 28 sn · **düz yol** |
| 105 | Atina (Avrupa, Orta) `atina` | - | gözle oynandı (27 Aralık 2026) | - | 525 sütun · bayrak 9 (en uzun ara 72) · düz 46 · düşman 5, ok 0 · zamanlama 111/5 tür · çözücü 85.8 sn · boss 25 sn · **düz yol** |
| 106 | Şırnak (Türkiye, Çok Zor) `sirnak` | - | - | - | 519 sütun · bayrak 12 (en uzun ara 70) · düz 43 · düşman 5, ok 0 · zamanlama 35/4 tür · çözücü 96.1 sn · boss 33 sn · **düz yol** |
| 107 | Kırıkkale (Türkiye, Orta) `kirikkale` | - | - | - | 507 sütun · bayrak 10 (en uzun ara 70) · düz 74 · düşman 9, ok 0 · zamanlama 37/4 tür · çözücü 86.8 sn · boss 26 sn · **düz yol** |
| 108 | Bartın (Türkiye, Kolay) `bartin` | - | - | - | 430 sütun · bayrak 7 (en uzun ara 74) · düz 60 · düşman 7, ok 0 · zamanlama 47/4 tür · çözücü 66.1 sn · boss 14 sn · **düz yol** |
| 109 | Yalova (Türkiye, Kolay) `yalova` | - | - | - | 399 sütun · bayrak 5 (en uzun ara 74) · düz 42 · düşman 6, ok 0 · zamanlama 6/2 tür · çözücü 67.1 sn · boss 15 sn · **düz yol** |
| 110 | Kilis (Türkiye, Orta) `kilis` | - | - | - | 463 sütun · bayrak 11 (en uzun ara 63) · düz 37 · düşman 8, ok 0 · zamanlama 32/4 tür · çözücü 85 sn · boss 26 sn |
| 111 | Muş (Türkiye, Zor) `mus` | - | - | - | 495 sütun · bayrak 9 (en uzun ara 66) · düz 46 · düşman 6, ok 0 · zamanlama 5/2 tür · çözücü 83.5 sn · boss 42 sn · **düz yol** |
| 112 | Kırşehir (Türkiye, Orta) `kirsehir` | - | - | - | 487 sütun · bayrak 8 (en uzun ara 72) · düz 47 · düşman 7, ok 0 · zamanlama 14/3 tür · çözücü 74.9 sn · boss 22 sn · **düz yol** |
| 113 | Düzce (Türkiye, Kolay) `duzce` | - | - | - | 451 sütun · bayrak 9 (en uzun ara 66) · düz 34 · düşman 7, ok 0 · zamanlama 14/2 tür · çözücü 69.5 sn · boss 18 sn |
| 114 | Osmaniye (Türkiye, Orta) `osmaniye` | - | - | - | 569 sütun · bayrak 11 (en uzun ara 68) · düz 73 · düşman 8, ok 0 · zamanlama 18/3 tür · çözücü 101.5 sn · boss 20 sn · **düz yol** |
| 115 | Iğdır (Türkiye, Zor) `igdir` | - | - | - | 491 sütun · bayrak 11 (en uzun ara 65) · düz 45 · düşman 6, ok 0 · zamanlama 0/0 tür · çözücü 84.3 sn · boss 54 sn · **düz yol, uzun boss** |
| 116 | Çankırı (Türkiye, Orta) `cankiri` | - | - | - | 477 sütun · bayrak 11 (en uzun ara 60) · düz 50 · düşman 5, ok 0 · zamanlama 62/7 tür · çözücü 76.4 sn · boss 23 sn · **düz yol** |
| 117 | Bilecik (Türkiye, Kolay) `bilecik` | - | - | - | 443 sütun · bayrak 7 (en uzun ara 74) · düz 64 · düşman 4, ok 0 · zamanlama 44/4 tür · çözücü 70.6 sn · boss 16 sn · **düz yol** |
| 118 | Batman (Türkiye, Zor) `batman` | - | - | - | 509 sütun · bayrak 9 (en uzun ara 70) · düz 50 · düşman 6, ok 0 · zamanlama 31/4 tür · çözücü 80.1 sn · boss 32 sn · **düz yol** |
| 119 | Karaman (Türkiye, Orta) `karaman` | - | - | - | 505 sütun · bayrak 10 (en uzun ara 55) · düz 54 · düşman 7, ok 0 · zamanlama 65/5 tür · çözücü 88.1 sn · boss 26 sn · **düz yol** |
| 120 | Yozgat (Türkiye, Orta) `yozgat` | - | - | - | 543 sütun · bayrak 11 (en uzun ara 64) · düz 80 · düşman 7, ok 0 · zamanlama 162/3 tür · çözücü 94.1 sn · boss 22 sn · **düz yol** |
| 121 | Kırklareli (Türkiye, Kolay) `kirklareli` | - | - | - | 405 sütun · bayrak 5 (en uzun ara 74) · düz 58 · düşman 5, ok 0 · zamanlama 62/3 tür · çözücü 65.9 sn · boss 16 sn · **düz yol** |
| 122 | Siirt (Türkiye, Zor) `siirt` | - | - | - | 497 sütun · bayrak 11 (en uzun ara 72) · düz 36 · düşman 8, ok 0 · zamanlama 0/0 tür · çözücü 82.9 sn · boss 31 sn |
| 123 | Niğde (Türkiye, Zor) `nigde` | - | - | - | 437 sütun · bayrak 9 (en uzun ara 64) · düz 34 · düşman 3, ok 0 · zamanlama 63/5 tür · çözücü 81.3 sn · boss 46 sn · **uzun boss** |
| 124 | Uşak (Türkiye, Orta) `usak` | - | - | - | 481 sütun · bayrak 9 (en uzun ara 74) · düz 59 · düşman 4, ok 0 · zamanlama 65/4 tür · çözücü 78.8 sn · boss 19 sn · **düz yol** |
| 125 | Sakarya (Türkiye, Orta) `sakarya` | - | - | - | 429 sütun · bayrak 7 (en uzun ara 72) · düz 55 · düşman 5, ok 0 · zamanlama 18/2 tür · çözücü 72.9 sn · boss 29 sn · **düz yol** |
| 126 | Hakkâri (Türkiye, Zor) `hakkari` | - | - | - | 439 sütun · bayrak 9 (en uzun ara 70) · düz 31 · düşman 4, ok 0 · zamanlama 3/1 tür · çözücü 80.8 sn · boss 26 sn |
| 127 | Aksaray (Türkiye, Orta) `aksaray` | - | - | - | 395 sütun · bayrak 5 (en uzun ara 74) · düz 65 · düşman 4, ok 0 · zamanlama 25/4 tür · çözücü 74.2 sn · boss 25 sn · **düz yol** |
| 128 | Burdur (Türkiye, Kolay) `burdur` | - | - | - | 392 sütun · bayrak 5 (en uzun ara 75) · düz 28 · düşman 4, ok 0 · zamanlama 43/3 tür · çözücü 59.2 sn · boss 15 sn |
| 129 | Tunceli (Türkiye, Zor) `tunceli` | - | - | - | 385 sütun · bayrak 7 (en uzun ara 72) · düz 56 · düşman 2, ok 0 · zamanlama 17/2 tür · çözücü 74.4 sn · boss 52 sn · **düz yol, uzun boss** |
| 130 | Gümüşhane (Türkiye, Zor) `gumushane` | - | - | - | 487 sütun · bayrak 8 (en uzun ara 72) · düz 37 · düşman 3, ok 0 · zamanlama 11/1 tür · çözücü 79.4 sn · boss 22 sn |
| 131 | Tekirdağ (Türkiye, Orta) `tekirdag` | - | - | - | 372 sütun · bayrak 5 (en uzun ara 71) · düz 45 · düşman 3, ok 0 · zamanlama 9/2 tür · çözücü 63.2 sn · boss 22 sn · **düz yol** |
| 132 | Erzincan (Türkiye, Zor) `erzincan` | - | - | - | 443 sütun · bayrak 6 (en uzun ara 70) · düz 49 · düşman 2, ok 0 · zamanlama 0/0 tür · çözücü 69.7 sn · boss 37 sn · **düz yol** |
| 133 | Bolu (Türkiye, Zor) `bolu` | - | - | - | 451 sütun · bayrak 8 (en uzun ara 72) · düz 50 · düşman 3, ok 0 · zamanlama 15/3 tür · çözücü 76.9 sn · boss 32 sn · **düz yol** |
| 134 | Manisa (Türkiye, Orta) `manisa` | - | - | - | 387 sütun · bayrak 6 (en uzun ara 74) · düz 57 · düşman 3, ok 0 · zamanlama 59/4 tür · çözücü 65.5 sn · boss 28 sn · **düz yol** |
| 135 | Kahramanmaraş (Türkiye, Orta) `kahramanmaras` | - | - | - | 375 sütun · bayrak 6 (en uzun ara 67) · düz 50 · düşman 2, ok 0 · zamanlama 27/3 tür · çözücü 59.1 sn · boss 32 sn · **düz yol** |
| 136 | Isparta (Türkiye, Orta) `isparta` | - | - | - | 391 sütun · bayrak 5 (en uzun ara 72) · düz 53 · düşman 2, ok 0 · zamanlama 41/3 tür · çözücü 60.6 sn · boss 26 sn · **düz yol** |
| 137 | Samsun (Türkiye, Zor) `samsun` | - | - | - | 417 sütun · bayrak 9 (en uzun ara 72) · düz 18 · düşman 4, ok 0 · zamanlama 78/5 tür · çözücü 73 sn · boss 33 sn |
| 138 | Kütahya (Türkiye, Orta) `kutahya` | - | - | - | 347 sütun · bayrak 6 (en uzun ara 68) · düz 40 · düşman 2, ok 0 · zamanlama 26/3 tür · çözücü 58.1 sn · boss 30 sn |
| 139 | Kastamonu (Türkiye, Zor) `kastamonu` | - | - | - | 425 sütun · bayrak 10 (en uzun ara 64) · düz 38 · düşman 2, ok 0 · zamanlama 18/1 tür · çözücü 65.2 sn · boss 50 sn · **uzun boss** |
| 140 | Adıyaman (Türkiye, Orta) `adiyaman` | - | - | - | 351 sütun · bayrak 6 (en uzun ara 62) · düz 55 · düşman 2, ok 0 · zamanlama 23/4 tür · çözücü 64.9 sn · boss 21 sn · **düz yol** |
| 141 | Bingöl (Türkiye, Zor) `bingol` | - | - | - | 359 sütun · bayrak 5 (en uzun ara 68) · düz 40 · düşman 3, ok 0 · zamanlama 46/3 tür · çözücü 53 sn · boss 28 sn |
| 142 | Afyon (Türkiye, Zor) `afyon` | - | - | - | 381 sütun · bayrak 6 (en uzun ara 63) · düz 28 · düşman 5, ok 0 · zamanlama 39/7 tür · çözücü 65.6 sn · boss 41 sn |
| 143 | Elazığ (Türkiye, Çok Zor) `elazig` | - | - | - | 329 sütun · bayrak 5 (en uzun ara 66) · düz 35 · düşman 3, ok 0 · zamanlama 21/5 tür · çözücü 64.1 sn · boss 46 sn · **uzun boss** |
| 144 | Balıkesir (Türkiye, Zor) `balikesir` | - | - | - | 303 sütun · bayrak 5 (en uzun ara 54) · düz 24 · düşman 2, ok 0 · zamanlama 12/4 tür · çözücü 50 sn · boss 51 sn · **uzun boss** |
| 145 | Aydın (Türkiye, Çok Zor) `aydin` | - | - | - | 376 sütun · bayrak 8 (en uzun ara 64) · düz 42 · düşman 3, ok 0 · zamanlama 66/6 tür · çözücü 62.6 sn · boss 39 sn · **düz yol** |
| 146 | Karabük (Türkiye, Çok Zor) `karabuk` | - | - | - | 413 sütun · bayrak 9 (en uzun ara 70) · düz 25 · düşman 4, ok 0 · zamanlama 110/8 tür · çözücü 65 sn · boss 25 sn |
| 147 | Mersin (Türkiye, Orta) `mersin` | - | - | - | 359 sütun · bayrak 5 (en uzun ara 66) · düz 112 · düşman 2, ok 0 · zamanlama 5/2 tür · çözücü 62.7 sn · boss 34 sn · **düz yol** |
| 148 | Zonguldak (Türkiye, Zor) `zonguldak` | - | - | - | 357 sütun · bayrak 5 (en uzun ara 72) · düz 35 · düşman 6, ok 0 · zamanlama 34/6 tür · çözücü 77.8 sn · boss 33 sn |
| 149 | Denizli (Türkiye, Çok Zor) `denizli` | - | - | - | 353 sütun · bayrak 7 (en uzun ara 69) · düz 33 · düşman 4, ok 0 · zamanlama 14/5 tür · çözücü 61.7 sn · boss 28 sn |
| 150 | Tokat (Türkiye, Zor) `tokat` | - | - | - | 369 sütun · bayrak 6 (en uzun ara 73) · düz 43 · düşman 2, ok 0 · zamanlama 61/6 tür · çözücü 69.9 sn · boss 25 sn · **düz yol** |
| 151 | Giresun (Türkiye, Orta) `giresun` | - | - | - | 381 sütun · bayrak 6 (en uzun ara 71) · düz 49 · düşman 3, ok 0 · zamanlama 36/4 tür · çözücü 66.2 sn · boss 21 sn · **düz yol** |
| 152 | Ağrı (Türkiye, Çok Zor) `agri` | - | - | - | 359 sütun · bayrak 6 (en uzun ara 67) · düz 26 · düşman 2, ok 0 · zamanlama 38/4 tür · çözücü 72 sn · boss 64 sn · **uzun boss** |
| 153 | Bitlis (Türkiye, Zor) `bitlis` | - | - | - | 347 sütun · bayrak 6 (en uzun ara 65) · düz 29 · düşman 2, ok 0 · zamanlama 23/4 tür · çözücü 58.7 sn · boss 25 sn |
| 154 | Kars (Türkiye, Zor) `kars` | - | - | - | 390 sütun · bayrak 7 (en uzun ara 66) · düz 70 · düşman 2, ok 0 · zamanlama 34/4 tür · çözücü 60.1 sn · boss 22 sn · **düz yol** |
| 155 | Artvin (Türkiye, Zor) `artvin` | - | - | - | 385 sütun · bayrak 6 (en uzun ara 69) · düz 20 · düşman 2, ok 0 · zamanlama 17/3 tür · çözücü 68.5 sn · boss 37 sn |
| 156 | Rize (Türkiye, Orta) `rize` | - | - | - | 345 sütun · bayrak 5 (en uzun ara 66) · düz 52 · düşman 3, ok 0 · zamanlama 52/3 tür · çözücü 56.7 sn · boss 36 sn · **düz yol** |
| 157 | Bayburt (Türkiye, Çok Zor) `bayburt` | - | - | - | 369 sütun · bayrak 8 (en uzun ara 68) · düz 19 · düşman 6, ok 3 · zamanlama 60/5 tür · çözücü 81.3 sn · boss 60 sn · **uzun boss** |
| 158 | Muğla (Türkiye, Çok Zor) `mugla` | - | - | - | 365 sütun · bayrak 10 (en uzun ara 60) · düz 38 · düşman 11, ok 3 · zamanlama 48/6 tür · çözücü 66.5 sn · boss 29 sn |
| 159 | Amasya (Türkiye, Çok Zor) `amasya` | - | - | - | 397 sütun · bayrak 9 (en uzun ara 68) · düz 36 · düşman 4, ok 0 · zamanlama 96/5 tür · çözücü 93.7 sn · boss 27 sn |
| 160 | Ardahan (Türkiye, Zor) `ardahan` | - | - | - | 361 sütun · bayrak 6 (en uzun ara 68) · düz 28 · düşman 5, ok 1 · zamanlama 64/3 tür · çözücü 60.7 sn · boss 31 sn |
| 161 | Erzurum (Türkiye, Zor) `erzurum` | - | - | - | 380 sütun · bayrak 7 (en uzun ara 62) · düz 51 · düşman 4, ok 4 · zamanlama 7/2 tür · çözücü 72.2 sn · boss 27 sn · **düz yol** |
| 162 | Van (Türkiye, Zor) `van` | - | - | - | 324 sütun · bayrak 7 (en uzun ara 59) · düz 33 · düşman 4, ok 0 · zamanlama 42/4 tür · çözücü 58.3 sn · boss 25 sn |
| 163 | Sivas (Türkiye, Zor) `sivas` | - | - | - | 355 sütun · bayrak 5 (en uzun ara 74) · düz 21 · düşman 9, ok 1 · zamanlama 76/5 tür · çözücü 65 sn · boss 27 sn |
| 164 | Trabzon (Türkiye, Zor) `trabzon` | - | - | - | 316 sütun · bayrak 7 (en uzun ara 61) · düz 22 · düşman 4, ok 1 · zamanlama 42/5 tür · çözücü 58.8 sn · boss 47 sn · **uzun boss** |
| 165 | Ordu (Türkiye, Zor) `ordu` | - | - | - | 353 sütun · bayrak 6 (en uzun ara 71) · düz 20 · düşman 14, ok 0 · zamanlama 37/2 tür · çözücü 63.8 sn · boss 54 sn · **uzun boss** |
| 166 | Sinop (Türkiye, Zor) `sinop` | - | - | - | 329 sütun · bayrak 8 (en uzun ara 58) · düz 31 · düşman 5, ok 0 · zamanlama 51/5 tür · çözücü 56.4 sn · boss 45 sn |
| 167 | Çorum (Türkiye, Zor) `corum` | - | - | - | 353 sütun · bayrak 7 (en uzun ara 74) · düz 25 · düşman 2, ok 10 · zamanlama 43/6 tür · çözücü 58.2 sn · boss 38 sn |
| 168 | Malatya (Türkiye, Orta) `malatya` | - | - | - | 343 sütun · bayrak 6 (en uzun ara 66) · düz 22 · düşman 10, ok 0 · zamanlama 24/3 tür · çözücü 53.1 sn · boss 29 sn |
| 169 | Mardin (Türkiye, Orta) `mardin` | - | - | - | 359 sütun · bayrak 6 (en uzun ara 63) · düz 45 · düşman 6, ok 0 · zamanlama 40/4 tür · çözücü 67.2 sn · boss 43 sn · **düz yol** |
| 170 | Diyarbakır (Türkiye, Orta) `diyarbakir` | - | - | - | 313 sütun · bayrak 5 (en uzun ara 65) · düz 38 · düşman 4, ok 2 · zamanlama 27/6 tür · çözücü 52.5 sn · boss 22 sn |
| 171 | Şanlıurfa (Türkiye, Orta) `sanliurfa` | - | - | - | 308 sütun · bayrak 6 (en uzun ara 57) · düz 68 · düşman 3, ok 0 · zamanlama 13/3 tür · çözücü 48.6 sn · boss 36 sn · **düz yol** |
| 172 | Gaziantep (Türkiye, Orta) `gaziantep` | - | - | - | 319 sütun · bayrak 7 (en uzun ara 47) · düz 18 · düşman 6, ok 0 · zamanlama 63/4 tür · çözücü 71.6 sn · boss 14 sn |
| 173 | Hatay (Türkiye, Orta) `hatay` | - | - | - | 341 sütun · bayrak 6 (en uzun ara 65) · düz 54 · düşman 2, ok 0 · zamanlama 105/3 tür · çözücü 56.1 sn · boss 26 sn · **düz yol** |
| 174 | Adana (Türkiye, Orta) `adana` | - | - | - | 334 sütun · bayrak 5 (en uzun ara 64) · düz 16 · düşman 9, ok 2 · zamanlama 63/6 tür · çözücü 52.6 sn · boss 23 sn |
| 175 | Kayseri (Türkiye, Orta) `kayseri` | - | - | - | 315 sütun · bayrak 8 (en uzun ara 56) · düz 46 · düşman 2, ok 0 · zamanlama 9/1 tür · çözücü 53.1 sn · boss 23 sn · **düz yol** |
| 176 | Nevşehir (Türkiye, Orta) `nevsehir` | - | - | - | 317 sütun · bayrak 6 (en uzun ara 62) · düz 29 · düşman 7, ok 0 · zamanlama 17/1 tür · çözücü 95.2 sn · boss 16 sn |
| 177 | Konya (Türkiye, Orta) `konya` | - | - | - | 316 sütun · bayrak 5 (en uzun ara 65) · düz 37 · düşman 6, ok 0 · zamanlama 0/0 tür · çözücü 74.7 sn · boss 19 sn |
| 178 | Ankara (Türkiye, Orta) `ankara` | - | - | - | 334 sütun · bayrak 5 (en uzun ara 70) · düz 29 · düşman 11, ok 0 · zamanlama 31/6 tür · çözücü 73.6 sn · boss 19 sn |
| 179 | Antalya (Türkiye, Orta) `antalya` | - | - | - | 323 sütun · bayrak 7 (en uzun ara 55) · düz 82 · düşman 3, ok 0 · zamanlama 0/0 tür · çözücü 52.7 sn · boss 22 sn · **düz yol** |
| 180 | İzmir (Türkiye, Kolay) `izmir` | - | - | - | 336 sütun · bayrak 5 (en uzun ara 62) · düz 26 · düşman 6, ok 0 · zamanlama 22/5 tür · çözücü 56.1 sn · boss 19 sn · **tek hamle** |
| 181 | Çanakkale (Türkiye, Kolay) `canakkale` | - | - | - | 285 sütun · bayrak 5 (en uzun ara 54) · düz 40 · düşman 4, ok 0 · zamanlama 25/5 tür · çözücü 52.6 sn · boss 16 sn |
| 182 | Eskişehir (Türkiye, Kolay) `eskisehir` | - | - | - | 343 sütun · bayrak 6 (en uzun ara 62) · düz 40 · düşman 3, ok 0 · zamanlama 18/2 tür · çözücü 52.6 sn · boss 14 sn |
| 183 | Bursa (Türkiye, Kolay) `bursa` | - | - | - | 329 sütun · bayrak 6 (en uzun ara 58) · düz 29 · düşman 4, ok 0 · zamanlama 44/4 tür · çözücü 53.6 sn · boss 17 sn |
| 184 | Kocaeli (Türkiye, Kolay) `kocaeli` | - | - | - | 303 sütun · bayrak 5 (en uzun ara 62) · düz 29 · düşman 8, ok 0 · zamanlama 25/2 tür · çözücü 51.3 sn · boss 17 sn · **tek hamle** |
| 185 | Edirne (Türkiye, Kolay) `edirne` | - | - | - | 341 sütun · bayrak 6 (en uzun ara 65) · düz 32 · düşman 3, ok 0 · zamanlama 0/0 tür · çözücü 53 sn · boss 15 sn |
| 186 | İstanbul (Türkiye, Kolay) `istanbul` | - | - | - | 409 sütun · bayrak 7 (en uzun ara 64) · düz 21 · düşman 7, ok 0 · zamanlama 50/3 tür · çözücü 61.1 sn · boss 17 sn · **tek hamle** |
<!-- sehirler:bitti -->

## 7. Mekanikler

<!-- mekanikler:basla -->
| # | Mekanik | Puan | Kanıt | Zayıf yan ve yapılan | Ölçü |
|---|---|---|---|---|---|
| 1 | Kaygan Zemin `ice` | - | - | - | karo I i · 39 şehirde |
| 2 | Tokmak `hammer` | - | - | - | karo Y · 21 şehirde |
| 3 | Hareketli Platform `platform` | - | - | - | karo M N · 92 şehirde |
| 4 | Sema Halkası `sema` | - | - | - | karo O · 4 şehirde |
| 5 | Balon `balloon` | - | - | - | karo B · 2 şehirde |
| 6 | Horon Halkası `horon` | - | - | - | karo H J · 1 şehirde |
| 7 | Sandık `crate` | - | - | - | karo p · 11 şehirde |
| 8 | Yolda Dolaşan Hayvan `foe` | - | - | - | karo e · 171 şehirde |
| 9 | Dikenli Düşman `spiky` | - | - | - | karo x · 5 şehirde |
| 10 | Çatlak Taş `crumble` | - | - | - | karo X · 127 şehirde |
| 11 | Yay `spring` | - | - | - | karo S · 23 şehirde |
| 12 | Ok Tuzağı `arrow` | - | - | - | karo > < · 77 şehirde |
| 13 | Dash Halkası `dashRing` | - | - | - | karo * · 20 şehirde |
| 14 | Plaka `switch` | - | - | - | karo _ [ ] · 110 şehirde |
| 15 | Anahtar ve Kapı `key` | - | - | - | karo K D · 60 şehirde |
| 16 | Derin Su `swim` | - | - | - | karo W · 106 şehirde |
| 17 | Halat `rope` | - | - | - | karo L · 36 şehirde |
| 18 | Teleferik `cable` | - | - | - | karo R · 18 şehirde |
| 19 | Ritim Taşları `rhythm` | - | - | - | karo { } · 80 şehirde |
| 20 | Nitro `nitro` | - | - | - | karo T · 4 şehirde |
| 21 | Gelgit `tide` | - | - | - | karo A · 15 şehirde |
| 22 | Donan Su `frost` | - | - | - | karo Z · 13 şehirde |
| 23 | Şelale `falls` | - | - | - | karo ; · 18 şehirde |
| 24 | Yükselen Hava `lift` | - | - | - | karo V · 40 şehirde |
| 25 | Yüzen Ada `island` | - | - | - | karo + · 9 şehirde |
| 26 | Havuz Teyzesi `aunt` | - | - | - | karo " · 3 şehirde |
| 27 | Işınlanma Kapısı `portal` | - | - | - | karo 1 2 3 · 15 şehirde |
| 28 | Uçuş Tüyü `flight` | - | - | - | karo 4 · 18 şehirde |
| 29 | Hazine Sandığı `chest` | - | - | - | karo 5 6 · 4 şehirde |
| 30 | Yürüyen Bant `belt` | - | - | - | karo 7 8 · 38 şehirde |
| 31 | Kanat Halkası `wing` | - | - | - | karo 9 · 23 şehirde |
| 32 | Evren Kapısı `realm` | - | - | - | karo 0 ( ) · 23 şehirde |
| 33 | Binilen Araç `vehicle` | - | - | - | karo - / · 66 şehirde |
| 34 | Açılır Köprü `drawbridge` | - | - | - | karo , · 17 şehirde |
| 35 | Saat Dişlisi `gear` | - | - | - | karo ç · 18 şehirde |
| 36 | Dans Pisti `waltz` | - | - | - | karo ş · 4 şehirde |
| 37 | Yangın Merdiveni `ladder` | - | - | - | karo ` · 7 şehirde |
| 38 | Esnek Dal `bamboo` | - | - | - | karo ı ğ · 15 şehirde |
| 39 | Uçurtma İpi `kite` | - | - | - | karo ü · 14 şehirde |
| 40 | Fünikiler `funi` | - | - | - | karo Ç İ · 16 şehirde |
| 41 | Sarkaç Halat `swing` | - | - | - | karo ö Ö · 27 şehirde |
| 42 | Işık Huzmesi `beam` | - | - | - | karo Ş Ğ ñ Ñ Ü Ä · 15 şehirde |
| 43 | Nöbet Taşı `guard` | - | - | - | karo é É · 17 şehirde |
| 44 | Çan Sırası `chime` | - | - | - | karo ß Š ø · 11 şehirde |
| 45 | Tahterevalli `seesaw` | - | - | - | karo ï Ï ë · 7 şehirde |
| 46 | Terazi `scale` | - | - | - | karo â · 11 şehirde |
| 47 | Nefes Bacası `breath` | - | - | - | karo û Û · 13 şehirde |
| 48 | Ters Yerçekimi `flip` | - | - | - | karo à · 6 şehirde |
| 49 | Küçülme Kapısı `size` | - | - | - | karo ò ó Ó · 7 şehirde |
| 50 | Mıknatıs `magnet` | - | - | - | karo í Í ì Ì · 3 şehirde |
| 51 | Yankı Plakası `echo` | - | - | - | karo á Á · 9 şehirde |
| 52 | Küçük Kum Saati `hourglass` | - | - | - | karo ô · 4 şehirde |
| 53 | Hafıza Taşları `memory` | - | - | - | karo ê Ê · 8 şehirde |
| 54 | Çözülen Köprü `ropeBridge` | - | - | - | karo õ · 6 şehirde |
| 55 | Jimnastik Çubuğu `bar` | - | - | - | karo ° · 3 şehirde |
| 56 | Vana ve Havuz `pool` | - | - | - | karo ù Ù ý Ý ÿ · 6 şehirde |
| 57 | Devrilen Sütun `pillar` | - | - | - | karo þ · 3 şehirde |
| 58 | Basket `basket` | - | - | - | karo å ã Ã Å · 1 şehirde |
| 59 | Bowling `bowling` | - | - | - | karo æ ł Æ · 1 şehirde |
| 60 | Hokey `hockey` | - | - | - | karo ħ Ł Ħ · 1 şehirde |
| 61 | Masa Tenisi `tableTennis` | - | - | - | karo ŧ Ŧ · 1 şehirde |
| 62 | Sek Sek `hopscotch` | - | - | - | karo œ Œ · 1 şehirde |
| 63 | Kayak Rayı `rail` | - | - | - | karo ž · 3 şehirde |
| 64 | Top Namlusu `cannon` | - | - | - | karo č Č · 2 şehirde |
| 65 | İzafiyet Bölgesi `relativity` | - | - | - | karo ī · 1 şehirde |
| 66 | Baloncuk `bubble` | - | - | - | karo ē · 2 şehirde |
| 67 | Boya Kapları `paint` | - | - | - | karo ą ę į ų Ą Ę Į ŏ ĝ ů · 1 şehirde |
| 68 | Rüzgâr Gülü `vane` | - | - | - | karo ŵ Ŵ · 2 şehirde |
| 69 | Kanca Halkası `hook` | - | - | - | karo ŝ · 3 şehirde |
| 70 | İkiz Yansı `twin` | - | - | - | karo ĭ ĩ Ĭ · 2 şehirde |
| 71 | Buz Bloğu `iceBlock` | - | - | - | karo Ō ō · 1 şehirde |
| 72 | Dilek Feneri `lantern` | - | - | - | karo ŋ Ŋ · 2 şehirde |
| 73 | Şemsiyelik `umbrella` | - | - | - | karo ū · 1 şehirde |
| 74 | Altın Yük `gold` | - | - | - | karo ġ Ġ ņ Ņ · 1 şehirde |
| 75 | Sıcak Hava Balonu `hotair` | - | - | - | karo ő Ő · 1 şehirde |
| 76 | Mochi Taşı `mochi` | - | - | - | karo ń · 1 şehirde |
| 77 | Kilit Taşı `keystone` | - | - | - | karo ť · 1 şehirde |
| 78 | Dantel Makarası `lace` | - | - | - | karo ļ · 1 şehirde |
| 79 | Taş Yılan `serpent` | - | - | - | karo Ź ź · 1 şehirde |
| 80 | Okçu Yayı `bow` | - | - | - | karo ĵ Ĵ · 1 şehirde |
| 81 | Vitray Işığı `stained` | - | - | - | karo ř Ř · 1 şehirde |
| 82 | Dublör `stunt` | - | - | - | karo ď Ď ś Ś · 1 şehirde |
<!-- mekanikler:bitti -->

## 8. Düşmanlar, Tuzaklar ve Boss Hamleleri

<!-- dusmanlar:basla -->
| # | Düşman, tuzak, boss hamlesi | Puan | Kanıt | Zayıf yan ve yapılan | Ölçü |
|---|---|---|---|---|---|
| 1 | Yürüyen `ground` | - | - | - | 171 şehirde, 467 tane |
| 2 | Uçan `fly` | - | - | - | 137 şehirde, 255 tane |
| 3 | Zıplayan `hopper` | - | - | - | 26 şehirde, 38 tane |
| 4 | Toslayan `charger` | - | - | - | 19 şehirde, 24 tane |
| 5 | Yarasa `bat` | - | - | - | 11 şehirde, 11 tane |
| 6 | Dikenli `spiky` | - | - | - | 5 şehirde, 6 tane |
| 7 | Saksağan `magpie` | - | - | - | 1 şehirde, 4 tane |
| 8 | Köpekbalığı `shark` | - | - | - | 2 şehirde, 5 tane |
| 9 | Piranha `piranha` | - | - | - | 3 şehirde, 5 tane |
| 10 | Havuz teyzesi `aunt` | - | - | - | 3 şehirde, 10 tane |
| 11 | Ok tuzağı `ok` | - | - | - | 77 şehirde, 351 tane |
| 12 | Boss: Toslama `boss:charge` | - | - | - | 76 boss |
| 13 | Boss: Dalış `boss:dive` | - | - | - | 43 boss |
| 14 | Boss: Sıçrayış `boss:hop` | - | - | - | 74 boss |
| 15 | Boss: Toprağa Dalış `boss:burrow` | - | - | - | 24 boss |
| 16 | Boss: Atış `boss:throw` | - | - | - | 66 boss |
| 17 | Boss: Yer Dalgası `boss:sweep` | - | - | - | 30 boss |
| 18 | Boss: Yağmur `boss:rain` | - | - | - | 32 boss |
| 19 | Boss: Üçlü Atış `boss:volley` | - | - | - | 27 boss |
| 20 | Boss: Kalkan `boss:shield` | - | - | - | 4 boss |
| 21 | Boss: Yürüyen Yardımcılar `boss:summon` | - | - | - | 5 boss |
| 22 | Boss: Çöken Zemin `boss:quake` | - | - | - | 7 boss |
| 23 | Boss: Işınlanma `boss:teleport` | - | - | - | 6 boss |
| 24 | Boss: Sıçrama Saldırısı `boss:lunge` | - | - | - | 17 boss |
| 25 | Boss: Çekim `boss:pull` | - | - | - | 11 boss |
| 26 | Boss: Savurma `boss:swipe` | - | - | - | 19 boss |
| 27 | Boss: İkizler `boss:decoy` | - | - | - | 9 boss |
| 28 | Boss: Kıskaç `boss:squeeze` | - | - | - | 9 boss |
| 29 | Boss: Halat `boss:skip` | - | - | - | 5 boss |
| 30 | Boss: Gölgen `boss:shadow` | - | - | - | 3 boss |
| 31 | Boss: Kapan `boss:snare` | - | - | - | 5 boss |
| 32 | Boss: Ralli `boss:rally` | - | - | - | 6 boss |
| 33 | Boss: Çöküş `boss:crush` | - | - | - | 15 boss |
<!-- dusmanlar:bitti -->

## 9. Ekranlar

<!-- ekranlar:basla -->
| # | Ekran | Puan | Kanıt | Zayıf yan ve yapılan | Ölçü |
|---|---|---|---|---|---|
| 1 | ana menu `ana-menu` | - | - | - | - |
| 2 | yeni yolcu `yeni-yolcu` | - | - | - | - |
| 3 | ana menu yeni `ana-menu-yeni` | - | - | - | - |
| 4 | ana menu en `ana-menu-en` | - | - | - | - |
| 5 | guncelleme notu `guncelleme-notu` | - | - | - | - |
| 6 | sehirler `sehirler` | - | - | - | - |
| 7 | defter `defter` | - | - | - | - |
| 8 | defter profil yeni `defter-profil-yeni` | - | - | - | - |
| 9 | defter profil tam `defter-profil-tam` | - | - | - | - |
| 10 | defter sehirler `defter-sehirler` | - | - | - | - |
| 11 | avrupa defteri `avrupa-defteri` | - | - | - | - |
| 12 | amerika defteri `amerika-defteri` | - | - | - | - |
| 13 | asya defteri `asya-defteri` | - | - | - | - |
| 14 | defter sonu `defter-sonu` | - | - | - | - |
| 15 | defter sonu soz `defter-sonu-soz` | - | - | - | - |
| 16 | defter sonu jenerik `defter-sonu-jenerik` | - | - | - | - |
| 17 | karakter `karakter` | - | - | - | - |
| 18 | modlar `modlar` | - | - | - | - |
| 19 | modlar yeni oyuncu `modlar-yeni-oyuncu` | - | - | - | - |
| 20 | modlar ara `modlar-ara` | - | - | - | - |
| 21 | modlar kum `modlar-kum` | - | - | - | - |
| 22 | modlar ara yok `modlar-ara-yok` | - | - | - | - |
| 23 | modlar sayfa `modlar-sayfa` | - | - | - | - |
| 24 | modlar sayfa boss `modlar-sayfa-boss` | - | - | - | - |
| 25 | modlar sayfa en `modlar-sayfa-en` | - | - | - | - |
| 26 | modlar en `modlar-en` | - | - | - | - |
| 27 | modlar nasil `modlar-nasil` | - | - | - | - |
| 28 | kupa `kupa` | - | - | - | - |
| 29 | kupa yarim `kupa-yarim` | - | - | - | - |
| 30 | kupa en `kupa-en` | - | - | - | - |
| 31 | kupa sonu `kupa-sonu` | - | - | - | - |
| 32 | kural sec `kural-sec` | - | - | - | - |
| 33 | duello kur `duello-kur` | - | - | - | - |
| 34 | duello sira `duello-sira` | - | - | - | - |
| 35 | duello yan `duello-yan` | - | - | - | - |
| 36 | skorlar `skorlar` | - | - | - | - |
| 37 | skorlar sehir `skorlar-sehir` | - | - | - | - |
| 38 | skorlar ben `skorlar-ben` | - | - | - | - |
| 39 | skorlar arkadaslar `skorlar-arkadaslar` | - | - | - | - |
| 40 | skorlar arkadas yok `skorlar-arkadas-yok` | - | - | - | - |
| 41 | skorlar ara `skorlar-ara` | - | - | - | - |
| 42 | skorlar yolcu `skorlar-yolcu` | - | - | - | - |
| 43 | skorlar gunluk `skorlar-gunluk` | - | - | - | - |
| 44 | skorlar speedrun `skorlar-speedrun` | - | - | - | - |
| 45 | skorlar modlar `skorlar-modlar` | - | - | - | - |
| 46 | skorlar boss rush `skorlar-boss-rush` | - | - | - | - |
| 47 | coop kur `coop-kur` | - | - | - | - |
| 48 | coop boss `coop-boss` | - | - | - | - |
| 49 | coop parkur `coop-parkur` | - | - | - | - |
| 50 | kovalamaca `kovalamaca` | - | - | - | - |
| 51 | sakin gezi `sakin-gezi` | - | - | - | - |
| 52 | hikaye kur `hikaye-kur` | - | - | - | - |
| 53 | hikaye konus `hikaye-konus` | - | - | - | - |
| 54 | hikaye tanisma `hikaye-tanisma` | - | - | - | - |
| 55 | hikaye defter `hikaye-defter` | - | - | - | - |
| 56 | hikaye defter bos `hikaye-defter-bos` | - | - | - | - |
| 57 | sinir bozucu `sinir-bozucu` | - | - | - | - |
| 58 | cark `cark` | - | - | - | - |
| 59 | cark sonuc `cark-sonuc` | - | - | - | - |
| 60 | cark bitis `cark-bitis` | - | - | - | - |
| 61 | bilmece `bilmece` | - | - | - | - |
| 62 | bilmece soru `bilmece-soru` | - | - | - | - |
| 63 | bilmece en `bilmece-en` | - | - | - | - |
| 64 | ayarlar `ayarlar` | - | - | - | - |
| 65 | hakkinda `hakkinda` | - | - | - | - |
| 66 | hakkinda yolcular `hakkinda-yolcular` | - | - | - | - |
| 67 | hakkinda rota `hakkinda-rota` | - | - | - | - |
| 68 | hakkinda sozluk `hakkinda-sozluk` | - | - | - | - |
| 69 | hakkinda kunye `hakkinda-kunye` | - | - | - | - |
| 70 | ayarlar kolay `ayarlar-kolay` | - | - | - | - |
| 71 | ayarlar renk korlugu `ayarlar-renk-korlugu` | - | - | - | - |
| 72 | ayarlar tuslar `ayarlar-tuslar` | - | - | - | - |
| 73 | foto kipi `foto-kipi` | - | - | - | - |
| 74 | hesap `hesap` | - | - | - | - |
| 75 | hesap uyelik `hesap-uyelik` | - | - | - | - |
| 76 | hesap en `hesap-en` | - | - | - | - |
| 77 | sehir karti `sehir-karti` | - | - | - | - |
| 78 | sehir skorlar `sehir-skorlar` | - | - | - | - |
| 79 | sehir skorlar detay `sehir-skorlar-detay` | - | - | - | - |
| 80 | mola `mola` | - | - | - | - |
| 81 | mola onay `mola-onay` | - | - | - | - |
| 82 | mola sayim `mola-sayim` | - | - | - | - |
| 83 | mola mod `mola-mod` | - | - | - | - |
| 84 | mola rahat `mola-rahat` | - | - | - | - |
| 85 | ayarlar rahat `ayarlar-rahat` | - | - | - | - |
| 86 | mola tuslar `mola-tuslar` | - | - | - | - |
| 87 | bolum sonu `bolum-sonu` | - | - | - | - |
| 88 | bolum sonu giris `bolum-sonu-giris` | - | - | - | - |
| 89 | bolum sonu defter `bolum-sonu-defter` | - | - | - | - |
| 90 | bolum sonu tam `bolum-sonu-tam` | - | - | - | - |
| 91 | bolum sonu paylas `bolum-sonu-paylas` | - | - | - | - |
| 92 | gunluk sonu `gunluk-sonu` | - | - | - | - |
| 93 | mucadeleler ozel `mucadeleler-ozel` | - | - | - | - |
| 94 | mucadeleler kesit `mucadeleler-kesit` | - | - | - | - |
| 95 | mucadele sonu siradaki `mucadele-sonu-siradaki` | - | - | - | - |
| 96 | mucadele sonu `mucadele-sonu` | - | - | - | - |
| 97 | defter basarim `defter-basarim` | - | - | - | - |
| 98 | defter album `defter-album` | - | - | - | - |
| 99 | turnuva `turnuva` | - | - | - | - |
| 100 | cesitler `cesitler` | - | - | - | - |
| 101 | cesitler en `cesitler-en` | - | - | - | - |
| 102 | turnuva en `turnuva-en` | - | - | - | - |
| 103 | cesitler sonu `cesitler-sonu` | - | - | - | - |
| 104 | cesitler hasat sonu `cesitler-hasat-sonu` | - | - | - | - |
| 105 | cesitler parkur `cesitler-parkur` | - | - | - | - |
| 106 | skorlar cesit `skorlar-cesit` | - | - | - | - |
| 107 | turnuva sonu `turnuva-sonu` | - | - | - | - |
| 108 | gorevler `gorevler` | - | - | - | - |
| 109 | gorevler yeni `gorevler-yeni` | - | - | - | - |
| 110 | gorevler en `gorevler-en` | - | - | - | - |
| 111 | gorevler haftasehir `gorevler-haftasehir` | - | - | - | - |
| 112 | etkinlik `etkinlik` | - | - | - | - |
| 113 | etkinlik sonu `etkinlik-sonu` | - | - | - | - |
| 114 | dukkan vitrin `dukkan-vitrin` | - | - | - | - |
| 115 | dukkan atki odul `dukkan-atki-odul` | - | - | - | - |
| 116 | skorlar sezon `skorlar-sezon` | - | - | - | - |
| 117 | skorlar etkinlik `skorlar-etkinlik` | - | - | - | - |
| 118 | skorlar haftasehir `skorlar-haftasehir` | - | - | - | - |
| 119 | skorlar gezgin `skorlar-gezgin` | - | - | - | - |
| 120 | kumsaati `kumsaati` | - | - | - | - |
| 121 | kumsaati en `kumsaati-en` | - | - | - | - |
| 122 | kumsaati sonu `kumsaati-sonu` | - | - | - | - |
| 123 | kumsaati sonu en `kumsaati-sonu-en` | - | - | - | - |
| 124 | skorlar kumsaati `skorlar-kumsaati` | - | - | - | - |
| 125 | dukkan `dukkan` | - | - | - | - |
| 126 | dukkan dolap `dukkan-dolap` | - | - | - | - |
| 127 | dukkan bas `dukkan-bas` | - | - | - | - |
| 128 | dukkan sac `dukkan-sac` | - | - | - | - |
| 129 | dukkan ten `dukkan-ten` | - | - | - | - |
| 130 | dukkan renkler `dukkan-renkler` | - | - | - | - |
| 131 | dukkan ozel renk `dukkan-ozel-renk` | - | - | - | - |
| 132 | dukkan hazir kombin `dukkan-hazir-kombin` | - | - | - | - |
| 133 | dukkan arama `dukkan-arama` | - | - | - | - |
| 134 | dukkan onsonra `dukkan-onsonra` | - | - | - | - |
| 135 | dukkan poz dash `dukkan-poz-dash` | - | - | - | - |
| 136 | dukkan poz duvar `dukkan-poz-duvar` | - | - | - | - |
| 137 | dukkan poz selam `dukkan-poz-selam` | - | - | - | - |
| 138 | dukkan sekme menu `dukkan-sekme-menu` | - | - | - | - |
| 139 | dukkan ifade `dukkan-ifade` | - | - | - | - |
| 140 | dukkan durus `dukkan-durus` | - | - | - | - |
| 141 | dukkan dans `dukkan-dans` | - | - | - | - |
| 142 | dukkan atki `dukkan-atki` | - | - | - | - |
| 143 | dukkan yilbasi `dukkan-yilbasi` | - | - | - | - |
| 144 | dukkan yilbasi en `dukkan-yilbasi-en` | - | - | - | - |
| 145 | dukkan rehber `dukkan-rehber` | - | - | - | - |
| 146 | dukkan renkler en `dukkan-renkler-en` | - | - | - | - |
| 147 | mucadeleler `mucadeleler` | - | - | - | - |
| 148 | ofke parkurlari `ofke-parkurlari` | - | - | - | - |
| 149 | mucadeleler ozel acik `mucadeleler-ozel-acik` | - | - | - | - |
| 150 | topluluk `topluluk` | - | - | - | - |
| 151 | final `final` | - | - | - | - |
| 152 | yaris daveti `yaris-daveti` | - | - | - | - |
<!-- ekranlar:bitti -->

**Tur 2 düzeltmeleri, ikinci paket (26 Aralık 2026, 9fb7fc6 üstünde).** Ses, titreşim, ödül şeridi, Büyük Yazı, uçurum işareti, yeni oyuncuya imkânsız iki görev, vitrin indiriminin
buluttan her yolcuya dönmesi. Haritalar ve `PHYS` değişmedi. Kanıt: 64 dosya, 2.049 test · derleme · TR ve EN menü turunda taşma 0 (seçilmiş ekranlar) · tabela Büyük Yazı ile ekranda bakıldı.
Yeni ses düzeyleri ölçülmedi, yalnız kazançtan hesaplandı; titreşim cihazda denenmedi. Alan puanları yeniden ölçülünce yazılır.
