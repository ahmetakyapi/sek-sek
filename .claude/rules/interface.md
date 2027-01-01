---
paths:
  - "components/**"
  - "app/**/*.tsx"
  - "app/globals.css"
  - "lib/cityScores.ts"
  - "lib/cityFilter.ts"
  - "lib/profile.ts"
  - "lib/recentCities.ts"
  - "game/colorBlind.ts"
  - "scripts/audit-menus.cjs"
---

# Arayüz: ekranlar, menüler, ayarlar

<!-- CLAUDE.md'den taşındı (26 Kasım 2026): bu dosya yalnız ilgili dosyalar okununca yüklenir. -->

**Modlar ve hatıralar.** Ana mod resimleri `public/images/modes.webp` içinde beş sütun ve iki satırdır. `Modes.tsx` içindeki `EMBLEM` konumları kısayolların sırasından bağımsızdır. Bir şehrin hatıra çizimi `public/images/keepsakes/<city>.webp` altında saydamdır. `ItemIcon` ve `Renderer` aynı dosyayı kullanır. Ağ kapalıyken yerel çizimi, şehir değiştirince doğru simgeyi kontrol et.

**Şehir kartında skorlar (21 Kasım 2026; 5 Aralık 2026'dan beri basmadan görünür, kullanıcı: "tekrar bir yere basmadan").** Şehir kartı
(`screen === 'intro'`) skor listesini kendi içinde gösterir (`CityScores inCard`, Game.tsx `introBoard`): 1280 px'ten geniş ekranda
üçüncü sütun (kart en çok 1400 px), 900-1279 px'te sol sütunda defter notunun yerinde (alçak pencerede Kontroller gizlenir), dikey
telefonda (`tall` varyantı: ≤899 px genişlik, ≥501 px yükseklik) kart ekran boyunda bir sütundur ve liste kalan yeri doldurup kendi
içinde kayar (yolcu seçici orada küçük ve başlıksız). Liste sütunu kartın boyunu belirlemez (`absolute inset-0`), yalnız gerektiğinde
kayar; dar sütunda (`@container`, 400 px altı) portre gizli; "Tüm Sıralama →" başlığın yanında küçük bağlantı (büyük düğme yok). Alt
çubukta Skorlar düğmesi yok. Yalnız yatay telefonda (alçak ekran) durum şeridindeki "Lider X · süre · #sıran" çipi aynı listeyi
çekmece olarak açar (`introScores`): şehrin ilk 10 yolcusu + oyuncunun kendi satırı (sıra, portre, ad, madalya, süre, düşüş, hatıra; "Sen" vurgulu, ☆ arkadaş), satıra basınca ayrıntı (süre, en az düşüş, en çok hatıra, koşu sayısı,
yolcu, lidere fark, "Profil Bağlantısını Kopyala" (`ProfileLink`), "◌ Hayaletiyle Yarış" mevcut `startRace` akışı), "Tüm Sıralama →" Skor Tablosu'nun Şehirler sekmesine o şehirle atlar (`boardTab: 'city'`, `startCity`). Giriş gerekmez.
Veri mevcut `GET /api/scores?level=<şehir>` (sunucu değişmedi); saf mantık, kısa ömürlü önbellek (20 sn), uçuştaki isteğin paylaşımı ve iptal `lib/cityScores.ts` (`tests/cityScores.test.ts`); `useCityScores` şehir değişince yeniden
yükler, hata + Tekrar Dene, boş durum "İlk Rekoru Sen Koy". Bayrak başına süre API'de yok (hayalet dosyasında var, listede değil), bu yüzden ayrıntıda gösterilmez. Şehirler listesinde lider ve sıra toplu uçtan gelir ("Listede sıran"). Şehirler ekranı: başlıkta özet şeridi (`CityStats`), listede arama ve "oynamaya değer" süzgeçleri (`lib/cityFilter.ts`: Oynanmadı, Eksik Hatıra, Altın Yok; düzenli 2×2 ızgara, tek çip alta kaymaz; dört sütuna ekran genişliğiyle değil panelin kendi genişliğiyle geçer, `@container` `@[46rem]`: 14 Aralık 2026'da geniş ekranın dar panelinde çip yazıları kenara taşıyordu; kartta şehir adı tek başına büyük, lakap altında küçük altın satır, `displayName` ile parantezli başlık üç satıra sıkışıyordu; testi `tests/cityFilter.test.ts`), listede üstüne gelinen şehir haritada öne çıkar (`TurkeyMap peek`; kart yalnız fare ve klavye odağıyla açılır). Skor Tablosu: geniş tabloda ilk üç podyumda (ikinci, birinci, üçüncü; taç, ◌ Yarış), liste dördüncüden sürer; dar ve alçak ekranda podyum gizli, ilk üç listede. Mücadele kartı: madalya çizgisi (`MedalTrack`: işaretler + rekorun + sıradaki madalyaya kalan) ve eğilen parkur görseli (`components/useTilt.ts`, ana menü kartpostalıyla ortak). **Sütunlar eşit biter (kullanıcı kararı, 23 Kasım 2026):** yan yana sütunlu her ekranda (bölüm sonu, şehir kartı, Defter, düzenleyici) sütunların alt kenarı aynı hizada olur; kısa kalan sütunun son öbeği `mt-auto` ile dibe yaslanır (sütun `flex flex-col`). Bölüm sonu: süre sayarak gelir (`components/CountUp.tsx`), mühür basılır (`.seal-slam`), puan sayarak dolar. Düzenleyici: `.ed-shell` / `.ed-top` / `.ed-panel` / `.ed-canvas` (globals.css), Oyna düğmesi `cta`.

