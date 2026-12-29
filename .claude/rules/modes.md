---
paths:
  - "lib/quests.ts"
  - "tests/quests.test.ts"
  - "components/Quests.tsx"
  - "components/WeeklyEvent.tsx"
  - "components/Modes.tsx"
  - "components/FunModes.tsx"
  - "components/Wheel.tsx"
  - "components/Quiz.tsx"
  - "lib/wheel.ts"
  - "lib/quiz.ts"
  - "lib/hourglass.ts"
  - "components/Hourglass.tsx"
  - "tests/hourglass.test.ts"
  - "lib/tower.ts"
  - "tests/tower.test.ts"
  - "lib/regionCup.ts"
  - "tests/regionCup.test.ts"
  - "components/RegionCup.tsx"
  - "tests/wheelQuiz.test.ts"
  - "components/Challenges.tsx"
  - "lib/challengeGuide.ts"
  - "components/MapThumb.tsx"
  - "components/Tournament.tsx"
  - "components/RuleArt.tsx"
  - "components/Ending.tsx"
  - "lib/modeHints.ts"
  - "lib/extras.ts"
  - "lib/dailyPlus.ts"
  - "components/DailyPlus.tsx"
  - "lib/cityMasters.ts"
  - "game/challenges.ts"
  - "game/rageCourses.ts"
  - "game/powerCourses.ts"
  - "game/puzzles/**"
  - "scripts/verify-rage.ts"
  - "scripts/verify-rules.ts"
  - "scripts/verify-chase.ts"
  - "scripts/verify-rush.ts"
  - "scripts/verify-challenges.ts"
  - "tests/extras.test.ts"
  - "tests/courses.test.ts"
---

# Modlar, kurallar, mücadeleler

<!-- CLAUDE.md'den taşındı (26 Kasım 2026): bu dosya yalnız ilgili dosyalar okununca yüklenir. -->

**Günlük ve haftalık mücadele hep Çok Zor (18 Aralık 2026, kullanıcı).** `dailyRun` 19 Aralık'tan (`DAILY_HARD_FROM`) havuzdaki Çok Zor şehirlerden seçer (öncesi aynen); `tournamentCities` üç aşamayı da Çok Zor havuzundan seçer, çözücü süresine göre kısadan uzuna (ilk Turnuva 2.0 haftası 21 Aralık, geçmiş kaymaz; havuz `TOURNAMENT2_POOL` 136). Yeni Çok Zor şehir kendiliğinden girer; havuz boyunu bu iki satıra yaz.

**Günlük Meydan Okuma: tek hak.** Başlayınca `save.dailyTry` bugünün günü olur (bulutla birleşir); o gün bir daha
başlanmaz, yarıda bırakmak da hakkı bitirir. Koşu içinde "Baştan Başla", Tek Can düşüşü ve süre sınırı şehrin başına
döndürür ama süre ve düşüş sürer (`restartKeep`, oyun döngüsünde `ranked`). Serbest Kurallı Koşu ve Sinir Bozucu bundan muaf.

**Kurallar.** Kurallı koşular (Günlük Meydan Okuma ve serbest Kurallı Koşu) `lib/extras.ts` DAILY_RULES'tan gelir: hız,
düşüş/eksik hatıra cezası, Tek Can (düşünce baştan), Bayraksız, Zamana Karşı (bronz süre), Dash’siz. Kural haritayı
değiştirmez; yeni kural eklerken her şehirde bitirilebildiğini kanıtla. Etikete güvenme: İstanbul "Kolay" ama dash'siz
bitmiyor, bu yüzden Dash’siz yalnız NO_DASH_OK listesinde çıkar (`node scripts/run.mjs scripts/verify-rules.ts`; o şehirlerin haritası
değişince yeniden koş). Kurallı Koşu yalnız bitirilmiş şehirlerde açılır; rekoru şehir + kural başınadır.

