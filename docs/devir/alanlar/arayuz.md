# Arayüz, ilk açılış ve metin turu (24 Aralık 2026, d520d68)

Kaynak kopya `/home/user/sek-sek-tur` yalnız okundu (`git status` temiz). Bütün betik ve görüntüler
`/tmp/claude-0/s/033278021990/scratchpad/tur/arayuz/` altında (aşağıda `T/` diye geçer). Ölçümler başsız Chromium'da, makine
yük altındayken (yük ortalaması 28-57) alındı; bu yüzden süre yerine oyun saati, adım, oran ve piksel yazıldı.
Gerçek iPhone'da hiçbir şey denenmedi.

## Puan: 6,5 / 10

| Parça | Puan | Neden |
|---|---|---|
| İlk açılış (çocuk) | 6 | Oyuna 2 dokunuş, eğitim adımları yerinde; ama ilk tabela telefonda çalışmayan tuşu söylüyor, ilk 75 saniyede 360 kelime, yabancı telefonda Türkçe açılıyor |
| Geri dönüş (yetişkin) | 4 | Şehir ortasında çıkan her şeyi kaybediyor; Günlük'e merakla dokunan yeni oyuncu günlük hakkını yakıyor |
| Duraklatma | 8,5 | En temiz ekran; eksiği "Baştan Başla"nın sormadan silmesi |
| Ayarlar | 7 | Düzenli; telefonda tek açıklama bile görünmüyor, Rahat Mod kimseye önerilmiyor, Büyük Yazı oyunun içine geçmiyor |
| Menüler | 7,5 | Geri düğmesi hep aynı yerde, taşma neredeyse yok; küçük düğme çok, altın renk yanlış yerde bağırıyor |
| Metin | 7 | TR ve EN eksiksiz, Title Case tutarlı; tabelaların %39'u oyunun kendi kuralından uzun |
| Okunabilirlik | 6,5 | Menülerde yazı ≥ 11 px (iki istisna); boss tabelalarının son satırları telefonda ekranın dışında |

Celeste, Mario Wonder ve Rayman'la yan yana konunca görünen iki büyük eksik: (1) yarıda bırakılan bölümün saklanması,
(2) öğretimin yazıyla değil oyunla yapılması.

## 1. Sekiz yaşında çocuk (956×440, temiz kayıt)

- Açılış → oyun **2 dokunuş** (bilet, yolcu kartı). Hikâye ve hesap ekranı araya girmiyor. `T/ilk/cocuk-*.png`, `T/oyun/f-cocuk-1.jpg`
- Süre (yük altında, `T/araclar/ilk3.cjs`): bilete dokununca yolcu ekranı 3,3 sn, yolcuya dokununca oyun 0,2 sn. Oyun açılır açılmaz kontroller çalışıyor;
  zıplama ilk andan mümkün, rehber onu yürüdükten sonra (32 px) söylüyor. Yani ilk zıplama 2 dokunuş + bir ZIPLA. Gerçek cihazdaki saniye ölçülmedi.
- İlk hatıra anlaşılıyor: rehber "Hatırayı Topla" diyor, alınca üst şeritte yuva doluyor ve "1/3" yazıyor. Kusuru: bildirim adı iki kez söylüyor, "Simit Bulundu Simit 1/3"
  (`T/oyun/f-cocuk-3.jpg` 040). `T/araclar/hatira-ad.ts`: 498 hatıranın 30'unda aynı yineleme var.
- Ana menüde 17 düğme, 46 kelime. Asıl hap "Yolculuğa Başla" 146×28 px, 13 px yazı; seçili dil "TR" düğmesi 44×44 dolu altın.
- Eğitim adımları iyi: joystick, ZIPLA ve DASH sırayla altın halkayla yanıp sönüyor; "Sol Yarı: Yürü" → "Zıpla Düğmesi" → "Bayrağa Dokun:
  Düşersen Buradan Başlarsın" → "Hatırayı Topla".
