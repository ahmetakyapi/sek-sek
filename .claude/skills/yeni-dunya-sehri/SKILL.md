---
name: yeni-dunya-sehri
description: Sek-Sek'te Avrupa, Amerika ya da Asya defterine yurt dışı şehri ekle ya da yeni bir dünya defteri (Afrika, Okyanusya…) aç — defter düzeni, kıta haritası iğnesi, ülke bayrağı, plaka şeridi, günlük havuzu. "Paris'i ekle", "Asya'ya iki şehir", "yeni defter", "Avrupa'ya şehir" dendiğinde kullan. Türkiye ili için `yeni-sehir`; bu skill onun üstüne yalnız farkları anlatır.
argument-hint: "<şehir> [defter] [zorluk] [yeni mekanik fikri]"
---

# Yurt Dışı Defterine Şehir

İstek: $ARGUMENTS

Avrupa Defteri 11 Aralık 2026'da Atina ve Roma ile açıldı (kullanıcı: "Avrupa modülü, altı şehir"; ileride Amerika ve Asya). Yurt dışı
şehri Türkiye şehriyle **aynı yoldan** yapılır (`yeni-sehir` yeteneğinin 0-5. adımları, `CLAUDE.md` "Bölüm ölçütleri"nin on üç maddesi,
`city-check` OK); bu yetenek yalnız farkları ve defter düzenini anlatır. Önce `yeni-sehir`i oku.

Sıradaki şehirler, mekanik ve yolcu adayları: `docs/roadmap.md`.

## Defter düzeni (değiştirmeden önce bil)

- `game/levels.ts`: `LEVELS` yalnız Türkiye'dir (81 il, iki defter). Her yurt dışı defteri ayrı dizidir: `EUROPE`, `AMERICA`, `ASIA`
  (+ `*_PLAN: BookPlace[]`: defterin sırası, "Yakında" görünenler dahil, ad/ülke/kısaltma TR+EN). `WORLD_BOOKS` her defteri bir
  kayıtla tutar (ad, `region`, alt yazı, plaka şeridi, renk, dizi, plan); `bookById`, `bookPlace(id)` (defter + sıra),
  `nextInBook(id)`. `ALL_LEVELS = [...LEVELS, ...defterler]` oyunun yükleme sırasıdır.
- `LevelDef.book` (`BookId`: 'avrupa' | 'amerika' | 'asya', `game/types.ts`) ve `country`: Türkiye'ye özgü her şey (il sayıları, `unlocked` sırası, Tam Tur, Boss Rush,
  günlük şehir, kural listeleri, Türkiye haritası, plaka testi, `MAP_VERSION`/`ORDERS`) `LEVELS` kullanır ve defteri görmez.
  Yükleme, bölüm sonu, şehir kartı, `cityVersion`, skor API'si (`LEVEL_IDS`), hile önleme (`byId`) ve doğrulama betikleri `ALL_LEVELS`.
- Açılma: `bookOpen(id, best)`: defterin ilki her zaman açık, sonraki bir öncekini bitirince. Türkiye ilerlemesine bağlı değil.
- Plaka: `plateOf(level)`: Türkiye'de il kodu; defterde defterin şeridi (EU, AM, AS) + ülke kısaltması (`.plate[data-code][data-book]`,
  şerit renkleri globals.css). `plate` alanına
  ülkenin telefon kodu yazılır (yalnız sıralama/rozet için).
- Ana menü: üstte Türkiye kartı ve şehri olan her defterin kartı (`TitleMenu` `BookCard`), altında Modlar ve Skorlar; şehri olmayan
  defter menüde görünmez. Kart `openBook(id)` → `screen === 'book'` (`bookId`).
