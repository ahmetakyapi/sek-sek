---
paths:
  - "lib/quests.ts"
  - "app/api/**"
  - "lib/storage.ts"
  - "lib/cloud.ts"
  - "lib/scoreKey.ts"
  - "lib/antiCheat.ts"
  - "lib/rateLimit.ts"
  - "lib/readJson.ts"
  - "lib/players.ts"
  - "lib/playerName.ts"
  - "lib/sameOrigin.ts"
  - "lib/schema.ts"
  - "lib/db.ts"
  - "lib/points.ts"
  - "lib/listRanks.ts"
  - "lib/cityScores.ts"
  - "lib/mapVersion.ts"
  - "lib/achievements.ts"
  - "lib/ghost.ts"
  - "lib/communityMaps.ts"
  - "lib/profileServer.ts"
  - "drizzle/**"
  - "scripts/migrate.ts"
  - "components/ScoreBoard.tsx"
  - "next.config.ts"
  - "tests/scores.test.ts"
  - "tests/maps.test.ts"
  - "tests/cloud.test.ts"
  - "tests/antiCheat.test.ts"
  - "lib/blocked.ts"
  - "components/ReportMenu.tsx"
  - "components/DeleteAccount.tsx"
  - "app/privacy/**"
---

# Kayıt, skor, sunucu ve güvenlik

<!-- CLAUDE.md'den taşındı (26 Kasım 2026): bu dosya yalnız ilgili dosyalar okununca yüklenir. -->

**Kayıt asla kaybolmaz (17 Kasım 2026).** Kayıt her zaman en güncel hâlinden türetilir: `persist(s => …)` ya da `patch({…})`;
render anındaki `save` kopyasıyla `persist({ ...save, … })` yazılmaz (async giriş, bölüm sonu arasında yazılan rekoru ezer).
`writeSave` depo doluysa önce en büyük hayalet koşuyu siler (hayalet en çok ~8100 sayı, uzun koşu seyreltilir, `step`).
İki sekme `storage` olayıyla birleşir (sıfırlama `timesReset` ile kazanır). Bulut gönderimi başarısızsa yeniden dener
(`pushSave`), bulut sınırı 256 KB. İki cihaz aynı anda gönderirse: `players/save` satırı `xmin` ile okur, birleştirir, yalnız `xmin` değişmemişse
yazar; değiştiyse yeniden okur (3 deneme, sonra 503, istemci yeniden gönderir). Skor gönderimi 429 / 5xx / ağ hatasında bekleyip yeniden dener. **Skor kuyruğu** (`lib/sendScore.ts`, `useScore`): modların skoru önce cihaza yazılır (20 kayıt, dolunca önce yeniden koşulabilen düşer, günlük ve haftalık en son; oturum anahtarı saklanmaz), açılışta, girişte ve bağlantı gelince boşalır; sahibi başka hesapsa gitmez (bitiş ekranı açıkken başka hesap girse de, `tests/useScore.test.ts`). Günlük hak (`dailyTry`) hesapla gezer; çıkışta cihazdan silinir ki aynı cihazdaki kardeşin hakkı kapanmasın (misafir koşup sonra giriş yapan ikinci kez deneyebilir, bilerek kabul edildi). Skor hız sınırı oyuncu
başına (saatte 120) + geniş IP tabanı (600): aynı evdeki yolcular birbirinin hakkını yemez. Bütün şehirler bitince ana
menü "Serbest Gezi": yol çizgisinden seçilen şehirde oynanır. Kısayollar: R checkpoint, Shift + R baştan başla.