- İlk tabela (`game/levels.ts:1463`): "← → ile yürü, ↑ ya da ZIPLA ile atla." Joystick yukarı itilince ↑ oku yanıyor, yolcu **0 px** yükseliyor;
  ZIPLA **51 px**. `T/oyun/dokunma-cocuk/01-tabela.png`, `02-joystick-yukari.png`
- İlk düşüş (suya) yaklaşık 13. saniyede; 1 saniyeden kısa sürede geri geliyor, ne olduğu söylenmiyor, yalnız "✕ 1". `04..10-dusus-*.png`
- Okuma yükü (çözücü hızında koşan oyuncu): ilk 33,6 oyun saniyesinde 21 ayrı ileti, 219 kelime; ilk 75 saniyede (boss dahil) 34 ayrı ileti,
  360 kelime (226'sı tabela ve şehir insanı, 77'si mekanik kartı; tekrarlar sayılmadı).
  Tabelanın yanından koşarak geçince balon 0,4-1,4 saniye ekranda.
- İlk bayrak: eğitim "Bayrağa Dokun" derken üstte "Checkpoint Simiiit! Taze simit!" çıkıyor (`T/oyun/f-cocuk-1.jpg` 017).
- İlk boss **çok iyi**: hamle kartı, "Şimdi Bas! 1.3" geri sayımı; 1 düşüşten sonra yaklaşık 17 saniyede 3 basış. `T/oyun/f-boss-1.jpg`, `f-boss-2.jpg`
- İlk bitiş ekranı: süre, düşüş, hatıra, puan, puan dökümü, Akış, madalya çizgisi, üç süre, iki ödül şeridi. Sol sütunda yaklaşık 250 px boşluk,
  kutlayan yolcu yok. `T/oyun/cocuk-boss/son.png`

## 2. Beş dakikası olan yetişkin

- İstanbul'da 0:40'ta 4/7 bayrak, 2/3 hatıra → Mola → Ana Menü: "Ana Menü'ye dönersen bu koşu kaybolur." → bilet yine "Yolculuğa Başla".
  Ertesi gün: `{"t":0,"cp":-1,"items":[false,false,false]}`. `T/oyun/yetiskin-cocuk/1..7-*.png`, `T/oyun/f-yetiskin.jpg`
- Oyunun kendi "ilk hedef" süresi (bronz, `T/araclar/bronz.ts`): Türkiye ortanca 3:15, Avrupa 5:00, Amerika 5:10, Asya 5:00.
  Bronz hedefi 4 dakikayı aşan şehir **83/166**, 5 dakikayı aşan **39/166**. Yani oyunun yarısı bir mola arasına sığmıyor.
- Uygulama arkaya gidince oyun kendiliğinden Mola'ya geçiyor (`T/oyun/mola/6-arka.png`), ama iOS uygulamayı kapatırsa koşu yine gider.
- Kaldığı yerden sürdürmek kayıt ve skorla çelişmiyor: `app/api/scores/route.web.ts` hayalet istemiyor; yalnız o koşunun hayaleti yarım olacağı için gönderilmemeli
  (`lib/antiCheat.ts:171` `ghostProblem`), ara süreler (`splitRef.current.rec`) durumla birlikte saklanmalı.