- Ekran: üç defter de `components/BookMap.tsx` (`BookMapScreen`): defterin teması (`.eu-book` değişkenleri; Avrupa lacivert + altın,
  `.bk-amerika` deniz yeşili + pirinç, `.bk-asya` lake kırmızısı + altın, globals.css), biten şehir kadar dolan halka (Avrupa yıldız,
  Amerika pusula, Asya fener), İstanbul'dan çıkan rotanın çizildiği harita (`components/bookMaps.ts` `BOOK_MAPS`; Avrupa
  `components/euMap.ts`: Natural Earth 1:50m, Merkator 1000×760; Amerika `amMap.ts` (Miller) ve Asya `asMap.ts` (Merkator)
  `scripts/art/continent-maps.mjs` üretir: yeni plan şehrinde pinini (ve gerekirse ülkesini) oraya ekleyip komutu çalıştır; pini olmayan
  plan şehri varsa ekran haritasız açılır), kağıt uçak sıradaki şehre süzülür, haritanın altında seçili şehrin notu, sağda kartlar (`li[data-city]`). Bölüm sonunda "Sıradaki" defterin sıradaki şehri (`nextInBook`; başka deftere geçmez), sonda "▶ <defter adı>" (`endLabel`).
- İngilizce ad: `content.en.ts`'te `name` (Athens, Rome); Türkiye illeri adını korur.

## 1. İskelet: tek komut

```bash
npx tsx scripts/new-city.ts paris --defter avrupa --ad Paris --ad-en Paris --plaka 33 --ulke Fransa --ulke-en France --kod FR --kuru
npx tsx scripts/new-city.ts paris --defter avrupa --ad Paris --ad-en Paris --plaka 33 --ulke Fransa --ulke-en France --kod FR
npx tsx scripts/new-city.ts lima --defter amerika --ad Lima --plaka 51 --ulke Peru --kod PE --konum -77.04,-12.05 --yon down   # Amerika/Asya: harita iğnesi de yazılır
npx tsx scripts/new-city.ts --toplu dalga.json        # birden çok şehir (her satır yukarıdaki bayraklar: id, defter, ad, ad-en, plaka, ulke, ulke-en, kod, konum, yon)
npx tsc --noEmit && npx tsx scripts/city-quick.ts paris        # saniyeler: ölçüt, metin, meydan yolu, baş payı, erişim, tasarım, benzerlik
```

Dalga dosyası örneği (`scripts/city-batch.ts`): `[{ "id": "lyon", "defter": "avrupa", "ad": "Lyon", "ad-en": "Lyon", "plaka": 33,
"ulke": "Fransa", "ulke-en": "France", "kod": "FR", "konum": "4.83,45.76" }]`. Birden çok şehir birlikte: `yeni-sehir` "Paralel şehir dalgası"
(ajan başına `JOBS=2`, şehir başına bir tasarımcı, 3-4 şehre bir çizer, rapordan önceki denetim) ve "Sık tuzaklar" tablosu.

Betik (18 Aralık 2026) yurt dışı şehrinin eski elle kayıtlarını da yazar: `scripts/art/banners.cjs` ve `scripts/preview.cjs` BOOKS listeleri,
`lib/poolOrder.ts` satırı (şehrin seçim havuzlarına girdiği pazartesi), Amerika/Asya için `scripts/art/continent-maps.mjs` iğnesi (`--konum boylam,enlem --yon`; sonra
`node scripts/art/continent-maps.mjs`) ve sonunda eksik kalanları (Avrupa iğnesi, ülke bayrağı `COUNTRY_FLAG`, kutu dışı şehir için ek) listeler.
`--defter` şehri `EUROPE`'a yazar, Türkiye'ye özgü kayıtları atlar (harita, plaka testi, sürüm, sürüm notu, sayılar, README), plan
listesinde yoksa `EUROPE_PLAN`'a ekler. Her tablo (art, boss, bossDraw, KEEPSAKES, LOOK, SCALES, finale, hikâye, flagMoments, features,
medals, customLevel, ci) TASLAK değerle gelir; `city-check` defterli şehirde Türkiye haritasını, plaka listesini ve README'yi aramaz.
Planın sırası `EUROPE_PLAN`'dır: yeni şehri plandaki sırasına göre ekle (sıradaki "Yakında" kartı açılır).

## 2. Şehri kendine has kıl (sormadan karar ver, raporda gerekçele)

- **En az altı gerçek yer + meydan yolu yeri** (ana yol en az 6 parça, CLAUDE.md 12. madde; ilk defter şehirleri daha kısaydı). Şehrin
  herkesin tanıdığı yerleri: Atina'da Plaka, Agora, Likavitos, Panathinaiko, Akropolis; Roma'da Tiber, Trevi, Forum, Palatino, Kolezyum yeraltı. Bilgi (facts) doğrulanmış olsun; emin değilsen yuvarla.
