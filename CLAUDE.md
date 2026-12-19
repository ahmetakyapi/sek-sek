# Sek-Sek · Claude için çalışma rehberi

Türkiye'nin 81 ilinde ve Avrupa, Amerika, Asya defterlerinde geçen platform oyunu (el boyaması görünüm: boyalı arka plan, sıcak sinematik ışık, yumuşak hacimli vektör karakter ve zemin; davulsuz sakin müzik ve doğa sesi). Next.js 16 + React 19.2 + Tailwind v4, kendi canvas motoru,
Neon/Drizzle skor tablosu, Vercel’de `main`den otomatik yayın: https://sek-sek.vercel.app

Önce bu rehberi ve göreve ilişkin `.claude/rules/` dosyalarını oku. Ayrıntılar [proje haritasında](.claude/proje-haritasi.md).
Kullanıcı kalıcı tarayıcı izni verdi. Bu makinede masaüstü Chrome çökebildiği için izole,
geçici profilde başsız Playwright Chromium tercih et. Node ölçümlerini, gerçek ekran bulgularını ve cihazda açık kalanları ayrı bildir.

Kalıcı tasarım tercihlerini ve doğrulamada öğrenilenleri [proje hafızasında](.claude/memory/MEMORY.md) tut.
Mobil ve web ekranları değiştiğinde [ekran turunu](.claude/skills/ekran-turu/SKILL.md) izle.
Şehir sayılarını `game/levels.ts` içindeki `LEVELS`, `WORLD_BOOKS` ve `ALL_LEVELS` üzerinden hesapla.

Yolcu çizimlerinde `components/TravellerArt.tsx` çizimleri PNG olarak verir. Oynanış hareketleri
`game/heroDraw.ts` ve `game/render.ts` içinde kalır. `public/resimler/` altındaki şehirlerden biri değişince
`npx tsx scripts/art/postcards.ts` ile küçük kartları yenile. Görsel kimlikler [çizim kurallarında](.claude/rules/cizim.md).

## Altın kurallar

1. **Tek commit.** İsteğin tüm parçalarını tamamla. Yayın yetkisi ve doğrulama varsa ana oturum tek anlamlı commit ve tek push yapar.
   Ajanlar ara commit atmaz. İş sürerken hiçbir dala push yapılmaz.
2. **Doğrulamadan push yok.** Son birleşik sürümde `npm run typecheck` → `npm run test:degisen` → `npm run build`.
   `test:degisen` yalnız değişikliğin dokunduğu testleri ve şehirleri koşar (önce `npx tsx scripts/degisen.ts --plan`); şehir
   yazarken önce `npx tsx scripts/sehir-hizli.ts <id>` (saniyeler), kanıt `JOBS=2 HIZLI=1 OUT="$(mktemp -d)" bash scripts/verify-all.sh <id>`.
   Fizik ya da çözücü bir yolu kapatabilecek biçimde değiştiyse yayından önce `npm run test:degisen -- --hepsi`.
   Seçim kuralları, ortam değişkenleri, yavaş test muhafızı ve makine payı: [`.claude/rules/dogrulama.md`](.claude/rules/dogrulama.md).
3. **Sırlar depoya girmez.** `DATABASE_URL`, `VERCEL_TOKEN` yalnızca ortam değişkeninde; `.env*` gitignore’da.
   Oyunun Neon veritabanındaki tablolar `seksek_*` önekli.
4. **Commit mesajı:** `feat|fix|refactor|docs(kapsam): açıklama`, Türkçe, gövdede madde madde ne değişti.
   Model adı yazma.
5. **Ölü kod bırakma.** Kullanılmayan export, prop, dosya ve yorum satırına alınmış kodu sil;
   `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` temiz kalsın.
6. **CI ve test bütçesi.** Doğrulamalar yerelde birleşir; PR başına tek CI koşusu (tek workflow, tek iş, yeni matris ya da iş yok;
   concurrency, `paths-ignore` ve `timeout-minutes` yerinde kalır). Yeni test koruduğu modülü içe aktarır ki seçici bulsun;
   hiçbir şey yakalamayan test silinir. Ayrıntı `.claude/rules/dogrulama.md` "CI ve test bütçesi".