- Kaldığı yerden sürdürmek fiziğe dokunmadan mümkün: `T/araclar/devam-dene.ts` her şehrin iki bayrağında anlık durumu JSON'a yazıp yeni
  dünyaya yükledi, aynı rastgele tuşlarla 900 adım oynattı: **332/332 birebir aynı**, en büyük kayıt **4.271 bayt**. (Düşman ve ok anlık duruma
  girmiyor; onlar açıkken 498 denemenin 41'i ayrıldı. Kaldığı yerden sürerken düşmanlar baştan doğmalı.)

## 3. Bulgular

Kimlikler dönüşteki yapılandırılmış özetle aynı. Hepsinde `fizikDegisir: false`.

### Kritik
1. **arayuz-1 Şehrin ortasında çıkan oyuncu her şeyi kaybediyor.** `components/Game.tsx:3443-3447`, `:4384`; `game/sim.ts` `snapshot`/`restore`; `components/TitleMenu.tsx:143-163`.

### Orta
2. **arayuz-2 Telefonda ilk tabela çalışmayan tuşu söylüyor.** `game/levels.ts:1463`, `components/Game.tsx:1058`. TR'de 26 tabela tuş adı söylüyor; yalnız klavye adı
   söyleyenler: istanbul[0],[5] · sivas[0],[2] · antalya[6] · bayburt[1] · vancouver[4] · losangeles[3] · singapur[4] · chongqing[6] · kualalumpur[3].
3. **arayuz-3 Boss tabelasının son satırları telefonda ekranın dışında.** `game/render.ts:12895-13190`. `T/araclar/tabela-kesik.cjs`:

   | Ekran | TR kesik | EN kesik |
   |---|---|---|
   | 956×440, 932×430 | 7 şehir | 11 şehir |
   | 874×402, 852×393, 844×390 | 11 şehir | 19 şehir |
   | 667×375 | 17 şehir | 31 şehir |

   Kesilen, çoğunlukla nasıl yenileceği ("Soluklanınca sırtına bas!"). Bergen 100 kelime, 21 satırın 7'si dışarıda; İstanbul'un boss tabelası 9 kelime ve kusursuz.
   `T/tabela/bergen-844x390-tr.png`, `bergen-telefon.png`, `tokyo-844x390-tr.png`
4. **arayuz-4 Yeni oyuncunun Modlar'daki tek altın düğmesi, Çok Zor ve bayraksız bir koşu; dokununca günlük hak yanıyor.** `components/Modes.tsx:806-832`, `components/Game.tsx:1854-1870`.
   `T/oyun/gunluk-cocuk/`, `T/oyun/f-gunluk.jpg`: 0:00.0'da, hiç kımıldamadan çıkıldı; onay sorulmadı, kart "Bugünkü koşunu yarıda bıraktın."
5. **arayuz-5 Dili Türkçe olmayan telefonda oyun Türkçe açılıyor.** `components/Game.tsx:432`. `T/oyun/dil/1-ilk-ekran.png`: `navigator.language` en-US, sayfa `lang="tr"`.
6. **arayuz-6 Tabelalar kendi kuralının dışında, ilk iki dakika yazıyla dolu.** 1.446 tabela, ortanca 19 kelime, en uzunu 100. İki cümleyi aşan 570 (%39): ilk 10 şehir %15, Avrupa %45,
   Amerika %54, Asya %52. `T/okuma.tsv`, `T/araclar/sehir-metin.ts`
7. **arayuz-7 İlk zafer ekranı kutlama değil tablo; iPhone boyunda madalya satırı ekranın altında kalıyor.** `components/LevelComplete.tsx:265-420`. `T/oyun/cocuk-boss/son.png`, `T/menu/pro/bolum-sonu-pro.png`
8. **arayuz-8 Takılan oyuncuya Rahat Mod hiç söylenmiyor, telefonda ayarların açıklaması görünmüyor.** `lib/stuckHint.ts:12`, `components/CityBanner.tsx:83`. `T/araclar/takilan.ts`: 30 düşüşte 2 ipucu, Rahat Mod yok.
9. **arayuz-9 Yeni oyuncuya önerilen tek mod Co-op; telefonda başlamıyor.** `lib/modeHints.ts:245-249`, `components/Coop.tsx:328-336`. `T/menu/tr/modlar-yeni-oyuncu-promax.png`, `coop-kur-promax.png`
10. **arayuz-10 Mola'daki "Baştan Başla" sormadan siliyor.** `components/Game.tsx:3441`, `:4409`. `T/araclar/mola.cjs`: 4. bayrak, x=3362 → bayrak 0, x=18; Ana Menü, Şehirler ve Mağaza soruyor, bu sormuyor.
11. **arayuz-11 Türkiye listesi hep İstanbul'dan açılıyor.** `components/Game.tsx:4117-4140`; doğrusu `components/BookMap.tsx:303-309`. `T/araclar/liste.cjs` (874×402): 60 şehir bitmiş oyuncuda kaydırma 0,
    sıradaki Hakkâri **24,2 ekran aşağıda**, telefonda arama kutusu gizli. Avrupa'da sıradaki şehir ortada açılıyor. `T/oyun/liste/1-turkiye.png`, `2-avrupa.png`

### Düşük
12. **arayuz-12 Büyük Yazı oyunun içine geçmiyor.** `app/globals.css:1409`, `:2928`. `T/araclar/yazi-boy.cjs`: tabela iki durumda da 14 px, üst şerit 12-15 px. `T/oyun/f-yazi.jpg`
13. **arayuz-13 Parmağa küçük düğmeler.** Taranan 74 telefon ekranında 829 düğmenin 461'i (%56) bir kenarda 44 px, 72'si (%9) 30 px altında (`::after` ile büyütülen dokunma alanı sayıldı). En kötüleri: Mücadeleler bölüm sekmeleri 23 px yüksek; Günün Çeşitleri ve Etkinlik "Oyna" 78×28;
    ana menü durakları 29×30, okları 24-35×30; albüm okları 28×28; Düello avantaj sayıları 29×32; Gezgin Turu sayıları 27×28; Ayarlar ses kaydırıcısı 22 px yüksek; tuş atama 24×24. iPhone SE'de sekme adları tek harfe iniyor: "K… 1/18", "U… 0/18", "K… 0/16". `T/menu/se/mucadeleler-se.png`
14. **arayuz-14 Altın renk en önemliyi göstermiyor.** Seçili "TR" 44×44 dolu altın; Karakterini Seç'te "Mağaza · 0 Parça" 156×40, "Uktun ile Yola Çık" 174×31; Mücadeleler'de aynı parkura iki altın düğme. "Plaka" 8 px. Yolcu tanıtımı "…" ile kesik.
15. **arayuz-15 İki ad, tek şey; tek ad, iki şey.** Aşağıdaki tablo.
16. **arayuz-16 Küçük metin ve biçim kusurları.** Aşağıdaki liste.
17. **arayuz-17 Paylaşım yarım.** Çevrimdışıyken kırık resim simgesi (`T/oyun/kart/cevrimdisi.png`), iPhone Pro boyunda "Paylaş" düğmesinin yalnız üst kenarı görünüyor, İngilizce bağlantı Türkçe sayfaya ve "81 şehirlik" yazısına gidiyor (`app/skor/page.web.tsx:15`).
18. **arayuz-18 Mağaza kartında "12 Usta Mührü" rozeti karttan taşıp kesiliyor** (874×402 ve İngilizce 956×440). `T/menu/k-pro-muhur.png`, `k-en-muhur.png`
19. **arayuz-19 Dokunuştan sonra kalın krem klavye odağı çerçevesi görünüyor** ("Sıradaki", "Başla", "Devam", "Sıradaki ›"). Başlık ekranı bunu bastırıyor (`app/globals.css:1608`), öbürleri bastırmıyor. iPhone'da bakılmalı.

20. **arayuz-20 Skor Tablosu telefonda iki satır gösteriyor.** Başlık, sekmeler, süzgeçler ve "Senin Sıran" sabit dört şerit; 956×440'ta altında Genel'de 2,5, Şehirler'de 2 satır kalıyor.
    `T/menu/f-dolu.jpg`, `T/menu/dolu/skorlar-promax.png`, `skorlar-sehir-promax.png`

### İyileştirme
21. **arayuz-21 İlk 20 saniyeyi okumadan öğret:** joystickte kayan parmak izi, ZIPLA'da basıp kalan parmak; yazı ikinci planda.
22. **arayuz-22 İlk düşüşte tek kısa söz:** "Su soğukmuş! Baştan alalım." ve bayrak alınmışsa "Bayraktan devam." Bir kez.

## 4. İki ad, tek şey

| Ne | Nerede nasıl | Öneri |
|---|---|---|
| Ara kayıt | Eğitim, tabela, sözlük "Bayrak" (42 metin); bildirim ve Mola "Checkpoint" (5 metin); EN "Checkpoint" ama "Back to Flag" | TR her yerde "Bayrak", "Bayrağa Dön". `metin.md:26` Checkpoint'i çevrilmeyen terim sayıyor: **karar kullanıcının** |
| Defter | Menüde "Defter" → başlık "Yol Defteri"; menüde "Hakkında" → başlık "Gezgin'in Yol Defteri" | Hakkında ekranının başlığı "Hakkında" ya da "Gezgin'in Hikâyesi" |
| Parça | Para, kılık parçası, düzenleyici parçası; EN Pieces / coins / pcs | Para için ayrı ad (tasarım kuralı `magaza.md:31`: karar kullanıcının); EN'de tek kelime |
| Nazar boncuğu (EN) | Evil-Eye Bead / Evil Eye Bead / bead / charm | Evil Eye Bead |
| Görev (EN) | Quest / task | Quest |
| Giriş (EN) | Log In / Sign in | Log In |
| Arkadaşlar | Skorlar'da hem sekme hem süzgeç, ikisi de "☆ Arkadaşlar" aynı ekranda | Süzgeç: "Yalnız Arkadaşlar" |
| Hikâye | Menüde açılış öyküsü; Modlar'da "Hikâye Gezisi" | Menüde "Açılış Öyküsü" ya da Hakkında'nın içine |

## 5. Küçük metin ve biçim kusurları

- Hatıra bildirimi adı yineliyor: "Simit Bulundu Simit 1/3" (`components/Game.tsx:740`; 30/498 hatıra).
- Title Case: tarama 300 satır verdi, neredeyse hepsi alt satır ya da durum yazısı (kurala uygun). Gerçek ihlaller: Turnuva sekmesi "Yolda · Üçünü bitirmeyenler"
  (`components/Tournament.tsx:297`), "Yolcu adı" etiketi (`components/NameForm.tsx:50`), "{şehir} skor kartı" görsel adı (`components/LevelComplete.tsx:625`),
  "Şablonlar ve taslaklar" (`components/Editor.tsx:2545`). EN'de aynı söz iki biçimde: "🔒 Opens after {city}" ve "Opens After {city}" (`lib/ui.en.ts:165`, `:660`).
- Skor Tablosu'nda aynı yerde Genel "Lidere Fark 8 şehir", Şehirler "lidere +17,2 sn" yazıyor (`components/ScoreBoard.tsx:273`, `:404`).
- "Üç Simit topla" / "Üç Gemi Maketi topla": cümle ortasında büyük harf (`components/Game.tsx:4237`).
- Bitişte "1.460" ama "+1250" ve "-40" (`components/LevelComplete.tsx:398` biçimleyiciyi kullanmıyor); günlük sonunda doğru eksi "−5 sn".
- İngilizcede oyun hızı "%60 %70 %80 %90" (`components/Game.tsx:3237`).
- Telefonda "Hazır Ol · Esc: Molaya Dön" (`:4346`), Fotoğraf Kipi'nde "ok tuşlarını kullan" (`components/PhotoMode.tsx:71`), Mola ayarlarında "Tuşları Değiştir".
- Son ekranda "toplam 134:44.4" (`components/Ending.tsx:77`): saat biçimi yok.
- "Bugünkü hakkın bu." (günlük sonu): "Bugünlük bu kadar." daha doğru.
- Ayraç: bir yerde "•" (Kurallar • 0/7, Zemin • 0/5), başka yerde "·".
- Gezgin Turu'nda "Tohum" açıklanmıyor.
- Defter → Profil süzgeç şeridi sağda "P" harfinde kesik (`T/menu/k-defter-suzgec.png`).
- Hakkında ekranında panel iki boyda 6 px fazla (`hakkinda` EN 956×440, TR 874×402).

## 6. Menü turu

| Tur | Ekran | Sonuç |
|---|---|---|
| TR 956×440 | 74 | Hepsi taşmasız |
| EN 956×440 | 14 | Hakkında 6 px |
| TR 874×402, çentik payı 62/62/21 | 15 | Hakkında 6 px, Mağaza rozeti yana taşıyor; çentiğin ya da ana ekran çubuğunun altında hiçbir şey yok |
| TR 667×375 (SE) | 13 | Taşma yok; Mücadeleler'de 5 sekme adı kesik, Ayarlar'da 1, Mola'da 1. Mağaza adımı yük altında zaman aşımına uğradı, ekran açıldı |
| TR 956×440, Büyük Yazı | 8 | Taşmasız |
| Dolu skor tablosu | 3 | Taşmasız; telefonda yalnız 2 satır görünüyor |

Föyler: `T/menu/f1..f10.jpg`, `f-en1.jpg`, `f-en2.jpg`, `f-pro1.jpg`, `f-pro2.jpg`, `f-se1.jpg`, `f-se2.jpg`, `f-buyuk.jpg`, `f-dolu.jpg`.
Benim gezdiricimde sıralama tabloları "Skorlar Alınamadı" gösteriyor: bu aracın taklit sunucusunun eksiği, oyunun hatası değil.

Yazı boyu: 8-8,4 px ("Plaka"), 10 px (Mağaza "Yeni"/"Set Parçası", takvim, sıra rozetleri); geri kalan her şey ≥ 11 px. Karşıtlık: ölçümde çıkan bütün
düşük değerler yanlış alarmdı (harita adlarının açık çerçevesi, modal altında kalan yazı); gerçek bir karşıtlık hatası bulmadım. En sınırda olan "Yeni Rekor" rozeti (tanımlı 4,18).

## 7. İyi olan, dokunulmasın

- Oyuna 2 dokunuş, hikâye ve hesap araya girmiyor. Boss öğretimi. Mola'nın düzeni. Geri düğmesi hep sağ üstte 88×46.
- Uygulama arkaya gidince Mola. Çentik payları doğru. TR ve EN sözlükte eksik anahtar 0; oyun ekranlarında çevrilmemiş yazı yok.

## 8. Yalnız gerçek iPhone'da anlaşılacaklar

- Dil algılama WKWebView'da nasıl davranıyor (Info.plist geliştirme dili tr, yerelleştirme tr + en).
- Arkada kapanan uygulamadan dönüş ve koşunun kaybı. Dokunuştan sonra odak çerçevesi. Joystick ve ZIPLA'nın başparmak hissi, sistem kenar hareketleriyle çakışma.
- 11-14 px yazıların kol mesafesinde okunuşu; "Plaka" 8 px. Bilet ve logo yazı tipinin gerçek görünüşü. Hesap ekranında klavye açılınca yerleşim.
- Titreşim, ses açılması, ilk açılış süresi.

## 9. Denenmeyenler

- iPad, dikey telefon, masaüstü ve oyun kolu bu turda gezilmedi (155 ekranın 74'ü telefon boyunda gezildi).
- Gerçek hesap ve gerçek skor gönderimi (bilerek: testler gerçek kayıt açmamalı).
- VoiceOver. Boss tabelası dışındaki uzun tabelaların ekranda kesilmesi yalnız ölçümle tarandı, tek tek görüntülenmedi.

## 10. Alan dışı not

İstanbul'un lambası, simit arabası, çay masası ve martıları vektör çizimin yanında pikselli duruyor (`T/oyun/k-istanbul-piksel.png`). Neden tam doğrulanmadı.

Performans alanına not: ilk sayfanın betikleri 30 dosya, sıkıştırılmamış 8.181 KB, gzip 2.092 KB (yerel sunucudan `curl` ile ölçüldü).

## 11. Hafızadan gelen bilgi

Proje hafızasında lambaların 24 Aralık'ta yeniden boyandığı yazıyor; canlı sürümde hâlâ pikselli görünüyor. Başka hiçbir bulgu hafızadan gelmiyor.
