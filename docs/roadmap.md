# Sek-Sek Yol Haritası: Dünya Defterleri

Bu belge yurt dışı defterlerinin (Avrupa, Amerika, Asya) sırasını, her şehrin taslak fikrini ve sıradaki mekanik ile
karakter adaylarını tutar. Karar kullanıcınındır; burada yazanlar öneridir. Bir şehir yapıldıkça satırına ✅ ve tarih yazılır.
Nasıl yapılır: `.claude/skills/yeni-dunya-sehri` (şehir ya da yeni defter), `.claude/skills/yeni-mekanik` (yeni karo).

Altyapı (11 Aralık 2026): `game/levels.ts` `WORLD_BOOKS` her defteri bir kayıtla tutar (ad, alt yazı, plaka şeridi, renk,
oynanır şehirler, plan). Şehri olan her defter ana menüde Türkiye kartının yanında kendi defter kartını alır; şehri olmayan defter
görünmez. Üç defter de aynı haritalı ekranda açılır (`BookMap.tsx`, 12 Aralık 2026): harita verisi `components/bookMaps.ts`
(Avrupa `euMap.ts`; Amerika `amMap.ts` ve Asya `asMap.ts` elle çizilmiş kıyılardan `node scripts/art/continent-maps.mjs` ile üretilir),
tema `globals.css` `.eu-book.bk-amerika` / `.bk-asya`; her defterin kendi halkası (Avrupa yıldız, Amerika pusula, Asya fener) ve aracı
(kağıt uçak, pervaneli uçak, turna). Haritasında pini olmayan plan şehri ekranı bozmaz (harita gizlenir, kartlar kalır). İskelet tek
komut: `npx tsx scripts/new-city.ts <id> --defter amerika --ad … --plaka <ülke telefon kodu> --ulke … --kod XX`.

## Kaldığımız yer (29 Aralık 2026; yeni oturum buradan başlar)

**Son iş (28 Aralık 2026):** on yeni şehir ve on yeni mekanik eklendi, toplam 186 şehir (aşağıda "0.").

**29 Aralık 2026:** yolcunun saçı, yüzü ve bekleme duruşu yenilendi; devrilen sütun yanlış yandan vurulunca bunu söyler; yurt dışı şehir adları Türkçede de
İngilizce yazılır (kural `CLAUDE.md` 11. madde; bu belgedeki eski adlar tarihçedir); jimnastik çubuğu 1,25 sn'de döner; kadrajın düşüş ve dash hızına tavan kondu (`CAM.chaseV`); dünya defterlerinin madalya süreleri zorluğa göre gevşedi (`WORLD_PAY`, Türkiye aynı) ve yan yüz yeniden çizildi. Valencia'nın beyaz perdesi kullanıcı isteğiyle olduğu gibi kaldı. Aynı gün ikinci iş: kayak rayı, top ve kanca yavaşladı (`railPace`, `CANNON`, `HOOK`; atlayışlar aynı), rayda yolu kapanan yolcu ölmez, tutunur; taşıyana biniş gövdeyi ışınlamaz (`BOARD_T`). Kayarken ve dönerken bakış payının hızına tavan kondu (`CAM.railPace`, `CAM.leadPace`).

Aynı gün üçüncü iş: bölüm sonu ekranından "En Uzun Akış" kalktı ve ekranın taşan, zıplayan yerleri düzeldi; Bern'de saatli blokların nasıl açıldığı görünür oldu (blokta kadran, yolcunun üstünde tuş işareti, yeni tabela ve kart metni; harita aynı). Dördüncü iş: şemsiye, ateş ve altın gerçekten elde duruyor (`heldInto`, `drawHeld`); şelale ve hava akımındaki büyük oklar yerine ince akış izleri var.

Aynı gün beşinci iş: "Güzel Akış" yazısı, sayacı ve iki akış görevi kalktı (yerlerine gümüş madalyalı mücadele görevi). **Haritalar ve menüler:** defter haritasında duraktan durağa geçince bütün durakların
yeniden belirmesi bitti, harita katmanlara ayrıldı (`components/RouteMap.tsx`), üstüne gelinen şehrin kartpostalı açılır, menülerin arkasında oyun yerine şehrin boyalı resmi durur (`MenuScene`).
Dalıştan kalkan boss yakmaz; boss tepedeyken "Şimdi Bas!" altında yazar; sönen ateş için "Yeniden Al" işareti; yolu yenilenen yarım koşu şehir kartında söylenir. Yirmi haber filmi yeni çizimlerle çekildi.

**30 Aralık 2026: bosslar ve hesap ekranı.** Boss hamleleri her denemede aynı sırayla ve aynı işaret süresiyle gelir, kaçan vuruşta hamle yinelenir, öfkede yeni hamle önce oynanır. Çıkardığı yaratığa basınca boss'a fırlar ve
onu sersemletir. Savurma hep oyuncuya döner, vuruşun yayı çizilir (`.claude/rules/boss.md`). Üye ol / giriş yap ekranı canlı yolcu belgesiyle yenilendi. Yeni on şehrin hepsi elle oynandı ve düzeltildi (`docs/progress.md`); sırada geriye doğru elle oynanmamış dünya şehirleri.

**31 Aralık 2026:** Valencia, Dublin, Napoli, Kanazawa, Dunhuang, Şian, Bakü, Uyuni, Nazca, Houston, Cenevre, Nürnberg, Pisa, Siem Reap, Manila, Ulaanbaatar, Osaka, La Paz, Toronto, Quito, Zürich, Brussels, Stockholm, Taipei, Varanasi, Shanghai, Dubai, Hanoi, Isfahan, Petra, Kathmandu, Singapore, Hong Kong, Jaipur, Samarkand, Bangkok ve Beijing elle oynandı ve düzeltildi; sırada Seoul, Kyoto ve Tokyo.

**1 Ocak 2027: görsel tur.** Bütün boss'lara malzeme dokusu, iki yanlı kenar ışığı ve yeni gözler; en zayıf 12 boss yeniden çizildi. Zemin eşyaları ve duvar öğeleri (19 çeşit), kum, kanyon ve tüf zeminleri, dash, kanat, tüy ve nitro halkaları, kural simgeleri yenilendi.
Açık: sıradaki boss adayları Kum Akrebi, Ada Karabatağı, Tüylü Yılan; kaya zeminli şehirlerin kartları ve vektörden basılan boss portreleri eski çizimle; gerçek telefonda bakılmadı.

**30 Aralık 2026, ikinci iş: menüler ve kullanıcı deneyimi.** Taze oyuncu turunun bulguları kapandı (kural: `.claude/rules/interface.md` "Dokununca cevap"): Geri geldiğin satıra döner, görev satırı doğru ekranı açar,
kilitli şehir ve yetmeyen parça neden olduğunu söyler, yarım koşu listede görünür, dokunmatik düğmeler taşınır ve büyür. Açık: ilk açılışta hikâye görünmez, konuşma balonu yolcu yürüyünce okunacak süre kadar kalır (bilerek).

Aynı gün altıncı iş: **hız ve çalışma düzeni.** Mağaza açılışındaki donma 1,42 → 0,44 sn (Günün Vitrini yılbaşından beri her günü baştan sıralıyordu, her gün biraz daha yavaşlıyordu;
ekran dışındaki portreler de sıraya girdi, `components/idleDraw.ts`). Mekanik testleri 107 → 58 sn (`tile`/`isSolid` boşluk ve taş kısa yolu), İstanbul'un çözümü ~4,5 kat hızlı (`BOX_SHAPE`);
motor aynı oynuyor. Yeni şehir, dünya şehri, mekanik ve mod skill'leri adım + kapı tablosuna indi, geçmiş notlar `lessons.md`'ye taşındı.

