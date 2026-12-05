---
paths:
  - "lib/gorevler.ts"
  - "tests/gorevler.test.ts"
  - "components/Gorevler.tsx"
  - "components/Etkinlik.tsx"
  - "components/Modes.tsx"
  - "components/FunModes.tsx"
  - "components/Cark.tsx"
  - "components/Quiz.tsx"
  - "lib/cark.ts"
  - "lib/quiz.ts"
  - "lib/kumsaati.ts"
  - "components/KumSaati.tsx"
  - "tests/kumsaati.test.ts"
  - "lib/tower.ts"
  - "tests/tower.test.ts"
  - "lib/chain.ts"
  - "tests/chain.test.ts"
  - "components/Chain.tsx"
  - "tests/carkQuiz.test.ts"
  - "components/Challenges.tsx"
  - "components/Tournament.tsx"
  - "components/Mirror.tsx"
  - "components/RuleArt.tsx"
  - "components/Ending.tsx"
  - "lib/modeHints.ts"
  - "lib/extras.ts"
  - "lib/ustalar.ts"
  - "game/challenges.ts"
  - "game/rageCourses.ts"
  - "game/puzzles/**"
  - "game/mirror.ts"
  - "scripts/verify-rage.ts"
  - "scripts/verify-rules.ts"
  - "scripts/verify-chase.ts"
  - "scripts/verify-rush.ts"
  - "scripts/verify-challenges.ts"
  - "scripts/verify-mirror.ts"
  - "tests/extras.test.ts"
  - "tests/courses.test.ts"
---

# Modlar, kurallar, mücadeleler

<!-- CLAUDE.md'den taşındı (26 Kasım 2026): bu dosya yalnız ilgili dosyalar okununca yüklenir. -->

**Günlük Meydan Okuma: tek hak.** Başlayınca `save.dailyTry` bugünün günü olur (bulutla birleşir); o gün bir daha
başlanmaz, yarıda bırakmak da hakkı bitirir. Koşu içinde "Baştan Başla", Tek Can düşüşü ve süre sınırı şehrin başına
döndürür ama süre ve düşüş sürer (`restartKeep`, oyun döngüsünde `ranked`). Serbest Kurallı Koşu ve Sinir Bozucu bundan muaf.

**Kurallar.** Kurallı koşular (Günlük Meydan Okuma ve serbest Kurallı Koşu) `lib/extras.ts` DAILY_RULES'tan gelir: hız,
düşüş/eksik hatıra cezası, Tek Can (düşünce baştan), Bayraksız, Zamana Karşı (bronz süre), Dash’siz. Kural haritayı
değiştirmez; yeni kural eklerken her şehirde bitirilebildiğini kanıtla. Etikete güvenme: İstanbul "Kolay" ama dash'siz
bitmiyor, bu yüzden Dash’siz yalnız NO_DASH_OK listesinde çıkar (`npx tsx scripts/verify-rules.ts`; o şehirlerin haritası
değişince yeniden koş). Kurallı Koşu yalnız bitirilmiş şehirlerde açılır; rekoru şehir + kural başınadır.

**Kural simgeleri.** `components/RuleArt.tsx`: her kuralın SVG piktogramı, ailesi (Kurallar, Güç, Zemin, Görüş, Fizik, Baskı, Karışım)
ve zorluğu (1-5 alev); "ne değişir" rozetleri kural tanımından türer (`rulePerks`). Seçim ekranında canlı önizleme
(`CourseScene` + kuralın görünüşü). Yeni kural eklersen RULE_ART'a ve `glyph`'e yaz.