- **Kendi mekaniği (zorunlu, kullanıcı söylemese de; CLAUDE.md 13. madde):** her şehir oyunda hiç olmayan bir mekanik getirir ve Çok Zor'dur; önce `yeni-mekanik`.
- **Hatıra yiyecek ya da el işi** (zeytin, gelato…), **boss şehrin simgesinden** (Atina sikkesinin baykuşu, Kolezyum aslanı) ve
  hareketi fikrine göre (`.claude/rules/boss.md`). Boss adı kişi adı taşımaz (`copy.md`).
- **Kişiler yerel adlı** (Stavros, Eleni; Marco, Giulia): adları bütün depoda ara, hiçbiri tekrar etmez. Söz Türkçe yazılır, yerel
  selam bir iki kelime kalabilir ("Kaliméra", "Ciao"). Esnaf (1. kişi) şehrin ustasıdır, yanında tezgâh `s`.
- **Ad yazımı ve tekdüzelik (29 Aralık 2026, kullanıcı: "hep İngilizce yazsın şehir isimleri"):** plandaki `name` ve `nameEn` aynı İngilizce
  yazımdır (Copenhagen, Kathmandu); Türkçe metinde de öyle geçer, ek okunuşa uyar (Venice’te, Rome’da, Naples’de). Ülke adı Türkçe kalır;
  antik devlet ve ürün adı değişmez (Roma dönemi, Panama şapkası). `tests/books.test.ts` denetler. Parçalar birbirine benzemez; mekanikler birlikte çalışır
  (`levels.md` 18 Aralık maddeleri).
- **Görünüm:** gök, mimari, ağaç ve renk o ülkenin (beyaz badana ve Ege mavisi, okra ve kiremit, Roma çamı); dost hayvan ile düşman
  aynı tür değil, boss türüyle düşman çakışmaz. Zemin malzemesi şehrin taşı (mermer, travertin, tuğla, bazalt…).
- **Müzik:** `music.ts` SCALES şehrin kipine yakın dizi (Atina dor, Roma majör); yalnız efektler.

## 3. Yeni mekanik fikirleri (defter başına bir iki tane; önce `yeni-mekanik`)

Yurt dışı defterleri yeni mekaniklerle büyür; şehir haritası mekanik bitmeden çizilmez. Kullanıcının isteği: "yeni mekanikler, yeni
detaylar çok güzel olsun". Aday fikirler (her biri sim + çözücü + çizim + ses + düzenleyici + test + kural ister):

