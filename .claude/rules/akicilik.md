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
  - "scripts/kamera-iz.ts"
---

# Akıcılık (kalıcı kural)

<!-- CLAUDE.md'den taşındı (26 Kasım 2026): bu dosya yalnız ilgili dosyalar okununca yüklenir. -->

Oyun her tazeleme hızında (60, 90, 120, 144, 240 Hz) ve her çözünürlükte aynı akar; kasma bir kez düzeltildi, geri gelmesin:

- Menüde arka plan en çok 30 Hz çizilir. Bu örnekleri cihazın kalite ölçümüne katma. `animatePreview` ekrandan çıkan
  küçük tuvalleri durdurur, düşük hareket ayarında ve kilitli yolcuda tek kare çizer. Görünürlük veya ölçü değişince tekrar çiz.
- **Zamana bağla, kareye değil.** Kameranın yatay yaklaşımı `approach()` (üstel, `Math.pow(keep, dt)`), dikeyi kritik sönümlü
  yay `spring()` (kapalı biçim: inişte, basamakta kadraj hızı sıçramaz, hedefi aşmaz; 25 Kasım 2026), sarsıntı `shakeOffset(t)`
  (zamanla dalgalanır, üstel söner, olaylarda `CAM.shakeGain` ile kısık: düşük kortizol). Kare başına `Math.random()` ile titreme ya da `Math.random() < p` ile olasılık yazma: yüksek Hz'de
  daha çok titrer, daha çok parçacık yağar. Olasılık için `this.chance(p)` (60 Hz karşılığı, saniyede aynı sıklık).
