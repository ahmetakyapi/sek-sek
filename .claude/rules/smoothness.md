---
paths:
  - "game/camera.ts"
  - "game/render.ts"
  - "game/graphics.ts"
  - "game/terrainDraw.ts"
  - "game/heroDraw.ts"
  - "game/atmosphere.ts"
  - "components/Game.tsx"
  - "components/TouchControls.tsx"
  - "components/menuCanvas.ts"
  - "tests/camera.test.ts"
  - "tests/perf.test.ts"
  - "scripts/verify-perf.cjs"
  - "scripts/verify-frames.cjs"
  - "scripts/camera-trace.ts"
  - "lib/appHeight.ts"
  - "scripts/verify-viewport.cjs"
---

# Akıcılık (kalıcı kural)

<!-- CLAUDE.md'den taşındı (26 Kasım 2026): bu dosya yalnız ilgili dosyalar okununca yüklenir. -->

Oyun her tazeleme hızında (60, 90, 120, 144, 240 Hz) ve her çözünürlükte aynı akar; kasma bir kez düzeltildi, geri gelmesin:

- Menüde arka plan en çok 30 Hz çizilir. Bu örnekleri cihazın kalite ölçümüne katma. `animatePreview` ekrandan çıkan
  küçük tuvalleri durdurur, düşük hareket ayarında ve kilitli yolcuda tek kare çizer. Görünürlük veya ölçü değişince tekrar çiz.