## Proje haritası (kısa; uzunu `.claude/proje-haritasi.md`)

```text
game/          DOM'suz oyun çekirdeği (testlenebilir)
  sim.ts       fizik + dünya: zıplama, duvar, dash, düşmanlar, bulmaca nesneleri ve şehir mekanikleri (TIDE, LIFT, FROST, AUNT, SINK, PORTAL, FLIGHT, BELT, WING, REALM, VEHICLE, DRAWBRIDGE, GEAR, WALTZ, FIRE_ESCAPE, BAMBOO, KITE, FUNI (fünikiler `Ç İ`), SWING (sarkaç halat `ö Ö`), BEAM (ışık huzmesi: lamba `Ş Ğ`, dönen ayna `ñ Ñ`, alıcı `Ü`, kapı `Ä`), SEESAW (tahterevalli: dayanak `ï Ï` + tahta `ë`), sandık + BRIDGE…)
  levels.ts    bütün bölümler (ASCII, 24 satır; `FIRST_BOOK`'tan sonrası ikinci defter) + şehir metinleri; extend, addSignature, addFinale, bossLevel;
               `WORLD_BOOKS` yurt dışı defterleri (Avrupa 22/22, Amerika 16/16, Asya 17/17 şehir): `ALL_LEVELS` = LEVELS + defterler; Türkiye sayımı LEVELS'tan
  cities/      yeni şehirlerin ana yolu (şehir başına dosya) · finales/ meydan yolu + arena · extensions.ts, signatures.ts eski şehirlerin ek parçaları
  boss.ts      boss tanımı ve durum makinesi · public/resimler/boss/ şehir portreleri · bossLines.ts lafları · bossDraw.ts çizimi · bossFx.ts mermi renkleri ve izleri (SHOT)
  art.ts       şehir paletleri ve arka plan katmanları · atmosphere.ts ışık, bulut, süzülenler · render.ts çizici · camera.ts kamera
  graphics.ts    yerel kalite tercihi, piksel bütçesi ve kare sürelerinin takibi
  paintings.ts   şehir manzaraları, dar kadraj odakları ve küçük kart yolları · public/resimler/ resim arşivi
  terrainDraw.ts zemin · heroDraw.ts karakterler · enemyDraw.ts düşman, hatıra, nesne · portraitDraw.ts portreler
  audio.ts, music.ts, ambience.ts  ses (tek beste, şehir makamı, doğa sesi) · content.en.ts bölüm metinlerinin İngilizcesi
  challenges.ts, puzzles/, rageCourses.ts, powerCourses.ts, mirror.ts  mücadeleler, Öfke ve Yetenek Parkurları, Ayna Yolu
  looks.ts, accessories.ts, stance.ts  Mağaza · stories/ Hikâye Gezisi diyalogları · medals.ts madalya süreleri
components/    React arayüzü (Game bütün ekranlar; Modes, ScoreBoard, Shop, Editor, Coop, Race, Defter, TitleMenu, BookMap + bookMaps (eu/am/asMap), VakitPicker, NewHero…)
lib/           kayıt (storage, cloud), skor (scoreKey, antiCheat, points, rateLimit), kurallar (extras, modeHints), sürekli içerik (gorevler: günlük/haftalık görev, sandık, Sezon Yolu, vitrin, Haftanın Şehri), modlar (kupa: Bölge Kupası, kumsaati, chain, tower), bossMemory (boss hafızası: oyuncunun boss'a karşı geçmişi), düzenleyici kodu (customLevel, editorKit), i18n + ui.en
app/           / oyun · /duzenle · /hakkinda · /gizlilik · /oyuncu/[ad] · /sehir/[id] · /haritalar · /skor · /api/* (yalnız sunucuda olanlar `.web.ts(x)`: iOS derlemesine girmez)
ios/           iOS uygulaması (Capacitor; `npm run build:ios`, ayrıntı `yayin.md`)
scripts/       new-city (yeni şehir iskeleti) · city-check · check-text · sehir-bul (mekaniğe dokunan şehirler) · verify-* ve audit-* doğrulama botları · preview.cjs · art/ görsel üreteçleri
tests/         vitest: sim, mechanics, boss, camera, perf, cloud, scores, story, extras, courses, antiCheat…
```