**Sinir Bozucu modlar.** `lib/extras.ts` RAGE_RULES (yirmi üç: Cehennem Yolu, Kaygan Dünya, Ters Tuşlar, Çöken Dünya, Kâbus, Son Nefes, Karanlık Yol, Baş Aşağı, Ayna Ekran, Turbo, Gece Yarısı, Kaos, Ay Yerçekimi, Fırtına, Görünmez Dikenler, Hayalet Zemin, Dar Kadraj, Kör Kâbus, Kovalamaca ve yeniler: Ağır Yerçekimi, Kısa Dash, Af Yok, Deprem; görüntü modları `view`: karanlık `renderer.dark`, ters ekran tuvalin CSS dönüşümü, menüde sıfırlanır):
Kurallı Koşu altyapısında (`save.rules`, rekor şehir + mod başına), günlüğe çıkmaz (RULES'ta yoklar). Fizik `ruleLevel()` ile
bölüme yazılır: `LevelDef.slippery` (her zemin buz), `crumbleAll` (üstü boş her katı yüzey çatlak taş; başlangıç, bayrak, çıkış
ve boss arenası sağlam); Ters Tuşlar girdide (`swapPhase`, 9 sn'lik turun son 4 sn'si, öncesinde uyarı). Kaygan ve çöken
fizik yalnız SLIPPERY_OK / CRUMBLE_OK şehirlerinde açılır: yeni şehir ya da harita değişikliğinde
`npx tsx scripts/verify-rage.ts <kaygan|coken> <şehir>` koş ve listeye yaz. Renk ailesi kiremit (`--color-coral`).

**Yeni fizik kuralları (21 Kasım 2026).** `LevelDef.heavy` (Ağır Yerçekimi: yerçekimi ×1,25, `HEAVY`), `shortDash` (Kısa Dash: dash süresi ×0,7, `SHORT_DASH`),
`noMercy` (Af Yok: coyote 0, zıplama tamponu 0,02 sn, `NO_MERCY`); üçü `ruleLevel` ile bölüme yazılır ve yalnız `HEAVY_OK` / `SHORT_DASH_OK` /
`NO_MERCY_OK` şehirlerinde açılır: listeye şehir yazmadan önce `npx tsx scripts/verify-rage.ts <agir|kisadash|afyok> <şehir>` (çözücü çıkışa varmalı;
`--hepsi` bütün şehirleri dener, yavaştır: şehirleri ayrı süreçlerde koş). Haritası değişen şehirde yeniden koş. Kanıt (21 Kasım 2026, `BUDGET=5000`): Ağır Yerçekimi 27/40 şehir, Kısa Dash 39/40 (Malatya yok), Af Yok 40/40; kanıtlanamayanlar kapalı kalır, bütçeyi artırıp yeniden denenebilir. Deprem yalnız görüntüdür
(`view.quake` → `renderer.quake`, sarsıntı ayarı kapalıysa etkisiz) ve her şehirde açıktır. Önizleme: `rage-quake` (globals.css).

**Güç kuralları (5 Aralık 2026, kullanıcı: günlüklere hızlı koşma, uçma da gelsin).** Oyuncuya yetenek veren üç kural (`PowerRule`, `POWER_RULES`;
`RuleArt` ailesi **Güç**, açık yeşil `#8fe3a6`): **Kanatlı** (`kanatli`, `LevelDef.wingAlways` → `Player.airJump`: kanat halkasının havadaki zıplaması her havada bir kez;
yere, halata, suya değince ve duvardan sekince dolar; halka hakkı önce harcanır, `wingJump` olayı ve çizimi aynı), **Hızlı Koşu** (`hizlikosu`, `fastRun`: koşu ×1,3 = 130 px/sn,
`FAST_RUN`; nitro ×1,55 ondan hızlı, ikisi çarpılmaz; dash sonrası hız koşu hızına iner; serin esinti izi, kamera nitro gibi hızlanır) ve **Süzülüş** (`suzulus`, `glide`:
havada zıplama basılıyken `GLIDE.time` 1,2 sn güç; ilk 0,25 sn'de en çok 80 px/sn yükseliş, sonra düşüş en çok 60 px/sn; yerde/halatta/suda dolar, duvarda dolmaz; tüy açıkken tüy kazanır;
poz `POSES.soar`, kalan güç oyuncunun çevresinde yeşil yay). Hepsi `ruleLevel` ile bölüme yazılır, ceza düşüş başına 3 sn. **Hile önleme:** koşu + bant (190 px/sn) dash hızının (285,
`VMAX_X`) altında: `minScoreMs` değişmeden geçerli (`tests/antiCheat.test.ts` "güç kuralları"). **Kanıt:** `WING_ALWAYS_OK` / `FAST_RUN_OK` / `GLIDE_OK` listeleri
(`npx tsx scripts/verify-rage.ts <kanatli|hizlikosu|suzulus> <şehir…>`; Süzülüş'te basılı zıplama süzüldüğü için çözücünün makroları da süzülür, yol değişir: yetenek kuralı da kanıtsız açılmaz). 4 Aralık 2026 kanıtı: üçü de 60/61 (`POWER_PROVEN`; Ordu'da çözücü x≈111'de takılır, kapalı). Listede olmayan şehri betik atlar: yeni şehirde `--hepsi` ile koş (`verify-rage.ts kanatli burdur --hepsi`).
**Tarih kapıları:** Günlük Meydan Okuma `dailyRules(gün)`: `POWER_RULES_FROM` (2026-12-05) öncesi eski `RULES`, sonrası `FREE_RULES` (= RULES + güç); geçmiş günlerin kuralı değişmez
(`tests/extras.test.ts` eski formülle karşılaştırır). Haftanın Etkinliği `EVENT_RULES` sona eklendi, `EVENT_GROWTH` [['2026-12-07', 17]] ile 7 Aralık haftasından seçime girer
(`tests/gorevler.test.ts` geçmiş haftaları sabitler). Kurallı Koşu listesi `FREE_RULES` (Kurallar ve Güç öbekleri, başlıklı); Skor Tablosu → Modlar kural seçicisi de. Görevler: günlük `guc`,
haftalık `guc` (`RunReport.rule`), 7 Aralık satırına bağlı. Çark ve Günün Üçlüsü değişmedi.

**Modlar ekranı (21 Kasım 2026 premium yenileme, 25 Kasım 2026 sadeleşti).** Hiyerarşi: başlık > Bugün > aileler. Üst bölge: başlık + arama + Geri; altında tek satır: solda beş süzgeç çipi,
sağda tek, sakin şerit (`.mode-strip`: "▶ Devam Et: …" ve "Sana Önerilen ★ ad" metin düğmeleri, `.mode-strip-btn`; neden metni ipucunda). Altında "Bugün" başlıklı üç sade kart, her biri tek satır özet + Oyna:
Günlük Meydan Okuma (şehir, kural adı · skor ya da "Günde tek hak", seri 🔥; Oyna + 🏆; kuralın tam metni ipucunda), Günün Üçlüsü (üç nokta + n/3; Mücadele ve Boss birer satır: ad, ✓ ve süre, Oyna + 🏆) ve
Haftalık Turnuva (üç parkur alt alta ✓/○, "Turnuvaya Gir ›"; kartın tamamı açar). Geniş ve yüksek ekranda (`wide`) bu üst bölge sabittir, yalnız mod ızgarası kendi alanında kayar (alt kenarda hafif solma, `.mode-grid`);
küçük ekranda hepsi tek kaydırma alanındadır (ızgara orada `shrink-0`: `min-h-0` verme, taşan içerik tıklanamaz olur). Izgara ailelere göre gruplu, her aile ince başlıklı (`TileGroup`: şekil + ad + çizgi, şekil renk körü için ikinci işaret):
Yol (Kurallı Koşu, Mücadeleler, Ayna Yolu, Speedrun; çivit) · Meydan Okuma (Boss Rush, Boss Kulesi, Maraton, Kovalamaca, Sinir Bozucu, Parkur Zinciri, Kaçış Odaları, Çarkıfelek; kiremit `--color-coral`) · Birlikte (Düello, Co-op; turkuaz) · Üret (Bölüm Düzenleyici, Topluluk Haritaları; altın) ·
Keşfet ve Dinlen (Gezgin Turu, Sakin Gezi, Hikâye Gezisi; açık çivit `accent-2`). Gruplar DOM'da bu sırada durur; sayı tuşları `TILE_ORDER` sırasına bağlıdır (DOM sırasına değil). `ModeTile` sade: aile renginde madalyonlu çizim
(`.mode-art`; "Yeni" altında küçük etiket; sayı tuşu rozeti sol üstte yalnız üstüne gelince ya da klavye ızgaradayken görünür), başlık satırı (ad; sağda ikinci yollar `chips`: Kâbus, Çifte, Parkurlar, Aynalı ve 🏆 `extra`),
en çok iki satır açıklama ve tek durum satırı: **tek rozet** (iki kişilik modda "2 Kişi", öbürlerinde zorluk Kolay/Orta/Zor) + durum + ince ilerleme çubuğu. Kutucuğun tamamı modu açar (`href` ile sayfa);
üstüne gelince bir adım yükselir (yalnız transform, hareketi azalt açıksa yerinde). Kilitli kutucuk kesik çizgili, çizimi soluk ve nasıl açılacağını söyler. Derinlik gradyan + iç parıltıyla gelir: `filter`, `backdrop-filter` ve büyük gölge yok.
Düğme boyu fareyle 36 px, dokunmatikte (`pointer: coarse`) 44 px (`.hit`, `.mode-filter`, `.mode-strip`). Sol sütun gibi ekranı daraltan dikey bölüm kurma: yer kaplayan her şey dolu ve işlevli olsun. Yeni bilgi eklerken önce ipucuna
(`title`) ya da Nasıl Oynanır kartına koy; kutucuğa ikinci rozet ya da ikinci durum satırı ekleme.
Bulma araçları (`lib/modeHints.ts`, saf ve testli: `tests/extras.test.ts` "Modlar ekranı"): üstte arama (ad, açıklama, `tags` ve kutucuğun rozeti: "zor", "yeni", "2 kişi" yazan da bulur; Türkçe harf farkı yok, `/` odaklar,
Esc önce temizler sonra bırakır) ve süzgeç çipleri (Hepsi, Solo, Birlikte, Sıralamalı, Açık Olanlar); eşleşmeyen kutucuk gizlenir, hiçbiri kalmazsa "Eşleşen Mod Yok". `MODES` kataloğu her mod için zorluk (`heat`), kişi sayısı,
sıralama, `isNew` ("Yeni" etiketi: yeni mod gelince `true`, sonraki sürümde kapat) ve `howto` adımlarını tutar; **yeni mod eklerken** `ModeId`, `TILE_ORDER`, `NAME`, `MODES` ve `ModesHub` kutucuğunu (doğru `TileGroup` içine) birlikte yaz.
Kutucuk sırası sabit: ilk dokuzu 1-9 tuşlarıyla odaklanır, oklar kutucuklar arasında gezer (`neighbor`), Enter açar; kilitli kutucuk odaklanır ama açılmaz (`aria-disabled`). "Sana Önerilen" (`recommend`: en çok iki mod;
hiç oynamamışa günlük + Co-op, yeni bitirene Kurallı Koşu, boss yenene Boss Rush, Üçlü yarımsa Üçlü…) Devam Et ile aynı şeritte durur, süzgeç açıkken gizlenir, Devam Et'teki modu önermez; ana menüde Modlar kutucuğu aynı öneriyi
alt yazıda söyler ve ekran açılana dek "Yeni" yazar. Bir moda ilk girişte kısa "Nasıl Oynanır" kartı (`HowToCard`) bir kez çıkar (`seksek:modeIntro`, yalnız bu tarayıcıda; Geri sayılmaz, "Anladım, Başla" sayılır);
`audit-menus` o anahtarı önceden doldurur (yalnız `modlar-nasil` ekranı boş açar).

**Öfke Parkurları.** `game/rageCourses.ts` RAGE_COURSES: elle çizilmiş uzun, çok zor parkurlar (mücadele altyapısı: `Challenge.map`,
madalya `gold`dan (`fast-time`), skor `mucadele:<id>`, ALL_CHALLENGES ile aranır; turnuvaya girmez). Modlar → Sinir Bozucu → Parkurlar.
`level` görünüşü veren şehirdir, parkur o şehir bitince açılır. Kanıt `npx tsx scripts/verify-challenges.ts`.

**Mücadele haritaları.** `game/challenges.ts` CHALLENGES: şehir + bayrak aralığı (`from`, `to`) + `par` (çözücünün süresi).
Harita şehirden kesildiği için şehir haritası değişince kesit de değişir: Zor şehre dokununca `npx tsx scripts/verify-challenges.ts`
koş, süre çok oynadıysa `par`ı güncelle. **Madalya** (26 Kasım 2026, elden geçti): `par` çözücünün *ilk bulduğu* yolun süresidir, en hızlısı değil (parkurdan parkura
gerçek hızlı koşunun 1,2-2 katı); madalya ona dayanmaz. Altın = en hızlı makro süresi × 1,15, yukarı yuvarlanır:
`npx tsx scripts/fast-time.ts <id>` (çözücünün makrolarıyla süreye göre A* arama, `solve` `order: 'time'`; büyük parkurda
`BUDGET=40000`, bütçe dolarsa "bütçe" yazar; varamazsa `SPEED=120` dene: daha hızlı ama en iyi süreyi kaçırabilir; sandıklı ve
raylı büyük parkurda o da yetmeyebilir, o zaman `gold` yazılmaz) → `gold` alanı. Yol düşman ya da okla ölüyorsa (`yol N kez ölür`)
gerçek koşu beklemek zorundadır: × 1,3 kullan. Ölçülmüş bir insan koşusu (× 1,08) bundan sıkıysa o korunur, ama `par`ın
0,6'sından küçük elle değer şüphelidir. Altın hile önleme alt sınırının (`minTimeMs`) en az 1,3 katı (`tests/courses.test.ts`).
`gold` yoksa `goldOf` (kesit ve Usta Parkuru `par` × 0,85, Öfke Parkuru `par`); gümüş altın × 1,5, bronz × 2,2 (`challengeMedals`). **Efsane Parkurları** (26 Kasım 2026, yeni kademe; 1 Aralık 2026 çok zorlaştı, beş parkur: Sümela, Derinkuyu, Nemrut, Zil Kale, Pamukkale Travertenleri; anahtar-kapı, zamanlamalı tokmak/ritim zincirleri, termal + donan su): `game/puzzles/efsane.ts`, `tier: 'efsane'`, Mücadeleler'de kendi sekmesinde (Kesitler · Usta · ✦ Efsane); görünüş şehri + `LEGEND_UNLOCK` (3) Usta Parkuru bitince açılır (`courseOpen`), altın `fast-time` × 1,15. **Kâbus Parkurları** (1 Aralık 2026, Efsane'nin üstü; altı parkur: Palandöken, Ani, Truva, Kelebekler, Kapadokya Gökyüzü, Binbirdirek Sarnıcı): `game/puzzles/kabus-*.ts`, `tier: 'kabus'`, kimlik `kabus-<yer>-<fikir>`, ✹ sekmesi (`--color-nightmare`); `NIGHTMARE_UNLOCK` (3) Efsane bitince açılır. Işınlanma, uçuş tüyü, sandık + köprü burada zorunlu yolun parçası olabilir. 2 Aralık 2026: altı Kâbus daha (Koza Han İpek Atölyesi, Demir Çelik Fırınları, Sema Göğü, Düden Uçurumu, Zincirli Bedesten, Göbeklitepe Taşları; `kabus-atolye.ts`, `kabus-kanat.ts`, `kabus-karma.ts`): yürüyen bant ve kanat halkası da zorunlu yolda. **Evren Parkurları** (2 Aralık 2026, yeni kademe, sekmesi ◐ Efsane ile Kâbus arasında, `--color-realm`): `game/puzzles/evren-a.ts`, `evren-b.ts`, `tier: 'evren'`, kimlik `evren-<yer>-<fikir>`; sekiz parkur, Evren Kapısı (`0`) ile Gün/Gölge taşları (`(` `)`) ana fikir; Efsane gibi `LEGEND_UNLOCK` (3) Usta Parkuru ister; Parkur Zinciri'ne girmez. **Kademe içi zorluk** (`courseScore`, `courseStars`, saf, `tests/courses.test.ts`): elle çizilmiş kademelerde liste kolaydan zora sıralanır, satırda ★ Isınma / ★★ Zor / ★★★ Acımasız (kademenin parkurları puana göre üçe bölünür: tehlike yoğunluğu, mekanik ailesi sayısı, uzunluk, altın süre). Tüylü + termalli + şelaleli büyük parkurda `fast-time` 150000 bütçeyle de varmayabilir: altın bayrak bayrak ölçülür (parça süreleri toplamı × 1,15). **Kaçış Odaları** (1 Aralık 2026, `rooms` kutucuğu, Meydan Okuma): `game/rooms/` (`ESCAPE_ROOMS`, kimlik `oda-<yer>-<fikir>`), kısa, kapalı, tek bulmacalı odalar (anahtar, sandık, gizli kapı, yeraltı); `ALL_CHALLENGES`e girer, `MASTER_COURSES`e girmez; liste `ChallengeList rooms` (turkuaz). Tüylü haritada `fast-time` 40000 bütçede bitmeyebilir: `BUDGET=150000`. Yeni parkur yolu `/yeni-parkur`. 4 Aralık 2026: `game/puzzles/ustalik.ts` (4 Usta: Ayder Şelale Yolu, SEKA Kâğıt Fabrikası, Kapalıçarşı Kapıları, Manyas Kuş Cenneti; 2 Efsane: Alsancak Limanı, Nemrut Kalderası): ıslak taş, bant, ışınlanma kapısı, kanat halkası, tüy ve halat Usta kademesinde de öğretilir. **Usta Parkurları** `game/puzzles/` (zamanlama.ts, bulmaca.ts, doga.ts → `MASTER_COURSES`):
elle çizilmiş zamanlama/bulmaca bölümleri, Mücadeleler listesinde kesitlerin altında kendi başlığıyla; ALL_CHALLENGES'tadır ama CHALLENGES'ta değil
(turnuva, Günün Mücadelesi ve Gezgin Turu haftalık seçimi kaymasın). Liste ekranı geniş ekranda iki sütun (sol ve sağ dengeli, sıralama kendi alanında kayar). Skoru `mucadele:<id>` anahtarıyla aynı tabloda (genel sıralamaya girmez), en iyisi `save.challenges`. Mücadelede hatıra, pul ve nazar yoktur (`challengeLevel` kesitte ve elle çizilmiş parkurda kaldırır; 1 Aralık 2026). Skor yazılınca liste sıraları hemen yenilenir (`lib/listRanks.ts` `invalidateRanks`).

**Haftalık Turnuva.** `lib/extras.ts` `tournamentFor(hafta)`: CHALLENGES'tan her hafta üç farklı şehrin kesiti (İstanbul
saatiyle pazartesi-pazar). Skor `turnuva:<hafta>:<mücadele>`; GET `level=turnuva&week=` üçünü de bitirenleri toplam süreyle
sıralar. Kapanmış haftaların ilk üçü oyuncu sayfasında kalıcı rozet. Cihazda `save.turnuva` (yalnız bu hafta).