- **Zamana bağla, kareye değil.** Kameranın yatay yaklaşımı `approach()` (üstel, `Math.pow(keep, dt)`), dikeyi kritik sönümlü
  yay `spring()` (kapalı biçim: inişte, basamakta kadraj hızı sıçramaz, hedefi aşmaz; 25 Kasım 2026), sarsıntı `shakeOffset(t)`
  (zamanla 4-8 Hz'de dalgalanır, dikeyi yarı genlikte, üstel söner, olaylarda `CAM.shakeGain` ile kısık: düşük kortizol; boss kadrajı
  zıplayan ya da atılan boss'un yayını izlemez, zemini ve oyuncuyu çerçeveler, 21 Aralık 2026). Kare başına `Math.random()` ile titreme ya da `Math.random() < p` ile olasılık yazma: yüksek Hz'de
  daha çok titrer, daha çok parçacık yağar. Olasılık için `this.chance(p)` (60 Hz karşılığı, saniyede aynı sıklık).
- **Harekette kasma ve bulanıklık (26 Aralık 2026, kullanıcı: "kamera kasıyor, hareket ederken buğulu").** Ölçüldü: kamera adımı düzgün
  (60 Hz'de 8-9 px, yolcu ekranda ±0,6 px), koşuda kodun yarattığı uzun kare yok. Bulunan ve düzeltilen dört şey: (1) yarı hız kilidi tek
  düzensiz iki saniyede kapanıp oturum boyunca açılmıyordu → `FramePace` art arda iki ölçüm ister ve tam hızı yeniden dener; (2) dakikalar
  arayla iki kısa yavaşlama çözünürlüğü kalıcı düşürüyordu → `SlowTwice`; (3) resimli manzara tam piksele yuvarlanıp saniyede 2-3 kez
  atlıyordu → zengin kademede kesirli kayar; (4) süsler 2 kat tamponda keskin zeminin yanında bulanıktı → 3 kat. Kalıcı kalite düşüşü ya da
  yarı hız ekleyen her yeni kural geri dönüş yolunu da taşır. Gerçek GPU'da kare süresi ölçülmedi (kapta yazılımla çizilir).
- **Kare temposu ve göz yorgunluğu (26 Kasım 2026).** Yüksek Hz ekranda (≥90 Hz) kareler düzensizse çizim sabit yarı hıza iner
  (`game/graphics.ts` `FramePace`; fizik etkilenmez). Tam ekran beyaz parıltı en çok %4, sarsıntı varsayılan kapalı, alt kenarda
  ön plan otu yok, koşu sekmesi boyun ~%6'sı (`heroDraw.ts` `RUN`), dash izi iki karakter için ayrı ayrı, atkı renginde sivrilen bir şerit.
  Otomatik ayarda `probeTier` yazılımla çizimi algılar. Cihazın özelliklerine ve kare ölçümüne göre ayrıntı azalabilir.
- **Oynanışta React az çizilir (30 Kasım 2026, profil).** Oyun döngüsü HUD durumunu yalnız gösterilen bir şey değişince yazar
  (`Game.tsx` `hudRef`: tam saniye, düşüş, hatıra, dash hakkı, hedef); eskiden saniyede 10 kez yazılıyor, koca `Game` bileşeni her
  seferinde baştan çiziliyordu. HUD portresi oyunda tek kare (`PortraitFace still`). Döngüden yeni `setX` eklersen aynı değerde
  yazma (nesne her seferinde yeni olursa React yine çizer). `istanbulDay` biçimleyicisi önbellekte. Sonuç: `verify-perf` p95 33 → 16,8 ms.
- **Şehir insanları kare başına bütçeyle boyanır (13 Aralık 2026, profil).** Duran insan kendi tuvalinden basılır; bir karede en çok
  `NPC_REPAINTS` (1) insan yeniden boyanır, en bayatı önce (`render.ts` `drawHeroes`, en geç `NPC_REFRESH` 1/20 sn zengin, 1/12 sn temel).
  Eskiden her insan saniyede 30 kez boyanıyordu: altı insanlı İstanbul girişinde DPR 2'de kare başına ~10 ms (çizimin yarısı);
  şimdi ~2 ms, toplam çizim 20,6 → 12,7 ms. Kanıt aracı: `node scripts/profile-render.cjs <şehir>` (üretim sunucusu 3200): çizicinin yöntemlerini
  sarıp kare başına süreyi ve en kötü karelerin dökümünü verir. Tarayıcı kare süresi bu kapsayıcıda (yazılımla çizim,
  4 çekirdek, paralel ajanlar) çok gürültülüdür: önce çizici süresini ölç, `verify-perf`i boş makinede tekrarla (aynı şehir arka arkaya
  32 → 9 kare oynayabiliyor). `--pos=dusman|cpN` düşman kalabalığında ya da bayrakta ölçer; `--kapat=yöntem,…` verilen çizici yöntemlerini boşa çıkarır: yeni bir çizimin bedelini aynı koşulda açık/kapalı arka arkaya üç kez ölçerek bul (tek ölçüm ±1 ms oynar). Yeni derlemeden önce 3200'deki eski
  sunucuyu kapat: portu dinleyen `next-server` sürecini pid ile durdur (üst süreci durdurmak yetmez; eski süreç portu tutar, sayfa parçaları 500 döner).
- **Konuşma baloncuğunun düzeni önbellekte (18 Aralık 2026, profil).** `drawDialog` her karede kelime kelime `measureText` yapıyordu (yazı tipi değiştirip,
  söz başına 80+ çağrı): balon açıkken kare başına 5-14 ms. Satır düzeni ve her kelimenin genişliği (`DlgLayout`, `this.dlgLayout`) söz, yazı ölçüsü, genişlik ve
  `document.fonts.status` anahtarıyla bir kez ölçülür; kare başına yalnız yazılan yarım kelime ölçülür. Yeni balon türü eklersen ölçümü önbellek bloğuna koy.
  Ölçüm notu: yazılımla boyayan başsız tarayıcıda `paintRim` (~2 ms, karenin dörtte biri) bölge küçültme ve koyu halenin yarım çözünürlüğüyle düşmedi
  (bedel kopya sayısından ve tuval anlık görüntüsünden, alandan değil); denemeye değmez. Kathmandu'da düşman kalabalığında görülen 30 ms'lik art arda kareler
  hiçbir `draw*` yöntemiyle ilişkili çıkmadı (`restore <- overlay` yazılımla boyama bedeli), gerçek cihazda ölçülmeden dokunma.
- **Şehir başlangıcı donmaz (18 Aralık 2026, profil).** Ses kilidi ilk dokunuşta ~1,1 milyon örneklik gürültü/yankı tamponunu üretiyordu (80-126 ms, 4× CPU'da 4 kat) ve ilk kare
  katmanları, gökyüzünü, prop önbelleklerini ve zemin hücrelerini tek karede kuruyordu (kopenhag 130 ms, 4× CPU'da 315-415 ms). Şimdi `Sound.unlock` büyük tamponları ayrı görevlerde doldurur;
  `Renderer.warmStep()` başlık ekranında boşta, menü ekranlarında yeni bölümün ilk çiziminden önce parça parça çalışır (sky rengi → katmanlar → gökyüzü → dt=0 çizim); aynı şehrin yeniden
  başlatılması katmanları korur. Yeni önbellekli ilk-kare işi eklersen `warmStep` basamağına koy. Ölçüm: headless Chromium'da yazılımla çizim ~30 fps verir (`(program)` = tuval boyama); gerçek
  GPU'yu `--use-angle=metal --enable-gpu-rasterization` ile aç, CPU'yu CDP `Emulation.setCPUThrottlingRate` 4 ile yavaşlat.
- **Tam ekran geçişi azaltmak (22 Aralık 2026, profil).** Kare bedelinin çoğu JS değil (1,5-2 ms) tam ekran karışımlardı. Arka tampon ekrana
  yalnız dolu yerinden basılır (`Coverage`, 16 px sütunlar). **Tampona (`b`) yeni bir şey çizen kod yerini `back.add` ile bildirir** (bilinmiyorsa
  `back.all`), yoksa çizim ekrana çıkmaz (`tests/backBuffer.test.ts` bütün şehirlerde yakalar). Ilık ton ayrı `soft-light` dolgusu değil, ışık haritasının ilk katıdır (`warmTint`; eski görüntüden
  ortalama ~1,6/255 fark). Bayrak kumaşı renk başına tek dolgu. Açılışta katmanlar ve zemin hücreleri de `warmStep`'te basamak basamak kurulur.
  Ölçüm (yazılımla çizim, ana iş parçacığının CPU süresi, 3 tur): zengin kademe 5 şehirde ort 42,6-48,4 → 27,6-39,6 ms (resimli %35, resimsiz %14-19);
  açılışın en uzun karesi 89-353 → 18-56 ms, toplamı aynı. Gerçek GPU'da ölçülmedi.
- **Işık haritası kare başına boyanmaz (22 Aralık 2026).** `atmosphere.ts`: köşe gölgesi bir kez, güneş ve ışınlar saniyede 4 kez, fenerler hazır
  imgeyle; akıcı kademede harita sis yokken doğrudan ekrana basılır. Akıcı kademe 3 şehir × 2 ekranda ort. %6-15, ortanca kare %8-19 indi;
  görüntü farkı en çok 5/255. Yolcunun maliyeti (~1,8 ms) kontur, dolgu ve kenar ışığına dağılmıştır, tek ucuz kalemi yok.
- **Kare içinde ağır iş yok.** 120 Hz'de bütün kare 8 ms'dir. Pahalı çizim (zemin) önceden, küçük parçalar hâlinde ve
  süre bütçesiyle yapılır (`terrainDraw.ts` WARM_MS). Yeni önbellekli çizim eklersen aynı yolu izle.
- **Hareketli her şey ara değerlenir** (`capture()` / `blend()`), yoksa yüksek Hz'de titrer.
- **Düşüşte iniş görünür.** Havadayken `landingY` yolu (yatay hız, yerçekimi) izleyip ineceği yeri bulur; kadraj karakterle
  inişi birlikte tutar, düşerken dikey takip çevikleşir (`tests/camera.test.ts` "düşerken iniş yeri kadrajda").
- **Yüzerken ve halatta kamera inip çıkar** (çapa yalnız zeminde değil, suda ve halatta da güncellenir); uzaktan
  yeniden doğuşta kamera bölümü taramaz, yeni yere sıçrar (`render.ts` `respawn`).
- **Dokunmatik** (`components/TouchControls.tsx`): joystick parmağın indiği yerde açılır, bölgeye göre konumlanır, merkez
  parmağın peşinden gelir, dört yön gösterir; sağ yarının alt %62'si DASH dairesi dışında bütünüyle ZIPLA'dır.
- **Kamera en-boy oranına uyar (18 Aralık 2026).** `frameShape(vw, vh)`: dikey ekranda bakış payı ekranın ~%16'sı ve karakter %46'da (alt kontroller),
  geniş yatayda %8,5, normal yatayda %7. Yürüyüş çizgisi (19 Aralık 2026, kullanıcı: "yer çok fazla göze geliyor"): yatayda %73,5 (zemin şeridi ekranın ~%23'ü, test ≤ %25), dikeyde %46; üst bant masaüstünde %28. **Değişti (20 Aralık 2026, kullanıcı: "kamera daha tutarlı olmalı, aşağıda bir şey varken bu kadar yüksekliği göstermesi saçma … hem mobil hem masaüstü"):** geniş telefon yatayda çizgi artık masaüstüyle aynı (eskiden ~%80: üstte boş gök, alttaki yol kesik). **Alttaki yol** (`underPath`, `CAM.under*`): bastığı zeminin ya da bir çıkıntının altındaki örtülü geçit (≥2 karo) ya da aşağıdaki alınmamış hatıra kadrajın genişliğinde varsa çizgi en çok %50'ye dek yukarı çıkar, yol ekranın %88'inin üstünde kalır; derinlik fizik adımında yavaşça (~0,8 sn) izlenir, sığlaşma 1,2 sn bekler (platformdan platforma sekerken kadraj inip çıkmaz); dikeyde çizgi aşağı inmez. Üstü açık aşağı yol `lookDown` işidir; geride kalan basamaklar sayılmaz. **Aşağıdaki engel (21 Aralık 2026, kullanıcı: "altında engeller varken bazen çok üst tarafı gösteriyor, engeller daha gözükmeli"):** diken, öldüren su ve canlı düşman üstü açık çukurda da `underPath`e sayılır (çukurun dibi düz zeminse sayılmaz); çizgi en çok %50'ye dek çıkar (`CAM.underMin`, eskiden %56: 5 karo aşağıdaki diken masaüstünde kadraj dışındaydı). Testi `tests/camera.test.ts` "alttaki yol kadrajda" ve "aşağıdaki diken".
  Düz yolda sıçrama ya da yukarı dash kadrajı oynatmaz: düşüşte alt bant çekimi, aşağı bakış (`lookDown(w, vh, floorY)`) ve tırmanış bakışı yalnız karakter son durduğu yüksekliğin gerçekten altına indiyse (ya da 2,5 karodan fazla yükseldiyse) devreye girer; yukarı dash'te `kickShift` kadrajı yere doğru yaslamaz (yukarı ve çapraz yukarıda dikey parça yarı güçle ileriye, yani yukarı). Bakış payı kritik sönümlü yayla (`leadSpring`) kayar, tersine bakış `turnHold` (0,12 sn) sürmedikçe dönmez;
  baca (`inChimney`) ve tırmanışta `cam.climb` ile yukarı açılır, karakter bandın dışına çıkınca (`cam.chase`) dikey takip çevikleşir ve hıza göre önden gider;
  hızlı düşüşte alt bant yükselir; ışın alıcısı yakındayken kadraja girer (`poiShift`); uzak doğuş/portalda kadraj kesilir ve kısa karartıdan açılır (`cutTarget`, `CAM.cutFade`).
  Dash'te takip üssü anlık kalır (yumuşatmak dash bitişinde karakteri ekranda 2 px geri çöktürüyordu; denendi). Azaltılmış harekette (`still`) bakış payı yarıya iner, ışın kadrajı kapanır.
- **Atlayış kadrajı (21 Aralık 2026, kullanıcı: "kamera bir yerden atlarken çok aşağı iniyor … tam aşağısı gözükmüyor … yerin o kadar altını göstermeye gerek yok"; "yukarı çıkarken bile yukarıyı tam göstermiyor").**
  İniş çizgisi `CAM.landLine` 0,78, pay `landPad` 0,04: iniş yeri ekranın ~%80'inde görünür, kadraj iniş yerinin `landSlack` (6 px) altından fazlasını göstermez
  (`followTarget` iniş sınırı: `cam.restLand`, fizik adımında `landingY`; yalnız iniş çapanın en az bir karo altındaysa). `landingY` hareketli platformların ve
  yayların üstünü de iniş sayar. Havada yeniden yükselince iniş çekişi kopmaz, `landFade` ile söner (Malatya'da 120 px'lik sıçramaydı). Kenardan aşağı bakış
  (`lookDown`) yalnız yerde ve yavaşken (`cam.peek`, fizik adımında yumuşar): çukur üstünden atlarken kadraj ~2 karo inip çıkıyordu (şimdi aynı yüksekliğe
  atlayışta kadraj hiç oynamaz). Alttaki engel derinliği `underDeepen` ile daha çabuk açılır (dikene yaklaşırken gizli kalma %53 → %13). Bacada ve duvarda
  tırmanırken çapa tırmanışın tepesiyle yükselir (`cam.peak`): başın üstünde 1,8 → 5,9 karo görünür. Ölçüm aracı `npx tsx scripts/camera-scenes.ts [--hz 60]`
  (yapay sahneler: merdiven inişi/çıkışı, çukur, baca; `camera-framing.ts` gerçek yollarda dolgu, gizli iniş, baş üstü) ve `tests/camera.test.ts` "atlayış kadrajı".
- **Aşağı inilecek yer atlamadan önce görünür (30 Aralık 2026, kullanıcı: "aşağıya atlanan şeylerde kamera aşağıyı tam göstermiyor, bunu artık kalıcı olarak düzeltmeliyiz").**
  Eski `lookDown` yalnız durunca bakıyordu; koşarak gelen, 6-8 karo inişte %80 görmeden atlıyordu. `descentAhead` önündeki kenarı ve oradan atlayanın ineceği yeri bulur; 3 karo ve
  derinse kadraj kenara 11 karo kala inmeye başlar, 5 karoda tamdır (pay zamana değil **yere** bağlı: hızlı kamera gerekmez), atlayışta korunur (`cam.descent`). Karşıya geçilen
  dikenli çukurda, `x` ekseninde gidip gelen tahtada ve duvar dibinde kadraj oynamaz; hafıza taşının sahtesi de basılacak yer sayılır. Yolcu en çok `dropMin` çizgisine çıkar
  (yerinde zıplayan göstergenin altına girmesin), o yüzden yatay ekrana en çok 8 karo sığar; 9 ve derininde `dropHints` işareti koşarken ve havada da çıkar.
  Ölçüm bütün gerçek haritalarda: `node scripts/run.mjs scripts/camera-drops.ts [şehir…] [--her 8] [--ayrinti --derin 8]`; kamera sabiti değişince koş (8 karoya dek koşarken görünmez ≤ %5 kalmalı).
- **Derin inişte kadraj genişler (1 Ocak 2027, kullanıcı: "atlarken nereye düşüleceği gözükmüyor bazen").** 9 karo ve derin iniş yatay telefonda ve masaüstünde olağan kadraja
  sığmaz. `widen` (`game/camera.ts`) kadrajı derinliğe göre en çok `CAM.wideMax` katına, saniyede en çok `CAM.wideV` kat hızla açar; inince kapanır. 8 karoya dek sığ inişte ve dikeyde
  kadraj hemen hiç değişmez; co-op, Dar Kadraj, karanlık ve konuşmada kapalı. Tuval ve çizim ölçeği sabit kalır: **ana tuvalde `setTransform` yerine `this.view(...)`, tuval boyu
  yerine `this.W` / `this.H` yazılır**; manzara ve ışık örtüsü ekrana bağlıdır (birim dönüşüm), hava (yağmur, rüzgâr, yıldız) `baseW` uzayında çizilip `wide` ile büyütülür; yardımcı çizimler `c.transform` kullanır. Yeni dünya çizimi bu kurala uymazsa derin inişte yerinden kayar.
- **Kare içinde kayan hedef (21 Aralık 2026, baca fiziği turu).** Kadraj yayı ve yatay yaklaşım hedefi kare boyunca doğrusal ilerler sayar
  (`springRamp`, `approachRamp`; sabit hedefte `spring`/`approach` ile aynı). Eskiden hedef kare sonundaki değerde sabit sayılıyor, kenardan
  derin düşüşte 30 Hz kadraj 960 Hz'den bir kare önde gidiyordu (Şırnak masaüstü 17 px; şimdi 14 / 7,7 / 4,2, telefon 8,7 / 5,2 / 3,1). Ön süzgeç
  (`fty`) düz kaldı: rampalısı İstanbul telefonda 120 Hz farkını büyütüyor. Dash çevikliği artırmaz (29 Aralık 2026,
  "Kadrajın hız tavanı"); bacada bakış payı söner (`chimK`: duvardan duvara her sekişte yön döndükçe kadraj sağa sola
  savruluyordu). Bacadaki salınımı `tests/camera.test.ts` `shaftSwings` ölçer: her baca girişindeki ilk oturma sayılmaz.
- **Tuşların altında tehlike kalmaz (27 Aralık 2026, elle oynanan Havana).** Dokunmatikte DASH / ZIPLA'nın arkasına düşen dikenli çukur, düşman, bant, top ve
  çıkış kadrajı biraz kaldırır (`camera.ts` `padTiles`); yeni zemin mekaniği tuşun altında okunmuyorsa `PAD_CHARS`'a eklenir.
- **Kamera telefonda sakin.** Bakış payı ekrana orantılı (`frameShape`), dönüşte yumuşakça kayar (`leadSpring`); ölü bölge
  kameraya değil hedefe uygulanır (`anchor`): ufak adımlar ve eşikte titreyen joystick kadrajı oynatmaz. Joystick'in yön eşiği
  pay ile çalışır (basmak 0,28, bırakmak 0,18). Sarsıntı küçük ekranda orana göre küçülür.
- **Kamera sakin ve her Hz'de aynı (19 Aralık 2026, kullanıcı: "kamera çok göz yoruyor, tutarlı olsun").** Ölçmeden kamera
  değiştirme: `npx tsx scripts/camera-trace.ts [senaryo] [--hz 30,60,120] [--ekran telefon,masaustu]` çözücünün (boss'ta boss botunun)
  gerçek yolunu oyun döngüsüyle oynatır; hız, ivme, sarsıntı, salınım (dakikada yön değişimi), duruşta oturma ve aşım, kenar bandı,
  960 Hz'e fark verir. Bulunan ve düzeltilenler (eşikleri `tests/camera.test.ts` "kamera izi"):
  - Yola bağlı durum (basılan yükseklik, ölü bölge çapası, bakış yönü) `observe()` ile **fizik adımında** da izlenir (`Renderer.capture`):
    yalnız çizilen karede bakılınca 30-60 Hz'de bir adımlık yere değiş kaçıyor, kadraj 960 Hz'dekinden 35-130 px ayrı yola giriyordu (şimdi ≤10).
    `turnHold` süresi dünya saatiyle (`dirAt`).
  - Sıradan zıplama kadrajı oynatmaz: aşağı bakış basılan yükseklikten ölçülür (havada altındaki boşluk uçurum sanılıyordu), düşüşte aşağı
    bakış ve alt bandın kalkması yalnız basılan yerden aşağı inerken, hızlı yükselişte yukarı açılma yalnız bir zıplamadan (3,5 karo) yükseğe çıkınca.
    Düz yolda zıplarken dikey oynama 3-9 → 0 px. **Değişti (19 Aralık 2026):** dikey öne gidiş (`chaseFeed`) anlık hıza değil yumuşatılmış hıza
    (`svy`, `feedRise`/`feedKeep`) bakar; inişte hız sıfırlanınca hedef 45 px geri sıçrıyordu. Çeviklik iki oran arasında sürekli karışır.
  - Hedef yaya girmeden bölüm sınırına çekilir: kadraj bölüm dibine 170-230 px/sn hızla çarpıp tek karede duruyordu.
  - **Değişti (19 Aralık 2026):** koşu bakış payının hız kısmı durunca geri çekilmez (o yöndeki en yüksek hız tutulur, ters yöne koşunca yenilenir);
    her duruşta kadraj 5-11 px geri tepiyordu.
  - Kesme (uzak doğuş, portal, meydan kapısı) takip hedefinin kendisine yapılır, kesmeden sonra kadraj bir de kaymaz; meydan kapısı da `cutTarget`.
  - **Değişti (19 Aralık 2026), boss kadrajı:** karakter her zaman kenar payının içinde (sığmayan boss kenardan taşar; eskiden telefonda
    karelerin %25'inde karakter kenar bandındaydı), orta `CAM.bossWindow` kadar kaymadıkça kadraj durur, yatay da yayla izlenir. Ölü bölge kameraya değil tutulan hedefe
    (`cam.bossTx`) uygulanır; boss bitince yaydan birinci dereceye `CAM.bossExit` (0,6 sn) içinde karışarak geçilir (eskiden dönüş
    karesinde hız tek karede 190-720 px/sn sıçrıyor, en büyük yatay ivme Hz ile büyüyordu).
  - **Birleştirme (19 Aralık 2026):** alçak yürüyüş çizgisi (masaüstü 0,735, sahibin kararı) ile bu tur aynı günde birleşti.
    Zıplamada aşağı bakış ve düşüş çekişi sahibin sürekli karışan sürümüyle (`lookDown(w, vh, cam.feet)`, `below`) kaldı;
    `cam.feet` her fizik adımında `observe()` yazar. Alçak çizgide iniş kuralı tepe noktasında hedefi daha çok kaydırdığından
    masaüstü eşikleri birleşik ölçüme çekildi (dikey yön değişimi <40/dk, en büyük dikey ivme <8500); aynı kadrajla bu tur
    olmadan ölçüm 48-52/dk ve 9800-26400.
  - Dash'te yatay üssün anlık değişmesi (dash başında kadraj hızı karakterle birlikte sıçrar) 19 Aralık'ta bilerek kalmıştı; 29 Aralık 2026'da kaldırıldı (aşağıda "Kadrajın hız tavanı").
  - **Değişti (19 Aralık 2026), ikinci tur (sahip: "hâlâ göz yoruyor; bölüme, harekete, engele göre akıcı olsun"):** ölçüm aracı on
    senaryo (çözücü yolu: İstanbul, Şırnak, Sevilla, Kocaeli hızlı, Malatya yay, Amsterdam araç; boss; ileri-geri tıkırdatma; yürü-dur;
    yeniden doğuş) ve bağlam tablosu (`BAGLAM=1`: koşu, tepe, düşüş, duvar, baca, platform, yay, basamak, dash, doğuş, başlangıç) verir;
    `JSON=1` ham satırlar. Yeni ölçütler: `jerkX/Y95-99` (px/sn³, sarsıntı), `dvX/dvY` (kare başına en büyük hız sıçraması),
    `scrSdX/Y` (karakterin ekran konumunun standart sapması, ekran oranı; kadraj sakinleşince biraz büyür, beklenen), `plJitOld/New`
    (binilen platformla karakterin ekrandaki göreli titremesi, px), katman adım hatası (`layerJitter`: paralaksın kare adımı ile ideal
    adımı farkı, ekran pikseli), `startMove/Peak/Dv` (bölüm açılışında girdisiz ilk 1,2 sn kadraj kayması), `dogPeak/dogDv` (doğuş
    penceresi; `dogDv`nin tepe değeri pencereye düşen dash başlangıcıdır, doğuş değil). Değişenler (eşikleri "ikinci kamera turu"):
    çapa `feetWin` ölü bölgeli (basamakta her adımda sıçramaz), platformda, suda, halatta sürekli; üst bant aynı yüksekliğe dönen
    zıplayışta gevşer (karar ve yumuşama fizik adımında, `cam.loose`); iniş kuralı yumuşak girer ve `leap` iken basılan yüksekliğin
    altına inildikçe; yön dönüşü `turnDist` yol ya da `turnLong` ister; bacada kadraj iki duvarın ortasına yaslanır (`chimneyMid`);
    dikey ve yatay yay hedefi ön süzgeçten geçer (`fty`, `ftx`, `preKeep`; düşüşte `preAgile`); boss ölü bölgesi yumuşak
    (`bossSoft`); hedef bir karede sıçrayınca (yakın doğuş) yaya karışılır (`softGap`, `jumpV`; uzaklık eşiği denendi, kendini besleyip
    Hz'e göre 17-20 px ayrı yola sapıyordu); bölüm takip kadrajıyla açılır (`startCamera`); paralaks `layerShift` ile ekran pikseline
    oturur (zengin kademe), güneş/bulut/ışın ara değerli kamerayla; binilen platformlar ekran çözünürlüğünde (`drawRides`); azaltılmış harekette
    sarsıntı yok.
  - **Değişti (19 Aralık 2026), inceleme sonrası:** (1) Binilen tahta ana tuvale ön tampondan önce basılınca ray noktaları, su,
    şelale, buz, gelgit ve asansör tahtanın üstüne biniyordu. Bu yüzden
    bütün mekanik katman ana tuvalde (`mechDraw.ts`), sıra aynı, ön tampon yalnız tam ekran örtü varken basılır. Sırayı
    `tests/camera.test.ts` "binilen tahta" çizim çağrılarını kaydederek denetler. (2) Düşüşteki sarsıntı artışının (Şırnak
    masaüstü 17 → 33 bin px/sn³) nedeni çevik takip değil, iniş kuralının çekiş payıydı: zıplayıştan sonra pay basılan
    yüksekliğin altına inişle ~0,1 sn'de kalkıyor, hedef o sürede ~120 px kayıyordu (`cam.drop`u yumuşatmak ölçümü değiştirmedi).
    Şimdi pay fizik adımında iki kademeli zaman rampasıyla girer (`landRamp`, ~0,18 sn), derin inişte tepe noktasından düşüş
    hızıyla başlar; kural açık mı kararı da adımda. Sonuç ~17 bin (eski kamera düzeyi). `cam.drop` çevikliğe kısa rampayla
    karışır (`dropRamp`; daha yavaşı "altta %45" testini düşürüyor). (3) Akıcı ve Otomatik-hafif kademede paralaks eski
    yuvarlamaya döndü (dünya çözünürlüklü tampon en yakın komşuyla büyütüldüğünden kesirli örnekleme blok blok kırpışıyordu);
    ekran pikseline oturtma yalnız zengin kademede. (4) Yeniden boyutlanmada `ftx`, `fty`, `lastTx`, `bossTx` sıfırlanır.
  - **Akıcı kademe de yumuşak (27 Aralık 2026, kullanıcı: "net gözüksün").** Tampon her kademede en az 2 kattır (`fitBack`: zengin 3, öbürleri 2)
    ve yumuşak büyür; tezgâh, lamba, kemer ve tekne zayıf cihazda kare kare durmaz. Bedeli kare başına 0,1-0,2 ms (napoli, guanajuato). Kırpışmayı
    en yakın komşu değil, katmanın tam ekran pikseline oturması önler. Aşağıdaki "en yakın komşu" satırları o günkü durumu anlatır.
    Başsız tarayıcı hep Akıcı kademeyi görür: görüntü kusuru yazmadan önce `graphics: 'rich'` kaydıyla da bak. Süzülen iri zerreler soluk ve küçüktür.
  - **Değişti (19 Aralık 2026), paralaks turu:** Akıcı ve Otomatik-hafif kademede resimsiz şehirde (31 şehir ve Afyon) uzak, orta,
    yakın katman, bulut ve güneş tampona değil ana tuvale basılır (`render.ts` `drawParallax`): katman ekran pikseline oturur ve
    en yakın komşuyla büyür (dünya pikseli ölçek × ölçek blok olarak katı kayar, örnekleme karışımı ve blok kırpışması yok),
    hava perspektifi örtüleri katman kopyasına bir kez işlenir (`parallaxStrips`, `source-atop`), tampon yakın katmanın tam opak
    tabanına dek basılır, uzak/orta katmanın onun arkasında kalan satırları çizilmez, ön dolgu tamponda; süs ve ortam ikinci
    geçişte saydam tampondan. İstanbul (Boğaz şeridi) ve resimli şehirler eski yolda. Ayrıca `pixelSnap` kesri `scale`e
    yuvarlanınca bir sonraki dünya pikseline taşır: eskiden hdX - cx = 1 kalıyor, `layerShift` kesri 0 sandığından katman
    o karede bir ölçek geri sıçrıyordu (zengin kademede de; `camera-trace` aynı varsayımı tekrarladığı için görmüyordu). Tarayıcı
    piksel ölçümü (yakın katman bandı, kaydırma eşleştirmesi, p95): Akıcı 3,7 → 0,7 px, zengin 7,0 → 1,0 px; `camera-trace` katman
    sütunları `eski`/`zenginEski`/`yeni`, bütün senaryolarda yeni ≤ 1,0. Maliyet (Akıcı, 1,16 Mpx, ölçek 4): `profile-render afyon`
    ort 5,9-6,8 → 5,9-6,9 ms (gürültü içinde; `drawParallax` 0,3 ms); rAF'le sunulan karede `render()` 9 eşli ölçümün 9'unda
    0,2-0,9 ms düşük (tam ekran ön dolgu ve örtülen satırlar gitti, ikinci tampon basımı geldi). Sunulmayan sıkı döngüde
    ortalama yüksek çıkıyor, ölçüt olarak kullanma. Testler: `tests/camera.test.ts` "paralaks katmanları".
  - Ekrana basılan kamera `pixelSnap()` ile tuval pikseline oturur (zemin, katmanlar, nesneler aynı ızgara). **Değişti (19 Aralık 2026),
    tuval yoğunluğu:** bütçeye sığmayan ekranda `backingDpr` yoğunluğun tam bölenini seçer (bütçenin en az %40'ını kullanıyorsa): 1440×900
    Retina'da tuval 1,42 kat kesirli büyütülüyor, kaydırmada her kenar bir keskin bir yumuşak çizilip pırıldıyordu; şimdi 1 tuval pikseli = 2×2
    cihaz pikseli. DPR 3 telefon yatayda bölen çok düşük çözünürlük verdiğinden kesirli oran (~1,07) kaldı. **Değişti (19 Aralık 2026,
    aynı gün):** tam bölen yalnız görüş alanını %3'ten fazla değiştirmiyorsa seçilir (`surfaceLayout`): ölçek basamağı kayınca Retina
    dizüstünde ve iPad'de görünen dünya %9-10 daralıp genişliyordu. Görüş alanı keskinlikten önce gelir; yaygın Retina dizüstüleri ve
    iPad'ler bu yüzden kesirli orana döndü (`tests/perf.test.ts` görüş alanını bekler).
- **Efekt sesleri yumuşak.** Efekt dizileri setTimeout'la değil ses saatine (`at`) göre zamanlanır. Kare ve testere dalga efektte kullanılmaz (bip, yapışkan tuş uyarısı gibi duyuluyordu); efektler
  alçak geçiren süzgeçten geçer, aynı efekt 60 ms içinde ikinci kez çalmaz (`tests/music.test.ts` bekler).
- **Ekran tam dolar, altta bant kalmaz. Değişti (19 Aralık 2026, sahibi: "altta kocaman boşluk var, böyle bir boşluk kabul edilemez").**
  Yatay iPhone'da (ana ekran uygulaması / WKWebView) tuval, HUD, dokunmatik kontroller ve başlık sahnesi 393 px'lik ekranın ~337 px'inde
  bitiyor, altı `body` lacivertiydi: oyun kökü ve başlık sahnesi `position: fixed; inset: 0` ile sabit konum kutusuna bağlıydı, iOS
  döndürmeden sonra o kutuyu kısa bırakıyor. Şimdi `lib/appHeight.ts` (`watchAppHeight`, `Game.tsx` ilk düzen etkisinde) gerçek görünür
  yüksekliği ölçüp `<html>`e `--app-h` yazar: `innerHeight` ve `visualViewport`un büyüğü, yalnız iOS tam ekran kipinde (pencere ekran
  genişliğindeyse) ekranın o yöndeki kenarı; döndürme, çubuk kayması, `pageshow` ve görünür olmada hemen, üç kare ve 120/350/700 ms sonra
  yeniden ölçer. `.game-root` `height: max(100%, var(--app-h))` ve `contain: layout`: içindeki sabit konumlu katmanlar (başlık sahnesi, tam
  ekran pencereler) kökle uzar, tuval `ResizeObserver` ile yeniden boyutlanır. Başlık sahnesinin dvh ölçüleri `--view-h`
  (`max(100dvh, var(--app-h))`) kullanır. Safari sekmesinde ekran ölçüsü kullanılmaz (kontroller araç çubuğunun altına inmesin), Android'de
  de (ekran ölçüsü sistem çubuklarını sayar). Tam ekran katmanı ekliyorsan `100dvh`/`100svh` değil kökün `100%`ü ya da `--view-h`.
  Kanıt: `tests/appHeight.test.ts`, `node scripts/verify-viewport.cjs --port=<p>` (başlık ve oyunda kök, tuval, başlık sahnesi ve
  kontrollerin alt kenarı ±1 px; `ios-kisa` iOS'un kısa kutusunu taklit eder). Chromium iOS hatasını kendisi üretmez: gerçek cihazda bak.
- **Grafikler** Ayarlar ve Mola'dan değişir. `game/graphics.ts` içindeki `auto` (Otomatik), `smooth` (Akıcı) ve `rich` (Ayrıntılı)
  cihaz tercihidir. `lib/storage.ts` kaydı yerel tutar. Bulut birleşmesine veya simülasyona taşıma.
  Otomatik seçim sınırlı cihazda hafif başlar. `FramePressure` ilk yükleme sonrası iki saniyelik aralıklarda yinelenen gecikmeyi izler.
  `Renderer` gerekirse önce çözünürlüğü, sonra ayrıntıyı düşürür. Akıcı hafif çizimi, Ayrıntılı zengin çizimi seçer.
- **Piksel bütçesi.** Bilgisayar ve tablette tuval ekranın kendi pikselidir (`SHARP_BUDGET` 7,8 milyon; 27 Aralık 2026, kullanıcı: "karakter HD durmuyor").
  Telefon da kendi pikselindedir (`PHONE_BUDGET` 3,9 milyon; 28 Aralık 2026, kullanıcı: "puslu gibi olmasın": 2,6 milyonda iPhone ekranın 0,93'ünde,
  Pro Max 0,83'ünde çizilip kesirli büyütülüyordu). Ekran kartı olmayan makinede 2,6 milyon, hafif çizimde 1,25 milyon. Telefonda görünen dünya eski bütçedekinden dar olmaz (`surfaceLayout`). Yetişemeyen cihaz,
  tuvali belirgin büyükse (`bluntHelps`) önce `BLUNT_BUDGET`e iner, sonra ışığı, en son
  hafif çizimi bırakır; görüş alanı düşüşte değişmez. İki ekran bütçeyi paylaşır.
  Ölçerken ekran kartını aç: yazılımla çizen başsız tarayıcı tam çözünürlükte zemini 28 ms gösteriyor, M4'te aynı kare 1,8 ms
  (`chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--ignore-gpu-blocklist'] })`).
  Tam sayı ölçeğini ve görünür dünya genişliğini koru. Büyük gölge, `filter` ve tam ekran katman eklemeden önce çizim maliyetini ölç.
- **Ölçüm.** `tests/camera.test.ts` farklı tazeleme hızlarında kamera hareketini, `tests/perf.test.ts` piksel bütçesini denetler.
  [Ekran turundaki](../skills/ekran-turu/SKILL.md) Node karşılaştırmasına şehir, DPR, grafik ayarı, oyuncu sayısı ve cihaz bilgisi ekle.
  `npm run verify:frames` ile hazır olmayan zemin hücresini (hedef 0) kontrol et. `npm run verify:perf` için üretim sunucusunda,
  çözücüler ve diğer ağır işler durduğunda ölç. Hedef p95 ≤ 20 ms ve 25 ms'yi aşan karelerin oranı en çok %2.
  Yazılımla çizimde gürültülü sonuçları aynı koşullarda tekrarla. Node çizim süresini, tarayıcı kare süresini ve cihaz deneyimini ayrı bildir.
- **Ters yerçekiminde düşülecek yer görünür (23 Aralık 2026, kullanıcı: "aşağıda düşülecek yer, geçilecek yer belli olmuyor … engeller
  tutarsız oluyor").** Tavandayken karşı yüzey yolun öbür yüzüdür: `acrossDepth` onu ölçer, yolcunun çizgisi %36'dan en çok %20'ye
  (`CAM.invMin`) çıkar. Tavanla zemin arası ekrandan yüksekse (Houston 19 karo, masaüstü 15, telefon ~11) kadraj yetmez: `game/edgeHints.ts`
  düşülen kenara kırmızı diş (diken, dipsiz çukur, açık gök) ya da açık çizgi + ok (basılacak yer) çizer; ters yürürken hep, ayaktayken
  çevirme kapısına 8 karo kala. Yeni ters yerçekimi parçasında arayı en çok 13 karo tut; görmek için `node scripts/preview.cjs <şehir> x,y --ters`.
- **Spor sınavının hedefi görünür (23 Aralık 2026).** Vurulmamış pota, lobut ve kaleler `CAM.sportNear` karo içindeyse kadraja çekilir
  (`poiShift`, `sportBox`); sığmayan için kenarda halka ve ok çıkar (`edgeHints.ts` `targetHint`). Hedefi atış yerinden en çok 10 satır yukarı koy.
- **Kayarken sakin kadraj (29 Aralık 2026, kullanıcı: "kayarken kamera çok hareket ediyor").** Bakış payı en çok `CAM.leadPace` (yürürken 170) ve
  `CAM.railPace` (rayda 90) px/sn ile kayar; kayak rayı zemin sayılır (çapa yolcuyla iner), dikey hedefi `CAM.railV` sınırlar; raydan havalanınca pay yere basana dek
  tutulur (`railTo`). Oslo'da yatay telefonda rayda kadraj 520 → 213, kancada (San Jose) 383 → 272 px/sn (p95). `leadPace` 150 denendi: dönüşte 0,8 sn ölçütü düşüyor.
- **Kadrajın hız tavanı (29 Aralık 2026, kullanıcı: "kamera o kadar hızlı hareket ediyor ki takip etmesi çok zor, düşüşlerde, dash'lerde").** Dikey hedef en
  çok `CAM.chaseV` (420 px/sn) ya da yolcunun hızının 1,1 katıyla kayar: 8 karoluk düşüşte kadrajın hızı 557 → 371 px/sn, ivmesi 8.800 → 2.000. Bedeli: uzun
  düşüşte yolcunun altı ilk 11 karoda açılır. Dash'te takip hızlanmaz (eskiden ×3): kadraj 100 → 297 yerine en çok ~205 px/sn'ye yumuşak çıkar, yolcu ekranda
  ~18 px öne geçer. "Dash'te yolcu ekranda yerinde kalır" eski kuralı geçersizdir; tavanı yükseltmeden önce `tests/camera.test.ts`'e bak.
- **Menüde zincir hesabı (29 Aralık 2026).** Tarihten türeyen seçim (`periodPick`) sabit günden bugüne yürür: her günün işi en ucuz hâliyle yazılır (özet öğe başına
  bir kez, sıralama yok), yoksa ekran her gün biraz daha geç açılır. Mağaza'da 404 → 58 ms. Uzun listede ekran dışı tuval `drawWhenIdle` ile çizilir.
- **Bant payı ve tepe ara değerli konumla (1 Ocak 2027).** Bacada yükselirken çapanın tepesi fizik adımındaki ayaktı, karakter ise ara değerli çiziliyordu:
  bant dışı payı 60 Hz'de sürekli, 960 Hz'de kare kare açılıp kapanıyor, çevik takip (`chase`) Hz'e göre ayrılıyordu (Şırnak masaüstü 13 px). Şimdi tepe yolcunun
  kendisiyse çizilen ayağı alınır (`stepFeet`), pay 0-4 px arasında kademelidir. 13 sekiş ritminin 960 Hz'e ortalama farkı 60 Hz'de 17-20 → 5-7, 120 Hz'de
  13-17 → 2 px; en kötü ritimde 60 Hz'de ~18 px kalır. Yeni eşik yazarken iki yanı aynı konumdan ölç. Yumuşatmayı `w.clock` farkına bağlama: kum saati dünyayı
  durdurunca saat de durur, yolcu ise oynar (`svy` denendi: kazanç yok, donmada kilitleniyordu).