## Ajanla çalışma

### Ortak çalışma

- Ana oturum bağımsız işleri dosya ve davranışa göre ayırır. Her görevde kapsamı, değişmeyecek sözleşmeleri
  (şehir kimliği, kayıt anahtarı, bileşen girdileri), beklenen sonucu ve hedefli kontrolü paylaşır.
- Şehirler `game/cities/` ile `game/finales/` altında ayrı ayrı yürüyebilir. Ortak dosyalardaki işleri ana oturum birleştirir.
  `components/Game.tsx`, `app/globals.css`, `game/levels.ts`, `game/render.ts`, `game/boss.ts`, `lib/ui.en.ts`
  ve ortak testler için aynı anda tek kişi yazar. Devralınca son hâli oku, yalnız ilgili bölümü değiştir ve diğer çalışmaları koru.
- Her ajan değişen dosyaları, ölçüm veya test sonucunu ve açık kalan konuyu bildirir. Ağır doğrulamaları aynı anda tekrarlama.
  Makine paylaşılır (10 çekirdek): ajan başına `JOBS=2`, her `verify-all` koşusuna kendi `OUT="$(mktemp -d)"` dizini; koşucular yük
  çekirdek sayısını aşınca kendiliğinden bekler. Başka işin sürecini veya çıktısını temizleme (`pkill` yok).
- Ajan raporundan önce: `npx tsx scripts/sehir-hizli.ts <id>` TEMİZ (tasarım + benzerlik dahil), kendi dosyalarında
  `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` temiz (kalan kullanılmayan değişken başkasının denetimini de düşürür).
- Ana oturum işler bitince birleşik farkı, TR/EN karşılıklarını ve kayıt uyumunu denetler. Son düzenlemeden etkilenen kontrolleri
  yineler ve yayın öncesi zinciri üstlenir. Kalıcı tercihleri hafızaya, uygulanabilir yöntemleri ilgili rehbere yaz.

### Hedefli kontroller

