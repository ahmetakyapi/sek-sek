# Yurt dışı şehri: öğrenilenler (SKILL.md'den taşındı, 29 Aralık 2026)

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