**Saat ve can kuralları (23 Aralık 2026, kullanıcı: "bayraksız ve tek can aynı mantık, daha fazla içerik ekle").** `FreshRule`, `FRESH_RULES`; `RuleArt` ailesi
**Saat ve Can**. Fiziğe ve haritaya dokunmazlar, bu yüzden dünya şehirleri dahil her şehirde açıktır (kanıt gerekmez): **Üç Can** (`lives`: üçüncü düşüşte şehrin başı, canlar
dolar; HUD'da kalp), **Artan Ceza** (`deathStep`: 2, 4, 6… sn, `STEP_CAP` 5 katta durur), **Gizli Av** (`perSecret`: eksik pul ve nazar 25'er sn), **Pahalı Dash** (`dashCost`:
saate 1 sn), **Durmak Yok** (`idleClock`: yerde 0,5 sn'den uzun durunca saat iki kat), **İnce İp** (üç can + artan ceza), **Dörtnala** (%15 hız + durmak yok). Pahalı Dash ve Durmak
Yok ek süreyi ham süreye yazar (`Game.tsx` `clockRef`; `w.time` değişmez, mekanik saatleri kaymaz): ham süre yalnız uzar, hile alt sınırı geçerli kalır; düşüş ve gizli cezalarını
sunucu `dailyAdjust` ile kendisi hesaplar. Günlüğe `FRESH_RULES_FROM` (2026-12-25) ile girerler; aynı gün **Tek Can günlükten çıkar**, çünkü tek haklı günlükte Bayraksız'la birebir
aynıydı (serbest Kurallı Koşu'da kalır: orada süre sıfırlanır). Yeni kural eklerken sor: günlükte var olan bir kuraldan farklı bir karar verdiriyor mu?

**Kural simgeleri.** `components/RuleArt.tsx`: her kuralın SVG piktogramı, ailesi (Kurallar, Güç, Zemin, Görüş, Fizik, Baskı, Karışım)
ve zorluğu (1-5 alev); "ne değişir" rozetleri kural tanımından türer (`rulePerks`). Seçim ekranında canlı önizleme
(`CourseScene` + kuralın görünüşü). Yeni kural eklersen RULE_ART'a ve `glyph`'e yaz.

**Sinir Bozucu modlar.** `lib/extras.ts` RAGE_RULES (yirmi üç: Cehennem Yolu, Kaygan Dünya, Ters Tuşlar, Çöken Dünya, Kâbus, Son Nefes, Karanlık Yol, Baş Aşağı, Ayna Ekran, Turbo, Gece Yarısı, Kaos, Ay Yerçekimi, Fırtına, Görünmez Dikenler, Hayalet Zemin, Dar Kadraj, Kör Kâbus, Kovalamaca ve yeniler: Ağır Yerçekimi, Kısa Dash, Af Yok, Deprem; görüntü modları `view`: karanlık `renderer.dark`, ters ekran tuvalin CSS dönüşümü, menüde sıfırlanır):
Kurallı Koşu altyapısında (`save.rules`, rekor şehir + mod başına), günlüğe çıkmaz (RULES'ta yoklar). Fizik `ruleLevel()` ile
bölüme yazılır: `LevelDef.slippery` (her zemin buz), `crumbleAll` (üstü boş her katı yüzey çatlak taş; başlangıç, bayrak, çıkış
ve boss arenası sağlam); Ters Tuşlar girdide (`swapPhase`, 9 sn'lik turun son 4 sn'si, öncesinde uyarı). Kaygan ve çöken
fizik yalnız SLIPPERY_OK / CRUMBLE_OK şehirlerinde açılır: yeni şehir ya da harita değişikliğinde
`node scripts/run.mjs scripts/verify-rage.ts <kaygan|coken> <şehir>` koş ve listeye yaz. Renk ailesi kiremit (`--color-coral`).

**Yeni fizik kuralları (21 Kasım 2026).** `LevelDef.heavy` (Ağır Yerçekimi: yerçekimi ×1,25, `HEAVY`), `shortDash` (Kısa Dash: dash süresi ×0,7, `SHORT_DASH`),
`noMercy` (Af Yok: coyote 0, zıplama tamponu 0,02 sn, `NO_MERCY`); üçü `ruleLevel` ile bölüme yazılır ve yalnız `HEAVY_OK` / `SHORT_DASH_OK` /
`NO_MERCY_OK` şehirlerinde açılır: listeye şehir yazmadan önce `node scripts/run.mjs scripts/verify-rage.ts <agir|kisadash|afyok> <şehir>` (çözücü çıkışa varmalı;
`--hepsi` bütün şehirleri dener, yavaştır: şehirleri ayrı süreçlerde koş). Haritası değişen şehirde yeniden koş. Kanıt (21 Kasım 2026, `BUDGET=5000`): Ağır Yerçekimi 27/40 şehir, Kısa Dash 39/40 (Malatya yok), Af Yok 40/40; kanıtlanamayanlar kapalı kalır, bütçeyi artırıp yeniden denenebilir. Deprem yalnız görüntüdür
(`view.quake` → `renderer.quake`, sarsıntı ayarı kapalıysa etkisiz) ve her şehirde açıktır. Önizleme: `rage-quake` (globals.css).

**Güç kuralları (5 Aralık 2026, kullanıcı: günlüklere hızlı koşma, uçma da gelsin).** Oyuncuya yetenek veren üç kural (`PowerRule`, `POWER_RULES`;
`RuleArt` ailesi **Güç**, açık yeşil `#8fe3a6`): **Kanatlı** (`kanatli`, `LevelDef.wingAlways` → `Player.airJump`: kanat halkasının havadaki zıplaması her havada bir kez;
yere, halata, suya değince ve duvardan sekince dolar; halka hakkı önce harcanır, `wingJump` olayı ve çizimi aynı), **Hızlı Koşu** (`hizlikosu`, `fastRun`: koşu ×1,3 = 130 px/sn,
`FAST_RUN`; nitro ×1,55 ondan hızlı, ikisi çarpılmaz; dash sonrası hız koşu hızına iner; serin esinti izi, kamera nitro gibi hızlanır) ve **Süzülüş** (`suzulus`, `glide`:
havada zıplama basılıyken `GLIDE.time` 1,2 sn güç; ilk 0,25 sn'de en çok 80 px/sn yükseliş, sonra düşüş en çok 60 px/sn; yerde/halatta/suda dolar, duvarda dolmaz; tüy açıkken tüy kazanır;
poz `POSES.soar`, kalan güç oyuncunun çevresinde yeşil yay). Hepsi `ruleLevel` ile bölüme yazılır, ceza düşüş başına 3 sn. **Hile önleme:** koşu + bant (190 px/sn) dash hızının (285,
`VMAX_X`) altında: `minScoreMs` değişmeden geçerli (`tests/antiCheat.test.ts` "güç kuralları"). **Kanıt:** `WING_ALWAYS_OK` / `FAST_RUN_OK` / `GLIDE_OK` listeleri
(`node scripts/run.mjs scripts/verify-rage.ts <kanatli|hizlikosu|suzulus> <şehir…>`; Süzülüş'te basılı zıplama süzüldüğü için çözücünün makroları da süzülür, yol değişir: yetenek kuralı da kanıtsız açılmaz). 4 Aralık 2026 kanıtı: üçü de 60/61 (`POWER_PROVEN`; Ordu'da çözücü x≈111'de takılır, kapalı). Listede olmayan şehri betik atlar: yeni şehirde `--hepsi` ile koş (`verify-rage.ts kanatli burdur --hepsi`).
**Dünya şehirleri (12 Aralık 2026):** Günlük Meydan Okuma şehri `dailyRun(gün, ALL_LEVELS)`; havuz `DAILY_POOL` (21 Aralık 2026'dan önce 81 Türkiye şehri, sonra defter şehirleri de; yeni şehrin giriş pazartesisi `lib/poolOrder.ts`). Günün Boss'u `dailyBoss(gün, LEVELS, ALL_LEVELS)` (arena Türkiye'de kalır). Kanıt `tests/worldModes.test.ts`.

**Tarih kapıları:** Günlük Meydan Okuma `dailyRules(gün)`: `POWER_RULES_FROM` (2026-12-05) öncesi eski `RULES`, sonrası `FREE_RULES` (= RULES + güç); geçmiş günlerin kuralı değişmez
(`tests/extras.test.ts` eski formülle karşılaştırır). Haftanın Etkinliği `EVENT_RULES` sona eklendi, `EVENT_GROWTH` [['2026-12-07', 17]] ile 7 Aralık haftasından seçime girer
(`tests/quests.test.ts` geçmiş haftaları sabitler). Kurallı Koşu listesi `FREE_RULES` (Kurallar ve Güç öbekleri, başlıklı); Skor Tablosu → Modlar kural seçicisi de. Görevler: günlük `guc`,
haftalık `guc` (`RunReport.rule`), 7 Aralık satırına bağlı. Çark ve Günün Üçlüsü değişmedi.

**Modlar ekranı (21 Kasım 2026 premium yenileme; 5 Aralık 2026 on kutucuğa indi, kullanıcı: "gereksiz mod varsa kaldıralım, gerekirse içeriye alınsın").** Hiyerarşi: başlık > Bugün > on kutucuk > çeşit sayfası.
Üst bölge: başlık + arama + Geri. **Bugün** satırı: başlık, çizgi, sakin şerit (`.mode-strip`: "▶ Devam Et: …" ve "Sana Önerilen ★ ad"; dar ekranda alta iner) ve "◎ Görevler n/3 · Basamak k ›" (Görevler'in kendi işi). Altında
bir **öne çıkan kart + üç yan kart** (`sm:grid-cols-3`, `lg:grid-cols-[1.55fr_1fr_1fr_1fr]`): Günlük Meydan Okuma (`.mode-card.today-hero`: degrade + üstte ince şerit, şehrin hatıra madalyonu `.today-medal`, kural · "Günde tek hak", büyük Oyna + 🏆),
Günün Üçlüsü (Mücadele ve Boss birer satır: ▶ ve 🏆 kare düğmeler), Haftalık Turnuva (kartın tamamı açar) ve Haftanın Etkinliği (kiremit; eskiden ızgarada kutucuktu, artık Bugün kartı: haftanın kuralı, "Üç şehir, toplam skor", "Etkinliğe Gir ›").
Geniş ve yüksek ekranda (`wide`) üst bölge sabittir, yalnız ızgara kendi alanında kayar (`.mode-grid`); küçük ekranda hepsi tek kaydırma alanındadır (ızgara orada `shrink-0`: `min-h-0` verme, taşan içerik tıklanamaz olur).
**On kutucuk** (`lib/modeHints.ts` `TILES`, `TILE_ORDER`; her kutucuk bir ya da birkaç **çeşit**, yani `ModeId`): Yol (çivit) Mücadeleler [Mücadeleler, Kum Saati] (en başta, 1 tuşu; 5 Aralık 2026, kullanıcı) ·
Kurallı Koşu [Kurallı Koşu, Çarkıfelek] · Sinir Bozucu [Sinir Bozucu, Kovalamaca, Öfke Parkurları] · Speedrun (Tam Tur, doğrudan açılır); Arena (kiremit; eski adı Meydan Okuma, İngilizcede Mücadeleler'le aynı "Challenges" okunuyordu) Bölge Kupası · Boss Rush [Boss Rush, Kâbus Rush, Çifte Rush, Boss Kulesi]; Birlikte (turkuaz) Düello · Co-op;
Keşfet ve Üret (açık çivit) Keşfet [Hikâye Gezisi, Sakin Gezi, Defter Bilmecesi] · Atölye [Bölüm Düzenleyici, Topluluk Haritaları]. Gruplar `TileGroup` (şekil + ad + çizgi; şekil renk körü için ikinci işaret).
Yerleşim: Yol 1280 px+ (`xl`) dört sütun, altında iki; Arena ve Birlikte `xl`de yan yana; 1024 px'te dört sütun ve yan yana aile adları kesiyordu, kullanma. **Tek çeşitli kutucuk** doğrudan açar; **çok çeşitli kutucuk** aynı panelde **çeşit sayfası** açar
(`sheet`: büyük çizim, aile · "{n} Çeşit", ad, açıklama, çeşitler iki sütun `ModeTile` + 🏆 `RankChip`; Geri "← Modlar" olur ve sayfayı kapatır, `data-back` korunur; açılınca ilk açık çeşide odak; `.sheet-in` girişi).
`HubTile`: aile renginde büyük madalyon (`.mode-art.big` 60 px, üstüne gelince hafif büyür/döner), sayı tuşu, "Yeni", ad + sağda "{n} Çeşit ›" ya da 🏆, en çok iki satır açıklama, "+ öbür çeşitler", **tek rozet** + durum + ince çubuk. Ad üstte, durum satırı dipte (`mt-auto`), madalyon ortada: aynı sıradaki kartlar yazı uzunluğundan bağımsız hizalı.
Açıklamaya `block` verme: `line-clamp`in `display`ini ezer, metin dört satıra yayılır. Kilitli kutucuk kesik çizgili ve nasıl açılacağını söyler. Geçişler yalnız transform/opacity, `prefers-reduced-motion: no-preference` içinde;
`filter`, `backdrop-filter` ve büyük gölge yok. Düğme boyu fareyle 36 px, dokunmatikte 44 px. Yeni bilgi önce ipucuna (`title`) ya da Nasıl Oynanır kartına; kutucuğa ikinci rozet ekleme.
**Kaldırılanlar (5 Aralık 2026):** süzgeç çipleri (on kutucukta gereksiz; `FILTERS`, `passesFilter` silindi) ve **Maraton** (rastgele üç şehir, sıralamasız; Speedrun Tam Tur aynı işi görür).
`save.maraton` alanı ve bulut birleşmesi yerinde kalır (kayıt kaybolmaz); "Maratoncu" başarımını bugün Haftalık Turnuva'yı bitirmek kazandırır, eskiden kazanılan sayılır.
**Kaldırılanlar (27 Aralık 2026, kullanıcı: "gereksiz modları kaldıralım", "eski kayıtları da sil"):** Ayna Yolu, Ayna Tam Tur, Günün Aynası, Parkur Zinciri, Gezgin Turu. Turnuva ve Kum Saati aynı işi sıralamayla görüyordu;
ayna haritası fizik, çözücü, çizim ve on iki test dosyasında ayrı dal istiyordu. Kayıt alanları `dropRetired` (`lib/storage.ts`) ile yerelde ve bulut birleşmesinde silinir; `aynatur` ve `gunluk-a` tablolarına skor yazılmaz (400).
**Mücadeleler dört başlıktır** (aynı gün, kullanıcı: "çok fazla başlık oldu"): Kesitler · Usta (Usta + Akış) · Efsane (Efsane + Evren + Kâbus) · Özel (Yetenek + Kaçış Odası); `lib/challengeGuide.ts` `CHALLENGE_TABS`. Yeni tür yeni başlık açmaz, bir başlığın `kinds` listesine girer; satırın adı, rengi ve kilidi türündendir.
Bulma araçları (`lib/modeHints.ts`, saf ve testli: `tests/extras.test.ts` "Modlar ekranı"): arama kutucuğun adını, açıklamasını ve **içindeki çeşitleri** de arar (`tileMatches`: kutucuk adı eşleşirse bütün çeşitler, yoksa eşleşen çeşitler; "kangal" Sinir Bozucu → Kovalamaca,
"kule" Boss Rush → Boss Kulesi); rozet sözleri ("zor", "yeni", "2 kişi") de bulur; Türkçe harf farkı yok, `/` odaklar, Esc önce temizler; hiçbiri kalmazsa "Eşleşen Mod Yok". `MODES` kataloğu her çeşit için zorluk (`heat`), kişi sayısı,
sıralama, `isNew` ve `howto` adımlarını tutar; **yeni mod eklerken** `ModeId`, `NAME`, `MODES`, `TILES` (doğru kutucuğun `variants`ine; yeni kutucuk yalnız yeni bir oyun biçimiyse) ve `ModesHub` `V` kaydını birlikte yaz.
1-9 tuşları ızgarada `tileForDigit` ile kutucuğu, çeşit sayfasında n'inci çeşidi odaklar; oklar gezer (`neighbor`), Enter açar; kilitli kutucuk odaklanır ama açılmaz (`aria-disabled`). "Sana Önerilen" (`recommend`: en çok iki mod;
hiç oynamamışa günlük + Co-op, yeni bitirene Kurallı Koşu, boss yenene Boss Rush, kupası olmayana Bölge Kupası, Üçlü yarımsa Üçlü…) Devam Et'teki modu önermez; ana menüde Modlar kutucuğu aynı öneriyi
alt yazıda söyler ve ekran açılana dek "Yeni" yazar. Bir moda ilk girişte kısa "Nasıl Oynanır" kartı (`HowToCard`) bir kez çıkar (`seksek:modeIntro`, yalnız bu tarayıcıda; Geri sayılmaz, "Anladım, Başla" sayılır);
`audit-menus` o anahtarı önceden doldurur (yalnız `modlar-nasil` ekranı boş açar).

**Yetenek Parkurları** Modlar → Mücadeleler altında baştan açıktır. `game/powerCourses.ts` içindeki `POWER_COURSES`
haritaları `guc-` öneki taşır. `challengeLevel` yalnız ilgili parkurun `LevelDef.power` değerini aktarır.
`step` (Hava Adımı) havada bir ek zıplama ve Dash hakkı verir. `echo` (Çift Dash) havada ikinci Dash'e izin verir.
`powerReady` yere basınca yenilenir. Girdi, gösterge ve çözücü aynı hakkı izlemeli. Olağan bölümde güç yoktur.

**Öfke Parkurları** Modlar → Sinir Bozucu altındadır. `game/rageCourses.ts` içindeki `RAGE_COURSES` uzun ve çok zor haritalardır.
`level` görünüş şehrini belirler. O şehir bitince parkur açılır. Yurt dışında Prag'da çarklar, New York'ta yangın merdivenleri,
Pekin'de uçurtmalar ana mekaniktir. Şehir aramasında `ALL_LEVELS` kullan.

Her iki tür `ALL_CHALLENGES` üzerinden bulunur. Skor anahtarı `mucadele:<id>`. Tarihli seçimleri korumak için `CHALLENGES` havuzuna ekleme.
Harita, madalya ve çözücü kontrolleri [parkur rehberinde](../skills/yeni-parkur/SKILL.md).

**Mücadele seçimi.** `lib/challengeGuide.ts` içindeki sıra liste, devam ve bitiş ekranlarında ortaktır.
Kilitleri, madalya eşiklerini ve puanlamayı parkur verisinden al. `MapThumb` önizlemesinin sonuna sürükleyerek
ve klavyeyle erişilebilmeli. Günün Mücadelesi yurt dışındaki bir şehirde de olabilir.

**Şehir Mücadeleleri (28 Aralık 2026).** Yeni şehrin mekaniğini sınayan kesiti `game/cityCourses.ts` `CITY_COURSES`'a yazılır, `CHALLENGES`'a değil: o havuz büyürse geçmiş günlerin ve haftaların
mücadelesi değişir. İngilizce adı `lib/ui.en.ts`'te. `gold` yalnız `fast-time.ts` ölçtüyse yazılır.

**Mücadele haritaları.** `game/challenges.ts` CHALLENGES: şehir + bayrak aralığı (`from`, `to`) + `par` (çözücünün süresi).
Harita şehirden kesildiği için şehir haritası değişince kesit de değişir: Zor şehre dokununca `node scripts/run.mjs scripts/verify-challenges.ts`
koş, süre çok oynadıysa `par`ı güncelle. **Madalya** (26 Kasım 2026, elden geçti): `par` çözücünün *ilk bulduğu* yolun süresidir, en hızlısı değil (parkurdan parkura
gerçek hızlı koşunun 1,2-2 katı); madalya ona dayanmaz. Altın = en hızlı makro süresi × 1,15, yukarı yuvarlanır:
`npx tsx scripts/fast-time.ts <id>` (çözücünün makrolarıyla süreye göre A* arama, `solve` `order: 'time'`; büyük parkurda
`BUDGET=40000`, bütçe dolarsa "bütçe" yazar; varamazsa `SPEED=120` dene: daha hızlı ama en iyi süreyi kaçırabilir; sandıklı ve
raylı büyük parkurda o da yetmeyebilir, o zaman `gold` yazılmaz) → `gold` alanı. Yol düşman ya da okla ölüyorsa (`yol N kez ölür`)
gerçek koşu beklemek zorundadır: × 1,3 kullan. Ölçülmüş bir insan koşusu (× 1,08) bundan sıkıysa o korunur, ama `par`ın
0,6'sından küçük elle değer şüphelidir. Altın hile önleme alt sınırının (`minTimeMs`) en az 1,3 katı (`tests/courses.test.ts`).
`gold` yoksa `goldOf` (kesit ve Usta Parkuru `par` × 0,85, Öfke Parkuru `par`); gümüş altın × 1,5, bronz × 2,2 (`challengeMedals`). **Efsane Parkurları** (26 Kasım 2026, yeni kademe; 1 Aralık 2026 çok zorlaştı, beş parkur: Sümela, Derinkuyu, Nemrut, Zil Kale, Pamukkale Travertenleri; anahtar-kapı, zamanlamalı tokmak/ritim zincirleri, termal + donan su): `game/puzzles/legend.ts`, `tier: 'efsane'`, Mücadeleler'de Efsane başlığında; görünüş şehri + `LEGEND_UNLOCK` (3) Usta Parkuru bitince açılır (`courseOpen`), altın `fast-time` × 1,15. **Kâbus Parkurları** (1 Aralık 2026, Efsane'nin üstü; altı parkur: Palandöken, Ani, Truva, Kelebekler, Kapadokya Gökyüzü, Binbirdirek Sarnıcı): `game/puzzles/kabus-*.ts`, `tier: 'kabus'`, kimlik `kabus-<yer>-<fikir>`, Efsane başlığında (`--color-nightmare`); `NIGHTMARE_UNLOCK` (3) Efsane bitince açılır. Işınlanma, uçuş tüyü, sandık + köprü burada zorunlu yolun parçası olabilir. 2 Aralık 2026: altı Kâbus daha (Koza Han İpek Atölyesi, Demir Çelik Fırınları, Sema Göğü, Düden Uçurumu, Zincirli Bedesten, Göbeklitepe Taşları; `nightmare-workshop.ts`, `nightmare-wing.ts`, `nightmare-mixed.ts`): yürüyen bant ve kanat halkası da zorunlu yolda. **Evren Parkurları** (2 Aralık 2026, yeni kademe, Efsane başlığında, `--color-realm`): `game/puzzles/universe-a.ts`, `universe-b.ts`, `tier: 'evren'`, kimlik `evren-<yer>-<fikir>`; sekiz parkur, Evren Kapısı (`0`) ile Gün/Gölge taşları (`(` `)`) ana fikir; Efsane gibi `LEGEND_UNLOCK` (3) Usta Parkuru ister. **Kademe içi zorluk** (`courseScore`, saf): elle çizilmiş kademelerde liste kolaydan zora sıralanır (tehlike yoğunluğu, mekanik ailesi sayısı, uzunluk, altın süre). Tüylü + termalli + şelaleli büyük parkurda `fast-time` 150000 bütçeyle de varmayabilir: altın bayrak bayrak ölçülür (parça süreleri toplamı × 1,15). **Kaçış Odaları** (1 Aralık 2026, Mücadeleler'in Özel başlığında): `game/rooms/` (`ESCAPE_ROOMS`, kimlik `oda-<yer>-<fikir>`), kısa, kapalı, tek bulmacalı odalar (anahtar, sandık, gizli kapı, yeraltı); `ALL_CHALLENGES`e girer, `MASTER_COURSES`e girmez (turkuaz). Tüylü haritada `fast-time` 40000 bütçede bitmeyebilir: `BUDGET=150000`. Yeni parkur yolu `/yeni-parkur`. 4 Aralık 2026: `game/puzzles/mastery.ts` (4 Usta: Ayder Şelale Yolu, SEKA Kâğıt Fabrikası, Kapalıçarşı Kapıları, Manyas Kuş Cenneti; 2 Efsane: Alsancak Limanı, Nemrut Kalderası): ıslak taş, bant, ışınlanma kapısı, kanat halkası, tüy ve halat Usta kademesinde de öğretilir. **Usta Parkurları** `game/puzzles/` (timing.ts, riddle.ts, nature.ts → `MASTER_COURSES`):
elle çizilmiş zamanlama/bulmaca bölümleri, Mücadeleler listesinde kesitlerin altında kendi başlığıyla; ALL_CHALLENGES'tadır ama CHALLENGES'ta değil
**Akış Parkurları ve akış zinciri (18 Aralık 2026, kullanıcı: "üst üste doğru güzel hareketler yaparak geçelim").** Sim: `World.flow` `{ n, kind, t }` (`sim.ts` `FLOW`: saf kayıt, fiziğe dokunmaz). Zincir; duvar sekmesi, baca sekmesi, dash, halat ve uçurtma bırakma, füniküler zıplaması, yay ya da ezme sekişi ve kanat zıplamasıyla birer halka büyür; yerde ya da suda 0,25 sn'den uzun kalınca biter (`t` bu bekleme), ölünce sıfırlanır; eş (co-op) zincire girmez. `flowBest` koşunun en uzun zinciri. `flow` olayı n ≥ 2'de gelir (`tier` 1/2/3: 3, 5, 8+). Geri bildirim: Hud kartının altında (sol üst) sakin çip "×n · Güzel Akış / Akıcı / Kusursuz Akış" (3'ten başlar), halka başına yumuşak yükselen çan (`audio.ts` `flow:N`, 5'ten sonra kısık beşli, 8'den sonra tiz çan), 5+ halkada altın hız çizgileri (`render.ts` `handle`) (bölüm sonundaki "En Uzun Akış" hücresi 29 Aralık 2026'da kullanıcı isteğiyle kaldırıldı; geri eklenmez). Görevler: günlük "Bir Koşuda 6 Hamlelik Akış Yap", haftalık "{n} Koşuda 8 Hamlelik Akış Yap" (`RunReport.bestChain`; 21 Aralık 2026'dan seçime girer). **Akış Parkurları** `game/puzzles/flow.ts`, `tier: 'akis'`, kimlik `akis-<yer>-<fikir>`, Mücadeleler'de Usta başlığında (≈ Akış, turkuaz); Usta gibi görünüş şehri bitince açılır (ek kilit yok: akış beceri sorusu, bulmaca değil). Kart, süre madalyalarının yanında **Hedef Akış** (`Challenge.chain`) gösterir; hedef `scripts/flow-measure.ts` ile çözücünün yolunda ölçülen zincirin altında kalır (çözücünün yolu alt sınırdır). Haritada hamleler arasında zemin yok: boşluk dikenli, geçitler pencere ve kapıdır. Halat ve uçurtmalı parkurda çözücü ek akış makrolarını (`flowMacros`) kullanmaz (durum sayısı katlanır).
(turnuva ve Günün Mücadelesi seçimi kaymasın). Liste ekranı geniş ekranda iki sütun (sol ve sağ dengeli, sıralama kendi alanında kayar). Skoru `mucadele:<id>` anahtarıyla aynı tabloda (genel sıralamaya girmez), en iyisi `save.challenges`. Mücadelede hatıra, pul ve nazar yoktur (`challengeLevel` kesitte ve elle çizilmiş parkurda kaldırır; 1 Aralık 2026). Skor yazılınca liste sıraları hemen yenilenir (`lib/listRanks.ts` `invalidateRanks`).

**Haftalık Turnuva.** Eski düzen (21 Aralık 2026 haftasından önce, aynen kalır): `lib/extras.ts` `tournamentFor(hafta)`, CHALLENGES'tan üç farklı şehrin kesiti,
skor `turnuva:<hafta>:<mücadele>`. **Turnuva 2.0** (`TOURNAMENT2_FROM` 2026-12-21, 16 Aralık 2026, kullanıcı: "haftalık çok kötü"): üç **tam şehir**, kolaydan zora
(`tournamentCities(pazartesi)`: Orta → Zor → haftanın tohumuyla Zor ya da Çok Zor), `ALL_LEVELS` havuzundan, zincirli (art arda iki hafta ortak şehir yok, zincir ilk haftadan),
TASLAK şehir yok; havuz boyu `TOURNAMENT2_POOL` (yeni şehir eklenince gelecek bir pazartesiyle satır yaz). Zorluk etiketi canlı okunur: seçilmiş şehrin etiketi değişirse o hafta kayabilir.
`tournamentIds(hafta)` iki düzeni tek yerden verir (sunucu, Sezon, Modlar kartı). Kilitli şehir de oynanır, sınırsız deneme; aşama başına **en iyi net süre** sayılır, toplam üçünün
toplamı. Sıra: üçünü bitirenler toplam net süre, eşitse az düşüş, sonra erken bitiren; bitirmeyenler ayrı **Yolda** listesinde (kaç aşama). **Lig** (`leagueOf`, yüzdelik): Elmas ilk %5,
Altın %20, Gümüş %50, gerisi Bronz (eşik yukarı yuvarlanır, lider hep Elmas). Ekran `components/Tournament.tsx` `TournamentHub` (aşama kartları: şehir, zorluk, en iyi net + ham ve indirim,
▶ Oyna; toplam, lidere fark, lig rozeti, kalan süre, ilk 10 + Yolda), koşu `Game.tsx` `startTournamentCity` (`tournamentRef` dolu, `challengeRef` boş), bitiş `TournamentEnd` (net döküm).
İz `save.turnuva` (`TournamentMark`, yalnız bu hafta; `detail` en iyi koşunun ham süresi, düşüşü ve toplananları, `mergeTournament` en iyiyle birlikte taşır). Kapanmış haftaların ilk üçü
oyuncu sayfasında kalıcı rozet (iki düzende de). Menü denetiminde v2 ekranları `NOW=2026-12-23T12:00:00+03:00 ONLY==turnuva,=turnuva-sonu` ile görülür.

**Net süre (16 Aralık 2026, kullanıcı: "toplanan şeyler süreyi düşürsün, hatıra toplamayan ile toplayan ayrışsın").** Tek sabit `PICKUP_SECONDS` (hatıra 5, pul 10, nazar 10 sn),
saf işlevler `pickupBonusMs`, `netTime` (sıfırın altına inmez). Günlük Meydan Okuma'da `NET_DAILY_FROM` (2026-12-17) gününden: eksik hatıra cezası (`missingFor`) kalkar,
`dailyAdjust` kural cezasından toplananları düşer (`dailyScore(…, { stamp, charm })`); önceki günler eski formülle aynı (`tests/extras.test.ts` "net süre"). Turnuva 2.0 her aşamada net süre.
Bitiş ekranları (DailyEnd, TournamentEnd) "Net Süre" + Ham Süre + indirim satırları; HUD'da koşu sırasında yalnız hatıra indirimi görünür (turkuaz −N).

**Günün Üçlüsü (21 Kasım 2026).** Bugün şeridinde üç iş: Günlük Meydan Okuma (tek hak), Günün Mücadelesi (`dailyMini(gün)`: CHALLENGES'tan kesit) ve
Günün Boss'u (`dailyBoss(gün, LEVELS)`: boss arenası, `rushArena`); ikisi serbest tekrar, skor yalnız en iyi süre. Seçim tarihe bağlı ve zincirlidir
(art arda iki gün aynı gelmez; boss meydan okuma şehriyle çakışmaz; sunucu ve istemci aynı sonucu bulur). İz `save.trio` (`TrioMark`: bugünün süreleri,
`days` tamamlanan Üçlü sayısı, `last`; `markTrio` / `settleTrio` / `mergeTrio` / `cleanTrio`, bulutla birleşir); üçü de bitince `trio` / `trio7` başarımı.
Skorlar aynı tabloda `gunluk-m:<gün>` / `gunluk-b:<gün>` (Skor Tablosu → Günlük → Meydan Okuma / Mücadele / Boss; genel sıralamaya ve toplu aktarıma girmez).

**Günün Çeşitleri (18 Aralık 2026, kullanıcı: "günlük mücadeleye farklı oyun modları ve seçenekler de ekleyelim"; açılış `DAILY_PLUS_FROM` 2026-12-21).** Günlük Meydan Okuma'nın yanında yedi ek koşu (üç Günün Parkuru + dört çeşit);
saf mantık `lib/dailyPlus.ts`, ekranlar `components/DailyPlus.tsx` (`PlusHub`, `PlusEnd`), Game.tsx `startPlus` / `plusResult` / `plusEnd`. Hepsi yalnız tarihten türer (sunucu ve istemci aynı sonucu bulur),
21 Aralık'tan önce kart kilitli ve sunucu satırı kabul etmez (`plusOpen`; `minScoreMs` kapalı günde Infinity). Modlar → Bugün → Günün Üçlüsü kartının üçüncü satırı ("Çeşitler n/7 ▶") ve Kurallı Koşu kutucuğunun çeşidi (`plus`) açar.
- **Günün Parkurları** (`sabah` / `ogle` / `gece`, `gunluk-p1|p2|p3:<gün>`; 21 Aralık 2026, kullanıcı: "hemen bitmesin, günlük oynanacak otomatik haritalar"):
  her gün üç yeni harita. `game/dailyCourses.ts` `gunlukParkur(kind, day)` kanıtlı parçaları (`game/dailyParts.ts`, 140 parça, üç kademe) günün
  destesinden çeker, `dik` tek haritaya diker; ortaya `Challenge` çıkar (`challengeRef` akışı, altın = par × 1,15). Bir şehrin parçası o gün bir kez gelir.
  **Havuzu büyütmek:** `scripts/daily-parts.ts --dene --pay=i/3` (üç süreçte) → `--yaz`; var olanın SIRASI değişmez, yeni sona girer. Boy değişince
  seçim kayar: `PARCA_POOL`a gelecek bir günden başlayan satır yaz. Kanıt `--gun <gün> --n=16 --pay=i/4` (dört süreç, ~45 sn: 48 harita bayraktan bayrağa
  çözülür); motor ya da üretici değişince `test:degisen` önümüzdeki 8 günü kendisi dener. Yeni şehir havuza kendiliğinden girmez.
- **Boss Üçlüsü** (`boss3`, `gunluk-r:<gün>`): `dailyGauntlet` üç farklı Türkiye arenası (ilki Günün Boss'u, günün meydan okuma şehri yok), `rushRef.gauntlet`; süre ve düşüş birikir. Alt sınır `BOSS_FLOOR_MS × 3`.
- **Günün Çeşnisi** (`cesni`, `gunluk-x:<gün>`): günün şehri + `dailyTwist` ek kuralı (`TWIST_RULES`: tek can ve bayraksız olmayan, günlüğün `RULES`/`POWER_RULES` havuzundan ayrık; şehre `ruleFits` ile uyar). İsteğe bağlı: skor = günlük net skor × `TWIST_MULT` (0,85).
- **Hasat** (`hasat`, `gunluk-t:<gün>`): günün Çok Zor şehirlerinden `harvestCity` (günün şehri ve dünkü hasat şehri değil); skor = süre + düşüş × 5 sn − 2 × toplanan indirimi (hatıra 10, pul 20, nazar 20 sn).
- **Hak kararı:** sıralamalı klasik günlük TEK hak kalır (`dailyTaken` değişmedi, çeşitler hakkı tüketmez, hakkı olmayan da çeşit oynar). Çeşitler **serbest tekrar**dır (Günün Üçlüsü'nün mücadele/boss parçaları gibi): her koşu skoru gönderir, tabloda
  yalnız en iyi süre kalır (`least`), cihazda `TrioMark` aynı gün en iyiyi tutar. Gerekçe: serbest tekrar öğrenmeyi (boss üçlüsünü) ödüllendirir, ranked hak baskısı yalnız klasikte; çeşit başına en iyi skor sunucuda doğrulanır.
  Rahat Mod bu koşuları yavaşlatmaz (hız kuralındır, `rahatKosu`), bu yüzden skoru da engellemez. Çeşitler sezon puanına ve Günün Üçlüsü'ne girmez (Üçlü üç iş olarak kalır).
- **Kayıt:** `TrioMark`a `boss3`, `cesni`, `hasat` (günün en iyisi, ms) ve `plus` (gün + çeşit başına ilk bitiriş, hiç azalmaz) eklendi; `mergeTrio` / `cleanTrio` / `markTrio` yeni alanları taşır, eski kayıt alansız bozulmadan okunur. Başarım `plus10` (Çeşit Avcısı).
- **Sıralama:** Skor Tablosu → Günlük → Sabah / Öğle / Gece / Boss Üçlüsü / Çeşni / Hasat sekmeleri (`ScoreBoard` sort `p1|p2|p3|pr|px|pt`, gün seçici ortak). Bitiş ekranı `PlusEnd` (skor dökümü, bugünün en iyisi, sıra, "Sıradaki: …" bitmemiş çeşit).
- **Kanıt:** `tests/dailyCourses.test.ts`, `tests/extras.test.ts` "Günün Çeşitleri", `tests/antiCheat.test.ts` "Günün Çeşitleri alt sınırı", `tests/scores.test.ts` "Günün Çeşitleri" (iki blok: açık gün ve kapalı gün); sabotaj günlüğü `scratchpad/gunluk2/sabotage.log`.

**Turnuva Serisi ve turnuva ekranı (18 Aralık 2026).** `TournamentMark`a `run` (art arda bitirilen hafta), `done` (son bitirilen hafta) ve `top` (en uzun seri) eklendi; `settleTournamentRun` üç aşama bitince haftada bir kez sayar (önceki hafta da bitmişse büyür, yoksa 1),
`markTournament` ve `mergeTournament` seriyi yeni haftaya taşır (hafta değişince silinmez, `top` iki cihazda büyük olan), `liveTournamentRun` seri bu hafta ya da geçen hafta sürüyorsa gösterir. Başarım `tour3` (üç hafta). `TournamentHub`: başlıkta 🔥 seri çipi, üç adımlı ilerleme (`Stepper`, "Sıradaki Aşama"),
sıradaki aşama kartında "Sıradaki" etiketi, sağda Sıralama / Yolda anahtarı (Yolda artık tek dokunuş uzakta; eskiden uzun listenin altında kayıyordu) ve altta Geçen Haftanın Kürsüsü (ilk üç, `useLastPodium`). Sunucu değişmedi.

**Speedrun.** %100 (üç hatıra + pul + nazar aynı koşuda; `save.full`, skor `yuzde:<şehir>`) ve Tam Tur
(ilk defterin şehirleri arka arkaya, `rushRef` kind `tur`; skor `tur`, üst sınır 12 saat). Hile önleme
alt sınırı şehrin ya da otuz şehrin toplamının fiziksel en kısa süresi. Skor Tablosu → Speedrun sekmesi. Genel sıralamaya
ve toplu aktarıma girmez (`tests/scores.test.ts`).

**Şehir ustaları.** Her şehrin ilk şehir insanı ustadır; görev `lib/cityMasters.ts` (`ustaTask(sıra)` beş türden döner, art arda
aynı olmaz): üç hatıra aynı koşuda, düşmeden, altın madalya, pul + nazar aynı koşuda, boss'u düşmeden. Görev koşu sonucundan
doğrulanır (Rahat Mod sayılmaz), mühür `save.ustalar`; Mağaza'da para sayılır. Şehir kartında görünür. Yeni şehrin
ilk kişisi esnaf olsun (usta o).

**Boss Rush çeşitleri.** `rushArena` (levels.ts) + `rushPlan` (extras): Kâbus (kademe 3, %30 hızlı), Çifte (boss'lar ikişer
aynı arenada, `bossOf2`). Rekorları `save.rushPlus[variant]`. Kanıt `node scripts/run.mjs scripts/verify-rush.ts <kabus|cifte> [şehir]`: tam ve
insan paylı bot yenmeli (en zor modlar; zayıf bot `--zayif` ile bilgi için). Boss botu iki boss'la da dövüşür (hedef: yorgun olan).

**Kovalamaca (Sinir Bozucu `kovala`).** `LevelDef.chaser` → `World.chaser` (`sim.ts` `updateChaser`, `CHASE`): Kangal oyuncunun
izini (yol boyu) sabit hızla koşar, hızı artar, en çok `maxLag` sn geride kalır; yetişince ısırır (`bite` olayı, `kill`).
Doğuşta ve meydan kapısında bekler, boss uyanınca durur; hareketli platform, asansör, tokmak, ritim, gelgit ve plakanın
başında (`chaseCalm`) oturur, iz de birikmez: zorunlu bekleme ve bulmacada geri dönüş cezalanmaz. Ekran dışındayken kenarda yakınlık işareti (`render.ts`
`drawChaserHD`, çizim `enemyDraw.ts` `drawChaseDog`). Bu sayede Sivas (Kangal orada dost) dışında her şehirde açık (`CHASE_NO`);
kanıt `node scripts/run.mjs scripts/verify-chase.ts [şehir] [--hepsi]` (çözücünün yolu, köpek %15 hızlıyken ısırılmadan biter; makronun duvarı iterek geçen süresi sayılmaz).
Haritası değişen şehirde yeniden koş (CI yalnız haritası değişen şehirde koşar). Köpek yetişmesine bir saniye kala bir kez hırlar (`growl`).

**Final.** Otuz şehir bitince final sahnesi (`Ending`) ve Speedrun Tam Tur açılır.

**Sakin Gezi (21 Kasım 2026).** `components/FunModes.tsx`,
`LevelDef.calm` + `customRef` yolu: düşüş sayılmaz (`kill()` 0,3 sn sonra son bayrakta doğurur), ilerlemeye, rekora ve deftere dokunmaz, çıkışta
Modlar'a dönülür. `lib/modeHints.ts` kataloğunda `calm` ve `scripts/audit-menus.cjs` SCREENS'te.

**Yeni mod.** Modlar (`components/Modes.tsx`) ilerlemeye ve şehir rekoruna dokunmaz: `Game.tsx` `modeRef` (günlük, düello)
ya da `rushRef` (Boss Rush, Tam Tur, Boss Kulesi) ya da kendi ref'i (`kumRef`, `kupaRef`) doluyken `finish()` kendi dalına gider. Kurallar ve skor saf işlev olarak
`lib/extras.ts`te, testi `tests/extras.test.ts`te. Bulunan pul, nazar ve yenilen boss'un deftere yazılıp yazılmayacağını tek koşul söyler
(`defterYazar`: şehrin kendi koşusu ve Tam Tur). Skor `useScore` ile gider (`server.md` "Skor kuyruğu"); moda kendi `fetch`ini yazma.

**Boss Kulesi (30 Kasım 2026).** `tower`, Boss Rush kutucuğunun çeşidi, Boss Rush gibi `RUSH_NEEDS` boss yenince açılır. Saf mantık `lib/tower.ts`
(`tests/tower.test.ts`): `towerOrder(yenilenler, seedOf('kule:<hafta>'))` haftanın tohumundan kat sırası (o hafta herkes aynı kule, art arda
aynı boss yok), `towerBoost(kat)` kademe 1 + kat/3 (en çok 3), hız +%5 kat başına (en çok +%50), 10. kattan sonra +1 can (`bossBoost`).
Oyun akışı `rushRef` kind `kule` (`Game.tsx` `startTower`, `endTowerRef`): üç hak (`TOWER_LIVES`), oyun döngüsündeki `death` olayı bir hak
yer; haklar bitince ya da tepeye (`TOWER_TOP` 30) çıkınca `rushEnd` ekranı ("{n}. Kat", hiç kat yoksa "Zemin Kat"). Rekor `save.kule`
(`betterTower`: çok kat, eşitse kısa süre; `CLOUD_KEYS`, `mergeSaves`, `cleanTower`). Sunucu sıralaması yok (yenilen boss'a göre kule
oyuncudan oyuncuya değişir). Rahat Mod'da rekor yazılmaz. Kulede kendi isteğiyle bayrağa ya da başa dönmek (R, moladaki
düğmeler) de bir hak yer (`hakYe`), yoksa haklar sınırsız olurdu; yola çıkılmadan basılırsa yemez.

**Çarkıfelek ve Defter Bilmecesi (27 Kasım 2026).** İkisi de saf mantık + test (`lib/wheel.ts`, `lib/quiz.ts`, `tests/wheelQuiz.test.ts`), sunucu sıralaması yok (rastgele içerik), ilerlemeye, şehir rekoruna ve deftere dokunmaz.
- **Çarkıfelek** (`cark`, Kurallı Koşu kutucuğunun çeşidi, `components/Wheel.tsx`): `spinCark(tohum, şehirler)` bitirilmiş ve TASLAK olmayan şehirden birini, kuralı `RULES` + `RAGE_RULES` içinden o şehirde `ruleFits` olanlardan seçer (NO_DASH_OK, SLIPPERY_OK… listeleri; kanıtsız fizik kuralı çıkmaz). Tohum `gün:toplamÇevirme`: sayfayı tazelemek yeniden çevirmez. Koşu serbest Kurallı Koşu altyapısında (`modeRef.cark`); Kurallı Koşu rekoru ve `kural:<şehir>:<kural>` tablosu normal işler (aynı şehir + kural, karşılaştırılabilir; çarkın kendi tablosu yok). İz `save.cark` (`CarkMark`: günün ödüllü çevirmesi, seri, açık koşu, gün gün kazanç `earn`; `mergeCark` gün başına en çoğu, `cleanCark`, `CLOUD_KEYS`). Günde `CARK_PAID` (3) ödüllü çevirme: biten koşu kuralın `RULE_ART` zorluğuna göre parça verir (`CARK_REWARD` 2/3/4/6/8), sonrası ödülsüz. Bitirmeden yeniden çevirmek seriyi sıfırlar ve hakkı yer (kolay kural avlanmasın); açık koşu çark ekranında "Koşuya Başla" ile sürer. Zorluk çağırandan gelir: `lib/wheel.ts` sunucuda da yüklenir (`storage.ts`), `'use client'` bileşen dosyasını içe aktarmaz. Dönüş 2,6 sn, hareketi azalt açıksa yok.
- **Defter Bilmecesi** (`quiz`, Keşfet kutucuğunun çeşidi, `components/Quiz.tsx`): `makeQuiz(tohum, havuz)` on soru (facts başlığı, hatıra, takma ad, boss adı, bölüm adı → şehir), her soruda başka şehir, dört benzersiz seçenek; ipucu şehrin adını (TR/EN) içeriyorsa ya da başka bir seçeneğin ipuçlarıyla aynıysa elenir. **Karar:** sorular ve seçenekler yalnız bitirilmiş şehirlerden (defter oyuncunun gezdiğini sorar, bilinmeyen şehri tahmin ettirmez); dörtten az şehirde kilitli, on şehirden azında sınav şehir sayısı kadar. TASLAK metinli şehir (`draftCity`) sorulmaz, çarka da girmez. Puan doğru başına 100 + hız bonusu (3 sn'ye dek 50, 15 sn'de 0). İz `save.quiz` (`QuizMark`, `mergeQuiz` en iyisi, tam puan bir kez); ilk on soruda on `QUIZ_PRIZE` (10) parça.
- **Para:** ikisinin parçası `earned(...) + carkCoins + quizCoins` olarak cüzdana eklenir (Game.tsx `modeCoins`), iki yolcuya da tamdır. Başarımlar `cark10`, `quizPerfect`. Menü denetimi `cark`, `cark-sonuc`, `cark-bitis`, `bilmece`, `bilmece-soru`, `bilmece-en`.

**Sürekli içerik: Görevler, Haftalık Sandık, Sezon Yolu, Haftanın Etkinliği (3 Aralık 2026).** Hepsi tarihten türer, yayın gerekmez: saf mantık `lib/quests.ts`
(`tests/quests.test.ts`), gün ve hafta İstanbul saatiyle. Seçimler dönem zinciriyle (`periodPick`, çapa 2026-01-01): art arda iki gün ya da hafta ortak öğe almaz,
sunucu ve istemci aynı sonucu bulur. **Havuzlar yalnız sona eklenerek büyür** (sıra değişirse geçmiş ve bugünkü seçim kayar).
- **Görevler** (`components/Quests.tsx`, Modlar → Bugün başlığındaki "◎ Görevler n/3 · Basamak k"): günde 3 (`DAILY_TASKS`, 15'lik havuz), haftada 4 (`WEEKLY_TASKS`, 12'lik) görev. Havuz büyürken `DAILY_GROWTH` / `WEEKLY_GROWTH`e `[gün, eski boy]` satırı yazılır: yeni görev o günden (haftadan) önce seçime girmez, bugünün seçimi ve sayaçları kaymaz (`periodPick` `sizeAt`).
  Yalnız oyunun ölçtüğü sayılar: `Game.tsx` `finish()` her dalda bir `RunReport` (şehir, mücadele, boss, günlük, kural, etkinlik; düşüş, dash, basış, zıplama, hatıra, madalya)
  verir, `reportRun` → `applyRun`. Sakin Gezi, Rahat Mod, ve özel harita saymaz. Biten görev bölüm sonunda `earned` listesinde, öbür bitişlerde ekranın altında şerit (`taskNote`).
  Üçü bitince günün bonusu, dördü bitince **Haftalık Sandık** (8 parça + haftanın dönen ödül atkısı `weekScarf`, yeni çizim yok: renk atkısı).
- **Ödül kaydı** `save.odul` bit maskesi: `g:<gün>` (bit 0-2 görev, 3 bonus), `s:<pazartesi>` (Haftanın Şehri: 0 bitti, 1 altın), `t:<gün>` (Yolcu Takvimi damgası, bit 0), `h:<pazartesi>` (0-3 görev, 4 sandık), `e:<pazartesi>` (etkinlik şehirleri), `v:<gün>:<yolcu>`
  (vitrin alımları). Birleşme VEYA, kaybolmaz. Para (`rewardCoins`) ve sezon puanı (`seasonPoints`) bu anahtarlardan **hesaplanır**, saklanan sayaç yok. Sayaçlar `save.gorev`
  (yalnız bugün ve bu hafta; birleşmede aynı günde büyüğü).
- **Sezon Yolu:** her ay bir sezon (`SEASONS[ay]`: ad + tema), 25 basamak, 40 puanda bir basamak; 15. basamak sezona özel atkı (`sezon-<ay>`), her beşinci 5 parça, sonuncusu 10,
  ötekiler 1. Haftalık ödüller perşembenin ayına sayılır (ISO). Kazanılan atkı ve para kalıcıdır.
- **Haftanın Etkinliği** (`event`, Modlar → Bugün kartı, `components/WeeklyEvent.tsx`): `eventFor(pazartesi)` bir Sinir Bozucu kuralı (`EVENT_RULES`: tek can ve bayraksız yok)
  ve RAGE_PROVEN ∩ `ruleFits` şehirlerinden haftanın tohumuyla ilk üç. Koşu `startEvent` → `startRule` + `modeRef.event = hafta`; kilitli şehir de koşulur. İz `save.etkinlik`
  (`EventMark`, yalnız bu hafta, şehir başına en iyi). Skor `etkinlik:<hafta>:<şehir>`; üçünü bitirenler toplamla sıralanır. Kanıt listesine şehir eklenince yalnız sırası ilk üçe giren hafta değişir.
- **Yolcu Takvimi** (4 Aralık 2026, Görevler → Bugün sütunu, `Takvim`): günün ilk sayılan koşusu (görevlerin saydığı her koşu) `t:<gün>` damgasını basar. Yedi günlük döngü:
  art arda günler 1 → 7 ilerler, bir gün atlanırsa 1'e döner, 7'den sonra yeniden 1 (`takvimDays`, `takvimBoard`). Ödül `TAKVIM_COINS` [1,1,1,2,2,2,5] parça, ilk 7. günde bir kez
  `takvim-yolcu` atkısı (Yolcu Laciverdi, REWARD_SCARVES; yeni çizim yok). Para ve atkı damgalardan **hesaplanır** (`rewardCoins`, `rewardScarves`), sayaç yok; damgalanınca şerit "Yolcu Takvimi: n. Gün".
- **4 Aralık 2026 görevleri** (yalnız sona): günlük `kum` (Kum Saati'nde 3 kesit), `defter2` (ikinci defterden şehir), `temizm` (düşmeden mücadele); haftalık `kumtek` (tek Kum Saati koşusunda 6 kesit),
  `kum` (20 kesit), `defter2` (4 ikinci defter şehri). Yeni oyuncu hiçbir gün bonussuz kalmaz (26 Aralık 2026): `defter2` yurt dışı şehrini, `haftasehir` günlük koşuyu (haftalıkta mücadele altınını) da sayar; yeni görev eklerken kilitli içeriğe tek yol bırakma. `RunReport.segments` Kum Saati'nde biten kesit sayısıdır (ölçülür).
- **5 Aralık 2026 (81 il sürümü, kullanıcı: "sürekli içerik gelsin"):**
  - **Haftanın Şehri** (`cityOfWeek(pazartesi)`, Görevler → Bu Hafta kartı `WeekCity`): herkese aynı öne çıkan şehir, dönem zinciri (art arda iki hafta aynı değil). Havuz `CITY_GROWTH`
    ([['2026-12-14', 61], ['2026-12-21', 81], ['9999-12-27', 136]]: 14 Aralık 2026 haftasından önce yalnız eski 61 şehir, 21 Aralık 2026 haftasından `ALL_LEVELS` sırasıyla Avrupa Defteri de; son satırın boyu üst sınırdır; defter şehri kilitliyse kart kilitli, `cityOpenAt`). Haftanın Etkinliği şehir havuzu `RAGE_PROVEN`'dan gelir; 81 il sürümünün 20 şehri `LATE_CITIES` ile 14 Aralık 2026 haftasından önce girmez (`LATE_CITY_FROM`): yeni şehri RAGE_PROVEN'a eklerken geçmiş haftaların seçimi kaymasın diye aynı kapıyı kullan. **Yeni şehir eklenince** gelecek bir pazartesiyle yeni satır yaz
    (son boy = şehir sayısı), yoksa yeni şehir hiç seçilmez. TASLAK metinli şehir (`lib/draft.ts` `draftCity`) seçilmez: o hafta sıradaki TASLAK olmayan şehre geçilir. Ödül `odul['s:<pazartesi>']`
    (bit 0 bitirdi: 3 parça + 20 sezon puanı; bit 1 altın: 3 + 20); dört ayrı haftada bitirene `pusula` atkısı (Pusula Kırmızısı). Kart açık şehirde "▶ Oyna" (`Game.tsx` `startWeekCity`: düz şehir
    kartı), kapalıda kilit; 🏆 Skor Tablosu → Günlük → Haftanın Şehri. Ana menüdeki "Günün Şehri / Haftanın Görevi" (yolcuya özgü, `dailyChallenge`) ayrı şeydir.
  - **Görevler** (yalnız sona): günlük `haftasehir`, `altin`, `uchatira`, `dash` (`DAILY_GROWTH` ['2026-12-08', 16]); haftalık `haftasehir` (haftanın şehrinde altın), `uchatira`, `dash`, `zipla`
    (`WEEKLY_GROWTH` ['2026-12-14', 13]). `TaskDef.count(r, day)`: tarihe bağlı görev koşunun gününü alır (`applyRun` verir).
  - **Haftanın Etkinliği** yeni kurallar `kaos`, `hiz`, `ceza`, `hatira`, `dashsiz` (sona; `EVENT_GROWTH` ['2026-12-14', 20]; Dash'siz `ruleFits` ile yalnız NO_DASH_OK şehirlerinde, 6 şehir).
  - **Sezon Yolu:** 25. basamak 10 parçaya ek bir kez `sezon-zirve` atkısı (Zirve Altını, `PEAK_SCARF`). Sezon Sıralaması'na Haftanın Şehri satırı da girer (satır başına 20).
  - **Ayın Gezgini** (Skor Tablosu → Günlük → Ayın Gezgini, Görevler → Sezon Yolu "🧭 Ayın Gezgini"): ayda bitirilen farklı şehir sayısı; sunucu ayrıntısı `server.md`.
  - Modlar ekranına yeni kutucuk gerekmedi (hepsi Görevler ve Skor Tablosu içinde).
- Menü denetimi: `gorevler`, `gorevler-yeni`, `gorevler-en`, `etkinlik`, `etkinlik-sonu`, `dukkan-vitrin`, `dukkan-atki-odul`, `skorlar-sezon`, `skorlar-etkinlik`, `skorlar-haftasehir`, `skorlar-gezgin`.

**Kum Saati (4 Aralık 2026).** `kumsaati`, Mücadeleler kutucuğunun çeşidi, `KUM_UNLOCK` (3) mücadele bitince açılır. Saf mantık `lib/hourglass.ts` (`tests/hourglass.test.ts`), ekranlar
`components/Hourglass.tsx` (`HourglassSetup`, `HourglassEnd`, `HourglassGlyph`). Haftanın kesitleri `kumOrder(hafta)`: CHALLENGES'tan `KUM_SET` (9) kesit, `weekPick` dönem zinciriyle (İstanbul
ISO haftası; herkes aynı sıra, art arda iki hafta ortak kesit yok). Koşu `KUM_BANK` (75 sn) bankayla başlar; banka yalnız oynarken akar (mola saymaz, oyun döngüsü `kumOver` →
`endKumRef`). Biten kesit bankadan süresini düşer, `ceil(par × KUM_GAIN[tur]) sn` ekler (tur başa dönünce pay 0,9 → 0,7 → 0,5 → 0,3: kum er geç biter; `KUM_MAX` 60 kesitte "Kum Saati
Tamam"). Ölçüm (makro süreleriyle): altın temposunda haftaya göre 37-59 kesit, altın × 1,5'te 11-22, bronz temposunda 2-9. Düşüş can yemez, yalnız süre yer; "Baştan Başla"
süreyi korur (`keepRestart`). Oyun akışı `Game.tsx` `kumRef` (kesit `challengeRef`te, `runKumCourse`), `finish()` mücadele dallarından önce kendi dalına gider: mücadele rekoru,
ilerleme ve şehir rekoru yazılmaz. HUD'da geri sayım (`Hud countdown`, 10 sn altında mercan), molada kalan kum. Skor: bitirilen kesit, eşitlikte o kesitlerin toplam süresi
(`betterKum`). İz `save.kumsaati` (`KumMark`, yalnız bu hafta; `mergeKum` yeni hafta kazanır, `cleanKum`, `CLOUD_KEYS`, `clearProgress`); Rahat Mod'da rekor ve skor yok.
Sıralama `kumsaati:<hafta>` (Skor Tablosu → Modlar → Kum Saati, Bu Hafta / Geçen Hafta; sunucu ayrıntısı `server.md`). Koşu `reportRun({ kind: 'kumsaati', segments })` ile görevlere sayılır.
Menü denetimi `kumsaati`, `kumsaati-en`, `kumsaati-sonu`, `kumsaati-sonu-en`, `skorlar-kumsaati`, `modlar-kum`.

**Bölge Kupası (5 Aralık 2026, kullanıcı: "yeni challenge modları, mücadele modları").** `kupa`, Arena ailesinde tek çeşitli kutucuk. Saf mantık `lib/regionCup.ts` (`tests/regionCup.test.ts`), ekranlar `components/RegionCup.tsx`
(`CupSetup`, `CupEnd`, `CupGlyph`, `regionLegs`). **Yedi bölge** (`REGIONS`: Marmara 11, Ege 8, Akdeniz 8, İç Anadolu 13, Karadeniz 18, Doğu Anadolu 14, Güneydoğu Anadolu 9 = 81 il, `scripts/provinces.ts` kimlikleriyle birebir; test bekler).
**Yeni şehir eklerken** `REGIONS`te zaten yeri vardır (81 il eşli); il kimliği değişirse orayı da düzelt. `kupaCities(bölge, LEVELS, bitti, kesitOf)` bölgede bitirilmiş ve TASLAK olmayan (`lib/draft.ts` `draftCity`) şehirleri LEVELS sırasıyla verir;
`kupaLegs` en çok `KUPA_MAX` (5) şehri eşit aralıkla seçer, çift sıra boss arenası (`rushArena`), tek sıra şehrin ilk kesiti (CHALLENGES; yoksa boss). Bölgede `KUPA_NEED` (2) şehirden azı bitmişse kupa kapalı; şehir bittikçe ayak artar.
Koşu `Game.tsx` `kupaRef` (`startKupa` → `runKupaLeg`: kesitte `challengeRef`, boss ayağında `loadLevel` arenayı kurar), `finish()` kum ve mücadele dallarından önce kendi dalına gider (mücadele, boss ve şehir rekoru yazılmaz;
görevlere `mucadele`/`boss` olarak sayılır). Düşüş koşuyu bitirmez, madalyayı düşürür: 0 düşüş Altın, en çok `KUPA_SILVER` (3) Gümüş, fazlası Bronz (`kupaMedal`). "Baştan Başla" süreyi korur (`keepRestart`).
Rekor `save.kupa[bölge]` = `{ ms, deaths, n, medal }` (`betterKupa`: çok ayak, sonra iyi madalya, sonra kısa süre; `CLOUD_KEYS`, `mergeKupa`, `cleanKupa` madalyayı düşüşten yeniden hesaplar, `clearProgress`); Rahat Mod'da yazılmaz.
**Sunucu sıralaması yok:** ayaklar oyuncunun bitirdiği şehirlere göre değişir, süreler karşılaştırılamaz (Boss Kulesi emsali). Modlar kutucuğu "{n}/7 bölgede kupa", `recommend` kupası olmayana önerir.
Menü denetimi `kupa`, `kupa-yarim`, `kupa-en`, `kupa-sonu`.