- **Kare temposu ve göz yorgunluğu (26 Kasım 2026).** Yüksek Hz ekranda (≥90 Hz) kareler düzensizse çizim sabit yarı hıza iner
  (`Game.tsx` kare temposu kilidi; fizik etkilenmez). Tam ekran beyaz parıltı en çok %4, sarsıntı varsayılan kapalı, alt kenarda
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
  sunucuyu kapat: `pkill -f "next start"` çocuk `next-server` sürecini kapatmaz, eski süreç portu tutar ve sayfa parçaları 500 döner.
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
  geniş yatayda %8,5, normal yatayda %7. Yürüyüş çizgisi (19 Aralık 2026, kullanıcı: "yer çok fazla göze geliyor"): masaüstü ve normal yatayda %73,5 (zemin şeridi ekranın ~%23'ü, test ≤ %25), geniş telefon yatayda ~%80 (üstteki bölüm daha çok görünür), dikeyde %46; üst bant masaüstünde %28.
  Düz yolda sıçrama ya da yukarı dash kadrajı oynatmaz: düşüşte alt bant çekimi, aşağı bakış (`lookDown(w, vh, floorY)`) ve tırmanış bakışı yalnız karakter son durduğu yüksekliğin gerçekten altına indiyse (ya da 2,5 karodan fazla yükseldiyse) devreye girer; yukarı dash'te `kickShift` kadrajı yere doğru yaslamaz (yukarı ve çapraz yukarıda dikey parça yarı güçle ileriye, yani yukarı). Bakış payı kritik sönümlü yayla (`leadSpring`) kayar, tersine bakış `turnHold` (0,12 sn) sürmedikçe dönmez;
  baca (`inChimney`) ve tırmanışta `cam.climb` ile yukarı açılır, karakter bandın dışına çıkınca (`cam.chase`) dikey takip çevikleşir ve hıza göre önden gider;
  hızlı düşüşte alt bant yükselir; ışın alıcısı yakındayken kadraja girer (`poiShift`); uzak doğuş/portalda kadraj kesilir ve kısa karartıdan açılır (`cutTarget`, `CAM.cutFade`).
  Dash'te takip üssü anlık kalır (yumuşatmak dash bitişinde karakteri ekranda 2 px geri çöktürüyordu; denendi). Azaltılmış harekette (`still`) bakış payı yarıya iner, ışın kadrajı kapanır.
- **Kamera telefonda sakin.** Bakış payı ekrana orantılı (`frameShape`), dönüşte yumuşakça kayar (`leadSpring`); ölü bölge
  kameraya değil hedefe uygulanır (`anchor`): ufak adımlar ve eşikte titreyen joystick kadrajı oynatmaz. Joystick'in yön eşiği
  pay ile çalışır (basmak 0,28, bırakmak 0,18). Sarsıntı küçük ekranda orana göre küçülür.
- **Kamera sakin ve her Hz'de aynı (19 Aralık 2026, kullanıcı: "kamera çok göz yoruyor, tutarlı olsun").** Ölçmeden kamera
  değiştirme: `npx tsx scripts/kamera-iz.ts [senaryo] [--hz 30,60,120] [--ekran telefon,masaustu]` çözücünün (boss'ta boss botunun)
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
  - Dash'te yatay üssün anlık değişmesi (dash başında kadraj hızı karakterle birlikte sıçrar) bilerek kaldı: karakter ekranda yerinde durur.
  - Ekrana basılan kamera `pixelSnap()` ile tuval pikseline oturur (zemin, katmanlar, nesneler aynı ızgara). **Değişti (19 Aralık 2026),
    tuval yoğunluğu:** bütçeye sığmayan ekranda `backingDpr` yoğunluğun tam bölenini seçer (bütçenin en az %40'ını kullanıyorsa): 1440×900
    Retina'da tuval 1,42 kat kesirli büyütülüyor, kaydırmada her kenar bir keskin bir yumuşak çizilip pırıldıyordu; şimdi 1 tuval pikseli = 2×2
    cihaz pikseli. DPR 3 telefon yatayda bölen çok düşük çözünürlük verdiğinden kesirli oran (~1,07) kaldı. **Değişti (19 Aralık 2026,
    aynı gün):** tam bölen yalnız görüş alanını %3'ten fazla değiştirmiyorsa seçilir (`surfaceLayout`): ölçek basamağı kayınca Retina
    dizüstünde ve iPad'de görünen dünya %9-10 daralıp genişliyordu. Görüş alanı keskinlikten önce gelir; yaygın Retina dizüstüleri ve
    iPad'ler bu yüzden kesirli orana döndü (`tests/perf.test.ts` görüş alanını bekler).
- **Efekt sesleri yumuşak.** Efekt dizileri setTimeout'la değil ses saatine (`at`) göre zamanlanır. Kare ve testere dalga efektte kullanılmaz (bip, yapışkan tuş uyarısı gibi duyuluyordu); efektler
  alçak geçiren süzgeçten geçer, aynı efekt 60 ms içinde ikinci kez çalmaz (`tests/music.test.ts` bekler).
- **Grafikler** Ayarlar ve Mola'dan değişir. `game/graphics.ts` içindeki `auto` (Otomatik), `smooth` (Akıcı) ve `rich` (Ayrıntılı)
  cihaz tercihidir. `lib/storage.ts` kaydı yerel tutar. Bulut birleşmesine veya simülasyona taşıma.
  Otomatik seçim sınırlı cihazda hafif başlar. `FramePressure` ilk yükleme sonrası iki saniyelik aralıklarda yinelenen gecikmeyi izler.
  `Renderer` gerekirse önce ayrıntıyı, ardından piksel bütçesini düşürür. Akıcı hafif çizimi, Ayrıntılı zengin çizimi seçer.
- **Piksel bütçesi.** `fitSurface` normalde 2,6 milyon, hafif çizimde 1,25 milyon piksel hedefler. İki ekran bütçeyi paylaşır.
  Tam sayı ölçeğini ve görünür dünya genişliğini koru. Büyük gölge, `filter` ve tam ekran katman eklemeden önce çizim maliyetini ölç.
- **Ölçüm.** `tests/camera.test.ts` farklı tazeleme hızlarında kamera hareketini, `tests/perf.test.ts` piksel bütçesini denetler.
  [Ekran turundaki](../skills/ekran-turu/SKILL.md) Node karşılaştırmasına şehir, DPR, grafik ayarı, oyuncu sayısı ve cihaz bilgisi ekle.
  `npm run verify:frames` ile hazır olmayan zemin hücresini (hedef 0) kontrol et. `npm run verify:perf` için üretim sunucusunda,
  çözücüler ve diğer ağır işler durduğunda ölç. Hedef p95 ≤ 20 ms ve 25 ms'yi aşan karelerin oranı en çok %2.
  Yazılımla çizimde gürültülü sonuçları aynı koşullarda tekrarla. Node çizim süresini, tarayıcı kare süresini ve cihaz deneyimini ayrı bildir.
