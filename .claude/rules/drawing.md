---
paths:
  - "game/heroDraw.ts"
  - "game/bossDraw.ts"
  - "game/terrainDraw.ts"
  - "game/render.ts"
  - "game/art.ts"
  - "game/atmosphere.ts"
  - "components/Figures.tsx"
  - "game/enemyDraw.ts"
---

# Çizim dili

- Hareketli oyuncu ve engeller vektördür ve **boyalı** görünür (25 Kasım 2026, kullanıcı kararı): siyah kalın mürekkep yerine dolgunun
  kendi koyu-sıcak tonundan ince dış hat, yumuşak hacim (sol üstten ılık ışık, gölgede serin-mor, iki kademe), ince kenar
  ışığı, ayak altında yumuşak temas gölgesi. `blob()` ve `stroke()` ortak fırçalardır; `heroDraw.ts` içindeki `soft` bayrağı
  boyalı görünümü açar (karakter, şehir insanı ve ona geçen çizimler). Yüzde göz, kaş, ağız koyu kalır (okunurluk). Siyah
  `INK` yalnız tehlikede kalır: diken, ok tuzağı (oynanışta keskin okunsun). Gradyan, `filter`, `shadowBlur` yerine düz
  yarı saydam katmanlarla hacim ver (ucuz ve boyalı durur).
- **Yolcu örtünün üstünde (27 Aralık 2026, kullanıcı: "karakter daha belirgin olmalı").** Işık örtüsünden sonra yolcu yarı saydam bir kez daha basılır
  (`HERO_CLEAR`); kenar ışığı gövdeye bitişiktir (`RIM`), ayrı bir hale gibi durmaz. `HERO_SIZE` 32'dir, iki karoluk açıklığın tamamı: büyütme.
- **Su (27 Aralık 2026).** Bütün sular aynı ışık ağını kullanır (`game/waterLight.ts`), doku bölüm açılırken boyanır. Suda yüzen çatlak taşın altında su
  taşın dibine dek çıkar, arada boş çentik kalmaz.
- Zemin (`terrainDraw.ts`): sıra başına ılık-serin hacim, sıcak koyu harç ve ince hat, derinlikte koyulaşan ve sadeleşen
  doku, sol yüz ılık / sağ yüz serin; yürünen kenarın altında açık ışık bandı her ekranda okunur. Hücre çizim süresi
  `node scripts/art/terrain.cjs --olc` ile ölçülür (25 Kasım: ~1,35 ms/hücre; 3 Aralık: ~1,9 ms/hücre, yük altında); taş taş yol çizmek bütçeyi aşar.
  **Kaplama kalitesi (3 Aralık 2026, kullanıcı: kaplama kalitesi artsın):** her taşın tepesinde ılık ışık bandı (`crown`), altında serin
  gölge (`belly`), ışığa bakan yüz (`facet`); birkaç karoluk bölgeler konuma bağlı ılığa/serine çalar (`wash()`, tekrar görünmesin);
  iç köşede yumuşak ortam gölgesi (karda mavi), dış köşede kenar ışığı; kapaklar (kar, ot) açık uçta yan yüze sarkar; tahta iskelede
  siyah hat yok, ahşabın koyusu ve damar. Malzemeler: `marble` (Manisa), `mossy` (Bolu), `canyon` (Erzincan); kapak `dry` (kuru ot).
  Atmosfer altında açık renkli malzeme griye kaçar: paletin `tile`/`tileLight`'ını bir ton sıcak seç.
  **İkinci adım (3 Aralık 2026, Tekirdağ/Gümüşhane/Tunceli sürümü):** boya dokusu (`grainOf`: kâğıt tanesi + kuru fırça, ölçek başına bir kez
  çizilen dikişsiz desen, dünya kafesine oturur; hücrede tek dolgu). Seyrek ayrıntı (`detail`: kılcal çatlak, liken, çakıl) yalnız yüzeye yakın
  taşta, karo başına konumdan türeyen tek zarla. Havaya düşen yarı saydam çizim (çıkıntı altı gölgesi `undersides`, tahta gölgesi, sarkıt)
  hücrenin kendi şeridine kırpılır, yoksa komşu hücreyle örtüşen payda iki kat koyulaşıp kare leke bırakır. Durgun suya bakan taş su
  hizasından aşağı koyulaşır (`damp`), havuz tabanına örtü (çimen, kar) çizilmez. Buz (`I`), ıslak taş (`i`), tek yönlü tahta (`=`) karo
  karo aynı görünmez (şerit, kabarcık, su izi konumdan türer). Malzemeler: `sand` (Tekirdağ kumtaşı), `schist` (Gümüşhane şisti, gümüşi
  damar), `karst` (Tunceli kalkeri). İnce taş örgüsü maliyeti katlar: taş alanı ~500 px²'nin altına inmesin (şist 3,3 → 2,15 ms).
  Ölçüm ~2,0 ms/hücre (yük altında). Föyde palet denemek: `terrain.cjs --pal=şehir:tile,tileLight,tileDark,tileTop`, kadraj `şehir@x:y`.
  Malzemeyle palet birlikte düşünülür: "koyu şist" sıcak bej paletle bej görünür; malzeme çizerine palet önerisi de sor.
  **Üçüncü adım (5 Aralık 2026, görsel revizyon).** Taş örgüsü ve tabakalar şehre göre kaymış kafeste çizilir (`seedOf`): aynı
  malzemeli iki şehrin aynı yerinde aynı taş durmaz; örtünün zarları da şehre göre kayar. İri biçimler (`forms`, 104x72 px
  kafeste göz başına tek zar): uzun çatlak, yağmur akıntı izi, toprakta gömülü taş ve mercek tekrar hissini kırar; duvara
  oturmuş iri blok SEYREK tutulur (sık olunca küçük tuğla örgüsünde üstüne yapıştırılmış panel gibi duruyor). Derinlik gölgesi
  doyan eğridir (`dark`), sert eşik yok. Taş örgüsünde sıra hacmi gradyanla değil sıra başına dört düz bantla verilir; buz da
  düz bantlıdır: zemine yeni gradyan eklenmez. Örtülü üst kenarın dış hattı örtünün kendi koyusundandır (ot koyu yeşil, kuru ot
  koyu saman, kar mavi-gri). Üst kenar silueti (ot yastığı, çiçek, yonca, başak, kardan çıkan ot ucu) yürünen çizgiyi en çok
  ~2 dünya pikseli aşar; dik, sivri, açık renkli şekil çizilmez (diken gibi okunur). Örtüden çıkan çizim (sarmaşık) kendi
  karosundan yatayda en çok 12 px, aşağı 2, yukarı 1 karo taşar. Şehrin örtüsü tahta iskeleye de konar (karlıda kar, çimenlide
  yosun). Yeni malzeme `granite` (Yozgat). Ölçüm yük altında eski sürümle arka arkaya yapılır (tek ölçüm ±0,1 ms oynar);
  sürenin çoğu `masonry()` içinde, bütçe oradan açılır. 5 Aralık: ~1,9 ms/hücre.
- **Su, bayrak, kapı (4 Aralık 2026, kullanıcı: görsellik artsın).** Ön tamponda piksel kalan üç oynanış öğesi ekran
  çözünürlüğüne geçti (`render.ts`, ön tampondan önce, ay canavarından sonra çizilir: nesne, ada, parçacık önde kalır).
  Su (`drawWaterHD`): sütun koşuları katman başına tek `Path2D`'de toplanır, katman başına tek dolgu (karo başına boyama yok);
  derinlik `DEPTH_BANDS` beş ince yarı saydam bant (gradyan yok), yüzey altında gök yansıması (`sky[2]`), kayan pırıltı, derinde
  ışık ağı, kıyı köpüğü. Yüzülen su dalgalı ve yuvarlak köpüklü; öldüren su düz, koyu, ucu öne kıvrılan sivri köpük dişli (diken
  gibi düz üçgen değil, yine de yüzülen sudan tek bakışta ayrılır); renk körü çizgileri gövdeye kırpılır. Zehirli su `mechDraw.ts`'te
  kaldı (`drawPoisonWater`). Bayrak (`drawFlagsHD`): bez dalgası tepe/etek eğrisi, kıvrımın ışıklı/koyu yüzü iki yarı saydam katman,
  ay ve yıldız kıvrımla oynar. Kapı (`drawExitHD`): şehrin taşından basık kemer, kemer taşları, kilit taşı, sol söve ılık sağ
  serin, nabızlı sıcak iç ışık, hale üç halkada (tek daire sert kenar bırakır). Ölçüm: su ~0,1-0,2 ms/kare (kayıt süresi).
- **Keskin arka plan (5 Aralık 2026, kullanıcı: görsel bir üst seviyeye geçsin, performans düşmesin).** Arka tampon dünya
  çözünürlüğünde değil `bk` katında tutulur (`render.ts` fitBack: zengin kademede 2, zayıf kademede 1; kademe oyun içinde
  düşerse tampon da küçülür) ve çizimler `setTransform(bk)` altında yine dünya pikseliyle konuşur. Ölçüm (yazılımla boyama):
  3 kat p99'u ~3 ms, 2 kat ~1 ms artırıyor; bu yüzden 2. Parallax katmanları doğrudan o katta çizilir
  (`buildLayers(city, k)`): `rect` tam piksel yerine 1/k piksele oturur (kesirli hesaplanan tepe, eğim, tel ince basamaklı
  çıkar), `disc` gerçek yay olur; sonra `paintLayer(…, sc)` ile boyanır. Tam sayılı döngüyle yazılmış piksel ayrıntı (çatı
  basamağı, dokulu yamaç) eskisi gibi basamaklı kalır ama keskindir: yeni katman yazarken eğimi kesirli hesapla, daireyi
  `disc` ile çiz. Katman tampon pikseline oturtulup yumuşatmasız basılır (kesirli örnekleme yazılımla boyayan cihazda
  pahalı). Gök tek yumuşak gradyan (Bayer bantları kalktı), bulut imgeleri 3 katta, `disc()` arka tampona da gerçek yay
  çizer (`setHiCtx`). Sokak süsleri (`drawDecor`: tezgâh, anıt, tabela) `prop()` ile bir kez çizilip imge olarak
  basılır: `propPaint.ts` `propPicture` aynı `rect`/`disc` çağrılarını hacimli biçime çevirir (`art.ts` `setVolCtx`: kendi
  koyusundan hat, sol üstten ışık, basamaksız eğik kenar). Saate bağlı süs kendiliğinden anlaşılır (iki ayrı anda farklı
  çıkıyorsa) ve saniyede 12 kez yenilenir; ölçü tuvaline (`PROP_W`x`PROP_H`) sığmayan süs doğrudan çizilir. Fener ve ağaç
  `townStreet.ts`'tedir: bölgeye göre 11 lamba ve ~21 ağaç, `TOWNS` tablosu şehri lambaya ve parça parça ağaçlara bağlar; yeni
  dünya şehri kendi sahnesini `streetScenes.ts`'e yazar. Taç balon gibi çizilmez, `marketArt.ts` `leafCrown` fırçasıyla dökülür. Süs çiziminde yan etki (listeye ekleme, parçacık) olacaksa
  `prop()`un dışında bırak (fener ışığı, dost hayvan). Küçük resim ve düzenleyici (`MapThumb`, `editorScene`) 1 katta kurar.
  `paintLayer` içinde piksel dizini `k` adlı değişkendir: ölçek parametresine `k` deme (gölgelenir, bütün gövde kenar ışığı
  rengine boyanır; bu turda oldu).