**30 Aralık 2026:** kamera aşağı inilecek yeri atlamadan önce gösterir (bütün şehirler, ortak kamera: `descentAhead`; 186 şehirdeki 724 kenarda 3-8 karo inişin %96-100'ü koşarken de kadrajda, önce
6-8 karoda yalnız ~%20'ydi; ölçüm `scripts/camera-drops.ts`). 9 karo ve derini yatay ekrana sığmaz: orada kenar işareti koşarken de çıkar. Çok derin inişli kenarı yeni haritada seyrek kullan.

**Sıradaki:** elle oynama turu sürüyor; 105 dünya şehrinin 50'si oynandı, Havana, Meksiko ve Cusco'nun bulguları düzeltildi; Tiflis ve Yogyakarta yeniden oynandı ve düzeltildi, yeni ondan hepsi oynandı ve düzeltildi; sırada geriye doğru kalanlar. Ayrıntı ilerleme dosyasının Tur Günlüğü'nde.

Malzeme: [devir klasörü](handoff/README.md) (alan raporları, metin işleri, yamalar) ve [ilerleme dosyası](progress.md) (puanlar, iPhone listesi).

**Kullanıcı kararları (geçerli):** 166 şehrin toplu bölüm testi koşulmaz (`physics-equal`, `test:degisen -- --hepsi` dahil), yalnız haritası değişen şehir
doğrulanır; `PHYS` sabitlerine dokunulmaz. Orta düzey çalışılır: az ajan, iş akışı (Workflow) yok. Önce en son eklenen şehirler, 81 il en sonda.
İlk sürüm ücretsiz ve reklamsız, bölge kilidi v1.1'in işi. Her iş doğrulanınca sormadan canlıya çıkar.

### Yenilik filmleri (28 Aralık 2026, kullanıcı)

- **DÜZELT, bitti:** "Yolda Neler Değişti" filmleri baştan çekildi (yirmi şehir): net, sakin kamera, hepsi aynı hızda (`scripts/film.ts`).

### Netlik ve devrilen sütun (28 Aralık 2026, kullanıcı)

- **DÜZELT, bitti:** telefonda tam çözünürlük, karakterde keskin kenar · devrilen sütunda düşme yok, ilk engelde vuruş gösterimi.
- **Cihazda bak:** yatay iPhone Pro Max'te pil ve ısınma (piksel sayısı 1,45 kat arttı); yetişemezse çözünürlük kendiliğinden iner.

### Görsel tur (27 Aralık 2026, kullanıcı: "net gözüksün, göze hitap etsin, göz yormasın")

- **DÜZELT, bitti:** Akıcı kademede kare kare duran süsler (tampon 2 kat, yumuşak büyür) · iri parlak zerreler küçüldü ve soluklaştı · Québec manzarasında
  şatonun altı ve kırık falez.
- **BIRAK:** katman uçlarını bütün manzaralarda kendiliğinden buluşturmak. 25 şehirde denendi; Vancouver ve Dubai'de olmayan bir basamak çıkardı.
- **BIRAK:** yolcu çizimini hızlandırmak. Karenin üçte ikisi orada ama kare zengin kademede 5-7 ms, 16 ms bütçenin çok altında.

### Netlik, dans ve kamera (27 Aralık 2026)

- **DÜZELT, bitti:** bilgisayarda tuval ekranın kendi pikselinde · yolcu ışık örtüsünün üstünde · danslar iskelet zinciriyle yeniden yazıldı, baş aynalanmaz · M tuşu ve
  disko ışığı · su, engel, boss ve şehir görsellerinin kabartması · karşılama penceresi içeriği kadar.
- **BIRAK:** inişten sonra kamerayı yavaş bırakmak. Dikey yön değişimini Sevilla'da dakikada 38'den 29'a indiriyordu ama kadraj zeminin altına kayıyor ve 30 Hz ile
  60 Hz farklı yola sapıyordu. Bütün testleri geçen ayarın kazancı gözle görülmeyecek kadar küçük (38'den 36'ya). Kalan dönüşlerin çoğu gerçek tırmanış ve düşüş.

### Tur 2'den kalanlar (26 Aralık 2026)

Düzelenler (Tur 2, ikinci paket): şehir çanlarının tınısı ve hiç düşmeyen yükselen zincir, zayıf efektler, doğuş sesi, eksik titreşimler · ödül şeridi (yatay telefonda üstte) · Büyük Yazı tabelada,
konuşmada ve oyun göstergesinde · günlük kartında zorluk · yeni oyuncuya imkânsız iki görev · yedi yolcunun da vitrin indirimi buluttan döner · uçurum işareti 8 sütun, kenarın ucunda da çıkar
(Nazca'da hafıza taşı olduğu için bilerek yok, Harbin'de diken zaten görünüyor).

- **Ses:** aynı kümedeki şehirler hâlâ aynı doğa sesini paylaşıyor (yalnız çanın tınısı ayrıldı).
- **Kayıt:** haritası değişen yarım koşuda haber yok; eski yolun hayaleti için söz yok.
- **His ve ekran:** dokunmatik çemberin açıları eşit değil.
- **Performans:** Defter, Modlar ve Skorlar arkada saniyede 15 kez dünyayı çiziyor; uzun oturumda küçük bellek artışı şüphesi.

### Elle oynama turu: kararlar (27 Aralık 2026)

- **EKLE, yapıldı:** Oslo'da ritim taşları kadife sahne perdesi. Neden: metin "perde" diyordu, ekranda her şehirdeki taş vardı; oyuncu yanlış anda binip öldü. Elenen: yalnız metin düzeltmek (perde yine görünmez), ayrı zil sesi (sessiz oynayan duymaz).
- **BIRAK:** "Checkpoint" sözü (dört oyuncu da yadırgadı, ama kalıcı metin kuralı; değişirse kullanıcı karar verir) · ip atlama hamlesinin hızı (1,1 sn, sınırın içinde).
- **EKLE, yapıldı (Atina, Paris, Kyoto ve 36 eski dünya şehri daha):** her parçanın kendi zemini. Neden: eski 38 dünya şehrinde `parts` yoktu, cam piramit de Eyfel'in ayağı da aynı taştı. Haritaya dokunmaz, yalnız görünüştür.
- **DÜZELT, sırada:** birebir aynı baca 12 sütunluk pencerede altı şehirde (Cenevre 30, Valensiya 59, Cusco 100, Kito 66, Los Angeles 519, Manila 31), bir başkası beş şehirde (Kopenhag 62, Krakov 343, Quebec 292, Katmandu 20, Dubai 18). Her biri şehre özgü fikirle ayrılır; şehir oynanırken yapılır.
- **DÜZELT, yapıldı (ortak boss kodu):** halka kilidi, "Topa Dikkat!", uzak yorgunluk payı, uyanma uyarısı. Neden: Guanajuato'da yedi boss ölümünün beşi okunmayan işaretten geldi. Elenen: yorulunca topları silmek (yazıyı beklemeden koşanı ödüllendirir, atışın yarısını yok eder).
- **DÜZELT, yapıldı:** dönerken binilen tekne ve tramvay yolcusunu geri değil ileri götürür (ortak kod, 62 şehir). Valletta'da düzgün inen yolcuyu suya atıyordu.
- **DENE → KALDI:** yol ışığı (`atmosphere.ts` `journeyLight`). Atina, Kyoto ve Oslo'da üç oyuncu "arka plan hiç değişmiyor" dedi. Üç fikir: ışık yolculuğu, bölüm bölüm başka kadraj (800 piksellik resim bulanıklaşıyor), şehir başına ikinci resim (176 yeni resim). Işık seçildi: manzara sabah pusuyla açılır, sonda akşama iner; oynanan katmana değmez. Kör karşılaştırmada üç şehirde de yeni hâl seçildi (Oslo'da fark zayıf); pus ve akşam hakemin sözüyle hafifletildi.
- **DÜZELT, yapıldı:** arenada rüzgâr diner. Neden: horoz yalnız yolda var, arenada oyuncu rüzgârı değiştiremiyor. Elenen: arenaya horoz koymak (boss'la birlikte iki iş).
- **DÜZELT, yapıldı:** yanan fener binilsin diye kısa süre bekler. Elenen: feneri yalnız üstüne basınca yakmak (alevi yandan veren bulmacalar bozulur).
- **DÜZELT, yapıldı (kullanıcı):** "Oyun Hakkında" tek ekranda, canlı yolcu sahnesi ve eşit hizalı kartlar; madalyalar zaman çizgisinde, şehir sonunda da aynı çizgi.
- **Açık:** San José boss'unda ağaç rafı bütün hamlelerden korunuyor, kahve yamacında platform turu 7,6 sn · Kyoto'da ritim taşları ve nehir yüzerek atlanıyor · Chiang Mai'de düşman bambu yayına varabiliyor (266,7) ·
  tabela, izlenecek şeyi örtüyor (Oslo perdesi, San José rafı) · dokunmatik düğmeler öndeki tehlikeyi örtüyor.

- **ÇIKAR, yapıldı (kullanıcı):** Ayna Yolu, Ayna Tam Tur, Günün Aynası, Parkur Zinciri, Gezgin Turu. Neden: aynı haritayı başka adla tekrar oynatıyorlardı; ayna motorda, çözücüde ve testlerde ayrı dal istiyordu.
  Kalan: "Ayna Ekran" kuralı (tek satır; çıkarılırsa tarihe bağlı günlük kural sırası kayar). Yeni mod eklemeden önce var olanı çeşit yapmayı dene; Mücadeleler dört başlıkta kalır.
- **DÜZELT, yapıldı (kullanıcı):** dosya, klasör ve sayfa adları İngilizce. İstisna: şehir ve portre kimlikleri (kayıt anahtarı), yazılan komutlar (`/yayinla`, `/yeni-sehir`). Kod içindeki Türkçe kimlikler dokunulan dosyada çevrilir.

### 0. On yeni şehir daha (28 Aralık 2026)

Selanik, Mostar, Brugge, Mérida, Bogotá, Albuquerque, Paro, Şiraz, Mumbai, Nara. Mekanikleri `game/marvels.ts`, testleri `tests/mechanicsMarvels.test.ts`, her şehrin kendi mücadelesi
`game/cityCourses.ts`. Kalan küçük işler:

- **Çizim önerileri:** Mérida'ya Yedi Bebek tapınağı, Bogotá'ya bisiklet ve sazlık, Mumbai'ye çamaşır teknesi ve peron, Paro'ya boyalı hedef tahtaları.

### 1. Önceki on şehir: bitti (25 Aralık 2026)

Bern, San José, Oslo, Karlovy Vary, Agra, Guanajuato, Valletta, Ushuaia, Harbin, Chiang Mai. Mekanikleri `game/wonders.ts`, testleri `tests/mechanicsWonders.test.ts`.

**Bilinen kusurlar (on haritada yaşanmaz, düzenleyicide yaşanabilir):** rayda, topta, baloncukta ve kancada giden yolcuya evren kapısı `0` ve ışınlanma kapısı işlemiyor
(`sim.ts` `movePlayer`, `moveHarika` true dönünce `tryRealm`a varmıyor) · boyalı taşın katılığı düşman ve buz bloğu için de yolcunun rengine bakar.

### 2. Tur 1 bulguları (sırayla; ayrıntı ve kök neden `handoff/areas/`)

25 Aralık 2026'da düzelen: hesapta yeni şifre, boss kadrajı, uzun tabela, dokunmatik sayım ve ikinci parmak, dash yönü, hızlı doğuş, doğuş döngüsü,
bütün defterlerin sayımı, Rahat Mod rekoru, bozuk kayıt, çıkış onayı, geri düğmesi, cihaz dili, günlük hak, Düşük Güç Modu.
İkinci paket: alçak tavanda baş, boss işaret sesi, boş köşe ve uzakta biten toslama, menü ile Mola'nın boş döngüsü, Co-op'ta oyun kolu, `/terms` ve `/support`,
parmakla oynarken odak çerçevesi, telefonda Co-op önerisi.
Üçüncü paket: yavaş ağda ilk dokunuş, ağsız galeri ve kart, telefonda zafer ekranı, hız betiklerinin yanlış şehri ölçmesi.
Dördüncü paket: yatay telefonda şehir süzgeci ve kartta eksikler, iki ses kapalıyken ses motoru uyur, resimli şehirde çizilmeyen katman kurulmaz.
Beşinci paket (arayüz): telefonda skor tablosu 4 satır (2,5'ti), kademe ve düğmelerde büyüyen dokunma alanı, kartı taşan mühür rozeti, altın rengin yalnız ana eylemde kalması, yazım ve sayı biçimleri.
Altıncı paket: menüde "Yol Defteri" ve "Hakkında" ekranla aynı adı taşır, skor süzgeci "Yalnız Arkadaşlar".
Yedinci paket (26 Aralık 2026): uçurum kenarında dip işareti (`game/edgeHints.ts` `dropHints`: kırmızı diş diken, açık çizgi basılacak yer) · 674 tabela kısaldı (en çok 22 söz ve iki cümle,
boss'ta 28 ve üç; `tests/checkText.test.ts` korur) · düşmansız 36 şehirden 35'ine düşman (Guanajuato'nun kendi final düşmanı var) · en zayıf şehirlerden 23'ünde kopya ya da boş parça yenilendi ·
iOS'ta kenar hareketi ilk çekişte oyundan çıkarmaz (`SceneDelegate.swift`, cihazda denenmedi) · düşman botunda `--dusmanli` kipi.
Kullanıcı kararı bekleyen: oturumu kapalıyken şifresini unutana kurtarma kodu (üretim veritabanında göç ister); şifre değişince öbür cihazların oturumu kapansın mı.

| # | İş | Rapor |
|---|---|---|
| 4 | Şehirler listesinin sağ kenarını çentikli gerçek iPhone'da denetle (kodda düzeldi) | ekran-1 |
| 17 | Engellenen oyuncu sunucuya bildirilmiyor (kullanıcı kararı: gizlilik sayfası "adlar yalnız cihazında tutulur" diyor) | magaza |

### 3. Metin turundan kalanlar (`handoff/copy/`)

2.600'den fazla düzeltme uygulandı. Kalanlar harita, çizim ya da kayıt göçü ister: şehrin aracı yerine Prag tramvayı çizilen şehirler, kayıt anahtarı olan kişi adları
(eski adı yenisine çeviren göç yazılmadan değiştirilmez), tekrar eden adlar.
**Kullanıcıya sorulacak saygı kararları:** Iğdır anıtı, Şırnak'ta Nuh'un gemisi boss'u, Tunceli'de kutsal keçi ve gözeler, Konya boss'unun sikkesi (çizim),
Honolulu'nun Tiki'si, Bangkok'un Yakşa'sı, Jaipur'un tavusu, Singapur'da Merlion'un izni, Çorum, Malatya ve Bayburt takma adları.

### 4. Sonra (sıradaki iş)

Tur 2 ve Tur 3: aynı on alanda sıfırdan tarama; art arda iki tur yeni önemli sorun çıkarmazsa ve her alan en az 9,5 alırsa iş biter.

## Avrupa Defteri (38/38 oynanır)

| Sıra | Şehir | Zorluk | Fikir | Durum |
|---|---|---|---|---|
| 1 | Atina | Orta | Plaka, Agora, Likavitos, Akropolis; baykuş sikkesi boss | ✅ 11 Aralık 2026 |
| 2 | Roma | Zor | Tiber, Trevi, Forum, Kolezyum yeraltı; Kolezyum aslanı | ✅ 11 Aralık 2026 |
| 3 | Paris | Orta | Seine kıyısında tekne, Notre-Dame Gargoyle'ü | ✅ 11 Aralık 2026 |
| 4 | Amsterdam | Orta | kanal teknesi, açılır köprüler, Kanal Balıkçılı | ✅ 11 Aralık 2026 |
| 5 | Prag | Zor | tramvay, açılır köprü, Prag Golemi | ✅ 11 Aralık 2026 |
| 6 | Viyana | Zor | Ring tramvayı, Çift Başlı Kartal | ✅ 11 Aralık 2026 |
| 7 | Barselona | Orta | Sagrada Família iskelesi, Park Güell mozaiği, Mozaik Ejder | ✅ 12 Aralık 2026 |
| 8 | Lizbon | Orta | Tramvay 28, Santa Justa asansörü, Belém gelgiti, Belém Gergedanı | ✅ 12 Aralık 2026 |
| 9 | Londra | Zor | çift katlı otobüs, Thames, Tower Bridge, metro kapıları, Kule Kuzgunu | ✅ 12 Aralık 2026 |
| 10 | Berlin | Zor | Oberbaum'da U-Bahn, East Side Gallery bacaları, Fernsehturm asansörü, Reichstag kubbesinde gündüz/gece kapıları, Renkli Ayı | ✅ 12 Aralık 2026 |
| 11 | Venedik | Orta | gondol, Rialto, San Marco'da acqua alta (gelgit `A`), Murano fırınında bantlar ve sıcak hava, Cam Ahtapot | ✅ 12 Aralık 2026 |
| 12 | Budapeşte | Zor | 2 numara tramvay, Széchenyi Kaplıcası'nda havuz teyzeleri ve buhar, Zincirli Köprü, Sikló, Kahramanlar Meydanı'nda kanat halkaları, Tuna Yayını | ✅ 12 Aralık 2026 |
| 13 | Reykjavik | Çok Zor | Hallgrímskirkja bazalt bacaları, Strokkur gayzer sütunları ve basınç odası kapakları, donan Tjörnin, Mavi Lagün'de havuz teyzeleri, Harpa ritim fuayesi, Aurora Salonu'nda gün/gölge evren bulmacası, karşı rüzgâr, Strokkur Gayzeri | ✅ 17 Aralık 2026 (ilk Çok Zor kademe şehri; harita dışı İzlanda defter haritasında elle çizili ek) |
| 14 | Edinburgh | Çok Zor | Waverley bantları ve Çiçek Saati ritmi, Royal Mile'da Mary King's Close hayalet köprüleri, Camera Obscura'da gün/gölge sıra bulmacası, Arthur's Seat uçurtmaları, Kale'de tokmak dalgası ve ritim duvarı kilidi, Öğle Topu fitili meydan yolu, Öğle Topu | ✅ 18 Aralık 2026 |
| 15 | Kopenhag | Çok Zor | Nyhavn'da tekne ve açılır köprü, Rundetårn ritim taşları, Tivoli'de sarkaç halat (`ö` `Ö`) ve dönme dolap, Havn'da halat + köprü zinciri, Kanelsnegl hatırası, Kurşun Asker (öfke: kalkan) | ✅ 18 Aralık 2026 |
| 16 | Dubrovnik | Çok Zor | Pile Kapısı'nın kaldırma köprüsü, Stradun'un ıslak taşı, Onofrio havuzunun ritim taşları, Saat Kulesi dişlisi, Minčeta'nın plakalı perdesi, Srđ teleferik ve uçurtma ipi, Çeşme Maskaronu (öfke: yardımcı çağırma) | ✅ 18 Aralık 2026 |
| 17 | Sevilla | Çok Zor | Triana çini bacaları ve nehir teknesi, Giralda rampaları, Alcázar'ın çeşme taşları ve plaka perdeleri, Plaza de España köprüleri, Las Setas'ın bambu yayları, flamenko tablaosunda vals, Dev Seta (öfke: çöken zemin) | ✅ 18 Aralık 2026 |
| 18 | Krakov | Çok Zor | Rynek bacaları, Mariacki saat çarkı ve hejnał'ın dört notası, Wawel'in ejder ini, Wieliczka vagonu, Kazimierz'de Vistül teknesi, tuz madeninin lamba kolu, Wawel Ejderi (öfke: ışınlanma) | ✅ 18 Aralık 2026 |
| 19 | Floransa | Çok Zor | Signoria'da ışın ve ayna, Ponte Vecchio'da ritim taşları ve çatlayan çatı, Uffizi'de iki aynalı kasa bulmacası, Boboli'de basamaklar ve araba, Duomo kubbesinde bacalar ve sarkaç halat, Vasari Koridoru, Pietra Dura Kutusu hatırası, Yarım Kalmış Dev (öfke: ışınlanma) | ✅ 19 Aralık 2026 |
| 20 | Salzburg | Çok Zor | Getreidegasse'de tahterevalli ve çatlayan demir tabelalar, Mirabell'de ritim taşları, Hohensalzburg füniküleri ve ok kulesi, Hallein tuz madeninin bantları, Residenzplatz çanlarının sarkaç halatları, Untersberg buzu ve teleferiği, Nockerl hatırası, Org Boğası (öfke: yer sarsıntısı) | ✅ 19 Aralık 2026 |
| 21 | Bergen | Çok Zor | Bryggen'in ıslak iskeleleri ve tahterevalli tahtaları, gelgitte yüzme, plakalı kapılar, Kurutulmuş Morina hatırası, Fjord Krakeni (çekme, savurma, dalış; öfke: ezme) | ✅ 19 Aralık 2026 |
| 22 | Porto | Çok Zor | Ribeira rıhtımı, azulejo salonunda ışın ve ayna kapıları, fener ışığı, Mavi Azulejo hatırası, Mahzen Fıçı Devi (öfke: yavru fıçı çağırma) | ✅ 19 Aralık 2026 |
| 23 | Stokholm | Çok Zor | Mårten Trotzigs gränd’da nefes bacası, Katarina asansörü, mağara metrosu, Vasa Müzesi, Skansen, takımada vapurları; Kalyon Aslanı | ✅ 21 Aralık 2026 |
| 24 | Brüksel | Çok Zor | Mont des Arts’ta çan sırası, Grand-Place, çizgi roman duvarları, Atomium küreleri; Çelik Atom | ✅ 21 Aralık 2026 |
| 25 | Zürih | Çok Zor | Lonca evlerinde terazi, Polybahn, kasa bulmacası, Uetliberg; Patlayan Kardan Adam | ✅ 21 Aralık 2026 |
| 26 | Pisa | Çok Zor | ters yerçekimi (`à`) ve yankı (`á` `Á`): Vaftizhane, Eğik Kule’nin tavanı; Eğik Çan | ✅ 22 Aralık 2026 |
| 27 | Nürnberg | Çok Zor | küçülme (`ò` `ó` `Ó`) ve kum saati (`ô`): oyuncak müzesi, saatçi, Noel pazarı; Dev Fındıkkıran | ✅ 22 Aralık 2026 |
| 28 | Cenevre | Çok Zor | mıknatıs (`í` `Í` `ì` `Ì`) ve kum saati: CERN halkası, Jet d’Eau, saat atölyesi; Çiçekli Saat | ✅ 22 Aralık 2026 |
| 29 | Napoli | Çok Zor | devrilen sütun (`þ`): Santa Lucia, Quartieri Spagnoli, Pompei; Mozaik Köpek | ✅ 23 Aralık 2026 |
| 30 | Dublin | Çok Zor | vana ve havuz (`ý` `ù`) + yankı: Ha’penny, Temple Bar, Howth; Kelt Arpı | ✅ 23 Aralık 2026 |
| 31 | Valensiya | Çok Zor | jimnastik çubuğu (`°`) ve ritim: Merkez Pazarı, İpek Borsası; Falla Kuklası | ✅ 23 Aralık 2026 |
| 32 | Oslo | Çok Zor | kayak rayı (`ž`): fiyort, Akershus'un nöbet taşları, Holmenkollen; Yosunlu Trol (öfke: üst üste sıçrama) | ✅ 25 Aralık 2026 |
| 33 | Valletta | Çok Zor | nişan alan top (`č` `Č`): Upper Barrakka, St. Elmo; Gözlü Kayık (öfke: kapan) | ✅ 25 Aralık 2026 |
| 34 | Bern | Çok Zor | izafiyet (`ī`: durunca dünya da durur): Einstein evi, Zytglogge; Çıngıraklı Soytarı (öfke: ışınlanma) | ✅ 25 Aralık 2026 |
| 35 | Karlovy Vary | Çok Zor | baloncuk (`ē`): Mlýnská kolonadı, kaplıca; Porselen Kupa (öfke: ezme) | ✅ 25 Aralık 2026 |
| 36 | Selanik | Çok Zor | şemsiye (`ū`) ve rüzgâr gülü: Nea Paralia, Beyaz Kule, Ladadika, Ano Poli; Sekiz Kollu Kaptan (öfke: içine çekme) | ✅ 28 Aralık 2026 |
| 37 | Mostar | Çok Zor | kilit taşı (`ť`: yalnız yüksekten düşen kırar): Kujundžiluk, Eski Köprü, Buna; Kemer Bekçisi (öfke: hamle) | ✅ 28 Aralık 2026 |
| 38 | Brugge | Çok Zor | dantel makarası (`ļ`): Rozenhoedkaai, Belfort, Kruisvest, Minnewater; Uzun Boyunlu Kuğu (öfke: alçak dalga) | ✅ 28 Aralık 2026 |

## Amerika Defteri (31/31 oynanır)

| Sıra | Şehir | Zorluk | Fikir | Durum |
|---|---|---|---|---|
| 1 | New York | Orta | yangın merdiveni (yeni mekanik `` ` ``), metro vagonu, Central Park kayığı, Brooklyn Köprüsü'nün telleri, Times Square'in ritim panoları, Sarı Taksi | ✅ 12 Aralık 2026 |
| 2 | Meksiko | Orta | Templo Mayor, Xochimilco'da trajinera (`-`), Coyoacán'da duvar sekmesi, Teotihuacan basamakları, Ölüler Günü kapıları (evren `0`), Tüylü Yılan | ✅ 12 Aralık 2026 |
| 3 | Havana | Kolay | Malecón dalgaları (gelgit `A`), eski arabalar (yürüyen bant), Callejón de Hamel'de salsa ritmi (ritim blokları), panjur plakaları, Malecón Yengeci | ✅ 12 Aralık 2026 |
| 4 | Rio de Janeiro | Orta | Lapa'da Selarón merdiveni, Arcos da Lapa tramvayı, Şeker Somunu teleferiği, Copacabana gelgiti, Sambadrom ritmi, Urca Saguisi | ✅ 12 Aralık 2026 |
| 5 | Buenos Aires | Zor | La Boca'nın renkli tenekeleri, Subte A vagonu, 9 de Julio ve Obelisk, Puerto Madero'nun açılır köprüsü, Plaza Dorrego'da milonga (vals pisti), Dev Hornero | ✅ 12 Aralık 2026 |
| 6 | Cusco | Zor | San Pedro pazarı, Hatunrumiyoc'un inka taşları, Sacsayhuamán, Qhapaq Ñan'da rüzgâr ve kondor tüyü, Qorikancha'da gündüz/gece, lama dost, And Kondoru | ✅ 12 Aralık 2026 |
| 7 | San Francisco | Zor | Fisherman's Wharf ve Pier 39'un deniz aslanları, Ghirardelli'de duvar sekmesi, Powell–Hyde kablolu tramvayı (`/`) ve tramvay müzesi, Lombard'ın zikzak dönemeçleri, Chinatown'da Ejderha Kapısı, pagoda kulesi ve Grant Avenue fenerleri, sisli Golden Gate'te sis düdüğü ritmi (ritim blokları) ve askı halatı, Dev Tramvay Zili | ✅ 13 Aralık 2026 |
| 8 | Chicago | Zor | Riverwalk'ta DuSable açılır köprüsü, Wrigley-Tribune bacası, Loop'ta L treni, Rookery'nin oklu bacası, Marina City koçanları ve çatlak gökköprü, Navy Pier dönme dolabı, Buckingham Çeşmesi'nin ters fazlı su sütunları, Ayna Fasulye (zorlu bölüm kuralının ilk şehri) | ✅ 15 Aralık 2026 |
| 9 | New Orleans | Çok Zor | Bourbon'da yangın merdiveni ve caz balkonları, St. Charles tramvayı + buharlı vapur + açılır köprü zinciri, Mardi Gras ambarı bantları, St. Louis Mezarlığı'nda evren kapıları, Honey Island bayou, Pirinç Sousafon | ✅ 17 Aralık 2026 |
| 10 | Honolulu | Çok Zor | Waikīkī'de Sörf Seti (78 karelik ritim yolu), Pali'nin ters rüzgârı (`wind` 90), 9 baca, plumeria lei hatırası, mungo + kardinal + honu, Dev Tiki | ✅ 18 Aralık 2026 |
| 11 | Québec | Çok Zor | Petit-Champlain bacaları, fünikülerle Dufferin Terası'na çıkış (`Ç` `İ`), Frontenac'ın kızak yolu, zindan köprüsü, buz kanosu ve donan St. Lawrence, Montmorency'de son füniküler, kış karnavalının gün/gece kapıları, Karnaval Kardan Adamı (öfke: yardımcı çağırma) | ✅ 18 Aralık 2026 |
| 12 | Cartagena | Çok Zor | Getsemaní bacaları ve halat, Las Murallas'ın ters sallanan halatları (`ö` `Ö`), San Felipe tünellerinin ritim taşları ve dört ritim duvarı, limanda gemi halatı, Saat Kulesi'nde katır arabası, Kale İguanası (öfke: kalkan) | ✅ 18 Aralık 2026 |
| 13 | Valparaíso | Çok Zor | Plaza Sotomayor ve Artillería ascensor'ları (`Ç` `İ`), Cerro Alegre'nin ritim taşları ve iki plakası, Cerro Concepción'un kabinleri, Puerto'da troleybüs, Playa Ancha'da ritim taşları, Liman Pelikanı (öfke: çöken zemin) | ✅ 18 Aralık 2026 |
| 14 | Montevideo | Çok Zor | Rambla'da tahterevalli ve plakalı kapı, Barrio Sur'da candombe ritim taşları, Mercado del Puerto'da çatlak sundurma ve yük arabası, Palacio Salvo'da asansör ve gölge duvarı, Ciudad Vieja'da tokmaklar, Cerro'da füniker ve sarkaç halat, Mate Kabağı hatırası, Plata Balinası (öfke: ışınlanma) | ✅ 19 Aralık 2026 |
| 15 | Oaxaca | Çok Zor | Zócalo'da ışın ve ayna, kakao değirmeninde asansör ve dişli, alebrije atölyesinde boya plakaları ve iki aynalı galeri, Hierve el Agua'da ıslak taş ve sarkaç halat, mezkal palenque'sinde bantlar ve tokmaklar, Monte Albán'da ayna ve ritim taşları, Mole Negro hatırası, Oyma Alebrije (öfke: yavru çağırma) | ✅ 19 Aralık 2026 |
| 16 | Vancouver | Çok Zor | Gastown buhar saatinin ritim taşları, Deniz Uçağı İskelesi'nde tekne ve ilk tahterevalli, Capilano'da sarkaç halatlar, Fraser'da kereste yığınları ve iki tahterevalli, Grouse'da buz ve teleferik, Stanley Park'ta tahterevalli ve kaldırma köprüsü, Nanaimo Barı hatırası, Kereste Ayısı (öfke: yavru çağırma) | ✅ 19 Aralık 2026 |
| 17 | Kito | Çok Zor | Ekvator çizgisinde nöbet taşları, bazilika kuleleri, TelefériQo; Taş Gargoyl Kertenkelesi | ✅ 21 Aralık 2026 |
| 18 | Toronto | Çok Zor | PATH tünelinde nefes bacası, tramvay, CN Kulesi, Niagara; Gece Rakunu | ✅ 21 Aralık 2026 |
| 19 | La Paz | Çok Zor | Teleferik karşı ağırlığıyla terazi, Cadılar Pazarı, Ay Vadisi; Aynalı Diablada | ✅ 21 Aralık 2026 |
| 20 | Houston | Çok Zor | ters yerçekimi ve mıknatıs: uzay merkezi, yer altı tünelleri, gemi kanalı; Boş Uzay Giysisi | ✅ 22 Aralık 2026 |
| 21 | Uyuni | Çok Zor | ters yerçekimi ve yankı: tuz aynası, tren mezarlığı, Incahuasi; Paslı Lokomotif | ✅ 22 Aralık 2026 |
| 22 | Nazca | Çok Zor | hafıza taşı (`ê` `Ê`) ve havadan bakış: çizgiler, Cantalloc kuyuları; Çizgi Sinek Kuşu | ✅ 22 Aralık 2026 |
| 23 | Los Angeles | Çok Zor | basket (`å` `ã` `Ð`): Venice Beach, büyük salon, gözlemevi; Katran Mamutu | ✅ 23 Aralık 2026 |
| 24 | Panama | Çok Zor | zincir havuzlar (`ù` `ÿ`) ve çözülen köprü (`õ`): Miraflores, Gatún, Agua Clara; Havuz Katırı | ✅ 23 Aralık 2026 |
| 25 | Montreal | Çok Zor | hokey (`ħ` `Ł`) ve donan su: Eski Liman, Habitat 67, Mont-Royal; Buz Kaleci | ✅ 23 Aralık 2026 |
| 26 | Guanajuato | Çok Zor | boya kapları ve renkli taşlar: Positos, Callejón del Beso; Boyacı Kurbağa (öfke: sahte eş) | ✅ 25 Aralık 2026 |
| 27 | Ushuaia | Çok Zor | rüzgâr gülü (`ŵ`) ve yelkenli taş (`Ŵ`): Muelle Turístico, Beagle Kanalı, dünyanın sonu treni; Kütük Kunduzu (öfke: yer sarsıntısı) | ✅ 25 Aralık 2026 |
| 28 | San José | Çok Zor | kanca halkası (`ŝ`): Teatro Nacional; Boyalı Araba Tekeri (öfke: sekme) | ✅ 25 Aralık 2026 |
| 29 | Mérida | Çok Zor | taş yılan (`Ź` `ź`): Paseo de Montejo, Homún cenotesi, Uxmal; Kuyu Timsahı (öfke: içine çekme) | ✅ 28 Aralık 2026 |
| 30 | Bogotá | Çok Zor | altın yük (`ġ` `Ġ` `ņ` `Ņ`): La Candelaria, Altın Müzesi, Monserrate, Chingaza; Sis Toplayan Çiçek (öfke: gölge) | ✅ 28 Aralık 2026 |
| 31 | Albuquerque | Çok Zor | sıcak hava balonu (`ő` `Ő`): Balon Şenliği, Old Town, Sandia, Route 66; Kurmalı Koşarkuş (öfke: kapan) | ✅ 28 Aralık 2026 |

## Asya Defteri (36/36 oynanır)

| Sıra | Şehir | Zorluk | Fikir | Durum |
|---|---|---|---|---|
| 1 | Tokyo | Orta | Asakusa fenerleri, Meiji ormanında bambu yayı (yeni mekanik `ı` `ğ`), Shibuya geçidi, Shinkansen, Kabukichō neonları, Dev Kızıl Fener | ✅ 12 Aralık 2026 |
| 2 | Kyoto | Kolay | Fushimi Inari'nin torii tüneli, Arashiyama bambusu, Gion fenerleri, Kamo'nun basamak taşları, Inari Tilkisi | ✅ 12 Aralık 2026 |
| 3 | Seul | Orta | Gyeongbokgung kiremitleri, Bukchon hanokları, Myeongdong ışıkları, Namsan teleferiği, Taş Haechi | ✅ 12 Aralık 2026 |
| 4 | Pekin | Zor | kuzeybatı rüzgârı ve uçurtma ipi (yeni mekanik `ü`), Yasak Şehir avluları, Çin Seddi burçları, Ejder Uçurtma | ✅ 12 Aralık 2026 |
| 5 | Bangkok | Orta | yüzen pazar teknesi, tuk-tuk, Wat Arun basamakları, neon gece pazarı, Yeşil Yakşa | ✅ 12 Aralık 2026 |
| 6 | Semerkant | Zor | Registan'ın mavi çinileri, İpek Yolu kervanı, minare tırmanışı, Şirdar Kaplanı; defterin son sayfası | ✅ 12 Aralık 2026 |
| 7 | Jaipur | Orta | Johari Bazaar'ın pembe kemerleri, Hawa Mahal cephesinde duvar sekmesi, Jantar Mantar'ın güneş saati, Panna Meena Kund basamak kuyusu, Amber Kalesi surları, Makar Sankranti uçurtmaları (`ü`), Şahane Tavus | ✅ 13 Aralık 2026 |
| 8 | Hong Kong | Zor | Mong Kok kule bacaları ve neon sokakta çatlak kaldırım, Mid-Levels yürüyen merdiveni, Wan Chai bambu iskelesi, Star Ferry, Peak Tram, Temple Street'in ritimli neonları, Buhar Sepeti | ✅ 15 Aralık 2026 |
| 9 | Singapur | Çok Zor | Pagoda Sokağı bacaları, Lau Pa Sat bantları, Clarke Quay açılır köprü + nehir taksisi + MRT, Gardens by the Bay'de Supertree bambu atışları ve Bulut Ormanı, Marina Bay'de sonsuzluk havuzu, teleferik ve evren duvarları, Işık Gösterisi meydan yolu, Merlion | ✅ 17 Aralık 2026 |
| 10 | Katmandu | Çok Zor | Swayambhu basamakları ve dua çarkı dişlileri (`ç`), dua bayrağı evren kapıları (mavi-beyaz-kırmızı-yeşil-sarı sırası), Himalaya rüzgârı (`wind` 80), maymun + karga + yak, momo hatırası, Yeti | ✅ 18 Aralık 2026 |
| 11 | Petra | Çok Zor | Siq'in rüzgârlı dar bacaları (32 baca), Hazine ve Manastır'ın kumtaşı basamakları, kum fırtınası (`wind` -50), deve dostu, cezve hatırası, Kum Akrebi | ✅ 18 Aralık 2026 |
| 12 | Hanoi | Çok Zor | Eski Mahalle'nin yürüyen bantları, Tren Sokağı'nda tren ve ritim taşları, Hoàn Kiếm'de tekne, köprü ve Kaplumbağa Kulesi'nin kılıcı, Long Biên'de uçurtma ve gün/gece kapıları, Văn Miếu'nun bambusu, Su Kuklası Tiyatrosu meydan yolu, Altın Kaplumbağa (öfke: yardımcı çağırma) | ✅ 18 Aralık 2026 |
| 13 | İsfahan | Çok Zor | Büyük Çarşı bacaları, Nakş-ı Cihan'ın ritim taşları, Si-o-se-pol'de tekne, Çehel Sütun'da gün/gölge evreni, Menar Jonban'ın sallanan platformları ve bambusu, Ali Kapu müzik odasının plaka perdeleri, Çini Simurg (öfke: kalkan) | ✅ 18 Aralık 2026 |
| 14 | Dubai | Çok Zor | Bastakiya'nın barjeel kulesi, Dubai Creek'te abra ve top oku, Deira'da altın terazisi ve kepenkler, Dubai Çerçevesi'nde asansör, cam köprü ve gün/gece kapıları, Burj Khalifa'nın çeşme yayları, dans eden çeşmeler, Çöl Şahini (öfke: ışınlanma) | ✅ 18 Aralık 2026 |
| 15 | Şanghay | Çok Zor | Pudong şantiyesinde kazık tokmakları ve vinç platformları, lilong sokaklarının bacaları, Doğu İnci Kulesi asansörleri, Yu Bahçesi'nde iki aynalı Dokuz Dönümlü Köprü, Maglev ve Lujiazui, Çorba Mantısı hatırası, Bahçe Duvarı Ejderi (çekme, savurma; öfke: atılma) | ✅ 19 Aralık 2026 |
| 16 | Varanasi | Çok Zor | Assi Gat'ında ışın ve ayna, tekneler, Vishwanath Gali çatıları, ipek dokumacılarının ritmi ve tezgâh asansörleri, Makar Sankranti çatılarında sarkaç halat ve uçurtma, Dashashwamedh Gat'ında üç aynalı kandil bulmacası, Pirinç Kandil hatırası, Uçurtma Hırsızı Makak (öfke: yavru çağırma) | ✅ 19 Aralık 2026 |
| 17 | Taipei | Çok Zor | Gece pazarı, gondol, 101'in sarkaçlı tepesi, Çay Kâsesi hatırası, Altın Sönümleyici (ezme, çekme; öfke: savurma) | ✅ 19 Aralık 2026 |
| 18 | Osaka | Çok Zor | Dotonbori neonlarında nöbet taşları, Osaka Kalesi, Umeda; Dev Balon Balığı | ✅ 21 Aralık 2026 |
| 19 | Ulan Batur | Çok Zor | Gandan’da çan sırası, Naadam, bozkır rüzgârı, Gobi; Bozkır Kurdu | ✅ 21 Aralık 2026 |
| 20 | Manila | Çok Zor | Divisoria’da terazi, Fort Santiago’da nefes bacası, jeepney; Fener Ustası Tarsiyer | ✅ 21 Aralık 2026 |
| 21 | Siem Reap | Çok Zor | Bayon’da çan sırası ve nöbet taşı, Ta Prohm kökleri, yüzen köy; Yedi Başlı Naga | ✅ 21 Aralık 2026 |
| 22 | Bakü | Çok Zor | küçülme ve yükselen hava: Minyatür Kitap Müzesi, Kız Kalesi, Ateşgâh; Çamur Volkanı | ✅ 22 Aralık 2026 |
| 23 | Şian | Çok Zor | mıknatıs ve yankı: mıknatıslı saray kapısı, Çan ve Davul Kuleleri, toprak ordu; Pişmiş Toprak Nöbetçi | ✅ 22 Aralık 2026 |
| 24 | Kanazawa | Çok Zor | hafıza taşı ve yankı: Ninja Tapınağı, Kenroku-en, altın varak; Altın Varaklı Zırh | ✅ 22 Aralık 2026 |
| 25 | Dunhuang | Çok Zor | kum saati ve hafıza taşı: Mogao mağaraları, öten kumlar, Hilal Gölü; Dokuz Renkli Geyik | ✅ 22 Aralık 2026 |
| 26 | Chongqing | Çok Zor | masa tenisi (`ŧ`), çözülen köprü, çubuk: Hongya, Liziba treni; Fokurdayan Kazan | ✅ 23 Aralık 2026 |
| 27 | Yogyakarta | Çok Zor | sek sek (`œ`) ve gong ritmi: Malioboro, Kraton, Taman Sari; Gölge Kuklası | ✅ 23 Aralık 2026 |
| 28 | Tiflis | Çok Zor | vana + buhar, çözülen köprü: Abanotubani, Leghvtakhevi, Mtatsminda; Kükürt Sülünü | ✅ 23 Aralık 2026 |
| 29 | Kuala Lumpur | Çok Zor | bowling (`æ` `ł`) ve bambu: Merdeka, Petaling Sokağı, İkiz Kuleler; Dev Gergedanböceği | ✅ 23 Aralık 2026 |
| 30 | Agra | Çok Zor | yansı (`ĭ` `ĩ`: ikiz çizginin öbür yanında yürür): İtimadüddevle, Mehtab Bağı; Kakma Fil (öfke: karşılıklı vuruş) | ✅ 25 Aralık 2026 |
| 31 | Harbin | Çok Zor | buz bloğu (`Ō` `ō`: dash ile kayar): Songhua, Zhongyang Caddesi; Buz Fenerli Sazan (öfke: ezme) | ✅ 25 Aralık 2026 |
| 32 | Chiang Mai | Çok Zor | taşınan alev (`ŋ`) ve dilek feneri (`Ŋ`): Tha Phae, Gece Pazarı; Dev Kâğıt Şemsiye (öfke: ezici düşüş) | ✅ 25 Aralık 2026 |
| 33 | Paro | Çok Zor | okçu yayı (`ĵ` `Ĵ`): okçuluk alanı, Ta Dzong, Chele La; Tütsülü Takin (öfke: sahte eş) | ✅ 28 Aralık 2026 |
| 34 | Şiraz | Çok Zor | vitray ve gezen ışık (`ř` `Ř`): Narencistan, Vekil Çarşısı, Hâfeziye, Eram; Kurmalı Bülbül (öfke: yağmur) | ✅ 28 Aralık 2026 |
| 35 | Mumbai | Çok Zor | dublör (`ď` `Ď` `ś` `Ś`): Film City, tren garı, Deniz Köprüsü, Marine Drive; Makaralı Gösterici (öfke: gölge) | ✅ 28 Aralık 2026 |
| 36 | Nara | Çok Zor | mochi taşı (`ń`): Sanjo-dori, Sarusawa Göleti, Wakakusa Tepesi; Huysuz Mochi Havanı (öfke: hamle) | ✅ 28 Aralık 2026 |

## Afrika Defteri (ileride; 21 Aralık 2026, kullanıcı kararı)

Kullanıcı: "Afrika defteri yerine şu an yeni bölümleri olan kısımlara ekleyelim, Afrika'yı ileride roadmap olarak tutalım." Defter açılınca
`yeni-dunya-sehri` 5. adımı izlenir (`BookId`, `WORLD_BOOKS`, harita, tema, şerit rengi). Taslak sıra:

| Şehir | Fikir | Boss adayı |
|---|---|---|
| Kahire | Giza basamakları, Han el-Halili, Nil feluka’sı; ışık huzmesiyle açılan mezar odası | Sfenks Kedisi |
| Marakeş | Cemaa el-Fna, tabakhane küpleri, medina çatıları; renk sırası bulmacası | Bakır Fener |
| Kap | Masa Dağı teleferiği, Bo-Kaap, fırtınalı burun; rüzgâr ve sarkaç | Fırtına Albatrosu |
| Zanzibar | Taş Kent’in oymalı kapıları, dhow tekneleri, gelgit; kapı-anahtar zinciri | Baharat Ahtapotu |
| Nairobi | Matatu, Karura ormanı, savan; ritim ve sürü zamanlaması | Kızıl Toz Fili |
| Timbuktu | Kerpiç camiler, el yazması kütüphanesi, çöl kervanı; sıra okuma bulmacası | Kum Yazmacısı |

## Mekanik adayları (defter başına bir iki)

Avrupa ile gelenler (11 Aralık 2026): binilen araç (kanal teknesi `-`, tramvay `/`) ve açılır köprü `,` (`levels.md`).
Amerika ve Asya bunları yeniden kullanabilir (Rio teleferiği, Bangkok yüzen pazarında tekne). 12 Aralık 2026: saat dişlisi `ç`
(Prag ikinci parça, Orloj) ve vals pisti `ş` (Viyana ikinci parça, Hofburg balo salonu) eklendi (`levels.md`).

| Mekanik | Nerede | Kısa kural taslağı |
|---|---|---|
| Yangın merdiveni `` ` `` | New York | ✅ 12 Aralık 2026: altına gelene iner (0,25 sn sallanır, sonra iner), halat gibi tutunulur ve tırmanılır, yanında kimse kalmayınca 2,5 sn sonra toplanır (`levels.md`) |
| Bambu yayı `ı` `ğ` | Tokyo, Kyoto | ✅ 12 Aralık 2026: üstünde durana eğilir (0,75 sn dolar, gıcırdar, 0,5 sn sonra kendiliğinden fırlatır: ~10,5 karo öte, ~5,7 karo yukarı); zıplayan o anki eğilmeyle fırlar, titrerken zıplayan en uzağa (~12 karo); `ı` sağa, `ğ` sola (`levels.md`) |
| Vals pisti | Viyana ikinci parça | ritimle yön değiştiren kayan zemin (bandın 3/4 tempolu akrabası) · ✅ `ş` 12 Aralık 2026 |
| Dönen saat dişlisi | Prag ikinci parça | saat yönünde dönen platform, tepede kısa bekler · ✅ `ç` 12 Aralık 2026 |
| Fünikiler `Ç` `İ` | Valparaíso, Québec | ✅ 18 Aralık 2026: 45° rayda giden, hep yatay kabin; binince 0,8 sn sonra kalkar (inersen sayaç sıfırlanır), 64 px/sn her eksende (köşegende ~90), 2,5 sn yolcusuz kalınca 96 px/sn evine döner (`levels.md`) |
| Sarkaç halat `ö` `Ö` | Kopenhag Tivoli, Cartagena limanı | ✅ 18 Aralık 2026: tavandan saatle sallanan halat (±0,95 rad, uzunluğa göre 1,5-3,5 sn); tutamağa değen tutunur, zıplayınca teğetsel hızla (+140 px/sn yukarı) bırakır; 5-9 karoluk atış, ~14 karo boşluk (`levels.md`) |
| Işık huzmesi (lamba `Ş` `Ğ`, dönen ayna `ñ` `Ñ`, alıcı `Ü`, kapı `Ä`) | Floransa, Porto, Oaxaca, Şanghay, Varanasi | ✅ 19 Aralık 2026: lamba ışını düz gider, ayna ışını döndürür; ışın alıcıya varınca kapı açılır (`levels.md`) |
| Tahterevalli (dayanak `ï` `Ï` + tahta `ë`) | Salzburg, Bergen, Montevideo, Vancouver | ✅ 19 Aralık 2026: yüksek yarıya yukarıdan sert inersen karşı yana fırlatır, usulca basarsan gıcırdar ve yatar (`levels.md`) |
| Uçurtma ipi `ü` | Pekin | ✅ 12 Aralık 2026: tutamağa asılanı rüzgârın yönünde (rüzgârsız: hattın uzun yanına) `|` ya da duvara dek 4,5 karo/sn taşır, yol ortasında 2 karo yükselir; zıplayan hızını yanına alır, bırakılan 2 sn sonra evine döner (`levels.md`) |
| Ters yerçekimi `à` | Pisa, Houston, Uyuni | ✅ 22 Aralık 2026: kapıdan geçen tavanda koşar; ölçüler yerdekiyle aynı |
| Küçülme `ò`, fare deliği `ó`, yaprak `Ó` | Nürnberg, Bakü | ✅ 22 Aralık 2026: küçük gövde delikten geçer, yaprakta yürür, plakaya basamaz |
| Mıknatıs `í` `Í` `ì` `Ì` | Cenevre, Houston, Şian | ✅ 22 Aralık 2026: aynı işaret iter, zıt işaret çeker; 6 karo |
| Yankı `á` `Á` | Pisa, Uyuni, Şian, Kanazawa | ✅ 22 Aralık 2026: plakada durduğun süre 2,4 sn sonra kapıyı açar |
| Kum saati `ô` | Nürnberg, Cenevre, Dunhuang | ✅ 22 Aralık 2026: dünya 3 sn durur |
| Hafıza taşı `ê` `Ê` | Nazca, Kanazawa, Dunhuang | ✅ 22 Aralık 2026: gerçek taşlar 6 sn'de bir parlar |
| Çözülen köprü `õ` | Panama, Chongqing, Tiflis, Kuala Lumpur, Los Angeles | ✅ 23 Aralık 2026: basılan uçtan kopar, boşalınca yeniden örülür |
| Jimnastik çubuğu `°` | Valensiya, Los Angeles, Chongqing | ✅ 23 Aralık 2026: tutunan döner, zıplayınca teğet yönünde fırlar |
| Vana ve havuz `ý` `Ý` `ù` `Ù` `ÿ` | Dublin, Panama, Tiflis, Valensiya, Napoli | ✅ 23 Aralık 2026: vana suyu yükseltir ya da indirir, şamandıra taşır |
| Devrilen sütun `þ` | Napoli, Los Angeles | ✅ 23 Aralık 2026: dash yönünde devrilir, karşıya oturursa köprü olur |
| Spor sınavları (`game/sports.ts`) | Los Angeles, Kuala Lumpur, Montreal, Chongqing, Yogyakarta | ✅ 23 Aralık 2026: basket, bowling, hokey, masa tenisi, sek sek; sayı tamamlanınca kapı açılır |

Her mekanik sim + çözücü + çizim + ses + düzenleyici + test + kural ister (`yeni-mekanik`); şehir haritası mekanik bitmeden çizilmez.

## Karakter adayları

Oynanır yolcular: Uktun, Memo ve Avrupa'da açılan Lina (Viyanalı kemancı, Atina bitince) ile Teo (Lizbonlu kurye-fotoğrafçı,
Avrupa'da 3 şehir bitince). Fizik herkeste aynıdır; fark görünüm, imza bekleme hareketi, koşu izi ve sözdedir. Misafir yolcular
(✅ 12 Aralık 2026, `game/characters.ts` `unlock.region`):

- ✅ **Defne** (Antakyalı aşçı çırağı, Amerika'da 3 şehir bitince): önlüğü koşarken uçuşur, belinde bakır tava, başında bandana;
  beklerken künefe tadar (iki lokma, peynir uzar), dash ve inişte baharat ve buhar.
- ✅ **Ayaz** (Trabzonlu kemençeci, Asya'da 3 şehir bitince): sırtında kemençe, gümüş düğmeli yelek; beklerken horon oynar,
  zıplayışta yay çizgisi, inişte iki halka.
- ✅ **Lale** (Balatlı sokak ressamı, Türkiye'de 15 şehir bitince): boya lekeli tulum, boya çantası, saçında lale tokası; beklerken
  duvara lale çizer, dash izinde boya lekesi, inişte renkli damla.

## Sonraki içerik fikirleri

- ✅ 12 Aralık 2026: defter başına "Kartpostal" başarımı (`postcard-<defter>`, defterin planındaki bütün hatıralar) ve defter sonu
  sahnesi (`components/BookEnding.tsx`, `lib/bookEnding.ts`, `save.bookEndings`): planın son şehri ilk kez bitince açılır, defter
  ekranındaki küçük kartpostal düğmesi yeniden açar. Yeni defterin son sözü `game/story.ts` BOOK_ENDINGS + `content.en.ts`.
- ✅ 12 Aralık 2026: Günlük Meydan Okuma ve Haftanın Şehri yurt dışı şehirlerini de seçer (`ALL_LEVELS`; günlükte
  21 Aralık 2026 gününden, Haftanın Şehri'nde 21 Aralık 2026 haftasından; geçmiş günler ve haftalar kaymaz). Defter
  şehirleri yalnız fiziği değiştirmeyen kuralları alır (`_OK` listeleri boş): yetenek ve Sinir Bozucu kuralları eklenirse
  önce `verify-rules` ve çözücüyle kanıtlanır. Haftanın Şehri defter şehri kilitliyse Oyna kilitli (`cityOpenAt`).
- ✅ 12 Aralık 2026: Defter şehirlerine Usta Parkuru (`game/puzzles/europe.ts`): Amsterdam'da Herengracht Köprüleri
  (açılır köprü, kanal teknesi, çatlak taşlar), Prag'da Malá Strana Tramvayı (tramvay, ritim taşları). Görünüş şehri bitince açılır;
  iki kişilik düelloda yok (düello Türkiye sırasıyla çalışır).

## İnceleme ve öneriler (21 Aralık 2026)

Bütün proje taranınca çıkan liste. Sıra, oyuncuya katkı / emek oranına göredir; ✅ bu turda yapıldı, kalanı kullanıcı onayını bekler.

**Yapıldı:** ✅ hacimli dönüş (yolcu, şehir insanı, boss, düşman) · ✅ baca sekmesi parkur pozları · ✅ Günün Parkurları (günde üç otomatik harita) ·
✅ testler ve çözücü hızlandı · ✅ `new-mode.ts` iskeleti.

### Önce yapılacaklar

| Öneri | Neden | Nasıl |
|---|---|---|
| Defteri açınca yükle | Bütün şehirlerin haritası, metni ve çizimi tek pakette: bölüm verisi 2,8 MB (sıkışık 539 KB), ilk yük ~2 MB sıkışık. Yavaş telefonda ilk açılışı bu belirliyor | `ALL_LEVELS` yerine defter başına `import()`; menü yalnız ad, plaka, kapak bilgisini taşıyan küçük bir dizin okur. Kayıt ve hile denetimi kimlikle çalıştığı için etkilenmez |
| Takılana ipucu, ikinci adım | 5. ve 10. düşüşte neden + tabela sözü çıkıyor (`lib/stuckHint.ts`); yolu gösteren bir şey yok | 8. düşüşte çözücünün yolunu soluk hayalet izi olarak 3 sn oynat (skor yazılır, "İpucu Alındı" işareti konur) |

### Yeni zorlu parkur öğeleri (hepsi `/yeni-mekanik` ister)

| Öğe | Oyuncuya sorduğu soru | Birlikte çalışacağı |
|---|---|---|
| Sıkışan baca | Duvarlar ritimle 4 ↔ 2 karo açılıp kapanır; hangi anda sekmeli? | baca sekmesi, ritim taşı |
| Yankı taşı | Son 3 saniyeni tekrar eden gölgen düğmeye basar; önce kime ne yaptıracaksın? | anahtar kapısı, plaka |
| Ağırlık terazisi | İki kefe zincirle bağlı; birinden zıplayınca öbürü iner | tahterevalli, sarkaç |
| Kopan halat köprü | Üstünden geçtikçe arkadan çözülür; durmadan ama acele etmeden | ok tuzağı, termal |
| Mıknatıs ray | Dash yönüne göre çeker ya da iter | dash halkası, fünikiler |

### Bulmaca kuralları (yeni şehir bunlardan en az birini taşır)

- **Geri dönüşlü bulmaca:** kapı önce görülür, anahtarı ötesindedir; çözünce kısa yol açılır.
- **Tek nesne, iki iş:** aynı ayna önce köprüyü, sonra kapıyı açar. Nesne sayısı değil kullanım sayısı artar.
- **Yanlış deneme öğretir:** yanlış sıra öldürmez, 2 sn'de eski hâline döner ve neyin yanlış olduğunu gösterir.
- **Göz yol gösterir:** hatıra, ışık huzmesi ve zemin kaplaması doğru yöne dizilir; ok işareti son çaredir. Kör atlayış yok.

### Yeni mücadele ve günlük içerik

- **Haftanın Parkuru:** aynı üreticiyle dokuz parçalık tek uzun harita, haftalık sıralama (havuz ve kanıt hazır).
- **Hayalet Kovalama:** Günün Parkuru'nda birincinin izi soluk koşar (`ghost.ts` zaten var).
- **Baca Merdiveni:** yalnız dikey, bitişi olmayan tırmanış; skor yükseklik.
- **Parkur havuzu:** her şehir dalgasından sonra `daily-parts.ts --dene`; 200 parçaya çıkınca bir yıl boyunca aynı üçlü gelmez.

### Animasyon ve görsel

- İnişte zemine göre iz: karda çöküntü, kumda toz, suda halka, çimende yaprak (iniş sertliğini `render.ts` zaten ölçüyor).
- Boss'a vuruşta parça kopması: şehrin ayrıntısından (simit susamı, kar tanesi) 6-8 parça, can azaldıkça eksik kalır.
- Zemin gövdesinin alt sıraları birbirine çok benziyor: her 12-16 sütunda bir şehre özgü tek kabartma (kemer, çini, çeşme aynası).
- Uzak planda yavaş yaşayan bir şey: vapur, tramvay, uçurtma; şehir başına bir tane, `Atmosphere` bütçesinde.