**Boşluk doldurulur, anlamla (13 Aralık 2026, kullanıcı: şehir kartı ekran görüntüsü, "boşlukları mantıklı şekilde doldur … premium ve sanatsal olsun", "başka menülerde de bu detaylar kabul edilemez").**
Sütunların eşit bitmesi yetmez: kısa sütunun altında büyük boş alan kalırsa oraya o ekranın kendi verisinden görsel bir öbek girer
(dolgu kutusu, tekrar eden bilgi ya da süs değil). Kalıplar:
- **Şehir kartı** (`Game.tsx` intro): boss afişi (`.intro-boss`: sağda `BossFigure` sola doğru maskeyle silinir, solda "Şehrin Boss'u", ad,
  durum hapı; 810 px'ten alçakta hap gizli), altında canlılar; 1280 px+ üç sütunda üçüncü sütun skor listesi + "Madalyalar" (`introMedals`:
  altın/gümüş/bronz hücreleri + `MedalTrack`, Challenges'tan export); defter sayfası (`introPage`) not, aranan hatıraların büyük çizimleri
  (`intro-page-finds`, alınan dolu), rota cümlesi ve plaka damgası (`.intro-page-stamp`). Kart en çok 800 px boyunda.
  26 Aralık 2026 (kullanıcı: "bu ekranı da iyileştirmeliyiz"): durum gri haplarla değil resimli rozetlerle (`CityMarks`), defter sayfasının dibinde
  yolun yazılı özeti yerine yetenek ve engellerin çizim şeridi (`BestiaryStrip`), 1280 px+ yolcu seçici alt çubuğun solunda tek sıra, boş skor
  listesinde kürsü sütunun boyunu doldurur, canlı kartları satırı hep doldurur (yarım satır yok).
  Görsel kırpılmaz (kullanıcı: "yarısından kesilmiş"): boss portresi `contain`, çevresini şehrin manzarası doldurur, yazı portrenin altında ya da
  yanında durur; vitrin sahnesi klibin kendi oranında (800/374), şehir kartının fotoğrafı 16:9.
- **Görevler:** Bugün sütununun dibinde üç dilimli halka (`DayRing`) + bonus kartı (`day-prize`), Sezon Yolu basamakları kalan boyu
  eşit satırlarla doldurur (5 sütun, basamak no köşede, sıradaki altın).
- **Profilde yurt dışı** (24 Aralık 2026): toplamlar, unvan ve yol halkası yalnız Türkiye'yi sayar (`ProfileData.cities`); yurt dışı şehirleri `ProfileData.world`dadır ve
  şehir tablosunun başlığındaki defter seçiminden (`.pf-book`, yalnız o defterde bitmiş şehir varsa) açılır.
- **Profil** (Defter → Profil, `fit`): toplamlar ile Vitrin arasında **Madalyalar** dolabı (`MedalShelf`: madalya başına yatay çubuk,
  bitirilen şehre oran; 760 px'ten alçakta ve telefonda gizli).
- **Mağaza → Vitrin:** kartlar kalan boyu doldurur, resim alanı büyür (`Shop.module.css` `.dealPage`).
- **Mücadele listeleri:** az parkurda (Hepsi'nde ≤6, süzgeçte ≤4) `focused` düzeni: sıralama listenin altına, parkur kartı sağda tam boy.
- **Kilitli yolcu kartı** (`HeroPicker`): ilerlemeli koşulda kartta yalnız kilit + ilerleme hapı (koşul metni üç satıra sıkışıyordu);
  metin üstüne gelince/dokununca notta (`hero-locked-note`) ve `title`/`aria-label`da. İlerlemesiz koşul ("Atina'yı Bitir") kartta kalır.
Bakış: `node scripts/audit-menus.cjs --goster` görüntülerinde her sütunun dibine bak; boşluk varsa ekranın verisinden ne gösterilebileceğini düşün.

**Yolcu galerisi.** `PortraitCard` oyunun vektör portresini pencereye sığdırıp canlı çizer, PNG düğmesi büyük portreyi indirir.
Değişti (19 Aralık 2026, sahibin kararı): eskiden `TravellerArt` yapay zekâ resimleriyle tam boy, portre ve kapak sunuyordu; resimler oyundaki
karakterle tutmuyordu. Ayrıntı `drawing.md` "Yolcu çizimi".
Giyilen kombini Mağaza, oyun ve canlı `Portrait` gösterir. Hikâye Gezisi konuşmasında yer darsa kare portre kullanılır.
Defterde tanışılmış kişiye dokununca aynı galeri açılır. Çizimi görmek kilit veya cüzdanı değiştirmez.

**Yedi yolcu.** Lina (Viyanalı kemancı) ve Teo (Lizbonlu kurye-fotoğrafçı) Avrupa Defteri'nin
yolcularıdır; adları geçicidir ve yalnız `game/characters.ts` `CHARACTERS[id].name/short`tan değişir. Açılma `unlock` alanında (`heroOpen`, koşul metni
`unlockNeed`): Lina Atina bitince, Teo Avrupa'da üç şehir bitince. Galeride kilitli kartın portresi soluktur. Koşul dokununca görünür. İlk açılışta bir kez `NewHero` kutlaması.
HeroPicker dörtlü sıralar (yedi kart 4+3; `stack` üçlü, `row` alçak ekran çubuğunda tek sıra), kartta canlı küçük figür (`HeroMini`,
yolcu başına kayık saat `OFFSET`), rol kartta yazmaz (etikette), 1-7 tuşları seçer. İmza bekleme hareketi `stance.ts`
(Lina vals çalar, Teo fotoğraf çeker). Dolap havuzu `CHARACTERS[id].pool` (`poolOf`): Lina Uktun'un, Teo Memo'nun parçalarını görür.
**Misafir yolcular (12 Aralık 2026, kullanıcı: yol haritasındaki her şey).** Defne (Antakya, Amerika'da 3 şehir), Ayaz (Trabzon, Asya'da
3 şehir), Lale (Balat, Türkiye'de 15 şehir): `unlock: { region, n }`, kart metni `REGION_NEED`. İmzalar `kunefe`, `horon`, `resim`.
Defne ve Lale Uktun'un, Ayaz Memo'nun havuzunu görür.

**Vakit (11 Aralık 2026, kullanıcı: "şehir başına gün/gece teması").** Şehir kartının durum şeridinin sonunda üç simgeli küçük seçici
(`components/DaytimePicker.tsx`: Gündüz, Gün Batımı, Gece); seçim şehir başına `save.vakit[id]`. Yalnız görünüş: `renderer.vakit` →
`drawVakitSky` (arka tamponda güneş/ay, göz kırpan yıldızlar) ve `drawVakitTint` (fbuf'tan sonra çarpma örtüsü; karakterler, boss ve
toplananlar üstte kalır, okunur). Fenerler gece parlar (`atmo.light` gece değeri). Fizik, süre, skor değişmez.

**Yolcu seçici `HeroPicker`.** `components/HeroPicker.tsx` yedi yolcuyu gösterir. Kilit koşulu dar ekranda dokununca açılır. Seçili kartta çerçeve ve onay işareti bulunur. `role="radiogroup"` (oklar açık yolcuları gezer, 1–7 konuma göre seçer, Tab seçili karta
durur), altın odak halkası, hedef en az 56 px (alçak ekranda 48), hareketi azalt desteği. Boyutlar: `lg` şehir kartı (geniş ekranda sağ sütunun altı, dar ekranda alt çubuğun üstü; yatay telefonda alt çubukta `sm`),
`sm` mola (`plainRun` onayı aynen: `setPauseHero`), Mağaza, Düello ve Co-op kurulumunda oyuncu başına (`stack`, `tone` oyuncunun rengi). Yeni yolcu seçeneği gerekirse yalnız buraya yaz. İlk açılıştaki "Karakterini Seç"
ekranı biyografili kendi büyük kartlarıyla kalır.

**Sıralama ve profil arayüzü (25 Kasım 2026).** `components/ScoreBoard.tsx`: yedi sekme (Genel, Şehirler, Günlük, Modlar, Speedrun, Koleksiyon, Arkadaşlar; seçili sekme `seksek:board:tab`te hatırlanır), yolcu araması (`q`, adın parçası) ve sayfalama (`lim`, en çok 100) API'de;
satır (`.sb-item`): sıra (ilk üç renkli madalyon), portre (`hero`, `public/portraits`; telefonda gizli), ad + sakin çipler (ikincil değerler, "Lidere +3,2 sn"), sağda büyük ana değer + doluluk çubuğu (süre tablolarında lidere fark çubuğu: lider dolu, görünen en yavaş %15), sağ kenarda `›`. Kürsü (1 Aralık 2026): 2-1-3 hacimli basamaklar (`.lb-step`: madalya renginde ön yüz + açık üst yüz, ışık sol üstten, basamakta büyük rakam), portre çerçevesi madalya renginde, birincide taç + hafif ışıma; açılışta basamaklar 3 → 2 → 1 yükselir, yolcular konar, birincinin üstüne bir kez konfeti (tablo değişince baştan; yalnız transform/opacity, `prefers-reduced-motion: no-preference`). Sıra madalyonu ve boş kürsü ortak: `components/Medallion.tsx` (`Medallion`: ilk üç dolu madalyon + rakam, birincide küçük taç; `EmptyPodium`), dar listede (`compact`, şehir kartı çekmecesi) ilk üç satır madalya şeritli ve gradyanlı, satırlar kademeli kayarak girer, "Sen" satırı halkalı ve bir kez parlar. Kurallar globals.css sonunda `.lb-*` bloğunda.
Satırın ve kürsünün tamamı **yolcu ayrıntısını** açar (ad bir `button`dır: `data-nav`, ok tuşları + Enter; dar listede, `compact`, ad da çekmeceyi açar): `components/PlayerDrawer.tsx`, ekranı değiştirmeden yandan (telefonda alttan) çekmece (portal, `role="dialog"`, odak içinde döner, Esc/Geri/arka plan kapatır, odak satıra döner):
portre + kombin, ad, unvan, atkı, katılım, bağlam şeridi (tablonun adı `Board title`, sıra, ana değer), yol halkası, toplam süre, başarım, seri, altı özet sayı, en iyi dört şehir, vitrin; altta "Profili Aç" (oyunda yeni sekmede), "◌ Hayaletiyle Yarış" (süre sıralı şehir tablosunda) ve ☆ arkadaş.
Veri salt okunur `GET /api/players/profile?name=` (`lib/profileServer.ts` `loadProfile`: `/player/[ad]` sayfasıyla aynı işlev; IP başına saatte 600, `LIMITS.profile`; 20 sn istemci önbelleği; testi `tests/scores.test.ts` "yolcu profili"). Yapışkan "Senin Sıran" şeridi sade (son bakışa göre ▲▼ `seksek:rank:*`, "Kendine Git").
`components/ProfileView.tsx` oyun içi (Defter → Profil, `lib/profile.ts` `profileFromSave`) ve herkese açık `/player/<ad>` sayfasında aynı: kimlik kartı atkı tonunda (`--tint`, `tintOf`; büyük portre, unvan, atkı, katılım, turnuva kürsüleri, yol halkası + çubuk + toplam süre), özet sayılar (`TotalsGrid`, çubuklu), vitrin (`save.pins`, en çok üç başarım; Defter → Başarımlar'da ☆ ile sabitlenir, bulutla gider) ve "Şehir Şehir" tablosu: süzgeç Hepsi / Altın / %100 / Eksik (sayılarıyla), sıralama Plaka / Süre / Sıra, satır plaka · şehir (%100 rozeti) · toplananlar · madalya + süre · sıra; geçilmemiş şehirler tek satırda plaka bulutu. Tablo dar kapta (`@container`, 520 px) iki satırlı düzene geçer; herkese açık sayfada geniş ekranda kendi alanında kayar (kimlik yapışkan). Sunucu sayfası şehir satırlarını skor tablosundan, toplananları bulut kaydından alır.

**Ayarlar ekranı (6 Aralık 2026'da tek panel diline geçti).** `screen === 'controls'`, sayfa kaymaz. Her öbek `SetSection` (`components/ui.tsx`: başlık + tek `.set-panel` kutu)
ve içinde `SetRow` satırları (solda ad + kısa açıklama, sağda denetim); satırlar ince çizgiyle ayrılır, ayrı ayrı kart yok. Ses satırı: açıklama görünürken sürgü alt satırda tam genişlik, alçak ekranda tek satır (ad, sürgü, değer, anahtar).
Denetimler küçük ve aynı boyda (6 Aralık 2026, kullanıcı: "bazı butonlar kocaman"): seçimler panelde bitişik kısa anahtar takımı (`.set-panel [role=group]`), satır düğmesi `.set-btn` (iri `pixel-btn` değil). Geniş ekranda sütunlar eşit biter (`.set-fill`): kısa sütunun bölümleri boş yeri `SetSection grow` (aşağı yukarı satır sayısı) payına göre alır, satırlar ortalanır.
Öbekler: Ses, Oynanış, Ekran ve Dokunmatik, Kolaylıklar, Dil ve Yardım (dil, Oyun İçi Rehber, Uygulama Olarak Kur), Klavye + İki Kişilik (`KeyRemap`/`DuoRemap` `panel`), Dokunmatik ve Oyun Kolu.
1280 px ve üstü geniş ekranda üç sütun (1: Ses, Oynanış, Ekran; 2: Kolaylıklar, Dil ve Yardım; 3: tuşlar ve kol); 900-1279 px'te üç sekme (Oyun, Kolaylıklar, Kontroller); dar ekranda alt alta, panel kayar.
920 px'ten alçak geniş ekranda satır açıklamaları, renk körü önizlemesi ve kol bilgisi, 700 px'ten alçakta tuş notu gizlenir (globals.css `.set-screen`). Yeni ayar eklerken üç boyutta (1280×720, 1512×860, 1024×640) panelin içi de kaymamalı: `ONLY=ayarlar node scripts/audit-menus.cjs` (Kolaylıklar sekmesi `ayarlar-kolay`) + ekran görüntüsü.

**Oyun Hakkında (6 Aralık 2026; yeni düzen 27 Aralık 2026, kullanıcı: "sağ ve soldaki kartlar eşit hizada bitmiyor", "daha görsel animasyonlu olmalı", "altta açılması, scroll etmeye gerek olması").** Ana menüde Hakkında çipi `info` simgeli. `components/About.tsx` + `About.module.css` tek `pixel-panel`: kısa kapak, beş sekme (ok tuşlarıyla gezilir). Kurallar: panel her sekmede aynı boydadır; yan yana kartlar aynı hizada biter; hiçbir seçim aşağıya kart açmaz, seçilen şey zaten ekranda duran sahnede ve metin alanında değişir; hiçbir sekme 360×640'tan 1440×900'e kadar kaymaz (uzun metin gelince punto değil içerik azalır).
- Hikâye: defter kartı + üç bölümlü okuyucu. Rota: defter listesi + harita (`TurkeyMap browse`) ya da dünya şehrinin resmi, altında durak şeridi. Künye: üç satır + yedi yolcu.
- Yolcular: `components/TravellerStage.tsx`; seçilen yolcu memleketinin önünde canlı durur (Selam, Koş, Zıpla, Dans), altta yedi yüz. `/about` sayfası da aynı bileşeni kullanır (`links`).
- Sözlük: `lib/glossary.ts` (20 terim) küçük bir harita ve tuş kaydıdır; `components/MechScene.tsx` onu oyunun kendi fiziği ve çizicisiyle oynatır (`tests/glossary.test.ts`: hiçbir sahnede yolcu ölmez). Sahne değişince simgeler `node scripts/art/glossary.cjs` ile yeniden basılır.
- Denetim: `ONLY=hakkinda` (sekmeler `hakkinda-yolcular` …).

**Harita renkleri** (24 Aralık 2026): biten durak yeşil (`--tm-done`, listedeki onayla aynı), sıradaki altın, eksiksiz (altın madalya + üç hatıra)
mürekkep üstünde altın yıldız (`mapView.ts` `STAR`), rota kiremit. Kırmızı durak hata gibi okunuyordu. Defter haritasında yalnız son iki etap çizilir. Dünya
defterlerinde de süzgeç var (`cityMatches`); süzgece uymayan durak haritada solar. Şehir resimli satır: `.city-quest`, `.city-pick` (listede `<img loading="lazy">`).

**Şehir seçici.** `components/CityPicker.tsx` ortak: arama (ad / plaka, Türkçe harf farkı yok sayılır), zorluk süzgeci, defter sekmesi, son oynananlar
(`lib/recentCities.ts`, yalnız bu tarayıcıda), rekor rozeti, kilitli ve uymayan şehir soluk, ok tuşlarıyla gezinme. Kurallı Koşu / Sinir Bozucu /
Kovalamaca (`RuleSetup`) ve Düello kullanır; yeni kurulum ekranı şehir seçecekse `<select>` değil bunu kullan. Modlar'da "Devam Et" şeridi son açılan modu
hatırlar (`rememberMode`).

**Sürüm notu.** "Yolda Neler Değişti" `components/NewsSheet.tsx`: sekmeli (Yenilikler, defter defter yeni şehirler, Yenilenen), şehirler resimli kart ve
karttan doğrudan oynanır. Yenilikler sekmesi vitrindir (`components/NewsStage.tsx`, 26 Aralık 2026, kullanıcı: "hiç görsel değil … düz metin yerine
görseller katmalıyız"): büyük sahnede oyundan çekilmiş film (bir kez oynar, sonra sıradaki; oyuncu durursa döner), bir cümle, oraya götüren düğme, altta küçük resim şeridi. Düz metin listesi ve
görünür kaydırma çubuğu geri gelmez. Notlar `lib/releaseNotes.ts` RELEASE_NOTES[şehir]: `[başlık, tek cümle, resim, yer]`; her yeni mekanik ayrı nottur
(`sehir:<id>` yeri). Film (28 Aralık 2026, kullanıcı: "görüntü kalitesi çok kötü, çok hızlı, kamera
zayıf; net, daha yavaş, kamera tutarlı"): `scripts/film.ts` içindeki `SCENES`e şehrin sahnesi yazılır, `node scripts/run.mjs scripts/film.ts <şehir> <dizin>
--foy` ile bakılır, `--foy`suz koşu `<şehir>-clip.mp4` (1600×748, 60 kare/sn, H.264, ~1 MB) ve `<şehir>.webp` yazar; ikisi `public/images/news/`e konur.
Sahne elle yazılır (`start` + `keys`): yolcu mekaniği sakin ve açık gösterir; çözücünün yolu çoğu kez mekaniğin üstünden uçar. Tuval büyütülmez, kamera önceden çizilir.
Hız ve en kısa süre bütün filmlerde aynıdır (`SPEED` 0,8, `SHORTEST` 5 sn; 1,0 "çok hızlı", 0,6 "fazla yavaş" bulundu); sahneye özel hız yoktur, sayı değişirse
yirmi film birlikte çekilir. Yolcu kadrajdan çıkmaz. Aynı adla yenilenen film `NewsStage` `TAKE` artırılarak yayınlanır (tarayıcı belleği). Kayıttan sapan film hata verir (yolcu görünmeyen okun üstünde duruyordu).
Hareketli WebP geri gelmez. `sw.js` mp4'e karışmaz: iPhone filmi parça parça ister. Başlık ve cümlenin İngilizcesi `lib/ui.en.ts`'e yazılır.

**Ayarlar ve erişilebilirlik.** Efekt ve müzik ses düzeyi (`sfxVol`, `musicVol`), Ekran Sarsıntısı (`shake`; tanımsızsa
kapalı: 25 Kasım 2026 kullanıcı kararı, göz yormasın; çizimde `renderer.shakeScale`), Ara Süreler (`splits`; rekor koşunun bayrak
süreleri `splitTimes`, harita sürümüyle), Rahat Mod hızı (`relaxedSpeed` %60-90), tuş atama (`keys`; Esc, P, R sabit).
Oyun kolu titreşimi `haptic()` içinde (`vibrationActuator`). **Kolaylıklar** (Ayarlar → Kolaylıklar, cihaz ayarı: buluta gitmez, fizik değişmez): hayalet görünürlüğü (`ghostAlpha`), kamera yakınlığı (`camZoom` → `renderer.userZoom`), sarsıntı şiddeti (`shakePower`), titreşim yoğunluğu (`hapticPower` → `setHapticScale`), Dash Göstergesi (`dashMeter`), Basılı Tut Zıplama (`holdJump`: yalnız girdi, yere inişte `jumpPressed`), Büyük Yazı (`bigText`, panel `zoom`). **Renk körü paleti** (Ayarlar → Kolaylıklar, `save.colorBlind`: yok / kırmızı-yeşil / mavi-sarı; cihaz ayarı, yalnız çizim): `game/colorBlind.ts` `cbc(hex)` kritik renkleri (diken, tehlike, düşman halesi, A/B blok ve plaka, nefes ve boss süre uyarıları, ok tuzağı) Okabe-Ito tabanlı güvenli renge çevirir, mod kapalıyken tek karşılaştırma; süzgeç ya da katman yok. Renge ikinci işaret: blokta daire (A) / üçgen (B), öldüren suda çizgili yüzey, diken ucunda açık nokta, kalın düşman halesi, madalya rozetinde 1-2-3 (`.cb-mark`); arayüz `:root[data-cb]` CSS değişkenleri. Önizleme `components/CbPreview.tsx`. Yeni kritik renk eklersen `cbc` ile sar, tabloya yaz ve `tests/colorBlind.test.ts` çiftine ekle (Machado simülasyonunda ΔE ≥ 30). `CB=kirmizi-yesil node scripts/verify-perf.cjs` ile ölç. Tuş ipuçları ve rehber atanan tuşu gösterir.

## Mobil ve masaüstü

- `CityTrail` haritadaki bayrakların konumunu ve molada geçilenleri gösterir. Özel parkurda ana şehrin bayraklarını gösterme.
- `HeroPicker` içindeki küçük kartların yararlanabildiği genişliği konteyner belirler. Dar seçimde kilide dokununca açılma koşulu okunabilmeli.
- Küçük ekranda mola düğmesini, uzun şehir adını, süreyi ve görev metnini birlikte denetle. Dokunma alanı ve çizimin çapı farklı olabilir.
- Ekran taraması ve örnek kayıtlar için [ekran turu](../skills/ekran-turu/SKILL.md).

## Öğrenilmiş kurallar

- **Kayan sekme sırası taşırır (4 Aralık 2026, Mağaza).** Tek satırda yatay kayan sekme ya da çip sırası bir flex/grid sütununun içindeyse
  o sütuna `min-w-0` ver: yoksa sütun içeriğin doğal genişliğine açılır ve dar ekranda bütün panel taşar. `audit-menus` bunu yakalar.
- **Arayüz paleti.** Ortak renkler ve yüzeyler `app/globals.css` içinde. Ana eylem altın, seçim turkuaz, ikincil gezinme açık mavi,
  veri kaybı ve hata mercan. Her durumda metin veya simge de kullan. `pixel-btn primary` koyu metin taşır. `danger confirm`
  yalnız kayıp onayında kullanılır. Düğmenin alt öğesine sabit beyaz yazma.
- **Harita bir yol defteri sayfasıdır.** Kullanıcının tercihi eski haritanın doğal kâğıdı, toprak ve yeşil tonları, açık su,
  koyu mürekkep, kiremit rota ve sarı sıradaki durak. Mavi arayüz paletini coğrafyaya taşıma. `.tmap, .eu-map` değişkenleri
  `app/globals.css` içinde. Her durak ulaşılabilir kalır. Seçili şehrin adına yer açmak için önce süsü ve ikincil adları azalt.
  Altlıklar `public/atlas` içinde yereldir. Kaynaklar ve üretim komutları `scripts/art/atlas.mjs` dosyasında.
  Dünya defterlerinin zemini (`AtlasArt.tsx` `BookTerrain`, 13 Aralık 2026, kullanıcı: "haritaları da iyileştirelim"): açık denizden
  kıyıya açılan dairesel su degradesi, eski haritaların iki ince kıyı dalgası (mürekkep çizgisi + denizle silinen bant, degrade kullanıcı
  alanında olduğu için iz bırakmaz), kıyı ışığı, kabartma `multiply` .5, karanın iç kıyı gölgesi, gölgeli tepecikler (ışık sol üstten).
  **Defter haritası yakınlaşır (22 Aralık 2026, kullanıcı: "haritayı da iyileştirelim").** Hesap `components/mapView.ts`'te (saf, `tests/mapView.test.ts`):
  kadraj bütün durakları gösterir, + / − düğmesi, tekerlek ve iki parmak 4 kata dek yakınlaştırır, yakındayken harita sürüklenir. İşaret, yazı ve
  çizgi ekranda sabit boydadır (`u`); adlar çakışmadan yerleşir, sığmayan ad yakınlaşınca ya da seçilince açılır: elle etiket yönü yazılmaz.
  Rotanın yalnız son 4 etabı ve sıradaki 2 bacağı belirgindir, kilitli durak küçük mühürdür. Karanın kesildiği kenar denize erir (`mist`); kutu
  haritadan genişse fazlalık açık denize düşer (`slack`), düğmeler şehirsiz köşede durur (`corner`): yeni defter bu ikisini de yazar.
  **Katmanlar (29 Aralık 2026, kullanıcı: "yıldızların üstünden geçince ekran gidip geliyor").** `RouteMap.tsx` alttan üste: zemin (`Ground`, harita oynarken yalnız kaydırılır,
  durunca bir kez basılır) · bulutlar · duraklar (`Pin`, `memo`) · taşıt (`Traveller`, Web Animations) · kartpostal. **Durakların DOM sırası seçime göre değişmez:** sıralanınca belirme animasyonu
  hepsinde baştan oynuyordu; seçili durak üstteki ayrı damgadır. Ad yerleşimi üstüne gelinen durağa bakmaz, fare 45 ms durmadan seçim değişmez. SVG içinde sürekli dönen animasyon ekleme.
  Menü arkası `MenuScene` (`ui.tsx`, `PAINTED` Game.tsx): yeni menü ekranı bu kümeye eklenir; oyun döngüsü orada dinlenir. İlerleme halkasında en çok 12 işaret (`ringOf`). Yelkenliler `ships`: açık denizde, addan uzak.
  Kâğıt kararması SVG'de değil kutunun kenarında (`Atlas.module.css` `.map::after`): harita oranı kutudan farklıyken sınırda çizgi bırakmaz.
  Her defterde deniz adları (`labels`, `t()` + `ui.en.ts`) ve pusula gülü (`compass`) olur; yerini koyduktan sonra ekran görüntüsünde
  yazının denizde kaldığına bak. Türkiye haritasında kilitli durak boş halka değil, ortası mürekkep noktalı küçük mühürdür (lejantta da).
- **Üye ol / giriş yap (30 Aralık 2026, kullanıcı: "çok daha premium ve iyi").** Solda canlı yolcu belgesi (`Passport.tsx`): yazılan ad belgeye geçer, ad boşta çıkınca "Uygun" mührü vurulur, altta biten
  şehirlerin pulları, boş yerde sıradaki şehirler soluk durur. Sağda `AuthForm`: alanın içinde durum işareti ve göz, şifre dolarken altı çentik. Ana düğme hiç sönük durmaz; eksik varsa o alana gider ve
  ne istediğini söyler. Alınmış ad "Bu Benim, Giriş Yap" önerir. 342 px boyda en kalabalık durum (ad alınmış + şifre yazılı) da sığar: yeni satır eklemeden önce onu ölç.
- **Yazı dili.** Başlıklar Rubik, gövde Figtree (5 Aralık 2026: Grandstander'ın zıplayan harfleri "büyüklü küçüklü, tam okunmuyor"
  dendiği için bırakıldı; Fredoka'da İ, Ş, Ğ yok, Baloo 2'nin satırı çok yüksek) (`app/layout.tsx` `--font-title` / `--font-body`; tuvalde
  `render.ts` popFont / textFont; kartpostalda `assets/fonts/*.ttf`). Piksel font kullanılmaz: küçük boyda yoruyor,
  2/5/8 karışıyordu. Yeni bir yazı ailesi denersen Türkçe harflere (İ ı Ğ Ş) ve rakamlara (süre, plaka, skor) bak.
  Tailwind'de `font-display` başlık, `font-mono` gövdedir (adı tarihsel; eş aralıklı değil).
- Kullanıcı adı çekim eki almaz ("Ahmet’te" / "Uktun’da" ünlü uyumu tutmaz): "Sıra Sende, {name}" gibi kur.
- Ölçüm ve görsel betikleri `?debug` ile açar: güncelleme notu o zaman çıkmaz (ekranı kapatıp tıklamaları yutmasın).
- Satır kırma: başlık ve düğmeler `text-wrap: balance`, paragraflar `pretty` (globals.css); bölünmemesi gereken kısa
  parçaya `.nowrap`.
- **Ana menü defterlerle açılır (11 Aralık 2026, kullanıcı: "üstte Türkiye ve Avrupa Defteri, altında Skorlar ve Modlar").** `TitleMenu`
  tam ekran resimli kapağın üzerinde açık şehirleri `RouteStops` ile seçtirir. Yedi duraklık sıra, oklar, Home ve End oyun sırasını izler.
  `BookCard` bölgenin `BookArt` çizimini ve ilerlemeyi gösterir. Altta Modlar ve Skorlar vardır. Türkiye kartı şehirler ekranını, öbürleri `openBook(id)` ile defter ekranını açar
  (üçü de haritalı `BookMap`); yalnız şehri olan defter (`WORLD_BOOKS`, `levels.length`) görünür. Kartın erişilebilir
  adı "Türkiye Defteri: …" olduğundan `audit-menus` adımında Yol Defteri `'^Defter'` (baştan eşleşme), şehirler `'Türkiye Defteri'` yazılır.
- **Kapakta bilet ve damgalı rota (14 Aralık 2026, kullanıcı: "çok yapay zekâ gibi duruyor", "gerçek bir tasarımcı yapmış gibi olsun").**
  Eski parlak degrade düğme ve harf aralıklı büyük başlık kalktı. Şehir seçimi `.journal` sayfasıdır: bilet koçanı (`.ticket`: italik serif üst
  yazı, serif şehir adı, lakap + altın "Devam Et/Oyna" hapı, delikli kesik çizginin ardında plaka posta damgası `.postmark`) ve kesik yolda
  damgalar (`RouteStops`: biten altın çift halka ve hafif eğik, seçili dolu altın, kilitli noktalı). Krem kâğıt denendi, "başka ekran gibi"
  durdu: sayfa menünün lacivert yüzeyi ve altın mürekkebiyle çizilir. Alt menü düz yüzeydir (degrade cam yok). Defter kartları (Türkiye,
  Avrupa…) kullanıcı beğendiği için aynen kalır. Ekran asla kaymaz: `ONLY=ana-menu` altı boyutta 0 px.
- **Terastaki yolcu oyunun kendi vektör çizimidir (14 Aralık 2026, kullanıcı: "sağdaki portre insanı çok yapay zekâ duruyor").** `Lookout`
  `HeroMini` tuvalini (kombin ve atkıyla, nefes, imza hareketi) taşın üstüne koyar. `tricks` açık: figür boyalı figürün 0,64'ü boyunda
  ama tuval 1,4 kat boy ve 0,66 oranında geniş (takla dönerken kenara değmez); alttaki ayak payı `translate` ile ayak altına. Döngüde bir
  kez yolcu kendi hamlesini yapar (`heroMoves.trickInto`; kullanıcı: "Lina'nın taklası çok havalı"): Lina öne takla, Teo omuz hamlesi,
  Ayaz horon sekmesi, öbürleri neşeli zıplayış; Defne baharat, Lale boya, Ayaz yay izi bırakır. Hareketi azalt açıkken yok. Kapakta manzara hep şehrin resmidir, resmi yoksa İstanbul: yolcunun boyalı
  kapak resmi (`resimler/<yolcu>.webp`) ana sayfada kullanılmaz. Teras resmi önbellekten bağlanmadan yüklenirse `onLoad` kaçar: `complete` da bakılır.
- **Kapak ölçülü büyür (14 Aralık 2026, kullanıcı: "ana sayfa çok kocaman hissettiriyor").** `.title-panel` `--title-scale` en çok 1,16
  (eskiden 2,4: 2000 px ekranda panel yüksekliğin %94'üydü), taban 1600 px genişlik / 1060 px yükseklik; logo `clamp(60px, 4.8vw, 84px)`.
- **Bilet bütün defterleri izler (14 Aralık 2026, kullanıcı: "serbest gezide sadece Türkiye illeri gelmesin").** `resumeFor(save, gün)`
  (`lib/storage.ts`, `ALL_LEVELS` sırası): önce Türkiye'de kaldığı ya da oynamadığı il, sonra defterlerde açık ama oynanmamış ilk şehir
  (`nextAbroad`), her şey bitince güne göre rastgele şehir (`roamCity`, gün boyu aynı) ve bilet "Serbest Gezi" yazar; o gün meydan okuma
  bekliyorsa bilet onu önerir ("Bugünün Meydan Okuması", Modlar'a götürür). Damgada yurt dışında ülke kodu ve defter şeridi.
- **Kapak derinlikli ve canlıdır (14 Aralık 2026, kullanıcı: ana sayfadaki karakter ve giriş iyileşsin).** İnce imleçli cihazda
  `TitleMenu` imlecin konumunu sahneye `--px/--py` (-1..1) olarak yazar (rAF'ta bir kez); manzara (`postcard-drift`) az ve ters, teras ve
  yolcu (`cover-outlook`) çok ve aynı yöne kayar (CSS `translate`, `transform` animasyonlarıyla çakışmaz). Yolcu ayaklarından nefes alır
  ve atkısıyla canlıdır (çizimin kendisi). Hepsi `prefers-reduced-motion: no-preference` içinde.
- **Defter ekranı telefonda sayfayı kaydırmaz (Avrupa, Amerika, Asya).** Panel ekran boyunu geçmez; dikeyde harita üstte sabit, şehir
  kartları kendi alanında kayar; yatay telefonda harita solda, tek sütun liste sağda durur (22 Aralık 2026; `ONLY=defteri`). Boyu eninden uzun harita (Amerika)
  geniş ekranda solda sabit boyda durur, not ve kartlar sağda (`BookMap.tsx` `portrait`).
- **Çıkış ve Mağaza ilk bakışta bulunur (11 Aralık 2026, kullanıcı).** Oyun içi HUD'daki Mola düğmesi geniş ekranda "❚❚ Menü"
  yazar. Mola'da "Devam Et"in yanında altın çerçeveli "⌂ Ana Menü" (M), ikisi eşit genişlikte; eylem ızgarası Checkpoint, Baştan Başla, Şehirler,
  Mağaza (D; koşu kaybolur onayıyla). Ana menüde Defter’in yanında Mağaza kendi altın kutucuğundadır (yolcu Mağaza'da da
  seçilir); Mağaza'nın Geri'si açıldığı yere döner (`shopBackRef`: ana menü ya da karakter ekranı).
- **Tuşlar ve eylemler resimli (11 Aralık 2026, kullanıcı: tuş ipuçları ve menü ayrıntıları çok daha görsel olsun).** `HudBits.tsx`
  `Key` basılabilir 3B tuştur (açık üst yüz, kalın alt kenar; ok tuşları çizilmiş ok, boşluk altında ⎵; `tone="gold"` dash),
  `ActionIcon` yürü/zıpla/dash/mola resmi. Oyun içi tuş ipuçları (`KeyHints`) tek ince hap şerittir (küçük resim + küçük tuş + ad, araları
  ince çizgi; dash hazırken yıldız dolar, değilse soluk ve kesik halka). Göz yormasın diye hep görünmez (11 Aralık 2026, kullanıcı): yalnız
  koşunun ilk 5 saniyesinde ve oyuncu 4 saniye durunca kayarak gelir, hareket edince söner (`HudState.hints`); arada yarı saydamlık yok. Mola düğmelerinin simgesi `MenuIcon` (renkli rozet:
  bayrak, yeniden başla, harita, çarşı tezgâhı, ev); menülerde harf ya da imleç işareti (⚑ ⌖ ◆) simge olarak kullanılmaz.
  `.key-cap` (menü tuş rozeti) de küçük 3B tuştur.
- **Geri düğmesi** `pixel-btn back-btn` + `data-back`: açık mavi, en az 44 px, klavyeli cihazda "Esc" ipucu; menülerde Esc
  ekrandaki son görünen `data-back` düğmesine basar (Game.tsx; oyun, mola, fotoğraf, Co-op, yarışta Esc moladır).
  Yeni ekranın Geri düğmesine ikisini de ver. Alt gezinme (← Ayarlar, ← Mola) yalnız `back-btn`.
- **Menülerde sayfa kaymaz, panelden taşma olmaz.** Her ekran masaüstünde (1280×720, 1512×860), ara boyda (1024×640: 900-1023 piksel
  genişlik "wide" sayılır ama `lg` değildir; Modlar orada iki sütun) ve telefonda (dikey 390×664, yatay 750×342) tek bakışta sığar;
  hiçbir düğme, rozet ya da yazı panelin yan kenarından taşmaz (denetim bunu da ölçer, kayan kabın içi sayılmaz). Rozet ada sığmıyorsa
  köşede etiket olur (`.tile-badge`); kapak her boyutta görünür ve panel ekranın yan kenarından taşmaz; 700 pikselden alçak geniş ekranda ikincil bilgi gizlenir (`wide:[@media(max-height:700px)]:hidden`). Uzun liste (şehirler, defter, skor, bölüm sonu) panelin içinde kendi alanında kayar; panel ekran boyunu geçmez.
  [Ekran turundaki](../skills/ekran-turu/SKILL.md) altı boyutu denetle. Yeni ekranı `scripts/audit-menus.cjs` içindeki `SCREENS` listesine ekle.
  Düzen değişkenleri `app/globals.css`te: `wide` (geniş ve yüksek), `short` (alçak, yatay telefon), `side` (ikisinde de yan yana).

**Oyundan dışarı yönlendirme yok (1 Aralık 2026, kullanıcı).** Her iş oyun menüsünden yapılır: Bölüm Düzenleyici ve Topluluk Haritaları `Game.tsx` ekranlarıdır (`editor`, `community`; `next/dynamic`), bileşenler `InGameNavContext` (`components/InGameNav.tsx`) varken bağlantı yerine onu çağırır; profil için sayfa bağlantısı değil `ProfileLink` (bağlantıyı panoya kopyalar). `/editor`, `/maps`, `/player` sayfaları dışarıdan gelen bağlantılar için kalır. Şehirler ekranının özet sayıları (`CityStats`) süzgeç düğmesidir; seçilince `FilterHint` neyin eksik olduğunu ve nasıl tamamlanacağını söyler. Günlük sıralamada gün seçici: tarih + Bugün/Dün, son `DAY_BACK` (30) gün (`dayLabel`).

## Dokununca cevap (30 Aralık 2026, kullanıcı: "ux açısından çok daha iyi hale getirelim")

Taze oyuncu turunda çıkan sürtünmelerin kuralı; yeni ekran da bunlara uyar.

- **Ölü dokunuş yok.** Kilitli satır nasıl açılacağını yazar (`aria-disabled`, `lockedTap`), yetmeyen fiyat ve cüzdan "Parça Nasıl Kazanılır"ı açar
  (`Shop.tsx` `HowToEarn`). `disabled` yalnız gerçekten söylenecek bir şey yoksa.
- **Geri geldiğin yere döner, kaldığın satıra.** Kaydırma `lib/keepScroll.ts` (`ref={keepScroll('ad')}`; ana menüde `forgetScroll`). Görevlerden açılan
  ekran `backFrom(...)`, Skor Tablosu `scoresFrom` ile döner. "Yolculuğa Başla"dan açılan ad ekranı şehre götürür (`onWayRef`).
- **Görev satırı yapılacağı ekranı açar** (`taskPlace`, `lib/quests.ts`; testi her görev için ister). Kilitli mod yerine onu açan ekran gelir.
- **Kayan alanın altı soluklaşır** (`.overlay-scroll`, `.more-below`): devamı olduğu görülür, sonuna gelince solma kalkar.
- **Durum adıyla yazılır.** Yarım koşu listede ve kartta "Yarım · 1/7"; oynanmamış şehir "Eksik Hatıra" sayılmaz; Mola'da Checkpoint bir düşüş yazdığını söyler.
- **Tek hakkın kuralı oynamadan önce tam okunur** (Modlar'daki Günlük kartı). Hiç şehir bitirmemiş oyuncuya bu kart altın düğmeyle itilmez.
- **Saydamlaşan düğme** (`game/touchCover.ts`): DASH, ZIPLA ve joystick'in arkasında diken, düşman, ok, hatıra, saatli ya da hafızalı taş (`WATCH`), düzenek, dövüşte boss ya da kalkanın plakası varken dolgu ve yazı çekilir, çember kalır; basılı düğme eski hâline döner, basılı joystick'in yalnız dolgusu çekilir. İpucu kartı açıkken bayrakta yalnız "Checkpoint" yazar, süs sözü çıkmaz.
  Telefonda üst kart, Dans ve Menü de çekilir ama yalnız bulmaca taşı ya da çözülmemiş çan panosu altındayken (`cardCovers`): diken ve düşman titretmez.
- **Düğmeleri Yerleştir** (`lib/touchPlace.ts`, `components/TouchPlace.tsx`): ZIPLA ve DASH'in yeri ve boyu ekran oranıyla, dik ve yatay ayrı, cihazda saklanır.
  Düğmenin yüzü tek yerdedir (`ButtonFace`).

## Oyun içi HUD ve dokunmatik düğmeler (5 Aralık 2026, kullanıcı)

- **İlk karşılaşma kartı (21 Aralık 2026, kullanıcı: "ilk gördüğümüz yerlerde anlatmalı, mesela ışın çıkınca; bossdaki butonları da anlatmak lazım").**
  Bir mekaniğe ilk kez yaklaşınca (11 karo; kadraja uzaktan girmesi yetmez) ya da bir boss hamlesi ilk kez başlayınca HUD'un altında kısa kart çıkar: "Yeni Mekanik · Işık Huzmesi" /
  "Boss Hamlesi · Kalkan" ve tek cümle ne yapılacağı (`game/tips.ts`: `MECH_TIPS` karo karakterinden, `BOSS_TIPS` her `BossMove` için; TR + EN
  aynı kayıtta). Oyun durmaz; kart 4,5-7,5 sn kalır (`tipMs`), aynı anda tek kart, boss'un üç adımlı koçunun (`coach`) yerine geçer. Her kart oyuncu
  başına bir kez: kayıtta `tips` (buluta gider, birleşimi bileşim, `cleanTips` bilinmeyeni atar). Yeni mekanik ya da boss hamlesi eklenince
  kartını da yaz (`tests/tips.test.ts` her kartın bir haritada karşılığı olmasını ve TR/EN'i bekler).
  Kart yatay ekranda sol üstte, dikeyde ortadadır; yer değiştirmez. Yolcu arkasına girerse soluklaşır (`tipCovers`), tavanda koşarken
  aşağıdadır. Kart varken akış rozeti gizlenir. Tabela ya da insan konuşurken kart çekilir (dikeyde tabelanın başlığını örtüyordu); boss uyanınca
  yoldan kalan kart kapanır, boss'un hamle kartı beklemez. Kart sözü tek şehre bağlanmaz: aynı mekanik başka şehirde başka nesnedir ("Esnek Dal").
- **Bayrak sözü yerinde ve bir kez (23 Aralık 2026).** `flagMoment` şehrin cümlelerini bayraklara parça sırasıyla yayar; aradaki bayrak yalnız
  "Checkpoint" der. Cümleleri parça sırasıyla yaz; yeni liste ya da `index % uzunluk` kullanma, söz başka semtte yinelenir.
- **Şehir adının altında gerçek bilgi (27 Aralık 2026, kullanıcı).** Oyun göstergesinde `game/cityFacts.ts` cümlesi yazar: kaynaktan doğrulanmış, kısa, TR ve EN.
  Yeni şehir kendi satırını getirir (`tests/cityFacts.test.ts`). Başlıktaki şehir şeridinde uzun ad küçülmez, kart ada göre yer açar.
- **Dans tuşu (23 Aralık 2026, kullanıcı).** HUD'da küçük düğme, klavyede M: yalnız yerde dururken başlar, her basışta başka dans, dans müziği
  çalar, yolcu kıpırdayınca biter (`pressDance`, `danceTheme`). Azaltılmış harekette düğme görünmez.
- **Tabela kutusu gidilecek yolu örtmez.** Üstte yer yoksa kutu önce yolcunun arkasına (sola), sığmazsa sağa açılır (`render.ts` `placeBubble`, `tests/bubble.test.ts`).
- **Üst çubuğun arkasında oyun bilgisi kalmaz.** Spor tabelası kamera aşağıdayken en çok 3 karo iner (`sportDraw.ts` `drawBoard`).
- **Yatay telefonda mankenin önü boş kalır.** Mağaza sahnesinin düğmeleri sağ kenarda alt altadır.
- **Tuş işareti (22 Aralık 2026, kullanıcı: "üst oka üst üste basılınca geçileceği ilk karşılaşmada anlaşılsın; böyle ux detayları da ekleyelim").**
  Kart mekaniği anlatır, işaret tam o an basılacak tuşu gösterir: yolcunun başının üstünde oyuncunun kendi tuşu (dokunmatikte ok; ilgili
  düğme de parlar), ritmi (bir kez, üst üste, basılı) ve "bekle"de kalan süre halkası. Saf mantık `game/coach.ts` (`Coach.step`,
  `tests/coach.test.ts`), çizim `render.ts` `drawCoach`. Oyuncu hareketi başarınca `save.tips`'e `do:<id>` yazılır, bir daha çıkmaz.
  Co-op'ta, öğreticide ve İpuçları kapalıyken görünmez; kısa ekranda kart açıkken ayağının altına iner. Bir tuşla kullanılan yeni
  mekaniğe işaretini de ekle.
- **Bekleyerek açılmayan kapı bunu söyler** (29 Aralık 2026, kullanıcı: "bunların nasıl açıldığı anlaşılmıyor"). Oyuncunun ilk refleksi kapının önünde beklemektir;
  beklemek işe yaramıyorsa (Bern, saat sütunlarının arası) tuş işareti yapılacak hareketi söyler (`clock`: "Yerinde Zıpla, Kapı Açılsın" → "Kapı Açık, Geç") ve
  kapının üstünde onu işleten şeyin aynısı görünür (`mechDraw.ts` `clockFace`: sütundaki saatin kadranı, sütunla birlikte durur). Yeni kapı mekaniğinde ikisi de düşünülür.
- **Oyunda olmayan hareketi ima eden işaret çizme (22 Aralık 2026, kullanıcı).** Kıskaç'ın yüksek perdesindeki aşağı ok "eğil" sanıldı;
  oyunda eğilme yok. Zıplanmayacak yerde üstü çizili yukarı ok ve geçilecek boşluğun çerçevesi çizilir (`curtainAt`).
- **Takılana ipucu (21 Aralık 2026).** Aynı bayraktan art arda 5. ve 10. düşüşte aynı kartta "Bir İpucu" çıkar: düşüşün nedenine göre bir söz
  ve varsa en yakın önceki tabelanın ilgili cümlesi ("Tabelada: …"). Saf mantık `lib/stuckHint.ts` (`noteFall`, `fallCause`, `signLine`;
  `tests/stuckHint.test.ts`); on altıncıda düz koşuda Rahat Mod hatırlatılır; yeni bayrak ya da yeni koşu sayacı sıfırlar, Co-op'ta eşin düşüşü sayılmaz, skora dokunmaz. Ayarlar > İpuçları
  (`save.keyHints`) kapatır. Düşüren yeni mekanik eklenince `FALL_MECHS`e kart kimliğini, tabelada aranacak sözü `WORDS`e yaz.

- **Telefonda HUD sade.** Hep görünen şey çok yer kaplamaz: dar (`max-width: 639px`) ya da alçak (`max-height: 500px`, yatay
  telefon) ekranda kartlar 32 px'lik ince, yarı saydam şerittir; portre ve zorluk gizlenir (`.hud-extra`), plaka + şehir adı (tek satır,
  kullanıcı isteği) + hatıra + düşüş + süre kalır. Mola düğmesi 32 px görünür, dokunma alanı 44 px (`::after`). HUD'a yeni bir şey eklersen telefonda
  gerçekten gerekli mi diye sor; değilse `hud-extra` ver.
- **Büyük ekranda HUD büyür.** 1700×900 üstünde `zoom: 1.3`, 2300×1200 üstünde 1.7, 3200×1700 üstünde 2.3 (`.hud-root`).
- **Bu kurallar `@layer components` dışında durur** (`globals.css`, `.rise` azaltılmış hareket kuralının üstü): katman içinde
  yazılırsa Tailwind yardımcıları (`h-11`, `sm:h-[52px]`, `min-[400px]:block`) onları ezer ve hiçbir şey değişmemiş görünür.
- **Dokunmatik düğmeler** (`TouchControls.tsx`) yarı saydam camdır (ışık sol üstten), dinlenen joystick siliktir; basış hem
  görünür (halka) hem hissedilir (`haptic(6)`, Ayarlar'daki titreşim yoğunluğuna uyar). Boyutlar ve dokunma bölgeleri değişmedi.
- Bakmak için: `node scripts/preview.cjs <şehir> arrival out.png --telefon` ve `--dikey`.

## Dikey telefonda menüler (5 Aralık 2026, kullanıcı: "alanı iyi kullanmıyor, dikeyde uzun uzun yazılar")

- `globals.css` "Dikey telefonda menüler" bloğu (`max-width: 639px` ve `min-height: 501px`, katman dışında): Overlay'in yan
  payı 8 px, panelin 12 px; `text-3xl` başlık 26 px; Geri düğmesi 40 px.
- Başlığın altındaki açıklama cümlesi dikey telefonda gizlenir (`SetupHead` notu, Karakterini Seç); mod kartı açıklaması tek
  satır (`max-sm:line-clamp-1`). Yeni bir kurulum ekranında açıklamayı `SetupHead`'e ver, kendi `<p>`'ni yazma.
- Profil toplamları dikeyde üç sütunlu tek satırlık hücredir ve kısa ad gösterir (`TotalsGrid`: Pul, Nazar, Altın;
  `.pf-tot-short`). Altı dar sütunda uzun adlar kesiliyordu.
- `SIZE=dikey,yatay` ile telefondan başlat. `ONLY` virgülle ayrılmış adları kabul eder. Başına `=` koyarsan yalnız tam adı seçer.

## Yan yana, iç içe değil (5 Aralık 2026, kullanıcı: "yer varken alt satıra gelmek yerine yanına yazmak daha mantıklı")

Menüler sakin, kompakt ve okunaklı olsun: kısa bilgi, yer varken adın **yanına** yazılır, alt satıra yalnız sığmayınca iner
(`flex flex-wrap items-center gap-x-2`; alt alta sabit iki satır değil). Aynı bilgi bir ekranda iki kez durmaz.

- Profil kimlik kartı: ad ve unvan rozeti yan yana; Yol Defteri'nin başlığındaki unvan rozeti Profil sekmesinde gizli (kartta var).
- Sıralama satırı (`Board`, `CityScores`): ad, "Sen" ve küçük bilgi çipleri (düşüş, hatıra, koşu) aynı satırda; dar sütunda çipler alta iner.
- `SectionTitle`: başlık hiç bölünmez (`whitespace-nowrap`), yer daralınca yanındaki not kısalır.
- "Senin Sıran" şeridi dar telefonda (≤440 px) tek satır: Kendine Git düğmesi yalnız ok, yazısı ekran okuyucuda.
- Kural kartı olan sekmede (Günlük, Etkinlik, Kum Saati) telefonda kartın altındaki açıklama gizli; öbür tabloların açıklaması en çok iki satır.
- Bölge Kupası kartında "Bölge Kupası" üst yazısı yok (ekranın başlığı zaten o); Mücadeleler kademe sekmeleri dar telefonda simgesiz, ad tam.
- Kart görünümündeki anahtar (`CardToggles`) içine ek denetim alacaksa (Rahat Mod hızı gibi) sarmalayıcı sütun olur ve anahtar
  `h-auto`: yoksa `h-full` anahtar hücreyi doldurur, ek denetim alttaki bölüme taşar.
- Co-op kurulumunun iki sütunlu ızgarası `wide:min-h-fit`: içeriğinden kısa olamaz (eskiden Arena ve zorluk Kurallar'ın üstüne biniyordu).
- Ana menü kutucukları (`TitleMenu` `Tile`): her kutucuğun simgesi kendi renginde (`hue` → `--tone`); rozet ("Yeni", "◆ 40" parça)
  adın yanında hap etiket (`.tile-badge`), kutucuğun kenarına binmez; bekleyen iş noktası iç köşede nabız atar, dışarı taşmaz.
- Skor Tablosu şehir şeridi: çipte plaka ve ad yan yana tek satır (üst üste dururken Ç, İ, Ş'nin işaretleri plakaya değiyordu).
- Gereksiz kaydırma yok (5 Aralık 2026, kullanıcı: "eğer tam oturuyorsa öyle otursun"): yalnız gerçekten uzun liste kendi alanında
  kayar; sabit yükseklik verip içeriği sığan kutuya kaydırma çubuğu açma.
- Gözle tarama: `PORT=3100 SIZE=masaustu,dikey node scripts/audit-menus.cjs --goster <klasör>`, sonra föy yapıp her ekrana bak;
  taşma denetimi yalnız kaymayı yakalar, iç içe binmeyi ve gereksiz alt satırı yakalamaz.

### Üç noktayla kesme yok (5 Aralık 2026, kullanıcı: "hiçbir şey öyle bölünmesin 3 noktayla eğer yanında boşluk varsa")

- Şehir adı hiç kesilmez: dar hücrede (`CityPicker`, Albüm, haber çipleri) `fitName(ad)` uzun adın yazısını küçültür
  (dokuz harften sonra orantılı, en az 0,75 em); `truncate` yalnız en dış güvenlik kabı olarak kalır, `title` tam adı taşır.
- Durum satırları, mod açıklamaları ve tablo satırları kesilmez, gerekirse ikinci satıra iner; telefonda satırı üçe dörde
  böldüren şeyi kaldır (simge, uzun etiket) ya da kısa etiket ver (`pf-tot-short`), yazıyı kesme.
- `audit-menus.cjs` her ekranda üç noktayla kesilen öğeleri "kesik" diye listeler (başarısız saymaz); listeye bak: yer varken
  kesilen her şey düzeltilir. `sr-only` öğeler yanlış alarmdır.

## Mola paneli (11 Aralık 2026, kullanıcı: "daha güzel premium bir menü", "sağdaki menüde boşluk durmasın")

- **Odak gidince Mola (21 Aralık 2026, kullanıcı: "sekme değişince de oyun duraklatma menüsüne geçsin").** Sekme gizlenince (`visibilitychange`), uygulama
  arka plana geçince ya da pencere odağını kaybedince (`blur`, alt-tab) koşu Mola'ya geçer, basılı tuşlar bırakılır (`Game.tsx` `away`); Mola'dan dönüşün 3-2-1 sayımı
  sürüyorsa durur, oyuncu dönünce Devam Et'e kendisi basar. Co-op ve Yan Yana Yarış da kendi molasına geçer (`Coop.tsx`, `Race.tsx` `blur`/`hide`).

- Panel `.mola` sınıfı taşır; görünüş `globals.css` sonundaki `.mola` bloğunda (katman dışı): öbekler `.mola-card` (14 px köşe, koyu cam
  yüzey, 1 px tonlu kenar, üstte ince parıltı), düğmeler yuvarlak ve yumuşak gölgeli, Ana Menü `.mola-home` (altın ton), sıkı ayar
  kutucuğu `.ctog` (açıkken altın kenar), anahtar hap biçiminde. Sert 2 px çerçeve (`border-2 border-line`) Mola'da kullanılmaz.
  Blur ve büyük gölge yok (oyunun üstünde açılır). Yeni öbek eklersen `mola-card` ver.
- **Tek palet (14 Aralık 2026, kullanıcı: "mavi üstüne yeşil hiç olmamış", "gerçek bir tasarımcı gibi ele al"):** lacivert yüzey, krem
  yazı, tek vurgu altın. Açık ayarın kutucuğu boyanmaz (yalnız ince altın kenar; durumu anahtar söyler), anahtar altın ray + krem topuz,
  seçili Grafikler ve sürgü altın, `MenuIcon` rozetleri tek aile (lacivert rozet, altın çizim; Ana Menü sıcak kahve), bölüm başlıklarının
  elmasları altın, Devam Et'in odak halkası ince ve sıcak. Mola'ya turkuaz ya da gökkuşağı renk ekleme.
- **Bu Şehirde** hatıra, pul ve nazarı eşit yuvalarda büyük gösterir (`.mola-slots`, alınan yuva altın kenarlı), kartın enini doldurur;
  boss figürü 36 px. **Yolcu** seçicisi molada boy figürü değil yüz gösterir (`HeroPicker faces` → `PortraitHead`: portrenin baş
  kırpımı, saydam, kombin ve atkıyla; kilitli soluk ve gri).
- **Mola'da görüntü ayarları (21 Aralık 2026, kullanıcı: "kamera uzaklığı gibi ayarları pause menüsünden de değiştirebilelim").** Grafikler kartında
  altında Kamera Yakınlığı (Uzak/Normal/Yakın, `camZoom`; Kolaylıklar'daki ile aynı `camChoice`): oynarken değişince tuval hemen yeni ölçüye geçer. Mola'ya yalnız oynarken
  denenip sonucu hemen görülen ayar girer (ses, grafik, kamera, sarsıntı, dokunmatik); hesap, dil, renk körü gibi seyrek ayarlar Ayarlar ekranında kalır.
- Sağ sütunun ayar kutucukları geniş ekranda kalan boyu eşit satırlarla doldurur (`side:flex-1 side:auto-rows-fr`); Tuşları Değiştir /
  Tam Ekran soldaki Fotoğraf / Hayalet satırıyla aynı hizada biter. Denetim: `ONLY=mola` (altı varyant, altı boy).

**Tanıtım sayfaları bütün defterleri kapsar (13 Aralık 2026).** `/city/[id]` `ALL_LEVELS`ten üretilir; yurt dışı şehirde plaka
`plateOf` (`data-code`/`data-book`: TR yerine EU/AM/AS şeridi), önceki/sonraki aynı defterde kalır. Site haritası da `ALL_LEVELS`
(`tests/books.test.ts` her şehrin sayfasını bekler). `/about` Türkiye listesinin ardından şehri olan her defteri kendi bölümünde kartlarla gösterir.

**Düğmeler hep simgeli (27 Aralık 2026, kullanıcı: "butonlarımız hep ikonlu olsun").** Yazılı her `pixel-btn` bir simgeyle başlar: `<BtnIcon kind="…" />` (`components/BtnIcon.tsx`) ya da `ic('▶ …')`;
`tests/buttonIcons.test.ts` denetler. Sekme, cevap seçeneği ve tuş takımı kapsam dışıdır. Şehir kartının alt çubuğunda "Karakterler" başlığı ve iri yüzler öndedir, Başla doğal boyundadır.
Madalya hedefleri tek çizgidedir (`MedalTimeline.tsx`): para kendi süresinde, bölge kendi renginde, rekor yolcunun yüzüyle.
- **Yolda Neler Değişti (27 Aralık 2026, kullanıcı: "kocaman açılıyor ama bilgi kısa, ona uygun açılmalı ve biraz detaylar da yazılmalı").** Vitrin
  yoksa pencere içindekiler kadar yer kaplar (`data-fit`); en çok dört şehirde kartlar ayrıntılıdır. Yenilenen kartında neyin değiştiği (`lib/cityChanges.ts`), rekor ve hatıra yazar.
  Şehrin haritası değişince o dosyadaki satırı da aynı işte yaz. Aynı kural bütün pencerelerde: içerik kısaysa pencere küçülür.