**Günün Üçlüsü (21 Kasım 2026).** Bugün şeridinde üç iş: Günlük Meydan Okuma (tek hak), Günün Mücadelesi (`dailyMini(gün)`: CHALLENGES'tan kesit) ve
Günün Boss'u (`dailyBoss(gün, LEVELS)`: boss arenası, `rushArena`); ikisi serbest tekrar, skor yalnız en iyi süre. Seçim tarihe bağlı ve zincirlidir
(art arda iki gün aynı gelmez; boss meydan okuma şehriyle çakışmaz; sunucu ve istemci aynı sonucu bulur). İz `save.trio` (`TrioMark`: bugünün süreleri,
`days` tamamlanan Üçlü sayısı, `last`; `markTrio` / `settleTrio` / `mergeTrio` / `cleanTrio`, bulutla birleşir); üçü de bitince `trio` / `trio7` başarımı.
Skorlar aynı tabloda `gunluk-m:<gün>` / `gunluk-b:<gün>` (Skor Tablosu → Günlük → Meydan Okuma / Mücadele / Boss; genel sıralamaya ve toplu aktarıma girmez).

**Speedrun.** %100 (üç hatıra + pul + nazar aynı koşuda; `save.full`, skor `yuzde:<şehir>`), Tam Tur ve Ayna Tam Tur
(ilk defterin şehirleri arka arkaya, `rushRef` kind `tur`/`aynaTur`; skor `tur`/`aynatur`, üst sınır 12 saat). Hile önleme
alt sınırı şehrin ya da otuz şehrin toplamının fiziksel en kısa süresi. Skor Tablosu → Speedrun sekmesi. Genel sıralamaya
ve toplu aktarıma girmez (`tests/scores.test.ts`).

**Şehir ustaları.** Her şehrin ilk şehir insanı ustadır; görev `lib/ustalar.ts` (`ustaTask(sıra)` beş türden döner, art arda
aynı olmaz): üç hatıra aynı koşuda, düşmeden, altın madalya, pul + nazar aynı koşuda, boss'u düşmeden. Görev koşu sonucundan
doğrulanır (Rahat Mod sayılmaz), mühür `save.ustalar`; Mağaza'da para sayılır. Şehir kartında görünür. Yeni şehrin
ilk kişisi esnaf olsun (usta o).

**Boss Rush çeşitleri.** `rushArena` (levels.ts) + `rushPlan` (extras): Kâbus (kademe 3, %30 hızlı), Çifte (boss'lar ikişer
aynı arenada, `bossOf2`). Rekorları `save.rushPlus[variant]`. Kanıt `npx tsx scripts/verify-rush.ts <kabus|cifte> [şehir]`: tam ve
insan paylı bot yenmeli (en zor modlar; zayıf bot `--zayif` ile bilgi için). Boss botu iki boss'la da dövüşür (hedef: yorgun olan).

**Kovalamaca (Sinir Bozucu `kovala`).** `LevelDef.chaser` → `World.chaser` (`sim.ts` `updateChaser`, `CHASE`): Kangal oyuncunun
izini (yol boyu) sabit hızla koşar, hızı artar, en çok `maxLag` sn geride kalır; yetişince ısırır (`bite` olayı, `kill`).
Doğuşta ve meydan kapısında bekler, boss uyanınca durur; hareketli platform, asansör, tokmak, ritim, gelgit ve plakanın
başında (`chaseCalm`) oturur, iz de birikmez: zorunlu bekleme ve bulmacada geri dönüş cezalanmaz. Ekran dışındayken kenarda yakınlık işareti (`render.ts`
`drawChaserHD`, çizim `enemyDraw.ts` `drawChaseDog`). Bu sayede Sivas (Kangal orada dost) dışında her şehirde açık (`CHASE_NO`);
kanıt `npx tsx scripts/verify-chase.ts [şehir] [--hepsi]` (çözücünün yolu, köpek %15 hızlıyken ısırılmadan biter; makronun duvarı iterek geçen süresi sayılmaz).
Haritası değişen şehirde yeniden koş (CI her şehirde koşar). Köpek yetişmesine bir saniye kala bir kez hırlar (`growl`).

**Ayna Yolu ve final.** Otuz şehir bitince final sahnesi (`Ending`) ve Ayna Yolu açılır. Ayna haritası şehirden üretilir;
sim'in sağ-sol simetrisi bozulursa (yeni nesne, x'e bağlı faz) `mirror` kipinde de düzelt, sonra `verify-mirror` ve
`AYNA=1 bossbot` koş. Çözücü Ayna Yolu'nda sola doğru arar (`mx`). Rekor `save.ayna`.