**Harita sürümü (kalıcı kural).** Güncelleme oyuncunun hiçbir şeyini silmez: harita yenilense de rekor, hatıralar, pul,
nazar, boss ve **sıralama** yerinde kalır (kullanıcı kararı, 14 Kasım 2026). Her şehrin sürümü haritasının özetidir
(`lib/mapVersion.ts` `cityVersion`); yalnız bilgi vermek için kullanılır: rekoru eski haritada koşulmuş şehir açılışta
"Yolda Neler Değişti" notunda ve şehir listesinde "Yenilendi" rozetiyle görünür (`isRenewed`, `mapNews` / `ackMapNews`),
oyuncu yeniden oynayınca rozet kalkar. Eski hayalet koşu yeni haritada gösterilmez. Skor anahtarı kalıcıdır
(`scoreKey`: `istanbul@s`); cihazdaki rekorlar girişte tabloya aktarılır (`syncBests`, bütün defterler). Yanıttaki `written` gerçekten yazılan
şehirlerdir: iz (`seksek:tablo2:<oyuncu>`, şehir başına sürüm + süre + düşüş + hatıra) yalnız onlara konur, yazılmayan sonraki açılışta yeniden gider.
**Tek istisna: baştan kurulan şehir (16 Aralık 2026, kullanıcı: "Chicago ve Hong Kong'u oynayanların bölümleri silinsin, herkes oynamamış gibi olsun").**
`lib/storage.ts` `WIPED_CITIES` (chicago, hongkong): `wipeOldCities` kaydı yüklerken (`normalizeSave`) ve buluttan birleşirken (`mergeSaves`, iki taraf da) eski
haritadaki rekoru, hatıraları, pul, nazar, boss, boss hafızası, %100 ve kurallı koşuları bir kez siler; kayda `wiped` işareti yazılır (bulutta da), yeni haritada koşulan
rekor (`v === cityVersion`) kalır. Sunucuda göç `0013` aynı şehirlerin satırlarını sabit sınır tarihinden (yeni haritanın yayına girdiği an) önce yazılmışsa siler: göç her
dağıtımda koştuğu için tarih sabit olmalı, yoksa yeni koşular da gider. Yeni bir şehri böyle sıfırlamak kullanıcı isterse yapılır: listeye ekle, yeni göç yaz.

**Skor tablosu.** Oyuncu başına şehir başına tek satır: en iyi süre (ve o koşunun düşüş/hatırası), bütün koşulardaki en az
düşüş (`min_deaths`) ve en çok hatıra (`max_items`) ayrı tutulur, her bitiriş `plays`'i artırır. Sıralama filtresi sağ
sütunda gösterilen değeri de değiştirir. Günlük Meydan Okuma satırları `gunluk:<gün>` anahtarıyla aynı tabloda durur
(gün İstanbul saatiyle döner). API'ye dokununca `tests/scores.test.ts` koş.
**Yarıda bırakanlar (21 Aralık 2026, kullanıcı: "günlüğü yarıda bırakanlar da yazsın, kaç saniyede kaç ölümde bıraktı").** Sıralamalı günlükten
çıkış onayında ya da koşu sürerken sayfa kapanınca (`pagehide`, `keepalive`) istemci bir kez `POST { level: 'gunluk-y', day, timeMs, deaths }` yollar
(`Game.tsx` `sendDailyQuit`; misafir, serbest koşu, bitiş ekranı ve 1 sn altı gitmez). Anahtar `gunluk-y:<gün>` (`dailyQuitKey`), süre 1 sn-3 saat,
alt sınır yok (`minScoreMs` 0), puan ve sezon puanı yok. GET `level=gunluk-y&day=` o gün bitirmemiş olanlar (çok oynayan önde, eşitse az düşüş);
Skor Tablosu → Günlük'te ana tablonun altında "Yarıda Bırakanlar" öbeği (boşken, yüklenirken, hata verince görünmez).

**Puan (23 Kasım 2026).** `lib/points.ts` `runPoints(altın, süre, düşüş, hatıra)`: süre payı 1000 × altın / süre (200-1250), her hatıra 250,
düşüş −20 (en çok −300), düşmeden +150. Sunucu şehir koşusunda aynısını hesaplar ve `seksek_scores.max_points`te en yükseğini tutar (göç `0011`);
sütundan önceki satırlar için SQL karşılığı `pointsSql` (route.web.ts; formül değişirse ikisi birlikte). Skor Tablosu Şehirler ve Genel'de "Puan" süzgeci
(`sort=points`; genelde şehir puanlarının toplamı); şehir bitişinde puan dökümü. Günlük Meydan Okuma'da hatıra (`DAILY_ITEMS_FROM` 24 Kasım'dan):
kuralın kendi cezası yoksa eksik her hatıra +5 sn (`missingFor`, `extraMissing`; ceza süreye eklenir, alt sınırın altına inmez). Serbest Kurallı Koşu eski kuralla kalır.