- **Sokak sahnesi boşlukta durmaz:** `render.ts` `sceneShift` tabanı zeminden taşan ya da duvara giren resmi içeri kaydırır, hiç sığmayanı çizmez. Oyunda gerçeği olan bir şey (pota, halka, düğme)
  gerçeğinin yanında dekor olarak çizilmez, hedef sanılır (Los Angeles, elle oynandı).
- Birimler: karakterler 100 birim boyunda (ayak tabanı orta noktası 0,0); boss’lar dünya pikselinde
  (gövde kutusunun taban ortası 0,0; `setInkWidth` dış hattı ona göre inceltir); zemin dünya pikselinde, parça parça önbellekte.
- **Boss malzemesi dokudan gelir (1 Ocak 2027).** Ortak ışık (`bossLight`) malzeme başına bir kez boyanır: `STUFF` şehrin boss'unu metal, taş, ahşap, kürk, tüy, sır
  ya da hamur sayar, `surface` o malzemenin izini (cila şeridi, taş oyuğu, damar, kıl, tüy sırası) ışığa katar. Yeni boss'un belirgin bir malzemesi varsa `STUFF`a yazılır (kar, kumaş, sis: yazılmaz, düz fırça izi alır). Doku `warmStep`te önceden boyanır, `recover`da bırakılır.
  Kenar ışığı iki yandadır (sol üst ılık, sağ alt serin: koyu boss koyu arkadan ayrılır). Çok sayıda ince çizgi `marks`, benek `dots` ile tek boyamada konur.
- **Yetenek nesneleri tek dil (1 Ocak 2027).** `drawThing` halkaları `hoop`, dolum göstergesi `refill` ile çizilir (dolarken içinde yeteneğin soluk simgesi durur). Çizim
  değişince `scripts/art/glossary.cjs` ile sözlük şeridi yeniden basılır.
- **Boss hacmi ortak fırçadan gelir (5 Aralık 2026, görsel revizyon).** `bossDraw.ts` içindeki yerel `blob` gölgeyi iki
  kademede (geniş serin-mor + dar koyu çekirdek) ve ışık yanında kenar ışığıyla verir: tek kırpma, üç düz bant (dördüncü
  ılık bant pahalı ve az görünür, eklenmedi). Işık ekranda hep sol üstte: aynalanan çizimde yön `LIT` ile düzeltilir, elle
  konan parıltı `gloss()` ile yazılır. Temas gölgesi `groundShadow`dur (boss çizimi kendi gölgesini çizmez; dalış gölgesi
  oynanış işaretidir, küçülmez). Siyah `INK` boss'ta yalnız göz, kaş, ağız ve öfke damarında; yıldız, ter, buhar, Zzz kendi
  renginin koyusundan hat alır. Kırpma (`clip`) pahalıdır: ayrıntı `hair` / `dab` / `gloss` ile kırpmasız yazılır
  (~0,12 ms/çizim, yazılımla boyamada). İlk defterin boss çizimleri yenilerden kısa (40-60 satıra karşı 150-200): sonraki
  görsel turda öncelik onlarda; 5 Aralık'ta 12'si elden geçti (Galata Martısı, Pişmaniye Yumağı, Dicle Karpuzu, Kırkpınar
  Davulu, Malatya Kayısısı, Yazma Kalıbı, Dev Çekiç, Aspendos Maskesi, Göbeklitepe Dikilitaşı, Nemrut Lav Taşı, Ağrı Kartopu,
  Körfez Ahtapotu); ikinci geçişte son 20 şehrin boss'ları ve kars, van, gaziantep, mersin, ordu, trabzon, ardahan, eskisehir.
  Yüz oyundaki boyda okunsun: önden yüzde göz yarıçapı en az ~2,2, profil başta ~2,1 dünya pikseli.
- Ruh hâli bütün boss’larda aynı okunur: öfkeli kaş (saldırı), titreme (işaret), sarmal göz + yıldız (yorgun), kapalı göz (uyku).
- **Ekran her karede temizlenir, GPU sıfırlanınca önbellek yeniden kurulur (16 Aralık 2026, kullanıcı: "grafikler bazen saçmalıyor,
  hiçbir zaman bu moda geçmemeliyiz; oyundaki bazı şeyler de kayboluyor").** Tarayıcı grafik belleğini boşaltınca (sekme arka planda,
  bellek darlığı, sürücü) bütün 2D tuvallerin içi silinir: manzara, katmanlar, süsler, zemin hücreleri boş kalıyor, ekran temizlenmediği
  için ışık her karede üst üste binip parlak sise, hareket eden her şey ize dönüşüyordu. Şimdi `render()` ana tuvali her karede gökle
  doldurur (manzara boş olsa bile önceki kare kalmaz); `contextrestored` olayında ve sekmeye dönünce bir pikselli nöbetçi tuval
  silinmişse `Renderer.recover()` bütün önbellekleri bırakır (`skyCache`, katmanlar, süsler, zemin, bulut, gelgit yatağı, insanlar,
  atmosfer, `terrainDraw.ts` `dropTerrainCaches`). Yeni kalıcı önbellek tuvali eklersen `recover()`a da yaz. Yeniden üretmek:
  `?debug` ile `__mk.renderer().skyCache.cv`yi boş tuvalle değiştir; düzeltmeden önce görüntü kullanıcının ekranıyla aynıydı.
- Çizim sırası (`render.ts`): arka tampon (gök, bulut, parallax, süs; `bk` katında, keskin) → HD zemin → mekanik katman (`mechDraw.ts`: su, karo, ray, tahta,
  plaka, parçacık; ekran çözünürlüğünde) → ön tampon (yalnız tam ekran örtü varsa) → boss → karakterler → atmosfer (ışık, renk tonu, süzülenler, vinyet) →
  yazılar. Düşük çözünürlüklü katmanlar tam piksele, HD katmanlar kesirli kameraya çizilir.
- Fizik sabit adımlıdır; çizim `capture()` / `blend()` ile adımlar arasında ara değerlenir. Yeni hareketli nesne
  eklersen ikisine de ekle, yoksa yüksek tazeleme hızında titrer.
- Çizimde her şey saate bağlıdır: kare başına `Math.random()` titremesi ya da `Math.random() < p` yok (`shakeOffset`,
  `this.chance(p)`); pahalı çizim kare içinde tek seferde yapılmaz, önbelleğe bütçeyle önceden çizilir (`.claude/rules/smoothness.md`).
- Tuval piksel bütçesiyle çizilir (`backingDpr`, `PIXEL_BUDGET`); yeni tam ekran katman, `filter` ya da büyük gölge eklemeden
  önce `node scripts/verify-perf.cjs` ile ölç (üretim derlemesinde).
- Yeni piksel sprite ekleme: karakter, insan, boss, zemin, düşman, dost hayvan ve toplananlar vektördür
  (`heroDraw`, `bossDraw`, `terrainDraw`, `enemyDraw`). Piksel kalan yalnız arka plan katmanları ve sokak süsleridir.