İş sırasında ilgili satırı seç. Vitest dosyalarını `npx vitest run tests/<ad>.test.ts` biçiminde çağır. Hangisinin etkilendiğini
`npx tsx scripts/degisen.ts --plan` söyler (`--taban HEAD`: yalnız commit'lenmemiş değişiklikler).

| Değişiklik | Doğrudan kontrol |
|---|---|
| Fizik, giriş ve kamera | `sim`, `mechanics`, `input`, `camera` |
| Çizim ve menü | `perf`, `heroMoves`, [ekran turu](.claude/skills/ekran-turu/SKILL.md) |
| Şehir haritası ve metni | `npx tsx scripts/sehir-hizli.ts <id>` (ölçüt, metin, meydan, baş payı, erişim, tasarım, benzerlik; saniyeler) |
| Şehir ve boss | `npx tsx scripts/city-check.ts <id>`, `boss`, `bossMemory`, `npx tsx scripts/bossbot.ts <id>` |
| Parkur ve kilit | `courses`, `dunyaModlar`, `antiCheat`, `npx tsx scripts/verify-challenges.ts <id>` |
| Metin ve hikâye | `checkText`, `story`, `npx tsx scripts/check-text.ts <id>` |
| Kayıt ve skor | `cloud`, `scores`, `antiCheat` |

### Görev rehberleri

| İş | Nereden |
|---|---|
| Yeni şehir | `/yeni-sehir <ad>` yeteneği · iskelet tek komut: `npx tsx scripts/new-city.ts <id>` (TASLAK değerlerle her kayıt; birden çok şehir `--toplu dalga.json`) · denetim `npx tsx scripts/sehir-hizli.ts <id>` · paralel dalga tarifi yetenekte |
| Yurt dışı şehri / yeni defter (Avrupa, Amerika, Asya) | `/yeni-dunya-sehri <ad>` yeteneği · iskelet: `npx tsx scripts/new-city.ts <id> --defter avrupa|amerika|asya --ad … --plaka <ülke kodu> --ulke … --kod XX` (Türkiye'ye özgü kayıtları atlar) · defter düzeni `WORLD_BOOKS` (`bookOpen`, `nextInBook`, `plateOf`) · sıradaki şehirler ve fikirler `docs/yol-haritasi.md` |
| Yeni mekanik / karo | `/yeni-mekanik` yeteneği (sim, çözücü, çizim, ses, düzenleyici, test, doğrulama botları); yeni şehirden **önce** |
| Günlük/haftalık içerik, sezon ödülü | `lib/gorevler.ts` (havuzlar yalnız sona eklenir) · `.claude/rules/modlar.md` "Görevler" · sıralama sunucuda doğrulanmış satırlardan (`sunucu.md`) |
| Yeni mod | `/yeni-mod` yeteneği (saf mantık + test, Modlar kutucuğu, oyun akışı, sıralama, menü denetimi) |
| Yeni parkur (Yetenek ve Öfke dahil) | `/yeni-parkur` yeteneği (harita, `verify-challenges`, `par`, kilit, `tests/courses.test.ts`) |
| Var olan şehre parça | `/yeni-parca` yeteneği (harita değişince madalya, mücadele, kural listeleri, ayna) |
| Mobil ve web ekranları, metin, dokunmatik | `/ekran-turu` · `.claude/rules/arayuz.md` · `.claude/rules/metin.md` |
| Yayın istendiğinde | `/yayinla` yeteneği (doğrula → tek commit → main → Vercel READY → canlı sayfa) |
| Harita, bulmaca, zorluk | `level-designer` ajanı · `.claude/rules/bolumler.md` |
| Karakter, boss, kaplama çizimi | `artist` ajanı · `.claude/rules/cizim.md` |
| Boss davranışı | `.claude/rules/boss.md` |
| Metin, menü, Title Case | `.claude/rules/metin.md` · `.claude/rules/arayuz.md` |
| Şehir doğrulama | `verifier` ajanı ve `scripts/verify-all.sh`. Etkilenen şehirleri bulmak için `npx tsx scripts/sehir-bul.ts W A Z` |
| Görselden/videodan yeni şehir, mod, kılık | `reference-to-game` skill (`.claude/skills/reference-to-game`, MIT; nereden geldiği ve oyunda nasıl kullanıldığı `KAYNAK.md`) |

## Bölüm ölçütleri (kalıcı kural)

Her bölüm, eskisi de yenisi de, şu iskeletle kurulur. Yeni şehir ya da yeni parça eklerken hiçbiri atlanmaz:

1. **Ana yol.** Şehrin gerçek yerlerinden geçen parçalar; her parça bir fikri önce güvenli yerde öğretir, sonra sınar.
   Üç hatıra (C), bir gizli pul ($), konuşan şehir insanları (n) ve tabelalar (?).
2. **Meydan kapısı (@).** Ana yolun sonu çıkış değil kapıdır; ardında final başlar (`game/finales/`).
3. **Meydan yolu.** Şehre özgü tek bir bulmaca ya da meydan okuma: oyuncu kafasını kullanır, oynanış ana yoldan farklı
   hisseder (düğme sırası, ritim, asansör, yeraltı, rüzgâr…). Bütün yol bulmaca olmaz. İçinde tam bir saklı
   **nazar boncuğu (!)**: adil ama dikkat isteyen bir yerde.
4. **Boss arenası.** Şehrin bir ayrıntısından doğan bekçi (`game/boss.ts`). Kural bütün şehirlerde aynıdır:
   işaret → saldırı → yorgunluk → üstüne bas. Şehirden şehre yalnız saldırının biçimi ve hızı değişir.
   Arenadan hemen önce bayrak, tabelada nasıl yenileceği yazar (TR + EN).
5. **Aynı mantık herkese.** Zorluk etikete uyar (Kolay: yürü + zıpla yeter; Orta: bir dash ya da duvar sekmesi;
   Zor: ikisi + zamanlama) ama hiçbir yerde kıl payı atlayış, kör atlayış ya da uzun cezalı tekrar olmaz.
   Fizik sabit adımlıdır (1/120 sn): her ekranda, her tazeleme hızında oyun aynı işler; hız ayarı fiziğe değil çizime yapılır.
6. **Görsel dil.** El boyaması, sıcak, sinematik (25 Kasım 2026, kullanıcı kararı; referans video, kuralı `.claude/rules/cizim.md`).
   Oynanan her şey (karakterler, şehir insanları, boss’lar, zemin ve duvar, düşmanlar, dost hayvanlar, toplananlar) vektördür,
   ekran çözünürlüğünde çizilir (`heroDraw`, `bossDraw`, `terrainDraw`, `enemyDraw`): kendi renginin koyusundan ince hat, yumuşak
   hacim, kenar ışığı. Siyah mürekkep yalnız tehlikede (diken, ok tuzağı). Yeni karakter, canlı ya da kaplama piksel sprite
   olarak eklenmez; arka plan katmanları düşük çözünürlükte çizilir ama `paintLayer` ile boyanır ve yumuşak büyütülür; üstüne
   atmosfer biner (`game/atmosphere.ts`: ışık, renk tonu, bulut, süzülenler). Işık sol üstten.
7. **Kanıt.** `verify-levels` (bütün bölüm, meydan yolu dahil; hatıra, bayrak, pul, nazar, çıkış; `verify-prelude` yalnız meydan yolunu yazarken hızlı deneme) →
   `verify-respawn` (hangi bayrakta, hangi düğme durumuyla ölünürse ölünsün çıkışa varılır) → `bossbot` (boss; zayıf
   oyuncu botu dahil) → `audit-difficulty` (zayıf oyuncu geçer) → `verify-items` (zayıf oyuncu her şeyi alır, aldığı yerden çıkar)
   → `verify-enemies` (düşmanlar ve oklar açıkken
   bir parçada en çok 3 ölüm, aynı yerde en çok 3). Biri FAIL ise bölüm bitmemiştir. `verify-all.sh` bunları şehir × adım
   paralel koşar: tek şehirde de bütün çekirdekler çalışır.
8. **Söz ve insan.** Her tabelanın ve her şehir insanının metni TR + EN yazılır, şehre özgüdür, kısadır ve sıcaktır;
   kişi adları oyun genelinde tekrar etmez. Tabela ne yapılacağını, insan şehri ve (üstü kapalı) gizli köşeyi anlatır.
   Metin harita bittikten sonra haritaya göre gözden geçirilir: metinde geçen mekanik haritada olmalı (`check-text`).
9. **Zorlu bölüm (15 Aralık 2026, kullanıcı; zorunlu).** Bundan sonra eklenen her bölüm Zor ya da Çok Zor'dur ve oyuncuyu
   zamanlamayla sınar: üst üste tam zamanında zıplama, duvar sekmesi bacaları (baca sekmesi), hareketli platformda doğru an,
   ok ve diken arasında ritim, sekişte daha yükseğe çıkmak. Harita düz bir çizgi gibi ilerlemez (16 Aralık 2026, kullanıcı: "tek
   düze olmasın, hep zor detaylar çıksın"). `game/challenge.ts` `ZORLU` listesindeki her şehirde en az 4 baca, 24 zamanlama
   karosu, 5 farklı zamanlama türü ve başlangıç payından (24 sütun) meydan kapısına dek en çok 30 sütun engelsiz düz yol
   (`ZORLU_MIN`) `city-check` ve `tests/sim.test.ts` ile denetlenir; `new-city.ts` yeni şehri listeye kendisi ekler
   ve Kolay/Orta kabul etmez. Zor ama adil: 5. madde ve zayıf oyuncu botu geçerli kalır. Yeni şehir hızlı yapılır: iskelet
   → boss kaydı → şehir başına bir tasarımcı (harita + metin) ve tek çizer paralel → ana oturum birleştirir.
10. **Çok zor kademe (17 Aralık 2026, kullanıcı; zorunlu).** "Artık yeni eklenecek her harita çok çok çok zor olacak, kolay bölüm yok, sınırlarını
   zorla." Bundan sonra eklenen her şehir **Çok Zor**'dur (`new-city.ts` başka zorluk kabul etmez, şehri `ZORLU` ve `COK_ZOR`'a ekler;
   `game/challenge.ts` `COK_ZOR_MIN`: en az 6 baca, 40 zamanlama karosu, 7 farklı zamanlama türü, düz yol en çok 16 sütun). Oynanış hep
   mantık + zamanlama getirir ve **çözerek geçilir, kaçarak geçilmez**: her parçanın sonu tepeye dek kapalıdır, kapı ancak parçanın
   bulmacasıyla (anahtar, ritim, köprü saati, evren kapısı, araç, fırlatma) açılır; dash'li zıplayışla (~8 karo) aşılabilecek kestirme
   bırakılmaz (kasıtlı küçük kestirmeler yalnız ödül yoludur). Adillik kuralı değişmez: kıl payı ve kör atlayış yok, zayıf oyuncu botu geçer.
11. **Birlikte çalışan mekanik, değişen şehir, kısa altın (18 Aralık 2026, kullanıcı; zorunlu).** "Her bölüm çok zor olsun; kafa yorarak,
   bazı şeylerin beraber çalışmasıyla işlesin; şehirler aynı hissettirmesin, ilerledikçe farklı detaylar olsun; altın süreleri uzamasın."
   Her parçanın sınavı en az iki mekaniğin birbirine bağlı çalışmasından doğar; kombinasyon parçadan parçaya büyür (tek → iki → üç); her
   şehirde ipucu görünür bir "önce düşün" anı vardır. Parçadan parçaya fikir, ritim, mekân ve kaplama değişir; aynı dizilim iki şehirde
   olmaz. Yeni şehirde `SOLVER_TIME` ≤ 115 sn, `BOSS_TIME` ≤ 45 sn (altın ≈ 185 sn altı): zorluk uzunluktan değil yoğunluktan gelir.
   Yeni boss'lar yeni hamlelerden ve öfke evresinden en az birini taşır (`.claude/rules/boss.md`). Şehir adı dile göre yazılır
   (Türkçe metinde Pekin, Katmandu; İngilizcede Beijing, Kathmandu; `tests/books.test.ts`).
12. **Uzun ve zengin şehir (18 Aralık 2026, kullanıcı; zorunlu).** "Uzun bölümler olsun, çok zorlu olsun; şehirlerin her detayında farklı öğeler,
   farklı kaplama öğeleri olsun." Bu tarihten sonra eklenen şehirde ana yol en az 6 parçadır ve her parça kendi kaplama varyantını (`PART_LOOKS`),
   kendi süs/sahne öğesini ve kendi mekanik birleşimini taşır; şehir en az bir yeni ya da o defterde ilk kez görülen mekanik getirir. Uzunluk
   yoğunluğu sulandırmaz (11. madde geçerli): `SOLVER_TIME` ≤ 140 sn, `BOSS_TIME` ≤ 45 sn (altın ≈ 215 sn altı).

## Harita için en kritik kurallar (tamamı ve mekanik lejantı: `.claude/rules/bolumler.md` "Tasarım tuzakları")

- **Suda zıplanmaz** (16 Aralık 2026, kullanıcı): suda zıplama tuşu kulaçtır; yüzeyden sıçrayarak çıkış yalnız 2 karo yakınında
  yüzeyi aşan katı kenar varken (`shoreBeside`). Açık suyun ortasından yüksek taşa çıkış yolu çizme; çıkışı kıyının dibine koy.
- **Baca sekmesi** (`CHIMNEY`, sim.ts): iki duvar arası en çok 4 karo olan bacada havada zıplamaya basınca duvara değmeden yakın
  duvardan karşıya sekilir (18 Aralık 2026: ortada da basış yutulmaz, hep yakın duvarın ters yanına); yön tuşu gerekmez, üst üste basınca duvardan duvara parkur hamlesiyle çıkılır
  (`heroMoves.ts` `bacaAt`). Yan yana duvarlar her zaman böyle tırmanılır; 3 karo geniş baca en iyisi.
- Platformun yerden yüksekliği **en çok 2 karo** (32 px), boşluk en çok **3 karo**, bayraklar arası en çok **75 karo**; alçak tavanda dikenli çukur ≤ 2 karo.
- Baş payı: yürünen her aralık ve tünel ağzı (`%`) en az **2 karo** yüksek. Alanı kapatan duvar haritanın en üst satırına dek çıkar (her duvar tırmanılır).
- Çözücü "aşağı" basmaz (tek yönlü platformdan iniş yerine çatlak taş `X`); düşman, ok ve boss'u görmez. Yavaşsa haritayı sadeleştir.
- Ok tuzağının hattında bayrak, tabela, kişi, başlangıç olmaz. Raylı platform çiftleri eşit aralık + ters faz.
- Gizli köşe görünür girişli; her şeyi zayıf oyuncu alır ve aldığı yerden çıkışa varır (`verify-items`, `audit-reach`).
- Saate bağlı mekanikler (gelgit, ritim, termal, donan su, yüzen ada, havuz teyzesi) uyarır, kimseyi sıkıştırmaz; su altı süresi nefesten kısa.
- "Dash + dash halkası + dash" zinciri ve nitro yalnız isteğe bağlı kestirme; zorunlu yol olmaz. Dost hayvan ile düşman aynı tür olmaz.

## Akıcılık (kalıcı kural; tamamı `.claude/rules/akicilik.md`)

Oyun her tazeleme hızında (60-240 Hz) ve her çözünürlükte aynı akar. Zamana bağla, kareye değil (`approach`, `spring`, `this.chance(p)`;
kare başına `Math.random()` yok); kare içinde ağır iş yok (zemin önceden, bütçeyle); hareketli her şey ara değerlenir; tuval
`game/graphics.ts` bütçesine uyar. Kamera ve tuval ölçümleri için [akıcılık rehberini](.claude/rules/akicilik.md) izle.

## Konu kuralları (`.claude/rules/`, ilgili dosya okununca yüklenir)

| Konu | Dosya | İçinde |
|---|---|---|
| Bölüm haritası | `bolumler.md` | lejant, çalışma döngüsü, harita değiştirmek, meydan yolu, madalyalar, ikinci defter, yeni şehir sırası, bütün tasarım tuzakları ve mekanik kuralları |
| Çizim | `cizim.md` | görsel dil, atmosfer, konuşma balonu |
| Boss | `boss.md` | kural, kademe, boss değiştirmek |
| Ses | `ses.md` | düşük kortizol, tek beste, doğa sesi |
| Metin | `metin.md` | TR + EN, Title Case, metin eklemek |
| Arayüz | `arayuz.md` | şehir kartı skor paneli, HeroPicker, sıralama ve profil, Ayarlar ve erişilebilirlik, şehir seçici, sürüm notu, renk ve yazı, Geri düğmesi, menülerde taşma yok |
| Modlar | `modlar.md` | Modlar ekranı, Günlük ve kurallar, Görevler + Sezon Yolu + Haftanın Etkinliği + Yolcu Takvimi (sürekli içerik), Kum Saati, Sinir Bozucu ve fizik kuralları, Kovalamaca, mücadeleler, Turnuva, Üçlü, Speedrun, Boss Rush, Ayna Yolu, Gezgin/Sakin Gezi, ustalar, yeni mod |
| Co-op | `coop.md` | Co-op ve işbirliği, Boss Kapışması, Düello |
| Hikâye | `hikaye.md` | Hikâye Gezisi diyalog verisi ve kaydı |
| Mağaza | `magaza.md` | kılık, para, görünüm, duruş |
| Düzenleyici | `duzenleyici.md` | /duzenle, harita kodu, Hızlı Deneme |
| Sunucu | `sunucu.md` | mağaza şartları (hesap silme, şikâyet, engel), kayıt asla kaybolmaz, harita sürümü, skor tablosu, puan, sıralamalar, arkadaşlar, topluluk haritaları, hile önleme, güvenlik, veritabanı, hayalet, başarımlar |
| Akıcılık | `akicilik.md` | kare hızından bağımsızlık, piksel bütçesi, kamera, dokunmatik, kanıt |
| Doğrulama | `dogrulama.md` | hangi komut ne zaman, sehir-hizli adımları, tasarım denetimi, benzerlik, verify-all ortamı (JOBS, ADIMLAR, ADIM_SURE, OUT), makine payı, test seçimi, yavaş test muhafızı, CI bütçesi, önizleme |
| Yayın | `yayin.md` | iOS uygulaması (Capacitor, `.web` dosyaları), çevrimdışı (sw.js), izleme, CI, fonksiyon boyutu |

## Yayın

`main`e push → Vercel otomatik derler (proje `sek-sek`). Push’tan sonra dağıtımın READY olduğunu ve
https://sek-sek.vercel.app’in açıldığını kontrol et. PR yalnızca istenirse açılır.