| Defter / şehir | Fikir | Kısa kural taslağı |
|---|---|---|
| Amsterdam | **Yapıldı:** açılır köprü `,` ve kanal teknesi `-` | `levels.md` lejantı; Amsterdam kullanır |
| Prag | **Yapıldı:** tramvay `/` (teknenin sokak görünümü) | Prag kullanır |
| Paris | Metro vagonu (yatay hızlı platform, tünelde) | sabit hatta gider gelir, durakta bekler; içine binilir |
| Prag | Astronomik saat dişlisi (dönen platform) | saat yönünde döner, tepe noktada kısa bekler |
| Viyana | Vals pisti (ritimle kayan zemin) | ritim bloklarının yatay akrabası; 3/4 tempoda yön değiştirir |
| Amerika (New York) | **Yapıldı (12 Aralık 2026):** yangın merdiveni `` ` `` | altına gelene iner, tutunulup tırmanılır, yalnız kalınca toplanır; `levels.md` |
| Asya (Tokyo, Kyoto) | **Yapıldı (12 Aralık 2026):** bambu yayı `ı` (sağa) `ğ` (sola) | üstünde durana eğilir, dolunca ya da zıplayınca yönlü fırlatır; `levels.md` |
| Asya (Pekin) | **Yapıldı (12 Aralık 2026):** uçurtma ipi `ü` | tutamağa asılanı rüzgârla hattın sonuna taşır, bırakınca hız kalır; `levels.md` |
| Asya (Tokyo) | Rüzgâr çanı | (aday) |

Bir fikri seçince `yeni-mekanik` yeteneğini izle, `levels.md`'ye kesin ölçüyü yaz, sonra şehrin tasarımcısına ver.

## 4. Paralel iş ve kanıt

[Yeni şehir](../yeni-sehir/SKILL.md) rehberinin 2. ve 3. adımlarını izle. Ana oturum ortak şehir ve boss kayıtlarını birleştirir.
Harita, final, çizim ve metin görevlerinin dosyalarını ayır. `ALL_LEVELS` kullanan doğrulama betiklerine dünya şehrinin kimliğini açıkça ver.
Kartları harita ve çizim bittikten sonra üret. Yurt dışı Öfke veya Yetenek Parkuru da ekleniyorsa [parkur rehberini](../yeni-parkur/SKILL.md) izle.

## 5. Yeni defter (Amerika, Asya…)

Amerika ve Asya hazır (11 Aralık 2026): dizi, plan, `WORLD_BOOKS` kaydı, şerit rengi, `new-city.ts --defter amerika|asya`. İlk şehir
yazılınca defter kartı ana menüde kendiliğinden belirir. Yepyeni bir defter (Afrika, Okyanusya…) için:

1. `game/types.ts` `BookId`'ye değer; `game/levels.ts`'te `AMERICA` kalıbında dizi + `*_PLAN`, `for` döngüsüne ekle, `WORLD_BOOKS`'a kayıt.
2. `scripts/new-city.ts` `BOOKS` tablosuna dizi ve plan adı.
3. `app/globals.css` `.plate[data-book="…"]::before` şerit rengi; `lib/ui.en.ts` defterin adı, `region`, `blurb`.
4. Haritası: `components/bookMaps.ts` `BOOK_MAPS`'e kayıt (harita verisi `scripts/art/continent-maps.mjs` kalıbında; `slack` açık denizin yanı, `corner` yakınlaştırma düğmelerinin şehirsiz köşesi), `BOOK_CLASS` ve `globals.css` `.eu-book.bk-<id>` teması, `BookMap.tsx` `LOOK` (halka + araç). Haritası yoksa ekran kart listesiyle açılır.
5. Testler: `tests/books.test.ts` bütün defterleri dolaşır; `story` ve `customLevel` testleri `ALL_LEVELS` okur.

## Öğrenilenler

- **Hızlı yol (18 Aralık 2026, Edinburgh, Honolulu, Kathmandu, Petra):** `npx tsx scripts/city-quick.ts <id…>` çözücüsüz denetimi (city-check, check-text,
  verify-prelude, audit-clearance; 18 Aralık akşamından beri audit-reach, tasarım denetimi ve benzerlik de) paralel ve saniyeler içinde koşar; ağır `verify-all.sh`'tan önce her tasarım turunda bunu kullan. `scripts/changed.ts` yeni şehrin
  `levels.ts`, `boss.ts`, `types.ts`, `features.ts`, `medals.ts`... satırlarını **şehir verisi** sayar (`cityDataOnly`: yalnız değişen şehrin kimliğini anan
  ya da kendi bloğuna düşen farklar): bütün testler ve nöbetçi şehirler yerine yalnız `DATA_TESTS` ve değişen şehirler koşar; CI aynı kuralı kullanır.
  Çözücü adımları artık şehir × adım paralel koşar (`changed.ts` `runCities`). Bir kayıt dosyasında şehir dışı tek satır da değişirse dosya motor sayılır (güvenli yön).
- **Kıta kutusunun dışındaki şehir (Honolulu, Petra):** iğne için küçük bir ek (inset) çizilir (Reykjavik gibi); kutuyu büyütmek bütün iğneleri kaydırır.

- **Zorlu bölüm ve hız (15 Aralık 2026, Chicago ve Hong Kong):** `new-city.ts` yalnız Çok Zor kabul eder ve şehri
  `game/challenge.ts` `ZORLU` ve `COK_ZOR`'a ekler. Boss kaydını ajanlardan önce yaz; şehir başına bir tasarımcı metin bloklarını da yazar
  (ortak dosyada yalnız kendi bloğu), tek çizer iki şehrin çizimini yapar. Kartlar (`banners.cjs`) harita bitince ana oturumda.

- **Türkiye'ye özgü sayım `LEVELS`'tan.** Defter şehri `LEVELS`'a girerse "81 il", `unlocked` ve günlük şehir bozulur;
  `new-city.ts`'yi `--defter`'siz koşma.
- **Oyunun yükleme sırası `ALL_LEVELS`.** `Game.tsx`'te dizinle şehir okuyan yer (`level`, `loadLevel`, müzik, hikâye konuşması)
  `ALL_LEVELS[idx]` okur; Türkiye listesi gösteren yer (`LEVELS.map`) defteri görmez, bu doğrudur.
- **Ülke bayrağı.** Yeni bir ülkenin şehri eklenince `game/render.ts` `COUNTRY_FLAG`'e o ülkenin bayrağını ekle; yoksa bayrak
  noktalarında Türk bayrağı dalgalanır. `tests/books.test.ts` her defter ülkesinin bayrağı olduğunu denetler.
- **Manzara.** Şehrin `art.ts` katmanları bitince `node scripts/art/scenery.cjs <id>` onlardan yağlıboya manzarayı
  (`public/images/<id>.webp`) ve `sceneFocus.json` odağını üretir; ardından `npx tsx scripts/art/postcards.ts` küçük kartı
  yazar. Resme bak: simge kadrajda kesiliyorsa betikteki `SHIFT`'e şehrin kaymasını ekle. Katman değişince yeniden üret.
- **Defter büyüyünce başarım düşmez.** `lib/achievements.ts` `isEarned` önce `save.ach`'a bakar; "defteri bitir" türü başarım
  yeni şehirle geri alınmaz (`tests/bookEnding.test.ts`). Son şehrin metninde "defter burada biter" deme.
- **`new-city.ts` çapaları tam imzaya bağlanır.** Aşırı yüklenmiş fonksiyonda (`buildLayers`) kısa çapa iki yere uyar.
- **Kıta haritasına iğne önce.** Yeni şehrin iğnesi `scripts/art/continent-maps.mjs`'e eklenip betik koşulmadan
  (`components/amMap.ts`, `asMap.ts`…) defter haritası çöker; `scripts/preview.cjs` ve `scripts/art/banners.cjs` BOOKS
  listelerine de şehri ekle, yoksa önizleme defteri açamaz. Boyalı manzara yoksa boss portresi ve hatıra resmi
  `node scripts/art/vector-portraits.cjs <id>` ile vektör çizimden üretilir.
- **Seçim havuzları.** Günlük, Hasat, Haftanın Şehri ve turnuva `lib/poolOrder.ts` tablosundan beslenir; iskelet şehri gelecek bir
  pazartesiye yazar. Yayın o pazartesiden sonraya kalırsa satırın gününü ileri al: yayındaki günün şehri kayarsa o günün skorları
  başka şehre yazılmış olur (21 Aralık 2026: on yeni şehir o günü değiştiriyordu; `tests/poolOrder.test.ts`).
- **Derleme skor kartını hazırlar.** `next.config.ts` `prepareScoreCard` her `assets/cities/<id>.png` için kart üretir; boyalı manzarası
  (sceneFocus kaydı) olmayan şehir şehir kartından kırpılır. Yeni şehirde `npm run build`'i mutlaka koş (13 Aralık 2026: Jaipur'da kırılmıştı).

- **Boss arenasında rüzgâr (18 Aralık 2026, Honolulu).** `level.wind` boss kapışmasında da işler (`sim.ts` `windAt()`); `wind: 130`
  Dev Tiki'yi bot için yenilmez yaptı (0 ve 100 geçti, 115 ve 130 kaldı). Rüzgârlı şehirde `bossbot`'u rüzgâr değerinden **sonra**
  koş; rüzgâr değişirse bütün zinciri (özellikle LEVELS ve RESPAWN) yeniden doğrula, tabeladaki rüzgâr metnini `check-text` ile denetle.
- **Önce parça parça, sonda bir kez `verify-all` (19 Aralık 2026).** Her parça yazılınca `npx tsx scripts/city-quick.ts <id> --parca <n>` (hızlı adımlar +
  o parça çözücüyle, tam ve zayıf oyuncu, saniyeler; `--parca` tek başına hepsi). Altın süre: `node scripts/run.mjs scripts/solver-time.ts <id>` parça toplamıdır
  (`--tam` eski tam harita kipi, uzun şehirde yakınsamaz). `verify-respawn` her (bayrak, durum) çiftinden yalnız sonraki bayrağa dek çözer.
- **Basma plakasız ulaşılan bayrak.** `verify-respawn` düğme durumuna bakar: plakaya basmadan alınabilen bayrak FAIL verir; bayrağı
  plakanın ardına koy. Baca duvarı zemine dek inmezse baca tırmanılamaz. Tehlike sayacında (CALM) `V` ve `A` tehlike sayılmaz.
- **Çözücü.** Uçurtmanın yanında `|` yoksa yön "uzun yana" seçilir: `|ü` yaz. Bayrağı atlanan dikenin hemen yanına koyma. Pul orta
  parçada ya da geride kalan ceplerde olursa `verify-levels` 15000 genişlemeye dek uzar; ileri akışa koy. Evren kapısında zemine
  mercek koymak yerine düşüşü ölümcül (diken) yap: durum sayısı katlanmaz.
- **Süre ve makine.** Paylaşılan makinede (yük 5-10) bir şehrin `verify-levels` adımı 15-30 dk sürer (`verify-respawn` 19 Aralık'tan beri dakikalar); adımları
  `setsid nohup` ile ayır, ajanlar `pkill -f verify` ile genel süreç öldürmesin (başkasının koşusunu keser). 18 Aralık 2026 akşamından
  beri koşucu (`scripts/runner.ts`) yük çekirdek sayısını aşınca yeni adım başlatmaz, her adım `ADIM_SURE` (varsayılan 1200 sn) sonunda
  TIMEOUT yazıp süreç grubuyla ölür; ajan başına `JOBS=2` ver (`.claude/rules/verification.md`).
- **Geri çıkışı olmayan oda (23 Aralık 2026, Dublin).** Aynaya, çarka ya da anahtara basmadan düşülebilen her odada geri çıkış bacası bırak:
  LEVELS, RESPAWN ve ITEMS geçti, kapanı ancak ENEMIES'teki zayıf oyuncu buldu. Vana en yakın havuza bağlanır, kendi havuzunun dibine
  koy; havuzu salla tam kapla (yüzme hâlleri çözücüyü patlatır). Parça tek başına `HIZLI` sürede bitmiyorsa haritayı sadeleştir.
- **`story-keys.ts` ortak dosyayı yazar.** Bayrak tanımaz (`--help` de yazar); paralel dalgada yalnız ana oturum, bütün metinler bitince koşar.

## Bitti

`yeni-sehir` "Bitti" listesinin tamamı, ek olarak yurt dışına özgü şunlar çıktıyla gösterilir (her biri bir kez canlıda
kırıldığı ya da sessizce yanlış göründüğü için listede):

- `npx vitest run tests/books.test.ts tests/worldModes.test.ts` geçti (ad yazımı TR/EN, ülke bayrağı, havuz boyu).
- Kıta haritası iğnesi yazıldı ve `node scripts/art/continent-maps.mjs` koştu; defter ekranı önizlemede haritalı açıldı.
- Şehrin kimliği `lib/storage.ts` `WORLD_NEWS`'e yazıldı (yeni dalgada liste yenilenir); sürüm notu `lib/releaseNotes.ts` `RELEASE_NOTES`'ta listedeki bir şehre
  bağlı. Listede olmayan defter şehrinin notu oyuncuya hiç görünmez (22 Aralık 2026'ya dek böyleydi).
- Her yeni mekaniğin notuna film çekilir: `scripts/film.ts` `SCENES` (kural `.claude/rules/interface.md` "Sürüm notu"); filmi eksik not `tests/pageMeta.test.ts`te düşer.
- `scripts/preview.cjs` ve `scripts/art/banners.cjs` BOOKS listelerinde şehir var; şehir kartı açılıp bakıldı.
- Şehir `LEVELS`'a değil kendi defterinin dizisine girdi (`new-city.ts` `--defter` ile koştu).