- Kısa ömürlü his efektleri `render.ts` `Fx` listesindedir (27 Kasım 2026): sert inişte yana açılan toz bulutu, bayrak
  göndere çekilince ılık ışık halkası, suya dalışta yüzeyde halka (sim'in `dip` olayı, yalnız çizim + ses), karlı şehirde ayak
  izi, hatıra / pul / nazar alınınca HUD'a (hatıra simgesi `data-hud-items`) ya da "bulundu" kartına uçan pırıltı. Hepsi
  renderer saatine bağlı (`at` + `life`), ana tuvalde vektör, en çok `FX_MAX`; "hareketi azalt" açıkken pırıltı uçmaz.
  Yeni kısa efekt eklerken `particles` yerine buraya ekle.
  **Zemine göre koşu tozu (18 Aralık 2026):** adımın tozu zeminin cinsinden gelir (`render.ts` `groundKick`, `terrainDraw.ts` `groundCap`): karda
  beyaz toz, çimde yeşil çim kırıntısı, kuru otta saman, ıslak taşta (`p.onWet`) damlacık + küçük `ripple`, başka yerde ılık toz. Tablo sabit, kare
  başına yeni nesne yok, "hareketi azalt"ta kapalı. Kaplama föyü (10 şehir, `terrain.cjs --olcek=6`) bu turda belirgin kusur göstermedi; baklava
  damgası ve üçlü keski izi kasıtlı, seyrek ayrıntıdır (`detail`, `forms`): tekrar sanıp silme.
- **Zemin parça parça değişir (18 Aralık 2026, kullanıcı: kaplamalar oyun boyunca aynı hissettirmesin).** `terrainDraw.ts` zemini bölgelere ayırır
  (`Region`: görünüş, palet, taş tonları, örgü kayması, taş boyu `bw/bh`, kırık köşe `chip`, yüzey izi yoğunluğu `dress`, örtü kalınlığı `capK`).
  Bölge 0 şehrin kendi görünüşü, sonrası yol parçalarının varyantları, (varsa) sonuncusu meydan yolu (LOOK2, sert dikiş). Parça sütunları
  `LevelDef.parts` (levels.ts `partStarts(road)`; yalnız `map: roadMap(...)` kullanan şehre `parts: partStarts(xRoad)` yaz); `parts` yoksa konumdan
  türeyen 34-110 sütunluk pencereler. **Hiçbir kayıt gerekmeden** her şehirde parçadan parçaya `autoPart` (palet içinde ton kayması, taş boyu, çatlak
  ve yosun yoğunluğu, örtü kalınlığı) gelir. **Elle varyant (çizer):** `PART_LOOKS[şehir] = [null, {mat, cap, pal | tint: [renk, oran], bw, bh, chip,
  dress, capK}, ...]`; i. öğe i. yol parçası (`null` = düz şehir görünüşü, `undefined`/eksik = otomatik); `mat`/`cap` ile başka taş ya da örtü seç
  (sur taşı -> liman kayası -> yamaç kalkeri gibi), `tint` ile paleti şehrin renk ailesinden çıkarmadan çek. Parça sınırı düz dikiş değil, satır
  satır +-2 karo oynayan tırtıllı geçiştir (`RAG`, `joinShift`; örgü bağı gibi); hücre bölgelerini kırpmayla ayrı ayrı çizer, tek bölgeli hücrede maliyet
  yok. Yazılmış: dubrovnik, sevilla, krakov, hanoi, isfahan, dubai. Henüz çizilmemiş kopenhag, quebec, cartagena, valparaiso `PART_LOOKS`e
  eklenir (parça sırası `game/cities/<id>.ts` `chunks` sırası); yeni bir `PART_LOOKS` kaydı LOOK2'den (meydan yolu) ayırt edilir olmalı.
  Ölçüm (`terrain.cjs --olc`, 6 şehir): 0,76 -> 0,82 ms/hücre (+%8).
- **Şehirler birbirine benzemesin (benzerlik denetimi).** `node scripts/run.mjs scripts/audit-looks.ts` taş türü + örtü + palet uzaklığını (`game/groundLooks.ts`)
  en yakın çiftten sıralar; `tests/groundLooks.test.ts` çizilmiş şehirler arasında uzaklık < 17 olan çifti reddeder. Yeni şehrin `LOOK`u mevcut bir
  şehirle aynı taş ve örtüde ise paleti ya da taşı ayır.
- **`geo` örtüsü (Nazca):** taş silmenin altında koyu cilalı çakıl kuşağı ve onu yaran tek açık çizgi (sarmal, zikzak, basamak; `nazcaLine`). Şerit ailesindendir; yosun ve ot almaz.
- **`salt` örtüsü (Uyuni):** kenardan sarkan kalın beyaz tuz kabuğu, çokgen çatlaklı (`uyuniCrust`). Kar ailesindendir; alt kenarı alçak dalgalı kalır, sivrilirse diken sanılır. Yosun ve ot almaz.
- **Uyuni parçaları:** `aguayo` örtüsü (kenardan sarkan dokuma yolluk), `PartLook.mirror` (tavanda yürünen alt yüzde gök yansıması, `skyMirror`).
- **Şian parçaları:** `thunder` örtüsü (siyah taşta bronz meander), `PartLook.eave` (çıkıntının altı saçak: `EAVES` gri, yeşil, sarı, bronz). Hâl taşları `SKINS.bronze` ile bronz çerçeve ve oymalı taş kapak olur; nöbet taşı `clay` (toprak asker).
- **Kurulu yüzeyler (`Look.sheet`):** `rust` ve `panel` perçinli sac, `tile` havuz fayansı, `box` konteyner istifi, `truss` yörünge kirişi, `books` minik kitap rafı, `glyph` kaya resmi (taşı örtmez, üstüne kazınır), `glass` alev yansıyan cam (Bakü); Kanazawa: `twist` burgulu ahşap, `fish` buzlu balık kasası, `lattice` kafesli cephe, `namako` baklava sıva (yalnız 12. satırın üstü), `komo` hasırlı toprak duvar, `dojo` koyu tahta, `cast` düz beton (derinlik gölgesi hafif); Dunhuang: `rammed` dövme toprak, `yardang` rüzgâr oluğu, `dune` kumul (örtü `dune`), `fresco` boyalı pano, `scrolls` tomar rafı, `coffer` boyalı tavan (`CEILING_WALK`: yürünen alt kenar en parlak yer). Taş örgüsünün üstüne kaplanır, dünya konumundan türer (Houston, Uyuni). `brass` örtüsü pirinç şeritli kuşak, `mud` kuru çamur kabuğu.
- **Hafıza ve yankı:** `glow` 0 iken gerçek ve sahte hafıza taşı birebir aynı çizilir; gösterirken gerçeğin gözü altın yanar, sahte saydamlaşıp gözünü kapar. Yankı plakasının arması havada durur, yankı siluetinin çevresinde halka vardır (`drawEchoHalo`). Oda: `lid` yatay yankı kapısının altı, `deep` parçanın son sütununa dek salon. Kum saati koyu madalyon içindedir; dünya durunca soğuk çerçeve ve havada asılı kum taneleri (`stillAir`), bitmeye yakın taneler düşer.
  Yankı yönünü kapıda bir anda değil gövde ortasından dönerek değiştirir (`echoTurn`); baş aşağı çizimin başı zemine gömülünce kullanıcı onu yere giren
  küçük yolcu sandı (23 Aralık 2026). Halka gövdenin ortasındadır, yankı ilk göründüğünde adı yazar ("Yankın: Seni Tekrarlar").
- **İnce hava (tek satırlık `V`):** `mechDraw.ts` `thinAir`, uçları kıvrımlı yatay akım ve üstünde tüy; iki satır ve fazlası kehribar sütun kalır. Küçülen yolcunun arkasında `drawSmallLight` ışığı durur. Nöbet taşı `fire` (yanan ocak, sönükte duman).
- **Parça başına eşya ve yüzey izi: `PART_PROPS` (18 Aralık 2026, kullanıcı: her ayrıntı farklı öğe ve doku taşısın).** `game/terrainProps.ts` yürünen kenara
  eşya (saksı, fener, sandık, varil, korkuluk, bank, çuval, taş yığını, kamış, saman balyası, kar/kum yığını, kâğıt fener, bolluk), duvar yüzüne afiş, bayrak, levha,
  duvar feneri, sarmaşık, sızıntı izi ve yüzeye bir iz (`wet` su birikintisi, `moss` yosun, `rust` pas, `dust` kum) koyar. **Hiçbir kayıt gerekmeden** her şehrin her parçası
  `autoProps` ile kendi takımını alır (kapak ve taşa göre havuz: sokak, yeşil, kar, kuru, Asya; parçadan parçaya üç eşya, iki duvar öğesi, bir iz değişir).
  Elle yazmak için `PART_PROPS[şehir] = [parça0, parça1, ...]` (sıra `PART_LOOKS` ile aynı: i. öğe i. yol parçası; `null` = o parçada hiçbir şey yok, eksik = otomatik):
  ```ts
  hanoi: [
    { props: ['pot', 'paperLamp', 'crate'], wall: ['vine', 'poster'], accent: 'moss', hue: '#d8483e' },
    { props: ['paperLamp', 'planter', 'sack'], wall: ['poster', 'banner', 'bracket'], hue: '#e0a030', density: 0.2 },
    null,
  ],
  ```
  Alanlar: `props` (yürünen kenarda, konuma göre biri seçilir), `wall` (duvar yüzü), `accent`, `hue` (kumaş, çiçek, şerit rengi), `hue2` (saksı kili), `density` (karo başına eşya
  şansı, varsayılan 0,16; eşyalar hep 3+ karo arayla), `wallDensity` (0,05). Yerleşim tamamen konumdan türer (`siteAt`, `wallAt`): aynı yer hep aynı eşya, önbellek ve düzenleyici (`adopt`) bozulmaz.
  Kurallar (motor uygular, `tests/terrainProps.test.ts` pinler): eşya yalnız düz taşta, üstünde iki boş karo, iki yanı da yürünen kenar olan karoda durur (yalnız tek basamak ya da kenar köşesinde yok);
  bant, vals, zehir, su, mağara, dikenin ve ok tuzağının yanı ile kişi, tabela, bayrak, hatıra, nesne ve sokak süsü (`decor`) sütunları boş kalır (`keepOut`); hiçbir eşya 24 px'i, çoğu 12 px'i geçmez
  (platform ya da tehlike gibi okunmaz); her şekil kendi karosunun en çok 4 px (`SPILL`) dışına taşar ve **yalnız o karonun hücresi çizer** (komşu hücre çizmez: yarı saydam gölge ve ışık hücre
  dikişinde iki kat koyulaşmaz; yarı saydam yeni öğe de bu kurala uyar). Kar kapaklı şehirde eşya üstüne kar kapağı alır. Zengin kademede (`TerrainHD` 5. parametre `rich`, render `tier === 2`)
  temas gölgesi iki katmanlı, parıltı ve fener ışığı var; temel kademede yalnız şekil. Yeni eşya: `PropKind`a ekle, `drawProp`ta çiz (≤ 24 px, tek karo, ~100 çağrı altı), `PROP_KINDS`a yaz; test sınırları kendiliğinden denetler.
  Föy: `node scripts/art/props.cjs out.png [--snow] [--basic]` bütün eşyaları tek PNG'de gösterir. Ölçüm (`terrain.cjs --olc`, 8 şehir, eski/yeni yan yana 3 tur): 0,869 -> 0,861 ms/hücre (gürültü içinde).
- **Zemin eşyası hacimlidir (1 Ocak 2027, kullanıcı: "eşya çizimleri çok iyi olsun").** `terrainProps.ts` ortak fırçaları: `body` ve `round` (ılık yüz, iki kademe gölge, yansıyan gök ışığı), `marks`, `dots`. Hacim ve malzeme
  (damar, perçin, dokuma, sır) yalnız zengin kademede çizilir, temel kademe şekli ve ayırt edici izi verir. Kum, kanyon ve tüf tabakalarında derinliği şerit dolgu verir; uzun dikiş hattı çizmek pahalıdır (2,8 → 2,4 ms/hücre).
- **Parça dikişi (18 Aralık 2026).** İki parça katı taşın içinde buluşunca tırtıllı geçiş artık usta dikişi gibi okunur (`joinSeams`: ince koyu derz, alt-sağ bloğa ortam gölgesi, üst-sol bloğa ışık kenarı;
  opak taş üstünde çizildiği için iki hücrenin örtüştüğü payda iki kat olmaz). `pflaster` (Berlin kaldırımı) kenarları tam cihaz pikseline oturur (adım, derz ve sıralar `scale`e göre yuvarlanır): 1,25 px adım
  2-4x ölçekte piksel altı aralıklar bırakıp moiré ağı yapıyordu. Arka plan `paintLayer` uzak ve orta katmana hava perspektifi katar (tabana doğru ışığın rengine çalan pus, yakın katmana yalnız hafif, eşit bir pus (`softenLayer`; renkli evleri sık dizilen Porto, Valparaíso gibi katman `busyness` ölçüsüyle biraz daha); katman başına bir kez, kare maliyeti sıfır).
- Oyuncu ve Co-op ortağı çevreden ince açık kenar hattı + dışında yumuşak koyu gölgeyle ayrılır (`render.ts` `RIM`, `paintRimLite`;
  30 Kasım 2026, kullanıcı: karakter çevreden belirgin olsun). Şehir insanında hat yoktur: kim oynanıyor tek bakışta okunur.
  Zengin kademede tam çözünürlükte (28 Aralık 2026, kullanıcı: "çok daha net olsun"; yarım silüet büyüyünce çevrede bulanık hale kalıyordu), öbürlerinde
  yarım çözünürlükte kurulan hat (`paintRimLite`; keskin `paintRim` 22 Aralık 2026'da kalktı). Kaydırma tam piksele
  yuvarlanır. Ölçüm (DPR 2, yazılımla boyama, `profile-render --kapat=paintRimLite`
  ile arka arkaya açık/kapalı): yumuşak hat kare başına ~0,7-1,6 ms, temel kademe p95 8-10 ms (hedef 20). Bedel alandan değil, karakter tuvalinin okunmasından ve
  tuvalden tuvale kopya sayısından gelir: yarım çözünürlük bedeli yarıya indirmedi. Hattı ucuzlatmak için kopya sayısını azalt.
  **Hat tek yanlı kenar ışığıdır (14 Aralık 2026, kullanıcı: "karakter kâğıt gibi durmasın").** Açık hat ince ve yalnız sol üstte, koyu ayrım her yönde eşit ve ince (`RIM_DIAG` dört çapraz, `darkA`, `darkW`): dört yöne eşit açık hat karakteri
  kâğıttan kesilmiş çıkartma gibi, tek yöne kayan koyu gölge karton kalınlığı gibi gösteriyordu.
  Oyuncu 31, şehir insanı 27 dünya pikselidir. Ayak tabanı ve 12×14 çarpışma alanı sabit kalır. Koşu adımı, tutunma, konuşma balonu ve enerji yayı aynı boy sabitine bağlıdır.
  Birinci oyuncunun çevresi altın, ortağınki açık turkuazdır. Düşük grafik ayarında ortak zemin gölgesi okunurluğu korur.
- Balonun sağ altındaki "Devam/Kapat" tuşuna telefonda dokunulur, farede tıklanır (`render.ts` `tapDialog`, 27 Aralık 2026). Mekanik kartı ekranda görüneni
  söyler: karonun çizimi şehirde başka bir şeyse (Havana'da bant araba, Cusco'da ray kaya) adı `tips.ts` `LOCAL_TITLE`'a yazılır.
- Konuşma balonu ve tabela "aşağı"yla ilerler, son sayfada kapanır, yeniden basınca baştan açılır (`signGate.ts` `turnPage`, 27 Aralık 2026);
  köşedeki küçük ok bunu gösterir. Madalya saati konuşurken durmaz: saat herkes için aynı işler.
- Teleferikte asılma `heroDraw.ts` `cablePose` (30 Kasım 2026, kullanıcı: eski poz çok kötüydü; kollar boyun 2,6 katına
  uzatılmış düz bir V'ydi): eller başın üstünde telde, biri önde biri arkada; kollar ters kinematikle normal boyda, dirsekler
  dışa bükük, yüz açıkta; baş telin altında (`CABLE_Y`). Eller telin sarkmasına oturur (`heroDraw.ts` `cablePose`).
- Yükselen hava (`V`) ılık turuncu sütun, yukarı kıvrılan hava şeritleri, alt ucunda ızgara, tepesinde buğu ve sütunlarda yukarı akan çift "^" ok başları (`mechDraw.ts` `chevron`, saatle kayar); şelale (`;`) serin turkuaz, ivmelenen damlalar ve aşağı akan çift "v" ok başları (18 Aralık 2026, kullanıcı: düz oklar yerine daha görsel ve anlaşılır): hangisinin taşıdığı, hangisinin ittiği tek bakışta okunur (`render.ts` `drawLift`, `drawFalls`; 1 Aralık 2026).
  **Havada pozlar (5 Aralık 2026)** dikey hıza göre akar (`heroDraw` airPoseInto): kalkış ve yükselişte kollar bacağın tersine (yüz açık),
  tepede asılı an (dizler toplu, yakın kol önde bükük), düşüşte uzak kol yukarı-geride, yakın kol önde bükük (yakın kol yüzün ve sırttaki
  saçın önünden geçmez: telefonda saç üstünde şerit gibi duruyordu), inişe az kala preland. Kanat zıplamasında kollar bir an kalkıp
  `POSES.beat`e vurur (`render.ts` flapAt, FLAP_T). Uçarken (tüy, termal, Süzülüş) `POSES.soar` üstünde gerçek kanat çırpışı: iki kol birlikte
  iner kalkar, ön kol geriden izler, güçte geniş ve hızlı, termalde dar ve yavaş; evre `HeroAnim.wingPh`te (hız değişince kol sıçramaz).
  Zıplarken, inerken (boy düşüş hızıyla sürekli) ve duvardan sekerken yumuşak toz (Fx puff/ring). Dash izleri ayrı tuval gerektirmez. Başsız tarayıcıda zengin kademenin ekran görüntüsü boş düşer; `preview.cjs` tuvali toDataURL ile basar. Halatta omuz IK'ı
  çizimdeki gerçek omuzdan (`climbPose`, eskiden 15 birim aşağıdaydı, kollar uzuyordu).
  **Dash ve canlılık (5 Aralık 2026, görsel revizyon).** Dash pozu yöne göre hamledir: yatayda yakın kol çenenin altından
  yöne uzanır, uzak kol ve arka bacak geride akar; yukarıda uzak kol başın ardından uzanır; çapraz aşağıda uçan tekme (yöne
  uzanan yakın kol yüzü örtmez). Dört evre (`render.ts` heroAnim): hazırlık (`DASH_GATHER`, gövde toplanır ve yönün tersine
  1,6 px çekilir, yalnız çizim) → gerilme (zarf dash'in ~%30'unda tepede) → iz → çıkışta sıfırın ötesine geçip oturan
  toparlanma; "hareketi azalt" açıkken çekilme ve basılma yok, gerilme yarım. İki oyuncunun `DashTrail` izleri birbirinden bağımsızdır.
  Art arda hızlı sağ solda (iki fren arası 0,35 sn'den kısa, `WIGGLE`) kollar savrulmaz, fren `skid` pozuyla çizilir (27 Aralık 2026, kullanıcı).
  Yön değişimi, ışınlanma, ölüm ve şehir değişimi önceki yolu keser. Yerdeki tozu havada üretme.
  Uçuş ve süzülüş halkaları karakterin arkasına çizilir. Kalan süre yayı sağda biter.
  Uçarken gövdenin yöne yatması `HeroAnim.fly`'dan gelir (pozun `tilt`'ine yazma, giriş çıkışta
  sıçrar); kulaç altı anahtar pozdur, gövde dalgalanması `tilt`/`head` ve `holdPose`'ta. Bekleme canlıdır (`stance.ts`
  idlePose): nefeste gövde %1,2 esner, üst gövde salınır (ayak kaymasın diye `lean` değil `tilt`), esinti, göz ucuyla bakış.
  **Yolcuya özgü hareket üslubu (11 Aralık 2026, `game/heroMoves.ts` `moveStyle`):** fizik herkeste aynı, çizim değil. Lina
  koşarken tam zıplamanın tepesinde her seferinde öne takla atar (`wantsFlip`: koşu hızının ≥%60'ı, kalkış hızının ≥%85'i, altta 30 px
  boşluk; 14 Aralık 2026'ya dek 1,6 sn bekleme vardı, art arda zıplamada bir atıp bir atmıyordu, kullanıcı tutarsız buldu; `flipAt`, `TUCK`:
  açı smootherstep (toplanınca hızlanır, açılınca yavaşlar), toplanma ilk %20'de gelir, ortada sıkı top, son üçte birde gövde açılıp ayaklar yere uzanır;
  duvardan sekişte, dash'te, uçarken ve hareketi azalt'ta yok), yatay dash'te süzülür (`GLIDE_DASH`), inişte sığ çöker ve küçük seker (`hopAt`; yüksekten düşünce yerde takla yok, 21 Aralık 2026, kullanıcı:
  "yukarıdan düşünce takla atıyor"); baca sekmesinde gövde her basışta aynı ölçüde karşı duvara eğilir (`hopRot`, yumuşak geçiş), dönüş
  tekmesi ve duvar sekmesi/zincir gösterisi baca sekmesinde tetiklenmez (kullanıcı: art arda basınca tutarsız ve kötü hissettiriyordu), kısa
  adım atar; Teo omuz atar gibi dash atar (`SHOULDER_DASH`), uzun adım, az seken gövde. Misafir yolcular (12 Aralık 2026) iz
  bırakır (`trail`, çizimi `render.ts` `trail`/`trailLand`): Defne baharat ve buhar, Ayaz yay çizgisi ve halka, Lale boya lekesi
  ve damla. Kendi eşyaları `role` (`pan` bakır tava, `kemence`, `paint` boya çantası; sırt aksesuarı takılınca gizlenir), kendi
  başlıkları `own` (`withOwnHead`: baş boşken Defne bandana, Lale lale tokası). İmza çizimleri anahtar karelidir (`forkAt`,
  `brushAt`; kol `heroMoves.ts` `armTo` ile ele gider). Yeni yolcu üslubu `STYLES`e yazılır, föyün 6. ve 7. sırasında görünür
  (`scripts/art/sheet.cjs`), `tests/heroMoves.test.ts`.
  Uzuv ucunun yuvarlak başı komşu parçadan taşmasın (paça bileğin 2,4 birim üstünde biter, yoksa botun altında top görünür).
  **Yüzme, koşu, kayma (ikinci geçiş).** Yüzme serbest stildir (`swimStrokeInto`): kollar sırayla döner, el yolu omuz
  çevresinde elips, kol iki kemikli ters kinematikle oturur ve dirsek hep aynı yanda kalır; bacak çırpışı süreklidir, omuzlar
  uzanan kola döner (`twist`). Kulaç ile suda durma (`swimTreadInto`) arasında ağırlıkla geçilir (`holdPose` `st.k`), sudan
  çıkışı `HeroAnim.swimRot` taşır: suda poz ya da gövde tek karede değişmez. Koşuda adım başına %2,8 basılma/uzama
  (`RUN_SQUASH`; fazlası lastik gibi durur), tuş bırakılınca kısa kayma (`POSES.skid`). Yukarı dash'te uzak kol başın ardından
  dümdüz yukarı uzanır; kol uzaması 1,36'yı geçerse yumruk karakter tuvalinin (`paintHero`) dışına taşar. `copyPose` `reach`
  değerlerini hedef tamponun kendi dizisine kopyalar. İki poz birbirinin kol mesafesini değiştirmemeli.
  Geçişe bakmak için oyun içinden film şeridi çek (rAF'ta oyuncunun çevresini kırpıp yan yana basan betik); föy tek pozu gösterir.
- **Dönüş hacimlidir, kâğıt değil (14 ve 21 Aralık 2026, kullanıcı: "karakter kâğıt gibi durmasın, sağ sol yaparken akıcı olsun").**
  Çizim yatayda ezilmez, kendi hacminin üstünde döner (`game/yawWarp.ts`): baş küre, gövde silindir sayılır; `YawCtx` tuvalin önünde durur ve
  yalnız yol noktalarını kaydırır. Dış hat yerinde kalır, içi döner: uzak göz açılır, kulak kenara kaçar, fermuar ortaya gelir. Tam önde (yaw 1)
  çizim simetriktir, aynalama o karede yapılır ve göze görünmez. Saç, şapka, gözlük, çanta çizen işlevler değişmeden döner. Yeni çizim
  işlevi `YawCtx`te olmayan bir tuval yöntemi kullanırsa (`arcTo`, `drawImage`…) oraya eklenir. Eğri (`YawShape`) artan olmalı, uçları sabit.
  Zaman çizelgesi `turnChain.ts` (`TURN_A/F/B`): önce baş, sonra göğüs, en son kalça; kol, saç, atkı ve sırt eşyası yayla oturur.
  Koşarken ani dönüşte ön duruşa atlanmaz, gövde koşu pozunu bırakmaz; ön duruş yalnız yavaşken. Açılırken geri dönülürse aynı açıdan döner.
  Beklerken gövde üç çeyreğe yarı döner (`REST_YAW`). Mağaza döner sahnesi de `drawHero` `yaw`'ını kullanır; `heroTurn.ts` yalnız arka görünüşü (`drawHeroRear`) çizer.
  **Önden yüz yandaki yüzdür (22 Aralık 2026, kullanıcı: "ön profili de bu yan görsel kaliteye çekelim", "özellikle yüzü").** Göz, kaş, burun, ağız ve allık
  tek çizimdir, dönüşte yalnız yer değiştirir; saç, sakal, yaka ve bot yan ile ön anahtar arasında dönüşür (`tests/facing.test.ts` iki anahtarı da ister).
  **Sert yan profil çizilmez (23 Aralık 2026, kullanıcı: "burunlar çok kötü", "çok uzun olmuş", "bunlar çok kötü olmuş").** Gövde yandan
  yürürken de baş en az `FACE_MIN` (0,4) kadar oyuncuya dönüktür: iki göz, yuvarlak yanak, küçük burun hep görünür. Alın, dudak ve çene girintili
  gerçekçi profil iki kez denendi, bu sevimli kafada ağzı öne çıkmış bir yüz verdi; geri getirme. Yüz hattı yuvarlak ve tektir (`FACE_SIDE`), burun
  o hattın en çok 3 birimlik payıdır (`NOSES`; kılıkta `nose`). Gözlerin yeri `nearEyeX` / `farEyeX`tedir; kaş, gözlük, yüz parçası
  (`HeadFrame.f/e/nx/ny`) ve ağız onları izler, sayı elle yazılmaz.
  Kulak (`ear`) saçtan önce çizilir, saç biçimleri kulağın üstünde kemer bırakır; uzak kulak kafatasından önce çizilip yanağın ardından doğar.
  Gerçekçi iris, dişli ağız, dolgun dudak, sivri çene yok. Ölçü yan ile önün birlikte bakılmasıdır (22 Aralık 2026, kullanıcı: "yan ve ön profiller
  daha kusursuz olsun"): yeni saç, kılık ya da uzuv yandan, üç çeyrekten ve önden, 900 px boyda yan yana konup bakılır.
- **Figür işçiliği (22 Aralık 2026, `heroDraw.ts`).** Boyun gövdeden önce çizilir, dibi atkının (`WRAP`, `WRAP_TOP`) ya da yakanın içinde kalır
  (`drawNeck`). Kol ve bacak `limb` ile tek kumaştır: kökte hat yoktur (yandan hat koltuk altından incelerek başlar, önden hat boyundan
  yana gider, omuz başında döner ve kol düz iner: `shoulderArc`; tek eğriyle inerse kollar parantez gibi okunur), paça bota tek hacimde iner. El `drawHand` (sırt, üç parmak, ayrı baş parmak). Alın, küçük burun ve yuvarlak çene
  kafatasının kendi hattındadır (`SKULL`). Koyu dolgunun kenar ışığı figürde kendi açık tonudur (`rimOf`; `setFigure`, boss ve
  düşman ılık ışığını korur). Desenli ceketin kolu da desenlidir (`sleevePattern`, kolun ekseninde).
  İç çizgi `fine` iki ucu incelen fırça izidir; kenardan kenara düz şerit ve kesik dikiş `band` ile çizilir. 110 px altında iç hatlar atlanır (`lod`).
  **Boss ve düşman da tek karede aynalanmaz** (`game/facing.ts` `facingOf`, `TURN_SEC`): simülasyondaki `dir` hemen değişir, çizim 0,16-0,22 sn
  içinde döner, yarısında yeni yön görünür. Düşman `CREATURE_SHAPE` ile `YawCtx`ten, boss gövdesi ara tuvalden dikey şeritle (`bossDraw.ts`
  `turnBody`, `BOSS_SHAPE`) geçer. Havuz teyzesi (yüzü görüş yönüdür) ve köpekbalığı anında döner. Boss çiziminde yön için `FACE` kullan, `b.dir` değil.
  **Ölçmek için pürüz ölçer:** `npx tsx scripts/art/glitch.ts --kim=lina --ne=baca,donus` gerçek fizik ve `heroAnim` ile el, ayak ve başın
  tek karelik sıçramasını verir (boyun yüzdesi; eşikler `tests/glitch.test.ts`), `--iz=60-66` o karelerin pozunu yazar. Şeritte görünmeyen
  sıçrama buradan bulunur: aynalanan poz ve süren geçiş aynı karede yer değiştirmeli, poz `if` ile kesilmez, ağırlıkla söner.
  Yolcunun kutusunu bir yere oturtan her yeni taşıyan (`Player.ride`) binişi `BOARD_T` geçişinden alır (gövde, açı ve poz son çizilenden akar) ve `glitch.ts` `MOVES`'a küçük haritasıyla eklenir.
  **Bakmak için film şeridi:** `node scripts/art/motion.cjs <çıktı.png> --ne=donus,yavas,dur,zipla,baca,duvar,dash --kim=lina,memo`; açı föyü
  `--ne=aci --kit='{"head":"kaptan","face":"gunes","back":"kanat"}'`; boss ve düşman `--ne=canli --kim=istanbul,atina,ram,hedgehog`.
  Gerçek `World` ve `Renderer` koşar, sunucu gerekmez, saniyeler sürer. Test `tests/facing.test.ts`, `tests/turnChain.test.ts`.
- **Baca sekmesi parkur gibi akar (21 Aralık 2026, kullanıcı).** Üst üste basınca her sekiş duvara ayak basar, itilir, havada karşı duvara döner
  (`heroMoves.ts` `bacaAt`, `BACA_PLANT`, `mirrorPose`). Fizik değişmez, yalnız poz.
  Şehir insanı da oyuncu yanından geçince ~0,13 sn önden görünerek döner (`render.ts` `npcTurn`, `NPC_TURN`; dönüş boyunca önbellek
  her kare yeniden boyanır, sonra yine bütçeyle). Gövde kendi üstüne gölge düşürür (`heroDraw.ts` `CAST`, yalnız boyalı kipte): yakın
  kolun ceket üstüne (`armShadow`, ceket yoluna `torsoPath` ile kırpılır, sağ alta kayık), çenenin boyna ve atkıya, ceket eteğinin
  pantolona. Katmanlar arası mesafe okunur; cübbeli insanda (`robe`) kol ve etek gölgesi yok.
- **Tek hacim (22 Aralık 2026, kullanıcı: "karakterin kâğıt gibi hissetmemesi").** Kâğıt hissinin kökü poz değil ışıktı: kalın krem dış hat
  (çıkartma), parça parça ışık, düz boru uzuvlar, ışık alan yer gölgesi. Oyunda figür bütün olarak ışık alır (`render.ts` `paintRimLite`): silüetin
  içinde sağ altta serin çekirdek gölge, sol üstte ılık kenar ışığı, üstüne önceden boyanmış `formLight` dokusu; hepsi tek basım, takla atarken de
  ekranın sol üstünden. Yer gölgesi ayrı geçiştir (`drawHero` `part: 'shadow'`), ışık ona binmez. Uzuv incelen tek biçimdir (`limb`, `taper`), gölgesi
  parçanın eğimine göre düşer, kökte dış hat yoktur; uzak uzuv serin ve puslu (`depthTone`). Gövde kalçayla omuz arasında bükülür (`Pose.bend`,
  `spineShift`), etek ucu kendi yayıyla gelir (`Pose.hem`); tutunurken eğri sıfırdır, yoksa el telden ayrılır.
  Basan ayak dünyada kilitlidir (`plantFeet`, `shiftSole`; fren, buz, bant ve dönüşte yok). Burgu dash'i eni ezmez, `yaw` ile döner.
  **Küçülme ve ters yerçekimi:** `Player.small` 0,55 ölçek (`HeroDraw.size`, ayak yerinde, yaylı), `Player.inv` 0,22 sn'lik takla (`HeroDraw.turn`: yarım
  tur + tam öndeyken ayna). Poz `vy`yi ters çevirip okur; heroAnim içinde `p.vy` yazma. Şerit: `motion.cjs --ne=ters,kucuk,halat,yuzme`.
- **Omurga (14 Aralık 2026, kullanıcı: "gerçekten bir omurgası, fiziği olsun, tutarlı hareket etsin").** `render.ts` heroAnim iki sönümlü
  yay zinciri: göğüs kalçaya göre (`sc`, `SPINE_W` 11, `SPINE_Z` 0,42), baş göğsün ardından (`sh`, `HEAD_W` 8,5). Sürücü yatay ivmenin ani
  değişimidir (yavaş ortalamadan farkı, `SPINE_SLOW`): kalkışta göğüs geride kalır, frende öne düşer, sabit koşuda gövde kendi pozunda durur.
  İniş göğse öne (`SPINE_LAND` × sertlik), zıplama geriye (`SPINE_LIFT`) açısal hız verir; baş geç yetişir (`HEAD_LAG`), sırt eşyası ve saç izler.
  Dash, tutunma, yüzme ve dönüşte sürücü yok (yalnız söner); hareketi azalt'ta kapalı. Bakmak için film şeridine açıları da yazdır
  (`r.anims.get(w.player).sc`).
  **Ters yöne dönüşte poz titremesi (18 Aralık 2026):** yön ters çevrilirken hız |vx| < 8 bandından bir-iki karede geçer; bu sırada kip koşu → bekleme → koşu
  titriyor (çapraz geçiş sıçrıyor, adım evresi 0,36'ya dönüyordu). Dönüş sürerken (`turnT < T_ALL`) koşu kipi korunur. Frende eski yöne bakarken gövde dönüşü
  erken başlatır (`HeroAnim.brk`, `BRAKE_YAW`): dönüş o açıdan sürer, baştan başlamaz. Koşuda dönüş inceliği %38 (`TURN_K_RUN`; %50'de kenardan görünen gövde
  kâğıt gibiydi). Bakmak için gerçek tuş olaylarıyla kare şeridi: dönüş karelerinin kipini (`r.anims.get(p).mode`) şeride yazdır.
- **Manzara geri çekilir, zemin öne çıkar (14 Aralık 2026, kullanıcı: arka plan göz yoruyor, zemin ve engellerle aynı renkte; Roma'da
  turuncu Kolezyum ile turuncu tuğla).** `paintings.ts` `paintBackdrop` resmi kurulumda bir kez soldurur (`saturation` karışımı) ve açık
  bir pusla örter; güç şehre göre `backdropHaze(ortalama, tile)` ile hesaplanır: manzaranın alt yarısının ortalaması zeminin `tile` rengine
  yakınsa pus güçlenir ve taşın tersine çalar (sıcak taşa serin mavi, serin taşa ılık krem). `tests/backdrop.test.ts`. Zemin kütlesi
  yüzeyden içeri daha çabuk koyulaşır (`terrainDraw.ts` `DEEP_MAX` 0,82, `DEEP_RATE` 0,4; eskiden 0,26): göz yürünen kenarda kalır.
  Pusun ışığı da taştan uzağa düşen yöne kayar (koyu ya da açık; 24 Aralık 2026, Denizli'de beyaz taş travertene karışıyordu).
  Resimsiz şehirde aynı işi `atmosphere.ts` `softenLayer` yapar: katmanın içindeki pencere ve kapılar yumuşar, dış hat keskin kalır.
  Yeni şehrin paletini seçerken taşı manzaranın ortalamasından uzak tut; pus yalnız destekler.
- **Manzara sahneleri (1 Ocak 2027).** Resimli şehirde her yol parçası (`LevelDef.parts`, meydan yolu ayrı; kaydı yoksa ~72 sütun) resmin kendi kadrajını
  görür: `paintings.ts` `backdropShot` (ilk parça geniş açı, sonra yakın ve soldan sağa, son parça sağ uç), `render.ts` `drawBackdrop` (2,4 sn'lik kayma, `backdropGlide`; iki kadraj üst üste karıştırılmaz: anıt çift görünür,
  geri dönüşte 5 karo pay). Yeni resimde anıtları enine dağıt: hepsi ortadaysa sahneler birbirine benzer. Resim 1600 piksel enden küçükse az yaklaşılır.
- **Yol ışığı (27 Aralık 2026).** Resimli manzara yol boyunca ışık değiştirir (`atmosphere.ts` `journeyLight`): başta pus, `NOON`'da resim olduğu gibi,
  sonda çarpan renkle akşam (tepesi koyu şehirde şafak). Yalnız manzaraya biner, zemine ve yolcuya değmez; akşamı koyultursan yolcunun saçı fona karışır.
  **Çizim katmanlı şehirde de (22 Aralık 2026, kullanıcı: "karakter zeminlerde daha belirgin olmalı, arka plan oynanışın önüne geçmesin ama
  çok da güzel dursun").** `atmosphere.ts` `paintLayer` boyadığı katmanın renk canlılığını ve parlaklık dalgasını ölçer; bütçeyi (`calmLayer`,
  yakın katman en dar) aşan kısmı kısar, sakin katmana dokunmaz (Petra 138'den ~87'ye). Şehre özel ek pus `art.ts` `veil`. Kenar hattı `RIM` 0,62 / 0,44 / 0,42 (ışığın çoğu figürün içinde, aşağıda "Tek hacim").
- Düşman kırmızı haleyle çizilir (üç geçiş: önce kalın koyu kontur `HALO_DARK`, sonra kırmızı hat, sonra gövde), dost hayvanda hale yoktur; ikisi karışmasın.
  Koyu kontur 13 Aralık 2026'da eklendi (kullanıcı: çarpılacak canlılar daha belirgin olsun): beyaz martı açık gökte ve beyaz duvar önünde
  kayboluyordu. Suda yaşayan düşmanın gövdesi suyun turkuazından ayrı tonda olsun (pirana zeytin-gri sırt, turuncu-kırmızı karın).
  **Canlılık (5 Aralık 2026, görsel revizyon).** Düşman ve dost hayvan saate bağlı yaşar: devriyede nefes ve adım yaylanması
  (ölçek tabandan, ayak yerde), göz kırpma (`blinkAt`), ara sıra seğirme (`twitchAt`: kulak, burun, kıskaç), ağır salınım
  (`sway`: kuyruk, sakal, anten). Saat canlının kendi `phase`idir; aynı türden iki düşman eşzamanlı kıpırdamaz. İşaret
  gerilimdir (`Anim.tense`, sayaç bittikçe 1'e çıkar): sıçrayan çöker, koç geriye yaslanıp başını eğer; hamlede gövde uzar,
  ardında hız çizgisi; sersemde çöküp sallanır. Çarpışma kutusu değişmez, ölçek kutunun taban ortasından verilir. Işık ekranın
  sol üstündendir, çizim aynalansa da (`lx` gölge bandını çevirir); ikinci açık kademe `lit()` ile tek yolda. Küçük parçaya
  (kulak, pati) gölge bandı verme: kırpma pahalıdır, 3x'te görünmez. Toplananların halesi üç halkadır (`glow`), ardında ağır
  dönen ışık yıldızı (`burst`); pırıltı saate bağlıdır, ekran konumuna değil. `ring()` rengin kendi koyusundan hat çeker
  (siyah yalnız dash halkasında). Yol sayısı: düşman ~48, dost ~45, hatıra ~32, nesne ~18; ayrıntı eklerken eski ve yeni
  dosyayı aynı sayfada yan yana ölç.

- Portreler vesikalık kadrajındadır: yakın yüz çekimi, baş tam, omuzların yalnız üstü, sade fon; oyundaki karakterle aynı kişi,
  aynı çizgi (vektör, mürekkep hat). Büst ya da tam boy portre çizilmez.

- **Ok tuzağı bir namludur (13 Aralık 2026, kullanıcı: engeller daha belirgin olsun).** `terrainDraw.ts` TURRET yüzü: şehrin koyu
  taşından gövde, öne uzanan bakır namlu, kırmızı halkalı koyu ağız, gövdede ateş yönüne bakan iki kırmızı çentik, siyah `INK` hat.
  Eskiden koyu kutu içinde açık bir oktu, arayüz düğmesi gibi okunuyordu. Namlunun içindeki yarık dolum göstergesinin yeridir
  (`render.ts` `drawHazardsHD`, karo içinde x 3,5-12,5, y 7-9): yarığı kaydırma. Kırmızı tablodaki tehlike rengidir (`cbc('#e5484d')`).
  Hareketli platform (`M`, `N`) gidip geldiği yolu soluk noktalı rayla ve iki uçta küçük durakla gösterir (`render.ts`
  `drawEntities`, sim'in `min`/`max`'ı; teleferik ve servis arabası hariç): oyuncu tahtanın nereye döneceğini binmeden görür.
  Engellere bakmak için `node scripts/art/obstacles.cjs <çıktı.png> <şehir ...> [--ch=MN] [--temel]`: oyuncuyu haritadaki ilk
  `^ v > < M N X S I 7 Y ,` karosunun yanına ışınlayıp oyunun içinden yakın çekim alır, hepsi tek föyde.
- **Düşüş tehlikesi.** Boşluğun içine aşağı ok, üstüne basılabilir görünen yatay şerit koyma.
  `terrainDraw.ts` içindeki `findPits` gerçek zemini ve güvenli geçişleri ayırır. `drawPitsHD` yalnız kayaya
  bitişik yana sıcak bir yansıma ekler. Derinlik tonu diken ucunda biter. Hareket azaltıldığında korlar durur.
  Görünmez dikenlerde ek ipucu çizilmez. Dikenin görünen ucunu çarpışma sınırıyla aynı hizada tut.
- Kanat halkası (çift zıplama) geniş, iki kat tüylü altın-turuncu kanat ve çift "^" ok; uçuş tüyü gök mavisi kabarcık içinde
  mavi tüy, çevresinde dönen rüzgâr yayları: biri geniş altın, öbürü yuvarlak mavi siluet (`enemyDraw.ts`, föyde "uçuş tüyü",
  "kanat halkası"). Uçarken oyuncunun çevresinde yumuşak mavi hale ve dönen iki küçük tüy, kalkışta iki halka açılır
  (`render.ts` `drawFlyAura`, `feather` olayı).

## Bakmadan bitmez

- `node scripts/art/sheet.cjs out.png`: bütün kılıklar, hareketler ve boss’lar tek föyde.
- `node scripts/art/portraits.cjs --foy out.png`: sekiz portre büyük ve küçük boyda (föysüz çağrı PNG'leri yeniden üretir).
- `node scripts/art/icons.cjs --foy out.png`: amblem, favicon ve uygulama ikonları bütün boylarda (16 px dahil); maskot neşeli görünmeli.
- `node scripts/art/creatures.cjs out.png`: düşmanlar (her durum), dost hayvanlar, hatıralar ve ortak nesneler.
- `node scripts/preview.cjs <şehir> [start|arrival|boss|npc:0] out.png [--telefon|--dikey|--memo|--en]`: oyunun içinden.
- Şehir kartları: `node scripts/art/banners.cjs <şehir>` (görünüm değişince yeniden üret).

## Atmosfer: el boyaması, sıcak, sinematik (25 Kasım 2026, kullanıcı kararı)

Referans kullanıcının paylaştığı el boyaması oyun videosu (KAYNAK: `.claude/skills/reference-to-game/SOURCE.md`). Hedef:
altın saat ışığı, puslu uzak plan, doygun ama yumuşak renk, havada süzülen yaprak ve ışık zerresi. Alt kenara koyu ön plan
otu konmaz (26 Kasım 2026, kullanıcı: taşın üstünde gereksiz leke).

- `game/atmosphere.ts`: `moodOf(CITY)` şehrin ışığını paletinden türetir (ışık rengi, gölge rengi, güneş yeri, güç;
  karda ve yağmurda serin ve kısık). `paintLayer` arka plan katmanını şehir yüklenirken bir kez boyar (kenar ışığı, tepede
  ılık dipte gölge, doygunluk, fırça dokusu). `Clouds` boyalı bulutlar. `Atmosphere.draw` her kare: düşük çözünürlüklü ışık
  haritası (`screen`; ılık ton onun ilk katı, `warmTint`), `multiply` renk tonu, üç derinlikte süzülenler (önceden çizilmiş imgeler), vinyet. Kare başına tam ekran karışım sayısı sabit (üç): yenisini eklemeden önce `verify-perf` ile ölç.
- Oynanış okunur kalır: ışık ve ton zeminin üst kenarını, dikenleri, düşmanın kırmızı halesini bastırmaz. Kameradan hızlı
  kayan katman eklenmez (göz ucunda baş döndürür).
- `ctx.filter` yalnız kurulumda (önceden çizilen imgeye bulanıklık) kullanılır, kare içinde asla.
- Yeni şehir paleti: gök soluk beyaza değil ılık ufka insin; katmanlar iki üç tonla çizilsin (tek düz renk blok boyalı durmaz).

## Öğrenilmiş kurallar

- Konuşma ve tabela sözü ekranın altına kutu olarak değil, konuşanın başının üstüne baloncuk olarak çizilir (karakteri kapatmaz).
  Tabela balonu ahşap tabela görünümünde, "Tabela" başlıklı; uzun söz cümle cümle numaralı adımlara bölünür, yapılacak eylem
  (iki noktadan sonrası, ünlemle biten cümle) kalın ve altın renkli (`render.ts` `drawDialog`, 25 Kasım 2026). Şehir insanının adı renkli etikette.
  Tabela balonu gecikmeli ve yumuşak açılır (9 Aralık 2026, kullanıcı: arenanın solundaki boss tabelası her geçişte ve her doğuşta
  ekranı kaplıyor, göz yoruyordu): koşarak geçene açılmaz, yavaşlayana 0,5 sn sonra, okunmuş tabela yalnız yanında durup ~1,3 sn
  bekleyene; boss uyanıkken tabela susar; belirme 0,3 sn yumuşak. Uçuş halkasının bitiş uyarısı sert yanıp sönmez, nabız gibi
  soluklaşır; kanat pozuna giriş ve çıkış `HeroAnim.soar` ile ~0,1 sn'de akar (tek karede değişmez).
  Oynanış sırasında çıkan yazılar (bayrak sözü, ölüm lafı) üstte HUD'ın altında, küçük ve soluk durur; oynanış alanına girmez.

- **Eşli kapılar.** Portal çiftleri aynı ritim, renk ve nokta sayısıyla tanınır. Giriş büzüşürken çıkış açılır.
  `portalDraw.ts` çizimi kahramanların arkasındadır. Meydan kemerinin altın ışığı tam ekran flaşa dönüşmemeli.

## Manzaralar ve portreler

- **Resmin üstüne yerel katman basılmaz (13 Aralık 2026).** Resimli şehirde `buildLayers`'ın yakın katmanı %44 saydam basılıyordu:
  İstanbul'da denizin üstünde hayalet evler, New York'ta nehrin üstünde yeşil leke gibi duruyordu. Resim varken yalnız resim ve
  `paintBackdrop`un alt pusu çizilir; yerel katmanlar resmi olmayan şehirde (ve resim yüklenene dek) çalışır. Resmi olmayan şehir
  `sceneFocus.json`da yoktur (`paintings.ts` `focus` kısmidir).
- **Bayrak noktası ülkenin bayrağıdır.** Yurt dışı defterinde direkteki bayrak (yarıya inik soluk hâli de) `render.ts`
  `COUNTRY_FLAG[level.country]`dan boyanır; yeni ülkenin şehri eklenince buraya bayrağını yaz (`tests/books.test.ts` bekler).
  13 Aralık 2026'ya dek yalnız ilk altı Avrupa ülkesi vardı, öbür 16 ülkede Türk bayrağı çıkıyordu.
- **Odak vinyeti.** Atmosferin vinyeti ekranın ortasında değil oyuncuya doğru yarı yolda toplanır (`atmosphere.ts` `light` `fx, fy`):
  göz kadrajda önce karaktere gider (kullanıcı: karakter ön plana çıksın). Ek karışım yok, maliyet aynı.

- `game/sceneFocus.json` içinde şehrin odak noktası, kaynak resim boyutuna göre 0 ile 1 arasında tanımlanır. Dikey kadrajda simgesel yapı çerçevede, kahramanın geçtiği alan sakin kalmalı. `resimler/kart` küçük liste görselleri içindir. Tam boy dosyayı yalnız seçilen manzara kullanır. Çizim gelmeden şehir katmanları çalışmaya devam eder. Kapalı mekân ve mağara kendi ışığını korur.
- `dokular.webp` dört eşit parçadan oluşur. Üstte pişmiş toprak ve kireçtaşı, altta ceviz ve yosun vardır. Kenarlar dünyaya göre yansıtılır. Bu yüzeyler yalnız arazi hücresi hazırlanırken basılır. Yükleme gecikirse o koşuda üretilen kâğıt dokusu korunur.
- Yolcu ve şehir insanı portresi her ekranda oyunun kendi vektör çizimidir (aşağıda "Yolcu çizimi"); yapay zekâ üretimi portreler oyundaki
  karakterle tutmuyordu (19 Aralık 2026, sahibin kararı) ve depodan da silindi (23 Aralık 2026, kullanıcı: "eski portreleri de sil").
  Oynanabilir yolcunun yatay İstanbul kapağı (`resimler/<yolcu>.webp`) durur.
- Yeni bir şehir insanı tipi eklediğinde `Npc`, `LOOKS`, `BACKDROP`, `NPC_LOOKS`, düzenleyici seçenekleri ve iki dildeki adını kontrol et. Kayıt anahtarı Türkçe kişi adıdır. Görünüm değişikliği hikâye yıldızlarını sıfırlamamalı.
- **Lina'nın kemanı gerçek tutuşla (14 Aralık 2026, iki geçiş; kullanıcı: "keman çalma kısmı çok zayıf", sonra "keman hareketi hiç
  olmamış").** Eskiden keman gövdesi ağzın ve burnun önündeydi, iki kol göğüste toplanıyor, yay başın arkasında kalıyordu: yemek yer gibi
  okunuyordu. Şimdi (`heroDraw.ts` `drawViolinPlay`, `VIO_X/Y/A`): kuyruk ucu uzak omuzda, çenenin altında; keman baştan **önce** çizilir,
  çene ve boyun çene dayağını örter (yüz hiç kapanmaz). Sap öne ve ~11° yukarı; uzak kol öne uzanıp sapı salyangozun yanında tutar
  (`VIOLIN_HAND`), parmaklar klavyenin üstüne kıvrılır (`drawViolinFingers`). Yay (`drawBow`, `bowFrog`) teli köprü ile klavye arasında
  keser, kemana ~55° açıyla öne-yukarı uzanır (gerçekte uç başın arkasına düşer, yandan görünmez; okunsun diye yüzün önündeki boş havaya
  çevrildi) ve kendi ekseninde uzun vuruşla gider gelir; yakın el kurbağayı izler, kol bize doğru kısalır (`reach` 0,76, kanat gibi geriye
  çıkmaz), dirsek vuruşla iner kalkar. Göğüs yaya döner (`twist`), gözler huzurla kapalı, gövde vals ile salınır, notalar sapın üstünden
  yükselir. Bakış: yüz (göz, burun, ağız) ve yay her karede açık olmalı; föy tek kare gösterir, film şeridiyle bak.
- **İmza hareketi yan görünüşle çizilir.** Beklerken gelen üç çeyrek dönüş (`render.ts` REST_YAW) imza boyunca `pose.play` zarfıyla söner
  (`drawHero` `yaw`; render.ts imza çalarken `REST_YAW`a hiç dönmez): omuzlar kayınca el eşyadan (yay, makine, tabak) ayrılıyordu. Eşyalar bel hizasına göre sabit noktadadır, kol `armTo`
  ile oraya gider; yeni imza eşyası eklerken yüzün önünden geçen kol ve eşya olmasın.
- **İmzalar (14 Aralık 2026 ikinci geçiş).** Uktun haritayı bir boy büyük açar, yol bulununca kırmızı iğne tepeden düşüp batar ve halka açılır.
  Teo makineyi göze kaldırır (yakın el altından tutar, dirsek önde aşağıda; makine elin önünde, 1,3 boy), flaştan sonra makine göğse iner,
  yakın elde fotoğraf belirip banyo olur gibi açılır (`photoDown`, `drawPrint`), yüz güler. Ayaz'ın horonu: kollar iki yana aşağı (öndekinin
  ve arkadakinin elini tutar gibi), omuz titremesi, dizler sırayla, sonda "hey!" ile kollar iki yana havaya ve küçük sıçrayış (eller yüzün
  önünden geçmez). Lale'nin havaya çizdiği lale 1,45 boy büyük ve yüzden önde (`TULIP_K`; fırçanın anahtar kareleri aynı dönüşümle).
- **Kapak gösterisi (`heroMoves.ts` `trickInto`, `HeroMini` `tricks`):** her yolcunun kendi hamlesi. Lina öne takla, Teo omuz hamlesi,
  Ayaz iki horon sekmesi (her sekmede bir diz, kollar aşağıda titrer); eşyalılar (`Trick.fx`, çizimi `heroDraw.ts` `drawTrickProp`, `back`
  katı karakterden önce, `front` sonra): Uktun zıplarken haritayı göğsünün önünde açar, yerde pusula gülü belirir, iğne dönüp ileriyi
  gösterir (`map`); Memo zıplayıp telefonu öne-yukarı kaldırır, tepede flaşla özçekim, öbür el arkada (`selfie`); Defne yerinde künefe
  tavasını silker, künefe havada bir tur dönüp tavaya oturur (`pan`); Lale dümdüz fırça koluyla arkadan öne-yukarı savurur, ardında dört
  renkli boya yayı kalır (`swirl`). Eşyanın yeri kolun açılarından hesaplanır (`palmOf`): el nereye giderse eşya oraya. Hareketi azalt'ta yok.

- **Portre oyundaki karakterin kendisidir. Değişti (22 Aralık 2026, kullanıcı: "yüzü yandaki gibi olsun").** Ayrı portre yüzü yoktur:
  `drawPortrait` fonu ve sırt eşyasını çizer, kişiyi `drawHero`ya `yaw: 1` ile çizdirir. Yüz, saç, başlık, desen ve ifade tek yerde
  (`heroDraw.ts` ön anahtarları, `hairDraw.ts`, `accessoryDraw.ts`); yan görünüş düzelince portre de düzelir. Portreye özgü olan: kadraj
  (`HEAD_BOX`, `HAIR_BOX`, `OWN_BOX`, `HAT_BOX`: göz hattından tepeye boy ve yarı genişlik), fon, hat kalınlığı ve `setBust(açık, ince)`:
  at kuyruğu omuza düşer, boyun atkının içine girer; büyük boyda (260 px üstü) saç teli, atkı örgüsü, omuz dikişi eklenir. Yüksek ya da geniş
  başlık, saç eklerken ölçüsünü kadraj tablosuna yaz (tepesi ve kenarı kesilmesin). Çizim değişince `node scripts/art/portraits.cjs` ve
  `--indir`; `--foy` / `--buyuk` föyüyle yan profille yan yana bak.
  Kişiyi ayıran izler kılık kaydındadır: `tache` (bıyık biçimi), `jaw`, `browK` her boyda; `aged`, `freckles`, `mole`, `stain` yalnız büyük boyda
  (figür 200, portre 260 px üstü). Yeni şehir insanı en az ikisiyle ötekilerden ayrılır.

## Yolcu çizimi ve küçük kartlar (19 Aralık 2026'da CLAUDE.md'den taşındı)

**Değişti (19 Aralık 2026):** yolcu çizimi oyunun kendi vektör portresidir (`game/portraitDraw.ts`). Kare ya da yatay kutuda
`PortraitTile` (`components/Portrait.tsx`): `public/portraits/<kılık>.png` durağan basılır, `live` verilince üstünde aynı kadrajda
canlı tuval (cihaz çözünürlüğünde, `object-fit` ile aynı kırpım). Çok portreli ekranda (yolcu seçici, Hakkında, defter) yalnız seçili
portre canlıdır; Hakkında sayfasındaki küçük portreler `Portrait live={false}`. Büyük galeri `components/PortraitCard.tsx`: büst
pencereye sığdırılır, PNG düğmesi portreyi o anda 960 px genişlikte vektörden çizer. Hakkında sayfasının "Çizimi İndir" bağlantısı
betiksiz çalışsın diye hazır dosyaya gider: `public/portraits/large/<yolcu>.png`, `node scripts/art/portraits.cjs --indir` üretir
(portre çizimi değişince yeniden üret). Oynanış hareketleri
`game/heroDraw.ts` ve `game/render.ts` içinde kalır. `public/images/` altındaki şehirlerden biri değişince
`npx tsx scripts/art/postcards.ts` ile küçük kartları yenile.

## Yolcu çizimi turu (21 Aralık 2026, kullanıcı: "portreler, ön görüş, giriş ekranındaki duruşlar, mağaza görselleri, şapka duruşu")

- **Şapka oturuşu** `game/hairDraw.ts` `FIT` tablosundadır: başlık başına `[ön, yan]` kenar hattı, taç yarıçapı, eğim. Kenar alın hattına, yandan
  arkası enseye doğru alçalır; ayarlamak için `dy`. Süs ve ışık başlığın siluetine kırpılır (`within`, `shine`), ponpon `yarnPom`. Kılığın kendi
  şapkası: `HAT_SIT` (yan), `drawHatFront` (önden ve arkadan). Arkadan bakınca (`HeadFrame.rear`) arma, siper ve toka çizilmez.
- **Duruş** `game/stance.ts` `BASE`: kollar açıyla değil el hedefiyle yazılır (`reach`: bilek bele, cebe, çeneye gider), her duruşun silueti ayrıdır.
  `Pose.hands` (`hip`, `pocket`, `cross`, `chin`, `behind`) yan çizimde cepteki / bağlı eli, ön ve arka görüşte bütün kolu belirler. Menüde yolcunun
  kendi duruşu `MENU_STANCE`; kapaktaki figür üç çeyrek durur (`HeroMini`, baş > göğüs > kalça dönüşü). Föy: `looks.cjs out.png taban`.
- **Saç, yüz ve bekleme (29 Aralık 2026, kullanıcı: "saçı, duruşu, yan profili kötü duruyor").** Açık uzun saçın (`heroDraw.ts` `DOWN`) perçemi
  `FRINGE_LONG` + `LONG_STRANDS`tır; hiçbir tutam gözün üstünden geçmez. Perçem gölgesi perçemin kendi biçiminin kaymışıdır, ayrı şekil çizilmez.
  Yandan yüzün hattı göz çukurunda içeri girer, yanakta dışarı çıkar (`FACE_SIDE`); uzak yan tutam göz hizasının üstünde biter, yanağı örtmez.
  Beklerken uzak ayak önde, yakın ayak hafif geride durur, ağırlık yakın bacaktadır, yakın dirsek geride (`stance.ts` `BASE`). Yüz yanından bakışta yumuşak basamaklı gölge
  (`render.ts` `crescent`) vardır; sert ay biçimli gölgeye dönülmez.
- **Yatay kutuda portre** `PortraitFill`: `drawPortrait` büstü boya sığdırır, fonu yana uzatır; `face` yüzü kısa kenara sığdırır. Kesik yüz ve boş bant yok.
  Mağaza'nın baş, yüz, saç ve ifade kartı `Portrait face`, duruş ve koşu kartı `FigureThumb stance / run` ile çizilir.
- **Dash'te atkı** gidişin tersine akar (`drawScarf`, flow > 1,22 iken gövdeye göre iner); dash pozunda çene kalkık, yüz ileriye bakar.

## Kapalı mekân duvarı (`game/interiors.ts`, 22 Aralık 2026)

- Yolun yalnız bir parçası içerideyse (metro, müze, galeri) `ROOMS`'a satır ekle: `{ part, kind, span }`. `roofed` en üst satırı taş olan sütunları, `hall` parçanın iki uç duvarı arasını kaplar; sütun numarası yazılmaz, asılı baca kendiliğinden açık gök kalır.
- Duvar türü `PANEL`'e tek ressamdır: 320x384 dünya pikseli, soldan sağa eksiz, zemin çizgisi y = 320; renkler soluk ve birbirine yakın (taş, diken ve kişi önünde net okunmalı), kenar sütununun tonları `TONE`'da. Pano bir kez önbelleğe boyanır, karede yalnız `drawImage`.
- Bak: `npx vitest run perf` (karede en çok 24 çağrı), sonra oyun karesinde iki kenar, baca ve boss; zayıf cihaz kademesini de aç. Bütün şehir içerideyse bu değil `LevelDef.indoor` kullanılır.

- `span: 'under'`: parçanın üst yarısındaki en uzun yatay damın altı (La Paz nefi); `closed: true`: salonun içindeki baca göğe açılmaz
- `span: 'tide'`: gelgitli mahzen (Manila zindanı; duvar suyun çekildiği anda görünür); `span: 'show'`: parçanın ilk tam boy duvarından son diken çukuruna dek (Siem Reap sirk çadırı)
  (Ulan Batur tapınağı). Gök katmanında dalga `wave(x, tam sayı)` ile yazılır: katman `LAYER_W`'de tekrarlar, dönem tam bölünmezse ek yeri görünür.
- Mekaniğin şehir kılığı çizim işlevine `look`/`skin` olarak girer (terazi `ScaleLook`, çan `ChimeSkin`, uçurtma `KiteLook`, kabin `CableLook`,
  bant ve salıncak `skin`); biçim, arma ve ölçü değişmez, şehir ve parça seçimi `render.ts`'te (`partAt`), sütun numarası yok.

## Mekanik karolar (`game/mechDraw.ts`, 22 Aralık 2026)

- Oynanan hiçbir mekanik 1 dünya pikselli ön tampona (`fbuf`) çizilmez: akım sütunları, şelale, ritim ve renkli blok, kapı, parmaklık,
  donan su, gelgit, zehirli su, ray ve tahtalar, sema tepsisi, yüzen ada, horon, plaka, tabela ve konuşma işareti `mechDraw.ts`'te, ana
  tuvalde, dünya koordinatıyla çizilir (dönüşümü `drawFront` kurar). Ön tamponda yalnız tam ekran örtüler kalır.
- Biçimi değişmeyen parça `stamp` ile ölçek başına bir kez küçük tuvale boyanır; anahtara görünümü değiştiren her şey (renk, durum,
  genişlik) yazılır. Yarı saydam komşu dolgular `fill` ile ekran pikseline oturur, yoksa karo arasında çizgi görünür.
- Renk, yön ve dolu/boş farkı mekaniğin kuralıdır, çizim yenilenirken değişmez. Hareketi azalt açıkken yanıp sönme yerine sabit soluk hâl.
- Föy: `node scripts/art/mechanics.cjs <çıktı.png> [--sehir=] [--olcek=5] [--sec=akım,kapı] [--temel] [--durgun]` (sunucu gerekmez):
  bütün mekanikleri her durumuyla oyunun kendi çizicisinden basar. Yeni mekanik eklenince `CELLS` listesine de yazılır.
- `indoor` bölümün içi (Afyon oteli: duvar, çini, büfe, sofralar, havlu) `game/spaDraw.ts`'te: durağan her parça `still` ile bir kez boyanır,
  arka tampona kopyalanır; yalnız buhar ve penceredeki bulut saatle yürür. Yeni yemek `DISHES`'e, sırası `BUFFET` / `TABLE`'a yazılır.
- **`colourBatch` sırası (terrainDraw.ts):** renkler ilk kullanım sırasıyla doldurulur; zemin rengini desenden önce adlandır (`under(...)`), yoksa desen hücreden hücreye kaybolur.
- **Forma (`sportDraw.ts` `CITY_KIT`):** spor sınavının rengi şehrin kimliğindense buraya yazılır (Los Angeles mor-altın); öbürleri addan seçilir.
- **Boş önizleme karesi:** başka bir ajan dosya kaydederken geliştirme sunucusu sayfayı yeniler ve tuval 300 px'e döner. Şehirde hata aramadan önce kareyi yeniden çek.

## Şehir insanları (24 Aralık 2026)

- Kişinin `look` alanı bir görünüş kodudur (`game/folk.ts`): cins `k|e`, yaş `g|o|y`, ten `1-6`, iş harfi, saç, giysi rengi, ekler. Eski sekiz kalıp
  (`amca`, `teyze`…) yalnız düzenleyicide yapılan haritalarındır.
- Ad, iş ve ülke çizimle uyuşur. Beyaz külah yalnız mutfakta çalışana; ulusal kostüm yalnız işinde ya da gündelik hayatta gerçekten giyene.
- Yan yana iki kişinin giysi rengi ayrı olur. Bakış: `node scripts/art/folk.cjs <çıktı.png> <şehir…>`; test `tests/folk.test.ts`. İskeletin taslak kişileri her şehirde aynıdır: harita bitince hepsinin kodunu yenile (test en çok üç ortak kişiye izin verir).

## Elde Taşınan ve Akan (29 Aralık 2026, kullanıcı)

- **Taşınan eşya elin çizildiği yere oturur** ("şemsiye tam elde durmuyor"). Gövdeye göre sabit yere çizme: kolu `heroDraw.ts` `heldInto` uzatır,
  elin dünyadaki yerini `render.ts` `gripAt` verir, eşya `drawHeld` içinde yolcudan önce basılır ki parmaklar sapın üstünde kalsın
  (şemsiye, meşale, altın). Yeni taşınan eşya aynı yoldan geçer; `tests/heroMoves.test.ts` "elde taşınan eşya".
- **Akışın yönünü kocaman ok değil akışın kendisi söyler** ("oklar çok kocaman"): ince ışık çizgileri ve gidiş yönüne kavisli küçük dalga yayları
  (`mechDraw.ts` `flow`: şelale, hava akımı). Yön duran karede de okunur.

## Kopan Parçalar ve Yaylı Saç (2 Ocak 2027, kullanıcı: "görsel ve karakter animasyonlarını iyileştirecek detaylar")

- Boss'a vurunca kendi malzemesinden ve kendi renklerinden parçalar kopar (`game/debris.ts`): malzeme `STUFF`tan, renk boss çiziminin küçük kopyasından bir kez okunur
  (`bossTones`, `warmStep`te ısınır). Yeni boss'a ayrıca renk yazılmaz. Yüksekten inişte zemin sıçrar (ot, saman, kar, taş; `kickGround`). "Hareketi azalt"ta kapalı.
- Atkı ve saç yaylıdır (`render.ts` `TAIL_W`, `TAIL_Z`): inişte, duruşta ve zıplamanın tepesinde hafifçe aşıp oturur. Yatay yüzerken atkı gövde boyunca geriye akar (`Pose.trail`).