**Gezgin Turu ve Sakin Gezi (21 Kasım 2026).** `components/FunModes.tsx`. Gezgin Turu: `lib/extras.ts` `gezginFor(tohum, 3|4|5)` her tohumdan aynı
kesit dizisini çıkarır (Mücadeleler'den, aynı şehirden ikisi yok); kesitler `startChallenge` yoluyla koşulur (`gezginRef`), hepsi bitince toplam
`save.gezgin[gezginKey]` rekoru olur (bulutla birleşir, küçük olan kazanır). Sunucu sıralaması yok (kesitlerin kendi sıralaması var). Sakin Gezi:
`LevelDef.calm` + `customRef` yolu: düşüş sayılmaz (`kill()` 0,3 sn sonra son bayrakta doğurur), ilerlemeye, rekora ve deftere dokunmaz, çıkışta
Modlar'a dönülür. İkisi `lib/modeHints.ts` kataloğunda (`gezgin`, `calm`) ve `scripts/audit-menus.cjs` SCREENS'te.

**Yeni mod.** Modlar (`components/Modes.tsx`) ilerlemeye ve şehir rekoruna dokunmaz: `Game.tsx` `modeRef` (günlük, düello)
ya da `rushRef` (Boss Rush, Maraton) doluyken `finish()` kendi dalına gider. Kurallar ve skor saf işlev olarak
`lib/extras.ts`te, testi `tests/extras.test.ts`te.

**Boss Kulesi (30 Kasım 2026).** `tower`, Meydan Okuma ailesi, Boss Rush gibi `RUSH_NEEDS` boss yenince açılır. Saf mantık `lib/tower.ts`
(`tests/tower.test.ts`): `towerOrder(yenilenler, seedOf('kule:<hafta>'))` haftanın tohumundan kat sırası (o hafta herkes aynı kule, art arda
aynı boss yok), `towerBoost(kat)` kademe 1 + kat/3 (en çok 3), hız +%5 kat başına (en çok +%50), 10. kattan sonra +1 can (`bossBoost`).
Oyun akışı `rushRef` kind `kule` (`Game.tsx` `startTower`, `endTowerRef`): üç hak (`TOWER_LIVES`), oyun döngüsündeki `death` olayı bir hak
yer; haklar bitince ya da tepeye (`TOWER_TOP` 30) çıkınca `rushEnd` ekranı ("{n}. Kat", hiç kat yoksa "Zemin Kat"). Rekor `save.kule`
(`betterTower`: çok kat, eşitse kısa süre; `CLOUD_KEYS`, `mergeSaves`, `cleanTower`). Sunucu sıralaması yok (yenilen boss'a göre kule
oyuncudan oyuncuya değişir). Rahat Mod'da rekor yazılmaz.

**Parkur Zinciri (1 Aralık 2026).** `chain`, Meydan Okuma ailesi, en az bir Usta Parkuru açıkken açılır (kapalı kutucuk ilk Usta Parkurunun şehrini söyler).
Saf mantık `lib/chain.ts` (`tests/chain.test.ts`): `chainCourses(kademe, MASTER_COURSES, courseOpen)` kademenin (Usta / Efsane / Kâbus; kesit ve Öfke Parkuru girmez)
açık parkurlarını `MASTER_COURSES` sırasıyla verir; `startChain` → `chainDeath` (bir can) / `chainNext` (süre toplanır, ara süre) → `chainDone` / `chainBroken`.
Zincir boyunca `CHAIN_LIVES` (5) can, tek toplam süre; parkurda bayraktan sürülür. Oyun akışı `Game.tsx` `chainRef` (koşulan parkur `challengeRef`te, dünya
`challengeLevel`den): `death` olayı can yer, can bitince `endChainRef` → `chainEnd` ("Zincir Koptu", kaçıncı parkurda; süreye koptuğu parkurda geçen süre eklenir),
`finish()` mücadele dallarından önce kendi dalına gider (mücadele rekoru ve skor yazılmaz). Molada "Baştan Başla" süreyi ve düşüşü korur (`keepRestart`, günlükle aynı
`restartKeep`), çıkış onayı zincirin kopacağını söyler. Kurulum `components/Chain.tsx` `ChainSetup` (üç kademe kartı, renkler Mücadeleler'deki gibi; parkur sayısı, rekor,
kilit metni), sonuç `ChainEnd` (toplam süre, kalan can, parkur parkur ara süreler). Rekor `save.chains[kademe]` = `{ ms, lives, n }` (`betterChain`: uzun zincir, eşitse kısa
süre, sonra çok can; `CLOUD_KEYS`, `mergeChains`, `cleanChains`, `clearProgress`); Rahat Mod'da yazılmaz. Sunucu sıralaması yok (açık parkur kümesi oyuncuya göre değişir).
Menü denetimi `zincir`, `zincir-efsane`, `zincir-koptu`.

**Çarkıfelek ve Defter Bilmecesi (27 Kasım 2026).** İkisi de saf mantık + test (`lib/cark.ts`, `lib/quiz.ts`, `tests/carkQuiz.test.ts`), sunucu sıralaması yok (rastgele içerik), ilerlemeye, şehir rekoruna ve deftere dokunmaz.
- **Çarkıfelek** (`cark`, Meydan Okuma, `components/Cark.tsx`): `spinCark(tohum, şehirler)` bitirilmiş ve TASLAK olmayan şehirden birini, kuralı `RULES` + `RAGE_RULES` içinden o şehirde `ruleFits` olanlardan seçer (NO_DASH_OK, SLIPPERY_OK… listeleri; kanıtsız fizik kuralı çıkmaz). Tohum `gün:toplamÇevirme`: sayfayı tazelemek yeniden çevirmez. Koşu serbest Kurallı Koşu altyapısında (`modeRef.cark`); Kurallı Koşu rekoru ve `kural:<şehir>:<kural>` tablosu normal işler (aynı şehir + kural, karşılaştırılabilir; çarkın kendi tablosu yok). İz `save.cark` (`CarkMark`: günün ödüllü çevirmesi, seri, açık koşu, gün gün kazanç `earn`; `mergeCark` gün başına en çoğu, `cleanCark`, `CLOUD_KEYS`). Günde `CARK_PAID` (3) ödüllü çevirme: biten koşu kuralın `RULE_ART` zorluğuna göre parça verir (`CARK_REWARD` 2/3/4/6/8), sonrası ödülsüz. Bitirmeden yeniden çevirmek seriyi sıfırlar ve hakkı yer (kolay kural avlanmasın); açık koşu çark ekranında "Koşuya Başla" ile sürer. Zorluk çağırandan gelir: `lib/cark.ts` sunucuda da yüklenir (`storage.ts`), `'use client'` bileşen dosyasını içe aktarmaz. Dönüş 2,6 sn, hareketi azalt açıksa yok.
- **Defter Bilmecesi** (`quiz`, Keşfet ve Dinlen, `components/Quiz.tsx`): `makeQuiz(tohum, havuz)` on soru (facts başlığı, hatıra, takma ad, boss adı, bölüm adı → şehir), her soruda başka şehir, dört benzersiz seçenek; ipucu şehrin adını (TR/EN) içeriyorsa ya da başka bir seçeneğin ipuçlarıyla aynıysa elenir. **Karar:** sorular ve seçenekler yalnız bitirilmiş şehirlerden (defter oyuncunun gezdiğini sorar, bilinmeyen şehri tahmin ettirmez); dörtten az şehirde kilitli, on şehirden azında sınav şehir sayısı kadar. TASLAK metinli şehir (`draftCity`) sorulmaz, çarka da girmez. Puan doğru başına 100 + hız bonusu (3 sn'ye dek 50, 15 sn'de 0). İz `save.quiz` (`QuizMark`, `mergeQuiz` en iyisi, tam puan bir kez); ilk on soruda on `QUIZ_PRIZE` (10) parça.
- **Para:** ikisinin parçası `earned(...) + carkCoins + quizCoins` olarak cüzdana eklenir (Game.tsx `modeCoins`), iki yolcuya da tamdır. Başarımlar `cark10`, `quizPerfect`. Menü denetimi `cark`, `cark-sonuc`, `cark-bitis`, `bilmece`, `bilmece-soru`, `bilmece-en`.

**Sürekli içerik: Görevler, Haftalık Sandık, Sezon Yolu, Haftanın Etkinliği (3 Aralık 2026).** Hepsi tarihten türer, yayın gerekmez: saf mantık `lib/gorevler.ts`
(`tests/gorevler.test.ts`), gün ve hafta İstanbul saatiyle. Seçimler dönem zinciriyle (`periodPick`, çapa 2026-01-01): art arda iki gün ya da hafta ortak öğe almaz,
sunucu ve istemci aynı sonucu bulur. **Havuzlar yalnız sona eklenerek büyür** (sıra değişirse geçmiş ve bugünkü seçim kayar).
- **Görevler** (`components/Gorevler.tsx`, Modlar → Bugün başlığındaki "◎ Görevler n/3 · Basamak k"): günde 3 (`DAILY_TASKS`, 15'lik havuz), haftada 4 (`WEEKLY_TASKS`, 12'lik) görev. Havuz büyürken `DAILY_GROWTH` / `WEEKLY_GROWTH`e `[gün, eski boy]` satırı yazılır: yeni görev o günden (haftadan) önce seçime girmez, bugünün seçimi ve sayaçları kaymaz (`periodPick` `sizeAt`).
  Yalnız oyunun ölçtüğü sayılar: `Game.tsx` `finish()` her dalda bir `RunReport` (şehir, mücadele, boss, günlük, kural, etkinlik; düşüş, dash, basış, zıplama, hatıra, madalya)
  verir, `reportRun` → `applyRun`. Sakin Gezi, Rahat Mod, özel harita ve Ayna Yolu saymaz. Biten görev bölüm sonunda `earned` listesinde, öbür bitişlerde ekranın altında şerit (`taskNote`).
  Üçü bitince günün bonusu, dördü bitince **Haftalık Sandık** (8 parça + haftanın dönen ödül atkısı `weekScarf`, yeni çizim yok: renk atkısı).
- **Ödül kaydı** `save.odul` bit maskesi: `g:<gün>` (bit 0-2 görev, 3 bonus), `t:<gün>` (Yolcu Takvimi damgası, bit 0), `h:<pazartesi>` (0-3 görev, 4 sandık), `e:<pazartesi>` (etkinlik şehirleri), `v:<gün>:<yolcu>`
  (vitrin alımları). Birleşme VEYA, kaybolmaz. Para (`rewardCoins`) ve sezon puanı (`seasonPoints`) bu anahtarlardan **hesaplanır**, saklanan sayaç yok. Sayaçlar `save.gorev`
  (yalnız bugün ve bu hafta; birleşmede aynı günde büyüğü).
- **Sezon Yolu:** her ay bir sezon (`SEASONS[ay]`: ad + tema), 25 basamak, 40 puanda bir basamak; 15. basamak sezona özel atkı (`sezon-<ay>`), her beşinci 5 parça, sonuncusu 10,
  ötekiler 1. Haftalık ödüller perşembenin ayına sayılır (ISO). Kazanılan atkı ve para kalıcıdır.
- **Haftanın Etkinliği** (`event` kutucuğu, Meydan Okuma ailesi, `components/Etkinlik.tsx`): `eventFor(pazartesi)` bir Sinir Bozucu kuralı (`EVENT_RULES`: tek can ve bayraksız yok)
  ve RAGE_PROVEN ∩ `ruleFits` şehirlerinden haftanın tohumuyla ilk üç. Koşu `startEvent` → `startRule` + `modeRef.event = hafta`; kilitli şehir de koşulur. İz `save.etkinlik`
  (`EventMark`, yalnız bu hafta, şehir başına en iyi). Skor `etkinlik:<hafta>:<şehir>`; üçünü bitirenler toplamla sıralanır. Kanıt listesine şehir eklenince yalnız sırası ilk üçe giren hafta değişir.
- **Yolcu Takvimi** (4 Aralık 2026, Görevler → Bugün sütunu, `Takvim`): günün ilk sayılan koşusu (görevlerin saydığı her koşu) `t:<gün>` damgasını basar. Yedi günlük döngü:
  art arda günler 1 → 7 ilerler, bir gün atlanırsa 1'e döner, 7'den sonra yeniden 1 (`takvimDays`, `takvimBoard`). Ödül `TAKVIM_COINS` [1,1,1,2,2,2,5] parça, ilk 7. günde bir kez
  `takvim-yolcu` atkısı (Yolcu Laciverdi, REWARD_SCARVES; yeni çizim yok). Para ve atkı damgalardan **hesaplanır** (`rewardCoins`, `rewardScarves`), sayaç yok; damgalanınca şerit "Yolcu Takvimi: n. Gün".
- **4 Aralık 2026 görevleri** (yalnız sona): günlük `kum` (Kum Saati'nde 3 kesit), `defter2` (ikinci defterden şehir), `temizm` (düşmeden mücadele); haftalık `kumtek` (tek Kum Saati koşusunda 6 kesit),
  `kum` (20 kesit), `defter2` (4 ikinci defter şehri). `RunReport.segments` Kum Saati'nde biten kesit sayısıdır (ölçülür).
- Menü denetimi: `gorevler`, `gorevler-yeni`, `gorevler-en`, `etkinlik`, `etkinlik-sonu`, `dukkan-vitrin`, `dukkan-atki-odul`, `skorlar-sezon`, `skorlar-etkinlik`.

**Kum Saati (4 Aralık 2026).** `kumsaati`, Meydan Okuma ailesi, `KUM_UNLOCK` (3) mücadele bitince açılır. Saf mantık `lib/kumsaati.ts` (`tests/kumsaati.test.ts`), ekranlar
`components/KumSaati.tsx` (`KumSetup`, `KumEnd`, `HourglassGlyph`). Haftanın kesitleri `kumOrder(hafta)`: CHALLENGES'tan `KUM_SET` (9) kesit, `weekPick` dönem zinciriyle (İstanbul
ISO haftası; herkes aynı sıra, art arda iki hafta ortak kesit yok). Koşu `KUM_BANK` (75 sn) bankayla başlar; banka yalnız oynarken akar (mola saymaz, oyun döngüsü `kumOver` →
`endKumRef`). Biten kesit bankadan süresini düşer, `ceil(par × KUM_GAIN[tur]) sn` ekler (tur başa dönünce pay 0,9 → 0,7 → 0,5 → 0,3: kum er geç biter; `KUM_MAX` 60 kesitte "Kum Saati
Tamam"). Ölçüm (makro süreleriyle): altın temposunda haftaya göre 37-59 kesit, altın × 1,5'te 11-22, bronz temposunda 2-9. Düşüş can yemez, yalnız süre yer; "Baştan Başla"
süreyi korur (`keepRestart`). Oyun akışı `Game.tsx` `kumRef` (kesit `challengeRef`te, `runKumCourse`), `finish()` mücadele dallarından önce kendi dalına gider: mücadele rekoru,
ilerleme ve şehir rekoru yazılmaz. HUD'da geri sayım (`Hud countdown`, 10 sn altında mercan), molada kalan kum. Skor: bitirilen kesit, eşitlikte o kesitlerin toplam süresi
(`betterKum`). İz `save.kumsaati` (`KumMark`, yalnız bu hafta; `mergeKum` yeni hafta kazanır, `cleanKum`, `CLOUD_KEYS`, `clearProgress`); Rahat Mod'da rekor ve skor yok.
Sıralama `kumsaati:<hafta>` (Skor Tablosu → Modlar → Kum Saati, Bu Hafta / Geçen Hafta; sunucu ayrıntısı `sunucu.md`). Koşu `reportRun({ kind: 'kumsaati', segments })` ile görevlere sayılır.
Menü denetimi `kumsaati`, `kumsaati-en`, `kumsaati-sonu`, `kumsaati-sonu-en`, `skorlar-kumsaati`, `modlar-kum`.