**Listede sıran (23 Kasım 2026).** `GET /api/scores?level=ozet&kind=sehir|mucadele&me=<ad>`: her tablonun lideri, süresi, yolcu sayısı ve oyuncunun
sırası tek sorguda. `lib/listRanks.ts` `useListRanks` (30 sn önbellek, liste açıkken), satırda `components/RankTag.tsx` ("★ Lider", "#3/12", lider adı):
Şehirler listesi ve Mücadeleler. **Bayat tablo:** skor GET yanıtı uçta 20 sn taze, 120 sn daha eskiyken verilir. Skor yazan her yol `invalidateRanks()` çağırır; skor okuyan her
istek adrese `r=freshMark()` koyar (yazımdan sonra 150 sn yazım anı, sonra yok): yazan oyuncu tabloyu taze görür. `r=1` gibi sayaç konmaz, herkeste aynı adrestir. Ana menünün fotoğrafı ve hesap satırı yolcunun Mağaza kombinini giyer (`HeroFigure kit`, `Portrait accessory`).

**Her moda sıralama.** Sunucuya giren yeni tablolar: `kural:<şehir>:<kural>` (Kurallı Koşu, Sinir Bozucu, Kovalamaca: serbest koşu bitince gönderilir;
alt sınır şehrin kendi yolu, kural `ruleOk`: bilinen, `hasOwnProperty`, `ruleFits`) ve `bossrush:<duz|kabus|cifte>:<boss sayısı>` (aynı sayıda boss'luk
koşular yarışır; alt sınır `BOSS_FLOOR_MS` × boss). Skor Tablosu → Modlar sekmesi (Kurallı Koşu: şehir + kural; Boss Rush: çeşit + boss sayısı). Modlar
kutucuklarındaki 🏆 çipi ilgili sekmeyi açar (`onBoard`). Sunucuya girmeyenler: Bölge Kupası (ayaklar oyuncunun bitirdiği şehirlere göre değişir; eski Maraton da öyleydi, 5 Aralık 2026'da kaldırıldı),
Düello ve Co-op (aynı cihazda iki kişi; rekoru cihazda). Yeni tablo eklerken: `lib/scoreKey.ts` anahtar, `antiCheat.minScoreMs`, `route.web.ts` parseRun + GET,
`tests/scores.test.ts`.

**Arkadaşlar.** `save.friends` (yolcu adları, buluta da gider). Skor tablosunda ☆ ile ya da adla eklenir; her tabloya
`names=a,b` süzgeci verilir (adlar zaten herkese açık, yanıt önbelleklenebilir). "⚔ Beni Geç Bağlantısı" `/?yaris=<şehir>~<ad>`.

**Topluluk haritaları.** Düzenleyicide çözücüyle bitirilen harita "Topluluğa Yayınla" ile `seksek_maps` tablosuna gider
(giriş gerekir, günde 10, başlık süzgeci `lib/communityMaps.ts`); galeri `/maps` (Yeni, En Beğenilen, En Çok Oynanan),
beğeni `seksek_map_likes`, oynanma sayacı bağlantı + harita başına saatte bir. Girişli istek `kisi=1` taşır ve hiç önbelleklenmez (`private, no-store`): "beğendim"
ve "benim" bilgisi ortak önbelleğe girmez. Modlar ekranının altından bağlantı verilir. API'ye dokununca `tests/maps.test.ts`.

**Günün Çeşitleri tabloları (21 Aralık 2026'dan).** `gunluk-p1|p2|p3|r|x|t:<gün>` (Sabah, Öğle, Gece Parkuru, Boss Üçlüsü, Çeşni, Hasat; `lib/dailyPlus.ts` `plusKey`); POST `level=gunluk-r|x|t` + `day` (yalnız dün, bugün, yarın ve `plusOpen`; öncesi 400, `minScoreMs` Infinity), GET `level=…&day=`.
Boss Üçlüsü düz süre + düşüş; Çeşni ve Hasat `rawMs` + `items`/`stamp`/`charm` gönderir, skoru sunucu hesaplar (`twistScore(dailyScore(…))` ve `harvestScore`), toplananlar `packPickups` ile `items` sütununda, GET'te çözülür (`keeps`, `stamps`, `charms`). Alt sınırlar `antiCheat.minScoreMs`:
Çeşni günün şehri, Hasat kendi şehri (ham süreye bakılır), Boss Üçlüsü `BOSS_FLOOR_MS × 3`. Genel sıralamaya, toplu aktarıma ve sezon puanına girmez. Yeni şema yok (`seksek_scores` aynı sütunlar). Kanıt `tests/scores.test.ts`.

**Hile önleme ve hız sınırı.** `lib/antiCheat.ts` `minScoreMs(anahtar)` iki alt sınır bilir. Kuralsız tam şehir (`<şehir>@s`, `yuzde`, `haftasehir`, `ayin`,
Turnuva 2.0, `tur` toplamı): `cityFloorMs` = en az `SOLVER_TIME` × 0,5 (24 Aralık 2026: canlıdaki 341 kaydın en hızlısı 0,88 katıydı). Kural fiziğinin yolu
kısaltabildiği ve kesit tablolar (günlük, kural, etkinlik, çeşitler, mücadele): `minTimeMs` = yatay mesafe / dash hızı × 0,6. Haritası çok kısalan
şehirde `game/medals.ts` `SOLVER_TIME`'ı yeniden ölç: eski, uzun değer gerçek koşuyu reddeder. Skor okuma da sınırlıdır (`scoreRead`, IP başına saatte 6000).
Girişte önce IP sayılır; IP'si dolmuş istek ad sayacına yazılmaz ve ad sınırı (30) IP sınırının (10) üç katıdır: tek bağlantı başkasının hesabını kilitleyemez. Giriş, kayıt ve skor gönderimi `lib/rateLimit.ts` ile
sınırlıdır (429 + Retry-After); göç `0008_seksek_rate`. Yeni sunucu ucu kötüye kullanılabiliyorsa `LIMITS`e ekle.

**Güvenlik (kalıcı kural, 18 Kasım 2026).** Yeni ya da değişen API ucunda şu sırayı koru:
- **CSRF:** veri değiştiren her uç (POST, PUT, PATCH, DELETE) ilk satırda `if (crossSite(req)) return crossSiteError()`
  (`lib/sameOrigin.ts`: `Sec-Fetch-Site: cross-site` ya da başka/`null` `Origin` → 403). Çerez SameSite=Lax tek başına
  login CSRF'ini (saldırganın oturumunu kurbana kurmak) kesmiyordu.
- **Kimlik:** oturum `verifyPlayer` ile doğrulanır; istemcinin yazdığı `playerId` hiçbir şeye anahtar olmaz (hız sınırı da
  doğrulanmış kimliğe: `playerKey(me.id)`, oturumsuz istek `ipKey`). Satır her zaman `me.id` ile yazılır/silinir.
- **Hız sınırı:** kötüye kullanılabilen her uç `lib/rateLimit.ts` LIMITS'te (giriş, kayıt, ad değiştirme, skor, hayalet,
  bulut kaydı, yayın, beğeni, oynanma, salt okunur profil). Yeni uç → LIMITS'e ekle, testte sınırı sına.
- **Girdi:** küçük JSON gövdesi `readJson(req, BODY_MAX.…)` ile okunur (`lib/readJson.ts`: `content-length`, sonra gerçek uzunluk, 413; nesne olmayan gövde null);
  hayalet ve bulut kaydı kendi sınırını aynı sırayla sınar; sayılar `Number.isInteger` + alt/üst sınır; dizgiler
  uzunlukla; bulut kaydında `__proto__`/`constructor` anahtarları JSON.parse'ta düşer. Ham `sql```te değer hep parametre
  (`${…}`); tablo/sütun adı kullanıcıdan gelmez. Hata yanıtı genel Türkçe cümle, ayrıntı (yığın, SQL) dönmez.
- **Kullanıcı adı:** kuralı `lib/playerName.ts` (sunucu ve formlar aynı): yalnız Latin alfabesi (Türkçe harfler dahil),
  ASCII rakam, boşluk, `- _ .`; NFC'ye çevrilir, NFKC'de değişen (tam genişlik) ve başka alfabeden benzer harf reddedilir;
  yeni ad I/ı/İ/i farkıyla da boşta olmalı (`nameTaken`). Giriş eski adlarla çalışmaya devam eder.
- **Şifre ve oturum:** scrypt + `timingSafeEqual`; olmayan adda da sahte scrypt (`checkPasswordOrDummy`), yanıt aynı.
  Oturum anahtarının veritabanında yalnız sha256'sı durur; çerez HttpOnly, üretimde Secure, SameSite=Lax.
- **Kullanıcı içeriği** React metni olarak basılır (dangerouslySetInnerHTML yok); tuvale çizilen metinler (`?ozel=` tabela,
  kişi) `textProblem` süzgecinden geçer; skor kartı adı (`parseShare`) süzülür ve kaba söz atılır.
- **Başlıklar** `next.config.ts`: CSP (yalnız kendi kökenimiz; inline betik Next için, `unsafe-eval` yalnız geliştirmede),
  `frame-ancestors 'self'`, Permissions-Policy, COOP, HSTS, nosniff. Dış kaynak (font, betik, API) eklersen CSP'ye yaz ve
  `npx next start` ile oyunu, /editor ve /maps'ı açıp konsolda CSP ihlali olmadığına bak.
- Kanıt: `tests/scores.test.ts` ve `tests/maps.test.ts` "güvenlik" blokları (403, ad taklidi, hız sınırları, __proto__).

**Hayalete karşı yarış.** Rekor koşunun hayaleti sunucuya da yüklenir (`seksek_ghosts`, oyuncu + şehir başına tek satır; yalnız
skor tablosundaki süreyle eşleşen ve haritanın bugünkü sürümünde koşulmuş olan). Bütün defterlerde (`ALL_LEVELS`; 24 Aralık 2026'ya dek
yalnız Türkiye) skor tablosunun Şehirler sekmesinde ve şehir kartında açılmış şehirde "◌ Yarış" o yolcunun hayaletini indirir; `/score` kartı ve `?yaris=` kilitli
şehirde de çalışır; geçmek `ghostBeaten` başarımı. `ghostProblem` sıçramayı yalnız doğuş yerine (düşüş sayısı kadar), meydan kapısında ve ışınlanma kapısının
çiftleri arasında kabul eder: oyuncuyu bir karede uzağa koyan yeni mekanik oraya da yazılır, yoksa gerçek koşu reddedilir.

**Başarımlar.** `lib/achievements.ts`: yeni başarım kayıttan hesaplanabiliyorsa `progress` yaz; bir anda olan şeyse `Feat`e ekle ve
`Game.tsx` `addFeat` ile yaz. Ad ve açıklamanın İngilizcesi `lib/ui.en.ts`te. Bildirim kayıttaki `ach`te olmayanlar için bir kez çıkar.

**Veritabanı değişikliği.** Yeni tablo ya da sütun `drizzle/NNNN_*.sql` (idempotent: `IF NOT EXISTS`) + `lib/schema.ts`;
canlıya her dağıtımda kendiliğinden uygulanır (`vercel-build`: `scripts/migrate.ts --derleme`; DATABASE_URL Vercel'de
"sensitive", dışarıdan okunamaz, derleme ortamında vardır). Yalnız ekleyen göç için kullanıcıya sorma (kullanıcı kararı, 15 Kasım 2026);
derleme günlüğünde `uygulandı:` satırlarına bak. Silen ya da değiştiren ifade (DROP, DELETE, UPDATE, INSERT) derlemede atlanır;
kullanıcının onayıyla elle koşulur (kullanıcı kararı, 2 Ocak 2027). Elle: `npm run db:migrate` (DATABASE_URL gerekir; bütün dosyaları koşar). Kod, tablo henüz yokken sessizce yerel kayda düşmeli.

**Haftanın Etkinliği ve Sezon Sıralaması (3 Aralık 2026).** `etkinlik:<hafta>:<şehir>`: POST `{ level: 'etkinlik', week, city }` (hafta bu hafta, şehir `eventOfWeek(hafta)`
içinde; alt sınır `minScoreMs` şehrin kendi yolu, Turbo da oyun saatiyle ölçülür), yanıt turnuva gibi `week: { total, rank }`; GET `level=etkinlik&week=` turnuva sorgusunu paylaşır.
**Sezon Sıralaması** GET `level=sezon&month=YYYY-MM`: puan **yalnız tabloda zaten doğrulanmış satırlardan** SQL ile hesaplanır, istemcinin bildirdiği hiçbir puan okunmaz
(POST `level=sezon` 400). Ayın `gunluk` 30, `haftasehir` 20 (5 Aralık 2026'dan), `gunluk-m` / `gunluk-b` 15, haftalık (turnuva / etkinlik, perşembesi bu ayda) satır başına 20, haftanın üçü birden +30 (`SEASON_BOARD`,
`seasonBoardKeys`; JS karşılığı `seasonBoardPoints` testte SQL'le eşleşir). Skor Tablosu: Günlük → Sezon (Bu Ay / Geçen Ay), Modlar → Etkinlik (Bu Hafta / Geçen Hafta).
Postgres'te `full` ayrılmış sözcüktür: CTE sütun adı olarak kullanma; sabitlere `::int` ver (PGlite tür çıkaramıyor).
**Net süre ve Turnuva 2.0 (16 Aralık 2026).** Şema değişmedi. Net süreli satırda `time_ms` net süredir, hile önleme ham süreye bakar (`Run.rawMs`, `tooFast`);
toplananlar `items` sütununa paketlenir: `packPickups` = hatıra + 4·pul + 8·nazar (0-15; eski 0-3 satırlar aynı okunur, `unpackPickups`). İstemcinin bildirdiği toplanan haritada
olandan fazla olamaz (`claimedPickups`, `antiCheat.pickupsOf`). **Günlük** (`dailyNet`, 17 Aralık 2026'dan): POST `rawMs`, `items`, `stamp`, `charm` ile gelir, skoru sunucu
`dailyScore` ile hesaplar; `rawMs` göndermeyen eski istemcinin süresi olduğu gibi yazılır (kendi aleyhine). GET satırında `rawMs`, `keeps`, `stamps`, `charms`.
**Turnuva 2.0** (`tournamentV2(hafta)`): POST `{ level: 'turnuva', week, city, timeMs (ham), deaths, items, stamp, charm }`, şehir `tournamentIds(hafta)` içinde, alt sınır
`minScoreMs('turnuva:<hafta>:<şehir>')` = `cityFloorMs` (ham süre); satıra `netTime` yazılır. GET `level=turnuva&week=`: üçünü bitirenler toplam net, eşitse az düşüş, sonra erken (`max(created_at)`;
upsert `created_at`i yalnız daha iyi koşuda tazeler), satırda `rawMs`, `keeps`, `stamps`, `charms`; `&yolda=1` bitirmeyenler (`n` aşama, çok aşama önde). POST yanıtı
`week: { total, rank, players }` (lig için bitiren sayısı). Eski haftalar eski sorguyla. Sezon Sıralaması `seasonBoardKeys` `tournamentIds` kullanır: v2 satırları da sayılır.
Kanıt `tests/scores.test.ts` "Turnuva 2.0, net süre ve genel sıralama" (Date 23 Aralık 2026'ya sabitli; eski düzen testleri 16 Aralık'a sabitli).
**Genel sıralama** şehir sayısı (çok önde), eşitse en iyi sürelerin toplamı (kısa önde); satırda ikisi birlikte ("28/81 · 52 sn", podyum ve yolcu çekmecesi de).

**Kum Saati sıralaması (4 Aralık 2026).** `kumsaati:<hafta>`: POST `{ level: 'kumsaati', week, n, ms, deaths }` (hafta bu hafta, `weekOk`). Tablo en kısa `time_ms`i tuttuğu için iki ölçüt
tek sayıya yazılır: `kumEncode(n, ms) = (KUM_MAX − n) × 10⁷ + ms` (çok kesit küçük sayı; eşitse kısa süre); GET `level=kumsaati&week=` satırı `kumDecode` ile `n` + `timeMs` döner.
`kumCheck` (`lib/hourglass.ts`): `n` 1..60 tamsayı, `ms` ilk `n` kesitin `minScoreMs('mucadele:<id>')` toplamından kısa olamaz ve başlangıç bankası + önceki `n − 1` kesitin
payından uzun olamaz (kum bitmiş olurdu). `minScoreMs('kumsaati:…')` 0 döner: doğrulama `kumCheck`te. Kayıt alanı `kumsaati` (`KumMark`) ve ödül anahtarı `t:<gün>` (Yolcu Takvimi).
**Haftanın Şehri ve Ayın Gezgini (5 Aralık 2026).** İstemci ayrı skor göndermez: canlı şehir koşusu (`POST { level: <şehir> }`, toplu aktarım değil) doğrulanıp
yazıldıktan sonra aynı satır `ayin:<YYYY-AA>:<şehir>` anahtarına ve şehir o haftanın `cityOfWeek`'iyse `haftasehir:<hafta>:<şehir>` anahtarına da `upsert` edilir (gün İstanbul
saatiyle; yazılamazsa asıl skor yine kaydedilir). Bu anahtarlar `parseRun`da yoktur: doğrudan POST 400, toplu aktarım `CITY_KEYS` beyaz listesiyle dışarıda; `minScoreMs` ikisinde
şehir tablosununki (`cityFloorMs`). Yeni uç ya da göç yok (aynı `seksek_scores`, aynı hız sınırı). GET `level=haftasehir&week=` (süre sıralı, `points`), GET `level=ayin&month=` (oyuncu başına satır sayısı
`cities`, eşitse şehir puanlarının toplamı `pointsSql`, sonra süre). Kanıt `tests/scores.test.ts` "Haftanın Şehri ve Ayın Gezgini".
Yeni kayıt alanları `gorev`, `odul`, `etkinlik`: `CLOUD_KEYS`, `mergeSaves` (anahtarlı birleşme), `cleanIncoming`, `clearProgress`; eski kayıt alansız açılır.
**Mağaza şartları: hesap silme, şikâyet, engel, ad süzgeci (11 Aralık 2026, App Store kuralları 1.2 ve 5.1.1).**
- Hesap silme: `DELETE /api/players/me { id, token }` (IP başına saatte 5). Oyuncu satırı silinir, bağlı her tablo `ON DELETE CASCADE` ile gider; beğendiği başkasının
  haritalarının `likes` sayacı aynı ifadede bir azalır. **Oyuncuya bağlı yeni tablo da `ON DELETE CASCADE` olmalı.** Arayüz: hesap ekranının dibinde `DeleteAccount`.
- Şikâyet: `POST /api/reports { kind: 'map' | 'player', target, reason }` (giriş ister, oyuncu başına saatte 30), tablo `seksek_reports` (göç 0012), aynı hedefe ikinci şikâyet
  sayılmaz, kendi haritası ve kendisi sayılmaz. Harita `MAP_HIDE_REPORTS` (3) ayrı şikâyette galeriden kalkar (`seksek_maps.reports`; sahibi görmeyi sürdürür). Yolcu
  şikâyetleri elle incelenir: `select * from seksek_reports order by created_at desc`.
- Engel: `lib/blocked.ts` (`seksek:engel`, yalnız cihazda): engellenen ad skor tablolarında (`ScoreBoard`) ve galeride görünmez; Ayarlar → Dil ve Yardım'dan kaldırılır.
  `ReportMenu` (Şikâyet Et + Engelle) yolcu çekmecesinde ve harita kartında.
- Kullanıcı adı haritalarınkiyle aynı kaba söz süzgecinden geçer (`isRude`: üyelik, ad değiştirme, uygunluk sorusu).
- Galeri oturumu yerel kayıttaki anahtarı da yollar (`sessionHeader(localPlayer())`): iOS uygulamasında çerez yok.
- `/privacy` (TR + EN) her tutulan bilgiyi sayar; yeni bir bilgi toplanırsa sayfa ve App Store gizlilik etiketi birlikte güncellenir. İletişim `lib/site.ts`
  (`NEXT_PUBLIC_CONTACT_EMAIL` ya da GitHub sayfası).
